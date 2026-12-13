import { initGlitchtip } from '@jubstaa/glitchtip/next'

initGlitchtip({
    dsn: process.env.NEXT_PUBLIC_GLITCHTIP_DSN,
    release: process.env.NEXT_PUBLIC_RELEASE_ID,
})
