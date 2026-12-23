import type { init } from '@sentry/nextjs'

import { sentryBrowserOptions, sentryOptions } from '@jubstaa/config/sentry'

type SentryOptions = Parameters<typeof init>[0]

const DISABLED_INTEGRATIONS = new Set([
    'BrowserSession',
    'Http.Server',
    'NextjsClientStackFrameNormalization',
    'ProcessSession',
])

const appOptions = {
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    environment: process.env.NODE_ENV,
    integrations: integrations =>
        integrations.filter(({ name }) => !DISABLED_INTEGRATIONS.has(name)),
    release: process.env.NEXT_PUBLIC_RELEASE_ID,
} satisfies SentryOptions

export const sentryServerOptions = {
    ...sentryOptions,
    ...appOptions,
    tracesSampleRate: 0.2,
} satisfies SentryOptions

export const sentryClientOptions = {
    ...sentryBrowserOptions,
    ...appOptions,
} satisfies SentryOptions

export function reportRenderError(error: unknown): void {
    if (
        error instanceof Error &&
        'digest' in error &&
        typeof error.digest === 'string'
    ) {
        return
    }

    void import('@sentry/nextjs').then(({ captureException }) =>
        captureException(error)
    )
}
