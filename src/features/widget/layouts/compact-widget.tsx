import type { MatchEntry } from '@/lib/riot/riot.types'

import ChampionIcon from '@/features/widget/parts/champion-icon'
import ProfileIcon from '@/features/widget/parts/profile-icon'

import type { ComputedData } from '../widget.types'

import FooterMark from '../parts/footer-mark'
import MetricTile from '../parts/metric-tile'
import ScoreBox from '../parts/score-box'
import SectionLabel from '../parts/section-label'
import { GAME_COLORS } from '../widget.constants'
import { formatTierRank, tierWashStyle } from '../widget.utils'

type CombatLineProps = Pick<
    ComputedData,
    'avgAssists' | 'avgDeaths' | 'avgKills' | 'kdaRatio' | 'sessionGames'
>

type CompactHeaderProps = Pick<
    ComputedData,
    'data' | 'sessionLosses' | 'sessionWins' | 'tierColor' | 'winRate'
>

export default function CompactWidget({
    avgAssists,
    avgDeaths,
    avgKills,
    data,
    kdaRatio,
    recent,
    sessionGames,
    sessionLosses,
    sessionWins,
    tierColor,
    winRate,
}: ComputedData) {
    return (
        <div className="border-border-hover w-[260px] overflow-hidden rounded-[22px] border border-white/10 bg-[linear-gradient(165deg,rgba(16,32,51,0.68)_0%,rgba(7,17,31,0.42)_100%)] shadow-[0_18px_48px_rgba(0,0,0,0.3)] backdrop-blur-md">
            <CompactHeader
                data={data}
                sessionLosses={sessionLosses}
                sessionWins={sessionWins}
                tierColor={tierColor}
                winRate={winRate}
            />

            <CombatLine
                avgAssists={avgAssists}
                avgDeaths={avgDeaths}
                avgKills={avgKills}
                kdaRatio={kdaRatio}
                sessionGames={sessionGames}
            />

            <RecentGames recent={recent} />

            <FooterMark />
        </div>
    )
}

function CombatLine({
    avgAssists,
    avgDeaths,
    avgKills,
    kdaRatio,
    sessionGames,
}: CombatLineProps) {
    return (
        <div className="border-border border-b border-white/10 bg-[rgba(6,13,24,0.3)] px-[14px] py-3">
            <SectionLabel>Combat line</SectionLabel>
            {sessionGames > 0 ? (
                <>
                    <div className="mb-2 grid grid-cols-3 gap-1.5">
                        <MetricTile
                            label="Kills"
                            tone="win"
                            value={avgKills.toFixed(1)}
                        />
                        <MetricTile
                            label="Deaths"
                            tone="loss"
                            value={avgDeaths.toFixed(1)}
                        />
                        <MetricTile
                            label="Assists"
                            tone="blue"
                            value={avgAssists.toFixed(1)}
                        />
                    </div>
                    <div className="text-text-muted text-center text-[11px] font-bold">
                        {kdaRatio ? `${kdaRatio} KDA` : 'Perfect game'}
                    </div>
                </>
            ) : (
                <div className="text-text-subtle text-center text-[11px]">
                    No session games yet
                </div>
            )}
        </div>
    )
}

function CompactHeader({
    data,
    sessionLosses,
    sessionWins,
    tierColor,
    winRate,
}: CompactHeaderProps) {
    return (
        <div
            className="border-border border-b border-white/10 px-[14px] py-[14px]"
            style={tierWashStyle(tierColor, {
                alpha: '24',
                origin: 'top',
                stop: '58%',
                topOpacity: '0.62',
            })}>
            <div className="mb-[10px] flex items-center gap-2">
                <ProfileIcon
                    borderColor={`${tierColor}70`}
                    className="h-7 w-7 rounded-[9px]"
                    iconId={data.profileIconId}
                    ringClassName="border"
                />
                <div className="min-w-0 flex-1">
                    <div className="text-text truncate text-xs font-extrabold">
                        {data.gameName}
                    </div>
                    <div className="text-text-muted truncate text-[10px]">
                        #{data.tagLine}
                    </div>
                </div>
                {data.hotStreak && <span className="text-xs">🔥</span>}
            </div>

            <div className="grid grid-cols-2 gap-2">
                <ScoreBox
                    color={GAME_COLORS.win}
                    label="Wins"
                    value={String(sessionWins)}
                />
                <ScoreBox
                    color={GAME_COLORS.loss}
                    label="Losses"
                    value={String(sessionLosses)}
                />
            </div>

            <div className="mt-[10px] flex items-center justify-between">
                <span
                    className="text-[10px] font-extrabold tracking-[0.14em] uppercase"
                    style={{ color: tierColor }}>
                    {formatTierRank(data.tier, data.rank)}
                </span>
                <span className="text-text text-xs font-extrabold">
                    {winRate !== null ? `${winRate}% WR` : '--'}
                </span>
            </div>
        </div>
    )
}

function matchBorderColor(match: MatchEntry) {
    if (match.isRemake) {
        return GAME_COLORS.remake
    }

    return match.win ? GAME_COLORS.win : GAME_COLORS.loss
}

function RecentGames({ recent }: { recent: MatchEntry[] }) {
    return (
        <div className="bg-[rgba(6,13,24,0.2)] px-[14px] py-3">
            <SectionLabel>Recent</SectionLabel>
            <div className="flex flex-wrap justify-center gap-1.5">
                {recent.length === 0 && (
                    <span className="text-text-subtle text-[11px]">
                        No games
                    </span>
                )}
                {recent.map(match => (
                    <div
                        key={match.matchId}
                        className="relative h-[38px] w-[38px] overflow-hidden rounded-xl border-2 bg-[#162b42]"
                        style={{
                            borderColor: matchBorderColor(match),
                        }}>
                        <ChampionIcon
                            champion={match.champion}
                            className="size-full"
                        />
                        {match.isRemake ? (
                            <span className="bg-bg-base/90 text-text absolute top-1 right-1 inline-flex h-4 min-w-4 items-center justify-center rounded-md border border-white/10 px-1 text-[8px] font-black">
                                R
                            </span>
                        ) : null}
                    </div>
                ))}
            </div>
        </div>
    )
}
