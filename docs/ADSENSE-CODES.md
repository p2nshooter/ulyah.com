# Kode AdSense semua situs (ditulis manual)

Sumber kebenaran untuk kode AdSense setiap domain. Isinya ketiga cuplikan
persis seperti yang diberikan Google: script loader, baris ads.txt, dan tag
meta. Tag meta ditulis lengkap untuk setiap domain, termasuk yang tidak
ikut ditempel pemilik.

Situs di `sites/` juga punya salinan di `sites/<domain>/ADSENSE.txt`.
`sites/_engine/check.mjs` menolak deploy kalau hasil build berbeda satu
karakter saja dari file itu. Situs lain diperiksa di browser oleh
`.github/workflows/site-audit.yml`.

> **28 Des 2026 — mediabahari.id MENDAPAT KODE `ca-pub-6560360898389273`.** Pemilik: „Kasih kode ads.txt ini di media bahari
> google.com, pub-6560360898389273, DIRECT, f08c47fec0942fa0“. Situs berita Media Bahari ada di repo axtodev (`portal-berita/`,
> kode diatur di portal → Pengaturan, cadangan variabel `ADSENSE`): 1 cuplikan di halaman yang diindeks, 1 tag meta, 1 baris
> ads.txt. Domain lain tidak berubah.

> **25 Des 2026 — xdaily.xyz dan odaily.xyz beriklan lagi dengan `ca-pub-4906992051458194`** (akun yang sama dengan luaja.com):
> 1 cuplikan, 1 tag meta, 1 baris ads.txt. Domain lain tidak berubah.

> **23 Des 2026 — ulyah.com, tilawa.de dan dawa.im PINDAH ke `ca-pub-6560360898389273`.** Pemilik: „Klo ada kode
> AdSense lain di hapus aja“. Kelima situs utama (ulyah.com, tilawa.de, dawa.im, xad.es, 1fr.fr) kini satu akun:
> 1 cuplikan, 1 tag meta, 1 baris ads.txt. Domain lain tidak berubah.

> **16 Des 2026 — axto.io MENDAPAT KODE BARU (domain ke-10).** Pemilik: „Masukin ini untuk verifikasi ads.txt AdSense axto.io“
> dengan `google.com, pub-5928074389292014, DIRECT, f08c47fec0942fa0`. axto.io beriklan dengan akun `ca-pub-5928074389292014`
> (akun yang sama dengan yapida.sch.id, ulyah.com, xaa.es): 1 baris ads.txt, 1 tag meta di setiap halaman, 1 cuplikan kode di
> halaman yang diindeks (tidak di 404, halaman pengganti, portal). Kodenya ada di repo axto, `ops/statis/adsense.mjs`.
> Pemilik, hari yang sama: app-ads.txt milik AdMob & toko Amazon **tidak** ditaruh di website — itu untuk SDK/APK/AAB aplikasi
> (dicabut dari situs-situs yang tadinya menyajikannya).

> **7 Des 2026 — BERLAKU SEKARANG: SATU AKUN PER DOMAIN, 9 DOMAIN SAJA. DOMAIN LAIN DIBERSIHKAN TOTAL.** Pemilik (berkas
> „Baca ini untuk adsense“): „Tolong Gunakan Code ini aja … Kode adsense lain selain kode2 ini di website yg di cantumi
> tolong di hapus … cukup 1 kode adsense aja di setiap domain yg tercantum … Sisa domain yg lain yg tidak di cantumkan kode
> adsense nya di bersihkan total untuk nunggu di berikan kode baru“.
>
> | Domain | Akun |
> |---|---|
> | jenius.es | `ca-pub-6701063918838796` |
> | 1fr.fr, xad.es, ulyah.com, tilawa.de, dawa.im | `ca-pub-6560360898389273` ¹ |
> | luaja.com | `ca-pub-4906992051458194` |
> | yapida.sch.id, xaa.es | `ca-pub-5928074389292014` |
>
> ¹ Di berkas pemilik, baris ads.txt kelompok ini `pub-6560360898389273`, tetapi cuplikan & tag meta di bawahnya menyalin
> `ca-pub-6701063918838796` dari kelompok pertama. Dipakai `6560360898389273` (baris ads.txt yang berbeda dari kelompok lain)
> untuk ketiganya — dilaporkan ke pemilik untuk dikonfirmasi.
>
> - Setiap domain beriklan: **1 cuplikan kode, 1 tag meta, 1 baris ads.txt** (`adsense-stack.json`: `stack` kosong,
>   `loaders` = `primary`).
> - Semua domain lain (`adsense-stack.json` → `none`, termasuk axto.dev, axto.us, xscan.es, ascan.es, oldco.in,
>   profity.in, jai.lat, lie.skin dan semua situs di `sites/`): **tanpa cuplikan, tanpa tag meta, tanpa ads.txt**.
> - Diperiksa `sites/_engine/check.mjs`, `scripts/check-ads.ts`, `scripts/site-audit.mjs` (verdict `OK cleared`).
> - Daftar lengkap per domain: `docs/ADSENSE-SEMUA-DOMAIN.txt`.

