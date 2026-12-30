// Sound mix for "Nyi Roro Kidul": voices + the score (sound/score.py) + real recordings (sound/cuts.py) -> mix at the board's 1x clock, stereo. Pattern: rozafa/rz-mix.mjs.
// REBUILD after a new timing, from the repo root, nothing typed by hand:
//   nice -n 19 python3 storyboards/series/legend/nyi-roro-kidul/sound/score.py        # timing.json -> sound/{orch,string,pulse,metal}.ogg + score.json
//   nice -n 19 node storyboards/series/legend/nyi-roro-kidul/rk-mix.mjs [out.wav]     # -> /mnt/project-files/videos/folklore-legend/nyi-roro-kidul/sound/mix-1x.wav; prints the checks; TABLE=1 prints every sound
// Every position comes from timing.json (shots, framings, cues, words). A line in "draft" or without a wav in out/legend-rk/vo is left out and named. VO=<dir> (tests only) reads other takes.
// Buses: vo | wet (the Queen's wet-stone reflection) | mus (orch, string, pulse) | metal (gongs, metallophone) | sea (surf; "under water" = low-pass on this bus) | re (effects) | drop (what may sound in her silence: one drop, the chopped crash, the snap)
// HER SOUND: in every cue "still" sea, effects and music stop within 8 ms. Under each line the band 0.9 to 5 kHz of everything else steps back as far as THIS line needs (measured) until it is 6 dB over the rest (1 to 4 kHz).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness (LUFS), all measured.
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), SC = J("sound/score.json"), FI = J("sound/fx.json"), Q = TJ.cues;
if (JSON.stringify(SC.cues) !== JSON.stringify(Q) || Math.abs(SC.end - TJ.end) > 1e-6) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/nyi-roro-kidul/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TEST = process.env.VO, TMP = "out/legend-rk/mix", VO = TEST ?? "out/legend-rk/vo"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k) => { const f = SH[n].framings?.find((f) => f[0] === k); if (!f) throw new Error(`shot ${n}: no framing ${k}`); return f; };
const FX = (n) => `${D}sound/fx/${n}.ogg`;
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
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
const ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at), LINE = {};
for (const id of ORDER) { const l = TJ.lines[id]; LINE[id] = { spk: l.who, at: l.at, end: Math.max(l.voEnd, l.at + 0.1) }; }
const TAKE = (id) => `${VO}/${id}.wav`, HAVE = ORDER.filter((id) => (TEST || !(TJ.draft ?? []).includes(id)) && existsSync(TAKE(id))), MISSING = ORDER.filter((id) => !HAVE.includes(id));
const ins = [], f = [], bus = [], rows = []; let BUS = "vo";
// p = place from -1 (left) to 1 (right); "st" = the file is stereo and stays so
const add = (file, t0, chain, p = 0) => {
  const lead = Math.max(0, -t0); ins.push(file); const k = ins.length - 1; bus.push(BUS);
  const cut = lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : "", late = `adelay=${Math.round(Math.max(0, t0) * 44100)}S:all=1`;
  if (p === "st") f.push(`[${k}:a]aformat=channel_layouts=stereo,aresample=44100,${chain}${cut},${late}[a${k}]`);
  else { const a = (p + 1) * Math.PI / 4; f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${cut},${late},pan=stereo|c0=${(Math.cos(a) * Math.SQRT2).toFixed(3)}*c0|c1=${(Math.sin(a) * Math.SQRT2).toFixed(3)}*c0[a${k}]`); }
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`;

// ---- voices: N, S, M, Q close, full, equally loud. Behind the Queen only a short dark wet-stone reflection, at least 14 dB under her
const FULL = "equalizer=f=300:t=o:w=1.4:g=1.2,equalizer=f=2800:t=o:w=1.4:g=1.5,";
const lufs = (file, pre) => { const k = `I|${stamp(file)}|${pre}`; if (lv.has(k)) return lv.get(k); const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `aformat=channel_layouts=mono,${pre}apad=pad_dur=0.5,ebur128`, "-f", "null", "-"], { encoding: "utf8" }).stderr, v = parseFloat(e.slice(e.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)[1]); lv.set(k, v); return v; };
const DULLV = HAVE.length ? Object.fromEntries(spawnSync("python3", ["qa/voicebright.py", ...HAVE.map(TAKE)], { encoding: "utf8" }).stdout.split("\n").filter((l) => /MUFFLED/.test(l)).map((l) => [l.match(/([^/]+)\.wav/)[1], parseFloat(l.match(/([\d.]+) %/)[1]) < 0.3 ? 4 : 3])) : {};
const CH = Object.fromEntries(HAVE.map((id) => [id, `highpass=f=75,${FULL}${DULLV[id] ? `treble=g=${DULLV[id]}:f=3000:t=s:w=0.7,` : ""}`])), FRONT = Object.fromEntries(HAVE.map((id) => {      // the band of the words, over the spoken stretches only
  const b = execFileSync("ffmpeg", ["-v", "error", "-i", TAKE(id), "-af", CH[id] + "highpass=f=1000,lowpass=f=4000", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], { maxBuffer: 1 << 26 }), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); let e = 0, n = 0;
  for (const [u, v] of TJ.lines[id].voiced) for (let i = Math.max(0, Math.round((u - LINE[id].at) * 16000)); i < Math.min(x.length, (v - LINE[id].at) * 16000); i++) { e += x[i] * x[i]; n++; }
  return [id, 10 * Math.log10(e / Math.max(1, n) + 1e-12) - lufs(TAKE(id), CH[id])]; }));
