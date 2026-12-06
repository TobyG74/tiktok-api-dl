import { ERROR_MESSAGES, errorMessage } from "../../tiktok/shared/errors"
import type { Command } from "commander"
import { Logger } from "../logger"
import { TIKTOK_ORIGIN } from "../../tiktok/shared/endpoints"
import Tiktok from "../../tiktok/index"
import chalk from "chalk"

export const registerSearchCommands = (program: Command, getRequestCookie: () => string | undefined): void => {
  const requireSessionCookie = () => {
    const cookie = getRequestCookie()
    if (!cookie) throw new Error(ERROR_MESSAGES.COOKIE_REQUIRED)
    return cookie
  }

  const searchCommand = program
    .command("search")
    .description("Search TikTok users or live streams or videos")

  searchCommand
    .command("user")
    .description("Search TikTok users")
    .argument("<keyword>", "Search keyword")
    .option("-p, --page <number>", "Page number", "1")
    .option("--proxy <proxy>", "Proxy URL (http/https/socks)")
    .action(async (keyword, options) => {
      try {
        const page = parseInt(options.page)
        const results = await Tiktok.Search(keyword, {
          type: "user",
          cookie: requireSessionCookie(),
          page: page,
          proxy: options.proxy
        })
        if (results.status === "success" && results.result) {
          const data = results.result
          for (const [index, item] of data.entries()) {
            if (item.type === "user") {
              Logger.info(`---- USER ${index + 1} ----`)
              Logger.result(`Username: ${item.username}`, chalk.green)
              Logger.result(`Nickname: ${item.nickname}`, chalk.green)
              Logger.result(`Bio: ${item.signature}`, chalk.green)
              Logger.result(`Followers: ${item.followerCount}`, chalk.yellow)
              Logger.result(
                `Verified: ${item.isVerified ? "Yes" : "No"}`,
                chalk.yellow
              )
              Logger.result(`Profile URL: ${item.url}`, chalk.yellow)
            }
          }
          Logger.info(`Total users: ${data.length}`)
        } else {
          Logger.error(`Error: ${results.message}`)
          process.exitCode = 1
        }
      } catch (error) {
        Logger.error(`Error: ${errorMessage(error)}`)
        process.exitCode = 1
      }
    })

  searchCommand
    .command("live")
    .description("Search TikTok live streams")
    .argument("<keyword>", "Search keyword")
    .option("-p, --page <number>", "Page number", "1")
    .option("--proxy <proxy>", "Proxy URL (http/https/socks)")
    .action(async (keyword, options) => {
      try {
        const page = parseInt(options.page)
        const results = await Tiktok.Search(keyword, {
          type: "live",
          cookie: requireSessionCookie(),
          page: page,
          proxy: options.proxy
        })
        if (results.status === "success" && results.result) {
          const data = results.result
          for (const [index, item] of data.entries()) {
            if (item.type === "live") {
              Logger.info(`---- LIVE ${index + 1} ----`)
              Logger.result(`Title: ${item.liveInfo.title}`, chalk.green)
              Logger.result(
                `Nickname: ${item.liveInfo.owner.nickname}`,
                chalk.green
              )
              Logger.result(
                `Username: ${item.liveInfo.owner.username}`,
                chalk.green
              )
              Logger.result(
                `Verified: ${item.liveInfo.owner.isVerified ? "Yes" : "No"}`,
                chalk.green
              )
              Logger.result(
                `Type Third Party: ${
                  item.liveInfo.liveTypeThirdParty ? "Yes" : "No"
                }`,
                chalk.green
              )
              Logger.result(`Hashtag: ${item.liveInfo.hashtag}`, chalk.green)
              Logger.info(`---- STATISTICS ----`)
              Logger.result(
                `Likes: ${item.liveInfo.stats.likeCount}`,
                chalk.yellow
              )
              Logger.result(
                `Views: ${item.liveInfo.stats.viewerCount}`,
                chalk.yellow
              )
              Logger.result(
                `Users: ${item.liveInfo.stats.totalUser}`,
                chalk.yellow
              )
            }
          }
          Logger.info(`Total live streams: ${data.length}`)
        } else {
          Logger.error(`Error: ${results.message}`)
          process.exitCode = 1
        }
      } catch (error) {
        Logger.error(`Error: ${errorMessage(error)}`)
        process.exitCode = 1
      }
    })

  searchCommand
    .command("video")
    .description("Search TikTok videos")
    .argument("<keyword>", "Search keyword")
    .option("-p, --page <number>", "Page number", "1")
    .option("--proxy <proxy>", "Proxy URL (http/https/socks)")
    .action(async (keyword, options) => {
      try {
        const page = parseInt(options.page)
        const results = await Tiktok.Search(keyword, {
          type: "video",
          cookie: requireSessionCookie(),
          page: page,
          proxy: options.proxy
        })
        if (results.status === "success" && results.result) {
          const data = results.result
          for (const [index, item] of data.entries()) {
            if (item.type === "video") {
              Logger.info(`---- VIDEO ${index + 1} ----`)
              Logger.result(`Video ID: ${item.id}`, chalk.green)
              Logger.result(`Description: ${item.desc}`, chalk.yellow)
              Logger.result(`Author: ${item.author.nickname}`, chalk.yellow)
              Logger.result(
                `Video URL: ${TIKTOK_ORIGIN}/@${item.author.uniqueId}/video/${item.id}`,
                chalk.yellow
              )
              Logger.info(`---- STATISTICS ----`)
              Logger.result(`Likes: ${item.stats.likeCount}`, chalk.yellow)
              Logger.result(`Favorites: ${item.stats.collectCount}`, chalk.yellow)
              Logger.result(`Views: ${item.stats.playCount}`, chalk.yellow)
              Logger.result(`Shares: ${item.stats.shareCount}`, chalk.yellow)
              Logger.result(`Comments: ${item.stats.commentCount}`, chalk.yellow)
            }
          }
          Logger.info(`Total videos: ${data.length}`)
        } else {
          Logger.error(`Error: ${results.message}`)
          process.exitCode = 1
        }
      } catch (error) {
        Logger.error(`Error: ${errorMessage(error)}`)
        process.exitCode = 1
      }
    })
}
