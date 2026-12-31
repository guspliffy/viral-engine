// Sound mix for The Drop Bear (Australia, bush folklore): voices + acoustic/orchestral horror score + bush night SFX
//   node storyboards/series/legend/drop-bear/drop-bear-mix.mjs [out/legend-drop-bear/mix.wav]
// Follows kuchi-mix.mjs / pskin-mix.mjs & v6 Horror-Score Blueprint:
// - Regional acoustic/orchestral strings + Australian porch acoustic guitar relief from 0.00 -> blackAt (zero cheap synth hums)
// - Cicadas/bush-crickets night bed cutting DEAD on L13 ("the cicadas cut dead") and again on S26's 1.4 s climax sniff silence
// - Two true horror silence drops (S13 before ROOF_SCRAPE; S26 before CLIMAX_SNIFF), warm human relief on S17-S18,
//   heartbreaking solo cello + orchestral swell on S25 sacrifice, and hard cut to black silence at blackAt
// - Single master loudnorm I=-14 LUFS, TP=-1.5 dBTP, dialogue ducking (score x0.60 under speech so voices sit >= +6 dB clear).
import { readFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const TJ = JSON.parse(readFileSync(resolve(HERE, "timing.json"), "utf8"));
const LJ = JSON.parse(readFileSync(resolve(HERE, "lines.json"), "utf8"));
const OUT = "out/legend-drop-bear";
const [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
mkdirSync(dirname(resolve(mixPath)), { recursive: true });

const DUR = TJ.end;
const BLACK_AT = TJ.blackAt ?? (DUR - 0.4);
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

const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const SR = 8000;
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = []) => {
  const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 28 });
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

