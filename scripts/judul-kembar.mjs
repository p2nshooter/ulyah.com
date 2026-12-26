#!/usr/bin/env node
// Laporan judul kembar yang sudah terbit, per situs (pemilik, 26 Des 2026: „jgn sampe ada judul kembar“).
//   node scripts/judul-kembar.mjs [folder-situs=sites]
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { judulKembar } from "../sites/_engine/lib/judul.mjs";

const akar = process.argv[2] || "sites";
let total = 0;
for (const d of readdirSync(akar).sort()) {
  const dir = join(akar, d, "content", "articles");
  if (!existsSync(dir)) continue;
  const daftar = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".md")).sort()) {
    const m = readFileSync(join(dir, f), "utf8").match(/^title:\s*["']?(.+?)["']?\s*$/m);
    if (m) daftar.push({ f, judul: m[1] });
  }
  const sudah = [];
  for (const x of daftar) {
    const k = judulKembar(x.judul, sudah.map((y) => y.judul));
    if (k) { total += 1; console.log(`${d}\t${x.f}\t"${x.judul}"\t≈ "${k}"`); }
    sudah.push(x);
  }
}
console.log(`total judul kembar: ${total}`);
