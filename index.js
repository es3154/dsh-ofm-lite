/**
 * OFM Lite — DSH plugin entry (Host half).
 * Channels (channel-pack reused as-is, free channels disabled), groups (data
 * only, never registered as DSH providers), unified gateway (one port, one key,
 * one Base URL per group), hot reload. No free lane.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { externalUrl, openExternal } from './src/open-external.js'
import { JsonStore, resolveDshHome, DATA_DIR_NAME } from './src/store.js'
import {
  SETTINGS_INITIAL, publicSettings, validateGatewayPatch, validateProviderGroups,
  sanitizeSettings, normalizeCustomProviders,
} from './src/settings.js'
import { rejectionFor, connectionAdmissionView } from './src/trust.js'
import { createRuntime } from './src/runtime.js'
import { createChannelPackBridge, imageResolver } from './src/channel-host.js'
import { createAssignmentStore, createAllocationScheduler } from './src/core/allocation.js'
import { createLaneStreakStore, laneStreakPath } from './src/core/lane-streaks.js'
import { Dispatcher } from './src/dispatcher.js'
import { createGateway, displayAddresses } from './src/gateway.js'
import { parseOpenAiBody, parseAnthropicBody, resolveImageBlocks } from './src/gateway-protocol.js'
import { gatewayKey } from './src/keys.js'
import * as anthropicCodec from './src/anthropic.js'
import { selfReload, watchPackage, isReloading } from './src/reload.js'
import { CODE, UpstreamError } from './src/http.js'
import {
  TRANSFER_ERROR, TransferError, buildTransferBundle, decryptBundle, encryptBundle,
  planTransferImport, readChannelState, sameSecret, transferFileName, writeChannelAccounts,
} from './src/core/channel-transfer.js'
import { resolveChannelStatePath } from './src/core/account-expiry.js'

export const name = 'ofm-lite'
export const inject = ['llm']
export const version = readPackageVersion()

const PKG_URL = new URL('./', import.meta.url)
const PKG_DIR = fileURLToPath(PKG_URL)
const ENTRY_URL = new URL('./index.js', import.meta.url).href

function readPackageVersion() {
  try { return String(JSON.parse(fs.readFileSync(fileURLToPath(new URL('./package.json', import.meta.url)), 'utf8')).version ?? '') } catch { return '' }
}

function createDiagnosticLogger(ctx) {
  const host = ctx.logger ?? undefined
  const write = (level, message) => {
    try { host?.[level]?.(message) } catch { /* ignore */ }
    if (level === 'warn' || level === 'error') {
      try { (level === 'error' ? console.error : console.warn).call(console, message) } catch { /* ignore */ }
    } else {
      try { console.warn.call(console, message) } catch { /* ignore */ }
    }
  }
  return { warn: m => write('warn', m), error: m => write('error', m), info: m => write('info', m), log: m => write('log', m), debug: m => write('debug', m) }
}

function pick(source, keys) {
  const out = {}
  for (const key of keys) if (source?.[key] !== undefined) out[key] = source[key]
  return out
}

