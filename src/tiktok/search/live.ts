import { fetch } from "undici"
import { WEB_ENDPOINTS } from "../shared/endpoints"
import { _liveSearchParams } from "./params"
import {
  LiveInfo,
  Owner,
  OwnerStats,
  LiveSearchResult,
  TiktokLiveSearchResponse
} from "./liveTypes"
import { ERROR_MESSAGES } from "../shared/errors"
import { formatCookie, type CookieInput } from "../session/cookies"
import { parseTikTokApiResponse } from "../session/api"
import { createDispatcher } from "../shared/proxy"

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36 Edg/122.0.0.0"

export const SearchLive = async (
  keyword: string,
  cookie: CookieInput,
  page: number = 1,
  proxy?: string
): Promise<TiktokLiveSearchResponse> => {
  try {
    const header = formatCookie(cookie)
    if (!header) {
      return { status: "error", message: ERROR_MESSAGES.COOKIE_REQUIRED }
    }

    const res = await fetch(`${WEB_ENDPOINTS.searchLive}?${_liveSearchParams(keyword, page)}`, {
      method: "GET",
      headers: {
        "User-Agent": USER_AGENT,
        cookie: header
      },
      ...createDispatcher(proxy)
    })

    const data = parseTikTokApiResponse<any>(res.status, await res.text())
    if (!data.data) {
      return { status: "error", message: "No live streams found!" }
    }

    const result: LiveSearchResult[] = data.data.map((v: any) => {
      const content = JSON.parse(v.live_info.raw_data)

      const liveInfo: LiveInfo = {
        id: content.id,
        title: content.title,
        cover: content.cover?.url_list || [],
        squareCover: content.square_cover_img?.url_list || [],
        rectangleCover: content.rectangle_cover_img?.url_list || [],
        liveTypeThirdParty: content.live_type_third_party,
        hashtag: content.hashtag?.title || "",
        startTime: content.start_time,
        stats: {
          totalUser: content.stats.total_user,
          viewerCount: content.user_count,
          likeCount: content.like_count
        },
        owner: {
          uid: content.owner.id,
          nickname: content.owner.nickname,
          username: content.owner.display_id,
          signature: content.owner.bio_description,
          avatarThumb: content.owner.avatar_thumb?.url_list || [],
          avatarMedium: content.owner.avatar_medium?.url_list || [],
          avatarLarge: content.owner.avatar_large?.url_list || [],
          modifyTime: content.owner.modify_time,
          stats: {
            followingCount: content.owner.follow_info.following_count,
            followerCount: content.owner.follow_info.follower_count
          } as OwnerStats,
          isVerified:
            content.owner?.authentication_info?.custom_verify === "verified account" || false
        } as Owner
      }

      return {
        roomInfo: {
          hasCommerceGoods: v.live_info.room_info.has_commerce_goods,
          isBattle: v.live_info.room_info.is_battle
        },
        liveInfo
      }
    })

    if (!result.length) {
      return { status: "error", message: "No live streams found!" }
    }

    return { status: "success", result, page, totalResults: result.length }
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Failed to search live streams"
    }
  }
}
