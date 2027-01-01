#!/usr/bin/env python3
"""Otak penulis pusat: satu alamat gaya Ollama (127.0.0.1:11434) untuk semua penulis naskah (film dan Media Bahari).

Pemilik, 28 Des 2026: „harus ada satu CPU sebagai penulis naskah dan narasi … yg berjalan terlebih dahulu“ dan „di website
ulyah.com jg banyak api key yg mungkin bisa berguna untuk membantu 1 CPU penulis naskah“. Urutan yang dicoba tiap permintaan:
  1. gudang kunci situs ulyah.com lewat Worker (/pusat/tulis) — kuncinya tidak pernah keluar dari Worker;
  2. GitHub Models dengan token workflow ini (jatah gratis harian);
  3. model terbuka di CPU runner ini sendiri (Ollama, gemma4:e4b) — tidak punya kuota, jadi penulis tidak pernah berhenti.
Semuanya gratis. Yang dicetak hanya jumlah permintaan per sumber.

  python3 otak.py &            menjalankan
  python3 otak.py ringkas      mencetak pemakaian"""
import json, os, re, subprocess, sys, threading, time, urllib.error, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

API, TOKEN = os.environ.get("PUSAT_API", "https://api.ulyah.com"), os.environ.get("PUSAT_TOKEN", "")
GH = os.environ.get("GH_MODELS_TOKEN", "")
LOKAL = os.environ.get("MODEL_LOKAL", "gemma4:e4b")
MODEL_GH = ["openai/gpt-4.1", "openai/gpt-4o", "meta/Llama-3.3-70B-Instruct"]  # mesin artikel memakai gpt-4.1-mini: jatahnya tidak diambil
istirahat, pakai, kunci = {}, {}, threading.Lock()


def log(*a):
    print(time.strftime("%H:%M:%S"), *a, flush=True)


def kirim(url, isi, kepala, t):
    kepala = {"content-type": "application/json", "user-agent": "pusat-penulis/1.0", **kepala}
    with urllib.request.urlopen(urllib.request.Request(url, json.dumps(isi).encode(), kepala), timeout=t) as r:
        return json.load(r)


def jeda(nama, detik, sebab):
    istirahat[nama] = time.time() + detik
    log(f"{nama} beristirahat {int(detik / 60)} menit ({sebab})")


def situs(sistem, isi, n, suhu):
    r = kirim(f"{API}/pusat/tulis", {"system": sistem, "prompt": isi, "maxTokens": n, "temperature": suhu}, {"authorization": f"Bearer {TOKEN}"}, 300)
    return r["text"], f"situs/{r.get('dari')}"


def github(model):
    def panggil(sistem, isi, n, suhu):
        r = kirim("https://models.github.ai/inference/chat/completions", {"model": model, "max_tokens": min(n, 4000), "temperature": suhu,
                  "messages": [{"role": "system", "content": sistem}, {"role": "user", "content": isi}]}, {"authorization": f"Bearer {GH}"}, 240)
        return r["choices"][0]["message"]["content"], f"github/{model.split('/')[1]}"
    return panggil


