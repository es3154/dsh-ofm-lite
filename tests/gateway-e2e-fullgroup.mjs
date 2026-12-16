import http from 'node:http'

const KEY = process.env.OFM_LITE_GATEWAY_KEY ?? 'ofml-e2e-seed-key-0001'
const GROUP = 'ofm-e2e-test'
const req = (method, path, body, stream = false) => new Promise((resolve, reject) => {
  const r = http.request({
    host: '127.0.0.1', port: 18600, method, path,
    headers: { authorization: `Bearer ${KEY}`, ...(body ? { 'content-type': 'application/json' } : {}) },
  }, res => {
    const chunks = []
    res.on('data', c => chunks.push(c))
    res.on('end', () => resolve({ status: res.statusCode, text: Buffer.concat(chunks).toString('utf8'), headers: res.headers }))
  })
  r.on('error', reject)
  if (body !== undefined) r.write(JSON.stringify(body))
  r.end()
})
const chat = (model, messages, extra = {}) => req('POST', `/g/${GROUP}/v1/chat/completions`, {
  model, messages, max_tokens: 200, ...extra,
})
const textOf = r => {
  try { const j = JSON.parse(r.text); return j.choices?.[0]?.message?.content ?? JSON.stringify(j.error ?? j).slice(0, 120) }
  catch { return r.text.slice(0, 120) }
}
// 1x1 红色 PNG（vision 测试用）
const PNG_1X1 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

const main = async () => {
  // ── 0. 分组模型清单 ────────────────────────────────────────────────────────
  let r = await req('GET', `/g/${GROUP}/v1/models`)
  const list = JSON.parse(r.text).data
  console.log(`[models] ${r.status} — ${list.length} 个模型`)
  console.log('  ' + list.map(m => m.id.replace('merged:', '')).join(', '))

  // ── 1. 三轮纯文本对话（glm-5.3） ──────────────────────────────────────────
  console.log('\n[3-round chat · merged:glm-5.3]')
  let messages = [{ role: 'user', content: '记住这个数字：42。只回复"记住了"。' }]
  r = await chat('merged:glm-5.3', messages)
  console.log('  round1:', r.status, JSON.stringify(textOf(r)))
  messages.push({ role: 'assistant', content: textOf(r) }, { role: 'user', content: '再记住一个颜色：青色。只回复"记住了"。' })
  r = await chat('merged:glm-5.3', messages)
  console.log('  round2:', r.status, JSON.stringify(textOf(r)))
  messages.push({ role: 'assistant', content: textOf(r) }, { role: 'user', content: '我之前给你的数字和颜色分别是什么？只回"数字X颜色Y"格式。' })
  r = await chat('merged:glm-5.3', messages)
  console.log('  round3:', r.status, JSON.stringify(textOf(r)))

  // ── 2. 多轮 + 工具往返（deepseek-v4.1-flash，流式） ───────────────────────
  console.log('\n[multi-turn + tool roundtrip · merged:deepseek-v4.1-flash, stream]')
  const tools = [{ type: 'function', function: { name: 'get_time', description: '获取当前时间', parameters: { type: 'object', properties: {} } } }]
  let mt = [{ role: 'user', content: '现在几点了？必须调用 get_time 工具。' }]
  r = await chat('merged:deepseek-v4.1-flash', mt, { tools, stream: true })
  const called = r.text.includes('tool_calls')
  console.log('  round1:', r.status, 'tool_calls in stream:', called)
  mt.push(
    { role: 'assistant', content: '', tool_calls: [{ id: 'call_t1', type: 'function', function: { name: 'get_time', arguments: '{}' } }] },
    { role: 'tool', tool_call_id: 'call_t1', content: '2026-12-16 14:48' },
    { role: 'user', content: '那刚才那个时间是什么？只回时间。' },
  )
  r = await chat('merged:deepseek-v4.1-flash', mt, { tools, stream: true })
  console.log('  round2:', r.status, 'has [DONE]:', r.text.includes('data: [DONE]'), 'content:', JSON.stringify(textOf(r).slice(0, 100)))

  // ── 3. 多轮 + 图片（vision 模型） ─────────────────────────────────────────
  console.log('\n[multi-turn + image · merged:kimi-k3]')
  let vt = [{ role: 'user', content: [
    { type: 'text', text: '这张图是什么颜色？只回颜色名。' },
    { type: 'image_url', image_url: { url: `data:image/png;base64,${PNG_1X1}` } },
  ] }]
  r = await chat('merged:kimi-k3', vt)
  console.log('  round1:', r.status, JSON.stringify(textOf(r)))
  vt.push({ role: 'assistant', content: textOf(r) }, { role: 'user', content: '结合刚才的图，红色还是蓝色？只回一个词。' })
  r = await chat('merged:kimi-k3', vt)
  console.log('  round2:', r.status, JSON.stringify(textOf(r)))

  // ── 4. 其余渠道抽 3 个模型冒烟（单轮，验证分组内派发覆盖） ─────────────────
  for (const m of ['merged:minimax-m4', 'merged:qwen3.8-max', 'merged:hy4flash']) {
    r = await chat(m, [{ role: 'user', content: '只回复两个字：在线' }], { max_tokens: 64 })
    console.log(`[smoke ${m}]`, r.status, JSON.stringify(textOf(r).slice(0, 60)))
  }

  console.log('\nDONE')
}
main().catch(e => { console.error('FATAL', e?.message ?? e); process.exit(1) })