export function apply(ctx, config) {
  const logger = createDiagnosticLogger(ctx)
  const home = resolveDshHome()
  const dataDir = path.resolve(home, DATA_DIR_NAME)
  fs.mkdirSync(dataDir, { recursive: true })
  const packageVersion = version

  const generation = (globalThis[Symbol.for('ofm-lite.generation')] ?? 0) + 1
  globalThis[Symbol.for('ofm-lite.generation')] = generation

  const settings = new JsonStore(path.join(dataDir, 'settings.json'), structuredClone(SETTINGS_INITIAL), { log: m => logger.warn?.(m) })
  const catalogStore = new JsonStore(path.join(dataDir, 'catalog.json'), { version: 1, at: 0, channelRows: [] }, { log: m => logger.warn?.(m) })
  const laneStreaks = createLaneStreakStore({ file: laneStreakPath(dataDir), log: m => logger.warn?.(m) })
  if (generation > 1) {
    settings.update({ reloadedAt: Date.now(), reloadCount: generation - 1 })
    settings.flush()
  }

  let disposed = false
  const bridge = createChannelPackBridge(ctx, logger, home)
  let channelPack = { state: 'pending', error: '' }

  // Trust fence: late-bound connection service via nested inject (same shape as old ofm).
  let fenceSource
  ctx.inject(['connection', 'connection.authentication'], scoped => {
    fenceSource = scoped.connection
    scoped.effect(() => () => { if (fenceSource === scoped.connection) fenceSource = undefined }, 'ofm-lite: fence connection')
  })
  const fenceConnection = connectionAdmissionView(() => fenceSource)
  const logAdmissionRejection = surface => ({ status, source, reason }) => {
    logger.warn?.(`ofm-lite: ${surface} admission rejected status=${status} source=${source} reason=${reason}`)
  }

  const runtime = createRuntime({
    settings, catalogStore, llm: ctx.llm,
    getRoster: bridge.roster,
    getProviderClosed: bridge.providerClosed,
    getLaneHealth: bridge.laneHealth,
    home, warn: message => logger.warn?.(message),
    onChanged: () => { requestAllocation('catalog') },
  })

  const assignmentStore = createAssignmentStore()
  const dispatcher = new Dispatcher({
    runtime, settings, assignmentStore,
    streakOf: key => laneStreaks.streakOf(key),
    noteOutcome: (key, ok, limit) => laneStreaks.note(key, ok, limit),
    prepareChannelCall: typeof ctx.llm?.prepareCall === 'function'
      ? async (provider, model, signal, controls) => {
        const forwarded = {}
        for (const field of ['maxTokens', 'temperature', 'stop', 'reasoningEffort']) {
          if (controls?.[field] !== undefined) forwarded[field] = controls[field]
        }
        const handle = await ctx.llm.prepareCall({ provider, model, ...forwarded }, signal)
        return { config: handle?.config, stream: options => handle.stream(options) }
      }
      : undefined,
    getAssignment: (key, variant) => assignmentStore.get(key, variant),
    promoteAssignment: (key, laneId, verdict, reason) => {
      const next = assignmentStore.promote(key, laneId, reason)
      if (next !== null) requestAllocation('promotion')
      return next
    },
    requestAssignment: (key, reason) => requestAllocation(reason ?? 'missing'),
    channelCatalog: () => runtime.channelCatalog,
    warn: message => logger.warn?.(message),
    log: message => logger.warn?.(message),
  })

  let allocationScheduler = null
  const requestAllocation = reason => { try { allocationScheduler?.request(reason ?? 'manual') } catch { /* ignore */ } }
  allocationScheduler = createAllocationScheduler({
    adapter: {
      planAssignments: snapshot => dispatcher.planAssignments(snapshot),
      isLaneUsable: (entry, lane) => dispatcher.isLaneUsable(entry, lane),
    },
    store: assignmentStore,
    getState: () => ({ catalog: runtime.catalog, settings: settings.get() }),
    settings,
    logger,
    refreshHealth: async () => { await runtime.rebuild() },
  })
  allocationScheduler.start()

  // ── unified gateway ─────────────────────────────────────────────────────────
  /** 宿主附件服务桥（图片入站存盘）。attachments 可能晚就绪，按请求现取。 */
  const attachmentBridge = () => {
    const attachments = typeof ctx.get === 'function' ? ctx.get('attachments') : undefined
    if (attachments === undefined || typeof attachments.saveImage !== 'function') return undefined
    return { saveImage: input => attachments.saveImage(input) }
  }
  const gatewayConfig = () => {
    const gw = settings.get().gateway ?? {}
    return {
      enabled: gw.enabled === true,
      host: String(gw.host ?? '127.0.0.1'),
      port: Number.isFinite(Number(gw.port)) ? Math.trunc(Number(gw.port)) : 18600,
      key: typeof gw.key === 'string' ? gw.key : '',
    }
  }
  const gateway = createGateway({
    config: gatewayConfig,
    groupOf: id => runtime.groupOf(id),
    groups: () => runtime.groupViews(),
    stream: opts => dispatcher.stream(opts),
    effortViewOf: (groupId, modelId) => {
      const group = runtime.groupOf(groupId)
      const entry = group?.entries?.find(row => row.id === modelId)
      return entry === undefined ? undefined : dispatcher.effortView(entry)
    },
    listModels: groupId => dispatcher.listModels(groupId),
    parseOpenAi: async (body, responses, groupId) => {
      const parsed = parseOpenAiBody(body, responses, groupId)
      await resolveImageBlocks(parsed.messages, attachmentBridge())
      return parsed
    },
    parseAnthropic: async (body, suffix, groupId) => {
      const parsed = parseAnthropicBody(body, anthropicCodec, suffix, groupId)
      await resolveImageBlocks(parsed.messages, attachmentBridge())
      return parsed
    },
    countTokens: body => anthropicCodec.countTokens(body),
    anthropic: anthropicCodec,
    interfaces: () => osNetworkInterfaces(),
    log: message => logger.warn?.(`ofm-lite gateway: ${message}`),
  })
  let gatewaySync = null
  const syncGateway = () => {
    if (settings.get().gateway?.key === '' && settings.get().gateway?.enabled === true) {
      settings.update({ gateway: { ...settings.get().gateway, key: gatewayKey() } })
      settings.flush()
    }
    if (gatewaySync === null) {
      gatewaySync = gateway.sync().catch(() => {}).finally(() => { gatewaySync = null })
    }
    return gatewaySync
  }
  const ensureGatewayKey = () => {
    const current = settings.get().gateway ?? {}
    if (typeof current.key === 'string' && current.key !== '') return current.key
    const minted = gatewayKey()
    settings.update({ gateway: { ...current, key: minted } })
    settings.flush()
    return minted
  }

  // snapshot for client
  const buildSummary = () => ({
    enabled: true,
    groups: normalizeCustomProviders(settings.get().customProviders),
    catalog: runtime.catalog,
    channels: { ...channelPack },
    gateway: { ...gateway.state(), hasKey: typeof settings.get().gateway?.key === 'string' && settings.get().gateway?.key !== '' },
    settings: publicSettings(settings.get()),
    version: packageVersion,
    reloadedAt: settings.get().reloadedAt ?? 0,
    reloadCount: settings.get().reloadCount ?? 0,
  })

  // ── hot reload ───────────────────────────────────────────────────────────────
  async function reloadFromDisk() {
    if (isReloading()) throw new Error('a reload is already in progress')
    const result = await selfReload(ctx, { logger, packageUrl: PKG_URL.href, entryUrl: ENTRY_URL })
    if (result.ok) return result
    throw new Error(result.error)
  }
  let watcher
  function syncWatcher() {
    const wanted = settings.get().autoReloadWatch === true
    if (wanted && watcher === undefined) {
      watcher = watchPackage(PKG_DIR, {
        logger,
        onChange: () => {
          if (isReloading()) return
          logger.info?.('ofm-lite: watched files changed; hot-reloading')
          void reloadFromDisk().catch(error => logger.warn?.(`ofm-lite: hot reload failed (${error?.message ?? error})`))
        },
      })
    } else if (!wanted && watcher !== undefined) {
      watcher(); watcher = undefined
    }
  }
  syncWatcher()
  ctx.effect(() => () => { if (watcher !== undefined) { watcher(); watcher = undefined } }, 'ofm-lite: hot reload watcher')

  // ── channel-pack (reused as-is; free channels removed, built-in 8326 gateway disabled) ──
  let channelCredentials = null
  ctx.inject(['credentials', 'commands', 'llm'], scoped => {
    channelCredentials = scoped.credentials
    let stopped = false
    scoped.effect(() => () => { stopped = true }, 'ofm-lite: channel pack')
    if (bridge.installed()) {
      channelPack = { state: 'conflict', error: 'another channel-pack instance is already running (disable dsh-our-free-model or the other plugin first)' }
      logger.warn?.('ofm-lite: channel-pack already mounted by another plugin; skipping mount')
      return
    }
    void import('./vendor/channel-pack/pack.js').then(pack => {
      if (stopped) return
      const previousEnv = process.env.DSH_OPENAI_GATEWAY_ENABLED
      process.env.DSH_OPENAI_GATEWAY_ENABLED = '0'
      let mounted
      try {
        mounted = pack.apply(scoped, { disableOpencode: true, mergeByModel: true })
      } finally {
        if (previousEnv === undefined) delete process.env.DSH_OPENAI_GATEWAY_ENABLED
        else process.env.DSH_OPENAI_GATEWAY_ENABLED = previousEnv
      }
      const providers = Array.isArray(mounted?.providers) ? mounted.providers : []
      packProviders = providers
      channelPack = { state: 'ready', error: '' }
      logger.info?.(`ofm-lite: channel pack mounted (${providers.length} providers)`)
      if (providers.length > 0) {
        void runtime.rebuild().catch(error => logger.warn?.(`ofm-lite: catalog rebuild failed (${error?.message ?? error})`))
      }
    }).catch(error => {
      if (stopped) return
      channelPack = { state: 'failed', error: String(error?.message ?? error).slice(0, 300) }
      logger.warn?.(`ofm-lite: channel pack unavailable (${channelPack.error})`)
    })
  })
  let packProviders = []

  ctx.on?.('channel-pack/catalog-changed', () => runtime.schedule())
  ctx.on?.('channel-pack/dead-model-marked', () => runtime.schedule())

  // ── HTTP API (prefix /api/ofm-lite) ──────────────────────────────────────────
  const MAX_API_BODY = 1024 * 1024
  async function readJson(req) {
    const chunks = []
    let size = 0
    for await (const chunk of req) {
      size += chunk.length
      if (size > MAX_API_BODY) throw Object.assign(new Error('request body too large'), { statusCode: 413 })
      chunks.push(chunk)
    }
    if (chunks.length === 0) return {}
    try { return JSON.parse(Buffer.concat(chunks).toString('utf8')) }
    catch (error) { throw Object.assign(new Error(`invalid JSON body (${error?.message ?? error})`), { statusCode: 400 }) }
  }
  const channelStatePath = resolveChannelStatePath(path.dirname(dataDir))

  async function api(req, res) {
    const send = (status, payload) => {
      const body = JSON.stringify(payload)
      res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      res.end(body)
    }
    let routePath = '/'
    try {
      const url = new URL(req.url ?? '/', 'http://localhost')
      routePath = url.pathname.replace(/^\/api\/ofm-lite/, '').replace(/\/+$/, '') || '/'
    } catch { return send(400, { error: 'bad request url' }) }
    const method = String(req.method ?? 'GET').toUpperCase()
    const rejection = rejectionFor(req, fenceConnection, logAdmissionRejection('api'))
    if (rejection !== undefined) return send(rejection, { error: rejection === 401 ? 'unauthorized' : rejection === 503 ? 'admission unavailable' : 'forbidden' })
    try {
      if (method === 'GET' && routePath === '/summary') return send(200, buildSummary())
      if (method === 'GET' && routePath === '/meta') {
        return send(200, { version: packageVersion, reloadedAt: settings.get().reloadedAt ?? 0, reloadCount: settings.get().reloadCount ?? 0, lastReload: globalThis[Symbol.for('ofm-lite.last-reload')] ?? undefined })
      }
      if (method === 'POST' && routePath === '/settings') {
        const patch = await readJson(req)
        const groupsPatch = validateProviderGroups(patch)
        const current = settings.get()
        const next = sanitizeSettings({
          ...current,
          ...pick(patch, ['merge', 'allocation', 'defaultMaxTokens', 'autoReloadWatch']),
          ...groupsPatch,
          customProviders: groupsPatch.customProviders ?? current.customProviders,
        }, current)
        // Report models that were requested but are not currently available,
        // and drop them from newly-saved groups (existing groups keep their ids;
        // they are only invisible while absent from the catalog).
        let droppedModels = []
        if (groupsPatch.customProviders !== undefined) {
          const known = new Set(runtime.catalog.map(entry => entry.id))
          const requested = new Set((Array.isArray(patch.customProviders) ? patch.customProviders : []).flatMap(group => Array.isArray(group?.models) ? group.models : []))
          droppedModels = [...requested].filter(id => typeof id === 'string' && !known.has(id))
          if (droppedModels.length > 0) {
            const dropped = new Set(droppedModels)
            next.customProviders = groupsPatch.customProviders
              .map(group => ({ ...group, models: group.models.filter(id => !dropped.has(id)) }))
              .filter(group => group.models.length > 0)
          }
        }
        settings.update(next)
        settings.flush()
        if (settings.writeFailed) {
          settings.value = current
          return send(500, { error: 'could not persist settings' })
        }
        await runtime.rebuild()
        requestAllocation('settings')
        return send(200, { ok: true, droppedModels, summary: buildSummary() })
      }
      if (method === 'POST' && routePath === '/refresh') {
        await runtime.rebuild()
        return send(200, { ok: true, ...buildSummary() })
      }
      if (method === 'POST' && routePath === '/channel-export') {
        const body = await readJson(req)
        const passphrase = typeof body?.passphrase === 'string' ? body.passphrase : ''
        if (passphrase === '') return send(400, { error: '口令不能为空' })
        if (body?.confirmPassphrase !== undefined && !sameSecret(passphrase, body.confirmPassphrase)) return send(400, { error: '两次输入的口令不一致' })
        let channelState
        try { channelState = readChannelState(channelStatePath) }
        catch (error) { return send(500, { error: error instanceof TransferError ? error.message : String(error?.message ?? error) }) }
        const service = channelCredentials ?? null
        const credentials = {}
        const missing = []
        for (const account of channelState.accounts) {
          const ref = typeof account?.credentialRef === 'string' ? account.credentialRef : ''
          if (ref === '' || service === null) { missing.push(account?.id); continue }
          try {
            const resolved = await service.resolve(ref)
            const value = resolved?.value
            if (typeof value === 'string' && value !== '') credentials[ref] = value
            else missing.push(account?.id)
          } catch { missing.push(account?.id) }
        }
        const bundle = buildTransferBundle({ accounts: channelState.accounts, credentials })
        const envelope = encryptBundle(bundle, passphrase)
        return send(200, { file: JSON.stringify(envelope, null, 2), filename: transferFileName(), accounts: bundle.accounts.length, credentials: Object.keys(bundle.credentials).length, missing: missing.length, credentialsAvailable: service !== null })
      }
      if (method === 'POST' && (routePath === '/channel-import/preview' || routePath === '/channel-import')) {
        const body = await readJson(req)
        const passphrase = typeof body?.passphrase === 'string' ? body.passphrase : ''
        if (passphrase === '') return send(400, { error: '口令不能为空' })
        let envelope = body?.envelope
        if (typeof envelope === 'string') { try { envelope = JSON.parse(envelope) } catch { envelope = undefined } }
        let bundle
        try { bundle = decryptBundle(envelope, passphrase) }
        catch (error) { return send(error?.code === TRANSFER_ERROR.BAD_FILE ? 400 : 403, { error: error instanceof TransferError ? error.message : String(error?.message ?? error) }) }
        let currentState
        try { currentState = readChannelState(channelStatePath, { allowMissing: true }) }
        catch (error) { return send(500, { error: error instanceof TransferError ? error.message : String(error?.message ?? error) }) }
        const plan = planTransferImport({ bundle, currentAccounts: currentState.accounts })
        const summary = {
          accounts: { added: plan.accounts.added.length, updated: plan.accounts.updated.length },
          credentials: { available: plan.credentials.refs.length, missing: plan.credentials.missing.length, serviceAvailable: channelCredentials !== null },
          providers: plan.providers, exportedAt: bundle.exportedAt ?? null,
        }
        if (routePath === '/channel-import/preview') return send(200, { preview: summary })
        if (body?.confirm !== true) return send(400, { error: '需要确认后才写入' })
        try { writeChannelAccounts(channelStatePath, plan.nextAccounts) }
        catch (error) { return send(500, { error: error instanceof TransferError ? error.message : String(error?.message ?? error) }) }
        const service = channelCredentials ?? null
        const written = []
        const failed = []
        if (service !== null) {
          for (const ref of plan.credentials.refs) {
            try { await service.set(ref, bundle.credentials[ref]); written.push(ref) }
            catch { failed.push(ref) }
          }
        }
        try { await runtime.rebuild() } catch (error) { logger.warn?.(`ofm-lite: catalog rebuild after import failed (${String(error?.message ?? error)})`) }
        return send(200, { applied: true, ...summary, credentials: { ...summary.credentials, written: written.length, failed: failed.length } })
      }
      if (method === 'POST' && routePath === '/open-external') {
        const body = await readJson(req)
        const url = externalUrl(body?.url ?? '')
        if (url === undefined) return send(400, { error: 'invalid external URL' })
        const opened = await openExternal(url, { logger })
        return send(200, { opened: opened === true })
      }
      if (method === 'POST' && routePath === '/reload') {
        send(202, { ok: true, note: 'hot reload started' })
        setImmediate(() => { void reloadFromDisk().catch(error => logger.warn?.(`ofm-lite: hot reload failed (${error?.message ?? error})`)) })
        return
      }
      if (method === 'GET' && routePath === '/gateway') return send(200, gateway.state())
      if (method === 'POST' && routePath === '/gateway/apply') {
        const body = await readJson(req)
        const current = settings.get().gateway ?? SETTINGS_INITIAL.gateway
        const relay = validateGatewayPatch(current, body)
        settings.update({ gateway: { ...relay, key: current.key ?? '' } })
        settings.flush()
        await syncGateway()
        return send(200, gateway.state())
      }
      if (method === 'GET' && routePath === '/gateway/key') return send(200, { key: ensureGatewayKey() })
      if (method === 'POST' && routePath === '/gateway/rotate') {
        const minted = gatewayKey()
        settings.update({ gateway: { ...(settings.get().gateway ?? SETTINGS_INITIAL.gateway), key: minted } })
        settings.flush()
        return send(200, { key: minted })
      }
      return send(404, { error: 'not found' })
    } catch (error) {
      const status = Number(error?.statusCode)
      return send(Number.isInteger(status) && status >= 400 && status <= 599 ? status : 500, { error: String(error?.message ?? error) })
    }
  }

  ctx.inject(['webServer'], scoped => {
    const server = scoped.webServer
    scoped.effect(() => server.register({ kind: 'prefix', path: '/api/ofm-lite', handler: api }), 'ofm-lite: api routes')
    logger.info?.('ofm-lite: settings API mounted at /api/ofm-lite')
  })

  // lifecycle
  ctx.effect(() => () => {
    disposed = true
    try { allocationScheduler?.stop() } catch { /* ignore */ }
    runtime.dispose()
    void gateway.close().catch(() => {})
    laneStreaks.dispose()
    catalogStore.dispose()
    settings.dispose()
  }, 'ofm-lite: lifecycle')

  // boot: rebuild catalog, sync gateway, start periodic refresh
  ctx.effect(() => {
    void (async () => {
      await runtime.rebuild()
      if (disposed) return
      await syncGateway()
      runtime.start()
    })().catch(error => logger.warn?.(`ofm-lite: startup failed (${error?.message ?? error})`))
  }, 'ofm-lite: boot')

  // exported for tests / introspection
  apply.__runtime = runtime
  apply.__gateway = gateway
  apply.__dispatcher = dispatcher
  apply.__settings = settings
  apply.__packProviders = () => packProviders
}

import os from 'node:os'
function osNetworkInterfaces() { return os.networkInterfaces() }
