# Referensi API

[English](../en/api.md) · **Bahasa Indonesia** · [简体中文](../zh-CN/api.md) · [README](../../README.id.md)

Paket ini mengekspor objek CommonJS. Gunakan `require("@tobyg74/tiktok-api-dl")` di JavaScript atau `import Tiktok = require("@tobyg74/tiktok-api-dl")` di TypeScript yang dikompilasi ke CommonJS. TypeScript dapat menyimpulkan tipe respons langsung dari setiap fungsi.

## Fungsi

Berikan objek opsi sebagai argumen kedua, atau sebagai argumen pertama untuk `Trending` dan `TrendingCreators`. Tanda `?` menandakan field opsional. Objek opsi wajib untuk `Search` dan `GetUserLiked`. Isi `type` dan `cookie` saat memanggil `Search`.

| Fungsi | Kegunaan | Opsi | Field respons | Tipe |
| --- | --- | --- | --- | --- |
| `Downloader(url)` | Ubah URL video atau foto menjadi tautan media | `{ version, proxy?, showOriginalResponse? }` | `result` | [v1](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/shared/types.ts) · [v2](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/downloads/ssstikTypes.ts) · [v3](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/downloads/musicaldownTypes.ts) |
| `Search(keyword)` | Cari pengguna, video, atau siaran langsung | `{ type, cookie, page?, proxy? }` | `result[]`, `page`, `totalResults` | [Search](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/search/types.ts) |
| `StalkUser(username)` | Baca profil berdasarkan username | `{ cookie?, proxy? }` | `result.user`, `result.stats`, `result.statsV2` | [Profile](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/users/profileTypes.ts) |
| `GetUserPosts(username)` | Baca postingan pengguna | `{ cookie?, postLimit?, proxy? }` | `result[]`, `totalPosts` | [Posts](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/users/postTypes.ts) |
| `GetUserLiked(username)` | Baca video yang disukai pengguna | `{ cookie, postLimit?, proxy? }` | `result[]`, `totalPosts` | [Likes](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/users/likedTypes.ts) |
| `GetUserReposts(username)` | Baca postingan yang dibagikan ulang | `{ cookie?, postLimit?, filterDeletedPost?, proxy? }` | `result[]`, `totalReposts` | [Reposts](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/users/repostTypes.ts) |
| `GetVideoComments(url)` | Baca komentar dari URL video | `{ commentLimit?, proxy? }` | `result[]`, `totalComments` | [Comments](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/discovery/commentTypes.ts) |
| `Collection(idOrUrl)` | Baca satu halaman koleksi | `{ page?, count?, proxy? }` | `result.itemList`, `result.hasMore`, `result.extra` | [Collection](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/lists/collectionTypes.ts) |
| `Playlist(idOrUrl)` | Baca satu halaman playlist | `{ page?, count?, proxy? }` | `result.itemList`, `result.hasMore`, `result.extra` | [Playlist](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/lists/playlistTypes.ts) |
| `GetMusicDetail(idOrUrl)` | Baca informasi musik dan metadata berbagi | `{ cookie?, proxy? }` | `result.musicInfo`, `result.shareMeta` | [Music detail](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/music/detailTypes.ts) |
| `GetVideosByMusicId(idOrUrl)` | Baca video yang memakai suatu musik | `{ page?, count?, proxy? }` | `result.videos`, `result.music`, `result.totalVideos`, `result.hasMore`, `result.cursor` | [Music videos](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/music/videoTypes.ts) |
| `Trending()` | Baca bagian dan kartu di halaman tren | `{ proxy? }` | `result[]` | [Trending](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/discovery/trendingTypes.ts) |
| `TrendingCreators()` | Baca profil kreator yang sedang tren | `{ proxy? }` | `result[]` | [Creators](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/discovery/trendingTypes.ts) |

Gunakan username TikTok seperti `"tobz2k19"` untuk mencari profil atau feed. Untuk koleksi, playlist, dan musik, gunakan ID numerik dalam bentuk string atau URL TikTok dengan path `/collection/`, `/playlist/`, atau `/music/`. Tipe string mencegah JavaScript membulatkan ID yang panjang.

## Respons dan opsi

Periksa `response.status` dan `response.result` sebelum membaca field di dalamnya. Jika gagal, baca `response.message`. Koleksi dan playlist dapat mengembalikan `itemList` kosong. Beberapa fungsi lain mengembalikan `status: "error"` jika hasilnya kosong. Field total menghitung item yang dikembalikan. `totalComments` menghitung komentar utama, dan `replyComment` dapat bernilai `null`.

`Downloader` mengembalikan metadata dan tautan media. Gunakan CLI untuk menyimpan file. Pemanggilan tanpa opsi memakai TikTok `v1`. Pilih `v2` untuk SSSTik atau `v3` untuk MusicalDown. Opsi `showOriginalResponse: true` pada `v1` menambahkan `resultNotParsed`. Struktur `result` berbeda per versi, jadi rujuk tipe versi yang digunakan saat membaca URL media.

Semua fungsi menerima `proxy` dalam bentuk URL, misalnya `"http://127.0.0.1:8080"`. Untuk request melalui browser, Playwright Chromium mendukung proxy SOCKS tanpa autentikasi username dan password.

## Paginasi dan batas hasil

- `Search` menerima `type: "user"`, `"video"`, atau `"live"`. Setiap item di `result` memiliki `type` yang sesuai. Nilai bawaan `page` adalah `1`.
- `Collection` dan `Playlist` mulai dari `page: 1` dengan `count: 5`. `Playlist` membatasi nilai `count` pada rentang `1` sampai `20`.
- `GetVideosByMusicId` mulai dari `page: 1` dengan `count: 30`. Untuk ketiga fungsi berbasis halaman ini, gunakan `count` yang tetap dan tambah `page` selama `result.hasMore` bernilai benar. `result.cursor` pada video berdasarkan musik melaporkan posisi dari TikTok. Fungsi menerima `page` dan `count` sebagai input.
- Feed pengguna dan komentar mengikuti cursor secara internal. Gunakan bilangan bulat positif untuk `postLimit` atau `commentLimit` sebagai batas hasil. Tanpa batas, fungsi melanjutkan hingga paginasi berhenti. `GetUserReposts` menyaring postingan yang dihapus secara bawaan. Atur `filterDeletedPost: false` untuk menyertakannya jika TikTok mengirimkannya.

## Cookie sesi

`CookieInput` menerima header satu baris seperti `"name=value; other=value"` atau array readonly yang berisi string `"name=value"` dan objek `{ name, value, domain? }`. Teruskan cookie secara eksplisit saat memanggil API. Penyimpanan cookie dan pembacaan `TIKTOK_COOKIE` diterapkan oleh CLI. Cookie sesi memberi akses sesuai izin akun TikTok pemiliknya. [Pengaturan cookie di CLI](cli.md#cookie-sesi).

## Contoh TypeScript

Contoh ini membaca cookie dari variabel lingkungan dan mengembalikan ID serta deskripsi dari halaman pertama hasil pencarian video.

```ts
import Tiktok = require("@tobyg74/tiktok-api-dl")

async function searchVideos(keyword: string) {
  const cookie = process.env.TIKTOK_COOKIE
  if (!cookie) throw new Error("Atur TIKTOK_COOKIE")

  const response = await Tiktok.Search(keyword, { type: "video", cookie, page: 1 })
  if (response.status !== "success" || !response.result) {
    throw new Error(response.message ?? "Pencarian video gagal")
  }
  return response.result.map(({ id, desc }) => ({ id, desc }))
}
```
