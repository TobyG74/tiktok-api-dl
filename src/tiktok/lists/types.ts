import type { AuthorTiktokAPI, MusicTiktokAPI, VideoTiktokAPI } from "../downloads/tiktokTypes"

export type ListOptions = {
  proxy?: string
  page?: number
  count?: number
}

export type ListPage<Item> = {
  hasMore: boolean
  itemList: Item[]
  extra?: {
    fatal_item_ids: string[]
    logid: string
    now: number
  }
}

export type ListResponse<Item> = {
  status: "success" | "error"
  message?: string
  result?: ListPage<Item>
}

export interface ListAuthor
  extends Omit<AuthorTiktokAPI, "username" | "uid"> {
  avatarLarger: string
  nickname: string
  id: string
}

export interface ListItem {
  id: string
  desc: string
  createTime: number
  author: ListAuthor
  video: VideoTiktokAPI
  music: MusicTiktokAPI
  challenges: Array<{
    id: string
    title: string
    desc: string
    coverLarger: string
    coverMedium: string
    coverThumb: string
    profileLarger: string
    profileMedium: string
    profileThumb: string
  }>
  collected: boolean
  digged: boolean
  duetDisplay: number
  forFriend: boolean
  officalItem: boolean
  originalItem: boolean
  privateItem: boolean
  shareEnabled: boolean
  stitchDisplay: number
  textExtra: Array<{
    awemeId: string
    end: number
    hashtagName: string
    isCommerce: boolean
    start: number
    subType: number
    type: number
  }>
}
