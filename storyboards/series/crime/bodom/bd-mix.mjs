// The sound mix for the Lake Bodom board: 32 voice lines at the board times (bodom.mjs LINE) + music (library + NEW kantele/jouhikko) + sfx + beds.
// Cue plan = SHOT-SPEC-P1/P2 "SOUND" lines (P2 times are shot start + offset on the board TIMELINE) + SOUND-PICKS.md. Take 01 unless a cue says otherwise.
//   node storyboards/series/crime/bodom/bd-mix.mjs [/tmp/claude-0/sc/snd/bodom-mix.wav] [/tmp/claude-0/sc/snd/CUES.md]
// Deterministic: no random, no clock; everything is mixed in float here (ffmpeg only decodes and measures loudness).
// Levels (copied from bs-mix.mjs): music g 1.0 = -18 dBFS rms (6 dB less under speech by default, keyed from the voice: attack 20 ms, hold 90 ms,
// release 180 ms); beds g 1.0 = -17 dBFS rms, gv = level under speech (~0.06-0.10); sfx g 1.0 = file peak -1 dBFS ("-10 dB" in a spec = g 0.316).
// Master: -14 LUFS, true-peak limiter, true peak <= -1 dBTP. Hard cuts (digital zero, 8 ms fade before): 3.70-3.90, 15.65-15.90, 46.05-48.05
// (shot 18 = full silence), and from the end of "away" 112.91 to DUR (picture cut, then black). No hum, no drone, no synth: orchestra/kantele/jouhikko only.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { LINE, DUR, TIMELINE } from "../../../../tools/svg2d/scenes/bodom.mjs";
const [mixPath = "/tmp/claude-0/sc/snd/bodom-mix.wav", cuesMd = "/tmp/claude-0/sc/snd/CUES.md"] = process.argv.slice(2);
const VO = "/mnt/project-files/videos/old-cartoon/crime-bodom/vo";
const SR = 48000, TOTAL = Math.round(DUR * SR), TARGET_I = -14;
const db = (x) => 20 * Math.log10(Math.max(x, 1e-9)), lin = (d) => 10 ** (d / 20);
const lines = Object.values(LINE);

// ---------- decode (optional ffmpeg filter), always 48 kHz stereo float
function decode(file, af = "") {
  if (!existsSync(file)) throw new Error("missing file " + file);
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", file, ...(af ? ["-af", af] : []), "-f", "f32le", "-ac", "2", "-ar", String(SR), "-"], { maxBuffer: 1 << 30 });
  if (r.status) throw new Error("ffmpeg decode " + file + ": " + r.stderr);
  const b = Buffer.from(r.stdout), f = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), n = f.length >> 1;
  const L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = f[2 * i]; R[i] = f[2 * i + 1]; }
  return [L, R];
}
const bus = () => [new Float32Array(TOTAL), new Float32Array(TOTAL)];
const peakOf = (ch, a, b) => { let p = 0; for (const x of ch) for (let i = a; i < b; i++) p = Math.max(p, Math.abs(x[i])); return p; };
function gatedRms(ch, a, b) {   // mean power of the 50 ms frames within 30 dB of the loudest frame
  const h = Math.round(0.05 * SR), p = []; let mx = 0;
  for (let i = a; i + h <= b; i += h) { let s = 0; for (const x of ch) for (let j = i; j < i + h; j++) s += x[j] * x[j]; p.push(s / (h * ch.length)); mx = Math.max(mx, p[p.length - 1]); }
  const use = p.filter((v) => v > mx * 1e-3); return Math.sqrt(use.reduce((s, v) => s + v, 0) / Math.max(1, use.length));
}

// ---------- voices (never gated except the very end), at LINE[id].at
const V = bus(), vlines = [];
for (const ln of lines) {
  const [L, R] = decode(`${VO}/${ln.id}.wav`), o = Math.round(ln.at * SR);
  for (let i = 0; i < L.length && o + i < TOTAL; i++) { V[0][o + i] += L[i]; V[1][o + i] += R[i]; }
  const own = new Set(), fr = Math.round(0.02 * SR);   // 20 ms frames of this line's own speech energy (> -50 dBFS), absolute sample index
  for (let i = 0; i + fr <= L.length; i += fr) { let e = 0; for (let j = i; j < i + fr; j++) e += L[j] * L[j]; if (db(Math.sqrt(e / fr)) > -50) own.add(o + i); }
  vlines.push({ id: ln.id, at: ln.at, end: ln.at + L.length / SR, own });
}

// ---------- speech key from the voice stem
function keyEnv(hold, rel, atk = 0.02, thrDb = -55) {
  const H = 0.005, n = Math.ceil(TOTAL / SR / H) + 2, w = Math.round(0.01 * SR), raw = new Float32Array(n);
  for (let j = 0; j < n; j++) { const a = Math.round(j * H * SR) - (w >> 1); let s = 0, c = 0; for (let i = Math.max(0, a); i < Math.min(TOTAL, a + w); i++) { s += V[0][i] * V[0][i]; c++; } raw[j] = c && db(Math.sqrt(s / c)) > thrDb ? 1 : 0; }
  const hh = Math.round(hold / H), A = Math.max(1, Math.round(atk / H)), st = H / rel, d = new Float32Array(n), s = new Float32Array(n);
  for (let j = 0; j < n; j++) { let m = 0; for (let k = 0; k <= hh && k <= j; k++) if (raw[j - k]) { m = 1; break; } s[j] = m; }
  for (let j = 0; j < n; j++) { let m = s[j]; for (let k = 1; k <= A && j + k < n; k++) m = Math.max(m, s[j + k] * (1 - k / (A + 1))); d[j] = m; }
  for (let j = 1; j < n; j++) d[j] = Math.max(d[j], d[j - 1] - st);
  return (t) => { const x = t / H, j = Math.max(0, Math.min(n - 2, Math.floor(x))), f = x - j; return d[j] * (1 - f) + d[j + 1] * f; };
}
const dKey = keyEnv(0.09, 0.18), dBed = keyEnv(0.25, 0.6);

