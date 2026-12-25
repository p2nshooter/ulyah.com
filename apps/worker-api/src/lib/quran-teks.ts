import type { Env } from "../env.js";

/**
 * Teks Al-Qur'an (Arab Utsmani, transliterasi, terjemahan Indonesia) — baris yang sama dengan isi D1, disalin ke R2
 * oleh scripts/quran-teks-r2.py. Dibaca saat Worker jalan tanpa D1 (akun Cloudflare baru; aturan R2 saja, pemilik,
 * 20 Okt 2026). Disimpan per isolate satu jam, jadi pembaca yang pindah surah cukup satu bacaan R2.
 */
export interface SurahRow {
  id: number;
  name_ar: string;
  name_id: string;
  name_transliteration: string;
  revelation_place: "meccan" | "medinan";
  ayah_count: number;
}

export interface AyahRow {
  id: number;
  number: number;
  text_ar: string;
  text_translit: string | null;
  translation_id: string | null;
}

const TTL_MS = 60 * 60 * 1000;
const cache = new Map<string, { at: number; value: Promise<unknown> }>();

function readCached<T>(env: Env, key: string): Promise<T | null> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value as Promise<T | null>;
  const value = (async () => {
    try {
      const obj = await env.MEDIA_R2?.get(key);
      return obj ? ((await obj.json()) as T) : null;
    } catch {
      return null;
    }
  })();
  cache.set(key, { at: Date.now(), value });
  void value.then((v) => {
    if (v === null) cache.delete(key);
  });
  return value;
}

export const surahList = (env: Env) => readCached<SurahRow[]>(env, "quran/teks/surah.json");
export const surahAyat = (env: Env, id: number) => readCached<AyahRow[]>(env, `quran/teks/${id}.json`);
