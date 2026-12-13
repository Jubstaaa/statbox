import { z } from 'zod'

import { type BuilderSettings, sessionDateTimeSchema } from '@/lib/widget-link'

const sessionClockTimeSchema = z.iso.time({ precision: -1 })

export function buildSessionTimestampFromTime(value: string, now: Date) {
    if (sessionDateTimeSchema.safeParse(value).success) {
        return clampSessionTimestamp(new Date(value).getTime(), now)
    }

    if (!sessionClockTimeSchema.safeParse(value).success) {
        return null
    }

    const [hours = 0, minutes = 0] = value.split(':').map(Number)

    return clampSessionTimestamp(todayAt(hours, minutes, now), now)
}

export function getCurrentDateTimeInputValue(now: Date) {
    const localNow = now.getTime() - now.getTimezoneOffset() * 60_000

    return new Date(localNow).toISOString().slice(0, 16)
}

export function resolveSessionTimestamp(
    {
        sessionMode,
        sessionTime,
    }: Pick<BuilderSettings, 'sessionMode'> & { sessionTime?: null | string },
    now: Date
) {
    const fromTime =
        sessionMode === 'from-time' && sessionTime
            ? buildSessionTimestampFromTime(sessionTime, now)
            : null

    return fromTime ?? todayAt(0, 0, now)
}

function clampSessionTimestamp(timestamp: number, now: Date) {
    return Math.min(timestamp, now.getTime())
}

function todayAt(hours: number, minutes: number, now: Date) {
    return new Date(now).setHours(hours, minutes, 0, 0)
}
