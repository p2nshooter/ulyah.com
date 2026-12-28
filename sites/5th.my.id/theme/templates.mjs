// LENSARA — "Kamar gelap" (the darkroom).
//
// A photograph is light caught through a small opening. The hero is a lens seen
// head-on: six iris blades slowly opening and closing over a landscape at the
// golden hour, the focus ring turning, and a strip of film running past below.
// Palette: darkroom charcoal, safelight red, silver-gelatin paper, fixer cyan
// and amber light. Pages read like a contact sheet: frames numbered like film.
// Every class here starts with "lnr-" and is LENSARA's own.

const ICONS = {
  diafragma: `<circle cx="24" cy="24" r="17" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M24 7l6 11M41 24l-11 6M24 41l-6-11M7 24l11-6M36 12l-4 12M12 36l4-12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="24" r="5" fill="none" stroke="currentColor" stroke-width="2"/>`,
  kisi: `<rect x="7" y="9" width="34" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M18.3 9v30M29.6 9v30M7 19h34M7 29h34" stroke="currentColor" stroke-width="1.6" opacity=".8"/><circle cx="29.6" cy="19" r="3" fill="currentColor"/>`,
  matahari: `<circle cx="24" cy="26" r="8" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M24 8v5M24 39v3M8 26h5M35 26h5M12.5 14.5l3.5 3.5M32 34l3.5 3.5M35.5 14.5L32 18M16 34l-3.5 3.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M6 42h36" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  kamera: `<path d="M8 16h8l3-5h10l3 5h8v21H8z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="24" cy="26" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="35" cy="20" r="1.6" fill="currentColor"/>`,
  "kamera-lipat": `<path d="M8 12h12v26H8z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 15l12 4v12l-12 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M23 16v18M26 17v16M29 18v14" stroke="currentColor" stroke-width="1.2"/><rect x="32" y="20" width="8" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M14 38v5M10 43h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  album: `<rect x="9" y="7" width="28" height="34" rx="3" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M14 7v34" stroke="currentColor" stroke-width="2"/><rect x="18" y="13" width="14" height="10" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="18" y="27" width="14" height="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M41 12v26" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".6"/>`,
};
const icon = (name, cls = "lnr-ico") =>
  `<svg class="${cls}" viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.diafragma}</svg>`;

/** Frame numbers as printed on a contact sheet. */
const frame = (i) => `${String(i + 1).padStart(2, "0")}A`;

