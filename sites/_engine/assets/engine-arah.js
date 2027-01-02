/*
 * The owner's on/off switch for this site (owner, 2 Jan 2027: „klo nyalakan berarti normal semua, klo di matikan berarti web ga normal
 * dan tampil sesuai arahan“). The buttons are in the Media Bahari newsroom, menu Direct link; their public state is one small file.
 *
 * Switched on (the normal case) this script does nothing at all. Switched off, the visitor is taken to the address the owner wrote
 * there or, when it is empty, sees the owner's maintenance text. If the file cannot be read the site stays as it is.
 * A site that is sold sets "arah": false in site.json (the hand-over checklist of export.mjs says so), and its pages no longer carry it.
 */
(function () {
  "use strict";
  var host = location.hostname.replace(/^www\./, "");

  function close(text) {
    var theme = document.querySelector('meta[name="theme-color"]');
    var box = document.createElement("div");
    box.setAttribute("role", "main");
    box.style.cssText =
      "position:fixed;inset:0;z-index:2147483647;display:grid;place-content:center;justify-items:center;gap:14px;padding:28px;text-align:center;overflow:auto;" +
      "background:#fbfaf7;color:#1d2430;font:400 17px/1.65 system-ui,-apple-system,'Segoe UI',sans-serif";
    var line = document.createElement("span");
    line.style.cssText = "width:54px;height:5px;border-radius:9px;background:" + ((theme && theme.content) || "#1d2430");
    var title = document.createElement("h1");
    title.style.cssText = "margin:0;font-weight:700;font-size:clamp(24px,6vw,36px);line-height:1.25;color:inherit";
    title.textContent = String(text.j || "Maintenance").slice(0, 80);
    var body = document.createElement("p");
    body.style.cssText = "margin:0;max-width:34em;color:#4d5768";
    body.textContent = String(text.t || "").slice(0, 400);
    var name = document.createElement("small");
    name.style.cssText = "margin-top:10px;letter-spacing:.06em;color:#7b8494";
    name.textContent = host;
    box.append(line, title, body, name);
    document.title = title.textContent;
    document.documentElement.style.overflow = "hidden";
    document.body.replaceChildren(box);
    // Anything that still arrives late (an ad, a banner) is not part of a closed site.
    new MutationObserver(function () {
      Array.prototype.slice.call(document.body.children).forEach(function (el) {
        if (el !== box) el.remove();
      });
    }).observe(document.body, { childList: true });
  }

  function apply(state) {
    var to = state.a && state.a[host];
    if (typeof to === "string") {
      var url = new URL(to);
      if (url.protocol === "https:" && url.hostname.replace(/^www\./, "") !== host) location.replace(url.href);
      return;
    }
    if (!Array.isArray(state.m) || state.m.indexOf(host) < 0) return;
    if (document.body && document.readyState !== "loading") close(state.mt || {});
    else
      document.addEventListener("DOMContentLoaded", function () {
        close(state.mt || {});
      });
  }

  fetch("https://mediabahari.id/arah.json", { credentials: "omit", referrerPolicy: "no-referrer" })
    .then(function (r) {
      return r.ok ? r.json() : null;
    })
    .then(function (state) {
      if (state) apply(state);
    })
    .catch(function () {
      /* unreachable: the site stays open */
    });
})();