> **27 Nov 2026 — digantikan 7 Des 2026: 5 AKUN, 5 CUPLIKAN KODE DI SETIAP HALAMAN.** Pemilik: „Website masih blm di otorisasi jg,
> coba pasang cuplikan adsensenya, krn check box nya bergeser ke cuplikan adsense … adsense buatin meta tag, ads.txt dan
> cuplikan adsense … bikinin cuplikanya manual“, dengan lima cuplikan ini ditempel manual:
>
> ```
> <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5928074389292014"
>      crossorigin="anonymous"></script>
>
> <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6560360898389273"
>      crossorigin="anonymous"></script>
>
> <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4906992051458194"
>      crossorigin="anonymous"></script>
>
> <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6701063918838796"
>      crossorigin="anonymous"></script>
>
> <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5092800160376210"
>      crossorigin="anonymous"></script>
>
> ```
>
> - `adsense-stack.json` → `"loaders": "all"`: setiap halaman setiap domain kini memuat **5 cuplikan kode** (satu per akun,
>   akun utama domain itu lebih dulu), **5 tag meta** dan **5 baris ads.txt** — jadi setiap akun bisa memverifikasi situs
>   dengan metode mana pun yang dicentang di AdSense (cuplikan kode, tag meta, atau ads.txt).
> - Auto ads berjalan lewat cuplikan pertama (akun utama); cuplikan berikutnya ada untuk verifikasi.
> - Diperiksa: `sites/_engine/check.mjs` (5 cuplikan, akun utama dulu, cocok dengan `sites/<domain>/ADSENSE.txt`),
>   `scripts/check-ads.ts` (apps/web `AD_LOADERS`), uji jenius/luaja/yapida/xscan, langkah cek live di setiap workflow deploy,
>   dan `scripts/site-audit.mjs` (WRONG bila ada cuplikan yang hilang atau akun utama tidak di depan).

> **24 Nov 2026 — digantikan 27 Nov 2026 (cuplikan): 5 AKUN.** Pemilik: „setiap domain pasang 5 kode adsense ini aja + bikinin tag meta nya,
> hapus kode adsense yg lain … pastikan sampai live“:
>
> ```
> google.com, pub-4906992051458194, DIRECT, f08c47fec0942fa0
> google.com, pub-6560360898389273, DIRECT, f08c47fec0942fa0
> google.com, pub-5928074389292014, DIRECT, f08c47fec0942fa0
> google.com, pub-6701063918838796, DIRECT, f08c47fec0942fa0
> google.com, pub-5092800160376210, DIRECT, f08c47fec0942fa0
> ```
>
> - Setiap domain (44, termasuk axto.io dan semua repositori mitra): **5 tag meta, 5 baris ads.txt, 1 loader** (akun utama
>   domain itu tidak berubah — salah satu dari lima). Akun lain tidak boleh ada; `scripts/site-audit.mjs` melaporkan WRONG.
> - Cuplikan akun baru ke-5: loader
>   `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5092800160376210" crossorigin="anonymous"></script>`
>   (hanya dipakai bila akun ini dijadikan akun utama sebuah domain; saat ini tidak ada) ·
>   `<meta name="google-adsense-account" content="ca-pub-5092800160376210">` · `google.com, pub-5092800160376210, DIRECT, f08c47fec0942fa0`
> - Daftar per domain: `docs/ADSENSE-SEMUA-DOMAIN.txt` (ditulis `scripts/adsense-summary.mjs` dari `adsense-stack.json`).

> **22 Nov 2026 (lanjutan) — digantikan 24 Nov 2026: 4 AKUN.** Pemilik: „Tamabahin kode adsense ini di semua web
> google.com, pub-6701063918838796, DIRECT, f08c47fec0942fa0“ → `ca-pub-6701063918838796` menjadi akun tumpukan ke-4.
>
> - Setiap domain sekarang: **4 tag meta, 4 baris ads.txt, 1 loader** (akun utama domain itu tidak berubah).
> - Cuplikan akun ke-4:
>   - `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6701063918838796" crossorigin="anonymous"></script>`
>     · `<meta name="google-adsense-account" content="ca-pub-6701063918838796">` · `google.com, pub-6701063918838796, DIRECT, f08c47fec0942fa0`
>   (loader di atas hanya dipakai bila akun ini dijadikan akun utama sebuah domain; saat ini tidak ada).
> - Berlaku juga di axto.io dan semua repositori mitra (guardian-ai, xaa, axtodev, oldco.in, profity.in, Jai, Lie, axto.us).
> - Pemilik, hari yang sama: „Hapus yg tadi adsense tumpuk yg belum sempet d hapus, sisakan 4 kode adsense“ → hanya 4 akun ini
>   yang boleh ada di situs mana pun; akun lain yang masih tersisa di live dihapus (site-audit menandainya **WRONG**).

> **22 Nov 2026 — (riwayat) HANYA 3 AKUN.** Pemilik: „Tolong hapus seluruh kode adsense tumpuk dan meta tag nya
> di seluruh website d seluruh repo, sisakan 3 adsense saja, masukan ke 3 kode ini jg ke axto.io“ —
> `pub-6560360898389273`, `pub-4906992051458194`, `pub-5928074389292014`.
>
> - Setiap domain sekarang: **3 tag meta, 3 baris ads.txt, 1 loader** (akun utama domain itu, salah satu dari ketiganya).
>   Semua akun lain (termasuk akun "keep" lama) **dihapus** dari semua situs. Daftar `keep` di `adsense-stack.json` kosong.
> - Akun utama per domain: `adsense-stack.json` → `primary`; cuplikan lengkap per domain: `docs/ADSENSE-SEMUA-DOMAIN.txt`.
> - Cuplikan ketiga akun:
>   - `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6560360898389273" crossorigin="anonymous"></script>`
>     · `<meta name="google-adsense-account" content="ca-pub-6560360898389273">` · `google.com, pub-6560360898389273, DIRECT, f08c47fec0942fa0`
>   - `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4906992051458194" crossorigin="anonymous"></script>`
>     · `<meta name="google-adsense-account" content="ca-pub-4906992051458194">` · `google.com, pub-4906992051458194, DIRECT, f08c47fec0942fa0`
>   - `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5928074389292014" crossorigin="anonymous"></script>`
>     · `<meta name="google-adsense-account" content="ca-pub-5928074389292014">` · `google.com, pub-5928074389292014, DIRECT, f08c47fec0942fa0`
> - `scripts/site-audit.mjs` kini juga menandai **WRONG** bila masih ada tag meta, baris ads.txt, atau loader akun lama.
> - dawa.es bukan milik pemilik — tidak disentuh. Repositori mitra (guardian-ai, xaa, axtodev, oldco.in, profity.in, Jai,
>   Lie, axto.us) membawa salinan sendiri dan harus diubah di repositorinya masing-masing.
> - Bagian di bawah ini adalah **riwayat**.

