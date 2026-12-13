import { sentryOptions } from '@/lib/sentry'

const dsn = process.env.NEXT_PUBLIC_GLITCHTIP_DSN

if (dsn) {
    void import('@sentry/nextjs').then(({ init }) =>
        init({ ...sentryOptions, dsn })
    )
}
