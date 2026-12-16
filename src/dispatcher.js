/**
 * Dispatcher (lite): group + model id → merged row → channel member →
 * host prepareCall. Not registered with ctx.llm; only the unified gateway calls it.
 * Keeps the old pruned routing core: pre-computed primary/backup per merged row,
 * health/cooldown/streak ordering, commit-on-first-answer-delta failover,
 * request-level/context/cancel no-advance, effort translation per member.
 */
import { CODE } from './http.js'
import { FAILURE_KIND, FAILURE_SCOPE, classifyFailure, describeVerdict, shouldAdvance } from './route/classify.js'
import { CANONICAL_REASONING_EFFORTS, canonicalReasoningEffortFor, translateReasoningEffort } from './reasoning.js'

const STREAK_DEMOTE_AT = 1
const STREAK_BURY_AT = 4
const REQUEST_REFUSAL_STREAK_CAP = STREAK_BURY_AT - 1

/** Does a chunk carry visible answer output (commits the candidate)? */
export function commitsAnswer(chunk) {
  if (chunk === null || typeof chunk !== 'object') return false
  if (chunk.type === 'text-delta') return typeof chunk.text === 'string' && chunk.text.trim() !== ''
  if (chunk.type === 'tool-call-delta') return true
  if (chunk.type !== 'block-end') return false
  if (chunk.block?.type === 'reasoning') return false
  if (chunk.block?.type === 'text') return typeof chunk.block.text === 'string' && chunk.block.text.trim() !== ''
  return true
}

function requestCarriesImage(messages) {
  for (const message of Array.isArray(messages) ? messages : []) {
    const content = message?.content
    if (!Array.isArray(content)) continue
    for (const block of content) if (block?.type === 'image') return true
  }
  return false
}

export class Dispatcher {
  /**
   * @param {object} deps
   * @param {object} deps.runtime
   * @param {object} deps.settings  settings JsonStore
   * @param {object} deps.assignmentStore createAssignmentStore()
   * @param {() => number} deps.streakOf
   * @param {(key:string, ok:boolean, limit?:{cap?:number})=>void} deps.noteOutcome
   * @param {(provider:string, model:string)=>Promise<{config:object, stream:Function}|undefined>} deps.prepareChannelCall
   * @param {(key:string, variant:string)=>object|null} deps.getAssignment
   * @param {(key:string, laneId:string, verdict:object, reason:string)=>object|null} deps.promoteAssignment
   * @param {(reason:string)=>void} deps.requestAssignment
   * @param {() => Array<object>} deps.channelCatalog
   * @param {(msg:string)=>void} deps.warn
   * @param {(msg:string)=>void} deps.log
   */
  constructor(deps) {
    this.deps = deps
    this.cooldowns = new Map()
  }

  static mergedLaneEntryId(lane) { return `channel:${lane.provider}/${lane.model}` }
  static mergedLaneEntry(lane) { return { id: `channel:${lane.provider}/${lane.model}`, channel: `channel:${lane.provider}`, provider: lane.provider, model: lane.model } }

  visionOf(provider, model) {
    return (this.deps.channelCatalog?.() ?? []).find(row => row.id === `channel:${provider}/${model}`)?.vision === true
  }

  streakOf(key) { return this.deps.streakOf?.(key) ?? 0 }
  noteOutcome(key, ok, limit) { this.deps.noteOutcome?.(key, ok, limit) }

  markFaulty(id, verdict) {
    if (verdict !== null && verdict !== undefined) {
      const suggested = Number(verdict?.cooldownMs)
      if (Number.isFinite(suggested)) {
        if (suggested <= 0) { this.cooldowns.delete(id); return }
        this.cooldowns.set(id, Date.now() + Math.min(suggested, 30 * 60_000))
        return
      }
    }
    this.cooldowns.set(id, Date.now() + 60_000)
    if (this.cooldowns.size > 64) {
      const now = Date.now()
      for (const [k, until] of this.cooldowns) if (until <= now) this.cooldowns.delete(k)
    }
  }

  noteLaneRefusal(entryId, laneId, verdict) {
    const key = `${entryId}::${laneId}`
    if (verdict === null || verdict === undefined) { this.noteOutcome(key, false); return }
    if (verdict.kind === FAILURE_KIND.ABORTED) return
    if (verdict.kind === FAILURE_KIND.CONTEXT_WINDOW) return
    if (verdict.scope === FAILURE_SCOPE.REQUEST) { this.noteOutcome(key, false, { cap: REQUEST_REFUSAL_STREAK_CAP }); return }
    this.noteOutcome(key, false)
  }

