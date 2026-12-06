import { errorMessage } from "../../tiktok/shared/errors"
import type { Command } from "commander"
import Tiktok from "../../tiktok"
import { Logger } from "../logger"
import { getDefaultDownloadPath, handleMediaDownload, downloadMusicFromDetail } from "../media/files"
import { extractMusicId } from "../../tiktok/shared/urls"
import { TIKTOK_ORIGIN } from "../../tiktok/shared/endpoints"

const TIKTOK_URL_REGEX = {
  list: /^https:\/\/(?:www|m)\.tiktok\.com\/@[\w.-]+\/(playlist|collection)\//,
  video: /https:\/\/(?:www|m)\.tiktok\.com\/@[\w.-]+\/video\/(\d+)/,
  photo: /https:\/\/(?:www|m)\.tiktok\.com\/@[\w.-]+\/photo\/(\d+)/,
  shortLink: /https:\/\/(vm|vt|lite)\.tiktok\.com\/[\w\d]+\/?/
}

export const registerDownloadCommands = (program: Command, getRequestCookie: () => string | undefined): void => {
  program
    .command("download")
    .description("Download TikTok Video / Slide / Music / Playlist / Collection")
    .argument(
      "<urls...>",
      "TikTok URLs (Video / Slide / Music / Playlist / Collection)"
    )
    .option("-o, --output <path>", "Output directory path")
    .option("-v, --version <version>", "Downloader version (v1/v2/v3)", "v1")
    .option("-p, --proxy <proxy>", "Proxy URL (http/https/socks)")
    .option(
      "-c, --count <number>",
      "Number of items to fetch for playlist/collection (default: 20)",
      (val) => parseInt(val),
      20
    )
    .action(async (urls: string[], options) => {
      const outputPath = options.output || getDefaultDownloadPath()
      const version = options.version.toLowerCase()
      const count = options.count || 20
      const proxy: string | undefined = options.proxy

      for (const url of urls) {
        try {
          if (version !== "v1" && version !== "v2" && version !== "v3") {
            throw new Error("Invalid version. Use v1, v2 or v3")
          }

          const listType = url.match(TIKTOK_URL_REGEX.list)?.[1]
          if (listType === "playlist" || listType === "collection") {
            Logger.info(`Fetching ${listType} items from: ${url}`)
            const fetchList = listType === "playlist" ? Tiktok.Playlist : Tiktok.Collection
            const response = await fetchList(url, { page: 1, count, proxy })
            if (response.status !== "success" || !response.result) {
              throw new Error(response.message)
            }

            const { itemList } = response.result
            Logger.info(`Found ${itemList.length} items in ${listType}. Starting download...`)
            for (const [index, item] of itemList.entries()) {
              Logger.info(`Downloading [${index + 1}/${itemList.length}]: ${item.id}`)
              const videoUrl = `${TIKTOK_ORIGIN}/@${item.author?.uniqueId || "unknown"}/video/${item.id}`
              try {
                await downloadVideo(videoUrl, outputPath, version, proxy)
                Logger.success(`Downloaded: ${videoUrl}`)
              } catch (error) {
                Logger.error(`Failed to download ${videoUrl}: ${errorMessage(error)}`)
              }
            }
            Logger.info("All downloads finished.")
          } else if (
            TIKTOK_URL_REGEX.video.test(url) ||
            TIKTOK_URL_REGEX.shortLink.test(url) ||
            TIKTOK_URL_REGEX.photo.test(url)
          ) {
            Logger.info("Fetching media information...")
            await downloadVideo(url, outputPath, version, proxy)
          } else {
            Logger.error("URL tidak valid atau tidak dikenali: " + url)
          }
        } catch (error) {
          Logger.error(`Error: ${errorMessage(error)}`)
        }
      }
    })

  program
    .command("downloadmusic")
    .description(
      "Download music/audio from TikTok by music ID or URL (requires cookie)"
    )
    .argument(
      "<musicIdOrUrl>",
      "Music ID or TikTok music URL (e.g. 7562597337407785760 or https://www.tiktok.com/music/QKThr-6771810675950880769)"
    )
    .option("-o, --output <path>", "Output directory path")
    .option("--proxy <proxy>", "Proxy URL (http/https/socks)")
    .action(async (musicIdOrUrl, options) => {
      try {
        const cookie = getRequestCookie()
        if (!cookie) {
          Logger.error(
            "Cookie is required for downloading music. Set cookie using: tiktokdl cookie set <value>"
          )
          Logger.info(
            "\n💡 How to get cookie: Open TikTok in your browser, login, open DevTools (F12), go to Application/Storage > Cookies, and copy the cookie value"
          )
          return
        }

        const outputPath = options.output || getDefaultDownloadPath()

        // Extract music ID from URL if URL is provided
        const musicId = extractMusicId(musicIdOrUrl)

        if (!musicId) {
          Logger.error(
            "Invalid input. Please provide either a music ID (numbers only) or a valid TikTok music URL"
          )
          Logger.info(
            "Example URL: https://www.tiktok.com/music/QKThr-6771810675950880769"
          )
          Logger.info("Example ID: 7562597337407785760")
          return
        }

        Logger.info(`Starting music download for music ID: ${musicId}`)
        Logger.info(`Output directory: ${outputPath}`)

        await downloadMusicFromDetail(
          musicIdOrUrl,
          cookie,
          outputPath,
          options.proxy
        )

        Logger.success("\n✅ Music download completed!")
        Logger.info(
          "\n💡 Tip: Use 'tiktokdl getmusicdetail' to view detailed information about this music"
        )
      } catch (error) {
        Logger.error(`Error: ${errorMessage(error)}`)
        Logger.info(
          "\nPossible issues:\n- Invalid or expired cookie\n- Invalid music ID\n- Network/connection problem\n- Music might be region-restricted"
        )
      }
    })
}


const downloadVideo = async (url: string, outputPath: string, version: "v1" | "v2" | "v3", proxy?: string) => {
  const data = await Tiktok.Downloader(url, { version, proxy })
  await handleMediaDownload(data, outputPath, version)
}
