// TINTA QALAM — "Lembar Bertinta Emas" (the gilded page).
//
// The site is laid out like a page of a fine manuscript: warm sized paper, lamp-black ink, malachite green and gold
// rules, a khatam (eight-pointed star) as its seal. The hero shows the calligrapher's first lesson: a reed pen
// draws a tall upright stroke while rhombic dots stack beside it, because in Arabic calligraphy the height of a
// letter is measured in dots made with the same pen. Behind them a gold star turns slowly. No words are drawn —
// only stroke, measure and ornament. Every class here (tq-) is Tinta Qalam's own.

const ICONS = {
  pena: `<path d="M36 5 43 12 18 37l-9 2 2-9z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M31 10l7 7M11 30l7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M6 44c6-2 12-2 18 0" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
  gulungan: `<path d="M12 8h24a4 4 0 0 1 0 8H12z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 8a4 4 0 0 0 0 8v20a4 4 0 0 0 0 8h24a4 4 0 0 0 0-8V16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M18 24h14M18 30h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  tinta: `<path d="M14 22h20l3 18a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M18 22v-6h12v6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M24 4c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z" fill="currentColor"/>`,
  garis: `<path d="M6 12h36M6 24h36M6 36h36" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 3"/><path d="M14 8v32" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M22 16l4 4-4 4-4-4zM22 26l4 4-4 4-4-4z" fill="currentColor"/>`,
  kubah: `<path d="M10 40V28c0-8 6-14 14-16 8 2 14 8 14 16v12z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 12V5M21 7h6M6 40h36M20 40v-7a4 4 0 0 1 8 0v7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
  bintang: `<path d="M15 15h18v18H15z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 11.3 36.7 24 24 36.7 11.3 24z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="24" cy="24" r="3.4" fill="currentColor"/>`,
};
const icon = (name, cls = "") =>
  `<svg class="${cls}" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.pena}</svg>`;

/** The seal: an eight-pointed star in gold with a malachite heart. */
const seal = () => `<svg class="tq-seal__svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
  <g class="tq-seal__star">
    <rect x="14" y="14" width="36" height="36" fill="#b38b2d"/>
    <rect x="14" y="14" width="36" height="36" fill="#b38b2d" transform="rotate(45 32 32)"/>
  </g>
  <circle cx="32" cy="32" r="13" fill="#0e5a4e" stroke="#f5eedc" stroke-width="2"/>
  <path d="M32 22v20" stroke="#f5eedc" stroke-width="4" stroke-linecap="round"/>
  <path d="M38 26l3 3-3 3-3-3z" fill="#f5eedc"/>
</svg>`;

