import { Hono } from "hono";
import { chatComplete } from "@ulyah/ai-engine";
import type { KeyScope } from "@ulyah/shared/types";
import type { Env } from "../env.js";
import { recordKeyUsage, selectKeyForScope } from "../lib/keypool-db.js";
import { groupPool, listKeySummaries } from "../lib/keypool-store.js";

/**
 * Pintu pusat komando mesin (pemilik, 28 Des 2026: „di website ulyah.com jg banyak api key yg mungkin bisa berguna untuk
 * membantu 1 CPU penulis naskah“). Penulis naskah di GitHub Actions (pusat/otak.py) meminta tulisan ke sini; Worker memakai
 * kunci dari gudangnya sendiri, sehingga tidak ada kunci yang pernah keluar. Hanya model gratis. Token bersama dipasang
 * deploy.yml; tanpa token itu rute ini menjawab 404.
 */
export const pusatRoute = new Hono<{ Bindings: Env }>();

/** Model gratis yang kuat untuk naskah panjang, urut dari yang paling longgar kuotanya. */
const RANTAI: { provider: string; scope: KeyScope; model: string }[] = [
  { provider: "nvidia-nim", scope: "text", model: "meta/llama-3.3-70b-instruct" },
  { provider: "google-ai-studio", scope: "text", model: "gemini-2.5-flash" },
  { provider: "groq", scope: "text", model: "llama-3.3-70b-versatile" },
  { provider: "openrouter", scope: "text", model: "meta-llama/llama-3.3-70b-instruct:free" },
  { provider: "hf-inference", scope: "text", model: "meta-llama/Llama-3.3-70B-Instruct" },
];
const KUNCI_PER_PENYEDIA = 3;

/** Perbandingan waktu tetap, supaya token tidak bisa ditebak dari lama jawaban. */
export function samaRahasia(a: string, b: string): boolean {
  if (!a || a.length !== b.length) return false;
  let beda = 0;
  for (let i = 0; i < a.length; i += 1) beda |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return beda === 0;
}

pusatRoute.use("*", async (c, next) => {
  const token = c.env.PUSAT_TOKEN ?? "";
  const kirim = (c.req.header("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (token.length < 32 || !samaRahasia(token, kirim)) return c.json({ error: "Not found" }, 404);
  await next();
  c.header("Cache-Control", "no-store");
  c.header("x-no-edge-cache", "1");
});

/** Jumlah kunci per penyedia, jenis, dan status — tanpa kunci, nomor, atau nama penyumbang. */
pusatRoute.get("/kunci", async (c) => c.json({ kunci: groupPool(await listKeySummaries(c.env, { fresh: true })) }));

pusatRoute.post("/tulis", async (c) => {
  const b = (await c.req.json().catch(() => null)) as { system?: string; prompt?: string; maxTokens?: number; temperature?: number } | null;
  const prompt = String(b?.prompt ?? "");
  if (!prompt || prompt.length > 60_000 || String(b?.system ?? "").length > 8_000) return c.json({ error: "prompt" }, 400);
  const maxTokens = Math.min(6000, Math.max(50, Number(b?.maxTokens) || 1500));
  const gagal: Record<string, number> = {};
  for (const langkah of RANTAI) {
    for (let i = 0; i < KUNCI_PER_PENYEDIA; i += 1) {
      const pilih = await selectKeyForScope(c.env, langkah.scope, langkah.provider);
      if (!pilih) break;
      const mulai = Date.now();
      try {
        const r = await chatComplete(langkah.provider, pilih.rawKey, prompt, { model: langkah.model, system: b?.system, temperature: b?.temperature, maxTokens, timeoutMs: 170_000 });
        if (!r.text.trim()) throw new Error("kosong");
        await recordKeyUsage(c.env, pilih.entry.id, Date.now() - mulai, true);
        return c.json({ text: r.text, dari: langkah.provider });
      } catch {
        // kunci ini beristirahat (statusnya di gudang), lalu kunci berikutnya; isi galat tidak dikirim keluar
        await recordKeyUsage(c.env, pilih.entry.id, Date.now() - mulai, false);
        gagal[langkah.provider] = (gagal[langkah.provider] ?? 0) + 1;
      }
    }
  }
  return c.json({ error: "semua kunci sedang beristirahat", gagal }, 503);
});
