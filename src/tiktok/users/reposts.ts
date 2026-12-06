import type { Reposts, TiktokUserRepostsResponse } from "./repostTypes"
import type { CookieInput } from "../session/cookies"
import { getUserFeed } from "./feed"
import { postAuthor, postVideo } from "./postFields"

export const getUserReposts = async (
  username: string,
  proxy?: string,
  postLimit?: number,
  filterDeletedPost = true,
  cookie?: CookieInput
): Promise<TiktokUserRepostsResponse> => {
  try {
    const result = await getUserFeed("reposts", username, { proxy, cookie, postLimit }, (item) =>
      filterDeletedPost && Number(item.createTime) === 0 ? undefined : parseRepost(item)
    )
    if (!result.length) return { status: "error", message: "No reposts found!" }
    return { status: "success", result, totalReposts: result.length }
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "Failed to fetch reposts" }
  }
}

const parseRepost = (v: any): Reposts => ({
    id: v.id,
    desc: v.desc,
    createTime: v.createTime,
    digged: v.digged || false,
    duetEnabled: v.duetEnabled,
    forFriend: v.forFriend || false,
    officalItem: v.officalItem || false,
    originalItem: v.originalItem || false,
    privateItem: v.privateItem || false,
    secret: v.secret || false,
    shareEnabled: v.shareEnabled || false,
    stitchEnabled: v.stitchEnabled,
    stats: v.stats || { shareCount: 0 },
    music: v.music || {},
    AIGCDescription: v.AIGCDescription,
    CategoryType: v.CategoryType,
    collected: v.collected,
    contents: v.contents || [],
    challenges: v.challenges || [],
    textExtra: v.textExtra || [],
    textLanguage: v.textLanguage,
    textTranslatable: v.textTranslatable,
    titleLanguage: v.titleLanguage,
    titleTranslatable: v.titleTranslatable,
    isAd: v.isAd,
    isReviewing: v.isReviewing,
    itemCommentStatus: v.itemCommentStatus,
    item_control: v.item_control,
    duetDisplay: v.duetDisplay,
    stitchDisplay: v.stitchDisplay,
    diversificationId: v.diversificationId,
    backendSourceEventTracking: v.backendSourceEventTracking,
    stickersOnItem: v.stickersOnItem || [],
    videoSuggestWordsList: v.videoSuggestWordsList,
  author: postAuthor(v.author),
  ...(v.imagePost
    ? {
        imagePost: {
          title: v.imagePost.title || "",
          images: (v.imagePost.images ?? []).map((image: any) => ({
            imageURL: { urlList: image.imageURL?.urlList ?? [] }
          }))
        }
      }
    : { video: postVideo(v.video ?? {}) })
})
