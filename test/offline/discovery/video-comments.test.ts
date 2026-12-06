import assert from "node:assert/strict"
import { test } from "node:test"
import Tiktok from "../../../src"
import { interceptHttpRequests } from "../../support/http-mock"
import { TIKTOK_ORIGIN, fixtureVideoId, fixtureVideoUrl } from "../../support/tiktok-fixtures"

const commenter = {
  uid: "42", unique_id: "fixture", nickname: "Fixture",
  avatar_thumb: { url_list: ["https://example.test/avatar"] }, custom_verify: ""
}

const commentPagePath = (cursor: string) => (path: string) => {
  const url = new URL(path, TIKTOK_ORIGIN)
  return url.pathname === "/api/comment/list/" &&
    url.searchParams.get("aweme_id") === fixtureVideoId &&
    url.searchParams.get("cursor") === cursor
}

test("GetVideoComments follows a short URL and returns replies within the requested comment limit", async (t) => {
  const http = interceptHttpRequests(t)
  http.get("https://vt.tiktok.com").intercept({ method: "HEAD", path: "/fixture/" })
    .reply(302, "", { headers: { location: fixtureVideoUrl } })
  http.get(TIKTOK_ORIGIN).intercept({ method: "HEAD", path: new URL(fixtureVideoUrl).pathname }).reply(200)
  http.get(TIKTOK_ORIGIN).intercept({ path: commentPagePath("0") }).reply(200, {
    has_more: 0,
    comments: [
      {
        cid: "1", text: "Fixture comment", user: commenter,
        reply_comment: [{ cid: "2", text: "Fixture reply", user: commenter }]
      },
      { cid: "3", text: "Second comment", user: commenter, reply_comment: null }
    ]
  })

  const result = await Tiktok.GetVideoComments("https://vm.tiktok.com/fixture/", { commentLimit: 1 })
  assert.equal(result.status, "success", result.message)
  assert.equal(result.totalComments, 1)
  assert.equal(result.result?.[0].user.username, "fixture")
  assert.equal(result.result?.[0].replyComment?.[0]?.cid, "2")
})

test("GetVideoComments follows the cursor when commentLimit is omitted", async (t) => {
  const pool = interceptHttpRequests(t).get(TIKTOK_ORIGIN)
  pool.intercept({ method: "HEAD", path: new URL(fixtureVideoUrl).pathname }).reply(200)
  pool.intercept({ path: commentPagePath("0") }).reply(200, {
    has_more: 1,
    cursor: 50,
    comments: [{ cid: "1", text: "First page", user: commenter }]
  })
  pool.intercept({ path: commentPagePath("50") }).reply(200, {
    has_more: 1,
    cursor: 50,
    comments: [{ cid: "2", text: "Second page", user: commenter }]
  })

  const result = await Tiktok.GetVideoComments(fixtureVideoUrl)
  assert.equal(result.status, "success", result.message)
  assert.equal(result.totalComments, 2)
  assert.deepEqual(result.result?.map(({ cid }) => cid), ["1", "2"])
  assert.deepEqual(result.result?.[0].replyComment, [])
})

test("GetVideoComments rejects a non-TikTok URL without an HTTP request", async (t) => {
  interceptHttpRequests(t)
  assert.deepEqual(await Tiktok.GetVideoComments("https://example.test/video"), {
    status: "error", message: "Invalid TikTok URL"
  })
})
