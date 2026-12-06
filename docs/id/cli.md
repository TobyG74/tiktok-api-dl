# Referensi CLI

[English](../en/cli.md) · **Bahasa Indonesia** · [简体中文](../zh-CN/cli.md) · [README](../../README.id.md)

## Instalasi dan bantuan

Gunakan Node.js 22.19.0 atau yang lebih baru. Jalankan `npx tiktokdl` jika paket terpasang secara lokal. Dari checkout repositori, jalankan `npm run build` lalu `node dist/cli/index.js --help`.

```bash
npm install -g @tobyg74/tiktok-api-dl
npx playwright install chromium
tiktokdl --help
tiktokdl search video --help
```

## Perintah

Angka dalam tanda kurung menunjukkan nilai bawaan. Jalankan `tiktokdl <command> --help` untuk melihat opsi pendek dan nama argumen.

| Perintah | Kegunaan | Opsi |
| --- | --- | --- |
| `download <urls...>` | Simpan media dari satu atau beberapa URL, termasuk playlist atau koleksi | `--output`, `--version` (v1), `--proxy`, `--count` (20) |
| `downloadmusic <idOrUrl>` | Simpan audio dari tautan musik TikTok atau ID numerik. Memerlukan cookie | `--output`, `--proxy` |
| `search user <keyword>` | Cari pengguna. Memerlukan cookie | `--page` (1), `--proxy` |
| `search video <keyword>` | Cari video. Memerlukan cookie | `--page` (1), `--proxy` |
| `search live <keyword>` | Cari siaran langsung. Memerlukan cookie | `--page` (1), `--proxy` |
| `stalk <username>` | Baca profil pengguna | `--proxy` |
| `getuserposts <username>` | Tampilkan postingan pengguna | `--limit` (5), `--cookie`, `--proxy` |
| `getuserliked <username>` | Tampilkan video yang disukai. Memerlukan cookie | `--limit` (5), `--cookie`, `--proxy` |
| `getuserreposts <username>` | Tampilkan postingan yang dibagikan ulang | `--limit` (5), `--cookie`, `--proxy` |
| `getvideocomments <videoUrl>` | Baca komentar video | `--limit` (10), `--proxy` |
| `collection <idOrUrl>` | Tampilkan item dalam koleksi | `--page` (1), `--count` (5), `--proxy` |
| `playlist <idOrUrl>` | Tampilkan item dalam playlist | `--page` (1), `--count` (5), `--proxy`, `--raw` |
| `trending` | Tampilkan konten atau kreator yang sedang tren | `--creators`, `--proxy`, `--raw` |
| `getmusicdetail <idOrUrl>` | Baca metadata musik | `--proxy`, `--raw` |
| `getmusicvideos <idOrUrl>` | Tampilkan video yang menggunakan suatu musik | `--page` (1), `--count` (30), `--proxy`, `--raw` |
| `cookie set <value>` | Simpan cookie sesi |  |
| `cookie get` | Tampilkan cookie tersimpan |  |
| `cookie delete` | Hapus cookie tersimpan |  |

`download` dan `downloadmusic` menyimpan file ke direktori unduhan platform, biasanya `~/Downloads`. Gunakan `--output` untuk memilih lokasi lain. Untuk playlist atau koleksi, `download` mengambil halaman pertama, dan `--count` menentukan jumlah item yang diminta. Permintaan playlist dibatasi hingga 20 item. `--version` menerima `v1`, `v2`, atau `v3`.

Pada perintah yang mendukungnya, `--raw` mencetak `result` dari library sebagai JSON. Pesan progres dapat muncul bersama JSON. Perintah unduh memakai `--proxy` untuk request metadata. Transfer file mengakses URL media secara langsung.

## Cookie sesi

1. Masuk ke TikTok di browser.
2. Buka tab **Network** di DevTools, muat ulang TikTok, lalu pilih request ke `www.tiktok.com`. Salin nilai request header `Cookie`.
3. Isi `TIKTOK_COOKIE` di sesi terminal atau gunakan `tiktokdl cookie set` dengan mengganti nilai contoh. Setelah itu, jalankan perintah pencarian atau unduh musik.

```bash
tiktokdl cookie set "name=value; other=value"
tiktokdl cookie delete
```

`cookie set` menyimpan nilai ke `~/.tiktok-api/cookies.json`. CLI memakai `TIKTOK_COOKIE` jika variabel itu disetel, dan membaca cookie tersimpan jika tidak. `getuserposts`, `getuserliked`, dan `getuserreposts` dapat memakai nilai pengganti lewat `--cookie`. `cookie get` menampilkan nilai tersimpan sebagai teks. Jauhkan cookie asli dari log, tangkapan layar, dan riwayat terminal yang dibagikan. `cookie delete` menghapus nilai tersimpan. Hapus juga variabel `TIKTOK_COOKIE` jika sebelumnya disetel.

## Contoh

Ganti `USERNAME` dan `VIDEO_ID` dengan bagian dari URL video TikTok. Atur cookie sebelum menjalankan `downloadmusic`, `getuserliked`, atau `search`.

```bash
tiktokdl download "https://www.tiktok.com/@USERNAME/video/VIDEO_ID" --output ./downloads
tiktokdl downloadmusic 6771810675950880769 --output ./downloads
tiktokdl search video "call of duty" --page 2
tiktokdl getuserposts tobz2k19 --limit 3
tiktokdl getuserliked tobz2k19 --limit 3
tiktokdl playlist 7511644672511626004 --page 2 --count 5
tiktokdl getmusicvideos 6771810675950880769 --count 5 --raw
tiktokdl trending --creators
```

## Pemecahan masalah

| Gejala | Yang perlu diperiksa |
| --- | --- |
| Perintah `tiktokdl` tidak ditemukan | Gunakan `npx tiktokdl --help` setelah instalasi lokal atau pastikan direktori bin global npm ada di PATH. |
| Executable Chromium tidak ditemukan | Jalankan `npx playwright install chromium` dengan akun sistem operasi yang menjalankan perintah. |
| Cookie wajib atau tidak valid | Salin header `Cookie` baru dari sesi TikTok dan periksa apakah `TIKTOK_COOKIE` menggantikan nilai tersimpan. |
| Respons kosong dengan HTTP 200 | Buka konten di browser dengan akun dan jaringan yang sama. Pakai cookie yang aktif jika perintah menerima sesi. |
| Transfer file gagal saat memakai proxy | Pastikan jaringan dapat menjangkau URL media. Opsi proxy berlaku untuk request metadata. |
