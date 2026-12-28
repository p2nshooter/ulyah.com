# Perintah pusat — 2026-12-28

Dibuat 2026-12-28 07:33 UTC oleh pusat komando (pusat/pusat.mjs). Semua mesin mengikuti pusat/perintah.json.

## Target hari ini

- Film: **6** · Artikel: **195** · Berita: **12** · Foto artikel: **300** · Karya NFT: **750**
- Naskah yang ditulis pusat pada giliran ini: 9 film dan 6 berita. Naskah siap di antrean: film aisign 0, vdeo 0, ulyah 0; berita 0

## Pembagian mesin

| Mesin | Alat | Target per hari | Kemarin | Hari ini sejauh ini | 24 jam terakhir |
|---|---|---|---|---|---|
| Pusat: perintah dan naskah | CPU GitHub | - | - | - | 0× berhasil, 0× gagal, sedang jalan |
| Film AI SIGN | Colab T4 + CPU GitHub | 2 film | 0 | 0 | 5× berhasil, 0× gagal, sedang jalan (terakhir 2026-12-28 01:22) |
| Film v-deo | Colab T4 + CPU GitHub | 2 film | 0 | 0 | 5× berhasil, 0× gagal (terakhir 2026-12-28 00:03) |
| Film ulyah.com | Colab T4 + CPU GitHub | 2 film | 0 | 0 | 3× berhasil, 0× gagal, sedang jalan (terakhir 2026-12-27 21:45) |
| Berita Media Bahari | naskah CPU pusat, ilustrasi Colab T4 | 12 berita | 4 | 3 | 5× berhasil, 2× gagal, sedang jalan (terakhir 2026-12-28 06:40) |
| Artikel harian 35 situs | Workers AI + kunci gratis | 35 artikel | 133 | 38 | 4× berhasil, 0× gagal (terakhir 2026-12-28 04:57) |
| Artikel tambahan 35 situs | Kaggle akun A, 5 lajur CPU | 150 artikel | - | - | 2× berhasil, 1× gagal (terakhir 2026-12-28 03:53) |
| Foto artikel | Colab T4 | 300 foto | - | - | 0× berhasil, 0× gagal |
| Artikel 5 situs th | Workers AI + GitHub Models | 10 artikel | 10 | 9 | 14× berhasil, 0× gagal (terakhir 2026-12-28 06:24) |
| Lukisan Paviliun | Kaggle akun B, GPU T4 x2 | 700 karya NFT | - | - | 2× berhasil, 1× gagal (terakhir 2026-12-28 01:42) |
| Salon AXTO | Workers AI | - | - | - | 3× berhasil, 0× gagal (terakhir 2026-12-28 01:07) |
| Bangun ulang situs museum | CPU GitHub | - | - | - | 7× berhasil, 2× gagal (terakhir 2026-12-28 07:31) |
| Studio Rubiy | Workers AI | 50 karya NFT | - | - | 8× berhasil, 0× gagal (terakhir 2026-12-28 07:21) |
| Pelukis alhuda | Workers AI | - | - | - | 4× berhasil, 0× gagal (terakhir 2026-12-28 05:19) |

## Pembagian GPU dan CPU

| Alat | Jenis | Keadaan | Tugas |
|---|---|---|---|
| GitHub Actions, 2 CPU pusat | CPU | aktif | perintah harian, mencari berita, menulis naskah film dan berita, memeriksa judul ganda |
| Google Colab, akun aisign | GPU T4 | aktif, tanpa batas 7 hari | gambar dan klip film aisign.my.id |
| Google Colab, akun Vdeo | GPU T4 | aktif, tanpa batas 7 hari | gambar dan klip film v-deo.my.id |
| Google Colab, akun ulyah.com | GPU T4 | aktif, tanpa batas 7 hari | gambar dan klip film ulyah.com, foto artikel 35 situs |
| Google Colab, akun axtodev | GPU T4 | aktif, tanpa batas 7 hari | Media Bahari: ilustrasi, dan menulis bila naskah pusat belum ada |
| Kaggle akun A (token ulyah.com, dipakai juga Vdeo dan aisign) | CPU | terverifikasi; GPU tidak mendapat mesin sejak 26 Des, jadi dipakai 5 lajur CPU | artikel 35 situs |
| Kaggle akun B (token th) | GPU T4 x2 | terverifikasi | lukisan Paviliun |
| Kaggle akun C dan D (token th lama) | CPU tanpa internet | belum diverifikasi | tidak dipakai: tanpa internet model tidak bisa diunduh |
| Workers AI tiap akun Cloudflare | GPU Cloudflare | aktif, 10.000 neuron per akun per hari | Rubiy, Salon AXTO, alhuda, artikel harian dan foto artikel |

## Jumlah seluruhnya

- Film publik: AI SIGN -, v-deo -, ulyah.com -
- Artikel 35 situs: 1746 (1153 dengan foto) · artikel th: 46
- Karya NFT: museum AXTO 2685, Rubiy 265

## Judul ganda

Tidak ada judul yang sama di seluruh situs dan kanal.
