#!/usr/bin/env python3
# The Green Ribbon: custom sound effects cut, pitched and layered strictly from shelf files (never a synthesiser).
#   python3 storyboards/series/legend/green-ribbon/sound/make-fx.py
# -> storyboards/series/legend/green-ribbon/sound/fx/*.ogg
# Resolves shelf files (file, skip, hit, sec) via tools/sound/shelf.mjs so every ID and quiet lead-in stays in sync.
import json, os, random, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(HERE + "/../../../../..")
OUT = os.path.join(HERE, "fx")
os.makedirs(OUT, exist_ok=True)
SR = 44100

# Resolve all shelf sources in one node call
NEED = [
    ("iz-jawclick", 0), ("teeth-snap", 0),
    ("cloth-tear", 0), ("cloth-tear", 1), ("cloth-tear", 2),
    ("dr-hair-hiss", 0), ("dr-hair-hiss", 1), ("dr-hair-hiss", 2), ("dr-hair-hiss", 3),
    ("vl-sheet-slide", 0), ("vl-sheet-slide", 1), ("vl-sheet-slide", 2), ("vl-sheet-slide", 3),
    ("iz-robe", 0), ("iz-cloth", 0), ("iz-cloth", 1),
    ("bb-snip", 0), ("cg-iron-ting", 0),
    ("sack-thump", 0), ("body-fall", 0),
    ("s2-scared", 0), ("breath-scared", 0),
    ("ks-cloth-rip", 0), ("canvas-rip", 0),
    ("iz-barestep", 0), ("iz-barestep", 1), ("iz-barestep", 2), ("gh-rain", 0), ("gh-rain", 1),
]
JS = (
    "import { shelf } from './tools/sound/shelf.mjs';"
    "const list = JSON.parse(process.argv[1]);"
    "const out = {};"
    "for (const [id, tk] of list) out[id + ':' + tk] = shelf(id, tk);"
    "console.log(JSON.stringify(out));"
)
SHELF = json.loads(subprocess.run(
    ["node", "-e", JS, json.dumps(NEED)],
    cwd=ROOT, capture_output=True, text=True, check=True,
).stdout)

def S(sid, take=0):
    return SHELF[f"{sid}:{take}"]

def clamp_ss(s, t, need=0.12):
    return max(0.0, min(t, max(0.0, s["sec"] - need)))

def hit_ss(s, pre=0.008, need=0.14):
    h = s["hit"] if s["hit"] > s["skip"] else s["skip"]
    return clamp_ss(s, max(s["skip"], h - pre), need)

def ff_mix(out_name, layers, post="", dur=None):
    """Build out_name.ogg by trimming, filtering and layering shelf files via ffmpeg."""
    args = ["ffmpeg", "-v", "error", "-y"]
    chains = []
    for k, (sid, take, ss, src_len, flt) in enumerate(layers):
        s = S(sid, take)
        fp = os.path.join(ROOT, s["file"])
        ss = clamp_ss(s, ss, min(0.05, src_len))
        ln = max(0.03, min(src_len, max(0.03, s["sec"] - ss)))
        args += ["-i", fp]
        seg = f"[{k}:a]aformat=channel_layouts=mono,aresample={SR},atrim=start={ss:.4f}:duration={ln:.4f},asetpts=PTS-STARTPTS"
        if flt:
            seg += "," + flt
        chains.append(seg + f"[a{k}]")
    if len(layers) == 1:
        mix = f"[a0]{post}" if post else "[a0]anull"
    else:
        ins = "".join(f"[a{k}]" for k in range(len(layers)))
        mix = f"{ins}amix=inputs={len(layers)}:normalize=0:dropout_transition=0"
        if post:
            mix += "," + post
    if dur is not None:
        mix += f",atrim=0:{dur:.4f}"
    mix += ",alimiter=limit=0.92:attack=2:release=40:level=false[out]"
    graph = ";".join(chains + [mix])
    out_path = os.path.join(OUT, out_name + ".ogg")
    subprocess.run(
        args + ["-filter_complex", graph, "-map", "[out]", "-ar", str(SR), "-ac", "1", "-c:a", "libvorbis", "-q:a", "5", out_path],
        check=True,
    )
    print(f"wrote fx/{out_name}.ogg")

