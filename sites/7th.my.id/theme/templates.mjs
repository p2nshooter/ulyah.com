// NASKARA — "Meja baca lontar".
//
// A reading desk at night: a bundle of palm-leaf manuscripts (lontar) bound with a cord, the top leaf being incised
// line by line with a stylus, an oil lamp breathing beside it and dust drifting through the light. Paper cream, ink
// brown, cinnabar and indigo. Every class here starts with nsk- and belongs to NASKARA alone.

const ICONS = {
  lontar: `<rect x="6" y="13" width="36" height="7" rx="3.5" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="6" y="22" width="36" height="7" rx="3.5" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="6" y="31" width="36" height="7" rx="3.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15 8v34M33 8v34" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 3"/>`,
  aksara: `<path d="M9 30c4-12 10-12 12-4s6 10 10 0 6-10 8-4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M14 16c3-3 6-3 8 0M28 38c3 2 6 2 8 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="36" cy="14" r="2.2" fill="currentColor"/>`,
  mesin: `<rect x="8" y="30" width="32" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M14 30V14h20v16M24 6v8M18 6h12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M18 20h12M18 25h12" stroke="currentColor" stroke-width="1.6"/>`,
  rak: `<path d="M6 40h36M6 26h36M8 8v32M40 8v32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M12 26V12h4v14M18 26V10h4v16M25 26l3-13 4 1-3 12M13 40V30h5v10M20 40V32h4v8M28 40V29h5v11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`,
  kuas: `<path d="M30 8l10 10-14 14-10-10z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M16 22c-6 2-8 8-8 18 10 0 16-2 18-8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 36c2-2 4-3 6-3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
  pelita: `<path d="M10 32c0 5 6 8 14 8s14-3 14-8z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M34 32c4-1 6-3 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M24 26c-4-4-3-9 0-16 3 7 4 12 0 16z" fill="currentColor"/>`,
};
const icon = (name, cls = "") =>
  `<svg class="${cls}" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.lontar}</svg>`;

/** One palm leaf of the bundle: a long rounded strip with two binding holes. */
const leaf = (y, i, rot) => `<g class="nsk-leaf" style="--i:${i};--r:${rot}deg">
    <rect x="70" y="${y}" width="420" height="36" rx="18" fill="url(#nskLeaf)" stroke="#8a6a3a" stroke-width="1.2"/>
    <path d="M84 ${y + 9}h392M84 ${y + 27}h392" stroke="#b6955c" stroke-width=".7" opacity=".55"/>
    <circle cx="150" cy="${y + 18}" r="4.2" fill="#3a2414"/><circle cx="410" cy="${y + 18}" r="4.2" fill="#3a2414"/>
  </g>`;

/** Abstract incised lines (not a real script): wavy strokes drawn and redrawn as if by a stylus. */
const scribble = (y, n, d) => {
  let path = `M96 ${y}`;
  for (let k = 0; k < n; k++) {
    const x = 96 + k * 34;
    path += ` q8 -10 16 0 t16 0`;
    if (k % 3 === 2) path += ` m6 0`;
    if (x > 440) break;
  }
  return `<path class="nsk-ink" style="--d:${d}s" d="${path}" fill="none" stroke="#3a2414" stroke-width="2" stroke-linecap="round"/>`;
};

/** The reading desk: shelves in the dark, the lontar bundle, a stylus writing, the lamp breathing and dust in its light. */
const desk = () => `<svg class="nsk-scene" viewBox="0 0 640 440" role="img" aria-label="A bundle of palm-leaf manuscripts on a reading desk, lit by an oil lamp">
  <defs>
    <radialGradient id="nskGlow" cx=".78" cy=".46" r=".6"><stop offset="0" stop-color="#f6c770" stop-opacity=".55"/><stop offset=".45" stop-color="#9b4a22" stop-opacity=".18"/><stop offset="1" stop-color="#1d120b" stop-opacity="0"/></radialGradient>
    <linearGradient id="nskLeaf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efdcaa"/><stop offset="1" stop-color="#d7bb7f"/></linearGradient>
    <linearGradient id="nskWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3420"/><stop offset="1" stop-color="#2c180d"/></linearGradient>
    <radialGradient id="nskFlame" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#fff4c9"/><stop offset=".5" stop-color="#f6b445"/><stop offset="1" stop-color="#c2521e" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="640" height="440" fill="#1d120b"/>
  <g class="nsk-shelves" stroke="#3b2516" stroke-width="2" fill="none" opacity=".9">
    <path d="M20 70h600M20 150h600"/>
    ${Array.from({ length: 22 }, (_, i) => `<rect x="${28 + i * 27}" y="${78 - (i % 4) * 6}" width="${18 + (i % 3) * 4}" height="${64 + (i % 4) * 6}" rx="2"/>`).join("")}
  </g>
  <rect width="640" height="440" fill="url(#nskGlow)"/>
  <path d="M0 330h640v110H0z" fill="url(#nskWood)"/>
  <path d="M0 330h640" stroke="#7a4a2c" stroke-width="2"/>
  <g class="nsk-bundle">
    ${leaf(286, 0, -1.5)}${leaf(254, 1, 1.2)}${leaf(222, 2, -0.8)}${leaf(190, 3, 0.6)}
    <path d="M150 186v140M410 186v140" stroke="#9b2f1f" stroke-width="2.4"/>
    <path class="nsk-cord" d="M150 326c-30 20-40 44-26 70M410 326c34 18 52 40 44 70" fill="none" stroke="#9b2f1f" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="124" cy="398" r="6" fill="#b8892f"/><circle cx="454" cy="398" r="6" fill="#b8892f"/>
  </g>
  <g class="nsk-lines">${scribble(200, 11, 0)}${scribble(212, 9, 1.6)}</g>
  <g class="nsk-stylus" transform="translate(96 198)"><path d="M0 0l58 -46" stroke="#cdb58a" stroke-width="4" stroke-linecap="round"/><path d="M0 0l7 -5" stroke="#f3e6c4" stroke-width="2"/></g>
  <g class="nsk-lamp" transform="translate(560 300)">
    <ellipse cx="0" cy="30" rx="34" ry="6" fill="#120a05" opacity=".6"/>
    <path d="M-30 14c0 12 12 18 30 18s30-6 30-18z" fill="#8c5a2b" stroke="#c48a45" stroke-width="1.4"/>
    <path d="M26 14c10-2 14-8 14-14" fill="none" stroke="#c48a45" stroke-width="3" stroke-linecap="round"/>
    <circle cx="0" cy="-18" r="42" fill="url(#nskFlame)" opacity=".45" class="nsk-halo"/>
    <path class="nsk-flame" d="M0 12c-10-8-9-20 0-36 9 16 10 28 0 36z" fill="url(#nskFlame)"/>
  </g>
  <g class="nsk-dust" fill="#f6dc9c">${Array.from({ length: 16 }, (_, i) => `<circle style="--d:${((i * 0.77) % 6).toFixed(2)}s;--x:${(i % 5) * 6 - 12}px" cx="${470 + ((i * 37) % 160)}" cy="${300 - ((i * 23) % 120)}" r="${(0.9 + (i % 3) * 0.5).toFixed(1)}"/>`).join("")}</g>
