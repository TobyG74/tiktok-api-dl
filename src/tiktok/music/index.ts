import { getMusicVideos } from "./videos"
import { getMusicDetail } from "./detail"
import type { CookieInput } from "../session/cookies"
import type { TiktokMusicVideosResponse } from "./videoTypes"
import type { TiktokMusicDetailResponse } from "./detailTypes"

export const GetVideosByMusicId = async (
  musicIdOrUrl: string,
  options?: {
    proxy?: string
    page?: number
    count?: number
  }
): Promise<TiktokMusicVideosResponse> => {
  return await getMusicVideos(
    musicIdOrUrl,
    options?.proxy,
    options?.page,
    options?.count
  )
}

export const GetMusicDetail = async (
  musicIdOrUrl: string,
  options?: {
    cookie?: CookieInput
    proxy?: string
  }
): Promise<TiktokMusicDetailResponse> => {
  return await getMusicDetail(musicIdOrUrl, options?.cookie, options?.proxy)
}
