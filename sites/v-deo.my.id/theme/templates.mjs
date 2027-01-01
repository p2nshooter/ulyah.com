// BIOSKARA — "The projection room".
//
// The lights go down, a projector starts to turn and a drawn runner crosses the screen: twelve still pictures that
// the eye joins into a movement. The site is laid out like a film in the making. Every topic is a reel in its
// canister, every guide a storyboard panel, and while you read, a playhead moves along the edit timeline at the top.
// All classes here (bio-, panel-, reel-, line-) are BIOSKARA's own.

const RAD = Math.PI / 180;
const n1 = (x) => Number(x.toFixed(1));
const from = ([x, y], len, deg) => [x + Math.sin(deg * RAD) * len, y + Math.cos(deg * RAD) * len];
const line = (...pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${n1(x)} ${n1(y)}`).join("");
export const FRAMES = 12;

/** One of twelve poses of a running figure, drawn from joint angles; the hip is at (0, 0). */
function pose(i) {
  const t = (i / FRAMES) * 2 * Math.PI;
  const hip = [0, -5 * Math.abs(Math.sin(t))];
  const neck = from(hip, 46, 180 - 12);
  const leg = (p) => {
    const thigh = 40 * Math.sin(p) + 10;
    const knee = from(hip, 30, thigh);
    const shin = thigh - (14 + 82 * Math.max(0, Math.cos(p)));
    const foot = from(knee, 30, shin);
    return line(hip, knee, foot, from(foot, 9, shin + 78));
  };
  const arm = (p) => {
    const upper = -44 * Math.sin(p);
    const elbow = from(neck, 21, upper);
    return line(neck, elbow, from(elbow, 20, upper + 88));
  };
  const head = from(neck, 15, 180 - 14);
  return (
    `<path class="far" d="${leg(t + Math.PI)}${arm(t + Math.PI)}"/>` +
    `<path d="${line(hip, neck)}${leg(t)}${arm(t)}"/>` +
    `<circle cx="${n1(head[0])}" cy="${n1(head[1])}" r="9.5"/>`
  );
}
const POSES = Array.from({ length: FRAMES }, (_, i) => pose(i));

const ICONS = {
  projector: `<circle cx="17" cy="15" r="8"/><circle cx="33" cy="13" r="6"/><path d="M9 25h27v15H9zM36 29l9-4v15l-9-4M15 40l-3 6M30 40l3 6"/><circle cx="17" cy="15" r="1.6"/><circle cx="33" cy="13" r="1.4"/>`,
  script: `<path d="M11 5h20l7 7v31H11zM31 5v7h7"/><path d="M17 19h15M20 25h9M17 31h15M20 37h9"/>`,
  camera: `<path d="M6 15h26v20H6zM32 22l10-6v18l-10-6"/><path d="M12 15l2-6h10l2 6"/><circle cx="19" cy="25" r="5.5"/>`,
  scissors: `<circle cx="12" cy="12" r="5"/><circle cx="12" cy="36" r="5"/><path d="M16 15l26 20M16 33l26-20"/><path d="M28 24h3M35 24h3"/>`,
  mic: `<rect x="18" y="5" width="12" height="22" rx="6"/><path d="M12 21c0 16 24 16 24 0M24 33v9M16 42h16"/><path d="M5 18v8M43 18v8"/>`,
  flipbook: `<path d="M8 38V14l24-6v24zM12 40l24-6V11M16 42l24-6V14"/><path d="M14 28c4-10 8-10 12-4"/><circle cx="26" cy="25" r="1.8"/>`,
};
const icon = (name, cls = "bio-icon") =>
  `<svg class="${cls}" viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.projector}</svg>`;

const two = (n) => String(n).padStart(2, "0");
const guides = (n) => `${n} ${n === 1 ? "guide" : "guides"}`;

/** A film reel with five openings; it turns in the opening scene. */
const reelArt = (cx, cy, r, cls = "") =>
  `<g class="reel-turn ${cls}" style="transform-origin:${cx}px ${cy}px"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#2b3052" stroke="#8d93b8" stroke-width="3"/>` +
  Array.from({ length: 5 }, (_, i) => `<circle cx="${n1(cx + Math.cos((i * 72 - 90) * RAD) * r * 0.58)}" cy="${n1(cy + Math.sin((i * 72 - 90) * RAD) * r * 0.58)}" r="${n1(r * 0.23)}" fill="#12142a"/>`).join("") +
  `<circle cx="${cx}" cy="${cy}" r="${n1(r * 0.13)}" fill="#ffcf70"/></g>`;

