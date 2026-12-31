// Sound mix for We don't have a clown: voices + score (sound/score.py) + HIS SQUEAK + real effects -> mix at the board's 1x clock.
//   python3 storyboards/series/legend/clown/sound/score.py && node storyboards/series/legend/clown/clown-mix.mjs [out.wav]      (voices in out/legend-clown/vo; both again when timing.json moves)
// Nothing here is a typed board time: shots, framings, words, voEnd and squeaks come from timing.json, the scenes' own moments (steps, slip, chain) from sound/score.json.
// Three buses: VOICES | HIS SQUEAK (nothing ever ducks it) | the rest (score + effects; steps back under every line, and has real holes: GATES).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness, all measured. Files come through shelf() or are this film's own cuts (sound/fx, see cuts.py).
import { readFileSync, mkdirSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), SC = JSON.parse(readFileSync(D + "sound/score.json", "utf8")), M = SC.moments;
const [mixPath = "/mnt/project-files/videos/folklore-legend/clown/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = "out/a1/mix", VO = "out/legend-clown/vo"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, BLACK = TJ.black, Q = TJ.squeaks, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => { const f = SH[n].framings?.find((f) => f[0] === k); if (!f) throw new Error(`shot ${n}: no framing ${k}`); return f[1] + s; };
const W = (id, word, s = 0) => { const w = TJ.lines[id].words.find((v) => v[0].toLowerCase().startsWith(word.toLowerCase())); if (!w) throw new Error(`${id}: no word ${word}`); return w[1] + s; };
const VE = (id, s = 0) => TJ.lines[id].voEnd + s;
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
const lin = (d) => Math.pow(10, d / 20), lv = new Map(), silent = new Set();
const level = (file, pre, a = 0, len = 0) => {
  const key = [file, pre, a, len].join("|"); if (lv.has(key)) return lv.get(key);
  const t = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...(a ? ["-ss", String(a)] : []), "-i", file, ...(len ? ["-t", String(len)] : []), "-af", `${pre}volumedetect`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  if (!/max_volume/.test(t)) throw new Error(`level: ${file} ${pre}\n${t.slice(-600)}`);
  const g = (k) => parseFloat((t.match(new RegExp(`${k}_volume: (-?[\\d.]+) dB`)) || [])[1] ?? "-91"), o = { peak: g("max"), mean: g("mean") }; lv.set(key, o);
  if (o.peak < -60) silent.add(`${file}@${a}`); return o;
};
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) { const at = TJ.lines[id].at; LINE[id] = { id, spk: TJ.lines[id].who, at, end: Math.max(TJ.lines[id].voEnd, at + 0.1) }; }
const ins = [], f = [], bus = [], rows = []; let BUS = "vo";
const add = (file, t0, chain) => {
  const lead = Math.max(0, -t0); ins.push("-i", file); const k = ins.length / 2 - 1; bus.push(BUS);
  f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : ""},adelay=${Math.round(Math.max(0, t0) * 44100)}S:all=1[a${k}]`);
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`, HP = "highpass=f=250,", LP = (h) => `lowpass=f=${h},`;
const FARROOM = "lowpass=f=2400,aecho=0.8:0.7:47|83|131:0.35|0.25|0.18,";

// ---- voices
const PHONEVOX = "highpass=f=300,highpass=f=300,lowpass=f=3400,lowpass=f=3400,acompressor=threshold=-22dB:ratio=4:attack=3:release=80:makeup=2,asoftclip=type=tanh:threshold=0.55,equalizer=f=1700:t=q:w=1:g=3,";
const VOX = { N: [1.2, ""], J: [1.4, ""], T: [1.6, ""], P: [3.2, ""], M: [1.4, PHONEVOX], L13: [2.4, "equalizer=f=2600:t=q:w=1:g=2,"], L25: [1.0, ""], L28: [1.6, ""] };
for (const id of ORDER) {
  const p = `${VO}/${id}.wav`, [db, ex] = VOX[id] ?? VOX[LINE[id].spk] ?? [0, ""];
  const m = level(p, `highpass=f=80,${ex}silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,`);
  add(p, LINE[id].at, `highpass=f=80,${ex}volume=${(-19.5 + db - m.mean).toFixed(2)}dB,alimiter=limit=0.9:level=false`);
}

