// Pusat komando mesin (pemilik, 28 Des 2026: „harus ada satu CPU sebagai penulis naskah dan narasi dan mengambil/mencari
// informasi untuk media-bahari yg memiliki kemampuan menguasai seluruh github /p2nshooter yg berjalan terlebih dahulu, dan
// jgn sampe ada duplikate, dan seluruh engine mengikuti perintah itu setiap harinya tanpa berhenti beserta pembagianya, dan
// apa yg harus di kerjakan, dan berapa totalnya.. Misal 1 CPU / 2 CPU sebagai pusat“).
//
//   node pusat.mjs perintah <kerja>        hitung hasil semua mesin → perintah.json, riwayat.json, PERINTAH-HARI-INI.md, dan
//                                          <kerja>/film.json (naskah film yang harus ditulis), <kerja>/sudah.json (berita lama)
//   node pusat.mjs terima <kerja> <out>    naskah yang selesai → naskah/film/<kanal>/ atau naskah/bahari/, judul ganda ditolak
//
// Mesin tiap repo mengikuti perintah.json lewat penjaganya (.github/penjaga.mjs); GPU mengambil naskah dari naskah/.
// Folder TH_REPO (klon th, opsional) dipakai untuk menghitung artikel th. Tidak ada kunci, nama akun, atau dompet yang ditulis.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SINI = dirname(fileURLToPath(import.meta.url));
const AKAR = join(SINI, '..');
const baca = (f, d = null) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return d; } };
const tulis = (f, isi) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, typeof isi === 'string' ? isi : `${JSON.stringify(isi, null, 1)}\n`); };
const JATAH = baca(join(SINI, 'jatah.json'));
const HARI = new Date().toISOString().slice(0, 10);
const KEMARIN = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
const wib = (t) => new Date(Date.parse(t) + 7 * 36e5).toISOString().slice(0, 10);   // hari terbit Media Bahari dihitung menurut WIB
const umurHari = (t) => (Date.now() - Date.parse(t)) / 864e5;
const RAW = 'https://raw.githubusercontent.com/p2nshooter';
const PEMILIK = 'p2nshooter';

async function ambil(url, kepala = {}) {
  for (let i = 0; i < 3; i += 1) {
    const r = await fetch(url, { headers: { 'user-agent': 'pusat-mesin/1.0', ...kepala }, signal: AbortSignal.timeout(40_000) }).catch(() => null);
    if (r?.ok) return r.text();
    if (r && r.status < 500 && r.status !== 429) return null;
    await new Promise((s) => setTimeout(s, 3000 * (i + 1)));
  }
  return null;
}

// ── judul ganda ──────────────────────────────────────────────────────────────────────────────────────────────────────
const STOP = new Set('yang dengan untuk dari pada akan dalam oleh juga tidak bisa para atau agar saat setelah hingga sebagai jadi usai soal with from that this have will after over into your what when how the and for part guide complete para como una los las del por que mit und der die das ein eine für wie'.split(' '));
export const kata = (t) => new Set(String(t).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').match(/[\p{L}\p{N}]{3,}/gu)?.filter((w) => !STOP.has(w)) || []);
export function mirip(a, b, batas = 0.6) {
  if (a.size < 2 || b.size < 2) return false;
  let n = 0; for (const w of a) if (b.has(w)) n += 1;
  return n >= Math.min(3, a.size, b.size) && n / (a.size + b.size - n) >= batas;
}
const potongan = (t, n = 9) => { const w = String(t).toLowerCase().match(/[\p{L}\p{N}]+/gu) || []; const s = new Set(); for (let i = 0; i + n <= w.length; i += 1) s.add(w.slice(i, i + n).join(' ')); return s; };
export const salinan = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n += 1; return a.size ? n / a.size : 0; };

