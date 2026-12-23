// KANVASTARA — "Gallery rooms Malam" (the gallery after closing time).
//
// A reading room built like a gallery at night: charcoal walls, warm spotlights,
// gilded frames and small wall labels. The hero is an easel on which a
// landscape paints itself stroke by stroke — a volcano, terraced fields and a
// morning sun, the oldest subject of Indonesian landscape painting — while the
// palette beside it waits with fresh dabs of colour. Every class here (kv-) is
// Kanvastara's own. Motion stops under prefers-reduced-motion.

const ICONS = {
  kuas: `<path d="M33 7l8 8-15 15-8-8z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M18 22c-5 0-9 4-9 9 0 4-2 6-4 8 7 1 15-1 17-8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>`,
  bingkai: `<rect x="6" y="8" width="36" height="32" rx="2" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="12" y="14" width="24" height="20" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M14 31l7-8 5 5 3-3 5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`,
  gunung: `<path d="M4 38l13-20 7 9 5-6 15 17z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="35" cy="11" r="4.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8 43h32" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  mata: `<path d="M4 24c5-8 12-12 20-12s15 4 20 12c-5 8-12 12-20 12S9 32 4 24z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="24" cy="24" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="24" cy="24" r="2.2" fill="currentColor"/>`,
  palet: `<path d="M24 6C13 6 5 13 5 23c0 9 7 15 13 13 3-1 2-5 5-6 4-1 6 4 11 2 5-2 9-7 9-13C43 11 34 6 24 6z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="15" cy="20" r="2.6" fill="currentColor"/><circle cx="22" cy="13" r="2.6" fill="currentColor"/><circle cx="31" cy="14" r="2.6" fill="currentColor"/><circle cx="36" cy="22" r="2.6" fill="currentColor"/>`,
  pilar: `<path d="M6 16 24 6l18 10z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M10 20v16M19 20v16M29 20v16M38 20v16M6 40h36M8 36h32" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
};
const icon = (name, cls = "") =>
  `<svg class="${cls}" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.bingkai}</svg>`;

/** The site's mark: a small gilded frame around a brush stroke. */
const mark = () => `<svg class="kv-mark__svg" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
  <rect x="3" y="3" width="42" height="42" rx="3" fill="#2a2622" stroke="#c99a48" stroke-width="3"/>
  <rect x="9" y="9" width="30" height="30" fill="#f5efe3"/>
  <path class="kv-mark__stroke" d="M12 30c5-9 9-12 13-8s8 2 11-7" fill="none" stroke="#c2452d" stroke-width="4" stroke-linecap="round"/>
  <circle cx="31" cy="16" r="3.4" fill="#2c4c8c"/>
