// Sound mix for The Green Ribbon: voices + score (sound/score.py) + film fx (sound/make-fx.py) + shelf effects -> mix at the board's 1x clock.
//   python3 storyboards/series/legend/green-ribbon/sound/make-fx.py && python3 storyboards/series/legend/green-ribbon/sound/score.py && node storyboards/series/legend/green-ribbon/gr-mix.mjs [out.wav]
// Nothing here is a typed board time: shots, words and voEnd come from timing.json, picture/sound locks from its marks. A missing voice take is skipped with a warning.
// Four buses: VOICES (N storyteller dry, W Nell always near & dry, J Jack small living room) | NEAR (wet click, SNIP, silk pulls, threads, drips, hits, lid heart: no hole except black) | RE (score + spot fx: ducks under every line, has real HOLES) | BD (hiss, rain, birds, engine).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness, all measured. Files come through shelf() (assets/sfx: CC0 recordings and our generated effects) or sound/make-fx.py (cut/pitched/layered from shelf files). Instruments: VSCO 2 CE + VCSL, CC0.
import { readFileSync, mkdirSync, existsSync, writeFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { shelf } from "../../../../tools/sound/shelf.mjs";

const D = fileURLToPath(new URL(".", import.meta.url)), ROOT = D + "../../../../";
process.chdir(ROOT);
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), SC = JSON.parse(readFileSync(D + "sound/score.json", "utf8"));
const [mixPath = "out/legend-gr/mix/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = "out/legend-gr/mix", VO = "out/legend-gr/vo"; mkdirSync(TMP, { recursive: true });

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

// Seeded deterministic PRNG (fixed seed, no clock)
const makeRnd = (seed) => { let x = seed >>> 0 || 1; return () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; }; };

const LINE = {}, ORDER = Object.keys(TJ.lines).filter((id) => existsSync(`${VO}/${id}.wav`) || (console.warn(`WARNING: no voice take ${VO}/${id}.wav: skipped`), false)).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) { const at = TJ.lines[id].at; LINE[id] = { id, spk: TJ.lines[id].who, at, end: Math.max(TJ.lines[id].voEnd, at + 0.1) }; }
const ins = [], f = [], bus = [], rows = []; let BUS = "vo";
const add = (file, t0, chain) => {
  const lead = Math.max(0, -t0); ins.push("-i", file); const k = ins.length / 2 - 1; bus.push(BUS);
  f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : ""},adelay=${Math.round(Math.max(0, t0) * 44100)}S:all=1[a${k}]`);
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`, HP = "highpass=f=250,", LP = (h) => `lowpass=f=${h},`;
const LID = "lowpass=f=400,";
const LID_BED = [["gh-rain", 0], ["gh-rain", 1]];
const KITCHEN = "aecho=0.8:0.6:23|41:0.18|0.10,";

// ---- voices: N storyteller dry, W Nell always near & dry (also from the carpet), J Jack small living room
const NEARV = "equalizer=f=190:t=q:w=0.9:g=3,equalizer=f=4800:t=q:w=0.8:g=1.5,";
const ROOM = "aecho=0.85:0.7:17|29|43:0.16|0.11|0.07,";
const VOX = { N: [0, ""], W: [1.0, NEARV], J: [0.5, ROOM] };
for (const id of ORDER) {
  const p = `${VO}/${id}.wav`, [db, ex] = VOX[id] ?? VOX[LINE[id].spk];
  if (LINE[id].at + dur(p) > DUR + 0.01) console.warn(`WARNING: ${id} runs over the end`);
  const m = level(p, `highpass=f=80,${ex}silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,`);
  add(p, LINE[id].at, `highpass=f=80,${ex}volume=${(-19.5 + db - m.mean).toFixed(2)}dB,alimiter=limit=0.9:level=false`);
}
const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).sort((a, b) => a[0] - b[0]).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);

// ---- film fx & score
const FX = (n) => `${D}sound/fx/${n}.ogg`, KEY = [];
BUS = process.env.ONLY === "fx" ? "off" : "re";
const under = (dip) => speech.length ? `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => `min(clip((t-${(a - 0.14).toFixed(2)})/0.12,0,1),clip((${(b + 0.22).toFixed(2)}-t)/0.2,0,1))`).join("+")}))` : "1";
add(D + "sound/score.ogg", 0, `volume='${(1 / SC.scale).toFixed(4)}*${under(6)}':eval=frame`);
BUS = process.env.ONLY === "music" ? "off" : "re";

