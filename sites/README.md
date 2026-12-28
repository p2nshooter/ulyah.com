# sites/ — situs artikel statis (siap AdSense, siap dijual)

Setiap folder di sini adalah **satu situs lengkap** yang berdiri sendiri:

```
sites/
  _engine/            pembangun bersama (Node 22, tanpa dependensi)
    build.mjs         site.json + content/ + theme/ → dist/
    check.mjs         gerbang kesiapan AdSense + SEO (wajib lulus sebelum deploy)
    seo.mjs           audit SEO hasil build (dipanggil check.mjs; bisa dijalankan sendiri)
    icons.mjs         ikon PNG/ICO + og.png dari favicon.svg/og.svg (alat lokal, perlu Playwright)
    export.mjs        backup satu langkah → <domain>-backup-<tanggal>.tar.gz
    lib/markdown.mjs  pengubah Markdown → HTML
  dawo.es/
    site.json         identitas: nama, kepanjangan, bahasa, akun AdSense, menu, kategori
    ADSENSE.txt       tiga kode dari Google, ditulis manual: script, ads.txt, tag meta
    content/articles/ DATABASE artikel (Markdown + frontmatter)
    content/pages/    halaman wajib: tentang, kontak, privasi, cookie, aviso legal, …
    theme/            HTML (templates.mjs), CSS dan JS milik situs ini SAJA
    public/           favicon.svg/.ico, apple-touch-icon, icon-192/512, og.svg/og.png
    wrangler.jsonc    Worker statis milik situs ini
```

## Perintah

```bash
node sites/_engine/build.mjs dawo.es     # bangun ke sites/dawo.es/dist
node sites/_engine/check.mjs dawo.es     # bangun + cek syarat AdSense + SEO
node sites/_engine/seo.mjs dawo.es       # hanya audit SEO (setelah build)
node sites/_engine/icons.mjs dawo.es     # buat ulang ikon PNG + og.png setelah SVG-nya diganti
node sites/_engine/export.mjs dawo.es    # backup lengkap untuk disimpan/dijual
```

## Deploy

`.github/workflows/deploy-sites.yml` membangun, mengecek, dan men-deploy setiap
situs di folder ini setiap kali ada perubahan di `sites/` yang masuk ke `main`.

- Situs langsung online di alamat `*.workers.dev`.
- Domain (misalnya dawo.es) terpasang otomatis begitu zonanya ada di akun
  Cloudflare. Selama belum, workflow memberi peringatan, tetapi situs tetap
  online.
- Tidak ada Worker script, D1 atau R2. Situs ini tidak ikut mati kalau API
  ulyah.com, kuota D1 atau R2 bermasalah.

## Situs yang masih ditulis (`"draft": true`)

Situs yang belum selesai diberi `"draft": true` di `site.json`. Workflow
memasangnya juga, tetapi `check.mjs` hanya melaporkan syarat isi yang belum
terpenuhi. Hapus baris itu begitu situsnya lulus
`node sites/_engine/check.mjs <domain>`.

Pemilik, 28 Des 2026 (SEO): situs draf terbuka sendiri untuk Google begitu
punya 12 artikel lengkap; sebelum itu halamannya `noindex`. Topik yang masih
kosong selalu `noindex`, dan mesin artikel mengisi topik yang paling kosong
lebih dulu.

## v-deo.my.id

Domainnya ada di akun Cloudflare repo `p2nshooter/Vdeo` (pemilik, 28 Des 2026:
„kembalikan ke CF semula v-deo.my.id siapa tau worker AI di CF nya bisa ke
pake“). Naskah, tema dan mesin artikelnya di sini; `deploy-sites.yml` membuat
salinannya di workers.dev, dan `situs.yml` di repo Vdeo memasang situs itu di
domainnya setiap ada perubahan. Worker `mitra.v-deo.my.id` memberi mesin
artikel jatah gratis Workers AI akun itu.

## Menambah artikel

Buat file baru di `content/articles/` dengan nama `judul-artikel.md`:

```markdown
---
title: Judul artikel
description: Ringkasan 70–200 karakter untuk Google dan kartu artikel.
seoTitle: (opsional) judul khusus mesin pencari, maks. 60 karakter
category: slug-kategori-dari-site.json
date: 2026-10-04
---
Isi artikel dalam Markdown: ## subjudul, paragraf, - daftar, | tabel |, **tebal**.
```

Gerbang `check.mjs` menolak deploy kalau:

- jumlah artikel kurang dari 40;
- ada artikel di bawah 1.200 kata, atau rata-ratanya di bawah 1.400 kata;
- ada judul yang dobel;
- ada halaman wajib yang hilang;
- akun AdSense, ads.txt, atau tag meta tidak sama dengan `ADSENSE.txt`;
- ada jaringan iklan lain;
- ada tautan internal yang rusak;
- audit SEO (`seo.mjs`) menemukan kegagalan: `<title>` di atas 60 karakter atau dobel, meta description di
  atas 160 karakter atau dobel, canonical salah, H1 tidak tepat satu, JSON-LD rusak, sitemap tidak cocok dengan
  halaman, robots.txt tanpa baris Sitemap, ads.txt/404 hilang, atau tautan tersembunyi ke situs sendiri.

Kolom lain di frontmatter artikel (pemilik, 2 Nov 2026, `docs/ADSENSE-BLUEPRINT.md` §22):

