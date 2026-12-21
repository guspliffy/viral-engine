// Rawhead and Bloody Bones: the sound mix (1x board time, 95.75 s). Voices 1.0 (L16 processed), orchestral low-string score
// that rises from shot 15 to the grab and scream, fiddle lullaby (Granny 36.25, thin 80.36), hummed lullaby 92.15-93.80, SFX from
// the cue tables, room tone + fire bed under everything (no digital silence anywhere).
//   node storyboards/series/legend/rawhead/rawhead-mix.mjs [out/legend-rawhead/mix.wav]
// Writes the mix and out/legend-rawhead/mix-cues.txt (time, id, gain). Deterministic: no random, no clock; everything is mixed in
// float here, ffmpeg only decodes/filters and does the final loudnorm (I -14 LUFS, TP -1.5).
// Times come from timing.json (the same numbers board.mjs exports as LINE / DUR; read directly so no slice is imported).
// Score level: unit g 1.0 = UNIT_DB rms, gap factor 0.7, under speech 0.45 (keyed from the voice stems), per-layer curves multiply.
// Hum at 92.15..93.80: no hum in the library, so a soft low-passed, tremolo'd, pitched-down fiddle note (cg-fiddle-note) sings D F E D.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, unlinkSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname } from "node:path";

const OUT = "out/legend-rawhead", mixPath = process.argv[2] || `${OUT}/mix.wav`, cuesPath = `${OUT}/mix-cues.txt`;
const SR = 44100, TIM = JSON.parse(readFileSync("storyboards/series/legend/rawhead/timing.json", "utf8"));
const DUR = TIM.end, TOTAL = Math.round(DUR * SR), UNIT_DB = -20, GAP = 0.7, SPEECH = 0.45;
const db = (x) => 20 * Math.log10(Math.max(x, 1e-9)), lin = (d) => 10 ** (d / 20);

// ---------- decode / library
function decode(file, af = "") {
  if (!existsSync(file)) throw new Error("missing file " + file);
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", file, ...(af ? ["-af", af] : []), "-f", "f32le", "-ac", "2", "-ar", String(SR), "-"], { maxBuffer: 1 << 30 });
  if (r.status) throw new Error("ffmpeg " + file + ": " + r.stderr);
  const b = Buffer.from(r.stdout), f = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), n = f.length >> 1;
  const L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = f[2 * i]; R[i] = f[2 * i + 1]; }
  return [L, R];
}
const res = (kind, id, n = 1) => { const d = `assets/${kind}/ai/${id}`, fs = readdirSync(d).filter((f) => /\.(wav|ogg)$/.test(f)).sort(); return `${d}/${fs[Math.min(n, fs.length) - 1]}`; };
const bus = () => [new Float32Array(TOTAL), new Float32Array(TOTAL)];
const peakOf = (s) => { let p = 1e-9; for (const c of s) for (let i = 0; i < c.length; i++) p = Math.max(p, Math.abs(c[i])); return p; };
function gatedRms(s) { // mean power of 50 ms frames within 30 dB of the loudest
  const h = Math.round(0.05 * SR), p = []; let mx = 0;
  for (let i = 0; i + h <= s[0].length; i += h) { let a = 0; for (const c of s) for (let j = i; j < i + h; j++) a += c[j] * c[j]; a /= h * 2; p.push(a); mx = Math.max(mx, a); }
  const u = p.filter((v) => v > mx * 1e-3); return Math.sqrt(u.reduce((a, v) => a + v, 0) / Math.max(1, u.length)) || 1e-6;
}
const interp = (pts, t) => { if (!pts) return 1; if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, x] = pts[i - 1], [b, y] = pts[i]; return x + (y - x) * (t - a) / (b - a); } return pts[pts.length - 1][1]; };
function loopTo(seg, span, xf = Math.round(1.2 * SR)) { // loop with an equal-power crossfade
  if (seg[0].length >= span) return [seg[0].slice(0, span), seg[1].slice(0, span)];
  xf = Math.min(xf, seg[0].length >> 2);
  const n = seg[0].length, out = [new Float32Array(span), new Float32Array(span)], step = n - xf;
  for (let c = 0; c < 2; c++) for (let pos = 0; pos < span; pos += step) for (let i = 0; i < n && pos + i < span; i++) {
    let w = 1; if (pos > 0 && i < xf) w = Math.sin(i / xf * Math.PI / 2); else if (pos + n < span && i >= n - xf) w = Math.cos((i - (n - xf)) / xf * Math.PI / 2);
    out[c][pos + i] += seg[c][i] * w;
  }
  return out;
}

