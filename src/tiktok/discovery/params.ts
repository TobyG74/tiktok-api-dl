import qs from "qs"
import { generateDeviceId } from "../shared/ids"

export const _getTrendingsParams = () => {
  return qs.stringify({
    aid: 1988,
    app_language: "en",
    app_name: "tiktok_web",
    battery_info: 1
  })
}

export const _getCommentsParams = (id: string, cursor: string) => {
  return qs.stringify({
    aid: "1988",
    app_language: "ja-JP",
    app_name: "tiktok_web",
    aweme_id: id,
    browser_language: "en-US",
    browser_name: "Mozilla",
    browser_online: true,
    browser_platform: "Linux x86_64",
    browser_version: "5.0 (X11)",
    channel: "tiktok_web",
    cookie_enabled: true,
    count: 50,
    cursor,
    device_id: generateDeviceId(),
    os: "linux",
    region: "ID",
    screen_height: 768,
    screen_width: 1366
  })
}
