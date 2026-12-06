import { glitchtipOptions } from '@jubstaa/glitchtip'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const sentry = vi.hoisted(() => ({ captureException: vi.fn(), init: vi.fn() }))

vi.mock('@sentry/nextjs', () => sentry)

const { initGlitchtip, reportRenderError } = await import('./glitchtip')

beforeEach(() => {
    vi.clearAllMocks()
})

describe('initGlitchtip', () => {
    it.each([undefined, ''])('does not initialise for DSN %s', dsn => {
        initGlitchtip(dsn)
        expect(sentry.init).not.toHaveBeenCalled()
    })

    it('initialises with the shared privacy options and no tracing', () => {
        initGlitchtip('https://key@errors.example/1')
        const options: unknown = sentry.init.mock.calls[0]?.[0]
        expect(options).toMatchObject({
            ...glitchtipOptions,
            dsn: 'https://key@errors.example/1',
        })
        expect(options).not.toHaveProperty('tracesSampleRate')
    })
})

describe('reportRenderError', () => {
    it('reports a client render error', () => {
        const error = new Error('boom')
        reportRenderError(error)
        expect(sentry.captureException).toHaveBeenCalledWith(error)
    })

    it('does not report again an error the server already reported', () => {
        reportRenderError(Object.assign(new Error('boom'), { digest: '42' }))
        expect(sentry.captureException).not.toHaveBeenCalled()
    })
})
