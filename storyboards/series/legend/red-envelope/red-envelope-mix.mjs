// Sound mix for The Red Envelope: voices + own score + real sounds -> out/legend-red-envelope/mix.wav (1x board clock).
//   node storyboards/series/legend/red-envelope/red-envelope-mix.mjs [out/legend-red-envelope/mix.wav]
// Every cue is typed as [shot, seconds after its start] or by a word of a line, so a new timing.json moves it along.
// LEVELS ARE MEASURED, never guessed: sfx are set by their peak (dBFS), music and beds by their mean, voices by loudness.
// Mei's sound = dry paper. Score = own recordings (engine/soundgen/recipes-red-envelope.json): erhu, bamboo flute, low strings,
// one temple drum; never a hum. No sounds from the old game library (assets/sfx/catalog.json is not even opened).
import { readFileSync, mkdirSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
const D = new URL(".", import.meta.url).pathname;
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8"));
const OUT = "out/legend-red-envelope", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => (SH[n].framings?.find((f) => f[0] === k)?.[1] ?? SH[n].t0) + s;
const W = (id, word, s = 0) => { const w = TJ.lines[id].words.find((v) => v[0].toLowerCase().startsWith(word.toLowerCase())); if (!w) throw new Error(`${id}: no word ${word}`); return w[1] + s; };
const BLACK = TJ.black ?? DUR;
const man = (p) => JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("assets/music/ai/manifest.json"), SFX = man("assets/sfx/ai/manifest.json"), missing = new Set();
const find = (id, k = 0) => {
  let m = MUS.find((s) => s.id === id), base = "assets/music/ai/";
  if (!m) { m = SFX.find((s) => s.id === id); base = "assets/sfx/ai/"; }
  if (!m || !m.files?.length) { missing.add(id); return null; }
  return (m.base || base) + m.files[k % m.files.length];
};
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
const lin = (d) => Math.pow(10, d / 20), lv = new Map();
const level = (file, pre, a = 0, len = 0) => {   // {peak, mean} in dBFS of the piece that will be heard, after its own filters
  const key = [file, pre, a, len].join("|"); if (lv.has(key)) return lv.get(key);
  const t = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...(a ? ["-ss", String(a)] : []), "-i", file, ...(len ? ["-t", String(len)] : []), "-af", `${pre}volumedetect`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const g = (k) => parseFloat((t.match(new RegExp(`${k}_volume: (-?[\\d.]+) dB`)) || [])[1] ?? "-30"), o = { peak: g("max"), mean: g("mean") }; lv.set(key, o); return o;
};
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) { const at = TJ.lines[id].at, d = dur(`${OUT}/vo/${id}.wav`); LINE[id] = { id, spk: TJ.lines[id].who, at, end: at + d }; }
const ins = [], f = [], rows = [];
const add = (file, t0, chain) => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]aformat=channel_layouts=mono,${chain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
// ---- voices: every line at the same loudness (mean of its voiced part), plus what the scene asks for. dB, extra filter
const VOX = {
  N: [0.8, ""],                                                   // the storyteller, clearly in front
  E: [0, "equalizer=f=250:t=q:w=1:g=1.5,aecho=0.9:0.5:26:0.12,"], // Mei: lips closed, a little room round her
  L04: [1.0, ""], L20: [2.0, ""], L27: [2.0, ""], L28: [3.0, "equalizer=f=2800:t=q:w=1.2:g=2.5,"],   // L28 = the line that must be understood
};
for (const id of ORDER) {
  const p = `${OUT}/vo/${id}.wav`, [db, ex] = VOX[id] ?? VOX[LINE[id].spk] ?? [0, ""];
  const m = level(p, "highpass=f=80,silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,");
  add(p, LINE[id].at, `highpass=f=80,${ex}volume=${(-19.5 + db - m.mean).toFixed(2)}dB,alimiter=limit=0.92:level=false`);
}
const NV = ins.length / 2;
// ---- music: mean level in dBFS; it steps back under every line
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a && l.at < b).map((l) => `between(t,${(l.at - a - 0.06).toFixed(2)},${(l.end - a + 0.08).toFixed(2)})`);
const M = (id, a, b, { db = -24, dip = 7, fi = 0.3, fo = 0.4, take = 0, skip = 0, pre = "" } = {}) => {
  const file = find(id, take); if (!file) return; const len = b - a, L = dur(file), sp = speech(a, b), m = level(file, pre, skip, Math.min(len, L - skip)), g = lin(db - m.mean);
  add(file, a, `${skip ? `atrim=start=${skip},asetpts=PTS-STARTPTS,` : ""}${pre}aloop=loop=-1:size=2e9,atrim=0:${len.toFixed(3)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume='${sp.length ? `if(gt(${sp.join("+")},0),${(g * lin(-dip)).toFixed(4)},${g.toFixed(4)})` : g.toFixed(4)}':eval=frame`);
  rows.push(["MUSIC " + id, `${a.toFixed(2)}-${b.toFixed(2)}`, `${db} dB${len > L - skip ? `  LOOPS (${(L - skip).toFixed(1)} s for ${len.toFixed(1)})` : ""}`]);
};
const bed = (id, a, b, db, { pre = "", take = 0, fi = 0.4, fo = 0.4, skip = 0 } = {}) => {
  const file = find(id, take); if (!file) return; const len = b - a, m = level(file, pre, skip, Math.min(len, dur(file) - skip));
  add(file, a, `${skip ? `atrim=start=${skip},asetpts=PTS-STARTPTS,` : ""}${pre}aloop=loop=-1:size=2e9,atrim=0:${len.toFixed(3)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume=${(db - m.mean).toFixed(2)}dB`); rows.push([id, `${a.toFixed(2)}-${b.toFixed(2)}`, `bed ${db}`]);
};
// one sound: peak in dBFS at time t
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.25, skip = 0 } = {}) => {
  const file = find(id, take); if (!file) return; const L = Math.min(len, dur(file) - skip), m = level(file, pre, skip, L);
  add(file, t, `${skip ? `atrim=start=${skip},asetpts=PTS-STARTPTS,` : ""}atrim=0:${L.toFixed(3)},${pre}afade=t=out:st=${Math.max(0, L - fo).toFixed(3)}:d=${Math.min(fo, L).toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`); rows.push([id, t.toFixed(2), `${db}`]);
};
const drum = (t, db, pre = "") => one("re-temple-drum", t, db, 2.6, { fo: 1.0, pre });
const rustle = (t, db, take = 0, len = 0.9) => one("re-paper-rustle", t, db, len, { take });
const fold = (t, db, take = 0) => one("re-paper-fold", t, db, 0.6, { take });
const slide = (t, db, take = 0) => one("re-paper-slide", t, db, 1.1, { take });
const tik = (t, db = -14, take = 0) => one("re-ring-tik", t, db, 0.5, { take });
const heart = (a, b, step, db) => { for (let t = a, i = 0; t < b; t += step, i++) one("bus-heart", t, db, 0.6, { pre: "lowpass=f=220,", take: 0 }); };