// ── hasil semua mesin ────────────────────────────────────────────────────────────────────────────────────────────────
async function filmKanal(k) {
  const x = JATAH.film[k];
  const t = x.repo === 'ulyah.com' && existsSync(join(AKAR, 'film/DAFTAR-FILM.md')) ? readFileSync(join(AKAR, 'film/DAFTAR-FILM.md'), 'utf8') : await ambil(`${RAW}/${x.repo}/${x.cabang}/film/DAFTAR-FILM.md`);
  return (t || '').split('\n').map((b) => /^\| (\d{4}-\d\d-\d\d) \| (.+?) \| (\d+):(\d\d) \| (\d+) \|/.exec(b)).filter(Boolean).map((m) => ({ d: m[1], t: m[2], s: +m[3] * 60 + +m[4], n: +m[5] }));
}
function artikelDi(dasar, isi = 'content/articles') {
  const hasil = [];
  if (!existsSync(dasar)) return hasil;
  for (const situs of readdirSync(dasar, { withFileTypes: true })) {
    const d = join(dasar, situs.name, isi);
    if (!situs.isDirectory() || !existsSync(d)) continue;
    for (const f of readdirSync(d)) {
      if (!f.endsWith('.md')) continue;
      const s = readFileSync(join(d, f), 'utf8').slice(0, 1500);
      const g = (n) => new RegExp(`^${n}:\\s*"?(.*?)"?\\s*$`, 'm').exec(s)?.[1] || '';
      hasil.push({ situs: situs.name, t: g('title'), d: g('date').slice(0, 10), foto: Boolean(g('image')) });
    }
  }
  return hasil;
}
async function berita() {
  const x = await ambil('https://media-bahari.pages.dev/feed.xml');
  const buka = (s) => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&').trim();
  return [...(x || '').matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, i]) => {
    const g = (n) => buka(new RegExp(`<${n}>([\\s\\S]*?)</${n}>`).exec(i)?.[1] || '');
    return { t: g('title'), e: g('description'), u: g('link'), c: g('category'), d: wib(g('pubDate') || 0) };
  });
}
const angka = (t, re) => { const m = re.exec(t || ''); return m ? Number(m[1].replace(/[.,\s]/g, '')) : null; };

async function hitung() {
  const film = Object.fromEntries(await Promise.all(Object.keys(JATAH.film).map(async (k) => [k, await filmKanal(k)])));
  const artikel = artikelDi(join(AKAR, 'sites'));
  const th = process.env.TH_REPO ? artikelDi(join(process.env.TH_REPO, 'artikel')) : [];
  const [bahari, axto, rubiy] = await Promise.all([berita(), ambil('https://axto.io/cari/'), ambil('https://rubiy.de/en/nft')]);
  const total = {
    ...Object.fromEntries(Object.entries(film).map(([k, v]) => [`film:${k}`, v.length || null])),
    artikel: artikel.length, foto: artikel.filter((a) => a.foto).length, th: th.length || null, bahari: null,
    axto: angka(axto, /antara ([\d.]+) karya NFT/), rubiy: [...String(rubiy || '').matchAll(/(\d+) works · \d+ NFT/g)].reduce((n, m) => n + Number(m[1]), 0) || null,
  };
  return { film, artikel, th, bahari, total };
}

// ── keadaan mesin (API publik GitHub, hanya baca) ─────────────────────────────────────────────────────────────────────
async function keadaanMesin(m) {
  const t = await ambil(`https://api.github.com/repos/${PEMILIK}/${m.repo}/actions/workflows/${m.alur}/runs?per_page=40`, process.env.GH_TOKEN ? { authorization: `Bearer ${process.env.GH_TOKEN}` } : {});
  const r = t ? JSON.parse(t).workflow_runs || [] : null;
  if (!r) return { ket: 'belum terpasang' };
  const h24 = r.filter((x) => Date.now() - Date.parse(x.created_at) < 864e5);
  const beres = r.find((x) => x.conclusion === 'success');
  return { berhasil: h24.filter((x) => x.conclusion === 'success').length, gagal: h24.filter((x) => ['failure', 'timed_out'].includes(x.conclusion)).length,
    jalan: r.some((x) => x.status !== 'completed'), terakhir: beres ? beres.updated_at.slice(0, 16).replace('T', ' ') : null };
}

