import assert from "node:assert/strict"
import { test } from "node:test"
import Tiktok from "../../../src"
import { mockTikTokBrowser } from "../../support/tiktok-browser-mock"
import { fixtureCookie, createPostFixture, fixtureUsername } from "../../support/tiktok-fixtures"

test("GetUserReposts filters deleted posts and follows the returned cursor", async (t) => {
  const path = "/api/repost/item_list/"
  mockTikTokBrowser(t, [
    { path, query: { secUid: "example-secuid", cursor: "0" }, data: { hasMore: true, cursor: 16, itemList: [createPostFixture("1", 0)] } },
    { path, query: { cursor: "16" }, data: { itemList: [createPostFixture("2")] } }
  ])
  const result = await Tiktok.GetUserReposts(fixtureUsername, { cookie: fixtureCookie, postLimit: 1 })
  assert.equal(result.status, "success", result.message)
  assert.equal(result.totalReposts, 1)
  const repost = result.result?.[0]
  assert.ok(repost)
  assert.ok(repost.createTime > 0)
  assert.equal(repost.id, "2")
})

test("GetUserReposts can include deleted posts", async (t) => {
  mockTikTokBrowser(t, [{ path: "/api/repost/item_list/", data: { itemList: [createPostFixture("1", 0)] } }])
  const result = await Tiktok.GetUserReposts(fixtureUsername, { filterDeletedPost: false })
  assert.equal(result.status, "success", result.message)
  assert.equal(result.result?.[0].id, "1")
})
