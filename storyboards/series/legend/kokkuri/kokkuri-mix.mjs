// Sound mix for The coin game: voices + score and clock and COIN (sound/score.py) + real effects -> mix at the board's 1x clock, stereo.
//   python3 storyboards/series/legend/kokkuri/sound/score.py && node storyboards/series/legend/kokkuri/kokkuri-mix.mjs [out.wav]      (voices in out/legend-kokkuri/vo; both again when timing.json moves)
// Nothing here is a typed board time: shots, framings, cues, words and voEnd come from timing.json, the beats and the phrase from sound/score.json.
// Three buses: VOICES | THE COIN (alone in 3, 15 and the glide of 20) | the rest (score, clock, effects; steps back under every line, and has real holes: HOLES).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness, all measured. Files come through shelf() or are this film's own cuts (sound/fx, see cuts.py; all CC0).
// L22, L23 come OUT OF THE MOUTH (small wooden room + an octave lower copy at -14 dB); 15 % of it already in "And one of the answers will be a lie".
import { readFileSync, mkdirSync } from "node:fs";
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
const DUR = TJ.end, BLACK = TJ.black, PRE = 0.1, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => { const f = SH[n].framings?.find((f) => f[0] === k); if (!f) throw new Error(`shot ${n}: no framing ${k}`); return f[1] + s; };
const word = (id, w) => { const r = TJ.lines[id].words.find((v) => v[0].toLowerCase().startsWith(w.toLowerCase())); if (!r) throw new Error(`${id}: no word ${w}`); return r; };
const W = (id, w, s = 0) => word(id, w)[1] + s, WE = (id, w, s = 0) => word(id, w)[2] + s, VE = (id, s = 0) => TJ.lines[id].voEnd + s, V0 = (id, s = 0) => TJ.lines[id].voiced[0][0] + s;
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
for (const id of ORDER) { const at = TJ.lines[id].at; LINE[id] = { id, spk: TJ.lines[id].who, at, end: Math.max(TJ.lines[id].voEnd, at + 0.1) }; }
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
const LIFT36 = "equalizer=f=4300:t=o:w=1.3:g=3.8,", VOX = { N: [1.2, ""], M: [1.4, ""], Y: [1.4, ""], L05: [2.2, "equalizer=f=240:t=o:w=1.4:g=2.5,equalizer=f=3000:t=o:w=1.4:g=2,"], L22: [1.8, ""], L23: [2.2, ""], L24: [1.4, LIFT36], L26: [2.0, LIFT36 + "equalizer=f=190:t=o:w=1.2:g=2,"], L09: [4.4, ""], L11: [2.8, ""], L10: [2.0, ""] };
const VG = {}, STOPAT = { L21: VE("L21", 0.004) };                       // L21 is cut dead in the middle of "so.."
for (const id of ORDER) {
  const p = `${VO}/${id}.wav`, [db, ex] = VOX[id] ?? VOX[LINE[id].spk] ?? [0, ""], at = LINE[id].at;
  const m = level(p, `highpass=f=80,${ex}silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,`), end = STOPAT[id] ? `,atrim=0:${(STOPAT[id] + 0.012 - at).toFixed(3)},afade=t=out:st=${(STOPAT[id] - at).toFixed(3)}:d=0.012` : id === "L26" ? `,atrim=0:${(BLACK + 0.03 - at).toFixed(3)},afade=t=out:st=${(BLACK - at).toFixed(3)}:d=0.03` : "";
  VG[id] = `highpass=f=80,${ex}volume=${(-19.5 + db - m.mean).toFixed(2)}dB`; add(p, at, `${VG[id]},alimiter=limit=0.9:level=false${end}`);
}
// the mouth: room = the small wooden room on the voice (rendered first, then set by measured loudness: afir scales differently in every ffmpeg), throat = the same voice an octave lower;
// db = below the voice itself; from = board time from which it is there
const wet = (id, db, from = 0) => {
  const p = `${TMP}/${id}-room.wav`; ff("-i", `${VO}/${id}.wav`, "-i", `${D}sound/fx/room.wav`, "-filter_complex", `[0:a]aformat=channel_layouts=mono,aresample=44100,${VG[id]},apad=pad_dur=0.5[v];[v][1:a]afir=dry=1:wet=1:gtype=none:irfmt=input[o]`, "-map", "[o]", "-ar", "44100", "-c:a", "pcm_f32le", p);
  const v = level(`${VO}/${id}.wav`, `${VG[id]},`), r = level(p, ""); if (r.mean < -60) throw new Error(`${id}: the room is silent`);
  add(p, LINE[id].at, `volume=${(v.mean + db - r.mean).toFixed(2)}dB${from ? `,volume='clip((t-${(from - LINE[id].at).toFixed(3)})/0.04,0,1)':eval=frame` : ""}`); rows.push([`room ${id}`, LINE[id].at.toFixed(2), `${db} under the voice`]);
};
const throat = (id, db, from = 0) => add(`${VO}/${id}.wav`, LINE[id].at, `${VG[id]},asetrate=22050,aresample=44100,atempo=2.0,lowpass=f=1100,volume=${db}dB${from ? `,volume='clip((t-${(from - LINE[id].at).toFixed(3)})/0.04,0,1)':eval=frame` : ""}`);
for (const id of ["L22", "L23"]) { wet(id, -8); throat(id, -14); }
const LIE = W("L06", "And", -0.03); wet("L06", -24.5, LIE); throat("L06", -30.5, LIE);        // 15 % of it: nobody notices the first time
wet("L25", -11);                                                                               // a little lonely room

