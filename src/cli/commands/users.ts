import { ERROR_MESSAGES, errorMessage } from "../../tiktok/shared/errors"
import type { Command } from "commander"
import { Logger } from "../logger"
import Tiktok from "../../tiktok/index"
import chalk from "chalk"

export const registerUsersCommands = (program: Command, getRequestCookie: () => string | undefined): void => {
  program
    .command("getuserposts")
    .description("Get posts from a TikTok user")
    .argument("<username>", "TikTok username")
    .option("-l, --limit <number>", "Limit of posts", "5")
    .option("-c, --cookie <cookie>", "TikTok session cookie")
    .option("--proxy <proxy>", "Proxy URL (http/https/socks)")
    .action(async (username, options) => {
      try {
        const postLimit = parseInt(options.limit)
        const results = await Tiktok.GetUserPosts(username, {
          postLimit: postLimit,
          cookie: options.cookie ?? getRequestCookie(),
          proxy: options.proxy
        })
        if (results.status === "success" && results.result) {
          const data = results.result
          for (const [index, post] of data.entries()) {
            Logger.info(`---- POST ${index + 1} ----`)
            Logger.result(`Video ID: ${post.id}`, chalk.green)
            Logger.result(`Description: ${post.desc}`, chalk.yellow)
            Logger.info(`---- STATISTICS ----`)
            Logger.result(`Likes: ${post.stats.likeCount}`, chalk.yellow)
            Logger.result(`Favorites: ${post.stats.collectCount}`, chalk.yellow)
            Logger.result(`Views: ${post.stats.playCount}`, chalk.yellow)
            Logger.result(`Shares: ${post.stats.shareCount}`, chalk.yellow)
            Logger.result(`Comments: ${post.stats.commentCount}`, chalk.yellow)
          }
          Logger.info(`Total posts: ${data.length}`)
        } else {
          Logger.error(`Error: ${results.message}`)
          process.exitCode = 1
        }
      } catch (error) {
        Logger.error(`Error: ${errorMessage(error)}`)
        process.exitCode = 1
      }
    })

  program
    .command("getuserliked")
    .description("Get liked videos from a TikTok user (requires cookie)")
    .argument("<username>", "TikTok username")
    .option("-l, --limit <number>", "Limit of liked posts", "5")
    .option("-c, --cookie <cookie>", "TikTok session cookie")
    .option("--proxy <proxy>", "Proxy URL (http/https/socks)")
    .action(async (username: string, options: { limit: string; cookie?: string; proxy?: string }) => {
      try {
        const postLimit = Number(options.limit)
        if (!Number.isSafeInteger(postLimit) || postLimit <= 0) {
          throw new Error("--limit must be a positive integer")
        }

        const cookie = options.cookie ?? getRequestCookie()
        if (!cookie) throw new Error(ERROR_MESSAGES.COOKIE_REQUIRED)

        const { status, result, message } = await Tiktok.GetUserLiked(username, {
          cookie,
          postLimit,
          proxy: options.proxy
        })
        if (status !== "success" || !result) {
          throw new Error(message ?? "Failed to fetch liked videos")
        }

        for (const [index, post] of result.entries()) {
          Logger.info(`---- LIKED POST ${index + 1} ----`)
          Logger.result(`Post ID: ${post.id}`, chalk.green)
          Logger.result(`Description: ${post.desc}`, chalk.yellow)
          Logger.info("---- STATISTICS ----")
          Logger.result(`Likes: ${post.stats.diggCount ?? "N/A"}`, chalk.yellow)
          Logger.result(`Favorites: ${post.stats.collectCount ?? "N/A"}`, chalk.yellow)
          Logger.result(`Views: ${post.stats.playCount ?? "N/A"}`, chalk.yellow)
          Logger.result(`Shares: ${post.stats.shareCount ?? "N/A"}`, chalk.yellow)
          Logger.result(`Comments: ${post.stats.commentCount ?? "N/A"}`, chalk.yellow)
        }
        Logger.info(`Total liked posts: ${result.length}`)
      } catch (error) {
        Logger.error(`Error: ${errorMessage(error)}`)
        process.exitCode = 1
      }
    })

  // Get User Reposts Command

  program
    .command("getuserreposts")
    .description("Get reposts from a TikTok user")
    .argument("<username>", "TikTok username")
    .option("-l, --limit <number>", "Limit of reposts", "5")
    .option("-c, --cookie <cookie>", "TikTok session cookie")
    .option("--proxy <proxy>", "Proxy URL (http/https/socks)")
    .action(async (username, options) => {
      try {
        const postLimit = parseInt(options.limit)
        const results = await Tiktok.GetUserReposts(username, {
          postLimit: postLimit,
          cookie: options.cookie ?? getRequestCookie(),
          proxy: options.proxy
        })
        if (results.status === "success" && results.result) {
          const data = results.result
          for (const [index, repost] of data.entries()) {
            Logger.info(`---- REPOST ${index + 1} ----`)
            Logger.result(`Video ID: ${repost.id}`, chalk.green)
            Logger.result(`Description: ${repost.desc}`, chalk.yellow)
            Logger.info(`---- STATISTICS ----`)
            Logger.result(`Shares: ${repost.stats.shareCount}`, chalk.yellow)
            if (repost.stats.likeCount) {
              Logger.result(`Likes: ${repost.stats.likeCount}`, chalk.yellow)
            }
            if (repost.stats.collectCount) {
              Logger.result(
                `Favorites: ${repost.stats.collectCount}`,
                chalk.yellow
              )
            }
            if (repost.stats.playCount) {
              Logger.result(`Views: ${repost.stats.playCount}`, chalk.yellow)
            }
            if (repost.stats.commentCount) {
              Logger.result(
                `Comments: ${repost.stats.commentCount}`,
                chalk.yellow
              )
            }
          }
          Logger.info(`Total reposts: ${data.length}`)
        } else {
          Logger.error(`Error: ${results.message}`)
          process.exitCode = 1
        }
      } catch (error) {
        Logger.error(`Error: ${errorMessage(error)}`)
        process.exitCode = 1
      }
    })

  // Stalk Command

  program
    .command("stalk")
    .description("Stalk a TikTok user")
    .argument("<username>", "TikTok username")
    .option("--proxy <proxy>", "Proxy URL (http/https/socks)")
    .action(async (username, options) => {
      try {
        const results = await Tiktok.StalkUser(username, {
          proxy: options.proxy
        })
        if (results.status === "success" && results.result) {
          const data = results.result
          Logger.info("---- TIKTOK STALKER ----")
          Logger.result(`Username:${data.user.username}`, chalk.green)
          Logger.result(`Nickname:${data.user.nickname}`, chalk.green)
          Logger.result(`Bio:${data.user.signature}`, chalk.green)
          Logger.result(
            `Verified:${data.user.verified ? "Yes" : "No"}`,
            chalk.green
          )
          Logger.result(
            `Commerce User:${data.user.commerceUser ? "Yes" : "No"}`,
            chalk.green
          )
          Logger.result(
            `Private Account:${data.user.privateAccount ? "Yes" : "No"}`,
            chalk.green
          )
          Logger.result(`Region:${data.user.region}`, chalk.green)
          Logger.info("---- STATISTICS ----")
          Logger.result(`Followers:${data.stats.followerCount}`, chalk.yellow)
          Logger.result(`Following:${data.stats.followingCount}`, chalk.yellow)
          Logger.result(`Hearts:${data.stats.heartCount}`, chalk.yellow)
          Logger.result(`Videos:${data.stats.videoCount}`, chalk.yellow)
          Logger.result(`Likes:${data.stats.likeCount}`, chalk.yellow)
          Logger.result(`Friends:${data.stats.friendCount}`, chalk.yellow)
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
