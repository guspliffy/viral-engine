// The sound mix for The Tokoloshe: voices at the spec's AT starts + music + sfx + beds (library ids; NEW tl-* files when they exist, else the cue's `alt` library stand-in), cue list = tk-cues.json
// (SHOT-SPEC music plan + SFX; one line per cue with its source and why: SOUND.md). Pattern = ../banshee/bs-mix.mjs.
//   node storyboards/series/legend/tokoloshe/tk-mix.mjs [out/legend-tokoloshe/mix.wav]   (1x, 96.20 s; speed.mjs makes the posted 1.08x later)
// Standalone on purpose: the voice starts are copied from tk.mjs AT / SE (D5: L24 at 68.25), so the mix does not import the board.
// Cue fields extra to the changeling mix: alt {file, src, g, lp...} = stand-in used while `file` (a NEW tl-* sound) is missing; onlyAlt = cue exists only as a stand-in (skipped once `file` exists).
// Levels: music unit g 1.0 = -18 dBFS rms (peak cap -6 dB), 6 dB less under speech (k 0.5, keyed from the voice: attack 20 ms, hold 90 ms, release 180 ms);
// sfx g 1.0 = file peak at -1 dBFS; beds (fire, wind, birds): g = level in a gap, gv = level under a voice (spec value ~0.06), unit -17 dBFS rms.
// Cue fields: file, src [from, to] inside the file, at (timeline s; with align "onset" the file's first attack lands on `at`), from/to + loop (beds),
// g, k (factor under speech), fi / fo (fade s), lp / hp (Hz), ramps [[t, factor]...], dips [[t0, t1, factor]], note.
// Deterministic: no random, no clock; everything is mixed in float here (ffmpeg only decodes, filters, measures loudness). Master: -14 LUFS, true peak <= -1.4.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname } from "node:path";
const OUT = "out/legend-tokoloshe", mixPath = process.argv[2] || `${OUT}/mix.wav`;
const C = JSON.parse(readFileSync(new URL("./tk-cues.json", import.meta.url), "utf8"));
// tk.mjs: absolute starts AT (1x) and spoken end SE (s into the wav); DUR 96.20
const AT = { L01: 0.10, L02: 2.40, L03: 5.70, L04: 8.20, L05: 13.90, L06: 17.20, L07: 21.50, L08: 28.10, L09: 30.20, L10: 33.20, L11: 34.30, L12: 36.10, L13: 38.80, L14: 41.70, L15: 43.50, L16: 46.80, L17: 49.00, L18: 51.45, L19: 54.40, L20: 58.00, L21: 59.60, L22: 63.15, L23: 65.40, L24: 68.25, L25: 69.55, L26: 71.35, L27: 73.75, L28: 77.30, L29: 82.60, L30: 85.20, L31: 88.00, L32: 91.40, L33: 94.30 };
const SE = { L01: 1.76, L02: 3.18, L03: 2.21, L04: 5.36, L05: 3.20, L06: 3.60, L07: 3.56, L08: 1.15, L09: 1.20, L10: 0.31, L11: 1.48, L12: 1.62, L13: 1.50, L14: 1.41, L15: 2.68, L16: 1.10, L17: 1.81, L18: 2.61, L19: 3.39, L20: 1.25, L21: 1.56, L22: 1.93, L23: 1.06, L24: 0.80, L25: 1.34, L26: 1.41, L27: 3.23, L28: 2.97, L29: 2.07, L30: 2.38, L31: 2.73, L32: 1.84, L33: 0.63 };
const DUR = 96.20, SR = 44100, TOTAL = Math.round(DUR * SR), TARGET_I = -14;
const db = (x) => 20 * Math.log10(Math.max(x, 1e-9)), lin = (d) => 10 ** (d / 20);
const lines = Object.keys(AT).map((id) => ({ id, at: AT[id], end: AT[id] + SE[id] }));
const missing = [];

