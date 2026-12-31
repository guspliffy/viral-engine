// Sound mix for The bowl of rings: voices + score (sound/score.py) + THE CLINK / THE SCREAM (sound/cuts.py) + real effects -> mix at the board's 1x clock.
//   python3 storyboards/series/legend/bowl-of-rings/make-timing.py && python3 storyboards/series/legend/bowl-of-rings/sound/score.py && node storyboards/series/legend/bowl-of-rings/bowl-mix.mjs [out.wav]
// Nothing here is a typed board time: shots, words and voEnd come from timing.json, the moments that picture and sound share from its marks. A missing voice take (L16, L20 until the story thread has them) is skipped with a warning.
// Four buses: VOICES | NEAR (the clinks, the KNOCKs, the CLICK, the scream, the tiny sounds inside a silence: no hole, no score ducking) | the rest (score + spot effects: steps back under every line, has real HOLES) | BEDS (rain, room, wind, candle, cricket).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness, all measured. Files come through shelf() or are this film's own cuts (sound/fx, sound/cuts.py). Recordings: CC0 only: 400115 coin falling in a ceramic jar (shnur_, CC0), 393911 coin dropped on a pile of coins (Pogmog, CC0),
// 362761 coin spinning on a ceramic plate (tec studios, CC0), 395736 terror scream (Splushionsindasky, CC0); the rest is our own CC0 shelf (assets/sfx). Instruments: VSCO 2 CE + VCSL, CC0.
import { readFileSync, mkdirSync, existsSync, writeFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), SC = JSON.parse(readFileSync(D + "sound/score.json", "utf8"));
const [mixPath = "/mnt/project-files/videos/folklore-legend/succubus-house/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = "out/legend-br/mix", VO = "out/legend-br/vo"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const A = (v) => (Array.isArray(v) ? v : [v]), MK = {}; for (const [k, v] of Object.entries(TJ.marks)) MK[k] = A(v);
const m1 = (k, s = 0, i = 0) => { if (!MK[k]) throw new Error(`no mark ${k}`); return MK[k][i] + s; };
const VS = (id, s = 0) => TJ.lines[id].words[0][1] + s, VE = (id, s = 0) => TJ.lines[id].voEnd + s, WD = (id, k, s = 0) => TJ.lines[id].words[Math.min(k, TJ.lines[id].words.length - 1)][1] + s;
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

// ---- voices. N narrator, W Caterina / the young one, M Matteo, F the friar. L03, L09, L10 from inside / outside a door (short stone room); L22 behind wood, every word clear; L15 dry, near, kind
const NEARV = "equalizer=f=190:t=q:w=0.9:g=3,equalizer=f=4800:t=q:w=0.8:g=1.5,";
const VOX = { N: [0, ""], W: [0.5, ""], M: [0.5, ""], F: [0.5, ""], L03: [0, "lowpass=f=5200," + STONE], L09: [0.5, "lowpass=f=5600," + STONE], L10: [0.5, "lowpass=f=5600," + STONE], L22: [1.2, "lowpass=f=3300,equalizer=f=2300:t=q:w=1:g=3," + STONE.replace("0.8:0.78", "0.6:0.6")], L15: [1.5, NEARV] };
for (const id of ORDER) {
  const p = `${VO}/${id}.wav`, [db, ex] = VOX[id] ?? VOX[LINE[id].spk];
  const m = level(p, `highpass=f=80,${ex}silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,`);
  add(p, LINE[id].at, `highpass=f=80,${ex}volume=${(-19.5 + db - m.mean).toFixed(2)}dB,alimiter=limit=0.9:level=false`);
}
const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).sort((a, b) => a[0] - b[0]).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);

