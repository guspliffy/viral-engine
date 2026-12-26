// Sound mix for What are you eating, Grandma?: voices + THE CRUNCH + score and drum (sound/score.py) + real effects -> mix at the board's 1x clock, stereo.
// REBUILD after a new timing, from the repo root, nothing typed by hand:
//   python3 storyboards/series/legend/tiger-grandma/make-timing.py              # takes -> out/legend-tg/vo + timing.json
//   nice -n 19 python3 storyboards/series/legend/tiger-grandma/sound/score.py   # timing.json -> sound/{score,pulse}.ogg + score.json (needs out/instruments/{vsco,vcsl}: tools/sound/horror-cues.py says how to clone)
//   nice -n 19 node storyboards/series/legend/tiger-grandma/tg-mix.mjs          # -> /mnt/project-files/videos/folklore-legend/tiger-grandma/sound/mix-1x.wav (or [out.wav]); prints the checks; TABLE=1 prints every sound
// Nothing here is a typed board time: shots, framings, cues, bites, words come from timing.json.
// THE CRUNCH IS THE FILM: every entry of `bites` is one real crunch (sound/cuts.py: 16 of peanut shells, 6 of the false teeth, 12 of fur and tail), its blow exactly on the clock of her jaw. In a run no recording comes back before all the others were heard.
// WHEN IT STOPS, EVERYTHING STOPS: HOLES cut chewing, music, lamp and crickets within 8 ms. What may sound inside a hole (her claws, the bowl, a breath, the door) is on the bus "live".
// Buses: vo | bite (the crunch, dry; steps back only between 0.9 and 5 kHz under a line, never as a whole) | live | re (score, drum, effects) | bed (lamp hiss, crickets, wind, bamboo). Each line's carve is measured and set by the script itself until the line is 6 dB over all the rest (1 to 4 kHz).
// Sfx are set by PEAK (dBFS), beds by MEAN, crunches and voices by loudness, all measured. Files come through shelf() or are this film's own cuts (sound/fx, all CC0; shelf sounds: CC0 or our own generator, see assets/sfx).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), SC = JSON.parse(readFileSync(D + "sound/score.json", "utf8")), Q = TJ.cues;
if (Math.abs(SC.end - TJ.end) > 1e-6) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/tiger-grandma/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = "out/tg/a1/mix", VO = "out/legend-tg/vo"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, BLACK = TJ.black, PRE = 0.07, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => { const f = SH[n].framings?.find((f) => f[0] === k); if (!f) throw new Error(`shot ${n}: no framing ${k}`); return f[1] + s; };
const word = (id, w) => { const L = TJ.lines[id].words, lc = w.toLowerCase(), r = L.find((v) => v[0].toLowerCase().replace(/[.,!?]/g, "") === lc) ?? L.find((v) => v[0].toLowerCase().startsWith(lc)); if (!r) throw new Error(`${id}: no word ${w}`); return r; };
const W = (id, w, s = 0) => word(id, w)[1] + s, WE = (id, w, s = 0) => word(id, w)[2] + s, VE = (id, s = 0) => TJ.lines[id].voEnd + s, V0 = (id, s = 0) => TJ.lines[id].voiced[0][0] + s;
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
const lin = (d) => Math.pow(10, d / 20), lv = new Map(), silent = new Set();
const level = (file, pre, a = 0, len = 0) => {
  const key = [file, pre, a, len].join("|"); if (lv.has(key)) return lv.get(key);
  const t = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...(a > 0.0005 ? ["-ss", a.toFixed(4)] : []), "-i", file, ...(len ? ["-t", String(len)] : []), "-af", `aformat=channel_layouts=mono,${pre}volumedetect`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  if (!/max_volume/.test(t)) throw new Error(`level: ${file} ${pre}\n${t.slice(-600)}`);
  const g = (k) => parseFloat((t.match(new RegExp(`${k}_volume: (-?[\\d.]+) dB`)) || [])[1] ?? "-91"), o = { peak: g("max"), mean: g("mean") }; lv.set(key, o);
  if (o.peak < -60) silent.add(`${file}@${a}`); return o;
};
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) { const at = TJ.lines[id].at; LINE[id] = { id, spk: TJ.lines[id].who, at, end: Math.max(TJ.lines[id].voEnd, at + 0.1) }; }
const TAKE = (id) => `${VO}/${id}.wav`, HAVE = ORDER.filter((id) => !(TJ.draft ?? []).includes(id) && existsSync(TAKE(id))), MISSING = ORDER.filter((id) => !HAVE.includes(id));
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

// ---- voices: [dB over the usual level, eq]. Grandma: close, warm, kind (the chest a little forward), never a monster; only in L24 a second her, an octave down, 16 dB under. The children's small lines get a little body, no hiss
const WARM = "equalizer=f=220:t=o:w=1.3:g=2,equalizer=f=3000:t=o:w=1.5:g=1.5,", FULL = "equalizer=f=300:t=o:w=1.4:g=2,equalizer=f=2600:t=o:w=1.4:g=2,highshelf=f=7000:t=q:w=0.7:g=-2.5,";
const VOX = { N: [1.4, ""], M: [1.6, ""], B: [1.8, FULL], G: [2.8, WARM], L02: [3.3, WARM], L05: [3.4, WARM], L24: [3.0, WARM], L16: [1.0, FULL], L07: [1.8, FULL], L22: [2.0, FULL], L15: [0.8, "highshelf=f=5000:t=q:w=0.7:g=-3,"], L25: [0.6, FULL] };
const VG = {};
for (const id of HAVE) {
  const p = TAKE(id), [db, ex] = VOX[id] ?? VOX[LINE[id].spk] ?? [0, ""], m = level(p, `highpass=f=75,${ex}silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,`);
  VG[id] = `highpass=f=75,${ex}volume=${(-19.5 + db - m.mean).toFixed(2)}dB`; add(p, LINE[id].at, `${VG[id]},alimiter=limit=0.9:level=false`);
}
if (HAVE.includes("L24")) add(TAKE("L24"), LINE.L24.at, `${VG.L24},asetrate=22050,aresample=44100,atempo=2.0,lowpass=f=1100,volume=-16dB`);
if (HAVE.includes("L15")) add(TAKE("L15"), LINE.L15.at + 0.011, `${VG.L15},highpass=f=500,lowpass=f=3500,aecho=0.8:0.6:29|53:0.35|0.2,volume=-15dB`);         // from the open door

