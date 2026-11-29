import { Constants } from 'twisted'

import type {
    RankedQueue,
    Region,
    TwistedRegion,
    TwistedRegionGroup,
} from './riot.types'

import { QUEUE_ID_FLEX, QUEUE_ID_SOLO } from './riot.constants'

const { RegionGroups: RG, Regions: R } = Constants

export const REGION_MAP: Record<Region, TwistedRegion> = {
    BR: R.BRAZIL,
    EUNE: R.EU_EAST,
    EUW: R.EU_WEST,
    JP: R.JAPAN,
    KR: R.KOREA,
    LAN: R.LAT_NORTH,
    LAS: R.LAT_SOUTH,
    ME: R.MIDDLE_EAST,
    NA: R.AMERICA_NORTH,
    OCE: R.OCEANIA,
    RU: R.RUSSIA,
    SG: R.SINGAPORE,
    TR: R.TURKEY,
    TW: R.TAIWAN,
    VN: R.VIETNAM,
}

export const REGION_GROUP_MAP: Record<Region, TwistedRegionGroup> = {
    BR: RG.AMERICAS,
    EUNE: RG.EUROPE,
    EUW: RG.EUROPE,
    JP: RG.ASIA,
    KR: RG.ASIA,
    LAN: RG.AMERICAS,
    LAS: RG.AMERICAS,
    ME: RG.EUROPE,
    NA: RG.AMERICAS,
    OCE: RG.SEA,
    RU: RG.EUROPE,
    SG: RG.SEA,
    TR: RG.EUROPE,
    TW: RG.SEA,
    VN: RG.SEA,
}

export const QUEUE = {
    flex: { id: QUEUE_ID_FLEX, leagueType: 'RANKED_FLEX_SR' },
    solo: { id: QUEUE_ID_SOLO, leagueType: 'RANKED_SOLO_5x5' },
} as const satisfies Record<RankedQueue, { id: number; leagueType: string }>

export const MINUTE = 60
export const HOUR = 60 * MINUTE
export const DAY = 24 * HOUR

export function accountRoute(region: Region) {
    return Constants.regionToRegionGroupForAccountAPI(REGION_MAP[region])
}
