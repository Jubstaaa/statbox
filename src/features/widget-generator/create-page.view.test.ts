import { describe, expect, it } from 'vitest'

import type { RiotData } from '@/lib/riot/riot.types'

import { TIER_COLORS } from '@/features/widget/widget.constants'

import { resolveSettingsView, resolveTierColor } from './create-page.view'

describe('resolveSettingsView', () => {
    it('falls back to defaults without settings', () => {
        expect(resolveSettingsView(null, '2026-11-19T18:45')).toEqual({
            previewSession: null,
            queue: 'solo',
            sessionMode: 'all-day',
            sessionTime: '2026-11-19T18:45',
            style: 'classic',
        })
    })

    it('uses stored settings', () => {
        const view = resolveSettingsView(
            {
                queue: 'flex',
                region: 'KR',
                sessionMode: 'from-time',
                sessionTime: '2026-11-19T10:00',
                style: 'topbar',
            },
            '2026-11-19T18:45'
        )

        expect(view).toMatchObject({
            queue: 'flex',
            sessionMode: 'from-time',
            sessionTime: '2026-11-19T10:00',
            style: 'topbar',
        })
        expect(view.previewSession).toBe(new Date('2026-11-19T10:00').getTime())
    })

    it('keeps the fallback time when stored time is null', () => {
        const view = resolveSettingsView(
            {
                queue: 'solo',
                region: 'EUW',
                sessionMode: 'all-day',
                sessionTime: null,
                style: 'classic',
            },
            '2026-11-19T18:45'
        )

        expect(view.sessionTime).toBe('2026-11-19T18:45')
        expect(view.previewSession).toBe(new Date().setHours(0, 0, 0, 0))
    })
})

describe('resolveTierColor', () => {
    it('is unranked without data', () => {
        expect(resolveTierColor(null)).toBe(TIER_COLORS.UNRANKED)
        expect(resolveTierColor(undefined)).toBe(TIER_COLORS.UNRANKED)
    })

    it('maps known tiers and falls back for unknown ones', () => {
        expect(resolveTierColor({ tier: 'BRONZE' } as RiotData)).toBe(
            TIER_COLORS.BRONZE
        )
        expect(resolveTierColor({ tier: 'NOPE' } as RiotData)).toBe(
            TIER_COLORS.UNRANKED
        )
    })
})
