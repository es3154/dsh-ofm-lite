import assert from 'node:assert/strict'
import http from 'node:http'

const { createGateway, displayAddresses, rankLanAddresses } = await import('../src/gateway.js')
const anthropic = await import('../src/anthropic.js')
const { parseOpenAiBody, parseAnthropicBody, resolveImageBlocks } = await import('../src/gateway-protocol.js')

const bridgeStub = { saveImage: async ({ data, mediaType }) => ({ attachmentId: `sha256:${data.length}`, mediaType, width: 1, height: 1, bytes: data.length }) }

let current = { enabled: true, host: '127.0.0.1', port: 0, key: 'k-secret' }
let submittedEffort = undefined
const groups = [{
  id: 'ofm-a', name: 'A', enabled: true, models: ['merged:a'],
  entries: [{ id: 'merged:a', name: 'A', contextWindow: 1000, maxOutput: 100, vision: true, efforts: ['low', 'high'], effortDefault: 'low', effortMenu: { efforts: ['low', 'high'], defaultEffort: 'low' } }],
}]
const calls = []
const gateway = createGateway({
  config: () => current,
  groupOf: id => groups.find(g => g.id === id),
  groups: () => groups,
  stream: opts => (async function* () {
    calls.push(opts)
    submittedEffort = opts.reasoningEffort
    yield { type: 'reasoning-delta', text: 'think' }
    yield { type: 'text-delta', text: 'hello' }
    yield { type: 'tool-call-delta', index: 0, id: 'call_1', name: 'read', argumentsDelta: '{"path":"a"}' }
    yield { type: 'usage', usage: { inputTokens: 5, outputTokens: 2, cacheReadTokens: 0, reasoningTokens: 1 } }
    yield { type: 'finish', reason: { kind: 'tool-calls' } }
  })(),
  effortViewOf: (groupId, modelId) => {
    const g = groups.find(x => x.id === groupId)
    const e = g?.entries.find(x => x.id === modelId)
    if (!e) return undefined
    return { efforts: e.efforts.map(id => ({ id })), openai_efforts: e.efforts, default: e.effortDefault }
  },
  listModels: groupId => groups.find(g => g.id === groupId)?.entries.map(e => ({ id: e.id, object: 'model', owned_by: groupId, name: e.name, input: e.vision ? ['text', 'image'] : ['text'] })) ?? [],
  parseOpenAi: async (body, responses, groupId) => {
    const parsed = parseOpenAiBody(body, responses, groupId)
    await resolveImageBlocks(parsed.messages, bridgeStub)
    return parsed
  },
  parseAnthropic: async (body, suffix, groupId) => {
    const parsed = parseAnthropicBody(body, anthropic, suffix, groupId)
    await resolveImageBlocks(parsed.messages, bridgeStub)
    return parsed
  },
  countTokens: body => anthropic.countTokens(body),
  anthropic,
  interfaces: () => ({}),
  log: () => {},
})
await gateway.sync()
const { host, port } = gateway.boundAddress()
assert.equal(gateway.state().running, true)
assert.ok(gateway.state().groups[0].url.endsWith('/g/ofm-a/v1'))
assert.ok(gateway.state().groups[0].url.includes(`:${port}`))

const req = (method, path, headers = {}, body) => new Promise((resolve, reject) => {
  const r = http.request({ host, port, method, path, headers: { ...headers } }, res => {
    const chunks = []
    res.on('data', c => chunks.push(c))
    res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, text: Buffer.concat(chunks).toString('utf8') }))
  })
  r.on('error', reject)
  if (body !== undefined) r.write(JSON.stringify(body))
  r.end()
})
const auth = { authorization: 'Bearer k-secret', 'content-type': 'application/json' }

let r = await req('GET', '/g/ofm-a/v1/models', auth)
assert.equal(r.status, 200)
assert.equal(JSON.parse(r.text).data[0].id, 'merged:a')
assert.deepEqual(JSON.parse(r.text).data[0].input, ['text', 'image'])

r = await req('GET', '/g/ofm-a/v1/models', {})
assert.equal(r.status, 401)
r = await req('OPTIONS', '/g/ofm-a/v1/models')
assert.equal(r.status, 204)
assert.ok((r.headers['access-control-allow-headers'] ?? '').includes('x-api-key'))

