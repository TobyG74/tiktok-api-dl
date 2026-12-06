import assert from "node:assert/strict"
import { test } from "node:test"
import { chromium } from "playwright"
import { withTikTokPage } from "../../../src/tiktok/session/browser"

test("withTikTokPage closes the scoped session when a request fails", async (t) => {
  let closed = false
  t.mock.method(chromium, "launch", async () => ({
    newContext: async () => ({
      addCookies: async (cookies: Array<{ domain: string }>) => {
        assert.deepEqual(cookies.map((cookie) => cookie.domain), [".tiktok.com"])
      },
      newPage: async () => ({})
    }),
    close: async () => { closed = true }
  }))
  await assert.rejects(
    withTikTokPage(async () => { throw new Error("fixture error") }, { cookie: "sessionid=fixture" }),
    /fixture error/
  )
  assert.equal(closed, true)
})
