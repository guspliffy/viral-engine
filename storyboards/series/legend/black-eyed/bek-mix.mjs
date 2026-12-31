// Sound mix for Black-Eyed Children: voices + score + sfx -> out/legend-black-eyed/mix.wav (1x, END 100.05 s). Pattern = jd-mix.mjs.
//   node storyboards/series/legend/black-eyed/bek-mix.mjs [out/legend-black-eyed/mix.wav]      (run from the repo root)
// Library sounds only, ffmpeg only. Voices levelled to the narrator's loudness (measured per line), then gain 1.0 + light per-line filters;
// 22 Dec 2026 (Jonny on the Doppelganger: no old PotatoBrawl sounds): no thud, cushion-poof, put-down-glass, kenney latch or hero-hit; every sound starts at its attack (skip).
// score 0.45 under speech (ducks to 0.64 x gap), ~0.7 in gaps; loudnorm I=-14 TP=-1.5; hard silence from cues.black (99.48).
// Only ONE brass hit: hero-hit at 69.2. Other hits are low strings + timpani (wl-hit). From 74.7 only ONE breath (breath_one 88.75).
import { readFileSync, mkdirSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
const D = new URL(".", import.meta.url).pathname;
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), LJ = JSON.parse(readFileSync(D + "lines.json", "utf8"));
const OUT = "out/legend-black-eyed", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const DUR = TJ.end, C = TJ.cues, BLACK = C.black[0], VE = TJ.voEnd;
const man = (p) => JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("assets/music/ai/manifest.json"), SFX = man("assets/sfx/ai/manifest.json"), CAT = JSON.parse(readFileSync("assets/sfx/catalog.json", "utf8")).sounds, missing = [];
const find = (id, k = 0) => {
  let m = MUS.find((s) => s.id === id), base = "assets/music/ai/";
  if (!m) { m = SFX.find((s) => s.id === id); base = "assets/sfx/ai/"; }
  if (!m && CAT[id]) { m = { files: CAT[id].files }; base = "assets/sfx/"; }
  if (!m || !m.files?.length) { if (!missing.includes(id)) missing.push(id); return null; }
  return (m.base || base) + m.files[k % m.files.length];
};
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
const lufs = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128", "-f", "null", "-"], { encoding: "utf8" }).stderr; const s = e.slice(e.lastIndexOf("Summary:")); return parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]); };
// ---- lines
const LINE = {}, ORDER = [], LT = Object.fromEntries(TJ.lines);
for (const [id, spk, text] of LJ.lines) { const at = LT[id], d = dur(`${OUT}/vo/${id}.wav`); LINE[id] = { id, spk, text, at, end: at + VE[id], fileDur: d, lufs: lufs(`${OUT}/vo/${id}.wav`) }; ORDER.push(id); }
const nar = ORDER.filter((i) => LINE[i].spk === "N").map((i) => LINE[i].lufs).sort((a, b) => a - b), TARGET = nar[Math.floor(nar.length / 2)];
// per-line extra: [filter chain, dB]
const ECHO = (ms, d) => `aecho=0.85:0.6:${ms}:${d}`;
const VX = {
  L18: [`highpass=f=280,lowpass=f=4200,${ECHO(45, 0.18)}`, 1], L20: [`highpass=f=280,lowpass=f=4200,${ECHO(45, 0.18)}`, 1],
  L23: [`lowpass=f=3000,highpass=f=120,${ECHO(60, 0.25)}`, -2], L25: [`lowpass=f=3000,highpass=f=120,${ECHO(60, 0.25)}`, -2],
  L09: ["lowpass=f=6000", 2], L10: ["lowpass=f=5500", 0],
};
const build = (withVoice) => {
  const ins = [], f = [], cueRows = [], voRows = [];
  const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
  if (withVoice) for (const id of ORDER) {
    const l = LINE[id], [x = "", xdb = 0] = VX[id] ?? [], g = Math.max(-8, Math.min(8, TARGET - l.lufs)) + xdb;
    const fade = id === "L15" ? `afade=t=out:st=${(l.fileDur - 0.04).toFixed(3)}:d=0.04,` : "";
    add(`${OUT}/vo/${id}.wav`, l.at, 1.0, `volume=${g.toFixed(2)}dB,${x ? x + "," : ""}${fade}`);
    voRows.push([id, l.spk, l.at.toFixed(2), l.end.toFixed(2), `${l.lufs.toFixed(1)} LUFS`, `${g >= 0 ? "+" : ""}${g.toFixed(1)} dB`, x || "dry"]);
  }
  const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a && l.at < b).map((l) => `between(t,${(l.at - a - 0.05).toFixed(2)},${(l.end - a + 0.05).toFixed(2)})`);
  const M = (id, a0, b, gap = 0.7, fi = 0.3, fo = 0.4, take = 0, extra = "", skip = 0) => {
    const a = a0 > 0.1 ? Math.max(0, a0 - 0.35) : a0, fi2 = a0 > 0.1 ? Math.max(fi, 0.4) : fi;
    const sp = speech(a, b), g = sp.length ? `volume='if(gt(${sp.join("+")},0),${(gap * 0.64).toFixed(2)},${gap})':eval=frame,` : `volume=${gap},`;
    add(find(id, take), a, 1, `${skip ? `atrim=start=${skip},asetpts=PTS-STARTPTS,` : ""}aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi2},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},${extra}${g}`);
  };
  const one = (id, t, g = 0.8, len = 3, k = 0, extra = "", fo = 0.3, skip = 0) => { add(find(id, k), t, g, `${skip ? `atrim=start=${skip},asetpts=PTS-STARTPTS,` : ""}atrim=0:${len},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},${extra}`); };
  const bed = (id, a, b, g, extra = "", k = 0, fi = 0.5, fo = 0.5, skip = 0) => add(find(id, k), a, g, `${skip ? `atrim=start=${skip},asetpts=PTS-STARTPTS,` : ""}aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${(b - a - fo).toFixed(2)}:d=${fo},${extra}`);
  // ---- sfx cues (timing.json cues: id -> [times])
  const R = {
    palm_lands: (t) => one("bus-wood", t, 0.52, 0.3, 0, "lowpass=f=1200,", 0.1),
    slam: (t) => one("door-slam", t, 0.9, 0.9, 0, "", 0.2),
    bolt: (t, i) => one(i === 1 ? "vl-key-lock" : "ax-bolt", t, 0.8, 0.7, 0, "", 0.15, i === 1 ? 0 : 2.0),
    chain: (t, i) => one(i === 0 ? "wa-chain" : "kr-chain-wood", t, i === 0 ? 0.5 : 0.35, 1.0, 0, i === 0 ? "" : "asetrate=44100*1.15,aresample=44100,", 0.3),
    clap_mouth: (t) => one("vl-cloth-throw", t, 0.25, 0.2, 2, "", 0.06, 0.03),
    self_clap: (t) => one("vl-cloth-throw", t, 0.25, 0.2, 2, "", 0.06, 0.03),
    knock_door: (t) => one("bs-knock", t, 0.75, 0.34, 1, "", 0.1),
    knock_window: (t) => one("dr-knock", t, 1.4, 0.3, 0, "asetrate=44100*1.6,aresample=44100,highpass=f=700,", 0.05),
    back_handle: (t) => { for (let i = 0; i < 3; i++) one("bs-latch", t + i * 0.13, 0.8, 0.12, 3, "", 0.04, 0.23); },
    scream: (t, i) => { one("bs-shriek", t, i === 0 ? 0.2 : 0.2, i === 0 ? 1.8 : 1.2, 0, "", 0.3); one("yo-ice-creak", t, 0.15, 1.5, 0, "", 0.4); },
    handprints: (t) => one("yo-frost", t, 0.35, 0.35, 0, "", 0.1),
    footsteps_away: (t) => one("step-snow", t, 0.5, 0.5, 0, "", 0.15),
    blanket_drops: (t) => one("vl-cloth-throw", t, 0.6, 0.38, 3, "", 0.1),
    chain_off: (t) => { one("kr-chain-wood", t, 0.6, 0.9, 0, "", 0.3); one("bs-latch", t + 0.1, 0.8, 0.13, 3, "", 0.04, 0.23); },
    door_opens: (t) => one("wood-door-creak", t, 0.3, 1.4, 0, "", 0.4, 2.6),
    hand_closes: (t) => { one("yo-frost", t, 0.25, 1.0, 0, "", 0.3); one("yo-ice-creak", t, 0.2, 1.2, 0, "", 0.3); },
    boots_stop: (t) => { one("heavy-stair", t - 0.5, 0.7, 0.4, 0, "", 0.1); one("heavy-stair", t, 0.8, 0.4, 1, "", 0.1); },
    hand_opens: (t) => one("vl-cloth-throw", t, 0.4, 0.3, 2, "", 0.1),
    fall_back: (t) => one("golem-attic-thud", t, 1.1, 0.45, 0, "lowpass=f=1200,", 0.12),
    ring: (t, i) => one("sd-ring", t, 0.7, i === 0 ? 1.25 : 1.35, 0, "", 0.04),   // an old bell phone; cut dead at pick_up (58.75)
    pick_up: (t) => one("bs-latch", t, 0.8, 0.13, 3, "", 0.04, 0.23),
    sam_reaches: () => {},
    door_wide: (t) => one("wood-door-creak", t, 0.35, 1.4, 0, "", 0.4, 2.6),
    lamps_out: (t) => { one("bb-torch", t, 0.9, 0.2, 0, "", 0.05); one("bus-thud", t + 0.04, 0.45, 0.4, 0, "lowpass=f=500,", 0.15); },
    hand_in_hand: (t) => one("vl-cloth-throw", t, 0.2, 0.2, 2, "", 0.06, 0.03),
    closet_shut: (t) => { one("wl-closet", t - 0.7, 0.45, 0.7, 0, "", 0.05, 3.1); one("bs-latch", t, 0.85, 0.13, 3, "", 0.04, 0.23); },
    squeeze: (t) => one("yo-frost", t, 0.2, 0.5, 0, "", 0.2),
    shadow_stops: (t) => one("ax-creak", t, 0.45, 0.6, 0, "lowpass=f=1800,", 0.15),
    slats_shake: (t) => one("shutters", t, 0.25, 0.45, 0, "lowpass=f=2000,", 0.1, 0.6),
    fingers_in: (t) => { for (let i = 0; i < 4; i++) one("tk-tik", t + i * 0.12, 0.3, 0.06, 0, "lowpass=f=3000,", 0.02); },
    white_hand: (t) => one("yo-frost", t, 0.4, 0.6, 0, "", 0.2),
    steps_away: (t) => { for (let i = 0; i < 6; i++) one("step-snow", t + i * 0.5, 0.4 * Math.pow(0.65, i), 0.5, i, "", 0.15); },
    breath_one: (t) => one("bb-breath", t, 0.9, 1.5, 0, "", 0.4),
    look_back: () => {}, eyes_down: () => {}, black: () => {}, music_out: () => {},
    girl_eyes_up: (t) => { one("yo-frost", t, 0.4, 0.15, 0, "", 0.05); M("hs-low-strings", t, BLACK, 0.35, 0.05, 0.01, 0, "", 6); },
  };
  for (const [id, ts] of Object.entries(C)) {
    const u0 = ins.length;
    ts.forEach((c, i) => { if (!R[id]) throw new Error("no recipe for cue " + id); R[id](Array.isArray(c) ? c[0] : c, i); });
    const files = [...new Set(ins.slice(u0).filter((x, i, a) => a[i - 1] === "-i"))];
    cueRows.push([id, ts.map((c) => (Array.isArray(c) ? c.join("-") : c)).join(" "), files.join(" + ") || "(marker)", "per recipe"]);
  }
  // breaths of June (0.5 gain) and Sam in gaps, soft; none from 74.7 on except breath_one
  for (const [t, who] of [[29.5, "June"], [37.6, "June"], [45.8, "June"], [55.3, "Sam"]]) one("bb-breath", t, 0.22, 1.2, who === "Sam" ? 1 : 0, "", 0.4);
  cueRows.push(["breaths (gaps)", "29.5 37.6 45.8 55.3", "bb-breath", "0.22"]);
  // ---- beds: clock 0-69.2 (stops dead), wind far under, louder with the door open, muffled in the closet
  bed("clock-tick", 0, 69.2, 0.08, "", 0, 0.1, 0.02);
  bed("winter-wind", 0, 44.35, 0.05, "", 0, 0.1, 0.8);
  bed("winter-wind", 44.35, 52.25, 0.08, "", 0, 1.0, 0.3, 2);
  bed("winter-wind", 52.25, 69.2, 0.07, "", 0, 0.3, 0.3, 1);
  bed("winter-wind", 69.2, 74.45, 0.1, "", 0, 2.5, 0.3, 3);
  bed("winter-wind", 74.45, BLACK, 0.1, "lowpass=f=600,", 0, 0.5, 0.01, 1);
  cueRows.push(["clock bed", "0-69.2", "clock-tick", "0.12"], ["wind bed", "0-44.35 .07; 44.35-52.25 .28; -69.2 .07; 69.2-74.45 .4 rising; closet lowpass 600 .1", "winter-wind", ""]);
  // ---- score
  const HELD = 0.2, L = "hs-low-strings", CS = (id, ...r) => M(id, ...r);
  M(L, 0, 13.0, 0.4, 0.05, 0.5, 0);                                       // low strings from frame 0
  M("dr-strings", 0, 13.0, 0.2, 0.05, 0.5, 0, "", 2);
  one("wl-note", 2.3, 0.14, 2.0, 0, "", 1.0);                              // one soft sting on the title line
  M("cl-cello", 13.0, 21.8, 0.55, 0.4, 0.4, 0);                           // solo cello enters
  M(L, 13.0, 21.8, 0.3, 0.4, 0.4, 1, "", 8);
  M("cl-strings", 21.8, 24.7, 0.45, 0.4, 0.05, 0); M("st-build-pulse", 21.8, 24.7, 0.4, 0.6, 0.05, 0);   // build under the knocks
  one("cl-hard", 24.78, 0.38, 2.0, 0, "lowpass=f=1200,", 0.8);              // hit on the scream
  M(L, 24.78, 26.8, 0.5, 0.1, 0.05, 0, "", 4);
  one("cl-hard", 26.8, 0.32, 1.8, 1, "lowpass=f=1200,", 0.8);
  M(L, 26.8, 29.7, 0.4, 0.1, 0.5, 1, "", 10);
  M("dr-strings", 29.7, 35.1, 0.32, 0.8, 0.3, 0, "", 6);                  // quiet and warmer
  M("sm-open", 35.1, 44.0, 0.5, 0.2, 0.6, 0, "", 0); M(L, 35.1, 44.0, 0.3, 0.3, 0.6, 0, "", 12);   // music box over low strings
  M(L, 44.0, 45.3, HELD, 0.1, 0.1, 0, "", 14);                            // music out: held string only
  M(L, 45.3, 52.3, 0.18, 0.3, 0.1, 1, "", 3);
  one("cl-cello", 47.15, 0.25, 3.0, 0, "lowpass=f=700,", 1.2, 2.0);        // a deep cello as the hand closes
  M(L, 52.3, 52.7, HELD, 0.05, 0.05, 0, "", 14);
  M("st-build-pulse", 52.7, 65.9, 0.2, 0.5, 0.4, 1); M(L, 52.7, 65.9, 0.22, 0.5, 0.4, 0, "", 5);
  M(L, 65.9, 69.1, HELD, 0.4, 0.05, 0, "", 14);
  one("cl-turn", 69.2, 0.75, 1.8, 1, "", 0.7);                             // THE brass hit: the door stands wide open
  M("wl-chase", 69.9, 74.4, 0.1, 0.1, 0.1, 0);                           // driving string pulse for the run
  M(L, 74.7, 86.5, 0.15, 0.6, 0.6, 0, "", 7); M("st-build-pulse", 74.7, 86.5, 0.1, 1.0, 0.8, 0, "lowpass=f=900,", 2);   // closet: barely there, slow pulse
  M(L, 86.5, 92.1, HELD, 0.4, 0.4, 0, "", 14);                            // music out: held string only
  M("sm-open", 92.1, BLACK, 0.55, 0.3, 0.01, 0, "", 0);                    // the music box phrase again, slow, alone; stops dead
  cueRows.push(["score", "see script", "hs-low-strings dr-strings cl-cello cl-strings st-build-pulse wl-note cl-hard cl-turn wl-chase sm-open", "0.1-0.7"]);
  return { ins, f, cueRows, voRows };
};
const render = (b, out) => {
  const k = b.ins.length / 2;
  const graph = b.f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,highpass=f=60,atrim=0:${BLACK},afade=t=out:st=${BLACK - 0.01}:d=0.01,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)}[out]`;
  ff(...b.ins, "-filter_complex", graph, "-map", "[out]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", out);
  return k;
};
const full = build(true), bare = build(false), pre = `${OUT}/premaster.wav`, preBed = `${OUT}/premaster-novoice.wav`;
const k = render(full, pre); render(bare, preBed);
const m1 = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", pre, "-af", "loudnorm=I=-14:TP=-1.5:print_format=json", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const mj = JSON.parse(m1.slice(m1.lastIndexOf("{"), m1.lastIndexOf("}") + 1));
const norm = `loudnorm=I=-14:TP=-1.5:measured_I=${mj.input_i}:measured_TP=${mj.input_tp}:measured_LRA=${mj.input_lra}:measured_thresh=${mj.input_thresh}:offset=${mj.target_offset}:linear=true`;
let trim = 0;
for (let pass = 0; pass < 3; pass++) {
  ff("-i", pre, "-af", `${norm},volume=${trim}dB`, "-ar", "44100", "-ac", "1", mixPath);
  const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mixPath, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const tp = parseFloat((e.slice(e.lastIndexOf("Summary:")).match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1]);
  if (tp <= -1.55) break;
  trim -= tp + 1.55;
}
console.log("mix", mixPath, `${dur(mixPath).toFixed(2)} s`, "inputs", k, missing.length ? "MISSING: " + missing.join(",") : "all sounds present", `(trim ${trim.toFixed(2)} dB)`);
console.log(`\nCUES (id | times | files | level)`); for (const r of full.cueRows) console.log(" ", r.join(" | "));
console.log(`\nLINES (id spk at end | pre-loudness | gain | filter), narrator target ${TARGET.toFixed(1)} LUFS`); for (const r of full.voRows) console.log(" ", r.join(" | "));
// ---- checks
const SR = 8000, db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = []) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
const x = pcm(mixPath), win = 0.5;
const rms = (a, b, y = x) => { let s = 0, n = 0; for (let i = Math.round(a * SR); i < Math.min(y.length, Math.round(b * SR)); i++) { s += y[i] * y[i]; n++; } return db(Math.sqrt(s / Math.max(1, n))); };
const rows = []; for (let t = 0; t + win <= 99.4 + 1e-6; t += win) rows.push([t, rms(t, t + win)]);
const mn = rows.reduce((m, r) => (r[1] < m.db ? { db: r[1], t: r[0] } : m), { db: 99, t: 0 });
console.log(`\nRMS ${win} s windows 0.0-99.4: minimum ${mn.db.toFixed(1)} dBFS at ${mn.t.toFixed(1)} s (needs >= -45); windows below -45: ${rows.filter((r) => r[1] < -45).map(([t, d]) => `${t.toFixed(1)}:${d.toFixed(1)}`).join(" ") || "none"}`);
console.log(`after black ${BLACK}-${DUR}: RMS ${rms(BLACK + 0.02, DUR).toFixed(1)} dBFS`);
// voice vs rest in 300-3400 Hz: bandpass the full and the no-voice premaster (same gain), voice = full - bed
const bp = ["-af", "highpass=f=300,lowpass=f=3400"], xf = pcm(pre, bp), xb = pcm(preBed, bp);
const vv = new Float32Array(xf.length); for (let i = 0; i < xf.length; i++) vv[i] = xf[i] - xb[i];
const sn = ORDER.map((id) => { const l = LINE[id]; return [id, rms(l.at, l.end, vv) - rms(l.at, l.end, xb)]; });
const worst = sn.reduce((m, r) => (r[1] < m[1] ? r : m));
console.log("voice vs rest (300-3400 Hz, dB):", sn.map(([i, d]) => `${i}:${d.toFixed(1)}`).join(" "));
console.log(`worst line: ${worst[0]} ${worst[1].toFixed(1)} dB (needs >= 6)`);
const eb = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mixPath, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const sum = eb.slice(eb.lastIndexOf("Summary:"));
console.log("loudness:", (sum.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1], "LUFS; true peak:", (sum.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1], "dBTP (limit -1.5)");
