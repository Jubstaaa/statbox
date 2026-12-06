import { glitchtipOptions } from '@jubstaa/glitchtip'
import * as Sentry from '@sentry/nextjs'

export function initGlitchtip(dsn: string | undefined): void {
    if (!dsn) return
    Sentry.init({
        ...glitchtipOptions,
        dsn,
        environment: process.env.NODE_ENV,
        release: process.env.NEXT_PUBLIC_GIT_SHA,
    })
}

export function reportRenderError(error: unknown): void {
    if (error instanceof Error && isReportedByServer(error)) return
    Sentry.captureException(error)
}

function isReportedByServer(error: Error & { digest?: string }): boolean {
    return typeof error.digest === 'string'
}
