#!/usr/bin/env python3
"""Gemini's check of a finished film: the parts around run.sh (README.md).
  prep <film.mp4> <out dir> <name> [mix.wav]      <name>.mp4 (small, for the ears) + <name>-0.mp4, <name>-38.mp4 ... = parts of 40 s that
                                                  overlap by 2 s, the number is the second they start at   (cloud, ffmpeg)
  collect <name>                                  out/<name>*.jsonl -> <name>.check.json                    (PC, run.sh calls it)
  report <check.json> <film.mp4> <lines.json> <out dir>   faults-1.jpg ... (six pictures per picture fault) + REPORT.md (cloud)"""
import glob, json, os, re, subprocess, sys
PART, LAP = 40, 2
FIT = 3_900_000   # bytes a file: the private artifact hands a session at most 4,194,304 (The Pocong, 30 Dec 2026: parts of 7-11 MB could not be fetched)

def run(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)

def seconds(path): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True, check=True).stdout)

def starts(dur):
    """Part starts: every part but the last is PART long, no last part under 10 s."""
    s = [0]
    while s[-1] + PART < dur - 10: s.append(s[-1] + PART - LAP)
    return s

def rate(dur, audio=128): return int(FIT * 8 / dur / 1000 * .97 - audio)   # kbit/s of picture so that dur seconds stay under FIT

def fit(path):
    """Over FIT: encoded once more in two passes to a size that fits; picture size and length stay."""
    if os.path.getsize(path) <= FIT: return
    dur, tmp, log = seconds(path), path + ".fit.mp4", path + ".pass"; v = ["-c:v", "libx264", "-preset", "medium", "-b:v", f"{rate(dur)}k", "-passlogfile", log]
    run("-i", path, *v, "-pass", "1", "-an", "-f", "null", os.devnull); run("-i", path, *v, "-pass", "2", "-c:a", "aac", "-b:a", "128k", tmp)
    os.replace(tmp, path); [os.remove(p) for p in glob.glob(log + "*")]

def prep(src, out, name, mix=None):
    os.makedirs(out, exist_ok=True); dur = seconds(src); s = starts(dur); small = os.path.join(out, f"{name}.mp4")
    snd = ["-i", mix, "-map", "0:v", "-map", "1:a", "-shortest"] if mix else []
    enc = ["-c:v", "libx264", "-preset", "fast", "-c:a", "aac", "-b:a", "160k"]
    run("-i", src, *snd, "-vf", "scale=360:-2", "-crf", "28", *enc, small)
    if not subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", small], capture_output=True, text=True).stdout.strip(): sys.exit("FAIL: the film has no sound, give the mix as the last argument")
    for i, t in enumerate(s):
        end = dur if i == len(s) - 1 else t + PART
        run("-i", src, *snd, "-ss", str(t), "-t", f"{end - t:.3f}", "-vf", "scale='min(720,iw)':-2", "-crf", "21", *enc, os.path.join(out, f"{name}-{t}.mp4"))
    made = [small] + [os.path.join(out, f"{name}-{t}.mp4") for t in s]
    for f in made: fit(f)
    big = [f for f in made if os.path.getsize(f) > 4194304]
    if big: sys.exit(f"over 4 MB, the PC can't fetch them: {big}")
    print(f"{name}: {dur:.1f} s, parts from {s}")

def answer(path):
    """The last JSON object of an agy stream-json log, and the tokens of the run."""
    text, tokens = "", 0
    for line in open(path, encoding="utf8", errors="replace"):
        try: s = json.loads(line).get("step_update", {})
        except ValueError: continue
        if s.get("step_type") == "agent_response": text += s.get("text_delta", "")
        tokens += (s.get("usage") or {}).get("total_tokens", 0)
    return parse(text), tokens

def parse(text):
    dec, best = json.JSONDecoder(), None
    for m in re.finditer(r"\{", text):
        try: o, _ = dec.raw_decode(text[m.start():])
        except ValueError: continue
        if isinstance(o, dict) and "faults" in o: best = o
    return best

def num(v, d=0.0):
    try: return float(v)
    except (TypeError, ValueError): return d