// ---- NEAR: THE CLINK (the film's sound: always the same file), the CLICK, the scream, the KNOCKs
BUS = "nr";
const FX = (n) => `${D}sound/fx/${n}.ogg`, KEY = [];
const hit = (n, t, db, { pre = "", len = 0, tag = "", fo = 0.05 } = {}) => { const m = level(FX(n), pre); add(FX(n), t - 0.001, `${pre}${len ? `atrim=0:${len},afade=t=out:st=${(len - fo).toFixed(3)}:d=${fo},` : ""}volume=${(db - m.peak).toFixed(2)}dB`); if (tag) KEY.push([tag, t]); rows.push([`NEAR ${n}`, t.toFixed(3), `${db}`]); };
const CK = MK.clink;
hit("clink", CK[0], -4, { tag: "clink" });                                                      // 1: alone
CK.slice(1, 4).forEach((t, i) => hit("clink", t, [-9, -12.5, -16][i], { pre: FAR + "volume=1," , tag: "clink" }));   // 27: farther, with room, softer each time
hit("clink", CK[4], -4, { tag: "clink", len: 0.5, fo: 0.2 });                                    // 33: the same clink ...
const spinAt = DUR - 0.04 - 1.5; hit("spin-long", spinAt, -9, { fo: 0.004 });        // ... then it spins out for 1.5 s, dead stop at the end
hit("spin-short", m1("spin", 0, 1) - 1.2, -14, { pre: LP(6500), fo: 0.004 });                  // 2: a shorter spin, dead stop at the mark
hit("scream", m1("scream"), -1.5, { tag: "scream" });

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
// small helpers
const cloth = (t, db, k = 0, len = 0.5, near = false) => one(["vl-cloth-throw", "iz-cloth", "dr-cloth-rasp", "mp-rustle", "bb-cloth"][k % 5], t, db, len, { take: k >> 1, on: true, fi: 0.02, pre: "highpass=f=180,", near });
const breath = (id, take, t, db, len, pre = "", near = false) => one(id, t, db, len, { take, on: true, pre: "highpass=f=200," + pre, fi: 0.03, near });
const rattle = (t, db, k = 0, len = 0.5, near = false) => one("pearls-rattle", t, db, len, { take: k % 4, near, fo: 0.15 });
let st = 0; const step = (t, db, pre = "", near = false) => one("gh-wetstep", t, db, 0.3, { take: st++ % 8, pre, near, fo: 0.1 });
const bare = (t, db, k = 0, near = false, pre = "") => one("iz-barestep", t, db, 0.4, { take: k % 3, near, pre });
const hiss = (t, db, len, k = 0, near = false) => { one("sizzle", t, db, len, { on: true, pre: "highpass=f=700,", fi: 0.01, near, fo: len * 0.5 }); one("hiss-mouth", t, db - 3, Math.min(len, 0.55), { take: k % 3, on: true, near, pre: "highpass=f=900,", fo: 0.2 }); };

// ==== beds. Rain on stone and roof (1-6, 22-25); DEAD STILL behind the bowl (7-21): only a dry stone room; wind and far bells (26, 27); night, a cricket (28-32)
const RS = [["gh-rain", 0], ["gh-rain", 1], ["gh-rain", 2]], RR = [["rain-attic", 0], ["rain-window", 0]], ROOM = [["hk-room", 0], ["hk-room", 1], ["hk-room", 2]];
const rain = (a, b, db, o = {}) => { bed(RS, a, b, db, { pre: "highpass=f=200,", ...o }); bed(RR, a, b, db - 4, { pre: "highpass=f=250,lowpass=f=7000,", ...o }); };
rain(S(2, 0.0), S(3, -0.1), -39, { fi: 0.9, fo: 0.4 }); rain(S(3, -0.1), E(4, 0.1), -34, { fi: 0.4, fo: 0.5 }); rain(E(4, 0.1), E(6), -38, { fi: 0.5, fo: 0.3 });
bed(ROOM, S(7), E(21), -49, { pre: "highpass=f=90,", fi: 0.4, fo: 0.05 });
bed([["torch-flame", 0]], mk6(), E(6), -47, { pre: "highpass=f=150,lowpass=f=5000,", fi: 0.3, fo: 0.3 }); bed([["torch-flame", 0]], S(13, 0.1), E(18), -48, { pre: "highpass=f=150,lowpass=f=5000,", fi: 0.6, fo: 0.02 });
function mk6() { return m1("pull6"); }
rain(S(22), E(25), -36, { fi: 0.12, fo: 0.9 });
bed([["bs-wind", 0], ["winter-wind", 0]], S(26), E(27), -42, { pre: "highpass=f=120,lowpass=f=1800,", fi: 0.8, fo: 0.6 });
bed([["bells-church", 0]], S(27, 0.1), E(27), -46, { pre: "highpass=f=250,lowpass=f=2400,", fi: 0.8, fo: 0.5 });
bed([["torch-flame", 0]], S(28), E(28), -49, { pre: "highpass=f=150,lowpass=f=4500,", fi: 0.5, fo: 0.2 }); bed([["iz-nightwind", 0]], S(28), S(33), -49, { pre: "highpass=f=120,lowpass=f=1300,", fi: 0.5, fo: 0.02 });
bed([["iz-cricket", 0]], S(28, 0.5), m1("open31"), -50, { pre: "highpass=f=700,lowpass=f=5000,", fi: 0.6, fo: 0.3 }); bed([["iz-cricket", 0], ["crickets-one", 0]], m1("open31"), S(33), -43, { pre: "highpass=f=500,", fi: 0.8, fo: 0.02 });

