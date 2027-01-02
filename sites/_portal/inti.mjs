/**
 * Shared tools of the portal Worker: answers, signatures, R2 records, limits.
 *
 * Storage is R2 only (standing rule of this repository): one JSON object per record, compare-and-swap updates, and counters
 * as "create once" objects under jaga/ that a lifecycle rule of the bucket removes after two days. No address of a visitor is
 * ever stored: limits use a signature of the network, which cannot be turned back into it.
 */
const enc = new TextEncoder();
export const b64u = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const acak = (n) => b64u(crypto.getRandomValues(new Uint8Array(n)));
export const kini = () => Date.now();

/** A refusal the page can explain: `kode` is looked up in the page's own language. */
export class Tolak extends Error {
  constructor(kode, status = 400, lagi = {}) {
    super(kode);
    Object.assign(this, { kode, status, lagi });
  }
}
export const json = (isi, status = 200, kepala = []) =>
  new Response(JSON.stringify(isi), {
    status,
    headers: [["content-type", "application/json; charset=utf-8"], ["cache-control", "no-store"], ["x-robots-tag", "noindex"], ["x-content-type-options", "nosniff"], ...kepala],
  });

/** Takes the same time wherever the two differ. */
export function sama(a, b) {
  const x = enc.encode(String(a ?? "")), y = enc.encode(String(b ?? ""));
  let d = x.length ^ y.length;
  for (let i = 0; i < x.length; i += 1) d |= x[i] ^ (y[i] ?? 0);
  return d === 0;
}

