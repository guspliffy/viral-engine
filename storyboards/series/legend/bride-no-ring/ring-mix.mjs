// Sound mix for The bride without a ring finger: voices + score (sound/score.py) + this film's cuts (sound/cuts.py) + real effects -> mix at the board's 1x clock.
//   python3 storyboards/series/legend/bride-no-ring/sound/score.py && node storyboards/series/legend/bride-no-ring/ring-mix.mjs [out.wav]        (run both again after every new timing)
// Nothing here is a typed board time: shots, words and voEnd come from timing.json, the moments that picture and sound share from its marks. A missing voice take is skipped with a warning.
// Four buses: VOICES | NEAR (bite, drips, FALL, scream, coughs, CLINK, the tiny sounds inside a silence: no hole, no score ducking) | the rest (score + spot effects: steps back under every line, has real HOLES) | BEDS (feast room, rain, room tone, embers, candles, wind, birds).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness, all measured. Files come through shelf() or are this film's own cuts (sound/fx). The CLINK is the bowl film's file (400115 shnur_, CC0 + 393911 Pogmog, CC0).
// Recordings, FSD50K clips: 260123 SpliceSound, CC0 | 260122 SpliceSound, CC0 | 403058 wrc4all, CC0 | 379343 Leafs67, CC0 | 395199 bvaudio, CC0 | 218306 SpliceSound, CC0 | 329031 humanoide7000, CC0 | 361172 quattrostagii, CC0 | 273405 sturmankin, CC0
// The rest is our own shelf (assets/sfx: CC0 recordings and our generated effects). Instruments: VSCO 2 CE + VCSL, CC0.
import { readFileSync, mkdirSync, existsSync, writeFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), SC = JSON.parse(readFileSync(D + "sound/score.json", "utf8"));
const PDIR = "/mnt/project-files/videos/folklore-legend/succubus-house/new-story-2026-12-27/sound";
const [mixPath = `${PDIR}/mix-1x.wav`] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = "out/legend-bn/mix", VO = "out/legend-bn/vo"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const A = (v) => (Array.isArray(v) ? v : [v]), MK = {}; for (const [k, v] of Object.entries(TJ.marks)) MK[k] = A(v);
const m1 = (k, s = 0, i = 0) => { if (!MK[k]) throw new Error(`no mark ${k}`); return MK[k][i] + s; };
const VE = (id, s = 0) => TJ.lines[id].voEnd + s;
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
const LINE = {}, ORDER = Object.keys(TJ.lines).filter((id) => existsSync(`${VO}/${id}.wav`) || (console.warn(`WARNING: no voice take ${VO}/${id}.wav: skipped`), false)).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) { const at = TJ.lines[id].at; LINE[id] = { id, spk: TJ.lines[id].who, at, end: Math.max(TJ.lines[id].voEnd, at + 0.1) }; }
const ins = [], f = [], bus = [], rows = []; let BUS = "vo";
const add = (file, t0, chain) => {
  const lead = Math.max(0, -t0); ins.push("-i", file); const k = ins.length / 2 - 1; bus.push(BUS);
  f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : ""},adelay=${Math.round(Math.max(0, t0) * 44100)}S:all=1[a${k}]`);
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`, HP = "highpass=f=250,", LP = (h) => `lowpass=f=${h},`;
const STONE = "aecho=0.8:0.78:29|43|61:0.3|0.22|0.15,", FAR = "lowpass=f=4800,aecho=0.8:0.7:47|89|131:0.32|0.22|0.14,", HALL = "aecho=0.85:0.75:37|61|97:0.22|0.15|0.1,";

