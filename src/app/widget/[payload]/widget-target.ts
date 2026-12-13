import type { RankedQueue, Region, WidgetStyle } from '@/lib/riot/riot.types'

import { resolveSessionTimestamp } from '@/features/widget/session'
import {
    decodeWidgetRoutePayload,
    DEFAULT_BUILDER_SETTINGS,
    legacyWidgetLinkSchema,
} from '@/lib/widget-link'

interface ResolvedWidget {
    getSession: () => null | number
    style: WidgetStyle
    target: null | { puuid: string; queue: RankedQueue; region: Region }
}

const NO_TARGET: ResolvedWidget = {
    getSession: () => null,
    style: 'classic',
    target: null,
}

export function resolveWidgetTarget(
    segment: string,
    searchParams: URLSearchParams
): ResolvedWidget {
    const payload = safeDecode(segment)

    if (!payload) {
        return NO_TARGET
    }

    const decoded = decodeWidgetRoutePayload(payload)

    if (decoded) {
        const { puuid, queue, region, style } = decoded

        return {
            getSession: () => resolveSessionTimestamp(decoded, new Date()),
            style,
            target: { puuid, queue, region },
        }
    }

    const legacy = legacyWidgetLinkSchema.safeParse({
        puuid: payload,
        queue: searchParams.get('queue') ?? undefined,
        region: searchParams.get('region'),
        session: searchParams.get('session') ?? undefined,
    })

    if (!legacy.success) {
        return NO_TARGET
    }

    const { session = null, ...target } = legacy.data

    return {
        getSession: () => session,
        style: DEFAULT_BUILDER_SETTINGS.style,
        target,
    }
}

function safeDecode(segment: string) {
    try {
        return decodeURIComponent(segment)
    } catch {
        return null
    }
}
