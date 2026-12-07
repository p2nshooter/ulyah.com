// Opens every site in a real Chromium and reports what a visitor (and the
// AdSense crawler) actually gets: status, title, menu, article links, the
// AdSense account the page declares, ads.txt, sitemap size, and any Adsterra
// host still being loaded. Run from GitHub Actions, where the sites are
// reachable; prints one block per domain so the job log is the report.
//
//   node scripts/site-audit.mjs jai.lat lie.skin …
import { chromium } from "playwright";
import { existsSync, readFileSync } from "node:fs";

const ADSTERRA = /adsterra|highperformanceformat|effectivegatecpm|effectivecpmnetwork|profitableratecpm|toppersonalcpm/i;
const domains = process.argv.slice(2);

// What each domain must declare (docs/ADSENSE-CODES.md). A site missing its
// meta tag, loader or ads.txt line is reported as such at the end.
// Since 2026-10-04 every owner site is on ONE account ("jadi 1 akun saja"),
// except the sites the owner moved to their own accounts on 6 Oct (below).
// dawa.es is detached — no longer the owner's — and is not audited at all
// (docs/ADSENSE-BLUEPRINT.md §10). Every page must carry the loader + meta +
// ads.txt and NO manual unit: the sites run Auto ads (owner, 4 Oct 2026).
const ONE_ACCOUNT = "5693981744147503";
const EXPECTED = Object.fromEntries([
  "ulyah.com", "axto.io", "xaa.es", "1fr.fr", "axto.us", "axto.dev", "jai.lat", "lie.skin",
  "oldco.in", "profity.in", "dawo.es", "qkb.es", "byodd.de", "xko.es", "byoxy.de", "tilawa.de",
  "xad.es", "byoy.de", "qarf.de", "qulen.de", "qurm.de", "rubiy.de", "zavik.de", "zevok.de",
  "zolun.de", "zufiq.de", "zuvik.de",
].map((d) => [d, ONE_ACCOUNT]));
// Owner's own accounts per domain. 6 Oct 2026: byodd, qulen, zolun keep theirs.
// 10 Oct 2026 (owner): axto.dev, dawo.es, zevok.de, zufiq.de move back to the main
// account; axto.us and rubiy.de use ca-pub-2990015102981265; the new .lat/.es
// domains each have their own (docs/ADSENSE-CODES.md).
EXPECTED["byodd.de"] = "2228462932360966";
EXPECTED["qulen.de"] = "7516944260248026";
EXPECTED["zolun.de"] = "6016479123891586"; // 11 Oct 2026 (owner)
EXPECTED["axto.us"] = "2990015102981265";
EXPECTED["rubiy.de"] = "2990015102981265";
EXPECTED["jai.lat"] = "6019445914743449";
EXPECTED["dai.lat"] = "8469557036744946";
EXPECTED["pab.lat"] = "6146217038829045";
EXPECTED["rough.lat"] = "5944786950535069";
EXPECTED["rough.es"] = "6908951782430508";
// 11 Oct 2026 (owner): dawo.es moves to its own account.
EXPECTED["dawo.es"] = "7349356139063654";
// 11 Oct 2026 (owner): xad.es moves to its own account.
EXPECTED["xad.es"] = "5517446616694631";
// 12 Oct 2026 (owner): axto.dev moves to its own account.
EXPECTED["axto.dev"] = "2493615451319531";
// 12 Oct 2026 (owner): lie.skin moves to its own account.
EXPECTED["lie.skin"] = "4548005919629272";
// 13 Oct 2026 (owner, urgent): profity.in moves to ca-pub-5944786950535069.
EXPECTED["profity.in"] = "5944786950535069";
// 14 Oct 2026 (owner, urgent): five sites move to ca-pub-6908951782430508.
for (const d of ["axto.io", "xaa.es", "rough.es", "ulyah.com", "1fr.fr"]) EXPECTED[d] = "6908951782430508";
// 19 Oct 2026 (owner): new codes for sixteen domains, each with its own loader,
// ads.txt line and meta tag (docs/ADSENSE-CODES.md).
Object.assign(EXPECTED, {
  "zuvik.de": "4613976964728693",
  "zufiq.de": "9338499658056112",
  "tilawa.de": "6908951782430508",
  "zavik.de": "5254913739159445",
  "byoy.de": "1768325549147657",
  "qkb.es": "3121033501099075",
  "qarf.de": "4304267428455702",
  "xko.es": "4906992051458194",
  "zevok.de": "6560360898389273",
  "qurm.de": "8212039662308316",
  "pab.lat": "7250589269548267",
  "axto.dev": "6381187608934514",
  "oldco.in": "6293576511807510",
  "lie.skin": "2271696914011881",
  "saved.lat": "4548005919629272",
  "crone.skin": "9653574958783349",
});
// 20 Oct 2026 (owner): three more sites move to their own accounts.
Object.assign(EXPECTED, {
  "profity.in": "2493615451319531",
  "byoxy.de": "6146217038829045",
  "rough.es": "4504974645924459",
});
// 20 Oct 2026 (owner): tilawa.de and 1fr.fr move to their own accounts.
Object.assign(EXPECTED, {
  "tilawa.de": "7345352440829958",
  "1fr.fr": "5928074389292014",
});
// 26 Oct 2026 (owner): five domains on one account, and six new sites.
Object.assign(EXPECTED, {
  "ulyah.com": "8991272269211824",
  "1fr.fr": "8991272269211824",
  "tilawa.de": "8991272269211824",
  "axto.io": "8991272269211824",
  "xaa.es": "8991272269211824",
  "velnixo.de": "7345352440829958",
  "zoevian.de": "5928074389292014",
  "nexvilo.de": "6908951782430508",
  "odaily.xyz": "9221781326457936",
  "xdaily.xyz": "5693981744147503",
  "dawa.im": "8991272269211824",
});
// 31 Oct 2026 (owner): four ecosystem sites to their own accounts; rough.lat and saved.lat
// share one; xaa.es moves. (dai.lat, jai.lat and pab.lat were asked, then called off — unchanged.)
Object.assign(EXPECTED, {
  "ulyah.com": "5092800160376210",
  "dawa.im": "9354298681597606",
  "1fr.fr": "4548005919629272",
  "tilawa.de": "5944786950535069",
  "rough.lat": "9246828178432700",
  "saved.lat": "9246828178432700",
  "xaa.es": "6284085719914185",
});
// 2 Nov 2026 (owner): new site xscan.es (AI Content Analyzer, folder detektor-artikel/) on the dawa.im account.
Object.assign(EXPECTED, {
  "xscan.es": "9354298681597606",
});
// 22 Nov 2026 (owner): only three accounts remain (adsense-stack.json); older accounts must be gone from every site.
// 7 Nov 2026 (owner): sixteen accounts stacked on every listed site ("kode2 adsense ini di tumpuk aja di dusun yg rapih
// agar tidak saling bentrok dan tidak melanggar kebijakan adsense"). adsense-stack.json is the one list: the primary
// account (the only loader) replaces EXPECTED, and every account must have its meta tag in the server HTML and its line in
// ads.txt (docs/ADSENSE-BLUEPRINT.md §23).
// The workflow copies this script and the stack file into one folder; in the repository the file is one level up.
const STACK = JSON.parse(
  readFileSync(existsSync(new URL("./adsense-stack.json", import.meta.url)) ? new URL("./adsense-stack.json", import.meta.url) : new URL("../adsense-stack.json", import.meta.url), "utf8"),
);
for (const [d, client] of Object.entries(STACK.primary)) EXPECTED[d] = client.replace(/^ca-pub-/, "");
// 7 Dec 2026 (owner): „Sisa domain yg lain yg tidak di cantumkan kode adsense nya di bersihkan total“ — a domain in
// adsense-stack.json "none" must carry no loader, no google-adsense-account meta tag and no ads.txt publisher line.
const CLEARED = new Set(STACK.none || []);
for (const d of CLEARED) delete EXPECTED[d];
const accountsOf = (d) => (STACK.primary[d] ? [...new Set([STACK.primary[d], ...STACK.stack])].map((c) => c.replace(/^ca-pub-/, "")) : [EXPECTED[d]]);
const verdicts = [];

