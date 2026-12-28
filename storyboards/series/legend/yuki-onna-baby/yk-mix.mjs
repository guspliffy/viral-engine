// Sound mix for Yuki-onna "Hold my baby": voices + his hum + the score (sound/score.py) + real effects and wind -> mix at the board's 1x clock, stereo.
// REBUILD after a new timing, from the repo root, nothing typed by hand:
//   python3 storyboards/series/legend/yuki-onna-baby/make-timing.py                       # takes -> out/legend-yk/vo + timing.json
//   nice -n 19 python3 storyboards/series/legend/yuki-onna-baby/sound/score.py            # timing.json -> sound/{orch,koto,pulse,solo}.ogg + score.json (its header: the CC0 instruments in out/instruments/)
//   nice -n 19 node storyboards/series/legend/yuki-onna-baby/yk-mix.mjs [out.wav]         # -> /mnt/project-files/videos/folklore-legend/yuki-onna-baby/sound/mix-1x.wav; prints the checks; TABLE=1 prints every sound
// Every position comes from timing.json (shots, framings, cues, words). A line without a recording (draft, or no wav) is left out and named. The extra "Papa" takes are read from out/legend-yk/kids if they are there.
// About 2 min. REUSE=1 keeps the stems of the last run (only after a change behind them), LAP=1 prints the times.
// TEST ONLY: VO=<dir> and KIDS=<dir> read other takes (stand-ins for lines that are not read yet).
// Recordings: sound/fx (cut by sound/cuts.py, all CC0, listed there) and the shelf (CC0 recordings of FSD50K; a few generated effects of our own, assets/sfx/ai).
// Buses: vo | live (breath, room) | mus (orch, koto, pulse) | solo (hum, the joke pluck, the one note) | re (effects) | bed (wind). HOLES cut within 8 ms. Under each line the band 0.9 to 5 kHz of everything else steps back by as much as THIS line needs (measured) until the line is 6 dB over all the rest (1 to 4 kHz); the hum is held 14 dB under the words.
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness (LUFS), all measured.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), SC = J("sound/score.json"), FI = J("sound/fx.json"), Q = TJ.cues;
if (JSON.stringify(SC.cues) !== JSON.stringify(Q) || Math.abs(SC.end - TJ.end) > 1e-6) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/yuki-onna-baby/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TEST = process.env.VO, TMP = "out/legend-yk/mix", VO = TEST ?? "out/legend-yk/vo", KIDS = process.env.KIDS ?? "out/legend-yk/kids"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, BLACK = TJ.black, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => { const f = SH[n].framings?.find((f) => f[0] === k); if (!f) throw new Error(`shot ${n}: no framing ${k}`); return f[1] + s; };
const V0 = (id, s = 0) => TJ.lines[id].voiced[0][0] + s, VE = (id, s = 0) => TJ.lines[id].voEnd + s;
const FX = (n) => `${D}sound/fx/${n}.ogg`;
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
const TAKE = (id) => `${VO}/${id}.wav`, HAVE = ORDER.filter((id) => (TEST || !(TJ.draft ?? []).includes(id)) && existsSync(TAKE(id))), MISSING = ORDER.filter((id) => !HAVE.includes(id));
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

// ---- voices: N, Y, K close, full, equally loud. The mother gets no effect. Hana from the hill: a bit far, outdoors, every word clear; 19 near, dry, no room at all
const FULL = "equalizer=f=300:t=o:w=1.4:g=1.2,equalizer=f=2800:t=o:w=1.4:g=1.5,", EQ = { N: FULL, Y: FULL, K: FULL, H: FULL };
const HILL = "highpass=f=330,lowpass=f=6000,equalizer=f=2600:t=o:w=1.5:g=2.5,aecho=1:0.9:97|181|263:0.16|0.09|0.05,";
const VFX = { L14: HILL, L16: HILL, L19: "", L28: "highpass=f=180,lowpass=f=5200," }, VLV = { L14: -20, L16: -20, L28: -20, L20: -21 };
const lufs = (file, pre) => { const k = `I|${stamp(file)}|${pre}`; if (lv.has(k)) return lv.get(k); const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `aformat=channel_layouts=mono,${pre}apad=pad_dur=0.5,ebur128`, "-f", "null", "-"], { encoding: "utf8" }).stderr, v = parseFloat(e.slice(e.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)[1]); lv.set(k, v); return v; };
const voice = (p, t, pre, I, post = "", pan = 0) => add(p, t, `${pre}volume=${(I - lufs(p, pre)).toFixed(2)}dB,${post}alimiter=limit=0.9:level=false`, pan);
for (const id of HAVE) voice(TAKE(id), LINE[id].at, `highpass=f=75,${VFX[id] ?? EQ[LINE[id].spk] ?? FULL}`, (VLV[id] ?? -19) - (LINE[id].end - LINE[id].at < 0.6 ? 1.6 : 0));   // a single short word reads louder than a sentence at the same LUFS
// 19: Hana's voice many times: 8 layers, each a little late and within 40 cents, spread, swelling
let layers = 0;
if (HAVE.includes("L20")) {
  const extra = existsSync(KIDS) ? readdirSync(KIDS).filter((n) => /^L(20|402|419).*\.wav$/.test(n)).sort().map((n) => `${KIDS}/${n}`) : [], pool = [TAKE("L20"), ...extra];
  [[0.09, -31, -0.85], [0.17, 22, 0.8], [0.05, 37, -0.45], [0.26, -16, 0.5], [0.33, 12, -0.7], [0.13, -38, 0.3], [0.41, 29, 0.9], [0.22, -24, -0.25]].forEach(([late_, cents, pan], i) => {
    const r = Math.pow(2, cents / 1200), t = LINE.L20.at + late_; voice(pool[(i + 1) % pool.length], t, `highpass=f=150,asetrate=${Math.round(44100 * r)},aresample=44100,`, -29 + 0.9 * i, `volume='0.45+0.55*clip(t/1.3,0,1)':eval=frame,`, pan); layers++; });
}

