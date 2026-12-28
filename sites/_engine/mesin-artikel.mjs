#!/usr/bin/env node
/**
 * Mesin artikel v2 — situs `sites/<domain>`.
 * Pemilik, 1 Des 2026: „500 artikel berkualitas tinggi di setiap website nya dan bukan artikel sampah dengan setiap artikel
 * punya gambar agar adsense tidak menganggap artikel tidak bermanfaat, dan gunakan 2 bahasa, bahasa website nya + translate
 * bhs inggris, pakai AI berbayar saja di akun lama dan pastikan langsung terupload ke setiap website nya ketika setiap
 * artikel selesai di buat dan artikel di pindahkan ke R2 CF yang baru secara otomatis“ · „minta worker AI yang ada di akun
 * lama agar seluruh website artikel memiliki kualitas yang di harapkan adsense“.
 *
 * - GRATIS SAJA (pemilik, 2 Des 2026: „Mesin artikel pakai api key gratis yg ada atau di CF yg baru, tp pastikan mengikuti
 *   aturan gratisnya, bergantian aja klo api key yg satu habis … kumpulin semua api key, save di R2 CF baru, dan sambung
 *   semuanya“): teks lewat kolam kunci gratis (kolam-ai.mjs — Groq, OpenRouter :free, NVIDIA NIM, Gemini, GitHub Models,
 *   bergantian; kunci di R2 privat akun baru), foto lewat Workers AI. Kedua akun Cloudflare hanya memakai jatah gratis
 *   harian (maks. 9.000 dari 10.000 neuron, pemakaian NYATA dari GraphQL `aiInferenceAdaptiveGroups` + perkiraan putaran
 *   ini) — angka lebih besar dari luar dipotong ke 9.000, jadi tidak pernah ada tagihan AI.
 * - Per artikel: rencana → isi panjang (≥ 1.500 kata, Jerman ≥ 1.350) → edisi Inggris lengkap (situs berbahasa lain) →
 *   foto FLUX (webp 1200×675) → tulis berkas + salinan di R2 (`ulyah-media/situs/<domain>/…`) → dikirim ke main per
 *   KIRIM_TIAP artikel dan deploy-sites.yml dipicu untuk situs itu, jadi artikel tayang tanpa menunggu.
 * - Melengkapi artikel lama: foto untuk yang belum punya, edisi Inggris untuk yang belum punya.
 * - Tanggal = hari artikel benar-benar tayang (aturan tanggal jujur check.mjs). Tanpa D1.
 * - `--uji`: satu artikel lengkap (tidak disimpan ke git) → kata, detik, neuron NYATA (GraphQL), cek baca-ulang R2.
 * - HARIAN (pemilik, 8 Des 2026: „minimal 1 Artikel per hari di setiap domain … bahasa Inggris dengan tema mengikuti tema
 *   website nya, minimal 2000 kata … berjalan hanya jika jatah gratis masih tersedia dan stop jika quota gratis habis dan
 *   aktif lg jika quota gratis ada lagi“): tiap putaran, situs yang belum mendapat artikel hari ini didahulukan (yang
 *   artikel terbarunya paling lama lebih dulu). Naskah induk berbahasa Inggris ≥ 2.000 kata ditulis Workers AI (akun baru,
 *   model hemat MODEL_HARIAN); situs berbahasa lain mendapat edisi bahasanya (terjemahan lengkap) sebagai artikel asli
 *   dan naskah Inggris sebagai edisi /en/. Foto lewat jatah gratis akun lama dulu, lalu akun baru (aturan 2 Des).
 *   Setelah semua situs kebagian, sisa jatah dipakai melengkapi foto/edisi Inggris dan artikel tambahan.
 * - Buku neuron bersama di R2 (`mesin/neuron/<tanggal>.json`): pemakaian tercatat setelah tiap panggilan, jadi putaran
 *   berikutnya tidak tertipu GraphQL yang terlambat beberapa menit (8 Des: job paralel sempat membaca „0“ bersamaan).
 *   Satu job saja (tanpa matriks) — satu anggaran, tidak pernah dibagi diam-diam. Galat 4006 = jatah habis → berhenti.
 */
import { judulKembar } from "./lib/judul.mjs";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, appendFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { r2Get, r2Put, kunciArtikel, kunciGambar } from "./r2-gambar.mjs";
import { ambilBerkasKolam, muatKolam, buatPemutar } from "./kolam-ai.mjs";

const SITES = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARG = new Set(process.argv.slice(2));
const TARGET = Number(process.env.TARGET_ARTIKEL || 500);
/** Jatah gratis Workers AI 10.000 neuron/akun/hari — mesin berhenti di 9.000 (tidak pernah melewati gratis). */
const BEBAS = 9000;
const BATAS = { baru: Math.min(Number(process.env.BATAS_NEURON || BEBAS), BEBAS), lama: Math.min(Number(process.env.BATAS_LAMA || BEBAS), BEBAS) };
const MAKS = Number(process.env.MAKS_ARTIKEL || 100_000);
const MENIT = Number(process.env.MENIT || 150);
const KIRIM_TIAP = Number(process.env.KIRIM_TIAP || 8);
const MODEL = process.env.MODEL_ARTIKEL || "@cf/mistralai/mistral-small-3.1-24b-instruct";
const MODEL_FOTO = "@cf/black-forest-labs/flux-1-schnell";
const NEURON_FOTO = 230; // nyata ±221/gambar (tagihan Nov 2026, 8 langkah); kini 4 langkah — tetap dihitung 230 demi aman
const LANGKAH_FOTO = 4; // FLUX.1 schnell disuling untuk 1–4 langkah
const MODEL_HARIAN = process.env.MODEL_HARIAN || "@cf/google/gemma-4-26b-a4b-it";
const MIN_KATA_HARIAN = 2000;
const HARIAN = process.env.HARIAN !== "0";
const HANYA = (process.env.SITUS || "").split(",").map((s) => s.trim()).filter(Boolean);
/** Neuron per 1 juta token (harga Workers AI / $0,011 per 1.000 neuron), dibulatkan ke atas ±10 % agar rem aman. */
const TARIF = {
  "@cf/google/gemma-4-26b-a4b-it": [10_000, 30_000],
  "@cf/mistralai/mistral-small-3.1-24b-instruct": [35_100, 55_500],
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast": [29_300, 225_300],
  "@cf/meta/llama-3.1-8b-instruct-fast": [4_500, 38_400],
  "@cf/openai/gpt-oss-120b": [35_000, 75_000],
  "@cf/openai/gpt-oss-20b": [20_000, 30_000],
};
const AKUN = [
  ["baru", process.env.AI_BARU_ACCOUNT_ID, process.env.AI_BARU_API_KEY, process.env.AI_BARU_EMAIL],
  ["lama", process.env.AI_LAMA_ACCOUNT_ID, process.env.AI_LAMA_API_KEY, process.env.AI_LAMA_EMAIL],
].filter((a) => a[1] && a[2] && a[3] && BATAS[a[0]] > 0).map(([nama, acc, key, email]) => ({ nama, acc, key, email, batas: BATAS[nama], nyata: 0, kini: 0, habis: false }));
// Penulis Mitra (pemilik, 22 Des 2026: „worker nya aja yg lu kirim kaya axto.io“): Worker di akun Cloudflare lain (th) yang
// menulis & melukis dengan jatah GRATIS akunnya sendiri. Alamatnya dari secret PENULIS_MITRA (boleh beberapa, dipisah koma
// atau spasi); tidak pernah dicetak. Job ini membuktikan dirinya dengan token OIDC GitHub (audience "penulis-mitra"), jadi
// tidak ada kunci yang dibagi. Worker berhenti sendiri di 9.000 neuron/hari dan melaporkan pemakaian NYATA lewat /jatah.
for (const [i, url] of (process.env.PENULIS_MITRA || "").split(/[\s,]+/).filter((u) => /^https:\/\/[^\s/]+$/.test(u.replace(/\/+$/, ""))).entries()) {
  AKUN.push({ nama: `mitra${i + 1}`, url: url.replace(/\/+$/, ""), batas: BEBAS, nyata: 0, kini: 0, habis: false, mitra: true });
}
// Pelukis Mitra (pemilik, 23 Des 2026: „Bikin aja lg pelukis Mitra nya, untuk design gambar/animasi di artikel yg bagus dan
// bermanfaat buat artikel, pake worker ai yg nganggur aja“): Worker yang sama di akun Cloudflare yang menganggur (axto.dev),
// dari secret PELUKIS_MITRA, hanya untuk gambar artikel dan selalu didahulukan untuk gambar. Alamat yang juga ada di
// PENULIS_MITRA tidak dihitung dua kali (satu akun = satu jatah gratis).
{
  const sudah = new Set(AKUN.filter((a) => a.url).map((a) => a.url));
  for (const [i, url] of (process.env.PELUKIS_MITRA || "").split(/[\s,]+/).map((u) => u.replace(/\/+$/, "")).filter((u) => /^https:\/\/[^\s/]+$/.test(u) && !sudah.has(u)).entries()) {
    AKUN.push({ nama: `pelukis${i + 1}`, url, batas: BEBAS, nyata: 0, kini: 0, habis: false, mitra: true, pelukis: true });
    sudah.add(url);
  }
}
// Mesin lokal di Kaggle (pemilik, 25 Des 2026: „pastiin pembuatan artikel menggunakan kaggle baik gpu/CPU“).
// MESIN_LOKAL = alamat ollama di mesin yang sama: semua naskah dari model lokal, tanpa kunci apa pun, tanpa R2, tanpa
// git push. Foto diantre ke ANTRE_FOTO (dilukis sesudahnya); job GitHub yang mengunggah dan mengirim hasilnya.
const LOKAL = (process.env.MESIN_LOKAL || "").replace(/\/+$/, "");
const MODEL_LOKAL = process.env.MODEL_LOKAL || "gemma4:26b";
if (LOKAL) AKUN.splice(0, AKUN.length, { nama: "lokal", lokal: true, batas: Number.POSITIVE_INFINITY, nyata: 0, kini: 0, habis: false });
const penulis = (a) => (a.nama === "baru" || a.mitra || a.lokal) && !a.pelukis;
async function tanyaLokal(messages, max_tokens) {
  // node:http, bukan fetch: di CPU satu jawaban bisa lebih lama dari batas 300 detik bawaan fetch.
  const { request } = await import("node:http");
  const { status, isi } = await new Promise((ok, gagal) => {
    const req = request(`${LOKAL}/api/chat`, { method: "POST", headers: { "content-type": "application/json" } }, (res) => {
      let d = ""; res.setEncoding("utf8"); res.on("data", (c) => { d += c; }); res.on("end", () => ok({ status: res.statusCode, isi: d }));
    });
    req.setTimeout(3_600_000, () => req.destroy(new Error("model lokal: batas waktu")));
    req.on("error", gagal);
    req.end(JSON.stringify({ model: MODEL_LOKAL, messages, stream: false, think: false, options: { num_predict: max_tokens, temperature: 0.6 } }));
  });
  let j = {}; try { j = JSON.parse(isi); } catch { /* bukan JSON */ }
  const teks = String(j.message?.content ?? "").replace(/<think>[\s\S]*?<\/think>/gi, "");
  if (status !== 200 || !teks.trim()) throw new Error(`${MODEL_LOKAL}: ${String(j.error ?? `jawaban kosong (HTTP ${status})`).slice(0, 160)}`);
  return { teks, masuk: Number(j.prompt_eval_count ?? 0), keluar: Number(j.eval_count ?? 0) };
}
let tokenOidc = { nilai: "", sampai: 0 };
async function oidc() {
  if (tokenOidc.nilai && Date.now() < tokenOidc.sampai) return tokenOidc.nilai;
  const u = process.env.ACTIONS_ID_TOKEN_REQUEST_URL, t = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
  if (!u || !t) throw new Error("tidak ada token identitas di job ini (permissions: id-token: write)");
  const r = await fetch(`${u}&audience=penulis-mitra`, { headers: { Authorization: `bearer ${t}` }, signal: AbortSignal.timeout(30_000) });
  const j = await r.json().catch(() => ({}));
  if (!j.value) throw new Error(`token identitas ${r.status}`);
  tokenOidc = { nilai: j.value, sampai: Date.now() + 4 * 60_000 };
  return j.value;
}
/** Alamat dan kepala panggilan Workers AI: akun sendiri lewat REST Cloudflare, mitra lewat Worker-nya (OIDC). */
async function panggilAI(a, model, body, ms) {
  const url = a.url ? `${a.url}/ai/run/${model}` : `https://api.cloudflare.com/client/v4/accounts/${a.acc}/ai/run/${model}`;
  const headers = a.url ? { Authorization: `Bearer ${await oidc()}`, "content-type": "application/json" } : { "X-Auth-Email": a.email, "X-Auth-Key": a.key, "content-type": "application/json" };
  return fetch(url, { method: "POST", headers, body: JSON.stringify(body), signal: AbortSignal.timeout(ms) });
}
const BAHASA = { de: "German", es: "Spanish (Spain)", en: "English", fr: "French", id: "Indonesian (Bahasa Indonesia, natural and standard, addressing the reader as \"Anda\")" };
const LANJUT = { de: "Passend dazu", es: "También te puede interesar", en: "Keep reading", fr: "À lire aussi", id: "Baca juga" };
const MIN_KATA = (lang) => (lang === "de" ? 1350 : 1500);
const LANTAI_EN = (lang) => (lang === "de" ? 0.95 : 0.85); // check.mjs: ≥ 90 % (de) / 78 % (es) — dengan cadangan
const LARANGAN = /\d+(?:[.,]\d+)?\s?%|€|\$|£|laut (?:einer|neuer|aktueller) Studie|Studien (?:zeigen|belegen)|según (?:un|varios) estudios?|los estudios (?:demuestran|muestran)|studies (?:show|have shown)|according to (?:a|one) (?:study|survey)/i;
const t0 = Date.now();
const log = (s) => console.log(s);
const jeda = (ms) => new Promise((r) => setTimeout(r, ms));
const hariIni = () => new Date().toISOString().slice(0, 10);