// ---------- voices (L16 = Rawhead in Tom's voice: slower x1.25, -3 semitones, low-passed, short wet echo)
const V = bus(), voices = [];
const PITCH = 2 ** (-3 / 12);
for (const [id, at] of TIM.lines) {
  const f = `${OUT}/vo/${id}.wav`; if (!existsSync(f)) throw new Error("missing voice " + f);
  const af = id === "L16" ? `asetrate=${SR}*${PITCH.toFixed(6)},aresample=${SR},atempo=${(0.8 / PITCH).toFixed(6)},lowpass=f=2200,aecho=0.85:0.6:70|140:0.3|0.18` : "";
  const [L, R] = decode(f, af), o = Math.round(at * SR); voices.push({ id, at, end: at + L.length / SR });
  for (let i = 0; i < L.length && o + i < TOTAL; i++) { V[0][o + i] += L[i]; V[1][o + i] += R[i]; }
}
// speech key 0..1 (10 ms frames above -50 dB, hold 120 ms, look-ahead 120 ms, release 350 ms)
const H = 0.005, NK = Math.ceil(DUR / H) + 2, spk = new Float32Array(NK);
{ const w = Math.round(0.01 * SR), raw = new Float32Array(NK);
  for (let j = 0; j < NK; j++) { const a = Math.round(j * H * SR); let s = 0, c = 0; for (let i = a; i < Math.min(TOTAL, a + w); i++) { s += V[0][i] ** 2; c++; } raw[j] = c && db(Math.sqrt(s / c)) > -50 ? 1 : 0; }
  const hold = Math.round(0.12 / H), A = Math.round(0.12 / H), s1 = new Float32Array(NK);
  for (let j = 0; j < NK; j++) for (let k = 0; k <= hold && k <= j; k++) if (raw[j - k]) { s1[j] = 1; break; }
  for (let j = 0; j < NK; j++) { let m = s1[j]; for (let k = 1; k <= A && j + k < NK; k++) m = Math.max(m, s1[j + k] * (1 - k / (A + 1))); spk[j] = m; }
  for (let j = 1; j < NK; j++) spk[j] = Math.max(spk[j], spk[j - 1] - H / 0.35); }
const speech = (t) => { const x = Math.max(0, t) / H, j = Math.min(NK - 2, Math.floor(x)), f = x - j; return spk[j] * (1 - f) + spk[j + 1] * f; };

// ---------- music gate: holes where the spec says the score is out (each hole carries room tone + breath from the SFX/beds)
const HOLES = [[22.15, 23.9], [53.49, 54.29], [60.75, 61.66], [78.86, 80.36]]; // [start, back]; fade out 40 ms, fade in 150 ms
const musicGate = (t) => { let g = 1; for (const [a, b] of HOLES) { if (t >= a - 0.04 && t < a) g = Math.min(g, (a - t) / 0.04); else if (t >= a && t < b) g = 0; else if (t >= b && t < b + 0.15) g = Math.min(g, (t - b) / 0.15); } return g; };