const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const under = (dip, rel = 0.2) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => { const s = Math.max(0, a - 0.14); return `min(clip((t-${s.toFixed(3)})/0.12,0,1),clip((${(b + rel + 0.02).toFixed(3)}-t)/${rel},0,1))`; }).join("+")}))`;

// ---- the score
BUS = "mus"; for (const [k, dip] of [["orch", 4], ["koto", 2], ["pulse", 3]]) add(`${D}sound/${k}.ogg`, 0, `volume='${(1 / SC.scale[k]).toFixed(4)}*max(${under(dip)},between(t,${(Math.min(Q.break10, V0("L10")) - 0.03).toFixed(3)},${(Q.break10 + 0.35).toFixed(3)}))':eval=frame`, "st");
// his hum, the joke pluck, the one note: held 14 dB under any words (measured below, hum dip)
BUS = "solo"; add(`${D}sound/solo.ogg`, 0, `volume=${(1 / SC.scale.solo).toFixed(4)}`, "st");
const to = (b) => { BUS = b; }; to("re");
const src = (id, take) => id.startsWith("fx:") ? { file: FX(id.slice(3)), skip: 0, hit: FI[id.slice(3)].hit, sec: FI[id.slice(3)].sec } : shelf(id, take);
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
const HITS = [], hit = (name, t) => HITS.push([name, t]);
// deterministic scatter
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const step = (i, t, db, { r = 1, pre = "", len = 0.45, p = 0, on = false } = {}) => one(`fx:step-${1 + (((i % 12) + 12) % 12)}`, t, db, len, { pre: (r !== 1 ? rate(r) : "") + pre, p, on, fo: 0.08 });
const splinter = (i, t, db, o = {}) => one(`fx:splinter-${1 + (i % 5)}`, t, db, o.len ?? 0.55, { pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, fo: 0.1 });
const lake = (i, t, db, len = 1.6, o = {}) => one(`fx:lake-${i}`, t, db, len, { pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, fo: o.fo ?? 0.5, stop: o.stop ?? 0 });
const cloth = (t, db, len = 0.5, o = {}) => one(o.id ?? "leather-rub", t, db, len, { on: true, fi: 0.03, pre: (o.r ? rate(o.r) : "") + (o.pre ?? "highpass=f=180,"), p: o.p ?? 0, fo: Math.min(0.2, len / 2), stop: o.stop ?? 0 });
const straw = (i, t, db, len = 0.6, o = {}) => one(`fx:straw-${1 + (i % 3)}`, t, db, len, { on: true, fi: 0.02, pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, fo: 0.15 });
// a soft sound (cloth, a dry crack) placed by ITS OWN steepest rise inside the slice that starts at `from`: that falls on t
const riseIn = (file, from, pre) => { const k = `R|${stamp(file)}|${from}|${pre}`; if (lv.has(k)) return lv.get(k);
  const b = execFileSync("ffmpeg", ["-v", "error", "-ss", String(from), "-i", file, "-af", `${pre}atrim=0:0.45,highpass=f=200`, "-ac", "1", "-ar", "44100", "-f", "f32le", "-"], { maxBuffer: 1 << 24 }), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  const env = (i) => { let s = 0; for (let j = Math.max(0, i); j < i + 132 && j < x.length; j++) s += x[j] * x[j]; return Math.sqrt(s / 132); };
  let best = 0, at = 0; for (let i = 0; i < x.length - 132; i += 44) { const g = env(i) - env(i - 176); if (g > best) { best = g; at = i; } } lv.set(k, at / 44100); return at / 44100; };
const sharp = (id, t, db, len, { take = 0, from = 0, r = 0, pre = "", p = 0, fo = 0.15 } = {}) => { const file = src(id, take).file, pr = (r ? rate(r) : "") + pre, w = riseIn(file, from, pr), m = level(file, pr, from, len * (r || 1));
  add(file, t - w - 0.001, `atrim=start=${from},asetpts=PTS-STARTPTS,${pr}atrim=0:${(len + w).toFixed(3)},afade=t=in:d=0.004,afade=t=out:st=${(len + w - Math.min(fo, len)).toFixed(3)}:d=${Math.min(fo, len).toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`, p); rows.push([id, t.toFixed(2), `${db}`]); };
// Kenji breathing (bus live)
const breath = (id, t, db, len, { take = 0, pre = "", p = 0, fo = 0.2, r = 0, stop = 0 } = {}) => { const b = BUS; to("live"); one(id, t, db, len, { take, on: true, pre: (r ? rate(r) : "") + "highpass=f=200," + pre, fi: 0.04, p, fo, stop }); to(b); };
// wind: one stretch of the bed bus
const wind = (a, b, db, o = {}) => { const k = BUS; to("bed"); bed(o.src ?? STORM, a, b, db, { fi: 0.12, fo: 0.12, ...o }); to(k); };
const STORM = [["fx:storm-1", 0], ["fx:storm-2", 0], ["fx:storm-3", 0]], HOWL = [["wind-howl", 0], ["wind-howl", 1], ["wind-howl", 2]], AIR = [["wind-window", 0], ["wind-howl", 2]];
const suck = (t, db, len) => { const s = shelf("wind-gust"); add(s.file, t - len, `atrim=0:${(len + 0.1).toFixed(3)},areverse,atrim=0:${len.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=${(len * 0.6).toFixed(3)},afade=t=out:st=${(len - 0.008).toFixed(3)}:d=0.008,volume=${(db - level(s.file, "").peak).toFixed(2)}dB`); rows.push(["suck wind-gust", t.toFixed(2), `${db}`]); };

// ==== 1: second 0.00 LOUD: storm (the very place in the recording that the film's last half second leads into), a gust, the baby
const OPEN_AT = 2.0, TAIL = 0.45, storm0 = FX("storm-1"), m0 = level(storm0, "", OPEN_AT, 3.0), G0 = -16 - m0.mean;
to("bed"); add(storm0, 0, `atrim=start=${OPEN_AT}:duration=${(S(2) + 0.15).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=out:st=${(S(2) - 0.1).toFixed(3)}:d=0.25,volume=${G0.toFixed(2)}dB,alimiter=limit=0.6:level=false`);
to("live"); add(storm0, DUR - TAIL, `atrim=start=${(OPEN_AT - TAIL).toFixed(3)}:duration=${TAIL},asetpts=PTS-STARTPTS,afade=t=in:d=${TAIL}:curve=qsin,volume=${G0.toFixed(2)}dB,alimiter=limit=0.6:level=false`); to("re");
wind(0, S(2) + 0.1, -22, { src: HOWL, fi: 0.006 }); one("wind-gust", 0.03, -10, 2.0, { on: true, fo: 1.0, p: -0.3 });
one("fx:whimper-1", S(1, 0.5), -12, 0.75, { on: true, p: 0.2 }); one("fx:whimper-2", VE("L01", 0.12), -15, 0.75, { on: true, stop: S(2, 0.3), p: 0.2 });
// ==== 2: ice creaks slowly, wind
wind(S(2), S(4), -31, { pre: "lowpass=f=3500,", fi: 0.25 });
lake(6, S(2, 0.3), -17, 1.8, { r: 0.7, pre: "lowpass=f=4000,", p: -0.3 }); lake(7, S(2, 1.25), -20, 1.0, { r: 0.8, p: 0.35, stop: S(3, 0.2) }); splinter(3, S(2, 0.85), -22, { r: 0.7, p: 0.1 });
// ==== 3: one dull deep blow into snow; three slow steps, each one freezing
step(5, Q.hit3, -10, { r: 0.62, pre: "lowpass=f=1800,equalizer=f=220:t=o:w=1.4:g=5,", len: 0.8 }); hit("hit3", Q.hit3);
Q.feet3.forEach((t, i) => { step(i * 2, t, -11 + i, { r: 0.85, p: -0.3 + 0.2 * i }); splinter(3 + (i % 2), t + 0.11, -17 + i, { pre: "highpass=f=2000,", p: -0.3 + 0.2 * i, len: 0.4 }); });
// ==== 4: her neck: three cracks, dry and close, each a bit further; then the lantern, his breath
wind(S(4), S(5) + 0.1, -28);
Q.neck4.forEach((t, i) => { sharp(`fx:splinter-${[1, 2, 1][i]}`, t, -3 - 4.5 * i, 0.3, { from: [0, 0, 0][i], r: [1, 1, 0.85][i], pre: i ? `lowpass=f=${9000 - 3000 * i},` : "", p: 0.12 * i }); one("bone-crack", t, -6 - 4.5 * i, 0.35, { take: i % 2, pre: i ? `lowpass=f=${6000 - 1800 * i},` : "", fo: 0.1, p: 0.12 * i }); hit(`neck4.${i + 1}`, t); });
{ const b = F(4, "B"); [0.15, 0.7, 1.45, 2.1].forEach((d, i) => { if (b + d < S(5) - 0.3) one("re-paper-flutter", b + d, -25 + (i % 2) * 3, 0.45, { on: true, pre: "lowpass=f=3500,", fi: 0.05, fo: 0.2, p: 0.35 }); }); breath("sigh-man", b + 0.25, -20, 1.1, { take: 1, pre: "lowpass=f=5000,", p: 0.25 }); breath("breath-slow", b + 1.5, -24, S(5) - b - 1.6, { p: 0.25 }); }
// ==== 5: the gust sucks and stops dead: she stands nearer; small bare feet run past, nobody there
wind(S(5), Q.gust5[1] - 0.45, -27); suck(Q.gust5[1], -6, 0.95); hit("gust5 stops", Q.gust5[1]); splinter(0, Q.gust5[1] + 0.22, -14, { len: 0.3 }); lake(2, Q.gust5[1] + 0.23, -16, 0.9);
wind(Q.gust5[1] + 0.12, S(6), -33, { fi: 0.6 });
{ const P = Q.prints5; P.forEach((t, i) => { const p = -0.9 + 1.8 * i / Math.max(1, P.length - 1); step(i, t, -8 - (i % 3) * 2, { r: 1.45 + 0.12 * (i % 3), pre: "highpass=f=350,", len: 0.2, p }); step(i + 5, t + 0.11, -15, { r: 1.65, pre: "highpass=f=500,", len: 0.18, p: p - 0.15, on: true }); }); hit("prints5", P[0]);
  for (let t = P.at(-1) + 0.22, i = 0; t < Q.fist5 - 0.2; t += 0.19, i++) step(i + 3, t, -16 - 2 * i, { r: 1.6, pre: "highpass=f=450,", len: 0.18, p: 0.9 }); }
// ==== 6: the baby whimpers close, her cloth creaks frozen
wind(S(6), S(7), -35, { pre: "lowpass=f=2500,", fi: 0.3 });
Q.hand6.forEach((t, i) => one(`fx:whimper-${3 + i}`, t, -9, 0.95, { on: true, p: 0.15 }));
cloth(S(6, 0.2), -19, 0.8, { r: 0.75, p: -0.2 }); splinter(2, S(6, 0.45), -20, { r: 0.7, p: -0.2 }); cloth(Q.hand6[1] - 0.45, -21, 0.6, { r: 0.7, p: 0.1 }); splinter(4, Q.hand6[1] - 0.25, -23, { r: 0.6, p: -0.1 });
// ==== 7: the lantern set down in snow; the blade out of its wood; steel on teeth
wind(S(7), S(8), -31);
step(2, Q.down7, -11, { r: 0.9, len: 0.4, p: -0.25 }); one("metal-clank", Q.down7 + 0.05, -24, 0.35, { pre: "lowpass=f=3000,", fo: 0.2, p: -0.25 }); hit("down7", Q.down7);
one("knife-draw", Q.draw7, -9, 1.1, { fo: 0.3, p: 0.15 }); hit("draw7", Q.draw7);
one("cg-iron-ting", Q.teeth7, -15, 0.28, { pre: rate(1.25) + "highpass=f=1500,", fo: 0.2 }); one("metal-scrape", Q.teeth7 + 0.07, -17, 0.45, { take: 1, on: true, pre: rate(1.5) + "highpass=f=2000,", fo: 0.1 }); splinter(2, Q.teeth7 + 0.02, -22, { pre: "highpass=f=2500,", len: 0.15 }); hit("teeth7", Q.teeth7);
breath("breath-slow", S(7, 0.2), -23, Q.draw7 - S(7) - 0.3, { take: 1, p: 0.15 }); breath("breath-heavy", Q.teeth7 + 0.55, -18, 1.3, { take: 1, p: 0.1, stop: S(8) });
// ==== 8: the stiff quilt handed over; then three crunches, each much deeper, longer and heavier; his breath presses
wind(S(8), Q.still9, -30, { fo: 0.008 });
Q.give8.forEach((t, i) => { cloth(t, -12 - 2 * i, 0.7, { id: "cloth-flap", r: 0.7, pre: "lowpass=f=4000," }); straw(i, t + 0.05, -18, 0.5, { r: 0.8 }); });
const BELLY = "equalizer=f=250:t=o:w=1.5:g=7,", DENSE = "equalizer=f=210:t=o:w=1:g=6,acompressor=threshold=-32dB:ratio=8:attack=3:release=200:makeup=2,";
Q.sink8.forEach((t, k) => { const r = [0.82, 0.7, 0.62][k], db = [-12, -9.5, -1.5][k], len = [0.6, 0.95, 1.5][k], d = k === 2 ? DENSE : "";
  step(4 + k, t, db, { r, pre: BELLY + d, len }); step(9 + k, t + 0.09 + 0.05 * k, db - 4, { r: r * 1.15, pre: BELLY + d, len: len * 0.8, on: true, p: -0.15 });
  if (k) step(1 + k, t + 0.26 + 0.08 * k, db - 6, { r: r * 0.85, pre: BELLY + "lowpass=f=2500,", len: len * 0.9, on: true, p: 0.2 });
  if (k === 2) { straw(1, t + 0.15, -9, 1.3, { r: 0.55, pre: BELLY }); cloth(t + 0.3, -13, 1.2, { r: 0.5, pre: "highpass=f=120," + BELLY }); }
  hit(`sink8.${k + 1}`, t); });
Q.creep8.forEach((t, i) => { step(2 + i, t, -13 + i, { r: 0.6, len: 0.6, pre: "lowpass=f=2600," }); splinter(3 + i, t + 0.05, -24, { len: 0.4 }); });   // she is nearer, he is deeper
cloth(Q.strain8, -14, 0.9, { r: 0.6 }); straw(2, Q.strain8 + 0.3, -17, 0.7, { r: 0.7 });
breath("breath-slow", S(8, 0.3), -23, Q.sink8[0] - S(8) - 0.4, { p: 0.1 }); Q.sink8.forEach((t, k) => breath("breath-heavy", t + 0.28, -17 + 2 * k, k < 2 ? 0.55 : 1.6, { take: 1, r: 0.95 - 0.05 * k, p: 0.1 })); breath("breath-panic", Q.strain8 + 0.25, -20, Math.max(0.3, Q.sink8[2] - Q.strain8 - 0.35), { r: 0.85, p: 0.1 });
for (let t = Q.sink8[2] + 1.7; t < Q.touch9 - 1.0; t += 0.95) breath("breath-heavy", t, -19, 0.8, { take: 1, r: 0.88, p: 0.1 });
// ==== 9: steel laid on cloth; EVERYTHING STOPS, also the wind; only his breath through the teeth
sharp("metal-scrape", Q.touch9, -13, 0.25, { from: 0.12, r: 0.8 });  hit("touch9", Q.touch9);
{ let i = 0; for (let t = Q.still9 + 0.45; t < Q.dim10[0] - 0.5; t += 1.15, i++) { breath("hiss-mouth", t, -23 - (i % 2) * 2, 0.6, { take: 1, pre: "lowpass=f=6000," }); breath("breath-slow", t + 0.55, -27, 0.55, { take: 1 }); } }
// ==== 10: the wind comes back from below, ice ticks; her face bursts; storm roar out of her open mouth
const hitAt = Math.min(Q.break10, V0("L10", -0.006));
wind(Q.dim10[0], Q.dim10[1], -38, { pre: "lowpass=f=500,", fi: 0.25, fo: 0.1 }); wind(Q.dim10[1] - 0.1, hitAt, -30, { pre: "lowpass=f=1600,", fi: 0.05, fo: 0.008 });
[0.05, 0.2, 0.32, 0.41, 0.47].forEach((d, i) => { if (Q.dim10[0] + d < hitAt - 0.05) splinter(2 + (i % 2), Q.dim10[0] + d, -24 + 2 * i, { len: 0.12, pre: "highpass=f=1500,", p: (i % 2 ? 0.4 : -0.4) }); });
one("fx:splinter-2", Q.crack10, -9, 0.22, { fo: 0.08 }); hit("crack10", Q.crack10);
[[1, 0, 1.2, 0], [2, -2, 0.85, -0.5], [3, -3, 1.1, 0.5], [4, -4, 1.2, 0.2]].forEach(([k, db, len, p]) => one(`fx:shatter-${k}`, hitAt + 0.004 * (k - 1), db + 1, len, { pre: "highpass=f=120,", p, fo: 0.3 }));
lake(3, hitAt, 0, 2.0, { p: -0.2 }); one("gong-low", hitAt, -2, 2.6, { fo: 1.2 }); one("jg-taiko", hitAt, -2, 1.2, { fo: 0.7 }); lake(4, hitAt + 0.01, -5, 2.2, { r: 0.8, p: 0.2 }); hit("break10", hitAt);
wind(hitAt + 0.02, hitAt + 0.8, -9, { src: HOWL, fi: 0.02, fo: 0.4 }); wind(hitAt + 0.01, hitAt + 0.8, -11, { fi: 0.01, fo: 0.4 }); wind(hitAt + 0.3, S(11) + 0.15, -16, { src: HOWL, fi: 0.3, fo: 0.3 }); wind(hitAt + 0.1, S(11) + 0.15, -19, { fi: 0.35, fo: 0.3 }); one("sigh-ghost", hitAt + 0.25, -12, 2.2, { take: 2, on: true, pre: rate(0.6) + "lowpass=f=2500,", fi: 0.2, fo: 0.8 });
[0.55, 1.0, 1.7, 2.4].forEach((d, i) => splinter(i, hitAt + d, -15 - i, { p: (i % 2 ? 0.6 : -0.6) }));
// ==== 11: single small snow steps, each one placed, closer; dozens; all stop on ONE step
wind(S(11), S(12), -36, { pre: "lowpass=f=2500,", fi: 0.4 });
step(0, Q.child11, -19, { r: 1.3, pre: "lowpass=f=4000,", p: -0.4 }); hit("child11", Q.child11);
Q.four11.forEach((t, i) => step(i + 1, t, -17 + 3 * i, { r: 1.3, pre: `lowpass=f=${4500 + 2000 * i},`, len: 0.24, p: [-0.6, 0.55, -0.3, 0.2][i] })); hit("four11", Q.four11[3]);
{ const a = Q.many11, z = Q.ring12; for (let t = a, i = 0; t < z - 0.28; t += 0.11 - 0.06 * (t - a) / (z - a), i++) step(Math.floor(rnd() * 12), t + 0.03 * rnd(), -19 + 8 * (t - a) / (z - a) - 4 * rnd(), { r: 1.25 + 0.4 * rnd(), len: 0.2, p: -0.9 + 1.8 * rnd() });
  [[2, -4, 1.1, 0], [7, -7, 1.3, -0.7], [4, -7, 1.2, 0.7]].forEach(([k, db, r, p]) => step(k, z, db, { r, len: 0.4, p })); hit("ring12 one step", z); }
// ==== 12: the wind goes round them, nearly quiet; the hum; cloth, a tiny hand
wind(S(12) + 0.25, S(13), -46, { pre: "lowpass=f=1400,", p: "0.8*sin(t*1.1)", fi: 0.5 });
sharp("leather-rub", Q.close12, -21, 0.6, { from: 0.36, r: 0.85 }); one("hand-pat", Q.close12 + 0.25, -25, 0.3, { pre: rate(1.25) + "lowpass=f=3000,", p: 0.1 }); hit("close12", Q.close12);
// ==== 13: he throws his head round; far wind on a hill
cloth(Q.whip13[0], -13, 0.35, { id: "cloth-flap", r: 1.2 }); one("tk-bolo-swing", Q.whip13[0] + 0.05, -20, 0.3, { pre: rate(0.7) });
wind(Q.hill13, S(14), -34, { src: AIR, pre: "highpass=f=250,lowpass=f=2200,", fi: 0.1 });
// ==== 14: the knife falls, spinning; the blade into snow; the heaviest sinking; the cloth grows, stitches tear one by one
wind(S(14), S(17), -31);
{ const [a, z] = Q.knife14; [0, 0.3, 0.55].forEach((u, i) => one("tk-bolo-swing", a + u * (z - a), -15 + i, 0.3, { pre: rate(1.25 - 0.12 * i), p: -0.3 + 0.3 * i })); one("cg-iron-ting", a + 0.06, -20, 0.4, { pre: rate(1.1), fo: 0.3 }); }
step(3, Q.land14, -9, { r: 1.2, pre: "highpass=f=400,", len: 0.3 }); one("metal-scrape", Q.land14, -12, 0.3, { take: 2, pre: rate(1.3) + "highpass=f=1200,", fo: 0.1 }); hit("land14", Q.land14);
{ const t = Q.sink14 + 0.06; step(6, t, -2.5, { r: 0.6, pre: BELLY + DENSE, len: 1.6 }); step(10, t + 0.14, -3, { r: 0.72, pre: BELLY + DENSE, len: 1.3, on: true, p: -0.2 }); step(8, t + 0.4, -8, { r: 0.42, pre: BELLY + "lowpass=f=2200,", len: 1.4, on: true, p: 0.2 }); straw(0, t + 0.1, -10, 1.4, { r: 0.55, pre: BELLY }); hit("sink14", t); }
breath("breath-heavy", Q.sink14 + 0.4, -18, 1.4, { take: 1, r: 0.9 });
cloth(Q.grow14[0] + 0.12, -13, Q.grow14[1] - Q.grow14[0] + 0.3, { r: 0.6 });
{ const [a, z] = Q.grow14; for (let i = 0; i < 6; i++) { const t = a + 0.006 + (z - a) * [0, 0.24, 0.43, 0.6, 0.74, 0.86][i]; sharp("cloth-tear", t, -11 + i * 0.8, 0.09, { take: i % 3, from: [0.32, 0.24, 0.26][i % 3], r: 1.1 + 0.05 * i, pre: "highpass=f=600,", fo: 0.04, p: i % 2 ? 0.3 : -0.3 }); } hit("grow14", a); }
// ==== 15: long cold hands on cloth, ice ticks
Q.over15.forEach((t, i) => { cloth(t, -16, 0.9, { r: 0.7, p: i ? 0.3 : -0.3 }); splinter(2 + i, t + 0.3, -20, { len: 0.2, pre: "highpass=f=1800,", p: i ? 0.3 : -0.3 }); });
for (let t = Q.over15[1] + 0.9, i = 0; t < S(16) - 0.2; t += 0.45 + 0.2 * rnd(), i++) splinter(2 + (i % 2), t, -24 + i, { len: 0.14, pre: "highpass=f=1800,", p: i % 2 ? 0.5 : -0.5 });
// ==== 16: a real baby screams; under his words it goes down; laid in soft snow; EVERYTHING breaks off
{ const [a, b] = Q.scream16, z = Q.lay16[1], down = `volume='1-0.6*clip((t-${(V0("L18") - 0.1 - a).toFixed(3)})/0.15,0,1)':eval=frame,`;
  one("fx:scream-1", a + 0.02, -5, 1.95, { pre: down, stop: z, fo: 0.15, p: 0.15 }); hit("scream16", a + 0.02); one("fx:scream-2", b, -15, 2.1, { pre: "lowpass=f=5000,", stop: z, fo: 0.2, p: 0.15 });
  sharp("fx:step-7", Q.lay16[0], -12, 0.6, { r: 0.75, pre: "lowpass=f=3000," }); cloth(Q.lay16[0] + 0.12, -20, 0.5, { r: 0.8, stop: z }); hit("lay16", Q.lay16[0]); }
breath("breath-panic", S(16, 0.1), -22, Q.lay16[1] - S(16) - 0.15, { r: 0.9, p: -0.2 }); breath("sigh-man", Q.lay16[1] + 0.38, -22, S(17) - Q.lay16[1] - 0.4, { take: 2 });
wind(Q.lay16[1] + 0.3, S(17), -40, { fi: 0.4, pre: "lowpass=f=2000," });
// ==== 17: he runs: steps, breath, straw cape; many small necks turn: one ice crack all together
wind(S(17), S(18), -30, { fi: 0.01 });
Q.steps17.forEach((t, i) => { if (t > S(18) - 0.1) return; step(i, t, -14 - (i % 2) * 2, { r: 1.05 + 0.05 * (i % 3), len: 0.26, p: i % 2 ? 0.2 : -0.2 }); straw(i, t + 0.12, -20, 0.2, { p: i % 2 ? -0.3 : 0.3 }); }); hit("steps17", Q.steps17[0]);
breath("breath-panic", S(17, 0.05), -17, S(18) - S(17) - 0.1, { take: 1 });
[[0, -0.9, 1], [1, 0.9, 1.15], [3, -0.4, 0.85], [4, 0.45, 1.25]].forEach(([k, p, r], i) => splinter(k, Q.heads17, -11 - i, { p, r, len: 0.4 })); one("bone-crack", Q.heads17, -17, 0.3, { take: 1 }); hit("heads17", Q.heads17);
// ==== 18: drum gone: snow falls off cloth; a small mouth cracks open
wind(S(18), S(19), -38, { pre: "lowpass=f=1800,", fi: 0.05 });
{ const [a, b] = Q.turn18; sharp("cloth-flap", a, -13, b - a + 0.2, { from: 0.76, r: 0.75 }); [0.12, 0.3, 0.45, 0.66].forEach((d, i) => step(i, a + d, -22 - i, { r: 1.5, pre: "highpass=f=1500,", len: 0.2, on: true, p: 0.2 })); hit("turn18", a); }
splinter(1, Q.open18, -9, { r: 0.8, len: 0.4 }); one("fx:splinter-4", Q.open18 + 0.09, -15, 0.3, { pre: rate(0.6) }); one("eat-wet", Q.open18 + 0.03, -19, 0.35, { on: true, pre: "highpass=f=300,lowpass=f=5000,", fo: 0.1 }); hit("open18", Q.open18);
// ==== 19: the many voices, wind; at her look: steps
wind(S(19), S(20), -29, { fi: 0.6 }); wind(S(19), S(20), -34, { src: HOWL, fi: 0.8, pre: "highpass=f=200," });
[0, 0.42, 0.9, 1.5].forEach((d, i) => step(i + 2, Q.look19 + d, -13 - i, { r: 0.9, p: 0.3 - 0.2 * i }));
// ==== 20: quiet wind; cloth; the one note
wind(S(20), S(21), -40, { pre: "lowpass=f=1500,", fi: 0.4, fo: 0.05 });
sharp("leather-rub", Q.move20, -20, 0.7, { from: 0.82, r: 0.7, p: -0.2 }); hit("move20", Q.move20); cloth(Q.out20[0], -23, 0.8, { r: 0.9 }); step(1, Q.out20[0] + 0.2, -28, { r: 1.2, pre: "lowpass=f=3000,", on: true });
breath("breath-slow", S(20, 0.3), -27, 1.3, { take: 1 });
// ==== 21: SILENCE: only the faintest snow air; wool and leather of a fist
wind(S(21) - 0.02, S(22), -58, { pre: "highpass=f=1200,lowpass=f=5000,", fi: 0.02 });
sharp("leather-rub", Q.open21[0], -20, 0.55, { from: 1.14, r: 0.85 }); cloth(Q.open21[1] - 0.15, -23, 0.35, { id: "cloth-flap", r: 1.3 }); hit("open21", Q.open21[0]); breath("breath-slow", S(21, 0.9), -31, 0.9, { take: 1 });
// ==== 22: her cloth, ice, slow; many small steps close in behind her
wind(S(22), S(23), -33, { fi: 0.3 });
cloth(S(22, 0.1), -17, 1.0, { r: 0.65 }); lake(6, S(22, 0.5), -18, 1.6, { r: 0.75 }); splinter(3, S(22, 1.7), -20, { r: 0.8, p: -0.3 }); cloth(S(22, 1.8), -21, 0.9, { r: 0.6 });
{ const a = Q.walk22[0] + 0.45, z = S(23) + 0.6; for (let t = a, i = 0; t < z; t += 0.2 - 0.09 * (t - a) / (z - a), i++) step(Math.floor(rnd() * 12), t + 0.04 * rnd(), -23 + 8 * (t - a) / (z - a) - 4 * rnd(), { r: 1.3 + 0.35 * rnd(), len: 0.2, p: -0.8 + 1.6 * rnd() }); hit("walk22", Q.walk22[0] + 0.1); }
step(5, Q.walk22[0] + 0.1, -10, { r: 0.8, len: 0.5 });
// ==== 23: the wind grows; it moves on
wind(S(23), S(24), -26, { fi: 0.5, fo: 0.2 }); wind(S(23) + 1.0, S(24), -27, { src: HOWL, fi: 1.6, fo: 0.2 });
for (let t = Q.reach23 + 0.3, i = 0; t < S(24) - 0.4; t += 0.66, i++) step(i, t, -15 - i * 2, { r: 0.85, pre: `lowpass=f=${5000 - 700 * i},`, p: 0.1 });
// ==== 24: three winters in three gusts, each with her freezing steps
wind(S(24), S(25), -34);
Q.feet24.forEach((t, i) => { one("wind-gust", t, -16 - i, 1.15, { on: true, pre: i ? rate(1 - 0.07 * i) : "", fo: 0.6, p: [-0.5, 0.5, 0][i] }); [0.02, 0.55].forEach((d, k) => { step(i + k * 3, t + d, -15 - k, { r: 0.85, p: -0.4 + 0.3 * i + 0.2 * k }); splinter(3 + k, t + d + 0.1, -17, { len: 0.3, pre: "highpass=f=2000," }); }); hit(`feet24.${i + 1}`, t + 0.02); });
// ==== 25: the hum; her ice steps come and stop in front of him; the wind drops
wind(S(25), Q.stop25, -34, { fo: 0.4 }); wind(Q.stop25 - 0.1, S(27), -47, { pre: "lowpass=f=1500,", fi: 0.4 });
{ const a = S(25) + 0.35, z = Q.stop25, n = Math.max(3, Math.round((z - a) / 0.72) + 1); for (let i = 0; i < n; i++) { const u = i / (n - 1), t = a + u * (z - a); step(i, t, -23 + 12 * u, { r: 0.85, pre: `lowpass=f=${Math.round(2500 + 5000 * u)},` }); splinter(3 + (i % 2), t + 0.1, -28 + 12 * u, { len: 0.3, pre: "highpass=f=2000," }); } hit("stop25", z); }
for (let t = S(25, 0.9); t < S(26) - 0.8; t += 2.3) breath("breath-slow", t, -29, 1.4, { take: 1, pre: "lowpass=f=4000," });
// ==== 26: quiet: the quilt in his arms, straw
Q.hold26.forEach((t, i) => { sharp("leather-rub", t, -15 - 3 * i, 0.8, { from: [0.82, 2.14][i % 2], r: 0.7 }); straw(i, t + 0.15, -20, 0.6, { r: 0.85 }); }); cloth(Q.shut26, -22, 0.6, { r: 0.6 }); hit("hold26", Q.hold26[0]);
// ==== 27: dawn, cold air, one far bird; small bare steps going away, one by one, alone
wind(S(27), S(28), -48, { src: AIR, pre: "highpass=f=400,lowpass=f=3000,", fi: 0.2, fo: 0.05 });
one("crows", S(27, 0.55), -27, 0.75, { on: true, pre: "lowpass=f=2500,aecho=0.8:0.8:170|330:0.3|0.18,", fo: 0.3, p: -0.6 });
Q.prints27.forEach((t, i) => step(i % 4, t, -12 - 2.6 * i, { r: 1.45, pre: `lowpass=f=${9000 - 900 * i},`, len: 0.22, p: 0.1 * i })); hit("prints27", Q.prints27[0]);
// ==== 28: inside a dead house: wind at paper doors, wood; three small dull knocks of a wool mitten
wind(S(28), V0("L28", -0.1), -36, { src: AIR, pre: "lowpass=f=3500,", fi: 0.03, fo: 0.03 });
one("floorboards", S(28, 0.1), -24, 0.8, { on: true, pre: "lowpass=f=2500,", fo: 0.3, p: -0.3 });
Q.knock28.forEach((t, i) => { one("taps-wood", t, -9 - i * 0.5, 0.22, { take: 0, pre: rate(0.72) + "lowpass=f=1100,equalizer=f=300:t=o:w=1.4:g=5,", fo: 0.1 }); one("hs-paper-tap", t, -13, 0.28, { take: i, pre: "lowpass=f=2800,", fo: 0.1 }); hit(`knock28.${i + 1}`, t); });

// ---- the holes
const HOLES = [["9 EVERYTHING STOPS", Q.still9, Q.dim10[0]], ["16 breaks off", Q.lay16[1], Q.lay16[1] + 0.3], ["28 nothing but her word", V0("L28", -0.05), BLACK]];
const CUT = [["16 breaks off", Q.lay16[1], Q.lay16[1] + 0.3], ["black", BLACK, DUR - TAIL]];
const SOLOCUT = [...CUT, ["21 silence", S(21), S(22)]];

// ---- mix, master (the end is laid before the beginning, so that filters and limiter know the loop)
const k = ins.length / 2, pre = `${TMP}/pre.wav`, O = ["-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le"], END = `atrim=0:${DUR.toFixed(4)},asetpts=PTS-STARTPTS`;
const gate = (H, ms = 0.008) => `asetnsamples=64,volume='${H.map(([, a, b]) => `(1-min(clip((t-${a.toFixed(3)})/${ms},0,1),clip((${b.toFixed(3)}-t)/${ms},0,1)))`).join("*")}':eval=frame`;
const stem = (b) => { const a = bus.map((v, i) => (v === b ? i : -1)).filter((i) => i >= 0), out = `${TMP}/${b}.wav`; if (!a.length) { ff("-f", "lavfi", "-t", String(DUR), "-i", "anullsrc=r=44100:cl=stereo", ...O, out); return out; }
  const g = `anullsrc=r=44100:cl=stereo:d=${(DUR + 0.01).toFixed(4)}[z];` + a.map((i) => f[i]).join(";") + ";[z]" + a.map((i) => `[a${i}]`).join("") + `amix=inputs=${a.length + 1}:duration=first:normalize=0:dropout_transition=0` + { vo: ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2", live: `,${gate(CUT)}`, mus: `,${gate(HOLES)}`, re: `,highpass=f=32,asoftclip=type=tanh:threshold=0.9,${gate([...HOLES, ...CUT])}`, bed: `,${gate([...HOLES, ...CUT])}`, solo: `,${gate(SOLOCUT)}` }[b] + `,${END}[o]`;
  let n = 0; const map = new Map(a.map((i) => [i, n++])), gg = g.replace(/\[(\d+):a\]/g, (_, i) => `[${map.get(+i)}:a]`), P = `${TMP}/${b}.txt`; writeFileSync(P, gg); ff(...a.flatMap((i) => ["-i", ins[2 * i + 1]]), "-filter_complex_threads", "2", "-filter_complex_script", P, "-map", "[o]", ...O, out); return out; };
const T0 = Date.now(), lap = (n) => process.env.LAP && console.error(n, ((Date.now() - T0) / 1000).toFixed(0), "s", process.uptime().toFixed(0));
writeFileSync(CACHE, JSON.stringify([...lv]));
lap("events+levels");
if (process.env.REUSE !== "1") ["vo", "live", "mus", "re", "bed", "solo"].forEach(stem);
lap("stems");
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR, ch = 1) => { if (ch === 1) extra = ["-af", ["pan=mono|c0=0.5*c0+0.5*c1", extra[1]].filter(Boolean).join(",")]; const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", String(ch), "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], over = (x, id) => { let s = 0, n = 0; for (const [a, b] of TJ.lines[id].voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
// the hum dip: per voiced run, as much as it takes to lie 14.5 dB under the voice (a line without a take counts as -20 dB)
const HUMDIP = (() => { const xs = pcm(`${TMP}/solo.wav`), xv0 = pcm(`${TMP}/vo.wav`), out = [];
  for (const id of ORDER) for (const [a, b] of TJ.lines[id].voiced) { const v = HAVE.includes(id) ? rms(xv0, a, b) : -20; let top = -200; for (let t = a; t < b - 0.01; t += 0.2) top = Math.max(top, rms(xs, t, Math.min(b, t + 0.4))); const d = top - (v - 14.5); if (d > 0 && top > -70) out.push([a, b, d, id]); }
  return out; })();
const humVol = HUMDIP.length ? `volume='${HUMDIP.map(([a, b, d]) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - 0.2).toFixed(3)})/0.15,0,1),clip((${(b + 0.3).toFixed(3)}-t)/0.25,0,1)))`).join("*")}':eval=frame` : "anull";
// the carve: under each line the band 0.9 to 5 kHz of everything else steps back, by as much as THIS line needs, and a word that a blow falls on gets its own share (measured, up to five rounds); the crack above and the drum below step back only a third of it.
const EXTRA = Object.fromEntries(ORDER.map((id) => [id, 3])), WX = {}, rest = `${TMP}/rest.wav`;
const KEEP = [], kept = (a, b) => KEEP.some((t) => a < t + 0.1 && b > t - 0.02);            // the blow as he turns round and the stroke of the thumb keep their first 90 ms, although a word is near
const dipAt = (a, b, d, x, y) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - x).toFixed(3)})/${(x * 0.8).toFixed(3)},0,1),clip((${(b + y).toFixed(3)}-t)/${(y * 0.8).toFixed(3)},0,1)))`;
const duck = (part) => `volume='${[...ORDER.flatMap((id) => TJ.lines[id].voiced.reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.3) l[1] = b; else o.push([a, b]); return o; }, []).map(([a, b]) => dipAt(a, b, EXTRA[id] * part, 0.06, 0.08))), ...Object.values(WX).map(([a, b, d]) => dipAt(a, b, d * part, 0.025, 0.025)), ...KEEP.map((t) => `(1+${(part === 1 ? 0.8 : 0.3).toFixed(1)}*min(clip((t-${(t - 0.008).toFixed(3)})/0.004,0,1),clip((${(t + 0.09).toFixed(3)}-t)/0.04,0,1)))`)].join("*")}':eval=frame`;
const carve = (n) => `asetnsamples=128,acrossover=split=900 5000:order=4th[${n}1][${n}2][${n}3];[${n}2]${duck(1)}[${n}4];[${n}1]${duck(0.33)}[${n}5];[${n}3]${duck(0.33)}[${n}6];[${n}5][${n}4][${n}6]amix=inputs=3:normalize=0`;
let M = {}; for (let r = 0; r < 6; r++) {
  const P = `${TMP}/graph.txt`; writeFileSync(P, `[0:a]asplit=2[v][sc];[2:a][3:a][4:a]amix=inputs=3:normalize=0[m0];[m0][sc]sidechaincompress=threshold=0.03:ratio=1.7:attack=20:release=200:makeup=1[m1];[5:a]asetnsamples=128,${humVol},asplit=2[s][so];[so]${END}[hum];[m1][1:a][s]amix=inputs=3:normalize=0,acompressor=threshold=-10dB:ratio=2:attack=6:release=140:makeup=1,${carve("m")},asplit=2[r][ro];[v][r]amix=inputs=2:normalize=0,${END}[out];[ro]${END}[rest]`);
  ff(...["vo", "live", "mus", "re", "bed", "solo"].flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex_script", P, "-map", "[out]", ...O, pre, "-map", "[rest]", ...O, rest, "-map", "[hum]", ...O, `${TMP}/hum.wav`);
  const xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp); for (const id of HAVE) M[id] = over(xv, id) - over(xr, id);
  const bad = HAVE.filter((id) => M[id] < 6.2 && EXTRA[id] < 18), low = HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b], i) => [`${id}:${i}`, a, b, rms(xv, a, b) - rms(xr, a, b)])).filter(([k, a, b, v]) => !kept(a, b) && v < 2.6 && (WX[k]?.[2] ?? 0) < 14);
  if ((!bad.length && !low.length) || r === 4) break; bad.forEach((id) => { EXTRA[id] = Math.min(18, EXTRA[id] + (6.8 - M[id]) * 1.7); }); low.forEach(([k, a, b, v]) => { WX[k] = [a, b, Math.min(14, (WX[k]?.[2] ?? 0) + 4.2 - v)]; });
}
lap("carve");
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null; const WRAP = 1;
for (let p = 0; p < 7; p++) {
  // a faint night under everything (about -60 dB): a pause that is digitally empty sounds like a dropout (Oiwa); it ends with the black
  ff("-i", pre, "-filter_complex", `anoisesrc=c=pink:r=44100:seed=7:a=0.006:d=${DUR.toFixed(4)},lowpass=f=1100,pan=stereo|c0=c0|c1=c0,${gate([["black", BLACK, DUR + 1]])}[nt];[0:a]asplit=2[a][b];[a]atrim=start=${(DUR - WRAP).toFixed(4)},asetpts=PTS-STARTPTS[t];[t][b]concat=n=2:v=0:a=1,highpass=f=42,volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.80:attack=1.5:release=70:level=false,aresample=44100,atrim=start=${WRAP}:duration=${DUR.toFixed(4)},asetpts=PTS-STARTPTS[mm];[mm][nt]amix=inputs=2:duration=first:normalize=0[o]`, "-map", "[o]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", mixPath);
  m = loud(mixPath); if (Math.abs(m.I + 14) < 0.12) break; gain += -14 - m.I;
}

