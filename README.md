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
- A Cloudflare WAF rate-limiting rule on the `statbox.live` zone blocks an IP for 10 seconds after 10 requests to `/api/summoner/` in 10 seconds, so one client cannot spend the Riot budget of everyone.
- Errors go to Sentry (EU region, project `statbox`) through `@sentry/nextjs` with the shared privacy options of `@jubstaa/config/sentry` (`src/lib/sentry.ts`); without a DSN nothing is sent. The CSP allows only the Sentry EU ingest origin for them. Browser source maps are not built, so none are served.

## Getting started

Requires Docker only.

```sh
cp .env.example .env
docker compose up --watch
```

Put a Riot API key from [developer.riotgames.com](https://developer.riotgames.com) in `.env`. A development key expires every 24 hours, so a widget that worked yesterday usually needs a fresh key. The app starts with the placeholder key, but Riot API calls fail until the key is real.

This installs the dependencies inside the container and starts `next dev` on `http://localhost:3000`; saving a file reloads the page, and changing `package.json` or `bun.lock` restarts the container. The response cache lives in the `data` volume at `/workspace/data/statbox-cache.db`.

Install the lefthook hooks of [`@jubstaa/config`](https://github.com/Jubstaaa/configs) once; they run in the container: `next typegen` (the `generate` script), then ESLint and Prettier on the staged files before each commit, and `verify`, `audit` and alint before each push:

```sh
docker compose run --rm dev bunx lefthook install
```

### Environment

`.env.example` lists every variable the app reads:

| Variable                 | Required | Default                   | Purpose                                        |
| ------------------------ | -------- | ------------------------- | ---------------------------------------------- |
| `RIOT_API_KEY`           | yes      | none                      | Riot API key, server-side only                 |
| `CACHE_DATABASE_URI`     | no       | `file:./statbox-cache.db` | SQLite file URL of the response cache          |
| `NEXT_PUBLIC_SENTRY_DSN` | no       | none                      | Sentry DSN, inlined at build time              |
| `SENTRY_AUTH_TOKEN`      | no       | none                      | Uploads source maps to Sentry during the build |

## Development

```sh
docker compose run --rm dev bun run verify
```

Lighthouse audits the live site every Monday with the shared score assertions and opens an issue when it fails (`lighthouse.yml`). It runs locally with `bun run lighthouse` and needs Chrome, which the dev image does not ship. CI runs a Playwright smoke test of the same pages on pull requests that change the site, in Chromium, Firefox and WebKit at desktop and mobile sizes.

`scripts/smoke.hurl` checks a running server with [Hurl](https://hurl.dev): `hurl --test --variable base=http://127.0.0.1:3003 scripts/smoke.hurl`.

## Deployment

Production runs on the droplet with [Kamal 2](https://kamal-deploy.org) (`config/deploy.yml`) behind kamal-proxy on 127.0.0.1:3100, which Cloudflare reaches through a Cloudflare Tunnel (cloudflared on the host), released by GitHub Actions only, through the reusable `kamal-deploy` workflow of [deploy-actions](https://github.com/Jubstaaa/deploy-actions), as the `deploy` job of `ci.yml` after `check` passed for the same commit. A pull request runs the quality gate and, next to it, builds, pushes, scans and attests the image under the content hash of the files it is built from, passed to the build as `RELEASE_ID` (the Sentry release), uploads the browser and server source maps to that release with the `SENTRY_AUTH_TOKEN` BuildKit secret and removes the browser maps from the image, and smoke-tests the pushed image under the limits of `config/deploy.yml`. After the squash merge, main finds that image, verifies its provenance, tags it with the main commit SHA and deploys it, so main builds only when the merged tree is new; a commit that changes nothing the image is built from deploys nothing. Kamal refuses to boot a pulled image whose digest differs, starts the new container next to the old one and moves kamal-proxy once `/api/health` answers; a container that never becomes healthy leaves the old one serving. After a deploy that released a new version the same Playwright smoke test runs against https://statbox.live.

To roll back, run the Rollback workflow with an older commit SHA on main as `version`; its image must carry a provenance attestation from that commit, so only releases deployed by Kamal can be rolled back to:

```bash
gh workflow run rollback.yml --ref main -f version=<full-40-char-sha>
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