</svg>`;

/** The hero: an easel in a spotlight; the canvas paints itself. */
const easel = () => `<svg class="kv-easel" viewBox="0 0 420 400" aria-hidden="true" focusable="false">
  <defs>
    <radialGradient id="kvSpot" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fff4d6" stop-opacity=".34"/><stop offset=".6" stop-color="#fff4d6" stop-opacity=".06"/><stop offset="1" stop-color="#fff4d6" stop-opacity="0"/></radialGradient>
    <linearGradient id="kvSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fc0d8"/><stop offset="1" stop-color="#f3dcae"/></linearGradient>
    <linearGradient id="kvWood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b4a2f"/><stop offset="1" stop-color="#8d6741"/></linearGradient>
    <clipPath id="kvCanvas"><rect x="110" y="62" width="200" height="150"/></clipPath>
  </defs>
  <path class="kv-easel__spot" d="M210 0 60 400h300z" fill="url(#kvSpot)"/>
  <g stroke="url(#kvWood)" stroke-width="9" stroke-linecap="round">
    <path d="M210 30 150 380"/><path d="M210 30 270 380"/><path d="M210 30v350"/>
  </g>
  <path d="M120 226h180" stroke="#5a3d25" stroke-width="10" stroke-linecap="round"/>
  <rect x="102" y="54" width="216" height="166" rx="3" fill="#c99a48"/>
  <rect x="106" y="58" width="208" height="158" fill="#a77a33"/>
  <g clip-path="url(#kvCanvas)">
    <rect x="110" y="62" width="200" height="150" fill="#f5efe3"/>
    <rect class="kv-wash kv-wash--sky" x="110" y="62" width="200" height="96" fill="url(#kvSky)"/>
    <circle class="kv-wash kv-wash--sun" cx="262" cy="96" r="15" fill="#f2b84b"/>
    <path class="kv-wash kv-wash--mount" d="M110 160 168 96l22 20 20-14 38 30 62 28v52H110z" fill="#4f6b7d"/>
    <path class="kv-wash kv-wash--smoke" d="M168 96c-4-8 4-12 0-20" fill="none" stroke="#e8e1d2" stroke-width="5" stroke-linecap="round"/>
    <path class="kv-wash kv-wash--field" d="M110 168c40-10 80-6 120 2s60 6 80 0v42H110z" fill="#6f8f3a"/>
    <g class="kv-strokes" fill="none" stroke-linecap="round">
      <path style="--i:0" d="M116 180c40-8 90-6 190 4" stroke="#a7c25a" stroke-width="4"/>
      <path style="--i:1" d="M116 192c50-8 110-6 190 2" stroke="#4e6b2a" stroke-width="4"/>
      <path style="--i:2" d="M116 204c60-6 120-4 190 0" stroke="#a7c25a" stroke-width="4"/>
      <path style="--i:3" d="M128 128c14-6 26-6 40 0" stroke="#f5efe3" stroke-width="3"/>
      <path style="--i:4" d="M220 82c10-4 20-4 30 0" stroke="#f5efe3" stroke-width="3"/>
    </g>
  </g>
  <g class="kv-palette">
    <path d="M300 300c-30 0-52 16-52 38 0 18 16 28 30 22 7-3 5-12 12-13 9-1 13 9 24 5 12-4 20-14 20-27 0-15-14-25-34-25z" fill="#d9b98a" stroke="#6b4a2f" stroke-width="2.5"/>
    <circle class="kv-dab" style="--i:0" cx="276" cy="324" r="6" fill="#c2452d"/>
    <circle class="kv-dab" style="--i:1" cx="292" cy="312" r="6" fill="#f2b84b"/>
    <circle class="kv-dab" style="--i:2" cx="311" cy="312" r="6" fill="#2c4c8c"/>
    <circle class="kv-dab" style="--i:3" cx="325" cy="326" r="6" fill="#6f8f3a"/>
    <circle cx="268" cy="344" r="5" fill="#f5efe3"/>
  </g>
  <g class="kv-brush">
    <path d="M336 250l40-56" stroke="#2a2622" stroke-width="6" stroke-linecap="round"/>
    <path d="M376 194l8-11" stroke="#c99a48" stroke-width="7" stroke-linecap="round"/>
    <path d="M384 183c4-6 9-9 12-8-1 4-5 9-11 12z" fill="#c2452d"/>
  </g>
  <path d="M40 392h340" stroke="#3a342e" stroke-width="3"/>
</svg>`;

const T = {
  skip: "Skip to content",
  crumbs: "Breadcrumb",
  home: "Home",
  rooms: "Gallery rooms",
  menu: "Menu",
  homeLabel: "Home",
  kicker: "The history of painting, read slowly",
  h1a: "Every painting holds",
  h1b: "its era",
  start: "Start reading",
  about: "About Kanvastara",
  roomsKicker: "Six gallery rooms",
  roomsTitle: "Choose the room you would like to visit",
  newKicker: "Freshly hung on the wall",
  newTitle: "Latest readings",
  empty: "The editors are preparing the first article.",
  emptyMore: "In the meantime, get to know our rooms and the way we write.",
  howWeWrite: "How we write",
  catalogKicker: "Full catalogue",
  catalogTitle: "Every reading, room by room",
  room: "Room",
  roomEmpty: "There are no readings in this room yet. The editors are preparing them.",
  otherRooms: "Other rooms",
  label: "Wall label",
  readTime: "Reading time",
  published: "Published",
  updated: "Updated",
  by: "Written by",
  contents: "Contents",
  noteTitle: "Editor's note.",
  note: "The date, attribution and location of a painting can change as new research appears. If you want to see the original, check the official website of the museum that owns it first, because works may be on loan or being conserved.",
  moreKicker: "Keep reading",
  moreTitle: "From the same room and the next",
  footRooms: "Gallery rooms",
  footSite: "About the site",
  disclaimer: "General reading on art history; the dates, attributions and locations of works can change as research continues.",
  notFoundTitle: "Page not found",
  notFoundText: "This wall is empty: the page you are looking for does not exist or has moved. Go back to the home page or step into one of the gallery rooms.",
  notFoundDesc: "The page you are looking for is not on Kanvastara. Go back to the home page or choose one of the gallery rooms.",
  backHome: "Back to the home page",
  homeTitle: "the history of painting in the world and Indonesia",
  catTitle: "a reading room on the history of painting",
};

const count = (n) => `${n} ${n === 1 ? "reading" : "readings"}`;
const mins = (n) => `${n} menit baca`;

function layout(ctx, meta, body, kind = "") {
  const { site, categories, esc } = ctx;
  return `<!doctype html>
