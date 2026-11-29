import { describe, expect, it } from 'vitest'

import {
    buildSessionTimestampFromTime,
    getCurrentDateTimeInputValue,
    resolveSessionTimestamp,
} from './session'

const NOW = new Date(2026, 10, 19, 18, 45, 30)

describe('session timestamps', () => {
    it('formats now as a datetime-local value to the minute', () => {
        expect(getCurrentDateTimeInputValue(NOW)).toBe('2026-11-19T18:45')
    })

    it('starts an all-day session at local midnight', () => {
        expect(resolveSessionTimestamp({ sessionMode: 'all-day' }, NOW)).toBe(
            new Date(2026, 10, 19).getTime()
        )
    })

    it('rolls an all-day session over at midnight', () => {
        const justAfterMidnight = new Date(2026, 10, 20, 0, 5)

        expect(
            resolveSessionTimestamp(
                { sessionMode: 'all-day' },
                justAfterMidnight
            )
        ).toBe(new Date(2026, 10, 20).getTime())
    })

    it('reads a datetime-local start time', () => {
        expect(buildSessionTimestampFromTime('2026-11-19T17:30', NOW)).toBe(
            new Date(2026, 10, 19, 17, 30).getTime()
        )
    })

    it('reads a bare HH:mm start time as today', () => {
        expect(buildSessionTimestampFromTime('09:05', NOW)).toBe(
            new Date(2026, 10, 19, 9, 5).getTime()
        )
    })

    it('reads a bare HH:mm start time against the supplied day after midnight', () => {
        const afterMidnight = new Date(2026, 10, 20, 0, 30)

        expect(buildSessionTimestampFromTime('00:10', afterMidnight)).toBe(
            new Date(2026, 10, 20, 0, 10).getTime()
        )
        expect(buildSessionTimestampFromTime('23:00', afterMidnight)).toBe(
            afterMidnight.getTime()
        )
    })

    it('never starts a session in the future', () => {
        expect(buildSessionTimestampFromTime('2026-11-20T10:00', NOW)).toBe(
            NOW.getTime()
        )
    })

    it.each(['24:00', '9:5', '2026-11-19T25:00', 'soon'])(
        'rejects %j',
        value => {
            expect(buildSessionTimestampFromTime(value, NOW)).toBeNull()
        }
    )

    it('falls back to midnight when a from-time session has no valid time', () => {
        expect(
            resolveSessionTimestamp(
                { sessionMode: 'from-time', sessionTime: 'soon' },
                NOW
            )
        ).toBe(new Date(2026, 10, 19).getTime())
    })
})
