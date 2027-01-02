#!/usr/bin/env node
// The gate every site passes before it is deployed: what an AdSense reviewer
// looks for, checked on the built files rather than promised in a README.
//
//   node sites/_engine/check.mjs dawo.es
//
// Fails (exit 1) when anything below is not true.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "./build.mjs";
import { auditSite } from "./seo.mjs";
import { adsenseFor, adsTxt, adsTxtLine, loaderTag, metaTag } from "./adsense.mjs";
import { leftovers } from "./lib/i18n.mjs";
import { diPortal } from "./portal.mjs";

const SITES = join(dirname(fileURLToPath(import.meta.url)), "..");
const MIN_ARTICLES = 40;
const MIN_WORDS = 1200; // every article
const MIN_AVG_WORDS = 1400; // the library as a whole
// The same text needs fewer, longer words in some languages. German runs
// roughly 10–15 % fewer words than English for the same content (and more
// characters), so a German library is held to the English bar scaled by 0.85:
// 1,020 words per article and 1,190 on average. Spanish and English keep the
// full bar.
const LANG_WORD_FACTOR = { de: 0.85 };
const BANNED = /adsterra|highperformanceformat|effectivecpmnetwork|effectivegatecpm|profitableratecpm|popads|propellerads|lorem ipsum/i;

/** Pages every site must have, by language. Each entry: any one of these slugs. */
const REQUIRED_PAGES = {
  es: [["sobre-nosotros"], ["contacto"], ["politica-de-privacidad"], ["politica-de-cookies"], ["aviso-legal"], ["terminos-y-condiciones"], ["descargo-de-responsabilidad"]],
  en: [["about"], ["contact"], ["privacy-policy", "privacy"], ["terms", "terms-of-use"], ["disclaimer"]],
  // Germany: Impressum (§ 5 DDG) and Datenschutzerklärung are mandatory.
  de: [["ueber-uns"], ["kontakt"], ["impressum"], ["datenschutz"], ["cookie-richtlinie"], ["nutzungsbedingungen"], ["haftungsausschluss"]],
  // Indonesia (.my.id): Tentang, Kontak, Kebijakan Privasi (UU PDP 27/2022), Kebijakan Cookie, Syarat & Ketentuan, Disclaimer.
  id: [["tentang-kami", "tentang"], ["kontak"], ["kebijakan-privasi"], ["kebijakan-cookie"], ["syarat-dan-ketentuan"], ["disclaimer"]],
};

