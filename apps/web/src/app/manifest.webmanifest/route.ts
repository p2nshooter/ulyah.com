import { NextResponse, type NextRequest } from "next/server";
import { isValidLocale, DEFAULT_LOCALE } from "@ulyah/shared/i18n";
import { TENANT } from "@/lib/tenant";

/**
 * Per-tenant PWA manifest — replaces the static, ulyah-only
 * /public/manifest.json so each site installs as its OWN app with the right
 * name, icon and colours (owner: "semua website warna aplikasi harus seimbang
 * dengan website"): tilawa.de must not install as a green "Ulyah" app, 1fr.fr
 * must not either. Built at request time from the build-time TENANT, and
 * locale-aware (?locale=xx) so the installed app opens in the language it was
 * installed from.
 */
const THEME: Record<string, { theme: string; bg: string }> = {
  ulyah: { theme: "#0B3D2E", bg: "#06251b" }, // emerald, dark splash
  "1fr": { theme: "#17294a", bg: "#fbf8f0" }, // navy on ivory (light identity)
  tilawa: { theme: "#14181d", bg: "#14181d" }, // charcoal
  dawa: { theme: "#8a3b12", bg: "#fff8f1" }, // terracotta on warm cream
  dawaim: { theme: "#8e1b16", bg: "#fff7ea" }, // crimson of the dawa.im emblem on parchment
  xad: { theme: "#281a4d", bg: "#150c28" }, // royal violet, deep-space splash
};

const NAME: Record<string, string> = {
  ulyah: "Ulyah — Listen to Islam",
  "1fr": "One Faith France",
  tilawa: "Tilawa — Islam hören",
  dawa: "Dawa — El Islam en Español",
  dawaim: "Dawa — Conocimiento Islámico para todos",
  xad: "XAD — eXplore Ayah Daily",
};

const DESC: Record<string, string> = {
  ulyah: "Al-Qur'an, tafsir, hadits, dan kisah-kisah Islami dalam pengalaman audio yang tenang dan mendalam.",
  "1fr": "Le Coran, le tafsir, les hadiths et les récits islamiques dans une expérience audio apaisante.",
  tilawa: "Der Koran, Tafsir, Hadithe und islamische Geschichten in einem ruhigen Hörerlebnis.",
  dawa: "El Corán, el tafsir, los hadices y los relatos islámicos en una experiencia de audio serena.",
  dawaim: "El Corán, el tafsir, los hadices y los relatos de los profetas en español, para leer y escuchar con calma.",
  xad: "Explore the Qur'an, tafsir, hadith and Islamic stories in English — a calm daily audio journey through the ayah.",
};

function icons() {
  if (TENANT.id === "ulyah") {
    return [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ];
  }
  if (TENANT.id === "tilawa") {
    return [
      { src: "/brand/tilawa/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/tilawa/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/tilawa/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ];
  }
  if (TENANT.id === "dawa") {
    // ?v=2 busts any placeholder icon a device cached before the owner
    // artwork was applied (browser + service-worker png cache key on URL).
    return [
      { src: "/brand/dawa/icon-192.png?v=2", sizes: "192x192", type: "image/png" },
      { src: "/brand/dawa/icon-512.png?v=2", sizes: "512x512", type: "image/png" },
      { src: "/brand/dawa/icon-512.png?v=2", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ];
  }
  if (TENANT.id === "dawaim") {
    return [
      { src: "/brand/dawaim/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/dawaim/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/dawaim/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ];
  }
  // Owner, 1 Dec 2026: installable on EVERY device incl. computers — desktop Chrome/Edge pick the icon by its declared
  // size, so each declared size must be a real file of that size (1fr used one 1254px file declared as 192 and 512).
  if (TENANT.id === "1fr") {
    return [
      { src: "/brand/1fr/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/1fr/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/1fr/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ];
  }
  if (TENANT.id === "xad") {
    return [
      { src: "/brand/xad/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/xad/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/xad/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ];
  }
  // any future sibling: one square icon declared at both sizes.
  return [
    { src: TENANT.logoIcon, sizes: "192x192", type: "image/png" },
    { src: TENANT.logoIcon, sizes: "512x512", type: "image/png" },
    { src: TENANT.logoIcon, sizes: "512x512", type: "image/png", purpose: "maskable" },
  ];
}

export function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("locale") ?? "";
  const locale = isValidLocale(raw) ? raw : DEFAULT_LOCALE;
  const t = THEME[TENANT.id] ?? THEME.ulyah!;

  const manifest = {
    name: NAME[TENANT.id] ?? TENANT.siteName,
    short_name: TENANT.siteName,
    description: DESC[TENANT.id] ?? DESC.ulyah!,
    id: "/",
    // The site's own language is served at the BARE path (middleware 301s
    // /id -> /). Launching the installed app at /${DEFAULT_LOCALE} would hit
    // that redirect on every cold start — fragile on slow mobile links — so
    // the default locale starts at "/" directly; other locales keep /xx.
    start_url: locale === DEFAULT_LOCALE ? "/" : `/${locale}`,
    scope: "/",
    display: "standalone",
    // Installed as a real app window on computers too (owner, 1 Dec 2026: "bisa di install di perangkat manapun
    // termasuk di komputer bukan hanya di hp"): no portrait lock (tablets/desktops), standalone window on desktop.
    display_override: ["standalone", "minimal-ui"],
    orientation: "any",
    launch_handler: { client_mode: "navigate-existing" },
    background_color: t.bg,
    theme_color: t.theme,
    icons: icons(),
    categories: ["education", "books", "lifestyle"],
    lang: locale,
    dir: locale === "ar" ? "rtl" : "ltr",
    // Declare THIS PWA as its own related webapp. Without this,
    // navigator.getInstalledRelatedApps() always returns [] — which made
    // InstallAppButton conclude "previously installed, now gone" on every
    // normal-tab visit right after an install: a phantom uninstall was
    // recorded immediately AND the device flag was cleared, so the REAL
    // uninstall later was never counted (owner: "uninstall tidak update
    // report"). With the self-declaration, Chrome reports the truth and the
    // install/uninstall/reinstall counters finally move correctly.
    prefer_related_applications: false,
    related_applications: [{ platform: "webapp", url: `${TENANT.siteUrl}/manifest.webmanifest` }],
  };

  return NextResponse.json(manifest, {
    headers: {
      "Content-Type": "application/manifest+json",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
