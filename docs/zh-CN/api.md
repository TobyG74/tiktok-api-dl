# API 参考

[English](../en/api.md) · [Bahasa Indonesia](../id/api.md) · **简体中文** · [README](../../README.zh-CN.md)

此包导出一个 CommonJS 对象。JavaScript 中使用 `require("@tobyg74/tiktok-api-dl")`。编译为 CommonJS 的 TypeScript 项目可使用 `import Tiktok = require("@tobyg74/tiktok-api-dl")`。TypeScript 会根据方法推断响应类型。

## 方法

选项对象通常是第二个参数。在 `Trending` 和 `TrendingCreators` 中，它是第一个参数。`?` 表示可选字段。`Search` 和 `GetUserLiked` 必须传入选项对象。调用 `Search` 时需同时设置 `type` 和 `cookie`。

| 方法 | 用途 | 选项 | 响应字段 | 类型 |
| --- | --- | --- | --- | --- |
| `Downloader(url)` | 从视频或照片网址获取媒体链接 | `{ version, proxy?, showOriginalResponse? }` | `result` | [v1](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/shared/types.ts) · [v2](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/downloads/ssstikTypes.ts) · [v3](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/downloads/musicaldownTypes.ts) |
| `Search(keyword)` | 搜索用户、视频或直播 | `{ type, cookie, page?, proxy? }` | `result[]`, `page`, `totalResults` | [Search](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/search/types.ts) |
| `StalkUser(username)` | 按用户名查询资料 | `{ cookie?, proxy? }` | `result.user`, `result.stats`, `result.statsV2` | [Profile](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/users/profileTypes.ts) |
| `GetUserPosts(username)` | 获取用户发布的内容 | `{ cookie?, postLimit?, proxy? }` | `result[]`, `totalPosts` | [Posts](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/users/postTypes.ts) |
| `GetUserLiked(username)` | 获取用户点赞的视频 | `{ cookie, postLimit?, proxy? }` | `result[]`, `totalPosts` | [Likes](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/users/likedTypes.ts) |
| `GetUserReposts(username)` | 获取用户转发的内容 | `{ cookie?, postLimit?, filterDeletedPost?, proxy? }` | `result[]`, `totalReposts` | [Reposts](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/users/repostTypes.ts) |
| `GetVideoComments(url)` | 通过视频网址获取评论 | `{ commentLimit?, proxy? }` | `result[]`, `totalComments` | [Comments](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/discovery/commentTypes.ts) |
| `Collection(idOrUrl)` | 读取一页收藏合集 | `{ page?, count?, proxy? }` | `result.itemList`, `result.hasMore`, `result.extra` | [Collection](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/lists/collectionTypes.ts) |
| `Playlist(idOrUrl)` | 读取一页播放列表 | `{ page?, count?, proxy? }` | `result.itemList`, `result.hasMore`, `result.extra` | [Playlist](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/lists/playlistTypes.ts) |
| `GetMusicDetail(idOrUrl)` | 查询音乐详情和分享信息 | `{ cookie?, proxy? }` | `result.musicInfo`, `result.shareMeta` | [Music detail](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/music/detailTypes.ts) |
| `GetVideosByMusicId(idOrUrl)` | 获取使用该音乐的视频 | `{ page?, count?, proxy? }` | `result.videos`, `result.music`, `result.totalVideos`, `result.hasMore`, `result.cursor` | [Music videos](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/music/videoTypes.ts) |
| `Trending()` | 获取探索页的热门分组和卡片 | `{ proxy? }` | `result[]` | [Trending](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/discovery/trendingTypes.ts) |
| `TrendingCreators()` | 获取热门创作者的资料 | `{ proxy? }` | `result[]` | [Creators](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/discovery/trendingTypes.ts) |

查询用户时使用 TikTok 用户名，例如 `"tobz2k19"`。查询合集、播放列表或音乐时，传入数字 ID 字符串，或分别带有 `/collection/`、`/playlist/` 或 `/music/` 的 TikTok 网址。将 ID 保留为字符串可避免 JavaScript 对长整数取整。

## 响应和选项

读取嵌套字段前，先检查 `response.status` 和 `response.result`。失败时读取 `response.message`。合集和播放列表可能返回空的 `itemList`。有些方法在结果为空时会返回 `status: "error"`。总数表示本次返回的条目数。`totalComments` 只计算一级评论，`replyComment` 可能为 `null`。

`Downloader` 返回媒体元数据和链接。要将媒体保存到磁盘，请使用命令行。不传选项时使用 TikTok `v1`。`v2` 使用 SSSTik，`v3` 使用 MusicalDown。`v1` 的 `showOriginalResponse: true` 会添加 `resultNotParsed`。各版本的 `result` 结构有所不同，请根据对应类型读取媒体链接。

所有方法都接受代理网址 `proxy`，例如 `"http://127.0.0.1:8080"`。通过浏览器发起的请求可使用无需用户名和密码认证的 SOCKS 代理。

## 分页和条数限制

- `Search` 的 `type` 可选 `"user"`、`"video"` 或 `"live"`。`result` 中每项都有对应的 `type`。`page` 默认为 `1`。
- `Collection` 和 `Playlist` 默认从 `page: 1` 开始，`count` 默认为 `5`。`Playlist` 将 `count` 限定在 `1` 至 `20`。
- `GetVideosByMusicId` 默认从 `page: 1` 开始，`count` 默认为 `30`。这三个方法按页读取数据，翻页时保持 `count` 固定，并在 `result.hasMore` 为真时增加 `page`。音乐视频响应中的 `result.cursor` 表示服务端返回的位置。该方法的分页参数为 `page` 和 `count`。
- 用户动态和评论会在内部跟随游标继续查询。可用正整数 `postLimit` 或 `commentLimit` 限制返回条数。省略时会继续查询，直到分页停止。`GetUserReposts` 默认过滤已删除的帖子。设为 `filterDeletedPost: false` 可以保留 TikTok 返回的这些条目。

## 会话 Cookie

`CookieInput` 接受单行请求头，例如 `"name=value; other=value"`，或包含 `"name=value"` 字符串及 `{ name, value, domain? }` 对象的只读数组。调用库方法时，请显式传入会话。命令行负责读取其本地 Cookie 文件和 `TIKTOK_COOKIE` 环境变量。会话权限与所属 TikTok 账号一致。[配置命令行 Cookie](cli.md#会话-cookie)。

## TypeScript 示例

从环境变量读取会话后，返回视频搜索第一页中的 ID 和描述。

```ts
import Tiktok = require("@tobyg74/tiktok-api-dl")

async function searchVideos(keyword: string) {
  const cookie = process.env.TIKTOK_COOKIE
  if (!cookie) throw new Error("请设置 TIKTOK_COOKIE")

  const response = await Tiktok.Search(keyword, { type: "video", cookie, page: 1 })
  if (response.status !== "success" || !response.result) {
    throw new Error(response.message ?? "视频搜索失败")
  }
  return response.result.map(({ id, desc }) => ({ id, desc }))
}
```
