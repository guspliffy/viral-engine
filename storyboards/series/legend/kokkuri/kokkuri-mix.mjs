// Sound mix for The coin game: voices + score and clock and COIN (sound/score.py) + real effects -> mix at the board's 1x clock, stereo.
// REBUILD after new voice takes (vo/Lxx.wav + Lxx.words.json in /mnt/project-files/videos/folklore-legend/kokkuri/vo), from the repo root, one after the other, nothing typed by hand:
//   python3 storyboards/series/legend/kokkuri/make-timing.py                 # takes -> out/legend-kokkuri/vo + timing.json
//   nice -n 19 python3 storyboards/series/legend/kokkuri/sound/score.py      # timing.json -> sound/{score,pulse,coin}.ogg + score.json  (needs out/instruments/{vsco,vcsl}: tools/sound/horror-cues.py says how to clone)
//   nice -n 19 node storyboards/series/legend/kokkuri/kokkuri-mix.mjs        # -> /mnt/project-files/videos/folklore-legend/kokkuri/sound/mix-1x.wav (or [out.wav]); prints LUFS, dBTP, every line's margin; "under 6 dB" must say none
// Nothing here is a typed board time: shots, framings, cues, words and voEnd come from timing.json, the beats and the phrase from sound/score.json.
// Six buses: THE SHOVE of 24 (its own soft clip: body, not a spike; nothing else in the film comes near it) | THE BURST of 48 (the same way, a step below it) | THE MARKS (one claw stroke for every answer, always the same file, no hole swallows them) | VOICES | THE COIN (alone in 3, 15 and the glide of 20) | the rest (score, clock, effects; steps back under every line, and has real holes: HOLES).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness, all measured. Files come through shelf() or are this film's own cuts (sound/fx, see cuts.py; all CC0).
// L33 is Mama behind the paper doors; L36 begins as her and breaks (sound/voice36.py, made new in every run).
// L23 comes OUT OF THE MOUTH (small wooden room + an octave lower copy at -14 dB); 15 % of it already in "One answer is a lie".
// A line without a recording (timing.json "draft", or no file) stays silent in its slot, everything else is there; its margin is then worked out with the usual loudness of its speaker ("no recording yet").
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), SC = JSON.parse(readFileSync(D + "sound/score.json", "utf8")), Q = TJ.cues;
if (Math.abs(SC.end - TJ.end) > 1e-6) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/kokkuri/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = "out/a1/mix", VO = "out/legend-kokkuri/vo"; mkdirSync(TMP, { recursive: true });
const BEAST = `${TMP}/L36-beast.wav`; console.log(execFileSync("python3", [D + "sound/voice36.py", `${VO}/L36.wav`, BEAST], { encoding: "utf8" }).trim());
const DUR = TJ.end, BLACK = TJ.black, PRE = 0.1, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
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
const STAND = process.env.STANDIN, TAKE = (id) => id === "L36" ? BEAST : (STAND && existsSync(`${STAND}/${id}.wav`) ? `${STAND}/${id}.wav` : `${VO}/${id}.wav`);      // STANDIN=dir: other takes in the empty slots, only to measure
const HAVE = ORDER.filter((id) => (!(TJ.draft ?? []).includes(id) && existsSync(`${VO}/${id}.wav`)) || TAKE(id).startsWith(STAND + "/")), MISSING = ORDER.filter((id) => !HAVE.includes(id));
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

// ---- voices: [dB over the usual level, eq]
const LIFT36 = "equalizer=f=4300:t=o:w=1.3:g=3.8,", VOX = { N: [1.2, ""], M: [1.4, ""], Y: [1.4, ""], L05: [2.2, "equalizer=f=240:t=o:w=1.4:g=2.5,equalizer=f=3000:t=o:w=1.4:g=2,"], L28: [2.4, "equalizer=f=3000:t=o:w=1.4:g=1.5,"], L23: [2.2, ""], L24: [1.4, LIFT36], L02: [1.4, LIFT36], L26: [2.0, LIFT36 + "equalizer=f=190:t=o:w=1.2:g=2,"], L09: [4.4, ""], L11: [3.7, ""], L19: [1.8, ""], L10: [2.0, ""],
  A: [1.4, ""], L33: [1.8, "highshelf=f=3600:t=q:w=0.7:g=-7,equalizer=f=420:t=o:w=1.4:g=2,"], L36: [2.6, "equalizer=f=2200:t=o:w=1.6:g=2,"], L35: [1.6, ""] };
const VG = {};
for (const id of HAVE) {
  const p = TAKE(id), [db, ex] = VOX[id] ?? VOX[LINE[id].spk] ?? [0, ""], at = LINE[id].at;
  const m = level(p, `highpass=f=80,${ex}silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,`), end = id === "L26" ? `,atrim=0:${(BLACK + 0.03 - at).toFixed(3)},afade=t=out:st=${(BLACK - at).toFixed(3)}:d=0.03` : "";
  VG[id] = `highpass=f=80,${ex}volume=${(-19.5 + db - m.mean).toFixed(2)}dB`; add(p, at, `${VG[id]},alimiter=limit=0.9:level=false${end}`);
}
// the mouth: room = the small wooden room on the voice (rendered first, then set by measured loudness: afir scales differently in every ffmpeg), throat = the same voice an octave lower;
// db = below the voice itself; from = board time from which it is there
const wet = (id, db, from = 0) => {
  if (!HAVE.includes(id)) return;
  const p = `${TMP}/${id}-room.wav`; ff("-i", TAKE(id), "-i", `${D}sound/fx/room.wav`, "-filter_complex", `[0:a]aformat=channel_layouts=mono,aresample=44100,${VG[id]},apad=pad_dur=0.5[v];[v][1:a]afir=dry=1:wet=1:gtype=none:irfmt=input[o]`, "-map", "[o]", "-ar", "44100", "-c:a", "pcm_f32le", p);
  const v = level(TAKE(id), `${VG[id]},`), r = level(p, ""); if (r.mean < -60) throw new Error(`${id}: the room is silent`);
  add(p, LINE[id].at, `volume=${(v.mean + db - r.mean).toFixed(2)}dB${from ? `,volume='clip((t-${(from - LINE[id].at).toFixed(3)})/0.04,0,1)':eval=frame` : ""}`); rows.push([`room ${id}`, LINE[id].at.toFixed(2), `${db} under the voice`]);
};
const throat = (id, db, from = 0) => HAVE.includes(id) && add(TAKE(id), LINE[id].at, `${VG[id]},asetrate=22050,aresample=44100,atempo=2.0,lowpass=f=1100,volume=${db}dB${from ? `,volume='clip((t-${(from - LINE[id].at).toFixed(3)})/0.04,0,1)':eval=frame` : ""}`);
wet("L23", -8); throat("L23", -14);
const LIE = W("L06", "One", -0.03); wet("L06", -24.5, LIE); throat("L06", -30.5, LIE);        // 15 % of it: nobody notices the first time
wet("L33", -11);                                                                               // behind the paper, in a small hallway
wet("L25", -11);                                                                               // a little lonely room