> **7 Nov 2026 — BERLAKU SEKARANG: 16 AKUN DITUMPUK DI SETIAP DOMAIN.** Pemilik: „Tolong kode2 adsense ini di
> tumpuk aja di dusun yg rapih agar tidak saling bentrok dan tidak melanggar kebijakan adsense, maksudnya 1 website
> memakai beberapa kode adsense dari akun yg berbeda buatkan cuplikan adsense, ads.txt dan tag metanya“, „Untuk kode
> adsense domain ini, kode adsense yg sudah ada biarkan saja, jgn di hapus, tambahin dengan kode adsense baru“ (axto.us,
> rubiy.de, xad.es, zolun.de, dawo.es, zuvik.de, crone.skin, lie.skin, qkb.es, rough.lat, saved.lat) dan „Domain yg lain
> kode adsensenya boleh di hapus ikuti dengan perintah terbaru“.
>
> - **Sumber tunggal:** `adsense-stack.json` di akar repo ini (16 akun, akun utama per domain, daftar keep).
> - **Daftar lengkap per domain** (loader, semua tag meta, semua baris ads.txt): `docs/ADSENSE-SEMUA-DOMAIN.txt`,
>   dibuat ulang dengan `node scripts/adsense-summary.mjs`.
> - **Cara menumpuk:** satu baris ads.txt dan satu tag meta per akun; **satu loader** per halaman (akun utama), karena
>   Google mengabaikan tag kepala AdSense kedua di halaman yang sama. Auto ads saja.
> - **8 Nov 2026:** „skrg tambahin 1 kode adsense lg ke semuanya situsnya … google.com, pub-8212039662308316, DIRECT,
>   f08c47fec0942fa0“ → akun ke-17 di semua domain; zufiq.de masuk tumpukan dengan kodenya sendiri sebagai loader.
>   Cuplikan akun ke-17: loader `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8212039662308316" crossorigin="anonymous"></script>`
>   (hanya dipakai bila akun ini dijadikan akun utama sebuah domain), tag meta
>   `<meta name="google-adsense-account" content="ca-pub-8212039662308316">`, baris ads.txt
>   `google.com, pub-8212039662308316, DIRECT, f08c47fec0942fa0`.
> - **8 Nov 2026 (lanjutan):** akun ke-18 s.d. ke-21 — pub-4504974645924459, pub-6284085719914185, pub-7345352440829958,
>   pub-5254913739159445 — di semua domain (tag meta + baris ads.txt, loader tidak berubah). 1ft.fr bukan domain pemilik
>   (dihapus pemilik di AdSense). `docs/ADSENSE-BLUEPRINT.md` §23.6.
> - **14 Nov 2026:** „Masukin kode adsense ini juga di semua website google.com, pub-6701063918838796, DIRECT,
>   f08c47fec0942fa0“ → akun ke-22 di semua domain. Cuplikan: loader
>   `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6701063918838796" crossorigin="anonymous"></script>`
>   (hanya dipakai bila akun ini dijadikan akun utama sebuah domain), tag meta
>   `<meta name="google-adsense-account" content="ca-pub-6701063918838796">`, baris ads.txt
>   `google.com, pub-6701063918838796, DIRECT, f08c47fec0942fa0`. Hari yang sama: **yapida.sch.id** masuk daftar (akun
>   utama `ca-pub-8212039662308316`, 22 akun). `docs/ADSENSE-BLUEPRINT.md` §23.7.
> - **14 Nov 2026 (luaja.com):** „Gunakan website luaja.com … untuk pendaftaran adsense“ → **luaja.com** masuk daftar dengan
>   akun utama `ca-pub-6701063918838796` (22 akun, Worker `luaja-com`, folder `luaja/`). Loader
>   `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6701063918838796" crossorigin="anonymous"></script>`,
>   tag meta `<meta name="google-adsense-account" content="ca-pub-6701063918838796">` (+ 21 tag meta akun tumpukan), baris
>   ads.txt `google.com, pub-6701063918838796, DIRECT, f08c47fec0942fa0` (+ 21 baris tumpukan). `docs/LUAJA-BLUEPRINT.md`.
> - Bagian-bagian di bawah ini adalah **riwayat** sebelum 7 Nov 2026.

> **4 Okt 2026, SATU AKUN UNTUK SEMUA.** Pemilik: "sy mau focus jadi 1 akun
> saja… Ubah seluruh website ini kode AdSense, ads.txt & tag meta nya" dan
> "xad.es & xaa.es … samain … yg jgn di sentuh adalah dawa.es karena bukan
> milik sy lagi". Mulai hari ini **semua situs pemilik memakai
> `ca-pub-5693981744147503`**. Satu-satunya pengecualian adalah **dawa.es**:
> bukan milik pemilik lagi, jadi kodenya dibiarkan apa adanya dan tidak boleh
> disentuh oleh perubahan apa pun.