def collect(name):
    """All jobs of one film on one clock. A part's edge cuts a word or a move: faults that only touch the inner edge are dropped (the overlap has them whole)."""
    parts = sorted(int(m.group(1)) for f in glob.glob(f"{name}-*.mp4") if (m := re.fullmatch(re.escape(name) + r"-(\d+)\.mp4", os.path.basename(f))))
    res = {"faults": [], "lines": {"ear": [], "parts": []}, "tokens": 0, "missing": []}
    for job, t0 in [("ear", 0)] + [(str(s), s) for s in parts]:
        p = f"out/{name}-{job}.jsonl"
        a, tok = answer(p) if os.path.exists(p) else (None, 0); res["tokens"] += tok
        if a is None: res["missing"].append("the ears" if job == "ear" else f"the part from second {job}"); continue
        ear, last = job == "ear", job == str(parts[-1]) if parts else True
        for l in a.get("lines", []): res["lines"]["ear" if ear else "parts"].append({"t": round(t0 + num(l.get("t")), 1), "words": l.get("words", "")})
        for f in a["faults"]:
            t = num(f.get("t")); e = max(t, num(f.get("to"), t))
            if not ear and ((t0 > 0 and e <= LAP / 2) or (not last and t >= PART - LAP / 2)): continue
            res["faults"].append({"by": "ear" if ear else "eye+ear", "t": round(t0 + t, 1), "to": round(t0 + e, 1), "kind": f.get("kind", "?"), "what": f.get("what", ""), "sure": num(f.get("sure"))})
    res["faults"].sort(key=lambda f: f["t"])
    json.dump(res, open(f"{name}.check.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
    if res["missing"]: print("NO ANSWER from " + ", ".join(res["missing"]) + ": this film is NOT checked there")
    for f in res["faults"]: print(f"{f['t']:.1f}-{f['to']:.1f} {f['kind']} [{f['by']} {f['sure']:.0f}] {f['what']}")
    print("tokens", res["tokens"], "->", f"{name}.check.json")

def answered(path): sys.exit(0 if answer(path)[0] else 1)

def words(s): return re.findall(r"[a-z0-9']+", s.lower().replace("’", "'"))

def misheard(script, heard):
    """Script words that a listener without the script did not write down, line by line."""
    import difflib
    a = [(w, i) for i, l in enumerate(script) for w in words(l)]; b = [w for l in heard for w in words(l)]
    miss = {}
    for op, i0, i1, j0, j1 in difflib.SequenceMatcher(None, [w for w, _ in a], b, autojunk=False).get_opcodes():
        if op == "equal": continue
        i = a[min(i0, len(a) - 1)][1]
        miss.setdefault(i, []).append((" ".join(w for w, _ in a[i0:i1]), " ".join(b[j0:j1])))
    return miss

def script_lines(path):
    d = json.load(open(path, encoding="utf8")); return [r[2] for r in (d["lines"] if isinstance(d, dict) else d) if isinstance(r, list)]

def holes(film):
    """Seconds where the film is silent (Gemini missed one of 0.6 s). A scare may want one: compare with the mix."""
    log = subprocess.run(["ffmpeg", "-i", film, "-vn", "-af", "silencedetect=noise=-55dB:d=0.25", "-f", "null", "-"], capture_output=True, text=True).stderr
    a = [float(x) for x in re.findall(r"silence_start: ([-\d.]+)", log)]; b = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    return [(s, e) for s, e in zip(a, b + [seconds(film)] * (len(a) - len(b)))]

def report(check, film, lines, out):
    os.makedirs(out, exist_ok=True); c = json.load(open(check, encoding="utf8")); script = script_lines(lines); md = ["# Gemini film check", ""]
    if c["missing"]: md += [f"**NO ANSWER from {', '.join(c['missing'])}: run it again, this is not a pass.**", ""]
    ear = {j: misheard(script, [l["words"] for l in ls]) for j, ls in c["lines"].items() if ls}
    md += ["## Words not heard as written (two listeners who never saw the script; both = listen there)", ""]
    for i, l in enumerate(script):
        got = {j: m[i] for j, m in ear.items() if i in m}
        if got: md.append(f"- {'BOTH ' if len(got) == len(ear) > 1 else ''}\"{l}\": " + "; ".join(f"{j}: " + ", ".join(f"'{a}' -> '{b}'" for a, b in v) for j, v in got.items()))
    md += ["", "## Sound and captions", ""] + [f"- {f['t']:.1f}-{f['to']:.1f} {f['kind']} ({f['by']}, {f['sure']:.0f}): {f['what']}" for f in c["faults"] if f["kind"] != "picture"]
    md += [f"- {a:.1f}-{b:.1f} HOLE: no sound at all (measured)" for a, b in holes(film)]
    pics = [f for f in c["faults"] if f["kind"] == "picture"]; md += ["", "## Pictures (rows of faults.jpg, look before you believe one)", ""]
    rows = []
    for n, f in enumerate(pics, 1):
        md.append(f"{n}. {f['t']:.1f}-{f['to']:.1f} ({f['sure']:.0f}): {f['what']}")
        a, b = max(0, f["t"] - .1), f["to"] + .1; p = os.path.join(out, f"row{n}.png")
        run("-ss", f"{a:.2f}", "-i", film, "-t", f"{b - a:.2f}", "-vf", f"fps={6 / (b - a):.3f},scale=300:-2,tile=6x1", "-frames:v", "1", p); rows.append(p)
    for k in range(0, len(rows), 4):
        part = rows[k:k + 4]; args = [x for r in part for x in ("-i", r)]
        run(*args, *(["-filter_complex", f"vstack={len(part)}"] if len(part) > 1 else []), "-frames:v", "1", os.path.join(out, f"faults-{k // 4 + 1}.jpg"))
    for r in rows: os.remove(r)
    open(os.path.join(out, "REPORT.md"), "w", encoding="utf8").write("\n".join(md) + "\n"); print("\n".join(md))

if __name__ == "__main__":
    cmd = {"prep": (prep, 3, 4), "collect": (collect, 1, 1), "answered": (answered, 1, 1), "report": (report, 4, 4)}.get((sys.argv + [""])[1])
    if not cmd or not cmd[1] <= len(sys.argv) - 2 <= cmd[2]: sys.exit(__doc__)
    cmd[0](*sys.argv[2:])
