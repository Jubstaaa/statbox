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
port the production compose file publishes); the app itself does not.

## Development

```bash
bun run format:check && bun run lint && bun run typecheck && bun run test
bun run knip && bun run jscpd && bun run depcruise
bun run build && bun run lighthouse
```

`bun run smoke` checks a running server at `SMOKE_BASE_URL`.

## Deployment

Production is one container on the droplet in `/opt/statbox`, on `127.0.0.1:3003` behind the shared Caddy, released by GitHub Actions only. Pull requests run the quality gate, an image smoke test with the production compose file from [webgooh-stacks](https://github.com/Jubstaaa/webgooh-stacks/tree/main/apps/statbox), a rollback rehearsal that starts the current `:latest` under that compose file, and Lighthouse CI. On `main`, `deploy.yml` runs the gate again on the merged tree, pushes `ghcr.io/jubstaaa/statbox:<sha>` and releases it through the `compose` action of [deploy-actions](https://github.com/Jubstaaa/deploy-actions): the host snapshots the cache with SQLite's backup API (the newest three are kept), runs `docker compose up --wait`, probes the health URL and, if the release never becomes healthy, starts the previous tag on the restored snapshot.

To roll back:

```bash
gh workflow run deploy.yml --ref main -f image_tag=<full-40-char-sha>
gh workflow run deploy.yml --ref main -f image_tag=<sha> -f restore_snapshot=true
```

The second form also restores the cache as it was while that SHA ran, discarding later writes. If the deploy log says `ROLLBACK TO … FAILED`, the container is down: read `docker compose logs app` in `/opt/statbox` and roll back by hand.

`/opt/statbox/.env` is rendered by Infisical; change variables there. A rebuilt droplet needs `install -d -o 1001 -g 1001 /opt/statbox/data /opt/statbox/cache/images` before the first deploy. A compose change that probes a path older images do not serve ships one release after the image that serves it, because a rollback runs the previous image under the new file.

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
