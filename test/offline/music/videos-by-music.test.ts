import assert from "node:assert/strict"
import { test } from "node:test"
import Tiktok from "../../../src"
import { mockTikTokBrowser } from "../../support/tiktok-browser-mock"
import { fixtureMusicId, TIKTOK_ORIGIN, createPostFixture } from "../../support/tiktok-fixtures"

test("GetVideosByMusicId reads the first and second page with separate cursors", async (t) => {
  const path = "/api/music/item_list/"
  mockTikTokBrowser(t, [
    {
      path, query: { musicID: fixtureMusicId, cursor: "0", count: "2" },
      data: { itemList: [createPostFixture("1"), createPostFixture("2")], cursor: "2", hasMore: true }
    },
    {
      path, query: { musicID: fixtureMusicId, cursor: "2", count: "2" },
      data: { itemList: [createPostFixture("3")], cursor: "3", hasMore: false }
    }
  ])

  const first = await Tiktok.GetVideosByMusicId(`${TIKTOK_ORIGIN}/music/Fixture-sound-${fixtureMusicId}`, { page: 1, count: 2 })
  const second = await Tiktok.GetVideosByMusicId(fixtureMusicId, { page: 2, count: 2 })
  assert.equal(first.status, "success", first.message)
  assert.equal(second.status, "success", second.message)
  assert.deepEqual(first.result?.videos?.map(({ id }) => id), ["1", "2"])
  assert.deepEqual(second.result?.videos?.map(({ id }) => id), ["3"])
  assert.equal(first.result?.music?.id, fixtureMusicId)
  assert.equal(first.result?.cursor, 2)
  assert.equal(second.result?.cursor, 3)
  assert.equal(second.result?.hasMore, false)
})
