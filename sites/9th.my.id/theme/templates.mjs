// KRAYONA — "Meja gambar keluarga".
//
// A family drawing table on a sunny afternoon: a sheet of paper where a crayon draws a little house, a sun and a
// rainbow line by line, a framed painting on the wall like a tiny museum, a paper kite bobbing and confetti dots
// floating up. Paper white, cobalt blue, sunflower yellow, coral and mint. Every class here starts with kry- and
// belongs to KRAYONA alone.

const ICONS = {
  museum: `<path d="M6 18L24 7l18 11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M10 20v16M18 20v16M30 20v16M38 20v16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M6 40h36M8 36h32" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`,
  kuas: `<path d="M34 6c3 0 8 5 8 8L24 30l-8-8z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M16 22c-5 0-9 4-9 9 0 4-2 7-4 9 9 1 18-1 21-9z" fill="currentColor" opacity=".85"/>`,
  bingkai: `<rect x="6" y="8" width="36" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="12" y="14" width="24" height="20" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M13 32l7-8 5 5 4-4 6 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="29" cy="19" r="2.4" fill="currentColor"/>`,
  palet: `<path d="M24 6C13 6 5 14 5 23c0 10 8 17 16 17 3 0 4-2 4-4 0-3-2-4-2-6s2-3 4-3h5c6 0 11-4 11-10C43 11 35 6 24 6z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="15" cy="20" r="3" fill="currentColor"/><circle cx="23" cy="13" r="3" fill="currentColor"/><circle cx="33" cy="15" r="3" fill="currentColor"/><circle cx="13" cy="29" r="3" fill="currentColor"/>`,
  tunas: `<path d="M24 42V22" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M24 24c0-9-6-14-15-14 0 9 6 14 15 14zM24 20c0-8 5-12 14-12 0 8-5 12-14 12z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 42h20" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`,
  layang: `<path d="M24 4l14 16-14 16-14-16z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 4v32M10 20h28" stroke="currentColor" stroke-width="1.6"/><path d="M24 36c-2 3 2 4 0 7s2 3 1 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
};
const icon = (name, cls = "") =>
  `<svg class="${cls}" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.palet}</svg>`;

const TINTS = ["sun", "coral", "mint", "sky", "grape", "peach"];

/** The drawing table: paper, a crayon drawing a house, sun and rainbow, a framed picture, a kite and confetti. */
const table = () => `<svg class="kry-scene" viewBox="0 0 640 480" role="img" aria-label="Paper on a family drawing table: a crayon draws a house, a sun and a rainbow, next to a framed painting and a kite">
  <defs>
    <linearGradient id="kryWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9f0ff"/><stop offset="1" stop-color="#d6e2ff"/></linearGradient>
    <linearGradient id="kryDesk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4c38a"/><stop offset="1" stop-color="#d99a5b"/></linearGradient>
    <filter id="kryShadow" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#1c2340" flood-opacity=".18"/></filter>
  </defs>
  <rect width="640" height="480" fill="url(#kryWall)"/>
  <g class="kry-frame" filter="url(#kryShadow)">
    <rect x="452" y="38" width="150" height="120" rx="6" fill="#2a4bb0"/>
    <rect x="464" y="50" width="126" height="96" fill="#fffdf7"/>
    <path d="M464 128l30-30 22 20 18-14 56 42H464z" fill="#3fb68b"/>
    <circle cx="560" cy="76" r="12" fill="#ffc93c"/>
    <path d="M500 164h54" stroke="#9aa6c8" stroke-width="3" stroke-linecap="round"/>
  </g>
  <g class="kry-kite"><path d="M84 54l34 40-34 40-34-40z" fill="#ff6b5b"/><path d="M84 54v80M50 94h68" stroke="#fffdf7" stroke-width="2"/><path class="kry-tail" d="M84 134c-8 14 10 18 0 32s10 18 0 34" fill="none" stroke="#2a4bb0" stroke-width="2.4" stroke-linecap="round"/></g>
  <path d="M0 330h640v150H0z" fill="url(#kryDesk)"/>
  <path d="M0 330h640" stroke="#b97a3e" stroke-width="3"/>
  <g filter="url(#kryShadow)"><path d="M110 196l380 -14 12 262-384 10z" fill="#fffdf7"/></g>
  <g class="kry-draw" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path class="kry-line kry-line--a" pathLength="1" d="M180 400v-80l60-48 60 48v80z" stroke="#2a4bb0" stroke-width="6"/>
    <path class="kry-line kry-line--b" pathLength="1" d="M226 400v-40h28v40" stroke="#ff6b5b" stroke-width="6"/>
    <path class="kry-line kry-line--c" pathLength="1" d="M412 262a30 30 0 1 0 0.1 0" stroke="#ffc93c" stroke-width="8"/>
    <path class="kry-line kry-line--d" pathLength="1" d="M412 222v-16M446 236l12-10M452 270h16M378 236l-12-10" stroke="#ffc93c" stroke-width="5"/>
    <path class="kry-line kry-line--e" pathLength="1" d="M320 420c10-70 70-110 150-110" stroke="#3fb68b" stroke-width="7"/>
    <path class="kry-line kry-line--f" pathLength="1" d="M338 420c10-56 60-90 132-90" stroke="#8d6cf0" stroke-width="7"/>
  </g>
  <g class="kry-crayon"><g transform="rotate(-38)"><rect x="-8" y="-70" width="16" height="64" rx="3" fill="#ff6b5b"/><rect x="-8" y="-58" width="16" height="10" fill="#fffdf7" opacity=".7"/><path d="M-8 -6h16l-8 16z" fill="#e0483a"/></g></g>
  <g class="kry-box" transform="translate(520 360)">
    <rect x="0" y="0" width="92" height="54" rx="6" fill="#2a4bb0"/>
    ${["#ff6b5b", "#ffc93c", "#3fb68b", "#8d6cf0", "#ff9f5b"].map((c, i) => `<rect x="${8 + i * 16}" y="-22" width="12" height="30" rx="2" fill="${c}"/><path d="M${8 + i * 16} -22l6 -10 6 10z" fill="${c}"/>`).join("")}
    <text x="46" y="36" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="15" font-weight="700" fill="#fffdf7">CRAYONS</text>
  </g>
  <g class="kry-confetti">${Array.from({ length: 14 }, (_, i) => `<circle style="--d:${((i * 0.53) % 5).toFixed(2)}s;--x:${(i % 5) * 7 - 14}px" cx="${60 + ((i * 47) % 540)}" cy="${300 - ((i * 29) % 90)}" r="${4 + (i % 3) * 2}" fill="${["#ff6b5b", "#ffc93c", "#3fb68b", "#8d6cf0", "#2a4bb0"][i % 5]}"/>`).join("")}</g>
