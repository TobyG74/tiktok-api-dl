import { TIKTOK_ORIGIN, WEB_ENDPOINTS } from "../shared/endpoints"
import { captureTikTokApi } from "../session/api"
import { withTikTokPage } from "../session/browser"
import type { CookieInput } from "../session/cookies"
import { TiktokMusicDetailResponse } from "./detailTypes"
import { extractMusicId } from "../shared/urls"

export const getMusicDetail = async (
  musicIdOrUrl: string,
  cookie?: CookieInput,
  proxy?: string
): Promise<TiktokMusicDetailResponse> => {
  const musicId = extractMusicId(musicIdOrUrl)
  if (!musicId) {
    return { status: "error", message: "Invalid music ID or URL format" }
  }

  try {
    const { musicInfo, shareMeta } = await withTikTokPage(
      (page) => captureTikTokApi<NonNullable<TiktokMusicDetailResponse["result"]>>(
        page, `${TIKTOK_ORIGIN}/music/-${musicId}`, WEB_ENDPOINTS.musicDetail, { musicId }
      ),
      { proxy, cookie }
    )
    if (!musicInfo?.music) return { status: "error", message: "Music not found" }
    return { status: "success", result: { musicInfo, shareMeta } }
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Failed to fetch music detail"
    }
  }
}
