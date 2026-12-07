'use client'

import Badge from '@/app/(main)/_components/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useCreatePage } from '@/features/widget-generator/use-create-page'
import PlayerSummary from '@/features/widget/parts/player-summary'

import CreateError from './_components/create-error'
import CreateLoader from './_components/create-loader'
import CreateLayoutPicker from './_components/layout-picker'
import CreatePreviewPanel from './_components/preview-panel'
import CreateQueuePicker from './_components/queue-picker'
import CreateSessionPicker from './_components/session-picker'
import CreateUrlBlock from './_components/url-block'

export default function CreateView() {
    const {
        changeAccount,
        changeSessionMode,
        changeSessionTime,
        error,
        isError,
        isLoading,
        maxSessionTime,
        previewSession,
        puuid,
        queue,
        sessionMode,
        sessionTime,
        settingsNotSaved,
        storageReady,
        style,
        summonerData,
        tierColor,
        updateSettings,
        urls,
    } = useCreatePage()

    if (!storageReady || !puuid || (isLoading && !summonerData)) {
        return <CreateLoader />
    }

    if (isError || !summonerData || !urls) {
        return <CreateError error={error} />
    }

    return (
        <div className="space-y-5">
            <Card className="border-border-secondary bg-bg-elevated flex flex-wrap items-center gap-3 p-4 shadow-[0_18px_45px_rgba(0,0,0,0.18)]">
                <div className="min-w-0 flex-1">
                    <PlayerSummary data={summonerData} tierColor={tierColor} />
                </div>
                <Button onClick={changeAccount} size="sm" variant="ghost">
                    Change account
                </Button>
            </Card>

            <div className="flex flex-wrap gap-2">
                <Badge>Browser source</Badge>
                <Badge>Auto refresh</Badge>
                <Badge tone="success">Stream ready</Badge>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <CreatePreviewPanel
                    initialData={summonerData}
                    session={previewSession}
                    style={style}
                />
                <CreateLayoutPicker
                    onSelect={value => {
                        updateSettings({ style: value })
                    }}
                    style={style}
                />
                <CreateQueuePicker
                    onSelect={value => {
                        updateSettings({ queue: value })
                    }}
                    queue={queue}
                />
                <CreateSessionPicker
                    maxSessionTime={maxSessionTime}
                    mode={sessionMode}
                    onModeChange={changeSessionMode}
                    onTimeChange={changeSessionTime}
                    sessionTime={sessionTime}
                />
            </div>

            {settingsNotSaved ? (
                <p
                    className="border-loss/25 bg-loss/10 text-loss rounded-xl border px-3 py-2.5 text-xs"
                    role="alert">
                    Your browser did not save that change, so the widget URL
                    below still uses your previous settings. Check that this
                    site may store data, then try again.
                </p>
            ) : null}

            <CreateUrlBlock
                description="Use this single URL as an OBS Browser Source."
                label="Widget URL"
                url={urls.widgetUrl}
            />

            <p className="text-text-muted text-center text-xs">
                Add this URL as a Browser Source in OBS.
            </p>
        </div>
    )
}
