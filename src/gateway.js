/**
 * Unified gateway: one HTTP listener, one key, group-scoped Base URLs:
 *   /g/<groupId>/v1/{models,chat/completions,responses,messages,messages/count_tokens}
 * Also accepts the same paths without the /v1 segment.
 *
 * Protocol translation and SSE rendering are delegated to deps (the entry wires
 * the copied codecs and the dispatcher in).
 */
import http from 'node:http'
import crypto from 'node:crypto'
import os from 'node:os'
import { keyMatches } from './keys.js'

const MAX_BODY_BYTES = 16 * 1024 * 1024
const SSE_HEARTBEAT_MS = 15000
const REASONING_RANK = { off: 0, none: 0, minimal: 1, light: 2, low: 3, medium: 4, high: 5, on: 5, extra_high: 6, xhigh: 7, max: 8, ultra: 9 }

function corsHeaders() {
  return {
    'access-control-allow-origin': '*',
    'access-control-allow-headers': 'authorization, content-type, x-api-key, anthropic-version',
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-max-age': '600',
  }
}

export function jsonBody(res, status, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    ...corsHeaders(),
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
    'cache-control': 'no-store',
  })
  res.end(body)
}

export function openAiError(res, status, type, message, code = null) {
  jsonBody(res, status, { error: { message, type, param: null, code } })
}

export function anthropicError(res, status, type, message) {
  const body = JSON.stringify({ type: 'error', error: { type, message: String(message) } })
  res.writeHead(status, { ...corsHeaders(), 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(body)
}

function openStreamHeaders(res) {
  res.writeHead(200, {
    ...corsHeaders(),
    'content-type': 'text/event-stream; charset=utf-8',
    'cache-control': 'no-cache, no-transform',
    connection: 'keep-alive',
    'x-accel-buffering': 'no',
  })
  const timer = setInterval(() => {
    if (res.writableEnded === true || res.destroyed === true) return
    res.write(': ping\n\n')
  }, SSE_HEARTBEAT_MS)
  timer.unref?.()
  res.once('close', () => clearInterval(timer))
}

async function readJson(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY_BYTES) throw Object.assign(new Error('request body too large'), { statusCode: 413 })
    chunks.push(chunk)
  }
  if (size === 0) return {}
  let value
  try { value = JSON.parse(Buffer.concat(chunks).toString('utf8')) }
  catch { throw Object.assign(new Error('request body is not valid JSON'), { statusCode: 400 }) }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw Object.assign(new Error('request body must be a JSON object'), { statusCode: 400 })
  }
  return value
}

function bearerOf(req) {
  const header = String(req.headers.authorization ?? '')
  if (/^bearer\s+/i.test(header)) return header.replace(/^bearer\s+/i, '').trim()
  const key = req.headers['x-api-key']
  return typeof key === 'string' ? key.trim() : ''
}

function toOpenAiUsage(usage) {
  if (usage === undefined) return undefined
  return {
    prompt_tokens: (usage.inputTokens ?? 0) + (usage.cacheReadTokens ?? 0),
    completion_tokens: usage.outputTokens ?? 0,
    total_tokens: (usage.inputTokens ?? 0) + (usage.cacheReadTokens ?? 0) + (usage.outputTokens ?? 0),
    prompt_tokens_details: { cached_tokens: usage.cacheReadTokens ?? 0 },
    completion_tokens_details: { reasoning_tokens: usage.reasoningTokens ?? 0 },
  }
}

const VIRTUAL_IFACE = /(vethernet|hyper-?v|wsl|virtualbox|vmware|docker|br-|veth|tailscale|zerotier|utun|awdl|llw|anpi|^(?:tun|tap|utun)\d|loopback|bluetooth|wi-?fi direct|local area connection\*|virtual|虚拟|环回|蓝牙|隧道)/i