  isLaneUsable(entry, lane) {
    if (lane === null || lane === undefined || typeof lane.id !== 'string') return false
    const until = this.cooldowns.get(lane.id)
    if (typeof until === 'number' && until > Date.now()) return false
    const health = entry.laneHealth?.[`${lane.provider}/${lane.model}`]
    if (health !== undefined && health !== null) {
      if (health.hasAccount === false) return false
      if (health.freeAccounts === 0 && typeof health.resetAtMs === 'number' && health.resetAtMs > Date.now()) return false
    }
    return this.streakOf(`${entry.id}::${lane.id}`) < STREAK_BURY_AT
  }

  orderMergedLanes(entry, lanes, wantsImage = false) {
    const now = Date.now()
    const healthy = []
    const cooling = []
    const buried = []
    for (const lane of lanes) {
      const health = entry.laneHealth?.[`${lane.provider}/${lane.model}`] ?? { freeAccounts: 1, limitedAccounts: 0, hasAccount: true }
      const streak = this.streakOf(`${entry.id}::${lane.id}`)
      if (streak >= STREAK_BURY_AT) { buried.push(lane); continue }
      const coolingDown = health.freeAccounts === 0 && typeof health.resetAtMs === 'number' && health.resetAtMs > now
      if (coolingDown) cooling.push({ lane, resetAtMs: health.resetAtMs })
      else healthy.push({ lane, weight: health.freeAccounts ?? 1, streak })
    }
    healthy.sort((a, b) => a.streak - b.streak || b.weight - a.weight || a.lane.provider.localeCompare(b.lane.provider))
    cooling.sort((a, b) => a.resetAtMs - b.resetAtMs)
    if (wantsImage) {
      const canSee = healthy.filter(row => this.visionOf(row.lane.provider, row.lane.model))
      const blind = healthy.filter(row => !this.visionOf(row.lane.provider, row.lane.model))
      healthy.length = 0
      healthy.push(...canSee, ...blind)
    }
    return [...healthy.map(row => row.lane), ...cooling.map(row => row.lane), ...buried]
  }

  stableSlot(entry, ordered, existing, stable = true) {
    const usable = ordered.filter(lane => this.isLaneUsable(entry, lane))
    if (usable.length === 0) return null
    if (!stable) existing = null
    const byId = new Map(usable.map(lane => [lane.id, lane]))
    let primary = existing?.primary ? (byId.get(existing.primary.id) ?? null) : null
    if (primary === null) primary = usable[0]
    if (this.streakOf(`${entry.id}::${primary.id}`) >= STREAK_DEMOTE_AT) {
      const clean = usable.find(lane => lane.id !== primary.id && this.streakOf(`${entry.id}::${lane.id}`) < STREAK_DEMOTE_AT)
      if (clean !== undefined) primary = clean
    }
    let backup = existing?.backup ? (byId.get(existing.backup.id) ?? null) : null
    if (backup === null || backup.id === primary.id) backup = usable.find(lane => lane.id !== primary.id) ?? null
    return { primary, backup, alternates: usable.filter(lane => lane.id !== primary.id && lane.id !== backup?.id) }
  }

  mergedAssignment(entry, settings = {}) {
    const lanes = (Array.isArray(entry.merged) ? entry.merged : []).map(lane => ({ ...lane, id: Dispatcher.mergedLaneEntryId(lane) }))
    if (lanes.length === 0) return null
    const base = this.orderMergedLanes(entry, lanes, false)
    const allocation = settings.allocation ?? {}
    const stable = allocation.stablePrimary !== false && allocation.rotateOnRefresh !== true
    const text = this.stableSlot(entry, base, this.deps.getAssignment?.(entry.id, 'text'), stable)
    const visionLanes = base.filter(lane => this.visionOf(lane.provider, lane.model))
    const vision = visionLanes.length === 0 ? null : this.stableSlot(entry, visionLanes, this.deps.getAssignment?.(entry.id, 'vision'), stable)
    if (text === null && vision === null) return null
    return { key: entry.id, kind: 'merged', text, vision, computedAt: Date.now(), reason: 'plan' }
  }

