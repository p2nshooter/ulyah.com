/**
 * Cuplikan jawaban API untuk modul yang masih membaca D1 (dibaca Worker: src/lib/cuplikan.ts). Database SQLite dibuat
 * dari migrasi + seed (urutan seperti deploy.yml), rute Worker yang sama dijalankan di atasnya, jawabannya dikemas ke R2.
 *
 *   tsx apps/worker-api/scripts/api-cuplikan.ts [--cek]   (--cek: tanpa jaringan, hanya membuat dan menghitung)
 * Env: CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_KEY, CLOUDFLARE_EMAIL, R2_BUCKET (default ulyah-media).
 */
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Hono } from "hono";
import { contentRoute } from "../src/routes/content.js";
import { quranRoute } from "../src/routes/quran.js";
import { donateRoute } from "../src/routes/donate.js";
import { AWALAN_CUPLIKAN, hariKe, kunciCuplikan, pecahanIndeks } from "../src/lib/cuplikan.js";

const CEK = process.argv.includes("--cek");
const SKEMA = join(dirname(fileURLToPath(import.meta.url)), "../../../packages/db-schema");
const fetchAsli = globalThis.fetch;
globalThis.fetch = async () => new Response("", { status: 503 }); // rute tidak boleh memanggil layanan luar
(globalThis as { caches?: unknown }).caches = { default: { match: async () => undefined, put: async () => {}, delete: async () => false } };

// ─── SQLite dari migrasi + seed ───
const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: false });
const URUTAN = ("quran_seed quran_seed_bn quran_seed_de quran_seed_en quran_seed_es quran_seed_fr quran_seed_ru quran_seed_sv quran_seed_tr quran_seed_ur quran_seed_zh curated_content kisah_yusuf hadith_shahih "
  + "hadith_bukhari hadith_muslim hadith_tirmidhi hadith_abudawud hadith_nasai hadith_ibnmajah hadith_malik hadith_nawawi hadith_qudsi hadith_dehlawi hadith_ahmad_darimi_catalog hadith_ahmad hadith_darimi hadith_riyadhus "
  + "kisah_musa kisah_dzulqarnain kisah_ashabul_kahfi kisah_luqman kisah_qarun kisah_ashabul_ukhdud kisah_ashabul_fil kisah_ashabul_qaryah kisah_ashabul_jannah kisah_habil_qabil kisah_kaum_saba kisah_ashabus_sabt kisah_sapi_betina "
  + "kisah_nuh kisah_maryam kisah_sulaiman kisah_ibrahim kisah_adam kisah_idris kisah_hud kisah_salih kisah_lut kisah_ismail kisah_ishaq kisah_yaqub kisah_ayyub kisah_syuaib kisah_harun kisah_dzulkifli kisah_dawud kisah_ilyas kisah_ilyasa kisah_yunus kisah_muhammad "
  + "wali_songo ulama_nusantara kitab_library pesantren_kitab pesantren_desc_upgrade pesantren_aqidatul_full pesantren_full_texts pesantren_balaghah pesantren_faraidh_mantiq pesantren_full_texts_2 amalan_harian asmaul_husna kisah_anak kisah_anak_batch2 audiobook_library "
  + "kisah_person_nabi kisah_person_sahabat kisah_person_ulama kisah_person_tabiin pesantren_full_texts_3 pesantren_full_texts_4 pesantren_sullamtaufiq amalan_doa_mustajab kisah_nabi_full kisah_nabi_full_v2 kisah_tokoh_full nasakh_mansukh").split(" ").map((n) => `${n}.sql`);
const jalankan = (path: string) => {
  // INSERT OR IGNORE: baris ganda antar-seed (mis. ebooks Nabi Nuh) tidak boleh menghentikan sisa berkas
  try { db.exec(readFileSync(path, "utf8").replace(/^(\s*)INSERT INTO\b/gm, "$1INSERT OR IGNORE INTO")); } catch (e) { console.log(`! ${path.split("/").pop()}: ${String((e as Error).message).slice(0, 120)}`); }
};
for (const f of readdirSync(join(SKEMA, "migrations")).filter((f) => f.endsWith(".sql")).sort()) jalankan(join(SKEMA, "migrations", f));
const seed = readdirSync(join(SKEMA, "seed")).filter((f) => f.endsWith(".sql"));
for (const f of [...URUTAN.filter((f) => seed.includes(f)), ...seed.filter((f) => !URUTAN.includes(f)).sort()]) jalankan(join(SKEMA, "seed", f));

