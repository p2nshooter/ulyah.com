import { Hono } from "hono";
import { resolveTranslationLang, DEFAULT_LOCALE } from "@ulyah/shared/i18n";
import { fetchTafsir, fetchAsbabunNuzul, listTafsirEditions, fetchTafsirByEdition } from "../lib/tafsir-source.js";
import { fetchMushafPage, resolvePageForSurahStart, resolvePageForJuzStart } from "../lib/mushaf-source.js";
import { safeKvGet, safeKvPut } from "../lib/kv-safe.js";
import { parseSegment } from "../lib/grammar-terms.js";
import type { Env } from "../env.js";
import { isBotUA } from "../lib/bot.js";
import { checkRateLimitLocal } from "../lib/rate-limit.js";
import { globalAyahNumber } from "../lib/murottal-sources.js";
import { translateText } from "../lib/mt.js";
import { trustedSurah, creditLine, type TrustedSurah } from "../lib/quran-r2.js";
import { hasD1, D1OffError } from "../lib/d1-off.js";
import { surahList, surahAyat } from "../lib/quran-teks.js";

/**
 * The trusted translation for a request (lib/quran-r2.ts): the reader's OWN language when QuranEnc has a reviewed
 * translation for it, else the language the fallback rules resolved to. Never a machine translation.
 */
async function trustedFor(env: Env, requested: string, lang: string | null, surah: number): Promise<{ lang: string; t: TrustedSurah } | null> {
  if (requested === "ar") return null;
  for (const l of [...new Set([requested, lang].filter((x): x is string => Boolean(x)))]) {
    const t = await trustedSurah(env, "tr", l, surah);
    if (t) return { lang: l, t };
  }
  return null;
}
const trustedTag = (t: { lang: string; t: TrustedSurah } | null) => (t ? `${t.lang}.${t.t.meta.key}@${t.t.meta.version}` : "none");

export const quranRoute = new Hono<{ Bindings: Env }>();

function langParam(c: any): { lang: string | null; requested: string } {
  const requested = c.req.query("lang") ?? DEFAULT_LOCALE;
  return { lang: resolveTranslationLang(requested), requested };
}

// GET /quran/surah — 114 surah + metadata (language-independent)
quranRoute.get("/surah", async (c) => {
  const cached = await safeKvGet(c.env, "quran:surah:all");
  if (cached) return c.body(cached, 200, { "Content-Type": "application/json" });

  if (!hasD1(c.env.DB)) {
    const list = await surahList(c.env);
    if (!list) throw new D1OffError();
    return c.json({ surah: list });
  }
  const { results } = await c.env.DB.prepare("SELECT * FROM surah ORDER BY id").all();
  const body = JSON.stringify({ surah: results });
  await safeKvPut(c.env, "quran:surah:all", body, { expirationTtl: 60 * 60 * 24 * 7 });
  return c.body(body, 200, { "Content-Type": "application/json" });
});

// Reciter roster moved to apps/web/src/lib/qori-cdn.ts — it's static config
// for CDN URL construction, not data that needs a database round-trip.

