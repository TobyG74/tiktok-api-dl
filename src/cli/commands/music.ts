import { errorMessage } from "../../tiktok/shared/errors"
import type { Command } from "commander"
import Tiktok from "../../tiktok"
import { Logger } from "../logger"
import chalk from "chalk"
import { TIKTOK_ORIGIN } from "../../tiktok/shared/endpoints"

export const registerMusicCommands = (program: Command, getRequestCookie: () => string | undefined): void => {
  program
    .command("getmusicvideos")
    .description("Get videos by music ID or URL")
    .argument(
      "<musicIdOrUrl>",
      "Music ID or URL (e.g., 6771810675950880769 or https://www.tiktok.com/music/QKThr-6771810675950880769)"
    )
    .option("-p, --page <number>", "Page number", "1")
    .option("-c, --count <number>", "Number of videos per page", "30")
    .option("--proxy <proxy>", "Proxy URL (http/https/socks)")
    .option("-r, --raw", "Show raw response", false)
    .action(async (musicIdOrUrl, options) => {
      try {
        const page = parseInt(options.page)
        const count = parseInt(options.count)

        Logger.info(
          `Fetching videos for music: ${musicIdOrUrl} (page ${page}, ${count} per page)...`
        )

        const results = await Tiktok.GetVideosByMusicId(musicIdOrUrl, {
          page,
          count,
          proxy: options.proxy
        })

        if (results.status === "success" && results.result) {
          if (options.raw) {
            console.log(JSON.stringify(results.result, null, 2))
            return
          }

          const { music, videos, totalVideos } = results.result

          if (music) {
            Logger.info("\n---- MUSIC INFO ----")
            Logger.result(`Music ID: ${music.id}`, chalk.green)
            Logger.result(`Title: ${music.title}`, chalk.green)
            Logger.result(`Author: ${music.authorName}`, chalk.green)
            Logger.result(
              `Duration: ${music.duration || "N/A"} seconds`,
              chalk.yellow
            )
            Logger.result(
              `Original: ${music.original ? "Yes" : "No"}`,
              chalk.yellow
            )
          }

          if (videos && videos.length > 0) {
            Logger.info(`\nFound ${videos.length} videos`)
            if (totalVideos) {
              Logger.info(`Total videos using this music: ${totalVideos}`)
            }

            videos.slice(0, 10).forEach((video, index) => {
              Logger.info(`\n---- VIDEO ${index + 1} ----`)
              Logger.result(`Video ID: ${video.id}`, chalk.green)
              Logger.result(`Description: ${video.desc || "N/A"}`, chalk.yellow)
              Logger.result(
                `Author: ${video.author?.nickname || "Unknown"}`,
                chalk.yellow
              )
              Logger.result(
                `Username: @${video.author?.uniqueId || "unknown"}`,
                chalk.yellow
              )

              if (video.stats) {
                Logger.info("---- STATISTICS ----")
                Logger.result(
                  `Likes: ${video.stats.diggCount?.toLocaleString() || 0}`,
                  chalk.yellow
                )
                Logger.result(
                  `Comments: ${video.stats.commentCount?.toLocaleString() || 0}`,
                  chalk.yellow
                )
                Logger.result(
                  `Shares: ${video.stats.shareCount?.toLocaleString() || 0}`,
                  chalk.yellow
                )
                Logger.result(
                  `Plays: ${video.stats.playCount?.toLocaleString() || 0}`,
                  chalk.yellow
                )
              }

              const videoUrl = `${TIKTOK_ORIGIN}/@${
                video.author?.uniqueId || "unknown"
              }/video/${video.id}`
              Logger.result(`Video URL: ${videoUrl}`, chalk.blue)
            })

            if (videos.length > 10) {
              Logger.info(`\n... and ${videos.length - 10} more videos`)
            }
          } else {
            Logger.warning("No videos found for this music")
          }
        } else {
          Logger.error(`Error: ${results.message}`)
        }
      } catch (error) {
        Logger.error(`Error: ${errorMessage(error)}`)
      }
    })

  program
    .command("getmusicdetail")
    .description(
      "Get detailed information about a music/audio track by music ID or URL"
    )
    .argument(
      "<musicIdOrUrl>",
      "Music ID or URL (e.g., 6771810675950880769 or https://www.tiktok.com/music/QKThr-6771810675950880769)"
    )
    .option("--proxy <proxy>", "Proxy URL (http/https/socks)")
    .option("-r, --raw", "Show raw response", false)
    .action(async (musicIdOrUrl, options) => {
      try {
        const cookie = getRequestCookie()

        Logger.info(`Fetching music detail for: ${musicIdOrUrl}...`)

        const results = await Tiktok.GetMusicDetail(musicIdOrUrl, {
          cookie,
          proxy: options.proxy
        })

        if (results.status === "success" && results.result) {
          if (options.raw) {
            console.log(JSON.stringify(results.result, null, 2))
            return
          }

          const { musicInfo, shareMeta } = results.result

          Logger.info("\n==== MUSIC INFORMATION ====")
          Logger.result(`Music ID: ${musicInfo.music.id}`, chalk.green)
          Logger.result(`Title: ${musicInfo.music.title}`, chalk.green)
          Logger.result(`Author: ${musicInfo.music.authorName}`, chalk.green)
          Logger.result(
            `Duration: ${musicInfo.music.duration} seconds`,
            chalk.yellow
          )
          Logger.result(
            `Original: ${musicInfo.music.original ? "Yes" : "No"}`,
            chalk.yellow
          )
          Logger.result(
            `Copyrighted: ${musicInfo.music.isCopyrighted ? "Yes" : "No"}`,
            chalk.yellow
          )
          Logger.result(
            `Private: ${musicInfo.music.private ? "Yes" : "No"}`,
            chalk.yellow
          )

          const author = musicInfo.artist || musicInfo.author
          if (author) {
            Logger.info("\n==== AUTHOR INFORMATION ====")
            Logger.result(`Author ID: ${author.id}`, chalk.green)
            Logger.result(`Nickname: ${author.nickname}`, chalk.green)
            Logger.result(`Username: @${author.uniqueId}`, chalk.green)
            Logger.result(`Signature: ${author.signature || "N/A"}`, chalk.yellow)
            Logger.result(`Verified: ${author.ftc ? "Yes" : "No"}`, chalk.yellow)
            Logger.result(`Private Account: ${author.privateAccount ? "Yes" : "No"}`, chalk.yellow)
          }

          Logger.info("\n==== STATISTICS ====")
          Logger.result(
            `Videos using this music: ${musicInfo.stats.videoCount.toLocaleString()}`,
            chalk.cyan
          )

          Logger.info("\n==== URLs ====")
          Logger.result(`Play URL: ${musicInfo.music.playUrl}`, chalk.blue)
          Logger.result(
            `Cover Thumbnail: ${musicInfo.music.coverThumb}`,
            chalk.blue
          )
          Logger.result(
            `Cover Medium: ${musicInfo.music.coverMedium}`,
            chalk.blue
          )
          Logger.result(`Cover Large: ${musicInfo.music.coverLarge}`, chalk.blue)

          if (shareMeta) {
            Logger.info("\n==== SHARE META ====")
            Logger.result(`Title: ${shareMeta.title}`, chalk.magenta)
            Logger.result(`Description: ${shareMeta.desc}`, chalk.magenta)
          }

          Logger.info(
            "\n✨ Tip: Use the music ID with 'getmusicvideos' command to see videos using this music"
          )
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