// ---------- cues
const cues = [];
const M = bus(), S = bus(), BD = bus();
// kind: music (score unit, keyed 0.7 gap / 0.45 speech, gated by HOLES) | sfx (peak -1 dBFS x g, keyed by c.k) | bed (rms c.rms dBFS x curve, keyed by c.k)
function place(c, kind) {
  const af = [c.pitch ? `asetrate=${SR}*${c.pitch},aresample=${SR}` : "", c.hp ? `highpass=f=${c.hp}` : "", c.lp ? `lowpass=f=${c.lp}` : "", c.trem ? `tremolo=f=${c.trem}:d=0.3` : ""].filter(Boolean).join(",");
  let src = decode(c.file, af); const a = Math.round((c.src?.[0] ?? 0) * SR), b = Math.min(src[0].length, Math.round((c.src?.[1] ?? src[0].length / SR) * SR));
  src = [src[0].slice(a, b), src[1].slice(a, b)];
  const to = c.to ?? c.at + src[0].length / SR; let at = c.at;
  if (kind !== "sfx" || c.loop) { const span = Math.round((to - at) * SR); src = loopTo(src, span); }
  const n = src[0].length;
  let lev = null; // c.level: slow leveler, flattens the source's own swells/dips (1.5 s window) toward its gated rms, so the bed never thins out
  if (c.level) { const cs = new Float64Array(n + 1); for (let i = 0; i < n; i++) cs[i + 1] = cs[i] + src[0][i] ** 2; const tg = gatedRms(src), w = Math.round(0.75 * SR), hop = Math.round(0.1 * SR); lev = [];
    for (let i = 0; i < n + hop; i += hop) { const a = Math.max(0, i - w), b = Math.min(n, i + w); lev.push(Math.min(c.level, Math.max(0.5, tg / Math.sqrt((cs[b] - cs[a]) / Math.max(1, b - a) + 1e-12)))); } lev.hop = hop; }
  let lead = 0; if (c.align === "peak") { let m = 0; for (let i = 0; i < n; i++) { const v = Math.abs(src[0][i]); if (v > m) { m = v; lead = i; } } }
  const sc = kind === "sfx" ? lin(-1) / peakOf(src) : kind === "music" ? Math.min(lin(UNIT_DB) / gatedRms(src), lin(-6) / peakOf(src)) : Math.min(lin(c.rms) / gatedRms(src), lin(-6) / peakOf(src));
  const start = Math.round(at * SR) - lead, fi = Math.round((c.fi ?? 0.02) * SR), fo = Math.round((c.fo ?? 0.06) * SR);
  const dk = c.k ?? (kind === "music" ? SPEECH / GAP : kind === "bed" ? 0.8 : 0.75); // factor under full speech
  for (let i = 0; i < n; i++) {
    const p = start + i; if (p < 0 || p >= TOTAL) continue; const t = p / SR;
    let g = c.g * sc * (1 - speech(t) * (1 - dk)); if (c.pts) g *= interp(c.pts, t);
    if (lev) { const x = i / lev.hop, j = Math.min(lev.length - 2, Math.floor(x)); g *= lev[j] + (lev[j + 1] - lev[j]) * (x - j); }
    if (kind === "music") g *= GAP * musicGate(t);
    if (i < fi) g *= i / fi; if (i >= n - fo) g *= (n - i) / fo;
    const B = kind === "music" ? M : kind === "sfx" ? S : BD; B[0][p] += src[0][i] * g; B[1][p] += src[1][i] * g;
  }
  cues.push({ t: start / SR + lead / SR, to: (start + n) / SR, kind, id: c.id, g: c.g, note: c.note });
}
const mus = (id, o) => place({ file: res("music", id, o.take), id: `${id}${o.take ? "-" + o.take : ""}`, ...o }, "music");
const sfx = (id, at, g, o = {}) => place({ file: res("sfx", id, o.take), id: `${id}${o.take ? "-" + o.take : ""}`, at, g, ...o }, "sfx");
const bed = (id, o) => place({ file: res("sfx", id, o.take), id, ...o }, "bed");
const R2 = (...a) => a; // readability for curves

