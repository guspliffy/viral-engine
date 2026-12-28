// Sound mix for La Cegua: voices + the score (sound/score.py) + real recordings -> one stereo wav at the board's 1x clock.
// REBUILD after a new timing, from the repo root (nothing typed by hand, every position comes from timing.json):
//   nice -n 19 python3 storyboards/series/legend/la-cegua/sound/score.py && nice -n 19 node storyboards/series/legend/la-cegua/ce-mix.mjs
//   -> /mnt/project-files/videos/folklore-legend/la-cegua/sound/mix-1x.wav (other path: first argument); prints the checks. TABLE=1 prints every sound.
// A line listed in timing.json `draft` or without out/legend-ce/vo/<id>.wav is left out and named. Extra calls are read from out/legend-ce/kids if there.
// TEST ONLY: VO=<dir> reads stand-in takes <id>.wav (also for draft lines).
// Recordings: sound/fx (cut by sound/cuts.py from freesound.org, all CC0, listed there) and the shelf's assets/sfx/real (FSD50K, CC0 only). No generated sound.
// Buses: vo | mus (score) | fx (effects) | bed (hooves loops, wind, grass, crickets) | solo (the jaw, the bone click at the cut, the mare's soft breath: heard inside the holes).
// Under every line the band 0.9-5 kHz of everything else steps back by as much as THIS line needs (measured) until the voice is 6 dB over it (1-4 kHz).
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), SC = J("sound/score.json"), FI = J("sound/fx.json"), Q = TJ.cues;
if (JSON.stringify(SC.cues) !== JSON.stringify(Q) || Math.abs(SC.end - TJ.end) > 1e-6) throw new Error("score.json belongs to another timing: run sound/score.py first");
const OUT = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/la-cegua/sound/mix-1x.wav";
const TEST = process.env.VO, VO = TEST ?? "out/legend-ce/vo", KIDS = "out/legend-ce/kids", TMP = "out/legend-ce/mix";
mkdirSync(dirname(OUT), { recursive: true }); mkdirSync(TMP, { recursive: true });
const SR = 44100, DUR = TJ.end, BLACK = TJ.black, N = Math.round(DUR * SR), SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => { const f = SH[n].framings.find((f) => f[0] === k); if (!f) throw new Error(`shot ${n}: no framing ${k}`); return f[1] + s; };
const lin = (d) => Math.pow(10, d / 20), db = (v) => 20 * Math.log10(Math.max(v, 1e-9));

// ---------------- decoding (cached per file + filter)
const MEM = new Map(), silent = new Set();
const pcm = (file, pre = "", ch = 1) => {
  const key = `${file}|${pre}|${ch}`; if (MEM.has(key)) return MEM.get(key);
  const b = execFileSync("ffmpeg", ["-v", "error", "-i", file, ...(pre ? ["-af", pre] : []), "-ac", String(ch), "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 29 });
  const x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))); MEM.set(key, x); return x;
};
const peakOf = (x) => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); return m; };
const rmsOf = (x) => { let s = 0; for (const v of x) s += v * v; return Math.sqrt(s / Math.max(1, x.length)); };
// first moment within 12 dB of the loudest (2 ms windows): this is what lands on a cue
const attack = (x) => { const h = 88, e = []; for (let i = 0; i + h <= x.length; i += h) e.push(rmsOf(x.subarray(i, i + h))); const m = Math.max(...e); return Math.max(0, e.findIndex((v) => v >= m * 0.25)) * h / SR; };

