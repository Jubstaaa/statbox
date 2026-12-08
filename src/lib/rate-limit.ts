import { RateLimiterMemory, RateLimiterRes } from 'rate-limiter-flexible'

export interface RateLimiter {
    take: (key: string) => Promise<{ allowed: boolean; retryAfter: number }>
}

export function clientKey(headers: Headers): string {
    return headers.get('cf-connecting-ip')?.trim() || 'unknown'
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
