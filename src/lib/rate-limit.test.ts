import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { clientKey, createRateLimiter } from './rate-limit'

describe('createRateLimiter', () => {
    beforeEach(() => {
        vi.useFakeTimers()
    })
    afterEach(() => {
        vi.useRealTimers()
    })

    it('blocks after the limit and recovers when the window ends', async () => {
        const limiter = createRateLimiter({ limit: 2, windowMs: 1000 })

        expect((await limiter.take('a')).allowed).toBe(true)
        expect((await limiter.take('a')).allowed).toBe(true)
        expect(await limiter.take('a')).toEqual({
            allowed: false,
            retryAfter: 1,
        })
        expect((await limiter.take('b')).allowed).toBe(true)
        vi.advanceTimersByTime(1000)
        expect((await limiter.take('a')).allowed).toBe(true)
    })
})

describe('clientKey', () => {
    it('reads cf-connecting-ip and ignores x-real-ip and x-forwarded-for', () => {
        expect(
            clientKey(
                new Headers({
                    'cf-connecting-ip': '3.3.3.3',
                    'x-forwarded-for': '9.9.9.9',
                    'x-real-ip': '8.8.8.8',
                })
            )
        ).toBe('3.3.3.3')
        expect(
            clientKey(
                new Headers({
                    'x-forwarded-for': '1.1.1.1, 2.2.2.2',
                    'x-real-ip': '8.8.8.8',
                })
            )
        ).toBe('unknown')
        expect(clientKey(new Headers())).toBe('unknown')
    })
})
