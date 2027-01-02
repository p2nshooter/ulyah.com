// The portal in every site's build (owner, 1 and 2 Jan 2027: „buatkan portal admin & portal pembaca di semua website artikel … dan
// komentar di setiap artikel“). Everything here is static: the reader page in the site's own design, the administration page, the
// comment section under each article and /artikel.json, the list of articles the portal Worker (sites/_portal) checks against.
import { esc } from "./lib/markdown.mjs";

const KATA = {
  de: {
    masuk: "Anmelden", akun: "Mein Konto", bar: "Konto und Sprache", judul: "Mein Konto", desk: (n) => `Kostenloses Leserkonto bei ${n}: Artikel merken, Lesefortschritt behalten, Themen folgen und Kommentare schreiben, ohne E-Mail-Adresse.`,
    lead: "Artikel merken, dort weiterlesen, wo zuletzt Schluss war, Themen folgen und mitreden: Ein Konto genügt, eine E-Mail-Adresse ist nicht nötig.", noscript: "Für das Konto muss JavaScript im Browser eingeschaltet sein. Alle Artikel lassen sich auch ohne Konto lesen.",
    kom: "Kommentare", komLead: "Fragen, Ergänzungen und eigene Erfahrungen sind willkommen. Zum Schreiben genügt ein kostenloses Konto ohne E-Mail-Adresse; die Redaktion liest jeden Beitrag, bevor er erscheint.", privasi: "Datenschutzhinweise",
  },
  es: {
    masuk: "Entrar", akun: "Mi cuenta", bar: "Cuenta e idioma", judul: "Mi cuenta", desk: (n) => `Cuenta de lector gratuita en ${n}: guardar artículos, seguir leyendo donde lo dejaste, elegir temas y escribir comentarios, sin correo electrónico.`,
    lead: "Guardar artículos, seguir leyendo donde se dejó, elegir temas y participar: basta una cuenta, sin correo electrónico.", noscript: "Para la cuenta hace falta tener JavaScript activado en el navegador. Todos los artículos se pueden leer sin cuenta.",
    kom: "Comentarios", komLead: "Las preguntas, los datos y las experiencias propias son bienvenidos. Para escribir basta una cuenta gratuita sin correo electrónico; la redacción lee cada comentario antes de publicarlo.", privasi: "Política de privacidad",
  },
  en: {
    masuk: "Sign in", akun: "My account", bar: "Account and language", judul: "My account", desk: (n) => `A free reader account at ${n}: save articles, pick up where you left off, follow topics and write comments, without an e-mail address.`,
    lead: "Save articles, pick up where you left off, follow topics and join the conversation: one account is enough, and no e-mail address is needed.", noscript: "The account needs JavaScript switched on in your browser. Every article can be read without an account.",
    kom: "Comments", komLead: "Questions, additions and your own experience are welcome. A free account without an e-mail address is all you need; the editors read every comment before it appears.", privasi: "Privacy policy",
  },
};
const kata = (lang) => KATA[lang] || KATA.en;
const ORANG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="vertical-align:-3px"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/></svg>';

/** The sign-in link at the top of every page; it reads "My account" for a signed-in reader without asking any server. */
export const tautanMasuk = (lang, en) =>
  `<a class="engine-masuk" href="${en ? "/en" : ""}/portal/">${ORANG} <span data-k="${esc(kata(lang).akun)}">${esc(kata(lang).masuk)}</span></a>` +
  `<script>/(?:^|; )engine_baca=1/.test(document.cookie)&&(function(s){s.textContent=s.dataset.k})(document.querySelector(".engine-masuk span"))</script>`;
export const labelBar = (lang) => kata(lang).bar;

