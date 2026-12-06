import assert from "node:assert/strict"
import { test } from "node:test"
import Tiktok from "../../../src"
import { mockTikTokBrowser } from "../../support/tiktok-browser-mock"
import { createPostFixture } from "../../support/tiktok-fixtures"

test("Playlist caps page size at 20 and uses that size to calculate the cursor", async (t) => {
  mockTikTokBrowser(t, [{
    path: "/api/mix/item_list/",
    query: { mixId: "456", count: "20", cursor: "40" },
    data: { itemList: [createPostFixture("2")], hasMore: false }
  }])

  const result = await Tiktok.Playlist("456", { page: 3, count: 30 })
  assert.equal(result.status, "success", result.message)
  assert.deepEqual(result.result?.itemList.map(({ id }) => id), ["2"])
  assert.equal(result.result?.hasMore, false)
})
