import assert from "node:assert/strict"
import { test } from "node:test"
import Tiktok from "../../../src"
import { mockTikTokBrowser } from "../../support/tiktok-browser-mock"
import { TIKTOK_ORIGIN, createPostFixture, fixtureUsername } from "../../support/tiktok-fixtures"

test("Collection parses the URL and requests the selected page", async (t) => {
  mockTikTokBrowser(t, [{
    path: "/api/collection/item_list/",
    query: { collectionId: "123", sourceType: "113", count: "5", cursor: "5" },
    data: { itemList: [createPostFixture("1")], hasMore: true }
  }])

  const result = await Tiktok.Collection(
    `${TIKTOK_ORIGIN}/@${fixtureUsername}/collection/my-favorites-123?lang=en`,
    { page: 2 }
  )
  assert.equal(result.status, "success", result.message)
  assert.deepEqual(result.result?.itemList.map(({ id }) => id), ["1"])
  assert.equal(result.result?.hasMore, true)
})
