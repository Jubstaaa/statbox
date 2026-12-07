# StatBox

League of Legends widget builder for OBS browser sources.

StatBox helps streamers generate live overlay widgets that show ranked info,
recent games, and session-based performance for League of Legends streams.

## Features

- OBS-ready browser source URLs
- Multiple widget layouts: classic, minimal, compact, topbar
- SoloQ and Flex support
- Session tracking with all-day or custom start time
- Riot account resolution based on Riot ID
- Open source and lightweight setup

## Architecture

```mermaid
flowchart LR
    obs[OBS browser source] --> widget["Widget page"]
    streamer[Streamer] --> create["Builder"]
    widget --> api["Summoner data API"]
    create --> resolve["Riot ID resolve API"]
    api & resolve --> gate[Riot rate gate]
    gate --> riot[Riot API]
    api --> cache[(SQLite response cache)]
```

A Next.js standalone app. The widget settings travel in the URL payload, the builder keeps preferences in local storage, and only the server calls Riot, through a gate that keeps every routing value inside the key's limits and a SQLite cache that `/api/health` checks.

- The deployed key is a personal key: 20 calls a second and 100 every two minutes per routing value. `src/lib/riot/riot.gate.ts` enforces both with sliding windows. A cold widget costs about 25 calls (about four new widgets per region every two minutes); a warm one about two calls every five minutes (about a hundred open widgets per region). When the budget is spent the API answers `503` with `Retry-After: 30` and an open widget keeps its last data.
- With a production key, raise `SHORT_WINDOW` and `LONG_WINDOW` in `riot.gate.ts` to the granted limits; nothing else changes.
- Errors go to GlitchTip through `@sentry/nextjs` with the privacy options of [`@jubstaa/glitchtip`](https://www.npmjs.com/package/@jubstaa/glitchtip); without a DSN nothing is sent.

## Getting started

Requires Bun and Node.js 26; Bun installs, and `next`, `vitest` and `tsc` run on the Node on your `PATH`.

```bash
bun install
cp .env.example .env.local
bun run dev
```

Put a Riot API key from [developer.riotgames.com](https://developer.riotgames.com) in `.env.local`. A development key expires every 24 hours, so a widget that worked yesterday usually needs a fresh key.

### Environment

`.env.example` lists every variable the app reads:

| Variable             | Required | Default                   | Purpose                               |
| -------------------- | -------- | ------------------------- | ------------------------------------- |
| `RIOT_API_KEY`       | yes      | none                      | Riot API key, server-side only        |
| `CACHE_DATABASE_URI` | no       | `file:./statbox-cache.db` | SQLite file URL of the response cache |

`bun run smoke` reads `SMOKE_BASE_URL` (default `http://127.0.0.1:3003`, the
port the CI smoke test publishes); the app itself does not.

## Development

```bash
bun run format:check && bun run lint && bun run typecheck && bun run test
bun run knip && bun run jscpd && bun run depcruise
bun run build && bun run lighthouse
```

`bun run smoke` checks a running server at `SMOKE_BASE_URL`.

## Deployment

Production runs on the droplet with [Kamal 2](https://kamal-deploy.org) (`config/deploy.yml`) behind the shared Caddy, released by GitHub Actions only, through the `image-tag` and `kamal` actions of [deploy-actions](https://github.com/Jubstaaa/deploy-actions). A pull request runs the quality gate and Lighthouse CI, then builds, scans and smoke-tests the image under the limits of `config/deploy.yml` and pushes and attests it under its git tree hash. After the squash merge, main finds that image, verifies its provenance, tags it with the main commit SHA and deploys it, so main builds only when the merged tree is new. Kamal refuses to boot a pulled image whose digest differs, starts the new container next to the old one and moves kamal-proxy once `/api/health` answers; a container that never becomes healthy leaves the old one serving.

To roll back, run the Deploy workflow with an older commit SHA on main as `image_tag`; its image must carry a provenance attestation from that commit, so only releases deployed by Kamal can be rolled back to:

```bash
gh workflow run deploy.yml --ref main -f image_tag=<full-40-char-sha>
```

The response cache in `/opt/statbox/data` is a cache only: it is not snapshotted, and deleting it costs nothing but Riot API calls.

`/opt/statbox/.env` is rendered by Infisical and mounted read-only at `/run/secrets/app.env`, which Node loads with `--env-file-if-exists`; the host's `env-reload` restarts the container when a value changes. A rebuilt droplet needs `install -d -o 1001 -g 1001 /opt/statbox/data /opt/statbox/cache/images` and `/opt/statbox/.env` owned by uid 1001 with mode 0400 before the first deploy.

## Legal

StatBox is not endorsed by Riot Games and does not reflect the views or
opinions of Riot Games or anyone officially involved in producing or managing
Riot Games properties. League of Legends and Riot Games are trademarks or
registered trademarks of Riot Games, Inc.

See also:

- [Privacy Policy](https://statbox.live/privacy)
- [Terms of Use](https://statbox.live/terms)

## License

[MIT](LICENSE)
