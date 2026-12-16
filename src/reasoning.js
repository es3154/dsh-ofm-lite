/**
 * Reasoning-effort ladder + translation + model view.
 * Ported from the vendored channel-pack src/reasoning-ladder.ts and
 * src/openai-gateway/effort-view.ts (logic only, plain JS).
 */
export const REASONING_EFFORT_RANK = Object.freeze({
  off: 0, none: 0, minimal: 1, light: 2, low: 3, medium: 4, high: 5, on: 5, extra_high: 6, xhigh: 7, max: 8, ultra: 9,
})

export const CANONICAL_REASONING_EFFORTS = Object.freeze([
  'none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max', 'ultra',
])

export function reasoningRankOf(effort) {
  return Object.prototype.hasOwnProperty.call(REASONING_EFFORT_RANK, effort) ? REASONING_EFFORT_RANK[effort] : undefined
}

export function isThinkingOffEffort(effort) {
  return reasoningRankOf(effort) === 0
}

export function translateReasoningEffort(requested, declared) {
  if (declared.includes(requested)) return { kind: 'exact', effort: requested }
  const rank = reasoningRankOf(requested)
  if (rank === undefined) return { kind: 'unknown' }
  const wantOff = rank === 0
  let best
  for (const candidate of declared) {
    const candidateRank = reasoningRankOf(candidate)
    if (candidateRank === undefined) continue
    if ((candidateRank === 0) !== wantOff) continue
    const distance = Math.abs(candidateRank - rank)
    if (best === undefined || distance < best.distance || (distance === best.distance && candidateRank > best.rank)) {
      best = { effort: candidate, distance, rank: candidateRank }
    }
  }
  if (best === undefined) return { kind: 'unexpressible' }
  return { kind: 'mapped', effort: best.effort, requested, rank }
}

export function canonicalReasoningEffortFor(effort) {
  if (CANONICAL_REASONING_EFFORTS.includes(effort)) return effort
  const rank = reasoningRankOf(effort)
  if (rank === undefined) return undefined
  const wantOff = rank === 0
  let best
  for (const canonical of CANONICAL_REASONING_EFFORTS) {
    const canonicalRank = reasoningRankOf(canonical)
    if (canonicalRank === undefined) continue
    if ((canonicalRank === 0) !== wantOff) continue
    const distance = Math.abs(canonicalRank - rank)
    if (best === undefined || distance < best.distance || (distance === best.distance && canonicalRank > best.rank)) {
      best = { canonical, distance, rank: canonicalRank }
    }
  }
  return best?.canonical
}

/** Build the /models reasoning view from a model's declared effort ids. */
export function effortView(efforts, defaultEffort) {
  if (!Array.isArray(efforts)) return undefined
  const rows = []
  const seenCanonical = new Set()
  const openaiEfforts = []
  for (const effort of efforts) {
    const id = typeof effort === 'string' ? effort : (typeof effort?.id === 'string' && effort.id.length > 0 ? effort.id : undefined)
    if (id === undefined) continue
    const name = typeof effort === 'object' && typeof effort?.name === 'string' && effort.name !== '' ? effort.name : id
    const canonical = canonicalReasoningEffortFor(id)
    rows.push({ id, name, ...(canonical === undefined ? {} : { canonical }) })
    if (canonical !== undefined && !seenCanonical.has(canonical)) {
      seenCanonical.add(canonical)
      openaiEfforts.push(canonical)
    }
  }
  if (rows.length === 0) return undefined
  const fallback = typeof defaultEffort === 'string' && defaultEffort !== '' ? defaultEffort : undefined
  return {
    efforts: rows,
    ...(fallback === undefined || !rows.some(row => row.id === fallback) ? {} : { default: fallback }),
    openai_efforts: openaiEfforts,
  }
}

/**
 * Map an Anthropic thinking block to this plugin's effort names.
 * budget buckets: same thresholds as the old anthropic.js codec.
 */
export function reasoningEffortFromThinking(thinking) {
  if (!thinking || typeof thinking !== 'object') return undefined
  if (thinking.type === 'disabled') return 'none'
  if (thinking.type !== 'enabled') return undefined
  const budget = Number(thinking.budget_tokens)
  if (Number.isFinite(budget) && budget >= 24576) return 'high'
  if (Number.isFinite(budget) && budget >= 4096) return 'medium'
  return 'low'
}
