import { ERROR_MESSAGES } from "../shared/errors"
import { TIKTOK_ORIGIN, WEB_ENDPOINTS } from "../shared/endpoints"
import { captureTikTokApi, requestOnPage } from "../session/api"
import { withTikTokPage } from "../session/browser"
import { formatCookie, type CookieInput } from "../session/cookies"

type SearchPage = {
  cursor?: string | number
  offset?: string | number
  has_more?: boolean | number
  hasMore?: boolean | number
  search_id?: string
  log_pb?: { impr_id?: string }
}

export const readSearchPage = <T extends SearchPage>(
  type: "user" | "video",
  input: string,
  pageNumber: number,
  cookie: CookieInput,
  proxy?: string
): Promise<T | undefined> => {
  const header = formatCookie(cookie)
  if (!header) throw new Error(ERROR_MESSAGES.COOKIE_REQUIRED)
  const keyword = input.trim()
  if (!keyword) throw new Error("Search keyword is required")
  if (!Number.isSafeInteger(pageNumber) || pageNumber < 1) throw new Error("Invalid search page")

  const endpoint = type === "user" ? WEB_ENDPOINTS.searchUsers : WEB_ENDPOINTS.searchVideos
  const url = new URL(`/search/${type}`, TIKTOK_ORIGIN)
  url.searchParams.set("q", keyword)
  return withTikTokPage(async (page) => {
    let result = await captureTikTokApi<T>(page, url.href, endpoint, { keyword })
    let searchId = result.search_id || result.log_pb?.impr_id
    const request = requestOnPage(page)
    const seen = new Set<string>(["0"])

    for (let number = 1; number < pageNumber; number++) {
      if (!(result.has_more ?? result.hasMore)) return undefined
      const cursor = String(result.cursor ?? result.offset ?? "0")
      if (seen.has(cursor)) return undefined
      seen.add(cursor)

      const params = { keyword, count: 20, search_source: "normal_search" }
      if (type === "user") {
        result = await request<T>(endpoint, { ...params, cursor })
      } else {
        if (!searchId) return undefined
        result = await request<T>(endpoint, { ...params, offset: cursor, search_id: searchId })
      }
      searchId = result.search_id || result.log_pb?.impr_id || searchId
    }

    return result
  }, { cookie: header, proxy })
}
