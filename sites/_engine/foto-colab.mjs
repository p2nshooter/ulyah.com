#!/usr/bin/env node
/**
 * Foto untuk artikel yang belum punya, dilukis di GPU gratis Google Colab (foto-artikel.yml).
 * Pemilik, 28 Des 2026: „manfaatkan google colab … bagi2 engine apa yg digunakan gpu atau CPU“ — naskah di CPU Kaggle,
 * fotonya di GPU Colab.
 *   node foto-colab.mjs siapkan <pekerjaan.json> [maks]   daftar artikel tanpa foto → perintah gambar
 *   node foto-colab.mjs terapkan <pekerjaan.json> <folder> foto → R2, baris image di naskah asli + edisi Inggris
 */
import { existsSync, readdirSync, readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { join } from "node:path";
import { r2Put, kunciGambar, kunciArtikel } from "./r2-gambar.mjs";

const F = process.env.FOLDER_SITUS || "sites";
const [, , tugas, berkas, arg] = process.argv;
const ambil = (md, k) => new RegExp(`^${k}:\\s*"?(.*?)"?\\s*$`, "m").exec(md.split(/\n---\n/)[0])?.[1] ?? "";
const q = (s) => `"${String(s).replace(/"/g, "'")}"`;
const isiFM = (md, k, v) => { const i = md.indexOf("\n---\n", 4); return `${md.slice(0, i).split("\n").filter((l) => !l.startsWith(`${k}: `)).join("\n")}\n${k}: ${v}${md.slice(i)}`; };

if (tugas === "siapkan") {
  const antre = [];
  for (const d of readdirSync(F).filter((x) => existsSync(join(F, x, "site.json")))) {
    const situs = JSON.parse(readFileSync(join(F, d, "site.json"), "utf8"));
    const dir = join(F, d, "content", "articles");
    if (!existsSync(dir)) continue;
    const kurang = [];
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".md"))) {
      const md = readFileSync(join(dir, f), "utf8");
      if (ambil(md, "image")) continue;
      const pe = join(F, d, "content", "en", "articles", f);
      const judul = ambil(existsSync(pe) ? readFileSync(pe, "utf8") : md, "title");
      // SDXL membaca ±77 token: subjek lebih dulu, tanpa tanda kutip (sering muncul sebagai tulisan di gambar)
      const subjek = judul.replace(/["“”]/g, "").replace(/(\s*[:|]\s*|\s+[–—-]\s+).*$/, "").slice(0, 110);
      if (!subjek) continue;
      kurang.push({ d, f, tgl: ambil(md, "date"), prompt: situs.photoStyle === "nft"
        ? `${subjek}, gallery-quality digital collectible artwork, stylised scene, luminous colour, intricate detail, elegant lighting, no people`
        : `${subjek}, editorial photograph, real setting, natural light, sharp focus, rich detail, clean composition` });
    }
    kurang.sort((a, b) => (a.tgl < b.tgl ? 1 : -1)); // yang terbaru lebih dulu
    antre.push(kurang);
  }
  const semua = antre.reduce((n, x) => n + x.length, 0), maks = Number(arg) || 300, pilih = [];
  for (let i = 0; pilih.length < Math.min(maks, semua); i += 1) for (const k of antre) if (k[i] && pilih.length < maks) pilih.push({ n: pilih.length, ...k[i] });
  writeFileSync(berkas, JSON.stringify(pilih));
  console.log(`artikel tanpa foto: ${semua} · dilukis sekarang: ${pilih.length}`);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `jumlah=${pilih.length}\n`);
} else if (tugas === "terapkan") {
  const situs = new Set(); let jadi = 0, gagal = 0;
  const antre = JSON.parse(readFileSync(berkas, "utf8"));
  const satu = async (x) => {
    const foto = join(arg, `${x.n}.webp`), p = join(F, x.d, "content", "articles", x.f);
    if (!existsSync(foto) || !existsSync(p)) return;
    const md = readFileSync(p, "utf8");
    if (ambil(md, "image")) return; // sudah dilukis mesin lain
    const nama = x.f.replace(/\.md$/, ".webp"), data = readFileSync(foto);
    if (data.length < 8000) return; // gambar kosong atau hitam
    try {
      await r2Put(kunciGambar(x.d, nama), data, "image/webp");
      const lang = JSON.parse(readFileSync(join(F, x.d, "site.json"), "utf8")).lang;
      for (const [q0, bahasa] of [[p, lang], [join(F, x.d, "content", "en", "articles", x.f), "en"]]) {
        if (!existsSync(q0)) continue;
        const t = readFileSync(q0, "utf8"), baru = isiFM(isiFM(t, "image", `/img/${nama}`), "imageAlt", q(ambil(t, "title")));
        writeFileSync(q0, baru);
        await r2Put(kunciArtikel(x.d, bahasa, x.f), baru, "text/markdown; charset=utf-8");
      }
      situs.add(x.d); jadi += 1;
    } catch (e) { gagal += 1; if (gagal < 4) console.log(`! ${x.d}: ${String(e.message).slice(0, 140)}`); }
  };
  for (let i = 0; i < antre.length; i += 6) await Promise.all(antre.slice(i, i + 6).map(satu));
  console.log(`foto dipasang: ${jadi} · situs: ${situs.size} · gagal: ${gagal}`);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `situs=${[...situs].sort().join(",")}\n`);
} else { console.error("tugas: siapkan | terapkan"); process.exit(1); }
