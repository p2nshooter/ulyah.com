import { Hono } from "hono";
import { decryptApiKey } from "@ulyah/shared/crypto";
import type { Env } from "../env.js";
import { getKeyRow, listKeySummaries, setKeyState, type KeySummary } from "../lib/keypool-store.js";

/**
 * Pintu penulis Media Bahari (pemilik, 29 Des 2026, tentang gudang kunci di halaman admin: „Manfaatin ini“). Mesin berita
 * mediabahari.id di GitHub Actions meminta tulisan dan terjemahan ke sini.
 *
 * - Penelepon dibuktikan token OIDC yang ditandatangani GitHub (penerbit, tujuan, repositori, cabang, masa berlaku), jadi
 *   tidak ada kunci yang dibagikan dan tidak ada kunci yang keluar dari Worker ini.
 * - SATU kunci Google AI Studio, tetap yang sama. Batas gratis Google berlaku per proyek; mesin bekerja di dalam batas satu
 *   proyek dan berhenti saat Google bilang habis. Kunci tidak pernah diputar untuk melewati batas.
 * - Hanya kunci yang ditempel pemilik sendiri sekaligus banyak di halaman admin. Kunci sumbangan pengunjung tidak dipakai:
 *   penyumbang memberikannya untuk Ulyah.
 * - Hanya model Gemma 4. Di Gemini API model ini selalu gratis, jadi tidak mungkin ada tagihan.
 */
export const penulisRoute = new Hono<{ Bindings: Env }>();

const PENERBIT = "https://token.actions.githubusercontent.com";
export const TUJUAN = "penulis-ulyah";
export const PENELEPON: Record<string, string> = { "p2nshooter/axtodev": "refs/heads/main" };
export const MODEL = new Set(["gemma-4-31b-it", "gemma-4-26b-a4b-it"]);
const PILIHAN = "c/penulis/media-bahari.json";
const GANTI_MAKS = 3; // paling banyak tiga kali ganti kunci mati per hari; selebihnya menunggu pemilik

const bytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const uraikan = (s: string) => JSON.parse(new TextDecoder().decode(bytes(s))) as Record<string, unknown>;
let jwks: { at: number; keys: (JsonWebKey & { kid?: string })[] } = { at: 0, keys: [] };

