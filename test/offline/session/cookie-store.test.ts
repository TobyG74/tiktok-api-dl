import assert from "node:assert/strict"
import fs from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"
import { CookieManager } from "../../../src/tiktok/session/cookieStore"
import { formatCookie } from "../../../src/tiktok/session/cookies"

test("formatCookie handles headers and browser exports", () => {
  assert.equal(formatCookie("Cookie: theme=light; token=a=b; theme=dark"), "theme=dark; token=a=b")
  assert.equal(formatCookie([
    { name: "keep", value: "example", domain: ".tiktok.com" },
    { name: "drop", value: "example", domain: "tiktok.com.example.test" },
    "invalid=\r\nexample"
  ]), "keep=example")
})

test("CookieManager preserves the old value when a replacement is invalid", () => {
  const directory = fs.mkdtempSync(path.join(tmpdir(), "tiktok-cookie-test-"))
  const file = path.join(directory, "cookies.json")
  try {
    const manager = new CookieManager(file)
    assert.equal(manager.getCookie(), null)
    manager.setCookie("sessionid=first")
    assert.throws(() => manager.setCookie("invalid"), /valid TikTok cookie/)
    assert.equal(new CookieManager(file).getCookie(), "sessionid=first")
    manager.setCookie("sessionid=second")
    assert.equal(new CookieManager(file).getCookie(), "sessionid=second")
    manager.deleteCookie()
    assert.equal(new CookieManager(file).getCookie(), null)
    assert.deepEqual(fs.readdirSync(directory), ["cookies.json"])
  } finally {
    fs.rmSync(file, { force: true })
    fs.rmdirSync(directory)
  }
})