</svg>`;

function layout(ctx, meta, body, kind = "") {
  const { site, categories, esc } = ctx;
  return `<!doctype html>
<html lang="${site.lang}">
<head>
${ctx.head(meta)}
</head>
<body class="nsk nsk--${kind}">
<a class="nsk-skip" href="#isi">Skip to content</a>
<div class="nsk-progress" aria-hidden="true"><span></span></div>
<header class="nsk-top">
  <div class="nsk-top__in">
    <a class="nsk-brand" href="/" aria-label="${esc(site.name)} — Home">
      <span class="nsk-brand__seal" aria-hidden="true"><svg viewBox="0 0 44 44" width="40" height="40"><circle cx="22" cy="22" r="20" fill="#9b2f1f"/><rect x="9" y="15" width="26" height="5" rx="2.5" fill="#f5ecd7"/><rect x="9" y="24" width="26" height="5" rx="2.5" fill="#f5ecd7"/><path d="M15 11v22M29 11v22" stroke="#f5ecd7" stroke-width="1.4"/></svg></span>
      <span class="nsk-brand__text"><span class="nsk-brand__name" translate="no">${esc(site.name)}</span><span class="nsk-brand__long">${esc(site.expansion)}</span></span>
    </a>
    <button class="nsk-toggle" type="button" aria-expanded="false" aria-controls="nsk-menu"><span class="nsk-toggle__bars" aria-hidden="true"></span><span class="nsk-toggle__label">Menu</span></button>
    <div class="nsk-menu" id="nsk-menu">
      <nav class="nsk-nav" aria-label="Main navigation">
        <a class="nsk-nav__link" href="/">Home</a>
        ${site.menu.map((m) => `<a class="nsk-nav__link${m.promo ? " nsk-nav__link--promo" : ""}" href="${m.href}">${esc(m.label)}</a>`).join("\n        ")}
      </nav>
      <nav class="nsk-shelfbar" aria-label="Reading shelves">
        ${categories.map((c) => `<a href="${c.url}">${icon(c.icon, "nsk-shelfbar__icon")}<span>${esc(c.name)}</span></a>`).join("\n        ")}
      </nav>
    </div>
  </div>
