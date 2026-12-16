import http from 'node:http'

const KEY = process.env.OFM_LITE_GATEWAY_KEY ?? 'ofml-e2e-seed-key-0001'
const GROUP = 'ofm-e2e-test'
const req = (method, path, body) => new Promise((resolve, reject) => {
  const r = http.request({
    host: '127.0.0.1', port: 18600, method, path,
    headers: { authorization: `Bearer ${KEY}`, ...(body ? { 'content-type': 'application/json' } : {}) },
  }, res => {
    const chunks = []
    res.on('data', c => chunks.push(c))
    res.on('end', () => resolve({ status: res.statusCode, text: Buffer.concat(chunks).toString('utf8') }))
  })
  r.on('error', reject)
  if (body !== undefined) r.write(JSON.stringify(body))
  r.end()
})
const chat = (model, messages, extra = {}) => req('POST', `/g/${GROUP}/v1/chat/completions`, { model, messages, ...extra })
const textOf = r => {
  try { const j = JSON.parse(r.text); return j.choices?.[0]?.message?.content ?? JSON.stringify(j.error ?? j).slice(0, 140) }
  catch { return r.text.slice(0, 140) }
}
const finishOf = r => {
  try { return JSON.parse(r.text).choices?.[0]?.finish_reason ?? '—' } catch { return '—' }
}
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

