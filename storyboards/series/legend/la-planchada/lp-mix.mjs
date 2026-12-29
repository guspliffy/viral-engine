// Sound mix for La Planchada: voices + the score (sound/score.py) + real effects -> mix at the board's 1x clock, stereo.
// REBUILD after a new timing, from the repo root, one line, nothing typed by hand:
//   nice -n 19 node storyboards/series/legend/la-planchada/lp-mix.mjs [out.wav]      (runs sound/score.py itself; SCORE=0 keeps the stems; TABLE=1 prints every sound)
// -> /mnt/project-files/videos/folklore-legend/la-planchada/sound/mix-1x.wav; prints the checks. Takes: out/legend-lp/vo (make-timing.py). A line in timing.json `draft` or without a wav is left out and named.
// TEST ONLY: VO=<dir> reads other takes (stand-ins for lines that are not read yet).
// Needs: numpy, scipy, the instruments of score.py's header. Recordings: sound/fx (sound/cuts.py, all CC0) and the shelf (CC0 recordings; a few generated effects of our own, assets/sfx/ai).
// Buses: vo | live (breaths) | mus, hit (strings and brass; the blows) | box (music box, guitar) | bell | re (effects) | bed (room, clock, air). Sfx are set by PEAK (dBFS), beds by MEAN, voices by LUFS, all measured.
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
if (process.env.SCORE !== "0") execFileSync("python3", [D + "sound/score.py"], { stdio: ["ignore", "ignore", "inherit"] });
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), SC = J("sound/score.json"), FI = J("sound/fx.json"), Q = TJ.cues;
if (JSON.stringify(SC.cues) !== JSON.stringify(Q) || Math.abs(SC.end - TJ.end) > 1e-6) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/la-planchada/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TEST = process.env.VO, TMP = "out/legend-lp/mix", VO = TEST ?? "out/legend-lp/vo"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, BLACK = TJ.black, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => { const f = SH[n].framings?.find((f) => f[0] === k); if (!f) throw new Error(`shot ${n}: no framing ${k}`); return f[1] + s; };
const V0 = (id, s = 0) => TJ.lines[id].voiced[0][0] + s, VE = (id, s = 0) => TJ.lines[id].voEnd + s;
const FX = (n) => `${D}sound/fx/${n}.ogg`;
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
const lin = (d) => Math.pow(10, d / 20), silent = new Set();
const CACHE = `${TMP}/levels.json`, lv = new Map(existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, "utf8")) : []), stamp = (file) => `${file}|${statSync(file).mtimeMs}`;
const level = (file, pre, a = 0, len = 0) => {
  const key = [stamp(file), pre, a, len].join("|"); if (lv.has(key)) return lv.get(key);
  const t = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...(a > 0.0005 ? ["-ss", a.toFixed(4)] : []), "-i", file, ...(len ? ["-t", String(len)] : []), "-af", `aformat=channel_layouts=mono,${pre}volumedetect`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  if (!/max_volume/.test(t)) throw new Error(`level: ${file} ${pre}\n${t.slice(-600)}`);
  const g = (k) => parseFloat((t.match(new RegExp(`${k}_volume: (-?[\\d.]+) dB`)) || [])[1] ?? "-91"), o = { peak: g("max"), mean: g("mean") }; lv.set(key, o);
  if (o.peak < -60) silent.add(`${file}@${a}`); return o;
};
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) LINE[id] = { id, at: TJ.lines[id].at, end: Math.max(TJ.lines[id].voEnd, TJ.lines[id].at + 0.1) };
const TAKE = (id) => `${VO}/${id}.wav`, HAVE = ORDER.filter((id) => (TEST || !(TJ.draft ?? []).includes(id)) && existsSync(TAKE(id))), MISSING = ORDER.filter((id) => !HAVE.includes(id));
const ins = [], f = [], bus = [], rows = []; let BUS = "vo";
// p = place from -1 (left) to 1 (right); "st" = the file is stereo and stays so
const add = (file, t0, chain, p = 0) => {
  const lead = Math.max(0, -t0); ins.push("-i", file); const k = ins.length / 2 - 1; bus.push(BUS);
  const cut = lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : "", late = `adelay=${Math.round(Math.max(0, t0) * 44100)}S:all=1`;
  if (p === "st") f.push(`[${k}:a]aformat=channel_layouts=stereo,aresample=44100,${chain}${cut},${late}[a${k}]`);
  else { const a = (p + 1) * Math.PI / 4; f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${cut},${late},pan=stereo|c0=${(Math.cos(a) * Math.SQRT2).toFixed(3)}*c0|c1=${(Math.sin(a) * Math.SQRT2).toFixed(3)}*c0[a${k}]`); }
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`, LP = (h) => `lowpass=f=${h},`, HP = (h) => `highpass=f=${h},`;

// ---- voices: all six close, full, equally loud. The nurse gets no effect. L41 comes through cloth: only a bit darker
const FULL = "equalizer=f=300:t=o:w=1.4:g=1.2,equalizer=f=2800:t=o:w=1.4:g=1.5,", VFX = { L41: "equalizer=f=300:t=o:w=1.4:g=1.2,highshelf=f=3000:g=-6," };
const lufs = (file, pre) => { const k = `I|${stamp(file)}|${pre}`; if (lv.has(k)) return lv.get(k); const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `aformat=channel_layouts=mono,${pre}apad=pad_dur=0.5,ebur128`, "-f", "null", "-"], { encoding: "utf8" }).stderr, v = parseFloat(e.slice(e.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)[1]); lv.set(k, v); return v; };
for (const id of HAVE) { const pre = `highpass=f=75,${VFX[id] ?? FULL}`, I = -19 - (LINE[id].end - LINE[id].at < 0.6 ? 1.6 : 0); add(TAKE(id), LINE[id].at, `${pre}volume=${(I - lufs(TAKE(id), pre)).toFixed(2)}dB,alimiter=limit=0.9:level=false`); }
const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.35) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const under = (dip, rel = 0.2) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => `min(clip((t-${Math.max(0, a - 0.12).toFixed(3)})/0.1,0,1),clip((${(b + rel + 0.02).toFixed(3)}-t)/${rel},0,1))`).join("+")}))`;

// ---- the score
BUS = "mus"; add(`${D}sound/mus.ogg`, 0, `volume='${(1 / SC.scale.mus).toFixed(4)}*${under(4)}':eval=frame`, "st");
BUS = "hit"; add(`${D}sound/hit.ogg`, 0, `volume=${(1 / SC.scale.hit).toFixed(4)}`, "st");
BUS = "box"; add(`${D}sound/box.ogg`, 0, `volume='${(.86 / SC.scale.box).toFixed(4)}*${under(2)}':eval=frame`, "st"); add(`${D}sound/gtr.ogg`, 0, `volume='${(1 / SC.scale.gtr).toFixed(4)}*${under(3)}':eval=frame`, "st");

const to = (b) => { BUS = b; }; to("re");
const src = (id, take) => id.startsWith("fx:") ? { file: FX(id.slice(3)), skip: 0, hit: FI[id.slice(3)].hit, sec: FI[id.slice(3)].sec } : shelf(id, take);
const late = [];
// the file's loudest moment falls on t (on = the file starts at t instead)
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.2, fi = 0, stop = 0, on = false, p = 0 } = {}) => {
  const s = src(id, take), file = s.file, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1; let skip = s.skip;
  if (!on && (s.hit - skip) / sp > len - 0.4 * Math.min(fo, len)) { skip = Math.max(0, s.hit - Math.min(0.07, 0.25 * len) * sp); fi ||= 0.006; late.push(`${id}@${t.toFixed(2)}`); }
  const t0 = on ? t : t - (s.hit - skip) / sp; let L = Math.min(len, (s.sec - skip) / sp); if (stop) L = Math.min(L, stop - t0); if (L <= 0.02) return;
  const m = level(file, pre, skip, L * sp), fd = Math.min(fo, L);
  add(file, t0, `atrim=start=${(+skip).toFixed(4)},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},${fi ? `afade=t=in:d=${fi},` : ""}afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`, p);
  rows.push([id, t.toFixed(2), `${db}`]);
};
// a bed: chunks of one or more takes, crossfaded; db = mean
let bedK = 0;
const bed = (sr, a, b, db, { pre = "", fi = 0.3, fo = 0.3, p = 0, env = "" } = {}) => {
  if (b - a < 0.08) return;
  const X = Math.min(0.5, (b - a) / 3), chunks = []; let t = a, i = 0;
  while (t < b - 0.05) {
    const [id, take] = sr[(bedK + i) % sr.length], s = src(id, take), L = s.sec, want = Math.min(b - t, L - 0.1), ss = Math.max(0, Math.min(L - want - 0.05, ((bedK * 1.7 + i * 2.3) % Math.max(0.1, L - want))));
    chunks.push([s.file, ss, t, want]); if (t + want >= b - 0.05) break; t += want - X; i++;
  }
  chunks.forEach(([file, ss, t0, len], k) => {
    const m = level(file, pre, ss, len), i0 = k ? X : fi, o = k < chunks.length - 1 ? X : fo;
    add(file, t0, `atrim=start=${ss.toFixed(3)},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${i0}:curve=qsin,afade=t=out:st=${Math.max(0, len - o).toFixed(3)}:d=${o}:curve=qsin,volume=${(db - m.mean).toFixed(2)}dB,${env ? `volume='${env.replace(/T/g, `(t+${t0.toFixed(3)})`)}':eval=frame,` : ""}alimiter=limit=${Math.max(0.0625, Math.min(1, lin(db + 18))).toFixed(4)}:attack=1:release=30:level=false`, p);
  });
  bedK++; rows.push(["bed " + sr[0][0], `${a.toFixed(2)}-${b.toFixed(2)}`, `${db}`]);
};
const HITS = [], hit = (name, t, where = "re") => HITS.push([name, t, where]);
const breath = (id, t, db, len, o = {}) => { const b = BUS; to("live"); one(id, t, db, len, { on: true, fi: 0.04, ...o, pre: HP(150) + (o.pre ?? "") }); to(b); };
// a stiff starched crackle, close and dry
const crk = (i, t, db, { r = 1, p = 0, pre = "", len = 0.6 } = {}) => one(`fx:crk-${i}`, t, db, len, { pre: (r !== 1 ? rate(r) : "") + HP(600) + pre, p, fo: 0.05 });
// her simmer while the hands hang: low iron, tiny drops spitting
const simmer = (a, b, db) => { bed([["fx:simmer", 0]], a, b, db - 16, { fi: 0.15, fo: 0.03 }); for (let t = a + 0.25, i = 0; t < b - 0.15; t += 0.37 + 0.23 * ((i * 7) % 5) / 4, i++) one(`fx:spit-${1 + (i % 2)}`, t, db - (i % 3) * 3, 0.18, { pre: rate(1 + 0.12 * (i % 4)), p: i % 2 ? 0.25 : -0.25, fo: 0.05 }); };

// ---- THE BELL OF BED ONE: from 0.00 to stop5 without a pause, dipped 8 dB under words, dies in the middle of a ring
to("bell");
const BELL = HP(600) + LP(7500) + "aecho=0.9:0.9:23|41:0.2|0.12,";
{ const [a, b] = Q.ring1; bed([["fx:bell-ring", 0]], a, b, -25, { pre: BELL, fi: 0.004, fo: 0.006, env: under(8, 0.12).replace(/\bt\b/g, "T"), p: 0.2 }); }
one("fx:bell-once", Q.bell28, -5, 1.75, { pre: HP(500) + `volume='${under(8, 0.12).replace(/\bt\b/g, `(t+${Q.bell28.toFixed(3)})`)}':eval=frame,`, fo: 0.4, p: 0.15 }); hit("bell28", Q.bell28, "bell");
to("re");

// ==== room: ward air under the whole film, the far clock in her silences
to("bed");
bed([["cl-room", 0]], 0, BLACK, -52, { fi: 0.02, fo: 0.008 });
const CLOCK = [[Q.stop5, E(6)], [S(8), E(8)], [V0("L13", -0.6), S(11, 0.3)], [S(22), E(22)]];
for (const [a, b] of CLOCK) bed([["clock-tick-real", 0]], a, b, -46, { pre: LP(5000) + HP(300), fi: 0.02, fo: 0.15, p: -0.35 });
to("re");

// ==== 1: crackle at once
crk(7, Q.crackle1, -7); crk(1, Q.crackle1 + 0.42, -11, { r: 0.9, p: -0.2 }); crk(4, Q.crackle1 + 1.1, -13, { r: 1.1, p: 0.2 }); hit("crackle1", Q.crackle1);
// ==== 2: her hand settles: steam
one("hand-pat", S(2, 0.12), -20, 0.4, { pre: LP(2500) }); one("fx:hiss-a", Q.hiss2, -8, 0.8, { fo: 0.3 }); hit("hiss2", Q.hiss2);
// ==== 3: his fast shallow breath; the bell cord rattles
breath("breath-panic", S(3, 0.05), -17, E(3) - S(3) - 0.15, { p: 0.1, stop: E(3) });
one("pearls-rattle", S(3, 0.25), -18, 0.5, { p: 0.3, on: true, pre: HP(900) }); one("pearls-rattle", E(3, -0.55), -20, 0.4, { p: 0.3, on: true, pre: HP(900) + rate(1.15) });
// ==== 4-5: the strokes
{ const [a, b] = Q.stroke4; one("fx:pass-1", a, -9, b - a + 0.45, { on: true, fo: 0.3 }); one("leather-rub", a, -20, b - a, { on: true, pre: rate(0.7), fi: 0.05 }); one("fx:hiss-b", a, -13, 0.5, { fo: 0.25 }); hit("stroke4", a); }
{ const [a, b] = Q.stroke5; one("fx:pass-2", a, -6, Q.stop5 - a, { on: true, fo: 0.01 }); one("fx:pass-3", b - 0.35, -8, Q.stop5 - b + 0.35, { on: true, fo: 0.01, p: 0.2 }); one("fx:hiss-a", a, -11, 0.5, { fo: 0.25, p: -0.2 }); hit("stroke5", a); }
// ==== 6: the cloth over the face stretches; a tiny wet tick at the blink
one("fx:tear-2", Q.face6 + 0.1, -17, 1.5, { on: true, pre: rate(0.55) + LP(2500), fi: 0.25, fo: 0.5 }); one("drip-bowl", Q.blink6, -22, 0.14, { pre: rate(1.7) + HP(800), fo: 0.05 }); hit("blink6", Q.blink6);
// ==== 7: three folds, each a bit higher and harder; she glides: air, no steps; the lamp clicks off
Q.unfold7.forEach((t, i) => { crk([2, 4, 7][i], t, -12 + 3 * i, { r: 0.9 + 0.14 * i }); one(`fx:fold-${1 + (i % 2)}`, t + 0.01, -18 + 3 * i, 0.4, { pre: rate(1 + 0.14 * i) }); hit(`unfold7.${i + 1}`, t); });
{ const [a, b] = Q.glide7; bed([["wind-window", 0]], a, b, -40, { pre: LP(1400) + HP(150), fi: 0.6, fo: 0.6 }); crk(1, a, -17, { r: 0.8 }); crk(6, b - 0.1, -18, { r: 0.85, p: -0.3 }); }
one("fx:lamp", Q.off7, -17, 0.35, { p: -0.3, pre: LP(6000) }); hit("off7", Q.off7);
// ==== 8: Lucia wakes: her breath catches, the chair creaks, a far crackle behind her
breath("gasp", Q.wake8 - 0.02, -19, 0.6, { p: -0.1, pre: LP(6000) }); one("chair-moan", Q.wake8 + 0.3, -24, 0.7, { on: true, fi: 0.05, fo: 0.25, p: -0.25 });
crk(8, Q.bend8, -22, { r: 0.85, p: 0.5, pre: LP(4000), len: 1.0 }); hit("bend8", Q.bend8);
// ==== 9: her hand on the linen; one breath in through cloth, close, horrible
one("hand-pat", Q.touch9, -16, 0.4, { pre: LP(3000) }); one("leather-rub", Q.touch9 + 0.05, -23, 0.7, { on: true, fi: 0.05, pre: rate(0.75) }); hit("touch9", Q.touch9);
{ const t = Q.breath9 - 0.75; one("breath-heavy", t, -9, 1.3, { take: 0, on: true, fi: 0.3, fo: 0.25, pre: rate(0.68) + LP(2200) + "equalizer=f=600:t=o:w=1.5:g=5," }); one("fx:tear-3", t + 0.2, -22, 1.1, { on: true, pre: rate(0.5) + LP(1800), fi: 0.3, fo: 0.4 }); }
// ==== 10: simmer; Lucia does not move; "Who?" is silence with the clock
one("floorboards", Q.step10, -28, 0.4, { pre: LP(2000), p: -0.3 });
simmer(S(10, 0.1), V0("L13", -0.45), -19);
// ==== 11: his gulp; SCARY HIT ONE: cloth tears open, wet
one("gulp", S(11, 0.12), -17, 0.45, { p: 0.1 }); one("lick", Q.eyes11, -28, 0.2, {});
one("fx:tear-1", Q.open11, -3, 1.0, { pre: rate(0.72), fo: 0.2, stop: E(11) - 0.02 }); one("fx:tear-2", Q.open11 + 0.05, -7, 0.9, { pre: rate(0.6) + LP(5000), on: true, p: -0.3, stop: E(11) - 0.02 }); one("eat-wet", Q.open11 + 0.02, -9, 0.6, { pre: rate(0.7), p: 0.2, stop: E(11) - 0.02 }); crk(7, Q.open11, -6, { r: 0.7 }); hit("open11", Q.open11); hit("open11 score", Q.open11, "hit");
// ==== 12: the hands hang (low simmer); a ring; far hand bells in mist, one after the other stops
simmer(Q.hang12 + 0.2, Q.stroke13 - 0.35, -27);
one("cg-iron-ting", Q.ring12, -27, 0.5, { pre: rate(1.5), fo: 0.3 });
{ const R = [1.0, 1.19, 0.84, 1.33, 0.94], P = [-0.7, 0.6, -0.3, 0.8, 0.1];
  Q.bells12.forEach((stop, i) => { for (let t = S(12, 0.6 + 0.23 * i), k = 0; t < stop - 0.05; t += 0.82 + 0.09 * i, k++) one("bell-hand", t, -27 - (k % 2) * 3, 0.8, { take: i, pre: rate(R[i]) + HP(500) + LP(4200) + "aecho=0.8:0.7:90|170:0.4|0.25,", p: P[i], fo: 0.15, stop }); }); }
// ==== 13: the hands come down
one("fx:pass-2", Q.stroke13, -3, E(13) - Q.stroke13 - 0.05, { fo: 0.02, stop: Q.thin14[0] - 0.06 }); hit("stroke13", Q.stroke13); hit("stroke13 score", Q.stroke13, "hit");
// ==== 14: she turns thin and is gone; corridor air, a far dog; three sleepers
Q.thin14.forEach((t, i) => { crk([3, 1][i], t, -9 - i, { r: 1.15 + 0.2 * i, len: 0.3 }); hit(`thin14.${i + 1}`, t); });
to("bed"); bed([["wind-window", 1]], F(14, "B"), E(14), -38, { pre: LP(2600) + HP(120), fi: 0.3, fo: 0.3, p: 0.4 }); to("re");
one("dog-bark-far", F(14, "B", 0.9), -30, 1.0, { pre: LP(2000), p: 0.6 });
{ const a = F(14, "C"), d = (E(14) - a) / 3; [-0.6, 0.55, 0].forEach((p, i) => breath("breath-slow", a + i * d * 0.9, -21, d * 1.1, { p, pre: rate(1 - 0.08 * i), stop: E(14, 0.1) })); }
// ==== 15: bare feet on tiles, cloth wrung, pillow, water
const onsets = (file) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-ac", "1", "-ar", "8000", "-f", "f32le", "-"], { maxBuffer: 1 << 26 }), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), e = []; for (let i = 0; i + 80 <= x.length; i += 80) { let v = 0; for (let k = i; k < i + 80; k++) v = Math.max(v, Math.abs(x[k])); e.push(v); }
  const m = Math.max(...e), out = []; let last = -99; e.forEach((v, k) => { if (v > 0.35 * m && k - last > 20) { out.push(k / 100); last = k; } }); return out; };
{ const file = shelf("barefoot-tile", 0).file, on = onsets(file);
  Q.steps15.forEach((t, i) => { if (t > F(16, "B")) return; const from = Math.max(0, on[(i * 3) % on.length] - 0.012), db = -9 - (i % 2) * 3 - (t > S(16) ? 8 : 0), m = level(file, "", from, 0.22);
    add(file, t - 0.012, `atrim=start=${from.toFixed(3)},asetpts=PTS-STARTPTS,atrim=0:0.22,afade=t=out:st=0.15:d=0.07,volume=${(db - m.peak).toFixed(2)}dB`, i % 2 ? 0.2 : -0.2); }); rows.push(["barefoot-tile steps", Q.steps15[0].toFixed(2), "-9"]); hit("steps15", Q.steps15[0]); }
breath("breath-panic", S(15, 0.05), -19, E(15) - S(15) - 0.1, { take: 1 });
one("cloth-wring", Q.cloth15, -10, 0.9, { on: true, fi: 0.03 }); one("cloth-flap", Q.pillow15, -9, 0.5, { pre: rate(0.6) + LP(2500), p: -0.3 }); one("fx:pour", Q.water15, -11, 1.0, { on: true, fo: 0.3, p: 0.25 });
// ==== 16: water, a swallow; the white line opens like a letter; at the last fold the strings cut; she drops flat
one("fx:pour", S(16, 0.05), -19, 0.6, { on: true, pre: rate(1.2) }); one("swallow", S(16, 0.55), -15, 0.6, { p: 0.15 }); breath("breath-slow", S(16, 0.15), -24, 1.6, { p: 0.15 });
Q.open16.forEach((t, i) => { one(`fx:letter-${[1, 3, 1][i]}`, t, -12 + 3 * i, 0.35, { pre: rate(1 + 0.12 * i), p: -0.3 }); crk([1, 3, 7][i], t, -13 + 4 * i, { r: 1 + 0.1 * i, p: -0.2, len: 0.3 }); hit(`open16.${i + 1}`, t); });
breath("gasp", Q.drop16 - 0.5, -18, 0.35, { take: 1 }); one("body-fall", Q.drop16, -6, 0.9, { pre: LP(3500), fo: 0.3 }); one("hand-pat", Q.drop16, -9, 0.3, {}); hit("drop16", Q.drop16);
// ==== 17: the hot hand a finger above the blanket; it lifts and the hiss stops
simmer(Q.hand17, Q.lift17, -15); one("leather-rub", Q.lift17 + 0.1, -25, 0.5, { on: true, fi: 0.05 });
// ==== 18: her face turns: slow single crackles
Q.turn18.forEach((t, i) => { crk([3, 1, 6][i], t, -11 - i, { r: 0.8 - 0.05 * i, p: -0.3 + 0.3 * i }); hit(`turn18.${i + 1}`, t); });
// ==== 19: the hiss comes closer; under the bed two breaths, very close
{ const a = S(19, 0.3), z = E(19) - 0.1; bed([["fx:iron-long", 0]], a, z, -30, { pre: HP(300), fi: 0.8, fo: 0.2, env: `0.35+1.9*clip((T-${a.toFixed(3)})/${(z - a).toFixed(3)},0,1)` }); }
one("fx:hiss-b", Q.hands19, -5, 1.0, { fo: 0.4 }); hit("hands19", Q.hands19);
[0, 1].forEach((i) => breath("breath-scared", Q.hands19 + 0.5 + i * 1.15, -16, 0.9, { take: i, p: i ? 0.15 : -0.15, pre: LP(5000), stop: E(19, 0.1) }));
// ==== 20: the hem goes over the tiles; simmer; Lucia holds her breath
one("vl-sheet-slide", Q.hem20 - 0.1, -16, 1.6, { on: true, pre: rate(0.7) + LP(5000), fi: 0.15, fo: 0.4, p: -0.4 }); simmer(Q.hem20, E(20) - 0.1, -22); breath("gasp", S(20, 0.02), -23, 0.35, { take: 1 });
// ==== 21: paper pushed over stone, fast, ends at the ear; then silence
{ const [a, b] = Q.slide21, d = b - a, sw = `volume='0.12+0.88*pow(clip(t/${d.toFixed(3)},0,1),2)':eval=frame,`;
  one("re-paper-slide", a, -2, d, { on: true, pre: sw, fo: 0.008 }); one("rock-scrape", a, -14, d, { on: true, pre: rate(1.6) + HP(900) + sw, fo: 0.008 }); one("fx:letter-2", a, -8, d, { on: true, pre: sw, fo: 0.008, p: 0.15 }); crk(2, a, -12, {}); hit("slide21", a); }
// ==== 22: a far blanket rustles
one("vl-sheet-slide", Q.gone22 + 0.45, -28, 0.9, { take: 0, on: true, pre: LP(2500) + "aecho=0.8:0.8:80|150:0.3|0.2,", fi: 0.1, fo: 0.3, p: 0.7 });
// ==== 24: exactly like 1, without the bell
crk(7, Q.fold24, -7); crk(1, Q.fold24 + 0.42, -11, { r: 0.9, p: -0.2 }); crk(4, Q.fold24 + 1.1, -13, { r: 1.1, p: 0.2 }); hit("fold24", Q.fold24);
// ==== 25: her hand hangs; SCARY HIT TWO, slower and wetter; then her simmer alone
breath("breath-scared", S(25, 0.05), -24, 1.0, {});
one("fx:tear-1", Q.open25, -4, 2.0, { pre: rate(0.56), fo: 0.5 }); one("eat-wet", Q.open25 + 0.02, -7, 0.9, { pre: rate(0.55), p: -0.2 }); one("eat-wet", Q.open25 + 0.55, -12, 0.8, { take: 1, pre: rate(0.5), p: 0.3 }); one("fx:tear-2", Q.open25 + 0.5, -11, 1.3, { pre: rate(0.5) + LP(4000), on: true, p: 0.3 }); crk(7, Q.open25, -7, { r: 0.6 }); hit("open25", Q.open25); hit("open25 score", Q.open25, "hit");
simmer(Q.open25 + 1.6, E(25) - 0.05, -16);
// ==== 26: silence, breath
breath("breath-slow", S(26, 0.1), -24, 1.5, {}); breath("breath-slow", F(26, "B", 0.2), -27, 1.3, { take: 1 });
// ==== 28: cloth stretched over a mouth
one("fx:tear-2", Q.mouth28 - 0.05, -18, 0.8, { on: true, pre: rate(0.6) + LP(2500), fi: 0.15, fo: 0.3 }); 
// ==== 29: her hands are an iron: the hiss from nothing to very loud, cut in the middle at black
{ const [a, z] = Q.palm29, t0 = a - 0.55, d = z - t0, sw = `volume='0.03+0.97*pow(clip(t/${d.toFixed(3)},0,1),2.2)':eval=frame,`;
  one("fx:iron-big", t0, -1, d + 0.1, { on: true, pre: sw, stop: z, fo: 0.004 }); one("fx:iron-long", t0, -6, d + 0.1, { take: 0, on: true, pre: rate(1.1) + sw, stop: z, fo: 0.004, p: 0.25 }); hit("palm29 hiss starts", t0, "none"); }

// ---- the holes
const STOPS = Q.stop5, LAST16 = Q.open16.at(-1);
const HOLES = [["stop5: ward silence", STOPS, STOPS + 0.5], ["slide ends at the ear", Q.slide21[1], S(22, 0.05)], ["black", BLACK, DUR + 1]];

// ---- mix, master (the end is laid before the beginning, so that filters and limiter know the loop)
const k = ins.length / 2, pre = `${TMP}/pre.wav`, O = ["-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le"], END = `atrim=0:${DUR.toFixed(4)},asetpts=PTS-STARTPTS`;
const gate = (H, ms = 0.006) => `asetnsamples=64,volume='${H.map(([, a, b]) => `(1-min(clip((t-${a.toFixed(3)})/${ms},0,1),clip((${b.toFixed(3)}-t)/${ms},0,1)))`).join("*")}':eval=frame`;
const BLK = HOLES.slice(-1);
const stem = (b) => { const a = bus.map((v, i) => (v === b ? i : -1)).filter((i) => i >= 0), out = `${TMP}/${b}.wav`; if (!a.length) { ff("-f", "lavfi", "-t", String(DUR), "-i", "anullsrc=r=44100:cl=stereo", ...O, out); return out; }
  const tail = { vo: ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2", live: `,${gate(HOLES)}`, mus: `,${gate(HOLES)}`, hit: `,${gate(HOLES)}`, box: `,${gate(HOLES)}`, bell: `,${gate([["stop5", STOPS, STOPS + 0.5], ...BLK])}`, re: `,highpass=f=32,asoftclip=type=tanh:threshold=0.9,${gate(HOLES)}`, bed: `,${gate(BLK)}` }[b];
  const g = `anullsrc=r=44100:cl=stereo:d=${(DUR + 0.01).toFixed(4)}[z];` + a.map((i) => f[i]).join(";") + ";[z]" + a.map((i) => `[a${i}]`).join("") + `amix=inputs=${a.length + 1}:duration=first:normalize=0:dropout_transition=0${tail},${END}[o]`;
  let n = 0; const map = new Map(a.map((i) => [i, n++])), gg = g.replace(/\[(\d+):a\]/g, (_, i) => `[${map.get(+i)}:a]`), P = `${TMP}/${b}.txt`; writeFileSync(P, gg); ff(...a.flatMap((i) => ["-i", ins[2 * i + 1]]), "-filter_complex_threads", "2", "-filter_complex_script", P, "-map", "[o]", ...O, out); return out; };
writeFileSync(CACHE, JSON.stringify([...lv]));
const BUSES = ["vo", "live", "mus", "hit", "box", "bell", "re", "bed"];
BUSES.forEach(stem);
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, "-af", ["pan=mono|c0=0.5*c0+0.5*c1", extra[1]].filter(Boolean).join(","), "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], over = (x, id) => { let s = 0, n = 0; for (const [a, b] of TJ.lines[id].voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
// the carve: under each line the band 0.9 to 5 kHz of everything else steps back by as much as THIS line needs, a covered word gets its own share (measured, up to five rounds)
const EXTRA = Object.fromEntries(ORDER.map((id) => [id, 3])), WX = {}, rest = `${TMP}/rest.wav`;
const dipAt = (a, b, d, x, y) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - x).toFixed(3)})/${(x * 0.8).toFixed(3)},0,1),clip((${(b + y).toFixed(3)}-t)/${(y * 0.8).toFixed(3)},0,1)))`;
const duck = (part) => `volume='${[...ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => dipAt(a, b, EXTRA[id] * part, 0.06, 0.08))), ...Object.values(WX).map(([a, b, d]) => dipAt(a, b, d * part, 0.025, 0.025))].join("*")}':eval=frame`;
let M = {}; for (let r = 0; r < 7; r++) {
  const P = `${TMP}/graph.txt`; writeFileSync(P, `[1:a][2:a][3:a][4:a][5:a][6:a][7:a]amix=inputs=7:normalize=0,acompressor=threshold=-9dB:ratio=2:attack=6:release=140:makeup=1,asetnsamples=128,acrossover=split=900 5000:order=4th[m1][m2][m3];[m2]${duck(1)}[m4];[m1]${duck(0.33)}[m5];[m3]${duck(0.33)}[m6];[m5][m4][m6]amix=inputs=3:normalize=0,asplit=2[r][ro];[0:a][r]amix=inputs=2:normalize=0,${END}[out];[ro]${END}[rest]`);
  ff(...BUSES.flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex_script", P, "-map", "[out]", ...O, pre, "-map", "[rest]", ...O, rest);
  const xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp); for (const id of HAVE) M[id] = over(xv, id) - over(xr, id);
  const bad = HAVE.filter((id) => M[id] < 6.2 && EXTRA[id] < 18), low = HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b], i) => [`${id}:${i}`, a, b, rms(xv, a, b) - rms(xr, a, b)])).filter(([k, a, b, v]) => v < 2.6 && (WX[k]?.[2] ?? 0) < 14);
  if ((!bad.length && !low.length) || r === 6) break; bad.forEach((id) => { EXTRA[id] = Math.min(18, EXTRA[id] + Math.min(5, (6.8 - M[id]) * 0.9)); }); low.forEach(([k, a, b, v]) => { WX[k] = [a, b, Math.min(14, (WX[k]?.[2] ?? 0) + 4.2 - v)]; });
}
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null; const WRAP = 1;
for (let p = 0; p < 7; p++) {
  // a faint night under everything (about -60 dB) so that no pause is digitally empty; it ends with the black
  ff("-i", pre, "-filter_complex", `anoisesrc=c=pink:r=44100:seed=7:a=0.006:d=${DUR.toFixed(4)},lowpass=f=1100,pan=stereo|c0=c0|c1=c0,${gate(BLK)}[nt];[0:a]asplit=2[a][b];[a]atrim=start=${(DUR - WRAP).toFixed(4)},asetpts=PTS-STARTPTS[t];[t][b]concat=n=2:v=0:a=1,highpass=f=42,volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.80:attack=1.5:release=70:level=false,aresample=44100,atrim=start=${WRAP}:duration=${DUR.toFixed(4)},asetpts=PTS-STARTPTS[mm];[mm][nt]amix=inputs=2:duration=first:normalize=0,afade=t=in:d=0.002[o]`, "-map", "[o]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", mixPath);
  m = loud(mixPath); if (Math.abs(m.I + 14) < 0.12) break; gain += -14 - m.I;
}
writeFileSync(CACHE, JSON.stringify([...lv]));

