// The English edition of a German or Spanish site (owner, 8–9 Nov 2026, docs/ADSENSE-BLUEPRINT.md §28–29):
// „jgn make auto translate, jadi make 2 bahasa“.
//
// The articles and pages of the edition are written by hand in content/en/. What a theme writes itself — "Saltar al
// contenido", "Startseite", "12 guías" — is translated by the site's own word list, theme/en.json:
//
//   {
//     "strings":  { "Saltar al contenido": "Skip to content", "Inicio": "Home", … },
//     "patterns": [["(\\d+) guías", "$1 guides"]],
//     "script":   { "Schließen": "Close" }          // string literals in theme/assets/palace.js
//   }
//
// A key only matches as a whole word (never inside another word), longest key first. The text of the articles
// themselves is marked by the engine (<!--engine-content--> … <!--/engine-content-->) and never touched.
import { esc } from "./markdown.mjs";

const reEscape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** A translator for one theme word list: tr(text) → text with every known phrase in English. */
export function translator(list = {}) {
  const pairs = new Map();
  for (const [k, v] of Object.entries(list.strings || {})) {
    pairs.set(k, v);
    // Text in the HTML is escaped ("l&#39;eau", "A &amp; B"): the escaped spelling is matched too.
    if (esc(k) !== k) pairs.set(esc(k), esc(v));
  }
  const keys = [...pairs.keys()].sort((a, b) => b.length - a.length);
  const re = keys.length ? new RegExp(`(?<![\\p{L}\\p{N}])(?:${keys.map(reEscape).join("|")})(?![\\p{L}\\p{N}])`, "gu") : null;
  const patterns = (list.patterns || []).map(([p, r]) => [new RegExp(p, "gu"), r]);
  // The footer line "© 2026 NAME · …" is in the list with the year it was written in. On 1 January 2027 the themes wrote
  // the new year, no key matched any more and fifteen English editions showed the original footer: the year is taken out
  // of the comparison and put back afterwards.
  const YEAR = /©\s*(20\d\d)(?!\d)/, known = keys.map((k) => k.match(YEAR)?.[1]).find(Boolean);
  const tr = (text) => {
    const now = known && String(text ?? "").match(YEAR)?.[1];
    if (now && now !== known) return translate(String(text).replace(YEAR, `© ${known}`)).replace(YEAR, `© ${now}`);
    return translate(text);
  };
  const translate = (text) => {
    let t = String(text ?? "");
    if (!t || !/\p{L}/u.test(t)) return t;
    if (re) {
      // Two passes: a key collected from a half-translated page ("More in unseren", byoxy.de 29 Nov 2026) only exists
      // after a shorter key ("Mehr") has been replaced, so a second pass finishes the line.
      const once = (x) => x.replace(re, (m) => pairs.get(m) ?? m);
      const a = once(t);
      t = a !== t ? once(a) : a;
    }
    for (const [p, r] of patterns) t = t.replace(p, r);
    return t;
  };
  return tr;
}

/** Every string in a JSON-LD object through tr(), URLs and @-keys left alone. */
export function translateJson(value, tr) {
  if (typeof value === "string") return /^https?:\/\//.test(value) ? value : tr(value);
  if (Array.isArray(value)) return value.map((v) => translateJson(v, tr));
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = k.startsWith("@") || k === "url" || k === "item" ? v : translateJson(v, tr);
    return out;
  }
  return value;
}

// What may carry a theme's words inside a tag.
const ATTRS = /\b(aria-label|aria-roledescription|title|alt|placeholder|data-label|data-title)="([^"]*)"/g;

/** The theme's own words in a rendered page through tr(): text between tags and a few attributes. Scripts, styles,
 * <head> tags (already translated by head()) and the article text itself stay as they are. */
export function translateHtml(html, tr) {
  const parts = String(html).split(/(<!--engine-content-->[\s\S]*?<!--\/engine-content-->|<script\b[\s\S]*?<\/script\b[^>]*>|<style\b[\s\S]*?<\/style\b[^>]*>|<title>[\s\S]*?<\/title>|<!--[\s\S]*?-->|<[^>]+>)/);
  let out = "";
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (i % 2 === 0) out += tr(part);
    else if (/^<(meta|link|!)/i.test(part) || /^<(script|style|title)\b/i.test(part)) out += part;
    else out += part.replace(ATTRS, (_, k, v) => `${k}="${tr(v)}"`);
  }
  return out;
}

/** String literals in a theme script ("Schließen", 'Menü') replaced by the list's "script" words. */
export function translateScript(js, words = {}) {
  let out = js;
  for (const [k, v] of Object.entries(words).sort((a, b) => b[0].length - a[0].length)) {
    for (const q of ['"', "'"]) out = out.split(q + k + q).join(q + v.replace(new RegExp(reEscape(q), "g"), `\\${q}`) + q);
  }
  return out;
}

// Words that only the original language uses: one of them in an English page, outside the article text, is a theme
// word nobody translated. Chosen so that none is also an English word ("die", "a", "con" are not here).
export const FOREIGN = {
  de: "und der das nicht mit für ist eine einen einem einer auch oder zum zur bei nach über werden wird sich dem den des im vom ihr ihre dein deine unser unsere unseren mehr alle allen jetzt hier zurück weiter lesen startseite ratgeber artikel kategorie kategorien themen thema minuten lesezeit aktualisiert veröffentlicht inhalt inhalte überblick kontakt datenschutz impressum zum seite seiten schließen suchen".split(" "),
  id: "yang dengan untuk dari dalam pada adalah ini itu atau juga tidak akan bisa kami anda kita mereka beranda panduan artikel kategori topik menit baca diperbarui terbit isi daftar kontak tentang kebijakan privasi syarat ketentuan kembali berikutnya sebelumnya tutup cari halaman semua".split(" "),
  es: "y el los las del con para por una uno que más como pero sus este esta estos estas también desde hasta sobre entre cuando según inicio guías guía temas tema minutos lectura actualizado actualizada publicado contenido índice volver siguiente anterior leer cerrar buscar página aquí todas todos nuestra nuestro".split(" "),
};

