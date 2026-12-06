import { chromium, type Page } from "playwright"
import { parseCookie, type CookieInput } from "./cookies"

const getProxySettings = (proxy: string) => {
  const url = new URL(proxy.includes("://") ? proxy : `http://${proxy}`)
  const protocol = url.protocol === "socks:" ? "socks5:" : url.protocol
  return {
    // shortcut: Chromium supports SOCKS without credentials, add a transport adapter if SOCKS authentication is needed.
    server: `${protocol}//${url.host}`,
    username: decodeURIComponent(url.username) || undefined,
    password: decodeURIComponent(url.password) || undefined
  }
}

export type BrowserOptions = {
  proxy?: string
  cookie?: CookieInput
}

export const withTikTokPage = async <T>(
  visit: (page: Page) => Promise<T>,
  { proxy, cookie }: BrowserOptions = {}
): Promise<T> => {
  const browser = await chromium.launch({
    proxy: proxy ? getProxySettings(proxy) : undefined
  })

  try {
    const context = await browser.newContext()
    const cookies = parseCookie(cookie).map(({ name, value }) => ({
      name,
      value,
      domain: ".tiktok.com",
      path: "/"
    }))
    if (cookies.length) await context.addCookies(cookies)

    return await visit(await context.newPage())
  } finally {
    await browser.close()
  }
}
