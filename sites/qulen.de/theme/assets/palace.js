/* QULEN — das hörende Herz. Nur Komfort und Dekoration: Jede Seite
   funktioniert ohne dieses Skript, und unter prefers-reduced-motion bleibt
   alles still (kein Erscheinen, keine Feier). */
(function () {
  "use strict";
  var doc = document.documentElement;
  var ruhig = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // ── Menü auf schmalen Bildschirmen ────────────────────────────────────
  var kopf = document.querySelector(".hh-kopf");
  var knopf = document.querySelector(".hh-knopf");
  if (kopf && knopf) {
    var setze = function (offen) {
      kopf.classList.toggle("offen", offen);
      knopf.setAttribute("aria-expanded", offen ? "true" : "false");
    };
    knopf.addEventListener("click", function () {
      setze(knopf.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if ((e.key === "Escape" || e.key === "Esc") && knopf.getAttribute("aria-expanded") === "true") {
        setze(false);
        knopf.focus();
      }
    });
  }

  // ── Inhaltsverzeichnis: auf dem Handy eingeklappt, folgt dem Lesen ────
  var klappe = document.querySelector(".hh-inhalt__klappe");
  if (klappe && window.matchMedia && window.matchMedia("(max-width: 880px)").matches) klappe.open = false;

  var punkte = Array.prototype.slice.call(document.querySelectorAll(".hh-inhalt a"));
  if (punkte.length && "IntersectionObserver" in window) {
    var nachId = {};
    punkte.forEach(function (p) { nachId[decodeURIComponent(p.getAttribute("href").slice(1))] = p; });
    var spaeher = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (!e.isIntersecting || !nachId[e.target.id]) return;
        punkte.forEach(function (p) { p.classList.remove("an"); });
        nachId[e.target.id].classList.add("an");
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(nachId).forEach(function (id) {
      var h = document.getElementById(id);
      if (h) spaeher.observe(h);
    });
  }

  // ── Lesefaden: die Tintenspur zeigt, wie weit du gelesen hast ─────────
  var text = document.querySelector(".hh-text");
  var faden = document.querySelector(".hh-lesefaden");
  if (text && faden) {
    var plan = false;
    var miss = function () {
      plan = false;
      var r = text.getBoundingClientRect();
      var weg = Math.max(1, r.height - window.innerHeight * 0.5);
      var p = Math.min(1, Math.max(0, (window.innerHeight * 0.25 - r.top) / weg));
      faden.style.setProperty("--p", p.toFixed(4));
    };
    var bitte = function () {
      if (!plan) { plan = true; window.requestAnimationFrame(miss); }
    };
    window.addEventListener("scroll", bitte, { passive: true });
    window.addEventListener("resize", bitte);
    miss();
  }

  if (ruhig) return;

  // ── Sanftes Erscheinen beim Scrollen ──────────────────────────────────
  if ("IntersectionObserver" in window) {
    doc.classList.add("hh-bewegt");
    var zeige = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("da"); zeige.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".hh-karte, .hh-trenn > li, .hh-weg__schritte > li, .hh-verzeichnis section").forEach(function (el, i) {
      el.classList.add("hh-erscheint");
      el.style.transitionDelay = (i % 3) * 110 + "ms";
      zeige.observe(el);
    });
    document.querySelectorAll(".hh-ueber").forEach(function (el) { zeige.observe(el); });
  }
})();
