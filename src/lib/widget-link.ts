import {
    compressToEncodedURIComponent,
    decompressFromEncodedURIComponent,
} from 'lz-string'
import { z } from 'zod'

import {
    puuidSchema,
    rankedQueueSchema,
    regionSchema,
    widgetStyleSchema,
} from '@/lib/riot/riot.schemas'

export const sessionDateTimeSchema = z.iso.datetime({
    local: true,
    precision: -1,
})
const sessionModeSchema = z.enum(['all-day', 'from-time'])

export type SessionMode = z.infer<typeof sessionModeSchema>

export const builderSettingsSchema = z.object({
    queue: rankedQueueSchema,
    region: regionSchema,
    sessionMode: sessionModeSchema,
    sessionTime: sessionDateTimeSchema.nullable(),
    style: widgetStyleSchema,
})

export type BuilderSettings = z.infer<typeof builderSettingsSchema>

export const DEFAULT_BUILDER_SETTINGS = {
    queue: 'solo',
    sessionMode: 'all-day',
    sessionTime: null,
    style: 'classic',
} as const satisfies Omit<BuilderSettings, 'region'>

type WidgetRoutePayload = BuilderSettings & { puuid: string }

const MAX_PAYLOAD_LENGTH = 512
const MAX_DECOMPRESSED_LENGTH = 1024

const widgetRoutePayloadSchema = builderSettingsSchema.extend({
    puuid: puuidSchema,
    sessionMode: sessionModeSchema.default(
        DEFAULT_BUILDER_SETTINGS.sessionMode
    ),
    sessionTime: sessionDateTimeSchema.nullable().default(null),
})

export const summonerQuerySchema = z.object({
    puuid: puuidSchema,
    queue: rankedQueueSchema.default(DEFAULT_BUILDER_SETTINGS.queue),
    region: regionSchema,
})

export const legacyWidgetLinkSchema = summonerQuerySchema.extend({
    session: z.coerce.number().int().positive().optional().catch(undefined),
})

export function buildWidgetUrl(payload: WidgetRoutePayload, origin: string) {
    return `${origin}/widget/${compressToEncodedURIComponent(JSON.stringify(payload))}`
}

export function decodeWidgetRoutePayload(
    payload: string
): null | WidgetRoutePayload {
    if (payload.length > MAX_PAYLOAD_LENGTH) {
        return null
    }

    try {
        const decoded = decompressFromEncodedURIComponent(payload)

        if (!decoded || decoded.length > MAX_DECOMPRESSED_LENGTH) {
            return null
        }

        const parsed = widgetRoutePayloadSchema.safeParse(JSON.parse(decoded))

        return parsed.success ? parsed.data : null
    } catch {
        return null
    }
}
