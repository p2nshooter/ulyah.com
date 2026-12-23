// TAPAK LAWAS — "Lembar Gambar Kerja" (the drawing sheet).
//
// The site is laid out like an architect's set of drawings: drafting paper with a faint grid, blueprint navy, a
// terracotta accent the colour of old roof tiles and a sandstone warmth for candi stone. Every section is a "sheet"
// with its own sheet number, and every article carries a title block like the corner of a technical drawing. The hero
// is a blueprint on which an old mosque with a three-tiered roof (atap tumpang, the form of the oldest mosques of
// Java) is drawn line by line — plinth, columns, walls, the three roofs and the crown — while dimension lines and a
// compass arc measure it, then the drawing is washed with the colours of stone and tile. No words are drawn. Every
// class here (tl-) is Tapak Lawas's own. Motion stops under prefers-reduced-motion.

const ICONS = {
  kubah: `<path d="M8 40h32M11 40V27h26v13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M6 27 24 19l18 8z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M11 19 24 12l13 7z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M17 12l7-5 7 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 7V3M21 40v-7h6v7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
  stupa: `<path d="M6 42h36M9 42v-5h30v5M12 37v-5h24v5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 32c0-7 4-12 10-12s10 5 10 12" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M24 20v-6M21 14h6M22 10h4M24 10V5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
  atap: `<path d="M4 24 24 8l20 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M4 24c4 0 6-3 6-3M44 24c-4 0-6-3-6-3" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M11 22v12h26V22M8 34h32M12 34v8M24 34v8M36 34v8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  gedung: `<path d="M6 42h36M8 42V18h32v24M6 18h36M12 18l12-9 12 9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 24v12M21 24v12M27 24v12M34 24v12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="14" r="1.8" fill="currentColor"/>`,
  lengkung: `<path d="M6 42h36M9 42V22c0-8 7-14 15-14s15 6 15 14v20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M17 42V26a7 7 0 0 1 14 0v16" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M24 8v4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
  penggaris: `<path d="M8 40 40 8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M6 34 34 6l8 8-28 28z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 30l3 3M19 25l2 2M24 20l3 3M29 15l2 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
};
const icon = (name, cls = "") =>
  `<svg class="${cls}" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.penggaris}</svg>`;

/** The mark: a three-tiered roof inside a drawing frame with corner ticks. */
const mark = () => `<svg class="tl-mark__svg" viewBox="0 0 56 56" aria-hidden="true" focusable="false">
  <rect x="2" y="2" width="52" height="52" fill="#13365c"/>
  <path d="M2 10h6M10 2v6M54 46h-6M46 54v-6" stroke="#7fb3d9" stroke-width="1.5"/>
  <path class="tl-mark__roof" d="M10 38 28 30l18 8zM15 30 28 23.5 41 30zM20 23.5 28 18l8 5.5z" fill="#d8b98a" stroke="#f3f1ea" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M28 18v-5" stroke="#b5532f" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M14 44h28M16 44v-6M40 44v-6" stroke="#f3f1ea" stroke-width="1.8"/>
</svg>`;