const MID = HAVE.reduce((a, id) => a + FRONT[id], 0) / Math.max(1, HAVE.length), EVEN = Object.fromEntries(HAVE.map((id) => [id, Math.max(-0.8, Math.min(0.8, 0.35 * (MID - FRONT[id])))]));
const VI = (id) => -19 + EVEN[id] - (LINE[id].end - LINE[id].at < 0.6 ? 1.6 : 0);
for (const id of HAVE) add(TAKE(id), LINE[id].at, `${CH[id]}afade=t=out:st=${(dur(TAKE(id)) - 0.025).toFixed(3)}:d=0.025,volume=${(VI(id) - lufs(TAKE(id), CH[id])).toFixed(2)}dB,alimiter=limit=0.9:level=false`);
const IR = `${TMP}/stone.wav`; ff("-f", "lavfi", "-i", "anoisesrc=c=white:r=44100:seed=11:a=0.5:d=0.45", "-af", "highpass=f=200,lowpass=f=1500,lowpass=f=1500,volume='if(lt(t,0.011),0,exp(-11*t))':eval=frame", "-ac", "1", IR);
BUS = "wet"; for (const id of HAVE.filter((i) => LINE[i].spk === "Q")) { const w = `${TMP}/wet-${id}.wav`; ff("-i", TAKE(id), "-i", IR, "-filter_complex", `[0:a]aformat=channel_layouts=mono,aresample=44100,${CH[id]}apad=pad_dur=0.6[d];[d][1:a]afir=dry=1:wet=1:gtype=gn[o]`, "-map", "[o]", "-ar", "44100", "-c:a", "pcm_f32le", w); add(w, LINE[id].at, `volume=${(VI(id) - 18 - lufs(w, "")).toFixed(2)}dB`); }
const speech = ORDER.flatMap((id) => TJ.lines[id].voiced).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const under = (dip) => `volume='1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => `min(clip((t-${Math.max(0, a - 0.14).toFixed(3)})/0.12,0,1),clip((${(b + 0.22).toFixed(3)}-t)/0.2,0,1))`).join("+")})':eval=frame`;

// ---- the score
BUS = "mus"; for (const [k, dip] of [["orch", 4], ["string", 0], ["pulse", 3]]) add(`${D}sound/${k}.ogg`, 0, `volume=${(1 / SC.scale[k]).toFixed(4)}${dip ? "," + under(dip) : ""}`, "st");
BUS = "metal"; add(`${D}sound/metal.ogg`, 0, `volume=${(1 / SC.scale.metal).toFixed(4)},${under(3)}`, "st");

// ---- effects. one(): the loudest rise of the cut (fx.json) falls on t; on = the cut BEGINS at t. db = peak
const missed = [], HITS = [];
const one = (id, t, db, len = 1.5, { on = false, from = 0, pre = "", fi = 0, fo = 0.2, p = 0, stop = 0, r = 1 } = {}) => {
  const m_ = FI[id]; if (!m_) throw new Error(`fx.json: no ${id}`); const file = FX(id); if (r !== 1) pre = rate(r) + pre;
  if (!on && (m_.hit - from) / r > len - Math.min(0.15, len / 3)) from = Math.max(0, m_.hit - 0.05 * r);      // a loud place that lies far into the cut: begin just before it
  let skip = from, t0 = on ? t : t - (m_.hit - skip) / r; if (t0 < 0) { skip += -t0 * r; t0 = 0; }
  let L = Math.min(len, (m_.sec - skip) / r); if (stop) L = Math.min(L, stop - t0); if (!on && (m_.hit - skip) / r > L) missed.push(`${id}@${t.toFixed(2)}`); if (L <= 0.02) return;
  const m = level(file, pre, skip, L * r), fd = Math.min(fo, L);
  add(file, t0, `atrim=start=${skip.toFixed(4)},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},${fi ? `afade=t=in:d=${Math.min(fi, L / 2).toFixed(3)},` : ""}afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`, p);
  rows.push([t.toFixed(2), BUS, id, db]);
};
const to = (b) => { BUS = b; };
const hit = (name, t, src) => HITS.push([name, t, src]);
const rnd = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
// a bed with no loop: stretches of one long cut from different places, crossfaded; db = MEAN
const bed = (id, a, b, db, { pre = "", fi = 0.3, fo = 0.3, p = 0 } = {}) => {
  const L = FI[id].sec, X = Math.min(0.6, (b - a) / 3); let t = a, i = 0;
  while (t < b - 0.03) {
    const want = Math.min(b - t, L - 0.2), ss = Math.max(0, Math.min(L - want - 0.1, (i * 3.7 + a * 1.3) % Math.max(0.1, L - want))), last = t + want >= b - 0.03, i0 = i ? X : fi, o = last ? fo : X;
    const m = level(FX(id), pre, ss, want);
    add(FX(id), t, `atrim=start=${ss.toFixed(3)},asetpts=PTS-STARTPTS,${pre}atrim=0:${want.toFixed(3)},afade=t=in:d=${i0.toFixed(3)}:curve=qsin,afade=t=out:st=${Math.max(0, want - o).toFixed(3)}:d=${o.toFixed(3)}:curve=qsin,volume=${(db - m.mean).toFixed(2)}dB`, p);
    if (last) break; t += want - X; i++;
  }
  rows.push([a.toFixed(2), BUS, "bed " + id, db]);
};
// THE SEA from a to b: a quiet wash under it, and wave after wave: washes in, foam, pulls back over pebbles. The first one stands there at a, all at once
let wv = 0;
const surf = (a, b, db, { every = 3.3, first = true } = {}) => {
  const k = BUS; to("sea"); bed("calm", a, b, db - 19, { fi: 0.006, fo: 0.05 });
  for (let t = first ? a : a + 1.2; t < b - 0.25; t += every + 0.5 * (rnd() - 0.5)) {
    const n = 1 + (wv % 5), pan = [-0.35, 0.3, 0, 0.4, -0.2][wv % 5], id = `surf-${n}`, m = FI[id];
    one(id, t, db, Math.min(m.sec, b - t, every + 1.2), { on: true, from: Math.max(0, m.hit - (t === a ? 0.05 : 0.7)), fi: t === a ? 0.006 : 0.35, fo: 0.8, p: pan, stop: b });
    if (t + 1.9 < b - 0.4) one(`pull-${1 + (wv % 3)}`, t + 1.9, db - 8, 2.4, { on: true, fi: 0.4, fo: 0.7, p: -pan, stop: b });
    wv++;
  }
  to(k);
};

