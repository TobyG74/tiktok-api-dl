import assert from "node:assert/strict"
import type { TestContext } from "node:test"
import type { Page } from "playwright"
import * as browser from "../../src/tiktok/session/browser"
import { profileHydrationFixture, TIKTOK_ORIGIN } from "./tiktok-fixtures"

type BrowserResponseFixture = {
  path: string
  query?: Record<string, string>
  status?: number
  data?: object
  body?: string
}

export const mockTikTokBrowser = (context: TestContext, replies: BrowserResponseFixture[]) => {
  let location = TIKTOK_ORIGIN
  const requestedUrls: URL[] = []
  const visitedUrls: string[] = []
  const consumeReply = (url: URL) => {
    const reply = replies[requestedUrls.length]
    requestedUrls.push(url)
    assert.ok(reply, `Unexpected request to ${url.pathname}`)
    assert.equal(url.pathname, reply.path)
    for (const [key, value] of Object.entries(reply.query ?? {})) {
      assert.equal(url.searchParams.get(key), value, key)
    }
    return {
      status: reply.status ?? 200,
      body: reply.body ?? JSON.stringify(reply.data ?? {})
    }
  }

  const page = {
    url: () => location,
    goto: async (url: string) => {
      location = url
      visitedUrls.push(url)
    },
    locator: () => ({ textContent: async () => JSON.stringify(profileHydrationFixture) }),
    waitForRequest: async (match: (request: { url(): string }) => boolean) => {
      assert.ok(match({ url: () => TIKTOK_ORIGIN + "/api/explore/item_list/" }))
    },
    waitForResponse: async (match: (response: { url(): string }) => boolean) => {
      const reply = replies[requestedUrls.length]
      assert.ok(reply)
      const url = new URL(reply.path, TIKTOK_ORIGIN)
      url.search = new URLSearchParams(reply.query).toString()
      assert.ok(match({ url: () => url.href }))
      const { status, body } = consumeReply(url)
      return { status: () => status, text: async () => body }
    },
    evaluate: async (_evaluate: unknown, relative: string) => consumeReply(new URL(relative, TIKTOK_ORIGIN))
  } as unknown as Page

  const visitMock: typeof browser.withTikTokPage = async (visit) => visit(page)
  const browserMock = context.mock.method(browser, "withTikTokPage", visitMock)
  context.after(() => assert.equal(requestedUrls.length, replies.length, "Unused browser replies"))
  return { requestedUrls, browserMock, visitedUrls }
}
