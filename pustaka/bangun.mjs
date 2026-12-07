// pustaka.ulyah.com — situs STATIS yang dibangun dari TiDB Cloud (database `pustaka`, diisi scripts/tidb/impor-pustaka.mjs).
// Pemilik, 7 Des 2026: „lu jadiin semua website statis“ · „database sekarang … tidb“ · sumber wajib dikredit.
// Tiap halaman hadits/ayat menyebut dan menautkan sumbernya (HadeethEnc.com / QuranEnc.com, Markaz Ruwwad At-Tarjamah).
//
//   TIDB_HOST=… TIDB_USER=… TIDB_PASSWORD=… node pustaka/bangun.mjs [keluar=pustaka/dist]
import { connect } from "@tidbcloud/serverless";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const KELUAR = process.argv[2] || join(dirname(new URL(import.meta.url).pathname), "dist");
const SITUS = "https://pustaka.ulyah.com";
const env = (n) => { const v = process.env[n]; if (!v) throw new Error(`env ${n} kosong`); return v; };
const db = connect({ host: env("TIDB_HOST"), username: env("TIDB_USER"), password: env("TIDB_PASSWORD"), database: "pustaka" });
const tidur = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function q(sql, p = []) {
  for (let i = 0; ; i++) {
    try { return await db.execute(sql, p); }
    catch (e) { if ((e.status && e.status < 500 && e.status !== 429) || i >= 6) throw e; await tidur(2000 * (i + 1) ** 2); }
  }
}

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const para = (s) => esc(s).split(/\n{2,}|\n/).filter(Boolean).map((p) => `<p>${p}</p>`).join("");
const json = (v) => { try { return typeof v === "string" ? JSON.parse(v) : v || []; } catch { return []; } };
const peta = [];
let jumlah = 0;
function tulis(jalur, html, prioritas = 0.5) {
  const f = join(KELUAR, jalur, jalur.endsWith(".html") || jalur.includes(".") ? "" : "index.html");
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, html);
  jumlah++;
  if (!jalur.includes(".")) peta.push([`${SITUS}/${jalur}${jalur ? "/" : ""}`.replace(/\/+$/, "/"), prioritas]);
}

