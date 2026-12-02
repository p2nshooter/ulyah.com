/**
 * Kumpulkan SEMUA kunci AI ke R2 PRIVAT akun Cloudflare BARU (pemilik, 2 Des 2026: „coba di kumpulin semua api key, save
 * di R2 CF baru, dan sambung semuanya api key nya“ — untuk mesin artikel yang memakai kunci gratis bergantian).
 *
 * Sumber: secret AI_KEY_BULK_IMPORT (teks bebas berisi kunci nvapi- / sk-or- / AIza / gsk_ / hf_ / KGAT_ yang ditempel
 * pemilik). Kolam donasi lama di R2 (c/ai_key_pool/) hanya dihitung: kuncinya terenkripsi dengan KEY_ENCRYPTION_SECRET
 * yang dibuat otomatis sekali dan hanya ada sebagai secret Worker ulyah.com (tidak bisa dibaca dari luar), jadi tetap
 * dipakai Worker itu sendiri.
 * Tujuan: satu berkas `kolam.json` di bucket PRIVAT akun BARU (BARU_ACCOUNT_ID/BARU_EMAIL/BARU_API_KEY, bucket
 * KOLAM_BUCKET, bawaan ulyah-kunci). Setiap kunci AES-256-GCM dengan kunci sandi KEY_ENCRYPTION_SECRET bila ada di GitHub,
 * selain itu HMAC-SHA256(Global API Key akun baru, "ulyah-kunci/kolam-v1") — dibuka hanya oleh sites/_engine/kolam-ai.mjs
 * di runner. Tidak ada kunci yang dicetak; ringkasan hanya jumlah per penyedia.
 */
import { webcrypto as crypto, createHmac } from "node:crypto";
import { appendFileSync } from "node:fs";
import { R2S3 } from "./lib/r2-s3";
import { KEY_PREFIX } from "../apps/worker-api/src/lib/keypool-store";

const blob = process.env.AI_KEY_BULK_IMPORT ?? "";
const baru = { acc: process.env.BARU_ACCOUNT_ID ?? "", email: process.env.BARU_EMAIL ?? "", key: process.env.BARU_API_KEY ?? "", bucket: process.env.KOLAM_BUCKET || "ulyah-kunci" };
const tulis = (s: string) => { console.log(s); if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${s}\n`); };

if (!baru.acc || !baru.email || !baru.key) { tulis("Kredensial akun Cloudflare baru (BARU_*) tidak ada — berhenti."); process.exit(1); }
const kes = process.env.KEY_ENCRYPTION_SECRET ?? "";
const SANDI = Buffer.from(kes, "base64").length === 32 ? "kes" : "hmac-cf-v1";
const rahasia = SANDI === "kes" ? kes : createHmac("sha256", baru.key).update("ulyah-kunci/kolam-v1").digest("base64");

const sidik = async (t: string) => Buffer.from(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t))).toString("hex");
async function sandi(t: string) {
  const k = await crypto.subtle.importKey("raw", Buffer.from(rahasia, "base64"), "AES-GCM", false, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, new TextEncoder().encode(t));
  return { key_ref: Buffer.from(ct).toString("base64"), key_iv: Buffer.from(iv).toString("base64") };
}
function golongan(t: string): { provider: string; scope: string } | null {
  if (t.startsWith("nvapi-")) return { provider: "nvidia-nim", scope: "text" };
  if (t.startsWith("sk-or-")) return { provider: "openrouter", scope: "text" };
  if (t.startsWith("AIza")) return { provider: "google-ai-studio", scope: "text" };
  if (t.startsWith("gsk_")) return { provider: "groq", scope: "text" };
  if (t.startsWith("hf_")) return { provider: "hf-inference", scope: "text" };
  if (t.startsWith("KGAT_") || /^[a-z0-9_.-]+:KGAT_/i.test(t)) return { provider: "kaggle", scope: "gpu" };
  return null;
}
const TOKEN = /((?:[A-Za-z0-9_.-]+:)?KGAT_[A-Za-z0-9]{20,}|nvapi-[A-Za-z0-9_\-]{20,}|sk-or-v1-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_\-]{35}|gsk_[A-Za-z0-9]{40,}|hf_[A-Za-z0-9]{30,})/g;

async function restBaru(method: string, path: string, body?: string) {
  const url = `https://api.cloudflare.com/client/v4/accounts/${baru.acc}/r2/buckets${path}`;
  for (let i = 0; i < 5; i += 1) {
    const r = await fetch(url, { method, headers: { "X-Auth-Email": baru.email, "X-Auth-Key": baru.key, ...(body ? { "content-type": method === "POST" ? "application/json" : "application/json; charset=utf-8" } : {}) }, body }).catch(() => null);
    if (r && (r.ok || (r.status >= 400 && r.status < 500 && r.status !== 429))) return r;
    await new Promise((s) => setTimeout(s, 1500 * (i + 1)));
  }
  throw new Error(`R2 akun baru: ${method} ${path} gagal`);
}