</header>
<main id="isi" class="nsk-main">
${body}
</main>
<footer class="nsk-foot">
  <div class="nsk-foot__in">
    <section class="nsk-foot__brand">
      <p class="nsk-foot__name" translate="no">${esc(site.name)}</p>
      <p class="nsk-foot__long">${esc(site.expansion)}</p>
      <p class="nsk-foot__desc">${esc(site.description)}</p>
      <p class="nsk-foot__mail"><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></p>
    </section>
    <nav aria-label="Reading shelves">
      <p class="nsk-foot__title">Reading shelves</p>
      <ul>${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("")}</ul>
    </nav>
    <nav aria-label="Site information">
      <p class="nsk-foot__title">Site information</p>
      <ul>${[...site.menu, ...site.legal.filter((l) => !site.menu.some((m) => m.href === l.href))].map((m) => `<li><a href="${m.href}">${esc(m.label)}</a></li>`).join("")}</ul>
    </nav>
  </div>
  <p class="nsk-foot__note"><span class="nsk-foot__copy">© ${new Date().getFullYear()} ${esc(site.name)} · ${esc(site.domain)}</span> <span>General information about manuscripts, books and literacy. For fragile or valuable collections, ask a professional conservator for advice.</span></p>
</footer>
${ctx.tail()}
</body>
</html>`;
}

/** A catalogue card: shelf label, title, summary, reading time. */
const card = (ctx, a, extra = "") => `<article class="nsk-card ${extra}">
  <a class="nsk-card__link" href="${a.url}">
    <span class="nsk-card__shelf">${icon(a.cat.icon, "nsk-card__icon")}${ctx.esc(a.cat.name)}</span>
    <h3 class="nsk-card__title">${ctx.esc(a.title)}</h3>
    <p class="nsk-card__sum">${ctx.esc(a.description)}</p>
    <span class="nsk-card__foot">${a.minutes} min read <span aria-hidden="true">→</span></span>
  </a>
</article>`;

const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

export function home(ctx) {
  const { site, articles, categories, esc } = ctx;
  const [first, second, third, ...rest] = articles;
  const body = `
<section class="nsk-hero">
  <div class="nsk-hero__text">
    <p class="nsk-kicker">A magazine of manuscripts, scripts &amp; books</p>
    <h1 class="nsk-hero__title">Every leaf <em>keeps a voice</em> from the past</h1>
    <p class="nsk-hero__lead">${esc(site.tagline)}.</p>
    <p class="nsk-hero__intro">${esc(site.description)}</p>
    <p class="nsk-hero__actions">${first ? `<a class="nsk-btn" href="${first.url}">Start reading</a>` : `<a class="nsk-btn" href="${categories[0].url}">Open the first shelf</a>`}<a class="nsk-btn nsk-btn--ghost" href="/about/">Get to know us</a></p>
  </div>
  <figure class="nsk-hero__art">${desk()}</figure>
</section>

${first ? `<section class="nsk-picks" aria-label="Editors' picks">
  ${card(ctx, first, "nsk-card--lead")}
  ${[second, third].filter(Boolean).map((a) => card(ctx, a)).join("")}
</section>` : `<section class="nsk-empty" aria-label="News from the editors"><p class="nsk-empty__icon" aria-hidden="true">${icon("pelita")}</p><p class="nsk-empty__text">Our first pieces are being prepared by the editors.</p><p class="nsk-empty__sub">In the meantime, get to know our six reading shelves below.</p></section>`}