// ==== 2: his boots step over the threshold into the dark; the ring spins (NEAR above)
step(m1("boots", 0, 0), -16); step(m1("boots", 0, 1), -20, LP(2600));
// ==== 3: she runs in out of the rain: mud, then stone; her breath; the hand digs in the rings
{ const a = m1("run3"), z = m1("digIn"), sw = a + (z - a) * 0.45;
  for (let t = a, i = 0; t < sw; t += [0.27, 0.25, 0.28][i % 3], i++) one("steps-mud", t, -17 - (i % 2), 0.3, { take: i % 2, on: false, fo: 0.1, pre: "" });
  one("lt-run-mud", a, -22, sw - a, { on: true, fi: 0.1, fo: 0.2 });
  for (let t = sw, i = 0; t < z - 0.1; t += [0.26, 0.24, 0.27][i % 3], i++) step(t, -15 - (i % 2));
  breath("breath-panic", 0, a + 0.1, -22, z - a - 0.1, "", false); cloth(a + 0.3, -26, 1, 0.6); cloth(z - 0.4, -24, 3, 0.4);
  rattle(z, -13, 0, 0.7); one("coin-jar", z + 0.12, -25, 0.3, { take: 1 });
  const [c0, c1] = [m1("creep", 0, 0), m1("creep", 0, 1)]; for (let t = c0, i = 0; t < c1 - 0.05; t += 0.19 + 0.03 * (i % 2), i++) cut("pearls-rattle", 0, [0.14, 0.35, 0.6, 0.8][i % 4], t, -33 + (i % 2), 0.1, "highpass=f=1500,", 0.05, 0.004, true); }
// ==== 4: she lifts her hand out of the rings; the fingers touch them and jerk back, smoking
rattle(m1("lift4"), -17, 1, 0.6); cloth(m1("lift4"), -26, 2, 0.4); cut("pearls-rattle", 0, 0.14, m1("touch4"), -22, 0.12, "highpass=f=1500,", 0.05, 0.004, true); hiss(m1("jerk4") - 0.02, -10, 1.0, 0, true); breath("gasp", 0, m1("jerk4") + 0.15, -20, 0.4);
// ==== 5: her face; the voice inside; her hand to her throat
cloth(m1("throat"), -27, 0, 0.4); breath("breath-scared", 0, VE("L03", 0.06), -26, 1.0); breath("breath-scared", 1, VE("L04", 0.0), -25, 0.8);
// ==== 6: the friar pulls her back by the arm; his candle; the light on the ring
cloth(m1("pull6"), -15, 0, 0.5); step(m1("pull6") + 0.1, -22); one("match-candle", m1("pull6") - 0.05, -30, 0.7, { on: true, fo: 0.3 }); breath("breath-scared", 1, m1("pull6") + 0.4, -26, 0.9);
// ==== 7: a pale woman turns her head in every niche: a whisper of cloth for each heads7
MK.heads7.forEach((t, i) => { one(["iz-robe", "dr-cloth-rasp", "iz-cloth", "iz-robe", "dr-cloth-rasp"][i], t, -26 + (i % 2), 0.7, { take: i % 3, on: true, fi: 0.05, pre: "highpass=f=500,", fo: 0.3 }); });
// ==== 8: she tears loose and steps over the bowl; it rocks, the rings rattle; the friar catches it
cloth(m1("tear8"), -15, 1, 0.5); step(m1("step8"), -14); one("bowl-scrape", m1("rock8"), -13, 0.7, { take: 1 }); rattle(m1("rock8"), -9, 2, 0.9); rattle(m1("rock8") + 0.3, -15, 3, 0.5);
rattle(m1("catch8"), -17, 1, 0.5); one("iz-handlaid", m1("catch8") + 0.02, -17, 0.4, { take: 0 }); one("bowl-scrape", m1("catch8") + 0.1, -22, 0.4, { take: 2 }); breath("breath-heavy", 0, m1("look8"), -25, 0.4);
// ==== 9: the old man smiles at nobody; she lifts his chin; she knows the coat
breath("sigh-man", 1, S(9, 0.3), -29, 1.4, rate(0.85)); breath("sigh-man", 2, S(9, 2.4), -29, 1.4, rate(0.85)); one("iz-handlaid", m1("chin9"), -17, 0.4, { take: 1 }); cloth(m1("chin9"), -24, 2, 0.5); cloth(m1("stroke9"), -22, 1, 0.8);
// ==== 10-11: the pale woman leans out; a hand held out; her own ring comes near and burns
cloth(S(10, 0.1), -23, 4, 0.5); cloth(m1("hand11"), -22, 3, 0.5); hiss(m1("burn11"), -11, 1.1, 1, false); breath("gasp", 1, m1("burn11") + 0.1, -18, 0.4);
// ==== 12: she runs; everything stops with the voices, her steps go on in the silence
{ const a = S(12), z = E(12, -0.1); let i = 0; for (let t = a + 0.1; t < z; t += [0.24, 0.26, 0.25][i % 3], i++) step(t, -15 - (i % 2) - (t > m1("stop12") ? 2 : 0), "", t > m1("stop12"));
  breath("breath-panic", 1, a, -22, m1("stop12") - a, ""); breath("breath-panic", 0, m1("stop12") + 0.1, -24, z - m1("stop12") - 0.1, "", true); cloth(m1("cloth12"), -22, 4, 0.5); }