/** The projection room: projector, beam, screen with the runner, and the strip with all twelve pictures. */
const room = () => `<svg class="bio-room" viewBox="0 0 760 520" role="img" aria-label="A film projector throws a moving picture of a running figure on a screen; the film strip below shows its twelve single drawings">
  <defs>
    <linearGradient id="bioBeam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe3a1" stop-opacity=".78"/><stop offset="1" stop-color="#ffe3a1" stop-opacity=".08"/></linearGradient>
    <linearGradient id="bioCurtain" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5b0f22"/><stop offset=".5" stop-color="#8f1d35"/><stop offset="1" stop-color="#5b0f22"/></linearGradient>
    <radialGradient id="bioGlow" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f1dcae"/></radialGradient>
    <clipPath id="bioScreen"><rect x="292" y="52" width="420" height="268" rx="4"/></clipPath>
  </defs>
  <rect width="760" height="520" fill="#12142a"/>
  <path d="M262 20h480v330H262z" fill="#0c0e1f"/>
  <path d="M262 20h26v330h-26zM716 20h26v330h-26z" fill="url(#bioCurtain)"/>
  <path d="M262 20h480c-20 26-60 26-80 0-20 26-60 26-80 0-20 26-60 26-80 0-20 26-60 26-80 0-20 26-60 26-80 0-20 26-60 26-80 0z" fill="#8f1d35"/>
  <rect x="286" y="46" width="432" height="280" rx="6" fill="#0a0b18" stroke="#ffcf70" stroke-width="2"/>
  <g clip-path="url(#bioScreen)">
    <rect x="292" y="52" width="420" height="268" fill="url(#bioGlow)"/>
    <circle cx="622" cy="112" r="26" fill="#e9b04c"/>
    <path d="M292 236c60-46 118-46 176-12 56-40 150-52 244 6v90H292z" fill="#d9bd84"/>
    <path d="M292 268h420v52H292z" fill="#a9794a"/>
    <g class="bio-ground" stroke="#6f4a2b" stroke-width="4" stroke-linecap="round">${Array.from({ length: 11 }, (_, i) => `<path d="M${292 + i * 48} 286h22M${312 + i * 48} 304h12"/>`).join("")}</g>
    <g class="bio-run" data-run transform="translate(496 210)" fill="none" stroke="#1b1d34" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${POSES.map((p, i) => `<g class="fr" style="--i:${i}">${p}</g>`).join("")}</g>
    <g class="bio-scratch" stroke="#fff" stroke-width="1.2" opacity=".5"><path d="M352 52v268"/><path d="M660 52v268"/></g>
  </g>
  <path class="bio-beam" d="M168 236L292 60v252z" fill="url(#bioBeam)"/>
  <g>${reelArt(74, 122, 52)}${reelArt(176, 146, 38, "reel-turn--back")}</g>
  <path d="M34 196h128v84H34z" fill="#3a4070" stroke="#8d93b8" stroke-width="3"/>
  <path d="M162 214h20l10-8v60l-10-8h-20z" fill="#4c5390" stroke="#8d93b8" stroke-width="3"/>
  <circle cx="60" cy="238" r="12" fill="#12142a" stroke="#ffcf70" stroke-width="3"/><path d="M84 224h60M84 238h60M84 252h40" stroke="#8d93b8" stroke-width="4" stroke-linecap="round"/>
  <path d="M58 280l-16 62M138 280l16 62M98 280v62" stroke="#8d93b8" stroke-width="6" stroke-linecap="round"/>
  <path d="M0 342h262" stroke="#2b3052" stroke-width="6"/>
  <g class="bio-strip">
    <rect x="-80" y="380" width="1800" height="104" fill="#050611"/>
    ${Array.from({ length: 24 }, (_, i) => {
      const x = -72 + i * 74;
      return `<g><rect x="${x}" y="398" width="66" height="68" rx="3" fill="#f4e5c2"/><g transform="translate(${x + 31} 434) scale(.47)" fill="none" stroke="#1b1d34" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">${POSES[i % FRAMES]}</g><path d="M${x + 6} 389h10M${x + 26} 389h10M${x + 46} 389h10M${x + 6} 475h10M${x + 26} 475h10M${x + 46} 475h10" stroke="#f4e5c2" stroke-width="7"/></g>`;
    }).join("")}
  </g>
