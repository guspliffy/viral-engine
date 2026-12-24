// Sound mix for Hide your teeth (Headless Mule): voices + score (sound/score.py: orchestra + one nylon guitar) + real
// effects -> stereo mix at the board's 1x clock. Pattern: ../doll-hut/doll-hut-mix.mjs.
//   node storyboards/series/legend/headless-mule/headless-mule-mix.mjs [out.wav]        (voices in out/legend-headless-mule/vo)
//   env NOSCORE=1 keeps the score as it is (only the mix moved).
// Every picture moment is in HITS below (seconds inside the shot); H(shot, name) = seconds on the board. The scene files
// will later export their own times and replace the table. Sfx are set by PEAK (dBFS), beds by MEAN, voices by level.
import * as SA from "../../../../tools/svg2d/lib/legend-hm-scene-a.mjs";
import * as SB from "../../../../tools/svg2d/lib/legend-hm-scene-b.mjs";
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8"));
const [mixPath = "/mnt/project-files/videos/folklore-legend/headless-mule/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = "out/legend-headless-mule/sound"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k) => SH[n].framings.find((f) => f[0] === k)[1] - SH[n].t0;                              // inside the shot
const W = (id, word) => { const w = TJ.lines[id].words.find((v) => v[0].toLowerCase().startsWith(word.toLowerCase())); if (!w) throw new Error(`${id}: no word ${word}`); return w[1]; };
const WI = (n, id, word) => W(id, word) - SH[n].t0;                                                   // word, inside shot n
const LEN = (n) => SH[n].t1 - SH[n].t0;

// ==== HITS: every picture moment the sound uses, seconds inside the shot
const HITS = {
  1: { creak: 0, string: 0.05, stringStop: TJ.lines.L02.voEnd - S(1), cloth: 0.45, wrist: 0.5 },
  2: { hand: 0.35, hooves: WI(2, "L03", "On"), hoovesGone: WI(2, "L03", "On") + 0.9 },
  3: { hit: 0, inhale: 0, roar: 0.6, strokes: 1.15, strokesStop: 3.4, hoof: 1.6 },
  4: { stamp: 0.2, coin: 0.35, roll: 0.5, rollEnd: 2.2, bend: 0.6, trample: WI(4, "L05", "tramples") },
  5: { eyes: WI(5, "L06", "Eyes"), nails: WI(5, "L06", "Nails"), teeth: WI(5, "L06", "Teeth") },
  6: { ring1: 0.9, ring2: 1.4, ring3: 2.5, hiss: 1.0, drop: 3.0, window: 3.5, pushOff: 3.75 },
  7: { away: 0.05, sob: 0.3, cello: WI(7, "L07", "Like") - 0.4, celloStop: LEN(7) },
  8: { guitar: 0.1, bucket: 0.4, stamps: 0.55, stop: 2.0 },
  9: { slip: 2.1, squeak: 2.18, grab: 2.35 },
  10: { choke: F(10, "B"), bar: F(10, "B"), barCut: F(10, "C"), drip1: F(10, "C") + 0.35, drip2: F(10, "C") + 0.95 },
  11: { string: 0.1, loved: WI(11, "L12", "loved"), allowed: WI(11, "L12", "allowed"), melt: WI(11, "L12", "allowed") + 0.25, stringStop: LEN(11) },
  12: { bridle: WI(12, "L13", "bridle"), dead: WI(12, "L13", "dead") },
  14: { push: 0.15, cane: 0.3, rise: 0.15, burst: 1.1, scream: 1.12, caneBreak: 1.2, caneEnd: 2.0, cut: LEN(14) },
  15: { dog: 0.5, lamp: WI(15, "L15", "lay"), quiet: LEN(15) - 1.0 },
  16: { jacket: 0.6, hooves: 1.35, end: LEN(16) },
  17: { start: 0, peak: 1.05 },
  18: { gone: 0.5, smile: WI(18, "L17", "showed") },
  19: { hoof1: 0.4, hoof2: 1.3, all: 1.65, roll: LEN(19) - 0.8, cut: LEN(19) },
  20: { start: 0, hand: 0.8, straps: 1.3, scream: 1.55, held: WI(20, "L18", "held"), drumsBack: WI(20, "L18", "held") + 0.3 },
  21: { tear: 0.4, dead: 0.6, breath1: 1.2, breath2: 1.8 },
  22: { smoke: 0.1, bird: 0.45, guitar: 0.7 },
  23: { porch: 0.3, held: WI(23, "L21", "held") },
  24: { cart: 0.05, B: F(24, "B"), noViolins: F(24, "B"), noViolas: 0.9, noCello: 0.0, noBass: 0.9, noChord: 1.45,
        twitch: F(24, "B") + 0.5, lid: F(24, "B") + 1.1, key: F(24, "B") + 1.85, sit: F(24, "B") + 2.5, last1: F(24, "B") + 1.45, last2: F(24, "B") + 2.45, last3: F(24, "B") + 3.55 },
  25: { creak: 0, string: 0.05, stringStop: TJ.lines.L24.voEnd - S(25) },
  26: { tick: 0, stop: 0.8, ember: 2.2, burst: WI(26, "L25", "alive") },
  27: { cry: 0.1, step1: 1.0, hoofThud: 3.3, light: 3.1 },
  28: { drum: 0, ring1: 1.6, ring2: 2.3 },
  29: { tear: 0.8, ring: 1.1, shut: 1.4, sob: 2.0 },
  30: { away: 0.1, bird: 1.7 },
  31: { hand: F(31, "B") + 0.45 },
  32: { stop: 0.9, hoof: 1.4 },
};
// the pictures win: every moment a scene file exports replaces the planned one
for (const [k, v] of Object.entries({ ...SA.HITS, ...SB.HITS })) { const [n, name] = k.split("."); (HITS[n] ??= {})[name] = v; }
const H = (n, name, s = 0) => { const v = HITS[n]?.[name]; if (v === undefined) throw new Error(`HITS ${n}.${name}`); return SH[n].t0 + v + s; };
writeFileSync(D + "sound/hits.json", JSON.stringify(Object.fromEntries(Object.entries(HITS).flatMap(([n, o]) => Object.keys(o).map((k) => [`${n}.${k}`, +H(+n, k).toFixed(3)])))));
const FINAL = dirname(mixPath) + "/score.ogg";
if (!process.env.NOSCORE) execFileSync(spawnSync("python3", ["-c", "import numpy,scipy"]).status ? "/tmp/vn/bin/python" : "python3", [D + "sound/score.py", "out/instruments", FINAL], { stdio: "inherit" });

const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
const lin = (d) => Math.pow(10, d / 20), lv = new Map(), silent = new Set();
const level = (file, pre, a = 0, len = 0) => {
  const key = [file, pre, a, len].join("|"); if (lv.has(key)) return lv.get(key);
  const t = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...(a ? ["-ss", String(a)] : []), "-i", file, ...(len ? ["-t", String(len)] : []), "-af", `aformat=channel_layouts=mono,${pre}volumedetect`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  if (!/max_volume/.test(t)) throw new Error(`level: ${file} ${pre}\n${t.slice(-600)}`);
  const g = (k) => parseFloat((t.match(new RegExp(`${k}_volume: (-?[\\d.]+) dB`)) || [])[1] ?? "-91"), o = { peak: g("max"), mean: g("mean") }; lv.set(key, o);
  if (o.peak < -60) silent.add(`${file}@${a}`); return o;
};
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
const vo = (id) => `out/legend-headless-mule/vo/${id}.wav`;
for (const id of ORDER) { const at = TJ.lines[id].at; LINE[id] = { id, spk: TJ.lines[id].who, at, end: at + dur(vo(id)) }; }
const ins = [], f = [], rows = [];
// pan: -1 left .. 1 right, or [from, to, seconds] for a thing that moves
const panned = (pan) => Array.isArray(pan)
  ? `aeval='val(0)*min(1,1-(${pan[0]}+(${pan[1] - pan[0]})*clip(t/${pan[2].toFixed(3)},0,1)))|val(0)*min(1,1+(${pan[0]}+(${pan[1] - pan[0]})*clip(t/${pan[2].toFixed(3)},0,1)))':c=stereo`
  : `pan=stereo|c0=${Math.min(1, 1 - pan).toFixed(3)}*c0|c1=${Math.min(1, 1 + pan).toFixed(3)}*c0`;
const add = (file, t0, chain, pan = 0) => {
  const lead = Math.max(0, -t0); ins.push("-i", file); const k = ins.length / 2 - 1;
  f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : ""},${panned(pan)},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`);
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`;

// ---- voices: clean, close, full
const BODY = "equalizer=f=220:t=q:w=1:g=2,equalizer=f=3000:t=q:w=1:g=2,";
const GPA = "equalizer=f=180:t=q:w=1:g=2,equalizer=f=2800:t=q:w=1:g=2.5,";                              // L02 = L24, the same
const VOX = { N: [0.6, BODY], G: [1.2, GPA], R: [1.4, BODY], K: [1.0, ""],
  L27: [1.2, "equalizer=f=200:t=q:w=1:g=3,equalizer=f=2800:t=q:w=1:g=1.5,highshelf=f=7000:g=-4,"],       // the porch, remembered: warmer
  L26: [1.0, "aecho=0.92:0.9:43|71:0.14|0.08,"] };                                                        // outside: a little air
for (const id of ORDER) {
  const [db, ex] = VOX[id] ?? VOX[LINE[id].spk] ?? [0, ""];
  const m = level(vo(id), `highpass=f=80,${ex}silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,`);
  add(vo(id), LINE[id].at, `highpass=f=80,${ex}volume=${(-19.5 + db - m.mean).toFixed(2)}dB,alimiter=limit=0.92:level=false`);
}
const NV = ins.length / 2;
const windows = (ids, pa = 0.16, pb = 0.24) => ids.map((id) => LINE[id]).map((l) => `min(clip((t-${(l.at - pa).toFixed(2)})/0.14,0,1),clip((${(l.end + pb).toFixed(2)}-t)/0.24,0,1))`);

// ---- the score (already on the board clock); steps back under every line
const SC = JSON.parse(readFileSync(D + "sound/score.json", "utf8"));
const score = (file, base, dip) => {
  ins.push("-i", file); const k = ins.length / 2 - 1;
  f.push(`[${k}:a]aformat=channel_layouts=stereo,aresample=44100,volume='${(lin(base) / SC.scale).toFixed(4)}*(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${windows(ORDER).join("+")}))':eval=frame[a${k}]`);
};
score(D + "sound/score.ogg", -1.5, 8);
score(D + "sound/guitar.ogg", -1.0, 3);

// ---- one sound: peak in dBFS, its loudest moment at t (through shelf: quiet lead-in skipped)
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.25, stop = 0, on = false, pan = 0, fi = 0 } = {}) => {
  const s = shelf(id, take), file = s.file, skip = s.skip, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1;
  const t0 = on ? t : t - (s.hit - skip) / sp; let L = Math.min(len, (s.sec - skip) / sp);
  if (stop) L = Math.min(L, stop - t0); if (L <= 0.02) return;
  const m = level(file, pre, skip, L * sp), fd = Math.min(fo, L);
  add(file, t0, `atrim=start=${skip},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},${fi ? `afade=t=in:d=${fi},` : ""}afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`, pan);
  rows.push([id, t.toFixed(2), `${db}`]);
};
// one slice of any file (from `ss`, `len` long), its start at t
const slice = (file, ss, t, db, len, { pre = "", fi = 0.004, fo = 0.08, pan = 0, label = file.split("/").pop() } = {}) => {
  const m = level(file, pre, ss, len);
  add(file, t, `atrim=start=${ss},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${Math.min(fo, len)},volume=${(db - m.peak).toFixed(2)}dB`, pan);
  rows.push([label, t.toFixed(2), `${db}`]);
};
const cut = (id, take, ss, t, db, len, o = {}) => slice(shelf(id, take).file, ss, t, db, len, { label: id, ...o });
// a bed with no loop: chunks of different takes / offsets, crossfaded; db = mean
let bedK = 0;
const bed = (src, a, b, db, { pre = "", fi = 0.3, fo = 0.3, pan = 0 } = {}) => {
  const X = 0.6, chunks = []; let t = a, i = 0;
  while (t < b - 0.05) {
    const [id, take] = src[(bedK + i) % src.length], s = shelf(id, take), L = s.sec, want = Math.min(b - t, L - 0.2), ss = Math.max(0, Math.min(L - want - 0.1, ((bedK * 1.7 + i * 2.3) % Math.max(0.1, L - want))));
    chunks.push([s.file, ss, t, want]); if (t + want >= b - 0.05) break; t += want - X; i++;
  }
  chunks.forEach(([file, ss, t0, len], k) => {
    const m = level(file, pre, ss, len), i0 = k ? X : fi, o = k < chunks.length - 1 ? X : fo;
    add(file, t0, `atrim=start=${ss.toFixed(3)},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${Math.min(i0, len / 2)}:curve=qsin,afade=t=out:st=${Math.max(0, len - o).toFixed(3)}:d=${Math.min(o, len)}:curve=qsin,volume=${(db - m.mean).toFixed(2)}dB`, pan);
  });
  bedK++; rows.push(["bed " + src[0][0], `${a.toFixed(2)}-${b.toFixed(2)}`, `${db}`]);
};

