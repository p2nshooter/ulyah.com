/* XKO — the current running through the amber hall. Decoration only: the
   page works without it, and all motion stops under prefers-reduced-motion. */
(function () {
  "use strict";
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var head = document.querySelector(".kilo-cabecera");
  var sw = document.querySelector(".kilo-interruptor");
  if (sw && head) {
    sw.addEventListener("click", function () {
      var on = head.classList.toggle("abierta");
      sw.setAttribute("aria-expanded", on ? "true" : "false");
    });
  }

  // The section you are in lights its lamp in the menu.
  var crumb = document.querySelector(".kilo-guia .kilo-migas a[href^='/temas/']");
  var here = crumb ? crumb.getAttribute("href") : location.pathname;
  document.querySelectorAll(".kilo-menu__item").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href === here || (href !== "/" && here.indexOf(href) === 0)) a.setAttribute("aria-current", "page");
  });

  // The meter under the header fills as you read a guide.
  var text = document.querySelector(".kilo-guia__texto");
  var bar = document.querySelector(".kilo-medidor span");
  if (text && bar && document.body.classList.contains("kilo--guia")) {
    var fill = function () {
      var r = text.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (window.innerHeight * 0.35 - r.top) / Math.max(1, r.height)));
      bar.style.setProperty("--p", p.toFixed(4));
    };
    addEventListener("scroll", fill, { passive: true });
    fill();
  }

  // The table of contents follows the reader.
  var links = Array.prototype.slice.call(document.querySelectorAll(".kilo-lectura__indice a"));
  if (links.length && "IntersectionObserver" in window) {
    var byId = {};
    links.forEach(function (l) { byId[l.getAttribute("href").slice(1)] = l; });
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (l) { l.classList.remove("activo"); });
        if (byId[e.target.id]) byId[e.target.id].classList.add("activo");
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    Object.keys(byId).forEach(function (id) { var h = document.getElementById(id); if (h) spy.observe(h); });
  }

  // Switch plates and breakers switch on as they come into view.
  if ("IntersectionObserver" in window) {
    var on = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("visto", "encendido");
        on.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".voltio, .kilo-diferencial").forEach(function (el, i) {
      if (!calm) {
        el.classList.add("kilo-sube");
        el.style.transitionDelay = (i % 3) * 80 + "ms";
      }
      on.observe(el);
    });
  }

  if (calm) return;
})();