// ---- checks
const fm = pcm(mixPath), xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp), rf = pcm(rest), allv = pcm(`${TMP}/vo.wav`);
if (process.env.TABLE) console.log(rows.map((r) => r.join(" ")).join("\n"));
console.log("mix", mixPath, `${(fm.length / SR).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB${TEST ? " | TEST VOICES from " + TEST : ""}`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| begun later so that the hit is heard:", late.join(" ") || "none", "|", MISSING.length ? `NO RECORDING (left out): ${MISSING.join(" ")}` : "every line has its take");
console.log("line: dB over all the rest (1-4 kHz) / level in the mix / carve:", HAVE.map((id) => `${id} ${M[id].toFixed(1)}/${over(fm, id).toFixed(1)}/${EXTRA[id].toFixed(0)}`).join("  ") || "no voices");
console.log("under 6 dB:", HAVE.filter((id) => M[id] < 6).join(" ") || "none", "| voices alone:", HAVE.map((id) => `${id} ${(over(allv, id) + gain).toFixed(1)}`).join(" ") || "-");
console.log("words less than 2 dB over the rest:", HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b]) => [`${id} ${w}`, rms(xv, a, b) - rms(xr, a, b)])).filter((r) => r[1] < 2).map(([w, d]) => `${w} ${d.toFixed(1)}`).join("  ") || "none");
{ const x = pcm(`${TMP}/box.wav`), segs = SC.segments.filter((s) => /box|waltz/.test(s[0])); const vl = HAVE.length ? Math.min(...HAVE.map((id) => over(allv, id))) : -19;
  console.log(`music box, loudest 400 ms in dB under the quietest voice (${HAVE.length ? "measured" : "assumed -19"}; must be >= 14):`, segs.map(([n, a, b]) => { let top = -200; for (let t = a; t < b - 0.1; t += 0.1) top = Math.max(top, rms(x, t, Math.min(b, t + 0.4))); return `${n.split(" ")[0]} ${(vl - top).toFixed(1)}`; }).join("  ")); }
