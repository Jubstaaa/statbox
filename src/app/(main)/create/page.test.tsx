// @vitest-environment happy-dom
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import DdragonProvider from '@/features/widget/ddragon-provider'

import CreateView from './page'

const noop = () => undefined

vi.mock('@/features/widget-generator/use-create-page', () => ({
    useCreatePage: () => ({
        changeAccount: noop,
        changeSessionMode: noop,
        changeSessionTime: noop,
        isError: false,
        isLoading: false,
        maxSessionTime: '2026-11-20T12:00',
        previewSession: null,
        puuid: 'p'.repeat(78),
        queue: 'flex',
        sessionMode: 'from-time',
        sessionTime: '2026-11-20T09:00',
        storageReady: true,
        style: 'topbar',
        summonerData: {
            gameName: 'Faker',
            hotStreak: false,
            leaguePoints: 1,
            losses: 1,
            matchHistory: [],
            profileIconId: 6,
            puuid: 'p'.repeat(78),
            rank: 'I',
            summonerLevel: 1,
            tagLine: 'KR1',
            tier: 'GOLD',
            wins: 1,
        },
        tierColor: '#fff',
        updateSettings: noop,
        urls: { widgetUrl: 'https://statbox.live/widget/x' },
    }),
}))

afterEach(cleanup)

function checkedIn(groupName: RegExp) {
    return within(screen.getByRole('radiogroup', { name: groupName }))
        .getAllByRole('radio')
        .map(radio => [radio.textContent, radio.getAttribute('aria-checked')])
}

function renderPage() {
    render(
        <DdragonProvider version="16.23.1">
            <CreateView />
        </DdragonProvider>
    )
}

describe('CreateView', () => {
    it('exposes which layout, queue and session mode are checked', () => {
        renderPage()

        expect(checkedIn(/layout/i)).toContainEqual([
            expect.stringContaining('Topbar'),
            'true',
        ])
        expect(
            checkedIn(/layout/i).filter(([, p]) => p === 'true')
        ).toHaveLength(1)
        expect(checkedIn(/queue/i)).toEqual([
            ['SoloQ', 'false'],
            ['Flex', 'true'],
        ])
        expect(checkedIn(/session/i)).toEqual([
            ['All day', 'false'],
            ['Start time', 'true'],
        ])
    })

    it('labels the session start input and shows its focus', () => {
        renderPage()

        const input = screen.getByLabelText(/session start/i)

        expect(input.getAttribute('type')).toBe('datetime-local')
        expect(input.className).toContain('focus-visible:ring-2')
    })

    it('keeps only phrasing content inside the layout options', () => {
        renderPage()

        for (const button of within(
            screen.getByRole('radiogroup', { name: /layout/i })
        ).getAllByRole('radio')) {
            expect(button.querySelector('div')).toBeNull()
        }
    })
})
