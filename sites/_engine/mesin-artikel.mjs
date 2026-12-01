#!/usr/bin/env node
/**
 * Mesin artikel — HANYA jatah gratis Cloudflare Workers AI (pemilik, 1 Des 2026: „jalankan engine pembuat artikel yang
 * sempat tertunda“ · „jangan make engine yang make biaya, inget dan kunci perintah ini, cari yang gratisan aja, pake
 * layanan CF yang gratisan, ukur berapa lama klo make yang gratisan“).
 *
 * - Menambah artikel ke situs `sites/<domain>` yang belum punya TARGET_ARTIKEL (bawaan 60) artikel.
 * - Rem biaya: setiap akun dipakai hanya sampai BATAS_NEURON (bawaan 9.000 dari 10.000 neuron gratis per hari, reset
 *   00.00 UTC). Pemakaian NYATA hari ini dibaca lebih dulu dari GraphQL `aiInferenceAdaptiveGroups` (termasuk pemakaian
 *   worker lain di akun itu), lalu ditambah perkiraan putaran ini; berhenti sebelum batas. Akun baru dipakai dulu.
 * - Artikel: ≥ 1.500 kata (Jerman ≥ 1.350, faktor check.mjs), judul unik di situsnya, kategori situs, sumber NYATA
 *   (diambil dari artikel situs itu sendiri pada kategori yang sama — mesin tidak mengarang URL), tautan internal ke
 *   artikel sekategori, tanpa angka statistik/harga/kutipan/studi karangan, terjadwal satu per hari per situs.
 * - Tanpa D1, tanpa layanan berbayar. `--ukur`: satu artikel uji per model (tidak disimpan) → kata, token, detik, neuron.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SITES = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARG = new Set(process.argv.slice(2));
const TARGET = Number(process.env.TARGET_ARTIKEL || 60);
const BATAS = Number(process.env.BATAS_NEURON || 9000);
const MAKS = Number(process.env.MAKS_ARTIKEL || 400);
const MENIT = Number(process.env.MENIT || 150);
const MODEL = process.env.MODEL_ARTIKEL || "@cf/mistralai/mistral-small-3.1-24b-instruct";
const HANYA = (process.env.SITUS || "").split(",").map((s) => s.trim()).filter(Boolean);
/** Neuron per 1 juta token (harga Workers AI / $0,011 per 1.000 neuron), dibulatkan ke atas ±10 % agar rem aman. */
const TARIF = {
  "@cf/mistralai/mistral-small-3.1-24b-instruct": [35_100, 55_500],
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast": [29_300, 225_300],
  "@cf/google/gemma-3-12b-it": [34_500, 55_600],
  "@cf/meta/llama-3.1-8b-instruct-fast": [4_500, 38_400],
  "@cf/openai/gpt-oss-120b": [35_000, 75_000],
  "@cf/openai/gpt-oss-20b": [20_000, 30_000],
};
const AKUN = [
  ["baru", process.env.AI_BARU_ACCOUNT_ID, process.env.AI_BARU_API_KEY, process.env.AI_BARU_EMAIL],
  ["lama", process.env.AI_LAMA_ACCOUNT_ID, process.env.AI_LAMA_API_KEY, process.env.AI_LAMA_EMAIL],
].filter((a) => a[1] && a[2] && a[3]).map(([nama, acc, key, email]) => ({ nama, acc, key, email, nyata: 0, kini: 0, habis: false }));
const BAHASA = { de: "German", es: "Spanish (Spain)", en: "English", fr: "French" };
const LANJUT = { de: "Passend dazu", es: "También te puede interesar", en: "Keep reading", fr: "À lire aussi" };
const MIN_KATA = (lang) => (lang === "de" ? 1350 : 1500);
const LARANGAN = /\d+(?:[.,]\d+)?\s?%|€|\$|£|laut (?:einer|neuer|aktueller) Studie|Studien (?:zeigen|belegen)|según (?:un|varios) estudios?|los estudios (?:demuestran|muestran)|studies (?:show|have shown)|according to (?:a|one) (?:study|survey)/i;
const t0 = Date.now();
const log = (s) => console.log(s);

