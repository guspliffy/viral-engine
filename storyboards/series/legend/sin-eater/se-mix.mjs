// Sound mix for "The Sin-Eater": voices + the score (sound/score.py) + real effects, breath and air -> mix at the board's 1x clock, stereo, 44.1 kHz.
// REBUILD after a new timing, from the repo root (nothing typed by hand):
//   python3 storyboards/series/legend/sin-eater/make-timing.py                                  # takes -> out/legend-sin/vo + timing.json
//   nice -n 19 python3 storyboards/series/legend/sin-eater/sound/score.py                       # timing.json -> sound/{orch,pulse,tune}.ogg + score.json (instruments: its header)
//   nice -n 19 node storyboards/series/legend/sin-eater/se-mix.mjs [out.wav]                    # -> /mnt/project-files/videos/folklore-legend/sin-eater/sound/mix-1x.wav; prints the checks; TABLE=1 prints every sound
// Every position comes from timing.json (shots, framings, cues, words). A line without a wav is left out and named. TEST ONLY: VO=<dir> reads other takes.
// Recordings: sound/fx (cut by sound/cuts.py, all CC0, listed there) and the shelf (CC0, FSD50K, assets/sfx/real). Nothing generated.
// Buses: vo | gulp (the swallow) | re (effects) | live (breath) | bed (wind, fire, air) | mus (orch, pulse) | tune (the hum). The sum is made here in float arrays:
// HOLES cut within 8 ms; under each line everything else steps back (1-4 kHz first) until the line is 6 dB over the rest there; then -14 LUFS, true peak <= -1.5 dBTP (ffmpeg).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname;
process.chdir(D + "../../../../");
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), SC = J("sound/score.json"), Q = TJ.cues;
if (JSON.stringify(SC.cues) !== JSON.stringify(Q) || Math.abs(SC.end - TJ.end) > 1e-6) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/sin-eater/sound/mix-1x.wav"] = process.argv.slice(2);
const VO = process.env.VO ?? "out/legend-sin/vo", TMP = "out/legend-sin/mix"; mkdirSync(TMP, { recursive: true }); mkdirSync(dirname(mixPath), { recursive: true });
const SR = 44100, DUR = TJ.end, N = Math.round(DUR * SR), SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const FR = (n, k, s = 0) => { const f = SH[n].framings.find((f) => f[0] === k); if (!f) throw new Error(`shot ${n}: no framing ${k}`); return f[1] + s; };
const LN = TJ.lines, V0 = (id) => LN[id].voiced[0][0], VE = (id) => LN[id].voEnd;
const WORD = (id, w) => { const x = LN[id].words.find(([t]) => t.replace(/[.,!?]/g, "").toLowerCase() === w); if (!x) throw new Error(`${id}: no word ${w}`); return [x[1], x[2]]; };
const lin = (d) => Math.pow(10, d / 20), dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));

