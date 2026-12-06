# TikTok API DL

**English** · [Bahasa Indonesia](README.id.md) · [简体中文](README.zh-CN.md)

A Node.js library and command-line tool for TikTok. Retrieve media links, search for users, videos and live streams, and look up profiles, comments, feeds, playlists, collections, trending content and music.

## What it can fetch

| Capability | Node.js API | CLI |
| --- | --- | --- |
| A single video or photo post | `Downloader` | `download` |
| User profile | `StalkUser` | `stalk` |
| User posts | `GetUserPosts` | `getuserposts` |
| User liked videos | `GetUserLiked` | Unavailable |
| User reposts | `GetUserReposts` | `getuserreposts` |
| Playlist contents by ID or URL | `Playlist` | `playlist` |
| Collection contents by ID or URL | `Collection` | `collection` |
| Video comments and their replies | `GetVideoComments` | `getvideocomments` |
| Music track details | `GetMusicDetail` | `getmusicdetail` |
| Videos that use a track | `GetVideosByMusicId` | `getmusicvideos` |
| Keyword search for accounts and videos | `Search` | `search user` / `search video` |
| Keyword search for live streams | `Search` | `search live` |
| Trending content and creators | `Trending` / `TrendingCreators` | `trending` |
| A user's list of playlists | Unavailable | Unavailable |
| Followers and following lists | Unavailable | Unavailable |
| Related posts | Unavailable | Unavailable |
| Hashtag details and posts under a hashtag | Unavailable | Unavailable |
| Live room lookup by ID or broadcast link | Unavailable | Unavailable |
| Batch live status and live audience rankings | Unavailable | Unavailable |
| Douyin content | Unavailable | Unavailable |

The CLI also saves the audio from a music page with `downloadmusic`. Search through the API or CLI, API access to liked videos, and CLI music downloads require a session cookie.

## Install

Use Node.js 22.19.0 or later.

```bash
npm install @tobyg74/tiktok-api-dl
npx playwright install chromium
```

Chromium is required for browser-backed requests, including music details and profile lookups.

## Use as a library

Save this as `music.cjs`. Replace the example ID with the numeric ID from a TikTok music link, then run `node music.cjs`.

```js
const { GetMusicDetail } = require("@tobyg74/tiktok-api-dl")

async function main() {
  const response = await GetMusicDetail("6771810675950880769")
  if (response.status !== "success" || !response.result) {
    throw new Error(response.message ?? "TikTok returned no music details")
  }
  console.log(response.result.musicInfo.music.title)
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
```

## Use the CLI

After installing locally, run `npx tiktokdl --help`. To use `tiktokdl` directly, install it globally.

```bash
npm install -g @tobyg74/tiktok-api-dl
tiktokdl --help
tiktokdl getmusicdetail 6771810675950880769
```

Search and `downloadmusic` require a TikTok session cookie. [Set up a cookie](docs/en/cli.md#session-cookies).

## Documentation

| Guide | Contents |
| --- | --- |
| [API reference](docs/en/api.md) | All 13 methods, options, pagination, response fields and JavaScript and TypeScript examples |
| [CLI reference](docs/en/cli.md) | Commands, flags, examples, session cookies and troubleshooting |
| [Development](docs/en/development.md) | Build, test, repository layout and live-test environment variables |

## Project

[Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [License](LICENSE)
