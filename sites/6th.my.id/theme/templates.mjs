// LARASWARA — "Pendopo" (the open pavilion where a gamelan is played).
//
// The hero is a small gamelan seen at dusk: a hanging gong whose sound rings
// outward, a saron whose bronze keys are struck one after another by a
// wooden tabuh, a row of angklung tubes rocking gently, and kepatihan cipher
// numbers rising like sound. Palette: smoked teak, gamelan bronze, brass gold,
// young bamboo green and pavilion cream. Sections are numbered in kepatihan
// cipher (1 2 3 5 6 …), the way a gamelan melody is written down.
// Every class here starts with "lrs-" and belongs to LARASWARA alone.

const ICONS = {
  gong: `<path d="M8 8h32" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M16 8v6M32 8v6" stroke="currentColor" stroke-width="2"/><circle cx="24" cy="28" r="14" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="24" cy="28" r="5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="24" cy="28" r="1.6" fill="currentColor"/>`,
  angklung: `<path d="M10 40h28M12 10v30M36 10v30" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><rect x="17" y="14" width="5" height="22" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="26" y="20" width="5" height="16" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 12h24" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  dawai: `<path d="M30 8l8 8-4 2-6-6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M31 15L17 29" stroke="currentColor" stroke-width="2.2"/><ellipse cx="14" cy="33" rx="8" ry="7" transform="rotate(-45 14 33)" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="14" cy="33" r="2.2" fill="currentColor"/><path d="M27 13l8 8M25 15l8 8" stroke="currentColor" stroke-width="1" opacity=".7"/>`,
  relief: `<rect x="6" y="9" width="36" height="30" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M6 15h36M6 33h36" stroke="currentColor" stroke-width="1.6"/><circle cx="18" cy="22" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M18 25v5M15 30h6M27 21h8l-2 9h-4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`,
  tabuh: `<rect x="6" y="28" width="36" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M14 28v10M22 28v10M30 28v10" stroke="currentColor" stroke-width="1.6"/><path d="M36 8L22 22" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="20" cy="24" rx="4.5" ry="3" transform="rotate(-45 20 24)" fill="currentColor"/>`,
  gelombang: `<path d="M5 24c3-8 5-8 8 0s5 8 8 0 5-14 8-14 5 22 8 22 4-8 6-8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 40h38" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>`,
};
const icon = (name, cls = "lrs-ico") =>
  `<svg class="${cls}" viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.gong}</svg>`;

/** Kepatihan cipher: the five pelog/slendro notes in order, then the high octave marked with a dot above. */
const CIPHER = ["1", "2", "3", "5", "6", "1̇", "2̇", "3̇", "5̇", "6̇"];
const cipher = (i) => CIPHER[i % CIPHER.length];

