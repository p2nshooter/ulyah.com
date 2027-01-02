/**
 * The portal of every article site: reader accounts, comments and the administration, served by ONE small Worker.
 *
 * The sites themselves stay what they were: static files that cost nothing and cannot go down. The pages of the portal are static too
 * (sites/_engine builds /portal/ and /portal/admin/ into every site). Only the calls under /portal/api/ reach this Worker, through a
 * route in each site's zone (deploy-portal.yml), so a busy day on the articles never uses up its free daily requests.
 */
import { Tolak, baca, json, titipan } from "./inti.mjs";
import * as pembaca from "./pembaca.mjs";
import * as komentar from "./komentar.mjs";
import * as kelola from "./kelola.mjs";
import { pusat } from "./pusat.mjs";

const BAWAAN = { komentar: true, daftar: true, moderasi: "semua", kata: "", sapa: "" };
const isiSitus = new Map();
/** The site's own list of articles (/artikel.json, a static file of the site), remembered for five minutes. */
async function daftarIsi(env, host, situs) {
  const x = isiSitus.get(situs);
  if (x && Date.now() - x.at < 3e5) return x.v;
  const r = await (env.ISI ? env.ISI(situs) : fetch(`https://${host}/artikel.json`, { cf: { cacheTtl: 300, cacheEverything: true } })).catch(() => null), v = r?.ok ? await r.json().catch(() => null) : null;
  if (!v?.a) {
    if (x) return x.v;
    throw new Tolak("sibuk", 503);
  }
  isiSitus.set(situs, { at: Date.now(), v, peta: new Map(v.a.map((a) => [a.s, a])) });
  return v;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    let host = url.hostname, situs = host.replace(/^www\./, ""), rumah = url.origin;
    try {
      if (!url.pathname.startsWith("/portal/api/")) return new Response("Not found", { status: 404 });
      if (req.headers.has("x-portal-titip")) {
        const t = await titipan(env, req, url);
        if (!t) throw new Tolak("asal", 403);
        situs = t.situs; rumah = t.asal; host = new URL(rumah).hostname;
        const h = new Headers(req.headers);
        h.set("cf-connecting-ip", t.ip);
        req = new Request(req, { headers: h });
      } else if (!(env.SITUS || "").split(",").includes(situs)) throw new Tolak("tidakAda", 404);
      const jalan = url.pathname.slice(12).replace(/\/$/, "");
      let b = {}, teks = "";
      if (req.method === "POST") {
        // Only this site's own pages may change anything: the browser says where a call comes from, and a form on another site cannot send JSON.
        const asal = req.headers.get("origin"), dari = req.headers.get("sec-fetch-site");
        if ((asal && asal !== rumah) || (dari && dari !== "same-origin") || !/^application\/json\b/.test(req.headers.get("content-type") || "")) throw new Tolak("asal", 403);
        teks = await req.text();
        if (teks.length > 60000) throw new Tolak("isi", 413);
        try { b = JSON.parse(teks || "{}"); } catch { throw new Tolak("isi"); }
        if (!b || typeof b !== "object" || Array.isArray(b)) throw new Tolak("isi");
      } else if (req.method !== "GET") throw new Tolak("isi", 405);
      if (jalan === "pusat" && req.method === "POST") return await pusat({ env, req, b, teks });
      const c = {
        env, req, url, host, situs, jalan, b, BAWAAN,
        atur: { ...BAWAAN, ...(await baca(env, `${situs}/atur.json`, 15)) },
        daftarIsi: () => daftarIsi(env, host, situs),
        indeks: async () => { await daftarIsi(env, host, situs); return isiSitus.get(situs).peta; },
      };
      if (jalan === "situs") return json({ komentar: c.atur.komentar, daftar: c.atur.daftar, sapa: c.atur.sapa, demo: (await kelola.mode(env, situs)).m === "demo" });
      const r = (await kelola.rute(c)) || (await komentar.rute(c)) || (await pembaca.rute(c));
      if (r) return r;
      throw new Tolak("tidakAda", 404);
    } catch (e) {
      if (e instanceof Tolak) return json({ salah: e.kode, ...e.lagi }, e.status);
      console.error(situs, url.pathname, e?.message);
      return json({ salah: "sibuk" }, 500);
    }
  },
};