// ───────────────────────────── rem biaya (GraphQL pemakaian nyata) ─────────────────────────────
async function neuronHariIni(a) {
  if (a.url) {
    const r = await fetch(`${a.url}/jatah`, { headers: { Authorization: `Bearer ${await oidc()}` }, signal: AbortSignal.timeout(30_000) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || typeof j.terpakai !== "number") throw new Error(`jatah ${a.nama}: ${r.status}`);
    return j.terpakai;
  }
  const q = "query($acc:String!,$d:Date!){viewer{accounts(filter:{accountTag:$acc}){aiInferenceAdaptiveGroups(limit:1000,filter:{date:$d}){sum{totalNeurons}}}}}";
  const r = await fetch("https://api.cloudflare.com/client/v4/graphql", { method: "POST", headers: { "X-Auth-Email": a.email, "X-Auth-Key": a.key, "content-type": "application/json" }, body: JSON.stringify({ query: q, variables: { acc: a.acc, d: hariIni() } }), signal: AbortSignal.timeout(30_000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.errors?.length || !j.data) throw new Error(`GraphQL ${a.nama}: ${r.status} ${j.errors?.[0]?.message ?? ""}`);
  const g = j.data.viewer?.accounts?.[0]?.aiInferenceAdaptiveGroups ?? [];
  return g.reduce((n, x) => n + Number(x.sum?.totalNeurons ?? 0), 0);
}
const perkiraan = (model, masuk, keluar) => { const [i, o] = TARIF[model] ?? [60_000, 250_000]; return (masuk * i + keluar * o) / 1e6; };
/** Teks hanya di akun baru; foto boleh di jatah gratis akun lama dulu (aturan 2 Des), lalu akun baru. */
const urutFoto = (a) => (a.pelukis ? 0 : a.nama === "lama" ? 1 : a.mitra ? 2 : 3);
function akunBebas(butuh, jenis = "teks") {
  // teks: akun baru dan Penulis Mitra (akun lama hanya foto, aturan 2 Des); foto: akun lama dulu, lalu mitra, lalu akun baru.
  const urut = jenis === "foto" ? [...AKUN].sort((p, r) => urutFoto(p) - urutFoto(r)) : AKUN.filter((a) => penulis(a)).sort((p, r) => (r.mitra ? 1 : 0) - (p.mitra ? 1 : 0));
  for (const a of urut) if (!a.habis && a.nyata + a.kini + butuh <= a.batas) return a;
  return null;
}
const sisaNeuron = (jenis = "teks") => (jenis === "foto" ? AKUN : AKUN.filter(penulis)).reduce((n, a) => n + (a.habis ? 0 : Math.max(0, a.batas - a.nyata - a.kini)), 0);
// buku neuron bersama (R2): pemakaian tercatat walau GraphQL terlambat, dan putaran berikutnya membacanya
const kunciBuku = (d = hariIni()) => `mesin/neuron/${d}.json`;
async function bacaBuku(d = hariIni()) {
  if (LOKAL) return {};
  const b = await r2Get(kunciBuku(d)).catch(() => null);
  try { return b ? JSON.parse(b.toString("utf8")) : {}; } catch { return {}; }
}
async function tulisBuku() {
  if (ARG.has("--uji") || LOKAL) return;
  const d = hariIni();
  const buku = await bacaBuku(d);
  for (const a of AKUN) if (a.hari === d) buku[a.nama] = Math.round(Math.max(Number(buku[a.nama] || 0), a.nyata + a.kini, a.habis4006 ? a.batas : 0));
  buku.diperbarui = new Date().toISOString();
  await r2Put(kunciBuku(d), JSON.stringify(buku), "application/json").catch((e) => log(`  ! buku neuron: ${String(e.message).slice(0, 120)}`));
}
async function segarkan() {
  if (LOKAL) return;
  const d = hariIni();
  const buku = await bacaBuku(d);
  for (const a of AKUN) {
    if (a.hari !== d) { a.hari = d; a.nyata = 0; a.kini = 0; a.habis = false; a.habis4006 = false; } // hari baru UTC = jatah baru
    try { const n = await neuronHariIni(a); a.nyata = Math.max(n, Number(buku[a.nama] || 0), a.nyata + a.kini); a.kini = 0; } catch (e) { a.habis = true; log(`- akun ${a.nama}: pemakaian tidak terbaca (${String(e.message).slice(0, 120)}) — tidak dipakai demi aman`); }
  }
  await tulisBuku();
}

// ───────────────────────────── kolam kunci gratis ─────────────────────────────
let PUTAR = null;
/** Akun semu untuk teks lewat kolam saat jatah Workers AI habis — tidak pernah dipakai untuk memanggil Workers AI. */
const TANPA_AKUN = { nama: "kolam", nyata: Number.POSITIVE_INFINITY, kini: 0, batas: 0 };
async function siapkanKolam() {
  if (LOKAL) return;
  const berkas = await ambilBerkasKolam().catch(() => null);
  const kolam = await muatKolam({ berkas, githubToken: process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "", log });
  PUTAR = kolam.length ? buatPemutar(kolam, { log }) : null;
}

// ───────────────────────────── Workers AI ─────────────────────────────
async function tanya(a, model, messages, max_tokens, { kolam = true } = {}) {
  if (LOKAL) return tanyaLokal(messages, max_tokens);
  // teks: kolam kunci gratis dulu (bergantian); Workers AI hanya bila semua kunci beristirahat DAN jatah gratisnya cukup.
  // Naskah induk harian (kolam:false) selalu lewat Workers AI.
  if (PUTAR && kolam) { const h = await PUTAR.tanya(messages, max_tokens); if (h) return h; }
  if (!a || a.nyata + a.kini + 400 > a.batas) throw new Error("semua kunci gratis sedang beristirahat dan jatah gratis Workers AI hari ini hampir habis");
  const r = await panggilAI(a, model, /gpt-oss/.test(model) ? { input: messages, max_output_tokens: max_tokens, reasoning: { effort: "low" } } : { messages, max_tokens, temperature: 0.6, ...(/gemma-4/.test(model) ? { chat_template_kwargs: { enable_thinking: false } } : {}) }, 240_000);
  const j = await r.json().catch(() => ({}));
  if (!j.success) {
    const m = (j.errors ?? []).map((e) => `${e.code} ${e.message}`).join("; ") || `HTTP ${r.status}`;
    if (/4006|daily free allocation|neurons/i.test(m)) { a.habis = true; a.habis4006 = true; }
    throw new Error(`${model} (${a.nama}): ${m.slice(0, 200)}`);
  }
  // bentuk jawaban berbeda per model: teks, objek JSON (llama), atau format Responses (gpt-oss: hanya item "message",
  // bukan penalaran)
  const res = j.result ?? {};
  let teks = res.response ?? res.choices?.[0]?.message?.content ?? (Array.isArray(res.output) ? res.output.filter((o) => o.type === "message").flatMap((o) => (o.content ?? []).map((c) => c.text ?? "")).join("") : "");
  if (teks && typeof teks === "object") teks = JSON.stringify(teks);
  teks = String(teks ?? "").replace(/<think>[\s\S]*?<\/think>/gi, "");
  const u = res.usage ?? {};
  const masuk = Number(u.prompt_tokens ?? u.input_tokens ?? 0) || Math.ceil(JSON.stringify(messages).length / 3.2);
  const keluar = Number(u.completion_tokens ?? u.output_tokens ?? 0) || Math.ceil(teks.length / 3.2);
  a.kini += perkiraan(model, masuk, keluar);
  if (!teks.trim()) {
    // model berpikir menghabiskan seluruh token, atau jawaban terpotong: katakan apa adanya (neuron tetap dihitung di atas)
    const m = res.choices?.[0];
    throw new Error(`${model} (${a.nama}): jawaban kosong (finish=${m?.finish_reason ?? "?"}, token keluar=${keluar}/${max_tokens}, penalaran=${m?.message?.reasoning_content || m?.message?.reasoning ? "ada" : "tidak"})`);
  }
  return { teks, masuk, keluar };
}

let sharp = null;
async function muatSharp() {
  if (sharp) return sharp;
  try { sharp = (await import("sharp")).default; } catch {
    sharp = createRequire(join(process.env.SHARP_DIR || "/tmp/sharp", "x.js"))("sharp");
  }
  return sharp;
}
/** Foto FLUX → webp 1200×675. Gambar hitam/kosong ditolak dan diulang sekali. */
async function foto(a, prompt) {
  let galat = "";
  for (let i = 0; i < 2; i += 1) {
    const r = await panggilAI(a, MODEL_FOTO, { prompt, steps: LANGKAH_FOTO }, 120_000).catch((e) => ({ json: async () => ({ errors: [{ message: e.message }] }) }));
    const j = await r.json().catch(() => ({}));
    a.kini += NEURON_FOTO;
    const b64 = j.result?.image;
    if (!b64) { galat = (j.errors ?? []).map((e) => `${e.code ?? ""} ${e.message}`).join("; "); if (/4006|daily free allocation/i.test(galat)) { a.habis = true; a.habis4006 = true; break; } continue; }
    const mentah = Buffer.from(b64, "base64");
    if (mentah.length < 30_000) { galat = `gambar kosong (${mentah.length} B)`; continue; }
    const s = await muatSharp();
    return await s(mentah).resize(1200, 675, { fit: "cover", position: "attention" }).webp({ quality: 72 }).toBuffer();
  }
  throw new Error(`foto gagal: ${galat.slice(0, 160)}`);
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
const q = (v) => `"${String(v).replace(/"/g, "'").replace(/\s+/g, " ").trim()}"`;
function bacaDir(dir) {
  return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => ({ file: f, slug: f.replace(/\.md$/, ""), ...frontmatter(readFileSync(join(dir, f), "utf8")) })) : [];
}
function situs() {
  return readdirSync(SITES).filter((d) => d !== "_engine" && existsSync(join(SITES, d, "site.json"))).map((d) => {
    const site = JSON.parse(readFileSync(join(SITES, d, "site.json"), "utf8"));
    const dir = join(SITES, d, "content", "articles");
    const enDir = join(SITES, d, "content", "en", "articles");
    const dwi = Boolean(site.en) && site.lang !== "en";
    return { d, site, dir, enDir, dwi, artikel: bacaDir(dir), en: dwi ? bacaDir(enDir) : [] };
  });
}
/** Semua tautan luar yang dicatat sebuah artikel (sources yang diperiksa manusia + bacaan lanjutan). */
const tautan = (d) => ["sources", "bacaan"].flatMap((k) => (Array.isArray(d[k]) ? d[k] : []));
const slugify = (s) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").split("-").slice(0, 8).join("-");
function jsonDari(teks) {
  const bersih = String(teks ?? "").replace(/<think>[\s\S]*?<\/think>/gi, "").replace(/```(?:json)?/gi, "");
  const awal = bersih.indexOf("{");
  const cuplik = (dari) => bersih.slice(dari, dari + 160).replace(/\s+/g, " ");
  if (awal < 0) throw new Error(`jawaban bukan JSON: «${cuplik(0)}»`);
  // objek pertama yang seimbang (kurung di dalam string tidak dihitung); teks sesudahnya diabaikan
  let dalam = 0, str = false, esc = false;
  for (let i = awal; i < bersih.length; i += 1) {
    const c = bersih[i];
    if (str) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') str = false; continue; }
    if (c === '"') str = true;
    else if (c === "{") dalam += 1;
    else if (c === "}") { dalam -= 1; if (dalam === 0) return JSON.parse(bersih.slice(awal, i + 1)); }
  }
  throw new Error(`JSON terpotong: «${cuplik(awal)}»`);
}
/** Sisipkan / ganti baris frontmatter (kunci sederhana) tanpa menyentuh isi. */
function setFM(md, kunci, nilai) {
  const [, kepala, isi] = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(md) ?? [null, "", md];
  const baris = kepala.split("\n").filter((l) => !new RegExp(`^${kunci}:`).test(l));
  baris.push(`${kunci}: ${nilai}`);
  return `---\n${baris.join("\n")}\n---\n${isi}`;
}

const ATURAN = [
  "Rules you must always follow:",
  "- Original, accurate, genuinely useful, practical content for real readers; explain the why and the how with concrete steps, examples, common mistakes and what to do instead.",
  "- Every paragraph must add new information. Never restate the title, never repeat an idea in other words, never pad.",
  "- NEVER invent statistics, percentages, prices, dates, quotes, named studies, named experts, brands or product claims. No first-person stories presented as real.",
  "- No medical, legal or financial promises; for health or safety topics recommend asking a qualified professional.",
  "- No clickbait, no filler, no lists of more than 7 bullets, no emoji, no HTML.",
  "- Markdown only: paragraphs, '## ' headings exactly as given, optional '### ' sub-headings, short bullet lists.",
];
function sistem(s) {
  const lang = BAHASA[s.site.lang] ?? s.site.lang;
  const contoh = s.artikel.map((a) => a.body).find((b) => kata(b) > 300)?.slice(0, 900) ?? "";
  return [
    `You are the senior editor of ${s.site.name} (${s.site.domain}), "${s.site.tagline ?? ""}": ${s.site.description ?? ""}`,
    `Write ONLY in ${lang}, in a natural, warm, expert human magazine style that matches this sample from the site (same form of address, tone and rhythm):\n<<<\n${contoh}\n>>>`,
    ...ATURAN,
  ].join("\n");
}
/** Kategori yang paling sedikit isinya: artikel baru mengisinya lebih dulu, supaya tidak ada topik yang kosong (28 Des 2026). */
const sepi = (s) => (s.site.categories ?? []).map((c, i) => [s.artikel.filter((x) => x.data.category === c.slug).length, i, c]).sort((p, r) => p[0] - r[0] || p[1] - r[1])[0]?.[2];
/** Penulis naskah induk harian: bahasa Inggris, tema & nada situs. */
function sistemEn(s) {
  const contoh = (s.site.lang === "en" ? s.artikel : s.en).map((a) => a.body).find((b) => kata(b) > 300)?.slice(0, 900) ?? "";
  return [
    `You are the senior editor of ${s.site.name} (${s.site.domain}), "${s.site.tagline ?? ""}": ${s.site.description ?? ""}`,
    `Write ONLY in natural, fluent English for international readers, in a warm, expert human magazine style${contoh ? ` that matches this sample from the site (tone and rhythm):\n<<<\n${contoh}\n>>>` : "."}`,
    ...ATURAN,
  ].join("\n");
}

async function satuArtikel(s, a) {
  const lang = s.site.lang;
  const topik = sepi(s);
  const judul = s.artikel.map((x) => `- ${x.data.title}`).slice(-400).join("\n");
  const sys = { role: "system", content: sistem(s) };
  // 1) rencana
  const r1 = await tanya(a, MODEL, [sys, { role: "user", content: `Plan ONE new long-form article for ${s.site.domain} on a specific, useful topic the site has NOT covered yet. Existing titles (do not repeat or closely paraphrase any; pick a clearly different subject or angle):\n${judul}\n\nIt must clearly belong to this category of the site:\n${topik?.slug}: ${topik?.name} — ${topik?.description ?? ""}\n\nReturn ONLY JSON: {"title": "...", "description": "one sentence, 140-160 characters", "category": "<one category slug>", "sections": [{"heading": "...", "notes": "what this section must cover"}]} with exactly 8 sections; the last one is a practical conclusion. Title and headings in ${BAHASA[lang] ?? lang}.` }], 900);
  const rencana = jsonDari(r1.teks);
  if (!rencana.title || !Array.isArray(rencana.sections) || rencana.sections.length < 6) throw new Error("rencana tidak lengkap");
  const norm = (t) => String(t).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  if (s.artikel.some((x) => norm(x.data.title) === norm(rencana.title))) throw new Error(`judul sudah ada: ${rencana.title}`);
  { const k = judulKembar(rencana.title, [...s.artikel, ...(s.en || [])].map((x) => x.data.title)); if (k) throw new Error(`judul kembar dengan "${k}": ${rencana.title}`); }
  const kat = topik?.slug;
  const garis = rencana.sections.map((x, i) => `${i + 1}. ${x.heading} — ${x.notes ?? ""}`).join("\n");
  // 2) isi: tiga bagian (pengantar + bagian 1–3, 4–6, 7–8)
  const isi = [];
  for (const [dari, sampai, pengantar] of [[0, 3, true], [3, 6, false], [6, rencana.sections.length, false]]) {
    const bagian = rencana.sections.slice(dari, sampai);
    if (!bagian.length) continue;
    const minta = `${pengantar ? "Write the introduction (two paragraphs, about 180 words, NO heading) and then " : "Write "}these sections of the article "${rencana.title}" — about 260 words each, starting each with its heading line exactly as given:\n${bagian.map((x) => `## ${x.heading}\n(${x.notes ?? ""})`).join("\n")}\n\nFull outline for context:\n${garis}\n\nDo not write any other section, title or conclusion.`;
    let teks = (await tanya(a, MODEL, [sys, { role: "user", content: minta }], 2200)).teks.trim();
    if (LARANGAN.test(teks)) teks = (await tanya(a, MODEL, [sys, { role: "user", content: `${minta}\n\nIMPORTANT: no percentages, prices, currency amounts, statistics or references to studies.` }], 2200)).teks.trim();
    isi.push(teks.replace(/^#\s.*\n/m, ""));
  }
  let body = isi.join("\n\n").replace(/\n{3,}/g, "\n\n");
  body = body.split("\n").map((ln) => (LARANGAN.test(ln) ? ln.split(/(?<=[.!?])\s+/).filter((k) => !LARANGAN.test(k)).join(" ") : ln)).join("\n");
  const teman = s.artikel.filter((x) => x.data.category === kat && x.data.title).slice(-3);
  if (teman.length) body += `\n\n**${LANJUT[lang] ?? "Keep reading"}:** ${teman.map((x) => `[${x.data.title}](${s.site.paths?.article ?? "/"}${x.slug}/)`).join(" · ")}`;
  const n = kata(body);
  if (n < MIN_KATA(lang)) throw new Error(`terlalu pendek (${n} kata)`);
  // Tautan dari artikel lain di situs ini (kategori sama dulu) — mesin tidak mengarang URL. Penulis AI TIDAK membacanya,
  // jadi disimpan sebagai "bacaan" (bacaan lanjutan), bukan "sources": pembaca tidak boleh dikira artikel ini bersumber darinya.
  const hit = new Map();
  for (const x of s.artikel) for (const src of tautan(x.data)) hit.set(src, (hit.get(src) ?? 0) + (x.data.category === kat ? 10 : 1));
  const sumber = [...hit.entries()].sort((p, r) => r[1] - p[1]).slice(0, 3).map(([src]) => src);
  let slug = slugify(rencana.title);
  const ada = new Set(s.artikel.map((x) => x.slug));
  for (let i = 2; ada.has(slug); i += 1) slug = `${slugify(rencana.title)}-${i}`;
  const md = `---\ntitle: ${q(rencana.title)}\ndescription: ${q(rencana.description ?? "")}\ncategory: ${kat}\ndate: ${hariIni()}\n${sumber.length ? `bacaan:\n${sumber.map((x) => `  - ${x}`).join("\n")}\n` : ""}---\n${body.trim()}\n`;
  return { slug, md, kata: n, judul: rencana.title, deskripsi: rencana.description ?? "", body: body.trim() };
}

/** Edisi Inggris lengkap (bukan ringkasan): judul + deskripsi (JSON), isi per potongan bagian. */
async function terjemah(s, a, asli) {
  const dari = BAHASA[s.site.lang] ?? s.site.lang;
  const fm = frontmatter(asli.md ?? readFileSync(join(s.dir, asli.file), "utf8"));
  const sys = { role: "system", content: `You are a professional translator for ${s.site.name}. Translate from ${dari} into natural, fluent, idiomatic English for international readers. Translate EVERYTHING in full — never summarise, shorten, skip or add content. Keep the Markdown exactly: '## ' and '### ' headings, bullet lists, **bold**, *italics*, and links [text](url) with the URL unchanged (translate only the link text). Output only the translation.` };
  const kepala = jsonDari((await tanya(a, MODEL, [sys, { role: "user", content: `Translate and return ONLY JSON {"title": "...", "description": "..."} (description 120-180 characters):\n${JSON.stringify({ title: fm.data.title, description: fm.data.description })}` }], 400)).teks);
  // potong per judul bagian, ±600 kata per potongan
  const blok = fm.body.split(/\n(?=## )/);
  const potong = [];
  for (const b of blok) { if (potong.length && kata(potong.at(-1)) + kata(b) < 650) potong[potong.length - 1] += `\n${b}`; else potong.push(b); }
  // alamat tautan dilindungi (1 Des 2026: model sempat menerjemahkan slug di dalam URL → tautan internal rusak)
  const url = [];
  const lindungi = (s) => s.replace(/\]\(([^)\s]+)\)/g, (m, u) => `](§${url.push(u) - 1}§)`);
  const pulihkan = (s) => s.replace(/\]\(\s*§(\d+)§\s*\)/g, (m, i) => `](${url[Number(i)]})`);
  const hasil = [];
  for (const p0 of potong) {
    const p = lindungi(p0);
    let t = (await tanya(a, MODEL, [sys, { role: "user", content: p }], 2400)).teks.trim();
    if (kata(t) < kata(p) * 0.8) t = (await tanya(a, MODEL, [sys, { role: "user", content: `${p}\n\n(Translate the WHOLE text above — every paragraph and every list item.)` }], 2400)).teks.trim();
    hasil.push(pulihkan(t.replace(/^```(?:markdown)?\n?|```$/g, "").trim()));
  }
  const body = hasil.join("\n\n").replace(/\n{3,}/g, "\n\n");
  if (kata(body) < kata(fm.body) * LANTAI_EN(s.site.lang)) throw new Error(`terjemahan terlalu pendek (${kata(body)}/${kata(fm.body)} kata)`);
  let desk = String(kepala.description ?? "").trim();
  if (desk.length < 70 || desk.length > 200) desk = `${desk.slice(0, 196).replace(/\s+\S*$/, "")}…`;
  if (desk.length < 70) throw new Error("deskripsi Inggris terlalu pendek");
  const norm = (t) => String(t).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  if (s.en.some((x) => norm(x.data.title) === norm(kepala.title))) kepala.title = `${kepala.title} (${s.site.name})`;
  let slug = slugify(kepala.title);
  const ada = new Set(s.en.map((x) => x.data.slug));
  for (let i = 2; ada.has(slug); i += 1) slug = `${slugify(kepala.title)}-${i}`;
  return { slug, title: String(kepala.title).trim(), description: desk, body };
}

/** Foto artikel: dibuat sekali, disimpan di R2 (kunci per situs) + public/img untuk build di runner ini. */
async function fotoArtikel(s, a, slug, judulEn, deskEn) {
  // Gambar yang membantu pembaca: subjek utama artikel ditampilkan jelas (benda, tempat atau langkah yang dibahas),
  // bukan suasana umum.
  const prompt = s.site.photoStyle === "nft"
    // Pemilik, 24 Des 2026: „setiap artikel bikin fotonya2 bikin seperti foto NFT jgn foto anak2“
    ? `A premium one-of-a-kind digital collectible artwork, in the style of gallery-quality 1/1 NFT art, illustrating an article titled "${judulEn}". ${deskEn} Show the article's subject as a striking stylised scene or object: bold composition, luminous colour, intricate detail, rich texture, elegant lighting. No people, no children, no faces, no text, no letters, no numbers, no logos, no watermark.`
    : `Editorial magazine photograph for an article titled "${judulEn}". ${deskEn} Show the article's main subject clearly and concretely, the way a helpful guide would picture it: the actual object, place or hands-on step the reader is learning about, in a real setting. Realistic, natural light, sharp focus, rich detail, clean uncluttered composition, no text, no letters, no words, no logos, no watermark.`;
  const berkas = `${slug}.webp`;
  if (LOKAL) {
    // SDXL di Kaggle hanya membaca ±77 token, dan judul dalam tanda kutip sering muncul sebagai tulisan di gambar.
    // Jadi notebook mendapat versi pendek: subjek lebih dulu, tanpa kata "titled", gaya situs di belakangnya.
    const subjek = String(judulEn).replace(/["“”]/g, "").replace(/(\s*[:|]\s*|\s+[–—-]\s+).*$/, "").slice(0, 110);
    const pendek = s.site.photoStyle === "nft"
      ? `${subjek}, gallery-quality digital collectible artwork, stylised scene, luminous colour, intricate detail, elegant lighting, no people`
      : `${subjek}, editorial photograph, real setting, natural light, sharp focus, rich detail, clean composition`;
    appendFileSync(process.env.ANTRE_FOTO, `${JSON.stringify({ ke: join(SITES, s.d, "public", "img", berkas), prompt, pendek })}\n`);
    return { image: `/img/${berkas}`, alt: judulEn };
  }
  const bytes = await foto(a, prompt);
  await r2Put(kunciGambar(s.d, berkas), bytes, "image/webp");
  const pub = join(SITES, s.d, "public", "img");
  mkdirSync(pub, { recursive: true });
  writeFileSync(join(pub, berkas), bytes);
  return { image: `/img/${berkas}`, alt: judulEn };
}

// ───────────────────────────── kirim ke main + deploy ─────────────────────────────
let antreKirim = new Set();
let sejakKirim = Date.now();
function git(...args) { return execFileSync("git", args, { stdio: "pipe" }).toString(); }
function kirim(alasan) {
  if (ARG.has("--uji") || LOKAL || !antreKirim.size) return;
  const daftar = [...antreKirim];
  // jalur relatif dari akar repo: sites/<d> di ulyah.com, artikel/<d> di repo lain yang memakai mesin ini (th)
  const isi = daftar.map((d) => relative(process.cwd(), join(SITES, d, "content")));
  try {
    git("add", ...isi);
    if (!git("status", "--porcelain", ...isi).trim()) { antreKirim = new Set(); return; }
    git("-c", "user.name=axto-mesin-artikel", "-c", "user.email=mesin-artikel@users.noreply.github.com", "commit", "-qm", `Mesin artikel: ${alasan} (${daftar.join(", ")})`);
    let ok = false;
    for (let i = 1; i <= 8 && !ok; i += 1) {
      try { git("fetch", "-q", "origin", "main"); git("rebase", "-q", "FETCH_HEAD"); git("push", "-q", "origin", "HEAD:main"); ok = true; } catch (e) {
        try { git("rebase", "--abort"); } catch { /* */ }
        execFileSync("sleep", [String(3 * i + Math.floor(Math.random() * 6))]);
      }
    }
    if (!ok) { log(`  ! kirim gagal — dicoba lagi pada kiriman berikutnya`); return; }
    log(`  → terkirim ke main: ${alasan}`);
    antreKirim = new Set(); sejakKirim = Date.now();
    try { execFileSync("gh", ["workflow", "run", process.env.DEPLOY_WORKFLOW || "deploy-sites.yml", "--ref", "main", "-f", `sites=${daftar.join(",")}`], { stdio: "pipe" }); log(`  → deploy dipicu: ${daftar.join(", ")}`); } catch (e) { log(`  ! deploy tidak terpicu: ${String(e.stderr ?? e.message).slice(0, 160)}`); }
  } catch (e) { log(`  ! kirim: ${String(e.stderr ?? e.message).slice(0, 200)}`); }
}
const mungkinKirim = (n) => { if (n % KIRIM_TIAP === 0 || Date.now() - sejakKirim > 12 * 60_000) kirim(`${n} perubahan`); };

// ───────────────────────────── jalan ─────────────────────────────
const waktuHabis = () => Date.now() - t0 > MENIT * 60_000;
async function lengkapi(s, hitung) {
  // edisi Inggris untuk artikel yang belum punya
  if (s.dwi) {
    const sudah = new Set(s.en.map((x) => x.file));
    for (const x of s.artikel.filter((y) => !sudah.has(y.file))) {
      if (waktuHabis()) return;
      const a = PUTAR?.tersedia() ? (akunBebas(0) ?? TANPA_AKUN) : akunBebas(500);
      if (!a) return;
      try {
        const en = await terjemah(s, a, x);
        const md = `---\nslug: ${en.slug}\ntitle: ${q(en.title)}\ndescription: ${q(en.description)}\n${x.data.image ? `image: ${x.data.image}\nimageAlt: ${q(en.title)}\n` : ""}---\n${en.body}\n`;
        mkdirSync(s.enDir, { recursive: true });
        writeFileSync(join(s.enDir, x.file), md);
        await r2Put(kunciArtikel(s.d, "en", x.file), md, "text/markdown; charset=utf-8");
        s.en.push({ file: x.file, slug: x.file.replace(/\.md$/, ""), ...frontmatter(md) });
        antreKirim.add(s.d); hitung.en += 1; mungkinKirim(hitung.en + hitung.foto + hitung.baru);
        log(`  + EN ${s.d}/${x.file} (akun ${a.nama})`);
      } catch (e) { hitung.gagal += 1; log(`  ✗ EN ${s.d}/${x.file}: ${String(e.message).slice(0, 160)}`); }
    }
  }
  // foto untuk artikel yang belum punya
  for (const x of s.artikel.filter((y) => !y.data.image)) {
    if (waktuHabis()) return;
    const a = akunBebas(NEURON_FOTO + 50, "foto");
    if (!a) return;
    try {
      const enx = s.en.find((y) => y.file === x.file);
      const f = await fotoArtikel(s, a, x.slug, enx?.data.title ?? x.data.title, enx?.data.description ?? x.data.description ?? "");
      const p = join(s.dir, x.file);
      writeFileSync(p, setFM(setFM(readFileSync(p, "utf8"), "image", f.image), "imageAlt", q(x.data.title)));
      x.data.image = f.image;
      if (enx) { const pe = join(s.enDir, x.file); writeFileSync(pe, setFM(setFM(readFileSync(pe, "utf8"), "image", f.image), "imageAlt", q(enx.data.title))); enx.data.image = f.image; }
      antreKirim.add(s.d); hitung.foto += 1; mungkinKirim(hitung.en + hitung.foto + hitung.baru);
      log(`  + foto ${s.d}/${x.slug} (akun ${a.nama})`);
    } catch (e) { hitung.gagal += 1; log(`  ✗ foto ${s.d}/${x.slug}: ${String(e.message).slice(0, 160)}`); }
  }
}

async function artikelBaru(s, a, uji = false, af = a) {
  const w0 = Date.now();
  const r = await satuArtikel(s, a);
  let md = r.md;
  let en = null;
  if (s.dwi) en = await terjemah(s, a, { md, file: `${r.slug}.md` });
  const judulEn = en?.title ?? r.judul;
  const f = await fotoArtikel(s, af, uji ? `_uji-${r.slug}` : r.slug, judulEn, en?.description ?? r.deskripsi);
  md = setFM(setFM(md, "image", f.image), "imageAlt", q(r.judul));
  const mdEn = en ? `---\nslug: ${en.slug}\ntitle: ${q(en.title)}\ndescription: ${q(en.description)}\nimage: ${f.image}\nimageAlt: ${q(en.title)}\n---\n${en.body}\n` : null;
  return { ...r, md, mdEn, en, foto: f, detik: Math.round((Date.now() - w0) / 1000) };
}

// ───────────────────────────── harian: naskah induk Inggris ≥ 2.000 kata per situs per hari ─────────────────────────────
/** Terjemahan lengkap (bukan ringkasan) dari satu bahasa ke bahasa lain: judul + deskripsi (JSON), isi per potongan. */
async function alihBahasa(s, a, { title, description, body }, dari, ke) {
  const sys = { role: "system", content: `You are a professional translator for ${s.site.name}. Translate from ${dari} into natural, fluent, idiomatic ${ke} for the readers of ${s.site.domain}, using the site's usual form of address. Translate EVERYTHING in full — never summarise, shorten, skip or add content. Keep the Markdown exactly: '## ' and '### ' headings, bullet lists, **bold**, *italics*. Output only the translation.` };
  const kepala = jsonDari((await tanya(a, MODEL_HARIAN, [sys, { role: "user", content: `Translate and return ONLY JSON {"title": "...", "description": "..."} (description 120-180 characters):\n${JSON.stringify({ title, description })}` }], 400)).teks);
  const potong = [];
  for (const b of body.split(/\n(?=## )/)) { if (potong.length && kata(potong.at(-1)) + kata(b) < 650) potong[potong.length - 1] += `\n${b}`; else potong.push(b); }
  const hasil = [];
  for (const p of potong) {
    let t = (await tanya(a, MODEL_HARIAN, [sys, { role: "user", content: p }], 2600)).teks.trim();
    if (kata(t) < kata(p) * 0.78) t = (await tanya(a, MODEL_HARIAN, [sys, { role: "user", content: `${p}\n\n(Translate the WHOLE text above — every paragraph and every list item.)` }], 2600)).teks.trim();
    hasil.push(t.replace(/^```(?:markdown)?\n?|```$/g, "").trim());
  }
  let desk = String(kepala.description ?? "").trim();
  if (desk.length > 200) desk = `${desk.slice(0, 196).replace(/\s+\S*$/, "")}…`;
  if (desk.length < 70) throw new Error(`deskripsi ${ke} terlalu pendek`);
  return { title: String(kepala.title ?? "").trim(), description: desk, body: hasil.join("\n\n").replace(/\n{3,}/g, "\n\n") };
}

/** Naskah induk Inggris ≥ 2.000 kata (Workers AI), lalu edisi bahasa situs bila situs bukan berbahasa Inggris. */
async function artikelHarian(s, a, af, uji = false, ulang = null) {
  const w0 = Date.now();
  const topik = sepi(s);
  const judul = [...s.artikel, ...s.en].map((x) => `- ${x.data.title}`).slice(-500).join("\n");
  const sys = { role: "system", content: sistemEn(s) };
  let r1, rencana;
  for (let coba = 1; ; coba += 1) {
    const tugas = ulang
      ? `Plan a complete, far better rewrite of an existing article on ${s.site.domain}, titled "${ulang.judul}". Keep the same subject and the same reader question, but make it genuinely useful (at least 2,200 words): concrete steps, examples, common mistakes and what to do instead, nothing generic or padded. A reviewer found these problems, fix every one:\n${ulang.masalah.map((m) => `- ${m}`).join("\n") || "- too generic"}\n\nThe current text, for reference only (do not copy its weak parts):\n<<<\n${ulang.cuplikan}\n>>>\n\nThe title may be improved but must stay on the same subject.`
      : `Plan ONE new, in-depth, genuinely helpful long-form article (at least 2,200 words) for ${s.site.domain}, squarely on the site's theme, on a specific topic the site has NOT covered yet. Existing titles (do not repeat or closely paraphrase any; pick a clearly different subject or angle):\n${judul}\n\nIt must clearly belong to this category of the site:\n${topik?.slug}: ${topik?.name} — ${topik?.description ?? ""}`;
    r1 = await tanya(a, MODEL_HARIAN, [sys, { role: "user", content: `${tugas}\n\nReturn ONLY JSON: {"title": "...", "description": "one sentence, 140-160 characters", "category": "<one category slug>", "sections": [{"heading": "...", "notes": "what this section must cover"}]} with exactly 9 sections; the last one is a practical conclusion. Everything in English.` }], coba === 1 ? 1600 : 3000, { kolam: false });
    try { rencana = jsonDari(r1.teks); break; } catch (e) {
      if (coba >= 2) throw e;
      log(`  … rencana ${s.d}: ${String(e.message).slice(0, 200)} — mengulang sekali`);
    }
  }
  
  if (!rencana.title || !Array.isArray(rencana.sections) || rencana.sections.length < 7) throw new Error("rencana tidak lengkap");
  const norm = (t) => String(t).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  if (!ulang && [...s.artikel, ...s.en].some((x) => norm(x.data.title) === norm(rencana.title))) throw new Error(`judul sudah ada: ${rencana.title}`);
  if (!ulang) { const k = judulKembar(rencana.title, [...s.artikel, ...s.en].map((x) => x.data.title)); if (k) throw new Error(`judul kembar dengan "${k}": ${rencana.title}`); }
  const kat = (ulang && ulang.x.data.category) || topik?.slug;
  const garis = rencana.sections.map((x, i) => `${i + 1}. ${x.heading} — ${x.notes ?? ""}`).join("\n");
  const isi = [];
  for (const [dari, sampai, pengantar] of [[0, 3, true], [3, 6, false], [6, rencana.sections.length, false]]) {
    const bagian = rencana.sections.slice(dari, sampai);
    if (!bagian.length) continue;
    const minta = `${pengantar ? "Write the introduction (two paragraphs, about 200 words, NO heading) and then " : "Write "}these sections of the article "${rencana.title}" — about 300 words each, starting each with its heading line exactly as given:\n${bagian.map((x) => `## ${x.heading}\n(${x.notes ?? ""})`).join("\n")}\n\nFull outline for context:\n${garis}\n\nDo not write any other section, title or conclusion.`;
    let teks = (await tanya(a, MODEL_HARIAN, [sys, { role: "user", content: minta }], 2600, { kolam: false })).teks.trim();
    if (LARANGAN.test(teks)) teks = (await tanya(a, MODEL_HARIAN, [sys, { role: "user", content: `${minta}\n\nIMPORTANT: no percentages, prices, currency amounts, statistics or references to studies.` }], 2600, { kolam: false })).teks.trim();
    isi.push(teks.replace(/^#\s.*\n/m, ""));
  }
  const bersihkan = (b) => b.replace(/\n{3,}/g, "\n\n").split("\n").map((ln) => (LARANGAN.test(ln) ? ln.split(/(?<=[.!?])\s+/).filter((k) => !LARANGAN.test(k)).join(" ") : ln)).join("\n").trim();
  let body = bersihkan(isi.join("\n\n"));
  if (kata(body) < MIN_KATA_HARIAN) {
    // satu bagian tambahan yang benar-benar berguna, bukan pengisi
    const tambah = (await tanya(a, MODEL_HARIAN, [sys, { role: "user", content: `The article "${rencana.title}" (outline below) needs one more genuinely useful section. Write it now: start with the heading line "## Questions readers often ask", then 5 practical questions as '### ' sub-headings, each answered in 80-100 words. Do not repeat advice already in the outline.\n\nOutline:\n${garis}` }], 1600, { kolam: false })).teks.trim();
    const akhir = body.lastIndexOf("\n## ");
    body = bersihkan(akhir > 0 ? `${body.slice(0, akhir)}\n\n${tambah}\n${body.slice(akhir)}` : `${body}\n\n${tambah}`);
  }
  const nEn = kata(body);
  if (nEn < MIN_KATA_HARIAN) throw new Error(`naskah Inggris terlalu pendek (${nEn} kata)`);
  let deskEn = String(rencana.description ?? "").trim();
  if (deskEn.length > 200) deskEn = `${deskEn.slice(0, 196).replace(/\s+\S*$/, "")}…`;
  if (deskEn.length < 70) throw new Error("deskripsi Inggris terlalu pendek");
  // edisi bahasa situs (asli) untuk situs berbahasa lain; terjemahan boleh lewat kolam gratis, lalu Workers AI
  let asli = { title: rencana.title, description: deskEn, body };
  if (s.site.lang !== "en") {
    asli = await alihBahasa(s, a, asli, "English", BAHASA[s.site.lang] ?? s.site.lang);
    const lantai = s.site.lang === "de" ? 0.78 : 0.9;
    if (kata(asli.body) < nEn * lantai) throw new Error(`terjemahan ${s.site.lang} terlalu pendek (${kata(asli.body)}/${nEn} kata)`);
  }
  const sumberHit = new Map();
  for (const x of s.artikel) for (const src of tautan(x.data)) sumberHit.set(src, (sumberHit.get(src) ?? 0) + (x.data.category === kat ? 10 : 1));
  // tulis ulang: tautan milik artikel itu sendiri dipertahankan (naskah barunya juga tidak membacanya → tetap "bacaan")
  const milik = ulang ? tautan(ulang.x.data) : [];
  const sumber = milik.length ? milik : [...sumberHit.entries()].sort((p, r) => r[1] - p[1]).slice(0, 3).map(([src]) => src);
  const teman = s.artikel.filter((x) => x.data.category === kat && x.data.title && x.slug !== ulang?.x.slug).slice(-3);
  const lanjutan = teman.length ? `\n\n**${LANJUT[s.site.lang] ?? "Keep reading"}:** ${teman.map((x) => `[${x.data.title}](${s.site.paths?.article ?? "/"}${x.slug}/)`).join(" · ")}` : "";
  const ada = new Set(s.artikel.map((x) => x.slug));
  let slug = slugify(asli.title);
  for (let i = 2; !ulang && ada.has(slug); i += 1) slug = `${slugify(asli.title)}-${i}`;
  if (ulang) slug = ulang.x.slug; // alamat tetap: artikel ditulis ulang di tempatnya
  // foto lama dipakai lagi bila ada (hemat 230 neuron); kalau belum punya, dibuatkan
  const f = ulang?.x.data.image ? { image: ulang.x.data.image } : await fotoArtikel(s, af, uji ? `_uji-${slug}` : slug, rencana.title, deskEn);
  const md = `---\ntitle: ${q(asli.title)}\ndescription: ${q(asli.description)}\ncategory: ${kat}\ndate: ${ulang ? ulang.x.data.date : hariIni()}\n${ulang ? `updated: ${hariIni()}\n` : ""}${sumber.length ? `bacaan:\n${sumber.map((x) => `  - ${x}`).join("\n")}\n` : ""}image: ${f.image}\nimageAlt: ${q(asli.title)}\n---\n${asli.body.trim()}${lanjutan}\n`;
  let mdEn = null;
  if (s.dwi) {
    const adaEn = new Set(s.en.map((x) => x.data.slug));
    let slugEn = ulang?.enX?.data.slug || slugify(rencana.title);
    for (let i = 2; !ulang?.enX && adaEn.has(slugEn); i += 1) slugEn = `${slugify(rencana.title)}-${i}`;
    mdEn = `---\nslug: ${slugEn}\ntitle: ${q(rencana.title)}\ndescription: ${q(deskEn)}\nimage: ${f.image}\nimageAlt: ${q(rencana.title)}\n---\n${body}\n`;
  }
  return { slug, md, mdEn, judul: rencana.title, kataEn: nEn, kataAsli: kata(asli.body), body, asli: asli.body, foto: f, detik: Math.round((Date.now() - w0) / 1000) };
}

/** Situs yang belum mendapat artikel hari ini didahulukan; berhenti begitu jatah gratis tidak cukup. Kembalikan
 *  true bila semua situs sudah kebagian (sisa jatah boleh dipakai pekerjaan lain). */
async function putaranHarian(daftar, hitung) {
  const buku = await bacaBuku();
  const sudah = new Set(Array.isArray(buku.harian) ? buku.harian : []);
  const terbaru = (s) => s.artikel.reduce((m, x) => (String(x.data.date ?? "") > m ? String(x.data.date) : m), "");
  const antre = daftar.filter((s) => !sudah.has(s.d)).sort((p, r) => terbaru(p).localeCompare(terbaru(r)) || p.artikel.length - r.artikel.length);
  log(`- harian ${hariIni()}: ${sudah.size} situs sudah, ${antre.length} menunggu · sisa jatah teks ±${Math.round(sisaNeuron("teks"))}, foto ±${Math.round(sisaNeuron("foto"))} neuron`);
  for (const s of antre) {
    if (waktuHabis()) return false;
    const butuhTeks = s.site.lang === "en" ? 260 : 520;
    const a = akunBebas(butuhTeks), af = akunBebas(NEURON_FOTO + 50, "foto");
    if (!a || !af) { log(`- jatah gratis Workers AI hari ini tidak cukup untuk artikel berikutnya — mesin berhenti, aktif lagi setelah 00.00 UTC (${antre.length - antre.indexOf(s)} situs menunggu besok)`); return false; }
    try {
      const r = await artikelHarian(s, a, af);
      writeFileSync(join(s.dir, `${r.slug}.md`), r.md);
      await r2Put(kunciArtikel(s.d, s.site.lang, `${r.slug}.md`), r.md, "text/markdown; charset=utf-8");
      s.artikel.push({ file: `${r.slug}.md`, slug: r.slug, ...frontmatter(r.md) });
      if (r.mdEn) {
        mkdirSync(s.enDir, { recursive: true });
        writeFileSync(join(s.enDir, `${r.slug}.md`), r.mdEn);
        await r2Put(kunciArtikel(s.d, "en", `${r.slug}.md`), r.mdEn, "text/markdown; charset=utf-8");
        s.en.push({ file: `${r.slug}.md`, slug: r.slug, ...frontmatter(r.mdEn) });
      }
      hitung.harian += 1; antreKirim.add(s.d);
      log(`  + HARIAN ${s.d}/${r.slug}: "${r.judul}" — EN ${r.kataEn} kata${s.site.lang !== "en" ? ` + ${s.site.lang} ${r.kataAsli}` : ""}, foto, ${r.detik} dtk`);
      kirim(`artikel harian ${s.d}`); // langsung tayang: kirim ke main + deploy situs itu
      const b2 = await bacaBuku();
      b2.harian = [...new Set([...(Array.isArray(b2.harian) ? b2.harian : []), s.d])];
      await r2Put(kunciBuku(), JSON.stringify(b2), "application/json").catch(() => {});
    } catch (e) { hitung.gagal += 1; log(`  ✗ HARIAN ${s.d}: ${String(e.message).slice(0, 200)}`); }
    await segarkan();
    if (AKUN.filter(penulis).every((x) => x.habis4006 || x.habis)) { log("- akun baru dan Penulis Mitra: jatah gratis harian habis — berhenti, aktif lagi setelah 00.00 UTC"); return false; }
  }
  return true;
}

// ───────────────────────────── Audit manfaat ─────────────────────────────
// Pemilik, 23 Des 2026: „cek seluruh artikel yg ada, klo ga bermanfaat kontenya ganti aja, jgn buang2 waktu sama konten
// sampah, pastikan konten 100% bermanfaat“. Setiap putaran menilai artikel yang belum dinilai (kolam kunci gratis dulu;
// Workers AI model kecil hanya bila jatah gratis masih tersisa) dengan rubrik pembaca nyata, 1–5. Nilai ≤ 2 = tidak
// bermanfaat → ditulis ulang di alamat yang sama (judul boleh diperbaiki, foto dipakai lagi), memakai sisa jatah gratis
// setelah semua situs mendapat artikel harian. Catatan nilai di R2 (`mesin/manfaat/nilai.json`), tanpa D1.
const KUNCI_NILAI = "mesin/manfaat/nilai.json";
const MODEL_NILAI = "@cf/meta/llama-3.1-8b-instruct-fast";
const MAKS_NILAI = Number(process.env.MAKS_NILAI || 30);
const MAKS_GANTI = Number(process.env.MAKS_GANTI || 3);
const AMBANG_GANTI = 2;
async function bacaNilai() {
  const b = await r2Get(KUNCI_NILAI).catch(() => null);
  try { return b ? JSON.parse(b.toString("utf8")) : {}; } catch { return {}; }
}
async function tulisNilai(n) {
  if (ARG.has("--uji")) return;
  await r2Put(KUNCI_NILAI, JSON.stringify(n), "application/json").catch((e) => log(`  ! nilai manfaat: ${String(e.message).slice(0, 120)}`));
}
const kunciNilai = (s, x) => `${s.d}/${x.slug}`;
function rubrik(s, x) {
  const isi = String(x.body ?? "").split(/\s+/).slice(0, 2200).join(" ");
  return [
    { role: "system", content: `You are a strict reviewer who decides whether an article on ${s.site.domain} ("${s.site.tagline ?? ""}") is genuinely useful to a real reader, the way Google's helpful-content and AdSense reviewers judge it. You never reward length or polish alone.` },
    { role: "user", content: `Score this article from 1 to 5.\n5 = expert, specific, actionable and accurate; a reader can act on it.\n4 = useful, with only small generic patches.\n3 = acceptable but noticeably generic or vague in places.\n2 = mostly generic, padded, repetitive, vague, off the site's theme, or confusing to read (for example bad machine translation or names that change).\n1 = misleading, unsafe, invented facts presented as real, spam, or unreadable.\n\nReturn ONLY JSON: {"score": <1-5>, "reason": "<at most 25 words>", "problems": ["<short concrete problem>", "... at most 4"]}\n\nTitle: ${x.data.title}\n\n${isi}` },
  ];
}
async function nilaiSatu(s, x) {
  const msg = rubrik(s, x);
  let h = null;
  if (PUTAR) h = await PUTAR.tanya(msg, 300);
  if (!h) {
    const a = akunBebas(450); // tanya() menyisakan 400 neuron; di bawah itu jangan coba
    if (!a) return null;
    h = await tanya(a, MODEL_NILAI, msg, 300, { kolam: false });
  }
  const j = jsonDari(h.teks);
  const skor = Math.max(1, Math.min(5, Math.round(Number(j.score))));
  if (!Number.isFinite(skor)) throw new Error("nilai tidak terbaca");
  return { n: skor, w: String(j.reason ?? "").slice(0, 200), p: (Array.isArray(j.problems) ? j.problems : []).map((m) => String(m).slice(0, 160)).slice(0, 4), t: hariIni() };
}
async function nilaiManfaat(daftar, hitung) {
  const nilai = await bacaNilai();
  const belum = daftar.flatMap((s) => s.artikel.filter((x) => !nilai[kunciNilai(s, x)]).map((x) => ({ s, x })));
  // situs dengan paling sedikit artikel ternilai lebih dulu, supaya setiap situs cepat terpetakan
  const sudahPer = (s) => s.artikel.filter((x) => nilai[kunciNilai(s, x)]).length;
  belum.sort((p, r) => sudahPer(p.s) - sudahPer(r.s));
  let n = 0, gagalNilai = 0;
  for (const { s, x } of belum) {
    if (n >= MAKS_NILAI || waktuHabis()) break;
    try {
      const r = await nilaiSatu(s, x);
      if (!r) { log("- audit manfaat: kunci gratis beristirahat dan jatah gratis habis — dilanjutkan putaran berikutnya"); break; }
      nilai[kunciNilai(s, x)] = r; n += 1; hitung.dinilai = (hitung.dinilai ?? 0) + 1;
      if (r.n <= AMBANG_GANTI) log(`  ! LEMAH ${s.d}/${x.slug} (${r.n}/5): ${r.w}`);
    } catch (e) {
      log(`  ✗ nilai ${s.d}/${x.slug}: ${String(e.message).slice(0, 160)}`);
      if (/beristirahat|jatah gratis|4006/.test(String(e.message)) || ++gagalNilai >= 5) { log("- audit manfaat: berhenti untuk putaran ini"); break; }
    }
    if (n % 10 === 0) await tulisNilai(nilai);
  }
  await tulisNilai(nilai);
  const semua = Object.values(nilai);
  const lemah = semua.filter((r) => r.n <= AMBANG_GANTI && !r.g).length;
  log(`- audit manfaat: ${n} dinilai putaran ini · ${semua.length} total · ${lemah} lemah menunggu ditulis ulang · ${belum.length - n} belum dinilai`);
}
async function gantiLemah(daftar, hitung) {
  const nilai = await bacaNilai();
  const antre = [];
  for (const s of daftar) for (const x of s.artikel) { const r = nilai[kunciNilai(s, x)]; if (r && r.n <= AMBANG_GANTI && !r.g) antre.push({ s, x, r }); }
  antre.sort((p, q2) => p.r.n - q2.r.n);
  let n = 0;
  for (const { s, x, r } of antre) {
    if (n >= MAKS_GANTI || waktuHabis()) break;
    const a = akunBebas(s.site.lang === "en" ? 260 : 520), af = akunBebas(NEURON_FOTO + 50, "foto");
    if (!a || !af) { log("- tulis ulang: jatah gratis tidak cukup — dilanjutkan besok"); break; }
    const enX = s.dwi ? s.en.find((e) => e.file === x.file) : null;
    try {
      const hasil = await artikelHarian(s, a, af, false, { x, enX, judul: (enX ?? x).data.title, masalah: r.p, cuplikan: String((enX ?? x).body ?? "").split(/\s+/).slice(0, 1200).join(" ") });
      writeFileSync(join(s.dir, x.file), hasil.md);
      await r2Put(kunciArtikel(s.d, s.site.lang, x.file), hasil.md, "text/markdown; charset=utf-8");
      if (hasil.mdEn) { mkdirSync(s.enDir, { recursive: true }); writeFileSync(join(s.enDir, x.file), hasil.mdEn); await r2Put(kunciArtikel(s.d, "en", x.file), hasil.mdEn, "text/markdown; charset=utf-8"); }
      Object.assign(x, frontmatter(hasil.md));
      nilai[kunciNilai(s, x)] = { ...r, g: hariIni() }; // ditulis ulang; dinilai lagi nanti bila catatannya dihapus
      await tulisNilai(nilai);
      n += 1; hitung.ganti = (hitung.ganti ?? 0) + 1; antreKirim.add(s.d);
      log(`  ↻ TULIS ULANG ${s.d}/${x.slug} (dulu ${r.n}/5): "${hasil.judul}" — EN ${hasil.kataEn} kata`);
      kirim(`tulis ulang artikel lemah ${s.d}`);
    } catch (e) { hitung.gagal += 1; log(`  ✗ tulis ulang ${s.d}/${x.slug}: ${String(e.message).slice(0, 200)}`); }
    await segarkan();
  }
}

async function uji() {
  await segarkan();
  await siapkanKolam();
  const a = AKUN.find((x) => x.nama === (process.env.AKUN_UJI || "lama")) ?? AKUN[0];
  if (!a) throw new Error("kredensial / batas Workers AI tidak ada");
  const awal = await neuronHariIni(a);
  log(`# Uji mesin artikel v2 (akun ${a.nama}, batas ${a.batas} neuron/hari; terpakai hari ini sebelum uji: ${Math.round(awal)})`);
  const semua = situs();
  for (const d of (process.env.SITUS_UJI || "zevok.de,dawo.es").split(",")) {
    const s = semua.find((x) => x.d === d);
    if (!s) continue;
    if (process.env.UJI_HARIAN === "1") {
      try {
        const r = await artikelHarian(s, a, a, true);
        log(`- HARIAN ${d}: EN ${r.kataEn} kata "${r.judul}" · ${s.site.lang} ${r.kataAsli} kata · foto ${r.foto.image} · ${r.detik} dtk · perkiraan neuron ${Math.round(a.kini)}`);
        log(`  CUPLIKAN EN: ${r.body.slice(0, 700).replace(/\n/g, " ⏎ ")}`);
        if (s.site.lang !== "en") log(`  CUPLIKAN ${s.site.lang}: ${r.asli.slice(0, 400).replace(/\n/g, " ⏎ ")}`);
      } catch (e) { log(`- HARIAN ${d}: GAGAL ${String(e.message).slice(0, 240)}`); }
      continue;
    }
    try {
      const r = await artikelBaru(s, a, true);
      const balik = await r2Get(kunciGambar(s.d, r.foto.image.replace("/img/", "")));
      log(`- ${d}: ${r.kata} kata (${s.site.lang}) · EN ${r.en ? `${kata(r.en.body)} kata "${r.en.title}"` : "-"} · foto ${r.foto.image} (R2 baca-ulang ${balik?.length ?? 0} B) · ${r.detik} dtk · "${r.judul}"`);
      log(`  CUPLIKAN: ${r.body.slice(0, 600).replace(/\n/g, " ⏎ ")}`);
      if (r.en) log(`  CUPLIKAN EN: ${r.en.body.slice(0, 400).replace(/\n/g, " ⏎ ")}`);
    } catch (e) { log(`- ${d}: GAGAL ${String(e.message).slice(0, 240)}`); }
  }
  await jeda(240_000);
  const akhir = await neuronHariIni(a).catch(() => null);
  if (akhir !== null) log(`- neuron NYATA uji ini (GraphQL, ±4 menit kemudian): ${Math.round(akhir - awal)} (perkiraan mesin ${Math.round(a.kini)}) ≈ $${((akhir - awal) * 0.011 / 1000).toFixed(3)}`);
}

async function jalan() {
  if (!AKUN.length) { log("Kredensial / batas Workers AI tidak ada — tidak ada yang dibuat."); return; }
  await segarkan();
  await siapkanKolam();
  for (const a of AKUN) log(`- akun ${a.nama}: terpakai hari ini ${Math.round(a.nyata)} / batas ${a.batas} neuron (jatah gratis)`);
  const daftar = situs().filter((s) => !HANYA.length || HANYA.includes(s.d));
  const hitung = { baru: 0, en: 0, foto: 0, gagal: 0, harian: 0 };
  if (HARIAN) {
    // audit dulu, sedikit (MAKS_NILAI per putaran, ±20 neuron per artikel): kalau menunggu sisa jatah sesudah artikel
    // harian, jatahnya selalu sudah habis dan audit tidak pernah jalan (23–24 Des 2026)
    if (process.env.AUDIT_MANFAAT !== "0") await nilaiManfaat(daftar, hitung);
    const lanjut = await putaranHarian(daftar, hitung);
    if (!lanjut) return selesai(hitung);
    if (process.env.AUDIT_MANFAAT !== "0") await gantiLemah(daftar, hitung);
  }
  for (const s of daftar) { if (waktuHabis()) break; await lengkapi(s, hitung); await segarkan(); }
  kirim("melengkapi foto & edisi Inggris");
  // teks lewat kolam gratis → Workers AI hanya untuk foto (±300 neuron); tanpa kolam: isi ±370 + Inggris ±400 + foto ±300
  for (let putar = 0; hitung.baru < MAKS && !waktuHabis(); putar += 1) {
    const sisa = daftar.filter((s) => s.artikel.length < TARGET);
    if (!sisa.length) break;
    let maju = false;
    for (const s of sisa.sort((p, r) => p.artikel.length - r.artikel.length)) {
      if (hitung.baru >= MAKS || waktuHabis()) break;
      const af = akunBebas(NEURON_FOTO + 50, "foto");
      const a = PUTAR?.tersedia() ? (akunBebas(0) ?? TANPA_AKUN) : akunBebas(1000);
      if (!a || !af) { log("- jatah gratis Workers AI hari ini tercapai — berhenti, aktif lagi setelah 00.00 UTC"); kirim("artikel baru"); return selesai(hitung); }
      try {
        const r = await artikelBaru(s, a, false, af);
        writeFileSync(join(s.dir, `${r.slug}.md`), r.md);
        await r2Put(kunciArtikel(s.d, s.site.lang, `${r.slug}.md`), r.md, "text/markdown; charset=utf-8");
        s.artikel.push({ file: `${r.slug}.md`, slug: r.slug, ...frontmatter(r.md) });
        if (r.mdEn) {
          mkdirSync(s.enDir, { recursive: true });
          writeFileSync(join(s.enDir, `${r.slug}.md`), r.mdEn);
          await r2Put(kunciArtikel(s.d, "en", `${r.slug}.md`), r.mdEn, "text/markdown; charset=utf-8");
          s.en.push({ file: `${r.slug}.md`, slug: r.slug, ...frontmatter(r.mdEn) });
        }
        hitung.baru += 1; maju = true; antreKirim.add(s.d);
        log(`  + ${s.d}/${r.slug} (${r.kata} kata${r.en ? ` + EN ${kata(r.en.body)}` : ""}, foto, ${r.detik} dtk, akun ${a.nama}) — situs kini ${s.artikel.length}`);
        mungkinKirim(hitung.en + hitung.foto + hitung.baru);
      } catch (e) { hitung.gagal += 1; log(`  ✗ ${s.d}: ${String(e.message).slice(0, 200)}`); }
      if (hitung.baru % 5 === 0) await segarkan();
    }
    if (!maju) break;
  }
  kirim("artikel baru");
  return selesai(hitung);
}
function selesai(h) {
  kirim("penutup");
  log(`Selesai: ${h.harian ?? 0} artikel harian · ${h.dinilai ?? 0} dinilai · ${h.ganti ?? 0} ditulis ulang · ${h.baru} artikel baru · ${h.en} edisi Inggris dilengkapi · ${h.foto} foto · ${h.gagal} gagal · kolam: ${PUTAR?.ringkasan() ?? "-"} · neuron: ${AKUN.map((a) => `${a.nama} ±${Math.round(a.nyata + a.kini)}/${a.batas}`).join(", ")} · ${Math.round((Date.now() - t0) / 60000)} menit`);
}

await (ARG.has("--uji") ? uji() : jalan());