// ---------- decode (optionally through an ffmpeg filter chain)
function decode(file, af = "") {
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", file, ...(af ? ["-af", af] : []), "-f", "f32le", "-ac", "2", "-ar", String(SR), "-"], { maxBuffer: 1 << 30 });
  if (r.status) throw new Error("ffmpeg decode " + file + ": " + r.stderr);
  const b = Buffer.from(r.stdout), f = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), n = f.length >> 1, L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = f[2 * i]; R[i] = f[2 * i + 1]; }
  return [L, R];
}
const bus = () => [new Float32Array(TOTAL), new Float32Array(TOTAL)];
const peakOf = (ch, a, b) => { let p = 0; for (const x of ch) for (let i = a; i < b; i++) p = Math.max(p, Math.abs(x[i])); return p; };
function gatedRms(ch, a, b) { // mean power of the 50 ms frames within 30 dB of the loudest frame
  const h = Math.round(0.05 * SR), p = []; let mx = 0;
  for (let i = a; i + h <= b; i += h) { let s = 0; for (const x of ch) for (let j = i; j < i + h; j++) s += x[j] * x[j]; p.push(s / (h * ch.length)); mx = Math.max(mx, p[p.length - 1]); }
  const use = p.filter((v) => v > mx * 1e-3); return Math.sqrt(use.reduce((s, v) => s + v, 0) / Math.max(1, use.length));
}

// ---------- voices
const V = bus();
for (const ln of lines) {
  const f = `${OUT}/voice/${ln.id}.wav`; if (!existsSync(f)) { missing.push(`voice ${ln.id} (${f})`); continue; }
  const [L, R] = decode(f), o = Math.round(ln.at * SR);
  for (let i = 0; i < L.length && o + i < TOTAL; i++) { V[0][o + i] += L[i] * (C.voiceGain ?? 1); V[1][o + i] += R[i] * (C.voiceGain ?? 1); }
}

// ---------- speech key (attack 20 ms look-ahead, hold 90 ms, release 180 ms; a slower one for the beds)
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