</svg>`;

const mark = `<svg class="bio-brand__mark" viewBox="0 0 52 52" width="46" height="46" aria-hidden="true" focusable="false"><circle cx="26" cy="26" r="24" fill="#ffcf70"/><circle cx="26" cy="26" r="19" fill="#12142a"/>${[0, 72, 144, 216, 288].map((d) => `<circle cx="${n1(26 + Math.cos((d - 90) * RAD) * 11.4)}" cy="${n1(26 + Math.sin((d - 90) * RAD) * 11.4)}" r="4.5" fill="#ffcf70"/>`).join("")}<circle cx="26" cy="26" r="2.8" fill="#e4572e"/></svg>`;

function layout(ctx, meta, body, kind = "") {
  const { site, categories, esc } = ctx;
  const foot = [...site.menu, ...site.legal].filter((m, i, all) => all.findIndex((x) => x.href === m.href) === i);
  return `<!doctype html>
<html lang="${site.lang}">
<head>
${ctx.head(meta)}
</head>
<body class="bio bio--${kind}">
<a class="bio-skip" href="#content">Skip to content</a>
<header class="bio-top">
  <div class="bio-top__in">
    <a class="bio-brand" href="/" aria-label="${esc(site.name)}, home page">${mark}<span class="bio-brand__words"><span class="bio-brand__name">${esc(site.name)}</span><span class="bio-brand__sub">${esc(site.expansion)}</span></span></a>
    <button class="bio-menu" type="button" aria-expanded="false" aria-controls="bio-nav"><span class="bio-menu__bars" aria-hidden="true"></span>Programme</button>
  </div>
  <nav id="bio-nav" class="bio-nav" aria-label="Programme">
    <ul>
      ${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("\n      ")}
      ${site.menu.map((m) => `<li class="bio-nav__side"><a href="${m.href}">${esc(m.label)}</a></li>`).join("\n      ")}
    </ul>
  </nav>
</header>
<main id="content" class="bio-main">
${body}
</main>
<footer class="bio-foot">
  <div class="bio-foot__in">
    <section class="bio-foot__brand"><p class="bio-foot__name">${esc(site.name)}</p><p>${esc(site.description)}</p></section>
    <nav aria-label="Reels"><p class="bio-foot__title">Six reels</p><ul>${categories.map((c) => `<li><a href="${c.url}">${esc(c.name)}</a></li>`).join("")}</ul></nav>
    <nav aria-label="About the site"><p class="bio-foot__title">Credits</p><ul>${foot.map((m) => `<li><a href="${m.href}">${esc(m.label)}</a></li>`).join("")}</ul></nav>
  </div>
  <p class="bio-foot__base">© ${new Date().getFullYear()} ${esc(site.name)} · ${esc(site.domain)} · Texts are drafted with AI tools under our <a href="/editorial-policy/">editorial policy</a>.</p>
