// LUNGSI — "Bilah tenun" (the loom).
//
// Lungsin is the warp, pakan the weft: every cloth in Nusantara begins with
// threads stretched on a frame and a shuttle passing between them. The hero is
// a loom at work — warp threads in cream and indigo, a shuttle gliding across,
// and an ikat diamond growing row by row as the weft is beaten in. Palette:
// nila (indigo), soga (brown), mengkudu (red), benang emas (gold) on a
// raw-cotton ground. Every class here starts with "lsi-" and is LUNGSI's own.

const ICONS = {
  canting: `<path d="M10 38c6-2 10-6 13-12l3-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M26 20c2-6 8-9 12-7s3 8-3 11c-4 2-7 0-9-4z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M38 26c0 4 2 7 2 9a2 2 0 1 1-4 0c0-2 2-5 2-9z" fill="currentColor"/>`,
  "alat-tenun": `<path d="M8 10h32M8 38h32" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M13 10v28M19 10v28M25 10v28M31 10v28M37 10v28" stroke="currentColor" stroke-width="1.4"/><path d="M6 24c6-4 30-4 36 0-6 4-30 4-36 0z" fill="currentColor" opacity=".85"/>`,
  "benang-emas": `<path d="M16 8h16M16 40h16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M18 8v32M30 8v32" stroke="currentColor" stroke-width="2.4"/><path d="M18 14l12 4-12 4 12 4-12 4 12 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="38" cy="30" r="3" fill="currentColor"/>`,
  kawung: `<ellipse cx="24" cy="14" rx="5" ry="8" fill="none" stroke="currentColor" stroke-width="2.4"/><ellipse cx="24" cy="34" rx="5" ry="8" fill="none" stroke="currentColor" stroke-width="2.4"/><ellipse cx="14" cy="24" rx="8" ry="5" fill="none" stroke="currentColor" stroke-width="2.4"/><ellipse cx="34" cy="24" rx="8" ry="5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="24" cy="24" r="2" fill="currentColor"/>`,
  lontar: `<path d="M8 16h32v16H8z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 21h18M12 26h22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="24" cy="24" r="1.6" fill="currentColor"/><path d="M24 32v8M20 40h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  lipatan: `<path d="M8 30l16-8 16 8-16 8z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M8 24l16-8 16 8M8 18l16-8 16 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" opacity=".7"/><path d="M36 38c0 3 2 5 2 6a2 2 0 1 1-4 0c0-1 2-3 2-6z" fill="currentColor"/>`,
};
const icon = (name, cls = "lsi-ico") =>
  `<svg class="${cls}" viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.kawung}</svg>`;

// The colours of the ikat diamond: nila, raw cotton, mengkudu and soga.
const IKAT = ["#2c3f7a", "#efe2c4", "#a23b2a", "#8a5a2b"];
const COLS = 22;
const ROWS = 13;

/** The loom: warp on two beams, an ikat diamond woven row by row, the shuttle and the beater at work. */
const loom = () => {
  const x0 = 140;
  const cw = 16;
  const y0 = 346; // the fell of the cloth, nearest the weaver: rows grow upward from here
  const rh = 11;
  const rows = Array.from({ length: ROWS }, (_, r) => {
    const cells = Array.from({ length: COLS }, (_, c) => {
      const d = Math.abs(c - (COLS - 1) / 2) + Math.abs(r - (ROWS - 1) / 2) * 1.3;
      const k = Math.floor(d / 2.2) % IKAT.length;
      return `<rect x="${x0 + c * cw}" y="${y0 - (r + 1) * rh}" width="${cw}" height="${rh - 1}" fill="${IKAT[k]}"/>`;
    }).join("");
    return `<g class="lsi-row" style="--r:${r}">${cells}</g>`;
  }).join("");
  const warp = Array.from({ length: COLS * 2 + 1 }, (_, i) => {
    const x = x0 + i * (cw / 2);
    return `<path d="M${x} 70V392" stroke="${i % 2 ? "#c9d3ef" : "#f3e7cc"}" stroke-width="1.3" opacity=".8"/>`;
  }).join("");
  const motes = Array.from({ length: 14 }, (_, i) => `<circle class="lsi-mote" style="--d:${((i * 0.73) % 5).toFixed(2)}s" cx="${(i * 89) % 600 + 20}" cy="${(i * 47) % 300 + 40}" r="${(1 + (i % 3) * 0.6).toFixed(1)}"/>`).join("");
  return `<svg class="lsi-loom" viewBox="0 0 640 440" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="lsiSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16203f"/><stop offset="1" stop-color="#26356a"/></linearGradient>
    <linearGradient id="lsiWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b07a43"/><stop offset="1" stop-color="#6e4422"/></linearGradient>
    <linearGradient id="lsiGold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f6dc8f"/><stop offset="1" stop-color="#c89b3c"/></linearGradient>
  </defs>
  <rect width="640" height="440" fill="url(#lsiSky)"/>
  <g fill="#f6dc8f" opacity=".7">${motes}</g>
  <g opacity=".12" fill="none" stroke="#f3e7cc" stroke-width="1.2">${Array.from({ length: 6 }, (_, i) => `<ellipse cx="${60 + i * 104}" cy="34" rx="16" ry="9"/><ellipse cx="${60 + i * 104}" cy="34" rx="9" ry="16"/>`).join("")}</g>
  ${warp}
  <g class="lsi-cloth">${rows}</g>
  <g class="lsi-beater"><rect x="128" y="196" width="384" height="8" rx="3" fill="url(#lsiWood)"/><path d="M134 200h372" stroke="#f3e7cc" stroke-width=".6" stroke-dasharray="2 6" opacity=".7"/></g>
  <g class="lsi-shuttle"><path d="M144 178c22-10 66-10 88 0-22 10-66 10-88 0z" fill="url(#lsiWood)" stroke="#3b2412" stroke-width="1.4"/><rect x="174" y="174" width="28" height="8" rx="4" fill="url(#lsiGold)"/><path class="lsi-weft" d="M232 178H520" stroke="#f6dc8f" stroke-width="1.6" stroke-dasharray="4 5"/></g>
  <rect x="112" y="56" width="416" height="18" rx="9" fill="url(#lsiWood)"/>
  <rect x="112" y="386" width="416" height="20" rx="10" fill="url(#lsiWood)"/>
  <path d="M120 74V386M520 74V386" stroke="#6e4422" stroke-width="6" stroke-linecap="round"/>
  <path d="M0 414h640" stroke="#c89b3c" stroke-width="2" opacity=".6"/>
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
<body class="lsi lsi--${kind}">
<a class="lsi-skip" href="#isi">Skip to content</a>
<div class="lsi-progress" aria-hidden="true"><span></span></div>
<header class="lsi-head">
  <div class="lsi-head__in">
    <a class="lsi-brand" href="/" aria-label="${esc(site.name)} — home">
      <svg class="lsi-brand__mark" viewBox="0 0 40 40" width="38" height="38" aria-hidden="true" focusable="false"><rect x="2" y="2" width="36" height="36" rx="6" fill="#1f2a4d"/><path d="M8 20l12-12 12 12-12 12z" fill="#a23b2a"/><path d="M14 20l6-6 6 6-6 6z" fill="#efe2c4"/><circle cx="20" cy="20" r="2" fill="#c89b3c"/></svg>
      <span class="lsi-brand__name">${esc(site.name)}</span>
      <span class="lsi-brand__long">${esc(site.expansion)}</span>
    </a>
    <button class="lsi-toggle" type="button" aria-expanded="false" aria-controls="lsi-nav"><span class="lsi-toggle__bars" aria-hidden="true"></span>Menu</button>
    <nav id="lsi-nav" class="lsi-nav" aria-label="Main navigation">
      <a href="/">Home</a>
      ${categories.map((c) => `<a href="${c.url}">${esc(c.name)}</a>`).join("\n      ")}
      ${site.menu.map((m) => `<a class="lsi-nav__soft" href="${m.href}">${esc(m.label)}</a>`).join("\n      ")}
    </nav>
  </div>
</header>
<main id="isi" tabindex="-1">
${body}
</main>
<footer class="lsi-foot">
  <div class="lsi-foot__selvage" aria-hidden="true"></div>
  <div class="lsi-foot__in">
    <section class="lsi-foot__about">
      <p class="lsi-foot__name">${esc(site.name)}</p>
      <p class="lsi-foot__long">${esc(site.expansion)}</p>
      <p>${esc(site.description)}</p>
    </section>
    <nav aria-label="Textile topics">
      <p class="lsi-foot__title">Topics</p>
      <ul>${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("")}</ul>
    </nav>
    <nav aria-label="About LUNGSI">
      <p class="lsi-foot__title">Editorial</p>
      <ul>${[...site.menu].map((m) => `<li><a href="${m.href}">${esc(m.label)}</a></li>`).join("")}</ul>
    </nav>
    <nav aria-label="Site policies">
      <p class="lsi-foot__title">Policies</p>
      <ul>${site.legal.map((m) => `<li><a href="${m.href}">${esc(m.label)}</a></li>`).join("")}</ul>
    </nav>
  </div>
  <p class="lsi-foot__note"><span>© ${year} ${esc(site.name)} · ${esc(site.domain)}</span> <span>General information on textile culture and cloth care, not professional conservation advice.</span></p>
</footer>
${ctx.tail()}
</body>
</html>`;
}

