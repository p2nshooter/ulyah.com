// Writes docs/ADSENSE-SEMUA-DOMAIN.txt from adsense-stack.json — the file the owner reads: per domain the one code
// snippet, the one meta tag and the one ads.txt line, and the list of domains whose AdSense is cleared.
//
// Owner, 7 Dec 2026 (file "Baca ini untuk adsense"): „cukup 1 kode adsense aja di setiap domain yg tercantum … Sisa
// domain yg lain yg tidak di cantumkan kode adsense nya di bersihkan total untuk nunggu di berikan kode baru“.
//
//   node scripts/adsense-summary.mjs
import { readFileSync, writeFileSync } from "node:fs";

const S = JSON.parse(readFileSync(new URL("../adsense-stack.json", import.meta.url), "utf8"));
const REPO = {
  "jenius.es": "ulyah.com · jenius/src/lib/adsense.ts",
  "dawa.im": "ulyah.com · apps/web (tenant dawaim) · src/lib/ad-config.ts",
  "1fr.fr": "ulyah.com · apps/web (tenant 1fr) · src/lib/ad-config.ts",
  "xad.es": "ulyah.com · apps/web (tenant xad) · src/lib/ad-config.ts + repo xad",
  "tilawa.de": "ulyah.com · apps/web (tenant tilawa) · src/lib/ad-config.ts",
  "yapida.sch.id": "alhuda · adsense-stack.json (salinan)",
  "ulyah.com": "ulyah.com · apps/web (tenant ulyah) · src/lib/ad-config.ts",
  "xaa.es": "xaa · src/lib/site.ts + public/ads.txt",
  "axto.io": "axto · ops/statis/adsense.mjs",
  "xdaily.xyz": "ulyah.com · sites/xdaily.xyz (site.json + ADSENSE.txt)",
  "odaily.xyz": "ulyah.com · sites/odaily.xyz (site.json + ADSENSE.txt)",
};
const pub = (c) => c.replace(/^ca-/, "");
const rule = "=".repeat(69);
const L = [rule, ` KODE ADSENSE SEMUA DOMAIN — data per ${S.since}`, rule, ""];
L.push(" Perintah pemilik, 7 Des 2026: „Tolong Gunakan Code ini aja … cukup 1 kode adsense aja di setiap");
L.push(" domain yg tercantum … Sisa domain yg lain yg tidak di cantumkan kode adsense nya di bersihkan total");
L.push(" untuk nunggu di berikan kode baru“.");
L.push("", ` Domain beriklan : ${Object.keys(S.primary).length} (satu akun, satu cuplikan, satu tag meta, satu baris ads.txt)`);
L.push(` Domain bersih   : ${(S.none || []).length} (tanpa cuplikan, tanpa tag meta, tanpa ads.txt)`, "");
L.push("-".repeat(69), " A. DOMAIN BERIKLAN — dikelompokkan per akun", "-".repeat(69), "");
const byAccount = {};
for (const [d, c] of Object.entries(S.primary)) (byAccount[c] ||= []).push(d);
for (const [c, ds] of Object.entries(byAccount)) {
  L.push(`[${ds.join(", ")}]`);
  L.push("");
  L.push(" Ads.txt :");
  L.push(` google.com, ${pub(c)}, DIRECT, f08c47fec0942fa0`, "");
  L.push(" Cuplikan adsense :");
  L.push(` <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${c}"`);
  L.push("      crossorigin=\"anonymous\"></script>", "");
  L.push(" Tag meta :");
  L.push(` <meta name="google-adsense-account" content="${c}">`, "");
  for (const d of ds) L.push(`   ${d.padEnd(15)} ← ${REPO[d] || "ulyah.com"}`);
  L.push("");
}
L.push("-".repeat(69), " B. DOMAIN YANG ADSENSE-NYA DIBERSIHKAN (menunggu kode baru dari pemilik)", "-".repeat(69), "");
for (const d of S.none || []) L.push(`   ${d}`);
L.push("", " Diperiksa: sites/_engine/check.mjs (situs di sites/), scripts/check-ads.ts, scripts/site-audit.mjs (live).", "");
writeFileSync(new URL("../docs/ADSENSE-SEMUA-DOMAIN.txt", import.meta.url), L.join("\n"));
console.log(L.join("\n"));
