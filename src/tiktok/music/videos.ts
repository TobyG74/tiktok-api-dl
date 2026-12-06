import { WEB_ENDPOINTS } from "../shared/endpoints"
import { fetchTikTokApi } from "../session/api"
import {
  TiktokMusicVideosResponse,
  MusicVideo,
  MusicInfo,
  MusicVideoAuthor,
  MusicVideoDetails,
  MusicVideoMusic,
  MusicVideoStats,
  EffectSticker
} from "./videoTypes"
import { extractMusicId } from "../shared/urls"

export const getMusicVideos = async (
  musicIdOrUrl: string,
  proxy?: string,
  page?: number,
  count?: number
): Promise<TiktokMusicVideosResponse> => {
  try {
    const musicId = extractMusicId(musicIdOrUrl)
    if (!musicId) {
      return { status: "error", message: "Invalid music ID or URL format" }
    }

    const data = await parseMusicVideos(musicId, page || 1, count || 30, proxy)
    if (!data.videos?.length) {
      return { status: "error", message: "No videos found for this music!" }
    }

    return { status: "success", result: data }
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Failed to fetch music videos"
    }
  }
}

const parseMusicVideos = async (
  musicId: string,
  page: number,
  count: number,
  proxy?: string
): Promise<{
  music?: MusicInfo
  videos: MusicVideo[]
  hasMore: boolean
  cursor?: number
  totalVideos: number
}> => {
  const cursor = Math.max(0, page - 1) * count
  const videos: MusicVideo[] = []
  let musicInfo: MusicInfo | undefined

  const result = await fetchTikTokApi<any>(
    WEB_ENDPOINTS.musicVideos,
    { musicID: musicId, cursor, count },
    proxy
  )

  // Extract music info from response
  if (result.musicInfo || result.music) {
    musicInfo = extractMusicInfo(result.musicInfo || result.music)
  } else if (result.itemList?.length > 0 && result.itemList[0].music) {
    musicInfo = extractMusicInfoFromVideo(result.itemList[0].music)
  }

  // Process videos
  if (result.itemList && result.itemList.length > 0) {
    result.itemList.forEach((item: any) => {
      const video = extractVideoData(item)
      if (video) {
        videos.push(video)
      }
    })
  }

  const hasMore = result.hasMore || false
  const nextCursor = Number(result.cursor ?? cursor + videos.length)

  return {
    music: musicInfo,
    videos,
    hasMore,
    cursor: nextCursor,
    totalVideos: videos.length
  }
}

const extractMusicInfo = (musicData: any): MusicInfo => {
  return {
    id: musicData.id || musicData.musicId,
    title: musicData.title || "Unknown",
    authorName: musicData.authorName || musicData.author || "Unknown",
    author: musicData.author,
    duration: musicData.duration,
    original: musicData.original,
    playUrl: musicData.playUrl,
    coverThumb: musicData.coverThumb,
    coverLarge: musicData.coverLarge,
    coverMedium: musicData.coverMedium
  }
}

const extractMusicInfoFromVideo = (musicData: any): MusicInfo => {
  return {
    id: musicData.id,
    title: musicData.title,
    authorName: musicData.authorName,
    duration: musicData.duration,
    original: musicData.original,
    playUrl: musicData.playUrl,
    coverThumb: musicData.coverThumb,
    coverLarge: musicData.coverLarge,
    coverMedium: musicData.coverMedium
  }
}

const extractVideoData = (item: any): MusicVideo | null => {
  if (!item || !item.id) {
    return null
  }

  const author: MusicVideoAuthor = {
    id: item.author?.id || "",
    uniqueId: item.author?.uniqueId || "",
    nickname: item.author?.nickname || "",
    avatarLarger: item.author?.avatarLarger,
    avatarThumb: item.author?.avatarThumb,
    avatarMedium: item.author?.avatarMedium,
    signature: item.author?.signature,
    verified: item.author?.verified || false,
    openFavorite: item.author?.openFavorite,
    privateAccount: item.author?.privateAccount,
    isADVirtual: item.author?.isADVirtual,
    isEmbedBanned: item.author?.isEmbedBanned
  }

  const stats: MusicVideoStats = {
    collectCount: item.stats?.collectCount,
    commentCount: item.stats?.commentCount || 0,
    diggCount: item.stats?.diggCount || item.stats?.likeCount || 0,
    playCount: item.stats?.playCount || 0,
    shareCount: item.stats?.shareCount || 0
  }

  const music: MusicVideoMusic = {
    id: item.music?.id || "",
    title: item.music?.title || "",
    authorName: item.music?.authorName || "",
    duration: item.music?.duration || 0,
    playUrl: item.music?.playUrl,
    coverLarge: item.music?.coverLarge,
    coverMedium: item.music?.coverMedium,
    coverThumb: item.music?.coverThumb,
    original: item.music?.original
  }

  const video: MusicVideo = {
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
    stats,
    author,
    music
  }

  // Add video details if it's a video post (not image post)
  if (item.video) {
    const videoDetails: MusicVideoDetails = {
      id: item.video.id,
      duration: item.video.duration,
      ratio: item.video.ratio,
      cover: item.video.cover,
      originCover: item.video.originCover,
      dynamicCover: item.video.dynamicCover,
      playAddr: item.video.playAddr,
      downloadAddr: item.video.downloadAddr,
      format: item.video.format,
      bitrate: item.video.bitrate
    }
    video.video = videoDetails
  }

  // Add image post if it's an image post
  if (item.imagePost?.images) {
    video.imagePost = item.imagePost.images.map(
      (img: any) => img.imageURL?.urlList?.[0] || img.imageURL
    )
  }

  // Add effect stickers if available
  if (item.effectStickers && Array.isArray(item.effectStickers)) {
    video.effectStickers = item.effectStickers.map(
      (effect: any): EffectSticker => ({
        id: effect.id || "",
        name: effect.name || "",
        type: effect.type
      })
    )
  }

  return video
}
