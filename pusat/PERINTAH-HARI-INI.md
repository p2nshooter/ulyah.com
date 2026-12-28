# Perintah pusat — 2026-12-28

Dibuat 2026-12-28 21:33 UTC oleh pusat komando (pusat/pusat.mjs). Semua mesin mengikuti pusat/perintah.json.

## Target hari ini

- Film: **2** · Artikel: **195** · Berita: **22** · Foto artikel: **300** · Karya NFT: **750**
- Naskah yang ditulis pusat pada giliran ini: 0 film dan 8 berita. Naskah siap di antrean: film aisign 3; berita 0

## Pembagian mesin

| Mesin | Alat | Target per hari | Kemarin | Hari ini sejauh ini | 24 jam terakhir |
|---|---|---|---|---|---|
| Pusat: perintah dan naskah | CPU GitHub | - | - | - | 1× berhasil, 1× gagal, sedang jalan (terakhir 2026-12-28 12:13) |
| Film AI SIGN | Colab T4 + CPU GitHub | 2 film | 0 | 2 | 7× berhasil, 0× gagal (terakhir 2026-12-28 18:59) |
| Film v-deo (berhenti) | Colab T4 + CPU GitHub | - | 0 | 0 | 1× berhasil, 0× gagal (terakhir 2026-12-28 10:37) |
| Film ulyah.com (berhenti) | Colab T4 + CPU GitHub | - | 0 | 0 | 1× berhasil, 0× gagal (terakhir 2026-12-28 10:44) |
| Berita Media Bahari, 2 per menu | naskah CPU pusat, ilustrasi Colab T4 | 22 berita | 28 | 0 | 3× berhasil, 1× gagal (terakhir 2026-12-28 12:48) |
| Artikel harian 35 situs | Workers AI + kunci gratis | 35 artikel | 133 | 38 | 3× berhasil, 0× gagal (terakhir 2026-12-28 12:22) |
| Artikel tambahan 35 situs | Kaggle akun A, 5 lajur CPU | 150 artikel | - | - | 2× berhasil, 1× gagal (terakhir 2026-12-28 08:44) |
| Foto artikel | Colab T4 | 300 foto | - | - | 1× berhasil, 0× gagal (terakhir 2026-12-28 20:52) |
| Artikel 5 situs th | Workers AI + GitHub Models | 10 artikel | 10 | 10 | 13× berhasil, 0× gagal (terakhir 2026-12-28 16:33) |
| Lukisan Paviliun | Kaggle akun B, GPU T4 x2 | 700 karya NFT | - | - | 1× berhasil, 1× gagal (terakhir 2026-12-28 01:42) |
| Salon AXTO | Workers AI | - | - | - | 2× berhasil, 0× gagal (terakhir 2026-12-28 09:46) |
| Bangun ulang situs museum | CPU GitHub | - | - | - | 5× berhasil, 2× gagal (terakhir 2026-12-28 09:53) |
| Studio Rubiy | Workers AI | 50 karya NFT | - | - | 18× berhasil, 0× gagal (terakhir 2026-12-28 21:08) |
| Pelukis alhuda | Workers AI | - | - | - | 3× berhasil, 0× gagal (terakhir 2026-12-28 15:51) |

## Pembagian GPU dan CPU

| Alat | Jenis | Keadaan | Tugas |
|---|---|---|---|
| GitHub Actions, 2 CPU pusat | CPU | aktif | perintah harian, mencari berita, menulis naskah film dan berita, memeriksa judul ganda |
| Google Colab, akun aisign | GPU T4 | aktif, tanpa batas 7 hari | gambar dan klip film aisign.my.id |
| Google Colab, akun Vdeo | GPU T4 | siap, tanpa batas 7 hari | film v-deo.my.id; berhenti sejak 28 Des sampai autopost YouTube di aisign siap |
| Google Colab, akun ulyah.com | GPU T4 | aktif, tanpa batas 7 hari | foto artikel 35 situs; film ulyah.com berhenti sejak 28 Des sampai autopost YouTube di aisign siap |
| Google Colab, akun axtodev | GPU T4 | aktif, tanpa batas 7 hari | Media Bahari: ilustrasi, dan menulis bila naskah pusat belum ada |
| Kaggle akun A (token ulyah.com, dipakai juga Vdeo dan aisign) | CPU | terverifikasi; GPU tidak mendapat mesin sejak 26 Des, jadi dipakai 5 lajur CPU | artikel 35 situs |
| Kaggle akun B (token th) | GPU T4 x2 | terverifikasi | lukisan Paviliun |
| Kaggle akun C dan D (token th lama) | CPU tanpa internet | belum diverifikasi | tidak dipakai: tanpa internet model tidak bisa diunduh |
| Workers AI tiap akun Cloudflare | GPU Cloudflare | aktif, 10.000 neuron per akun per hari | Rubiy, Salon AXTO, alhuda, artikel harian dan foto artikel |

## Jumlah seluruhnya

- Film publik: AI SIGN 17, v-deo -, ulyah.com -
- Artikel 35 situs: 1746 (1453 dengan foto) · artikel th: 47
- Karya NFT: museum AXTO 2690, Rubiy 265

## Judul ganda

- Kapal Naga Sejahtera II Tenggelam Diterjang Ombak di Perairan Sumenep (media-bahari dan media-bahari)