// ---- voices. N narrator, P Pia, L Luca, F the friar, K the grandson, B the bride (always dry, near, warm, also out of the monster). L10-L12 in the chapel: short stone room. In the church: short room, every word clear.
const NEARV = "equalizer=f=190:t=q:w=0.9:g=3,equalizer=f=4800:t=q:w=0.8:g=1.5,";
const CHAPEL = "aecho=0.8:0.7:29|43|61:0.26|0.18|0.12,", CHURCH = "aecho=0.85:0.6:41|67|97:0.2|0.14|0.09,";
const VOX = { N: [0, ""], P: [0.5, ""], L: [0.5, ""], F: [0.5, ""], K: [0.5, ""], B: [1.0, NEARV], L10: [0.3, CHAPEL], L11: [0.5, CHAPEL], L12: [0.5, CHAPEL], L14: [0.5, CHURCH], L16: [0.5, CHURCH], L19: [0.5, CHURCH], L22: [0.5, CHURCH], L23: [0.5, CHURCH], L25: [0.5, CHURCH] };
for (const id of ORDER) {
  const p = `${VO}/${id}.wav`, [db, ex] = VOX[id] ?? VOX[LINE[id].spk];
  if (LINE[id].at + dur(p) > DUR + 0.01) console.warn(`WARNING: ${id} runs over the end`);
  const m = level(p, `highpass=f=80,${ex}silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,`);
  add(p, LINE[id].at, `highpass=f=80,${ex}volume=${(-19.5 + db - m.mean).toFixed(2)}dB,alimiter=limit=0.9:level=false`);
  // L21 also out of the monster: only a very low octave under her own dry voice
  if (id === "L21") add(p, LINE[id].at, `highpass=f=80,asetrate=22050,aresample=44100,atempo=2,lowpass=f=500,volume=${(-19.5 + db - m.mean - 14).toFixed(2)}dB`);
}
const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).sort((a, b) => a[0] - b[0]).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);