/** The text of a rendered English page outside the article text: what its theme wrote. */
/** Elements marked translate="no" (a brand's own-language name, e.g. QULEN = "Quelle des Lernens") stay as written. */
const NO_TR = /<(\w+)\b[^>]*\btranslate="no"[^>]*>[\s\S]*?<\/\1>/gi;

export function themeText(html) {
  return String(html)
    .replace(NO_TR, " ")
    .replace(/<!--engine-content-->[\s\S]*?<!--\/engine-content-->/g, " ")
    .replace(/<script\b[\s\S]*?<\/script\b[^>]*>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style\b[^>]*>/gi, " ")
    .replace(/<head\b[\s\S]*?<\/head>/i, " ")
    .replace(/<[^>]*\b(?:aria-label|title|alt|placeholder)="([^"]*)"[^>]*>/g, " $1 ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ");
}

/**
 * The same theme text as themeText(), one entry per HTML text node (and per aria-label/title/alt/placeholder). The theme
 * translator replaces text inside a node, so keys collected per node always match; pieces collected from themeText()
 * could swallow punctuation from the next node ("Hinweise zur Pflanzensicherheit ." around a link) and never match.
 */
export function themeNodes(html) {
  return String(html)
    .replace(/<!--engine-content-->[\s\S]*?<!--\/engine-content-->/g, "\u0000")
    .replace(/<script\b[\s\S]*?<\/script\b[^>]*>/gi, "\u0000")
    .replace(/<style\b[\s\S]*?<\/style\b[^>]*>/gi, "\u0000")
    .replace(/<head\b[\s\S]*?<\/head>/i, "\u0000")
    .replace(/<[^>]*\b(?:aria-label|title|alt|placeholder)="([^"]*)"[^>]*>/g, "\u0000$1\u0000")
    .replace(/<[^>]+>/g, "\u0000")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .split(/\u0000|\n/)
    .map((x) => x.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

/**
 * Like themeNodes(), but keeps the text nodes of one block together: inline tags (span, em, strong, a …) do not end a
 * group. A heading such as "Queso, kéfir <span>y</span> bollería" is three text nodes — each one alone may hold no
 * tell-tale foreign word ("Queso, kéfir"), yet check.mjs reads the joined line and finds "y" (qkb.es, 29 Nov 2026).
 * The translator works per text node, so each node of a foreign group must be in the list.
 */
const INLINE = /^<\/?(?:a|abbr|b|bdi|bdo|cite|code|data|dfn|em|i|kbd|mark|q|s|samp|small|span|strong|sub|sup|time|u|var|wbr)\b/i;
export function themeGroups(html) {
  return String(html)
    .replace(NO_TR, "\u0000")
    .replace(/<!--engine-content-->[\s\S]*?<!--\/engine-content-->/g, "\u0000")
    .replace(/<script\b[\s\S]*?<\/script\b[^>]*>/gi, "\u0000")
    .replace(/<style\b[\s\S]*?<\/style\b[^>]*>/gi, "\u0000")
    .replace(/<head\b[\s\S]*?<\/head>/i, "\u0000")
    .replace(/<[^>]*\b(?:aria-label|title|alt|placeholder)="([^"]*)"[^>]*>/g, "\u0000$1\u0000")
    .replace(/<[^>]+>/g, (t) => (INLINE.test(t) ? "\u0001" : "\u0000"))
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .split(/\u0000|\n/)
    .map((g) => g.split("\u0001").map((x) => x.replace(/\s+/g, " ").trim()).filter(Boolean))
    .filter((g) => g.length);
}

/** Foreign words left in an English page's own (theme) text, with a little context each. */
const ARTICLES = new Set(["el", "la", "los", "las"]);

export function leftovers(html, lang, allow = []) {
  const words = new Set(FOREIGN[lang] || []);
  const keep = new Set(allow.map((w) => w.toLowerCase()));
  const text = themeText(html).replace(/\s+/g, " ");
  const hits = [];
  const toks = [...text.matchAll(/[\p{L}]+/gu)];
  const cap = (t) => Boolean(t) && /^\p{Lu}/u.test(t[0]);
  const name = (t) => cap(t) && !words.has(t[0].toLowerCase());
  const gap = (a, b) => text.slice(a.index + a[0].length, b.index);
  toks.forEach((m, i) => {
    const w = m[0].toLowerCase();
    if (!words.has(w) || keep.has(w)) return;
    const prev = toks[i - 1], next = toks[i + 1];
    // Proper names are not leftovers (pab.lat, rough.lat, velnixo.de, 29 Nov 2026):
    // "El Niño", "El Chepe", "La Paz" — an article glued to a capitalised name;
    if (ARTICLES.has(w) && cap(m) && name(next) && gap(m, next) === " ") return;
    // "Rosa del Inca" — a lowercase connective between two capitalised names;
    if (!cap(m) && name(prev) && name(next) && gap(prev, m) === " " && gap(m, next) === " ") return;
    // "pumps, Allen keys" — a capitalised word in the middle of a list is a name, not the German "allen".
    if (cap(m) && prev && /^\p{Ll}/u.test(prev[0]) && gap(prev, m) === ", ") return;
    hits.push(text.slice(Math.max(0, m.index - 30), m.index + 30).trim());
  });
  return hits;
}