// ---------- SCORE (music, g 1.0 = -20 dBFS rms before the 0.7 gap factor)
// 1. low strings drone, the one note: whole film. Rises 47.95 -> grab 61.66 -> scream 62.26; one note 71.46-78.86; thin under the fiddle after.
mus("hs-low-strings", { take: 1, at: 0, to: DUR, g: 1.0, fi: 0.5, fo: 0.8, k: 0.35, lp: 4000, level: 6, src: [0.6, 20.3], pts: R2([0, 0.85], [15, 0.95], [22.15, 1], [35.8, 1], [36.25, 0.45], [39.61, 0.45], [41, 1.0], [47.95, 1.1], [54.29, 1.3], [58.28, 1.5], [61.66, 1.7], [62.26, 1.9], [64, 1.3], [65.7, 1.4], [67.3, 0.9], [71.46, 1.0], [78.2, 1.0], [80.36, 0.7], [92, 0.7], [DUR, 0.45]) });
// 2. close cello + double bass (orchestral movement), 2.5 -> 71.46
mus("cg-m01-low", { take: 1, at: 2.5, to: 71.46, g: 1.0, fi: 1.5, fo: 0.15, k: 0.22, level: 6, src: [0.5, 7.0], pts: R2([2.5, 0.35], [15, 0.55], [30, 0.6], [35.8, 0.6], [36.25, 0.1], [39.61, 0.1], [41, 0.6], [47.95, 0.7], [58.28, 1.1], [61.66, 1.3], [62.26, 1.5], [65.7, 1.0], [67.0, 0.3], [70.86, 0.3], [71.3, 0.9]) });
// 3. string section: the build 47.95 -> grab, again 62.26 -> 67.3
mus("dr-strings", { take: 1, at: 47.95, to: 67.3, g: 1.0, fi: 3.0, fo: 0.2, k: 0.2, src: [1, 24.5], pts: R2([47.95, 0.0], [54.29, 0.4], [58.28, 1.0], [61.66, 1.3], [62.26, 1.1], [65.7, 0.9], [66.9, 0.9], [67.3, 0.2]) });
// 4. col legno pulse / frame drum: the pulse rises with the stairs creaks and into the run
mus("st-build-pulse", { take: 1, at: 47.95, to: 71.46, g: 1.0, fi: 2.0, fo: 0.1, k: 0.22, pts: R2([47.95, 0.0], [54.29, 0.3], [58.28, 0.8], [60.75, 1.1], [62.26, 1.0], [66.0, 0.9], [67.0, 0.1], [71.3, 0.9]) });
// 5. the swell at 65.7 (wet breathing + low string swell), cut under L21 (no music under 67.35)
mus("cl-swell", { take: 1, at: 65.7, to: 67.3, g: 1.2, src: [2, 6], fi: 0.6, fo: 0.3 });
// 6. orchestral stinger on the scream 62.26 (rings under L19 / L20)
mus("ax-hit", { take: 1, at: 62.26, to: 66.5, g: 0.55, src: [0, 4.2], fi: 0.01, fo: 1.5, align: "peak", k: 0.2 });
// 7. one fiddle note 13.29 (shot 4)
mus("cg-fiddle-note", { take: 1, at: 13.29, to: 15.2, g: 0.8, src: [0.25, 2.2], lp: 3500, fi: 0.05, fo: 0.8 });
// 8. Granny's lullaby on the fiddle 36.25, cut at 39.61 ("stopped")
mus("cg-m02-fiddle", { take: 1, at: 36.25, to: 39.61, g: 0.7, src: [0.2, 3.56], fi: 0.08, fo: 0.05, k: 0.6 });
// 9. thin fiddle lullaby from 80.36 to 91.9 (two takes, lower-passed, thin)
mus("cg-m02-fiddle", { take: 2, at: 80.36, to: 91.6, g: 0.6, src: [0.2, 11.2], lp: 3000, fi: 0.8, fo: 0.9, k: 0.5, pts: R2([80.36, 1.0], [87.7, 0.8], [90, 0.6]) });
// 10. hummed lullaby 92.15 / 92.70 / 93.25 / 93.80: soft low fiddle notes D F E D
[[92.15, -24], [92.70, -21], [93.25, -22], [93.80, -24]].forEach(([t, semi], i) => {
  mus("cg-fiddle-note", { take: 2, at: t, to: t + (i === 3 ? 1.9 : 0.62), g: 1.3, src: [0.25 / 2 ** (semi / 12), 0.25 / 2 ** (semi / 12) + (i === 3 ? 1.9 : 0.62)], pitch: (2 ** (semi / 12)).toFixed(5), lp: 1100, trem: 5.5, fi: 0.07, fo: i === 3 ? 1.0 : 0.2, k: 1.0 });
});

