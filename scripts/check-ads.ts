/**
 * One ad network, the loader + meta + ads.txt only, and nothing between them
 * and the page.
 *
 * Three owner decisions are held here, and all are the kind that rot quietly.
 *
 * NO MANUAL UNITS — EXCEPT dawa.es. "Hapus aja dan bersihkan slot AdSense nya
 * di website manapun karena sy bikin otomatis (ingat kecuali dawa.es), cukup
 * cuplikan AdSense, ads.txt & tag meta" (4 Oct 2026), and for dawa.es on 12 Oct:
 * "Adslot manual jika itu milik adsense biarkan, dan biarkan otomatis". Auto
 * ads place the ads on every owner site once approved; dawa.es also keeps the
 * two units of its original account. Unit markup anywhere but AdSlot.tsx, a
 * gate that could switch units on for another tenant, or a unit on a page
 * AdSense keeps ads off (sign-in, account, kids, 404, admin) fails here.
 *
 * ONE NETWORK. Adsterra was removed from the ecosystem ("hapus iklan adsterra
 * di ekosistem ulyah.com, ganti dengan adsense aja"). Removing a network is not
 * only deleting a component: a reference put back anywhere — the component, a
 * flag named after it, a key in a payload — resurrects the markup, and that is
 * invisible in review.
 *
 * NO CONFIGURATION. "Langsung online aja AdSense dan apus settingan AdSense di
 * dawa.es dan ekosistem ulyah.com, pokoknya ketika ads di pasang langsung
 * online." The central config is gone: no D1 row, no KV mirror, no per-site
 * enabled/approved/autoAds, no admin tab, no fetch on page load. An ad slot in
 * the code IS a live ad.
 *
 * That last one is worth a check of its own because of how it failed before.
 * Every gate was a way for the ads to be silently off, and each one happened:
 * a wildcard CORS header made the config unreadable, so every site read
 * "switched off" for weeks; before that, an empty unit-id box meant enabled,
 * approved, all green, and nothing on the page. None of it errored. The only
 * durable fix is that there is nothing left to be off — so this asserts the
 * absence, which is the thing a future edit would undo.
 *
 *   npx tsx scripts/check-ads.ts
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = join(import.meta.dirname, "..");
let failed = 0;
function check(what: string, ok: boolean, detail = "") {
  if (!ok) failed++;
  console.log(`  ${ok ? "ok  " : "FAIL"}  ${what}`);
  if (!ok && detail) console.log(`        ${detail}`);
}
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");
/** Source with comments stripped: an explanation of a removal is not a use. */
const code = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

console.log("=== the account is one constant: loader, meta tag and ads.txt ===");
const adConfig = read("apps/web/src/lib/ad-config.ts");
const client = /ORIGINAL_ACCOUNT\s*=\s*"(ca-pub-\d{10,20})"/.exec(adConfig);
check("a real publisher id is exported", Boolean(client), adConfig.slice(0, 200));

