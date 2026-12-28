// ulyah.com: narrated films of the stories of the prophets and the companions, written ONLY from the stories already
// published on ulyah.com (GET api.ulyah.com/content/kisah-tokoh), uploaded straight to the ulyah.com YouTube channel.
const API = process.env.ULYAH_API || 'https://api.ulyah.com';
const get = async (path) => {
  let last;
  for (let i = 0; i < 4; i += 1) {
    const r = await fetch(`${API}${path}`, { headers: { 'user-agent': 'ulyah-film-engine' }, signal: AbortSignal.timeout(90_000) }).catch((e) => ({ ok: false, status: e.name }));
    if (r.ok) return r.json();
    last = r.status;
    await new Promise((s) => setTimeout(s, 5000 * (i + 1)));
  }
  throw new Error(`ulyah api ${path}: ${last}`);
};
// When the API is down, the same stories are read from the seed files in this repository
// (packages/db-schema/seed/kisah_*.sql, the content published on ulyah.com, English version).
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const SEED = join(dirname(fileURLToPath(import.meta.url)), '..', 'packages', 'db-schema', 'seed');
const SKIP = /^kisah_(anak|person_|nabi_full|tokoh_full)/;
const unq = (x) => x.slice(1, -1).replace(/''/g, "'");
let seedCache = null, apiDown = false;
function seedStories() {
  if (seedCache) return seedCache;
  const series = new Map();
  for (const f of readdirSync(SEED).filter((x) => /^kisah_.*\.sql$/.test(x) && !SKIP.test(x)).sort()) {
    const sql = readFileSync(join(SEED, f), 'utf8');
    const re = /SELECT\s+('(?:[^']|'')*'),\s*('(?:[^']|'')*'),\s*'(\w\w)',\s*'([^']*)',\s*(\d+),\s*\d+,\s*('(?:[^']|'')*')/g;
    let m;
    while ((m = re.exec(sql))) {
      const [, title, slug, lang, key, ep, body] = m;
      if (lang !== 'en') continue;
      if (!series.has(key)) series.set(key, []);
      series.get(key).push({ ep: Number(ep), title: unq(title), slug: unq(slug), body: unq(body) });
    }
  }
  seedCache = [...series.entries()].map(([key, eps]) => ({ key, eps: eps.sort((a, b) => a.ep - b.ep) })).filter((x) => x.eps.length);
  return seedCache;
}
const plain = (t) => String(t || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

export default {
  // Long films, about 10 minutes (owner, 23 Dec 2026): one continuous narration from the ulyah.com story, smooth
  // camera moves over places and nature only, a theme. Never people, faces, prophets, companions or angels.
  long: true, minutes: 10, clips: 12,
  themes: ['patience', 'trust in Allah', 'gratitude', 'honesty', 'mercy', 'courage in truth', 'repentance', 'kindness to parents', 'justice', 'humility'],
  longBrief: (src) => `Make a reverent narrated film about ${src.topic}, using ONLY this source text from ulyah.com:\n"""\n${src.text}\n"""\nFollow the order of the source and never add events, dates, numbers, quotations or verses that are not in it. Only the narrator speaks. Every picture shows only places, nature, sky, architecture and objects: never people, faces, prophets, companions or angels. The title names ${src.topic}.`,
  // Animated episodes (owner, 22 Dec 2026): moving scenery only, a narrator tells the story; no people, no faces.
  animated: true, shots: 18, episodesPerDay: 2, cast: [],
  voices: { narrator: { model: 'en/en_US/ryan/medium/en_US-ryan-medium', pace: 1.08 } },
  animStyle: 'painterly cinematic animation, historical Arabian and Middle Eastern landscapes and architecture, natural light, no people, no faces, no human or angel figures, 16:9 wide shot',
  animBrief: (src) => `Make a narrated animated film about ${src.topic}, using ONLY this source text from ulyah.com:\n"""\n${src.text}\n"""\nFollow the order of the source. Every shot is spoken by the narrator. Every scene shows only places, nature, sky, architecture and objects: never people, faces, prophets, companions or angels. The title names ${src.topic}.`,
  key: 'ulyah', prefix: 'UL',
  // Owner, 22 Dec 2026: films go to @ulyah80 only, with the plain YOUTUBE_CLIENT_ID / _SECRET / _REFRESH_TOKEN secrets.
  // UCTGKh26rjX1K0YAoRHcbjdQ is the same channel, renamed from leeJuyeon to @ulyah80 by the owner on 22 Dec 2026
  // (YouTube can show the old name for a while).
  channelIds: ['UCTGKh26rjX1K0YAoRHcbjdQ'], channelHandles: ['@ulyah80'], bucket: 'ulyah-film', site: 'https://ulyah.com', label: 'ulyah.com',
  scenes: 16, pace: 1.1, voice: 'voices/en_US-lessac-high.onnx',
  category: '27', madeForKids: false, lang: 'en', tags: ['Islamic stories', 'stories of the prophets', 'Quran stories', 'ulyah.com'],
  colors: { bg: '0x0d1f1a', title: '0xE8C977', sub: '0xA9C2B6' },
  playlist: { title: 'ulyah.com Stories of the Prophets and Companions', description: 'Narrated stories from ulyah.com.' },
  system: 'You are a careful, respectful narrator of Islamic history. You retell ONLY what the provided source text says: never add events, dates, numbers, quotations, hadith or Quran verses that are not in the source, and never put invented words in anyone\'s mouth. Say "peace be upon him" after a prophet\'s name and "may Allah be pleased with him/her" after a companion\'s name the first time. Reverent, clear, suitable for all ages. Output strict JSON only.',
  async source(n, { r2GetJSON }) {
    // Every story is told once before any story is told again; then the one told longest ago returns with another theme
    // (the theme list turns every day), so the channel never runs out.
    let persons = null, again = null;
    const older = [];
    const oldest = () => older.sort((a, b) => (a.time < b.time ? -1 : 1))[0]?.slug || null;
    if (!apiDown) try { ({ persons = [] } = await get('/content/kisah-tokoh?lang=en')); } catch (e) { apiDown = true; console.log(`${e.message}: using the stories in the repository's seed files`); }
    if (persons) {
      for (let round = 0; round < 2; round += 1) { if (round) { again = oldest(); if (!again) break; }
      for (let k = 0; k < persons.length; k += 1) {
        const p = persons[(n + k) % persons.length];
        const told = await r2GetJSON(`used/${p.slug}.json`);
        if (told && !again) { older.push({ slug: p.slug, time: told.time || '' }); continue; }
        if (again && p.slug !== again) continue;
        const { person, sections = [] } = await get(`/content/kisah-tokoh/${encodeURIComponent(p.slug)}?lang=en`);
        const text = [plain(person.summary_id), ...sections.map((s) => `${plain(s.heading_id)}: ${plain(s.body_id)}`)].join('\n\n').slice(0, 9000);
        if (text.length < 600) continue;
        const refs = [...new Set(sections.flatMap((s) => String(s.quran_refs || '').split(/[,;]\s*/)).filter(Boolean))].slice(0, 12);
        return { ref: p.slug, topic: plain(person.name_id), extra: { refs, url: `https://ulyah.com/kisah/tokoh/${p.slug}` }, text };
      } }
      older.length = 0; again = null;   // no person page is long enough: the story series below
    }
    const list = seedStories();
    for (let round = 0; round < 2; round += 1) { if (round) { again = oldest(); if (!again) break; }
    for (let k = 0; k < list.length; k += 1) {
      const s = list[(n + k) % list.length];
      const told = await r2GetJSON(`used/${s.key}.json`);
      if (told && !again) { older.push({ slug: s.key, time: told.time || '' }); continue; }
      if (again && s.key !== again) continue;
      const text = s.eps.map((e) => `${e.title}\n${plain(e.body)}`).join('\n\n').slice(0, 9000);
      if (text.length < 600) continue;
      const name = s.key.replace(/^kisah-/, '').split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
      return { ref: s.key, topic: name, extra: { refs: [], url: 'https://ulyah.com/kisah' }, text };
    } }
    return null;
  },
  brief: (src, scenes) => `Make a narrated documentary film in ${scenes} scenes (about ${Math.round(scenes * 20 / 60)} minutes) about ${src.topic}, using ONLY this source text from ulyah.com (it is in Indonesian; write the film in clear English):\n"""\n${src.text}\n"""\nFollow the order of the source. The title names ${src.topic}.`,
  imageRules: 'Painterly cinematic landscape, historical Arabian and Middle Eastern settings, natural light, NO people, NO faces, NO human or angel figures, NO animals with human faces, only places, nature, sky, architecture and objects, 16:9, no text, no letters, no watermark.',
  descriptionExtra: (p) => [p.extra?.url ? `Read the full story: ${p.extra.url}` : '', p.extra?.refs?.length ? `Quran references in the story: ${p.extra.refs.join(', ')}` : ''].filter(Boolean).join('\n'),
  disclosure: 'Narration written from the story published on ulyah.com. Pictures and voice were made with AI (synthetic media); no prophet or companion is depicted.',
  endLines: ['Read the full story at ulyah.com', 'Pictures and voice made with AI · no prophet or companion is depicted'],
};
