"""L10 is cut dead inside "bed" (the voice is stolen in the middle of the word): python3 cut10.py <take.wav> <out.wav> [seconds]"""
import array, sys, wave
src, dst, end = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 1.73
with wave.open(src) as w: r, ch = w.getframerate(), w.getnchannels(); d = array.array("h"); d.frombytes(w.readframes(w.getnframes()))
d = d[:int(end * r) * ch]; n = int(.006 * r) * ch
for i in range(n): d[-1 - i] = int(d[-1 - i] * i / n)
with wave.open(dst, "w") as w: w.setnchannels(ch); w.setsampwidth(2); w.setframerate(r); w.writeframes(d.tobytes())