/** Memeriksa token OIDC GitHub Actions; melempar galat bila ada satu saja yang tidak cocok. */
export async function periksaOidc(token: string, ambil: typeof fetch = fetch, kini = Date.now()): Promise<void> {
  const [h, p, s] = token.split(".");
  if (!h || !p || !s) throw new Error("token");
  const kepala = uraikan(h);
  const isi = uraikan(p);
  if (kepala.alg !== "RS256" || !kepala.kid) throw new Error("alg");
  if (isi.iss !== PENERBIT || isi.aud !== TUJUAN) throw new Error("tujuan");
  if (!Object.hasOwn(PENELEPON, String(isi.repository)) || PENELEPON[String(isi.repository)] !== isi.ref) throw new Error("repositori");
  if (!(Number(isi.exp) * 1000 > kini) || !(Number(isi.iat) * 1000 <= kini + 60_000)) throw new Error("waktu");
  if (!jwks.keys.some((k) => k.kid === kepala.kid) || kini - jwks.at > 3_600_000) {
    const j = (await (await ambil(`${PENERBIT}/.well-known/jwks`)).json()) as { keys?: typeof jwks.keys };
    jwks = { at: kini, keys: j.keys ?? [] };
  }
  const k = jwks.keys.find((x) => x.kid === kepala.kid);
  if (!k) throw new Error("kunci GitHub");
  const kunci = await crypto.subtle.importKey("jwk", { kty: k.kty, n: k.n, e: k.e, alg: "RS256", ext: true }, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  if (!(await crypto.subtle.verify("RSASSA-PKCS1-v1_5", kunci, bytes(s), new TextEncoder().encode(`${h}.${p}`)))) throw new Error("tanda tangan");
}

/**
 * Kunci Google yang ditempel pemilik: bagian dari tempelan sedikitnya 12 kunci dalam 10 menit. Formulir sumbangan untuk
 * pengunjung dibatasi 10 kunci per jam, jadi kunci dari sana tidak pernah membentuk kelompok sebesar itu.
 */
export function milikPemilik(rows: KeySummary[]): KeySummary[] {
  const l = rows
    .filter((k) => k.provider === "google-ai-studio" && k.donated_by_client_id === null && k.donor_label !== "anonymous donor" && !/@/.test(k.donor_label ?? ""))
    .map((k) => ({ k, t: Date.parse(/[zZ+]/.test(k.created_at) ? k.created_at : `${k.created_at.replace(" ", "T")}Z`) }))
    .filter((x) => Number.isFinite(x.t))
    .sort((a, b) => a.t - b.t || a.k.id - b.k.id);
  return l.filter((x) => l.filter((y) => Math.abs(y.t - x.t) <= 600_000).length >= 12).map((x) => x.k);
}

interface Pilihan {
  id: number;
  mati: number[];
  hari: string;
  ganti: number;
}
const hariIni = () => new Date().toISOString().slice(0, 10);

/** Isi kunci, atau null bila berkasnya tidak ada atau tersimpan dengan sandi lama yang tidak bisa dibuka lagi. */
async function bukaKunci(env: Env, id: number): Promise<string | null> {
  const row = await getKeyRow(env, id);
  if (!row?.key_ref) return null;
  try {
    return (await decryptApiKey({ ciphertext: row.key_ref, iv: row.key_iv }, env.KEY_ENCRYPTION_SECRET)).trim() || null;
  } catch {
    return null;
  }
}

/**
 * Kunci tetap mesin ini; dipilih sekali, lalu disimpan. Diganti hanya bila Google menolaknya sebagai kunci. Yang dicoba lebih dulu:
 * kunci yang lulus uji terakhirnya, dari tempelan terbaru. Kunci yang tidak bisa dibuka dilewati dan dicatat supaya tidak dicoba lagi.
 */
async function kunciTetap(env: Env): Promise<{ id: number; rawKey: string; p: Pilihan } | null> {
  if (!env.MEDIA_R2) return null;
  const p = ((await (await env.MEDIA_R2.get(PILIHAN))?.json()) as Pilihan | undefined) ?? { id: 0, mati: [], hari: hariIni(), ganti: 0 };
  if (p.id) {
    const rawKey = await bukaKunci(env, p.id);
    if (rawKey) return { id: p.id, rawKey, p };
    p.mati = [...p.mati, p.id];
  }
  const nilai = (k: KeySummary) => (k.last_test_passed ? 2 : 0) + (k.status === "active" ? 1 : 0);
  const calon = milikPemilik(await listKeySummaries(env))
    .filter((k) => !p.mati.includes(k.id) && k.status !== "rejected")
    .reverse()
    .sort((a, b) => nilai(b) - nilai(a));
  for (const k of calon.slice(0, 15)) {
    const rawKey = await bukaKunci(env, k.id);
    if (!rawKey) {
      p.mati.push(k.id);
      continue;
    }
    const baru = { ...p, id: k.id, mati: p.mati.slice(-200) };
    await env.MEDIA_R2.put(PILIHAN, JSON.stringify(baru));
    return { id: k.id, rawKey, p: baru };
  }
  await env.MEDIA_R2.put(PILIHAN, JSON.stringify({ ...p, id: 0, mati: p.mati.slice(-200) }));
  return null;
}

async function tandaiMati(env: Env, p: Pilihan): Promise<boolean> {
  const ganti = p.hari === hariIni() ? p.ganti + 1 : 1;
  if (ganti > GANTI_MAKS) return false;
  await env.MEDIA_R2?.put(PILIHAN, JSON.stringify({ id: 0, mati: [...p.mati, p.id].slice(-200), hari: hariIni(), ganti }));
  await setKeyState(env, p.id, { status: "pending_verification", passed: false });
  return true;
}

/** Sebab 429 dari Google: batas harian atau batas menit, dan berapa detik lagi boleh dicoba. */
export function bacaBatas(isi: string): { harian: boolean; detik: number } {
  const harian = /PerDay/i.test(isi);
  const d = Number(/"retryDelay":\s*"(\d+)/.exec(isi)?.[1] ?? 0);
  return { harian, detik: Math.min(3600, d || (harian ? 3600 : 30)) };
}

penulisRoute.use("*", async (c, next) => {
  try {
    await periksaOidc((c.req.header("authorization") ?? "").replace(/^Bearer\s+/i, ""));
  } catch {
    return c.json({ error: "Not found" }, 404);
  }
  await next();
  c.header("Cache-Control", "no-store");
  c.header("x-no-edge-cache", "1");
});

/** Galat yang tidak terduga: sebabnya disebut singkat supaya mesin bisa dirawat; apa pun yang mirip kunci disamarkan. */
penulisRoute.onError((e, c) => c.json({ error: `galat ${e.name}: ${e.message.replace(/[\w-]{20,}/g, "…").slice(0, 90)}` }, 500));

penulisRoute.post("/tulis", async (c) => {
  const b = (await c.req.json().catch(() => null)) as { model?: string; system?: string; prompt?: string; maxTokens?: number; temperature?: number } | null;
  const prompt = String(b?.prompt ?? "");
  const model = String(b?.model ?? "gemma-4-31b-it");
  if (!prompt || prompt.length > 90_000 || String(b?.system ?? "").length > 8_000 || !MODEL.has(model)) return c.json({ error: "permintaan" }, 400);
  const k = await kunciTetap(c.env);
  if (!k) return c.json({ error: "belum ada kunci Google milik pemilik yang bisa dipakai" }, 503);
  let r: Response;
  try {
    r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": k.rawKey },
      body: JSON.stringify({
        ...(b?.system ? { systemInstruction: { parts: [{ text: b.system }] } } : {}),
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: Math.min(8192, Math.max(20, Number(b?.maxTokens) || 1500)), temperature: Math.min(1.5, Math.max(0, Number(b?.temperature ?? 0.4))), thinkingConfig: { thinkingLevel: "minimal" } },
      }),
      signal: AbortSignal.timeout(240_000),
    });
  } catch {
    return c.json({ error: "sibuk" }, 503);
  }
  if (!r.ok) {
    const isi = await r.text().catch(() => "");
    if (r.status === 429) return c.json({ error: "batas", ...bacaBatas(isi) }, 429);
    if (r.status === 401 || r.status === 403 || (r.status === 400 && /API_KEY_INVALID|API key/i.test(isi))) {
      const diganti = await tandaiMati(c.env, k.p);
      return c.json({ error: diganti ? "kunci diganti" : "kunci" }, 503);
    }
    return c.json({ error: r.status >= 500 ? "sibuk" : `ditolak ${r.status}` }, r.status >= 500 ? 503 : 422);
  }
  const j = (await r.json()) as { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[]; usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number } };
  const text = (j.candidates?.[0]?.content?.parts ?? []).filter((x) => !x.thought).map((x) => x.text ?? "").join("");
  if (!text.trim()) return c.json({ error: "kosong" }, 502);
  return c.json({ text, tuntas: j.candidates?.[0]?.finishReason !== "MAX_TOKENS", masuk: j.usageMetadata?.promptTokenCount ?? 0, keluar: j.usageMetadata?.candidatesTokenCount ?? 0 });
});
