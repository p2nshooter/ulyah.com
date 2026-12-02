/**
 * Kolam kunci AI GRATIS untuk mesin artikel — pemilik, 2 Des 2026: „Mesin artikel pakai api key gratis yg ada atau di CF
 * yg baru, tp pastikan mengikuti aturan gratisnya, bergantian aja klo api key yg satu habis tokonya di lanjut api key
 * lainya, coba di kumpulin semua api key, save di R2 CF baru, dan sambung semuanya api key nya“.
 *
 * - Kunci: satu berkas terenkripsi di R2 PRIVAT akun Cloudflare BARU (`ulyah-kunci/kolam.json`, dikumpulkan
 *   scripts/kolam-ai.ts dari secret AI_KEY_BULK_IMPORT). Setiap kunci AES-256-GCM — kunci sandi KEY_ENCRYPTION_SECRET
 *   (`sandi: "kes"`) atau HMAC-SHA256(Global API Key akun baru, "ulyah-kunci/kolam-v1") (`sandi: "hmac-cf-v1"`) — dan
 *   hanya dibuka di memori runner; tidak pernah dicetak.
 * - Hanya penyedia & model GRATIS: Groq (tier gratis), OpenRouter (hanya model „:free“), NVIDIA NIM (kredit uji gratis),
 *   Google AI Studio (tier gratis Gemini), GitHub Models (GITHUB_TOKEN, tier gratis). Anthropic dan penyedia berbayar
 *   lain tidak pernah dipanggil.
 * - Bergantian: setiap permintaan memakai kunci berikutnya yang tidak sedang beristirahat. Jawaban 429/402/kuota →
 *   kunci beristirahat (sesuai Retry-After bila singkat, selain itu sampai 00.00 UTC = kuota harian), lalu kunci lain.
 *   Batas gratis ditegakkan penyedianya sendiri; mesin tidak pernah memaksa melewati 429.
 */
import { webcrypto as crypto, createHmac } from "node:crypto";

/** Penyedia gratis yang dipakai mesin artikel: gaya API, alamat, model. */
export const PENYEDIA = {
  groq: { gaya: "openai", url: "https://api.groq.com/openai/v1/chat/completions", model: "llama-3.3-70b-versatile" },
  openrouter: { gaya: "openai", url: "https://openrouter.ai/api/v1/chat/completions", model: "meta-llama/llama-3.3-70b-instruct:free" },
  "nvidia-nim": { gaya: "openai", url: "https://integrate.api.nvidia.com/v1/chat/completions", model: "meta/llama-3.3-70b-instruct" },
  "google-ai-studio": { gaya: "gemini", url: "https://generativelanguage.googleapis.com/v1beta/models", model: "gemini-2.0-flash" },
  "github-models": { gaya: "openai", url: "https://models.github.ai/inference/chat/completions", model: "openai/gpt-4.1-mini" },
};
// OpenRouter: hanya model gratis (akhiran :free) — model lain memotong kredit.
if (!PENYEDIA.openrouter.model.endsWith(":free")) throw new Error("model OpenRouter harus „:free“");

const STATUS_MATI = new Set(["revoked", "invalid", "disabled", "deleted", "banned"]);

/** Detik epoch 00.00 UTC berikutnya (kuota harian penyedia direset). */
export const tengahMalamUtc = (t = Date.now()) => { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 0, 5); };

async function bukaKunci(rahasiaB64, refB64, ivB64) {
  const raw = Buffer.from(rahasiaB64, "base64");
  if (raw.length !== 32) throw new Error("KEY_ENCRYPTION_SECRET harus 32 byte");
  const k = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: Buffer.from(ivB64, "base64") }, k, Buffer.from(refB64, "base64"));
  return new TextDecoder().decode(pt);
}

