// KOLEKTA — "Lemari kaca" (the vitrine).
//
// An old glass cabinet in a quiet auction room: brass corners, oxblood velvet,
// a pocket watch still ticking, a coin turning in the lamplight, a stamp with
// its teeth intact, and the gavel that waits for the last bid. The site reads
// like a catalogue: every guide is a numbered lot, every topic a shelf. All
// classes here (vit-, lot-, shelf-) are KOLEKTA's own.

/** Every Indonesian word the theme prints, with its English twin (theme/en.json is generated from this list). */
export const UI = [
  ["Lewati ke konten", "Skip to content"],
  ["Beranda", "Home"],
  ["Navigasi utama", "Main navigation"],
  ["Buka navigasi", "Open navigation"],
  ["Jelajahi", "Browse"],
  ["Rak koleksi", "Collection shelves"],
  ["Seputar KOLEKTA", "About KOLEKTA"],
  ["Remah roti", "Breadcrumb"],
  ["Katalog untuk para pencinta benda lama", "A catalogue for lovers of old things"],
  ["Setiap benda menyimpan cerita. Kami membantu Anda membacanya.", "Every object holds a story. We help you read it."],
  ["Buka katalog", "Open the catalogue"],
  ["Tentang redaksi", "About the editors"],
  ["Enam rak pembahasan", "Six shelves of topics"],
  ["Pilih rak yang ingin Anda telusuri", "Choose the shelf you want to explore"],
  ["Katalog terbaru", "Latest in the catalogue"],
  ["Ulasan yang baru masuk lemari", "Notes just added to the cabinet"],
  ["Artikel pertama sedang disiapkan redaksi.", "The editors are preparing the first articles."],
  ["Setiap ulasan kami tulis dan periksa dengan teliti, jadi katalog ini akan terisi bertahap. Sementara itu, Anda dapat membaca cara kerja kami di halaman Pedoman Redaksi.", "We write and check every note with care, so this catalogue will fill up step by step. Meanwhile, you can read how we work on our Editorial Guidelines page."],
  ["Rak ini masih kosong.", "This shelf is still empty."],
  ["Ulasan untuk topik ini sedang ditulis dan akan dipajang di sini begitu terbit.", "Notes on this topic are being written and will be displayed here as soon as they are published."],
  ["Catatan kolektor", "A collector's note"],
  ["Lima hal yang perlu diperiksa sebelum menawar", "Five things to check before you bid"],
  ["Kondisi", "Condition"],
  ["Lihat benda secara langsung atau minta foto detail: retak, tambalan, bagian yang diganti, dan bekas perbaikan.", "See the object in person or ask for detailed photos: cracks, repairs, replaced parts and signs of restoration."],
  ["Asal-usul", "Provenance"],
  ["Tanyakan riwayat kepemilikan dan dokumen pendukungnya. Benda tanpa cerita yang dapat diperiksa patut dicermati lebih hati-hati.", "Ask about the ownership history and supporting documents. An object with no story that can be checked deserves a closer look."],
  ["Biaya tambahan", "Extra costs"],
  ["Harga palu belum tentu harga akhir. Periksa premi pembeli, pajak, biaya pengiriman, dan biaya administrasi.", "The hammer price is not always the final price. Check the buyer's premium, taxes, shipping and administration fees."],
  ["Syarat lelang", "Auction terms"],
  ["Baca aturan penyelenggara: uang jaminan, batas waktu pelunasan, dan apakah benda dijual apa adanya.", "Read the organiser's rules: the deposit, the payment deadline and whether objects are sold as seen."],
  ["Batas pribadi", "Your own limit"],
  ["Tentukan harga tertinggi sebelum lelang dimulai dan patuhi, agar suasana ruang lelang tidak mengambil keputusan untuk Anda.", "Set your highest price before the auction starts and stick to it, so the atmosphere in the room does not decide for you."],
  ["Lemari lengkap", "The complete cabinet"],
  ["Semua ulasan, rak demi rak", "Every note, shelf by shelf"],
  ["ulasan", "notes"],
  ["Lot", "Lot"],
  ["Kartu katalog", "Catalogue card"],
  ["Rak", "Shelf"],
  ["Terbit", "Published"],
  ["Diperbarui", "Updated"],
  ["Waktu baca", "Reading time"],
  ["Penulis", "Author"],
  ["Daftar isi", "Contents"],
  ["Terakhir ditinjau", "Last reviewed"],
  ["Catatan redaksi.", "Editor's note."],
  ["KOLEKTA menyajikan informasi umum tentang benda koleksi dan lelang. Tulisan ini bukan penilaian harga, bukan sertifikat keaslian, dan bukan nasihat investasi. Untuk benda bernilai tinggi, mintalah pendapat penilai atau ahli yang berwenang dan bacalah syarat lelang secara lengkap.", "KOLEKTA provides general information about collectable objects and auctions. This note is not a valuation, not a certificate of authenticity and not investment advice. For valuable objects, ask an authorised appraiser or expert and read the auction terms in full."],
  ["Dari lemari yang sama", "From the same cabinet"],
  ["Ulasan lain yang layak dibaca", "Other notes worth reading"],
  ["panduan kolektor", "a collector's guide"],
  ["Halaman tidak ditemukan", "Page not found"],
  ["Lot ini sudah tidak ada di lemari", "This lot is no longer in the cabinet"],
  ["Halaman yang Anda cari tidak tersedia atau sudah dipindahkan. Silakan telusuri salah satu rak berikut:", "The page you are looking for is not available or has moved. Please browse one of these shelves:"],
  ["Halaman yang Anda cari tidak ada di KOLEKTA.", "The page you were looking for is not on KOLEKTA."],
  ["Informasi umum tentang benda koleksi dan lelang, bukan nasihat profesional, penilaian harga, atau nasihat investasi.", "General information about collectables and auctions, not professional advice, a valuation or investment advice."],
];
/** Counted words ("3 ulasan", "7 menit baca"): English singular and plural, written to en.json as patterns. */
export const COUNT = { "menit baca": ["min read", "min read"], "menit": ["min", "min"], ulasan: ["note", "notes"] };
const T = new Set(UI.map(([id]) => id));
const t = (s) => {
  if (!T.has(s)) throw new Error(`KOLEKTA theme: "${s}" is missing from UI`);
  return s;
};
const lotNo = (n) => String(n).padStart(3, "0");

