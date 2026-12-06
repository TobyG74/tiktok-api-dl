import { ERROR_MESSAGES } from "../shared/errors"
import { TIKTOK_ORIGIN } from "../shared/endpoints"
import type { CookieInput } from "../session/cookies"
import type { UserSearchResult, TiktokUserSearchResponse } from "./userTypes"
import { readSearchPage } from "./searchPage"

type RawUser = {
  uid: string
  unique_id: string
  nickname: string
  signature?: string
  follower_count?: number
  avatar_thumb?: string | { url_list?: string[] }
  custom_verify?: string
  sec_uid: string
}

export const SearchUser = async (
  keyword: string, cookie: CookieInput, page = 1, proxy?: string
): Promise<TiktokUserSearchResponse> => {
  try {
    const data = await readSearchPage<{ user_list?: Array<{ user_info?: RawUser; custom_verify?: string }> } & {
      cursor?: number | string
    }>("user", keyword, page, cookie, proxy)
    const result: UserSearchResult[] = []
    for (const entry of data?.user_list ?? []) {
      const user = entry.user_info
      if (!user?.uid || !user.unique_id) continue
      result.push({
        uid: user.uid,
        username: user.unique_id,
        nickname: user.nickname,
        signature: user.signature ?? "",
        followerCount: user.follower_count ?? 0,
        avatarThumb: typeof user.avatar_thumb === "string"
          ? user.avatar_thumb
          : user.avatar_thumb?.url_list?.[0] ?? "",
        isVerified: Boolean(user.custom_verify || entry.custom_verify),
        secUid: user.sec_uid,
        url: `${TIKTOK_ORIGIN}/@${user.unique_id}`
      })
    }
    if (!result.length) return { status: "error", message: ERROR_MESSAGES.USER_NOT_FOUND }
    return { status: "success", result, page, totalResults: result.length }
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "Failed to search users" }
  }
}