</svg>`;

function layout(ctx, meta, body, kind = "") {
  const { site, categories, esc } = ctx;
  return `<!doctype html>
<html lang="${site.lang}">
<head>
${ctx.head(meta)}
</head>
<body class="kry kry--${kind}">
<a class="kry-skip" href="#mulai">Skip to content</a>
<div class="kry-stripe" aria-hidden="true"></div>
<header class="kry-top">
  <div class="kry-top__in">
    <a class="kry-brand" href="/" aria-label="${esc(site.name)} — Family home">
      <span class="kry-brand__mark" aria-hidden="true"><svg viewBox="0 0 48 48" width="44" height="44"><rect width="48" height="48" rx="14" fill="#2a4bb0"/><g transform="rotate(-30 24 24)"><rect x="19" y="8" width="10" height="26" rx="2" fill="#ffc93c"/><path d="M19 34h10l-5 9z" fill="#ff6b5b"/><rect x="19" y="13" width="10" height="4" fill="#fffdf7"/></g></svg></span>
      <span class="kry-brand__text"><span class="kry-brand__name" translate="no">${esc(site.name)}</span><span class="kry-brand__long">${esc(site.expansion)}</span></span>
    </a>
    <button class="kry-toggle" type="button" aria-expanded="false" aria-controls="kry-nav"><span class="kry-toggle__dots" aria-hidden="true"><i></i><i></i><i></i></span><span>Menu</span></button>
    <div class="kry-nav" id="kry-nav">
      <nav class="kry-nav__main" aria-label="Main menu">
        <a href="/">Family home</a>
        ${site.menu.map((m) => `<a href="${m.href}"${m.promo ? ' class="kry-nav__promo"' : ""}>${esc(m.label)}</a>`).join("\n        ")}
      </nav>
      <nav class="kry-nav__corners" aria-label="Reading corners">
        ${categories.map((c, i) => `<a class="kry-chip kry-chip--${TINTS[i % TINTS.length]}" href="${c.url}">${icon(c.icon, "kry-chip__icon")}<span>${esc(c.name)}</span></a>`).join("\n        ")}
      </nav>
    </div>
  </div>