// ==== files built once from the shelf
const mk = (name, inputs, graph) => { const out = `${TMP}/${name}.wav`; ff(...inputs.flatMap((i) => ["-i", i]), "-filter_complex", graph, "-ar", "44100", "-ac", "1", out); return out; };
const trim = (id, take) => { const s = shelf(id, take); return `atrim=start=${Math.max(0, s.hit - 0.012).toFixed(3)},asetpts=PTS-STARTPTS`; };
// HEAVY IRON-SHOD HOOF: a gallop hit + a hard clack + a low body + dry earth
const HOOF = [0, 1, 2, 3, 4, 5].map((k) => mk(`hoof${k}`,
  [shelf("hooves-gallop", k % 3).file, shelf("kr-hoof-stairs", k).file, shelf("thump-wood", k % 2).file, shelf("sand-throw", 1).file],
  `[0:a]aresample=44100,${trim("hooves-gallop", k % 3)},volume=1.0[a];[1:a]aresample=44100,${trim("kr-hoof-stairs", k)},volume=0.55[b];` +
  `[2:a]aresample=44100,${rate(0.55 + 0.03 * (k % 3))}lowpass=f=320,volume=2.2[c];[3:a]aresample=44100,atrim=start=0.15:end=0.5,asetpts=PTS-STARTPTS,highpass=f=900,volume=0.16,adelay=8:all=1[d];` +
  `[a][b][c][d]amix=inputs=4:normalize=0:duration=longest,atrim=0:0.45,afade=t=out:st=0.33:d=0.12`));