const UI = {
  id: { situs: "Pustaka Ulyah", tagline: "Hadits bersyarah & terjemah makna Al-Qur'an — gratis, tanpa iklan, dengan sumber yang jelas",
    hadits: "Ensiklopedia Hadits", quran: "Terjemah Al-Qur'an", sumber: "Sumber & Kredit", derajat: "Derajat", perawi: "Takhrij",
    penjelasan: "Penjelasan", faedah: "Pelajaran dari hadits", kosakata: "Kosakata", dari: "Sumber", kategori: "Kategori",
    hadits_n: "hadits", lihat: "Baca di sumber aslinya", cari: "Cari judul hadits…", pengantar: "Pengantar" },
  en: { situs: "Ulyah Library", tagline: "Explained hadiths & Qur'an meaning translations — free, ad-free, clearly sourced",
    hadits: "Hadith Encyclopedia", quran: "Qur'an Translations", sumber: "Sources & Credits", derajat: "Grade", perawi: "Reference",
    penjelasan: "Explanation", faedah: "Lessons", kosakata: "Vocabulary", dari: "Source", kategori: "Categories",
    hadits_n: "hadiths", lihat: "Read at the original source", cari: "Search hadith titles…", pengantar: "Introduction" },
};
const CSS = `:root{--hijau:#0f5132;--emas:#b08d3c;--krem:#fbf8f1;--tinta:#1f2a24;--abu:#5c6b63;--garis:#e7e0cf}
*{box-sizing:border-box}body{margin:0;font:17px/1.7 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--tinta);background:var(--krem)}
a{color:var(--hijau)}header{background:linear-gradient(135deg,#0b3d26,#14613d);color:#fff;padding:18px 20px;border-bottom:3px solid var(--emas)}
header a{color:#fff;text-decoration:none}header .m{max-width:960px;margin:auto;display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between}
header b{font-size:1.25rem;letter-spacing:.3px}nav a{margin-left:14px;opacity:.92}main{max-width:960px;margin:auto;padding:22px 20px 60px}
h1{font-family:Georgia,"Times New Roman",serif;color:var(--hijau);line-height:1.3}h2{color:var(--hijau);font-size:1.15rem;margin-top:28px}
.ar{font-family:"Amiri","Scheherazade New","Traditional Arabic",serif;font-size:1.6rem;line-height:2.2;direction:rtl;text-align:right;background:#fff;border:1px solid var(--garis);border-right:4px solid var(--emas);padding:14px 18px;border-radius:10px}
.kartu{background:#fff;border:1px solid var(--garis);border-radius:12px;padding:16px 18px;margin:12px 0}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.grid a{display:block;background:#fff;border:1px solid var(--garis);border-radius:12px;padding:14px 16px;text-decoration:none;color:var(--tinta)}.grid a:hover{border-color:var(--emas)}
.n{color:var(--abu);font-size:.9rem}.lencana{display:inline-block;background:#e8f3ec;color:var(--hijau);border-radius:99px;padding:2px 12px;font-size:.9rem}
ol.daftar li{margin:6px 0}.sumber{font-size:.92rem;color:var(--abu);border-top:1px solid var(--garis);margin-top:30px;padding-top:12px}
input[type=search]{width:100%;padding:12px 14px;border:1px solid var(--garis);border-radius:10px;font-size:1rem;margin:8px 0 14px}
.ayat{border-bottom:1px dashed var(--garis);padding:14px 0}.ayat .t{margin:8px 0 0}.cat{font-size:.88rem;color:var(--abu)}
footer{text-align:center;color:var(--abu);font-size:.9rem;padding:24px}`;
function halaman({ lang = "id", judul, desk, kanon, isi, jsonld }) {
  const u = UI[lang];
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(judul)} · ${u.situs}</title><meta name="description" content="${esc(String(desk || u.tagline).slice(0, 160))}">
<link rel="canonical" href="${SITUS}/${kanon}"><meta property="og:title" content="${esc(judul)}"><meta property="og:type" content="article">
<meta property="og:site_name" content="${u.situs}"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri&display=swap">
<style>${CSS}</style>${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}</script>` : ""}</head><body>
<header><div class="m"><a href="/${lang === "en" ? "en/" : ""}"><b>📚 ${u.situs}</b></a><nav><a href="/${lang === "en" ? "en/hadith" : "hadits"}/">${u.hadits}</a><a href="/quran/">${u.quran}</a><a href="/sumber/">${u.sumber}</a><a href="/${lang === "en" ? "" : "en/"}">${lang === "en" ? "Indonesia" : "English"}</a></nav></div></header>
<main>${isi}</main><footer>${u.situs} · <a href="https://ulyah.com">ulyah.com</a> · ${lang === "en" ? "Content from" : "Isi dari"} <a href="https://hadeethenc.com" rel="noopener">HadeethEnc.com</a> &amp; <a href="https://quranenc.com" rel="noopener">QuranEnc.com</a></footer></body></html>`;
}

const SURAH = "Al-Fatihah,Al-Baqarah,Ali 'Imran,An-Nisa',Al-Ma'idah,Al-An'am,Al-A'raf,Al-Anfal,At-Taubah,Yunus,Hud,Yusuf,Ar-Ra'd,Ibrahim,Al-Hijr,An-Nahl,Al-Isra',Al-Kahf,Maryam,Taha,Al-Anbiya',Al-Hajj,Al-Mu'minun,An-Nur,Al-Furqan,Asy-Syu'ara',An-Naml,Al-Qasas,Al-'Ankabut,Ar-Rum,Luqman,As-Sajdah,Al-Ahzab,Saba',Fatir,Yasin,As-Saffat,Sad,Az-Zumar,Gafir,Fussilat,Asy-Syura,Az-Zukhruf,Ad-Dukhan,Al-Jasiyah,Al-Ahqaf,Muhammad,Al-Fath,Al-Hujurat,Qaf,Az-Zariyat,At-Tur,An-Najm,Al-Qamar,Ar-Rahman,Al-Waqi'ah,Al-Hadid,Al-Mujadalah,Al-Hasyr,Al-Mumtahanah,As-Saff,Al-Jumu'ah,Al-Munafiqun,At-Tagabun,At-Talaq,At-Tahrim,Al-Mulk,Al-Qalam,Al-Haqqah,Al-Ma'arij,Nuh,Al-Jinn,Al-Muzzammil,Al-Muddassir,Al-Qiyamah,Al-Insan,Al-Mursalat,An-Naba',An-Nazi'at,'Abasa,At-Takwir,Al-Infitar,Al-Mutaffifin,Al-Insyiqaq,Al-Buruj,At-Tariq,Al-A'la,Al-Gasyiyah,Al-Fajr,Al-Balad,Asy-Syams,Al-Lail,Ad-Duha,Asy-Syarh,At-Tin,Al-'Alaq,Al-Qadr,Al-Bayyinah,Az-Zalzalah,Al-'Adiyat,Al-Qari'ah,At-Takasur,Al-'Asr,Al-Humazah,Al-Fil,Quraisy,Al-Ma'un,Al-Kausar,Al-Kafirun,An-Nasr,Al-Lahab,Al-Ikhlas,Al-Falaq,An-Nas".split(",");

