import type { StatisticsTiktokAPI } from "../downloads/tiktokTypes"
import type { ListItem, ListResponse } from "./types"

export interface CollectionItem extends ListItem {
  statistics: StatisticsTiktokAPI
}

export type TiktokCollectionResponse = ListResponse<CollectionItem>
