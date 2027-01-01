#!/usr/bin/env python3
"""Penulis pusat: menjalankan penulis tiap mesin tanpa GPU. Modelnya otak.py di 127.0.0.1:11434.

  python3 tulis.py film <kerja> <out>             naskah film (film/long_gen.py) dari <kerja>/film.json
  python3 tulis.py bahari <kerja> <out> <mesin>   berita Media Bahari: <mesin>/cari.py mencari, <mesin>/tulis_colab.py menulis"""
import base64, json, os, shutil, subprocess, sys
from pathlib import Path

mode, kerja, out = sys.argv[1], Path(sys.argv[2]).resolve(), Path(sys.argv[3]).resolve()
out.mkdir(parents=True, exist_ok=True)
env = dict(os.environ, NASKAH_SAJA="1", OTAK="1", OUT_DIR=str(out), PUSAT_NASKAH="")
b64 = lambda f: base64.b64encode(Path(f).read_bytes()).decode()

if mode == "film":
    isi = (Path(__file__).resolve().parents[1] / "film/long_gen.py").read_text().replace("__JOBS__", b64(kerja / "film.json"))
    tempat = kerja
else:
    mesin, n = Path(sys.argv[4]).resolve(), str(json.loads((kerja / "jumlah.json").read_text())["bahari"])
    env["JUMLAH"] = n
    tempat = kerja / "bahari"
    tempat.mkdir(exist_ok=True)
    shutil.copy(kerja / "sudah.json", tempat / "sudah.json")
    subprocess.run([sys.executable, str(mesin / "cari.py")], cwd=tempat, env=env, check=True)
    isi = (mesin / "tulis_colab.py").read_text()
    for k, v in (("__MENIT__", os.environ.get("MENIT") or "300"), ("__N__", n), ("__BRIEFS__", b64(tempat / "briefs.json"))):
        isi = isi.replace(k, v)
(tempat / f"{mode}_terisi.py").write_text(isi)
sys.exit(subprocess.run([sys.executable, str(tempat / f"{mode}_terisi.py")], cwd=tempat, env=env).returncode)