/** The lens: a golden-hour landscape seen through six iris blades that open and close, and a running film strip. */
const lens = () => {
  const cx = 320;
  const cy = 200;
  const blades = Array.from({ length: 6 }, (_, i) => `<g transform="rotate(${i * 60} ${cx} ${cy})"><g class="lnr-blade"><path d="M${cx - 260} ${cy - 330}H${cx + 260}V${cy - 34}H${cx - 260}z" fill="url(#lnrBlade)" stroke="#5c5a63" stroke-width="1.4"/></g></g>`).join("");
  const ticks = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    const r1 = 172;
    const r2 = i % 4 ? 178 : 184;
    return `<path d="M${(cx + Math.cos(a) * r1).toFixed(1)} ${(cy + Math.sin(a) * r1).toFixed(1)}L${(cx + Math.cos(a) * r2).toFixed(1)} ${(cy + Math.sin(a) * r2).toFixed(1)}" />`;
  }).join("");
  const holes = Array.from({ length: 34 }, (_, i) => `<rect x="${i * 40 + 8}" y="398" width="18" height="9" rx="2"/><rect x="${i * 40 + 8}" y="433" width="18" height="9" rx="2"/>`).join("");
  const frames = Array.from({ length: 17 }, (_, i) => `<rect x="${i * 80 + 6}" y="410" width="68" height="20" rx="2" fill="${["#e0a33a", "#2f8f9d", "#c2352b", "#d9d3c4"][i % 4]}" opacity=".55"/>`).join("");
  return `<svg class="lnr-lens" viewBox="0 0 640 450" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="lnrSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f8f9d"/><stop offset=".55" stop-color="#f0c27a"/><stop offset="1" stop-color="#e0703a"/></linearGradient>
    <linearGradient id="lnrBlade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1b20"/><stop offset="1" stop-color="#34323a"/></linearGradient>
    <radialGradient id="lnrGlass" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff" stop-opacity=".35"/><stop offset=".4" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
    <clipPath id="lnrPort"><circle cx="${cx}" cy="${cy}" r="150"/></clipPath>
  </defs>
  <rect width="640" height="450" fill="#17161a"/>
  <g class="lnr-glow"><circle cx="${cx}" cy="${cy}" r="210" fill="#c2352b" opacity=".12"/></g>
  <circle cx="${cx}" cy="${cy}" r="196" fill="#232228" stroke="#3b3942" stroke-width="2"/>
  <g class="lnr-ring" style="transform-origin:${cx}px ${cy}px" stroke="#a9a3b4" stroke-width="1.6">${ticks}</g>
  <circle cx="${cx}" cy="${cy}" r="164" fill="#0e0d10" stroke="#55525d" stroke-width="3"/>
  <g clip-path="url(#lnrPort)">
    <rect x="${cx - 160}" y="${cy - 160}" width="320" height="320" fill="url(#lnrSky)"/>
    <circle class="lnr-sun" cx="${cx + 30}" cy="${cy + 18}" r="34" fill="#fff1c9"/>
    <path d="M${cx - 160} ${cy + 60}l60-40 40 22 52-46 58 40 44-24 66 48V${cy + 160}H${cx - 160}z" fill="#3c2a3a"/>
    <path d="M${cx - 160} ${cy + 86}h320v74h-320z" fill="#2b5f6b"/>
    <g class="lnr-ripples" stroke="#fff1c9" stroke-width="2" opacity=".55">${[0, 1, 2, 3].map((i) => `<path d="M${cx + 30 - 30 + i * 6} ${cy + 98 + i * 12}h${60 - i * 12}"/>`).join("")}</g>
    <g class="lnr-iris" style="transform-origin:${cx}px ${cy}px">${blades}</g>
    <circle cx="${cx}" cy="${cy}" r="150" fill="url(#lnrGlass)"/>
  </g>
  <circle cx="${cx}" cy="${cy}" r="150" fill="none" stroke="#6e6a77" stroke-width="2"/>
  <circle class="lnr-dot" cx="${cx}" cy="${cy - 186}" r="4" fill="#c2352b"/>
  <g class="lnr-film">
    <rect x="0" y="392" width="1360" height="56" fill="#0b0a0c"/>
    <g fill="#2a2830">${holes}</g>
    ${frames}
  </g>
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
<body class="lnr lnr--${kind}">
<a class="lnr-skip" href="#utama">Skip to content</a>
<div class="lnr-meter" aria-hidden="true"><span></span></div>
<header class="lnr-top">
  <div class="lnr-top__in">
    <a class="lnr-logo" href="/" aria-label="${esc(site.name)} — home page">
      <svg class="lnr-logo__mark" viewBox="0 0 40 40" width="36" height="36" aria-hidden="true" focusable="false"><circle cx="20" cy="20" r="18" fill="#17161a"/><circle cx="20" cy="20" r="11" fill="none" stroke="#f2efe8" stroke-width="2"/><path d="M20 9l5 9M31 20l-9 5M20 31l-5-9M9 20l9-5" stroke="#f2efe8" stroke-width="1.6"/><circle cx="20" cy="20" r="3.4" fill="#c2352b"/></svg>
      <span class="lnr-logo__name">${esc(site.name)}</span>
    </a>
    <p class="lnr-top__line">${esc(site.expansion)}</p>
    <button class="lnr-menu" type="button" aria-expanded="false" aria-controls="lnr-nav"><span aria-hidden="true" class="lnr-menu__icon"></span><span class="lnr-menu__label">Menu</span></button>
  </div>
  <nav id="lnr-nav" class="lnr-nav" aria-label="Main menu">
    <div class="lnr-nav__in">
      <a href="/">Home</a>
      ${categories.map((c) => `<a href="${c.url}">${esc(c.name)}</a>`).join("\n      ")}
      <span class="lnr-nav__gap" aria-hidden="true"></span>
      ${site.menu.map((m) => `<a class="lnr-nav__quiet" href="${m.href}">${esc(m.label)}</a>`).join("\n      ")}
    </div>
  </nav>
</header>
<main id="utama" tabindex="-1">
${body}
</main>
<footer class="lnr-foot">
  <div class="lnr-foot__in">
    <section>
      <p class="lnr-foot__name">${esc(site.name)}</p>
      <p class="lnr-foot__line">${esc(site.expansion)}</p>
      <p class="lnr-foot__desc">${esc(site.description)}</p>
    </section>
    <nav aria-label="Photography sections">
      <p class="lnr-foot__head">Sections</p>
      <ul>${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("")}</ul>
    </nav>
    <nav aria-label="Site information">
      <p class="lnr-foot__head">Information</p>
      <ul>${[...site.menu, ...site.legal.filter((l) => !site.menu.some((m) => m.href === l.href))].map((m) => `<li><a href="${m.href}">${esc(m.label)}</a></li>`).join("")}</ul>
    </nav>
  </div>
  <div class="lnr-foot__base">
    <p><span>© ${year} ${esc(site.name)} · ${esc(site.domain)}</span></p>
    <p>General photography guidance. Respect other people's copyright and the privacy of the people you photograph.</p>
  </div>
</footer>
${ctx.tail()}
</body>
</html>`;
}