// ---- HIS SQUEAK: one wet rubber sole on a hardwood floor, six takes of the same shoe, a little lower than it was (a long shoe)
BUS = "sq";
const FX = (n) => `${D}sound/fx/${n}.ogg`;
const WOOD = "aecho=1:0.9:19|33:0.10|0.06,", CARPET = "highpass=f=700,lowpass=f=2100,";
const TAKES = [2, 1, 4, 3, 6, 5], RATES = [0.90, 0.88, 0.93, 0.91, 0.87, 0.95], SQ = [];
let sk = 0;
const squeak = (t, db, { pre = WOOD, take, r, len = 0 } = {}) => {
  const k = sk++, n = take ?? TAKES[k % 6], p = `${rate(r ?? RATES[(k * 5 + 1) % 6])}${pre}`, m = level(FX(`squeak-${n}`), p);
  add(FX(`squeak-${n}`), t - 0.001, `${p}${len ? `atrim=0:${len},afade=t=out:st=${(len - 0.003).toFixed(3)}:d=0.003,` : ""}volume=${(db - m.peak).toFixed(2)}dB`);
  SQ.push([t, n]); rows.push(["SQUEAK", t.toFixed(3), `${db}`]);
};
squeak(Q["1"][0], -5, { pre: CARPET, take: 2 });
Q["4"].forEach((t, i) => squeak(t, -5 + i, { pre: CARPET, take: [1, 2][i] }));                              // in the dark, the only thing there is
Q["7"].forEach((t, i) => squeak(t, i ? -5 + 0.4 * i : -6, i ? {} : { take: 1 }));
Q["8"].forEach((t) => squeak(t, -7, { take: 2 }));
Q["10"].forEach((t, i) => squeak(t, -5 + i, { take: [3, 2][i] }));
Q["15"].forEach((t, i) => squeak(t, -4 + i, { take: [2, 1][i] }));
Q["22"].forEach((t, i) => squeak(t, -3 + 0.15 * i));
Q["25"].forEach((t) => squeak(t, -3.5, { take: 1, r: 0.88 }));                                              // right behind her
Q["29"].forEach((t) => squeak(t, -3.5, { take: 1, r: 0.88, pre: "", len: 0.045 }));                         // the same take as 25: broken off
Q["33"].forEach((t) => squeak(t, -3, { take: 2, r: 0.88 }));                                                // the last sound of the film