export async function check(domain) {
  let failed = 0;
  const ok = (cond, what, detail = "") => {
    if (!cond) failed++;
    console.log(`  ${cond ? "ok  " : "FAIL"}  ${what}${!cond && detail ? `\n        ${detail}` : ""}`);
    return cond;
  };
  let manualSnippets = null;
  console.log(`\n=== ${domain} ===`);
  const { site, articles, categories, pages, out, scheduled, today, english } = await build(domain, { quiet: true });
  // A draft ("draft": true in site.json) goes online early so AdSense can find
  // its snippet, meta tag and ads.txt, while its articles are still being
  // written: the AdSense gates below stay strict, the content gates only report.
  const gate = site.draft
    ? (cond, what, detail = "") => {
        console.log(`  ${cond ? "ok  " : "todo"}  ${what}${!cond && detail ? `\n        ${detail}` : ""}`);
        return cond;
      }
    : ok;
  if (site.draft) console.log("  note  draft site: content gates are reported, not enforced; open to search from 12 full articles");

  // Content
  gate(articles.length >= MIN_ARTICLES, `at least ${MIN_ARTICLES} articles (${articles.length})`);
  const factor = LANG_WORD_FACTOR[site.lang] || 1;
  const minWords = Math.round(MIN_WORDS * factor);
  const minAvg = Math.round(MIN_AVG_WORDS * factor);
  const note = factor === 1 ? "" : ` [${site.lang}: English bar × ${factor}]`;
  const short = articles.filter((a) => a.words < minWords);
  gate(short.length === 0, `every article has ${minWords}+ words${note}`, short.map((a) => `${a.file}: ${a.words}`).join(", "));
  const avg = Math.round(articles.reduce((n, a) => n + a.words, 0) / Math.max(1, articles.length));
  gate(avg >= minAvg, `average length ${minAvg}+ words (${avg})${note}`);
  const norm = (t) => t.toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
  const titles = new Map();
  for (const a of articles) {
    const k = norm(a.title);
    titles.set(k, [...(titles.get(k) || []), a.file]);
  }
  const dup = [...titles.values()].filter((v) => v.length > 1);
  gate(dup.length === 0, "no two articles share a title", dup.map((d) => d.join(" = ")).join("; "));
  const badDesc = articles.filter((a) => a.description.length < 70 || a.description.length > 200);
  gate(badDesc.length === 0, "every description is 70–200 characters", badDesc.map((a) => `${a.file}: ${a.description.length}`).join(", "));
  // Honest dates (owner, 2 Nov 2026, docs/ADSENSE-BLUEPRINT.md §22): an article shows the day it really went online,
  // never a day before the site itself existed, and an update is never older than the article.
  if (ok(/^\d{4}-\d{2}-\d{2}$/.test(site.since || ""), `site.json "since" holds the day the site went online (${site.since || "missing"})`)) {
    const early = articles.filter((a) => a.date < site.since);
    ok(early.length === 0, `no article is dated before the site went online (${site.since})`, early.map((a) => `${a.file}: ${a.date}`).slice(0, 8).join(", "));
  }
  const badUpdate = articles.filter((a) => a.updated < a.date);
  ok(badUpdate.length === 0, "no article's update is older than the article", badUpdate.map((a) => `${a.file}: ${a.updated} < ${a.date}`).slice(0, 8).join(", "));
  if (scheduled.length) console.log(`  note  ${scheduled.length} article(s) scheduled after ${today}: ${scheduled.map((x) => `${x.date} ${x.file}`).sort().slice(0, 6).join(", ")}`);
  // Sources: required once a site has been given them all (site.json "sources": "required").
  if (site.sources === "required") {
    // sources (the article rests on them) or further reading (engine articles, honestly labelled)
    const unsourced = articles.filter((a) => a.sources.length + a.bacaan.length < 2);
    ok(unsourced.length === 0, "every article names 2+ sources or further-reading links", unsourced.map((a) => `${a.file}: ${a.sources.length + a.bacaan.length}`).slice(0, 8).join(", "));
  }
  const thinCats = categories.filter((c) => c.articles.length < 3);
  gate(thinCats.length === 0, "every category has 3+ articles", thinCats.map((c) => `${c.slug}: ${c.articles.length}`).join(", "));

  // Required pages
  const have = new Set(pages.map((p) => p.slug));
  for (const alts of REQUIRED_PAGES[site.lang] || REQUIRED_PAGES.en) {
    gate(alts.some((s) => have.has(s)), `page /${alts[0]}/ exists`);
  }
  const thinPages = pages.filter((p) => p.words < 150);
  gate(thinPages.length === 0, "no thin legal/about page (150+ words each)", thinPages.map((p) => `${p.slug}: ${p.words}`).join(", "));

  // Ecosystem page (owner, 18 Oct 2026): every site promotes axto.io and
  // xaa.es on its own page, in its own words — never a copy of another site's.
  if (site.promo) {
    const promoPage = pages.find((p) => p.slug === site.promo.slug);
    const src = readFileSync(join(SITES, domain, "content", "pages", `${site.promo.slug}.md`), "utf8");
    ok(Boolean(promoPage) && promoPage.words >= 300, `ecosystem page /${site.promo.slug}/ has 300+ words (${promoPage?.words ?? 0})`);
    // Compare parsed hostnames, not a substring: "https://axto.io.evil.example"
    // must not count as a link to axto.io.
    const hosts = new Set([...src.matchAll(/\]\((https:\/\/[^)\s]+)\)/g)].map((m) => {
      try {
        return new URL(m[1]).hostname;
      } catch {
        return "";
      }
    }));
    // Owner, 22 Dec 2026: „situs axto ini induknya bukan axto.io ya tapi axto.my.id“ — either address of the museum counts.
    ok((hosts.has("axto.io") || hosts.has("axto.my.id")) && hosts.has("xaa.es"), "ecosystem page links axto.my.id (or axto.io) and xaa.es");
    ok(site.promo.label.startsWith("✦"), `ecosystem menu label starts with ✦ ("${site.promo.label}")`);
    const shingles = (t) => {
      const w = t.toLowerCase().replace(/^---[\s\S]*?---/, "").replace(/https?:\/\/\S+/g, "").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
      const out = new Set();
      for (let i = 0; i + 6 <= w.length; i++) out.add(w.slice(i, i + 6).join(" "));
      return out;
    };
    const mine = shingles(src);
    const copies = [];
    for (const other of readdirSync(SITES)) {
      if (other === domain || other.startsWith("_") || !existsSync(join(SITES, other, "site.json"))) continue;
      const o = JSON.parse(readFileSync(join(SITES, other, "site.json"), "utf8"));
      const f = o.promo && join(SITES, other, "content", "pages", `${o.promo.slug}.md`);
      if (!f || !existsSync(f)) continue;
      const theirs = shingles(readFileSync(f, "utf8"));
      const shared = [...mine].filter((x) => theirs.has(x)).length;
      if (shared / Math.max(1, Math.min(mine.size, theirs.size)) > 0.1) copies.push(`${other} (${shared} shared 6-word runs)`);
    }
    ok(copies.length === 0, "ecosystem page is worded differently from every other site's", copies.join(", "));
  }

  // AdSense — a site prepared before its account exists has none yet. Since 7 Nov 2026 a site may authorise several
  // accounts (adsense-stack.json, docs/ADSENSE-BLUEPRINT.md §23): one meta tag and one ads.txt line per account, and
  // exactly one loader, the primary account in site.json.
  const ad = adsenseFor(domain, site.adsense || "");
  if (site.adsense) {
    ok(/^ca-pub-\d{16}$/.test(site.adsense), `AdSense account looks real (${site.adsense})`);
    ok(ad.accounts.every((a) => /^ca-pub-\d{16}$/.test(a)), `every stacked account looks real (${ad.accounts.length})`);
    ok(ad.primary === site.adsense, "site.json \"adsense\" is the primary account of adsense-stack.json", `${site.adsense} ≠ ${ad.primary}`);
    ok(readFileSync(join(out, "ads.txt"), "utf8") === adsTxt(ad.accounts), `ads.txt authorises exactly the ${ad.accounts.length} account(s), one line each`);
    // The three snippets, kept in sites/<domain>/ADSENSE.txt for the owner to paste into AdSense. The build must
    // match them word for word.
    const manualFile = join(SITES, domain, "ADSENSE.txt");
    if (ok(existsSync(manualFile), "ADSENSE.txt holds the three snippets")) {
      const manual = readFileSync(manualFile, "utf8");
      const loaders = [...manual.matchAll(/<script async src="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=[^"]+"\s+crossorigin="anonymous"><\/script>/g)].map((m) => m[0].replace(/\s+/g, " "));
      manualSnippets = {
        metas: [...manual.matchAll(/<meta name="google-adsense-account" content="[^"]+">/g)].map((m) => m[0]),
        loaders,
        adsTxt: [...manual.matchAll(/^google\.com, pub-\d{16}, DIRECT, f08c47fec0942fa0$/gm)].map((m) => m[0]),
      };
      ok(
        JSON.stringify(manualSnippets.metas) === JSON.stringify(ad.accounts.map(metaTag)) &&
          JSON.stringify(manualSnippets.loaders) === JSON.stringify(ad.loaders.map(loaderTag)) &&
          JSON.stringify(manualSnippets.adsTxt) === JSON.stringify(ad.accounts.map(adsTxtLine)),
        `ADSENSE.txt (${ad.loaders.length} code snippet(s), a meta tag and an ads.txt line per account) matches adsense-stack.json`,
        JSON.stringify(manualSnippets),
      );
    }
  } else {
    // Owner, 7 Dec 2026: a domain adsense-stack.json does not list is „di bersihkan total untuk nunggu di berikan kode
    // baru“ — no ads.txt, and (checked per page below) no loader and no google-adsense-account meta tag.
    ok(!ad, "adsense-stack.json lists no account for this domain, so it carries none", JSON.stringify(ad));
    ok(!existsSync(join(out, "ads.txt")), "no ads.txt (AdSense cleared until the owner gives a new code)");
  }

  // Every built HTML file
  const html = [];
  const walk = (d) => {
    for (const ent of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, ent.name);
      if (ent.isDirectory()) walk(p);
      else if (ent.name.endsWith(".html") && !diPortal(p.slice(out.length))) html.push(p); // the account pages: see "The portal" below
    }
  };
  walk(out);
  const missingTag = [];
  const banned = [];
  const manualUnits = [];
  const brokenLinks = new Set();
  const langWrong = [];
  for (const file of html) {
    const s = readFileSync(file, "utf8");
    const rel = file.slice(out.length);
    if (site.adsense && (!ad.accounts.every((a) => s.includes(metaTag(a))) || !ad.loaders.every((a) => s.includes(loaderTag(a))))) missingTag.push(rel);
    // The code snippets of adsense-stack.json and nothing else (27 Nov 2026: one per account, the primary first).
    else if (site.adsense && ((s.match(/adsbygoogle\.js\?client=/g) || []).length !== ad.loaders.length || s.indexOf(loaderTag(ad.primary)) !== s.indexOf('<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'))) missingTag.push(`${rel} (loaders: ${(s.match(/adsbygoogle\.js\?client=/g) || []).length}, expected ${ad.loaders.length}, primary first)`);
    if (!site.adsense && /adsbygoogle|google-adsense-account/.test(s)) missingTag.push(`${rel} (AdSense must be gone)`);
    if (BANNED.test(s)) banned.push(rel);
    // Auto ads only (owner, 4 Oct 2026: "cukup cuplikan AdSense, ads.txt & tag
    // meta"): a page carries the loader and the meta tag, never a manual unit.
    if (/<ins\b[^>]*adsbygoogle|data-ad-slot|adsbygoogle\.push|\(adsbygoogle\s*=/.test(s)) manualUnits.push(rel);
    const pageLang = english && rel.startsWith("/en/") ? "en" : site.lang;
    if (!new RegExp(`<html[^>]*lang="${pageLang}`).test(s)) langWrong.push(rel);
    // a link without an address, like href="url" left over from a translation (1 Jan 2027, rough.lat)
    for (const m of s.matchAll(/<a\b[^>]*?\shref="(?!\/|#|[a-z][a-z0-9+.-]*:)([^"]*)"/gi)) brokenLinks.add(`"${m[1]}" (in ${rel})`);
    for (const m of s.matchAll(/href="(\/[^"#?]*)/g)) {
      const target = m[1];
      if (target.startsWith("/assets/")) continue;
      const exists = target.endsWith("/")
        ? existsSync(join(out, target, "index.html"))
        : existsSync(join(out, target));
      if (!exists) brokenLinks.add(`${target} (in ${rel})`);
    }
  }
  if (!site.adsense) ok(missingTag.length === 0, `none of the ${html.length} pages carries an AdSense loader or meta tag`, missingTag.slice(0, 5).join(", "));
  if (site.adsense) ok(missingTag.length === 0, `all ${html.length} pages carry every AdSense meta tag and one code snippet per account (primary first)`, missingTag.slice(0, 5).join(", "));
  ok(banned.length === 0, "no other ad network and no placeholder text anywhere", banned.slice(0, 5).join(", "));
  ok(manualUnits.length === 0, "no manual ad unit anywhere — AdSense loader + meta + ads.txt only (Auto ads)", manualUnits.slice(0, 5).join(", "));
  ok(langWrong.length === 0, `every page declares its language (lang="${site.lang}"${english ? ', /en/ lang="en"' : ""})`, langWrong.slice(0, 5).join(", "));
  gate(brokenLinks.size === 0, "no internal link points at a missing page", [...brokenLinks].slice(0, 8).join(", "));

  // The owner's on/off switch (owner, 2 Jan 2027: „klo di matikan berarti … tampil sesuai arahan“): once in every page, unless sold.
  const switches = site.arah === false ? 0 : 1;
  const noSwitch = html.filter((f) => readFileSync(f, "utf8").split("/assets/engine-arah.js").length - 1 !== switches).map((f) => f.slice(out.length));
  ok(noSwitch.length === 0, `the owner's on/off switch is in ${switches ? "every page" : "no page"} (${html.length})`, noSwitch.slice(0, 5).join(", "));

  // The portal (owner, 1 and 2 Jan 2027: „buatkan portal admin & portal pembaca di semua website artikel … dan komentar di setiap
  // artikel“): the reader's page in every language, the administration, the sign-in link on every page, comments under every article.
  {
    const baca = (p) => (existsSync(join(out, p)) ? readFileSync(join(out, p), "utf8") : "");
    const akun = ["portal/index.html", ...(english ? ["en/portal/index.html"] : [])], kelola = baca("portal/admin/index.html");
    const buruk = akun.filter((p) => { const s = baca(p); return !/data-engine-portal/.test(s) || !/engine-portal\.js/.test(s) || !/<meta name="robots" content="noindex/.test(s) || /adsbygoogle|google-adsense-account/.test(s) || !/data-privasi="\/[^"]+"/.test(s) || !new RegExp(`<html[^>]*lang="${p.startsWith("en/") ? "en" : site.lang}`).test(s); });
    ok(buruk.length === 0, `the reader's account page is there in every language, without ads and out of search (${akun.length})`, buruk.join(", "));
    ok(/id="kelola" data-situs="/.test(kelola) && /noindex/.test(kelola) && !/adsbygoogle|googletagmanager|engine-arah/.test(kelola), "the administration page is there, out of search, and stays open when the site is switched off");
    const tanpaMasuk = html.filter((f) => !f.endsWith("/404.html") && (readFileSync(f, "utf8").match(/class="engine-masuk" href="(?:\/en)?\/portal\/"/g) || []).length !== 1).map((f) => f.slice(out.length));
    ok(tanpaMasuk.length === 0, `every page has the sign-in link once (${html.length})`, tanpaMasuk.slice(0, 5).join(", "));
    const daftar = JSON.parse(baca("artikel.json") || "{}"), semua = [...articles.map((a) => [a, a.slug]), ...(english ? english.articles.map((a) => [a, a.original]) : [])];
    const tanpa = semua.filter(([a, asli]) => { const s = baca(join(a.url, "index.html")); return s.split(`data-engine-komentar="${asli}"`).length !== 2 || (s.match(/\/assets\/engine-komentar\.js/g) || []).length !== 1; });
    ok(tanpa.length === 0, `every article can be commented on (${semua.length})`, tanpa.slice(0, 5).map(([a]) => a.url).join(", "));
    const asli = new Set((daftar.a || []).map((a) => a.s));
    ok(asli.size === articles.length && semua.every(([, s]) => asli.has(s)) && [...asli].every((s) => /^[\w-]{1,160}$/.test(s)), `artikel.json lists every article once (${asli.size}/${articles.length})`);
    const hukum = [...pages, ...(english ? english.pages : [])].filter((p) => /<h2 id="(?:konto|cuenta|account)">/.test(p.html));
    ok(hukum.length >= (english ? 2 : 1), `the privacy policy explains account and comments in every language (${hukum.length})`);
  }

  // Listen, auto scroll and slides on every article (owner, 8–9 Nov 2026, docs/ADSENSE-BLUEPRINT.md §28–29): the mark
  // the reader bar replaces and the shared script, once each — and the animated picture of the article's subject.
  const allArticles = [...articles, ...(english ? english.articles : [])];
  const pageOf = (a) => {
    const f = join(out, a.url, "index.html");
    return existsSync(f) ? readFileSync(f, "utf8") : "";
  };
  const noReader = allArticles.filter((a) => {
    const s = pageOf(a);
    return (s.match(/data-engine-reader/g) || []).length !== 1 || (s.match(/\/assets\/engine-reader\.js/g) || []).length !== 1;
  });
  ok(noReader.length === 0 && existsSync(join(out, "assets", "engine-reader.js")), `every article has the listen / auto scroll / slides bar (${allArticles.length})`, noReader.slice(0, 5).map((a) => a.url).join(", "));
  const noNext = allArticles.filter((a) => !/data-engine-reader[^>]*data-next="\/[^"]+"/.test(pageOf(a)));
  ok(allArticles.length < 2 || noNext.length === 0, "every article names the next one, so the voice carries on (§29)", noNext.slice(0, 5).map((a) => a.url).join(", "));
  const noPicture = allArticles.filter((a) => {
    const s = pageOf(a);
    return (s.match(/<figure class="engine-bild"/g) || []).length !== 1 || !/<figure class="engine-bild"[^>]*><style>[\s\S]*?<\/style><svg [^>]*role="img" aria-label="[^"]{12,}"/.test(s);
  });
  ok(noPicture.length === 0, `every article opens with its animated picture (${allArticles.length}, §29)`, noPicture.slice(0, 5).map((a) => a.url).join(", "));

  // The English edition (owner, 8–9 Nov 2026, §28–29: „jgn make auto translate, jadi make 2 bahasa“): complete, written
  // out in full, in English all the way through, and joined to the original page by page.
  if (english) {
    const enByFile = new Map(english.articles.map((a) => [a.file, a]));
    const missing = articles.filter((a) => !enByFile.has(a.file));
    ok(missing.length === 0, `English edition: every article has its English version (${english.articles.length}/${articles.length})`, missing.slice(0, 8).map((a) => a.file).join(", "));
    // English needs about 10 % more words than German and about 10 % fewer than Spanish: an English text far shorter
    // than its original was cut or summarised, not translated.
    const floor = site.lang === "de" ? 0.9 : 0.78;
    const short = articles.filter((a) => enByFile.has(a.file) && enByFile.get(a.file).words < a.words * floor);
    ok(short.length === 0, `English edition: every article is translated in full (≥ ${Math.round(floor * 100)} % of the original's words)`, short.slice(0, 8).map((a) => `${a.file}: ${enByFile.get(a.file).words}/${a.words}`).join(", "));
    const enPages = new Map(english.pages.map((p) => [p.file, p]));
    const noPage = pages.filter((p) => !p.generated && !enPages.has(p.file) && !p.tool);
    ok(noPage.length === 0, "English edition: every page (about, contact, legal, policies) has its English version", noPage.map((p) => p.file).join(", "));
    for (const alts of REQUIRED_PAGES.en) {
      ok(english.pages.some((p) => alts.some((x) => p.url === `/en/${x}/`)), `English edition: page /en/${alts[0]}/ exists`);
    }
    const enBadDesc = english.articles.filter((a) => a.description.length < 70 || a.description.length > 200);
    ok(enBadDesc.length === 0, "English edition: every description is 70–200 characters", enBadDesc.map((a) => `${a.file}: ${a.description.length}`).join(", "));
    const enTitles = new Map();
    for (const a of english.articles) enTitles.set(norm(a.title), [...(enTitles.get(norm(a.title)) || []), a.file]);
    const enDup = [...enTitles.values()].filter((v) => v.length > 1);
    ok(enDup.length === 0, "English edition: no two articles share a title", enDup.map((d) => d.join(" = ")).join("; "));
    // Words of the original language left in the theme's own text of an English page (menus, labels, footers).
    const foreign = [];
    for (const file of html.filter((f) => f.slice(out.length).startsWith("/en/"))) {
      for (const hit of leftovers(readFileSync(file, "utf8"), site.lang, english.ui.keep || [])) foreign.push(`${file.slice(out.length)}: …${hit}…`);
    }
    ok(foreign.length === 0, `English edition: no ${{ de: "German", es: "Spanish", fr: "French", id: "Indonesian" }[site.lang] || site.lang} words left in menus, labels and footers`, [...new Set(foreign)].slice(0, 8).join("\n        "));
    const noAlt = [...articles, ...english.articles].filter((a) => {
      const s = pageOf(a);
      return !s.includes(`hreflang="${site.lang}"`) || !s.includes('hreflang="en"') || !s.includes('hreflang="x-default"');
    });
    ok(noAlt.length === 0, "both languages of every article point at each other (hreflang de/es ⇄ en + x-default)", noAlt.slice(0, 5).map((a) => a.url).join(", "));
  }

  // SEO (owner, 27 Oct 2026: "perbaiki dulu seluruh SEO websitenya … link xml sitemap dan file2
  // lain yg d butuhkan … backlink yg tidak melanggar adsense"): seo.mjs reads the built files the
  // way a search engine does — titles, snippets, canonicals, structured data, sitemap, robots,
  // manifest, llms.txt, security.txt and every link to the owner's other sites.
  const seo = auditSite(domain);
  const seoFails = seo.issues.filter((i) => i.level === "fail");
  const seoNotes = seo.issues.filter((i) => i.level === "warn");
  gate(seoFails.length === 0, `SEO: ${seo.pages} pages pass (titles ≤ 60, snippets ≤ 160, unique, canonical, JSON-LD, sitemap, machine files)`, seoFails.slice(0, 6).map((i) => `${i.where} — ${i.what}`).join("; "));
  for (const i of seoNotes.slice(0, 5)) console.log(`  note  SEO ${i.where} — ${i.what}`);

  // Deploy config: Wrangler rejects a Worker name with dots, and a name that
  // differs from site.json would deploy to the wrong Worker. The config sits in
  // the site folder (multi-site repo) or at the repo root (one-site repo).
  const siteDir = join(dirname(fileURLToPath(import.meta.url)), "..", domain);
  const wranglerFile = [join(siteDir, "wrangler.jsonc"), join(siteDir, "..", "..", "wrangler.jsonc")].find((f) => existsSync(f));
  if (ok(Boolean(wranglerFile), "wrangler.jsonc exists")) {
    const workerName = (readFileSync(wranglerFile, "utf8").match(/"name"\s*:\s*"([^"]*)"/) || [])[1] || "";
    ok(/^[a-z0-9-]+$/.test(workerName) && (!site.worker || workerName === site.worker), `Worker name is valid and matches site.json ("${workerName}")`, `site.json worker: "${site.worker || ""}"`);
  }

  return failed;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) {
  const domains = process.argv.slice(2);
  let failed = 0;
  for (const d of domains) failed += await check(d);
  console.log(failed ? `\n${failed} check(s) failed` : "\nALL OK");
  process.exit(failed ? 1 : 0);
}