// ---------------- buses
const BUS = Object.fromEntries(["vo", "mus", "fx", "bed", "solo"].map((b) => [b, [new Float32Array(N), new Float32Array(N)]]));
const ROWS = [], HITS = [];
const mix = (bus, x, t0, gain, pan = 0, env = null) => {   // x mono; pan = number or [from, to]
  const [L, R] = BUS[bus], i0 = Math.round(t0 * SR);
  for (let k = Math.max(0, -i0); k < x.length && i0 + k < N; k++) {
    const p = Array.isArray(pan) ? pan[0] + (pan[1] - pan[0]) * k / x.length : pan, v = x[k] * gain * (env ? env(k / SR, x.length / SR) : 1);
    L[i0 + k] += v * Math.min(1, 1 - p); R[i0 + k] += v * Math.min(1, 1 + p);
  }
};
const fades = (fi, fo) => (t, len) => Math.min(1, fi > 0 ? t / fi : 1, fo > 0 ? Math.max(0, len - t) / fo : 1);
// id: "fx:name" (sound/fx) or a shelf id (real recordings only)
const src = (id, take = 0) => {
  if (id.startsWith("fx:")) { const n = id.slice(3); if (!FI[n]) throw new Error(`no cut ${n}`); return { file: `${D}sound/fx/${n}.ogg`, skip: 0 }; }
  const s = shelf(id, take); if (!s.file.startsWith("assets/sfx/real/")) throw new Error(`${id}: not a recording (${s.file})`); return { file: s.file, skip: s.skip };
};
const filt = ({ rate = 1, hp = 0, lp = 0, eq = "" }) => [rate !== 1 ? `asetrate=${Math.round(SR * rate)},aresample=${SR}` : "", hp ? `highpass=f=${hp}` : "", lp ? `lowpass=f=${lp}` : "", eq].filter(Boolean).join(",");
// one sound: its attack on t (on: "start" = the slice begins at t), peak at `level` dBFS
const one = (id, t, level, { take = 0, from, len = 99, rate, hp, lp, eq, pan = 0, fi = 0.003, fo = 0.08, on = "attack", bus = "fx", hit, trem = 0 } = {}) => {
  const s = src(id, take), full = pcm(s.file, filt({ rate, hp, lp, eq })), a = Math.round((from ?? s.skip / (rate ?? 1)) * SR), x = full.subarray(a, Math.min(full.length, a + Math.round(len * SR)));
  const p = peakOf(x); if (p < 0.001) { silent.add(`${id}@${t.toFixed(2)}`); return; }
  const at = on === "attack" ? attack(x) : 0, t0 = t - at, f = fades(fi, Math.min(fo, x.length / SR / 2));
  mix(bus, x, t0, lin(level) / p, pan, trem ? (u, l) => f(u, l) * (1 - trem * (0.5 + 0.5 * Math.sin(2 * Math.PI * 6.3 * u))) : f);
  ROWS.push([t.toFixed(2), id, level, bus]); if (hit) HITS.push([hit, t, bus]);
};
// a continuous stretch a..b out of one or more recordings, crossfaded; level = rms (dBFS); gain(t) on top
const bed = (ids, a, b, level, { rate, hp, lp, eq, pan = 0, fi = 0.25, fo = 0.25, gain = null, bus = "bed", off = 0 } = {}) => {
  if (b - a < 0.05) return; let t = a, k = 0; const X = Math.min(0.4, (b - a) / 3);
  while (t < b - 0.02) {
    const [id, take] = [].concat(ids[k % ids.length]), s = src(id, take ?? 0), full = pcm(s.file, filt({ rate, hp, lp, eq })), L = full.length / SR, want = Math.min(b - t, L - 0.1);
    const room = L - want - 0.05, ss = room > 0 ? (off * 1.7 + k * 2.3) % room : 0, x = full.subarray(Math.round(ss * SR), Math.round((ss + want) * SR)), last = t + want >= b - 0.02;
    const r = rmsOf(x); if (r < 0.0003) silent.add(`${id}@${a.toFixed(2)}`); const f = fades(k ? X : fi, last ? fo : X), t0 = t;
    mix(bus, x, t, lin(level) / Math.max(r, 1e-5), pan, gain ? (u, l) => f(u, l) * gain(t0 + u) : f);
    if (last) break; t += want - X; k++;
  }
  ROWS.push([a.toFixed(2), `bed ${[].concat(ids[0])[0]} to ${b.toFixed(2)}`, level, bus]);
};
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------------- voices
const ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at), LN = TJ.lines;
const shotOf = (t) => TJ.shots.find((s) => t < s.t1 - 1e-6) ?? TJ.shots.at(-1);
const TAKE = (id) => `${VO}/${id}.wav`, HAVE = ORDER.filter((id) => (TEST || !(TJ.draft ?? []).includes(id)) && existsSync(TAKE(id))), MISSING = ORDER.filter((id) => !HAVE.includes(id));
const lufs = (file, pre) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `aformat=channel_layouts=mono,${pre ? pre + "," : ""}apad=pad_dur=0.5,ebur128`, "-f", "null", "-"], { encoding: "utf8" }).stderr; return parseFloat(e.slice(e.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)[1]); };
const CLOSE = "highpass=f=75,equalizer=f=300:t=o:w=1.4:g=1,equalizer=f=2800:t=o:w=1.4:g=1.5";
const OPEN = "highpass=f=140,lowpass=f=8500,equalizer=f=2600:t=o:w=1.4:g=2,aecho=1:0.93:61|109:0.09|0.05";                 // the girl on the road
const DRY = "highpass=f=80,equalizer=f=190:t=o:w=1.2:g=2.5,equalizer=f=3000:t=o:w=1.4:g=1.5,acompressor=threshold=-24dB:ratio=2.5:attack=4:release=90";   // the thing in the window: no room at all
const FAR = "highpass=f=380,lowpass=f=6500,equalizer=f=2800:t=o:w=1.4:g=3,aecho=1:0.85:127|233:0.2|0.11";                  // far away on the road
const voice = (file, t, pre, I, pan = 0) => { const x = pcm(file, `${pre},alimiter=limit=0.95:level=false`), g = lin(I - lufs(file, pre)), y = x.map((v) => Math.tanh(v * g / 0.9) * 0.9); if (peakOf(x) < 0.001) silent.add(file); mix("vo", y, t, 1, pan, fades(0.004, 0.02)); };
const girlLines = (n) => ORDER.filter((id) => LN[id].who === "G" && shotOf(LN[id].at).shot === n);
for (const id of HAVE) {
  const l = LN[id], n = shotOf(l.at).shot, pre = l.who !== "G" ? CLOSE : n >= 28 ? FAR : n === 24 || n === 26 ? DRY : n === 11 || n === 14 || n === 21 ? OPEN : CLOSE;
  voice(TAKE(id), l.at, pre, n >= 28 ? -22 : -19 - (l.dur < 0.6 ? 1.5 : 0));
}
// 22: her far voice calls on, quieter and further each time; the last one ends with the shot
const extra = existsSync(KIDS) ? readdirSync(KIDS).filter((n) => n.endsWith(".wav")).sort().map((n) => `${KIDS}/${n}`) : [];
const pool = [...girlLines(21), ...girlLines(28)].filter((id) => HAVE.includes(id)).map(TAKE).concat(extra);
let calls = 0;
if (pool.length) {
  const dur = (p) => pcm(p).length / SR, a = Q.call22[0], last = pool[1 % pool.length], end = S(23) - Math.min(dur(last), 2.4);
  for (let i = 0; i < 4; i++) { const p = i === 3 ? last : pool[i % pool.length], t = a + (end - a) * i / 3; voice(p, t, `${FAR},lowpass=f=${5200 - 800 * i}`, -26 - 2.5 * i, [-0.25, -0.4, -0.55, -0.6][i]); calls++; }
}

