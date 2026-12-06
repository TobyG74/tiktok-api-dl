import assert from "node:assert/strict"
import { test } from "node:test"
import Tiktok from "../../../src"
import { mockTikTokBrowser } from "../../support/tiktok-browser-mock"
import { fixtureCookie, createPostFixture, fixtureUsername } from "../../support/tiktok-fixtures"

test("GetUserPosts reuses one session and stops at the requested limit", async (t) => {
  const path = "/api/post/item_list/"
  const fixture = mockTikTokBrowser(t, [
    { path, query: { secUid: "example-secuid", cursor: "0" }, data: { hasMore: true, cursor: "1700000000000", itemList: [createPostFixture("1")] } },
    { path, query: { cursor: "1700000000000" }, data: { hasMore: true, cursor: "2", itemList: [createPostFixture("1"), createPostFixture("2"), createPostFixture("3")] } }
  ])
  const result = await Tiktok.GetUserPosts(fixtureUsername, { cookie: fixtureCookie, postLimit: 2 })
  assert.equal(result.status, "success", result.message)
  assert.ok(result.result?.length && result.result.length <= 2)
  assert.deepEqual(result.result.map((item) => item.id), ["1", "2"])
  assert.equal(result.result[0].stats.likeCount, 4)
  assert.equal(fixture.browserMock.mock.callCount(), 1)
})

test("GetUserPosts stops on a repeated cursor", async (t) => {
  const path = "/api/post/item_list/"
  const { requestedUrls } = mockTikTokBrowser(t, [{ path, data: { hasMore: true, cursor: "0", itemList: [createPostFixture("1")] } }])
  const result = await Tiktok.GetUserPosts(fixtureUsername)
  assert.equal(result.status, "success", result.message)
  assert.equal(result.totalPosts, 1)
  assert.equal(requestedUrls.length, 1)
})