// ---------- hard cuts (digital zero on every track but the voice; 8 ms fade before the start)
const MUTES = [[3.70, 3.90], [15.65, 15.90], [46.05, 48.05], [112.91, DUR + 1]];
const gate = new Float32Array(TOTAL).fill(1);
for (const [a, b] of MUTES) {
  const fa = Math.round(0.008 * SR), s0 = Math.round(a * SR), s1 = Math.min(TOTAL, Math.round(b * SR));
  for (let i = s0 - fa; i < s0; i++) gate[i] = Math.min(gate[i], (s0 - i) / fa);
  for (let i = s0; i < s1; i++) gate[i] = 0;
}

// ---------- cue placement
const interp = (pts, t) => { if (!pts) return 1; if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, x] = pts[i - 1], [b, y] = pts[i]; return x + (y - x) * (t - a) / (b - a); } return pts[pts.length - 1][1]; };
function resample(seg, rate) {   // pitch/speed by `rate` (0.8 = lower and slower), linear interpolation
  if (rate === 1) return seg;
  const n = Math.floor((seg[0].length - 1) / rate), out = [new Float32Array(n), new Float32Array(n)];
  for (let c = 0; c < 2; c++) for (let i = 0; i < n; i++) { const x = i * rate, j = Math.floor(x), f = x - j; out[c][i] = seg[c][j] * (1 - f) + seg[c][j + 1] * f; }
  return out;
}
function loopTo(seg, span) {     // loop with a 0.5 s equal-power crossfade
  if (seg[0].length >= span) return [seg[0].slice(0, span), seg[1].slice(0, span)];
  const xf = Math.min(Math.round(0.5 * SR), seg[0].length >> 2), n = seg[0].length, out = [new Float32Array(span), new Float32Array(span)];
  for (let ch = 0; ch < 2; ch++) { const o = out[ch]; let pos = 0; while (pos < span) { for (let i = 0; i < n; i++) { const p = pos + i; if (p >= span) break; let w = 1; if (pos > 0 && i < xf) w = Math.sin((i / xf) * Math.PI / 2); else if (i >= n - xf) w = Math.cos(((i - (n - xf)) / xf) * Math.PI / 2); o[p] += seg[ch][i] * w; } pos += n - xf; } }
  return out;
}
function onsetOf(ch, thr, from, to) { // index of the first |x| >= thr * max
  const [L, R] = ch; let mx = 0; for (let i = from; i < to; i++) mx = Math.max(mx, Math.abs(L[i]), Math.abs(R[i]));
  for (let i = from; i < to; i++) if (Math.max(Math.abs(L[i]), Math.abs(R[i])) >= thr * mx) return i; return from;
}
const placed = [];
const rmsT = (X, a, b) => { let s = 0, c = 0; for (let i = Math.round(a * SR); i < Math.round(b * SR); i++) { s += X[0][i] * X[0][i]; c++; } return db(Math.sqrt(s / c)); };
// c: {kind music|sfx|bed, file, src:[a,b] source seconds, at, to (hard end), g, k (speech multiplier) | gv (beds), fi, fo, rate, align:"onset", loop, hp, lp, ramps, note, label}
function place(B, c) {
  const kind = c.kind, defHp = kind === "music" ? 35 : kind === "bed" ? 60 : 0, hp = c.hp ?? defHp;
  const f = []; if (hp) f.push(`highpass=f=${hp}`); if (c.lp) f.push(`lowpass=f=${c.lp}`);
  const src = decode(c.file, f.join(","));
  const a = Math.round((c.src?.[0] ?? 0) * SR), b = Math.min(src[0].length, Math.round((c.src?.[1] ?? src[0].length / SR) * SR));
  let seg = resample([src[0].slice(a, b), src[1].slice(a, b)], c.rate ?? 1);
  const unit = kind === "music" ? { rms: -18, cap: -6 } : kind === "bed" ? { rms: -17, cap: -6 } : { peak: -1 };
  const pk = peakOf(seg, 0, seg[0].length) || 1e-6;
  const sc = unit.peak !== undefined ? lin(unit.peak) / pk : Math.min(lin(unit.rms) / (gatedRms(seg, 0, seg[0].length) || 1e-6), lin(unit.cap) / pk);
  let lead = c.align === "onset" ? onsetOf(seg, c.thr ?? 0.2, 0, Math.min(seg[0].length, Math.round(1.0 * SR))) : 0;
  const span = c.to !== undefined ? Math.round((c.to - c.at) * SR) + lead : Infinity;
  if (c.loop || kind === "bed") { if (!Number.isFinite(span)) throw new Error("loop needs to: " + c.label); seg = loopTo(seg, span); }
  else if (seg[0].length > span) seg = [seg[0].slice(0, span), seg[1].slice(0, span)];
  const start = Math.round(c.at * SR) - lead, n = seg[0].length;
  const fi = Math.round((c.fi ?? 0.01) * SR), fo = Math.round((c.fo ?? 0.05) * SR);
  const g0 = c.g, k = kind === "bed" ? (c.gv ?? c.g * 0.4) / c.g : (c.k ?? (kind === "music" ? 0.5 : 0.35));
  const key = kind === "bed" ? dBed : dKey;
  for (let i = 0; i < n; i++) {
    const p = start + i; if (p < 0 || p >= TOTAL) continue;
    const t = p / SR; let g = g0 * sc;
    if (k < 1) g *= 1 - key(t) * (1 - k);
    if (c.ramps) g *= interp(c.ramps, t);
    if (i < fi) g *= i / fi; if (i >= n - fo) g *= (n - i) / fo;
    g *= gate[p];
    B[0][p] += seg[0][i] * g; B[1][p] += seg[1][i] * g;
  }
  placed.push({ kind, label: c.label ?? c.file, file: c.file, src: c.src, from: start / SR + lead / SR, to: (start + n) / SR, g: c.g, k, note: c.note, rate: c.rate });
}

