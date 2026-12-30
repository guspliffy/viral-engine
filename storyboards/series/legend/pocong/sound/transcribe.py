#!/tmp/vv/bin/python3
# The Pocong: stray voices. Every effect cut the mix uses (sound/fx/*.ogg and the shelf recordings listed in out/legend-pcg/mix/used.txt) and the finished stem WITHOUT the voices
# (out/legend-pcg/mix/rest.wav = music + effects + rain) go through faster_whisper ("base", vad off, English and automatic). A cut in which it hears a word is thrown away.
#   /tmp/vv/bin/python3 storyboards/series/legend/pocong/sound/transcribe.py [--stem-only]   -> sound/TRANSCRIBED.txt
import os, sys, glob, warnings
warnings.filterwarnings("ignore")
from faster_whisper import WhisperModel
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + "/../../../../..")
m = WhisperModel("base", device="cpu", compute_type="int8")
def words(p, lang=None):
    seg, _ = m.transcribe(p, vad_filter=False, language=lang, beam_size=1, condition_on_previous_text=False, temperature=0.0)
    return " ".join(s.text.strip() for s in seg).strip()
files = [] if "--stem-only" in sys.argv else sorted(glob.glob(HERE + "/fx/*.ogg"))
used = ROOT + "/out/legend-pcg/mix/used.txt"
if not sys.argv[1:] and os.path.exists(used): files += [ROOT + "/" + l for l in open(used).read().split("\n") if l and "/sound/fx/" not in l and l.startswith("assets")]
files += [ROOT + "/out/legend-pcg/mix/rest.wav"]
out = ["# The Pocong: every effect cut / shelf recording used and the stem without the voices, through faster_whisper base (vad off). 'none' = no word heard."]
bad = []
for p in files:
    try: a, b = words(p, "en"), words(p, None)
    except Exception as e: a = b = f"ERROR {e}"
    t = "none" if not (a or b) else f"en: {a!r} auto: {b!r}"
    if t != "none": bad.append((p, t))
    out.append(f"{os.path.relpath(p, ROOT)}: {t}"); print(out[-1], flush=True)
out.append(f"# {len(files)} files, {len(bad)} with words heard")
open(HERE + "/TRANSCRIBED.txt", "w").write("\n".join(out) + "\n")
print("WORDS HEARD IN:", *[f"{os.path.relpath(p, ROOT)} {t}" for p, t in bad], sep="\n  ")
