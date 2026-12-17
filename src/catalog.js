/**
 * Channel roster → merged catalog rows (lite).
 * Uses channelPackRoster (the ONLY roster source), fills capacity/modalities
 * via ctx.llm.resolveModelInfo (4 concurrent, 6s budget per round) and derives
 * each merged row's reasoning-effort union.
 */
import {
  buildMergedCatalog, stripMultiplierSuffix, isMergedEntry,
} from './merged-catalog.js'
import {
  FALLBACK_CONTEXT_WINDOW, buildChannelCatalog, mergeChannelCatalogRows, reviveChannelCatalog,
  CHANNEL_PREFIX,
} from './channel-catalog.js'
import { CANONICAL_REASONING_EFFORTS, canonicalReasoningEffortFor } from './reasoning.js'

export const ROSTER_BUDGET_MS = 6_000
const ROSTER_RESOLVE_CONCURRENCY = 4
const FALLBACK_MAX_OUTPUT = 32768

/**
 * Build channel rows from a roster (provider -> models with id/name/inputModalities)
 * and enrich with resolveModelInfo where available.
 * @returns {{ rows: object[], providers: string[] }}
 */
export async function buildChannelRowsFromRoster({
  roster, closedProviders = new Set(), resolveModelInfo, cachedRows = [], budgetMs = ROSTER_BUDGET_MS,
  deadline = Date.now() + budgetMs, logger,
}) {
  const providers = []
  const fresh = []
  const list = Array.isArray(roster?.providers) ? roster.providers : []
  for (const providerRow of list) {
    const provider = typeof providerRow?.provider === 'string' ? providerRow.provider : ''
    if (provider === '' || closedProviders.has(provider)) continue
    const models = (Array.isArray(providerRow.models) ? providerRow.models : [])
      .filter(m => typeof m?.id === 'string' && m.id !== '')
    if (models.length === 0) continue
    providers.push(provider)
    // Start from listModels-shaped rows; capacities get filled by resolveModelInfo.
    const enriched = models.map(m => ({
      id: m.id,
      name: typeof m.name === 'string' && m.name !== '' ? m.name : m.id,
      ...(Array.isArray(m.inputModalities) ? { inputModalities: [...m.inputModalities] } : {}),
    }))
    // Fill from cached rows where possible (real values only).
    const prior = new Map(cachedRows.filter(r => r.provider === provider).map(r => [r.id, r]))
    if (typeof resolveModelInfo === 'function') {
      let cursor = 0
      const workers = Array.from({ length: Math.min(ROSTER_RESOLVE_CONCURRENCY, enriched.length) }, async () => {
        while (cursor < enriched.length) {
          const model = enriched[cursor++]
          if (Date.now() > deadline) continue
          try {
            const resolved = await resolveModelInfo(provider, model.id)
            const context = Number(resolved?.context?.contextWindow)
            const maxTokens = Number(resolved?.defaultMaxTokens)
            if (Number.isFinite(context) && context > 0) model.contextWindow = Math.trunc(context)
            if (Number.isFinite(maxTokens) && maxTokens > 0) model.maxOutput = Math.trunc(maxTokens)
            if (Array.isArray(resolved?.inputModalities)) model.inputModalities = [...resolved.inputModalities]
            if (resolved?.reasoning !== undefined) model.reasoning = resolved.reasoning
          } catch { /* keep row with defaults */ }
        }
      })
      await Promise.all(workers)
    }
    for (const model of enriched) {
      const hit = prior.get(model.id)
      if (hit === undefined) continue
      if (model.contextWindow === undefined && Number.isFinite(Number(hit.contextWindow))) model.contextWindow = Number(hit.contextWindow)
      if (model.maxOutput === undefined && Number.isFinite(Number(hit.maxOutput))) model.maxOutput = Number(hit.maxOutput)
      if (model.inputModalities === undefined && Array.isArray(hit.inputModalities)) model.inputModalities = [...hit.inputModalities]
      if (model.reasoning === undefined && hit.reasoning !== undefined) model.reasoning = hit.reasoning
    }
    const rows = buildChannelCatalog([{ provider, models: enriched }])
    // buildChannelCatalog does not carry the declared effort menu; reattach it.
    for (const row of rows) {
      const src = enriched.find(m => m.id === row.providerModel)
      if (src?.reasoning !== undefined) row.reasoningMenu = normalizeMenu(src.reasoning)
    }
    fresh.push(...rows)
  }

  const merged = mergeChannelCatalogRows(fresh, cachedRows, providers)
  return { rows: merged, providers }
}

