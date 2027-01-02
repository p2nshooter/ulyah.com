/* Comments, "save for later" and the reading history of an article page (owner, 1 Jan 2027: „portal admin & portal pembaca di semua
 * website artikel … dan komentar di setiap artikel“). The page is static: nothing is asked of the portal Worker before the reader has
 * scrolled to the comments. What was read is remembered in this browser only, until a signed-in reader opens the portal. */
(function () {
  "use strict";
  var box = document.querySelector("[data-engine-komentar]");
  if (!box) return;
  var id = box.getAttribute("data-engine-komentar"), lang = (document.documentElement.lang || "en").slice(0, 2).toLowerCase();
  var portal = box.getAttribute("data-portal"), signed = /(?:^|; )engine_baca=1/.test(document.cookie);
  var T = {
    de: { none: "Noch keine Kommentare. Die erste Frage oder Erfahrung macht den Anfang.", write: "Kommentar schreiben", ph: "Frage, Ergänzung oder eigene Erfahrung", send: "Absenden", sign: "Anmelden und kommentieren", save: "Artikel merken", saved: "Gemerkt", reply: "Antworten", cancel: "Abbrechen", del: "Löschen", sure: "Diesen Kommentar löschen?", wait: "wird geprüft", team: "Redaktion", sent: "Danke! Der Kommentar erscheint, sobald die Redaktion ihn geprüft hat.", live: "Danke, der Kommentar ist veröffentlicht.", closed: "Die Kommentare zu diesem Artikel sind geschlossen.", more: "Weitere Kommentare anzeigen", err: { pendek: "Bitte etwas mehr schreiben.", terlaluSering: "Zu viele Kommentare in kurzer Zeit. Bitte später noch einmal.", sudahAda: "Dieser Kommentar ist schon da.", masukDulu: "Bitte erst anmelden.", komentarTutup: "Kommentare sind geschlossen.", x: "Das hat nicht geklappt. Bitte gleich noch einmal versuchen." } },
    es: { none: "Aún no hay comentarios. La primera pregunta o experiencia abre la conversación.", write: "Escribir un comentario", ph: "Una pregunta, un dato o tu propia experiencia", send: "Enviar", sign: "Entrar y comentar", save: "Guardar artículo", saved: "Guardado", reply: "Responder", cancel: "Cancelar", del: "Eliminar", sure: "¿Eliminar este comentario?", wait: "en revisión", team: "Redacción", sent: "¡Gracias! El comentario aparecerá en cuanto la redacción lo revise.", live: "Gracias, el comentario ya está publicado.", closed: "Los comentarios de este artículo están cerrados.", more: "Ver más comentarios", err: { pendek: "Escribe un poco más, por favor.", terlaluSering: "Demasiados comentarios en poco tiempo. Inténtalo más tarde.", sudahAda: "Ese comentario ya existe.", masukDulu: "Primero hay que entrar.", komentarTutup: "Los comentarios están cerrados.", x: "No ha funcionado. Inténtalo de nuevo en un momento." } },
    en: { none: "No comments yet. Ask the first question or share what worked for you.", write: "Write a comment", ph: "A question, an addition or your own experience", send: "Send", sign: "Sign in to comment", save: "Save article", saved: "Saved", reply: "Reply", cancel: "Cancel", del: "Delete", sure: "Delete this comment?", wait: "under review", team: "Editors", sent: "Thank you! Your comment appears as soon as the editors have read it.", live: "Thank you, your comment is published.", closed: "Comments on this article are closed.", more: "Show more comments", err: { pendek: "Please write a little more.", terlaluSering: "Too many comments in a short time. Please try again later.", sudahAda: "This comment is already here.", masukDulu: "Please sign in first.", komentarTutup: "Comments are closed.", x: "That did not work. Please try again in a moment." } },
  };
  T = T[lang] || T.en;
  var fmt = new Intl.DateTimeFormat(document.documentElement.lang || "en", { dateStyle: "medium" });

  function el(tag, attrs) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) if (k === "text") e.textContent = attrs[k]; else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), attrs[k]); else if (attrs[k] != null && attrs[k] !== false) e.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    for (var i = 2; i < arguments.length; i++) if (arguments[i]) e.append(arguments[i]);
    return e;
  }
  function call(path, body) {
    return fetch("/portal/api/" + path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {}).then(function (r) {
      return r.json().then(function (j) { if (!r.ok) throw new Error(j.salah || "x"); return j; });
    });
  }
  var say = function (e) { return T.err[e && e.message] || T.err.x; };
  /** Buttons in the site's own link colour where white or black reads well on it, otherwise in the colour of its text. */
  (function () {
    var n = function (c) { return (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number); }, lum = function (c) { var a = c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
    var con = function (a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }, ink = n(getComputedStyle(box).color), paper = lum(ink) > 0.35 ? [18, 18, 22] : [255, 255, 255];
    var probe = el("a", { href: "#", text: "x" }); box.append(probe); var link = n(getComputedStyle(probe).color); probe.remove();
    var pick = con(link, paper) >= 4.5 ? link : ink;
    box.style.setProperty("--eng-aksen", "rgb(" + pick.join(",") + ")"); box.style.setProperty("--eng-atas", con(pick, [255, 255, 255]) >= con(pick, [16, 16, 20]) ? "#fff" : "#101014");
  })();

  /* ── what was read, and how far ── */
  var KEY = "engine-riwayat", far = 0;
  function remember() {
    try {
      var l = JSON.parse(localStorage.getItem(KEY) || "[]").filter(function (x) { return x.a !== id; });
      l.unshift({ a: id, p: far, t: Date.now() });
      localStorage.setItem(KEY, JSON.stringify(l.slice(0, 200)));
    } catch (e) { /* private mode */ }
  }
  var later;
  function measure() {
    var end = box.getBoundingClientRect().top + scrollY, p = Math.round(Math.min(1, (scrollY + innerHeight) / Math.max(innerHeight, end)) * 100);
    if (p > far) { far = p; clearTimeout(later); later = setTimeout(remember, 1200); }
  }
  addEventListener("scroll", measure, { passive: true });
  measure();

  /* ── the comments ── */
  var list = box.querySelector(".engine-komentar__isi"), head = box.querySelector(".engine-komentar__aksi"), state = null;
  function saveButton() {
    var on = state.aku && state.aku.simpan;
    return el("button", { type: "button", class: "engine-tombol engine-tombol--tipis", "aria-pressed": on ? "true" : "false", text: (on ? "★ " + T.saved : "☆ " + T.save), onclick: function (ev) {
      if (!state.aku) { location.assign(location.origin + "/" + encodeURI(portal.replace(/^\/+/, "")) + "?ke=" + encodeURIComponent(location.pathname)); return; }
      var b = ev.currentTarget; b.disabled = true;
      call("simpan", { a: id, ya: !on }).then(function () { state.aku.simpan = !on; draw(); }).catch(function () { b.disabled = false; });
    } });
  }
  function form(reply) {
    var msg = el("p", { class: "engine-komentar__pesan", role: "status" }), area = el("textarea", { rows: reply ? 3 : 4, maxlength: 2000, placeholder: T.ph, "aria-label": T.write, required: true }), send = el("button", { class: "engine-tombol", text: T.send });
    var f = el("form", { class: "engine-komentar__tulis", onsubmit: function (ev) {
      ev.preventDefault(); send.disabled = true; msg.textContent = "";
      call("komentar", { a: id, t: area.value, r: reply && reply.i }).then(function (r) { state.l.push(r.k); state.note = r.k.tunggu ? T.sent : T.live; state.open = null; draw(); }).catch(function (e) { send.disabled = false; msg.textContent = say(e); });
    } }, area, el("div", { class: "engine-komentar__baris" }, send, reply && el("button", { type: "button", class: "engine-tombol engine-tombol--tipis", text: T.cancel, onclick: function () { state.open = null; draw(); } })), msg);
    return f;
  }
  function one(c) {
    var mark = el("span", { class: "engine-wajah", "aria-hidden": "true", text: (c.n || "?").trim().charAt(0).toUpperCase() });
    mark.style.background = /^#[0-9a-f]{6}$/i.test(c.w || "") ? c.w : "#1d2430";
    var item = el("li", { class: "engine-komentar__satu" + (c.r ? " engine-komentar__satu--jawab" : "") }, mark, el("div", {},
      el("p", { class: "engine-komentar__siapa" }, el("strong", { text: c.n }), c.red && el("span", { class: "engine-lencana", text: T.team }), el("time", { datetime: new Date(c.t).toISOString(), text: fmt.format(c.t) }), c.tunggu && el("span", { class: "engine-lencana", text: T.wait })),
      el("p", { class: "engine-komentar__teks", text: c.b }),
      el("p", { class: "engine-komentar__kecil" }, state.aku && state.buka && !c.tunggu && el("button", { type: "button", text: T.reply, onclick: function () { state.open = c; draw(); box.querySelector(".engine-komentar__satu textarea").focus(); } }), c.ku && el("button", { type: "button", text: T.del, onclick: function () {
        if (confirm(T.sure)) call("komentar/hapus", { a: id, i: c.i }).then(function () { state.l = state.l.filter(function (x) { return x.i !== c.i && x.r !== c.i; }); draw(); }).catch(function (e) { alert(say(e)); });
      } })),
      state.open === c && form(c)));
    return item;
  }
  function draw() {
    var roots = state.l.filter(function (c) { return !c.r || !state.l.some(function (x) { return x.i === c.r; }); }).sort(function (a, b) { return b.t - a.t; }), many = state.all ? roots.length : 20, ul = el("ol", { class: "engine-komentar__daftar" });
    roots.slice(0, many).forEach(function (c) { ul.append(one(c)); state.l.filter(function (x) { return x.r === c.i; }).sort(function (a, b) { return a.t - b.t; }).forEach(function (x) { ul.append(one(x)); }); });
    var count = box.querySelector(".engine-komentar__jumlah"); if (count) count.textContent = state.l.length ? " (" + state.l.length + ")" : "";
    head.replaceChildren(saveButton());
    list.replaceChildren();
    if (!state.buka) list.append(el("p", { text: T.closed }));
    else if (state.aku) { if (!state.open) list.append(form()); }
    else list.append(el("p", {}, el("a", { class: "engine-tombol", href: portal + "?ke=" + encodeURIComponent(location.pathname), text: T.sign })));
    if (state.note) { list.append(el("p", { class: "engine-komentar__pesan", role: "status", text: state.note })); state.note = ""; }
    list.append(roots.length ? ul : el("p", { class: "engine-komentar__kosong", text: T.none }));
    if (roots.length > many) list.append(el("button", { type: "button", class: "engine-tombol engine-tombol--tipis", text: T.more, onclick: function () { state.all = true; draw(); } }));
  }
  function start() {
    call("komentar?a=" + encodeURIComponent(id)).then(function (r) { state = r; draw(); }).catch(function () { list.replaceChildren(el("p", { text: T.err.x })); });
  }
  if (signed || !("IntersectionObserver" in window) || location.hash === "#kommentare") start();
  else new IntersectionObserver(function (e, o) { if (e.some(function (x) { return x.isIntersecting; })) { o.disconnect(); start(); } }, { rootMargin: "400px" }).observe(box);
})();