/** The hero: the first lesson of the qalam — an upright stroke and its measure of dots, a turning star. */
const lesson = () => `<svg class="tq-lesson" viewBox="0 0 420 400" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="tqPaper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf6ea"/><stop offset="1" stop-color="#efe4c8"/></linearGradient>
    <linearGradient id="tqGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6c870"/><stop offset=".5" stop-color="#b38b2d"/><stop offset="1" stop-color="#8a6a1f"/></linearGradient>
    <linearGradient id="tqReed" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a6824e"/><stop offset=".5" stop-color="#d4b37a"/><stop offset="1" stop-color="#8d6b3c"/></linearGradient>
  </defs>
  <rect x="6" y="6" width="408" height="388" rx="10" fill="url(#tqPaper)" stroke="url(#tqGold)" stroke-width="5"/>
  <rect x="20" y="20" width="380" height="360" rx="4" fill="none" stroke="#0e5a4e" stroke-width="1.5"/>
  <g class="tq-lesson__star" transform="translate(300 118)">
    <g class="tq-lesson__spin">
      <rect x="-58" y="-58" width="116" height="116" fill="none" stroke="url(#tqGold)" stroke-width="3"/>
      <rect x="-58" y="-58" width="116" height="116" fill="none" stroke="url(#tqGold)" stroke-width="3" transform="rotate(45)"/>
      <circle r="40" fill="none" stroke="#0e5a4e" stroke-width="1.5" stroke-dasharray="4 5"/>
      <rect x="-30" y="-30" width="60" height="60" fill="#0e5a4e" opacity=".12" transform="rotate(22.5)"/>
    </g>
    <circle r="9" fill="#b38b2d"/>
  </g>
  <g stroke="#c9b48a" stroke-width="1">
    <path d="M40 96h340M40 304h340"/>
  </g>
  <path class="tq-lesson__alif" d="M128 98c4 60 2 140-4 204" fill="none" stroke="#1e1c1a" stroke-width="16" stroke-linecap="round"/>
  <g class="tq-lesson__dots" fill="#1e1c1a">
    ${Array.from({ length: 7 }, (_, i) => `<path style="--i:${i}" d="M184 ${100 + i * 29}l14.5 14.5-14.5 14.5-14.5-14.5z"/>`).join("\n    ")}
  </g>
  <path d="M214 100v203" stroke="#8f2f28" stroke-width="1.5" stroke-dasharray="3 4"/>
  <path d="M210 100h8M210 303h8" stroke="#8f2f28" stroke-width="1.5"/>
  <path class="tq-lesson__bowl" d="M250 236c-6 40 22 66 64 62 34-3 58-24 62-58" fill="none" stroke="#1e1c1a" stroke-width="13" stroke-linecap="round"/>
  <path class="tq-lesson__dot" d="M313 196l11 11-11 11-11-11z" fill="#8f2f28"/>
  <g class="tq-lesson__pen">
    <path d="M136 92 228 -10" stroke="url(#tqReed)" stroke-width="12" stroke-linecap="round"/>
    <path d="M136 92 128 102l2-14z" fill="#1e1c1a"/>
    <path d="M196 26l10-11" stroke="#7a5a2c" stroke-width="12" stroke-linecap="butt" opacity=".6"/>
  </g>
  <g transform="translate(64 338)">
    <ellipse cx="0" cy="10" rx="26" ry="8" fill="#0e5a4e"/>
    <path d="M-20 10c0-14 8-20 20-20s20 6 20 20" fill="#174f45" stroke="#b38b2d" stroke-width="2"/>
    <ellipse cx="0" cy="-8" rx="10" ry="3" fill="#1e1c1a"/>
  </g>
</svg>`;

const T = {
  skip: "Skip to content",
  crumbs: "Breadcrumb",
  home: "Home",
  chapters: "Chapters",
  menu: "Menu",
  homeLabel: "Home",
  kicker: "The patient art of writing",
  h1a: "Every letter has its measure,",
  h1b: "every stroke its courtesy",
  start: "Read the latest writing",
  about: "About Tinta Qalam",
  chKicker: "Six chapters",
  chTitle: "Where would you like to begin?",
  chapter: "Chapter",
  newKicker: "Newest leaves",
  newTitle: "Latest writing",
  empty: "The editors are preparing the first article.",
  emptyMore: "In the meantime, you can get to know us first and read the principles we hold to.",
  principles: "Our principles",
  indexKicker: "Index",
  indexTitle: "All writing by chapter",
  catEmpty: "This chapter has no writing yet. The editors are preparing it.",
  otherChapters: "Other chapters",
  readTime: "Reading time",
  published: "Published",
  updated: "Updated",
  by: "By",
  meta: "About this piece",
  contents: "Contents",
  noteTitle: "A note on courtesy.",
  note: "If this piece contains verses of the Qur'an or phrases of remembrance, treat any printout with respect. For the correct reading and vowel marks, always refer to a verified mushaf, and for writing technique, learn directly from a khat teacher whenever you can.",
  moreKicker: "Further writing",
  moreTitle: "More from the calligrapher's desk",
  footChapters: "Chapter list",
  footSite: "About the site",
  disclaimer: "General reading on the art and history of calligraphy; for the reading of verses, refer to a verified mushaf.",
  notFoundTitle: "This leaf could not be found",
  notFoundText: "The page you are looking for does not exist or has moved. Go back to the home page or open one of the chapters below.",
  notFoundDesc: "The page you are looking for is not on Tinta Qalam. Go back to the home page or open one of the calligraphy chapters.",
  backHome: "Back to the home page",
  homeTitle: "calligraphy and the Islamic art of writing",
  catTitle: "a guide to Islamic calligraphy",
};
const count = (n) => `${n} ${n === 1 ? "piece" : "pieces"}`;
const mins = (n) => `${n} menit baca`;

