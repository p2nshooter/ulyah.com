/**
 * For a site whose zone lives in another Cloudflare account (v-deo.my.id): this tiny Worker, deployed in that account on
 * <site>/portal/api/*, hands every call on to the portal Worker and says, signed, for which site and from which network it comes.
 *
 * The key pair is made fresh at every deployment (kunci-titip.mjs). Only the public half is shown, at /portal/api/titip-kunci on the
 * site's own domain, so no secret ever has to be shared between the two accounts.
 */
const b64u = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const buka = (t) => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
let kunci;

export default {
  async fetch(req, env) {
    const u = new URL(req.url), h = new Headers();
    for (const k of ["cookie", "content-type", "origin", "sec-fetch-site", "accept", "user-agent"]) if (req.headers.get(k)) h.set(k, req.headers.get(k));
    if (u.pathname === "/portal/api/titip-kunci") return new Response(JSON.stringify({ k: env.PUBLIK }), { headers: { "content-type": "application/json", "cache-control": "public, max-age=60" } });
    kunci ||= crypto.subtle.importKey("pkcs8", buka(env.RAHASIA), { name: "Ed25519" }, false, ["sign"]);
    const isi = b64u(new TextEncoder().encode(JSON.stringify({ s: env.SITUS, o: u.origin, t: Date.now(), m: req.method, p: u.pathname + u.search, ip: req.headers.get("cf-connecting-ip") || "" })));
    h.set("x-portal-titip", `${isi}.${b64u(await crypto.subtle.sign("Ed25519", await kunci, new TextEncoder().encode(isi)))}`);
    return (env.KIRIM || fetch)(`https://${env.TUJUAN}${u.pathname}${u.search}`, { method: req.method, headers: h, body: req.method === "GET" || req.method === "HEAD" ? undefined : await req.arrayBuffer(), redirect: "manual", cf: { cacheTtl: 0 } });
  },
};
