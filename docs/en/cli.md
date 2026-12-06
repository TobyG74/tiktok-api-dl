# CLI reference

**English** · [Bahasa Indonesia](../id/cli.md) · [简体中文](../zh-CN/cli.md) · [README](../../README.md)

## Install and get help

Use Node.js 22.19.0 or later. Run `npx tiktokdl` if you installed the package locally. From a source checkout, build with `npm run build` and run `node dist/cli/index.js --help`.

```bash
npm install -g @tobyg74/tiktok-api-dl
npx playwright install chromium
tiktokdl --help
tiktokdl search video --help
```

## Commands

Numbers in parentheses show defaults. Run `tiktokdl <command> --help` for short flags and argument names.

| Command | Purpose | Options |
| --- | --- | --- |
| `download <urls...>` | Save media from one or more URLs, including a playlist or collection | `--output`, `--version` (v1), `--proxy`, `--count` (20) |
| `downloadmusic <idOrUrl>` | Save audio from a TikTok music link or numeric ID. Requires a cookie | `--output`, `--proxy` |
| `search user <keyword>` | Search for users. Requires a cookie | `--page` (1), `--proxy` |
| `search video <keyword>` | Search for videos. Requires a cookie | `--page` (1), `--proxy` |
| `search live <keyword>` | Search for live streams. Requires a cookie | `--page` (1), `--proxy` |
| `stalk <username>` | Look up a profile | `--proxy` |
| `getuserposts <username>` | List published posts | `--limit` (5), `--cookie`, `--proxy` |
| `getuserliked <username>` | List liked videos. Requires a cookie | `--limit` (5), `--cookie`, `--proxy` |
| `getuserreposts <username>` | List reposts | `--limit` (5), `--cookie`, `--proxy` |
| `getvideocomments <videoUrl>` | Read video comments | `--limit` (10), `--proxy` |
| `collection <idOrUrl>` | List collection items | `--page` (1), `--count` (5), `--proxy` |
| `playlist <idOrUrl>` | List playlist items | `--page` (1), `--count` (5), `--proxy`, `--raw` |
| `trending` | Show trending content or creators | `--creators`, `--proxy`, `--raw` |
| `getmusicdetail <idOrUrl>` | Look up music metadata | `--proxy`, `--raw` |
| `getmusicvideos <idOrUrl>` | List videos that use a track | `--page` (1), `--count` (30), `--proxy`, `--raw` |
| `cookie set <value>` | Save a session cookie |  |
| `cookie get` | Print the saved cookie |  |
| `cookie delete` | Remove the saved cookie |  |

`download` and `downloadmusic` default to the platform's download directory, usually `~/Downloads`. Override it with `--output`. For a playlist or collection, `download` fetches the first page, and `--count` controls the request size. Playlist requests are capped at 20 items. `--version` accepts `v1`, `v2` or `v3`.

On commands that support it, `--raw` prints the library's `result` as JSON. Progress messages can appear alongside the JSON. The download commands apply `--proxy` to metadata requests. The file transfer connects directly to the media URL.

## Session cookies

1. Sign in to TikTok in your browser.
2. In DevTools, open **Network**, reload TikTok, and select a request to `www.tiktok.com`. Copy its `Cookie` request header value.
3. Set `TIKTOK_COOKIE` in your shell session or use `tiktokdl cookie set` with the real header in place of the example. Run the search or download command after setting it.

```bash
tiktokdl cookie set "name=value; other=value"
tiktokdl cookie delete
```

`cookie set` saves the value to `~/.tiktok-api/cookies.json`. The CLI uses `TIKTOK_COOKIE` when the variable is set and otherwise reads the saved cookie. `getuserposts`, `getuserliked` and `getuserreposts` can override either source with `--cookie`. `cookie get` prints the saved value in plain text. Keep real cookies out of shared logs, screenshots and shell history. `cookie delete` clears the saved value. Clear `TIKTOK_COOKIE` separately if it is set.

## Examples

Replace `USERNAME` and `VIDEO_ID` with the parts of a real TikTok video URL. Set your cookie before using `downloadmusic`, `getuserliked` or `search`.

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

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| `tiktokdl` command missing | Use `npx tiktokdl --help` after local installation, or check that the npm global bin directory is on your PATH. |
| Chromium executable missing | Run `npx playwright install chromium` under the user account that runs the command. |
| Cookie required or invalid | Copy a fresh `Cookie` header from your TikTok session and check whether `TIKTOK_COOKIE` overrides the saved value. |
| Empty response with HTTP 200 | Check whether the content opens in your browser with the same account and network. Where the command accepts a session, use a current cookie. |
| File download fails with a proxy configured | Confirm that the media URL is reachable from your network. The proxy setting applies to metadata requests. |
