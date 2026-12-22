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
const plain = (t) => String(t || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

export default {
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
    const { persons = [] } = await get('/content/kisah-tokoh');
    for (let k = 0; k < persons.length; k += 1) {
      const p = persons[(n + k) % persons.length];
      if (await r2GetJSON(`used/${p.slug}.json`)) continue;
      const { person, sections = [] } = await get(`/content/kisah-tokoh/${encodeURIComponent(p.slug)}`);
      const text = [plain(person.summary_id), ...sections.map((s) => `${plain(s.heading_id)}: ${plain(s.body_id)}`)].join('\n\n').slice(0, 9000);
      if (text.length < 600) continue;
      const refs = [...new Set(sections.flatMap((s) => String(s.quran_refs || '').split(/[,;]\s*/)).filter(Boolean))].slice(0, 12);
      return { ref: p.slug, topic: plain(person.name_id), extra: { refs, url: `https://ulyah.com/kisah/tokoh/${p.slug}` }, text };
    }
    return null;
  },
  brief: (src, scenes) => `Make a narrated documentary film in ${scenes} scenes (about ${Math.round(scenes * 20 / 60)} minutes) about ${src.topic}, using ONLY this source text from ulyah.com (it is in Indonesian; write the film in clear English):\n"""\n${src.text}\n"""\nFollow the order of the source. The title names ${src.topic}.`,
  imageRules: 'Painterly cinematic landscape, historical Arabian and Middle Eastern settings, natural light, NO people, NO faces, NO human or angel figures, NO animals with human faces, only places, nature, sky, architecture and objects, 16:9, no text, no letters, no watermark.',
  descriptionExtra: (p) => [p.extra?.url ? `Read the full story: ${p.extra.url}` : '', p.extra?.refs?.length ? `Quran references in the story: ${p.extra.refs.join(', ')}` : ''].filter(Boolean).join('\n'),
  disclosure: 'Narration written from the story published on ulyah.com. Pictures and voice were made with AI (synthetic media); no prophet or companion is depicted.',
  endLines: ['Read the full story at ulyah.com', 'Pictures and voice made with AI · no prophet or companion is depicted'],
};
