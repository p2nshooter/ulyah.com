#!/usr/bin/env python3
# Foto artikel di GPU T4 gratis (Google Colab): SDXL-Lightning 4 langkah, tanpa kunci apa pun. Dijalankan oleh
# film/colab_run.py; daftar pekerjaan [{n, prompt}] mengisi __JOBS__, hasil /kaggle/working/out/<n>.webp (1200x675).
import base64, json, subprocess, sys, time
from pathlib import Path
T0 = time.time()
def log(*a): print(f'[{(time.time() - T0) / 60:5.1f}m]', *a, flush=True)
JOBS = json.loads(base64.b64decode('__JOBS__').decode('utf-8'))
OUT = Path('/kaggle/working/out'); OUT.mkdir(parents=True, exist_ok=True)
subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'diffusers>=0.32', 'accelerate'], check=False)
import torch
from diffusers import StableDiffusionXLPipeline, UNet2DConditionModel, EulerDiscreteScheduler
from huggingface_hub import hf_hub_download
from safetensors.torch import load_file
base = 'stabilityai/stable-diffusion-xl-base-1.0'
unet = UNet2DConditionModel.from_config(UNet2DConditionModel.load_config(base, subfolder='unet')).to('cuda', torch.float16)
unet.load_state_dict(load_file(hf_hub_download('ByteDance/SDXL-Lightning', 'sdxl_lightning_4step_unet.safetensors'), device='cuda'))
pipe = StableDiffusionXLPipeline.from_pretrained(base, unet=unet, torch_dtype=torch.float16, variant='fp16', use_safetensors=True).to('cuda')
pipe.scheduler = EulerDiscreteScheduler.from_config(pipe.scheduler.config, timestep_spacing='trailing')
pipe.set_progress_bar_config(disable=True)
log(len(JOBS), 'foto')
jadi = 0
for i, j in enumerate(JOBS):
    try:
        img = pipe(j['prompt'], num_inference_steps=4, guidance_scale=0, width=1344, height=768, generator=torch.Generator('cuda').manual_seed(1000 + int(j['n']))).images[0]
        img.resize((1200, 686)).crop((0, 5, 1200, 680)).save(OUT / f"{j['n']}.webp", 'WEBP', quality=75); jadi += 1
    except Exception as e: log('gagal:', type(e).__name__)
    if i % 25 == 24: log(jadi, 'dari', len(JOBS))
log('selesai:', jadi, 'foto')