// ── naskah film yang harus ditulis hari ini ───────────────────────────────────────────────────────────────────────────
const dirFilm = (k) => join(SINI, 'naskah/film', k);
export const judulTayang = (p) => (p.series ? `${p.series.title}, Part ${p.series.part + 1}: ${p.title}` : p.title).slice(0, 95);

async function konfig(k) {
  const x = JATAH.film[k];
  if (x.repo === 'ulyah.com') return (await import(pathToFileURL(join(AKAR, 'film/config.mjs')).href)).default;
  const t = await ambil(`${RAW}/${x.repo}/${x.cabang}/film/config.mjs`);
  if (!t) throw new Error(`config ${x.repo} tidak terbaca`);
  const f = join(process.env.RUNNER_TEMP || '/tmp', `config-${k}.mjs`);
  writeFileSync(f, t);
  return (await import(pathToFileURL(f).href)).default;
}

/** Naskah yang sudah tayang atau lebih tua dari 21 hari dikeluarkan dari antrean. */
function rapikanFilm(k, tayang) {
  const d = dirFilm(k), antre = baca(join(d, 'antrean.json'), { naskah: [] }).naskah, ada = new Set(tayang.map((f) => f.t));
  const sisa = antre.filter((id) => {
    const p = baca(join(d, `${id}.json`));
    const buang = !p || ada.has(judulTayang(p)) || umurHari(p.ditulis) > 21;
    if (buang) rmSync(join(d, `${id}.json`), { force: true });
    return !buang;
  });
  tulis(join(d, 'antrean.json'), { naskah: sisa });
  return sisa;
}

async function kerjaFilm(k, tayang, semuaJudul) {
  const C = await konfig(k);
  const stok = rapikanFilm(k, tayang), perlu = Math.max(0, JATAH.tulis.film_stok - stok.length);
  const st = baca(join(dirFilm(k), 'keadaan.json'), { n: JATAH.film[k].mulai, series: null, judul: [], dipakai: {} });
  const kerja = [];
  let r2 = null;
  if (k === 'ulyah' && process.env.CLOUDFLARE_ACCOUNT_ID) {   // kisah yang sudah difilmkan sebelum ada pusat
    const cf = await import(pathToFileURL(join(AKAR, 'film/cf.mjs')).href).catch(() => null);
    if (cf?.ready?.()) r2 = (key) => cf.r2GetJSON(C.bucket, key).catch(() => null);
  }
  const taken = { ...st.dipakai };
  const r2GetJSON = async (key) => { const s = /^used\/(.+)\.json$/.exec(key)?.[1]; return (s && taken[s] ? { time: taken[s] } : null) || (r2 ? r2(key) : null); };
  const minutes = C.minutes || 10;
  for (let i = 0; i < perlu; i += 1) {
    const src = await C.source(st.n + i, { r2GetJSON });
    if (!src) break;
    if (src.ref) taken[src.ref] = new Date().toISOString();
    const lanjut = i === 0 && st.series ? st.series : null;
    const n = st.n + i;
    kerja.push({ id: `${C.prefix}-P${n}-${createHash('sha256').update(`${k}:${n}:${Date.now()}`).digest('hex').slice(0, 5)}`, key: k,
      brief: lanjut?.brief || (C.longBrief ? C.longBrief(src) : C.animBrief(src)), theme: lanjut?.theme || C.themes[n % C.themes.length], topic: lanjut?.topic || src.topic, ref: src.ref ?? null, extra: src.extra || null,
      system: C.system, cast: C.cast || [], style: C.animStyle, minutes, chapters: Math.max(3, Math.round(minutes)), beats: 5, clips: C.clips || 12,
      series: lanjut ? lanjut.series : null, series_parts: C.seriesParts || 0, avoid: [...new Set([...st.judul.slice(-60), ...semuaJudul[k].slice(-60)])] });
  }
  return { kerja, stok: stok.length };
}

