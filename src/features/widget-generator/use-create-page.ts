import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'

import type { RankedQueue, RiotData, WidgetStyle } from '@/lib/riot/riot.types'

import { TIER_COLORS } from '@/features/widget/widget.constants'

import { useHydrationReady } from './use-hydration-ready'
import { summonerQueryOptions } from './widget-generator.api'
import {
    type BuilderSettings,
    buildSessionTimestampFromTime,
    buildWidgetUrls,
    getCurrentDateTimeInputValue,
    resolveSessionTimestamp,
    type SessionMode,
} from './widget-generator.payload'
import {
    clearBuilderAccount,
    updateBuilderSettings,
    useBuilderAccount,
} from './widget-generator.storage'

interface CreatePageState {
    changeAccount: () => void
    changeSessionMode: (mode: SessionMode) => void
    changeSessionTime: (value: string) => void
    error: unknown
    isError: boolean
    isLoading: boolean
    maxSessionTime: string
    previewSession: null | number
    puuid: null | string
    queue: RankedQueue
    sessionMode: SessionMode
    sessionTime: string

    settingsNotSaved: boolean
    storageReady: boolean
    style: WidgetStyle
    summonerData: null | RiotData
    tierColor: string
    updateSettings: (change: Partial<BuilderSettings>) => void
    urls: null | ReturnType<typeof buildWidgetUrls>
}

export function useCreatePage(): CreatePageState {
    const router = useRouter()
    const storageReady = useHydrationReady()
    const account = useBuilderAccount()
    const [maxSessionTime] = useState(getCurrentDateTimeInputValue)
    const [settingsNotSaved, setSettingsNotSaved] = useState(false)

    const puuid = account?.puuid ?? null
    const settings = account?.settings ?? null

    const sessionTime = settings?.sessionTime ?? maxSessionTime

    useEffect(() => {
        if (storageReady && !account) router.replace('/')
    }, [account, router, storageReady])

    const summonerQuery = useQuery({
        ...summonerQueryOptions(
            account && { puuid: account.puuid, ...account.settings }
        ),
        placeholderData: previousData => previousData,
    })

    const urls = useMemo(
        () =>
            account
                ? buildWidgetUrls({ puuid: account.puuid, ...account.settings })
                : null,
        [account]
    )

    const tierColor = summonerQuery.data
        ? (TIER_COLORS[summonerQuery.data.tier] ?? TIER_COLORS.UNRANKED)
        : TIER_COLORS.UNRANKED

    function updateSettings(change: Partial<BuilderSettings>) {
        if (!account) return

        const saved = updateBuilderSettings(account.puuid, {
            ...account.settings,
            ...change,
        })
        setSettingsNotSaved(!saved)
    }

    function changeSessionMode(mode: SessionMode) {
        if (mode === 'all-day') {
            updateSettings({ sessionMode: mode })

            return
        }

        updateSettings({
            sessionMode: mode,
            sessionTime:
                buildSessionTimestampFromTime(sessionTime) === null
                    ? getCurrentDateTimeInputValue()
                    : sessionTime,
        })
    }

    function changeSessionTime(value: string) {
        if (buildSessionTimestampFromTime(value) === null) return

        updateSettings({ sessionTime: value })
    }

    return {
        changeAccount: clearBuilderAccount,
        changeSessionMode,
        changeSessionTime,
        error: summonerQuery.error,
        isError: summonerQuery.isError,
        isLoading: summonerQuery.isLoading,
        maxSessionTime,
        previewSession: settings ? resolveSessionTimestamp(settings) : null,
        puuid,
        queue: settings?.queue ?? 'solo',
        sessionMode: settings?.sessionMode ?? 'all-day',
        sessionTime,
        settingsNotSaved,
        storageReady,
        style: settings?.style ?? 'classic',
        summonerData: summonerQuery.data ?? null,
        tierColor,
        updateSettings,
        urls,
    }
}