// ---- score, clock and coin are already on the board clock
const ON = process.env.ONLY, speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const under = (dip) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => { const s = Math.max(0, a - 0.14); return `min(clip((t-${s.toFixed(3)})/0.12,0,1),clip((${(b + 0.22).toFixed(3)}-t)/0.2,0,1))`; }).join("+")}))`;
BUS = "coin"; add(D + "sound/coin.ogg", 0, `volume='${(1 / SC.scale.coin).toFixed(4)}*${under(3)}':eval=frame`);
// THE COUNT: a claw scratches one stroke into the paper for every answer: the same file at the same strength (in 20 it stands beside a drum: a little more). In 46, on "two", the two strokes answer from far away, in an empty room
const FX = (n) => `${D}sound/fx/${n}.ogg`, MARK = [-9, -9, -9, -4];
BUS = "mark"; Q.mark.forEach((t, i) => add(FX("mark"), t - 0.002, `volume=${MARK[i] + 3}dB`, -0.25));
const ECHO = [WE("L35", "two", 0.03), WE("L35", "two", 0.03) + 0.19]; { const p = `${TMP}/mark-far.wav`; ff("-i", FX("mark"), "-i", `${D}sound/fx/room.wav`, "-filter_complex", "[0:a]aformat=channel_layouts=mono,aresample=44100,highpass=f=300,lowpass=f=3400,apad=pad_dur=0.4[v];[v][1:a]afir=dry=1:wet=1:gtype=none:irfmt=input[o]", "-map", "[o]", "-ar", "44100", "-c:a", "pcm_f32le", p); const m = level(p, ""); ECHO.forEach((t, i) => add(p, t, `volume=${(-21 - 2 * i - m.peak).toFixed(2)}dB`, -0.35 + 0.2 * i)); }
BUS = ON === "fx" ? "off" : "re";
add(D + "sound/score.ogg", 0, `volume='${(1 / SC.scale.score).toFixed(4)}*${under(3.5)}':eval=frame`, "st");
add(D + "sound/pulse.ogg", 0, `volume='${(1 / SC.scale.pulse).toFixed(4)}*${under(2)}':eval=frame`, "st");

BUS = ON === "music" ? "off" : "re";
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
// small helpers of this film (Mio sits left, Yui right)
const cloth = (t, db, k = 0, len = 0.5, p = 0) => one(["vl-cloth-throw", "iz-cloth", "s2-sheet", "mp-rustle", "bb-cloth"][k % 5], t, db, len, { take: k >> 1, on: true, fi: 0.02, pre: "highpass=f=180,", p });
const breath = (id, take, t, db, len, { pre = "", p = 0, fo = 0.25, stop = 0 } = {}) => one(id, t, db, len, { take, on: true, pre: "highpass=f=200," + pre, fi: 0.03, p, fo, stop });
const joint = (t, db, k = 0, p = 0, r = 0.8) => one("iz-knuckle", t, db, 0.12, { take: k % 8, pre: rate(r), fo: 0.04, p });                       // its finger, one joint
const neck = (t, len, db, k = 0, p = 0) => { cut("lt-root-creak", 0, [1.82, 2.3, 2.62][k % 3], t, db, len, { pre: rate([1, 0.9, 1.1][k % 3]), fi: 0.03, fo: 0.02, p }); };   // its neck, a rope of dry wood
const fur = (t, db, len = 0.7, k = 0, p = 0) => { one("dr-hair-hiss", t, db, len, { take: k % 4, on: true, pre: rate(0.75), fi: 0.06, p }); one("sack-bulge", t, db - 3, len, { take: k % 4, on: true, pre: HP + LP(1800), fi: 0.06, p }); };
const claw = (t, db, k = 0, pre = "", p = 0) => { one("iz-claw-tap", t, db, 0.16, { take: k % 3, pre: rate(0.7) + pre, fo: 0.08, p }); one("bone-clack-earth", t, db - 4, 0.2, { take: k % 8, pre: rate(0.9) + pre, fo: 0.1, p }); };
const ROOM = [["iz-flame", 0], ["cl-room", 0], ["cl-room", 1]];
const candle = (a, b, db, o = {}) => bed([["torch-flame", 0]], a, b, db, { pre: "highpass=f=350,lowpass=f=5200,", fi: 0.15, fo: 0.03, ...o });
// a finger that trembles on a coin that trembles on wood
const chatter = (a, b, db, k0 = 0) => { for (let t = a, i = k0; t < b - 0.03; t += [0.071, 0.113, 0.062, 0.148, 0.083, 0.095][i++ % 6]) cut("coin-wood", 0, 0.0, t, db - [0, 5, 2, 7, 3][i % 5], 0.028, { pre: rate(0.8 + 0.04 * (i % 4)), fo: 0.02, fi: 0.001 }); };

// ==== 1 and 30: IT COMES DOWN: a breath, dry wood that creaks faster and faster, and stops dead
const fall = (n, drop, moon) => {
  const a = S(n); neck(a, drop - a - 0.004, -9, 1); one("hinge-squeal", a + 0.02, -21, drop - a - 0.02, { on: true, pre: rate(0.6) + HP, fo: 0.01, fi: 0.04 });
  one("thump-wood", drop, -5, 0.3, { take: 1, pre: rate(0.9), fo: 0.2 }); one("bone-clack-earth", drop, -11, 0.2, { take: 3, fo: 0.1 });
  if (!moon) breath("iz-wetbreath", 0, a, -13, 0.8, { pre: rate(0.72) });
  one("lt-joints", drop + 0.1, -17, 0.5, { on: true, pre: rate(0.75), p: moon ? 0.25 : 0 });                                     // the neck above goes on settling
};
fall(1, Q.drop1, false);
one("iz-jawclick", Q.drop1 + 0.14, -17, 0.3, { take: 1, pre: rate(0.7) }); one("iz-drool", Q.drop1 + 0.2, -19, 0.5, { on: true, take: 0, fi: 0.05 });
one("drip", Q.spit1, -12, 0.3, { take: 1, pre: rate(1.15) }); one("iz-hairfinger", Q.spit1 + 0.05, -21, 0.3, { on: true, pre: HP });
candle(0.05, E(2), -44, { fi: 0.2 });
// ==== 2: she swallows it
breath("s2-scared", 1, S(2, 0.02), -18, 0.19, { p: 0.15, fo: 0.05 }); cloth(VE("L02", 0.08), -27, 2, 0.3, 0.2);
// ==== 3: THE COIN, and nothing else.   4: a wet breath at her ear, twice; a drop
breath("iz-wetbreath", 1, S(4, 0.02), -14, 0.6, { pre: rate(0.7), p: 0.45 }); breath("low-breath", 0, VE("L03", -0.02), -13, 0.62, { pre: rate(0.95), p: 0.45, stop: S(5) }); one("iz-drool", S(4, 0.9), -20, 0.4, { on: true, take: 0, p: 0.4 });
candle(S(4), E(5), -45);
// ==== 5: the third finger: four joints, a wet tap; it drags the coin off to the side; she slips, only the tip hangs on; on "belongs" she jabs it back
[-0.24, -0.17, -0.105, -0.05].forEach((s, i) => joint(Q.black5 + s, -14 + i, i, 0.1, 0.75)); one("splat", Q.black5, -14, 0.25, { pre: rate(1.5), fo: 0.12 }); claw(Q.black5, -10, 1); cut("coin-wood", 1, 0, Q.black5 - 0.004, -7, 0.05, { fi: 0.001, fo: 0.03 });
cut("coin-wood", 0, 0, F(5, "B", 0.12), -17, 0.04, { pre: rate(0.85), fi: 0.001, fo: 0.03 });                                                       // B: the coin tips under the black finger ..
cut("coin-wood", 0, 0, Q.slip5 - 0.07, -12, 0.04, { fi: 0.001, fo: 0.03 }); one("leather-rub", Q.slip5 - 0.07, -19, 0.13, { on: true, pre: rate(1.4), fo: 0.04 });          // .. and jerks (its scrape is on the coin bus), her finger slides off over the rim, wet
one("fx:wax-tip", Q.slip5 - 0.05, -14, 0.18, { on: true, pre: rate(1.25), fo: 0.01 }); one("tk-wet-slide", Q.slip5 - 0.04, -19, 0.2, { take: 3, on: true, pre: rate(1.4), fo: 0.05 }); breath("s2-scared", 3, Q.slip5 + 0.02, -17, 0.5, { p: 0.1 });
chatter(Q.slip5 + 0.12, Q.back5 - 0.06, -24); one("hand-pat", Q.back5 + 0.05, -11, 0.2, { take: 1, pre: rate(1.3) }); cut("coin-wood", 0, 0, Q.back5 + 0.05, -10, 0.06, { fi: 0.001, fo: 0.04 }); breath("hiss-mouth", 0, VE("L04", 0.02), -20, 0.25);
// ==== 6: out of wet fur; the braid; her head
one("flesh-squelch", Q.hand6 + 0.1, -11, 0.45, { take: 1, pre: rate(0.8) }); fur(Q.hand6, -13, 0.75, 1); one("tk-wet-slide", Q.hand6, -15, 0.5, { take: 1, on: true, fi: 0.04 });
one("s2-string", Q.grab6, -12, 0.25, { take: 1 }); one("leather-rub", Q.grab6, -15, 0.16, { on: true, pre: rate(1.2) });
one("ho-snap", Q.yank6, -6, 0.16, { take: 1, fo: 0.08 }); one("iz-hairrip", Q.yank6, -8, 0.25, { take: 1, fo: 0.1 }); one("tk-bolo-swing", Q.yank6 - 0.02, -14, 0.25); one("gasp", Q.yank6 + 0.09, -7, 0.36, { take: 0, p: 0.25, fo: 0.08, stop: V0("L05", -0.01) });
one("pearls-rattle", F(6, "B", 0.02), -18, 0.9, { take: 3, p: 0.2 }); one("keys-jingle", F(6, "B", 0.1), -25, 0.6, { take: 1, pre: rate(1.3) + HP, p: 0.3 }); breath("low-breath", 1, VE("L05", 0.0), -15, 0.5, { pre: rate(0.8), stop: S(7, 0.05) });
candle(S(6), E(6), -45);
// ==== 7: it is there at once and sinks the last bit; its finger lies down on its teeth, bone on bone; her braid is still held: taut hair creaks, again in his pause; on "lie" the teeth touch, with his voice
const LAY7 = Math.min(Q.hush7, S(7, 0.62));                             // the picture lays it down there (scene-a hush7), and tugs at her braid at 0, .66 and 1.25
neck(S(7, 0.005), 0.3, -15, 0); fur(S(7, 0.0), -21, 0.5, 2); [-0.27, -0.19, -0.12, -0.06].forEach((d, i) => joint(LAY7 + d, -19 + i, 5 + i));
one("bone-clack-earth", LAY7, -2, 0.12, { take: 1, pre: rate(1.15), fo: 0.05 }); one("bone-clack-earth", LAY7 + 0.045, -13, 0.1, { take: 3, pre: rate(1.3), fo: 0.05 }); one("iz-jawclick", LAY7, -4, 0.2, { take: 0 });
const taut = (t, db, len, k = 0) => { cut("tm-hairwood", 0, [0.98, 1.92][k % 2], t, db, len, { pre: rate(0.85), fi: 0.05, fo: 0.08, p: 0.4 }); one("leather-rub", t + 0.03, db - 3, len, { on: true, pre: rate(1.5) + HP, fi: 0.05, p: 0.4 }); };
taut(S(7, 0.02), -18, 0.42, 0); taut(S(7, 0.66), -19, 0.3, 1); taut(S(7, 1.25), -16, 0.4, 0); one("iz-jawclick", W("L06", "lie", 0.02), -20, 0.15, { take: 2, pre: rate(0.8) });
breath("dr-breath", 0, S(7, 1.45), -18, 0.55, { pre: rate(0.7) }); candle(S(7), E(8), -45);
// ==== 8 T: the coin goes home by itself (its light scrape is on the coin bus, a sinking bow in the score): two sleeves after it over the paper; the shadow is a creak and a breath once it stands.   A, B: the candle; the beast beside her
cloth(Q.home8[0] + 0.05, -27, 1, 0.45, 0.2); cloth(Q.home8[0] + 0.55, -28, 4, 0.35, -0.2); cut("coin-wood", 0, 0, Q.home8[1], -26, 0.04, { pre: rate(0.85), fi: 0.001, fo: 0.03 }); neck(Q.home8[1] + 0.06, 0.26, -19, 2, 0.4); breath("dr-breath", 1, Q.home8[1] + 0.05, -20, 0.6, { pre: rate(0.62), p: 0.5, stop: F(8, "A", 0.25) });
one("iz-jawclick", W("L07", "something", 0.02), -24, 0.15, { take: 2, pre: rate(0.8), p: 0.5 }); one("snuff", VE("L07", 0.02), -23, 0.4, { pre: rate(1.2) });
// ==== 9: the skull swings over to her; she sniffs; the clock has stopped; the skull tilts, an ear flips
neck(S(9, 0), 0.2, -17, 1, 0.4); fur(S(9, 0), -21, 0.3, 1, 0.4);
one("sniff-real", S(9, 0.1), -13, 0.34, { take: 1, lead: 0.2, p: -0.3, fo: 0.1, stop: V0("L08", 0.02) }); cloth(S(9, 0.02), -22, 4, 0.3, -0.3); one("s2-neck", Q.tilt9 + 0.06, -12, 0.5, { take: 0, pre: rate(0.85) }); neck(Q.tilt9 - 0.02, 0.3, -17, 2); one("wing-flap", Q.tilt9 + 0.36, -18, 0.2, { take: 5, pre: rate(1.5), p: 0.3 });
candle(S(9), E(10), -45);
// ==== 10 A: both laugh, one over the other; between them dry teeth begin to laugh too.   10 C: the same laugh, too loud, too near, and nobody has seen it. The jaw cuts it
const C10 = F(10, "C"), CUT10 = Q.snap11 - 0.002, LY = Q.laugh10, LM = LY + 0.2;
const teeth = (a, b, d0, d1) => { for (let t = a, i = 0; t < b; t += 0.112, i++) { const u = (t - a) / (b - a); one("bone-clack-earth", t, d0 + (d1 - d0) * u, 0.1, { take: i % 8, pre: rate(0.75), fo: 0.05 }); if (i % 2 === 0) one("iz-jawclick", t + 0.03, d0 - 1 + (d1 - d0) * u, 0.1, { take: i % 4, pre: rate(0.7), fo: 0.05 }); } };
cut("fx:laugh-yui", 0, 0, LY, -12, C10 - LY + 0.01, { fo: 0.01, p: 0.35 }); cut("fx:laugh-mio", 0, 0, LM, -13, C10 - LM + 0.01, { fo: 0.01, p: -0.35 }); teeth(LY + 0.42, C10 - 0.05, -21, -18);
cut("fx:laugh-yui", 0, C10 - LY, C10, -9.5, CUT10 - C10, { fi: 0.01, fo: 0.004, p: 0.35 }); cut("fx:laugh-mio", 0, C10 - LM, C10, -10.5, CUT10 - C10, { fi: 0.01, fo: 0.004, p: -0.35 });
teeth(C10 + 0.05, Q.snap11 - 0.05, -18, -12); one("laugh-deep", C10, -14, CUT10 - C10, { on: true, pre: rate(0.92) + HP, fi: 0.3, fo: 0.004 });
// ==== 11: SNAP: bone, wood, teeth, two frames. Then the storm
const SN = Q.snap11, [T0, T1] = Q.tear11;
one("teeth-snap", SN, -5, 0.066, { pre: rate(0.8), fo: 0.03 }); one("neck-snap", SN, -7, 0.066, { fo: 0.03 }); one("jg-hyoshigi", SN, -6, 0.066, { pre: rate(0.8), fo: 0.03 }); one("branch-crack", SN, -8, 0.066, { take: 0, fo: 0.03 });
one("wind-gust", SN + 0.08, -13, T1 - SN + 0.25, { on: true, pre: rate(1.3), fi: 0.06, fo: 0.3 }); one("fire-whoosh", SN + 0.2, -16, 0.8, { pre: HP, fo: 0.3 });
one("bs-nails-wood", SN + 0.12, -8, T0 - SN - 0.1, { take: 0, on: true, pre: "atrim=start=1.2,asetpts=PTS-STARTPTS," + rate(1.3), p: "-0.8+1.6*clip((t-" + SN.toFixed(2) + ")/1,0,1)", fo: 0.05 });
one("mp-scratch", T0, -9, T1 - T0, { take: 1, on: true, pre: rate(1.1), p: 0.4, fo: 0.02 }); one("paper-rip", T0 + 0.05, -10, T1 - T0, { pre: rate(0.95), p: -0.2, fo: 0.03 }); one("ks-cloth-rip", T0 + 0.2, -11, 0.3, { take: 0 });
one("metal-clank", T1, -1, 0.8, { pre: rate(0.75), fo: 0.5 }); one("pot-bang", T1, -1, 0.5, { fo: 0.3 }); one("spoon-cup", T1 + 0.1, -13, 0.3, { pre: rate(0.7) }); one("splat", T1 + 0.09, -13, 0.4, { pre: rate(1.1) }); one("thump-wood", T1, -2, 0.4, { take: 0 });
cloth(T0 + 0.05, -14, 0, 0.5, -0.5); cloth(T0 + 0.1, -14, 5, 0.5, 0.5); breath("breath-panic", 0, T1 + 0.3, -17, 1.2, { p: -0.3 }); breath("s2-scared", 2, T1 + 0.55, -18, 0.6, { p: 0.3 });
[0.28, 0.42, 0.52, 0.6, 0.66, 0.71].forEach((s, i) => cut("metal-clank", 0, 0.65, T1 + s, -18 - 2 * i, 0.07, { pre: rate(0.75), fo: 0.05, fi: 0.001 })); candle(T1 + 0.5, E(11), -41);
// ==== 40: hot wax in two waves over both fingers: both hiss through closed teeth, nobody lets go; behind them it begins to breathe
Q.wax40.forEach((t, i) => { one("cg-iron-hiss", t, -10 + i, [0.8, 0.75][i], { take: i, on: true, pre: HP + "lowpass=f=9000,", fi: 0.012, fo: 0.45 }); one("sizzle", t + 0.02, -13, 0.7, { on: true, fi: 0.03, fo: 0.4 }); one("splat", t, -14, 0.3, { pre: rate(1.3 - 0.2 * i) });
  one("hiss-mouth", t + 0.2, -8 + i, 0.5, { take: [0, 2][i], pre: rate([1.0, 0.95][i]) + "highpass=f=900,", fi: 0.02, fo: 0.15, p: 0.4 }); one("hiss-mouth", t + 0.3, -9 + i, 0.5, { take: [2, 0][i], pre: rate([1.3, 1.25][i]) + "highpass=f=1100,", fi: 0.02, fo: 0.15, p: -0.4 }); });
one("fx:scream-2", Q.wax40[1] + 0.12, -15, 0.4, { on: true, pre: rate(0.95), fi: 0.04, fo: 0.08, p: -0.25 }); breath("s2-scared", 0, Q.wax40[0] + 0.62, -17, 0.2, { p: 0.35, fo: 0.05 }); chatter(Q.wax40[0] + 0.15, E(40), -21, 2);
// ==== 41: its breath, wet and slow, right beside her; it hears the word and stops breathing (tilt41): dry wood turns, and then it only listens
{ const TL = Q.tilt41, B0 = TL - 0.72; breath("iz-wetbreath", 0, B0, -13, TL - B0, { pre: rate(0.62), p: 0.45, fo: 0.02 }); breath("low-breath", 1, B0 + 0.05, -14, TL - B0 - 0.05, { pre: rate(0.85), p: 0.45, fo: 0.02 }); neck(TL + 0.01, 0.22, -17, 2, 0.45); }
candle(S(40), E(41), -45);
// ==== 42: the coin glides home (coin bus); the shadow slips off the paper like a cloth. When the coin lies still both girls let their breath go; outside the crickets are there again.   43: she turns, she looks, a small laugh of air
const NIGHT = Q.home42[1] - 0.35, STOP = Q.lift45[1];
cloth(Q.home42[0] + 0.32, -29, 3, 0.6, 0.5); cloth(Q.home42[0] + 0.7, -31, 1, 0.5, 0.7);
breath("breath-slow", 0, Q.home42[1] + 0.02, -17, 0.55, { pre: "highpass=f=400," + rate(1.15), p: 0.35, fo: 0.3 }); breath("sigh-ghost", 1, Q.home42[1] + 0.16, -18, 0.4, { pre: "atrim=start=0.75,asetpts=PTS-STARTPTS," + rate(1.35), p: -0.3, fo: 0.2 });
bed([["crickets", 0]], NIGHT, STOP, -44, { pre: "highpass=f=1500,lowpass=f=7500,", fi: 0.8, fo: 0.05, p: 0.2 }); bed([["torch-flame", 0]], S(42), F(45, "B"), -47, { pre: "highpass=f=350,lowpass=f=5200,", fi: 0.3, fo: 0.2, p: -0.3 });
cloth(Q.turn43[0], -23, 2, 0.4, -0.1); cloth(Q.turn43[1], -25, 4, 0.35, 0.1);
// ==== 44: three knocks on the paper door, light and friendly; the lamp; a paper bag, slippers on the boards; then her voice. Everything homely, everything close, nothing wrong with it. On "let go" her hand lies down flat on the paper
Q.knock44.forEach((t, i) => { one(`fx:shoji-${i + 1}`, t - 0.012, [-7, -8, -6][i], 0.42, { on: true, fo: 0.15, p: 0.12 }); });
one("s2-scared", Q.knock44[0] + 0.1, -18, 0.2, { take: 3, on: true, pre: HP, fo: 0.08, p: -0.15 }); cloth(Q.knock44[0] + 0.04, -22, 0, 0.25, -0.15); chatter(Q.knock44[0] + 0.05, Q.knock44[0] + 0.2, -26, 1);
one("fx:lamp", Q.light44 - 0.012, -9, 0.17, { on: true, fo: 0.06, p: 0.25 });
{ const G1 = VE("L33", 0), v = TJ.lines.L33.voiced, dull = "lowpass=f=5500,", gap = [v[0][1] + 0.02, v[1][1] + 0.02], hand = W("L33", "go", -0.02);
  one("fx:bag-1", Q.light44 + 0.09, -17, Math.max(0.2, v[0][0] - Q.light44 - 0.1), { on: true, pre: dull, fo: 0.1, p: 0.3 }); one("fx:bag-2", gap[1], -17, 0.32, { on: true, pre: dull, fo: 0.12, p: 0.35 }); one("fx:bag-3", G1 + 0.04, -21, 0.4, { on: true, pre: dull, fo: 0.2, p: 0.4 });
  [[gap[0], 0], [gap[0] + 0.25, 1], [gap[1] + 0.05, 2], [G1 + 0.08, 3]].forEach(([t, i]) => one(`fx:slipper-${i + 1}`, t, -13 - (i === 3 ? 4 : 0), 0.22, { on: true, pre: dull, fo: 0.08, p: 0.3 }));
  one("iz-handlaid", hand, -20, 0.35, { pre: LP(3000), p: 0.15 }); one("re-paper-fold", hand + 0.02, -25, 0.25, { take: 4, pre: LP(5000), p: 0.15 }); }
// ==== 45 A: up she jumps.   B: her finger lifts: the thread of soft wax pulls long, at our ear; the tune stops one note too early, the thread goes on alone, higher and thinner; something very small and hard touches the rim of the coin
cloth(S(45, 0.03), -15, 0, 0.45, -0.1); one("chair-drag", S(45, 0.08), -22, 0.3, { on: true, pre: rate(1.1) + "highpass=f=150,", fi: 0.03, fo: 0.12, p: -0.2 }); one("hand-pat", S(45, 0.1), -20, 0.2, { take: 2, pre: rate(1.1), p: -0.2 });
{ const [A, B] = Q.lift45, Z = E(45, -0.05), d = (B - A) / 2;
  one("fx:wax-tip", A - 0.03, -9, 0.16, { on: true, pre: rate(1.1), fo: 0.02, p: -0.1 }); one("tk-wet-slide", A, -17, 0.3, { take: 3, on: true, pre: rate(1.2), fi: 0.02, fo: 0.1, p: -0.1 });
  [[A + 0.02, 0.3, 0.8, d + 0.05, -11], [A + d, 0.55, 1.0, d + 0.1, -8], [B + 0.02, 0.62, 1.3, Z - B - 0.03, -6]].forEach(([t, ss, r, len, db], i) => { const k = Math.min(len, 1.0 / r); cut("iz-vine", 2, ss, t, db, k, { pre: rate(r) + HP, fi: 0.05, fo: 0.08, p: -0.1 }); one("gh-tape", t, db - 5, len, { take: [3, 1, 2][i], on: true, pre: rate(0.45 + 0.15 * i) + "highpass=f=500,", fi: 0.06, fo: 0.08, p: -0.1 }); one("leather-rub", t, db - 3, len, { on: true, pre: "atrim=start=" + (0.4 + 0.8 * i).toFixed(1) + ",asetpts=PTS-STARTPTS," + rate(1.2 + 0.3 * i) + HP, fi: 0.05, fo: 0.08, p: -0.1 }); });
  one("fx:wax-slip", B - 0.22, -13, 0.24, { on: true, pre: "atrim=start=0.35,asetpts=PTS-STARTPTS,highpass=f=700," + rate(1.5), fi: 0.03, fo: 0.02, p: -0.1 }); [0.12, 0.2, 0.33, 0.39, 0.46].forEach((q, i) => { if (B + q < Z) cut("iz-nailskin", 1, 0.12 + 0.2 * i, B + q, -24 + i, 0.03, { pre: HP + rate(1.5), fo: 0.02, fi: 0.002, p: -0.1 }); });
  one("tk-tik", B + 0.27, -18, 0.06, { take: 0, pre: rate(1.1), fo: 0.03, p: 0.3 }); joint(B + 0.25, -22, 3, 0.3, 1.1); }
// ==== 46: nothing but her words, and two far strokes (mark bus).   47: tilt47: the same dry turn of the neck as in 41. Then it grows: wood, sinew, claws that spread over tight paper, only where the voice leaves room; after "Mio" the whole door creaks and bends
{ const TL = Q.tilt47, [J0] = Q.jaw47, v = TJ.lines.L36.voiced, g1 = [v[0][1] + 0.02, v[1][0] - 0.02], END47 = Q.burst48 - 0.07, g2 = VE("L36", 0.0);
  neck(TL + 0.01, 0.3, -12, 2, 0.1); one("s2-neck", TL + 0.08, -15, 0.4, { take: 0, pre: rate(0.8), p: 0.1 });
  const grow = (a, b, db, k) => { if (b - a < 0.08) return; neck(a, b - a, db, k, 0.1 * k - 0.1); one("rope-cut", a, db - 3, b - a, { on: true, pre: rate(0.7) + HP, fi: 0.05, fo: 0.03, p: 0.2 }); one("re-paper-crumple", a, db - 1, b - a, { take: k % 4, on: true, pre: rate(0.75) + "highpass=f=200,", fi: 0.05, fo: 0.03, p: 0.1 }); };
  one("bone-crack", J0 + 0.05, -11, 0.35, { take: 0, pre: rate(0.8), p: 0.1 }); one("bone-crack", J0 + 0.33, -12, 0.3, { take: 1, pre: rate(0.75), p: 0.1 }); grow(J0 - 0.04, v[0][0] - 0.02, -13, 0); grow(...g1, -11, 1); grow(g2, END47, -10, 2);
  for (let t = J0 + 0.1, i = 0; t < END47 - 0.03; t += [0.17, 0.11, 0.21, 0.09][i % 4], i++) { const u = (t - J0) / (END47 - J0), talk = v.some(([a, b]) => t > a - 0.03 && t < b + 0.02); claw(t, (talk ? -22 : -17) + 7 * u, i, HP, -0.5 + u); if (i % 3 === 1 && !talk) one("fx:mark", t, -16 + 5 * u, 0.12, { on: true, pre: rate(0.8 + 0.1 * (i % 2)), fo: 0.05, p: -0.4 + 0.9 * u }); }
  one("mp-scratch", g2 + 0.02, -14, END47 - g2 - 0.02, { take: 2, on: true, pre: rate(0.9) + HP, fi: 0.03, fo: 0.006, p: 0.35 }); one("re-paper-tear", END47 - 0.02, -13, 0.2, { take: 2, pre: rate(0.85), fo: 0.01, stop: END47 }); one("breath-heavy", g2, -15, END47 - g2, { on: true, pre: rate(0.6) + "highpass=f=120,", fi: 0.08, fo: 0.006, p: 0.1 }); candle(S(47), END47, -46); }
// ==== 48 A: THROUGH THE PAPER: paper, laths, splinters in one blow, its scream over them, scraps and pieces of wood rain down; Mio screams with her mouth shut.   48 B: the finger slams down on the coin: everything stops; wax, the coin jumps three times; it snarls. And on
const BST = Q.burst48, PRS = Q.press48;
BUS = ON === "music" ? "off" : "burst"; one("golem-door-split", BST, -2, 0.5, { pre: rate(1.0), fo: 0.3, stop: PRS }); one("fx:splinter-1", BST - 0.04, 0, 0.55, { on: true, pre: rate(0.9), fo: 0.25, stop: PRS }); one("canvas-rip", BST, -3, 0.4, { take: 1, pre: HP, fo: 0.2, p: -0.3 }); one("gh-paper", BST + 0.03, -3, 0.35, { take: 1, pre: rate(0.85), fo: 0.15, p: 0.3 }); one("bone-break", BST, -6, 0.2, { fo: 0.1 }); one("thump-wood", BST, -3, 0.25, { take: 1, pre: rate(0.6), fo: 0.12 });
one("kr-roar", BST + 0.12, -9.5, PRS - BST - 0.02, { take: 2, pre: rate(1.12), fo: 0.01, stop: PRS - 0.004 }); one("iz-scream", BST + 0.14, -12, PRS - BST, { take: 1, pre: rate(0.78) + HP, fo: 0.01, stop: PRS - 0.004 }); BUS = ON === "music" ? "off" : "re";
one("pig-squeal", BST + 0.16, -13, PRS - BST, { pre: rate(0.72) + HP, fo: 0.01, stop: PRS - 0.004 }); one("tk-shriek", BST + 0.16, -15, 0.45, { take: 2, pre: rate(0.7) + HP, fo: 0.01, stop: PRS - 0.004 }); neck(BST + 0.05, 0.3, -9, 1); one("wing-flap", BST + 0.05, -8, 0.3, { take: 1, pre: rate(0.7) });
one("fx:splinter-2", BST + 0.19, -7, 0.4, { on: true, pre: rate(1.1), fo: 0.2, p: 0.5, stop: PRS }); one("wood-clatter", BST + 0.3, -9, 0.4, { take: 1, fo: 0.15, p: -0.5 }); one("re-paper-flutter", BST + 0.22, -9, 0.45, { pre: rate(1.1) + HP, fo: 0.15, p: 0.2 }); one("wood-crack", BST + 0.34, -9, 0.3, { take: 0, p: 0.4 }); one("fx:scream-1", BST + 0.1, -9, 0.45, { on: true, pre: rate(1.12), fo: 0.03, p: -0.2, stop: PRS });
one("hand-pat", PRS, -2, 0.18, { take: 1, pre: rate(0.95), fo: 0.1 }); one("thump-wood", PRS, -4, 0.22, { take: 0, pre: rate(0.8), fo: 0.12 }); cut("coin-wood", 0, 0, PRS, -3, 0.07, { pre: rate(0.85), fi: 0.001, fo: 0.05 }); one("splat", PRS + 0.01, -7, 0.35, { pre: rate(1.1), fo: 0.2 }); one("fx:wax-tip", PRS - 0.01, -10, 0.12, { on: true, pre: rate(0.9), fo: 0.03 });
[0.209, 0.419, 0.628].forEach((d, i) => { cut("coin-wood", i % 2, 0, PRS + d, -8 - 4 * i, 0.06, { pre: rate(0.85 + 0.05 * i), fi: 0.001, fo: 0.04, p: 0.05 }); if (i < 2) one("drip", PRS + d + 0.06, -20, 0.2, { take: i, pre: rate(1.2), p: 0.2 - 0.4 * i }); });
one("growl-throat", PRS + 0.12, -11, S(12) - PRS + 0.05, { take: 1, on: true, pre: rate(0.62), fi: 0.05, fo: 0.25, p: 0.3 }); breath("breath-panic", 0, PRS + 0.14, -15, S(12) - PRS - 0.1, { p: -0.3 }); one("wood-clatter", PRS + 0.4, -20, 0.5, { take: 0, p: 0.5 });
// ==== 12: straight on. The wax has set hard round her fingertip; his words, and what the claw does
chatter(S(12, 0.05), F(12, "B"), -20, 2); breath("s2-scared", 2, S(12, -0.05), -18, 0.3, { p: -0.2, stop: V0("L12", 0.05) });
// a claw hooks under her fingertip and pulls, twice; hot wax and skin creak and hold; it slips off, click. Then the pain, mouth shut, only in his pause. B is empty: the clock and one low note on "sister"
{ const p1 = W("L12", "pull"), p2 = W("L12", "off"), off = Math.min(p2 + 0.5, F(12, "B", -0.3)), end = Math.min(F(12, "B"), W("L12", "Only", 0.03)), hu = TJ.lines.L12.voiced[0][1];      // as in the picture (scene-c waxF)
  claw(p1 - 0.14, -15, 1, "", 0.3); [[p1 - 0.04, 0.15, 0.24, -14], [p2 - 0.07, 0.38, Math.max(0.2, off - p2 + 0.07), -12]].forEach(([t, ss, len, db], i) => { cut("iz-vine", 2, ss, t, db, len, { pre: rate(0.92), fi: 0.03, fo: 0.03, p: -0.1 }); one("leather-rub", t, db - 2, len, { on: true, pre: rate(0.9 + 0.2 * i), fi: 0.03, fo: 0.03, p: -0.1 }); cut("iz-stickyfold", 0, 0.16, t + 0.02, db - 3, len, { fi: 0.02, p: -0.1 }); joint(t, -17, i + 2, 0, 0.7); });
  [p1, p1 + 0.09, p2, p2 + 0.13, p2 + 0.24].forEach((t, i) => one(i % 2 ? "cg-egg-crack" : "re-skin-crackle", t, -15 + i, 0.16, { take: i % 3, pre: rate(1.15) + HP, fo: 0.06, p: -0.1 }));          // the hard collar of wax cracks a little with every pull
  one("fx:wax-slip", off + 0.12, -21, 0.2, { on: true, pre: "atrim=start=0.4,asetpts=PTS-STARTPTS,highpass=f=500," + rate(1.5), fi: 0.03, fo: 0.02, p: -0.1 });      // her finger is loose now and gives a hair's breadth: only we notice
  one("fx:scream-2", p2, -17, 0.35, { on: true, pre: rate(0.92), fi: 0.05, fo: 0.06, p: -0.2 });
  one("fx:wax-tip", off - 0.08, -11, 0.13, { on: true, pre: rate(1.5), fo: 0.01 }); claw(off + 0.05, -13, 2, "", 0.2); one("splat", off + 0.03, -17, 0.2, { pre: rate(1.6), fo: 0.1 });
  one("fx:scream-1", hu + 0.04, -7, 0.6, { on: true, fo: 0.06, p: -0.1, stop: end }); breath("s2-scared", 1, VE("L12", 0.08), -19, 0.3, { p: -0.1 }); }
candle(S(12), Q.ear13, -45);
// ==== 13: no words. Its muzzle on her ear, the clock stops; a whisper without a word, as near as it gets, walks through the head from left to right
one("lick", Q.ear13, -14, 0.5, { lead: 0.2, pre: rate(0.85), p: -0.4 }); fur(S(13, 0.1), -17, 0.7, 3, -0.4); one("iz-hairfinger", Q.ear13 + 0.08, -19, 0.5, { on: true, p: -0.5 });
one("fx:whisper", Q.ear13 + 0.02, -3.5, E(13) - Q.ear13 - 0.04, { on: true, fi: 0.05, fo: 0.03, p: `-0.9+1.8*clip((t-${Q.ear13.toFixed(2)})/${(E(13) - Q.ear13).toFixed(2)},0,1)` });
for (let t = Q.lips13, i = 0; t < E(13) - 0.1; t += [0.13, 0.21, 0.17, 0.26][i++ % 4]) one("iz-jawclick", t, -24, 0.08, { take: i % 4, pre: rate(1.1), fo: 0.04, p: -0.6 + 0.12 * i });
// ==== 14, 15: nothing but the coin.   16: she reads it: one small breath in, and it stops there. Silence. When her eyes go to Mio (look16) she swallows, dry
breath("s2-scared", 1, S(16, 0.03), -20, 0.17, { p: 0.1, fo: 0.02 }); const SW = Math.min(Q.look16, E(16) - 0.4); cut("swallow", 0, shelf("swallow", 0).hit - 0.15, SW, -16, 0.3, { pre: rate(1.2) + "highpass=f=150,", p: 0.1, fo: 0.1, fi: 0.02 });
// ==== 17: too loud, too close
cloth(S(17, 0.02), -15, 0, 0.35, 0.2); one("hand-pat", S(17, 0.22), -15, 0.3, { take: 0, pre: rate(0.8) }); candle(S(17), E(19), -45); one("swallow", VE("L15", 0.12), -23, 0.35, { pre: rate(1.25) + "highpass=f=150,", p: 0.2 });
// ==== 18: she breathes out and laughs a little; behind her nothing moves any more
breath("sigh-ghost", 1, S(18, 0.0), -15, 0.33, { pre: "atrim=start=0.75,asetpts=PTS-STARTPTS," + rate(1.35), p: -0.1, fo: 0.1 }); cut("fx:laugh-mio", 0, 0.98, VE("L16", 0.02), -15, 0.34, { fi: 0.02, fo: 0.15, p: -0.1 }); cloth(S(18, 1.0), -24, 3, 0.5, -0.3);
// ==== 20: the glide alone, .12 s of nothing, the swerve (hit in the score, coin on its own bus)
one("ks-cloth-rip", Q.swerve20[0] + 0.05, -13, 0.3, { take: 3, pre: rate(1.2) }); one("thump-wood", Q.swerve20[1], -10, 0.3, { take: 0 }); cloth(Q.swerve20[0], -13, 0, 0.35, -0.5); cloth(Q.swerve20[0] + 0.03, -13, 5, 0.35, 0.5);
// ==== 21: a breath that shakes
breath("s2-scared", 0, S(21, 0.12), -17, 0.4); candle(S(21), Q.shove24, -45); breath("s2-scared", 4, VE("L19", 0.1), -21, 0.35);
// ==== 23: a sleeve comes out of the dark
one("wing-flap", Q.reach23[1] - 0.1, -9, 0.45, { take: 1, pre: rate(0.7), stop: Q.shove24 }); one("cloth-flap", Q.reach23[0], -10, Q.reach23[1] - Q.reach23[0] + 0.15, { on: true, pre: rate(1.25), fi: 0.45, fo: 0.02, stop: Q.shove24 }); one("tk-bolo-swing", Q.reach23[1], -12, 0.3, { pre: rate(0.7), stop: Q.shove24 });
// ==== 24 A: THE SHOVE, seen big: two frames of nothing, then a flat palm on a forearm: skin and bone, dry, hard (the drums under it in the score); the fingertip is torn off the wax, the thread of wax snaps, the coin hops twice
//      24 B: cloth in the air, her voice, she falls; the straw mat; the coin rocks on its rim and tips flat; and nothing
const SHV = Q.shove24, TH = Q.thud24, FLAT = TH + 0.5, FALL = F(24, "B"), TEAR = SHV + 0.075, THREAD = SHV + 0.23;
BUS = ON === "music" ? "off" : "hit"; one("bony-clap", SHV, -1, 0.11, { take: 0, pre: rate(0.8), fo: 0.07 }); one("hand-pat", SHV, 0, 0.13, { take: 0, pre: rate(0.7), fo: 0.08 }); one("hand-pat", SHV, -3, 0.1, { take: 1, pre: rate(1.0), fo: 0.06 }); one("body-fall", SHV, -3, 0.13, { take: 3, pre: rate(0.95), fo: 0.08 }); one("thump-wood", SHV, -2, 0.15, { take: 1, pre: rate(0.62), fo: 0.09 });
one("vl-cloth-throw", SHV + 0.004, -6, 0.14, { take: 1, pre: "highpass=f=180,", fo: 0.1 }); BUS = ON === "music" ? "off" : "re";
one("gh-tape", TEAR, -11, THREAD - TEAR, { take: 0, on: true, pre: HP + rate(1.25), fi: 0.004, fo: 0.02, p: 0.1 }); one("fx:wax-tip", TEAR, -9, 0.14, { on: true, pre: rate(1.5), fo: 0.01, p: 0.1 }); one("s2-string", THREAD, -13, 0.12, { take: 1, pre: rate(1.5), fo: 0.07, p: 0.2 });
[[0.1, -9, 0.8], [0.209, -7, 0.86], [0.3, -14, 0.9]].forEach(([d, db, r], i) => cut("coin-wood", i % 2, 0, SHV + d, db, 0.05, { pre: rate(r), fi: 0.001, fo: 0.03, p: -0.1 })); cut("re-ring-floor", 0, 0.35, SHV + 0.209, -15, 0.35, { pre: rate(0.7), fi: 0.001, fo: 0.25 });
cloth(SHV + 0.12, -14, 5, 0.26, 0.4); one("gasp", FALL - 0.03, -10, 0.3, { take: 2, p: 0.4, fo: 0.08 }); cloth(FALL + 0.02, -10, 0, TH - FALL - 0.04, 0.35); one("cloth-flap", FALL, -13, TH - FALL - 0.02, { on: true, pre: rate(1.2), fi: 0.05, fo: 0.03, p: 0.4 }); one("wing-flap", TH - 0.16, -15, 0.15, { take: 1, pre: rate(0.9), p: 0.45 });
one("body-fall", TH, -7, 0.24, { p: 0.4, fo: 0.12 }); one("thump-wood", TH, -10, 0.24, { take: 1, pre: rate(0.75), p: 0.35, fo: 0.12 }); one("cl-tatami", TH + 0.01, -9, 0.2, { p: 0.4, fo: 0.1 }); cut("jg-tatami", 1, 0.24, TH + 0.02, -13, 0.16, { p: 0.4, fo: 0.1 });
{ let t = TH + 0.1, g = 0.088, i = 0; cut("re-ring-floor", 0, 0.35, t, -8, 0.3, { pre: rate(0.62), fi: 0.001, fo: 0.2 });                                       // it sings low, and rocks on its rim faster and faster ..
  while (t < FLAT - 0.01) { const u = (t - TH) / (FLAT - TH); cut("coin-wood", 0, 0, t, -6 - 7 * u, 0.03, { pre: rate(0.82 + 0.14 * u), fi: 0.001, fo: 0.02 }); t += g; g = Math.max(0.016, g * 0.82); i++; }
  cut("coin-wood", 1, 0, FLAT, -9, 0.045, { pre: rate(0.8), fi: 0.001, fo: 0.03 }); }                                                                               // .. and lies flat
// ==== 25: the quietest second, the turn of the film: skin on wax, tiny, at the ear, alone; it goes on under "Your finger was slipping"; at the end of the way the tip
const [SL0, SL1] = Q.slip25, HEAR = Math.max(FLAT + 0.3, SL0 - 0.3), V25 = Math.max(HEAR + 0.2, V0("L20", -0.01));
one("fx:wax-slip", HEAR, -20, V25 - HEAR, { on: true, pre: `atrim=start=${Math.max(0, 0.745 - (V25 - HEAR) * 1.35).toFixed(3)},asetpts=PTS-STARTPTS,` + rate(1.35), fi: 0.08, fo: 0.03 }); one("iz-nailskin", HEAR + 0.05, -25, V25 - HEAR, { take: 0, on: true, pre: HP, fi: 0.1, fo: 0.05 });
{ const d = SL1 - SL0, s2 = SL0 + 0.4 * d, s3 = SL0 + 0.66 * d; if (s2 > V25) one("iz-nailskin", s2, -24, 0.2 * d, { take: 3, on: true, pre: HP, fi: 0.03, fo: 0.05 });                // it slides in three steps, like the picture
  one("fx:wax-slip", s3, -17, SL1 - s3, { on: true, pre: `atrim=start=${Math.max(0, 0.745 - (SL1 - s3) * 1.5).toFixed(3)},asetpts=PTS-STARTPTS,` + rate(1.5), fi: 0.04, fo: 0.012 }); }
// ==== 26 A: fingers one after the other, leather, a sleeve; then he pulls, four times, as in the picture (scene-b 26: 0, .25, .5, .76 of the way): straw mat, cloth
const [G0, G1] = Q.grip26, B26 = F(26, "B"), CAT = Q.catch26, SEE = Q.see26, GONE = Q.gone26, P1 = CAT + 0.12, P2 = CAT + 0.62;
for (let i = 0; i < 5; i++) joint(G0 + 0.04 + (G1 - G0) * i / 5, i ? -11 : -17, i, 0.2, 0.7); one("leather-rub", G0 + 0.1, -16, 0.6, { on: true, pre: rate(0.8), p: 0.2, fi: 0.1 }); cloth(G0 + 0.2, -17, 1, 0.5, 0.2);
{ const way = B26 - G1, DR = [[0, 1.2, 0.3], [1, 1.02, 0.34], [0, 2.03, 0.36], [1, 1.7, 0.5]]; [0, 0.25, 0.5, 0.76].forEach((u, i) => { const t = G1 + u * way, [k, ss, L] = DR[i]; cut("jg-tatami", k, ss, t, -12 + 2 * i, L, { pre: rate(0.85 + 0.1 * i) + "highpass=f=120,", fi: 0.02, fo: 0.1, p: 0.1 + 0.1 * i }); cloth(t + 0.02, -17 + i, i, 0.3, 0.25); joint(t, -19 + i, i + 2, 0.3, 0.7); }); }
// ==== 26 B: no words. She throws herself over the table edge, the hands snap together; then two pulls: cloth and leather go tight, the edge of the table knocks and groans, the last bit of her fingertip squeaks over the wax; between them one real sob.
//      Coin on the left, Yui and the thing on the right. The strings carry it (score). At see26 all of it is gone
const TAIL = (t, len) => Math.min(len, SEE + 0.06 - t);
one("whimper-woman", CAT - 0.1, -8, 0.4, { pre: rate(1.18), p: -0.15, fo: 0.05, stop: CAT }); cloth(B26 + 0.02, -9, 0, 0.3, 0); one("wing-flap", CAT - 0.08, -13, 0.16, { take: 1, pre: rate(1.0), p: 0.1 }); one("thump-wood", B26 + 0.12, -8, 0.3, { take: 1, pre: rate(0.8), p: -0.2 });
one("hand-pat", CAT, -1, 0.2, { take: 1, pre: rate(0.95), p: 0.2, fo: 0.12 }); one("hand-pat", CAT, -3, 0.2, { take: 2, pre: rate(0.75), p: 0.2, fo: 0.12 }); one("bony-clap", CAT, -8, 0.1, { take: 1, pre: rate(0.75), p: 0.2, fo: 0.07 }); one("hand-pat", CAT + 0.05, -9, 0.15, { take: 0, pre: rate(0.9), p: 0.25 }); cloth(CAT + 0.01, -13, 2, 0.25, 0.3);
[[P1, 0.42, 0], [P2, SEE - P2, 1]].forEach(([t, len, i]) => {
  one("leather-rub", t, -9 + 2 * i, TAIL(t, len), { on: true, pre: "atrim=start=" + (1.9 - 0.7 * i) + ",asetpts=PTS-STARTPTS," + rate(0.85 + 0.25 * i), fi: 0.05, fo: 0.06, p: 0.35 }); one("rope-cut", t, -14 + 2 * i, TAIL(t, len), { on: true, pre: rate(0.8 + 0.2 * i) + HP, fi: 0.06, fo: 0.06, p: 0.3 });
  cloth(t, -11, i ? 4 : 0, TAIL(t, 0.4), 0.25); one("thump-wood", t + 0.03, -5 + i, 0.3, { take: i, pre: rate(0.72), p: -0.3, fo: 0.15 }); one("chair-drag", t + 0.03, -13 + 2 * i, TAIL(t, len - 0.04), { pre: rate(0.75) + "highpass=f=120,", on: true, fi: 0.03, fo: 0.08, p: -0.25 });
  one("fx:wax-slip", t + 0.03, -7 + i, i ? Math.max(0.2, SEE - 0.06 - t) : 0.3, { on: true, pre: `atrim=start=${i ? 0.1 : 0.32},asetpts=PTS-STARTPTS,highpass=f=500,` + rate(1.35), fi: 0.04, fo: 0.03, p: -0.45 }); for (let j = 0; j < 3; j++) joint(t + 0.05 + 0.09 * j, -15 + i, j + 3 * i, 0.55, 0.65); });
cut("coin-wood", 0, 0, P1 + 0.3, -13, 0.05, { pre: rate(0.85), fi: 0.001, fo: 0.03, p: -0.45 }); chatter(P1 + 0.06, SEE - 0.1, -20, 3); one("thump-wood", P2 + 0.29, -11, 0.2, { take: 0, pre: rate(0.85), p: -0.3 });
cut("sob-woman", 1, 4.27, P1 + 0.3, -7, 0.36, { pre: rate(1.18) + "highpass=f=250,", fi: 0.02, fo: 0.1, p: -0.15 }); cut("sob-woman", 1, 1.0, P2 + 0.44, -9, TAIL(P2 + 0.44, 0.3), { pre: rate(1.2) + "highpass=f=250,", fi: 0.01, fo: 0.1, p: -0.15 });
one("dog-tug", P2 + 0.02, -12, TAIL(P2, SEE - P2), { on: true, pre: "atrim=start=1.7,asetpts=PTS-STARTPTS," + rate(0.62), fi: 0.12, fo: 0.08, p: 0.5 });
// ==== 26 C: only the string, and her voice. The four fingers open, one after the other (the picture's own steps): skin leaving skin, almost nothing. gone26: a breath of air drawn away, and then nothing at all on the empty hand
{ const o = Q.open26, n = (GONE - o) * 0.38, k = ((GONE - o) * 0.92 - n) / 3; for (let i = 0; i < 4; i++) { cut("hands-rub-real", 1, 1.5 + 0.17 * i, o + k * i, -27, n * 0.8, { pre: "highpass=f=300,", fi: 0.03, fo: 0.05, p: 0.05 * i }); one("hand-pat", o + k * i + n * 0.5, -29, 0.08, { take: i % 3, pre: rate(1.3), fo: 0.05, p: 0.05 * i }); } }
one("sigh-ghost", GONE - 0.26, -25, 0.29, { take: 0, on: true, pre: "atrim=start=0.3:end=0.72,asetpts=PTS-STARTPTS,areverse," + rate(1.4) + HP, fi: 0.02, fo: 0.012, p: 0.15 });
// ==== 27: silence; it draws a breath while the head comes round, the coin stops dead under its finger, and then the voice, out of the mouth. At the end the finger leaves the coin: a small wet tack, a joint, the coin settles
const TURN = Math.min(Q.turn27, V0("L23", -0.03)), AIR = Math.max(S(27, 0.06), TURN - 0.42), LIFT = VE("L23", 0.14);
breath("dr-breath", 3, AIR, -12, TURN - AIR - 0.02, { pre: "atrim=start=1.0,asetpts=PTS-STARTPTS," + rate(0.8), fo: 0.05 });
cut("coin-wood", 0, 0, Q.turn27, -9, 0.05, { fi: 0.001, fo: 0.03, p: -0.3 }); one("tk-tik", Q.turn27, -12, 0.06, { take: 1, fo: 0.03, p: -0.3 });
one("gh-tape", LIFT, -20, 0.12, { on: true, pre: HP + rate(0.9), fi: 0.01, fo: 0.03, p: -0.3 }); one("fx:wax-tip", LIFT + 0.1, -13, 0.14, { pre: rate(1.1), fo: 0.02, p: -0.3 }); joint(LIFT + 0.16, -13, 4, -0.25, 0.7); cut("coin-wood", 0, 0, LIFT + 0.14, -14, 0.05, { pre: rate(0.9), fi: 0.001, fo: 0.03, p: -0.3 }); cut("coin-wood", 0, 0, LIFT + 0.21, -21, 0.03, { pre: rate(1.0), fi: 0.001, fo: 0.02, p: -0.3 });
// ==== 28: a long wet breath, the candle goes; fur and claws go up and away over the boards of the roof; the wick's last hiss; a little wind in the empty hole; nothing comes back
const LV = Q.leave28, OUT = Q.out28, HISS = Math.min(OUT + 0.95, E(28, -0.4)), UP = E(28, 0.05);
one("blow-out", OUT, -9, 1.0, { take: 0, pre: rate(0.8), fo: 0.4 }); breath("iz-wetbreath", 0, OUT - 0.3, -12, 0.95, { pre: rate(0.62), fo: 0.4 });
one("iz-flamehiss", HISS, -15, 0.45, { on: true, pre: HP + LP(8000), fi: 0.01, fo: 0.35, p: 0.1 }); cut("fire-crackle", 0, 5.27, HISS - 0.03, -19, 0.1, { fo: 0.06, pre: HP, p: 0.1 });
fur(LV + 0.02, -13, 0.7, 0, -0.1); neck(LV + 0.06, 0.4, -15, 0, -0.1); fur(OUT + 0.35, -17, 0.6, 2, 0.1);
{ let i = 0; for (let t = LV + 0.14; t < UP - 0.1; t += [0.13, 0.08, 0.17, 0.1, 0.2][i++ % 5]) { const u = (t - LV) / (UP - LV), lpf = LP(Math.round(5200 * (1 - u) + 700)), p = -0.1 + 0.8 * u; claw(t, -8 - 17 * u, i, lpf, p); if (i % 3 === 0) one("heavy-stair", t + 0.02, -9 - 17 * u, Math.min(0.4, UP + 0.1 - t), { take: i % 8, pre: lpf, p }); if (i % 4 === 1) one("ax-creak", t, -12 - 15 * u, Math.min(0.4, UP + 0.1 - t), { take: i % 5, pre: rate(0.8) + lpf, p }); } }
bed([["wind-chimney", 1]], OUT + 0.3, UP + 0.15, -34, { pre: "highpass=f=160,lowpass=f=3000,", fi: 0.6, fo: 0.4 });
// ==== 29: silence: only the whisper of a sleeve that is far too long; then a hand laid down like a mother's, the phrase (score), his line
one("mp-fringe", S(29, 0.45), -31, Q.hand29 - S(29) - 0.65, { on: true, pre: HP, fi: 0.3, fo: 0.3, p: 0.3 }); one("iz-handlaid", Q.hand29, -6, 0.5, { pre: LP(4500), p: 0.15 }); one("hand-pat", Q.hand29, -13, 0.3, { take: 1, pre: rate(0.75) + LP(1800), p: 0.15 }); breath("s2-scared", 2, Q.hand29 + 0.1, -21, 0.3, { p: -0.1, stop: V0("L24", -0.02) });
// ==== 30: the same creak, the same stop; but no breath of a beast: hair
fall(30, Q.drop30, true); one("iz-hairfinger", Q.drop30 + 0.1, -19, 0.5, { on: true, pre: HP, p: 0.3 });
// ==== 31: nothing but her breath
breath("s2-scared", 1, S(31, 0.02), -17, Math.max(0.15, V0("L26") - S(31) - 0.05), { p: -0.1, fo: 0.08 });

// ---- the holes: everything that is not a voice or the coin is gone
const HOLES = [
  [E(2), S(4)],                                                                         // 3: the coin alone
  [S(46, 0.005), Q.tilt47 - 0.01],                                                      // 46: her words, and the two far strokes
  [Q.burst48 - 0.068, Q.burst48 - 0.004],                                               // 47: cut off, two frames of nothing
  [S(14), S(16, 0.02)],                                                                 // 14, 15
  [S(16, 0.22), SW - 0.02],                                                             // 16: her breath has stopped
  [SW + 0.36, S(17)],
  [Q.scrape20[1], Q.swerve20[0] - 0.008],                                               // 20: .12 s
  [SHV - 0.05, SHV + 0.002],                                                            // 24: two frames of nothing before the blow
  [FLAT + 0.04, HEAR - 0.01],                                                           // the coin lies flat: dead silence, until skin moves on wax
  [SL1 + 0.05, WE("L20", "slipping", 0.05)],                                            // 25: until the one note
  [GONE + 0.045, AIR - 0.01],                                                           // 26 C: the empty hand: dead
  [Q.turn27 + 0.09, LIFT - 0.01],                                                       // 27: his voice alone
  [BLACK, DUR - PRE]].filter(([a, b]) => b - a > 0.02);

// ---- mix, master (the end is laid before the beginning, so that filters and limiter know the loop)
const k = ins.length / 2, pre = `${TMP}/pre.wav`, rest = `${TMP}/rest.wav`, coin = `${TMP}/coin.wav`, markW = `${TMP}/mark.wav`, BURST = -1.6;
const mixbus = (b, o) => { const a = bus.map((v, i) => (v === b ? `[a${i}]` : "")).filter(Boolean); return a.join("") + `amix=inputs=${a.length}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(4)}${o}`; };
// the band of the voices (1 to 4 kHz) steps back further under the lines, the drums and the low strings stay: MID dB everywhere, EXTRA = the fix pass [line, dB more]
const MID = 4, EXTRA = [["L31", 7], ["L11", 20], ["L09", 16], ["L19", 12], ["L04", 9], ["L12", 7], ["L21", 9], ["L24", 6], ["L07", 7], ["L10", 2], ["L16", 3], ["L18", 4], ["L25", 3]], WIDE = [["L11", 4], ["L19", 1.5]], band = (d) => `volume='${[`(1-${(1 - lin(-d)).toFixed(4)}*min(1,${ORDER.map((id) => { const l = LINE[id], s = Math.max(0, l.at - 0.10); return `min(clip((t-${s.toFixed(3)})/0.08,0,1),clip((${(l.end + 0.14).toFixed(3)}-t)/0.12,0,1))`; }).join("+")}))`, ...EXTRA.map(([id, x]) => { const l = LINE[id]; return `(1-${(1 - lin(-x)).toFixed(4)}*min(clip((t-${(l.at - 0.08).toFixed(3)})/0.06,0,1),clip((${(l.end + 0.1).toFixed(3)}-t)/0.08,0,1)))`; })].join("*")}':eval=frame`;
const carve = (n) => `asetnsamples=128,acrossover=split=900 5000:order=4th[${n}1][${n}2][${n}3];[${n}2]${band(MID)}[${n}4];[${n}1][${n}4][${n}3]amix=inputs=3:normalize=0`;
// the candle dish in 11 comes through the voice for a tenth of a second
const GATE = `volume='${[...HOLES.map(([a, b]) => `(1-min(clip((t-${a.toFixed(3)})/0.008,0,1),clip((${b.toFixed(3)}-t)/0.008,0,1)))`), `(1+1.3*min(clip((t-${(T1 - 0.012).toFixed(3)})/0.006,0,1),clip((${(T1 + 0.12).toFixed(3)}-t)/0.05,0,1)))`, ...WIDE.map(([id, x]) => { const l = LINE[id]; return `(1-${(1 - lin(-x)).toFixed(4)}*min(clip((t-${(l.at - 0.08).toFixed(3)})/0.06,0,1),clip((${(l.end + 0.1).toFixed(3)}-t)/0.08,0,1)))`; })].join("*")}':eval=frame`;
if (ON) f.push(bus.map((v, i) => (v === "off" ? `[a${i}]` : "")).join("") + `amix=inputs=${bus.filter((v) => v === "off").length}:normalize=0,anullsink`);      // ONLY=music | fx: the rest bus without the other (for measuring)
const END = `atrim=0:${DUR.toFixed(4)}`, graph = f.join(";") + ";" + mixbus("vo", ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,asplit=2[v][sc]") + ";" + mixbus("coin", `,${carve("c")},asplit=2[q][qo]`) + ";" + mixbus("mark", ",asplit=2[k][ko]") + ";" + (bus.includes("hit") ? mixbus("re", "[r1]") + ";" + mixbus("hit", ",highpass=f=70,equalizer=f=900:t=o:w=2:g=5,volume=10dB,asoftclip=type=tanh:threshold=0.8,volume=9.5dB[h]") + ";" + mixbus("burst", `,highpass=f=70,equalizer=f=1200:t=o:w=2:g=3,volume=6dB,asoftclip=type=tanh:threshold=0.8,volume=${BURST}dB[b]`) + ";[r1][h][b]amix=inputs=3:normalize=0[r0]" : mixbus("re", "[r0]")) +
  `;[r0][sc]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=200:makeup=1,${carve("m")},asetnsamples=64,${GATE},asplit=2[r][ro];[v][q][k][r]amix=inputs=4:normalize=0,${END}[out];[ko]${END}[mark];[ro]${END}[rest];[qo]${END}[coin]`;
const GRAPH = `${TMP}/graph.txt`; writeFileSync(GRAPH, graph);                          // longer than one argument of a command may be
const O = ["-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le"];
ff(...ins, "-filter_complex_threads", "2", "-filter_complex_script", GRAPH, "-map", "[out]", ...O, pre, "-map", "[rest]", ...O, rest, "-map", "[coin]", ...O, coin, "-map", "[mark]", ...O, markW);
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null; const WRAP = 1;
for (let p = 0; p < 7; p++) {
  ff("-i", pre, "-filter_complex", `[0:a]asplit=2[a][b];[a]atrim=start=${(DUR - WRAP).toFixed(4)},asetpts=PTS-STARTPTS[t];[t][b]concat=n=2:v=0:a=1,highpass=f=42,volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.81:attack=1.5:release=70:level=false,aresample=44100,atrim=start=${WRAP}:duration=${DUR.toFixed(4)},asetpts=PTS-STARTPTS[o]`, "-map", "[o]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", mixPath);
  m = loud(mixPath); if (Math.abs(m.I + 14) < 0.15) break; gain += -14 - m.I;
}
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| begun later so that their hit is heard:", late.join(" ") || "none", "| still cut before it:", missed.join(" ") || "none", "| loops: none (no aloop)");

// ---- checks
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR, ch = 1) => { if (ch === 1) extra = ["-af", ["pan=mono|c0=0.5*c0+0.5*c1", extra[1]].filter(Boolean).join(",")]; const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", String(ch), "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], xm = pcm(pre, bp), xr = pcm(rest, bp), xc = pcm(coin, bp), fm = pcm(mixPath), out = []; for (let i = 0; i < xr.length; i++) xr[i] += xc[i] ?? 0;
const est = {};
for (const id of [...HAVE, ...MISSING]) { const voiced = TJ.lines[id].voiced; const e = (x) => { let s = 0, n = 0; for (const [a, b] of voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); }; if (HAVE.includes(id)) { (est[LINE[id].spk] ??= []).push(e(xm) - (VOX[id] ?? VOX[LINE[id].spk])[0]); out.push([id, (e(xm) - e(xr)).toFixed(1), e(fm).toFixed(1)]); }
  else { const l = est[LINE[id].spk].sort((a, b) => a - b), v = l[l.length >> 1] + (VOX[id] ?? VOX[LINE[id].spk])[0]; out.push([id, (v - e(xr)).toFixed(1), "no recording yet"]); } }
console.log("line: dB over all the rest (1-4 kHz) / level:", out.map((o) => `${o[0]} ${o[1]}/${o[2]}`).join("  "));
console.log("under 6 dB:", out.filter((o) => +o[1] < 6 && HAVE.includes(o[0])).map((o) => o[0]).join(" ") || "none", MISSING.length ? `| no recording yet: ${MISSING.join(" ")} (worked out without the duck their own voice will make: about 3 dB more once they are in)` : "");
console.log("per shot: rms/peak:", TJ.shots.map((s) => `${s.shot}:${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)}`).join("  "));
const rf = pcm(rest); console.log("rest only (no voice, no coin), per shot rms/peak:", TJ.shots.map((s) => `${s.shot}:${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)}`).join("  "));
// onsets in the finished mix: the coin on its own bus; hits in the mix without voices, as the steepest rise (3 ms windows, above `hz`)
const HZ = 44100, own = pcm(coin, [], HZ), rs = pcm(rest, ["-af", "highpass=f=200"], HZ);
const env = (a, t) => { let s = 0; const i0 = Math.round(t * HZ); for (let i = i0; i < i0 + 132; i++) s += (a[i] ?? 0) ** 2; return Math.sqrt(s / 132); };
const onset = (a, t, w = 0.045) => { let best = 0, at = 0, top = 0; for (let d = -w; d <= w; d += 0.001) top = Math.max(top, env(a, t + d)); for (let d = -w; d <= w; d += 0.001) { const g = env(a, t + d) - env(a, t + d - 0.004); if (g > best) { best = g; at = d; } } return [Math.round(at * 1000), Math.round(dB(top) + gain)]; };
const start = (a, t) => { const top = env(a, t + 0.02); let d = -0.04; while (d < 0.06 && env(a, t + d) < 0.15 * top) d += 0.0005; return Math.round((d + 0.003) * 1000); }, stopAt = (a, t) => { const lev = env(a, t - 0.02); let d = 0.12; while (d > -0.05 && env(a, t + d) < 0.12 * lev) d -= 0.0005; return Math.round(d * 1000); };
console.log("coin, own bus, start | stop in ms from the cue:", [["3", Q.scrape3], ["5 jerk", [Q.slip5 - 0.07, Q.slip5 + 0.06]], ["10", Q.scrape10], ["11", Q.tear11], ["42", Q.home42], ["15", Q.scrape15], ["20", Q.scrape20], ["20 swerve", Q.swerve20]].map(([n, [a, b]]) => `${n}: ${start(own, a)} | ${stopAt(own, b)}`).join("   "));
const mk = pcm(markW, [], HZ); console.log("the marks, own bus, start in ms from the cue (level dB):", [...Q.mark, ...ECHO].map((t) => { const [, l] = onset(mk, t + 0.03, 0.05); return `${t.toFixed(2)}: ${start(mk, t)}(${l})`; }).join("  "));
console.log("hits, steepest rise in ms from the cue (level dB):", [["drop1", Q.drop1], ["black5", Q.black5], ["back5", Q.back5 + 0.05], ["yank6", Q.yank6], ["bone7", LAY7], ["snap11", Q.snap11], ["dish11", T1], ["wax40", Q.wax40[0]], ["swerve20", Q.swerve20[0]], ["yes20", Q.swerve20[1]], ["shove24", Q.shove24], ["thud24", TH], ["flat24", FLAT], ["shoji44", Q.knock44[0]], ["lamp44", Q.light44], ["burst48", Q.burst48], ["press48", Q.press48], ["catch26", CAT], ["turn27", Q.turn27], ["hand29", Q.hand29], ["drop30", Q.drop30]].map(([n, t]) => { const [d, l] = onset(rs, t); return `${n} ${d}(${l})`; }).join("  "));
console.log("holes (rest only, dB):", HOLES.map(([a, b]) => `${a.toFixed(2)}-${b.toFixed(2)}:${(rms(rf, a + 0.012, b - 0.012) + gain).toFixed(0)}`).join("  "));
const f44 = pcm(mixPath, [], HZ, 2), nF = f44.length / 2, q30 = (t) => dB(Math.max(...Array.from({ length: 220 }, (_, i) => Math.abs(f44[2 * (Math.round(t * HZ) + i)] ?? 0))));
console.log("whole mix: silence after thud", rms(fm, FLAT + 0.06, HEAR - 0.02).toFixed(0), `for ${(HEAR - FLAT - 0.08).toFixed(2)} s`, "| the slip alone, rms/peak", `${rms(fm, HEAR, V25).toFixed(0)}/${pk(fm, HEAR, V25).toFixed(0)} for ${(V25 - HEAR).toFixed(2)} s`, "| the empty hand", `${rms(fm, GONE + 0.07, AIR - 0.03).toFixed(0)} for ${(AIR - GONE - 0.1).toFixed(2)} s`, "| .12 s in 20", rms(fm, Q.scrape20[1] + 0.02, Q.swerve20[0] - 0.012).toFixed(0), "| black", rms(fm, BLACK + 0.05, DUR - PRE - 0.02).toFixed(0));
console.log("words less than 3 dB over the rest:", ORDER.flatMap((id) => (HAVE.includes(id) ? TJ.lines[id].words : []).map(([w, a, b]) => [`${id} ${w}`, rms(xm, a, b) - rms(xr, a, b)])).filter((r) => r[1] < 3).map(([w, d]) => `${w} ${d.toFixed(1)}`).join("  ") || "none");
const f2 = pcm(mixPath, ["-af", "highpass=f=250"]), hitE = (t, a = fm) => Math.max(...Array.from({ length: 12 }, (_, i) => rms(a, t - 0.02 + i * 0.01, t + 0.06 + i * 0.01))); console.log("the big hits, loudest first: 80 ms / the same above 250 Hz / 400 ms:", [["drop1", Q.drop1], ["yank6", Q.yank6], ["snap11", SN], ["dish11", T1], ["10C laugh", C10 + 0.4], ["knock44", Q.knock44[2]], ["BURST48", BST], ["scream48", BST + 0.25], ["press48", PRS], ["swerve20", Q.swerve20[0]], ["SHOVE24", SHV], ["thud24", TH], ["catch26", CAT], ["drop30", Q.drop30]].map(([n, t]) => [n, hitE(t), hitE(t, f2), Math.max(...Array.from({ length: 30 }, (_, i) => rms(fm, t - 0.1 + i * 0.01, t + 0.3 + i * 0.01)))]).sort((a, b) => b[1] - a[1]).map(([n, a, b, c]) => `${n} ${a.toFixed(1)}/${b.toFixed(1)}/${c.toFixed(1)}`).join("  "));
{ const L = []; for (let t = 0; t < DUR - 0.08; t += 0.02) L.push([t, rms(fm, t, t + 0.08)]); L.sort((a, b) => b[1] - a[1]); const top = []; for (const [t, v] of L) if (top.every(([u]) => Math.abs(u - t) > 0.6)) { top.push([t, v]); if (top.length === 12) break; } console.log("the twelve loudest places of the whole film (80 ms, voices too):", top.map(([t, v]) => `${t.toFixed(2)} (shot ${TJ.shots.find((s) => t < s.t1)?.shot}) ${v.toFixed(1)}`).join("  ")); }
const SPAN = (n, a, b) => `${n} ${rms(fm, a, b).toFixed(1)}/${pk(fm, a, b).toFixed(1)}`; console.log("the new moments, rms/peak:", [["10A laugh", LM, C10], ["10C laugh", C10, Q.snap11 - 0.03], ["40", S(40), Q.tilt41], ["listens", Q.tilt41 + 0.25, Q.home42[0]], ["42 glide", VE("L31", 0.03), Q.home42[1]], ["43 tune", Q.home42[1] + 0.1, V0("L32", -0.02)], ["knocks", Q.knock44[0], Q.knock44[2] + 0.1], ["44", V0("L33"), VE("L33")], ["tune stops", Q.lift45[0], STOP], ["thread alone", STOP + 0.03, E(45, -0.02)], ["46 empty", VE("L35", 0.45), Q.tilt47 - 0.03], ["47", Q.tilt47, VE("L36")], ["door bends", VE("L36", 0.02), Q.burst48 - 0.08], ["48A", Q.burst48, Q.press48], ["48B", Q.press48, S(12)], ["13 whisper", Q.ear13 + 0.05, E(13)], ["16 stops", S(16, 0.24), SW - 0.03], ["16 look", SW, SW + 0.3], ["26A", G1, B26], ["26B", CAT, F(26, "C")], ["pull 1", P1, P2], ["pull 2", P2, F(26, "C")], ["26C string", SEE + 0.12, V0("L28", -0.02)], ["fingers", Q.open26, GONE], ["27 lift", LIFT, LIFT + 0.3], ["28", S(28), E(28)], ["29 arm", S(29, 0.25), Q.hand29 - 0.05], ["29 after", Q.hand29, E(29)]].map((a) => SPAN(...a)).join("  "));
let jump = 0; for (let i = nF - 200; i < nF - 1; i++) jump = Math.max(jump, Math.abs(f44[2 * i + 2] - f44[2 * i])); let co = 0, l2 = 0, r2 = 0; for (let i = 0; i < nF; i++) { co += f44[2 * i] * f44[2 * i + 1]; l2 += f44[2 * i] ** 2; r2 += f44[2 * i + 1] ** 2; }
console.log(`loop: step from the last sample to the first ${Math.abs(f44[0] - f44[2 * (nF - 1)]).toFixed(4)} (biggest step in the last 5 ms ${jump.toFixed(4)}), level last 50 ms ${rms(fm, DUR - 0.05, DUR).toFixed(0)}, first 50 ms ${rms(fm, 0, 0.05).toFixed(0)} | left/right correlation ${(co / Math.sqrt(l2 * r2)).toFixed(2)}`);
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join(" ")).join("\n"));
