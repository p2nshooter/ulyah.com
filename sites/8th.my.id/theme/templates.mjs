// KRIYALOKA — "Bengkel di bawah atap ijuk".
//
// A maker's workshop in daylight: a potter's wheel turning while a jar rises on it, a woven bamboo mat sliding past
// underneath, a carved panel on the wall and small glints of silver. Clay cream, terracotta, teak, bamboo gold and a
// leaf green. Every class here starts with klk- and belongs to KRIYALOKA alone.

const ICONS = {
  kendi: `<path d="M18 10h12M20 10c0 4-8 6-8 16 0 8 6 14 12 14s12-6 12-14c0-10-8-12-8-16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M36 24c4 0 6-2 7-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M15 28h18" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 3"/>`,
  pahat: `<path d="M30 6l6 6-14 14-6-6z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M16 20l-8 18 4 4 18-8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M22 36c4-1 8-4 10-8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
  anyam: `<path d="M6 14h36M6 24h36M6 34h36" stroke="currentColor" stroke-width="2.2"/><path d="M12 8v6m0 10v10M24 14v10m0 10v6M36 8v6m0 10v10" stroke="currentColor" stroke-width="5" stroke-linecap="round" opacity=".55"/>`,
  cincin: `<circle cx="24" cy="28" r="12" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M18 14l6-8 6 8z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M38 10l2-3M41 15l3-1M10 10l-2-3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
  peta: `<path d="M6 12l11-4 14 4 11-4v28l-11 4-14-4-11 4z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M17 8v28M31 12v28" stroke="currentColor" stroke-width="1.6"/><circle cx="24" cy="22" r="3" fill="currentColor"/>`,
  lap: `<path d="M8 30c6-10 14-14 26-14l6 6c-4 10-12 18-24 18z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 8l2 4M20 6v4M28 8l-2 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M16 32c6-2 12-6 16-12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
};
const icon = (name, cls = "") =>
  `<svg class="${cls}" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.kendi}</svg>`;

/** A strip of woven mat: alternating over/under tiles, twice as long as needed so it can slide seamlessly. */
const mat = () => {
  let tiles = "";
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 40; c++) {
      const odd = (r + c) % 2 === 1;
      tiles += `<rect x="${c * 32}" y="${r * 16}" width="32" height="16" fill="${odd ? "#c9a25a" : "#a87d3a"}"/>`;
      tiles += odd ? `<path d="M${c * 32 + 4} ${r * 16 + 8}h24" stroke="#e5c98a" stroke-width="1.2"/>` : `<path d="M${c * 32 + 16} ${r * 16 + 2}v12" stroke="#8a6230" stroke-width="1.2"/>`;
    }
  }
  return tiles;
};