// ---------- cue plan
const SF = (id, t = 1) => `assets/sfx/ai/${id}/${id}-0${t}.wav`, MU = (id, t = 1) => `assets/music/ai/${id}/${id}-0${t}.ogg`;
const sh = (id) => TIMELINE.find((s) => s.id === id).at;
const nw = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const wordT = (lid, w) => { const x = LINE[lid].words.find((q) => nw(q[0]) === w); return x ? x[1] : NaN; };
const anchors = [];   // spec offset vs the spoken word, printed in CUES.md
const anchor = (what, lid, w, specT) => { const wt = wordT(lid, w); anchors.push({ what, lid, w, specT, wt }); return specT; };
const C = [];
const m = (label, id, take, o) => C.push({ kind: "music", file: MU(id, take), label: `${id}-0${take}`, ...o, note: label });
const s = (label, id, take, o) => C.push({ kind: "sfx", file: id.includes("/") ? id : SF(id, take), label: id.includes("/") ? id : `${id}-0${take}`, ...o, note: label });
const bd = (label, id, take, o) => C.push({ kind: "bed", file: SF(id, take), label: `${id}-0${take}`, ...o, note: label });

// SHOT 1 (0-2.5) sleepers, canvas
s("shot 1 canvas creak, low slow", "canvas-creak", 2, { at: 0.0, to: 2.5, g: 0.25, fi: 0.1, fo: 0.4 });
m("shot 1 jouhikko, one scrape on the tip's entry", "jouhikko", 1, { at: 0.40, src: [0, 3.0], to: 3.4, g: 0.35, k: 0.5, fi: 0.15, fo: 0.8 });
m("shot 1 kantele-cold, one note", "kantele-cold", 1, { at: 1.6, src: [0, 3.6], g: 0.6, k: 0.5, fo: 1.2 });
bd("shot 1 sleepers breathing, low", "bus-breath", 1, { at: 0.0, to: 2.55, g: 0.35, gv: 0.1, fi: 0.05, fo: 0.15 });
// SHOT 2 (2.5-3.9) tent rips; everything cut to silence at 3.70
s("shot 2 canvas creak, strained", "canvas-creak", 3, { at: 2.55, to: 3.70, g: 0.3 });
s("shot 2 canvas rip", "canvas-rip", 1, { at: 2.70, to: 3.70, g: 0.5 });
m("shot 2 hit (timpani + low strings; cl-hard take 1 because wl-hit takes swell instead of striking)", "cl-hard", 1, { at: 2.70, src: [0, 3.0], g: 0.75, k: 0.6, align: "onset", fo: 0.05 });
s("shot 2 birds burst from the reeds, wings only", "birds-burst", 1, { at: 3.00, to: 3.70, g: 0.4 });
// SHOT 3 (3.9-6.05) morning air
bd("shot 3 storm-wind, very low morning air", "storm-wind", 1, { at: 3.90, to: 6.05, g: 0.25, gv: 0.07, fi: 0.4, fo: 0.4 });
bd("shot 3 birds-peck, far, sparse", "birds-peck", 1, { at: 3.90, to: 6.05, g: 0.2, gv: 0.07, fi: 0.3, fo: 0.4 });
m("shot 3 wl-note, one low string", "wl-note", 1, { at: 4.10, src: [1.55, 6.5], to: 6.05, g: 0.6, k: 0.5, align: "onset", fo: 0.4 });
// SHOT 4 (6.05-9.45)
m("shot 4 hit on the first strike (cl-hard)", "cl-hard", 1, { at: 6.35, src: [0, 2.4], to: 7.70, g: 0.7, k: 0.6, align: "onset", fo: 0.05 });
s("shot 4 canvas thump, push into canvas", "canvas-thump", 1, { at: 6.35, g: 0.45, align: "onset" });
s("shot 4 canvas thump, second", "canvas-thump", 2, { at: 7.25, g: 0.45, align: "onset" });
bd("shot 4 held breath, room tone only (7.70-8.42)", "cl-room", 1, { at: 7.65, to: 8.50, g: 0.3, gv: 0.2, fi: 0.1, fo: 0.15 });
s("shot 4 canvas rip, short, low, on 'through'", "canvas-rip", 3, { at: 8.45, g: 0.3 });
// SHOT 5 (9.45-12.10) low strings rise to the cut
m("shot 5 st-dread-low rising to the cut (first 4 s of the file are silent: src from 4.0)", "st-dread-low", 1, { at: 9.45, src: [4.0, 6.65], to: 12.10, g: 0.65, k: 0.5, fi: 0.05, fo: 0.04 });
bd("shot 5 storm-wind under it", "storm-wind", 2, { at: 10.0, to: 12.10, g: 0.3, gv: 0.09, fi: 0.5, fo: 0.04 });
// SHOT 6 (12.10-15.65) courtroom: gavel, echo rings to the cut
s("shot 6 gavel, one knock in the pause before 'forty-four'; echo to the cut", "vl-gavel", 1, { at: 14.25, to: 15.65, g: 0.6, align: "onset", fo: 0.04 });
// SHOT 7 (15.65-18.55) bikes
s("shot 7 two-stroke bikes approach, puttering; cut at 18.55", "moto-2stroke", 1, { at: 15.90, src: [0, 2.65], to: 18.55, g: 0.28, fi: 0.5, fo: 0.03 });
m("shot 7 kantele-warm, the motif (runs out naturally ~28.5)", "kantele-warm", 1, { at: 16.0, src: [0, 12.5], g: 0.7, k: 0.5, fi: 0.3, fo: 2.5, ramps: [[16, 1], [26.5, 1], [28.5, 0.5]] });
// SHOT 8 (18.55-26.05) shore
s("shot 8a ticking cooling metal after the engines", "engine-tick", 1, { at: 18.55, src: [0, 4.5], to: 22.5, g: 0.3, fi: 0.05, fo: 1.2 });
bd("shot 8 water-lap on the shore", "water-lap", 2, { at: 18.55, to: 26.05, g: 0.45, gv: 0.1, fi: 0.4, fo: 0.5 });
bd("shot 8 birds-peck, far", "birds-peck", 1, { at: 18.55, to: 26.05, g: 0.2, gv: 0.06, fi: 0.4, fo: 0.5 });
// SHOT 9 (26.05-28.95)
bd("shot 9 soft gust in the pines, storm-wind low", "storm-wind", 1, { at: 26.05, to: 31.40, g: 0.22, gv: 0.06, fi: 0.8, fo: 0.8 });
s("shot 9 branch creak (door-creak, pitched down)", "assets/sfx/kenney/rpg/creak1.ogg", 1, { at: 27.45, g: 0.45, rate: 0.8, fo: 0.15 });
// SHOT 10 (28.95-31.4) teens in the tent; the lamp goes out
s("shot 10 teens laugh muffled, far (4 voices through canvas)", "teens-laugh-muffled", 2, { at: 29.4, src: [0, 2.2], to: 30.9, g: 0.3, fi: 0.1, fo: 0.2 });
s("shot 10 teens laugh muffled, second; stops with the lamp", "teens-laugh-muffled", 3, { at: 30.1, src: [0, 2.0], to: 31.0, g: 0.3, fi: 0.05, fo: 0.05 });
s("shot 10 lamp out, the laugh stops with it", "bs-snuff", 1, { at: 31.0, g: 0.5 });
s("shot 10 owl-hoot, far (spec line; SOUND-PICKS dropped it: Jonny to decide)", "owl-hoot", 3, { at: 31.15, g: 0.12, lp: 3500, fi: 0.1, fo: 0.4 });
// SHOT 11 (31.4-34.2)
bd("shot 11 bus-breath, low", "bus-breath", 2, { at: 31.40, to: 34.20, g: 0.3, gv: 0.08, fi: 0.4, fo: 0.4 });
s("shot 11 loon, one far call over the lake", "loon", 1, { at: 32.3, src: [0, 4.5], g: 0.25, lp: 5000, fi: 0.1, fo: 0.6 });
m("shot 11 kantele-warm, one soft closing note (take 2, note at 8.5 s)", "kantele-warm", 2, { at: 33.4, src: [8.4, 11.8], g: 0.55, k: 0.5, align: "onset", fo: 1.2 });
// SHOT 12 (34.2-36.2) mist, glint
bd("shot 12 storm-wind, very low, mist air", "storm-wind", 3, { at: 34.20, to: 36.20, g: 0.15, gv: 0.06, fi: 0.5, fo: 0.05 });
m("shot 12 kantele-cold, one note on the first glint; stops dead at 36.20", "kantele-cold", 1, { at: 34.80, src: [0, 3.6], to: 36.20, g: 0.6, k: 0.5, fo: 0.03 });
// SHOT 13 (36.2-38.65) boots in the grass
s("shot 13 step-grass, pitched down, wet, heavy", "step-grass", 1, { at: 36.30, g: 0.6, rate: 0.75, fo: 0.1 });
s("shot 13 step-grass, second", "step-grass", 2, { at: 37.45, g: 0.6, rate: 0.75, fo: 0.1 });
m("shot 14 heartbeat, one slow beat (cl-pulse)", "cl-pulse", 1, { at: 38.70, src: [3.3, 4.5], g: 0.4, k: 0.6, align: "onset", fo: 0.35 });
// SHOT 14 (38.65-40.8) the key
s("shot 14 key leaving the slot (dr-keyhole-click, dry, close)", "dr-keyhole-click", 1, { at: 39.85, g: 0.45 });
s("shot 14 key tag rattle, tap 1", "key-tag-rattle", 1, { at: 39.95, g: 0.4 });
s("shot 14 key tag rattle, tap 2", "key-tag-rattle", 2, { at: 40.14, g: 0.3 });
m("shot 14 heartbeat, second beat", "cl-pulse", 1, { at: 40.20, src: [6.95, 8.2], g: 0.4, k: 0.6, align: "onset", fo: 0.35 });
// SHOT 15 (40.8-42.4)
bd("shot 15 breathing only, low, close", "bus-breath", 1, { at: 40.80, src: [2, 8.7], to: 42.40, g: 0.35, gv: 0.12, fi: 0.1, fo: 0.2 });
s("shot 15 canvas brush, the shadow's sleeve, very soft", "canvas-brush", 1, { at: 40.85, src: [0, 1.5], g: 0.18, fi: 0.2, fo: 0.3 });
// SHOT 16 (42.4-44.45)
bd("shot 16 room silence (cl-room very low)", "cl-room", 1, { at: 42.40, to: 44.45, g: 0.2, gv: 0.12, fi: 0.15, fo: 0.04 });
m("shot 16 jouhikko, one thin scrape as the arm rises", "jouhikko", 2, { at: 43.40, src: [0, 2.6], to: 44.40, g: 0.35, k: 0.5, fi: 0.2, fo: 0.4 });
// SHOT 17 (44.45-46.05) the tent is torn open; cut to full silence at 46.05
m("shot 17 hit (timpani)", "cl-hard", 1, { at: 44.50, src: [0, 2.0], to: 46.05, g: 0.8, k: 0.45, align: "onset", fo: 0.03 });
s("shot 17 canvas rip, the full take", "canvas-rip", 1, { at: 44.55, to: 46.05, g: 0.4 });
s("shot 17 birds burst, both sides", "birds-burst", 2, { at: 44.85, to: 46.05, g: 0.45 });
// SHOT 18 (46.05-48.05): full silence (mute)
// SHOT 19 (48.05-51.09) dawn hush fades up from silence; shoes
bd("shot 19 dawn hush: reeds", "reeds-lap", 3, { at: 48.05, to: 51.09, g: 0.35, gv: 0.1, fi: 1.5, fo: 0.4 });
bd("shot 19 dawn hush: mist air", "storm-wind", 2, { at: 48.05, to: 51.09, g: 0.12, gv: 0.06, fi: 1.5, fo: 0.4 });
s("shot 19 drip at the drop (-20 dB)", "drip", 1, { at: 49.25, g: 0.1 });
m("shot 19 kantele-cold, one note on 'shoes'", "kantele-cold", 2, { at: anchor("shoes", "L16", "shoes", 50.03), src: [0, 3.0], g: 0.55, k: 0.5, fo: 1.0 });
// SHOT 20 (51.09-53.85) the carpenter
bd("shot 20-21 vl-m-morning, low birds", "vl-m-morning", 1, { at: 51.09, to: 57.71, g: 0.45, gv: 0.09, fi: 0.5, fo: 1.0 });
[51.08, 51.70, 52.32, 52.94].forEach((t, i) => s(`shot 20 step-grass, carpenter plant ${i + 1} (cadence estimated; last step +1.85)`, "step-grass", 1 + (i % 4) + 2, { at: t, g: 0.4 }));
// SHOT 21 (53.85-57.71) alive
m("shot 21 wl-relief, the one warm chord on 'alive'", "wl-relief", 1, { at: anchor("alive", "L18", "alive", 57.03), src: [0, 4.5], to: 60.0, g: 0.8, k: 0.5, fi: 0.15, fo: 1.6 });
// SHOT 22 (57.71-62.6) police, onlookers
s("shot 22 cl-police, car pulls up, door (-10 dB)", "cl-police", 1, { at: 57.71, src: [0, 3.5], to: 61.2, g: 0.316, fi: 0.05, fo: 0.8 });
bd("shot 22 vl-crowd-outdoor", "vl-crowd-outdoor", 1, { at: 57.71, to: 62.60, g: 0.4, gv: 0.09, fi: 0.2, fo: 0.3 });
[60.11, 60.61, 61.11, 61.61, 62.11].forEach((t, i) => s(`shot 22 step-grass layered on the close shoes (cadence estimated)`, "step-grass", 1 + (i % 6), { at: t, g: 0.3 }));
// SHOT 23 (62.6-65.79) hospital
bd("shot 23 clock-tick, low", "clock-tick", 1, { at: 62.60, to: 65.79, g: 0.4, gv: 0.1, fi: 0.1, fo: 0.1 });
// SHOT 24 (65.79-69.51) the man in black (the S voice is over all)
bd("shot 24-26 storm-wind, pines, low (from the cut +1.25; quieter under the S line)", "storm-wind", 1, { at: 67.04, to: 79.63, g: 0.3, gv: 0.07, fi: 0.5, fo: 0.4, ramps: [[67.04, 0.6], [69.51, 1.0]] });
m("shot 24 jouhikko scrape on the red points (+2.78)", "jouhikko", 1, { at: 68.57, src: [0, 3.0], to: 70.2, g: 0.35, k: 0.4, fi: 0.1, fo: 0.6 });
// SHOT 25 (69.51-75.74) the search
[70.35, 71.15, 71.85].forEach((t, i) => s("shot 25a soft stick tap (-18 dB; times estimated)", "step-grass", 1, { at: t, g: 0.126, rate: 1.0 + 0.1 * (i - 1) }));
s("shot 25a moss tear at the lift (+2.75)", "moss-tear", 1, { at: 72.26, g: 0.5 });
m("shot 25 cl-high thin harmonic from +3.1 into the silent tail of 25b", "cl-high", 1, { at: 72.61, src: [0.5, 4.5], to: 75.74, g: 0.8, k: 0.45, fi: 0.8, fo: 0.3, ramps: [[72.61, 0.5], [75.5, 1.0]] });
// SHOT 26 (75.74-79.63)
m("shot 26 wl-note on 'Nobody' (+2.45)", "wl-note", 1, { at: anchor("Nobody", "L23", "nobody", 78.19), src: [1.55, 6.5], g: 0.55, k: 0.5, align: "onset", fo: 1.2 });
// SHOT 27 (79.63-83.67) kiosk
bd("shot 27 night-insects, moths at the bulb", "night-insects", 1, { at: 79.63, to: 83.67, g: 0.35, gv: 0.08, fi: 0.3, fo: 0.04 });
[80.25, 80.8, 81.35, 81.9].forEach((t, i) => s("shot 27 step-grass on gravel, campers (-16 dB; times estimated)", "step-grass", 1, { at: t, g: 0.158, rate: 0.95 + 0.05 * (i % 3) }));
s("shot 27 kiosk shutter on the drop (+3.55)", "shutters", 1, { at: 83.18, g: 0.5 });
// SHOT 28 (83.67-86.39) water closes, then silence
s("shot 28 water-close, soft gulp then a lap", "water-close", 1, { at: 83.67, src: [0, 3.0], to: 86.39, g: 0.45, fi: 0.02, fo: 0.8 });
// SHOT 29 (86.39-93.98) lab
m("shot 29 cl-high thin harmonic, creeping", "cl-high", 1, { at: 86.39, src: [8, 16], to: 93.98, g: 0.8, k: 0.4, fi: 0.8, fo: 0.15, ramps: [[86.39, 0.45], [93.0, 1.0]] });
m("shot 29b wl-note on 'not one' (+2.54)", "wl-note", 1, { at: anchor("not one", "L27", "not", 92.24), src: [1.55, 5.5], g: 0.55, k: 0.5, align: "onset", fo: 1.0 });
s("shot 29b cap closes, dr-keyhole-click (-14 dB)", "dr-keyhole-click", 2, { at: 92.60, g: 0.2 });
// SHOT 30 (93.98-95.88) cuffs, silence
s("shot 30 handcuff click (+0.75), then silence", "gh-cuffs", 1, { at: 94.73, g: 0.6 });
// SHOT 31 (95.88-101.46) courtroom
s("shot 31 vl-gavel echo tail (struck just before the cut, -10 dB)", "vl-gavel", 2, { at: 95.78, g: 0.316, align: "onset", fo: 0.3 });
s("shot 31 wood-door-creak, short, at the door (+2.95)", "wood-door-creak", 1, { at: 98.83, src: [0, 1.6], g: 0.35, fi: 0.05, fo: 0.4 });
m("shot 31c cl-cello, low, sad (start at the door; assumed)", "cl-cello", 1, { at: 98.75, src: [0.8, 5.5], to: 101.9, g: 0.6, k: 0.5, fi: 0.6, fo: 1.0 });
// SHOT 32 (101.46-105.93) the shore, two boys
bd("shot 32 reeds-lap, water at the hummock", "reeds-lap", 3, { at: 101.46, to: 105.93, g: 0.4, gv: 0.1, fi: 0.1, fo: 0.4 });
m("shot 32 kantele-cold, one note on the glint", "kantele-cold", 2, { at: 101.46, src: [0, 3.0], g: 0.55, k: 0.5, fo: 1.0 });
m("shot 32-33 cl-strings, low ostinato enters on 'two boys' (+2.0)", "cl-strings", 1, { at: 103.46, to: 106.93, loop: true, g: 0.55, k: 0.45, fi: 0.8, fo: 0.04 });
// SHOT 33 (105.93-110.43) binoculars; strings drop on 'fall', branch snap, silence, jouhikko, strings back on 'walk'
s("shot 33 far muffled branch snap (-24 dB, dull) at +1.1", "branch-snap", 1, { at: 107.03, g: 0.063, lp: 2500, align: "onset" });
m("shot 33 jouhikko, soft, as he rises (+2.2)", "jouhikko", 2, { at: 108.13, src: [0, 3.5], to: 110.0, g: 0.3, k: 0.4, fi: 0.2, fo: 0.8 });
m("shot 33-34 cl-strings back in on 'walk' (+3.06); CUT DEAD at the end of 'away'", "cl-strings", 2, { at: anchor("walk", "L31", "walk", 108.99), to: 112.91, loop: true, g: 0.55, k: 0.45, fi: 0.1, fo: 0.01 });
const REST = bus();
for (const c of C) {
  place(REST, c);
  if (process.env.BD_AT) { const t0 = +process.env.BD_AT, p = placed[placed.length - 1]; if (p.from <= t0 + 0.5 && p.to >= t0) { const T = bus(); const save = placed.length; place(T, c); placed.length = save; console.log("  at", t0, p.label, "rms", rmsT(T, t0, t0 + 0.5).toFixed(1), "peak", db(peakOf(T, Math.round(t0 * SR), Math.round((t0 + 0.5) * SR))).toFixed(1)); } }
}
// the voice: only the digital-silent tail of L32 is cut (picture ends, black is silent)
{ const a = Math.round(112.93 * SR); for (let i = a; i < TOTAL; i++) { V[0][i] = 0; V[1][i] = 0; } }