lap("master");
// ---- checks
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB${TEST ? " | TEST VOICES from " + TEST : ""}`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| begun later so that their hit is heard:", late.join(" ") || "none", "| still cut before it:", missed.join(" ") || "none", "|", MISSING.length ? `NO RECORDING (left out): ${MISSING.join(" ")}` : "every line has its take", `| layers on L20: ${layers}`);
const fm = pcm(mixPath), xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp), rf = pcm(rest), allv = pcm(`${TMP}/vo.wav`), xh = pcm(`${TMP}/hum.wav`);
const rows_ = HAVE.filter((id) => TJ.lines[id].voiced.length);
console.log("line: dB over all the rest (1-4 kHz) / level in the mix / carve:", rows_.map((id) => `${id} ${M[id].toFixed(1)}/${over(fm, id).toFixed(1)}/${EXTRA[id].toFixed(0)}`).join("  ") || "no voices");
console.log("under 6 dB:", rows_.filter((id) => M[id] < 6).join(" ") || "none", "| voices alone, level:", rows_.map((id) => `${id} ${(over(allv, id) + gain).toFixed(1)}`).join(" "));
console.log("words less than 2 dB over the rest:", rows_.flatMap((id) => TJ.lines[id].words.map(([w, a, b]) => [`${id} ${w}`, rms(xv, a, b) - rms(xr, a, b)])).filter((r) => r[1] < 2).map(([w, d]) => `${w} ${d.toFixed(1)}`).join("  ") || "none");
{ const r = rows_.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [id, over(allv, id) - rms(xh, a, b)])).filter(([, d]) => d < 200); console.log("hum / joke / one note under words, smallest dB below the voice:", r.length ? r.sort((a, b) => a[1] - b[1]).slice(0, 3).map(([i, d]) => `${i} ${d.toFixed(1)}`).join("  ") : "no voices", "| dipped under:", HUMDIP.map((h) => `${h[3]} ${h[2].toFixed(0)}`).join(" ") || "none"); }
console.log("per shot, rms/peak | without voices:", TJ.shots.map((s) => `${s.shot}: ${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)} | ${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)}`).join("   "));
console.log(`first 3 s: ${rms(fm, 0, 3).toFixed(1)} dB, whole film ${rms(fm, 0, DUR).toFixed(1)} dB; without voices ${(rms(rf, 0, 3) + gain).toFixed(1)} / ${(rms(rf, 0, DUR) + gain).toFixed(1)}`);
// effects are measured on their own stem, the score's drum blows on the score (a note under a soft cloth sound would hide it)
const HZ = 44100, rs = pcm(`${TMP}/re.wav`, ["-af", "highpass=f=200"], HZ), env = (a, t) => { let s = 0; const i0 = Math.round(t * HZ); for (let i = i0; i < i0 + 132; i++) s += (a[i] ?? 0) ** 2; return Math.sqrt(s / 132); };
const onset = (a, t, w = 0.03) => { let best = 0, at = 0, top = 0; for (let d = -w; d <= w; d += 0.001) top = Math.max(top, env(a, t + d)); for (let d = -w; d <= w; d += 0.001) { const g = env(a, t + d) - env(a, t + d - 0.004); if (g > best) { best = g; at = d; } } return [Math.round(at * 1000) + 1, Math.round(dB(top) + gain)]; };
const ho = HITS.map(([n, t]) => [n, t, ...onset(rs, t)]); console.log("hits: name@cue steepest rise ms (level dB):", ho.map(([n, t, d, l]) => `${n}@${t.toFixed(2)} ${d}(${l})`).join("  ")); console.log("hits over 15 ms:", ho.filter((h) => Math.abs(h[2]) > 15).map((h) => h[0]).join(", ") || "none", "| hits under -40 dB:", ho.filter((h) => h[3] < -40).map((h) => h[0]).join(", ") || "none");
const ms_ = pcm(`${TMP}/mus.wav`, [], HZ); console.log("score blows, ms from the cue:", [["hit3", Q.hit3], ...Q.sink8.map((t, i) => [`sink8.${i + 1}`, t]), ["sink14", Q.sink14 + 0.06], ["break10", Math.min(Q.break10, V0("L10", -0.006))]].map(([n, t]) => `${n} ${onset(ms_, t)[0]}`).join("  "));
const downIn = (t) => { const ref = Math.max(rms(rf, t - 0.12, t), -60); let d = 0; while (d < 0.2 && rms(rf, t + d, t + d + 0.006) > ref - 30 && rms(rf, t + d, t + d + 0.006) > -62) d += 0.002; return Math.round(d * 1000); };
console.log("stops, ms until everything but the voice is down:", [["5 gust stops dead", Q.gust5[1]], ["9 EVERYTHING STOPS", Q.still9], ["16 breaks off", Q.lay16[1]], ["black", BLACK]].map(([n, t]) => `${n} ${downIn(t)}`).join("  "));
console.log("12-13 the hum, last 50 ms before the cut / 20 ms after it (dB):", rms(xh, Q.whip13[0] - 0.05, Q.whip13[0]).toFixed(0), "/", rms(xh, Q.whip13[0] + 0.01, Q.whip13[0] + 0.03).toFixed(0));
console.log("quiet places, dB without the voices:", [["9 silence, before the breath", Q.still9 + 0.1, Q.still9 + 0.4], ["9 whole", Q.still9 + 0.1, Q.dim10[0]], ["16 the break", Q.lay16[1] + 0.02, Q.lay16[1] + 0.28], ["21", S(21) + 0.05, S(22) - 0.05], ["27", S(27), S(28)], ["black", BLACK + 0.03, DUR - TAIL - 0.01]].map(([n, a, b]) => `${n} ${(rms(rf, a, b) + gain).toFixed(0)}`).join("  "));
{ const L = [], sh = (t) => TJ.shots.find((s) => t < s.t1 - 1e-6)?.shot; for (let t = 0; t < DUR - 0.08; t += 0.02) L.push([t, rms(fm, t, t + 0.08)]); L.sort((a, b) => b[1] - a[1]); const top = []; for (const [t, v] of L) if (top.every(([u]) => Math.abs(u - t) > 0.6)) { top.push([t, v]); if (top.length === 10) break; } console.log("the ten loudest places (80 ms):", top.map(([t, v]) => `${t.toFixed(2)} (shot ${sh(t)}) ${v.toFixed(1)}`).join("  ")); }
const w8 = pcm(mixPath, ["-af", "highpass=f=150,lowpass=f=400"]); console.log("the weight on a phone, 150-400 Hz (rms dB):", Q.sink8.concat(Q.sink14 + 0.06).map((t, i) => `sink ${i + 1} ${rms(w8, t, t + 0.6).toFixed(0)}`).join("  "));
const f44 = pcm(mixPath, [], HZ, 2), nX = f44.length / 2; let jump = 0; for (let i = nX - 200; i < nX - 1; i++) jump = Math.max(jump, Math.abs(f44[2 * i + 2] - f44[2 * i]));
console.log(`loop: step from the last sample to the first ${Math.abs(f44[0] - f44[2 * (nX - 1)]).toFixed(4)} (biggest step in the last 5 ms ${jump.toFixed(4)}), level last 100 ms ${rms(fm, DUR - 0.1, DUR).toFixed(0)}, first 100 ms ${rms(fm, 0, 0.1).toFixed(0)}`);
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join(" ")).join("\n"));
