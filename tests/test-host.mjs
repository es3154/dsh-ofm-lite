import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import http from 'node:http'

const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'ofm-lite-host-'))
process.env.DSH_HOME = tmpHome

const { apply } = await import('../index.js')

// Minimal cordis-like context.
const logs = []
const routes = []
let bridgeConnection
function makeCtx() {
  const ctx = {
    logger: { warn: m => logs.push(String(m)), info: m => logs.push(String(m)), error: m => logs.push(String(m)), debug: () => {} },
    fiber: { entry: { options: { id: 'ofm-lite' } } },
    get: name => (name === 'webServer' ? ctx.webServer : undefined),
    on: () => () => {},
    emit: () => {},
    effect: fn => { try { const d = fn(); return d ?? (() => {}) } catch (e) { logs.push('effect-error ' + e); return () => {} } },
    inject(deps, cb) {
      const scoped = Object.create(ctx)
      for (const name of deps) {
        if (name === 'connection' || name === 'connection.authentication') scoped[name] = name === 'connection' ? bridgeConnection : undefined
        else scoped[name] = ctx[name]
      }
      if (deps.includes('connection') && bridgeConnection === undefined) return { [Symbol.dispose]: () => {} }
      cb(scoped)
      return { [Symbol.dispose]: () => {} }
    },
    llm: {
      listProviders: () => [],
      registerAdapter() { throw new Error('ofm-lite must not register DSH provider routes') },
      registerConfigurableProviders() { throw new Error('ofm-lite must not declare configurable providers') },
      registerModelDiscovery() { throw new Error('ofm-lite must not register model discovery') },
      listModels: async () => [],
      resolveModelInfo: async (provider, model) => ({ id: model, provider, name: model, context: { contextWindow: 128000 }, defaultMaxTokens: 8192, inputModalities: ['text', 'image'], reasoning: { efforts: [{ id: 'low', name: 'Low' }, { id: 'high', name: 'High' }], defaultEffort: 'high' } }),
      prepareCall: async () => { throw new Error('not used') },
    },
    webServer: { register(route) { routes.push(route); return () => {} } },
  }
  return ctx
}
const ctx = makeCtx()
apply(ctx, {})
// wait for boot rebuild so routes are registered
await new Promise(r => setTimeout(r, 150))
assert.ok(routes.some(r => r.path === '/api/ofm-lite'), 'api prefix route registered')
assert.equal(logs.some(l => l.includes('registerAdapter')), false)

// Fake provider services for the channel pack, so the host sees a roster.
const services = {
  channelPackRoster: async () => ({
    providers: [
      { provider: 'qoder', models: [{ id: 'gmodel', name: 'GLM-5.3 · x1.5' }] },
      { provider: 'trae', models: [{ id: 'glm-5.3', name: 'GLM-5.3' }, { id: 'only-text', name: 'Only Text' }] },
    ],
  }),
  channelPackProviderClosed: async () => false,
  channelPackLaneHealth: async () => ({ freeAccounts: 2, limitedAccounts: 0, hasAccount: true }),
}
ctx.get = name => (name === 'webServer' ? ctx.webServer : services[name] ?? undefined)
// Re-apply with working get: a fresh context sharing routes
const ctx2 = makeCtx()
ctx2.get = name => (name === 'webServer' ? ctx2.webServer : services[name] ?? undefined)
apply(ctx2, {})
const runtime = apply.__runtime
const gateway = apply.__gateway
const settings = apply.__settings

// The channel-pack bridge reads ctx.get at call time on ctx2? helper closes over ctx — use runtime directly with a fresh bridge:
const { createRuntime } = await import('../src/runtime.js')
const { createChannelPackBridge } = await import('../src/channel-host.js')
const bridge = createChannelPackBridge(ctx2, { warn: () => {} }, tmpHome)
// Build a temporary runtime for assertions on roster → merged rows.
const testRuntime = createRuntime({
  settings, catalogStore: { get: () => ({ channelRows: [] }), update() {}, flush() {} },
  llm: ctx2.llm, getRoster: async () => (await bridge.roster()),
  getProviderClosed: bridge.providerClosed, getLaneHealth: bridge.laneHealth, home: tmpHome, warn: () => {},
})
await testRuntime.rebuild()
assert.equal(testRuntime.catalog.length, 2, 'two merged rows')
const glm = testRuntime.catalog.find(e => e.id === 'merged:glm-5.3')
assert.ok(glm, 'glm merged row exists')
assert.equal(glm.vision, true, 'vision union from resolveModelInfo')
assert.equal(glm.contextWindow, 128000)
assert.deepEqual(glm.efforts, ['low', 'high'])
assert.equal(glm.effortDefault, 'high')
assert.equal(testRuntime.catalog.find(e => e.id === 'merged:only-text').vision, true, 'vision follows resolveModelInfo per model (stub returns image for all)')
testRuntime.dispose()

