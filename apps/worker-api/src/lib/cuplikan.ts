import type { Env } from "../env.js";

/**
 * Cuplikan jawaban API (R2) untuk modul yang masih membaca D1 (pemilik, 26 Des 2026: „website ulyah.com dan web muslim
 * yg butuh perbaikan“; aturan R2 saja). scripts/api-cuplikan.ts menjalankan rute yang sama di atas SQLite dari
 * migrasi + seed, lalu menyimpan jawabannya; saat rute melempar D1OffError, jawaban cuplikan yang dikirim.
 *
 * R2: api-cuplikan/versi.json → {versi}; api-cuplikan/<versi>/i-<hh>.json = {kunci: [paket, awal, panjang]}
 * (hh = byte pertama SHA-1 kunci, hex); api-cuplikan/<versi>/p-<n>.bin = jawaban JSON berderet (dibaca dengan range).
 */
export const AWALAN_CUPLIKAN = "api-cuplikan";
/** Rute yang jawabannya berganti tiap hari — cuplikannya dibuat per hari. */
const HARIAN = /^\/quran\/(random|hadits-of-day)$/;
export const hariKe = (t = Date.now()): number => Math.floor(t / 86_400_000);

/** Kunci yang sama dipakai pembuat dan pembaca: query terurut, lang hanya id/en, tanpa tenant/nocache/page=1. */
export function kunciCuplikan(url: URL, t = Date.now()): string {
  const q: [string, string][] = [];
  let lang = "id";
  for (const [k, v] of url.searchParams) {
    if (k === "tenant" || k === "nocache" || v === "" || (k === "page" && v === "1")) continue;
    if (k === "lang") lang = v === "id" ? "id" : "en";
    else q.push([k, v]);
  }
  q.push(["lang", lang]);
  if (HARIAN.test(url.pathname)) q.push(["hari", String(hariKe(t))]);
  q.sort(([a], [b]) => a.localeCompare(b));
  return `${decodeURIComponent(url.pathname)}?${q.map(([k, v]) => `${k}=${v}`).join("&")}`;
}

export async function pecahanIndeks(kunci: string): Promise<string> {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-1", new TextEncoder().encode(kunci)));
  return (h[0] ?? 0).toString(16).padStart(2, "0");
}

type Entri = [number, number, number];
let versi: { at: number; nilai: string | null } = { at: 0, nilai: null };
const indeks = new Map<string, Record<string, Entri>>();

/** Jawaban cuplikan untuk permintaan GET ini, atau null bila tidak ada. */
export async function bacaCuplikan(env: Env, alamat: string): Promise<ReadableStream | null> {
  const r2 = env.MEDIA_R2;
  if (!r2) return null;
  if (Date.now() - versi.at > 300_000) {
    const o = await r2.get(`${AWALAN_CUPLIKAN}/versi.json`);
    const nilai = o ? (((await o.json()) as { versi?: string }).versi ?? null) : null;
    if (nilai !== versi.nilai) indeks.clear();
    versi = { at: Date.now(), nilai };
  }
  if (!versi.nilai) return null;
  const kunci = kunciCuplikan(new URL(alamat));
  const hh = await pecahanIndeks(kunci);
  let peta = indeks.get(hh);
  if (!peta) {
    const o = await r2.get(`${AWALAN_CUPLIKAN}/${versi.nilai}/i-${hh}.json`);
    if (!o) return null;
    peta = (await o.json()) as Record<string, Entri>;
    indeks.set(hh, peta);
  }
  const e = peta[kunci];
  if (!e) return null;
  const [paket, offset, length] = e;
  const obj = await r2.get(`${AWALAN_CUPLIKAN}/${versi.nilai}/p-${paket}.bin`, { range: { offset, length } });
  return obj?.body ?? null;
}