// ---------- BEDS: room tone everywhere, fire after the smash, birds in the morning
bed("bs-room", { take: 1, at: 0, to: DUR, rms: -33, g: 1, fi: 0.5, fo: 0.4, k: 0.9 });
bed("bs-fire", { take: 1, at: 15.32, to: 78.86, rms: -33, g: 1, fi: 0.3, fo: 0.4, k: 0.85, pts: R2([15.32, 1], [58, 1], [61.66, 0.6], [62.26, 1.1], [71, 1], [78.4, 0.7]) });
bed("bs-fire", { take: 2, at: 80.36, to: DUR, rms: -35, g: 1, fi: 1.0, fo: 0.4, k: 0.85, pts: R2([80.36, 0.3], [90, 0.3], [91.5, 1], [DUR, 1]) });
bed("vl-m-morning", { take: 1, at: 80.36, to: 90.8, rms: -34, g: 1, lp: 4500, fi: 0.4, fo: 1.6, k: 0.6, pts: R2([80.36, 1], [87.7, 0.8], [90, 0.4]) });
bed("bus-heart", { take: 1, at: 47.95, to: 60.75, rms: -29, g: 1, lp: 400, fi: 3, fo: 0.1, k: 0.5, pts: R2([47.95, 0.0], [54.29, 0.5], [58.28, 1.1], [60.6, 1.4]) });