/** The pavilion at dusk: gong, saron struck key by key, rocking angklung, rising cipher numbers. */
const pendopo = () => {
  const keys = Array.from({ length: 7 }, (_, i) => {
    const x = 178 + i * 46;
    const w = 40 - i * 1.2;
    return `<g class="lrs-key lrs-key--${i + 1}"><rect x="${x}" y="300" width="${w.toFixed(1)}" height="${(62 - i * 3).toFixed(1)}" rx="5" fill="url(#lrsBronze)" stroke="#6b4417" stroke-width="1.5"/><ellipse cx="${(x + w / 2).toFixed(1)}" cy="306" rx="${(w / 2 - 6).toFixed(1)}" ry="2.5" fill="#f6d68a" opacity=".55"/><circle class="lrs-key__ring" cx="${(x + w / 2).toFixed(1)}" cy="300" r="10" fill="none" stroke="#f6d68a" stroke-width="2"/></g>`;
  }).join("");
  const tubes = Array.from({ length: 3 }, (_, i) => {
    const x = 560 + i * 18;
    const h = 120 - i * 26;
    return `<rect x="${x}" y="${330 - h}" width="12" height="${h}" rx="6" fill="#9db35a" stroke="#4f6227" stroke-width="1.5"/><path d="M${x + 3} ${330 - h + 14}h6" stroke="#4f6227" stroke-width="1.5"/>`;
  }).join("");
  const notes = ["1", "2", "3", "5", "6", "5", "3", "2"].map((n, i) => `<text class="lrs-note lrs-note--${i + 1}" x="${150 + i * 58}" y="250">${n}</text>`).join("");
  const rings = [1, 2, 3].map((i) => `<circle class="lrs-ring lrs-ring--${i}" cx="110" cy="210" r="66" fill="none" stroke="#e2b04a" stroke-width="2"/>`).join("");
  return `<svg class="lrs-pendopo" viewBox="0 0 660 440" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="lrsDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2140"/><stop offset=".6" stop-color="#7a3f2a"/><stop offset="1" stop-color="#c7772f"/></linearGradient>
    <linearGradient id="lrsBronze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9b85c"/><stop offset=".5" stop-color="#b5752a"/><stop offset="1" stop-color="#7d4e1b"/></linearGradient>
    <radialGradient id="lrsGong" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#f3cd78"/><stop offset=".55" stop-color="#b5752a"/><stop offset="1" stop-color="#5e3a12"/></radialGradient>
  </defs>
  <rect width="660" height="440" fill="url(#lrsDusk)"/>
  <g class="lrs-stars" fill="#faf4e6">${[[60, 40], [210, 26], [330, 58], [470, 30], [600, 70], [520, 110], [280, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6"/>`).join("")}</g>
  <path d="M0 120L330 40 660 120v16H0z" fill="#1c160d"/>
  <path d="M40 136h12v304H40zM608 136h12v304h-12z" fill="#2c2214"/>
  <path d="M30 120l300-72 300 72" fill="none" stroke="#e2b04a" stroke-width="2" opacity=".6"/>
  <g class="lrs-rings">${rings}</g>
  <path d="M60 150h100M78 150v12M142 150v12" stroke="#3b2c18" stroke-width="6" stroke-linecap="round"/>
  <g class="lrs-gong"><circle cx="110" cy="210" r="48" fill="url(#lrsGong)" stroke="#5e3a12" stroke-width="2"/><circle cx="110" cy="210" r="16" fill="#d9a24a" stroke="#6b4417" stroke-width="2"/><circle cx="104" cy="204" r="5" fill="#fbe3a6" opacity=".7"/></g>
  <g class="lrs-notes" font-family="Vollkorn, Georgia, serif" font-size="26" font-weight="600" fill="#faf4e6">${notes}</g>
  <rect x="160" y="360" width="350" height="34" rx="6" fill="#4a2e14" stroke="#2a1a0a" stroke-width="2"/>
  <path d="M170 394l-10 30M500 394l10 30" stroke="#2a1a0a" stroke-width="6" stroke-linecap="round"/>
  <path d="M176 368c50 8 268 8 318 0" fill="none" stroke="#7a4f22" stroke-width="2"/>
  ${keys}
  <g class="lrs-tabuh"><path d="M450 214L360 292" stroke="#5a3b1d" stroke-width="6" stroke-linecap="round"/><ellipse cx="356" cy="296" rx="13" ry="8" transform="rotate(-40 356 296)" fill="#e7d3a8" stroke="#5a3b1d" stroke-width="2"/></g>
  <g class="lrs-angklung"><path d="M548 340h80M552 196v144M624 196v144M552 200h72" stroke="#5c4422" stroke-width="5" stroke-linecap="round"/>${tubes}</g>
  <path d="M0 424h660v16H0z" fill="#1c160d"/>
</svg>`;
};

function layout(ctx, meta, body, kind = "") {
  const { site, categories, esc } = ctx;
  const year = new Date().getFullYear();
  return `<!doctype html>