// ---------- cue helpers
const interp = (pts, t) => { if (!pts) return 1; if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, x] = pts[i - 1], [b, y] = pts[i]; return x + (y - x) * (t - a) / (b - a); } return pts[pts.length - 1][1]; };
const filterOf = (c, defHp) => [(c.hp ?? defHp) ? `highpass=f=${c.hp ?? defHp}` : "", c.lp ? `lowpass=f=${c.lp}` : ""].filter(Boolean).join(",");
function onsetOf(ch, thr, from, to) { const [L, R] = ch; let mx = 0; for (let i = from; i < to; i++) mx = Math.max(mx, Math.abs(L[i]), Math.abs(R[i])); for (let i = from; i < to; i++) if (Math.max(Math.abs(L[i]), Math.abs(R[i])) >= thr * mx) return i; return from; }
const placed = [];
function place(B, c, kind) {
  if (c.onlyAlt && c.file && existsSync(c.file)) return; // the real NEW sound is there: no stand-in
  if (c.alt && !(c.file && existsSync(c.file))) { const { alt, ...rest } = c; c = { ...rest, ...alt, stand_in: true }; }
  const file = c.file ?? null;
  if (!file || !existsSync(file)) { missing.push(`${kind} ${c.id} ${c.at ?? c.from}${c.to ? "-" + c.to : ""} (${file})`); return; }
  const defHp = kind === "music" ? 95 : kind === "bed" ? 80 : 0, src = decode(file, filterOf(c, defHp));
  const a = Math.round((c.src?.[0] ?? 0) * SR), b = Math.min(src[0].length, Math.round((c.src?.[1] ?? src[0].length / SR) * SR));
  let at = c.at ?? c.from, seg = [src[0].slice(a, b), src[1].slice(a, b)];
  if (kind === "bed" || c.loop) { // loop with a 0.5 s equal-power crossfade up to the span
    const span = Math.round((c.to - at) * SR);
    if (seg[0].length < span) {
      const xf = Math.min(Math.round(0.5 * SR), seg[0].length >> 2), n = seg[0].length, out = [new Float32Array(span), new Float32Array(span)];
      for (let ch = 0; ch < 2; ch++) { const o = out[ch]; let pos = 0; while (pos < span) { for (let i = 0; i < n; i++) { const p = pos + i; if (p >= span) break; let w = 1; if (pos > 0 && i < xf) w = Math.sin((i / xf) * Math.PI / 2); else if (i >= n - xf) w = Math.cos(((i - (n - xf)) / xf) * Math.PI / 2); o[p] += seg[ch][i] * w; } pos += n - xf; } }
      seg = out;
    } else seg = [seg[0].slice(0, span), seg[1].slice(0, span)];
  } else if (c.to) { const span = Math.round((c.to - at) * SR); if (seg[0].length > span) seg = [seg[0].slice(0, span), seg[1].slice(0, span)]; }
  const unit = kind === "music" ? { rms: -18, cap: -6 } : kind === "bed" ? { rms: -17, cap: -6 } : { peak: -1 };
  const pk = peakOf(seg, 0, seg[0].length) || 1e-6;
  const sc = unit.peak !== undefined ? lin(unit.peak) / pk : Math.min(lin(unit.rms) / (gatedRms(seg, 0, seg[0].length) || 1e-6), lin(unit.cap) / pk);
  const lead = c.align === "onset" ? onsetOf(seg, c.thr ?? 0.15, 0, Math.min(seg[0].length, Math.round(2.0 * SR))) : 0;
  const start = Math.round(at * SR) - lead, n = seg[0].length, fi = Math.round((c.fi ?? 0.01) * SR), fo = Math.round((c.fo ?? 0.05) * SR);
  const gain = kind === "bed" ? c.g : c.g, k = kind === "bed" ? (c.gv ?? c.g) / c.g : (c.k ?? (kind === "music" ? 0.5 : 0.6)), key = kind === "bed" ? dBed : dKey;
  for (let i = 0; i < n; i++) {
    const p = start + i; if (p < 0 || p >= TOTAL) continue;
    const t = p / SR; let g = gain * sc;
    if (k < 1) g *= 1 - key(t) * (1 - k);
    if (c.ramps) g *= interp(c.ramps, t);
    if (c.dips) for (const [d0, d1, m] of c.dips) if (t >= d0 - 0.1 && t <= d1 + 0.1) g *= interp([[d0 - 0.1, 1], [d0, m], [d1, m], [d1 + 0.1, 1]], t);
    if (i < fi) g *= i / fi; if (i >= n - fo) g *= (n - i) / fo;
    B[0][p] += seg[0][i] * g; B[1][p] += seg[1][i] * g;
  }
  placed.push({ kind, id: c.id + (c.stand_in ? " [stand-in]" : ""), file, from: start / SR + lead / SR, to: (start + n) / SR, g: c.g, k, note: c.note });
}
const M = bus(), S = bus(), BD = bus();
for (const c of C.music) place(M, c, "music");
for (const c of C.sfx) place(S, c, "sfx");
for (const c of C.beds) place(BD, c, "bed");
for (const B of [V, M, S, BD]) for (let ch = 0; ch < 2; ch++) B[ch].fill(0, TOTAL);

