// A site with its portal on this computer, for trying out and for the pictures of the preview run:
//   node sites/_engine/build.mjs byodd.de && node sites/_portal/coba.mjs byodd.de [port]
// The bucket is in memory and starts with invented readers and comments marked as samples; nothing here touches a real site.
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import worker from "./worker.mjs";
import { tandaAwal } from "./kelola.mjs";

export class Ember {
  m = new Map(); n = 0;
  async get(k) { const o = this.m.get(k); return o ? { etag: o.etag, customMetadata: o.customMetadata, json: async () => JSON.parse(o.v), text: async () => o.v } : null; }
  async head(k) { return this.m.has(k) ? {} : null; }
  async put(k, v, { onlyIf, customMetadata } = {}) {
    const ada = this.m.get(k);
    if (onlyIf instanceof Headers ? onlyIf.get("if-none-match") === "*" && ada : onlyIf?.etagMatches && ada?.etag !== onlyIf.etagMatches) return null;
    const o = { v: String(v), etag: String(++this.n), customMetadata }; this.m.set(k, o); return o;
  }
  async delete(k) { this.m.delete(k); }
  async list({ prefix }) { return { objects: [...this.m].filter(([k]) => k.startsWith(prefix)).map(([key, o]) => ({ key, customMetadata: o.customMetadata })), truncated: false }; }
}
const SITES = join(dirname(fileURLToPath(import.meta.url)), ".."), JENIS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".webmanifest": "application/manifest+json" };

export async function jalankan(domain, port = 0, { sandi = "", mode = "" } = {}) {
  const dist = join(SITES, domain, "dist"), env = { DATA: new Ember(), SITUS: domain, KUNCI: "coba", ISI: async () => Response.json(JSON.parse(readFileSync(join(dist, "artikel.json"), "utf8"))) };
  if (sandi) await env.DATA.put("_umum/awal.json", JSON.stringify({ s: { [domain]: await tandaAwal(sandi) }, v: 1 }));
  if (mode) await env.DATA.put("_umum/jual.json", JSON.stringify({ s: { [domain]: { m: mode, h: 0 } } }));
  const srv = createServer(async (q, s) => {
    const url = new URL(q.url, `https://${domain}`);
    if (url.pathname.startsWith("/portal/api/")) {
      const b = []; for await (const x of q) b.push(x);
      const h = new Headers(Object.entries(q.headers).filter(([k]) => !["host", "connection", "content-length", "origin"].includes(k)));
      if (q.headers.origin) h.set("origin", `https://${domain}`);
      h.set("cf-connecting-ip", "203.0.113.7");
      const r = await worker.fetch(new Request(url, { method: q.method, headers: h, body: b.length ? Buffer.concat(b) : undefined }), env);
      const k = {}; r.headers.forEach((v, n) => { if (n !== "set-cookie") k[n] = v.replace(`https://${domain}`, ""); });
      // http on this computer: a browser keeps a __Host- cookie only on https or localhost
      s.writeHead(r.status, { ...k, "set-cookie": r.headers.getSetCookie() }); return s.end(Buffer.from(await r.arrayBuffer()));
    }
    let f = join(dist, decodeURIComponent(url.pathname)); if (f.endsWith("/")) f += "index.html";
    if (!f.startsWith(dist) || !existsSync(f) || !extname(f)) { s.writeHead(404); return s.end(); }
    s.writeHead(200, { "content-type": JENIS[extname(f)] || "application/octet-stream" }); s.end(readFileSync(f));
  });
  await new Promise((r) => srv.listen(port, "127.0.0.1", r));
  return { srv, env, alamat: `http://localhost:${srv.address().port}` };
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) console.log((await jalankan(process.argv[2], +(process.argv[3] || 8790), { mode: "demo" })).alamat);
