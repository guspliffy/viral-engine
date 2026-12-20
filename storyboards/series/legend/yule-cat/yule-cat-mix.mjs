// Sound mix for The Yule Cat (Jólakötturinn, Iceland folklore):
//   node storyboards/series/legend/yule-cat/yule-cat-mix.mjs [out/yule-cat/mix.wav]
// Follows drop-bear-mix.mjs & v6 4-Peak / 3-Creeping-Valley Horror-Score Blueprint:
// - Icelandic acoustic bowed strings (tagelharpa-feel low cello/viola, cl-strings, cg-m01-low, hs-low-strings,
//   cl-cello/ax-cello lament, bb-cluster) from 0.00 -> blackAt (zero flat synth drones!)
// - Three deliberate horror silence drops / valleys:
//     * S08 ROOF_HUSH_AT (23.733) -> GLASS_CRACK (24.353): hard 0.62 s dead silence drop
//     * Valley 3 (S24-S26, 77.933 -> 86.333): ZERO MUSIC BED — raw room tone, creaks, breath, Chime 10, purr, clasp clink
//     * S31 (98.867 -> 99.627): 0.76 s TOTAL DEAD SILENCE before monumental Chime 12
// - Single master loudnorm I=-14 LUFS, TP=-1.5 dBTP, dialogue ducking so voices stay >= +6 dB clear over bed.
// - Instant razor hard cut to 0.0 s silence at blackAt (106.6 s).
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const TJ = JSON.parse(readFileSync(resolve(HERE, "timing.json"), "utf8"));
const LJ = JSON.parse(readFileSync(resolve(HERE, "lines.json"), "utf8"));
const OUT = "out/yule-cat";
const [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
mkdirSync(dirname(resolve(mixPath)), { recursive: true });

const DUR = TJ.end;
const BLACK_AT = TJ.blackAt ?? DUR;
const S = Object.fromEntries(TJ.shots.map((s) => [s.shot, s.t0]));
const S_END = Object.fromEntries(TJ.shots.map((s) => [s.shot, s.t1]));
const C = TJ.cues;
const TR = TJ.trim || {};
const AT = Object.fromEntries(TJ.lines);

const man = (p) => JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("assets/music/ai/manifest.json");
const SFX = man("assets/sfx/ai/manifest.json");
const CAT = JSON.parse(readFileSync("assets/sfx/catalog.json", "utf8")).sounds;
const missing = [];

const find = (id, k = 0) => {
  let m = MUS.find((s) => s.id === id), base = "assets/music/ai/";
  if (!m) { m = SFX.find((s) => s.id === id); base = "assets/sfx/ai/"; }
  if (!m && CAT[id]) { m = { files: CAT[id].files }; base = "assets/sfx/"; }
  if (!m || !m.files?.length) { if (!missing.includes(id)) missing.push(id); return null; }
  const p = (m.base || base) + m.files[k % m.files.length];
  if (!existsSync(p)) { if (!missing.includes(id)) missing.push(id); return null; }
  return p;
};

const dur = (p) =>
  parseFloat(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" })
  );
const SR = 8000;
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = []) => {
  const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], {
    maxBuffer: 1 << 28,
  });
  return new Float32Array(b.buffer, b.byteOffset, b.length / 4);
};

// ---- lines: at, end (wav length), speaker
const LINE = {}, ORDER = [];
for (const [id, spk, text] of LJ.lines) {
  const at = AT[id];
  if (at == null) continue;
  const wav = `${OUT}/vo/${id}.wav`;
  const d = existsSync(wav) ? dur(wav) - (TR[id] ?? 0) : (TJ.lineDur?.[id] ?? 1.5);
  LINE[id] = { id, spk, text, at, end: at + d };
  ORDER.push(id);
}

