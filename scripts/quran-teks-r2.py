#!/usr/bin/env python3
"""Salin teks Al-Qur'an (seed D1: surah, ayat Arab + transliterasi, terjemahan Indonesia) ke R2 untuk Worker tanpa D1.

Kunci: quran/teks/surah.json dan quran/teks/<1..114>.json (dibaca apps/worker-api/src/lib/quran-teks.ts).
Idempoten: meta.json menyimpan sidik isi; bila sama, tidak ada yang diunggah. meta.json ditulis paling akhir.
Env: CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_KEY, CLOUDFLARE_EMAIL, R2_BUCKET (default ulyah-media).
--cek: hanya bangun dan periksa, tanpa jaringan."""
import hashlib, json, os, re, sqlite3, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

AKAR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
baca = lambda *p: open(os.path.join(AKAR, *p), encoding="utf-8").read()


def bangun():
    db = sqlite3.connect(":memory:")
    skema = baca("packages", "db-schema", "migrations", "0001_init.sql")
    for tabel in ("surah", "ayah", "translation"):
        db.execute(re.search(rf"CREATE TABLE {tabel}\s*\(.*?\n\);", skema, re.S).group(0))
    db.executescript(baca("packages", "db-schema", "seed", "quran_seed.sql"))
    kolom = ("id", "name_ar", "name_id", "name_transliteration", "revelation_place", "ayah_count")
    surah = [dict(zip(kolom, r)) for r in db.execute(f"SELECT {','.join(kolom)} FROM surah ORDER BY id")]
    assert len(surah) == 114, f"surah {len(surah)}"
    berkas, jumlah = {"quran/teks/surah.json": surah}, 0
    for s in surah:
        ayat = db.execute(
            "SELECT a.id, a.number, a.text_ar, a.text_translit, t.text FROM ayah a LEFT JOIN translation t "
            "ON t.ayah_id = a.id AND t.lang = 'id' WHERE a.surah_id = ? ORDER BY a.number", (s["id"],)).fetchall()
        assert len(ayat) == s["ayah_count"], f"surah {s['id']}: {len(ayat)} ≠ {s['ayah_count']}"
        assert all(a[2] for a in ayat), f"surah {s['id']}: ayat kosong"
        jumlah += len(ayat)
        berkas[f"quran/teks/{s['id']}.json"] = [dict(zip(("id", "number", "text_ar", "text_translit", "translation_id"), a)) for a in ayat]
    assert jumlah == 6236, f"ayat {jumlah}"
    return {k: json.dumps(v, ensure_ascii=False, separators=(",", ":")).encode() for k, v in berkas.items()}


def main():
    berkas = bangun()
    sidik = hashlib.sha256(b"".join(berkas[k] for k in sorted(berkas))).hexdigest()
    print(f"teks Al-Qur'an: {len(berkas)} berkas, {sum(map(len, berkas.values())) // 1024} KB, sidik {sidik[:12]}")
    if "--cek" in sys.argv:
        return
    akun, kunci, surel = (os.environ[n] for n in ("CLOUDFLARE_ACCOUNT_ID", "CLOUDFLARE_API_KEY", "CLOUDFLARE_EMAIL"))
    bucket = os.environ.get("R2_BUCKET") or "ulyah-media"
    alamat = lambda k: f"https://api.cloudflare.com/client/v4/accounts/{akun}/r2/buckets/{bucket}/objects/{urllib.parse.quote(k, safe='')}"
    kepala = {"X-Auth-Email": surel, "X-Auth-Key": kunci}

    def kirim(k, isi):
        for coba in range(4):
            try:
                req = urllib.request.Request(alamat(k), data=isi, method="PUT", headers={**kepala, "content-type": "application/json"})
                urllib.request.urlopen(req, timeout=60).read()
                return
            except Exception as e:
                if coba == 3:
                    raise SystemExit(f"unggah {k} gagal: {type(e).__name__} {getattr(e, 'code', '')}")
                time.sleep(3 * (coba + 1))

    try:
        req = urllib.request.Request(alamat("quran/teks/meta.json"), headers=kepala)
        if json.loads(urllib.request.urlopen(req, timeout=60).read()).get("sidik") == sidik:
            print("R2 sudah berisi versi ini — tidak diunggah")
            return
    except Exception:
        pass
    with ThreadPoolExecutor(8) as kolam:
        list(kolam.map(lambda kv: kirim(*kv), berkas.items()))
    kirim("quran/teks/meta.json", json.dumps({"sidik": sidik, "surah": 114, "ayat": 6236}).encode())
    print("R2 terisi:", len(berkas), "berkas + meta")


if __name__ == "__main__":
    main()