// ==== 13: the curtain flies aside; the two Caterinas
{ const t = m1("curtain"); one("cloth-flap", t, -8, 0.7, { on: true, pre: "highpass=f=200," }); cloth(t, -14, 2, 0.5); one("hs-shoji-slide", t - 0.03, -26, 0.5, { take: 0, on: true, pre: HP }); breath("gasp", 2, t + 0.25, -20, 0.5); cloth(m1("smile13"), -28, 1, 0.5); }
// ==== 14-16: the young hand strokes his hair (a dry, tender stroking); his fist; she fights to open it
MK.stroke.forEach((t, i) => { one(["iz-hairfinger", "dr-hair-hiss", "lt-hair", "iz-hairfinger", "dr-hair-hiss"][i], t, -21 - (i % 2), 1.0, { take: i % 4, on: true, fi: 0.05, fo: 0.3, pre: "highpass=f=400," }); });
one("s2-ring", m1("offer15"), -28, 0.7, { take: 1, on: true, pre: "highpass=f=1200,", fo: 0.4 }); one("iz-knuckle", m1("fist15"), -19, 0.15, { take: 2 }); cloth(m1("fist15"), -24, 2, 0.4);
MK.pry16.forEach((t, i) => { one("hands-rub-real", t, -20, 0.8, { take: i % 2, on: true, fi: 0.04, fo: 0.3, pre: "highpass=f=300," }); one("iz-knuckle", t + 0.18, -22 + i, 0.15, { take: i + 3 }); cloth(t, -23, 3 + i, 0.5); breath("breath-heavy", i % 2, t + 0.3, -26, 0.4); });
// ==== 17-18: she kneels; the fist opens; the ring goes on; the CLICK; a real silence of .8 s
one("s2-skirt", m1("kneel17"), -15, 0.5, { take: 1 }); one("hs-knee-creak", m1("kneel17") + 0.05, -22, 0.6, { take: 0 }); cloth(m1("kneel17"), -20, 2, 0.5); breath("sigh-man", 0, m1("look18"), -30, 1.2, rate(0.8)); one("iz-nailskin", m1("open18") - 0.2, -27, 0.5, { take: 1, on: true, fo: 0.2, pre: "highpass=f=700," });
one("dr-keyhole-click", m1("CLICK"), -9, 0.3, { take: 2, near: true, pre: "highpass=f=1500," + rate(1.25), fo: 0.12 }); KEY.push(["CLICK", m1("CLICK")]);
// ==== 19: the young hand smokes (after the silence); the smile tears open; the SCREAM (NEAR, above), cut dead
{ const t = Math.max(m1("smoke19"), m1("CLICK") + 0.82); hiss(t, -17, 0.9, 2, true); cloth(m1("lookUp19"), -23, 2, 0.6); one("cloth-tear", m1("tear19"), -23, 0.55, { on: true, fi: 0.15, fo: 0.05, pre: "highpass=f=400," }); one("kr-roar", m1("scream") - 0.01, -11, 0.85, { take: 1, on: true, pre: rate(0.9), fo: 0.02, near: true, stop: m1("scream") + 0.87 }); }
// ==== 20-21: the hem of hair on stone (a broom, slow); many hands on cloth and stone; dragging feet
one("broom-sweep", S(20, 0.15), -22, 0.7, { on: true, pre: rate(0.7) + "lowpass=f=3500,", fi: 0.05, fo: 0.2 }); one("broom-sweep", S(20, 0.15) + 1.1, -22, 1.5, { on: true, pre: rate(0.62) + "lowpass=f=3500,", fi: 0.05, fo: 0.3 }); one("broom-sweep", VE("L15", 0.1), -21, 0.5, { on: true, pre: rate(0.7), fi: 0.05, fo: 0.2 });
one("iz-handsfeet", S(21), -22, E(21) - S(21), { take: 0, on: true, fi: 0.1, fo: 0.1, pre: "highpass=f=200," });
MK.drag21.forEach((t, i) => { one("foot-drag", t, -12, 0.45, { take: 0, pre: rate(0.9) }); cloth(t, -14, i, 0.5); one("broom-sweep", t + 0.02, -18, 0.4, { on: true, pre: rate(0.75), fi: 0.03 }); step(t + 0.25, -17, "", false); });
breath("breath-panic", 1, S(21, 0.05), -17, 2.3);
// ==== 22: she kneels and takes the bowl in both arms: the rings rattle; behind her the first woman steps out of her niche
step(m1("back22"), -26, LP(3000)); breath("breath-heavy", 1, S(22, 0.3), -26, 1.6); one("hs-knee-creak", m1("kneel22"), -21, 0.6, { take: 2 }); cloth(m1("kneel22"), -19, 1, 0.5);
rattle(m1("lift22"), -9, 2, 1.0); one("bowl-scrape", m1("lift22") + 0.05, -17, 0.8, { take: 3 }); bare(m1("out22") + 0.05, -26, 0, false, LP(2500)); cloth(m1("out22"), -29, 2, 0.5);
// ==== 23-24: the friar on his knees; a pale foot feels over the stone; it steps down beside his hand (NEAR: inside the silence)
one("hs-knee-creak", S(23, 0.1), -26, 0.6, { take: 1, near: true }); bare(m1("foot24", 0, 0), -21, 0, true); bare(m1("foot24", 0, 1), -20, 1, true); one("iz-stonethud", m1("step24"), -22, 0.8, { take: 0, near: true, pre: "highpass=f=90,lowpass=f=1600," }); bare(m1("step24"), -14, 2, true);
// ==== 25: a hand on his shoulder, then another, then many; his hair goes white
MK.hands25.forEach((t, i) => { one("iz-handlaid", t, -16 - (i > 1 ? 1 : 0), 0.4, { take: i % 2 }); cloth(t, -21, i, 0.5); });
one("dr-hair-hiss", m1("white25", 0, 0), -26, m1("white25", 0, 1) - m1("white25", 0, 0), { take: 1, on: true, fi: 0.2, fo: 0.3, pre: "highpass=f=500," }); breath("sigh-man", 2, S(25, 0.2), -28, 1.2, rate(0.8));
// ==== 26: wind; many bare feet in wet mud going away; a bell of a city far away
{ const a = S(26, 0.3), z = E(26, -0.3); let i = 0; for (let t = a; t < z; t += 0.21 + 0.03 * (i % 3), i++) { const u = (t - a) / (z - a); if (i % 2 === 0) one("steps-mud", t, -23 - 7 * u, 0.3, { take: i % 2, pre: LP(Math.round(5000 - 3000 * u)), fo: 0.1 }); else bare(t, -26 - 7 * u, i, false, LP(Math.round(4000 - 2000 * u))); }
  one("iz-handsfeet", a, -26, z - a, { take: 1, on: true, fi: 0.5, fo: 1.5, pre: "highpass=f=250,lowpass=f=3000," }); one("kr-church-bell", S(26, 4.4), -29, 3.5, { take: 1, on: true, pre: LP(2600) + FAR, fo: 1.5 }); one("kr-church-bell", S(27, 0.6), -33, 3.0, { take: 3, on: true, pre: LP(2200) + FAR, fo: 1.2 }); }
