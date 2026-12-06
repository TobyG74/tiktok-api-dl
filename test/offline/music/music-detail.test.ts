import assert from "node:assert/strict"
import { test } from "node:test"
import Tiktok from "../../../src"
import { mockTikTokBrowser } from "../../support/tiktok-browser-mock"
import { fixtureMusicId, TIKTOK_ORIGIN, createPostFixture } from "../../support/tiktok-fixtures"

test("GetMusicDetail resolves the same ID from an ID or URL", async (t) => {
  const musicInfo = { music: createPostFixture("1").music, stats: { videoCount: 35 } }
  const shareMeta = { title: "Fixture sound", desc: "Fixture description" }
  const reply = {
    path: "/api/music/detail/",
    query: { musicId: fixtureMusicId },
    data: { statusCode: 0, musicInfo, shareMeta }
  }
  mockTikTokBrowser(t, [reply, reply])

  for (const input of [fixtureMusicId, `${TIKTOK_ORIGIN}/music/Fixture-sound-${fixtureMusicId}`]) {
    const result = await Tiktok.GetMusicDetail(input)
    assert.equal(result.status, "success", result.message)
    assert.deepEqual(result.result, { musicInfo, shareMeta })
  }
})

test("GetMusicDetail rejects an invalid ID before opening a browser", async (t) => {
  const { browserMock } = mockTikTokBrowser(t, [])
  const result = await Tiktok.GetMusicDetail("invalid")
  assert.deepEqual(result, { status: "error", message: "Invalid music ID or URL format" })
  assert.equal(browserMock.mock.callCount(), 0)
})
