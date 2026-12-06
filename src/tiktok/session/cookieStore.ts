import { randomUUID } from "node:crypto"
import fs from "node:fs"
import { homedir } from "node:os"
import path from "node:path"
import { formatCookie } from "./cookies"

export class CookieManager {
  constructor(
    private readonly cookieFile = path.join(homedir(), ".tiktok-api", "cookies.json")
  ) {}

  getCookie(): string | null {
    return formatCookie(this.read().tiktok) ?? null
  }

  setCookie(value: string): void {
    const cookie = formatCookie(value)
    if (!cookie) throw new Error("Enter a valid TikTok cookie")
    this.write({ ...this.read(), tiktok: cookie })
  }

  deleteCookie(): void {
    const { tiktok, ...remaining } = this.read()
    if (tiktok !== undefined) this.write(remaining)
  }

  private read(): Record<string, string> {
    try {
      const data: unknown = JSON.parse(fs.readFileSync(this.cookieFile, "utf8"))
      if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error()
      return Object.fromEntries(
        Object.entries(data).filter((entry): entry is [string, string] => typeof entry[1] === "string")
      )
    } catch (error) {
      if (error instanceof Error && "code" in error && error.code === "ENOENT") return {}
      throw new Error("Unable to read the saved TikTok cookies")
    }
  }

  private write(data: Record<string, string>): void {
    const temporary = this.cookieFile + "." + randomUUID() + ".tmp"
    try {
      fs.mkdirSync(path.dirname(this.cookieFile), { recursive: true, mode: 0o700 })
      fs.writeFileSync(temporary, JSON.stringify(data, null, 2), { mode: 0o600, flag: "wx" })
      fs.renameSync(temporary, this.cookieFile)
    } finally {
      fs.rmSync(temporary, { force: true })
    }
  }
}