function pernyataan(q: string, args: unknown[] = []): Record<string, unknown> {
  const siap = () => {
    let s = q;
    let a = args.map((x) => (x === undefined ? null : typeof x === "boolean" ? Number(x) : x)) as SQLInputValue[];
    if (/\?\d/.test(q)) { const urut: SQLInputValue[] = []; s = q.replace(/\?(\d+)/g, (_m, n) => { urut.push(a[Number(n) - 1]!); return "?"; }); a = urut; }
    return { st: db.prepare(s), a };
  };
  return {
    bind: (...x: unknown[]) => pernyataan(q, x),
    first: async (kol?: string) => { const { st, a } = siap(); const r = (st.get(...a) as Record<string, unknown> | undefined) ?? null; return r && kol ? r[kol] : r; },
    all: async () => { const { st, a } = siap(); return { results: st.all(...a), success: true, meta: {} }; },
    run: async () => { const { st, a } = siap(); const r = st.run(...a); return { success: true, meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; },
    raw: async () => { const { st, a } = siap(); return st.all(...a).map((x) => Object.values(x as object)); },
  };
}
const DB = { prepare: (q: string) => pernyataan(q), batch: async (s: { all: () => Promise<unknown> }[]) => Promise.all(s.map((x) => x.all())), exec: async (q: string) => { db.exec(q); return {}; } };
const kosong = async () => null;
const env = {
  DB, CACHE_KV: { get: kosong, getWithMetadata: async () => ({ value: null, metadata: null }), put: async () => {}, delete: async () => {}, list: async () => ({ keys: [], list_complete: true }) },
  MEDIA_R2: { get: kosong, head: kosong, put: async () => ({}), delete: async () => {}, list: async () => ({ objects: [], truncated: false }) },
} as never;
const ctx = { waitUntil: (p: Promise<unknown>) => { p.catch(() => {}); }, passThroughOnException: () => {}, props: {} } as never;

// ─── jalankan rute ───
const app = new Hono();
app.route("/content", contentRoute);
app.route("/quran", quranRoute);
app.route("/donate", donateRoute);
const pesanGagal = new Map<string, string>();
app.onError((e, c) => { pesanGagal.set(new URL(c.req.url).pathname.replace(/\/[^/]*\d[^/]*/g, "/N"), String(e.message).slice(0, 160)); return c.text("gagal", 500); });
const hasil = new Map<string, string>();
const gagal = new Map<string, number>();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type J = any;
async function ambil(path: string, t?: number): Promise<J> {
  const url = new URL(`https://api.ulyah.com${path}`);
  const r = await app.fetch(new Request(url), env, ctx);
  const badan = await r.text();
  if (r.status !== 200) { const k = `${r.status} ${url.pathname.replace(/\/[^/]*\d[^/]*/g, "/N")}`; gagal.set(k, (gagal.get(k) ?? 0) + 1); return null; }
  hasil.set(kunciCuplikan(url, t), badan);
  try { return JSON.parse(badan); } catch { return null; }
}
function nilai(j: J, k: string, out = new Set<string>()): Set<string> {
  if (Array.isArray(j)) j.forEach((x) => nilai(x, k, out));
  else if (j && typeof j === "object") for (const [key, v] of Object.entries(j)) { if (key === k && (typeof v === "string" || typeof v === "number")) out.add(String(v)); else nilai(v, k, out); }
  return out;
}
const terbesar = (j: J): number => (Array.isArray(j) ? j.length : j && typeof j === "object" ? Math.max(0, ...Object.values(j).map(terbesar)) : 0);
async function halaman(dasar: string, maks = 3000): Promise<J[]> {
  const semua: J[] = [];
  let lalu = "";
  for (let p = 1; p <= maks; p += 1) {
    const j = await ambil(`${dasar}${dasar.includes("?") ? "&" : "?"}page=${p}`);
    if (!j) break;
    const s = JSON.stringify(j, (k, v) => (k === "page" ? undefined : v));
    if (terbesar(j) === 0 || s === lalu) break;
    lalu = s; semua.push(j);
  }
  return semua;
}
const enc = encodeURIComponent;
async function jalan(): Promise<void> {
  for (const lang of ["id", "en"]) {
    const L = `lang=${lang}`;
    const kat = await ambil(`/content/categories?${L}`);
    await ambil(`/content/categories?${L}&countedOnly=1`);
    const cerita = new Set<string>();
    for (const p of await halaman(`/content/stories?${L}`)) nilai(p.stories ?? p, "slug", cerita);
    for (const c of nilai(kat, "slug")) for (const p of await halaman(`/content/stories?category=${enc(c)}&${L}`)) nilai(p.stories ?? p, "slug", cerita);
    for (const s of cerita) await ambil(`/content/stories/${enc(s)}?${L}`);
    await halaman(`/content/ebooks?${L}`);
    const kk = await ambil(`/content/kitab/categories?${L}`);
    const buku = new Set<string>();
    for (const s of nilai(kk, "slug")) for (const p of await halaman(`/content/kitab/category/${enc(s)}?${L}`)) nilai(p.books ?? p, "id", buku);
    for (const id of buku) await ambil(`/content/kitab/book/${enc(id)}?${L}`);
    const koleksi = await ambil(`/content/hadits/collections?${L}`);
    for (const s of nilai(koleksi, "slug")) {
      await halaman(`/content/hadits/${enc(s)}?${L}`);
      for (const n of [20, 25]) {
        const contoh = await ambil(`/content/hadits/${enc(s)}/sanad-sample?limit=${n}&${L}`);
        for (const h of nilai(contoh, "hadith_number")) await ambil(`/content/hadits/${enc(s)}/${enc(h)}/sanad?${L}`);
      }
    }
    await ambil(`/content/pesantren/categories?${L}`);
    for (const s of nilai(await ambil(`/content/pesantren/kitab?${L}`), "slug")) await ambil(`/content/pesantren/kitab/${enc(s)}?${L}`);
    for (const s of nilai(await ambil(`/content/kisah-anak?${L}`), "slug")) await ambil(`/content/kisah-anak/${enc(s)}?${L}`);
    const tokoh = new Set<string>();
    const kategoriTokoh = new Set(["nabi", "sahabat", "tabiin", "ulama"]);
    const semuaTokoh = await ambil(`/content/kisah-tokoh?${L}`);
    nilai(semuaTokoh, "slug", tokoh); nilai(semuaTokoh, "category", kategoriTokoh);
    for (const c of kategoriTokoh) nilai(await ambil(`/content/kisah-tokoh?category=${enc(c)}&${L}`), "slug", tokoh);
    for (const s of tokoh) await ambil(`/content/kisah-tokoh/${enc(s)}?${L}`);
    for (const p of ["kids-audio", "amalan/categories", "amalan/all", "nasakh", "live-streams", "video-anak", "hajj-packages", "site-pages", "sitemap"]) await ambil(`/content/${p}?${L}`);
    await ambil(`/donate/impact?${L}`);
  }
  // widget harian: 400 hari sejak awal jendela 30 hari ini (kunci tetap selama jendela itu)
  const awal = Math.floor(hariKe() / 30) * 30;
  const nowAsli = Date.now;
  for (let h = awal; h < awal + 400; h += 1) {
    const t = h * 86_400_000 + 43_200_000;
    Date.now = () => t;
    for (const lang of ["id", "en"]) { await ambil(`/quran/random?lang=${lang}`, t); await ambil(`/quran/hadits-of-day?lang=${lang}`, t); }
  }
  Date.now = nowAsli;
  await kemas();
}

// ─── kemas + unggah ───
async function kemas(): Promise<void> {
  const MAKS_PAKET = 20 * 1024 * 1024;
  const paket: Buffer[] = [];
  let isi: Buffer[] = [], ukuran = 0;
  const peta: Record<string, Record<string, [number, number, number]>> = {};
  const sidik = createHash("sha256");
  for (const [k, badan] of [...hasil].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const b = Buffer.from(badan);
    if (ukuran && ukuran + b.length > MAKS_PAKET) { paket.push(Buffer.concat(isi)); isi = []; ukuran = 0; }
    (peta[await pecahanIndeks(k)] ??= {})[k] = [paket.length, ukuran, b.length];
    isi.push(b); ukuran += b.length; sidik.update(k).update(b);
  }
  if (ukuran) paket.push(Buffer.concat(isi));
  const versi = sidik.digest("hex").slice(0, 16);
  const total = paket.reduce((n, p) => n + p.length, 0);
  console.log(`cuplikan ${versi}: ${hasil.size} jawaban · ${(total / 1e6).toFixed(1)} MB · ${paket.length} paket · ${Object.keys(peta).length} indeks`);
  console.log("tidak 200:", [...gagal].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, n]) => `${k}×${n}`).join(", ") || "-");
  for (const [p, m] of [...pesanGagal].slice(0, 8)) console.log(`  galat ${p}: ${m}`);
  const rute = new Map<string, number>();
  for (const k of hasil.keys()) { const r = k.split("?")[0]!.split("/").slice(0, 3).join("/"); rute.set(r, (rute.get(r) ?? 0) + 1); }
  console.log("per rute:", [...rute].sort((a, b) => b[1] - a[1]).map(([r, n]) => `${r}=${n}`).join(" "));
  if (hasil.size < 500) throw new Error("terlalu sedikit jawaban — tidak diunggah");
  if (CEK) return;

  const { CLOUDFLARE_ACCOUNT_ID: acc = "", CLOUDFLARE_API_KEY: key = "", CLOUDFLARE_EMAIL: email = "", R2_BUCKET: bucket = "ulyah-media" } = process.env;
  if (!acc || !key || !email) throw new Error("kredensial Cloudflare tidak ada");
  const alamat = (k: string) => `https://api.cloudflare.com/client/v4/accounts/${acc}/r2/buckets/${bucket}/objects/${encodeURIComponent(k)}`;
  const kepala = { "X-Auth-Email": email, "X-Auth-Key": key };
  async function r2(method: string, k: string, body?: Buffer | string): Promise<Response> {
    for (let i = 0; ; i += 1) {
      const r = await fetchAsli(alamat(k), { method, headers: kepala, body }).catch(() => null);
      if (r && (r.ok || r.status === 404)) return r;
      if (i >= 5) throw new Error(`R2 ${method} ${k}: ${r?.status ?? "jaringan"}`);
      await new Promise((s) => setTimeout(s, 3000 * (i + 1)));
    }
  }
  const lamaR = await r2("GET", `${AWALAN_CUPLIKAN}/versi.json`);
  const lama = (lamaR.ok ? await lamaR.json() : {}) as { versi?: string; berkas?: string[]; sebelumnya?: string[] };
  if (lama.versi === versi) { console.log("cuplikan sudah terbaru"); return; }
  const antre: [string, Buffer | string][] = [
    ...paket.map((p, i): [string, Buffer] => [`${AWALAN_CUPLIKAN}/${versi}/p-${i}.bin`, p]),
    ...Object.entries(peta).map(([hh, m]): [string, string] => [`${AWALAN_CUPLIKAN}/${versi}/i-${hh}.json`, JSON.stringify(m)]),
  ];
  for (let i = 0; i < antre.length; i += 6) await Promise.all(antre.slice(i, i + 6).map(([k, b]) => r2("PUT", k, b)));
  await r2("PUT", `${AWALAN_CUPLIKAN}/versi.json`, JSON.stringify({ versi, berkas: antre.map(([k]) => k), sebelumnya: lama.berkas ?? [] }));
  // dua generasi lalu dihapus (yang sebelumnya masih dipakai sampai penunjuk di Worker disegarkan)
  for (const k of lama.sebelumnya ?? []) await r2("DELETE", k).catch(() => {});
  console.log(`diunggah: ${antre.length} berkas → ${bucket}`);
}

jalan().catch((e) => { console.error(e); process.exit(1); });