const ST = Q.still, END_SEA = DUR - 0.15, B11 = F(11, "B"), C11 = F(11, "C"), D11 = F(11, "D");
const SNAPQ = [Q.snap17 + 0.12, Q.snap17 + 0.37], STOP18 = [Q.stop18, Math.min(Q.stop18 + 1.2, S(19))];
// the surf, stretch by stretch (levels: peak of a wave)
surf(ST[0][1], ST[1][0], -9, { every: 2.9 });
surf(ST[1][1], S(6), -12);
surf(S(6), S(7), -23, { first: false });
surf(S(7), B11[1], -18, { every: 3.6, first: false });
surf(C11[1], D11[1], -20);
surf(E(11), Q.rise13, -18);
surf(Q.rise13, ST[2][0], -23, { every: 3.8, first: false });
surf(ST[2][1], S(15), -11);
surf(S(15), Q.sea16 + 0.6, -12, { every: 2.3 });
surf(Q.sink17 + 0.4, S(19), -25, { every: 3.8, first: false });
surf(S(19), ST[3][0], -21, { every: 3.7 });
surf(ST[3][1], Q.lift24, -17);
surf(Q.lift24, Q.wave26, -28, { every: 3.9, first: false });
surf(Q.wave26, DUR, -12, { every: 2.4 });