let hk = 0;
const hoof = (t, db, { pan = 0, lp = 0 } = {}) => slice(HOOF[hk++ % 6], 0, t, db, 0.45, { pre: lp ? `lowpass=f=${Math.round(lp)},` : "", fi: 0.001, pan, label: "HOOF" });
// a gallop from a to b; db, lowpass and pan run from the first value to the second
const gallop = (a, b, db0, db1, { pan0 = 0, pan1 = 0, lp0 = 0, lp1 = 0, stride = 0.42, stride1 = stride } = {}) => {
  for (let t = a; t < b; ) {
    const u0 = (t - a) / (b - a), st = stride + (stride1 - stride) * u0;
    [0, 0.24, 0.48].forEach((o, i) => { const x = t + o * st; if (x >= b) return; const u = (x - a) / (b - a);
      hoof(x, db0 + (db1 - db0) * u - (i === 1 ? 3 : 0), { pan: +(pan0 + (pan1 - pan0) * u).toFixed(2), lp: lp0 ? lp0 + (lp1 - lp0) * u : 0 }); });
    t += st;
  }
};
// THE RING of the bridle: one small clear iron ring, always this file
const RING = mk("ring", [shelf("cg-iron-ting", 0).file], `[0:a]aresample=44100,${trim("cg-iron-ting", 0)},${rate(0.85)}highpass=f=600,atrim=0:0.9,afade=t=out:st=0.45:d=0.45`);
const ring = (t, db) => slice(RING, 0, t, db, 0.9, { fi: 0.001, fo: 0.3, label: "RING" });
// HER CRYING: one take of one voice (sob-woman 1). Young = as recorded; old = the same, 2.5 semitones lower, 8 % slower.
const SOBY = shelf("sob-woman", 0).file, down = Math.pow(2, -2.5 / 12);
const SOBO = mk("sob-old", [SOBY], `[0:a]aresample=44100,${rate(down)}atempo=${(0.92 / down).toFixed(4)}`);
const sob = (old, ss, len, t, db, { pre = "", pan = 0, fi = 0.12, fo = 0.3 } = {}) => slice(old ? SOBO : SOBY, +(old ? ss / 0.92 : ss).toFixed(3), t, db, len, { pre: `highpass=f=140,${pre}`, pan, fi, fo, label: old ? "SOB old" : "SOB young" });
const VS = "out/instruments/vsco/", drumFile = VS + "VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_1.wav";
const REV = mk("fire-in", [shelf("fire-whoosh").file], `[0:a]aresample=44100,atrim=start=${shelf("fire-whoosh").skip}:duration=0.9,areverse,asetpts=PTS-STARTPTS,atrim=start=0.3,asetpts=PTS-STARTPTS`);