<html lang="${site.lang}">
<head>
${ctx.head(meta)}
</head>
<body class="kv kv--${kind}">
<a class="kv-skip" href="#isi">${T.skip}</a>
<header class="kv-head">
  <div class="kv-head__bar">
    <a class="kv-mark" href="/" aria-label="${esc(site.name)} — ${T.homeLabel}">
      ${mark()}
      <span class="kv-mark__text"><span class="kv-mark__name">${esc(site.name)}</span><span class="kv-mark__sub">${esc(site.expansion)}</span></span>
    </a>
    <button class="kv-toggle" type="button" aria-expanded="false" aria-controls="kv-nav"><span class="kv-toggle__bars" aria-hidden="true"></span><span>${T.menu}</span></button>
  </div>
  <nav id="kv-nav" class="kv-nav" aria-label="${T.rooms}">
    <ul class="kv-nav__rooms">
      <li><a href="/">${T.home}</a></li>
      ${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("\n      ")}
    </ul>
    <ul class="kv-nav__info">
      ${site.menu.map((m) => `<li><a class="${m.promo ? "kv-nav__promo" : ""}" href="${m.href}">${esc(m.label)}</a></li>`).join("\n      ")}
    </ul>
  </nav>
  <span class="kv-progress" aria-hidden="true"><span class="kv-progress__bar"></span></span>
</header>
<main id="isi">
${body}
</main>
<footer class="kv-foot">
  <div class="kv-foot__grid">
    <section class="kv-foot__about">
      <p class="kv-foot__name">${esc(site.name)}</p>
      <p class="kv-foot__sub">${esc(site.expansion)}</p>
      <p>${esc(site.description)}</p>
    </section>
    <nav aria-label="${T.footRooms}">
      <p class="kv-foot__title">${T.footRooms}</p>
      <ul>${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("")}</ul>
    </nav>
    <nav aria-label="${T.footSite}">
      <p class="kv-foot__title">${T.footSite}</p>
      <ul>${[...site.menu, ...site.legal].filter((m, i, all) => all.findIndex((x) => x.href === m.href) === i).map((m) => `<li><a href="${m.href}">${esc(m.label)}</a></li>`).join("")}</ul>
    </nav>
  </div>
  <p class="kv-foot__legal"><span>© ${new Date().getFullYear()} ${esc(site.name)} · ${esc(site.domain)}</span> <span>${T.disclaimer}</span></p>
</footer>
${ctx.tail()}
</body>
</html>`;
}

/** A framed card with a small wall label underneath. */
const card = (ctx, a) => `<article class="kv-card">
  <a class="kv-card__link" href="${a.url}">
    <span class="kv-card__frame" aria-hidden="true">${icon(a.cat.icon, "kv-card__icon")}</span>
    <span class="kv-card__label">
      <span class="kv-card__room">${ctx.esc(a.cat.name)}</span>
      <h3 class="kv-card__title">${ctx.esc(a.title)}</h3>
      <span class="kv-card__desc">${ctx.esc(a.description)}</span>
      <span class="kv-card__meta">${mins(a.minutes)}</span>
    </span>
  </a>
</article>`;

const emptyNote = () => `<div class="kv-empty">
  <p class="kv-empty__lead">${T.empty}</p>
  <p>${T.emptyMore}</p>
  <p class="kv-empty__links"><a class="kv-btn kv-btn--line" href="/about/">${T.about}</a> <a class="kv-btn kv-btn--line" href="/editorial-policy/">${T.howWeWrite}</a></p>
