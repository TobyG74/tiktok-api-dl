import { WEB_ENDPOINTS } from "../shared/endpoints"
import { openTikTokApi, type QueryParams } from "../session/api"
import { withTikTokPage, type BrowserOptions } from "../session/browser"
import { readProfile } from "./profile"

const feeds = {
  posts: { endpoint: WEB_ENDPOINTS.posts, count: 30 },
  reposts: { endpoint: WEB_ENDPOINTS.reposts, count: 16 },
  liked: { endpoint: WEB_ENDPOINTS.liked, count: 30 }
}

type FeedItem = {
  id: string
  createTime?: number | string
}

type FeedPage = {
  itemList?: FeedItem[]
  hasMore?: boolean | number
  cursor?: string | number
}

export const getUserFeed = <T>(
  feed: keyof typeof feeds,
  username: string,
  options: BrowserOptions & { postLimit?: number },
  map: (item: FeedItem) => T | undefined
): Promise<T[]> =>
  withTikTokPage(async (page) => {
    const { user } = await readProfile(page, username)
    const request = await openTikTokApi(page)
    const { endpoint, count } = feeds[feed]
    const params: QueryParams = feed === "liked"
      ? { id: user.uid, secUid: user.secUid, coverFormat: 2 }
      : { secUid: user.secUid, coverFormat: 2, needPinnedItemIds: "true", post_item_list_request_type: 0 }
    const items: T[] = []
    const seenIds = new Set<string>()
    const seenCursors = new Set<string>()
    const limit = options.postLimit && options.postLimit > 0 ? Math.floor(options.postLimit) : Infinity
    let cursor = "0"

    while (!seenCursors.has(cursor) && items.length < limit) {
      seenCursors.add(cursor)
      const result = await request<FeedPage>(endpoint, { ...params, cursor, count })
      if (!Array.isArray(result.itemList) || !result.itemList.length) break

      for (const item of result.itemList) {
        if (!item?.id || seenIds.has(item.id)) continue
        const value = map(item)
        if (value === undefined) continue
        items.push(value)
        seenIds.add(item.id)
        if (items.length >= limit) break
      }

      if (!result.hasMore || result.cursor == null) break
      cursor = String(result.cursor)
    }

    return items
  }, options)
