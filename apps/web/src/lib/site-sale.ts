import { TENANT } from "./tenant";
import { getCached } from "./api";
import { offerWord, type SaleCtx } from "./sale-copy";

/**
 * ulyah.com is for sale (owner, 28–29 Oct 2026; docs/ADSENSE-BLUEPRINT.md §17):
 * US$250,000, negotiable, offers from US$50,000, shown from the very top of the
 * home page and a dedicated header menu, everything set from Admin → Situs dijual
 * (stored in R2 by the API, GET /sale?site=). Since 29 Oct (§17.3) 1fr.fr, tilawa.de,
 * dawa.im and xad.es are sold the same way, at the same price, each in its own
 * language, all managed from the ulyah.com admin.
 *
 * dawa.es is no longer the owner's: it keeps its old acquisition page untouched.
 */

export interface SaleTerms {
  visible: boolean;
  /** No price shown anywhere — "make an offer" to the owner's WhatsApp (owner, 22 Nov 2026). */
  offerOnly: boolean;
  priceUsd: number;
  minOfferUsd: number;
  negotiable: boolean;
  whatsapp: string;
  email: string;
  /** Empty = the Masjidil Haram channel of the /live hub. */
  makkahLiveUrl: string;
}

export const SALE_DEFAULTS: SaleTerms = {
  visible: true,
  // Owner, 22 Nov 2026: "ubah harga jual … menjadi ajukan penawaran ke +6285691234561" — every site on sale.
  offerOnly: true,
  priceUsd: 250_000,
  minOfferUsd: 50_000,
  negotiable: true,
  whatsapp: "+6285691234561",
  // Every offer on every site goes to the AXTO inbox (owner, 1 Nov 2026 — REQUESTS 139 in guardian-ai).
  email: "hello@axto.io",
  makkahLiveUrl: "",
};

/** The five sites on sale (worker-api lib/sites.ts). */
export const SALE_SITE_IDS = ["ulyah", "1fr", "tilawa", "dawaim", "xad"] as const;
// Owner, 7 Dec 2026: „website Muslim … hapus promosi jualnya yg ada di header homepage, ga jadi d jual“ — no site is
// for sale any more: no sale band, no sale menu, no acquisition page (tenant.ts forSale: false).
export const IS_SALE_SITE = false && (SALE_SITE_IDS as readonly string[]).includes(TENANT.id);

/** A body of unknown shape → the terms, every field checked (scripts/check-api-shape-guards.ts). */
export function toSaleTerms(raw: unknown): SaleTerms {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : d);
  const str = (v: unknown, d: string) => (typeof v === "string" ? v : d);
  return {
    visible: typeof r.visible === "boolean" ? r.visible : SALE_DEFAULTS.visible,
    offerOnly: typeof r.offerOnly === "boolean" ? r.offerOnly : SALE_DEFAULTS.offerOnly,
    priceUsd: num(r.priceUsd, SALE_DEFAULTS.priceUsd),
    minOfferUsd: num(r.minOfferUsd, SALE_DEFAULTS.minOfferUsd),
    negotiable: typeof r.negotiable === "boolean" ? r.negotiable : SALE_DEFAULTS.negotiable,
    whatsapp: str(r.whatsapp, SALE_DEFAULTS.whatsapp),
    email: offerEmail(str(r.email, SALE_DEFAULTS.email)),
    makkahLiveUrl: str(r.makkahLiveUrl, SALE_DEFAULTS.makkahLiveUrl),
  };
}

/**
 * The current terms for a server-rendered page: cached for everyone (no credentials) and
 * refreshed every five minutes, so a change in the admin reaches the page without a deploy.
 * If the API cannot be reached the page still renders, with the published defaults.
 */
export async function saleTerms(): Promise<SaleTerms> {
  if (!IS_SALE_SITE) return { ...SALE_DEFAULTS, visible: false };
  try {
    return toSaleTerms(await getCached<unknown>(`/sale?site=${TENANT.id}`, 300));
  } catch {
    return SALE_DEFAULTS;
  }
}

