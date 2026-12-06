# TikTok API DL

[English](README.md) · [Bahasa Indonesia](README.id.md) · **简体中文**

适用于 TikTok 的 Node.js 库和命令行工具。可获取媒体链接，搜索用户、视频和直播，也可查询用户资料、评论、用户动态、播放列表、收藏合集、热门内容和音乐。

## 支持的功能

| 功能 | Node.js API | 命令行 |
| --- | --- | --- |
| 单条视频或照片帖子 | `Downloader` | `download` |
| 用户资料 | `StalkUser` | `stalk` |
| 用户发布的内容 | `GetUserPosts` | `getuserposts` |
| 用户点赞的视频 | `GetUserLiked` | 暂不支持 |
| 用户转发的内容 | `GetUserReposts` | `getuserreposts` |
| 通过 ID 或网址获取播放列表内容 | `Playlist` | `playlist` |
| 通过 ID 或网址获取合集内容 | `Collection` | `collection` |
| 视频评论及回复 | `GetVideoComments` | `getvideocomments` |
| 音乐详情 | `GetMusicDetail` | `getmusicdetail` |
| 使用该音乐的视频 | `GetVideosByMusicId` | `getmusicvideos` |
| 按关键词搜索用户和视频 | `Search` | `search user` / `search video` |
| 按关键词搜索直播 | `Search` | `search live` |
| 热门内容和创作者 | `Trending` / `TrendingCreators` | `trending` |
| 用户创建的播放列表清单 | 暂不支持 | 暂不支持 |
| 粉丝和关注列表 | 暂不支持 | 暂不支持 |
| 相关帖子推荐 | 暂不支持 | 暂不支持 |
| 话题详情和话题下的帖子 | 暂不支持 | 暂不支持 |
| 通过房间 ID 或直播链接查询直播间 | 暂不支持 | 暂不支持 |
| 批量查询开播状态和直播观众排名 | 暂不支持 | 暂不支持 |
| 抖音内容 | 暂不支持 | 暂不支持 |

命令行还可通过 `downloadmusic` 保存音乐页面的音频。搜索、通过 API 查询点赞视频以及通过命令行下载音乐都需要会话 Cookie。

## 安装

使用 Node.js 22.19.0 或更高版本。

```bash
npm install @tobyg74/tiktok-api-dl
npx playwright install chromium
```

查询音乐详情、用户资料等通过浏览器发送的请求需要 Chromium。

## 使用 Node.js 库

将以下代码保存为 `music.cjs`。将示例 ID 替换为 TikTok 音乐链接中的数字 ID，然后运行 `node music.cjs`。

```js
const { GetMusicDetail } = require("@tobyg74/tiktok-api-dl")

async function main() {
  const response = await GetMusicDetail("6771810675950880769")
  if (response.status !== "success" || !response.result) {
    throw new Error(response.message ?? "TikTok 未返回音乐详情")
  }
  console.log(response.result.musicInfo.music.title)
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
```

## 使用命令行

本地安装后可以运行 `npx tiktokdl --help`。全局安装后可以直接运行 `tiktokdl`。

```bash
npm install -g @tobyg74/tiktok-api-dl
tiktokdl --help
tiktokdl getmusicdetail 6771810675950880769
```

搜索和 `downloadmusic` 需要 TikTok 会话 Cookie。[设置会话 Cookie](docs/zh-CN/cli.md#会话-cookie)。

## 文档

| 指南 | 内容 |
| --- | --- |
| [API 参考](docs/zh-CN/api.md) | 全部 13 个方法、选项、分页、响应字段及 JavaScript 和 TypeScript 示例 |
| [命令行参考](docs/zh-CN/cli.md) | 命令、选项、示例、会话 Cookie 和故障排查 |
| [开发指南](docs/zh-CN/development.md) | 构建、测试、仓库结构和联网测试的环境变量 |

## 项目

[更新日志](CHANGELOG.md) · [参与贡献](CONTRIBUTING.md) · [行为准则](CODE_OF_CONDUCT.md) · [许可证](LICENSE)