# 1. THE WET CLICK: iz-jawclick + teeth-snap layered into ONE file (used at catch11, set12, click23)
s_jaw, s_tth = S("iz-jawclick", 0), S("teeth-snap", 0)
ff_mix("wet-click", [
    ("iz-jawclick", 0, hit_ss(s_jaw, 0.006, 0.16), 0.24, "highpass=f=180,afade=t=in:d=0.002,afade=t=out:st=0.16:d=0.06,volume=0dB"),
    ("teeth-snap",  0, hit_ss(s_tth, 0.006, 0.14), 0.18, "highpass=f=320,afade=t=in:d=0.002,afade=t=out:st=0.11:d=0.05,volume=-4dB"),
], post="highpass=f=180", dur=0.22)

# 2. TWELVE SINGLE THREADS GIVING WAY: 30-90 ms grains from real/cloth-tear and dr-hair-hiss, highpassed 1.5 kHz
rng = random.Random(20261228)
for i in range(12):
    dur_ms = 34 + int(rng.random() * 54)   # 34..88 ms
    d_sec = dur_ms / 1000.0
    rate = 0.90 + rng.random() * 0.28      # 0.90..1.18
    sr_r = int(round(SR * rate))
    fo = max(0.010, d_sec * 0.28)
    ct_tk = i % 3
    hh_tk = i % 4
    s_ct, s_hh = S("cloth-tear", ct_tk), S("dr-hair-hiss", hh_tk)
    ct_span = max(0.05, s_ct["sec"] - s_ct["skip"] - d_sec * rate - 0.04)
    hh_span = max(0.05, s_hh["sec"] - s_hh["skip"] - d_sec * rate - 0.04)
    ss_ct = s_ct["skip"] + ct_span * (0.08 + 0.80 * rng.random())
    ss_hh = s_hh["skip"] + hh_span * (0.08 + 0.80 * rng.random())
    # Alternate pure cloth-tear grains, pure hair-hiss grains, and crisp micro-layers so all 12 feel distinct
    mode = i % 3
    if mode == 0:
        layers = [
            ("cloth-tear", ct_tk, ss_ct, min(0.45, d_sec * rate + 0.35),
             f"silenceremove=start_periods=1:start_threshold=-38dB,asetrate={sr_r},aresample={SR},atrim=0:{d_sec:.4f},highpass=f=1500,afade=t=in:d=0.003,afade=t=out:st={max(0.004, d_sec - fo):.4f}:d={fo:.4f}"),
        ]
    elif mode == 1:
        layers = [
            ("dr-hair-hiss", hh_tk, ss_hh, min(0.45, d_sec * rate + 0.35),
             f"silenceremove=start_periods=1:start_threshold=-38dB,asetrate={sr_r},aresample={SR},atrim=0:{d_sec:.4f},highpass=f=1500,afade=t=in:d=0.003,afade=t=out:st={max(0.004, d_sec - fo):.4f}:d={fo:.4f}"),
        ]
    else:
        layers = [
            ("cloth-tear", ct_tk, ss_ct, min(0.45, d_sec * rate + 0.35),
             f"silenceremove=start_periods=1:start_threshold=-38dB,asetrate={sr_r},aresample={SR},atrim=0:{d_sec:.4f},highpass=f=1600,afade=t=in:d=0.003,afade=t=out:st={max(0.004, d_sec - fo):.4f}:d={fo:.4f},volume=0dB"),
            ("dr-hair-hiss", hh_tk, ss_hh, min(0.45, d_sec * rate + 0.35),
             f"silenceremove=start_periods=1:start_threshold=-38dB,asetrate={int(round(SR * (rate * 1.04)))},aresample={SR},atrim=0:{d_sec:.4f},highpass=f=1800,afade=t=in:d=0.003,afade=t=out:st={max(0.004, d_sec - fo):.4f}:d={fo:.4f},volume=-5dB"),
        ]
    ff_mix(f"thread-{i + 1:02d}", layers, post="highpass=f=1500", dur=d_sec)

