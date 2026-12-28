#!/usr/bin/env python3
"""Uji semua kunci yang ditanam pemilik di repo ini (28 Des 2026: „mana api kaggle yg dr akun blm di verifikasi dan sudah
d verifikasi dan yg sudah expired“). Hanya mencetak nama secret, huruf akun (A, B, C …), dan keadaannya; tidak pernah
mencetak kunci, nama akun, atau isi secret.

  python3 uji_kunci.py            semua token diuji bersamaan (satu proses per token)
  python3 uji_kunci.py satu       satu token Kaggle dari env TOKEN (dipakai proses utama)"""
import concurrent.futures as cf, glob, hashlib, json, os, re, subprocess, sys, tempfile, time, urllib.error, urllib.request

INTI = r'''
import json, os, urllib.request
try: urllib.request.urlopen("https://pypi.org/simple/", timeout=20); net = "ada"
except Exception: net = "tidak ada"
ram = os.sysconf("SC_PAGE_SIZE") * os.sysconf("SC_PHYS_PAGES") // 2**30
json.dump({"internet": net, "cpu": os.cpu_count(), "ram": ram}, open("/kaggle/working/hasil.json", "w"))
'''


def satu():
    token = os.environ.pop("TOKEN").strip()
    for k in ("KAGGLE_USERNAME", "KAGGLE_KEY", "KAGGLE_API_TOKEN"):
        os.environ.pop(k, None)
    os.environ["KAGGLE_CONFIG_DIR"] = tempfile.mkdtemp()
    if ":" in token and "KGAT_" not in token:
        os.environ["KAGGLE_USERNAME"], os.environ["KAGGLE_KEY"] = token.split(":", 1)
    else:
        os.environ["KAGGLE_API_TOKEN"] = token.split(":", 1)[-1]
    out, user = {}, ""

    def bersih(s):
        s = re.sub(re.escape(user), "***", str(s), flags=re.I) if user else str(s)
        s = re.sub(r"https?://\S+", "<url>", s)
        return re.sub(r"KGAT_\w+|\b[0-9a-f]{32}\b", "***", s)[:160]

    def selesai():
        print("LAPORAN " + json.dumps(out)); sys.exit(0)

    try:
        from kaggle.api.kaggle_api_extended import KaggleApi
        api = KaggleApi(); api.authenticate(); api.kernels_list(mine=True, page_size=1)
        user = api.get_config_value("username") or ""
    except BaseException as e:
        t = bersih(f"{type(e).__name__}: {e}")
        out["keadaan"] = "kedaluwarsa atau dicabut" if re.search(r"401|403|unauth|authenticat|SystemExit", t, re.I) else "gagal dihubungi"
        out["alasan"] = t; selesai()
    out["akun"] = hashlib.sha256(user.lower().encode()).hexdigest()
    try:
        q = api.quota_view(); g = q.gpu_quota
        jam = lambda v: round(getattr(v, "total_seconds", lambda: float(v or 0))() / 3600, 1)
        out["gpu_pakai"], out["gpu_total"] = jam(getattr(g, "time_used", 0)), jam(getattr(g, "total_time_allowed", 0))
    except BaseException as e:
        out["kuota"] = bersih(f"{type(e).__name__}: {e}")
    slug = f"cek-lajur-{int(time.time()) % 100000}"
    d = tempfile.mkdtemp(); open(f"{d}/cek.py", "w").write(INTI)
    json.dump({"id": f"{user}/{slug}", "title": slug, "code_file": "cek.py", "language": "python", "kernel_type": "script",
               "is_private": True, "enable_gpu": False, "enable_internet": True}, open(f"{d}/kernel-metadata.json", "w"))
    try:
        err = getattr(api.kernels_push(d), "error", None)
    except BaseException as e:
        err = f"{type(e).__name__}: {e}"
    if err:
        out["push"] = bersih(err)
        out["keadaan"] = "belum diverifikasi" if re.search(r"verif|phone", str(err), re.I) else "aktif, sesi ditolak"
        selesai()
    status = "?"
    for _ in range(40):
        time.sleep(12)
        try: status = str(api.kernels_status(f"{user}/{slug}").status).split(".")[-1].lower()
        except BaseException as e: status = "? " + bersih(e)
        if status.startswith(("complete", "error", "cancel")): break
    out["sesi_cpu"] = status
    try:
        api.kernels_output(f"{user}/{slug}", f"{d}/out", quiet=True)
        out.update(json.load(open(f"{d}/out/hasil.json")))
    except BaseException as e:
        out["keluaran"] = bersih(e)
    try: api.kernels_delete(f"{user}/{slug}", no_confirm=True)
    except BaseException: pass
    if out.get("internet") == "ada": out["keadaan"] = "terverifikasi"
    elif out.get("internet"): out["keadaan"] = "belum diverifikasi"
    else: out["keadaan"] = "aktif, belum pasti"
    selesai()


