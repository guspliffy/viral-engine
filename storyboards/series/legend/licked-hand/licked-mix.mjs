// Sound mix for Which one is your dog?: voices + score (sound/score.py) + THE LICK, THE THUMP + real effects -> mix at the board's 1x clock.
//   python3 storyboards/series/legend/licked-hand/sound/score.py && node storyboards/series/legend/licked-hand/licked-mix.mjs [out.wav]      (voices in out/legend-lh/vo; both again when timing.json moves)
// Nothing here is a typed board time: shots, words and voEnd come from timing.json, the moments that picture and sound share from its marks.
// Three buses: VOICES | NEAR (licks, thumps, the key's click, the tiny sounds inside a silence: no hole and no ducking by score touches them) | the rest (score + effects; steps back under every line, has real HOLES).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness, all measured. Files come through shelf() or are this film's own cuts (sound/fx, see sound/cuts.py: all CC0 or our own shelf).
import { readFileSync, mkdirSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const CUT = process.env.CUT ?? "licked-hand", TOLD = CUT !== "licked-hand", DT = `${ROOT}storyboards/series/legend/${CUT}/`;      // CUT=licked-hand-told: the second cut (its own timing, score, voices; the same effects)
const TJ = JSON.parse(readFileSync(DT + "timing.json", "utf8")), SC = JSON.parse(readFileSync(DT + "sound/score.json", "utf8"));
const [mixPath = "/mnt/project-files/videos/folklore-legend/licked-hand/" + (TOLD ? "told/" : "sound/") + "mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = `out/legend-lh${TOLD ? "-told" : ""}/mix`, VO = `out/legend-lh${TOLD ? "-told" : ""}/vo`; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const A = (v) => (Array.isArray(v) ? v : [v]), MK = {}; for (const [k, v] of Object.entries(TJ.marks)) MK[k] = A(v);
const m1 = (k, s = 0, i = 0) => { if (!MK[k]) throw new Error(`no mark ${k}`); return MK[k][i] + s; };
const inShot = (k, n) => MK[k].filter((t) => t >= S(n) - 0.001 && t < E(n) - 0.001);
const VS = (id, s = 0) => TJ.lines[id].words[0][1] + s, VE = (id, s = 0) => TJ.lines[id].voEnd + s;
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const ff = (...a) => execFileSync("nice", ["-n", "19", "ffmpeg", "-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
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
const DOOR = "lowpass=f=1500,lowpass=f=2600,", HALL = "aecho=0.85:0.75:37|61|97:0.22|0.15|0.1,";      // behind the shut door | in the hall

// ---- voices. The thing (L17, L23): dry, close, a touch too near (more chest, more breath, no room); the girl in her room: two short reflections
const ROOMY = "aecho=1:0.92:23|37:0.07|0.05,", NEARV = "equalizer=f=190:t=q:w=0.9:g=3.5,equalizer=f=5200:t=q:w=0.8:g=2.5,";
const VOX = { N: [1.2, ""], G: [1.4, ROOMY], T: [2.6, NEARV], L02: [1.2, ROOMY], L05: [1.4, ROOMY], L11: [2.0, ROOMY], L18: [0.6, ROOMY], L19: [0.6, ROOMY], L21: [1.0, ""] };
for (const id of ORDER) {
  const p = `${VO}/${id}.wav`, [db, ex] = VOX[id] ?? VOX[LINE[id].spk];
  const m = level(p, `highpass=f=80,${ex}silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,`);
  add(p, LINE[id].at, `highpass=f=80,${ex}volume=${(-19.5 + db - m.mean).toFixed(2)}dB,alimiter=limit=0.9:level=false`);
}

// ---- NEAR: the lick and the thump, sample 0 of each cut = the moment of touch
BUS = "nr";
const FX = (n) => `${D}sound/fx/${n}.ogg`, KEY = [];
const hit = (n, t, db, { pre = "", len = 0, tag = "" } = {}) => { const p = pre, m = level(FX(n), p); add(FX(n), t - 0.001, `${p}${len ? `atrim=0:${len},afade=t=out:st=${(len - 0.05).toFixed(3)}:d=0.05,` : ""}volume=${(db - m.peak).toFixed(2)}dB`); if (tag) KEY.push([tag, t]); rows.push([`NEAR ${n}`, t.toFixed(3), `${db}`]); };
const soft = new Set(MK.lickSoft); let lk = 0;
for (const t of MK.lick) {
  if (soft.has(t)) continue;
  const n = TJ.shots.find((s) => t >= s.t0 - 0.001 && t < s.t1 - 0.001).shot;
  if (n === 27) { hit(`heavy-${1 + MK.lick.filter((x) => x >= S(27) - 0.001 && x < t).length}`, t, -5, { tag: "lick" }); continue; }
  hit(`lick-${1 + lk++ % 6}`, t, { 1: -5.5, 2: -8, 3: -5, 6: -5, 16: -6, 21: -7, 40: -8, 42: -7 }[n] ?? -6, { tag: "lick" });
}
MK.lickSoft.forEach((t, i) => hit(`soft-${i + 1}`, t, [-11, -11, -16.5, -21.5][i], { tag: "lick" }));
hit("long", m1("tongue39"), -6, { tag: "lick" });
MK.THUMP.forEach((t) => hit("thump", t, -4, { tag: "THUMP" }));

// ---- the score, already on the board clock; steps back under every line
BUS = process.env.ONLY === "fx" ? "off" : "re";
const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).sort((a, b) => a[0] - b[0]).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const under = (dip) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => `min(clip((t-${(a - 0.14).toFixed(2)})/0.12,0,1),clip((${(b + 0.22).toFixed(2)}-t)/0.2,0,1))`).join("+")}))`;
add(DT + "sound/score.ogg", 0, `volume='${(1 / SC.scale).toFixed(4)}*${under(6)}':eval=frame`);
BUS = process.env.ONLY === "music" ? "off" : "re";

// ---- one sound: peak in dBFS, its loudest moment at t (through shelf: quiet lead-in skipped); on = its start at t
const LIFT = (db) => db + (db < -12 ? 4 : db < -8 ? 1.5 : -2);      // small sounds up, the big ones down: they sum
const src = (id, take) => id.startsWith("fx:") ? { file: FX(id.slice(3)), skip: 0, hit: 0, sec: dur(FX(id.slice(3))) } : shelf(id, take);
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.25, fi = 0, stop = 0, on = false, near = false } = {}) => {
  const s = src(id, take), file = s.file, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1;
  const skip = +(on ? s.skip : Math.max(s.skip, s.hit - 0.4 * len * sp)).toFixed(3);      // a short piece of a long recording: the piece round its hit
  const t0 = on ? t : t - (s.hit - skip) / sp; let L = Math.min(len, (s.sec - skip) / sp); if (skip > s.skip && !fi) fi = 0.004;
  if (stop) L = Math.min(L, stop - t0); if (L <= 0.02) return;
  const m = level(file, pre, skip, L * sp), fd = Math.min(fo, L), keep = BUS; if (near) BUS = "nr";
  add(file, t0, `atrim=start=${skip},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},${fi ? `afade=t=in:d=${fi},` : ""}afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(LIFT(db) - m.peak).toFixed(2)}dB`); BUS = keep;
  rows.push([(near ? "NEAR " : "") + id, t.toFixed(2), `${+db.toFixed(1)}`]);
};
// one slice of a file (from `ss`, `len` long), its start at t
const cut = (id, take, ss, t, db, len, pre = "", fo = 0.08, fi = 0.004) => {
  const file = src(id, take).file, m = level(file, pre, ss, len); if (len <= 0.02) return;
  add(file, t, `atrim=start=${ss},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume=${(LIFT(db) - m.peak).toFixed(2)}dB`);
  rows.push([id, t.toFixed(2), `${+db.toFixed(1)}`]);
};
// a bed with no loop: chunks of different takes / offsets, crossfaded; db = mean
let bedK = 0;
const bed = (sr, a, b, db, { pre = "", fi = 0.3, fo = 0.3 } = {}) => {
  const X = Math.min(0.6, (b - a) / 3), chunks = []; let t = a, i = 0;
  while (t < b - 0.05) {
    const [id, take] = sr[(bedK + i) % sr.length], s = src(id, take), L = s.sec, want = Math.min(b - t, L - 0.2), ss = +Math.max(0, Math.min(L - want - 0.1, (bedK * 1.7 + i * 2.3) % Math.max(0.1, L - want))).toFixed(3);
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
const creak = (t, db, k = 0, r = 1) => one("ax-creak", t, db, 0.6, { take: k % 5, pre: rate(r) });
const breath = (id, take, t, db, len, pre = "") => one(id, t, db, len, { take, on: true, pre: "highpass=f=200," + pre, fi: 0.03 });
let cw = 0; const claw = (t, db, pre = "") => { const n = 1 + cw++ % 12; cut(`fx:claw-${n}`, 0, 0, t, db, 0.16, pre, 0.09, 0.001); };
// a real dog's walk: four paws, two pairs (long - short), the paw's soft weight under the claws; going = it leaves: duller and quieter
const walk = (a, b, db, { going = 0, step = 0.235, wet = "" } = {}) => { let t = a, i = 0; while (t < b - 0.04) { const u = (t - a) / (b - a), p = going ? `lowpass=f=${Math.round(9000 - 7300 * u)},` : ""; claw(t, db - going * u, p + wet); one("hand-pat", t + 0.004, db - 7 - going * u, 0.2, { take: i % 3, pre: rate(0.5) + "lowpass=f=700,", fo: 0.1 }); t += step * [0.86, 1.14, 0.9, 1.1][i % 4]; i++; } };
const sitDown = (t) => { one("sack-thump", t, -14.5, 0.45, { take: 1, pre: rate(0.95) + LP(1400) }); one("fx:mattress", t, -16, 0.3, { on: true, pre: LP(900) }); claw(t - 0.09, -14); claw(t + 0.03, -17); creak(t + 0.08, -20, 2, 0.9); cloth(t - 0.05, -24, 2, 0.3); };
const drop = (t, db) => { one("drip", t, db, 0.4, { take: 1 }); one("iz-woodtick", t, db - 6, 0.15, { take: 1 }); };
const tail = (a, b, db, bpm, k = 0, r = 0.6) => { const q = 60 / bpm; for (let t = a, i = 0; t < b - 0.05; t += q * (i % 2 ? 1.06 : 0.94), i++) { one("hand-pat", t, db - (i % 3) * 1.5, 0.2, { take: (i + k) % 3, pre: rate(r) + "lowpass=f=1300,", fo: 0.1 }); one("mp-fringe", t - 0.06, db - 10, 0.16, { take: (i + k) % 3, on: true, pre: "highpass=f=900,", fo: 0.08 }); } };

// ==== the night room: far wind, old wood. Taken away in every silence (HOLES)
const WIND = [["wind-chimney", 0], ["wind-chimney", 1]], ROOMTONE = [["hk-room", 0], ["hk-room", 1], ["hk-room", 2]];
const lampStop = m1("lampStop"), scr = MK.scratch, keyTurn = m1("keyTurn"), BLACK = m1("black"), click39 = m1("doorClick");
bed(WIND, 0, S(12), -47, { pre: "highpass=f=120,lowpass=f=1100,", fi: 0.02, fo: 0.1 }); bed(ROOMTONE, 0, S(12), -50, { pre: "highpass=f=90,", fi: 0.02, fo: 0.1 });
bed(WIND, S(13), S(24), -48, { pre: "highpass=f=120,lowpass=f=1100,", fi: 0.6, fo: 0.02 }); bed(ROOMTONE, S(13), S(24), -50, { pre: "highpass=f=90,", fi: 0.6, fo: 0.02 });
bed(WIND, S(25), keyTurn, -46, { pre: "highpass=f=120,lowpass=f=1100,", fi: 0.4, fo: 0.02 }); bed(WIND, S(30), click39, -47, { pre: "highpass=f=120,lowpass=f=1300,", fi: 0.3, fo: 0.02 }); bed(ROOMTONE, S(30), click39, -50, { pre: "highpass=f=90,", fi: 0.3, fo: 0.02 });
// ==== 40-46: the look back: the end groove of an old record under everything, and the room is gone but for the wind
bed([["record-crackle", 0]], S(40, 0.1), S(22), -35, { pre: "highpass=f=300,", fi: 0.6, fo: 0.02 });
one("vl-house-creak", S(41, 0.5), -21, 1.4, { take: 1, on: true, pre: HP, fi: 0.2, fo: 0.6 }); one("kr-breath-wet", m1("eyes41"), -19, 1.3, { take: 1, on: true, pre: "lowpass=f=2200,", fi: 0.3, fo: 0.3, stop: S(42) }); inShot("lick", 42).slice(0, 2).forEach((t, i) => one(`fx:nose-${1 + i}`, t + 0.45, -19, 0.28, { on: true, fi: 0.04 })); inShot("lick", 40).slice(0, 2).forEach((t, i) => one(`fx:nose-${1 + i}`, t + 0.45, -20, 0.28, { on: true, fi: 0.04 }));
one("crows", S(43, 0.1), -21, 2.6, { take: 0, on: true, pre: HP, fi: 0.2, fo: 0.8 }); creak(S(43, 0.5), -19, 2, 0.85); one("iz-barestep", S(43, 0.8), -20, 0.3, { take: 0 }); one("iz-barestep", S(43, 1.25), -19, 0.3, { take: 1 }); breath("gasp", 2, VE("L29", 0.12), -20, 0.5);
MK.write44.forEach((t, i) => one("mp-scratch", t - 0.05, -13 + i, 0.34, { take: [3, 0, 2, 3][i], pre: rate(0.72) + LP(3200), fo: 0.12 })); one("vl-house-creak", S(44, 0.1), -22, 1.2, { take: 2, on: true, pre: HP, fi: 0.2, fo: 0.5 });
one("steps-dock", S(45, 0.0), -13, 1.9, { on: true, pre: LP(2200), fi: 0.05, fo: 0.4 }); one("steps-dock", S(46, 0.0), -17, 1.0, { on: true, pre: rate(1.08) + LP(1500), fi: 0.03, fo: 0.6 });
{ const [a, h] = MK.stay46, z = S(22); one("s2-neck", a, -13, h - a, { take: 2, on: true, pre: rate(0.7), fi: 0.05 }); one("kr-roar", h, -7, z - h, { take: 2, on: true, pre: rate(0.72), stop: z, fo: 0.02 }); one("wolf-snarl", h + 0.05, -8, z - h, { take: 1, on: true, pre: rate(0.7), stop: z, fo: 0.02 }); one("iz-drool", h + 0.3, -14, 0.5, { take: 1, on: true, stop: z }); }
// ==== 47: the wall behind it: a deep breath that is not the dog's
one("kr-breath-wet", m1("shadow47"), -14, 1.8, { take: 1, on: true, pre: rate(0.7) + "lowpass=f=2400,", fi: 0.25, fo: 0.5, stop: E(47) }); one("lion-growl", m1("shadow47", 0.2), -19, 1.6, { on: true, pre: LP(700), fi: 0.3, fo: 0.4, stop: E(47) });
[[S(3, 0.2), 0], [S(8, 1.7), 1], [S(15, 0.5), 2], [S(20, 1.9), 0], [S(23, 0.1), 1], [S(32, 1.0), 2]].forEach(([t, k]) => one("vl-house-creak", t, -25, 1.4, { take: k, on: true, pre: HP, fi: 0.2, fo: 0.6 }));
// ==== 1-3: between the licks its wet nose breathes on her hand; the sheet; the drop from his ear; her hand jerks
[...inShot("lick", 1), ...inShot("lick", 2)].forEach((t, i) => { one(`fx:nose-${1 + i % 2}`, t + 0.42, -19, 0.28, { on: true, fi: 0.03, fo: 0.1 }); if (i % 2) one("iz-drool", t + 0.38, -21, 0.3, { take: i % 4, pre: HP }); });
cloth(S(1, 0.9), -28, 2, 0.6); cloth(S(2, 0.2), -25, 1, 0.6); breath("s2-scared", 0, S(2, 0.75), -20, 0.7);
MK.drop.filter((t) => t < E(3)).forEach((t) => drop(t, -11)); inShot("lick", 3).forEach((t) => { cloth(t + 0.06, -17, 3, 0.45); breath("gasp", 2, t + 0.12, -17, 0.4); });
// ==== 4-5: the hand torn away; the mattress jumps from below; one claw, one step into the room
cloth(S(4, 0.02), -13, 0, 0.4); one("dr-mattress-creak", S(4, 0.05), -20, 0.8, { take: 1, on: true, pre: HP });
{ const t = m1("bump"); one("fx:mattress", t, -4, 0.5, { on: true }); one("thump-wood", t + 0.01, -8, 0.33, { take: 1, pre: rate(0.7) }); one("dr-mattress-creak", t + 0.09, -13, 0.6, { take: 1, pre: HP }); creak(t + 0.14, -14, 1, 0.7); one("wood-clatter", t + 0.05, -21, 0.4, { take: 1, pre: LP(2500) }); cloth(t, -17, 3, 0.5); breath("gasp", 1, t + 0.16, -16, 0.45); }
{ const t = m1("step"); claw(t, -6); claw(t + 0.13, -11); one("hand-pat", t, -12, 0.25, { take: 1, pre: rate(0.5) + LP(700) }); creak(t + 0.05, -13, 3, 0.75); cloth(t + 0.3, -19, 1, 0.5); one("dr-mattress-creak", t + 0.35, -22, 0.6, { take: 0, on: true, pre: HP }); }
// ==== 6: it sniffs along the sheet to her hand
// 4B: the muzzle comes out and looks for the hand: near, wet sniffs, one lick over its own lips
{ const t = m1("snoutOut"); [0, 0.17, 0.38, 0.55].forEach((q, j) => cut("dog-sniff", 0, [0.86, 1.04, 1.21, 1.40][j], t + 0.04 + q, -8 - j, 0.15, rate(0.8), 0.05, 0.008)); one("fx:nose-1", t + 0.72, -12, 0.24, { on: true, fi: 0.03 }); }
// 5: he comes in with a low growl: is THAT the wrong one?
one("fx:growl-1", S(5, 0.08), -15, 0.9, { on: true, fi: 0.08, fo: 0.2 });
{ const t = m1("nose"), z = inShot("lick", 6)[0]; for (let x = t, i = 0; x < z - 0.22; x += 0.19 + 0.02 * (i % 3), i++) cut("dog-sniff", 0, [0.86, 1.04, 1.21][i % 3], x, -11 + i * 0.5, 0.15, i % 2 ? rate(0.92) : rate(0.85), 0.05, 0.008); one("s2-sheet", t + 0.05, -20, 1.2, { take: 2, on: true, fi: 0.1 }); one("fx:nose-1", z - 0.2, -14, 0.24, { on: true, fi: 0.03 }); breath("gasp", 0, z + 0.32, -18, 0.4); }
// ==== 7-8: her breath, close; nothing else moves
breath("breath-scared", 0, S(7, 0.0), -24, 0.9); breath("s2-scared", 2, VE("L04", 0.05), -18, 0.6); breath("s2-scared", 4, VE("L05", 0.08), -19, 0.5); cloth(S(8, 0.05), -27, 1, 0.4);
// ==== 9, 34: he sits down at once
inShot("sit", 9).forEach(sitDown); inShot("sit", 34).forEach(sitDown);
// ==== 10, 35: around THE THUMP: dust, slats that go on creaking (the thump itself is one file, twice)
{ const t = MK.THUMP[0]; one("bus-dust", t + 0.25, -22, 1.6, { on: true, pre: "highpass=f=700,", fi: 0.1, fo: 0.8 }); one("dr-mattress-creak", t + 0.42, -20, 0.8, { take: 1, pre: rate(0.8) + HP }); breath("s2-scared", 1, t + 0.5, -21, 0.4); breath("s2-scared", 5, VE("L06", 0.12), -21, 0.5); }
// ==== 11: she pushes back to the wall; claws on the boards, the slats, a heavy body that has too little room
cloth(S(11, 0.05), -16, 3, 0.7); one("thump-wood", S(11, 0.4), -18, 0.3, { take: 0, pre: LP(900) });
{ const [a, b] = MK.crawl; walk(a + 0.15, b, -12, { step: 0.36 }); for (let t = a + 0.3, i = 0; t < b; t += 0.55, i++) { creak(t, -12 + i, i, 0.62); one("mp-rustle", t - 0.1, -17, 0.5, { take: i % 4, on: true, pre: rate(0.7), fi: 0.08 }); } one("kr-breath-wet", a + 0.2, -17, b - a, { take: 1, on: true, pre: "lowpass=f=2600,", fi: 0.4, fo: 0.3 }); }
breath("gasp", 1, m1("faceHit", 0.55), -14, 0.6);
// ==== 12: two big dogs, a table, the lamp; everything is cut off as the lamp lies still
{ const st = lampStop, a = S(12);
  one("fx:snarl-3", a, -5, 1.7, { on: true, stop: st, fo: 0.02 }); one("wolf-snarl", a + 0.12, -7, 1.6, { take: 1, on: true, pre: rate(0.88), stop: st, fo: 0.02 }); one("fx:snarl-1", a + 0.75, -5, 1.9, { on: true, stop: st, fo: 0.03 }); one("wolf-snarl", a + 1.1, -7, 1.6, { take: 3, on: true, pre: rate(0.8), stop: st, fo: 0.03 });
  MK.fight.forEach((t, i) => { one("teeth-snap", t, -7, 0.3); one("dog-bark-close", t + 0.05, -9, 0.4, { take: i % 2, pre: rate(0.8), stop: st }); one("fx:mattress", t + 0.02, -6, 0.4, { on: true }); one("body-fall", t + 0.08, -9, 0.5, { take: i, pre: rate(0.8) }); }); for (let t = a + 0.06, i = 0; t < st - 0.35; t += [0.09, 0.13, 0.07, 0.16][i % 4], i++) claw(t, -11 - (i % 3) * 2);
  const l = m1("lampFall"); one("wood-clatter", l, -5, 0.9, { take: 0, pre: rate(0.85) }); one("thump-wood", l + 0.02, -5, 0.33, { take: 0, pre: rate(0.7) }); one("wood-clatter", l + 0.16, -9, 0.7, { take: 2 }); one("cups-clank", l + 0.1, -12, 0.6); one("metal-clank", l + 0.04, -12, 0.5, { pre: LP(5000) }); one("cloth-flap", l + 0.1, -16, 0.6, { on: true });
  one("fx:lamp-roll", l + 0.22, -10, st - l - 0.22, { on: true, fi: 0.05, stop: st, fo: 0.05 }); one("s2-lid", st - 0.02, -17, 0.12, { take: 1, pre: rate(0.8) }); }
// ==== 13-14: silence, then two dogs that pant, not in step; two tails; the drop is there, and nobody points at it
bed([["dog-pant", 0]], lampStop + 0.35, E(14), -31, { pre: rate(0.82) + "highpass=f=220,", fi: 0.5, fo: 0.25 }); bed([["fx:pant-2", 0]], lampStop + 0.5, E(14), -31, { pre: "highpass=f=220,", fi: 0.5, fo: 0.25 }); breath("s2-scared", 3, VE("L08", 0.15), -22, 0.5);
tail(m1("tilt", 0.28), E(14, 0.05), -15, 150, 0, 0.6); tail(m1("tilt", 0.41), E(14, 0.05), -16, 172, 1, 0.52); MK.drop.filter((t) => t > S(14) && t < E(14)).forEach((t) => drop(t, -13)); cloth(m1("tilt"), -25, 2, 0.4);
// ==== 15: the ball over the boards, paws after it, laid into her lap; a tail
{ const t = m1("ballRoll"); one("fx:ball-hit", t, -11, 0.4, { on: true }); one("fx:ball-roll", t + 0.03, -12, 1.3, { on: true, fi: 0.03, fo: 0.6 }); one("fx:ball-hit", t + 0.62, -17, 0.35, { on: true, pre: rate(1.1) }); walk(t + 0.45, m1("ballLay", -0.35), -14, { step: 0.17 }); one("iz-drool", m1("ballLay", -0.12), -16, 0.4, { take: 2 }); one("fx:mattress", m1("ballLay"), -14, 0.35, { on: true, pre: LP(1500) }); cloth(m1("ballLay"), -16, 0, 0.35); tail(m1("ballLay", 0.15), m1("jump", -0.05), -18, 160, 2, 0.6); breath("s2-happy", 1, m1("ballLay", 0.35), -21, 0.5); }
// ==== 16: the lick; then all its teeth, right beside her arm; stops with her first word
{ const j = m1("jump"), st = VS("L11", -0.02); one("fx:snarl-3", j, -3, 1.7, { on: true, stop: st, fo: 0.03 }); one("wolf-snarl", j + 0.02, -4, 1.6, { take: 0, on: true, pre: rate(0.8), stop: st, fo: 0.03 }); one("dog-bark-close", j + 0.06, -4, 0.7, { take: 0, pre: rate(0.78), stop: st }); one("kr-roar", j + 0.05, -10, 1.0, { take: 2, on: true, stop: st, fo: 0.03 }); one("teeth-snap", j + 0.32, -4, 0.3, { stop: st }); one("teeth-snap", j + 0.7, -5, 0.3, { pre: rate(0.9), stop: st }); one("dog-bark-close", j + 0.62, -6, 0.5, { take: 1, pre: rate(0.78), stop: st }); [0, 0.09, 0.2, 0.33].forEach((s) => claw(j + s, -9)); one("body-fall", j + 0.1, -9, 0.5, { take: 3, pre: rate(0.7) }); cloth(j + 0.1, -13, 0, 0.4); breath("gasp", 0, j + 0.16, -11, 0.6); }
// ==== 17-18: after the scream: her breath; a small whine, a drop, his claws, going away
breath("breath-panic", 1, VE("L11", 0.05), -17, 1.0); one("dog-whine", m1("teethGo", 0.2), -19, 0.6, { take: 2, on: true, pre: rate(0.75), fi: 0.05, fo: 0.3 }); MK.drop.filter((t) => t > S(18) && t < E(18)).forEach((t) => drop(t, -14));
walk(MK.walk18[0], MK.walk18[1], -10, { going: 9, step: 0.25 }); [0.35, 1.1].forEach((s, i) => creak(MK.walk18[0] + s, -17 - 4 * i, i, 0.8));
// ==== 19: the door, the old key; behind her joints straighten, claws leave the floor; a tail
{ const d = m1("doorShut"), k = m1("keyLock"), [a, b] = MK.hindUp, r = m1("turnRound"); one("vl-door-creak", d - 0.28, -18, 0.3, { take: 2, on: true, fi: 0.03, fo: 0.06 }); one("door-slam-real", d, -8, 0.6, { take: 1, pre: LP(3800) }); one("bs-latch", d + 0.03, -13, 0.3, { take: 1 }); one("keys-jingle", k - 0.2, -22, 0.25, { on: true, take: 1 }); one("vl-key-lock", k, -7, 0.6, { take: 1 }); one("dr-keyhole-click", k + 0.05, -11, 0.4, { take: 2 });
  one("s2-neck", a + 0.05, -17, b - a, { take: 0, on: true, fi: 0.05, stop: r, fo: 0.03 }); one("iz-knuckle", a + 0.3, -17, 0.1, { take: 3 }); one("iz-knuckle", a + 0.62, -16, 0.1, { take: 5 }); creak(a + 0.45, -14, 4, 0.6); one("dr-hair-hiss", a, -23, b - a, { take: 1, on: true, fi: 0.2, stop: r }); claw(r - 0.03, -12); tail(r + 0.12, E(19), -14, 175, 0, 0.6); }
// ==== 20: the hall: he lies down before the locked door and breathes at the gap
{ one("sack-thump", S(20, 0.12), -14, 0.45, { take: 2, pre: LP(1200) + HALL }); claw(S(20, 0.04), -16, HALL); claw(S(20, 0.22), -18, HALL); for (let t = S(20, 0.45), i = 0; t < E(20, -0.25); t += 0.52, i++) { one(`fx:nose-${1 + i % 2}`, t, t > VS("L12", -0.1) && t < VE("L12") ? -18 : -11, 0.28, { on: true, pre: rate(0.9) + HALL, fi: 0.04, fo: 0.1 }); } one("dog-whine", VE("L12", 0.08), -20, 0.5, { take: 0, on: true, pre: rate(0.72) + HALL, fi: 0.06, fo: 0.2 }); }
// ==== 21-22: the bed, the sheet, her tired breath; then only the licking, less and less
one("dr-mattress-creak", S(21, 0.05), -20, 0.8, { take: 3, on: true, pre: HP }); cloth(S(21, 0.15), -23, 2, 0.7); inShot("lick", 21).forEach((t, i) => one(`fx:nose-${1 + i % 2}`, t + 0.45, -19, 0.28, { on: true, fi: 0.04 })); breath("s2-sleep", 0, E(21, -0.55), -22, 1.1);
// ==== 23: at the door it scratches; it stops as if cut off
one("mp-scratch", scr[0], -7, scr[1] - scr[0], { take: 3, on: true, pre: LP(3600), fo: 0.02, stop: scr[1] }); one("mp-scratch", scr[0] + 0.1, -10, scr[1] - scr[0] - 0.1, { take: 0, on: true, pre: LP(1800), fo: 0.02, stop: scr[1] }); one("dog-whine", scr[0] + 0.35, -16, 0.7, { take: 3, on: true, pre: DOOR + rate(0.75), fi: 0.05, stop: scr[1], fo: 0.03 });
// ==== 24: nothing at all, but the smallest wet cloth sound: something lies down in her palm; fingers close
one("cloth-wring", m1("palm"), -33, 0.35, { on: true, pre: "highpass=f=300,lowpass=f=3500,", fi: 0.04, fo: 0.2, near: true }); one("iz-clawclose", MK.close[0] + 0.1, -35, 0.6, { take: 1, on: true, pre: "highpass=f=300,", fi: 0.1, fo: 0.3, near: true });
// ==== 25: bones that creak and set themselves, wet fur, the boards take a new weight
{ const [a, b] = MK.rise, h = m1("riseHit"); one("s2-neck", a, -11, 0.95, { take: 2, on: true, pre: rate(0.72) }); one("bone-crack", a + 0.45, -9, 0.6, { take: 0, pre: rate(0.75) }); one("lt-joints", a + 0.62, -10, 0.6, { on: true, pre: rate(0.7) }); one("neck-snap", h, -7, 0.7, { pre: rate(0.75) }); one("s2-neck", h + 0.22, -12, 0.9, { take: 4, on: true, pre: rate(0.65) }); one("bone-crack", b - 0.05, -11, 0.6, { take: 2, pre: rate(0.7) }); one("tk-wet-slide", a, -15, b - a, { take: 1, on: true, pre: rate(0.7), fi: 0.3, fo: 0.4 }); one("cloth-wring", a + 0.3, -17, 1.6, { on: true, fi: 0.1, fo: 0.4 }); [0.15, 0.8, 1.5].forEach((s, i) => creak(a + s, -12 - i, i + 1, 0.55)); one("eat-slime", VE("L16", 0.1), -19, 0.6, { on: true, fi: 0.05 }); breath("breath-panic", 0, h + 0.1, -21, 0.9); }
// ==== 26: before her voice a mouth opens; nothing under it
one("iz-jawclick", S(26, 0.38), -13, 0.5, { pre: rate(0.85) });
// ==== 27: with every lick a piece of the fur becomes her: wet cloth that tears softly, a joint, skin
MK.become.forEach((t, i) => { one("ks-cloth-rip", t, -17 + i, 0.6, { take: i, pre: rate(0.62) + "lowpass=f=2600,", fo: 0.25 }); one("cloth-wring", t + 0.05, -14, 0.7, { on: true, fi: 0.05, fo: 0.3 }); one("flesh-squelch", t + 0.12, -14, 0.5, { take: 0, pre: rate(0.7) }); one("iz-knuckle", t + 0.22, -15, 0.1, { take: i + 1, pre: rate(0.8) }); one("dr-hair-hiss", t + 0.1, -21, 0.8, { take: i, on: true, fi: 0.1 }); });
breath("s2-scared", 1, S(27, 1.35), -20, 0.4); breath("breath-scared", 1, E(27, -0.8), -19, 0.8);
// ==== 28: his body against the door, his voice behind it; two who drag themselves over the floor
MK.bang.forEach((t, i) => { one("body-fall", t, -4, 0.6, { take: [3, 0, 3, 1][i % 4], pre: rate(0.75) }); one("door-slam-real", t + 0.005, -6 + 0.5 * i, 0.5, { take: i % 3, pre: rate(0.85) + LP(2400) }); one("bs-latch", t + 0.03, -12, 0.25, { take: i }); one("wood-crack", t + 0.03, -16, 0.4, { take: i % 2, pre: LP(3500) }); one("dog-bark-close", t + 0.24, -10, 0.45, { take: i % 2, pre: DOOR + rate(0.8) }); one("bus-dust", t + 0.1, -26, 0.5, { on: true, pre: "highpass=f=900," }); });
one("fx:snarl-2", S(28, 0.1), -15, 1.4, { on: true, pre: DOOR }); one("foot-drag", S(28, 0.2), -13, 2.0, { on: true, pre: rate(1.1), fi: 0.1 }); [0.4, 1.0, 1.65, 2.2].forEach((s, i) => { cloth(S(28, s), -14, 3 + i, 0.5); one("iz-barestep", S(28, s + 0.12), -11, 0.3, { take: i % 3 }); }); breath("breath-panic", 0, S(28, 0.1), -13, 2.3);
// ==== 29: fingers on the key; skin that finishes itself beside her cheek; the key turns, and everything is gone
{ const g = m1("keyGrab"), [a, b] = MK.face2; one("keys-jingle", g - 0.1, -12, 0.3, { on: true, take: 0 }); one("vl-key-lock", g + 0.3, -15, 0.3, { take: 3, on: true, stop: keyTurn - 0.15 }); one("iz-clawclose", a, -13, b - a, { take: 0, on: true, pre: rate(0.8), fi: 0.1, fo: 0.2 }); one("tk-wet-slide", a, -19, b - a, { take: 2, on: true, pre: rate(0.8), fi: 0.2, fo: 0.2 }); breath("breath-panic", 1, S(29, 0.05), -14, keyTurn - S(29, 0.05)); one("dog-bark-close", g + 0.15, -12, 0.5, { take: 1, pre: DOOR + rate(0.8) }); one("body-fall", g + 0.55, -8, 0.4, { take: 3, pre: rate(0.75) + LP(1500), stop: keyTurn });
  one("vl-key-lock", keyTurn, -5, 0.34, { take: 2, near: true, fo: 0.15 }); KEY.push(["key", keyTurn]); }
// ==== 30: the door flies open; bare feet that pull against each other, cloth, his claws
{ const d = m1("doorOpen"); one("kr-door-burst", d, -4, 1.0, { take: 1, pre: "highpass=f=60,lowpass=f=7000,", fo: 0.5 }); one("door-slam-real", d + 0.02, -6, 0.6, { take: 2, pre: rate(0.8) }); one("wood-clatter", d + 0.12, -13, 0.6, { take: 1 }); [0.1, 0.19, 0.3, 0.42].forEach((s) => claw(d + s, -10)); for (let t = d + 0.35, i = 0; t < E(30, -0.1); t += [0.21, 0.29, 0.17, 0.34][i % 4], i++) { one("iz-barestep", t, -12 - (i % 2) * 2, 0.3, { take: i % 3, pre: rate(1.05) }); if (i % 3 === 0) cloth(t, -15, i, 0.4); if (i % 4 === 1) one("foot-drag", t, -16, 0.3, { on: true, pre: rate(1.3) }); if (i % 5 === 2) creak(t, -15, i, 0.9); } }
breath("breath-panic", 1, VE("L18", 0.05), -15, E(30) - VE("L18", 0.05));
// ==== 31-32: his growl, near; it sinks while he sniffs; two girls breathe alike; a drop from his ear
one("fx:growl-1", S(31, 0.02), -9, E(31) - S(31), { on: true, fi: 0.1, fo: 0.25 }); one("lion-growl", S(31, 0.1), -20, 2.2, { on: true, pre: LP(900), fi: 0.3, fo: 0.4 }); MK.drop.filter((t) => t > S(31) && t < E(31)).forEach((t) => drop(t, -13)); ["lookL", "lookR"].forEach((k, i) => cloth(m1(k), -23, i + 1, 0.3));
["sniffL", "sniffR"].forEach((k, j) => { for (let i = 0; i < 4; i++) cut("dog-sniff", 0, [0.86, 1.04, 1.21, 1.40][i], m1(k) + i * 0.17, (m1(k) + i * 0.17 > VS("L25", -0.1) && m1(k) + i * 0.17 < VE("L25") ? -13 : -9) - (i % 2), 0.15, rate(j ? 0.82 : 0.86), 0.05, 0.008); }); breath("breath-scared", 0, S(32, 0.05), -21, 0.8); breath("breath-scared", 0, S(32, 0.29), -21, 0.8); one("fx:growl-1", S(32), -19, 0.6, { on: true, fi: 0.02, fo: 0.5 }); one("dog-whine", VE("L25", 0.1), -19, 0.5, { take: 1, on: true, pre: rate(0.72), fi: 0.05, fo: 0.2 }); claw(m1("sniffR", -0.18), -15);
// ==== 35: after THE THUMP: the boards, dust, somebody's breath stops
{ const t = MK.THUMP[1]; one("bus-dust", t + 0.25, -22, 1.6, { on: true, pre: "highpass=f=700,", fi: 0.1, fo: 0.8 }); one("dr-mattress-creak", t + 0.42, -20, 0.8, { take: 1, pre: rate(0.8) + HP }); breath("gasp", 2, t + 0.32, -17, 0.4); cloth(t - 0.1, -17, 0, 0.3); }
// ==== 36: the growl climbs, straight at it; stops dead before her voice
{ const a = m1("teethUp"), b = S(37); one("fx:growl-2", a, -6, b - a, { on: true, fi: 0.2, stop: b, fo: 0.02 }); one("fx:snarl-1", a + 0.75, -5, b - a - 0.75, { on: true, fi: 0.3, stop: b, fo: 0.02 }); one("wolf-snarl", a + 1.05, -8, b - a - 1.05, { take: 1, on: true, pre: rate(0.8), fi: 0.2, stop: b, fo: 0.02 }); one("iz-drool", a + 0.2, -15, 0.8, { take: 1, on: true }); breath("whimper-woman", 0, a + 0.7, -15, 0.5, LP(900)); }
// ==== 37: nothing under it.  38: one more growl, and it breaks off; he goes
{ const g = m1("growlStop"), a = VE("L23", 0.06); one("fx:growl-2", a, -9, g - a, { on: true, fi: 0.12, stop: g, fo: 0.012 }); KEY.push(["growlStop", g]); one("dog-whine", g + 0.35, -20, 0.5, { take: 2, on: true, pre: rate(0.72), fi: 0.05, fo: 0.3 }); walk(MK.walk38[0], MK.walk38[1], -10, { going: 9, step: 0.27 }); creak(MK.walk38[0] + 0.4, -17, 1, 0.8); breath("whimper-woman", 0, S(38, 0.8), -20, 0.5, LP(800)); }
// ==== 39: he lies down; a mouth opens behind him; the long tongue (NEAR); the door falls shut; click; black
one("sack-thump", S(39, 0.1), -15, 0.45, { take: 2, pre: LP(1200) + HALL }); claw(S(39, 0.02), -17, HALL); one("sigh-man", S(39, 0.3), -23, 0.9, { take: 1, on: true, pre: rate(0.8) + HALL, fi: 0.1, fo: 0.4 }); one("iz-jawclick", m1("smile39", 0.1), -15, 0.4, { pre: HALL });
one("vl-door-creak", m1("doorFall", -0.5), -17, 0.5, { take: 2, on: true, pre: HALL, fi: 0.05, fo: 0.05 }); one("door-slam-real", m1("doorFall"), -7, 0.45, { take: 2, pre: LP(3000), fo: 0.25 }); one("bs-latch", click39, -8, 0.13, { take: 2, near: true, fo: 0.06 }); KEY.push(["click", click39]);

// ---- the holes: everything that is not a voice or NEAR is gone
const HOLES = [
  [lampStop + 0.02, lampStop + 0.35],                                              // 13: the lamp lies still
  [MK.THUMP[0] - 0.35, MK.THUMP[0]],                                               // before the first thump
  [m1("smileStops", 0.02), S(23)],                                                 // 22: what does she feel
  [scr[1] + 0.01, S(25)],                                                          // 23-24: nothing at all
  [VS("L17", -0.12), VE("L17", 0.1)],                                              // 26: her voice, nothing else
  [keyTurn, m1("doorOpen", -0.02)],                                                // 29
  [S(33, 0.02), m1("sit", -0.15, MK.sit.length - 1)],                              // 33
  [MK.THUMP[1] - 0.2, MK.THUMP[1]],                                                // before the second
  [S(37), VE("L23", 0.05)],                                                        // 37: her voice, nothing else
  [click39 + 0.02, DUR]].filter(([a, b]) => b - a > 0.02);

// ---- mix, master
const k = ins.length / 2, pre = `${TMP}/pre.wav`, rest = `${TMP}/rest.wav`, near = `${TMP}/near.wav`;
const mixbus = (b, o) => { const a = bus.map((v, i) => (v === b ? `[a${i}]` : "")).filter(Boolean); return a.join("") + `amix=inputs=${a.length}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(3)}${o}`; };
// EXTRA = the fix pass: under these lines the measurement found the rest too close; it steps back further [line, dB]
const EXTRA = [["L01", 3], ["L09", 5], ["L24", 5]].map(([id, d]) => { const l = LINE[id]; return `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(l.at - 0.14).toFixed(2)})/0.12,0,1),clip((${(l.end + 0.2).toFixed(2)}-t)/0.2,0,1)))`; });
const GATE = `volume='${[...HOLES.map(([a, b]) => `(1-min(clip((t-${a.toFixed(3)})/0.012,0,1),clip((${b.toFixed(3)}-t)/0.012,0,1)))`), ...EXTRA].join("*")}':eval=frame`;
// NEAR steps back a little while somebody speaks over it (dB, by line)
const NDIP = { L01: 7, L24: 10 }, NG = `volume='${speech.map(([a, b]) => { const id = ORDER.find((i) => LINE[i].end >= a && LINE[i].at <= b), d = NDIP[id] ?? 5; return `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(a - 0.02).toFixed(2)})/0.08,0,1),clip((${(b + 0.12).toFixed(2)}-t)/0.12,0,1)))`; }).join("*")}':eval=frame`;
if (process.env.ONLY) f.push(bus.map((v, i) => (v === "off" ? `[a${i}]` : "")).join("") + `amix=inputs=${bus.filter((v) => v === "off").length}:normalize=0,anullsink`);
const graph = f.join(";") + ";" + mixbus("vo", ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,asplit=2[v][sc]") + ";" + mixbus("nr", `,asetnsamples=64,${NG},asplit=2[q][qo]`) + ";" + mixbus("re", "[r0]") +
  `;[r0][sc]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=200:makeup=1,alimiter=limit=0.5:attack=3:release=80:level=false:latency=1,asetnsamples=64,${GATE},asplit=2[r][ro];[v][q][r]amix=inputs=3:normalize=0,highpass=f=40,atrim=0:${DUR.toFixed(3)}[out];[ro]highpass=f=40,atrim=0:${DUR.toFixed(3)}[rest];[qo]atrim=0:${DUR.toFixed(3)}[near]`;
const O = ["-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le"];
ff(...ins, "-filter_complex", graph, "-map", "[out]", ...O, pre, "-map", "[rest]", ...O, rest, "-map", "[near]", ...O, near);
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null;
for (let p = 0; p < 6; p++) { ff("-i", pre, "-af", `volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.79:attack=2:release=60:level=false,aresample=44100`, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", mixPath); m = loud(mixPath); if (Math.abs(m.I + 14) < 0.2) break; gain += -14 - m.I; }
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => `${r[1].padStart(13)}  ${r[0].padEnd(24)} ${r[2]}`).join("\n"));
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| loops: none");

// ---- checks
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], xr = pcm(rest, bp), xn = pcm(near, bp), fm = pcm(mixPath), xm = pcm(pre, bp), out = [], other = xr.map((v, i) => v + (xn[i] || 0));
for (const id of ORDER) { const voiced = TJ.lines[id].voiced; const e = (x) => { let s = 0, n = 0; for (const [a, b] of voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); }; out.push([id, (e(xm.map((v, i) => v - (other[i] || 0))) - e(other)).toFixed(1), e(fm).toFixed(1)]); }
console.log("line: voice over everything else (1-4 kHz, dB) / level:", out.map((o) => `${o[0]} ${o[1]}/${o[2]}`).join("  "));
console.log("under 6 dB:", out.filter((o) => +o[1] < 6).map((o) => o[0]).join(" ") || "none");
const rf = pcm(rest), nf = pcm(near);
console.log("per shot rms/peak:", TJ.shots.map((s) => `${s.shot}:${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)}`).join("  "));
console.log("rest only per shot rms/peak:", TJ.shots.map((s) => `${s.shot}:${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)}`).join("  "));
const nb = pcm(near, ["-af", "highpass=f=60"], 44100), onset = (t) => { const top = lin(pk(nb, t, t + 0.12, 44100)), th = 0.12 * top; let i = Math.round((t - 0.03) * 44100); while (i < (t + 0.1) * 44100 && Math.abs(nb[Math.max(0, i)] || 0) < th) i++; return Math.round((i / 44100 - t) * 1000); };
const top = (t) => { let b = 0, v = 0; for (let i = Math.round((t - 0.06) * 44100); i < (t + 0.1) * 44100; i++) if (Math.abs(nb[i] || 0) > v) { v = Math.abs(nb[i]); b = i; } return Math.round((b / 44100 - t) * 1000); };      // key and latch: the click itself (their recordings have a little scrape before it)
const kn = KEY.filter((x) => x[0] !== "growlStop").map(([g, t]) => [g, t, g === "key" || g === "click" ? top(t) : onset(t), (pk(nf, t, t + 0.4) + gain).toFixed(1)]);
console.log("onset ms (peak):", kn.map((x) => `${x[0]}@${x[1]}: ${x[2]} (${x[3]})`).join("  "));
console.log("over 20 ms:", kn.filter((x) => Math.abs(x[2]) > 20).map((x) => x[0] + "@" + x[1]).join(" ") || "none", `| licks ${KEY.filter((x) => x[0] === "lick").length} of ${MK.lick.length} + tongue39 | thumps`, MK.THUMP.map((t) => (pk(nf, t, t + 0.4) + gain).toFixed(1)).join(" = "));
{ const g = m1("growlStop"); console.log("growlStop: rest 80 ms before / 60 ms after", (rms(rf, g - 0.08, g - 0.01) + gain).toFixed(0), "/", (rms(rf, g + 0.02, g + 0.08) + gain).toFixed(0)); }
console.log("holes (rest only, dB):", HOLES.map(([a, b]) => `${a.toFixed(2)}-${b.toFixed(2)}:${(rms(rf, a + 0.015, b - 0.015) + gain).toFixed(0)}`).join("  "));
console.log("24 in the mix (rms/peak):", rms(fm, S(24, 0.02), E(24, -0.02)).toFixed(0), "/", pk(fm, S(24, 0.02), E(24, -0.02)).toFixed(0), "| black after the click:", rms(fm, click39 + 0.2, DUR).toFixed(0));
