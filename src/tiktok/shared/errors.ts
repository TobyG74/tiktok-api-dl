export const ERROR_MESSAGES = {
  COOKIE_REQUIRED: "Cookie is required!",
  INVALID_COOKIE: "Invalid cookie!",
  INVALID_SEARCH_TYPE: "Invalid search type",
  INVALID_URL: "Invalid TikTok URL",
  NETWORK_ERROR: "Network error occurred",
  USER_NOT_FOUND: "User not found!"
} as const

export const errorMessage = (error: unknown, fallback: string = ERROR_MESSAGES.NETWORK_ERROR): string => {
  if (error instanceof Error) return error.message
  return typeof error === "string" ? error : fallback
}