// ---------------- effects, shot by shot
const G1 = [["fx:gallop-1"], ["fx:gallop-2"], ["fx:gallop-3"]], CRICK = [["crickets", 0], ["crickets", 1]], GRASS = [["wind-grass", 0]], WIND = [["wind-howl", 1], ["wind-howl", 2]];
const snort = (k, t, l, o = {}) => one(`fx:snort-${k}`, t, l, o);
const hoof = (i, t, l, o = {}) => one(`fx:hoof-${1 + (i % 4)}`, t, l, o);
const bone = (t, l, o = {}) => one("bone-crack", t, l, { len: 0.12, hp: 700, fo: 0.05, ...o });
const cloth = (t, l, len = 0.35, o = {}) => one("cloth-flap", t, l, { from: 2.35, len, hp: 200, fi: 0.02, fo: 0.12, ...o });
const leather = (t, l, len = 0.6, o = {}) => one("leather-rub", t, l, { from: 2.3, len, hp: 150, fi: 0.02, fo: 0.15, ...o });
const tick = (t, l, o = {}) => one("fx:tick", t, l, { fo: 0.03, ...o });                                  // ALWAYS this one sound
const man = (id, t, l, o = {}) => one(id, t, l, { on: "start", hp: 180, fi: 0.05, fo: 0.2, ...o });       // the father breathing
const girl = (k, t, l, o = {}) => one(`fx:girl-breath-${k}`, t, l, { on: "start", fi: 0.08, fo: 0.25, pan: 0.1, ...o });

// wind and grass
bed(GRASS, 0, S(4), -38, { hp: 250, fi: 0.004 }); bed(WIND, 0, S(4), -40, { lp: 2500, fi: 0.004 }); bed(GRASS, S(4), Q.cut4, -46, { hp: 300 });
bed(GRASS, Q.cut4 + 0.4, S(6), -36, { hp: 250, off: 1 }); bed(GRASS, Q.press7, S(9), -38, { hp: 250, off: 2 });
bed(WIND, S(9), S(10), -40, { lp: 2000, off: 1 }); bed(GRASS, S(9), S(10), -45, { hp: 300, off: 3 });
bed(WIND, S(10), S(11), -41, { lp: 1100, off: 2, fi: 0.5 });
bed(WIND, S(11), S(19), -52, { lp: 1200, off: 3 }); bed(WIND, S(13), S(14), -41, { lp: 1800, off: 4 });
bed(WIND, S(20), S(23), -46, { lp: 1800, off: 5 }); bed(WIND, S(23), S(28), -55, { lp: 700, off: 6 });
// crickets: none near La Cegua; near and warm around the girl
const cr = (a, b, l, o = {}) => bed(CRICK, a, b, l, { hp: 900, pan: 0.15, ...o });
cr(Q.stop10 + 0.45, S(11), -52, { lp: 5000, fi: 1.5, fo: 0.1 });                                            // 10: begin, far
cr(S(11), S(15), -36, { off: 1, fi: 0.1 });
cr(S(15), S(16), -34, { off: 2, gain: (t) => lin(-3 + 5 * Math.min(1, (t - S(15)) / (S(16) - S(15)))) });    // 15: closer
cr(S(16), S(18), -40, { off: 3 }); cr(S(18), Q.down19, -35, { off: 4 }); cr(S(20), S(23), -37, { off: 5, fi: 0.6 });
cr(Q.door23 - 0.5, Q.door23, -38, { off: 6, fi: 0.05, fo: 0.008 });                                          // they stop dead
cr(S(28, 0.12), BLACK, -46, { lp: 4500, off: 7, fi: 0.15, fo: 0.008 });                                      // 28: far