// ---- reading
const MEM = new Map();
const read = (file, af = "", ch = 1) => { const k = `${file}|${af}|${ch}`; if (!MEM.has(k)) { const b = execFileSync("ffmpeg", ["-v", "error", "-i", file, ...(af ? ["-af", af] : []), "-ac", String(ch), "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); MEM.set(k, new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length))); } return MEM.get(k); };
const peak = (x, a = 0, b = x.length) => { let v = 0; for (let i = Math.max(0, a); i < Math.min(x.length, b); i++) v = Math.max(v, Math.abs(x[i])); return v; };
const rms = (x, a = 0, b = x.length) => { let s = 0, n = 0; for (let i = Math.max(0, a); i < Math.min(x.length, b); i++) { s += x[i] * x[i]; n++; } return Math.sqrt(s / Math.max(1, n)); };
const BUSES = ["vo", "gulp", "re", "live", "bed", "mus", "tune"], B = Object.fromEntries(BUSES.map((b) => [b, [new Float32Array(N), new Float32Array(N)]]));
const lay = (bus, x, i0, g, p = 0) => { const a = (p + 1) * Math.PI / 4, gl = g * Math.cos(a) * Math.SQRT2, gr = g * Math.sin(a) * Math.SQRT2, [L, R] = B[bus]; for (let i = Math.max(0, -i0); i < x.length && i0 + i < N; i++) { L[i0 + i] += x[i] * gl; R[i0 + i] += x[i] * gr; } };
const fades = (x, fi, fo) => { const n = Math.min(x.length, Math.round(fi * SR)), m = Math.min(x.length, Math.round(fo * SR)); for (let i = 0; i < n; i++) x[i] *= i / n; for (let i = 0; i < m; i++) x[x.length - 1 - i] *= i / m; return x; };
const onset = (x, frac = 0.25) => { const top = peak(x) * frac; for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) >= top) return i; return 0; };

// ---- one sound. id: "fx:name" (ours) or a shelf id. t = where its ONSET falls (at: "start" = where the cut begins). db = its peak. from/len in seconds of the source, r = tape speed, pre = ffmpeg filters
const ROWS = [], HITS = [], silent = [];
const src = (id, take = 0) => id.startsWith("fx:") ? { file: `${D}sound/fx/${id.slice(3)}.ogg`, skip: 0 } : shelf(id, take);
const one = (id, t, db, { bus = "re", take = 0, from, len = 9, r = 1, pre = "", p = 0, fi = 0.002, fo = 0.06, at = "hit", rev = false, stop, hit, drive } = {}) => {
  const s = src(id, take), a = from ?? s.skip ?? 0;
  const af = [`atrim=start=${a.toFixed(3)}:duration=${(len * r).toFixed(3)}`, "asetpts=PTS-STARTPTS", r !== 1 ? `asetrate=${Math.round(SR * r)},aresample=${SR}` : "", pre, rev ? "areverse" : ""].filter(Boolean).join(",");
  let x = read(s.file, af).slice(); const top = peak(x); if (top < 0.001) { silent.push(`${id}@${t.toFixed(2)}`); return; }
  if (drive) for (let i = 0, k = Math.tanh(drive); i < x.length; i++) x[i] = top * Math.tanh(drive * x[i] / top) / k;
  fades(x, fi, Math.min(fo, x.length / SR));
  const i0 = Math.round(t * SR) - (at === "hit" || hit ? onset(x) : 0);        // a sound named as a hit is always placed by its onset
  if (stop !== undefined) { x = x.slice(0, Math.max(0, Math.round(stop * SR) - i0)); fades(x, 0, 0.008); }
  lay(bus, x, i0, lin(db) / top, p); ROWS.push([bus, id, t.toFixed(3), db]);
  if (hit) HITS.push([hit, t, bus, (i0 + onset(x)) / SR - t]);     // measured on the sound itself, after its cut, filters and fades
};
// a bed: stretches of one or more takes, crossfaded; db = its mean
let bedK = 0;
const bed = (list, a, b, db, { bus = "bed", pre = "", fi = 0.25, fo = 0.25, p = 0 } = {}) => {
  if (b - a < 0.1) return; const out = new Float32Array(Math.round((b - a) * SR)); let pos = 0;
  for (let i = 0; pos < out.length - SR * 0.05; i++) {
    const [id, take] = list[(bedK + i) % list.length], x = read(src(id, take).file, pre), X = Math.min(Math.round(0.5 * SR), x.length >> 2), n = Math.min(x.length, out.length - pos);
    const off = n < x.length ? Math.round((bedK * 1.7 + i * 2.3) * SR) % (x.length - n) : 0;
    for (let k = 0; k < n; k++) { let g = 1; if (pos && k < X) g = Math.sin(Math.PI / 2 * k / X); if (pos + n < out.length && k > n - X) g *= Math.sin(Math.PI / 2 * (n - k) / X); out[pos + k] += x[off + k] * g; }
    if (pos + n >= out.length) break; pos += n - X;
  }
  const m = rms(out); if (m < 1e-5) { silent.push(`bed ${list[0][0]}@${a.toFixed(2)}`); return; } fades(out, fi, fo); lay(bus, out, Math.round(a * SR), lin(db) / m, p); bedK++; ROWS.push([bus, "bed " + list[0][0], `${a.toFixed(2)}-${b.toFixed(2)}`, db]);
};

// ---- voices: close, full, equally loud. No room, no doubling, nothing deep; Mama is a warm woman. L20 (behind the glass) only a very little duller
const HAVE = Object.keys(LN).filter((id) => existsSync(`${VO}/${id}.wav`)), MISSING = Object.keys(LN).filter((id) => !HAVE.includes(id));
const lufs = (file, pre) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `aformat=channel_layouts=mono,${pre}apad=pad_dur=0.5,ebur128`, "-f", "null", "-"], { encoding: "utf8" }).stderr; return parseFloat(e.slice(e.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)[1]); };
for (const id of HAVE) {
  const pre = (LN[id].who === "M" ? "highpass=f=60," : "highpass=f=80,equalizer=f=2800:t=o:w=1.4:g=1.5,equalizer=f=300:t=o:w=1.4:g=0.8,") + (id === "L20" ? "treble=g=-4:f=4500:t=s:w=0.6," : ""), file = `${VO}/${id}.wav`;
  const x = read(file, pre.slice(0, -1)).slice(), g = lin(-19 - lufs(file, pre) - (VE(id) - LN[id].at < 0.8 ? 1.5 : 0));
  for (let i = 0; i < x.length; i++) { const v = x[i] * g; x[i] = Math.abs(v) < 0.6 ? v : Math.sign(v) * (0.6 + 0.3 * Math.tanh((Math.abs(v) - 0.6) / 0.3)); }
  fades(x, 0.003, 0.025); lay("vo", x, Math.round(LN[id].at * SR), 1);
}

// ---- the score and the hum
for (const [k, bus] of [["orch", "mus"], ["pulse", "mus"], ["tune", "tune"]]) { const x = read(`${D}sound/${k}.ogg`, "", 2), g = 1 / SC.scale[k]; if (peak(x) < 0.001) silent.push(k); for (let i = 0; i < N && 2 * i + 1 < x.length; i++) { B[bus][0][i] += x[2 * i] * g; B[bus][1][i] += x[2 * i + 1] * g; } }
HITS.push(["grab4 drum", Q.grab4, "mus"], ["green2 bow", Q.green2, "mus"], ["twist11 (strings stop)", Q.twist11, "stop:mus"], ["fist13 (drums stop)", Q.fist13 - 0.06, "stop:mus"], ["air14 (all hold)", Q.air14, "stop:mus"]);

