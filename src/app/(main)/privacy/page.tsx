import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
    alternates: { canonical: '/privacy' },
    title: 'Privacy',
}

export default function PrivacyPage() {
    return (
        <section className="mx-auto max-w-3xl px-6 py-16">
            <div className="space-y-8">
                <PolicyHeader />

                <div className="text-text-muted space-y-6 text-sm leading-7">
                    <PolicySection title="What we process">
                        <p>
                            StatBox sends Riot ID and region data to server-side
                            API routes in order to resolve an account and fetch
                            ranked information such as tier, rank, LP, and match
                            history. Riot API requests are made on the server
                            only.
                        </p>
                    </PolicySection>
                    <PolicySection title="What is stored in the browser">
                        <p>
                            StatBox stores a connected account identifier (the
                            Riot <code>PUUID</code>) and builder preferences
                            such as selected queue, widget style, and session
                            settings in local storage so the builder can restore
                            your last setup. Disconnecting the account in the
                            builder removes them.
                        </p>
                    </PolicySection>
                    <PolicySection title="What is stored on the server">
                        <p>
                            To stay inside Riot&apos;s rate limits, the server
                            keeps Riot API answers in a cache on the
                            operator&apos;s server: the Riot ID to PUUID lookup
                            and the PUUID to Riot ID lookup for a day (ten
                            minutes when Riot does not know the account),
                            summoner level and icon for six hours, and the
                            widget data (ranked standing and recent matches) for
                            five minutes. Match details are cached by match ID
                            for up to 90 days; they hold the champion, kills,
                            deaths, assists, result and PUUID of every player in
                            that match. Cached entries are not shared with
                            anyone and are removed once they expire. The cache
                            is not backed up or copied anywhere else.
                        </p>
                    </PolicySection>
                    <PolicySection title="Widget links">
                        <p>
                            A widget link carries the account&apos;s PUUID,
                            region, and widget settings. Anyone who has the link
                            sees the same public ranked stats, so share it only
                            where you would show the widget itself.
                        </p>
                    </PolicySection>
                    <PolicySection title="What we do not collect">
                        <p>
                            StatBox does not require account registration and
                            does not intentionally collect passwords, payment
                            details, or private chat content. The app only uses
                            public gameplay data available through Riot APIs for
                            the connected account flow.
                        </p>
                    </PolicySection>
                    <PolicySection title="Third-party services">
                        <p>
                            Match, summoner, and ranked data come from Riot API
                            services. Cloudflare proxies every request to the
                            site, briefly caches public API answers at its edge,
                            and provides web analytics. The server keeps short
                            container logs of request errors. Error reports (the
                            error, the page path without its query string, and
                            the browser and operating system) go to Sentry, an
                            error-tracking service, in its EU (Germany) region.
                            They carry no IP address, cookies or account data.
                        </p>
                    </PolicySection>
                    <PolicySection title="Contact">
                        <p>
                            For questions about this project, use the public
                            repository or contact the maintainer through{' '}
                            <a
                                className="text-text hover:text-accent"
                                href="https://ilkerbalcilar.com"
                                rel="noopener noreferrer"
                                target="_blank">
                                ilkerbalcilar.com
                            </a>
                            .
                        </p>
                    </PolicySection>
                </div>
            </div>
        </section>
    )
}

function PolicyHeader() {
    return (
        <header className="space-y-3">
            <p className="text-accent-2 text-[11px] font-semibold tracking-[0.22em] uppercase">
                Legal
            </p>
            <h1 className="text-text text-4xl font-black tracking-tight">
                Privacy Policy
            </h1>
            <p className="text-text-muted text-sm leading-relaxed">
                StatBox is a small Riot-powered web app. This page explains what
                data the product processes, what the server caches, and what is
                stored locally in your browser.
            </p>
        </header>
    )
}

function PolicySection({
    children,
    title,
}: {
    children: ReactNode
    title: string
}) {
    return (
        <section>
            <h2 className="text-text mb-2 text-base font-bold">{title}</h2>
            {children}
        </section>
    )
}
