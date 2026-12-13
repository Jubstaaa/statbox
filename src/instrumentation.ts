import * as Sentry from '@sentry/nextjs'

import { sentryServerOptions } from '@/lib/sentry'

export async function register() {
    if (sentryServerOptions.dsn) {
        Sentry.init(sentryServerOptions)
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
