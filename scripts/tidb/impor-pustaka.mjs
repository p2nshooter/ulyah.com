// Pustaka hadits & terjemah Al-Qur'an → TiDB Cloud (klaster AxtoCenter, database `pustaka`).
// Pemilik, 7 Des 2026: „database sekarang bukan make CF lg, tp make IPFS atau tidb“ · „download seluruh kitab dan
// haditsnya dari api … masukan ke database … agar semuanya narik dari situ“ · sumber wajib dikredit.
//
// Sumber (diambil utuh, tidak dikarang mesin, kredit + tautan di tabel `sumber` dan di tiap baris):
//   HadeethEnc.com — Ensiklopedia Hadits Terjemah (Markaz Ruwwad At-Tarjamah): matan, terjemah, derajat, syarah, faedah.
//   QuranEnc.com   — Ensiklopedia Terjemah Makna Al-Qur'an (lembaga yang sama): teks Arab + terjemah + catatan kaki.
//
// Koneksi lewat HTTPS (@tidbcloud/serverless), jadi jalan di runner GitHub maupun di Worker gratis. Batas belanja klaster
// = 0 (hanya kuota gratis TiDB Starter). Tahan gangguan: baris yang sudah ada dilewati kecuali --segar.
//
//   TIDB_HOST=… TIDB_USER=… TIDB_PASSWORD=… node scripts/tidb/impor-pustaka.mjs [--hadits=id,en] [--quran] [--menit=60] [--segar]
import { connect } from "@tidbcloud/serverless";

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split("=")[1] ?? d;
const ada = (k) => process.argv.includes(`--${k}`);
const BAHASA = arg("hadits", "id,en").split(",").filter(Boolean);
const BATAS = Date.now() + Number(arg("menit", "60")) * 60_000;
const SEGAR = ada("segar");
const QURAN = ada("quran") || ada("semua");
const QURAN_KUNCI = arg("quran-kunci", "indonesian_sabiq,indonesian_affairs,indonesian_complex,english_saheeh,english_rwwad").split(",");

