import { captureException } from '@sentry/nextjs'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { RiotRateLimitedError, RiotTimeoutError } from '@/lib/riot/riot.errors'

import { riotFailureResponse } from './responses'

vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn() }))

function riotError(status: number) {
    return Object.assign(new Error(`Riot answered ${status}`), { status })
}

afterEach(() => {
    vi.clearAllMocks()
    vi.restoreAllMocks()
})

describe('riotFailureResponse', () => {
    it('reports a failed Riot call with its route and status', () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        const error = riotError(500)

        const response = riotFailureResponse('api/summoner', error)

        expect(response.status).toBe(502)
        expect(captureException).toHaveBeenCalledWith(error, {
            tags: { riotStatus: 500, route: 'api/summoner' },
        })
    })

    it.each([401, 403])('groups a %i from Riot as one key problem', status => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        const error = riotError(status)

        riotFailureResponse('api/summoner', error)

        expect(captureException).toHaveBeenCalledWith(error, {
            fingerprint: ['riot-auth'],
            tags: { riotStatus: status, route: 'api/summoner' },
        })
    })

    it('reports a timeout', () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        const error = new RiotTimeoutError(8000)

        const response = riotFailureResponse('api/summoner', error)

        expect(response.status).toBe(504)
        expect(captureException).toHaveBeenCalledWith(error, {
            fingerprint: ['riot-timeout'],
            tags: { route: 'api/summoner' },
        })
    })

    it.each([
        ['a rate limit', new RiotRateLimitedError(10), 503],
        ['an unknown summoner', riotError(404), 404],
    ])('does not report %s', (_name, error, status) => {
        expect(riotFailureResponse('api/summoner', error).status).toBe(status)
        expect(captureException).not.toHaveBeenCalled()
    })
})
