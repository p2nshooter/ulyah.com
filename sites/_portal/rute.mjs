// The domains the portal Worker gets a route in: every site under sites/ whose zone is active in this Cloudflare account.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SITES = join(dirname(fileURLToPath(import.meta.url)), ".."), { CLOUDFLARE_EMAIL, CLOUDFLARE_API_KEY, CLOUDFLARE_ACCOUNT_ID } = process.env, aktif = new Set();
for (let h = 1; h < 20; h += 1) {
  const r = await (await fetch(`https://api.cloudflare.com/client/v4/zones?per_page=50&page=${h}&status=active&account.id=${CLOUDFLARE_ACCOUNT_ID}`, { headers: { "X-Auth-Email": CLOUDFLARE_EMAIL, "X-Auth-Key": CLOUDFLARE_API_KEY } })).json();
  if (!r.success) throw new Error("zones are not readable");
  for (const z of r.result) aktif.add(z.name);
  if (r.result.length < 50) break;
}
const semua = readdirSync(SITES).filter((d) => !d.startsWith("_") && existsSync(join(SITES, d, "site.json"))).filter((d) => !JSON.parse(readFileSync(join(SITES, d, "site.json"), "utf8")).hold), l = semua.filter((d) => aktif.has(d));
if (!l.length) throw new Error("no site has a zone here");
for (const d of semua) if (!aktif.has(d)) console.error(`::notice::${d} has no zone in this account`);
console.log(JSON.stringify(l));
