export class RiotNotFoundError extends Error {
    override readonly name = 'RiotNotFoundError'
    readonly status = 404

    constructor() {
        super('Riot account not found')
    }
}

export class RiotRateLimitedError extends Error {
    override readonly name = 'RiotRateLimitedError'

    constructor(readonly retryAfterSeconds: number) {
        super(`Riot API rate limited, retry in ${retryAfterSeconds}s`)
    }
}

export class RiotTimeoutError extends Error {
    override readonly name = 'RiotTimeoutError'

    constructor(readonly timeoutMs: number) {
        super(`Riot API did not answer within ${timeoutMs}ms`)
    }
}

export function getRiotErrorStatus(error: unknown): number | undefined {
    if (typeof error !== 'object' || error === null) {
        return undefined
    }

    if (!('status' in error) || typeof error.status !== 'number') {
        return undefined
    }

    return error.status
}

export function isRiotNotFound(error: unknown): boolean {
    return getRiotErrorStatus(error) === 404
}