// ==== 1: 0.00 LOUD: a big wave breaks and is chopped off at 0.10. Silence. The voice. Then the sea; water running close to the ear
to("drop"); one("open-crash", 0, -1.5, 0.1, { on: true, fo: 0.006 }); hit("crash 0.00", 0.004, "drop");
for (const [a] of ST.slice(1)) one("drip-3", a + 0.2, -20, 0.4, { p: 0.15 });                 // the one drop in her silence
to("re"); one("wring", ST[0][1] + 0.48, -20, S(2) - ST[0][1] - 0.48, { on: true, fi: 0.5, fo: 0.4, p: 0.55 });
// ==== 2: her sleeve torn forward; a girl's fast breath
one("tear-1", Q.tear2, -11, 0.8, { p: 0.1 }); hit("tear2", Q.tear2, "re"); one("flap", Q.tear2 + 0.05, -20, 0.7, { on: true, fi: 0.02 });
one("pant", S(2, 0.05), -17, Q.hair3 - S(2) - 0.1, { on: true, fi: 0.06, r: 1.14, p: -0.2 });
// ==== 3: wet ropes of hair slide and creak; pull3 = HIT ONE: she is dragged, the water surges
one("rope-1", Q.hair3, -15, 2.0, { on: true, fi: 0.15, fo: 0.4, p: -0.3 }); one("wring", Q.hair3 + 0.2, -22, Q.pull3 - Q.hair3 - 0.3, { on: true, fi: 0.4, from: 2, p: 0.3 }); one("rope-2", Q.pull3 - 1.0, -16, 1.0, { on: true, fi: 0.1, r: 0.85, p: 0.3 });
one("splash-big", Q.pull3, -4, 1.6, { fo: 0.5 }); hit("pull3", Q.pull3, "re"); one("surf-2", Q.pull3 + 0.05, -9, 1.9, { on: true, fi: 0.1, fo: 0.8 }); one("flap", Q.pull3 + 0.02, -14, 0.6, { on: true });
// ==== 4: splashing steps come near; two wet hands clap together
{ const [a, z] = Q.run4, n = Math.max(3, Math.round((z - a) / 0.34) + 1); for (let i = 0; i < n; i++) { const t = a + (z - a) * i / (n - 1), u = i / (n - 1), p = 0.7 - 0.55 * u; one(`splash-${1 + (i % 2)}`, t, -19 + 11 * u, 0.45, { p, r: 1 + 0.06 * (i % 3) }); one(`step-${1 + (i % 6)}`, t, -20 + 10 * u, 0.3, { p }); } hit("run4 first step", a, "re"); }
one("pat-1", Q.catch4, -3, 0.45, { p: 0.05 }); one("splash-2", Q.catch4, -13, 0.3, { r: 1.2, fo: 0.15 }); one("pat-2", Q.catch4 + 0.012, -9, 0.4, { r: 0.85 }); hit("catch4", Q.catch4, "re");
// ==== 5: HIT TWO: the wave breaks over them
one("break5", Q.break5, -2, Q.up6 - Q.break5 + 0.4, { fo: 0.45, stop: Q.up6 - 0.03 }); hit("break5", Q.break5, "re"); one("bubbles-1", Q.break5 + 0.2, -17, 0.9, { on: true, fi: 0.05, fo: 0.3, stop: Q.up6 - 0.05 }); one("under", Q.break5 + 0.2, -14, 0.5, { on: true, fi: 0.02, fo: 0.15 });
// ==== 6: NO MUSIC. up, gasp; wet cloth creaks; a second of nothing but water from a slack arm
one("splash-1", Q.up6, -11, 0.8, { p: -0.1 }); hit("up6", Q.up6, "re"); one("gasp", Q.up6 + 0.05, -13, 0.57, { on: true, fi: 0.01, r: 1.08, p: -0.1 });
one("leather", Q.strain6, -19, Q.loose6 - Q.strain6 - 0.02, { on: true, fi: 0.05, fo: 0.1, p: 0.2 }); one("wring", Q.strain6 + 0.05, -26, 0.6, { on: true, from: 3 });
to("drop"); [[0.02, 1, -13], [0.24, 4, -17], [0.41, 2, -15], [0.66, 5, -19], [0.82, 1, -16]].forEach(([d, k, db]) => one(`drip-${k}`, Q.loose6 + d, db - 5, 0.4, { p: 0.25 })); to("re");
// ==== 7, 8: fingers on wet hair; cloth; fingers closing
{ const [a, z] = Q.stroke7; for (let t = a, i = 0; t < z - 0.4; t += 1.15, i++) { one("rubs", t, -28, 0.75, { on: true, fi: 0.25, fo: 0.3, from: 0.3 + 0.6 * (i % 3), p: -0.15, r: 0.85 }); one("wring", t + 0.1, -33, 0.5, { on: true, fi: 0.15, from: 1 + i, p: -0.15 }); } }
one("flap", Q.tug8, -19, 0.4, { r: 1.1 }); hit("tug8", Q.tug8, "re"); one("pat-3", Q.close8, -17, 0.4, { r: 0.85 }); one("leather", Q.close8 + 0.02, -24, 0.7, { on: true, from: 1.2, fi: 0.05 });
// ==== 9: under water
one("bubbles-2", S(9), -22, E(9) - S(9), { on: true, fi: 0.3, fo: 0.3, pre: "lowpass=f=1800," }); one("under", S(9), -22, E(9) - S(9), { on: true, fi: 0.02, fo: 0.2 });
// ==== 10: water pours off the cloth; a hand damps the string
one("pour", Q.lift10, -17, 1.6, { on: true, fi: 0.02, fo: 0.9, pre: "highpass=f=300,", p: -0.1 }); one("wring", Q.lift10 + 0.3, -23, 1.3, { on: true, fi: 0.2, from: 1.5 });
one("pat-2", Q.hide10, -20, 0.3, { r: 0.8, pre: "lowpass=f=2500," });
// ==== 11: a far fire; dead dry silence; single drops on dry sand; under the green shirt
one("fire", Q.look11, -31, B11[1] - Q.look11, { on: true, fi: 0.2, fo: 0.02, pre: "lowpass=f=3500,", p: 0.6 });
one("under", C11[1], -23, D11[1] - C11[1], { on: true, fi: 0.01, fo: 0.01 }); one("bubbles-2", C11[1], -30, D11[1] - C11[1], { on: true, fi: 0.05, fo: 0.02, pre: "lowpass=f=900,", from: 1 });
to("drop"); Q.drip11.forEach((t, i) => { one(`drip-${[1, 2, 4, 5, 6][i % 5]}`, t, -14 - (i % 2) * 2, 0.4, { p: 0.2, pre: "lowpass=f=4500," }); hit(`drip11.${i + 1}`, t, "drop"); }); to("re");
// ==== 12: wet hands slap on sleeves
one("pat-1", Q.wrists12, -7, 0.45, { p: -0.3, r: 0.95 }); one("pat-2", Q.wrists12 + 0.16, -9, 0.45, { p: 0.3 }); one("flap", Q.wrists12, -20, 0.8, { on: true }); hit("wrists12", Q.wrists12, "re"); one("flap", Q.point12, -20, 0.45, { r: 1.2, p: 0.35 });
// ==== 13: low sea; many very soft bare breaths out
for (let i = 0; i < 16; i++) { const t = Q.rise13 + 0.7 + i * Math.max(0.1, (Q.step13 - Q.rise13 - 1.2) / 16); one(`breath-${[2, 4, 1, 5][i % 4]}`, t, -31 + 3 * rnd(), 1.6, { on: true, fi: 0.25, fo: 0.6, from: 0.1, r: 0.78 + 0.4 * rnd(), p: -0.8 + 1.6 * rnd(), pre: "highpass=f=300,lowpass=f=4500,", stop: ST[2][0] }); }
// ==== 14: the second wave, deeper; under water; many bodies move at once, bubbles
one("break14", Q.under14, -1.5, 2.9, { fo: 1.4 }); hit("under14", Q.under14, "re"); one("under", Q.under14 + 0.25, -13, S(15) - Q.under14 - 0.25, { on: true, fi: 0.15, fo: 0.05 });
one("bodies", Q.aside14, -9, S(15) - Q.aside14, { on: true, fi: 0.03, fo: 0.1 }); one("bubbles-1", Q.aside14 + 0.1, -18, S(15) - Q.aside14 - 0.1, { on: true, fi: 0.05, pre: "lowpass=f=2500,", p: 0.3 });
// ==== 15: storm wind; cloth in her teeth; every stitch pops; wet sleeves
{ const k = BUS; to("sea"); bed("wind", S(15), Q.snap17 + 0.11, -24, { fi: 0.03, fo: 0.008, pre: "highpass=f=150," }); to(k); }
one("tear-3", Q.bite15, -17, 0.5, { r: 0.85 }); hit("bite15", Q.bite15, "re");
const T18 = JSON.parse(readFileSync(new URL("./timing.json", import.meta.url), "utf8")).lines.L18.voiced;   // under Mama's "Please!" the pops step back
SC.pops.forEach((t, i) => { one(`pop-${[1, 2, 6, 3, 1, 2, 6, 3][i % 8]}`, t, -9 + 0.5 * i - (T18.some(([q, w]) => t > q - .12 && t < w + .05) ? 9 : 0), 0.07, { p: -0.1 + 0.05 * (i % 4), fo: 0.02 }); hit(`stitch.${i + 1}`, t, "re"); });
one("pat-1", Q.grab15, -10, 0.4, { p: -0.3, r: 0.9 }); one("pat-3", Q.grab15 + 0.11, -12, 0.4, { p: 0.3 }); one("wring", Q.grab15, -20, 0.7, { on: true, from: 2.5 });
// ==== 16: the sea rises like a wall: a growing low roar (no whoosh); shove; tear
{ const L = Math.min(FI.roar.sec, Q.snap17 - Q.sea16); to("sea"); one("roar", Q.sea16, -8, L, { on: true, from: FI.roar.sec - L, fi: 0.3, fo: 0.008 }); to("re"); }
one("flap", Q.shove16, -13, 0.5); one("pat-2", Q.shove16, -11, 0.4, { r: 0.75 }); hit("shove16", Q.shove16, "re");
{ const [a, z] = Q.tear16; one("tear-2", a, -11, z - a + 0.1, { on: true, fi: 0.03, r: 0.75, stop: Q.snap17 }); one("rope-1", a, -12, z - a, { on: true, fi: 0.1, r: 1.15, p: 0.2, stop: Q.snap17 }); one("rope-2", a + 0.35, -11, Q.snap17 - a - 0.36, { on: true, fi: 0.1, r: 1.35, p: -0.2 }); one("leather", a + 0.2, -16, Q.snap17 - a - 0.21, { on: true, fi: 0.05, r: 1.2 }); }
// ==== 17: SNAP. Silence. The wave sinks with a sigh; a child's wet cough far away
to("drop"); one("snap", Q.snap17, -2, 0.11, { fo: 0.015 }); hit("snap17", Q.snap17, "drop"); to("re");
one("pull-1", Q.sink17 + 0.1, -16, 2.6, { on: true, fi: 0.5, fo: 1.2, r: 0.8 }); one("breath-2", Q.sink17 + 0.15, -24, 1.8, { on: true, fi: 0.3, r: 0.6, pre: "lowpass=f=1200," });
{ const far = "lowpass=f=3800,aecho=0.8:0.7:90|170:0.25|0.15,"; one("cough-4", Q.cough17, -12, 0.9, { pre: far, p: 0.55 }); one("choke-1", Q.cough17 + 0.42, -14, 0.9, { on: true, pre: far, p: 0.55 }); one("cough-2", Q.cough17 + 1.15, -16, 0.6, { on: true, pre: far, p: 0.55 }); one("bubbles-1", Q.cough17 + 0.05, -27, 1.4, { on: true, fi: 0.1, pre: far, p: 0.55, from: 1.5 }); hit("cough17", Q.cough17, "re"); }
// ==== 18: water runs from his mouth onto sand; two splashing steps; nothing
one("pour", Q.grey18, -23, Q.cough18 - Q.grey18 + 0.1, { on: true, fi: 0.1, from: 1.0, p: 0.3, pre: "highpass=f=500," });
one("cough-1", Q.cough18, -11, 0.45, { p: 0.3 }); one("pour", Q.cough18 + 0.1, -16, Math.min(1.0, Q.run18 - Q.cough18 - 0.1), { on: true, fi: 0.03, from: 0.1, p: 0.3, pre: "highpass=f=500," }); one("choke-2", Q.cough18 + 0.3, -15, 0.75, { on: true, p: 0.3 }); hit("cough18", Q.cough18, "re");
[0, 0.34].forEach((d, i) => { one(`splash-${1 + i}`, Q.run18 + d, -12 - i, 0.4, { p: -0.2 + 0.25 * i, stop: Q.stop18 }); one(`step-${4 + i}`, Q.run18 + d, -15, 0.3, { p: -0.2 + 0.25 * i, stop: Q.stop18 }); }); hit("run18", Q.run18, "re");
// ==== 19: a wet thread pressed on skin.  20: one breath in.  21: knees in wet sand, a long breath out, cloth tightening
one("pat-3", Q.press19, -16, 0.4, { r: 0.8, p: -0.1 }); one("rubs", Q.press19 + 0.05, -29, 0.6, { on: true, from: 1.0, fi: 0.05 }); one("wring", Q.press19 + 0.02, -28, 0.5, { on: true, from: 4 }); hit("press19", Q.press19, "re");
one("gasp", Q.nowords20, -19, 0.57, { on: true, fi: 0.03, fo: 0.15, r: 0.92 });
one("step-2", Q.kneel21, -11, 0.42, { r: 0.75, p: -0.15 }); one("step-5", Q.kneel21 + 0.19, -13, 0.42, { r: 0.7, p: 0.15 }); hit("kneel21", Q.kneel21, "re");
one("breath-2", Q.breath21, -19, 1.5, { on: true, fi: 0.05, fo: 0.4, r: 1.1 }); one("leather", Q.fist21, -22, 0.6, { on: true, from: 0.4, fi: 0.03 });
// ==== 22: the two breathe in one rhythm; a heart
{ const z = S(23); for (let t = Q.hug22 + 0.35, i = 0; t < z - 0.4; t += 0.95, i++) { one(`lub-${1 + (i % 3)}`, t, -18, 0.3, { pre: "lowpass=f=600," }); one(`dub-${1 + (i % 3)}`, t + 0.27, -21, 0.3, { pre: "lowpass=f=600," }); }
  for (let t = Q.hug22 + 0.2, i = 0; t < z - 0.9; t += 1.9, i++) { one("breath-1", t, -26, 1.7, { on: true, fi: 0.4, fo: 0.5, p: -0.25, r: 1.08 }); one("breath-2", t + 0.05, -28, 1.7, { on: true, fi: 0.4, fo: 0.5, p: 0.25, r: 0.9 }); } }