// ---- score, clock and coin are already on the board clock
const ON = process.env.ONLY, speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const under = (dip) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => { const s = Math.max(0, a - 0.14); return `min(clip((t-${s.toFixed(3)})/0.12,0,1),clip((${(b + 0.22).toFixed(3)}-t)/0.2,0,1))`; }).join("+")}))`;
BUS = "coin"; add(D + "sound/coin.ogg", 0, `volume='${(1 / SC.scale.coin).toFixed(4)}*${under(3)}':eval=frame`);
BUS = ON === "fx" ? "off" : "re";
add(D + "sound/score.ogg", 0, `volume='${(1 / SC.scale.score).toFixed(4)}*${under(3.5)}':eval=frame`, "st");
add(D + "sound/pulse.ogg", 0, `volume='${(1 / SC.scale.pulse).toFixed(4)}*${under(2)}':eval=frame`, "st");

BUS = ON === "music" ? "off" : "re";
// ---- one sound: peak in dBFS, its loudest moment at t (through shelf: quiet lead-in skipped); on = its start at t; p = place
const FX = (n) => `${D}sound/fx/${n}.ogg`, src = (id, take) => id.startsWith("fx:") ? { file: FX(id.slice(3)), skip: 0, hit: 0, sec: dur(FX(id.slice(3))) } : shelf(id, take);
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.25, fi = 0, stop = 0, on = false, p = 0 } = {}) => {
  const s = src(id, take), file = s.file, skip = s.skip, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1;
  const t0 = on ? t : t - (s.hit - skip) / sp; let L = Math.min(len, (s.sec - skip) / sp);
  if (stop) L = Math.min(L, stop - t0); if (L <= 0.02) return;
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
// ==== 5: the third finger: four joints, a wet tap, it pushes; she slips
[-0.24, -0.17, -0.105, -0.05].forEach((s, i) => joint(Q.black5 + s, -14 + i, i, 0.1, 0.75)); one("splat", Q.black5, -14, 0.25, { pre: rate(1.5), fo: 0.12 }); claw(Q.black5, -10, 1); cut("coin-wood", 1, 0, Q.black5 - 0.004, -7, 0.05, { fi: 0.001, fo: 0.03 });
one("fx:wax-tip", Q.slip5 - 0.17, -13, 0.18, { on: true, pre: rate(1.25), fo: 0.01 }); breath("s2-scared", 3, Q.slip5 + 0.02, -15, 0.5, { p: 0.1 });
chatter(F(5, "B", 0.05), Q.back5 - 0.06, -23); one("hand-pat", Q.back5 + 0.12, -15, 0.2, { take: 1, pre: rate(1.3) }); cut("coin-wood", 0, 0, Q.back5 + 0.12, -14, 0.06, { fi: 0.001, fo: 0.04 }); breath("hiss-mouth", 0, VE("L04", 0.02), -20, 0.25);
// ==== 6: out of wet fur; the braid; her head
one("flesh-squelch", Q.hand6 + 0.1, -11, 0.45, { take: 1, pre: rate(0.8) }); fur(Q.hand6, -13, 0.75, 1); one("tk-wet-slide", Q.hand6, -15, 0.5, { take: 1, on: true, fi: 0.04 });
one("s2-string", Q.grab6, -12, 0.25, { take: 1 }); one("leather-rub", Q.grab6, -15, 0.16, { on: true, pre: rate(1.2) });
one("ho-snap", Q.yank6, -6, 0.16, { take: 1, fo: 0.08 }); one("iz-hairrip", Q.yank6, -8, 0.25, { take: 1, fo: 0.1 }); one("tk-bolo-swing", Q.yank6 - 0.02, -14, 0.25); one("gasp", Q.yank6 + 0.09, -7, 0.36, { take: 0, p: 0.25, fo: 0.08, stop: V0("L05", -0.01) });
one("pearls-rattle", F(6, "B", 0.02), -18, 0.9, { take: 3, p: 0.2 }); one("keys-jingle", F(6, "B", 0.1), -25, 0.6, { take: 1, pre: rate(1.3) + HP, p: 0.3 }); breath("low-breath", 1, VE("L05", 0.0), -15, 0.5, { pre: rate(0.8), stop: S(7, 0.05) });
candle(S(6), E(6), -45);
// ==== 7: it comes down between them; psst; on "lie" its teeth touch, with his voice
neck(S(7, 0.02), Q.come7 - S(7) - 0.03, -15, 0); claw(Q.come7, -17, 4, LP(2500)); fur(S(7, 0.05), -21, 0.6, 2); joint(Q.hush7 - 0.16, -19, 5); joint(Q.hush7 - 0.08, -18, 6);
one("teeth-snap", Q.hush7, -4, 0.2, { pre: rate(0.95), fo: 0.1 }); one("iz-jawclick", Q.hush7, -5, 0.2, { take: 0 }); one("iz-jawclick", W("L06", "lie", 0.02), -20, 0.15, { take: 2, pre: rate(0.8) });
breath("dr-breath", 0, WE("L06", "questions", 0.02), -20, 0.5, { pre: rate(0.7) }); candle(S(7), E(8), -45);
// ==== 8: a sleeve, the candle; the beast breathes beside her
cloth(S(8, 0.35), -24, 1, 0.5, 0.2); breath("dr-breath", 1, F(8, "A", 1.2), -24, 0.9, { pre: rate(0.62), p: 0.6 }); one("snuff", W("L07", "leave", 0.2), -23, 0.4, { pre: rate(1.2) });
// ==== 9: she sniffs; the clock has stopped; the skull tilts, an ear flips
one("sniff-real", S(9, 0.1), -13, 0.34, { take: 1, p: -0.3, fo: 0.1, stop: V0("L08", 0.02) }); cloth(S(9, 0.02), -22, 4, 0.3, -0.3); one("s2-neck", Q.tilt9 + 0.06, -12, 0.5, { take: 0, pre: rate(0.85) }); neck(Q.tilt9 - 0.02, 0.3, -17, 2); one("wing-flap", Q.tilt9 + 0.36, -18, 0.2, { take: 5, pre: rate(1.5), p: 0.3 });
candle(S(9), E(10), -45);
// ==== 10: both laugh, one over the other; between them dry teeth begin to laugh too. The jaw cuts it
one("fx:laugh-yui", Q.laugh10, -8, 2, { on: true, p: 0.35, stop: Q.snap11 - 0.002, fo: 0.004 }); one("fx:laugh-mio", Q.laugh10 + 0.22, -9, 2, { on: true, p: -0.35, stop: Q.snap11 - 0.002, fo: 0.004 });
{ const a = Q.laugh10 + 0.42, b = Q.snap11 - 0.05; for (let t = a, i = 0; t < b; t += 0.112, i++) { const u = (t - a) / (b - a); one("bone-clack-earth", t, -21 + 9 * u, 0.1, { take: i % 8, pre: rate(0.75), fo: 0.05 }); if (i % 2 === 0) one("iz-jawclick", t + 0.03, -22 + 9 * u, 0.1, { take: i % 4, pre: rate(0.7), fo: 0.05 }); }
  one("laugh-deep", a, -14, b - a + 0.05, { on: true, pre: rate(0.92) + HP, fi: 0.7, fo: 0.004 }); }
// ==== 11: SNAP: bone, wood, teeth, two frames. Then the storm
const SN = Q.snap11, [T0, T1] = Q.tear11;
one("teeth-snap", SN, -3, 0.066, { pre: rate(0.8), fo: 0.03 }); one("neck-snap", SN, -5, 0.066, { fo: 0.03 }); one("jg-hyoshigi", SN, -4, 0.066, { pre: rate(0.8), fo: 0.03 }); one("branch-crack", SN, -6, 0.066, { take: 0, fo: 0.03 });
one("wind-gust", SN + 0.08, -13, T1 - SN + 0.25, { on: true, pre: rate(1.3), fi: 0.06, fo: 0.3 }); one("fire-whoosh", SN + 0.2, -16, 0.8, { pre: HP, fo: 0.3 });
one("bs-nails-wood", SN + 0.12, -8, T0 - SN - 0.1, { take: 0, on: true, pre: "atrim=start=1.2,asetpts=PTS-STARTPTS," + rate(1.3), p: "-0.8+1.6*clip((t-" + SN.toFixed(2) + ")/1,0,1)", fo: 0.05 });
one("mp-scratch", T0, -9, T1 - T0, { take: 1, on: true, pre: rate(1.1), p: 0.4, fo: 0.02 }); one("paper-rip", T0 + 0.05, -10, T1 - T0, { pre: rate(0.95), p: -0.2, fo: 0.03 }); one("ks-cloth-rip", T0 + 0.2, -11, 0.3, { take: 0 });
one("metal-clank", T1, -1, 0.8, { pre: rate(0.75), fo: 0.5 }); one("pot-bang", T1, -1, 0.5, { fo: 0.3 }); one("spoon-cup", T1 + 0.1, -13, 0.3, { pre: rate(0.7) }); one("splat", T1 + 0.09, -13, 0.4, { pre: rate(1.1) }); one("thump-wood", T1, -2, 0.4, { take: 0 });
cloth(T0 + 0.05, -14, 0, 0.5, -0.5); cloth(T0 + 0.1, -14, 5, 0.5, 0.5); breath("breath-panic", 0, T1 + 0.3, -17, 1.2, { p: -0.3 }); breath("s2-scared", 2, T1 + 0.55, -18, 0.6, { p: 0.3 });
[0.28, 0.42, 0.52, 0.6, 0.66, 0.71].forEach((s, i) => cut("metal-clank", 0, 0.65, T1 + s, -18 - 2 * i, 0.07, { pre: rate(0.75), fo: 0.05, fi: 0.001 })); candle(T1 + 0.5, E(11), -41);
// ==== 12: hot wax in two waves; her mouth stays shut
Q.wax12.forEach((t, i) => { one("cg-iron-hiss", t, -5 + i, [0.95, 1.5][i], { take: i, on: true, pre: HP + "lowpass=f=9000,", fi: 0.012, fo: 0.5 }); one("sizzle", t + 0.02, -8, 0.8, { on: true, fi: 0.03, fo: 0.4 }); one("splat", t, -13, 0.3, { pre: rate(1.3 - 0.2 * i) }); });
breath("gasp", 1, Q.wax12[0] + 0.08, -15, 0.3, { p: -0.2 }); chatter(Q.wax12[0] + 0.15, F(12, "B"), -19, 2);
one("fx:scream-1", WE("L12", "hand", 0.04), -6, 0.6, { on: true, fo: 0.06, p: -0.1 }); one("fx:scream-2", VE("L12", 0.06), -6, 0.4, { on: true, fo: 0.05, p: -0.1 }); breath("sniff-real", 0, W("L12", "let", 0.02), -23, 0.6, { p: -0.1 });
candle(S(12), E(13), -44);
// ==== 13: its muzzle on her ear; a whisper without a word walks through the head from left to right
one("lick", Q.ear13, -14, 0.5, { pre: rate(0.85), p: -0.4 }); fur(S(13, 0.1), -17, 0.7, 3, -0.4); one("iz-hairfinger", Q.ear13 + 0.08, -19, 0.5, { on: true, p: -0.5 });
one("fx:whisper", Q.ear13 + 0.02, -9, E(13) - Q.ear13 - 0.04, { on: true, fi: 0.05, fo: 0.03, p: `-0.9+1.8*clip((t-${Q.ear13.toFixed(2)})/${(E(13) - Q.ear13).toFixed(2)},0,1)` });
for (let t = Q.lips13, i = 0; t < E(13) - 0.1; t += [0.13, 0.21, 0.17, 0.26][i++ % 4]) one("iz-jawclick", t, -24, 0.08, { take: i % 4, pre: rate(1.1), fo: 0.04, p: -0.6 + 0.12 * i });
// ==== 14, 15: nothing but the coin.   16: one crackle of the candle; she swallows
cut("fire-crackle", 0, 5.27, Q.blink16 - 0.05, -17, 0.12, { fo: 0.06, pre: HP }); const SW = Math.min(Q.blink16 + 0.08, E(16) - 0.36); one("swallow", SW + 0.12, -17, 0.3, { pre: rate(1.2) + "highpass=f=150,", p: 0.1, fo: 0.08 });
// ==== 17: too loud, too close
cloth(S(17, 0.02), -15, 0, 0.35, 0.2); one("hand-pat", S(17, 0.22), -15, 0.3, { take: 0, pre: rate(0.8) }); candle(S(17), E(19), -45); one("swallow", VE("L15", 0.12), -23, 0.35, { pre: rate(1.25) + "highpass=f=150,", p: 0.2 });
// ==== 18: she breathes out and laughs a little; behind her nothing moves any more
breath("sigh-ghost", 1, S(18, 0.0), -15, 0.33, { pre: "atrim=start=0.75,asetpts=PTS-STARTPTS," + rate(1.35), p: -0.1, fo: 0.1 }); cut("fx:laugh-mio", 0, 0.98, VE("L16", 0.02), -15, 0.34, { fi: 0.02, fo: 0.15, p: -0.1 }); cloth(S(18, 1.0), -24, 3, 0.5, -0.3);
// ==== 20: the glide alone, .12 s of nothing, the swerve (hit in the score, coin on its own bus)
one("ks-cloth-rip", Q.swerve20[0] + 0.05, -13, 0.3, { take: 3, pre: rate(1.2) }); one("thump-wood", Q.swerve20[1], -7, 0.3, { take: 0 }); cloth(Q.swerve20[0], -13, 0, 0.35, -0.5); cloth(Q.swerve20[0] + 0.03, -13, 5, 0.35, 0.5);
// ==== 21: a breath that shakes.   22: skin on wax: it begins, it creeps, the tip
breath("s2-scared", 0, S(21, 0.12), -17, 0.4); candle(S(21), Q.shove24, -45); breath("s2-scared", 4, VE("L19", 0.1), -21, 0.35);
{ const [a, b] = Q.slip22; one("fx:wax-slip", a, -20, 0.5, { on: true, pre: rate(1.5), fi: 0.03, fo: 0.05 }); one("iz-nailskin", a + 0.35, -21, b - a - 0.5, { on: true, take: 1, pre: HP, fi: 0.2, fo: 0.1 }); one("tk-wet-slide", a + 0.3, -24, b - a - 0.4, { on: true, take: 2, pre: HP + rate(1.3), fi: 0.2 });
  one("fx:wax-slip", b - 0.42, -11, 0.44, { on: true, pre: rate(1.7), fi: 0.02, fo: 0.012 }); cut("coin-wood", 0, 0, b + 0.01, -15, 0.05, { fi: 0.001, fo: 0.03 }); chatter(b + 0.1, E(22), -24, 1); }
// ==== 23: a sleeve comes out of the dark
one("wing-flap", Q.reach23[1] - 0.1, -9, 0.45, { take: 1, pre: rate(0.7), stop: Q.shove24 }); one("cloth-flap", Q.reach23[0], -10, Q.reach23[1] - Q.reach23[0] + 0.15, { on: true, pre: rate(1.25), fi: 0.45, fo: 0.02, stop: Q.shove24 }); one("tk-bolo-swing", Q.reach23[1], -12, 0.3, { pre: rate(0.7), stop: Q.shove24 });
// ==== 24: the shove: hand on cloth, the coin rings; air; her body; .1 s of ring, and nothing
const TH = Q.thud24;
one("hand-pat", Q.shove24, -6, 0.25, { take: 0, pre: rate(0.7), fo: 0.1 }); cloth(Q.shove24, -9, 0, 0.35, 0.3); cut("coin-wood", 2, 0, Q.shove24, -13, 0.16, { fi: 0.001, fo: 0.08, p: 0.2 }); one("gasp", Q.shove24 + 0.1, -13, 0.28, { take: 2, p: 0.4, fo: 0.06 });
one("body-fall", TH, -5, 0.28, { p: 0.35, fo: 0.12 }); one("thump-wood", TH, -7, 0.26, { take: 1, pre: rate(0.75), p: 0.3, fo: 0.12 }); one("cl-tatami", TH + 0.02, -13, 0.2, { p: 0.4, fo: 0.1 }); cut("coin-wood", 0, 0.12, TH + 0.12, -11, 0.13, { fi: 0.004, fo: 0.02 });
// ==== 26: fingers one after the other; straw mats, faster and faster; dead in the middle of the word
const [G0, G1] = Q.grip26, DEAD = VE("L21");
for (let i = 0; i < 5; i++) joint(G0 + 0.04 + (G1 - G0) * i / 5, -11, i, 0.2, 0.7); one("leather-rub", G0 + 0.1, -16, 0.6, { on: true, pre: rate(0.8), p: 0.2, fi: 0.1 }); cloth(G0 + 0.2, -17, 1, 0.5, 0.2);
{ const DR = [[0, 1.2, 0.42], [1, 1.02, 0.4], [0, 2.03, 0.26], [1, 1.7, 0.3], [0, 1.45, 0.22], [1, 2.32, 0.18]]; let t = G1 - 0.02, i = 0, gap = 0.5; const span = DEAD - t;
  while (t < DEAD - 0.06) { const u = (t - G1 + 0.02) / span, [k, ss, L] = DR[i % 6], r = 0.85 + 0.45 * u, len = Math.min(L / r + 0.05, gap + 0.06, DEAD - t); cut("jg-tatami", k, ss, t, -10 + 7 * u, len, { pre: rate(r) + "highpass=f=120,", fo: Math.min(0.08, len / 3), fi: 0.02, p: 0.3 * (1 - u) }); if (i % 2) cloth(t, -16 + 5 * u, i, Math.min(0.3, DEAD - t), 0.2); t += gap; gap = Math.max(0.17, gap * 0.83); i++; }
  one("jg-tatami", G1 + 0.5, -9, DEAD - G1 - 0.5, { take: 1, on: true, pre: "atrim=start=1.0,asetpts=PTS-STARTPTS," + rate(1.15) + "highpass=f=150,", fi: 1.0, fo: 0.006 });
  one("nails-table", DEAD - 0.5, -8, 0.5, { take: 1, pre: rate(1.1), on: true, fi: 0.2, fo: 0.006, p: 0.3 }); }
// ==== 27: nothing. The coin stops dead under a finger. Then the voice, out of the mouth
cut("coin-wood", 0, 0, Q.turn27, -9, 0.05, { fi: 0.001, fo: 0.03, p: -0.3 }); one("tk-tik", Q.turn27, -12, 0.06, { take: 1, fo: 0.03, p: -0.3 });
breath("dr-breath", 3, V0("L23", -0.44), -12, 0.42, { pre: "atrim=start=1.0,asetpts=PTS-STARTPTS," + rate(0.8), fo: 0.06 });                     // it draws a breath: "I"
// ==== 28: a long wet breath, the candle is out; fur and claws go up and away over the boards of the roof
const LV = Q.leave28, OUT = Q.out28, HA = Q.hand28;
one("blow-out", OUT, -9, 1.0, { take: 0, pre: rate(0.8), fo: 0.4 }); breath("iz-wetbreath", 0, OUT - 0.1, -12, 0.95, { pre: rate(0.62), fo: 0.4 }); one("snuff", OUT + 0.12, -14, 0.6);
fur(LV + 0.05, -14, 0.8, 0, -0.1); neck(LV + 0.1, 0.5, -16, 0, -0.1); fur(OUT + 0.5, -17, 0.8, 2, 0.1);
{ let i = 0; const end = S(29, 0.75); for (let t = OUT + 0.22; t < end; t += [0.13, 0.08, 0.19, 0.11, 0.24][i++ % 5]) { const u = (t - OUT) / (end - OUT), lpf = LP(Math.round(5200 * (1 - u) + 700)), p = -0.1 + 0.8 * u; claw(t, -8 - 11 * u, i, lpf, p); if (i % 3 === 0) one("heavy-stair", t + 0.02, -9 - 10 * u, 0.4, { take: i % 8, pre: lpf, p }); if (i % 4 === 1) one("ax-creak", t, -12 - 9 * u, 0.4, { take: i % 5, pre: rate(0.8) + lpf, p }); } }
cloth(HA, -19, 2, 0.5, 0.3); one("hand-pat", HA + 0.08, -20, 0.25, { take: 2, pre: rate(0.9) + LP(2500), p: 0.3 }); bed([["wind-whistle", 0], ["bs-wind", 0]], OUT + 0.35, S(31), -43, { pre: "highpass=f=250,lowpass=f=2500,", fi: 0.8, fo: 0.02 });
// ==== 29: a sleeve that is far too long, a hand laid down like a mother's
cloth(S(29, 0.35), -20, 1, 0.8, 0.3); one("mp-fringe", S(29, 0.5), -23, 0.7, { on: true, pre: HP, fi: 0.15, p: 0.3 }); one("iz-handlaid", Q.hand29, -7, 0.5, { pre: LP(4500), p: 0.15 }); one("hand-pat", Q.hand29, -15, 0.3, { take: 1, pre: rate(0.75) + LP(1800), p: 0.15 }); breath("s2-scared", 2, Q.hand29 + 0.32, -20, 0.4, { p: -0.1 });
// ==== 30: the same creak, the same stop; but no breath of a beast: hair
fall(30, Q.drop30, true); one("iz-hairfinger", Q.drop30 + 0.1, -19, 0.5, { on: true, pre: HP, p: 0.3 });
// ==== 31: nothing but her breath
breath("s2-scared", 1, S(31, 0.02), -17, Math.max(0.15, V0("L26") - S(31) - 0.05), { p: -0.1, fo: 0.08 });

// ---- the holes: everything that is not a voice or the coin is gone
const HOLES = [
  [E(2), S(4)],                                                                         // 3: the coin alone
  [S(14), Q.blink16 - 0.055],                                                           // 14, 15, 16
  [SW + 0.36, S(17)],
  [Q.scrape20[1], Q.swerve20[0] - 0.008],                                               // 20: .12 s
  [TH + 0.27, WE("L20", "slipping", 0.05)],                                             // 24: everything stops; 25 until the one note
  [DEAD + 0.004, Q.turn27 - 0.012],                                                     // 26: dead
  [Q.turn27 + 0.09, V0("L23", -0.45)],                                                  // 27
  [BLACK, DUR - PRE]].filter(([a, b]) => b - a > 0.02);

// ---- mix, master (the end is laid before the beginning, so that filters and limiter know the loop)
const k = ins.length / 2, pre = `${TMP}/pre.wav`, rest = `${TMP}/rest.wav`, coin = `${TMP}/coin.wav`;
const mixbus = (b, o) => { const a = bus.map((v, i) => (v === b ? `[a${i}]` : "")).filter(Boolean); return a.join("") + `amix=inputs=${a.length}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(4)}${o}`; };
// the band of the voices (1 to 4 kHz) steps back further under the lines, the drums and the low strings stay: MID dB everywhere, EXTRA = the fix pass [line, dB more]
const MID = 4, EXTRA = [["L11", 14], ["L09", 10], ["L19", 6], ["L21", 2], ["L10", 2]], WIDE = [["L11", 3]], band = (d) => `volume='${[`(1-${(1 - lin(-d)).toFixed(4)}*min(1,${ORDER.map((id) => { const l = LINE[id], s = Math.max(0, l.at - 0.10); return `min(clip((t-${s.toFixed(3)})/0.08,0,1),clip((${(l.end + 0.14).toFixed(3)}-t)/0.12,0,1))`; }).join("+")}))`, ...EXTRA.map(([id, x]) => { const l = LINE[id]; return `(1-${(1 - lin(-x)).toFixed(4)}*min(clip((t-${(l.at - 0.08).toFixed(3)})/0.06,0,1),clip((${(l.end + 0.1).toFixed(3)}-t)/0.08,0,1)))`; })].join("*")}':eval=frame`;
const carve = (n) => `asetnsamples=128,acrossover=split=900 5000:order=4th[${n}1][${n}2][${n}3];[${n}2]${band(MID)}[${n}4];[${n}1][${n}4][${n}3]amix=inputs=3:normalize=0`;
// the candle dish in 11 comes through the voice for a tenth of a second
const GATE = `volume='${[...HOLES.map(([a, b]) => `(1-min(clip((t-${a.toFixed(3)})/0.008,0,1),clip((${b.toFixed(3)}-t)/0.008,0,1)))`), `(1+1.8*min(clip((t-${(T1 - 0.012).toFixed(3)})/0.006,0,1),clip((${(T1 + 0.12).toFixed(3)}-t)/0.05,0,1)))`, ...WIDE.map(([id, x]) => { const l = LINE[id]; return `(1-${(1 - lin(-x)).toFixed(4)}*min(clip((t-${(l.at - 0.08).toFixed(3)})/0.06,0,1),clip((${(l.end + 0.1).toFixed(3)}-t)/0.08,0,1)))`; })].join("*")}':eval=frame`;
if (ON) f.push(bus.map((v, i) => (v === "off" ? `[a${i}]` : "")).join("") + `amix=inputs=${bus.filter((v) => v === "off").length}:normalize=0,anullsink`);      // ONLY=music | fx: the rest bus without the other (for measuring)
const END = `atrim=0:${DUR.toFixed(4)}`, graph = f.join(";") + ";" + mixbus("vo", ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,asplit=2[v][sc]") + ";" + mixbus("coin", `,${carve("c")},asplit=2[q][qo]`) + ";" + mixbus("re", "[r0]") +
  `;[r0][sc]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=200:makeup=1,${carve("m")},asetnsamples=64,${GATE},asplit=2[r][ro];[v][q][r]amix=inputs=3:normalize=0,${END}[out];[ro]${END}[rest];[qo]${END}[coin]`;
const O = ["-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le"];
ff(...ins, "-filter_complex_threads", "2", "-filter_complex", graph, "-map", "[out]", ...O, pre, "-map", "[rest]", ...O, rest, "-map", "[coin]", ...O, coin);
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null; const WRAP = 1;
for (let p = 0; p < 7; p++) {
  ff("-i", pre, "-filter_complex", `[0:a]asplit=2[a][b];[a]atrim=start=${(DUR - WRAP).toFixed(4)},asetpts=PTS-STARTPTS[t];[t][b]concat=n=2:v=0:a=1,highpass=f=42,volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.81:attack=1.5:release=70:level=false,aresample=44100,atrim=start=${WRAP}:duration=${DUR.toFixed(4)},asetpts=PTS-STARTPTS[o]`, "-map", "[o]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", mixPath);
  m = loud(mixPath); if (Math.abs(m.I + 14) < 0.15) break; gain += -14 - m.I;
}
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| loops: none (no aloop)");

// ---- checks
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR, ch = 1) => { if (ch === 1) extra = ["-af", ["pan=mono|c0=0.5*c0+0.5*c1", extra[1]].filter(Boolean).join(",")]; const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", String(ch), "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], xm = pcm(pre, bp), xr = pcm(rest, bp), xc = pcm(coin, bp), fm = pcm(mixPath), out = []; for (let i = 0; i < xr.length; i++) xr[i] += xc[i] ?? 0;
for (const id of ORDER) { const voiced = TJ.lines[id].voiced; const e = (x) => { let s = 0, n = 0; for (const [a, b] of voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); }; out.push([id, (e(xm) - e(xr)).toFixed(1), e(fm).toFixed(1)]); }
console.log("line: dB over all the rest (1-4 kHz) / level:", out.map((o) => `${o[0]} ${o[1]}/${o[2]}`).join("  "));
console.log("under 6 dB:", out.filter((o) => +o[1] < 6).map((o) => o[0]).join(" ") || "none");
console.log("per shot: rms/peak:", TJ.shots.map((s) => `${s.shot}:${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)}`).join("  "));
const rf = pcm(rest); console.log("rest only (no voice, no coin), per shot rms/peak:", TJ.shots.map((s) => `${s.shot}:${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)}`).join("  "));
// onsets in the finished mix: the coin on its own bus; hits in the mix without voices, as the steepest rise (3 ms windows, above `hz`)
const HZ = 44100, own = pcm(coin, [], HZ), rs = pcm(rest, ["-af", "highpass=f=200"], HZ);
const env = (a, t) => { let s = 0; const i0 = Math.round(t * HZ); for (let i = i0; i < i0 + 132; i++) s += (a[i] ?? 0) ** 2; return Math.sqrt(s / 132); };
const onset = (a, t, w = 0.045) => { let best = 0, at = 0, top = 0; for (let d = -w; d <= w; d += 0.001) top = Math.max(top, env(a, t + d)); for (let d = -w; d <= w; d += 0.001) { const g = env(a, t + d) - env(a, t + d - 0.004); if (g > best) { best = g; at = d; } } return [Math.round(at * 1000), Math.round(dB(top) + gain)]; };
const start = (a, t) => { const top = env(a, t + 0.02); let d = -0.04; while (d < 0.06 && env(a, t + d) < 0.15 * top) d += 0.0005; return Math.round((d + 0.003) * 1000); }, stopAt = (a, t) => { const lev = env(a, t - 0.02); let d = 0.12; while (d > -0.05 && env(a, t + d) < 0.12 * lev) d -= 0.0005; return Math.round(d * 1000); };
console.log("coin, own bus, start | stop in ms from the cue:", [["3", Q.scrape3], ["10", Q.scrape10], ["11", Q.tear11], ["15", Q.scrape15], ["20", Q.scrape20], ["20 swerve", Q.swerve20]].map(([n, [a, b]]) => `${n}: ${start(own, a)} | ${stopAt(own, b)}`).join("   "));
console.log("hits, steepest rise in ms from the cue (level dB):", [["drop1", Q.drop1], ["black5", Q.black5], ["yank6", Q.yank6], ["hush7", Q.hush7], ["snap11", Q.snap11], ["dish11", T1], ["wax12", Q.wax12[0]], ["swerve20", Q.swerve20[0]], ["yes20", Q.swerve20[1]], ["shove24", Q.shove24], ["thud24", TH], ["turn27", Q.turn27], ["hand29", Q.hand29], ["drop30", Q.drop30]].map(([n, t]) => { const [d, l] = onset(rs, t); return `${n} ${d}(${l})`; }).join("  "));
console.log("holes (rest only, dB):", HOLES.map(([a, b]) => `${a.toFixed(2)}-${b.toFixed(2)}:${(rms(rf, a + 0.012, b - 0.012) + gain).toFixed(0)}`).join("  "));
const f44 = pcm(mixPath, [], HZ, 2), nF = f44.length / 2, q30 = (t) => dB(Math.max(...Array.from({ length: 220 }, (_, i) => Math.abs(f44[2 * (Math.round(t * HZ) + i)] ?? 0))));
console.log("whole mix: silence after thud", rms(fm, TH + 0.30, V0("L20", -0.05)).toFixed(0), `for ${(V0("L20", -0.05) - TH - 0.30).toFixed(2)} s`, "| 30 ms after 'so..'", q30(DEAD + 0.03).toFixed(0), "| .12 s in 20", rms(fm, Q.scrape20[1] + 0.02, Q.swerve20[0] - 0.012).toFixed(0), "| black", rms(fm, BLACK + 0.05, DUR - PRE - 0.02).toFixed(0));
let jump = 0; for (let i = nF - 200; i < nF - 1; i++) jump = Math.max(jump, Math.abs(f44[2 * i + 2] - f44[2 * i])); let co = 0, l2 = 0, r2 = 0; for (let i = 0; i < nF; i++) { co += f44[2 * i] * f44[2 * i + 1]; l2 += f44[2 * i] ** 2; r2 += f44[2 * i + 1] ** 2; }
console.log(`loop: step from the last sample to the first ${Math.abs(f44[0] - f44[2 * (nF - 1)]).toFixed(4)} (biggest step in the last 5 ms ${jump.toFixed(4)}), level last 50 ms ${rms(fm, DUR - 0.05, DUR).toFixed(0)}, first 50 ms ${rms(fm, 0, 0.05).toFixed(0)} | left/right correlation ${(co / Math.sqrt(l2 * r2)).toFixed(2)}`);
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join(" ")).join("\n"));