> **10 Okt 2026, pembagian akun baru dari pemilik.** Pesan pemilik (berurutan):
> 1. „axto.dev, axto.us, rubiy.de, dawo.es, zevok.de, zufiq.de … kode adsense nya
>    ca-pub-2990015102981265“, lalu koreksi: „Maaf di rubah… Untuk 4 website ini, kode
>    adsense nya make ini ca-pub-5693981744147503: axto.dev, dawo.es, zevok.de, zufiq.de“.
>    Jadi **axto.us dan rubiy.de → ca-pub-2990015102981265**; axto.dev, dawo.es, zevok.de,
>    zufiq.de kembali ke akun utama.
> 2. Domain baru: **jai.lat → ca-pub-6019445914743449, dai.lat → ca-pub-8469557036744946,
>    pab.lat → ca-pub-6146217038829045, rough.lat → ca-pub-5944786950535069,
>    rough.es → ca-pub-5693981744147503**.
> 3. **11 Okt 2026:** „xad.es kode adsense nya ganti dengan ini, buatin jg ads.txt dan tag
>    metanya“ → **xad.es → ca-pub-5517446616694631** (loader, ads.txt dan tag meta dari satu
>    konstanta di `apps/web/src/lib/ad-config.ts`).
> 4. **11 Okt 2026:** „ini jg ubah buatin jg ads.txt dan tag metanya zolun.de“ → **zolun.de →
>    ca-pub-6016479123891586** (sebelumnya 4548005919629272; `site.json` + `ADSENSE.txt`).
> 5. **11 Okt 2026:** „ini juga ganti, buatkan jg ads.txt dan tag meta nya dawo.es“ → **dawo.es →
>    ca-pub-7349356139063654** (sebelumnya 5693981744147503; `site.json` + `ADSENSE.txt`). Bukan dawa.es:
>    dawa.es tetap tidak disentuh.
> 6. **12 Okt 2026:** „axto.dev ganti adsense nya dengan ini, dan buatkan jg ads.txt dan tag meta nya“ →
>    **axto.dev → ca-pub-2493615451319531** (sebelumnya 5693981744147503; repo axtodev: `src/lib/site.ts`
>    untuk loader dan tag meta, `public/ads.txt`; axtodev PR #18).
> 7. **12 Okt 2026:** „Lie.skin, bikin jg ads.txt dan tag meta“ + `google.com, pub-4548005919629272, DIRECT, f08c47fec0942fa0` →
>    **lie.skin → ca-pub-4548005919629272** (sebelumnya 5693981744147503; repo Lie: `src/lib/site.ts` untuk loader dan
>    tag meta, `public/ads.txt`; Lie PR #7).
> 8. **13 Okt 2026 (urgent):** „Tolong ubah cuplikan kode adsense, ads.txt dan tag meta profity.in dengan kode ini“ +
>    `google.com, pub-5944786950535069, DIRECT, f08c47fec0942fa0` → **profity.in → ca-pub-5944786950535069**
>    (sebelumnya 5693981744147503; repo profity.in: `src/app/layout.tsx` untuk loader, tag meta dan metadata,
>    `public/ads.txt`; profity.in PR #9, redeploy lewat `deploy-partner-sites.yml`).
> 9. **14 Okt 2026 (urgent):** „Tolong ganti ke 5 situs ini dengan kode adsense ini dan buatkan cuplikan adsense dan tag
>    metanya" + `google.com, pub-6908951782430508, DIRECT, f08c47fec0942fa0` → **axto.io, xaa.es, rough.es, ulyah.com dan
>    1fr.fr → ca-pub-6908951782430508** (sebelumnya 5693981744147503). ulyah.com + 1fr.fr: `apps/web/src/lib/ad-config.ts`;
>    rough.es: `site.json` + `ADSENSE.txt`; axto.io: repo guardian-ai; xaa.es: repo xaa. tilawa.de tetap di akun utama.
> 10. **17–19 Okt 2026 (urgent, "dahulukan seluruh perubahan adsense"):** „Tolong ganti kode adsense domain2 ini, dan buatkan
>    cuplikan adsense, ads.txt & tag meta nya“ → **zuvik.de → ca-pub-4613976964728693, zufiq.de → 9338499658056112,
>    tilawa.de → 6908951782430508, zavik.de → 5254913739159445, byoy.de → 1768325549147657, qkb.es → 6284085719914185,
>    qarf.de → 4304267428455702, xko.es → 4906992051458194, zevok.de → 6560360898389273, qurm.de → 8212039662308316**.
>    Disusul: **oldco.in → ca-pub-2493615451319531** (urutan pesan: 9666205248809954 → 6293576511807510 →
>    2493615451319531, yang terakhir berlaku; **20 Okt diganti lagi ke ca-pub-6293576511807510**), **lie.skin →
>    ca-pub-9666205248809954**, **axto.dev → ca-pub-6381187608934514** (urutan pesan: 8212039662308316 → 6284085719914185 →
>    6381187608934514, yang terakhir berlaku), **pab.lat → ca-pub-7250589269548267** (sempat 1768325549147657), dan dua
>    situs baru **saved.lat → ca-pub-4548005919629272** (sempat 9433622530024776) dan **crone.skin →
>    ca-pub-9433622530024776**. Semua kode di bawah adalah yang terakhir diberikan pemilik.
> 11. **20 Okt 2026:** „Ubah kode adsense termasuk ads.txt, tag meta dan cuplikan adsense nya“ →
>    **profity.in → ca-pub-2493615451319531** (sebelumnya 5944786950535069; repo profity.in: `src/app/layout.tsx` +
>    `public/ads.txt`), **byoxy.de → ca-pub-6146217038829045** (sebelumnya 5693981744147503) dan **rough.es →
>    ca-pub-4504974645924459** (sebelumnya 6908951782430508; keduanya `site.json` + `ADSENSE.txt`).
> 12. **20 Okt 2026:** „Ubah kode adsense tilawa.de & 1fr.fr google.com, pub-7345352440829958, DIRECT, f08c47fec0942fa0“,
>    disusul „1fr.fr make kode ini google.com, pub-5928074389292014, DIRECT, f08c47fec0942fa0“ → **tilawa.de →
>    ca-pub-7345352440829958** dan **1fr.fr → ca-pub-5928074389292014** (keduanya sebelumnya 6908951782430508;
>    `apps/web/src/lib/ad-config.ts`, loader + tag meta + route /ads.txt dari satu konstanta per tenant).
> 13. **26 Okt 2026:** „Untuk 5 domain ini kode adsense nya ulyah.com 1fr.fr Tilawa.de axto.io xaa.es google.com,
>    pub-8991272269211824, DIRECT, f08c47fec0942fa0“ → **ulyah.com, 1fr.fr, tilawa.de, axto.io dan xaa.es →
>    ca-pub-8991272269211824**. Situs baru: velnixo.de 7345352440829958, zoevian.de 5928074389292014, nexvilo.de
>    6908951782430508, odaily.xyz 9221781326457936 (sempat 8991272269211824), xdaily.xyz 5693981744147503 (sempat
>    8991272269211824) dan dawa.im 8991272269211824 (salinan dawa.es). „Hati2 jgn sampe ads.txt hilang2an.“
> 14. **31 Okt 2026** (pesan pemilik berurutan, yang terakhir berlaku): „Tolong ubah kode adsense situs2 ini" (1fr.fr,
>    ulyah.com, dawa.im, tilawa.de) „google.com, pub-5092800160376210", lalu 1fr.fr + dawa.im „ganti dengan kode ini
>    google.com, pub-9354298681597606", lalu „ini ganti kode adsense nya jd ini rough.lat Saved.lat google.com,
>    pub-9246828178432700 · 1fr.fr jd ini google.com, pub-4548005919629272 · Tilawa.de google.com, pub-5944786950535069 ·
>    xaa.es google.com, pub-6284085719914185" → **ulyah.com → ca-pub-5092800160376210, dawa.im → ca-pub-9354298681597606,
>    1fr.fr → ca-pub-4548005919629272, tilawa.de → ca-pub-5944786950535069, rough.lat dan saved.lat →
>    ca-pub-9246828178432700, xaa.es → ca-pub-6284085719914185** (semuanya sebelumnya 8991272269211824, kecuali rough.lat
>    5944786950535069 dan saved.lat 4548005919629272 — dua kode yang kini dipakai tilawa.de dan 1fr.fr). Perubahan dai.lat
>    (9653574958783349), jai.lat (2271696914011881) dan pab.lat (3121033501099075) yang sempat diminta **dibatalkan**
>    pemilik („rubah kode adsense ini di batalkan ya"): kodenya tetap.
> 15. **2 Nov 2026:** „Masukin kode adsense dan bikinin cuplikan dan tag meta nya jg beserta ads.txt google.com,
>    pub-9354298681597606, DIRECT, f08c47fec0942fa0" → situs baru **xscan.es → ca-pub-9354298681597606** (akun yang sama
>    dengan dawa.im). xscan.es adalah AI Content Analyzer, Worker `detektor-artikel` (folder `detektor-artikel/`):
>    tag meta, loader dan `/ads.txt` dari satu konstanta `ADSENSE_PUB` di `detektor-artikel/src/pages/ui.ts`. Loader hanya
>    di halaman publik yang bisa diindeks (bukan portal member/admin, login, 404). Selama zona xscan.es belum aktif di
>    Cloudflare, situsnya hidup di https://detektor-artikel.axto.workers.dev dengan kode yang sama.
> byodd.de, qulen.de dan zolun.de tetap dengan akun sendiri (6 Okt). Tabel di bawah adalah
> keadaan terbaru; `scripts/site-audit.mjs` memeriksa domain live dengan angka yang sama.

| Domain | Publisher | Tempat kodenya |
|---|---|---|
| ulyah.com | ca-pub-5092800160376210 | ulyah.com · apps/web (tenant ulyah) — apps/web/src/lib/ad-config.ts + route /ads.txt — diubah pemilik 31 Okt (sebelumnya 8991272269211824) |
| axto.io | ca-pub-5928074389292014 | axto · ops/statis/adsense.mjs — kode baru dari pemilik 16 Des (dibersihkan 7 Des; sebelumnya 8991272269211824) |
| xaa.es | ca-pub-6284085719914185 | xaa · site.ts + public/ads.txt — diubah pemilik 31 Okt (sebelumnya 8991272269211824) |
| 1fr.fr | ca-pub-4548005919629272 | ulyah.com · apps/web (tenant 1fr) — apps/web/src/lib/ad-config.ts + route /ads.txt — diubah pemilik 31 Okt (sebelumnya 8991272269211824) |
| axto.us | ca-pub-2990015102981265 | axto.us · sites/axto.us (site.json + ADSENSE.txt) — diubah pemilik 10 Okt |
| axto.dev | ca-pub-6381187608934514 | axtodev · src/lib/site.ts + public/ads.txt — diubah pemilik 19 Okt (sebelumnya ca-pub-2493615451319531) |
| jai.lat | ca-pub-6019445914743449 | Jai · site.ts + public/ads.txt — diubah pemilik 10 Okt |
| lie.skin | ca-pub-2271696914011881 | Lie · src/lib/site.ts + public/ads.txt — diubah pemilik 28 Okt (sebelumnya ca-pub-9666205248809954 sejak 19 Okt) |
| oldco.in | ca-pub-6293576511807510 | oldco.in · layout + public/ads.txt — diubah pemilik 20 Okt, kode terbaru (19 Okt: 2493615451319531; sebelumnya 6293576511807510, awalnya ca-pub-5693981744147503) |
| profity.in | ca-pub-2493615451319531 | profity.in · layout + public/ads.txt — diubah pemilik 20 Okt (sebelumnya 5944786950535069 sejak 13 Okt) |
| dawo.es | ca-pub-7349356139063654 | ulyah.com · sites/dawo.es (site.json + ADSENSE.txt) — diubah pemilik 11 Okt (sebelumnya 5693981744147503) |
| qkb.es | ca-pub-3121033501099075 | ulyah.com · sites/qkb.es (site.json + ADSENSE.txt) — diubah pemilik 28 Okt (sebelumnya ca-pub-6284085719914185 sejak 19 Okt, awalnya ca-pub-5693981744147503) |
| byodd.de | ca-pub-2228462932360966 | ulyah.com · sites/byodd.de (site.json + ADSENSE.txt) — akun sendiri sejak 6 Okt (pemilik, urgent) |
| xko.es | ca-pub-4906992051458194 | ulyah.com · sites/xko.es (site.json + ADSENSE.txt) — diubah pemilik 19 Okt (sebelumnya ca-pub-5693981744147503) |
| byoxy.de | ca-pub-6146217038829045 | ulyah.com · sites/byoxy.de (site.json + ADSENSE.txt) — diubah pemilik 20 Okt (sebelumnya 5693981744147503) |
| byoy.de | ca-pub-1768325549147657 | ulyah.com · sites/byoy.de (site.json + ADSENSE.txt) — diubah pemilik 19 Okt (sebelumnya ca-pub-5693981744147503) |
| qarf.de | ca-pub-4304267428455702 | ulyah.com · sites/qarf.de (site.json + ADSENSE.txt) — diubah pemilik 19 Okt (sebelumnya ca-pub-5693981744147503) |
| qulen.de | ca-pub-7516944260248026 | ulyah.com · sites/qulen.de (site.json + ADSENSE.txt) — akun sendiri sejak 6 Okt (pemilik, urgent) |
| qurm.de | ca-pub-8212039662308316 | ulyah.com · sites/qurm.de (site.json + ADSENSE.txt) — diubah pemilik 19 Okt (sebelumnya ca-pub-5693981744147503) |
| zavik.de | ca-pub-5254913739159445 | ulyah.com · sites/zavik.de (site.json + ADSENSE.txt) — diubah pemilik 19 Okt (sebelumnya ca-pub-5693981744147503) |
| zevok.de | ca-pub-6560360898389273 | ulyah.com · sites/zevok.de (site.json + ADSENSE.txt) — diubah pemilik 19 Okt (sebelumnya ca-pub-5693981744147503) |
| zolun.de | ca-pub-6016479123891586 | ulyah.com · sites/zolun.de (site.json + ADSENSE.txt) — akun sendiri; diganti pemilik 11 Okt (sebelumnya 4548005919629272) |
| zufiq.de | ca-pub-9338499658056112 | ulyah.com · sites/zufiq.de (site.json + ADSENSE.txt) — diubah pemilik 19 Okt (sebelumnya ca-pub-5693981744147503) |
| zuvik.de | ca-pub-4613976964728693 | ulyah.com · sites/zuvik.de (site.json + ADSENSE.txt) — diubah pemilik 19 Okt (sebelumnya ca-pub-5693981744147503) |
| dai.lat | ca-pub-8469557036744946 | ulyah.com · sites/dai.lat (site.json + ADSENSE.txt) — situs baru 10 Okt (draft sampai 40 artikel) |
| pab.lat | ca-pub-7250589269548267 | ulyah.com · sites/pab.lat (site.json + ADSENSE.txt) — diubah pemilik 19 Okt (sebelumnya ca-pub-6146217038829045) |
| rough.lat | ca-pub-9246828178432700 | ulyah.com · sites/rough.lat (site.json + ADSENSE.txt) — diubah pemilik 31 Okt (sebelumnya 5944786950535069 sejak 10 Okt) |
| rough.es | ca-pub-4504974645924459 | ulyah.com · sites/rough.es (site.json + ADSENSE.txt) — diubah pemilik 20 Okt (sebelumnya 6908951782430508 sejak 14 Okt) |
| saved.lat | ca-pub-9246828178432700 | ulyah.com · sites/saved.lat (site.json + ADSENSE.txt) — diubah pemilik 31 Okt (sebelumnya 4548005919629272 sejak 19 Okt) |
| crone.skin | ca-pub-9653574958783349 | ulyah.com · sites/crone.skin (site.json + ADSENSE.txt) — diubah pemilik 28 Okt (sebelumnya ca-pub-9433622530024776 sejak 18 Okt) |
| dawa.es | ca-pub-6371903555702163 | ulyah.com · apps/web (tenant dawa) — **bukan milik pemilik lagi, JANGAN DISENTUH** |
| tilawa.de | ca-pub-5944786950535069 | ulyah.com · apps/web (tenant tilawa) — apps/web/src/lib/ad-config.ts + route /ads.txt — diubah pemilik 31 Okt (sebelumnya 8991272269211824) |
| xad.es | ca-pub-5517446616694631 | ulyah.com · apps/web (tenant xad) — diubah pemilik 11 Okt |
| velnixo.de | ca-pub-7345352440829958 | ulyah.com · sites/velnixo.de (site.json + ADSENSE.txt) — situs baru 26 Okt |
| zoevian.de | ca-pub-5928074389292014 | ulyah.com · sites/zoevian.de (site.json + ADSENSE.txt) — situs baru 26 Okt |
| nexvilo.de | ca-pub-6908951782430508 | ulyah.com · sites/nexvilo.de (site.json + ADSENSE.txt) — situs baru 26 Okt |
| odaily.xyz | ca-pub-9221781326457936 | ulyah.com · sites/odaily.xyz (site.json + ADSENSE.txt) — situs baru 26 Okt |
| xdaily.xyz | ca-pub-5693981744147503 | ulyah.com · sites/xdaily.xyz (site.json + ADSENSE.txt) — situs baru 26 Okt |
| dawa.im | ca-pub-9354298681597606 | ulyah.com · apps/web tenant `dawaim` (`apps/web/src/lib/ad-config.ts`, Auto ads saja) — diubah pemilik 31 Okt (sebelumnya 8991272269211824) |
| xscan.es | ca-pub-9354298681597606 | ulyah.com · detektor-artikel (`src/pages/ui.ts` ADSENSE_PUB → tag meta, loader, route `/ads.txt`) — situs baru 2 Nov |

## ulyah.com

Kode dari pemilik, 31 Okt 2026 (sebelumnya ca-pub-8991272269211824).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5092800160376210"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://ulyah.com/ads.txt)

```
google.com, pub-5092800160376210, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-5092800160376210">
```

## axto.io

Kode dari pemilik, 16 Des 2026 (dibersihkan 7 Des 2026; sebelumnya ca-pub-8991272269211824).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5928074389292014"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://axto.io/ads.txt)

```
google.com, pub-5928074389292014, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-5928074389292014">
```

## xaa.es

Kode dari pemilik, 31 Okt 2026 (sebelumnya ca-pub-8991272269211824).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6284085719914185"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://xaa.es/ads.txt)

```
google.com, pub-6284085719914185, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-6284085719914185">
```

## 1fr.fr

Kode dari pemilik, 31 Okt 2026 (sebelumnya ca-pub-8991272269211824).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4548005919629272"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://1fr.fr/ads.txt)

```
google.com, pub-4548005919629272, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-4548005919629272">
```

## axto.us

Kode dari pemilik, 10 Okt 2026.

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2990015102981265"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://axto.us/ads.txt)

```
google.com, pub-2990015102981265, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-2990015102981265">
```

## axto.dev

Kode dari pemilik, 19 Okt 2026 (sebelumnya ca-pub-2493615451319531). Riwayat: Kode dari pemilik, 12 Okt 2026 (sebelumnya ca-pub-6381187608934514, 10 Okt 2026).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6381187608934514"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://axto.dev/ads.txt)

```
google.com, pub-6381187608934514, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-6381187608934514">
```

## jai.lat

Kode dari pemilik, 10 Okt 2026.

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6019445914743449"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://jai.lat/ads.txt)

```
google.com, pub-6019445914743449, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-6019445914743449">
```

## lie.skin

Kode dari pemilik, 28 Okt 2026 (sebelumnya ca-pub-9666205248809954 sejak 19 Okt). Riwayat: 19 Okt (sebelumnya ca-pub-4548005919629272); Kode dari pemilik, 12 Okt 2026 (sebelumnya ca-pub-9666205248809954).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2271696914011881"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://lie.skin/ads.txt)

```
google.com, pub-2271696914011881, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-2271696914011881">
```

## oldco.in

Kode terbaru dari pemilik, 20 Okt 2026 (19 Okt: ca-pub-2493615451319531; sebelumnya ca-pub-6293576511807510; awalnya
ca-pub-5693981744147503).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6293576511807510"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://oldco.in/ads.txt)

```
google.com, pub-6293576511807510, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-6293576511807510">
```

## profity.in

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2493615451319531"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://profity.in/ads.txt)

```
google.com, pub-2493615451319531, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-2493615451319531">
```

## dawo.es

Kode dari pemilik, 11 Okt 2026 (sebelumnya ca-pub-7349356139063654).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7349356139063654"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://dawo.es/ads.txt)

```
google.com, pub-7349356139063654, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-7349356139063654">
```

## qkb.es

Kode dari pemilik, 28 Okt 2026 (sebelumnya ca-pub-6284085719914185 sejak 19 Okt, awalnya ca-pub-5693981744147503).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3121033501099075"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://qkb.es/ads.txt)

```
google.com, pub-3121033501099075, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-3121033501099075">
```

## byodd.de

Akun sendiri, kode dari pemilik 6 Okt 2026 (urgent: "ganti semua kode AdSense … termasuk meta tag").

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2228462932360966"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://byodd.de/ads.txt)

```
google.com, pub-2228462932360966, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-2228462932360966">
```

## xko.es

Kode dari pemilik, 19 Okt 2026 (sebelumnya ca-pub-5693981744147503).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4906992051458194"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://xko.es/ads.txt)

```
google.com, pub-4906992051458194, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-4906992051458194">
```

## byoxy.de

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6146217038829045"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://byoxy.de/ads.txt)

```
google.com, pub-6146217038829045, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-6146217038829045">
```

## byoy.de

Kode dari pemilik, 19 Okt 2026 (sebelumnya ca-pub-5693981744147503). Riwayat: Satu akun dengan sembilan domain lain di daftar 4 Okt (byoy.de … zuvik.de).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1768325549147657"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://byoy.de/ads.txt)

```
google.com, pub-1768325549147657, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-1768325549147657">
```

## qarf.de

Kode dari pemilik, 19 Okt 2026 (sebelumnya ca-pub-5693981744147503). Riwayat: Satu akun dengan sembilan domain lain di daftar 4 Okt (byoy.de … zuvik.de).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4304267428455702"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://qarf.de/ads.txt)

```
google.com, pub-4304267428455702, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-4304267428455702">
```

## qulen.de

Akun sendiri, kode dari pemilik 6 Okt 2026 (urgent: "ganti semua kode AdSense … termasuk meta tag").

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7516944260248026"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://qulen.de/ads.txt)

```
google.com, pub-7516944260248026, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-7516944260248026">
```

## qurm.de

Kode dari pemilik, 19 Okt 2026 (sebelumnya ca-pub-5693981744147503). Riwayat: Satu akun dengan sembilan domain lain di daftar 4 Okt (byoy.de … zuvik.de).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8212039662308316"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://qurm.de/ads.txt)

```
google.com, pub-8212039662308316, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-8212039662308316">
```

## rubiy.de

Dihapus dari repo ini 21 Des 2026 (pemilik: „Hapus yg d ulyah, udah ga ke pake, sudah beda repo, beda CF dan beda bisnis“):
situs artikel resep `sites/rubiy.de` tidak dipakai lagi. rubiy.de kini galeri seni Rubiy di repo dan akun Cloudflare sendiri,
tanpa AdSense.

## zavik.de

Kode dari pemilik, 19 Okt 2026 (sebelumnya ca-pub-5693981744147503). Riwayat: Satu akun dengan sembilan domain lain di daftar 4 Okt (byoy.de … zuvik.de).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5254913739159445"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://zavik.de/ads.txt)

```
google.com, pub-5254913739159445, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-5254913739159445">
```

## zevok.de

Kode dari pemilik, 19 Okt 2026 (sebelumnya ca-pub-5693981744147503). Riwayat: Kode dari pemilik, 10 Okt 2026.

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6560360898389273"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://zevok.de/ads.txt)

```
google.com, pub-6560360898389273, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-6560360898389273">
```

## zolun.de

Akun sendiri, kode dari pemilik 6 Okt 2026 (urgent: "ganti semua kode AdSense … termasuk meta tag").

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6016479123891586"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://zolun.de/ads.txt)

```
google.com, pub-6016479123891586, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-6016479123891586">
```

## zufiq.de

Kode dari pemilik, 19 Okt 2026 (sebelumnya ca-pub-5693981744147503). Riwayat: Kode dari pemilik, 10 Okt 2026.

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9338499658056112"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://zufiq.de/ads.txt)

```
google.com, pub-9338499658056112, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-9338499658056112">
```

## zuvik.de

Kode dari pemilik, 19 Okt 2026 (sebelumnya ca-pub-5693981744147503). Riwayat: Satu akun dengan sembilan domain lain di daftar 4 Okt (byoy.de … zuvik.de).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4613976964728693"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://zuvik.de/ads.txt)

```
google.com, pub-4613976964728693, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-4613976964728693">
```

## dai.lat

Situs baru, kode dari pemilik 10 Okt 2026. Dibangun di `sites/dai.lat` (draft: online dengan noindex + tag AdSense sampai 40 artikel).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8469557036744946"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://dai.lat/ads.txt)

```
google.com, pub-8469557036744946, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-8469557036744946">
```

## pab.lat

Kode dari pemilik, 19 Okt 2026 (sebelumnya ca-pub-6146217038829045). Riwayat: Situs baru, kode dari pemilik 10 Okt 2026. Dibangun di `sites/pab.lat` (draft: online dengan noindex + tag AdSense sampai 40 artikel).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7250589269548267"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://pab.lat/ads.txt)

```
google.com, pub-7250589269548267, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-7250589269548267">
```

## rough.lat

Kode dari pemilik, 31 Okt 2026, sama dengan saved.lat (sebelumnya ca-pub-5944786950535069 sejak 10 Okt). Dibangun di `sites/rough.lat`.

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9246828178432700"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://rough.lat/ads.txt)

```
google.com, pub-9246828178432700, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-9246828178432700">
```

## rough.es

Kode dari pemilik 20 Okt 2026 (sebelumnya 6908951782430508 sejak 14 Okt; situs dibangun 10 Okt di `sites/rough.es`).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4504974645924459"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://rough.es/ads.txt)

```
google.com, pub-4504974645924459, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-4504974645924459">
```

## saved.lat

Kode dari pemilik, 31 Okt 2026, sama dengan rough.lat (sebelumnya ca-pub-4548005919629272 sejak 19 Okt). Dibangun di `sites/saved.lat`.

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9246828178432700"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://saved.lat/ads.txt)

```
google.com, pub-9246828178432700, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-9246828178432700">
```

## crone.skin

Kode dari pemilik, 28 Okt 2026 (sebelumnya ca-pub-9433622530024776, situs baru 18 Okt).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9653574958783349"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://crone.skin/ads.txt)

```
google.com, pub-9653574958783349, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-9653574958783349">
```

## dawa.es

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6371903555702163"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://dawa.es/ads.txt)

```
google.com, pub-6371903555702163, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-6371903555702163">
```

## tilawa.de

Kode dari pemilik, 31 Okt 2026 (sebelumnya ca-pub-8991272269211824).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5944786950535069"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://tilawa.de/ads.txt)

```
google.com, pub-5944786950535069, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-5944786950535069">
```

## xad.es

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5517446616694631"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://xad.es/ads.txt)

```
google.com, pub-5517446616694631, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-5517446616694631">
```

## velnixo.de

Kode dari pemilik, 26 Okt 2026 (situs baru).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7345352440829958"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://velnixo.de/ads.txt)

```
google.com, pub-7345352440829958, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-7345352440829958">
```

## zoevian.de

Kode dari pemilik, 26 Okt 2026 (situs baru).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5928074389292014"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://zoevian.de/ads.txt)

```
google.com, pub-5928074389292014, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-5928074389292014">
```

## nexvilo.de

Kode dari pemilik, 26 Okt 2026 (situs baru).

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6908951782430508"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://nexvilo.de/ads.txt)

```
google.com, pub-6908951782430508, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-6908951782430508">
```

## odaily.xyz

Kode dari pemilik, 25 Des 2026.

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4906992051458194"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://odaily.xyz/ads.txt)

```
google.com, pub-4906992051458194, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-4906992051458194">
```

## xdaily.xyz

Kode dari pemilik, 25 Des 2026.

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4906992051458194"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://xdaily.xyz/ads.txt)

```
google.com, pub-4906992051458194, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-4906992051458194">
```

## dawa.im

Kode dari pemilik, 31 Okt 2026 (sebelumnya ca-pub-8991272269211824). dawa.im adalah anggota Spanyol ekosistem ulyah.com (tenant `dawaim` di `apps/web`, hreflang `es`); dawa.es sendiri tidak disentuh. ads.txt, tag meta dan loader dibangun dari `apps/web/src/lib/ad-config.ts`; Auto ads saja, tanpa unit manual.

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9354298681597606"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://dawa.im/ads.txt)

```
google.com, pub-9354298681597606, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-9354298681597606">
```

## xscan.es

Kode dari pemilik, 2 Nov 2026 (situs baru: AI Content Analyzer, Worker `detektor-artikel`). Akun yang sama dengan dawa.im.
Tag meta ada di setiap halaman; loader di halaman publik yang bisa diindeks; `/ads.txt` dilayani Worker dari konstanta yang
sama (`detektor-artikel/src/pages/ui.ts`). Auto ads saja, tanpa unit manual.

Cuplikan adsense

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9354298681597606"
     crossorigin="anonymous"></script>
```

Cuplikan ads.txt (https://xscan.es/ads.txt)

```
google.com, pub-9354298681597606, DIRECT, f08c47fec0942fa0
```

Tag meta

```html
<meta name="google-adsense-account" content="ca-pub-9354298681597606">
```
