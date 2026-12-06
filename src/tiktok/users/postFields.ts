export const postAuthor = (author: any = {}) => ({
  id: author.id,
  username: author.uniqueId,
  nickname: author.nickname,
  avatarLarger: author.avatarLarger,
  avatarThumb: author.avatarThumb,
  avatarMedium: author.avatarMedium,
  signature: author.signature,
  verified: author.verified,
  openFavorite: author.openFavorite,
  privateAccount: author.privateAccount,
  isADVirtual: author.isADVirtual,
  isEmbedBanned: author.isEmbedBanned
})

export const postVideo = (video: any) => ({
  id: video.id,
  duration: video.duration,
  format: video.format,
  bitrate: video.bitrate,
  ratio: video.ratio,
  playAddr: video.playAddr,
  cover: video.cover,
  originCover: video.originCover,
  dynamicCover: video.dynamicCover,
  downloadAddr: video.downloadAddr
})
