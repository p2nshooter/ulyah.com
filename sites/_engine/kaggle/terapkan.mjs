#!/usr/bin/env node
// Menerapkan hasil notebook Kaggle ke checkout: hanya naskah sites/<d>/content/… dan foto sites/<d>/public/img/…;
// file baru tidak menimpa yang sudah ada, perubahan file lama dipasang bila masih bersih, situs yang tidak lolos
// check.mjs dikembalikan. Foto + naskah diunggah ke R2 (aturan R2-only). Daftar situs ke $GITHUB_OUTPUT.
import { execFileSync, spawnSync } from "node:child_process";
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { r2Put, kunciGambar, kunciArtikel } from "../r2-gambar.mjs";

const DIR = resolve(process.argv[2] || "out");
const isi = join(DIR, "isi");
mkdirSync(isi, { recursive: true });
execFileSync("tar", ["-xzf", join(DIR, "hasil.tar.gz"), "-C", isi]);
const F = process.env.FOLDER_SITUS || "sites"; // repo lain: artikel/<domain>
const JALUR = new RegExp(`^${F}/([a-z0-9][a-z0-9.-]*)/(?:content/(?:en/)?articles/[\\w-]+\\.md|public/img/[\\w-]+\\.webp)$`);
function* semua(d) { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) yield* semua(p); else if (e.isFile()) yield p; } }
const situs = new Map();
const catat = (d) => situs.get(d) ?? situs.set(d, { baru: [], ubah: [] }).get(d);
const foto = [];
for (const p of semua(isi)) {
  const rel = p.slice(isi.length + 1);
  const m = JALUR.exec(rel);
  if (!m || !existsSync(join(F, m[1], "site.json"))) continue;
  if (rel.endsWith(".webp")) { foto.push([m[1], rel]); continue; }
  if (existsSync(rel)) continue; // sudah ditulis mesin lain — tidak ditimpa
  mkdirSync(dirname(rel), { recursive: true }); copyFileSync(p, rel); catat(m[1]).baru.push(rel);
}
const patch = join(DIR, "ubah.patch");
if (existsSync(patch) && readFileSync(patch).length) {
  for (const [, f] of readFileSync(patch, "utf8").matchAll(/^diff --git a\/(\S+) b\/\1$/gm)) {
    const m = JALUR.exec(f);
    if (m && spawnSync("git", ["apply", `--include=${f}`, patch]).status === 0) catat(m[1]).ubah.push(f);
  }
}
for (const [d, s] of situs) {
  const r = spawnSync("node", [`${F}/_engine/check.mjs`, d], { encoding: "utf8", maxBuffer: 1 << 26 });
  if (r.status === 0) continue;
  console.log(`✗ ${d}: tidak lolos check.mjs — hasil Kaggle situs ini dibatalkan`);
  console.log(`${r.stdout}\n${r.stderr}`.split("\n").filter((l) => /FAIL|✗|Error/.test(l)).slice(0, 8).join("\n"));
  for (const f of s.baru) rmSync(f);
  if (s.ubah.length) execFileSync("git", ["checkout", "--", ...s.ubah]);
  situs.delete(d);
}
let naik = 0;
const unggah = async (kunci, data, jenis) => { try { await r2Put(kunci, data, jenis); naik += 1; } catch (e) { console.log(`! R2 ${kunci}: ${String(e.message).slice(0, 160)}`); } };
for (const [d, rel] of foto) if (situs.has(d)) await unggah(kunciGambar(d, rel.split("/").pop()), readFileSync(join(isi, rel)), "image/webp");
for (const [d, s] of situs) {
  const lang = JSON.parse(readFileSync(join(F, d, "site.json"), "utf8")).lang;
  for (const f of [...s.baru, ...s.ubah]) await unggah(kunciArtikel(d, f.includes("/content/en/") ? "en" : lang, f.split("/").pop()), readFileSync(f), "text/markdown; charset=utf-8");
}
const daftar = [...situs.keys()].sort();
const jumlah = [...situs.values()].reduce((n, s) => n + s.baru.length, 0);
console.log(`Diterapkan: ${jumlah} naskah baru · ${foto.length} foto · ${daftar.length} situs · ${naik} berkas ke R2`);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `situs=${daftar.join(",")}\n`);
