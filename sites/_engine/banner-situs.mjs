/** Banner per situs (pemilik, 26 Des 2026: „Pengganti header bolanya jgn sama, bikin banner berbeda2 yg bermanfaat
 *  atau cukup dengan animasi saja“). Tiap domain punya ikon, gerak, warna dan satu tips sesuai topiknya.
 *  Tema menaruh penanda <!--banner-berguna-->; build menggantinya sesuai bahasa edisi. Domain tanpa tips: animasi saja. */
export const PENANDA = "<!--banner-berguna-->";
const JUDUL = { de: "Tipp", es: "Consejo", en: "Tip" };
// domain: [ikon, gerak, warna (hue), tips per bahasa]
export const BANNER = {
  "byodd.de": ["🔨", "ketuk", 28, {"de": "Vor dem Bohren mit dem Leitungssucher prüfen: Über, unter und neben Steckdosen verlaufen oft Kabel.", "en": "Check with a detector before drilling: cables often run above, below and beside sockets."}],
  "byoxy.de": ["🪴", "ayun", 130, {"de": "Erst Fingerprobe, dann gießen: Ist die Erde in 2–3 cm Tiefe noch feucht, warte noch.", "en": "Finger-test before watering: if the soil is still moist 2–3 cm down, wait."}],
  "byoy.de": ["🌱", "tumbuh", 95, {"de": "Gieße morgens und direkt an die Wurzeln: So verdunstet weniger und die Blätter bleiben trocken.", "en": "Water in the morning, at the roots: less evaporates and the leaves stay dry."}],
  "crone.skin": ["🌞", "denyut", 40, {"en": "A broad-spectrum SPF 30+ every day helps protect skin at any age."}],
  "dai.lat": ["🏡", "lompat", 18, {"es": "Abre ventanas enfrentadas unos minutos: la ventilación cruzada renueva el aire.", "en": "Open opposite windows for a few minutes: cross-ventilation refreshes the air."}],
  "dawo.es": ["🏃", "jalan", 210, {"es": "Antes de hacer deporte, calienta de 5 a 10 minutos, de menos a más.", "en": "Before sport, warm up for 5–10 minutes, building up gradually."}],
  "nexvilo.de": ["🔐", "goyang", 255, {"de": "Für jedes Konto ein eigenes Passwort: Passwortmanager und Zwei-Faktor-Anmeldung helfen dabei.", "en": "Use a different password for every account: a password manager and two-factor sign-in help."}],
  "odaily.xyz": ["🍳", "goyang", 35, {"en": "Read the whole recipe and prep your ingredients before you turn on the heat."}],
  "pab.lat": ["🧳", "jalan", 190, {"es": "Antes de viajar, guarda copias de tu pasaporte y reservas en el celular y en la nube.", "en": "Before you travel, save copies of your passport and bookings on your phone and in the cloud."}],
  "qarf.de": ["☕", "melayang", 25, {"de": "Bohnen erst kurz vor dem Aufbrühen mahlen, luftdicht und dunkel lagern: So bleibt mehr Aroma.", "en": "Grind just before brewing and store beans airtight and dark to keep the aroma."}],
  "qkb.es": ["🥖", "ayun", 33, {"es": "En panadería, pesa en gramos: la báscula es mucho más precisa que las tazas.", "en": "In baking, weigh in grams: a scale is far more precise than cups."}],
  "qulen.de": ["📚", "lompat", 280, {"de": "Lieber mehrmals kurz lernen als einmal lang: Mit Pausen bleibt mehr hängen.", "en": "Several short study sessions beat one long cram: breaks help it stick."}],
  "qurm.de": ["🥾", "jalan", 110, {"de": "Vor der Tour das Wetter prüfen, genug Wasser einpacken und jemandem die Route nennen.", "en": "Check the weather, pack enough water and tell someone your route."}],
  "rough.es": ["💎", "balik", 175, {"es": "Antes de comprar una gema, pregunta si ha sido tratada; si es cara, pide un informe de laboratorio.", "en": "Before buying a gem, ask if it has been treated; for a costly stone, get a lab report."}],
  "rough.lat": ["💍", "putar", 320, {"es": "Limpia tus joyas con agua tibia y jabón suave; el ópalo y la esmeralda piden más cuidado.", "en": "Clean jewellery with lukewarm water and mild soap; opal and emerald need extra care."}],
  "saved.lat": ["💰", "lompat", 48, {"en": "Wait 24 hours before a non-essential purchase: the urge often passes."}],
  "velnixo.de": ["🚲", "jalan", 150, {"de": "Vor jeder Fahrt kurz prüfen: Bremsen, Licht und Reifendruck.", "en": "Before every ride, check your brakes, lights and tyre pressure."}],
  "xdaily.xyz": ["🪐", "putar", 230, {"en": "Sunlight takes about 8 minutes and 20 seconds to reach Earth."}],
  "xko.es": ["💡", "denyut", 52, {"es": "Apaga la regleta: los aparatos en espera siguen gastando electricidad.", "en": "Switch off at the power strip: devices on standby still use electricity."}],
  "zavik.de": ["🐈", "ayun", 300, {"de": "Viele Katzen trinken mehr, wenn der Wassernapf nicht direkt neben dem Futter steht.", "en": "Many cats drink more when the water bowl is not right next to their food."}],
  "zevok.de": ["🧽", "goyang", 195, {"de": "Reiniger nie mischen: Chlorreiniger zusammen mit Säure setzt giftiges Chlorgas frei.", "en": "Never mix cleaners: chlorine bleach with acid releases toxic chlorine gas."}],
  "zoevian.de": ["🐦", "melayang", 200, {"de": "Futterstellen regelmäßig reinigen, damit sich Krankheiten unter Vögeln schwerer ausbreiten.", "en": "Clean bird feeders regularly so disease spreads less easily."}],
  "zolun.de": ["🏖", "melayang", 205, {"de": "Beim Baden die Flaggen der Wasserrettung beachten, an der Nordsee auch die Gezeiten.", "en": "Obey lifeguard flags when swimming, and check the tides on the North Sea."}],
  "zufiq.de": ["🧘", "denyut", 265, {"de": "Neue Gewohnheiten klein beginnen: Zwei Minuten am Tag reichen für den Anfang.", "en": "Start a new habit small: two minutes a day is enough to begin."}],
  "zuvik.de": ["🍲", "melayang", 12, {"de": "Gemeinsam essen ohne Handy: Das schafft Zeit zum Erzählen.", "en": "Phone-free family meals leave time to talk."}],
};
const DASAR = ".engine-tip{display:flex;align-items:center;justify-content:center;gap:10px;box-sizing:border-box;width:fit-content;max-width:calc(100% - 24px);margin:10px auto;padding:7px 16px;border-radius:999px;border:1px solid hsl(var(--h) 60% 50%/.4);background:hsl(var(--h) 70% 50%/.09);font:500 13.5px/1.45 system-ui,sans-serif}.engine-tip i{display:inline-block;font-style:normal;font-size:22px;line-height:1}";
const GERAK = {
  "ketuk": ".g-ketuk{transform-origin:80% 80%;animation:t-ketuk 1.2s ease-in infinite}@keyframes t-ketuk{0%,60%,100%{transform:rotate(0)}75%{transform:rotate(-35deg)}88%{transform:rotate(12deg)}}",
  "ayun": ".g-ayun{transform-origin:50% 100%;animation:t-ayun 2.6s ease-in-out infinite alternate}@keyframes t-ayun{from{transform:rotate(-12deg)}to{transform:rotate(12deg)}}",
  "tumbuh": ".g-tumbuh{transform-origin:50% 100%;animation:t-tumbuh 3s ease-in-out infinite alternate}@keyframes t-tumbuh{from{transform:scale(.75)}to{transform:scale(1.12)}}",
  "denyut": ".g-denyut{transform-origin:50% 50%;animation:t-denyut 1.8s ease-in-out infinite}@keyframes t-denyut{50%{transform:scale(1.2)}}",
  "lompat": ".g-lompat{transform-origin:50% 100%;animation:t-lompat 1.4s ease-in-out infinite}@keyframes t-lompat{40%{transform:translateY(-6px)}}",
  "jalan": ".g-jalan{transform-origin:50% 50%;animation:t-jalan 2.4s ease-in-out infinite alternate}@keyframes t-jalan{from{transform:translateX(-5px)}to{transform:translateX(5px)}}",
  "goyang": ".g-goyang{transform-origin:50% 50%;animation:t-goyang 2.2s ease-in-out infinite}@keyframes t-goyang{0%,70%,100%{transform:rotate(0)}78%{transform:rotate(-14deg)}86%{transform:rotate(12deg)}94%{transform:rotate(-6deg)}}",
  "melayang": ".g-melayang{transform-origin:50% 50%;animation:t-melayang 3s ease-in-out infinite alternate}@keyframes t-melayang{from{transform:translateY(3px) rotate(-4deg)}to{transform:translateY(-4px) rotate(4deg)}}",
  "balik": ".g-balik{transform-origin:50% 50%;animation:t-balik 3.2s linear infinite}@keyframes t-balik{to{transform:rotateY(360deg)}}",
  "putar": ".g-putar{transform-origin:50% 50%;animation:t-putar 7s linear infinite}@keyframes t-putar{to{transform:rotate(360deg)}}"
};
export const kunciBanner = (lang, path) => (path.startsWith("/en/") || !["de", "es"].includes(lang) ? "en" : lang);
export function bannerSitus(domain, kunci) {
  const [ikon, gerak, warna, tips] = BANNER[domain] ?? ["✨", "denyut", 45, {}];
  const bahasa = tips[kunci] ? kunci : "en";
  const isi = tips[bahasa] ? `<span><b>${JUDUL[bahasa]}:</b> ${tips[bahasa]}</span>` : "";
  const gaya = `<style>${DASAR}${GERAK[gerak]}@media (prefers-reduced-motion:reduce){.engine-tip i{animation:none}}</style>`;
  return `${gaya}<aside class="engine-tip" style="--h:${warna}"${isi ? "" : ' aria-hidden="true"'}><i class="g-${gerak}" aria-hidden="true">${ikon}</i>${isi}</aside>`;
}
export const pasangBanner = (html, lang, domain, path) => (typeof html === "string" && html.includes(PENANDA) ? html.split(PENANDA).join(bannerSitus(domain, kunciBanner(lang, path))) : html);
