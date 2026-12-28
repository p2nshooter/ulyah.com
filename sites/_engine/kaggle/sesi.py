#!/usr/bin/env python3
"""Sesi notebook milik akun Kaggle ini: apa yang jalan, antre, atau macet, dan pembersihan sesi yang macet.

Akun gratis hanya punya 2 slot sesi GPU. Sesi GPU yang antre tetapi tidak pernah mulai menahan slotnya 12 jam, sehingga
semua mesin yang memakai akun yang sama ikut berhenti. Kaggle tidak punya perintah batal; satu-satunya cara resmi
melepas slot adalah menghapus notebook-nya. Yang dihapus di sini hanya notebook sementara buatan mesin kita sendiri
(nama berawalan AWALAN) yang berstatus antre dan belum pernah jalan, jadi tidak ada hasil yang hilang.

  python3 sesi.py lihat                    daftar 7 hari terakhir + kuota
  python3 sesi.py bersih --jam 3 [--ya]    hapus yang antre lebih dari 3 jam (tanpa --ya hanya menampilkan)
  python3 sesi.py coba --menit 5 --ulang 3 satu sesi GPU 1 menit; yang antre 5 menit dihapus dan dikirim lagi

Token: env KAGGLE_API_TOKEN (KGAT_…). Nama akun tidak pernah dicetak (repo publik)."""
import argparse, collections, datetime as dt, json, os, re, sys, tempfile, time
from pathlib import Path

AWALAN = ("film-", "mesin-artikel", "uji-gpu-")
UTC = dt.timezone.utc


def masuk():
    m = re.search(r"KGAT_[A-Za-z0-9_\-]+", os.environ.get("KAGGLE_API_TOKEN", ""))
    for k in ("KAGGLE_USERNAME", "KAGGLE_KEY", "KAGGLE_API_TOKEN", "KAGGLE_CONFIG_DIR"):
        os.environ.pop(k, None)
    if not m:
        print("kaggle: tidak ada token KGAT_"); sys.exit(3)
    os.environ["KAGGLE_API_TOKEN"] = m.group(0)
    os.environ["KAGGLE_CONFIG_DIR"] = tempfile.mkdtemp()
    from kaggle.api.kaggle_api_extended import KaggleApi
    api = KaggleApi(); api.authenticate()
    user = api.get_config_value("username") or ""
    if not user:
        api.kernels_list(mine=True, page_size=1); user = api.get_config_value("username") or ""
    if not user:
        print("kaggle: nama akun tidak terbaca"); sys.exit(3)
    print(f"::add-mask::{user}", flush=True)
    return api, user


def status(api, ref):
    try:
        s = api.kernels_status(ref)
        return str(getattr(s, "status", "?")).split(".")[-1].lower()
    except BaseException as e:
        return f"? {type(e).__name__}"


def daftar(api, hari=7):
    """Notebook akun ini yang terakhir dijalankan dalam N hari, terbaru dulu: (slug, waktu jalan)."""
    batas, hasil = dt.datetime.now(UTC) - dt.timedelta(days=hari), []
    for hal in range(1, 8):
        isi = api.kernels_list(mine=True, page=hal, page_size=100, sort_by="dateRun") or []
        for k in isi:
            w = k.last_run_time
            if w is not None and w.tzinfo is None:
                w = w.replace(tzinfo=UTC)
            if w is None or w >= batas:
                hasil.append((k.ref.split("/")[-1], w))
        if len(isi) < 100 or (isi and isi[-1].last_run_time and hasil and hasil[-1][1] and hasil[-1][1] < batas):
            break
    return hasil


def umur(w):
    return None if w is None else (dt.datetime.now(UTC) - w).total_seconds() / 3600


def lihat(api, user, hari):
    d = daftar(api, hari)
    print(f"{len(d)} notebook dijalankan dalam {hari} hari terakhir")
    jumlah = collections.Counter()
    for i, (slug, w) in enumerate(d):
        s = status(api, f"{user}/{slug}") if i < 60 else "-"
        jumlah[s] += 1
        print(f"  {w.strftime('%d/%m %H:%M') if w else '?':>11}  {s:<18} {slug[:70]}")
    print("ringkas:", dict(jumlah))
    try:
        q = api.quota_view().gpu_quota
        print(f"kuota GPU: terpakai {q.time_used.total_seconds() / 3600:.2f} dari {q.total_time_allowed.total_seconds() / 3600:.0f} jam")
    except BaseException as e:
        print("kuota tidak terbaca:", type(e).__name__)


