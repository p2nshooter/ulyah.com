/**
 * The owner's newsroom at mediabahari.id, menu "Website artikel". It lives in another Cloudflare account, so it asks here:
 * POST /portal/api/pusat with a header signed by its own key (shown at mediabahari.id/kunci-portal.json) over the time and the body.
 *   angka   numbers of every site, which ones are in demo, and when the password for all sites was set
 *   jual    demo or live, for one site or several
 *   sandi   the password for all sites: only its signature per site, stretched in the owner's browser
 *   tiket   a one-time address that opens one site's administration
 */
import { Tolak, acak, baca, daftar, json, kini, sha256, terbukti, ubah } from "./inti.mjs";
import { AWAL, JUAL } from "./kelola.mjs";

const KUNCI = "https://mediabahari.id/kunci-portal.json";

async function angka(env, situs) {
  const [k, p] = await Promise.all([daftar(env, `${situs}/k/`, 1000), daftar(env, `${situs}/p/`, 1000)]), n = (x) => k.reduce((j, o) => j + +(o.customMetadata?.[x] || 0), 0);
  return { t: n("t"), n: n("n"), p: p.length };
}

export async function pusat({ env, req, b, teks }) {
  const d = await terbukti(env, KUNCI, req.headers.get("x-portal-pusat"));
  if (!d || d.h !== (await sha256(teks))) throw new Tolak("asal", 403);
  const semua = [...new Set(`${env.SITUS || ""},${env.TITIP || ""}`.split(",").filter(Boolean))], kena = [].concat(b.h || []).filter((h) => semua.includes(h));
  if (b.a === "angka") {
    const [n, j, a] = await Promise.all([Promise.all(semua.map(async (h) => [h, await angka(env, h)])), baca(env, JUAL), baca(env, AWAL)]);
    return json({ situs: Object.fromEntries(n), jual: j?.s || {}, sandi: a?.v || 0 });
  }
  if (b.a === "jual" && kena.length && ["demo", "live"].includes(b.m)) {
    await ubah(env, JUAL, (x) => { x.s ||= {}; for (const h of kena) x.s[h] = { ...x.s[h], m: b.m }; }, { awal: { s: {} } });
    return json({ ok: true });
  }
  if (b.a === "sandi" && b.s && semua.every((h) => /^[0-9a-f]{64}$/.test(b.s[h] || ""))) {
    await ubah(env, AWAL, (x) => void Object.assign(x, { s: Object.fromEntries(semua.map((h) => [h, b.s[h]])), v: d.t }), { awal: {} });
    return json({ ok: true });
  }
  if (b.a === "tiket" && kena.length === 1) {
    const t = acak(33);
    await env.DATA.put(`_umum/tiket/${t}`, JSON.stringify({ s: kena[0], a: kini() + 12e4 }));
    return json({ u: `https://${kena[0]}/portal/api/admin/tiket?t=${t}` });
  }
  throw new Tolak("isi");
}