// Owner, 1 Nov 2026: "jgn ada satupun yg memblokir google dan SEO". Which crawlers a robots.txt shuts
// out of the whole site, read the way Google reads it: every group that names the same crawler is merged,
// and when "Allow: /" and "Disallow: /" tie, the least restrictive rule wins (Google's robots.txt
// specification). "*", any Google crawler or token (Googlebot, Mediapartners-Google, AdsBot-Google,
// Google-Extended, GoogleOther…) and Bingbot must never end up shut out. Cloudflare's managed robots.txt
// prepends "Disallow: /" groups for AI crawlers, so it counts too — unless the site's own groups re-open them.
const SEARCH_AGENT = /^\*$|google|bingbot/i;
function robotsBlocks(body) {
  const merged = new Map(); // crawler (lower case) → { name, disallowAll, allowAll }
  let agents = [];
  let inRules = false;
  for (const raw of String(body).split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const val = m[2].trim();
    if (key === "user-agent") {
      if (inRules) { agents = []; inRules = false; }
      agents.push(val);
      if (!merged.has(val.toLowerCase())) merged.set(val.toLowerCase(), { name: val, disallowAll: false, allowAll: false });
    } else if (key === "disallow" || key === "allow") {
      inRules = true;
      for (const a of agents) {
        const g = merged.get(a.toLowerCase());
        if (val === "/" && key === "disallow") g.disallowAll = true;
        if (val === "/" && key === "allow") g.allowAll = true;
      }
    }
  }
  return [...merged.values()].filter((g) => g.disallowAll && !g.allowAll && SEARCH_AGENT.test(g.name)).map((g) => g.name);
}

