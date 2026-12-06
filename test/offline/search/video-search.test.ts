import assert from "node:assert/strict"
import { test } from "node:test"
import Tiktok from "../../../src"
import { mockTikTokBrowser } from "../../support/tiktok-browser-mock"
import { fixtureCookie, fixtureKeyword, createPostFixture } from "../../support/tiktok-fixtures"

test("Search (video) reuses the search ID on the next page", async (t) => {
  const path = "/api/search/item/full/"
  mockTikTokBrowser(t, [
    { path, query: { keyword: fixtureKeyword }, data: { cursor: 12, has_more: 1, log_pb: { impr_id: "search-fixture" } } },
    { path, query: { keyword: fixtureKeyword, offset: "12", search_id: "search-fixture" }, data: { data: [{ item: createPostFixture("2") }] } }
  ])
  const result = await Tiktok.Search(fixtureKeyword, { type: "video", cookie: fixtureCookie, page: 2 })
  assert.equal(result.status, "success", result.message)
  assert.ok(result.result?.length)
  const video = result.result[0]
  assert.equal(video.type, "video")
  assert.ok(video.id)
  assert.equal(video.stats.likeCount, 4)
})

test("Search (video) reports an empty upstream body", async (t) => {
  mockTikTokBrowser(t, [{ path: "/api/search/item/full/", query: { keyword: fixtureKeyword }, body: "" }])
  const result = await Tiktok.Search(fixtureKeyword, { type: "video", cookie: fixtureCookie })
  assert.equal(result.status, "error")
  assert.match(result.message ?? "", /empty response/)
})

test("Search (video) stops pagination when TikTok returns no search ID", async (t) => {
  mockTikTokBrowser(t, [{
    path: "/api/search/item/full/",
    query: { keyword: fixtureKeyword },
    data: { cursor: 12, has_more: 1 }
  }])
  const result = await Tiktok.Search(fixtureKeyword, { type: "video", cookie: fixtureCookie, page: 2 })
  assert.equal(result.status, "error")
  assert.equal(result.message, "No videos found!")
})
