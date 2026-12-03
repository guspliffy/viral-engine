// Sound mix for the Gardner heist rough draft 1 (SHOT-SPEC sections 3-4): voices at LINE[id].at (heist.mjs), the gh-p01..15 music takes (assets/music/ai/gh-pNN, take 01 = "A"),
// the gh-* sfx (assets/sfx/ai/gh-*) and the library sounds. Copy of villisca/vl-mix.mjs; the M() / one() tables are the spec's.
//   node storyboards/series/crime/heist/gh-mix.mjs out/heist-draft/mix.wav     (a missing sound is listed under MISSING and left out; gh-make.sh fails on it)
// PENDING = library sounds Jonny has not approved for this film (SHOT-SPEC section 4): false leaves them out.
// Music: acoustic only, 0.8 base level, 6 dB duck keyed from the voice (sidechain), so ~0.45 under speech and ~0.8 in the gaps (SOL-MUSIC). A take shorter than its cue ends EARLY on its own
// taper (no loop, no stretch): listed under SHORT in the output.
import { existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR } from "./heist.mjs";
const PENDING = true;   // FIX-D1 13: Jonny approved all library sounds (12:30 Berlin, "all sounds are good")
const [mixPath = "out/heist-draft/mix.wav"] = process.argv.slice(2), VO = "out/heist/vo", missing = [], CUES = [], SHORT = [];
const ins = [], bus = { v: [], m: [], s: [] };
const add = (b, file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; bus[b].push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); return k; };
const dur = (f) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString();
const sfxFile = (id, k = 0) => { const d = `assets/sfx/ai/${id}`; if (!existsSync(d)) { missing.push(id); return null; } const f = readdirSync(d).filter((x) => /\.wav$/.test(x)).sort(); return f.length ? `${d}/${f[k % f.length]}` : (missing.push(id), null); };
const musFile = (id, k = 0) => { const f = `assets/music/ai/${id}/${id}-0${k + 1}.ogg`; if (!existsSync(f)) { missing.push(id); return null; } return f; };
// a music take placed at t0, cut at t1 (the take's own end if it is shorter)
const M = (id, t0, t1, gain = 0.8, fi = 0.05, fo = 0.4, k = 0) => {
  const f = musFile(id, k); if (!f) return; const len = dur(f), want = t1 - t0;
  if (len < want - 1.0) {   // FIX-D1 14: more than 1 s short -> take 02 chained behind take 01 with a 0.4 s crossfade, cut at the cue end with a 0.6 s fade (no loop of one take)
    const f2 = musFile(id, k + 1); if (f2) { const len2 = dur(f2), tot = len + len2 - 0.4, end = Math.min(want, tot), fo2 = 0.6;
      if (tot < want - 0.05) SHORT.push(`${id} ends ${(t0 + tot).toFixed(2)} (cue to ${t1.toFixed(2)}, short ${(want - tot).toFixed(1)} s even chained)`);
      CUES.push(`${id} ${t0.toFixed(2)}-${(t0 + end).toFixed(2)} (01+02 chained)`);
      ins.push("-i", f, "-i", f2); const k1 = ins.length / 2 - 2, k2 = k1 + 1;
      bus.m.push(`[${k1}:a][${k2}:a]acrossfade=d=0.4:c1=tri:c2=tri,atrim=0:${end.toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, end - fo2).toFixed(2)}:d=${fo2},volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k1}]`);
      return; } }
  const end = Math.min(want, len); if (len < want - 0.05) SHORT.push(`${id} ends ${(t0 + len).toFixed(2)} (cue to ${t1.toFixed(2)}, short ${(want - len).toFixed(1)} s)`); CUES.push(`${id} ${t0.toFixed(2)}-${(t0 + end).toFixed(2)}`);
  add("m", f, t0, gain, `atrim=0:${end.toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, end - fo).toFixed(2)}:d=${fo},`); };
// one-shot sfx: t, gain, len (s), variation k
const one = (id, t0, gain, len = 4, k = 0, fo = 0.15, pend = false) => { if (pend && !PENDING) return; const f = sfxFile(id, k); if (!f) return; const l = Math.min(len, dur(f)); add("s", f, t0, gain, `atrim=0:${l.toFixed(2)},afade=t=out:st=${Math.max(0, l - fo).toFixed(2)}:d=${fo},`); };
// a bed looped between a and b
const bed = (id, a, b, gain, fi = 0.3, fo = 0.3, k = 0, pend = false) => { if (pend && !PENDING) return; const f = sfxFile(id, k); if (!f || b - a < 0.1) return; add("s", f, a, gain, `aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},`); };
const A = (id) => LINE[id].at, E = (id) => LINE[id].end;
for (const ln of Object.values(LINE)) add("v", `${VO}/${ln.id}.wav`, ln.at, 1.0);   // voices, no trim