# 3. SILK UNDER STRAIN (4 dry, near, fine variations: 01-02 tender pulls, 03-04 taut/threatening pulls)
for idx, (hh_tk, sh_tk, rate, dur_s, tight) in enumerate([
    (0, 0, 0.96, 0.72, False),
    (1, 1, 1.03, 0.78, False),
    (2, 2, 1.10, 0.68, True),
    (3, 3, 1.16, 0.62, True),
], start=1):
    s_hh, s_sh = S("dr-hair-hiss", hh_tk), S("vl-sheet-slide", sh_tk)
    sr_r = int(round(SR * rate))
    layers = [
        ("dr-hair-hiss", hh_tk, s_hh["skip"], dur_s * rate + 0.05,
         f"asetrate={sr_r},aresample={SR},atrim=0:{dur_s:.3f},highpass=f=1400,afade=t=in:d=0.02,afade=t=out:st={dur_s - 0.14:.3f}:d=0.14,volume=0dB"),
        ("vl-sheet-slide", sh_tk, s_sh["skip"], dur_s + 0.05,
         f"atrim=0:{dur_s:.3f},highpass=f=1800,afade=t=in:d=0.03,afade=t=out:st={dur_s - 0.16:.3f}:d=0.16,volume=-7dB"),
    ]
    if tight:
        s_ct = S("cloth-tear", idx % 3)
        layers.append((
            "cloth-tear", idx % 3, s_ct["skip"], dur_s * 0.8,
            f"asetrate={int(round(SR * 1.08))},aresample={SR},atrim=0:{dur_s * 0.75:.3f},highpass=f=2400,afade=t=in:d=0.02,afade=t=out:st={dur_s * 0.55:.3f}:d=0.12,volume=-10dB",
        ))
    ff_mix(f"silk-strain-{idx:02d}", layers, post="highpass=f=1200,lowpass=f=10500", dur=dur_s)

# 4. BIG SCISSORS CUT (SNIP): bb-snip pitched down to 0.6 + cg-iron-ting very low
s_sn, s_tg = S("bb-snip", 0), S("cg-iron-ting", 0)
ff_mix("snip", [
    ("bb-snip", 0, hit_ss(s_sn, 0.005, 0.22), 0.24,
     f"asetrate={int(round(SR * 0.6))},aresample={SR},atrim=0:0.26,highpass=f=200,afade=t=in:d=0.002,afade=t=out:st=0.20:d=0.06,volume=0dB"),
    ("cg-iron-ting", 0, hit_ss(s_tg, 0.005, 0.22), 0.26,
     "atrim=0:0.25,highpass=f=900,afade=t=in:d=0.002,afade=t=out:st=0.14:d=0.11,volume=-16dB"),
], dur=0.26)

# 5. HEAD ON CARPET (thud18): sack-thump + body-fall
s_cp, s_th = S("sack-thump", 0), S("body-fall", 0)
ff_mix("thud-carpet", [
    ("sack-thump", 0, hit_ss(s_cp, 0.008, 0.30), 0.48, "lowpass=f=900,afade=t=in:d=0.004,afade=t=out:st=0.30:d=0.15,volume=0dB"),
    ("body-fall",    0, hit_ss(s_th, 0.008, 0.25), 0.45, "lowpass=f=600,afade=t=in:d=0.004,afade=t=out:st=0.28:d=0.14,volume=-3dB"),
], dur=0.45)

# 6. STEEL ON CARPET (drop18): muted cg-iron-ting + body-fall
ff_mix("steel-carpet", [
    ("body-fall",    0, hit_ss(s_th, 0.006, 0.20), 0.35, "lowpass=f=1100,afade=t=in:d=0.003,afade=t=out:st=0.22:d=0.12,volume=0dB"),
    ("cg-iron-ting", 0, hit_ss(s_tg, 0.006, 0.20), 0.34, "highpass=f=500,lowpass=f=4200,afade=t=in:d=0.003,afade=t=out:st=0.16:d=0.16,volume=-7dB"),
], dur=0.34)

