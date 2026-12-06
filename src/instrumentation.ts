import * as Sentry from '@sentry/nextjs'

import { initGlitchtip } from '@/lib/glitchtip'

export async function register() {
    initGlitchtip(process.env.GLITCHTIP_DSN)
    if (process.env.NEXT_RUNTIME !== 'nodejs') return

    const { checkCacheHealth } = await import('@/lib/cache')
    try {
        await checkCacheHealth()
    } catch (error) {
        console.error('[cache] could not open the cache at startup:', error)
    }
}

export const onRequestError = Sentry.captureRequestError