// 1: loud at once
bed(G1, 0, S(2), -20, { fi: 0.002, fo: 0.02, gain: (t) => (t < 0.25 ? 1.5 : 1) });
one("fx:tremble", 0.05, -9, { len: 1.6, fo: 0.3, pan: -0.2 }); snort(1, Math.min(1.62, S(2) - 0.4), -11, { pan: -0.2 });
man("breath-panic", 0.2, -23, { len: 1.9, pan: 0.2 });
// 2: her scream; leather; rope; three strains
bed(G1, S(2), S(4), -25, { off: 1, fi: 0.02 });
one("fx:scream", Q.buck2[0], -4, { hit: "buck2 scream" }); one("fx:neigh-2", Q.buck2[1], -9, { pan: -0.2, hit: "buck2 second" });
one("fx:saddle-1", Q.buck2[0] + 0.3, -15, { pan: 0.1 }); one("rope-cut", Q.buck2[1] + 0.15, -20, { len: 0.6, hp: 200 });
Q.pull2.forEach((t, i) => { cloth(t, -10 + i, 0.3, { hit: `pull2.${i + 1}` }); leather(t + 0.03, -18, 0.35); bone(t + 0.12, -19 + i, { take: i, pan: 0.2 }); });
// 3: the loose jaw: one small bone click for every word; breath
Q.clicks3.forEach((t, i) => { bone(t, -12 - (i % 3), { take: i % 3, len: 0.07, hp: 1100, pan: 0.3, hit: `clicks3.${i + 1}` }); });
man("breath-panic", S(3, 0.1), -26, { take: 1, len: Math.max(0.3, S(4) - S(3) - 0.2), pan: -0.1 });
// 4: dusk: evening birds; she snorts and stamps: no
bed([["birds-bush", 0]], S(4), Q.cut4, -47, { hp: 700, fo: 0.008, pan: -0.3 });
snort(3, S(4, 0.55), -17, { pan: -0.35 }); hoof(0, S(4, 1.55), -16, { pan: -0.35, lp: 3500 }); hoof(2, S(4, 1.9), -18, { pan: -0.35, lp: 3500 });
snort(2, F(4, "B", 0.25), -18, { pan: -0.3 }); hoof(1, F(4, "B", 0.75), -15, { pan: -0.35, lp: 3500 });
// cut4: everything stops; one bone click; then hooves
bone(Q.cut4 + 0.05, -9, { take: 0, len: 0.2, bus: "solo", hit: "cut4 bone" });
[0.42, 0.68, 0.9, 1.1, 1.28, 1.44, 1.6, 1.74].forEach((d, i) => { if (Q.cut4 + d < Q.bolt5 - 0.08) hoof(i, Q.cut4 + d, -9 + i * 0.5, { pan: -0.3 + 0.08 * i, hit: i ? null : "cut4 hooves" }); });
// 5: she bolts; grass whips past
bed(G1, Q.bolt5, S(6), -23, { rate: 1.1, fi: 0.004, fo: 0.008, off: 2 }); bed([["run-wet-grass"]], Q.bolt5, S(6), -32, { hp: 500, fi: 0.02, fo: 0.008 });
one("fx:neigh-3", Q.bolt5, -6, { hit: "bolt5" });
Q.whips5.forEach((t, i) => one("steps-dry-grass", t, -6 + (i % 2), { from: 0.55 + 0.2 * (i % 4), len: 0.17, hp: 1500, pan: i % 2 ? [-0.9, 0.2] : [0.9, -0.2], fo: 0.08, hit: `whips5.${i + 1}` }));
// 6: out. Only the jaw opening (leather, sinew, old wood) and his breath
one("fx:creak-low", Q.open6[0], -13, { from: 0, len: 1.3, rate: 0.72, lp: 2600, bus: "solo", fi: 0.02, fo: 0.3, hit: "open6" });
one("leather-rub", Q.open6[0] + 0.1, -19, { from: 1.9, len: 1.2, rate: 0.6, bus: "solo", on: "start", fi: 0.15, fo: 0.3 });
one("eat-wet", Q.open6[0] + 0.25, -19, { len: 0.9, rate: 0.7, lp: 4000, bus: "solo", on: "start", fi: 0.1, fo: 0.3, pan: 0.25 });
one("fx:creak-mid", Q.open6[0] + 0.85, -18, { rate: 0.65, lp: 2200, bus: "solo", pan: 0.25 });
man("breath-heavy", S(6, 0.15), -20, { take: 1, len: Q.press7 - S(6) - 0.2, bus: "solo", pan: -0.15 });
// 7: teeth on skin; hooves and drums come back; the bag
one("eat-wet", Q.press7, -9, { len: 0.3, hp: 500, fo: 0.1, pan: 0.2, hit: "press7" }); bone(Q.press7 + 0.06, -14, { take: 1, pan: 0.2 });
bed(G1, Q.press7, Q.fall8[1], -26, { fi: 0.05, off: 3, fo: 0.2 });
cloth(Q.bag7, -7, 0.45, { pan: -0.2, hit: "bag7" }); cloth(Q.bag7 + 0.5, -14, 0.3, { from: 1.4, pan: -0.2 });
one("cloth-tear", Q.tear7, -5, { take: 2, len: 0.7, hp: 300, fo: 0.2, hit: "tear7" });
man("breath-panic", S(7, 0.3), -25, { len: S(8) - S(7) - 0.4, take: 1, pan: 0.15 });
// 8: the seeds like hard rain on dry earth, grass, bone
one("fx:seed-rain", Q.throw8, -5, { pan: [-0.5, 0.6], hit: "throw8" }); one("fx:seed-earth", Q.throw8 + 0.2, -10, { pan: [0.5, -0.4] });
one("fx:seed-rain", Q.throw8 + 0.5, -15, { rate: 1.25, hp: 1500, pan: -0.5 }); one("fx:seed-rain", Q.throw8 + 0.75, -17, { rate: 0.8, pan: 0.5 });
one("hail", Q.throw8 + 0.1, -20, { len: 1.3, on: "start", hp: 800, fi: 0.1, fo: 0.8 }); bone(Q.throw8 + 0.33, -18, { take: 1, len: 0.05 }); bone(Q.throw8 + 0.52, -21, { take: 0, len: 0.05, pan: 0.4 });
leather(Q.letgo8, -13, 0.4, { hit: "letgo8" }); cloth(Q.letgo8 + 0.05, -16, 0.5);
one("body-fall", Q.fall8[1], -6, { take: 0, lp: 3500, hit: "fall8" }); one("steps-dry-grass", Q.fall8[1] + 0.02, -13, { from: 0.55, len: 0.6, lp: 6000, fo: 0.3 });
cloth(Q.fall8[0], -18, 0.6, { from: 0.9 });
{ const a = Q.fall8[1], b = a + 2.0; bed(G1, a, Math.min(b, S(9, 0.8)), -23, { lp: 3000, off: 4, fi: 0.05, fo: 0.5, pan: 0.3, gain: (t) => lin(-20 * Math.min(1, (t - a) / 2.0)) }); }
// 9: ticks, dry fingers on earth, the jaw chews sideways
Q.ticks9.forEach((t, i) => { tick(t, -12, { pan: -0.1, hit: `ticks9.${i + 1}` });
  if (i < Q.ticks9.length - 1) { const gap = Q.ticks9[i + 1] - t; one("hands-rub-real", t + 0.12, -26, { from: 0.3 + 0.55 * i, len: Math.min(0.3, gap * 0.6), hp: 900, fi: 0.04, fo: 0.1, on: "start", pan: -0.25 }); if (i % 2) bone(t + gap / 2, -25, { take: 2, rate: 0.7, lp: 2500, len: 0.2, pan: 0.2 }); } });
