import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

// Keep tests away from the real ~/.dsh: point DSH_HOME at a scratch dir.
const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'ofm-lite-test-'))
process.env.DSH_HOME = tmpHome

const { SETTINGS_INITIAL, SETTINGS_INITIAL: INIT, normalizeCustomProviders, validateProviderGroups, sanitizeSettings, publicSettings, validateGatewayPatch } = await import('../src/settings.js')

assert.deepEqual(normalizeCustomProviders(undefined), [])
assert.deepEqual(normalizeCustomProviders('nope'), [])
const kept = normalizeCustomProviders([{ id: 'ofm-daily', name: '  日常  ', models: ['merged:a', 'merged:a'] }])
assert.equal(kept.length, 1)
assert.equal(kept[0].name, '日常')
assert.deepEqual(kept[0].models, ['merged:a'])
for (const bad of ['qoder', 'our-free-model', 'ofm-a', 'OFM-daily', '']) {
  assert.deepEqual(normalizeCustomProviders([{ id: bad, name: 'x', models: ['m'] }]), [])
}
assert.throws(() => validateProviderGroups({ customProviders: 'nope' }), e => e.statusCode === 400)
assert.throws(() => validateProviderGroups({ customProviders: [{ id: 'ofm-xx12', name: 'y'.repeat(41), models: ['m'] }] }), e => e.statusCode === 400)
assert.throws(() => validateProviderGroups({ customProviders: [{ id: 'ofm-xx12', name: '名', models: [''] }] }), e => e.statusCode === 400)
const ok = validateProviderGroups({ customProviders: [{ id: 'ofm-xx12', name: '名', models: ['merged:a'] }] })
assert.equal(ok.customProviders.length, 1)

const sanitized = sanitizeSettings({ ...SETTINGS_INITIAL, merge: { enabled: false, stickyTurns: 3 }, defaultMaxTokens: 0, autoReloadWatch: 'yes' }, SETTINGS_INITIAL)
assert.equal(sanitized.merge.enabled, false)
assert.equal(sanitized.merge.stickyTurns, 3)
assert.equal(sanitized.defaultMaxTokens, 32768, 'invalid token ceiling falls back')
assert.equal(sanitized.autoReloadWatch, false, 'non-boolean falls back to current')
const pub = publicSettings({ ...SETTINGS_INITIAL, gateway: { enabled: true, host: '127.0.0.1', port: 18600, key: 'secret' } })
assert.equal('key' in pub.gateway, false, 'public settings never exposes key')
assert.equal(pub.gateway.hasKey, true)

assert.equal(validateGatewayPatch({}, { enabled: true }).enabled, true)
assert.throws(() => validateGatewayPatch({}, { host: '1.2.3.4' }), e => e.statusCode === 400)
assert.throws(() => validateGatewayPatch({}, { port: 70000 }), e => e.statusCode === 400)

console.log('test-settings: ok')
