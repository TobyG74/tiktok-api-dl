const TIKTOK_MEDIA_URL =
  /https:\/\/(?:m|t|www|vm|vt|lite)?\.?tiktok\.com\/((?:.*\b(?:(?:usr|v|embed|user|video|photo)\/|\?shareId=|\&item_id=)(\d+))|\w+)/

export const isTikTokMediaUrl = (url: string): boolean => TIKTOK_MEDIA_URL.test(url)

/**
 * Extract music ID from TikTok music URL or return the ID if already provided
 * @param musicIdOrUrl - Music ID or URL (e.g., "6771810675950880769" or "https://www.tiktok.com/music/QKThr-6771810675950880769")
 * @returns Music ID or null if invalid
 */
export const extractMusicId = (musicIdOrUrl: string): string | null => {
  if (!musicIdOrUrl || typeof musicIdOrUrl !== "string") {
    return null
  }

  const trimmed = musicIdOrUrl.trim()

  if (/^\d+$/.test(trimmed)) {
    return trimmed
  }

  const urlPattern = /^(?:https?:\/\/)?(?:[\w-]+\.)*tiktok\.com\/music\/(?:[^/?#]*-)?(\d+)\/?(?:[?#].*)?$/i
  return trimmed.match(urlPattern)?.[1] ?? null
}

const extractListId = (input: string, pattern: RegExp): string | null => {
  if (typeof input !== "string") return null
  const value = input.trim()
  return /^\d+$/.test(value) ? value : value.match(pattern)?.[1] ?? null
}

export const extractCollectionId = (input: string): string | null =>
  extractListId(input, /(?:^|\/)collection\/(?:[^/?#]+-)?(\d+)\/?(?:[?#].*)?$/i)

export const extractPlaylistId = (input: string): string | null =>
  extractListId(input, /(?:^|\/)playlist\/(?:[^/?#]+-)?(\d+)\/?(?:[?#].*)?$/i)
