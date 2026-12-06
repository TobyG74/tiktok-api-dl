import assert from "node:assert/strict"
import type { TestContext } from "node:test"
import type { Page } from "playwright"
import * as browser from "../../src/tiktok/session/browser"

export const origin = "https://www.tiktok.com"
export const username = "tobz2k19"
export const keyword = "mlbb"
export const cookie = "sessionid=tobz2k19"
export const videoId = "7451777267107187986"
export const videoUrl = `${origin}/@${username}/video/${videoId}`
export const musicId = "81"

type Reply = {
  path: string
  query?: Record<string, string>
  status?: number
  data?: object
  body?: string
}

const profile = {
  __DEFAULT_SCOPE__: {
    "webapp.user-detail": {
      userInfo: {
        user: { id: "42", uniqueId: "tobz2k19", nickname: "Tobz2k19", secUid: "example-secuid" },
        stats: { videoCount: 3 }
      }
    }
  }
}

export const post = (id: string, createTime = 1700000000) => ({
  id, createTime, desc: "Fixture post",
  author: { id: "42", uniqueId: "tobz2k19", nickname: "Tobz2k19" },
  stats: { diggCount: 4, commentCount: 3, shareCount: 2 },
  music: { id: musicId, title: "Fixture sound" },
  video: { id, duration: 12 }
})

export const mockSession = (context: TestContext, replies: Reply[]) => {
  let location = origin
  const calls: URL[] = []
  const visits: string[] = []
  const take = (url: URL) => {
    const reply = replies[calls.length]
    calls.push(url)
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
      visits.push(url)
    },
    locator: () => ({ textContent: async () => JSON.stringify(profile) }),
    waitForRequest: async (match: (request: { url(): string }) => boolean) => {
      assert.ok(match({ url: () => origin + "/api/explore/item_list/" }))
    },
    waitForResponse: async (match: (response: { url(): string }) => boolean) => {
      const reply = replies[calls.length]
      assert.ok(reply)
      const url = new URL(reply.path, origin)
      url.search = new URLSearchParams(reply.query).toString()
      assert.ok(match({ url: () => url.href }))
      const { status, body } = take(url)
      return { status: () => status, text: async () => body }
    },
    evaluate: async (_evaluate: unknown, relative: string) => take(new URL(relative, origin))
  } as unknown as Page

  const visitMock: typeof browser.withTikTokPage = async (visit) => visit(page)
  const launch = context.mock.method(browser, "withTikTokPage", visitMock)
  context.after(() => assert.equal(calls.length, replies.length, "Unused browser replies"))
  return { calls, launch, visits }
}
