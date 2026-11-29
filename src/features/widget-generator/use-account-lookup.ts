import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'

import {
    resolveSummoner,
    summonerQueryOptions,
    SummonerRequestError,
} from './widget-generator.api'
import { describeLookupError } from './widget-generator.messages'
import { DEFAULT_BUILDER_SETTINGS } from './widget-generator.payload'
import { saveBuilderAccount } from './widget-generator.storage'

export function useAccountLookup() {
    const router = useRouter()
    const queryClient = useQueryClient()

    const mutation = useMutation({
        mutationFn: async (params: Parameters<typeof resolveSummoner>[0]) => {
            const { puuid, region: resolvedRegion } =
                await resolveSummoner(params)
            const settings = {
                ...DEFAULT_BUILDER_SETTINGS,
                region: resolvedRegion,
            }

            await queryClient.query(
                summonerQueryOptions({ puuid, ...settings })
            )
            saveBuilderAccount({ puuid, settings })
        },
        onError: error => {
            if (!(error instanceof SummonerRequestError)) {
                console.error(
                    '[widget-generator] account lookup failed:',
                    error
                )
            }
        },
        onSuccess: () => {
            router.push('/create')
        },
    })

    return {
        isPending: mutation.isPending,
        lookUp: mutation.mutate,
        reset: mutation.reset,
        submitError: mutation.error ? describeLookupError(mutation.error) : '',
    }
}
