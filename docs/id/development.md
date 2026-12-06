# Panduan pengembangan

[English](../en/development.md) · **Bahasa Indonesia** · [简体中文](../zh-CN/development.md) · [README](../../README.id.md)

## Build dari source

Gunakan Node.js 22.19.0 atau yang lebih baru dan npm. Instal Chromium dengan `npx playwright install chromium` sebelum menguji request yang memakai browser.

```bash
git clone https://github.com/TobyG74/tiktok-api-dl.git
cd tiktok-api-dl
npm install
npm run build
node dist/cli/index.js --help
```

`npm run build` mengompilasi library dan CLI ke `dist/`. `npm run typecheck` memeriksa tipe source dan test TypeScript tanpa menghasilkan file build.

## Struktur repositori

| Path | Tanggung jawab |
| --- | --- |
| [`src/tiktok/index.ts`](https://github.com/TobyG74/tiktok-api-dl/blob/master/src/tiktok/index.ts) | Entry point API publik. `src/index.ts` meneruskan ekspor ke sini. |
| [`src/tiktok/{discovery,downloads,lists,music,search,users}/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/src/tiktok) | Fungsi tiap fitur, request, parsing respons, dan definisi tipe. |
| [`src/tiktok/session/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/src/tiktok/session) | Normalisasi dan penyimpanan cookie, siklus hidup browser, serta penanganan respons TikTok. |
| [`src/tiktok/shared/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/src/tiktok/shared) | Endpoint, parsing URL, proxy, dan tipe bersama. |
| [`src/cli/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/src/cli) | Registrasi perintah, format output, dan unduh file. |
| [`test/offline/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/test/offline) | Test dengan respons HTTP atau browser tiruan, dikelompokkan per fitur. |
| [`test/live/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/test/live) | Smoke test yang menjalankan request sungguhan. |
| [`test/support/`](https://github.com/TobyG74/tiktok-api-dl/tree/master/test/support) | Fixture dan konfigurasi mock untuk test. |

Untuk request berbasis browser, lapisan sesi memakai context Chromium terpisah dan menutup browser setelah operasi selesai. Satu operasi yang membaca beberapa halaman dapat menggunakan context yang sama selama operasi itu berlangsung.

## Test

```bash
npm test
npm run test:live
```

`npm test` menjalankan pemeriksaan tipe strict dan rangkaian test offline. Test offline memakai fixture dan dapat berjalan tanpa akses ke TikTok maupun akun. Jalankan satu file test secara langsung saat menelusuri kegagalan.

```bash
node -r ts-node/register --test test/offline/music/music-detail.test.ts
```

`npm run test:live` membuat request sungguhan. Pencarian, postingan, video yang disukai, dan repost dilewati jika `TIKTOK_COOKIE` belum disetel. Komentar dan ketiga penyedia unduhan dilewati jika `TIKTOK_TEST_VIDEO_URL` belum disetel. Test profil dan detail musik memakai cookie jika tersedia. Hasil request sungguhan bergantung pada konten, jaringan, dan sesi.

## Variabel lingkungan untuk live test

Atur variabel di terminal yang menjalankan test. Di PowerShell, gunakan `$env:NAME = "value"`. Di Bash, gunakan `export NAME="value"`. Jika mengganti data bawaan, pilih konten publik yang bisa dibuka oleh sesi tersebut.

| Variabel | Kegunaan | Nilai bawaan |
| --- | --- | --- |
| `TIKTOK_COOKIE` | Header request Cookie TikTok dalam satu baris | Belum disetel |
| `TIKTOK_PROXY` | URL proxy untuk request | Belum disetel |
| `TIKTOK_TEST_USERNAME` | Username untuk test profil dan feed | `tobz2k19` |
| `TIKTOK_TEST_KEYWORD` | Kata kunci untuk test pencarian | `call of duty` |
| `TIKTOK_TEST_MUSIC` | ID atau URL musik TikTok | `6771810675950880769` |
| `TIKTOK_TEST_PLAYLIST` | ID atau URL playlist TikTok | `7511644672511626004` |
| `TIKTOK_TEST_COLLECTION` | ID atau URL koleksi TikTok | `7507916135931218695` |
| `TIKTOK_TEST_VIDEO_URL` | URL video untuk test komentar dan penyedia unduhan | Belum disetel |

Lihat [format cookie di panduan CLI](cli.md#cookie-sesi) dan [panduan kontribusi](../../CONTRIBUTING.md) untuk proses pull request.
