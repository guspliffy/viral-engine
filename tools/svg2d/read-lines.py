"""Read an episode's lines with VoxCPM2 (legend channel, 26 Nov 2026), checked by Whisper, then tempo x1.15.
  engine/voice/.venv-vox/bin/python tools/svg2d/read-lines.py <lines.json> <out_dir> [ids...]
-> <out_dir>/<id>.wav (44.1 kHz mono, -16 LUFS, plus the voice's "gain_db": the legend kid takes +3.5, Jonny 26 Nov "the kids voice could be louder" in 3 videos; a line whose style or tone says "whisper" gets +8 dB unless its voice sets gain_db, Jonny 29 Nov "the whisper needs to be 150% louder") + <id>.words.json [[word, start, end], ...] (after the tempo change)
A voice picked from the voice base is {"cast": "girl"} (names in engine/voice/cast.json; README "The voice base").
A line may have a spoken spelling in the spec's "say" map (the subtitle keeps the written words).
A voice may set "pitch" (semitones, rubberband) for a younger read of the same voice, and "af" (an ffmpeg filter
chain run before the tempo, e.g. a brightening EQ). Every take is measured by qa/voicebright.py: MUFFLED = fix first.
Deterministic: each line's seed is fixed; a take Whisper hears wrong is retried with the next seed (up to 4).
LENGTH GUARD (4 Dec 2026, from the Adze: L29's first take ran 24 s of noise after 7 words and Whisper still passed it):
a take whose sound runs on more than JUNK_S past its last heard word, and more than as long again as the words, is
retried with the next seed; if every seed runs on, the best one is cut at the first quiet point after its last word."""
import json, os, re, subprocess, sys, time
import numpy as np, soundfile as sf, torch
from voxcpm import VoxCPM
from faster_whisper import WhisperModel
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "qa"))
import voicebright, voicecut
spec = json.load(open(sys.argv[1])); out = sys.argv[2]; only = set(sys.argv[3:])
TEMPO = spec.get("tempo", 1.15)
os.makedirs(out, exist_ok=True)
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cpu"); sr = m.tts_model.sample_rate
asr = WhisperModel("small", device="cpu", compute_type="int8")
REPO = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
CAST = {k: x for k, x in json.load(open(os.path.join(REPO, "engine/voice/cast.json"))).items() if not k.startswith("_")}
def voice(v):
    """a voice with "cast": "<name>" takes ref, ref_text, steps, ... from engine/voice/cast.json; its own keys win"""
    if "cast" not in v: return v
    if v["cast"] not in CAST: sys.exit(f"no voice '{v['cast']}' in engine/voice/cast.json (there are: {', '.join(CAST)})")
    return {**CAST[v["cast"]], **v}
def read(v, style, said):
    """One take. "ref_text" (the exact words of the ref clip) = CONTINUE mode: the model goes on speaking as the ref, so
    pitch and sound stay the ref's and the style text is not used. Without it = STYLE mode: a style text re-designs the
    voice, and child and female voices then climb far above their ref (girl 298 -> 408 Hz, voice base, 23 Dec 2026)."""
    kw = dict(inference_timesteps=v.get("steps", 10), cfg_value=v.get("cfg", 2.0), reference_wav_path=v["ref"])
    if v.get("ref_text"): return np.asarray(m.generate(text=said, prompt_wav_path=v["ref"], prompt_text=v["ref_text"], **kw), np.float32)
    return np.asarray(m.generate(text=f"({style}){said}", **kw), np.float32)
