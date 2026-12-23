// LENSARA — the small things a reader notices: the menu button, the light meter that fills as you read,
// prints developing into view, and the step of the article you are on. Without it every page still reads in full.
(function () {
  document.documentElement.classList.add("js");
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var btn = document.querySelector(".lnr-menu");
  var nav = document.getElementById("lnr-nav");
  if (btn && nav) {
    var label = btn.querySelector(".lnr-menu__label");
    var show = function (open) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      nav.classList.toggle("is-open", open);
      if (label) label.textContent = open ? "Tutup" : "Menu";
    };
    show(false);
    btn.addEventListener("click", function () { show(btn.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { show(false); btn.focus(); }
    });
  }

  var meter = document.querySelector(".lnr-meter span");
  var text = document.querySelector(".lnr-read .lnr-text");
  if (meter && text) {
    var queued = false;
    var measure = function () {
      var box = text.getBoundingClientRect();
      var span = box.height - window.innerHeight * 0.6;
      meter.style.setProperty("--p", (span > 0 ? Math.min(1, Math.max(0, -box.top / span)) : 0).toFixed(4));
      queued = false;
    };
    window.addEventListener("scroll", function () { if (!queued) { queued = true; requestAnimationFrame(measure); } }, { passive: true });
    measure();
  }

  var prints = document.querySelectorAll(".lnr-print, .lnr-roll");
  if ("IntersectionObserver" in window && !calm) {
    var develop = new IntersectionObserver(function (list) {
      list.forEach(function (it) { if (it.isIntersecting) { it.target.classList.add("is-seen"); develop.unobserve(it.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    prints.forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 100 + "ms"; develop.observe(el); });
  } else {
    prints.forEach(function (el) { el.classList.add("is-seen"); });
  }

  var steps = document.querySelectorAll(".lnr-steps a");
  if (steps.length && "IntersectionObserver" in window) {
    var byId = {};
    steps.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var watch = new IntersectionObserver(function (list) {
      list.forEach(function (it) {
        if (it.isIntersecting && byId[it.target.id]) {
          steps.forEach(function (a) { a.classList.remove("is-here"); });
          byId[it.target.id].classList.add("is-here");
        }
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(byId).forEach(function (id) { var h = document.getElementById(id); if (h) watch.observe(h); });
  }
})();
