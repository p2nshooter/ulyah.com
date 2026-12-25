# Uji sekali jalan: kecepatan gemma4:26b (GPU T4×2, lalu CPU) dan satu gambar SDXL-Lightning.
import json, os, shutil, subprocess, threading, time, urllib.request
T0 = time.time()
def log(*a): print(f"[{time.time()-T0:5.0f}s]", *a, flush=True)
def sh(c, t=1500):
    p = subprocess.run(c, shell=True, capture_output=True, text=True, timeout=t)
    log(f"$ {c[:80]} → {p.returncode} " + (p.stdout + p.stderr).strip()[-600:].replace("\n", " ⏎ "))
    return p.returncode
sh("nproc; free -g | sed -n 2p; df -h /tmp /kaggle/working | tail -2; nvidia-smi -L | cut -c1-30")
sh("command -v zstd || (apt-get update -qq && apt-get install -y -qq zstd)", 600)
sh("curl -fsSL https://ollama.com/install.sh | sh", 900)
os.environ.update(OLLAMA_MODELS="/tmp/ollama", OLLAMA_SCHED_SPREAD="1", OLLAMA_NUM_PARALLEL="3", OLLAMA_KEEP_ALIVE="60m", OLLAMA_CONTEXT_LENGTH="12288")
srv = subprocess.Popen(["ollama", "serve"], stdout=open("/tmp/ollama.log", "w"), stderr=subprocess.STDOUT)
def api(path, body=None, t=1500):
    req = urllib.request.Request("http://127.0.0.1:11434" + path, data=json.dumps(body).encode() if body else None, headers={"content-type": "application/json"})
    return json.loads(urllib.request.urlopen(req, timeout=t).read())
for _ in range(90):
    try: api("/api/tags"); break
    except Exception: time.sleep(2)
M = "gemma4:26b"
sh(f"ollama pull {M} 2>&1 | tail -c 300", 1800)
sh("df -h /tmp | tail -1; du -sh /tmp/ollama")
def chat(p, n=500, **opt):
    return api("/api/chat", {"model": M, "messages": [{"role": "user", "content": p}], "stream": False, "think": False, "options": {"num_predict": n, "temperature": 0.6, **opt}})
def laju(r): return round(r.get("eval_count", 0) / max(1e-9, r.get("eval_duration", 1) / 1e9), 1)
def baca(r): return round(r.get("prompt_eval_count", 0) / max(1e-9, r.get("prompt_eval_duration", 1) / 1e9), 1)
r = chat("Say OK.", 5); log("muat model s:", round(r.get("load_duration", 0) / 1e9, 1))
P = "Write a practical, specific 400-word section of a home maintenance article about removing limescale from a shower head. Plain Markdown, no preamble."
r = chat(P); log("GPU 1 permintaan tok/s:", laju(r), "· baca prompt:", baca(r), "· kata:", len(r["message"]["content"].split()))
log("CUPLIKAN:", r["message"]["content"][:500].replace("\n", " ⏎ "))
hasil = []
def w(i): hasil.append(chat(P + f" Focus on method number {i + 1}.", 500))
t = time.time(); th = [threading.Thread(target=w, args=(i,)) for i in range(3)]; [x.start() for x in th]; [x.join() for x in th]
log("GPU 3 paralel, total tok/s:", round(sum(x.get("eval_count", 0) for x in hasil) / (time.time() - t), 1))
sh("nvidia-smi --query-gpu=memory.used,utilization.gpu --format=csv,noheader; grep -m3 -iE 'offload|layers' /tmp/ollama.log | cut -c1-160")
long = "Summarise the following in one sentence: " + ("Regular cleaning keeps fittings working and avoids scale build-up. " * 150)
r = chat(long, 60, num_gpu=0); log("CPU (num_gpu=0) baca prompt tok/s:", baca(r), "· tulis tok/s:", laju(r))
srv.terminate(); time.sleep(5); sh("rm -rf /tmp/ollama; df -h /tmp | tail -1")
import torch
from diffusers import StableDiffusionXLPipeline, UNet2DConditionModel, EulerDiscreteScheduler
from huggingface_hub import hf_hub_download
from safetensors.torch import load_file
base = "stabilityai/stable-diffusion-xl-base-1.0"
unet = UNet2DConditionModel.from_config(base, subfolder="unet").to("cuda", torch.float16)
unet.load_state_dict(load_file(hf_hub_download("ByteDance/SDXL-Lightning", "sdxl_lightning_4step_unet.safetensors"), device="cuda"))
pipe = StableDiffusionXLPipeline.from_pretrained(base, unet=unet, torch_dtype=torch.float16, variant="fp16").to("cuda")
pipe.scheduler = EulerDiscreteScheduler.from_config(pipe.scheduler.config, timestep_spacing="trailing")
log("SDXL siap")
t = time.time()
img = pipe("Editorial magazine photograph: close-up of a chrome shower head being soaked in a clear bag of vinegar, bright bathroom, natural light, sharp focus, realistic", negative_prompt="text, letters, watermark, logo", num_inference_steps=4, guidance_scale=0, width=1344, height=768).images[0]
log("1 gambar detik:", round(time.time() - t, 1))
img.resize((1200, 686)).crop((0, 5, 1200, 680)).save("/kaggle/working/contoh.webp", "WEBP", quality=80)
log("selesai")
