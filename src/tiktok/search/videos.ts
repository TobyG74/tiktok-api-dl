import type { CookieInput } from "../session/cookies"
import type {
  TiktokVideoSearchResponse, AuthorVideoSearch, MusicVideoSearch,
  VideoSearch, VideoSearchResult, StatisticsVideoSearch
} from "./videoTypes"
import { readSearchPage } from "./searchPage"

export const SearchVideo = async (
  keyword: string, cookie: CookieInput, page = 1, proxy?: string
): Promise<TiktokVideoSearchResponse> => {
  try {
    const data = await readSearchPage<{
      item_list?: any[]
      data?: Array<{ item?: any }>
      cursor?: number | string
    }>("video", keyword, page, cookie, proxy)
    const items = data?.item_list ?? data?.data?.map((entry) => entry.item) ?? []
    const result = items.filter((item) => item?.id).map(parseVideo)
    if (!result.length) return { status: "error", message: "No videos found!" }
    return { status: "success", result, page, totalResults: result.length }
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "Failed to search videos" }
  }
}

const parseVideo = (v: any): VideoSearchResult => {
  const { author = {}, stats = {}, video = {}, music = {} } = v
  return {
    id: v.id,
    desc: v.desc,
    createTime: v.createTime,
    author: {
      id: author.id,
      uniqueId: author.uniqueId,
      nickname: author.nickname,
      avatarThumb: author.avatarThumb,
      avatarMedium: author.avatarMedium,
      avatarLarger: author.avatarLarger,
      signature: author.signature,
      verified: author.verified,
      secUid: author.secUid,
      openFavorite: author.openFavorite,
      privateAccount: author.privateAccount,
      isADVirtual: author.isADVirtual,
      tiktokSeller: author.ttSeller,
      isEmbedBanned: author.isEmbedBanned
    } as AuthorVideoSearch,
    stats: {
      likeCount: stats.diggCount ?? stats.likeCount ?? 0,
      shareCount: stats.shareCount,
      commentCount: stats.commentCount,
      playCount: stats.playCount,
      collectCount: stats.collectCount
    } as StatisticsVideoSearch,
    video: {
      id: video.id,
      ratio: video.ratio,
      cover: video.cover,
      originCover: video.originCover,
      dynamicCover: video.dynamicCover,
      playAddr: video.playAddr,
      downloadAddr: video.downloadAddr,
      format: video.format
    } as VideoSearch,
    music: {
      id: music.id,
      title: music.title,
      playUrl: music.playUrl,
      coverThumb: music.coverThumb,
      coverMedium: music.coverMedium,
      coverLarge: music.coverLarge,
      authorName: music.authorName,
      original: music.original,
      album: music.album,
      duration: music.duration,
      isCopyrighted: music.isCopyrighted
    } as MusicVideoSearch
  }
}
