import { randomChar } from "../shared/ids"

export const _liveSearchParams = (keyword: string, page: number) => {
  let cursor = 0
  if (page > 1) {
    for (let i = 1; i < page; i++) {
      cursor += 12
    }
  }
  let offset = `${cursor}`
  return new URLSearchParams({
    WebIdLastTime: "1720342268",
    aid: "1988",
    app_language: "en",
    app_name: "tiktok_web",
    browser_language: "en-US",
    browser_name: "Mozilla",
    browser_online: "true",
    browser_platform: "Linux x86_64",
    browser_version: "5.0 (X11)",
    channel: "tiktok_web",
    cookie_enabled: "true",
    count: "20",
    device_id: "7487787165935371783",
    device_platform: "web_pc",
    device_type: "web_h264",
    focus_state: "true",
    from_page: "search",
    history_len: "10",
    is_fullscreen: "false",
    is_page_visible: "true",
    keyword,
    offset,
    os: "linux",
    priority_region: "",
    referer: "",
    region: "ID",
    screen_height: "768",
    screen_width: "1366",
    tz_name: "Asia/Jakarta",
    search_id: generateSearchId(),
    web_search_code:
      "{ tiktok: { client_params_x: { search_engine: { ies_mt_user_live_video_card_use_libra: 1, mt_search_general_user_live_card: 1 } }, search_server: {} } }",
    webcast_language: "en"
  })
}

const generateSearchId = () => {
  const now = new Date()
  const timestamp =
    now.getFullYear().toString() +
    (now.getMonth() + 1).toString().padStart(2, "0") +
    now.getDate().toString().padStart(2, "0") +
    now.getHours().toString().padStart(2, "0") +
    now.getMinutes().toString().padStart(2, "0") +
    now.getSeconds().toString().padStart(2, "0")

  const hex = randomChar("0123456789ABCDEF", 32)
  return `${timestamp}${hex}`
}