// ───────────────────────────── jatah gratis (GraphQL pemakaian nyata) ─────────────────────────────
async function neuronHariIni(a) {
  const hari = new Date().toISOString().slice(0, 10);
  const q = "query($acc:String!,$d:Date!){viewer{accounts(filter:{accountTag:$acc}){aiInferenceAdaptiveGroups(limit:100,filter:{date:$d}){sum{totalNeurons}}}}}";
  const r = await fetch("https://api.cloudflare.com/client/v4/graphql", { method: "POST", headers: { "X-Auth-Email": a.email, "X-Auth-Key": a.key, "content-type": "application/json" }, body: JSON.stringify({ query: q, variables: { acc: a.acc, d: hari } }) });
  const j = await r.json().catch(() => ({}));
  if (j.errors?.length) throw new Error(`GraphQL ${a.nama}: ${j.errors[0].message}`);
  const g = j.data?.viewer?.accounts?.[0]?.aiInferenceAdaptiveGroups ?? [];
  return g.reduce((n, x) => n + Number(x.sum?.totalNeurons ?? 0), 0);
}
const perkiraan = (model, masuk, keluar) => { const [i, o] = TARIF[model] ?? [60_000, 250_000]; return (masuk * i + keluar * o) / 1e6; };
function akunBebas(butuh) {
  for (const a of AKUN) {
    if (a.habis) continue;
    if (a.nyata + a.kini + butuh <= BATAS) return a;
  }
  return null;
}

// ───────────────────────────── Workers AI ─────────────────────────────
async function tanya(a, model, messages, max_tokens) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${a.acc}/ai/run/${model}`, {
    method: "POST", headers: { "X-Auth-Email": a.email, "X-Auth-Key": a.key, "content-type": "application/json" },
    body: JSON.stringify(/gpt-oss/.test(model) ? { input: messages, max_output_tokens: max_tokens, reasoning: { effort: "low" } } : { messages, max_tokens, temperature: 0.7 }), signal: AbortSignal.timeout(240_000),
  });
  const j = await r.json().catch(() => ({}));
  if (!j.success) {
    const m = (j.errors ?? []).map((e) => `${e.code} ${e.message}`).join("; ") || `HTTP ${r.status}`;
    if (/4006|daily free allocation|neurons/i.test(m)) a.habis = true;
    throw new Error(`${model} (${a.nama}): ${m.slice(0, 200)}`);
  }
  // bentuk jawaban berbeda per model: teks, objek JSON (llama), atau format Responses (gpt-oss)
  const res = j.result ?? {};
  let teks = res.response ?? res.choices?.[0]?.message?.content ?? (Array.isArray(res.output) ? res.output.flatMap((o) => (o.content ?? []).map((c) => c.text ?? "")).join("") : "");
  if (teks && typeof teks === "object") teks = JSON.stringify(teks);
  teks = String(teks ?? "");
  const u = res.usage ?? {};
  const masuk = Number(u.prompt_tokens ?? u.input_tokens ?? 0) || Math.ceil(JSON.stringify(messages).length / 3.2);
  const keluar = Number(u.completion_tokens ?? u.output_tokens ?? 0) || Math.ceil(teks.length / 3.2);
  a.kini += perkiraan(model, masuk, keluar);
  return { teks, masuk, keluar };
}

// ───────────────────────────── situs & artikel ─────────────────────────────
function frontmatter(md) {
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(md);
  if (!m) return { data: {}, body: md };
  const data = {};
  let kunci = null;
  for (const ln of m[1].split("\n")) {
    const kv = /^([a-zA-Z]+):\s*(.*)$/.exec(ln);
    if (kv) { kunci = kv[1]; data[kunci] = kv[2] === "" ? [] : kv[2].replace(/^"(.*)"$/, "$1"); continue; }
    const it = /^\s+-\s+(.*)$/.exec(ln);
    if (it && kunci && Array.isArray(data[kunci])) data[kunci].push(it[1].replace(/^"(.*)"$/, "$1"));
  }
  return { data, body: m[2] };
}
const kata = (s) => (s.replace(/[#*_>`|[\]()-]/g, " ").match(/[\p{L}\p{N}]+/gu) ?? []).length;
function situs() {
  return readdirSync(SITES).filter((d) => d !== "_engine" && existsSync(join(SITES, d, "site.json"))).map((d) => {
    const site = JSON.parse(readFileSync(join(SITES, d, "site.json"), "utf8"));
    const dir = join(SITES, d, "content", "articles");
    const artikel = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => ({ file: f, slug: f.replace(/\.md$/, ""), ...frontmatter(readFileSync(join(dir, f), "utf8")) })) : [];
    return { d, site, dir, artikel };
  });
}
const slugify = (s) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").split("-").slice(0, 8).join("-");
function tanggalBerikut(s) {
  const hari = new Date().toISOString().slice(0, 10);
  const maks = s.artikel.map((a) => a.data.date).filter(Boolean).sort().at(-1) ?? hari;
  const d = new Date(`${maks > hari ? maks : hari}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}
function jsonDari(teks) {
  const m = /\{[\s\S]*\}/.exec(teks.replace(/```(?:json)?/g, ""));
  if (!m) throw new Error("rencana bukan JSON");
  return JSON.parse(m[0]);
}

