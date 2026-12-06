#!/usr/bin/env node

import { program } from "commander"
import { CookieManager } from "../tiktok/session/cookieStore"
import { formatCookie } from "../tiktok/session/cookies"
import { errorMessage } from "../tiktok/shared/errors"
import { registerCookieCommands } from "./commands/cookie"
import { registerDiscoveryCommands } from "./commands/discovery"
import { registerDownloadCommands } from "./commands/downloads"
import { registerListCommands } from "./commands/lists"
import { registerMusicCommands } from "./commands/music"
import { registerSearchCommands } from "./commands/search"
import { registerUsersCommands } from "./commands/users"
import { Logger } from "./logger"

const cookieManager = new CookieManager()
const { version } = require("../../package.json") as { version: string }
const getRequestCookie = (): string | undefined => process.env.TIKTOK_COOKIE === undefined
  ? cookieManager.getCookie() ?? undefined
  : formatCookie(process.env.TIKTOK_COOKIE)

program
  .name("tiktokdl")
  .description("TikTok downloader and search CLI tool")
  .version(version)

registerDownloadCommands(program, getRequestCookie)
registerCookieCommands(program, cookieManager)
registerSearchCommands(program, getRequestCookie)
registerUsersCommands(program, getRequestCookie)
registerListCommands(program)
registerDiscoveryCommands(program)
registerMusicCommands(program, getRequestCookie)

program.parseAsync().catch((error: unknown) => {
  Logger.error(errorMessage(error, "TikTok command failed"))
  process.exitCode = 1
})
