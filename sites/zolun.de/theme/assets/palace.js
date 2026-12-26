/* ZOLUN — life aboard the Tarshish ships. Decoration and comfort only: every
   page works without this file, and all motion stops under
   prefers-reduced-motion. */
(function () {
  "use strict";
  var ruhig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var deck = document.querySelector(".tar-deck");
  var ruder = document.querySelector(".tar-ruder");

  // The helm opens and closes the menu on small screens.
  if (deck && ruder) {
    var setzen = function (offen) {
      deck.classList.toggle("offen", offen);
      ruder.setAttribute("aria-expanded", offen ? "true" : "false");
    };
    ruder.addEventListener("click", function () {
      setzen(!deck.classList.contains("offen"));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && deck.classList.contains("offen")) {
        setzen(false);
        ruder.focus();
      }
    });
  }

  // The brand compass turns its needle towards the course you point at,
  // and back to the course of the page you are on when you leave the menu.
  var rose = document.querySelector(".tar-marke__rose");
  var nadel = rose && rose.querySelector(".tar-marke__nadel");
  var kurse = Array.prototype.slice.call(document.querySelectorAll(".tar-steuer .kurs"));
  if (rose && nadel && !ruhig) {
    var peilung = function (el) {
      var r = rose.getBoundingClientRect();
      var z = el.getBoundingClientRect();
      if (!z.width || !r.width) return 0;
      var dx = z.left + z.width / 2 - (r.left + r.width / 2);
      var dy = z.top + z.height / 2 - (r.top + r.height / 2);
      return (Math.atan2(dx, -dy) * 180) / Math.PI;
    };
    var aktuell = 0;
    var drehen = function (grad) {
      // Take the short way round, like a real needle.
      var d = ((grad - aktuell + 540) % 360) - 180;
      aktuell += d;
      nadel.style.setProperty("--peilung", aktuell.toFixed(1) + "deg");
    };
    var heimat = kurse.filter(function (k) { return k.hasAttribute("aria-current"); })[0];
    var zurueck = function () { drehen(heimat ? peilung(heimat) : 0); };
    kurse.forEach(function (k) {
      k.addEventListener("pointerenter", function () { drehen(peilung(k)); });
      k.addEventListener("focus", function () { drehen(peilung(k)); });
      k.addEventListener("pointerleave", zurueck);
      k.addEventListener("blur", zurueck);
    });
    // After the needle has settled on load, it finds the current course.
    setTimeout(zurueck, 2500);
  }

  // The little ship sails along the route as you read a guide.
  var text = document.querySelector(".tar-logbuch__text");
  var fahrt = document.querySelector(".tar-kursbuch__fahrt");
  if (text && fahrt) {
    var messen = function () {
      var r = text.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (window.innerHeight * 0.35 - r.top) / Math.max(1, r.height - window.innerHeight * 0.4)));
      fahrt.style.setProperty("--p", p.toFixed(4));
    };
    addEventListener("scroll", messen, { passive: true });
    addEventListener("resize", messen);
    messen();
  }

  // The table of contents follows the reader.
  var punkte = Array.prototype.slice.call(document.querySelectorAll(".tar-kursbuch__inhalt a"));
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

  // Cards come in like sails over the horizon.
  if ("IntersectionObserver" in window) {
    var zeigen = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("da");
          zeigen.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".segel, .tar-kompasse li, .tar-seekarte__spalten section, .tar-anbord__liste li").forEach(function (el, i) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) return; // already in view: never hide it
      el.classList.add("tar-erscheint");
      el.style.transitionDelay = (i % 3) * 90 + "ms";
      zeigen.observe(el);
    });
  }
})();
