import { errorMessage } from "../../tiktok/shared/errors"
import type { Command } from "commander"
import { Logger } from "../logger"
import type { CookieManager } from "../../tiktok/session/cookieStore"

export const registerCookieCommands = (program: Command, cookieManager: CookieManager): void => {
  const cookieCommand = program.command("cookie").description("Cookie Manager")

  cookieCommand
    .command("set <value>")
    .description("Set a cookie")
    .action((value: string) => {
      try {
        cookieManager.setCookie(value)
        Logger.success("Cookie set successfully.")
      } catch (error) {
        Logger.error(errorMessage(error))
        process.exitCode = 1
      }
    })

  cookieCommand
    .command("get")
    .description("Get cookie value")
    .action(() => {
      const cookie = cookieManager.getCookie()
      if (cookie) {
        Logger.info(`Cookie: ${cookie}`)
      } else {
        Logger.warning("No cookie found.")
      }
    })

  cookieCommand
    .command("delete")
    .description("Delete cookie")
    .action(() => {
      cookieManager.deleteCookie()
      Logger.success("Cookie deleted successfully.")
    })
}
