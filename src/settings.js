/** Engine-independent settings shape + validation for ofm-lite. */
export const CUSTOM_PROVIDER_LIMIT = 64
const PROVIDER_ID_PATTERN = /^ofm-[a-z0-9][a-z0-9-]{3,35}$/
const RESERVED_PROVIDER_IDS = new Set(['our-free-model', 'our-free-model-region'])
const validProviderId = value => typeof value === 'string' && PROVIDER_ID_PATTERN.test(value) && !RESERVED_PROVIDER_IDS.has(value)
const validModelId = value => typeof value === 'string' && value.length > 0 && value.length <= 300
  && value === value.trim() && !/[\u0000-\u001f\u007f]/.test(value)

export const SETTINGS_INITIAL = {
  version: 1,
  customProviders: [],
  merge: { enabled: true, stickyTurns: 1 },
  allocation: {
    enabled: true,
    refreshSeconds: 60,
    replanSeconds: 300,
    healthRefreshSeconds: 300,
    stablePrimary: true,
    rotateOnRefresh: false,
    emergencyFallback: true,
  },
  defaultMaxTokens: 32768,
  autoReloadWatch: false,
  gateway: { enabled: false, host: '127.0.0.1', port: 18600, key: '' },
  reloadedAt: 0,
  reloadCount: 0,
}

export function normalizeCustomProviders(value) {
  if (!Array.isArray(value)) return []
  const seen = new Set()
  const result = []
  for (const raw of value) {
    if (result.length >= CUSTOM_PROVIDER_LIMIT) break
    if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) continue
    const id = typeof raw.id === 'string' ? raw.id : ''
    if (!validProviderId(id) || seen.has(id)) continue
    const name = typeof raw.name === 'string' ? raw.name.trim().slice(0, 40) : ''
    if (name === '') continue
    const models = [...new Set((Array.isArray(raw.models) ? raw.models : []).filter(validModelId))]
    if (models.length === 0) continue
    seen.add(id)
    result.push({ id, name, models, enabled: raw.enabled !== false })
  }
  return result
}

/** Validate the groups shape of a settings patch; throws {statusCode:400}. */
export function validateProviderGroups(patch) {
  if (patch === null || typeof patch !== 'object' || Array.isArray(patch)) {
    throw Object.assign(new TypeError('settings must be a JSON object'), { statusCode: 400 })
  }
  const result = {}
  if (Object.hasOwn(patch, 'customProviders')) {
    const value = patch.customProviders
    if (!Array.isArray(value) || value.length > CUSTOM_PROVIDER_LIMIT) {
      throw Object.assign(new TypeError(`customProviders must be an array of at most ${CUSTOM_PROVIDER_LIMIT} groups`), { statusCode: 400 })
    }
    for (const group of value) {
      if (group === null || typeof group !== 'object' || Array.isArray(group)) {
        throw Object.assign(new TypeError('each group must be an object'), { statusCode: 400 })
      }
      if (typeof group.id !== 'string' || !validProviderId(group.id)) {
        throw Object.assign(new TypeError('a group id must look like "ofm-xxxxxxxx" (reserved prefix, lowercase letters, digits, dashes)'), { statusCode: 400 })
      }
      if (typeof group.name !== 'string' || group.name.trim() === '' || group.name.trim().length > 40) {
        throw Object.assign(new TypeError('a group name must be 1-40 characters'), { statusCode: 400 })
      }
      if (!Array.isArray(group.models) || group.models.some(id => typeof id !== 'string' || !validModelId(id))) {
        throw Object.assign(new TypeError('group models must be an array of nonempty model ids'), { statusCode: 400 })
      }
      if (group.models.length === 0) {
        throw Object.assign(new TypeError('a group must contain at least one model'), { statusCode: 400 })
      }
      if (group.enabled !== undefined && typeof group.enabled !== 'boolean') {
        throw Object.assign(new TypeError('a group enabled flag must be a boolean'), { statusCode: 400 })
      }
    }
    result.customProviders = normalizeCustomProviders(value)
  }
  return result
}