/** Baca berkas kolam dari R2 akun BARU lewat REST API (Global API Key: KOLAM_ACCOUNT_ID, KOLAM_EMAIL, KOLAM_API_KEY). */
export async function ambilBerkasKolam(env = process.env, f = fetch) {
  const acc = env.KOLAM_ACCOUNT_ID; const email = env.KOLAM_EMAIL; const key = env.KOLAM_API_KEY;
  const bucket = env.KOLAM_BUCKET || "ulyah-kunci";
  if (!acc || !email || !key) return null;
  for (let i = 0; i < 4; i += 1) {
    const r = await f(`https://api.cloudflare.com/client/v4/accounts/${acc}/r2/buckets/${bucket}/objects/kolam.json`, { headers: { "X-Auth-Email": email, "X-Auth-Key": key }, signal: AbortSignal.timeout(30_000) }).catch(() => null);
    if (r?.ok) return JSON.parse(await r.text());
    if (r && r.status === 404) return null;
    await new Promise((s) => setTimeout(s, 1000 * (i + 1)));
  }
  return null;
}

/**
 * Kolam siap pakai: kunci gratis yang berhasil dibuka (+ GitHub Models bila GITHUB_TOKEN ada), urut bergantian antar
 * penyedia agar batas satu penyedia tidak menghentikan semuanya.
 */
/** Kunci sandi berkas kolam sesuai `berkas.sandi`. */
export function kunciSandi(berkas, env = process.env) {
  if (berkas?.sandi === "hmac-cf-v1") return env.KOLAM_API_KEY ? createHmac("sha256", env.KOLAM_API_KEY).update("ulyah-kunci/kolam-v1").digest("base64") : "";
  return env.KEY_ENCRYPTION_SECRET ?? "";
}

export async function muatKolam({ berkas, rahasia = kunciSandi(berkas), githubToken, log = () => {} }) {
  const slot = [];
  let gagalBuka = 0;
  for (const k of berkas?.kunci ?? []) {
    if (!PENYEDIA[k.provider] || k.provider === "github-models" || STATUS_MATI.has(String(k.status ?? ""))) continue;
    try { slot.push({ id: `${k.provider}#${k.id}`, provider: k.provider, key: await bukaKunci(rahasia, k.key_ref, k.key_iv), istirahat: 0, gagal: 0, pakai: 0 }); } catch { gagalBuka += 1; }
  }
  if (githubToken) slot.push({ id: "github-models#token", provider: "github-models", key: githubToken, istirahat: 0, gagal: 0, pakai: 0 });
  // selang-seling penyedia: groq, openrouter, nvidia, gemini, github, groq, …
  const per = new Map();
  for (const s of slot) { if (!per.has(s.provider)) per.set(s.provider, []); per.get(s.provider).push(s); }
  const urut = [];
  for (let i = 0; urut.length < slot.length; i += 1) for (const daftar of per.values()) if (daftar[i]) urut.push(daftar[i]);
  const ringkas = [...per.entries()].map(([p, d]) => `${p} ${d.length}`).join(" · ");
  log(`- kolam kunci gratis: ${urut.length} kunci (${ringkas || "kosong"})${gagalBuka ? ` · ${gagalBuka} tidak bisa dibuka` : ""}`);
  return urut;
}

async function panggil(s, messages, maxTokens, f) {
  const p = PENYEDIA[s.provider];
  if (p.gaya === "gemini") {
    const sistem = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n\n");
    const isi = messages.filter((m) => m.role !== "system").map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }));
    return f(`${p.url}/${p.model}:generateContent`, {
      method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": s.key },
      body: JSON.stringify({ ...(sistem ? { systemInstruction: { parts: [{ text: sistem }] } } : {}), contents: isi, generationConfig: { maxOutputTokens: maxTokens, temperature: 0.6 } }),
      signal: AbortSignal.timeout(180_000),
    });
  }
  const kepala = { "content-type": "application/json", Authorization: `Bearer ${s.key}` };
  if (s.provider === "openrouter") Object.assign(kepala, { "HTTP-Referer": "https://ulyah.com", "X-Title": "ulyah article engine" });
  return f(p.url, { method: "POST", headers: kepala, body: JSON.stringify({ model: p.model, messages, max_tokens: maxTokens, temperature: 0.6 }), signal: AbortSignal.timeout(180_000) });
}

