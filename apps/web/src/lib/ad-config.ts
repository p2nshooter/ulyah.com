/**
 * The AdSense account, and the unit every placement renders.
 *
 * THERE IS NO AD CONFIGURATION ANY MORE. Owner: "langsung online aja AdSense
 * dan apus settingan AdSense di dawa.es dan ekosistem ulyah.com, pokoknya
 * ketika ads di pasang langsung online." So an ad slot in the code IS a live
 * ad: nothing is fetched, nothing is toggled, and no switch in an admin panel
 * stands between a placement and the page.
 *
 * What that replaces was a central row in D1, mirrored to KV, read by every
 * site on every page load through a CORS request, gated on three booleans per
 * site. Every one of those was a way for the ads to be silently off — and each
 * one actually happened: a wildcard CORS header made the response unreadable,
 * so every site read "switched off" for weeks; before that, an empty unit-id
 * box meant enabled, approved, all green, and nothing rendered. The whole
 * apparatus existed to answer a question the code can answer by itself.
 *
 * Practical consequence of going straight live, said plainly: an AdSense unit
 * only fills on a domain Google has accepted. On a site still awaiting review
 * the markup is there and simply does not fill — AdSlot watches for that and
 * collapses the space, so the page looks exactly as it would with no ad. It is
 * not an error, and nothing needs switching on when approval arrives.
 *
 * The two constants below that differ per site are BUILD-TIME facts (TENANT is
 * fixed when the site is built), not settings: nothing is fetched and nothing
 * can be silently off.
 */
import { TENANT } from "./tenant";

/**
 * The publisher account each site belongs to.
 *
 * dawa.es stays on the ecosystem's original account, which Google has
 * approved. The others were each moved to another account and are verified
 * afresh: xad.es on 2026-09-29 ("ubah semua verifikasi adsense nya dengan kode
 * ini"), ulyah.com and 1fr.fr from the owner's AdSense file of 2026-10-03
 * (1fr.fr briefly moved to the xaa.es account on 2026-10-04 and was put back
 * the same day: "1fr.fr kembaliin ke semula"), and tilawa.de on 2026-10-04
 * onto the same account as xaa.es ("sama dengan xaa.es karena 1 akun").
 * On 2026-10-04 the owner consolidated every site onto ONE account ("sy mau
 * focus jadi 1 akun saja"): ulyah.com, 1fr.fr, tilawa.de and xad.es now all
 * declare ca-pub-5693981744147503. dawa.es is not the owner's any more and is
 * left exactly as it was. On 2026-10-11 the owner moved xad.es to its own
 * account ("xad.es kode adsense nya ganti dengan ini, buatin jg ads.txt dan
 * tag metanya"): ca-pub-5517446616694631. docs/ADSENSE-CODES.md lists every
 * domain.
 */
const ORIGINAL_ACCOUNT = "ca-pub-6371903555702163";
const AD_CLIENT_BY_TENANT: Record<string, string> = {
  // 22 Nov 2026 (owner): only three accounts remain everywhere — "sisakan 3 adsense saja" (adsense-stack.json).
  // 7 Nov 2026 (owner): every owner site stacks the accounts in STACK below (16 on 7 Nov, 17 since 8 Nov 2026). The account here is the PRIMARY one —
  // the only loader on the page. xad.es keeps its existing account as primary ("kode adsense yg sudah ada biarkan
  // saja, jgn di hapus, tambahin dengan kode adsense baru"); the others follow the new list (adsense-stack.json).
  // 31 Oct 2026 (owner): each of the four sites to its own account. ulyah.com
  // "google.com, pub-5092800160376210, DIRECT, f08c47fec0942fa0"; dawa.im
  // "pub-9354298681597606"; "1fr.fr jd ini … pub-4548005919629272"; "Tilawa.de …
  // pub-5944786950535069". Before, all four were on ca-pub-8991272269211824
  // (26 Oct, with axto.io and xaa.es).
  ulyah: "ca-pub-6560360898389273",
  "1fr": "ca-pub-5928074389292014",
  tilawa: "ca-pub-6560360898389273",
  dawa: ORIGINAL_ACCOUNT,
  // dawa.im, the owner's Spanish member: Auto ads only — SHOWS_AD_UNITS below
  // stays false for it.
  dawaim: "ca-pub-6560360898389273",
  xad: "ca-pub-6560360898389273",
};

