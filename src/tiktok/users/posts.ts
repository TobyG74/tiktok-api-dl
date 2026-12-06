import type { Posts, TiktokUserPostsResponse } from "./postTypes"
import type { CookieInput } from "../session/cookies"
import { getUserFeed } from "./feed"
import { postAuthor, postVideo } from "./postFields"

export const getUserPosts = async (
  username: string,
  cookie?: CookieInput,
  proxy?: string,
  postLimit?: number
): Promise<TiktokUserPostsResponse> => {
  try {
    const result = await getUserFeed("posts", username, { cookie, proxy, postLimit }, parsePost)
    if (!result.length) return { status: "error", message: "No posts found!" }
    return { status: "success", result, totalPosts: result.length }
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "Failed to fetch posts" }
  }
}

const parsePost = (item: any): Posts => {
  const stats = item.stats ?? {}
  return {
    id: item.id,
    desc: item.desc,
    createTime: item.createTime,
    digged: item.digged,
    duetEnabled: item.duetEnabled,
    forFriend: item.forFriend,
    officalItem: item.officalItem,
    originalItem: item.originalItem,
    privateItem: item.privateItem,
    shareEnabled: item.shareEnabled,
    stitchEnabled: item.stitchEnabled,
    stats: { ...stats, likeCount: stats.likeCount ?? stats.diggCount ?? 0 },
    music: item.music,
    author: postAuthor(item.author),
    ...(item.imagePost
      ? { imagePost: (item.imagePost.images ?? []).flatMap((image: any) => image.imageURL?.urlList?.slice(0, 1) ?? []) }
      : item.video ? { video: postVideo(item.video) } : {})
  }
}