/** A print on the contact sheet: frame number, section, title, summary and reading time. */
const print = (ctx, a, i, extra = "") => `<article class="lnr-print ${extra}">
  <a class="lnr-print__link" href="${a.url}">
    <span class="lnr-print__edge" aria-hidden="true"><span>${frame(i)}</span><span>${icon(a.cat.icon, "lnr-print__ico")}</span></span>
    <span class="lnr-print__cat">${ctx.esc(a.cat.name)}</span>
    <h3 class="lnr-print__title">${ctx.esc(a.title)}</h3>
    <p class="lnr-print__sum">${ctx.esc(a.description)}</p>
    <span class="lnr-print__time">${a.minutes} min read</span>
  </a>
</article>`;

const waiting = `<p class="lnr-wait"><span class="lnr-wait__dot" aria-hidden="true"></span>Our first articles are being prepared by the editors.</p>`;

export function home(ctx) {
  const { site, articles, categories, esc } = ctx;
  const [lead, ...rest] = articles;
  const body = `
<section class="lnr-hero">
  <div class="lnr-hero__in">
    <div class="lnr-hero__copy">
      <p class="lnr-eyebrow">An Indonesian photography magazine</p>
      <h1 class="lnr-hero__title">Taking pictures is <span>learning to see</span></h1>
      <p class="lnr-hero__lead">${esc(site.tagline)}.</p>
      <p class="lnr-hero__text">${esc(site.description)}</p>
      <p class="lnr-hero__cta">${lead ? `<a class="lnr-button" href="${lead.url}">Read the latest notes</a>` : ""}<a class="lnr-button lnr-button--ghost" href="/about/">About LENSARA</a></p>
    </div>
    <figure class="lnr-hero__art">${lens()}</figure>
  </div>
</section>

${lead ? `<section class="lnr-sheet lnr-sheet--lead" aria-label="Featured notes"><div class="lnr-sheet__grid">${[lead, ...rest.slice(0, 2)].map((a, i) => print(ctx, a, i, i === 0 ? "lnr-print--big" : "")).join("")}</div></section>` : `<div class="lnr-wrap">${waiting}</div>`}

<section class="lnr-rolls" aria-labelledby="lnr-rolls-t">
  <header class="lnr-title"><p class="lnr-eyebrow">Six sections</p><h2 id="lnr-rolls-t">Where shall we start today?</h2></header>
  <ol class="lnr-rolls__list">
    ${categories.map((c, i) => `<li><a class="lnr-roll" href="${c.url}">
      <span class="lnr-roll__num" aria-hidden="true">${frame(i)}</span>
      <span class="lnr-roll__ico">${icon(c.icon)}</span>
      <span class="lnr-roll__name">${esc(c.name)}</span>
      <span class="lnr-roll__desc">${esc(c.description)}</span>
      <span class="lnr-roll__count">${c.articles.length} ${c.articles.length === 1 ? "note" : "notes"}</span>
    </a></li>`).join("\n    ")}
  </ol>
</section>

${rest.length > 2 ? `<section class="lnr-sheet" aria-labelledby="lnr-new-t">
  <header class="lnr-title"><p class="lnr-eyebrow">Freshly printed</p><h2 id="lnr-new-t">Latest notes</h2></header>
  <div class="lnr-sheet__grid">${rest.slice(2, 14).map((a, i) => print(ctx, a, i + 3)).join("\n  ")}</div>
</section>` : ""}

<section class="lnr-index" aria-labelledby="lnr-index-t">
  <header class="lnr-title lnr-title--light"><p class="lnr-eyebrow">The full archive</p><h2 id="lnr-index-t">Every note, section by section</h2></header>
  <div class="lnr-index__cols">
    ${categories.map((c) => `<section><h3><a href="${c.url}">${esc(c.name)}</a></h3>${c.articles.length ? `<ul>${c.articles.map((a) => `<li><a href="${a.url}">${esc(a.title)}</a></li>`).join("")}</ul>` : `<p>This section is still waiting for its first note.</p>`}</section>`).join("\n    ")}
  </div>
</section>`;
  return layout(ctx, { title: `${site.name} — ${site.tagline}`, description: site.description, path: "/" }, body, "home");
}

