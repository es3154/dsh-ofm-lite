/**
 * OpenAI Chat / Responses request → internal dispatcher options.
 * Ported from the old src/core/completion.js fromOpenAiMessages.
 *
 * ⚠️ assistant 行必须带 `source`：宿主 dsh-llm 的 `forAdapter` 对每条 assistant
 * 消息读 `message.source.replayState`（真机 2026-12-16 实测：缺 source 时多轮
 * 对话在派发处抛 `Cannot read properties of undefined (reading 'replayState')`，
 * 五条渠道 1ms 全灭）。kind:'model' + provider/model 归因即可，replayState 缺省
 * 表示「无续写包」，宿主会原样放行。
 */
export function fromOpenAiMessages(body, isResponses, provider, modelId) {
  const out = []
  const rows = isResponses
    ? normaliseResponsesInput(body.input)
    : (Array.isArray(body.messages) ? body.messages : [])
  for (const row of rows) {
    const role = row.role ?? 'user'
    const content = []
    if (typeof row.content === 'string') {
      if (row.content !== '') content.push({ type: 'text', text: row.content })
    } else if (Array.isArray(row.content)) {
      for (const part of row.content) {
        if (typeof part === 'string') { if (part !== '') content.push({ type: 'text', text: part }); continue }
        const text = part?.text ?? part?.input_text ?? part?.output_text
        if (typeof text === 'string' && text !== '') content.push({ type: 'text', text })
        const image = part?.image_url?.url ?? part?.image_url
        if (typeof image === 'string' && image !== '') {
          content.push({ type: 'image', attachment: { attachmentId: `url:${image.slice(0, 64)}`, mediaType: 'image/png', bytes: 0, width: 0, height: 0, url: image } })
        }
      }
    }
    if (role === 'tool') {
      out.push({ role: 'tool', content: [{ type: 'text', text: typeof row.content === 'string' ? row.content : JSON.stringify(row.content ?? '') }], toolCallId: row.tool_call_id ?? '', source: { kind: 'tool', callId: row.tool_call_id ?? '' } })
      continue
    }
    if (role === 'assistant' && Array.isArray(row.tool_calls)) {
      for (const call of row.tool_calls) {
        content.push({ type: 'tool-call', id: call.id ?? '', name: call.function?.name ?? '', arguments: call.function?.arguments ?? '{}' })
      }
    }
    if (content.length === 0) continue
    out.push({
      role: role === 'developer' ? 'developer' : role === 'system' ? 'system' : role === 'assistant' ? 'assistant' : 'user',
      content,
      ...role === 'assistant' ? { source: { kind: 'model', provider: String(provider ?? ''), model: String(modelId ?? '') } } : {},
    })
  }
  return out
}

function normaliseResponsesInput(input) {
  if (typeof input === 'string') return [{ role: 'user', content: input }]
  if (!Array.isArray(input)) return []
  return input.map(row => {
    if (typeof row === 'string') return { role: 'user', content: row }
    if (row.type === 'function_call') return { role: 'assistant', content: [], tool_calls: [{ id: row.call_id, function: { name: row.name, arguments: row.arguments } }] }
    if (row.type === 'function_call_output') return { role: 'tool', content: String(row.output ?? ''), tool_call_id: row.call_id }
    return row
  })
}

function normalizeTools(raw) {
  const list = Array.isArray(raw) ? raw : []
  return list.map(tool => {
    const name = tool?.name ?? tool?.function?.name
    if (typeof name !== 'string' || name.trim() === '') return null
    const parameters = tool?.parameters ?? tool?.function?.parameters ?? { type: 'object', properties: {} }
    return { name, description: String(tool?.description ?? tool?.function?.description ?? ''), parameters }
  }).filter(Boolean)
}

/** Parse an OpenAI Chat or Responses body into dispatcher options. */
export function parseOpenAiBody(body, responses, groupId) {
  const messages = fromOpenAiMessages(body, responses === true, groupId)
  const tools = normalizeTools(body.tools)
  const maxTokens = Number.isFinite(body.max_tokens) ? body.max_tokens
    : Number.isFinite(body.max_completion_tokens) ? body.max_completion_tokens
      : Number.isFinite(body.max_output_tokens) ? body.max_output_tokens : undefined
  const temperature = typeof body.temperature === 'number' && Number.isFinite(body.temperature) ? body.temperature : undefined
  return { messages, ...(tools.length > 0 ? { tools } : {}), ...(maxTokens === undefined ? {} : { maxTokens }), ...(temperature === undefined ? {} : { temperature }) }
}