function layout(ctx, meta, body, kind = "") {
  const { site, categories, esc } = ctx;
  return `<!doctype html>
<html lang="${site.lang}">
<head>
${ctx.head(meta)}
</head>
<body class="tq tq--${kind}">
<a class="tq-skip" href="#isi">${T.skip}</a>
<header class="tq-head">
  <div class="tq-head__band" aria-hidden="true"></div>
  <div class="tq-head__inner">
    <a class="tq-seal" href="/" aria-label="${esc(site.name)} — ${T.homeLabel}">
      ${seal()}
      <span class="tq-seal__text"><span class="tq-seal__name">${esc(site.name)}</span><span class="tq-seal__sub">${esc(site.expansion)}</span></span>
    </a>
    <button class="tq-toggle" type="button" aria-expanded="false" aria-controls="tq-nav">${T.menu}</button>
  </div>
  <nav id="tq-nav" class="tq-nav" aria-label="${T.chapters}">
    <ul class="tq-nav__list">
      <li><a href="/">${T.home}</a></li>
      ${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("\n      ")}
    </ul>
    <ul class="tq-nav__list tq-nav__list--small">
      ${site.menu.map((m) => `<li><a class="${m.promo ? "tq-nav__promo" : ""}" href="${m.href}">${esc(m.label)}</a></li>`).join("\n      ")}
    </ul>
  </nav>
  <span class="tq-progress" aria-hidden="true"></span>
</header>
<main id="isi">
${body}
</main>
<footer class="tq-foot">
  <div class="tq-foot__rule" aria-hidden="true"></div>
  <div class="tq-foot__grid">
    <section>
      <p class="tq-foot__name">${esc(site.name)}</p>
      <p class="tq-foot__sub">${esc(site.expansion)}</p>
      <p>${esc(site.description)}</p>
    </section>
    <nav aria-label="${T.footChapters}">
      <p class="tq-foot__title">${T.footChapters}</p>
      <ul>${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("")}</ul>
    </nav>
    <nav aria-label="${T.footSite}">
      <p class="tq-foot__title">${T.footSite}</p>
      <ul>${[...site.menu, ...site.legal].filter((m, i, all) => all.findIndex((x) => x.href === m.href) === i).map((m) => `<li><a href="${m.href}">${esc(m.label)}</a></li>`).join("")}</ul>
    </nav>
  </div>
  <p class="tq-foot__legal"><span>© ${new Date().getFullYear()} ${esc(site.name)} · ${esc(site.domain)}</span> <span>${T.disclaimer}</span></p>
</footer>
${ctx.tail()}
</body>
</html>`;
}

/** A folio: a manuscript leaf with a gilt head-piece. */
const card = (ctx, a) => `<article class="tq-card">
  <a class="tq-card__link" href="${a.url}">
    <span class="tq-card__head" aria-hidden="true">${icon(a.cat.icon, "tq-card__icon")}</span>
    <span class="tq-card__chapter">${ctx.esc(a.cat.name)}</span>
    <h3 class="tq-card__title">${ctx.esc(a.title)}</h3>
    <span class="tq-card__desc">${ctx.esc(a.description)}</span>
    <span class="tq-card__meta">${mins(a.minutes)}</span>
  </a>
</article>`;

const ornament = () => `<span class="tq-orn" aria-hidden="true"><svg viewBox="0 0 120 16" width="120" height="16" focusable="false"><path d="M0 8h46M74 8h46" stroke="#b38b2d" stroke-width="1.5"/><path d="M60 1l7 7-7 7-7-7z" fill="#b38b2d"/><path d="M50 8l3-3 3 3-3 3zM64 8l3-3 3 3-3 3z" fill="#0e5a4e"/></svg></span>`;