const browser = await chromium.launch();
// A domain whose zone is not on Cloudflare yet is audited on its workers.dev address until the domain itself answers
// (owner, 14 Nov 2026, yapida.sch.id: "blm sy input di CF"). The verdict says which host was read.
const ALIAS = { "yapida.sch.id": "yapida-sch-id.axto.workers.dev", "luaja.com": "luaja-com.axto.workers.dev" };
async function hostFor(domain) {
  if (!ALIAS[domain]) return domain;
  try {
    const r = await fetch(`https://${domain}/api/health`, { signal: AbortSignal.timeout(8000) });
    if (r.ok) return domain;
  } catch { /* not connected yet */ }
  return ALIAS[domain];
}

for (const domain of domains) {
  const host = await hostFor(domain);
  const out = host === domain ? { domain } : { domain, auditedHost: host };
  const ctx = await browser.newContext({ userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0 Safari/537.36" });
  const page = await ctx.newPage();
  const adsterraHits = new Set();
  page.on("request", (r) => { if (ADSTERRA.test(r.url())) adsterraHits.add(new URL(r.url()).host); });
  try {
    const res = await page.goto(`https://${host}/`, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(3500);
    out.status = res?.status();
    out.finalUrl = page.url();
    out.server = res?.headers()["server"];
    out.title = await page.title();
    out.lang = await page.evaluate(() => document.documentElement.lang);
    out.adsenseMeta = await page.evaluate(() => document.querySelector('meta[name="google-adsense-account"]')?.content ?? null);
    out.adsenseMetas = await page.evaluate(() => [...document.querySelectorAll('meta[name="google-adsense-account"]')].map((m) => m.content));
    out.adsenseLoader = await page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => s.includes("adsbygoogle")).map((s) => new URL(s).searchParams.get("client")));
    out.h1 = await page.evaluate(() => [...document.querySelectorAll("h1")].map((h) => h.textContent.trim().slice(0, 90)).slice(0, 2));
    out.menu = await page.evaluate(() => [...document.querySelectorAll("header a, nav a")].map((a) => a.textContent.trim().replace(/\s+/g, " ")).filter(Boolean).slice(0, 24));
    out.articleLinks = await page.evaluate(() => new Set([...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")).filter((h) => /\/(articles?|blog|insights|guides?|help|art[ií]culos?|bitacora)\//.test(h))).size);
    out.sampleArticles = await page.evaluate(() => [...document.querySelectorAll("a[href]")].filter((a) => /\/(articles?|blog|insights|guides?|help|art[ií]culos?|bitacora)\//.test(a.getAttribute("href"))).map((a) => a.textContent.trim().replace(/\s+/g, " ").slice(0, 80)).filter(Boolean).slice(0, 5));
    out.htmlAdsterra = ADSTERRA.test(await page.content());
  } catch (e) {
    out.error = String(e.message || e).split("\n")[0];
  }
  out.adsterraRequests = [...adsterraHits];
  // What the AdSense verification crawler reads: the HTML the server sends,
  // before any JavaScript runs. A loader added only in the browser (for
  // example next/script afterInteractive) passes the checks above but fails
  // verification, so the raw HTML is checked on its own.
  try {
    const r = await ctx.request.get(`https://${host}/`, { timeout: 20000 });
    const raw = await r.text();
    out.rawMeta = (raw.match(/<meta[^>]+name="google-adsense-account"[^>]*>/) || [null])[0];
    out.rawMetas = [...raw.matchAll(/<meta[^>]+name="google-adsense-account"[^>]*content="(ca-pub-\d+)"/g)].map((m) => m[1]);
    out.rawLoader = [...raw.matchAll(/<script[^>]+adsbygoogle\.js\?client=(ca-pub-\d+)/g)].map((m) => m[1]);
    // Manual units in the SERVER html. Auto ads inserts its own <ins> in the
    // browser after approval, so only the raw html can tell a hand-placed slot.
    out.manualUnits = (raw.match(/<ins\b[^>]*adsbygoogle|data-ad-slot=/g) || []).length;
  } catch (e) {
    out.rawMeta = `ERR ${String(e.message || e).split("\n")[0].slice(0, 80)}`;
  }
  for (const path of ["/ads.txt", "/robots.txt", "/sitemap.xml"]) {
    try {
      const r = await ctx.request.get(`https://${host}${path}`, { timeout: 20000 });
      const body = await r.text();
      if (path === "/ads.txt") out.adsTxtLines = body.split("\n").map((l) => l.trim());
      if (path === "/robots.txt" && r.status() === 200) out.robotsBlocks = robotsBlocks(body);
      if (path === "/sitemap.xml") out.sitemap = `${r.status()} · ${(body.match(/<loc>/g) || []).length} urls`;
      else out[path.slice(1)] = `${r.status()} · ${body.trim().split("\n").slice(0, 3).join(" | ").slice(0, 200)}`;
    } catch (e) {
      out[path.slice(1)] = `ERR ${String(e.message || e).split("\n")[0].slice(0, 120)}`;
    }
  }
  if (CLEARED.has(domain)) {
    const left = [
      ...new Set([...(out.rawMetas || []), ...(out.adsenseMetas || [])]).values(),
    ].map((c) => `meta ${c}`);
    for (const c of out.rawLoader || []) left.push(`loader ${c}`);
    for (const l of out.adsTxtLines || []) if (/^google\.com,\s*pub-\d+/i.test(l)) left.push(`ads.txt ${l.split(",")[1].trim()}`);
    out.verdict = out.error ? `UNREACHABLE (${out.error.slice(0, 60)})` : left.length ? `WRONG: AdSense must be cleared — still ${left.slice(0, 4).join(" · ")}${left.length > 4 ? "…" : ""}` : "OK cleared (no AdSense, owner 7 Dec 2026)";
    verdicts.push(`${domain.padEnd(12)} ${out.verdict}`);
  }
  const pub = EXPECTED[domain];
  if (pub) {
    const wrong = [];
    const all = accountsOf(domain);
    const metaMiss = all.filter((p) => !(out.adsenseMetas || []).includes(`ca-pub-${p}`));
    const rawMetaMiss = all.filter((p) => !(out.rawMetas || []).includes(`ca-pub-${p}`));
    const adsMiss = all.filter((p) => !(out.adsTxtLines || []).includes(`google.com, pub-${p}, DIRECT, f08c47fec0942fa0`));
    if (metaMiss.length) wrong.push(`meta missing ${metaMiss.length}/${all.length} (${metaMiss.slice(0, 3).join(",")}…)`);
    if (!(out.adsenseLoader || []).includes(`ca-pub-${pub}`)) wrong.push(`loader=${JSON.stringify(out.adsenseLoader)}`);
    // 27 Nov 2026 (owner: "bikinin cuplikanya manual"; adsense-stack.json "loaders": "all"): one AdSense code snippet per
    // account in the server HTML, the domain's primary first.
    const wantLoaders = STACK.primary[domain] && STACK.loaders === "all" ? all : [pub];
    const loaderMiss = wantLoaders.filter((p) => !(out.rawLoader || []).includes(`ca-pub-${p}`));
    if (loaderMiss.length) wrong.push(`code snippet missing ${loaderMiss.length}/${wantLoaders.length} (${loaderMiss.slice(0, 3).join(",")})`);
    if ((out.rawLoader || []).length > wantLoaders.length) wrong.push(`${out.rawLoader.length} code snippets — expected ${wantLoaders.length}`);
    if ((out.rawLoader || []).length && out.rawLoader[0] !== `ca-pub-${pub}`) wrong.push(`first code snippet ${out.rawLoader[0]} — the primary ca-pub-${pub} must come first`);
    if (adsMiss.length) wrong.push(`ads.txt missing ${adsMiss.length}/${all.length}`);
    // 22 Nov 2026 (owner): "hapus seluruh kode adsense tumpuk dan meta tag nya … sisakan 3 adsense saja" — any account
    // outside the list (an old stacked meta tag, ads.txt line or loader) means the site is not clean yet.
    if (STACK.primary[domain]) {
      const allowed = new Set(all.map((p) => `ca-pub-${p}`));
      const extraMeta = [...new Set([...(out.rawMetas || []), ...(out.adsenseMetas || [])])].filter((c) => !allowed.has(c));
      const extraAds = (out.adsTxtLines || []).filter((l) => /^google\.com,\s*pub-\d+/i.test(l) && !allowed.has(`ca-${l.split(",")[1].trim()}`));
      const extraLoader = (out.rawLoader || []).filter((c) => !allowed.has(c));
      if (extraMeta.length) wrong.push(`old meta tag(s) still present: ${extraMeta.slice(0, 3).join(",")}${extraMeta.length > 3 ? "…" : ""} (${extraMeta.length})`);
      if (extraAds.length) wrong.push(`old ads.txt line(s) still present (${extraAds.length})`);
      if (extraLoader.length) wrong.push(`old loader still present: ${extraLoader.join(",")}`);
    }
    if (rawMetaMiss.length) wrong.push(`meta missing from server HTML ${rawMetaMiss.length}/${all.length}`);
    if (!(out.rawLoader || []).includes(`ca-pub-${pub}`)) wrong.push("loader missing from server HTML");
    if ((out.adsterraRequests || []).length || out.htmlAdsterra) wrong.push("adsterra");
    if (out.manualUnits) wrong.push(`${out.manualUnits} manual ad unit(s) — Auto ads only`);
    if ((out.robotsBlocks || []).length) wrong.push(`robots.txt blocks ${out.robotsBlocks.join(", ")} from the whole site`);
    out.verdict = out.error ? `UNREACHABLE (${out.error.slice(0, 60)})` : wrong.length ? `WRONG: ${wrong.join(" · ")}` : (all.length > 1 ? `OK ca-pub-${pub} + ${all.length - 1} stacked (${(out.rawLoader || []).length} code snippets)` : `OK ca-pub-${pub} (one account, one code snippet)`);
    if (host !== domain) out.verdict += ` (read on ${host}; the zone is not on Cloudflare yet)`;
    verdicts.push(`${domain.padEnd(12)} ${out.verdict}`);
  }
  console.log(`\n===== ${domain}`);
  for (const [k, v] of Object.entries(out)) if (k !== "domain" && k !== "adsTxtLines") console.log(`${k.padEnd(16)} ${typeof v === "string" ? v : JSON.stringify(v)}`);
  await ctx.close();
}
await browser.close();
console.log("\n===== AdSense verdict (meta + loader in server HTML and in the browser + ads.txt + no manual unit + no Adsterra + robots.txt never shuts out Google, Bing or *)");
for (const v of verdicts) console.log(v);