const env = (n) => { const v = process.env[n]; if (!v) throw new Error(`env ${n} kosong`); return v; };
const db = connect({ host: env("TIDB_HOST"), username: env("TIDB_USER"), password: env("TIDB_PASSWORD") });
const tidur = (ms) => new Promise((ok) => setTimeout(ok, ms));
// Klaster Starter tidur saat sepi: permintaan pertama bisa dijawab 503 sementara ia bangun → coba ulang.
async function q(sql, p = [], coba = 7) {
  for (let i = 0; ; i++) {
    try { return await db.execute(sql, p); }
    catch (e) {
      const sementara = !e.status || e.status >= 500 || e.status === 429;
      if (!sementara || i >= coba - 1) throw e;
      await tidur(2000 * (i + 1) ** 2);
    }
  }
}
async function ambil(url, coba = 5) {
  let galat;
  for (let i = 0; i < coba; i++) {
    try {
      const r = await fetch(url, { headers: { accept: "application/json", "user-agent": "ulyah-pustaka (+https://ulyah.com)" } });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      return await r.json();
    } catch (e) { galat = e; await tidur(1500 * (i + 1) ** 2); }
  }
  throw galat;
}
const teks = (v) => (typeof v === "string" ? v.replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").trim() : null);
const daftar = (v) => (Array.isArray(v) ? v.map((x) => (typeof x === "string" ? teks(x) : x)).filter(Boolean) : []);

async function skema() {
  await q("CREATE DATABASE IF NOT EXISTS pustaka");
  await q(`CREATE TABLE IF NOT EXISTS pustaka.sumber (kode VARCHAR(32) PRIMARY KEY, nama VARCHAR(300) NOT NULL, lembaga VARCHAR(300),
    url VARCHAR(300) NOT NULL, syarat TEXT, diperbarui DATETIME NOT NULL)`);
  await q(`CREATE TABLE IF NOT EXISTS pustaka.hadits_kategori (bahasa VARCHAR(8) NOT NULL, id INT NOT NULL, induk_id INT NULL,
    judul VARCHAR(600) NOT NULL, jumlah INT, PRIMARY KEY (bahasa, id))`);
  await q(`CREATE TABLE IF NOT EXISTS pustaka.hadits (bahasa VARCHAR(8) NOT NULL, id INT NOT NULL, judul TEXT, pengantar TEXT,
    matan MEDIUMTEXT, matan_ar MEDIUMTEXT, atribusi TEXT, atribusi_ar TEXT, derajat VARCHAR(300), derajat_ar VARCHAR(300),
    penjelasan MEDIUMTEXT, penjelasan_ar MEDIUMTEXT, faedah JSON, faedah_ar JSON, kosakata_ar JSON, kategori JSON,
    bahasa_tersedia JSON, sumber VARCHAR(32) NOT NULL DEFAULT 'hadeethenc', sumber_url VARCHAR(300) NOT NULL,
    diambil DATETIME NOT NULL, PRIMARY KEY (bahasa, id))`);
  await q(`CREATE TABLE IF NOT EXISTS pustaka.quran_terjemah (kunci VARCHAR(64) PRIMARY KEY, bahasa VARCHAR(8), judul VARCHAR(400),
    versi VARCHAR(32), diperbarui BIGINT, sumber VARCHAR(32) NOT NULL DEFAULT 'quranenc', sumber_url VARCHAR(300) NOT NULL)`);
  await q(`CREATE TABLE IF NOT EXISTS pustaka.quran_ayat (kunci VARCHAR(64) NOT NULL, sura SMALLINT NOT NULL, aya SMALLINT NOT NULL,
    arab TEXT, terjemah MEDIUMTEXT, catatan MEDIUMTEXT, PRIMARY KEY (kunci, sura, aya))`);
  const now = new Date().toISOString().slice(0, 19).replace("T", " ");
  for (const s of [
    ["hadeethenc", "Ensiklopedia Hadits Terjemah (HadeethEnc.com)", "Markaz Ruwwad At-Tarjamah", "https://hadeethenc.com",
      "Diterbitkan ulang utuh tanpa diubah, dengan menyebut sumber dan menautkan ke halaman aslinya."],
    ["quranenc", "Ensiklopedia Terjemah Makna Al-Qur'an (QuranEnc.com)", "Markaz Ruwwad At-Tarjamah", "https://quranenc.com",
      "Terjemah makna diterbitkan ulang utuh dengan menyebut nama terjemah, versinya, dan sumbernya."],
  ]) await q(`INSERT INTO pustaka.sumber (kode,nama,lembaga,url,syarat,diperbarui) VALUES (?,?,?,?,?,?)
      ON DUPLICATE KEY UPDATE nama=VALUES(nama), lembaga=VALUES(lembaga), url=VALUES(url), syarat=VALUES(syarat), diperbarui=VALUES(diperbarui)`, [...s, now]);
}

async function hadits(bahasa) {
  const kat = (await ambil(`https://hadeethenc.com/api/v1/categories/list/?language=${bahasa}`)) || [];
  for (let i = 0; i < kat.length; i += 50) {
    const b = kat.slice(i, i + 50);
    await q(`INSERT INTO pustaka.hadits_kategori (bahasa,id,induk_id,judul,jumlah) VALUES ${b.map(() => "(?,?,?,?,?)").join(",")}
      ON DUPLICATE KEY UPDATE induk_id=VALUES(induk_id), judul=VALUES(judul), jumlah=VALUES(jumlah)`,
      b.flatMap((k) => [bahasa, +k.id, k.parent_id ? +k.parent_id : null, teks(k.title) || "", +k.hadeeths_count || 0]));
  }
  const ids = new Set();
  for (const k of kat) {
    for (let page = 1; ; page++) {
      const r = await ambil(`https://hadeethenc.com/api/v1/hadeeths/list/?language=${bahasa}&category_id=${k.id}&page=${page}&per_page=100`);
      const d = r?.data || [];
      d.forEach((h) => ids.add(+h.id));
      if (d.length < 100 || page >= +(r?.meta?.last_page || page)) break;
    }
  }
  const sudah = SEGAR ? new Set() : new Set((await q("SELECT id FROM pustaka.hadits WHERE bahasa=?", [bahasa])).map((r) => +r.id));
  const antre = [...ids].filter((id) => !sudah.has(id)).sort((a, b) => a - b);
  console.log(`hadits ${bahasa}: ${kat.length} kategori, ${ids.size} hadits, ${sudah.size} sudah ada, ${antre.length} diambil`);
  let selesai = 0, gagal = 0, buf = [];
  const tulis = async () => {
    if (!buf.length) return;
    const b = buf; buf = [];
    await q(`INSERT INTO pustaka.hadits (bahasa,id,judul,pengantar,matan,matan_ar,atribusi,atribusi_ar,derajat,derajat_ar,penjelasan,
      penjelasan_ar,faedah,faedah_ar,kosakata_ar,kategori,bahasa_tersedia,sumber,sumber_url,diambil) VALUES
      ${b.map(() => "(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").join(",")} ON DUPLICATE KEY UPDATE judul=VALUES(judul),
      pengantar=VALUES(pengantar), matan=VALUES(matan), matan_ar=VALUES(matan_ar), atribusi=VALUES(atribusi), atribusi_ar=VALUES(atribusi_ar),
      derajat=VALUES(derajat), derajat_ar=VALUES(derajat_ar), penjelasan=VALUES(penjelasan), penjelasan_ar=VALUES(penjelasan_ar),
      faedah=VALUES(faedah), faedah_ar=VALUES(faedah_ar), kosakata_ar=VALUES(kosakata_ar), kategori=VALUES(kategori),
      bahasa_tersedia=VALUES(bahasa_tersedia), sumber_url=VALUES(sumber_url), diambil=VALUES(diambil)`, b.flat());
  };
  const kerja = async () => {
    while (antre.length && Date.now() < BATAS) {
      const id = antre.shift();
      try {
        const h = await ambil(`https://hadeethenc.com/api/v1/hadeeths/one/?language=${bahasa}&id=${id}`);
        if (!h) { gagal++; continue; }
        buf.push([bahasa, id, teks(h.title), teks(h.hadeeth_intro), teks(h.hadeeth), teks(h.hadeeth_ar), teks(h.attribution),
          teks(h.attribution_ar), teks(h.grade), teks(h.grade_ar), teks(h.explanation), teks(h.explanation_ar),
          JSON.stringify(daftar(h.hints)), JSON.stringify(daftar(h.hints_ar)), JSON.stringify(h.words_meanings_ar || []),
          JSON.stringify(h.categories || []), JSON.stringify(h.translations || []), "hadeethenc",
          `https://hadeethenc.com/${bahasa}/browse/hadith/${id}`, new Date().toISOString().slice(0, 19).replace("T", " ")]);
        if (buf.length >= 20) await tulis();
        if (++selesai % 200 === 0) console.log(`  ${bahasa}: ${selesai} masuk`);
      } catch (e) { gagal++; console.log(`  ${bahasa} #${id}: ${String(e.message).slice(0, 120)}`); }
    }
  };
  await Promise.all([kerja(), kerja(), kerja(), kerja()]);
  await tulis();
  console.log(`hadits ${bahasa}: ${selesai} masuk, ${gagal} gagal, ${antre.length} tersisa (batas waktu)`);
}

async function quran() {
  const info = new Map();
  for (const l of ["id", "en"]) for (const t of (await ambil(`https://quranenc.com/api/v1/translations/list/${l}`))?.translations || []) info.set(t.key, t);
  for (const kunci of QURAN_KUNCI) {
    const t = info.get(kunci);
    if (!t) { console.log(`quran ${kunci}: tidak ada di QuranEnc`); continue; }
    await q(`INSERT INTO pustaka.quran_terjemah (kunci,bahasa,judul,versi,diperbarui,sumber,sumber_url) VALUES (?,?,?,?,?,?,?)
      ON DUPLICATE KEY UPDATE judul=VALUES(judul), versi=VALUES(versi), diperbarui=VALUES(diperbarui)`,
      [kunci, t.language_iso_code, t.title, t.version, +t.last_update || null, "quranenc", `https://quranenc.com/en/browse/${kunci}`]);
    const sudah = SEGAR ? new Set() : new Set((await q("SELECT DISTINCT sura FROM pustaka.quran_ayat WHERE kunci=?", [kunci])).map((r) => +r.sura));
    let n = 0;
    for (let s = 1; s <= 114 && Date.now() < BATAS; s++) {
      if (sudah.has(s)) continue;
      const ay = (await ambil(`https://quranenc.com/api/v1/translation/sura/${kunci}/${s}`))?.result || [];
      for (let i = 0; i < ay.length; i += 60) {
        const b = ay.slice(i, i + 60);
        await q(`INSERT INTO pustaka.quran_ayat (kunci,sura,aya,arab,terjemah,catatan) VALUES ${b.map(() => "(?,?,?,?,?,?)").join(",")}
          ON DUPLICATE KEY UPDATE arab=VALUES(arab), terjemah=VALUES(terjemah), catatan=VALUES(catatan)`,
          b.flatMap((a) => [kunci, +a.sura, +a.aya, teks(a.arabic_text), teks(a.translation), teks(a.footnotes)]));
      }
      n += ay.length;
    }
    console.log(`quran ${kunci} (${t.title}, v${t.version}): ${n} ayat masuk`);
  }
}

await skema();
for (const b of BAHASA) await hadits(b);
if (QURAN) await quran();
const [h] = await q("SELECT COUNT(*) n FROM pustaka.hadits");
const [a] = await q("SELECT COUNT(*) n FROM pustaka.quran_ayat");
console.log(`TiDB pustaka: ${h.n} baris hadits, ${a.n} ayat terjemah`);
