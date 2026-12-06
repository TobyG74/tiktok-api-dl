import { StalkUser as readUserProfile } from "./profile"
import { getUserPosts } from "./posts"
import { getUserLiked } from "./liked"
import { getUserReposts } from "./reposts"
import type { CookieInput } from "../session/cookies"
import type { TiktokStalkUserResponse } from "./profileTypes"
import type { TiktokUserPostsResponse } from "./postTypes"
import type { TiktokUserFavoriteVideosResponse } from "./likedTypes"
import type { TiktokUserRepostsResponse } from "./repostTypes"

export const StalkUser = async (
  username: string,
  options?: {
    proxy?: string
    cookie?: CookieInput
  }
): Promise<TiktokStalkUserResponse> => {
  return await readUserProfile(username, options?.proxy, options?.cookie)
}

export const GetUserPosts = async (
  username: string,
  options?: {
    cookie?: CookieInput
    postLimit?: number
    proxy?: string
  }
): Promise<TiktokUserPostsResponse> => {
  return await getUserPosts(
    username,
    options?.cookie,
    options?.proxy,
    options?.postLimit
  )
}

export const GetUserLiked = async (
  username: string,
  options: {
    cookie: CookieInput
    postLimit?: number
    proxy?: string
  }
): Promise<TiktokUserFavoriteVideosResponse> => {
  return await getUserLiked(
    username,
    options?.cookie,
    options?.proxy,
    options?.postLimit
  )
}

export const GetUserReposts = async (
  username: string,
  options?: {
    postLimit?: number
    proxy?: string
    filterDeletedPost?: boolean
    cookie?: CookieInput
  }
): Promise<TiktokUserRepostsResponse> => {
  return await getUserReposts(
    username,
    options?.proxy,
    options?.postLimit,
    options?.filterDeletedPost,
    options?.cookie
  )
}
