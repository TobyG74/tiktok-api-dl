import assert from "node:assert/strict"
import { test } from "node:test"
import Tiktok from "../../../src"
import { interceptHttpRequests } from "../../support/http-mock"
import { TIKTOK_ORIGIN, fixtureVideoId, fixtureVideoUrl } from "../../support/tiktok-fixtures"

test("Downloader v1 (TikTok feed) maps the TikTok feed to a video result", async (t) => {
  const playUrl = "https://example.test/video"
  const http = interceptHttpRequests(t)
  http.get(TIKTOK_ORIGIN).intercept({ path: new URL(fixtureVideoUrl).pathname }).reply(200)
  http.get("https://api16-normal-useast5.tiktokv.us").intercept({
    method: "OPTIONS",
    path: (path) => {
      const url = new URL(path, TIKTOK_ORIGIN)
      return url.pathname === "/aweme/v1/feed/" && url.searchParams.get("aweme_id") === fixtureVideoId
    }
  }).reply(200, {
    status_code: 0,
    aweme_list: [{
      aweme_id: fixtureVideoId, desc: "Fixture video", text_extra: [{ hashtag_name: "fixture" }],
      statistics: { digg_count: 7 }, author: { uid: "42", unique_id: "fixture" },
      music: { id: "81" }, video: { play_addr: { url_list: [playUrl] } }
    }]
  })

  const result = await Tiktok.Downloader(fixtureVideoUrl, { version: "v1" })
  assert.equal(result.status, "success", result.message)
  assert.equal(result.result?.type, "video")
  assert.equal(result.result?.id, fixtureVideoId)
  assert.deepEqual(result.result?.video?.playAddr, [playUrl])
  assert.deepEqual(result.result?.hashtag, ["fixture"])
  assert.equal(result.result?.statistics?.likeCount, 7)
})
