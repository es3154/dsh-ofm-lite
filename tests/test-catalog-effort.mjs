import assert from 'node:assert/strict'

const { canonicalModelKey, canonicalNameKey, buildMergedCatalog, stripMultiplierSuffix } = await import('../src/merged-catalog.js')
const { attachMergedMenus, mergedEffortMenu } = await import('../src/catalog.js')
const { translateReasoningEffort, effortView, canonicalReasoningEffortFor } = await import('../src/reasoning.js')

assert.equal(canonicalModelKey('GLM-5.3'), 'glm-5.3')
assert.equal(canonicalModelKey('cline-pass/glm-5.3'), 'glm-5.3')
assert.equal(canonicalModelKey('deepseek-v4.1-flash-1017'), 'deepseek-v4.1-flash')
assert.equal(canonicalModelKey('gpt-6-2060'), 'gpt-6-2060', 'invalid MMDD is kept')
assert.equal(stripMultiplierSuffix('GLM-5.3 · x1.5'), 'GLM-5.3')
assert.equal(stripMultiplierSuffix('GLM-5.3 · 免费'), 'GLM-5.3')

const roster = {
  providers: [
    { provider: 'qoder', models: [{ id: 'gmodel', name: 'GLM-5.3 · x1.5' }] },
    { provider: 'trae', models: [{ id: 'glm-5.3', name: 'GLM-5.3' }] },
    { provider: 'closed', models: [{ id: 'x', name: 'Closed Model' }] },
  ],
}
const entries = buildMergedCatalog(roster, new Set(['closed']))
assert.equal(entries.length, 1)
assert.equal(entries[0].id, 'merged:glm-5.3')
assert.equal(entries[0].name, 'GLM-5.3')
assert.deepEqual(entries[0].merged.map(m => m.provider).sort(), ['qoder', 'trae'])

// effort union + translation
const normalized = [
  { provider: 'trae', providerModel: 'glm-5.3', efforts: ['light', 'high', 'extra_high'] },
]
const channelRows = [
  { id: 'channel:trae/glm-5.3', reasoningMenu: { efforts: [{ id: 'light', name: 'Light' }, { id: 'high', name: 'High' }, { id: 'extra_high', name: 'Extra High' }] } },
  { id: 'channel:qoder/gmodel', reasoningMenu: { efforts: [{ id: 'low' }, { id: 'high' }, { id: 'max' }] } },
]
attachMergedMenus(entries, channelRows)
assert.deepEqual(entries[0].efforts.sort(), ['high', 'low', 'max', 'xhigh'].sort())
assert.equal(entries[0].effortMenu.efforts.includes('xhigh'), true)
const byId = Object.fromEntries(entries[0].merged.map(lane => [lane.provider, lane]))
assert.deepEqual(byId.trae.efforts, ['light', 'high', 'extra_high'])
assert.deepEqual(byId.qoder.efforts, ['low', 'high', 'max'])

assert.deepEqual(translateReasoningEffort('low', ['light', 'high']), { kind: 'mapped', effort: 'light', requested: 'low', rank: 3 })
assert.deepEqual(translateReasoningEffort('medium', ['high', 'extra_high']), { kind: 'mapped', effort: 'high', requested: 'medium', rank: 4 })
assert.deepEqual(translateReasoningEffort('none', ['high']), { kind: 'unexpressible' })
assert.deepEqual(translateReasoningEffort('bogus', ['high']), { kind: 'unknown' })
assert.equal(canonicalReasoningEffortFor('extra_high'), 'xhigh')
const view = effortView(['light', 'high'])
assert.deepEqual(view.openai_efforts, ['low', 'high'])
assert.equal(effortView([]), undefined)

console.log('test-catalog-effort: ok')
