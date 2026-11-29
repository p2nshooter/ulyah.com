#!/usr/bin/env node
/**
 * Impor album galeri dari folder Google Drive publik ke yapida.sch.id (pemilik, 27–29 Nov 2026: „Blm sy koneksi ke
 * claude ai, to link sudah siapa saja, ambil langsung“ — folder „Renovasi Masjid Jami' Alhuda“; „kompres otomatis tanpa
 * mengurangi kualitas“; „judul ambil dari spanduk di fotonya“).
 *
 *   node scripts/impor-galeri.mjs --folder <url|id> --judul "Renovasi Masjid Jami' Al-Huda" [--unit yayasan]
 *        [--tempat "..."] [--tambahan impor/<dir>] [--uji]
 *
 * 1. Daftar berkas folder (dan subfolder) dari tampilan sematan Drive — tanpa kunci API, karena folder dibuka untuk
 *    „siapa saja yang memiliki link“.
 * 2. Tiap berkas diunduh, dikenali dari isinya, dikompres (scripts/media-runner.mjs), keterangan dibaca dari spanduk
 *    (OCR), lalu diunggah ke R2 yapida-media dengan id tetap (impor ulang tidak menggandakan).
 * 3. Satu antrean `impor/galeri/<slug>.json` ditulis ke R2 yapida-data; Worker (detak tiap menit) menggabungkannya ke
 *    album lewat simpan() — album yang sudah dikirim admin hanya ditambah butir yang belum ada.
 * --uji: hanya unduh + kompres + OCR + ringkasan, tanpa menulis apa pun ke R2.
 * ENV: CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID
 */
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import {
  ada, idDari, infoVideo, jenisBerkas, kompresFoto, kompresVideo, posterVideo, r2Get, r2Put, rapikanJudul, teksSpanduk, tempatKerja,
} from './media-runner.mjs';