/** What the sale words need to know about this site and its terms (lib/sale-copy.ts). */
export function saleContext(terms: SaleTerms, locale: string, stats: { kitabTotal: number; kitabCats: number; iqroLevels: number } = { kitabTotal: 0, kitabCats: 0, iqroLevels: 0 }): SaleCtx {
  return {
    name: TENANT.siteName,
    domain: TENANT.siteUrl.replace(/^https?:\/\//, ""),
    price: terms.offerOnly ? offerWord(locale) : usd(terms.priceUsd, locale),
    min: terms.offerOnly ? "" : usd(terms.minOfferUsd, locale),
    negotiable: terms.negotiable,
    offerOnly: terms.offerOnly,
    wa: waDisplay(terms.whatsapp),
    ...stats,
  };
}

/** The read-only demo login of a site's admin portal, for prospective buyers (docs/ADSENSE-BLUEPRINT.md §18). */
export interface SaleDemo { url: string; email: string; password: string }

export function toSaleDemo(raw: unknown): SaleDemo | null {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  if (r.enabled !== true || typeof r.url !== "string" || typeof r.email !== "string" || typeof r.password !== "string") return null;
  return { url: r.url, email: r.email, password: r.password };
}

/** The demo login for this site, refreshed every five minutes; none when switched off or unreachable. */
export async function saleDemo(): Promise<SaleDemo | null> {
  if (!IS_SALE_SITE) return null;
  try {
    return toSaleDemo(await getCached<unknown>(`/sale/demo?site=${TENANT.id}`, 300));
  } catch {
    return null;
  }
}

/** Another site on sale, for the "also for sale" list of every sale page. */
export interface SaleSiteSummary { site: string; domain: string; name: string; offerOnly: boolean; priceUsd: number; minOfferUsd: number; negotiable: boolean }

export function toSaleNetwork(raw: unknown): SaleSiteSummary[] {
  const list = raw && typeof raw === "object" && Array.isArray((raw as { sites?: unknown }).sites) ? ((raw as { sites: unknown[] }).sites) : [];
  return list.filter((x): x is SaleSiteSummary => {
    const r = x as Partial<SaleSiteSummary> | null;
    return !!r && typeof r.site === "string" && typeof r.domain === "string" && typeof r.name === "string";
  }).map((x) => {
    const offerOnly = x.offerOnly !== false || typeof x.priceUsd !== "number";
    return { ...x, offerOnly, priceUsd: offerOnly ? 0 : x.priceUsd, minOfferUsd: offerOnly ? 0 : Number(x.minOfferUsd) || 0, negotiable: x.negotiable !== false };
  });
}

/** Every site on sale (visible ones), refreshed every five minutes; empty when unreachable. */
export async function saleNetwork(): Promise<SaleSiteSummary[]> {
  if (!IS_SALE_SITE) return [];
  try {
    return toSaleNetwork(await getCached<unknown>("/sale/network", 300));
  } catch {
    return [];
  }
}

/**
 * A dollar amount the way each language writes it: "US$250.000" (id), "US$250,000" (en),
 * "250 000 $ US" (fr), "250.000 US$" (de, es).
 */
export function usd(n: number, locale = "id"): string {
  const v = Math.round(n);
  if (locale === "fr") return `${v.toLocaleString("fr-FR")} $ US`;
  if (locale === "de") return `${v.toLocaleString("de-DE")} US$`;
  if (locale === "es") return `${v.toLocaleString("es-ES", { useGrouping: true })} US$`;
  return `US$${v.toLocaleString(locale === "id" ? "id-ID" : "en-US")}`;
}

/** "US$250K" / "US$1,2M" — the short form for the header pill. */
export function usdShort(n: number): string {
  if (n >= 1_000_000) return `US$${(n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })}M`;
  if (n >= 1_000) return `US$${Math.round(n / 1_000)}K`;
  return `US$${n}`;
}

/** The address offers go to: the old ulyah.com inbox saved before 1 Nov 2026 reads as hello@axto.io. */
export const LEGACY_OFFER_EMAILS = ["salam@ulyah.com"];
export function offerEmail(v: string): string {
  return LEGACY_OFFER_EMAILS.includes(v.trim().toLowerCase()) ? SALE_DEFAULTS.email : v;
}

/** A wa.me link with a prefilled first message. */
export function waLink(phone: string, text: string): string {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

/** "+6285691234561" → "+62 856-9123-4561", the way people write an Indonesian mobile number. */
export function waDisplay(n: string): string {
  const d = n.replace(/[^\d+]/g, "");
  const m = /^\+62(8\d{2})(\d{4})(\d{3,5})$/.exec(d);
  return m ? `+62 ${m[1]}-${m[2]}-${m[3]}` : n;
}
