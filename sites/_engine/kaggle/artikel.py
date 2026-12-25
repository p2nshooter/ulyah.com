#!/usr/bin/env python3
"""Mesin artikel di notebook Kaggle: naskah dengan gemma4:26b (ollama; mesin yang sama dengan GitHub, MESIN_LOKAL),
lalu foto SDXL-Lightning (GPU). Tanpa kunci apa pun. Hasil di /kaggle/working: hasil.tar.gz (naskah + foto baru),
ubah.patch (file lama yang diubah), ringkasan.json. Nilai __…__ diisi workflow."""
import glob, json, os, re, subprocess, tarfile, time, urllib.request

T0 = time.time()
MENIT = int("__MENIT__") if "__MENIT__".isdigit() else 240
HANYA = [x.strip() for x in "__SITUS__".split(",") if x.strip() and "SITUS__" not in x]
REF = "__REF__" if "REF__" not in "__REF__" else "main"
ASAL = "__REPO__" if "REPO__" not in "__REPO__" else "p2nshooter/ulyah.com"
F = "__FOLDER__" if "FOLDER__" not in "__FOLDER__" else "sites"
# PECAHAN "i/n": notebook ini hanya menulis situs ke-i dari n, supaya sesi paralel tidak menulis situs yang sama
PECAHAN = re.fullmatch(r"(\d+)/(\d+)", "__PECAHAN__")
MODEL, REPO, API = "gemma4:26b", "/tmp/repo", "http://127.0.0.1:11434"

def log(*a): print(f"[{(time.time() - T0) / 60:6.1f}m]", *a, flush=True)
def sh(c, t=2400):
    p = subprocess.run(c, shell=True, capture_output=True, text=True, timeout=t)
    if p.returncode: log(f"$ {c[:90]} → {p.returncode}: {(p.stdout + p.stderr)[-500:]}")
    return p.returncode

GPU = subprocess.run("nvidia-smi -L", shell=True, capture_output=True).returncode == 0
PARALEL = 3 if GPU else 1
log("perangkat:", "GPU T4×2" if GPU else "CPU", "· menit:", MENIT, "· ref:", REF)
sh("command -v zstd || (apt-get update -qq && apt-get install -y -qq zstd)")
sh("curl -fsSL https://ollama.com/install.sh | sh")
sh("mkdir -p /opt/node && V=$(curl -fsSL https://nodejs.org/dist/latest-v22.x/SHASUMS256.txt | grep -o 'node-v22[0-9.]*-linux-x64.tar.xz' | head -1) && curl -fsSL https://nodejs.org/dist/latest-v22.x/$V | tar -xJ -C /opt/node --strip-components=1")
if sh(f"git clone -q --depth 1 --filter=blob:none --sparse --branch {REF} https://github.com/{ASAL} {REPO} && git -C {REPO} sparse-checkout set {F}"):
    raise SystemExit("clone gagal")
if ASAL != "p2nshooter/ulyah.com":  # repo lain memakai mesin ulyah.com, sama seperti workflow situsnya
    if sh(f"git clone -q --depth 1 --filter=blob:none --sparse https://github.com/p2nshooter/ulyah.com /tmp/asal && git -C /tmp/asal sparse-checkout set sites/_engine && cp -r /tmp/asal/sites/_engine {REPO}/{F}/_engine && cp /tmp/asal/adsense-stack.json {REPO}/"):
        raise SystemExit("mesin tidak terambil")
os.environ.update(OLLAMA_MODELS="/tmp/ollama", OLLAMA_SCHED_SPREAD="1", OLLAMA_NUM_PARALLEL=str(PARALEL), OLLAMA_KEEP_ALIVE="30m", OLLAMA_CONTEXT_LENGTH="16384")
srv = subprocess.Popen(["ollama", "serve"], stdout=open("/tmp/ollama.log", "w"), stderr=subprocess.STDOUT)
for _ in range(90):
    try: urllib.request.urlopen(API + "/api/tags", timeout=5); break
    except Exception: time.sleep(2)
if sh(f"ollama pull {MODEL} > /tmp/pull.log 2>&1 || (tail -c 400 /tmp/pull.log; false)"): raise SystemExit("model tidak terunduh")
log("model siap")

def naskah(d): return glob.glob(f"{REPO}/{F}/{d}/content/articles/*.md")
situs = sorted(d for d in os.listdir(f"{REPO}/{F}") if os.path.isfile(f"{REPO}/{F}/{d}/site.json"))
if HANYA: situs = [d for d in situs if d in HANYA]
if PECAHAN: situs = situs[int(PECAHAN[1])::int(PECAHAN[2])]
situs.sort(key=lambda d: len(naskah(d)))  # yang paling sedikit artikelnya lebih dulu
grup = [g for g in (situs[i::PARALEL] for i in range(PARALEL)) if g]
teks = max(10, int(MENIT - (time.time() - T0) / 60 - (max(8, MENIT * 0.22) if GPU else 4)))
log(f"{len(situs)} situs · {len(grup)} penulis paralel · {teks} menit menulis")
mesin = []
for i, g in enumerate(grup):
    env = dict(os.environ, MESIN_LOKAL=API, MODEL_LOKAL=MODEL, SITUS=",".join(g), MENIT=str(teks), ANTRE_FOTO=f"/tmp/antre-{i}.jsonl", AUDIT_MANFAAT="0", TARGET_ARTIKEL="500", HARIAN="1" if GPU else "0")
    mesin.append(subprocess.Popen(["/opt/node/bin/node", f"{F}/_engine/mesin-artikel.mjs"], cwd=REPO, env=env, stdout=open(f"/tmp/mesin-{i}.log", "w"), stderr=subprocess.STDOUT))