</header>
<main id="mulai" class="kry-main">
${body}
</main>
<footer class="kry-foot">
  <svg class="kry-foot__wave" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 30c100-30 200 30 300 0s200-30 300 0 200 30 300 0 200-30 300 0v30H0z" fill="#1c2340"/></svg>
  <div class="kry-foot__in">
    <section class="kry-foot__about">
      <p class="kry-foot__name" translate="no">${esc(site.name)}</p>
      <p class="kry-foot__long">${esc(site.expansion)}</p>
      <p>${esc(site.description)}</p>
      <p><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></p>
    </section>
    <nav aria-label="Reading corners">
      <p class="kry-foot__title">Reading corners</p>
      <ul>${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("")}</ul>
    </nav>
    <nav aria-label="More from KRAYONA">
      <p class="kry-foot__title">More from KRAYONA</p>
      <ul>${[...site.menu, ...site.legal.filter((l) => !site.menu.some((m) => m.href === l.href))].map((m) => `<li><a href="${m.href}">${esc(m.label)}</a></li>`).join("")}</ul>
    </nav>
  </div>
  <p class="kry-foot__line"><span class="kry-foot__copy">© ${new Date().getFullYear()} ${esc(site.name)} · ${esc(site.domain)}</span> <span>General information for families and educators. Stay with children during art activities and choose materials that are safe for their age.</span></p>
</footer>
${ctx.tail()}
</body>
</html>`;
}

/** A sticky-note card, slightly tilted like a note pinned to the fridge. */
const note = (ctx, a, i = 0, extra = "") => `<article class="kry-note kry-note--${TINTS[ctx.categories.indexOf(a.cat) % TINTS.length] || "sun"} ${extra}" style="--tilt:${[-1.2, 0.8, -0.4, 1.1, -0.9, 0.5][i % 6]}deg">
  <a class="kry-note__link" href="${a.url}">
    <span class="kry-note__pin" aria-hidden="true"></span>
    <span class="kry-note__corner">${icon(a.cat.icon, "kry-note__icon")}${ctx.esc(a.cat.name)}</span>
    <h3 class="kry-note__title">${ctx.esc(a.title)}</h3>
    <p class="kry-note__text">${ctx.esc(a.description)}</p>
    <span class="kry-note__time">${a.minutes} min read</span>
  </a>
</article>`;

export function home(ctx) {
  const { site, articles, categories, esc } = ctx;
  const [first] = articles;
  const body = `
<section class="kry-hero">
  <div class="kry-hero__copy">
    <p class="kry-label">An art magazine for families</p>
    <h1 class="kry-hero__title">Art is <span class="kry-hl kry-hl--sun">looked at</span>, <span class="kry-hl kry-hl--coral">tried out</span>, and <span class="kry-hl kry-hl--mint">talked about</span> together</h1>
    <p class="kry-hero__lead">${esc(site.tagline)}.</p>
    <p class="kry-hero__text">${esc(site.description)}</p>
    <div class="kry-hero__cta">${first ? `<a class="kry-btn" href="${first.url}">Read the latest story</a>` : `<a class="kry-btn" href="${categories[0].url}">Start with the first corner</a>`}<a class="kry-btn kry-btn--soft" href="/about/">Get to know KRAYONA</a></div>
  </div>
  <figure class="kry-hero__art">${table()}</figure>
</section>