const ins = [], f = [], isVoice = [];
const add = (file, t0, gain, extra = "", voice = false) => {
  if (!file) return;
  ins.push("-i", file);
  const k = ins.length / 2 - 1;
  isVoice.push(voice);
  f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`);
};

// ---- voices (unity 1.0; K carries +3.5 dB from lines.json; zero mid-word trims)
for (const id of ORDER) {
  const ln = LINE[id];
  const wav = `${OUT}/vo/${id}.wav`;
  if (!existsSync(wav)) throw new Error(`Missing voice WAV: ${wav}`);
  const trim = TR[id] ? `atrim=start=${TR[id]},asetpts=PTS-STARTPTS,` : "";
  add(wav, ln.at, 1.0, trim, true);
}

const speech = (a, b) =>
  ORDER.map((id) => LINE[id])
    .filter((l) => l.end > a && l.at < b)
    .map((l) => `between(t,${(l.at - a - 0.08).toFixed(3)},${(l.end - a + 0.10).toFixed(3)})`);

// Score bed over [a,b]: looped, faded, ducked heavily (x0.26) under speech so dialogue always clears >= +6 dB!
const M = (id, a, b, gap = 0.34, fi = 0.20, fo = 0.28, take = 0, extra = "", duck = 0.26) => {
  if (b <= a + 0.05) return;
  const sp = speech(a, b);
  const g = sp.length
    ? `volume='if(gt(${sp.join("+")},0),${(gap * duck).toFixed(3)},${gap.toFixed(3)})':eval=frame,`
    : `volume=${gap.toFixed(3)},`;
  add(
    find(id, take),
    a,
    1,
    `aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(3)},afade=t=in:d=${fi.toFixed(3)},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(3)}:d=${fo.toFixed(3)},${extra}${g}`
  );
};

// Duckable loop (for room tone / wind / hearth / clock tick so bed stays cleanly under speech)
const lp = (id, a, b, g, k = 0, fi = 0.25, fo = 0.20, extra = "", duck = 0.45) => {
  if (b <= a + 0.05) return;
  const sp = speech(a, b);
  const vol = sp.length
    ? `volume='if(gt(${sp.join("+")},0),${(g * duck).toFixed(3)},${g.toFixed(3)})':eval=frame,`
    : `volume=${g.toFixed(3)},`;
  add(
    find(id, k),
    a,
    1,
    `aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(3)},afade=t=in:d=${fi.toFixed(3)},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(3)}:d=${fo.toFixed(3)},${extra}${vol}`
  );
};

const one = (id, t, g = 0.6, len = 2.5, k = 0, extra = "", fo = 0.25) => {
  if (len <= 0.02) return;
  add(
    find(id, k),
    t,
    g,
    `atrim=0:${len.toFixed(3)},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${Math.min(len, fo).toFixed(3)},${extra}`
  );
};

// Onset-aligned transient hit helper
const ons = {};
const onset = (p) =>
  (ons[p] ??= (() => {
    const x = pcm(p);
    let pk = 0;
    for (const v of x) pk = Math.max(pk, Math.abs(v));
    for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > 0.1 * pk) return Math.max(0, i / SR - 0.012);
    return 0;
  })());

const h = (id, t, g = 0.6, len = 1.0, k = 0, extra = "", fo = 0.18) => {
  const p = find(id, k);
  if (!p || len <= 0.02) return;
  const o = onset(p);
  add(
    p,
    t,
    g,
    `atrim=${o.toFixed(3)}:${(o + len).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${Math.min(len, fo).toFixed(3)},${extra}`
  );
};

// Safe sample-rate-independent pitch shift for giant ice-grinding feline purr
const pitchDown = (ratio = 0.62) =>
  `aresample=48000,asetrate=${Math.round(48000 * ratio)},aresample=48000,lowpass=f=680,`;

// ---- Key Silence Window Anchors (exact 1x clock from timing.json)
const hush1Start = C.ROOF_HUSH_AT[0]; // 23.733 (S08 start)
const hush1End = C.GLASS_CRACK[0];    // 24.353 (0.62 s dead silence drop)
const v3Start = S[24];                // 77.933 (Valley 3 TOTAL MUSIC OUT)
const v3End = S[27];                  // 86.333
const hush2Start = S[31];             // 98.867 (S31 start)
const hush2End = C.CHIME[11];         // 99.627 (0.76 s dead silence before Chime 12!)

// ---- SFX cue recipes aligned to timing.json cues
const R = {
  GLASS_SCRAPE: (t) => {
    // S01 stop-scroll shock: ice-grinding giant feline purr + glass frost screech
    one("mp-purr", 0.04, 0.34, 1.35, 0, pitchDown(0.60), 0.25);
    h("bs-nails-glass", t, 0.48, 0.72, 0, "highpass=f=650,", 0.14);
    h("mp-scratch", t + 0.06, 0.28, 0.55, 0, "highpass=f=900,", 0.12);
  },
  LATCH_POP: (t) => {
    h("bs-latch", t, 0.52, 0.45, 0, "", 0.08);
    h("kr-door-burst", t + 0.05, 0.44, 0.85, 0, "lowpass=f=2600,", 0.22);
    one("fog-air", t + 0.04, 0.32, 1.65, 0, "afade=t=in:d=0.06,highpass=f=220,", 0.45);
  },
  YARN_SLASH: (t) => {
    h("mp-scratch", t, 0.46, 0.55, 0, "highpass=f=800,", 0.12);
    h("branch-snap", t + 0.04, 0.42, 0.38, 0, "highpass=f=950,", 0.08);
  },
  BAR_SLAM: (t) => {
    h("ks-bar", t, 0.55, 0.55, 0, "", 0.15);
    h("door-slam", t + 0.02, 0.48, 0.65, 0, "lowpass=f=1800,", 0.18);
  },
  ROOF_PAWS: (t) => {
    // Muffled heavy overhead paws on turf roof + subtle timber creak
    h("hit-wood", t, 0.44, 0.45, 0, "lowpass=f=360,", 0.14);
    one("bs-creak", t + 0.05, 0.16, 0.65, 0, "lowpass=f=900,", 0.20);
  },
  ROOF_HUSH_AT: (_t) => {
    // Handled by hard cut of all beds/ambience over [hush1Start, hush1End]
  },
  GLASS_CRACK: (t) => {
    // Razor-sharp hairline frost crack breaking S08 silence drop
    h("glass-smash", t, 0.46, 0.48, 0, "highpass=f=1200,", 0.10);
    h("bs-nails-glass", t + 0.04, 0.26, 0.42, 0, "highpass=f=1400,", 0.12);
  },
  GLASS_SHATTER: (t) => {
    h("glass-smash", t, 0.66, 1.05, 0, "", 0.22);
    h("hit-wood", t + 0.02, 0.38, 0.55, 0, "lowpass=f=900,", 0.18);
    one("fog-air", t + 0.02, 0.34, 2.1, 0, "afade=t=in:d=0.08,highpass=f=200,", 0.55);
  },
  CLASP_SNAP: (t) => {
    // Sharp metallic front brass clasp snapping shut (S09 & S29)
    h("dr-keyhole-click", t, 0.64, 0.32, 0, "highpass=f=600,", 0.06);
  },
  TABLE_SLAM: (t) => {
    h("hit-wood", t, 0.60, 0.65, 0, "lowpass=f=1400,", 0.18);
    one("bus-creak", t + 0.06, 0.28, 0.90, 0, "lowpass=f=1600,", 0.25);
  },
  SNIFF_WOOL: (t) => {
    // Close audible inhale of fresh lanolin wool (S11 & S30)
    one("sniff", t, 0.58, 0.72, 0, "lowpass=f=3200,", 0.16);
    one("bs-breath", t + 0.08, 0.26, 0.65, 0, "lowpass=f=2200,", 0.18);
  },
  HISS_RECOIL: (t) => {
    // Disgusted feline hiss recoil (S12 & S30)
    h("tk-salt", t, 0.36, 0.70, 0, "highpass=f=1400,lowpass=f=6200,", 0.16);
    h("sand-hiss", t + 0.02, 0.32, 0.72, 0, "highpass=f=1200,lowpass=f=5600,", 0.18);
    h("bear-huff", t + 0.05, 0.38, 0.68, 0, "lowpass=f=1800,", 0.18);
    if (t < S[20]) {
      h("mp-scratch", t + 0.14, 0.30, 0.55, 0, "highpass=f=650,", 0.14);
    }
  },
  TABLE_JAM: (t) => {
    h("ks-bar", t, 0.44, 0.55, 0, "lowpass=f=2400,", 0.14);
    h("door-slam", t + 0.04, 0.48, 0.65, 0, "lowpass=f=1400,", 0.18);
    h("hit-wood", t + 0.08, 0.34, 0.45, 0, "", 0.12);
  },
  SILL_INHALE: (t) => {
    // Chilling slow breath drawn through sill crack at Amma's old brown sleeve
    one("bs-breath", t, 0.44, 1.35, 0, "lowpass=f=2100,", 0.28);
    one("sniff", t + 0.22, 0.34, 0.75, 0, "lowpass=f=2600,", 0.18);
  },
  CHIME: (t) => {
    const idx = C.CHIME.indexOf(t);
    if (idx === 9) {
      // Chime 10 inside Valley 3 TOTAL MUSIC OUT: hollow, eerie, raw
      h("clock-strike", t, 0.48, 2.2, 0, "lowpass=f=2200,", 0.55);
    } else if (idx === 10) {
      // Chime 11 on S29 sacrifice peak
      h("clock-strike", t, 0.52, 2.1, 0, "", 0.50);
    } else if (idx === 11) {
      // Monumental CHIME 12 shattering S31's 0.76 s total dead silence, fading cleanly as L27 enters!
      h("clock-strike", t, 0.72, 1.35, 0, "", 0.65);
      h("ax-bell", t + 0.01, 0.34, 1.25, 0, "lowpass=f=2400,", 0.65);
    } else {
      // Chimes 1-9 (12:00 + knitting race countdown)
      const g = idx === 0 ? 0.58 : 0.30;
      const len = idx === 0 ? 2.2 : 1.35;
      h("clock-strike", t, g, len, 0, "", 0.38);
    }
  },
  TABLE_RIP: (t) => {
    h("mp-scratch", t, 0.48, 0.65, 0, "highpass=f=600,", 0.14);
    h("branch-snap", t + 0.05, 0.54, 0.55, 0, "", 0.12);
    h("hit-wood", t + 0.10, 0.50, 0.65, 0, "lowpass=f=1200,", 0.18);
  },
  FRAME_EXPLODE: (t) => {
    h("branch-snap", t, 0.62, 0.65, 0, "", 0.14);
    h("glass-smash", t + 0.03, 0.52, 0.90, 0, "", 0.22);
    h("door-slam", t + 0.06, 0.52, 0.75, 0, "lowpass=f=1400,", 0.20);
    one("fog-air", t + 0.02, 0.36, 2.4, 0, "afade=t=in:d=0.06,highpass=f=180,", 0.55);
  },
  YARN_SLIP: (t) => {
    // Soft slip + birch needles clattering on floorboards
    h("put-down", t + 0.10, 0.40, 0.35, 0, "highpass=f=600,", 0.08);
    h("put-down", t + 0.24, 0.26, 0.30, 0, "highpass=f=850,", 0.08);
  },
  BREACH_STEP: (t) => {
    // Heavy colossal paw landing inside beneath rafters
    h("hit-wood", t, 0.72, 0.85, 0, "lowpass=f=420,", 0.22);
    one("bs-creak", t + 0.10, 0.34, 1.15, 0, "lowpass=f=1100,", 0.30);
  },
  SILENT_CREAK: (t) => {
    // Raw groaning floorboards during Valley 3 TOTAL MUSIC OUT
    one("bus-creak", t, 0.28, 1.05, 0, "lowpass=f=1300,", 0.28);
    one("bs-creak", t + 0.08, 0.22, 0.85, 0, "lowpass=f=1100,", 0.25);
  },
  CLASP_POP: (t) => {
    // Tiny crisp metallic clasp opening in total silence at end of Valley 3
    h("dr-keyhole-click", t, 0.54, 0.28, 0, "highpass=f=900,", 0.06);
  },
  CAPE_WHIP: (t) => {
    // Crisp wool whip across kneeling Amma
    h("sand-hiss", t, 0.24, 0.40, 0, "highpass=f=900,lowpass=f=3600,", 0.12);
    h("put-down", t + 0.14, 0.18, 0.25, 0, "lowpass=f=1600,", 0.08);
  },
  SNAP_TURN: (t) => {
    // Razor-sharp neck whip onto bare-shouldered Sól
    h("mp-scratch", t, 0.22, 0.32, 0, "highpass=f=700,", 0.10);
    h("bear-huff", t + 0.04, 0.16, 0.38, 0, "lowpass=f=1600,", 0.14);
  },
  FINAL_STING: (t) => {
    const rem = Math.max(0.08, BLACK_AT - t);
    h("wl-sting", t, 0.84, rem, 0, "", 0.01);
    h("bb-sting", t + 0.02, 0.72, rem, 0, "", 0.01);
    h("kr-roar", t + 0.04, 0.78, Math.max(0.08, rem - 0.04), 0, "", 0.01);
  },
  LAMP_SNUFF: (t) => {
    const rem = Math.max(0.05, BLACK_AT - t);
    h("bb-lamp", t, 0.82, rem, 0, "", 0.01);
    h("bs-snuff", t + 0.02, 0.78, Math.max(0.04, rem - 0.02), 0, "", 0.01);
  },
  black: (_t) => {
    // Instant razor hard cut to 0.0 s silence at BLACK_AT (106.60 s)
  },
};

const cueRows = [];
for (const [id, ts] of Object.entries(C)) {
  if (id === "_about") continue;
  const u0 = ins.length;
  for (const t of ts) {
    if (!R[id]) throw new Error("no recipe for cue " + id);
    R[id](t);
  }
  const files = [...new Set(ins.slice(u0).filter((x, i, a) => a[i - 1] === "-i"))];
  cueRows.push([id, ts.map((v) => v.toFixed(2)).join(" "), files.join(" + ")]);
}

// ---- Rapid birch knitting-needle clicks across S18-S22 (stop at YARN_SLIP!)
for (let t = S[18] + 0.22; t < C.YARN_SLIP[0] - 0.12; t += 0.44) {
  const idx = Math.floor((t - S[18]) / 0.44);
  const id = idx % 2 === 0 ? "fingertip-catch" : "put-down";
  h(id, t, 0.11, 0.14, idx % 2, "highpass=f=1100,lowpass=f=4800,", 0.04);
}

// ---- Valley 3 extra foley (NO music): frost breath & giant low purr near S25
one("bs-breath", S[24] + 0.35, 0.26, 1.45, 0, "lowpass=f=1900,", 0.35);
one("mp-purr", S[25] + 0.55, 0.28, 2.55, 0, pitchDown(0.58), 0.45);
one("bs-breath", S[25] + 1.45, 0.22, 1.35, 0, "lowpass=f=1900,", 0.32);

// ---- Cottage Ambience (Room Tone, Hearth Coals, Clock Tick, Polar Wind)
// Strictly muted during S08 silence drop (hush1Start..hush1End) and S31 dead silence (hush2Start..hush2End)!
// Peak 1 + Valley 1 until S08 hush
lp("bs-room", 0, hush1Start, 0.11, 0, 0.15, 0.05, "", 0.35);
lp("bs-coals", 0, hush1Start, 0.09, 0, 0.20, 0.05, "lowpass=f=2400,", 0.35);
lp("clock-tick", S[3], hush1Start, 0.08, 0, 0.25, 0.05, "highpass=f=500,", 0.35);
lp("fog-air", 0, hush1Start, 0.11, 0, 0.10, 0.06, "highpass=f=200,lowpass=f=2600,", 0.35);

// Peak 2 + Valley 2 + Peak 3 (after S08 crack -> end of S23)
lp("bs-room", hush1End + 0.05, v3Start, 0.10, 0, 0.15, 0.15, "", 0.35);
lp("bs-coals", hush1End + 0.05, v3Start, 0.08, 0, 0.20, 0.15, "lowpass=f=2400,", 0.35);
lp("clock-tick", S[15], C.CHIME[0] - 0.05, 0.09, 0, 0.25, 0.05, "highpass=f=500,", 0.35);
lp("fog-air", S[9], v3Start, 0.12, 0, 0.10, 0.30, "highpass=f=200,lowpass=f=2600,", 0.35);

// Valley 3 (S24-S26): RAW quiet cottage room tone ONLY (zero music!)
lp("bs-room", v3Start, v3End, 0.09, 0, 0.15, 0.15, "", 0.45);
// Peak 4 pre-silence room tone (S27-S30), cutting DEAD at S31!
lp("bs-room", v3End, hush2Start, 0.09, 0, 0.15, 0.04, "", 0.35);
lp("bs-coals", v3End, hush2Start, 0.07, 0, 0.20, 0.04, "lowpass=f=2400,", 0.35);
// Brief wind rush after Chime 12 into hard cut
lp("fog-air", hush2End + 0.08, BLACK_AT, 0.14, 0, 0.18, 0.02, "highpass=f=200,lowpass=f=3000,", 0.35);

// ---- Icelandic Acoustic String Horror Score (4 Peaks / 3 Creeping Valleys)
// Peak 1 (S01-S05): tense low cello & bowed strings from 0.00 s!
M("cl-strings", 0, S[6], 0.34, 0.04, 0.30, 0, "", 0.25);
M("cg-m01-low", 0, S[6], 0.38, 0.04, 0.30, 0, "", 0.25);

// Valley 1 (S06-S07): hushed creeping D-phrygian solo cello/viola drone -> HARD DROP at S08!
M("hs-low-strings", S[6], hush1Start, 0.32, 0.30, 0.04, 0, "", 0.28);

// [SILENCE DROP #1: hush1Start (23.733) -> hush1End (24.353) — dead silence before GLASS_CRACK!]

// Peak 2 (S09-S13): surging dissonance at glass explosion & table recoil; pulled thin during S11 sniff!
M("bus-build", S[9], S[11] + 0.20, 0.36, 0.08, 0.25, 0, "", 0.24);
M("dr-strings", S[9], S[11] + 0.20, 0.34, 0.08, 0.25, 0, "", 0.24);
// Thin tense whisper under S11 sniff
M("cg-m01-low", S[11] + 0.15, S[12], 0.18, 0.18, 0.15, 0, "", 0.25);
// Recoil & table jam resolution
M("dr-strings", S[12], S[14], 0.30, 0.12, 0.30, 0, "", 0.24);

// Valley 2 Warm Relief (S14): tender warm acoustic chord during "It worked!" hug
M("warm-resolve", S[14], S[15] + 0.35, 0.36, 0.25, 0.35, 0, "", 0.28);
M("paw-c-plea", S[14], S[15] + 0.25, 0.32, 0.30, 0.35, 0, "", 0.26);
// Thins to lone eerie cg-m01-low through S15-S17 -> breaks at Chime 1 (12:00)!
M("cg-m01-low", S[15] + 0.20, C.CHIME[0] - 0.05, 0.28, 0.45, 0.06, 0, "", 0.26);

// Peak 3 Knitting Race (S18-S23): driving frantic pulse through Chimes 2-9 -> drops dead after breach step!
M("cl-strings", S[18], v3Start, 0.38, 0.12, 0.08, 0, "", 0.22);
M("bus-build", S[18], v3Start, 0.34, 0.15, 0.08, 0, "", 0.22);

// [VALLEY 3: v3Start (77.933) -> v3End (86.333) — TOTAL MUSIC OUT! ZERO MUSIC BED!]

// Peak 4 Sacrifice & Hard Cut (S27-S33):
// Soaring heartbreaking solo cello lament entering on S28-S30 sacrifice + Chime 11 -> CUTS DEAD at S31!
M("cl-cello", S[27] + 0.40, hush2Start, 0.42, 0.55, 0.04, 0, "", 0.26);
M("ax-cello", S[28], hush2Start, 0.34, 0.35, 0.04, 0, "", 0.24);

// [SILENCE DROP #2: hush2Start (98.867) -> hush2End (99.627) — 0.76 s TOTAL DEAD SILENCE before Chime 12!]

// Post-Chime 12 shrieking build on S32 -> S33 Peak Sting (ducks low under L27, surges into S33!)
M("bb-cluster", hush2End + 0.05, BLACK_AT, 0.42, 0.15, 0.02, 0, "", 0.14);
M("cl-strings", S[32], BLACK_AT, 0.40, 0.12, 0.02, 0, "", 0.14);

if (missing.length) {
  console.error("MISSING SOUNDS:", missing.join(", "));
  process.exit(1);
}

const k = ins.length / 2;
const tmpDir = dirname(resolve(mixPath));
const renderGraph = (filterIdx, outPath, applyNorm = true) => {
  const usedIns = [];
  const lines = [];
  const labels = [];
  for (let m = 0; m < filterIdx.length; m++) {
    const orig = filterIdx[m];
    usedIns.push("-i", ins[orig * 2 + 1]);
    lines.push(f[orig].replace(`[${orig}:a]`, `[${m}:a]`).replace(`[a${orig}]`, `[m${m}]`));
    labels.push(`[m${m}]`);
  }
  const norm = applyNorm ? `,loudnorm=I=-14:TP=-1.5:LRA=11` : "";
  const fcPath = resolve(tmpDir, ".tmp-fc.txt");
  writeFileSync(
    fcPath,
    lines.join(";\n") + ";\n" +
      `${labels.join("")}amix=inputs=${filterIdx.length}:normalize=0,` +
      `volume='if(gte(t,${BLACK_AT.toFixed(3)}),0,1)':eval=frame,` +
      `apad=whole_dur=${DUR.toFixed(3)},atrim=0:${DUR.toFixed(3)}` +
      `${norm}[out]\n`,
    "utf8"
  );
  try {
    execFileSync(
      "ffmpeg",
      [
        "-v", "error", "-y",
        ...usedIns,
        "-/filter_complex", fcPath,
        "-map", "[out]",
        "-ar", "48000",
        "-ac", "2",
        outPath,
      ],
      { maxBuffer: 1 << 28 }
    );
  } finally {
    rmSync(fcPath, { force: true });
  }
};

// Render raw pre-master mix, then 2-pass linear loudnorm to exact -14.0 LUFS / <= -1.5 dBTP
const allIdx = Array.from({ length: k }, (_, i) => i);
const preMix = resolve(tmpDir, ".tmp-premix.wav");
renderGraph(allIdx, preMix, false);

const pass1 = spawnSync(
  "ffmpeg",
  ["-hide_banner", "-nostats", "-i", preMix, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
  { encoding: "utf8" }
).stderr;
const mJson = pass1.match(/\{[\s\S]*"input_i"[\s\S]*\}/);
const lnStats = mJson ? JSON.parse(mJson[0]) : null;
const lnFilter = lnStats
  ? `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${lnStats.input_i}:measured_TP=${lnStats.input_tp}:measured_LRA=${lnStats.input_lra}:measured_thresh=${lnStats.input_thresh}:offset=${lnStats.target_offset}:linear=true`
  : `loudnorm=I=-14:TP=-1.5:LRA=11`;
execFileSync(
  "ffmpeg",
  [
    "-v", "error", "-y", "-i", preMix,
    "-af", `${lnFilter},volume='if(gte(t,${BLACK_AT.toFixed(3)}),0,1)':eval=frame,atrim=0:${DUR.toFixed(3)}`,
    "-ar", "48000", "-ac", "2", mixPath,
  ],
  { maxBuffer: 1 << 28 }
);
rmSync(preMix, { force: true });

// Render temporary stem pair (unnormalized) to measure exact speech-to-bed SNR
const voStem = resolve(tmpDir, ".tmp-vo.wav");
const bedStem = resolve(tmpDir, ".tmp-bed.wav");
renderGraph(allIdx.filter((i) => isVoice[i]), voStem, false);
renderGraph(allIdx.filter((i) => !isVoice[i]), bedStem, false);

const voPcm = pcm(voStem);
const bedPcm = pcm(bedStem);
rmSync(voStem, { force: true });
rmSync(bedStem, { force: true });

// Compute active speech-window SNR (dialogue vs music+SFX bed)
let voSq = 0, bedSq = 0, spCount = 0;
let minLineSnr = Infinity, minLineId = "";
const lowLines = [];
for (const id of ORDER) {
  const l = LINE[id];
  const i0 = Math.max(0, Math.round(l.at * SR));
  const i1 = Math.min(voPcm.length, Math.round(l.end * SR));
  let lv = 0, lb = 0, n = 0;
  for (let i = i0; i < i1; i++) {
    const v = voPcm[i] || 0;
    const b = bedPcm[i] || 0;
    lv += v * v;
    lb += b * b;
    n++;
  }
  if (n > 0) {
    const snr = db(Math.sqrt(lv / n)) - db(Math.sqrt(lb / n));
    if (snr < minLineSnr) { minLineSnr = snr; minLineId = id; }
    if (snr < 6.0) lowLines.push(`${id}:+${snr.toFixed(1)}dB`);
    voSq += lv;
    bedSq += lb;
    spCount += n;
  }
}
const overallSnr = db(Math.sqrt(voSq / Math.max(1, spCount))) - db(Math.sqrt(bedSq / Math.max(1, spCount)));

console.log("mix", mixPath, `${dur(mixPath).toFixed(2)} s`, "inputs", k, "missing", missing.length);
console.log(`speech-to-bed SNR: overall +${overallSnr.toFixed(1)} dB; lowest line ${minLineId} +${minLineSnr.toFixed(1)} dB (target >= +6.0 dB)${lowLines.length ? " | <6dB: " + lowLines.join(", ") : " | ALL >= +6.0 dB"}`);

console.log("\nCUES (id | times | files)");
for (const r of cueRows) console.log(" ", r.join(" | "));

// ---- Quality Gates: Silence Windows, Voice Overlaps & EBU R128 True Peak
const x = pcm(mixPath);
const rmsRange = (a, b) => {
  const i0 = Math.max(0, Math.round(a * SR));
  const i1 = Math.min(x.length, Math.round(b * SR));
  let s = 0, n = 0;
  for (let i = i0; i < i1; i++) { s += (x[i] || 0) ** 2; n++; }
  return db(Math.sqrt(s / Math.max(1, n)));
};

console.log(
  `\nSilence Drop #1 S08 (${hush1Start.toFixed(2)}-${hush1End.toFixed(2)}s): ` +
  `${rmsRange(hush1Start + 0.06, hush1End - 0.04).toFixed(1)} dBFS`
);
console.log(
  `Valley 3 TOTAL MUSIC OUT S24-S26 (${v3Start.toFixed(2)}-${v3End.toFixed(2)}s): ` +
  `overall ${rmsRange(v3Start, v3End).toFixed(1)} dBFS (pre-L22 gap 77.95-78.90: ${rmsRange(77.95, 78.90).toFixed(1)} dBFS)`
);
console.log(
  `Silence Drop #2 S31 (${hush2Start.toFixed(2)}-${hush2End.toFixed(2)}s): ` +
  `${rmsRange(hush2Start + 0.06, hush2End - 0.04).toFixed(1)} dBFS`
);