export function category(ctx, c) {
  const { esc, site } = ctx;
  const n = ctx.categories.indexOf(c);
  const body = `
<header class="lnr-sec">
  <div class="lnr-sec__in">
    <nav class="lnr-trail" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">→</span> <span>${esc(c.name)}</span></nav>
    <p class="lnr-sec__num" aria-hidden="true">${frame(n)}</p>
    <h1>${esc(c.name)}</h1>
    <p class="lnr-sec__desc">${esc(c.description)}</p>
    <p class="lnr-sec__count">${c.articles.length} ${c.articles.length === 1 ? "note" : "notes"} in this section</p>
  </div>
  <span class="lnr-sec__ico">${icon(c.icon)}</span>
</header>
<section class="lnr-sheet">${c.articles.length ? `<div class="lnr-sheet__grid">${c.articles.map((a, i) => print(ctx, a, i)).join("\n  ")}</div>` : `<div class="lnr-wrap">${waiting}</div>`}</section>`;
  return layout(
    ctx,
    {
      title: `${c.name}: guides to learning photography`,
      description: c.description,
      path: c.url,
      jsonld: [ctx.crumbs([{ name: "Home", path: "/" }, { name: c.name, path: c.url }]), { "@type": "CollectionPage", name: c.name, url: `${ctx.base}${c.url}`, inLanguage: site.lang }],
    },
    body,
    "sec"
  );
}

export function article(ctx, a) {
  const { esc, site, base } = ctx;
  const toc = a.headings.filter((h) => h.level === 2);
  const body = `
<article class="lnr-read">
  <header class="lnr-read__head">
    <nav class="lnr-trail" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">→</span> <a href="${a.cat.url}">${esc(a.cat.name)}</a></nav>
    <h1 class="lnr-read__title">${esc(a.title)}</h1>
    <p class="lnr-read__lead">${esc(a.description)}</p>
    <dl class="lnr-read__exif">
      <div><dt>Author</dt><dd>${esc(site.author)}</dd></div>
      <div><dt>Published</dt><dd><time datetime="${a.date}">${a.dateLabel}</time></dd></div>
      ${a.updated !== a.date ? `<div><dt>Updated</dt><dd><time datetime="${a.updated}">${a.updatedLabel}</time></dd></div>` : ""}
      <div><dt>Reading time</dt><dd>${a.minutes} min read</dd></div>
    </dl>
  </header>
  <div class="lnr-read__cols">
    ${toc.length > 2 ? `<nav class="lnr-steps" aria-label="In this note"><p class="lnr-steps__head">In this note</p><ol>${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join("")}</ol></nav>` : ""}
    <div class="lnr-text">
${a.html}
      <aside class="lnr-aside"><p><strong>Editorial note.</strong> The camera settings in this note are a starting point, not fixed numbers; results depend on your light, equipment and subject. Ask before photographing people, and follow the rules of the places you visit.</p></aside>
    </div>
  </div>
</article>
${a.related.length ? `<section class="lnr-sheet lnr-sheet--more" aria-labelledby="lnr-more-t">
  <header class="lnr-title"><p class="lnr-eyebrow">Keep reading</p><h2 id="lnr-more-t">From the same roll of film</h2></header>
  <div class="lnr-sheet__grid">${a.related.map((r, i) => print(ctx, r, i)).join("")}</div>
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
  const body = `
<article class="lnr-read lnr-read--page">
  <header class="lnr-read__head">
    <nav class="lnr-trail" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">→</span> <span>${esc(p.title)}</span></nav>
    <h1 class="lnr-read__title">${esc(p.title)}</h1>
    ${p.updated ? `<p class="lnr-read__stamp"><span>Last reviewed</span> ${ctx.fmtDate(p.updated)}</p>` : ""}
  </header>
  <div class="lnr-read__cols lnr-read__cols--one"><div class="lnr-text">
${p.html}
  </div></div>
</article>`;
  return layout(ctx, { title: p.title, description: p.description, path: p.url, jsonld: [ctx.crumbs([{ name: "Home", path: "/" }, { name: p.title, path: p.url }])] }, body, "page");
}

export function notFound(ctx) {
  const body = `
<section class="lnr-lost">
  <p class="lnr-lost__code" aria-hidden="true">404</p>
  <h1>This frame is empty: the page was not found</h1>
  <p>The address may be mistyped or the page may have moved. Choose one of these sections to carry on:</p>
  <ol class="lnr-rolls__list">${ctx.categories.map((c, i) => `<li><a class="lnr-roll" href="${c.url}"><span class="lnr-roll__num" aria-hidden="true">${frame(i)}</span><span class="lnr-roll__ico">${icon(c.icon)}</span><span class="lnr-roll__name">${ctx.esc(c.name)}</span></a></li>`).join("")}</ol>
</section>`;
  return layout(ctx, { title: "Page not found", description: "The page you are looking for is not on LENSARA. Go back to the home page or choose one of our photography sections.", path: "/404.html", noindex: true }, body, "lost");
}
