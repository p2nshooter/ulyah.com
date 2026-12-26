/* QKB — the movement of the copper workshop. Decoration only: the page works
   without it, and all motion stops under prefers-reduced-motion. */
(function () {
  "use strict";
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var head = document.querySelector(".cobre-cabecera");
  var open = document.querySelector(".cobre-abrir");
  if (open && head) {
    open.addEventListener("click", function () {
      var on = head.classList.toggle("abierta");
      open.setAttribute("aria-expanded", on ? "true" : "false");
    });
  }

  // Current section lights its menu item (and the article's section too).
  var path = location.pathname;
  var crumb = document.querySelector(".receta .cobre-migas a[href^='/despensa/']");
  var current = crumb ? crumb.getAttribute("href") : path;
  document.querySelectorAll(".cobre-menu__item").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href === current || (href !== "/" && current.indexOf(href) === 0)) a.setAttribute("aria-current", "page");
  });

  // The copper thermometer: how far through the recipe you are.
  var text = document.querySelector(".receta__texto");
  var bar = document.querySelector(".cobre-termometro");
  if (text && bar && document.body.classList.contains("cobre--receta")) {
    var fill = function () {
      var r = text.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (window.innerHeight * 0.4 - r.top) / Math.max(1, r.height)));
      bar.style.setProperty("--p", p.toFixed(4));
    };
    addEventListener("scroll", fill, { passive: true });
    fill();
  }

  // The step list follows the reader.
  var steps = Array.prototype.slice.call(document.querySelectorAll(".ficha-tecnica__pasos a"));
  if (steps.length && "IntersectionObserver" in window) {
    var map = {};
    steps.forEach(function (s) { map[s.getAttribute("href").slice(1)] = s; });
    var watch = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        steps.forEach(function (s) { s.classList.remove("activo"); });
        if (map[e.target.id]) map[e.target.id].classList.add("activo");
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    Object.keys(map).forEach(function (id) { var h = document.getElementById(id); if (h) watch.observe(h); });
  }

  if (calm) return;

  if ("IntersectionObserver" in window) {
    var rise = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("listo"); rise.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".ficha, .olla, .indice-cobre section").forEach(function (el, i) {
      el.classList.add("sube");
      el.style.transitionDelay = (i % 4) * 70 + "ms";
      rise.observe(el);
    });
  }
})();