export function home(ctx) {
  const { site, articles, categories, esc } = ctx;
  const first = articles[0];
  const body = `
<section class="tq-hero">
  <div class="tq-hero__page">
    <div class="tq-hero__text">
      <p class="tq-kicker">${T.kicker}</p>
      <h1 class="tq-hero__title">${T.h1a} <em>${T.h1b}</em></h1>
      ${ornament()}
      <p class="tq-hero__tagline">${esc(site.tagline)}</p>
      <p class="tq-hero__intro">${esc(site.description)}</p>
      <p class="tq-hero__actions">${first ? `<a class="tq-btn" href="${first.url}">${T.start}</a>` : ""}<a class="tq-btn tq-btn--quiet" href="/about/">${T.about}</a></p>
    </div>
    <div class="tq-hero__art">${lesson()}</div>
  </div>
</section>

<section class="tq-chapters" aria-labelledby="tq-ch-t">
  <header class="tq-sechead"><p class="tq-kicker">${T.chKicker}</p><h2 id="tq-ch-t">${T.chTitle}</h2>${ornament()}</header>
  <ol class="tq-chapters__list">
    ${categories.map((c, i) => `<li><a class="tq-chapter" href="${c.url}">
      <span class="tq-chapter__num"><span>${T.chapter} ${i + 1}</span></span>
      <span class="tq-chapter__body">
        <span class="tq-chapter__name">${icon(c.icon, "tq-chapter__icon")}${esc(c.name)}</span>
        <span class="tq-chapter__desc">${esc(c.description)}</span>
        <span class="tq-chapter__count">${count(c.articles.length)}</span>
      </span>
    </a></li>`).join("\n    ")}
  </ol>
</section>

<section class="tq-latest" aria-labelledby="tq-new-t">
  <header class="tq-sechead"><p class="tq-kicker">${T.newKicker}</p><h2 id="tq-new-t">${T.newTitle}</h2>${ornament()}</header>
  ${articles.length ? `<div class="tq-grid">${articles.slice(0, 12).map((a) => card(ctx, a)).join("\n")}</div>` : `<div class="tq-empty"><p class="tq-empty__lead">${T.empty}</p><p>${T.emptyMore}</p><p class="tq-empty__links"><a class="tq-btn tq-btn--quiet" href="/about/">${T.about}</a> <a class="tq-btn tq-btn--quiet" href="/editorial-policy/">${T.principles}</a></p></div>`}
</section>
${articles.length ? `
<section class="tq-index" aria-labelledby="tq-idx-t">
  <header class="tq-sechead tq-sechead--light"><p class="tq-kicker">${T.indexKicker}</p><h2 id="tq-idx-t">${T.indexTitle}</h2></header>
  <div class="tq-index__cols">
    ${categories.filter((c) => c.articles.length).map((c) => `<section><h3><a href="${c.url}">${esc(c.name)}</a></h3><ol>${c.articles.map((a) => `<li><a href="${a.url}">${esc(a.title)}</a></li>`).join("")}</ol></section>`).join("\n    ")}
  </div>
</section>` : ""}`;
  return layout(ctx, { title: `${site.name} — ${T.homeTitle}`, description: site.description, path: "/" }, body, "home");
}

