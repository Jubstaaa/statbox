import { describe, expect, it } from 'vitest'

import { clientKey, createRateLimiter } from './rate-limit'

describe('createRateLimiter', () => {
    it('blocks after the limit and recovers when the window ends', () => {
        const limiter = createRateLimiter({ limit: 2, windowMs: 1000 })

        expect(limiter.take('a', 0).allowed).toBe(true)
        expect(limiter.take('a', 1).allowed).toBe(true)
        expect(limiter.take('a', 2)).toEqual({ allowed: false, retryAfter: 1 })
        expect(limiter.take('b', 2).allowed).toBe(true)
        expect(limiter.take('a', 1000).allowed).toBe(true)
    })
})

describe('clientKey', () => {
    it('prefers x-real-ip, then the proxy-appended forwarded entry', () => {
        expect(
            clientKey(new Headers({ 'x-forwarded-for': '1.1.1.1, 2.2.2.2' }))
        ).toBe('2.2.2.2')
        expect(
            clientKey(
                new Headers({
                    'x-forwarded-for': '9.9.9.9',
                    'x-real-ip': '3.3.3.3',
                })
            )
        ).toBe('3.3.3.3')
        expect(clientKey(new Headers())).toBe('unknown')
    })
})
