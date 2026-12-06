import assert from "node:assert/strict"
import { test } from "node:test"
import Tiktok from "../../../src"
import { interceptHttpRequests } from "../../support/http-mock"
import { fixtureCookie, fixtureKeyword, TIKTOK_ORIGIN, fixtureUsername } from "../../support/tiktok-fixtures"

test("Search (live) maps the room and its host", async (t) => {
  const rawData = JSON.stringify({
    id: "42", title: "Fixture stream", stats: { total_user: 12 }, user_count: 5,
    owner: { id: "7", display_id: fixtureUsername, follow_info: { follower_count: 22 } }
  })
  interceptHttpRequests(t).get(TIKTOK_ORIGIN).intercept({
    path: (path) => {
      const url = new URL(path, TIKTOK_ORIGIN)
      return url.pathname === "/api/search/live/full/" && url.searchParams.get("keyword") === fixtureKeyword
    },
    headers: { cookie: fixtureCookie }
  }).reply(200, {
    status_code: 0,
    data: [{ live_info: { raw_data: rawData, room_info: { is_battle: false, has_commerce_goods: false } } }]
  })

  const result = await Tiktok.Search(fixtureKeyword, { type: "live", cookie: fixtureCookie })
  assert.equal(result.status, "success", result.message)
  assert.equal(result.totalResults, 1)
  const stream = result.result?.[0]
  assert.equal(stream?.type, "live")
  assert.equal(stream?.liveInfo.owner.username, fixtureUsername)
  assert.equal(stream?.liveInfo.stats.viewerCount, 5)
})
