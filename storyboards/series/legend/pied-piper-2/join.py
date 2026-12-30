#!/usr/bin/env python3
# L15 out of two takes: the terror of L115, half a second of nothing, then the happy voice of L415 (its first note is a fourth higher). -> <takes dir>/J815.wav + words
import json, sys, wave, numpy as np
D = sys.argv[1] + "/"
def rd(i, a, b):
    w = wave.open(D + i + ".wav"); r = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).astype(float)[int(a * r):int(b * r)]; n = int(.006 * r); x[:n] *= np.linspace(0, 1, n)[:, None]; x[-3 * n:] *= np.linspace(1, 0, 3 * n)[:, None]; return x, r, w.getnchannels()
A, r, ch = rd("L115", 0, 1.40); B, _, _ = rd("L415", 2.49, 4.19); gap = np.zeros((int(.42 * r), ch)); y = np.concatenate([A, gap, B]); o = wave.open(D + "J815.wav", "wb"); o.setnchannels(ch); o.setsampwidth(2); o.setframerate(r); o.writeframes(y.astype(np.int16).tobytes()); o.close()
W = lambda i: json.load(open(D + i + ".words.json")); s = 1.40 + .42 - 2.49; json.dump([w for w in W("L115") if w[2] < 1.45] + [[w[0], round(w[1] + s, 3), round(w[2] + s, 3)] for w in W("L415") if w[1] > 2.4], open(D + "J815.words.json", "w")); print("J815", len(y) / r)