```markdown
date: 2026-11-04        # hari artikel BENAR-BENAR terbit; tanggal di masa depan = terjadwal
updated: 2026-11-20     # (opsional) hari artikel diperbarui; tampil di atas artikel
change: Quellen ergänzt # (opsional) apa yang diperbarui; tampil di halaman riwayat
sources:                # (opsional; wajib bila site.json "sources": "required") minimal 2
  - Umweltbundesamt: Schimmel | https://www.umweltbundesamt.de/...
  - Verbraucherzentrale: Schimmel entfernen | https://www.verbraucherzentrale.de/...
```

- **Tanggal jujur.** `date:` tidak boleh dimundurkan. `check.mjs` menolak artikel bertanggal sebelum `"since"` di
  `site.json` (hari situs terbit) dan `updated` yang lebih tua dari `date`.
- **Jadwal terbit.** Artikel bertanggal di masa depan ditulis sekarang, tetapi baru dibangun, ditautkan dan masuk
  sitemap pada harinya. `deploy-sites.yml` berjalan setiap pagi dan hanya men-deploy situs yang punya artikel
  terjadwal hari itu. Artikel baru terbit 2–3 per minggu, bukan 20 sekaligus.
- **Sumber.** `sources:` dirender engine sebagai bagian „Quellen / Fuentes / Sources" di akhir artikel, dengan
  tanggal pemeriksaan terakhir.
- **Riwayat.** Engine membuat halaman `/aktualisierungen/` (de), `/novedades/` (es), `/whats-new/` (en) atau
  `/nouveautes/` (fr) dari `date`, `updated` dan `change`, dan menautkannya di footer.
- **Alat.** Halaman dengan `tool: <nama>` memuat `theme/assets/tools/<nama>.js`. Markdown halaman itu adalah versi
  statis lengkap (tabel yang bisa dibaca tanpa JavaScript); skripnya menambah bagian interaktif di atasnya.

Judul dan description untuk Google dibuat otomatis oleh engine: judul panjang dipotong di jeda kalimat terakhir yang
muat (kata kunci selalu di depan), ditambah nama situs bila masih muat; H1, og:title dan isi artikel tetap memakai
judul lengkap. Bila potongannya kurang pas, isi `seoTitle:`.

## Situs yang belum punya akun AdSense

Kosongkan atau hapus `"adsense"` di `site.json`. Situs tetap dibangun dan
online (persiapan). Begitu kode AdSense ada:

1. isi `"adsense": "ca-pub-…"` di `site.json`;
2. tulis ketiga cuplikan dari Google (script, ads.txt, tag meta) ke
   `ADSENSE.txt`. Contohnya ada di `sites/qkb.es/ADSENSE.txt`, dan daftar
   semua domain ada di `docs/ADSENSE-CODES.md`;
3. push.

`check.mjs` memastikan setiap halaman memuat tag meta dan script yang sama
persis dengan `ADSENSE.txt`, dan ads.txt berisi baris yang sama.

## Menjual sebuah situs

`node sites/_engine/export.mjs <domain>` menghasilkan satu arsip berisi engine,
folder situs, dan README cara memasangnya di akun Cloudflare pembeli. Sebelum
diserahkan, ganti `adsense` dan `trackId` di `site.json` (lihat README di dalam
arsip).

## Pita jaringan: axto.io + luaja.com (semua situs)

Perintah pemilik, 23 Nov 2026: „Promosikan axto.io dengan bahasa yg elegan, profesional dan tempat yg enak di pandang
dan NFT bergulir random misal 5-10 NFT random bergulir semua stock NFT exclusive, promosikan di seluruh website artikel,
promosikan juga luaja.com, sederhana aja, ambil animasi model di luaja.com dan tambahkan text promosi, bikin seperti
banner berjalan".

- `_engine/lib/eco.mjs` memasang satu pita di **setiap halaman setiap situs** (kedua edisi bahasa), di atas footer,
  di luar artikel. Pita ini berlabel „Aus unserem Netzwerk / De nuestra red / From our network".
- **Kartu AXTO**: teks dalam bahasa edisi, tombol ke `axto.io/en/exclusive`, dan barisan 5–10 karya acak dari
  seluruh stok eksklusif (lima koleksi × 10.000). Barisan diundi ulang setiap kali halaman dibuka oleh
  `_engine/assets/engine-eco.js`.
  - Gambar (SVG animasi milik axto.io) baru dimuat saat pita mendekati layar.
  - Gerak berhenti di luar layar, saat disorot atau difokus keyboard.
  - Dengan `prefers-reduced-motion`, barisan cukup digeser dengan tangan.
- **Banner berjalan LUAJA**: pemandu luaja.com (pose „sapa", melambai) dan teks berjalan.
  - Pemandu dibuat dari `luaja/src/pages/figure.ts` oleh `scripts/build-eco-luaja.ts`, menjadi satu SVG mandiri
    (`_engine/assets/engine-luaja.svg`, potret tertanam). Tidak ada permintaan ke luaja.com.
  - CI memastikan file ini sama dengan yang digambar luaja.com hari ini.
- Hanya dua tautan statis (AXTO, LUAJA). Karya-karya ditambahkan oleh skrip, dengan `data-nosnippet`, sehingga tidak
  ada skema tautan. Tautan tidak pernah berada di dalam artikel.
- Ini satu-satunya gaya bersama antar-situs. Gayanya berdiri sendiri (latar dan warna sendiri), sehingga tidak
  menyentuh tema mana pun.

## Aturan desain

Setiap situs punya tema "Istana Nabi Sulaiman" sendiri (docs/ADSENSE-BLUEPRINT.md
§4). Tidak ada CSS bersama antar-situs: setiap `theme/` ditulis dari nol, dengan
kelas, palet, font dan animasi menunya sendiri. Animasi Spanyol juara Piala
Dunia 2026 (§5) juga dibuat ulang di setiap tema dengan gayanya masing-masing.
