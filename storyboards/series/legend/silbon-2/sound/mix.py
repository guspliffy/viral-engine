#!/usr/bin/env python3
# El Silbón (new film): THE SOUND, part 3: voices, whistle, steps, sticks, dog, rooms, and the mix. Everything sits on timing.json.
#   /tmp/vv/bin/python score.py && /tmp/vv/bin/python mix.py [out.wav] [-s]      (-s writes the stems as .ogg beside this file)
# IDEAS: the whistle is one recording, always the same loudness, never while the brother speaks; everything else makes room for it in its own band.
#   Inside the sack the world outside is dull (from shut7 on); cloth, breath and voices inside stay close. The brother grows: from slow12 on one step and a long nothing.
# Recordings and licences (all CC0): cuts.py
from cuts import *
OUT = next((a for a in sys.argv[1:] if a.endswith(".wav")), W + "mix-1x.wav")
STEMS = {k: np.zeros((N, 2)) for k in ("vo", "wet", "whistle", "world", "steps", "fx")}; C = build(); HITS = []
klevel = lambda x: 20 * np.log10(np.sqrt((kw(st(x)) ** 2).sum(1).mean()) + 1e-12)
def fx(t, x, d, pan=0., hit=False, room=.12, a=.004, b=.08, plain=0., stem="fx", name=None, lo=None, hi=None, r=1.):   # hit: its front falls on t
    x = C[x] if isinstance(x, str) else x; x = speed(x, r) if r != 1 else x; x = lp(x, hi) if hi else x; x = hp(x, lo) if lo else x
    x = fade(x, a, b); x = lvl(x, d, .12 if len(x) < SR else .4); t0 = t - rise(x) if hit else t; y = st(x, pan); lay(STEMS[stem], t0, y)
    if room: lay(STEMS[stem], t0, wet(x, HUT, room))
    if plain: lay(STEMS[stem], t0, wet(x, PLAIN, plain))
    if name: HITS.append((name, t, x, t0, rise(x)))

# ==== THE VOICES: all equally loud. Rosa in the sack close and dry; the brother in 12 and 14 through the cloth; in 20 right at our ear
IN = S(7), S(8); inside = lambda t: Q["shut7"] <= t < S(8) or S(9) <= t < FR(9, "C") or FR(9, "D") <= t < S(16) or S(17) <= t < S(18) or t >= S(19)
KV = {}
for k, l in LN.items():
    if not os.path.exists(VO + k + ".wav"): continue
    x = hp(rd(VO + k + ".wav"), 75); cat = lambda y: np.concatenate([y[int((a - l["at"]) * SR):int((b - l["at"]) * SR)] for a, b in l["voiced"]]) if l["voiced"] else y
    vs = cat(x); P = np.abs(np.fft.rfft(vs)) ** 2; f = np.fft.rfftfreq(len(vs), 1 / SR); air = 10 * np.log10(P[(f > 2500) & (f < 8000)].sum() / P[(f > 200) & (f < 2500)].sum()); up = float(np.clip(-15 - air, 0, 7))
    if up > .5: x = x + (db(up) - 1) * bp(x, 2500, 9000, 1)
    if l["who"] == "B" and l["at"] > S(12) and l["at"] < S(16): x = .55 * lp(x, 3000, 1) + .45 * x                 # a layer of cloth between him and us; every consonant stays
    if l["who"] == "B" and S(20) <= l["at"] < S(21): x = x + .45 * bp(x, 110, 320, 1)                               # his face is at the hole
    x = x * db(-19.5 - klevel(cat(x))); pk = db(-5); x = np.where(np.abs(x) > pk, np.sign(x) * (pk + (1 - pk) * np.tanh((np.abs(x) - pk) / (1 - pk))), x); KV[k] = up
    lay(STEMS["vo"], l["at"], st(x, {"B": .1, "R": -.08}.get(l["who"], 0) if l["at"] < S(7) else 0))
    if l["who"] != "N" and not inside(l["at"]): lay(STEMS["wet"], l["at"], wet(x, HUT, .11))
    elif l["who"] == "R": lay(STEMS["wet"], l["at"], wet(lp(x, 2500, 1), HUT, .05))

# ==== THE WHISTLE. cues.far, and once more in 19, where it breaks off in the middle when she speaks to him
WL = -33.5; w = STEMS["whistle"]; R = at("L24"); far_at = list(Q["far"]) + ([R - 1.18] if R - 1.18 > max([t for t in Q["far"] if t < R]) + WLEN + .3 else []); phrases = []
for k, t in enumerate(sorted(far_at)):
    x = far(k) * db(WL + 3); stop = R if S(19) <= t < R else Q["teeth10"] if t < Q["teeth10"] < t + WLEN else next((u - .05 for u in far_at if t < u < t + WLEN), None)
    if stop: n = int((stop - t) * SR); x = x.copy(); x[n:] *= np.exp(-np.arange(len(x) - n) / SR * 9)[:, None]
    lay(w, t, x); phrases.append((t, min(END, stop or t + WLEN)))
