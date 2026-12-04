import { RateLimiterMemory, RateLimiterRes } from 'rate-limiter-flexible'

export interface RateLimiter {
    take: (key: string) => Promise<{ allowed: boolean; retryAfter: number }>
}

export function clientKey(headers: Headers): string {
    const real = headers.get('x-real-ip')?.trim()
    if (real) return real
    const forwarded = headers.get('x-forwarded-for')?.split(',').at(-1)?.trim()

    return forwarded || 'unknown'
}

export function createRateLimiter({
    limit,
    windowMs,
}: {
    limit: number
    windowMs: number
}): RateLimiter {
    const limiter = new RateLimiterMemory({
        duration: windowMs / 1000,
        points: limit,
    })

    return {
        async take(key) {
            try {
                await limiter.consume(key)

                return { allowed: true, retryAfter: 0 }
            } catch (error) {
                if (!(error instanceof RateLimiterRes)) throw error

                return {
                    allowed: false,
                    retryAfter: Math.ceil(error.msBeforeNext / 1000),
                }
            }
        },
    }
}
