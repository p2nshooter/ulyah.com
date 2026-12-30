# Perintah pusat — 2026-12-30

Dibuat 2026-12-30 12:55 UTC oleh pusat komando (pusat/pusat.mjs). Semua mesin mengikuti pusat/perintah.json.

## Target hari ini

- Film: **1** · Artikel: **90** · Berita: **100** · Foto artikel: **150** · Karya NFT: **750**
- Naskah yang ditulis pusat pada giliran ini: 0 film dan 0 berita. Naskah siap di antrean: film aisign 3; berita 12

## Pembagian mesin

| Mesin | Alat | Target per hari | Kemarin | Hari ini sejauh ini | 24 jam terakhir |
|---|---|---|---|---|---|
| Pusat: perintah dan naskah | CPU GitHub | - | - | - | 3× berhasil, 0× gagal, sedang jalan (terakhir 2026-12-30 03:34) |
| Film AI SIGN | Colab T4 + CPU GitHub | 1 film | 2 | 0 | 2× berhasil, 0× gagal, sedang jalan (terakhir 2026-12-29 22:13) |
| Film v-deo (berhenti) | Colab T4 + CPU GitHub | - | 0 | 0 | 0× berhasil, 0× gagal (terakhir 2026-12-28 10:37) |
| Film ulyah.com (berhenti) | Colab T4 + CPU GitHub | - | 0 | 0 | 0× berhasil, 0× gagal (terakhir 2026-12-28 10:44) |
| Berita Media Bahari, enam bahasa | timnya sendiri: Gemma 4, Workers AI, CPU GitHub | 100 berita | 0 | 80 | 7× berhasil, 0× gagal, sedang jalan (terakhir 2026-12-30 09:48) |
| Artikel harian 35 situs | Workers AI + kunci gratis | 20 artikel | 32 | 20 | 3× berhasil, 0× gagal (terakhir 2026-12-30 07:58) |
| Artikel tambahan 35 situs | Kaggle akun A, 5 lajur CPU | 60 artikel | - | - | 0× berhasil, 5× gagal (terakhir 2026-12-28 08:44) |
| Foto artikel | Colab T4 | 150 foto | 331 | 20 | 1× berhasil, 0× gagal (terakhir 2026-12-30 11:14) |
| Artikel 5 situs th | Workers AI + GitHub Models | 10 artikel | 15 | 16 | 17× berhasil, 0× gagal (terakhir 2026-12-30 11:47) |
| Lukisan Paviliun | Kaggle akun B, GPU T4 x2 | 700 karya NFT | 10 | 10 | 0× berhasil, 2× gagal (terakhir 2026-12-28 01:42) |
| Salon AXTO | Workers AI | - | - | - | 4× berhasil, 0× gagal (terakhir 2026-12-30 09:54) |
| Bangun ulang situs museum | CPU GitHub | - | - | - | 3× berhasil, 0× gagal (terakhir 2026-12-30 07:25) |
| Studio Rubiy | Workers AI | 50 karya NFT | 0 | - | 8× berhasil, 0× gagal (terakhir 2026-12-30 11:00) |
| Pelukis alhuda | Workers AI | - | - | - | 3× berhasil, 0× gagal (terakhir 2026-12-30 07:43) |

## Pembagian GPU dan CPU

| Alat | Jenis | Keadaan | Tugas |
|---|---|---|---|
| GitHub Actions, 2 CPU pusat | CPU | aktif | perintah harian, mencari berita, menulis naskah film dan berita, memeriksa judul ganda |
| Google Colab, akun aisign | GPU T4 | aktif, tanpa batas 7 hari | gambar dan klip film aisign.my.id |
| Google Colab, akun Vdeo | GPU T4 | siap, tanpa batas 7 hari | film v-deo.my.id; berhenti sejak 28 Des sampai autopost YouTube di aisign siap |
| Google Colab, akun ulyah.com | GPU T4 | aktif, tanpa batas 7 hari | foto artikel 35 situs; film ulyah.com berhenti sejak 28 Des sampai autopost YouTube di aisign siap |
| Google Colab, akun axtodev | GPU T4 | aktif, tanpa batas 7 hari | Media Bahari: ilustrasi bila jatah Workers AI habis |
| Kaggle akun A (token ulyah.com, dipakai juga Vdeo dan aisign) | CPU | terverifikasi; GPU tidak mendapat mesin sejak 26 Des, jadi dipakai 5 lajur CPU | artikel 35 situs |
| Kaggle akun B (token th) | GPU T4 x2 | terverifikasi | lukisan Paviliun |
| Kaggle akun C dan D (token th lama) | CPU tanpa internet | belum diverifikasi | tidak dipakai: tanpa internet model tidak bisa diunduh |
| Workers AI tiap akun Cloudflare | GPU Cloudflare | aktif, 10.000 neuron per akun per hari | Rubiy, Salon AXTO, alhuda, artikel harian dan foto artikel; akun axto.dev dan v-deo khusus Media Bahari |

## Jumlah seluruhnya

- Film publik: AI SIGN 19, v-deo -, ulyah.com -
- Artikel 35 situs: 1804 (1804 dengan foto) · artikel th: 78
- Karya NFT: museum AXTO 2710, Rubiy -

## Judul ganda

Tidak ada judul yang sama di seluruh situs dan kanal.