/** A cloth card: a woven selvage stripe in the topic's colour, the title, summary and reading time. */
const card = (ctx, a, extra = "") => `<article class="lsi-card lsi-card--${a.cat.slug} ${extra}">
  <a class="lsi-card__link" href="${a.url}">
    <span class="lsi-card__stripe" aria-hidden="true"></span>
    <span class="lsi-card__cat">${icon(a.cat.icon, "lsi-card__ico")}${ctx.esc(a.cat.name)}</span>
    <h3 class="lsi-card__title">${ctx.esc(a.title)}</h3>
    <p class="lsi-card__sum">${ctx.esc(a.description)}</p>
    <span class="lsi-card__meta">${a.minutes} min read</span>
  </a>
</article>`;

const empty = `<p class="lsi-empty">Our first articles are being prepared by the editors.</p>`;

export function home(ctx) {
  const { site, articles, categories, esc } = ctx;
  const [first, ...rest] = articles;
  const body = `
<section class="lsi-hero">
  <div class="lsi-hero__text">
    <p class="lsi-kicker">A magazine of Indonesian textiles</p>
    <h1 class="lsi-hero__title">Every length of cloth <em>holds a story</em></h1>
    <p class="lsi-hero__lead">${esc(site.tagline)}.</p>
    <p class="lsi-hero__intro">${esc(site.description)}</p>
    <p class="lsi-hero__actions">${first ? `<a class="lsi-btn" href="${first.url}">Start reading</a>` : ""}<a class="lsi-btn lsi-btn--line" href="/about/">Get to know us</a></p>
  </div>
  <figure class="lsi-hero__art">${loom()}</figure>
</section>

${first ? `<section class="lsi-feature" aria-label="Featured guides">${card(ctx, first, "lsi-card--wide")}${rest.slice(0, 2).map((a) => card(ctx, a)).join("")}</section>` : empty}

<section class="lsi-shelf" aria-labelledby="lsi-shelf-t">
  <header class="lsi-heading"><p class="lsi-kicker">Six topics</p><h2 id="lsi-shelf-t">Which cloth shall we unfold?</h2></header>
  <ul class="lsi-shelf__grid">
    ${categories.map((c) => `<li><a class="lsi-fold lsi-fold--${c.slug}" href="${c.url}">
      <span class="lsi-fold__ico">${icon(c.icon)}</span>
      <span class="lsi-fold__name">${esc(c.name)}</span>
      <span class="lsi-fold__desc">${esc(c.description)}</span>
      <span class="lsi-fold__count">${c.articles.length} ${c.articles.length === 1 ? "article" : "articles"}</span>
    </a></li>`).join("\n    ")}
  </ul>
</section>

${rest.length > 2 ? `<section class="lsi-latest" aria-labelledby="lsi-new-t">
  <header class="lsi-heading"><p class="lsi-kicker">New on LUNGSI</p><h2 id="lsi-new-t">Latest guides</h2></header>
  <div class="lsi-grid">${rest.slice(2, 14).map((a) => card(ctx, a)).join("\n  ")}</div>
</section>` : ""}

<section class="lsi-library" aria-labelledby="lsi-lib-t">
  <header class="lsi-heading lsi-heading--dark"><p class="lsi-kicker">The whole library</p><h2 id="lsi-lib-t">Every guide, topic by topic</h2></header>
  <div class="lsi-library__cols">
    ${categories.map((c) => `<section><h3><a href="${c.url}">${esc(c.name)}</a></h3>${c.articles.length ? `<ol>${c.articles.map((a) => `<li><a href="${a.url}">${esc(a.title)}</a></li>`).join("")}</ol>` : `<p>No guides in this topic yet.</p>`}</section>`).join("\n    ")}
  </div>
</section>`;
  return layout(ctx, { title: `${site.name} — ${site.tagline}`, description: site.description, path: "/" }, body, "home");
}

