import { sentryClientOptions } from '@/lib/sentry'

if (sentryClientOptions.dsn) {
    void import('@sentry/nextjs').then(({ init }) => init(sentryClientOptions))
}