// ---------- master: loudness to -14 LUFS, true-peak limiter (4x oversampled peak, +-2.5 ms look-ahead; zero stays exactly zero)
function writeWav(path, [L, R]) {
  const n = L.length, buf = Buffer.alloc(44 + n * 4); buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(L[i] * 32767))), 44 + 4 * i); buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(R[i] * 32767))), 46 + 4 * i); }
  writeFileSync(path, buf);
}
const mixed = bus(); for (let ch = 0; ch < 2; ch++) for (let i = 0; i < TOTAL; i++) mixed[ch][i] = V[ch][i] + REST[ch][i];
mkdirSync(dirname(mixPath), { recursive: true });
const TPLIM = lin(-1.4), KS = (() => { const k = [], T = 8; for (const fr of [0.25, 0.5, 0.75]) { const h = []; for (let j = -T + 1; j <= T; j++) { const x = j - fr, w = 0.5 + 0.5 * Math.cos(Math.PI * x / (T + 1)); h.push(Math.sin(Math.PI * x) / (Math.PI * x) * w); } k.push(h); } return k; })();
function limit(X) {
  const n = X[0].length, gr = new Float32Array(n).fill(1), T = 8;
  for (let ch = 0; ch < 2; ch++) { const x = X[ch];
    for (let i = T; i < n - T - 1; i++) { let p = Math.abs(x[i]); if (p < TPLIM * 0.6 && Math.abs(x[i + 1]) < TPLIM * 0.6) continue;
      for (const h of KS) { let v = 0; for (let j = 0; j < 2 * T; j++) v += x[i - T + 1 + j] * h[j]; p = Math.max(p, Math.abs(v)); }
      if (p > TPLIM) gr[i] = Math.min(gr[i], TPLIM / p); } }
  const W = 240, B = 2000, mm = new Float32Array(n).fill(1);   // 5 ms look-ahead, 40 ms release
  for (let i = 0; i < n; i++) if (gr[i] < 1) for (let j = Math.max(0, i - W); j <= Math.min(n - 1, i + B); j++) if (gr[i] < mm[j]) mm[j] = gr[i];
  const cs = new Float64Array(n + 1); for (let i = 0; i < n; i++) cs[i + 1] = cs[i] + mm[i];
  const out = [new Float32Array(n), new Float32Array(n)];
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - W), b = Math.min(n, i + W + 1), g = (cs[b] - cs[a]) / (b - a); out[0][i] = X[0][i] * g; out[1][i] = X[1][i] * g; }
  return out;
}
function measure(f) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }), t = r.stderr.slice(r.stderr.lastIndexOf("Summary:"));
  const num = (re) => { const mt = t.match(re); return mt ? parseFloat(mt[1]) : NaN; };
  return { I: num(/I:\s+(-?[\d.]+) LUFS/), LRA: num(/LRA:\s+(-?[\d.]+) LU/), TP: num(/Peak:\s+(-?[\d.]+) dBFS/) };
}
let gdb = 0, st;
for (let it = 0; it < 6; it++) {
  const gl = lin(gdb), Y = limit([mixed[0].map((v) => v * gl), mixed[1].map((v) => v * gl)]);
  writeWav(mixPath, Y); st = measure(mixPath);
  if (Math.abs(st.I - TARGET_I) < 0.15 && it > 0) break; gdb += (TARGET_I - st.I);
}
const G = lin(gdb);

