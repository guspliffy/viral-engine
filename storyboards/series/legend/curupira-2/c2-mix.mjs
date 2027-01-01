// Sound mix for "The Curupira", film 2 (two Papas): voices + the score (sound/score.py) + real effects -> mix at the board's 1x clock, stereo. (Pattern: ../satori/sa-mix.mjs)
// REBUILD after a new timing, from the repo root: python3 storyboards/series/legend/curupira-2/make-timing.py; /tmp/vv/bin/python3 .../sound/score.py; node .../c2-mix.mjs [out.wav]
// Every position comes from timing.json. TWO SOUNDS tell the story: THE KNOTS (a dry tick: the clock of 19 to 27) and the night frogs, which stop at "Don't answer" and come back, one by one, under the last picture.
// The one INSIDE is dry and close; the one OUTSIDE stands in the night: a little air round his voice, less each time; at the grip (28) none.
// Buses: vo | wet (air round the voices) | mus | solo (flute, cello) | her (= the two: breath, bark, embers, teeth) | re (effects) | bed (night, wind, water).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness (LUFS), all measured. REUSE=1 keeps the stems, TABLE=1 prints every sound.
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), ROUGH = process.env.ROUGH === "1", SC = ROUGH ? null : J("sound/score.json"), Q = TJ.cues;
if (SC && (JSON.stringify(SC.cues) !== JSON.stringify(Q) || Math.abs(SC.end - TJ.end) > 1e-6)) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/curupira-redo/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TEST = process.env.VO, TMP = "out/legend-c2/mix", VO = TEST ?? "out/legend-c2/vo"; mkdirSync(TMP, { recursive: true });
const END_ = () => TJ.end, DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => { const f = SH[n].framings?.find((f) => f[0] === k); if (!f) throw new Error(`shot ${n}: no framing ${k}`); return f[1] + s; };
const V0 = (id, s = 0) => TJ.lines[id].voiced[0][0] + s, VE = (id, s = 0) => TJ.lines[id].voEnd + s;
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
const lin = (d) => Math.pow(10, d / 20), silent = new Set();
// measurements are kept from run to run (keyed by the file and its time of change)
const CACHE = `${TMP}/levels.json`, lv = new Map(existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, "utf8")) : []), stamp = (file) => `${file}|${statSync(file).mtimeMs}`;
const level = (file, pre, a = 0, len = 0) => {
  const key = [stamp(file), pre, a, len].join("|"); if (lv.has(key)) return lv.get(key);
  const t = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...(a > 0.0005 ? ["-ss", a.toFixed(4)] : []), "-i", file, ...(len ? ["-t", String(len)] : []), "-af", `aformat=channel_layouts=mono,${pre}volumedetect`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  if (!/max_volume/.test(t)) throw new Error(`level: ${file} ${pre}\n${t.slice(-600)}`);
  const g = (k) => parseFloat((t.match(new RegExp(`${k}_volume: (-?[\\d.]+) dB`)) || [])[1] ?? "-91"), o = { peak: g("max"), mean: g("mean") }; lv.set(key, o);
  if (o.peak < -60) silent.add(`${file}@${a}`); return o;
};
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) { const at = TJ.lines[id].at; LINE[id] = { id, spk: TJ.lines[id].who, at, end: Math.max(TJ.lines[id].voEnd, at + 0.1) }; }
const REAL = ORDER.filter((id) => (TEST || !(TJ.draft ?? []).includes(id)) && existsSync(`${VO}/${id}.wav`)), MISSING = ORDER.filter((id) => !REAL.includes(id)), HAVE = ORDER, STAND = `${TMP}/stand`; mkdirSync(STAND, { recursive: true });
const TAKE = (id) => (REAL.includes(id) ? `${VO}/${id}.wav` : `${STAND}/${id}.wav`);
for (const id of MISSING) {                                                // the stand-in: noise with the spectrum of a voice, only while the words last. Never heard: only measured
  const l = TJ.lines[id], w = l.words.map(([, a, b]) => `between(t,${(a - l.at).toFixed(3)},${(b - l.at).toFixed(3)})`).join("+");
  ff("-f", "lavfi", "-i", `anoisesrc=c=pink:r=44100:seed=${3 + ORDER.indexOf(id)}:a=0.5:d=${l.dur}`, "-af", `highpass=f=130,lowpass=f=4500,equalizer=f=500:t=o:w=1.5:g=5,volume='(${w})*(0.35+0.65*abs(sin(2*PI*2.3*t)))':eval=frame,asetnsamples=64`, "-ac", "1", `${STAND}/${id}.wav`);
}
const ins = [], f = [], bus = [], rows = []; let BUS = "vo";
// p = place from -1 (left) to 1 (right); a function text of t is allowed; "st" = the file is stereo and stays so
const add = (file, t0, chain, p = 0) => {
  const lead = Math.max(0, -t0); ins.push("-i", file); const k = ins.length / 2 - 1; bus.push(BUS);
  const cut = lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : "", late = `adelay=${Math.round(Math.max(0, t0) * 44100)}S:all=1`;
  if (p === "st") f.push(`[${k}:a]aformat=channel_layouts=stereo,aresample=44100,${chain}${cut},${late}[a${k}]`);
  else if (typeof p === "string") f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${cut},${late},asplit=2[l${k}][r${k}];[l${k}]volume='cos((${p})*PI/4+PI/4)*1.414':eval=frame[L${k}];[r${k}]volume='sin((${p})*PI/4+PI/4)*1.414':eval=frame[R${k}];[L${k}][R${k}]join=inputs=2:channel_layout=stereo[a${k}]`);
  else { const a = (p + 1) * Math.PI / 4; f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${cut},${late},pan=stereo|c0=${(Math.cos(a) * Math.SQRT2).toFixed(3)}*c0|c1=${(Math.sin(a) * Math.SQRT2).toFixed(3)}*c0[a${k}]`); }
  return k;
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`, HP = "highpass=f=250,", LP = (h) => `lowpass=f=${h},`;

// ---- voices: all close, full, equally loud. 
const FULL = "equalizer=f=300:t=o:w=1.4:g=1.2,equalizer=f=2800:t=o:w=1.4:g=1.5,";
const lufs = (file, pre) => { const k = `I|${stamp(file)}|${pre}`; if (lv.has(k)) return lv.get(k); const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `aformat=channel_layouts=mono,${pre}apad=pad_dur=0.5,ebur128`, "-f", "null", "-"], { encoding: "utf8" }).stderr, v = parseFloat(e.slice(e.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)[1]); lv.set(k, v); return v; };
const voice = (p, t, pre, I) => add(p, t, `${pre}volume=${(I - lufs(p, pre)).toFixed(2)}dB,alimiter=limit=0.9:level=false`, 0);
const DULL = Object.fromEntries(spawnSync("python3", ["qa/voicebright.py", ...HAVE.map(TAKE)], { encoding: "utf8" }).stdout.split("\n").filter((l) => /MUFFLED/.test(l)).map((l) => [l.match(/([^/]+)\.wav/)[1], parseFloat(l.match(/([\d.]+) %/)[1]) < 0.3 ? 4 : 3]));
const CH = Object.fromEntries(HAVE.map((id) => [id, `highpass=f=75,${FULL}${DULL[id] ? `treble=g=${DULL[id]}:f=3000:t=s:w=0.7,` : ""}`])), FRONT = Object.fromEntries(HAVE.map((id) => {
  const b = execFileSync("ffmpeg", ["-v", "error", "-i", TAKE(id), "-af", CH[id] + "highpass=f=1000,lowpass=f=4000", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], { maxBuffer: 1 << 26 }), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); let e = 0, n = 0;
  for (const [u, v] of TJ.lines[id].voiced) for (let i = Math.max(0, Math.round((u - LINE[id].at) * 16000)); i < Math.min(x.length, (v - LINE[id].at) * 16000); i++) { e += x[i] * x[i]; n++; }
  return [id, 10 * Math.log10(e / Math.max(1, n) + 1e-12) - lufs(TAKE(id), CH[id])]; }));
const MID = HAVE.reduce((a, id) => a + FRONT[id], 0) / Math.max(1, HAVE.length), EVEN = Object.fromEntries(HAVE.map((id) => [id, Math.max(-0.8, Math.min(0.8, 0.35 * (MID - FRONT[id])))]));
for (const id of HAVE) voice(TAKE(id), LINE[id].at, `${CH[id]}afade=t=out:st=${(dur(TAKE(id)) - 0.025).toFixed(3)}:d=0.025,`, -19 + EVEN[id] - (LINE[id].end - LINE[id].at < 0.6 ? 1.6 : 0));
// ---- the air round the voices: a small clay room (INSIDE, Nina in the house), the open yard (OUTSIDE, Nina outside); level = dB under the dry voice. None for the narrator
const ir = (name, d, src, dec, seed) => { const p = `${TMP}/${name}.wav`; ff("-f", "lavfi", "-i", `anoisesrc=c=white:r=44100:seed=${seed}:a=0.5:d=${d}`, "-af", `${src}volume='if(lt(t,${name === "yard" ? 0.045 : 0.006}),0,exp(-${dec}*t))':eval=frame`, "-ac", "1", p); return p; };
const ROOM = ir("room", 0.32, "highpass=f=300,lowpass=f=4200,", 15, 11), YARD = ir("yard", 0.9, "highpass=f=260,lowpass=f=3000,", 5.5, 23);
const AIR = { L01: [YARD, 11], L03: [YARD, 11], L09: [YARD, 13], L22: [YARD, 12], L23: [YARD, 15], L24: [YARD, 18], L25: [YARD, 13] };
BUS = "wet"; for (const id of REAL) { const w0 = LINE[id].spk, [IR, u] = AIR[id] ?? [ROOM, { I: 20, G: 17 }[w0]]; if (!u || LINE[id].at >= S(28)) continue; const w = `${TMP}/wet-${id}.wav`; ff("-i", TAKE(id), "-i", IR, "-filter_complex", `[0:a]aformat=channel_layouts=mono,aresample=44100,${CH[id]}apad=pad_dur=1[d];[d][1:a]afir=dry=1:wet=1:gtype=gn[o]`, "-map", "[o]", "-ar", "44100", "-c:a", "pcm_f32le", w); add(w, LINE[id].at, `volume=${(-19 + EVEN[id] - u - lufs(w, "")).toFixed(2)}dB`, 0); }
const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const to = (b) => { BUS = b; }; to("re");
const src = (id, take) => shelf(id, take);
const missed = [], late = [];                                            // late = sounds whose loudest moment lies behind (or in the fade of) their own cut: they begin later in the file, so that it is heard on the picture
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.25, fi = 0, stop = 0, on = false, p = 0, lead = Math.min(0.07, 0.25 * len) } = {}) => {
  const s = src(id, take), file = s.file, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1; let skip = s.skip;
  const room = Math.min(len, (s.sec - skip) / sp, stop ? stop - (t - (s.hit - skip) / sp) : 1e9), way = (s.hit - skip) / sp;
  if (!on && !/atrim/.test(pre) && way > Math.min(len, room) - 0.4 * Math.min(fo, len)) { skip = s.hit - lead * sp; fi ||= 0.006; late.push(`${id}@${t.toFixed(2)}`); }
  const t0 = on ? t : t - (s.hit - skip) / sp; let L = Math.min(len, (s.sec - skip) / sp);
  if (stop) L = Math.min(L, stop - t0); if (!on && (s.hit - skip) / sp > L) missed.push(`${id}@${t.toFixed(2)}`); if (L <= 0.02) return;
  const m = level(file, pre, skip, L * sp), fd = Math.min(fo, L);
  add(file, t0, `atrim=start=${(+skip).toFixed(4)},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},${fi ? `afade=t=in:d=${fi},` : ""}afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`, p);
  rows.push([id, t.toFixed(2), `${db}`]);
};
// a bed with no loop: chunks of different takes / offsets, crossfaded; db = mean
let bedK = 0;
const bed = (sr, a, b, db, { pre = "", fi = 0.3, fo = 0.3, p = 0 } = {}) => {
  const X = Math.min(0.6, (b - a) / 3), chunks = []; let t = a, i = 0;
  while (t < b - 0.05) {
    const [id, take] = sr[(bedK + i) % sr.length], s = src(id, take), L = s.sec, want = Math.min(b - t, L - 0.2), ss = Math.max(0, Math.min(L - want - 0.1, ((bedK * 1.7 + i * 2.3) % Math.max(0.1, L - want))));
    chunks.push([s.file, ss, t, want]); if (t + want >= b - 0.05) break; t += want - X; i++;
  }
  chunks.forEach(([file, ss, t0, len], k) => {
    const m = level(file, pre, ss, len), i0 = k ? X : fi, o = k < chunks.length - 1 ? X : fo;
    add(file, t0, `atrim=start=${ss.toFixed(3)},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${i0}:curve=qsin,afade=t=out:st=${Math.max(0, len - o).toFixed(3)}:d=${o}:curve=qsin,volume=${(db - m.mean).toFixed(2)}dB,alimiter=limit=${Math.max(0.0625, Math.min(1, lin(db + 19))).toFixed(4)}:attack=1:release=30:level=false`, p);
  });
  bedK++; rows.push(["bed " + sr[0][0], `${a.toFixed(2)}-${b.toFixed(2)}`, `${db}`]);
};
const HITS = [], hit = (name, t, bus = "re") => HITS.push([name, t, bus]);
// deterministic scatter
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const cloth = (t, db, len = 0.5, o = {}) => one(o.id ?? "leather-rub", t, db, len, { on: true, fi: 0.03, pre: (o.r ? rate(o.r) : "") + (o.pre ?? "highpass=f=180,"), p: o.p ?? 0, fo: Math.min(0.2, len / 2), stop: o.stop ?? 0 });
// a soft sound (cloth, a dry crack) placed by ITS OWN steepest rise inside the slice that starts at `from`: that falls on t
const riseIn = (file, from, pre) => { const k = `R|${stamp(file)}|${from}|${pre}`; if (lv.has(k)) return lv.get(k);
  const b = execFileSync("ffmpeg", ["-v", "error", "-ss", String(from), "-i", file, "-af", `${pre}atrim=0:0.45,highpass=f=200`, "-ac", "1", "-ar", "44100", "-f", "f32le", "-"], { maxBuffer: 1 << 24 }), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  const env = (i) => { let s = 0; for (let j = Math.max(0, i); j < i + 132 && j < x.length; j++) s += x[j] * x[j]; return Math.sqrt(s / 132); };
  let best = 0, at = 0; for (let i = 0; i < x.length - 132; i += 44) { const g = env(i) - env(i - 176); if (g > best) { best = g; at = i; } } lv.set(k, at / 44100); return at / 44100; };
const sharp = (id, t, db, len, { take = 0, from = 0, r = 0, pre = "", p = 0, fo = 0.15 } = {}) => { const file = src(id, take).file, pr = (r ? rate(r) : "") + pre, w = riseIn(file, from, pr), m = level(file, pr, from, len * (r || 1));
  add(file, t - w - 0.001, `atrim=start=${from},asetpts=PTS-STARTPTS,${pr}atrim=0:${(len + w).toFixed(3)},afade=t=in:d=0.004,afade=t=out:st=${(len + w - Math.min(fo, len)).toFixed(3)}:d=${Math.min(fo, len).toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`, p); rows.push([id, t.toFixed(2), `${db}`]); };

// ==== tools of this film
const WD = (id, w) => TJ.lines[id].words.find((q) => q[0].toLowerCase().includes(w))[1];
const on = (id, t, db, len, o = {}) => one(id, t, db, len, { on: true, fi: o.fi ?? 0.008, fo: o.fo ?? Math.min(0.15, len / 3), pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, take: o.take ?? 0, stop: o.stop ?? 0 });   // t = where the slice begins
const at = (id, t, db, len, o = {}) => one(id, t, db, len, { fo: o.fo ?? 0.2, fi: o.fi ?? 0, pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, take: o.take ?? 0, stop: o.stop ?? 0 });   // t = its loudest rise
const bus_ = (b, f_) => { const k = BUS; to(b); f_(); to(k); };
const NIGHT = (a, b, db, o = {}) => bus_("bed", () => bed(o.src ?? [["night-insects", 0]], a, b, db, { pre: `highpass=f=${o.hp ?? 180},lowpass=f=${o.lp ?? 6000},`, fi: o.fi ?? 0.05, fo: o.fo ?? 0.05, p: o.p ?? 0 }));
const FROGS = (a, b, db, o = {}) => NIGHT(a, b, db, { src: [["frogs", o.take ?? 0]], lp: 4200, ...o });
const LEAVES = (a, b, db, o = {}) => NIGHT(a, b, db, { src: [["wind-leaves", 0]], hp: 120, lp: 3400, ...o });
// ITS BREATH: low, slow, with embers in it
const BREATH = (t, db, len, k = 0, o = {}) => bus_("her", () => { on("low-breath", t, db, len, { take: k % 2, r: o.r ?? 0.86, fi: 0.12, fo: Math.min(0.5, len / 2), p: o.p ?? 0, pre: "highpass=f=90," }); on("coals", t + 0.03, db - 7, len - 0.03, { fi: 0.15, fo: Math.min(0.5, len / 2), p: o.p ?? 0, pre: "highpass=f=400," }); });
// ITS LIMBS: bark that bends
const BARK = (t, db, len, k = 0, o = {}) => bus_("her", () => { on("lt-root-creak", t, db, len, { r: o.r ?? (0.9 + 0.12 * (k % 3)), fi: 0.03, fo: Math.min(0.25, len / 2), p: o.p ?? 0, pre: "highpass=f=130," }); });
const CRACK = (t, db, k = 0, o = {}) => bus_("her", () => at(k % 2 ? "stick-snap" : "bone-crack", t, db, 0.22, { take: k % 2, r: 0.8 + 0.1 * (k % 3), fo: 0.12, ...o }));
// THE KNOT: a dry vine that slips open: one tick with a short rub before it. The clock of the film
let kn = 0; const KNOT = (t, db, o = {}) => bus_("her", () => { const k = kn++; at("taps-wood", t, db, 0.13, { r: 0.92 + 0.07 * (k % 3), pre: `highpass=f=300,${o.lp ? `lowpass=f=${o.lp},` : ""}`, fo: 0.09, p: o.p ?? 0 }); on("leather-rub", t - 0.1, db - 8, 0.13, { r: 1.5, pre: "highpass=f=500,", fi: 0.03, fo: 0.04, p: o.p ?? 0 }); if (!o.quiet) hit(`knot ${k + 1}`, t, "her"); });
// what lies between two numbered knots: small quicker ticks, so that his fingers are never still
const FINGERS = (a, z, e0, e1, db, o = {}) => { let t = a, k = 0; while (t < z - 0.05) { KNOT(t, db - (k % 3), { quiet: 1, ...o }); t += (e0 + (e1 - e0) * (t - a) / (z - a)) * (0.88 + 0.24 * rnd()); k++; } };
const CLOTH = (t, db, len, k = 0, o = {}) => on("bb-cloth", t, db, len, { take: k % 4, fi: 0.03, fo: Math.min(0.25, len / 2), ...o });
const FOOT = (t, db, k = 0, o = {}) => at("iz-barestep", t, db, 0.2, { take: k % 2, fo: 0.1, ...o });

// ==== the beds: frogs and insects behind the open window; the shutter shuts them out; only a thin night while nobody answers; the yard from 24; at the end the frogs come back
FROGS(0, V0("L02") - 0.02, -31, { fo: 0.05 }); NIGHT(0, V0("L02"), -38); LEAVES(V0("L02"), Q.shut4, -36, { fi: 0.2 }); LEAVES(Q.shut4, Q.open24, -43, { lp: 900 });
NIGHT(S(5), S(17), -45, { lp: 2200, fi: 0.8, fo: 0.4 }); LEAVES(Q.open24, S(30), -35, { fi: 0.03 }); NIGHT(S(24, 0.4), Q.grab27, -42, { fi: 0.5, fo: 0.02 }); LEAVES(S(30), DUR, -35);
bus_("bed", () => bed([["fire-crackle", 0], ["fire-crackle", 1]], 0, Q.three23, -47, { pre: "highpass=f=700,", fi: 0.05, fo: 0.02 }));
// ==== 1, 2: the voice in the night; her head turns; he bends down, the brim touches her hair; his hand on the cup
CLOTH(0.02, -27, 0.4, 0, { p: -0.3 }); on("bs-creak", 0.55, -26, 1.1, { take: 1, r: 0.9, fi: 0.05, fo: 0.4, p: -0.4 }); on("bb-breath", 1.45, -26, 0.8, { take: 0, fi: 0.05, fo: 0.3, p: -0.2 });
CLOTH(Q.lean2, -21, 0.7, 1); on("dry-rustle", Q.lean2 + 0.3, -25, 0.4, { take: 2, r: 1.2, fi: 0.03 }); at("spoon-cup", Q.cover2 + 0.25, -21, 0.35, { r: 0.8, fo: 0.2 }); at("thump-wood", Q.cover2 + 0.26, -20, 0.25, { take: 0, pre: "lowpass=f=1600," }); hit("cover2", Q.cover2 + 0.25, "slow");
// ==== 3, 4: the shutter swings; under the table something is pulled back; the shutter shuts
on("bs-creak", S(3, 0.1), -20, 1.2, { take: 3, r: 0.85, fi: 0.03, fo: 0.4, p: -0.3 }); on("wind-gust", S(3, 0.1), -24, 2.0, { fi: 0.1, fo: 0.8 }); on("bs-creak", S(3, 1.3), -23, 0.8, { take: 1, r: 1.0, fi: 0.05, fo: 0.3, p: -0.3 });
on("vl-sheet-slide", Q.pull3 - 0.02, -14, 0.6, { take: 3, r: 0.9, fi: 0.01, fo: 0.3 }); BARK(Q.pull3 + 0.05, -20, 0.45, 1); on("bb-breath", Q.feet3 + 0.3, -26, 0.5, { take: 1, fi: 0.04, p: -0.2 });
at("shutters", Q.shut4, -10, 0.6, { take: 2, r: 0.9, fo: 0.3, p: -0.3 }); at("thump-wood", Q.shut4, -13, 0.35, { take: 1, p: -0.3 }); hit("shut4", Q.shut4); at("bs-latch", Q.shut4 + 0.22, -19, 0.2, { take: 2, p: -0.3 });
// ==== 5: the legend: the forest, somebody walks: heel, toe; ash under the feet that go the other way
on("nightjar", F(5, "B") + 0.05, -29, 1.2, { fi: 0.1, fo: 0.4, p: 0.4 }); [0, 0.55, 1.1].forEach((d, i) => { if (F(5, "C") + d < S(6)) { at("steps-leaves", F(5, "C") + 0.12 + d, -20 - i, 0.35, { take: i, r: 0.8, p: 0.2 }); } }); on("cg-iron-hiss", Q.toes5, -21, 0.9, { take: 2, r: 0.8, fi: 0.02, fo: 0.5 }); at("steps-mud", Q.toes5, -15, 0.45, { take: 0, r: 0.75 }); BREATH(Q.toes5 + 0.4, -25, 1.3, 0);
// ==== 6, 7: the blanket slips off a shoulder that is a little too hard; he takes it back
on("vl-sheet-slide", Q.slip6 - 0.05, -19, 0.6, { take: 1, fi: 0.08, fo: 0.3, p: 0.2 }); on("mp-rustle", Q.pull6, -18, 0.6, { take: 2, fi: 0.02, fo: 0.3, p: 0.2 }); on("mp-rustle", Q.close7, -20, 0.8, { take: 0, fi: 0.05, fo: 0.4 }); CRACK(Q.pull6 + 0.4, -27, 0, { p: 0.2 });
// ==== 8: he bends down; the hand comes over the boards
CLOTH(S(8, 0.05), -25, 0.6, 2); on("bs-chair", S(8, 0.3), -25, 0.7, { take: 0, r: 0.8, fi: 0.05, fo: 0.3 }); on("hands-rub-real", Q.hand8, -21, 0.7, { take: 1, r: 0.7, fi: 0.05, fo: 0.3 }); at("thump-wood", Q.hand8 + 0.4, -22, 0.25, { take: 1, pre: "lowpass=f=1500," });
// ==== 9: her hand creeps over the wood; stops. 10: his cup; the ring; a drop
[0.1, 0.27, 0.42, 0.58].forEach((d, i) => { if (S(9) + d < Q.stop9 - 0.05) on("bs-nails-wood", S(9, d), -31, 0.09, { take: i % 4, r: 1.4, p: -0.3, pre: "highpass=f=700," }); }); on("bb-breath", Q.stop9, -23, 0.6, { take: 1, fi: 0.02, p: -0.3 }); BREATH(F(9, "B", 0.5), -30, 0.8, 1, { p: 0.3 });
at("vl-drip", Q.drop10 + 0.02, -22, 0.4, { take: 2, r: 0.9 }); at("vl-drip", Q.land10, -14, 0.5, { take: 0, r: 0.72 }); hit("land10", Q.land10); on("cg-iron-hiss", Q.land10 + 0.05, -30, 0.6, { take: 0, r: 1.2, fi: 0.03, fo: 0.4 });
// ==== 11: print by print; drops
[0.25, 0.95, 1.75, 2.45].forEach((d, i) => at("vl-drip", S(11, d), -23 - i, 0.4, { take: [0, 3, 5, 1][i], r: 0.8, p: 0.3 - 0.2 * i })); on("bb-breath", F(11, "B", 0.2), -27, 0.7, { take: 2, fi: 0.05, p: -0.3 });
// ==== 12: he turns his head: something cracks in it
CRACK(Q.crack12, -13, 0); CRACK(Q.crack12 + 0.12, -18, 1); hit("crack12", Q.crack12, "her"); BARK(Q.crack12 - 0.15, -21, 0.9, 0); BREATH(Q.crack12 + 0.3, -27, 0.7, 0);
// ==== 13: her knees knock; under the table: her feet, the right way round
[0, 0.11, 0.21, 0.33, 0.43].forEach((d, i) => at("taps-wood", Q.knees13 + d, -26 - (i % 2) * 2, 0.08, { r: 0.7, pre: "lowpass=f=2200," })); on("breath-scared", S(13, 0.1), -28, 0.7, { take: 1, fi: 0.05, fo: 0.3, p: -0.3 });
// ==== 14: the arm comes far too far; the cup falls over; it stops
BARK(Q.reach14 - 0.05, -15, 0.95, 0, { r: 0.8 }); [0.08, 0.26, 0.45, 0.66].forEach((d, i) => CRACK(Q.reach14 + d, -20 + (i % 2), i)); at("spoon-cup", Q.cup14 + 0.05, -11, 0.4, { r: 0.75, fo: 0.25, p: 0.1 }); at("metal-clank", Q.cup14 + 0.2, -16, 0.6, { r: 1.2, fo: 0.4, p: 0.1 }); hit("cup14", Q.cup14 + 0.05); on("drip", Q.cup14 + 0.45, -26, 0.25, { take: 1 }); on("iz-gasp", Q.stop14 - 0.06, -19, 0.5, { take: 0, fi: 0.004, fo: 0.2, p: -0.3 }); hit("stop14", Q.stop14, "stop");
BREATH(Q.stop14 + 0.35, -27, 0.95, 1, { p: 0.2 });
// ==== 15, 16: her back on the wall, her palm feels along the clay; the vine on its nail
at("thump-wood", Q.wall15, -16, 0.3, { take: 0, pre: "lowpass=f=1400," }); hit("wall15", Q.wall15, "slow"); on("breath-scared", Q.wall15 + 0.05, -26, 1.0, { take: 0, fi: 0.05, fo: 0.4 }); on("hands-rub-real", F(15, "B", 0.05), -26, 1.3, { take: 0, r: 0.8, fi: 0.1, fo: 0.4, p: 0.3 }); on("hands-rub-real", S(16, 0.05), -27, 0.7, { take: 1, r: 0.8, fi: 0.05, fo: 0.2, p: 0.2 });
on("leather-rub", Q.find16, -20, 0.6, { r: 1.2, fi: 0.02, fo: 0.3, pre: "highpass=f=300," }); at("taps-wood", Q.find16 + 0.05, -20, 0.12, { r: 0.8 }); on("bs-sob", Q.see16 + 1.4, -29, 0.6, { take: 0, fi: 0.05, fo: 0.3, p: -0.2 }); BARK(F(16, "C", 0.4), -24, 1.0, 2, { p: 0.3 });
// ==== 17: silence. The vine comes to lie in his hand
on("dry-rustle", Q.lay17 - 0.06, -19, 0.7, { take: 2, r: 1.1, fi: 0.03, fo: 0.4 }); at("thump-wood", Q.lay17, -21, 0.2, { take: 1, pre: "lowpass=f=1500," }); hit("lay17", Q.lay17, "slow"); BREATH(VE("L16") + 0.05, -26, 0.5, 0);
// ==== 18-23: THE KNOTS
on("leather-rub", F(18, "B", 0.02), -23, 0.4, { r: 1.2, fi: 0.03, pre: "highpass=f=300," }); KNOT(Q.knot18, -13); BREATH(S(18, 0.1), -29, 0.8, 1); Q.knots19.forEach((t) => KNOT(t, -14)); FINGERS(Q.knots19[2] + 0.35, S(20), 0.42, 0.3, -18); BREATH(S(19, 2.0), -27, 1.4, 0);
FINGERS(S(20, 0.05), Q.tick21[0] - 0.15, 0.3, 0.26, -20, { p: 0.3 }); on("mp-rustle", Q.drop20 - 0.1, -17, 1.1, { take: 0, fi: 0.05, fo: 0.4, p: 0.2 }); on("vl-cloth-throw", Q.drop20 + 0.6, -18, 0.4, { take: 1, p: 0.2 }); bus_("her", () => on("iz-flame", Q.drop20 + 0.1, -21, 0.8, { take: 0, r: 0.8, fi: 0.02, fo: 0.4, p: 0.3 }));
FOOT(S(20, 0.2), -27, 0, { p: -0.4 }); FOOT(S(20, 0.75), -28, 1, { p: -0.4 }); on("cg-iron-hiss", Q.feet20, -17, 1.0, { take: 1, r: 0.75, fi: 0.01, fo: 0.6 }); BARK(Q.feet20 + 0.05, -17, 0.9, 0, { r: 0.75 }); hit("feet20", Q.feet20, "slow");
Q.tick21.forEach((t) => KNOT(t, -15, { p: 0.2 })); FINGERS(Q.tick21[0] + 0.2, Q.tick21[2] - 0.1, 0.27, 0.24, -22, { p: 0.2 }); FOOT(S(21, 0.4), -28, 0, { p: -0.3 }); FOOT(S(21, 1.2), -28, 1, { p: -0.3 });
FINGERS(S(22, 0.02), Q.three23 - 0.12, 0.24, 0.15, -19, { p: 0.3 }); on("metal-scrape", Q.bolt22 - 0.1, -17, 1.0, { take: 1, r: 0.8, fi: 0.03, fo: 0.3, p: -0.2, pre: "highpass=f=250," }); at("bs-latch", Q.bolt22 + 1.05, -15, 0.25, { take: 1, r: 0.9, p: -0.2 }); hit("bolt22", Q.bolt22 + 1.05, "slow"); on("breath-scared", S(22, 0.05), -28, 1.2, { take: 1, fi: 0.05, fo: 0.4, p: -0.2 });
[0, 0.16, 0.3].forEach((d, i) => KNOT(Q.three23 + d, -10 - i)); on("snuff", Q.dark23 - 0.03, -12, 0.75, { r: 0.8 }); hit("dark23", Q.dark23, "slow"); FINGERS(Q.dark23 + 0.2, Q.open24 - 0.05, 0.15, 0.11, -15); BREATH(Q.dark23 + 0.15, -19, 1.1, 0); bus_("her", () => { on("oven-roar", Q.dark23 + 0.05, -20, 1.2, { take: 1, r: 0.9, fi: 0.1, fo: 0.3 }); on("beast-throat", Q.dark23 + 0.3, -20, 0.9, { r: 0.8, fi: 0.1, fo: 0.3 }); });
// ==== 24: the door bursts open; bare feet in the mud; behind her the ticking goes on
at("kr-door-burst", Q.open24 + 0.01, -10, 1.0, { take: 0, r: 1.1, fo: 0.5 }); at("shutters", Q.open24, -13, 0.6, { take: 2, r: 0.8 }); hit("open24", Q.open24); { let t = Q.open24 + 0.22, i = 0; while (t < Q.stop25 - 0.05) { at("steps-mud", t, -14 + (i % 2), 0.22, { take: 0, r: 1.15 + 0.08 * (i % 2), p: i % 2 ? 0.12 : -0.12, fo: 0.1 }); t += 0.235; i++; } }
on("breath-scared", Q.open24 + 0.3, -21, 2.4, { take: 1, fi: 0.05, fo: 0.4 }); FINGERS(Q.open24 + 0.15, Q.stop25, 0.2, 0.2, -22, { p: -0.5, lp: 2600 }); CLOTH(Q.kneel24, -22, 0.5, 1, { p: 0.3 }); on("wooden-gate", Q.kneel24 + 0.3, -25, 0.8, { take: 0, fi: 0.05, fo: 0.3, p: 0.3 });
// ==== 25, 26: she stops: a slip in the mud; the ticks behind her; his hand over the gate
on("steps-mud", Q.stop25 - 0.05, -12, 0.55, { take: 1, r: 1.0, fi: 0.005, fo: 0.3 }); hit("stop25", Q.stop25, "slow"); FINGERS(Q.stop25 + 0.3, S(26), 0.34, 0.3, -21, { p: -0.5, lp: 2600 }); on("bb-breath", Q.stop25 + 0.15, -24, 0.4, { take: 0 });
on("breath-scared", S(26, 0.1), -27, 1.4, { take: 1, fi: 0.05, fo: 0.4, p: -0.2 }); CLOTH(Q.hand26 - 0.1, -23, 0.6, 2, { p: 0.2 }); on("wooden-gate", Q.hand26 + 0.2, -24, 0.7, { take: 1, fi: 0.05, fo: 0.3, p: 0.2 }); FINGERS(S(26, 0.05), Q.vine27 - 0.1, 0.3, 0.12, -22, { p: -0.5, lp: 2600 }); FOOT(F(26, "B", 0.1), -27, 0, { p: -0.2 });
// ==== 27: the last knot; the smooth vine falls; it steps out, heel first; she throws herself forward
KNOT(Q.vine27 - 0.02, -10); on("dry-rustle", Q.vine27 + 0.05, -15, 0.5, { take: 0, r: 1.1, fi: 0.01, fo: 0.3 }); bus_("her", () => { on("beast-throat", S(27, 0.05), -10, 1.6, { r: 0.85, fi: 0.05, fo: 0.4 }); on("oven-roar", S(27, 0.02), -16, 1.7, { take: 0, r: 0.9, fi: 0.03, fo: 0.4 }); });
at("golem-attic-thud", Q.step27, -9, 0.5, { r: 0.9 }); at("steps-mud", Q.step27 + 0.01, -12, 0.4, { take: 0, r: 0.6 }); hit("step27", Q.step27); BARK(Q.step27 - 0.15, -14, 0.9, 1, { r: 0.75 }); on("jg-scream", F(27, "B", -0.03), -13, 0.32, { take: 0, fi: 0.01, fo: 0.12 }); [0.05, 0.22].forEach((d, i) => at("steps-mud", F(27, "B", d), -15, 0.2, { take: 0, r: 1.2, fo: 0.1 }));
sharp("hand-pat", Q.grab27, -7, 0.25, { r: 0.9 }); hit("grab27", Q.grab27);
// ==== 28: everything stops: only his fingers, one after the other: six; she pulls
Q.fingers28.forEach((t, i) => { CRACK(t, -17 + i, i); at("hand-pat", t, -21, 0.12, { r: 0.8 }); }); CRACK(Q.fingers28.at(-1) + 0.16, -11, 0); hit("sixth finger", Q.fingers28.at(-1) + 0.16, "slow"); on("iz-gasp", Q.fingers28.at(-1) + 0.2, -23, 0.35, { take: 1, p: -0.3 });
[0, 0.38, 0.72].forEach((d, i) => { CLOTH(Q.pull28 + d, -20, 0.3, i, { p: -0.2 }); BARK(Q.pull28 + d + 0.02, -21, 0.3, i); }); on("breath-scared", Q.pull28 + 0.1, -21, 1.2, { take: 0, fi: 0.03, fo: 0.4, p: -0.3 });
// ==== 29: light from the door on his trail: ash hisses; he burns
on("fire-whoosh", Q.light29, -16, 1.8, { r: 0.8, fi: 0.03, fo: 0.8 }); on("cg-iron-hiss", Q.light29 + 0.05, -19, 1.8, { take: 1, r: 0.8, fi: 0.03, fo: 0.8 }); BREATH(F(29, "B", 0.05), -20, 1.4, 0, { p: 0.2 }); bus_("her", () => { on("iz-flame", F(29, "B"), -15, 0.9, { take: 3, r: 0.75, fi: 0.02, fo: 0.4 }); on("oven-roar", F(29, "B"), -21, 1.7, { take: 0, r: 0.85, fi: 0.05, fo: 0.4 }); });
// ==== 30: the other one: heavy steps, the hat; two necks crack at the same time
[0.05, 0.6].forEach((d, i) => { at("golem-attic-thud", S(30, d), -16, 0.4, { r: 0.85, p: -0.3 }); at("steps-mud", S(30, d + 0.01), -18, 0.35, { take: 0, r: 0.6, p: -0.3 }); }); BREATH(S(30, 0.3), -24, 1.4, 1, { p: -0.3 }); CRACK(Q.nod30, -12, 0, { p: -0.4 }); CRACK(Q.nod30 + 0.03, -12, 1, { p: 0.4 }); BARK(Q.nod30 - 0.1, -18, 0.8, 0); hit("nod30", Q.nod30, "her"); on("bs-sob", Q.nod30 + 0.5, -25, 0.7, { take: 1, fi: 0.05, fo: 0.3 });
// ==== 31: three pairs of feet walk into the forest; the embers flare on hat and shirt; the frogs come back, one by one
{ let i = 0; for (let t = S(31, 0.35); t < DUR - 1.2; t += 0.78, i++) { at("golem-attic-thud", t, -22 - 0.5 * i, 0.35, { r: 0.8, p: -0.2 }); at("steps-mud", t + 0.02, -21 - 0.7 * i, 0.35, { take: 0, r: 0.62, p: -0.2 }); at("steps-mud", t + 0.31, -27 - 0.7 * i, 0.2, { take: 0, r: 1.15 }); at("steps-mud", t + 0.42, -22 - 0.7 * i, 0.35, { take: 0, r: 0.68, p: 0.25 }); } }
[Q.hat31, Q.shirt31].forEach((t, i) => { bus_("her", () => on("iz-flame", t, -14, 0.9, { take: i ? 2 : 0, r: 0.75, fi: 0.02, fo: 0.4, p: i ? 0.35 : -0.35 })); hit(i ? "shirt31" : "hat31", t, "slow"); });
on("nightjar", S(31, 0.9), -30, 1.4, { fi: 0.1, fo: 0.5, p: 0.5 }); FROGS(WD("L29", "neither") - 0.3, DUR, -39, { fi: 2.4, fo: 0.05, take: 0, lp: 2600 }); bus_("her", () => at("crickets-one", Q.look31, -25, 0.8, { take: 1, p: -0.5 })); BREATH(Q.look31 + 0.1, -22, 1.6, 0, { p: -0.3 });

// ---- the score
for (const k of ["orch", "drum", "pluck"]) { BUS = "mus"; add(`${D}sound/${k}.ogg`, 0, `volume=${(1 / SC.scale[k]).toFixed(4)}`, "st"); } BUS = "solo"; add(`${D}sound/solo.ogg`, 0, `volume=${(1 / SC.scale.solo).toFixed(4)}`, "st");
BUS = "re";

const k = ins.length / 2, pre = `${TMP}/pre.wav`, O = ["-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le"], END = `atrim=0:${DUR.toFixed(4)},asetpts=PTS-STARTPTS`;
const VOX = ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2";
const stem = (b, out = `${TMP}/${b}.wav`, only = null) => { const a = bus.map((v, i) => (v === b && (!only || only(ins[2 * i + 1])) ? i : -1)).filter((i) => i >= 0); if (!a.length) { ff("-f", "lavfi", "-t", String(DUR), "-i", "anullsrc=r=44100:cl=stereo", ...O, out); return out; }
  const g = `anullsrc=r=44100:cl=stereo:d=${(DUR + 0.01).toFixed(4)}[z];` + a.map((i) => f[i]).join(";") + ";[z]" + a.map((i) => `[a${i}]`).join("") + `amix=inputs=${a.length + 1}:duration=first:normalize=0:dropout_transition=0` + ({ vo: VOX, bed: ",asetnsamples=256," + HUSHV, her: ",highpass=f=60,asoftclip=type=tanh:threshold=0.95", re: ",highpass=f=32,asoftclip=type=tanh:threshold=0.9" }[b] ?? "") + `,${END}[o]`;
  let n = 0; const map = new Map(a.map((i) => [i, n++])), gg = g.replace(/\[(\d+):a\]/g, (_, i) => `[${map.get(+i)}:a]`), P = `${TMP}/${b}.txt`; writeFileSync(P, gg); ff(...a.flatMap((i) => ["-i", ins[2 * i + 1]]), "-filter_complex_threads", "2", "-filter_complex_script", P, "-map", "[o]", ...O, out); return out; };
// HUSH: the night holds its breath: at "Don't answer" (2), when the arm stops (14), when the vine lies in his hand (17), while the fingers close (28)
const HUSH = [[V0("L02") - 0.05, VE("L02"), 14], [Q.stop14, S(15), 8], [S(17), S(18), 16], [Q.grab27, VE("L26"), 22]];
const HUSHV = "volume='" + HUSH.map(([a, b, d]) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${a.toFixed(3)})/0.12,0,1),clip((${(b + 0.35).toFixed(3)}-t)/0.35,0,1)))`).join("*") + "':eval=frame";
const STEMS = ["vo", "mus", "solo", "her", "re", "bed", "wet"], T0 = Date.now(), lap = (n) => process.env.LAP && console.error(n, ((Date.now() - T0) / 1000).toFixed(0), "s", process.uptime().toFixed(0));
writeFileSync(CACHE, JSON.stringify([...lv]));
lap("events+levels");
if (process.env.REUSE !== "1") { STEMS.forEach((b) => stem(b)); stem("vo", `${TMP}/voreal.wav`, (p) => !p.startsWith(STAND)); }
lap("stems");
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR, ch = 1) => { if (ch === 1) extra = ["-af", ["pan=mono|c0=0.5*c0+0.5*c1", extra[1]].filter(Boolean).join(",")]; const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", String(ch), "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], KW = ["-af", "highshelf=f=1682:g=4:t=q:w=0.7,highpass=f=38"], over = (x, id) => { let s = 0, n = 0; for (const [a, b] of TJ.lines[id].voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
// THE MUSIC UNDER THE VOICES: one gain per line, so that the music (strings, drum, plucks and box together, loudness-weighted) lies MUSDB under THIS voice; between two lines it comes back to the score's own level. 
const MUSDB = 8.3, LOW = {}, mixdown = (...n) => { const p = `${TMP}/sum.wav`; ff(...n.flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex", `amix=inputs=${n.length}:normalize=0[o]`, "-map", "[o]", ...O, p); return p; };
const kvo = pcm(`${TMP}/vo.wav`, KW), kmu = pcm(mixdown("mus", "solo"), KW);
const MG = Object.fromEntries(ORDER.map((id) => [id, Math.max(-14, Math.min(9, over(kvo, id) - (LOW[id] ?? MUSDB) - over(kmu, id)))]));
// a long line goes sentence by sentence: half of the way to its own level, so that a march may still grow under it.  Between two lines the music comes forward by up to 4.5 dB; into the cut after the name (9 -> 10) by 9
const PARTS = ORDER.flatMap((id) => { const l = TJ.lines[id], o = []; let c = null; for (const [w, a, b] of l.words) { c ? (c[1] = b) : (c = [a, b]); if (/[.?!]$/.test(w)) { o.push(c); c = null; } } if (c) o.push(c);
  if (l.voEnd - l.at < 5 || LOW[id]) return [[id, l.voiced[0][0], l.voEnd, MG[id]]]; const g = o.map(([a, b]) => MG[id] + 0.5 * Math.max(-8, Math.min(8, rms(kvo, a, b) - MUSDB - rms(kmu, a, b) - MG[id]))), sum = (q) => o.reduce((s, [a, b], i) => s + (b - a) * 10 ** ((rms(kmu, a, b) + g[i] + q) / 10), 0) / o.reduce((s, [a, b]) => s + b - a, 0), fix = over(kvo, id) - MUSDB - 10 * Math.log10(sum(0));
  return o.map(([a, b], i) => [id, a, b, g[i] + fix]); });
const KEYS = [[0, 0]]; PARTS.forEach(([id, a, b, g], i) => { const n = PARTS[i + 1], a2 = n ? n[1] : DUR; KEYS.push([Math.max(0.02, a - 0.04), g], [b + 0.04, g]); if (a2 - b > 0.4 && (!n || n[0] !== id)) { const u = Math.min(1, Math.max(g, n ? n[3] : -6) + 3); KEYS.push([b + 0.2, u], [a2 - 0.16, u]); } });
KEYS[0][1] = PARTS[0][3] + 3; KEYS.sort((x, y) => x[0] - y[0]);
const gainAt = (t) => { let j = KEYS.findIndex((q) => q[0] > t); if (j < 0) return KEYS.at(-1)[1]; if (!j) return KEYS[0][1]; const [a, u] = KEYS[j - 1], [b, v] = KEYS[j]; return u + ((v - u) * (t - a)) / Math.max(1e-6, b - a); };
for (const b of ["mus", "solo"]) { const x = pcm(`${TMP}/${b}.wav`, [], 44100, 2); for (let i = 0; i < x.length / 2; i += 32) { const g = lin(gainAt(i / 44100)); for (let q = i; q < Math.min(x.length / 2, i + 32); q++) { x[2 * q] *= g; x[2 * q + 1] *= g; } } const p = `${TMP}/${b}-l.f32`; writeFileSync(p, Buffer.from(x.buffer)); ff("-f", "f32le", "-ar", "44100", "-ac", "2", "-i", p, ...O, `${TMP}/${b}-l.wav`); }
// the carve: under each line the band 0.9 to 5 kHz of everything else steps back, by as much as THIS line needs; a word that a blow falls on gets its own share (measured, up to seven rounds); above and below a third of it. While G speaks everything steps back 2 dB more.
const EXTRA = Object.fromEntries(ORDER.map((id) => [id, 2])), WX = {}, rest = `${TMP}/rest.wav`;
const dipAt = (a, b, d, x, y) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - x).toFixed(3)})/${(x * 0.8).toFixed(3)},0,1),clip((${(b + y).toFixed(3)}-t)/${(y * 0.8).toFixed(3)},0,1)))`;
const duck = (part) => `volume='${[...ORDER.flatMap((id) => TJ.lines[id].voiced.reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.3) l[1] = b; else o.push([a, b]); return o; }, []).map(([a, b]) => dipAt(a, b, EXTRA[id] * part, 0.06, 0.08))), ...Object.values(WX).map(([a, b, d]) => dipAt(a, b, d * part, 0.025, 0.025))].join("*")}':eval=frame`;
const carve = (n) => `asetnsamples=128,acrossover=split=900 5000:order=4th[${n}1][${n}2][${n}3];[${n}2]${duck(1)}[${n}4];[${n}1]${duck(0.33)}[${n}5];[${n}3]${duck(0.33)}[${n}6];[${n}5][${n}4][${n}6]amix=inputs=3:normalize=0`;
const GDIP = `volume='${ORDER.filter((id) => LINE[id].spk === "I" || LINE[id].spk === "O").map((id) => dipAt(V0(id), VE(id), 2, 0.12, 0.2)).join("*") || 1}':eval=frame`;
let M = {}; for (let r = 0; r < 7; r++) {
  const P = `${TMP}/graph.txt`; writeFileSync(P, `[2:a][3:a][4:a][5:a][6:a]amix=inputs=5:normalize=0,acompressor=threshold=-9dB:ratio=2:attack=6:release=140:makeup=1,asetnsamples=128,${GDIP},${carve("m")},asplit=2[r][ro];[0:a][r][7:a]amix=inputs=3:normalize=0,${END}[out];[1:a][ro][7:a]amix=inputs=3:normalize=0,${END}[real];[ro]anull[rx]`.replace("asplit=2[r][ro]", "asplit=3[r][ro][rr]").replace("[ro]anull[rx]", `[rr]${END}[rest]`));
  ff(...["vo", "voreal", "mus-l", "solo-l", "her", "re", "bed", "wet"].flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex_script", P, "-map", "[out]", ...O, pre, "-map", "[real]", ...O, `${TMP}/real.wav`, "-map", "[rest]", ...O, rest);
  const xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp); for (const id of HAVE) M[id] = over(xv, id) - over(xr, id);
  const bad = HAVE.filter((id) => M[id] < 6.2 && EXTRA[id] < 18), low = HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b], i) => [`${id}:${i}`, a, b, rms(xv, a, b) - rms(xr, a, b)])).filter(([k, a, b, v]) => v < 2.6 && (WX[k]?.[2] ?? 0) < 14);
  if ((!bad.length && !low.length) || r === 6) break; bad.forEach((id) => { EXTRA[id] = Math.min(18, EXTRA[id] + (6.8 - M[id]) * 1.25); }); low.forEach(([k, a, b, v]) => { WX[k] = [a, b, Math.min(14, (WX[k]?.[2] ?? 0) + 4.2 - v)]; });
}
lap("carve");
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
// the master is levelled with the stand-ins; what is written holds only real voices
const master = (from, gain, out) => ff("-i", from, "-filter_complex", `anoisesrc=c=pink:r=44100:seed=7:a=0.008:d=${DUR.toFixed(4)},lowpass=f=1100,pan=stereo|c0=c0|c1=c0[nt];[0:a]highpass=f=42,volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.80:attack=1.5:release=70:level=false,aresample=44100,apad,atrim=0:${DUR.toFixed(4)}[mm];[mm][nt]amix=inputs=2:duration=first:normalize=0,afade=t=out:st=${(DUR - 0.05).toFixed(3)}:d=0.05[o]`, "-map", "[o]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", out);
const FULLP = `${TMP}/full.wav`; let gain = -14 - loud(pre).I, m = null;
for (let p = 0; p < 7; p++) { master(pre, gain, FULLP); m = loud(FULLP); if (Math.abs(m.I + 14) < 0.12) break; gain += -14 - m.I; }
master(`${TMP}/real.wav`, gain, mixPath); const mr = loud(mixPath);
lap("master");
// ---- checks
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${mr.I} LUFS, true peak ${mr.TP} dBTP | with stand-ins for ${MISSING.length} missing lines: ${m.I} LUFS, ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| begun later so that their hit is heard:", late.join(" ") || "none", "| still cut before it:", missed.join(" ") || "none", "|", MISSING.length ? `NO RECORDING: ${MISSING.join(" ")}` : "every line has its take");
const fm = pcm(FULLP), xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp), rf = pcm(rest), allv = pcm(`${TMP}/vo.wav`), kmus = pcm(mixdown("mus-l", "solo-l"), KW);
console.log("line: dB over all the rest (1-4 kHz) / carve / voice over the music (loudness) / gain the music got:", HAVE.map((id) => `${id} ${M[id].toFixed(1)}/${EXTRA[id].toFixed(0)}/${(over(kvo, id) - over(kmus, id)).toFixed(1)}/${MG[id].toFixed(1)}`).join("  "));
console.log("under 6 dB:", HAVE.filter((id) => M[id] < 6).join(" ") || "none", "| treble shelf:", Object.entries(DULL).map(([a, v]) => `${a} ${v}`).join(" ") || "none", "| voices alone:", HAVE.map((id) => `${id} ${(over(allv, id) + gain).toFixed(1)}`).join(" "));
console.log("words less than 2 dB over the rest:", HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b]) => [`${id} ${w}`, rms(xv, a, b) - rms(xr, a, b)])).filter((r) => r[1] < 2).map(([w, d]) => `${w} ${d.toFixed(1)}`).join("  ") || "none");
console.log("per shot, rms/peak of the mix | rms/peak without voices | music alone:", TJ.shots.map((s) => `${s.shot}: ${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)} | ${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)} | ${(rms(kmus, s.t0, s.t1) + gain).toFixed(0)}`).join("   "));
{ const W = (w) => { let lo = [0, 0], t = 0; for (; t + w <= DUR + 1e-6; t += 0.1) { const v = rms(kmus, t, t + w) + gain - 0.7; if (v < lo[1]) lo = [t, v]; } return `${lo[1].toFixed(1)} at ${lo[0].toFixed(1)}-${(lo[0] + w).toFixed(1)}`; }; console.log(`the music at its quietest (LUFS): short-term 3 s ${W(3)} | 1 s ${W(1)} | 0.4 s ${W(0.4)}`); }
console.log(`first 3 s: ${rms(fm, 0, 3).toFixed(1)} dB, whole film ${rms(fm, 0, DUR).toFixed(1)} dB; without voices ${(rms(rf, 0, 3) + gain).toFixed(1)} / ${(rms(rf, 0, DUR) + gain).toFixed(1)}; first 0.1 s ${rms(fm, 0, 0.1).toFixed(1)}; last 0.5 s ${rms(fm, DUR - 0.5, DUR).toFixed(1)}, last 1.5 s ${rms(fm, DUR - 1.5, DUR).toFixed(1)}`);
const HZ = 44100, SX = {}, sx = (b) => (SX[b] ??= pcm(`${TMP}/${b}.wav`, b === "re" ? ["-af", "highpass=f=120"] : [], HZ)), env = (a, t, n = 132) => { let s = 0; const i0 = Math.round(t * HZ); for (let i = i0; i < i0 + n; i++) s += (a[i] ?? 0) ** 2; return Math.sqrt(s / n); };
const onset = (a, t, w = 0.03) => { let top = 0; for (let d = -w; d <= w; d += 0.001) top = Math.max(top, env(a, t + d)); const G = []; for (let d = -w; d <= w; d += 0.001) G.push([d, env(a, t + d) - env(a, t + d - 0.004)]); const best = Math.max(...G.map((g) => g[1])), k0 = G.findIndex((g) => g[1] > 0.5 * best), at_ = G.slice(k0, k0 + 5).reduce((x, y) => (y[1] > x[1] ? y : x))[0]; return [Math.round(at_ * 1000) + 1, Math.round(dB(top) + gain)]; };
const ho = HITS.filter((h) => !["stop", "slow"].includes(h[2])).map(([n, t, b]) => [n, t, ...onset(sx(b), t)]); console.log("hits: name@cue steepest rise ms (level dB):", ho.map(([n, t, d, l]) => `${n}@${t.toFixed(2)} ${d}(${l})`).join("  ")); console.log("hits over 15 ms:", ho.filter((h) => Math.abs(h[2]) > 15).map((h) => h[0]).join(", ") || "none", "| hits under -45 dB:", ho.filter((h) => h[3] < -45).map((h) => h[0]).join(", ") || "none");

{ const L = [], sh = (t) => TJ.shots.find((s) => t < s.t1 - 1e-6)?.shot; for (let t = 0; t < DUR - 0.08; t += 0.02) L.push([t, rms(fm, t, t + 0.08)]); L.sort((a, b) => b[1] - a[1]); const top = []; for (const [t, v] of L) if (top.every(([u]) => Math.abs(u - t) > 0.6)) { top.push([t, v]); if (top.length === 12) break; } console.log("the twelve loudest places (80 ms):", top.map(([t, v]) => `${t.toFixed(2)} (shot ${sh(t)}) ${v.toFixed(1)}`).join("  ")); }
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join(" ")).join("\n"));