// ==== helpers of this film
const HEARTH = [["fire-crackle", 0], ["fire-crackle", 1]], WIND = [["wind-window", 0], ["wind-chimney", 0]], HOWL = [["wind-howl", 0], ["wind-howl", 1], ["wind-howl", 2]];
const pick = (a, i) => a[((i % a.length) + a.length) % a.length];
const tick = (i, t, db, o = {}) => one(`fx:tick-${1 + (i % 6)}`, t, db, o);
const crack = (i, t, db, o = {}) => one(`fx:crack-${1 + (i % 8)}`, t, db, o);
const palm = (t, db, o = {}) => { one("hand-pat", t, db, { take: o.take ?? 0, p: o.p ?? 0, hit: o.hit }); one("lick", t, db - 7, { from: 3.33, len: 0.16, p: o.p ?? 0, pre: "highpass=f=400" }); };
const breath = (id, t, db, o = {}) => one(id, t, db, { bus: "live", at: "start", fi: 0.06, fo: 0.15, pre: "highpass=f=150", ...o });
const child = (i, t, db, o = {}) => breath(`fx:jerk-${1 + (i % 6)}`, t, db, o);
const brass = (t, db) => { one("coin-wood", t, db, { take: 2, r: 1.45, len: 0.2, pre: "highpass=f=1800", fo: 0.12, p: 0.35, hit: "brass ring" }); };
const cloth = (t, db, len, o = {}) => one("leather-rub", t, db, { from: 1.14, len, at: "start", fi: 0.03, fo: Math.min(0.2, len / 2), pre: "highpass=f=200", ...o });
const board = (t, db, o = {}) => one("floorboards", t, db, { take: 0, from: 0.33, len: 0.4, ...o });

// ==== 1: second 0.00, loud and wet: the crust tears, teeth in bread, hungry chewing, his nose; wind at the window
bed(WIND, 0, S(7), -41, { fi: 0.02, pre: "highpass=f=120,lowpass=f=2200" });
one("fx:tear-1", Q.tear1[0], -1, { hit: "tear1" }); one("fx:tear-2", Q.tear1[1], -3, { hit: "tear1.2" });
{ const z = Q.gulp2 - 0.12, ev = [0.07, 0.59, 1.6, 3.13, 3.9]; const a = Q.chew1 - 1.25; let i = 0;
  for (let t = a; t < z - 0.1; t += t < Q.tear1[1] + 0.2 ? 0.36 : 0.27, i++) { one("eat-crunch", t, -9 - 3 * (i % 2), { from: pick(ev, i), len: 0.2, p: 0.1 * (i % 3 - 1) }); one("eat-wet", t + 0.09, -10 - 2 * (i % 2), { from: pick([4.05, 5.1, 6.5, 7.5, 8.9], i), len: 0.18 }); } }
