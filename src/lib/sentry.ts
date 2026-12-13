import type { ErrorEvent, init } from '@sentry/nextjs'

const DISABLED_INTEGRATIONS = new Set([
    'BrowserSession',
    'Http.Server',
    'NextjsClientStackFrameNormalization',
    'ProcessSession',
])

export const sentryOptions = {
    beforeSend: withoutServerName,
    dataCollection: {
        cookies: false,
        databaseQueryData: false,
        genAI: { inputs: false, outputs: false },
        graphQL: { document: false, variables: false },
        httpBodies: [],
        httpHeaders: false,
        queues: false,
        stackFrameVariables: false,
        urlQueryParams: false,
        userInfo: false,
    },
    denyUrls: [
        /^chrome-extension:\/\//,
        /^moz-extension:\/\//,
        /^safari(-web)?-extension:\/\//,
    ],
    environment: process.env.NODE_ENV,
    ignoreErrors: [
        'ResizeObserver loop completed with undelivered notifications.',
        'ResizeObserver loop limit exceeded',
        'AbortError',
        'The operation was aborted',
        'The user aborted a request',
        'Non-Error promise rejection captured',
    ],
    integrations: integrations =>
        integrations.filter(({ name }) => !DISABLED_INTEGRATIONS.has(name)),
    maxBreadcrumbs: 0,
    release: process.env.NEXT_PUBLIC_RELEASE_ID,
    sendClientReports: false,
} satisfies Parameters<typeof init>[0]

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

function withoutServerName(event: ErrorEvent): ErrorEvent {
    delete event.server_name

    return event
}
