/**
 * Administration of one site: sign-in, overview, comments, readers, settings, log.
 *
 * Three ways in: the user name (the site's own domain) with the administrator's password, either this site's own or the one the owner
 * set for all sites at once in the Media Bahari newsroom, whichever is newer; a one-time ticket from that newsroom; and, only while the owner has switched the site to "demo", a read-only visit that shows everything and changes nothing.
 */
import { KUNCI_PETA, Tolak, acak, baca, jatah, jatahOrang, json, kini, kukiKeluar, kukiMasuk, rapi, satu, sama, sesi, sidik, tanda, ubah, daftar } from "./inti.mjs";
import { hitung, hapusKomentarOrang, jawab, kumpulan, putuskan } from "./komentar.mjs";
import { kunci, ringkasan, semuaPembaca } from "./pembaca.mjs";

export const JUAL = "_umum/jual.json"; // written by pusat.mjs: {s: {<site>: {m: "demo" | "live" | "", h: price}}}
export const AWAL = "_umum/awal.json"; // written by pusat.mjs: {s: {<site>: signature of the stretched password for all sites}, v: when}
/** The password in force and the number every session carries: a new password, set here or for all sites at once, ends older sessions. */
async function pintu(env, situs, segar = false) {
  const [a, u] = await Promise.all([baca(env, `${situs}/admin.json`), baca(env, AWAL, segar ? 0 : 20)]), semua = u?.s?.[situs] && !(a?.h && (a.t || 0) >= (u.v || 0)) ? u.s[situs] : "";
  return { semua, h: semua ? "" : a?.h || "", v: (a?.v || 0) + (u?.s?.[situs] ? u.v || 0 : 0) };
}
const catat = (env, situs, siapa, apa, hal = "") =>
  ubah(env, `${situs}/jejak.json`, (d) => void (d.l = [{ t: kini(), s: siapa, a: apa, h: satu(hal, 120) }, ...d.l].slice(0, 300)), { awal: { l: [] } }).catch(() => null);
const samar = (t) => (t ? `${t.slice(0, 2)}${"•".repeat(Math.max(3, Math.min(8, t.length - 2)))}` : "");

/** {demo, akun} or null. */
export async function pengelola(env, req, situs) {
  const s = await sesi(env, req, situs, "kelola");
  if (!s) return null;
  if (s.catatan === "demo") return (await mode(env, situs)).m === "demo" ? { demo: true, akun: "demo" } : null;
  // A sign-in of a moment ago may be newer than what this copy of the Worker remembers: read again before refusing.
  return (await pintu(env, situs)).v === s.versi || (await pintu(env, situs, true)).v === s.versi ? { akun: s.akun } : null;
}
export const mode = async (env, situs) => (await baca(env, JUAL, 20))?.s?.[situs] || {};