[0.45, 1.45, 2.35].forEach((d, i) => breath("sniff-real", d, -14 - i, { from: 0.4, len: 0.42, pre: "highpass=f=200,lowpass=f=4000" }));
// ==== 2: THE SWALLOW, the first time (and 22, the second time: the same file at the same level)
one("fx:gulp", Q.gulp2, -1, { bus: "gulp", fi: 0, fo: 0.004, hit: "gulp2" });
// ==== 3: breath
breath("breath-slow", S(3, 0.05), -23, { from: 0.4, len: 0.9 }); breath("breath-slow", VE("L02") + 0.05, -26, { from: 2.4, len: 0.5 });
// ==== 4: cloth; grabbed hard, two feet stumble on boards
cloth(Q.reach4, -20, 0.55);
one("cloth-flap", Q.grab4, -4, { from: 2.3, len: 0.4, r: 0.85, hit: "grab4" }); cloth(Q.grab4 + 0.05, -14, 0.4, { r: 0.8 }); board(Q.grab4 + 0.14, -7, { r: 0.85, p: -0.25 }); board(Q.grab4 + 0.42, -9, { from: 0.78, r: 0.9, p: 0.2 }); child(0, Q.grab4 + 0.12, -20, { len: 0.4 });
// ==== 5: two palms on a wet mouth; red hair rustles with crust ticks; a clog on boards
palm(Q.clap5, -5, { p: -0.12, hit: "clap5" }); palm(Q.clap5 + 0.055, -7, { take: 1, p: 0.12 });
one("leather-rub", Q.red5, -17, { from: 0.4, len: 0.9, at: "start", r: 1.5, pre: "highpass=f=2500", fi: 0.1, fo: 0.3, p: 0.25 }); [0, 0.21, 0.37, 0.62, 0.7, 0.98].forEach((d, i) => tick(i, Q.red5 + d, -19 - (i % 3) * 2, { p: 0.25, hit: i ? undefined : "red5" }));
one("fx:clog", Q.step5, -8, { p: -0.2, hit: "step5" });
// ==== 6: the loaf broken (two big cracks); a dry scrape over linen and a long hiss of scorched cloth
crack(6, Q.break6[0], -3, { hit: "break6" }); one("fx:crack-deep", Q.break6[0] + 0.01, -10); crack(7, Q.break6[1], -4, { hit: "break6.2", p: 0.15 }); crack(5, Q.break6[1] + 0.02, -9);
cloth(Q.push6[0], -13, Q.push6[1] - Q.push6[0], { r: 0.75, pre: "highpass=f=350,lowpass=f=6500", hit: "push6 scrape" });
one("sizzle", Q.push6[1], -10, { len: 1.1, pre: "highpass=f=1200", fo: 0.3, hit: "push6 hiss" }); one("sizzle", Q.push6[1] + 0.8, -13, { from: 0.1, len: 1.3, r: 0.85, pre: "highpass=f=1500", fi: 0.3, fo: 0.6, at: "start" });
// ==== 7: the fire in the room (7 to 13); he bites, chews slower; a child's breath; a small brass ring ticks on the wall, twice, alone
bed(HEARTH, S(7), S(14), -44, { pre: "highpass=f=200,lowpass=f=6000" });
one("eat-crunch", Q.bite7, -6, { from: 0.57, len: 0.32, hit: "bite7" }); for (let t = Q.bite7 + 0.55, i = 0; t < Q.collar7 - 0.35; t += 0.56, i++) { one("eat-wet", t, -16 - (i % 2) * 2, { from: pick([4.05, 5.1, 6.5, 7.5], i), len: 0.25 }); tick(i, t + 0.04, -23); }
child(3, Q.bite7 + 0.9, -24, { len: 0.45 });
brass(Q.collar7, -11); brass(Q.collar7 + 0.42, -13);
// ==== 8: wood and cloth pushed; one bite; the boards creak at the neighbours
cloth(Q.slide8, -14, 0.6, { r: 0.8 }); one("chair-moan", Q.slide8, -13, { len: 0.7, fo: 0.2, hit: "slide8" });
one("eat-crunch", Q.bite8, -5, { from: 1.6, len: 0.3, hit: "bite8" }); one("house-creak", FR(8, "B", 0.5), -18, { from: 1.2, len: 0.55, p: 0.6, fo: 0.15 }); one("house-creak", Q.bite8 + 0.28, -20, { from: 4.6, len: 0.45, p: 0.65, fo: 0.12 });
// ==== 9: a silver coin spins and slides on wood; a palm slaps down on it; her small breath in
one("coin-wood", Q.coin9[0], -9, { take: 0, len: 0.55, p: -0.2, hit: "coin9" }); one("coin-wood", Q.coin9[1], -13, { take: 1, len: 0.25, p: -0.1, stop: Q.grab9 });
one("hand-pat", Q.grab9, -3, { take: 2, r: 0.8, hit: "grab9" }); one("body-fall", Q.grab9, -14, { r: 1.3, len: 0.2, pre: "lowpass=f=1500" });
child(2, Q.see9, -17, { from: 0, len: 0.4, hit: "see9" });
// ==== 10: everything thin; far behind he chews, softly, and STOPS at stop10; the child breathes
for (let t = S(10, 0.25), i = 0; t < Q.stop10 - 0.15; t += 0.52 + 0.07 * (i % 3), i++) one("eat-wet", t, -25, { from: pick([4.05, 5.1, 6.5, 7.5, 8.9], i), len: 0.22, p: 0.6, pre: "lowpass=f=2600", stop: Q.stop10 });
HITS.push(["stop10 (chewing stops)", Q.stop10, "stop:re"]);
child(4, S(10, 0.05), -28, { len: 0.4 }); child(5, VE("L11") + 0.08, -26, { len: 0.45 });
// ==== 11: her hair; then the ear twisted: skin, a small gasp; then nothing
cloth(Q.stroke11[0], -24, 0.9, { r: 1.2, pre: "highpass=f=1800", p: 0.2 }); cloth(Q.stroke11[1], -24, 0.9, { r: 1.25, pre: "highpass=f=1800", p: 0.2 });
one("fx:rope-4", Q.twist11, -9, { r: 1.9, len: 0.3, pre: "highpass=f=500", hit: "twist11" }); one("leather-rub", Q.twist11, -13, { from: 0.36, len: 0.28, r: 1.4 }); child(1, Q.twist11 + 0.16, -10, { from: 0, len: 0.45, pre: "highpass=f=300" });
// ==== 12: cloth rips; his body splits: many cracks, at the end one deep one like a bone; he pants
one("cloth-tear", Q.tearoff12, -5, { len: 0.7, fo: 0.2, hit: "tearoff12" });
{ const [a, z] = Q.split12, n = 9; for (let i = 0; i < n; i++) { const t = a + (z - a - 0.07) * Math.pow(i / n, 0.8); crack([0, 3, 1, 4, 2, 0, 5, 1, 3][i], t, -8 + 0.6 * i, { p: 0.25 * ((i % 3) - 1), hit: i ? undefined : "split12" }); tick(i, t + 0.04, -16); } one("fx:crack-deep", z, -2, { hit: "split12 bone" }); }
breath("breath-heavy", VE("L14") + 0.05, -20, { take: 1, len: 0.6, pre: "highpass=f=150,lowpass=f=5000" }); breath("breath-heavy", VE("L15") + 0.05, -23, { take: 1, len: 0.55 });
// ==== 13: sticks on heavy cloth; bread into the fire, flames puff up; a hiss in a small hand
Q.hits13.forEach((t, i) => { one("body-fall", t, -6 - i, { take: i, pre: "lowpass=f=2500", len: 0.3, p: i ? 0.25 : -0.2, hit: `hits13.${i + 1}` }); one("cloth-flap", t, -9, { from: 1.05, len: 0.22, r: 0.8 }); });
crack(2, Q.crust13, -12, { p: 0.35, hit: "crust13" }); one("fire-whoosh", Q.crust13 + 0.06, -9, { len: 1.1, at: "start", fi: 0.05, fo: 0.5, p: 0.3 }); one("coals", Q.crust13 + 0.2, -16, { len: 0.8, at: "start", p: 0.3, fo: 0.3 });
one("sizzle", Q.fist13, -8, { len: 0.85, pre: "highpass=f=1500", fo: 0.35, hit: "fist13" });
// ==== 14: the door open, wind; shoved; everything holds its breath: wind and his whimper; stick on cloth, twice; out into the snow
bed(HOWL, S(14), Q.slam15, -30, { fi: 0.15, fo: 0.02 });
one("cloth-flap", Q.shove14, -5, { from: 2.3, len: 0.4, r: 0.8, hit: "shove14" }); board(Q.shove14 + 0.12, -9, { r: 0.75 }); board(Q.shove14 + 0.45, -11, { from: 0.78 });
one("groan-man", Q.air14 + 0.35, -19, { from: 2.1, len: 0.55, r: 1.45, at: "start", fi: 0.1, fo: 0.25, pre: "lowpass=f=2500" }); one("groan-man", Q.air14 + 1.15, -22, { from: 2.5, len: 0.45, r: 1.6, at: "start", fi: 0.1, fo: 0.2, pre: "lowpass=f=2500" });
Q.strike14.forEach((t, i) => { one("body-fall", t, -2 - i, { take: 2 + i, pre: "lowpass=f=3000", len: 0.3, hit: `strike14.${i + 1}` }); one("cloth-flap", t, -8, { from: 1.05, len: 0.2, r: 0.9 }); });
one("body-fall", Q.out14, -5, { take: 1, r: 0.7, pre: "lowpass=f=1800", len: 0.6, hit: "out14" }); one("steps-snow-real", Q.out14, -9, { take: 0, len: 0.45, r: 0.75 }); one("steps-snow-real", Q.out14 + 0.22, -13, { take: 1, len: 0.4, r: 0.7 });
// ==== 15: the oak door (the biggest hit), the iron bolt; then only wind; one tiny ice crackle
one("door-slam-real", Q.slam15, -0.3, { take: 0, r: 0.72, drive: 3, hit: "slam15" }); one("door-slam-real", Q.slam15, -1, { take: 2, r: 0.5, pre: "lowpass=f=900", drive: 3 }); one("body-fall", Q.slam15, -2, { take: 0, r: 0.45, pre: "lowpass=f=350", len: 0.9, fo: 0.4, drive: 4 }); one("wood-crack", Q.slam15, -8, { len: 0.3, r: 0.7 });
one("door-slam-real", Q.slam15 + 0.03, -11, { take: 0, r: 0.6, pre: "apad=pad_dur=0.8,aecho=0.8:0.9:37|71|113:0.5|0.35|0.22,lowpass=f=2500", len: 1.2, fo: 0.5 });
one("lock-turn", Q.bolt15, -5, { from: 4.27, len: 0.35, r: 0.75, hit: "bolt15" }); one("fx:squeak-iron-2", Q.bolt15 + 0.03, -17);
bed(HOWL, Q.slam15, S(16), -35, { fi: 0.6, fo: 0.3, pre: "lowpass=f=1800" });
one("ice-crack-real", Q.eye15, -16, { from: 2.73, len: 0.22, r: 1.1, p: 0.3, hit: "eye15" }); tick(1, Q.eye15 + 0.13, -24, { p: 0.3 });
// ==== 16: night: the candle flickers, Father sleeps, the fire ticks; the child hums (score); one full second where nothing answers but far wind
bed(HEARTH, S(16), Q.fall20, -48, { pre: "highpass=f=300,lowpass=f=6000" }); bed(WIND, S(16), Q.fall20, -46, { pre: "highpass=f=100,lowpass=f=900" });
for (let t = S(16, 0.1), i = 0; t < S(17) - 0.5; t += 2.55, i++) breath("snore-man", t, -24, { take: 1, from: 0.3, len: 1.6, p: 0.5, pre: "lowpass=f=2200", fo: 0.4 });
[0.2, 1.75].forEach((d, i) => one("fire-whoosh", S(16, d), -29, { from: 0.5 + i, len: 0.35, at: "start", fi: 0.12, fo: 0.2, pre: "lowpass=f=1500", p: -0.3 }));
// ==== 17: two breaths on the glass, a finger squeaks on it; dry hair ticks; he sleeps on
Q.breath17.forEach((t, i) => { breath("breath-slow", t, -15 - i * 2, { from: 2.35, len: 0.75, pre: "highpass=f=350,lowpass=f=6000", p: i ? 0.2 : -0.2, hit: `breath17.${i + 1}` }); });
one("fx:squeak-glass", Q.breath17[0] + 0.75, -16, { len: 0.3, p: 0.1, stop: V0("L20") }); one("fx:squeak-glass-2", Q.breath17[1] - 0.1, -18, { p: 0.15 });
[0, 0.13, 0.31, 0.38, 0.6].forEach((d, i) => tick(i + 2, Q.grey17 + d, -24 - (i % 2) * 3, { pre: "highpass=f=2500", p: 0.15, hit: i ? undefined : "grey17" }));
breath("snore-man", S(17, 2.6), -30, { take: 1, from: 0.3, len: 1.6, p: 0.55, pre: "lowpass=f=1800" }); child(3, VE("L21") + 0.1, -25, { len: 0.45 });
// ==== 18: nothing under "Bramble."; after "barking" very far away one dog barks twice; the brass ring
{ const z = VE("L22"); one("dog-bark-far", z + 0.08, -23, { from: 2.95, len: 0.3, pre: "lowpass=f=2400,aecho=0.8:0.8:140:0.25", p: -0.6, hit: "dog" }); one("dog-bark-far", z + 0.55, -24, { from: 4.84, len: 0.3, pre: "lowpass=f=2400,aecho=0.8:0.8:140:0.25", p: -0.6 }); }
brass(Q.collar18, -17);
// ==== 19: she climbs over Father; the bolt, a finger's width at a time, four times, louder; his breath stumbles, wood ticks
cloth(Q.climb19[0], -19, 0.6, { r: 0.9, hit: "climb19 cloth" }); one("house-creak", Q.climb19[1], -12, { from: 3.6, len: 0.4, hit: "climb19 board" });
Q.bolt19.forEach((t, i) => one(`fx:squeak-iron-${1 + i}`, t, -20 + 3.3 * i, { len: Math.min(0.36, 0.34 + 0.05 * i), p: -0.15, hit: `bolt19.${i + 1}` }));
breath("snore-man", S(19, 0.1), -27, { take: 1, from: 0.3, len: 1.5, p: 0.3, pre: "lowpass=f=2500" });
breath("breath-heavy", Q.twitch19[0], -14, { take: 0, p: 0.3, len: 0.4, hit: "twitch19 breath" }); one("taps-wood", Q.twitch19[1], -15, { len: 0.14, p: 0.3, hit: "twitch19 wood" }); one("taps-wood", Q.twitch19[1] + 0.12, -19, { take: 1, len: 0.12, p: 0.3 });
// ==== 20: the door blown open, wind, two knees on boards; a palm on a wet mouth, his muffled cry
one("door-slam-real", Q.fall20, -3, { take: 1, r: 0.65, hit: "fall20" }); one("wood-crack", Q.fall20, -10, { from: 1.5, len: 0.4, r: 0.8 });
bed(HOWL, Q.fall20, Q.clamp20, -28, { fi: 0.03, fo: 0.8 }); bed(HOWL, Q.clamp20 - 0.8, E(21), -38, { fi: 0.8, pre: "lowpass=f=2500" });
[0.4, 0.66].forEach((d, i) => { one("body-fall", Q.fall20 + d, -8, { take: 1 + i, r: 0.9, pre: "lowpass=f=2000", len: 0.25, p: i ? 0.15 : -0.15 }); board(Q.fall20 + d, -12, { from: i ? 0.78 : 0.33, len: 0.3 }); });
palm(Q.clamp20, -2, { hit: "clamp20" }); one("groan-man", Q.clamp20 + 0.14, -10, { from: 0.2, len: 0.75, r: 1.3, at: "start", fi: 0.05, fo: 0.2, pre: "highpass=f=150,lowpass=f=900" });
for (let t = Q.fall20 + 0.9, i = 0; t < S(21) - 0.4; t += 0.75, i++) breath("breath-scared", t, -22, { take: 0, len: 0.55, r: 1.2, pre: "highpass=f=300,lowpass=f=5000", p: -0.25 });
// ==== 21: the crust closes: small cracks, played backwards, faster and faster, more and more; eaves drip like a clock, faster; a hiss; a coal-like piece between teeth
{ const [a, z] = Q.crust21; for (let t = a, i = 0; t < z; i++) { const u = (t - a) / (z - a); tick(i, t, -20 + 9 * u, { rev: true, p: 0.3 * Math.sin(i * 2.4), hit: i ? undefined : "crust21" }); if (i % 3 === 2) crack(i, t + 0.02, -18 + 9 * u, { rev: true, at: "start", p: -0.2 * Math.sin(i) }); t += 0.3 - 0.255 * Math.pow(u, 0.7); } }
for (let t = S(21, 0.15), i = 0; t < Q.feed21 - 0.1; i++) { one("drip-ceiling", t, -17 + 0.3 * i, { take: 1, from: 0.5, len: 0.16, p: 0.55 }); t += Math.max(0.24, 0.9 - 0.085 * i); }
one("sizzle", Q.fist21, -9, { len: 0.8, pre: "highpass=f=1500", fo: 0.3, hit: "fist21" });
crack(2, Q.feed21, -4, { r: 0.8, hit: "feed21" }); one("coals", Q.feed21 + 0.04, -14, { len: 0.4 }); one("eat-crunch", Q.feed21 + 0.18, -12, { from: 3.9, len: 0.35 });
for (let t = S(21, 0.3), i = 0; t < Q.tear22 - 0.6; t += 1.05, i++) breath("breath-scared", t, -23, { len: 0.6, pre: "highpass=f=300", p: i % 2 ? 0.2 : -0.2 });
// ==== 22: nothing but breath; THE SWALLOW
breath("breath-slow", Q.tear22 + 0.02, -17, { from: 0.5, len: Q.gulp22 - 0.14 - Q.tear22, fi: 0.04, fo: 0.08 });
one("fx:gulp", Q.gulp22, -1, { bus: "gulp", fi: 0, fo: 0.004, hit: "gulp22" });
// ==== 23: morning: air, snow drips, a robin far outside, two living breaths; five finger cracks; cloth, a board
bed(WIND, S(23), E(23), -50, { fi: 0.4, fo: 0.3, pre: "highpass=f=500,lowpass=f=3000" });
[0.3, 1.45, 2.3, 4.6, 5.9].forEach((d, i) => one("drip-ceiling", S(23, d), -24 - (i % 2) * 3, { take: 1, from: 0.5, len: 0.2, p: [0.6, 0.45, 0.65, 0.55, 0.5][i] }));
one("fx:robin", S(23, 0.55), -22, { p: -0.6, pre: "lowpass=f=6000" }); one("fx:robin-2", S(23, 1.95), -25, { p: -0.6, pre: "lowpass=f=6000" }); one("fx:robin", FR(23, "C", 0.9), -28, { p: -0.6, pre: "lowpass=f=5000" });
breath("breath-slow", VE("L26") - 1.6, -23, { from: 0.4, len: 0.6, p: -0.2 }); breath("breath-slow", FR(23, "B", -0.4), -24, { from: 2.4, len: 0.7, p: 0.2 });
Q.lock23.forEach((t, i) => one("bone-crack", t, -9 + 0.5 * i, { take: i % 2, len: 0.13, r: 1.12 - 0.05 * i, pre: "highpass=f=300", p: -0.2 + 0.1 * i, hit: `lock23.${i + 1}` }));
cloth(Q.wake23, -18, 0.55, { hit: "wake23" }); one("house-creak", Q.wake23 + 0.3, -18, { from: 1.2, len: 0.5, fo: 0.2 });
// ==== 25: cloth stretched tight; a very quiet dry creeping crackle that grows; two arms close like rope, a small breath pressed out of a child. tear25 has no sound
one("leather-rub", Q.lift25, -22, { from: 2.0, len: 1.3, r: 0.65, at: "start", fi: 0.25, fo: 0.4, pre: "highpass=f=300,lowpass=f=4500", hit: "lift25" });
{ const [a, z] = Q.veins25; for (let t = a, i = 0; t < z - 0.05; i++) { const u = (t - a) / (z - a); tick(i, t, -35 + 13 * u, { pre: "highpass=f=1200", p: 0.4 * Math.sin(i * 1.9) }); t += 0.2 - 0.14 * u + 0.03 * ((i * 7) % 3); } }
one("fx:rope-3", Q.close25, -16, { len: 0.65, r: 0.7, p: -0.45, hit: "close25" }); one("fx:rope-5", Q.close25 + 0.12, -17, { len: 0.65, r: 0.65, p: 0.45 }); child(5, Q.close25 + 0.4, -19, { from: 0.05, len: 0.4, r: 0.95 });