const ICONS = {
  guci: `<path d="M18 6h12M20 6c0 4-6 6-6 14 0 10 4 16 10 22 6-6 10-12 10-22 0-8-6-10-6-14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M15 20h18M16 30h16" stroke="currentColor" stroke-width="1.6"/><path d="M20 25c2-2 6-2 8 0" fill="none" stroke="currentColor" stroke-width="1.6"/>`,
  koin: `<circle cx="22" cy="24" r="15" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="22" cy="24" r="10.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 2"/><path d="M19 19h5a3 3 0 0 1 0 6h-5v6M19 25h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M38 14v20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
  palu: `<rect x="10" y="10" width="18" height="10" rx="2" transform="rotate(-35 19 15)" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M24 20l14 16" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M8 42h22" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><rect x="11" y="36" width="16" height="6" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/>`,
  kaca: `<circle cx="20" cy="20" r="12" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M29 29l11 11" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><path d="M14 18a7 7 0 0 1 6-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
  lemari: `<rect x="9" y="5" width="30" height="38" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M9 17h30M9 29h30M24 5v38" stroke="currentColor" stroke-width="1.6"/><circle cx="21" cy="23" r="1.4" fill="currentColor"/><circle cx="27" cy="23" r="1.4" fill="currentColor"/><path d="M12 43v3M36 43v3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
  jam: `<circle cx="24" cy="27" r="15" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M24 27v-8M24 27l6 4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M21 8h6M24 8v4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="6" r="2" fill="none" stroke="currentColor" stroke-width="1.6"/>`,
};
const icon = (name, cls = "vit-icon") =>
  `<svg class="${cls}" viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.guci}</svg>`;

/** Perforated stamp edge as a path of small circles cut out by a mask. */
const stampHoles = (x, y, w, h, r = 3.2, step = 11) => {
  const out = [];
  for (let i = x; i <= x + w; i += step) out.push(`<circle cx="${i}" cy="${y}" r="${r}"/>`, `<circle cx="${i}" cy="${y + h}" r="${r}"/>`);
  for (let j = y + step; j < y + h; j += step) out.push(`<circle cx="${x}" cy="${j}" r="${r}"/>`, `<circle cx="${x + w}" cy="${j}" r="${r}"/>`);
  return out.join("");
};

/** The vitrine: glass cabinet with brass corners; inside a watch, a spinning coin, a stamp and a vase; a gavel strikes the block. */
const vitrine = () => `<svg class="vit-scene" viewBox="0 0 600 460" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="vitVelvet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d2a33"/><stop offset="1" stop-color="#3e1017"/></linearGradient>
    <linearGradient id="vitBrass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d58e"/><stop offset=".5" stop-color="#c39143"/><stop offset="1" stop-color="#8a6022"/></linearGradient>
    <linearGradient id="vitGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".22"/><stop offset=".45" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#ffffff" stop-opacity=".1"/></linearGradient>
    <radialGradient id="vitLamp" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></radialGradient>
    <linearGradient id="vitWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b3f22"/><stop offset="1" stop-color="#3a2112"/></linearGradient>
    <mask id="vitPerf"><rect x="0" y="0" width="600" height="460" fill="#fff"/><g fill="#000">${stampHoles(300, 214, 92, 112)}</g></mask>
  </defs>
  <rect width="600" height="460" fill="#24100f"/>
  <path d="M120 0h360l-60 120H180z" fill="url(#vitLamp)" class="vit-lamp"/>
  <rect x="70" y="60" width="400" height="330" rx="6" fill="url(#vitVelvet)"/>
  <path d="M70 200h400M70 330h400" stroke="#2b0c11" stroke-width="6"/>
  <path d="M70 196h400M70 326h400" stroke="url(#vitBrass)" stroke-width="3"/>
  <g class="vit-vase">
    <path d="M128 196c4-20-18-28-18-58 0-22 14-30 26-34h12c12 4 26 12 26 34 0 30-22 38-18 58z" fill="#e9e2cf" stroke="#9c8b68" stroke-width="2"/>
    <path d="M114 150h66M118 170h58" stroke="#2f5d8a" stroke-width="5"/>
    <path d="M128 132c8-6 20-6 28 0M130 160c6 4 18 4 24 0" fill="none" stroke="#2f5d8a" stroke-width="2.4"/>
    <rect x="128" y="96" width="30" height="10" rx="3" fill="#e9e2cf" stroke="#9c8b68" stroke-width="2"/>
  </g>
  <g class="vit-watch">
    <path d="M280 96c0-10 20-10 20 0" fill="none" stroke="url(#vitBrass)" stroke-width="4"/>
    <circle cx="290" cy="146" r="46" fill="url(#vitBrass)"/>
    <circle cx="290" cy="146" r="38" fill="#fbf6e9" stroke="#8a6022" stroke-width="2"/>
    ${Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `<path d="M${(290 + Math.sin(a) * 31).toFixed(1)} ${(146 - Math.cos(a) * 31).toFixed(1)}L${(290 + Math.sin(a) * 35).toFixed(1)} ${(146 - Math.cos(a) * 35).toFixed(1)}" stroke="#3b2a1a" stroke-width="${i % 3 ? 1.4 : 2.6}"/>`; }).join("")}
    <path d="M290 146v-20" stroke="#3b2a1a" stroke-width="3" stroke-linecap="round"/>
    <g class="vit-watch__hand" style="transform-origin:290px 146px"><path d="M290 150v-30" stroke="#7d2a33" stroke-width="1.6" stroke-linecap="round"/></g>
    <circle cx="290" cy="146" r="3" fill="#3b2a1a"/>
  </g>
  <g class="vit-coin" style="transform-origin:410px 150px">
    <circle cx="410" cy="150" r="34" fill="url(#vitBrass)" stroke="#8a6022" stroke-width="2"/>
    <circle cx="410" cy="150" r="26" fill="none" stroke="#fff3c9" stroke-width="1.4" stroke-dasharray="3 3"/>
    <path d="M400 138c6-6 16-6 20 2s-4 14-10 14c4 2 4 8-2 10" fill="none" stroke="#6a4512" stroke-width="3" stroke-linecap="round"/>
  </g>
  <g class="vit-stamp">
    <rect x="300" y="214" width="92" height="112" fill="#f6efdc" mask="url(#vitPerf)"/>
    <rect x="310" y="224" width="72" height="80" fill="#2f6b5a"/>
    <path d="M318 290l16-26 12 16 10-12 18 22z" fill="#cfe3c2"/>
    <circle cx="364" cy="244" r="8" fill="#f3d58e"/>
    <text x="346" y="320" font-family="Georgia, serif" font-size="11" fill="#5a1a22" text-anchor="middle">25 sen</text>
  </g>
  <g class="vit-book">
    <rect x="110" y="250" width="130" height="70" rx="3" fill="#5f7563"/>
    <rect x="116" y="244" width="130" height="70" rx="3" fill="#7b9180" stroke="#3b4e40" stroke-width="2"/>
    <path d="M132 262h96M132 274h70M132 286h84" stroke="#e7efe4" stroke-width="3" stroke-linecap="round"/>
  </g>
  <rect x="70" y="60" width="400" height="330" fill="url(#vitGlass)" class="vit-shine"/>
  <rect x="70" y="60" width="400" height="330" rx="6" fill="none" stroke="url(#vitBrass)" stroke-width="8"/>
  ${[[70, 60], [470, 60], [70, 390], [470, 390]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="url(#vitBrass)"/>`).join("")}
  <rect x="40" y="394" width="560" height="66" fill="url(#vitWood)"/>
  <g class="vit-block"><rect x="470" y="372" width="96" height="24" rx="4" fill="#3a2112" stroke="#c39143" stroke-width="2"/></g>
  <g class="vit-gavel" style="transform-origin:560px 330px">
    <path d="M560 330L500 352" stroke="#7a4a26" stroke-width="9" stroke-linecap="round"/>
    <rect x="474" y="334" width="44" height="30" rx="6" transform="rotate(-20 496 349)" fill="#8b5530" stroke="#c39143" stroke-width="3"/>
  </g>
  <g class="vit-tap" fill="none" stroke="#f3d58e" stroke-width="2" stroke-linecap="round"><path d="M470 360l-12-8M474 350l-6-12M486 348l0-12"/></g>
  <g class="vit-dust" fill="#ffe7a8">${[[200, 90], [250, 60], [330, 80], [380, 50], [420, 100]].map(([x, y], i) => `<circle style="--d:${i * 0.9}s" cx="${x}" cy="${y}" r="1.8"/>`).join("")}</g>
</svg>`;

function layout(ctx, meta, body, kind = "") {
  const { site, categories, esc } = ctx;
  const footLinks = [...site.menu, ...site.legal].filter((m, i, all) => all.findIndex((x) => x.href === m.href) === i);
  return `<!doctype html>
<html lang="${site.lang}">
<head>
${ctx.head(meta)}
</head>
<body class="vit vit--${kind}">
<a class="vit-skip" href="#konten">${t("Lewati ke konten")}</a>
<header class="vit-mast">
  <div class="vit-mast__in">
    <a class="vit-brand" href="/" aria-label="${esc(site.name)} — ${t("Beranda")}">
      <svg class="vit-brand__seal" viewBox="0 0 52 52" width="46" height="46" aria-hidden="true" focusable="false"><circle cx="26" cy="26" r="24" fill="#5a1a22" stroke="#c39143" stroke-width="2.5"/><circle cx="26" cy="26" r="18" fill="none" stroke="#e0b867" stroke-width="1" stroke-dasharray="2 2.5"/><path d="M19 15v22M19 26l11-11M22 24l9 13" stroke="#f3d58e" stroke-width="3" stroke-linecap="round" fill="none"/></svg>
      <span class="vit-brand__words"><span class="vit-brand__name">${esc(site.name)}</span><span class="vit-brand__sub">${esc(site.expansion)}</span></span>
    </a>
    <button class="vit-menu" type="button" aria-expanded="false" aria-controls="vit-nav" aria-label="${t("Buka navigasi")}"><span aria-hidden="true" class="vit-menu__icon"></span><span class="vit-menu__word">${t("Jelajahi")}</span></button>
  </div>
  <nav id="vit-nav" class="vit-nav" aria-label="${t("Navigasi utama")}">
    <ul>
      <li><a href="/">${t("Beranda")}</a></li>
      ${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("\n      ")}
      ${site.menu.map((m) => `<li class="vit-nav__aside"><a href="${m.href}">${esc(m.label)}</a></li>`).join("\n      ")}
    </ul>
  </nav>
</header>
<main id="konten" class="vit-main">
${body}
</main>
<footer class="vit-foot">
  <div class="vit-foot__in">
    <section class="vit-foot__brand">
      <p class="vit-foot__name">${esc(site.name)}</p>
      <p class="vit-foot__sub">${esc(site.expansion)}</p>
      <p>${esc(site.description)}</p>
    </section>
    <nav aria-label="${t("Rak koleksi")}">
      <p class="vit-foot__title">${t("Rak koleksi")}</p>
      <ul>${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("")}</ul>
    </nav>
    <nav aria-label="${t("Seputar KOLEKTA")}">
      <p class="vit-foot__title">${t("Seputar KOLEKTA")}</p>
      <ul>${footLinks.map((m) => `<li><a href="${m.href}">${esc(m.label)}</a></li>`).join("")}</ul>
    </nav>
  </div>
  <div class="vit-foot__base">
    <p>© ${new Date().getFullYear()} ${esc(site.name)} · ${esc(site.domain)}</p>
    <p>${t("Informasi umum tentang benda koleksi dan lelang, bukan nasihat profesional, penilaian harga, atau nasihat investasi.")}</p>
  </div>
</footer>
${ctx.tail()}
</body>
</html>`;
}

const crumbs = (ctx, items) =>
  `<nav class="vit-crumbs" aria-label="${t("Remah roti")}"><ol>${items
    .map((it, i) => (i === items.length - 1 || !it.href ? `<li><span aria-current="page">${ctx.esc(it.name)}</span></li>` : `<li><a href="${it.href}">${ctx.esc(it.name)}</a></li>`))
    .join("")}</ol></nav>`;

/** A lot card: number, shelf, title, summary, date and reading time. */
const lot = (ctx, a, n, extra = "") => `<article class="lot ${extra}">
  <a class="lot__link" href="${a.url}">
    <span class="lot__no"><span>${t("Lot")}</span> ${lotNo(n)}</span>
    <span class="lot__shelf">${icon(a.cat.icon, "lot__icon")}${ctx.esc(a.cat.name)}</span>
    <h3 class="lot__title">${ctx.esc(a.title)}</h3>
    <p class="lot__sum">${ctx.esc(a.description)}</p>
    <span class="lot__meta"><time datetime="${a.date}">${a.dateLabel}</time> · <span>${a.minutes} menit baca</span></span>
  </a>
</article>`;

const emptyCase = (title, text) => `<div class="vit-empty" role="status">
  <svg viewBox="0 0 64 64" width="58" height="58" aria-hidden="true" focusable="false"><rect x="8" y="6" width="48" height="52" rx="3" fill="#f8f3e8" stroke="#c39143" stroke-width="2"/><path d="M8 24h48M8 42h48" stroke="#c39143" stroke-width="1.5"/><circle cx="32" cy="15" r="4" fill="#5a1a22"/></svg>
  <p class="vit-empty__title">${title}</p>
  <p>${text}</p>
</div>`;

export function home(ctx) {
  const { site, articles, categories, esc } = ctx;
  const checks = [
    ["Kondisi", "Lihat benda secara langsung atau minta foto detail: retak, tambalan, bagian yang diganti, dan bekas perbaikan."],
    ["Asal-usul", "Tanyakan riwayat kepemilikan dan dokumen pendukungnya. Benda tanpa cerita yang dapat diperiksa patut dicermati lebih hati-hati."],
    ["Biaya tambahan", "Harga palu belum tentu harga akhir. Periksa premi pembeli, pajak, biaya pengiriman, dan biaya administrasi."],
    ["Syarat lelang", "Baca aturan penyelenggara: uang jaminan, batas waktu pelunasan, dan apakah benda dijual apa adanya."],
    ["Batas pribadi", "Tentukan harga tertinggi sebelum lelang dimulai dan patuhi, agar suasana ruang lelang tidak mengambil keputusan untuk Anda."],
  ];
  const body = `
<section class="vit-hero">
  <div class="vit-hero__in">
    <figure class="vit-hero__art">${vitrine()}</figure>
    <div class="vit-hero__text">
      <p class="vit-eyebrow">${t("Katalog untuk para pencinta benda lama")}</p>
      <h1 class="vit-hero__title">${t("Setiap benda menyimpan cerita. Kami membantu Anda membacanya.")}</h1>
      <p class="vit-hero__lead">${esc(site.tagline)}.</p>
      <p class="vit-hero__desc">${esc(site.description)}</p>
      <p class="vit-hero__actions">${articles[0] ? `<a class="vit-btn" href="${articles[0].url}">${t("Buka katalog")}</a>` : ""}<a class="vit-btn vit-btn--ghost" href="/tentang-kami/">${t("Tentang redaksi")}</a></p>
    </div>
  </div>
</section>

<section class="vit-shelves" aria-labelledby="vit-shelves-t">
  <header class="vit-title"><p class="vit-eyebrow">${t("Enam rak pembahasan")}</p><h2 id="vit-shelves-t">${t("Pilih rak yang ingin Anda telusuri")}</h2></header>
  <ol class="vit-shelves__list">
    ${categories.map((c, i) => `<li><a class="shelf" href="${c.url}">
      <span class="shelf__num" aria-hidden="true">${["I", "II", "III", "IV", "V", "VI"][i] || i + 1}</span>
      <span class="shelf__icon">${icon(c.icon)}</span>
      <span class="shelf__name">${esc(c.name)}</span>
      <span class="shelf__desc">${esc(c.description)}</span>
      <span class="shelf__count">${c.articles.length} ${t("ulasan")}</span>
    </a></li>`).join("\n    ")}
  </ol>
</section>

<section class="vit-lots" aria-labelledby="vit-lots-t">
  <header class="vit-title"><p class="vit-eyebrow">${t("Katalog terbaru")}</p><h2 id="vit-lots-t">${t("Ulasan yang baru masuk lemari")}</h2></header>
  ${articles.length ? `<div class="vit-lots__grid">${articles.slice(0, 9).map((a, i) => lot(ctx, a, articles.length - i, i === 0 ? "lot--lead" : "")).join("\n  ")}</div>` : emptyCase(t("Artikel pertama sedang disiapkan redaksi."), t("Setiap ulasan kami tulis dan periksa dengan teliti, jadi katalog ini akan terisi bertahap. Sementara itu, Anda dapat membaca cara kerja kami di halaman Pedoman Redaksi."))}
</section>

<section class="vit-note" aria-labelledby="vit-note-t">
  <div class="vit-note__card">
    <header><p class="vit-eyebrow">${t("Catatan kolektor")}</p><h2 id="vit-note-t">${t("Lima hal yang perlu diperiksa sebelum menawar")}</h2></header>
    <ol class="vit-note__list">
      ${checks.map(([h, p]) => `<li><h3>${t(h)}</h3><p>${t(p)}</p></li>`).join("\n      ")}
    </ol>
  </div>
</section>

${articles.length ? `<section class="vit-index" aria-labelledby="vit-index-t">
  <header class="vit-title"><p class="vit-eyebrow">${t("Lemari lengkap")}</p><h2 id="vit-index-t">${t("Semua ulasan, rak demi rak")}</h2></header>
  <div class="vit-index__cols">
    ${categories.filter((c) => c.articles.length).map((c) => `<section><h3><a href="${c.url}">${esc(c.name)}</a></h3><ul>${c.articles.map((a) => `<li><a href="${a.url}">${esc(a.title)}</a></li>`).join("")}</ul></section>`).join("\n    ")}
  </div>
</section>` : ""}`;
  return layout(ctx, { title: `${site.name}: ${site.expansion}`, description: site.description, path: "/" }, body, "home");
}

export function category(ctx, c) {
  const { esc, site } = ctx;
  const body = `
<header class="vit-shelfhead">
  ${crumbs(ctx, [{ name: t("Beranda"), href: "/" }, { name: c.name }])}
  <div class="vit-shelfhead__row"><span class="vit-shelfhead__icon">${icon(c.icon)}</span><h1>${esc(c.name)}</h1></div>
  <p class="vit-shelfhead__lead">${esc(c.description)}</p>
  <p class="vit-shelfhead__count">${c.articles.length} ${t("ulasan")}</p>
</header>
<section class="vit-lots vit-lots--shelf">
  ${c.articles.length ? `<div class="vit-lots__grid">${c.articles.map((a, i) => lot(ctx, a, c.articles.length - i)).join("\n  ")}</div>` : emptyCase(t("Rak ini masih kosong."), t("Ulasan untuk topik ini sedang ditulis dan akan dipajang di sini begitu terbit."))}
</section>`;
  return layout(
    ctx,
    {
      title: `${c.name}: ${t("panduan kolektor")}`,
      description: c.description,
      path: c.url,
      jsonld: [ctx.crumbs([{ name: t("Beranda"), path: "/" }, { name: c.name, path: c.url }]), { "@type": "CollectionPage", name: c.name, url: `${ctx.base}${c.url}`, inLanguage: site.lang }],
    },
    body,
    "shelf"
  );
}

export function article(ctx, a) {
  const { esc, site, base } = ctx;
  const toc = a.headings.filter((h) => h.level === 2);
  const body = `
<article class="vit-entry">
  <header class="vit-entry__head">
    ${crumbs(ctx, [{ name: t("Beranda"), href: "/" }, { name: a.cat.name, href: a.cat.url }, { name: a.title }])}
    <h1 class="vit-entry__title">${esc(a.title)}</h1>
    <p class="vit-entry__lead">${esc(a.description)}</p>
  </header>
  <div class="vit-entry__grid">
    <aside class="vit-card" aria-label="${t("Kartu katalog")}">
      <p class="vit-card__title">${t("Kartu katalog")}</p>
      <dl>
        <div><dt>${t("Rak")}</dt><dd><a href="${a.cat.url}">${esc(a.cat.name)}</a></dd></div>
        <div><dt>${t("Terbit")}</dt><dd><time datetime="${a.date}">${a.dateLabel}</time></dd></div>
        ${a.updated !== a.date ? `<div><dt>${t("Diperbarui")}</dt><dd><time datetime="${a.updated}">${a.updatedLabel}</time></dd></div>` : ""}
        <div><dt>${t("Waktu baca")}</dt><dd>${a.minutes} menit</dd></div>
        <div><dt>${t("Penulis")}</dt><dd>${esc(site.author)}</dd></div>
      </dl>
      ${toc.length > 2 ? `<nav class="vit-toc" aria-label="${t("Daftar isi")}"><p class="vit-card__title">${t("Daftar isi")}</p><ol>${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join("")}</ol></nav>` : ""}
    </aside>
    <div class="vit-prose">
${a.html}
      <aside class="vit-caution"><p><strong>${t("Catatan redaksi.")}</strong> ${t("KOLEKTA menyajikan informasi umum tentang benda koleksi dan lelang. Tulisan ini bukan penilaian harga, bukan sertifikat keaslian, dan bukan nasihat investasi. Untuk benda bernilai tinggi, mintalah pendapat penilai atau ahli yang berwenang dan bacalah syarat lelang secara lengkap.")}</p></aside>
    </div>
  </div>
</article>
${a.related.length ? `<section class="vit-lots vit-lots--more" aria-labelledby="vit-more-t">
  <header class="vit-title"><p class="vit-eyebrow">${t("Dari lemari yang sama")}</p><h2 id="vit-more-t">${t("Ulasan lain yang layak dibaca")}</h2></header>
  <div class="vit-lots__grid">${a.related.map((r, i) => lot(ctx, r, i + 1)).join("")}</div>
</section>` : ""}`;
  return layout(
    ctx,
    {
      title: a.title,
      description: a.description,
      path: a.url,
      type: "article",
      jsonld: [
        ctx.crumbs([{ name: t("Beranda"), path: "/" }, { name: a.cat.name, path: a.cat.url }, { name: a.title, path: a.url }]),
        {
          "@type": "Article",
          headline: a.title,
          description: a.description,
          datePublished: a.date,
          dateModified: a.updated,
          inLanguage: site.lang,
          wordCount: a.words,
          articleSection: a.cat.name,
          author: { "@type": "Organization", name: site.author, url: `${base}/tentang-kami/` },
          publisher: { "@id": `${base}/#org` },
          mainEntityOfPage: `${base}${a.url}`,
        },
      ],
    },
    body,
    "entry"
  );
}

export function page(ctx, p) {
  const { esc } = ctx;
  const body = `
<article class="vit-entry vit-entry--page">
  <header class="vit-entry__head">
    ${crumbs(ctx, [{ name: t("Beranda"), href: "/" }, { name: p.title }])}
    <h1 class="vit-entry__title">${esc(p.title)}</h1>
    ${p.description ? `<p class="vit-entry__lead">${esc(p.description)}</p>` : ""}
    ${p.updated ? `<p class="vit-entry__meta"><span>${t("Terakhir ditinjau")}</span> <time datetime="${p.updated}">${ctx.fmtDate(p.updated)}</time></p>` : ""}
  </header>
  <div class="vit-entry__grid vit-entry__grid--single"><div class="vit-prose">
${p.html}
  </div></div>
</article>`;
  return layout(ctx, { title: p.title, description: p.description, path: p.url, jsonld: [ctx.crumbs([{ name: t("Beranda"), path: "/" }, { name: p.title, path: p.url }])] }, body, "page");
}

export function notFound(ctx) {
  const body = `
<section class="vit-lost">
  <p class="vit-lost__code" aria-hidden="true">404</p>
  <h1>${t("Lot ini sudah tidak ada di lemari")}</h1>
  <p>${t("Halaman yang Anda cari tidak tersedia atau sudah dipindahkan. Silakan telusuri salah satu rak berikut:")}</p>
  <ol class="vit-shelves__list">${ctx.categories.map((c) => `<li><a class="shelf" href="${c.url}"><span class="shelf__icon">${icon(c.icon)}</span><span class="shelf__name">${ctx.esc(c.name)}</span></a></li>`).join("")}</ol>
</section>`;
  return layout(ctx, { title: t("Halaman tidak ditemukan"), description: t("Halaman yang Anda cari tidak ada di KOLEKTA."), path: "/404.html", noindex: true }, body, "lost");
}
