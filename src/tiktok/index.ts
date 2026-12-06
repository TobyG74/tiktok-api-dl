import { Downloader } from "./downloads"
import { StalkUser, GetUserPosts, GetUserLiked, GetUserReposts } from "./users"
import { GetVideoComments, Trending, TrendingCreators } from "./discovery"
import { Collection, Playlist } from "./lists"
import { GetVideosByMusicId, GetMusicDetail } from "./music"
import { search } from "./search"

export = {
  Downloader,
  Search: search,
  StalkUser,
  GetVideoComments,
  GetUserPosts,
  GetUserLiked,
  GetUserReposts,
  Collection,
  Playlist,
  Trending,
  GetVideosByMusicId,
  GetMusicDetail,
  TrendingCreators
}
