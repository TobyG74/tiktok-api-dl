# TikTok API DL

[English](README.md) · **Bahasa Indonesia** · [简体中文](README.zh-CN.md)

Library Node.js dan alat CLI untuk TikTok. Ambil tautan media, cari pengguna, video, dan siaran langsung, serta baca profil, komentar, feed pengguna, playlist, koleksi, konten tren, dan informasi musik.

## Kemampuan

| Fitur | API Node.js | CLI |
| --- | --- | --- |
| Satu postingan video atau foto | `Downloader` | `download` |
| Profil pengguna | `StalkUser` | `stalk` |
| Postingan pengguna | `GetUserPosts` | `getuserposts` |
| Video yang disukai pengguna | `GetUserLiked` | Tidak tersedia |
| Postingan yang dibagikan ulang | `GetUserReposts` | `getuserreposts` |
| Isi playlist berdasarkan ID atau URL | `Playlist` | `playlist` |
| Isi koleksi berdasarkan ID atau URL | `Collection` | `collection` |
| Komentar video beserta balasan | `GetVideoComments` | `getvideocomments` |
| Detail musik | `GetMusicDetail` | `getmusicdetail` |
| Video yang memakai suatu musik | `GetVideosByMusicId` | `getmusicvideos` |
| Pencarian akun dan video dengan kata kunci | `Search` | `search user` / `search video` |
| Pencarian siaran langsung dengan kata kunci | `Search` | `search live` |
| Konten dan kreator yang sedang tren | `Trending` / `TrendingCreators` | `trending` |
| Daftar playlist milik pengguna | Tidak tersedia | Tidak tersedia |
| Daftar pengikut dan akun yang diikuti | Tidak tersedia | Tidak tersedia |
| Rekomendasi postingan terkait | Tidak tersedia | Tidak tersedia |
| Detail tagar dan postingan di dalamnya | Tidak tersedia | Tidak tersedia |
| Pencarian ruang live berdasarkan ID atau tautan siaran | Tidak tersedia | Tidak tersedia |
| Status banyak ruang live dan peringkat penonton live | Tidak tersedia | Tidak tersedia |
| Konten Douyin | Tidak tersedia | Tidak tersedia |

CLI juga dapat menyimpan audio dari halaman musik dengan `downloadmusic`. Pencarian melalui API atau CLI, akses video yang disukai melalui API, dan unduhan musik melalui CLI memerlukan cookie sesi.

## Instalasi

Gunakan Node.js 22.19.0 atau yang lebih baru.

```bash
npm install @tobyg74/tiktok-api-dl
npx playwright install chromium
```

Chromium diperlukan untuk request yang memakai browser, termasuk detail musik dan profil.

## Menggunakan library

Simpan contoh ini sebagai `music.cjs`. Ganti ID contoh dengan ID numerik dari tautan musik TikTok, lalu jalankan `node music.cjs`.

```js
const { GetMusicDetail } = require("@tobyg74/tiktok-api-dl")

async function main() {
  const response = await GetMusicDetail("6771810675950880769")
  if (response.status !== "success" || !response.result) {
    throw new Error(response.message ?? "TikTok tidak mengembalikan detail musik")
  }
  console.log(response.result.musicInfo.music.title)
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
```

## Menggunakan CLI

Setelah instalasi lokal, jalankan `npx tiktokdl --help`. Instal secara global untuk menjalankan `tiktokdl` langsung.

```bash
npm install -g @tobyg74/tiktok-api-dl
tiktokdl --help
tiktokdl getmusicdetail 6771810675950880769
```

Pencarian dan `downloadmusic` memerlukan cookie sesi TikTok. [Cara mengatur cookie](docs/id/cli.md#cookie-sesi).

## Dokumentasi

| Panduan | Isi |
| --- | --- |
| [Referensi API](docs/id/api.md) | Seluruh 13 fungsi, opsi, paginasi, field respons, dan contoh JavaScript serta TypeScript |
| [Referensi CLI](docs/id/cli.md) | Perintah, opsi, contoh, cookie sesi, dan pemecahan masalah |
| [Pengembangan](docs/id/development.md) | Build, test, struktur repositori, dan variabel lingkungan untuk live test |

## Proyek

[Catatan perubahan](CHANGELOG.md) · [Kontribusi](CONTRIBUTING.md) · [Kode etik](CODE_OF_CONDUCT.md) · [Lisensi](LICENSE)
