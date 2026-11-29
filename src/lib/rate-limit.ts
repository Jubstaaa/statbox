const MAX_TRACKED_KEYS = 10_000

export interface RateLimiter {
    take: (
        key: string,
        now?: number
    ) => { allowed: boolean; retryAfter: number }
}

interface Window {
    count: number
    resetAt: number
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
    const windows = new Map<string, Window>()

    function sweep(now: number) {
        for (const [key, entry] of windows) {
            if (entry.resetAt <= now) windows.delete(key)
        }
        if (windows.size < MAX_TRACKED_KEYS) return
        const oldest = windows.keys().next()
        if (!oldest.done) windows.delete(oldest.value)
    }

    return {
        take(key, now = Date.now()) {
            const current = windows.get(key)
            if (!current || current.resetAt <= now) {
                if (!current && windows.size >= MAX_TRACKED_KEYS) sweep(now)
                windows.set(key, { count: 1, resetAt: now + windowMs })

                return { allowed: true, retryAfter: 0 }
            }
            current.count += 1

            return {
                allowed: current.count <= limit,
                retryAfter: Math.ceil((current.resetAt - now) / 1000),
            }
        },
    }
}