// ==== 23: the boy's first deep clean breath; fire; a silent sob-laugh
one("fire", S(23), -24, E(23) - S(23), { on: true, fi: 0.15, fo: 0.3, from: 3, p: 0.5 });
one("breath-1", Q.breath23, -13, 1.8, { on: true, fi: 0.05, fo: 0.3, r: 1.05, p: 0.3 }); one("breath-5", Q.joy23, -19, 1.1, { on: true, fi: 0.03, r: 1.18, p: -0.15 });
// ==== 24: the sea breathes in, huge and low, and does not break; bare feet on wet sand; near silence, drops
{ to("sea"); const L = Math.min(FI.swell.sec, Q.lift24 + 0.4 - Q.open24); one("swell", Q.open24, -10, L, { on: true, from: FI.swell.sec - L - 0.4, fi: 0.2, fo: 0.5 }); to("re"); }
one("breath-4", Q.open24, -22, Math.min(2.0, Q.back24 - Q.open24 - 0.05), { on: true, fi: 0.4, r: 0.45, pre: "lowpass=f=900," }); hit("open24", Q.open24, "metal");
[0, 0.42, 0.84].forEach((d, i) => one(`step-${1 + 2 * i}`, Q.back24 + d, -19 - i, 0.4, { r: 0.9, p: -0.1 - 0.15 * i })); hit("back24", Q.back24, "re");
to("drop"); [[0.05, 1, -15], [0.55, 4, -18], [1.25, 2, -17], [3.3, 5, -19]].forEach(([d, k, db]) => one(`drip-${k}`, Q.lift24 + d, db - 5, 0.4, { p: -0.25 })); to("re");
// ==== 25: NO MUSIC: the thread's one note (score); the wet knot gets tighter
{ const [a, z] = Q.pull25; one("rope-2", a, -19, z - a, { on: true, fi: 0.15, r: 1.2 }); one("leather", a + 0.05, -22, z - a, { on: true, fi: 0.1, r: 1.1 }); [0.25, 0.8, 1.25].forEach((d, i) => { if (a + d < z) one(`pop-${[2, 3, 6][i]}`, a + d, -23, 0.07); }); }
// ==== 26: the deep sea stands up behind her; arms close; the boy's muffled sob
{ to("sea"); const L = Math.min(FI.roar.sec, DUR - Q.wave26); one("roar", Q.wave26, -13, L, { on: true, from: FI.roar.sec - L, fi: 0.4, fo: 0.008, r: 0.9 }); to("re"); }
one("wring", Q.arms26, -19, 1.4, { on: true, fi: 0.1, from: 0.5 }); one("flap", Q.arms26, -20, 0.7, { r: 0.8 }); hit("arms26", Q.arms26, "re");
one("sob", Q.arms26 + 0.15, -21, 2.6, { on: true, fi: 0.05, fo: 0.5, pre: "lowpass=f=1500,", p: -0.25 });

