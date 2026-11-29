import type { NextRequest } from 'next/server'

import {
    errorResponse,
    jsonResponse,
    riotFailureResponse,
} from '@/app/api/summoner/_lib/responses'
import { parseWidgetTarget } from '@/features/widget-generator/widget-generator.payload'
import { clientKey, createRateLimiter } from '@/lib/rate-limit'
import { fetchRiotDataByPuuid } from '@/lib/riot/riot'

const limiter = createRateLimiter({ limit: 60, windowMs: 60_000 })

const CACHE_CONTROL = 'public, max-age=60, s-maxage=60'

export async function GET(
    request: NextRequest,
    ctx: RouteContext<'/api/summoner/[payload]'>
) {
    const { allowed, retryAfter } = limiter.take(clientKey(request.headers))
    if (!allowed) {
        return errorResponse(429, 'Too many requests', {
            'Retry-After': String(retryAfter),
        })
    }

    const { payload } = await ctx.params
    const target = parseWidgetTarget(payload, request.nextUrl.searchParams)

    if (!target) return errorResponse(400, 'Invalid parameters')

    try {
        const data = await fetchRiotDataByPuuid(
            target.puuid,
            target.region,
            target.queue
        )

        return jsonResponse(data, CACHE_CONTROL)
    } catch (error) {
        return riotFailureResponse('api/summoner', error)
    }
}