/** The workshop: carved panel, window light, the turning wheel with its rising jar, the sliding mat and silver glints. */
const workshop = () => `<svg class="klk-scene" viewBox="0 0 640 460" role="img" aria-label="A potter's wheel with a water jar being shaped, a woven bamboo mat and glints of silver">
  <defs>
    <linearGradient id="klkWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6ead6"/><stop offset="1" stop-color="#ead5b4"/></linearGradient>
    <linearGradient id="klkClay" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f3b1c"/><stop offset=".45" stop-color="#c8653a"/><stop offset=".7" stop-color="#b4532a"/><stop offset="1" stop-color="#7a3417"/></linearGradient>
    <linearGradient id="klkTeak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a4126"/><stop offset="1" stop-color="#3e2616"/></linearGradient>
    <radialGradient id="klkSun" cx=".2" cy=".1" r=".8"><stop offset="0" stop-color="#fff6df" stop-opacity=".9"/><stop offset="1" stop-color="#fff6df" stop-opacity="0"/></radialGradient>
    <clipPath id="klkMatClip"><rect x="0" y="392" width="640" height="68"/></clipPath>
  </defs>
  <rect width="640" height="460" fill="url(#klkWall)"/>
  <rect width="640" height="460" fill="url(#klkSun)"/>
  <g class="klk-panel" transform="translate(440 40)">
    <rect width="160" height="200" rx="10" fill="#7a4a2a" stroke="#4a2c18" stroke-width="3"/>
    <rect x="12" y="12" width="136" height="176" rx="6" fill="none" stroke="#c9a25a" stroke-width="1.4"/>
    ${[0, 1, 2].map((r) => [0, 1].map((c) => `<g transform="translate(${44 + c * 72} ${48 + r * 54})"><circle r="20" fill="none" stroke="#e0b878" stroke-width="2"/><path d="M0 -20c8 8 8 32 0 40M0 -20c-8 8 -8 32 0 40M-20 0c8 -8 32 -8 40 0M-20 0c8 8 32 8 40 0" fill="none" stroke="#e0b878" stroke-width="1.4"/></g>`).join("")).join("")}
  </g>
  <g class="klk-shelf">
    <path d="M40 150h180" stroke="#6a4126" stroke-width="6" stroke-linecap="round"/>
    <path d="M62 150c-6-20 0-38 14-40h8c14 2 20 20 14 40z" fill="#9b4a26"/><path d="M70 110h20" stroke="#5a2a14" stroke-width="3"/>
    <path d="M128 150c-12-4-16-24-6-34 6-6 22-6 28 0 10 10 6 30-6 34z" fill="#3c5a41"/><path d="M132 120h20" stroke="#24382a" stroke-width="2"/>
    <path d="M176 150v-26h30v26z" fill="#c9a25a"/><path d="M176 132h30M176 140h30M186 124v26M196 124v26" stroke="#8a6230" stroke-width="1.4"/>
  </g>
  <ellipse cx="270" cy="384" rx="210" ry="22" fill="#3e2616" opacity=".22"/>
  <path d="M120 300h300l-20 84H140z" fill="url(#klkTeak)"/>
  <g class="klk-wheel">
    <ellipse cx="270" cy="300" rx="150" ry="28" fill="#5a3820"/>
    <ellipse cx="270" cy="294" rx="150" ry="28" fill="#8a5a36"/>
    <g class="klk-spokes" stroke="#6a4126" stroke-width="3" fill="none">
      <path d="M150 294h240"/><path d="M190 278l160 32"/><path d="M190 310l160 -32"/>
    </g>
    <ellipse cx="270" cy="294" rx="44" ry="9" fill="#b07a4a"/>
  </g>
  <g class="klk-jar">
    <path d="M232 292c-8-30-24-46-24-80 0-22 18-36 40-42v-14h44v14c22 6 40 20 40 42 0 34-16 50-24 80z" fill="url(#klkClay)"/>
    <path d="M248 156h44" stroke="#6b2a12" stroke-width="4" stroke-linecap="round"/>
    <path class="klk-rings" d="M214 214c30 8 82 8 112 0M218 240c28 8 76 8 104 0M226 266c24 6 64 6 88 0" fill="none" stroke="#e08a5c" stroke-width="1.6" opacity=".7"/>
  </g>
  <g class="klk-mat" clip-path="url(#klkMatClip)"><g class="klk-mat__run" transform="translate(0 396)">${mat()}</g></g>
  <path d="M0 392h640" stroke="#6a4126" stroke-width="3"/>
  <g class="klk-glints" fill="#ffffff">${[[470, 300], [520, 340], [585, 290], [552, 372], [606, 336]].map(([x, y], i) => `<path style="--d:${(i * 0.6).toFixed(1)}s" d="M${x} ${y - 9}l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>`).join("")}</g>
  <g class="klk-silver" transform="translate(500 316)"><circle r="26" fill="none" stroke="#a9b1b8" stroke-width="5"/><circle r="26" fill="none" stroke="#e6eaee" stroke-width="1.4" stroke-dasharray="6 10"/><path d="M-8 -26l8 -12 8 12" fill="#cfd6db" stroke="#8d969d" stroke-width="1.2"/></g>
</svg>`;

function layout(ctx, meta, body, kind = "") {
  const { site, categories, esc } = ctx;
  return `<!doctype html>
