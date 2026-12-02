// Uji kolam kunci gratis mesin artikel (tanpa jaringan): buka kunci terenkripsi, bergantian antar penyedia, istirahat saat
// 429/402, kuota harian sampai 00.00 UTC, gaya Gemini, null bila semua kunci beristirahat.  node --test sites/_engine/
import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto as crypto } from "node:crypto";
import { muatKolam, buatPemutar, istirahatSampai, tengahMalamUtc, PENYEDIA } from "./kolam-ai.mjs";

const RAHASIA = Buffer.alloc(32, 7).toString("base64");
async function sandi(t) {
  const k = await crypto.subtle.importKey("raw", Buffer.from(RAHASIA, "base64"), "AES-GCM", false, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, new TextEncoder().encode(t));
  return { key_ref: Buffer.from(ct).toString("base64"), key_iv: Buffer.from(iv).toString("base64") };
}
const jawab = (status, badan, kepala = {}) => new Response(JSON.stringify(badan), { status, headers: { "content-type": "application/json", ...kepala } });

test("hanya penyedia gratis yang dibuka; anthropic & kunci mati dilewati; github-models dari token", async () => {
  const berkas = { kunci: [
    { id: 1, provider: "groq", status: "active", ...(await sandi("gsk_a")) },
    { id: 2, provider: "anthropic", status: "active", ...(await sandi("sk-ant-x")) },
    { id: 3, provider: "openrouter", status: "revoked", ...(await sandi("sk-or-x")) },
    { id: 4, provider: "openrouter", status: "active", ...(await sandi("sk-or-y")) },
  ] };
  const k = await muatKolam({ berkas, rahasia: RAHASIA, githubToken: "ghs_t" });
  assert.deepEqual(k.map((s) => s.id), ["groq#1", "openrouter#4", "github-models#token"]);
  assert.equal(k[0].key, "gsk_a");
  assert.ok(PENYEDIA.openrouter.model.endsWith(":free"));
});

test("bergantian: kunci 429 harian beristirahat sampai 00.00 UTC, kunci berikutnya menjawab", async () => {
  const k = [{ id: "groq#1", provider: "groq", key: "a", istirahat: 0, gagal: 0, pakai: 0 }, { id: "openrouter#2", provider: "openrouter", key: "b", istirahat: 0, gagal: 0, pakai: 0 }];
  const dipanggil = [];
  const f = async (url, init) => {
    dipanggil.push(url);
    if (url.includes("groq")) return jawab(429, { error: { message: "Rate limit reached for tokens per day (TPD)" } });
    assert.match(JSON.parse(init.body).model, /:free$/);
    return jawab(200, { choices: [{ message: { content: "Halo dunia" } }], usage: { prompt_tokens: 10, completion_tokens: 3 } });
  };
  const p = buatPemutar(k, { f });
  const h = await p.tanya([{ role: "user", content: "x" }], 100);
  assert.equal(h.teks, "Halo dunia");
  assert.equal(h.slot, "openrouter#2");
  assert.ok(k[0].istirahat >= tengahMalamUtc() - 1000);
  // permintaan berikutnya langsung ke openrouter (groq masih istirahat)
  dipanggil.length = 0;
  await p.tanya([{ role: "user", content: "y" }], 100);
  assert.deepEqual(dipanggil.map((u) => u.includes("openrouter")), [true]);
});

test("semua kunci beristirahat → null (mesin memakai jatah gratis Workers AI)", async () => {
  const k = [{ id: "groq#1", provider: "groq", key: "a", istirahat: 0, gagal: 0, pakai: 0 }];
  const p = buatPemutar(k, { f: async () => jawab(402, { error: "insufficient credits" }) });
  assert.equal(await p.tanya([{ role: "user", content: "x" }], 50), null);
  assert.equal(p.tersedia(), false);
});

test("Retry-After singkat dihormati; batas per menit tidak menghabiskan kunci seharian", () => {
  const t = Date.UTC(2026, 11, 2, 6, 0, 0);
  assert.equal(istirahatSampai(429, "20", "Too many requests", t), t + 20_000);
  assert.equal(istirahatSampai(429, null, "requests per minute", t), t + 90_000);
  assert.equal(istirahatSampai(429, "20", "free-models-per-day", t), tengahMalamUtc(t));
});

test("gaya Gemini: systemInstruction + contents, teks dari candidates", async () => {
  const k = [{ id: "google-ai-studio#9", provider: "google-ai-studio", key: "AIza", istirahat: 0, gagal: 0, pakai: 0 }];
  const f = async (url, init) => {
    assert.match(url, /gemini-2\.0-flash:generateContent$/);
    const b = JSON.parse(init.body);
    assert.equal(b.systemInstruction.parts[0].text, "S");
    assert.equal(b.contents[0].parts[0].text, "U");
    return jawab(200, { candidates: [{ content: { parts: [{ text: "Isi" }] } }], usageMetadata: { promptTokenCount: 2, candidatesTokenCount: 1 } });
  };
  const h = await buatPemutar(k, { f }).tanya([{ role: "system", content: "S" }, { role: "user", content: "U" }], 50);
  assert.equal(h.teks, "Isi");
});

test("sandi hmac-cf-v1: kunci sandi diturunkan dari Global API Key akun baru", async () => {
  const { kunciSandi } = await import("./kolam-ai.mjs");
  const { createHmac } = await import("node:crypto");
  const env = { KOLAM_API_KEY: "abc123" };
  const r = kunciSandi({ sandi: "hmac-cf-v1" }, env);
  assert.equal(r, createHmac("sha256", "abc123").update("ulyah-kunci/kolam-v1").digest("base64"));
  assert.equal(Buffer.from(r, "base64").length, 32);
  assert.equal(kunciSandi({ sandi: "kes" }, { KEY_ENCRYPTION_SECRET: "x" }), "x");
});