// ---------- SFX (g 1.0 = peak -1 dBFS)
const breath = (t, g, take = 1, id = "low-breath", o = {}) => sfx(id, t, g, { take, fo: 0.3, fi: 0.1, ...o });
breath(0.0, 0.40, 1); breath(2.6, 0.35, 2); breath(4.1, 0.32, 1, "dr-breath", { lp: 2500 });        // wet breathing out 1.2? out 2.6, in 4.1 (shot 1-2)
sfx("cage-rattle", 4.55, 0.22, { take: 1, src: [0.15, 0.6], lp: 3500, note: "bones settle" });
[5.70, 5.83, 5.97].forEach((t, i) => sfx("knock", t, 0.28, { take: 1 + i, src: [0, 0.2], hp: 1200, lp: 6000, note: "nail tap" }));
[6.94, 7.95, 8.94].forEach((t, i) => sfx("bs-nails-wood", t, 0.38, { take: 1 + i, src: [0, 0.95], fo: 0.2, note: "nail scrape" }));
sfx("bs-nails-wood", 9.30, 0.45, { take: 4, src: [0, 1.73], fo: 0.35, note: "nail drag 9.30-11.03" });
sfx("hs-cup-break", 15.32, 0.95, { take: 1, align: "peak", k: 1.0, note: "SMASH" });
breath(22.15, 0.55, 1);
sfx("water-leak-hiss", 26.92, 0.30, { take: 1, src: [0.8, 1.5], hp: 3500, fo: 0.2, note: "cat hiss (nearest: leak hiss)" });
sfx("wood-door-creak", 27.08, 0.30, { take: 1, src: [0.4, 0.75], fo: 0.1, note: "door creak 27.08-27.38" });
breath(40.30, 0.55, 2, "low-breath", { note: "louder" });
sfx("fingertip-catch", 48.85, 0.45, { take: 1, lp: 3500, note: "saucer tick" });
[50.45, 51.45, 52.45].forEach((t, i) => sfx("hs-knee-creak", t, 0.38, { take: 1 + i, src: [0, 0.9], fo: 0.2, note: "stair creak" }));
breath(52.46, 0.75, 2, "low-breath", { note: "louder" });
sfx("hs-knee-creak", 52.8, 0.35, { take: 4, src: [0, 1.2], fo: 0.2, note: "creak 52.8-54.0" });
breath(60.85, 0.34, 2, "low-breath", { note: "breath in the silence 60.75-61.66" });
breath(53.62, 0.22, 1, "bb-breath", { lp: 2500, note: "breath in the silence 53.49-54.29" });
sfx("golem-attic-thud", 61.66, 0.85, { take: 1, hp: 80, note: "the grab" });
sfx("golem-attic-thud", 62.06, 0.65, { take: 1, lp: 900, note: "knee" });
sfx("cage-rattle", 62.56, 0.55, { take: 2, src: [0, 1.1], fo: 0.3, note: "bones rattle" });
sfx("heavy-stair", 63.45, 0.5, { take: 1, note: "landing step" }); sfx("heavy-stair", 63.85, 0.5, { take: 2, note: "landing step" });
breath(65.7, 0.55, 1, "low-breath", { note: "wet breathing + swell" });
[68.92, 69.99, 71.05].forEach((t, i) => sfx("hs-knee-creak", t, 0.38, { take: 1 + i, src: [0, 0.9], fo: 0.2, note: "stair creak" }));
sfx("fingertip-catch", 70.12, 0.5, { take: 2, hp: 1500, note: "nail click" });
breath(71.8, 0.40, 2); breath(74.4, 0.38, 1); breath(76.2, 0.32, 2, "dr-breath", { lp: 2500 });
breath(77.45, 0.50, 1, "low-breath", { note: "breath out" });
sfx("bs-nails-wood", 77.5, 0.32, { take: 2, src: [0, 0.8], fo: 0.2, note: "nails scrape" });
sfx("cushion-poof", 77.75, 0.4, { take: 1, lp: 700, note: "bare step" }); sfx("cushion-poof", 78.2, 0.4, { take: 1, lp: 700, note: "bare step" });
breath(78.95, 0.28, 2, "bb-breath", { lp: 2500, note: "breath in the silence 78.86-80.36" });
sfx("wood-door-creak", 79.86, 0.45, { take: 1, src: [0.5, 1.8], fo: 0.2, note: "door creak" });
sfx("bs-snuff", 80.19, 0.40, { take: 1, note: "candle hiss" });
breath(86.9, 0.40, 2, "dr-breath", { lp: 2500, note: "one wet breath" });
breath(89.0, 0.28, 1); breath(91.0, 0.28, 2);
breath(94.2, 0.40, 1, "low-breath", { fo: 1.2, note: "end hold" });

