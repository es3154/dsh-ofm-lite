/**
 * Runtime: channel roster (channelPackRoster) → merged catalog rows, group
 * views, health backfill, periodic rebuild. No DSH provider registration, no
 * readiness probing of the old free lane.
 */
import {
  buildChannelRowsFromRoster, attachMergedMenus, decorateMergedEntries,
  reviveChannelCatalog, buildMergedCatalog,
} from './catalog.js'
import { normalizeCustomProviders } from './settings.js'
import { providersWithoutUsableAccount, resolveChannelStatePath, readAccountEntries } from './core/account-expiry.js'

function normalizeStickyTurns(value) {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? Math.trunc(n) : 1
}

async function mapWithConcurrency(items, limit, run) {
  const size = Math.max(1, Math.trunc(Number(limit)) || 1)
  let cursor = 0
  const workers = Array.from({ length: Math.min(size, items.length) }, async () => {
    while (cursor < items.length) { const index = cursor++; await run(items[index]) }
  })
  await Promise.all(workers)
}

/**
 * @param {object} deps
 * @param {object} deps.settings     settings JsonStore
 * @param {object} deps.catalogStore catalog JsonStore
 * @param {object} deps.llm          ctx.llm
 * @param {() => Promise<object>} deps.getRoster              channelPackRoster
 * @param {() => Promise<boolean|undefined>} deps.getProviderClosed
 * @param {() => Promise<object|undefined>} deps.getLaneHealth
 * @param {string} deps.home         DSH home (channel-pack state.json lives here)
 * @param {(msg:string)=>void} deps.warn
 * @param {() => void} [deps.onChanged]
 */
export function createRuntime({ settings, catalogStore, llm, getRoster, getProviderClosed, getLaneHealth, home, warn = () => {}, onChanged = () => {} }) {
  let disposed = false
  let channelCatalog = reviveChannelCatalog(catalogStore.get().channelRows)
  let mergedCatalog = []
  let lastBuildAt = catalogStore.get().at ?? 0
  let building = null
  let debounceTimer = undefined
  let periodicTimer = undefined

  function providersWithoutUsable() {
    try {
      const file = resolveChannelStatePath(home)
      return providersWithoutUsableAccount(readAccountEntries(file))
    } catch { return new Set() }
  }

  function groupsOfSettings() {
    return normalizeCustomProviders(settings.get().customProviders)
  }

  function groupModelIds(group) {
    const known = new Set(mergedCatalog.map(entry => entry.id))
    return (group.models ?? []).filter(id => known.has(id))
  }

  /** Groups with their currently visible model entries (enabled groups only). */
  function groupViews() {
    return groupsOfSettings().map(group => {
      const ids = group.enabled === false ? [] : groupModelIds(group)
      return {
        id: group.id, name: group.name, enabled: group.enabled !== false,
        models: ids,
        entries: ids.map(id => mergedCatalog.find(entry => entry.id === id)).filter(Boolean),
      }
    })
  }

  function groupOf(id) {
    return groupViews().find(group => group.id === id)
  }

  async function buildOnce() {
    const closed = new Set()
    let roster = { providers: [] }
    try {
      if (typeof getRoster === 'function') roster = await getRoster()
    } catch (error) {
      warn(`ofm-lite: channel roster unavailable (${error?.message ?? error})`)
      return
    }
    if (disposed) return
    if (typeof getProviderClosed === 'function') {
      await mapWithConcurrency(Array.isArray(roster?.providers) ? roster.providers : [], 4, async row => {
        const provider = typeof row?.provider === 'string' ? row.provider : ''
        if (provider === '') return
        try { if (await getProviderClosed(provider) === true) closed.add(provider) } catch { /* unknown */ }
      })
    }
    for (const provider of providersWithoutUsable()) closed.add(provider)
    if (disposed) return
    const cache = reviveChannelCatalog(catalogStore.get().channelRows)
    const resolveModelInfo = typeof llm?.resolveModelInfo === 'function' ? llm.resolveModelInfo.bind(llm) : undefined
    const { rows } = await buildChannelRowsFromRoster({
      roster, closedProviders: closed, resolveModelInfo, cachedRows: cache, logger: { warn },
    })
    if (disposed) return
    channelCatalog = rows
    catalogStore.update({ at: Date.now(), channelRows: rows })
    catalogStore.flush()
    const activeProviders = new Set(rows.map(row => row.provider))
    const filteredRoster = {
      providers: (Array.isArray(roster?.providers) ? roster.providers : [])
        .filter(row => activeProviders.has(row.provider) && !closed.has(row.provider)),
    }
    const baseEntries = buildMergedCatalog(filteredRoster, closed)
    attachMergedMenus(baseEntries, rows)
    const healthMap = new Map()
    if (typeof getLaneHealth === 'function' && baseEntries.length > 0) {
      await mapWithConcurrency(baseEntries, 4, async entry => {
        await Promise.all((entry.merged ?? []).map(async lane => {
          try {
            const value = await getLaneHealth(lane.provider, lane.model)
            if (value !== undefined && value !== null) healthMap.set(`${lane.provider}/${lane.model}`, value)
          } catch { /* unknown → healthy */ }
        }))
      })
    }
    if (disposed) return
    mergedCatalog = decorateMergedEntries(baseEntries, rows, healthMap, normalizeStickyTurns(settings.get().merge?.stickyTurns))
    lastBuildAt = Date.now()
    onChanged()
  }

  async function rebuild() {
    if (disposed) return mergedCatalog
    if (building !== null) { await building.catch(() => {}); return mergedCatalog }
    building = buildOnce()
      .catch(error => { warn(`ofm-lite: catalog rebuild failed (${error?.message ?? error})`) })
      .finally(() => { building = null })
    await building
    return mergedCatalog
  }

  function schedule(delayMs = 1000) {
    if (disposed || debounceTimer !== undefined) return
    debounceTimer = setTimeout(() => { debounceTimer = undefined; void rebuild() }, delayMs)
    debounceTimer.unref?.()
  }

  function start(intervalMs = 5 * 60_000) {
    periodicTimer = setTimeout(function tick() {
      if (disposed) return
      void rebuild()
      periodicTimer = setTimeout(tick, intervalMs)
      periodicTimer.unref?.()
    }, intervalMs)
    periodicTimer.unref?.()
  }

  return {
    rebuild, schedule, start, groupViews, groupOf,
    get catalog() { return mergedCatalog },
    get channelCatalog() { return channelCatalog },
    get lastBuildAt() { return lastBuildAt },
    get channelProviders() { return [...new Set(channelCatalog.map(row => row.provider))] },
    dispose() {
      disposed = true
      if (debounceTimer !== undefined) clearTimeout(debounceTimer)
      if (periodicTimer !== undefined) clearTimeout(periodicTimer)
    },
  }
}
