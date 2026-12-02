/**
 * Kumpulkan SEMUA kunci AI ke R2 PRIVAT akun Cloudflare BARU (pemilik, 2 Des 2026: „coba di kumpulin semua api key, save
 * di R2 CF baru, dan sambung semuanya api key nya“ — untuk mesin artikel yang memakai kunci gratis bergantian).
 *
 * Sumber:
 *   1. kolam kunci donasi yang sudah ada di R2 (c/ai_key_pool/<id>.json, kunci tetap terenkripsi — tidak dibuka di sini),
 *      dibaca lewat S3 (CLOUDFLARE_ACCOUNT_ID + R2_ACCESS_KEY_ID/R2_SECRET_ACCESS_KEY, bucket R2_BUCKET);
 *   2. secret AI_KEY_BULK_IMPORT (teks bebas berisi kunci nvapi- / sk-or- / AIza / gsk_ / hf_ / KGAT_): kunci baru
 *      dienkripsi dengan KEY_ENCRYPTION_SECRET dan masuk kolam yang sama (dokumen + penjaga sidik jari u/ai_key_pool/fp/,
 *      tulis-sekali, metadata sama dengan apps/worker-api/src/lib/keypool-store.ts) sehingga mesin terjemah & Worker
 *      ikut memakainya — bukan D1 lagi.
 * Tujuan: satu berkas `kolam.json` di bucket privat akun BARU (BARU_ACCOUNT_ID/BARU_EMAIL/BARU_API_KEY, bucket
 * KOLAM_BUCKET, bawaan ulyah-kunci) berisi semua kunci yang masih terenkripsi — dibaca sites/_engine/kolam-ai.mjs.
 * Tidak ada kunci yang dicetak; ringkasan hanya jumlah per penyedia.
 */
import { webcrypto as crypto } from "node:crypto";
import { appendFileSync } from "node:fs";
import { R2S3, mapLimit } from "./lib/r2-s3";
import { toMeta, KEY_PREFIX, type KeyRow } from "../apps/worker-api/src/lib/keypool-store";

type Dok = KeyRow & { id: number };

const rahasia = process.env.KEY_ENCRYPTION_SECRET ?? "";
const blob = process.env.AI_KEY_BULK_IMPORT ?? "";
const baru = { acc: process.env.BARU_ACCOUNT_ID ?? "", email: process.env.BARU_EMAIL ?? "", key: process.env.BARU_API_KEY ?? "", bucket: process.env.KOLAM_BUCKET || "ulyah-kunci" };
const tulis = (s: string) => { console.log(s); if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${s}\n`); };

if (Buffer.from(rahasia, "base64").length !== 32) { tulis("KEY_ENCRYPTION_SECRET tidak ada / bukan 32 byte — berhenti tanpa menulis apa pun."); process.exit(1); }
if (!baru.acc || !baru.email || !baru.key) { tulis("Kredensial akun Cloudflare baru (BARU_*) tidak ada — berhenti."); process.exit(1); }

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
  // 1) kolam yang sudah ada
  const lama = R2S3.fromEnv();
  const dok: Dok[] = [];
  if (lama) {
    const kunci = (await lama.list(KEY_PREFIX)).filter((k) => k.endsWith(".json"));
    await mapLimit(kunci, 16, async (k) => { const d = (await lama.getJson<Dok>(k))?.value; if (d?.key_ref && d.key_iv) dok.push(d); });
  } else tulis("- kolam lama: kredensial S3 tidak ada — hanya secret AI_KEY_BULK_IMPORT yang dibaca");
  dok.sort((a, b) => a.id - b.id);
  const fpAda = new Set(dok.map((d) => d.key_fingerprint).filter(Boolean) as string[]);
  // 2) secret AI_KEY_BULK_IMPORT → kunci baru (sidik jari mencegah duplikat)
  let tambah = 0;
  let idBerikut = (dok.at(-1)?.id ?? 0) + 1;
  const sudah = new Set<string>();
  for (const t of blob.match(TOKEN) ?? []) {
    const g = golongan(t);
    if (!g || sudah.has(t)) continue;
    sudah.add(t);
    const fp = await sidik(t);
    if (fpAda.has(fp)) continue;
    const s = await sandi(t);
    const now = new Date().toISOString().replace("T", " ").slice(0, 19);
    const d = { id: idBerikut, provider: g.provider, scope: g.scope, ...s, status: "active", priority: 5, quota_used: 0, quota_limit: null, latency_ms: 0, donated_by_client_id: null, donor_label: `${g.provider} key`, last_health_check: now, created_at: now, key_fingerprint: fp, last_test_passed: null } as unknown as Dok;
    if (lama) {
      // penjaga sidik jari dulu (tulis-sekali), baru dokumennya — kunci yang sama tidak pernah masuk dua kali
      const jaga = await lama.put(`u/ai_key_pool/fp/${fp}`, JSON.stringify({ id: d.id }), { ifNoneMatch: true });
      if (!jaga.ok) { fpAda.add(fp); continue; }
      await lama.put(`${KEY_PREFIX}${d.id}.json`, JSON.stringify(d), { ifNoneMatch: true, meta: toMeta(d) });
    }
    dok.push(d); fpAda.add(fp); idBerikut += 1; tambah += 1;
  }
  // 3) satu berkas terenkripsi di bucket PRIVAT akun baru
  const cek = await restBaru("GET", `/${baru.bucket}`);
  if (cek.status === 404) { await restBaru("POST", "", JSON.stringify({ name: baru.bucket })); tulis(`- bucket privat ${baru.bucket} dibuat di akun baru`); }
  const isi = { dibuat: new Date().toISOString(), jumlah: dok.length, kunci: dok.map((d) => ({ id: d.id, provider: d.provider, scope: d.scope, status: d.status, key_ref: d.key_ref, key_iv: d.key_iv, fp: d.key_fingerprint })) };
  const put = await restBaru("PUT", `/${baru.bucket}/objects/kolam.json`, JSON.stringify(isi));
  if (!put.ok) throw new Error(`simpan kolam.json gagal (${put.status})`);
  const balik = await restBaru("GET", `/${baru.bucket}/objects/kolam.json`);
  const n = balik.ok ? ((await balik.json()) as { jumlah: number }).jumlah : -1;
  const per = new Map<string, { semua: number; aktif: number }>();
  for (const d of dok) { const x = per.get(d.provider) ?? { semua: 0, aktif: 0 }; x.semua += 1; if (["active", "slow", "rate_limited"].includes(String(d.status))) x.aktif += 1; per.set(d.provider, x); }
  tulis(`## Kolam kunci AI → R2 akun baru (${baru.bucket}/kolam.json)`);
  tulis(`- ${dok.length} kunci (baru dari secret: ${tambah}) · baca-ulang: ${n === dok.length ? "cocok ✓" : `TIDAK cocok (${n})`}`);
  for (const [p, x] of [...per.entries()].sort()) tulis(`- ${p}: ${x.semua} kunci (${x.aktif} aktif)`);
  if (n !== dok.length) process.exit(1);
}

main().catch((e) => { console.error(String(e?.message ?? e).slice(0, 300)); process.exit(1); });