/**
 * The publisher account of THIS build. The loader script and the
 * google-adsense-account meta tag in the layout, the units, and /ads.txt all
 * read this one constant, so they can never name different accounts.
 */
export const AD_CLIENT_ID = AD_CLIENT_BY_TENANT[TENANT.id] ?? ORIGINAL_ACCOUNT;

/**
 * The stacked accounts (owner, 7 Nov 2026 — sixteen; 8 Nov 2026 — a 17th, pub-8212039662308316: "kode2 adsense ini di tumpuk aja di dusun yg rapih agar tidak saling
 * bentrok dan tidak melanggar kebijakan adsense, maksudnya 1 website memakai beberapa kode adsense dari akun yg
 * berbeda"). Same list, same order as adsense-stack.json at the root of the repository; scripts/check-ads.ts fails when
 * the two differ.
 */
export const STACK = [
  "ca-pub-6560360898389273",
  "ca-pub-4906992051458194",
  "ca-pub-5928074389292014",
  "ca-pub-6701063918838796",
  "ca-pub-5092800160376210",
] as const;

/**
 * Every account THIS build authorises: the primary first, then the stack. Each gets its own google-adsense-account meta
 * tag (layout) and its own /ads.txt line, so each account can verify the site. There is still exactly one loader — the
 * primary's — because Google ignores a second AdSense head tag on the same page ("Only one AdSense head tag supported
 * per page"). dawa.es is not the owner's: it keeps its one original account.
 */
export const AD_ACCOUNTS: readonly string[] =
  TENANT.id === "dawa" ? [AD_CLIENT_ID] : [...new Set([AD_CLIENT_ID, ...STACK])];

/**
 * The AdSense code snippets in <head>. Owner, 27 Nov 2026: "check box nya bergeser ke cuplikan adsense … bikinin
 * cuplikanya manual" — one snippet per authorised account (adsense-stack.json "loaders": "all"), the primary first, so
 * every account can verify the site by the code-snippet method as well. Auto ads run on the first one. dawa.es keeps its
 * one original account.
 */
export const AD_LOADERS: readonly string[] = AD_ACCOUNTS;

/**
 * Whether this build renders manual ad units at all: dawa.es, and nothing
 * else.
 *
 * Owner, 4 Oct 2026: "Hapus aja dan bersihkan slot AdSense nya di website
 * manapun karena sy bikin otomatis (ingat kecuali dawa.es), cukup cuplikan
 * AdSense, ads.txt & tag meta" — and on 12 Oct, for dawa.es: "Adslot manual
 * jika itu milik adsense biarkan, dan biarkan otomatis". So every owner site
 * carries the loader, the meta tag and ads.txt, and Auto ads (switched on in
 * the AdSense dashboard) place its ads; dawa.es keeps the two units of its
 * original account below, plus Auto ads.
 *
 * Both conditions, not one: AD_CLIENT_ID falls back to the original account
 * for an unknown tenant, and that fallback must never switch units on.
 * scripts/check-ads.ts evaluates this per tenant and fails CI otherwise.
 */
export const SHOWS_AD_UNITS = TENANT.id === "dawa" && AD_CLIENT_ID === ORIGINAL_ACCOUNT;

/**
 * The account's two display units, and which positions each one serves.
 *
 * Owner: "design ulang posisi nya, dasar nya dr data ad slot dari dawa.es dan
 * yg baru ini xad.es." An ad unit belongs to the publisher ACCOUNT, not to a
 * domain — both run on every site the account has had approved, and neither
 * fills on a site that has not. So the two units are not "dawa's" and "xad's";
 * they are two KINDS of position, and splitting the page between them is what
 * makes AdSense's own per-unit report say which kind earns:
 *
 *   banner  4702981509  "Horizontal" (created for dawa.es)
 *                       the lead unit at the first pause, and the closing one —
 *                       wide, short, across the page.
 *   flex    1209764526  "bebas" (created for xad.es), format auto
 *                       the units inside the reading column and the margin
 *                       rail, where Google is given room to pick the shape.
 *
 * A data-ad-slot is public by nature: it ships in the HTML of every page that
 * carries the unit, exactly like the publisher id beside it.
 */
export const AD_UNITS = {
  banner: "4702981509",
  flex: "1209764526",
} as const;

export type AdUnitKind = keyof typeof AD_UNITS;

/** Which unit a placement uses. Positions, not pages, decide it. */
export function unitForPlacement(placement: string): AdUnitKind {
  return placement === "list" || placement === "footer" ? "banner" : "flex";
}
