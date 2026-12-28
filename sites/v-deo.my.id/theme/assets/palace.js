// BIOSKARA — small, dependency-free behaviour: the programme button, panels that appear as they are reached, the edit
// timeline with a cut mark per chapter, and the frame-rate bench. Every page is complete without it.
(function () {
  var root = document.documentElement;
  root.classList.add("js");
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var btn = document.querySelector(".bio-menu"), nav = document.getElementById("bio-nav");
  if (btn && nav) {
    var open = function (on) { btn.setAttribute("aria-expanded", String(on)); nav.classList.toggle("is-open", on); };
    btn.addEventListener("click", function () { open(btn.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("is-open")) { open(false); btn.focus(); } });
  }

  var cards = document.querySelectorAll(".panel, .reel");
  if ("IntersectionObserver" in window && !still) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -5% 0px" });
    cards.forEach(function (c) { io.observe(c); });
  } else cards.forEach(function (c) { c.classList.add("is-in"); });

  // The edit timeline: how far you have read, with a mark for every chapter.
  var bar = document.querySelector("[data-line]"), text = document.querySelector(".bio-prose");
  if (bar && text) {
    bar.hidden = false;
    var track = bar.querySelector(".line__track"), heads = [].slice.call(text.querySelectorAll("h2[id]")), marks = [], tocs = {};
    document.querySelectorAll(".bio-toc a").forEach(function (a) { tocs[decodeURIComponent(a.getAttribute("href").slice(1))] = a; });
    var top = function (el) { return el.getBoundingClientRect().top + window.scrollY; };
    var span = function () { return { a: top(text), b: Math.max(1, text.offsetHeight - window.innerHeight * 0.6) }; };
    heads.forEach(function (h) {
      var m = document.createElement("button");
      m.type = "button"; m.className = "line__cut"; m.title = h.textContent; m.setAttribute("aria-label", "Go to: " + h.textContent);
      m.addEventListener("click", function () { h.scrollIntoView({ behavior: still ? "auto" : "smooth" }); });
      track.appendChild(m); marks.push(m);
    });
    var place = function () { var s = span(); heads.forEach(function (h, i) { marks[i].style.left = Math.min(99, Math.max(0, ((top(h) - s.a) / s.b) * 100)) + "%"; }); move(); };
    var busy = false;
    var move = function () {
      busy = false;
      var s = span(), here = null;
      track.style.setProperty("--p", Math.min(1, Math.max(0, (window.scrollY - s.a + 80) / s.b)).toFixed(4));
      heads.forEach(function (h) { if (h.getBoundingClientRect().top < window.innerHeight * 0.35) here = h.id; });
      Object.keys(tocs).forEach(function (id) { tocs[id].classList.toggle("is-here", id === here); });
    };
    window.addEventListener("scroll", function () { if (!busy) { busy = true; requestAnimationFrame(move); } }, { passive: true });
    window.addEventListener("resize", place);
    window.addEventListener("load", place);
    place();
  }

  // The frame-rate bench: twelve drawings, shown as fast as the reader likes.
  var bench = document.querySelector("[data-bench]"), range = document.getElementById("bench-fps");
  if (bench && range) {
    var out = document.getElementById("bench-out"), say = document.getElementById("bench-say"), fr = [].slice.call(bench.children), at = 0, last = 0;
    document.querySelector(".bio-bench__tool").hidden = false;
    fr.forEach(function (f) { f.style.animation = "none"; f.style.opacity = 0; });
    var show = function (i) { fr[at].style.opacity = 0; at = i % fr.length; fr[at].style.opacity = 1; };
    var words = function (n) {
      if (n < 7) return "Single drawings. Your eye has time to look at each pose, as in a flipbook turned slowly.";
      if (n < 12) return "The pictures begin to merge. You read them as one runner, although the movement still jerks.";
      if (n === 12) return "Twelve new drawings a second. In a cinema each of them would be shown for two film frames.";
      if (n < 24) return "The speed of many silent films. Shown faster than they were filmed, people seem to hurry, as in old comedies.";
      return "Twenty-four pictures a second, the cinema standard since sound film. With only twelve drawings the runner now races.";
    };
    var set = function () { out.textContent = range.value; say.textContent = words(Number(range.value)); range.setAttribute("aria-valuetext", range.value + " pictures per second"); };
    range.addEventListener("input", set); set(); show(3);
    var seen = !("IntersectionObserver" in window);
    if (!seen) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }).observe(bench.ownerSVGElement);
    var tick = function (t) { if (seen && t - last >= 1000 / Number(range.value)) { last = t; show(at + 1); } requestAnimationFrame(tick); };
    if (!still) requestAnimationFrame(tick);
    else range.addEventListener("input", function () { show(at + 1); });
  }
})();
