import { getComments } from "./comments"
import { getTrendings, getTrendingCreators } from "./trending"
import type { TiktokVideoCommentsResponse } from "./commentTypes"
import type { TiktokTrendingResponse } from "./trendingTypes"

export const GetVideoComments = async (
  url: string,
  options?: {
    commentLimit?: number
    proxy?: string
  }
): Promise<TiktokVideoCommentsResponse> => {
  return await getComments(url, options?.proxy, options?.commentLimit)
}

export const Trending = async (options?: {
  proxy?: string
}): Promise<TiktokTrendingResponse> => {
  return await getTrendings(options?.proxy)
}

export const TrendingCreators = async (options?: { proxy?: string }) => {
  return await getTrendingCreators(options?.proxy)
}