export function category(ctx, c) {
  const { esc, site, categories } = ctx;
  const n = categories.indexOf(c) + 1;
  const body = `
<header class="tq-chhead">
  <nav class="tq-crumbs" aria-label="${T.crumbs}"><a href="/">${T.home}</a> <span aria-hidden="true">›</span> <span>${esc(c.name)}</span></nav>
  <span class="tq-chhead__icon">${icon(c.icon)}</span>
  <p class="tq-kicker">${T.chapter} ${n}</p>
  <h1>${esc(c.name)}</h1>
  ${ornament()}
  <p class="tq-chhead__desc">${esc(c.description)}</p>
  <p class="tq-chhead__count">${count(c.articles.length)}</p>
</header>
<section class="tq-latest tq-latest--chapter">
  ${c.articles.length ? `<div class="tq-grid">${c.articles.map((a) => card(ctx, a)).join("\n")}</div>` : `<div class="tq-empty"><p class="tq-empty__lead">${T.catEmpty}</p></div>`}
</section>
<nav class="tq-others" aria-labelledby="tq-oth-t">
  <h2 id="tq-oth-t">${T.otherChapters}</h2>
  <ul>${categories.filter((x) => x !== c).map((x) => `<li><a href="${x.url}">${icon(x.icon, "tq-others__icon")}<span>${esc(x.name)}</span></a></li>`).join("")}</ul>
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
    "chapter"
  );
}

export function article(ctx, a) {
  const { esc, site, base } = ctx;
  const toc = a.headings.filter((h) => h.level === 2);
  const body = `
<article class="tq-article">
  <header class="tq-article__head">
    <nav class="tq-crumbs" aria-label="${T.crumbs}"><a href="/">${T.home}</a> <span aria-hidden="true">›</span> <a href="${a.cat.url}">${esc(a.cat.name)}</a></nav>
    <p class="tq-kicker">${esc(a.cat.name)}</p>
    <h1 class="tq-article__title">${esc(a.title)}</h1>
    <p class="tq-article__lead">${esc(a.description)}</p>
    <dl class="tq-article__meta" aria-label="${T.meta}">
      <div><dt>${T.chapter}</dt><dd><a href="${a.cat.url}">${esc(a.cat.name)}</a></dd></div>
      <div><dt>${T.readTime}</dt><dd>${mins(a.minutes)}</dd></div>
      <div><dt>${T.published}</dt><dd><time datetime="${a.date}">${a.dateLabel}</time></dd></div>
      ${a.updated !== a.date ? `<div><dt>${T.updated}</dt><dd><time datetime="${a.updated}">${a.updatedLabel}</time></dd></div>` : ""}
      <div><dt>${T.by}</dt><dd><a href="/about/">${esc(site.author)}</a></dd></div>
    </dl>
    ${ornament()}
  </header>
  ${toc.length > 2 ? `<nav class="tq-cartouche" aria-label="${T.contents}"><p class="tq-cartouche__title">${T.contents}</p><ol class="tq-toc">${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join("")}</ol></nav>` : ""}
  <div class="tq-prose">
${a.html}
    <aside class="tq-note"><p><strong>${T.noteTitle}</strong> ${T.note}</p></aside>
  </div>
</article>
${a.related.length ? `<section class="tq-latest tq-latest--more" aria-labelledby="tq-more-t">
  <header class="tq-sechead"><p class="tq-kicker">${T.moreKicker}</p><h2 id="tq-more-t">${T.moreTitle}</h2>${ornament()}</header>
  <div class="tq-grid">${a.related.map((r) => card(ctx, r)).join("")}</div>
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
          author: { "@type": "Organization", name: site.author, url: `${base}/about/` },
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
<article class="tq-article tq-article--page">
  <header class="tq-article__head">
    <nav class="tq-crumbs" aria-label="${T.crumbs}"><a href="/">${T.home}</a> <span aria-hidden="true">›</span> <span>${esc(p.title)}</span></nav>
    <h1 class="tq-article__title">${esc(p.title)}</h1>
    ${p.updated ? `<p class="tq-article__lead">${T.updated} ${ctx.fmtDate(p.updated)}</p>` : ""}
    ${ornament()}
  </header>
  <div class="tq-prose">
${p.html}
  </div>
</article>`;
  return layout(ctx, { title: p.title, description: p.description, path: p.url, jsonld: [ctx.crumbs([{ name: T.home, path: "/" }, { name: p.title, path: p.url }])] }, body, "page");
}

export function notFound(ctx) {
  const body = `
<section class="tq-lost">
  <span class="tq-lost__seal">${seal()}</span>
  <h1>${T.notFoundTitle}</h1>
  <p>${T.notFoundText}</p>
  <p><a class="tq-btn" href="/">${T.backHome}</a></p>
  <ul>${ctx.categories.map((c) => `<li><a href="${c.url}">${icon(c.icon, "tq-others__icon")}<span>${ctx.esc(c.name)}</span></a></li>`).join("")}</ul>
</section>`;
  return layout(ctx, { title: T.notFoundTitle, description: T.notFoundDesc, path: "/404.html", noindex: true }, body, "lost");
}
