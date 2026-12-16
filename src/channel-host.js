/**
 * Channel-pack accessors + runtime assemble for ofm-lite.
 * Reads the channel-pack `provide`d services through ctx.get per call.
 */
export function createChannelPackBridge(ctx, logger, home) {
  const lookup = name => {
    try { return typeof ctx.get === 'function' ? ctx.get(name) : undefined } catch { return undefined }
  }
  const packService = (serviceName, fallback) => (...args) => {
    const service = lookup(serviceName)
    const target = typeof service === 'function' ? service : fallback
    return target(...args)
  }
  return {
    roster: packService('channelPackRoster', async () => ({ providers: [] })),
    providerClosed: packService('channelPackProviderClosed', async () => undefined),
    laneHealth: packService('channelPackLaneHealth', () => undefined),
    accountPool: () => lookup('accountPool'),
    installed: () => lookup('accountPool') !== undefined || lookup('channelPackRoster') !== undefined,
    logger,
    home,
  }
}

export function imageResolver(ctx, logger) {
  if (typeof ctx.get !== 'function') return undefined
  const cache = new Map()
  const MAX_IMAGE_BYTES = 8 * 1024 * 1024
  const MAX_IMAGE_CACHE = 48
  return ref => {
    const attachments = ctx.get('attachments')
    if (attachments === undefined || typeof attachments.imageHostPath !== 'function') return undefined
    const id = String(ref?.attachmentId ?? '')
    if (id === '') return undefined
    const cached = cache.get(id)
    if (cached !== undefined) return cached
    try {
      const hostPath = attachments.imageHostPath(ref)
      if (typeof hostPath !== 'string' || hostPath === '') return undefined
      const { statSync, readFileSync } = fsSync
      const size = statSync(hostPath).size
      if (size > MAX_IMAGE_BYTES) { logger.warn?.(`ofm-lite: image ${id} is ${size} bytes, above the ${MAX_IMAGE_BYTES} send limit`); return undefined }
      const media = typeof ref.mediaType === 'string' ? ref.mediaType : 'image/png'
      const url = `data:${media};base64,${readFileSync(hostPath).toString('base64')}`
      while (cache.size >= MAX_IMAGE_CACHE) {
        const oldest = cache.keys().next().value
        if (oldest === undefined) break
        cache.delete(oldest)
      }
      cache.set(id, url)
      return url
    } catch (error) {
      logger.warn?.(`ofm-lite: could not read image ${id} (${error?.message ?? error})`)
      return undefined
    }
  }
}

import * as fsSync from 'node:fs'
