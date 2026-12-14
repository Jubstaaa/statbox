import type { NextConfig } from 'next'

import { securityHeaders } from '@jubstaa/config/security-headers'
import { withSentryConfig } from '@sentry/nextjs/config'

const isDev = process.env.NODE_ENV === 'development'

function contentSecurityPolicy({ framable }: { framable: boolean }) {
    return [
        "default-src 'self'",
        `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://static.cloudflareinsights.com`,
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' blob: data:",
        "font-src 'self'",
        "connect-src 'self' https://cloudflareinsights.com https://*.ingest.de.sentry.io",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        ...(framable ? [] : ["frame-ancestors 'none'"]),
        'upgrade-insecure-requests',
    ].join('; ')
}

const { 'X-Frame-Options': frameOptions, ...sharedHeaders } = securityHeaders

const baseHeaders = Object.entries({
    ...sharedHeaders,
    'Permissions-Policy': `${sharedHeaders['Permissions-Policy']}, payment=()`,
}).map(([key, value]) => ({ key, value }))

const nextConfig: NextConfig = {
    experimental: {
        inlineCss: true,
    },
    headers() {
        return Promise.resolve([
            { headers: baseHeaders, source: '/:path*' },
            {
                headers: [
                    {
                        key: 'Content-Security-Policy',
                        value: contentSecurityPolicy({ framable: false }),
                    },
                    { key: 'X-Frame-Options', value: frameOptions },
                ],

                source: '/((?!widget/).*)',
            },
            {
                headers: [
                    {
                        key: 'Content-Security-Policy',
                        value: contentSecurityPolicy({ framable: true }),
                    },
                ],
                source: '/widget/:path*',
            },
        ])
    },
    images: {
        deviceSizes: [96],
        imageSizes: [48],

        maximumDiskCacheSize: 100_000_000,

        remotePatterns: ['profileicon', 'champion'].map(set => ({
            hostname: 'ddragon.leagueoflegends.com',
            pathname: `/cdn/*/img/${set}/**`,
            protocol: 'https' as const,
            search: '',
        })),
    },

    output: 'standalone',
    poweredByHeader: false,
}

export default withSentryConfig(nextConfig, {
    org: 'ilkerbalcilar',
    project: 'statbox',
    sourcemaps: { delete: true },
    suppressOnRouterTransitionStartWarning: true,
    telemetry: false,
})
