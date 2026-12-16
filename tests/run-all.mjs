import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = path.dirname(fileURLToPath(import.meta.url))
const tests = fs.readdirSync(dir).filter(name => /^test-.*\.mjs$/.test(name)).sort()
let failed = 0
for (const name of tests) {
  const result = spawnSync(process.execPath, [path.join(dir, name)], { stdio: 'inherit', env: { ...process.env, OFM_LITE_TEST: '1' } })
  if (result.status !== 0) { failed += 1; console.error(`FAIL ${name} (exit ${result.status})`) }
}
console.log(`\n${tests.length - failed}/${tests.length} test files passed`)
process.exit(failed === 0 ? 0 : 1)