/** The hero: a blueprint of a mosque with a three-tiered roof, drawn line by line and then washed with colour. */
const blueprint = () => `<svg class="tl-plan" viewBox="0 0 440 400" aria-hidden="true" focusable="false">
  <defs>
    <pattern id="tlGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0v20" fill="none" stroke="#7fb3d9" stroke-opacity=".16" stroke-width="1"/></pattern>
    <pattern id="tlGridB" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M100 0H0v100" fill="none" stroke="#7fb3d9" stroke-opacity=".3" stroke-width="1"/></pattern>
    <linearGradient id="tlTile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c5653f"/><stop offset="1" stop-color="#8f3f22"/></linearGradient>
    <linearGradient id="tlStone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6d0a6"/><stop offset="1" stop-color="#c9a873"/></linearGradient>
  </defs>
  <rect width="440" height="400" rx="6" fill="#13365c"/>
  <rect width="440" height="400" rx="6" fill="url(#tlGrid)"/>
  <rect width="440" height="400" rx="6" fill="url(#tlGridB)"/>
  <rect x="12" y="12" width="416" height="376" fill="none" stroke="#f3f1ea" stroke-opacity=".55" stroke-width="1.5"/>
  <g class="tl-plan__wash">
    <path d="M86 336h268v-22H86z" fill="url(#tlStone)"/>
    <path d="M112 314V244h216v70z" fill="#efe6d2"/>
    <path d="M72 246 220 196l148 50z" fill="url(#tlTile)"/>
    <path d="M118 196 220 156l102 40z" fill="url(#tlTile)"/>
    <path d="M160 156 220 124l60 32z" fill="url(#tlTile)"/>
    <path d="M200 314v-40a20 20 0 0 1 40 0v40z" fill="#5a3b26"/>
  </g>
  <g class="tl-plan__lines" fill="none" stroke="#f3f1ea" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
    <path style="--i:0" pathLength="1" d="M40 336h360"/>
    <path style="--i:1" pathLength="1" d="M86 336v-22h268v22"/>
    <path style="--i:2" pathLength="1" d="M112 314V246M150 314V246M290 314V246M328 314V246"/>
    <path style="--i:3" pathLength="1" d="M112 246h216"/>
    <path style="--i:4" pathLength="1" d="M200 314v-40a20 20 0 0 1 40 0v40"/>
    <path style="--i:5" pathLength="1" d="M72 246 220 196l148 50z"/>
    <path style="--i:6" pathLength="1" d="M118 196 220 156l102 40z"/>
    <path style="--i:7" pathLength="1" d="M160 156 220 124l60 32z"/>
    <path style="--i:8" pathLength="1" d="M220 124v-26M212 106h16M215 114h10"/>
  </g>
  <g class="tl-plan__dims" fill="none" stroke="#7fb3d9" stroke-width="1.3">
    <path d="M72 362h296M72 354v16M368 354v16M86 358v8M354 358v8"/>
    <path d="M396 336V98M388 336h16M388 98h16M390 246h12M390 196h12M390 156h12"/>
    <path class="tl-plan__arc" d="M40 336a180 180 0 0 1 180-180" stroke-dasharray="4 6"/>
  </g>
  <g fill="#b5532f">
    <circle cx="220" cy="98" r="4"/>
    <path class="tl-plan__pin" d="M40 336l-6-14h12z"/>
  </g>
  <g class="tl-plan__pencil">
    <path d="M232 92l70-70" stroke="#d8b98a" stroke-width="10" stroke-linecap="round"/>
    <path d="M232 92l-6 6 2-10z" fill="#1b2330"/>
    <path d="M294 30l8-8" stroke="#b5532f" stroke-width="10" stroke-linecap="round"/>
  </g>
</svg>`;

const T = {
  skip: "Langsung ke isi",
  crumbs: "Jejak halaman",
  home: "Beranda",
  zones: "Daftar kawasan",
  menu: "Menu",
  homeLabel: "Beranda",
  kicker: "Membaca sejarah lewat bangunan",
  h1a: "Setiap bangunan tua",
  h1b: "adalah arsip yang bisa dimasuki",
  start: "Baca ulasan terbaru",
  about: "Tentang Tapak Lawas",
  zonesKicker: "Enam kawasan",
  zonesTitle: "Mulai dari bangunan yang paling Anda sukai",
  sheet: "Lembar",
  newKicker: "Baru selesai digambar",
  newTitle: "Ulasan terbaru",
  empty: "Artikel pertama sedang disiapkan redaksi.",
  emptyMore: "Sementara itu, kenali kami lebih dulu dan baca cara kami memeriksa setiap tulisan.",
  howWeWrite: "Cara kami menulis",
  registerKicker: "Daftar gambar",
  registerTitle: "Semua ulasan menurut kawasan",
  zone: "Kawasan",
  zoneEmpty: "Belum ada ulasan di kawasan ini. Redaksi sedang menyiapkannya.",
  otherZones: "Kawasan lainnya",
  titleBlock: "Kepala gambar",
  readTime: "Lama baca",
  published: "Terbit",
  updated: "Diperbarui",
  by: "Penyusun",
  contents: "Daftar isi",
  noteTitle: "Catatan kunjungan.",
  note: "Jam buka, aturan berkunjung, dan bagian bangunan yang boleh dimasuki dapat berubah sewaktu-waktu. Periksa dulu informasi resmi pengelola sebelum datang, hormati tempat ibadah yang masih dipakai, dan jangan memanjat, mencoret, atau mengambil bagian apa pun dari cagar budaya.",
  moreKicker: "Lanjut menjelajah",
  moreTitle: "Dari kawasan yang sama dan sekitarnya",
  footZones: "Daftar kawasan",
  footSite: "Tentang situs",
  disclaimer: "Bacaan umum tentang arsitektur dan sejarah bangunan; jam buka, aturan kunjungan, dan status cagar budaya dapat berubah.",
  notFoundTitle: "Halaman tidak ditemukan",
  notFoundText: "Lahan ini masih kosong: halaman yang Anda cari tidak ada atau sudah dipindahkan. Kembalilah ke beranda atau masuk ke salah satu kawasan di bawah ini.",
  notFoundDesc: "Halaman yang Anda cari tidak ada di Tapak Lawas. Kembali ke beranda atau pilih salah satu kawasan arsitektur.",
  backHome: "Kembali ke beranda",
  homeTitle: "arsitektur dan bangunan bersejarah",
  catTitle: "ulasan arsitektur bersejarah",
};

