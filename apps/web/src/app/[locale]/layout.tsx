import type { Metadata, Viewport } from "next";
import { SERVED_LOCALES, getLocale, isValidLocale, DEFAULT_LOCALE, LOCALE_SITE } from "@ulyah/shared/i18n";
import { getDictionary } from "@/dictionaries";
import { AD_ACCOUNTS, AD_LOADERS } from "@/lib/ad-config";
import { TENANT, tenantTagline } from "@/lib/tenant";
import { jsonLdHtml } from "@/lib/structured-data";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { GlobalPlayerBar } from "@/components/GlobalPlayerBar";
import { GlobalRadioPlayer } from "@/components/GlobalRadioPlayer";
import { AdhanReminder } from "@/components/AdhanReminder";
import { GlobalReadAll } from "@/components/GlobalReadAll";
import { AdSlot } from "@/components/AdSlot";
import { PageAds } from "@/components/PageAds";
import { EcoOrnaments } from "@/components/EcosystemDecor";
import { FloatingAiChat } from "@/components/FloatingAiChat";
import { SwRegister } from "@/components/SwRegister";
import { TrafficBeacon } from "@/components/TrafficBeacon";
import { AnalyticsBeacon } from "@/components/AnalyticsBeacon";
import { PresenceBeacon } from "@/components/PresenceBeacon";
// Modular CSS architecture (src/styles/README.md): tokens+base → shared
// animations → components → per-site themes (last, so tenant tokens win).
import "../globals.css";
import "@/styles/core/animations.css";
import "@/styles/core/ui.css";
import "@/styles/components/mushaf.css";
import "@/styles/components/leaf.css";
import "@/styles/components/reading.css";
import "@/styles/components/kitab-cover.css";
import "@/styles/components/kids.css";
import "@/styles/components/sanad.css";
import "@/styles/components/ornaments.css";
import "@/styles/components/worldcup.css";
import "@/styles/themes/ulyah.css";
import "@/styles/themes/france.css";
import "@/styles/themes/germany.css";
import "@/styles/themes/spain.css";
import "@/styles/themes/xad.css";
import "@/styles/themes/dawaim.css";
import { routePath } from "@/lib/paths";

// The ecosystem hreflang cluster (owner: Update Global Seluruh Portal §3) is no
// longer declared here.
//
// It used to be this constant — five HOME pages — applied to every page in the
// layout. So /kisah/kisah-nabi-yusuf-01-mimpi told Google "my French version is
// 1fr.fr", the front page, which of course does not point back. hreflang that
// is not reciprocal is discarded, so the graph counted for nothing except on
// the five home pages themselves.
//
// It is now emitted per page as an HTTP Link header from the middleware (see
// withHreflang there), which is Google's documented equivalent of the <link>
// tag and the only way to make it page-specific without forcing every page
// into dynamic rendering. The sitemap declares the same graph for the section
// routes, built from the same helper, so the two always agree.

