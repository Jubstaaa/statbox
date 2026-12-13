import { initGlitchtip } from '@jubstaa/glitchtip/next'
import * as Sentry from '@sentry/nextjs'

export async function register() {
    initGlitchtip({
        dsn: process.env.GLITCHTIP_DSN,
        release: process.env.NEXT_PUBLIC_RELEASE_ID,
    })
    if (process.env.NEXT_RUNTIME !== 'nodejs') return

    const { checkCacheHealth } = await import('@/lib/cache')
    try {
        await checkCacheHealth()
    } catch (error) {
        console.error('[cache] could not open the cache at startup:', error)
        Sentry.captureException(error, { tags: { cache: 'startup' } })
    }
}

export const onRequestError = Sentry.captureRequestError