// ==== 1: the film starts inside the movement
one("dr-mattress-creak", H(1, "creak"), -7, 1.9, { take: 1, on: true }); one("ax-creak", H(1, "creak", 0.05), -11, 0.9, { take: 1, on: true });
one("wheeze", H(1, "creak", 0.02), -17, 1.0, { on: true, fo: 0.3 }); one("breath-heavy", H(1, "stringStop", 0.3), -18, 0.43);
one("bb-cloth", H(1, "cloth"), -16, 1.0, { take: 1 }); one("hand-pat", H(1, "wrist"), -16, 0.35, { take: 2 });
// ==== 2: the hand; then what runs past
one("hand-pat", H(2, "hand"), -14, 0.45, { pre: rate(0.75) }); one("thump-wood", H(2, "hand", 0.015), -18, 0.3, { pre: "lowpass=f=900," });
gallop(H(2, "hooves"), H(2, "hoovesGone"), -4, -5, { pan0: -0.95, pan1: 0.95, stride: 0.3 });
[[0.08, -15], [0.3, -12], [0.52, -15], [0.68, -19]].forEach(([s, db], i) => one("glass-tap-nail", H(2, "hooves", s), db, 0.12, { fo: 0.06, pre: rate(0.7 + 0.04 * i), pan: -0.3 + 0.2 * i }));
one("plates-clink", H(2, "hooves", 0.35), -17, 0.8, { pre: "highpass=f=700," }); one("bus-dust", H(2, "hooves", 0.5), -24, 0.7, { fo: 0.3 });
// ==== 3: the fire breathes; one hoof set down
slice(REV, 0, H(3, "inhale"), -10, 0.6, { fo: 0.03, label: "fire inhale (reversed)" });
one("oven-roar", H(3, "roar"), -8, 2.6, { take: 0, on: true, fo: 1.2 }); one("fire-whoosh", H(3, "roar", 0.15), -12, 1.8, { fo: 0.8 });
hoof(H(3, "hoof"), -5, { pan: -0.2 }); slice(drumFile, 0, H(3, "hoof"), -12, 0.9, { pre: "lowpass=f=400,", fo: 0.5, label: "earth drum" }); one("bus-dust", H(3, "hoof", 0.08), -22, 1.0, { fo: 0.5 });
// ==== 4: stamp, the coin, iron on silver
hoof(H(4, "stamp"), -6, { pan: -0.15 });
one("coin-wood", H(4, "coin"), -12, 0.5, { take: 2, on: true, pre: rate(1.15), pan: 0.1 });
one("coin-wood", H(4, "roll"), -18, H(4, "rollEnd") - H(4, "roll"), { take: 0, on: true, pre: "lowpass=f=7000,", pan: [0.1, 0.55, 1.7], fo: 0.2 });
one("sand-throw", H(4, "roll", 0.3), -28, 0.9, { take: 1 });
one("fire-whoosh", H(4, "bend"), -18, 1.2, { pre: rate(0.8), fo: 0.5 });
hoof(H(4, "trample"), -6); one("anvil", H(4, "trample"), -9, 0.9, { pre: "highpass=f=500,", fo: 0.5 }); one("iron-slam", H(4, "trample", 0.008), -10, 0.8, { take: 2 });
one("coin-jar", H(4, "trample", 0.012), -9, 0.4, { take: 1, pre: rate(1.2) }); slice(drumFile, 0, H(4, "trample"), -7, 1.0, { fo: 0.6, label: "giant drum" });
// ==== 6: no music: the fire's breath, the ring, his hair, the drop, a window
[[0.05, -19], [1.55, -21], [2.95, -22]].forEach(([s, db]) => slice(REV, 0, S(6, s), db, 0.6, { fo: 0.05, label: "fire in" }));
[[0.7, -20], [2.2, -23]].forEach(([s, db]) => one("fire-whoosh", S(6, s), db, 1.0, { pre: rate(0.7), fo: 0.5 }));
["ring1", "ring2", "ring3"].forEach((k, i) => ring(H(6, k), -12 - i));
one("cg-iron-hiss", H(6, "hiss"), -19, 0.8, { take: 1, pre: "highpass=f=1800,", fo: 0.4 }); one("sizzle", H(6, "hiss", 0.02), -23, 0.5, { fo: 0.25 });
one("cl-breath", H(6, "hiss", -0.6), -23, 0.8, { take: 0 });
one("vl-drip", H(6, "drop"), -9, 0.6, { take: 0 });
one("door-slam-real", H(6, "window"), -20, 0.45, { take: 1, pre: "lowpass=f=1500,highpass=f=200,", pan: 0.6 }); one("glass-tap-nail", H(6, "window", 0.05), -14, 0.25, { fo: 0.15, pan: 0.6 });
one("fire-whoosh", H(6, "window", 0.18), -8, 1.0, { fo: 0.5, pan: [-0.4, 0.6, 0.5] });
gallop(H(6, "pushOff"), E(6), -4, -8, { pan0: 0, pan1: 0.7, stride: 0.32 });
// ==== 7: the hooves go away, the crying in them comes near
gallop(H(7, "away"), E(7, -0.15), -10, -27, { pan0: 0.5, pan1: 0.15, lp0: 4200, lp1: 700, stride: 0.4, stride1: 0.56 });
sob(false, 0.0, 1.6, H(7, "sob"), -17, { pre: "lowpass=f=2200,", pan: 0.3, fi: 0.5, fo: 0.25 });
sob(false, 1.5, 1.9, H(7, "sob", 1.45), -13, { pre: "lowpass=f=4500,", pan: 0.15, fi: 0.15, fo: 0.4 });
// ==== 8: morning; the bucket; his stamping
one("splash-small", H(8, "bucket"), -20, 0.8, { take: 0 }); one("thump-wood", H(8, "bucket", -0.05), -20, 0.3);
[0, 0.34, 0.62, 0.98, 1.3, 1.72].forEach((s, i) => { slice(shelf("thump-wood", i % 2).file, 0, H(8, "stamps", s), -17 - (i % 2) * 2, 0.3, { pre: rate(0.7) + "lowpass=f=600,", label: "his stamp", pan: -0.2 + 0.08 * i }); one("bus-dust", H(8, "stamps", s), -29, 0.3, { fo: 0.1 }); });
// ==== 9: the rope
one("leather-rub", H(9, "slip", 0.02), -13, 0.6, { pre: "highpass=f=500," }); one("ax-creak", H(9, "squeak"), -13, 0.45, { take: 2, pre: rate(1.5) });
one("hand-pat", H(9, "grab"), -10, 0.3, { take: 1 }); one("leather-rub", H(9, "grab", 0.07), -19, 0.35, { pre: "highpass=f=300," }); one("thump-wood", H(9, "grab", 0.04), -19, 0.25);
// ==== 10: the string squeak of the hand, the bar's fire, the well
one("violin-scrape", H(10, "choke", 0.015), -26, 0.1, { take: 0, pre: "highpass=f=2500," + rate(1.5), fo: 0.05 });
one("bs-coals", H(10, "bar"), -8, H(10, "barCut") - H(10, "bar"), { take: 0, on: true, stop: H(10, "barCut"), fo: 0.012 });
one("vl-drip", H(10, "drip1"), -17, 0.8, { take: 2 }); one("vl-drip", H(10, "drip2"), -21, 0.6, { take: 4 });
// ==== 11: crickets until "loved"; her head melts
one("sizzle", H(11, "melt"), -21, 0.75, { pre: "lowpass=f=5000,highpass=f=900,", fo: 0.35 });
// ==== 12: cloth, a caught wrist
one("bb-cloth", H(12, "dead", -0.2), -18, 0.6, { take: 1 }); one("hand-pat", H(12, "dead"), -12, 0.34, { take: 1 }); one("leather-rub", H(12, "dead", 0.06), -24, 0.3);
// ==== 12: the fire's breath inside her voice, very quiet; the ring, very faint, as the embers light
[[0.35, -27], [2.0, -28], [3.4, -28]].forEach(([s, db]) => slice(REV, 0, S(12, s), db, 0.6, { fo: 0.05, label: "fire in" }));
ring(H(12, "bridle"), -26);
// ==== 14: into the cane; red; the scream that turns into a neigh; the cane goes down
one("vl-cloth-throw", H(14, "push"), -12, 0.34, { take: 0 });
one("steps-leaves", H(14, "cane"), -12, 0.9, { take: 1, on: true, pan: [0, 0.4, 0.9] }); one("steps-dry-grass", H(14, "cane", 0.1), -15, 0.8, { on: true, pan: 0.25 });
one("oven-roar", H(14, "burst"), -7, 1.1, { take: 1, on: true, stop: H(14, "cut"), fo: 0.05 }); slice(drumFile, 0, H(14, "burst"), -9, 0.9, { pre: rate(0.75), fo: 0.4, label: "whoomp" });
const SC0 = H(14, "scream"), XF = 0.35;
cut("scream-woman", 1, 0.06, SC0, -7, 0.8, { fi: 0.02, fo: XF });
slice(shelf("horse-whinny").file, 1.45, SC0 + 0.8 - XF, -6, H(14, "cut") - (SC0 + 0.8 - XF), { pre: rate(0.9), fi: XF, fo: 0.02, label: "whinny" });
for (let i = 0; i < 6; i++) { const t = H(14, "caneBreak", i * 0.11); one(i % 2 ? "stick-snap" : "branch-crack", t, -10 - i, 0.3, { take: i % 2, pan: -0.1 + 0.15 * i, stop: H(14, "cut"), fo: 0.05 }); }
one("steps-leaves", H(14, "caneBreak"), -17, H(14, "caneEnd") - H(14, "caneBreak"), { take: 0, pre: rate(1.3), pan: [0, 0.8, 0.8], stop: H(14, "cut"), fo: 0.1 });
// ==== 15: one dog far, one lamp blown out, then nothing
one("dog-bark-far", H(15, "dog"), -24, 0.7, { pan: -0.6 }); one("bs-snuff", H(15, "lamp"), -19, 0.6, { take: 0 });
// ==== 16: the jacket; hooves from very far
one("vl-cloth-throw", H(16, "jacket"), -18, 0.34, { take: 1 }); one("bb-cloth", H(16, "jacket", 0.2), -23, 0.6, { take: 2 });
gallop(H(16, "hooves"), H(16, "end"), -26, -12, { pan0: -0.2, pan1: -0.6, lp0: 500, lp1: 2500, stride: 0.44, stride1: 0.34 });
// ==== 17: it goes past, left to right
gallop(H(17, "start"), H(17, "peak"), -12, -4, { pan0: -0.9, pan1: 0, stride: 0.34, stride1: 0.3 });
gallop(H(17, "peak"), E(17), -4, -17, { pan0: 0, pan1: 0.9, stride: 0.3, stride1: 0.34, lp0: 9000, lp1: 1800 });
one("kr-roar", H(17, "peak"), -14, 1.4, { take: 2, fo: 0.6, pan: [-0.3, 0.7, 1.2], pre: "highpass=f=200," });
one("oven-roar", H(17, "peak", -0.5), -10, 2.0, { take: 2, on: true, pan: [-0.8, 0.8, 1.8], stop: H(18, "gone"), fo: 0.5 });
sob(false, 7.3, 1.6, H(17, "peak", -0.55), -11, { pan: [-0.7, 0.7, 1.4] });
one("wind-gust", H(17, "peak", 0.3), -16, 1.5, { stop: H(18, "gone"), fo: 0.4, pan: 0.4 }); one("bus-dust", H(17, "peak", 0.25), -20, 1.2, { stop: H(18, "gone"), fo: 0.4, pan: 0.3 });
// ==== 18: only his shaking breath, until the smile
for (const [s, take, db] of [[0.45, 0, -19], [1.55, 1, -20]]) one("breath-scared", H(18, "gone", s - 0.45), db, 0.75, { take, on: true, stop: H(18, "smile"), fo: 0.15 });
one("bs-breath", H(18, "smile", -0.55), -22, 0.5, { take: 0, on: true, stop: H(18, "smile"), fo: 0.1 });
// ==== 19: one. two. all of them
hoof(H(19, "hoof1"), -10, { pan: 0.1, lp: 1600 }); hoof(H(19, "hoof2"), -8, { pan: 0.05, lp: 2600 });
gallop(H(19, "all"), H(19, "cut"), -14, -3, { lp0: 2500, lp1: 12000, stride: 0.34, stride1: 0.2 });
// ==== 20: the hand on the red iron; the straps; her fire screams
one("cg-iron-hiss", H(20, "hand"), -7, 2.2, { take: 0, fo: 1.0 }); one("sizzle", H(20, "hand", 0.03), -10, 1.6, { pre: rate(0.85), fo: 0.8 });
one("leather-rub", H(20, "straps"), -11, 1.0, { pre: "highpass=f=200," }); one("kr-chain-snap", H(20, "straps", 0.1), -13, 0.5, { take: 0 }); one("leather-rub", H(20, "straps", 1.0), -13, 0.9, { pre: rate(1.2) });
one("scream-woman", H(20, "scream"), -11, 1.3, { take: 3, pre: rate(0.85) }); one("oven-roar", H(20, "scream", -0.1), -10, 2.0, { take: 1, fo: 0.8 });
one("horse-whinny", H(20, "drumsBack", 0.5), -13, 1.0, { on: false, pre: rate(0.85), stop: H(21, "dead"), fo: 0.05 });
bed([["fire-big", 0]], S(20), H(21, "dead"), -27, { pre: "highpass=f=200,", fi: 0.05, fo: 0.01 });
// ==== 21: torn off; nothing; two breaths
one("iron-slam", H(21, "tear"), -6, 0.3, { take: 1, stop: H(21, "dead"), fo: 0.03 }); one("kr-chain-snap", H(21, "tear"), -5, 0.3, { take: 3, stop: H(21, "dead"), fo: 0.03 }); ring(H(21, "tear", 0.01), -8);
one("cloth-tear", H(21, "tear", 0.03), -12, 0.2, { take: 1, stop: H(21, "dead"), fo: 0.03 });
one("bs-breath", H(21, "breath1"), -17, 0.6, { take: 0 }); one("cl-breath", H(21, "breath2"), -18, 0.55, { take: 0, pre: rate(1.3) });
// ==== 22: smoke, a bird
one("sizzle", H(22, "smoke"), -25, 1.6, { pre: rate(0.7) + "highpass=f=1200,", fo: 1.0 }); one("s2-larks", H(22, "bird"), -23, 2.5, { take: 1, on: true, fo: 0.8, pan: 0.45 });
ring(S(20, 0.82), -14);
// ==== 23: porch wood
one("s2-floor", H(23, "porch"), -18, 0.4, { take: 0 }); one("chair-moan", H(23, "porch", 1.9), -24, 1.0, { pre: rate(0.8) }); one("s2-floor", H(23, "held", -0.5), -22, 0.4, { take: 2 });
// ==== 24: the cart leaves; night; the twitch; lid, key, he sits on it
one("horse-walk", H(24, "cart"), -17, 1.75, { on: true, pan: [0, 0.8, 1.7], stop: H(24, "B"), fo: 0.25 });
one("men-laugh", H(24, "cart", 0.3), -27, 1.2, { take: 1, on: true, pre: "lowpass=f=1400,highpass=f=300,", stop: H(24, "B"), fo: 0.3, pan: 0.6 });
const TW = H(24, "twitch");
slice(shelf("iron-slam", 1).file, shelf("iron-slam", 1).skip, TW - 0.005, -3, 0.28, { pre: rate(0.9), fo: 0.06, label: "TWITCH iron" });
one("thump-wood", TW, -2, 0.3, { take: 1 }); one("knock-three", TW, -8, 0.15, { fo: 0.05 });
ring(TW + 0.03, -11);
one("chest-lid", H(24, "lid"), -9, 0.55, { fo: 0.15 }); one("vl-key-lock", H(24, "key"), -13, 0.7, { take: 0 }); one("chair-moan", H(24, "sit"), -15, 1.1, { pre: rate(0.75) }); one("dr-mattress-creak", H(24, "sit", 0.05), -21, 0.9, { take: 3 });
// ==== 25: the same creak, softer
one("dr-mattress-creak", H(25, "creak"), -14, 1.9, { take: 1, on: true }); one("ax-creak", H(25, "creak", 0.05), -19, 0.9, { take: 1, on: true });
one("wheeze", H(25, "creak", 0.02), -26, 0.9, { on: true, fo: 0.3 });
// ==== 26: a clock; it stops; embers; the chest bursts
const CK = H(26, "stop");
cut("clock-tick", 0, shelf("clock-tick", 0).skip, H(26, "tick", 0.02), -16, CK - H(26, "tick", 0.02) - 0.01, { fo: 0.01 });
one("sizzle", H(26, "ember"), -26, 3.4, { on: true, pre: rate(0.65) + "highpass=f=1500,", fi: 0.5, fo: 0.4 });
bed([["coals", 0]], H(26, "ember"), H(26, "burst"), -40, { pre: "highpass=f=250,", fi: 0.6, fo: 0.02 });
const BU = H(26, "burst");
one("wood-crack", BU, -4, 1.0, { fo: 0.4 }); one("golem-cart-crash", BU + 0.03, -12, 1.2, { fo: 0.5 }); one("iron-slam", BU + 0.01, -7, 0.9, { take: 0 });
one("oven-roar", BU, -7, 2.0, { take: 0, on: true, stop: S(27, 0.7), fo: 0.9 });
// ==== 27: her old crying, far; wind in the cane; bare feet; the ground thuds where the print changes
sob(true, 0.0, 3.4, H(27, "cry"), -20, { pre: "lowpass=f=2000,aecho=0.9:0.85:90|170:0.25|0.15,", pan: 0.55, fi: 0.6 });
bed([["wind-grass", 0]], S(27), S(28), -36, { pre: "highpass=f=300,", fi: 0.4, fo: 0.2 });
[0, 0.55, 1.1, 1.6, 2.1].forEach((s, i) => one("iz-barestep", H(27, "step1", s), -16 - (i % 2), 0.45, { take: i % 3, pan: -0.25 + 0.1 * i }));
hoof(H(27, "hoofThud"), -9, { lp: 900 }); slice(drumFile, 0, H(27, "hoofThud"), -11, 0.9, { pre: "lowpass=f=300,", fo: 0.5, label: "ground thud" }); hoof(H(27, "hoofThud", 0.55), -13, { lp: 900 });
// ==== 28: the fire breathes; the ring
one("body-fall", S(28, 0.3), -14, 0.57, { take: 1 }); one("bus-dust", S(28, 0.35), -24, 0.9, { fo: 0.5 });
[[0.45, -15], [2.35, -17]].forEach(([s, db]) => { slice(REV, 0, S(28, s), db, 0.6, { fo: 0.03, label: "fire in" }); one("fire-whoosh", S(28, s + 0.62), db, 1.0, { pre: rate(0.75), fo: 0.5 }); });
ring(H(28, "ring1"), -12); ring(H(28, "ring2"), -14);
// ==== 29: the ring swings; eyes shut; the fire huffs out; the old sob VERY close
ring(H(29, "ring"), -12); one("bs-snuff", H(29, "shut"), -14, 0.8, { take: 1 }); slice(REV, 0, H(29, "shut", -0.3), -20, 0.32, { fo: 0.02, label: "huff" });
sob(true, 4.55, 0.75, H(29, "sob"), -8, { pre: "equalizer=f=200:t=q:w=1:g=3,", fi: 0.06, fo: 0.15 });
sob(true, 7.3, 0.85, H(29, "sob", 0.78), -8, { pre: "equalizer=f=200:t=q:w=1:g=3,", fi: 0.06, fo: 0.2 });
// ==== 30: it walks away, sobbing; a bird
for (let i = 0; i < 5; i++) { const t = H(30, "away", i * 0.55); hoof(t, -12 - i * 2.2, { pan: 0.1 + 0.1 * i, lp: 3000 - 450 * i }); hoof(t + 0.17, -17 - i * 2.2, { pan: 0.1 + 0.1 * i, lp: 3000 - 450 * i }); }
sob(true, 0.2, 2.4, H(30, "away", 0.1), -16, { pre: "lowpass=f=2600,aecho=0.9:0.8:110:0.2,", pan: 0.3, fo: 0.8 });
one("owl-hoot", H(30, "bird"), -24, 1.0, { take: 0, pan: -0.6, stop: E(30, 0.3), fo: 0.3 });
// ==== 31: only far hooves; the hand opens on the dust
for (let t = S(31, 0.15), i = 0; t < H(32, "stop") - 0.05; t += [0.56, 0.62, 0.53, 0.6][i % 4], i++) { hoof(t, -23, { pan: 0.4, lp: 900 }); if (t + 0.2 < H(32, "stop")) hoof(t + 0.2, -27, { pan: 0.4, lp: 900 }); }
one("iz-handlaid", H(31, "hand"), -26, 0.8, { take: 0 }); one("bus-dust", H(31, "hand", 0.05), -32, 0.5, { fo: 0.2 });
// ==== 32: the hooves stop; one hoof; CUT
hoof(H(32, "hoof"), -5, { pan: 0.1 });

