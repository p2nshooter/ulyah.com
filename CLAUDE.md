# ulyah.com and its sites — standing rules

This repository serves ulyah.com, xad.es, 1fr.fr, tilawa.de, dawa.im (`apps/web`, API in `apps/worker-api`) and the partner
sites in `sites/`. The rules below come from the owner and apply to every change.

## Storage: R2 only — never D1

Owner, 20 Oct 2026: „Catat ya baik di axto.io maupun di xaa.es, ulyah.com  xad.es 1fr.fr tilawa.de dan semua yg
membutuhkan penyimpanan, wajib ke R2, jgn pernah ke D1".

- Every record and every file of every site here is stored in **Cloudflare R2**. Never create a D1 database, never add
  a `d1_databases` binding, never add a new table, migration or query to D1, never "temporarily" use D1.
- New features store in R2 from the first commit, with the R2 Store design in `docs/R2-DATA-BLUEPRINT.md` §3 (one JSON
  object per document, create-once writes for uniqueness, compare-and-swap updates, index entries with metadata,
  append-only logs, no hot keys — R2 takes one write per second per key — and daily backups kept 35 days).
- What is still in `ulyah-db` moves out module by module (`docs/R2-DATA-BLUEPRINT.md` §5): copy with the same ids,
  check every row arrived, keep D1 read-only for 7 days, then drop the tables and finally the binding.
- Workers KV is not D1: it may hold short-lived caches and rate-limit counters only. Durable data never lives there.

## AdSense changes go first, all the way to live

Owner, 28 Oct 2026: „Ingat, selalu dahulukan sampe live dulu kode adsense, ads.txt, cuplikan adsense dan tag meta".

- An AdSense code change (any site, any repository: `sites/<domain>/site.json` + `ADSENSE.txt` here, `site.ts`/layout +
  `public/ads.txt` in the partner repositories) comes before every other task, and it is not done at the PR: merge once CI
  is green, wait for the deploy, then run `site-audit.yml` until the domain reports **OK** with the new code. Keep
  `scripts/site-audit.mjs`, `docs/ADSENSE-CODES.md` and `docs/ADSENSE-SEMUA-DOMAIN.txt` in step.
- Every report to the owner about it includes the three snippets: the loader script, the `google-adsense-account` meta tag
  and the ads.txt line (`docs/ADSENSE-BLUEPRINT.md` §1 no. 14).
- **Locked** (owner, 26 Dec 2026: „kunci kode AdSense biar jgn pernah kelepas lg, biar ga kesentuh“): a domain that has an
  account in `adsense-stack.json` "primary" keeps it. Never remove it, move it to "none" or change its account unless the
  owner asked for exactly that; then name the domain and the word "pemilik" in the commit or PR, or `kunci-adsense.yml`
  fails. Adding a new domain is always fine.

## Biaya: hanya layanan GRATIS — dikunci

Owner, 1 Dec 2026: „jangan make engine yang make biaya, inget dan kunci perintah ini, cari yang gratisan aja, pake layanan
CF yang gratisan“ · „jgn sampe ada tagihan di akun CF yang baru“.

- Never use a paid engine, API or service (no Anthropic/OpenAI/paid image or text APIs, no paid Cloudflare add-ons). Find
  the free option; when none exists, stop and tell the owner instead of spending.
- Workers AI only inside the FREE daily allocation (10,000 neurons per account per day, reset 00:00 UTC): check the
  account's real usage first (GraphQL `aiInferenceAdaptiveGroups`) and stop below the limit — never rely on an estimate.
  The old account's $5 Workers Paid plan does not include extra AI; AI overage there is a bill too.
- New Cloudflare account: no bill at all — stay inside the free tiers (Workers 100k requests/day, R2 10 GB + 1M class A +
  10M class B per month, KV 1k writes/day, D1 never).
- State the free-tier time cost (how long it takes) instead of buying speed.
- Mesin artikel (`sites/_engine/mesin-artikel.mjs`, hanya untuk situs artikel di `sites/`, bukan ulyah.com atau situs
  islami): GRATIS SAJA (pemilik, 2 Des 2026: „Mesin artikel pakai api key gratis yg ada atau di CF yg baru, tp pastikan
  mengikuti aturan gratisnya, bergantian aja klo api key yg satu habis tokonya di lanjut api key lainya, coba di kumpulin
  semua api key, save di R2 CF baru, dan sambung semuanya api key nya“). Izin AI berbayar akun lama (1 Des) dicabut.
  Teks lewat kolam kunci gratis bergantian (`sites/_engine/kolam-ai.mjs`: Groq, OpenRouter `:free`, NVIDIA NIM, Gemini,
  GitHub Models); kunci terenkripsi di R2 privat akun baru `ulyah-kunci/kolam.json` (`kolam-ai.yml`). Foto lewat jatah
  gratis Workers AI kedua akun, dipotong ke 9.000 neuron/akun/hari dari pemakaian NYATA.

## Private archives (owner, 8 Dec 2026)

Owner, 8 Dec 2026: „Biarkan publik, tp jgn ada yg bocor, pindahkan yg penting ke arsipnya, dan arahkan agar AI yg berikutnya
mengetahuinya dimana arsipnya berada“.

This repository is PUBLIC. Internal notes, credentials, personal data and business details never go here, nor into its
commits, PRs or workflow logs. They live in the owner's private archives — attach the one a task needs and read it there:
- `p2nshooter/axto-arsip` — axto.io (the NFT museum)
- `p2nshooter/coinaxto-arsip` — AXTO Coin
- `p2nshooter/arsip-umum` — everything else (ulyah.com and its sites, yapida.sch.id, xaa.es, the partner sites, …)

Keys stay only in GitHub/Worker secrets. axto.io and AXTO Coin are separate businesses and never share a repository.
