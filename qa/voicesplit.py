"""A name said in pieces (31 Dec 2026, The Curupira): "Curupira" was written for the voice as "Koo-roo-PEE-rah". Every take read it like
single letters, the recogniser wrote it down as three words ("Kuru PE Ra"), and that was taken for the recogniser's fault. Gemini heard
it in the finished mix, a new recording and a new mix were the price. Written as one word ("Kurupeera", "Curupira") every take was right.
  python3 qa/voicesplit.py <folder with Lxx.words.json> <lines.json>     one line per take; exit 1 if a take is SPLIT
A take is SPLIT when one word of its text (hyphens count as one word) was heard as two or more words that sound like its pieces
("Goodnight" heard as "good night" is fine). Measured on 1004 finished takes of our folklore films: 2 named (Tuntschi, Jorogumo)."""
import json, os, re, sys
from difflib import SequenceMatcher

norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
like = lambda a, b: SequenceMatcher(None, a, b).ratio()

def split_words(text, heard):
    """-> [(word of the text, [what was heard])]"""
    T, H = [norm(w) for w in text.split()], [norm(w) for w in heard]
    raw = [w for w, n in zip(text.split(), T) if n]; T = [n for n in T if n]; H = [n for n in H if n]; out = []
    for op, a, b, c, d in SequenceMatcher(None, T, H, autojunk=False).get_opcodes():
        if op != "replace" or d - c <= b - a: continue
        i = max(range(a, b), key=lambda q: len(T[q])); rest = b - a - 1                       # the longest word of the gap; the others took one each
        for s in range(c, d - rest):
            part = H[s:d - (rest - (s - c))] if s - c <= rest else []
            if len(part) >= 2 and "".join(part) != T[i] and len(T[i]) >= 6 and like(T[i], "".join(part)) >= .5 and max(like(T[i], p) for p in part) < .85: out.append((raw[i], part)); break
    return out

if __name__ == "__main__":
    folder, lines = sys.argv[1:3]; bad = 0
    for l in json.load(open(lines))["lines"]:
        f = os.path.join(folder, f"{l[0]}.words.json")
        if not os.path.exists(f): continue
        got = split_words(l[2], [w[0] for w in json.load(open(f))])
        if got: bad += 1
        print(f"{os.path.join(folder, l[0])}.wav  {'SPLIT' if got else 'ok   '} " + "; ".join(f'"{w}" heard in pieces: {" ".join(p)} (write it as one word)' for w, p in got))
    sys.exit(1 if bad else 0)
