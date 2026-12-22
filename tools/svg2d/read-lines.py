# throwaway branch only: Lusca voices, casting + takes. Refs are designed from a text description (no recording), the best by measurement is kept, then every line is read 5x at 25 steps, no tempo change.
import json, os, re, sys, numpy as np, soundfile as sf, torch
from voxcpm import VoxCPM
from faster_whisper import WhisperModel
spec = json.load(open(sys.argv[1])); out = sys.argv[2]; only = sys.argv[3:]; os.makedirs(out, exist_ok=True)
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cpu"); sr = m.tts_model.sample_rate
asr = WhisperModel("small", device="cpu", compute_type="int8")
def hear(w):
    a = np.interp(np.arange(0, len(w) * 16000 // sr) * sr / 16000, np.arange(len(w)), w).astype(np.float32)
    segs, _ = asr.transcribe(a, word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    return [[x.word.strip(), round(x.start, 3), round(x.end, 3)] for s in segs for x in s.words]
def meas(x):
    n = int(sr * .04); V = []; P = []; F = []; e = [np.sqrt((x[i:i+n]**2).mean()) for i in range(0, len(x)-n, n//2)]; th = max(e) * .08
    for i in range(0, len(x)-n, n//2):
        f = x[i:i+n]
        if np.sqrt((f**2).mean()) < th: continue
        F.append(np.abs(np.fft.rfft(f * np.hanning(n)))**2); f = f - f.mean(); a = np.correlate(f, f, "full")[n-1:]; a = a / (a[0] + 1e-9); lo, hi = sr // 450, sr // 80; k = lo + int(np.argmax(a[lo:hi])); V.append(a[k]); P.append(sr / k)
    V = np.array(V); P = np.array(P); v = V > .5; S = np.mean(F, 0); fr = np.fft.rfftfreq(n, 1 / sr); b = lambda a, c: float(round(10 * np.log10(S[(fr >= a) & (fr < c)].sum() / S.sum() + 1e-12), 1))
    return dict(dur=round(len(x) / sr, 2), voiced=round(float(v.mean()), 2), peri=round(float(np.median(V)), 2), f0=int(np.median(P[v])) if v.any() else 0, f0sd=int(P[v].std()) if v.any() else 0, low=b(80, 300), lowmid=b(300, 1000), mid=b(1000, 3000), pres=b(3000, 6000), air=b(6000, 14000))
norm = lambda s: re.sub(r"[^a-z0-9 ]", "", s.lower().replace("—", " ").replace("-", " ")).split()
def gen(text, style, ref, seed, steps=25, cfg=2.0):
    torch.manual_seed(seed); np.random.seed(seed)
    return np.asarray(m.generate(text=f"({style}){text}" if style else text, reference_wav_path=ref, inference_timesteps=steps, cfg_value=cfg), np.float32)

REF = "engine/voice/targets/fisher-son-ref.wav"
JOB = {"L02": ["L02", "L13"], "L07": ["L07", "L18"], "L09": ["L09", "L15"], "L13": ["L17"]}
TONE = {"L02": ["amazed, clear voice", "in awe, natural"], "L07": ["asking, a little afraid, clear voice", "worried question, natural"], "L09": ["worried", "uneasy, asking, natural"], "L13": ["surprised, laughing with relief, calling out", "happy and relieved, loud"], "L15": ["brave, close to tears, loud", "determined, emotional"], "L17": ["shouting, desperate", "crying out in fear"], "L18": ["hopeful, asking, clear voice, holding back tears", "asking, hopeful, natural"]}
text = {l[0]: l[2] for l in spec["lines"]}; rep = []
for lid in JOB[only[0]]:
    said = spec.get("say", {}).get(lid, text[lid])
    for k in range(9 if len(JOB[only[0]]) > 1 else 12):
        w = gen(said, f"a fourteen year old boy, natural clear voice, {TONE[lid][k % 2]}", REF, 9000 + int(lid[1:]) * 7 + k * 101, 30); words = hear(w); miss = len(set(norm(said)) ^ set(norm(" ".join(x[0] for x in words)))); q = meas(w); n = f"{lid}-s{k:02d}"
        sf.write(f"{out}/{n}.wav", w, sr, subtype="PCM_16"); json.dump(words, open(f"{out}/{n}.words.json", "w")); print(n, miss, json.dumps(q), flush=True); rep.append([n, 0, miss, q])
json.dump(rep, open(f"{out}/report-S{only[0]}.words.json", "w"))
