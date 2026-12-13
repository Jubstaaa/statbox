import * as Sentry from '@sentry/nextjs'

import { sentryOptions } from '@/lib/sentry'

export async function register() {
    const dsn = process.env.GLITCHTIP_DSN

    if (dsn) {
        Sentry.init({ ...sentryOptions, dsn })
    }

    if (process.env.NEXT_RUNTIME !== 'nodejs') {
        return
    }

    const { checkCacheHealth } = await import('@/lib/cache')

    try {
        await checkCacheHealth()
    } catch (error) {
        console.error('[cache] could not open the cache at startup:', error)
        Sentry.captureException(error, { tags: { cache: 'startup' } })
    }
}

export const onRequestError = Sentry.captureRequestError
