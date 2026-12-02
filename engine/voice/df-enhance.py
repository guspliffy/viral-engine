"""DeepFilterNet3 speech enhancer (open source, MIT/Apache, CPU) for one WAV: python engine/voice/df-enhance.py in.wav out.wav [atten_lim_db]
Used by bm-voices.mjs for voices with "df": <dB> (Bloody Mary Zoe, 2 Dec 2026: Jonny "could be cleaner"). atten_lim_db caps how much it
removes (20 keeps the highs: the lines lose < 5 % of their energy above 4 kHz; below ~15 the gaps stay breathier). In: any rate, mono/stereo.
Out: float WAV 48 kHz mono. Runs in engine/voice/.venv-vox (deepfilternet 0.5.6 + deepfilterlib installed there with --no-deps: its torchaudio pin is too
old for this torch, so a shim stands in for torchaudio.backend). The weights come from Hugging Face fal/DeepFilterNet3 (the official GitHub download is
blocked here) and are converted once into engine/voice/models/DeepFilterNet3/ (git-ignored). Deterministic (no sampling)."""
import sys, os, types
HERE = os.path.dirname(os.path.abspath(__file__)); MD = os.path.join(HERE, "models", "DeepFilterNet3")
import torch, torchaudio, numpy as np, soundfile as sf
b = types.ModuleType("torchaudio.backend"); c = types.ModuleType("torchaudio.backend.common")
class AudioMetaData: pass
c.AudioMetaData = AudioMetaData; b.common = c
sys.modules["torchaudio.backend"] = b; sys.modules["torchaudio.backend.common"] = c
if not os.path.exists(os.path.join(MD, "checkpoints", "model_120.ckpt")):
    from huggingface_hub import hf_hub_download
    from safetensors.torch import load_file
    os.makedirs(os.path.join(MD, "checkpoints"), exist_ok=True)
    import shutil
    shutil.copy(hf_hub_download("fal/DeepFilterNet3", "config.ini"), os.path.join(MD, "config.ini"))
    torch.save(load_file(hf_hub_download("fal/DeepFilterNet3", "model.safetensors")), os.path.join(MD, "checkpoints", "model_120.ckpt"))
from df.enhance import init_df, enhance
from df.model import ModelParams
src, dst = sys.argv[1], sys.argv[2]
lim = float(sys.argv[3]) if len(sys.argv) > 3 else None
model, st, _ = init_df(model_base_dir=MD, log_level="ERROR")
w, wsr = sf.read(src, dtype="float32")
if w.ndim > 1: w = w.mean(1)
t = torchaudio.functional.resample(torch.from_numpy(w)[None], wsr, ModelParams().sr)
e = torchaudio.functional.resample(enhance(model, st, t, atten_lim_db=lim), ModelParams().sr, 48000)
sf.write(dst, e[0].numpy(), 48000, subtype="FLOAT")