// 10: fog: tired hooves, his breath, the ticks far away; then they stop
bed([["fx:walk"]], S(10), Q.stop10, -33, { rate: 0.8, lp: 3500, fo: 0.008, fi: 0.4 });
Q.ticks10.forEach((t, i) => tick(t, -23, { lp: 4500, pan: 0.45, hit: `ticks10.${i + 1}` }));
man("breath-slow", S(10, 0.2), -28, { len: Q.stop10 - S(10) - 0.2 }); man("breath-slow", Q.stop10 + 0.8, -28, { take: 1, len: Math.max(0.3, S(11) - Q.stop10 - 1.0) });
// 11: a real small child cries softly; she sniffs
one("fx:cry-1", Q.cry11, -13, { pan: 0.2, fo: 0.2, len: Math.max(0.6, TJ.lines[girlLines(11)[0]]?.at - Q.cry11 + 0.02 || 1.2), hit: "cry11" });
one("fx:sniff", Q.look11, -14, { len: 0.9, pan: 0.2, fo: 0.3, hit: "look11" });
girl(1, Math.max(Q.look11 + 0.95, S(11, 2.4)), -23, { len: Math.max(0.3, S(12) - Math.max(Q.look11 + 0.95, S(11, 2.4))) });
// 12: saddle leather
one("fx:saddle-2", Q.hand12[0], -15, { len: 0.5, pan: -0.15, hit: "hand12.1" }); one("fx:saddle-1", Q.hand12[1], -19, { len: 0.5, pan: -0.15, hit: "hand12.2" });
// 14: walking hooves on earth; they stop
bed([["fx:walk"]], S(14), Q.stop14, -30, { fi: 0.2, fo: 0.008, off: 2, gain: (t) => (t > Q.stop14 - 0.5 ? Math.max(0.5, (Q.stop14 - t) / 0.5) : 1) });
hoof(1, Q.stop14, -16, { hit: "stop14" }); hoof(3, Q.stop14 + 0.17, -23);
// 15: the father, then his long breath out
man("breath-slow", S(15, 0.1), -27, { len: 1.6 }); man("sigh-man", Q.drop15, -17, { take: 0, from: 0.33, len: Math.min(2.2, Q.breath16 - 0.4 - Q.drop15) });
// 16: small arms close; the mare breathes on the small foot, alone
Q.close16.forEach((t, i) => { cloth(t, -21 + i, 0.35, { from: 1.4 + 0.5 * i, pan: i ? 0.2 : -0.2, hit: `close16.${i + 1}` }); one("hand-pat", t + 0.12, -27, { take: i, lp: 2500, pan: i ? 0.2 : -0.2 }); });
girl(2, Q.close16[1] + 0.35, -26, { len: Math.max(0.3, Q.breath16 - Q.close16[1] - 0.55) });
one("fx:blow-soft", Q.breath16, -12, { bus: "solo", fi: 0.08, fo: 0.45, pan: -0.15, hit: "breath16" });
// 17: slow hooves; her breath
bed([["fx:walk"]], S(17), Q.down19, -35, { rate: 0.85, lp: 4000, off: 1, fo: 0.008 }); girl(1, S(17, 0.05), -27, { len: 1.2 }); girl(2, Math.min(Q.near17, S(18) - 0.5), -28, { len: 1.4 });
// 18: a tiny far knocking of small hands on a window pane, wrong and regular
for (let t = Q.wave18[0], i = 0; t < Math.min(Q.wave18[1] + 0.9, S(19) - 0.15); t += 0.24, i++) one("fx:pane", t, -16 - (i % 2) * 2, { rate: 1.3, hp: 500, lp: 3800, eq: "aecho=1:0.8:90:0.25", pan: -0.45, hit: i ? null : "wave18" });
// 19: his breath; then everything out
man("breath-slow", S(19, 0.15), -27, { take: 1, len: Math.max(0.3, Q.down19 - S(19) - 0.2) });
// 20: fingers opening on cloth, leather, his breath held; two bare feet on dry earth
man("breath-scared", S(20, 0.1), -26, { len: Math.max(0.2, Q.open20[0] - S(20) - 0.2), fo: 0.05 });
one("cloth-flap", Q.open20[0], -18, { from: 2.4, len: 0.2, hp: 500, fo: 0.08, hit: "open20.1" }); leather(Q.open20[1], -19, 0.25, { from: 2.44, hit: "open20.2" }); cloth(Q.open20[2], -20, 0.2, { from: 1.45, hp: 600, hit: "open20.3" });
[0, 0.3].forEach((d, i) => { one("hand-pat", Q.set20 + d, -14 - i, { take: i, rate: 0.7, lp: 1400, hit: i ? null : "set20" }); one("steps-gravel", Q.set20 + d + 0.01, -26, { from: 2.6 + i, len: 0.2, hp: 700, pan: i ? 0.2 : -0.2 }); });
man("sigh-man", Q.set20 + 0.7, -25, { take: 2, from: 0.97, len: Math.max(0.3, Math.min(1.4, S(21) - Q.set20 - 0.75)) });
// 21: her breath shakes
girl(1, S(21, 0.05), -19, { len: 1.6, trem: 0.55 }); girl(2, S(21, 1.75), -20, { len: Math.max(0.3, S(22) - S(21, 1.75)), trem: 0.55 });
// 22: heel on her side; she groans; slow unwilling hooves
snort(2, S(22, 0.25), -18, { pan: -0.2 }); hoof(0, S(22, 0.7), -20);
one("hand-pat", Q.kick22, -8, { take: 1, rate: 0.6, lp: 900, hit: "kick22" }); leather(Q.kick22 + 0.02, -15, 0.3); one("fx:groan", Q.kick22 + 0.12, -10, { pan: -0.15, hit: "kick22 groan" });
bed([["fx:walk"]], Q.go22, S(23), -31, { rate: 0.78, off: 3, fi: 0.1, fo: 0.02 }); man("breath-slow", S(22, 2.6), -30, { len: Math.max(0.3, S(23) - S(22, 2.7)) });
// 23: the hooves skid and stop; the scream of shot 2, held back, through the nose; trembling breath
[-0.3, -0.16, 0, 0.21, 0.5].forEach((d, i) => hoof(i, Q.door23 + d, [-17, -13, -8, -15, -21][i], { hit: d === 0 ? "door23" : null }));
one("steps-gravel", Q.door23 + 0.01, -15, { from: 2.5, len: 0.55, rate: 0.8, fi: 0.01, fo: 0.3, on: "start" });
one("fx:scream", Q.scream23, -13, { rate: 0.9, lp: 2400, eq: "equalizer=f=950:t=o:w=1:g=8,equalizer=f=2600:t=o:w=1.5:g=-3", pan: -0.2, hit: "scream23" });
one("fx:tremble", Q.scream23 + 1.25, -17, { len: Math.max(0.3, S(24) - Q.scream23 - 1.2), pan: -0.2, fo: 0.3 });
// 24: a candle; her hooves scrape backwards
one("match-candle", S(24, 0.05), -28, { pan: 0.4 });
[0.2, 0.85, 1.55].forEach((d, i) => { const t = Q.still24 + d; if (t > S(25) - 0.2) return; hoof(i + 1, t, -17, { pan: -0.35, rate: 0.85 }); one("steps-gravel", t + 0.05, -22, { from: 4.2 + i, len: 0.35, rate: 0.75, on: "start", fi: 0.05, fo: 0.15, pan: -0.35 }); });
// 25: his breath of relief; she trembles under him: bit and rope
man("sigh-man", Q.laugh25, -18, { take: 1, from: 0.37, len: 1.0 }); man("breath-slow", S(25, 1.2), -28, { take: 1, len: Math.max(0.3, E(25) - S(25, 1.3)) });
one("fx:tremble", Q.back25, -18, { len: Math.max(0.4, E(25) - Q.back25), pan: -0.25, fo: 0.3, hit: "back25 mare" }); one("fx:bit-1", Q.back25 + 0.05, -17, { len: 1.5, pan: -0.25, fo: 0.4, hit: "back25 bit" }); one("rope-cut", Q.back25 + 0.3, -24, { len: 0.7, hp: 250, pan: -0.2 });
// 26: a small hand on wood; the seeds; the ticks, close
one("hand-pat", Q.seeds26[0], -13, { take: 0, rate: 0.75, lp: 1800, hit: "seeds26" }); Q.seeds26.forEach((t, i) => one("fx:seed-few", t + 0.03, -17 - 2 * i, { pan: 0.1 + 0.15 * i, lp: 7000 }));
Q.ticks26.forEach((t, i) => tick(t, -9, { pan: 0.1, hit: `ticks26.${i + 1}` }));
// 27: old teeth slide out of gums; bone clicks
{ const [a, b] = Q.smile27; one("fx:creak-mid", a, -14, { rate: 0.6, lp: 3000, fi: 0.05, fo: 0.4, hit: "smile27" }); one("eat-wet", a + 0.1, -20, { len: Math.min(2.4, b - a), rate: 0.6, lp: 3500, on: "start", fi: 0.2, fo: 0.5 });
  one("fx:creak-high", a + 0.9, -21, { rate: 0.55, lp: 2500, pan: -0.2 }); one("fx:creak-low", a + 1.5, -19, { from: 0, len: 1.4, rate: 0.6, lp: 1800, pan: 0.2, fo: 0.4 }); one("fx:creak-high", a + 2.7, -20, { rate: 0.45, lp: 2500, pan: 0.2 }); }