def bersih(api, user, jam, ya):
    n = 0
    for slug, w in daftar(api, 3):
        if not slug.startswith(AWALAN) or umur(w) is None or umur(w) < jam:
            continue
        if status(api, f"{user}/{slug}") != "queued":
            continue
        n += 1
        if not ya:
            print(f"macet {umur(w):.1f} jam (belum dihapus): {slug}"); continue
        try:
            api.kernels_delete(f"{user}/{slug}", no_confirm=True)
            print(f"dihapus, antre {umur(w):.1f} jam tanpa pernah mulai: {slug}")
        except BaseException as e:
            print(f"gagal menghapus {slug}: {type(e).__name__}")
    print(f"{n} sesi macet {'dihapus' if ya else 'ditemukan'}")


def isi(api, user, jam):
    """Isi notebook yang macet sebelum dihapus: baris awal kode, ukuran, dan jumlah berkas hasil."""
    for slug, w in daftar(api, 4):
        if not slug.startswith(AWALAN) or umur(w) is None or umur(w) < jam or status(api, f"{user}/{slug}") != "queued":
            continue
        t = Path(tempfile.mkdtemp())
        try:
            api.kernels_pull(f"{user}/{slug}", str(t), quiet=True)
            kode = next((x for x in t.iterdir() if x.suffix in (".py", ".ipynb")), None)
            teks = kode.read_text(errors="replace") if kode else ""
            awal = next((b for b in teks.splitlines() if b.strip()), "")[:110]
        except BaseException as e:
            teks, awal = "", f"tidak terbaca ({type(e).__name__})"
        try:
            hasil = len(getattr(api.kernels_list_files(f"{user}/{slug}"), "files", None) or [])
        except BaseException as e:
            hasil = f"? {type(e).__name__}"
        print(f"  {slug}: {len(teks)} huruf kode, {hasil} berkas hasil · {awal}")


def coba(api, user, menit, ulang):
    """Satu sesi GPU 1 menit. Masih antre setelah N menit → dihapus dan dikirim lagi, paling banyak `ulang` kali."""
    for ke in range(1, ulang + 1):
        slug = f"uji-gpu-{time.strftime('%m%d-%H%M%S', time.gmtime())}"
        kerja = Path(tempfile.mkdtemp())
        (kerja / "run.py").write_text("import subprocess\nprint(subprocess.run('nvidia-smi -L; nproc; free -g | sed -n 2p', shell=True, capture_output=True, text=True).stdout)\n")
        (kerja / "kernel-metadata.json").write_text(json.dumps({
            "id": f"{user}/{slug}", "title": slug, "code_file": "run.py", "language": "python", "kernel_type": "script",
            "is_private": True, "enable_gpu": True, "enable_internet": True, "machine_shape": "NvidiaTeslaT4",
            "dataset_sources": [], "kernel_sources": [], "competition_sources": [], "model_sources": []}))
        r = api.kernels_push(str(kerja)); err = getattr(r, "error", None)
        if err:
            print(f"percobaan {ke}: ditolak:", re.sub(re.escape(user), "***", str(err), flags=re.I)[:200], flush=True)
            time.sleep(45); continue
        t0, s = time.time(), "?"
        while time.time() - t0 < menit * 60 and s not in ("complete", "error", "running"):
            time.sleep(15); s = status(api, f"{user}/{slug}")
        print(f"percobaan {ke}: {s} setelah {(time.time() - t0) / 60:.1f} menit", flush=True)
        if s == "running":
            while time.time() - t0 < menit * 60 + 240 and s == "running":
                time.sleep(15); s = status(api, f"{user}/{slug}")
        try:
            api.kernels_delete(f"{user}/{slug}", no_confirm=True)
        except BaseException as e:
            print("notebook uji tidak terhapus:", type(e).__name__)
        if s in ("complete", "error", "running"):
            print(f"hasil uji GPU: {s}"); return
    print("hasil uji GPU: tidak pernah mulai")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("tugas", choices=["lihat", "isi", "bersih", "coba"])
    ap.add_argument("--hari", type=int, default=7); ap.add_argument("--jam", type=float, default=3)
    ap.add_argument("--menit", type=float, default=5); ap.add_argument("--ulang", type=int, default=3); ap.add_argument("--ya", action="store_true")
    a = ap.parse_args()
    api, user = masuk()
    {"lihat": lambda: lihat(api, user, a.hari), "isi": lambda: isi(api, user, a.jam), "bersih": lambda: bersih(api, user, a.jam, a.ya), "coba": lambda: coba(api, user, a.menit, a.ulang)}[a.tugas]()
