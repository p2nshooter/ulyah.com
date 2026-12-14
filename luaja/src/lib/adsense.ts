/**
 * AdSense luaja.com (pemilik, 14 Nov 2026: „Gunakan website luaja.com … untuk pendaftaran adsense“ + „Kode adsense
 * gabungan yg ada“; docs/ADSENSE-BLUEPRINT.md §23). Sumber tunggal: adsense-stack.json di akar repo — dibaca saat build,
 * jadi tidak ada salinan yang bisa berbeda. Setiap akun tumpukan mendapat satu tag meta dan satu baris ads.txt; tepat SATU
 * loader per halaman (akun utama domain). Auto ads saja. Portal, halaman masuk, pembayaran, pelajaran berbayar dan kuis
 * tidak memuat loader.
 */
import STACK from '../../../adsense-stack.json';

export const DOMAIN = 'luaja.com';
const primary = (STACK.primary as Record<string, string>)[DOMAIN];
if (!primary) throw new Error(`adsense-stack.json belum memuat akun utama ${DOMAIN}`);
export const ADSENSE_CLIENT: string = primary;
export const ADSENSE_ACCOUNTS: readonly string[] = [...new Set([ADSENSE_CLIENT, ...(STACK.stack as string[])])];
export const ADS_TXT = `${ADSENSE_ACCOUNTS.map((a) => `google.com, ${a.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0`).join('\n')}\n`;

/** AdMob app verification (owner, 12 Dec 2026): the developer website of the luaja.com Android app serves /app-ads.txt. */
export const APP_ADS_TXT = 'google.com, pub-7796709351716670, DIRECT, f08c47fec0942fa0\n';
export const ADSENSE_METAS = ADSENSE_ACCOUNTS.map((a) => `<meta name="google-adsense-account" content="${a}">`).join('\n');
// Cuplikan kode AdSense: satu per akun, akun utama dulu (pemilik, 27 Nov 2026: „check box nya bergeser ke cuplikan
// adsense … bikinin cuplikanya manual“; adsense-stack.json "loaders": "all").
export const ADSENSE_LOADER = ADSENSE_ACCOUNTS.map((a) => `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${a}" crossorigin="anonymous"></script>`).join('\n');