// ==== THE HOLES: everything but the named buses stops within 8 ms
const HOLES = [
  ["gulp2: all stops", Q.gulp2 - 0.12, Q.gulp2 + 0.45, ["gulp", "vo"]],
  ["collar7: alone", Q.collar7 - 0.1, Q.collar7 + 0.75, ["vo", "re", "mus"]],
  ["twist11: then nothing", Q.twist11 + 0.7, Q.beam11 - 0.01, ["vo"]],
  ["air14: hold", Q.air14, Q.strike14[0] - 0.05, ["vo", "re", "bed", "live"]],
  ["silent16: far wind only", Q.silent16[0], Q.silent16[0] + 1.0, ["vo", "bed"]],
  ["18: nothing under Bramble", WORD("L22", "bramble")[0] - 0.03, WORD("L22", "bramble")[1] + 0.04, ["vo"]],
  ["tear22: breath only", Q.tear22, Q.gulp22 - 0.12, ["vo", "live"]],
  ["gulp22: all stops", Q.gulp22 - 0.12, Q.green22, ["gulp", "vo"]],
  ["24: not even air", V0("L28") - 0.4, Q.hum25[0] - 0.005, ["vo"]],
];
const RAMP = 0.008 * SR;
for (const [, a, b, keep] of HOLES) { const i0 = Math.round(a * SR), i1 = Math.round(b * SR); for (const bus of BUSES) if (!keep.includes(bus)) for (const c of B[bus]) for (let i = Math.max(0, i0); i < Math.min(N, i1 + RAMP); i++) c[i] *= i < i0 + RAMP ? Math.max(0, 1 - (i - i0) / RAMP) : i < i1 ? 0 : (i - i1) / RAMP; }

