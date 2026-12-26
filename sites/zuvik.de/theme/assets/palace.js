/* ZUVIK — the quiet life of the courtyard. Decoration only: every page works
   without it, and all motion stops under prefers-reduced-motion. */
(function () {
  "use strict";
  var ruhig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var kopf = document.querySelector(".hof-kopf");
  var knopf = document.querySelector(".hof-knopf");
  if (knopf && kopf) {
    knopf.addEventListener("click", function () {
      var offen = kopf.classList.toggle("offen");
      knopf.setAttribute("aria-expanded", offen ? "true" : "false");
    });
  }

  // The window of the room you are in stays lit.
  var pfad = document.querySelector(".hof-pfad a[href^='/raeume/']");
  var hier = pfad ? pfad.getAttribute("href") : location.pathname;
  document.querySelectorAll(".fenster").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href === hier || (href !== "/" && hier.indexOf(href) === 0)) a.setAttribute("aria-current", "page");
  });

  // The reading lamp in the header grows brighter as you read a story.
  var text = document.querySelector(".hof-geschichte__text");
  var lampe = document.querySelector(".hof-lesekerze");
  if (text && lampe) {
    var miss = function () {
      var r = text.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (window.innerHeight * 0.35 - r.top) / Math.max(1, r.height)));
      lampe.style.setProperty("--p", p.toFixed(4));
    };
    addEventListener("scroll", miss, { passive: true });
    miss();
  }

  // The chapter list follows the reader.
  var kapitel = Array.prototype.slice.call(document.querySelectorAll(".hof-sims__inhalt a"));
  if (kapitel.length && "IntersectionObserver" in window) {
    var nachId = {};
    kapitel.forEach(function (k) { nachId[k.getAttribute("href").slice(1)] = k; });
    var spaeher = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        kapitel.forEach(function (k) { k.classList.remove("an"); });
        if (nachId[e.target.id]) nachId[e.target.id].classList.add("an");
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    Object.keys(nachId).forEach(function (id) { var h = document.getElementById(id); if (h) spaeher.observe(h); });
  }

  if (ruhig) return;

  if ("IntersectionObserver" in window) {
    var zeig = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("da"); zeig.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".granat-karte, .hof-tuer, .hof-verzeichnis section").forEach(function (el, i) {
      el.classList.add("hof-erscheint");
      el.style.transitionDelay = (i % 3) * 90 + "ms";
      zeig.observe(el);
    });
  }
})();
