import assert from "node:assert/strict"
import { test } from "node:test"
import Tiktok from "../../src"

test("the package entry exposes the complete TikTok API", () => {
  assert.deepEqual(Object.keys(Tiktok), [
    "Downloader", "Search", "StalkUser", "GetVideoComments", "GetUserPosts",
    "GetUserLiked", "GetUserReposts", "Collection", "Playlist", "Trending",
    "GetVideosByMusicId", "GetMusicDetail", "TrendingCreators"
  ])
})
