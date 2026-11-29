export async function register() {
    if (process.env.NEXT_RUNTIME !== 'nodejs') return

    const { checkCacheHealth } = await import('@/lib/cache')
    try {
        await checkCacheHealth()
    } catch (error) {
        console.error('[cache] could not open the cache at startup:', error)
    }
}