Q.crack27.forEach((t, i) => bone(t, -9 + 2 * i, { take: i % 3, len: 0.25, hp: 300, hit: `crack27.${i + 1}` }));

// ---------------- holes, levels, carve
const gate = (bus, holes, ms = 0.008) => { for (const c of BUS[bus]) for (const [a, b] of holes) for (let i = Math.max(0, Math.round((a - ms) * SR)); i < Math.min(N, Math.round((b + ms) * SR)); i++) { const t = i / SR; c[i] *= 1 - Math.max(0, Math.min(1, (t - (a - ms)) / ms, (b + ms - t) / ms)); } };
const HOLES = [["4 cut", Q.cut4 + 0.008, Q.cut4 + 0.4], ["6 everything out", S(6), Q.press7 - 0.008], ["10 the ticking stops", Q.stop10 + 0.008, Q.stop10 + 0.4], ["breath16 alone", Q.breath16 - 0.2, Q.breath16 + 1.15],
  ["19 everything out", Q.down19 + 0.008, S(20)], ["27 cut to silence", S(28) + 0.008, S(28) + 0.11], ["black", BLACK + 0.008, DUR + 1]];
const holes = (names) => HOLES.filter(([n]) => names.includes(n)).map(([, a, b]) => [a, b]);
for (const b of ["fx", "bed"]) gate(b, HOLES.map(([, a, b]) => [a, b]));
// the score: its own stems, placed at 0
for (const k of ["orch", "drums", "gtr", "metal"]) {
  const x = pcm(`${D}sound/${k}.ogg`, "", 2), g = lin(-1) / SC.scale[k] * ({ orch: 1, drums: 0.9, gtr: 1, metal: 1 })[k];
  if (rmsOf(x) < 1e-4) silent.add(k);
  for (let i = 0; i < Math.min(N, x.length / 2); i++) { BUS.mus[0][i] += x[2 * i] * g; BUS.mus[1][i] += x[2 * i + 1] * g; }
}
gate("mus", HOLES.map(([, a, b]) => [a, b])); gate("solo", holes(["black"]));
// room for the small sounds: score and beds step back for a moment
for (const [t, d, len] of [[Q.press7, 8, 0.3], [Q.bag7, 7, 0.4], [Q.tear7, 4, 0.4], ...Q.whips5.map((t) => [t, 5, 0.12]), ...Q.crack27.map((t) => [t, 8, 0.2])])
  for (const b of ["bed", "mus"]) for (const c of BUS[b]) for (let i = Math.round((t - 0.03) * SR); i < Math.min(N, Math.round((t + len + 0.06) * SR)); i++) c[i] *= lin(-d * Math.max(0, Math.min(1, (i / SR - (t - 0.03)) / 0.025, (t + len + 0.06 - i / SR) / 0.06)));

