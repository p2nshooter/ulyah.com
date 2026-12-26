/* QURM — small life around the watchtower. Decoration only: every page
   works without it, and all motion stops under prefers-reduced-motion. */
(function () {
  "use strict";
  var ruhig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobile: the "Wege" button opens the signposts.
  var kopf = document.querySelector(".warte-kopf");
  var knopf = document.querySelector(".warte-knopf");
  if (knopf && kopf) {
    knopf.addEventListener("click", function () {
      var offen = kopf.classList.toggle("offen");
      knopf.setAttribute("aria-expanded", offen ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && kopf.classList.contains("offen")) {
        kopf.classList.remove("offen");
        knopf.setAttribute("aria-expanded", "false");
        knopf.focus();
      }
    });
  }

  // The signpost of the path you are on stays lit.
  var pfadLink = document.querySelector(".warte-pfad a[href^='/wegweiser/']");
  var hier = pfadLink ? pfadLink.getAttribute("href") : location.pathname;
  document.querySelectorAll(".pfosten").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href === hier || (href !== "/" && hier.indexOf(href) === 0)) a.setAttribute("aria-current", "page");
  });

  // Reading progress: the route profile under the header fills to the summit.
  var text = document.querySelector(".warte-text__inhalt");
  var hoehe = document.querySelector(".warte-hoehe");
  if (text && hoehe) {
    var wartet = false;
    var miss = function () {
      wartet = false;
      var r = text.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (window.innerHeight * 0.3 - r.top) / Math.max(1, r.height - window.innerHeight * 0.4)));
      hoehe.style.setProperty("--p", p.toFixed(4));
    };
    var bitte = function () { if (!wartet) { wartet = true; requestAnimationFrame(miss); } };
    addEventListener("scroll", bitte, { passive: true });
    addEventListener("resize", bitte);
    miss();
  }

  // The waypoint list in the summit log follows the reader.
  var punkte = Array.prototype.slice.call(document.querySelectorAll(".gipfelbuch__inhalt a"));
  if (punkte.length && "IntersectionObserver" in window) {
    var nachId = {};
    punkte.forEach(function (k) { nachId[decodeURIComponent(k.getAttribute("href").slice(1))] = k; });
    var spaeher = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        punkte.forEach(function (k) { k.classList.remove("an"); });
        if (nachId[e.target.id]) nachId[e.target.id].classList.add("an");
      });
    }, { rootMargin: "-22% 0px -68% 0px" });
    Object.keys(nachId).forEach(function (id) { var h = document.getElementById(id); if (h) spaeher.observe(h); });
  }

  if (ruhig) return;

  // Boards and stage cards come up the path as they scroll into view.
  if ("IntersectionObserver" in window) {
    var zeig = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("da"); zeig.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".wegtafel, .etappe, .warte-netz__spalten > section").forEach(function (el, i) {
      el.classList.add("warte-erscheint");
      el.style.transitionDelay = (i % 3) * 90 + "ms";
      zeig.observe(el);
    });
  }
})();
