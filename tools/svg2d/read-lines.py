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
CAST = {
 "K": dict(f0=(225, 330), text="We went out in the boat before the sun was up. Papa let me hold the lantern, and I counted eleven fish. Can we go again tomorrow?", base=["A real eight year old boy, natural clear speaking voice with a full tone, talking normally to his father, studio recording", "A young boy, eight years old, warm bright natural voice, relaxed and curious, close microphone, clean studio sound"]),
 "F": dict(f0=(85, 150), text="My father taught me these waters when I was a boy. You keep the lantern lit, you watch the wind, and you never leave your line alone.", base=["A man of thirty five, a fisherman, warm deep natural chest voice, calm and kind, talking normally to his son, studio recording", "A father in his thirties, rich low natural speaking voice with a slightly rough edge, relaxed, close microphone, clean studio sound"]) }
def judge(q, who, miss):
    lo, hi = CAST[who]["f0"]; f = q["f0"]; off = 0 if lo <= f <= hi else min(abs(f - lo), abs(f - hi)) / 40
    return 3 * q["voiced"] + 2 * q["peri"] - off - .6 * miss - .08 * max(0, q["pres"] + 9) - .08 * max(0, q["air"] + 15) - .05 * max(0, -24 - q["pres"])
who_of = {l[0]: l[1] for l in spec["lines"]}; need = sorted({who_of[i] for i in only}); REF = {}
rep = []
for who in need:
    c = CAST[who]; best = []
    for d, desc in enumerate(c["base"]):
        for s in range(3):
            w = gen(c["text"], desc, None, 4100 + 37 * s + d * 500, 20); words = hear(w); miss = len(set(norm(c["text"])) ^ set(norm(" ".join(x[0] for x in words)))); q = meas(w); sc = round(judge(q, who, miss), 2)
            f = f"{out}/ref-{who}-{d}{s}.wav"; sf.write(f, w, sr, subtype="PCM_16"); best.append((sc, f)); print("REF", who, d, s, sc, miss, json.dumps(q), flush=True); rep.append(["ref", who, f"{d}{s}", sc, miss, q])
    best.sort(reverse=True); REF[who] = best[0][1]; print("REF PICK", who, REF[who], flush=True)
STY = {"K": "a boy of eight, natural clear voice", "F": "a fisherman, warm natural voice"}
TONE = {"L02": "quiet and amazed", "L07": "small, a little afraid", "L09": "worried", "L13": "surprised, laughing with relief, calling out", "L15": "brave, crying, loud", "L17": "screaming, crying, desperate", "L18": "hopeful, holding back tears", "L03": "shouting, alarmed", "L06": "out of breath, frightened, fast", "L08": "slow, serious, low", "L10": "warm and calm, then very serious", "L11": "quiet, tense, low", "L12": "shouting", "L14": "calm, low", "L16": "tender, slow, sad"}
for lid, who, text, _ in spec["lines"]:
    if lid not in only: continue
    said = spec.get("say", {}).get(lid, text)
    for k in range(5):
        w = gen(said, f"{STY[who]}, {TONE[lid]}", REF[who], 1000 + int(lid[1:]) * 7 + k * 101); words = hear(w); miss = len(set(norm(said)) ^ set(norm(" ".join(x[0] for x in words)))); q = meas(w)
        sf.write(f"{out}/{lid}-{k}.wav", w, sr, subtype="PCM_16"); json.dump(words, open(f"{out}/{lid}-{k}.words.json", "w")); sc = round(judge(q, who, miss), 2)
        print(lid, k, sc, miss, json.dumps(q), "|", " ".join(x[0] for x in words), flush=True); rep.append([lid, who, k, sc, miss, q])
json.dump(rep, open(f"{out}/report-{only[0]}.words.json", "w"))
