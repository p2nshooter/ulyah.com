// node --test sites/_portal/portal.test.mjs — the portal Worker against a bucket in memory with R2's own rules for conditional writes.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import worker from "./worker.mjs";
import { tandaAwal } from "./kelola.mjs";

class Bucket {
  m = new Map(); n = 0;
  async get(k) { const o = this.m.get(k); return o ? { etag: o.etag, customMetadata: o.customMetadata, json: async () => JSON.parse(o.v), text: async () => o.v } : null; }
  async head(k) { const o = this.m.get(k); return o ? { etag: o.etag, customMetadata: o.customMetadata } : null; }
  async put(k, v, { onlyIf, customMetadata } = {}) {
    const ada = this.m.get(k);
    if (onlyIf instanceof Headers ? onlyIf.get("if-none-match") === "*" && ada : onlyIf?.etagMatches && ada?.etag !== onlyIf.etagMatches) return null;
    const o = { v: String(v), etag: String(++this.n), customMetadata }; this.m.set(k, o); return { etag: o.etag };
  }
  async delete(k) { this.m.delete(k); }
  async list({ prefix, cursor }) { const l = [...this.m].filter(([k]) => k.startsWith(prefix)).sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, o]) => ({ key, customMetadata: o.customMetadata })), d = +(cursor || 0); return { objects: l.slice(d, d + 1000), truncated: l.length > d + 1000, cursor: String(d + 1000) }; }
}
const ISI = { n: "Beispiel", l: "de", j: 2, k: [{ s: "holz", n: "Holz", u: "/t/holz/" }, { s: "bad", n: "Bad", u: "/t/bad/" }], a: [{ s: "regal-bauen", t: "Regal bauen", u: "/a/regal-bauen/", k: "holz", d: "2026-12-01", w: 1500 }, { s: "fuge", t: "Fuge ziehen", u: "/a/fuge/", k: "bad", d: "2026-11-01", w: 1200 }], en: [] };
let env, ip;
beforeEach(() => { ip = 1; env = { DATA: new Bucket(), SITUS: "satu.de,dua.es", KUNCI: "uji", ISI: async () => Response.json(ISI) }; });
const K = (s) => Buffer.from(s.padEnd(32, ".")).toString("base64url").slice(0, 43);
function orang(situs = "satu.de") {
  const toples = new Map(), no = ip++;
  return async (jalan, b, lagi = {}) => {
    const r = await worker.fetch(new Request(`https://${situs}/portal/api/${jalan}`, {
      method: b ? "POST" : "GET", body: b && JSON.stringify(b),
      headers: { cookie: [...toples].map(([k, v]) => `${k}=${v}`).join("; "), "cf-connecting-ip": `203.0.113.${no}`, ...(b ? { "content-type": "application/json", origin: `https://${situs}`, "sec-fetch-site": "same-origin" } : {}), ...lagi },
    }), env);
    for (const c of r.headers.getSetCookie()) { const [, k, v] = /^([^=]+)=([^;]*)/.exec(c); if (/Max-Age=0/.test(c)) toples.delete(k); else toples.set(k, v); }
    return { s: r.status, h: r.headers, ...(r.headers.get("content-type")?.includes("json") ? await r.json() : {}) };
  };
}
const baru = async (u, situs) => { const o = orang(situs); const r = await o("daftar", { u, n: `Leser ${u}`, k: K(u), s: true }); assert.equal(r.s, 200, JSON.stringify(r)); return [o, r]; };
const jual = (m) => env.DATA.put("_umum/jual.json", JSON.stringify({ s: { "satu.de": { m } } }));
async function admin(situs = "satu.de") {
  const o = orang(situs); await env.DATA.put(`_umum/tiket/${"t".repeat(43)}`, JSON.stringify({ s: situs, a: Date.now() + 6e4 }));
  const r = await o(`admin/tiket?t=${"t".repeat(43)}`); assert.equal(r.h.get("location"), `https://${situs}/portal/admin/`); return o;
}