export function category(ctx, c) {
  const { esc, site } = ctx;
  const body = `
<header class="lsi-cathead lsi-fold--${c.slug}">
  <nav class="lsi-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span>${esc(c.name)}</span></nav>
  <span class="lsi-cathead__ico">${icon(c.icon)}</span>
  <h1>${esc(c.name)}</h1>
  <p>${esc(c.description)}</p>
  <p class="lsi-cathead__count">${c.articles.length} ${c.articles.length === 1 ? "article" : "articles"} in this topic</p>
</header>
<section class="lsi-latest lsi-latest--cat">${c.articles.length ? `<div class="lsi-grid">${c.articles.map((a) => card(ctx, a)).join("\n  ")}</div>` : empty}</section>`;
  return layout(
    ctx,
    {
      title: `${c.name}: guides to Indonesian textiles`,
      description: c.description,
      path: c.url,
      jsonld: [ctx.crumbs([{ name: "Home", path: "/" }, { name: c.name, path: c.url }]), { "@type": "CollectionPage", name: c.name, url: `${ctx.base}${c.url}`, inLanguage: site.lang }],
    },
    body,
    "cat"
  );
}

export function article(ctx, a) {
  const { esc, site, base } = ctx;
  const toc = a.headings.filter((h) => h.level === 2);
  const body = `
<article class="lsi-story">
  <header class="lsi-story__head">
    <nav class="lsi-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <a href="${a.cat.url}">${esc(a.cat.name)}</a></nav>
    <h1 class="lsi-story__title">${esc(a.title)}</h1>
    <p class="lsi-story__lead">${esc(a.description)}</p>
    <p class="lsi-story__meta"><span>By</span> <span>${esc(site.author)}</span> · <time datetime="${a.date}">${a.dateLabel}</time>${a.updated !== a.date ? ` · <span>Updated</span> <time datetime="${a.updated}">${a.updatedLabel}</time>` : ""} · <span>${a.minutes} min read</span></p>
  </header>
  <div class="lsi-story__body">
    ${toc.length > 2 ? `<nav class="lsi-toc" aria-label="Contents"><p class="lsi-toc__title">Contents</p><ol>${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join("")}</ol></nav>` : ""}
    <div class="lsi-prose">
${a.html}
      <aside class="lsi-note"><p><strong>Editorial note.</strong> This guide gives general information about textiles. The right care can differ from cloth to cloth; for old, fragile or valuable pieces, ask a textile conservator or a museum for advice before washing or repairing them.</p></aside>
    </div>
  </div>
</article>
${a.related.length ? `<section class="lsi-latest lsi-latest--next" aria-labelledby="lsi-more-t">
  <header class="lsi-heading"><p class="lsi-kicker">Read next</p><h2 id="lsi-more-t">More from the same shelf</h2></header>
  <div class="lsi-grid">${a.related.map((r) => card(ctx, r)).join("")}</div>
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
    "story"
  );
}