const positiveNumber = (value, fallback, floor = 1, ceil = Number.MAX_SAFE_INTEGER) => {
  const n = Number(value)
  if (!Number.isFinite(n) || n <= 0) return fallback
  return Math.min(Math.max(Math.trunc(n), floor), ceil)
}

/** Coerce a settings patch to the lite shape. */
export function sanitizeSettings(patch, current) {
  const next = { ...patch }
  next.defaultMaxTokens = positiveNumber(next.defaultMaxTokens, Number(current.defaultMaxTokens) || 32768, 512, 131072)
  next.probeIntervalMinutes = undefined
  delete next.probeIntervalMinutes
  if (typeof next.autoReloadWatch !== 'boolean') next.autoReloadWatch = current.autoReloadWatch === true
  if (next.merge !== undefined) {
    const cur = current.merge ?? SETTINGS_INITIAL.merge
    const raw = next.merge && typeof next.merge === 'object' ? next.merge : {}
    next.merge = {
      enabled: raw.enabled === undefined ? cur.enabled !== false : raw.enabled === true,
      stickyTurns: positiveNumber(raw.stickyTurns, Number(cur.stickyTurns) || 1, 1, 100),
    }
  }
  if (next.allocation !== undefined) {
    const defaults = SETTINGS_INITIAL.allocation
    const cur = current.allocation ?? defaults
    const raw = next.allocation && typeof next.allocation === 'object' ? next.allocation : {}
    const allocation = { ...defaults, ...cur }
    if (raw.enabled !== undefined) allocation.enabled = raw.enabled === true
    for (const key of ['refreshSeconds', 'replanSeconds', 'healthRefreshSeconds']) {
      if (raw[key] !== undefined) allocation[key] = positiveNumber(raw[key], Number(cur[key]) || defaults[key], 10, 86400)
    }
    for (const key of ['stablePrimary', 'rotateOnRefresh', 'emergencyFallback']) {
      if (raw[key] !== undefined) allocation[key] = raw[key] === true
    }
    next.allocation = allocation
  }
  return next
}

/** Everything the settings page may see; never includes the gateway key. */
export function publicSettings(settings) {
  const gw = settings.gateway ?? {}
  return {
    version: settings.version ?? 1,
    customProviders: normalizeCustomProviders(settings.customProviders),
    merge: { ...SETTINGS_INITIAL.merge, ...(settings.merge ?? {}) },
    allocation: { ...SETTINGS_INITIAL.allocation, ...(settings.allocation ?? {}) },
    defaultMaxTokens: settings.defaultMaxTokens ?? 32768,
    autoReloadWatch: settings.autoReloadWatch === true,
    reloadedAt: settings.reloadedAt ?? 0,
    reloadCount: settings.reloadCount ?? 0,
    gateway: {
      enabled: gw.enabled === true,
      host: String(gw.host ?? '127.0.0.1'),
      port: Number.isFinite(Number(gw.port)) ? Math.trunc(Number(gw.port)) : 18600,
      hasKey: typeof gw.key === 'string' && gw.key !== '',
    },
  }
}

const GATEWAY_HOSTS = new Set(['127.0.0.1', '0.0.0.0'])

/** Validate a gateway patch before saving. */
export function validateGatewayPatch(current, patch) {
  if (patch === null || typeof patch !== 'object' || Array.isArray(patch)) {
    throw Object.assign(new TypeError('request body must be a JSON object'), { statusCode: 400 })
  }
  const relay = { ...current }
  if (patch.enabled !== undefined) {
    if (typeof patch.enabled !== 'boolean') throw Object.assign(new TypeError('enabled must be a boolean'), { statusCode: 400 })
    relay.enabled = patch.enabled
  }
  if (patch.host !== undefined) {
    const host = String(patch.host ?? '').trim()
    if (!GATEWAY_HOSTS.has(host)) throw Object.assign(new TypeError('host must be 127.0.0.1 or 0.0.0.0'), { statusCode: 400 })
    relay.host = host
  }
  if (patch.port !== undefined) {
    const port = Number(patch.port)
    if (!Number.isInteger(port) || port < 0 || port > 65535) throw Object.assign(new TypeError('port must be an integer between 0 and 65535'), { statusCode: 400 })
    relay.port = port
  }
  return relay
}