  planAssignments(snapshot) {
    const plans = new Map()
    for (const entry of Array.isArray(snapshot?.catalog) ? snapshot.catalog : []) {
      try {
        if (entry?.channel !== 'merged') continue
        const assignment = this.mergedAssignment(entry, snapshot?.settings)
        if (assignment !== null) plans.set(entry.id, assignment)
      } catch (error) {
        this.deps.warn?.(`ofm-lite: cannot plan assignment for ${entry?.id ?? '?'} (${String(error?.message ?? error)})`)
      }
    }
    return plans
  }

  maybePromote(entryId, laneId, result) {
    if (result?.advance !== true) return
    const verdict = result.verdict
    if (verdict === null || verdict === undefined) return
    if (verdict.kind === 'aborted' || verdict.scope === 'request') return
    this.deps.promoteAssignment?.(entryId, laneId, verdict, 'failure')
  }

  /** The menu of efforts an entry actually supports (union, canonical order). */
  entryEfforts(entry) {
    return Array.isArray(entry?.efforts) ? entry.efforts : (Array.isArray(entry?.effortMenu?.efforts) ? entry.effortMenu.efforts : [])
  }

  /** Validate a requested effort against the merged row's declared efforts. */
  validateEffort(entry, requested) {
    if (typeof requested !== 'string' || requested.trim() === '') return undefined
    const value = requested.trim()
    const declared = this.entryEfforts(entry)
    if (declared.length === 0) return undefined // model declares nothing: ignore
    const known = declared.includes(value) || CANONICAL_REASONING_EFFORTS.includes(value)
      || canonicalReasoningEffortFor(value) !== undefined
    if (known) return value
    throw Object.assign(
      new Error(`reasoning effort ${JSON.stringify(value)} is not supported by model "${entry.name ?? entry.id}" (available: ${declared.join(', ')})`),
      { statusCode: 400, code: 'unsupported_reasoning_effort' },
    )
  }

  /** Translate the requested effort into an id the member declares, or undefined. */
  memberEffort(entry, lane, requested) {
    if (typeof requested !== 'string' || requested.trim() === '') return undefined
    const memberEfforts = Array.isArray(lane.efforts) ? lane.efforts : []
    if (memberEfforts.length === 0) return undefined
    const result = translateReasoningEffort(requested.trim(), memberEfforts)
    if (result.kind === 'exact') return result.effort
    if (result.kind === 'mapped') return result.effort
    return undefined
  }

  /** List models for a group in /models shape. */
  listModels(groupId) {
    const group = this.deps.runtime.groupOf(groupId)
    if (group === undefined || group.enabled !== true) return []
    return group.entries.map(entry => {
      const view = this.effortView(entry)
      return {
        id: entry.id,
        object: 'model',
        owned_by: groupId,
        name: entry.name,
        ...(entry.contextWindow === undefined ? {} : { context_window: entry.contextWindow }),
        ...(entry.maxOutput === undefined ? {} : { max_tokens: entry.maxOutput }),
        input: entry.vision === true ? ['text', 'image'] : ['text'],
        ...(view === undefined ? {} : { reasoning: view }),
      }
    })
  }

  effortView(entry) {
    const declared = this.entryEfforts(entry)
    if (declared.length === 0) return undefined
    // Map canonical names to member ids when a canonical name exists in a member.
    return {
      efforts: declared.map(id => {
        const canonical = canonicalReasoningEffortFor(id)
        return { id, name: id, ...(canonical === undefined ? {} : { canonical }) }
      }),
      ...(typeof entry.effortDefault === 'string' && declared.includes(entry.effortDefault) ? { default: entry.effortDefault } : {}),
      openai_efforts: [...new Set(declared.map(id => canonicalReasoningEffortFor(id)).filter(Boolean))],
    }
  }

  /** Resolve a model id inside a group; throws 404-ish errors. */
  resolve(groupId, modelId) {
    const group = this.deps.runtime.groupOf(groupId)
    if (group === undefined) throw Object.assign(new Error(`group "${groupId}" not found`), { statusCode: 404, code: 'group_not_found' })
    if (group.enabled !== true) throw Object.assign(new Error(`group "${groupId}" is disabled`), { statusCode: 404, code: 'group_disabled' })
    const entry = group.entries.find(row => row.id === modelId)
    if (entry === undefined) throw Object.assign(new Error(`model "${modelId}" is not available in group "${groupId}"`), { statusCode: 404, code: 'model_not_found' })
    return entry
  }