// ==== under the words: the rest steps back, 1-4 kHz first, as far as each line needs
const sum = (buses) => [0, 1].map((c) => { const o = new Float32Array(N); for (const b of buses) { const x = B[b][c]; for (let i = 0; i < N; i++) o[i] += x[i]; } return o; });
const biquad = (x, type, f) => { const w = 2 * Math.PI * f / SR, al = Math.sin(w) / Math.SQRT2, cs = Math.cos(w), k = type === "hp" ? (1 + cs) / 2 : (1 - cs) / 2, b = [k, type === "hp" ? -(1 + cs) : 1 - cs, k], a0 = 1 + al, a1 = -2 * cs, a2 = 1 - al, y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = (b[0] * x[i] + b[1] * x1 + b[2] * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
const zero = (x, type, f) => biquad(biquad(x, type, f).reverse(), type, f).reverse();                 // no phase shift: it can be taken out of the sum again
const speechBand = (x) => zero(zero(x, "hp", 1000), "lp", 4000);
const rest = sum(["gulp", "re", "live", "bed", "mus", "tune"]), voice = sum(["vo"]), mid = rest.map(speechBand), vMid = speechBand(voice[0]);
const over = (x, id) => { let s = 0, n = 0; for (const [a, b] of LN[id].voiced) for (let i = Math.round(a * SR); i < Math.min(N, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const dipM = Object.fromEntries(HAVE.map((id) => [id, 3])), envOf = (depth) => { const g = new Float32Array(N).fill(1); for (const id of HAVE) for (const [a, b] of LN[id].voiced) { const d = lin(-depth(id)); for (let i = Math.max(0, Math.round((a - 0.12) * SR)); i < Math.min(N, Math.round((b + 0.18) * SR)); i++) { const t = i / SR, u = Math.min(1, Math.max(0, (t - a + 0.12) / 0.1), Math.max(0, (b + 0.18 - t) / 0.16)); g[i] = Math.min(g[i], 1 - (1 - d) * u); } } return g; };
let ducked, M = {};
for (let k = 0; k < 8; k++) {
  const wide = envOf((id) => Math.max(1.5, dipM[id] - 7)), band = envOf((id) => dipM[id]);
  ducked = [0, 1].map((c) => { const o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = wide[i] * rest[c][i] - (wide[i] - Math.min(wide[i], band[i])) * mid[c][i]; return o; });
  const r = speechBand(ducked[0].map((v, i) => (v + ducked[1][i]) / 2)); let bad = 0;
  for (const id of HAVE) { M[id] = over(vMid, id) - over(r, id); if (M[id] < 6.2 && dipM[id] < 24) { dipM[id] += 6.6 - M[id]; bad++; } } if (!bad) break;
}

// ==== master
const full = [0, 1].map((c) => { const o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = ducked[c][i] + voice[c][i]; return zero(o, "hp", 36); });
const inter = new Float32Array(2 * N); for (let i = 0; i < N; i++) { inter[2 * i] = full[0][i]; inter[2 * i + 1] = full[1][i]; }
const PRE = `${TMP}/pre.f32`; writeFileSync(PRE, Buffer.from(inter.buffer));
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]), LRA: parseFloat(s.match(/LRA:\s+([\d.]+) LU/)[1]) }; };
let gain = 4, ceil = 0.8, m;
for (let k = 0; k < 8; k++) {
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "f32le", "-ar", String(SR), "-ac", "2", "-i", PRE, "-af", `volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=${ceil.toFixed(3)}:attack=2:release=60:level=false,aresample=${SR},atrim=end_sample=${N}`, "-c:a", "pcm_s16le", mixPath]);
  m = loud(mixPath); if (Math.abs(m.I + 14) <= 0.15 && m.TP <= -1.5) break; gain += -14 - m.I; if (m.TP > -1.5) ceil *= lin(-1.55 - m.TP);
}

