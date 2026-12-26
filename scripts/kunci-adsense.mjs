#!/usr/bin/env node
// Kunci AdSense (pemilik, 26 Des 2026: „kunci kode AdSense biar jgn pernah kelepas lg, biar ga kesentuh“).
// Membandingkan adsense-stack.json di dua versi git. Domain yang sudah punya akun (primary) tidak boleh hilang, pindah
// ke "none" atau berganti akun, kecuali perubahan itu menyebut domainnya dan kata "pemilik"/"owner" di pesan commit atau
// judul/isi PR (artinya: pemilik sendiri yang memintanya). Menambah domain baru selalu boleh.
//   node scripts/kunci-adsense.mjs <ref-lama> [ref-baru]   (teks pesan pengecualian: env PESAN)
import { execFileSync } from "node:child_process";

const [lama, baru = "HEAD"] = process.argv.slice(2);
const baca = (ref) => {
  try {
    return JSON.parse(execFileSync("git", ["show", `${ref}:adsense-stack.json`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
  } catch {
    return null;
  }
};
const a = baca(lama), b = baca(baru);
if (!a) { console.log("kunci-adsense: versi lama tidak terbaca, dilewati"); process.exit(0); }
if (!b) { console.error("::error::adsense-stack.json hilang atau rusak — kode AdSense semua situs akan terlepas"); process.exit(1); }

const pesan = (process.env.PESAN || execFileSync("git", ["log", "--format=%B", `${lama}..${baru}`], { encoding: "utf8" })).toLowerCase();
const izin = (d) => pesan.includes(d.toLowerCase()) && /pemilik|owner/.test(pesan);
const salah = [];
for (const [d, akun] of Object.entries(a.primary || {})) {
  const kini = (b.primary || {})[d];
  const masalah = !kini ? "akunnya dihapus" : (b.none || []).includes(d) ? "dipindah ke none" : kini !== akun ? `akun ${akun} → ${kini}` : "";
  if (masalah && !izin(d)) salah.push(`${d}: ${masalah}`);
}
if (salah.length) {
  for (const s of salah) console.error(`::error title=Kode AdSense terkunci::${s}`);
  console.error("Kode AdSense yang sudah terpasang hanya boleh dilepas atau diganti atas permintaan pemilik: sebut domainnya dan kata 'pemilik' di pesan commit atau PR.");
  process.exit(1);
}
console.log(`kunci-adsense: ${Object.keys(a.primary || {}).length} domain ber-AdSense tetap utuh`);