  /**
   * Stream a group-scoped model turn. `options` carries messages/tools/maxTokens/
   * temperature/requestedEffort/signal from the gateway.
   */
  async * stream({ groupId, modelId, messages, tools, maxTokens, temperature, stop, reasoningEffort, signal, ...rest }) {
    const entry = this.resolve(groupId, modelId)
    const requestedEffort = this.validateEffort(entry, reasoningEffort)
    const snapshot = { settings: this.deps.settings.get(), catalog: this.deps.runtime.catalog }
    yield* this.runMerged({
      provider: groupId, model: entry.id, messages, tools, maxTokens, temperature, stop,
      reasoningEffort: requestedEffort, signal, ...rest,
    }, entry)
  }

  async * runChannel(options, entry, lane) {
    const settings = this.deps.settings.get() ?? {}
    const started = Date.now()
    const marks = { resolve: 0, first: 0, body: 0 }
    let sawFirst = false, sawBody = false
    const emitTiming = (ok, note) => {
      this.deps.log?.(`ofm-lite: timing ${entry.id} resolve=${marks.resolve}ms first=${marks.first}ms body=${marks.body}ms total=${Date.now() - started}ms ok=${ok}${note ? ` ${note}` : ''}`)
    }
    const target = { provider: lane.provider, model: lane.model }
    const fail = (message, code) => ({ type: 'finish', reason: { kind: 'error', failure: { message, code } } })
    const prepare = this.deps.prepareChannelCall
    if (typeof prepare !== 'function') {
      yield fail(`channel ${target.provider} is unavailable: the host does not expose prepareCall`, CODE.server)
      return { advance: false, verdict: null, ok: false }
    }
    const memberEffort = this.memberEffort(entry, lane, options.reasoningEffort)
    let handle
    try {
      handle = await prepare(target.provider, target.model, options.signal, {
        maxTokens: options.maxTokens ?? settings.defaultMaxTokens,
        temperature: options.temperature,
        stop: options.stop,
        ...(memberEffort === undefined ? {} : { reasoningEffort: memberEffort }),
      })
      marks.resolve = Date.now() - started
    } catch (error) {
      const message = String(error?.message ?? error)
      marks.resolve = Date.now() - started
      emitTiming(false, `resolve-failed ${message.slice(0, 120)}`)
      yield fail(`channel ${target.provider} could not resolve "${target.model}": ${message}`, CODE.server)
      return { advance: false, verdict: null, ok: false, failure: { message } }
    }
    const locked = handle?.config
    const forwarded = { ...options, provider: target.provider, model: target.model }
    if (locked === undefined || locked === null) {
      forwarded.provider = target.provider
      forwarded.model = target.model
    } else {
      for (const field of ['reasoningEffort', 'temperature', 'maxTokens', 'stop']) {
        if (locked[field] === undefined) delete forwarded[field]
        else forwarded[field] = locked[field]
      }
      forwarded.provider = locked.provider ?? target.provider
      forwarded.model = locked.model ?? target.model
    }
    let ok = false, committed = false, failed = false
    let lastFailure = null
    try {
      for await (const chunk of handle.stream(forwarded)) {
        if (!sawFirst && (chunk?.type === 'text-delta' || chunk?.type === 'reasoning-delta' || chunk?.type === 'tool-call-delta')) {
          sawFirst = true; marks.first = Date.now() - started
        }
        if (!sawBody && (chunk?.type === 'text-delta' || chunk?.type === 'tool-call-delta')) {
          const carries = chunk?.type === 'tool-call-delta' || (typeof chunk.text === 'string' && chunk.text.trim() !== '')
          if (carries) { sawBody = true; marks.body = Date.now() - started }
        }
        if (chunk?.type === 'text-delta' && typeof chunk.text === 'string' && chunk.text.trim() !== '') committed = true
        if (chunk?.type === 'tool-call-delta') committed = true
        if (chunk?.type === 'finish') {
          if (chunk.reason?.kind === 'stop' || chunk.reason?.kind === 'tool-calls') ok = true
          else if (chunk.reason?.kind === 'error') {
            failed = true
            lastFailure = { message: chunk.reason?.failure?.message ?? String(chunk.reason?.failure ?? ''), code: chunk.reason?.failure?.code, status: chunk.reason?.failure?.status }
          }
        }
        yield chunk
      }
    } catch (error) {
      const message = String(error?.message ?? error)
      const aborted = options.signal?.aborted === true
      emitTiming(false, `stream-error ${message.slice(0, 120)}`)
      yield fail(`channel ${target.provider} failed: ${message}`, aborted ? CODE.aborted : CODE.server)
      return { advance: !committed && !aborted, verdict: null, ok: false, failure: { message } }
    }
    const failureMessage = lastFailure?.message ?? ''
    emitTiming(!failed && ok, failureMessage ? `failure ${failureMessage.slice(0, 120)}` : '')
    const verdict = failed || lastFailure !== null
      ? classifyFailure({ code: lastFailure?.code, message: failureMessage, status: lastFailure?.status })
      : null
    const aborting = options.signal?.aborted === true
    const advanceable = (failed || lastFailure !== null) && !committed && !aborting && shouldAdvance(verdict)
    return { advance: advanceable, verdict: failed || lastFailure !== null ? verdict : null, ok: !failed && ok }
  }