<section class="kry-corners" aria-labelledby="kry-corners-t">
  <header class="kry-head"><p class="kry-label">Six reading corners</p><h2 id="kry-corners-t">What shall we do today?</h2></header>
  <ul class="kry-corners__grid">
    ${categories.map((c, i) => `<li><a class="kry-corner kry-corner--${TINTS[i % TINTS.length]}" href="${c.url}">
      <span class="kry-corner__icon">${icon(c.icon)}</span>
      <span class="kry-corner__name">${esc(c.name)}</span>
      <span class="kry-corner__desc">${esc(c.description)}</span>
      <span class="kry-corner__count">${c.articles.length} ${c.articles.length === 1 ? "story" : "stories"}</span>
    </a></li>`).join("\n    ")}
  </ul>
</section>

${first ? `<section class="kry-board" aria-labelledby="kry-board-t">
  <header class="kry-head"><p class="kry-label">Just pinned to the board</p><h2 id="kry-board-t">Latest stories</h2></header>
  <div class="kry-notes">${articles.slice(0, 9).map((a, i) => note(ctx, a, i, i === 0 ? "kry-note--wide" : "")).join("\n    ")}</div>
</section>` : `<section class="kry-soon" aria-label="News from the editors"><span class="kry-soon__icon" aria-hidden="true">${icon("kuas")}</span><div><p class="kry-soon__title">The editors are preparing the first articles.</p><p>The brush is dipped and the paper is laid out. While you wait for the first stories, take a peek at the six reading corners above.</p></div></section>`}

<section class="kry-promise" aria-labelledby="kry-promise-t">
  <div class="kry-promise__in">
    <header class="kry-head kry-head--light"><p class="kry-label">How we write</p><h2 id="kry-promise-t">Art that suits children, writing that suits parents</h2></header>
    <ol class="kry-promise__list">
      <li><span aria-hidden="true">${icon("tunas")}</span><h3>Right for their age</h3><p>Every activity comes with a suggested age and difficulty level, so children feel challenged without feeling they have failed.</p></li>
      <li><span aria-hidden="true">${icon("palet")}</span><h3>Simple, safe materials</h3><p>We favour materials that are easy to find at home and point out when an activity needs closer supervision.</p></li>
      <li><span aria-hidden="true">${icon("bingkai")}</span><h3>The process matters more than the result</h3><p>We encourage families to enjoy activities together rather than chase a perfect picture.</p></li>
    </ol>
  </div>
</section>