export function page(ctx, p) {
  const { esc } = ctx;
  const body = `
<article class="lsi-story lsi-story--page">
  <header class="lsi-story__head">
    <nav class="lsi-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span>${esc(p.title)}</span></nav>
    <h1 class="lsi-story__title">${esc(p.title)}</h1>
    ${p.updated ? `<p class="lsi-story__meta"><span>Last reviewed</span> ${ctx.fmtDate(p.updated)}</p>` : ""}
  </header>
  <div class="lsi-story__body lsi-story__body--single"><div class="lsi-prose">
${p.html}
  </div></div>
</article>`;
  return layout(ctx, { title: p.title, description: p.description, path: p.url, jsonld: [ctx.crumbs([{ name: "Home", path: "/" }, { name: p.title, path: p.url }])] }, body, "page");
}

export function notFound(ctx) {
  const body = `
<section class="lsi-lost">
  <p class="lsi-lost__code" aria-hidden="true">404</p>
  <h1>The thread you were following breaks off here</h1>
  <p>The page you are looking for does not exist. Try one of these topics:</p>
  <ul class="lsi-shelf__grid">${ctx.categories.map((c) => `<li><a class="lsi-fold lsi-fold--${c.slug}" href="${c.url}"><span class="lsi-fold__ico">${icon(c.icon)}</span><span class="lsi-fold__name">${ctx.esc(c.name)}</span></a></li>`).join("")}</ul>
</section>`;
  return layout(ctx, { title: "Page not found", description: "The page you are looking for is not on LUNGSI. Go back to the home page or open one of the Indonesian textile topics.", path: "/404.html", noindex: true }, body, "lost");
}