// ==== ROOMS
bed("bb-crickets", 0, S(11), -44, { pre: "highpass=f=900,", fi: 0.05 });                     // the night lane, far
bed("cl-room", 0, BLACK, -47, { fi: 0.05, fo: 0.02 });                                        // never digital silence
bed("bb-lamp", S(11), S(32), -46, { fi: 0.3 });                                                // the oil lamp at home
bed("bs-fire", S(6, -0.2), E(6, 0.3), -33, { pre: "highpass=f=200," });                        // the fire bowl
// ==== PART A: the lane
rustle(0.02, -11, 0); fold(0.62, -16, 1); drum(0.05, -9);                                       // frame 0: paper, then one deep drum
fold(1.36, -18, 2);
tik(S(2, 0.35), -11, 0); tik(S(2, 0.62), -18, 1); one("vl-cloth-throw", S(2, 1.5), -30, 0.4, { take: 2 });
rustle(S(3, 0.2), -20, 1); fold(S(3, 1.0), -13, 0);
one("kr-door-burst", S(4), -12, 1.2, { fo: 0.5, take: 0 }); drum(S(4), -11);
for (let i = 0; i < 4; i++) one("step-wood", S(4, 0.3 + i * 0.21), -24, 0.35, { take: i, pre: "lowpass=f=2600," });
rustle(F(5, "B", 0.05), -15, 2);
rustle(S(6, 0.3), -24, 0); one("bs-fire", F(6, "B"), -18, 1.6, { take: 1, fo: 0.8 });
rustle(S(7, 0.7), -15, 1);                                                                      // the glove on his sleeve
tik(W("L09", "saving", 0.25), -19, 0);
rustle(S(9, 0.9), -21, 2); one("wa-paper", S(9, 1.7), -20, 0.8);                                 // hair, then the notes
rustle(S(10, 0.5), -21, 0); tik(F(10, "B", 0.45), -10, 0); drum(F(10, "B", 0.45), -11);         // she misses it; we see it
[0.05, 0.6, 1.15].forEach((s, i) => F(10, "B", s) < E(10) && one("step-concrete", F(10, "B", s), -26, 0.35, { take: i }));
// ==== PART B: home
slide(S(11, 0.9), -13, 0); slide(S(11, 1.9), -13, 1);                                            // the corner under the door
tik(S(12, 0.25), -18, 1);
slide(F(13, "B", 0.05), -13, 2);
fold(F(14, "B", 0.62), -17, 1);                                                                 // the crease on her finger
one("vl-cloth-throw", S(15, 0.35), -26, 0.6, { take: 1 });
{ const d = E(16) - S(16); [0.04, 0.3, 0.55, 0.8].forEach((u, i) => { fold(S(16, u * d), -11 + i * 0.7, i); rustle(S(16, u * d + 0.12), -17, i); }); }
fold(S(17, 0.35), -17, 0); fold(S(17, 1.2), -16, 2);
{ const d = E(18) - S(18); for (let i = 0; i < 7; i++) fold(S(18, 0.1 + d * 0.86 * Math.pow(i / 6, 0.8)), -20 + i, i); }
slide(W("L18", "she", -0.05), -12, 0);
rustle(S(20, 0.1), -24, 1, 0.5);
one("re-paper-tear", S(21, 0.8), -9, 0.7, { take: 0 });
one("bs-fire", S(22, 0.25), -15, E(22) - S(22) - 0.3, { take: 2, fo: 0.5 }); one("re-paper-burn", S(22, 0.2), -15, E(22) - S(22) - 0.2, { fo: 0.5 });
fold(S(23, 0.4), -20, 1); fold(S(23, 1.5), -20, 2);
rustle(S(24, 0.15), -17, 2); fold(W("L22", "now", -0.05), -18, 0);
// ==== PART C: the bargain and the fire
heart(S(25, 0.1), E(25, -0.1), 0.78, -15);
rustle(S(26, 0.2), -24, 0, 0.6);
one("re-paper-crumple", S(27, W("L24", "nobody") - S(27)), -13, 1.6, { fo: 0.5 }); rustle(S(27, W("L24", "nobody") - S(27) + 1.3), -21, 1);
tik(S(28, 0.05 + 0.78 * (F(28, "B") - S(28) - 0.12)), -11, 0);                                    // it settles on her glove
{ const d = E(29) - S(29); [0.12, 0.45, 0.78].forEach((u, i) => { slide(S(29, u * d), -15, i); fold(S(29, u * d + 0.13), -18, i + 1); }); }   // two rustles, not one: he is paper too
drum(S(30, 0.05), -11); one("vl-cloth-throw", E(30, -0.32), -20, 0.5, { take: 3 });
one("kr-door-burst", S(31), -10, 1.0, { fo: 0.4, take: 1 });
one("sd-glass", S(32, 0.35), -13, 0.9, { fo: 0.4 }); drum(S(32, 0.35), -8);
one("re-paper-burn", S(32, 0.4), -9, F(33, "B") - S(32, 0.4) + 0.2, { fo: 0.4 }); bed("house-fire", S(32, 0.35), F(33, "B", 0.15), -27, { fi: 0.15, fo: 0.3 });
one("vl-cloth-throw", S(32, 1.05), -20, 0.6, { take: 5 });
[[0.33, -9], [0.54, -13], [0.66, -16]].forEach(([s, d], i) => one("re-ring-tik", F(33, "B", s), d, 0.4, { take: i }));   // the three floor contacts of ringFall
one("re-ring-floor", F(33, "B", 0.72), -15, 0.95, { fo: 0.35, skip: 0.4 });                         // spins, wobbles, lies
rustle(S(34, 0.35), -25, 2, 0.5);
fold(S(35, 1.85), -15, 1);
one("bs-fire", W("L30", "say", -0.3), -26, BLACK - W("L30", "say", -0.3), { take: 3, fo: 0.05 });
rustle(BLACK - 0.42, -9, 0, 0.42);                                                              // the last sound = the first sound
// ==== SCORE
M("re-open", 0, S(4, 0.1), { db: -24, fi: 0.05, fo: 0.15 });
M("re-joy", S(4), S(9, 0.2), { db: -25, fi: 0.1, fo: 1.6 });
M("re-warn", S(9), S(11, 0.1), { db: -25, fi: 0.6, fo: 0.4 });
M("re-warm", S(11), S(16, 0.1), { db: -24, fi: 0.4, fo: 0.25 });
M("re-unfold", S(16), S(19), { db: -22, fi: 0.1, fo: 0.06 });                                   // tears off at "who is she"
M("re-dread", S(22), S(24, 0.1), { db: -22, fi: 0.1, fo: 0.15 });
M("re-warn", S(24, 0.2), S(26), { db: -31, fi: 0.8, fo: 0.4, skip: 2 });
M("re-offer", S(26), S(28, 0.4), { db: -24, fi: 0.3, fo: 0.8 });
M("re-warm", W("L25", "yes", 0.3), S(29, 0.3), { db: -25, fi: 0.3, fo: 0.5, skip: 3 });
M("re-lead", S(29), S(32, 0.35), { db: -23, fi: 0.3, fo: 0.05 });
M("re-fire", S(32, 0.35), F(33, "B", 0.08), { db: -20, fi: 0.03, fo: 0.12 });
M("re-end", S(34), BLACK, { db: -26, fi: 0.6, fo: 0.02 });