${articles.length ? `<section class="kry-list" aria-labelledby="kry-list-t">
  <header class="kry-head"><p class="kry-label">Full list</p><h2 id="kry-list-t">All stories by corner</h2></header>
  <div class="kry-list__cols">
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
  const { esc, site, categories } = ctx;
  const tint = TINTS[categories.indexOf(c) % TINTS.length];
  const body = `
<header class="kry-intro kry-intro--${tint}">
  <nav class="kry-crumbs" aria-label="Breadcrumb"><a href="/">Family home</a> <span aria-hidden="true">/</span> <span>${esc(c.name)}</span></nav>
  <div class="kry-intro__row">
    <span class="kry-intro__icon">${icon(c.icon)}</span>
    <div>
      <h1>${esc(c.name)}</h1>
      <p class="kry-intro__lead">${esc(c.description)}</p>
      <p class="kry-intro__count">${c.articles.length} ${c.articles.length === 1 ? "story" : "stories"} in this corner</p>
    </div>
  </div>
</header>
${c.articles.length ? `<section class="kry-board kry-board--corner" aria-label="${esc(c.name)}"><div class="kry-notes">
  ${c.articles.map((a, i) => note(ctx, a, i)).join("\n  ")}
</div></section>` : `<section class="kry-soon" aria-label="News from the editors"><span class="kry-soon__icon" aria-hidden="true">${icon(c.icon)}</span><div><p class="kry-soon__title">The editors are preparing the first story for this corner.</p><p>In the meantime, drop by another corner:</p><ul class="kry-soon__list">${categories.filter((x) => x !== c).map((x) => `<li><a href="${x.url}">${esc(x.name)}</a></li>`).join("")}</ul></div></section>`}`;
  return layout(
    ctx,
    {
      title: `${c.name}: Art Ideas for Families`,
      description: c.description,
      path: c.url,
      jsonld: [ctx.crumbs([{ name: "Family home", path: "/" }, { name: c.name, path: c.url }]), { "@type": "CollectionPage", name: c.name, description: c.description, url: `${ctx.base}${c.url}`, inLanguage: site.lang }],
    },
    body,
    "corner"
  );
}

export function article(ctx, a) {
  const { esc, site, base, categories } = ctx;
  const tint = TINTS[categories.indexOf(a.cat) % TINTS.length];
  const toc = a.headings.filter((h) => h.level === 2);
  const body = `
<article class="kry-story">
  <header class="kry-story__head kry-story__head--${tint}">
    <nav class="kry-crumbs" aria-label="Breadcrumb"><a href="/">Family home</a> <span aria-hidden="true">/</span> <a href="${a.cat.url}">${esc(a.cat.name)}</a></nav>
    <p class="kry-story__corner">${icon(a.cat.icon, "kry-story__icon")}<span>${esc(a.cat.name)}</span></p>
    <h1 class="kry-story__title">${esc(a.title)}</h1>
    <p class="kry-story__lead">${esc(a.description)}</p>
    <ul class="kry-story__meta">
      <li>By ${esc(site.author)}</li>
      <li><time datetime="${a.date}">${a.dateLabel}</time></li>
      ${a.updated !== a.date ? `<li>Updated <time datetime="${a.updated}">${a.updatedLabel}</time></li>` : ""}
      <li>${a.minutes} min read</li>
    </ul>
  </header>
  <div class="kry-story__body">
    ${toc.length > 2 ? `<nav class="kry-map" aria-label="Story map"><p class="kry-map__title">Story map</p><ol>${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join("")}</ol></nav>` : ""}
    <div class="kry-prose">
${a.html}
      <aside class="kry-tip"><p><strong>A note for grown-ups:</strong> the age suggestions in this story are general. Get to know your own child's abilities and needs, stay close when scissors or small items are used, and choose paints and glues labelled safe for children.</p></aside>
    </div>
  </div>
</article>
${a.related.length ? `<section class="kry-board kry-board--more" aria-labelledby="kry-more-t">
  <header class="kry-head"><p class="kry-label">There is more</p><h2 id="kry-more-t">Other stories you may enjoy</h2></header>
  <div class="kry-notes">${a.related.map((r, i) => note(ctx, r, i)).join("")}</div>
</section>` : ""}`;
  return layout(
    ctx,
    {
      title: a.title,
      description: a.description,
      path: a.url,
      type: "article",
      jsonld: [
        ctx.crumbs([{ name: "Family home", path: "/" }, { name: a.cat.name, path: a.cat.url }, { name: a.title, path: a.url }]),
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
<article class="kry-story kry-story--page">
  <header class="kry-story__head kry-story__head--sky">
    <nav class="kry-crumbs" aria-label="Breadcrumb"><a href="/">Family home</a> <span aria-hidden="true">/</span> <span>${esc(p.title)}</span></nav>
    <h1 class="kry-story__title">${esc(p.title)}</h1>
    ${p.description ? `<p class="kry-story__lead">${esc(p.description)}</p>` : ""}
  </header>
  <div class="kry-story__body kry-story__body--single">
    <div class="kry-prose">
${p.html}
    </div>
  </div>
</article>`;
  return layout(ctx, { title: p.title, description: p.description, path: p.url, jsonld: [ctx.crumbs([{ name: "Family home", path: "/" }, { name: p.title, path: p.url }])] }, body, "page");
}

export function notFound(ctx) {
  const { esc } = ctx;
  const body = `
<section class="kry-lost">
  <span class="kry-lost__icon" aria-hidden="true">${icon("layang")}</span>
  <h1>The kite flew too far away</h1>
  <p>The page you are looking for is not here. The address may have changed or a letter may have been mistyped. Try one of our reading corners:</p>
  <ul class="kry-soon__list kry-soon__list--center">${ctx.categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("")}</ul>
  <p><a class="kry-btn" href="/">Back to the family home page</a></p>
</section>`;
  return layout(ctx, { title: "Page not found", description: "The page you are looking for is not on KRAYONA. Go back to the family home page or choose one of the reading corners about art for children.", path: "/404.html", noindex: true }, body, "lost");
}