// ---------- checks: voice overlap (frames with speech energy), mutes at digital zero, voice vs rest per line, risky windows
const wav = decode(mixPath);
const frame = Math.round(0.02 * SR), overlaps = [];
for (let i = 0; i < vlines.length; i++) for (let j = i + 1; j < vlines.length; j++) { let c = 0; for (const f of vlines[i].own) for (let q = -frame; q <= frame; q += frame) if (vlines[j].own.has(f + q)) { c++; break; } if (c) overlaps.push(`${vlines[i].id}/${vlines[j].id}:${c}`); }
const zeroOk = MUTES.map(([a, b]) => { let mx = 0; for (let i = Math.round(a * SR); i < Math.min(TOTAL, Math.round(b * SR)); i++) mx = Math.max(mx, Math.abs(wav[0][i]), Math.abs(wav[1][i])); return [a, b, mx]; });
let peak = 0; for (let i = 0; i < TOTAL; i++) peak = Math.max(peak, Math.abs(wav[0][i]), Math.abs(wav[1][i]));
const rmsW = (X, a, b) => { let s = 0, c = 0; for (let i = Math.round(a * SR); i < Math.min(TOTAL, Math.round(b * SR)); i += 2) { s += X[0][i] * X[0][i]; c++; } return db(Math.sqrt(s / Math.max(1, c))) ; };
const margins = [];   // voice vs everything else over the frames where the voice really speaks (20 ms frames within 15 dB of the line's level), worst 25-frame group
const frRms = (X, a, b) => { let s = 0, c = 0; for (let i = a; i < b; i++) { s += X[0][i] * X[0][i]; c++; } return s / Math.max(1, c); };
for (const ln of vlines) {
  const a0 = Math.round(ln.at * SR), a1 = Math.min(TOTAL, Math.round(ln.end * SR)), fr = Math.round(0.02 * SR), lv = frRms(V, a0, a1), F = [];
  for (let i = a0; i + fr <= a1; i += fr) { const pv = frRms(V, i, i + fr); if (pv > lv * 0.03) F.push([i / SR, pv, frRms(REST, i, i + fr)]); }
  let worst = 99, wt = ln.at;
  for (let k = 0; k + 25 <= F.length; k += 5) { let sv = 0, sr = 0; for (let j = k; j < k + 25; j++) { sv += F[j][1]; sr += F[j][2]; } const d = 10 * Math.log10(sv / Math.max(sr, 1e-14)); if (d < worst) { worst = d; wt = F[k][0]; } }
  margins.push({ id: ln.id, worst, wt });
}
const loud = [];   // loudest non-voice moments that fall in a voice gap, 1 s apart
for (let t = 0; t < DUR - 0.2; t += 0.1) { const pr = (() => { let p = 0; for (let i = Math.round(t * SR); i < Math.round((t + 0.1) * SR); i++) p = Math.max(p, Math.abs(REST[0][i])); return db(p * G); })(); if (rmsW(V, t, t + 0.1) < -50) loud.push([t, pr]); }
loud.sort((a, b) => b[1] - a[1]);