// ==== the checks
const out = read(mixPath, "", 2), mono = new Float32Array(out.length / 2); for (let i = 0; i < mono.length; i++) mono[i] = (out[2 * i] + out[2 * i + 1]) / 2;
if (process.env.TABLE) for (const r of ROWS.sort((a, b) => parseFloat(a[2]) - parseFloat(b[2]))) console.log(r.join("  "));
console.log(`MIX ${mixPath}\n${(mono.length / SR).toFixed(4)} s (timing.end ${DUR}) | ${m.I} LUFS | true peak ${m.TP} dBTP | LRA ${m.LRA} | gain ${gain.toFixed(1)} dB | ${ROWS.length} sounds`);
console.log(`voices: ${HAVE.length} of ${Object.keys(LN).length}${MISSING.length ? " | no wav: " + MISSING.join(" ") : ""}`);
if (HAVE.length) console.log("voice over the rest, 1-4 kHz (dB; dip of the rest): " + HAVE.map((id) => `${id} ${M[id].toFixed(1)}(${dipM[id].toFixed(0)})`).join(" "));
const at = (a, b) => dB(rms(mono, Math.round(a * SR), Math.round(b * SR)));
console.log("level per shot (RMS dB): " + TJ.shots.map((s) => `${s.shot}:${at(s.t0, s.t1).toFixed(1)}`).join(" "));
console.log(`first 3 s ${at(0, 3).toFixed(1)} dB, whole film ${at(0, DUR).toFixed(1)} dB -> ${at(0, 3) >= at(0, DUR) ? "ok" : "FAIL"} | last 0.3 s ${at(DUR - 0.3, DUR).toFixed(1)} dB (the hum still rings)`);
console.log("holes (RMS dB inside, on the finished mix): " + HOLES.map(([n, a, b]) => `${n} ${at(a + 0.012, b - 0.002).toFixed(0)}`).join(" | "));
// hits: each sound's own onset against its cue (above) and whether it is really there on its bus after the holes; the score's cue points and the stops on their bus
const top = (bus, t0, t1) => { const [L, R] = B[bus]; let v = 0; for (let j = Math.max(0, Math.round(t0 * SR)); j < Math.min(N, Math.round(t1 * SR)); j++) v = Math.max(v, Math.abs(L[j]), Math.abs(R[j])); return v; };
const late = [], gone = [], lines = [];
for (const [n, t, bus, d] of HITS.sort((a, b) => a[1] - b[1])) {
  if (bus.startsWith("stop:")) { const k = bus.slice(5), lvl = dB(top(k, t + 0.015, t + 0.4)); lines.push(`${n}: its bus peaks ${lvl.toFixed(0)} dB from +15 ms`); continue; }
  let e = d; if (e === undefined) { const th = top(bus, t, t + 0.15) * 0.25; let j = t - 0.01; while (j < t + 0.1 && top(bus, j, j + 0.001) < th) j += 0.001; e = j - t; }
  if (Math.abs(e) > 0.015) late.push(`${n} ${(e * 1000).toFixed(0)}`); if (top(bus, t, t + 0.12) < lin(-55)) gone.push(n); lines.push(`${n} ${(e * 1000).toFixed(0)}`);
}
console.log("hits (ms from cue):\n" + lines.join(" | "));
console.log(`off by more than 15 ms: ${late.length ? late.join(", ") : "none"} | hit but inaudible: ${gone.length ? gone.join(", ") : "none"}`);
const win = (t, w = 0.2) => at(t, t + w), others = HITS.filter((h) => !h[2].startsWith("stop:") && Math.abs(h[1] - Q.slam15) > 0.1).map((h) => [win(h[1]), h[0]]).sort((a, b) => b[0] - a[0]);
console.log(`biggest hits (RMS dB over 200 ms): slam15 ${win(Q.slam15).toFixed(1)}, then ${others.slice(0, 4).map(([v, n]) => `${n} ${v.toFixed(1)}`).join(", ")}`);
const g2 = Math.round(Q.gulp2 * SR), g22 = Math.round(Q.gulp22 * SR); let dmax = 0; for (let i = 0; i < 0.3 * SR; i++) dmax = Math.max(dmax, Math.abs(mono[g2 + i] - mono[g22 + i]));
console.log(`swallow: ${win(Q.gulp2, 0.3).toFixed(2)} / ${win(Q.gulp22, 0.3).toFixed(2)} dB, largest sample difference of the two ${dB(dmax).toFixed(0)} dBFS | the 0.12 s before: ${at(Q.gulp2 - 0.11, Q.gulp2 - 0.012).toFixed(0)} / ${at(Q.gulp22 - 0.11, Q.gulp22 - 0.012).toFixed(0)} dB`);
const files = [...new Set(ROWS.map((r) => r[1]))]; console.log(`silent files or sounds: ${silent.length ? silent.join(" ") : "none"} (${files.length} sources)`);
for (const b of BUSES) if (b !== "vo" && peak(B[b][0]) < 0.001) console.log("SILENT BUS " + b);