function sistem(s) {
  const lang = BAHASA[s.site.lang] ?? s.site.lang;
  const contoh = s.artikel.map((a) => a.body).find((b) => kata(b) > 300)?.slice(0, 900) ?? "";
  return [
    `You are the senior editor of ${s.site.name} (${s.site.domain}), "${s.site.tagline ?? ""}": ${s.site.description ?? ""}`,
    `Write ONLY in ${lang}, in a natural, warm, expert human magazine style that matches this sample from the site (same form of address, tone and rhythm):\n<<<\n${contoh}\n>>>`,
    "Rules you must always follow:",
    "- Original, accurate, genuinely useful, practical content for real readers; explain the why and the how with concrete steps and examples.",
    "- NEVER invent statistics, percentages, prices, dates, quotes, named studies, named experts, brands or product claims. No first-person stories presented as real.",
    "- No medical, legal or financial promises; for health or safety topics recommend asking a qualified professional.",
    "- No clickbait, no filler, no repeated sentences, no lists of more than 7 bullets, no emoji, no HTML.",
    "- Markdown only: paragraphs, '## ' headings exactly as given, optional '### ' sub-headings, short bullet lists.",
  ].join("\n");
}

async function satuArtikel(s, a, model, ukur = false) {
  const lang = s.site.lang;
  const kategori = (s.site.categories ?? []).map((c) => `${c.slug}: ${c.name} — ${c.description ?? ""}`).join("\n");
  const judul = s.artikel.map((x) => `- ${x.data.title}`).join("\n");
  const sys = { role: "system", content: sistem(s) };
  // 1) rencana
  const r1 = await tanya(a, model, [sys, { role: "user", content: `Plan ONE new long-form article for ${s.site.domain} on a topic the site has NOT covered yet. Existing titles (do not repeat or closely paraphrase any):\n${judul}\n\nCategories:\n${kategori}\n\nReturn ONLY JSON: {"title": "...", "description": "one sentence, 140-160 characters", "category": "<one category slug>", "sections": [{"heading": "...", "notes": "what this section must cover"}]} with exactly 8 sections; the last one is a practical conclusion. Title and headings in ${BAHASA[lang] ?? lang}.` }], 900);
  const rencana = jsonDari(r1.teks);
  if (!rencana.title || !Array.isArray(rencana.sections) || rencana.sections.length < 6) throw new Error("rencana tidak lengkap");
  const kat = (s.site.categories ?? []).find((c) => c.slug === rencana.category)?.slug ?? s.site.categories?.[0]?.slug;
  const garis = rencana.sections.map((x, i) => `${i + 1}. ${x.heading} — ${x.notes ?? ""}`).join("\n");
  // 2) isi: tiga bagian (pengantar + bagian 1–3, 4–6, 7–8)
  const potong = [[0, 3, true], [3, 6, false], [6, rencana.sections.length, false]];
  const isi = [];
  for (const [dari, sampai, pengantar] of potong) {
    const bagian = rencana.sections.slice(dari, sampai);
    if (!bagian.length) continue;
    const minta = `${pengantar ? `Write the introduction (two paragraphs, about 180 words, NO heading) and then ` : "Write "}these sections of the article "${rencana.title}" — about 260 words each, starting each with its heading line exactly as given:\n${bagian.map((x) => `## ${x.heading}\n(${x.notes ?? ""})`).join("\n")}\n\nFull outline for context:\n${garis}\n\nDo not write any other section, title or conclusion.`;
    let teks = (await tanya(a, model, [sys, { role: "user", content: minta }], 2200)).teks.trim();
    if (LARANGAN.test(teks)) teks = (await tanya(a, model, [sys, { role: "user", content: `${minta}\n\nIMPORTANT: no percentages, prices, currency amounts, statistics or references to studies.` }], 2200)).teks.trim();
    isi.push(teks.replace(/^#\s.*\n/m, ""));
  }
  let body = isi.join("\n\n").replace(/\n{3,}/g, "\n\n");
  // kalimat yang tetap melanggar dibuang (bukan dikarang ulang)
  body = body.split("\n").map((ln) => (LARANGAN.test(ln) ? ln.split(/(?<=[.!?])\s+/).filter((k) => !LARANGAN.test(k)).join(" ") : ln)).join("\n");
  // tautan internal ke artikel sekategori (alamat nyata situs)
  const teman = s.artikel.filter((x) => x.data.category === kat && x.data.title).slice(0, 3);
  if (teman.length) body += `\n\n**${LANJUT[lang] ?? "Keep reading"}:** ${teman.map((x) => `[${x.data.title}](${s.site.paths?.article ?? "/"}${x.slug}/)`).join(" · ")}`;
  const n = kata(body);
  if (!ukur && n < MIN_KATA(lang)) throw new Error(`terlalu pendek (${n} kata)`);
  // sumber nyata dari artikel situs ini (kategori sama dulu)
  const hit = new Map();
  for (const x of s.artikel) for (const src of Array.isArray(x.data.sources) ? x.data.sources : []) hit.set(src, (hit.get(src) ?? 0) + (x.data.category === kat ? 10 : 1));
  const sumber = [...hit.entries()].sort((p, q) => q[1] - p[1]).slice(0, 3).map(([src]) => src);
  let slug = slugify(rencana.title);
  const ada = new Set(s.artikel.map((x) => x.slug));
  for (let i = 2; ada.has(slug); i += 1) slug = `${slugify(rencana.title)}-${i}`;
  const q = (v) => `"${String(v).replace(/"/g, "'")}"`;
  const md = `---\ntitle: ${q(rencana.title)}\ndescription: ${q(rencana.description ?? "")}\ncategory: ${kat}\ndate: ${tanggalBerikut(s)}\n${sumber.length ? `sources:\n${sumber.map((x) => `  - ${x}`).join("\n")}\n` : ""}---\n${body.trim()}\n`;
  return { slug, md, kata: n, judul: rencana.title };
}

async function ukur() {
  const a = AKUN.find((x) => x.nama === (process.env.AKUN_UKUR || "baru")) ?? AKUN[0];
  if (!a) throw new Error("kredensial Workers AI tidak ada");
  const model = (process.env.MODEL_UKUR || "@cf/mistralai/mistral-small-3.1-24b-instruct,@cf/meta/llama-3.3-70b-instruct-fp8-fast,@cf/google/gemma-3-12b-it").split(",");
  a.nyata = await neuronHariIni(a);
  log(`# Ukur mesin artikel (akun ${a.nama}, jatah gratis 10.000 neuron/hari; terpakai hari ini sebelum uji: ${Math.round(a.nyata)})`);
  const semua = situs();
  const uji = ["zevok.de", "dawo.es"].map((d) => semua.find((s) => s.d === d)).filter(Boolean);
  for (const m of model) {
    for (const s of uji) {
      const sebelum = a.kini;
      const w0 = Date.now();
      try {
        const r = await satuArtikel(s, a, m, true);
        const nr = a.kini - sebelum;
        log(`- ${m} · ${s.d}: ${r.kata} kata · ${Math.round((Date.now() - w0) / 1000)} detik · ±${Math.round(nr)} neuron → ±${Math.floor(BATAS / nr)} artikel/hari/akun · "${r.judul}"`);
        log(`  CUPLIKAN: ${r.md.split("---\n")[2]?.slice(0, 700).replace(/\n/g, " ⏎ ")}`);
      } catch (e) { log(`- ${m} · ${s.d}: GAGAL ${String(e.message).slice(0, 200)}`); }
    }
  }
  await new Promise((s) => setTimeout(s, 240_000));
  const sesudah = await neuronHariIni(a).catch(() => null);
  if (sesudah !== null) log(`- neuron NYATA terpakai uji ini (GraphQL, ±4 menit kemudian): ${Math.round(sesudah - a.nyata)} (perkiraan mesin ${Math.round(a.kini)})`);
}

async function jalan() {
  if (!AKUN.length) { log("Kredensial Workers AI tidak ada — tidak ada yang dibuat."); return; }
  for (const a of AKUN) {
    try { a.nyata = await neuronHariIni(a); } catch (e) { a.habis = true; log(`- akun ${a.nama}: pemakaian tidak terbaca (${e.message}) — DILEWATI demi aman`); }
    log(`- akun ${a.nama}: terpakai hari ini ${Math.round(a.nyata)} / batas ${BATAS} neuron gratis`);
  }
  const daftar = situs().filter((s) => (!HANYA.length || HANYA.includes(s.d)) && s.artikel.length < TARGET).sort((p, q) => p.artikel.length - q.artikel.length);
  log(`- situs yang kurang dari ${TARGET} artikel: ${daftar.map((s) => `${s.d} (${s.artikel.length})`).join(", ") || "tidak ada"}`);
  const butuh = perkiraan(MODEL, 9000, 4200);
  let dibuat = 0;
  let gagal = 0;
  for (let putar = 0; dibuat < MAKS && Date.now() - t0 < MENIT * 60_000; putar += 1) {
    const sisa = daftar.filter((s) => s.artikel.length < TARGET);
    if (!sisa.length) break;
    let maju = false;
    for (const s of sisa) {
      if (dibuat >= MAKS || Date.now() - t0 > MENIT * 60_000) break;
      const a = akunBebas(butuh);
      if (!a) { log("- jatah gratis hari ini habis di semua akun — berhenti (lanjut besok setelah 00.00 UTC)"); return selesai(dibuat, gagal); }
      try {
        const r = await satuArtikel(s, a, MODEL);
        writeFileSync(join(s.dir, `${r.slug}.md`), r.md);
        s.artikel.push({ file: `${r.slug}.md`, slug: r.slug, ...frontmatter(r.md) });
        dibuat += 1; maju = true;
        log(`  + ${s.d}/${r.slug} (${r.kata} kata, akun ${a.nama}, terjadwal ${frontmatter(r.md).data.date})`);
      } catch (e) { gagal += 1; log(`  ✗ ${s.d}: ${String(e.message).slice(0, 160)}`); }
      // GraphQL tertinggal beberapa menit: pakai yang LEBIH BESAR antara angka nyata dan (nyata awal + perkiraan putaran ini)
      if (dibuat % 5 === 0) for (const x of AKUN) { try { const n = await neuronHariIni(x); x.nyata = Math.max(n, x.nyata + x.kini); x.kini = 0; } catch { /* pakai perkiraan */ } }
    }
    if (!maju) break;
  }
  return selesai(dibuat, gagal);
}
function selesai(dibuat, gagal) {
  log(`Selesai: ${dibuat} artikel baru · ${gagal} gagal · neuron: ${AKUN.map((a) => `${a.nama} ±${Math.round(a.nyata + a.kini)}`).join(", ")} (batas ${BATAS}/akun/hari, gratis)`);
}

await (ARG.has("--ukur") ? ukur() : jalan());
