/**
 * Pintu penulis Media Bahari (apps/worker-api/src/routes/penulis.ts): hanya mesin di p2nshooter/axtodev cabang main yang
 * masuk, satu kunci Google milik pemilik yang tetap sama, kunci sumbangan tidak pernah dipakai, hanya model yang selalu
 * gratis, dan tidak ada kunci atau isi galat Google yang ikut keluar.
 */
import assert from "node:assert/strict";
import { Hono } from "hono";
import { encryptApiKey } from "@ulyah/shared/crypto";
import { createKey, forgetPool, getKeyRow } from "../apps/worker-api/src/lib/keypool-store";
import { bacaBatas, milikPemilik, penulisRoute, TUJUAN } from "../apps/worker-api/src/routes/penulis";

class FakeR2 {
  objects = new Map<string, { body: string; etag: string; meta: Record<string, string> }>();
  n = 0;
  async put(key: string, value: string, opts: { onlyIf?: { etagMatches?: string; etagDoesNotMatch?: string }; customMetadata?: Record<string, string> } = {}) {
    const cur = this.objects.get(key);
    if (opts.onlyIf?.etagDoesNotMatch === "*" && cur) return null;
    if (opts.onlyIf?.etagMatches && (!cur || cur.etag !== opts.onlyIf.etagMatches)) return null;
    const etag = `e${++this.n}`;
    this.objects.set(key, { body: value, etag, meta: opts.customMetadata ?? {} });
    return { key, etag };
  }
  async get(key: string) {
    const o = this.objects.get(key);
    return o ? { etag: o.etag, json: async () => JSON.parse(o.body), text: async () => o.body } : null;
  }
  async list(opts: { prefix?: string }) {
    return { objects: [...this.objects.entries()].filter(([k]) => k.startsWith(opts.prefix ?? "")).map(([key, o]) => ({ key, customMetadata: o.meta })), truncated: false };
  }
}
let n = 0;
const ok = (s: string) => console.log(`  ok  ${s} (${++n})`);
const b64 = (x: ArrayBuffer | Uint8Array | string) => Buffer.from(typeof x === "string" ? new TextEncoder().encode(x) : new Uint8Array(x)).toString("base64url");