// ==== 28: the old man breathes in his sleep; his thumb pushes at the ring; she pushes it back; candle
for (let t = S(28, 0.2), i = 0; t < E(28, -0.5); t += 2.35 + 0.15 * (i % 2), i++) one("s2-sleep", t, -30, 2.2, { take: i % 3, on: true, fi: 0.1, fo: 0.4, pre: "highpass=f=200," + rate(0.78) });
MK.thumb28.forEach((t, i) => { one("iz-nailskin", t, -27, 0.4, { take: 3, on: true, pre: "highpass=f=900,", fo: 0.15 }); cloth(t, -26, i + 1, 0.4); }); one("iz-handlaid", m1("pushRing"), -19, 0.4, { take: 0 }); cut("pearls-rattle", 0, 0.14, m1("pushRing") + 0.05, -28, 0.1, "highpass=f=2000,", 0.05);
// ==== 29: KNOCK x3 on heavy wood, real, near; the rings in the bowl tremble with it; she throws herself over his hand
MK.KNOCK.forEach((t, i) => { one("bs-knock", t, -3, 0.45, { take: i, near: true, fo: 0.15 }); KEY.push(["KNOCK", t]); cut("pearls-rattle", i, 0.14 + 0.05 * i, t + 0.03, -21 + i, 0.45, "highpass=f=1200,", 0.2); });
cloth(m1("cover29"), -12, 2, 0.6, true); one("s2-skirt", m1("cover29") + 0.02, -17, 0.4, { take: 2, near: true }); breath("gasp", 0, m1("cover29") + 0.1, -20, 0.4, "", true);
// ==== 30-31: her head comes up; the door on old hinges; the young man's hand held out
cloth(S(30, 0.2), -26, 3, 0.5); one("vl-door-creak", m1("open31"), -16, 3.3, { take: 0, on: true, fi: 0.05, fo: 0.7, pre: rate(0.82) }); one("wood-door-creak", m1("open31") + 0.3, -24, 2.5, { take: 1, on: true, fi: 0.1, fo: 0.8 }); cloth(m1("hand31"), -26, 1, 0.5);
// ==== 32: his bare feet; she looks; her thumb and finger turn the ring up to the knuckle
bare(m1("feet32"), -24, 1, false); one("iz-handrub", m1("turn32", 0, 0), -25, m1("turn32", 0, 1) - m1("turn32", 0, 0) - 0.1, { take: 0, on: true, fi: 0.3, fo: 0.4, pre: "highpass=f=700," }); breath("breath-scared", 1, m1("old32"), -28, 1.2);