const layout = read("apps/web/src/app/[locale]/layout.tsx");
check(
  "the code snippets are in the layout, one per account from AD_LOADERS (primary first), async + crossorigin",
  /AD_LOADERS\.map\(\(account\) =>/.test(layout) && /adsbygoogle\.js\?client=\$\{account\}/.test(layout) && /\basync\b/.test(layout) && /crossOrigin="anonymous"/.test(layout) &&
    /export const AD_LOADERS: readonly string\[\] = AD_ACCOUNTS;/.test(adConfig),
  "the layout must render AD_LOADERS.map(account => adsbygoogle.js?client=${account}) and AD_LOADERS must be AD_ACCOUNTS"
);
check(
  "a google-adsense-account meta tag per authorised account is in the layout (AD_ACCOUNTS)",
  /AD_ACCOUNTS\.map\(\(account\) => \(\s*<meta key=\{account\} name="google-adsense-account" content=\{account\} \/>/.test(layout)
);
check(
  "one loader element in the layout source, mapped over AD_LOADERS (27 Nov 2026: a code snippet per account)",
  (layout.match(/adsbygoogle\.js\?client=/g) || []).length === 1
);
check(
  "the layout hard-codes no publisher id",
  !/ca-pub-\d/.test(code(layout)),
  "the layout still hard-codes a publisher id — it must import AD_CLIENT_ID"
);

console.log("\n=== each site declares the account the owner gave it ===");
// docs/ADSENSE-BLUEPRINT.md §2. Since 2026-10-04 every owner site is on the one
// account ca-pub-5693981744147503 ("jadi 1 akun saja"), except xad.es, which the
// owner moved to its own account on 2026-10-11. dawa.es is detached and not the
// owner's any more: it keeps its original account, untouched (§10).
const EXPECTED: Record<string, string> = {
  // 7 Dec 2026 (owner): one account per listed domain, no stack (adsense-stack.json).
  // 23 Dec 2026 (owner): ulyah.com, tilawa.de and dawa.im join 1fr.fr and xad.es; other codes removed.
  ulyah: "ca-pub-6560360898389273",
  "1fr": "ca-pub-6560360898389273",
  tilawa: "ca-pub-6560360898389273",
  xad: "ca-pub-6560360898389273",
  // dawa.im, the owner's Spanish member: Auto ads only.
  dawaim: "ca-pub-6560360898389273",
};
for (const [tenant, pub] of Object.entries(EXPECTED)) {
  const key = tenant === "1fr" ? '"1fr"' : tenant;
  check(`${tenant} declares ${pub}`, new RegExp(`${key}:\\s*"${pub}"`).test(adConfig));
}
check("dawa stays on its own original account", /dawa:\s*ORIGINAL_ACCOUNT/.test(adConfig));

console.log("\n=== the stacked accounts (owner, 7–8 Nov 2026) are the same everywhere ===");
// adsense-stack.json at the root is the one list; apps/web and detektor-artikel (xscan.es) carry copies.
const stackFile = JSON.parse(read("adsense-stack.json")) as { stack: string[]; primary: Record<string, string>; keep: string[]; none?: string[] };
const listIn = (src: string, name: string) => {
  const m = new RegExp(`${name}(?::[^=]*)?\\s*=\\s*\\[([\\s\\S]*?)\\]`).exec(src);
  return m ? [...m[1].matchAll(/ca-pub-\d{16}/g)].map((x) => x[0]) : [];
};
check(
  "apps/web STACK equals adsense-stack.json, same order",
  JSON.stringify(listIn(adConfig, "export const STACK")) === JSON.stringify(stackFile.stack),
  JSON.stringify(listIn(adConfig, "export const STACK"))
);
const DOMAIN_OF: Record<string, string> = { ulyah: "ulyah.com", "1fr": "1fr.fr", tilawa: "tilawa.de", xad: "xad.es", dawaim: "dawa.im" };
for (const [tenant, domain] of Object.entries(DOMAIN_OF)) {
  check(`${domain}: apps/web primary is the stack's primary`, stackFile.primary[domain] === EXPECTED[tenant], `${EXPECTED[tenant]} ≠ ${stackFile.primary[domain]}`);
}
const ui = read("detektor-artikel/src/pages/ui.ts");
check(
  "xscan.es (detektor-artikel) STACK equals adsense-stack.json, same order",
  JSON.stringify(listIn(ui, "export const ADSENSE_STACK")) === JSON.stringify(stackFile.stack),
  JSON.stringify(listIn(ui, "export const ADSENSE_STACK"))
);
const brandTs = read("detektor-artikel/src/brand.ts");
check("xscan.es / ascan.es take their AdSense primary from the brand layer", ui.includes("ADSENSE_PUB = B.adsensePub"));
for (const [brand, domain] of [["xscan", "xscan.es"], ["ascan", "ascan.es"]] as const) {
  const block = brandTs.slice(brandTs.indexOf(`  ${brand}: {`), brandTs.indexOf("},", brandTs.indexOf(`  ${brand}: {`) + 1) + 400);
  const want = stackFile.primary[domain] ? stackFile.primary[domain].replace(/^ca-pub-/, "") : "";
  check(`${domain} AdSense in src/brand.ts follows adsense-stack.json (${want || "cleared"})`, block.includes(`adsensePub: '${want}'`), block.slice(0, 200));
}
for (const d of stackFile.keep) {
  check(`${d} (keeps its existing code) has a primary outside or inside the stack`, Boolean(stackFile.primary[d]));
}
for (const [d, p] of Object.entries(stackFile.primary)) {
  if (!stackFile.keep.includes(d) && stackFile.stack.length) check(`${d}: primary is one of the stacked accounts`, stackFile.stack.includes(p), p);
  check(`${d}: listed with one real account`, /^ca-pub-\d{16}$/.test(p), p);
}
check(
  "ads.txt is built per site from the same constant (AD_ACCOUNTS, one line per account)",
  !existsSync(join(ROOT, "apps/web/public/ads.txt")) &&
    /AD_ACCOUNTS/.test(read("apps/web/src/app/ads.txt/route.ts")),
  "a static public/ads.txt is shared by every tenant build and would name one account on every site"
);

console.log("\n=== manual units: dawa.es only, and only where AdSense allows them ===");
const UNIT = [/<ins\b[^>]*adsbygoogle/, /data-ad-slot/, /adsbygoogle\s*\|\|\s*\[\]\)\.push|adsbygoogle\.push|adsbygoogle\s*\?\?=\s*\[\]\)\.push/, /data-ad-client/];
function walkAll(dir: string, exts: RegExp, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "dist" || name.startsWith(".")) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walkAll(p, exts, out);
    else if (exts.test(p)) out.push(p);
  }
  return out;
}
/** The one file allowed to carry unit markup. */
const UNIT_FILE = "apps/web/src/components/AdSlot.tsx";
const unitFiles: string[] = [];
for (const root of ["apps/web/src", "apps/web/public", "sites/_engine", ...readdirSync(join(ROOT, "sites")).filter((d) => !d.startsWith("_") && statSync(join(ROOT, "sites", d)).isDirectory()).map((d) => `sites/${d}`)]) {
  for (const f of walkAll(join(ROOT, root), /\.(ts|tsx|js|mjs|html|md)$/)) {
    // The generated UI strings, and the engine check that holds this same rule.
    if (f.endsWith("ui-i18n.gen.ts") || f.endsWith("sites/_engine/check.mjs")) continue;
    const rel = f.slice(ROOT.length + 1);
    if (rel === UNIT_FILE) continue;
    if (UNIT.some((re) => re.test(code(readFileSync(f, "utf8"))))) unitFiles.push(rel);
  }
}
check("no unit markup outside AdSlot.tsx (owner sites and static sites carry none)", unitFiles.length === 0, unitFiles.join(", "));
for (const kept of [UNIT_FILE, "apps/web/src/components/PageAds.tsx", "apps/web/src/lib/ad-pages.ts"]) {
  check(`${kept.split("/").pop()} exists (dawa.es keeps its units)`, existsSync(join(ROOT, kept)));
}
for (const gone of ["apps/web/src/lib/ad-stats.ts", "apps/web/src/components/admin/AdStatsPanel.tsx"]) {
  check(`${gone.split("/").pop()} stays gone (no click/impression tally)`, !existsSync(join(ROOT, gone)));
}
check(
  "the gate is the dawa tenant AND its original account",
  /export const SHOWS_AD_UNITS\s*=\s*TENANT\.id === "dawa" && AD_CLIENT_ID === ORIGINAL_ACCOUNT;/.test(adConfig),
  "SHOWS_AD_UNITS must be exactly: TENANT.id === \"dawa\" && AD_CLIENT_ID === ORIGINAL_ACCOUNT"
);
check(
  "the units are the original account's two, unchanged",
  /banner:\s*"4702981509"/.test(adConfig) &&
    /flex:\s*"1209764526"/.test(adConfig) &&
    /ORIGINAL_ACCOUNT\s*=\s*"ca-pub-6371903555702163"/.test(adConfig)
);
const adSlot = read(UNIT_FILE);
const pageAds = read("apps/web/src/components/PageAds.tsx");
for (const [name, src] of [["AdSlot", adSlot], ["PageAds", pageAds]] as const) {
  check(`${name} renders nothing unless SHOWS_AD_UNITS`, /SHOWS_AD_UNITS/.test(code(src)));
  check(`${name} obeys the no-ads page list and the 404 marker`, /manualAdsAllowedOn\(/.test(code(src)) && /pageRefusesAds\(/.test(code(src)));
  check(`${name} sends no tally`, !/ad-stats|noteShown|noteFilled|flushAdStats|sendBeacon/.test(code(src)));
}
check("every unit is captioned \"Publicidad\" on dawa.es", /es:\s*\{\s*label:\s*"Publicidad"\s*\}/.test(adSlot));
const adPages = read("apps/web/src/lib/ad-pages.ts");
for (const r of ["/admin", "/masuk", "/daftar", "/akun", "/donasi", "/kids", "/anak"]) {
  check(`no manual unit on ${r} (localized per site)`, adPages.includes(`"${r}"`));
}
check("404 pages refuse units", /data-no-ads/.test(read("apps/web/src/app/[locale]/not-found.tsx")));
const MOUNTS = ["apps/web/src/app/[locale]/layout.tsx", "apps/web/src/app/[locale]/kisah/page.tsx", "apps/web/src/components/PesantrenKitabReader.tsx", "apps/web/src/components/PageAds.tsx"];
const importers = walkAll(join(ROOT, "apps/web/src"), /\.(ts|tsx)$/)
  .map((f) => f.slice(ROOT.length + 1))
  .filter((f) => /from "@\/components\/(AdSlot|PageAds)"/.test(readFileSync(join(ROOT, f), "utf8")));
check(
  "units are mounted only where dawa.es had them",
  importers.every((f) => MOUNTS.includes(f)),
  importers.filter((f) => !MOUNTS.includes(f)).join(", ")
);

// TENANT is read at import, so each tenant is a fresh process — the same way
// the build sees it. Owner sites must evaluate to false, dawa to true.
for (const tenant of ["ulyah", "1fr", "tilawa", "xad", "dawaim", "dawa"]) {
  let out = "";
  try {
    out = execFileSync(
      "npx",
      ["tsx", "-e", 'import("./apps/web/src/lib/ad-config.ts").then((m) => console.log(String(m.SHOWS_AD_UNITS)))'],
      { cwd: ROOT, env: { ...process.env, NEXT_PUBLIC_TENANT: tenant }, encoding: "utf8" }
    ).trim();
  } catch (e) {
    out = `error: ${String(e).slice(0, 120)}`;
  }
  const want = tenant === "dawa" ? "true" : "false";
  check(`${tenant} build: manual units ${want === "true" ? "on" : "off"}`, out.endsWith(want), `SHOWS_AD_UNITS evaluated to ${out}`);
}

console.log("\n=== nothing gates a placement ===");
// The words that would bring the switches back. Checked on code, not comments,
// so the files can still explain what was removed.
check(
  "nothing fetches an ad config any more",
  !/fetch\(.*ad-config/.test(code(adConfig)) && !/fetchAdView/.test(code(adConfig)),
  "lib/ad-config.ts is a constants module now — no request, no cache, no fallback"
);
check(
  "the admin has no AdSense tab",
  !existsSync(join(ROOT, "apps/web/src/components/admin/AdsenseTab.tsx")) &&
    !/AdsenseTab/.test(read("apps/web/src/app/[locale]/admin/page.tsx"))
);
check(
  "the worker has no ad config module",
  !existsSync(join(ROOT, "apps/worker-api/src/lib/ad-config.ts"))
);
for (const [file, what] of [
  ["apps/worker-api/src/routes/content.ts", "the public ad-config endpoint"],
  ["apps/worker-api/src/routes/admin.ts", "the admin ad-config endpoints"],
  ["apps/worker-api/src/index.ts", "the one-time dawa activation"],
] as const) {
  check(`${what} is gone`, !/ad-config|adsense-config|activateDawaAdsense/.test(code(read(file))));
}

console.log("\n=== nothing references the removed network ===");
const WIRING = [/\bNetworkAd\b/, /\badsterra\s*[:?]/i, /\.adsterra\b/i, /["'`]adsterra["'`]/i];
function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(p)) out.push(p);
  }
  return out;
}
const offenders: string[] = [];
for (const root of ["apps/web/src", "apps/worker-api/src"]) {
  for (const f of walk(join(ROOT, root))) {
    if (WIRING.some((re) => re.test(code(readFileSync(f, "utf8"))))) offenders.push(f.slice(f.indexOf("apps/")));
  }
}
check("no live code mentions the old network or its component", offenders.length === 0, offenders.join(", "));
check(
  "the sandboxed ad frame is gone with it",
  !existsSync(join(ROOT, "apps/web/public/ads/frame.html")),
  "public/ads/frame.html only ever served the old network"
);
check(
  "the old network's unit tester page is gone too",
  !existsSync(join(ROOT, "apps/web/public/ads/check.html")),
  "public/ads/check.html rendered Adsterra units by key on every site"
);

console.log(failed === 0 ? "\nALL OK" : `\n${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