console.log("per shot, rms/peak | without voices:", TJ.shots.map((s) => `${s.shot}: ${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)} | ${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)}`).join("   "));
console.log(`first 3 s: ${rms(fm, 0, 3).toFixed(1)} dB, whole film ${rms(fm, 0, DUR).toFixed(1)} dB; without voices ${(rms(rf, 0, 3) + gain).toFixed(1)} / ${(rms(rf, 0, DUR) + gain).toFixed(1)}`);
// every hit on its own stem: steepest rise within 30 ms of the cue
const HZ = 44100, stems = { re: pcm(`${TMP}/re.wav`, ["-af", "highpass=f=200"], HZ), hit: pcm(`${TMP}/hit.wav`, [], HZ), bell: pcm(`${TMP}/bell.wav`, [], HZ) };
const env = (a, t) => { let s = 0; const i0 = Math.round(t * HZ); for (let i = i0; i < i0 + 132; i++) s += (a[i] ?? 0) ** 2; return Math.sqrt(s / 132); };
const onset = (a, t, w = 0.03) => { let best = 0, at = 0, top = 0; for (let d = -w; d <= w; d += 0.001) top = Math.max(top, env(a, t + d)); for (let d = -w; d <= w; d += 0.001) { const g = env(a, t + d) - env(a, t + d - 0.004); if (g > best) { best = g; at = d; } } return [Math.round(at * 1000) + 1, Math.round(dB(top) + gain)]; };
const ho = HITS.filter((h) => h[2] !== "none").map(([n, t, w]) => [n, t, ...onset(stems[w], t)]); console.log("hits: name@cue steepest rise ms (dB):", ho.map(([n, t, d, l]) => `${n}@${t.toFixed(2)} ${d}(${l})`).join("  ")); console.log("hits over 15 ms:", ho.filter((h) => Math.abs(h[2]) > 15).map((h) => `${h[0]} ${h[2]}`).join(", ") || "none", "| hits under -40 dB:", ho.filter((h) => h[3] < -40).map((h) => h[0]).join(", ") || "none");
const full = Object.fromEntries(["bell", "mus", "re", "box"].map((b) => [b, pcm(`${TMP}/${b}.wav`, [], HZ)]));
const gone = (b, t) => { const a = full[b], ref = Math.max(rms(a, t - 0.15, t, HZ), -70); let d = -0.03; while (d < 0.2 && rms(a, t + d, t + d + 0.01, HZ) > Math.max(ref - 30, -75)) d += 0.002; return `${Math.round(d * 1000)} (before it ${ref.toFixed(0)} dB)`; };
console.log("stops, ms from the cue until the stem is down:", [["bell dies", "bell", Q.stop5], ["strings stop5", "mus", Q.stop5], ["effects stop5", "re", Q.stop5], ["strings at last fold 16", "mus", LAST16], ["simmer at lift17", "re", Q.lift17], ["strings at L38", "mus", V0("L38") - 0.02], ["paper at the ear", "re", Q.slide21[1]], ["black, effects", "re", BLACK], ["black, strings", "mus", BLACK]].map(([n, b, t]) => `${n} ${gone(b, t)}`).join("  "));
console.log("quiet places, dB without the voices:", [["stop5", Q.stop5 + 0.05, Q.stop5 + 0.45], ["clock after it", Q.stop5 + 0.6, Q.face6], ["Who?", V0("L13", -0.4), S(11)], ["22", S(22, 0.1), E(22)], ["26 before the notes", S(26, 0.1), Q.drop26[0] - 0.1], ["black", BLACK + 0.03, DUR - 0.01]].map(([n, a, b]) => `${n} ${(rms(rf, a, b) + gain).toFixed(0)}`).join("  "));
{ const w = execFileSync("ffmpeg", ["-v", "error", "-i", mixPath, "-ac", "1", "-f", "f32le", "-"], { maxBuffer: 1 << 28 }), x = new Float32Array(w.buffer.slice(w.byteOffset, w.byteOffset + w.length)); console.log("loop: last sample", x.at(-1).toFixed(4), "first", x[0].toFixed(4), "| last 100 ms", rms(fm, DUR - 0.1, DUR).toFixed(0), "dB, first 100 ms", rms(fm, 0, 0.1).toFixed(0), "dB"); }