// ---------- master: loudness to -14 LUFS, limiter, true peak
function writeWav(path, [L, R], gain = 1) {
  const n = L.length, buf = Buffer.alloc(44 + n * 4); buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(L[i] * gain * 32767))), 44 + 4 * i); buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(R[i] * gain * 32767))), 46 + 4 * i); }
  writeFileSync(path, buf);
}
const rest = bus(); for (let ch = 0; ch < 2; ch++) for (let i = 0; i < TOTAL; i++) rest[ch][i] = M[ch][i] + S[ch][i] + BD[ch][i];
const mixed = bus(); for (let ch = 0; ch < 2; ch++) for (let i = 0; i < TOTAL; i++) mixed[ch][i] = V[ch][i] + rest[ch][i];
mkdirSync(dirname(mixPath), { recursive: true });
// true-peak look-ahead limiter in float (4x oversampled peak, +-2.5 ms look-ahead, 22 ms hold; zero stays exactly zero)
const TPLIM = lin(-1.65), KS = (() => { const k = [], T = 8; for (const fr of [0.25, 0.5, 0.75]) { const h = []; for (let j = -T + 1; j <= T; j++) { const x = j - fr, w = 0.5 + 0.5 * Math.cos(Math.PI * x / (T + 1)); h.push(Math.sin(Math.PI * x) / (Math.PI * x) * w); } k.push(h); } return k; })();
function limit(X) { // X: [L, R] already at final gain; returns limited copy
  const n = X[0].length, gr = new Float32Array(n).fill(1), T = 8;
  for (let ch = 0; ch < 2; ch++) { const x = X[ch];
    for (let i = T; i < n - T - 1; i++) { let p = Math.abs(x[i]); if (p < TPLIM * 0.6 && Math.abs(x[i + 1]) < TPLIM * 0.6) continue;
      for (const h of KS) { let v = 0; for (let j = 0; j < 2 * T; j++) v += x[i - T + 1 + j] * h[j]; p = Math.max(p, Math.abs(v)); }
      if (p > TPLIM) gr[i] = Math.min(gr[i], TPLIM / p); } }
  const W = 110, B = 1000, m = new Float32Array(n).fill(1);
  for (let i = 0; i < n; i++) if (gr[i] < 1) for (let j = Math.max(0, i - W); j <= Math.min(n - 1, i + B); j++) if (gr[i] < m[j]) m[j] = gr[i];
  const cs = new Float64Array(n + 1); for (let i = 0; i < n; i++) cs[i + 1] = cs[i] + m[i];
  const out = [new Float32Array(n), new Float32Array(n)];
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - W), b = Math.min(n, i + W + 1), g = (cs[b] - cs[a]) / (b - a); out[0][i] = X[0][i] * g; out[1][i] = X[1][i] * g; }
  return out;
}
function measure(f) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }), t = r.stderr.slice(r.stderr.lastIndexOf("Summary:"));
  const num = (re) => { const m = t.match(re); return m ? parseFloat(m[1]) : NaN; };
  return { I: num(/I:\s+(-?[\d.]+) LUFS/), LRA: num(/LRA:\s+(-?[\d.]+) LU/), TP: num(/Peak:\s+(-?[\d.]+) dBFS/) };
}
let gdb = 0, st;
for (let it = 0; it < 6; it++) {
  const gl = lin(gdb), Y = limit([mixed[0].map((v) => v * gl), mixed[1].map((v) => v * gl)]);
  writeWav(mixPath, Y); st = measure(mixPath);
  if (Math.abs(st.I - TARGET_I) < 0.15 && it > 0) break; gdb += (TARGET_I - st.I) * (it ? 1 : 1);
}