// ==== rooms and weather (no hum: real fire, wind, crickets, birds)
const HP = "highpass=f=250,";
bed([["fire-crackle", 0], ["fire-crackle", 1]], S(3), S(5), -36, { pre: HP, fi: 0.5 });
bed([["fire-crackle", 1], ["fire-crackle", 0]], S(5), S(7), -43, { pre: HP });
bed([["crickets", 0]], S(7), E(7), -46, { pre: HP });
bed([["vl-m-morning", 0]], S(8), H(10, "bar"), -38, { fi: 0.15, fo: 0.02 });
bed([["crickets", 0]], S(11), H(11, "loved"), -36, { pre: HP, fi: 0.3, fo: 0.03 });
bed([["coals", 0]], S(12), E(12), -47, { pre: HP });
bed([["wind-grass", 0]], S(14), H(14, "burst"), -38, { pre: HP, fi: 0.1, fo: 0.05 });
bed([["wind-grass", 0]], S(16), S(17), -50, { pre: HP });
bed([["birds-bush", 0]], S(22, 1.5), E(22), -48, { pre: HP, fi: 1.5 });
bed([["birds-bush", 0]], S(23), H(24, "B"), -43, { pre: HP + "lowpass=f=6000,", fi: 0.3, fo: 0.1, pan: -0.25 });
bed([["crickets-one", 0]], H(24, "B"), E(24), -45, { fi: 0.1, fo: 0.2, pan: 0.4 });
bed([["fire-crackle", 0]], S(28), H(29, "shut"), -36, { pre: HP, fi: 0.02, fo: 0.05 });
bed([["fire-crackle", 1]], H(29, "shut", 0.5), E(29), -50, { pre: HP });
bed([["crickets", 1]], S(30), S(31), -46, { pre: HP, fo: 0.8 });

