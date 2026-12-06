# 开发指南

[English](../en/development.md) · [Bahasa Indonesia](../id/development.md) · **简体中文** · [README](../../README.zh-CN.md)

## 从源码构建

使用 Node.js 22.19.0 或更高版本及 npm。运行需要浏览器的请求前，使用 `npx playwright install chromium` 安装 Chromium。

```bash
git clone https://github.com/TobyG74/tiktok-api-dl.git
cd tiktok-api-dl
npm install
npm run build
node dist/cli/index.js --help
```

`npm run build` 将库和命令行工具编译到 `dist/`。`npm run typecheck` 检查源码和测试中的 TypeScript 类型，不生成构建产物。

## 仓库结构

| 路径 | 职责 |
| --- | --- |
| [`src/tiktok/index.ts`](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/index.ts) | 库的公开入口。`src/index.ts` 转发这里的导出。 |
| [`src/tiktok/{discovery,downloads,lists,music,search,users}/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/src/tiktok) | 各功能的方法、请求、响应解析和类型。 |
| [`src/tiktok/session/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/src/tiktok/session) | Cookie 规范化与存储、浏览器生命周期和 TikTok 响应处理。 |
| [`src/tiktok/shared/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/src/tiktok/shared) | 端点、网址解析、代理和共享类型。 |
| [`src/cli/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/src/cli) | 命令注册、输出格式化和文件下载。 |
| [`test/offline/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/test/offline) | 按功能组织的离线测试，使用模拟的 HTTP 或浏览器响应。 |
| [`test/live/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/test/live) | 发出真实请求的冒烟测试。 |
| [`test/support/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/test/support) | 测试数据和模拟配置。 |

对于通过浏览器发送的请求，会话层创建独立的 Chromium 上下文，并在操作完成时关闭浏览器。在同一个操作中连续读取多页时，可以复用该上下文。

## 测试

```bash
npm test
npm run test:live
```

`npm test` 执行严格的类型检查和离线测试。离线用例使用测试数据，无需连接 TikTok 或登录账号。排查失败时可直接指定测试文件运行。

```bash
node -r ts-node/register --test test/offline/music/music-detail.test.ts
```

`npm run test:live` 会发出真实请求。未设置 `TIKTOK_COOKIE` 时，会跳过搜索、用户发布内容、点赞和转发的用例。未设置 `TIKTOK_TEST_VIDEO_URL` 时，会跳过评论和三个下载来源的用例。若提供 Cookie，用户资料和音乐详情用例也会使用它。实际结果取决于测试内容、网络和会话状态。

## 联网测试的环境变量

在运行测试的同一个终端中设置变量。PowerShell 使用 `$env:NAME = "value"`，Bash 使用 `export NAME="value"`。替换默认测试数据时，请选择当前会话可以打开的公开内容。

| 变量 | 用途 | 默认值 |
| --- | --- | --- |
| `TIKTOK_COOKIE` | 单行 TikTok Cookie 请求头 | 未设置 |
| `TIKTOK_PROXY` | 请求使用的代理网址 | 未设置 |
| `TIKTOK_TEST_USERNAME` | 资料和用户动态测试使用的用户名 | `tobz2k19` |
| `TIKTOK_TEST_KEYWORD` | 搜索测试使用的关键词 | `call of duty` |
| `TIKTOK_TEST_MUSIC` | TikTok 音乐 ID 或网址 | `6771810675950880769` |
| `TIKTOK_TEST_PLAYLIST` | TikTok 播放列表 ID 或网址 | `7511644672511626004` |
| `TIKTOK_TEST_COLLECTION` | TikTok 收藏合集 ID 或网址 | `7507916135931218695` |
| `TIKTOK_TEST_VIDEO_URL` | 评论和下载来源测试使用的视频网址 | 未设置 |

Cookie 格式见[命令行参考](cli.md#会话-cookie)。提交拉取请求的步骤见[贡献指南](../../CONTRIBUTING.md)。
