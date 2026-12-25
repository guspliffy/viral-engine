// Sound mix for "Who is crying?" (The Unquiet Grave redo), 25 Dec 2026: voices + own score (3 stems) + real recorded sounds -> out/legend-unquiet-grave-redo/mix.wav (1x board clock).
//   node storyboards/series/legend/unquiet-grave-redo/ugr-mix.mjs [out/legend-unquiet-grave-redo/mix.wav]
// Cues are typed as [shot, seconds after its start], [shot, framing, s] or by a word of a line, so a new timing.json moves them.
// LEVELS ARE MEASURED: sfx by peak (dBFS), beds by mean, voices by mean of the voiced part, music stems by the rules in the brief M1.
// Only recorded sounds of the per-film families (cg-, bs-, bus-, dr-, jg-, golem-, ...); nothing from the old game library, no hum, no whoosh.
// Every sfx file starts with a quiet lead-in: its onset is measured (-30 dB under its own peak) and cut off before the cue time.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
const D = new URL(".", import.meta.url).pathname;
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8"));
const OUT = "out/legend-unquiet-grave-redo", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => (SH[n].framings?.find((f) => f[0] === k)?.[1] ?? SH[n].t0) + s;
const W = (id, word, s = 0, k = 0, end = false) => { const ws = TJ.lines[id].words.filter((v) => v[0].toLowerCase().startsWith(word.toLowerCase())); if (!ws[k]) throw new Error(`${id}: no word ${word}`); return ws[k][end ? 2 : 1] + s; };
const man = (p) => JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds;
const SFX = man("assets/sfx/ai/manifest.json"), missing = new Set();
const find = (id, k = 0) => { const m = SFX.find((s) => s.id === id); if (!m || !m.files?.length) { missing.add(id); return null; } return (m.base || "assets/sfx/ai/") + m.files[k % m.files.length]; };
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 29 });
const lin = (d) => Math.pow(10, d / 20), dBv = (v) => 20 * Math.log10(Math.max(v, 1e-9)), lv = new Map(), ons = new Map();
const level = (file, pre, a = 0, len = 0) => {   // {peak, mean} in dBFS of the piece that will be heard, after its own filters
  const key = [file, pre, a, len].join("|"); if (lv.has(key)) return lv.get(key);
  const t = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...(a ? ["-ss", String(a)] : []), "-i", file, ...(len ? ["-t", String(len)] : []), "-af", `${pre}volumedetect`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const g = (k) => parseFloat((t.match(new RegExp(`${k}_volume: (-?[\\d.]+) dB`)) || [])[1] ?? "-30"), o = { peak: g("max"), mean: g("mean") }; lv.set(key, o); return o;
};
const pcmF = (p, sr, extra = []) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 29 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const onset = (file) => {   // first 8 ms window within 30 dB of the file's own peak, minus 4 ms
  if (ons.has(file)) return ons.get(file);
  const a = pcmF(file, 16000), w = 128; let pk = 0; for (const v of a) pk = Math.max(pk, Math.abs(v));
  let r = 0; for (let i = 0; i + w < a.length; i += 32) { let s = 0; for (let j = 0; j < w; j++) s += a[i + j] * a[i + j]; if (Math.sqrt(s / w) > pk * lin(-30)) { r = Math.max(0, i / 16000 - 0.004); break; } }
  ons.set(file, r); return r;
};
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) { const L = TJ.lines[id], d = dur(`${OUT}/vo/${id}.wav`); LINE[id] = { id, spk: L.who, at: L.at, end: Math.max(L.voEnd ?? 0, L.words.at(-1)[2]), wavEnd: L.at + d }; }
const ins = [], f = [], rows = [];
const add = (file, t0, chain) => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]aformat=channel_layouts=mono,${chain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
// ---- voices: every line at the same mean loudness of its voiced part, plus what the scene asks for (dB, extra filter)
const SPK = {
  N: [1.0, ""],                                                                              // the storyteller, clearly in front
  R: [0, "bass=g=1.5:f=220:t=s,equalizer=f=2600:t=o:w=1.5:g=3,aecho=0.9:0.5:23|37:0.10|0.06,"],                              // Rose: close, earth round her (short small-room tail, +1.5 dB low shelf at 220 Hz)
  T: [0, ""], K: [0, ""],
};
const ID = { L01: [1, ""], L05: [0.5, "bass=g=1.5:f=200:t=s,"], L07: [1.5, ""], L11: [2.5, ""], L20: [1.5, "bass=g=2:f=200:t=s,"], L13: [1, ""], L15: [1.5, "bass=g=2:f=200:t=s,"], L18: [-1, ""], L22: [-1, ""], L23: [0.5, ""], L24: [1.5, "bass=g=2:f=200:t=s,"], L26: [0.5, "bass=g=2:f=200:t=s,"] };   // L05, L15: at his ear, close; L11: a shout
for (const id of ORDER) {
  const p = `${OUT}/vo/${id}.wav`, [sdb, sex] = SPK[LINE[id].spk] ?? [0, ""], [idb, iex] = ID[id] ?? [0, ""];
  const m = level(p, "highpass=f=80,silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,");
  add(p, LINE[id].at, `highpass=f=80,${sex}${iex}volume=${(-19.5 + sdb + idb - m.mean).toFixed(2)}dB,alimiter=limit=0.92:level=false`);
}
const NV = ins.length / 2;
// ---- sounds: peak in dBFS at time t; skip = seconds after the measured onset
const one = (id, t, db, len = 0.5, { take = 0, pre = "", fo = 0.12, fi = 0.004, skip = 0 } = {}) => {
  const file = find(id, take); if (!file) return; const on = onset(file) + skip, L = Math.max(0.05, Math.min(len, dur(file) - on)), m = level(file, pre, on, L);
  add(file, t, `atrim=start=${on.toFixed(3)},asetpts=PTS-STARTPTS,atrim=0:${L.toFixed(3)},${pre}afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, L - fo).toFixed(3)}:d=${Math.min(fo, L).toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`);
  rows.push([id + (take ? "#" + take : ""), t.toFixed(2), `${db}`]);
};
const bed = (id, a, b, db, { pre = "", take = 0, fi = 0.5, fo = 0.5 } = {}) => {   // mean level in dBFS, loops
  const file = find(id, take); if (!file) return; const len = b - a, on = onset(file), m = level(file, pre, on, Math.min(len, dur(file) - on));
  add(file, a, `atrim=start=${on.toFixed(3)},asetpts=PTS-STARTPTS,${pre}aloop=loop=-1:size=2e9,atrim=0:${len.toFixed(3)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume=${(db - m.mean).toFixed(2)}dB`);
  rows.push([id, `${a.toFixed(2)}-${b.toFixed(2)}`, `bed ${db}`]);
};
// ---- THE TEAR, always the same three parts: a soft wet tick, a short hiss like water on a hot stove, a tiny earth crumble
const tick = (t, db, take = 0) => one("vl-drip", t, db, 0.16, { take, pre: "lowpass=f=4500,", fo: 0.1 });
const hiss = (t, db, len = 0.42, take = 0) => one("cg-iron-hiss", t, db, len, { take, pre: "highpass=f=2400,", fi: 0.03, fo: len * 0.5 });
const crumble = (t, db, take = 0) => one("bus-dust", t, db, 0.4, { take, pre: "highpass=f=500,lowpass=f=6500,", fi: 0.03, fo: 0.25 });
const tear = (t, db = -20, { hs = 0.42, ht = 0, crumb = true } = {}) => { tick(t, db, ht); if (hs) hiss(t + 0.05, db - 3, hs, ht); if (crumb) crumble(t + 0.22, db - 9, ht); };
const skin = (t, db = -22, take = 0) => { one("tk-tik", t, db, 0.1, { take, pre: "lowpass=f=1400,", fo: 0.06 }); one("golem-clay-squelch", t, db - 10, 0.2, { take, pre: "lowpass=f=1800,", fo: 0.1, skip: 0.02 }); };   // soft palm on skin
const cloth = (t, db = -30, len = 0.7, take = 0) => one("bb-cloth", t, db, len, { take, pre: "highpass=f=200,lowpass=f=7000,", fo: len * 0.5, fi: 0.05 });
const rustle = (t, db = -30, len = 0.8, take = 0) => one("mp-rustle", t, db, len, { take, pre: "highpass=f=250,", fo: len * 0.5, fi: 0.08 });
const breath = (t, db = -34, len = 1.0, take = 0, id = "cl-breath") => one(id, t, db, len, { take, pre: "highpass=f=180,", fo: len * 0.5, fi: 0.1 });
const grass = (t, db = -26, len = 0.5, take = 0) => one("jg-tatami", t, db, len, { take, pre: "highpass=f=300,", fo: len * 0.5, fi: 0.05 });
const earth = (t, db = -28, len = 1.0, take = 0) => one("bus-dig", t, db, len, { take, pre: "lowpass=f=5000,", fo: len * 0.5, fi: 0.1 });
const clods = (t, db = -22, len = 0.5, take = 0) => { one("jg-gravel", t, db, len, { take, pre: "lowpass=f=4500,", fo: len * 0.5 }); one("bus-dust", t + 0.03, db - 4, len, { take, fo: len * 0.5 }); };
const stone = (t, db = -30, len = 0.5, take = 0) => one("jg-gravel", t, db, len, { take, pre: "highpass=f=600,lowpass=f=6000,", fo: len * 0.5 });

// ==== NEW IN THIS FILM: the drip that comes through the ceiling, the sob behind the wall, the moth, wet hair over boards
const drip = (t, db = -17, take = 0) => { one("vl-drip", t, db, 0.3, { take, pre: "lowpass=f=5200,", fo: 0.15 }); hiss(t + 0.04, db - 1, 0.7, take); crumble(t + 0.2, db - 8, take); };
const sob = (t, db, len, take, o = {}) => one("hr-sob", t, db, len, { take, pre: `asetrate=${o.sr ?? 52000},aresample=44100,highpass=f=220,${o.wall ? "lowpass=f=1100,aecho=0.8:0.6:45|70:0.25|0.18," : "lowpass=f=6500,"}`, fi: 0.05, fo: Math.min(0.4, len / 3), skip: o.skip ?? 0 });   // Nell: a real sob, a little higher; behind the wall only its dark part comes through
const wings = (t, len, db) => one("re-paper-rustle", t, db, len, { take: 1, pre: "aloop=loop=-1:size=2e9,highpass=f=900,lowpass=f=7000,tremolo=f=19:d=0.95,", fi: 0.05, fo: 0.06 });
const hair = (t, db, len, take = 0) => { one("tk-wet-slide", t, db, len, { take: 1 + take, pre: "highpass=f=250,lowpass=f=3500,", fi: 0.12, fo: len * 0.35 }); one("dr-hair-hiss", t, db - 2, len, { take, pre: "highpass=f=900,", fi: 0.1, fo: len * 0.35 }); };
const board = (t, db, take = 0) => one("bus-creak", t, db, 0.6, { take, pre: "lowpass=f=2600,", fo: 0.3 });
// ==== ROOMS: night outside, a room, a small fire in the kitchen; shot 17 keeps only the room
bed("cl-room", 0, DUR, -47, { pre: "lowpass=f=900,", fi: 0.05, fo: 0.02 });
bed("winter-wind", 0, S(36), -45, { pre: "lowpass=f=1300,", fi: 0.05, fo: 0.3 }); bed("bs-fire", S(17, 0.6), S(17, 1.3), -46, { pre: "lowpass=f=3800,", fi: 0.2, fo: 0.3, take: 1 }); bed("bs-fire", S(18), S(21), -42, { pre: "lowpass=f=3500,", fi: 0.4, fo: 0.6, take: 1 }); bed("winter-wind", S(21) - 0.4, S(44), -46, { pre: "lowpass=f=1200,", fi: 0.8, fo: 0.6, take: 1 }); bed("vl-m-morning", S(44, 0.1), DUR, -46, { pre: "highpass=f=600,lowpass=f=5000,", fi: 0.8, fo: 0.02 });
// ==== THE BED
skin(0.18, -20, 0); cloth(0.05, -31, 0.5, 1); one("dr-mattress-creak", 0.02, -32, 0.7, { take: 1, pre: "lowpass=f=3000,", fo: 0.3 });   // 1 her hand closes on his mouth
skin(S(2, 0.05), -26, 1); breath(S(2, 0.9), -36, 0.5, 0, "bb-breath");                         // 2 the hand comes off
drip(S(3, 0.36), -13, 0); breath(S(3, 0.5), -28, 0.6, 0, "s2-scared");                          // 3 THE DRIP, the hiss
drip(W("L03", "dead", 0.0), -19, 2); grass(W("L03", "dead", 0.02), -22, 0.5, 0); earth(W("L03", "dead", 0.1), -23, 0.7, 0);   // 4A the tear lands on the grave and soaks down
tick(F(4, "B", 0.14), -18, 3); grass(F(4, "B", 0.14), -19, 0.6, 1); earth(F(4, "B", 0.16), -21, 0.8, 1); one("re-bamboo-snap", W("L03", "tear", 0), -22, 0.2, { pre: "lowpass=f=2500," });   // 4B the grass opens
sob(SH[5].sob, -15, 0.95, 1, { wall: 1 }); drip(SH[5].sob + 0.02, -20, 1); one("bone-clack-earth", SH[5].sob + 0.14, -20, 0.12, { fo: 0.05 }); one("bus-creak", SH[5].sob + 0.13, -20, 0.25, { take: 1, pre: "highpass=f=200,lowpass=f=3500,", fo: 0.12 });   // 5 THE SOB behind the wall; the drip; her head snaps round
cloth(S(6, 0), -32, 0.6, 2); breath(S(6, 0.05), -31, 0.7, 1, "wl-breath");                      // 6 at his ear
{ const land = W("L06", "They'll", -0.1); wings(S(7, 0.02), land - S(7), -23); tick(land + 0.02, -31, 4); }                        // 7A the moth, until it sits on her lip
one("bus-dust", F(7, "B", 0.15), -24, 0.4, { fo: 0.2 }); one("tk-tik", F(7, "B", 0.16), -18, 0.12, { pre: "lowpass=f=1800,", fo: 0.06 });   // 7B it drops dead
one("golem-crumble", F(7, "B", 0.62), -25, 0.8, { fo: 0.4 }); crumble(F(7, "B", 0.8), -24, 1);   // it goes grey and falls to dust
board(S(8, 0.05), -24, 2); one("ax-bolt", S(8, 0.45), -16, 0.8, { take: 1, fo: 0.25 });          // 8 the bolt
cloth(S(9, 0.05), -23, 0.4, 0); one("dr-mattress-creak", S(9, 0.0), -26, 0.5, { take: 1, pre: "lowpass=f=3200,", fo: 0.2 }); hair(F(9, "B", 0), -28, 0.8); one("iz-drool", W("L08", "cry", 0.25, 0, true), -31, 0.9, { fo: 0.4 }); // 9 the sleeve; her mouth waits
one("cg-iron-ting", S(10, 0.1), -30, 0.4, { take: 1, pre: "highpass=f=1800,", fo: 0.25 }); { const c = SH[10].cut; one("gh-knife", c, -13, 0.24, { take: 2, pre: "highpass=f=350,", fo: 0.08 }); one("bb-snip", c, -21, 0.15, { pre: "lowpass=f=5500,", fo: 0.06 }); one("jg-stump", c + 0.02, -20, 0.2, { pre: "lowpass=f=2500,", fo: 0.1 }); }   // 10 the onion
breath(F(10, "B", 0.1), -29, 0.9, 1, "bus-breath");
sob(S(12, 0.0), -14, 1.3, 3, { wall: 1 }); one("bs-snuff", S(12, 0.32), -15, 0.6, { fo: 0.3 }); one("vl-door-creak", F(12, "B", -0.15), -14, 1.35, { take: 0, fo: 0.4 }); hair(F(12, "B", 0.1), -23, 1.2);   // 12 louder; the candle; the door; wet hair over the threshold
// ==== THE KITCHEN: no music while they hide. Feet, hair, one sob, one tick
const bare = (t, db, take = 0) => { one("iz-barestep", t, db, 0.3, { take, pre: "lowpass=f=4200,", fo: 0.15 }); tick(t + 0.03, db - 9, take); };                     // Tom: quick bare soles
const wet = (t, db, take = 0) => { one("iz-barestep", t, db, 0.45, { take, pre: "asetrate=36000,aresample=44100,lowpass=f=3000,aecho=0.8:0.5:40:0.2,", fo: 0.2 }); one("golem-clay-squelch", t + 0.02, db - 7, 0.3, { take, pre: "lowpass=f=2200,", fo: 0.15 }); board(t + 0.08, db - 7, take); };   // Rose: slow, wet, heavy
[0.0, 0.17, 0.34, 0.52].forEach((u, i) => bare(S(30, u), -17 - i, i % 3)); breath(S(30, 0.6), -28, 0.7, 0, "s2-scared"); sob(S(30, 1.02), -17, 0.75, 2, { wall: 1 });                    // 30 he runs in; the sob from under the table
cloth(S(31, 0), -15, 0.5, 0); sob(S(31, 0.12), -20, 0.5, 0); sob(TJ.lines.L22.voEnd + 0.1, -22, 0.7, 1);                                                                 // 31 the cloth goes up
const stepsAt = (n, d, dist, ph) => { const o = []; for (let k = Math.ceil(ph); k < ph + dist; k++) o.push(S(n, (k - ph) / dist * d)); return o; };       // a foot lands at every whole step
stepsAt(32, E(32) - S(32), 530 / 190, 0.02).forEach((t, i) => wet(t, -16, i % 3)); hair(S(32, 0.7), -25, 1.5, 0);                                     // 32 her feet, her hair behind them
skin(S(33, 0.12), -20, 0); sob(S(33, 0.25), -26, 0.8, 2, { wall: 1 }); stepsAt(33, E(33) - S(33), 290 / 190, 2.8).forEach((t, i) => wet(t, -18, i % 3)); hair(S(33, 0.5), -28, 1.4, 1);       // 33 his hand over her mouth
one("bowl-scrape", S(38, 0.28), -17, 0.62, { fo: 0.1 }); one("bs-cups", S(38, 0.98), -9, 0.7, { take: 1, fo: 0.3 }); one("ax-panel", S(38, 1.02), -16, 0.35, { take: 1, pre: "highpass=f=300,", fo: 0.2 });        // 38 the mug slides out and clatters
wet(S(38, 1.35), -19, 1); [1.75, 2.15, 2.5, 2.82].forEach((u, i) => wet(S(38, u), -18 - 2.5 * i, i % 3)); hair(S(38, 1.5), -26, 1.5, 0);
breath(S(45, 0.12), -25, 0.9, 1, "cl-breath"); sob(S(45, 0.7), -27, 0.5, 1); wet(S(45, 0.2), -31, 2); one("tk-tik", E(45, -0.6), -22, 0.1, { pre: "lowpass=f=1800," }); breath(E(45, -0.52), -26, 0.45, 1, "s2-scared");   // 45 he breathes out; then he sees it
hair(S(39, 0), -17, 2.2, 0); hair(F(39, "B", 0), -18, 1.6, 1); one("iz-nailskin", S(39, 0.95), -23, 1.2, { take: 1, fo: 0.4 }); sob(F(39, "B", 0.25), -22, 0.8, 0);                                             // 39 the hair feels its way
one("iz-drool", S(34, 0.3), -33, 1.2, { fo: 0.5 });                                                                                                      // 34 silence; the tear grows
cloth(S(35, 0.12), -26, 0.3, 2); tick(S(35, 0.42), -11, 0); one("tk-tik", S(35, 0.42), -19, 0.12, { take: 1, pre: "lowpass=f=2200,", fo: 0.08 });              // 35 ONE tick, and nothing after it
one("ks-cloth-rip", S(36, 0.0), -10, 0.4, { fo: 0.2 }); one("bs-cups", S(36, 0.05), -17, 0.5, { fo: 0.3 }); hair(S(36, 0.05), -14, 1.4, 1); one("iz-drool", S(36, 1.2), -26, 0.9, { take: 1, fo: 0.4 });   // 36 the cloth is torn up
cloth(S(14, 0.0), -18, 0.4, 0); hair(S(14, 0), -22, 0.8, 0); skin(S(14, 0.3), -20, 1);                       // 14 his hand gets in between
sob(TJ.lines.L12.voEnd + 0.08, -24, 0.6, 1);                                                  // 15
drip(S(16, 0.26), -10, 2); one("golem-clay-squelch", S(16, 0.3), -20, 0.4, { pre: "lowpass=f=2800,", fo: 0.2 }); skin(S(16, 0.95), -24, 1);   // 16 through both hands
[0.1, 0.62, 1.14, 1.66].forEach((u, i) => { cloth(S(37, u), -24, 0.35, i % 4); board(S(37, u + 0.1), -27, i % 3); }); one("iz-drool", S(37, 0.7), -30, 1.0, { take: 1, fo: 0.4 });   // 37 she crawls out between them
one("bb-match", S(17, 0.24), -15, 0.7, { take: 1, pre: "highpass=f=300,", fo: 0.35 });   // 17 a match, then nothing at all but the room
cloth(S(18, 0.0), -20, 0.4, 1); one("bus-dust", S(18, 0.3), -27, 0.6, { take: 1, fo: 0.3 }); hair(F(18, "C", -0.05), -20, 1.0, 1); one("iz-drool", F(18, "C", 0.2), -25, 0.8, { take: 1, fo: 0.3 }); sob(F(18, "C", 0.0), -24, 0.9, 2);   // 18 the shirt; C her hair and her wet mouth are at Nell's cheek again
{ const b = F(18, "B"), m = F(18, "D"), hit = m + (E(18) - m) * 0.42; tick(b + 0.3, -20, 3); earth(b + 0.33, -26, 0.7, 0); drip(hit, -15, 2); one("re-bamboo-snap", hit + 0.08, -20, 0.2, { pre: "lowpass=f=2500," }); }   // 18B through him; D onto her, the eye opens
one("golem-crumble", S(19, 0.05), -23, 1.2, { pre: "lowpass=f=4200,", fi: 0.1, fo: 0.5 }); hair(F(19, "B", 0.05), -33, 0.7);   // 19 he turns to clay; she is at his ear
sob(F(19, "B", 0), -28, 0.8, 1);
// ==== THE LAST NIGHT
one("s2-sleep", S(21, 0.1), -31, 3.0, { fo: 0.5 }); one("dr-mattress-creak", W("L16", "Nell", 0.2), -23, 0.9, { take: 1, pre: "lowpass=f=3200,", fo: 0.4 }); one("dr-mattress-creak", W("L16", "between", 0.1), -14, 1.5, { take: 0, pre: "lowpass=f=3600,", fo: 0.6 }); earth(W("L16", "between", 0.15), -27, 1.0, 2);   // 21 the bed sinks: left, then right
one("vl-sheet-slide", S(40, 0.05), -20, 1.9, { fo: 0.5 }); cloth(S(40, 0.6), -22, 0.9, 1); hair(S(40, 0), -28, 1.2, 1); [1.5, 2.1, 2.7].forEach((u, i) => cloth(S(40, u), -28, 0.35, i)); sob(S(40, 2.2), -28, 0.6, 1);   // 40 the waistcoat is pulled away; her hand looks for it
cloth(S(41, 0), -27, 0.5, 2); skin(S(41, 0.42), -23, 0); skin(S(41, 1.02), -27, 1); breath(F(41, "B", 0.1), -29, 1.0, 0, "s2-happy");      // 41 one finger through the hole
one("iz-birds", S(44, 0.12), -19, 1.3, { fo: 0.5 }); hair(S(44, 0.3), -23, 0.6, 0); hiss(S(44, 0.8), -20, 1.1, 1); crumble(S(44, 1.0), -26, 0); breath(S(44, 0.45), -27, 0.7, 1, "wl-breath");      // 44 the first bird; the light burns her
{ const hit = E(42, -0.72); one("bowl-scrape", S(42, 0.05), -17, hit - S(42) - 0.2, { take: 2, fo: 0.15 }); hiss(S(42, 0.2), -22, 1.4, 2); one("golem-crumble", S(42, 0.7), -20, 1.3, { pre: "lowpass=f=5000,", fo: 0.4 }); skin(hit, -13, 0); one("jg-stump", hit + 0.02, -14, 0.2, { fo: 0.1 }); const c = S(43, -0.16); one("hs-cup-break", c, -8, 1.2, { take: 1, fo: 0.5 }); one("cg-iron-ting", c + 0.05, -17, 0.6, { take: 1, fo: 0.3 }); one("ax-panel", c + 0.01, -12, 0.5, { fo: 0.25 }); }   // 42 he sweeps the onion away: the crash
breath(S(43, 0.12), -22, 0.7, 0, "s2-scared"); sob(S(43, 0.95), -27, 0.5, 2);                                                         // 43 it woke her
cloth(S(22, 0.05), -30, 0.8, 3); hair(S(22, 1.4), -29, 1.1); sob(S(22, 0.0), -31, 0.5, 1);                                      // 22
breath(S(23, 0.05), -29, 0.6, 0, "s2-happy");                                                   // 23 she hears him
tick(F(24, "B", 0.2), -30, 5); one("iz-drool", F(24, "B", 0.6), -27, 1.2, { take: 2, fo: 0.5 }); [0.5, 1.25].forEach((u, i) => one("golem-crumble", F(24, "B", u), -31, 0.5, { skip: 0.1 * i, pre: "lowpass=f=3500,", fo: 0.3 }));
tick(E(24, -0.95), -24, 5); tick(E(24, -0.63), -16, 6); one("iz-smackslurp", E(24, -0.14), -20, 0.13, { pre: "lowpass=f=3500,", fo: 0.03 });   // 24 it falls ... her lips close

// ==== SCORE: three stems, ducked under speech in JS (60 ms down, 250 ms up), levels per the brief
const SRM = 44100, N = Math.round(DUR * SRM), idx = (t) => Math.min(N, Math.max(0, Math.round(t * SRM)));
const stem = (n, af = []) => { const a = pcmF(`${OUT}/score/${n}.wav`, SRM, af), o = new Float32Array(N); o.set(a.subarray(0, N)); return o; };
const pw = (a, t0, t1, floorDb = -200) => { let s = 0, c = 0; const w = 2205; for (let i = idx(t0); i + w <= idx(t1); i += w) { let e = 0; for (let j = 0; j < w; j++) e += a[i + j] * a[i + j]; e /= w; if (dBv(Math.sqrt(e)) > floorDb) { s += e; c++; } } return c ? 10 * Math.log10(s / c) : -120; };
const gapsOnly = (a, floorDb) => { let s = 0, c = 0; const w = 2205; for (let i = 0; i + w <= N; i += w) { const t = i / SRM; if (ORDER.some((id) => t > LINE[id].at - 0.1 && t < LINE[id].end + 0.35)) continue; let e = 0; for (let j = 0; j < w; j++) e += a[i + j] * a[i + j]; e /= w; if (dBv(Math.sqrt(e)) > floorDb) { s += e; c++; } } return c ? 10 * Math.log10(s / c) : -120; };
const duck = (a, depthOf) => {   // dB reduction curve: 60 ms down before the line, 250 ms up after it; the deepest line wins
  const red = new Float32Array(N); for (const id of ORDER) { const l = LINE[id], d = depthOf(l), a0 = l.at - 0.06, a1 = l.end + 0.25; for (let i = idx(a0); i < idx(a1); i++) { const t = i / SRM, sh = t < l.at ? (t - a0) / 0.06 : t <= l.end ? 1 : 1 - (t - l.end) / 0.25; red[i] = Math.max(red[i], d * Math.min(1, Math.max(0, sh))); } }
  return red;
};
const fid = stem("fiddle"), str = stem("strings"), drm = stem("drums");
const NOTCH = ["-af", "equalizer=f=2200:t=o:w=2.5:g=-12"];                                           // under speech the stems also give way in 1-4 kHz, where the words are
const fidN = stem("fiddle", NOTCH), strN = stem("strings", NOTCH), env = duck(fid, () => 1);
const gF = -19 - gapsOnly(fid, -52);                                                              // fiddle: -19 dB mean of its sounding part between lines
const gS = -20 - pw(str, S(36), E(16), -60);                                                      // strings: full where nobody speaks (36-16 = -20 dB mean)
let pk = 0; for (const v of drm) pk = Math.max(pk, Math.abs(v)); const gD = -8 - dBv(pk);          // drums: peak -8 dBFS on the big hits
const lineMean = (a, g, l) => pw(a, l.at, l.end, -90) + g;
const redF = duck(fid, (l) => Math.max(l.spk === "R" ? 13 : 10, lineMean(fid, gF, l) + 25.5)), redS = duck(str, (l) => Math.max(7, lineMean(str, gS, l) + 27.5)), redD = duck(drm, () => 24);
const music = new Float32Array(N); let dOver = [];
for (let i = 0; i < N; i++) { const e = env[i]; music[i] = (fid[i] * (1 - e) + fidN[i] * e) * lin(gF - redF[i]) + (str[i] * (1 - e) + strN[i] * e) * lin(gS - redS[i]) + drm[i] * lin(gD - redD[i]); }
for (const id of ORDER) { const l = LINE[id]; let o = 0; for (let i = idx(l.at); i < idx(l.end); i++) if (Math.abs(drm[i]) * lin(gD) > 0.1) o++; if (o) dOver.push(`${id}:${(o / SRM * 1000).toFixed(0)}ms`); }
for (let i = N - 1, n = Math.round(0.02 * SRM), j = 0; j < n; j++, i--) music[i] *= j / n;      // everything ends dead on the last frame
const musicWav = `${OUT}/mix-music.wav`, hdr = Buffer.alloc(44), data = Buffer.from(music.buffer);
hdr.write("RIFF", 0); hdr.writeUInt32LE(36 + data.length, 4); hdr.write("WAVEfmt ", 8); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(3, 20); hdr.writeUInt16LE(1, 22); hdr.writeUInt32LE(SRM, 24); hdr.writeUInt32LE(SRM * 4, 28); hdr.writeUInt16LE(4, 32); hdr.writeUInt16LE(32, 34); hdr.write("data", 36); hdr.writeUInt32LE(data.length, 40);
writeFileSync(musicWav, Buffer.concat([hdr, data]));
ins.push("-i", musicWav); const KM = ins.length / 2 - 1; f.push(`[${KM}:a]aformat=channel_layouts=mono,anull[am]`);
const k = ins.length / 2;

// ---- buses: voices (gently compressed), sounds (ducked a little under voices), music (already ducked above)
const pre = `${OUT}/mix-premaster.wav`, rest = `${OUT}/mix-rest.wav`;
const bus = (a, b, o) => Array.from({ length: b - a }, (_, i) => `[a${i + a}]`).join("") + `amix=inputs=${b - a}:normalize=0,apad=whole_dur=${DUR.toFixed(2)}${o}`;
const DUCK = "sidechaincompress=threshold=0.02:ratio=2.0:attack=20:release=240:makeup=1";
const graph = f.join(";") + ";" + bus(0, NV, ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,asplit=2[v][sc]") + ";" + bus(NV, KM, "[r0]") + `;[r0][sc]${DUCK}[rd];[rd][am]amix=inputs=2:normalize=0,asplit=2[r][ro];[v][r]amix=inputs=2:normalize=0,highpass=f=40,atrim=0:${DUR.toFixed(3)}[out];[ro]highpass=f=40,atrim=0:${DUR.toFixed(3)}[rest]`;
ff(...ins, "-filter_complex", graph, "-map", "[out]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", pre, "-map", "[rest]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", rest);
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
const TARGET = -14.5; let gain = TARGET - loud(pre).I, m = null;
for (let p = 0; p < 4; p++) { ff("-i", pre, "-af", `volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.82:attack=3:release=60:level=false,aresample=44100,afade=t=out:st=${(DUR - 0.02).toFixed(3)}:d=0.02`, "-ar", "44100", "-ac", "1", mixPath); m = loud(mixPath); if (Math.abs(m.I - TARGET) < 0.2 && m.TP <= -1.5) break; gain += TARGET - m.I - (m.TP > -1.5 ? 0.3 : 0); }
const len = dur(mixPath);
console.log("mix", mixPath, `${len.toFixed(2)} s (timing ${DUR}), inputs ${k},`, missing.size ? "MISSING: " + [...missing].join(",") : "all sounds present", `| ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB`);
if (Math.abs(len - DUR) > 0.05) console.log("LENGTH OFF by", (len - DUR).toFixed(3));
if (TJ.draft?.length) console.log("DRAFT voices:", TJ.draft.join(" "));
console.log(`score: fiddle +${gF.toFixed(1)} dB, strings +${gS.toFixed(1)} dB, drums ${gD.toFixed(1)} dB; drum samples over a word: ${dOver.join(" ") || "none"}`);
console.log("CUES", rows.length, "\n" + rows.map((r) => `  ${r[1].padStart(11)}  ${r[0].padEnd(20)} ${r[2]}`).join("\n"));
// ---- checks: every line vs the rest (music+sounds) in 1-4 kHz (>= 6 dB), windows, the end
const SR = 16000, rms = (a, t0, t1) => { let s = 0, n = 0; for (let i = Math.round(t0 * SR); i < Math.min(a.length, Math.round(t1 * SR)); i++) { s += a[i] * a[i]; n++; } return dBv(Math.sqrt(s / Math.max(1, n))); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], xm = pcmF(mixPath, SR, bp), xr = pcmF(rest, SR, bp), full = pcmF(mixPath, SR), out = [];
for (const id of ORDER) { const l = LINE[id]; out.push([id, l.spk, (rms(xm, l.at, l.end) - rms(xr, l.at, l.end) - gain).toFixed(1), rms(full, l.at, l.end).toFixed(1)]); }
console.log("line: dB over music+sounds (1-4 kHz) / level:", out.map((o) => `${o[0]}${o[1]} ${o[2]}/${o[3]}`).join("  "));
console.log("under 6 dB:", out.filter((o) => +o[2] < 6).map((o) => o[0]).join(" ") || "none");
const q = []; for (let t = 0; t + 0.5 <= DUR - 0.02; t += 0.5) { const v = rms(full, t, t + 0.5); if (v < -48) q.push(`${t.toFixed(1)}:${v.toFixed(0)}`); }
console.log("half-second windows under -48 dBFS:", q.join(" ") || "none", "| last 0.4 s:", rms(full, DUR - 0.4, DUR).toFixed(1), "| last 20 ms:", rms(full, DUR - 0.02, DUR).toFixed(1));
const mm = (a, g, red, l) => { let s = 0, c = 0; for (let i = idx(l.at); i < idx(l.end); i++) { s += (a[i] * lin(g - red[i])) ** 2; c++; } return dBv(Math.sqrt(s / Math.max(1, c))); };
console.log("music under lines (mean dBFS pre-master, voices -19.5):", ORDER.map((id) => `${id} f${mm(fid, gF, redF, LINE[id]).toFixed(0)} s${mm(str, gS, redS, LINE[id]).toFixed(0)}`).join("  "));
if (mixPath.endsWith("/mix.wav")) { try { const dst = "/mnt/project-files/videos/folklore-legend/unquiet-grave-redo/sound/"; mkdirSync(dst, { recursive: true }); ff("-i", mixPath, "-c:a", "libmp3lame", "-b:a", "160k", dst + "mix.mp3"); console.log("mp3 ->", dst + "mix.mp3"); } catch (e) { console.log("mp3 copy failed:", String(e.message).slice(0, 120)); } }