gate = np.ones(N)
for k, l in LN.items():
    if l["who"] == "B": gate = np.minimum(gate, np.clip(np.maximum(l["at"] - .02 - T, T - ve(k) - .05) / .05, 0, 1))       # the rule of the film
gate[int(S(20) * SR):int(S(21) * SR)] *= 0; w *= gate[:, None]

# ==== THE WORLD: night, wind, lamp. Inside the sack it goes dull the moment the mouth closes
d7, ins = Q["shut7"], -9
night = curve([(0, -1), (S(2), 0), (S(2) + .1, 4), (S(3), 0), (S(5) - .05, -1), (S(5), -14), (FR(5, "E") - .05, -14), (FR(5, "E"), -1), (S(8), 0), (S(8) + .1, 4), (S(9), 3), (S(12), -2), (S(16) - .02, -4), (S(16), 0), (E(16), -2), (S(17, 1.), -12), (S(18), -16), (S(19), -16), (S(20), -20), (END, -18)])
B1 = bed("crickets-01", 0, None, 900, 9000) * .8 + bed("cicada-01", 0, None, 900, 8000) * .3
wind = curve([(0, -11), (S(2) - .03, -11), (S(2), -2), (S(3), -6), (S(3) + .1, -13), (S(8) - .02, -14), (S(8), 1), (S(9), 0), (KQ := Q["kick11"], 0), (KQ + .1, 3), (KQ + 3, 0), (S(12, 1), -5), (S(16) - .02, -6), (S(16), -3), (S(17), -6), (Q["creep17"], -5), (Q["see17"] - .05, 0), (Q["see17"] + .1, 5), (S(18), 4), (FR(18, "B"), 7), (Q["whistle18"], 1), (S(19), 0), (S(19) + .1, -6), (Q["dark20"] - .1, -6), (Q["dark20"] + .3, -16), (E(20) - .2, -16), (S(21, .2), -5), (END, -5)])
B2 = bed("wind-grass-01", 1, 9, 90, 7000)
hc_ = curve([(0, None), (Q["creep17"] - .02, None), (Q["creep17"], -26), (Q["see17"], -8), (Q["see17"] + .15, 0), (S(18), 0), (FR(18, "B"), 2), (Q["whistle18"], -9), (S(19), -8), (S(19) + .1, -16), (Q["dark20"], -16), (Q["dark20"] + .3, -34), (E(20), -34), (S(21, .3), -15), (END, -14)])
B3 = bed("wind-howl-02", .8, 7, 200, 5000)
world = B1 * db(-46) * night[:, None] + B2 * db(-40) * wind[:, None] + B3 * db(-33) * hc_[:, None]
m_in = np.zeros(N)
for a, z in ((d7, S(8)), (S(9), FR(9, "C")), (FR(9, "D"), S(16)), (S(17), S(18)), (S(19), END)): m_in = np.maximum(m_in, np.clip(np.minimum((T - a + .02) / .04, (z + .01 - T) / .02), 0, 1))
hole = np.clip((T - Q["teeth10"]) / .3, 0, 1) * (T < S(16)) * .25 + (T >= S(17)) * .5                                        # after the bite a little of the night comes through the hole
STEMS["world"] += world * (1 - m_in * (1 - hole))[:, None] + lp(world, 420) * (m_in * (1 - hole) * 1.3)[:, None]
lamp = bed(826338, 0, 1.2, 90, 5000) * db(-46) + bed("fire-crackle-01", 0, None, 1200, 9000) * db(-54); lg = curve([(0, 0), (S(2), 0), (S(2) + .1, -8), (S(3), 0), (S(5), 0), (S(5) + .05, -30), (FR(5, "E"), -3), (S(7), 0), (d7, -4), (d7 + .1, -14), (S(8), -6), (FR(8, "B"), -30), (S(16) - .02, None), (S(16), 0), (E(16) - .02, 0), (E(16), None), (END, None)]); STEMS["world"] += lamp * lg[:, None]
gf = bed("fire-crackle-01", 1, None, 200, 2500) * db(-52); STEMS["world"] += gf * curve([(0, None), (S(2) - .02, None), (S(2), 0), (S(3), 0), (S(3) + .02, None), (S(16) - .02, None), (S(16), 0), (E(16), 0), (E(16) + .02, None), (S(18, 1), None), (FR(18, "B"), 4), (S(19), 2), (S(19) + .02, None), (END, None)])[:, None]