const main = async () => {
  console.log('== ofm-lite 全量回归 @', new Date().toLocaleTimeString('zh-CN'), '==')

  // 0. models
  let r = await req('GET', `/g/${GROUP}/v1/models`)
  const list = JSON.parse(r.text).data
  console.log(`\n[models] ${r.status} — ${list.length} 个模型`)

  // 1. 五轮深度多轮（glm-5.3）：数字/颜色/顺序记忆链
  console.log('\n[5-round memory chain · merged:glm-5.3]')
  const facts = [['数字', '42'], ['颜色', '青色'], ['城市', '杭州']]
  let msgs = [{ role: 'user', content: `记住${facts[0][0]}：${facts[0][1]}。只回"记住了"。` }]
  r = await chat('merged:glm-5.3', msgs, { max_tokens: 512 })
  console.log(`  r1: ${r.status} ${JSON.stringify(textOf(r))}`)
  msgs.push({ role: 'assistant', content: textOf(r) }, { role: 'user', content: `再记住${facts[1][0]}：${facts[1][1]}。只回"记住了"。` })
  r = await chat('merged:glm-5.3', msgs, { max_tokens: 512 })
  console.log(`  r2: ${r.status} ${JSON.stringify(textOf(r))}`)
  msgs.push({ role: 'assistant', content: textOf(r) }, { role: 'user', content: `最后记住${facts[2][0]}：${facts[2][1]}。只回"记住了"。` })
  r = await chat('merged:glm-5.3', msgs, { max_tokens: 512 })
  console.log(`  r3: ${r.status} ${JSON.stringify(textOf(r))}`)
  msgs.push({ role: 'assistant', content: textOf(r) }, { role: 'user', content: '把三样东西按我给你的顺序报出来，格式"数字X颜色Y城市Z"。' })
  r = await chat('merged:glm-5.3', msgs, { max_tokens: 512 })
  console.log(`  r4: ${r.status} ${JSON.stringify(textOf(r))}`)
  msgs.push({ role: 'assistant', content: textOf(r) }, { role: 'user', content: '其中数字乘2再减4等于多少？只回数字。' })
  r = await chat('merged:glm-5.3', msgs, { max_tokens: 512 })
  console.log(`  r5: ${r.status} ${JSON.stringify(textOf(r))} (期望 80)`)

  // 2. 工具多轮 + 并行工具调用（deepseek-v4.1-flash 流式）
  console.log('\n[tool roundtrip + parallel · merged:deepseek-v4.1-flash, stream]')
  const tools = [
    { type: 'function', function: { name: 'get_time', description: '获取当前时间', parameters: { type: 'object', properties: {} } } },
    { type: 'function', function: { name: 'get_weather', description: '获取天气', parameters: { type: 'object', properties: { city: { type: 'string' } } } } },
  ]
  let mt = [{ role: 'user', content: '先查时间，再查杭州天气，然后一起告诉我。' }]
  r = await chat('merged:deepseek-v4.1-flash', mt, { tools, stream: true, max_tokens: 1024 })
  console.log(`  r1: ${r.status} tool_calls in stream: ${r.text.includes('tool_calls')}`)
  mt.push(
    { role: 'assistant', content: '', tool_calls: [
      { id: 'call_t1', type: 'function', function: { name: 'get_time', arguments: '{}' } },
      { id: 'call_w1', type: 'function', function: { name: 'get_weather', arguments: '{"city":"杭州"}' } },
    ] },
    { role: 'tool', tool_call_id: 'call_t1', content: '2026-12-16 15:02' },
    { role: 'tool', tool_call_id: 'call_w1', content: '晴 12°C' },
    { role: 'user', content: '把刚才两个结果合成一句话告诉我。' },
  )
  r = await chat('merged:deepseek-v4.1-flash', mt, { tools, stream: true, max_tokens: 1024 })
  const contentOnly = r.text.split('\n').filter(l => l.startsWith('data: {') && l.includes('"content"'))
    .map(l => { try { return JSON.parse(l.slice(6)).choices[0].delta.content ?? '' } catch { return '' } }).join('')
  console.log(`  r2: ${r.status} [DONE]:${r.text.includes('data: [DONE]')} content: ${JSON.stringify(contentOnly.slice(0, 80))}`)

  // 3. 视觉两轮（kimi-k3）
  console.log('\n[2-round vision · merged:kimi-k3]')
  let vt = [{ role: 'user', content: [
    { type: 'text', text: '这张图是什么颜色？只回颜色名。' },
    { type: 'image_url', image_url: { url: PNG } },
  ] }]
  r = await chat('merged:kimi-k3', vt, { max_tokens: 1024 })
  console.log(`  r1: ${r.status} ${JSON.stringify(textOf(r))} finish=${finishOf(r)}`)
  vt.push({ role: 'assistant', content: textOf(r) }, { role: 'user', content: '再结合图确认下：更接近红还是蓝？只回一个词。' })
  r = await chat('merged:kimi-k3', vt, { max_tokens: 1024 })
  console.log(`  r2: ${r.status} ${JSON.stringify(textOf(r))} finish=${finishOf(r)}`)

  // 4. Anthropic 多轮（含 thinking 块）
  console.log('\n[anthropic multi-turn + thinking · /v1/messages]')
  r = await req('POST', `/g/${GROUP}/v1/messages`, {
    model: 'merged:glm-5.3', max_tokens: 512,
    messages: [
      { role: 'user', content: '我叫小明。只回"好的"。' },
      { role: 'assistant', content: [{ type: 'thinking', thinking: '用户告知姓名' }, { type: 'text', text: '好的' }] },
      { role: 'user', content: '我叫什么名字？只回名字。' },
    ],
  })
  const mj = JSON.parse(r.text)
  console.log(`  status ${r.status} text: ${JSON.stringify((mj.content ?? []).filter(b => b.type === 'text').map(b => b.text).join(''))} (期望 小明)`)

  // 5. Responses 多轮
  console.log('\n[responses multi-turn · /v1/responses]')
  r = await req('POST', `/g/${GROUP}/v1/responses`, {
    model: 'merged:glm-5.3', max_output_tokens: 512,
    input: [
      { role: 'user', content: '记住暗号：苹果。只回"收到"。' },
      { role: 'assistant', content: '收到' },
      { role: 'user', content: '暗号是什么？只回暗号。' },
    ],
  })
  const rj = JSON.parse(r.text)
  console.log(`  status ${r.status} ${rj.status} text: ${JSON.stringify((rj.output ?? []).flatMap(o => o.content ?? []).map(c => c.text).join(''))} (期望 苹果)`)

  // 6. 换人故障演练：先打一次触发限流再换渠道的模型
  console.log('\n[failover smoke · merged:glm-5.3 quick x3]')
  for (let i = 1; i <= 3; i++) {
    r = await chat('merged:glm-5.3', [{ role: 'user', content: '只回一个字：快' }], { max_tokens: 128 })
    console.log(`  x${i}: ${r.status} ${JSON.stringify(textOf(r))}`)
  }

  console.log('\n== DONE ==')
}
main().catch(e => { console.error('FATAL', e?.message ?? e); process.exit(1) })
