/* DAWO — the movement of the glass hall. Everything here is decoration on top
   of a page that already works without it, and all of it stops when the
   reader asks the system for reduced motion. */
(function () {
  "use strict";
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = document.querySelector(".cupula");

  // Menu on small screens.
  var btn = document.querySelector(".menu-boton");
  if (btn && header) {
    btn.addEventListener("click", function () {
      var open = header.classList.toggle("abierta");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Mark the section the reader is in.
  var here = location.pathname;
  document.querySelectorAll(".baldosa").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href === here || (href !== "/" && here.indexOf(href) === 0)) a.setAttribute("aria-current", "page");
    // A ripple spreads from the point the pointer enters, like a touch on water.
    a.addEventListener("pointerenter", function (e) {
      var r = a.getBoundingClientRect();
      a.style.setProperty("--x", e.clientX - r.left + "px");
      a.style.setProperty("--y", e.clientY - r.top + "px");
      a.classList.remove("onda");
      void a.offsetWidth;
      a.classList.add("onda");
    });
  });
  // On an article, its section's tile lights up too.
  var crumb = document.querySelector(".lectura .migas a[href^='/seccion/']");
  if (crumb) {
    var tile = document.querySelector('.baldosa[href="' + crumb.getAttribute("href") + '"]');
    if (tile) tile.setAttribute("aria-current", "page");
  }

  // The water level: reading progress through an article.
  var prose = document.querySelector(".prosa");
  var level = document.querySelector(".nivel-agua");
  if (prose && level && document.body.classList.contains("es-articulo")) {
    var update = function () {
      var r = prose.getBoundingClientRect();
      var total = r.height - window.innerHeight * 0.6;
      var p = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
      level.style.setProperty("--p", p.toFixed(4));
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  // The table of contents follows the reader.
  var links = Array.prototype.slice.call(document.querySelectorAll(".indice a"));
  if (links.length && "IntersectionObserver" in window) {
    var byId = {};
    links.forEach(function (l) { byId[l.getAttribute("href").slice(1)] = l; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) { l.classList.remove("activo"); });
        var l = byId[en.target.id];
        if (l) l.classList.add("activo");
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(byId).forEach(function (id) { var h = document.getElementById(id); if (h) io.observe(h); });
  }

  if (calm) return;

  // Cards rise gently into view.
  if ("IntersectionObserver" in window) {
    var rise = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("visto"); rise.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".lamina, .sala, .primeros__lista li, .archivo__col").forEach(function (el, i) {
      el.classList.add("aparece");
      el.style.transitionDelay = (i % 3) * 90 + "ms";
      rise.observe(el);
    });
  }
})();