/** Anthropic body → dispatcher options (via the copied anthropic codec). */
export function parseAnthropicBody(body, codec, suffix, groupId) {
  const parsed = codec.fromAnthropicRequest(body, groupId)
  if (parsed.error !== undefined) throw Object.assign(new Error(parsed.error), { statusCode: 400 })
  if (suffix === 'balanced' || suffix === 'light' || suffix === 'deep') {
    // legacy free-ladder suffix on a model name: map into the new ladder names
    parsed.reasoningEffort = suffix === 'light' ? 'low' : suffix === 'deep' ? 'high' : 'medium'
  }
  return parsed
}

// ── 图片入站：data URL → 宿主附件引用 ─────────────────────────────────────────
// 渠道适配器读的是 `ctx.attachments` 的真实引用（saveImage 返回 sha256: 内容寻址
// id）；把 data URL 塞进 attachmentId 会让派发处报 `Attachment reference is
// invalid`（2026-12-16 真机实测，kimi-k3 视觉轮全渠道 1ms 拒）。http(s) 外链
// 明确拒绝而不是网关代抓 —— 那是真实的 SSRF 面（与渠道包 8326 网关同一决定）。
const IMAGE_MEDIA = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
const MAX_IMAGE_BYTES = 20 * 1024 * 1024
const MAX_IMAGES_PER_MESSAGE = 20
const DATA_URL = /^data:([^;,]+)(;[^,]*)?,(.*)$/s
const BASE64 = /^[A-Za-z0-9+/]*={0,2}$/

function parseImageDataUrl(url) {
  if (typeof url !== 'string') return undefined
  const matched = DATA_URL.exec(url.trim())
  if (matched === null) return undefined
  const [, mediaType = '', parameters = '', payload = ''] = matched
  if (!/;base64/i.test(parameters)) return undefined
  const compact = payload.replace(/\s+/g, '')
  if (compact.length === 0 || !BASE64.test(compact)) return undefined
  let bytes
  try { bytes = Buffer.from(compact, 'base64') } catch { return undefined }
  if (bytes.length === 0) return undefined
  return { mediaType: mediaType.trim().toLowerCase(), data: new Uint8Array(bytes) }
}

/**
 * 把消息里的 image 块从 data URL 换成真实附件引用（原地改）。
 * @param {Array} messages harness 形态消息（两个 codec 的产物）
 * @param {{saveImage: Function}|undefined} bridge 宿主 attachments 桥
 */
export async function resolveImageBlocks(messages, bridge) {
  const walk = async blocks => {
    if (!Array.isArray(blocks)) return
    for (const block of blocks) {
      if (block?.type === 'tool_result' && Array.isArray(block.content)) { await walk(block.content); continue }
      if (block?.type !== 'image') continue
      const url = block.attachment?.url
      if (typeof url === 'string' && /^https?:/i.test(url)) {
        throw Object.assign(new Error('remote image URLs are not fetched by the gateway (SSRF guard); send a base64 data: URL instead'), { statusCode: 400, code: 'unsupported_image_url' })
      }
      const parsed = parseImageDataUrl(url)
      if (parsed === undefined) {
        throw Object.assign(new Error('image block carries no decodable base64 data URL'), { statusCode: 400, code: 'invalid_image' })
      }
      if (!IMAGE_MEDIA.has(parsed.mediaType)) {
        throw Object.assign(new Error(`unsupported image media type "${parsed.mediaType}" (png/jpeg/webp/gif)`), { statusCode: 400, code: 'unsupported_media_type' })
      }
      if (parsed.data.length > MAX_IMAGE_BYTES) {
        throw Object.assign(new Error(`image is ${parsed.data.length} bytes, above the ${MAX_IMAGE_BYTES} limit`), { statusCode: 413, code: 'image_too_large' })
      }
      if (bridge === undefined || typeof bridge.saveImage !== 'function') {
        throw Object.assign(new Error('the gateway cannot store images: the host attachment service is not loaded'), { statusCode: 503, code: 'attachments_unavailable' })
      }
      const ref = await bridge.saveImage({ data: parsed.data, mediaType: parsed.mediaType })
      if (ref === undefined || ref === null || typeof ref.attachmentId !== 'string') {
        throw Object.assign(new Error('the attachment service returned no reference for this image'), { statusCode: 502, code: 'attachment_failed' })
      }
      block.attachment = {
        attachmentId: ref.attachmentId,
        mediaType: typeof ref.mediaType === 'string' ? ref.mediaType : parsed.mediaType,
        bytes: Number(ref.bytes) || parsed.data.length,
        width: Number(ref.width) || 0,
        height: Number(ref.height) || 0,
      }
    }
  }
  let count = 0
  for (const message of Array.isArray(messages) ? messages : []) {
    const blocks = Array.isArray(message.content) ? message.content : []
    count += blocks.filter(b => b?.type === 'image').length
    await walk(blocks)
  }
  if (count > MAX_IMAGES_PER_MESSAGE) {
    throw Object.assign(new Error(`a message carries ${count} images, above the ${MAX_IMAGES_PER_MESSAGE} limit`), { statusCode: 400, code: 'too_many_images' })
  }
}
