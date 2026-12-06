import assert from "node:assert/strict"
import { test } from "node:test"
import Tiktok from "../../../src"
import { mockTikTokBrowser } from "../../support/tiktok-browser-mock"
import { fixtureCookie, createPostFixture, fixtureUsername } from "../../support/tiktok-fixtures"

test("GetUserLiked handles images and a stable post limit", async (t) => {
  const path = "/api/favorite/item_list/"
  mockTikTokBrowser(t, [{
    path, query: { secUid: "example-secuid", cursor: "0" },
    data: { hasMore: true, cursor: "1", itemList: [
      { ...createPostFixture("1"), imagePost: { images: [{ imageURL: { urlList: ["https://example.test/image"] } }] } },
      createPostFixture("2")
    ] }
  }])
  const result = await Tiktok.GetUserLiked(fixtureUsername, { cookie: fixtureCookie, postLimit: 1 })
  assert.equal(result.status, "success", result.message)
  assert.equal(result.totalPosts, 1)
  assert.deepEqual(result.result?.[0].imagePost?.[0].images, ["https://example.test/image"])
})

test("GetUserLiked stops when TikTok withholds the list", async (t) => {
  const { requestedUrls } = mockTikTokBrowser(t, [{
    path: "/api/favorite/item_list/", data: { hasMore: true, cursor: "1" }
  }])
  const result = await Tiktok.GetUserLiked(fixtureUsername, { cookie: fixtureCookie })
  assert.equal(result.status, "error")
  assert.match(result.message ?? "", /No liked videos found/)
  assert.equal(requestedUrls.length, 1)
})

test("GetUserLiked requires a valid cookie header", async () => {
  const result = await Tiktok.GetUserLiked(fixtureUsername, { cookie: "invalid-cookie" })
  assert.equal(result.status, "error")
  assert.match(result.message ?? "", /Cookie is required/)
})
