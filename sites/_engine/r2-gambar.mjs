#!/usr/bin/env node
/**
 * Gambar & salinan artikel di R2 — aturan tetap pemilik (20 Okt 2026): semua penyimpanan wajib R2, tidak pernah D1.
 * Bucket `ulyah-media` di akun Cloudflare yang menjalankan situs (sekarang akun lama; ops/pindah-cf di repo axto
 * menyalinnya ke akun baru begitu R2 akun baru aktif), kunci `situs/<domain>/img/<berkas>` dan
 * `situs/<domain>/artikel/<bahasa>/<berkas>.md`.
 * - r2Put / r2Get lewat REST API Cloudflare (Global API Key: R2_ACCOUNT_ID, R2_EMAIL, R2_API_KEY; cadangan CLOUDFLARE_*).
 * - CLI `node sites/_engine/r2-gambar.mjs ambil <domain>`: unduh semua gambar yang disebut artikel (`image: /img/…`)
 *   ke sites/<domain>/public/img/ sebelum build (deploy-sites.yml). Berkas yang sudah ada dilewati; gambar yang tidak
 *   ada di R2 hanya dilaporkan — build.mjs tidak menampilkan foto yang berkasnya tidak ada.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const R2 = () => ({
  acc: process.env.R2_ACCOUNT_ID || process.env.CLOUDFLARE_ACCOUNT_ID || "",
  email: process.env.R2_EMAIL || process.env.CLOUDFLARE_EMAIL || "",
  key: process.env.R2_API_KEY || process.env.CLOUDFLARE_API_KEY || "",
  bucket: process.env.R2_BUCKET_SITUS || "ulyah-media",
});
const alamat = (c, key) => `https://api.cloudflare.com/client/v4/accounts/${c.acc}/r2/buckets/${c.bucket}/objects/${encodeURIComponent(key)}`;
const jeda = (ms) => new Promise((r) => setTimeout(r, ms));
export const kunciGambar = (domain, berkas) => `situs/${domain}/img/${berkas}`;
export const kunciArtikel = (domain, bahasa, berkas) => `situs/${domain}/artikel/${bahasa}/${berkas}`;

/** Tulis satu objek (R2 menerima 1 tulis/detik per kunci — tiap kunci di sini hanya ditulis sekali per artikel). */
export async function r2Put(key, bytes, type) {
  if (process.env.MESIN_LOKAL) return; // di Kaggle tanpa kunci: job GitHub yang mengunggah
  const c = R2();
  if (!c.acc || !c.key) throw new Error("kredensial R2 tidak ada");
  let pesan = "";
  for (let i = 0; i < 5; i += 1) {
    const r = await fetch(alamat(c, key), { method: "PUT", headers: { "X-Auth-Email": c.email, "X-Auth-Key": c.key, "content-type": type }, body: bytes, signal: AbortSignal.timeout(60_000) }).catch((e) => ({ ok: false, status: 0, text: async () => e.message }));
    if (r.ok) return;
    pesan = `${r.status} ${(await r.text()).slice(0, 160)}`;
    if (r.status && r.status < 500 && r.status !== 429) break;
    await jeda(1500 * (i + 1));
  }
  throw new Error(`R2 put ${key}: ${pesan}`);
}

/** Baca satu objek; null bila tidak ada. */
export async function r2Get(key) {
  const c = R2();
  for (let i = 0; i < 4; i += 1) {
    const r = await fetch(alamat(c, key), { headers: { "X-Auth-Email": c.email, "X-Auth-Key": c.key }, signal: AbortSignal.timeout(60_000) }).catch(() => null);
    if (r?.ok) return Buffer.from(await r.arrayBuffer());
    if (r && r.status === 404) return null;
    await jeda(1000 * (i + 1));
  }
  return null;
}

/** Berkas gambar yang disebut artikel sebuah situs (asli + edisi Inggris). */
export function gambarDisebut(akar) {
  const hasil = new Set();
  for (const dir of [join(akar, "content", "articles"), join(akar, "content", "en", "articles")]) {
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".md"))) {
      const kepala = readFileSync(join(dir, f), "utf8").split(/\n---\n/)[0];
      const m = /^image:\s*"?\/img\/([^"\s]+)"?\s*$/m.exec(kepala);
      if (m) hasil.add(m[1]);
    }
  }
  return hasil;
}

async function ambil(domain) {
  const akar = join(dirname(fileURLToPath(import.meta.url)), "..", domain);
  const berkas = [...gambarDisebut(akar)];
  const keluar = join(akar, "public", "img");
  mkdirSync(keluar, { recursive: true });
  let baru = 0;
  let ada = 0;
  const hilang = [];
  const antre = [...berkas];
  await Promise.all(Array.from({ length: 12 }, async () => {
    while (antre.length) {
      const f = antre.pop();
      if (existsSync(join(keluar, f))) { ada += 1; continue; }
      const b = await r2Get(kunciGambar(domain, f)).catch(() => null);
      if (b?.length) { writeFileSync(join(keluar, f), b); baru += 1; } else hilang.push(f);
    }
  }));
  console.log(`${domain}: ${berkas.length} gambar disebut artikel · ${baru} diunduh dari R2 · ${ada} sudah ada · ${hilang.length} tidak ada di R2${hilang.length ? ` (${hilang.slice(0, 5).join(", ")})` : ""}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1] && process.argv[2] === "ambil") {
  for (const d of process.argv.slice(3)) await ambil(d);
}
