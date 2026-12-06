import { fetchTikTokApi, type QueryParams } from "../session/api"
import { WEB_ENDPOINTS } from "../shared/endpoints"
import { ERROR_MESSAGES } from "../shared/errors"
import { extractCollectionId, extractPlaylistId } from "../shared/urls"
import type { CollectionItem, TiktokCollectionResponse } from "./collectionTypes"
import type { PlaylistItem, TiktokPlaylistResponse } from "./playlistTypes"
import type { ListOptions, ListPage, ListResponse } from "./types"

const readItems = async <Item>(
  endpoint: string,
  params: QueryParams,
  { page = 1, count = 5, proxy }: ListOptions = {}
): Promise<ListResponse<Item>> => {
  try {
    const cursor = Math.max(0, page - 1) * count
    const { hasMore, itemList, extra } = await fetchTikTokApi<ListPage<Item>>(
      endpoint,
      { ...params, count, cursor },
      proxy
    )
    return { status: "success", result: { hasMore, itemList: itemList || [], extra } }
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : ERROR_MESSAGES.NETWORK_ERROR
    }
  }
}

export const Collection = async (
  collectionIdOrUrl: string,
  options?: ListOptions
): Promise<TiktokCollectionResponse> => {
  const collectionId = extractCollectionId(collectionIdOrUrl)
  if (!collectionId) return { status: "error", message: "Invalid collection ID or URL format" }
  return readItems<CollectionItem>(
    WEB_ENDPOINTS.collection,
    { collectionId, sourceType: 113 },
    options
  )
}

export const Playlist = async (
  playlistIdOrUrl: string,
  { count = 5, ...options }: ListOptions = {}
): Promise<TiktokPlaylistResponse> => {
  const mixId = extractPlaylistId(playlistIdOrUrl)
  if (!mixId) return { status: "error", message: "Invalid playlist ID or URL format" }
  return readItems<PlaylistItem>(
    WEB_ENDPOINTS.playlist,
    { mixId },
    { ...options, count: Math.min(Math.max(1, count), 20) }
  )
}