// ---- sound placement helpers
const LIFT = (db) => db + (db < -12 ? 4 : db < -8 ? 1.5 : -2);
const src = (id, take) => id.startsWith("fx:") ? { file: FX(id.slice(3)), skip: 0, hit: 0, sec: dur(FX(id.slice(3))) } : shelf(id, take);
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.25, fi = 0, stop = 0, on = false, near = false } = {}) => {
  const s = src(id, take), file = s.file, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1;
  const skip = +(on ? s.skip : Math.max(s.skip, s.hit - 0.4 * len * sp)).toFixed(3);
  const t0 = on ? t : t - (s.hit - skip) / sp; let L = Math.min(len, (s.sec - skip) / sp); if (skip > s.skip && !fi) fi = 0.004;
  if (stop) L = Math.min(L, stop - t0); if (L <= 0.02) return;
  const m = level(file, pre, skip, L * sp), fd = Math.min(fo, L), keep = BUS; if (near) BUS = "nr";
  add(file, t0, `atrim=start=${skip},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},${fi ? `afade=t=in:d=${fi},` : ""}afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(LIFT(db) - m.peak).toFixed(2)}dB`); BUS = keep;
  rows.push([(near ? "NEAR " : "") + id, t.toFixed(2), `${+db.toFixed(1)}`]);
};
let bedK = 0;
const bed = (sr, a, b, db, { pre = "", fi = 0.3, fo = 0.3, toBus = "bd" } = {}) => {
  if (b - a < 0.2) return; const keep = BUS; BUS = toBus; const X = Math.min(0.6, (b - a) / 3), chunks = []; let t = a, i = 0;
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
const near = (id, t, db, len, o = {}) => one(id, t, db, len, { on: true, near: true, fo: 0.04, ...o });
const spot = (id, t, db, len, o = {}) => one(id, t, db, len, { on: true, fo: 0.15, ...o });
const cloth = (t, db, k = 0, len = 0.45, isNear = false, o = {}) => spot(["bb-cloth", "iz-cloth", "dr-cloth-rasp", "iz-robe"][k % 4], t, db, len, { take: k % 4 === 3 ? 0 : (k >> 1) % 4, fi: 0.02, pre: "highpass=f=220,", near: isNear, ...o });

const LOOSE7 = m1("loose7"), GRAB8 = m1("grab8"), CATCH11 = m1("catch11"), SET12 = m1("set12");
const SNIP = m1("SNIP"), DROP18 = m1("drop18"), HUG21 = m1("hug21"), TIP22 = m1("tip22");
const CLICK23 = m1("click23"), SKID24 = m1("skid24"), RIP25 = m1("rip25");
const LETGO = m1("letgo30"), BREATH31 = m1("breath31"), DEAD32 = m1("dead32"), BLACK = m1("black");

// ==== BEDS (TV hiss mean ~-38 dB, morning birds, rain/car; silent kitchen in 12; silent after SNIP until drop18)
const HISS = [["fx:tv-hiss", 0]];
bed(HISS, 0.0, S(6), -38, { fi: 0.02, fo: 0.25 });                                                          // 1-5: television hiss near
bed([["iz-birds", 0], ["iz-birds", 1]], S(6), E(6), -43, { pre: "highpass=f=900,lowpass=f=4500,", fi: 0.3, fo: 0.3 }); // 6: morning birds far off
bed(HISS, S(7), LOOSE7, -43, { pre: "lowpass=f=2400,", fi: 0.2, fo: 0.015 });                               // 7: quiet dinner room until loose7
bed(HISS, GRAB8, E(8), -41, { fi: 0.02, fo: 0.2 });                                                         // 8: returns when lid lifts at grab8
bed(HISS, S(9), S(12), -38, { fi: 0.15, fo: 0.2 });                                                         // 9-11: tv hiss
// 12: night kitchen -> refrigerator is silent, NO bed
bed(HISS, S(13), S(15), -38, { fi: 0.2, fo: 0.15 });                                                        // 13-14: tv hiss
bed(HISS, S(15), E(15), -41, { pre: "highpass=f=3200,", fi: 0.05, fo: Math.max(0.5, E(15) - S(15) - 0.1) }); // 15: hiss gets thinner until almost gone
// 16: nothing else under L14
bed(HISS, m1("open17"), SNIP, -38, { fi: 0.25, fo: 0.008 });                                                // 17: grows into SNIP, cut dead
bed(HISS, DROP18 + 0.15, E(18), -44, { pre: "lowpass=f=4500,", fi: 0.55, fo: 0.15 });                       // 18: hiss returns far away after drop18
bed(HISS, S(19), S(24), -38, { fi: 0.15, fo: 0.2 });                                                        // 19-23: tv hiss
bed([["rain-attic", 0], ["rain-window", 0]], S(24), SKID24 + 0.35, -33, { pre: "highpass=f=180,", fi: 0.05, fo: 0.35 }); // 24: rain on car
bed([["bus-bus", 0]], S(24), SKID24 + 0.2, -37, { pre: "lowpass=f=850,", fi: 0.05, fo: 0.25 });             // 24: engine, gone at skid24
bed([["gh-rain", 0], ["gh-rain", 1], ["gh-rain", 2]], SKID24 + 0.1, E(26), -37, { pre: "highpass=f=220,lowpass=f=5500,", fi: 0.3, fo: 0.4 }); // 24B-26: quiet rain
bed(HISS, S(27), LETGO, -38, { fi: 0.2, fo: 0.015 });                                                       // 27-30: tv hiss until lid at letgo30
bed(HISS, BREATH31, DEAD32, -38, { fi: 0.02, fo: 0.015 });                                                  // 31-32: lid flies off at breath31, cut at dead32
bed(HISS, S(33), BLACK, -38, { fi: 0.15, fo: 0.006 });                                                      // 33-34: tv hiss cut dead at black

// ==== SHOT-BY-SHOT EFFECTS
// 1: tender silk on each pull; calm sleeping breath stops on knot2
near("fx:silk-strain-01", m1("pull", 0, 0), -18, 0.72, { fo: 0.12 });
spot("vl-sheet-slide", m1("swing1"), -28, 0.55, { take: 0, pre: "highpass=f=1600," });
near("fx:silk-strain-02", m1("pull", 0, 1), -17, 0.75, { fo: 0.12 });
spot("iz-sleepbreath", S(1, 0.08), -26, m1("knot2") - S(1, 0.08), { take: 0, fi: 0.08, fo: 0.04, stop: m1("knot2"), pre: "highpass=f=160,lowpass=f=2800," });

// 2: breath stops on knot2; silk climbs
near("fx:silk-strain-03", m1("knot2"), -17, 0.68, { fo: 0.10 });
spot("dr-hair-hiss", m1("slide2"), -19, E(2) - m1("slide2"), { take: 2, fi: 0.05, fo: 0.10, stop: m1("wake3"), pre: rate(1.12) + "highpass=f=1400," });
spot("iz-robe", m1("slide2") + 0.15, -24, 0.9, { take: 0, fi: 0.08, fo: 0.18, stop: m1("wake3"), pre: "highpass=f=1200," });

// 3: gasp at wake3
near("fx:gasp-man", m1("wake3"), -14, 0.65, { fo: 0.10 });
cloth(m1("wake3") + 0.18, -27, 0, 0.5);

// 4: one drip at drop4, very near, dry room
near("vl-drip", m1("drop4"), -14, 0.35, { take: 0, on: false, pre: "highpass=f=250," });

// 5: cold violin carries the shot; tiny silk whisper at smileout5
spot("dr-cloth-rasp", m1("smileout5"), -30, 0.35, { take: 0, pre: "highpass=f=1600," });

// 6: morning clock, silk at push6, smallest kiss at kiss6
for (let t = S(6, 0.25), i = 0; t < E(6, -0.2); t += 1.0, i++) {
  spot("ax-clock", t, -29 - (i % 2), 0.25, { take: i % 8, pre: "highpass=f=800,lowpass=f=5000,", fo: 0.06 });
}
near("fx:silk-strain-01", m1("push6"), -21, 0.55, { fo: 0.12 });
near("iz-kiss", m1("kiss6"), -21, 0.42, { take: 0, fo: 0.10, pre: "highpass=f=250," });

// 7: cutlery (one tick), lamp chain; at loose7 waltz breaks & ALL sound sinks under a 400 Hz lid with his heart
spot("spoon-cup", S(7, 0.38), -24, 0.22, { take: 0, pre: "highpass=f=1400,", fo: 0.08 });
spot("wa-chain", S(7, 1.32), -25, 0.95, { take: 0, stop: LOOSE7, fo: 0.04, pre: "highpass=f=900," });
near("dr-cloth-rasp", LOOSE7, -23, 0.25, { take: 1, pre: "highpass=f=1400," });

// 7B-8A LID (loose7 + 0.02 to grab8): lowpass 400 Hz + his heart + muffled jump8 & plates8
bed(LID_BED, LOOSE7 + 0.02, GRAB8, -40, { pre: LID, fi: 0.03, fo: 0.02, toBus: "nr" });
for (let t = LOOSE7 + 0.06, i = 0; t < GRAB8 - 0.08; t += 0.56, i++) {
  near(i % 2 === 0 ? "heartbeat" : "bus-heart", t, -14 - (i % 2), 0.48, { take: i % 3, pre: LID, stop: GRAB8, fo: 0.06 });
}
near("chair-drag", m1("jump8"), -21, 0.40, { take: 0, pre: LID, stop: GRAB8, fo: 0.08 });
MK.plates8.forEach((t, i) => {
  near("glass-break", t, -12 - i, 0.55, { take: i % 3, pre: LID, stop: GRAB8 + 0.08, fo: 0.08 });
  near("plates-clink", t + 0.01, -15 - i, 0.42, { take: i % 3, pre: LID, stop: GRAB8 + 0.08, fo: 0.08 });
});

// 8B: lid lifts at grab8; silk, hard; no breath at all, then one squeezed breath after L08
near("fx:silk-strain-04", GRAB8, -11, 0.62, { fo: 0.10 });
near("dr-hair-hiss", GRAB8 + 0.03, -14, 0.55, { take: 3, pre: rate(1.16) + "highpass=f=1600,", fo: 0.12 });
near("fx:gasp-man", VE("L08", 0.22), -19, 0.36, { pre: "highpass=f=320,lowpass=f=3600,", fo: 0.08 });

// 9: collar cloth, snap9 small
cloth(m1("collar9"), -20, 0, 0.55, true);
cloth(m1("collar9") + 0.18, -23, 1, 0.45, false);
near("iz-combsnap", m1("snap9"), -17, 0.22, { take: 0, on: false, pre: "highpass=f=500," });

// 10: glass and wood of the frame, thumb on glass stopping at stop10
spot("glass-tap-nail", S(10, 0.10), -25, 0.35, { take: 0, pre: "highpass=f=600," });
spot("thump-wood", S(10, 0.14), -27, 0.25, { take: 0, pre: "lowpass=f=1800," });
spot("bs-nails-glass", m1("thumb10"), -27, m1("stop10") - m1("thumb10"), { take: 0, stop: m1("stop10"), fi: 0.04, fo: 0.05, pre: "highpass=f=500,lowpass=f=3400," });

// 11: shake11 shift, catch11 THE WET CLICK (1 of 3)
spot("iz-hairfinger", m1("shake11"), -26, 0.75, { take: 0, pre: "highpass=f=800," });
near("fx:wet-click", CATCH11, -11, 0.22); KEY.push(["catch11", CATCH11]);

// 12: night kitchen -> tap drips, silent fridge; hair & silk at lift12; set12 THE WET CLICK (2 of 3)
[0.32, 1.82, 2.95].forEach((off, i) => {
  const t = S(12, off);
  if (t < SET12 - 0.15) spot("hr-drip-drain", t, -23 - (i % 2) * 2, 0.38, { take: i % 8, pre: "highpass=f=500," + KITCHEN });
});
near("iz-hairfinger", m1("lift12"), -21, 0.85, { take: 0, pre: "highpass=f=700," });
near("iz-robe", m1("lift12") + 0.06, -22, 0.80, { take: 0, pre: "highpass=f=1000," });
near("dr-hair-hiss", m1("lift12") + 0.18, -23, 0.65, { take: 1, pre: "highpass=f=1400," });
near("fx:wet-click", SET12, -11, 0.22); KEY.push(["set12", SET12]);

// 13: steel, soft, two blades that don't quite touch
spot("scissors", m1("take13"), -24, 0.95, { take: 0, fi: 0.08, fo: 0.25, pre: "highpass=f=800,lowpass=f=6000," });
spot("metal-scrape", m1("take13") + 0.28, -28, 0.75, { take: 0, fi: 0.12, fo: 0.25, pre: "highpass=f=1200,lowpass=f=5500," });

// 14: hiss, his heart, too fast breath held low, subtle slide14
for (let t = S(14, 0.12), i = 0; t < E(14, -0.15); t += 0.50, i++) {
  spot(i % 2 === 0 ? "heartbeat" : "bus-heart", t, -20 - (i % 2), 0.40, { take: i % 3, pre: LP(480), fo: 0.08 });
}
for (let t = S(14, 0.20), i = 0; t < E(14, -0.2); t += 0.58, i++) {
  spot(i % 2 === 0 ? "low-breath" : "dr-breath", t, -23, 0.34, { take: i % 2, fi: 0.03, fo: 0.08, pre: rate(0.86) + "highpass=f=160,lowpass=f=2200," });
}
spot("vl-sheet-slide", m1("slide14"), -27, 0.65, { take: 1, pre: "highpass=f=1400," });

// 15: bare feet on wood (0,1), then on carpet (2,3); soft skirt brush between them
near("fx:step-wood-01", m1("step15", 0, 0), -18, 0.22);
spot("iz-robe", (m1("step15", 0, 0) + m1("step15", 0, 1)) / 2, -26, 0.42, { take: 0, pre: "highpass=f=900," });
near("fx:step-wood-02", m1("step15", 0, 1), -19, 0.22);
spot("vl-sheet-slide", (m1("step15", 0, 1) + m1("step15", 0, 2)) / 2, -27, 0.45, { take: 2, pre: "highpass=f=1100," });
near("step-carpet", m1("step15", 0, 2), -20, 0.28, { take: 0, pre: "lowpass=f=2400," });
spot("iz-robe", (m1("step15", 0, 2) + m1("step15", 0, 3)) / 2, -27, 0.40, { take: 0, pre: "highpass=f=900," });
near("step-carpet", m1("step15", 0, 3), -21, 0.28, { take: 1, pre: "lowpass=f=2400," });

// 16: nothing else under L14; silk under her fingers after L14 at grip16
spot("vl-sheet-slide", m1("swing16"), -26, TJ.lines.L14.at - m1("swing16") - 0.06, { take: 3, stop: TJ.lines.L14.at - 0.05, pre: "highpass=f=1400," });
near("fx:silk-strain-02", m1("grip16"), -18, 0.60, { fo: 0.10 });
near("dr-cloth-rasp", m1("grip16") + 0.08, -22, 0.42, { take: 2, pre: "highpass=f=1600," });

// 17: at open17 everything grows; SNIP: ONE dry, near, big scissors cut, everything else CUT DEAD
spot("scissors", m1("open17"), -18, SNIP - m1("open17"), { take: 1, stop: SNIP, fi: 0.08, fo: 0.008, pre: "highpass=f=700," });
spot("fx:silk-strain-04", m1("open17") + 0.12, -16, SNIP - m1("open17") - 0.12, { stop: SNIP, fi: 0.10, fo: 0.008 });
near("fx:snip", SNIP, -4, 0.26, { fo: 0.03 }); KEY.push(["SNIP", SNIP]);

// 18: thud18 soft fall on carpet; then ONLY storyteller (>1.2 s no music/hiss); drop18 steel on carpet; hiss returns far away
near("fx:thud-carpet", m1("thud18"), -11, 0.45, { fo: 0.08 });
near("fx:steel-carpet", DROP18, -16, 0.34, { fo: 0.06 });
spot("dr-cloth-rasp", m1("strand18"), -29, 0.35, { take: 3, pre: "highpass=f=1500," });

// 19: hair over wool
near("iz-hairfinger", m1("hair19"), -22, 0.85, { take: 0, pre: "highpass=f=700," });
spot("dr-cloth-rasp", m1("hair19") + 0.15, -24, 0.60, { take: 0, pre: "highpass=f=1100," });

// 20: creak20 silk
near("fx:silk-strain-03", m1("creak20"), -15, 0.68, { fo: 0.10 });

// 21: steel scraped up from floor; cloth rises slowly; HIT on hug21; short male scream swallowed by her sleeve
spot("scissors", m1("snatch21"), -19, 0.65, { take: 2, pre: "highpass=f=700," });
spot("metal-scrape", m1("snatch21") + 0.04, -21, 0.70, { take: 1, pre: "highpass=f=900," });
spot("iz-robe", m1("rise21"), -20, HUG21 - m1("rise21"), { take: 0, fi: 0.25, fo: 0.08, stop: HUG21, pre: "highpass=f=300," });
spot("bb-cloth", m1("rise21") + 0.20, -21, HUG21 - m1("rise21") - 0.20, { take: 1, fi: 0.20, fo: 0.08, stop: HUG21, pre: "highpass=f=240," });
near("fx:hug-hit", HUG21, -7, 0.42); KEY.push(["hug21", HUG21]);
near("scream-man", m1("scream21"), -11, 0.52, { take: 0, fi: 0.01, fo: 0.12, pre: "highpass=f=240,lowpass=f=1050," });
near("bb-cloth", m1("scream21"), -18, 0.48, { take: 2, pre: "highpass=f=300,lowpass=f=2400," });

// 22: tearing begins at tear22; at tip22 drums stop dead, furniture slides, one glass falls
MK.tear22.forEach((t, i) => {
  near("s2-tear", t, -14 + i * 0.5, 0.34, { take: i % 4, pre: "highpass=f=1200,", fo: 0.06 });
});
near("chair-drag", TIP22, -14, 0.72, { take: 0, pre: "highpass=f=140,", fo: 0.15 });
near("bb-lamp", TIP22 + 0.18, -13, 0.85, { take: 0, pre: "highpass=f=300,", fo: 0.18 });

// 23: only hiss, threads, his breath; click23 THE WET CLICK (3 of 3); her knees on carpet
spot("dr-breath", S(23, 0.15), -24, 1.35, { take: 1, fi: 0.08, fo: 0.2, pre: rate(0.85) + "highpass=f=180,lowpass=f=2400," });
cloth(m1("straight23"), -26, 1, 0.38, false);
near("fx:wet-click", CLICK23, -11, 0.22); KEY.push(["click23", CLICK23]);
near("step-carpet", m1("kneel23"), -18, 0.32, { take: 2, pre: "lowpass=f=1800," });
near("sack-thump", m1("kneel23") + 0.02, -20, 0.35, { take: 1, pre: "lowpass=f=900," });

// 24: tin cans bright; skid24 tyres on water (no crash), white quiet rain + silk sliding
MK.cans24.forEach((t, i) => {
  spot("pot-bang", t, -21 - (i % 2), 0.28, { take: 0, stop: SKID24, pre: "highpass=f=1100," });
  if (i % 2 === 0) spot("bs-cups", t + 0.03, -24, 0.32, { take: i % 4, stop: SKID24, pre: "highpass=f=1400," });
});
near("hs-tyres", SKID24, -15, Math.min(1.25, m1("white24") - SKID24 + 0.15), { take: 0, fi: 0.04, fo: 0.45, pre: "highpass=f=450,lowpass=f=4200," });
spot("vl-sheet-slide", SKID24 + 0.45, -24, E(24) - SKID24 - 0.45, { take: 0, fi: 0.18, fo: 0.25, pre: "highpass=f=1500," });
spot("dr-hair-hiss", m1("white24"), -25, E(24) - m1("white24"), { take: 0, fi: 0.10, fo: 0.15, pre: "highpass=f=1600," });

// 25-26: rip25 long tear of silk -> waltz -> knot26 tight silk pull
near("fx:rip-long", RIP25, -9, 0.68, { fo: 0.10 }); KEY.push(["rip25", RIP25]);
spot("fx:silk-strain-01", m1("tie25"), -25, 0.55, { fo: 0.15 });
near("fx:silk-strain-02", m1("knot26"), -18, 0.52, { fo: 0.10 });

// 27: silk on each pull27, smallest sob
MK.pull27.forEach((t, i) => near(`fx:silk-strain-0${1 + (i % 3)}`, t, -18 - (i % 2), 0.55, { fo: 0.10 }));
near("bs-sob", VE("L21", 0.04), -23, 0.36, { take: 0, pre: "highpass=f=280,lowpass=f=4200,", fo: 0.10 });

// 28: thread28, slip28 silk on wool, crawl28 fingertips on carpet, miss28 close on nothing
near("fx:thread-05", m1("thread28"), -18, 0.09);
near("dr-hair-hiss", m1("slip28"), -20, 0.45, { take: 2, pre: "highpass=f=1300,", fo: 0.10 });
spot("iz-cloth", m1("slip28") + 0.04, -23, 0.45, { take: 2, pre: "highpass=f=400,lowpass=f=2600," });
near("bs-nails-wood", m1("crawl28"), -21, Math.min(1.0, m1("miss28") - m1("crawl28")), { take: 0, pre: "highpass=f=220,lowpass=f=1700,", fo: 0.12 });
near("dr-cloth-rasp", m1("crawl28") + 0.12, -24, 0.75, { take: 1, pre: "highpass=f=800,lowpass=f=2800,", fo: 0.14 });
near("iz-cloth", m1("miss28"), -27, 0.24, { take: 3, pre: "highpass=f=500,", fo: 0.08 });

// 29: string holds; tiny shift at see29
cloth(m1("see29"), -29, 2, 0.35, false);

// 30: letgo30 string cut + sharp silk snap; under the lid again (400 Hz) + heart faster + loop silk near
near("fx:thread-09", LETGO, -12, 0.09); KEY.push(["letgo30", LETGO]);
near("dr-cloth-rasp", LETGO + 0.01, -18, 0.24, { take: 0, pre: "highpass=f=1500," });
bed(LID_BED, LETGO + 0.02, BREATH31 - 0.04, -40, { pre: LID, fi: 0.03, fo: 0.03, toBus: "nr" });
{
  let t = LETGO + 0.08, i = 0;
  while (t < BREATH31 - 0.14) {
    const u = (t - LETGO) / Math.max(0.2, BREATH31 - LETGO);
    near(i % 2 === 0 ? "heartbeat" : "bus-heart", t, -13.5 + 1.5 * u, 0.36, { take: i % 3, pre: LID, stop: BREATH31 - 0.04, fo: 0.05 });
    t += 0.46 - 0.11 * u; i++;
  }
}
near("fx:silk-strain-04", m1("loop30"), -15, 0.62, { fo: 0.10 });
near("iz-robe", m1("loop30") + 0.25, -20, 0.90, { take: 0, pre: "highpass=f=1000,", stop: BREATH31 - 0.04, fo: 0.14 });

// 31: grab31 + huge breath on breath31 (lid flies off)
near("bb-cloth", m1("grab31"), -19, 0.22, { take: 3, stop: BREATH31 - 0.04, fo: 0.03, pre: "highpass=f=300," });
near("fx:breath-big", BREATH31, -9, 1.05, { fo: 0.18 }); KEY.push(["breath31", BREATH31]);

// 32: loop opens; then 0.6 s after dead32 with NOTHING but ONE thread
near("vl-sheet-slide", m1("open32"), -20, 0.72, { take: 1, pre: "highpass=f=1300,", stop: DEAD32, fo: 0.10 });
near("fx:silk-strain-01", m1("open32") + 0.10, -21, 0.55, { stop: DEAD32, fo: 0.10 });
near("fx:thread-11", DEAD32 + 0.30, -17, 0.09);

// 33: bare feet two steps; hands on cloth at hands33
near("fx:step-wood-03", S(33, 0.06), -20, 0.22);
near("fx:step-wood-04", VE("L24", 0.08), -20, 0.22);
near("bb-cloth", m1("hands33"), -21, 0.42, { take: 0, pre: "highpass=f=280," });
near("iz-cloth", m1("hands33") + 0.08, -23, 0.38, { take: 1, pre: "highpass=f=350," });

// 34: same silk of shot 1 at pull34[0], ends dead at black in the middle of pull34[1]
near("fx:silk-strain-01", m1("pull34", 0, 0), -18, 0.72, { fo: 0.12 });
spot("dr-cloth-rasp", m1("eyes34"), -29, 0.35, { take: 2, pre: "highpass=f=1500," });
near("fx:silk-strain-02", m1("pull34", 0, 1), -16, BLACK - m1("pull34", 0, 1), { stop: BLACK, fo: 0.006 });

// ==== SILK THREADS GIVING WAY: from tear22[0] to black, NEVER stops, irregular, closer and closer together towards black
{
  const rnd = makeRnd(9021047);
  const tStart = m1("tear22", 0, 0) + 0.18;
  const keyTimes = KEY.map(([, kt]) => kt);
  let t = tStart, prev = -1;
  while (t < BLACK - 0.06) {
    const u = Math.max(0, Math.min(1, (t - tStart) / Math.max(1, BLACK - tStart)));
    const nearKey = keyTimes.some((kt) => t >= kt - 0.12 && t <= kt + 0.06);
    // Respect the 0.6 s dead32 silence (which has its single stark thread placed above) and KEY onset windows
    if (!nearKey && (t < DEAD32 - 0.03 || t > DEAD32 + 0.66)) {
      let idx = Math.floor(rnd() * 12);
      if (idx === prev) idx = (idx + 1) % 12;
      prev = idx;
      const inWaltz = t >= S(24) && t <= E(26);
      const db = inWaltz ? (-29.5 + 1.5 * rnd()) : (-24.5 + 5.5 * u + 1.5 * (rnd() - 0.5));
      near(`fx:thread-${String(idx + 1).padStart(2, "0")}`, t, db, 0.10, { stop: BLACK, fo: 0.012 });
    }
    const baseGap = 1.22 * Math.pow(0.175, u);
    t += Math.max(0.11, baseGap * (0.68 + 0.62 * rnd()));
  }
}

// ==== THE HOLES: spot effects, music and beds are cut dead (NEAR and voices untouched, except black cuts NEAR too)
const HOLES = [
  [LOOSE7 + 0.02, GRAB8],             // 7B-8A: under the lid (only 400 Hz lid + heart on nr)
  [SNIP + 0.005, DROP18],             // 17-18: dead after SNIP (0.45 s+) and >1.2 s storyteller silence until drop18
  [LETGO + 0.02, BREATH31],           // 30-31: under the lid again until breath31
  [DEAD32 + 0.02, DEAD32 + 0.64],     // 32: 0.6 s with nothing but one thread
  [BLACK, DUR],                       // 34: nothing from black, no tail
].filter(([a, b]) => b - a > 0.02);
const HOLES_BD = HOLES;

// ==== MIX, MASTER, CHECKS
const k = ins.length / 2, pre = `${TMP}/pre.wav`, rest = `${TMP}/rest.wav`, near_ = `${TMP}/near.wav`;
const mixbus = (b, o) => { const a = bus.map((v, i) => (v === b ? `[a${i}]` : "")).filter(Boolean); return a.join("") + `amix=inputs=${a.length}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(3)}${o}`; };
const gate = (H, EX = []) => `volume='${[...H.map(([a, b]) => `(1-min(clip((t-${a.toFixed(3)})/0.010,0,1),clip((${b.toFixed(3)}-t)/0.010,0,1)))`), ...EX].join("*") || "1"}':eval=frame`;
const NDIP = {}, BLACK_CUT = `(1-clip((t-${BLACK.toFixed(3)})/0.006,0,1))`;
const build = (extra, extraNr = {}) => {
  const mkEx = (mp) => Object.entries(mp).map(([id, d]) => { const l = LINE[id]; return `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(l.at - 0.14).toFixed(2)})/0.12,0,1),clip((${(l.end + 0.2).toFixed(2)}-t)/0.2,0,1)))`; });
  const EXTRA = mkEx(extra);
  const NG_TERMS = [
    BLACK_CUT,
    ...speech.map(([a, b]) => { const id = ORDER.find((i) => LINE[i].end >= a && LINE[i].at <= b), d = (NDIP[id] ?? 6) + (extraNr[id] ?? 0); return `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(a - 0.02).toFixed(2)})/0.08,0,1),clip((${(b + 0.12).toFixed(2)}-t)/0.12,0,1)))`; }),
  ];
  const NG = `volume='${NG_TERMS.join("*")}':eval=frame`;
  const graph = f.join(";") + ";" + mixbus("vo", ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,asplit=3[v][sc][sc2]") + ";" + mixbus("nr", `,asetnsamples=64,${NG},asplit=2[q][qo]`) + ";" + mixbus("re", "[r0]") + ";" + mixbus("bd", "[b0]") +
    `;[r0][sc]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=200:makeup=1,alimiter=limit=0.5:attack=3:release=80:level=false:latency=1,asetnsamples=64,${gate(HOLES, EXTRA)},asplit=2[r][ro];[b0][sc2]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=200:makeup=1,asetnsamples=64,${gate(HOLES_BD, EXTRA)},asplit=2[b][bo]` +
    `;[v][q][r][b]amix=inputs=4:normalize=0,highpass=f=40,atrim=0:${DUR.toFixed(3)}[out];[ro][bo]amix=inputs=2:normalize=0,highpass=f=40,atrim=0:${DUR.toFixed(3)}[rest];[qo]atrim=0:${DUR.toFixed(3)}[near]`;
  ff(...ins, "-filter_complex", graph, "-map", "[out]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", pre, "-map", "[rest]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", rest, "-map", "[near]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", near_);
};
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const margins = () => {
  const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], xr = pcm(rest, bp), xn = pcm(near_, bp), xm = pcm(pre, bp), other = xr.map((v, i) => v + (xn[i] || 0)), out = {};
  for (const id of ORDER) { const voiced = TJ.lines[id].voiced; const e = (x) => { let s = 0, n = 0; for (const [a, b] of voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); }; out[id] = +(e(xm.map((v, i) => v - (other[i] || 0))) - e(other)).toFixed(1); }
  return out;
};

let extra = {}, extraNr = {}, mg = null;
for (let pass = 0; pass < 4; pass++) {
  build(extra, extraNr); mg = margins(); const low = Object.entries(mg).filter(([, v]) => v < 6.4); if (!low.length || pass === 3) break;
  for (const [id, v] of low) { extra[id] = Math.min(12, (extra[id] ?? 0) + (6.8 - v)); extraNr[id] = Math.min(10, (extraNr[id] ?? 0) + (6.8 - v) * 0.7); }
  console.log(`pass ${pass}: under 6.4 dB:`, low.map(([i, v]) => `${i} ${v}`).join(" "), "-> extra dip", JSON.stringify(extra));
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
for (const [n, t] of [["loose7", LOOSE7], ["SNIP", SNIP], ["tip22", TIP22], ["letgo30", LETGO], ["black", BLACK]]) {
  say(`${n}@${t.toFixed(3)}: rest 40 ms before ${(rms(rf, t - 0.05, t - 0.01) + gain).toFixed(0)} dB, from +20 ms ${t + 0.04 < DUR ? (rms(rf, t + 0.02, Math.min(DUR, t + 0.3)) + gain).toFixed(0) : "-"} dB`);
}
say("silences (all but voices, dB):", [
  [SNIP + 0.28, m1("thud18") - 0.02, "after SNIP"],
  [m1("thud18") + 0.48, DROP18 - 0.04, "18 storyteller"],
  [DEAD32 + 0.04, DEAD32 + 0.25, "32 pre-thread"],
  [DEAD32 + 0.42, DEAD32 + 0.62, "32 post-thread"],
  [BLACK + 0.02, DUR, "black"],
].filter(([a, b]) => b - a > 0.02).map(([a, b, n]) => { const e = Math.max(rms(rf, a, b), rms(nf, a, b)) + gain; return `${n} ${a.toFixed(2)}-${b.toFixed(2)}: ${e.toFixed(0)}`; }).join(" | "));
writeFileSync(D + "sound/mix-table.txt", report.join("\n") + "\n");
