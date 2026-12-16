// Minimal upstream helpers shared by the copied protocol codecs.
// Only what modules.js/stream.js/anthropic.js need; no free-lane logic.
export const MAX_TOOL_NAME_LEN = 64

/** Strip a trailing "(level)" thinking suffix so lookups hit the base id. */
export function baseModelId(model) {
  return String(model ?? '').replace(/\([^()]+\)\s*$/, '').trim()
}

export function restoreToolName(name, map) {
  if (!map || map.size === 0) return name
  return map.get(name) ?? name
}
