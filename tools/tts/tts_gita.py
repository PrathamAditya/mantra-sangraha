"""Gita audio for Mantra Sangraha: speaks each verse (Sanskrit) and its Hindi meaning with AI4Bharat's Indic Parler-TTS
(Apache-2.0, https://huggingface.co/ai4bharat/indic-parler-tts) on a Modal GPU. Clips go to the Modal volume "gita-tts"
as /wav/<id>.wav; existing clips are skipped, so a run can be repeated. Assemble chapters locally with assemble.py.

  modal run tts_gita.py --items items.json            # generate everything listed (prepare_items.mjs writes it)
  modal run tts_gita.py --items samples.json --limit 6

Needs a Modal secret "huggingface" holding HF_TOKEN for an account that has accepted the model's terms."""
import json
import modal

app = modal.App("mantra-gita-tts")
vol = modal.Volume.from_name("gita-tts", create_if_missing=True)
hf_cache = modal.Volume.from_name("hf-cache", create_if_missing=True)
image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("git", "ffmpeg")
    .pip_install("torch==2.4.1", "git+https://github.com/huggingface/parler-tts.git", "soundfile", "sentencepiece")
    .env({"HF_HOME": "/hf"})
)
MODEL = "ai4bharat/indic-parler-tts"


@app.cls(image=image, gpu="L4", volumes={"/out": vol, "/hf": hf_cache}, secrets=[modal.Secret.from_name("huggingface")],
         timeout=3600, max_containers=8, scaledown_window=120)
class Speaker:
    @modal.enter()
    def load(self):
        import torch
        from parler_tts import ParlerTTSForConditionalGeneration
        from transformers import AutoTokenizer
        self.torch = torch
        self.model = ParlerTTSForConditionalGeneration.from_pretrained(MODEL).to("cuda")
        self.tok = AutoTokenizer.from_pretrained(MODEL)
        self.dtok = AutoTokenizer.from_pretrained(self.model.config.text_encoder._name_or_path)
        self.sr = self.model.config.sampling_rate

    @modal.method()
    def speak(self, items: list[dict]) -> list[dict]:
        """items: {id, text, desc, seed}. Writes /out/wav/<id>.wav and returns {id, seconds} for each."""
        import os
        import soundfile as sf
        os.makedirs("/out/wav", exist_ok=True)
        done = []
        for it in items:
            path = f"/out/wav/{it['id']}.wav"
            if os.path.exists(path):
                done.append({"id": it["id"], "seconds": sf.info(path).duration, "cached": True})
                continue
            self.torch.manual_seed(it.get("seed", 7))
            d = self.dtok(it["desc"], return_tensors="pt").to("cuda")
            p = self.tok(it["text"], return_tensors="pt").to("cuda")
            with self.torch.inference_mode():
                g = self.model.generate(input_ids=d.input_ids, attention_mask=d.attention_mask,
                                        prompt_input_ids=p.input_ids, prompt_attention_mask=p.attention_mask)
            wav = g.cpu().numpy().squeeze()
            sf.write(path, wav, self.sr)
            done.append({"id": it["id"], "seconds": len(wav) / self.sr})
        vol.commit()
        return done


@app.local_entrypoint()
def main(items: str, limit: int = 0, chunk: int = 12):
    todo = json.load(open(items))
    if limit:
        todo = todo[:limit]
    batches = [todo[k:k + chunk] for k in range(0, len(todo), chunk)]
    out = []
    for res in Speaker().speak.map(batches):
        out += res
        print(f"{len(out)}/{len(todo)} clips")
    json.dump(out, open(items.replace(".json", "") + ".done.json", "w"), ensure_ascii=False, indent=0)


@app.function(image=image, volumes={"/out": vol}, timeout=1800)
def assemble(ch: int, n: int, gap: float = 0.8, between: float = 1.4, bitrate: str = "48k") -> dict:
    """Joins chapter ch's clips into /out/gita/<ch>.mp3: each verse in Sanskrit, a short pause, its Hindi meaning,
    a longer pause. Writes /out/gita/<ch>.json with [saStart, saEnd, hiStart, hiEnd] seconds per verse."""
    import os
    import subprocess
    import numpy as np
    import soundfile as sf

    def clip(path):
        x, sr = sf.read(path, dtype="float32")
        if x.ndim > 1:
            x = x.mean(axis=1)
        loud = np.flatnonzero(np.abs(x) > 0.02)  # trim the model's leading/trailing silence
        if len(loud):
            x = x[max(0, loud[0] - int(0.05 * sr)): loud[-1] + int(0.12 * sr)]
        rms = float(np.sqrt(np.mean(x ** 2))) or 1.0  # even out loudness between clips
        x = x * min(0.075 / rms, 0.95 / (float(np.abs(x).max()) or 1.0))
        return x, sr

    pieces, seg, t, sr = [], [], 0.0, None
    def silence(s):
        nonlocal t
        pieces.append(np.zeros(int(s * sr), dtype="float32")); t += int(s * sr) / sr
    for v in range(1, n + 1):
        sa, sr = clip(f"/out/wav/{ch}-{v}-sa.wav")
        if not pieces:
            silence(0.4)
        a = t; pieces.append(sa); t += len(sa) / sr; b = t
        hp = f"/out/wav/{ch}-{v}-hi.wav"
        if os.path.exists(hp):
            silence(gap)
            hi, _ = clip(hp)
            c = t; pieces.append(hi); t += len(hi) / sr; d = t
        else:
            c = d = b
        seg.append([round(a, 2), round(b, 2), round(c, 2), round(d, 2)])
        silence(between)
    pcm = np.concatenate(pieces).astype("float32")
    os.makedirs("/out/gita", exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "pipe:0",
                    "-ar", "24000", "-ac", "1", "-b:a", bitrate, f"/out/gita/{ch}.mp3"], input=pcm.tobytes(), check=True)
    json.dump({"ch": ch, "seg": seg}, open(f"/out/gita/{ch}.json", "w"))
    vol.commit()
    return {"ch": ch, "minutes": round(t / 60, 1), "mb": round(os.path.getsize(f"/out/gita/{ch}.mp3") / 1e6, 2)}


@app.local_entrypoint()
def assemble_all(chapters: str = "1-18"):
    VERSES = [47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 34, 27, 20, 24, 28, 78]  # as in src/gita.js (700)
    lo, hi = (int(x) for x in chapters.split("-")) if "-" in chapters else (int(chapters), int(chapters))
    for r in assemble.starmap([(c, VERSES[c - 1]) for c in range(lo, hi + 1)]):
        print(r)