// Call the API handler directly via fake req/res.
class FakeReq {
  constructor(method, url, body, headers) {
    this.method = method; this.url = url
    this.headers = headers ?? { host: '127.0.0.1:3000', authorization: 'internal-api' }
    this.__body = body === undefined ? null : JSON.stringify(body)
  }
  async *[Symbol.asyncIterator]() { if (this.__body !== null) yield Buffer.from(this.__body) }
}
async function call(method, path, body, headers) {
  let status = 0; let text = ''
  const res = {
    writeHead(code) { status = code }, end(chunk) { text += String(chunk ?? '') }, setHeader() {},
    get headersSent() { return status !== 0 }, get writableEnded() { return true },
  }
  const apiRoutes = routes.filter(r => r.path === '/api/ofm-lite')
  await apiRoutes[apiRoutes.length - 1].handler(new FakeReq(method, `/api/ofm-lite${path}`, body, headers), res)
  try { return { status, json: JSON.parse(text) } } catch { return { status, text } }
}

let r = await call('GET', '/summary')
assert.equal(r.status, 200)
assert.equal(Array.isArray(r.json.groups), true)
assert.equal('key' in (r.json.settings.gateway ?? {}), false)
assert.equal(r.json.gateway.hasKey, false, 'summary gateway has no key data')

// create a group via POST /settings
r = await call('POST', '/settings', { customProviders: [{ id: 'ofm-test-group', name: '日常', models: ['merged:glm-5.3', 'merged:unknown'] }] })
assert.equal(r.status, 200)
assert.deepEqual(r.json.droppedModels, ['merged:unknown'], 'unknown model reported as dropped')
assert.equal(r.json.summary.groups[0].name, '日常')
assert.equal(settings.get().customProviders[0].models.includes('merged:unknown'), false)

// invalid patch -> 400
r = await call('POST', '/settings', { customProviders: [{ id: 'bad', name: '', models: [] }] })
assert.equal(r.status, 400)

// gateway: enable on an OS-assigned port, read key, models per group, rotate
r = await call('POST', '/gateway/apply', { enabled: true, host: '127.0.0.1', port: 0 })
assert.equal(r.status, 200)
assert.equal(r.json.running, true)
assert.ok(typeof r.json.groups[0].url === 'string' && r.json.groups[0].url.includes('/g/ofm-test-group/v1'))
assert.equal(r.json.groups[0].models.includes('merged:glm-5.3'), true)
assert.equal(JSON.stringify(r.json).includes('ofml-'), false, 'state never exposes the key')
r = await call('GET', '/gateway/key')
assert.equal(r.status, 200)
const key = r.json.key
assert.ok(/^ofml-/.test(key))
assert.ok(!logs.some(l => l.includes(key)), 'key never logged')
r = await call('POST', '/gateway/rotate')
assert.equal(r.status, 200)
assert.notEqual(r.json.key, key)

// meta + reload are present
r = await call('GET', '/meta')
assert.equal(r.status, 200)
assert.equal(typeof r.json.version, 'string')
// forbidden cross-site request hits trust fence
r = await call('GET', '/summary', undefined, { host: '127.0.0.1:3000', authorization: 'internal-api', origin: 'https://evil.example' })
assert.equal(r.status, 403)

// old-plugin conflict detection: pack services already present
const conflictLogs = []
const ctx3 = makeCtx()
ctx3.logger = { warn: m => conflictLogs.push(String(m)), info: m => conflictLogs.push(String(m)), error: m => conflictLogs.push(String(m)), debug: () => {} }
ctx3.get = name => (name === 'webServer' ? ctx3.webServer : services[name] ?? undefined)
apply(ctx3, {})
await new Promise(r => setTimeout(r, 200))
assert.ok(conflictLogs.some(l => l.includes('channel-pack already mounted')), 'conflict detected when channel pack services already exist')

await gateway.close()
console.log('test-host: ok')
process.exit(0)
