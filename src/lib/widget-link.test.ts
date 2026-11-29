import {
    compressToEncodedURIComponent,
    decompressFromEncodedURIComponent,
} from 'lz-string'
import { describe, expect, it } from 'vitest'

import {
    buildWidgetUrl,
    decodeWidgetRoutePayload,
    summonerQuerySchema,
} from './widget-link'
import { buildOverlongValidSegment } from './widget-link.fixtures'

const PUUID = 'd'.repeat(78)
const ORIGIN = 'https://statbox.live'

function buildWidgetUrls(settings: Parameters<typeof buildWidgetUrl>[0]) {
    return { widgetUrl: buildWidgetUrl(settings, ORIGIN) }
}

function payloadOf(url: string) {
    return url.split('/widget/')[1] ?? ''
}

describe('widget route payload', () => {
    it('round-trips every builder setting', () => {
        const settings = {
            puuid: PUUID,
            queue: 'flex',
            region: 'EUW',
            sessionMode: 'from-time',
            sessionTime: '2026-11-19T17:30',
            style: 'topbar',
        } as const

        const { widgetUrl } = buildWidgetUrls(settings)

        expect(widgetUrl.startsWith('https://statbox.live/widget/')).toBe(true)
        expect(decodeWidgetRoutePayload(payloadOf(widgetUrl))).toEqual(settings)
    })

    it('rejects a payload whose session time is not a datetime-local value', () => {
        const { widgetUrl } = buildWidgetUrls({
            puuid: PUUID,
            queue: 'solo',
            region: 'KR',
            sessionMode: 'from-time',
            sessionTime: '2026-11-19 17:30',
            style: 'classic',
        })

        expect(decodeWidgetRoutePayload(payloadOf(widgetUrl))).toBeNull()
    })

    it('refuses an oversized payload even when its content is valid', () => {
        const padded = compressToEncodedURIComponent(
            JSON.stringify({
                padding: 'x'.repeat(4000),
                puuid: PUUID,
                queue: 'solo',
                region: 'EUW',
                style: 'classic',
            })
        )

        expect(decodeWidgetRoutePayload(padded)).toBeNull()
    })

    it('refuses a segment over the wire cap before decompressing it', () => {
        const segment = buildOverlongValidSegment(PUUID)

        expect(segment.length).toBeGreaterThan(512)
        expect(decompressFromEncodedURIComponent(segment).length).toBeLessThan(
            1024
        )
        expect(decodeWidgetRoutePayload(segment)).toBeNull()
    })

    it('refuses a short segment that decompresses into a large document', () => {
        const bomb = compressToEncodedURIComponent(
            JSON.stringify({
                padding: 'ab'.repeat(10_000),
                puuid: PUUID,
                queue: 'solo',
                region: 'EUW',
                style: 'classic',
            })
        )

        expect(bomb.length).toBeLessThan(512)
        expect(decodeWidgetRoutePayload(bomb)).toBeNull()
    })

    it.each(['', 'not-lz', '%%%'])('returns null for garbage %j', value => {
        expect(decodeWidgetRoutePayload(value)).toBeNull()
    })
})

describe('summonerQuerySchema', () => {
    it('defaults the queue to solo', () => {
        expect(
            summonerQuerySchema.parse({ puuid: PUUID, region: 'EUW' })
        ).toEqual({ puuid: PUUID, queue: 'solo', region: 'EUW' })
    })

    it('does not accept a widget payload in place of a PUUID', () => {
        const { widgetUrl } = buildWidgetUrls({
            puuid: PUUID,
            queue: 'solo',
            region: 'EUW',
            sessionMode: 'all-day',
            sessionTime: null,
            style: 'classic',
        })

        expect(
            summonerQuerySchema.safeParse({
                puuid: payloadOf(widgetUrl),
                region: 'EUW',
            }).success
        ).toBe(false)
    })
})