async function main() {
  const pas = { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" };
  const github = await crypto.subtle.generateKey(pas, true, ["sign", "verify"]);
  const palsu = await crypto.subtle.generateKey(pas, true, ["sign", "verify"]);
  const jwk = { ...(await crypto.subtle.exportKey("jwk", github.publicKey)), kid: "k1" };
  const kini = Math.floor(Date.now() / 1000);
  const token = async (ubah: Record<string, unknown> = {}, kunci = github.privateKey) => {
    const a = `${b64(JSON.stringify({ alg: "RS256", kid: "k1" }))}.${b64(JSON.stringify({ iss: "https://token.actions.githubusercontent.com", aud: TUJUAN, repository: "p2nshooter/axtodev", ref: "refs/heads/main", iat: kini - 5, exp: kini + 300, ...ubah }))}`;
    return `${a}.${b64(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", kunci, new TextEncoder().encode(a)))}`;
  };

  const r2 = new FakeR2();
  const env = { MEDIA_R2: r2, KEY_ENCRYPTION_SECRET: Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64") } as never;
  const simpan = async (i: number, provider: string, label: string, kapan: string, klien: number | null = null) => {
    const { ciphertext, iv } = await encryptApiKey(`${provider}-kunci-${i}`, (env as { KEY_ENCRYPTION_SECRET: string }).KEY_ENCRYPTION_SECRET);
    await createKey(env, { id: i, created_at: kapan, provider, scope: "tts", key_ref: ciphertext, key_iv: iv, status: "active", priority: 5, donor_label: label, donated_by_client_id: klien, quota_limit: null, quota_used: 0, latency_ms: 0, last_health_check: null, key_fingerprint: null });
  };
  // tiga kunci sumbangan lebih dulu (dua di antaranya berdekatan waktunya dengan tempelan pemilik), lalu 14 tempelan pemilik
  await simpan(1, "google-ai-studio", "anonymous donor", "2026-06-01 08:00:00");
  await simpan(2, "google-ai-studio", "orang@contoh.id", "2026-07-01 08:00:01");
  await simpan(3, "google-ai-studio", "Penyumbang", "2026-06-20 08:00:00");
  await simpan(4, "google-ai-studio", "GEMINI_KLIEN", "2026-07-01 08:00:02", 7);
  for (let i = 10; i < 24; i += 1) await simpan(i, "google-ai-studio", `GEMINI_KEY_${i}`, `2026-07-01 08:00:${i}`);
  for (let i = 30; i < 44; i += 1) await simpan(i, "groq", `GROQ_KEY_${i}`, `2026-07-01 08:00:${i - 20}`);
  // dua kunci terbaru tersimpan dengan sandi lama yang tidak bisa dibuka lagi: dilewati, bukan menggagalkan permintaan
  for (const i of [23, 22]) {
    const o = r2.objects.get(`c/ai_key_pool/${i}.json`)!;
    const lama = await encryptApiKey(`google-ai-studio-kunci-${i}`, Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64"));
    o.body = JSON.stringify({ ...JSON.parse(o.body), key_ref: lama.ciphertext, key_iv: lama.iv });
  }
  forgetPool();

  const panggilan: { url: string; kunci: string; isi: Record<string, never> }[] = [];
  let jawab: () => Response = () => Response.json({ candidates: [{ content: { parts: [{ text: "pikiran", thought: true }, { text: "Halo " }, { text: "dunia" }] }, finishReason: "STOP" }], usageMetadata: { promptTokenCount: 11, candidatesTokenCount: 3 } });
  globalThis.fetch = (async (u: string | URL | Request, o: RequestInit = {}) => {
    const url = String(u);
    if (url.endsWith("/.well-known/jwks")) return Response.json({ keys: [jwk] });
    panggilan.push({ url, kunci: (o.headers as Record<string, string>)["x-goog-api-key"]!, isi: JSON.parse(String(o.body)) });
    return jawab();
  }) as typeof fetch;
  const app = new Hono();
  app.route("/penulis", penulisRoute as never);
  const minta = async (t: string, isi: unknown = { prompt: "Halo", system: "S" }) => app.request("/penulis/tulis", { method: "POST", headers: { authorization: `Bearer ${t}`, "content-type": "application/json" }, body: JSON.stringify(isi) }, env);

  for (const [nama, t] of [
    ["tanpa token", ""], ["repositori lain", await token({ repository: "p2nshooter/lain" })], ["cabang lain", await token({ ref: "refs/heads/uji" })], ["tujuan lain", await token({ aud: "penulis-mitra" })],
    ["penerbit lain", await token({ iss: "https://contoh.id" })], ["kedaluwarsa", await token({ exp: kini - 1 })], ["tanda tangan palsu", await token({}, palsu.privateKey)], ["nama bawaan objek", await token({ repository: "constructor", ref: undefined })],
  ] as const) assert.equal((await minta(t)).status, 404, nama);
  assert.equal(panggilan.length, 0);
  ok("hanya token GitHub dari axtodev cabang main yang diterima");

  const t = await token();
  let r = await minta(t);
  let j = (await r.json()) as Record<string, unknown>;
  assert.equal(r.status, 200);
  assert.deepEqual([j.text, j.tuntas, j.masuk, j.keluar], ["Halo dunia", true, 11, 3], "bagian berpikir tidak ikut");
  assert.equal(panggilan[0]!.kunci, "google-ai-studio-kunci-21", "kunci terbaru dari tempelan pemilik yang bisa dibuka, bukan sumbangan");
  assert.match(panggilan[0]!.url, /models\/gemma-4-31b-it:generateContent$/);
  assert.ok(!panggilan[0]!.url.includes("kunci"));
  for (let i = 0; i < 5; i += 1) await minta(t);
  assert.equal(new Set(panggilan.map((x) => x.kunci)).size, 1);
  ok("satu kunci pemilik yang tetap sama untuk setiap permintaan");

  assert.equal((await minta(t, { prompt: "x", model: "gemini-4-carbon" })).status, 400);
  assert.equal((await minta(t, { prompt: "" })).status, 400);
  ok("hanya model yang selalu gratis");

  jawab = () => new Response(JSON.stringify({ error: { code: 429, details: [{ violations: [{ quotaId: "GenerateRequestsPerDayPerProjectPerModel-FreeTier" }] }, { retryDelay: "37s" }] } }, null, 1), { status: 429 });
  r = await minta(t);
  j = (await r.json()) as Record<string, unknown>;
  assert.equal(r.status, 429);
  assert.deepEqual(j, { error: "batas", harian: true, detik: 37 });
  await minta(t);
  assert.equal(new Set(panggilan.map((x) => x.kunci)).size, 1, "batas habis tidak pernah membuat kunci berganti");
  assert.deepEqual(bacaBatas("PerMinute"), { harian: false, detik: 30 });
  ok("batas gratis habis: berhenti, bukan memutar kunci");

  jawab = () => new Response(JSON.stringify({ error: { code: 400, message: "API key not valid. google-ai-studio-kunci-21", status: "INVALID_ARGUMENT", details: [{ reason: "API_KEY_INVALID" }] } }), { status: 400 });
  r = await minta(t);
  const teks = await r.text();
  assert.equal(r.status, 503);
  assert.ok(!teks.includes("google-ai-studio-kunci"), "isi galat Google tidak ikut keluar");
  assert.equal((await getKeyRow(env, 21))?.status, "pending_verification");
  for (let i = 0; i < 6; i += 1) await minta(t);
  assert.equal(new Set(panggilan.map((x) => x.kunci)).size, 4, "paling banyak tiga penggantian kunci mati per hari");
  ok("kunci mati diganti, paling banyak tiga kali sehari, tanpa membocorkan apa pun");

  const rusak = { ...(env as object), MEDIA_R2: { get: async () => { throw new TypeError("putus di AIzaSyContohKunciYangPanjangSekali1234"); } } } as never;
  r = await app.request("/penulis/tulis", { method: "POST", headers: { authorization: `Bearer ${t}` }, body: JSON.stringify({ prompt: "x" }) }, rusak);
  assert.equal(r.status, 500);
  assert.deepEqual(await r.json(), { error: "galat TypeError: putus di …" });
  ok("galat tak terduga menyebut sebabnya tanpa kunci");

  const baris = (id: number, created_at: string, x = {}) => ({ id, provider: "google-ai-studio", scope: "tts", status: "active", created_at, donor_label: `K${id}`, donated_by_client_id: null, ...x }) as never;
  assert.equal(milikPemilik(Array.from({ length: 11 }, (_, i) => baris(i, `2026-07-01T08:00:${10 + i}Z`))).length, 0, "11 kunci bukan tempelan");
  assert.equal(milikPemilik(Array.from({ length: 12 }, (_, i) => baris(i, `2026-07-01T08:00:${10 + i}Z`))).length, 12);
  assert.equal(milikPemilik(Array.from({ length: 24 }, (_, i) => baris(i, `2026-07-01T${String(i).padStart(2, "0")}:00:00Z`))).length, 0, "kunci yang datang satu per satu bukan tempelan");
  ok("tempelan pemilik dibedakan dari kunci sumbangan");
  console.log(`pintu penulis: ${n} pemeriksaan lulus`);
}
main().catch((e) => { console.error(e); process.exit(1); });
