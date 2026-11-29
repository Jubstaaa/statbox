import type { RiotData } from '@/lib/riot/riot.types'

import { TIER_COLORS } from '@/features/widget/widget.constants'

import {
    type BuilderSettings,
    DEFAULT_BUILDER_SETTINGS,
    resolveSessionTimestamp,
} from './widget-generator.payload'

export function resolveSettingsView(
    settings: BuilderSettings | null,
    fallbackSessionTime: string
) {
    return {
        previewSession: settings ? resolveSessionTimestamp(settings) : null,
        queue: settings?.queue ?? DEFAULT_BUILDER_SETTINGS.queue,
        sessionMode:
            settings?.sessionMode ?? DEFAULT_BUILDER_SETTINGS.sessionMode,
        sessionTime: settings?.sessionTime ?? fallbackSessionTime,
        style: settings?.style ?? DEFAULT_BUILDER_SETTINGS.style,
    }
}

export function resolveTierColor(summonerData: null | RiotData | undefined) {
    if (!summonerData) return TIER_COLORS.UNRANKED

    return TIER_COLORS[summonerData.tier] ?? TIER_COLORS.UNRANKED
}