/** Rank LAN IPv4 addresses, physical interfaces first. */
export function rankLanAddresses(interfaces = os.networkInterfaces()) {
  const rows = []
  const seen = new Set()
  for (const [name, entries] of Object.entries(interfaces ?? {})) {
    for (const entry of entries ?? []) {
      if (entry?.family !== 'IPv4' || entry.internal === true) continue
      const address = String(entry.address ?? '')
      if (address === '' || address.startsWith('169.254.') || seen.has(address)) continue
      seen.add(address)
      rows.push({ address, virtual: VIRTUAL_IFACE.test(String(name)) })
    }
  }
  rows.sort((a, b) => Number(a.virtual) - Number(b.virtual))
  return rows.map(row => row.address)
}

/** Addresses the gateway page should show for a given bind host. */
export function displayAddresses(host, interfaces) {
  if (host === '0.0.0.0') {
    const lan = rankLanAddresses(interfaces)
    return lan.length > 0 ? lan : ['127.0.0.1']
  }
  return ['127.0.0.1']
}

function baseUrl(host, port, groupId, interfaces) {
  const addr = displayAddresses(host, interfaces)[0]
  return `http://${addr}:${port}/g/${encodeURIComponent(groupId)}/v1`
}

function validateEffort(deps, groupId, modelId, effort) {
  if (typeof effort !== 'string' || effort.trim() === '') return undefined
  const requested = effort.trim()
  const view = deps.effortViewOf(groupId, modelId)
  if (view === undefined) return undefined // model declares no levels: ignore
  const known = view.efforts.some(row => row.id === requested) || view.openai_efforts.includes(requested) || REASONING_RANK[requested] !== undefined
  if (known) return requested
  throw Object.assign(
    new Error(`reasoning effort ${JSON.stringify(requested)} is not supported by model "${modelId}" (available: ${(view.openai_efforts ?? []).join(', ') || view.efforts.map(row => row.id).join(', ')})`),
    { statusCode: 400, code: 'unsupported_reasoning_effort' },
  )
}

/**
 * @param {object} deps
 * @param {() => {enabled:boolean, host:string, port:number, key:string}} deps.config
 * @param {(groupId:string) => object|undefined} deps.groupOf
 * @param {() => Array<{id:string, name:string, enabled:boolean, models:string[]}>} deps.groups
 * @param {(opts:object) => AsyncIterable<object>} deps.stream
 * @param {(groupId:string, modelId:string) => object|undefined} deps.effortViewOf
 * @param {(groupId:string) => Array<object>} deps.listModels
 * @param {(body:object, responses:boolean, groupId:string) => object} deps.parseOpenAi
 * @param {(body:object, suffix:string|undefined, groupId:string) => object} deps.parseAnthropic
 * @param {(body:object) => object} deps.countTokens
 * @param {object} deps.anthropic   copied anthropic codec (frames/message/fold)
 * @param {() => object} [deps.interfaces]
 * @param {(msg:string)=>void} [deps.log]
 */
