/* Tapak Lawas — small helpers: the menu toggle, the room you are in, reading progress, the contents list that follows
   the reader, and a gentle reveal of cards. Every page works without this script; motion stops under
   prefers-reduced-motion. */
(function () {
  "use strict";
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var head = document.querySelector(".tl-head");
  var toggle = document.querySelector(".tl-toggle");
  if (head && toggle) {
    toggle.addEventListener("click", function () {
      var open = head.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && head.classList.contains("is-open")) {
        head.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  // The menu item of the section you are in is marked.
  var here = location.pathname;
  var crumb = document.querySelector(".tl-crumbs a[href]:not([href='/']):not([href='/en/'])");
  if (crumb) here = crumb.getAttribute("href");
  document.querySelectorAll(".tl-nav a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href === location.pathname || (href.length > 4 && here.indexOf(href) === 0)) a.setAttribute("aria-current", "page");
  });

  // Reading progress in the header.
  var prose = document.querySelector(".tl-prose");
  var bar = document.querySelector(".tl-progress");
  if (prose && bar) {
    var measure = function () {
      var r = prose.getBoundingClientRect();
      var v = Math.min(1, Math.max(0, (window.innerHeight * 0.3 - r.top) / Math.max(1, r.height)));
      bar.style.setProperty("--p", v.toFixed(4));
    };
    window.addEventListener("scroll", measure, { passive: true });
    measure();
  }

  // The contents list follows the reader.
  var links = Array.prototype.slice.call(document.querySelectorAll(".tl-toc a"));
  if (links.length && "IntersectionObserver" in window) {
    var byId = {};
    links.forEach(function (l) { byId[decodeURIComponent(l.getAttribute("href").slice(1))] = l; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting || !byId[e.target.id]) return;
        links.forEach(function (l) { l.classList.remove("is-here"); });
        byId[e.target.id].classList.add("is-here");
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(byId).forEach(function (id) { var h = document.getElementById(id); if (h) spy.observe(h); });
  }

  if (still || !("IntersectionObserver" in window)) return;
  var show = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("is-in"); show.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".tl-card, .tl-sheet, .tl-register section").forEach(function (el, i) {
    el.classList.add("tl-reveal");
    el.style.transitionDelay = (i % 3) * 80 + "ms";
    show.observe(el);
  });
})();