def http(url, kepala=None, isi=None, t=25):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data=isi, headers={"user-agent": "cek-kunci/1.0", **(kepala or {})}), timeout=t) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.read()
    except Exception as e:
        return 0, type(e).__name__.encode()


UJI = {  # panggilan baca saja, gratis
    "hugging-face": lambda k: http("https://huggingface.co/api/whoami-v2", {"authorization": f"Bearer {k}"}),
    "nvidia-nim": lambda k: http("https://integrate.api.nvidia.com/v1/chat/completions", {"authorization": f"Bearer {k}", "content-type": "application/json"},
                                 json.dumps({"model": "meta/llama-3.3-70b-instruct", "messages": [{"role": "user", "content": "ok"}], "max_tokens": 1}).encode()),
    "openrouter": lambda k: http("https://openrouter.ai/api/v1/key", {"authorization": f"Bearer {k}"}),
    "groq": lambda k: http("https://api.groq.com/openai/v1/models", {"authorization": f"Bearer {k}"}),
    "gemini": lambda k: http("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1", {"x-goog-api-key": k}),
    "cerebras": lambda k: http("https://api.cerebras.ai/v1/models", {"authorization": f"Bearer {k}"}),
}
POLA = [("kaggle", r"KGAT_[A-Za-z0-9_\-]{20,}"), ("nvidia-nim", r"nvapi-[A-Za-z0-9_\-]{20,}"), ("openrouter", r"sk-or-v1-[A-Za-z0-9]{20,}"),
        ("gemini", r"AIza[0-9A-Za-z_\-]{35}"), ("groq", r"gsk_[A-Za-z0-9]{40,}"), ("hugging-face", r"hf_[A-Za-z0-9]{30,}"), ("cerebras", r"csk-[A-Za-z0-9]{20,}")]


def gudang(s):
    """Gudang kunci situs (R2 c/ai_key_pool): hanya hitungan per penyedia dan status dari metadata, tanpa membuka kunci."""
    baris = []
    for nama, awal in (("akun Cloudflare baru", "CLOUDFLARE"), ("akun Cloudflare lama", "CF_LAMA")):
        acc, surel, key = (str(s.get(f"{awal}_{k}", "")).strip() for k in ("ACCOUNT_ID", "EMAIL", "API_KEY"))
        if not (acc and surel and key): baris.append(f"- gudang kunci situs, {nama}: kredensial tidak ada"); continue
        hitung, kursor, n, kode = {}, "", 0, 0
        for _ in range(20):
            kode, isi = http(f"https://api.cloudflare.com/client/v4/accounts/{acc}/r2/buckets/ulyah-media/objects?prefix=c/ai_key_pool/&per_page=1000" + (f"&cursor={kursor}" if kursor else ""), {"x-auth-email": surel, "x-auth-key": key})
            if kode != 200: break
            j = json.loads(isi)
            for o in j.get("result") or []:
                m = o.get("custom_metadata") or {}
                k = (m.get("p") or "?", m.get("st") or "?"); hitung[k] = hitung.get(k, 0) + 1; n += 1
            kursor = (j.get("result_info") or {}).get("cursor") or ""
            if not kursor or not (j.get("result_info") or {}).get("is_truncated", bool(kursor)): break
        baris.append(f"- gudang kunci situs, {nama}: {n} kunci (HTTP {kode})")
        for (p, st), x in sorted(hitung.items()): baris.append(f"  - {p}: {x} {st}")
    return baris


