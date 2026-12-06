import { ERROR_MESSAGES } from "../shared/errors"
import { formatCookie, type CookieInput } from "../session/cookies"
import type {
  AuthorLiked, LikedResponse, MusicLiked, StatisticsAuthorLiked,
  StatisticsLiked, TiktokUserFavoriteVideosResponse
} from "./likedTypes"
import { getUserFeed } from "./feed"
import { postAuthor, postVideo } from "./postFields"

export const getUserLiked = async (
  username: string,
  cookie?: CookieInput,
  proxy?: string,
  postLimit?: number
): Promise<TiktokUserFavoriteVideosResponse> => {
  try {
    const header = formatCookie(cookie)
    if (!header) return { status: "error", message: ERROR_MESSAGES.COOKIE_REQUIRED }
    const result = await getUserFeed("liked", username, { cookie: header, proxy, postLimit }, parseLiked)
    if (!result.length) return { status: "error", message: "No liked videos found!" }
    return { status: "success", result, totalPosts: result.length }
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "Failed to fetch liked videos" }
  }
}

const parseLiked = (v: any): LikedResponse => {
  const authorCounts = v.authorStatsV2 ?? v.authorStats ?? {}
  const statsAuthor: StatisticsAuthorLiked = {
    likeCount: authorCounts.diggCount,
    followerCount: authorCounts.followerCount,
    followingCount: authorCounts.followingCount,
    friendCount: authorCounts.friendCount,
    heartCount: authorCounts.heartCount,
    postsCount: authorCounts.videoCount
  }

  const author: AuthorLiked = { ...postAuthor(v.author), stats: statsAuthor }

  const counts = v.statsV2 ?? v.stats ?? {}
  const stats: StatisticsLiked = {
    collectCount: counts.collectCount,
    commentCount: counts.commentCount,
    diggCount: counts.diggCount,
    playCount: counts.playCount,
    repostCount: counts.repostCount,
    shareCount: counts.shareCount
  }

  const sound = v.music ?? {}
  const music: MusicLiked = {
    id: sound.id,
    title: sound.title,
    playUrl: sound.playUrl,
    coverThumb: sound.coverThumb,
    coverMedium: sound.coverMedium,
    coverLarge: sound.coverLarge,
    authorName: sound.authorName,
    original: sound.original,
    album: sound.album,
    duration: sound.duration,
    isCopyrighted: sound.isCopyrighted,
    private: sound.private
  }

  const response = {
    id: v.id,
    desc: v.desc,
    createTime: v.createTime,
    duetEnabled: v.duetEnabled || false,
    digged: v.digged || false,
    forFriend: v.forFriend || false,
    isAd: v.isAd || false,
    originalItem: v.originalItem || false,
    privateItem: v.privateItem || false,
    officialItem: v.officialItem || false,
    secret: v.secret || false,
    shareEnabled: v.shareEnabled || false,
    stitchEanbled: v.stitchEanbled || false,
    textTranslatable: v.textTranslatable || false
  }

  return {
    ...response,
    author,
    stats,
    music,
    ...(v.imagePost
      ? {
          imagePost: (v.imagePost.images ?? []).map((image: any) => ({
            title: image.title,
            images: image.imageURL?.urlList ?? []
          }))
        }
      : v.video ? { video: { ...postVideo(v.video), videoID: v.video.id, bitrateInfo: v.video.bitrateInfo } } : {})
  }
}
