import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'

import type { RankedQueue, RiotData, WidgetStyle } from '@/lib/riot/riot.types'

import {
    buildSessionTimestampFromTime,
    getCurrentDateTimeInputValue,
} from '@/features/widget/session'
import {
    type BuilderSettings,
    buildWidgetUrl,
    type SessionMode,
} from '@/lib/widget-link'

import { resolveSettingsView, resolveTierColor } from './create-page.view'
import { useHydrationReady } from './use-hydration-ready'
import { summonerQueryOptions } from './widget-generator.api'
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
    urls: null | { widgetUrl: string }
}

export function useCreatePage(): CreatePageState {
    const router = useRouter()
    const storageReady = useHydrationReady()
    const account = useBuilderAccount()
    const [maxSessionTime] = useState(() =>
        getCurrentDateTimeInputValue(new Date())
    )
    const [settingsNotSaved, setSettingsNotSaved] = useState(false)

    const puuid = account?.puuid ?? null
    const { previewSession, queue, sessionMode, sessionTime, style } =
        resolveSettingsView(account?.settings ?? null, maxSessionTime)

    useEffect(() => {
        if (storageReady && !account) {
            router.replace('/')
        }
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
                ? {
                      widgetUrl: buildWidgetUrl(
                          { puuid: account.puuid, ...account.settings },
                          window.location.origin
                      ),
                  }
                : null,
        [account]
    )

    function updateSettings(change: Partial<BuilderSettings>) {
        if (!account) {
            return
        }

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
                buildSessionTimestampFromTime(sessionTime, new Date()) === null
                    ? getCurrentDateTimeInputValue(new Date())
                    : sessionTime,
        })
    }

    function changeSessionTime(value: string) {
        if (buildSessionTimestampFromTime(value, new Date()) === null) {
            return
        }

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
        previewSession,
        puuid,
        queue,
        sessionMode,
        sessionTime,
        settingsNotSaved,
        storageReady,
        style,
        summonerData: summonerQuery.data ?? null,
        tierColor: resolveTierColor(summonerQuery.data),
        updateSettings,
        urls,
    }
}
