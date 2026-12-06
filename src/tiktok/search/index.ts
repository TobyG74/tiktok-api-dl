import { ERROR_MESSAGES } from "../shared/errors"
import type { CookieInput } from "../session/cookies"
import type { SearchResult, SearchType, TiktokSearchResponse } from "./types"
import { SearchLive } from "./live"
import { SearchUser } from "./users"
import { SearchVideo } from "./videos"

const handlers = { user: SearchUser, video: SearchVideo, live: SearchLive }

export const search = async <T extends SearchType>(
  keyword: string,
  options?: { type?: T; cookie: CookieInput; page?: number; proxy?: string }
): Promise<TiktokSearchResponse<T>> => {
  const type = typeof options?.type === "string"
    ? options.type.toLowerCase() as SearchType
    : undefined
  if (!options || !type || !Object.prototype.hasOwnProperty.call(handlers, type)) {
    return { status: "error", message: ERROR_MESSAGES.INVALID_SEARCH_TYPE }
  }

  const { cookie, page, proxy } = options
  const response = await handlers[type](keyword, cookie, page, proxy)
  return {
    ...response,
    result: response.result?.map((value) => ({ ...value, type })) as SearchResult<T>[] | undefined
  }
}