<section class="nsk-shelves" aria-labelledby="nsk-rak-t">
  <header class="nsk-heading"><p class="nsk-kicker">Six reading shelves</p><h2 id="nsk-rak-t">Which shelf would you like to explore?</h2></header>
  <ul class="nsk-shelves__grid">
    ${categories.map((c, i) => `<li><a class="nsk-shelf" href="${c.url}">
      <span class="nsk-shelf__num" aria-hidden="true">${ROMAN[i] || i + 1}</span>
      <span class="nsk-shelf__icon">${icon(c.icon)}</span>
      <span class="nsk-shelf__name">${esc(c.name)}</span>
      <span class="nsk-shelf__desc">${esc(c.description)}</span>
      <span class="nsk-shelf__count">${c.articles.length} ${c.articles.length === 1 ? "piece" : "pieces"}</span>
    </a></li>`).join("\n    ")}
  </ul>
</section>

${rest.length ? `<section class="nsk-latest" aria-labelledby="nsk-new-t">
  <header class="nsk-heading"><p class="nsk-kicker">New on the reading desk</p><h2 id="nsk-new-t">Latest pieces</h2></header>
  <div class="nsk-grid">${rest.slice(0, 12).map((a) => card(ctx, a)).join("\n    ")}</div>
</section>` : ""}

<section class="nsk-method" aria-labelledby="nsk-cara-t">
  <header class="nsk-heading nsk-heading--light"><p class="nsk-kicker">How we work</p><h2 id="nsk-cara-t">Written with care, read at leisure</h2></header>
  <ol class="nsk-method__list">
    <li><span class="nsk-method__mark" aria-hidden="true">${icon("rak")}</span><h3>Grounded in sources</h3><p>We consult library catalogues, scholarly publications and official institutions, and we list the sources we use.</p></li>
    <li><span class="nsk-method__mark" aria-hidden="true">${icon("aksara")}</span><h3>Clear language</h3><p>We explain terms from philology and the book world with examples, so that students and general readers alike can enjoy them.</p></li>
    <li><span class="nsk-method__mark" aria-hidden="true">${icon("kuas")}</span><h3>Open to correction</h3><p>Found a mistake? Let the editors know. Every correction is recorded on our updates page.</p></li>
  </ol>
</section>

${articles.length ? `<section class="nsk-catalogue" aria-labelledby="nsk-kat-t">
  <header class="nsk-heading"><p class="nsk-kicker">Full catalogue</p><h2 id="nsk-kat-t">Every piece, shelf by shelf</h2></header>
  <div class="nsk-catalogue__cols">
    ${categories.filter((c) => c.articles.length).map((c) => `<section><h3><a href="${c.url}">${esc(c.name)}</a></h3><ol>${c.articles.map((a) => `<li><a href="${a.url}">${esc(a.title)}</a></li>`).join("")}</ol></section>`).join("\n    ")}
  </div>
</section>` : ""}`;
  return layout(
    ctx,
    { title: `${site.name} — ${site.expansion}`, description: site.description, path: "/", jsonld: [{ "@type": "CollectionPage", name: site.name, description: site.description, url: `${ctx.base}/`, inLanguage: site.lang }] },
    body,
    "home"
  );
}

export function category(ctx, c) {
  const { esc, site } = ctx;
  const body = `
<header class="nsk-pagehead">
  <nav class="nsk-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span>${esc(c.name)}</span></nav>
  <span class="nsk-pagehead__icon">${icon(c.icon)}</span>
  <h1>${esc(c.name)}</h1>
  <p class="nsk-pagehead__lead">${esc(c.description)}</p>
  <p class="nsk-pagehead__count">${c.articles.length} ${c.articles.length === 1 ? "piece" : "pieces"} on this shelf</p>
</header>
${c.articles.length ? `<section class="nsk-latest nsk-latest--shelf" aria-label="${esc(c.name)}"><div class="nsk-grid">
  ${c.articles.map((a) => card(ctx, a)).join("\n  ")}
</div></section>` : `<section class="nsk-empty" aria-label="News from the editors"><p class="nsk-empty__icon" aria-hidden="true">${icon(c.icon)}</p><p class="nsk-empty__text">The first piece on this shelf is being prepared by the editors.</p><p class="nsk-empty__sub">Feel free to browse the other shelves while we write.</p>
  <ul class="nsk-empty__shelves">${ctx.categories.filter((x) => x !== c).map((x) => `<li><a href="${x.url}">${esc(x.name)}</a></li>`).join("")}</ul></section>`}`;
  return layout(
    ctx,
    {
      title: `${c.name} · Reading Shelf`,
      description: c.description,
      path: c.url,
      jsonld: [ctx.crumbs([{ name: "Home", path: "/" }, { name: c.name, path: c.url }]), { "@type": "CollectionPage", name: c.name, description: c.description, url: `${ctx.base}${c.url}`, inLanguage: site.lang }],
    },
    body,
    "shelf"
  );
}

export function article(ctx, a) {
  const { esc, site, base } = ctx;
  const toc = a.headings.filter((h) => h.level === 2);
  const body = `
