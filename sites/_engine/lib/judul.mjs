// Pemilik, 26 Des 2026: „Hati2 pembuatan artikel, jgn sampe ada judul kembar“. Judul dianggap kembar bila sama persis
// atau hampir sama: kata pentingnya (tanpa kata sambung, angka dan tahun) sama sedikitnya 70%, atau judul yang lebih pendek
// hampir seluruhnya termuat di judul lain (kata dasar: remove/removing dianggap sama). Diperiksa sebelum artikel ditulis, jadi rencana kembar langsung diganti topik lain.
const KATA_SAMBUNG = new Set("a an the and or of for to in on at by with your you how what why when is are guide complete best tips ways step steps simple easy ultimate practical beginners beginner way ways s".split(" "));
const kataJudul = (t) => new Set(String(t).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").split(" ").filter((w) => w.length > 1 && !KATA_SAMBUNG.has(w) && !/^\d+$/.test(w)).map((w) => (w.length > 4 ? w.replace(/ies$/, "y").replace(/(ing|ers|er|ed|es|s)$/, "").replace(/e$/, "") : w)));
export function judulKembar(judul, daftar) {
  const a = kataJudul(judul);
  if (!a.size) return null;
  for (const lain of daftar) {
    const b = kataJudul(lain);
    if (!b.size) continue;
    let sama = 0;
    for (const w of a) if (b.has(w)) sama += 1;
    if ((Math.min(a.size, b.size) >= 2 && sama / Math.min(a.size, b.size) >= 0.85) || sama / new Set([...a, ...b]).size >= 0.7) return lain;
  }
  return null;
}