<html lang="${site.lang}">
<head>
${ctx.head(meta)}
</head>
<body class="klk klk--${kind}">
<a class="klk-skip" href="#konten">Skip to content</a>
<header class="klk-head">
  <div class="klk-head__in">
    <a class="klk-logo" href="/" aria-label="${esc(site.name)} — Home">
      <span class="klk-logo__mark" aria-hidden="true"><svg viewBox="0 0 48 48" width="42" height="42"><rect width="48" height="48" rx="12" fill="#b4532a"/><path d="M18 11h12M20 11c0 4-8 6-8 15 0 8 6 13 12 13s12-5 12-13c0-9-8-11-8-15" fill="#f3e7d6"/><path d="M14 27h20M15 32h18" stroke="#b4532a" stroke-width="1.6"/></svg></span>
      <span class="klk-logo__words"><span class="klk-logo__name" translate="no">${esc(site.name)}</span><span class="klk-logo__sub">${esc(site.expansion)}</span></span>
    </a>
    <button class="klk-burger" type="button" aria-expanded="false" aria-controls="klk-drawer"><span class="klk-burger__lines" aria-hidden="true"><i></i><i></i><i></i></span><span class="klk-burger__text">Menu</span></button>
    <nav class="klk-drawer" id="klk-drawer" aria-label="Site menu">
      <a href="/">Home</a>
      ${site.menu.map((m) => `<a href="${m.href}"${m.promo ? ' class="klk-drawer__promo"' : ""}>${esc(m.label)}</a>`).join("\n      ")}
    </nav>
  </div>
  <nav class="klk-board" aria-label="Craft workshops">
    <div class="klk-board__in">
      ${categories.map((c) => `<a class="klk-board__tool" href="${c.url}">${icon(c.icon, "klk-board__icon")}<span>${esc(c.name)}</span></a>`).join("\n      ")}
    </div>
  </nav>
</header>
<main id="konten" class="klk-main">
${body}
</main>
<footer class="klk-foot">
  <div class="klk-foot__weave" aria-hidden="true"></div>
  <div class="klk-foot__in">
    <section class="klk-foot__about">
      <p class="klk-foot__name" translate="no">${esc(site.name)}</p>
      <p class="klk-foot__sub">${esc(site.expansion)}</p>
      <p>${esc(site.description)}</p>
      <p><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></p>
    </section>
    <nav aria-label="Craft workshops">
      <p class="klk-foot__title">Craft workshops</p>
      <ul>${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("")}</ul>
    </nav>
    <nav aria-label="About the site">
      <p class="klk-foot__title">About the site</p>
      <ul>${[...site.menu, ...site.legal.filter((l) => !site.menu.some((m) => m.href === l.href))].map((m) => `<li><a href="${m.href}">${esc(m.label)}</a></li>`).join("")}</ul>
    </nav>
  </div>
  <p class="klk-foot__line"><span class="klk-foot__copy">© ${new Date().getFullYear()} ${esc(site.name)} · ${esc(site.domain)}</span> <span>General guidance on crafts. For heirlooms or valuable pieces, ask a conservator or an experienced maker about their care.</span></p>
</footer>
${ctx.tail()}
</body>
</html>`;
}

/** A tag card, like the paper label tied to a finished piece in a workshop. */
const tag = (ctx, a, extra = "") => `<article class="klk-tag ${extra}">
  <a class="klk-tag__link" href="${a.url}">
    <span class="klk-tag__hole" aria-hidden="true"></span>
    <span class="klk-tag__cat">${icon(a.cat.icon, "klk-tag__icon")}${ctx.esc(a.cat.name)}</span>
    <h3 class="klk-tag__title">${ctx.esc(a.title)}</h3>
    <p class="klk-tag__text">${ctx.esc(a.description)}</p>
    <span class="klk-tag__time">${a.minutes} min read</span>
  </a>
</article>`;

export function home(ctx) {
  const { site, articles, categories, esc } = ctx;
  const [first, ...rest] = articles;
  const body = `
<section class="klk-hero">
  <div class="klk-hero__copy">
    <p class="klk-eyebrow">A magazine of Indonesian crafts</p>
    <h1 class="klk-hero__title">From clay, wood and fibre, <span>handmade work is born</span></h1>
    <p class="klk-hero__lead">${esc(site.tagline)}.</p>
    <p class="klk-hero__text">${esc(site.description)}</p>
    <div class="klk-hero__cta">${first ? `<a class="klk-button" href="${first.url}">Read the latest piece</a>` : `<a class="klk-button" href="${categories[0].url}">Enter the first workshop</a>`}<a class="klk-button klk-button--line" href="/about/">About KRIYALOKA</a></div>
  </div>
  <figure class="klk-hero__art">${workshop()}</figure>