// ---- two buses: voices (gently compressed) and the rest, which ducks under them
const k = ins.length / 2, pre = `${OUT}/premaster.wav`, rest = `${OUT}/premaster-novoice.wav`;
const bus = (a, b, o) => Array.from({ length: b - a }, (_, i) => `[a${i + a}]`).join("") + `amix=inputs=${b - a}:normalize=0,apad=whole_dur=${DUR.toFixed(2)}${o}`;
const DUCK = "sidechaincompress=threshold=0.02:ratio=2.4:attack=20:release=240:makeup=1", cut = Math.min(DUR, BLACK + 0.02);
const graph = f.join(";") + ";" + bus(0, NV, ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,asplit=2[v][sc]") + ";" + bus(NV, k, "[r0]") + `;[r0][sc]${DUCK},asplit=2[r][ro];[v][r]amix=inputs=2:normalize=0,highpass=f=55,atrim=0:${cut},afade=t=out:st=${(cut - 0.015).toFixed(3)}:d=0.015,apad=whole_dur=${DUR.toFixed(3)},atrim=0:${DUR.toFixed(3)}[out];[ro]highpass=f=55,atrim=0:${DUR.toFixed(3)}[rest]`;
ff(...ins, "-filter_complex", graph, "-map", "[out]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", pre, "-map", "[rest]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", rest);
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null;
for (let p = 0; p < 4; p++) { ff("-i", pre, "-af", `volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.80:attack=3:release=60:level=false,aresample=44100`, "-ar", "44100", "-ac", "1", mixPath); m = loud(mixPath); if (Math.abs(m.I + 14) < 0.3) break; gain += -14 - m.I; }
console.log("mix", mixPath, `${dur(mixPath).toFixed(2)} s, inputs ${k},`, missing.size ? "MISSING: " + [...missing].join(",") : "all sounds present", `| ${m.I} LUFS, true peak ${m.TP} dBTP`);
if (TJ.draft?.length) console.log("DRAFT voices:", TJ.draft.join(" "));
for (const r of rows.filter((r) => r[0].startsWith("MUSIC"))) console.log(" ", r.join(" | "));
// ---- checks: every line vs the rest in 1-4 kHz (>= 6 dB), holes, the end
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = []) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1) => { let s = 0, n = 0; for (let i = Math.round(t0 * SR); i < Math.min(a.length, Math.round(t1 * SR)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], xm = pcm(mixPath, bp), xr = pcm(rest, bp), full = pcm(mixPath), out = [];
for (const id of ORDER) { const l = LINE[id]; out.push([id, l.spk, (rms(xm, l.at, l.end) - rms(xr, l.at, l.end) - gain).toFixed(1), rms(full, l.at, l.end).toFixed(1)]); }
console.log("line: dB over music+sounds (1-4 kHz) / level:", out.map((o) => `${o[0]}${o[1]} ${o[2]}/${o[3]}`).join("  "));
console.log("under 6 dB:", out.filter((o) => +o[2] < 6).map((o) => o[0]).join(" ") || "none");
const q = []; for (let t = 0; t + 0.5 <= BLACK; t += 0.5) { const v = rms(full, t, t + 0.5); if (v < -45) q.push(`${t.toFixed(1)}:${v.toFixed(0)}`); }
console.log("half seconds under -45 dBFS:", q.join(" ") || "none", "| last 0.4 s:", rms(full, BLACK - 0.4, BLACK).toFixed(1));
