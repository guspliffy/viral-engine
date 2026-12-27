// Sound mix for Pesta, the plague child: voices + score (sound/score.py) + real effects -> mix at the board's 1x clock.
//   python3 storyboards/series/legend/plague-child/make-timing.py && python3 storyboards/series/legend/plague-child/sound/score.py && node storyboards/series/legend/plague-child/pesta-mix.mjs [out.wav]
// Nothing here is a typed board time: shots, words and voEnd come from timing.json, the moments that picture and sound share from its marks. A missing voice take is skipped with a warning.
// THE IDEA: HER WORDS MAKE OTHER SOUNDS STOP. Six CUTS (the girl's "Shall I" in shots 1, 9, 12, 18, 25, 34): wind, fire, pot, spoon, music are gone 50 ms before her first word and come back after the answer; the
//   twig creaks, the knocks, the slam and the other NEAR sounds are not touched. Silence zones: 21-23 (see21 to shot 24), after jump26, 30-31 (all but the scrape).
// Buses: VOICES | NEAR (the sounds that must live inside a silence: twigs, SWISH, KNOCK, slam, bolt, drum, gulp, scrape; ducked a little under a line) | SCORE (steps back under every line; cut only at the six CUTS) | BEDS + spot effects (wind, fire, pot, cloth, steps: sidechained, gated by every hole).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness, all measured. Files come through shelf() (real recordings, CC0 / our own CC0 shelf, assets/sfx). Instruments: VSCO 2 CE + VCSL, CC0.
import { readFileSync, mkdirSync, existsSync, writeFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), SC = JSON.parse(readFileSync(D + "sound/score.json", "utf8"));
const [mixPath = "/mnt/project-files/videos/folklore-legend/pesta/new-story-2026-12-27/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = "out/legend-pc/mix", VO = "out/legend-pc/vo"; mkdirSync(TMP, { recursive: true });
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

// ---- voices. N narrator (dry), G the girl (always dry and near, wherever she stands), M Mom and E Elsa (a small wooden room). L06 from inside the door; L31 quiet but full, never a whisper
const NEARV = "equalizer=f=190:t=q:w=0.9:g=3,equalizer=f=4800:t=q:w=0.8:g=1.5,", WOOD = "aecho=0.8:0.6:9|17|27:0.2|0.12|0.07,";
const VOX = { N: [0, ""], A: [0.3, ""], G: [0.8, NEARV], M: [0.3, WOOD], E: [0.3, WOOD], L06: [0.5, "lowpass=f=3700,equalizer=f=2400:t=q:w=1:g=2," + WOOD + WOOD], L31: [-2.0, NEARV + WOOD] };
add(D + "sound/score.ogg", 0, "volume=0");   // anchor: a silent input that starts at 0 and runs to the end, so no bus ever starts late (amix drops the leading silence of a bus whose first sound is late)
for (const id of ORDER) {
  const p = `${VO}/${id}.wav`, [db, ex] = VOX[id] ?? VOX[LINE[id].spk];
  const m = level(p, `highpass=f=80,${ex}silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,`);
  add(p, LINE[id].at, `highpass=f=80,${ex}volume=${(-19.5 + db - m.mean).toFixed(2)}dB,alimiter=limit=0.9:level=false`);
}
const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).sort((a, b) => a[0] - b[0]).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const KEY = [];
// ---- the score, already on the board clock; steps back under every line; cut only at the six CUTS (its own silences are built into score.py)
BUS = process.env.ONLY === "fx" ? "off" : "re";
const under = (dip) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => `min(clip((t-${(a - 0.14).toFixed(2)})/0.12,0,1),clip((${(b + 0.22).toFixed(2)}-t)/0.2,0,1))`).join("+")}))`;
add(D + "sound/score.ogg", 0, `volume='${(1 / SC.scale).toFixed(4)}*${under(6)}':eval=frame`);
BUS = "nr"; add(D + "sound/score.ogg", 0, "volume=0");
BUS = process.env.ONLY === "music" ? "off" : "bd";
const FX = (n) => D + `sound/fx/${n}.ogg`;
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
// ==== small helpers of this film
const CLO = ["iz-cloth", "bb-cloth", "iz-robe", "dr-cloth-rasp"], TW = [["lt-joints", 0], ["re-bamboo-creak", 4], ["lt-root-creak", 0], ["re-bamboo-creak", 0], ["s2-neck", 0], ["re-bamboo-creak", 2], ["tk-tik", 0], ["lt-root-creak", 1]];
const cl = (t, db, k = 0, len = 0.5, near = false) => one(CLO[k % 4], t, db, len, { take: k >> 2, on: true, fi: 0.02, pre: "highpass=f=180,", near });
const twig = (t, db, k = 0, len = 1.0) => { const [id, take] = TW[k % TW.length]; one(id, t, db, len, { take, on: true, fi: 0.02, fo: Math.min(0.3, len / 2), near: true }); };   // dry wood, creaks like finger joints: always NEAR, alive inside every silence
const hand = (t, db, near = true) => one("iz-handlaid", t, db, 0.3, { take: 0, near });
const swish = (t, k) => {   // a big stiff birch broom over stone: long, wet, with grit. broom-sweep slowed, coarse salt for the grit, wet mud whisk under it
  cut("broom-sweep", 0, 1.135, t, -5, 1.6, rate(0.72) + "lowpass=f=5200,", 0.7, 0.004, true); cut("hs-salt-grains", k, 0.05, t, -17, 1.2, "highpass=f=1500,", 0.5, 0.004, true); cut("lt-whisk-mud", 0, 0.1 + 0.4 * k, t + 0.03, -22, 1.2, "highpass=f=300,lowpass=f=3200,", 0.5, 0.01, true); KEY.push(["SWISH", t, "nr"]);
};
const dark = (t, db, k = 0) => one("cl-breath", t, db, 0.9, { take: k, on: true, fi: 0.15, fo: 0.4, pre: "highpass=f=200,lowpass=f=3000," + rate(0.8), near: true });   // the light goes out: a soft breath sucked in

// ==== beds. Wind outside (1-8, very soft, no howl), kitchen: fire (it gets smaller), pot, the wind through the logs
const WI = [["winter-wind", 0], ["winter-wind", 1], ["fog-air", 0]], WP = "highpass=f=100,lowpass=f=1500,", WH = "highpass=f=80,lowpass=f=800,";
bed(WI, 0, E(8, -0.3), -46, { pre: WP, fi: 0.004, fo: 0.4 });
bed([["kr-wind-door", 0], ["kr-wind-door", 1]], m1("door8"), E(8, -0.2), -41, { pre: "highpass=f=150,lowpass=f=2200,", fi: 0.15, fo: 0.5 });
bed(WI, S(9), S(21, 0), -56, { pre: WH, fi: 0.5, fo: 0.3 }); bed(WI, S(13), E(13), -50, { pre: WP, fi: 0.5, fo: 0.5 });
bed([["kr-wind-door", 2]], m1("hop19", 0, 0) - 0.25, m1("slam20"), -39, { pre: "highpass=f=150,lowpass=f=2200,", fi: 0.2, fo: 0.02 });
bed(WI, S(24), m1("jump26"), -57, { pre: WH, fi: 0.8, fo: 0.2 });
const FIRE = [["bs-fire", 0], ["bs-fire", 1], ["fire-crackle", 0], ["bs-fire", 2]], FP = "highpass=f=180,lowpass=f=6000,";
bed(FIRE, S(9), S(14), -45, { pre: FP, fi: 0.5, fo: 0.4 }); bed(FIRE, S(14), S(17), -48, { pre: FP, fi: 0.4, fo: 0.4 });
bed(FIRE, S(17), S(18), -38, { pre: FP, fi: 0.3, fo: 0.4 }); bed(FIRE, S(18), S(21), -48, { pre: FP, fi: 0.4, fo: 0.3 });
bed(FIRE, S(24), m1("jump26"), -50, { pre: FP, fi: 0.8, fo: 0.1 }); bed([["bs-fire", 3], ["bs-fire", 0]], S(27), S(30), -58, { pre: "highpass=f=200,lowpass=f=1800,", fi: 0.5, fo: 0.3 });
bed([["bs-fire", 1]], S(29), E(29), -54, { pre: "highpass=f=200,lowpass=f=3000,", fi: 0.4, fo: 0.2 });
bed([["cg-bubble", 0], ["cg-bubble", 1]], S(9), m1("slam20"), -51, { pre: "highpass=f=250,lowpass=f=3500,", fi: 0.8, fo: 0.02 });
bed([["lt-whisk-mud", 0]], m1("spoon12"), m1("stop15"), -43, { pre: "highpass=f=250,lowpass=f=3000,", fi: 0.1, fo: 0.12 });                       // the spoon in the pot, 12-15
bed([["cg-bubble", 1], ["boil-thick", 0]], m1("pot33"), m1("stop34"), -52, { pre: "highpass=f=250,lowpass=f=2500,", fi: 1.2, fo: 0.05 });  // 33: a pot far away, then near
bed([["lt-whisk-mud", 0]], m1("pot33"), m1("stop34"), -50, { pre: "highpass=f=300,lowpass=f=2200,", fi: 1.0, fo: 0.05 });

// ==== 2-3: the twigs creak (the claw shadow opens; the broom turns over, twigs down); her smile
twig(m1("creak", 0, 0), -19, 2, 1.1); twig(m1("creak", 0, 1), -16, 0, 0.9); cl(m1("turn3", 0, 0), -30, 0, 0.5);
// ==== 4: SWISH, SWISH: the light goes out after each; the twigs crawl after the stroke like fingers
swish(m1("stroke", 0, 0), 0); swish(m1("stroke", 0, 1), 1); MK.dark.forEach((t, i) => dark(t, [-22, -21, -29][i], i)); twig(m1("crawl4"), -26, 0, 1.9);
// ==== 5: Elsa's hands to her mouth; the girl's head turns round, much too far (a slow wet wringing of cloth + small cracks); the low drum is the score's
hand(m1("hands5"), -26); one("cloth-wring", m1("twist5", 0, 0), -17, 0.8, { take: 0, on: true, fi: 0.03, fo: 0.2, pre: "highpass=f=250,", near: true });
one("iz-knuckle", m1("twist5", 0, 0) + 0.12, -25, 0.15, { take: 1, near: true }); one("iz-knuckle", m1("twist5", 0, 0) + 0.27, -24, 0.15, { take: 4, near: true }); cl(m1("wave5"), -32, 1, 0.4);
// ==== 7: Elsa against the door; KNOCK x3 (a small fist on heavy wood, polite, evenly spaced, near)
cl(m1("slam7"), -24, 0, 0.5); one("bus-wood", m1("slam7") + 0.04, -22, 0.35, { take: 0, near: true, pre: "lowpass=f=2500," });
MK.KNOCK.forEach((t, i) => { one("dr-knock", t, -16, 0.35, { take: i, near: true, fo: 0.12 }); KEY.push(["KNOCK", t, "nr"]); }); cl(m1("latch7"), -33, 2, 0.4);
// ==== 8: the door opens, wind and snow (the beds above); Mom pulls her in
one("wood-door-creak", m1("door8"), -17, 2.4, { take: 0, on: true, fi: 0.05, fo: 0.6, near: true }); cl(m1("pull8"), -25, 1, 0.5); one("bus-wood", E(8, -0.3), -31, 0.3, { take: 1, near: true, pre: "lowpass=f=1800," });
// ==== 9: the twigs sink (long creak) while she opens her mouth; the bun into a mouth (soft bread, muffled)
twig(m1("sink9", 0, 0), -17, 2, VE("L08") - m1("sink9", 0, 0) - 0.05); one("tm-chew", m1("bun9"), -17, 0.45, { take: 2, near: true, pre: "lowpass=f=1800," }); cl(VS("L09"), -29, 0, 0.4);
// ==== 10: the jaw drops (a dry click, then slowly), the gulp (deep, slow, too big for her)
one("iz-jawclick", m1("jaw10", 0, 0), -25, 0.5, { take: 0, near: true, pre: rate(0.8) }); one("iz-jawclick", m1("jaw10", 0, 1), -29, 0.5, { take: 0, near: true, pre: rate(0.9) });
one("gulp", m1("gulp10") + 0.028, -19, 1.2, { take: 0, near: true, pre: rate(0.62) + "lowpass=f=2200,", fo: 0.3 }); KEY.push(["gulp", m1("gulp10"), "nr"]);
// ==== 11: the twigs feel along the wall, three times
MK.feel11.forEach((t, i) => { twig(t, -21 - i, [3, 1, 5][i], 1.0); one("bs-nails-wood", t + 0.05, -28 - i, 0.9, { take: i, on: true, fi: 0.1, fo: 0.4, near: true, pre: "highpass=f=500,lowpass=f=4500," }); });
// ==== 12: Elsa breathes out; the spoon goes in; Mom hands it over
one("wl-breath", m1("breath12") - 0.1, -25, 0.9, { take: 0, on: true, pre: "highpass=f=200,", fo: 0.3 }); cl(m1("spoon12") + 0.7, -27, 2, 0.5); one("taps-wood", m1("spoon12") + 0.85, -30, 0.2, { take: 0 });
// ==== 13: Elsa pulls Mom's sleeve (sleeve tug)
cl(m1("point13"), -21, 0, 0.6); cl(m1("point13") + 0.7, -28, 1, 0.5);
// ==== 14: the broom has moved, wood creaks; firelight through the teeth
twig(m1("creak14"), -19, 2, 1.2);
// ==== 15: Mom ties the ribbon; the pull; the humming and the spoon stop at stop15
cl(m1("tie15"), -26, 2, 0.8); one("dr-hair-hiss", m1("pull15"), -28, 0.6, { take: 0, on: true, pre: "highpass=f=500,", fo: 0.3 });
// ==== 16: she touches her wet hair; the broom creaks behind Mom's chair (only Elsa sees it)
one("dr-hair-hiss", m1("touch16"), -28, 0.9, { take: 1, on: true, pre: "highpass=f=400,", fo: 0.4 }); twig(m1("creak16"), -17, 7, 1.3);
// ==== 17: both hands into the flames; the snow on her lashes that never melts (frost, tiny)
one("bs-coals", m1("fire17"), -22, 1.5, { take: 0, pre: "lowpass=f=3800,", fo: 0.5 }); one("yo-frost", m1("lash17"), -24, 1.3, { take: 0, on: true, fi: 0.1, fo: 0.5, near: true, pre: "highpass=f=1500," });
// ==== 18: Elsa holds out the wood basket, her hand shaking (basket creak + rattle)
one("kr-basket-creak", m1("shake18"), -21, 1.3, { take: 0, on: true, fo: 0.4 }); cut("cage-rattle", 0, 0.4, m1("shake18") + 0.1, -24, 0.7, "highpass=f=250,", 0.3);
// ==== 19: Mom nods; three small hops in the snow; the door is open
cl(m1("nod19"), -32, 0, 0.4); one("wood-door-creak", m1("hop19", 0, 0) - 0.4, -26, 1.3, { take: 1, on: true, fo: 0.4 }); MK.hop19.forEach((t, i) => one("steps-snow-real", t, -17 - i, 0.3, { take: 2 + i, pre: "lowpass=f=3500,", fo: 0.1 }));
// ==== 20: SLAM, the iron BOLT, the chair dragged, the bench; Elsa out of breath, almost laughing
one("door-slam", m1("slam20"), -8, 1.0, { take: 2, near: true, fo: 0.4 }); KEY.push(["slam", m1("slam20"), "nr"]); one("ax-bolt", m1("bolt20") + 0.023, -16, 0.9, { take: 3, near: true, fo: 0.2 }); KEY.push(["bolt", m1("bolt20"), "nr"]);
one("chair-drag", m1("chair20"), -9, 1.0, { take: 0, near: true, fo: 0.3 }); one("chair-drag", m1("chair20") + 0.35, -17, 0.7, { take: 0, near: true, pre: rate(0.85), fo: 0.3 });
one("breath-heavy", m1("slam20") + 0.4, -23, 1.9, { take: 0, on: true, fi: 0.1, fo: 0.4, near: true }); one("iz-noselaugh", m1("laugh20"), -27, 0.6, { take: 0, on: true, near: true });
// ==== 21: silence, one creak; she grabs the broom; the twigs close round her wrist
cl(m1("reach21"), -29, 0, 0.5, true); one("lt-root-creak", m1("creak21"), -15, 1.2, { take: 0, on: true, fi: 0.03, fo: 0.4, near: true }); twig(m1("grab21", 0, 0) + 0.05, -20, 0, m1("grab21", 0, 1) - m1("grab21", 0, 0)); one("breath-scared", m1("grab21", 0, 0) + 0.3, -30, 1.3, { take: 0, on: true, near: true, fo: 0.4 });
// ==== 22: the wood drops on the boards (the one loud thing); Elsa turns
one("wood-clatter", m1("woodDrop"), -16, 0.9, { take: 1, near: true, fo: 0.3 }); KEY.push(["woodDrop", m1("woodDrop"), "nr"]); cl(m1("turn22"), -27, 3, 0.4, true);
// ==== 24: the nightgown into her arms; she presses it to her face
cl(m1("gown24"), -22, 0, 0.7); one("bb-cloth", m1("hug24"), -25, 0.9, { take: 0, on: true, fi: 0.05, fo: 0.4, pre: "highpass=f=200," });
// ==== 25: she takes the broom; the twigs stretch down for the floor and stop a hair above it
twig(m1("take25"), -23, 6, 0.6); twig(m1("down25", 0, 0), -17, 2, m1("down25", 0, 1) - m1("down25", 0, 0) - 0.03);
// ==== 26: Elsa jumps at Mom; her hands on Mom's mouth; dust
cl(m1("jump26"), -19, 1, 0.5, true); hand(m1("clap26"), -24); one("iz-dust", m1("clap26") + 0.1, -30, 1.2, { take: 0, on: true, near: true, fo: 0.5 });
// ==== 27: the twigs shiver a hair above the floor, then the broom goes up; leaned on the wall (wood); the rake taken
twig(m1("shiver27"), -22, 6, 0.8); twig(m1("up27"), -20, 2, 0.95); one("taps-wood", m1("wall27"), -20, 0.3, { take: 0, near: true }); one("taps-wood", m1("rake27"), -22, 0.3, { take: 1, near: true }); one("iz-woodtick", m1("rake27") + 0.12, -30, 0.2, { take: 1, near: true });
// ==== 29: Mom strokes Elsa's braid
one("iz-hairfinger", m1("stroke29"), -27, 1.0, { take: 0, on: true, fi: 0.05, fo: 0.4, pre: "highpass=f=400," });
// ==== 30: Elsa points; Mom turns to her
cl(m1("point30"), -27, 0, 0.5, true);
// ==== 31: SCRAPE31: six wooden pegs drawn slowly over cloth and boards, four long pulls, each nearer; the last one stops short
{ const a = m1("scrape31", 0, 0), z = m1("scrape31", 0, 1), p = [0, 1, 2, 3].map((k) => a + k * (m1("elsa31") - a) / 3);
  p.forEach((t, k) => { const L = k < 3 ? Math.min(1.1, p[k + 1] - t + 0.25) : z - t, near = k / 3, pre = k < 2 ? "lowpass=f=1500," : k === 2 ? "lowpass=f=4200," : "", r = k === 3 ? rate(0.88) : "";
    one("bs-nails-wood", t, -19 + 8 * near, L, { take: k, on: true, fi: 0.02, fo: k === 3 ? 0.012 : 0.3, near: true, pre: "highpass=f=250," + pre + r, stop: k === 3 ? z : 0 });
    one("tm-hairwood", t + 0.05, -26 + 8 * near, L, { take: k, on: true, fi: 0.05, fo: k === 3 ? 0.012 : 0.3, near: true, pre: "highpass=f=300," + pre + r, stop: k === 3 ? z : 0 }); one("dry-rustle", t, -33 + 7 * near, L, { take: k % 3, on: true, fi: 0.05, fo: k === 3 ? 0.012 : 0.3, near: true, pre: "highpass=f=300," + pre, stop: k === 3 ? z : 0 }); });
  KEY.push(["scrape", a, "nr"]); }
// ==== 32: one bird; the hollow in the pillow
cut("iz-birds", 0, 0.2, m1("bird32") - 0.029, -23, 0.3, "highpass=f=1500,", 0.08, 0.004, true); KEY.push(["bird", m1("bird32"), "nr"]); cl(m1("hollow32"), -34, 0, 0.5, true);
// ==== 33-34: Mom smiles in the sheets; the spoon is laid down (a small clink, very soft); the girl turns
cl(m1("smile33"), -35, 3, 0.5); one("spoon-cup", m1("stop34"), -24, 0.4, { take: 0, near: true, pre: "lowpass=f=4000,", fo: 0.1 }); cl(m1("turn34", 0, 0), -31, 2, 0.5, true);

// ---- the holes. CUTS = the girl's "Shall I" (50 ms before her first word, back after the answer; the pot returns with the spoon at 12). Silence zones = 21-23, after jump26, 30-31.
// Gated: beds + spot effects. Not gated: voices, NEAR (twigs, knocks, slam, scrape, bird ...), the score (its own stops are built into score.py at the same moments)
KEY.push(["drum5", m1("drum5"), "re"]);
const CUTS = [[0.012, VE("L02", 0.04)], [VS("L08", -0.05), VE("L09", 0.1)], [VS("L12", -0.05), m1("spoon12")], [VS("L21", -0.05), VE("L22", 0.05)], [WD("L26", 6, -0.05), VE("L26", 0.04)], [VS("L35", -0.05), DUR]];
const HOLES = [...CUTS, [m1("see21") - 0.03, S(24)], [m1("jump26"), S(27)], [S(30), S(32)]].filter(([a, b]) => b - a > 0.02);

// ---- mix, master
if (process.env.DUMP) { f.forEach((x, i) => { if (new RegExp(process.env.DUMP).test(ins[2 * i + 1])) console.log(bus[i], ins[2 * i + 1], x); }); process.exit(); }
const k = ins.length / 2, pre = `${TMP}/pre.wav`, rest = `${TMP}/rest.wav`, near = `${TMP}/near.wav`;
const mixbus = (b, o) => { const a = bus.map((v, i) => (v === b ? `[a${i}]` : "")).filter(Boolean); return a.join("") + `amix=inputs=${a.length}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(3)}${o}`; };
const gate = (H, EX = []) => `volume='${[...H.map(([a, b]) => `(1-min(clip((t-${a.toFixed(3)})/0.012,0,1),clip((${b.toFixed(3)}-t)/0.012,0,1)))`), ...EX].join("*") || "1"}':eval=frame`;
const NDIP = { L06: 7 }, NGf = (EX = []) => `volume='${[...speech.map(([a, b]) => { const id = ORDER.find((i) => LINE[i].end >= a && LINE[i].at <= b), d = NDIP[id] ?? 5; return `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(a - 0.02).toFixed(2)})/0.08,0,1),clip((${(b + 0.12).toFixed(2)}-t)/0.12,0,1)))`; }), ...EX].join("*")}':eval=frame`;
const O = ["-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le"];
if (process.env.NGDUMP) { console.log(NGf([])); process.exit(); }
const build = (extra) => {
  const EXTRA = Object.entries(extra).map(([id, d]) => { const l = LINE[id]; return `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(l.at - 0.14).toFixed(2)})/0.12,0,1),clip((${(l.end + 0.2).toFixed(2)}-t)/0.2,0,1)))`; });
  const graph = f.join(";") + ";" + mixbus("vo", ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,asplit=3[v][sc][sc2]") + ";" + mixbus("nr", `,asetnsamples=64,${NGf(EXTRA)}[q]`) + ";" + mixbus("re", "[r0]") + ";" + mixbus("bd", "[b0]") +
    `;[r0][sc]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=200:makeup=1,alimiter=limit=0.5:attack=3:release=80:level=false:latency=1,asetnsamples=64,${gate([], EXTRA)},asplit=2[r][ro];[b0][sc2]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=200:makeup=1,asetnsamples=64,${gate(HOLES, EXTRA)},asplit=2[b][bo]` +
    `;[v][q][r][b]amix=inputs=4:normalize=0,highpass=f=40,atrim=0:${DUR.toFixed(3)}[out];[ro][bo]amix=inputs=2:normalize=0,highpass=f=40,atrim=0:${DUR.toFixed(3)}[rest]`;
  ff(...ins, "-filter_complex", graph, "-map", "[out]", ...O, pre, "-map", "[rest]", ...O, rest);
  // the NEAR bus alone, in its own small graph (the check file: onsets, silences, margins)
  const nI = bus.map((b, i) => (b === "nr" ? i : -1)).filter((i) => i >= 0), nIns = nI.flatMap((i) => ins.slice(2 * i, 2 * i + 2)), nF = nI.map((i, j) => f[i].replace(`[${i}:a]`, `[${j}:a]`).replace(`[a${i}]`, `[n${j}]`));
  ff(...nIns, "-filter_complex", nF.join(";") + ";" + nI.map((_, j) => `[n${j}]`).join("") + `amix=inputs=${nI.length}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(3)},asetnsamples=64,${NGf(EXTRA)},atrim=0:${DUR.toFixed(3)}[near]`, "-map", "[near]", ...O, near);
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
const nb = pcm(near, ["-af", "highpass=f=60"], 44100), rb = pcm(rest, ["-af", "highpass=f=60"], 44100), onset = (t, b, w) => { if (w === "re") { const q = 220, e = []; for (let i = Math.round((t - 0.06) * 44100); i < (t + 0.12) * 44100; i += q) { let a = 0; for (let k = 0; k < q; k++) a += (b[i + k] || 0) ** 2; e.push(a / q + 1e-12); } let bi = 0, bv = 0; for (let k = 1; k < e.length; k++) if (e[k] / e[k - 1] > bv) { bv = e[k] / e[k - 1]; bi = k; } return Math.round((t - 0.06 + bi * q / 44100 - t) * 1000); } const top = lin(pk(b, t, t + 0.12, 44100)), th = 0.12 * top; let i = Math.round((t - 0.03) * 44100); while (i < (t + 0.1) * 44100 && Math.abs(b[Math.max(0, i)] || 0) < th) i++; return Math.round((i / 44100 - t) * 1000); };
const kn = KEY.map(([g, t, w]) => [g, +t.toFixed(3), onset(t, w === "re" ? rb : nb, w), ((w === "re" ? pk(rf, t, t + 0.4) : pk(nf, t, t + 0.4)) + gain).toFixed(1)]);
console.log("onset ms (peak dB):", kn.map((x) => `${x[0]}@${x[1]}: ${x[2]} (${x[3]})`).join("  "));
console.log("over 20 ms:", kn.filter((x) => Math.abs(x[2]) > 20).map((x) => x[0] + "@" + x[1]).join(" ") || "none");
const Z = [...CUTS.map(([a, b], i) => [a + 0.03, Math.min(b, a + 0.9), `cut ${i + 1}`]), [m1("see21") + 0.1, m1("grab21") - 0.1, "21 silence"], [VE("L31"), m1("tune30") - 0.02, "30 after Mama"], [m1("jump26") + 0.02, S(27), "26 after jump"]];
console.log("silences (rest / near, dB re master):", Z.map(([a, b, n]) => `${n} ${a.toFixed(2)}-${b.toFixed(2)}: rest ${(rms(rf, a, b) + gain).toFixed(0)} near ${(rms(nf, a, b) + gain).toFixed(0)}`).join(" | "));
console.log("cuts (s):", CUTS.map(([a, b]) => `${a.toFixed(2)}-${b.toFixed(2)}`).join("  "));
console.log("first 40 ms of the mix, rms:", rms(fm, 0, 0.04).toFixed(0), "dB; first word of L01 at", VS("L01").toFixed(3), "| last 0.1 s mix rms", rms(fm, DUR - 0.1, DUR).toFixed(0), "dB; mix length", dur(mixPath).toFixed(3), "vs timing.end", DUR);