<html lang="${site.lang}">
<head>
${ctx.head(meta)}
</head>
<body class="lrs lrs--${kind}">
<a class="lrs-skip" href="#isi">Skip to content</a>
<div class="lrs-progress" aria-hidden="true"><span></span></div>
<header class="lrs-mast">
  <div class="lrs-mast__in">
    <a class="lrs-brand" href="/" aria-label="${esc(site.name)}, home page">
      <svg class="lrs-brand__mark" viewBox="0 0 44 44" width="42" height="42" aria-hidden="true" focusable="false"><circle cx="22" cy="22" r="21" fill="#241d12"/><circle cx="22" cy="23" r="12" fill="none" stroke="#e2b04a" stroke-width="2.4"/><circle cx="22" cy="23" r="4.5" fill="#e2b04a"/><path d="M9 9h26" stroke="#faf4e6" stroke-width="2" stroke-linecap="round"/></svg>
      <span class="lrs-brand__text"><span class="lrs-brand__name">${esc(site.name)}</span><span class="lrs-brand__line">${esc(site.expansion)}</span></span>
    </a>
    <button class="lrs-toggle" type="button" aria-expanded="false" aria-controls="lrs-nav"><span class="lrs-toggle__bars" aria-hidden="true"><i></i><i></i><i></i></span><span class="lrs-toggle__text">Menu</span></button>
  </div>
  <nav id="lrs-nav" class="lrs-nav" aria-label="Main navigation">
    <ul class="lrs-nav__list">
      <li><a href="/">Home</a></li>
      ${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("\n      ")}
    </ul>
    <ul class="lrs-nav__side">
      ${site.menu.map((m) => `<li><a href="${m.href}">${esc(m.label)}</a></li>`).join("\n      ")}
    </ul>
  </nav>
</header>
<main id="isi" tabindex="-1">
${body}
</main>
<footer class="lrs-foot">
  <div class="lrs-foot__in">
    <section class="lrs-foot__about">
      <p class="lrs-foot__name">${esc(site.name)}</p>
      <p class="lrs-foot__line">${esc(site.expansion)}</p>
      <p>${esc(site.description)}</p>
    </section>
    <nav aria-label="Music topics">
      <p class="lrs-foot__head">Topics</p>
      <ul>${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("")}</ul>
    </nav>
    <nav aria-label="About the site">
      <p class="lrs-foot__head">About the site</p>
      <ul>${[...site.menu, ...site.legal.filter((l) => !site.menu.some((m) => m.href === l.href))].map((m) => `<li><a href="${m.href}">${esc(m.label)}</a></li>`).join("")}</ul>
    </nav>
  </div>
  <div class="lrs-foot__base">
    <p>© ${year} ${esc(site.name)} · ${esc(site.domain)}</p>
    <p>General reading about traditional music. Respect the keepers of each tradition, your teachers and local etiquette when learning or playing an instrument.</p>
  </div>
</footer>
${ctx.tail()}
</body>
</html>`;
}

/** A card: cipher number, section, title, summary and reading time. */
const card = (ctx, a, i, extra = "") => `<article class="lrs-card ${extra}">
  <a class="lrs-card__link" href="${a.url}">
    <span class="lrs-card__top"><span class="lrs-card__num" aria-hidden="true">${cipher(i)}</span>${icon(a.cat.icon, "lrs-card__ico")}<span class="lrs-card__cat">${ctx.esc(a.cat.name)}</span></span>
    <h3 class="lrs-card__title">${ctx.esc(a.title)}</h3>
    <p class="lrs-card__sum">${ctx.esc(a.description)}</p>
    <span class="lrs-card__time">${a.minutes} min read</span>
  </a>
</article>`;

const soon = `<p class="lrs-soon"><span class="lrs-soon__wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Our first articles are being prepared by the editors.</p>`;