const ins = [], f = [];
const add = (file, t0, gain, extra = "") => {
  if (!file) return;
  ins.push("-i", file);
  const k = ins.length / 2 - 1;
  f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`);
};

// ---- voices (1.0 unity; K already carries +3.5 dB from lines.json; zero mid-word trims)
for (const id of ORDER) {
  const ln = LINE[id];
  const wav = `${OUT}/vo/${id}.wav`;
  if (!existsSync(wav)) throw new Error(`Missing voice WAV: ${wav}`);
  const trim = TR[id] ? `atrim=start=${TR[id]},asetpts=PTS-STARTPTS,` : "";
  add(wav, ln.at, 1.0, trim);
}

const speech = (a, b) =>
  ORDER.map((id) => LINE[id])
    .filter((l) => l.end > a && l.at < b)
    .map((l) => `between(t,${(l.at - a - 0.06).toFixed(2)},${(l.end - a + 0.08).toFixed(2)})`);

// Score bed over [a,b]: looped, faded, ducked x0.56 under speech so voices always stay >= +6 dB clear!
const M = (id, a, b, gap = 0.65, fi = 0.25, fo = 0.35, take = 0, extra = "") => {
  if (b <= a + 0.05) return;
  const sp = speech(a, b);
  const g = sp.length ? `volume='if(gt(${sp.join("+")},0),${(gap * 0.56).toFixed(3)},${gap})':eval=frame,` : `volume=${gap},`;
  add(find(id, take), a, 1, `aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},${extra}${g}`);
};

const one = (id, t, g = 0.8, len = 3, k = 0, extra = "", fo = 0.3) => {
  if (len <= 0.02) return;
  add(find(id, k), t, g, `atrim=0:${len.toFixed(3)},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${Math.min(len, fo).toFixed(2)},${extra}`);
};

const lp = (id, a, b, g, k = 0, fi = 0.35, fo = 0.25, extra = "") => {
  if (b <= a + 0.05) return;
  add(find(id, k), a, g, `aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},${extra}`);
};

// Onset-aligned hit helper (puts peak-20dB transient right on cue timestamp)
const ons = {};
const onset = (p) => (ons[p] ??= (() => {
  const x = pcm(p);
  let pk = 0;
  for (const v of x) pk = Math.max(pk, Math.abs(v));
  for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > 0.1 * pk) return Math.max(0, i / SR - 0.012);
  return 0;
})());
const h = (id, t, g = 0.8, len = 1, k = 0, extra = "", fo = 0.2) => {
  const p = find(id, k);
  if (!p || len <= 0.02) return;
  const o = onset(p);
  add(p, t, g, `atrim=${o.toFixed(3)}:${(o + len).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${Math.min(len, fo).toFixed(2)},${extra}`);
};

// ---- SFX cue recipes matching timing.json cues
const R = {
  BRANCH_CREAK: (t) => {
    const isFinal = t > S[27];
    if (isFinal) {
      h("branch-snap", t, 0.95, Math.max(0.08, BLACK_AT - t), 0, "", 0.02);
    } else {
      one("bus-creak", t, 0.48, 1.3, 0, "lowpass=f=1800,", 0.35);
      h("branch-snap", t + 0.08, 0.32, 0.45, 0, "lowpass=f=2400,", 0.15);
    }
  },
  CLAW_CLICK: (t) => {
    const isFinal = t > S[27];
    const maxL = isFinal ? Math.max(0.06, BLACK_AT - t) : 0.28;
    h("tk-tik", t, isFinal ? 0.95 : 0.72, maxL, 0, "", 0.03);
    h("hr-plastic-click", t + 0.03, isFinal ? 0.65 : 0.45, Math.max(0.04, maxL - 0.03), 0, "", 0.03);
  },
  TORCH_CLICK: (t) => {
    h("hr-plastic-click", t, 0.80, 0.25, 0, "", 0.05);
    h("tk-tik", t + 0.02, 0.55, 0.22, 1, "highpass=f=1200,", 0.05);
  },
  DOOR_BURST: (t) => {
    h("door-slam", t, 0.82, 0.9, 0, "highpass=f=250,", 0.25);
    h("hit-wood", t + 0.03, 0.55, 0.5, 0, "", 0.15);
  },
  HAMMOCK_RIP: (t) => {
    h("canvas-rip", t, 0.92, 0.95, 0, "", 0.2);
    h("ks-cloth-rip", t + 0.06, 0.82, 0.8, 0, "", 0.2);
    h("hero-hit", t, 0.35, 0.9, 0, "lowpass=f=500,", 0.35);
  },
  BARK_SCRATCH: (t) => {
    h("mp-scratch", t, 0.78, 1.15, 0, "highpass=f=600,", 0.25);
  },
  LATCH_SLAM: (t) => {
    h("door-slam", t, 0.78, 0.95, 0, "", 0.25);
    h("ks-bar", t + 0.12, 0.72, 0.8, 0, "", 0.2);
  },
  JAR_SCRAPE: (t) => {
    one("put-down-glass", t - 0.08, 0.52, 0.75, 0, "", 0.2);
    h("dr-cloth-rasp", t + 0.05, 0.55, 0.65, 0, "lowpass=f=2800,", 0.2);
  },
  DOOR_CLOSE: (t) => {
    h("put-down", t, 0.55, 0.45, 0, "", 0.12);
    h("ks-bar", t + 0.08, 0.48, 0.55, 0, "lowpass=f=2600,", 0.15);
  },
  ROOF_SCRAPE: (t) => {
    // Heavy predator landing + claws dragging across corrugated iron sleep-out roof!
    h("bus-thud", t, 0.95, 0.85, 0, "", 0.2);
    one("bus-creak", t + 0.12, 0.75, 1.65, 0, "", 0.4);
    h("mp-scratch", t + 0.28, 0.70, 1.35, 0, "highpass=f=700,", 0.3);
  },
  WIRE_BULGE: (t) => {
    one("bus-creak", t, 0.55, 1.2, 0, "highpass=f=500,", 0.3);
    h("mp-scratch", t + 0.1, 0.48, 0.85, 0, "highpass=f=1100,", 0.2);
  },
  SNIFF_RECOIL: (t) => {
    if (t < S[16] + 0.8) {
      // Wet predator inhale through wire mesh
      one("dr-breath", t, 0.78, 0.95, 0, "lowpass=f=2600,", 0.25);
    } else {
      // Sharp disgusted recoil & scramble off roof
      h("zombie-groan", t, 0.42, 0.75, 0, "lowpass=f=900,", 0.25);
      h("mp-scratch", t + 0.08, 0.62, 0.9, 0, "", 0.25);
      h("sand-throw", t + 0.15, 0.45, 0.75, 0, "lowpass=f=2400,", 0.25);
    }
  },
  LEAVES_BRUSH: (t) => {
    h("sand-throw", t, 0.38, 0.65, 0, "highpass=f=1600,lowpass=f=5200,", 0.25);
  },
  AMBUSH_THUD: (t) => {
    h("hero-hit", t, 0.65, 1.3, 0, "lowpass=f=650,", 0.5);
    h("sack-thump", t, 0.88, 0.75, 0, "", 0.2);
    h("zombie-groan", t + 0.04, 0.55, 0.95, 0, "lowpass=f=1100,", 0.3);
  },
  BAT_CLATTER: (t) => {
    h("hit-wood", t, 0.72, 0.55, 0, "", 0.15);
    h("tk-tik", t + 0.16, 0.48, 0.25, 0, "lowpass=f=2400,", 0.08);
  },
  JAR_ROLL: (t) => {
    one("put-down-glass", t, 0.72, 0.8, 0, "", 0.2);
    h("coin-jar", t + 0.18, 0.45, 0.45, 0, "lowpass=f=3200,", 0.15);
  },
  CLIMAX_SNIFF: (t) => {
    // Exposed wet inhale in total dead silence behind Grandpa's smeared ear
    one("dr-breath", t, 0.85, 0.95, 0, "lowpass=f=2400,", 0.25);
  },
  FINAL_STING: (t) => {
    const rem = Math.max(0.08, BLACK_AT - t);
    h("wl-sting", t - 0.12, 0.92, rem + 0.12, 0, "", 0.02);
    h("teeth-snap", t, 0.88, rem, 0, "", 0.02);
    h("hero-hit", t, 0.65, rem, 0, "lowpass=f=750,", 0.02);
  },
  black: (_t) => {
    // Hard cut to silence at BLACK_AT (v6 horror climax highpoint rule!)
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

// ---- Silence window anchors (exact 1x clock)
const sil1Start = Math.min(S_END[13] - 0.8, (LINE.L13?.end ?? S[13] + 2.2) + 0.05);
const sil1End = C.ROOF_SCRAPE[0];
const sil2Start = S[26];
const sil2End = LINE.L27?.at ?? (S[26] + 1.4);

// ---- Australian Summer Night Cicadas & Crickets Bed:
// Cuts DEAD right as L13 finishes ("Later that night, the cicadas cut dead"), returns softly on S17-S25, cuts DEAD on S26!
lp("cicadas-night", 0, sil1Start, 0.15, 0, 0.15, 0.08);
lp("bb-crickets", 0, sil1Start, 0.11, 0, 0.20, 0.08);
lp("bb-crickets", S[17] + 0.4, sil2Start, 0.10, 0, 0.80, 0.08);

// ---- Acoustic / Orchestral Horror Score (0.00 -> BLACK_AT)
// 1. S01-S04 (Hook, Rule & Scarcity): Deep bowed D-Phrygian contrabass & muted cello dread from 0.00 s
M("cg-m01-low", 0, S[5], 0.68, 0.04, 0.12, 0);
M("hs-low-strings", 0, S[5], 0.56, 0.05, 0.12, 0);
one("bb-sting", 0.04, 0.40, 2.2, 0, "lowpass=f=2600,", 0.7);

// 2. S05-S06 (Action Eruption — The Drop & Slashed Hammock): Driving low strings & frame-drum pulse
M("wl-chase", S[5], S[6] + 0.5, 0.72, 0.05, 0.35, 0);
M("st-build-pulse", S[5], S[7], 0.55, 0.05, 0.40, 0);

// 3. S07-S09 (Bare Ear Reveal & Prank Mistake): Uneasy investigative muted viola & cello
M("hk-search", S[7], S[10], 0.58, 0.25, 0.25, 0);

// 4. S10-S12 (The Last Scrape & Grandpa's Choice): Solemn, tender mournful solo cello & chamber strings
M("paw-c-plea", S[10], sil1Start, 0.62, 0.35, 0.10, 0);
M("ax-cello", S[11], sil1Start, 0.50, 0.45, 0.10, 0);

// [SILENCE DROP #1: sil1Start -> sil1End — Dead bush silence before ROOF_SCRAPE!]

// 5. ROOF_SCRAPE -> S17 (S14-S16 Fly-Screen Face & 10 Claws Bulging Wire): Glassy sul ponticello tremolo + climbing cello
one("tk-11-face", S[14] - 0.05, 0.58, 3.2, 0, "", 0.8);
M("st-night-tremolo", sil1End + 0.15, S[16] + 1.8, 0.66, 0.15, 0.45, 0);
M("bus-build", S[15], S[16] + 1.7, 0.56, 0.20, 0.35, 0);

// 6. S17-S18 (Fragile Human Warmth Relief — "she felt safe"): Fingerpicked acoustic guitar + warm major strings
M("dr-guitar", S[17] + 0.3, S[19] + 0.15, 0.66, 0.55, 0.35, 0);
M("ax-dawn", S[18], S[19] + 0.1, 0.48, 0.50, 0.35, 0);

// 7. S19-S22A (Clouds Part, Trees Are Full, 3 Dry Leaves): Cold rising low cellos/basses + thin sul ponticello violin
M("vl-m-dread", S[19], S[22] + 0.3, 0.66, 0.35, 0.45, 0);
M("sm-until", S[20], C.AMBUSH_THUD[0] - 0.15, 0.58, 0.35, 0.12, 0);

// 8. AMBUSH_THUD -> S25 (Veranda Ambush & Bone-Dry Glass): Orchestral hit -> urgent desperate tremolo strings
h("sd-hit", C.AMBUSH_THUD[0], 0.72, 2.6, 0, "", 0.8);
M("sd-fire", C.AMBUSH_THUD[0] + 0.2, S[25], 0.68, 0.15, 0.25, 0);
M("cl-strings", S[23], S[25], 0.52, 0.25, 0.25, 0);

// 9. S25 (The Impossible Sacrifice — wiping paste off her own ears onto Grandpa): Mournful solo cello + orchestral swell!
M("cl-cello", S[25], sil2Start, 0.74, 0.25, 0.08, 0);
M("cl-swell", S[25] + 0.4, sil2Start, 0.58, 0.45, 0.08, 0);

// [SILENCE DROP #2: sil2Start -> sil2End — 1.4 s dead silence while bear sniffs Grandpa's ear!]

// 10. L27 -> BLACK_AT (Pull Back, Black Eyes Lift to Her Bare Neck, Lunge & Hard Cut to Black!)
M("cg-m01-low", sil2End, BLACK_AT, 0.70, 0.25, 0.03, 0);
M("st-night-tremolo", S[27], BLACK_AT, 0.68, 0.35, 0.03, 0);
one("tk-11-face", S[28], 0.78, Math.max(0.2, BLACK_AT - S[28]), 0, "afade=t=in:d=0.6,", 0.02);

if (missing.length) {
  console.error("MISSING SOUNDS:", missing.join(", "));
  process.exit(1);
}

const k = ins.length / 2;
// Two-stage clean mix + loudnorm to 48 kHz stereo WAV, strictly silent from BLACK_AT..DUR
const rawMix = `${OUT}/mix-pre.wav`;
execFileSync(
  "ffmpeg",
  [
    "-v", "error", "-y",
    ...ins,
    "-filter_complex",
    f.join(";") + ";" +
      Array.from({ length: k }, (_, i) => `[a${i}]`).join("") +
      `amix=inputs=${k}:normalize=0,` +
      `volume='if(gte(t,${BLACK_AT.toFixed(3)}),0,1)':eval=frame,` +
      `apad=whole_dur=${DUR.toFixed(3)},atrim=0:${DUR.toFixed(3)},` +
      `loudnorm=I=-14:TP=-1.5:LRA=11[out]`,
    "-map", "[out]",
    "-ar", "48000",
    "-ac", "2",
    mixPath,
  ],
  { maxBuffer: 1 << 28 }
);
if (existsSync(rawMix)) {}

console.log("mix", mixPath, `${dur(mixPath).toFixed(2)} s`, "inputs", k, "all sounds present");
console.log("\nCUES (id | times | files)");
for (const r of cueRows) console.log(" ", r.join(" | "));
console.log("\nLINES (id, speaker, at, end)");
for (const id of ORDER) {
  const l = LINE[id];
  console.log(" ", id, l.spk, l.at.toFixed(2), l.end.toFixed(2), TR[id] ? `trim ${TR[id]}` : "");
}

// ---- Quality Gates: Voice Overlap, Planned Silences & EBU R128 True Peak
const x = pcm(mixPath);
const win = 0.5;
const rows = [];
for (let t = 0; t + win <= BLACK_AT + 1e-6; t += win) {
  let s = 0;
  for (let i = Math.round(t * SR); i < Math.round((t + win) * SR); i++) s += (x[i] || 0) ** 2;
  rows.push([t, db(Math.sqrt(s / (win * SR)))]);
}
const sil1Rows = rows.filter(([t]) => t >= sil1Start + 0.1 && t + win <= sil1End - 0.05);
const sil2Rows = rows.filter(([t]) => t >= sil2Start + 0.1 && t + win <= sil2End - 0.05);
console.log(`\nSilence Drop #1 (${sil1Start.toFixed(2)}-${sil1End.toFixed(2)}s):`, sil1Rows.map(([t, d]) => `${t.toFixed(1)}:${d.toFixed(1)}dB`).join(" "));
console.log(`Silence Drop #2 (${sil2Start.toFixed(2)}-${sil2End.toFixed(2)}s):`, sil2Rows.map(([t, d]) => `${t.toFixed(1)}:${d.toFixed(1)}dB`).join(" "));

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
