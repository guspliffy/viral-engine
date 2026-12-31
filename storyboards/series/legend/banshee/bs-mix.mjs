// The sound mix for the Banshee draft 1: voices (absolute starts from bs.mjs) + score pieces P01-P12 + sfx + beds, cue list = bs-cues.json
// (SHOT-SPEC music + sfx plan, SOL-MUSIC cue table respotted to the real timeline; the first three mutes sit before the latch 39.60,
// the snap 48.55 and the eye slide 71.42, the fourth is the sleeping latch 88.17-90.42).
//   node storyboards/series/legend/banshee/bs-mix.mjs [out/legend-banshee/mix.wav] [CUES.md path]
// Deterministic: no random, no clock; everything is mixed in float in this script (ffmpeg only decodes, filters, measures the loudness).
// Levels: score unit g 1.0 = -18 dBFS rms (gap ceiling 0.80, 6 dB less under speech, keyed from the voice stems: attack 20 ms, hold 90 ms,
// release 180 ms); beds g 1.0 = -17 dBFS rms (about the narrator), ~0.06-0.12 under speech; hits and keens g 1.0 = file peak at -1 dBFS.
// Master: -14 LUFS, true-peak limiter, true peak <= -1 dBTP (target -1.4). Mutes: digital zero (8 ms fade before the start).
import { readFileSync, writeFileSync, existsSync, mkdirSync, unlinkSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { LINE, DUR } from "./bs.mjs";
const OUT = "out/legend-banshee", [mixPath = `${OUT}/mix.wav`, cuesMd = "/mnt/project-files/videos/folklore-legend/banshee/sound/CUES.md"] = process.argv.slice(2);
const C = JSON.parse(readFileSync(new URL("./bs-cues.json", import.meta.url), "utf8"));
const SR = 44100, TOTAL = Math.round(103.83 * SR), CUT = Math.round(DUR * SR), TARGET_I = -14;
const db = (x) => 20 * Math.log10(Math.max(x, 1e-9)), lin = (d) => 10 ** (d / 20);
const lines = Object.values(LINE);

// ---------- decode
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
// gated rms: mean power of the 50 ms frames within 30 dB of the loudest frame
function gatedRms(ch, a, b) {
  const h = Math.round(0.05 * SR), p = []; let mx = 0;
  for (let i = a; i + h <= b; i += h) { let s = 0; for (const x of ch) for (let j = i; j < i + h; j++) s += x[j] * x[j]; p.push(s / (h * ch.length)); mx = Math.max(mx, p[p.length - 1]); }
  const use = p.filter((v) => v > mx * 1e-3); return Math.sqrt(use.reduce((s, v) => s + v, 0) / Math.max(1, use.length));
}

// ---------- voices
const V = bus();
for (const ln of lines) {
  const g = C.voiceGain[ln.who] ?? 1.0, [L, R] = decode(`${OUT}/vo/${ln.id}.wav`), o = Math.round(ln.at * SR);
  for (let i = 0; i < L.length && o + i < TOTAL; i++) { V[0][o + i] += L[i] * g; V[1][o + i] += R[i] * g; }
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
const dKey = keyEnv(0.09, 0.18), dBed = keyEnv(0.25, 0.6), dKeen = keyEnv(0.35, 0.25);   // keens open a little later than the score: a gap of 0.35 s or more

// ---------- gates (mutes): sample-exact zero from start to end; beds return later and fade in
const gate = new Float32Array(TOTAL).fill(1), gateBed = new Float32Array(TOTAL).fill(1);
for (const [a, b, back] of C.mutes) {
  const fa = Math.round(0.008 * SR), s0 = Math.round(a * SR), s1 = Math.round(b * SR), s2 = Math.round(back * SR), fi = Math.round(0.4 * SR);
  for (const g of [gate, gateBed]) { for (let i = s0 - fa; i < s0; i++) g[i] = Math.min(g[i], (s0 - i) / fa); }
  for (let i = s0; i < s1; i++) gate[i] = 0;
  for (let i = s0; i < s2; i++) gateBed[i] = 0;
  for (let i = s2; i < Math.min(TOTAL, s2 + fi); i++) gateBed[i] = Math.min(gateBed[i], (i - s2) / fi);
}

// ---------- cue helpers
const interp = (pts, t) => { if (!pts) return 1; if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, x] = pts[i - 1], [b, y] = pts[i]; return x + (y - x) * (t - a) / (b - a); } return pts[pts.length - 1][1]; };
function filterOf(c, defHp) { const f = []; const hp = c.hp ?? defHp; if (hp) f.push(`highpass=f=${hp}`); if (c.lp) f.push(`lowpass=f=${c.lp}`); return f.join(","); }
function onsetOf(ch, thr, from, to, peak) { // sample index of the first |x| >= thr * max (or of the max when peak)
  const [L, R] = ch; let mx = 0, im = from; for (let i = from; i < to; i++) { const m = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (m > mx) { mx = m; im = i; } }
  if (peak) return im; for (let i = from; i < to; i++) if (Math.max(Math.abs(L[i]), Math.abs(R[i])) >= thr * mx) return i; return from;
}
const placed = [];
// one cue -> into a bus; kind: music | sfx | bed
function place(B, c, kind) {
  const defHp = kind === "music" ? 95 : kind === "bed" ? 80 : 0;
  const src = decode(c.file, filterOf(c, defHp));
  let a = Math.round((c.src?.[0] ?? 0) * SR), b = Math.min(src[0].length, Math.round((c.src?.[1] ?? src[0].length / SR) * SR));
  let at = c.at ?? c.from, len;
  let seg = [src[0].slice(a, b), src[1].slice(a, b)];
  if (kind === "bed") {
    const span = Math.round((c.to - c.from) * SR);
    if (seg[0].length < span) { // loop with a 0.5 s equal-power crossfade
      const xf = Math.round(0.5 * SR), n = seg[0].length, out = [new Float32Array(span), new Float32Array(span)];
      for (let ch = 0; ch < 2; ch++) { const o = out[ch]; o.fill(0); let pos = 0; while (pos < span) { for (let i = 0; i < n; i++) { const p = pos + i; if (p >= span) break; let w = 1; if (pos > 0 && i < xf) w = Math.sin((i / xf) * Math.PI / 2); else if (i >= n - xf) w = Math.cos(((i - (n - xf)) / xf) * Math.PI / 2); o[p] += seg[ch][i] * w; } pos += n - xf; } }
      seg = out;
    } else seg = [seg[0].slice(0, span), seg[1].slice(0, span)];
    at = c.from;
  }
  // normalise
  const unit = kind === "music" ? { rms: -18, cap: -6 } : kind === "bed" ? (c.norm === "peak" ? { peak: -6 } : { rms: -17, cap: -6 }) : { peak: -1 };
  const pk = peakOf(seg, 0, seg[0].length) || 1e-6; let sc = unit.peak !== undefined ? lin(unit.peak) / pk : Math.min(lin(unit.rms) / (gatedRms(seg, 0, seg[0].length) || 1e-6), lin(unit.cap) / pk);
  // alignment
  let lead = 0; if (c.align === "onset") lead = onsetOf(seg, c.thr ?? 0.15, 0, Math.min(seg[0].length, Math.round(1.0 * SR)), false); if (c.align === "peak") lead = onsetOf(seg, 0, 0, seg[0].length, true);
  const start = Math.round(at * SR) - lead, n = seg[0].length;
  const fi = Math.round((c.fi ?? 0.01) * SR), fo = Math.round((c.fo ?? 0.05) * SR);
  const k = kind === "bed" ? c.gv / c.g : (c.k ?? (kind === "music" ? 0.5 : 1)), key = kind === "bed" ? dBed : (kind === "sfx" && k <= 0.2) ? dKeen : dKey;
  const dips = c.dips, ramps = c.ramps;
  for (let i = 0; i < n; i++) {
    const p = start + i; if (p < 0 || p >= TOTAL) continue;
    const t = p / SR; let g = c.g * sc;
    if (k < 1) g *= 1 - key(t) * (1 - k);
    if (ramps) g *= interp(ramps, t);
    if (dips) for (const [d0, d1, m] of dips) if (t >= d0 - 0.1 && t <= d1 + 0.1) g *= interp([[d0 - 0.1, 1], [d0, m], [d1, m], [d1 + 0.1, 1]], t);
    if (i < fi) g *= i / fi; if (i >= n - fo) g *= (n - i) / fo;
    if (kind === "bed") g *= gateBed[p]; else g *= gate[p];
    B[0][p] += seg[0][i] * g; B[1][p] += seg[1][i] * g;
  }
  placed.push({ kind, id: c.id, file: c.file, src: c.src, from: start / SR + (lead / SR), to: (start + n) / SR, g: c.g, k, note: c.note, scale: sc });
}
const M = bus(), S = bus(), BD = bus();
for (const c of C.music) place(M, c, "music");
for (const c of C.sfx) place(S, c, "sfx");
for (const c of C.beds) place(BD, c, "bed");
// voices through the gate too (a tail inside a mute is cut)
for (let i = 0; i < TOTAL; i++) { V[0][i] *= gate[i]; V[1][i] *= gate[i]; }
// hard cut at the board end (mid-cry), zero to 103.83
const rest = bus(); for (let ch = 0; ch < 2; ch++) for (let i = 0; i < TOTAL; i++) rest[ch][i] = M[ch][i] + S[ch][i] + BD[ch][i];
for (const B of [V, rest, M, S, BD]) for (let ch = 0; ch < 2; ch++) B[ch].fill(0, CUT);