// ---- mix, master
const O = ["-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le"], END = `atrim=0:${DUR.toFixed(4)},asetpts=PTS-STARTPTS`;
const win = ([a, b], ms = 0.008) => `min(clip((t-${a.toFixed(3)})/${ms},0,1),clip((${b.toFixed(3)}-t)/${ms},0,1))`;
const gate = (H) => `asetnsamples=64,volume='${H.filter(([a, b]) => b - a > 0.02).map((h) => `(1-${win(h)})`).join("*")}':eval=frame`;
const STILL = ST.map(([a, b], i) => [i ? a : 0.1, b]);
const QUIET = [...STILL, SNAPQ], SEAOFF = [...QUIET, [Q.loose6, Q.loose6 + 1], [B11[1], C11[1]], [D11[1], D11[2]], STOP18, [END_SEA, DUR + 1]];
// under water: low-pass on the sea only
const DULL = [[Q.break5 + 0.2, Q.break5 + 0.65], [S(9), E(9)], [C11[1], C11[2]], [Q.under14 + 0.3, S(15)]];
const U = `min(1,${DULL.map((h) => win(h, 0.03)).join("+")})`;
const POST = { vo: ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2", wet: "", drop: "", mus: `,${gate(QUIET)}`, metal: `,${gate(QUIET)}`, re: `,highpass=f=32,asoftclip=type=tanh:threshold=0.9,${gate(QUIET)}` };
const STEMS = ["vo", "wet", "mus", "metal", "sea", "re", "drop"];
const stem = (b) => { const a = bus.map((v, i) => (v === b ? i : -1)).filter((i) => i >= 0), out = `${TMP}/${b}.wav`; if (!a.length) { ff("-f", "lavfi", "-t", String(DUR), "-i", "anullsrc=r=44100:cl=stereo", ...O, out); return out; }
  const mix = `anullsrc=r=44100:cl=stereo:d=${(DUR + 0.01).toFixed(4)}[z];` + a.map((i) => f[i]).join(";") + ";[z]" + a.map((i) => `[a${i}]`).join("") + `amix=inputs=${a.length + 1}:duration=first:normalize=0:dropout_transition=0`;
  const g = b === "sea" ? `${mix},asplit=2[c][d];[c]asetnsamples=64,volume='1-${U}':eval=frame[c1];[d]lowpass=f=420,lowpass=f=700,asetnsamples=64,volume='1.2*${U}':eval=frame[d1];[c1][d1]amix=inputs=2:normalize=0,highpass=f=32,${gate(SEAOFF)},${END}[o]` : `${mix}${POST[b]},${END}[o]`;
  let n = 0; const map = new Map(a.map((i) => [i, n++])), P = `${TMP}/${b}.txt`; writeFileSync(P, g.replace(/\[(\d+):a\]/g, (_, i) => `[${map.get(+i)}:a]`)); ff(...a.flatMap((i) => ["-i", ins[i]]), "-filter_complex_threads", "2", "-filter_complex_script", P, "-map", "[o]", ...O, out); return out; };
writeFileSync(CACHE, JSON.stringify([...lv]));
STEMS.forEach(stem);
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, "-af", ["pan=mono|c0=0.5*c0+0.5*c1", ...extra].join(","), "-ac", "1", "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["highpass=f=1000,lowpass=f=4000"], over = (x, id) => { let s = 0, n = 0; for (const [a, b] of TJ.lines[id].voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
// the carve: under each recorded line the band 0.9 to 5 kHz of everything else steps back, as far as THIS line needs (measured, up to five rounds); below and above only a third of it
const EXTRA = Object.fromEntries(HAVE.map((id) => [id, 3])), WX = {}, pre = `${TMP}/pre.wav`, rest = `${TMP}/rest.wav`;
const dipAt = (a, b, d, x, y) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - x).toFixed(3)})/${(x * 0.8).toFixed(3)},0,1),clip((${(b + y).toFixed(3)}-t)/${(y * 0.8).toFixed(3)},0,1)))`;
const duck = (part) => { const d = [...HAVE.flatMap((id) => TJ.lines[id].voiced.reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.3) l[1] = b; else o.push([a, b]); return o; }, []).map(([a, b]) => dipAt(a, b, EXTRA[id] * part, 0.06, 0.08))), ...Object.values(WX).map(([a, b, v]) => dipAt(a, b, v * part, 0.025, 0.025))]; return d.length ? `volume='${d.join("*")}':eval=frame` : "anull"; };
const carve = `asetnsamples=128,acrossover=split=900 5000:order=4th[m1][m2][m3];[m2]${"DUCK1"}[m4];[m1]${"DUCK3"}[m5];[m3]${"DUCK4"}[m6];[m5][m4][m6]amix=inputs=3:normalize=0`;
let M = {}; for (let r = 0; r < 5; r++) {
  const c = carve.replace("DUCK1", duck(1)).replace("DUCK3", duck(0.33)).replace("DUCK4", duck(0.33));
  const P = `${TMP}/graph.txt`; writeFileSync(P, `[2:a][3:a][4:a][5:a][6:a]amix=inputs=5:normalize=0,acompressor=threshold=-10dB:ratio=2:attack=6:release=140:makeup=1,${c},asplit=2[r][ro];[0:a][r][1:a]amix=inputs=3:normalize=0,${END}[out];[ro]${END}[rest]`);
  ff(...STEMS.flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex_script", P, "-map", "[out]", ...O, pre, "-map", "[rest]", ...O, rest);
  const xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp); for (const id of HAVE) M[id] = over(xv, id) - over(xr, id);
  const bad = HAVE.filter((id) => M[id] < 6.2 && EXTRA[id] < 18), low = HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b], i) => [`${id}:${i}`, a, b, rms(xv, a, b) - rms(xr, a, b)])).filter(([k, , , v]) => v < 2.6 && (WX[k]?.[2] ?? 0) < 14);
  if ((!bad.length && !low.length) || r === 4) break; bad.forEach((id) => { EXTRA[id] = Math.min(18, EXTRA[id] + (6.8 - M[id]) * 1.25); }); low.forEach(([k, a, b, v]) => { WX[k] = [a, b, Math.min(14, (WX[k]?.[2] ?? 0) + 4.2 - v)]; });
}
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null;
for (let p = 0; p < 7; p++) {
  // a faint night under everything (about -62 dB): a pause that is digitally empty sounds like a dropout
  ff("-i", pre, "-filter_complex", `anoisesrc=c=pink:r=44100:seed=7:a=0.005:d=${DUR.toFixed(4)},lowpass=f=1100,pan=stereo|c0=c0|c1=c0[nt];[0:a]highpass=f=36,volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.80:attack=1.5:release=70:level=false,aresample=44100[mm];[mm][nt]amix=inputs=2:duration=first:normalize=0,${END}[o]`, "-map", "[o]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", mixPath);
  m = loud(mixPath); if (Math.abs(m.I + 14) < 0.12) break; gain += -14 - m.I;
}
writeFileSync(CACHE, JSON.stringify([...lv]));
// ---- checks
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${ins.length} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB${TEST ? " | TEST VOICES from " + TEST : ""}`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| cut before their hit:", missed.join(" ") || "none", "|", MISSING.length ? `NO RECORDING (left out): ${MISSING.join(" ")}` : "every line has its take");
const fm = pcm(mixPath), xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp), rf = pcm(rest), allv = pcm(`${TMP}/vo.wav`), xw = pcm(`${TMP}/wet.wav`);
console.log("line: dB over all the rest (1-4 kHz) / level in the mix / carve:", HAVE.map((id) => `${id} ${M[id].toFixed(1)}/${over(fm, id).toFixed(1)}/${EXTRA[id].toFixed(0)}`).join("  ") || "no voices");
console.log("under 6 dB:", HAVE.filter((id) => M[id] < 6).join(" ") || "none", "| Q, stone under the dry voice (dB):", HAVE.filter((id) => LINE[id].spk === "Q").map((id) => `${id} ${(over(allv, id) - over(xw, id)).toFixed(0)}`).join(" ") || "-", "| voices alone:", HAVE.map((id) => `${id} ${(over(allv, id) + gain).toFixed(1)}`).join(" ") || "-");
console.log("words less than 2 dB over the rest:", HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b]) => [`${id} ${w}`, rms(xv, a, b) - rms(xr, a, b)])).filter((r) => r[1] < 2).map(([w, d]) => `${w} ${d.toFixed(1)}`).join("  ") || "none");
console.log("per shot, mix rms/peak | without voices:", TJ.shots.map((s) => `${s.shot}: ${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)} | ${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}`).join("   "));
console.log(`first 3 s: ${rms(fm, 0, 3).toFixed(1)} dB, whole film ${rms(fm, 0, DUR).toFixed(1)} dB`);
// hits: the steepest rise on the sound's own stem, ms from the cue
const HZ = 44100, SX = {}, sx = (p) => (SX[p] ??= pcm(p, ["highpass=f=200"], HZ)), env = (a, t) => { let s = 0; const i0 = Math.round(t * HZ); for (let i = i0; i < i0 + 132; i++) s += (a[i] ?? 0) ** 2; return Math.sqrt(s / 132); };
const onset = (a, t, w = 0.03) => { const G = []; for (let d = -w; d <= w; d += 0.001) G.push([d, env(a, t + d) - env(a, t + d - 0.004)]); const best = Math.max(...G.map((g) => g[1])); if (best <= 1e-5) return null; const k = G.findIndex((g) => g[1] > 0.5 * best); return Math.round(G.slice(k, k + 5).reduce((x, y) => (y[1] > x[1] ? y : x))[0] * 1000) + 1; };
const sc = (k) => `${D}sound/${k}.ogg`, lineNyi = TJ.lines.L03.words[0][1];
const hits = [...HITS.filter((h) => h[2] !== "metal").map(([n, t, b]) => [n, t, `${TMP}/${b}.wav`]),
  ...[["HIT ONE drum", Q.pull3], ["HIT TWO drum", Q.break5], ["second wave drum", Q.under14], ["HIT THREE drum", Q.snap17]].map(([n, t]) => [n, t, sc("pulse")]),
  ...[["hem9", Q.hem9], ["lift10 pluck", Q.lift10], ["snap pluck", Q.snap17], ...Q.close20.map((t, i) => [`close20.${i + 1}`, t]), ["see25", Q.see25], ...SC.pops.map((t, i) => [`pluck stitch.${i + 1}`, t])].map(([n, t]) => [n, t, sc("string")]),
  ...[["gong name", lineNyi], ["gong shirt11", Q.shirt11], ["gong aside14", Q.aside14], ["gong open24", Q.open24], ["gong wave26", Q.wave26]].map(([n, t]) => [n, t, sc("metal")])].map(([n, t, p]) => [n, t, onset(sx(p), t)]);