rmSync(KELUAR, { recursive: true, force: true });
mkdirSync(KELUAR, { recursive: true });
const sumber = await q("SELECT * FROM sumber ORDER BY kode");

for (const lang of ["id", "en"]) {
  const u = UI[lang], akar = lang === "en" ? "en/hadith" : "hadits";
  const kat = await q("SELECT id, induk_id, judul, jumlah FROM hadits_kategori WHERE bahasa=? ORDER BY id", [lang]);
  // per halaman 200 baris: respons HTTP TiDB dibatasi ukurannya
  const hs = [];
  for (let akhir = -1; ; ) {
    const b = await q("SELECT id, judul, pengantar, matan, matan_ar, atribusi, derajat, penjelasan, faedah, kosakata_ar, kategori, sumber_url FROM hadits WHERE bahasa=? AND id>? ORDER BY id LIMIT 200", [lang, akhir]);
    hs.push(...b);
    if (b.length < 200) break;
    akhir = +b[b.length - 1].id;
  }
  if (!hs.length) continue;
  const judulH = new Map(hs.map((h) => [+h.id, h.judul]));
  const anak = new Map();
  for (const k of kat) { const p = k.induk_id == null ? 0 : +k.induk_id; if (!anak.has(p)) anak.set(p, []); anak.get(p).push(k); }
  const perKat = new Map();
  for (const h of hs) for (const c of json(h.kategori)) { const id = +c; if (!perKat.has(id)) perKat.set(id, []); perKat.get(id).push(+h.id); }
  const kartuKat = (ks) => `<div class="grid">${ks.map((k) => `<a href="/${akar}/k/${k.id}/"><b>${esc(k.judul)}</b><div class="n">${k.jumlah} ${u.hadits_n}</div></a>`).join("")}</div>`;
  // indeks hadits + pencarian judul (klien, data kecil statis)
  writeFileSync(join(KELUAR, `cari-${lang}.json`), JSON.stringify(hs.map((h) => [+h.id, h.judul])));
  tulis(akar, halaman({ lang, judul: u.hadits, kanon: `${akar}/`, desk: `${hs.length} ${u.hadits_n} — ${u.tagline}`,
    isi: `<h1>${u.hadits}</h1><p class="lencana">${hs.length} ${u.hadits_n}</p><input type="search" id="q" placeholder="${u.cari}"><ol class="daftar" id="hasil"></ol>
<h2>${u.kategori}</h2>${kartuKat(anak.get(0) || [])}<script>let d;q.oninput=async()=>{d??=await (await fetch('/cari-${lang}.json')).json();const t=q.value.trim().toLowerCase();hasil.innerHTML=t.length<3?'':d.filter(x=>x[1].toLowerCase().includes(t)).slice(0,50).map(x=>'<li><a href="/${akar}/'+x[0]+'/">'+x[1].replace(/[<&]/g,'')+'</a></li>').join('')}</script>` }), 0.9);
  for (const k of kat) {
    const ids = perKat.get(+k.id) || [];
    tulis(`${akar}/k/${k.id}`, halaman({ lang, judul: k.judul, kanon: `${akar}/k/${k.id}/`, desk: `${k.judul} — ${ids.length} ${u.hadits_n}`,
      isi: `<p class="cat"><a href="/${akar}/">${u.hadits}</a></p><h1>${esc(k.judul)}</h1>${kartuKat(anak.get(+k.id) || [])}<ol class="daftar">${ids.map((id) => `<li><a href="/${akar}/${id}/">${esc(judulH.get(id))}</a></li>`).join("")}</ol>` }), 0.6);
  }
  for (const h of hs) {
    const fa = json(h.faedah), ko = json(h.kosakata_ar);
    tulis(`${akar}/${h.id}`, halaman({ lang, judul: h.judul, kanon: `${akar}/${h.id}/`, desk: h.matan,
      jsonld: { "@context": "https://schema.org", "@type": "Article", headline: String(h.judul).slice(0, 110), inLanguage: lang,
        isBasedOn: h.sumber_url, publisher: { "@type": "Organization", name: u.situs }, citation: "HadeethEnc.com — Markaz Ruwwad At-Tarjamah" },
      isi: `<p class="cat"><a href="/${akar}/">${u.hadits}</a> · ${json(h.kategori).map((c) => `<a href="/${akar}/k/${+c}/">#${+c}</a>`).join(" ")}</p>
<h1>${esc(h.judul)}</h1>${h.pengantar ? `<p><i>${esc(h.pengantar)}</i></p>` : ""}${h.matan_ar ? `<div class="ar" lang="ar">${para(h.matan_ar)}</div>` : ""}
<div class="kartu">${para(h.matan)}${h.derajat ? `<p><span class="lencana">${u.derajat}: ${esc(h.derajat)}</span></p>` : ""}${h.atribusi ? `<p class="n">${u.perawi}: ${esc(h.atribusi)}</p>` : ""}</div>
${h.penjelasan ? `<h2>${u.penjelasan}</h2>${para(h.penjelasan)}` : ""}${fa.length ? `<h2>${u.faedah}</h2><ol>${fa.map((f) => `<li>${esc(f)}</li>`).join("")}</ol>` : ""}
${ko.length ? `<h2>${u.kosakata}</h2><ul>${ko.map((k) => `<li><span lang="ar" dir="rtl">${esc(k.word ?? k.kata ?? "")}</span>: <span lang="ar" dir="rtl">${esc(k.meaning ?? k.arti ?? "")}</span></li>`).join("")}</ul>` : ""}
<p class="sumber">${u.dari}: <a href="${esc(h.sumber_url)}" rel="noopener">HadeethEnc.com — ${esc(h.judul).slice(0, 80)}</a> (Markaz Ruwwad At-Tarjamah). ${u.lihat}.</p>` }), 0.7);
  }
  console.log(`${lang}: ${hs.length} hadits, ${kat.length} kategori`);
}

const tr = await q("SELECT * FROM quran_terjemah ORDER BY bahasa DESC, kunci");
const trAda = [];
for (const t of tr) {
  const ay = [];
  for (let s = 1; s <= 114; s += 6) ay.push(...(await q("SELECT sura, aya, arab, terjemah, catatan FROM quran_ayat WHERE kunci=? AND sura BETWEEN ? AND ? ORDER BY sura, aya", [t.kunci, s, s + 5])));
  if (!ay.length) continue;
  trAda.push(t);
  const lang = t.bahasa === "en" ? "en" : "id";
  const perS = new Map(); for (const a of ay) { if (!perS.has(+a.sura)) perS.set(+a.sura, []); perS.get(+a.sura).push(a); }
  tulis(`quran/${t.kunci}`, halaman({ lang, judul: t.judul, kanon: `quran/${t.kunci}/`, desk: `${t.judul} (v${t.versi}) — QuranEnc.com`,
    isi: `<p class="cat"><a href="/quran/">${UI[lang].quran}</a></p><h1>${esc(t.judul)}</h1><p class="n">v${esc(t.versi)} · <a href="${esc(t.sumber_url)}" rel="noopener">QuranEnc.com</a></p>
<div class="grid">${[...perS.keys()].map((s) => `<a href="/quran/${t.kunci}/${s}/"><b>${s}. ${SURAH[s - 1]}</b><div class="n">${perS.get(s).length} ${lang === "en" ? "verses" : "ayat"}</div></a>`).join("")}</div>` }), 0.8);
  for (const [s, list] of perS) {
    tulis(`quran/${t.kunci}/${s}`, halaman({ lang, judul: `${s}. ${SURAH[s - 1]} — ${t.judul}`, kanon: `quran/${t.kunci}/${s}/`, desk: list[0]?.terjemah,
      isi: `<p class="cat"><a href="/quran/">${UI[lang].quran}</a> · <a href="/quran/${t.kunci}/">${esc(t.judul)}</a></p><h1>${s}. ${SURAH[s - 1]}</h1>
${list.map((a) => `<div class="ayat" id="${a.aya}"><div class="ar" lang="ar">${esc(a.arab)} ﴿${a.aya}﴾</div><p class="t"><b>${a.aya}.</b> ${esc(a.terjemah)}</p>${a.catatan ? `<p class="n">${esc(a.catatan)}</p>` : ""}</div>`).join("")}
<p>${s > 1 ? `<a href="/quran/${t.kunci}/${s - 1}/">← ${SURAH[s - 2]}</a>` : ""} ${s < 114 ? ` · <a href="/quran/${t.kunci}/${s + 1}/">${SURAH[s]} →</a>` : ""}</p>
<p class="sumber">${UI[lang].dari}: <a href="${esc(t.sumber_url)}" rel="noopener">${esc(t.judul)}, v${esc(t.versi)} — QuranEnc.com</a> (Markaz Ruwwad At-Tarjamah).</p>` }), 0.6);
  }
  console.log(`quran ${t.kunci}: ${ay.length} ayat`);
}
tulis("quran", halaman({ judul: "Terjemah Makna Al-Qur'an", kanon: "quran/", isi: `<h1>Terjemah Makna Al-Qur'an</h1><div class="grid">${trAda.map((t) => `<a href="/quran/${t.kunci}/"><b>${esc(t.judul)}</b><div class="n">${t.bahasa} · v${esc(t.versi)}</div></a>`).join("")}</div>` }), 0.9);
tulis("sumber", halaman({ judul: "Sumber & Kredit", kanon: "sumber/", isi: `<h1>Sumber &amp; Kredit</h1>${sumber.map((s) => `<div class="kartu"><h2><a href="${esc(s.url)}" rel="noopener">${esc(s.nama)}</a></h2><p>${esc(s.lembaga)}</p><p class="n">${esc(s.syarat)}</p></div>`).join("")}
<p>Data disimpan di database TiDB Cloud dan diterbitkan ulang di sini apa adanya. Jazakumullahu khairan kepada para penerjemah dan pengelola sumber di atas.</p>` }), 0.4);
for (const lang of ["id", "en"]) {
  const u = UI[lang];
  tulis(lang === "en" ? "en" : "", halaman({ lang, judul: u.situs, kanon: lang === "en" ? "en/" : "", desk: u.tagline,
    jsonld: { "@context": "https://schema.org", "@type": "WebSite", name: u.situs, url: SITUS, inLanguage: lang },
    isi: `<h1>${u.situs}</h1><p>${u.tagline}</p><div class="grid"><a href="/${lang === "en" ? "en/hadith" : "hadits"}/"><b>📖 ${u.hadits}</b><div class="n">HadeethEnc.com</div></a><a href="/quran/"><b>🕋 ${u.quran}</b><div class="n">QuranEnc.com</div></a><a href="/sumber/"><b>🤝 ${u.sumber}</b></a></div>` }), 1);
}
writeFileSync(join(KELUAR, "404.html"), halaman({ judul: "Tidak ditemukan", kanon: "", isi: `<h1>Halaman tidak ditemukan</h1><p><a href="/">Kembali ke beranda</a></p>` }));
writeFileSync(join(KELUAR, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITUS}/sitemap.xml\n`);
const hari = new Date().toISOString().slice(0, 10);
writeFileSync(join(KELUAR, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${peta.map(([u, p]) => `<url><loc>${u}</loc><lastmod>${hari}</lastmod><priority>${p}</priority></url>`).join("\n")}\n</urlset>\n`);
writeFileSync(join(KELUAR, "_headers"), `/*\n  Cache-Control: public, max-age=3600\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`);
console.log(`pustaka statis: ${jumlah} halaman, ${peta.length} URL di sitemap → ${KELUAR}`);