r = await req('GET', '/g/unknown/v1/models', auth)
assert.equal(r.status, 404)
r = await req('GET', '/v1/models', auth)
assert.equal(r.status, 404)
r = await req('GET', '/g/ofm-a/v1/models', { 'x-api-key': 'k-secret' })
assert.equal(r.status, 200)

// chat non-streaming + tools + usage
r = await req('POST', '/g/ofm-a/v1/chat/completions', auth, { model: 'merged:a', messages: [{ role: 'user', content: 'hi' }], reasoning_effort: 'high' })
assert.equal(r.status, 200)
const chat = JSON.parse(r.text)
assert.equal(submittedEffort, 'high')
assert.equal(chat.choices[0].message.content, 'hello')
assert.equal(chat.choices[0].message.tool_calls[0].function.name, 'read')
assert.equal(chat.choices[0].finish_reason, 'tool_calls')

// chat streaming
r = await req('POST', '/g/ofm-a/v1/chat/completions', auth, { model: 'merged:a', stream: true, messages: [{ role: 'user', content: 'hi' }] })
assert.equal(r.status, 200)
assert.ok(r.text.includes('"content":"hello"'))
assert.ok(r.text.includes('data: [DONE]'))

// bad effort -> 400
r = await req('POST', '/g/ofm-a/v1/chat/completions', auth, { model: 'merged:a', messages: [{ role: 'user', content: 'hi' }], reasoning_effort: 'bogus' })
assert.equal(r.status, 400)
assert.ok(r.text.includes('unsupported_reasoning_effort'))
r = await req('POST', '/g/ofm-a/v1/chat/completions', auth, { model: 'merged:nope', messages: [{ role: 'user', content: 'hi' }] })
assert.equal(r.status, 404)

// model suffix "(deep)" picks effort
r = await req('POST', '/g/ofm-a/v1/chat/completions', auth, { model: 'merged:a (high)', messages: [{ role: 'user', content: 'hi' }] })
assert.equal(r.status, 200)
assert.equal(submittedEffort, 'high')

// ── 多轮回归（真机缺陷 2026-12-16）：assistant/tool 历史必须带 source ──────────
// 宿主 dsh-llm 的 forAdapter 读 message.source.replayState；转换层漏 source 时
// 派发处抛 "Cannot read properties of undefined (reading 'replayState')"。
r = await req('POST', '/g/ofm-a/v1/chat/completions', auth, {
  model: 'merged:a',
  messages: [
    { role: 'user', content: '读一下 a.txt' },
    { role: 'assistant', content: '', tool_calls: [{ id: 'call_1', type: 'function', function: { name: 'read', arguments: '{"path":"a.txt"}' } }] },
    { role: 'tool', tool_call_id: 'call_1', content: 'file body' },
    { role: 'assistant', content: '文件内容如上' },
    { role: 'user', content: '谢谢' },
  ],
})
assert.equal(r.status, 200)
const lastCall = calls.at(-1)
const assistants = lastCall.messages.filter(m => m.role === 'assistant')
assert.ok(assistants.length >= 2, 'assistant rows survive')
for (const m of assistants) {
  assert.equal(m.source?.kind, 'model', 'assistant row carries model source (forAdapter contract)')
  assert.equal(m.source.provider, 'ofm-a')
}
const toolRow = lastCall.messages.find(m => m.role === 'tool')
assert.equal(toolRow?.source?.kind, 'tool')
assert.equal(toolRow?.toolCallId, 'call_1')
// tool_calls 转成 harness tool-call block
const firstAssistant = assistants[0]
assert.equal(firstAssistant.content.some(b => b.type === 'tool-call' && b.id === 'call_1'), true)

// anthropic 多轮同样带 source
r = await req('POST', '/g/ofm-a/v1/messages', auth, {
  model: 'merged:a', max_tokens: 64,
  messages: [
    { role: 'user', content: 'hi' },
    { role: 'assistant', content: [{ type: 'text', text: 'hello' }, { type: 'tool_use', id: 'tu_1', name: 'read', input: { path: 'a' } }] },
    { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'tu_1', content: 'body' }] },
    { role: 'user', content: 'again' },
  ],
})
assert.equal(r.status, 200)
const anthropicAssistants = calls.at(-1).messages.filter(m => m.role === 'assistant')
assert.ok(anthropicAssistants.length >= 1)
for (const m of anthropicAssistants) assert.equal(m.source?.kind, 'model', 'anthropic assistant row carries model source')

