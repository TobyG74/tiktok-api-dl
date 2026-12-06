# API reference

**English** · [Bahasa Indonesia](../id/api.md) · [简体中文](../zh-CN/api.md) · [README](../../README.md)

The package exports a CommonJS object. Use `require("@tobyg74/tiktok-api-dl")` in JavaScript or `import Tiktok = require("@tobyg74/tiktok-api-dl")` in TypeScript compiled to CommonJS. TypeScript can infer response types directly from each method.

## Methods

Pass the options object as the second argument, or as the first argument for `Trending` and `TrendingCreators`. `?` marks an optional field. The options object is required for `Search` and `GetUserLiked`. Inside `Search`, set both `type` and `cookie`.

| Method | Purpose | Options | Response fields | Types |
| --- | --- | --- | --- | --- |
| `Downloader(url)` | Resolve a video or photo URL to media links | `{ version, proxy?, showOriginalResponse? }` | `result` | [v1](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/shared/types.ts) · [v2](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/downloads/ssstikTypes.ts) · [v3](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/downloads/musicaldownTypes.ts) |
| `Search(keyword)` | Search users, videos or live streams | `{ type, cookie, page?, proxy? }` | `result[]`, `page`, `totalResults` | [Search](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/search/types.ts) |
| `StalkUser(username)` | Read a profile by username | `{ cookie?, proxy? }` | `result.user`, `result.stats`, `result.statsV2` | [Profile](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/users/profileTypes.ts) |
| `GetUserPosts(username)` | Read a user's posts | `{ cookie?, postLimit?, proxy? }` | `result[]`, `totalPosts` | [Posts](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/users/postTypes.ts) |
| `GetUserLiked(username)` | Read a user's liked videos | `{ cookie, postLimit?, proxy? }` | `result[]`, `totalPosts` | [Likes](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/users/likedTypes.ts) |
| `GetUserReposts(username)` | Read a user's reposts | `{ cookie?, postLimit?, filterDeletedPost?, proxy? }` | `result[]`, `totalReposts` | [Reposts](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/users/repostTypes.ts) |
| `GetVideoComments(url)` | Read comments on a video URL | `{ commentLimit?, proxy? }` | `result[]`, `totalComments` | [Comments](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/discovery/commentTypes.ts) |
| `Collection(idOrUrl)` | Read a collection page | `{ page?, count?, proxy? }` | `result.itemList`, `result.hasMore`, `result.extra` | [Collection](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/lists/collectionTypes.ts) |
| `Playlist(idOrUrl)` | Read a playlist page | `{ page?, count?, proxy? }` | `result.itemList`, `result.hasMore`, `result.extra` | [Playlist](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/lists/playlistTypes.ts) |
| `GetMusicDetail(idOrUrl)` | Read music and sharing metadata | `{ cookie?, proxy? }` | `result.musicInfo`, `result.shareMeta` | [Music detail](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/music/detailTypes.ts) |
| `GetVideosByMusicId(idOrUrl)` | Read videos that use a track | `{ page?, count?, proxy? }` | `result.videos`, `result.music`, `result.totalVideos`, `result.hasMore`, `result.cursor` | [Music videos](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/music/videoTypes.ts) |
| `Trending()` | Read explore sections and cards | `{ proxy? }` | `result[]` | [Trending](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/discovery/trendingTypes.ts) |
| `TrendingCreators()` | Read trending creator profiles | `{ proxy? }` | `result[]` | [Creators](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/discovery/trendingTypes.ts) |

Use the TikTok username for user lookups, such as `"tobz2k19"`. For lists and music, pass the numeric ID as a string or a TikTok URL with `/collection/`, `/playlist/` or `/music/`, respectively. Keeping IDs as strings avoids rounding large values in JavaScript.

## Responses and options

Check `response.status` and `response.result` before reading nested fields. On failure, read `response.message`. A list request can return an empty `itemList`, and some other methods report `status: "error"` when there are zero results. Totals count returned items. Comment totals count top-level comments, and `replyComment` can be `null`.

`Downloader` returns metadata and URLs. Use the CLI to save media to disk. Calling it without options selects TikTok `v1`. Select `v2` for SSSTik or `v3` for MusicalDown. With `v1`, `showOriginalResponse: true` adds `resultNotParsed`. Check the provider types before reading media URLs because the shape of `result` varies by version.

All methods accept `proxy` as a URL, such as `"http://127.0.0.1:8080"`. Playwright Chromium supports SOCKS proxies without username and password authentication for browser-backed requests.

## Pagination and limits

- `Search` accepts `type: "user"`, `"video"` or `"live"`. Every item in `result` carries a matching `type`. `page` defaults to `1`.
- `Collection` and `Playlist` start at `page: 1` with `count: 5`. Playlist clamps `count` to `1` through `20`.
- `GetVideosByMusicId` starts at `page: 1` with `count: 30`. For these three page-based lists, keep `count` constant and increment `page` while `result.hasMore` is truthy. `result.cursor` on music videos reports the upstream position. The method takes `page` and `count` as inputs.
- User feeds and comments follow cursors internally. Pass a positive integer `postLimit` or `commentLimit` to cap the returned items. When omitted, they continue until pagination stops. `GetUserReposts` filters deleted posts by default. Use `filterDeletedPost: false` to include them when TikTok returns them.

## Session cookies

`CookieInput` accepts a single-line header like `"name=value; other=value"` or a readonly array of `"name=value"` strings and `{ name, value, domain? }` objects. Supply a session explicitly in the library call. The CLI's cookie store and `TIKTOK_COOKIE` lookup apply to CLI commands. A session grants the same access as its TikTok account. [CLI cookie setup](cli.md#session-cookies).

## TypeScript example

This example reads the session from the environment and returns IDs and descriptions from the first page of video search.

```ts
import Tiktok = require("@tobyg74/tiktok-api-dl")

async function searchVideos(keyword: string) {
  const cookie = process.env.TIKTOK_COOKIE
  if (!cookie) throw new Error("Set TIKTOK_COOKIE")

  const response = await Tiktok.Search(keyword, { type: "video", cookie, page: 1 })
  if (response.status !== "success" || !response.result) {
    throw new Error(response.message ?? "Video search failed")
  }
  return response.result.map(({ id, desc }) => ({ id, desc }))
}
```
