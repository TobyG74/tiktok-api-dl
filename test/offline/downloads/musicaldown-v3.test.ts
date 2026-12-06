import assert from "node:assert/strict"
import { test } from "node:test"
import Tiktok from "../../../src"
import { interceptHttpRequests } from "../../support/http-mock"
import { fixtureVideoUrl } from "../../support/tiktok-fixtures"

test("Downloader v3 (MusicalDown) submits the provider session and parses the image response", async (t) => {
  const provider = interceptHttpRequests(t).get("https://musicaldown.com")
  provider.intercept({ path: "/" }).reply(200, `
    <div>
      <input name="url">
      <input name="token" value="fixture-token">
      <input name="mode" value="fixture-mode">
    </div>
  `, { headers: { "set-cookie": "fixture=session; Path=/" } })
  provider.intercept({
    method: "POST",
    path: "/download",
    headers: { cookie: "fixture=session" },
    body: (body) => {
      const form = new URLSearchParams(String(body))
      return form.get("url") === fixtureVideoUrl && form.get("token") === "fixture-token"
    }
  }).reply(200, '<div class="row"><div class="col s12 m3"><img src="https://example.test/image"></div></div>')

  const result = await Tiktok.Downloader(fixtureVideoUrl, { version: "v3" })
  assert.equal(result.status, "success", result.message)
  assert.equal(result.result?.type, "image")
  assert.deepEqual(result.result?.images, ["https://example.test/image"])
})