</div>`;

export function home(ctx) {
  const { site, articles, categories, esc } = ctx;
  const first = articles[0];
  const body = `
<section class="kv-hero">
  <div class="kv-hero__inner">
    <div class="kv-hero__text">
      <p class="kv-kicker">${T.kicker}</p>
      <h1 class="kv-hero__title">${T.h1a} <em>${T.h1b}</em></h1>
      <p class="kv-hero__tagline">${esc(site.tagline)}</p>
      <p class="kv-hero__intro">${esc(site.description)}</p>
      <p class="kv-hero__actions">${first ? `<a class="kv-btn" href="${first.url}">${T.start}</a>` : ""}<a class="kv-btn kv-btn--line" href="/about/">${T.about}</a></p>
    </div>
    <div class="kv-hero__art">${easel()}</div>
  </div>
</section>

<section class="kv-rooms" aria-labelledby="kv-rooms-t">
  <header class="kv-sechead"><p class="kv-kicker">${T.roomsKicker}</p><h2 id="kv-rooms-t">${T.roomsTitle}</h2></header>
  <ul class="kv-rooms__wall">
    ${categories.map((c, i) => `<li><a class="kv-room" href="${c.url}" style="--n:${i}">
      <span class="kv-room__frame">${icon(c.icon, "kv-room__icon")}</span>
      <span class="kv-room__name">${esc(c.name)}</span>
      <span class="kv-room__desc">${esc(c.description)}</span>
      <span class="kv-room__count">${count(c.articles.length)}</span>
    </a></li>`).join("\n    ")}
  </ul>
</section>

<section class="kv-latest" aria-labelledby="kv-new-t">
  <header class="kv-sechead"><p class="kv-kicker">${T.newKicker}</p><h2 id="kv-new-t">${T.newTitle}</h2></header>
  ${articles.length ? `<div class="kv-grid">${articles.slice(0, 12).map((a) => card(ctx, a)).join("\n")}</div>` : emptyNote()}
</section>
${articles.length ? `
<section class="kv-catalog" aria-labelledby="kv-cat-t">
  <header class="kv-sechead kv-sechead--light"><p class="kv-kicker">${T.catalogKicker}</p><h2 id="kv-cat-t">${T.catalogTitle}</h2></header>
  <div class="kv-catalog__cols">
    ${categories.filter((c) => c.articles.length).map((c) => `<section><h3><a href="${c.url}">${esc(c.name)}</a></h3><ol>${c.articles.map((a) => `<li><a href="${a.url}">${esc(a.title)}</a></li>`).join("")}</ol></section>`).join("\n    ")}
  </div>
</section>` : ""}`;
  return layout(ctx, { title: `${site.name} — ${T.homeTitle}`, description: site.description, path: "/" }, body, "home");
}

export function category(ctx, c) {
  const { esc, site, categories } = ctx;
  const body = `
<header class="kv-roomhead">
  <div class="kv-roomhead__inner">
    <nav class="kv-crumbs" aria-label="${T.crumbs}"><a href="/">${T.home}</a> <span aria-hidden="true">/</span> <span>${esc(c.name)}</span></nav>
    <span class="kv-roomhead__icon">${icon(c.icon)}</span>
    <p class="kv-kicker">${T.room}</p>
    <h1>${esc(c.name)}</h1>
    <p class="kv-roomhead__desc">${esc(c.description)}</p>
    <p class="kv-roomhead__count">${count(c.articles.length)}</p>
  </div>
</header>
<section class="kv-latest kv-latest--room">
  ${c.articles.length ? `<div class="kv-grid">${c.articles.map((a) => card(ctx, a)).join("\n")}</div>` : `<div class="kv-empty"><p class="kv-empty__lead">${T.roomEmpty}</p></div>`}
</section>
<section class="kv-rooms kv-rooms--small" aria-labelledby="kv-other-t">
  <header class="kv-sechead"><h2 id="kv-other-t">${T.otherRooms}</h2></header>
  <ul class="kv-rooms__wall">
    ${categories.filter((x) => x !== c).map((x, i) => `<li><a class="kv-room" href="${x.url}" style="--n:${i}"><span class="kv-room__frame">${icon(x.icon, "kv-room__icon")}</span><span class="kv-room__name">${esc(x.name)}</span><span class="kv-room__count">${count(x.articles.length)}</span></a></li>`).join("\n    ")}
  </ul>