// GET /quran/surah/:id?lang= — surah detail + all ayat (Arabic + translation
// in the requested UI language, falling back per packages/shared/i18n rules)
quranRoute.get("/surah/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id < 1 || id > 114) {
    return c.json({ error: "Invalid surah id (1-114)" }, 400);
  }
  const { lang, requested } = langParam(c);
  const trusted = await trustedFor(c.env, requested, lang, id);

  // The trusted edition and its version are part of the key: a new QuranEnc version reaches readers at once.
  const cacheKey = `quran:surah:${id}:full:v2:${requested}:${trustedTag(trusted)}`;
  const cached = await safeKvGet(c.env, cacheKey);
  if (cached) return c.body(cached, 200, { "Content-Type": "application/json" });

  if (!hasD1(c.env.DB)) {
    const body = await surahWithoutD1(c.env, id, lang, requested, trusted);
    if (!body) throw new D1OffError();
    return c.body(body, 200, { "Content-Type": "application/json" });
  }

  const surah = await c.env.DB.prepare("SELECT * FROM surah WHERE id = ?").bind(id).first();
  if (!surah) return c.json({ error: "Surah not found" }, 404);

  const { results: ayat } = lang
    ? await c.env.DB.prepare(
        `SELECT a.id, a.number, a.text_ar, a.text_translit, t.text AS translation
         FROM ayah a
         LEFT JOIN translation t ON t.ayah_id = a.id AND t.lang = ?
         WHERE a.surah_id = ?
         ORDER BY a.number`
      )
        .bind(lang, id)
        .all()
    : await c.env.DB.prepare(
        "SELECT id, number, text_ar, text_translit, NULL AS translation FROM ayah WHERE surah_id = ? ORDER BY number"
      )
        .bind(id)
        .all();

  // A trusted translation replaces the old one ayah by ayah, word for word as published, with its footnotes,
  // and its credit travels with it (QuranEnc's terms: source and version are shown with the text).
  const rows = trusted
    ? (ayat as { number: number; translation: string | null }[]).map((a) => {
        const x = trusted.t.byAyah.get(a.number);
        return x ? { ...a, translation: x.t, translation_footnotes: x.f ?? null } : a;
      })
    : ayat;
  const translationSource = trusted ? { ...trusted.t.meta, credit: creditLine(trusted.t.meta), lang: trusted.lang } : null;
  const body = JSON.stringify({ surah, ayat: rows, lang: requested, translationLang: trusted?.lang ?? lang, translationSource });
  await safeKvPut(c.env, cacheKey, body, { expirationTtl: 60 * 60 * 24 * 30 });
  return c.body(body, 200, { "Content-Type": "application/json" });
});