# ==== HIS STEPS. 8 to 11: bare feet on dry earth and grass, heavier from step to step. From slow12: a tower that walks. Quiet from stop13 until he has lifted the sack, from the moment she speaks to him, and while his face is at the hole
DR = {k: hp(hc.wavfile.read(INST + f"vsco/VSCO 1 Percussion/drums/{p}.wav")[1].astype(float).reshape(-1, 2).mean(1), 24) for k, p in (("soft", "bass/bdrum_f_1"), ("big", "bass/bdrum_fff_1"), ("skin", "bass/bdrum_muted_ff_1"))}; DR = {k: v / np.abs(v).max() for k, v in DR.items()}
def run_step(t, i, p, inner):                                       # p 0..1 = how heavy he has become
    j = lambda n: (i * 5 + 2) % n; hi = 850 + 500 * hole[min(N - 1, int(t * SR))] if inner else None; a = dict(hit=True, stem="steps", room=.05, hi=hi); s = -1 if i % 2 else 1
    fx(t, f"dirt{j(8)}", -28 + 4 * p + (2 if inner else 0), .12 * s, name="step", **a); fx(t, f"foot{j(11)}", -32 + 5 * p + (2 if inner else 0), .12 * s, r=.95 - .2 * p, **a); fx(t + .015, f"grass{j(5)}", -32 + (3 if inner else 0), .2 * s, **{**a, "hit": False}); fx(t, DR["skin"][:int(.3 * SR)], -36 + 8 * p, 0, **a)
    if inner:
        fx(t + .02, ("sack", "sack2")[i % 2], -33 + 2 * p, .15 * s, stem="steps", room=0, r=1.1, b=.3)
        if i % 2 == 0: fx(t + .06, ("rope", "rope2", "leather2")[(i // 2) % 3], -34, -.25, stem="steps", room=0, a=.03, b=.3)
def tower(t, i, p, soft=0., bare=False):                            # deep, far below; what he treads on breaks; the ground answers; high above wood creaks
    a = dict(stem="steps", room=0, plain=.18); fx(t, DR["big"][:int(1.7 * SR)], -25.5 + 6 * p - soft, 0, True, name="step", r=.82, hi=190 if bare else 400, b=.9, **a); fx(t, "kick", -27 + 4 * p - soft, 0, True, r=.6, hi=260 if bare else 700, b=.3, **a)
    if bare: return
    fx(t + .01, f"dirt{(i * 3) % 8}", -28.5 + 3 * p - soft, .1, True, r=.6, hi=1500, **a); fx(t + .03, ("branch", "crack2", "branch2", "crack")[i % 4], -33 + 4 * p - soft, (-.4, .3)[i % 2], hi=2600, r=.85, **a); fx(t + .28, DR["soft"][:int(1.2 * SR)], -34 + 4 * p - soft, 0, r=.6, hi=160, b=.8, **a)
    fx(t + .5, ("tree", "dead", "tree2", "dead2")[i % 4], -35 + 3 * p - soft, (.25, -.2)[i % 2], r=.8, a=.15, b=.6, stem="steps", room=0, plain=.25)
    if inside(t): fx(t + .12, ("rope", "leather3", "rope2")[i % 3], -33, -.2, stem="steps", room=0, a=.05, b=.4)
KI = Q["kick11"]; R16 = E(16) - .1; fast = [t for t in Q["steps"] if t < Q["slow12"]]; big = [t for t in Q["steps"] if t >= Q["slow12"]]; lifted = Q["lift14"] + .9
for i, t in enumerate(fast): run_step(t, i, i / max(1, len(fast) - 1), inside(t + .05))
silent = []
for i, t in enumerate(big):
    if Q["stop13"] <= t < lifted or R <= t < S(21) or any(abs(t - Q[k]) < .06 for k in ("tilt21",)): silent.append(round(t, 2)); continue
    if t >= S(21): tower(t, i, .1, 11, True); continue
    over = any(a - .15 < t < b for a, b in phrases); p = min(1, (t - S(12)) / (FR(18, "B") - S(12))); tower(t, i, p, 7 if over and t > S(17) else 4 if over else 0, over and t > S(18))
for t, n in ((FR(8, "B") + .5, "run"), (S(9, .05), "run2"), (FR(9, "A3"), "run"), (Q["throw10"] + .4, "run2"), (KI + .9, "run")): fx(t, n, -31, .1, hi=1100 if t >= S(9) else None, a=.05, b=.3)
for t in (S(12, .9), ve("L17") + .3, S(14, .1), S(15, .2)): fx(t, "slow", -33, 0, hi=900, a=.25, b=.7)                         # his breath, slower and bigger

# ==== THE STICKS: always the same two dry sticks, once
for n, t, d, hi in (("knock7", Q["knock7"], -21, 7000), ("knock14", Q["knock14"], -21, 7000), ("tilt21", Q["tilt21"], -23, 4500)): fx(t, "stick", d, .06, True, .05, .001, .06, name=n, hi=hi)
fx(Q["feel7"], "stick", -27, -.05, True, .03, .001, .05, name="feel7", hi=2600); fx(Q["feel7"], "rustle", -31, 0, a=.05, b=.3); fx(Q["feel7"] + .75, "leather2", -35, .1, a=.05, b=.3)

# ==== THE DOG
fx(0, "growl3", -27, -.45, a=.003, b=.4, hi=3000); fx(S(2, .05), speed(C["tree"], .62)[int(2.3 * SR):int(4.0 * SR)], -25, .1, a=.15, b=.6, plain=.3)   # one creak as he stands there, gone before he comes in
fx(FR(3, "B"), "growl3", -25, -.3, a=.02, b=.3); fx(FR(3, "B"), "tug2", -26, -.25, a=.003, b=.3); fx(FR(3, "B") + .05, "sack", -25, .1); fx(FR(3, "B") + .5, "sack2", -28, .2); fx(Q["growl1"], "growl", -20.5, -.3, a=.03, b=.4, name="growl1"); fx(Q["growl1"] + .1, "tug2", -27, .1, a=.01, b=.3)
fx(FR(4, "A") + .1, "whine3", -33, -.5, a=.05, b=.3)
fx(Q["pull6"], "tug", -23, -.15, a=.02, b=.3); fx(Q["pull6"] + .1, "rustle3", -27, 0, a=.03, b=.3); fx(FR(6, "A2") - .1, "whine", -25, -.1, a=.04, b=.25); fx(Q["jaw6"], "jaw", -31, -.1, True); fx(Q["jaw6"] + .25, "growl2", -28, -.1, a=.1, b=.4, r=1.05); fx(Q["rip6"] + .75, "whine2", -26, -.2, a=.03, b=.25); fx(Q["rip6"] + 1.6, "whine3", -28, -.25, a=.03, b=.3)
fx(FR(8, "A") + .3, "bark2", -25, -.4, True, .1, plain=.1); fx(FR(8, "B") + .2, "bark", -24.5, -.45, True, .05, plain=.2); fx(ve("L11") + .1, "bark3", -26, -.5, True, .05, plain=.3); fx(S(9, .55), "bark", -30, -.5, True, .0, plain=.35, hi=1100); fx(FR(9, "B2") + .7, "bark2", -28, -.45, True, 0, plain=.25, hi=1300)
fx(S(10) - .5, "pant", -27, -.35, a=.3, b=.1, hi=2600); [fx(S(10, .12) + .17 * i, "straw", -29, -.3 + .1 * i, a=.01, b=.1, lo=300, hi=4000, r=1.25) for i in range(3)]
TE = Q["teeth10"]; fx(TE, "snap", -13, -.1, True, .05, .001, name="teeth10"); fx(TE, "snarl", -17, -.1, a=.004, b=.4); fx(TE, "ripbig", -17, .1, True, .05, .001, .4); fx(TE + .02, "rip", -20, -.2, True)
SK = Q["shake10"]; [(fx(SK + .19 * i, ("sack", "sack2")[i % 2], -20 - .3 * i, (-.35, .35)[i % 2], True, .04), fx(SK + .19 * i + .05, "stick", -31, (.3, -.3)[i % 2], hi=1800)) if i < 2 else fx(SK + .19 * i, ("sack", "sack2")[i % 2], -20 - .3 * i, (-.35, .35)[i % 2], True, .04) for i in range(6)]; fx(SK + .05, "snarl2", -19, -.1, a=.03, b=.5); fx(SK + .3, "ripshort", -22, .2, True)
fx(Q["throw10"], "kick2", -20, .2, True); fx(Q["throw10"] + .02, "rustle2", -23, .1, b=.4); fx(Q["throw10"] + .1, "gasp", -24, 0, a=.01); fx(FR(10, "B2"), "snarl", -20, -.15, a=.05, b=.4); fx(FR(10, "B2") + .35, "rip2", -21, .1, True); fx(FR(10, "C2") + .1, "snarl2", -20, -.1, a=.05, b=.4); fx(FR(10, "C2") + .5, "riplong", -22, .1, True)
fx(Q["bite11"], "snap", -15, -.1, True, .05, .001, name="bite11"); fx(Q["bite11"] + .03, "growl", -21, -.1, a=.02, b=.03) if KI - Q["bite11"] > 3.4 else fx(Q["bite11"] + .03, C["growl"][:int((KI - Q["bite11"]) * SR)], -19, -.1, a=.02, b=.03)
fx(KI, "kick", -13, 0, True, .05, .001, .15, name="kick11", hi=1500, r=.8); fx(KI, DR["big"][:int(.9 * SR)], -17, 0, True, 0, .001, .5, hi=500); fx(KI + .02, "sack2", -19, .1, True); fx(KI + .04, "rope2", -26, -.2)
# the yelp: it goes on for three seconds, every cry smaller, lower and duller than the one before, the wind takes it: a very long way down
Y = Q["yelp11"]
for i, (dt, n, d, r, hi) in enumerate(((0, "yelp", -17, 1., 6000), (.55, "cry", -22.5, 1.06, 3600), (1.25, "yelp", -28, .95, 2300), (1.75, "cry2", -32.5, .98, 1600), (2.4, "cry", -38, .88, 1100))): fx(Y + dt, n, d, -.15 - .1 * i, i == 0, .02 if i == 0 else 0, .004, .25, plain=.12 + .16 * i, hi=hi, r=r, name="yelp11" if i == 0 else None)
fx(Y + .2, "gust", -30, -.2, a=.8, b=1.4, hi=1500); fx(FR(18, "B") + .35, "barkfar", -37, -.35, True, 0, plain=.3, hi=2600, r=1.15, name="bark18")

# ==== THE THINGS IN THE PICTURES
fx(.02, "rustle3", -33, -.1, a=.03, b=.3); fx(S(3, .02), "door", -31, .3, a=.05, b=.5, r=.9); fx(S(3, .15), "rustle2", -28, .15, a=.05, b=.3); fx(S(3, .62), "sack", -25, .25, True); fx(S(3, 1.5), "rope", -34, .25, a=.05, b=.3); fx(S(4, .15), "hammock", -33, -.2, a=.05, b=.4)
fx(Q["grab4"], "sack2", -28, 0, True); fx(Q["grab4"] + .1, "rustle", -30, 0, a=.03, b=.3); fx(FR(4, "P") + .1, "cup", -36, .5, True, .3); fx(Q["down4"], "leather2", -34, .1, a=.05, b=.3); fx(Q["hand4"], "rustle3", -33, .1, a=.05, b=.3)
C5 = FR(5, "C"); D5 = FR(5, "D"); birds = bed("birds-bush-01", 0, None, 1200, 9000); g = curve([(0, None), (S(5) - .02, None), (S(5) + .15, 0), (FR(5, "E") - .1, 0), (FR(5, "E"), None), (END, None)]); STEMS["world"] += birds * db(-45) * g[:, None]
river = bed("stream-01", 1, 14, 150, 9000); STEMS["world"] += river * db(-37) * curve([(0, None), (C5, None), (C5 + .01, -14), (D5 - .03, -10), (D5, 0), (FR(5, "E") - .06, 0), (FR(5, "E"), None), (END, None)])[:, None]
fx(FR(5, "B") - .32, "laugh", -23, .1, a=.02, b=.12, plain=.1, name="laugh5"); fx(D5 + .02, "wade", -25, 0, a=.05, b=.5)
fx(FR(5, "E"), "rustle", -29, 0, a=.03, b=.3); [(fx(t, "sack", -26 - i, (-.15, .15)[i], True, name=f"foot5{'ab'[i]}"), fx(t + .05, "rustle2", -29, .1, a=.02, b=.4)) for i, t in enumerate(Q["foot5"])]
fx(Q["rip6"], "ripshort", -21, 0, True, .1, .002, name="rip6"); fx(Q["rip6"] + .1, "ripshort", -26, .1, r=.9); fx(E(6) - .5, "sack2", -28, .1, a=.02, b=.2)
fx(S(7), "rustle", -28, 0, a=.02, b=.3); fx(d7 - .12, "draw", -25, 0, a=.03, b=.2); fx(d7 + .3, "draw", -25, .1, a=.03, b=.2, r=1.12); fx(d7 + .62, "cinch", -21, 0, True, .02, name="shut7"); fx(d7 + .6, "small", -33, 0, a=.1, b=.4)
SW = Q["swing8"]; fx(SW, "flap", -20, .2, True, .08, name="swing8"); fx(SW + .05, "rope2", -24, .1, a=.02, b=.3); fx(SW + .3, "kick2", -23, .1, True, r=.8); fx(SW + .35, "door", -27, -.3, a=.02, b=.5, r=1.15); [fx(FR(8, "B") + .3 + .4 * i, "whip", -30, (.4, -.4)[i % 2], a=.05, b=.2) for i in range(int((S(9) - FR(8, "B") - .3) / .4))]
fx(Q["hold9"] - .05, "held", -26, 0, a=.02, b=.15, room=.02); fx(LN["L12"]["voEnd"] + .1, "shiver", -29, 0, a=.05, b=.3, room=.02)
for i, t in enumerate(Q["drum9"]): fx(t, "drum1", -20 - .4 * (i % 3), (-.12, .12)[i % 2], True, .03, .002, name="drum9", r=.85); fx(t, "pat", -26, (-.12, .12)[i % 2], True, .03)
fx(Q["hands11"], "rustle3", -32, 0, a=.1, b=.3, room=.02); fx(Q["anger11"] - .3, "gasp", -29, 0, a=.02, room=.02); fx(S(12, .5), "small", -34, 0, a=.1, b=.4, room=.02)
fx(Q["press13"] - .02, "leather3", -25, 0, a=.03, b=.3, room=.03); fx(Q["press13"] + .05, "rustle2", -28, .1, a=.03, b=.4, room=.03); fx(ve("L18") + .4, "shiver", -32, 0, a=.1, b=.4, room=.02); fx(Q["sink14"], "leather2", -33, .1, a=.05, b=.4)
L4 = Q["lift14"]; fx(L4, "sack", -23, 0, True, .04, r=.85, name="lift14"); fx(L4 + .05, "rope2", -25, .1, a=.02, b=.4, r=.85); fx(L4 + .12, "rustle2", -26, 0, b=.4); fx(S(15, .1), "small", -33, 0, a=.1, b=.4, room=.02); fx(ve("L20") + .15, "held", -29, 0, a=.02, room=.02)
fx(Q["cover16"], "pat", -32, -.2, True, .1); fx(Q["cover16"] + .15, "held", -30, -.2, a=.02, b=.2, room=.1); fx(S(16, 3.2), "rope", -31, .5, a=.1, b=.5, r=.75, plain=.2); fx(S(16, 4.6), "leather3", -31, -.4, a=.1, b=.5, r=.75, plain=.2); fx(S(16, 5.9), "small", -35, -.2, a=.1, b=.4)
fx(S(17, .1), "rustle3", -31, 0, a=.05, b=.3); fx(Q["see17"], "gust", -25, 0, a=.05, b=1.5); fx(Q["see17"] + .35, "held", -29, 0, a=.02, room=.02); fx(FR(17, "B2") + .8, "tree2", -33, -.2, a=.2, b=.5, plain=.3, r=.8)
fx(Q["up18"], "rustle", -32, 0, a=.05, b=.3); fx(FR(18, "B") - .5, "tree", -27, 0, a=.3, b=.8, plain=.3, r=.62); fx(FR(18, "B2") + .4, "dead2", -28, .2, a=.2, b=.7, plain=.3, r=.6)
fx(Q["back19"], "rustle2", -26, 0, a=.03, b=.4, room=.02); fx(Q["back19"] + .1, "stick", -34, .1, hi=2200); fx(Q["back19"] + .5, "small", -31, 0, a=.1, b=.4, room=.02)
DK = Q["dark20"]; fx(DK, "flap", -20, .1, a=.12, b=.5, r=.6, name="dark20"); fx(DK + .02, "tree", -25, -.1, a=.15, b=.7, r=.6); fx(DK + .15, "rope2", -29, .2, a=.05, b=.4, r=.7)
fx(Q["eye20"] - .1, C["slow"][:int(max(.4, at("L25") - Q["eye20"] + .05) * SR)], -23, 0, a=.2, b=.25, r=1., hi=2600, room=.0); fx(ve("L25") + .15, "slow", -26, 0, a=.2, b=.7, hi=2400, room=0); fx(Q["blink20"], "wetlid", -33, 0, True, .0, name="blink20", hi=3500)
fx(S(21) - .05, "flap", -26, 0, a=.1, b=.5, r=.7); fx(Q["lit21"][0] + .3, "rustle", -34, 0, a=.1, b=.4, room=.02); fx(Q["touch21"] + .1, "rustle3", -31, 0, a=.03, b=.2, room=.02);

# ==== TOGETHER. The music sits 8.5 dB under every voice (K-weighted, line by line); every effect gives way in the voice's own band; music, wind and steps open a gap where the whistle is
MUS = np.load(W + "music.npy").astype(float); MUS = np.concatenate([MUS, np.zeros((max(0, N - len(MUS)), 2))])[:N]; vo = STEMS["vo"]; gd = np.zeros(N)
seg = lambda x, k: np.concatenate([x[int(a * SR):int(b * SR)] for a, b in LN[k]["voiced"]]); KC = {}
def kl(x, k): KC[id(x)] = KC.get(id(x)) or (x, kw(x)); return 10 * np.log10((seg(KC[id(x)][1], k) ** 2).sum(1).mean() + 1e-12)
def bump(g, a, b, u, v, val):                                        # g rises to val from a to b, with ramps u before and v after; only the slice is touched
    i, j = max(0, int((a - u) * SR)), min(N, int((b + v) * SR)); t = T[i:j]; e = np.clip(np.minimum((t - a + u) / u, (b + v - t) / v), 0, 1); g[i:j] = np.maximum(g[i:j], val * e)
for k in KV:
    a, b = at(k), ve(k); g = float(np.clip(kl(vo, k) - 8.5 - kl(MUS, k), -16, 8.5)); i, j = max(0, int((a - .16) * SR)), min(N, int((b + .30) * SR)); t = T[i:j]; e = np.clip(np.minimum((t - a + .16) / .14, (b + .30 - t) / .28), 0, 1); e = e * e * (3 - 2 * e); gd[i:j] = gd[i:j] * (1 - e) + g * e
mus = MUS * db(gd)[:, None]; i, j = int((FR(18, "B") - .1) * SR), int((Q["whistle18"] + .3) * SR); x = lp(MUS[i - SR:j + SR], 170)[SR:-SR]; mus[i:j] += x * ((db(gd[i:j] * .35) - db(gd[i:j])) * np.clip(np.minimum(np.arange(j - i), np.arange(j - i)[::-1]) / (.08 * SR), 0, 1))[:, None]   # 18: the deep brass may stand under the voice
rest = STEMS["world"] + STEMS["fx"] + STEMS["steps"]; mid = lambda x: bp(x.mean(1), 900, 4000); vm = mid(vo); mrest = mid(rest); r = lambda x, k: np.sqrt((seg(x, k) ** 2).mean() + 1e-14); need = {k: float(np.clip(11 - 20 * np.log10(r(vm, k) / r(mrest, k)), 0, 20)) for k in KV}; low = {k: float(np.clip(7 - (kl(vo, k) - kl(rest, k)), 0, 14)) for k in KV}
def duck(tab, p=1.):
    g = np.zeros(N)
    for k in KV:
        for a, b in LN[k]["voiced"]: bump(g, a, b, .08, .13, tab[k] * p)
    i = int(TE * SR); g[i - 200:i + int(.10 * SR)] *= .25                # the bite itself comes through
    return db(-g)[:, None]
rest = rest * duck(low); hi_ = rest - lp(rest, 700); rest = rest - hi_ + hi_ * duck({k: max(0, need[k] - low[k]) for k in KV})
wg = np.zeros(N)
alone = np.zeros(N); talk = np.zeros(N); [bump(talk, a, b, .15, .2, 1.) for l in LN.values() for a, b in l["voiced"]]
for a, b in phrases: bump(wg, a, b, .2, .35, 1.)
wg *= 1 - 0 * talk; quiet = db(-wg * (1 - talk) * np.where(T < S(3), 9, 5))[:, None]; mus = mus * quiet; rest = rest * np.where(T < S(3), db(-wg * (1 - talk) * 8), 1)[:, None]   # in 1 and 2 the rule must be heard: everything steps back
sel = np.where((T > Q["whistle18"] - .3) & (T < FR(18, "B2") + .2), .93, .88)
gap = lambda x: x - bp(x, 760, 1950, 1) * (wg * sel)[:, None]
GM, GR = gap(mus), gap(rest)
night0 = lp(np.random.RandomState(7).randn(N, 2), 1100) * db(-66)
bodyl = [vo + STEMS["wet"], GM, GR, w, night0]; pre = hp(sum(bodyl), 32); pre[-350:] *= np.linspace(1, 0, 350)[:, None]
def loud(p): e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr; e = e[e.rindex("Summary:"):]; return float(re.search(r"I:\s+(-?[\d.]+) LUFS", e)[1]), float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", e)[1])
TMP, RAWOUT = W + "pre.wav", W + "mix-1x.wav"; wav(TMP, pre); g = -14 - loud(TMP)[0]
for _ in range(6):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", TMP, "-af", f"volume={g:.2f}dB,aresample=176400,alimiter=limit=0.80:attack=1.5:release=70:level=false,aresample=44100", "-c:a", "pcm_s16le", RAWOUT], check=True); I, TP = loud(RAWOUT)
    if abs(I + 14) < .1: break
    g += -14 - I
if OUT != RAWOUT: subprocess.run(["cp", RAWOUT, OUT], check=True)
# ==== THE NUMBERS
mx = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", RAWOUT, "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2); L = lambda x, a, b: round(float(10 * np.log10((x[int(a * SR):int(b * SR)] ** 2).mean() + 1e-12)))
kmx = kw(mx.astype(float)); K = lambda x, a, b: round(float(-.691 + 10 * np.log10((x[int(a * SR):int(b * SR)] ** 2).sum(1).mean() + 1e-12)), 1)
print(f"{OUT} {len(mx) / SR:.2f}s of {END} | {I} LUFS, peak {TP} dBTP | gain {g:.1f} | first 3 s {K(kmx, 0, 3)} LUFS"); print("shot mix LUFS | music world steps fx whistle (rms)"); print("  ".join(f"{n}:{K(kmx, s['t0'], s['t1'])}|" + ",".join(str(round(L(x, s["t0"], s["t1"]) + g)) for x in (mus, STEMS["world"], STEMS["steps"], STEMS["fx"], w)) for n, s in SH.items()))
mrest = mid(GR); print("voice over music (dB, K):", " ".join(f"{k}:{kl(vo, k) - kl(GM, k):.1f}" for k in KV)); print("voice over effects, 0.9-4 kHz:", " ".join(f"{k}:{20 * np.log10(r(vm, k) / r(mrest, k)):.0f}" for k in KV)); print("voice level:", " ".join(f"{k}:{kl(vo, k) + g:.1f}" for k in KV))
m = GM * db(g); h = SR // 4; rr = 10 * np.log10((m[:len(m) // h * h].reshape(-1, h, 2) ** 2).mean((1, 2)) + 1e-12); r2 = np.array([10 * np.log10((10 ** (rr[i] / 10) + 10 ** (rr[i + 1] / 10)) / 2) for i in range(len(rr) - 1)]); print("music, 0.5 s windows under -60 dBFS:", int((r2 < -60).sum()), "thinnest", round(float(r2.min()), 1), "at", int(r2.argmin()) / 4)
others = GM + GR + vo
free = np.ones(N, bool)
for l in LN.values(): free[int((l["at"] - .02) * SR):int((l["voEnd"] + .05) * SR)] = False
def tone(x, a, b): i, j = int(a * SR), int(b * SR); q = free[i:j]; y = bp(x[i:j].mean(1), 820, 1800) ** 2; return 10 * np.log10((y[q] if q.sum() > SR // 10 else y).mean() + 1e-12)
print("whistle loudness and lead over everything else in its band, where nobody speaks:", " ".join(f"{a:.1f}s {tone(w, a, b) + g:.0f}({tone(w, a, b) - tone(others, a, b):+.0f}; {free[int(a * SR):int(b * SR)].mean() * (b - a):.1f}s)" for a, b in phrases)); bad = [k for k, l in LN.items() if l["who"] == "B" and np.abs(w[int(l["at"] * SR):int(ve(k) * SR)]).max() > 1e-6]; print("whistle under the brother's lines:", bad or "never", "| in 20:", L(w, S(20), S(21)))
tot = (STEMS["fx"] + STEMS["steps"]).mean(1); off = []
for n, t, x, t0, f0 in HITS:                                                 # where does this very sound really sit in the finished stem?
    if n in ("step", "laugh5", "growl1", "dark20") or t0 < .06: continue
    i = int((t0 - .05) * SR); y = tot[i:i + int(.10 * SR) + len(x)]; c = fftconvolve(y, x[::-1], "valid"); off.append((n, round((int(np.argmax(c)) / SR - .05) * 1000 + (t0 + f0 - t) * 1000 if len(y) > len(x) else 0)))
print("hits against their cue (ms):", " ".join(f"{n}:{v:+d}" for n, v in off)); print("steps in the list that stay silent (he stands):", silent)
if "-s" in sys.argv:
    for k, x in dict(voices=vo + STEMS["wet"], whistle=w, music=mus, world=STEMS["world"], steps=STEMS["steps"], fx=STEMS["fx"]).items(): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "libvorbis", "-q:a", "3", f"{HERE}/stem-{k}.ogg"], input=np.clip(x * db(g), -1, 1).astype(np.float32).tobytes(), check=True)
