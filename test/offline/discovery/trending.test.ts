import assert from "node:assert/strict"
import { test } from "node:test"
import Tiktok from "../../../src"
import { interceptHttpRequests } from "../../support/http-mock"
import { TIKTOK_ORIGIN } from "../../support/tiktok-fixtures"

const path = /^\/node\/share\/discover\?/
const creator = {
  cardItem: {
    id: "1", type: 2, title: "Fixture Creator", subTitle: "@fixture",
    extraInfo: { fans: 25, verified: true }
  }
}

test("Trending retains only sections with an explore list", async (t) => {
  interceptHttpRequests(t).get(TIKTOK_ORIGIN).intercept({ path }).reply(200, {
    statusCode: 0, body: [{}, { exploreList: [creator] }]
  })

  const result = await Tiktok.Trending()
  assert.equal(result.status, "success", result.message)
  assert.equal(result.result?.length, 1)
  assert.deepEqual(result.result?.[0].exploreList, [creator])
  assert.deepEqual(result.result?.[0].pageState, {})
})

test("TrendingCreators selects creator cards and normalizes profile statistics", async (t) => {
  interceptHttpRequests(t).get(TIKTOK_ORIGIN).intercept({ path }).reply(200, {
    statusCode: 0, body: [{ exploreList: [{ cardItem: { type: 1 } }, creator] }]
  })

  const result = await Tiktok.TrendingCreators()
  assert.equal(result.status, "success", result.message)
  assert.equal(result.result?.length, 1)
  assert.equal(result.result?.[0].username, "fixture")
  assert.equal(result.result?.[0].followerCount, 25)
  assert.equal(result.result?.[0].verified, true)
})