// ---------- cue table
const f2 = (x) => x.toFixed(2);
const endCut = (t0, t1) => { const mu = MUTES.find(([a, b]) => a > t0 && a < t1); return mu ? mu[0] : t1; };   // a cue that runs into a hard cut ends there
const rows = placed.map((p) => ({ t: p.from, ...p, to: endCut(p.from, p.to) })).sort((a, b) => a.t - b.t || a.label.localeCompare(b.label));
let md = `# Lake Bodom: sound cue table (generated by storyboards/series/crime/bodom/bd-mix.mjs)\n\n`;
md += `Mix: ${mixPath}, ${(TOTAL / SR).toFixed(2)} s at 48 kHz stereo, ${st.I.toFixed(1)} LUFS integrated, LRA ${st.LRA.toFixed(1)} LU, true peak ${st.TP.toFixed(1)} dBTP, sample peak ${f2(db(peak))} dBFS. Master gain ${gdb.toFixed(1)} dB (before this: music unit 1.0 = -18 dBFS rms, beds unit 1.0 = -17 dBFS rms, sfx 1.0 = file peak -1 dBFS).\n\n`;
md += `Digital-zero mutes (all tracks but the voice): ${zeroOk.map(([a, b, mx]) => `${a.toFixed(2)}-${Math.min(b, DUR).toFixed(2)} (max sample ${mx})`).join("; ")}. Voice L32 ends at "away" 112.91; the picture cuts there and the black is silent to ${DUR}.\n\n`;
md += `Level column: g = level when no voice speaks / under speech (music: g x k keyed from the voice; beds: g / gv; sfx: g flat). All pre-master.\n\n`;
md += `| time (s) | cue | file (src s) | level gap / speech | why |\n|---|---|---|---|---|\n`;
for (const r of rows) md += `| ${f2(r.t)}-${f2(r.to)} | ${r.kind} | ${r.file.replace(/^assets\//, "")}${r.src ? ` [${r.src[0]}-${r.src[1]}]` : ""}${r.rate && r.rate !== 1 ? ` rate ${r.rate}` : ""} | ${f2(r.g)} / ${f2(r.kind === "sfx" && r.k === 1 ? r.g : r.g * r.k)} | ${r.note} |\n`;
md += `\nVoices: L01-L32 at the board times (bodom.mjs LINE), gain 1.0, wavs as in vo/ (L05 = the cut take). No two voice lines overlap in speech energy: ${overlaps.length ? "OVERLAPS " + overlaps.join(", ") : "yes (checked per 20 ms frame)"}.\n\n`;
md += `## Spec time vs spoken word (board s)\n\n| cue | spec time | word start |\n|---|---|---|\n` + anchors.map((a) => `| ${a.what} | ${f2(a.specT)} | ${f2(a.wt)} (${a.lid} "${a.w}") |`).join("\n") + "\n\n";
md += `## Voice vs the rest (worst 0.5 s of each line, dB, after the master)\n\n| line | worst margin | at |\n|---|---|---|\n` + margins.map((x) => `| ${x.id} | ${x.worst.toFixed(1)} | ${f2(x.wt)} |`).join("\n") + "\n";
mkdirSync(dirname(cuesMd), { recursive: true }); writeFileSync(cuesMd, md);
console.log(`mix ${mixPath}: ${(TOTAL / SR).toFixed(3)} s, I ${st.I.toFixed(2)} LUFS, LRA ${st.LRA.toFixed(1)}, TP ${st.TP.toFixed(2)} dBTP, sample peak ${db(peak).toFixed(2)} dBFS, master gain ${gdb.toFixed(2)} dB`);
console.log("voice overlaps:", overlaps.join(" ") || "none", "| mutes max sample:", zeroOk.map(([a, b, mx]) => `${a}-${Math.min(b, DUR)}: ${mx}`).join(" "));
console.log("anchors:", anchors.map((a) => `${a.what} spec ${f2(a.specT)} word ${f2(a.wt)}`).join("; "));
console.log("lowest voice margins:", margins.sort((a, b) => a.worst - b.worst).slice(0, 6).map((x) => `${x.id}@${f2(x.wt)} ${x.worst.toFixed(1)}`).join(", "));
console.log("loudest non-voice moments in voice gaps:", loud.slice(0, 12).map(([t, p]) => `${t.toFixed(1)} ${p.toFixed(1)}`).join(", "));
console.log("cues", placed.length);
if (process.env.BD_DEBUG) for (const x of margins.filter((q) => q.worst < 6).sort((a, b) => a.wt - b.wt)) console.log("LOW", x.id, f2(x.wt), x.worst.toFixed(1), placed.filter((p) => p.from <= x.wt + 0.5 && p.to >= x.wt).map((p) => `${p.label}(g${p.g} k${p.k.toFixed(2)})`).join(" "));
