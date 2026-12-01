// The sound mix for mp-draft1: voices (times from mp.mjs) + library orchestral beds (assets/music/ai, no new music, no synth, no hum,
// no drone bed) + the generated takes of engine/soundgen/recipes-mano.json (mp-tile-tap, mp-purr, mp-scratch, mp-meow, mp-rustle,
// mp-fringe) + library sfx.   node storyboards/series/legend/mano-peluda/mp-mix.mjs out/legend-mano/mix.wav
// Score map (SHOTS.md): 0-10.5 s soft pizzicato strings + a timpani heartbeat under the fingertip taps (tk tk on tile = the walk);
// one low orchestral note on "La Mano Peluda"; beats 3-4 creeping pizzicato + clarinet; beat 5 rising tremolo strings; beat 6 almost
// silence, a very soft minor celesta lullaby and the purr; beat 7 ALL SOUND OUT after "stopped"; beats 8-10 the crescendo (strings,
// horns, timpani roll); beat 11 the release chord; beat 12 silence + purr; beat 13 the scratch and the meow first, a thin high violin;
// beats 14-15 the orchestral swell, ALL SOUND OUT 0.6 s before "Unless...", one dark hit on "with you" cut by the hard cut.
// Every bed ducks under the voice. Jonny judges all of it by ear.
import { readFileSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { LINE, DUR, BEAT, TIMELINE, TAPS, LATE_TAPS, TICKS, DRUM_HITS, WDt as w, WEt as we } from "./mp.mjs";
const OUT = "out/legend-mano", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const man = (d) => { const p = `assets/${d}/ai/manifest.json`; return existsSync(p) ? JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds : []; };
const MUS = man("music"), SFX = man("sfx"), missing = [];
const pick = (arr, dir, id, k = 0) => { const m = arr.find((s) => s.id === id); if (m && m.files.length) return `assets/${dir}/ai/${m.files[k % m.files.length]}`; missing.push(id); return null; };
const STAT = new Map();
const stat = (file) => { if (!STAT.has(file)) { const o = spawnSync("ffmpeg", ["-v", "info", "-i", file, "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8" }).stderr; STAT.set(file, { mean: +(/mean_volume: (-?[\d.]+)/.exec(o)?.[1] ?? -20), max: +(/max_volume: (-?[\d.]+)/.exec(o)?.[1] ?? -1) }); } return STAT.get(file); };
// levels in dB: { pk } = peak level as played, a number = mean level (beds). The voice sits at about -15 mean / -2 peak.
const gn = (file, spec) => { if (!file) return 0; const q = stat(file), db = typeof spec === "number" ? spec - q.mean : spec.pk - q.max; return +(10 ** (db / 20)).toFixed(4); };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const at = (id) => LINE[id].at, en = (id) => LINE[id].end, B = (n) => BEAT[n], S = (id) => TIMELINE.find((s) => s.id === id).at;
// ALL SOUND OUT: no cue may sound inside a stop window (the voice still does); a cue that runs into one is cut at its start (60 ms fade)
const STOPS = [[we("L07", "stopped") + 0.05, B(8).at - 0.06], [w("L15", "unless") - 0.6, w("L15", "with") - 0.03]];
const room = (t0, len) => { let L = len; for (const [a, b] of STOPS) { if (t0 >= a && t0 < b) return 0; if (t0 < a && t0 + L > a) L = a - t0; } return L; };
const once = (file, t0, gain, len, fo = 0.3, fi = 0.004) => { const L = room(t0, len); if (!file || L < 0.05) return; const cut = L < len - 1e-6; add(file, t0, gain, `atrim=0:${L.toFixed(3)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, L - (cut ? 0.06 : fo)).toFixed(3)}:d=${Math.min(cut ? 0.06 : fo, L)},`); };
const voice = (ln) => {
  const fl = `${OUT}/vo/${ln.id}.wav`; if (!existsSync(fl)) { missing.push(ln.id); return; }
  if (!ln.cuts.length) { add(fl, ln.at, 1.0); return; }
  let pos = 0, o = 0; const segs = [...ln.cuts.map(([a, b]) => [a, b]), [1e9, 1e9]];
  for (const [a, b] of segs) { add(fl, ln.at + o, 1.0, `atrim=${pos}${a < 1e8 ? ":" + a : ""},asetpts=PTS-STARTPTS,`); o += (a < 1e8 ? a : 0) - pos; pos = b; }
};
for (const ln of Object.values(LINE)) voice(ln);
// ducking: -depth dB from 0.12 s before a line until 0.4 s after it
const WIN = Object.values(LINE).map((l) => [l.at, l.end]);
const duck = (a, b, depth) => { const g = 10 ** (-depth / 20), tm = WIN.filter(([x, y]) => y + 0.4 > a && x - 0.12 < b).map(([x, y]) => `clip((t-${(x - 0.12).toFixed(3)})/0.12,0,1)*clip((${(y + 0.4).toFixed(3)}-t)/0.4,0,1)`); return tm.length ? `,volume=eval=frame:volume='1-${(1 - g).toFixed(3)}*min(1,${tm.join("+")})'` : ""; };
const bed = (file, a, b, db, o = {}) => {
  if (!file) return; const len = room(a, b - a); if (len < 0.1) return; const cutS = len < b - a - 1e-6, fi = o.fi ?? 0.5, fo = cutS ? 0.06 : (o.fo ?? 0.5), off = o.off ?? 0;
  ins.push("-i", file); const i = ins.length / 2 - 1, src = o.loop ? `aloop=loop=-1:size=2e9,atrim=0:${len.toFixed(3)}` : `atrim=${off}:${(off + len).toFixed(3)},asetpts=PTS-STARTPTS`;
  f.push(`[${i}:a]${src},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume=${gn(file, db)},adelay=${Math.round(Math.max(0, a) * 1000)}:all=1${o.duck === 0 ? "" : duck(a, a + len, o.duck ?? 7)}[a${i}]`);
};
const pk = (file, db, t, len, fo, fi) => once(file, t, gn(file, { pk: db }), len, fo, fi);
// a sting: the file's onset (~1.0 s in for the hit takes) lands on t
const sting = (file, t, db, len, fo = 1.0, skip = 0.8, onset = 1.0) => { const t0 = t - (onset - skip), L = room(t0, len); if (!file || L < 0.05) return; add(file, t0, gn(file, { pk: db }), `atrim=${skip}:${(skip + L).toFixed(2)},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st=${Math.max(0, L - fo).toFixed(2)}:d=${Math.min(fo, L)},`); };
const M = (id, k = 0) => pick(MUS, "music", id, k), F = (id, k = 0) => pick(SFX, "sfx", id, k);

// ================= 0-2 THE OPENING (0-10.5 s): pizzicato creeping + a soft timpani heartbeat under the taps; one low note on the name
bed(M("sd-pizz", 0), 0, B(3).at + 0.3, -30, { loop: true, fi: 0.05, fo: 0.6 });
bed(M("wl-pulse", 0), 0.4, B(3).at, -34, { fi: 1.0, fo: 0.6 });
TAPS.forEach((t, i) => pk(F("mp-tile-tap", i), t < B(2).at ? -21 - (i % 3) : -17, t, 0.35, 0.12, 0.001));
sting(M("wl-note", 0), w("L02", "la"), -20, 3.2, 1.6, 0.0, 0.0);
pk(F("mp-fringe", 0), -28, S("2b") + 0.2, 2.5, 0.8);
pk(F("dr-cloth-rasp", 0), -27, S("2c") + 0.3, 1.2, 0.4);
// ================= 3-4: creeping pizzicato + clarinet; the touch; his foot jerks away (a rustle)
bed(M("wl-creep", 0), B(3).at - 0.2, B(5).at + 0.2, -31, { loop: true, fi: 0.6, fo: 0.4 });
pk(F("mp-purr", 0), -36, B(3).at + 0.3, 2.6, 0.8, 0.5);
pk(F("mp-tile-tap", 3), -24, w("L04", "touched") + 0.05, 0.3, 0.1, 0.001);
pk(F("mp-rustle", 0), -24, S("4b") + 0.1, 1.2, 0.4);
// ================= 5: strings tremolo rising under the thief line
bed(M("sd-fire", 0), B(5).at, B(6).at + 0.2, -31, { fi: 0.8, fo: 0.8 });
pk(F("dr-cloth-rasp", 1), -28, S("5b") + 0.1, 1.0, 0.4);
// ================= 6 (calm): almost silence: a very soft minor celesta lullaby, the blanket pulled up, the purr
bed(M("sd-carol-minor", 0), B(6).at + 0.1, B(7).at, -34, { fi: 1.0, fo: 0.6, duck: 4 });
pk(F("mp-rustle", 1), -26, S("6a") + 0.4, 2.6, 0.8, 0.2);
pk(F("mp-purr", 1), -30, S("6a") + 1.2, 5.0, 1.2, 0.6);
// ================= 7: four nail tips tap in the dark slot ... ALL SOUND OUT after "stopped" (STOPS[0])
TICKS().forEach((t, i) => pk(F("mp-tile-tap", 4 + i), -20 - 2 * (i % 2), t, 0.3, 0.1, 0.001));   // on the four nail strikes
bed(M("wl-ticks", 0), B(7).at, we("L07", "stopped") + 0.05, -32, { loop: true, fi: 0.1, fo: 0.06 });
// ================= 8-10: the crescendo builds (strings + horns + timpani roll); his kick (rustle), the flip (rustle)
bed(M("wl-swell", 0), B(8).at, B(11).at + 0.2, -30, { fi: 0.25, fo: 0.5 });
pk(F("mp-rustle", 2), -22, S("8a") + 0.25, 1.6, 0.5);
pk(F("dr-mattress-creak", 0), -26, S("8a") + 0.4, 1.0, 0.4);
pk(F("mp-rustle", 0), -21, S("10a") + 0.2, 1.8, 0.5);
// ================= 11: the release: the hand feels the blanket, slides back (fringe swish, slow taps going away); the relief chord
pk(F("mp-rustle", 1), -28, S("11a") + 0.3, 1.4, 0.5);
bed(M("wl-relief", 0), w("L11", "slid") - 0.2, B(12).at + 1.0, -29, { fi: 0.4, fo: 0.9 });
pk(F("mp-fringe", 1), -26, S("11b") + 0.1, 2.2, 0.8);
LATE_TAPS.filter((q) => q.shot === "11b").forEach((q, i, a) => pk(F("mp-tile-tap", i + 2), -24 - 10 * i / Math.max(1, a.length - 1), q.t, 0.3, 0.1, 0.001));   // the steps going away
LATE_TAPS.filter((q) => q.shot === "8a").forEach((q, i) => pk(F("mp-tile-tap", i + 1), -30, q.t, 0.3, 0.1, 0.001));
// ================= 12: silence + the purr at her feet ("Safe.")
pk(F("mp-purr", 2), -30, B(12).at, 2.2, 0.6, 0.3);
// ================= 13: the scratch and the meow FIRST (0.4 s before the line), a thin high violin creeps in; her eyes snap open
pk(F("mp-scratch", 0), -16, at("L13") - 0.45, 2.6, 0.6, 0.01);
pk(F("mp-meow", 0), -18, at("L13") + 1.9, 1.2, 0.3, 0.01);
pk(F("mp-scratch", 1), -20, w("L13", "from") - 0.1, 1.6, 0.5, 0.01);
bed(M("cl-high", 0), B(13).at + 0.6, B(14).at + 0.4, -31, { fi: 0.8, fo: 0.5 });
// ================= 14-15: the lump shifts (rustle), the swell; ALL SOUND OUT 0.6 s before "Unless" (STOPS[1]); the hit on "with you", cut by the hard cut
pk(F("mp-rustle", 2), -23, S("14a") + 0.5, 2.0, 0.6, 0.2);
bed(M("cl-swell", 0), B(14).at - 0.1, DUR, -29, { fi: 0.6, fo: 0.06 });
pk(F("mp-rustle", 0), -27, S("15a") + 0.4, 2.2, 0.6, 0.3);
sting(M("wl-hit", 0), w("L15", "with") + 0.02, -12, 1.4, 0.4);
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5,atrim=0:${DUR.toFixed(2)},afade=t=out:st=${(DUR - 0.03).toFixed(2)}:d=0.03[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath], { maxBuffer: 1 << 26 });
console.log("mix", mixPath, "inputs", k, "dur", DUR, missing.length ? "MISSING: " + [...new Set(missing)].join(",") : "all sounds present");
