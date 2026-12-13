import { z } from 'zod'

import type { Region } from './riot.types'

import { cachedLoader } from './riot.cache'
import { lolApi, riotApi } from './riot.client'
import { isRiotNotFound } from './riot.errors'
import { callRiot } from './riot.gate'
import { accountRoute, DAY, HOUR, MINUTE, REGION_MAP } from './riot.regions'

const accountSchema = z.object({ gameName: z.string(), tagLine: z.string() })

export const getAccount = cachedLoader({
    key: ([puuid]) => `account:${puuid}`,
    load: async (puuid: string, region: Region) => {
        const route = accountRoute(region)
        const { response } = await callRiot(route, () =>
            riotApi.Account.getByPUUID(puuid, route)
        )

        return { gameName: response.gameName, tagLine: response.tagLine }
    },
    schema: accountSchema,
    ttlSeconds: DAY,
})

const summonerSchema = z.object({
    profileIconId: z.number(),
    summonerLevel: z.number(),
})

export const getSummoner = cachedLoader({
    key: ([puuid, region]) => `summoner:${region}:${puuid}`,
    load: async (puuid: string, region: Region) => {
        const platform = REGION_MAP[region]
        const { response } = await callRiot(platform, () =>
            lolApi.Summoner.getByPUUID(puuid, platform)
        )

        return {
            profileIconId: response.profileIconId,
            summonerLevel: response.summonerLevel,
        }
    },
    schema: summonerSchema,
    ttlSeconds: 6 * HOUR,
})

const resolvedRiotIdSchema = z.object({ puuid: z.string().nullable() })

const resolveRiotId = cachedLoader({
    key: ([name, tag, region]) =>
        `riot-id:${accountRoute(region)}:${name.toLowerCase()}#${tag.toLowerCase()}`,
    load: async (name: string, tag: string, region: Region) => {
        const route = accountRoute(region)

        try {
            const { response } = await callRiot(route, () =>
                riotApi.Account.getByRiotId(name, tag, route)
            )

            return { puuid: response.puuid }
        } catch (error) {
            if (isRiotNotFound(error)) {
                return { puuid: null }
            }

            throw error
        }
    },
    schema: resolvedRiotIdSchema,

    ttlSeconds: ({ puuid }) => (puuid ? DAY : 10 * MINUTE),
})

export async function resolvePuuidByRiotId(
    name: string,
    tag: string,
    region: Region
): Promise<null | string> {
    const { puuid } = await resolveRiotId(name, tag, region)

    return puuid
}
