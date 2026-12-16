import http from 'node:http'

const KEY = process.env.OFM_LITE_GATEWAY_KEY ?? 'ofml-e2e-seed-key-0001'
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

const main = async () => {
  // 模拟 DSH 第二轮请求：历史里带 assistant（含 tool_calls）+ tool 结果。
  // 修复前这会在派发处抛 replayState TypeError，五条渠道 1ms 全灭。
  console.log('[multi-turn tool history] POST /chat/completions …')
  const t0 = Date.now()
  let r = await req('POST', '/g/ofm-e2e-test/v1/chat/completions', {
    model: 'merged:glm-5.3',
    messages: [
      { role: 'system', content: '你是一个测试助手。' },
      { role: 'user', content: '用一句话说明你现在能看到几条历史消息。' },
      { role: 'assistant', content: '', tool_calls: [{ id: 'call_1', type: 'function', function: { name: 'noop', arguments: '{}' } }] },
      { role: 'tool', tool_call_id: 'call_1', content: 'ok' },
      { role: 'assistant', content: '收到工具结果。' },
      { role: 'user', content: '现在回答：历史里有几条消息？只回数字。' },
    ],
    max_tokens: 256,
    reasoning_effort: 'high',
    tools: [{ type: 'function', function: { name: 'noop', description: 'no-op', parameters: { type: 'object', properties: {} } } }],
  })
  console.log('  status', r.status, `${Date.now() - t0}ms`)
  const chat = JSON.parse(r.text)
  console.log('  content:', JSON.stringify(chat.choices?.[0]?.message?.content ?? chat.error ?? '').slice(0, 200))
  console.log('  finish:', chat.choices?.[0]?.finish_reason, 'usage:', JSON.stringify(chat.usage))

  console.log('\n[multi-turn stream] …')
  r = await req('POST', '/g/ofm-e2e-test/v1/chat/completions', {
    model: 'merged:deepseek-v4.1-flash',
    messages: [
      { role: 'user', content: '你好' },
      { role: 'assistant', content: '你好！' },
      { role: 'user', content: '只回复一个字：棒' },
    ],
    max_tokens: 128, stream: true,
  })
  console.log('  status', r.status, 'has [DONE]:', r.text.includes('data: [DONE]'), 'has content delta:', /"content":"[^"]/.test(r.text))
}

main().catch(error => { console.error('FATAL', error?.message ?? error); process.exit(1) })