const SEKALI = () => new Headers({ "if-none-match": "*" });
let akar;
/** The portal's own random key, made once and kept only in the private bucket. */
async function kunciAkar(env) {
  if (akar?.env === env.DATA) return akar.k;
  const k = "_umum/rahasia.txt";
  if (!(await env.DATA.head(k))) await env.DATA.put(k, acak(32), { onlyIf: SEKALI() }).catch(() => null);
  const isi = await (await env.DATA.get(k)).text();
  akar = { env: env.DATA, k: await crypto.subtle.importKey("raw", enc.encode(`${isi}|${env.KUNCI || ""}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]) };
  return akar.k;
}
export const tanda = async (env, teks) => b64u(await crypto.subtle.sign("HMAC", await kunciAkar(env), enc.encode(teks)));

/* ── records ── */
const ingatan = new Map();
export async function baca(env, k, umur = 0) {
  const x = ingatan.get(k);
  if (umur && x && kini() - x.at < umur * 1000 && x.env === env.DATA) return structuredClone(x.v);
  const o = await env.DATA.get(k), v = o ? await o.json() : null;
  if (umur) {
    if (ingatan.size > 200) ingatan.clear();
    ingatan.set(k, { at: kini(), v: structuredClone(v), env: env.DATA });
  }
  return v;
}
export const lupakan = (k) => ingatan.delete(k);
/**
 * Read, change, write: `f` changes the record in place. Somebody else's write in between starts the change again from their
 * version, so nothing is lost. `awal` is the record to begin with when there is none; without it a missing record gives null.
 */
export async function ubah(env, k, f, { awal = null, meta } = {}) {
  for (let i = 0; i < 7; i += 1) {
    const o = await env.DATA.get(k), v = o ? await o.json() : structuredClone(awal);
    if (v === null) return null;
    if ((await f(v)) === false) return v;
    const ok = await env.DATA.put(k, JSON.stringify(v), {
      onlyIf: o ? { etagMatches: o.etag } : SEKALI(),
      httpMetadata: { contentType: "application/json" },
      ...(meta ? { customMetadata: meta(v) } : {}),
    });
    if (ok) {
      lupakan(k);
      return v;
    }
    await new Promise((r) => setTimeout(r, 30 * (i + 1) + Math.random() * 60));
  }
  throw new Tolak("sibuk", 503);
}
/** Create a record only if its name is still free. */
export const buat = async (env, k, v, meta) =>
  !!(await env.DATA.put(k, JSON.stringify(v), { onlyIf: SEKALI(), httpMetadata: { contentType: "application/json" }, ...(meta ? { customMetadata: meta } : {}) }));
/** Every object under a prefix with its small metadata, without reading the records. */
export async function daftar(env, prefix, maks = 1000) {
  const l = [];
  let cursor;
  do {
    const r = await env.DATA.list({ prefix, cursor, include: ["customMetadata"] });
    l.push(...r.objects);
    cursor = r.truncated ? r.cursor : undefined;
  } while (cursor && l.length < maks);
  return l.slice(0, maks);
}

/* ── limits ── */
/** One subscriber holds a whole IPv6 /64, so that counts as one network. */
export function jaringan(req) {
  const ip = req.headers.get("cf-connecting-ip") || "";
  if (!ip.includes(":")) return ip;
  const [a, b] = ip.split("::"), x = a ? a.split(":") : [], y = b ? b.split(":") : [];
  return [...x, ...Array(b === undefined ? 0 : Math.max(0, 8 - x.length - y.length)).fill("0"), ...y].slice(0, 4).map((z) => (parseInt(z, 16) || 0).toString(16)).join(":");
}
/** Take one of `maks` places in this window of `menit` minutes. A thousand attempts at once still compete for the same places. */
export async function jatah(env, nama, maks, menit) {
  const w = Math.floor(kini() / (menit * 6e4)), dasar = `jaga/${new Date(kini()).toISOString().slice(0, 10)}/${nama}-${w}`;
  if (await env.DATA.head(`${dasar}-${maks - 1}`)) return null;
  for (let i = 0; i < maks; i += 1) if (await env.DATA.put(`${dasar}-${i}`, "", { onlyIf: SEKALI() }).catch(() => null)) return `${dasar}-${i}`;
  return null;
}
export const jatahOrang = async (env, req, nama, maks, menit) => jatah(env, `${nama}-${(await tanda(env, `jaringan|${jaringan(req)}`)).slice(0, 22)}`, maks, menit);

/* ── sessions ── */
/** A signed cookie names the site, the kind (baca = reader, kelola = administration), the account, its version and the end. */
export async function kukiMasuk(env, situs, jenis, akun, versi, hari, catatan = "") {
  const isi = [situs, jenis, encodeURIComponent(akun), versi, kini() + hari * 864e5, catatan].join("~");
  const detik = Math.round(hari * 86400);
  const l = [["set-cookie", `__Host-${jenis}=${isi}~${await tanda(env, `masuk|${isi}`)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${detik}`]];
  // Readable by the page itself: only says that somebody is signed in, so a static page does not have to ask the server.
  if (jenis === "baca") l.push(["set-cookie", `engine_baca=1; Secure; SameSite=Strict; Path=/; Max-Age=${detik}`]);
  return l;
}
export const kukiKeluar = (jenis) => [["set-cookie", `__Host-${jenis}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`], ...(jenis === "baca" ? [["set-cookie", "engine_baca=; Secure; SameSite=Strict; Path=/; Max-Age=0"]] : [])];
export async function sesi(env, req, situs, jenis) {
  const m = new RegExp(`(?:^|; )__Host-${jenis}=([^;]{20,400})`).exec(req.headers.get("cookie") || "");
  if (!m) return null;
  const at = m[1].lastIndexOf("~"), isi = m[1].slice(0, at), [s, j, akun, versi, akhir, catatan] = isi.split("~");
  if (s !== situs || j !== jenis || +akhir < kini() || !sama(m[1].slice(at + 1), await tanda(env, `masuk|${isi}`))) return null;
  return { akun: decodeURIComponent(akun), versi: +versi, catatan };
}

/* ── signed calls from outside this account: titip.mjs for a site in another account, and the owner's newsroom (pusat.mjs) ── */
const publik = new Map(), bita = (t) => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
/** The public key shown at `alamat`, on the caller's own domain; `baru` asks again, at most every half minute. */
async function kunciPublik(env, alamat, baru) {
  const x = publik.get(alamat);
  if (x && kini() - x.at < (baru ? 3e4 : 6e5)) return x.k;
  const r = await (env.AMBIL_KUNCI ? env.AMBIL_KUNCI(alamat) : fetch(alamat, { cf: { cacheTtl: 0 } })).catch(() => null), t = r?.ok ? (await r.json().catch(() => null))?.k : "";
  const k = /^[\w-]{43}$/.test(t || "") ? await crypto.subtle.importKey("raw", bita(t), { name: "Ed25519" }, false, ["verify"]).catch(() => null) : null;
  publik.set(alamat, { at: kini(), k });
  return k;
}
const isiTanda = (h) => { try { return JSON.parse(new TextDecoder().decode(bita(String(h).split(".")[0]))); } catch { return null; } };
/** What the header says, if the key at `alamat` signed it in the last minute; else null. */
export async function terbukti(env, alamat, h) {
  const [isi, ttd] = String(h || "").split("."), d = isiTanda(h);
  if (!d || !ttd || !(Math.abs(kini() - d.t) < 6e4)) return null;
  for (const baru of [false, true]) {
    const k = await kunciPublik(env, alamat, baru);
    if (k && (await crypto.subtle.verify("Ed25519", k, bita(ttd), enc.encode(isi)).catch(() => false))) return d;
  }
  return null;
}
/** {situs, asal, ip} of a call that titip.mjs signed for exactly this address, or null. */
export async function titipan(env, req, url) {
  const h = req.headers.get("x-portal-titip"), d = isiTanda(h);
  if (!d || !(env.TITIP || "").split(",").includes(d.s) || d.m !== req.method || d.p !== url.pathname + url.search || ![`https://${d.s}`, `https://www.${d.s}`].includes(d.o)) return null;
  return (await terbukti(env, `https://${d.s}/portal/api/titip-kunci`, h)) && { situs: d.s, asal: d.o, ip: String(d.ip).slice(0, 45) };
}
export const sha256 = async (t) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(t)))].map((x) => x.toString(16).padStart(2, "0")).join("");

/* ── words ── */
export const rapi = (t, n) => String(t ?? "").replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "").trim().slice(0, n);
export const baris = (t, n) => rapi(t, n).replace(/\r/g, "").replace(/\n{3,}/g, "\n\n");
export const satu = (t, n) => rapi(t, n * 2).replace(/\s+/g, " ").slice(0, n).trim();
/** The password never leaves the visitor's browser: what arrives is 32 bytes stretched there (PBKDF2, 310,000 rounds). */
export const KUNCI_PETA = /^[\w-]{43}$/;
export const sidik = (env, situs, jenis, akun, k) => tanda(env, `sandi|${situs}|${jenis}|${akun}|${k}`);
