/* ZEVOK — water in the bronze basin. Decoration and small comforts only:
   every page works without this file, and under prefers-reduced-motion
   nothing moves. */
(function () {
  "use strict";
  var doc = document;
  var ruhig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobile menu: a real button with aria-expanded; Escape closes it.
  var haupt = doc.querySelector(".erz-haupt");
  var schalter = doc.querySelector(".erz-schalter");
  if (haupt && schalter) {
    var wort = schalter.querySelector(".erz-schalter__wort");
    var setze = function (offen) {
      haupt.classList.toggle("erz-offen", offen);
      schalter.setAttribute("aria-expanded", offen ? "true" : "false");
      if (wort) wort.textContent = offen ? "Schließen" : "Menü";
    };
    schalter.addEventListener("click", function () {
      setze(schalter.getAttribute("aria-expanded") !== "true");
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && schalter.getAttribute("aria-expanded") === "true") {
        setze(false);
        schalter.focus();
      }
    });
  }

  // On small screens the contents list starts folded, so the text comes first.
  var klappe = doc.querySelector(".erz-inhalt__klappe");
  if (klappe && window.matchMedia && window.matchMedia("(max-width: 960px)").matches) klappe.removeAttribute("open");

  // The contents list follows the reader.
  var punkte = Array.prototype.slice.call(doc.querySelectorAll(".erz-inhalt a"));
  if (punkte.length && "IntersectionObserver" in window) {
    var nachId = {};
    punkte.forEach(function (a) { nachId[decodeURIComponent(a.getAttribute("href").slice(1))] = a; });
    var spaeher = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (!e.isIntersecting || !nachId[e.target.id]) return;
        punkte.forEach(function (a) { a.classList.remove("erz-hier"); });
        nachId[e.target.id].classList.add("erz-hier");
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(nachId).forEach(function (id) { var h = doc.getElementById(id); if (h) spaeher.observe(h); });
  }

  // Reading gauge: the water line at the top rises as you read a guide.
  var text = doc.querySelector(".erz-ratgeber .erz-text");
  var pegel = doc.querySelector(".erz-lesepegel");
  if (text && pegel) {
    var wartet = false;
    var miss = function () {
      wartet = false;
      var r = text.getBoundingClientRect();
      var weg = Math.max(1, r.height - window.innerHeight * 0.6);
      var p = Math.min(1, Math.max(0, (window.innerHeight * 0.2 - r.top) / weg));
      pegel.style.setProperty("--p", p.toFixed(4));
    };
    var bitte = function () { if (!wartet) { wartet = true; requestAnimationFrame(miss); } };
    window.addEventListener("scroll", bitte, { passive: true });
    window.addEventListener("resize", bitte);
    miss();
  }

  if (ruhig) return;

  // Cards and basins rise gently into view, once.
  if ("IntersectionObserver" in window) {
    var zeige = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("erz-da"); zeige.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -5% 0px" });
    var stufe = 0;
    doc.querySelectorAll(".erz-schale, .erz-tafel, .erz-regel, .erz-verzeichnis section").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) return; // already on screen: never hide it
      el.classList.add("erz-auftauchen");
      el.style.transitionDelay = (stufe++ % 3) * 90 + "ms";
      zeige.observe(el);
    });
  }
})();
