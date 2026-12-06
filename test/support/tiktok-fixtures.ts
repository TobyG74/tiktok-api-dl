export const TIKTOK_ORIGIN = "https://www.tiktok.com"
export const fixtureUsername = "tobz2k19"
export const fixtureKeyword = "mlbb"
export const fixtureCookie = "sessionid=tobz2k19"
export const fixtureVideoId = "7451777267107187986"
export const fixtureVideoUrl = `${TIKTOK_ORIGIN}/@${fixtureUsername}/video/${fixtureVideoId}`
export const fixtureMusicId = "81"

export const profileHydrationFixture = {
  __DEFAULT_SCOPE__: {
    "webapp.user-detail": {
      userInfo: {
        user: { id: "42", uniqueId: fixtureUsername, nickname: "Fixture", secUid: "example-secuid" },
        stats: { videoCount: 3 }
      }
    }
  }
}

export const createPostFixture = (id: string, createTime = 1700000000) => ({
  id, createTime, desc: "Fixture post",
  author: { id: "42", uniqueId: fixtureUsername, nickname: "Fixture" },
  stats: { diggCount: 4, commentCount: 3, shareCount: 2 },
  music: { id: fixtureMusicId, title: "Fixture sound" },
  video: { id, duration: 12 }
})
