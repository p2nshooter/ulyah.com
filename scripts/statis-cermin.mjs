#!/usr/bin/env node
/**
 * Static mirror of a site that is rendered by a Worker (owner, 7 Dec 2026: „website2 yg sy daftarkan di AdSense jd kan
 * statis agar anti down … tidak di layani worker CF … tampilan tetep optimal tanpa perubahan“).
 *
 * Every page is fetched once from the site's own origin (its workers.dev address), exactly as a visitor's browser gets
 * it, and written as a plain file: `/quran/1` → `quran/1.html`, `/` → `index.html`, `/ads.txt` → `ads.txt`. The folder
 * is then deployed as static assets only (no Worker script), so a visit never runs a Worker, never counts against the
 * free plan's 100,000 requests a day and can never answer Error 1027 again.
 *
 * The mirror is incremental and quota-aware: the folder is kept between runs, each run fetches at most BATAS pages
 * (never-fetched first, then the oldest), and the run stops by itself when the origin starts answering 429 — what is
 * already mirrored stays online.
 *
 * Env: SITUS (domain, e.g. ulyah.com), ASAL (origin base URL), KELUAR (folder), BATAS (pages this run, default 2500),
 *      BATAS_MENIT (minutes, default 45), PARALEL (default 4), BATAS_BERKAS (files, default 18500: the static-assets
 *      limit is 20,000 files), MEDIA (comma-separated domains whose `api.` host pictures are copied, e.g. ulyah.com).
 */
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';

const SITUS = process.env.SITUS;
const ASAL = (process.env.ASAL || '').replace(/\/+$/, '');
const KELUAR = process.env.KELUAR;
const BATAS = Number(process.env.BATAS || 2500);
const BATAS_MS = Number(process.env.BATAS_MENIT || 45) * 60_000;
const PARALEL = Number(process.env.PARALEL || 4);
const BATAS_BERKAS = Number(process.env.BATAS_BERKAS || 18_500);
const MEDIA = (process.env.MEDIA || '').split(',').map((s) => s.trim()).filter(Boolean);
if (!SITUS || !ASAL || !KELUAR) { console.error('SITUS, ASAL and KELUAR are required'); process.exit(2); }

const mulai = Date.now();
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 ulyah-statis';
const asalHost = new URL(ASAL).host;
const domainku = new Set([SITUS, `www.${SITUS}`, asalHost]);
const IDX = join(KELUAR, '.cermin.json');
mkdirSync(KELUAR, { recursive: true });
/** halaman: path → { t: last fetch (ms), s: status }; aset: path → 1; alih: path → target; media: url → local path */
const idx = existsSync(IDX) ? JSON.parse(readFileSync(IDX, 'utf8')) : { halaman: {}, aset: {}, alih: {}, media: {} };
for (const k of ['halaman', 'aset', 'alih', 'media']) idx[k] ||= {};

// ── paths and files ─────────────────────────────────────────────────────────────────────────────────────────────
const adaEkstensi = (p) => /\.[a-z0-9]{1,12}$/i.test(p.split('/').pop() || '');
const berkasUntuk = (p) => {
  const d = decodeURIComponent(p);
  if (d === '/' || d === '') return join(KELUAR, 'index.html');
  if (adaEkstensi(d)) return join(KELUAR, d);
  return join(KELUAR, `${d.replace(/\/+$/, '')}.html`);
};
const aman = (p) => !p.includes('..') && !p.includes('\0') && p.length < 400;
const jumlahBerkas = () => Object.keys(idx.aset).length + Object.values(idx.halaman).filter((x) => x.s === 200).length + Object.keys(idx.media).length;

