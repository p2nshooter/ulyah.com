/**
 * Comments: one record per article, shared by both language editions of that article. A comment waits for the editors unless
 * the site's administrator chose otherwise; nothing unseen is ever shown to the public.
 */
import { Tolak, acak, baca, baris, daftar, jatah, json, kini, ubah } from "./inti.mjs";
import { kunci, pembaca, ringkasan } from "./pembaca.mjs";

const MAKS = 400, kunciK = (s, a) => `${s}/k/${a}.json`;
export const meta = (d) => ({ t: String(d.l.filter((x) => x.s === "tunggu").length), n: String(d.l.filter((x) => x.s === "tayang").length), e: String(d.l.at(-1)?.t || 0) });
const tampil = (x, aku) => ({ i: x.i, n: x.n, w: x.w, t: x.t, b: x.b, ...(x.r ? { r: x.r } : {}), ...(x.red ? { red: 1 } : {}), ...(aku && x.u === aku.u ? { ku: 1, ...(x.s === "tunggu" ? { tunggu: 1 } : {}) } : {}) });

export async function rute(c) {
  const { env, req, situs, jalan, b, atur, url } = c;
  if (jalan === "komentar" && req.method === "GET") {
    const a = (await c.indeks()).get(url.searchParams.get("a") || "");
    if (!a) throw new Tolak("artikel", 404);
    const aku = /(?:^|; )__Host-baca=/.test(req.headers.get("cookie") || "") ? await pembaca(env, req, situs) : null, d = await baca(env, kunciK(situs, a.s), 10);
    const l = (d?.l || []).filter((x) => x.s === "tayang" || (aku && x.s === "tunggu" && x.u === aku.u)).map((x) => tampil(x, aku));
    return json({ buka: atur.komentar, l, aku: aku && { n: aku.n, w: aku.w, simpan: (aku.simpan || []).some((x) => x.a === a.s) } });
  }
  if (jalan !== "komentar" && jalan !== "komentar/hapus") return null;
  const aku = await pembaca(env, req, situs);
  if (!aku) throw new Tolak("masukDulu", 401);
  const a = (await c.indeks()).get(String(b.a || ""));
  if (!a) throw new Tolak("artikel", 404);

  if (jalan === "komentar/hapus") {
    await ubah(env, kunciK(situs, a.s), (d) => void (d.l = d.l.filter((x) => !(x.i === b.i && x.u === aku.u) && !(x.r === b.i && d.l.some((y) => y.i === b.i && y.u === aku.u)))), { meta });
    await ubah(env, kunci(situs, aku.u), (p) => void (p.kom = (p.kom || []).filter((x) => x.i !== b.i)), { meta: ringkasan });
    return json({ ok: true });
  }
  if (!atur.komentar) throw new Tolak("komentarTutup", 403);
  const isi = baris(b.t, 2000);
  if (isi.length < 3) throw new Tolak("pendek");
  if (!(await jatah(env, `komentar-${situs}-${aku.u}`, 10, 60))) throw new Tolak("terlaluSering", 429);
  const tautan = (isi.match(/https?:\/\/|www\.|\b[\w-]+\.(?:com|net|ru|cn|xyz|top|shop|info|biz)\b/gi) || []).length;
  const kata = (atur.kata || "").toLowerCase().split(/[,\n]/).map((x) => x.trim()).filter((x) => x.length > 1), kasar = kata.some((x) => isi.toLowerCase().includes(x));
  const percaya = atur.moderasi === "tanpa" || (atur.moderasi === "tepercaya" && (aku.baik || 0) >= 2);
  const x = { i: acak(8), u: aku.u, n: aku.n, w: aku.w, t: kini(), b: isi, s: percaya && !tautan && !kasar ? "tayang" : "tunggu", ...(tautan || kasar ? { tanda: kasar ? "kata" : "tautan" } : {}) };
  await ubah(env, kunciK(situs, a.s), (d) => {
    if (d.l.length >= MAKS) throw new Tolak("penuh", 409);
    if (d.l.some((y) => y.u === aku.u && y.b === isi)) throw new Tolak("sudahAda", 409);
    if (b.r) {
      // Answers stay one level deep: an answer to an answer belongs to the same conversation.
      const induk = d.l.find((y) => y.i === b.r && y.s === "tayang");
      if (induk) x.r = induk.r || induk.i;
    }
    d.l.push(x);
  }, { awal: { l: [] }, meta });
  await ubah(env, kunci(situs, aku.u), (p) => void (p.kom = [{ a: a.s, i: x.i }, ...(p.kom || [])].slice(0, 500)), { meta: ringkasan });
  return json({ k: tampil(x, aku) });
}

export async function hapusKomentarOrang(env, situs, p) {
  for (const a of new Set((p.kom || []).map((x) => x.a))) await ubah(env, kunciK(situs, a), (d) => void (d.l = d.l.filter((x) => x.u !== p.u)), { meta });
}

/* ── for the editors ── */
/** `s`: tunggu (waiting), tayang (shown) or tolak (refused). Newest first. */
export async function kumpulan(env, situs, s, maks = 200) {
  const o = (await daftar(env, `${situs}/k/`, 3000)).filter((x) => s === "tolak" || +(x.customMetadata?.[s === "tunggu" ? "t" : "n"] || 0) > 0).sort((x, y) => +(y.customMetadata?.e || 0) - +(x.customMetadata?.e || 0)).slice(0, 60);
  const isi = await Promise.all(o.map(async (x) => [x.key.slice(situs.length + 3, -5), await baca(env, x.key)]));
  return isi.flatMap(([a, d]) => (d?.l || []).filter((x) => x.s === s).map((x) => ({ a, ...x, ...(x.r ? { ke: d.l.find((y) => y.i === x.r)?.n } : {}) }))).sort((x, y) => y.t - x.t).slice(0, maks);
}
export async function hitung(env, situs) {
  const o = await daftar(env, `${situs}/k/`, 3000), n = (k) => o.reduce((j, x) => j + +(x.customMetadata?.[k] || 0), 0);
  return { tunggu: n("t"), tayang: n("n") };
}
export async function putuskan(env, situs, a, i, aksi) {
  let orang = null;
  const d = await ubah(env, kunciK(situs, a), (x) => {
    const k = x.l.find((y) => y.i === i);
    if (!k) return false;
    if (aksi === "hapus") x.l = x.l.filter((y) => y.i !== i && y.r !== i);
    else {
      if (aksi === "tayang" && k.s !== "tayang") orang = k.u;
      k.s = aksi;
    }
  }, { meta });
  if (!d) throw new Tolak("artikel", 404);
  // Two approved comments make a reader "trusted", for the setting that lets trusted readers through.
  if (orang) await ubah(env, kunci(situs, orang), (p) => void (p.baik = (p.baik || 0) + 1), { meta: ringkasan });
}
export async function jawab(env, situs, a, r, teks, nama, w) {
  const isi = baris(teks, 2000);
  if (isi.length < 2) throw new Tolak("pendek");
  await ubah(env, kunciK(situs, a), (d) => {
    const induk = d.l.find((y) => y.i === r);
    if (!induk) throw new Tolak("artikel", 404);
    if (induk.s === "tunggu") induk.s = "tayang";
    d.l.push({ i: acak(8), n: nama, w, t: kini(), b: isi, s: "tayang", r: induk.r || induk.i, red: 1 });
  }, { meta });
}