// ---------- master: loudness to -14 LUFS, limiter, true peak
function writeWav(path, [L, R], gain = 1) {
  const n = L.length, buf = Buffer.alloc(44 + n * 4); buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(L[i] * gain * 32767))), 44 + 4 * i); buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(R[i] * gain * 32767))), 46 + 4 * i); }
  writeFileSync(path, buf);
}
const mixed = bus(); for (let ch = 0; ch < 2; ch++) for (let i = 0; i < TOTAL; i++) mixed[ch][i] = V[ch][i] + rest[ch][i];
mkdirSync(dirname(mixPath), { recursive: true });
// true-peak look-ahead limiter in float (4x oversampled peak, +-2.5 ms look-ahead, 22 ms hold; zero stays exactly zero)
const TPLIM = lin(-1.4), KS = (() => { const k = [], T = 8; for (const fr of [0.25, 0.5, 0.75]) { const h = []; for (let j = -T + 1; j <= T; j++) { const x = j - fr, w = 0.5 + 0.5 * Math.cos(Math.PI * x / (T + 1)); h.push(Math.sin(Math.PI * x) / (Math.PI * x) * w); } k.push(h); } return k; })();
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

// ---------- checks: mutes are digital zero; phone band (200 Hz-4 kHz) lines vs the rest
const wav = decode(mixPath), zeroOk = C.mutes.map(([a, b]) => { let m = 0; for (let i = Math.round(a * SR); i < Math.round(b * SR); i++) m = Math.max(m, Math.abs(wav[0][i]), Math.abs(wav[1][i])); return [a, b, m]; });
function biquad(x, type, f0, Q = 0.7071) { const w = 2 * Math.PI * f0 / SR, al = Math.sin(w) / (2 * Q), c = Math.cos(w); let b0, b1, b2; if (type === "hp") { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; } else { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; } const a0 = 1 + al, a1 = -2 * c, a2 = 1 - al, y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; y[i] = v; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; } return y; }
const g = lin(gdb) , mono = (B) => { const m = new Float32Array(TOTAL); for (let i = 0; i < TOTAL; i++) m[i] = (B[0][i] + B[1][i]) * 0.5 * g; return m; };
const band = (x) => biquad(biquad(biquad(biquad(x, "hp", 200), "hp", 200), "lp", 4000), "lp", 4000);
const bv = band(mono(V)), br = band(mono(rest)), phone = [], bM = band(mono(M)), bS = band(mono(S)), bB = band(mono(BD));
const rmsW = (x, a, b) => { let s = 0, c = 0; for (let i = Math.round(a * SR); i < Math.min(TOTAL, Math.round(b * SR)); i++) { s += x[i] * x[i]; c++; } return db(Math.sqrt(s / Math.max(1, c))); };
for (const ln of lines) {
  const wl = rmsW(bv, ln.at, ln.end), fr = 0.02, F = []; // 20 ms frames where the voice speaks (within 18 dB of the line's level)
  for (let t = ln.at; t + fr <= ln.end; t += fr) { const v = rmsW(bv, t, t + fr); if (v > wl - 18) F.push([t, lin(v) ** 2, lin(rmsW(br, t, t + fr)) ** 2]); }
  let worst = 99, wt = ln.at; for (let k = 0; k + 25 <= F.length; k += 5) { let sv = 0, sr = 0; for (let j = k; j < k + 25; j++) { sv += F[j][1]; sr += F[j][2]; } const d = 10 * Math.log10(sv / Math.max(sr, 1e-14)); if (d < worst) { worst = d; wt = F[k][0]; } }
  if (worst === 99) worst = rmsW(bv, ln.at, ln.end) - rmsW(br, ln.at, ln.end);
  if (process.env.BS_DEBUG && worst < 6) console.log(ln.id, wt.toFixed(2), "voice", rmsW(bv, wt, wt + 0.5).toFixed(1), "score", rmsW(bM, wt, wt + 0.5).toFixed(1), "sfx", rmsW(bS, wt, wt + 0.5).toFixed(1), "bed", rmsW(bB, wt, wt + 0.5).toFixed(1));
  phone.push({ id: ln.id, whole: rmsW(bv, ln.at, ln.end) - rmsW(br, ln.at, ln.end), worst, wt });
}