/** A link as found in a page → a same-site path, or null. */
function normal(u, dari = '/') {
  if (!u) return null;
  u = u.trim().replace(/&amp;/g, '&');
  if (/^(mailto:|tel:|javascript:|data:|blob:|#)/i.test(u)) return null;
  let url;
  try { url = new URL(u, `https://${SITUS}${dari}`); } catch { return null; }
  if (!/^https?:$/.test(url.protocol) || !domainku.has(url.host)) return null;
  let p = url.pathname.replace(/\/{2,}/g, '/');
  if (p.length > 1 && p.endsWith('/') && !adaEkstensi(p.slice(0, -1))) p = p.slice(0, -1);
  return aman(p) ? p : null;
}
const jenisAset = (p) => adaEkstensi(p) || p.startsWith('/_next/');

// ── the queue ───────────────────────────────────────────────────────────────────────────────────────────────────
const antreHal = new Map(); // path → priority (lower first)
const antreAset = new Set();
const dilihat = new Set();
function tambah(p, prio = 5) {
  if (!p || dilihat.has(p)) return;
  dilihat.add(p);
  if (jenisAset(p) && !/\.(xml|txt|json|webmanifest)$/i.test(p)) { if (!idx.aset[p] || !existsSync(berkasUntuk(p))) antreAset.add(p); return; }
  antreHal.set(p, prio);
}
for (const p of ['/', '/ads.txt', '/robots.txt', '/sitemap.xml', '/manifest.json', '/manifest.webmanifest', '/favicon.ico', '/sw.js']) tambah(p, 0);
// pages already known: never fetched first, then the oldest
for (const [p, x] of Object.entries(idx.halaman)) if (x.s !== 404) { dilihat.delete(p); tambah(p, x.t ? 10 + Math.min(80, Math.floor((Date.now() - x.t) / 864e5)) * -1 + 100 : 1); }

// ── fetching ────────────────────────────────────────────────────────────────────────────────────────────────────
let kena429 = 0, berhenti = false, halDiambil = 0, asetDiambil = 0, gagal = 0;
async function ambil(url, kali = 0) {
  try {
    const r = await fetch(url, { redirect: 'manual', headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml,*/*;q=0.8' }, signal: AbortSignal.timeout(45_000) });
    if ((r.status >= 500 || r.status === 408) && kali < 2) { await new Promise((s) => setTimeout(s, 1500 * (kali + 1))); return ambil(url, kali + 1); }
    return r;
  } catch (e) {
    if (kali < 2) { await new Promise((s) => setTimeout(s, 1500 * (kali + 1))); return ambil(url, kali + 1); }
    return { status: 599, headers: new Headers(), arrayBuffer: async () => new ArrayBuffer(0), text: async () => String(e) };
  }
}
const AKAR = resolve(KELUAR);
/** Writes only inside the copy's own folder, whatever a fetched link says. */
const tulis = (f, isi) => {
  const penuh = resolve(f);
  if (penuh !== AKAR && !penuh.startsWith(AKAR + sep)) return;
  mkdirSync(dirname(penuh), { recursive: true });
  writeFileSync(penuh, isi);
};

/** Links in HTML, CSS and JS, and the strings a bundler uses to load chunks later. */
function tautan(teks, dari, jenis) {
  const out = [];
  if (jenis === 'html') {
    for (const m of teks.matchAll(/\s(?:href|src|poster|data-src|action)\s*=\s*["']([^"']+)["']/gi)) out.push(m[1]);
    for (const m of teks.matchAll(/\ssrcset\s*=\s*["']([^"']+)["']/gi)) for (const s of m[1].split(',')) out.push(s.trim().split(/\s+/)[0]);
    for (const m of teks.matchAll(/<meta[^>]+content=["'](\/[^"']+\.(?:png|jpe?g|webp|svg|ico))["']/gi)) out.push(m[1]);
  }
  if (jenis === 'xml') for (const m of teks.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)) out.push(m[1]);
  if (jenis === 'txt') for (const m of teks.matchAll(/^\s*sitemap:\s*(\S+)/gim)) out.push(m[1]);
  if (jenis === 'css' || jenis === 'html') for (const m of teks.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) out.push(m[1]);
  // bundles name their lazy chunks and fonts as plain strings
  for (const m of teks.matchAll(/["'(\\]*(\/?_next\/static\/[A-Za-z0-9_\-./~%@+]+?\.(?:js|css|woff2?|ttf|otf|png|jpe?g|webp|svg|avif|gif|ico|json|wasm))/g)) out.push(`/${m[1].replace(/^\/+/, '')}`);
  for (const m of teks.matchAll(/["'](static\/(?:chunks|css|media)\/[A-Za-z0-9_\-./~%@+]+?\.(?:js|css|woff2?|ttf|otf|png|jpe?g|webp|svg|avif|gif))["']/g)) out.push(`/_next/${m[1]}`);
  const hasil = [];
  for (const u of out) { const p = normal(u, dari); if (p) hasil.push(p); }
  return hasil;
}

/**
 * Pictures on the sites' API hosts (`https://api.<domain>/…`) are copied next to the pages and their address changed to
 * `https://<domain>/_ap/…`, which has exactly as many characters, so the page data keeps its byte counts and the pictures
 * no longer depend on the API being up.
 */
async function salinMedia(teks) {
  if (!MEDIA.length) return teks;
  const lolos = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pola = new RegExp(`https://api\\.(${MEDIA.map((h) => lolos(h.replace(/^api\./, ''))).join('|')})(/[A-Za-z0-9_\\-./~%@+]+?\\.(?:png|jpe?g|webp|gif|svg|avif))(?=["'\\s\\\\)?])`, 'g');
  const temu = new Map();
  for (const m of teks.matchAll(pola)) temu.set(m[0], { host: m[1], path: m[2] });
  for (const [url, { host, path }] of temu) {
    const lokal = `/_ap${path}`;
    const ganti = `https://${host}${lokal}`;
    if (ganti.length !== url.length || !aman(lokal)) continue;
    if (!idx.media[url] || !existsSync(join(KELUAR, decodeURIComponent(lokal)))) {
      if (berhenti || jumlahBerkas() >= BATAS_BERKAS) continue;
      const r = await ambil(url);
      if (r.status === 200) { tulis(join(KELUAR, decodeURIComponent(lokal)), Buffer.from(await r.arrayBuffer())); idx.media[url] = lokal; }
      else { if (r.status === 429) kena429 += 1; continue; }
    }
    teks = teks.split(url).join(ganti);
  }
  return teks;
}

async function satuHalaman(p) {
  const r = await ambil(ASAL + p);
  const ada = idx.halaman[p];
  if (r.status === 429 || r.status === 503) { kena429 += 1; if (kena429 >= 12) berhenti = true; return; }
  kena429 = 0;
  if (r.status >= 300 && r.status < 400) {
    const ke = r.headers.get('location');
    const tujuan = ke ? normal(ke, p) : null;
    if (tujuan && tujuan !== p) { idx.alih[p] = tujuan; tambah(tujuan, 2); }
    else if (ke && /^https?:/i.test(ke)) idx.alih[p] = ke;
    idx.halaman[p] = { t: Date.now(), s: r.status };
    return;
  }
  if (r.status === 404 || r.status === 410) {
    idx.halaman[p] = { t: Date.now(), s: 404 };
    const f = berkasUntuk(p); if (existsSync(f) && statSync(f).isFile()) rmSync(f);
    return;
  }
  if (r.status !== 200) { gagal += 1; return; }
  halDiambil += 1;
  delete idx.alih[p];
  const ct = (r.headers.get('content-type') || '').toLowerCase();
  const buf = Buffer.from(await r.arrayBuffer());
  let jenis = ct.includes('html') ? 'html' : ct.includes('xml') || p.endsWith('.xml') ? 'xml' : ct.includes('css') ? 'css' : ct.includes('javascript') ? 'js' : p.endsWith('.txt') ? 'txt' : 'lain';
  let isi = buf;
  if (jenis !== 'lain') {
    let teks = buf.toString('utf8');
    for (const q of tautan(teks, p, jenis)) tambah(q, jenis === 'xml' ? 3 : 6);
    // A page is kept byte for byte: the data a Next.js page hydrates from is length-prefixed, so a changed character
    // count breaks it. The only change is a same-length one (salinMedia).
    if (teks.includes(asalHost) && asalHost !== SITUS) console.log(`::warning::${p} names the origin address`);
    if (jenis === 'html') { const baru = await salinMedia(teks); if (baru !== teks) isi = Buffer.from(baru, 'utf8'); }
  }
  tulis(berkasUntuk(p), isi);
  idx.halaman[p] = { t: Date.now(), s: 200 };
  // a page also seen with a trailing slash keeps working at both addresses
  if (jenis === 'html' && ada === undefined && halDiambil % 200 === 0) simpanIndeks();
}

async function satuAset(p) {
  const r = await ambil(ASAL + p);
  if (r.status === 429) { kena429 += 1; if (kena429 >= 12) berhenti = true; return; }
  if (r.status !== 200) { if (r.status === 404) delete idx.aset[p]; return; }
  const buf = Buffer.from(await r.arrayBuffer());
  const ct = (r.headers.get('content-type') || '').toLowerCase();
  if (ct.includes('css') || ct.includes('javascript') || p.endsWith('.css') || p.endsWith('.js')) {
    const teks = buf.toString('utf8');
    for (const q of tautan(teks, p, ct.includes('css') || p.endsWith('.css') ? 'css' : 'js')) tambah(q, 6);
  }
  tulis(berkasUntuk(p), buf);
  idx.aset[p] = 1;
  asetDiambil += 1;
}

function simpanIndeks() { writeFileSync(IDX, JSON.stringify(idx)); }

async function pekerja() {
  while (!berhenti && Date.now() - mulai < BATAS_MS) {
    if (antreAset.size) { const p = antreAset.values().next().value; antreAset.delete(p); if (jumlahBerkas() < BATAS_BERKAS || idx.aset[p]) await satuAset(p); continue; }
    if (!antreHal.size || halDiambil >= BATAS) return;
    let pilih = null, prio = Infinity;
    for (const [p, x] of antreHal) if (x < prio) { pilih = p; prio = x; if (x === 0) break; }
    antreHal.delete(pilih);
    const baru = !idx.halaman[pilih] || idx.halaman[pilih].s !== 200;
    if (baru && jumlahBerkas() >= BATAS_BERKAS) continue;
    await satuHalaman(pilih);
  }
}
await Promise.all(Array.from({ length: PARALEL }, pekerja));
// the assets the pages fetched last still have to be there
const tenggat = Date.now() + 5 * 60_000;
while (antreAset.size && !berhenti && Date.now() < tenggat) await Promise.all(Array.from({ length: PARALEL }, async () => { const p = antreAset.values().next().value; if (!p) return; antreAset.delete(p); await satuAset(p); }));

// ── the site's own 404 page, redirects and headers ──────────────────────────────────────────────────────────────
{
  const r = await ambil(`${ASAL}/__tidak-ada-${Date.now().toString(36)}`);
  if (r.status === 404 && (r.headers.get('content-type') || '').includes('html')) {
    tulis(join(KELUAR, '404.html'), Buffer.from(await r.arrayBuffer()));
  }
}
const alih = Object.entries(idx.alih).filter(([dari]) => !existsSync(berkasUntuk(dari))).slice(0, 1900);
writeFileSync(join(KELUAR, '_redirects'), alih.map(([dari, ke]) => `${encodeURI(decodeURIComponent(dari))} ${ke} 302`).join('\n') + '\n');
writeFileSync(join(KELUAR, '_headers'), [
  '/_next/static/*', '  Cache-Control: public, max-age=31536000, immutable',
  '/*', '  X-Content-Type-Options: nosniff', '  Referrer-Policy: strict-origin-when-cross-origin',
].join('\n') + '\n');
writeFileSync(join(KELUAR, '.assetsignore'), '.cermin.json\n');
simpanIndeks();

const hal200 = Object.values(idx.halaman).filter((x) => x.s === 200).length;
const ringkas = { situs: SITUS, halamanDiambil: halDiambil, asetDiambil, gagal, berhentiKarenaBatas: berhenti, halaman: hal200, aset: Object.keys(idx.aset).length, media: Object.keys(idx.media).length, alih: alih.length, menit: Math.round((Date.now() - mulai) / 6000) / 10, beranda: existsSync(join(KELUAR, 'index.html')), adsTxt: existsSync(join(KELUAR, 'ads.txt')) };
console.log(JSON.stringify(ringkas));
if (process.env.GITHUB_OUTPUT) writeFileSync(process.env.GITHUB_OUTPUT, `halaman=${hal200}\nberanda=${ringkas.beranda}\nads=${ringkas.adsTxt}\nberhenti=${berhenti}\n`, { flag: 'a' });