/* ── privacy ── */
const RAHASIA = /^(?:datenschutz|politica-de-privacidad|privacidad|privacy-policy|privacy|kebijakan-privasi)$/, KUKI = /^(?:cookie-richtlinie|politica-de-cookies|cookie-policy|kebijakan-cookie)$/;
const TEKS = {
  de: {
    rahasia: `<h2 id="konto">Konto und Kommentare</h2>
<p>Alle Artikel sind ohne Konto lesbar. Wer ein Konto anlegt, gibt einen Benutzernamen und einen angezeigten Namen an; nach einer E-Mail-Adresse, einem Geburtsdatum oder einer Telefonnummer fragen wir nicht. Das Passwort wird schon im Browser umgerechnet und gelangt nie zu uns; gespeichert wird nur ein Prüfwert, aus dem es sich nicht ablesen lässt.</p>
<p>Zum Konto speichern wir: das Datum der Anlage und der letzten Anmeldung, die gemerkten Artikel, den Leseverlauf, die gewählten Themen und die eigenen Kommentare. Kommentare erscheinen mit dem angezeigten Namen, sobald die Redaktion sie freigegeben hat. Ohne Konto bleibt der Leseverlauf allein im eigenen Browser.</p>
<p>Zweck ist der Betrieb des Kontos (Art. 6 Abs. 1 lit. b DSGVO). Gegen massenhafte Anmeldeversuche zählen wir Zugriffe mit einem verschlüsselten Kennwert des Internetanschlusses, der nach zwei Tagen gelöscht wird (Art. 6 Abs. 1 lit. f DSGVO). Die Daten liegen bei unserem Hoster Cloudflare; wir verkaufen sie nicht und verwenden sie nicht für Werbung.</p>
<p>Unter „Mein Konto“ lassen sich alle gespeicherten Daten jederzeit als Datei herunterladen und das Konto samt Verlauf und Kommentaren sofort und endgültig löschen.</p>`,
    kuki: `<h2 id="konto">Cookies des Leserkontos</h2>
<p>Nur wer sich anmeldet, bekommt zwei technisch notwendige Cookies: eines hält die Anmeldung bis zu 60 Tage, das andere zeigt der Seite nur an, dass jemand angemeldet ist. Beide verschwinden beim Abmelden. Der Leseverlauf ohne Konto steht im lokalen Speicher des eigenen Browsers und wird nicht übertragen.</p>`,
  },
  es: {
    rahasia: `<h2 id="cuenta">Cuenta y comentarios</h2>
<p>Todos los artículos se pueden leer sin cuenta. Quien crea una indica un usuario y un nombre visible; no pedimos correo electrónico, fecha de nacimiento ni teléfono. La contraseña se transforma en el propio navegador y nunca nos llega; solo se guarda un valor de comprobación del que no se puede deducir.</p>
<p>De cada cuenta guardamos la fecha de creación y de la última entrada, los artículos guardados, el historial de lectura, los temas elegidos y los comentarios propios. Los comentarios aparecen con el nombre visible cuando la redacción los aprueba. Sin cuenta, el historial se queda solo en el propio navegador.</p>
<p>La finalidad es prestar el servicio de la cuenta (art. 6.1.b RGPD). Para frenar los intentos masivos de acceso contamos las peticiones con un código cifrado de la conexión que se borra a los dos días (art. 6.1.f RGPD). Los datos se alojan en Cloudflare, nuestro proveedor; no los vendemos ni los usamos para publicidad.</p>
<p>En «Mi cuenta» se pueden descargar en cualquier momento todos los datos guardados y eliminar la cuenta con su historial y sus comentarios, de inmediato y para siempre.</p>`,
    kuki: `<h2 id="cuenta">Cookies de la cuenta de lector</h2>
<p>Solo quien entra en su cuenta recibe dos cookies técnicamente necesarias: una mantiene la sesión hasta 60 días y la otra solo indica a la página que hay una sesión abierta. Las dos desaparecen al salir. El historial de lectura sin cuenta se queda en el almacenamiento local del propio navegador y no se envía.</p>`,
  },
  en: {
    rahasia: `<h2 id="account">Account and comments</h2>
<p>Every article can be read without an account. If you create one, you give a user name and a display name; we do not ask for an e-mail address, a date of birth or a phone number. Your password is transformed in your own browser and never reaches us; we keep only a check value from which it cannot be read.</p>
<p>With the account we store the dates it was created and last used, your saved articles, your reading history, the topics you chose and your own comments. Comments appear under your display name once the editors have approved them. Without an account your reading history stays in your own browser only.</p>
<p>We use these data to provide the account (Art. 6(1)(b) GDPR where it applies). To stop mass sign-in attempts we count requests with an encrypted code of the internet connection, which is deleted after two days (Art. 6(1)(f) GDPR). The data are held by our host, Cloudflare; we do not sell them or use them for advertising.</p>
<p>Under “My account” you can download everything stored at any time and delete the account with its history and comments at once and for good.</p>`,
    kuki: `<h2 id="account">Cookies of the reader account</h2>
<p>Only readers who sign in receive two strictly necessary cookies: one keeps you signed in for up to 60 days, the other merely tells the page that somebody is signed in. Both disappear when you sign out. Without an account, your reading history stays in your own browser's local storage and is not sent to us.</p>`,
  },
};
/** What the legal pages say about the account; "" for every other page. */
export function tambahanHukum(nama, lang) {
  const t = TEKS[lang] || TEKS.en;
  return RAHASIA.test(nama) ? `\n${t.rahasia}` : KUKI.test(nama) ? `\n${t.kuki}` : "";
}
export const halamanRahasia = (pages) => pages.find((p) => RAHASIA.test(p.slug) || RAHASIA.test(p.file.replace(/\.md$/, "")))?.url || "";