if (process.env.BS_DEBUG === "2") for (let t = 0; t < 104; t += 1) console.log(String(t).padStart(3), "V", rmsW(bv, t, t + 1).toFixed(0).padStart(5), "score", rmsW(bM, t, t + 1).toFixed(0).padStart(5), "sfx", rmsW(bS, t, t + 1).toFixed(0).padStart(5), "bed", rmsW(bB, t, t + 1).toFixed(0).padStart(5));
// ---------- cue table
const f2 = (x) => x.toFixed(2);
const fileShort = (p) => p.replace(/^assets\//, "");
const rows = placed.map((p) => ({ t: p.from, to: p.to, ...p })).sort((a, b) => a.t - b.t || a.id.localeCompare(b.id));
let md = `# Banshee draft 1: sound cue table (generated by bs-mix.mjs from bs-cues.json)\n\n`;
md += `Mix: out/legend-banshee/mix.wav, 103.83 s, ${st.I.toFixed(1)} LUFS integrated, LRA ${st.LRA.toFixed(1)} LU, true peak ${st.TP.toFixed(1)} dBTP (limit -1.0). Hard cut of the sound at 103.82 (mid-cry).\n`;
md += `Mutes (digital zero on every track, 8 ms fade before the start): ${zeroOk.map(([a, b, m]) => `${a.toFixed(2)}-${b.toFixed(2)} (max sample ${m})`).join("; ")}. Beds return after each mute: ${C.mutes.map((m) => m[2].toFixed(2)).join(", ")}.\n\n`;
md += `Level column: gap = level when no voice speaks, speech = level under a voice (score unit 1.0 = -18 dBFS rms, gap ceiling 0.80; beds unit 1.0 = -17 dBFS rms; hits and keens 1.0 = full file peak). All pre-master gain; the master adds ${gdb.toFixed(1)} dB.\n\n`;
md += `| time (s) | cue | file (src s) | level gap / speech |\n|---|---|---|---|\n`;
for (const r of rows) md += `| ${f2(r.t)}-${f2(r.to)} | ${r.kind === "music" ? "score " : r.kind === "bed" ? "bed " : "sfx "}${r.id} | ${fileShort(r.file)}${r.src ? ` [${r.src[0]}-${r.src[1]}]` : ""} | ${f2(r.g)} / ${f2(r.kind === "bed" ? r.k * r.g : r.g * r.k)}${r.note ? " - " + r.note : ""} |\n`;
md += `\nVoices: L01-L28 at their board times (bs.mjs), gain 1.0 (Granny 1.1).\n\n## Phone band (200 Hz-4 kHz): each line against everything else, dB (target >= 6)\n\n| line | whole | worst 0.5 s (at) |\n|---|---|---|\n`;
for (const p of phone) md += `| ${p.id} | ${p.whole.toFixed(1)} | ${p.worst.toFixed(1)} (${p.wt.toFixed(2)})${p.worst < 6 ? " **<6**" : ""} |\n`;
try { mkdirSync(dirname(cuesMd), { recursive: true }); writeFileSync(cuesMd, md); } catch (e) { console.log("CUES.md not written:", e.message); }
console.log(`mix ${mixPath}: ${(TOTAL / SR).toFixed(2)} s, I ${st.I.toFixed(2)} LUFS, LRA ${st.LRA.toFixed(1)}, TP ${st.TP.toFixed(2)} dBTP, master gain ${gdb.toFixed(2)} dB`);
console.log("mutes max sample:", zeroOk.map(([a, b, m]) => `${a}-${b}: ${m}`).join(" | "));
const bad = phone.filter((p) => p.worst < 6); console.log(`phone band: ${phone.length - bad.length}/${phone.length} lines >= 6 dB over the rest everywhere; below: ${bad.map((p) => `${p.id} ${p.worst.toFixed(1)}@${p.wt.toFixed(2)}`).join(", ") || "none"}`);
console.log("cues", placed.length, "(music", C.music.length, "sfx", C.sfx.length, "beds", C.beds.length, ") voices", lines.length);
