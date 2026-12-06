import assert from "node:assert/strict"
import { test } from "node:test"
import Tiktok from "../../src"

const cookie = process.env.TIKTOK_COOKIE
const proxy = process.env.TIKTOK_PROXY
const username = process.env.TIKTOK_TEST_USERNAME ?? "tobz2k19"
const keyword = process.env.TIKTOK_TEST_KEYWORD ?? "call of duty"
const music = process.env.TIKTOK_TEST_MUSIC ?? "6771810675950880769"
const playlist = process.env.TIKTOK_TEST_PLAYLIST ?? "7511644672511626004"
const collection = process.env.TIKTOK_TEST_COLLECTION ?? "7507916135931218695"
const videoUrl = process.env.TIKTOK_TEST_VIDEO_URL
const cookieRequired = "Set TIKTOK_COOKIE for account-dependent requests"
const videoUrlRequired = "Set TIKTOK_TEST_VIDEO_URL for video requests"

type LiveEndpointResult = { status: "success" | "error"; message?: string; result?: unknown }

const testLiveEndpoint = (name: string, request: () => Promise<LiveEndpointResult>) => {
  test(name, { timeout: 45000 }, async () => {
    const response = await request()
    assert.equal(response.status, "success", response.message)
    assert.ok(response.result, "TikTok returned no result")
    if (Array.isArray(response.result)) {
      assert.ok(response.result.length, "TikTok returned an empty list")
    }
  })
}

const testLiveEndpointWithInput = (
  name: string,
  input: string | undefined,
  request: (input: string) => Promise<LiveEndpointResult>,
  skipReason: string
) => {
  if (input) {
    testLiveEndpoint(name, () => request(input))
  } else {
    test(name, { skip: skipReason })
  }
}

testLiveEndpoint("live GetMusicDetail", () => Tiktok.GetMusicDetail(music, { cookie, proxy }))
testLiveEndpoint("live GetVideosByMusicId", () => Tiktok.GetVideosByMusicId(music, { count: 5, proxy }))
testLiveEndpoint("live Collection", () => Tiktok.Collection(collection, { count: 5, proxy }))
testLiveEndpoint("live Playlist", () => Tiktok.Playlist(playlist, { count: 5, proxy }))
testLiveEndpoint("live StalkUser", () => Tiktok.StalkUser(username, { cookie, proxy }))
testLiveEndpoint("live Trending", () => Tiktok.Trending({ proxy }))
testLiveEndpoint("live TrendingCreators", () => Tiktok.TrendingCreators({ proxy }))

for (const type of ["user", "video", "live"] as const) {
  testLiveEndpointWithInput(`live Search (${type})`, cookie,
    (sessionCookie) => Tiktok.Search(keyword, { type, cookie: sessionCookie, proxy }),
    cookieRequired)
}

testLiveEndpointWithInput("live GetUserPosts", cookie,
  (sessionCookie) => Tiktok.GetUserPosts(username, { cookie: sessionCookie, proxy, postLimit: 1 }),
  cookieRequired)
testLiveEndpointWithInput("live GetUserLiked", cookie,
  (sessionCookie) => Tiktok.GetUserLiked(username, { cookie: sessionCookie, proxy, postLimit: 1 }),
  cookieRequired)
testLiveEndpointWithInput("live GetUserReposts", cookie,
  (sessionCookie) => Tiktok.GetUserReposts(username, { cookie: sessionCookie, proxy, postLimit: 1 }),
  cookieRequired)
testLiveEndpointWithInput("live GetVideoComments", videoUrl,
  (url) => Tiktok.GetVideoComments(url, { commentLimit: 1, proxy }),
  videoUrlRequired)

for (const version of ["v1", "v2", "v3"] as const) {
  testLiveEndpointWithInput(`live Downloader (${version})`, videoUrl,
    (url) => Tiktok.Downloader(url, { version, proxy }),
    videoUrlRequired)
}
