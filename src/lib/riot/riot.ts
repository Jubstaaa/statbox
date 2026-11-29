import type { RankedQueue, Region, RiotData } from './riot.types'

import { getAccount, getSummoner } from './riot.account'
import { cachedLoader } from './riot.cache'
import { lolApi } from './riot.client'
import { MATCH_FETCH_COUNT } from './riot.constants'
import { callRiot } from './riot.gate'
import { getMatchDetail, toMatchEntry } from './riot.match'
import { MINUTE, QUEUE, REGION_GROUP_MAP, REGION_MAP } from './riot.regions'
import { riotDataSchema } from './riot.schemas'

export { resolvePuuidByRiotId } from './riot.account'

type LeagueEntry = Awaited<
    ReturnType<typeof lolApi.League.byPUUID>
>['response'][number]

async function buildRiotData(
    puuid: string,
    region: Region,
    queue: RankedQueue
): Promise<RiotData> {
    const platform = REGION_MAP[region]
    const regionGroup = REGION_GROUP_MAP[region]

    const [account, summoner, matchIds, leagues] = await Promise.all([
        getAccount(puuid, region),
        getSummoner(puuid, region),
        callRiot(regionGroup, () =>
            lolApi.MatchV5.list(puuid, regionGroup, {
                count: MATCH_FETCH_COUNT,
                queue: QUEUE[queue].id,
            })
        ),
        callRiot(platform, () => lolApi.League.byPUUID(puuid, platform)),
    ])

    const league = leagues.response.find(
        entry => entry.queueType === QUEUE[queue].leagueType
    )
    const matches = await Promise.all(
        matchIds.response.map(matchId => getMatchDetail(matchId, regionGroup))
    )

    return {
        gameName: account.gameName,
        ...toLeagueStats(league),
        matchHistory: matches.flatMap(match =>
            toMatchEntry(match, puuid, queue)
        ),
        profileIconId: summoner.profileIconId,
        puuid,
        summonerLevel: summoner.summonerLevel,
        tagLine: account.tagLine,
    }
}

function toLeagueStats(
    league: LeagueEntry | undefined
): Pick<
    RiotData,
    'hotStreak' | 'leaguePoints' | 'losses' | 'rank' | 'tier' | 'wins'
> {
    return {
        hotStreak: league?.hotStreak ?? false,
        leaguePoints: league?.leaguePoints ?? 0,
        losses: league?.losses ?? 0,
        rank: league?.rank ?? '',
        tier: league?.tier ?? 'UNRANKED',
        wins: league?.wins ?? 0,
    }
}

export const fetchRiotDataByPuuid = cachedLoader({
    key: ([puuid, region, queue]) => `widget:${region}:${queue}:${puuid}`,
    load: buildRiotData,
    schema: riotDataSchema,
    ttlSeconds: 5 * MINUTE,
})