// ---- this film's cuts; THE CLINK is the bowl film's own file
const CLINKF = D + "../bowl-of-rings/sound/fx/clink.ogg";
const FX = (n) => (n === "clink" ? CLINKF : `${D}sound/fx/${n}.ogg`), KEY = [];
// ---- the score, already on the board clock; steps back under every line
BUS = process.env.ONLY === "fx" ? "off" : "re";
const under = (dip) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => `min(clip((t-${(a - 0.14).toFixed(2)})/0.12,0,1),clip((${(b + 0.22).toFixed(2)}-t)/0.2,0,1))`).join("+")}))`;
add(D + "sound/score.ogg", 0, `volume='${(1 / SC.scale).toFixed(4)}*${under(6)}':eval=frame`);
BUS = process.env.ONLY === "music" ? "off" : "re";

// ---- one sound: peak in dBFS, its loudest moment at t (through shelf: quiet lead-in skipped); on = its start at t
const LIFT = (db) => db + (db < -12 ? 4 : db < -8 ? 1.5 : -2);
const src = (id, take) => id.startsWith("fx:") ? { file: FX(id.slice(3)), skip: 0, hit: 0, sec: dur(FX(id.slice(3))) } : shelf(id, take);
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.25, fi = 0, stop = 0, on = false, near = false, bed = false } = {}) => {
  const s = src(id, take), file = s.file, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1;
  const skip = +(on ? s.skip : Math.max(s.skip, s.hit - 0.4 * len * sp)).toFixed(3);
  const t0 = on ? t : t - (s.hit - skip) / sp; let L = Math.min(len, (s.sec - skip) / sp); if (skip > s.skip && !fi) fi = 0.004;
  if (stop) L = Math.min(L, stop - t0); if (L <= 0.02) return;
  const m = level(file, pre, skip, L * sp), fd = Math.min(fo, L), keep = BUS; if (near) BUS = "nr";
  add(file, t0, `atrim=start=${skip},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},${fi ? `afade=t=in:d=${fi},` : ""}afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(LIFT(db) - m.peak).toFixed(2)}dB`); BUS = keep;
  rows.push([(near ? "NEAR " : "") + id, t.toFixed(2), `${+db.toFixed(1)}`]);
};
const cut = (id, take, ss, t, db, len, pre = "", fo = 0.08, fi = 0.004, near = false) => {
  const file = src(id, take).file, m = level(file, pre, ss, len); if (len <= 0.02) return; const keep = BUS; if (near) BUS = "nr";
  add(file, t, `atrim=start=${ss},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume=${(LIFT(db) - m.peak).toFixed(2)}dB`); BUS = keep;
  rows.push([(near ? "NEAR " : "") + id, t.toFixed(2), `${+db.toFixed(1)}`]);
};
// a bed with no loop: chunks of different takes / offsets, crossfaded; db = mean
let bedK = 0;
const bed = (sr, a, b, db, { pre = "", fi = 0.3, fo = 0.3 } = {}) => {
  if (b - a < 0.2) return; const keep = BUS; BUS = "bd"; const X = Math.min(0.6, (b - a) / 3), chunks = []; let t = a, i = 0;
  while (t < b - 0.05) {
    const [id, take] = sr[(bedK + i) % sr.length], s = src(id, take), L = s.sec, want = Math.min(b - t, L - 0.2), ss = +Math.max(0, Math.min(L - want - 0.1, (bedK * 1.7 + i * 2.3) % Math.max(0.1, L - want))).toFixed(3);
    chunks.push([s.file, ss, t, want]); if (t + want >= b - 0.05) break; t += want - X; i++;
  }
  chunks.forEach(([file, ss, t0, len], k) => {
    const m = level(file, pre, ss, len), i0 = k ? X : fi, o = k < chunks.length - 1 ? X : fo;
    add(file, t0, `atrim=start=${ss.toFixed(3)},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${i0}:curve=qsin,afade=t=out:st=${Math.max(0, len - o).toFixed(3)}:d=${o}:curve=qsin,volume=${(db - m.mean).toFixed(2)}dB,alimiter=limit=${Math.max(0.0625, lin(db + 19)).toFixed(4)}:attack=1:release=30:level=false`);
  });
  bedK++; rows.push(["bed " + sr[0][0], `${a.toFixed(2)}-${b.toFixed(2)}`, `${db}`]); BUS = keep;
};
// small helpers. near(): on the NEAR bus, starts at t (sample 0 = first sound), peak db
const near = (id, t, db, len, o = {}) => one(id, t, db, len, { on: true, near: true, fo: 0.04, ...o });
const spot = (id, t, db, len, o = {}) => one(id, t, db, len, { on: true, fo: 0.15, ...o });
const cloth = (t, db, k = 0, len = 0.5, isNear = false) => spot(["vl-cloth-throw", "iz-cloth", "dr-cloth-rasp", "mp-rustle", "bb-cloth"][k % 5], t, db, len, { take: k >> 1, fi: 0.02, pre: "highpass=f=180,", near: isNear });
const BAR = (60 / 104 / 3) * 6;                                    // the wedding tune's bar (score.py)
const CUT = m1("cutoff"), BLACK = m1("black"), SCREAM = m1("scream"), QUIET = m1("silence20"), CLINK = m1("CLINK");

// ==== beds
const MUR = [["fx:murmur-a", 0], ["fx:murmur-b", 0]];
const feast = (a, b, db, lp = 7000, o = {}) => bed(MUR, a, b, db, { pre: `highpass=f=160,lowpass=f=${lp},`, ...o });
const RW = [["rain-window", 0], ["rain-window", 1]];
feast(0, CUT, -29, 8000, { fi: 0.005, fo: 0.008 });                                               // 1A: the feast, cut dead
feast(S(4), E(4), -38, 1300, { fi: 0.3, fo: 0.2 }); feast(S(5), m1("knife7"), -34, 7000, { fi: 0.15, fo: 0.008 });
feast(S(25), m1("laugh26"), -40, 1100, { fi: 0.6, fo: 0.02 }); feast(m1("laugh26"), BLACK, -31, 7500, { fi: 0.008, fo: 0.008 });
bed(RW, 0.0, CUT, -47, { pre: "highpass=f=250,", fi: 0.005, fo: 0.008 }); bed(RW, CUT, m1("knife7"), -45, { pre: "highpass=f=250,", fi: 0.02, fo: 0.008 });   // rain on the window, 1-7
bed(RW, m1("knife7") + 1.0, E(7), -46, { pre: "highpass=f=250,", fi: 0.4, fo: 0.3 });
bed([["hk-room", 0], ["hk-room", 1]], CUT, S(2, 0.1), -50, { pre: "highpass=f=90,", fi: 0.02, fo: 0.3 });   // 1B: nothing but the room
bed([["hk-room", 0], ["hk-room", 1]], S(3), E(3), -50, { pre: "highpass=f=90,", fi: 0.3, fo: 0.3 }); bed([["torch-flame", 0]], S(3), E(3), -52, { pre: "highpass=f=200,lowpass=f=5000,", fi: 0.4, fo: 0.3 });
bed([["coals", 0]], S(8), E(8), -46, { pre: "highpass=f=120,lowpass=f=4500,", fi: 0.4, fo: 0.15 });   // 8: embers
bed([["gh-rain", 0], ["gh-rain", 1], ["gh-rain", 2]], S(9), E(9), -29, { pre: "highpass=f=180,", fi: 0.02, fo: 0.25 }); bed([["rain-attic", 0]], S(9), E(9), -34, { pre: "highpass=f=250,", fi: 0.02, fo: 0.25 });   // 9: hard on mud
bed([["gh-rain", 1]], S(10), E(11), -50, { pre: "highpass=f=150,lowpass=f=900,", fi: 0.3, fo: 0.4 });      // the rain outside the chapel wall
bed([["hk-room", 2], ["hk-room", 3]], S(10), E(11), -49, { pre: "highpass=f=90,", fi: 0.3, fo: 0.3 });
bed([["hk-room", 0], ["hk-room", 1], ["hk-room", 2]], S(12), SCREAM, -49, { pre: "highpass=f=90,", fi: 0.3, fo: 0.008 }); bed([["torch-flame", 0]], S(12), SCREAM, -51, { pre: "highpass=f=200,lowpass=f=5000,", fi: 0.4, fo: 0.008 });   // church, candles
bed([["hk-room", 1], ["hk-room", 2]], VE("L21", 0.05), QUIET, -51, { pre: "highpass=f=90,", fi: 0.2, fo: 0.3 });   // under her voice on 19: nothing but the low bass
bed([["iz-birds", 0], ["iz-birds", 1]], CLINK + 0.92, E(24), -40, { pre: "highpass=f=600,", fi: 0.3, fo: 0.5 }); bed([["bs-wind", 0]], CLINK + 0.92, E(24), -38, { pre: "highpass=f=120,lowpass=f=2200,", fi: 0.4, fo: 0.5 });   // 24: birds, wind at the door

// ==== 1A: cups and a laugh without words, all gone at the cut
spot("fx:laugh", 0.02, -17, 1.5, { stop: CUT, fo: 0.008, pre: "highpass=f=250," }); spot("cups-clank", 0.35, -18, 0.8, { stop: CUT, fo: 0.008 }); spot("plates-clink", 0.9, -22, 0.6, { take: 1, stop: CUT, fo: 0.008 });
// ==== 2: "Shh" is the voice's; only her glove
cloth(m1("lips2"), -30, 2, 0.4);
spot("iz-claw-stone", m1("lips2") + 0.35, -21, 1.7, { take: 1, fi: 0.25, fo: 0.4, pre: "highpass=f=200," });   // the claws of her shadow on the wall
// ==== 3: the door creaks a hair, the silk glove, the hiss of the ring, THE BITE, her calm breath
spot("door-creak-real", S(3, 0.02), -27, 0.7, { take: 1, fi: 0.04, fo: 0.3, pre: "highpass=f=250," });
spot("vl-sheet-slide", m1("ringUp3"), -24, 0.8, { take: 1, fi: 0.1, fo: 0.3, pre: "highpass=f=1200," }); spot("dr-hair-hiss", m1("touch3", -0.55), -27, 0.5, { take: 2, fo: 0.2, pre: "highpass=f=1500," });
near("sizzle", m1("touch3"), -16, 0.75, { pre: "highpass=f=900,", fo: 0.45 }); near("hiss-mouth", m1("touch3") + 0.02, -19, 0.5, { pre: "highpass=f=900,", fo: 0.2 });
near("fx:bite", m1("bite3"), -5, 0.34); KEY.push(["bite", m1("bite3")]);
near("bs-breath", m1("stump3") + 0.15, -27, 0.9, { fi: 0.08, fo: 0.3, pre: "highpass=f=250," });
// ==== 4: a very soft dry crackle like frost at each white4
MK.white4.forEach((t, i) => spot("re-skin-crackle", t, -27 + i, 0.33, { take: i, fi: 0.02, fo: 0.15, pre: "highpass=f=2200," }));
// ==== 5: dancing feet on boards (on the tune's beats), claps are in the score, a cloth folded
{ const st = m1("stroke5"); let i = 0;
  const feet = (t) => { spot("step-wood", t + 0.012 * (i % 3), -22 - 2 * (i % 2), 0.35, { take: i % 8, fo: 0.1 }); if (i % 2 === 0) spot("step-wood", t + 0.05, -27, 0.3, { take: (i + 3) % 8, fo: 0.1 }); i++; };
  for (let t = st - Math.floor((st - S(5)) / (BAR / 2)) * (BAR / 2); t < S(6) - 0.05; t += BAR / 2) feet(t);
  for (let t = S(6) + 0.02; t < m1("knife7") - 0.1; t += (BAR * 0.9) / 2) feet(t); }
spot("vl-cloth-throw", m1("fold5"), -20, 0.35, { take: 2, pre: "highpass=f=200," }); cloth(m1("fold5") + 0.25, -24, 2, 0.4);
// ==== 6: the sleeve tugged; the knife through the crust, sawing
cloth(m1("pull6"), -17, 0, 0.45);
MK.cut6.forEach((t, i) => { cut("saw-wood", 0, 0.4 + 0.55 * i, t, -21 - (i % 2) * 2, 0.2, "highpass=f=900,lowpass=f=6000,", 0.06, 0.01); spot("crunch", t + 0.02, -23, 0.2, { take: i % 4, pre: "highpass=f=500,", fo: 0.08 }); });
// ==== 7: the knife stops: one crumb falls (inside the silence)
near("iz-claw-tap", m1("knife7") + 0.55, -30, 0.14, { take: 2, pre: "lowpass=f=3500," });
// ==== 8: the old clock, a sleeping breath
MK.clock8.forEach((t, i) => near("ax-clock", t, -20 - (i % 2) * 2, 0.45, { take: i % 2, pre: STONE.replace("0.3|0.22|0.15", "0.15|0.1|0.06") }));
spot("s2-sleep", S(8, 0.5), -28, 2.0, { fi: 0.1, fo: 0.4, pre: "asetrate=35280,aresample=44100,highpass=f=180," }); spot("s2-sleep", S(8, 2.9), -28, 1.7, { take: 1, fi: 0.1, fo: 0.4, pre: "asetrate=35280,aresample=44100,highpass=f=180," });
cloth(m1("look8"), -28, 1, 0.5);
// ==== 9: wooden shoes running in mud, her breath; the heavy chapel door and its hinges
{ const a = m1("run9"), z = m1("door9"); let i = 0;
  for (let t = a + 0.02; t < z - 0.12; t += [0.29, 0.27, 0.3][i % 3], i++) { near(`fx:shoe-wood-${1 + (i % 3)}`, t, -17 - (i % 2) * 2, 0.17, { pre: "asetrate=37485,aresample=44100,lowpass=f=3500," }); spot("steps-mud", t + 0.01, -17 - (i % 2), 0.26, { take: i % 2, fo: 0.08 }); }
  spot("breath-panic", a, -22, z - a, { take: 0, fi: 0.05, fo: 0.12, pre: "highpass=f=250," }); }
near("door-heavy", m1("door9"), -13, S(10) - m1("door9") + 0.3, { take: 0, fi: 0.03, fo: 0.5 }); spot("hinge-squeal", m1("door9") + 0.15, -25, 1.6, { take: 1, fi: 0.15, fo: 0.6, pre: "highpass=f=300,lowpass=f=5000," });
// ==== 10: drops from her dress on stone, one ring ticks as she touches it; cloth at the shadow
for (let t = S(10, 0.25), i = 0; t < E(10, -0.2); t += [0.8, 1.15, 0.95][i % 3], i++) spot("hr-drip-drain", t, -26 - (i % 2) * 2, 0.4, { take: i % 8, pre: "highpass=f=500," + STONE });
near("coin-jar", m1("reach10"), -19, 0.3, { take: 3, pre: "highpass=f=1500,", fo: 0.15 });
spot("iz-robe", m1("shadow10"), -24, 1.4, { fi: 0.2, fo: 0.5, pre: "highpass=f=200," });
// ==== 11: soft warm wax kneaded; shoes back on stone
spot("golem-clay-squelch", m1("shape11"), -25, 0.5, { pre: "lowpass=f=3000,", fo: 0.2 }); spot("iz-stickyfold", m1("shape11") + 0.55, -28, 0.9, { take: 1, pre: "lowpass=f=3500,", fi: 0.05, fo: 0.3 });
MK.back11.forEach((t, i) => near(`fx:shoe-wood-${1 + (i % 3)}`, t, -16 - i, 0.3, { pre: STONE }));
// ==== 12: small coughs of guests, far in the church
near("fx:cough-old", S(12, 0.35), -31, 0.6, { pre: "asetrate=38808,aresample=44100," + FAR }); near("cough-sick", S(12, 2.6), -33, 0.7, { take: 1, pre: FAR });
// ==== 13: the silk glove pulled off.  14: the ring slides over wax; no sound at SLID.  15: she bends down
spot("vl-sheet-slide", m1("glove13"), -20, 0.8, { take: 2, fi: 0.05, fo: 0.3, pre: "highpass=f=1200," });
spot("dr-hair-hiss", m1("slide14"), -30, m1("SLID") - m1("slide14") - 0.08, { take: 1, fi: 0.15, fo: 0.2, pre: "highpass=f=1200,lowpass=f=6000," });
cloth(m1("bend15"), -23, 2, 0.55); cloth(m1("near15"), -28, 1, 0.45);
// ==== 16: drops on wood, each nearer; FALL: a soft wet pat; the ring rolls on stone, circling
MK.drip.forEach((t, i) => { const db = [-17, -12.5, -8][i]; near("iz-claw-tap", t, db, 0.14, { take: i, pre: "lowpass=f=2500," }); near("drip", t, db - 1, 0.27, { take: i }); });
near("fx:fall", m1("FALL"), -7, 0.42); KEY.push(["FALL", m1("FALL")]);
near("fx:ring-roll", m1("roll16"), -16, m1("roll16", 0, 1) - m1("roll16") + 0.1, { pre: STONE, fo: 0.15 });
// ==== 17: her hand slaps onto the ring; hot iron in water, short
near("hand-pat", m1("grab17"), -11, 0.4); near("cg-iron-hiss", m1("HISS"), -12, 0.9, { take: 1, fo: 0.45, pre: "highpass=f=400," }); near("sizzle", m1("HISS"), -18, 0.7, { pre: "highpass=f=700,", fo: 0.35 });
// ==== 18: THE SCREAM (short, cut dead), then every candle blown out at once
near("fx:scream", SCREAM, -1.5, 0.63, { fo: 0.01 }); KEY.push(["scream", SCREAM]);
[0, 1, 2].forEach((k) => near("blow-out", SCREAM + 0.64 + 0.012 * k, -14 - 2 * k, 0.45, { take: k, fo: 0.2 }));
// ==== 19: benches fall, feet run, one big slow breath. Nothing but the bass under her voice: a bench mark inside her line is played after it
{ const a = TJ.lines.L21.at - 0.06, z = VE("L21", 0.1); let late = 0;
  MK.bench19.forEach((t, i) => { const u = t > a - 0.25 && t < z ? z + 0.05 + 0.45 * late++ : t; const stop = u < a ? a : 0; near(["ks-bar", "ax-panel", "wood-clatter", "ks-bar"][i % 4], u, -12 - (i > 1 ? 3 : 0), 0.7, { take: i % 3, stop, pre: STONE, fo: 0.2 }); });
  spot("fx:feet-crowd", S(19, 0.02), -17, a - S(19), { stop: a, fo: 0.08 }); spot("fx:feet-crowd", z, -18, 2.6, { fo: 1.6, pre: "lowpass=f=4000," });
  near("kr-breath-wet", z + 0.5, -22, QUIET - z - 0.55, { take: 0, fi: 0.2, fo: 0.35, pre: "asetrate=35280,aresample=44100,lowpass=f=2200," }); }
// ==== 20: far away one bench settles, then nothing
near("ax-panel", QUIET + 0.3, -30, 0.6, { take: 2, pre: FAR, fo: 0.3 });
// ==== 21: a child's small dry cough, twice.  25: the same rhythm, an older woman
near("fx:cough-child", m1("cough", 0, 0), -10, 0.31); near("fx:cough-child", m1("cough", 0, 1), -12, 0.31, { pre: "asetrate=45423,aresample=44100," });
{ const gap = m1("cough", 0, 1) - m1("cough", 0, 0); near("fx:cough-old", m1("cough", 0, 2), -11, 0.32); near("fx:cough-old", m1("cough", 0, 2) + gap, -13, 0.32, { pre: "asetrate=45423,aresample=44100," }); }
// ==== 22: only cloth
cloth(m1("cheek22"), -26, 1, 0.6, true);
// ==== 23: her fingers opened, the ring drawn off, the big breath stops at close23; THE CLINK
cloth(m1("open23", 0, 0), -22, 2, 0.45, true); cloth(m1("open23", 0, 1), -23, 1, 0.45, true); near("s2-ring", m1("ringOff23"), -27, 0.35, { take: 1, pre: "highpass=f=1200,", fo: 0.15 });
near("kr-breath-wet", S(23, 0.05), -23, m1("close23") - S(23, 0.05), { take: 1, fi: 0.25, fo: 0.012, stop: m1("close23"), pre: "asetrate=35280,aresample=44100,lowpass=f=2200," });
near("fx:clink", CLINK, -4, 0.42, { fo: 0.18 }); KEY.push(["CLINK", CLINK]);
// ==== 24: the stick on stone, the rings rattle softly in the bowl
for (let t = m1("walk24", 0.15), i = 0; t < E(24, -0.3); t += 0.92 + 0.08 * (i % 2), i++) { if (t < CLINK + 0.92) continue; near("re-bamboo-snap", t, -20, 0.29, { take: i % 3, pre: "lowpass=f=2800," + STONE }); spot("coin-jar", t + 0.42, -31, 0.3, { take: (i * 3) % 8, pre: "highpass=f=1200," }); }
cloth(m1("lookBack24"), -28, 3, 0.5);
// ==== 25: a cloth unfolded.  26: the plank door, laughter.  27: a stroke on hair
spot("vl-cloth-throw", m1("spot25"), -20, 0.4, { take: 4, pre: "highpass=f=200," }); cloth(m1("spot25") + 0.3, -25, 1, 0.6);
near("wood-door-creak", S(26, 0.0), -16, 1.1, { take: 2, fi: 0.01, fo: 0.4 }); spot("fx:laugh", m1("laugh26"), -13, 2.4, { fo: 0.8, pre: "highpass=f=250," }); cloth(m1("glove26"), -26, 2, 0.45);
spot("iz-hairfinger", m1("stroke27"), -25, 1.2, { fi: 0.1, fo: 0.4, pre: "highpass=f=500," });

// ---- the holes: spot effects, music and beds are gone (NEAR and the voices are not touched)
const HOLES = [
  [m1("knife7") + 0.012, m1("knife7") + 1.0],          // 7: stops dead, one second of silence
  [SCREAM + 0.615, m1("rise18") - 0.004],              // 18: the scream is cut dead
  [QUIET + 0.3, S(22)],                                // 20-21: nothing
  [CLINK + 0.02, CLINK + 0.92],                        // after the CLINK half a second of silence
  [BLACK, DUR]].filter(([a, b]) => b - a > 0.02);
const HOLES_BD = HOLES;

// ---- mix, master
const k = ins.length / 2, pre = `${TMP}/pre.wav`, rest = `${TMP}/rest.wav`, near_ = `${TMP}/near.wav`;
const mixbus = (b, o) => { const a = bus.map((v, i) => (v === b ? `[a${i}]` : "")).filter(Boolean); return a.join("") + `amix=inputs=${a.length}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(3)}${o}`; };
const gate = (H, EX = []) => `volume='${[...H.map(([a, b]) => `(1-min(clip((t-${a.toFixed(3)})/0.012,0,1),clip((${b.toFixed(3)}-t)/0.012,0,1)))`), ...EX].join("*") || "1"}':eval=frame`;
const NDIP = {}, NG = `volume='${speech.map(([a, b]) => { const id = ORDER.find((i) => LINE[i].end >= a && LINE[i].at <= b), d = NDIP[id] ?? 5; return `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(a - 0.02).toFixed(2)})/0.08,0,1),clip((${(b + 0.12).toFixed(2)}-t)/0.12,0,1)))`; }).join("*")}':eval=frame`;
const O = ["-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le"];
const build = (extra) => {
  const EXTRA = Object.entries(extra).map(([id, d]) => { const l = LINE[id]; return `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(l.at - 0.14).toFixed(2)})/0.12,0,1),clip((${(l.end + 0.2).toFixed(2)}-t)/0.2,0,1)))`; });
  const graph = f.join(";") + ";" + mixbus("vo", ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,asplit=3[v][sc][sc2]") + ";" + mixbus("nr", `,asetnsamples=64,${NG},asplit=2[q][qo]`) + ";" + mixbus("re", "[r0]") + ";" + mixbus("bd", "[b0]") +
    `;[r0][sc]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=200:makeup=1,alimiter=limit=0.5:attack=3:release=80:level=false:latency=1,asetnsamples=64,${gate(HOLES, EXTRA)},asplit=2[r][ro];[b0][sc2]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=200:makeup=1,asetnsamples=64,${gate(HOLES_BD, EXTRA)},asplit=2[b][bo]` +
    `;[v][q][r][b]amix=inputs=4:normalize=0,highpass=f=40,atrim=0:${DUR.toFixed(3)}[out];[ro][bo]amix=inputs=2:normalize=0,highpass=f=40,atrim=0:${DUR.toFixed(3)}[rest];[qo]atrim=0:${DUR.toFixed(3)}[near]`;
  ff(...ins, "-filter_complex", graph, "-map", "[out]", ...O, pre, "-map", "[rest]", ...O, rest, "-map", "[near]", ...O, near_);
};
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const margins = () => {      // every line: the voice over everything else, 1-4 kHz
  const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], xr = pcm(rest, bp), xn = pcm(near_, bp), xm = pcm(pre, bp), other = xr.map((v, i) => v + (xn[i] || 0)), out = {};
  for (const id of ORDER) { const voiced = TJ.lines[id].voiced; const e = (x) => { let s = 0, n = 0; for (const [a, b] of voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); }; out[id] = +(e(xm.map((v, i) => v - (other[i] || 0))) - e(other)).toFixed(1); }
  return out;
};
let extra = {}, mg = null;
for (let pass = 0; pass < 4; pass++) {
  build(extra); mg = margins(); const low = Object.entries(mg).filter(([, v]) => v < 6.4); if (!low.length || pass === 3) break;
  for (const [id, v] of low) extra[id] = Math.min(12, (extra[id] ?? 0) + (6.8 - v)); console.log(`pass ${pass}: under 6.4 dB:`, low.map(([i, v]) => `${i} ${v}`).join(" "), "-> extra dip", JSON.stringify(extra));
}
let gain = -14 - loud(pre).I, m = null;
for (let p = 0; p < 6; p++) { ff("-i", pre, "-af", `volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.79:attack=2:release=60:level=false,aresample=44100`, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", mixPath); m = loud(mixPath); if (Math.abs(m.I + 14) < 0.2 && m.TP <= -1.5) break; gain += -14 - m.I - (m.TP > -1.5 ? 0.3 : 0); }
const table = rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => `${r[1].padStart(13)}  ${r[0].padEnd(24)} ${r[2]}`).join("\n");
const report = [table, ""], say = (...a) => { const s = a.join(" "); console.log(s); report.push(s); };
if (process.env.TABLE) console.log(table);
say("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB`);
say("silent inputs:", [...silent].join(" ") || "none", "| missing voices:", Object.keys(TJ.lines).filter((i) => !LINE[i]).join(" ") || "none", "| draft (guessed) lines in timing:", (TJ.draft || []).join(" ") || "none");