function teksDari(s, j) {
  if (PENYEDIA[s.provider].gaya === "gemini") {
    const t = (j.candidates?.[0]?.content?.parts ?? []).map((x) => x.text ?? "").join("");
    const u = j.usageMetadata ?? {};
    return { teks: t, masuk: Number(u.promptTokenCount ?? 0), keluar: Number(u.candidatesTokenCount ?? 0) };
  }
  const u = j.usage ?? {};
  return { teks: String(j.choices?.[0]?.message?.content ?? ""), masuk: Number(u.prompt_tokens ?? 0), keluar: Number(u.completion_tokens ?? 0) };
}

/** Lama istirahat setelah 429/402/kuota: Retry-After singkat dihormati, selain itu sampai kuota harian direset. */
export function istirahatSampai(status, retryAfter, badan = "", t = Date.now()) {
  const detik = Number(retryAfter);
  const harian = /per[- ]?day|daily|quota|credits?|exhaust|insufficient|limit exceeded/i.test(badan) || status === 402;
  if (!harian && Number.isFinite(detik) && detik > 0 && detik <= 300) return t + detik * 1000;
  if (!harian && status === 429) return t + 90_000;
  return tengahMalamUtc(t);
}

/**
 * Pemutar: `tanya(messages, maxTokens)` → { teks, masuk, keluar, slot } atau null bila semua kunci sedang beristirahat
 * (pemanggil lalu memakai jatah gratis Workers AI). `tersedia()` = ada kunci yang bisa dipakai sekarang.
 */
export function buatPemutar(kolam, { f = fetch, log = () => {} } = {}) {
  let giliran = 0;
  const bisa = (s, t) => s.istirahat <= t && s.gagal < 3;
  return {
    tersedia: () => kolam.some((s) => bisa(s, Date.now())),
    ringkasan: () => kolam.filter((s) => s.pakai).map((s) => `${s.id} ${s.pakai}×`).join(", ") || "-",
    async tanya(messages, maxTokens) {
      for (let coba = 0; coba < kolam.length; coba += 1) {
        const t = Date.now();
        const s = kolam[(giliran + coba) % kolam.length];
        if (!bisa(s, t)) continue;
        let r;
        try { r = await panggil(s, messages, maxTokens, f); } catch (e) { s.gagal += 1; log(`  · ${s.id}: ${String(e?.name === "TimeoutError" ? "batas waktu" : e?.message ?? e).slice(0, 80)} — kunci lain`); continue; }
        if (r.status === 429 || r.status === 402 || (r.status === 403 && /quota|limit|credit/i.test(await r.clone().text().catch(() => "")))) {
          const badan = await r.text().catch(() => "");
          s.istirahat = istirahatSampai(r.status, r.headers.get("retry-after"), badan, t);
          log(`  · ${s.id} beristirahat sampai ${new Date(s.istirahat).toISOString().slice(11, 16)} UTC (${r.status}) — lanjut kunci lain`);
          continue;
        }
        if (r.status === 401 || r.status === 403) { s.gagal = 3; log(`  · ${s.id}: ditolak (${r.status}) — dilewati`); continue; }
        if (!r.ok) { s.gagal += 1; log(`  · ${s.id}: HTTP ${r.status} — kunci lain`); continue; }
        const j = await r.json().catch(() => ({}));
        const h = teksDari(s, j);
        if (!h.teks.trim()) { s.gagal += 1; continue; }
        s.gagal = 0; s.pakai += 1;
        giliran = (giliran + coba + 1) % kolam.length;
        return { ...h, slot: s.id };
      }
      return null;
    },
  };
}