const speech = ORDER.map((id) => [id, LN[id].voiced.reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.3) l[1] = b; else o.push([a, b]); return o; }, [])]);
const env = (a, b, x, y) => (t) => Math.max(0, Math.min(1, (t - (a - x)) / x, (b + y - t) / y));
// zero-phase band split (one-pole pairs run both ways)
const onepole = (x, f) => { const a = Math.exp(-2 * Math.PI * f / SR), y = new Float32Array(x.length); let s = 0; for (let i = 0; i < x.length; i++) { s = x[i] * (1 - a) + s * a; y[i] = s; } s = 0; for (let i = x.length - 1; i >= 0; i--) { s = y[i] * (1 - a) + s * a; y[i] = s; } return y; };
const rest = [0, 1].map((c) => { const y = new Float32Array(N); for (const b of ["mus", "fx", "bed", "solo"]) for (let i = 0; i < N; i++) y[i] += BUS[b][c][i]; return y; });
const bandOf = (x) => { const lo = onepole(onepole(x, 800), 800), top = onepole(onepole(x, 5200), 5200); return top.map((v, i) => v - lo[i]); };
const band = rest.map(bandOf);
const EXTRA = Object.fromEntries(ORDER.map((id) => [id, 3]));
let carved;
const carve = () => {
  const d = new Float32Array(N);                                               // dB taken out of the voice band, the deepest line wins
  for (const [id, runs] of speech) for (const [a, b] of runs) { const e = env(a, b, 0.09, 0.14); for (let i = Math.max(0, Math.round((a - 0.1) * SR)); i < Math.min(N, Math.round((b + 0.15) * SR)); i++) d[i] = Math.max(d[i], EXTRA[id] * e(i / SR)); }
  return rest.map((x, c) => x.map((v, i) => { if (!d[i]) return v; const g = lin(-d[i]), h = lin(-d[i] * 0.3); return band[c][i] * g + (v - band[c][i]) * h; }));
};
const sp = (x) => { const lo = onepole(onepole(x, 1000), 1000), top = onepole(onepole(x, 4000), 4000); return top.map((v, i) => v - lo[i]); };
const rmsIn = (x, a, b) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(a * SR)); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return db(Math.sqrt(s / Math.max(1, n))); };
const overLine = (x, id) => { let s = 0, n = 0; for (const [a, b] of LN[id].voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return db(Math.sqrt(s / Math.max(1, n))); };
const mono = ([l, r]) => l.map((v, i) => 0.5 * (v + r[i]));
const xv = sp(mono(BUS.vo)), M = {};
for (let pass = 0; pass < 7; pass++) {
  carved = carve(); const xr = sp(mono(carved));
  for (const id of HAVE) M[id] = overLine(xv, id) - overLine(xr, id);
  const bad = HAVE.filter((id) => M[id] < 6.5 && EXTRA[id] < 24); if (!bad.length || pass === 6) break;
  for (const id of bad) EXTRA[id] = Math.min(24, EXTRA[id] + (7.2 - M[id]) * 1.5);
}

// ---------------- master
const wav = (file, chans, filterOut) => { const inter = new Float32Array(N * 2); for (let i = 0; i < N; i++) { inter[2 * i] = chans[0][i]; inter[2 * i + 1] = chans[1][i]; } writeFileSync(`${TMP}/in.f32`, Buffer.from(inter.buffer)); execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "f32le", "-ar", String(SR), "-ac", "2", "-i", `${TMP}/in.f32`, "-af", filterOut, "-ar", String(SR), "-ac", "2", "-c:a", file.endsWith("pre.wav") ? "pcm_f32le" : "pcm_s16le", file]); };
const air = (() => { const y = new Float32Array(N); let r = 12345, a = 0, b = 0; for (let i = 0; i < N; i++) { r = (r * 16807) % 2147483647; a = a * 0.86 + (r / 1073741823.5 - 1) * 0.14; b = b * 0.9 + a * 0.1; y[i] = i / SR < BLACK ? b * 0.012 : 0; } return y; })();
const total = [0, 1].map((c) => BUS.vo[c].map((v, i) => v + carved[c][i]));
for (const x of total) { for (let i = 0; i < 88; i++) x[i] *= i / 88; const z = Math.round((DUR - BLACK) * SR * 0.9); for (let i = 0; i < z; i++) x[N - 1 - i] = 0; }
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
wav(`${TMP}/pre.wav`, total, "highpass=f=40");
let gain = -14 - loud(`${TMP}/pre.wav`).I, m;
const withAir = total.map((x) => Float32Array.from(x));
for (let p = 0; p < 6; p++) {
  const g = lin(gain); total.forEach((x, c) => { for (let i = 0; i < N; i++) withAir[c][i] = x[i] * g + air[i] * 0.12; });
  wav(OUT, withAir, `highpass=f=40,aresample=176400,alimiter=limit=0.79:attack=1.5:release=70:level=false,aresample=${SR},atrim=0:${DUR.toFixed(4)}`);
  m = loud(OUT); if (Math.abs(m.I + 14) < 0.15) break; gain += -14 - m.I;
}