</footer>
${ctx.tail()}
</body>
</html>`;
}

const crumbs = (ctx, items) =>
  `<nav class="bio-crumbs" aria-label="Breadcrumb"><ol>${items
    .map((it, i) => (i === items.length - 1 || !it.href ? `<li><span aria-current="page">${ctx.esc(it.name)}</span></li>` : `<li><a href="${it.href}">${ctx.esc(it.name)}</a></li>`))
    .join("")}</ol></nav>`;

/** A storyboard panel: the picture on top, the notes below it. */
const panel = (ctx, a, extra = "", lazy = true) => `<article class="panel ${extra}">
  <a class="panel__link" href="${a.url}">
    <span class="panel__frame">${a.image ? `<img src="${ctx.esc(a.image)}" alt="" width="1200" height="675"${lazy ? ' loading="lazy"' : ""} decoding="async">` : `<span class="panel__blank">${icon(a.cat.icon, "panel__icon")}</span>`}<span class="panel__reel">${ctx.esc(a.cat.name)}</span></span>
    <span class="panel__notes">
      <h3 class="panel__title">${ctx.esc(a.title)}</h3>
      <span class="panel__sum">${ctx.esc(a.description)}</span>
      <span class="panel__meta"><time datetime="${a.date}">${a.dateLabel}</time><span>${a.minutes} min read</span></span>
    </span>
  </a>
</article>`;

const empty = (title, text) => `<div class="bio-empty" role="status"><span class="bio-empty__count" aria-hidden="true">3</span><p class="bio-empty__title">${title}</p><p>${text}</p></div>`;

const canister = (ctx, c, i) => `<li><a class="reel" href="${c.url}">
      <span class="reel__disc" aria-hidden="true"><span class="reel__hub">${icon(c.icon)}</span></span>
      <span class="reel__no">Reel ${two(i + 1)}</span>
      <span class="reel__name">${ctx.esc(c.name)}</span>
      <span class="reel__desc">${ctx.esc(c.description)}</span>
      <span class="reel__count">${c.articles.length ? guides(c.articles.length) : "In preparation"}</span>
    </a></li>`;

const CHECKS = [
  ["What must the viewer know after this shot?", "If you cannot say it in one sentence, the shot is probably two shots. Film them one after the other."],
  ["Where does the light come from?", "Turn the subject towards the window or lamp before you touch any setting. Light behind a face turns the face into a shadow."],
  ["What will I hear?", "Stand still, close your eyes and listen for ten seconds. Switch off the fan, move away from the road, bring the microphone closer."],
  ["Is there room to cut?", "Record a few quiet seconds before the action starts and after it ends. The editor, often you, will need them."],
  ["Have I got the detail?", "Hands, objects, a look to the side: three close shots save a scene when the main take turns out to be unusable."],
];

export function home(ctx) {
  const { site, articles, categories, esc } = ctx;
  const body = `
<section class="bio-hero">
  <div class="bio-hero__in">
    <div class="bio-hero__text">
      <p class="bio-kicker">The projection room is open</p>
      <h1 class="bio-hero__title">Still pictures, <em>set in motion</em></h1>
      <p class="bio-hero__lead">${esc(site.tagline)}.</p>
      <p class="bio-hero__go">${articles[0] ? `<a class="bio-btn" href="${articles[0].url}">Play the latest guide</a>` : ""}<a class="bio-btn bio-btn--line" href="#reels">Choose a reel</a></p>
    </div>
    <figure class="bio-hero__art">${room()}</figure>
  </div>
</section>

<section class="bio-sec" id="reels" aria-labelledby="reels-t">
  <header class="bio-head"><p class="bio-kicker">The programme</p><h2 id="reels-t">Six reels, from the first idea to the last cut</h2></header>
  <ol class="reel-list">
    ${categories.map((c, i) => canister(ctx, c, i)).join("\n    ")}
  </ol>
</section>

<section class="bio-sec bio-sec--dark" aria-labelledby="new-t">
  <header class="bio-head"><p class="bio-kicker">Now showing</p><h2 id="new-t">The latest guides</h2></header>
  ${articles.length ? `<div class="panel-grid">${articles.slice(0, 8).map((a, i) => panel(ctx, a, i === 0 ? "panel--lead" : "", i > 0)).join("\n  ")}</div>` : empty("The first reel is being threaded.", "Our first guides are being written and checked. Until they are ready, you can try the frame-rate bench below or read how we work in our editorial policy.")}
</section>

