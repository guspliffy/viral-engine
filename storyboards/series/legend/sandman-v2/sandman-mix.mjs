// Sound mix for The Sandman v2: voices + the lullaby he builds + horror score + real sounds -> out/legend-sandman-v2/mix.wav (1x board clock).
//   python3 storyboards/series/legend/sandman-v2/make-timing.py                 (voices -> out/legend-sandman-v2/vo)
//   python3 storyboards/series/legend/sandman-v2/sound/lullaby.py               (only when timing.json moved: the lullaby is laid on its beats)
//   node storyboards/series/legend/sandman-v2/sandman-mix.mjs [out/legend-sandman-v2/mix.wav]
// Every cue is typed as [shot, seconds after its start], by a framing, a word or a clock stroke, so a new timing.json moves it along.
// LEVELS ARE MEASURED, never guessed: sfx are set by their peak (dBFS), music and beds by their mean, voices by loudness.
// The idea: he builds the false morning out of SOUND too. s2-l-* = the lullaby from notes (sound/lullaby.py), one stem per fake; s2-m-* = horror cues,
// s2-* = effects (engine/soundgen/recipes-sandman-v2.json). Nothing from the old game library (assets/sfx/catalog.json is not even opened).
import { readFileSync, mkdirSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
const D = new URL(".", import.meta.url).pathname;
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8"));
const OUT = "out/legend-sandman-v2", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => (SH[n].framings?.find((f) => f[0] === k)?.[1] ?? SH[n].t0) + s;
const W = (id, word, s = 0) => { const w = TJ.lines[id].words.find((v) => v[0].toLowerCase().startsWith(word.toLowerCase())); if (!w) throw new Error(`${id}: no word ${word}`); return w[1] + s; };
const BLACK = TJ.black ?? DUR;
const man = (p) => JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("assets/music/ai/manifest.json"), SFX = man("assets/sfx/ai/manifest.json"), missing = new Set();
const find = (id, k = 0) => {
  if (id.startsWith("nature/")) return `assets/sfx/${id}-${k + 1}.ogg`;   // real field recordings (CC0)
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
const MUM = [1.0, "equalizer=f=210:t=q:w=1:g=2,equalizer=f=5200:t=q:w=1.4:g=1.5,"];                // the borrowed voice and the real one: the SAME warm close sound (2, 14, 26)
const VOX = {
  N: [0.8, ""], M: [1.4, ""], E: [1.6, ""], V: MUM,
  L05: [2.4, ""], L11: [2.0, ""], L12: [2.2, ""],
  L21: [1.8, "equalizer=f=280:t=q:w=1:g=4,equalizer=f=3400:t=q:w=1.2:g=-2,"],                       // thin shout: a little body
  L24: [2.4, "equalizer=f=520:t=q:w=1.3:g=2.5,highpass=f=170,aecho=0.92:0.7:19|31|47:0.20|0.14|0.09,"], // Emil's voice out of HIS mouth: a hair of the hollow it comes from
  L25: [1.6, "equalizer=f=3000:t=q:w=0.9:g=4,equalizer=f=6500:t=q:w=1.2:g=2.5,"],                   // dull take: gently lifted
  L30: [2.4, ""], L31: [1.8, ""],
};
for (const id of ORDER) {
  const p = `${OUT}/vo/${id}.wav`, [db, ex] = VOX[id] ?? VOX[LINE[id].spk] ?? [0, ""];
  const m = level(p, "highpass=f=80,silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,");
  add(p, LINE[id].at, `highpass=f=80,${ex}volume=${(-19.5 + db - m.mean).toFixed(2)}dB,alimiter=limit=0.92:level=false`);
}
const NV = ins.length / 2;
// ---- music: mean level in dBFS; it steps back under every line (soft ramps, no jumps)
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a - 0.2 && l.at < b + 0.2).map((l) => `min(clip((t-${(l.at - a - 0.14).toFixed(2)})/0.12,0,1),clip((${(l.end - a + 0.22).toFixed(2)}-t)/0.22,0,1))`);
const M = (id, a, b, { db = -24, dip = 7, fi = 0.3, fo = 0.4, take = 0, skip = 0, pre = "" } = {}) => {
  const file = find(id, take); if (!file || b <= a) return; const len = b - a, L = dur(file), sp = speech(a, b), m = level(file, pre, skip, Math.min(len, L - skip)), g = lin(db - m.mean);
  add(file, a, `${skip ? `atrim=start=${skip},asetpts=PTS-STARTPTS,` : ""}${pre}${len > L - skip + 0.05 ? "aloop=loop=-1:size=2e9," : ""}atrim=0:${len.toFixed(3)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume='${sp.length ? `${g.toFixed(4)}*(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${sp.join("+")}))` : g.toFixed(4)}':eval=frame`);
  rows.push(["MUSIC " + id, `${a.toFixed(2)}-${b.toFixed(2)}`, `${db} dB${len > L - skip + 0.05 ? `  LOOPS (${(L - skip).toFixed(1)} s for ${len.toFixed(1)})` : ""}`]);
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
// ---- short names for the sounds
const LUL = JSON.parse(readFileSync(D + "sound/lullaby.json", "utf8")).stems, ST = TJ.strokes, STOP = F(12, "B"), LAST = ST[ST.length - 1];
const lul = (k, db, dip, { b = 1e9, fo = 0.05, pre = "" } = {}) => { const q = LUL["s2-l-" + k]; if (q) M("s2-l-" + k, q.at, Math.min(q.at + q.dur, b), { db, dip, fi: 0.005, fo, pre }); };
const sand = (a, b, db, o = {}) => bed("s2-sand", a, b, db, { fi: 0.25, fo: 0.25, pre: "highpass=f=700,", ...o });
const beak = (t, db, k = 0, slow = [0.82, 0.7, 0.92][k % 3]) => one("s2-beak", t, db, 0.16, { take: [0, 2, 1, 4, 5][k % 5], fo: 0.06, pre: rate(slow) });   // slower = a bigger beak
const mar = (t, db, k = 0, len = 0.6) => one("s2-marble", t, db, len, { take: k, fo: 0.2 });
const roll = (t, db, k = 0, len = 1.6, pre = "") => one("s2-marbles", t, db, len, { take: k, fo: 0.4, pre });
// the takes a sound classifier heard as what they should be
const NECK = [0, 3, 5, 4, 2], neck = (t, db, k = 0, len = 0.9) => one("s2-neck", t, db, len, { take: NECK[k % 5], fo: 0.12, pre: "highpass=f=130," });
const CL = [["sack-bulge", 1], ["sack-bulge", 0], ["sack-bulge", 2], ["vl-cloth-throw", 1], ["s2-sack", 2], ["vl-cloth-throw", 3], ["s2-sack", 3]];
const cloth = (t, db, k = 0, len = 0.7) => { const [id, take] = CL[k % 7]; one(id, t, db, len, { take, fo: 0.25, pre: "highpass=f=110," }); };
const cord = (t, db, k = 0) => one("s2-string", t, db, 0.8, { take: [4, 2, 0][k % 3], fo: 0.15 });
const sheet = (t, db, k = 0, len = 0.8) => one("s2-sheet", t, db, len, { take: k, fo: 0.3 });
const burst = (t, db, k = 0) => one("s2-sand-burst", t, db, 0.9, { take: 1 + (k % 2), fo: 0.4, pre: "highpass=f=500," });
const FL = [["ax-creak", 1], ["s2-floor", 3], ["s2-floor", 2], ["ax-creak", 0]], floor = (t, db, k = 0) => { const [id, take] = FL[k % 4]; one(id, t, db, 1.1, { take, fo: 0.3 }); };
const heart = (a, b, step, db) => { for (let t = a, i = 0; t < b; t += step, i++) one("bus-heart", t, db + i * 0.8, 0.6, { pre: "lowpass=f=260,", take: 0 }); };
// pitch: a slower file sounds lower and rings longer (r = playback rate)
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`;
// one good low strike: the gong of a longcase clock (E, C and a wrong G flat in it) + the hammer of a wall clock (C7) for small speakers
const strike = (t, db, len = 1.5, pre = "", fo = 0.6) => { one("s2-strike", t, db, len, { take: 1, fo, pre: "highpass=f=60," + pre + rate(1.012) }); one("clock-strike", t, db - 5, Math.min(len, 0.66), { take: 2, fo: 0.3, pre: pre + rate(0.986) }); };
const tick = (t, db, k = 0) => one("ax-clock", t, db, 0.22, { take: k % 2, fo: 0.08, pre: "highpass=f=300," });
const ticks = (a, b, db, step = 0.5) => { for (let t = a, i = 0; t < b - 0.05; t += step, i++) tick(t, db - (i % 2) * 2.5, i); };

// ==== ROOM: never digital silence, except the second after the last stroke (21C), where there is really nothing
const NIL = F(21, "C", 0.02), NIL1 = NIL + 1.0;
bed("cl-room", 0, NIL, -50, { fi: 0.03, fo: 0.12 }); bed("cl-room", NIL1, DUR, -50, { fi: 0.05, fo: 0.02 });

// ==== THE SAND: it hisses while he is in the room
sand(0, S(2), -31, { fi: 0.02 }); sand(F(1, "B"), S(2, 0.1), -34, { take: 1, fi: 0.1 });          // 1B: the strings stop, only his sand is left
sand(S(2), F(3, "B"), -34); sand(F(3, "B", -0.1), S(4), -27, { take: 1, fi: 0.1 });                 // 3B: it runs out of the two hollows
burst(W("L04", "first"), -15);
sand(S(4), F(5, "B", -0.35), -33, { fo: 0.3 });                                                     // he turns his head to the clock and listens: it stops
sand(S(6), S(8, 0.4), -39, { fo: 0.8 });                                                            // 8: he catches it in his hand, gone
one("hs-salt-grains", F(12, "B", 1.0), -24, 0.18, { fo: 0.06, pre: "highpass=f=1500," });          // one grain after the orchestra is gone
burst(S(13, 0.02), -13, 1); sand(S(13, 0.1), S(14), -31);
sand(S(14), W("L13", "dark", 0.3), -35, { take: 1, fo: 0.05 });                                     // it stops: he spins round
sand(S(15), S(17), -31); sand(S(17), S(20), -41, { take: 1, pre: "highpass=f=500,lowpass=f=2600," }); // from inside the sack: far and dull
sand(S(20), F(21, "C"), -35, { fo: 0.1 });
sand(NIL1, S(22, 0.1), -24, { take: 1, fi: 0.03 }); burst(NIL1, -14); // his sand is back
sand(S(22), S(24), -34, { fo: 0.4 }); sand(S(24), S(25), -34); sand(S(25), S(26), -27, { take: 1, fi: 1.2, fo: 0.06 });

// ==== THE CLOCK
ticks(S(2, 0.1), F(3, "A"), -36, 0.62); ticks(S(4, 0.1), S(5), -33, 0.62); ticks(S(5, 0.05), F(5, "B"), -28, 0.62); ticks(F(5, "B", 0.05), S(6), -13, 0.46);
ticks(S(6, 0.1), S(9), -35, 0.62);
one("s2-wheel", S(9, 0.03), -10, 1.18, { fo: 0.15 }); one("s2-wheel", S(9, 0.03), -14, 1.18, { take: 1, fo: 0.15 }); one("s2-spring", S(9, 1.16), -17, 0.5, { fo: 0.2 });   // the wheel dragged round to seven, the hammer let go
// the strokes: gentle in the false morning, then the pulse of the rescue, louder every few strokes; from inside the sack far off
const inSack = (t) => t >= S(17) - 0.02 && t < S(20) - 0.02, talk = (t) => ORDER.some((id) => t > LINE[id].at - 0.35 && t < LINE[id].end - 0.05);
ST.forEach((t, i) => {
  if (i < 7) return strike(t, i === 6 ? -9 : -14, 1.6);
  const u = (i - 7) / (ST.length - 8), last = i === ST.length - 1;
  strike(t, last ? -5 : inSack(t) ? -13 + 2 * u : -10 + 4 * u - (talk(t) ? 3 : 0), last ? 0.82 : 1.5, inSack(t) ? "lowpass=f=900," : "", last ? 0.3 : 0.6);
});

// ==== PART A
neck(0.02, -13, 0); sheet(S(1, 0.34), -24, 0, 0.5); neck(W("L01", "takes", 0.12), -19, 1);           // he unfolds under the beams; a fingertip on her lashes
neck(F(1, "B", 0.03), -17, 2, 0.24);                                                               // the jaw drops
one("s2-scared", S(2, 0.05), -24, 0.9); neck(S(2, 0.7), -20, 3); one("s2-scared", F(2, "B", 0.75), -25, 0.9, { take: 1 });
[[0.12, -12], [0.42, -15], [0.86, -12], [1.12, -16], [1.2, -10], [1.62, -15], [2.05, -12], [2.4, -15]].forEach(([s, db], i) => beak(S(3, s), db, i));   // three beaks, not together
neck(F(3, "B", 0.05), -17, 4);
sheet(S(4, 0.5), -25, 1); sheet(LINE.L05.end + 0.02, -17, 2);                                       // her hand comes over his eyes
sheet(W("L06", "shut"), -23, 3, 0.4); neck(E(4, -0.45), -19, 5);
one("s2-scared", S(5, 1.35), -23, 0.6, { take: 2 }); neck(F(5, "B", -0.38), -15, 0);                // his head turns away to the clock
floor(S(6, 0.33), -13, 0); floor(S(6, 1.23), -14, 1); one("s2-sleep", S(6, 0.05), -24, 2.2, { take: 1, fo: 0.6 });
one("s2-lid", S(7, 0.12), -20, 0.4, { take: 1 }); cloth(S(7, 0.5), -29, 0);
bed("s2-larks", F(7, "B", 0.25), STOP, -29, { fi: 0.08, fo: 0.03 }); beak(F(7, "B", 0.24), -20, 3); beak(F(7, "B", 0.4), -23, 5); beak(F(7, "B", 1.3), -24, 1);   // beaks that sing like larks
bed("s2-larks", F(7, "B", 0.5), STOP, -35, { take: 1, fi: 0.3, fo: 0.03 });
sheet(S(8, 0.32), -17, 4, 1.1); cloth(S(8, 0.4), -26, 1, 0.9);                                       // the sleeve over her lids
one("hs-salt-grains", S(10, 2.35), -17, 0.14, { fo: 0.05, pre: "highpass=f=1500," }); one("s2-scared", S(10, 2.5), -20, 0.5, { take: 3 }); sheet(S(10, 3.25), -24, 5, 0.5);
sheet(S(11, 0.35), -22, 6); one("s2-happy", S(12, 0.12), -17, 0.5, { take: 4 });
neck(F(12, "B", 0.45), -21, 1);                                                                     // everything has stopped; only his neck
// 13: the lantern, two lights, the sack
one("s2-lid", S(13, 0.1), -12, 0.4); one("bs-snuff", S(13, 0.12), -15, 0.6);
one("s2-ring", S(13, 0.3), -19, 1.3, { fo: 0.6 }); one("s2-ring", S(13, 0.42), -22, 1.2, { take: 1, fo: 0.6 });   // two small lights fly: only a thin glassy ring
cloth(S(13, 0.86), -17, 2, 0.4); mar(F(13, "B", 0.35), -9, 0); mar(F(13, "B", 0.47), -11, 1); roll(F(13, "B", 0.5), -21, 0, 1.0); cord(F(13, "B", 0.9), -11, 0);
roll(F(13, "B", 1.4), -26, 1, 0.8);
sheet(S(14, 0.1), -20, 7); one("s2-scared", W("L13", "dark", -0.1), -22, 0.5, { take: 4 });
cloth(W("L13", "dark", 0.36), -11, 3, 0.5); neck(W("L13", "dark", 0.38), -9, 6);                    // he spins round
one("s2-scared", S(14, 3.1), -26, 0.7, { take: 0 }); neck(S(15, 0.04), -16, 2, 0.24); one("s2-scared", LINE.L14.end + 0.02, -25, 0.6, { take: 5 });
sheet(S(16, 0.45), -21, 0, 1.0); sheet(S(16, 1.3), -22, 2); cloth(W("L15", "So", -0.15), -20, 4, 0.6); cord(W("L15", "reached", -0.02), -13, 1); roll(W("L15", "in", 0.12), -18, 1, 0.9);
// ==== PART B: inside the sack
roll(S(17, 0.02), -18, 2, 1.3); one("s2-roll", S(17, 0.35), -19, 1.0); one("s2-ring", S(17, 0.68), -20, 1.2, { take: 1, fo: 0.7 });   // we fall into the eye
cloth(F(17, "B", 0.02), -17, 5, 0.9); mar(F(17, "B", 0.7), -21, 2); mar(F(17, "B", 1.1), -23, 3); roll(F(17, "B", 1.3), -24, 0, 1.0);
[0.36, 0.55, 0.72].forEach((s, i) => mar(LINE.L17.end + s - 0.1, -14 - i, 4 + i)); roll(LINE.L17.end + 0.35, -20, 1, 1.4);              // a hundred eyes follow the waving hand
cloth(S(19, 0.18), -14, 6, 0.6); mar(S(19, 0.42), -12, 7); one("s2-roll", S(19, 0.5), -22, 0.7, { take: 1 }); cloth(S(19, 1.9), -23, 0, 0.7);
sheet(S(20, 0.1), -21, 1, 0.7); one("s2-happy", S(20, 0.98), -12, 0.6, { take: 2 });                              // one brown eye pops open: joy
roll(S(21, 0.05), -17, 2, 1.0); cloth(S(21, 0.12), -20, 1, 0.8); mar(S(21, 0.75), -16, 2); one("s2-roll", S(21, 0.8), -19, 0.8, { take: 2 });
neck(S(22, -0.2), -13, 7, 0.4);
cloth(S(22, 0.12), -6, 2, 0.6); cord(S(22, 0.16), -10, 2); roll(S(22, 0.15), -11, 0, 1.2); cloth(S(22, 0.62), -5, 4, 0.6); cord(S(22, 0.66), -9, 3); roll(S(22, 0.7), -10, 1, 1.0);
one("s2-tear", S(22, 1.03), -5, 0.8, { take: 2, fo: 0.2 }); floor(S(22, 1.2), -13, 2); mar(S(22, 1.3), -14, 5); mar(S(22, 1.5), -17, 6);
heart(S(23, 0.05), E(23, -0.1), 0.66, -13); mar(S(23, 0.12), -20, 3); one("s2-roll", S(23, 0.1), -25, 0.6); one("s2-ring", W("L23", "be", 0.05), -26, 1.0, { fo: 0.6 });
cloth(S(24, 0.02), -11, 5, 0.8); roll(S(24, 0.18), -14, 2, 1.2); mar(S(24, 0.62), -13, 4); one("s2-roll", S(24, 0.55), -20, 0.8, { take: 1 }); floor(S(24, 1.2), -13, 3);
one("s2-scared", S(25, 0.05), -23, 0.6, { take: 1 }); sheet(F(25, "A") + W("L24", "gone", 0.05) - S(25), -24, 3, 0.5);
neck(S(25, 2.35), -14, 1); neck(S(25, 2.9), -12, 4); heart(S(25, 1.2), S(26, -0.2), 0.62, -17);
// ==== THE REAL MORNING: no sand, real birds, a clock that runs, a cart, a far bell, her skirt
bed("nature/birds", LINE.L25.end - 0.1, S(30), -31, { fi: 1.6, fo: 0.5 }); bed("nature/birds", S(30, -0.4), S(31), -42, { take: 1, fi: 0.3, fo: 0.3 });   // a real recording: only the false birds are made
ticks(S(26, 0.25), S(31, -0.2), -25, 1.0); one("s2-scared", S(26, 0.1), -21, 0.9, { take: 6 });
floor(S(27, 0.1), -24, 1); one("s2-skirt", S(27, 0.35), -18, 0.8, { take: 3, fo: 0.3 }); one("s2-skirt", S(27, 0.95), -20, 0.6, { take: 2, fo: 0.3 }); sheet(W("L26", "open"), -21, 5, 1.0); one("s2-scared", W("L26", "eyes"), -27, 0.5, { take: 2 });
one("kr-church-bell", S(28, 0.75), -27, 2.9, { take: 2, fo: 1.6, pre: rate(0.5) }); one("kr-church-bell", S(29, 0.02), -26, 2.9, { take: 2, fo: 1.6, pre: rate(0.5) });   // far off: C and F, in tune with the lullaby
one("s2-skirt", S(29, 0.15), -23, 1.0, { take: 1 }); sheet(S(29, 0.7), -26, 6);
// ==== THE LAST PICTURE
bed("s2-larks", S(31), F(31, "B", 0.5), -25, { fi: 0.05, fo: 0.04 }); bed("s2-larks", S(31, 0.2), F(31, "B", 0.45), -31, { take: 1, fi: 0.05, fo: 0.04 });   // they sing, and stop all at once
sand(F(31, "B", 0.5), DUR, -29, { fi: 1.0, fo: 0.01 });
[0.7, 1.0, 1.25].forEach((s, i) => { neck(F(31, "B", s), -12 + i, [0, 6, 3][i], 0.45); one("s2-sheet", F(31, "B", s), -26, 0.4, { take: i }); });
neck(F(31, "B", 1.75), -10, 4); neck(F(31, "B", 2.15), -9, 7); beak(F(31, "B", 1.72), -14, 2);
const CLICK = DUR - 0.17; beak(CLICK, -2, 0, 0.72); one("bone-clack-earth", CLICK, -8, 0.13, { take: 6, fo: 0.05 });                                                        // the beak = the end of the film

// ==== SCORE. PH: small speakers play nothing under ~150 Hz, so the low strings are lifted where their bow scrapes
const PH = "highpass=f=62,equalizer=f=900:t=q:w=0.45:g=6,";
M("s2-m-open", 0, F(1, "B", 0.03), { db: -16, dip: 6.5, fi: 0.004, fo: 0.05, skip: 4.95, pre: PH });      // at full force from the first frame ...
M("s2-m-rise", 0, F(1, "B", 0.03), { db: -23, dip: 8, fi: 0.004, fo: 0.05, skip: 9.7, pre: "highpass=f=400," }); // ... with a scraped cluster on top; stops dead: a mother speaks
M("s2-m-creep", S(2, -0.05), S(4), { db: -18, dip: 2.5, fi: 0.4, fo: 0.6, skip: 1.2, pre: PH });
one("s2-m-open", F(3, "B", -0.02), -12, 1.7, { take: 1, skip: 4.8, fo: 0.9, pre: PH });                // the two hollows
M("s2-m-creep", S(4, -0.2), S(5, 0.2), { db: -21, dip: 3, fi: 0.5, fo: 0.5, skip: 8.6, pre: PH });
M("s2-m-lash", S(5), F(5, "B", 0.02), { db: -22, dip: 6, fi: 0.3, fo: 0.04, skip: 5.55 }); M("s2-m-rise", S(5, 0.3), F(5, "B", 0.02), { db: -22, dip: 6, fi: 0.5, fo: 0.03, skip: 5.4, pre: PH }); // up to the turn of his head, then only the clock
// the false morning: one stem per fake, and under all of them the wrong low string. Cut dead when Emil sees him
lul("pluck", -24, 4); lul("strings", -26, 6); lul("flute", -26, 6); lul("bells", -28, 5); lul("tutti", -15, 6.5, { b: STOP }); lul("wrong", -23, 4, { b: STOP, pre: "equalizer=f=420:t=q:w=0.8:g=5," });
one("s2-m-tug", S(13, 0.0), -7, 1.0, { fo: 0.7, pre: PH });                                          // the light goes out
M("s2-m-scrape", S(13, 0.3), W("L13", "dark", 0.36), { db: -22, dip: 6, fi: 0.4, fo: 0.04, skip: 1.6, pre: PH });
one("s2-m-tug", W("L13", "dark", 0.37), -9, 0.9, { take: 1, fo: 0.6, pre: PH });                      // he spins round
M("s2-m-lash", S(15, -0.4), S(16, 0.3), { db: -25, dip: 6, fi: 0.3, fo: 0.6, skip: 4 }); M("s2-m-scrape", S(16), S(17, 0.1), { db: -23, dip: 6, fi: 0.4, fo: 0.3, skip: 8, pre: PH });
M("s2-m-glass", S(17, 0.3), S(20, 0.1), { db: -23, dip: 5, fi: 0.5, fo: 0.4, skip: 0.2 });
lul("chord", -17, 6, { b: W("L21", "Shut", 0.03) });
M("s2-m-tug", S(22), S(23, 0.05), { db: -13, dip: 3, fi: 0.004, fo: 0.08, pre: PH }); M("s2-m-tug", S(22, 0.62), S(23, 0.05), { db: -16, dip: 3, fi: 0.004, fo: 0.08, take: 1, skip: 8, pre: PH });
M("s2-m-held", S(23), S(24, 0.1), { db: -27, dip: 7, fi: 0.1, fo: 0.3 });
M("s2-m-sink", S(24, -0.1), S(25, 0.4), { db: -18, dip: 5, fi: 0.1, fo: 0.6, skip: 0.8, pre: PH });
const FACE = S(25, 2.9);                                                                             // the camera arrives at his mouth: the top of the rise
M("s2-m-rise", S(25, 0.3), S(26), { db: -16, dip: 8, fi: 0.5, fo: 0.02, take: 1, skip: 7.2 - (FACE - S(25, 0.3)), pre: PH }); M("s2-m-beak", FACE - 0.1, S(26), { db: -15, dip: 5, fi: 0.1, fo: 0.02, take: 1, skip: 3.4, pre: PH });
lul("real", -24, 5);
lul("coda", -17, 4, { b: CLICK - 0.015, fo: 0.01 }); M("s2-m-beak", F(31, "B", 0.6), CLICK - 0.015, { db: -17, dip: 5, fi: 0.8, fo: 0.01, skip: 0.9, pre: PH }); M("s2-m-beak", F(31, "B", 0.6), CLICK - 0.015, { db: -17, dip: 5, fi: 0.8, fo: 0.01, take: 1, skip: 1.2, pre: PH });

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
const pk = (a, t0, t1) => { let v = 0; for (let i = Math.round(t0 * SR); i < Math.min(a.length, Math.round(t1 * SR)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
console.log("per shot (framing): level / peak:", TJ.shots.flatMap((s) => (s.framings ?? [["", s.t0, s.t1]]).map(([k, a, b]) => `${s.shot}${k} ${rms(full, a, b).toFixed(0)}/${pk(full, a, b).toFixed(0)}`)).join("  "));
const q = []; for (let t = 0; t + 0.25 <= DUR; t += 0.25) { const v = rms(full, t, t + 0.25); if (v < -48) q.push(`${t.toFixed(2)}:${v.toFixed(0)}`); }
console.log("quarter seconds under -48 dBFS (wanted: only 21C):", q.join(" ") || "none", "| the silence in 21C:", rms(full, NIL + 0.05, NIL1 - 0.02).toFixed(0), "| last 0.15 s:", rms(full, DUR - 0.15, DUR).toFixed(1));
if (rows.some((r) => String(r[2]).includes("LOOPS"))) console.log("NOTE: a music file loops, see above");