// ---- music (SHOT-SPEC section 3)
M("gh-p01", 0.00, 9.13); M("gh-p02", 9.13, 13.60); M("gh-p03", 13.60, 22.35); M("gh-p04", 22.35, 28.36); M("gh-p05", 28.36, 32.80);
M("gh-p06", 32.80, 39.54); M("gh-p07", 39.54, 47.41); M("gh-p08", 47.41, 55.63); M("gh-p09", 55.63, 64.30); M("gh-p10", 64.30, 72.25);
M("gh-p11", 72.25, 81.75); M("gh-p12", 81.75, 86.90); M("gh-p13", 86.90, 99.90); M("gh-p14", 99.90, 106.90); M("gh-p15", 106.90, E("L37") + 0.25, 0.8, 0.05, 0.05);   // P15 cut on the beep
// ---- sfx (SHOT-SPEC section 4)
one("gh-buzzer", 0.40, 0.9, 0.70);
one("ax-creak", 2.30, 0.6, 3, 0, 0.2, true);
one("gh-wetstep", 2.55, 0.6, 0.4, 0); one("gh-wetstep", 2.95, 0.6, 0.4, 1);
one("cl-lock", 4.33, 0.8, 1.5, 0, 0.2, true);
one("gh-marble", 18.25, 0.6, 0.8, 0); one("gh-marble", 18.55, 0.6, 0.8, 1);
one("bus-thud", 18.65, 0.7, 1.2, 0, 0.2, true);
one("gh-cuffs", 19.55, 0.9, 0.5, 0);
[20.30, 20.90, 21.50].forEach((t, i) => one("gh-marble", t, 0.5, 0.8, 2 + i));
one("gh-cuffs", 22.20, 0.8, 0.5, 1);
[24.35, 24.85, 25.35].forEach((t, i) => one("gh-tape", t, 0.9, 1.2, i));
for (let t = 26.05, i = 0; t < 28.36; t += 0.90, i++) one("drip", t, 0.3, 1.0, i, 0.15, true);
for (const [a, b] of [[25.95, 28.36], [29, 30.30], [81.75, 86.90], [94.40, 97.97]]) bed("gh-boiler", a, b, 0.35);
one("gh-wallet", 28.56, 0.8, 1.5, 0);
one("dr-breath", 30.50, 0.4, 2.0, 0, 0.3, true);
one("glass-smash", 35.95, 1.0, 3.0, 0, 0.3, true);
one("gh-knife", 41.55, 0.8, 1.8, 1);
one("gh-canvas", 43.36, 0.8, 2.0, 0); one("gh-clank", 44.25, 0.7, 1.5, 0); one("gh-canvas", 44.85, 0.8, 2.0, 1); one("gh-clank", 45.75, 0.8, 1.5, 1);
[55.80, 56.45, 57.10].forEach((t, i) => one("gh-marble", t, 0.5, 0.8, i));
[60.20, 60.90, 61.50].forEach((t, i) => one("gh-screw", t, 0.7, 0.8, i));
one("gh-clank", 63.37, 0.5, 1.5, 2);
one("gh-printer", 69.16, 0.7, 3.09, 0, 0.3);
for (let t = 72.45, i = 0; t <= 74.56; t += 0.70, i++) one("gh-marble", t, 0.45, 0.8, i);
one("ax-door", 77.30, 0.6, 2.0, 0, 0.3, true); bed("dr-wind", 77.30, 79.3, 0.4, 0.3, 0.4, 0, true);
one("ax-door", 81.30, 0.5, 1.5, 1, 0.3, true);
bed("hk-steps-above", 81.75, 82.55, 0.5, 0.05, 0.1, 0, true);
one("gh-marble", 84.45, 0.6, 0.8, 3); one("gh-marble", 84.85, 0.6, 0.8, 4);
one("gh-vhs", 87.05, 0.8, 3.0, 0); one("gh-paper", 88.45, 0.8, 0.9, 0);
one("gh-cardrive", 92.70, 0.8, 1.6 + 0, 0, 0.5);
one("ax-bell", 94.40, 0.5, 3.0, 0, 0.4, true);
[94.55, 94.93, 95.31].forEach((t, i) => one("gh-marble", t, 0.6, 0.8, 5 + i));
bed("gh-rain", 99.90, 104.55, 0.5, 0.3, 0.5);
one("gh-beep", E("L37") + 0.25, 0.8, 0.15, 0, 0.01);

// ---- assemble: voice bus + music bus ducked by the voice (sidechain) + sfx bus -> loudnorm -> hard cut at DUR
const ks = (b) => bus[b].map((x) => x.match(/\[(a\d+)\]$/)[1]);
const mixOf = (b, out) => (ks(b).length ? `${ks(b).map((x) => `[${x}]`).join("")}amix=inputs=${ks(b).length}:normalize=0:duration=longest[${out}]` : `anullsrc=r=44100:cl=stereo,atrim=0:${DUR.toFixed(2)}[${out}]`);
const fc = [...bus.v, ...bus.m, ...bus.s, mixOf("v", "vb"), mixOf("m", "mb"), mixOf("s", "sb"), "[vb]asplit=2[vo][vsc]", "[mb][vsc]sidechaincompress=threshold=0.02:ratio=3:attack=25:release=450:makeup=1[md]", `[vo][md][sb]amix=inputs=3:normalize=0:duration=longest,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`];
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", fc.join(";"), "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("CUES", CUES.join(" | "));
console.log("SHORT (music ends before its cue):", SHORT.join(" | ") || "none");
console.log("PENDING library sounds", PENDING ? "mixed in" : "left out (PENDING = false)");
console.log("mix", mixPath, "inputs", ins.length / 2, "dur", DUR, missing.length ? "MISSING: " + [...new Set(missing)].join(",") : "all sounds present");
