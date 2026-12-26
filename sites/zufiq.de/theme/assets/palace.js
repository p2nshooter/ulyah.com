/* ZUFIQ — quiet life in the house without a hammer. Decoration only: every
   page works without this file, and under prefers-reduced-motion nothing
   moves (the menu and the contents list still work). */
(function () {
  "use strict";
  var ruhig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The menu on small screens: a real button with aria-expanded.
  var kopf = document.querySelector(".still-kopf");
  var knopf = document.querySelector(".still-knopf");
  if (kopf && knopf) {
    var setzen = function (offen) {
      kopf.classList.toggle("offen", offen);
      knopf.setAttribute("aria-expanded", offen ? "true" : "false");
    };
    knopf.addEventListener("click", function () {
      setzen(knopf.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && knopf.getAttribute("aria-expanded") === "true") {
        setzen(false);
        knopf.focus();
      }
    });
  }

  // The contents list follows the reader: a thin gold line marks the section.
  var punkte = Array.prototype.slice.call(document.querySelectorAll(".still-inhalt a"));
  if (punkte.length && "IntersectionObserver" in window) {
    var nachId = {};
    punkte.forEach(function (k) { nachId[decodeURIComponent(k.getAttribute("href").slice(1))] = k; });
    var spaeher = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (!e.isIntersecting) return;
        punkte.forEach(function (k) { k.classList.remove("an"); });
        if (nachId[e.target.id]) nachId[e.target.id].classList.add("an");
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(nachId).forEach(function (id) {
      var h = document.getElementById(id);
      if (h) spaeher.observe(h);
    });
  }

  if (ruhig) return;

  // Cards and rooms are laid in place as they come into view, like stones.
  if ("IntersectionObserver" in window) {
    var zeigen = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("da");
          zeigen.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -5% 0px" });
    document.querySelectorAll(".quader, .raeume > li, .still-verzeichnis__raum, .still-tafel").forEach(function (el, i) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.95) return; // already on screen: leave it alone
      el.classList.add("still-auftritt");
      el.style.transitionDelay = (i % 3) * 110 + "ms";
      zeigen.observe(el);
    });
  }
})();