<article class="nsk-read">
  <header class="nsk-read__head">
    <nav class="nsk-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <a href="${a.cat.url}">${esc(a.cat.name)}</a></nav>
    <p class="nsk-read__shelf">${icon(a.cat.icon, "nsk-read__icon")}<span>${esc(a.cat.name)}</span></p>
    <h1 class="nsk-read__title">${esc(a.title)}</h1>
    <p class="nsk-read__lead">${esc(a.description)}</p>
    <p class="nsk-read__meta"><span>By ${esc(site.author)}</span> · <time datetime="${a.date}">${a.dateLabel}</time>${a.updated !== a.date ? ` · <span>Updated <time datetime="${a.updated}">${a.updatedLabel}</time></span>` : ""} · <span>${a.minutes} min read</span></p>
  </header>
  <div class="nsk-read__body">
    ${toc.length > 2 ? `<nav class="nsk-toc" aria-label="Contents"><p class="nsk-toc__title">Contents</p><ol>${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join("")}</ol></nav>` : ""}
    <div class="nsk-prose">
${a.html}
      <aside class="nsk-note"><p><strong>Editor's note.</strong> This piece is general information. For damaged manuscripts, rare books or important documents, ask a librarian or conservator for advice before trying to repair them yourself.</p></aside>
    </div>
  </div>
</article>
${a.related.length ? `<section class="nsk-latest nsk-latest--next" aria-labelledby="nsk-more-t">
  <header class="nsk-heading"><p class="nsk-kicker">Keep exploring</p><h2 id="nsk-more-t">Further reading</h2></header>
  <div class="nsk-grid">${a.related.map((r) => card(ctx, r)).join("")}</div>
</section>` : ""}`;
  return layout(
    ctx,
    {
      title: a.title,
      description: a.description,
      path: a.url,
      type: "article",
      jsonld: [
        ctx.crumbs([{ name: "Home", path: "/" }, { name: a.cat.name, path: a.cat.url }, { name: a.title, path: a.url }]),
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
    "read"
  );
}

export function page(ctx, p) {
  const { esc } = ctx;
  const toc = (p.headings || []).filter((h) => h.level === 2);
  const body = `
<article class="nsk-read nsk-read--page">
  <header class="nsk-read__head">
    <nav class="nsk-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span>${esc(p.title)}</span></nav>
    <h1 class="nsk-read__title">${esc(p.title)}</h1>
    ${p.description ? `<p class="nsk-read__lead">${esc(p.description)}</p>` : ""}
  </header>
  <div class="nsk-read__body${toc.length > 3 ? "" : " nsk-read__body--single"}">
    ${toc.length > 3 ? `<nav class="nsk-toc" aria-label="Contents"><p class="nsk-toc__title">Contents</p><ol>${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join("")}</ol></nav>` : ""}
    <div class="nsk-prose">
${p.html}
    </div>
  </div>
</article>`;
  return layout(ctx, { title: p.title, description: p.description, path: p.url, jsonld: [ctx.crumbs([{ name: "Home", path: "/" }, { name: p.title, path: p.url }])] }, body, "page");
}

export function notFound(ctx) {
  const { esc } = ctx;
  const body = `
<section class="nsk-lost">
  <p class="nsk-lost__code" aria-hidden="true">404</p>
  <h1>This leaf is not on our shelves</h1>
  <p>The page you are looking for may have moved or its address may be mistyped. Start again from one of these shelves:</p>
  <ul class="nsk-shelves__grid nsk-shelves__grid--small">${ctx.categories.map((c) => `<li><a class="nsk-shelf" href="${c.url}"><span class="nsk-shelf__icon">${icon(c.icon)}</span><span class="nsk-shelf__name">${esc(c.name)}</span></a></li>`).join("")}</ul>
  <p><a class="nsk-btn" href="/">Back to the home page</a></p>
</section>`;
  return layout(ctx, { title: "Page not found", description: "The page you are looking for is not on NASKARA. Go back to the home page or open one of our reading shelves.", path: "/404.html", noindex: true }, body, "lost");
}
