/**
 * Build-time tenant configuration — ONE codebase and ONE content database
 * serve four sites:
 *
 *   • ulyah.com          — the global Islamic platform (default tenant, id)
 *   • 1fr.fr             — One Faith France, French only
 *   • tilawa.de          — Tilawa, German only
 *   • dawa.es            — Dawa, Spanish only (detached, frozen; see dawa-site.yml)
 *   • dawa.im            — the Spanish member of the ecosystem, Spanish only
 *   • xad.es             — the English member of the ecosystem, English only
 *
 * The tenant is fixed at BUILD time via NEXT_PUBLIC_TENANT,
 * and the deploy workflow builds/deploys the app twice (ulyah-web and
 * onefaith-web workers). Build-time — not hostname sniffing — so there are
 * no runtime edge cases and each deployment is fully static-optimizable.
 * packages/shared/src/i18n.ts reads the same variable to narrow LOCALES and
 * switch DEFAULT_LOCALE, so routing, dictionaries, and hreflang stay in
 * lock-step with this file.
 */

export type TenantId = "ulyah" | "1fr" | "tilawa" | "dawa" | "dawaim" | "xad";

export interface TenantConfig {
  id: TenantId;
  /** Public origin (canonical URLs, sitemap, OpenGraph). */
  siteUrl: string;
  siteName: string;
  /** Short brand line under the logo; per-locale where it matters. */
  tagline: Record<string, string>;
  /** Square app icon and wide banner (public/ paths). */
  logoIcon: string;
  logoBanner: string | null;
  /** Full brand lockup (emblem + wordmark) for large hero/portal visuals;
   *  null = fall back to logoIcon. */
  logoLockup: string | null;
  /** Wordmark images for header/footer; null = render siteName as text. */
  wordmark: string | null;
  wordmarkGold: string | null;
  acquisitionEmail: string | null;
  features: {
    /** AdSense slots allowed at all. */
    ads: boolean;
    /** Donation CTA promoted into the header + hero. */
    donationForward: boolean;
    /** Public "this site is for sale" acquisition section/page. */
    forSale: boolean;
  };
}

const ULYAH: TenantConfig = {
  id: "ulyah",
  siteUrl: "https://ulyah.com",
  siteName: "ULYAH.COM",
  tagline: {},
  logoIcon: "/icon.png",
  logoBanner: null,
  logoLockup: null,
  wordmark: "/brand/wordmark-ar.png",
  wordmarkGold: "/brand/wordmark-ar-gold.png",
  acquisitionEmail: "hello@axto.io",
  // ulyah.com itself is for sale (owner, 28–29 Oct 2026; docs/ADSENSE-BLUEPRINT.md §17):
  // the home-page band, the header menu and /acquisition, shown or hidden from
  // Admin → Situs dijual (lib/site-sale.ts).
  features: { ads: true, donationForward: false, forSale: false },
};

const ONEFAITH: TenantConfig = {
  id: "1fr",
  siteUrl: "https://1fr.fr",
  siteName: "One Faith France",
  tagline: {
    fr: "Le Portail Islamique en Français",
  },
  logoIcon: "/brand/1fr/icon.png",
  logoBanner: "/brand/1fr/banner.png",
  logoLockup: null,
  wordmark: null,
  wordmarkGold: null,
  acquisitionEmail: "hello@axto.io",
  // Owner (Update Global Seluruh Portal §2): the AdSense loader script must be
  // present on every page of EVERY site — ads are enabled on all tenants.
  features: { ads: true, donationForward: true, forSale: false },
};