JUNK_S = 1.5   # seconds of sound after the last heard word that count as a run-on take
def sound_end(w, sr, floor_db=-50.0):
    """seconds: the end of the last 20 ms block louder than floor_db (trailing silence is not a run-on)"""
    h = max(1, sr // 50); n = len(w) // h
    if not n: return 0.0
    rms = np.sqrt((np.asarray(w[: n * h], np.float64).reshape(n, h) ** 2).mean(1)) + 1e-9
    loud = np.nonzero(20 * np.log10(rms) > floor_db)[0]
    return float((loud[-1] + 1) * h / sr) if len(loud) else 0.0
def run_on(words, dur):
    """seconds of sound after the last heard word when the take runs on (more than JUNK_S and more than the words' own length), else 0"""
    end = words[-1][2] if words else 0.0
    tail = dur - end
    return tail if tail > JUNK_S and tail > end else 0.0
def finished_times(words, done, tempo):
    """([[word, from, to]], counted back?): the times heard in the finished file when it holds the same words, else the raw take's, counted back"""
    k = lambda x: re.sub(r"[^a-z0-9]", "", x[0].lower())
    if words and [k(x) for x in words] == [k(x) for x in done]:
        return [[a[0], round(b[1], 3), round(b[2], 3)] for a, b in zip(words, done)], False
    lead = words[0][1] if words else 0
    return [[x[0], round(max(0, x[1] - lead) / tempo, 3), round(max(0, x[2] - lead) / tempo, 3)] for x in words], True
norm = lambda s: re.sub(r"[^a-z0-9 ]", "", s.lower().replace("1979", "nineteen seventy nine").replace("—", " ").replace("–", " ").replace("-", " ")).split()
def hear(w, rate=None):
    rate = rate or sr
    a = np.interp(np.arange(0, len(w) * 16000 // rate) * rate / 16000, np.arange(len(w)), w).astype(np.float32)
    segs, _ = asr.transcribe(a, word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    return [[x.word.strip(), x.start, x.end] for s in segs for x in s.words]
SLOW_S = float(os.environ.get("SLOW_S") or 0)   # cloud only (voices.yml): stop after a take whose one reading took longer than this; other runners read the rest. 0 = never
todo = [l for l in spec["lines"] if not only or l[0] in only]
for n, (lid, who, text, tone) in enumerate(todo):
    said = spec.get("say", {}).get(lid, text)   # spoken spelling (e.g. Hawaiian words) when it differs from the subtitle
    v = voice(spec["voices"][who]); style = ", ".join(s for s in [v.get("style", ""), tone] if s)
    if "gain_db" not in v and "whisper" in style.lower():   # a whisper at the narrator's -16 LUFS still sounds too quiet over music (Jonny 29 Nov, The Watcher: "the whisper needs to be 150% louder")
        v = {**v, "gain_db": 8}; print(f"  {lid}: whispered line, +8 dB over the narrator (set the voice's gain_db to change it)", flush=True)
    best = None; t0 = time.monotonic()
    for k in range(4):
        seed = 1000 + int(re.sub(r"\D", "", lid)) * 7 + (50 if re.search(r"[a-z]$", lid) else 0) + k * 101   # ids like L03b (Hand of Glory, 10 Dec)
        torch.manual_seed(seed); np.random.seed(seed)
        w = read(v, style, said)
        words = hear(w)
        want, got = norm(said), norm(" ".join(x[0] for x in words))
        miss = len(set(want) ^ set(got))
        junk = run_on(words, sound_end(w, sr))
        if junk: print(f"  LONG: {lid} seed {seed} runs {junk:.1f} s past its last word; next seed", flush=True)
        score = miss + (100 if junk else 0)   # a run-on take is picked only when every seed runs on
        if best is None or score < best[0]: best = (score, w, words, seed)
        if not junk and miss <= 1 and abs(len(want) - len(got)) <= 1: break
    each = (time.monotonic() - t0) / (k + 1)
    score, w, words, seed = best; miss = score % 100
    raw = f"{out}/{lid}.raw.wav"; sf.write(raw, w, sr)
    if score >= 100 and words:   # every seed ran on: keep the words, cut at the first quiet point after the last one
        cut = voicecut.quiet_after(raw, words[-1][2]) or words[-1][2] + 0.4
        w = w[: int(cut * sr)]; sf.write(raw, w, sr)
        print(f"  LONG: {lid} every seed ran on; cut at {cut:.2f} s (after the last word); listen to its tail", flush=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", (v["af"] + "," if v.get("af") else "") + (f"rubberband=pitch={2 ** (v['pitch'] / 12):.5f}," if v.get("pitch") else "") + f"atempo={TEMPO},loudnorm=I=-16:TP=-2," + (f"volume={v['gain_db']}dB,alimiter=limit=0.95," if v.get("gain_db") else "") + "silenceremove=start_periods=1:start_threshold=-50dB",
                    "-ar", "44100", "-ac", "1", f"{out}/{lid}.wav"], check=True)
    os.remove(raw)
    # word times are heard in the finished file. Counting them back from the raw take put the words up to 0.74 s off (The Evil Eye, 30 Dec 2026:
    # median 0.39 s over 40 takes), because the trim cuts only silence and keeps the breath in front of the first word.
    done = hear(*sf.read(f"{out}/{lid}.wav", dtype="float32"))
    times = finished_times(words, done, TEMPO)
    if times[1]: print(f"  WORDS: {lid} was heard differently in the finished file; its times are counted back from the raw take, run wordcheck.mjs", flush=True)
    json.dump(times[0], open(f"{out}/{lid}.words.json", "w"))
    dur = sf.info(f"{out}/{lid}.wav").duration
    hi = voicebright.share(f"{out}/{lid}.wav")
    print(lid, who, f"{dur:.2f}s", "seed", seed, "miss", miss, f"hi {hi:.2f}%" if hi is not None else "", "|", " ".join(x[0] for x in words), flush=True)
    if hi is not None and hi < voicebright.LIMIT:
        print(f"  MUFFLED: {lid} ({who}) has {hi:.2f} % above 3 kHz (limit {voicebright.LIMIT}); give the voice an \"af\" EQ (see qa/voicebright.py) or a new read before anyone listens", flush=True)
    if voicecut.tail_db(f"{out}/{lid}.wav") > voicecut.LIMIT:
        print(f"  CUT: {lid} ({who}) ends while the voice still sounds; re-read it (qa/voicecut.py), and end any later trim at voicecut.quiet_after()", flush=True)
    if SLOW_S and each > SLOW_S and n < len(todo) - 1:   # a slow runner needs 4 to 7 min a reading, a normal one 40 s (La Cegua, 28 Dec 2026)
        print(f"SLOW runner: {each:.0f} s for one reading; it hands over what it has, left for others: " + " ".join(l[0] for l in todo[n + 1:]), flush=True); sys.exit(3)
