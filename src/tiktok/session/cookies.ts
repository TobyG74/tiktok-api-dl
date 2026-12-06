import type { Cookie } from "./types"

type CookieEntry = string | Pick<Cookie, "name" | "value" | "domain">
export type CookieInput = string | readonly CookieEntry[]

export const isTikTokHost = (hostname: string): boolean =>
  hostname === "tiktok.com" || hostname.endsWith(".tiktok.com")

export const parseCookie = (input?: CookieInput): Pick<Cookie, "name" | "value">[] => {
  if (typeof input === "string" && /[\r\n]/.test(input)) return []
  const entries: readonly CookieEntry[] = typeof input === "string"
    ? input.replace(/^\s*cookie:\s*/i, "").split(";")
    : Array.isArray(input) ? input : []
  const cookies = new Map<string, string>()

  for (const entry of entries) {
    if (!entry || (typeof entry === "string" && /[\r\n]/.test(entry))) continue
    const separator = typeof entry === "string" ? entry.indexOf("=") : -1
    if (typeof entry === "string" && separator < 1) continue

    const name = typeof entry === "string" ? entry.slice(0, separator).trim() : entry.name
    const value = typeof entry === "string" ? entry.slice(separator + 1).trim() : entry.value
    const domain = typeof entry !== "string" && typeof entry.domain === "string"
      ? entry.domain.replace(/^\./, "").toLowerCase()
      : undefined

    if (domain && !isTikTokHost(domain)) continue
    if (typeof name !== "string" || !/^[!#$%&'*+\-.^_`|~\w]+$/.test(name)) continue
    if (typeof value !== "string" || /[;\x00-\x1f\x7f]/.test(value)) continue
    cookies.set(name, value)
  }

  return Array.from(cookies, ([name, value]) => ({ name, value }))
}

export const formatCookie = (input?: CookieInput): string | undefined =>
  parseCookie(input).map(({ name, value }) => name + "=" + value).join("; ") || undefined
