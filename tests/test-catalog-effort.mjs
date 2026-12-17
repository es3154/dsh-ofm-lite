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

// ── 展示名装饰：计费档位不该让同一个模型分成两条 ───────────────────────────
// 用户 2026-12-17：「同一模型名字可能有些变体没有覆盖到，导致变成一个了」。
// autoclaw 把消耗档拼进名字（`GLM-5.3 · 高`），不剥掉就并不到主线。
assert.equal(stripMultiplierSuffix('GLM-5.3 · 高'), 'GLM-5.3', 'tier suffix is not part of the name')
assert.equal(stripMultiplierSuffix('GLM-5.3 · 低'), 'GLM-5.3')
assert.equal(stripMultiplierSuffix('GLM-5.3 · 高 · 限时半价'), 'GLM-5.3', 'tier + promo both go')
assert.equal(canonicalNameKey('GLM-5.3 · 高'), 'glm-5.3', 'tier label must not fork the name key')
assert.equal(canonicalNameKey('GLM-5.3 · x0.78'), 'glm-5.3')
// 变体标记不是价格，必须留在名字里。
assert.equal(stripMultiplierSuffix('Deepseek-V4.1-Flash · x0.11 SG'), 'Deepseek-V4.1-Flash · SG')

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

// 消耗档写法（autoclaw）也要并进同一条。
const tiered = buildMergedCatalog({
  providers: [
    { provider: 'trae', models: [{ id: 'glm-5.3', name: 'GLM-5.3 · x0.78' }] },
    { provider: 'autoclaw', models: [{ id: 'zaicoding_glm-5.3', name: 'GLM-5.3 · 高' }] },
  ],
}, new Set())
assert.equal(tiered.length, 1, 'the tier label must not split the group')
assert.deepEqual(tiered[0].merged.map(m => m.provider).sort(), ['autoclaw', 'trae'])
assert.equal(tiered[0].name, 'GLM-5.3')

// ── 同名变体：名字只差一个后缀的，是真两个模型，不能并成一条 ───────────────
const variants = buildMergedCatalog({
  providers: [
    { provider: 'trae', models: [{ id: 'DeepSeek-V4-Pro', name: 'DeepSeek-V4-Pro' }] },
    { provider: 'buddy', models: [{ id: 'kimi-k3-1', name: 'Kimi-K3' }, { id: 'hy4-preview-x', name: 'Hy4 preview' }, { id: 'hy4-preview', name: 'Hy4 Preview' }] },
    { provider: 'workbuddy', models: [{ id: 'deepseek-v4.1-flash', name: 'Deepseek-V4.1-Flash · x0.00→免费' }, { id: 'deepseek-v4.1-flash-sg', name: 'Deepseek-V4.1-Flash · x0.11 SG' }] },
  ],
}, new Set())
const variantById = Object.fromEntries(variants.map(entry => [entry.id, entry]))
assert.equal(variants.length, 6, 'each variant keeps its own row')
assert.deepEqual(variantById['merged:hy4-preview'].merged.map(m => m.provider), ['buddy'])
assert.deepEqual(variantById['merged:hy4-preview'].merged.map(m => m.model).sort(), ['hy4-preview'])
assert.ok(variantById['merged:hy4-preview-x'], 'hy4-preview-x must not collapse into hy4-preview')
assert.ok(variantById['merged:kimi-k3-1'], 'kimi-k3-1 must not collapse into kimi-k3')
assert.ok(variantById['merged:deepseek-v4.1-flash-sg'], 'the -sg variant must not collapse into the mainline')
assert.equal(variantById['merged:deepseek-v4.1-flash-sg'].variant, 'sg')
assert.equal(variantById['merged:deepseek-v4.1-flash-sg'].variantBase, 'merged:deepseek-v4.1-flash')
assert.equal(variantById['merged:hy4-preview-x'].variant, 'x')
assert.equal(variantById['merged:hy4-preview-x'].variantBase, 'merged:hy4-preview')
// 展示名要能一眼分清：同一族的两条不能显示成同一个名字。
const names = new Set(variants.map(entry => entry.name.toLowerCase()))
assert.equal(names.size, variants.length, 'every visible name is distinct')
// 不透明的内部代号（qoder 的 gmodel）仍按展示名并进主线，不算变体。
assert.equal(tiered[0].variant, '', 'a plain group carries no variant token')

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
