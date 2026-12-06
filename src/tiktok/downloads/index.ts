import { TiktokAPI } from "./tiktok"
import { SSSTik } from "./ssstik"
import { MusicalDown } from "./musicaldown"
import type { TiktokAPIResponse } from "./tiktokTypes"
import type { SSSTikResponse } from "./ssstikTypes"
import type { MusicalDownResponse } from "./musicaldownTypes"

type DownloaderVersion = "v1" | "v2" | "v3"

type TiktokDownloaderResponse<T extends DownloaderVersion> = T extends "v1"
  ? TiktokAPIResponse
  : T extends "v2"
  ? SSSTikResponse
  : T extends "v3"
  ? MusicalDownResponse
  : TiktokAPIResponse

export const Downloader = async <T extends DownloaderVersion>(
  url: string,
  options?: {
    version: T
    proxy?: string
    showOriginalResponse?: boolean
  }
): Promise<TiktokDownloaderResponse<T>> => {
  const version = options?.version?.toLowerCase() as DownloaderVersion

  switch (version) {
    case "v2":
      return (await SSSTik(
        url,
        options?.proxy
      )) as TiktokDownloaderResponse<T>

    case "v3":
      return (await MusicalDown(
        url,
        options?.proxy
      )) as TiktokDownloaderResponse<T>

    default:
      return (await TiktokAPI(
        url,
        options?.proxy,
        options?.showOriginalResponse
      )) as TiktokDownloaderResponse<T>
  }
}