// ---- mix, master
const k = ins.length / 2, pre = `${TMP}/pre.wav`, rest = `${TMP}/rest.wav`;
const bus = (a, b, o) => Array.from({ length: b - a }, (_, i) => `[a${i + a}]`).join("") + `amix=inputs=${b - a}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(3)}${o}`;
// real silence: nothing but the voices and the named sounds
const QUIET = [[H(15, "quiet", 0.0), S(16)], [H(21, "dead"), H(21, "breath1", -0.03)], [H(18, "smile"), H(19, "hoof1", -0.04)], [H(24, "twitch", -0.3), H(24, "twitch", -0.012)], [H(26, "stop"), H(26, "ember")]];
const EXTRA = [["L18", 6]]; // [line, dB]: everything but the voices steps back further under these lines
const GATE = `volume='${QUIET.map(([a, b]) => `(1-min(clip((t-${a.toFixed(3)})/0.012,0,1),clip((${b.toFixed(3)}-t)/0.008,0,1)))`).join("*")}${EXTRA.map(([id, d]) => { const l = LINE[id]; return `*(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(l.at - 0.14).toFixed(2)})/0.12,0,1),clip((${(l.end + 0.2).toFixed(2)}-t)/0.2,0,1)))`; }).join("")}':eval=frame`;
const graph = f.join(";") + ";" + bus(0, NV, ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,asplit=2[v][sc]") + ";" + bus(NV, k, "[r0]") +
  `;[r0][sc]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=240:makeup=1,asetnsamples=64,${GATE},asplit=2[r][ro];[v][r]amix=inputs=2:normalize=0,highpass=f=45,atrim=0:${DUR.toFixed(3)},afade=t=out:st=${(DUR - 0.008).toFixed(3)}:d=0.008[out];[ro]highpass=f=45,atrim=0:${DUR.toFixed(3)}[rest]`;
writeFileSync(`${TMP}/graph.txt`, graph);
ff(...ins, "-filter_complex_script", `${TMP}/graph.txt`, "-map", "[out]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le", pre, "-map", "[rest]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le", rest);
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null;
for (let p = 0; p < 6; p++) { ff("-i", pre, "-af", `volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.79:attack=2:release=60:level=false,aresample=44100`, "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", mixPath); m = loud(mixPath); if (Math.abs(m.I + 14) < 0.2) break; gain += -14 - m.I; }
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| loops: none (no aloop)");

// ---- checks
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = []) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-af", `pan=mono|c0=0.5*c0+0.5*c1${extra.length ? "," + extra[1] : ""}`, "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const sq = (a, spans) => { let s = 0, n = 0; for (const [t0, t1] of spans) for (let i = Math.round(t0 * SR); i < Math.min(a.length, Math.round(t1 * SR)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const rms = (a, t0, t1) => sq(a, [[t0, t1]]);
const pk = (a, t0, t1) => { let v = 0; for (let i = Math.round(t0 * SR); i < Math.min(a.length, Math.round(t1 * SR)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], xm = pcm(mixPath, bp), xr = pcm(rest, bp), fm = pcm(mixPath), rf = pcm(rest), out = [];
for (const id of ORDER) { const l = LINE[id], v = TJ.lines[id].voiced ?? [[l.at, l.end]]; out.push([id, (sq(xm, v) - sq(xr, v) - gain).toFixed(1), sq(fm, v).toFixed(1)]); }
console.log("line: dB over music+sounds (1-4 kHz) / level:", out.map((o) => `${o[0]} ${o[1]}/${o[2]}`).join("  "));
console.log("under 6 dB:", out.filter((o) => +o[1] < 6).map((o) => `${o[0]}(${o[1]})`).join(" ") || "none");
console.log("per shot rms/peak:", TJ.shots.map((s) => `${s.shot}:${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)}`).join("  "));
console.log("real silences (peak dBFS):", [["15 end", S(16, -0.6), S(16, -0.02)], ["18 smile (after L17 ends)", LINE.L17.at + TJ.lines.L17.voEnd - TJ.lines.L17.at + 0.3, H(19, "hoof1", -0.1)], ["21", H(21, "dead", 0.03), H(21, "breath1", -0.12)], ["24 before twitch", H(24, "twitch", -0.28), H(24, "twitch", -0.03)], ["26 clock stopped", H(26, "stop", 0.03), H(26, "ember", -0.05)]].map(([n, a, b]) => `${n} ${a.toFixed(2)}-${b.toFixed(2)}: ${pk(fm, a, b).toFixed(0)}`).join(" | "));
console.log("same windows without the voices (before master):", [["24 before twitch", H(24, "twitch", -0.28), H(24, "twitch", -0.03)], ["18 smile", H(18, "smile", 0.02), H(19, "hoof1", -0.05)]].map(([n, a, b]) => `${n}: ${pk(rf, a, b).toFixed(0)}`).join(" | "));
console.log("last 5 ms peak:", pk(fm, DUR - 0.001, DUR).toFixed(0), "| last 0.1 s rms:", rms(fm, DUR - 0.1, DUR).toFixed(0));
copyFileSync(D + "sound/score.json", dirname(mixPath) + "/score.json");
writeFileSync(`${TMP}/rows.txt`, rows.map((r) => r.join(" ")).join("\n"));