export function home(ctx) {
  const { site, articles, categories, esc } = ctx;
  const [lead, ...rest] = articles;
  const body = `
<section class="lrs-hero">
  <div class="lrs-hero__in">
    <div class="lrs-hero__copy">
      <p class="lrs-kicker">A magazine of traditional music</p>
      <h1 class="lrs-hero__title">Every sound <em>has a story</em></h1>
      <p class="lrs-hero__lead">${esc(site.tagline)}.</p>
      <p class="lrs-hero__text">${esc(site.description)}</p>
      <p class="lrs-hero__cta">${lead ? `<a class="lrs-btn" href="${lead.url}">Read the latest article</a>` : ""}<a class="lrs-btn lrs-btn--line" href="/about/">Get to know LARASWARA</a></p>
    </div>
    <figure class="lrs-hero__art">${pendopo()}</figure>
  </div>
  <p class="lrs-hero__score" aria-hidden="true"><span>1</span><span>2</span><span>3</span><span>5</span><span>6</span><span>1̇</span></p>
</section>

${lead ? `<section class="lrs-feature" aria-label="Featured articles"><div class="lrs-grid lrs-grid--lead">${[lead, ...rest.slice(0, 2)].map((a, i) => card(ctx, a, i, i === 0 ? "lrs-card--lead" : "")).join("")}</div></section>` : `<div class="lrs-wrap">${soon}</div>`}

<section class="lrs-ragam" aria-labelledby="lrs-ragam-t">
  <header class="lrs-head"><p class="lrs-kicker">Six topics</p><h2 id="lrs-ragam-t">Choose your way into the world of sound</h2></header>
  <ol class="lrs-ragam__list">
    ${categories.map((c, i) => `<li><a class="lrs-tile" href="${c.url}">
      <span class="lrs-tile__num" aria-hidden="true">${cipher(i)}</span>
      <span class="lrs-tile__ico">${icon(c.icon)}</span>
      <span class="lrs-tile__name">${esc(c.name)}</span>
      <span class="lrs-tile__desc">${esc(c.description)}</span>
      <span class="lrs-tile__count">${c.articles.length} ${c.articles.length === 1 ? "article" : "articles"}</span>
    </a></li>`).join("\n    ")}
  </ol>
</section>

${rest.length > 2 ? `<section class="lrs-latest" aria-labelledby="lrs-latest-t">
  <header class="lrs-head"><p class="lrs-kicker">Just heard</p><h2 id="lrs-latest-t">Latest articles</h2></header>
  <div class="lrs-grid">${rest.slice(2, 14).map((a, i) => card(ctx, a, i + 3)).join("\n  ")}</div>
</section>` : ""}

<section class="lrs-index" aria-labelledby="lrs-index-t">
  <header class="lrs-head lrs-head--dark"><p class="lrs-kicker">Complete list</p><h2 id="lrs-index-t">Every article, topic by topic</h2></header>
  <div class="lrs-index__cols">
    ${categories.map((c) => `<section><h3><a href="${c.url}">${esc(c.name)}</a></h3>${c.articles.length ? `<ul>${c.articles.map((a) => `<li><a href="${a.url}">${esc(a.title)}</a></li>`).join("")}</ul>` : `<p>This topic is still waiting for its first article.</p>`}</section>`).join("\n    ")}
  </div>
</section>`;
  return layout(ctx, { title: `${site.name} — ${site.tagline}`, description: site.description, path: "/" }, body, "home");
}

export function category(ctx, c) {
  const { esc, site } = ctx;
  const n = ctx.categories.indexOf(c);
  const body = `
<header class="lrs-band">
  <div class="lrs-band__in">
    <nav class="lrs-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span>${esc(c.name)}</span></nav>
    <p class="lrs-band__num" aria-hidden="true">${cipher(n)}</p>
    <h1>${esc(c.name)}</h1>
    <p class="lrs-band__desc">${esc(c.description)}</p>
    <p class="lrs-band__count">${c.articles.length} ${c.articles.length === 1 ? "article" : "articles"} in this topic</p>
  </div>
  <span class="lrs-band__ico">${icon(c.icon)}</span>
</header>
<section class="lrs-latest">${c.articles.length ? `<div class="lrs-grid">${c.articles.map((a, i) => card(ctx, a, i)).join("\n  ")}</div>` : `<div class="lrs-wrap">${soon}</div>`}</section>`;
  return layout(
    ctx,
    {
      title: `${c.name}: reading on traditional music`,
      description: c.description,
      path: c.url,
      jsonld: [ctx.crumbs([{ name: "Home", path: "/" }, { name: c.name, path: c.url }]), { "@type": "CollectionPage", name: c.name, url: `${ctx.base}${c.url}`, inLanguage: site.lang }],
    },
    body,
    "band"
  );
}

