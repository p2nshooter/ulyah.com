/**
 * The reader's account: sign up, sign in, recovery code, saved articles, reading history, topics, download and deletion.
 * It asks for a user name and a display name only. No e-mail address, no birthday, nothing that is not needed.
 */
import { KUNCI_PETA, Tolak, acak, baca, buat, daftar, jatah, jatahOrang, json, kini, kukiKeluar, kukiMasuk, satu, sama, sesi, sidik, ubah } from "./inti.mjs";
import { hapusKomentarOrang } from "./komentar.mjs";

const NAMA = /^[a-z0-9](?:[a-z0-9._-]{1,22})[a-z0-9]$/;
const DIPAKAI = /^(?:admin|administrator|redaktion|redaccion|redaksi|editor|editorial|moderator|support|system|demo|root|webmaster)$/;
export const WARNA = ["#1f6f8b", "#8a4b2d", "#4a6b3a", "#6a4c93", "#a23b52", "#2f5d9b", "#7a6a1f", "#33695e"];
export const kunci = (s, u) => `${s}/p/${u}.json`;
/** What the list of readers shows, kept beside the record so the list needs no record at all. */
export const ringkasan = (p) => ({ n: encodeURIComponent(p.n).slice(0, 300), s: p.sejak, a: p.akhir || p.sejak, b: p.blok ? "1" : "", k: String(p.kom?.length || 0) });
const HARI = 60;
const isiSandi = (b) => {
  if (!KUNCI_PETA.test(b.k || "")) throw new Tolak("isi");
  return b.k;
};
const akun = (u) => {
  const x = satu(u, 40).toLowerCase();
  if (!NAMA.test(x) || DIPAKAI.test(x) || x.includes("..")) throw new Tolak("namaAkun");
  return x;
};
/** Recovery code: 20 letters without look-alikes, shown once. */
const kodePulih = () => {
  const H = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", b = crypto.getRandomValues(new Uint8Array(20));
  return [...b].map((x, i) => (i && i % 5 === 0 ? "-" : "") + H[x % 32]).join("");
};
const rapikanKode = (k) => String(k || "").toUpperCase().replace(/[^A-Z2-9]/g, "").slice(0, 20);

/** The signed-in reader, or null. A new password, a block or a deletion ends every session at once. */
export async function pembaca(env, req, situs) {
  const s = await sesi(env, req, situs, "baca");
  if (!s) return null;
  const p = await baca(env, kunci(situs, s.akun));
  return p && p.v === s.versi && !p.blok ? p : null;
}
export const umum = (p) => ({ u: p.u, n: p.n, w: p.w, sejak: p.sejak, simpan: p.simpan || [], riwayat: p.riwayat || [], topik: p.topik || [], kom: p.kom || [] });