</section>

<section class="klk-stations" aria-labelledby="klk-st-t">
  <header class="klk-title"><p class="klk-eyebrow">Six workshops</p><h2 id="klk-st-t">Choose the material you want to get to know</h2></header>
  <ul class="klk-stations__grid">
    ${categories.map((c) => `<li><a class="klk-station" href="${c.url}">
      <span class="klk-station__icon">${icon(c.icon)}</span>
      <span class="klk-station__name">${esc(c.name)}</span>
      <span class="klk-station__desc">${esc(c.description)}</span>
      <span class="klk-station__count">${c.articles.length} ${c.articles.length === 1 ? "review" : "reviews"}</span>
    </a></li>`).join("\n    ")}
  </ul>
</section>

${first ? `<section class="klk-fresh" aria-labelledby="klk-new-t">
  <header class="klk-title"><p class="klk-eyebrow">Fresh from the kiln</p><h2 id="klk-new-t">Latest pieces</h2></header>
  <div class="klk-tags">${[first, ...rest].slice(0, 9).map((a, i) => tag(ctx, a, i === 0 ? "klk-tag--big" : "")).join("\n    ")}</div>
</section>` : `<section class="klk-wait" aria-label="News from the editors"><span class="klk-wait__icon" aria-hidden="true">${icon("kendi")}</span><div><p class="klk-wait__title">Our first articles are being prepared by the editors.</p><p>Like earthenware that has to dry in the sun before it is fired, our writing needs time too. In the meantime, have a look at the six workshops above.</p></div></section>`}

<section class="klk-values" aria-labelledby="klk-val-t">
  <div class="klk-values__in">
    <header class="klk-title klk-title--dark"><p class="klk-eyebrow">Our principles</p><h2 id="klk-val-t">Respecting the hands that make</h2></header>
    <div class="klk-values__grid">
      <div class="klk-value"><span aria-hidden="true">${icon("pahat")}</span><h3>Techniques explained as they are</h3><p>We describe the materials, tools and stages of work so that readers understand why a piece takes time and skill.</p></div>
      <div class="klk-value"><span aria-hidden="true">${icon("peta")}</span><h3>Naming origins and centres</h3><p>Craft traditions are born in particular places. We try to name the home region of each technique and motif accurately and respectfully.</p></div>
      <div class="klk-value"><span aria-hidden="true">${icon("lap")}</span><h3>Safe care</h3><p>We favour care tips that are gentle and reversible. For valuable objects, we always suggest asking an expert.</p></div>
    </div>
  </div>
</section>

${articles.length ? `<section class="klk-index" aria-labelledby="klk-idx-t">
  <header class="klk-title"><p class="klk-eyebrow">Full index</p><h2 id="klk-idx-t">Every piece, workshop by workshop</h2></header>
  <div class="klk-index__cols">
    ${categories.filter((c) => c.articles.length).map((c) => `<section><h3><a href="${c.url}">${esc(c.name)}</a></h3><ul>${c.articles.map((a) => `<li><a href="${a.url}">${esc(a.title)}</a></li>`).join("")}</ul></section>`).join("\n    ")}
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
<header class="klk-bench">
  <nav class="klk-path" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">›</span> <span>${esc(c.name)}</span></nav>
  <div class="klk-bench__row">
    <span class="klk-bench__icon">${icon(c.icon)}</span>
    <div>
      <h1>${esc(c.name)}</h1>
      <p class="klk-bench__lead">${esc(c.description)}</p>
      <p class="klk-bench__count">${c.articles.length} ${c.articles.length === 1 ? "review" : "reviews"} in this workshop</p>
    </div>
  </div>
</header>
${c.articles.length ? `<section class="klk-fresh klk-fresh--bench" aria-label="${esc(c.name)}"><div class="klk-tags">
  ${c.articles.map((a) => tag(ctx, a)).join("\n  ")}
</div></section>` : `<section class="klk-wait" aria-label="News from the editors"><span class="klk-wait__icon" aria-hidden="true">${icon(c.icon)}</span><div><p class="klk-wait__title">The first piece in this workshop is being prepared by the editors.</p><p>While you wait, explore the other workshops:</p><ul class="klk-wait__list">${ctx.categories.filter((x) => x !== c).map((x) => `<li><a href="${x.url}">${esc(x.name)}</a></li>`).join("")}</ul></div></section>`}`;
  return layout(
    ctx,
    {
      title: `${c.name}: Techniques and Care`,
      description: c.description,
      path: c.url,
      jsonld: [ctx.crumbs([{ name: "Home", path: "/" }, { name: c.name, path: c.url }]), { "@type": "CollectionPage", name: c.name, description: c.description, url: `${ctx.base}${c.url}`, inLanguage: site.lang }],
    },
    body,
    "bench"
  );
}

