'use client'

import { useQuery } from '@tanstack/react-query'
import { RefreshCw } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useCallback } from 'react'

import TextField from '@/components/text-field'
import { Button } from '@/components/ui/button'

import ConnectedAccountCard from './connected-account-card'
import RegionPicker from './region-picker'
import { useAccountLookup } from './use-account-lookup'
import { useLookupForm } from './use-lookup-form'
import { summonerQueryOptions } from './widget-generator.api'
import {
    clearBuilderAccount,
    useBuilderAccount,
} from './widget-generator.storage'

export default function WidgetGeneratorForm() {
    const router = useRouter()
    const account = useBuilderAccount()
    const { isPending, lookUp, reset, submitError } = useAccountLookup()
    const form = useLookupForm({ lookUp, reset })

    const connectedAccountQuery = useQuery(
        summonerQueryOptions(
            account && { puuid: account.puuid, ...account.settings }
        )
    )

    const handleOpenBuilder = useCallback(() => {
        router.push('/create')
    }, [router])

    const { refetch: refetchConnectedAccount } = connectedAccountQuery

    const handleRetryAccount = useCallback(() => {
        void refetchConnectedAccount()
    }, [refetchConnectedAccount])

    const handleChangeAccount = useCallback(() => {
        clearBuilderAccount()
        reset()
    }, [reset])

    if (account) {
        return (
            <ConnectedAccountCard
                onChangeAccount={handleChangeAccount}
                onOpenBuilder={handleOpenBuilder}
                onRetry={handleRetryAccount}
                query={connectedAccountQuery}
            />
        )
    }

    return (
        <form className="w-full space-y-5" onSubmit={form.handleSubmit}>
            <div className="grid gap-3 sm:grid-cols-[1fr_112px]">
                <TextField
                    error={form.formErrors.name}
                    label="Game Name"
                    onChange={form.handleNameChange}
                    placeholder="Hide on bush"
                    value={form.name}
                />
                <TextField
                    error={form.formErrors.tag}
                    label="Tag"
                    onChange={form.handleTagChange}
                    placeholder="EUW1"
                    value={form.tag}
                />
            </div>

            <RegionPicker onSelect={form.setRegion} value={form.region} />

            {submitError ? (
                <p
                    className="border-loss/25 bg-loss/10 text-loss rounded-xl border px-3 py-2.5 text-xs"
                    role="alert">
                    {submitError}
                </p>
            ) : null}

            <Button
                className="w-full"
                disabled={isPending}
                size="lg"
                type="submit">
                {isPending ? (
                    <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Checking account...
                    </>
                ) : (
                    'Continue'
                )}
            </Button>
        </form>
    )
}
