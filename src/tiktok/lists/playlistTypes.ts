import type { ListAuthor, ListItem, ListResponse } from "./types"

export type PlaylistAuthor = ListAuthor

interface Statistics {
  collectCount: number
  commentCount: number
  diggCount: number
  playCount: number
  shareCount: number
}

export interface PlaylistItem extends ListItem {
  stats: Statistics
}

export type TiktokPlaylistResponse = ListResponse<PlaylistItem>