// ---- the holes: spot effects and music are gone (NEAR and the voices are not touched)
const HOLES = [
  [m1("stop12") + 0.02, WD("L11", 13, -0.06)],                                       // 12: all stops (the one lute note follows)
  [m1("CLICK") + 0.012, m1("CLICK") + 0.8],                                          // 18: real silence
  [m1("scream") + 0.87, S(20, 0.05)],                                                // 19: the scream is cut dead
  [VS("L15", -0.12), VE("L15", 0.02)],                                               // 20: nothing but the voice
  [m1("no23"), S(25, -0.05)],                                                        // 23-24: everything stopped
  [S(33), DUR]].filter(([a, b]) => b - a > 0.02);
const HOLES_BD = [[m1("CLICK") + 0.012, m1("CLICK") + 0.8], [S(33), DUR]];

// ---- mix, master
const k = ins.length / 2, pre = `${TMP}/pre.wav`, rest = `${TMP}/rest.wav`, near = `${TMP}/near.wav`;
const mixbus = (b, o) => { const a = bus.map((v, i) => (v === b ? `[a${i}]` : "")).filter(Boolean); return a.join("") + `amix=inputs=${a.length}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(3)}${o}`; };
const gate = (H, EX = []) => `volume='${[...H.map(([a, b]) => `(1-min(clip((t-${a.toFixed(3)})/0.012,0,1),clip((${b.toFixed(3)}-t)/0.012,0,1)))`), ...EX].join("*") || "1"}':eval=frame`;
const NDIP = { L15: 8 }, NG = `volume='${speech.map(([a, b]) => { const id = ORDER.find((i) => LINE[i].end >= a && LINE[i].at <= b), d = NDIP[id] ?? 5; return `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(a - 0.02).toFixed(2)})/0.08,0,1),clip((${(b + 0.12).toFixed(2)}-t)/0.12,0,1)))`; }).join("*")}':eval=frame`;
const O = ["-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le"];
const build = (extra) => {
  const EXTRA = Object.entries(extra).map(([id, d]) => { const l = LINE[id]; return `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(l.at - 0.14).toFixed(2)})/0.12,0,1),clip((${(l.end + 0.2).toFixed(2)}-t)/0.2,0,1)))`; });
  const graph = f.join(";") + ";" + mixbus("vo", ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,asplit=3[v][sc][sc2]") + ";" + mixbus("nr", `,asetnsamples=64,${NG},asplit=2[q][qo]`) + ";" + mixbus("re", "[r0]") + ";" + mixbus("bd", "[b0]") +
    `;[r0][sc]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=200:makeup=1,alimiter=limit=0.5:attack=3:release=80:level=false:latency=1,asetnsamples=64,${gate(HOLES, EXTRA)},asplit=2[r][ro];[b0][sc2]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=200:makeup=1,asetnsamples=64,${gate(HOLES_BD, EXTRA)},asplit=2[b][bo]` +
    `;[v][q][r][b]amix=inputs=4:normalize=0,highpass=f=40,atrim=0:${DUR.toFixed(3)}[out];[ro][bo]amix=inputs=2:normalize=0,highpass=f=40,atrim=0:${DUR.toFixed(3)}[rest];[qo]atrim=0:${DUR.toFixed(3)}[near]`;
  ff(...ins, "-filter_complex", graph, "-map", "[out]", ...O, pre, "-map", "[rest]", ...O, rest, "-map", "[near]", ...O, near);
};
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const margins = () => {      // every line: the voice over everything else, 1-4 kHz
  const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], xr = pcm(rest, bp), xn = pcm(near, bp), xm = pcm(pre, bp), other = xr.map((v, i) => v + (xn[i] || 0)), out = {};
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
const table = rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => `${r[1].padStart(13)}  ${r[0].padEnd(24)} ${r[2]}`).join("\n"); writeFileSync(D + "sound/mix-table.txt", table + "\n");
if (process.env.TABLE) console.log(table);
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| loops: none | missing voices:", Object.keys(TJ.lines).filter((i) => !LINE[i]).join(" ") || "none");

