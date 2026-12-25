#!/usr/bin/env python3
"""Menit sesi GPU mesin artikel hari ini = sisa kuota Kaggle dibagi hari sampai reset, dikurangi jatah film.
Akun Kaggle yang sama dipakai film, jadi artikel hanya memakai yang tersisa. Cetak angka menit saja (0 = dilewati);
ringkasan jam (tanpa nama akun) ke log dan ringkasan run."""
import datetime as dt, math, os, re, sys, tempfile

CADANGAN = float(os.environ.get("CADANGAN_FILM_JAM", "2.5"))  # jam GPU per hari yang disisakan untuk film
MAKS, MIN = 290, 45

def lapor(t):
    print(t, file=sys.stderr, flush=True)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        open(os.environ["GITHUB_STEP_SUMMARY"], "a").write(t + "\n")

try:
    m = re.search(r"KGAT_[A-Za-z0-9_\-]+", os.environ.get("KAGGLE_API_TOKEN", ""))
    os.environ["KAGGLE_API_TOKEN"] = m.group(0)
    os.environ["KAGGLE_CONFIG_DIR"] = tempfile.mkdtemp()
    from kaggle.api.kaggle_api_extended import KaggleApi
    api = KaggleApi(); api.authenticate()
    r = api.quota_view()
    pakai = r.gpu_quota.time_used.total_seconds() / 3600
    total = r.gpu_quota.total_time_allowed.total_seconds() / 3600
    reset = r.quota_refresh_time
    if reset.tzinfo is None:
        reset = reset.replace(tzinfo=dt.timezone.utc)
    detik = max(0.0, (reset - dt.datetime.now(dt.timezone.utc)).total_seconds())
    hari = max(1, math.ceil(detik / 86400))
    menit = min(int(((total - pakai) / hari - CADANGAN) * 60), MAKS, int(detik / 60) - 5)
    menit = menit if menit >= MIN else 0
    lapor(f"Kuota GPU Kaggle: terpakai {pakai:.1f} dari {total:.0f} jam, reset {hari} hari lagi → artikel {menit} menit (film disisakan {CADANGAN} jam/hari)")
except BaseException as e:
    menit = 90
    lapor(f"Kuota GPU tidak terbaca ({type(e).__name__}): pakai {menit} menit")
print(menit)
