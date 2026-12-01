#!/usr/bin/env node
/**
 * Perbaikan edisi Inggris (1 Des 2026): (1) tautan internal di artikel Inggris yang alamatnya ikut diterjemahkan mesin
 * dikembalikan ke alamat aslinya (urutan tautan sama dengan artikel asli); (2) label waktu baca 1–90 menit di tema Inggris
 * dilengkapi mengikuti pola yang sudah ada („· 7 min de lectura“ → „· 7 min reading“).
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITES = join(dirname(fileURLToPath(import.meta.url)), '..');
let tautan = 0; let label = 0;
const LINK = /\]\((\/[^)\s]*)\)/g;
for (const d of readdirSync(SITES).filter((x) => existsSync(join(SITES, x, 'site.json')))) {
  const asli = join(SITES, d, 'content', 'articles');
  const en = join(SITES, d, 'content', 'en', 'articles');
  if (existsSync(en)) for (const f of readdirSync(en).filter((x) => x.endsWith('.md') && existsSync(join(asli, x)))) {
    const a = [...readFileSync(join(asli, f), 'utf8').matchAll(LINK)].map((m) => m[1]);
    const p = join(en, f);
    const t = readFileSync(p, 'utf8');
    let i = 0;
    const baru = t.replace(LINK, (m, url) => { const o = a[i++]; return o && o !== url ? `](${o})` : m; });
    if (baru !== t) { writeFileSync(p, baru); tautan += 1; }
  }
  const tf = join(SITES, d, 'theme', 'en.json');
  if (!existsSync(tf)) continue;
  const j = JSON.parse(readFileSync(tf, 'utf8'));
  const peta = j.ui ?? j;
  const pola = Object.entries(peta).map(([k, v]) => [/^· (\d+) (.+)$/.exec(k), /^· (\d+) (.+)$/.exec(String(v))]).find(([k, v]) => k && v);
  if (!pola) continue;
  const [, sumber] = pola[0].slice(1); const [, sasaran] = pola[1].slice(1);
  let tambah = 0;
  for (let n = 1; n <= 90; n += 1) if (!peta[`· ${n} ${sumber}`]) { peta[`· ${n} ${sumber}`] = `· ${n} ${sasaran}`; tambah += 1; }
  if (tambah) { writeFileSync(tf, `${JSON.stringify(j, null, 2)}\n`); label += 1; }
}
console.log(`tautan Inggris diperbaiki di ${tautan} artikel · label waktu baca dilengkapi di ${label} tema`);
