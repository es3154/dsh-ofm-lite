// Minimal failure codes for the copied codecs. No free-lane classification.
export const CODE = {
  server: 'SERVER',
  client: 'CLIENT_ERROR',
  aborted: 'ABORTED',
}

export class UpstreamError extends Error {
  constructor(message, code = CODE.server, details = {}) {
    super(message)
    this.name = 'UpstreamError'
    this.code = code
    Object.assign(this, details)
  }
}

export function classifyFailure(status, payload) {
  const error = payload?.error ?? payload ?? {}
  const message = typeof error.message === 'string' ? error.message : `upstream error (${status ?? 'in-stream'})`
  return new UpstreamError(message, CODE.server, { status })
}