const TILAWA: TenantConfig = {
  id: "tilawa",
  siteUrl: "https://tilawa.de",
  siteName: "Tilawa",
  tagline: {
    de: "Das islamische Portal auf Deutsch",
  },
  logoIcon: "/brand/tilawa/icon.png",
  logoBanner: "/brand/tilawa/banner.png",
  logoLockup: null,
  wordmark: null,
  wordmarkGold: null,
  // All acquisition offers go to the OWNER's inbox — since 1 Nov 2026 hello@axto.io
  // ("Seluruh penawaran di seluruh situs ke hello@axto.io atau kasih link whatsapp
  // ke +6285691234561"). The sibling domain's own mailbox is an asset the BUYER
  // receives, not the negotiation channel.
  acquisitionEmail: "hello@axto.io",
  features: { ads: true, donationForward: true, forSale: false },
};

const DAWA: TenantConfig = {
  id: "dawa",
  siteUrl: "https://dawa.es",
  siteName: "Dawa",
  tagline: {
    es: "El Portal Islámico en Español",
  },
  logoIcon: "/brand/dawa/icon.png",
  logoBanner: "/brand/dawa/banner.png",
  logoLockup: null,
  wordmark: null,
  wordmarkGold: null,
  acquisitionEmail: "hello@axto.io",
  features: { ads: true, donationForward: true, forSale: false },
};

// dawa.im — the owner's Spanish member of the ecosystem (owner, 26 Oct 2026:
// "dawa.im adalah translate dari ulyah.com"). A tenant of its own, NOT the old
// `dawa` tenant: dawa.es is no longer the owner's and dawa-site.yml still
// rebuilds it from `dawa`, so nothing here may change what dawa.es serves.
const DAWAIM: TenantConfig = {
  id: "dawaim",
  siteUrl: "https://dawa.im",
  siteName: "Dawa",
  tagline: {
    es: "Conocimiento Islámico para todos",
  },
  logoIcon: "/brand/dawaim/icon.png",
  logoBanner: null,
  logoLockup: "/brand/dawaim/logo.png",
  wordmark: null,
  wordmarkGold: null,
  acquisitionEmail: "hello@axto.io",
  // Auto ads only (no manual units), donation forward; for sale like ulyah.com since 29 Oct 2026
  // (docs/ADSENSE-BLUEPRINT.md §17.3), terms from the ulyah.com admin.
  features: { ads: true, donationForward: true, forSale: false },
};

const XAD: TenantConfig = {
  id: "xad",
  siteUrl: "https://xad.es",
  // XAD = "eXplore Ayah Daily" — the English member of the ecosystem.
  siteName: "XAD",
  tagline: {
    en: "eXplore Ayah Daily — Qur'an, Hadith & Tafsir in English",
  },
  // Brand refresh (owner upload): a purple/gold app-icon emblem, a full
  // "XAD — eXplore Ayah Daily" lockup for hero visuals, and a wide marketing
  // banner — all raster art replacing the earlier SVG placeholders.
  logoIcon: "/brand/xad/icon.png",
  logoBanner: "/brand/xad/banner.webp",
  logoLockup: "/brand/xad/logo.png",
  wordmark: null,
  wordmarkGold: null,
  acquisitionEmail: "hello@axto.io",
  // Core English member of the ecosystem — ads on, donation forward; for sale like ulyah.com
  // since 29 Oct 2026 (docs/ADSENSE-BLUEPRINT.md §17.3), terms from the ulyah.com admin.
  features: { ads: true, donationForward: true, forSale: false },
};

const TENANTS: Record<string, TenantConfig> = { "1fr": ONEFAITH, tilawa: TILAWA, dawa: DAWA, dawaim: DAWAIM, xad: XAD, ulyah: ULYAH };

export const TENANT: TenantConfig = TENANTS[process.env.NEXT_PUBLIC_TENANT ?? "ulyah"] ?? ULYAH;

export function tenantTagline(locale: string, fallback: string): string {
  // Prefer the requested locale, then the tenant's own default language, then
  // the caller's fallback — so a sibling site always shows a native tagline.
  const first = Object.keys(TENANT.tagline)[0];
  return TENANT.tagline[locale] ?? (first ? TENANT.tagline[first] : undefined) ?? fallback;
}
