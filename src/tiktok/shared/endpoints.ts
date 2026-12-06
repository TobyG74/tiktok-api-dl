export const TIKTOK_ORIGIN = "https://www.tiktok.com"

export const WEB_ENDPOINTS = {
  searchUsers: `${TIKTOK_ORIGIN}/api/search/user/full/`,
  searchVideos: `${TIKTOK_ORIGIN}/api/search/item/full/`,
  searchLive: `${TIKTOK_ORIGIN}/api/search/live/full/`,
  posts: `${TIKTOK_ORIGIN}/api/post/item_list/`,
  reposts: `${TIKTOK_ORIGIN}/api/repost/item_list/`,
  liked: `${TIKTOK_ORIGIN}/api/favorite/item_list/`,
  comments: `${TIKTOK_ORIGIN}/api/comment/list/`,
  collection: `${TIKTOK_ORIGIN}/api/collection/item_list/`,
  playlist: `${TIKTOK_ORIGIN}/api/mix/item_list/`,
  musicVideos: `${TIKTOK_ORIGIN}/api/music/item_list/`,
  musicDetail: `${TIKTOK_ORIGIN}/api/music/detail/`,
  trending: `${TIKTOK_ORIGIN}/node/share/discover`
} as const