// ---- the score, already on the board clock; steps back under every line
BUS = process.env.ONLY === "fx" ? "off" : "re";
const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const under = (dip) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => `min(clip((t-${(a - 0.14).toFixed(2)})/0.12,0,1),clip((${(b + 0.22).toFixed(2)}-t)/0.2,0,1))`).join("+")}))`;
add(D + "sound/score.ogg", 0, `volume='${(1 / SC.scale.score).toFixed(4)}*${under(6)}':eval=frame`);
// the phone's own sounds: narrow band, too loud
add(D + "sound/phone.ogg", 0, `highpass=f=550,highpass=f=550,lowpass=f=4200,lowpass=f=4200,equalizer=f=2400:t=q:w=1.2:g=5,asoftclip=type=tanh:threshold=0.6,volume='${(1.25 / SC.scale.phone).toFixed(4)}*${under(10)}':eval=frame`);

BUS = process.env.ONLY === "music" ? "off" : "re";
// ---- one sound: peak in dBFS, its loudest moment at t (through shelf: quiet lead-in skipped); on = its start at t
const LIFT = (db) => db + (db < -12 ? 4 : db < -8 ? 2 : 0);      // the balance pass: the small sounds came out too far under the voices (11 to 35 dB); all of them up, the big ones stay
const src = (id, take) => id.startsWith("fx:") ? { file: FX(id.slice(3)), skip: 0, hit: 0, sec: dur(FX(id.slice(3))) } : shelf(id, take);
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.25, fi = 0, stop = 0, on = false } = {}) => {
  const s = src(id, take), file = s.file, skip = s.skip, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1;
  const t0 = on ? t : t - (s.hit - skip) / sp; let L = Math.min(len, (s.sec - skip) / sp);
  if (stop) L = Math.min(L, stop - t0); if (L <= 0.02) return;
  const m = level(file, pre, skip, L * sp), fd = Math.min(fo, L);
  add(file, t0, `atrim=start=${skip},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},${fi ? `afade=t=in:d=${fi},` : ""}afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(LIFT(db) - m.peak).toFixed(2)}dB`);
  rows.push([id, t.toFixed(2), `${db}`]);
};
// one slice of a file (from `ss`, `len` long), its start at t
const cut = (id, take, ss, t, db, len, pre = "", fo = 0.08, fi = 0.004) => {
  const file = src(id, take).file, m = level(file, pre, ss, len);
  add(file, t, `atrim=start=${ss},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume=${(LIFT(db) - m.peak).toFixed(2)}dB`);
  rows.push([id, t.toFixed(2), `${db}`]);
};
// a bed with no loop: chunks of different takes / offsets, crossfaded; db = mean
let bedK = 0;
const bed = (sr, a, b, db, { pre = "", fi = 0.3, fo = 0.3 } = {}) => {
  const X = Math.min(0.6, (b - a) / 3), chunks = []; let t = a, i = 0;
  while (t < b - 0.05) {
    const [id, take] = sr[(bedK + i) % sr.length], s = src(id, take), L = s.sec, want = Math.min(b - t, L - 0.2), ss = Math.max(0, Math.min(L - want - 0.1, ((bedK * 1.7 + i * 2.3) % Math.max(0.1, L - want))));
    chunks.push([s.file, ss, t, want]); if (t + want >= b - 0.05) break; t += want - X; i++;
  }
  chunks.forEach(([file, ss, t0, len], k) => {
    const m = level(file, pre, ss, len), i0 = k ? X : fi, o = k < chunks.length - 1 ? X : fo;
    add(file, t0, `atrim=start=${ss.toFixed(3)},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${i0}:curve=qsin,afade=t=out:st=${Math.max(0, len - o).toFixed(3)}:d=${o}:curve=qsin,volume=${(db - m.mean).toFixed(2)}dB,alimiter=limit=${Math.max(0.0625, lin(db + 19)).toFixed(4)}:attack=1:release=30:level=false`);
  });
  bedK++; rows.push(["bed " + sr[0][0], `${a.toFixed(2)}-${b.toFixed(2)}`, `${db}`]);
};
// small helpers of this film
const cloth = (t, db, k = 0, len = 0.5) => one(["vl-cloth-throw", "iz-cloth", "s2-sheet", "mp-rustle", "bb-cloth"][k % 5], t, db, len, { take: k >> 1, on: true, fi: 0.02, pre: "highpass=f=180," });
let so = 0; const sock = (t, db, pre = "") => { const n = 1 + so++ % 8; cut(`fx:sock-${n}`, 0, 0, t, db, 0.24, pre, 0.12, 0.002); };           // her socks on wood
const creak = (t, db, k = 0, r = 1) => one("ax-creak", t, db, 0.6, { take: k % 5, pre: rate(r) });
const breath = (id, take, t, db, len, pre = "") => one(id, t, db, len, { take, on: true, pre: "highpass=f=200," + pre, fi: 0.03 });

// ==== 1-2: the TV, somebody talks in it, no word to understand; it stops with "clown"
const TVSTOP = W("L02", "clown", 0.05);
bed([["fx:murmur", 0]], 0, TVSTOP, -33, { pre: "highpass=f=260,lowpass=f=1900,aecho=0.8:0.7:31|59:0.4|0.25,", fi: 0.02, fo: 0.05 });
one("leather-rub", M.turn1, -17, 0.32, { pre: HP, on: true, fo: 0.1 });       // his head turns
one("mp-rustle", Q["1"][0] - 0.62, -17, 0.7, { on: true, pre: HP, fi: 0.1 }); one("step-carpet", Q["1"][0], -11, 0.4, { pre: rate(0.7) });
cloth(S(1, 0.6), -27, 1);
one("bb-cloth", M.glove[0], -15, 0.7, { take: 2, on: true, fi: 0.05, pre: "highpass=f=150," }); one("hand-pat", M.glove[1], -13, 0.35, { take: 1, pre: rate(0.62) + LP(1600) }); one("leather-rub", M.glove[1] + 0.12, -16, 0.5, { pre: "highpass=f=200,", on: true, fo: 0.2 }); one("iz-handlaid", M.glove[2], -20, 0.4, { pre: LP(2500) });
// ==== 3: her clothes, the carpet, a balloon that rolls a hand's width; then nothing
cloth(M.turn3[0], -18, 3, 0.8); one("step-carpet", M.turn3[1], -21, 0.4, { take: 2 }); cloth(S(3, 1.0), -24, 1, 0.5);
one("mp-fringe", S(3, 0.35), -27, 0.9, { on: true, pre: "highpass=f=900,", fi: 0.1 });
breath("bb-breath", 1, F(3, "B", 0.25), -17, 0.9);
// ==== 4: she slides back; click; dark; click; light
one("dr-mattress-creak", S(4, 0.15), -17, 0.9, { take: 1, on: true, pre: HP, fo: 0.3 }); cloth(S(4, 0.1), -19, 2, 0.6); cloth(S(4, 0.75), -21, 3, 0.5);
const CL = (t, db) => { cut("fx:button-1", 0, 0, t, db, 0.075, "", 0.02, 0.001); cut("hr-plastic-click", 0, 0, t + 0.004, db - 4, 0.1, "", 0.03, 0.001); };
CL(M.click - 0.01, -7); one("bb-torch", M.click + 0.01, -18, 0.2, { take: 0, pre: LP(1800) });
CL(M.light - 0.035, -10);
breath("breath-scared", 0, M.light + 0.82, -17, 0.45);
// ==== 5: sofa springs, backwards over the carpet, the line goes dead; the TV mumbles on
bed([["fx:murmur", 0]], S(5), E(5), -42, { pre: "highpass=f=260,lowpass=f=1500,aecho=0.8:0.7:31|59:0.4|0.25,", fi: 0.4, fo: 0.3 });
one("dr-mattress-creak", S(5, 0.1), -13, 1.0, { take: 3, on: true, pre: HP, fo: 0.3 }); [0.45, 1.0, 1.55].forEach((s, i) => one("step-carpet", S(5, s), -17 - i, 0.35, { take: i + 3 })); cloth(S(5, 0.3), -21, 4, 0.6);
cloth(VE("L05", 0.3), -22, 1, 0.4);
// ==== 6-7A: her socks on the wooden stairs, the hand on the rail, held breath
M.step6.forEach((t, i) => { sock(t, -13); creak(t + 0.06, -15 - (i % 2) * 2, i, 0.92); one("hs-knee-creak", t + 0.1, -22, 0.6, { take: i, pre: HP }); one("iz-nailskin", t - 0.45, -26, 0.4, { on: true, take: i, pre: HP, fi: 0.05 }); });
M.step7.forEach((t, i) => { sock(t, -13); creak(t + 0.05, -15, i + 2, 0.9); });
breath("bb-breath", 0, S(6, 0.05), -22, 0.7); breath("bb-breath", 2, VE("L06", 0.05), -17, 0.7); breath("gasp", 2, Q["7"][0] + 0.13, -13, 0.4);
// ==== 7B: she runs, the wind of him, the door
[0, 0.19, 0.37, 0.54, 0.7, 0.86].forEach((s, i) => { sock(F(7, "B", s), -10); if (i % 2) creak(F(7, "B", s + 0.03), -18, i, 1.1); });
one("wind-whistle", F(7, "B", 0.05), -17, E(7) - F(7, "B") - 0.05, { on: true, take: 1, pre: "highpass=f=300,", fi: 0.5, stop: E(7), fo: 0.02 });
one("wing-flap", F(7, "B", 0.45), -17, 0.5, { take: 2, pre: rate(0.7) }); one("wing-flap", F(7, "B", 1.1), -14, 0.5, { take: 4, pre: rate(0.65), stop: E(7) });
one("door-slam-real", M.door7, -5, 0.8, { take: 1, stop: E(7), fo: 0.03 }); one("vl-door-creak", M.door7 - 0.12, -16, 0.5, { on: true, take: 0, pre: rate(1.5), stop: E(7), fo: 0.05 });
breath("breath-panic", 0, F(7, "B", 0.1), -20, 0.8);
// ==== 8: a small quick breath in a quiet room
breath("s2-scared", 0, S(8, 0.24), -19, 0.5); breath("s2-scared", 2, VE("L08", 0.12), -18, 0.45); cloth(S(8, 0.5), -27, 2, 0.4);
// ==== 9: she kneels; the birthday, far away and slow; his lids
cloth(S(9, 0.1), -21, 3, 0.7); one("wl-steps", S(9, 0.7), -20, 0.5, { take: 3 }); one("iz-woodtick", S(9, 0.78), -23, 0.2);
one("fx:birthday", F(9, "B", 0.0), -16, F(9, "C") - F(9, "B") + 0.25, { on: true, pre: rate(0.62) + FARROOM + "highpass=f=250,", fi: 0.25, fo: 0.35 });
one("fx:children", F(9, "B", 0.05), -21, F(9, "C") - F(9, "B") + 0.2, { on: true, pre: rate(0.6) + FARROOM + "highpass=f=250,", fi: 0.25, fo: 0.35 });
cloth(F(9, "C", 0.1), -25, 2, 0.4);
// ==== 10: two real pushes, bedclothes; behind her something large comes out of the dark
M.shove10.forEach((t, i) => { one("hand-pat", t + 0.06, -15, 0.3, { take: i, pre: rate(0.75) }); cloth(t, -17 - i, 3 + i, 0.5); if (i < 2) one("dr-mattress-creak", t + 0.08, -20, 0.5, { take: i, on: true, pre: HP }); });
Q["10"].forEach((t, i) => { one("bus-dust", t - 0.35, -30, 0.4, { on: true, pre: "highpass=f=500," }); one("heavy-stair", t + 0.012, -14 + i, 0.4, { take: i * 3, pre: LP(900) }); creak(t + 0.03, -18, i + 1, 0.6); });
one("mp-rustle", M.arm10, -15, 0.65, { on: true, take: 1, pre: HP, fi: 0.2, stop: S(11), fo: 0.01 });
// ==== 11-15: the lamp: short electric bursts, never a tone that stays
const ticks = (a, b, db, dens = 1) => { const st = [0.0, 0.31, 0.44, 0.93, 1.12, 1.57, 1.7, 2.16, 2.55, 2.68, 3.1]; st.forEach((s, i) => { const t = a + s / dens; if (t < b - 0.08) { cut("fx:spark", 0, (i * 0.29) % 3, t, db - (i % 3) * 3, Math.min([0.09, 0.05, 0.16, 0.04, 0.12][i % 5], b - t), "", 0.012, 0.002); if (i % 2 === 0) cut("wa-chain", i % 4, 0.05, t, db - 8, 0.05, "highpass=f=1500,", 0.02, 0.001); } }); };
ticks(M.lamp11, S(12), -20); ticks(S(12, 0.1), F(12, "B"), -19, 1.3); ticks(F(12, "B", 0.3), S(13), -17, 1.6); ticks(S(13, 0.2), F(13, "B", 0.4), -24); ticks(S(15, 0.1), M.pull16 - 0.05, -21, 1.2);
one("house-creak", S(11, 0.2), -21, 1.6, { pre: rate(0.7) + HP, fo: 0.6 });
cloth(S(11, 1.6), -27, 4, 0.9);
one("dr-hair-hiss", S(12, 0.35), -20, 0.9, { take: 1, on: true, fo: 0.3 }); one("iz-combsnap", W("L12", "one"), -23, 0.1, { take: 2 });                    // the needle turns on its thread
one("s2-string", M.tug12 + 0.05, -13, 0.4, { take: 1, on: true }); one("mp-rustle", M.tug12 + 0.15, -17, 0.9, { take: 2, on: true, pre: HP }); one("s2-string", M.tug12 + 0.62, -17, 0.4, { take: 3, on: true });
// ==== 13: cloth in her hands, cloth in the air, cloth down his sides; then nothing
cloth(S(13, 0.45), -21, 3, 0.5); one("cloth-flap", M.throw13 + 0.22, -10, 0.75, { on: false, pre: "highpass=f=120,", fo: 0.2 }); one("wing-flap", M.throw13 + 0.18, -11, 0.5, { take: 1, pre: rate(0.6) });
one("vl-cloth-throw", M.land13, -9, 0.4, { take: 3, pre: rate(0.8) }); one("vl-sheet-slide", M.land13 + 0.05, -17, 0.5, { take: 1, on: true, fo: 0.3 });
// ==== 14: nothing but him; his breath at the end
breath("s2-scared", 4, VE("L14", 0.08), -19, 0.35);
// ==== 15: two steps under a cloth, a mouth that sucks the cloth in
Q["15"].forEach((t, i) => { one("heavy-stair", t + 0.012, -9 + i, 0.45, { take: 2 + i, pre: LP(1100) }); one("vl-cloth-throw", t + 0.06, -14, 0.4, { take: 5 + i, pre: rate(0.75) }); creak(t + 0.05, -15, 3 + i, 0.55); });
M.suck15.forEach((t, i) => { if (t < M.pull16 - 0.2) { one("dr-breath", t, -15 + 2 * i, Math.min(0.55, M.pull16 - t), { take: i, on: true, pre: "highpass=f=350,lowpass=f=2600,", fi: 0.12, fo: 0.08 }); one("iz-wetbreath", t + 0.05, -19 + 2 * i, 0.5, { take: i % 2, on: true, pre: rate(0.7) + HP, fi: 0.1, fo: 0.1 }); if (t + 1.0 < M.pull16) breath("yo-breath", i, t + 0.58, -23, 0.45, LP(1800)); } });
one("mp-rustle", S(15, 0.95), -19, 1.1, { take: 0, on: true, pre: HP, fi: 0.3 });
// ==== 16: torn up; the HIT is in the score; then nothing at all but his voice who tells it
one("ks-cloth-rip", M.pull16 - 0.1, -8, 0.32, { take: 2, fo: 0.1, stop: M.pull16 + 0.1 }); one("wing-flap", M.pull16 - 0.14, -9, 0.35, { take: 5, pre: rate(0.8), stop: M.pull16 + 0.12 });
// ==== 17: past him: her breath, boards, cloth on cloth
breath("cl-breath", 0, S(17, 0.05), -21, 0.5); breath("wl-breath", 2, S(17, 1.72), -17, 0.9); breath("wl-breath", 3, S(17, 2.6), -20, 0.7);
M.step17.forEach((t, i) => { creak(t, -13 - (i % 2), [1, 3, 0][i], 0.8); sock(t - 0.03, -20); }); [0.1, 1.1, 2.3].forEach((s, i) => one("bb-cloth", S(17, s), -22, 0.6, { on: true, take: i, fi: 0.1, pre: HP }));
one("iz-hairfinger", W("L17", "Close"), -24, 0.8, { on: true, pre: HP, fi: 0.1 });
// ==== 18: the foot feels, misses the edge twice, slips; the rail
[0.8, 1.5].forEach((s) => one("iz-nailskin", S(18, s) - 0.15, -21, 0.3, { on: true, pre: HP, take: 2 }));
one("foot-drag", M.slip18 - 0.13, -9, 0.32, { pre: rate(1.3), on: true, fi: 0.01 }); one("thump-wood", M.slip18, -8, 0.33, { take: 1, pre: rate(0.75) }); one("gasp", M.slip18 + 0.1, -9, 0.6, { take: 1, on: true });
one("hand-pat", M.rail18 + 0.03, -11, 0.4, { take: 2 }); one("wood-clatter", M.rail18 + 0.05, -19, 0.5, { take: 1, pre: LP(1500) }); creak(M.rail18 + 0.2, -11, 4, 0.7); one("bus-creak", M.rail18 + 0.15, -25, 0.9, { take: 1, on: true, pre: HP }); cloth(M.rail18 + 0.02, -15, 0, 0.4); breath("breath-panic", 1, M.rail18 + 0.62, -20, 0.6);
// ==== 19: the phone: a sleeve, the camera wakes, one breath out
cloth(S(19, 0.2), -20, 1, 0.5); one("fx:camera", M.shutter19, -9, 0.32); breath("wl-breath", 1, VE("L19", 0.1), -21, 0.7);
// ==== 20: four steps, forwards, on the beat
M.step20.forEach((t, i) => { sock(t, -9); creak(t + 0.04, -17 - (i % 2) * 2, i, 1.0); }); breath("bb-breath", 3, E(20, -0.55), -22, 0.6);
// ==== 21-23A: the phone shakes in her hand (as in the picture: .42 s on, .2 s off) until the thumb has it
for (let t = M.call21, i = 0; t < M.dead23; t += 0.62, i++) cut("fx:buzz", 0, 0.1 + (i % 3) * 0.3, t, -13, Math.min(0.42, M.dead23 - t), "highpass=f=140,", 0.02, 0.006);
one("fx:button-2", S(21, 1.95), -24, 0.1); 
// ==== 22: he comes: long feet on the stairs, the rail, the blanket, her steps before him
Q["22"].forEach((t, i) => { one("heavy-stair", t + 0.012, -14 + 0.5 * i, 0.3, { take: i % 8, pre: rate(0.85) }); if (i % 3 === 1) one("wing-flap", t + 0.07, -14 + 0.4 * i, 0.4, { take: i % 8, pre: rate(0.7), stop: S(23) }); if (i % 4 === 2) one("wood-clatter", t + 0.04, -18, 0.3, { take: i % 3, stop: S(23) }); });
one("cloth-flap", S(22, 0.6), -16, 1.5, { on: true, fi: 0.4, stop: S(23), fo: 0.02 }); breath("breath-panic", 0, S(22, 0.1), -17, 1.9);
// ==== 23: the thumb; and nothing
one("hs-paper-tap", M.press23, -8, 0.12, { take: 1, fo: 0.05 }); one("fx:button-2", M.press23 + 0.01, -12, 0.1);
// ==== 24: into the door, the chain jams, three jerks; the phone says goodbye (score); both hands at the chain
[0.02, 0.16].forEach((s) => sock(S(24, s), -10)); one("door-slam-real", S(24, 0.3), -15, 0.4, { take: 2, pre: LP(700) }); cloth(S(24, 0.28), -16, 0, 0.4);
const chain = (t, db, k = 0, len = 0.35) => { one("wa-chain", t, db, len, { take: k % 4, pre: rate(0.72) }); one("kr-chain-wood", t + 0.01, db - 5, len, { take: k % 8, pre: rate(1.35) + "highpass=f=400," }); };
chain(M.slide24, -10, 0, 0.3); M.jerk24.forEach((t, i) => { chain(t, -6 - i, i + 1, 0.28); one("ax-hook", t, -13, 0.3, { take: i + 1 }); one("thump-wood", t + 0.01, -17, 0.25, { take: i % 2, pre: LP(900) }); });
breath("breath-panic", 1, S(24, 0.35), -17, 1.0); breath("breath-panic", 0, F(24, "B", 0.05), -23, 0.75);
[0.03, 0.17, 0.27, 0.41, 0.52].forEach((s, i) => chain(F(24, "C", s), -14 - (i % 2) * 3, i + 1, 0.16)); breath("gasp", 2, E(24, -0.42), -15, 0.4);
// ==== 25: her fingers, one squeak behind her, and nothing; then the knob of the chain
[0.03, 0.15, 0.24].forEach((s, i) => { if (S(25, s) < Q["25"][0] - 0.05) chain(S(25, s), -19 - i, i, 0.12); });
one("ax-bolt", M.chain25 + 0.05, -10, 0.35, { take: 2, on: true, pre: rate(1.3) + "highpass=f=400," }); chain(M.chain25 + 0.28, -9, 2, 0.3);
// ==== 26: out: the door, cold air, snow, sirens, a radio
one("kr-door-burst", S(26, 0.06), -7, 1.0, { take: 1, fo: 0.4 }); one("door-slam-hall", S(26, 0.14), -11, 0.8, { pre: rate(1.1) });
bed([["winter-wind", 0]], S(26), E(26, 0.1), -27, { pre: "highpass=f=200,", fi: 0.03, fo: 0.15 });
one("fx:siren-near", S(26, 0.02), -20, E(26) - S(26) + 0.35, { on: true, pre: "atrim=start=2.6,asetpts=PTS-STARTPTS,lowpass=f=3200,", fi: 0.05, fo: 0.4 }); one("fx:siren-far", S(26, 0.4), -23, E(26) - S(26) + 0.1, { on: true, pre: rate(0.94) + LP(2200), fi: 0.3, fo: 0.4 });
M.step26.forEach((t, i) => { if (t < E(26) - 0.05) cut("steps-snow-real", i % 3, 0.6 + 0.55 * i, t, -12 + i, 0.26, "highpass=f=150,", 0.1); }); breath("breath-panic", 1, S(26, 0.3), -14, 1.4);
const radio = (t, len, db, ss) => { cut("fx:radio", 0, ss, t, db, len, "highpass=f=600,lowpass=f=2300,asoftclip=type=tanh:threshold=0.3,", 0.01, 0.003); cut("fx:button-3", 0, 0, t - 0.02, db - 3, 0.05, "highpass=f=900,", 0.02, 0.001); };
radio(S(26, 1.05), 0.55, -17, 0.9);
// ==== 27-33: the neighbour's room: a fire, a clock, wool
const FIRE = [["fire-crackle", 0], ["campfire-crackle", 0], ["fire-crackle", 1]];
const HOLE29 = F(29, "B");
bed(FIRE, S(27), HOLE29, -39, { pre: HP, fi: 0.1, fo: 0.02 }); bed([["clock-tick", 1]], S(27, 0.1), HOLE29, -45, { pre: HP, fi: 0.2, fo: 0.02 });
one("fx:siren-far", S(27), -30, 1.4, { on: true, pre: "atrim=start=2.5,asetpts=PTS-STARTPTS," + LP(1100), fo: 1.0 }); radio(S(27, 1.28), 0.32, -27, 1.6);
cloth(W("L22", "But"), -23, 1, 0.5); one("dr-cloth-rasp", M.needle27 - 0.05, -14, 0.6, { take: 1, on: true }); one("mp-fringe", M.needle27 + 0.1, -18, 1.3, { take: 0, on: true, fi: 0.05, pre: HP }); one("dr-hair-hiss", M.needle27 + 0.35, -14, 1.3, { take: 0, on: true, fi: 0.1 }); one("dr-hair-hiss", M.needle27 + 1.15, -16, 1.1, { take: 3, on: true, fi: 0.1, stop: S(28, 0.1) });
one("cg-iron-ting", E(27, -0.28), -22, 1.0, { take: 0, fo: 0.6 }); one("swallow", VE("L22", 0.35), -25, 0.6, { pre: HP });
// ==== 28: he goes, the door does not close; the wind; one wet drop
[0.45, 0.85, 1.25].forEach((s, i) => one("step-wood", S(28, s), -17 - i, 0.35, { take: i, pre: rate(0.9) })); [0.25, 0.62].forEach((s, i) => one("step-wood", F(28, "B", s), -24 - 2 * i, 0.35, { take: i + 4, pre: rate(0.9) + LP(2500) }));
one("vl-door-creak", M.door28 - 0.45, -17, 0.55, { take: 1, on: true, fi: 0.05, fo: 0.15 }); one("wooden-gate", M.door28, -19, 0.3, { take: 1, pre: LP(1500), fo: 0.15 }); one("bs-latch", M.door28 + 0.02, -21, 0.25, { take: 1 });
bed([["kr-wind-door", 0]], M.door28 - 0.5, HOLE29, -36, { pre: "highpass=f=250,", fi: 0.5, fo: 0.03 });
one("drip", F(28, "B", 1.62), -14, 0.4, { take: 1 }); one("iz-woodtick", F(28, "B", 1.62), -22, 0.15, { take: 1 });
// ==== 29B: nothing but the squeak that breaks off (and the shake in the boy's breath)
breath("s2-scared", 2, M.tear29, -24, 0.45);
// ==== 30: almost nothing
breath("s2-scared", 1, S(30, 0.12), -20, 0.4); breath("sigh-ghost", 1, VE("L25", 0.1), -24, 0.8, rate(1.35)); cloth(S(30, 0.3), -29, 2, 0.4);
// ==== 31-33: warm: the fire again, he sleeps, a clock; NOTHING for the curtain
bed(FIRE, S(30, 0.2), BLACK, -42, { pre: HP, fi: 1.4, fo: 0.012 });
bed([["clock-tick", 2]], S(32, -0.2), BLACK, -40, { pre: HP, fi: 0.4, fo: 0.012 });
one("iz-hairfinger", M.hand31 - 0.1, -21, 0.9, { on: true, pre: HP, fi: 0.15 }); cloth(M.hand31 + 0.55, -22, 3, 0.7);
for (let t = M.hand31 + 0.9, i = 0; t < BLACK - 0.4; t += 2.15, i++) one("s2-sleep", t, -19, Math.min(2.0, BLACK - t), { take: i % 3, on: true, fi: 0.1, fo: BLACK - t < 2 ? 0.012 : 0.3 });
cloth(S(32, 0.4), -29, 1, 0.4); cloth(S(32, 1.8), -27, 4, 0.5); breath("cl-breath", 0, M.shut33 - 0.1, -24, 0.9);

// ---- the holes: everything that is not a voice or his squeak is gone
const HOLES = [
  [M.click + 0.09, M.light - 0.04],                                                     // 4: the dark
  [M.light + 0.5, M.light + 0.8],                                                       // 4: after the hit
  [S(8), S(8, 0.22)],                                                                   // 8: cut dead
  [VE("L14", 0.5), S(15)],
  [M.pull16 + 0.64, S(17)],                                                             // 16
  [M.dead23, S(24)],                                                                    // 23
  [Q["25"][0] - 0.02, M.chain25],                                                       // 25
  [HOLE29, M.tear29],                                                                   // 29B
  [BLACK, DUR]].filter(([a, b]) => b - a > 0.02);

// ---- mix, master
const k = ins.length / 2, pre = `${TMP}/pre.wav`, rest = `${TMP}/rest.wav`, sqs = `${TMP}/squeaks.wav`;
const mixbus = (b, o) => { const a = bus.map((v, i) => (v === b ? `[a${i}]` : "")).filter(Boolean); return a.join("") + `amix=inputs=${a.length}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(3)}${o}`; };
// EXTRA = the fix pass: under these lines the measurement found the rest too close; it steps back further [line, dB]
const EXTRA = [].map(([id, d]) => { const l = LINE[id]; return `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(l.at - 0.14).toFixed(2)})/0.12,0,1),clip((${(l.end + 0.2).toFixed(2)}-t)/0.2,0,1)))`; });
const GATE = `volume='${[...HOLES.map(([a, b]) => `(1-min(clip((t-${a.toFixed(3)})/0.012,0,1),clip((${b.toFixed(3)}-t)/0.012,0,1)))`), ...EXTRA].join("*")}':eval=frame`;
// the rest makes room for his squeak: above 900 Hz it steps back 9 dB for the .12 s of each one (the drums under it stay)
const ROOM = `volume='${SQ.map(([t]) => `(1-0.65*min(clip((t-${(t - 0.02).toFixed(3)})/0.015,0,1),clip((${(t + 0.15).toFixed(3)}-t)/0.05,0,1)))`).join("*")}':eval=frame`;
if (process.env.ONLY) f.push(bus.map((v, i) => (v === "off" ? `[a${i}]` : "")).join("") + `amix=inputs=${bus.filter((v) => v === "off").length}:normalize=0,anullsink`);      // ONLY=music | fx: the rest bus without the other (for measuring)
const graph = f.join(";") + ";" + mixbus("vo", ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,asplit=2[v][sc]") + ";" + mixbus("sq", ",asplit=2[q][qo]") + ";" + mixbus("re", "[r0]") +
  `;[r0][sc]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=200:makeup=1,asetnsamples=64,${GATE},acrossover=split=900:order=4th[lo][hi];[hi]${ROOM}[hi2];[lo][hi2]amix=inputs=2:normalize=0,asplit=2[r][ro];[v][q][r]amix=inputs=3:normalize=0,highpass=f=45,atrim=0:${DUR.toFixed(3)}[out];[ro]highpass=f=45,atrim=0:${DUR.toFixed(3)}[rest];[qo]atrim=0:${DUR.toFixed(3)}[sqs]`;
const O = ["-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le"];
ff(...ins, "-filter_complex", graph, "-map", "[out]", ...O, pre, "-map", "[rest]", ...O, rest, "-map", "[sqs]", ...O, sqs);
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null;
for (let p = 0; p < 6; p++) { ff("-i", pre, "-af", `volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.79:attack=2:release=60:level=false,aresample=44100`, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", mixPath); m = loud(mixPath); if (Math.abs(m.I + 14) < 0.2) break; gain += -14 - m.I; }
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| loops: none (no aloop)");

// ---- checks
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], xm = pcm(pre, bp), xr = pcm(rest, bp), fm = pcm(mixPath), out = [];
for (const id of ORDER) { const voiced = TJ.lines[id].voiced; const e = (x) => { let s = 0, n = 0; for (const [a, b] of voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); }; out.push([id, (e(xm) - e(xr)).toFixed(1), e(fm).toFixed(1)]); }
console.log("line: dB over music+sounds (1-4 kHz) / level:", out.map((o) => `${o[0]} ${o[1]}/${o[2]}`).join("  "));
console.log("under 6 dB:", out.filter((o) => +o[1] < 6).map((o) => o[0]).join(" ") || "none");
console.log("per shot: rms/peak:", TJ.shots.map((s) => `${s.shot}:${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)}`).join("  "));
const rf = pcm(rest); console.log("rest only (no voice, no squeak), per shot rms/peak:", TJ.shots.map((s) => `${s.shot}:${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)}`).join("  "));
// squeak onsets: on the squeaks' own bus and in the finished mix (above 1.1 kHz): first sample over 30 % of its own peak
const sb = pcm(sqs, ["-af", "highpass=f=700"], 44100), hi = pcm(mixPath, ["-af", "highpass=f=1100"], 44100), kn = [];
const on = (a, t) => { const top = lin(pk(a, t, t + 0.08, 44100)), before = lin(pk(a, t - 0.04, t - 0.004, 44100)), th = Math.max(0.3 * top, Math.min(0.8 * top, 1.4 * before)); let i = Math.round((t - 0.015) * 44100); while (i < (t + 0.09) * 44100 && Math.abs(a[i]) < th) i++; return [Math.round((i / 44100 - t) * 1000), Math.round(dB(top / (before || 1e-9))), Math.round(dB(top))]; };
for (const [sh, ts] of Object.entries(Q)) for (const t of ts) kn.push([sh, t, on(sb, t), on(hi, t)]);
console.log("squeak: own bus ms | in the mix ms (dB over the 36 ms before, peak):", kn.map((k) => `${k[0]}@${k[1]}: ${k[2][0]}|${k[3][0]}(${k[3][1]},${k[3][2]})`).join("  "));
console.log("squeaks over 15 ms (own bus):", kn.filter((k) => Math.abs(k[2][0]) > 15).map((k) => k[1]).join(" ") || "none", "| in the mix:", kn.filter((k) => Math.abs(k[3][0]) > 15).map((k) => k[1]).join(" ") || "none", `| ${SQ.length} squeaks, timing.json has ${Object.values(Q).flat().length}`);
console.log("holes (rest only, dB):", HOLES.map(([a, b]) => `${a.toFixed(2)}-${b.toFixed(2)}:${(rms(rf, a + 0.015, b - 0.015) + gain).toFixed(0)}`).join("  "));
console.log("black: before squeak", rms(fm, BLACK + 0.03, Q["33"][0] - 0.01).toFixed(0), "| squeak peak", pk(fm, Q["33"][0], Q["33"][0] + 0.2).toFixed(1), "| after", rms(fm, Q["33"][0] + 0.3, DUR).toFixed(0));
