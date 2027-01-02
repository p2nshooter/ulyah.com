/* The reader's portal of an article site: account, saved articles, reading history, topics, own comments (owner, 1 and 2 Jan 2027).
 * The page is static; only what a reader does here is asked of the portal Worker. The password is stretched in this browser and never sent. */
(function () {
  "use strict";
  var root = document.querySelector("[data-engine-portal]");
  if (!root) return;
  var en = root.getAttribute("data-edisi") === "en", lang = (document.documentElement.lang || "en").slice(0, 2).toLowerCase(), locale = document.documentElement.lang || "en";
  var site = location.hostname.replace(/^www\./, "");
  var S = {
    de: {
      in: "Anmelden", up: "Konto erstellen", user: "Benutzername", userHint: "3 bis 24 Zeichen: Buchstaben, Ziffern, Punkt, Strich.", name: "Angezeigter Name", nameHint: "So steht er bei Kommentaren.", pass: "Passwort", passHint: "Mindestens 8 Zeichen. Es verlässt diesen Browser nicht.", show: "Passwort anzeigen", agree: "Ich habe die Datenschutzhinweise gelesen und bin mit der Speicherung meines Kontos einverstanden.", forgot: "Passwort vergessen?", back: "Zurück zur Anmeldung", recover: "Zugang wiederherstellen", recoverLead: "Mit dem Wiederherstellungscode, der beim Erstellen des Kontos angezeigt wurde, lässt sich ein neues Passwort setzen.", code: "Wiederherstellungscode", newPass: "Neues Passwort", setPass: "Neues Passwort speichern", work: "Einen Moment …",
      why: "Was das Konto kann", w: [["Merken", "Artikel für später sammeln, auf jedem Gerät."], ["Weiterlesen", "Der Verlauf zeigt, wie weit ein Artikel gelesen ist."], ["Themen folgen", "Neue Ratgeber zu den eigenen Themen stehen oben."], ["Mitreden", "Fragen stellen und eigene Erfahrungen teilen."]], free: "Kostenlos, ohne E-Mail-Adresse und ohne Werbung im Konto.",
      codeTitle: "Diesen Code bitte aufbewahren", codeLead: "Ohne E-Mail-Adresse ist er der einzige Weg zurück, falls das Passwort verloren geht. Er wird nur jetzt angezeigt.", copy: "Code kopieren", copied: "Kopiert", kept: "Der Code ist notiert, weiter",
      hello: "Willkommen, ", since: "Konto seit ", out: "Abmelden", tabs: ["Für dich", "Gemerkt", "Verlauf", "Themen", "Kommentare", "Konto"],
      goOn: "Weiterlesen", fresh: "Neu in den gewählten Themen", ideas: "Zum Entdecken", latest: "Neu erschienen", pick: "Themen wählen", pickLead: "Zu diesen Themen stehen neue Artikel oben auf der Seite „Für dich“.", saved: "Themen gespeichert.", noSaved: "Noch nichts gemerkt. Am Ende jedes Artikels steht „Artikel merken“.", noHist: "Hier erscheint, was gelesen wurde.", noCom: "Noch keine Kommentare geschrieben.", remove: "Entfernen", clear: "Verlauf leeren", clearQ: "Den ganzen Leseverlauf löschen?", find: "In den gemerkten Artikeln suchen", read: " % gelesen", done: "Gelesen", min: " Min. Lesezeit", open: "Artikel öffnen",
      st: { tayang: "Veröffentlicht", tunggu: "Wird geprüft", tolak: "Nicht veröffentlicht" }, del: "Löschen", delQ: "Diesen Kommentar löschen?",
      profile: "Profil", colour: "Farbe", save: "Speichern", ok: "Gespeichert.", change: "Passwort ändern", old: "Bisheriges Passwort", changed: "Passwort geändert. Andere Geräte sind abgemeldet.", data: "Eigene Daten", dataLead: "Alles, was zu diesem Konto gespeichert ist, als Datei.", dl: "Daten herunterladen", bye: "Konto löschen", byeLead: "Konto, Merkliste, Verlauf und alle eigenen Kommentare werden sofort und endgültig gelöscht.", byeQ: "Das Konto wirklich endgültig löschen?", gone: "Das Konto ist gelöscht.",
      editor: "Für die Redaktion: ", editorLink: "zur Verwaltung", closed: "Neue Konten sind zurzeit nicht möglich.",
      e: { isi: "Bitte alle Felder ausfüllen.", namaAkun: "Dieser Benutzername geht nicht: 3 bis 24 Zeichen, nur Buchstaben, Ziffern, Punkt und Strich.", namaTampil: "Bitte einen Namen mit mindestens 2 Zeichen und ohne Internetadresse wählen.", namaAda: "Dieser Benutzername ist schon vergeben.", setuju: "Bitte das Häkchen bei den Datenschutzhinweisen setzen.", daftarTutup: "Neue Konten sind zurzeit nicht möglich.", terlaluSering: "Zu viele Versuche. Bitte in einer Viertelstunde noch einmal.", salah: "Benutzername oder Passwort stimmt nicht.", kodeSalah: "Benutzername oder Code stimmt nicht.", diblokir: "Dieses Konto ist gesperrt.", masukDulu: "Die Anmeldung ist abgelaufen. Bitte neu anmelden.", pendek8: "Das Passwort braucht mindestens 8 Zeichen.", x: "Das hat nicht geklappt. Bitte gleich noch einmal versuchen." }
    },
    es: {
      in: "Entrar", up: "Crear cuenta", user: "Usuario", userHint: "De 3 a 24 caracteres: letras, cifras, punto o guion.", name: "Nombre visible", nameHint: "Es el que aparece junto a los comentarios.", pass: "Contraseña", passHint: "Mínimo 8 caracteres. Nunca sale de este navegador.", show: "Mostrar contraseña", agree: "He leído la política de privacidad y acepto que se guarde mi cuenta.", forgot: "¿Contraseña olvidada?", back: "Volver a la entrada", recover: "Recuperar el acceso", recoverLead: "Con el código de recuperación que se mostró al crear la cuenta se puede poner una contraseña nueva.", code: "Código de recuperación", newPass: "Contraseña nueva", setPass: "Guardar la contraseña nueva", work: "Un momento…",
      why: "Para qué sirve la cuenta", w: [["Guardar", "Reunir artículos para después, en cualquier dispositivo."], ["Seguir leyendo", "El historial recuerda hasta dónde se ha leído."], ["Seguir temas", "Las guías nuevas de los temas elegidos aparecen primero."], ["Participar", "Preguntar y compartir experiencias."]], free: "Gratis, sin correo electrónico y sin publicidad dentro de la cuenta.",
      codeTitle: "Guarda este código", codeLead: "Sin correo electrónico, es la única forma de volver a entrar si se pierde la contraseña. Solo se muestra ahora.", copy: "Copiar código", copied: "Copiado", kept: "Ya lo he guardado, seguir",
      hello: "Hola, ", since: "Cuenta desde el ", out: "Salir", tabs: ["Para ti", "Guardados", "Historial", "Temas", "Comentarios", "Cuenta"],
      goOn: "Seguir leyendo", fresh: "Nuevo en los temas elegidos", ideas: "Para descubrir", latest: "Recién publicado", pick: "Elegir temas", pickLead: "Las novedades de estos temas aparecen primero en «Para ti».", saved: "Temas guardados.", noSaved: "Aún no hay nada guardado. Al final de cada artículo está «Guardar artículo».", noHist: "Aquí aparecerá lo que se ha leído.", noCom: "Aún no hay comentarios escritos.", remove: "Quitar", clear: "Vaciar historial", clearQ: "¿Borrar todo el historial de lectura?", find: "Buscar entre los guardados", read: " % leído", done: "Leído", min: " min de lectura", open: "Abrir artículo",
      st: { tayang: "Publicado", tunggu: "En revisión", tolak: "No publicado" }, del: "Eliminar", delQ: "¿Eliminar este comentario?",
      profile: "Perfil", colour: "Color", save: "Guardar", ok: "Guardado.", change: "Cambiar la contraseña", old: "Contraseña actual", changed: "Contraseña cambiada. Los demás dispositivos han salido.", data: "Tus datos", dataLead: "Todo lo que se guarda de esta cuenta, en un archivo.", dl: "Descargar datos", bye: "Eliminar la cuenta", byeLead: "La cuenta, los artículos guardados, el historial y todos tus comentarios se borran de inmediato y para siempre.", byeQ: "¿Eliminar la cuenta para siempre?", gone: "La cuenta se ha eliminado.",
      editor: "Para la redacción: ", editorLink: "administración", closed: "Ahora mismo no se pueden crear cuentas.",
      e: { isi: "Rellena todos los campos, por favor.", namaAkun: "Ese usuario no sirve: de 3 a 24 caracteres, solo letras, cifras, punto y guion.", namaTampil: "Elige un nombre de al menos 2 caracteres y sin direcciones web.", namaAda: "Ese usuario ya existe.", setuju: "Marca la casilla de la política de privacidad, por favor.", daftarTutup: "Ahora mismo no se pueden crear cuentas.", terlaluSering: "Demasiados intentos. Prueba de nuevo en un cuarto de hora.", salah: "El usuario o la contraseña no es correcto.", kodeSalah: "El usuario o el código no es correcto.", diblokir: "Esta cuenta está bloqueada.", masukDulu: "La sesión ha caducado. Vuelve a entrar, por favor.", pendek8: "La contraseña necesita al menos 8 caracteres.", x: "No ha funcionado. Inténtalo de nuevo en un momento." }
    },
    en: {
      in: "Sign in", up: "Create account", user: "User name", userHint: "3 to 24 characters: letters, digits, dot or hyphen.", name: "Display name", nameHint: "Shown next to your comments.", pass: "Password", passHint: "At least 8 characters. It never leaves this browser.", show: "Show password", agree: "I have read the privacy policy and agree that my account is stored.", forgot: "Forgot your password?", back: "Back to sign in", recover: "Recover access", recoverLead: "The recovery code shown when the account was created lets you set a new password.", code: "Recovery code", newPass: "New password", setPass: "Save new password", work: "One moment…",
      why: "What the account does", w: [["Save", "Collect articles for later, on every device."], ["Read on", "Your history remembers how far you got."], ["Follow topics", "New guides on your topics come first."], ["Join in", "Ask questions and share what worked for you."]], free: "Free, without an e-mail address and without ads inside the account.",
      codeTitle: "Keep this code safe", codeLead: "Without an e-mail address it is the only way back if you lose your password. It is shown only now.", copy: "Copy code", copied: "Copied", kept: "I have saved it, continue",
      hello: "Welcome, ", since: "Account since ", out: "Sign out", tabs: ["For you", "Saved", "History", "Topics", "Comments", "Account"],
      goOn: "Read on", fresh: "New in your topics", ideas: "Worth discovering", latest: "Just published", pick: "Choose topics", pickLead: "New articles on these topics come first under “For you”.", saved: "Topics saved.", noSaved: "Nothing saved yet. You will find “Save article” at the end of every article.", noHist: "What you have read will appear here.", noCom: "You have not written any comments yet.", remove: "Remove", clear: "Clear history", clearQ: "Delete the whole reading history?", find: "Search your saved articles", read: " % read", done: "Read", min: " min read", open: "Open article",
      st: { tayang: "Published", tunggu: "Under review", tolak: "Not published" }, del: "Delete", delQ: "Delete this comment?",
      profile: "Profile", colour: "Colour", save: "Save", ok: "Saved.", change: "Change password", old: "Current password", changed: "Password changed. Other devices have been signed out.", data: "Your data", dataLead: "Everything stored with this account, as a file.", dl: "Download data", bye: "Delete account", byeLead: "The account, your saved articles, your history and all your comments are deleted at once and for good.", byeQ: "Delete the account for good?", gone: "The account has been deleted.",
      editor: "For the editors: ", editorLink: "administration", closed: "New accounts cannot be created at the moment.",
      e: { isi: "Please fill in every field.", namaAkun: "That user name does not work: 3 to 24 characters, only letters, digits, dot and hyphen.", namaTampil: "Please choose a name of at least 2 characters without a web address.", namaAda: "That user name is already taken.", setuju: "Please tick the privacy box.", daftarTutup: "New accounts cannot be created at the moment.", terlaluSering: "Too many attempts. Please try again in fifteen minutes.", salah: "The user name or password is not right.", kodeSalah: "The user name or code is not right.", diblokir: "This account is blocked.", masukDulu: "Your session has ended. Please sign in again.", pendek8: "The password needs at least 8 characters.", x: "That did not work. Please try again in a moment." }
    }
  };
  var T = S[lang] || S.en, day = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
  var ICON = { s: '<path d="M6 4h12v16l-6-4-6 4z"/>', r: '<path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="8"/>', t: '<path d="M4 7h16M4 12h10M4 17h7"/><circle cx="18" cy="16" r="3"/>', c: '<path d="M4 5h16v11H9l-5 4z"/>', h: '<path d="M4 11l8-7 8 7v9h-6v-6h-4v6H4z"/>', a: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>' };

  function el(tag, attrs) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) {
      var v = attrs[k];
      if (k === "text") e.textContent = v; else if (k === "icon") e.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[v] + "</svg>"; else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v); else if (v != null && v !== false) e.setAttribute(k, v === true ? "" : v);
    }
    for (var i = 2; i < arguments.length; i++) if (arguments[i]) Array.isArray(arguments[i]) ? e.append.apply(e, arguments[i].filter(Boolean)) : e.append(arguments[i]);
    return e;
  }
  function call(path, body) {
    return fetch("/portal/api/" + path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {}).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.salah || "x"); return j; });
    });
  }
  function say(e) { return T.e[e && e.message] || T.e.x; }
  /** PBKDF2 in the browser: 310,000 rounds, salted with the site and the user name. */
  function stretch(user, pass) {
    var enc = new TextEncoder();
    return crypto.subtle.importKey("raw", enc.encode(pass.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]).then(function (k) {
      return crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", iterations: 310000, salt: enc.encode(site + "|" + user.trim().toLowerCase()) }, k, 256);
    }).then(function (b) { return btoa(String.fromCharCode.apply(null, new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); });
  }
  /** The site's own ink and link colour, whatever its design: buttons in the link colour when white or black reads well on it. */
  function colours() {
    var n = function (c) { return (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number); }, lum = function (c) { var a = c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
    var con = function (a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }, ink = n(getComputedStyle(root).color), paper = lum(ink) > 0.35 ? [18, 18, 22] : [255, 255, 255];
    var probe = el("a", { href: "#", text: "x" }); root.append(probe); var link = n(getComputedStyle(probe).color); probe.remove();
    var pick = con(link, paper) >= 4.5 ? link : ink, over = con(pick, [255, 255, 255]) >= con(pick, [16, 16, 20]) ? "#fff" : "#101014";
    root.style.setProperty("--eng-aksen", "rgb(" + pick.join(",") + ")"); root.style.setProperty("--eng-atas", over);
  }

  var me = null, list = null, bySlug = {}, state = null, tab = 0, tabs = ["foryou", "saved", "history", "topics", "comments", "account"];
  var back = new URLSearchParams(location.search).get("ke") || ""; back = /^\/(?!\/)[\w\-./]*$/.test(back) ? back.slice(1) : null;
  function goBack() { location.assign(location.origin + "/" + encodeURI(back)); }
  function library() {
    if (list) return Promise.resolve(list);
    return fetch("/artikel.json").then(function (r) { return r.json(); }).then(function (j) { list = en && j.en && j.en.length ? { k: j.ke || j.k, a: j.en } : j; list.a.forEach(function (a) { bySlug[a.s] = a; }); return list; });
  }
  function show() { root.replaceChildren.apply(root, Array.prototype.slice.call(arguments).filter(Boolean)); }
  function editorNote() { return el("p", { class: "ep-redaksi" }, T.editor, el("a", { href: "/portal/admin/", text: T.editorLink })); }
  function field(label, attrs, hint) {
    var input = el("input", Object.assign({ type: "text", required: true, autocapitalize: "none", spellcheck: "false" }, attrs));
    var l = el("label", { class: "engine-isian" }, el("span", { text: label }), input, hint && el("p", { class: "engine-petunjuk", text: hint }));
    l.input = input; return l;
  }
  function reveal(fields) { return el("label", { class: "engine-centang" }, el("input", { type: "checkbox", onchange: function (e) { fields.forEach(function (f) { f.input.type = e.target.checked ? "text" : "password"; }); } }), el("span", { text: T.show })); }
  function form(parts, label, run) {
    var msg = el("p", { class: "ep-pesan ep-pesan--salah", role: "alert" }), go = el("button", { class: "engine-tombol", text: label });
    return el("form", { novalidate: true, onsubmit: function (ev) {
      ev.preventDefault(); msg.textContent = ""; go.disabled = true; go.textContent = T.work;
      Promise.resolve().then(run).catch(function (e) { msg.textContent = say(e); msg.scrollIntoView({ block: "nearest" }); }).then(function () { go.disabled = false; go.textContent = label; });
    } }, parts, msg, go);
  }
  function need(pass) { if (pass.length < 8) throw new Error("pendek8"); return pass; }

  /* ── signed out ── */
  function welcome(mode, note) {
    var user = field(T.user, { name: "username", autocomplete: "username", maxlength: 24 }, mode === "up" ? T.userHint : ""), pass = field(mode === "pulih" ? T.newPass : T.pass, { type: "password", name: "password", autocomplete: mode === "in" ? "current-password" : "new-password", maxlength: 128 }, mode === "in" ? "" : T.passHint), card;
    if (mode === "pulih") {
      var code = field(T.code, { name: "code", autocomplete: "off", maxlength: 30 });
      card = el("div", { class: "ep-kartu" }, el("h2", { text: T.recover }), el("p", { text: T.recoverLead }), form([user, code, pass, reveal([pass])], T.setPass, function () {
        need(pass.input.value);
        return stretch(user.input.value, pass.input.value).then(function (k) { return call("pulih", { u: user.input.value, kode: code.input.value, k: k }); }).then(signedIn);
      }), el("button", { type: "button", class: "engine-polos", text: T.back, onclick: function () { welcome("in"); } }));
    } else {
      var up = mode === "up", name = field(T.name, { name: "nickname", autocomplete: "nickname", autocapitalize: "words", maxlength: 40 }, T.nameHint), agree = el("input", { type: "checkbox", required: true }), trap = el("input", { type: "text", name: "website", tabindex: "-1", autocomplete: "off" });
      var closed = up && state && !state.daftar;
      card = el("div", { class: "ep-kartu" },
        el("div", { class: "ep-pilih", role: "tablist" }, ["in", "up"].map(function (m) { return el("button", { type: "button", role: "tab", "aria-selected": String(m === mode), text: T[m], onclick: function () { welcome(m); } }); })),
        note && el("p", { class: "ep-pesan", role: "status", text: note }),
        closed ? el("p", { text: T.closed }) : form(up ? [name, user, pass, reveal([pass]), el("label", { class: "engine-centang" }, agree, privacy()), el("div", { class: "engine-madu", "aria-hidden": "true" }, trap)] : [user, pass, reveal([pass])], T[mode], function () {
          if (!user.input.value.trim() || (up && !name.input.value.trim())) throw new Error("isi");
          if (up) { need(pass.input.value); if (!agree.checked) throw new Error("setuju"); } else if (!pass.input.value) throw new Error("isi");
          return stretch(user.input.value, pass.input.value).then(function (k) { return call(up ? "daftar" : "masuk", { u: user.input.value, n: name.input.value, k: k, s: agree.checked, web: trap.value }); }).then(signedIn);
        }),
        !up && el("button", { type: "button", class: "engine-polos", text: T.forgot, onclick: function () { welcome("pulih"); } }));
    }
    var icons = ["s", "r", "t", "c"];
    show(state && state.sapa && el("p", { text: state.sapa }), el("div", { class: "ep-dua" }, card, el("div", { class: "ep-bagian" }, el("h2", { text: T.why }), el("ul", { class: "ep-manfaat" }, T.w.map(function (w, i) { return el("li", {}, el("span", { icon: icons[i] }), el("div", {}, el("strong", { text: w[0] }), w[1])); })), el("p", { class: "engine-petunjuk", text: T.free }))), editorNote());
    colours();
  }
  function privacy() {
    var s = el("span", { text: T.agree }), href = root.getAttribute("data-privasi");
    if (href) { s.append(" ", el("a", { href: href, target: "_blank", text: root.getAttribute("data-privasi-nama") || "↗" })); }
    return s;
  }
  function signedIn(r) {
    me = r.aku; tab = 0;
    if (!r.kode) return r.ok && back !== null ? goBack() : start();
    show(el("div", { class: "ep-kartu" }, el("h2", { text: T.codeTitle }), el("p", { text: T.codeLead }), el("p", { class: "ep-kode", text: r.kode }), el("div", { class: "engine-komentar__baris ep-baris" },
      el("button", { type: "button", class: "engine-tombol engine-tombol--tipis", text: T.copy, onclick: function (e) { var b = e.currentTarget; (navigator.clipboard ? navigator.clipboard.writeText(r.kode) : Promise.reject()).then(function () { b.textContent = T.copied; }).catch(function () { getSelection().selectAllChildren(root.querySelector(".ep-kode")); }); } }),
      el("button", { type: "button", class: "engine-tombol", text: T.kept, onclick: function () { if (back !== null) goBack(); else start(); } }))));
    colours(); root.scrollIntoView({ block: "start" });
  }

  /* ── signed in ── */
  function handOver() {
    var l = []; try { l = JSON.parse(localStorage.getItem("engine-riwayat") || "[]"); } catch (e) { /* private mode */ }
    if (!l.length) return Promise.resolve();
    return call("riwayat", { l: l }).then(function (r) { me.riwayat = r.riwayat; localStorage.removeItem("engine-riwayat"); }).catch(function () { /* next time */ });
  }
  function start() { return library().then(handOver).then(draw); }
  function topic(a) { var k = list.k.find(function (x) { return x.s === a.k; }); return k ? k.n : ""; }
  function card(a, extra, button) {
    return el("li", {}, el("div", { class: "ep-artikel" }, el("small", { text: topic(a) }), el("a", { href: a.u, text: a.t }), extra || el("small", { text: day.format(new Date(a.d + "T12:00:00Z")) + " · " + a.m + T.min }), button));
  }
  function progress(p) { return el("div", { class: "ep-bagian", style: "gap:6px" }, el("div", { class: "ep-maju" }, el("i", { style: "width:" + p + "%" })), el("small", { text: p >= 90 ? T.done : p + T.read })); }
  function part(title, items, side) { return items.length ? el("section", { class: "ep-bagian" }, el("div", { class: "ep-baris" }, el("h2", { text: title }), side), el("ul", { class: "ep-kisi" }, items)) : null; }
  function empty(t) { return el("p", { class: "ep-kosong", text: t }); }
  var view = {
    foryou: function () {
      var seen = {}, hist = (me.riwayat || []).filter(function (x) { return bySlug[x.a]; }); hist.forEach(function (x) { seen[x.a] = x.p; });
      var on = hist.filter(function (x) { return x.p < 90; }).slice(0, 3), free = list.a.filter(function (a) { return seen[a.s] === undefined; }), topics = me.topik || [];
      var mine = free.filter(function (a) { return topics.indexOf(a.k) > -1; }).slice(0, 6), liked = {}; hist.concat(me.simpan || []).forEach(function (x) { var a = bySlug[x.a]; if (a) liked[a.k] = (liked[a.k] || 0) + 1; });
      var ideas = free.filter(function (a) { return mine.indexOf(a) < 0; }).sort(function (a, b) { return (liked[b.k] || 0) - (liked[a.k] || 0); }).slice(0, 6), pick = el("button", { type: "button", class: "engine-tombol engine-tombol--tipis", text: T.pick, onclick: function () { go(3); } });
      return [part(T.goOn, on.map(function (x) { return card(bySlug[x.a], progress(x.p)); })), part(T.fresh, mine.map(function (a) { return card(a); }), pick), part(hist.length ? T.ideas : T.latest, ideas.map(function (a) { return card(a); }), mine.length ? null : pick)];
    },
    saved: function () {
      var l = (me.simpan || []).filter(function (x) { return bySlug[x.a]; }), box = el("ul", { class: "ep-kisi" });
      var fill = function (q) { box.replaceChildren.apply(box, l.filter(function (x) { return !q || bySlug[x.a].t.toLowerCase().indexOf(q) > -1; }).map(function (x) { return card(bySlug[x.a], null, el("button", { type: "button", class: "engine-tombol engine-tombol--tipis", text: T.remove, onclick: function () { call("simpan", { a: x.a, ya: false }).then(function (r) { me.simpan = r.simpan; draw(); }).catch(fail); } })); })); };
      fill("");
      return l.length ? [l.length > 6 && el("label", { class: "engine-isian" }, el("span", { text: T.find }), el("input", { type: "search", oninput: function (e) { fill(e.target.value.trim().toLowerCase()); } })), box] : [empty(T.noSaved)];
    },
    history: function () {
      var l = (me.riwayat || []).filter(function (x) { return bySlug[x.a]; });
      return l.length ? [part(T.tabs[2], l.map(function (x) { return card(bySlug[x.a], progress(x.p)); }), el("button", { type: "button", class: "engine-tombol engine-tombol--tipis", text: T.clear, onclick: function () { if (confirm(T.clearQ)) call("riwayat", { kosongkan: true }).then(function () { me.riwayat = []; draw(); }).catch(fail); } }))] : [empty(T.noHist)];
    },
    topics: function () {
      var on = (me.topik || []).slice(), msg = el("p", { class: "engine-petunjuk", role: "status" });
      return [el("section", { class: "ep-bagian" }, el("h2", { text: T.pick }), el("p", { text: T.pickLead }), el("div", { class: "ep-topik" }, list.k.map(function (k) {
        return el("button", { type: "button", class: "engine-tombol engine-tombol--tipis", "aria-pressed": String(on.indexOf(k.s) > -1), text: k.n, onclick: function (e) {
          var b = e.currentTarget, at = on.indexOf(k.s); if (at > -1) on.splice(at, 1); else on.push(k.s);
          b.setAttribute("aria-pressed", String(at < 0)); msg.textContent = "";
          call("topik", { l: on }).then(function (r) { me.topik = r.topik; msg.textContent = T.saved; }).catch(fail);
        } });
      })), msg)];
    },
    comments: function () {
      var box = el("ul", { class: "ep-ucapan" }, el("li", { text: T.work }));
      call("komentarku").then(function (r) {
        if (!r.l.length) return box.replaceWith(empty(T.noCom));
        box.replaceChildren.apply(box, r.l.map(function (c) {
          var a = bySlug[c.a];
          return el("li", {}, el("div", { class: "ep-baris" }, a ? el("a", { href: a.u + "#kommentare", text: a.t }) : el("span"), el("span", { class: "engine-lencana", text: T.st[c.s] || "" })), el("p", { text: c.b }), el("div", { class: "ep-baris" }, el("small", { text: day.format(c.t) }), el("button", { type: "button", class: "engine-polos", text: T.del, onclick: function () { if (confirm(T.delQ)) call("komentar/hapus", { a: c.a, i: c.i }).then(draw).catch(fail); } })));
        }));
      }).catch(fail);
      return [box];
    },
    account: function () {
      var name = field(T.name, { value: me.n, autocapitalize: "words", maxlength: 40 }), colour = me.w, old = field(T.old, { type: "password", autocomplete: "current-password", maxlength: 128 }), neu = field(T.newPass, { type: "password", autocomplete: "new-password", maxlength: 128 }, T.passHint), last = field(T.pass, { type: "password", autocomplete: "current-password", maxlength: 128 });
      var swatch = el("div", { class: "ep-warna", role: "group", "aria-label": T.colour }, ["#1f6f8b", "#8a4b2d", "#4a6b3a", "#6a4c93", "#a23b52", "#2f5d9b", "#7a6a1f", "#33695e"].map(function (w, i) { return el("button", { type: "button", style: "background-color:" + w, "aria-label": T.colour + " " + (i + 1), "aria-pressed": String(w === colour), onclick: function (e) { colour = w; swatch.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b === e.currentTarget)); }); } }); }));
      var note = function (f, t) { f.querySelector(".ep-pesan").textContent = ""; var n = f.nextSibling; n.textContent = t; }, f1, f2;
      f1 = form([name, swatch], T.save, function () { return call("aku", { n: name.input.value, w: colour }).then(function (r) { me = r.aku; draw(); root.querySelector(".ep-pesan--baik").textContent = T.ok; }); });
      f2 = form([el("input", { type: "text", autocomplete: "username", value: me.u, hidden: true }), old, neu, reveal([old, neu])], T.change, function () {
        need(neu.input.value);
        return Promise.all([stretch(me.u, old.input.value), stretch(me.u, neu.input.value)]).then(function (k) { return call("sandi", { k0: k[0], k: k[1] }); }).then(function () { old.input.value = neu.input.value = ""; note(f2, T.changed); });
      });
      return [el("div", { class: "ep-dua" },
        el("section", { class: "ep-kartu" }, el("h2", { text: T.profile }), f1, el("p", { class: "ep-pesan ep-pesan--baik", role: "status" })),
        el("section", { class: "ep-kartu" }, el("h2", { text: T.change }), f2, el("p", { class: "ep-pesan", role: "status" })),
        el("section", { class: "ep-kartu" }, el("h2", { text: T.data }), el("p", { text: T.dataLead }), el("p", {}, el("a", { class: "engine-tombol engine-tombol--tipis", href: "/portal/api/unduh", download: true, text: T.dl }))),
        el("section", { class: "ep-kartu" }, el("h2", { text: T.bye }), el("p", { text: T.byeLead }), (function () {
          var f = form([last], T.bye, function () {
            if (!last.input.value) throw new Error("isi");
            if (!confirm(T.byeQ)) return;
            return stretch(me.u, last.input.value).then(function (k) { return call("hapus", { k: k }); }).then(function () { me = null; welcome("in", T.gone); });
          }); f.querySelector(".engine-tombol").classList.add("engine-tombol--bahaya"); return f;
        })()))];
    }
  };
  function fail(e) { if (e && e.message === "masukDulu") { me = null; welcome("in", say(e)); } else alert(say(e)); }
  function go(i) { tab = i; try { history.replaceState(null, "", "#" + tabs[i]); } catch (e) { /* file */ } draw(); }
  function draw() {
    var face = el("span", { class: "engine-wajah", "aria-hidden": "true", text: me.n.trim().charAt(0).toUpperCase() }); face.style.background = me.w;
    var icons = ["h", "s", "r", "t", "c", "a"];
    var nav = el("div", { class: "ep-nav", role: "tablist" }, T.tabs.map(function (t, i) { return el("button", { type: "button", role: "tab", "aria-selected": String(i === tab), onclick: function () { go(i); } }, el("span", { icon: icons[i], style: "display:flex" }), t); }));
    show(el("header", { class: "ep-kepala" }, face, el("div", {}, el("h2", { text: T.hello + me.n }), el("p", { text: "@" + me.u + " · " + T.since + day.format(new Date(me.sejak)) })), el("button", { type: "button", class: "engine-tombol engine-tombol--tipis", text: T.out, onclick: function () { call("keluar", {}).then(function () { me = null; welcome("in"); }).catch(fail); } })), nav, el("div", { class: "ep-isi", role: "tabpanel" }, view[tabs[tab]]()));
    colours();
    var on = nav.children[tab]; if (on.offsetLeft + on.offsetWidth > nav.clientWidth) nav.scrollLeft = on.offsetLeft - 40;
  }

  tab = Math.max(0, tabs.indexOf(location.hash.slice(1)));
  var signed = /(?:^|; )engine_baca=1/.test(document.cookie);
  call("situs").then(function (r) { state = r; }).catch(function () { /* the forms say so themselves */ }).then(function () {
    return signed ? call("aku").then(function (r) { me = r.aku; return start(); }).catch(function (e) { welcome("in", e.message === "masukDulu" ? "" : say(e)); }) : welcome(location.hash === "#neu" ? "up" : "in");
  });
})();