async function main() {
  // kolam donasi lama: hanya dihitung (kuncinya hanya bisa dibuka Worker ulyah.com)
  const lama = R2S3.fromEnv();
  let nLama = 0;
  if (lama) nLama = (await lama.list(KEY_PREFIX).catch(() => [] as string[])).filter((k) => k.endsWith(".json")).length;
  // secret AI_KEY_BULK_IMPORT → kunci (sidik jari mencegah duplikat)
  const kunci: { id: number; provider: string; scope: string; status: string; key_ref: string; key_iv: string; fp: string }[] = [];
  const sudah = new Set<string>();
  for (const t of blob.match(TOKEN) ?? []) {
    const g = golongan(t);
    if (!g) continue;
    const fp = await sidik(t);
    if (sudah.has(fp)) continue;
    sudah.add(fp);
    kunci.push({ id: kunci.length + 1, provider: g.provider, scope: g.scope, status: "active", ...(await sandi(t)), fp });
  }
  if (!kunci.length) { tulis("AI_KEY_BULK_IMPORT kosong / tanpa kunci yang dikenali — kolam.json tidak diubah."); process.exit(1); }
  // satu berkas terenkripsi di bucket PRIVAT akun baru
  const cek = await restBaru("GET", `/${baru.bucket}`);
  if (cek.status === 404) { await restBaru("POST", "", JSON.stringify({ name: baru.bucket })); tulis(`- bucket privat ${baru.bucket} dibuat di akun baru`); }
  const isi = { dibuat: new Date().toISOString(), sandi: SANDI, jumlah: kunci.length, kunci };
  const put = await restBaru("PUT", `/${baru.bucket}/objects/kolam.json`, JSON.stringify(isi));
  if (!put.ok) throw new Error(`simpan kolam.json gagal (${put.status})`);
  const balik = await restBaru("GET", `/${baru.bucket}/objects/kolam.json`);
  const n = balik.ok ? ((await balik.json()) as { jumlah: number }).jumlah : -1;
  const per = new Map<string, number>();
  for (const k of kunci) per.set(k.provider, (per.get(k.provider) ?? 0) + 1);
  tulis(`## Kolam kunci AI → R2 privat akun baru (${baru.bucket}/kolam.json, sandi ${SANDI})`);
  tulis(`- ${kunci.length} kunci dari AI_KEY_BULK_IMPORT · baca-ulang: ${n === kunci.length ? "cocok ✓" : `TIDAK cocok (${n})`}`);
  for (const [p, x] of [...per.entries()].sort()) tulis(`- ${p}: ${x} kunci`);
  tulis(`- kolam donasi lama di R2: ${nLama} dokumen (dibuka & dipakai Worker ulyah.com sendiri)`);
  if (n !== kunci.length) process.exit(1);
}

main().catch((e) => { console.error(String(e?.message ?? e).slice(0, 300)); process.exit(1); });