const arg = (n, d = '') => { const i = process.argv.indexOf(`--${n}`); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
const UJI = process.argv.includes('--uji');
const folderArg = arg('folder');
const folderId = (/folders\/([\w-]{10,})/.exec(folderArg) ?? /[?&]id=([\w-]{10,})/.exec(folderArg) ?? [null, /^[\w-]{10,}$/.test(folderArg) ? folderArg : ''])[1];
const judul = arg('judul', "Renovasi Masjid Jami' Al-Huda").trim();
const unit = arg('unit', 'yayasan');
const tempat = arg('tempat');
const tambahan = arg('tambahan');
const UA = { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36', 'accept-language': 'id,en;q=0.8' };
const slugify = (s) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/['’`]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64);
const kb = (n) => `${Math.round(n / 1024).toLocaleString('id-ID')} KB`;
const entitas = (s) => s.replace(/&amp;/g, '&').replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

/* ── Google Drive: daftar & unduh ──────────────────────────────────────────────────────────────────────────── */

async function daftarFolder(id, jalur = '', kedalaman = 0) {
  const r = await fetch(`https://drive.google.com/embeddedfolderview?id=${id}`, { headers: UA });
  if (!r.ok) throw new Error(`folder ${id}: HTTP ${r.status}`);
  const h = await r.text();
  const out = [];
  const re = /id="entry-([\w-]+)"[\s\S]*?href="([^"]+)"[\s\S]*?class="flip-entry-title">([^<]*)</g;
  for (let m; (m = re.exec(h));) {
    const [, fid, href, nama] = m;
    if (/\/folders\//.test(href)) {
      if (kedalaman < 3) out.push(...(await daftarFolder(fid, `${jalur}${entitas(nama)}/`, kedalaman + 1)));
    } else out.push({ id: fid, nama: entitas(nama), jalur });
  }
  return out;
}

async function unduh(id, tujuan) {
  for (const u of [`https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`, `https://drive.google.com/uc?export=download&id=${id}&confirm=t`]) {
    try {
      const r = await fetch(u, { headers: UA, redirect: 'follow' });
      if (!r.ok || (r.headers.get('content-type') ?? '').includes('text/html')) continue;
      fs.writeFileSync(tujuan, Buffer.from(await r.arrayBuffer()));
      if (fs.statSync(tujuan).size > 0) return true;
    } catch { /* coba jalur berikutnya */ }
  }
  if (ada('gdown')) {
    spawnSync('gdown', ['--quiet', '--fuzzy', `https://drive.google.com/file/d/${id}/view`, '-O', tujuan], { stdio: 'inherit' });
    return fs.existsSync(tujuan) && fs.statSync(tujuan).size > 0;
  }
  return false;
}

/* ── tanggal: EXIF / metadata video / pola nama berkas WhatsApp (IMG-20261126-WA0016) ───────────────────────── */

function tanggalDari(nama, ...lain) {
  for (const t of lain) if (/^\d{4}-\d{2}-\d{2}$/.test(t ?? '') && t >= '2000-01-01') return t;
  const m = /(20\d{2})[-_]?(\d{2})[-_]?(\d{2})/.exec(nama);
  if (m && Number(m[2]) >= 1 && Number(m[2]) <= 12 && Number(m[3]) >= 1 && Number(m[3]) <= 31) return `${m[1]}-${m[2]}-${m[3]}`;
  return new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
}
const dasarKunci = (tgl, sumber) => `${tgl.slice(0, 4)}/${tgl.slice(5, 7)}/${idDari(sumber)}`;
const TEMBOLOK = 'public, max-age=31536000, immutable';

/* ── satu berkas → satu butir album ─────────────────────────────────────────────────────────────────────────── */

function olah(file, nama, sumber, kerja, laporan, ketManual = '') {
  const mime = jenisBerkas(file);
  const dasarLokal = path.join(kerja, idDari(sumber));
  if (/^image\//.test(mime)) {
    const f = kompresFoto(file, dasarLokal);
    if (!f) { laporan.push({ nama, hasil: `dilewati (${mime} tidak terbaca)` }); return null; }
    const tgl = tanggalDari(nama, f.tanggal);
    const kunci = dasarKunci(tgl, sumber);
    const ocr = ketManual ? { teks: ketManual, calon: [] } : teksSpanduk(f.besar);
    if (!UJI) { r2Put(`yapida-media/f/${kunci}.jpg`, f.besar, { type: 'image/jpeg', cache: TEMBOLOK }); r2Put(`yapida-media/f/${kunci}_k.jpg`, f.kecil, { type: 'image/jpeg', cache: TEMBOLOK }); }
    laporan.push({ nama, hasil: `foto ${f.w}×${f.h}, ${kb(f.asli)} → ${kb(f.jadi)}`, ket: ocr.teks, calon: ocr.calon });
    return { tgl, nama, b: { f: `${kunci}.jpg`, k: `${kunci}_k.jpg`, ...(ocr.teks ? { ket: ocr.teks } : {}) } };
  }
  if (/^video\//.test(mime) || infoVideo(file)) {
    const v = kompresVideo(file, `${dasarLokal}.mp4`);
    if (!v) { laporan.push({ nama, hasil: `dilewati (${mime} tidak terbaca)` }); return null; }
    const tgl = tanggalDari(nama, v.tanggal);
    const kunci = dasarKunci(tgl, sumber);
    const p = posterVideo(v.file, `${dasarLokal}-sampul`, v.dur);
    if (!p) { laporan.push({ nama, hasil: 'dilewati (sampul gagal dibuat)' }); return null; }
    const kunciSampul = dasarKunci(tgl, `${sumber}:sampul`);
    const ocr = ketManual ? { teks: ketManual, calon: [] } : teksSpanduk(p.besar);
    if (!UJI) {
      r2Put(`yapida-media/f/${kunci}.mp4`, v.file, { type: 'video/mp4', cache: 'public, max-age=31536000' });
      r2Put(`yapida-media/f/${kunciSampul}.jpg`, p.besar, { type: 'image/jpeg', cache: TEMBOLOK });
      r2Put(`yapida-media/f/${kunciSampul}_k.jpg`, p.kecil, { type: 'image/jpeg', cache: TEMBOLOK });
    }
    laporan.push({ nama, hasil: `video ${v.w}×${v.h} ${v.dur.toFixed(1)} dtk, ${kb(v.asli)} → ${kb(v.jadi)}${v.ganti ? '' : ' (asli dipertahankan, faststart)'}`, ket: ocr.teks, calon: ocr.calon });
    return { tgl, nama, b: { f: `${kunciSampul}.jpg`, k: `${kunciSampul}_k.jpg`, v: `${kunci}.mp4`, ...(v.dur > 0 ? { d: Math.round(v.dur) } : {}), ...(ocr.teks ? { ket: ocr.teks } : {}) } };
  }
  laporan.push({ nama, hasil: `dilewati (${mime})` });
  return null;
}

/* ── utama ─────────────────────────────────────────────────────────────────────────────────────────────────── */

async function main() {
  if (!folderId && !tambahan) throw new Error('beri --folder <tautan Drive> atau --tambahan <folder>');
  const kerja = tempatKerja('impor-galeri');
  const slug = slugify(judul) || 'album';
  const manifesKey = `yapida-data/impor/selesai/${folderId || slug}.json`;
  const manifesFile = path.join(kerja, 'manifes.json');
  const manifes = !UJI && r2Get(manifesKey, manifesFile) ? JSON.parse(fs.readFileSync(manifesFile, 'utf8')) : { butir: {} };
  const laporan = [];
  const hasil = [];
  const namaDrive = new Set();

  if (folderId) {
    const berkas = await daftarFolder(folderId);
    console.log(`Folder Drive ${folderId}: ${berkas.length} berkas`);
    for (const [n, b] of berkas.entries()) {
      namaDrive.add(b.nama.toLowerCase());
      const sumber = `drive:${b.id}`;
      if (manifes.butir[sumber]) { hasil.push(manifes.butir[sumber]); laporan.push({ nama: b.nama, hasil: 'sudah diimpor sebelumnya' }); continue; }
      const lokal = path.join(kerja, `unduh-${n}${path.extname(b.nama).toLowerCase().replace(/[^.a-z0-9]/g, '')}`);
      if (!(await unduh(b.id, lokal))) { laporan.push({ nama: b.nama, hasil: 'GAGAL diunduh' }); continue; }
      try {
        const r = olah(lokal, `${b.jalur}${b.nama}`, sumber, kerja, laporan);
        if (r) { hasil.push(r); manifes.butir[sumber] = r; }
      } catch (e) { laporan.push({ nama: b.nama, hasil: `GAGAL diolah: ${String(e.message).slice(0, 160)}` }); }
      fs.rmSync(lokal, { force: true });
    }
  }
  if (tambahan && fs.existsSync(tambahan)) {
    // keterangan.json (opsional): { "<nama berkas>": "keterangan" } untuk berkas tanpa spanduk.
    const ketFile = path.join(tambahan, 'keterangan.json');
    const ketManual = fs.existsSync(ketFile) ? JSON.parse(fs.readFileSync(ketFile, 'utf8')) : {};
    for (const nama of fs.readdirSync(tambahan).sort()) {
      const file = path.join(tambahan, nama);
      if (!fs.statSync(file).isFile() || nama.startsWith('.') || /\.(md|json)$/i.test(nama)) continue;
      const bersih = nama.replace(/^[0-9a-f]{8}-/, '');
      if (namaDrive.has(bersih.toLowerCase())) { laporan.push({ nama, hasil: 'sudah ada di folder Drive' }); continue; }
      const sumber = `berkas:${createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 32)}`;
      if (manifes.butir[sumber]) { hasil.push(manifes.butir[sumber]); continue; }
      try {
        const r = olah(file, bersih, sumber, kerja, laporan, String(ketManual[bersih] ?? ketManual[nama] ?? '').slice(0, 200));
        if (r) { hasil.push(r); manifes.butir[sumber] = r; }
      } catch (e) { laporan.push({ nama, hasil: `GAGAL diolah: ${String(e.message).slice(0, 160)}` }); }
    }
  }

  hasil.sort((a, b) => a.tgl.localeCompare(b.tgl) || a.nama.localeCompare(b.nama, 'id', { numeric: true }));
  // Usulan judul dari spanduk: baris yang paling sering terbaca di foto-foto album.
  const hitung = new Map();
  for (const l of laporan) if (l.ket) hitung.set(l.ket, (hitung.get(l.ket) ?? 0) + 1);
  const usulan = [...hitung.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';

  console.log('\nRingkasan:');
  for (const l of laporan) console.log(`- ${l.nama}: ${l.hasil}${l.ket ? ` · keterangan: „${l.ket}“` : ''}${l.calon?.length ? ` · terbaca: ${l.calon.join(' | ')}` : ''}`);
  console.log(`\nButir album: ${hasil.length} (${hasil.filter((x) => x.b.v).length} video) · usulan judul dari spanduk: ${usulan ? `„${rapikanJudul(usulan)}“` : '(tidak ada teks spanduk yang jelas)'}`);
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, [`## Impor galeri: ${judul}${UJI ? ' (uji, tanpa menulis)' : ''}`, '', `${hasil.length} butir · usulan judul spanduk: ${usulan || '-'}`, '', '| Berkas | Hasil | Keterangan (spanduk) |', '|---|---|---|',
      ...laporan.map((l) => `| ${l.nama.replace(/\|/g, '/')} | ${l.hasil} | ${(l.ket ?? '').replace(/\|/g, '/')} |`), ''].join('\n'));
  }
  if (UJI || !hasil.length) return;
  const antrean = { judul, unit, ...(tempat ? { tempat } : {}), tanggal: hasil[0].tgl, butir: hasil.map((x) => x.b), sumber: folderId ? `https://drive.google.com/drive/folders/${folderId}` : 'berkas', at: new Date().toISOString() };
  fs.writeFileSync(path.join(kerja, 'antrean.json'), JSON.stringify(antrean));
  fs.writeFileSync(manifesFile, JSON.stringify(manifes));
  r2Put(manifesKey, manifesFile, { type: 'application/json' });
  r2Put(`yapida-data/impor/galeri/${slug}.json`, path.join(kerja, 'antrean.json'), { type: 'application/json' });
  console.log(`Antrean impor/galeri/${slug}.json ditulis — Worker menggabungkannya ke album dalam ±1 menit.`);
}

main().catch((e) => { console.error(String(e.stack ?? e).slice(0, 600)); process.exit(1); });
