import assert from "node:assert/strict"
import { test } from "node:test"
import Tiktok from "../../../src"
import { mockTikTokBrowser } from "../../support/tiktok-browser-mock"
import { TIKTOK_ORIGIN, fixtureUsername } from "../../support/tiktok-fixtures"

test("StalkUser normalizes the handle and reads the page data", async (t) => {
  const { visitedUrls } = mockTikTokBrowser(t, [])
  const result = await Tiktok.StalkUser(`@${fixtureUsername}`)

  assert.equal(result.status, "success", result.message)
  assert.equal(result.result?.user.username, fixtureUsername)
  assert.equal(result.result?.user.secUid, "example-secuid")
  assert.equal(result.result?.stats.videoCount, 3)
  assert.deepEqual(visitedUrls, [`${TIKTOK_ORIGIN}/@${fixtureUsername}`])
})