  async * runMerged(options, entry) {
    const lanes = Array.isArray(entry.merged) ? entry.merged : []
    const wantsImage = requestCarriesImage(options?.messages)
    if (lanes.length === 0) {
      yield { type: 'finish', reason: { kind: 'error', failure: { message: `the model "${entry.name}" has no channel available`, code: CODE.server } } }
      return
    }
    if (lanes.length === 1) {
      yield* this.runChannel({ ...options, model: entry.id }, entry, lanes[0])
      return
    }
    const assignment = this.deps.getAssignment?.(entry.id, wantsImage ? 'vision' : 'text') ?? null
    const planned = assignment === null ? null : [assignment.primary, assignment.backup, ...(assignment.alternates ?? [])].filter(Boolean)
    const settings = this.deps.settings.get() ?? {}
    const allowEmergency = (settings.allocation?.emergencyFallback) !== false
    if ((planned === null || planned.length === 0) && !allowEmergency) {
      yield { type: 'finish', reason: { kind: 'error', failure: { message: `the model "${entry.name}" has no prepared channel assignment yet`, code: CODE.server } } }
      return
    }
    const ordered = planned !== null && planned.length > 0
      ? planned
      : this.orderMergedLanes(entry, lanes.map(lane => ({ ...lane, id: lane.id ?? Dispatcher.mergedLaneEntryId(lane) })), wantsImage)
    if (planned === null || planned.length === 0) this.deps.requestAssignment?.(entry.id, 'missing')
    const tried = []
    for (let index = 0; index < ordered.length; index += 1) {
      const lane = ordered[index]
      let committed = false
      let result
      const held = []
      const iterator = this.runChannel({ ...options, model: entry.id }, entry, lane)
      while (true) {
        const row = await iterator.next()
        if (row.done === true) { result = row.value; break }
        if (committed) { yield row.value; continue }
        held.push(row.value)
        if (commitsAnswer(row.value)) {
          committed = true
          for (const chunk of held) yield chunk
          held.length = 0
        }
      }
      if (committed) {
        this.cooldowns.delete(Dispatcher.mergedLaneEntryId(lane))
        this.noteOutcome(`${entry.id}::${Dispatcher.mergedLaneEntryId(lane)}`, true)
        this.deps.log?.(`ofm-lite: model "${entry.name}" served by ${lane.provider}/${lane.model} (lane ${index + 1}/${ordered.length}, channel-sticky ${entry.stickyTurns ?? 1})`)
        return
      }
      if (result?.advance !== true) {
        if (options.signal?.aborted !== true) this.noteLaneRefusal(entry.id, Dispatcher.mergedLaneEntryId(lane), result?.verdict)
        for (const chunk of held) yield chunk
        return
      }
      const reason = result.verdict === null || result.verdict === undefined ? 'failed' : describeVerdict(result.verdict)
      const failureMessage = result?.failure?.message ?? ''
      this.deps.warn?.(`ofm-lite: model "${entry.name}" lane ${lane.provider}/${lane.model} failed — ${reason}${failureMessage ? `: ${failureMessage.slice(0, 300)}` : ''}; trying the next channel`)
      this.markFaulty(Dispatcher.mergedLaneEntryId(lane), result.verdict)
      this.noteOutcome(`${entry.id}::${Dispatcher.mergedLaneEntryId(lane)}`, false)
      this.maybePromote(entry.id, Dispatcher.mergedLaneEntryId(lane), result)
      tried.push(`${lane.provider}/${lane.model} (${reason})`)
    }
    yield { type: 'finish', reason: { kind: 'error', failure: { message: `every channel serving "${entry.name}" refused this turn: ${tried.join('; ')}`, code: CODE.client } } }
  }
}