// ── 图片入站：data URL → 附件引用；http 外链 → 400（SSRF 护栏） ──────────────
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
r = await req('POST', '/g/ofm-a/v1/chat/completions', auth, {
  model: 'merged:a', max_tokens: 16,
  messages: [{ role: 'user', content: [{ type: 'text', text: '什么颜色' }, { type: 'image_url', image_url: { url: PNG } }] }],
})
assert.equal(r.status, 200)
const imageBlock = calls.at(-1).messages.flatMap(m => Array.isArray(m.content) ? m.content : []).find(b => b.type === 'image')
assert.ok(imageBlock, 'image block survives to the dispatcher')
assert.match(imageBlock.attachment.attachmentId, /^sha256:/, 'real attachment reference')
assert.equal(imageBlock.attachment.url, undefined, 'data URL stripped after save')

r = await req('POST', '/g/ofm-a/v1/chat/completions', auth, {
  model: 'merged:a', max_tokens: 16,
  messages: [{ role: 'user', content: [{ type: 'image_url', image_url: { url: 'http://evil.internal/x.png' } }] }],
})
assert.equal(r.status, 400)
assert.ok(r.text.includes('SSRF'))

// 无附件服务 → 503（attach 服务缺席的宿主形态）
await assert.rejects(
  () => resolveImageBlocks([{ role: 'user', content: [{ type: 'image', attachment: { url: PNG } }] }], undefined),
  error => error.statusCode === 503 && error.code === 'attachments_unavailable',
)

// 图片数量上限：50 张通过，51 张拒绝
const imageBlocks = count => Array.from({ length: count }, () => ({ type: 'image', attachment: { url: PNG } }))
const fiftyImages = [{ role: 'user', content: imageBlocks(50) }]
await resolveImageBlocks(fiftyImages, bridgeStub)
assert.equal(fiftyImages[0].content.filter(block => block.type === 'image').length, 50)
assert.ok(fiftyImages[0].content.every(block => block.attachment.attachmentId.startsWith('sha256:')))
await assert.rejects(
  () => resolveImageBlocks([{ role: 'user', content: imageBlocks(51) }], bridgeStub),
  error => error.statusCode === 400 && error.code === 'too_many_images' && error.message.includes('51 images'),
)

// responses non-streaming + streaming
r = await req('POST', '/g/ofm-a/v1/responses', auth, { model: 'merged:a', input: 'hi' })
assert.equal(r.status, 200)
assert.equal(JSON.parse(r.text).object, 'response')
r = await req('POST', '/g/ofm-a/v1/responses', auth, { model: 'merged:a', input: 'hi', stream: true })
assert.equal(r.status, 200)
assert.ok(r.text.includes('response.completed'))

// anthropic messages non-streaming
r = await req('POST', '/g/ofm-a/v1/messages', auth, { model: 'merged:a', max_tokens: 64, messages: [{ role: 'user', content: 'hi' }] })
assert.equal(r.status, 200)
const msg = JSON.parse(r.text)
assert.equal(msg.type, 'message')
assert.ok(msg.content.some(b => b.type === 'text' && b.text === 'hello'))
r = await req('POST', '/g/ofm-a/v1/messages/count_tokens', auth, { model: 'merged:a', messages: [{ role: 'user', content: 'hello there' }] })
assert.equal(r.status, 200)
assert.ok(JSON.parse(r.text).input_tokens > 0)

// rotate key invalidates old key
current = { ...current, key: 'k-new' }
r = await req('GET', '/g/ofm-a/v1/models', auth)
assert.equal(r.status, 401)
r = await req('GET', '/g/ofm-a/v1/models', { authorization: 'Bearer k-new' })
assert.equal(r.status, 200)

// disabled group 404
groups[0].enabled = false
r = await req('GET', '/g/ofm-a/v1/models', { authorization: 'Bearer k-new' })
assert.equal(r.status, 404)
groups[0].enabled = true

// address helpers
assert.deepEqual(displayAddresses('127.0.0.1', {}), ['127.0.0.1'])
assert.deepEqual(displayAddresses('0.0.0.0', { lo: [{ family: 'IPv4', internal: true, address: '127.0.0.1' }] }), ['127.0.0.1'])
const lan = rankLanAddresses({ lo: [{ family: 'IPv4', internal: true, address: '127.0.0.1' }], eth0: [{ family: 'IPv4', internal: false, address: '192.168.1.5' }] })
assert.deepEqual(lan, ['192.168.1.5'])

await gateway.close()
assert.equal(gateway.state().running, false)
console.log('test-gateway: ok')