const vend = (id) => {
  const v = pcm(`${OUT}/vo/${id}.wav`, TR[id] ? ["-af", `atrim=start=${TR[id]},asetpts=PTS-STARTPTS`] : []);
  const n = Math.round(0.02 * SR);
  let last = 0;
  for (let i = 0; i + n <= v.length; i += n) {
    let s = 0;
    for (let j = i; j < i + n; j++) s += v[j] * v[j];
    if (db(Math.sqrt(s / n)) > -45) last = i + n;
  }
  return last / SR;
};
let vfail = 0;
for (let i = 0; i < ORDER.length; i++) {
  const a = LINE[ORDER[i]];
  const nx = ORDER.slice(i + 1).map((q) => LINE[q]);
  a.act = a.at + vend(a.id);
  if (nx.length) {
    const nextAny = nx[0];
    if (nextAny.at - a.act < 0.04) {
      vfail++;
      console.log(`SPEAKER OVERLAP ${a.id} (${a.spk}) voiced end ${a.act.toFixed(2)} -> ${nextAny.id} (${nextAny.spk}) at ${nextAny.at.toFixed(2)}`);
    }
  }
}
console.log(`voices: ${vfail ? vfail + " overlaps detected" : "0 overlapping speakers, every voiced tail clean"}`);

const eb = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mixPath, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const sum = eb.slice(eb.lastIndexOf("Summary:"));
console.log("loudness:", (sum.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1], "LUFS; true peak:", (sum.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1], "dBTP (limit -1.0)");