<section class="bio-sec bio-bench" id="frame-rate-bench" aria-labelledby="bench-t">
  <div class="bio-bench__in">
    <div class="bio-bench__view"><svg viewBox="-70 -92 140 170" aria-hidden="true" focusable="false"><path class="bio-bench__floor" d="M-64 62H64"/><g class="bio-run bio-run--bench" data-bench fill="none" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round">${POSES.map((p, i) => `<g class="fr" style="--i:${i}">${p}</g>`).join("")}</g></svg></div>
    <div class="bio-bench__text">
      <p class="bio-kicker">Try it yourself</p>
      <h2 id="bench-t">The frame-rate bench</h2>
      <p>The runner consists of only twelve drawings. Whether you see twelve pictures or one movement depends on how fast they follow each other.</p>
      <div class="bio-bench__tool" hidden>
        <label for="bench-fps">Pictures per second: <output id="bench-out" for="bench-fps">12</output></label>
        <input id="bench-fps" type="range" min="1" max="24" step="1" value="12">
        <p id="bench-say" aria-live="polite"></p>
      </div>
      <table class="bio-bench__table"><caption>What the numbers mean</caption><tbody>
        <tr><th scope="row">1–6</th><td>You notice single drawings, one after the other.</td></tr>
        <tr><th scope="row">7–11</th><td>The pictures begin to merge, but the movement still jerks.</td></tr>
        <tr><th scope="row">12</th><td>Drawn animation often shows twelve new drawings a second and holds each one for two film frames.</td></tr>
        <tr><th scope="row">13–23</th><td>The range of many silent films, which were cranked by hand and shown at varying speeds.</td></tr>
        <tr><th scope="row">24</th><td>The cinema standard since sound film needed one constant speed.</td></tr>
      </tbody></table>
    </div>
  </div>
</section>

<section class="bio-sec" aria-labelledby="ask-t">
  <header class="bio-head"><p class="bio-kicker">Before you press record</p><h2 id="ask-t">Five questions that save a shoot</h2></header>
  <ol class="bio-ask">${CHECKS.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join("")}</ol>
</section>

${articles.length > 8 ? `<section class="bio-sec bio-index" aria-labelledby="all-t">
  <header class="bio-head"><p class="bio-kicker">End credits</p><h2 id="all-t">Every guide, reel by reel</h2></header>
  <div class="bio-index__cols">
    ${categories.filter((c) => c.articles.length).map((c) => `<section><h3><a href="${c.url}">${esc(c.name)}</a></h3><ul>${c.articles.map((a) => `<li><a href="${a.url}">${esc(a.title)}</a></li>`).join("")}</ul></section>`).join("\n    ")}
  </div>
</section>` : ""}`;
  return layout(ctx, { title: `${site.name}: ${site.expansion}`, description: site.description, path: "/" }, body, "home");
}

export function category(ctx, c) {
  const { esc, site, categories } = ctx;
  const i = categories.findIndex((x) => x.slug === c.slug);
  const body = `
<header class="bio-reelhead">
  <div class="bio-reelhead__in">
    ${crumbs(ctx, [{ name: "Home", href: "/" }, { name: c.name }])}
    <span class="reel__disc" aria-hidden="true"><span class="reel__hub">${icon(c.icon)}</span></span>
    <p class="bio-kicker">Reel ${two(i + 1)} of ${two(categories.length)}${c.articles.length ? ` · ${guides(c.articles.length)}` : ""}</p>
    <h1>${esc(c.name)}</h1>
    <p class="bio-reelhead__lead">${esc(c.description)}</p>
  </div>
</header>
<section class="bio-sec bio-sec--dark">
  ${c.articles.length ? `<div class="panel-grid">${c.articles.map((a, k) => panel(ctx, a, "", k > 2)).join("\n  ")}</div>` : empty("This reel is still empty.", "Guides on this topic are being written. They will appear here as soon as they are published.")}