export function article(ctx, a) {
  const { esc, site, base } = ctx;
  const toc = a.headings.filter((h) => h.level === 2);
  const body = `
<article class="lrs-art">
  <header class="lrs-art__head">
    <nav class="lrs-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <a href="${a.cat.url}">${esc(a.cat.name)}</a></nav>
    <h1 class="lrs-art__title">${esc(a.title)}</h1>
    <p class="lrs-art__lead">${esc(a.description)}</p>
    <ul class="lrs-art__meta">
      <li><span>Author</span> ${esc(site.author)}</li>
      <li><span>Published</span> <time datetime="${a.date}">${a.dateLabel}</time></li>
      ${a.updated !== a.date ? `<li><span>Updated</span> <time datetime="${a.updated}">${a.updatedLabel}</time></li>` : ""}
      <li><span>Length</span> ${a.minutes} min read</li>
    </ul>
  </header>
  <div class="lrs-art__body">
    ${toc.length > 2 ? `<nav class="lrs-toc" aria-label="In this article"><p class="lrs-toc__head">In this article</p><ol>${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join("")}</ol></nav>` : ""}
    <div class="lrs-prose">
${a.html}
      <aside class="lrs-note"><p><strong>Editorial note.</strong> How traditional instruments are played, named and tuned can differ between regions, studios and teachers. If you learn in a group, follow your teacher's guidance and respect local etiquette.</p></aside>
    </div>
  </div>
</article>
${a.related.length ? `<section class="lrs-latest lrs-latest--more" aria-labelledby="lrs-more-t">
  <header class="lrs-head"><p class="lrs-kicker">Listen on</p><h2 id="lrs-more-t">Other articles in the same key</h2></header>
  <div class="lrs-grid">${a.related.map((r, i) => card(ctx, r, i)).join("")}</div>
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
    "art"
  );
}

export function page(ctx, p) {
  const { esc } = ctx;
  const body = `
<article class="lrs-art lrs-art--page">
  <header class="lrs-art__head">
    <nav class="lrs-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span>${esc(p.title)}</span></nav>
    <h1 class="lrs-art__title">${esc(p.title)}</h1>
    ${p.updated ? `<p class="lrs-art__stamp"><span>Last reviewed</span> ${ctx.fmtDate(p.updated)}</p>` : ""}
  </header>
  <div class="lrs-art__body lrs-art__body--one"><div class="lrs-prose">
${p.html}
  </div></div>
</article>`;
  return layout(ctx, { title: p.title, description: p.description, path: p.url, jsonld: [ctx.crumbs([{ name: "Home", path: "/" }, { name: p.title, path: p.url }])] }, body, "page");
}

export function notFound(ctx) {
  const body = `
<section class="lrs-lost">
  <p class="lrs-lost__code" aria-hidden="true">4 · 0 · 4</p>
  <h1>This note cannot be heard: page not found</h1>
  <p>The address may be mistyped or the page may have moved. Please carry on from one of these topics:</p>
  <ol class="lrs-ragam__list">${ctx.categories.map((c, i) => `<li><a class="lrs-tile" href="${c.url}"><span class="lrs-tile__num" aria-hidden="true">${cipher(i)}</span><span class="lrs-tile__ico">${icon(c.icon)}</span><span class="lrs-tile__name">${ctx.esc(c.name)}</span></a></li>`).join("")}</ol>
</section>`;
  return layout(ctx, { title: "Page not found", description: "The page you are looking for does not exist on LARASWARA. Go back to the home page or choose one of our traditional music topics.", path: "/404.html", noindex: true }, body, "lost");
}