export function createGateway(deps) {
  let server = null
  let boundHost = ''
  let boundPort = 0
  let error = ''
  let chain = Promise.resolve()

  async function handle(req, res) {
    try {
      if (req.method === 'OPTIONS') {
        res.writeHead(204, corsHeaders())
        res.end()
        return
      }
      const url = new URL(req.url ?? '/', 'http://localhost')
      const path = url.pathname.replace(/\/+$/, '') || '/'
      const settings = deps.config()
      if (settings.enabled !== true) {
        openAiError(res, 503, 'service_unavailable', 'the ofm-lite gateway is switched off')
        return
      }
      const m = /^\/g\/([^/]+)(?:\/v1)?(\/.*)?$/.exec(path)
      if (m === null) {
        openAiError(res, 404, 'not_found_error', 'model routes live under each group Base URL: /g/<groupId>/v1/... — copy one from the Gateway page')
        return
      }
      if (!keyMatches(bearerOf(req), settings.key)) {
        openAiError(res, 401, 'invalid_request_error', 'missing or invalid gateway key')
        return
      }
      const groupId = decodeURIComponent(m[1])
      const rest = m[2] && m[2] !== '' ? m[2] : '/'
      const group = deps.groupOf(groupId)
      if (group === undefined) {
        openAiError(res, 404, 'invalid_request_error', `group "${groupId}" not found`)
        return
      }
      if (group.enabled !== true) {
        openAiError(res, 404, 'invalid_request_error', `group "${groupId}" is disabled`)
        return
      }
      if (req.method === 'GET' && rest === '/models') {
        jsonBody(res, 200, { object: 'list', data: deps.listModels(groupId) })
        return
      }
      if (req.method === 'POST' && rest === '/messages/count_tokens') {
        const body = await readJson(req)
        jsonBody(res, 200, deps.countTokens(body))
        return
      }
      if (req.method === 'POST' && rest === '/messages') {
        await messagesEndpoint(req, res, groupId)
        return
      }
      if (req.method === 'POST' && (rest === '/chat/completions' || rest === '/responses')) {
        await chatEndpoint(req, res, groupId, rest === '/responses')
        return
      }
      openAiError(res, 404, 'not_found_error', `no route for ${req.method} ${path}`)
    } catch (err) {
      const status = Number(err?.statusCode)
      if (!res.headersSent) {
        const code = Number.isInteger(status) && status >= 400 && status <= 599 ? status : 500
        openAiError(res, code, code === 500 ? 'server_error' : 'invalid_request_error', String(err?.message ?? err), err?.code ?? null)
      } else if (!res.writableEnded) res.end()
    }
  }

  function resolveModel(groupId, rawModel) {
    let modelId = String(rawModel ?? '').trim()
    let suffix = ''
    const sm = /\(([^()]+)\)\s*$/.exec(modelId)
    if (sm !== null) { suffix = sm[1].trim(); modelId = modelId.replace(/\([^()]+\)\s*$/, '').trim() }
    if (modelId === '') throw Object.assign(new Error('`model` is required'), { statusCode: 400, code: 'invalid_request' })
    const group = deps.groupOf(groupId)
    const entry = group?.entries?.find(row => row.id === modelId)
    if (entry === undefined) throw Object.assign(new Error(`model "${modelId}" is not available in group "${groupId}"`), { statusCode: 404, code: 'model_not_found' })
    return { entry, modelId, suffix }
  }

  function effortFromBody(body, suffix) {
    for (const value of [body?.reasoning_effort, body?.reasoning?.effort]) {
      if (typeof value === 'string' && value.trim() !== '') return value.trim()
    }
    return suffix || undefined
  }

  async function chatEndpoint(req, res, groupId, responses) {
    let body
    try { body = await readJson(req) }
    catch (error) { openAiError(res, error.statusCode ?? 400, 'invalid_request_error', error.message); return }
    try {
      const { modelId, suffix } = resolveModel(groupId, body.model)
      const parsed = await deps.parseOpenAi(body, responses, groupId)
      const requestedEffort = effortFromBody(body, suffix)
      if (requestedEffort !== undefined) validateEffort(deps, groupId, modelId, requestedEffort)
      const streamOpts = { groupId, modelId, ...parsed, reasoningEffort: requestedEffort, requestedModel: String(body.model ?? modelId) }
      const wantsStream = body.stream === true
      const controller = new AbortController()
      req.once('aborted', () => controller.abort())
      res.once('close', () => { if (!res.writableEnded) controller.abort() })
      streamOpts.signal = controller.signal
      const id = responses ? `resp_${crypto.randomBytes(8).toString('hex')}` : `chatcmpl-${crypto.randomBytes(8).toString('hex')}`
      const created = Math.floor(Date.now() / 1000)
      const wireModel = String(body.model ?? modelId)
      if (responses) return await serveResponses(res, id, created, wireModel, streamOpts, wantsStream)
      return await serveChat(res, id, created, wireModel, streamOpts, wantsStream)
    } catch (error) {
      const status = Number(error?.statusCode)
      openAiError(res, Number.isInteger(status) && status >= 400 && status <= 599 ? status : 500,
        status === 400 ? 'invalid_request_error' : status === 404 ? 'invalid_request_error' : 'server_error',
        String(error?.message ?? error), error?.code ?? null)
    }
  }

  async function serveChat(res, id, created, model, opts, wantsStream) {
    if (!wantsStream) {
      const tools = new Map()
      const outcome = { text: '', toolCalls: [], usage: undefined, truncated: false, error: undefined, failure: null }
      try {
        for await (const chunk of deps.stream(opts)) foldOpenAi(outcome, tools, chunk)
      } catch (error) { return openAiError(res, 502, 'server_error', String(error?.message ?? error)) }
      if (outcome.error !== undefined) return openAiFailure(res, outcome, false)
      const calls = outcome.toolCalls
      jsonBody(res, 200, {
        id, object: 'chat.completion', created, model,
        choices: [{
          index: 0,
          message: {
            role: 'assistant',
            content: outcome.text === '' ? null : outcome.text,
            ...(calls.length ? { tool_calls: calls.map((call, i) => ({ id: call.id || `call_${i}`, type: 'function', function: { name: call.name, arguments: call.arguments } })) } : {}),
          },
          finish_reason: calls.length ? 'tool_calls' : outcome.truncated ? 'length' : 'stop',
        }],
        usage: outcome.usage ?? { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
      })
      return
    }
    openStreamHeaders(res)
    const sendSse = event => { if (!res.destroyed) res.write(`data: ${JSON.stringify(event)}\n\n`) }
    sendSse({ id, object: 'chat.completion.chunk', created, model, choices: [{ index: 0, delta: { role: 'assistant', content: '' }, finish_reason: null }] })
    const wire = new Map()
    const outcome = { text: '', toolCalls: [], usage: undefined, truncated: false, error: undefined, failure: null }
    try {
      for await (const chunk of deps.stream(opts)) {
        if (res.destroyed) break
        if (chunk.type === 'text-delta') {
          outcome.text += chunk.text ?? ''
          sendSse({ id, object: 'chat.completion.chunk', created, model, choices: [{ index: 0, delta: { content: chunk.text ?? '' }, finish_reason: null }] })
        } else if (chunk.type === 'reasoning-delta') {
          sendSse({ id, object: 'chat.completion.chunk', created, model, choices: [{ index: 0, delta: { reasoning: chunk.text ?? '' }, finish_reason: null }] })
        } else if (chunk.type === 'tool-call-delta') {
          const key = chunk.index ?? 0
          let slot = wire.get(key)
          const first = slot === undefined
          if (first) slot = wire.size
          if (first) wire.set(key, slot)
          sendSse({ id, object: 'chat.completion.chunk', created, model, choices: [{ index: 0, delta: { tool_calls: [{ index: slot, ...(first ? { id: chunk.id ?? `call_${slot}`, type: 'function', function: { name: chunk.name ?? '', arguments: '' } } : {}) }] }, finish_reason: null }] })
          if (chunk.argumentsDelta) sendSse({ id, object: 'chat.completion.chunk', created, model, choices: [{ index: 0, delta: { tool_calls: [{ index: slot, function: { arguments: chunk.argumentsDelta } }] }, finish_reason: null }] })
          let call = outcome.toolCalls.find(row => row.slot === slot)
          if (call === undefined) { call = { slot, id: chunk.id ?? `call_${slot}`, name: chunk.name ?? '', arguments: '' }; outcome.toolCalls.push(call) }
          call.arguments += chunk.argumentsDelta ?? ''
          if (chunk.name) call.name = chunk.name
        } else if (chunk.type === 'usage') {
          outcome.usage = toOpenAiUsage(chunk.usage)
          sendSse({ id, object: 'chat.completion.chunk', created, model, choices: [], usage: outcome.usage })
        } else if (chunk.type === 'finish') {
          if (chunk.reason?.kind === 'max-tokens') outcome.truncated = true
          if (chunk.reason?.kind === 'error' || chunk.reason?.kind === 'aborted') {
            outcome.failure = chunk.reason?.failure ?? { message: 'request failed' }
            outcome.error = outcome.failure.message ?? 'request failed'
          }
        }
      }
    } catch (error) {
      if (!res.destroyed) {
        sendSse({ error: { message: String(error?.message ?? error), type: 'server_error' } })
        res.write('data: [DONE]\n\n'); res.end()
      }
      return
    }
    if (outcome.error !== undefined) {
      if (!res.destroyed) { sendSse({ error: { message: outcome.error, type: 'server_error' } }); res.write('data: [DONE]\n\n'); res.end() }
      return
    }
    const calls = outcome.toolCalls
    sendSse({ id, object: 'chat.completion.chunk', created, model, choices: [{ index: 0, delta: {}, finish_reason: calls.length ? 'tool_calls' : outcome.truncated ? 'length' : 'stop' }] })
    res.write('data: [DONE]\n\n')
    res.end()
  }

  async function serveResponses(res, id, created, model, opts, wantsStream) {
    if (!wantsStream) {
      const tools = new Map()
      const outcome = { text: '', toolCalls: [], usage: undefined, truncated: false, error: undefined, failure: null }
      try {
        for await (const chunk of deps.stream(opts)) foldOpenAi(outcome, tools, chunk)
      } catch (error) { return openAiError(res, 502, 'server_error', String(error?.message ?? error)) }
      if (outcome.error !== undefined) return openAiFailure(res, outcome, false)
      const rows = []
      if (outcome.text !== '') rows.push({ type: 'message', role: 'assistant', content: [{ type: 'output_text', text: outcome.text }] })
      for (const call of outcome.toolCalls) rows.push({ type: 'function_call', call_id: call.id, name: call.name, arguments: call.arguments })
      jsonBody(res, 200, {
        id, object: 'response', created_at: created, model,
        status: outcome.truncated ? 'incomplete' : 'completed',
        ...(outcome.truncated ? { incomplete_details: { reason: 'max_output_tokens' } } : {}),
        output: rows,
        usage: { input_tokens: outcome.usage?.prompt_tokens ?? 0, output_tokens: outcome.usage?.completion_tokens ?? 0, total_tokens: outcome.usage?.total_tokens ?? 0 },
      })
      return
    }
    openStreamHeaders(res)
    const say = (type, payload) => { if (!res.destroyed) res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...payload })}\n\n`) }
    const response = (over = {}) => ({ id, object: 'response', created_at: created, model, status: 'in_progress', output: [], usage: undefined, ...over })
    say('response.created', { response: response() })
    const wire = new Map()
    const calls = new Map()
    const outcome = { text: '', toolCalls: [], usage: undefined, truncated: false, error: undefined, failure: null }
    let nextOutputIndex = 0
    let messageIndex
    const order = []
    const announceMessage = () => {
      if (messageIndex !== undefined) return
      messageIndex = nextOutputIndex++
      order.push('message')
      say('response.output_item.added', { output_index: messageIndex, item: { type: 'message', role: 'assistant', item_id: `msg_${messageIndex}`, content: [] } })
    }
    const announceCall = (slot, name) => {
      if (calls.has(slot)) return
      const index = nextOutputIndex++
      calls.set(slot, index)
      order.push(index)
      say('response.output_item.added', { output_index: index, item: { type: 'function_call', item_id: `fc_${index}`, call_id: `fc_${index}`, name, arguments: '' } })
    }
    try {
      for await (const chunk of deps.stream(opts)) {
        if (res.destroyed) break
        if (chunk.type === 'text-delta') {
          announceMessage()
          outcome.text += chunk.text ?? ''
          say('response.output_text.delta', { item_id: `msg_${messageIndex}`, output_index: messageIndex, delta: chunk.text ?? '' })
        } else if (chunk.type === 'reasoning-delta') {
          announceMessage()
          outcome.text += chunk.text ?? ''
          say('response.reasoning.delta', { item_id: `msg_${messageIndex}`, output_index: messageIndex, delta: chunk.text ?? '' })
        } else if (chunk.type === 'tool-call-delta') {
          const key = chunk.index ?? 0
          let call = wire.get(key)
          if (call === undefined) { const slot = wire.size; call = { slot, id: chunk.id ?? `call_${slot}`, name: chunk.name ?? '', arguments: '' }; wire.set(key, call); outcome.toolCalls.push(call); announceCall(slot, call.name) }
          else { if (chunk.id) call.id = chunk.id; if (chunk.name && call.name === '') call.name = chunk.name }
          call.arguments += chunk.argumentsDelta ?? ''
          say('response.function_call_arguments.delta', { item_id: `fc_${calls.get(call.slot)}`, output_index: calls.get(call.slot), delta: chunk.argumentsDelta ?? '' })
        } else if (chunk.type === 'usage') {
          outcome.usage = toOpenAiUsage(chunk.usage)
        } else if (chunk.type === 'finish') {
          if (chunk.reason?.kind === 'max-tokens') outcome.truncated = true
          if (chunk.reason?.kind === 'error' || chunk.reason?.kind === 'aborted') {
            outcome.failure = chunk.reason?.failure ?? { message: 'request failed' }
            outcome.error = outcome.failure.message ?? 'request failed'
          }
        }
      }
    } catch (error) {
      say('response.failed', { response: response({ status: 'failed', error: { message: String(error?.message ?? error) } }) })
      res.end()
      return
    }
    if (outcome.error !== undefined) {
      say('response.failed', { response: response({ status: 'failed', error: { message: outcome.error } }) })
      res.end()
      return
    }
    const finalRows = []
    for (const item of order) {
      if (item === 'message') {
        if (outcome.text !== '') finalRows.push({ type: 'message', role: 'assistant', content: [{ type: 'output_text', text: outcome.text }] })
        continue
      }
      const call = outcome.toolCalls.find(row => calls.get(row.slot) === item)
      if (call !== undefined) finalRows.push({ type: 'function_call', call_id: call.id, name: call.name, arguments: call.arguments })
    }
    const finalUsage = outcome.usage === undefined ? undefined : {
      input_tokens: outcome.usage.prompt_tokens, output_tokens: outcome.usage.completion_tokens, total_tokens: outcome.usage.total_tokens,
      input_tokens_details: { cached_tokens: outcome.usage.prompt_tokens_details?.cached_tokens ?? 0 },
      output_tokens_details: { reasoning_tokens: outcome.usage.completion_tokens_details?.reasoning_tokens ?? 0 },
    }
    say('response.completed', { response: response({ status: outcome.truncated ? 'incomplete' : 'completed', output: finalRows, usage: finalUsage, ...(outcome.truncated ? { incomplete_details: { reason: 'max_output_tokens' } } : {}) }) })
    res.end()
  }

  async function messagesEndpoint(req, res, groupId) {
    let body
    try { body = await readJson(req) }
    catch (error) { anthropicError(res, error.statusCode ?? 400, 'invalid_request_error', error.message); return }
    try {
      const { modelId, suffix } = resolveModel(groupId, body.model)
      const parsed = await deps.parseAnthropic(body, suffix, groupId)
      const requestedEffort = parsed.reasoningEffort
      if (requestedEffort !== undefined) validateEffort(deps, groupId, modelId, requestedEffort)
      const system = parsed.system === '' || parsed.system === undefined
        ? parsed.messages
        : [{ role: 'system', content: [{ type: 'text', text: parsed.system }] }, ...parsed.messages]
      const controller = new AbortController()
      req.once('aborted', () => controller.abort())
      res.once('close', () => { if (!res.writableEnded) controller.abort() })
      const opts = {
        groupId, modelId, messages: system, tools: parsed.tools,
        maxTokens: parsed.maxTokens, temperature: parsed.temperature,
        reasoningEffort: requestedEffort, requestedModel: String(body.model ?? modelId), signal: controller.signal,
      }
      const codec = deps.anthropic
      const wantsStream = parsed.stream === true
      const id = `msg_${crypto.randomBytes(12).toString('hex')}`
      const state = { messageId: id, model: String(body.model ?? modelId), started: false, finished: false, blockIndex: 0, openBlock: null, toolSlots: new Map(), inputTokens: 0, outputTokens: 0, stopReason: null }
      if (!wantsStream) {
        const outcome = { text: '', thinking: '', toolCalls: [], usage: undefined, truncated: false, error: undefined }
        for await (const chunk of deps.stream(opts)) codec.foldAnthropicOutcome(outcome, chunk)
        if (outcome.error !== undefined) {
          anthropicError(res, outcome.failure?.code === 'CLIENT_ERROR' ? 400 : 502, 'api_error', String(outcome.error))
          return
        }
        jsonBody(res, 200, codec.anthropicMessage(outcome, { model: String(body.model ?? modelId), id }))
        return
      }
      openStreamHeaders(res)
      // Peek the first chunk so an early failure can still answer with a real HTTP error.
      let iterator
      try {
        iterator = deps.stream(opts)[Symbol.asyncIterator]()
        let first
        try { first = await iterator.next() } catch (error) {
          if (!res.headersSent) anthropicError(res, 502, 'api_error', String(error?.message ?? error))
          else res.end()
          return
        }
        if (first.done === true) {
          for (const frame of codec.anthropicFrames({ type: 'finish', reason: { kind: 'stop' } }, state)) res.write(frame)
          res.end()
          return
        }
        if (first.value?.type === 'finish' && first.value?.reason?.kind === 'error') {
          // No headers sent yet because openStreamHeaders only wrote once; we wrote already, so close as an SSE error event.
          for (const frame of codec.anthropicFrames(first.value, state)) res.write(frame)
          res.end()
          return
        }
        for (const frame of codec.anthropicFrames(first.value, state)) if (!res.destroyed) res.write(frame)
        while (true) {
          const row = await iterator.next()
          if (row.done === true) break
          if (res.destroyed) break
          for (const frame of codec.anthropicFrames(row.value, state)) if (!res.destroyed) res.write(frame)
        }
      } catch (error) {
        if (!state.finished && !res.destroyed) {
          for (const frame of codec.anthropicFrames({ type: 'finish', reason: { kind: 'error', failure: { message: String(error?.message ?? error) } } }, state)) res.write(frame)
        }
      }
      if (!res.writableEnded) res.end()
    } catch (error) {
      const status = Number(error?.statusCode)
      const code = Number.isInteger(status) && status >= 400 && status <= 599 ? status : 500
      if (!res.headersSent) anthropicError(res, code, code === 404 ? 'not_found_error' : code >= 500 ? 'api_error' : 'invalid_request_error', String(error?.message ?? error))
      else if (!res.writableEnded) res.end()
    }
  }

  function foldOpenAi(outcome, tools, chunk) {
    if (chunk.type === 'text-delta') outcome.text += chunk.text ?? ''
    else if (chunk.type === 'tool-call-delta') {
      const slot = chunk.index ?? 0
      let call = tools.get(slot)
      if (call === undefined) { call = { slot, id: chunk.id ?? `call_${slot}`, name: chunk.name ?? '', arguments: '' }; tools.set(slot, call); outcome.toolCalls.push(call) }
      call.arguments += chunk.argumentsDelta ?? ''
      if (chunk.name) call.name = chunk.name
      if (chunk.id) call.id = chunk.id
    } else if (chunk.type === 'usage') outcome.usage = toOpenAiUsage(chunk.usage)
    else if (chunk.type === 'finish') {
      if (chunk.reason?.kind === 'max-tokens') outcome.truncated = true
      if (chunk.reason?.kind === 'error' || chunk.reason?.kind === 'aborted') {
        outcome.failure = chunk.reason?.failure ?? { message: 'request failed' }
        outcome.error = outcome.failure.message ?? 'request failed'
      }
    }
  }

  function openAiFailure(res, outcome, anthropic) {
    const failure = outcome.failure ?? { message: outcome.error ?? 'request failed' }
    const status = failure.code === 'CLIENT_ERROR' ? 400 : 502
    if (anthropic) anthropicError(res, status, status === 400 ? 'invalid_request_error' : 'api_error', String(failure.message ?? 'request failed'))
    else openAiError(res, status, status === 400 ? 'invalid_request_error' : 'server_error', String(failure.message ?? 'request failed'), failure.code ?? null)
  }

  async function syncOnce() {
    const cfg = deps.config()
    const wanted = cfg.enabled === true
    const host = cfg.host === '0.0.0.0' ? '0.0.0.0' : '127.0.0.1'
    const wantedPort = Number.isFinite(Number(cfg.port)) && Number(cfg.port) > 0 ? Math.trunc(Number(cfg.port)) : 0
    if (server !== null && wanted && boundHost === host && (wantedPort === 0 || boundPort === wantedPort)) return
    if (server !== null) {
      const closing = server
      server = null
      await new Promise(resolve => { closing.closeAllConnections?.(); closing.close(() => resolve()) })
    }
    if (!wanted) { error = ''; return }
    try {
      const next = http.createServer((req, res) => {
        void handle(req, res).catch(err => {
          deps.log?.(`gateway request failed: ${err?.message ?? err}`)
          if (!res.headersSent) openAiError(res, 502, 'server_error', String(err?.message ?? err))
          else if (!res.writableEnded) res.end()
        })
      })
      const bound = await new Promise((resolve, reject) => {
        const onError = err => { next.off('listening', onListening); reject(err) }
        const onListening = () => { next.off('error', onError); resolve(next.address()) }
        next.once('error', onError)
        next.once('listening', onListening)
        next.listen(wantedPort, host)
      })
      server = next
      boundHost = host
      boundPort = typeof bound === 'object' && bound !== null ? bound.port : wantedPort
      error = ''
    } catch (err) {
      error = String(err?.message ?? err)
      deps.log?.(`gateway could not listen: ${error}`)
    }
  }

  function sync() {
    const run = chain.then(syncOnce, syncOnce)
    chain = run.catch(() => {})
    return run
  }

  function state() {
    const cfg = deps.config()
    const host = boundHost || cfg.host || '127.0.0.1'
    const port = server !== null ? boundPort : (Number.isFinite(Number(cfg.port)) ? Math.trunc(Number(cfg.port)) : 0)
    const interfaces = deps.interfaces?.()
    const addresses = server === null ? [] : displayAddresses(host, interfaces)
    const groups = deps.groups().map(group => ({
      id: group.id,
      name: group.name,
      enabled: group.enabled !== false,
      url: port > 0 ? `http://${addresses[0] ?? '127.0.0.1'}:${port}/g/${encodeURIComponent(group.id)}/v1` : '',
      models: group.models ?? [],
    }))
    return {
      enabled: cfg.enabled === true,
      running: server !== null,
      host: cfg.host ?? '127.0.0.1',
      port,
      error,
      addresses,
      groups,
    }
  }

  async function close() {
    if (server !== null) {
      const closing = server
      server = null
      await new Promise(resolve => { closing.closeAllConnections?.(); closing.close(() => resolve()) })
    }
  }

  return { state, sync, close, handle, boundAddress: () => ({ host: boundHost, port: boundPort }) }
}
