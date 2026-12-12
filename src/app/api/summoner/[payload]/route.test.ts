import { compressToEncodedURIComponent } from 'lz-string'
import { NextRequest } from 'next/server'
import { GenericError } from 'twisted'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { RiotRateLimitedError, RiotTimeoutError } from '@/lib/riot/riot.errors'
import { buildWidgetUrl } from '@/lib/widget-link'
import { buildOverlongValidSegment } from '@/lib/widget-link.fixtures'

import { GET } from './route'

const PUUID = 'a'.repeat(78)

const fetchRiotDataByPuuid = vi.hoisted(() => vi.fn())

vi.mock('@/lib/riot/riot', () => ({ fetchRiotDataByPuuid }))

function call(segment: string, query = '') {
    const request = new NextRequest(
        `https://statbox.live/api/summoner/${segment}${query}`
    )

    return GET(request, { params: Promise.resolve({ payload: segment }) })
}

afterEach(() => {
    vi.clearAllMocks()
    vi.restoreAllMocks()
})

describe('GET /api/summoner/[payload]', () => {
    it('answers with data the edge may cache briefly', async () => {
        fetchRiotDataByPuuid.mockResolvedValue({ puuid: PUUID })

        const response = await call(PUUID, '?region=KR&queue=flex')

        expect(response.status).toBe(200)
        expect(await response.json()).toEqual({ puuid: PUUID })
        expect(response.headers.get('cache-control')).toBe(
            'public, max-age=60, s-maxage=60'
        )
        expect(fetchRiotDataByPuuid).toHaveBeenCalledWith(PUUID, 'KR', 'flex')
    })

    it('defaults to the solo queue', async () => {
        fetchRiotDataByPuuid.mockResolvedValue({ puuid: PUUID })

        await call(PUUID, '?region=EUW')

        expect(fetchRiotDataByPuuid).toHaveBeenCalledWith(PUUID, 'EUW', 'solo')
    })

    it('does not accept a widget payload in place of a PUUID', async () => {
        const widgetUrl = buildWidgetUrl(
            {
                puuid: PUUID,
                queue: 'flex',
                region: 'TR',
                sessionMode: 'all-day',
                sessionTime: null,
                style: 'compact',
            },
            'https://statbox.live'
        )

        const response = await call(widgetUrl.split('/widget/')[1] ?? '')

        expect(response.status).toBe(400)
        expect(fetchRiotDataByPuuid).not.toHaveBeenCalled()
    })

    it.each([
        ['a malformed PUUID', 'x/../../riot/account', '?region=KR'],
        ['a missing region', PUUID, ''],
        ['an unknown region', PUUID, '?region=MARS'],
        ['an unknown queue', PUUID, '?region=KR&queue=aram'],
        [
            'an oversized payload',
            compressToEncodedURIComponent(
                JSON.stringify({
                    padding: 'x'.repeat(4000),
                    puuid: PUUID,
                    queue: 'solo',
                    region: 'EUW',
                    style: 'classic',
                })
            ),
            '',
        ],
        [
            'a valid payload over the wire cap',
            buildOverlongValidSegment(PUUID),
            '',
        ],
    ])('rejects %s without calling Riot', async (_, segment, query) => {
        const response = await call(segment, query)

        expect(response.status).toBe(400)
        expect(response.headers.get('cache-control')).toBe('no-store')
        expect(fetchRiotDataByPuuid).not.toHaveBeenCalled()
    })

    it('answers 404 for a player Riot does not know', async () => {
        fetchRiotDataByPuuid.mockRejectedValue(
            new GenericError({} as never, {
                message: 'Not found',
                name: 'HttpError',
                response: { status: 404 },
            })
        )

        const response = await call(PUUID, '?region=KR')

        expect(response.status).toBe(404)
        expect(response.headers.get('cache-control')).toBe('no-store')
    })

    it('answers 503 with Retry-After while Riot is rate limiting', async () => {
        fetchRiotDataByPuuid.mockRejectedValue(new RiotRateLimitedError(42))

        const response = await call(PUUID, '?region=KR')

        expect(response.status).toBe(503)
        expect(response.headers.get('retry-after')).toBe('42')
        expect(response.headers.get('cache-control')).toBe('no-store')
    })

    it('answers 504 when Riot does not answer in time', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        fetchRiotDataByPuuid.mockRejectedValue(new RiotTimeoutError(8000))

        const response = await call(PUUID, '?region=KR')

        expect(response.status).toBe(504)
        expect(response.headers.get('cache-control')).toBe('no-store')
    })

    it('answers 502 and logs any other upstream failure', async () => {
        const log = vi.spyOn(console, 'error').mockImplementation(() => {})
        fetchRiotDataByPuuid.mockRejectedValue(new Error('socket hang up'))

        const response = await call(PUUID, '?region=KR')

        expect(response.status).toBe(502)
        expect(response.headers.get('cache-control')).toBe('no-store')
        expect(log).toHaveBeenCalled()
    })
})

describe('GET /api/summoner/[payload] rate limit', () => {
    it('answers 429 once one client exceeds the per-minute budget', async () => {
        fetchRiotDataByPuuid.mockResolvedValue({ puuid: PUUID })
        const statuses: number[] = []

        for (let i = 0; i < 61; i += 1) {
            const request = new NextRequest(
                `https://statbox.live/api/summoner/${PUUID}?region=KR`,
                { headers: { 'cf-connecting-ip': '203.0.113.7' } }
            )
            const response = await GET(request, {
                params: Promise.resolve({ payload: PUUID }),
            })
            statuses.push(response.status)
        }

        expect(statuses.slice(0, 60).every(status => status === 200)).toBe(true)
        expect(statuses[60]).toBe(429)
    })
})
