import type { Page } from "playwright"
import { ERROR_MESSAGES } from "../shared/errors"
import { TIKTOK_ORIGIN } from "../shared/endpoints"
import { withTikTokPage, type BrowserOptions } from "./browser"

type TikTokApiStatus = {
  statusCode?: number
  status_code?: number
  statusMsg?: string
  status_msg?: string
}

export const parseTikTokApiResponse = <T>(status: number, body: string): T => {
  if (!body.trim()) {
    throw new Error(`TikTok returned an empty response (HTTP ${status}). Check the session in TikTok.`)
  }

  let data: (T & TikTokApiStatus) | null
  try {
    data = JSON.parse(body)
  } catch {
    throw new Error(`TikTok returned invalid JSON (HTTP ${status})`)
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error(`TikTok returned an unexpected response (HTTP ${status})`)
  }

  const code = data.statusCode ?? data.status_code ?? 0
  if (code === 2483) throw new Error(ERROR_MESSAGES.INVALID_COOKIE)
  if (status < 200 || status >= 300 || code !== 0) {
    throw new Error(
      data.statusMsg || data.status_msg || `TikTok request failed (HTTP ${status}, code ${code})`
    )
  }

  return data
}

export type QueryParams = Record<string, string | number>
export type TikTokRequest = <T>(endpoint: string, params: QueryParams) => Promise<T>

export const captureTikTokApi = async <T>(
  page: Page,
  url: string,
  endpoint: string,
  params: QueryParams = {}
): Promise<T> => {
  const expected = new URL(endpoint)
  const [response] = await Promise.all([
    page.waitForResponse((candidate) => {
      const actual = new URL(candidate.url())
      return actual.origin === expected.origin && actual.pathname === expected.pathname &&
        Object.entries(params).every(([key, value]) => actual.searchParams.get(key) === String(value))
    }, { timeout: 15000 }),
    page.goto(url, { waitUntil: "domcontentloaded" })
  ])
  return parseTikTokApiResponse<T>(response.status(), await response.text())
}

export const requestOnPage = (page: Page): TikTokRequest =>
  async <T>(endpoint: string, params: QueryParams): Promise<T> => {
    const url = new URL(endpoint)
    if (url.origin !== TIKTOK_ORIGIN || new URL(page.url()).origin !== url.origin) {
      throw new Error("TikTok redirected the browser outside the API origin")
    }

    const query = new URLSearchParams({ aid: "1988", device_platform: "web_pc" })
    for (const [key, value] of Object.entries(params)) {
      query.set(key, String(value))
    }

    const { status, body } = await page.evaluate(async (path) => {
      const response = await fetch(path, { signal: AbortSignal.timeout(15000) })
      return { status: response.status, body: await response.text() }
    }, `${url.pathname}?${query}`)

    return parseTikTokApiResponse<T>(status, body)
  }

export const openTikTokApi = async (page: Page): Promise<TikTokRequest> => {
  // Explore sends its first request after the page's request middleware loads.
  await Promise.all([
    page.waitForRequest((request) => {
      const url = new URL(request.url())
      return url.origin === TIKTOK_ORIGIN && url.pathname === "/api/explore/item_list/"
    }, { timeout: 15000 }),
    page.goto(`${TIKTOK_ORIGIN}/explore`, { waitUntil: "domcontentloaded" })
  ])
  return requestOnPage(page)
}

export const withTikTokApi = async <T>(
  visit: (request: TikTokRequest) => Promise<T>,
  options?: BrowserOptions
): Promise<T> =>
  withTikTokPage(async (page) => await visit(await openTikTokApi(page)), options)

export const fetchTikTokApi = <T>(
  endpoint: string,
  params: QueryParams,
  proxy?: string
): Promise<T> => withTikTokApi((request) => request<T>(endpoint, params), { proxy })