// ---- checks
const fm = pcm(mixPath), rf = pcm(rest), nf = pcm(near);
console.log("line: voice over everything else (1-4 kHz, dB):", Object.entries(mg).map(([i, v]) => `${i} ${v}`).join("  "));
console.log("under 6 dB:", Object.entries(mg).filter(([, v]) => v < 6).map(([i]) => i).join(" ") || "none");
console.log("per shot rms/peak:", TJ.shots.map((s) => `${s.shot}:${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)}`).join("  "));
console.log("rest only per shot rms/peak:", TJ.shots.map((s) => `${s.shot}:${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)}`).join("  "));
const nb = pcm(near, ["-af", "highpass=f=60"], 44100), onset = (t) => { const top = lin(pk(nb, t, t + 0.12, 44100)), th = 0.12 * top; let i = Math.round((t - 0.03) * 44100); while (i < (t + 0.1) * 44100 && Math.abs(nb[Math.max(0, i)] || 0) < th) i++; return Math.round((i / 44100 - t) * 1000); };
const kn = KEY.map(([g, t]) => [g, +t.toFixed(3), onset(t), (pk(nf, t, t + 0.4) + gain).toFixed(1)]);
console.log("onset ms (peak dB):", kn.map((x) => `${x[0]}@${x[1]}: ${x[2]} (${x[3]})`).join("  "));
console.log("over 20 ms:", kn.filter((x) => Math.abs(x[2]) > 20).map((x) => x[0] + "@" + x[1]).join(" ") || "none");
console.log("silences (rest+near, dB):", [[m1("CLICK") + 0.05, m1("CLICK") + 0.78, "after CLICK"], [m1("scream") + 0.9, S(20, 0.1), "after scream"], [VS("L15", -0.05), VE("L15"), "L15 rest"], [S(33, 0.02), CK[4] - 0.02, "33 before clink"]].map(([a, b, n]) => `${n} ${a.toFixed(2)}-${b.toFixed(2)}: rest ${(rms(rf, a, b) + gain).toFixed(0)} near ${(rms(nf, a, b) + gain).toFixed(0)}`).join(" | "));
console.log("end: last 0.1 s mix rms", rms(fm, DUR - 0.1, DUR).toFixed(0), "dB");