export async function rute(c) {
  const { env, req, situs, jalan, b, url } = c;
  if (!jalan.startsWith("admin/")) return null;
  const apa = jalan.slice(6), jual = await mode(env, situs);
  const masukkan = async (akun, v, catatan, hari) => kukiMasuk(env, situs, "kelola", akun, v, hari, catatan);

  if (apa === "keadaan") {
    const aku = await pengelola(env, req, situs);
    return json({ masuk: aku && { akun: aku.akun, demo: !!aku.demo }, demo: jual.m === "demo", siap: await pintu(env, situs).then((p) => !!(p.h || p.semua)) });
  }
  if (apa === "tiket") {
    // A ticket is one object with a random name; deleting it and getting it are one step for the first who comes.
    const t = url.searchParams.get("t") || "", k = `_umum/tiket/${t}`, isi = /^[\w-]{40,60}$/.test(t) ? await baca(env, k) : null;
    if (isi) await env.DATA.delete(k);
    if (!isi || isi.s !== situs || isi.a < kini() || !(await env.DATA.put(`jaga/${new Date(kini()).toISOString().slice(0, 10)}/tiket-${t}`, "", { onlyIf: new Headers({ "if-none-match": "*" }) }))) return ke(`https://${c.host}/portal/admin/?tiket=0`);
    await catat(env, situs, "pemilik", "masuk", "Media Bahari");
    return ke(`https://${c.host}/portal/admin/`, await masukkan(situs, (await pintu(env, situs, true)).v, "", 7));
  }
  if (apa === "demo") {
    if (jual.m !== "demo") throw new Tolak("demoTutup", 403);
    if (!(await jatahOrang(env, req, `demo-${situs}`, 20, 60))) throw new Tolak("terlaluSering", 429);
    return json({ ok: true }, 200, await masukkan("demo", 0, "demo", 0.25));
  }
  if (apa === "masuk") {
    const u = satu(b.u, 60).toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
    if (!KUNCI_PETA.test(b.k || "")) throw new Tolak("isi");
    if (!(await jatahOrang(env, req, `kelola-${situs}`, 6, 15)) || !(await jatah(env, `kelola-${situs}-semua`, 40, 15))) throw new Tolak("terlaluSering", 429);
    const p = await pintu(env, situs, true);
    const benar = u === situs && (await cocok(env, situs, p, b.k));
    if (!benar) throw new Tolak("salah", 403);
    await catat(env, situs, situs, "masuk");
    return json({ ok: true }, 200, await masukkan(situs, p.v, "", 14));
  }
  if (apa === "keluar") return json({ ok: true }, 200, kukiKeluar("kelola"));

  const aku = await pengelola(env, req, situs);
  if (!aku) throw new Tolak("masukDulu", 401);
  const tulis = req.method !== "GET";
  if (tulis && aku.demo) throw new Tolak("demo", 403);

  if (apa === "sandi" && tulis) {
    if (!KUNCI_PETA.test(b.k || "")) throw new Tolak("isi");
    // The old password is checked when it is given; who came with a ticket from the owner's own newsroom has proved enough.
    if (b.k0 && !(await cocok(env, situs, await pintu(env, situs, true), b.k0))) {
      if (!(await jatah(env, `kelola-${situs}-semua`, 40, 15))) throw new Tolak("terlaluSering", 429);
      throw new Tolak("salah", 403);
    }
    const h = await sidik(env, situs, "kelola", situs, b.k);
    await ubah(env, `${situs}/admin.json`, (x) => void Object.assign(x, { h, v: (x.v || 0) + 1, t: kini() }), { awal: { v: 0 } });
    await catat(env, situs, situs, "sandi");
    return json({ ok: true }, 200, await masukkan(situs, (await pintu(env, situs, true)).v, "", 14));
  }
  if (apa === "keluarsemua" && tulis) {
    await ubah(env, `${situs}/admin.json`, (x) => void (x.v = (x.v || 0) + 1), { awal: { v: 0 } });
    await catat(env, situs, aku.akun, "keluarsemua");
    return json({ ok: true }, 200, await masukkan(situs, (await pintu(env, situs, true)).v, "", 14));
  }
  const sensor = (l) => (aku.demo ? l.map((x) => ({ ...x, ...(x.u ? { u: samar(x.u) } : {}), ...(x.red ? {} : { n: samar(x.n) }) })) : l);

  if (apa === "ringkas") {
    const [isi, orang, k, baru] = await Promise.all([c.daftarIsi(), semuaPembaca(env, situs), hitung(env, situs), kumpulan(env, situs, "tunggu", 5)]), batas = new Date(kini() - 7 * 864e5).toISOString();
    return json({
      artikel: isi.a.length, edisi: isi.en?.length || 0, jadwal: isi.j || 0, kata: isi.a.reduce((n, x) => n + (x.w || 0), 0),
      topik: isi.k.map((x) => ({ n: x.n, j: isi.a.filter((y) => y.k === x.s).length })), terbaru: isi.a.slice(0, 5),
      pembaca: orang.length, baru: orang.filter((x) => x.s > batas).length, aktif: orang.filter((x) => x.a > batas).length, komentar: k, antre: sensor(baru),
      jual, atur: c.atur,
    });
  }
  if (apa === "komentar" && !tulis) {
    const s = ["tunggu", "tayang", "tolak"].includes(url.searchParams.get("s")) ? url.searchParams.get("s") : "tunggu";
    return json({ l: sensor(await kumpulan(env, situs, s)), n: await hitung(env, situs) });
  }
  if (apa === "komentar") {
    const a = String(b.a || "");
    if (!/^[\w-]{1,160}$/.test(a)) throw new Tolak("artikel", 404);
    if (b.aksi === "jawab") await jawab(env, situs, a, String(b.i), b.t, satu(b.n, 40) || (await c.daftarIsi()).n, "#1d2430");
    else if (["tayang", "tolak", "tunggu", "hapus"].includes(b.aksi)) await putuskan(env, situs, a, String(b.i), b.aksi);
    else throw new Tolak("isi");
    await catat(env, situs, aku.akun, `komentar-${b.aksi}`, a);
    return json({ ok: true, n: await hitung(env, situs) });
  }
  if (apa === "pembaca" && !tulis) return json({ l: sensor(await semuaPembaca(env, situs)) });
  if (apa === "pembaca") {
    const u = String(b.u || "");
    if (!/^[a-z0-9._-]{3,24}$/.test(u)) throw new Tolak("isi");
    const p = await baca(env, kunci(situs, u));
    if (!p) throw new Tolak("isi", 404);
    if (b.aksi === "hapus") {
      await hapusKomentarOrang(env, situs, p);
      await env.DATA.delete(kunci(situs, u));
    } else if (b.aksi === "blok" || b.aksi === "buka") await ubah(env, kunci(situs, u), (x) => void Object.assign(x, { blok: b.aksi === "blok" ? 1 : 0, v: x.v + 1 }), { meta: ringkasan });
    else throw new Tolak("isi");
    await catat(env, situs, aku.akun, `pembaca-${b.aksi}`, u);
    return json({ ok: true });
  }
  if (apa === "atur" && !tulis) return json({ atur: c.atur });
  if (apa === "atur") {
    const d = await ubah(env, `${situs}/atur.json`, (x) => {
      for (const k of ["komentar", "daftar"]) if (typeof b[k] === "boolean") x[k] = b[k];
      if (["semua", "tepercaya", "tanpa"].includes(b.moderasi)) x.moderasi = b.moderasi;
      if (b.kata !== undefined) x.kata = rapi(b.kata, 2000);
      if (b.sapa !== undefined) x.sapa = satu(b.sapa, 240);
    }, { awal: {} });
    await catat(env, situs, aku.akun, "pengaturan");
    return json({ atur: { ...c.BAWAAN, ...d } });
  }
  if (apa === "jejak") return json({ l: ((await baca(env, `${situs}/jejak.json`))?.l || []).slice(0, 100).map((x) => (aku.demo ? { ...x, h: x.a.startsWith("pembaca") ? samar(x.h) : x.h } : x)) });
  if (apa === "unduh" && !tulis) {
    // A full copy of this site's portal data, without any password signature.
    if (aku.demo) throw new Tolak("demo", 403);
    const isi = {};
    for (const o of await daftar(env, `${situs}/`, 2000)) {
      if (o.key.endsWith("/admin.json")) continue;
      const v = await baca(env, o.key);
      if (v && typeof v === "object") { delete v.h; delete v.pk; }
      isi[o.key.slice(situs.length + 1)] = v;
    }
    return json({ site: situs, exported: new Date(kini()).toISOString(), data: isi }, 200, [["content-disposition", `attachment; filename="${situs}-portal.json"`]]);
  }
  return null;
}
const cocok = async (env, situs, p, k) => (p.h ? sama(p.h, await sidik(env, situs, "kelola", situs, k)) : p.semua ? sama(p.semua, await tandaAwal(k)) : false);
/** The password for all sites is kept as a plain SHA-256 of the 32 stretched bytes, because Media Bahari writes it without this Worker's key. */
export const tandaAwal = async (k) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`awal|${k}`)))].map((x) => x.toString(16).padStart(2, "0")).join("");
const ke = (alamat, kepala = []) => new Response(null, { status: 302, headers: [["location", alamat], ["cache-control", "no-store"], ["referrer-policy", "no-referrer"], ...kepala] });
export { acak, tanda };
