import http from 'node:http'

const KEY = process.env.OFM_LITE_GATEWAY_KEY ?? 'ofml-e2e-seed-key-0001'
const req = (method, path, body, extraHeaders = {}, useAuth = true) => new Promise((resolve, reject) => {
  const r = http.request({
    host: '127.0.0.1', port: 18600, method, path,
    headers: { ...(useAuth ? { authorization: `Bearer ${KEY}` } : {}), ...(body ? { 'content-type': 'application/json' } : {}), ...extraHeaders },
  }, res => {
    const chunks = []
    res.on('data', c => chunks.push(c))
    res.on('end', () => resolve({ status: res.statusCode, text: Buffer.concat(chunks).toString('utf8'), headers: res.headers }))
  })
  r.on('error', reject)
  if (body !== undefined) r.write(JSON.stringify(body))
  r.end()
})

const main = async () => {
  let r = await req('GET', '/g/ofm-e2e-test/v1/models')
  console.log('[models] status', r.status)
  const list = JSON.parse(r.text).data
  for (const m of list) {
    console.log(`  ${m.id}  context=${m.context_window} max=${m.max_tokens} input=[${m.input}]`,
      m.reasoning ? `efforts=[${m.reasoning.openai_efforts.join(',')}] default=${m.reasoning.default ?? '-'}` : 'efforts=-')
  }

  r = await req('GET', '/g/ofm-e2e-test/v1/models', undefined, {}, false)
  console.log('[no-key] status', r.status, r.text.slice(0, 120))

  r = await req('GET', '/g/ofm-nope/v1/models')
  console.log('[unknown-group] status', r.status, r.text.slice(0, 120))

  r = await req('GET', '/v1/models')
  console.log('[root-list] status', r.status, JSON.parse(r.text).error.message.slice(0, 100))

  r = await req('POST', '/g/ofm-e2e-test/v1/messages/count_tokens', {
    model: 'merged:glm-5.3', messages: [{ role: 'user', content: [{ type: 'text', text: 'hello world' }] }],
  })
  console.log('[count_tokens] status', r.status, r.text.slice(0, 120))

  console.log('\n[chat non-stream] POST /chat/completions …')
  const t0 = Date.now()
  r = await req('POST', '/g/ofm-e2e-test/v1/chat/completions', {
    model: 'merged:deepseek-v4.1-flash',
    messages: [{ role: 'user', content: '只回复两个字：收到' }],
    max_tokens: 64,
  })
  console.log('  status', r.status, `${Date.now() - t0}ms`)
  const chat = JSON.parse(r.text)
  console.log('  content:', JSON.stringify(chat.choices?.[0]?.message?.content ?? chat.error ?? '').slice(0, 200))
  console.log('  usage:', JSON.stringify(chat.usage))

  console.log('\n[chat stream + effort] …')
  r = await req('POST', '/g/ofm-e2e-test/v1/chat/completions', {
    model: 'merged:deepseek-v4.1-flash',
    messages: [{ role: 'user', content: '只回复一个字：好' }],
    max_tokens: 128, stream: true, reasoning_effort: 'high',
  })
  const done = r.text.includes('data: [DONE]')
  const hasDelta = r.text.includes('delta')
  console.log('  status', r.status, 'content-type', r.headers['content-type'], 'has delta frames:', hasDelta, 'has [DONE]:', done)

  console.log('\n[responses] …')
  r = await req('POST', '/g/ofm-e2e-test/v1/responses', { model: 'merged:glm-5.3', input: '只回复两个字：正常', max_output_tokens: 64 })
  const resp = JSON.parse(r.text)
  console.log('  status', r.status, 'object:', resp.object, 'status:', resp.status,
    'text:', (resp.output?.flatMap(o => o.content ?? []).map(c => c.text).join('') ?? JSON.stringify(resp.error ?? '')).slice(0, 120))

  console.log('\n[anthropic messages] …')
  r = await req('POST', '/g/ofm-e2e-test/v1/messages', {
    model: 'merged:kimi-k3', max_tokens: 64,
    messages: [{ role: 'user', content: [{ type: 'text', text: '只回复两个字：可以' }] }],
  })
  const msg = JSON.parse(r.text)
  console.log('  status', r.status, 'type:', msg.type,
    'text:', (msg.content ?? []).filter(b => b.type === 'text').map(b => b.text).join('').slice(0, 120),
    JSON.stringify(msg.error ?? ''))
}

main().catch(error => { console.error('FATAL', error?.message ?? error); process.exit(1) })