// ---------- check: each spoken line against everything under it, phone band 200 Hz-4 kHz (target >= 6 dB over the rest; qa/lines.mjs reads the render's own mix)
function biquad(x, type, f0, Q = 0.7071) { const w = 2 * Math.PI * f0 / SR, al = Math.sin(w) / (2 * Q), c = Math.cos(w); let b0, b1, b2; if (type === "hp") { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; } else { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; } const a0 = 1 + al, a1 = -2 * c, a2 = 1 - al, y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; y[i] = v; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; } return y; }
const g = lin(gdb), mono = (B) => { const m = new Float32Array(TOTAL); for (let i = 0; i < TOTAL; i++) m[i] = (B[0][i] + B[1][i]) * 0.5 * g; return m; };
const band = (x) => biquad(biquad(biquad(biquad(x, "hp", 200), "hp", 200), "lp", 4000), "lp", 4000);
const bv = band(mono(V)), br = band(mono(rest)), phone = [], bM = band(mono(M)), bS = band(mono(S)), bB = band(mono(BD));
const rmsW = (x, a, b) => { let s = 0, c = 0; for (let i = Math.round(a * SR); i < Math.min(TOTAL, Math.round(b * SR)); i++) { s += x[i] * x[i]; c++; } return db(Math.sqrt(s / Math.max(1, c))); };
for (const ln of lines) {
  const wl = rmsW(bv, ln.at, ln.end), fr = 0.02, F = [];
  for (let t = ln.at; t + fr <= ln.end; t += fr) { const v = rmsW(bv, t, t + fr); if (v > wl - 18) F.push([t, lin(v) ** 2, lin(rmsW(br, t, t + fr)) ** 2]); }
  let worst = 99, wt = ln.at; for (let k = 0; k + 25 <= F.length; k += 5) { let sv = 0, sr = 0; for (let j = k; j < k + 25; j++) { sv += F[j][1]; sr += F[j][2]; } const d = 10 * Math.log10(sv / Math.max(sr, 1e-14)); if (d < worst) { worst = d; wt = F[k][0]; } }
  if (worst === 99) worst = rmsW(bv, ln.at, ln.end) - rmsW(br, ln.at, ln.end);
  if (process.env.TK_DEBUG && worst < 6) console.log(ln.id, wt.toFixed(2), "voice", rmsW(bv, wt, wt + 0.5).toFixed(1), "music", rmsW(bM, wt, wt + 0.5).toFixed(1), "sfx", rmsW(bS, wt, wt + 0.5).toFixed(1), "bed", rmsW(bB, wt, wt + 0.5).toFixed(1));
  phone.push({ id: ln.id, whole: rmsW(bv, ln.at, ln.end) - rmsW(br, ln.at, ln.end), worst, wt });
}
// music at 0.0: the first 0.5 s must carry the score; the last 0.5 s must not be silent
const first = rmsW(mono(M), 0, 0.5), last = rmsW(mono(rest), DUR - 0.5, DUR);
const f2 = (x) => x.toFixed(2);
console.log(`mix ${mixPath}: ${DUR} s, I ${st.I.toFixed(2)} LUFS, TP ${st.TP.toFixed(2)} dBTP, master gain ${gdb.toFixed(2)} dB; cues music ${placed.filter((p) => p.kind === "music").length}/${C.music.length}, sfx ${placed.filter((p) => p.kind === "sfx").length}/${C.sfx.length}, beds ${placed.filter((p) => p.kind === "bed").length}/${C.beds.length}, voices ${lines.length}`);
console.log(`music level in the first 0.5 s: ${first.toFixed(1)} dBFS (spec: music from 0.0); last 0.5 s of the mix: ${last.toFixed(1)} dBFS`);
console.log("phone band, line vs everything else (target >= 6 dB; worst 0.5 s):\n  " + phone.map((p) => `${p.id} ${p.whole.toFixed(1)}/${p.worst.toFixed(1)}@${f2(p.wt)}${p.worst < 6 ? " <6" : ""}`).join("\n  "));
const bad = phone.filter((p) => p.worst < 6); console.log(`phone band: ${phone.length - bad.length}/${phone.length} lines >= 6 dB everywhere; below: ${bad.map((p) => `${p.id} ${p.worst.toFixed(1)}@${f2(p.wt)}`).join(", ") || "none"}`);
if (process.env.TK_DEBUG === "2") { const bs = [bv, bM, bS, bB].map((x) => x); const o = []; for (let t = 0; t < DUR; t++) o.push(`${t}:${bs.map((x) => Math.max(-99, Math.round(rmsW(x, t, t + 1)))).join("/")}`); console.log("per second voice/music/sfx/bed (dBFS, post master):\n" + o.join(" ")); }
if (process.env.TK_CUES) for (const r of placed.sort((a, b) => a.from - b.from)) console.log(`${f2(r.from)}-${f2(r.to)} ${r.kind} ${r.id} g${r.g} k${r.k}`);
console.log("MISSING (silent placeholders):" + (missing.length ? "\n  " + missing.join("\n  ") : " none"));
