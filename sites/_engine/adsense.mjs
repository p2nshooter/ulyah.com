// The AdSense accounts a site declares (owner, 7 Nov 2026: "kode2 adsense ini di tumpuk aja di dusun yg rapih agar
// tidak saling bentrok dan tidak melanggar kebijakan adsense"). The list lives in one file at the root of the
// repository, adsense-stack.json, shared with apps/web, detektor-artikel and scripts/site-audit.mjs
// (docs/ADSENSE-BLUEPRINT.md §23).
//
//   primary  — the domain's main account: its loader comes first on the page, so Auto ads run on it.
//   accounts — every account the site authorises: the primary first, then the stack. Each gets its own
//              google-adsense-account meta tag and its own ads.txt line, so each account can verify the site.
//   loaders  — the AdSense code snippets in <head>. Since 27 Nov 2026 (owner: "check box nya bergeser ke cuplikan adsense
//              … bikinin cuplikanya manual", adsense-stack.json "loaders": "all") one per account, primary first, so every
//              account can also verify the site by the code-snippet method.
//
// A domain the stack does not list carries no AdSense at all (owner, 7 Dec 2026).
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const STACK_FILE = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "adsense-stack.json");
const CERT = "f08c47fec0942fa0"; // Google's certification authority id, the same for every AdSense publisher

let cache = null;
export function stack() {
  if (!cache) cache = JSON.parse(readFileSync(STACK_FILE, "utf8"));
  return cache;
}

/**
 * { primary, accounts, loaders } for a domain, or null when it carries no AdSense at all.
 *
 * Owner, 7 Dec 2026: „cukup 1 kode adsense aja di setiap domain yg tercantum … Sisa domain yg lain … di bersihkan total
 * untuk nunggu di berikan kode baru“. Only a domain listed in adsense-stack.json "primary" gets AdSense — one account,
 * one loader, one meta tag, one ads.txt line. A domain in "none" (or not listed) gets nothing, whatever its site.json
 * says: no loader, no meta tag, no ads.txt.
 */
export function adsenseFor(domain, _siteAdsense = "") {
  const s = stack();
  const primary = s.primary[domain];
  if (!primary || (s.none || []).includes(domain)) return null;
  const accounts = [...new Set([primary, ...s.stack])];
  return { primary, accounts, loaders: s.loaders === "all" ? accounts : [primary], stacked: s.stack.length > 0 };
}

/** True when adsense-stack.json says this domain must carry no AdSense code at all. */
export const adsenseCleared = (domain) => !stack().primary[domain];

export const pubOf = (client) => client.replace(/^ca-/, "");
export const adsTxtLine = (client) => `google.com, ${pubOf(client)}, DIRECT, ${CERT}`;
export const adsTxt = (accounts) => `${accounts.map(adsTxtLine).join("\n")}\n`;
export const metaTag = (client) => `<meta name="google-adsense-account" content="${client}">`;
export const loaderTag = (client) =>
  `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}" crossorigin="anonymous"></script>`;

/** The text of sites/<domain>/ADSENSE.txt: the three snippets, as the owner pastes them into AdSense. */
export function snippetsText(domain, ad) {
  const lines = [
    `AdSense ${domain} — ${ad.accounts.length} akun (adsense-stack.json, docs/ADSENSE-BLUEPRINT.md §23)`,
    "",
    ad.loaders.length > 1
      ? `Cuplikan adsense (di <head> setiap halaman — ${ad.loaders.length} cuplikan, satu per akun, akun utama dulu; persis cuplikan pemilik 27 Nov 2026)`
      : "Cuplikan adsense (di <head> setiap halaman — satu loader, akun utama)",
    ...ad.loaders.flatMap((c) => [
      `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${c}"`,
      `     crossorigin="anonymous"></script>`,
      "",
    ]),
    `Cuplikan ads.txt (https://${domain}/ads.txt)`,
    ...ad.accounts.map(adsTxtLine),
    "",
    "Tag meta (di <head> setiap halaman — satu per akun)",
    ...ad.accounts.map(metaTag),
    "",
  ];
  return lines.join("\n");
}