// ── perintah harian ──────────────────────────────────────────────────────────────────────────────────────────────────
async function perintah(kerja) {
  const h = await hitung();
  const BAHARI = { [HARI]: wib(new Date().toISOString()), [KEMARIN]: wib(new Date(Date.now() - 864e5).toISOString()) };
  const riwayat = baca(join(SINI, 'riwayat.json'), {});
  riwayat[HARI] = { ...h.total, 'bahari:hari': h.bahari.filter((b) => b.d === BAHARI[HARI]).length };
  if (!riwayat[KEMARIN]) riwayat[KEMARIN] = {};
  riwayat[KEMARIN]['bahari:hari'] = h.bahari.filter((b) => b.d === BAHARI[KEMARIN]).length;
  const hariAda = Object.keys(riwayat).sort().slice(-90);
  tulis(join(SINI, 'riwayat.json'), Object.fromEntries(hariAda.map((d) => [d, riwayat[d]])));

  // hasil per hari: yang bertanggal dihitung dari tanggalnya, sisanya dari selisih jumlah antar hari
  const per = (jenis, hari) => {
    if (jenis.startsWith('film:')) return h.film[jenis.slice(5)].filter((f) => f.d === hari).length;
    if (jenis === 'artikel') return h.artikel.filter((a) => a.d === hari).length;
    if (jenis === 'th') return h.th.filter((a) => a.d === hari).length;
    if (jenis === 'bahari') return h.bahari.filter((b) => b.d === BAHARI[hari]).length;
    const kini = riwayat[hari]?.[jenis], lalu = hariAda.filter((d) => d < hari && riwayat[d]?.[jenis] != null).pop();
    return kini != null && lalu ? kini - riwayat[lalu][jenis] : null;
  };

  const semuaJudul = Object.fromEntries(Object.keys(JATAH.film).map((k) => [k, h.film[k].map((f) => f.t)]));
  const film = [], stok = {};
  for (const k of Object.keys(JATAH.film)) {
    if (JATAH.film[k].jeda) continue;   // kanal yang sedang berhenti: tidak ada naskah yang ditulis percuma
    try { const x = await kerjaFilm(k, h.film[k], semuaJudul); film.push(...x.kerja); stok[k] = x.stok; } catch (e) { console.log(`film ${k}: ${e.message}`); }
  }
  // berita: naskah yang sudah tayang atau lebih tua dari 2 hari keluar dari antrean; stoknya dihitung per menu oleh cari.py
  const db = join(SINI, 'naskah/bahari'), jb = h.bahari.map((b) => kata(b.t));
  const antreB = baca(join(db, 'antrean.json'), { naskah: [] }).naskah.filter((id) => {
    const a = baca(join(db, `${id}.json`));
    const buang = !a || umurHari(a.ditulis) > 2 || jb.some((j) => mirip(j, kata(a.t), 0.5));
    if (buang) rmSync(join(db, `${id}.json`), { force: true });
    return !buang;
  });
  tulis(join(db, 'antrean.json'), { naskah: antreB });
  const beritaPerlu = Math.max(0, Math.min(JATAH.tulis.bahari_per_giliran, JATAH.tulis.bahari_stok - antreB.length));
  tulis(join(kerja, 'film.json'), film);
  tulis(join(kerja, 'sudah.json'), [...h.bahari, ...antreB.map((id) => baca(join(db, `${id}.json`))).flatMap((a) => a.refs.map((r, i) => ({ t: a.t, e: a.e, u: r.u, ...(i ? {} : { c: a.c, antre: true }) })))]);
  tulis(join(kerja, 'jumlah.json'), { film: film.length, bahari: beritaPerlu });

  const keadaan = await Promise.all(JATAH.mesin.map(keadaanMesin));
  const mesin = {}, baris = [];
  JATAH.mesin.forEach((m, i) => {
    (mesin[m.repo] ||= []).push({ alur: m.alur, jam: m.jam, target: m.target, satuan: m.satuan });
    const k = keadaan[i], a = m.hitung && m.hitung !== 'naskah' ? per(m.hitung, KEMARIN) : null, b = m.hitung && m.hitung !== 'naskah' ? per(m.hitung, HARI) : null;
    baris.push(`| ${m.nama} | ${m.alat} | ${m.target ? `${m.target} ${m.satuan}` : '-'} | ${a ?? '-'} | ${b ?? '-'} | ${k.ket || `${k.berhasil}× berhasil, ${k.gagal}× gagal${k.jalan ? ', sedang jalan' : ''}${k.terakhir ? ` (terakhir ${k.terakhir})` : ''}`} |`);
  });

  // judul ganda di seluruh repo
  const semua = [...h.artikel.map((a) => ({ s: a.situs, t: a.t })), ...h.th.map((a) => ({ s: a.situs, t: a.t })), ...h.bahari.map((b) => ({ s: 'media-bahari', t: b.t })), ...Object.entries(h.film).flatMap(([k, v]) => v.map((f) => ({ s: `film ${k}`, t: f.t })))];
  const lihat = new Map(), ganda = [];
  for (const x of semua) { const n = x.t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); if (!n) continue; if (lihat.has(n)) ganda.push(`${x.t} (${lihat.get(n)} dan ${x.s})`); else lihat.set(n, x.s); }

  const total = { film: 0, artikel: 0, berita: 0, foto: 0, 'karya NFT': 0 };
  for (const m of JATAH.mesin) if (m.satuan in total) total[m.satuan] += m.target;
  tulis(join(SINI, 'perintah.json'), { hari: HARI, dibuat: new Date().toISOString(), total, naskah: { film: film.length, berita: beritaPerlu, stok_film: stok, stok_berita: antreB.length }, mesin });
  const t = h.total;
  tulis(join(SINI, 'PERINTAH-HARI-INI.md'), [
    `# Perintah pusat — ${HARI}`, '', `Dibuat ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC oleh pusat komando (pusat/pusat.mjs). Semua mesin mengikuti pusat/perintah.json.`, '',
    '## Target hari ini', '', `- Film: **${total.film}** · Artikel: **${total.artikel}** · Berita: **${total.berita}** · Foto artikel: **${total.foto}** · Karya NFT: **${total['karya NFT']}**`,
    `- Naskah yang ditulis pusat pada giliran ini: ${film.length} film dan ${beritaPerlu} berita. Naskah siap di antrean: film ${Object.entries(stok).map(([k, n]) => `${k} ${n}`).join(', ')}; berita ${antreB.length}`, '',
    '## Pembagian mesin', '', '| Mesin | Alat | Target per hari | Kemarin | Hari ini sejauh ini | 24 jam terakhir |', '|---|---|---|---|---|---|', ...baris, '',
    '## Pembagian GPU dan CPU', '', '| Alat | Jenis | Keadaan | Tugas |', '|---|---|---|---|', ...JATAH.alat.map((a) => `| ${a.nama} | ${a.jenis} | ${a.keadaan} | ${a.tugas} |`), '',
    '## Jumlah seluruhnya', '', `- Film publik: AI SIGN ${t['film:aisign'] ?? '-'}, v-deo ${t['film:vdeo'] ?? '-'}, ulyah.com ${t['film:ulyah'] ?? '-'}`, `- Artikel 35 situs: ${t.artikel} (${t.foto} dengan foto) · artikel th: ${t.th ?? '-'}`, `- Karya NFT: museum AXTO ${t.axto ?? '-'}, Rubiy ${t.rubiy ?? '-'}`, '',
    '## Judul ganda', '', ganda.length ? ganda.slice(0, 30).map((x) => `- ${x}`).join('\n') : 'Tidak ada judul yang sama di seluruh situs dan kanal.', ''].join('\n'));
  console.log(`perintah ${HARI}: target ${JSON.stringify(total)} · ditulis sekarang ${film.length} film + ${beritaPerlu} berita · judul ganda ${ganda.length}`);
}