const count = (n) => `${n} ulasan`;
const mins = (n) => `${n} menit baca`;
const sheetNo = (i) => String(i + 1).padStart(2, "0");

function layout(ctx, meta, body, kind = "") {
  const { site, categories, esc } = ctx;
  return `<!doctype html>
<html lang="${site.lang}">
<head>
${ctx.head(meta)}
</head>
<body class="tl tl--${kind}">
<a class="tl-skip" href="#isi">${T.skip}</a>
<header class="tl-head">
  <div class="tl-head__bar">
    <a class="tl-mark" href="/" aria-label="${esc(site.name)} — ${T.homeLabel}">
      ${mark()}
      <span class="tl-mark__text"><span class="tl-mark__name">${esc(site.name)}</span><span class="tl-mark__sub">${esc(site.expansion)}</span></span>
    </a>
    <button class="tl-toggle" type="button" aria-expanded="false" aria-controls="tl-nav"><span class="tl-toggle__lines" aria-hidden="true"></span><span class="tl-toggle__text">${T.menu}</span></button>
  </div>
  <nav id="tl-nav" class="tl-nav" aria-label="${T.zones}">
    <ul class="tl-nav__zones">
      <li><a href="/">${T.home}</a></li>
      ${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("\n      ")}
    </ul>
    <ul class="tl-nav__info">
      ${site.menu.map((m) => `<li><a class="${m.promo ? "tl-nav__promo" : ""}" href="${m.href}">${esc(m.label)}</a></li>`).join("\n      ")}
    </ul>
  </nav>
  <span class="tl-progress" aria-hidden="true"></span>
</header>
<main id="isi">
${body}
</main>
<footer class="tl-foot">
  <div class="tl-foot__grid">
    <section class="tl-foot__about">
      <p class="tl-foot__name">${esc(site.name)}</p>
      <p class="tl-foot__sub">${esc(site.expansion)}</p>
      <p>${esc(site.description)}</p>
    </section>
    <nav aria-label="${T.footZones}">
      <p class="tl-foot__title">${T.footZones}</p>
      <ul>${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("")}</ul>
    </nav>
    <nav aria-label="${T.footSite}">
      <p class="tl-foot__title">${T.footSite}</p>
      <ul>${[...site.menu, ...site.legal].filter((m, i, all) => all.findIndex((x) => x.href === m.href) === i).map((m) => `<li><a href="${m.href}">${esc(m.label)}</a></li>`).join("")}</ul>
    </nav>
  </div>
  <p class="tl-foot__legal"><span>© ${new Date().getFullYear()} ${esc(site.name)} · ${esc(site.domain)}</span> <span>${T.disclaimer}</span></p>
</footer>
${ctx.tail()}
</body>
</html>`;
}

/** A card drawn like a small elevation sheet: a header strip with the section icon, then the caption. */
const card = (ctx, a) => `<article class="tl-card">
  <a class="tl-card__link" href="${a.url}">
    <span class="tl-card__elev" aria-hidden="true">${icon(a.cat.icon, "tl-card__icon")}</span>
    <span class="tl-card__body">
      <span class="tl-card__zone">${ctx.esc(a.cat.name)}</span>
      <h3 class="tl-card__title">${ctx.esc(a.title)}</h3>
      <span class="tl-card__desc">${ctx.esc(a.description)}</span>
      <span class="tl-card__meta">${mins(a.minutes)}</span>
    </span>
  </a>
</article>`;

const emptyNote = () => `<div class="tl-empty">
  <p class="tl-empty__lead">${T.empty}</p>
  <p>${T.emptyMore}</p>
  <p class="tl-empty__links"><a class="tl-btn tl-btn--line" href="/tentang-kami/">${T.about}</a> <a class="tl-btn tl-btn--line" href="/pedoman-redaksi/">${T.howWeWrite}</a></p>
</div>`;