// ---------------- checks
const out = pcm(OUT, "", 2), L = out.filter((_, i) => !(i % 2)), R = out.filter((_, i) => i % 2), fm = mono([L, R]), rf = mono(carved).map((v) => v * lin(gain));
console.log(`mix ${OUT}  ${(fm.length / SR).toFixed(3)} s (timing.end ${DUR}) | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB${TEST ? " | TEST VOICES from " + TEST : ""}`);
console.log("silent inputs:", [...silent].join(" ") || "none", "|", MISSING.length ? `NO RECORDING (left out): ${MISSING.join(" ")}` : "every line has its take", `| calls in 22: ${calls}`);
if (HAVE.length) console.log("voice over the rest, dB at 1-4 kHz (under 6:", HAVE.filter((id) => M[id] < 6).join(" ") || "none", "):", HAVE.map((id) => `${id} ${M[id].toFixed(1)}`).join("  "));
console.log("per shot rms/peak dB:", TJ.shots.map((s) => `${s.shot}: ${rmsIn(fm, s.t0, s.t1).toFixed(0)}/${db(peakOf(fm.subarray(Math.round(s.t0 * SR), Math.round(s.t1 * SR)))).toFixed(0)}`).join("  "));
console.log(`first 3 s ${rmsIn(fm, 0, 3).toFixed(1)} dB, whole film ${rmsIn(fm, 0, DUR).toFixed(1)} dB`);
console.log("holes, dB without voices:", HOLES.map(([n, a, b]) => `${n} ${n === "breath16 alone" ? "(her breath) " : ""}${rmsIn(rf, a + 0.01, Math.min(b, DUR) - 0.01).toFixed(0)}`).join(" | "));
// hits: the sound's attack in its own bus, against the cue (first 2 ms window within 12 dB of the loudest of the 120 ms after cue-15ms)
const busMono = { fx: mono(BUS.fx), solo: mono(BUS.solo) };
const off = HITS.map(([n, t, bus]) => { const a = Math.max(0, Math.round((t - 0.015) * SR)), x = busMono[bus].subarray(a, a + Math.round(0.135 * SR)); return [n, Math.round((a / SR + attack(x) - t) * 1000), db(peakOf(x))]; });
console.log(`hits placed on their cue: ${off.length}; measured in the bus: within 15 ms ${off.filter((h) => Math.abs(h[1]) <= 15).length}; others (a louder or ringing sound in the same 120 ms):`, off.filter((h) => Math.abs(h[1]) > 15).map((h) => `${h[0]} ${h[1]}`).join(", ") || "none");
// is each hit heard: its peak (after the carve share is ignored) against the loudness of hooves, beds and score at the same moment
const under_ = mono([0, 1].map((c) => BUS.bed[c].map((v, i) => v + BUS.mus[c][i])));
const heard = HITS.map(([n, t, bus]) => [n, db(peakOf(busMono[bus].subarray(Math.round(t * SR), Math.round((t + 0.15) * SR)))) - rmsIn(under_, t, t + 0.15)]);
console.log("hits less than 8 dB (peak) over beds + score:", heard.filter((h) => h[1] < 8).map((h) => `${h[0]} ${h[1].toFixed(0)}`).join(", ") || "none");
console.log("carve under each line, dB:", ORDER.map((id) => `${id} ${EXTRA[id].toFixed(0)}`).join("  "));
// stops: how long after the cue until everything but the voice is down
const down = (t) => { let d = 0; while (d < 0.2 && rmsIn(rf, t + d, t + d + 0.005) > -55) d += 0.001; return Math.round(d * 1000); };
console.log("stops, ms until everything but the voice is below -55 dB:", [["cut4 (before the click)", Q.cut4], ["6", S(6)], ["stop10", Q.stop10], ["down19", Q.down19], ["27 end", S(28)], ["black", BLACK]].map(([n, t]) => `${n} ${down(t)}`).join("  "));
console.log(`loop: first sample ${fm[0].toFixed(4)}, last 0.1 s peak ${db(peakOf(fm.subarray(fm.length - 4410))).toFixed(0)} dB`);
if (process.env.TABLE) console.log(ROWS.sort((a, b) => a[0] - b[0]).map((r) => r.join(" ")).join("\n"));
