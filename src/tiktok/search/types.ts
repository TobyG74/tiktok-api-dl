import { VideoSearchResult } from "./videoTypes"
import { LiveSearchResult } from "./liveTypes"
import { UserSearchResult } from "./userTypes"

export type SearchType = "video" | "live" | "user"

type SearchData = {
  video: VideoSearchResult
  live: LiveSearchResult
  user: UserSearchResult
}

export type SearchResult<T extends SearchType = SearchType> = {
  [K in T]: { type: K } & SearchData[K]
}[T]

export type TiktokSearchResponse<T extends SearchType = SearchType> = {
  status: "success" | "error"
  message?: string
  result?: SearchResult<T>[]
  page?: number
  totalResults?: number
}