/* ── pages ── */
/** The reader's page as the theme's own page type gets it. */
export function halamanPembaca(ed, asset) {
  const k = kata(ed.site.lang), rahasia = halamanRahasia(ed.pages);
  return {
    file: "__portal", slug: "portal", url: `${ed.en ? "/en" : ""}/portal/`, title: k.judul, description: k.desk(ed.site.name), headings: [], words: 0, generated: true,
    html: `<link rel="stylesheet" href="${asset("engine-akun.css")}">\n<div class="engine-akun engine-portal" data-engine-portal data-edisi="${ed.en ? "en" : ""}" data-privasi="${esc(rahasia)}" data-privasi-nama="${esc(k.privasi)}"><p>${esc(k.lead)}</p><noscript><p>${esc(k.noscript)}</p></noscript></div>`,
  };
}
/** The comment section of one article; `slug` is the original article's, so both language editions share one conversation. */
export const bagianKomentar = (slug, lang, en, asset) => {
  const k = kata(lang);
  return `<link rel="stylesheet" href="${asset("engine-akun.css")}">\n<section class="engine-akun engine-komentar" id="kommentare" data-engine-komentar="${esc(slug)}" data-portal="${en ? "/en" : ""}/portal/" aria-labelledby="kommentare-t">` +
    `<div class="engine-komentar__kepala"><h2 id="kommentare-t">${esc(k.kom)}<span class="engine-komentar__jumlah"></span></h2><div class="engine-komentar__aksi"></div></div>` +
    `<div class="engine-komentar__isi"><p>${esc(k.komLead)}</p></div></section>`;
};
export function pasangKomentar(html, bagian) {
  const at = html.lastIndexOf("</main>");
  return at > -1 ? `${html.slice(0, at)}${bagian}\n${html.slice(at)}` : html.replace(/<\/body>/, `${bagian}\n</body>`);
}

/** The site's colour, darkened until white text on it is easy to read (4.5:1). */
export function aksen(hex) {
  let c = (/^#([0-9a-f]{6})$/i.exec(hex || "")?.[1].match(/../g) || ["1d", "24", "30"]).map((x) => parseInt(x, 16));
  const terang = (a) => { const [r, g, b] = a.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  while (1.05 / (terang(c) + 0.05) < 4.5) c = c.map((v) => Math.floor(v * 0.92));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}
export const halamanKelola = ({ site, domain, favicon, asset }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Administration · ${esc(site.name)}</title>
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="${aksen(site.themeColor)}">
<link rel="icon" href="${favicon}" type="image/svg+xml">
<link rel="stylesheet" href="${asset("engine-admin.css")}">
<style>:root{--ac:${aksen(site.themeColor)}}</style>
</head>
<body>
<div id="kelola" data-situs="${esc(domain)}" data-nama="${esc(site.name)}" data-ikon="${esc(favicon)}"></div>
<noscript><p style="padding:24px">This page needs JavaScript.</p></noscript>
<script src="${asset("engine-admin.js")}" defer></script>
</body>
</html>
`;

/** /artikel.json: what the portal and its Worker know about the articles. */
export function daftarArtikel(primary, second) {
  const satu = (a, asli) => ({ s: asli, t: a.title, u: a.url, k: a.category, d: a.date, e: a.updated, w: a.words, m: a.minutes, ...(a.image ? { f: a.image } : {}) });
  const topik = (ed) => ed.categories.filter((c) => c.articles.length).map((c) => ({ s: c.slug, n: c.name, u: c.url }));
  const diperbarui = [...primary.articles, ...(second?.articles || [])].map((a) => a.updated).sort().at(-1) || "";
  return JSON.stringify({
    n: primary.site.name, l: primary.site.lang, u: diperbarui, j: primary.scheduled.length, k: topik(primary), a: primary.articles.map((a) => satu(a, a.slug)),
    ...(second ? { ke: topik(second), en: second.articles.map((a) => satu(a, a.original)) } : {}),
  });
}
export const KEPALA = [
  "/portal/*", "  X-Robots-Tag: noindex",
  "/en/portal/*", "  X-Robots-Tag: noindex",
  "/portal/admin/*", "  X-Frame-Options: DENY", "  Referrer-Policy: no-referrer",
  "  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
];
export const ALIH = "/admin /portal/admin/ 302\n/admin/ /portal/admin/ 302\n/login /portal/ 302\n/login/ /portal/ 302\n";
export const diPortal = (path) => /^(?:\/en)?\/portal\//.test(path);