// ---------- sum, write float, master with loudnorm
const mix = bus();
for (let c = 0; c < 2; c++) for (let i = 0; i < TOTAL; i++) mix[c][i] = V[c][i] + M[c][i] + S[c][i] + BD[c][i];
for (let c = 0; c < 2; c++) { const x = mix[c], f = Math.round(0.25 * SR); for (let i = 0; i < f; i++) x[TOTAL - 1 - i] *= i / f; } // 0.25 s fade at the very end
mkdirSync(dirname(mixPath), { recursive: true });
function writeF32(path, [L, R]) {
  const n = L.length, buf = Buffer.alloc(44 + n * 8); buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 8, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(3, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 8, 28); buf.writeUInt16LE(8, 32); buf.writeUInt16LE(32, 34); buf.write("data", 36); buf.writeUInt32LE(n * 8, 40);
  for (let i = 0; i < n; i++) { buf.writeFloatLE(L[i], 44 + 8 * i); buf.writeFloatLE(R[i], 48 + 8 * i); }
  writeFileSync(path, buf);
}
const pre = mixPath.replace(/\.wav$/, ".pre.wav"); writeF32(pre, mix);
const ff = (args) => spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...args], { encoding: "utf8", maxBuffer: 1 << 28 });
const ln = "I=-14:TP=-1.5:LRA=9", lim = "alimiter=limit=0.89:attack=3:release=60:level=disabled";
const p1 = ff(["-i", pre, "-af", `${lim},loudnorm=${ln}:print_format=json`, "-f", "null", "-"]).stderr, m = JSON.parse(p1.slice(p1.lastIndexOf("{"), p1.lastIndexOf("}") + 1));
const r2 = ff(["-y", "-i", pre, "-af", `${lim},loudnorm=${ln}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,alimiter=limit=0.82:level=disabled`, "-ar", String(SR), "-ac", "2", "-c:a", "pcm_s16le", "-t", String(DUR), pre + ".2.wav"]);
if (r2.status) throw new Error(r2.stderr);
const r3 = ff(["-y", "-i", pre + ".2.wav", "-af", `apad=whole_dur=${DUR}`, "-t", String(DUR), "-c:a", "pcm_s16le", mixPath]); // loudnorm drops ~0.05 s of delay: pad back to DUR
if (r3.status) throw new Error(r3.stderr); unlinkSync(pre); unlinkSync(pre + ".2.wav");

// ---------- levels check (pre-master): per second rms dB of voice / score / sfx / beds; per line voice vs score
if (process.env.MIX_DEBUG) {
  const rms = (B, a, b) => { let s = 0, c = 0; for (let i = Math.round(a * SR); i < Math.min(TOTAL, Math.round(b * SR)); i++) { s += B[0][i] ** 2; c++; } return db(Math.sqrt(s / Math.max(1, c))); };
  for (let t = 0; t < DUR; t += 1) console.log(String(t).padStart(3), "V", rms(V, t, t + 1).toFixed(0).padStart(4), "M", rms(M, t, t + 1).toFixed(0).padStart(4), "S", rms(S, t, t + 1).toFixed(0).padStart(4), "BD", rms(BD, t, t + 1).toFixed(0).padStart(4));
  for (const v of voices) console.log(v.id, "voice", rms(V, v.at, v.end).toFixed(1), "score under", rms(M, v.at, v.end).toFixed(1), "sfx", rms(S, v.at, v.end).toFixed(1), "bed", rms(BD, v.at, v.end).toFixed(1));
}
// ---------- cue list
cues.sort((a, b) => a.t - b.t || a.id.localeCompare(b.id));
const f2 = (x) => x.toFixed(2).padStart(6);
let txt = `Rawhead mix cue list (time s, kind, id, gain; score g 1.0 = ${UNIT_DB} dBFS rms x gap ${GAP} / speech ${SPEECH}; sfx g 1.0 = peak -1 dBFS; beds g 1.0 = their rms)\n` +
  voices.map((v) => `${f2(v.at)}-${f2(v.end)}  voice  ${v.id}  1.00${v.id === "L16" ? "  (x1.25, -3 st, lp 2200, echo)" : ""}`).join("\n") + "\n" +
  cues.map((c) => `${f2(c.t)}-${f2(c.to)}  ${c.kind.padEnd(5)}  ${c.id}  ${c.g.toFixed(2)}${c.note ? "  " + c.note : ""}`).join("\n") + "\n";
writeFileSync(cuesPath, txt);
console.log(`wrote ${mixPath} (${DUR} s), ${cues.length} cues + ${voices.length} voices, cue list ${cuesPath}`);