export function article(ctx, a) {
  const { esc, site, base } = ctx;
  const toc = a.headings.filter((h) => h.level === 2);
  const body = `
<article class="klk-piece">
  <header class="klk-piece__head">
    <nav class="klk-path" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">›</span> <a href="${a.cat.url}">${esc(a.cat.name)}</a></nav>
    <p class="klk-piece__cat">${icon(a.cat.icon, "klk-piece__icon")}<span>${esc(a.cat.name)}</span></p>
    <h1 class="klk-piece__title">${esc(a.title)}</h1>
    <p class="klk-piece__lead">${esc(a.description)}</p>
    <ul class="klk-piece__meta">
      <li>Written by ${esc(site.author)}</li>
      <li><time datetime="${a.date}">${a.dateLabel}</time></li>
      ${a.updated !== a.date ? `<li>Updated <time datetime="${a.updated}">${a.updatedLabel}</time></li>` : ""}
      <li>${a.minutes} min read</li>
    </ul>
  </header>
  <div class="klk-piece__wrap">
    ${toc.length > 2 ? `<nav class="klk-steps" aria-label="In this piece"><p class="klk-steps__title">In this piece</p><ol>${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join("")}</ol></nav>` : ""}
    <div class="klk-text">
${a.html}
      <aside class="klk-caution"><p><strong>Please note:</strong> this guide is general. Old craft objects, family heirlooms or valuable works should be examined by a conservator or an experienced maker before they are cleaned or repaired.</p></aside>
    </div>
  </div>
</article>
${a.related.length ? `<section class="klk-fresh klk-fresh--more" aria-labelledby="klk-more-t">
  <header class="klk-title"><p class="klk-eyebrow">From the same workshop and others</p><h2 id="klk-more-t">Related pieces</h2></header>
  <div class="klk-tags">${a.related.map((r) => tag(ctx, r)).join("")}</div>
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
    "piece"
  );
}

export function page(ctx, p) {
  const { esc } = ctx;
  const body = `
<article class="klk-piece klk-piece--page">
  <header class="klk-piece__head">
    <nav class="klk-path" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">›</span> <span>${esc(p.title)}</span></nav>
    <h1 class="klk-piece__title">${esc(p.title)}</h1>
    ${p.description ? `<p class="klk-piece__lead">${esc(p.description)}</p>` : ""}
  </header>
  <div class="klk-piece__wrap klk-piece__wrap--single">
    <div class="klk-text">
${p.html}
    </div>
  </div>
</article>`;
  return layout(ctx, { title: p.title, description: p.description, path: p.url, jsonld: [ctx.crumbs([{ name: "Home", path: "/" }, { name: p.title, path: p.url }])] }, body, "page");
}

export function notFound(ctx) {
  const { esc } = ctx;
  const body = `
<section class="klk-lost">
  <span class="klk-lost__shard" aria-hidden="true">${icon("kendi")}</span>
  <h1>This jar cracked before it arrived</h1>
  <p>The page you are looking for could not be found. Perhaps the address has changed or was mistyped. Please choose one of our workshops:</p>
  <ul class="klk-wait__list klk-wait__list--center">${ctx.categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("")}</ul>
  <p><a class="klk-button" href="/">Back to the home page</a></p>
</section>`;
  return layout(ctx, { title: "Page not found", description: "The page you are looking for does not exist on KRIYALOKA. Go back to the home page or choose one of our craft workshops.", path: "/404.html", noindex: true }, body, "lost");
}