const ON = process.env.ONLY, speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const under = (dip) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => { const s = Math.max(0, a - 0.14); return `min(clip((t-${s.toFixed(3)})/0.12,0,1),clip((${(b + 0.22).toFixed(3)}-t)/0.2,0,1))`; }).join("+")}))`;
const FX = (n) => `${D}sound/fx/${n}.ogg`;
BUS = ON === "fx" ? "off" : "re";
add(D + "sound/score.ogg", 0, `volume='${(1 / SC.scale.score).toFixed(4)}*${under(3)}':eval=frame`, "st");
add(D + "sound/pulse.ogg", 0, `volume='${(1 / SC.scale.pulse).toFixed(4)}*${under(2)}':eval=frame`, "st");
const to = (b) => { BUS = ON === "music" ? "off" : b; }; to("re");
// ---- one sound: peak in dBFS, its loudest moment at t (through shelf: quiet lead-in skipped); on = its start at t; p = place
const src = (id, take) => id.startsWith("fx:") ? { file: FX(id.slice(3)), skip: 0, hit: 0, sec: dur(FX(id.slice(3))) } : shelf(id, take);
const missed = [], late = [];                                            // late = sounds whose loudest moment lies behind (or in the fade of) their own cut: they begin later in the file, so that it is heard on the picture
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.25, fi = 0, stop = 0, on = false, p = 0, lead = Math.min(0.07, 0.25 * len) } = {}) => {
  const s = src(id, take), file = s.file, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1; let skip = s.skip;
  const room = Math.min(len, (s.sec - skip) / sp, stop ? stop - (t - (s.hit - skip) / sp) : 1e9), way = (s.hit - skip) / sp;
  if (!on && !/atrim/.test(pre) && way > Math.min(len, room) - 0.4 * Math.min(fo, len)) { skip = s.hit - lead * sp; fi ||= 0.006; late.push(`${id}@${t.toFixed(2)}`); }
  const t0 = on ? t : t - (s.hit - skip) / sp; let L = Math.min(len, (s.sec - skip) / sp);
  if (stop) L = Math.min(L, stop - t0); if (!on && (s.hit - skip) / sp > L) missed.push(`${id}@${t.toFixed(2)}`); if (L <= 0.02) return;
  const m = level(file, pre, skip, L * sp), fd = Math.min(fo, L);
  add(file, t0, `atrim=start=${skip},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},${fi ? `afade=t=in:d=${fi},` : ""}afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`, p);
  rows.push([id, t.toFixed(2), `${db}`]);
};
// one slice of a file (from `ss`, `len` long as heard), its start at t
const cut = (id, take, ss, t, db, len, { pre = "", fo = 0.08, fi = 0.004, p = 0 } = {}) => {
  const file = src(id, take).file, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1, m = level(file, pre, ss, len * sp);
  add(file, t, `atrim=start=${ss},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume=${(db - m.peak).toFixed(2)}dB`, p);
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
    add(file, t0, `atrim=start=${ss.toFixed(3)},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${i0}:curve=qsin,afade=t=out:st=${Math.max(0, len - o).toFixed(3)}:d=${o}:curve=qsin,volume=${(db - m.mean).toFixed(2)}dB,alimiter=limit=${Math.max(0.0625, lin(db + 19)).toFixed(4)}:attack=1:release=30:level=false`, p);
  });
  bedK++; rows.push(["bed " + sr[0][0], `${a.toFixed(2)}-${b.toFixed(2)}`, `${db}`]);
};
const cloth = (t, db, k = 0, len = 0.5, p = 0) => one(["vl-cloth-throw", "iz-cloth", "s2-sheet", "mp-rustle", "bb-cloth"][k % 5], t, db, len, { take: k >> 1, on: true, fi: 0.02, pre: "highpass=f=180,", p });
const breath = (id, take, t, db, len, { pre = "", p = 0, fo = 0.25, stop = 0 } = {}) => one(id, t, db, len, { take, on: true, pre: "highpass=f=200," + pre, fi: 0.03, p, fo, stop });
if (process.env.PROBE) add(FX("crunch-01"), 60, "volume=1", 0);
const HITS = [], hit = (name, t) => HITS.push([name, t]);                  // what the checks measure: [name, board time]
// a claw: one dry tick, hard horn on wood; each a little different
const claw = (t, db, k = 0, p = 0) => { one("iz-claw-tap", t, db, 0.12, { take: k % 2 * 2, pre: rate(0.78 + 0.05 * (k % 4)), fo: 0.07, p }); one("bone-clack-earth", t, db - 5, 0.12, { take: k % 8, pre: rate(1.05 + 0.04 * (k % 3)) + HP, fo: 0.07, p }); };
const joint = (t, db, k = 0, p = 0, r = 0.8) => { one("iz-knuckle", t, db, 0.12, { take: k % 8, pre: rate(r), fo: 0.04, p }); one("s2-neck", t, db - 2, 0.2, { take: [0, 3, 4, 5][k % 4], pre: rate(r * 1.05), fo: 0.12, p }); };
const nutTap = (t, db, k = 0, p = 0) => one(`fx:tap-${1 + k % 4}`, t - 0.012, db, 0.2, { on: true, p });                  // a peanut that is taken or laid down
const skin = (t, db, k = 0, p = 0) => one("iz-handlaid", t, db, 0.3, { take: k % 2, pre: LP(5000), fo: 0.18, p });

// ==== THE CRUNCH. near = in the bed beside us, far = above us, through the mattress. Between two bites the closed wet mouth goes on, quiet; in 31 to 32 it goes on until she stops
const shotOf = (t) => TJ.shots.find((s) => t < s.t1 - 1e-6)?.shot ?? 38, NEXT = (t) => TJ.bites.find((b) => b[0] >= t - 1e-6)?.[0] ?? DUR, STOPS = [Q.stop2, Q.stop10, Q.grab16, W("L14", "stop"), Q.still32, Q.flick36], stopAfter = (t) => STOPS.find((x) => x > t) ?? DUR;
const FAR = "lowpass=f=5200,aecho=0.9:0.7:9|21:0.28|0.16,", CLOSE = { 1: 1.5, 3: 0.5, 22: 2.5, 35: 1.5, 36: 1.5 };                                  // dB on top, by shot
let nN = 0, nT = 0, nF = 0, nW = 0; const used = [];
const wetAt = (t, db, far, p) => { const k = nW++ % 10; one(`fx:wet-${String(k + 1).padStart(2, "0")}`, t, db, 0.24, { on: true, pre: rate([1, 0.94, 1.05][nW % 3]) + (far ? "lowpass=f=2600," : ""), fi: 0.01, fo: 0.08, p, stop: stopAfter(t) }); };
TJ.bites.forEach(([t, loud, kind], i) => {
  const n = shotOf(t), far = kind === "far", dark = kind === "tail" && n < 33, p = far ? 0.12 : [0, 0.08, -0.08][i % 3], L = -10.5 + 20 * Math.log10(loud) * 0.7 + (CLOSE[n] ?? 0) - (far ? 1.5 : 0) + [0, -0.8, 0.5, -0.3][i % 4], at = t - 0.012, end = { stop: stopAfter(t), on: true, p };
  const put = (id, g, pre, len) => { const file = FX(id), m = level(file, pre), sp = pre.match(/asetrate=(\d+)/) ? +pre.match(/asetrate=(\d+)/)[1] / 44100 : 1; one(`fx:${id}`, t - 0.012 / sp, g + m.peak - LOUD(id, pre), len, { ...end, pre, fo: 0.06 }); used.push([t, id]); };
  to("bite");
  if (kind === "nut" || far) { const id = `crunch-${String((nN * 7) % 16 + 1).padStart(2, "0")}`; put(id, L, rate([1, 0.955, 1.04, 0.98, 1.02][Math.floor(nN / 16) % 5]) + (far ? FAR : ""), 0.44); nN++; }
  else if (kind === "teeth") { put(`teeth-0${nT % 6 + 1}`, L + 0.5, rate([1, 0.95, 1.03][nT % 3]), 0.58); nT++; }
  else { const id = `tail-${String((nF * 5) % 12 + 1).padStart(2, "0")}`; put(id, L + (dark ? -2 : -1.5), rate([1, 0.95, 1.05][Math.floor(nF / 12) % 3]) + (dark ? "aecho=0.9:0.7:11|24:0.25|0.15," : ""), 0.44);   // 30, 31: from the dark door it could still be peanuts: a little dry shell in it, less with every bite
    const dry = [-5, -6, -7.5, -9, -11, -13, -15][nF]; if (dark && dry) put(`crunch-${String((nN * 7) % 16 + 1).padStart(2, "0")}`, L + dry, rate(0.95) + FAR, 0.3), nN++; nF++; }
  hit(kind, t);
  const nx = TJ.bites[i + 1]?.[0] ?? DUR, gap = nx - t, wl = L - 13 + (kind === "tail" ? 4 : 0);
  if (gap <= 0.95) { wetAt(t + Math.min(0.24, gap * 0.52), wl, far || dark, p); if (gap > 0.65) wetAt(t + gap * 0.76, wl - 3, far || dark, p); } else wetAt(t + 0.24, wl, far || dark, p);
});
function LOUD(id, pre) { const p = `${TMP}/l.f32`; const k = `L|${id}|${pre}`; if (lv.has(k)) return lv.get(k); const b = execFileSync("ffmpeg", ["-v", "error", "-i", FX(id), "-af", `aformat=channel_layouts=mono,${pre}anull`, "-ar", "44100", "-f", "f32le", "-"], { maxBuffer: 1 << 26 }), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); let s = 0, top = 0; for (let i = 0; i < x.length; i++) { s += x[i] ** 2 - (i >= 4410 ? x[i - 4410] ** 2 : 0); top = Math.max(top, s); } const v = 10 * Math.log10(top / 4410); lv.set(k, v); return v; }   // its loudest 100 ms, dB
{ const last = Math.max(...TJ.bites.map((b) => b[0]).filter((b) => b < Q.still32)); to("bite"); for (let t = last + 0.62; t < Q.still32 - 0.08; t += 0.4) wetAt(t, -23, true, 0.05); }   // under "What are you eating?": only the wet mouth, until it stops
{ const last = Math.max(...TJ.bites.map((b) => b[0]).filter((b) => b < Q.stop2)); wetAt(last + 0.46, -24, false, 0); }

// ==== the beds: the lamp hisses, crickets far off; each stretch ends with her jaw
to("bed");
const LAMP = [["torch-flame", 0]], CRI = [["crickets", 0], ["crickets", 1]], lamp = (a, b, o = 0) => { bed(LAMP, a, b, -43 + o, { pre: "highpass=f=700,lowpass=f=7500,", fi: 0.12, fo: 0.02 }); bed(CRI, a, b, -47 + o, { pre: "highpass=f=1500,lowpass=f=6000,", fi: 0.12, fo: 0.02, p: 0.3 }); };
const b5 = NEXT(Q.press5);
lamp(NEXT(Q.stop2) - 0.02, Q.press5 + 0.12); lamp(b5 - 0.02, S(7)); lamp(S(7), Q.open8[0], -5); lamp(Q.open8[0], Q.stop10); lamp(S(11), Q.grab16 + 0.2, -1);
lamp(S(17), W("L14", "stop")); lamp(NEXT(W("L14", "stop")) - 0.02, S(18, 0.05)); lamp(S(19), Q.down21[1], -2); lamp(S(22), Q.snap24); lamp(Q.loose24, Q.take26[1]); lamp(S(27), Q.fall27 + 0.14, -2);
bed(LAMP, 0, Q.stop2, -42, { pre: "highpass=f=700,lowpass=f=7500,", fi: 0.004, fo: 0.02 }); bed(CRI, 0, Q.stop2, -46, { pre: "highpass=f=1500,lowpass=f=6000,", fi: 0.004, fo: 0.02, p: 0.3 }); bed(LAMP, DUR - PRE, DUR, -42, { pre: "highpass=f=700,lowpass=f=7500,", fi: 0.06, fo: 0.002 });
const NIGHT = [["hs-crickets", 0], ["hs-crickets", 1], ["hs-crickets", 2]], LEAF = "highpass=f=250,lowpass=f=6500,";
bed(CRI, Q.out27, E(27, -0.05), -45, { pre: "highpass=f=1500,lowpass=f=6000,", fi: 0.3, fo: 0.02, p: 0.3 });
// 18: the open door: night wind, crickets near, dry bamboo in the wind
bed([["iz-nightwind", 0]], S(18, -0.08), S(19, 0.25), -33, { pre: "highpass=f=160,", fi: 0.25, fo: 0.35, p: 0.2 }); bed(NIGHT, S(18, -0.05), S(19, 0.2), -37, { pre: "highpass=f=1200,", fi: 0.15, fo: 0.3, p: 0.3 }); bed([["fx:bamboo", 0]], S(18), S(19, 0.2), -36, { pre: LEAF, fi: 0.3, fo: 0.3, p: 0.4 });
// 29: the yard: everything open, wind in the bamboo
bed([["iz-nightwind", 0]], S(29), E(29), -27, { pre: "highpass=f=160,", fi: 0.02, fo: 0.01 }); bed([["fx:bamboo", 0]], S(29), E(29), -26, { pre: LEAF, fi: 0.02, fo: 0.01, p: -0.3 }); bed([["fx:bamboo-tw", 0]], S(29), E(29), -30, { pre: LEAF, fi: 0.02, fo: 0.01, p: 0.4 }); bed(NIGHT, S(29), E(29), -34, { pre: "highpass=f=1200,", fi: 0.02, fo: 0.01, p: 0.3 });
const b30 = NEXT(S(30)); bed(NIGHT, b30 - 0.02, Q.still32, -42, { pre: "highpass=f=1200,", fi: 0.1, fo: 0.02, p: 0.3 }); bed(CRI, V0("L24", -0.02), Q.flick36, -46, { pre: "highpass=f=1500,lowpass=f=6000,", fi: 0.2, fo: 0.02, p: 0.3 });

// ==== 1: the shell that falls from her lip.   3: the teeth in the glass: a bubble; the water rings a little with every bite
to("re"); nutTap(Q.stop2 - 0.72, -27, 1, 0.1); one("bubbles", S(3, 0.35), -22, 0.4, { take: 1, pre: rate(1.3) + HP, p: 0.2 });
TJ.bites.filter(([t]) => t >= S(3) && t < E(3)).forEach(([t], i) => cut("glass-tap-nail", 0, 0, t + 0.012, -23, 0.35, { pre: rate(0.72 + 0.03 * i), fi: 0.002, fo: 0.3, p: 0.25 }));
// ==== 4: her neck: seven vertebrae, one by one, the last the loudest: a dead stop. The smile: lips that come off teeth, wet
{ const [a, b] = Q.turn4, U = [0.03, 0.2, 0.37, 0.53, 0.69, 0.84, 1], RC = [[2, 1], [0, 1], [1, 1.05], [2, 0.92], [0, 0.9], [1, 0.95], [0, 0.82]];
  U.forEach((u, i) => { const t = a + (b - a) * u, db = -12 + 0.8 * i + (i === 6 ? 2.5 : 0); one("bone-crack", t, db, 0.16, { take: RC[i][0], pre: rate(RC[i][1] * 0.92), fo: 0.08, p: -0.3 + 0.1 * i }); joint(t, db - 5, i, -0.3 + 0.1 * i, 0.75); }); hit("vertebra 1", a + (b - a) * U[0]); hit("vertebra 7", b);
  cut("lt-root-creak", 0, 1.82, a, -20, b - a, { pre: rate(0.9), fi: 0.05, fo: 0.015 }); }
to("live"); one("iz-jawclick", Q.smile4 + 0.05, -17, 0.25, { pre: rate(0.75) }); one("tm-smack", Q.smile4 + 0.12, -21, 0.14, { take: 1, pre: rate(0.7) }); to("re");
// ==== 5: a small hand on a flat blanket
to("live"); one("hand-pat", Q.press5, -11, 0.2, { take: 2, pre: rate(0.8) + LP(3000), fo: 0.12 }); cloth(Q.press5 - 0.12, -20, 4, 0.3, 0.1); hit("press5", Q.press5); to("re"); one("dr-mattress-creak", Q.press5, -23, 0.3, { on: true, fo: 0.15 });
// ==== 6: two soft wooden creaks: the ears
one("bs-creak", Q.ears6 + 0.02, -16, 0.42, { take: 1, on: true, pre: rate(1.15), fi: 0.02, fo: 0.12, p: 0.35 }); one("bs-creak", Q.ears6 + 0.52, -14.5, 0.42, { take: 3, on: true, pre: rate(1.3), fi: 0.02, fo: 0.12, p: 0.45 });
// ==== 7: she swallows; the blanket; her open hand
one("swallow", Q.look7 + 0.2, -19, 0.3, { pre: rate(1.25) + HP, fo: 0.15, p: 0.1 }); cloth(Q.reach7 - 0.1, -23, 2, 0.35); breath("s2-scared", 1, S(7, 0.05), -22, 0.3);
// ==== 8: it is laid in, one finger after the other closes over it, two pats; the fist opens
to("live"); skin(Q.lay8, -17, 0); one("fx:nuts-3", Q.lay8, -25, 0.1, { on: true, pre: LP(3500), fo: 0.06 }); { const [a, b] = Q.close8; for (let i = 0; i < 4; i++) { one("leather-rub", a + (b - a) * i / 4, -25, 0.18, { on: true, pre: rate(1.1 + 0.07 * i), fi: 0.03, fo: 0.08 }); skin(a + (b - a) * (i + 0.8) / 4, -22, i); } }
to("re"); nutTap(Q.open8[1], -21, 2);
// ==== 9: the bed frame; a small hand, one peanut, gone; the big hand goes up
one("dr-mattress-creak", S(9, 0.1), -21, 0.6, { take: 1, on: true, fi: 0.03, fo: 0.2 }); cloth(Q.hand9, -23, 1, 0.3, -0.2); nutTap(Q.nut9, -13, 0, 0); skin(Q.nut9, -20, 1); hit("nut9", Q.nut9); cloth(Q.up9[0], -20, 0, 0.4, 0.1);
// ==== 10: her braids over the wood, she hangs; the jaw stops; five claws, dry, one after the other, in total silence
cloth(Q.hang10[0] - 0.05, -18, 3, 0.45); one("tm-hairwood", Q.hang10[0] + 0.1, -21, 0.4, { on: true, take: 1, fi: 0.03 }); one("dr-mattress-creak", Q.hang10[0], -20, 0.4, { take: 2, on: true, fi: 0.02 });
to("live"); for (let i = 0; i < 5; i++) { claw(Q.claws10[0] + 0.1 * i + 0.12, -11 + 0.6 * i, i, 0.1); hit(`claw10 ${i + 1}`, Q.claws10[0] + 0.1 * i + 0.12); }
// ==== 11: his breath; the claws close like pincers, the peanut jumps; they slide back; a breath out
to("re"); breath("s2-scared", 0, S(11, 0.02), -21, 0.24, { pre: rate(1.12), p: 0.1, stop: V0("L09", -0.01) }); one("bony-clap", Q.take11, -8, 0.12, { pre: rate(1.1), fo: 0.07 }); claw(Q.take11, -8, 2); nutTap(Q.take11 + 0.02, -12, 3); hit("take11", Q.take11);
one("iz-clawclose", Q.clawsin11 + 0.05, -19, 0.4, { take: 2, pre: rate(1.1), fo: 0.2 }); breath("breath-slow", 1, VE("L09", 0.62), -17, 0.6, { pre: "highpass=f=400," + rate(1.3), fo: 0.35 });
// ==== 12: he counts with one finger
nutTap(Q.count12, -20, 1); nutTap(V0("L10", 0.33), -21, 2);
// ==== 13: he crawls; a whip, a slam on the boards; pulled flat; no air
cloth(Q.crawl13, -18, 0, 0.35, -0.1); one("bag-drag", Q.crawl13 + 0.1, -21, 0.45, { on: true, take: 1, fi: 0.04 });
one("tk-bolo-swing", Q.snap13 - 0.06, -9, 0.2, { pre: rate(1.15) }); one("hand-pat", Q.snap13, -4, 0.2, { take: 1, pre: rate(0.85), fo: 0.12 }); one("thump-wood", Q.snap13, -2, 0.32, { pre: rate(0.85), fo: 0.2 }); one("door-slam-real", Q.snap13, -7, 0.4, { take: 1, fo: 0.25 }); one("floorboards", Q.snap13 + 0.1, -16, 0.5, { on: true, fo: 0.2 }); hit("snap13", Q.snap13);
one("re-gasp", Q.snap13 + 0.13, -12, 0.35, { take: 3, pre: rate(1.18), p: 0.1 }); one("bag-drag", Q.snap13 + 0.2, -17, 0.5, { on: true, take: 2, fo: 0.2 });
// ==== 14: teeth in fur, as hard as he can; nothing; he spits hairs. Far down in her something is content
one("fx:tail-09", Q.bite14 - 0.012, -11, 0.4, { on: true, pre: LP(2200) }); one("sack-bulge", Q.bite14, -14, 0.4, { take: 1, pre: LP(2600), fo: 0.2 }); hit("bite14", Q.bite14); [0.28, 0.55].forEach((d, i) => one("fx:wet-06", Q.bite14 + d, -19, 0.2, { on: true, pre: LP(2000) + rate(1.1 + 0.1 * i) }));
one("hiss-mouth", Q.spit14, -16, 0.14, { take: 0, pre: rate(1.35) + "highpass=f=900,", fo: 0.06 }); one("splat", Q.spit14 + 0.02, -21, 0.15, { pre: rate(1.7) }); one("tm-smack", Q.spit14 + 0.26, -21, 0.14, { take: 2 });
one("fx:rumble", Q.bite14 + 0.45, -14, E(14, 0.3) - Q.bite14 - 0.45, { on: true, fi: 0.35, fo: 0.5, p: 0.1 });
// ==== 15, 19, 20, 26: a peanut is taken out of the bowl (the plucked string is in the score)
[Q.take15[0], Q.take19[0], Q.take20[0], Q.take20[2], Q.take26[0], Q.take26[1]].forEach((t, i) => { nutTap(t, -15 - (i > 3 ? 2 : 0), i, 0.05); hit(`take ${i + 1}`, t); if (i < 4) cloth(t + 0.2, -25, 1 + i, 0.3, 0.1); });
one("fx:nuts-2", Q.take20[3] + 0.12, -22, 0.4, { on: true, fi: 0.02 });                                                                                    // his fingers push the rest together
// ==== 16: a bare foot on an old board; her hand round the wrist; and the jaw stands still
one("iz-barestep", Q.foot16, -14, 0.3, { take: 1, p: -0.2 }); one("floorboards", Q.foot16 + 0.05, -17, 0.6, { take: 1, on: true, fo: 0.25, p: -0.2, stop: Q.grab16 });
to("live"); one("hand-pat", Q.grab16, -3, 0.2, { take: 0, pre: rate(0.75), fo: 0.12 }); one("leather-rub", Q.grab16 + 0.02, -15, 0.2, { on: true, pre: rate(0.85), fo: 0.1 }); claw(Q.grab16 + 0.02, -12, 1); hit("grab16", Q.grab16); to("re");
// ==== 17: the thread goes round her wrist, twice; on "stop chewing" the tail tightens: a rope that creaks, cloth
{ const [a, b] = Q.wind17; [0, 0.5].forEach((u, i) => one("dr-hair-hiss", a + (b - a) * u, -23, 0.55, { on: true, take: i, pre: rate(1.25), fi: 0.06, p: -0.1 })); one("s2-string", b, -17, 0.3, { take: 1 });
  to("live"); const T = Q.tight17; cut("lt-root-creak", 0, 2.3, T, -10, E(17) - T, { pre: rate(1.25), fi: 0.015, fo: 0.05 }); one("leather-rub", T, -12, E(17) - T, { on: true, pre: rate(0.7), fi: 0.02, fo: 0.1 }); one("s2-string", T + 0.02, -13, 0.4, { take: 2, pre: rate(0.7) }); hit("tight17", T); one("bb-breath", T + 0.25, -20, 0.4, { take: 1, on: true, pre: rate(1.25) }); to("re"); }
// ==== 18: she goes: bare feet on the boards, then earth, further and further; the thread runs out after her
one("door-creak-real", S(18, 0.02), -20, 0.8, { take: 3, on: true, fi: 0.05, fo: 0.3, p: 0.3 }); [0, 0.24, 0.47, 0.69, 0.9, 1.1].forEach((d, i) => one("iz-barestep", Q.gone18 - 0.12 + d, -17 - 3 * i, 0.2, { take: i % 3, pre: rate(1.1) + LP(4500 - 600 * i), p: 0.2 + 0.08 * i })); one("dr-hair-hiss", Q.gone18, -21, 1.2, { take: 2, on: true, pre: rate(1.1) + HP, fi: 0.1, fo: 0.4, p: 0.2 });
// ==== 19: he pulls; he listens; it is pulled: the cord jumps on the boards. 23 the same, three times
[[Q.pull19, -20], [Q.tug19, -14], ...Q.tug23.map((t, i) => [t, -13 - i])].forEach(([t, db], i) => { one("s2-string", t, db, 0.25, { take: [1, 2, 4, 0, 5][i] }); one("dr-hair-hiss", t, db - 7, 0.22, { on: true, take: i % 4, pre: rate(1.4) + HP, fi: 0.01 }); hit(`tug ${i + 1}`, t); });
breath("s2-scared", 5, Q.tug19 + 0.1, -20, 0.35, { pre: rate(1.12) }); breath("sigh-ghost", 1, Q.take19[1] + 0.05, -24, 0.5, { pre: "atrim=start=0.75,asetpts=PTS-STARTPTS," + rate(1.4) });
// ==== 21: her head comes down: hair and shawl slide over the rail, one joint after the other; the last one, and nothing but her voice
{ const [a, b] = Q.down21; cloth(a, -17, 3, b - a, 0); one("dr-hair-hiss", a + 0.1, -18, b - a - 0.1, { take: 2, on: true, pre: rate(0.8), fi: 0.1, fo: 0.1 }); [0.12, 0.36, 0.55, 0.74, 0.88].forEach((u, i) => joint(a + (b - a) * u, -15 + i, i + 1, 0, 0.72)); one("dr-mattress-creak", a, -17, 0.8, { take: 1, on: true, fi: 0.05 }); to("live"); joint(b, -8, 6, 0, 0.7); hit("down21", b); to("re"); }
// ==== 22: the peanut trembles in his fingers; her lips
for (let t = Q.hold22 - 0.05, i = 0; t < Q.lips22[0]; t += [0.09, 0.13, 0.07, 0.11][i++ % 4]) one("fx:nut-roll", t, -29, 0.04, { on: true, pre: rate(1.1 + 0.05 * (i % 3)), fo: 0.02 });
to("live"); one("tm-smack", Q.lips22[0] + 0.05, -14, 0.14, { take: 0, pre: rate(0.75) }); one("fx:wet-01", Q.lips22[0] + 0.12, -16, 0.25, { on: true, pre: rate(0.8) }); one("tm-smack", Q.lips22[1], -11, 0.14, { take: 2, pre: rate(0.8) }); to("re"); breath("bb-breath", 0, Q.lips22[1] + 0.25, -20, 0.4, { pre: rate(1.2) });
// ==== 24: hand over hand; the cord creaks as it tightens; outside, far, wood SNAPS; then it slides, loose
{ const [a, b] = Q.wind24, n = 5; for (let i = 0; i < n; i++) { one("dr-hair-hiss", a + (b - a) * i / n, -20, 0.24, { on: true, take: i % 4, pre: rate(1 + 0.06 * i), fi: 0.03, p: i % 2 ? 0.2 : -0.2 }); skin(a + (b - a) * (i + 0.5) / n, -22, i); } }
cut("ho-peg", 1, 0.3, Q.tight24 - 0.05, -14, Q.snap24 - Q.tight24 + 0.045, { pre: rate(1.2), fi: 0.05, fo: 0.005 });
to("live"); one("branch-crack", Q.snap24, -3, 0.5, { take: 0, pre: "lowpass=f=6000,aecho=0.9:0.8:70|140:0.22|0.12,", fo: 0.3, p: 0.35 }); one("stick-snap", Q.snap24, -4, 0.3, { take: 1, pre: rate(0.9), fo: 0.2, p: 0.35 }); one("ho-snap", Q.snap24, -9, 0.2, { take: 1, fo: 0.15 }); hit("snap24", Q.snap24); to("re");
[0.03, 0.42, 0.82].forEach((d, i) => one("dr-hair-hiss", Q.loose24 + d, -19 - i, 0.36, { on: true, take: (i + 1) % 4, pre: rate(0.95), fi: 0.05, fo: 0.15, p: 0.2 })); one("steps-leaves", Q.loose24 + 0.1, -26, E(24) - Q.loose24 - 0.1, { on: true, pre: LP(3000), fi: 0.1, fo: 0.1, p: 0.5 }); breath("s2-scared", 3, Q.stare24 + 0.1, -21, 0.6, { pre: rate(1.12) });
// ==== 25: a twig is dragged over the boards; it nods, slower and slower: swish, swish; the claws are out already
{ const [a, b] = Q.drag25; one("bs-nails-wood", a - 0.05, -13, b - a + 0.08, { take: 1, on: true, pre: rate(1.35) + HP, fi: 0.05, fo: 0.03, p: "0.6-0.6*clip((t-" + a.toFixed(2) + ")/0.9,0,1)" }); one("steps-leaves", a, -14, b - a, { take: 1, on: true, pre: rate(1.15) + HP, fi: 0.05, fo: 0.04 }); for (let i = 0; i < 4; i++) one("coin-wood", a + (b - a) * (0.15 + 0.23 * i), -21, 0.05, { pre: rate(0.6) + LP(3000), fo: 0.03 });
  one("ho-peg", b, -17, 0.12, { take: 2, pre: rate(1.5) }); for (let i = 0; i < 5; i++) one("tk-bolo-swing", Q.stop25 + Math.PI / 11 * (i + 0.5), -21 - 2.5 * i, 0.22, { pre: rate(1.7 - 0.08 * i) + "highpass=f=700,", p: i % 2 ? 0.15 : -0.15 }); [0, 1, 2].forEach((i) => claw(Q.claws25[0] + 0.14 * i, -17, i + 2, 0.2)); }
// ==== 26: the empty bowl rocks on the boards and stands (the picture swings with 14 rad/s and dies in .95 s)
to("live"); for (let i = 0; i < 4; i++) { const t = Q.rock26 + (i + 0.5) * Math.PI / 14, db = -11 - 4 * i; one("taps-wood", t, db, 0.16, { take: i % 2, pre: rate(0.8 + 0.05 * i), fo: 0.1, p: i % 2 ? 0.12 : -0.12 }); one("bowl-scrape", t - 0.05, db - 9, 0.12, { on: true, take: 1, fo: 0.05 }); if (!i) hit("bowl 1", t); }
to("re"); breath("s2-scared", 4, S(26, 0.05), -20, 0.4, { pre: rate(1.15) });
// ==== 27: five small fingers; the glass clinks; lamp and glass go over: smash, water, the wick hisses out; the glass rolls long and stops; the teeth in her palm
[0, 0.1, 0.19, 0.29].forEach((d, i) => one("taps-wood", Q.reach27 + d, -23 + i, 0.08, { take: i % 2, pre: rate(1.6 + 0.1 * i) + LP(3500), fo: 0.05, p: -0.3 })); one("s2-marble", Q.tip27 - 0.06, -17, 0.3, { take: 0, p: -0.2 }); one("glass-tap-nail", Q.tip27 + 0.12, -16, 0.4, { p: -0.2 });
const SM = Q.fall27 + 0.14; to("live"); one("s2-marble", Q.fall27, -10, 0.25, { take: 2, p: 0.1 }); one("glass-break", SM - 0.002, -3, 1.1, { on: true, take: 1, fo: 0.6, p: 0.2 }); one("bb-lamp", SM - 0.004, -4, 1.2, { on: true, take: 0, fo: 0.7, p: 0.1 }); one("thump-wood", SM, -5, 0.3, { take: 1, pre: rate(0.8) }); hit("smash27", SM); one("water-plop", SM + 0.06, -14, 0.4, { pre: rate(0.9) }); one("splash-small", SM + 0.05, -12, 0.6, { take: 1, p: -0.1 });
one("sizzle", Q.out27, -14, 1.2, { pre: HP, fi: 0.02, fo: 0.8, p: 0.3 }); one("glass-drag", Q.roll27, -16, 1.1, { on: true, pre: rate(1.15), fi: 0.05, fo: 0.3, p: "0.2-0.7*clip((t-" + Q.roll27.toFixed(2) + ")/1.2,0,1)" }); one("s2-roll", Q.roll27 + 0.05, -13, 1.5, { on: true, pre: rate(0.85), fi: 0.04, fo: 0.3, p: "0.2-0.8*clip((t-" + Q.roll27.toFixed(2) + ")/1.4,0,1)" });
one("teeth-snap", Q.lay27[1], -9, 0.12, { pre: rate(1.1), fo: 0.06 }); one("hs-cup-break", Q.lay27[1], -15, 0.05, { take: 2, pre: rate(1.3), fo: 0.03 }); skin(Q.lay27[1] + 0.01, -17, 0); hit("teeth27", Q.lay27[1]); to("re"); cloth(Q.up27[0], -21, 0, 0.35, 0.1); one("coin-wood", FR27C() + 1.35, -22, 0.12, { pre: rate(1.5), fo: 0.08 });
function FR27C() { return F(27, "C"); }
// ==== 28: SILENCE. Then four claws, slowly.   His breath stops
to("live"); Q.claws28.forEach((t, i) => { claw(t + 0.06, -11 + i, i + 1, 0.25 - 0.05 * i); hit(`claw28 ${i + 1}`, t + 0.06); });
// ==== 29: she runs: earth, bare feet, her breath; peanuts pour out behind her
to("re"); one("run-dirt", Q.run29, -8, E(29) - Q.run29, { on: true, pre: rate(1.1), fi: 0.01, fo: 0.02 }); one("barefoot-run", Q.run29, -13, E(29) - Q.run29, { on: true, take: 1, pre: LP(3500), fi: 0.01, fo: 0.02 }); one("breath-panic", Q.run29 + 0.02, -12, V0("L21") - Q.run29, { on: true, take: 1, pre: rate(1.12) + HP, fi: 0.02, fo: 0.1 }); one("breath-panic", VE("L21", 0.05), -12, E(29) - VE("L21", 0.05), { on: true, take: 0, pre: rate(1.12) + HP, fi: 0.05, fo: 0.02 });
one("ho-peg", S(29, 0.75), -20, 0.4, { take: 0, p: 0.5 }); one("fx:pour", Q.tear29 - 0.12, -8, E(29) - Q.tear29 + 0.1, { on: true, fi: 0.08, fo: 0.015, p: 0.15 }); one("cloth-tear", Q.tear29 - 0.1, -15, 0.25, { fo: 0.15 });
// ==== 30: dead stop in the door, only her breath and the crunch; her shoulders drop
to("live"); one("iz-barestep", Q.stop30 - 0.05, -15, 0.25, { take: 0 }); breath("breath-scared", 0, S(30, 0.03), -16, V0("L22") - S(30) - 0.05, { pre: rate(1.15), fo: 0.15 }); to("re"); breath("sigh-ghost", 1, Q.sag30 + 0.12, -17, 0.5, { pre: "atrim=start=0.75,asetpts=PTS-STARTPTS," + rate(1.3) });
// ==== 31: a knee on the boards; the sack slides out of her arms and falls flat, empty; one peanut rolls and stops
one("thump-wood", Q.kneel31 + 0.15, -18, 0.25, { take: 1, pre: rate(0.8) }); cloth(Q.kneel31, -20, 1, 0.4); one("floorboards", Q.kneel31 + 0.2, -21, 0.5, { take: 1, on: true });
one("s2-sack", Q.drop31 - 0.05, -14, 0.4, { on: true, take: 2, fi: 0.03 }); one("sack-bulge", Q.drop31, -16, Q.flat31 - Q.drop31, { on: true, take: 0, fi: 0.04, fo: 0.03 }); one("vl-cloth-throw", Q.flat31, -8, 0.3, { take: 3, pre: rate(0.75) }); one("sack-thump", Q.flat31, -11, 0.35, { take: 1, pre: rate(1.1) }); hit("flat31", Q.flat31);
one("fx:nut-roll", Q.nut31[0], -9, Q.nut31[1] - Q.nut31[0] + 0.12, { on: true, fo: 0.05, p: "-0.1+0.4*clip((t-" + Q.nut31[0].toFixed(2) + ")/0.7,0,1)" }); 
// ==== 33: the smile in the dark: lips off teeth.   34: a very small hand in hers; a small breath through a finger
one("iz-jawclick", Q.smile33 - 0.05, -18, 0.25, { pre: rate(0.75) }); one("tm-smack", Q.smile33 + 0.03, -22, 0.14, { take: 1, pre: rate(0.7) }); one("re-gasp", Q.hand34 + 0.05, -17, 0.35, { take: 5 }); skin(Q.hand34, -16, 0); cloth(Q.hand34 + 0.1, -24, 2, 0.3); one("hiss-mouth", Q.hush34, -22, 0.3, { take: 2, on: true, pre: rate(1.3) + "highpass=f=1500,", fi: 0.08, fo: 0.15 }); breath("bb-breath", 1, Q.point34 + 0.1, -21, 0.55, { pre: rate(1.15) });
// ==== 35: fur slides over cloth as we go down along it
one("dr-hair-hiss", Q.pan35[0], -19, Q.pan35[1] - Q.pan35[0], { take: 2, on: true, pre: rate(0.7), fi: 0.3, fo: 0.3 });
// ==== 36: the tip flicks: a wet flap; everything stops. She looks down. She breathes in, long. The shawl slides back
to("live"); one("splat", Q.flick36, -7, 0.3, { pre: rate(1.05), fo: 0.18 }); one("vl-cloth-throw", Q.flick36, -12, 0.2, { on: true, take: 3, pre: rate(1.1) }); hit("flick36", Q.flick36); one("splat", Q.flick36 + 2 * Math.PI / 17, -19, 0.18, { pre: rate(1.3) });
joint(Q.down36 + 0.12, -20, 2, 0, 0.7); one("dr-breath", Q.up36 - 0.3, -13, 1.15, { take: 1, on: true, pre: rate(0.72), fi: 0.35, fo: 0.12 }); joint(Q.up36 + 0.05, -17, 5, 0, 0.7); cloth(Q.up36 + 0.12, -17, 3, 0.7, 0); one("dr-hair-hiss", Q.up36 + 0.2, -22, 0.5, { on: true, take: 1, pre: rate(0.8), fi: 0.1 });
// ==== 37: the door creaks shut behind them; the latch, heavy, close; nobody breathes
{ const a = S(37, 0.02), L = Q.latch37; one("door-creak-real", a, -12, L - a - 0.03, { take: 1, on: true, pre: rate(0.9), fi: 0.08, fo: 0.02, p: 0.15 }); one("hinge-squeal", a + 0.05, -21, L - a - 0.1, { on: true, pre: rate(0.7) + LP(3500), fi: 0.08, fo: 0.03, p: 0.25 }); skin(Q.shut37, -12, 0);
  one("door-slam-real", L, -5, 0.6, { take: 1, pre: rate(0.75) + LP(2600), fo: 0.4, p: 0.1 }); one("thump-wood", L, -5, 0.3, { pre: rate(0.7) }); one("cl-lock", L, -4, 0.3, { take: 5, pre: rate(0.75), fo: 0.2, p: 0.1 }); one("bs-latch", L + 0.004, -5, 0.2, { take: 0, pre: rate(0.7), fo: 0.12, p: 0.1 }); hit("latch37", L); one("re-gasp", L + 0.18, -21, 0.3, { take: 1, pre: rate(1.1) }); }
// ==== 38: only breath, joints, one claw on the wood; his one word; her jaw: a wet click. Black: nothing
{ const [a, b] = Q.face38; [0.05, 0.35, 0.65, 0.95].forEach((u, i) => joint(a + (b - a) * u, -17 + i, i + 3, 0, 0.68)); one("low-breath", a - 0.1, -17, V0("L25") - a - 0.1, { take: 1, on: true, pre: rate(0.75), fi: 0.25, fo: 0.25 }); breath("s2-scared", 2, Q.hold38 - 0.1, -22, 0.45, { pre: rate(1.12), p: -0.1 });
  const [c, d] = Q.claw38; claw(c + 0.02, -9, 0, 0.6); hit("claw38", c + 0.02); one("bs-nails-wood", c + 0.05, -16, d - c - 0.05, { take: 0, on: true, pre: "atrim=start=1.2,asetpts=PTS-STARTPTS," + rate(0.8), fi: 0.03, fo: 0.06, p: 0.55 }); claw(d, -12, 2, 0.4);
  const J = VE("L25", 0.17); one("iz-jawclick", J, -8, 0.25, { pre: rate(0.72), fo: 0.12, stop: BLACK }); one("tm-smack", J + 0.01, -12, 0.14, { take: 0, pre: rate(0.65), stop: BLACK }); hit("jaw38", J); }

// ---- the holes. FULL: chewing, music, beds, effects are gone. MUSIC: only the score, the beds and the effects: her jaw goes on.
const bite26 = Math.max(...TJ.bites.map((b) => b[0]).filter((b) => b < E(26))), bite27 = Math.max(...TJ.bites.map((b) => b[0]).filter((b) => b < E(27))), firstOf = (t) => NEXT(t) - 0.03;
const FULL_H = [["2 the eye", Q.stop2, firstOf(Q.stop2)], ["4 dead stop", Q.turn4[1] + 0.05, Q.smile4], ["5 flat", Q.press5 + 0.02, firstOf(Q.press5)], ["10 claws", Q.stop10, S(11)], ["16 wrist", Q.grab16 + 0.23, S(17)], ["26 none", Math.max(bite26 + 0.33, Q.rock26 - 0.02), S(27)],
  ["28 SILENCE", bite27 + 0.33, Q.grab28 - 0.12], ["30 cut dead", S(30), firstOf(S(30))], ["32 still", Q.still32, V0("L24", -0.02)], ["36 to 38", Q.flick36, DUR - PRE]].filter(([, a, b]) => b - a > 0.02);
const MUSIC_H = [["21 her voice", Q.down21[1], S(22)], ["24 snapped", Q.snap24, Q.loose24], ["20 pull", 0, 0]].filter(([, a, b]) => b - a > 0.02), LIVE_H = [["black", BLACK, DUR]];

// ---- mix, master (the end is laid before the beginning, so that filters and limiter know the loop)
const k = ins.length / 2, pre = `${TMP}/pre.wav`, O = ["-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le"], END = `atrim=0:${DUR.toFixed(4)},asetpts=PTS-STARTPTS`;
const gate = (H, ms = 0.008) => `asetnsamples=64,volume='${H.map(([, a, b]) => `(1-min(clip((t-${a.toFixed(3)})/${ms},0,1),clip((${b.toFixed(3)}-t)/${ms},0,1)))`).join("*")}':eval=frame`;
const stem = (b) => { const a = bus.map((v, i) => (v === b ? i : -1)).filter((i) => i >= 0), out = `${TMP}/${b}.wav`; if (!a.length) { ff("-f", "lavfi", "-t", String(DUR), "-i", "anullsrc=r=44100:cl=stereo", ...O, out); return out; }
  const g = `anullsrc=r=44100:cl=stereo:d=${(DUR + 0.01).toFixed(4)}[z];` + a.map((i) => f[i]).join(";") + ";[z]" + a.map((i) => `[a${i}]`).join("") + `amix=inputs=${a.length + 1}:duration=first:normalize=0:dropout_transition=0` + { vo: ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2", bite: `,highpass=f=70,volume=1dB,asoftclip=type=tanh:threshold=0.55,${gate(FULL_H)}`, live: `,${gate(LIVE_H)}`, re: `,${gate([...FULL_H, ...MUSIC_H])}`, bed: `,${gate([...FULL_H, ...MUSIC_H])}` }[b] + `,${END}[o]`;
  let n = 0; const map = new Map(a.map((i) => [i, n++])), gg = g.replace(/\[(\d+):a\]/g, (_, i) => `[${map.get(+i)}:a]`), P = `${TMP}/${b}.txt`; writeFileSync(P, gg); ff(...a.flatMap((i) => ["-i", ins[2 * i + 1]]), "-filter_complex_threads", "2", "-filter_complex_script", P, "-map", "[o]", ...O, out); return out; };
if (process.env.REUSE !== "1") ["vo", "bite", "live", "re", "bed"].forEach(stem);
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR, ch = 1) => { if (ch === 1) extra = ["-af", ["pan=mono|c0=0.5*c0+0.5*c1", extra[1]].filter(Boolean).join(",")]; const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", String(ch), "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], over = (x, id) => { let s = 0, n = 0; for (const [a, b] of TJ.lines[id].voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
// the carve: under each line the band 0.9 to 5 kHz of everything else steps back, by as much as THIS line needs, and a word that a bite falls on gets its own share (measured, up to five rounds); the crack above and the drum below step back only a third of it.
// The first CRUNCH of the film keeps its blow: 45 ms of it come through her first word
const EXTRA = Object.fromEntries(ORDER.map((id) => [id, 3])), WX = {}, rest = `${TMP}/rest.wav`, FIRST = TJ.bites[0][0];
const step = (a, b, d, x, y) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - x).toFixed(3)})/${(x * 0.8).toFixed(3)},0,1),clip((${(b + y).toFixed(3)}-t)/${(y * 0.8).toFixed(3)},0,1)))`;
const duck = (part) => `volume='${[...ORDER.flatMap((id) => TJ.lines[id].voiced.reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.3) l[1] = b; else o.push([a, b]); return o; }, []).map(([a, b]) => step(a, b, EXTRA[id] * part, 0.06, 0.08))), ...Object.values(WX).map(([a, b, d]) => step(a, b, d * part, 0.025, 0.025)), `(1+${part === 1 ? 1.2 : 0.5}*min(clip((t-${(FIRST - 0.006).toFixed(3)})/0.004,0,1),clip((${(FIRST + 0.045).toFixed(3)}-t)/0.02,0,1)))`].join("*")}':eval=frame`;
const carve = (n) => `asetnsamples=128,acrossover=split=900 5000:order=4th[${n}1][${n}2][${n}3];[${n}2]${duck(1)}[${n}4];[${n}1]${duck(0.33)}[${n}5];[${n}3]${duck(0.33)}[${n}6];[${n}5][${n}4][${n}6]amix=inputs=3:normalize=0`;
let M = {}; for (let r = 0; r < 6; r++) {
  const P = `${TMP}/graph.txt`; writeFileSync(P, `[0:a]asplit=2[v][sc];[3:a][4:a]amix=inputs=2:normalize=0[m0];[m0][sc]sidechaincompress=threshold=0.03:ratio=1.7:attack=20:release=200:makeup=1[m1];[m1][1:a][2:a]amix=inputs=3:normalize=0,${carve("m")},asplit=2[r][ro];[v][r]amix=inputs=2:normalize=0,${END}[out];[ro]${END}[rest]`);
  ff(...["vo", "bite", "live", "re", "bed"].flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex_script", P, "-map", "[out]", ...O, pre, "-map", "[rest]", ...O, rest);
  const xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp); for (const id of HAVE) M[id] = over(xv, id) - over(xr, id);
  const bad = HAVE.filter((id) => M[id] < 6.2 && EXTRA[id] < 18), low = HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b], i) => [`${id}:${i}`, a, b, rms(xv, a, b) - rms(xr, a, b)])).filter(([k, , , v]) => v < (k === "L01:0" ? 0 : 2.6) && (WX[k]?.[2] ?? 0) < 14);
  if ((!bad.length && !low.length) || r === 5) break; bad.forEach((id) => { EXTRA[id] = Math.min(18, EXTRA[id] + (6.6 - M[id]) * 0.8); }); low.forEach(([k, a, b, v]) => { WX[k] = [a, b, Math.min(14, (WX[k]?.[2] ?? 0) + 3.2 - v)]; });
}
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null; const WRAP = 1;
for (let p = 0; p < 7; p++) {
  ff("-i", pre, "-filter_complex", `[0:a]asplit=2[a][b];[a]atrim=start=${(DUR - WRAP).toFixed(4)},asetpts=PTS-STARTPTS[t];[t][b]concat=n=2:v=0:a=1,highpass=f=42,volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.80:attack=1.5:release=70:level=false,aresample=44100,atrim=start=${WRAP}:duration=${DUR.toFixed(4)},asetpts=PTS-STARTPTS[o]`, "-map", "[o]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", mixPath);
  m = loud(mixPath); if (Math.abs(m.I + 14) < 0.12) break; gain += -14 - m.I;
}

