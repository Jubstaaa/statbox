import { z } from 'zod'

import type { MatchEntry, RankedQueue, TwistedRegionGroup } from './riot.types'

import { cachedLoader } from './riot.cache'
import { lolApi } from './riot.client'
import { REMAKE_DURATION_THRESHOLD_SECONDS } from './riot.constants'
import { isRiotNotFound } from './riot.errors'
import { callRiot } from './riot.gate'
import { DAY, QUEUE } from './riot.regions'

const matchDetailSchema = z
    .object({
        gameDuration: z.number(),
        gameEndTimestamp: z.number(),
        matchId: z.string(),
        participants: z.array(
            z.object({
                assists: z.number(),
                championId: z.number(),
                championName: z.string(),
                deaths: z.number(),
                gameEndedInEarlySurrender: z.boolean(),
                kills: z.number(),
                puuid: z.string(),
                win: z.boolean(),
            })
        ),
        queueId: z.number(),
    })
    .nullable()

export const getMatchDetail = cachedLoader({
    key: ([matchId]) => `match:${matchId}`,
    load: async (matchId: string, regionGroup: TwistedRegionGroup) => {
        try {
            const { response } = await callRiot(regionGroup, () =>
                lolApi.MatchV5.get(matchId, regionGroup)
            )
            const { info, metadata } = response

            return {
                gameDuration: info.gameDuration,
                gameEndTimestamp: info.gameEndTimestamp,
                matchId: metadata.matchId,
                participants: info.participants.map(participant => ({
                    assists: participant.assists,
                    championId: participant.championId,
                    championName: participant.championName,
                    deaths: participant.deaths,
                    gameEndedInEarlySurrender:
                        participant.gameEndedInEarlySurrender,
                    kills: participant.kills,
                    puuid: participant.puuid,
                    win: participant.win,
                })),
                queueId: info.queueId,
            }
        } catch (error) {
            if (isRiotNotFound(error)) {
                return null
            }

            throw error
        }
    },
    schema: matchDetailSchema,

    ttlSeconds: detail => (detail ? 90 * DAY : DAY),
})

type MatchDetail = NonNullable<z.infer<typeof matchDetailSchema>>

export function toMatchEntry(
    match: MatchDetail | null,
    puuid: string,
    queue: RankedQueue
): MatchEntry[] {
    if (match?.queueId !== QUEUE[queue].id) {
        return []
    }

    const participant = match.participants.find(p => p.puuid === puuid)

    if (!participant) {
        return []
    }

    return [
        {
            assists: participant.assists,
            champion: participant.championName,
            championId: participant.championId,
            deaths: participant.deaths,
            isRemake:
                participant.gameEndedInEarlySurrender ||
                match.gameDuration < REMAKE_DURATION_THRESHOLD_SECONDS,
            kills: participant.kills,
            matchId: match.matchId,
            timestamp: new Date(match.gameEndTimestamp).toISOString(),
            win: participant.win,
        },
    ]
}