/** Terjemahan terbitan di alquran.cloud untuk satu surah (bahasa tanpa terjemahan tepercaya di R2), atau null. */
async function terjemahanSurah(id: number, lang: string | null): Promise<Map<number, string> | null> {
  const edition = lang ? AQC_TRANSLATION[lang] : undefined;
  if (!edition) return null;
  try {
    const res = await fetch(`https://api.alquran.cloud/v1/surah/${id}/${edition}`, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    const data = (await res.json()) as { data?: { ayahs?: { numberInSurah: number; text: string }[] } };
    return new Map((data.data?.ayahs ?? []).map((a) => [a.numberInSurah, a.text]));
  } catch {
    return null;
  }
}

/** /surah/:id tanpa D1: teks dari R2 (lib/quran-teks.ts); terjemahan tepercaya tetap menang seperti biasa. */
async function surahWithoutD1(env: Env, id: number, lang: string | null, requested: string, trusted: Awaited<ReturnType<typeof trustedFor>>): Promise<string | null> {
  const [list, ayat] = await Promise.all([surahList(env), surahAyat(env, id)]);
  const surah = list?.find((x) => x.id === id);
  if (!surah || !ayat) return null;
  const lain = lang && lang !== "id" && !trusted ? await terjemahanSurah(id, lang) : null;
  const rows = ayat.map(({ translation_id, ...a }) => {
    const x = trusted?.t.byAyah.get(a.number);
    if (x) return { ...a, translation: x.t, translation_footnotes: x.f ?? null };
    return { ...a, translation: lang === "id" ? translation_id : (lain?.get(a.number) ?? null) };
  });
  const translationSource = trusted ? { ...trusted.t.meta, credit: creditLine(trusted.t.meta), lang: trusted.lang } : null;
  return JSON.stringify({ surah, ayat: rows, lang: requested, translationLang: trusted?.lang ?? lang, translationSource });
}

// GET /quran/ayah/:surah/:number?lang= — full "satu ayat terpadu" bundle (§6.1)
/**
 * Published human translations on alquran.cloud, for the five ecosystem
 * languages only — the fallback below never machine-translates scripture.
 */
const AQC_TRANSLATION: Record<string, string> = {
  id: "id.indonesian",
  en: "en.sahih",
  fr: "fr.hamidullah",
  de: "de.aburida",
  es: "es.cortes",
};

/**
 * The ayah bundle without D1: Arabic (Uthmani) and the language's published
 * translation from api.alquran.cloud, with no hadits or story links.
 *
 * WHY. On the Workers Free plan every D1 query fails (code 7500) once the
 * account's daily reads are spent, until midnight UTC. The home pages of
 * 1fr.fr, tilawa.de and dawa.es open on Al-Baqarah 2:1 and showed a 500 in the
 * console of every visit while that lasted (live probe, 12 Oct 2026). The
 * Qur'an text itself is the same everywhere, so it can come from the open
 * Qur'an API until D1 answers again. Null when that fails too.
 */
async function ayahBundleWithoutD1(c: any, surahId: number, number: number, lang: string | null, requested: string): Promise<string | null> {
  const g = globalAyahNumber(surahId, number);
  if (!g) return null;
  const edition = lang ? AQC_TRANSLATION[lang] : undefined;
  const editions = ["quran-uthmani", ...(edition ? [edition] : [])].join(",");
  try {
    const res = await fetch(`https://api.alquran.cloud/v1/ayah/${surahId}:${number}/editions/${editions}`, {
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { data?: { text?: string; edition?: { identifier?: string } }[] };
    const rows = Array.isArray(data.data) ? data.data : [];
    const arabic = rows.find((r) => r.edition?.identifier === "quran-uthmani")?.text;
    if (!arabic) return null;
    const trans = edition ? rows.find((r) => r.edition?.identifier === edition)?.text : undefined;
    const [tafsirHit, asbabHit] = await Promise.all([
      fetchTafsir(c.env, lang, surahId, number).catch(() => null),
      fetchAsbabunNuzul(c.env, surahId, number, lang).catch(() => null),
    ]);
    return JSON.stringify({
      ayah: { id: g, surah_id: surahId, number, text_ar: arabic, text_translit: null },
      translation: trans ? { ayah_id: g, lang, text: trans, source: `alquran.cloud (${edition})` } : null,
      lang: requested,
      translationLang: lang,
      tafsir: tafsirHit ? [tafsirHit] : [],
      asbabun_nuzul: asbabHit ? [asbabHit] : [],
      hadits: [],
      stories: [],
    });
  } catch {
    return null;
  }
}

quranRoute.get("/ayah/:surah/:number", async (c) => {
  const surahId = Number(c.req.param("surah"));
  const number = Number(c.req.param("number"));
  if (!Number.isInteger(surahId) || !Number.isInteger(number)) {
    return c.json({ error: "Invalid surah/ayah number" }, 400);
  }
  const { lang, requested } = langParam(c);

  // Bump this version whenever the bundle's content sources change so old
  // cached bundles don't keep serving stale/empty/wrong-language tafsir or
  // asbabun. v5 = tafsir/translation always populated; empty bundles cached
  // only briefly so they self-heal, rich bundles cached for 30 days to stay
  // far under Cloudflare's free-tier KV write budget (the 15-min TTL used
  // before re-wrote every popular ayah ~96×/day and helped exhaust it).
  //
  // v8 = an occasion of revelation that exists is never dropped (see
  // fetchAsbabunNuzul). This bump matters more than most: a bundle whose
  // translation and tafsir resolved counts as "rich" and is cached for THIRTY
  // DAYS, so every ayah whose asbabun translation happened to fail is holding a
  // month-long "no specific occasion is narrated" — a sentence that is not
  // true. The old keys are abandoned rather than waited out.
  const trusted = await trustedFor(c.env, requested, lang, surahId);
  const mukhtasar = requested === "ar" ? null : await trustedSurah(c.env, "mukhtasar", trusted?.lang ?? requested, surahId);
  const cacheKey = `quran:ayah:v9:${surahId}:${number}:${requested}:${trustedTag(trusted)}:${mukhtasar ? mukhtasar.meta.version : "-"}`;
  const cached = await safeKvGet(c.env, cacheKey);
  if (cached) return c.body(cached, 200, { "Content-Type": "application/json" });

  let ayah: { id: number } | null;
  try {
    ayah = await c.env.DB.prepare("SELECT * FROM ayah WHERE surah_id = ? AND number = ?")
      .bind(surahId, number)
      .first<{ id: number }>();
  } catch {
    // D1 unavailable (daily quota): serve the text from the open Qur'an API,
    // never cached, so the full bundle returns as soon as D1 does.
    c.header("X-No-Edge-Cache", "1");
    const degraded = await ayahBundleWithoutD1(c, surahId, number, lang, requested);
    if (degraded) return c.body(degraded, 200, { "Content-Type": "application/json" });
    return c.json({ error: "Temporarily unavailable" }, 503);
  }
  if (!ayah) return c.json({ error: "Ayah not found" }, 404);

  // Tafsir + asbabun nuzul are fetched live from spa5k/tafsir_api (GitHub)
  // and cached per-surah in KV — not stored in D1. See lib/tafsir-source.ts.
  const [translation, tafsirHit, asbabHit, hadits, stories] = await Promise.all([
    lang
      ? c.env.DB.prepare("SELECT * FROM translation WHERE ayah_id = ? AND lang = ? LIMIT 1")
          .bind(ayah.id, lang)
          .first()
      : Promise.resolve(null),
    fetchTafsir(c.env, lang, surahId, number),
    fetchAsbabunNuzul(c.env, surahId, number, lang),
    c.env.DB.prepare(
      `SELECT h.*, m.relevance_note FROM hadits h
       JOIN ayah_hadits_map m ON m.hadits_id = h.id
       WHERE m.ayah_id = ?`
    )
      .bind(ayah.id)
      .all(),
    c.env.DB.prepare("SELECT * FROM stories WHERE related_ayah_id = ? AND status = 'published'")
      .bind(ayah.id)
      .all(),
  ]);

  // Trusted translation first (lib/quran-r2.ts); the old row only where QuranEnc has none for this language.
  const tx = trusted?.t.byAyah.get(number);
  const trustedTranslation = tx
    ? { ayah_id: (ayah as { id: number }).id, lang: trusted!.lang, text: tx.t, footnotes: tx.f ?? null, source: creditLine(trusted!.t.meta), url: trusted!.t.meta.url }
    : null;
  // Al-Mukhtasar fi Tafsir al-Qur'an in the reader's language, when it exists, alongside the classical tafsir.
  const mx = mukhtasar?.byAyah.get(number);
  const mukhtasarHit = mx ? { text: mx.f ? `${mx.t}\n\n${mx.f}` : mx.t, source: creditLine(mukhtasar!.meta), lang: trusted?.lang ?? requested } : null;
  const body = JSON.stringify({
    ayah,
    translation: trustedTranslation ?? translation,
    lang: requested,
    translationLang: trustedTranslation ? trusted!.lang : lang,
    tafsir: [tafsirHit, mukhtasarHit].filter(Boolean),
    asbabun_nuzul: asbabHit ? [asbabHit] : [],
    hadits: hadits.results,
    stories: stories.results,
  });
  // A "rich" bundle (translation + tafsir resolved) is stable — cache it for
  // 30 days. A bundle still missing its core text likely hit a transient
  // upstream fetch failure, so cache it only briefly so it retries soon.
  const rich = Boolean(translation) && Boolean(tafsirHit);
  await safeKvPut(c.env, cacheKey, body, { expirationTtl: rich ? 60 * 60 * 24 * 30 : 60 * 10 });
  return c.body(body, 200, { "Content-Type": "application/json" });
});

// GET /quran/tafsir-editions?lang= — the tafsir sources the reader's
// "pilih tafsir" picker should offer for this UI language. Cheap, static-ish
// (derived from the bundled editions registry), cached a day.
quranRoute.get("/tafsir-editions", async (c) => {
  const { lang, requested } = langParam(c);
  const editions: { slug: string; name: string; author: string; lang: string }[] = listTafsirEditions(lang);
  // Al-Mukhtasar in the reader's own language, when QuranEnc has it (checked on Al-Fatihah: the import writes all
  // 114 surahs or none).
  for (const l of [...new Set([requested, lang].filter((x): x is string => Boolean(x) && x !== "ar"))]) {
    const m = await trustedSurah(c.env, "mukhtasar", l, 1);
    if (m) {
      editions.unshift({ slug: `mukhtasar-${l}`, name: m.meta.title, author: "Tafsir Center for Quranic Studies · QuranEnc.com", lang: l });
      break;
    }
  }
  return c.json({ editions });
});

// GET /quran/tafsir/:edition/:surah/:number?lang= — one specific tafsir
// edition's text for one ayah, so a reader can switch classical tafsirs
// without reloading the whole ayah bundle. Translated into the UI language
// when the edition is English/Arabic (see lib/tafsir-source.ts), KV-cached
// per surah upstream so repeat reads are free.
quranRoute.get("/tafsir/:edition/:surah/:number", async (c) => {
  const edition = c.req.param("edition");
  const surahId = Number(c.req.param("surah"));
  const number = Number(c.req.param("number"));
  if (!Number.isInteger(surahId) || !Number.isInteger(number)) {
    return c.json({ error: "Invalid surah/ayah number" }, 400);
  }
  const { lang, requested } = langParam(c);

  const cacheKey = `quran:tafsir-edition:v2:${edition}:${surahId}:${number}:${requested}`;
  const cached = await safeKvGet(c.env, cacheKey);
  if (cached) return c.body(cached, 200, { "Content-Type": "application/json" });

  const mk = /^mukhtasar-([a-z]{2})$/.exec(edition);
  let hit: { text: string; source: string; lang?: string } | null;
  if (mk) {
    const m = await trustedSurah(c.env, "mukhtasar", mk[1]!, surahId);
    const x = m?.byAyah.get(number);
    hit = x && m ? { text: x.f ? `${x.t}\n\n${x.f}` : x.t, source: creditLine(m.meta), lang: mk[1]! } : null;
  } else {
    hit = await fetchTafsirByEdition(c.env, edition, surahId, number, lang);
  }
  const body = JSON.stringify({ edition, tafsir: hit });
  // Cache a real hit for 30 days (classical text never changes); cache a miss
  // only briefly so a transient upstream failure self-heals.
  await safeKvPut(c.env, cacheKey, body, { expirationTtl: hit ? 60 * 60 * 24 * 30 : 60 * 10 });
  return c.body(body, 200, { "Content-Type": "application/json" });
});

// Days since the Unix epoch, in UTC — a stable per-day seed so "content of
// the day" is the same for every visitor on a given day (and cacheable),
// rather than re-rolling on every request.
function dayOfYearSeed(): number {
  return Math.floor(Date.now() / 86_400_000);
}

// GET /quran/random?lang= — "Ayat Hari Ini" widget
quranRoute.get("/random", async (c) => {
  const { lang, requested } = langParam(c);
  const totalRow = await c.env.DB.prepare("SELECT MAX(id) AS max_id FROM ayah").first<{ max_id: number }>();
  const maxId = totalRow?.max_id ?? 6236;
  const randomId = (dayOfYearSeed() % maxId) + 1;

  const ayah = lang
    ? await c.env.DB.prepare(
        `SELECT a.*, s.name_transliteration AS surah_name, t.text AS translation
         FROM ayah a
         JOIN surah s ON s.id = a.surah_id
         LEFT JOIN translation t ON t.ayah_id = a.id AND t.lang = ?
         WHERE a.id >= ? LIMIT 1`
      )
        .bind(lang, randomId)
        .first()
    : await c.env.DB.prepare(
        `SELECT a.*, s.name_transliteration AS surah_name, NULL AS translation
         FROM ayah a JOIN surah s ON s.id = a.surah_id WHERE a.id >= ? LIMIT 1`
      )
        .bind(randomId)
        .first();

  return c.json({ ayah, lang: requested });
});

// GET /quran/hadits-of-day?lang= — "Hadits Hari Ini" widget, same pick for
// everyone on a given day. Drawn from the full vetted `hadits` table
// (curated + the ingested Sahihain collections).
//
// Picked by id, not by position. `COUNT(*)` plus `OFFSET n` read every row up
// to the pick — tens of thousands of D1 rows on each cache miss, on a widget
// that sits on every site's home page. MIN/MAX of the primary key and a
// `WHERE id >= ?` seek read three rows. The day number is spread over the id
// range with a multiplicative hash, so consecutive days land far apart.
type HaditsRow = Record<string, unknown> & { text_id: string | null; text_en: string | null };

quranRoute.get("/hadits-of-day", async (c) => {
  const requested = c.req.query("lang") ?? DEFAULT_LOCALE;
  const range = await c.env.DB.prepare("SELECT MIN(id) AS lo, MAX(id) AS hi FROM hadits").first<{
    lo: number | null;
    hi: number | null;
  }>();
  if (!range?.hi || range.lo === null) return c.json({ hadits: null, lang: requested });

  const span = range.hi - range.lo + 1;
  const pick = range.lo + (Math.imul(dayOfYearSeed(), 2654435761) >>> 0) % span;
  const row =
    (await c.env.DB.prepare("SELECT * FROM hadits WHERE id >= ? ORDER BY id LIMIT 1").bind(pick).first<HaditsRow>()) ??
    (await c.env.DB.prepare("SELECT * FROM hadits WHERE id >= ? ORDER BY id LIMIT 1").bind(range.lo).first<HaditsRow>());

  // In the reader's language, the way /content/hadits/:slug does it: `text_id` carries the
  // translation, made from the curated English or Indonesian — never from the Arabic. It used
  // to be the Indonesian on every site, so 1fr.fr, tilawa.de, dawa.im and xad.es showed
  // "Telah menceritakan kepada kami …" (docs/ADSENSE-BLUEPRINT.md §19). The answer is
  // edge-cached (/quran/*), so the translation is not stored (persist: false).
  let hadits = row;
  if (row && requested !== "id") {
    if (requested === "en" && row.text_en) hadits = { ...row, text_id: row.text_en };
    else {
      const from = row.text_en ? "en" : "id";
      const source = row.text_en ?? row.text_id;
      const translated = source ? await translateText(c.env, source, requested, from, { persist: false }) : null;
      hadits = { ...row, text_id: translated ?? row.text_en ?? row.text_id };
    }
  }

  return c.json({ hadits, lang: requested });
});

// GET /quran/search?q=&type=ayah|tafsir|hadits|kisah|ebook&lang=
quranRoute.get("/search", async (c) => {
  const q = c.req.query("q")?.trim();
  const type = c.req.query("type") ?? "all";
  const { lang } = langParam(c);
  if (!q || q.length < 2) return c.json({ results: {} });
  // A substring search cannot use an index: one query reads the translation,
  // hadits and story tables end to end — around a hundred thousand D1 rows,
  // out of five million a day for every site on the account. It is for people
  // typing into the search box, so crawlers get an empty answer (the results
  // page is client-rendered and not indexable anyway), and one address gets a
  // dozen searches a minute. Repeated queries are served by the edge cache in
  // index.ts.
  if (isBotUA(c.req.header("user-agent"))) return c.json({ query: q, results: {} });
  const rl = checkRateLimitLocal(`search:${c.req.header("cf-connecting-ip") ?? "anon"}`, 12, 60);
  if (!rl.allowed) return c.json({ query: q, results: {}, error: "Too many searches, try again in a minute" }, 429);
  const like = `%${q}%`;

  const results: Record<string, unknown[]> = {};

  if ((type === "all" || type === "ayah") && lang) {
    const { results: r } = await c.env.DB.prepare(
      `SELECT a.surah_id, a.number, a.text_ar, t.text AS translation, s.name_transliteration AS surah_name
       FROM ayah a
       JOIN surah s ON s.id = a.surah_id
       LEFT JOIN translation t ON t.ayah_id = a.id AND t.lang = ?
       WHERE t.text LIKE ? OR a.text_translit LIKE ?
       LIMIT 20`
    )
      .bind(lang, like, like)
      .all();
    results.ayah = r;
  }
  // Tafsir text now lives on GitHub (see lib/tafsir-source.ts), fetched
  // per-ayah on demand — there's no local full-text index left to search
  // against, so this type simply returns nothing rather than a stale D1 hit.
  if (type === "all" || type === "hadits") {
    const { results: r } = await c.env.DB.prepare("SELECT * FROM hadits WHERE text_id LIKE ? LIMIT 20")
      .bind(like)
      .all();
    results.hadits = r;
  }
  if (type === "all" || type === "kisah") {
    const { results: r } = await c.env.DB.prepare(
      "SELECT * FROM stories WHERE (title LIKE ? OR body LIKE ?) AND status = 'published' LIMIT 20"
    )
      .bind(like, like)
      .all();
    results.kisah = r;
  }
  if (type === "all" || type === "ebook") {
    const { results: r } = await c.env.DB.prepare(
      "SELECT * FROM ebooks WHERE title LIKE ? AND license_status != 'unverified' LIMIT 20"
    )
      .bind(like)
      .all();
    results.ebook = r;
  }

  return c.json({ query: q, results });
});

// ── Mushaf Utsmani (604-page Madinah Mushaf layout) ───────────────────────

// GET /quran/mushaf/page/:number?lang= — one full Mushaf page: every ayah on
// it in Uthmani script (see lib/mushaf-source.ts), enriched with this site's
// own surah names + translation for the requested language so the reader
// doesn't need a second round-trip for that.
quranRoute.get("/mushaf/page/:number", async (c) => {
  const pageNumber = Number(c.req.param("number"));
  if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > 604) {
    return c.json({ error: "Invalid page number (1-604)" }, 400);
  }
  const { lang, requested } = langParam(c);

  const cacheKey = `quran:mushaf-page:v2:${pageNumber}:${requested}:${trustedTag(await trustedFor(c.env, requested, lang, 1))}`;
  const cached = await safeKvGet(c.env, cacheKey);
  if (cached) return c.body(cached, 200, { "Content-Type": "application/json" });

  const mushafAyat = await fetchMushafPage(c.env, pageNumber);
  if (!mushafAyat) return c.json({ error: "Mushaf page unavailable" }, 502);

  const surahIds = [...new Set(mushafAyat.map((a) => a.surahNumber))];
  const placeholders = surahIds.map(() => "?").join(",");
  const d1 = hasD1(c.env.DB);
  const semua = d1 ? null : await surahList(c.env);
  if (!d1 && !semua) throw new D1OffError();
  const surahRows = d1
    ? (
        await c.env.DB.prepare(`SELECT id, name_ar, name_transliteration FROM surah WHERE id IN (${placeholders})`)
          .bind(...surahIds)
          .all<{ id: number; name_ar: string; name_transliteration: string }>()
      ).results
    : semua!.filter((s) => surahIds.includes(s.id));
  const surahById = new Map(surahRows.map((s) => [s.id, s]));

  const translationRows = !lang
    ? []
    : d1
      ? (
          await c.env.DB.prepare(
            `SELECT a.surah_id, a.number, t.text AS translation
             FROM ayah a
             JOIN translation t ON t.ayah_id = a.id AND t.lang = ?
             WHERE a.surah_id IN (${placeholders})`
          )
            .bind(lang, ...surahIds)
            .all<{ surah_id: number; number: number; translation: string }>()
        ).results
      : lang === "id"
        ? (await Promise.all(surahIds.map(async (sid) => ((await surahAyat(c.env, sid)) ?? []).map((a) => ({ surah_id: sid, number: a.number, translation: a.translation_id ?? "" }))))).flat()
        : [];
  const translationByKey = new Map(translationRows.map((r) => [`${r.surah_id}:${r.number}`, r.translation]));
  // Trusted translations override, surah by surah (lib/quran-r2.ts).
  let pageSource: string | null = null;
  for (const sid of surahIds) {
    const t = await trustedFor(c.env, requested, lang, sid);
    if (!t) continue;
    pageSource = creditLine(t.t.meta);
    for (const [n, x] of t.t.byAyah) translationByKey.set(`${sid}:${n}`, x.t);
  }

  let lastSurah = -1;
  const ayahs = mushafAyat.map((a) => {
    const isFirstOfSurah = a.surahNumber !== lastSurah;
    lastSurah = a.surahNumber;
    const surah = surahById.get(a.surahNumber);
    return {
      surahId: a.surahNumber,
      surahNameAr: surah?.name_ar ?? "",
      surahName: surah?.name_transliteration ?? "",
      number: a.numberInSurah,
      textAr: a.textUthmani,
      translation: translationByKey.get(`${a.surahNumber}:${a.numberInSurah}`) ?? null,
      isFirstOfSurah,
    };
  });

  const body = JSON.stringify({
    pageNumber,
    totalPages: 604,
    juz: mushafAyat[0]?.juz ?? null,
    ayahs,
    lang: requested,
    translationLang: lang,
    translationSource: pageSource,
  });
  await safeKvPut(c.env, cacheKey, body, { expirationTtl: 60 * 60 * 24 * 30 });
  return c.body(body, 200, { "Content-Type": "application/json" });
});

// GET /quran/mushaf/jump?type=surah|juz&id= — resolves which Mushaf page a
// surah or juz starts on, so the reader's quick-jump menus can navigate
// straight there. See lib/mushaf-source.ts for how this avoids a hand-typed
// (and unverifiable-here) lookup table.
quranRoute.get("/mushaf/jump", async (c) => {
  const type = c.req.query("type");
  const id = Number(c.req.query("id"));
  if (!Number.isInteger(id)) return c.json({ error: "Invalid id" }, 400);

  const page =
    type === "surah" ? await resolvePageForSurahStart(c.env, id) : type === "juz" ? await resolvePageForJuzStart(c.env, id) : null;
  if (page === null) return c.json({ error: "Could not resolve page" }, 404);
  return c.json({ page });
});

// GET /quran/morphology/:surah/:ayah — word-by-word nahwu & shorof for one
// ayah, from the Quranic Arabic Corpus data loaded into `quran_morphology`.
// Each word is broken into its segments (prefix/stem/suffix); every segment is
// relabelled into readable Indonesian/Arabic via lib/grammar-terms. The data
// is static, so cache it long. Returns { words: [] } (empty) when the table is
// not yet populated — the reader simply hides the panel then.
quranRoute.get("/morphology/:surah/:ayah", async (c) => {
  const surah = Number(c.req.param("surah"));
  const ayah = Number(c.req.param("ayah"));
  if (!Number.isInteger(surah) || surah < 1 || surah > 114 || !Number.isInteger(ayah) || ayah < 1) {
    return c.json({ error: "Invalid surah/ayah" }, 400);
  }
  const cacheKey = `quran:morph:v1:${surah}:${ayah}`;
  const cached = await safeKvGet(c.env, cacheKey);
  if (cached) return c.body(cached, 200, { "Content-Type": "application/json" });

  let rows: { word: number; segment: number; form: string; tag: string; features: string; root: string | null; lemma: string | null }[] = [];
  try {
    const res = await c.env.DB.prepare(
      `SELECT word, segment, form, tag, features, root, lemma
       FROM quran_morphology WHERE surah = ? AND ayah = ? ORDER BY word, segment`
    )
      .bind(surah, ayah)
      .all<{ word: number; segment: number; form: string; tag: string; features: string; root: string | null; lemma: string | null }>();
    rows = res.results ?? [];
  } catch {
    rows = []; // table not created yet — degrade to empty
  }

  // Group segments by word, relabelling each into readable grammar.
  const byWord = new Map<number, { word: number; arabic: string; segments: ReturnType<typeof parseSegment>[] }>();
  for (const r of rows) {
    let w = byWord.get(r.word);
    if (!w) {
      w = { word: r.word, arabic: "", segments: [] };
      byWord.set(r.word, w);
    }
    w.arabic += r.form;
    w.segments.push(parseSegment(r.form, r.tag, r.features));
  }
  const words = [...byWord.values()].sort((a, b) => a.word - b.word);

  const body = JSON.stringify({
    surah,
    ayah,
    words,
    source: "Quranic Arabic Corpus — corpus.quran.com (Kais Dukes, Univ. of Leeds)",
  });
  // 90-day cache; morphology never changes once imported.
  await safeKvPut(c.env, cacheKey, body, { expirationTtl: 60 * 60 * 24 * 90 });
  return c.body(body, 200, { "Content-Type": "application/json" });
});