export function home(ctx) {
  const { site, articles, categories, esc } = ctx;
  const first = articles[0];
  const body = `
<section class="tl-hero">
  <div class="tl-hero__inner">
    <div class="tl-hero__text">
      <p class="tl-kicker">${T.kicker}</p>
      <h1 class="tl-hero__title">${T.h1a} <span>${T.h1b}</span></h1>
      <p class="tl-hero__tagline">${esc(site.tagline)}</p>
      <p class="tl-hero__intro">${esc(site.description)}</p>
      <p class="tl-hero__actions">${first ? `<a class="tl-btn" href="${first.url}">${T.start}</a>` : ""}<a class="tl-btn tl-btn--line" href="/tentang-kami/">${T.about}</a></p>
    </div>
    <div class="tl-hero__art">${blueprint()}</div>
  </div>
</section>

<section class="tl-zones" aria-labelledby="tl-zones-t">
  <header class="tl-sechead"><p class="tl-kicker">${T.zonesKicker}</p><h2 id="tl-zones-t">${T.zonesTitle}</h2></header>
  <ul class="tl-zones__set">
    ${categories.map((c, i) => `<li><a class="tl-sheet" href="${c.url}">
      <span class="tl-sheet__no"><span>${T.sheet}</span> ${sheetNo(i)}</span>
      <span class="tl-sheet__icon">${icon(c.icon)}</span>
      <span class="tl-sheet__name">${esc(c.name)}</span>
      <span class="tl-sheet__desc">${esc(c.description)}</span>
      <span class="tl-sheet__count">${count(c.articles.length)}</span>
    </a></li>`).join("\n    ")}
  </ul>
</section>

<section class="tl-latest" aria-labelledby="tl-new-t">
  <header class="tl-sechead"><p class="tl-kicker">${T.newKicker}</p><h2 id="tl-new-t">${T.newTitle}</h2></header>
  ${articles.length ? `<div class="tl-grid">${articles.slice(0, 12).map((a) => card(ctx, a)).join("\n")}</div>` : emptyNote()}
</section>
${articles.length ? `
<section class="tl-register" aria-labelledby="tl-reg-t">
  <header class="tl-sechead tl-sechead--dark"><p class="tl-kicker">${T.registerKicker}</p><h2 id="tl-reg-t">${T.registerTitle}</h2></header>
  <div class="tl-register__cols">
    ${categories.filter((c) => c.articles.length).map((c) => `<section><h3><a href="${c.url}">${esc(c.name)}</a></h3><ol>${c.articles.map((a) => `<li><a href="${a.url}">${esc(a.title)}</a></li>`).join("")}</ol></section>`).join("\n    ")}
  </div>
</section>` : ""}`;
  return layout(ctx, { title: `${site.name} — ${T.homeTitle}`, description: site.description, path: "/" }, body, "home");
}

export function category(ctx, c) {
  const { esc, site, categories } = ctx;
  const n = categories.indexOf(c);
  const body = `
<header class="tl-zonehead">
  <div class="tl-zonehead__inner">
    <nav class="tl-crumbs" aria-label="${T.crumbs}"><a href="/">${T.home}</a> <span aria-hidden="true">→</span> <span>${esc(c.name)}</span></nav>
    <div class="tl-zonehead__row">
      <span class="tl-zonehead__icon">${icon(c.icon)}</span>
      <div>
        <p class="tl-kicker">${T.zone} · ${T.sheet} ${sheetNo(n)}</p>
        <h1>${esc(c.name)}</h1>
      </div>
    </div>
    <p class="tl-zonehead__desc">${esc(c.description)}</p>
    <p class="tl-zonehead__count">${count(c.articles.length)}</p>
  </div>
</header>
<section class="tl-latest tl-latest--zone">
  ${c.articles.length ? `<div class="tl-grid">${c.articles.map((a) => card(ctx, a)).join("\n")}</div>` : `<div class="tl-empty"><p class="tl-empty__lead">${T.zoneEmpty}</p></div>`}
</section>
<nav class="tl-others" aria-labelledby="tl-oth-t">
  <h2 id="tl-oth-t">${T.otherZones}</h2>
  <ul>${categories.filter((x) => x !== c).map((x) => `<li><a href="${x.url}">${icon(x.icon, "tl-others__icon")}<span>${esc(x.name)}</span></a></li>`).join("")}</ul>
</nav>`;
  return layout(
    ctx,
    {
      title: `${c.name} — ${T.catTitle}`,
      description: c.description,
      path: c.url,
      jsonld: [ctx.crumbs([{ name: T.home, path: "/" }, { name: c.name, path: c.url }]), { "@type": "CollectionPage", name: c.name, description: c.description, url: `${ctx.base}${c.url}`, inLanguage: site.lang }],
    },
    body,
    "zone"
  );
}