def antrean():
    return [json.loads(l) for f in glob.glob("/tmp/antre-*.jsonl") for l in open(f) if l.strip()]
def berubah():
    out = subprocess.run(["git", "status", "--porcelain", "--untracked-files=all", "--", F], cwd=REPO, capture_output=True, text=True).stdout.splitlines()
    return [l[3:] for l in out if l.startswith("??") and l.endswith(".md")], [l[3:] for l in out if l[:2].strip() == "M" and l.endswith(".md")]
def kemas():
    baru, ubah = berubah()
    foto = [q["ke"] for q in antrean() if os.path.exists(q["ke"])]
    with tarfile.open("/kaggle/working/hasil.tmp", "w:gz") as t:
        for f in baru: t.add(f"{REPO}/{f}", arcname=f)
        for f in foto: t.add(f, arcname=os.path.relpath(f, REPO))
    os.replace("/kaggle/working/hasil.tmp", "/kaggle/working/hasil.tar.gz")
    patch = subprocess.run(["git", "diff", "--", *ubah], cwd=REPO, capture_output=True, text=True).stdout if ubah else ""
    open("/kaggle/working/ubah.patch", "w").write(patch)
    r = {"naskah_baru": len(baru), "diubah": len(ubah), "foto": len(foto), "situs": sorted({f.split("/")[1] for f in baru + ubah})}
    json.dump(r, open("/kaggle/working/ringkasan.json", "w"))
    return f"{r['naskah_baru']} naskah baru · {r['diubah']} diubah · {r['foto']} foto · {len(r['situs'])} situs"

posisi = [0] * len(mesin)
def tampilkan():
    for i in range(len(mesin)):
        with open(f"/tmp/mesin-{i}.log") as f:
            f.seek(posisi[i]); teks_baru = f.read(); posisi[i] = f.tell()
        for l in teks_baru.splitlines():
            if l.strip(): log(f"[{i}] {l[:220]}")
batas, n = time.time() + (teks + 20) * 60, 0
while any(p.poll() is None for p in mesin) and time.time() < batas:
    time.sleep(60); tampilkan(); n += 1
    if n % 10 == 0: log("terkemas:", kemas())
for p in mesin:
    if p.poll() is None: p.kill()
tampilkan(); log("naskah:", kemas())

antre = antrean()
if GPU and antre:
    srv.terminate(); srv.wait(90)
    try:
        import torch
        from diffusers import StableDiffusionXLPipeline, UNet2DConditionModel, EulerDiscreteScheduler
        from huggingface_hub import hf_hub_download
        from safetensors.torch import load_file
        base = "stabilityai/stable-diffusion-xl-base-1.0"
        unet = UNet2DConditionModel.from_config(base, subfolder="unet").to("cuda", torch.float16)
        unet.load_state_dict(load_file(hf_hub_download("ByteDance/SDXL-Lightning", "sdxl_lightning_4step_unet.safetensors"), device="cuda"))
        pipe = StableDiffusionXLPipeline.from_pretrained(base, unet=unet, torch_dtype=torch.float16, variant="fp16").to("cuda")
        pipe.scheduler = EulerDiscreteScheduler.from_config(pipe.scheduler.config, timestep_spacing="trailing")
        pipe.set_progress_bar_config(disable=True)
        log(f"melukis {len(antre)} foto")
        for j, q in enumerate(antre):
            if time.time() - T0 > (MENIT - 3) * 60: log("waktu foto habis"); break
            try:
                img = pipe(q.get("pendek") or q["prompt"], num_inference_steps=4, guidance_scale=0, width=1344, height=768).images[0]
                os.makedirs(os.path.dirname(q["ke"]), exist_ok=True)
                img.resize((1200, 686)).crop((0, 5, 1200, 680)).save(q["ke"], "WEBP", quality=75)
            except Exception as e:
                log("foto gagal:", str(e)[:150])
            if j % 40 == 39: log("terkemas:", kemas())
    except Exception as e:
        log("SDXL gagal:", str(e)[:300])

# foto yang tidak jadi: baris image dilepas, mesin GitHub melukisnya nanti
hilang = {os.path.basename(q["ke"]) for q in antre if not os.path.exists(q["ke"])}
if hilang:
    baru, ubah = berubah()
    for f in baru + ubah:
        s = open(f"{REPO}/{f}").read()
        m = re.search(r"^image: /img/(\S+)$", s, re.M)
        if m and m.group(1) in hilang:
            open(f"{REPO}/{f}", "w").write(re.sub(r"^image(Alt)?: .*\n", "", s, flags=re.M))
log("SELESAI:", kemas())
