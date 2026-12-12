import KeyvSqlite from '@keyv/sqlite'
import * as Sentry from '@sentry/nextjs'
import Keyv from 'keyv'

export interface Cache {
    get(key: string): Promise<unknown>
    set(key: string, value: unknown, options?: CacheSetOptions): Promise<void>
}

interface CacheSetOptions {
    ttl?: number
}

const DEFAULT_TTL_SECONDS = 300

const PRUNE_INTERVAL_MS = 60_000

const HEALTH_KEY = 'health'

let cache: Keyv<unknown> | undefined

export async function checkCacheHealth(): Promise<void> {
    await openCache().has(HEALTH_KEY)
}

export function getCache({ namespace }: { namespace: string }): Cache {
    const scoped = (key: string) => `${namespace}:${key}`

    return {
        async get(key) {
            try {
                return await openCache().get(scoped(key))
            } catch (error) {
                report('get', scoped(key), error)

                return undefined
            }
        },

        async set(key, value, options) {
            try {
                const ttl = options?.ttl ?? DEFAULT_TTL_SECONDS

                if (ttl <= 0) {
                    await openCache().delete(scoped(key))

                    return
                }

                await openCache().set(scoped(key), value, ttl * 1000)
            } catch (error) {
                report('set', scoped(key), error)
            }
        },
    }
}

function openCache(): Keyv<unknown> {
    cache ??= new Keyv<unknown>({
        store: new KeyvSqlite({
            clearExpiredInterval: PRUNE_INTERVAL_MS,
            driver: 'node:sqlite',
            uri: toSqliteUri(
                process.env.CACHE_DATABASE_URI ?? 'file:./statbox-cache.db'
            ),
        }),
        throwOnErrors: true,
    })

    return cache
}

function report(operation: 'get' | 'set', key: string, error: unknown): void {
    console.error(`[cache] ${operation} ${key} failed:`, error)
    Sentry.captureException(error, { tags: { cache: operation } })
}

function toSqliteUri(databaseUri: string): string {
    return `sqlite://${databaseUri.replace(/^file:/, '')}`
}
