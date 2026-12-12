// @vitest-environment happy-dom
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import PrivacyPage from './page'

function pageText() {
    return render(<PrivacyPage />).container.textContent.replaceAll(/\s+/g, ' ')
}

describe('privacy page', () => {
    it('discloses the server-side cache and how long it keeps a player', () => {
        const text = pageText()

        expect(text).toMatch(/server[^.]*cache/i)
        expect(text).toContain('90 days')
        expect(text).toContain('PUUID')
    })

    it('says the widget data is kept for five minutes', () => {
        expect(pageText()).toMatch(/widget data[^.]*five minutes/i)
    })

    it('does not claim cache snapshots the deploy never takes', () => {
        expect(pageText()).not.toMatch(/snapshot/i)
    })

    it('names Cloudflare among the services that see requests', () => {
        expect(pageText()).toContain('Cloudflare')
    })

    it('warns that a widget link carries the PUUID', () => {
        expect(pageText()).toMatch(/widget link[^.]*PUUID/i)
    })

    it('marks identifiers up as code instead of literal backticks', () => {
        expect(pageText()).not.toContain('`')
    })
})