// ── naskah yang selesai ditulis ───────────────────────────────────────────────────────────────────────────────────────
async function terima(kerja, out) {
  let masuk = 0, tolak = 0;
  const jobs = baca(join(kerja, 'film.json'), []);
  const judulSemua = [...artikelDi(join(AKAR, 'sites')).map((a) => a.t)];
  for (const j of jobs) {
    const p = baca(join(out, j.id, 'plan.json'));
    const k = j.key, d = dirFilm(k), fk = join(d, 'keadaan.json');
    const st = baca(fk, { n: JATAH.film[k].mulai, series: null, judul: [], dipakai: {} });
    if (!p) continue;
    const kataNaskah = (p.beats || []).reduce((n, b) => n + String(b.narration).split(/\s+/).length, 0);
    const antre = baca(join(d, 'antrean.json'), { naskah: [] }).naskah;
    const teks = potongan((p.beats || []).map((b) => b.narration).join(' '));
    const judul = p.series && p.series.part ? null : kata(p.series?.title || p.title);
    const alasan = !p.title || (p.beats || []).length < 30 ? `hanya ${(p.beats || []).length} adegan` : kataNaskah < 1200 ? `hanya ${kataNaskah} kata`
      : judul && [...st.judul, ...j.avoid].some((t) => mirip(judul, kata(t), 0.75)) ? 'judul mirip film lain'
        : antre.some((id) => salinan(teks, potongan((baca(join(d, `${id}.json`))?.beats || []).map((b) => b.narration).join(' '))) > 0.12) ? 'isi mirip naskah lain di antrean' : '';
    st.n += 1;
    if (alasan) { tolak += 1; console.log(`film ${k}: naskah ditolak, ${alasan}`); tulis(fk, st); continue; }
    const s = p.series;
    st.series = s && s.part + 1 < s.parts.length ? { brief: j.brief, theme: p.theme, topic: p.topic, series: { ...s, part: s.part + 1, recaps: [...(s.recaps || []), String(p.recap || p.description || '').slice(0, 400)] } } : null;
    st.judul = [...st.judul, s ? s.title : p.title].filter((x, i, a) => a.indexOf(x) === i).slice(-120);
    if (p.ref) st.dipakai[p.ref] = new Date().toISOString();
    tulis(join(d, `${j.id}.json`), { ...p, ditulis: new Date().toISOString() });
    tulis(join(d, 'antrean.json'), { naskah: [...antre, j.id] });
    tulis(fk, st); masuk += 1;
    console.log(`film ${k}: ${judulTayang(p)} (${p.beats.length} adegan, ${kataNaskah} kata)`);
  }
  const db = join(SINI, 'naskah/bahari');
  const ada = baca(join(kerja, 'sudah.json'), []).map((x) => kata(x.t));
  for (const a of baca(join(out, 'berita.json'), [])) {
    const k = kata(a.t), n = [a.body, a.body_en].map((x) => String(x || '').split(/\s+/).length);
    const alasan = Math.min(...n) < 1400 ? `terlalu pendek (${n.join('/')} kata)` : ada.some((x) => mirip(x, k, 0.5)) || judulSemua.some((t) => mirip(kata(t), k, 0.8)) ? 'judul sudah ada' : '';
    if (alasan) { tolak += 1; console.log(`berita ditolak, ${alasan}: ${a.t.slice(0, 70)}`); continue; }
    ada.push(k);
    const id = `mb-${HARI.replace(/-/g, '')}-${createHash('sha256').update(a.t).digest('hex').slice(0, 8)}`;
    tulis(join(db, `${id}.json`), { ...a, id, ditulis: new Date().toISOString() });
    const antre = baca(join(db, 'antrean.json'), { naskah: [] }).naskah;
    tulis(join(db, 'antrean.json'), { naskah: [...antre.filter((x) => x !== id), id] }); masuk += 1;
    console.log(`berita: ${a.t.slice(0, 80)} (${n.join('/')} kata)`);
  }
  console.log(`naskah masuk antrean: ${masuk} · ditolak: ${tolak}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [mode, a, b] = process.argv.slice(2);
  if (mode === 'perintah') await perintah(a); else if (mode === 'terima') await terima(a, b); else { console.error('pakai: pusat.mjs perintah <kerja> | terima <kerja> <out>'); process.exit(1); }
}