def main():
    s = json.loads(os.environ.pop("SEMUA"))
    kunci = {}  # (jenis, kunci) -> nama secret yang memuatnya
    for nama, isi in s.items():
        for jenis, pola in POLA:
            for i, k in enumerate(dict.fromkeys(re.findall(pola, str(isi)))):
                kunci.setdefault((jenis, k), []).append(nama if i == 0 and len(re.findall(pola, str(isi))) == 1 else f"{nama} #{i + 1}")
    for n in sorted(s):  # pasangan lama username + key
        m = re.fullmatch(r"KAGGLE_KEY(_\d+)?", n)
        u = s.get("KAGGLE_USERNAME" + (m.group(1) or "")) if m else None
        if m and u and re.fullmatch(r"[0-9a-f]{32}", str(s[n]).strip()):
            kunci.setdefault(("kaggle", f"{str(u).strip()}:{str(s[n]).strip()}"), []).append(n)
    kag = [(k, n) for (j, k), n in kunci.items() if j == "kaggle"]
    lain = [(j, k, n) for (j, k), n in kunci.items() if j != "kaggle"]

    def uji_kaggle(x):
        env = {a: b for a, b in os.environ.items()}; env["TOKEN"] = x[0]
        p = subprocess.run([sys.executable, __file__, "satu"], env=env, capture_output=True, text=True, timeout=700)
        b = [l for l in p.stdout.splitlines() if l.startswith("LAPORAN ")]
        return json.loads(b[-1][8:]) if b else {"keadaan": "uji berhenti tanpa laporan"}

    with cf.ThreadPoolExecutor(16) as ex:
        hk, hl = list(ex.map(uji_kaggle, kag)), list(ex.map(lambda x: UJI[x[0]](x[1]), lain))
    akun, baris = {}, ["| Secret | Akun Kaggle | Keadaan | GPU minggu ini | Keterangan |", "|---|---|---|---|---|"]
    for (k, n), r in sorted(zip(kag, hk), key=lambda z: z[0][1]):
        a = r.get("akun"); huruf = akun.setdefault(a, chr(65 + len(akun))) if a else "-"
        ket = " · ".join(str(x) for x in (r.get("alasan"), r.get("push"), r.get("kuota"), f"internet {r['internet']}, {r['cpu']} CPU, {r['ram']} GB" if "internet" in r else None, r.get("sesi_cpu")) if x)
        baris.append(f"| {', '.join(n)} | {huruf} | {r['keadaan']} | {r.get('gpu_pakai', '-')} / {r.get('gpu_total', '-')} jam | {ket} |")
    baris += ["", f"Akun Kaggle berbeda: {len(akun)}", ""]
    hitung = {}
    for (j, k, n), (kode, _) in zip(lain, hl):
        h = hitung.setdefault(j, {"berlaku": 0, "ditolak": 0, "lain": 0})
        h["berlaku" if kode == 200 else "ditolak" if kode in (400, 401, 403) else "lain"] += 1
    for j, h in sorted(hitung.items()):
        baris.append(f"- {j}: {h['berlaku']} berlaku · {h['ditolak']} ditolak · {h['lain']} sementara tidak menjawab")
    if not hitung: baris.append("- Kunci AI selain Kaggle: tidak ada di secret repo ini")
    baris += gudang(s)
    print("\n".join(baris))
    if os.environ.get("GITHUB_STEP_SUMMARY"): open(os.environ["GITHUB_STEP_SUMMARY"], "a").write("\n".join(baris) + "\n")


satu() if sys.argv[1:] == ["satu"] else main()
