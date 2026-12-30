#!/tmp/vv/bin/python3
# The Pocong: stray voices. Every effect cut the mix uses (sound/fx/*.ogg and the shelf recordings listed in out/legend-pcg/mix/used.txt) and the finished stem WITHOUT the voices
# (out/legend-pcg/mix/novoice.wav = music + effects + rain before the carve; rest.wav = the same after the voice carve, a diagnostic: its spectrum has notches) go through faster_whisper ("base", vad off, English and automatic) AND the Silero voice detector that comes with it.
# whisper alone invents phrases on rain and breath ("I'm sorry", "Applause", "1.5%": measured on the shelf's rain), so:
#   OUR OWN CUTS (sound/fx): a word in either run (two letters or more) throws the cut away (--prune deletes the file and its fx.json entry);
#   SHELF RECORDINGS: thrown away (sound/rejected.json, the mix then takes another take) when the voice detector finds speech (0.3 s or more) in the file, whatever whisper says.
#   THE FINISHED STEM without the voices: whisper loops one phrase on any steady noise (measured), so it is judged by the voice detector: 0.3 s of speech = a stray voice.
#   /tmp/vv/bin/python3 storyboards/series/legend/pocong/sound/transcribe.py [--prune] [--stem-only] [name-part ...]   -> sound/TRANSCRIBED.txt, sound/rejected.json
import os, re, sys, glob, json, subprocess, warnings
import numpy as np
warnings.filterwarnings("ignore")
from faster_whisper import WhisperModel
from faster_whisper.vad import get_speech_timestamps, VadOptions
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
m = WhisperModel("base", device="cpu", compute_type="int8")
def load(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
def words(x, lang):
    seg, _ = m.transcribe(x, vad_filter=False, language=lang, beam_size=1, condition_on_previous_text=False, temperature=0.0)
    return " ".join(s.text.strip() for s in seg).strip()
def speech(x): return sum(t["end"] - t["start"] for t in get_speech_timestamps(x, VadOptions(threshold=0.5))) / 16000
CF = ROOT + "/out/legend-pcg/a1/trcache.json"; CACHE = json.load(open(CF)) if os.path.exists(CF) else {}
files = [] if "--stem-only" in sys.argv else sorted(glob.glob(HERE + "/fx/*.ogg"))
used = ROOT + "/out/legend-pcg/mix/used.txt"
if "--stem-only" not in sys.argv and os.path.exists(used): files += [ROOT + "/" + l for l in open(used).read().split("\n") if l.startswith("assets")]
files += [ROOT + "/out/legend-pcg/mix/novoice.wav", ROOT + "/out/legend-pcg/mix/rest.wav"]
ONLY = [a for a in sys.argv[1:] if not a.startswith("--")]
if ONLY: files = [p for p in files if any(o in os.path.basename(p) for o in ONLY)]
out = ["# The Pocong: every effect cut / shelf recording used and the stem without the voices, through faster_whisper base (vad off) + Silero VAD. 'none' = no word heard; sp = seconds of speech the voice detector finds."]
rej = json.load(open(HERE + "/rejected.json")) if os.path.exists(HERE + "/rejected.json") else {}
bad = []; fx = json.load(open(HERE + "/fx.json"))
for p in files:
    rel = os.path.relpath(p, ROOT); key = f"{rel}|{os.stat(p).st_mtime}"
    if key in CACHE: a, b, sp = CACHE[key]
    else: x = load(p); a, b, sp = words(x, "en"), words(x, None), speech(x); CACHE[key] = [a, b, sp]
    w = bool(re.search(r"[A-Za-z']{2,}", a + " " + b)); own = "/sound/fx/" in p
    verdict = ("THROWN AWAY" if (w if own else sp >= 0.3) else "none" if not w else "words but no speech in the file (whisper on noise): kept")
    out.append(f"{rel}: {verdict} | sp {sp:.2f} s | en: {a[:70]!r} auto: {b[:70]!r}" if w else f"{rel}: {verdict} | sp {sp:.2f} s"); print(out[-1], flush=True)
    if verdict == "THROWN AWAY":
        bad.append(rel)
        if own and "--prune" in sys.argv: os.remove(p); fx.pop(os.path.basename(p)[:-4], None)
        elif not own and rel.startswith("assets"): rej[rel] = f"speech {sp:.2f} s, whisper {a[:40]!r}"
json.dump(CACHE, open(CF, "w"))
out.append(f"# {len(files)} files, {len(bad)} thrown away: " + ", ".join(bad))
if not ONLY: open(HERE + "/TRANSCRIBED.txt", "w").write("\n".join(out) + "\n")
json.dump(rej, open(HERE + "/rejected.json", "w"), indent=0)
if "--prune" in sys.argv: json.dump(fx, open(HERE + "/fx.json", "w"), indent=0)
print("THROWN AWAY:", *bad, sep="\n  ")
