"""How natural and clean a voice sounds, in numbers, so weak takes are dropped before Jonny listens (voice base, 23 Dec 2026).
  engine/voice/.venv-vox/bin/python -m pip install -q speechmos onnxruntime librosa praat-parselmouth huggingface_hub
On a fresh machine (25 Dec 2026, coin game: the newest torch can no longer open the UTMOS model, the check crashed with a long trace):
  python3 -m venv /tmp/vv && /tmp/vv/bin/pip install -q torch==2.6.0 --index-url https://download.pytorch.org/whl/cpu
  /tmp/vv/bin/pip install -q speechmos onnxruntime librosa praat-parselmouth huggingface_hub soundfile      (~2 min; then /tmp/vv/bin/python3 for the line below)
  engine/voice/.venv-vox/bin/python qa/voicenatural.py <take.wav> [...]      ~1.5 s per clip on 4 cores
natural = UTMOS (1-5), clean = DNSMOS overall (1-5), pitch = median Hz, drift = semitones between the clip's pitch and the
median of its voice's ref (only with --ref <ref.wav>). It ranked the voices the way Jonny heard them: the whispery girl he
called "like a bad speaker" 1.5, the Lusca boy he called "way better" 4.4, the narrator he likes 4.1.
WEAK = natural under 2.5 or clean under 2.4; HIGH = more than 5 semitones above the ref (the voice was re-invented).
Compare takes of the same line and voice; shouts and small children score lower than calm adults."""
import os, subprocess, sys, warnings, zipfile
from concurrent.futures import ProcessPoolExecutor
warnings.filterwarnings("ignore")
import numpy as np, torch

NATURAL, CLEAN, HIGH = 2.5, 2.4, 5.0

def model_path():
    """balacoon/utmos (the UTMOS22 strong learner as TorchScript) is saved for a graphics card: a copy for the CPU is made once"""
    from huggingface_hub import hf_hub_download
    src = hf_hub_download("balacoon/utmos", "utmos.jit"); dst = os.path.join(os.path.dirname(os.path.realpath(src)), "utmos-cpu.jit")
    if not os.path.exists(dst):
        with zipfile.ZipFile(src) as a, zipfile.ZipFile(dst + ".part", "w", zipfile.ZIP_STORED) as b:
            for i in a.infolist():
                d = a.read(i); b.writestr(i.filename, d.replace(b"cuda:0", b"cpu") if i.filename.endswith(".py") else d)
        os.replace(dst + ".part", dst)
    return dst

def load(p, sr):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).copy()

def pitch(p):
    import parselmouth
    f = parselmouth.Sound(load(p, 44100).astype(np.float64), 44100).to_pitch(0.01, 65, 600).selected_array["frequency"]
    return float(np.median(f[f > 0])) if (f > 0).any() else 0.0

def start(path):
    global UT
    torch.set_num_threads(1); UT = torch.jit.load(path, map_location="cpu").eval()

def one(p):
    from speechmos import dnsmos
    x = load(p, 16000)
    if len(x) < 4800: return p, None
    x = x / max(1e-6, np.abs(x).max()) * 0.7
    with torch.no_grad(): nat = float(UT((torch.from_numpy(x)[None] * 32767).to(torch.int16)))
    return p, (nat, float(dnsmos.run(x, 16000)["ovrl_mos"]), pitch(p))

if __name__ == "__main__":
    if not hasattr(torch.jit, "load"): sys.exit(f"voicenatural: torch {torch.__version__} can't open the UTMOS model. Install torch==2.6.0 (the two lines at the top of this file).")
    a = sys.argv[1:]; ref = 0.0
    if "--ref" in a: i = a.index("--ref"); ref = pitch(a[i + 1]); del a[i:i + 2]
    with ProcessPoolExecutor(min(4, os.cpu_count() or 1), initializer=start, initargs=(model_path(),)) as ex:
        for p, r in ex.map(one, a):
            if r is None: print(f"{p}: too short"); continue
            nat, clean, hz = r; drift = 12 * np.log2(hz / ref) if ref and hz else None
            print(f"{p}: natural {nat:.2f} clean {clean:.2f} pitch {hz:.0f} Hz" + (f" drift {drift:+.1f}" if drift is not None else "")
                  + ("  WEAK" if nat < NATURAL or clean < CLEAN else "") + ("  HIGH" if drift is not None and drift > HIGH else ""))
