/* BYOXY — the quiet motion of the hanging gardens. Decoration only: every page
   works without it, and all motion stops under prefers-reduced-motion. */
(function () {
  "use strict";
  var ruhig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var kopf = document.querySelector(".garten-kopf");
  var knopf = document.querySelector(".garten-knopf");
  if (knopf && kopf) {
    knopf.addEventListener("click", function () {
      var offen = kopf.classList.toggle("offen");
      knopf.setAttribute("aria-expanded", offen ? "true" : "false");
    });
  }

  // The leaf under the garden you are in stays unfolded.
  var pfad = document.querySelector(".garten-pfad a[href^='/gaerten/']");
  var hier = pfad ? pfad.getAttribute("href") : location.pathname;
  document.querySelectorAll(".garten-menue__blatt").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href === hier || (href !== "/" && hier.indexOf(href) === 0)) a.setAttribute("aria-current", "page");
  });

  // A vine grows down the left edge as you read a Ratgeber.
  var text = document.querySelector(".garten-ratgeber__text");
  var blase = document.querySelector(".garten-ranke");
  if (text && blase) {
    var miss = function () {
      var r = text.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (window.innerHeight * 0.35 - r.top) / Math.max(1, r.height)));
      blase.style.setProperty("--p", p.toFixed(4));
    };
    addEventListener("scroll", miss, { passive: true });
    miss();
  }

  // The work-step list follows the reader.
  var schritte = Array.prototype.slice.call(document.querySelectorAll(".garten-pflanzschild__inhalt a"));
  if (schritte.length && "IntersectionObserver" in window) {
    var nachId = {};
    schritte.forEach(function (s) { nachId[s.getAttribute("href").slice(1)] = s; });
    var spaeher = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        schritte.forEach(function (s) { s.classList.remove("an"); });
        if (nachId[e.target.id]) nachId[e.target.id].classList.add("an");
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    Object.keys(nachId).forEach(function (id) { var h = document.getElementById(id); if (h) spaeher.observe(h); });
  }

  if (ruhig) return;

  if ("IntersectionObserver" in window) {
    var steig = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("da"); steig.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".blatt, .garten-terrasse, .garten-verzeichnis section").forEach(function (el, i) {
      el.classList.add("garten-steigt");
      el.style.transitionDelay = (i % 3) * 90 + "ms";
      steig.observe(el);
    });
  }
})();