function normalizeMenu(reasoning) {
  const efforts = Array.isArray(reasoning?.efforts)
    ? reasoning.efforts.map(e => (typeof e === 'string' ? { id: e, name: e } : { id: String(e?.id ?? ''), name: String(e?.name ?? e?.id ?? '') })).filter(e => e.id !== '')
    : []
  const defaultEffort = typeof reasoning?.defaultEffort === 'string' && reasoning.defaultEffort !== '' ? reasoning.defaultEffort : undefined
  if (efforts.length === 0) return undefined
  return { efforts, ...(defaultEffort === undefined ? {} : { defaultEffort }) }
}

/** Compute the effort menu union for a merged row. */
export function mergedEffortMenu(members) {
  const union = new Set()
  let fallbackDefault
  let hasAny = false
  for (const member of members) {
    const menu = member.reasoningMenu
    if (menu === undefined || !Array.isArray(menu.efforts) || menu.efforts.length === 0) continue
    hasAny = true
    if (fallbackDefault === undefined && typeof menu.defaultEffort === 'string') fallbackDefault = menu.defaultEffort
    for (const effort of menu.efforts) {
      const canonical = canonicalReasoningEffortFor(effort.id)
      union.add(canonical ?? effort.id)
    }
  }
  if (!hasAny) return undefined
  const order = new Map(CANONICAL_REASONING_EFFORTS.map((id, index) => [id, index]))
  const ids = [...union].sort((a, b) => (order.get(a) ?? 999) - (order.get(b) ?? 999) || a.localeCompare(b))
  return { efforts: ids, defaultEffort: fallbackDefault ?? ids[0] }
}

/** Attach effort menus to merged entries built by buildMergedCatalog. */
export function attachMergedMenus(entries, channelRows) {
  const byId = new Map(channelRows.map(row => [row.id, row]))
  for (const entry of entries) {
    const members = (entry.merged ?? []).map(lane => byId.get(`${CHANNEL_PREFIX}${lane.provider}/${lane.model}`)).filter(Boolean)
    const menu = mergedEffortMenu(members)
    for (const lane of entry.merged ?? []) {
      const row = byId.get(`${CHANNEL_PREFIX}${lane.provider}/${lane.model}`)
      lane.efforts = row?.reasoningMenu?.efforts?.map(e => e.id) ?? []
    }
    entry.effortMenu = menu ?? null
    entry.efforts = menu?.efforts ?? []
    entry.effortDefault = menu?.defaultEffort
    entry.defaultEffort = menu?.defaultEffort
  }
  return entries
}

/** Enrich already-merged entries with vision/window/output/health from channel rows. */
export function decorateMergedEntries(entries, channelRows, laneHealth, stickyTurns) {
  const health = laneHealth ?? new Map()
  return entries.map((entry) => {
    const members = (entry.merged ?? [])
      .map(lane => channelRows.find(row => row.id === `${CHANNEL_PREFIX}${lane.provider}/${lane.model}`))
      .filter(Boolean)
    const vision = members.some(row => row.vision === true)
    const contextWindow = members.length > 0 ? Math.min(...members.map(row => Number(row.contextWindow) || FALLBACK_CONTEXT_WINDOW)) : FALLBACK_CONTEXT_WINDOW
    const maxOutput = members.length > 0 ? Math.min(...members.map(row => Number(row.maxOutput) || FALLBACK_MAX_OUTPUT)) : FALLBACK_MAX_OUTPUT
    const menu = entry.effortMenu ?? null
    return {
      id: entry.id,
      name: stripMultiplierSuffix(entry.name),
      channel: 'merged',
      merged: entry.merged,
      laneCount: entry.laneCount,
      /**
       * 变体标记（`official` / `x` / `1`）与同族主线的 id。
       *
       * 选择器靠它把「同名但不同变体」的条目区分开：`DeepSeek-V4-Pro` 与
       * `DeepSeek-V4-Pro-Official` 是两个模型（上下文 200K vs 1M、思考档位
       * 有无），名字又只差一个后缀，没有这层信息就只能靠猜。
       */
      variant: entry.variant ?? '',
      variantBase: entry.variantBase ?? '',
      laneHealth: Object.fromEntries((entry.merged ?? []).map(lane => [`${lane.provider}/${lane.model}`, health.get(`${lane.provider}/${lane.model}`) ?? { freeAccounts: 1, limitedAccounts: 0, hasAccount: true }])),
      stickyTurns,
      vision,
      reasoning: menu !== null,
      effortMenu: menu,
      efforts: menu?.efforts ?? [],
      effortDefault: menu?.defaultEffort,
      contextWindow,
      maxOutput,
      canDisableThinking: false,
      regionSensitive: false,
    }
  })
}

export { buildMergedCatalog, reviveChannelCatalog, isMergedEntry, CHANNEL_PREFIX, FALLBACK_CONTEXT_WINDOW }