def siapkan_lokal():
    """Ollama dipasang hanya bila memang dibutuhkan, di port lain supaya tidak bertabrakan dengan alamat ini."""
    with kunci:
        if pakai.get("_lokal"):
            return
        log("menyiapkan model di CPU runner ini:", LOKAL)
        sh = lambda c: subprocess.run(c, shell=True, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        sh("command -v ollama || (curl -fsSL https://ollama.com/install.sh | sh)")
        env = dict(os.environ, OLLAMA_HOST="127.0.0.1:11500", OLLAMA_KEEP_ALIVE="60m", OLLAMA_CONTEXT_LENGTH="16384", OLLAMA_NUM_PARALLEL="1")
        subprocess.run("sudo systemctl stop ollama", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        subprocess.Popen(["ollama", "serve"], env=env, stdout=open("/tmp/ollama.log", "w"), stderr=subprocess.STDOUT)
        for _ in range(60):
            try:
                urllib.request.urlopen("http://127.0.0.1:11500/api/tags", timeout=5)
                break
            except Exception:
                time.sleep(2)
        subprocess.run(["ollama", "pull", LOKAL], env=env, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        pakai["_lokal"] = True


def lokal(sistem, isi, n, suhu, fmt=None):
    siapkan_lokal()
    badan = {"model": LOKAL, "stream": False, "think": False, "options": {"num_predict": n, "temperature": suhu},
             "messages": [{"role": "system", "content": sistem}, {"role": "user", "content": isi}]}
    if fmt:
        badan["format"] = fmt
    r = kirim("http://127.0.0.1:11500/api/chat", badan, {}, 3500)
    return r["message"]["content"], f"cpu/{LOKAL}"


def json_utuh(t):
    t = re.sub(r"```(json)?", "", t)
    a, b = t.find("{"), t.rfind("}")
    if a < 0 or b < a:
        return False
    for s in (t[a:b + 1], re.sub(r",\s*([}\]])", r"\1", t[a:b + 1].replace("“", '"').replace("”", '"'))):
        try:
            json.loads(s)
            return True
        except Exception:
            pass
    return False


def jawab(pesan, n, suhu, fmt):
    sistem = "\n\n".join(m["content"] for m in pesan if m["role"] == "system")
    isi = "\n\n".join(m["content"] for m in pesan if m["role"] != "system")
    if fmt == "json" and "json" not in (sistem + isi).lower():
        isi += "\n\nReply with JSON only."
    sumber = ([("situs", situs)] if len(TOKEN) >= 32 else []) + ([(m, github(m)) for m in MODEL_GH] if GH else [])
    for nama, panggil in sumber:
        if istirahat.get(nama, 0) > time.time():
            continue
        try:
            t, dari = panggil(sistem, isi, n, suhu)
        except urllib.error.HTTPError as e:
            ra = str(e.headers.get("retry-after") or "")
            if e.code in (401, 403, 404):
                jeda(nama, 12 * 3600, f"HTTP {e.code}")
            elif e.code == 429:
                jeda(nama, min(12 * 3600, int(ra)) if ra.isdigit() else 120, "kuota")
            elif e.code == 503:
                jeda(nama, 600, "semua kunci sedang beristirahat")
            else:  # 413 = permintaan terlalu panjang untuk model ini: sumber lain saja
                log(f"{nama}: HTTP {e.code}")
            continue
        except Exception as e:
            jeda(nama, 120, type(e).__name__)
            continue
        t = re.sub(r"(?s)<think>.*?</think>", "", t or "").strip()
        if not t or (fmt == "json" and not json_utuh(t)):
            pakai["jawaban rusak"] = pakai.get("jawaban rusak", 0) + 1
            continue
        pakai[dari] = pakai.get(dari, 0) + 1
        return t
    t, dari = lokal(sistem, isi, n, suhu, fmt)
    pakai[dari] = pakai.get(dari, 0) + 1
    return t


class Layan(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def balas(self, isi, kode=200):
        b = json.dumps(isi).encode()
        self.send_response(kode)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def do_GET(self):
        self.balas({"models": []} if self.path == "/api/tags" else {k: v for k, v in pakai.items() if not k.startswith("_")})

    def do_POST(self):
        r = json.loads(self.rfile.read(int(self.headers.get("content-length") or 0)))
        o = r.get("options") or {}
        try:
            self.balas({"message": {"role": "assistant", "content": jawab(r["messages"], int(o.get("num_predict") or 1500), float(o.get("temperature") or 0.6), r.get("format"))}})
        except Exception as e:
            log("gagal:", type(e).__name__, str(e)[:200])
            self.balas({"error": type(e).__name__}, 500)


if __name__ == "__main__":
    if sys.argv[1:] == ["ringkas"]:
        with urllib.request.urlopen("http://127.0.0.1:11434/pakai", timeout=10) as r:
            print("sumber tulisan:", " · ".join(f"{k} {v}×" for k, v in sorted(json.load(r).items(), key=lambda x: -x[1])) or "-")
    else:
        subprocess.run("sudo systemctl stop ollama", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        log("otak siap ·", "gudang situs" if len(TOKEN) >= 32 else "tanpa gudang situs", "·", "GitHub Models" if GH else "tanpa GitHub Models", "· cadangan", LOKAL)
        ThreadingHTTPServer(("127.0.0.1", 11434), Layan).serve_forever()