console.log("hits: name@cue ms:", hits.map(([n, t, d]) => `${n}@${t.toFixed(2)} ${d ?? "?"}`).join("  "));
console.log("hits over 15 ms or not found:", hits.filter((h) => h[2] === null || Math.abs(h[2]) > 15).map((h) => `${h[0]} ${h[2]}`).join(", ") || "none");
const r44 = pcm(rest, [], HZ), rm = (a, b) => rms(r44, a, b, HZ) + gain;
console.log("stops, level without voices in the 100 ms before -> from 12 ms after (dB):", [...ST.slice(1).map(([a], i) => [`still${i + 2}`, a, ST[i + 1][1]]), ["still1", 0.1, ST[0][1]], ["snap silence", ...SNAPQ], ["sea stops at the end", END_SEA, DUR]].map(([n, a, b]) => `${n}@${a.toFixed(2)} ${rm(a - 0.1, a - 0.008).toFixed(0)} -> ${rm(a + 0.012, b - 0.01).toFixed(0)}`).join("  "));
const sea = pcm(`${TMP}/sea.wav`, [], HZ); console.log("sea alone after the last stop (dB):", rms(sea, END_SEA + 0.01, DUR, HZ).toFixed(0), "| metal in the last 100 ms:", (rms(pcm(`${TMP}/metal.wav`, [], HZ), DUR - 0.1, DUR, HZ) + gain).toFixed(0));
console.log("quiet places, without voices (dB):", [["loose6", Q.loose6 + 0.02, Q.loose6 + 0.98], ["11B", B11[1] + 0.05, C11[1] - 0.05], ["11D", D11[1] + 0.05, E(11) - 0.05], ["stop18", STOP18[0] + 0.05, STOP18[1] - 0.05], ["lift24-25", Q.lift24 + 0.1, Q.see25 - 0.05]].map(([n, a, b]) => `${n} ${rm(a, b).toFixed(0)}`).join("  "));
{ const L = []; for (let t = 0; t < DUR - 0.08; t += 0.02) L.push([t, rms(fm, t, t + 0.08)]); L.sort((a, b) => b[1] - a[1]); const top = []; for (const [t, v] of L) if (top.every(([u]) => Math.abs(u - t) > 0.6)) { top.push([t, v]); if (top.length === 10) break; } console.log("the ten loudest places (80 ms):", top.map(([t, v]) => `${t.toFixed(2)} ${v.toFixed(1)}`).join("  ")); }
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[0]) - parseFloat(b[0])).map((r) => r.join(" ")).join("\n"));
