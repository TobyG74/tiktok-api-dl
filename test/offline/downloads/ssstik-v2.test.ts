import assert from "node:assert/strict"
import { test } from "node:test"
import Tiktok from "../../../src"
import { interceptHttpRequests } from "../../support/http-mock"
import { fixtureVideoUrl } from "../../support/tiktok-fixtures"

test("Downloader v2 (SSSTik) submits the provider token and extracts media links", async (t) => {
  const provider = interceptHttpRequests(t).get("https://ssstik.io")
  provider.intercept({ path: "/" }).reply(200, '<script>s_tt = "fixture-token"</script>')
  provider.intercept({
    method: "POST",
    path: "/abc?url=dl",
    body: (body) => {
      const form = new URLSearchParams(String(body))
      return form.get("id") === fixtureVideoUrl && form.get("tt") === "fixture-token"
    }
  }).reply(200, `
    <h2>Fixture Author</h2>
    <p class="maintext">Fixture description</p>
    <a class="without_watermark" href="https://example.test/video">Video</a>
    <a class="music" href="https://example.test/music">Music</a>
  `)

  const result = await Tiktok.Downloader(fixtureVideoUrl, { version: "v2" })
  assert.equal(result.status, "success", result.message)
  assert.equal(result.result?.type, "video")
  assert.equal(result.result?.author?.nickname, "Fixture Author")
  assert.deepEqual(result.result?.video?.playAddr, ["https://example.test/video"])
  assert.deepEqual(result.result?.music?.playUrl, ["https://example.test/music"])
})
