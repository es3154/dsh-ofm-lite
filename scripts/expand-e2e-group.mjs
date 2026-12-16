import http from 'node:http'
import fs from 'node:fs'

// 读取网关当前分组模型列表，把全部模型写进测试分组
const KEY = process.env.OFM_LITE_GATEWAY_KEY ?? 'ofml-e2e-seed-key-0001'
const req = (method, path, body, port = 3080, headers = {}) => new Promise((resolve, reject) => {
  const r = http.request({ host: '127.0.0.1', port, method, path, headers: { authorization: `Bearer ${KEY}`, ...(body ? { 'content-type': 'application/json' } : {}), ...headers } }, res => {
    const chunks = []
    res.on('data', c => chunks.push(c))
    res.on('end', () => resolve({ status: res.statusCode, text: Buffer.concat(chunks).toString('utf8') }))
  })
  r.on('error', reject)
  if (body !== undefined) r.write(JSON.stringify(body))
  r.end()
})

const main = async () => {
  // 1. 取全部 merged 模型（网关只按分组列模型，所以直接改 settings 文件更稳）
  const settingsPath = 'C:/Users/89392/.dsh/ofm-lite/settings.json'
  const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'))

  // 从 catalog.json 拿全部 merged id
  const catalog = JSON.parse(fs.readFileSync('C:/Users/89392/.dsh/ofm-lite/catalog.json', 'utf8'))
  const merged = catalog.channelRows.map(r => r.providerModel)
  // canonical key 计算需要 runtime 的归并逻辑；直接用插件内 preview 脚本同款逻辑
  const { canonicalModelKey, canonicalNameKey, buildMergedCatalog } = await import('file:///D:/dhs/ofm-lite/src/merged-catalog.js')
  const roster = { providers: [] }
  const byProvider = new Map()
  for (const row of catalog.channelRows) {
    if (!byProvider.has(row.provider)) byProvider.set(row.provider, [])
    byProvider.get(row.provider).push({ id: row.providerModel, name: row.name })
  }
  for (const [provider, models] of byProvider) roster.providers.push({ provider, models })
  const entries = buildMergedCatalog(roster, new Set())
  const allIds = entries.map(e => e.id)
  console.log('merged models total:', allIds.length)

  // 2. 写入测试分组
  settings.customProviders = [{
    id: 'ofm-e2e-test',
    name: '网关测试组',
    models: allIds,
    enabled: true,
  }]
  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2))
  console.log('written to settings.json, group ofm-e2e-test =', allIds.length, 'models')

  // 3. off→on 重载插件使 settings 生效
  console.log('reloading plugin…')
}
main().catch(e => { console.error('ERR', e?.message ?? e); process.exit(1) })
