// The sound mix for the Erlking draft: voices (line times and word anchors from erl.mjs) + score pieces er-m01..er-m14 + library and NEW sfx,
// as the SHOT-SPEC header (Music windows table, SFX list) and the shots' SOUND lines.   Run from the repo root:
//   node storyboards/series/legend/erlking/erl-mix.mjs [out/legend-erlking/mix.wav]
// Score 0.45 under speech, 0.7 in gaps (0.8 in the chase pieces er-m09 / er-m12); voices 1.0; master loudnorm I=-14 TP=-1.5; full-mix silences muted after it.
// Music windows are computed from erl.mjs anchors (LN / WD), so they follow the voice lock. Each piece plays from its own 0 at its window start.
// SFX rows: PART1 below (shots 1-19, SHOT-SPEC lines 213-466). Parts 2 / 3: add their SOUND rows to SFX2 / SFX3, their gallop gains to GALLOP, their
// full-mix silences to MUTE. Row = [id, t, gain, len, take, opts]; take = file index (or "p<n>" = the file cut from prompt n, e.g. the canter take "p1").
// Missing music / sfx ids are listed at the end, never an error.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, ORDER, K } from "./erl.mjs";
const OUT = "out/legend-erlking", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const man = (p) => JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("assets/music/ai/manifest.json"), SFX = man("assets/sfx/ai/manifest.json"), CAT = JSON.parse(readFileSync("assets/sfx/catalog.json", "utf8")).sounds, missing = [];
const find = (arr, dir, id, k = 0) => {
  let m = arr.find((s) => s.id === id);
  if (!m && dir === "sfx" && CAT[id]) m = { files: CAT[id].files, takes: [], base: "assets/sfx/" };   // `grab` lives only in the catalog (kenney/rpg/...)
  if (!m || !m.files.length) { if (!missing.includes(id)) missing.push(id); return null; }
  let i = typeof k === "number" ? k % m.files.length : -1;
  if (typeof k === "string") { i = m.files.findIndex((f, j) => (m.takes?.[j]?.take || "").startsWith(k + "-")); if (i < 0) { if (!missing.includes(id + ":" + k)) missing.push(id + ":" + k); i = 0; } }
  return `${m.base || `assets/${dir}/ai/`}${m.files[i]}`;
};
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.25, fo = 0.25, extra = "") => { if (t1 - t0 < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${fo},${extra}`); };
// ---- voices (line starts and trims from erl.mjs)
for (const ln of Object.values(LINE)) {
  const fl = `${OUT}/vo/${ln.id}.wav`;
  if (!ln.cuts.length) { add(fl, ln.at, 1.0); continue; }
  let pos = 0, o = 0; const segs = [...ln.cuts.map(([a, b]) => [a, b]), [1e9, 1e9]];
  for (const [a, b] of segs) { add(fl, ln.at + o, 1.0, `atrim=${pos}${a < 1e8 ? ":" + a : ""},asetpts=PTS-STARTPTS,`); o += (a < 1e8 ? a : 0) - pos; pos = b; }
}
// ---- score: each piece plays from 0 at its window start; 0.45 under speech, 0.7 (or `gap`) in gaps
const { LN, WD } = K, L = (id) => LN(id).at, E = (id) => LN(id).end;
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a && l.at < b).map((l) => `between(t,${(l.at - a - 0.05).toFixed(2)},${(l.end - a + 0.05).toFixed(2)})`);
const WIN = [];   // [id, a, b, fadeIn, fadeOut, gap gain]
const M = (id, a, b, fi = 0.02, fo = 0.3, gap = 0.7, o = {}) => {   // o.sp = speech-gain expression in window time t, o.zero = [[from, to]] absolute silences
  WIN.push([id, +a.toFixed(2), +b.toFixed(2)]);
  const sp = speech(a, b), g = (sp.length ? `volume='if(gt(${sp.join("+")},0),${o.sp || 0.45},${gap})':eval=frame,` : `volume=${gap},`) + (o.zero || []).map(([z0, z1]) => `volume=enable='between(t,${(z0 - a).toFixed(2)},${(z1 - a).toFixed(2)})':volume=0,`).join("");
  add(find(MUS, "music", id), a, 1, `atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},${g}`);
};
M("er-m01", 0, L("L06") - 0.15, 0.02, 0.2);
M("er-m02", L("L06") - 0.15, L("L08") - 0.25, 0.1, 0.2);
M("er-m03", L("L08") - 0.25, L("L09") - 0.85, 0.02, 0.3);
M("er-m04", L("L09") - 0.85, L("L11") - 0.1, 0.3, 0.3);
M("er-m05", L("L11") - 0.1, L("L14") - 0.1, 0.05, 0.3, 0.7, { sp: `(0.45+0.15*between(t,${(40.90 - (L("L11") - 0.1)).toFixed(2)},${(L("L13") - (L("L11") - 0.1)).toFixed(2)}))`, zero: [[43.20, 43.60]] });          // 36.28 - 47.99; score out until the next window
M("er-m06", WD("L14", "stay") - 0.1, L("L15") - 0.1, 0.02, 0.1);
M("er-m07", L("L15") - 0.1, E("L16") + 0.2, 0.05, 0.3);
M("er-m08", E("L16") + 0.5, L("L17") - 0.1, 0.02, 0.05);
M("er-m09", L("L17") - 0.1, L("L18") - 0.1, 0.02, 0.05, 0.8); // score out until LN(L19)-0.1
M("er-m10", L("L19") - 0.1, L("L20") - 0.5, 0.05, 0.2);
M("er-m11", L("L20") - 0.5, WD("L20", "and") - 0.1, 0.05, 0.1);  // score out until WD(L20,i'll)-0.05
M("er-m12", WD("L20", "i'll") - 0.05, L("L26") - 0.1, 0.02, 0.3, 0.8);
M("er-m13", L("L26") - 0.1, L("L28") - 0.1, 0.1, 0.02);          // cut at 97.80
M("er-m14", E("L28") + 0.6, DUR, 0.05, 0.1);                     // score out until E(L28)+0.6; one low string note, cut with the picture
// ---- sfx
const one = (id, t, g = 0.8, len = 3, k = 0, extra = "") => add(find(SFX, "sfx", id, k), t, g, `atrim=0:${len},afade=t=out:st=${Math.max(0, len - 0.3)}:d=0.3,${extra}`);
const lp = (id, a, b, g, fi = 0.3, fo = 0.3, k = 0, extra = "") => loop(find(SFX, "sfx", id, k), a, b, g, fi, fo, extra);
// beds: one continuous loop from 0 (the rhythm never restarts at a cut), gain per row [from, to, gain, muffled?, gainAtEnd?] (linear ramp when gainAtEnd is given); muffled rows = a lowpass 600 Hz copy
const piece = (segs) => segs.map(([a, b, g, , g1]) => g1 == null ? `between(t,${a},${b})*${g}` : `between(t,${a},${b})*(${g}+(${g1}-${g})*(t-${a})/${(b - a).toFixed(3)})`).join("+");
const bed = (file, rows, extra = "") => {
  if (!file || !rows.length) return;
  for (const muf of [false, true]) {
    const sel = rows.filter((r) => !!r[3] === muf); if (!sel.length) continue;
    ins.push("-i", file); const k = ins.length / 2 - 1, end = Math.max(...sel.map((r) => r[1]));
    f.push(`[${k}:a]aloop=loop=-1:size=2e9,atrim=0:${end.toFixed(2)},${extra}${muf ? "lowpass=f=600," : ""}volume='${piece(sel)}':eval=frame[a${k}]`);
  }
};
// the horse: gallop (er-gallop-loop take 1) and canter (take "p1") crossfade by gain ramps; gains per shot from the SHOT-SPEC / -P2 / -P3 SOUND lines (1x). Where a shot lists none the last gain holds.
const GALLOP = [[0, 2.01, 0.7], [2.01, 4.25, 0.5], [4.25, 5.81, 0.4], [5.81, 10.78, 0.45], [10.78, 12.61, 0.35, 1], [12.61, 13.68, 0.9], [13.68, 15.08, 0.8], [15.08, 16.52, 0.3], [16.52, 25.19, 0.3],
  [25.19, 26.70, 0.7], [26.70, 28.16, 0.6], [28.16, 29.46, 0.35, 1], [29.46, 30.40, 0.3, 0, 0],
  [47.20, 47.99, 0.6], [47.99, 49.0, 0.7, 0, 0.25], [49.0, 50.08, 0.25], [50.08, 51.0, 0.4, 0, 0],            // shots 25-27 (canter -> gallop at 47.0, pass-by, fade)
  [61.10, 62.00, 0.5], [62.00, 62.95, 0.3, 1],                                                                  // shots 34-35
  [67.37, 67.77, 0, 0, 0.6], [67.77, 69.33, 0.6], [69.33, 71.94, 0.4], [71.94, 74.33, 0.7], [74.33, 77.21, 0.6], [77.21, 80.79, 0.9], [80.79, 82.00, 0.8], [82.30, 82.89, 0.8],  // shots 38-48 (82.00-82.30 hits dropped)
  [82.89, 85.37, 0.6], [85.37, 88.20, 0.6, 0, 0.35], [88.20, 90.08, 0.3], [90.08, 90.50, 0.3, 0, 0]];            // shots 49-51
const CANTER = [[29.60, 30.40, 0, 0, 0.5], [30.40, 33.28, 0.5], [33.28, 34.74, 0.45], [34.74, 36.28, 0.4], [36.28, 37.40, 0.3], [37.40, 40.90, 0.45], [40.90, 42.0, 0.3], [42.0, 44.81, 0.3, 1], [44.81, 46.80, 0.4], [46.80, 47.20, 0.4, 0, 0]];
{ const g = find(SFX, "sfx", "er-gallop-loop", 0), c = find(SFX, "sfx", "er-gallop-loop", "p1") || g; bed(g, GALLOP); bed(c, CANTER); }
// water and air beds (rows as above): river near take 0 / far take "p1", fog-air, the slow walk under shot 37
bed(find(SFX, "sfx", "er-river", "p0"), [[52.22, 53.23, 0.6], [53.23, 54.31, 0.7], [54.31, 55.80, 0.5], [55.80, 56.40, 0.7], [56.40, 57.18, 0.35], [57.18, 60.43, 0.5], [60.43, 62.00, 0.6], [62.95, 65.72, 0.35]]);
bed(find(SFX, "sfx", "er-river", "p1"), [[33.40, 36.28, 0.25], [38.60, 40.90, 0.2]]);
bed(find(SFX, "sfx", "fog-air", 0), [[0, 17.93, 0.35], [17.93, 19.92, 0.4], [19.92, 29.46, 0.35], [29.46, 29.90, 0.35, 0, 0], [36.28, 37.40, 0.3], [91.90, 93.70, 0.4], [93.70, 94.51, 0.35], [94.51, 95.54, 0.2, 0, 0]]);
bed(find(SFX, "sfx", "fog-air", 1), [[30.94, 33.28, 0.15]]);
bed(find(SFX, "sfx", "er-horse-walk", 0), [[65.72, 67.37, 0.3]]);
// [id, t, gain, len, take, extra filter]
const PART1 = [   // shots 1-19
  ["yo-frost", 0.60, 0.25, 1.2], ["yo-breath", 1.20, 0.3, 1.5], ["yo-breath", 2.60, 0.5, 2.0], ["yo-frost", 4.30, 0.8, 1.4], ["wl-breath", 6.00, 0.6, 2.0],
  ["mp-rustle", 9.28, 0.7, 1.0], ["dr-breath", 10.85, 0.6, 2.5], ["er-lantern-creak", 12.70, 0.6, 2.0], ["storm-wind", 12.61, 0.4, 2.5], ["grab", 14.00, 0.6, 0.6],
  ["yo-breath", 15.10, 0.5, 1.8], ["mp-rustle", 23.80, 0.5, 1.5], ["grab", 25.45, 0.9, 0.6], ["mp-rustle", 25.60, 0.7, 1.5], ["storm-wind", 26.95, 0.7, 2.0],
  ["yo-frost", 28.45, 0.35, 0.5], ["kr-breath-wet", 29.90, 0.4, 1.6], ["owl-hoot", 30.30, 0.25, 2.5], ["grab", 34.90, 0.4, 0.8],
];
const ST = (n) => `asetrate=${Math.round(44100 * 2 ** (n / 12))},aresample=44100,`;   // pitch shift by n semitones (the sound gets shorter / longer)
const SFX2 = [   // shots 20-35 (SHOT-SPEC-P2)
  ["grab", 37.90, 0.2, 0.6], ["wl-breath", 43.20, 0.6, 1.5], ["fog-air", 46.85, 0.7, 1.0, 1], ["door-creak", 48.25, 0.5, 1.2], ["door-creak", 48.45, 0.5, 1.2, 1], ["wood-door-creak", 50.40, 0.5, 2.0],
  ["er-horse-walk", 52.50, 0.7, 2.0, 1], ["er-lantern-creak", 52.55, 0.4, 2.0], ["er-ford-plunge", 53.53, 0.6, 1.0, "p1"], ["er-ford-plunge", 54.03, 0.6, 1.0, "p1"], ["wl-breath", 55.10, 0.4, 1.8],
  ["er-horse-rear", 59.25, 0.9, 3.0, "p0"], ["er-horse-rear", 60.15, 0.5, 1.2, "p1"], ["er-ford-plunge", 60.85, 1.0, 2.5, "p0"],
  ["er-ford-plunge", 62.00, 0.4, 0.95, "p0"], ["yo-breath", 62.12, 0.6, 1.8], ["fog-air", 62.30, 0.4, 1.6, 1], ["snuff", 62.45, 0.6, 0.8], ["yo-breath", 63.30, 0.3, 0.6],
];
const SFX3 = [   // shots 36-58 (SHOT-SPEC-P3)
  ["er-ford-plunge", 63.90, 0.8, 1.8, "p0"], ["yo-frost", 64.95, 0.6, 1.5], ["heartbeat", 65.90, 0.7, 0.8], ["wl-breath", 66.25, 0.5, 1.5], ["fog-air", 67.40, 0.4, 1.9, 1], ["yo-breath", 68.10, 0.35, 1.5], ["mp-rustle", 69.00, 0.4, 1.0],
  ["door-creak", 70.20, 0.5, 1.5, 0, ST(-3)], ["yo-frost", 70.92, 0.9, 1.5], ["grab", 71.00, 1.0, 0.6],
  ["grab", 72.30, 0.5, 0.6, 1], ["grab", 73.00, 0.5, 0.6, 2], ["grab", 73.70, 0.5, 0.6, 3], ["mp-rustle", 72.05, 0.7, 1.5],      // "grab x3" has no anchors in the spec: spread over shot 41
  ["wl-breath", 74.40, 0.5, 1.5], ["mp-rustle", 74.50, 0.5, 1.5], ["yo-frost", 75.98, 0.6, 1.2], ["dr-breath", 76.10, 0.7, 2.0], ["mp-rustle", 76.55, 0.8, 1.5],
  ["hooves-gallop", 77.80, 1.0, 1.0], ["er-ford-plunge", 78.95, 0.8, 1.5, "p1"], ["yo-frost", 79.25, 0.4, 1.0],
  ["tk-bolo-swing", 79.80, 0.5, 1.2, 0, ST(-5)], ["tk-bolo-swing", 80.09, 0.5, 1.2, 0, ST(-5)], ["tk-bolo-swing", 80.50, 0.5, 1.2, 0, ST(-5)], ["branch-snap", 80.09, 0.8, 0.5],
  ["er-horse-rear", 81.05, 0.8, 1.2, "p1"], ["fog-air", 81.90, 0.5, 1.0, 1], ["er-horse-rear", 82.40, 0.5, 1.2, "p1"], ["wl-breath", 84.40, 0.5, 1.5],
  ["er-horse-walk", 90.40, 0.7, 2.0], ["dog-bark", 90.70, 0.35, 1.0], ["wood-door-creak", 90.85, 0.4, 2.0], ["kr-breath-wet", 91.10, 0.6, 1.5], ["mp-rustle", 91.50, 0.5, 1.5], ["step-grass", 91.50, 0.35, 0.4],
  ["dr-breath", 93.55, 0.7, 2.0], ["yo-frost", 96.05, 0.25, 1.0], ["yo-breath", 100.80, 0.25, 1.5, 0, "pan=stereo|c0=c0|c1=0.15*c0,"], ["yo-frost", 102.45, 0.25, 1.0], ["yo-breath", 104.10, 0.35, 1.5],
];
for (const [id, t, g, len, k = 0, ex = ""] of [...PART1, ...SFX2, ...SFX3]) one(id, t, g, len, k, ex);
lp("hooves-gallop", 78.70, 79.74, 0.9, 0.05, 0.05);          // shot 45: the library hoof loop (0.3 s hit = the stride)
lp("bus-heart", 86.40, 88.20, 0.4, 0.2, 0.1); lp("bus-heart", 88.20, 88.20 + 1.88 * 0.8, 0.4, 0.1, 0.4, 0, "atempo=0.8,");   // slowing
// one faint treble voice of the daughters (er-m05, from its start) over the chase, shot 50: gain 0.15, 86.75 - 88.75
add(find(MUS, "music", "er-m05"), 86.75, 0.15, "atrim=0:2.0,afade=t=in:d=0.3,afade=t=out:st=1.5:d=0.5,");
const k = ins.length / 2;
// full silence windows (whole mix muted after the loudnorm): none needed (shot 55 / 56: the pieces and beds end before them); add [from, to] here
const MUTE = [];
const mute = MUTE.map(([a, b]) => `volume=enable='between(t,${a},${b})':volume=0`);
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5${mute.length ? "," + mute.join(",") : ""}[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath], { maxBuffer: 1 << 26 });
console.log("mix", mixPath, `${DUR.toFixed(2)} s`, "inputs", k, "windows", WIN.map((w) => w.join(" ")).join(" | "), missing.length ? "MISSING: " + missing.join(",") : "all sounds present");