</section>`;
  return layout(
    ctx,
    {
      title: `${c.name} — ${T.catTitle}`,
      description: c.description,
      path: c.url,
      jsonld: [ctx.crumbs([{ name: T.home, path: "/" }, { name: c.name, path: c.url }]), { "@type": "CollectionPage", name: c.name, description: c.description, url: `${ctx.base}${c.url}`, inLanguage: site.lang }],
    },
    body,
    "room"
  );
}

export function article(ctx, a) {
  const { esc, site, base } = ctx;
  const toc = a.headings.filter((h) => h.level === 2);
  const body = `
<article class="kv-article">
  <header class="kv-article__head">
    <nav class="kv-crumbs" aria-label="${T.crumbs}"><a href="/">${T.home}</a> <span aria-hidden="true">/</span> <a href="${a.cat.url}">${esc(a.cat.name)}</a></nav>
    <p class="kv-kicker">${esc(a.cat.name)}</p>
    <h1 class="kv-article__title">${esc(a.title)}</h1>
    <p class="kv-article__lead">${esc(a.description)}</p>
  </header>
  <div class="kv-article__body">
    <aside class="kv-label" aria-label="${T.label}">
      <p class="kv-label__title">${T.label}</p>
      <dl>
        <div><dt>${T.room}</dt><dd><a href="${a.cat.url}">${esc(a.cat.name)}</a></dd></div>
        <div><dt>${T.readTime}</dt><dd>${mins(a.minutes)}</dd></div>
        <div><dt>${T.published}</dt><dd><time datetime="${a.date}">${a.dateLabel}</time></dd></div>
        ${a.updated !== a.date ? `<div><dt>${T.updated}</dt><dd><time datetime="${a.updated}">${a.updatedLabel}</time></dd></div>` : ""}
        <div><dt>${T.by}</dt><dd><a href="/about/">${esc(site.author)}</a></dd></div>
      </dl>
      ${toc.length > 2 ? `<p class="kv-label__title kv-label__title--toc">${T.contents}</p><ol class="kv-toc">${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join("")}</ol>` : ""}
    </aside>
    <div class="kv-prose">
${a.html}
      <aside class="kv-note"><p><strong>${T.noteTitle}</strong> ${T.note}</p></aside>
    </div>
  </div>
</article>
${a.related.length ? `<section class="kv-latest kv-latest--more" aria-labelledby="kv-more-t">
  <header class="kv-sechead"><p class="kv-kicker">${T.moreKicker}</p><h2 id="kv-more-t">${T.moreTitle}</h2></header>
  <div class="kv-grid">${a.related.map((r) => card(ctx, r)).join("")}</div>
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
<article class="kv-article kv-article--page">
  <header class="kv-article__head">
    <nav class="kv-crumbs" aria-label="${T.crumbs}"><a href="/">${T.home}</a> <span aria-hidden="true">/</span> <span>${esc(p.title)}</span></nav>
    <h1 class="kv-article__title">${esc(p.title)}</h1>
    ${p.updated ? `<p class="kv-article__lead">${T.updated} ${ctx.fmtDate(p.updated)}</p>` : ""}
  </header>
  <div class="kv-article__body kv-article__body--single"><div class="kv-prose">
${p.html}
  </div></div>
</article>`;
  return layout(ctx, { title: p.title, description: p.description, path: p.url, jsonld: [ctx.crumbs([{ name: T.home, path: "/" }, { name: p.title, path: p.url }])] }, body, "page");
}

export function notFound(ctx) {
  const body = `
<section class="kv-lost">
  <p class="kv-lost__code" aria-hidden="true">404</p>
  <h1>${T.notFoundTitle}</h1>
  <p>${T.notFoundText}</p>
  <p><a class="kv-btn" href="/">${T.backHome}</a></p>
  <ul class="kv-lost__rooms">${ctx.categories.map((c) => `<li><a href="${c.url}">${icon(c.icon, "kv-lost__icon")}<span>${ctx.esc(c.name)}</span></a></li>`).join("")}</ul>
</section>`;
  return layout(ctx, { title: T.notFoundTitle, description: T.notFoundDesc, path: "/404.html", noindex: true }, body, "lost");
}
