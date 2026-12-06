import assert from "node:assert/strict"
import { test } from "node:test"
import Tiktok from "../../../src"
import { mockTikTokBrowser } from "../../support/tiktok-browser-mock"
import { fixtureCookie, fixtureKeyword } from "../../support/tiktok-fixtures"

test("Search (user) follows TikTok's cursor and maps account results", async (t) => {
  const path = "/api/search/user/full/"
  mockTikTokBrowser(t, [
    { path, query: { keyword: fixtureKeyword }, data: { cursor: 10, has_more: 1, user_list: [] } },
    {
      path, query: { keyword: fixtureKeyword, cursor: "10" },
      data: {
        user_list: [{ user_info: {
          uid: "42", unique_id: "fixture", nickname: "Fixture", follower_count: 5,
          avatar_thumb: { url_list: ["https://example.test/avatar"] }, custom_verify: ""
        } }]
      }
    }
  ])
  const result = await Tiktok.Search(fixtureKeyword, { type: "user", cookie: fixtureCookie, page: 2 })
  assert.equal(result.status, "success", result.message)
  assert.ok(result.result?.length)
  const user = result.result[0]
  assert.equal(user.type, "user")
  assert.ok(user.uid && user.username)
  assert.equal(user.avatarThumb, "https://example.test/avatar")
  assert.equal(user.isVerified, false)
  assert.equal(result.page, 2)
})