// ---- checks
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| begun later so that their hit is heard:", late.join(" ") || "none", "| still cut before it:", missed.join(" ") || "none");
const fm = pcm(mixPath), xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp), rf = pcm(rest), bf = pcm(`${TMP}/bite.wav`);
console.log("line: dB over all the rest (1-4 kHz) / level in the mix / carve:", HAVE.map((id) => `${id} ${M[id].toFixed(1)}/${over(fm, id).toFixed(1)}/${EXTRA[id].toFixed(0)}`).join("  "));
console.log("under 6 dB:", HAVE.filter((id) => M[id] < 6).join(" ") || "none", MISSING.length ? `| no recording yet: ${MISSING.join(" ")}` : "");
console.log("words less than 2 dB over the rest:", HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b]) => [`${id} ${w}`, rms(xv, a, b) - rms(xr, a, b)])).filter((r) => r[1] < 2).map(([w, d]) => `${w} ${d.toFixed(1)}`).join("  ") || "none");
console.log("per shot, rms/peak (whole mix):", TJ.shots.map((s) => `${s.shot}:${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)}`).join("  "));
console.log("per shot, without voices:", TJ.shots.map((s) => `${s.shot}:${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)}`).join("  "));
const inside = (t) => ORDER.some((id) => TJ.lines[id].voiced.some(([a, b]) => t > a - 0.12 && t < b + 0.02));
const v100 = HAVE.map((id) => Math.max(...Array.from({ length: Math.floor((LINE[id].end - LINE[id].at) / 0.02) }, (_, i) => rms(fm, LINE[id].at + i * 0.02, LINE[id].at + i * 0.02 + 0.1)))).sort((a, b) => a - b)[HAVE.length >> 1];
for (const kd of ["nut", "far", "teeth", "tail"]) { const L = TJ.bites.filter((b) => b[2] === kd && !inside(b[0])).map(([t]) => rms(fm, t - 0.01, t + 0.09)); if (L.length) console.log(`the crunch, ${kd}, alone (${L.length}): loudest 100 ms ${Math.min(...L).toFixed(1)} to ${Math.max(...L).toFixed(1)} dB, middle ${L.sort((a, b) => a - b)[L.length >> 1].toFixed(1)} (the loudest 100 ms of a line, middle: ${v100.toFixed(1)})`); }
// the clock: each hit on its own bus, the steepest rise (3 ms windows) in ms from the cue
const HZ = 44100, B44 = pcm(`${TMP}/bite.wav`, [], HZ), rs = pcm(rest, ["-af", "highpass=f=200"], HZ), env = (a, t) => { let s = 0; const i0 = Math.round(t * HZ); for (let i = i0; i < i0 + 132; i++) s += (a[i] ?? 0) ** 2; return Math.sqrt(s / 132); };
const onset = (a, t, w = 0.024) => { let best = 0, at = 0, top = 0; for (let d = -w; d <= w; d += 0.001) top = Math.max(top, env(a, t + d)); for (let d = -w; d <= w; d += 0.001) { const g = env(a, t + d) - env(a, t + d - 0.004); if (g > best) { best = g; at = d; } } return [Math.round(at * 1000) + 1, Math.round(dB(top) + gain)]; };
const bo = TJ.bites.map(([t]) => onset(B44, t)); console.log(`bites, steepest rise from the clock: ${Math.min(...bo.map((o) => o[0]))} to ${Math.max(...bo.map((o) => o[0]))} ms over ${bo.length} bites; over 15 ms:`, TJ.bites.filter((_, i) => Math.abs(bo[i][0]) > 15).map((b) => b[0]).join(" ") || "none");
console.log("hits, steepest rise in ms from the cue (level dB):", HITS.filter(([n]) => !["nut", "far", "teeth", "tail"].includes(n)).map(([n, t]) => { const [d, l] = onset(rs, t); return `${n} ${d}(${l})`; }).join("  "));
const downIn = (t) => { const ref = Math.max(rms(rf, t - 0.12, t), -60); let d = 0; while (d < 0.2 && rms(rf, t + d, t + d + 0.006) > ref - 30 && rms(rf, t + d, t + d + 0.006) > -62) d += 0.002; return Math.round(d * 1000); };
console.log("stops: ms until everything but voice and live is gone:", [["stop2", Q.stop2], ["stop10", Q.stop10], ["still32", Q.still32], ["end of 29", S(30)]].map(([n, t]) => `${n} ${downIn(t)}`).join("  "));
console.log("holes, all without the voices (rms dB):", FULL_H.map(([n, a, b]) => `${n} ${a.toFixed(2)}-${b.toFixed(2)}: ${(rms(rf, a + 0.012, b - 0.012) + gain).toFixed(0)}`).join("  "));
console.log("real silence: 28 for", (Q.claws28[0] + 0.05 - bite27 - 0.35).toFixed(2), "s at", rms(fm, bite27 + 0.36, Q.claws28[0] - 0.03).toFixed(0), "dB | 10 for", (Q.claws10[0] + 0.1 - Q.stop10).toFixed(2), "s at", rms(fm, Q.stop10 + 0.02, Q.claws10[0] + 0.03).toFixed(0), "| 32 for", (V0("L24") - Q.still32).toFixed(2), "s at", Math.max(rms(fm, Math.max(VE("L23"), Q.still32) + 0.15, V0("L24", -0.05))).toFixed(0), "| black", rms(fm, BLACK + 0.03, DUR - PRE - 0.02).toFixed(0));
{ const gaps = {}; used.forEach(([t, id]) => (gaps[id] ??= []).push(t)); let near = 99, who = ""; for (const [id, T] of Object.entries(gaps)) for (let i = 1; i < T.length; i++) if (T[i] - T[i - 1] < near) { near = T[i] - T[i - 1]; who = `${id} at ${T[i - 1]} and ${T[i]}`; } console.log(`no loop: ${used.length} crunches from ${Object.keys(gaps).length} recordings; the same one comes back after ${near.toFixed(1)} s at the earliest (${who}), then at another speed`); }
{ const L = []; for (let t = 0; t < DUR - 0.08; t += 0.02) L.push([t, rms(fm, t, t + 0.08)]); L.sort((a, b) => b[1] - a[1]); const top = []; for (const [t, v] of L) if (top.every(([u]) => Math.abs(u - t) > 0.6)) { top.push([t, v]); if (top.length === 12) break; } console.log("the twelve loudest places (80 ms, voices too):", top.map(([t, v]) => `${t.toFixed(2)} (shot ${shotOf(t)}) ${v.toFixed(1)}`).join("  ")); }
const f44 = pcm(mixPath, [], HZ, 2), nX = f44.length / 2; let jump = 0; for (let i = nX - 200; i < nX - 1; i++) jump = Math.max(jump, Math.abs(f44[2 * i + 2] - f44[2 * i])); let co = 0, l2 = 0, r2 = 0; for (let i = 0; i < nX; i++) { co += f44[2 * i] * f44[2 * i + 1]; l2 += f44[2 * i] ** 2; r2 += f44[2 * i + 1] ** 2; }
console.log(`loop: step from the last sample to the first ${Math.abs(f44[0] - f44[2 * (nX - 1)]).toFixed(4)} (biggest step in the last 5 ms ${jump.toFixed(4)}), level last 50 ms ${rms(fm, DUR - 0.05, DUR).toFixed(0)}, first 50 ms ${rms(fm, 0, 0.05).toFixed(0)} | left/right correlation ${(co / Math.sqrt(l2 * r2)).toFixed(2)}`);
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join(" ")).join("\n"));
