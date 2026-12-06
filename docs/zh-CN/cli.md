# 命令行参考

[English](../en/cli.md) · [Bahasa Indonesia](../id/cli.md) · **简体中文** · [README](../../README.zh-CN.md)

## 安装和帮助

使用 Node.js 22.19.0 或更高版本。本地安装后可运行 `npx tiktokdl`。从源码运行时，先执行 `npm run build`，再用 `node dist/cli/index.js --help` 查看帮助。

```bash
npm install -g @tobyg74/tiktok-api-dl
npx playwright install chromium
tiktokdl --help
tiktokdl search video --help
```

## 命令

括号中的数字表示默认值。运行 `tiktokdl <command> --help` 可查看短选项和参数名称。

| 命令 | 用途 | 选项 |
| --- | --- | --- |
| `download <urls...>` | 将一个或多个网址中的媒体保存到磁盘，包括播放列表和收藏合集 | `--output`, `--version` (v1), `--proxy`, `--count` (20) |
| `downloadmusic <idOrUrl>` | 通过音乐链接或数字 ID 下载音频。需要 Cookie | `--output`, `--proxy` |
| `search user <keyword>` | 搜索用户。需要 Cookie | `--page` (1), `--proxy` |
| `search video <keyword>` | 搜索视频。需要 Cookie | `--page` (1), `--proxy` |
| `search live <keyword>` | 搜索直播。需要 Cookie | `--page` (1), `--proxy` |
| `stalk <username>` | 查询用户资料 | `--proxy` |
| `getuserposts <username>` | 列出用户发布的内容 | `--limit` (5), `--cookie`, `--proxy` |
| `getuserliked <username>` | 列出用户点赞的视频。需要 Cookie | `--limit` (5), `--cookie`, `--proxy` |
| `getuserreposts <username>` | 列出用户转发的内容 | `--limit` (5), `--cookie`, `--proxy` |
| `getvideocomments <videoUrl>` | 读取视频评论 | `--limit` (10), `--proxy` |
| `collection <idOrUrl>` | 列出合集中的条目 | `--page` (1), `--count` (5), `--proxy` |
| `playlist <idOrUrl>` | 列出播放列表中的条目 | `--page` (1), `--count` (5), `--proxy`, `--raw` |
| `trending` | 查看热门内容或创作者 | `--creators`, `--proxy`, `--raw` |
| `getmusicdetail <idOrUrl>` | 查询音乐元数据 | `--proxy`, `--raw` |
| `getmusicvideos <idOrUrl>` | 列出使用该音乐的视频 | `--page` (1), `--count` (30), `--proxy`, `--raw` |
| `cookie set <value>` | 保存会话 Cookie |  |
| `cookie get` | 显示已保存的 Cookie |  |
| `cookie delete` | 删除已保存的 Cookie |  |

`download` 和 `downloadmusic` 默认将文件保存到系统的下载目录，通常为 `~/Downloads`。可用 `--output` 指定其他目录。下载播放列表或合集时，`download` 读取第一页，`--count` 控制请求条数。播放列表每次最多请求 20 条。`--version` 可选 `v1`、`v2` 或 `v3`。

支持 `--raw` 的命令会将库返回的 `result` 输出为 JSON。输出中也可能包含进度信息。下载命令的 `--proxy` 用于请求元数据，文件传输直接访问媒体网址。

## 会话 Cookie

1. 在浏览器中登录 TikTok。
2. 打开开发者工具的 **Network** 面板，刷新 TikTok 页面，选中发往 `www.tiktok.com` 的请求，然后复制 `Cookie` 请求头的值。
3. 在当前终端中设置 `TIKTOK_COOKIE`，也可以将示例值替换为实际请求头并运行 `tiktokdl cookie set`。设置完成后再执行搜索或下载音乐。

```bash
tiktokdl cookie set "name=value; other=value"
tiktokdl cookie delete
```

`cookie set` 将值写入 `~/.tiktok-api/cookies.json`。设置了 `TIKTOK_COOKIE` 时，CLI 优先读取该变量，否则读取本地文件。`getuserposts`、`getuserliked` 和 `getuserreposts` 可用 `--cookie` 覆盖这两种来源。`cookie get` 会以明文打印保存的值。避免在共享的日志、截图或命令历史中公开真实 Cookie。`cookie delete` 只清除本地保存的值。如已设置 `TIKTOK_COOKIE`，请另行清除。

## 示例

将 `USERNAME` 和 `VIDEO_ID` 替换为真实 TikTok 视频网址中的对应部分。运行 `downloadmusic`、`getuserliked` 或 `search` 前先设置 Cookie。

```bash
tiktokdl download "https://www.tiktok.com/@USERNAME/video/VIDEO_ID" --output ./downloads
tiktokdl downloadmusic 6771810675950880769 --output ./downloads
tiktokdl search video "call of duty" --page 2
tiktokdl getuserposts tobz2k19 --limit 3
tiktokdl getuserliked tobz2k19 --limit 3
tiktokdl playlist 7511644672511626004 --page 2 --count 5
tiktokdl getmusicvideos 6771810675950880769 --count 5 --raw
tiktokdl trending --creators
```

## 故障排查

| 现象 | 检查方式 |
| --- | --- |
| 找不到 `tiktokdl` 命令 | 本地安装后使用 `npx tiktokdl --help`，或确认 npm 全局命令目录在 PATH 中。 |
| 找不到 Chromium 可执行文件 | 用运行命令的系统账号执行 `npx playwright install chromium`。 |
| 缺少 Cookie 或 Cookie 无效 | 从 TikTok 会话复制新的 `Cookie` 请求头，并检查 `TIKTOK_COOKIE` 是否覆盖了保存的值。 |
| HTTP 200 但响应为空 | 使用同一账号和网络在浏览器中打开该内容。命令支持会话时，请使用有效的 Cookie。 |
| 配置代理后仍无法下载文件 | 确认当前网络可以访问媒体网址。代理选项用于请求元数据。 |