export function generateStaticParams() {
  // The site's own language, and only that: the middleware never routes a
  // request for any other locale into this tree (a language with its own domain
  // is redirected there, everything else back to the bare path), so generating
  // them produced pages nothing could ever reach.
  return SERVED_LOCALES.map((l) => ({ locale: l.code }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  // Every non-default tenant (1fr, tilawa, …) must brand with its OWN siteName,
  // not the shared dictionary's (which still resolves to "ulyah" and leaked a
  // stray "ulyah — …" into the tilawa.de browser tab — owner screenshot).
  const siteName = TENANT.id !== "ulyah" ? TENANT.siteName : dict.common.siteName;
  const tagline = TENANT.id !== "ulyah" ? tenantTagline(locale, dict.common.tagline) : dict.common.tagline;
  return {
    // A tenant-scoped title template so EVERY child page's tab title carries
    // the right brand (never a stray "ULYAH.COM" on a sibling). Child pages
    // that return a plain-string title get "<their title> — <brand>"; the home
    // page uses `default`.
    title: {
      default: `${siteName} — ${tagline}`,
      template: `%s — ${TENANT.siteName}`,
    },
    description: dict.hero.description,
    metadataBase: new URL(TENANT.siteUrl),
    alternates: {
      // Self-referencing canonical on EVERY page ("./" resolves against the
      // current route) — the old `/${locale}` made every child page
      // canonicalize to the locale home, which is exactly the "Alternate
      // page with canonical" / "Duplicate without user-selected canonical"
      // mess Google Search Console reported. The DEFAULT locale is served at
      // BARE URLs (no /id — middleware rewrite) and its prefixed twins 301
      // there, so it emits no canonical at all: only one URL ever serves the
      // content.
      ...(locale === DEFAULT_LOCALE ? {} : { canonical: "./" }),
    },
    manifest: `/manifest.webmanifest?locale=${locale}`,
    icons:
      TENANT.id === "ulyah"
        ? {
            icon: [
              { url: "/favicon.ico" },
              { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
              { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
            ],
            apple: "/apple-touch-icon.png",
          }
        : TENANT.id === "dawa"
          ? {
              // Owner-provided round emblem as the browser-tab favicon, the
              // square artwork for home-screen/apple icons. The ?v= query busts
              // the browser's own favicon cache AND the service-worker png cache
              // (both key on the full URL) so a device that once fetched a
              // placeholder favicon re-fetches the real artwork — the reason the
              // owner kept seeing the old icon after it was already replaced.
              icon: [
                { url: "/brand/dawa/favicon.png?v=2", sizes: "64x64", type: "image/png" },
                { url: "/brand/dawa/favicon-256.png?v=2", sizes: "256x256", type: "image/png" },
              ],
              apple: "/brand/dawa/icon-180.png?v=2",
            }
          : TENANT.id === "dawaim"
            ? {
                // dawa.im (Spanish member) — the owner's square crimson/gold
                // emblem for the tab and the home screen.
                icon: [
                  { url: "/brand/dawaim/favicon.png", sizes: "64x64", type: "image/png" },
                  { url: "/brand/dawaim/favicon-256.png", sizes: "256x256", type: "image/png" },
                  { url: "/brand/dawaim/icon-192.png", sizes: "192x192", type: "image/png" },
                ],
                apple: "/brand/dawaim/icon-180.png",
              }
          : TENANT.id === "xad"
            ? {
                // xad.es (English member) — its own purple/gold emblem as the
                // browser-tab favicon + home-screen icon, so it reads as its own
                // product, not a clone of ulyah.com.
                icon: [
                  { url: "/brand/xad/favicon.png", sizes: "64x64", type: "image/png" },
                  { url: "/brand/xad/icon-192.png", sizes: "192x192", type: "image/png" },
                  { url: "/brand/xad/icon.png", sizes: "512x512", type: "image/png" },
                ],
                apple: "/brand/xad/apple-touch.png",
              }
            : { icon: [{ url: TENANT.logoIcon, type: "image/png" }], apple: TENANT.logoIcon },
    openGraph: {
      title: `${siteName} — ${tagline}`,
      description: dict.hero.description,
      url: `${TENANT.siteUrl}/${locale}`,
      siteName: TENANT.siteName,
      images: [{ url: "/icon-512.png", width: 512, height: 512 }],
      locale,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${siteName} — ${tagline}`,
      description: dict.hero.description,
      images: ["/icon-512.png"],
    },
    // One language per DOMAIN. en/fr/de/es each live on their own ecosystem
    // site, so those urls do not belong on this host at all — the middleware
    // 301s ulyah.com/en/… to xad.es/…. This is the belt to that pair of braces:
    // if one ever slips through, it must not be indexed as a duplicate of the
    // site that owns it.
    //
    // It used to be written as a conditional spread ABOVE this key, which meant
    // this literal silently overwrote it and the noindex never applied at all —
    // ulyah.com/en/quran was fully indexable, competing with xad.es/quran.
    // A later key wins; the guard has to BE the value.
    //
    // Every OTHER language (ar/ru/zh/ja + the India/Turkey/Persia set) has no
    // domain of its own: ulyah.com/<code> IS its canonical home, it is what the
    // sitemap lists, and it must stay indexable. A language the owner has not
    // switched on never renders in the first place — the middleware sends it
    // home — so nothing half-finished can reach a crawler either way.
    robots:
      TENANT.id === "ulyah" && locale !== DEFAULT_LOCALE && LOCALE_SITE[locale]
        ? { index: false, follow: true }
        : {
            index: true,
            follow: true,
            googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
          },
    keywords: [
      "Al-Quran", "Quran audio", "murottal", "tafsir", "hadits", "kisah nabi",
      "Islamic audiobook", "listen to Quran", "Quran online", "kajian Islam",
    ],
  };
}

export const viewport: Viewport = {
  // The browser/PWA chrome colour must match EACH site (owner: "warna aplikasi
  // harus seimbang dengan website"), not a baked-in emerald: 1fr navy, tilawa
  // charcoal, dawa terracotta, ulyah emerald.
  themeColor:
    TENANT.id === "1fr"
      ? "#17294a"
      : TENANT.id === "tilawa"
        ? "#14181d"
        : TENANT.id === "dawa"
          ? "#8a3b12"
          : TENANT.id === "dawaim"
            ? "#8e1b16"
          : TENANT.id === "xad"
            ? "#281a4d"
            : "#0B3D2E",
  width: "device-width",
  initialScale: 1,
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const localeDef = getLocale(locale);
  const dict = getDictionary(locale);

  return (
    <html lang={locale} dir={localeDef.dir} data-tenant={TENANT.id} data-culture={locale} suppressHydrationWarning>
      <head>
        {/* Apply the theme class before paint — avoids a flash of the wrong
            theme and ensures Tailwind's `dark:` variant is correct from the
            very first frame (ThemeProvider's effect runs one tick later). */}
        <script
          dangerouslySetInnerHTML={{
            // Each sibling has a SIGNATURE default theme so it reads as its own
            // product on first paint: 1fr.fr opens light (ivory editorial),
            // tilawa.de opens dark (graphite technical), dawa.es opens light
            // (sunny Mediterranean), ulyah follows the OS. A saved preference
            // always wins.
            __html: `(function(){try{var el=document.documentElement;var tn=el.getAttribute("data-tenant");var def=tn==="1fr"?"light":tn==="tilawa"?"dark":tn==="dawa"||tn==="dawaim"?"light":(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");var t=localStorage.getItem("ulyah_theme")||def;el.setAttribute("data-theme",t);el.classList.toggle("dark",t==="dark");}catch(e){}})();`,
          }}
        />
        {/* Per-tenant typography — each sibling site has its OWN type system so
            it reads as a different product: ulyah = Cinzel (classical/ornate),
            1fr.fr = Cormorant Garamond (elegant French editorial serif),
            tilawa.de = Space Grotesk (modern German geometric sans). Arabic
            (Scheherazade/Amiri) and the UI sans are shared. */}
        {/* Sitemap planted in the landing page itself, so the whole site is
            discoverable from just the root domain (owner: "sitemap-nya tanem di
            landing page, biar cukup https://tilawa.de & https://1fr.fr"). Both
            the XML and the robust plain-text list point at THIS tenant's URL. */}
        <link rel="sitemap" type="application/xml" title="Sitemap" href="/sitemap.xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href={
            TENANT.id === "1fr"
              ? "https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=Scheherazade+New:wght@400;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;0,800;1,500&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Jost:wght@300;400;500;600&display=swap"
              : TENANT.id === "tilawa"
                ? "https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=Scheherazade+New:wght@400;600;700&family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@300;400;500;600&display=swap"
                : TENANT.id === "dawa" || TENANT.id === "dawaim"
                  ? "https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=Scheherazade+New:wght@400;600;700&family=Marcellus&family=Nunito:wght@300;400;600;700;800&display=swap"
                  : "https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=Scheherazade+New:wght@400;600;700&family=Cinzel:wght@400;600&family=Lato:wght@300;400;700&display=swap"
          }
          rel="stylesheet"
        />
        {/* Structured data for SEO — WebSite (with SearchAction) + Organization,
            both valid against Google's Rich Results Test. Page-level types
            (Article, Book, …) are emitted by the individual pages. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdHtml({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: TENANT.siteName,
              alternateName:
                TENANT.id === "1fr"
                  ? "1FR — One Faith France"
                  : TENANT.id === "tilawa"
                    ? "Tilawa — Islam hören"
                    : TENANT.id === "dawa"
                      ? "Dawa — El Islam en Español"
                      : TENANT.id === "dawaim"
                        ? "Dawa — Conocimiento Islámico para todos"
                      : TENANT.id === "xad"
                        ? "XAD — Listen to Islam"
                        : "Ulyah — Listen to Islam",
              url: TENANT.siteUrl,
              // What this site is written in — one language. Listing the
              // whole registry told Google the hub existed in 28 languages,
              // which was only ever true of the machine translations that are
              // now switched off.
              inLanguage: SERVED_LOCALES.map((l) => l.code),
              publisher: { "@type": "Organization", name: TENANT.siteName, url: TENANT.siteUrl },
              potentialAction: {
                "@type": "SearchAction",
                target: { "@type": "EntryPoint", urlTemplate: `${TENANT.siteUrl}${routePath(locale, "/cari")}?q={search_term_string}` },
                "query-input": "required name=search_term_string",
              },
            }),
          }}
        />
        {/* Organization schema is per-tenant — a sibling site must never
            declare itself as the ULYAH organization (branding leak). */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdHtml({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: TENANT.siteName,
              url: TENANT.siteUrl,
              logo: `${TENANT.siteUrl}${TENANT.id === "ulyah" ? "/icon-512.png" : TENANT.logoIcon}`,
              description: dict.hero.description,
            }),
          }}
        />
        {/* Capture `beforeinstallprompt` the instant it fires. Android Chrome
            dispatches it during page load — BEFORE React hydrates and the
            InstallAppButton's effect can attach a listener — so the event was
            being missed on every visit and the install button only ever showed
            the manual "add to home screen" fallback ("ga bisa install app").
            Stashing the event on window here (runs in <head>, before hydration)
            means the button always finds a real prompt to fire. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){window.__bipEvent=null;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__bipEvent=e;window.dispatchEvent(new Event('bip-ready'));});window.addEventListener('appinstalled',function(){window.__bipEvent=null;});})();`,
          }}
        />
        {/* Google AdSense on EVERY page of EVERY site: the loader snippet and
            the account meta tag. Owner sites carry nothing else (owner, 4 Oct
            2026: "hapus aja dan bersihkan slot AdSense nya di website manapun
            karena sy bikin otomatis … (ingat kecuali dawa.es)"): once a site is
            approved, Auto ads in the AdSense dashboard place the ads. dawa.es
            alone also keeps its manual units (PageAds + AdSlot below, owner
            12 Oct: "Adslot manual jika itu milik adsense biarkan, dan biarkan
            otomatis"). The async loader never blocks rendering; the id is the
            one constant /ads.txt and the units read. Since 7 Nov 2026 every
            stacked account has its own meta tag (AD_ACCOUNTS); since 27 Nov
            2026 also its own code snippet (AD_LOADERS, the primary first —
            owner: "bikinin cuplikanya manual"). */}
        {AD_ACCOUNTS.map((account) => (
          <meta key={account} name="google-adsense-account" content={account} />
        ))}
        {AD_LOADERS.map((account) => (
          <script
            key={`ads-${account}`}
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${account}`}
            crossOrigin="anonymous"
          />
        ))}
      </head>
      <body className={localeDef.dir === "rtl" ? "font-arabic-ui" : ""}>
        <SwRegister />
        <TrafficBeacon />
        <AnalyticsBeacon locale={locale} />
        <PresenceBeacon />
        <ThemeProvider>
          {/* Soft ambient ornaments behind every page (ulyah/1fr/tilawa). */}
          <EcoOrnaments />
          <Header locale={locale} dict={dict} />
          <main className="min-h-screen pb-24">{children}</main>
          {/* dawa.es only (SHOWS_AD_UNITS): reads the rendered <main> and places
              its manual units on real section boundaries — never above the
              content, never on the pages in lib/ad-pages.ts (sign-in, account,
              donation, kids, 404, admin…). Renders nothing on the other sites. */}
          <PageAds />
          {/* dawa.es only: the closing unit, right before the footer. Same page
              rules as above; collapses to nothing on a no-fill. */}
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <AdSlot placement="footer" />
          </div>
          <Footer locale={locale} dict={dict} />
          <GlobalPlayerBar dict={dict} />
          {/* Owns the Radio Qori audio element so the broadcast survives
              in-app navigation (only a manual stop halts it). */}
          <GlobalRadioPlayer />
          {/* Adhan prayer-time reminder — default ON, remembered OFF. */}
          <AdhanReminder locale={locale} />
          {/* Universal "Baca Semua / Terjemahan / Arab" on every menu. Hides
              itself on pages that ship their own richer reader. */}
          <GlobalReadAll locale={locale} />
          {/* Floating "Tanya AI" bubble on every page (bottom-right). */}
          <FloatingAiChat locale={locale} />
        </ThemeProvider>
      </body>
    </html>
  );
}
