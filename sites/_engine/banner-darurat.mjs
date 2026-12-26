/** Banner nomor darurat & bantuan (pemilik, 26 Des 2026: „banner piala Dunia ganti dengan banner yg lebih bermanfaat“).
 *  Tema menaruh penanda <!--banner-berguna-->; build menggantinya sesuai pembaca edisi itu. Nomor diperiksa 26 Des 2026
 *  (gesund.bund.de, barmer.de; ES 112/024/016; Amerika Latin 911/123/106/131). */
export const PENANDA = "<!--banner-berguna-->";
const tel = (n, label) => `<a href="tel:${n.replace(/\s/g, "")}"><strong>${n}</strong> ${label}</a>`;
const bantuan = (label) => `<a href="https://findahelpline.com" target="_blank" rel="noopener nofollow">${label} ↗</a>`;
const ISI = {
  de: ["Im Notfall", [tel("112", "Feuerwehr & Rettung"), tel("110", "Polizei"), tel("116 117", "Ärztlicher Bereitschaftsdienst"), tel("0800 111 0 111", "TelefonSeelsorge")]],
  es: ["En una emergencia", [tel("112", "Emergencias"), tel("024", "Atención a la conducta suicida"), tel("016", "Violencia de género")]],
  "es-lat": ["En una emergencia", [tel("911", "México · Argentina · Uruguay · Ecuador"), tel("123", "Colombia"), tel("106", "Perú (SAMU)"), tel("131", "Chile (SAMU)"), bantuan("Líneas de apoyo emocional")]],
  en: ["In an emergency", [tel("112", "EU"), tel("911", "US & Canada"), tel("999", "UK"), tel("000", "Australia"), bantuan("Free crisis lines worldwide")]],
};
export const kunciBanner = (lang, domain, path) => (path.startsWith("/en/") || !ISI[lang] ? "en" : lang === "es" && domain.endsWith(".lat") ? "es-lat" : lang);
const GAYA = `<style>.engine-sos{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px 14px;box-sizing:border-box;width:fit-content;max-width:calc(100% - 24px);margin:10px auto;padding:8px 14px;border:1px solid color-mix(in srgb,currentColor 22%,transparent);border-radius:16px;background:color-mix(in srgb,currentColor 5%,transparent);font:500 13.5px/1.45 system-ui,sans-serif;text-align:center}.engine-sos b{white-space:nowrap}.engine-sos a{color:inherit;text-decoration:none;white-space:nowrap;padding:3px 0;border-bottom:1px solid color-mix(in srgb,currentColor 30%,transparent)}.engine-sos a:hover,.engine-sos a:focus-visible{border-bottom-color:currentColor}.engine-sos a strong{font-variant-numeric:tabular-nums}@media print{.engine-sos{display:none}}</style>`;
export function bannerDarurat(kunci) {
  const [judul, isi] = ISI[kunci] ?? ISI.en;
  return `${GAYA}<aside class="engine-sos" aria-label="${judul}"><b><span aria-hidden="true">🆘</span> ${judul}:</b> ${isi.join(" ")}</aside>`;
}
export const pasangBanner = (html, lang, domain, path) => (typeof html === "string" && html.includes(PENANDA) ? html.split(PENANDA).join(bannerDarurat(kunciBanner(lang, domain, path))) : html);
