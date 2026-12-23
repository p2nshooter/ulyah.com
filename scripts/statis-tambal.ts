#!/usr/bin/env node
/**
 * Patches the static copy of a site before it is deployed (owner, 23 Dec 2026: one AdSense code, hreflang, „Hapus selain
 * kode AdSense itu“). It works on the files already in the copy, so it does not depend on the origin Worker answering:
 *
 *  · every `pub-<16 digits>` in the copy becomes the domain's account in adsense-stack.json "primary" (same length, so the
 *    length-prefixed page data still hydrates), and ads.txt holds that one line;
 *  · every indexable page gets <link rel="alternate" hreflang> tags in <head>, built with the same helpers the middleware
 *    uses for its Link header (static assets cannot send that header).
 *
 * Env: SITUS (domain), KELUAR (folder of the copy). Run with: npx tsx scripts/statis-tambal.ts
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { LOCALE_SITE, isValidLocale, localeCanonicalUrl } from '../packages/shared/src/i18n';
import { canonicalRoute, localizedRoute, routeLocales } from '../packages/shared/src/routes';

const SITUS = process.env.SITUS ?? '';
const KELUAR = process.env.KELUAR ?? '';
const AKUN: string | undefined = JSON.parse(readFileSync(new URL('../adsense-stack.json', import.meta.url), 'utf8')).primary?.[SITUS];
if (!SITUS || !KELUAR || !/^ca-pub-\d{16}$/.test(AKUN ?? '')) { console.error('SITUS, KELUAR and a primary account are required'); process.exit(2); }
const PUB = AKUN!.slice(3); // pub-XXXXXXXXXXXXXXXX

const LOCALE = Object.entries(LOCALE_SITE).find(([, url]) => url === `https://${SITUS}`)?.[0] ?? 'id';
const CODES = ['id', ...Object.keys(LOCALE_SITE)];

/** The hreflang block for the page served at `path`, or '' when the page is not one of the announced languages. */
function hreflang(path: string): string {
  const first = path.split('/')[1] ?? '';
  if (LOCALE === 'id' && first !== 'id' && isValidLocale(first)) return ''; // ulyah.com/ar/… has no twin to announce
  const route = LOCALE === 'id' ? path : (canonicalRoute(path, LOCALE) ?? path);
  const clean = route === '/' ? '' : route.replace(/\/+$/, '');
  const only = routeLocales(clean);
  const codes = CODES.filter((c) => !only || only.includes(c));
  const url = (c: string) => localeCanonicalUrl(c, localizedRoute(clean, c));
  // hreflang counts only when the page names itself
  const self = `https://${SITUS}${path === '/' ? '' : path}`;
  if (!codes.includes(LOCALE) || url(LOCALE) !== self) return '';
  const xDefault = only ? url(codes[0]!) : localeCanonicalUrl('id', clean);
  const tag = (lang: string, href: string) => `<link rel="alternate" hreflang="${lang}" href="${encodeURI(href).replace(/&/g, '&amp;')}" data-statis=""/>`;
  return codes.map((c) => tag(c, url(c))).join('') + tag('x-default', xDefault);
}

const LAMA = /<link rel="alternate" hreflang="[^"]*" href="[^"]*" data-statis=""\/>/g;
let berkas = 0, diganti = 0, bertag = 0;
function jalan(dir: string): void {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const f = join(dir, e.name);
    if (e.isDirectory()) { jalan(f); continue; }
    if (e.name === '.cermin.json' || !/\.(html|js|json|txt|xml|webmanifest)$/i.test(e.name)) continue;
    const asli = readFileSync(f, 'utf8');
    let teks = asli.replace(/pub-\d{16}/g, PUB);
    if (teks !== asli) diganti += 1;
    const rel = relative(KELUAR, f).split(sep).join('/');
    if (rel.endsWith('.html') && rel !== '404.html') {
      teks = teks.replace(LAMA, '');
      const kepala = teks.indexOf('</head>');
      if (kepala > 0 && !/<meta name="robots" content="[^"]*noindex/i.test(teks.slice(0, kepala))) {
        const tag = hreflang(rel === 'index.html' ? '/' : `/${rel.slice(0, -5)}`);
        if (tag) { teks = teks.slice(0, kepala) + tag + teks.slice(kepala); bertag += 1; }
      }
    }
    if (teks !== asli) { writeFileSync(f, teks); berkas += 1; }
  }
}
jalan(KELUAR);
writeFileSync(join(KELUAR, 'ads.txt'), `google.com, ${PUB}, DIRECT, f08c47fec0942fa0\n`);
console.log(JSON.stringify({ situs: SITUS, akun: AKUN, berkasDiubah: berkas, kodeDiganti: diganti, halamanHreflang: bertag }));
