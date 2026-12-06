import type { Page } from "playwright"
import { TIKTOK_ORIGIN } from "../shared/endpoints"
import type { TiktokStalkUserResponse, StatsUserProfile, UserProfile, StatsV2UserProfile } from "./profileTypes"
import { withTikTokPage } from "../session/browser"
import type { CookieInput } from "../session/cookies"

export const readProfile = async (page: Page, username: string) => {
  const handle = username.trim().replace(/^@/, "")
  if (!/^[a-z0-9._]+$/i.test(handle)) throw new Error("Invalid TikTok username")
  await page.goto(`${TIKTOK_ORIGIN}/@${handle}`, { waitUntil: "domcontentloaded" })
  const hydration = await page.locator("#__UNIVERSAL_DATA_FOR_REHYDRATION__").textContent({ timeout: 15000 })
  const data = JSON.parse(hydration ?? "{}")?.__DEFAULT_SCOPE__?.["webapp.user-detail"]?.userInfo
  if (!data?.user?.id || !data.user.secUid) throw new Error("User not found!")
  return parseDataUser(data)
}

export const StalkUser = async (
  username: string,
  proxy?: string,
  cookie?: CookieInput
): Promise<TiktokStalkUserResponse> => {
  try {
    const result = await withTikTokPage((page) => readProfile(page, username), { proxy, cookie })
    return { status: "success", result }
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "Failed to fetch user" }
  }
}

const parseDataUser = (dataUser: any) => {
  const counts = dataUser.stats ?? {}
  const formattedCounts = dataUser.statsV2 ?? counts
  const user: UserProfile = {
    uid: dataUser.user.id,
    username: dataUser.user.uniqueId,
    nickname: dataUser.user.nickname,
    avatarLarger: dataUser.user.avatarLarger,
    avatarThumb: dataUser.user.avatarThumb,
    avatarMedium: dataUser.user.avatarMedium,
    signature: dataUser.user.signature,
    verified: dataUser.user.verified,
    privateAccount: dataUser.user.privateAccount,
    region: dataUser.user.region,
    commerceUser: dataUser.user.commerceUserInfo?.commerceUser ?? false,
    usernameModifyTime: dataUser.user.uniqueIdModifyTime,
    nicknameModifyTime: dataUser.user.nickNameModifyTime,
    secUid: dataUser.user.secUid
  }

  const stats: StatsUserProfile = {
    followerCount: counts.followerCount,
    followingCount: counts.followingCount,
    heartCount: counts.heartCount,
    videoCount: counts.videoCount,
    likeCount: counts.diggCount,
    friendCount: counts.friendCount
  }

  const statsV2: StatsV2UserProfile = {
    followerCount: formattedCounts.followerCount,
    followingCount: formattedCounts.followingCount,
    heartCount: formattedCounts.heartCount,
    videoCount: formattedCounts.videoCount,
    likeCount: formattedCounts.diggCount,
    friendCount: formattedCounts.friendCount
  }

  return { user, stats, statsV2 }
}
