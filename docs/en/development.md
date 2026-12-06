# Development guide

**English** · [Bahasa Indonesia](../id/development.md) · [简体中文](../zh-CN/development.md) · [README](../../README.md)

## Build from source

Use Node.js 22.19.0 or later and npm. Install Chromium with `npx playwright install chromium` before running requests that use the browser.

```bash
git clone https://github.com/TobyG74/tiktok-api-dl.git
cd tiktok-api-dl
npm install
npm run build
node dist/cli/index.js --help
```

`npm run build` compiles the library and CLI into `dist/`. `npm run typecheck` checks the source and test TypeScript without generating files.

## Repository layout

| Path | Responsibility |
| --- | --- |
| [`src/tiktok/index.ts`](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/index.ts) | Public library entry point. `src/index.ts` forwards to it. |
| [`src/tiktok/{discovery,downloads,lists,music,search,users}/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/src/tiktok) | Feature functions, requests, response parsing and types. |
| [`src/tiktok/session/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/src/tiktok/session) | Cookie normalization and storage, browser lifecycle and TikTok response handling. |
| [`src/tiktok/shared/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/src/tiktok/shared) | Endpoints, URL parsing, proxies and shared types. |
| [`src/cli/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/src/cli) | Command registration, output formatting and file downloads. |
| [`test/offline/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/test/offline) | Tests with mocked HTTP or browser responses, grouped by feature. |
| [`test/live/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/test/live) | Smoke tests that make real requests. |
| [`test/support/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/test/support) | Fixtures and mock setup used by the tests. |

For browser-backed requests, the session layer opens a separate Chromium context and closes the browser when the request completes. Calls that follow multiple pages can reuse that context within one operation.

## Tests

```bash
npm test
npm run test:live
```

`npm test` runs strict type checking and the offline suite. The offline cases use fixtures and do not require TikTok access or an account. Run an individual case by its file path when debugging.

```bash
node -r ts-node/register --test test/offline/music/music-detail.test.ts
```

`npm run test:live` makes real requests. It skips search, posts, likes and reposts when `TIKTOK_COOKIE` is unset. It skips comments and all three download providers when `TIKTOK_TEST_VIDEO_URL` is unset. Profile and music detail tests use the cookie if present. With real requests, results depend on the targets, network and session.

## Live-test environment variables

Set overrides in the same terminal that runs the test. Use `$env:NAME = "value"` in PowerShell or `export NAME="value"` in Bash. Choose public content that your session can open when replacing the defaults.

| Variable | Purpose | Default |
| --- | --- | --- |
| `TIKTOK_COOKIE` | Single-line TikTok Cookie request header | Unset |
| `TIKTOK_PROXY` | Proxy URL for requests | Unset |
| `TIKTOK_TEST_USERNAME` | Username for profile and feed tests | `tobz2k19` |
| `TIKTOK_TEST_KEYWORD` | Keyword for search tests | `call of duty` |
| `TIKTOK_TEST_MUSIC` | Music ID or TikTok music URL | `6771810675950880769` |
| `TIKTOK_TEST_PLAYLIST` | Playlist ID or TikTok playlist URL | `7511644672511626004` |
| `TIKTOK_TEST_COLLECTION` | Collection ID or TikTok collection URL | `7507916135931218695` |
| `TIKTOK_TEST_VIDEO_URL` | Video URL for comments and download-provider tests | Unset |

See [the CLI cookie guide](cli.md#session-cookies) for the header format and [the contributor guide](../../CONTRIBUTING.md) for pull requests.
