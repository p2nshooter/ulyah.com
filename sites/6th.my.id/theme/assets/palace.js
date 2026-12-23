// LARASWARA — small touches only: the menu button, the bar that fills as you read, cards that
// fade in as they come into view and the current step in the article's outline. Every page reads in full without it.
(function () {
  document.documentElement.classList.add("js");
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var toggle = document.querySelector(".lrs-toggle");
  var nav = document.getElementById("lrs-nav");
  if (toggle && nav) {
    var text = toggle.querySelector(".lrs-toggle__text");
    var set = function (open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      nav.classList.toggle("is-open", open);
      if (text) text.textContent = open ? "Tutup" : "Menu";
    };
    set(false);
    toggle.addEventListener("click", function () { set(toggle.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { set(false); toggle.focus(); }
    });
  }

  var bar = document.querySelector(".lrs-progress span");
  var prose = document.querySelector(".lrs-art .lrs-prose");
  if (bar && prose) {
    var busy = false;
    var update = function () {
      var r = prose.getBoundingClientRect();
      var span = r.height - window.innerHeight * 0.6;
      bar.style.setProperty("--p", (span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0).toFixed(4));
      busy = false;
    };
    window.addEventListener("scroll", function () { if (!busy) { busy = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  var items = document.querySelectorAll(".lrs-card, .lrs-tile");
  if ("IntersectionObserver" in window && !still) {
    var seen = new IntersectionObserver(function (list) {
      list.forEach(function (it) { if (it.isIntersecting) { it.target.classList.add("is-seen"); seen.unobserve(it.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 90 + "ms"; seen.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-seen"); });
  }

  var links = document.querySelectorAll(".lrs-toc a");
  if (links.length && "IntersectionObserver" in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (list) {
      list.forEach(function (it) {
        if (it.isIntersecting && map[it.target.id]) {
          links.forEach(function (a) { a.classList.remove("is-here"); });
          map[it.target.id].classList.add("is-here");
        }
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(map).forEach(function (id) { var h = document.getElementById(id); if (h) spy.observe(h); });
  }
})();
