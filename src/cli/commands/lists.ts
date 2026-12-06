import { errorMessage } from "../../tiktok/shared/errors"
import chalk from "chalk"
import type { Command } from "commander"
import Tiktok from "../../tiktok"
import type { CollectionItem } from "../../tiktok/lists/collectionTypes"
import type { PlaylistItem } from "../../tiktok/lists/playlistTypes"
import { TIKTOK_ORIGIN } from "../../tiktok/shared/endpoints"
import { Logger } from "../logger"

type ListKind = "collection" | "playlist"

export const registerListCommands = (program: Command): void => {
  registerListCommand(program, "collection")
  registerListCommand(program, "playlist")
}

const registerListCommand = (program: Command, kind: ListKind) => {
  const isPlaylist = kind === "playlist"
  const command = program
    .command(kind)
    .description(`Get videos from a TikTok ${kind}`)
    .argument(`<${kind}IdOrUrl>`, `TikTok ${kind} ID or URL`)
    .option("-p, --page <number>", "Page number", "1")
    .option("--proxy <proxy>", "Proxy URL (http/https/socks)")
    .option(
      isPlaylist ? "-c, --count <number>" : "-n, --count <number>",
      isPlaylist ? "Number of items to fetch (max: 20)" : "Number of items to fetch",
      (value) => parseInt(value),
      5
    )
  if (isPlaylist) command.option("-r, --raw", "Show raw response", false)

  command.action(async (idOrUrl, options) => {
    try {
      const page = Number(options.page)
      Logger.info(`Fetching page ${options.page} with ${options.count} items per page from ${kind}...`)
      const fetchList = isPlaylist ? Tiktok.Playlist : Tiktok.Collection
      const { status, result, message } = await fetchList(idOrUrl, {
        page, count: options.count, proxy: options.proxy
      })
      if (status !== "success" || !result) {
        Logger.error(`Error: ${message}`)
        return
      }
      if (options.raw) {
        console.log(JSON.stringify(result, null, 2))
        return
      }

      const { itemList, hasMore } = result
      const noun = isPlaylist ? "items" : "videos"
      Logger.info(`Found ${itemList.length} ${noun} in ${kind}`)
      Logger.info(`Has more ${noun}: ${hasMore}`)
      for (const [index, item] of itemList.entries()) {
        showListItem(item, index, kind)
      }
      if (hasMore) {
        Logger.info("\nTo fetch more videos, use:")
        Logger.info(`tiktokdl ${kind} ${idOrUrl} -p ${parseInt(options.page) + 1}`)
      }
    } catch (error) {
      Logger.error(`Error: ${errorMessage(error)}`)
    }
  })
}

const showListItem = (item: CollectionItem | PlaylistItem, index: number, kind: ListKind) => {
  const label = kind === "playlist" ? "Item" : "Video"
  Logger.info(`---- ${label.toUpperCase()} ${index + 1} ----`)
  Logger.result(`${label} ID: ${item.id}`, chalk.green)
  Logger.result(`Description: ${item.desc}`, chalk.yellow)
  Logger.result(`Author: ${item.author?.nickname || "Unknown"}`, chalk.yellow)
  Logger.result(`Created: ${new Date(item.createTime * 1000).toLocaleString()}`, chalk.yellow)

  const stats = "statistics" in item ? item.statistics : item.stats
  if (stats) {
    Logger.info("---- STATISTICS ----")
    if ("likeCount" in stats) Logger.result(`Likes: ${stats.likeCount || 0}`, chalk.yellow)
    Logger.result(`Comments: ${stats.commentCount || 0}`, chalk.yellow)
    Logger.result(`Shares: ${stats.shareCount || 0}`, chalk.yellow)
    Logger.result(`Plays: ${stats.playCount || 0}`, chalk.yellow)
  }

  if (item.video) {
    Logger.info("---- VIDEO URLs ----")
    const path = kind === "playlist" && "imagePost" in item && item.imagePost ? "photo" : "video"
    const url = `${TIKTOK_ORIGIN}/@${item.author?.uniqueId || "unknown"}/${path}/${item.id}`
    Logger.result(`Video URL: ${url}`, chalk.blue)
  }
  if (kind === "collection" && item.textExtra?.length) {
    Logger.info("---- HASHTAGS ----")
    for (const tag of item.textExtra) {
      if (tag.hashtagName) Logger.result(`#${tag.hashtagName}`, chalk.cyan)
    }
  }
}