# 7. MALE GASP (wake3, squeezed breath in 8): s2-scared pitched down (he is a man)
s_sc = S("s2-scared", 0)
ff_mix("gasp-man", [
    ("s2-scared", 0, s_sc["skip"], 0.65 * 0.74 + 0.05,
     f"asetrate={int(round(SR * 0.74))},aresample={SR},atrim=0:0.65,highpass=f=180,lowpass=f=4500,afade=t=in:d=0.008,afade=t=out:st=0.50:d=0.15"),
], dur=0.65)

# 8. HUGE BREATH (breath31): breath-scared pitched down slightly for Jack, aligned to onset
s_bi = S("breath-scared", 0)
ff_mix("breath-big", [
    ("breath-scared", 0, s_bi["skip"], min(s_bi["sec"], 1.35),
     f"silenceremove=start_periods=1:start_threshold=-34dB,asetrate={int(round(SR * 0.84))},aresample={SR},atrim=0:1.15,highpass=f=160,lowpass=f=6000,afade=t=in:d=0.005,afade=t=out:st=0.92:d=0.23"),
], dur=1.15)

# 9. HUG HIT (hug21): body-fall + iz-cloth aligned to transient
s_cl = S("iz-cloth", 0)
ff_mix("hug-hit", [
    ("body-fall", 0, hit_ss(s_th, 0.005, 0.25), 0.42, "lowpass=f=850,afade=t=in:d=0.002,afade=t=out:st=0.26:d=0.14,volume=0dB"),
    ("iz-cloth",  0, hit_ss(s_cl, 0.008, 0.25), 0.42, "highpass=f=240,afade=t=in:d=0.004,afade=t=out:st=0.24:d=0.16,volume=-3dB"),
], dur=0.42)

# 10. LONG SILK TEAR (rip25): ks-cloth-rip + canvas-rip highpassed dry
s_kr, s_cr = S("ks-cloth-rip", 0), S("canvas-rip", 0)
ff_mix("rip-long", [
    ("ks-cloth-rip", 0, s_kr["skip"], min(s_kr["sec"], 1.10), "silenceremove=start_periods=1:start_threshold=-34dB,atrim=0:0.68,highpass=f=900,afade=t=in:d=0.004,afade=t=out:st=0.54:d=0.14,volume=0dB"),
    ("canvas-rip",   0, s_cr["skip"], min(s_cr["sec"], 1.10), "silenceremove=start_periods=1:start_threshold=-34dB,atrim=0:0.68,highpass=f=1500,afade=t=in:d=0.006,afade=t=out:st=0.52:d=0.16,volume=-5dB"),
], post="highpass=f=1000", dur=0.68)

# 11. FOUR SINGLE BARE-FOOT STEPS ON WOOD (step15, shot 33): single recorded steps, three takes
for k, (tk, rt) in enumerate(((0, 1.0), (1, 0.94), (2, 1.0), (0, 0.9)), start=1):
    ff_mix(f"step-wood-{k:02d}", [
        ("iz-barestep", tk, S("iz-barestep", tk)["skip"], 0.60,
         f"silenceremove=start_periods=1:start_threshold=-38dB,asetrate={int(SR * rt)},aresample={SR},atrim=0:0.26,highpass=f=110,lowpass=f=3400,afade=t=in:d=0.005,afade=t=out:st=0.17:d=0.09"),
    ], dur=0.26)

# 12. TELEVISION HISS (nearest recording on shelf: steady rain gh-rain, highpassed at 2 kHz and compressed even)
s_r0, s_r1 = S("gh-rain", 0), S("gh-rain", 1)
hiss_d = min(7.5, max(2.0, min(s_r0["sec"] - s_r0["skip"], s_r1["sec"] - s_r1["skip"]) - 0.15))
ff_mix("tv-hiss", [
    ("gh-rain", 0, s_r0["skip"] + 0.05, hiss_d, "highpass=f=2000,lowpass=f=11000,volume=0dB"),
    ("gh-rain", 1, s_r1["skip"] + 0.05, hiss_d, "highpass=f=2200,lowpass=f=10500,volume=-2dB"),
], post="highpass=f=2000,lowpass=f=10500,acompressor=threshold=-30dB:ratio=8:attack=4:release=140:makeup=3,afade=t=in:d=0.08,afade=t=out:st=" + f"{hiss_d - 0.08:.3f}:d=0.08", dur=hiss_d)
