# throwaway branch only: the Lusca boy as a teenager. Refs are designed from a text description (no recording), the best by measurement is kept, then every line is read 5x at 25 steps, no tempo change.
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

# one shard = one description of a teenage boy; 6 designed references, the 2 best by measure read all seven lines, 3 takes each
LO, HI = 160, 222
DESC = ["A real fourteen year old boy, his voice has just started to get deeper, natural clear full tone, talking normally to his father, studio recording",
 "A teenage boy of thirteen, warm natural boyish voice, not a small child, relaxed, close microphone, clean studio sound",
 "A teenage boy, fifteen, young male voice, light tenor, honest and clear, talking normally, studio recording",
 "A fourteen year old teenage boy, slightly husky young male voice, full chest tone, calm and friendly, clean studio recording"]
TEXT = "We went out in the boat before the sun was up. Papa let me hold the lantern, and I counted eleven fish. Can we go again tomorrow?"
def judge(q, miss, lo=LO, hi=HI):
    f = q["f0"]; off = 0 if lo <= f <= hi else min(abs(f - lo), abs(f - hi)) / 30
    return round(3 * q["voiced"] + 2 * q["peri"] - off - .6 * miss - .08 * max(0, q["pres"] + 9) - .08 * max(0, q["air"] + 15) - .05 * max(0, -24 - q["pres"]), 2)
D = {"L02": 0, "L07": 1, "L09": 2, "L13": 3}[only[0]]; rep = []; refs = []
for s in range(6):
    w = gen(TEXT, DESC[D], None, 7100 + 37 * s + D * 500, 20); words = hear(w); miss = len(set(norm(TEXT)) ^ set(norm(" ".join(x[0] for x in words)))); q = meas(w); sc = judge(q, miss)
    f = f"{out}/ref-T{D}{s}.wav"; sf.write(f, w, sr, subtype="PCM_16"); refs.append((sc, f"T{D}{s}", f)); rep.append([f"T{D}{s}", sc, miss, q]); print("REF", D, s, sc, miss, json.dumps(q), flush=True)
refs.sort(reverse=True)
TONE = {"L02": "amazed, clear voice", "L07": "asking, a little afraid, clear voice", "L09": "worried", "L13": "surprised, laughing with relief, calling out", "L15": "brave, close to tears, loud", "L17": "shouting, desperate", "L18": "hopeful, asking, clear voice, holding back tears"}
for _, tag, ref in refs[:2]:
    for lid, who, text, _t in spec["lines"]:
        if who != "K": continue
        said = spec.get("say", {}).get(lid, text)
        for k in range(3):
            w = gen(said, f"a fourteen year old boy, natural clear voice, {TONE[lid]}", ref, 3000 + int(lid[1:]) * 7 + k * 101); words = hear(w); miss = len(set(norm(said)) ^ set(norm(" ".join(x[0] for x in words)))); q = meas(w); n = f"{lid}-{tag}-{k}"
            sf.write(f"{out}/{n}.wav", w, sr, subtype="PCM_16"); json.dump(words, open(f"{out}/{n}.words.json", "w")); sc = judge(q, miss, LO, 300)
            print(n, sc, miss, json.dumps(q), "|", " ".join(x[0] for x in words), flush=True); rep.append([n, sc, miss, q])
json.dump(rep, open(f"{out}/report-T{D}.words.json", "w"))