</section>
<nav class="bio-sec bio-other" aria-label="Other reels"><p class="bio-kicker">Change the reel</p><ul>${categories.filter((x) => x.slug !== c.slug).map((x) => `<li><a href="${x.url}">${icon(x.icon)}${esc(x.name)}</a></li>`).join("")}</ul></nav>`;
  return layout(
    ctx,
    {
      title: `${c.name}: guides for makers and viewers`,
      description: c.description,
      path: c.url,
      jsonld: [ctx.crumbs([{ name: "Home", path: "/" }, { name: c.name, path: c.url }]), { "@type": "CollectionPage", name: c.name, url: `${ctx.base}${c.url}`, inLanguage: site.lang }],
    },
    body,
    "reel"
  );
}

export function article(ctx, a) {
  const { esc, site, base } = ctx;
  const toc = a.headings.filter((h) => h.level === 2);
  const body = `
<div class="line" data-line hidden><div class="line__track"><span class="line__done"></span><span class="line__head"></span></div></div>
<article class="bio-story">
  <header class="bio-story__head">
    <div class="bio-story__in">
      ${crumbs(ctx, [{ name: "Home", href: "/" }, { name: a.cat.name, href: a.cat.url }, { name: a.title }])}
      <h1>${esc(a.title)}</h1>
      <p class="bio-story__lead">${esc(a.description)}</p>
      <p class="bio-story__meta">${icon(a.cat.icon)}<span>By ${esc(site.author)}</span><time datetime="${a.date}">${a.dateLabel}</time>${a.updated !== a.date ? `<span>Updated <time datetime="${a.updated}">${a.updatedLabel}</time></span>` : ""}<span>${a.minutes} min read</span></p>
    </div>
  </header>
  <div class="bio-story__grid">
    ${toc.length > 2 ? `<nav class="bio-toc" aria-label="Contents"><p class="bio-toc__title">Shot list</p><ol>${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join("")}</ol></nav>` : ""}
    <div class="bio-prose">
${a.html}
      <p class="bio-end" aria-hidden="true">The End</p>
      <aside class="bio-note"><p><strong>About this guide.</strong> It was drafted with AI tools under our <a href="/editorial-policy/">editorial policy</a>. If you find a mistake, <a href="/contact/">please tell us</a>; corrections are dated and listed.</p></aside>
    </div>
  </div>
</article>
${a.related.length ? `<section class="bio-sec bio-sec--dark" aria-labelledby="more-t">
  <header class="bio-head"><p class="bio-kicker">Next on the programme</p><h2 id="more-t">Guides that follow on from this one</h2></header>
  <div class="panel-grid">${a.related.map((r) => panel(ctx, r)).join("")}</div>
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
<article class="bio-story bio-story--page">
  <header class="bio-story__head"><div class="bio-story__in">
    ${crumbs(ctx, [{ name: "Home", href: "/" }, { name: p.title }])}
    <h1>${esc(p.title)}</h1>
    ${p.description ? `<p class="bio-story__lead">${esc(p.description)}</p>` : ""}
    ${p.updated ? `<p class="bio-story__meta"><span>Last reviewed <time datetime="${p.updated}">${ctx.fmtDate(p.updated)}</time></span></p>` : ""}
  </div></header>
  <div class="bio-story__grid bio-story__grid--one"><div class="bio-prose">
${p.html}
  </div></div>
</article>`;
  return layout(ctx, { title: p.title, description: p.description, path: p.url, jsonld: [ctx.crumbs([{ name: "Home", path: "/" }, { name: p.title, path: p.url }])] }, body, "page");
}

export function notFound(ctx) {
  const body = `
<section class="bio-lost">
  <p class="bio-lost__code" aria-hidden="true">404</p>
  <h1>This scene ended up on the cutting-room floor</h1>
  <p>The page you are looking for has moved or never made it into the film. One of our six reels may help you further.</p>
  <ul class="bio-other__list">${ctx.categories.map((c) => `<li><a href="${c.url}">${icon(c.icon)}${ctx.esc(c.name)}</a></li>`).join("")}</ul>
</section>`;
  return layout(ctx, { title: "Page not found", description: "The page you were looking for is not on BIOSKARA.", path: "/404.html", noindex: true }, body, "lost");
}