export async function rute(c) {
  const { env, req, situs, jalan, b, atur } = c;
  const masukkan = async (p, lagi = {}) => json({ ok: true, aku: umum(p), ...lagi }, 200, await kukiMasuk(env, situs, "baca", p.u, p.v, HARI));

  if (jalan === "daftar") {
    if (!atur.daftar) throw new Tolak("daftarTutup", 403);
    const u = akun(b.u), n = satu(b.n, 40), k = isiSandi(b);
    if (n.length < 2 || /https?:|www\.|[<>]/i.test(n)) throw new Tolak("namaTampil");
    if (b.s !== true) throw new Tolak("setuju");
    if (b.web) throw new Tolak("isi"); // a field no person sees
    if (!(await jatahOrang(env, req, `daftar-${situs}`, 4, 1440))) throw new Tolak("terlaluSering", 429);
    const kode = kodePulih(), hari = new Date(kini()).toISOString();
    const p = { u, n, w: WARNA[crypto.getRandomValues(new Uint8Array(1))[0] >> 5], h: await sidik(env, situs, "baca", u, k), pk: await sidik(env, situs, "pulih", u, rapikanKode(kode)), v: 1, sejak: hari, akhir: hari, simpan: [], riwayat: [], topik: [], kom: [] };
    if (!(await buat(env, kunci(situs, u), p, ringkasan(p)))) throw new Tolak("namaAda", 409);
    return masukkan(p, { kode });
  }
  if (jalan === "masuk" || jalan === "pulih") {
    const u = akun(b.u), k = isiSandi(b), pulih = jalan === "pulih";
    if (!(await jatahOrang(env, req, `masuk-${situs}`, 8, 15)) || !(await jatah(env, `akun-${situs}-${u}`, 30, 15))) throw new Tolak("terlaluSering", 429);
    const p = await baca(env, kunci(situs, u));
    const benar = p && (pulih ? sama(p.pk, await sidik(env, situs, "pulih", u, rapikanKode(b.kode))) : sama(p.h, await sidik(env, situs, "baca", u, k)));
    if (!benar) throw new Tolak(pulih ? "kodeSalah" : "salah", 403);
    if (p.blok) throw new Tolak("diblokir", 403);
    const kode = pulih ? kodePulih() : undefined;
    const baru = await ubah(env, kunci(situs, u), async (x) => {
      x.akhir = new Date(kini()).toISOString();
      if (pulih) Object.assign(x, { h: await sidik(env, situs, "baca", u, k), pk: await sidik(env, situs, "pulih", u, rapikanKode(kode)), v: x.v + 1 });
    }, { meta: ringkasan });
    return masukkan(baru, kode ? { kode } : {});
  }
  if (jalan === "keluar") return json({ ok: true }, 200, kukiKeluar("baca"));

  const aku = await pembaca(env, req, situs);
  if (!aku) throw new Tolak("masukDulu", 401);
  const simpan = (f) => ubah(env, kunci(situs, aku.u), f, { meta: ringkasan });
  const artikel = async (id) => {
    const a = (await c.indeks()).get(String(id || ""));
    if (!a) throw new Tolak("artikel", 404);
    return a;
  };

  if (jalan === "aku" && req.method === "GET") return json({ aku: umum(aku) });
  if (jalan === "aku") {
    const n = b.n === undefined ? aku.n : satu(b.n, 40);
    if (n.length < 2 || /https?:|www\.|[<>]/i.test(n)) throw new Tolak("namaTampil");
    const p = await simpan((x) => {
      x.n = n;
      if (WARNA.includes(b.w)) x.w = b.w;
    });
    return json({ aku: umum(p) });
  }
  if (jalan === "simpan") {
    const a = await artikel(b.a);
    const p = await simpan((x) => {
      x.simpan = (x.simpan || []).filter((y) => y.a !== a.s);
      if (b.ya) x.simpan = [{ a: a.s, t: kini() }, ...x.simpan].slice(0, 300);
    });
    return json({ simpan: p.simpan });
  }
  if (jalan === "topik") {
    const ada = new Set((await c.daftarIsi()).k.map((x) => x.s)), l = [...new Set((Array.isArray(b.l) ? b.l : []).map(String))].filter((x) => ada.has(x)).slice(0, 30);
    return json({ topik: (await simpan((x) => void (x.topik = l))).topik });
  }
  if (jalan === "riwayat") {
    // The pages remember what was read in the browser; opening the portal hands it over in one go.
    const peta = await c.indeks(), l = (Array.isArray(b.l) ? b.l : []).slice(0, 200).filter((x) => peta.has(String(x?.a)));
    const p = b.kosongkan ? await simpan((x) => void (x.riwayat = [])) : !l.length ? aku : await simpan((x) => {
      const m = new Map((x.riwayat || []).map((y) => [y.a, y]));
      for (const y of l) {
        const lama = m.get(y.a), t = Math.min(kini(), Math.max(0, +y.t || 0)) || kini();
        m.set(y.a, { a: y.a, p: Math.max(lama?.p || 0, Math.min(100, Math.max(0, Math.round(+y.p || 0)))), t: Math.max(lama?.t || 0, t) });
      }
      x.riwayat = [...m.values()].sort((p1, p2) => p2.t - p1.t).slice(0, 300);
    });
    return json({ riwayat: p.riwayat || [] });
  }
  if (jalan === "sandi") {
    if (!KUNCI_PETA.test(b.k0 || "") || !sama(aku.h, await sidik(env, situs, "baca", aku.u, b.k0))) {
      if (!(await jatah(env, `akun-${situs}-${aku.u}`, 30, 15))) throw new Tolak("terlaluSering", 429);
      throw new Tolak("salah", 403);
    }
    const h = await sidik(env, situs, "baca", aku.u, isiSandi(b));
    return masukkan(await simpan((x) => void Object.assign(x, { h, v: x.v + 1 })));
  }
  if (jalan === "unduh") {
    const { h, pk, v, ...milik } = aku;
    return json({ site: situs, exported: new Date(kini()).toISOString(), account: milik, comments: await komentarSaya(env, situs, aku) }, 200, [["content-disposition", `attachment; filename="${situs}-${aku.u}.json"`]]);
  }
  if (jalan === "komentarku") return json({ l: await komentarSaya(env, situs, aku) });
  if (jalan === "hapus") {
    if (!KUNCI_PETA.test(b.k || "") || !sama(aku.h, await sidik(env, situs, "baca", aku.u, b.k))) throw new Tolak("salah", 403);
    await hapusKomentarOrang(env, situs, aku);
    await env.DATA.delete(kunci(situs, aku.u));
    return json({ ok: true }, 200, kukiKeluar("baca"));
  }
  return null;
}

async function komentarSaya(env, situs, aku) {
  const l = [];
  for (const a of [...new Set((aku.kom || []).map((x) => x.a))].slice(0, 40)) {
    const d = await baca(env, `${situs}/k/${a}.json`);
    for (const x of d?.l || []) if (x.u === aku.u) l.push({ a, i: x.i, t: x.t, b: x.b, s: x.s });
  }
  return l.sort((x, y) => y.t - x.t);
}
export const semuaPembaca = async (env, situs) =>
  (await daftar(env, `${situs}/p/`, 5000)).map((o) => ({ u: o.key.slice(situs.length + 3, -5), n: decodeURIComponent(o.customMetadata?.n || ""), s: o.customMetadata?.s || "", a: o.customMetadata?.a || "", b: o.customMetadata?.b === "1", k: +(o.customMetadata?.k || 0) })).sort((x, y) => (x.s < y.s ? 1 : -1));
export { acak };
