/**
 * The nine th NFT contracts on Base (1th–9th.my.id) are immutable: their tokenURI is https://<site>/nft/<n>, their
 * contractURI https://<site>/kontrak.json, and token images point at https://<site>/gambar/<n>.svg and /karya/…
 * The th websites became article sites (owner, 22 Dec 2026) and every painted work moved to axto.io (Pavilion of Nine
 * Worlds, migration done 23 Dec 2026). This small Worker sits in front of each th article site and answers ONLY those
 * token addresses, exactly as th's own Worker did after the move (p2nshooter/th app/src/index.mjs alamatBaru):
 *   painted numbers (pindah.json) → 301 to the work's files at axto.io;
 *   other valid numbers → their generated metadata / placeholder picture (inti.mjs, pure functions, no storage);
 *   /kontrak.json → the collection metadata. Everything else is the article site's static files.
 * inti.mjs, dunia.json, pindah.json and alamat.json are copies from p2nshooter/th (keep them in step).
 */
import PINDAH from './pindah.json' with { type: 'json' };
import ALAMAT from './alamat.json' with { type: 'json' };
import { gambarTunggu, metadata, metadataKontrak, sah, situsDari } from './inti.mjs';

const TUJUAN = PINDAH.tujuan;
const kontrakSitus = (s) => (ALAMAT.aktif ? ALAMAT.situs?.[s.domain] ?? null : null);
const pindah = (u) => new Response(null, { status: 301, headers: { location: u, 'cache-control': 'public, max-age=86400' } });
const json = (o, max = 3600) => new Response(JSON.stringify(o), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': `public, max-age=${max}`, 'access-control-allow-origin': '*' } });
const svg = (s) => new Response(s, { headers: { 'content-type': 'image/svg+xml', 'cache-control': 'public, max-age=3600', 'access-control-allow-origin': '*' } });

/** The answer for a token address, or null when the path is not one (the article site serves it). */
export async function jawabToken(host, pathname, assets) {
  const s = situsDari(host);
  if (!s) return null;
  const p = PINDAH.situs[s.domain] ?? { slug: '', nomor: [] };
  const ada = (n) => p.nomor.includes(n);
  const awal = `${TUJUAN}/paviliun/${p.slug}/`;
  let m;
  if ((m = pathname.match(/^\/nft\/(\d{1,10})\/lihat$/))) return pindah(ada(Number(m[1])) ? `${awal}${Number(m[1])}/` : awal);
  if ((m = pathname.match(/^\/nft\/(\d{1,10})$/))) {
    const n = Number(m[1]);
    if (ada(n)) return pindah(`${TUJUAN}/media/dunia/${p.slug}/${n}.json`);
    return sah(n) ? json(metadata(s, n, { kontrak: kontrakSitus(s) })) : null;
  }
  if ((m = pathname.match(/^\/gambar\/(\d{1,10})\.svg$/))) {
    const n = Number(m[1]);
    if (ada(n)) return pindah(`${TUJUAN}/media/dunia/${p.slug}/${n}.webp`);
    return sah(n) ? svg(gambarTunggu(s)) : null;
  }
  if ((m = pathname.match(/^\/karya\/([a-z0-9.]+)\/(\d{1,10})(-k)?\.webp$/)) && m[1] === s.domain && ada(Number(m[2]))) return pindah(`${TUJUAN}/media/dunia/${p.slug}/${Number(m[2])}${m[3] ?? ''}.webp`);
  if (pathname === '/kontrak.json') return json(metadataKontrak(s), 86400);
  // the collection picture named in kontrak.json: the article site's own emblem
  if (pathname === '/lambang.svg' && assets) return assets.fetch(new Request(`https://${s.domain}/favicon.svg`));
  return null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const r = await jawabToken(url.hostname.replace(/^www\./, ''), url.pathname, env.ASSETS);
    return r ?? env.ASSETS.fetch(request);
  },
};