export function article(ctx, a) {
  const { esc, site, base } = ctx;
  const toc = a.headings.filter((h) => h.level === 2);
  const body = `
<article class="tl-article">
  <header class="tl-article__head">
    <nav class="tl-crumbs" aria-label="${T.crumbs}"><a href="/">${T.home}</a> <span aria-hidden="true">→</span> <a href="${a.cat.url}">${esc(a.cat.name)}</a></nav>
    <p class="tl-kicker">${esc(a.cat.name)}</p>
    <h1 class="tl-article__title">${esc(a.title)}</h1>
    <p class="tl-article__lead">${esc(a.description)}</p>
  </header>
  <div class="tl-article__body">
    <aside class="tl-side">
      <section class="tl-titleblock" aria-label="${T.titleBlock}">
        <p class="tl-titleblock__head">${T.titleBlock}</p>
        <dl>
          <div><dt>${T.zone}</dt><dd><a href="${a.cat.url}">${esc(a.cat.name)}</a></dd></div>
          <div><dt>${T.readTime}</dt><dd>${mins(a.minutes)}</dd></div>
          <div><dt>${T.published}</dt><dd><time datetime="${a.date}">${a.dateLabel}</time></dd></div>
          ${a.updated !== a.date ? `<div><dt>${T.updated}</dt><dd><time datetime="${a.updated}">${a.updatedLabel}</time></dd></div>` : ""}
          <div><dt>${T.by}</dt><dd><a href="/tentang-kami/">${esc(site.author)}</a></dd></div>
        </dl>
      </section>
      ${toc.length > 2 ? `<nav class="tl-tocbox" aria-label="${T.contents}"><p class="tl-tocbox__head">${T.contents}</p><ol class="tl-toc">${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join("")}</ol></nav>` : ""}
    </aside>
    <div class="tl-prose">
${a.html}
      <aside class="tl-note"><p><strong>${T.noteTitle}</strong> ${T.note}</p></aside>
    </div>
  </div>
</article>
${a.related.length ? `<section class="tl-latest tl-latest--more" aria-labelledby="tl-more-t">
  <header class="tl-sechead"><p class="tl-kicker">${T.moreKicker}</p><h2 id="tl-more-t">${T.moreTitle}</h2></header>
  <div class="tl-grid">${a.related.map((r) => card(ctx, r)).join("")}</div>
</section>` : ""}`;
  return layout(
    ctx,
    {
      title: a.title,
      description: a.description,
      path: a.url,
      type: "article",
      jsonld: [
        ctx.crumbs([{ name: T.home, path: "/" }, { name: a.cat.name, path: a.cat.url }, { name: a.title, path: a.url }]),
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
    "article"
  );
}

export function page(ctx, p) {
  const { esc } = ctx;
  const body = `
<article class="tl-article tl-article--page">
  <header class="tl-article__head">
    <nav class="tl-crumbs" aria-label="${T.crumbs}"><a href="/">${T.home}</a> <span aria-hidden="true">→</span> <span>${esc(p.title)}</span></nav>
    <h1 class="tl-article__title">${esc(p.title)}</h1>
    ${p.updated ? `<p class="tl-article__lead">${T.updated} ${ctx.fmtDate(p.updated)}</p>` : ""}
  </header>
  <div class="tl-article__body tl-article__body--single"><div class="tl-prose">
${p.html}
  </div></div>
</article>`;
  return layout(ctx, { title: p.title, description: p.description, path: p.url, jsonld: [ctx.crumbs([{ name: T.home, path: "/" }, { name: p.title, path: p.url }])] }, body, "page");
}

export function notFound(ctx) {
  const body = `
<section class="tl-lost">
  <p class="tl-lost__code" aria-hidden="true">404</p>
  <h1>${T.notFoundTitle}</h1>
  <p>${T.notFoundText}</p>
  <p><a class="tl-btn" href="/">${T.backHome}</a></p>
  <ul class="tl-lost__zones">${ctx.categories.map((c) => `<li><a href="${c.url}">${icon(c.icon, "tl-others__icon")}<span>${ctx.esc(c.name)}</span></a></li>`).join("")}</ul>
</section>`;
  return layout(ctx, { title: T.notFoundTitle, description: T.notFoundDesc, path: "/404.html", noindex: true }, body, "lost");
}