// ---- checks
const fm = pcm(mixPath), rf = pcm(rest), nf = pcm(near_);
say("line: voice over everything else (1-4 kHz, dB):", Object.entries(mg).map(([i, v]) => `${i} ${v}`).join("  "));
say("under 6 dB:", Object.entries(mg).filter(([, v]) => v < 6).map(([i]) => i).join(" ") || "none");
say("per shot rms/peak:", TJ.shots.map((s) => `${s.shot}:${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)}`).join("  "));
const nb = pcm(near_, ["-af", "highpass=f=60"], 44100), onset = (t) => { const top = lin(pk(nb, t, t + 0.12, 44100)), th = 0.12 * top; let i = Math.round((t - 0.03) * 44100); while (i < (t + 0.1) * 44100 && Math.abs(nb[Math.max(0, i)] || 0) < th) i++; return Math.round((i / 44100 - t) * 1000); };
const kn = KEY.map(([g, t]) => [g, +t.toFixed(3), onset(t), (pk(nf, t, t + 0.4) + gain).toFixed(1)]);
say("onset ms (peak dB):", kn.map((x) => `${x[0]}@${x[1]}: ${x[2]} (${x[3]})`).join("  "));
say("over 20 ms:", kn.filter((x) => Math.abs(x[2]) > 20).map((x) => x[0] + "@" + x[1]).join(" ") || "none");
for (const [n, t] of [["cutoff", CUT], ["knife7", m1("knife7")], ["black", BLACK]]) say(`${n}@${t}: music + beds 40 ms before ${n === "knife7" || n === "cutoff" || n === "black" ? (rms(rf, t - 0.05, t - 0.01) + gain).toFixed(0) : ""} dB, from +20 ms ${t + 0.04 < DUR ? (rms(rf, t + 0.02, Math.min(DUR, t + 0.3)) + gain).toFixed(0) : "-"} dB`);
say("silences (all but voices, dB):", [[m1("knife7") + 0.05, m1("knife7") + 0.5, "7 before crumb"], [QUIET + 0.95, m1("cough") - 0.02, "20"], [CLINK + 0.82, CLINK + 0.92, "after CLINK"], [BLACK + 0.03, DUR, "black"]].filter(([a, b]) => b - a > 0.02).map(([a, b, n]) => { const e = Math.max(rms(rf, a, b), rms(nf, a, b)) + gain; return `${n} ${a.toFixed(2)}-${b.toFixed(2)}: ${e.toFixed(0)}`; }).join(" | "));
writeFileSync(D + "sound/mix-table.txt", report.join("\n") + "\n");