test("sign up, sign in, wrong password, recovery code, new password", async () => {
  const [a, r] = await baru("mira.k");
  assert.match(r.kode, /^([A-Z2-9]{5}-){3}[A-Z2-9]{5}$/); assert.equal(r.aku.u, "mira.k"); assert.ok(!JSON.stringify(r.aku).includes("\"h\""));
  assert.equal((await a("aku")).aku.n, "Leser mira.k");
  const b = orang();
  assert.deepEqual([(await b("masuk", { u: "mira.k", k: K("lain") })).salah, (await b("masuk", { u: "takada", k: K("lain") })).salah], ["salah", "salah"]);
  assert.equal((await b("masuk", { u: " Mira.K ", k: K("mira.k") })).s, 200);
  const p = await b("pulih", { u: "mira.k", kode: r.kode.toLowerCase().replaceAll("-", " "), k: K("baru") });
  assert.equal(p.s, 200); assert.notEqual(p.kode, r.kode);
  assert.equal((await a("aku")).s, 401, "the recovery ends every older session");
  assert.equal((await b("pulih", { u: "mira.k", kode: r.kode, k: K("x") })).salah, "kodeSalah", "a code works once");
  assert.equal((await b("sandi", { k0: K("salah"), k: K("z") })).salah, "salah");
  assert.equal((await b("sandi", { k0: K("baru"), k: K("z") })).s, 200); assert.equal((await b("aku")).s, 200);
  await b("keluar", {}); assert.equal((await b("aku")).s, 401);
});
test("names: taken, reserved, malformed; consent; the same name on another site is another person", async () => {
  await baru("anna"); const o = orang(), d = (x) => o("daftar", { u: "neu", n: "Neu", k: K("x"), s: true, ...x });
  assert.equal((await d({ u: "Anna" })).salah, "namaAda"); assert.equal((await d({ u: "admin" })).salah, "namaAkun"); assert.equal((await d({ u: "../x" })).salah, "namaAkun");
  assert.equal((await d({ n: "https://spam.top" })).salah, "namaTampil"); assert.equal((await d({ s: false })).salah, "setuju"); assert.equal((await d({ web: "x" })).salah, "isi"); assert.equal((await d({ k: "kurz" })).salah, "isi");
  const [dua] = await baru("anna", "dua.es"); assert.equal((await dua("aku")).s, 200);
  const curi = orang("dua.es"), r = await worker.fetch(new Request("https://satu.de/portal/api/aku", { headers: { cookie: "__Host-baca=dua.es~baca~anna~1~99999999999999~~x" } }), env); assert.equal(r.status, 401); void curi;
});
test("limits: four new accounts a day and eight sign-ins a quarter of an hour from one network", async () => {
  const o = orang(); const l = []; for (let i = 0; i < 5; i += 1) l.push((await o("daftar", { u: `orang${i}`, n: "Orang", k: K("x"), s: true })).s);
  assert.deepEqual(l, [200, 200, 200, 200, 429]);
  const m = []; for (let i = 0; i < 9; i += 1) m.push((await o("masuk", { u: "orang1", k: K(`t${i}`) })).s); assert.deepEqual(m.slice(7), [403, 429]);
  assert.ok(![...env.DATA.m.keys()].some((k) => k.includes("203.0.113")), "no address is stored");
});
test("calls from elsewhere and unknown sites are refused", async () => {
  const o = orang();
  assert.equal((await o("masuk", { u: "a" }, { origin: "https://evil.example" })).salah, "asal"); assert.equal((await o("masuk", { u: "a" }, { "sec-fetch-site": "cross-site" })).salah, "asal"); assert.equal((await o("masuk", { u: "a" }, { "content-type": "text/plain" })).salah, "asal");
  assert.equal((await orang("tiga.fr")("situs")).s, 404); assert.equal((await o("entah")).s, 401);
});
test("saved articles, topics, history, download, deletion", async () => {
  const [o] = await baru("leo");
  assert.equal((await o("simpan", { a: "regal-bauen", ya: true })).simpan.length, 1); assert.equal((await o("simpan", { a: "tak-ada", ya: true })).s, 404); assert.equal((await o("simpan", { a: "regal-bauen", ya: false })).simpan.length, 0);
  assert.deepEqual((await o("topik", { l: ["holz", "palsu", "holz"] })).topik, ["holz"]);
  await o("riwayat", { l: [{ a: "fuge", p: 40, t: 1000 }, { a: "palsu", p: 9 }] }); const r = await o("riwayat", { l: [{ a: "fuge", p: 20, t: 2000 }] }); assert.deepEqual(r.riwayat, [{ a: "fuge", p: 40, t: 2000 }]);
  await o("komentar", { a: "fuge", t: "Sehr hilfreich, danke" });
  const u = await o("unduh"); assert.equal(u.account.u, "leo"); assert.equal(u.comments.length, 1); assert.ok(!("h" in u.account) && !("pk" in u.account));
  assert.equal((await o("hapus", { k: K("salah") })).salah, "salah"); assert.equal((await o("hapus", { k: K("leo") })).s, 200);
  assert.ok(!env.DATA.m.has("satu.de/p/leo.json")); assert.equal(JSON.parse(env.DATA.m.get("satu.de/k/fuge.json").v).l.length, 0);
});
test("a comment waits, is approved, is answered; trusted readers and blocked words", async () => {
  const [o] = await baru("mira"), tamu = orang(), a = await admin(), lihat = async (x) => (await x("komentar?a=regal-bauen")).l;
  assert.equal((await tamu("komentar", { a: "regal-bauen", t: "Hallo zusammen" })).salah, "masukDulu");
  const { k } = await o("komentar", { a: "regal-bauen", t: "Welche <b>Schrauben</b> passen?" }); assert.equal(k.tunggu, 1);
  assert.equal((await lihat(tamu)).length, 0); assert.equal((await lihat(o))[0].tunggu, 1);
  assert.equal((await o("komentar", { a: "regal-bauen", t: "Welche <b>Schrauben</b> passen?" })).salah, "sudahAda");
  const t = await a("admin/komentar?s=tunggu"); assert.equal(t.n.tunggu, 1); assert.equal(t.l[0].b, "Welche <b>Schrauben</b> passen?");
  await a("admin/komentar", { a: "regal-bauen", i: k.i, aksi: "jawab", t: "Holzschrauben 4 x 40." });
  const l = await lihat(tamu); assert.equal(l.length, 2); assert.equal(l[1].r, k.i); assert.equal(l[1].red, 1); assert.equal(l[1].n, "Beispiel"); assert.ok(!JSON.stringify(l).includes("\"u\""), "user names stay private");
  const k2 = (await o("komentar", { a: "fuge", t: "Zweiter Kommentar" })).k; await a("admin/komentar", { a: "fuge", i: k2.i, aksi: "tayang" });
  const k1b = (await o("komentar", { a: "regal-bauen", t: "Noch eine Frage dazu" })).k; await a("admin/komentar", { a: "regal-bauen", i: k1b.i, aksi: "tayang" });
  await a("admin/atur", { moderasi: "tepercaya", kata: "pfui, doof" });
  const [o2] = await baru("neu1"); await new Promise((r) => setTimeout(r, 1));
  assert.equal((await o("komentar", { a: "fuge", t: "Direkt sichtbar" })).k.tunggu, undefined); assert.equal((await o("komentar", { a: "fuge", t: "Das ist doof" })).k.tunggu, 1); assert.equal((await o("komentar", { a: "fuge", t: "siehe www.seite.de" })).k.tunggu, 1); assert.equal((await o2("komentar", { a: "fuge", t: "Ich bin neu" })).k.tunggu, 1);
  await a("admin/komentar", { a: "regal-bauen", i: k.i, aksi: "hapus" }); assert.equal((await a("admin/komentar?s=tayang")).l.filter((x) => x.a === "regal-bauen").length, 1, "answers go with their comment");
  await a("admin/atur", { komentar: false }); assert.equal((await o("komentar", { a: "fuge", t: "Noch etwas" })).salah, "komentarTutup");
});
test("administration: one password for all sites, an own one, whichever is newer; ticket used once", async () => {
  const semua = async (k, v) => env.DATA.put("_umum/awal.json", JSON.stringify({ s: { "satu.de": await tandaAwal(K(k)) }, v }));
  const o = orang(); assert.equal((await o("admin/masuk", { u: "satu.de", k: K("awal") })).salah, "salah", "closed until the owner has set a password"); assert.equal((await o("admin/keadaan")).siap, false);
  await semua("awal", Date.now() - 5000);
  assert.equal((await o("admin/masuk", { u: "dua.es", k: K("awal") })).salah, "salah");
  assert.equal((await o("admin/masuk", { u: "https://www.satu.de/", k: K("awal") })).s, 200); assert.equal((await o("admin/ringkas")).artikel, 2);
  assert.equal((await o("admin/sandi", { k0: K("salah"), k: K("x") })).salah, "salah"); assert.equal((await o("admin/sandi", { k0: K("awal"), k: K("milik sendiri") })).s, 200); assert.equal((await o("admin/ringkas")).s, 200);
  const p = orang(); assert.equal((await p("admin/masuk", { u: "satu.de", k: K("awal") })).salah, "salah", "this site has its own password now"); assert.equal((await p("admin/masuk", { u: "satu.de", k: K("milik sendiri") })).s, 200);
  await p("admin/keluarsemua", {}); assert.equal((await o("admin/ringkas")).s, 401); assert.equal((await p("admin/ringkas")).s, 200);
  await semua("baru", Date.now() + 5000); env = { ...env, DATA: Object.assign(Object.create(Bucket.prototype), env.DATA) };
  assert.equal((await p("admin/ringkas")).s, 401, "a new password for all sites ends every session"); assert.equal((await p("admin/masuk", { u: "satu.de", k: K("milik sendiri") })).salah, "salah"); assert.equal((await p("admin/masuk", { u: "satu.de", k: K("baru") })).s, 200);
  await admin(); const r = await orang()(`admin/tiket?t=${"t".repeat(43)}`); assert.match(r.h.get("location"), /tiket=0$/);
  await env.DATA.put(`_umum/tiket/${"z".repeat(43)}`, JSON.stringify({ s: "dua.es", a: Date.now() + 6e4 })); assert.match((await orang()(`admin/tiket?t=${"z".repeat(43)}`)).h.get("location"), /tiket=0$/, "a ticket opens its own site only");
});
test("demo: only while switched on, sees everything masked, changes nothing", async () => {
  await baru("geheimname"); const d = orang(); assert.equal((await d("admin/demo", {})).salah, "demoTutup");
  await jual("demo"); const e2 = { ...env }; env = { ...e2, DATA: Object.assign(Object.create(Bucket.prototype), env.DATA) }; // another bucket object, so nothing is remembered
  assert.equal((await d("situs")).demo, true); assert.equal((await d("admin/demo", {})).s, 200);
  const r = await d("admin/ringkas"); assert.equal(r.pembaca, 1); const p = await d("admin/pembaca"); assert.ok(!JSON.stringify(p).includes("geheimname"));
  for (const x of ["atur", "pembaca", "komentar", "sandi", "keluarsemua"]) assert.equal((await d(`admin/${x}`, { k: K("x"), komentar: false })).salah, "demo", x);
  assert.equal((await d("admin/unduh")).salah, "demo");
  await jual("live"); env = { ...env, DATA: Object.assign(Object.create(Bucket.prototype), env.DATA) }; assert.equal((await d("admin/ringkas")).s, 401, "sold: the demo visit ends");
});
test("readers: block ends the session, removal takes the comments along; full copy has no password signature", async () => {
  const [o] = await baru("troll"), a = await admin(); await o("komentar", { a: "fuge", t: "erster Kommentar" });
  await a("admin/pembaca", { u: "troll", aksi: "blok" }); assert.equal((await o("aku")).s, 401); assert.equal((await o("masuk", { u: "troll", k: K("troll") })).salah, "diblokir"); assert.equal((await a("admin/pembaca")).l[0].b, true);
  const u = await a("admin/unduh"); assert.ok(u.data["p/troll.json"]); assert.ok(!("h" in u.data["p/troll.json"]) && !("pk" in u.data["p/troll.json"]));
  await a("admin/pembaca", { u: "troll", aksi: "hapus" }); assert.equal((await a("admin/komentar?s=tunggu")).l.length, 0); assert.ok((await a("admin/jejak")).l.length >= 3);
});
test("two writers at once: nothing is lost", async () => {
  const l = await Promise.all(["a1x", "b2x", "c3x", "d4x"].map((u) => baru(u))); await Promise.all(l.map(([o], i) => o("komentar", { a: "fuge", t: `Kommentar Nummer ${i}` })));
  assert.equal(JSON.parse(env.DATA.m.get("satu.de/k/fuge.json").v).l.length, 4); assert.equal(env.DATA.m.get("satu.de/k/fuge.json").customMetadata.t, "4");
});
