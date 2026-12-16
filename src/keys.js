import crypto from 'node:crypto'
import { timingSafeEqual } from 'node:crypto'

export function gatewayKey() {
  return `ofml-${crypto.randomBytes(24).toString('base64url')}`
}

export function keyMatches(presented, expected) {
  if (typeof presented !== 'string' || typeof expected !== 'string' || expected === '') return false
  const a = Buffer.from(presented)
  const b = Buffer.from(expected)
  return a.byteLength === b.byteLength && a.byteLength > 0 && timingSafeEqual(a, b)
}
