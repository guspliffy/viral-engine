// Sound mix for The Kuntilanak: voices + score + sfx -> out/legend-kuntilanak/mix.wav (1x, END 89.10 s). Pattern = jd-mix.mjs.
//   node storyboards/series/legend/kuntilanak/kuntilanak-mix.mjs [out/legend-kuntilanak/mix.wav]
// Library takes only (no synth). Her sound is a baby's cry: LOUD = far, QUIET/thin = close. Second sound: the small iron TIK.
// Designed once with ffmpeg into out/legend-kuntilanak/: cry-loud.wav, cry-near.wav, tik.wav, neck.wav, gong.wav, gong-low.wav.
// No sounds from the old game library (assets/sfx/catalog.json) and no trailer hits (Jonny, 22 Dec 2026).
// SUBSTITUTIONS (library has no gamelan/gong/comb/oars/tin): gong = ax-bell (+kr-church-bell) pitched down; metallophone = cg-iron-ting
// pitched down; bamboo flute = st-dawn-release (nai) / whistle-note; frame drum = cg-m06-bodhran + st-build-pulse; river = water-gush
// lowpassed; far oars = swim-splash; comb = dr-hair-hiss highpassed; tin lid = bowl-scrape + cg-iron-ting; lamp sizzle = cg-iron-hiss.
import { readFileSync, mkdirSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
const D = new URL(".", import.meta.url).pathname;
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8"));
const OUT = "out/legend-kuntilanak", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const DUR = TJ.end, C = TJ.cues, BLACK = C.black;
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
// ---- designed sounds (built once, from library takes)
const CRYL = `${OUT}/cry-loud.wav`, CRYN = `${OUT}/cry-near.wav`, TIK = `${OUT}/tik.wav`, NECK = `${OUT}/neck.wav`, GONG = `${OUT}/gong.wav`, GONGL = `${OUT}/gong-low.wav`;
{
  const cry = find("cg-cry-far", 0), tk = find("tk-tik", 0), ting = find("cg-iron-ting", 0), cr = find("wood-door-creak", 0), bell = find("ax-bell", 0), bh = find("kr-church-bell", 0);
  // newborn cry, open air: the far take, brought up, with a long soft outdoor tail
  ff("-i", cry, "-af", "highpass=f=250,lowpass=f=5200,volume=3.0,aecho=0.7:0.5:140|310:0.28|0.16,alimiter=limit=0.9", "-ar", "44100", "-ac", "1", CRYL);
  // the same take, thin, soft, dry, very close: narrower, brighter, no tail
  ff("-i", cry, "-af", "highpass=f=700,lowpass=f=4200,equalizer=f=2600:t=q:w=1.2:g=3,volume=2.2,alimiter=limit=0.8", "-ar", "44100", "-ac", "1", CRYN);
  // one small dry iron tick on bone-dry wood
  ff("-i", tk, "-i", ting, "-filter_complex", "[0:a]atrim=0:0.09,asetpts=PTS-STARTPTS,highpass=f=900,volume=1.6[a];[1:a]atrim=0.0:0.18,asetpts=PTS-STARTPTS,highpass=f=2500,volume=0.16,afade=t=out:st=0.08:d=0.1[b];[a][b]amix=inputs=2:normalize=0,alimiter=limit=0.9,afade=t=out:st=0.2:d=0.01[o]", "-map", "[o]", "-ar", "44100", "-ac", "1", TIK);
  // slow bamboo creak: a door creak slowed down and softened
  ff("-i", cr, "-af", "atrim=0.3:2.3,asetpts=PTS-STARTPTS,rubberband=pitch=1.35:tempo=0.8,lowpass=f=2400,highpass=f=200,afade=t=in:d=0.2,afade=t=out:st=1.8:d=0.4,volume=1.2", "-ar", "44100", "-ac", "1", NECK);
  // gongs: church bell pitched down + dulled (gong), and a low one with a heavy bell under it
  ff("-i", bell, "-af", "atrim=0:2.8,asetpts=PTS-STARTPTS,rubberband=pitch=0.62,lowpass=f=1800,aecho=0.6:0.5:70:0.35,volume=1.5,afade=t=out:st=2.2:d=0.6", "-ar", "44100", "-ac", "1", GONG);
  ff("-i", bh, "-i", bell, "-filter_complex", "[0:a]atrim=0:3,asetpts=PTS-STARTPTS,rubberband=pitch=0.6,lowpass=f=900,volume=1.0[a];[1:a]atrim=0:3,asetpts=PTS-STARTPTS,rubberband=pitch=0.45,lowpass=f=700,volume=1.0[b];[a][b]amix=inputs=2:normalize=0,alimiter=limit=0.9,afade=t=out:st=2.4:d=0.6[o]", "-map", "[o]", "-ar", "44100", "-ac", "1", GONGL);
}
// ---- lines (timing.json lines: at, who). L24 shouted over water, L22 outside the wall, L18 Mama's warm voice in the dark
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) { const at = TJ.lines[id].at, d = dur(`${OUT}/vo/${id}.wav`); LINE[id] = { id, spk: TJ.lines[id].who, at, end: at + d }; }
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const VOX = {
  L24: [0.56, "highpass=f=300,lowpass=f=3200,aecho=0.8:0.6:120:0.35,"],
  L22: [0.79, "lowpass=f=3800,"],
  L02: [1.15, ""], L07: [1.2, ""], L13: [1.35, ""],
  L18: [1.95, "equalizer=f=220:t=q:w=1:g=2.5,equalizer=f=2200:t=q:w=1.2:g=2,aecho=0.85:0.5:38:0.18,"],
};
for (const id of ORDER) { const [g, ex] = VOX[id] ?? [1.0, ""]; add(`${OUT}/vo/${id}.wav`, LINE[id].at, g, ex); }
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a && l.at < b).map((l) => `between(t,${(l.at - a - 0.05).toFixed(2)},${(l.end - a + 0.05).toFixed(2)})`);
const M = (id, a0, b, gap = 0.7, fi = 0.3, fo = 0.4, take = 0, extra = "", skip = 0) => {
  const a = a0, sp = speech(a, b), g = sp.length ? `volume='if(gt(${sp.join("+")},0),${(gap * 0.26).toFixed(2)},${gap})':eval=frame,` : `volume=${gap},`;
  add(find(id, take), a, 1, `${skip ? `atrim=start=${skip},asetpts=PTS-STARTPTS,` : ""}aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},${extra}${g}`);
};
const one = (id, t, g = 0.8, len = 3, k = 0, extra = "", fo = 0.3, skip = 0) => { add(typeof id === "string" && id.startsWith(OUT) ? id : find(id, k), t, g, `${skip ? `atrim=start=${skip},asetpts=PTS-STARTPTS,` : ""}atrim=0:${len},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},${extra}`); };
const bed = (id, a, b, g, extra = "", k = 0, fi = 0.5, fo = 0.5) => add(id.startsWith(OUT) ? id : find(id, k), a, g, `aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${(b - a - fo).toFixed(2)}:d=${fo},${extra}`);
// piecewise gain steps over [a,b] for a looped file: steps = [[t, gain], ...] (linear ramp between), time absolute
const stepsExpr = (a, st) => { let e = `${st[st.length - 1][1]}`; for (let i = st.length - 2; i >= 0; i--) { const [t0, g0] = st[i], [t1, g1] = st[i + 1]; e = `if(lt(t,${(t1 - a).toFixed(3)}),${g0}+(${g1}-${g0})*(t-${(t0 - a).toFixed(3)})/${(t1 - t0).toFixed(3)},${e})`; } return e; };
const cry = (file, a, b, steps, extra = "", fi = 0.15, fo = 0.2) => { const sp = speech(a, b); bed(file, a, b, 1, `${extra}volume='${stepsExpr(a, steps)}':eval=frame,${sp.length ? `volume='if(gt(${sp.join("+")},0),0.4,1)':eval=frame,` : ""}`, 0, fi, fo); };
const THUMP = 0.62, TAIKO = 0.6;   // matched to the level of the game-library thud and the trailer hit they replace (22 Dec 2026)
const cueRows = [];
const row = (id, times, files) => cueRows.push([id, times, files]);
// ---- the cues (sfx)
const tikAt = [...C.tik.filter((t) => t !== 55.4 && t !== 55.87 && t !== 88.8), 54.9, 55.4, 55.87].sort((a, b) => a - b);
for (const t of tikAt) one(TIK, t, 0.85, 0.3, 0, "", 0.02);
one(TIK, 88.8, 0.9, 0.3, 0, "", 0.02);
row("tik (identical file)", [...tikAt, 88.8].join(" "), "tik.wav");
one("cg-iron-hiss", C.burn, 0.14, 0.9, 0, "highpass=f=1500,", 0.5); row("burn", String(C.burn), "cg-iron-hiss (small)");
one("vl-cloth-throw", C.wristSnatch + 0.06, 0.085, 0.32, 2, "", 0.12); row("wristSnatch", String(C.wristSnatch), "vl-cloth-throw (sleeve)");
one("door-slam", C.doorShut, 0.28, 0.9, 0, "lowpass=f=1400,", 0.4); one("bs-latch", C.doorShut + 0.12, 0.45, 0.4, 0, "", 0.1); row("doorShut", String(C.doorShut), "door-slam(soft) + bs-latch");
one("bowl-scrape", C.tinOpen, 0.25, 0.45, 0, "highpass=f=1200,", 0.2); one("cg-iron-ting", C.tinOpen + 0.3, 0.12, 0.7, 0, "", 0.4); row("tinOpen", String(C.tinOpen), "bowl-scrape + cg-iron-ting");
one("dry-rustle", C.slip, 0.28, 0.7, 0, "", 0.3); row("slip", String(C.slip), "dry-rustle");
one("vl-cloth-throw", C.grabNew + 0.06, 0.085, 0.32, 2, "", 0.12); row("grabNew", String(C.grabNew), "vl-cloth-throw (sleeve)");
one("sack-thump", C.push, THUMP, 0.6, 0, "lowpass=f=600,", 0.3, 0.11); one("sack-thump", C.pushNew, THUMP, 0.6, 0, "lowpass=f=600,", 0.3, 0.11); row("push / pushNew", `${C.push} ${C.pushNew}`, "sack-thump lowpassed");
one("snuff", C.lampOut, 0.45, 0.8, 0, "", 0.3); row("lampOut", String(C.lampOut), "snuff");
one("dr-hair-hiss", 59.2, 0.3, 1.2, 0, "", 0.5); row("hair sweeps the lamp", "59.2", "dr-hair-hiss");
for (const t of C.headTurn) one(NECK, t, 0.45, 2.0, 0, "", 0.4); row("headTurn", C.headTurn.join(" "), "neck.wav");
one("dr-cloth-rasp", C.flower, 0.05, 0.5, 0, "", 0.3); row("flower", String(C.flower), "dr-cloth-rasp (almost nothing)");
for (const t of C.rise) one("dr-hair-hiss", t, 0.3, 1.0, 0, "", 0.4); row("rise", C.rise.join(" "), "dr-hair-hiss");
one("dry-rustle", C.drop, 0.35, 0.9, 0, "", 0.4); row("drop", String(C.drop), "dry-rustle");
one("mp-rustle", C.hug, 0.21, 1.2, 0, "", 0.5); row("hug", String(C.hug), "mp-rustle");
const COMB = [34.8, 35.3, 79.3, 80.3, 81.2];
for (const t of COMB) one("dr-hair-hiss", t, 0.3, 0.55, 0, "highpass=f=1400,", 0.2); row("comb strokes", COMB.join(" "), "dr-hair-hiss highpassed");
const STEP = []; for (let t = 45.5; t < 48.6; t += 0.78) STEP.push(+t.toFixed(2));
STEP.forEach((t, i) => one("step-wood", t, 0.22, 0.4, i % 2, "lowpass=f=2500,", 0.2)); row("bamboo floor steps", STEP.join(" "), "step-wood");
const RUN = []; for (let t = C.run[0], i = 0; t < C.run[1] - 0.1; t += 0.26 + (i++ % 3) * 0.02) RUN.push(+t.toFixed(2));
RUN.forEach((t, i) => one(t < 84.6 ? "heavy-stair" : "step-wood", t, t < 84.6 ? 0.3 : 0.38, 0.4, i % 2, "lowpass=f=3000,", 0.15)); row("run (ladder, then bamboo floor)", `${C.run[0]}-${RUN[RUN.length - 1]}`, "heavy-stair, step-wood");
// ---- river + far oars 22.4-26
bed("water-gush", 22.4, 26.0, 0.1, "lowpass=f=900,highpass=f=120,", 0, 0.6, 0.6);
[22.9, 23.9, 24.9].forEach((t) => one("swim-splash", t, 0.05, 0.6, 0, "lowpass=f=1500,", 0.3)); row("river + far oars", "22.4-26 (+0.9 s oars)", "water-gush lowpassed, swim-splash");
// ---- room tone, whole film until the cut
bed("cl-room", 0, BLACK + 0.2, 0.2, "", 0, 0.05, 0.05); row("room tone (bed)", `0-${BLACK}`, "cl-room");
// ---- the cry
cry(CRYN, 0.4, 11.0, [[0.4, 0.05], [3.0, 0.1], [9, 0.12], [11, 0.06]]);          // a baby's cry, small (Mama has it close)
cry(CRYL, 11.6, 14.6, [[11.6, 0.05], [14.0, 0.16], [14.6, 0.16]], "", 0.4, 0.3);   // the cry, faint
cry(CRYN, 14.6, 17.9, [[14.6, 0.0], [15.2, 0.3], [17.5, 0.3], [17.9, 0.0]], "", 0.3, 0.3);   // the cry very near, from her closed mouth
cry(CRYL, 18.0, C.push, [[18.0, 0.05], [24, 0.12], [31, 0.18], [35.7, 0.2], [35.9, 0]], "", 0.4, 0.05);  // far, faint, stops at the push
cry(CRYL, 60.3, 62.9, [[60.3, 0.35], [62.9, 0.9]], "", 0.1, 0.1);                  // LOUD, rises
cry(CRYL, 62.9, 64.6, [[62.9, 0.5], [64.6, 0.45]], "lowpass=f=2800,aecho=0.7:0.6:260:0.5,", 0.15, 0.2);   // from the far corner
const FALL = [[64.6, 0.4], [66.2, 0.28], [67.8, 0.22], [69.3, 0.13], [70.6, 0.07], [71.5, 0.03]];
cry(CRYN, 64.6, 71.7, FALL, "", 0.2, 0.2);                                         // softer and softer = closer
row("cry", "0.4-17.9 near/faint; 18-35.9 far; 60.3 LOUD; 62.9 far corner; 64.6-71.7 falling x6; 86.2 small near", "cry-loud.wav, cry-near.wav");
cry(CRYN, 86.2, BLACK + 0.1, [[86.2, 0.2], [88.8, 0.2]], "", 0.1, 0.05);
// ---- score
const L = "hs-low-strings", FLUTE = "st-dawn-release";
M(L, 0, 14.6, 0.7, 0.05, 0.6, 0, "", 0); one(GONGL, 0.05, 0.42, 3.0, 0, "", 0.8);              // 0.0 low gong + strings
M("cl-swell", 3.0, 4.6, 0.7, 0.7, 0.3, 0, "", 2);                                             // string climbs with the pull 3.0-4.4
one(GONG, 6.9, 0.5, 2.6, 0, "", 0.8);                                                         // gong 6.9
M("dr-strings", 6.9, 14.6, 0.5, 0.4, 0.6, 0, "", 0);                                          // low strings keep on
M(L, 19.2, 22.4, 0.6, 0.4, 0.5, 0, "", 10);                                                    // low string 19.2
M("dr-strings", 22.4, 26.2, 0.3, 0.5, 0.3, 0, "", 4);                                          // under the river
M("st-build-pulse", 26.2, C.push, 0.7, 0.2, 0.05, 0, "", 0); M("cl-pulse", 26.2, C.push, 0.35, 0.5, 0.05, 0, "", 0);   // pulse, stops at the push
M(FLUTE, 36.6, 39.9, 0.7, 0.6, 0.15, 0, "", 2); M("dr-strings", 36.6, 39.9, 0.35, 0.6, 0.15, 0, "", 8);      // warm flute + soft strings
M("cg-m02-fiddle", 42.0, 45.5, 0.7, 0.4, 0.3, 0, "", 0.5);                                      // solo string 42
M("cg-m06-bodhran", 45.5, 48.7, 0.8, 0.1, 0.3, 0, "", 0); one("heartbeat", 45.5, 0.0, 0.1);    // frame drum heartbeat (bodhran)
M("hs-low-strings", 47.0, 54.4, 0.55, 1.0, 0.1, 0, "", 5);                                       // strings build...
M("cl-rise", 49.0, 54.4, 0.4, 1.0, 0.04, 0, "", 4);                                              // ...and tear off at 54.4
one("jg-taiko", 60.3, TAIKO, 1.4, 1, "lowpass=f=450,", 0.5); one(GONGL, 60.3, 1.0, 3.0, 0, "", 0.8);   // the cry LOUD + low gong
M(L, 60.3, 62.9, 0.45, 0.3, 0.3, 0, "", 8);                                                      // rises
M("cg-m02-fiddle", 64.6, 71.7, 0.05, 1.0, 0.3, 0, "highpass=f=700,", 6);                         // a thin high string under the falling cry
one(GONG, 72.3, 0.28, 2.6, 0, "", 0.9);                                                           // one soft low gong on the face
M("st-build-pulse", C.drop - 0.1, 75.6, 0.55, 0.1, 0.2, 0, "", 0); M("dr-strings", C.drop, 75.6, 0.55, 0.2, 0.2, 0, "", 12);   // drop: low drum + strings
one(FLUTE, 75.6, 0.3, 3.2, 0, "", 1.0, 5);                                                       // one long flute note
one(GONG, 78.1, 0.5, 2.6, 0, "", 0.8);                                                           // tik + gong
M(FLUTE, 78.8, 82.3, 0.7, 0.4, 0.05, 0, "", 12); M("dr-strings", 78.8, 82.3, 0.3, 0.4, 0.05, 0, "", 2);    // warm flute, comb strokes, stops on the tik
M(L, 83.5, 86.2, 0.3, 0.4, 0.3, 0, "", 12);
M(L, 86.2, BLACK, 0.55, 0.4, 0.02, 0, "", 4); M("dr-strings", 86.2, BLACK, 0.4, 0.4, 0.02, 0, "", 16);  // a baby's cry + low strings
row("score", "0 gong+strings; 3.0 climb; 6.9 gong; out 14.6-17.9; 19.2; river 22.4; pulse 26.2-35.9; flute 36.6; solo 42; drum 45.5-48.7; tear 54.4; silence 55-60; 60.3; 72.3 gong; 74.4 drop; 75.6 flute; 78.1 gong; 78.8 flute; 86.2 strings", "hs-low-strings, dr-strings, cl-swell, st-build-pulse, cl-pulse, st-dawn-release, cg-m02-fiddle, cg-m06-bodhran, cl-rise, gong(.wav)");
const k = ins.length / 2;
const pre = `${OUT}/premaster.wav`;
const cut = BLACK + 0.15;
// two buses: voices (gently compressed) and the rest, which ducks under them
const NV = ORDER.length, bus = (a, b, o) => Array.from({ length: b - a }, (_, i) => `[a${i + a}]`).join("") + `amix=inputs=${b - a}:normalize=0,apad=whole_dur=${DUR.toFixed(2)}${o}`;
const DUCK = "sidechaincompress=threshold=0.02:ratio=2.6:attack=25:release=260:makeup=1";
const graph = f.join(";") + ";" + bus(0, NV, ",acompressor=threshold=-18dB:ratio=2.5:attack=5:release=120:makeup=1.25,asplit=2[v][sc]") + ";" + bus(NV, k, "[r0]") + `;[r0][sc]${DUCK},asplit=2[r][ronly];[v][r]amix=inputs=2:normalize=0,highpass=f=60,atrim=0:${cut},afade=t=out:st=${cut - 0.01}:d=0.01,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)}[out];[ronly]highpass=f=60,atrim=0:${DUR.toFixed(2)}[rest]`;
ff(...ins, "-filter_complex", graph, "-map", "[out]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", pre, "-map", "[rest]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", `${OUT}/premaster-novoice.wav`);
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
console.log("\nCUES (id | times | files)"); for (const r of cueRows) console.log(" ", r.join(" | "));
console.log("\nLINES (id, speaker, at, end)"); for (const id of ORDER) { const l = LINE[id]; console.log(" ", id, l.spk, l.at.toFixed(2), l.end.toFixed(2), VOX[id] ? `x${VOX[id][0]}` : ""); }
// ---- checks
const SR = 16000, db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = []) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
const x = pcm(mixPath), win = 0.5;
const rmsOf = (arr, a, b) => { let s = 0, n = 0; for (let i = Math.round(a * SR); i < Math.min(arr.length, Math.round(b * SR)); i++) { s += arr[i] * arr[i]; n++; } return db(Math.sqrt(s / Math.max(1, n))); };
const rms = (a, b) => rmsOf(x, a, b);
const rows = []; for (let t = 0; t + win <= BLACK + 1e-6; t += win) rows.push([t, rms(t, t + win)]);
console.log(`\nRMS ${win} s windows 0-${BLACK}: min ${Math.min(...rows.map((r) => r[1])).toFixed(1)} dBFS; windows below -45: ${rows.filter((r) => r[1] < -45).map(([t, d]) => `${t.toFixed(1)}:${d.toFixed(1)}`).join(" ") || "none"}`);
console.log(`after cut ${cut.toFixed(2)}-${DUR}: RMS ${rms(cut + 0.02, DUR).toFixed(1)} dBFS; peak sample ${x.reduce((m, v) => Math.max(m, Math.abs(v)), 0).toFixed(3)}`);
// lines vs the rest in the 1-4 kHz band: voice stems alone vs mix minus voices (rebuilt: score+sfx = graph without the first voices)
{
  const o2 = `${OUT}/premaster-novoice.wav`;   // the ducked rest bus, written with the premaster
  const bandRms = (arr, a, b) => rmsOf(arr, a, b);
  const bp = (p) => pcm(p, ["-af", "highpass=f=1000,lowpass=f=4000"]);
  const xv = bp(mixPath), xo = bp(o2);
  // premaster is un-normalised; scale the rest by the same loudnorm gain: compare the mix band against the rest band measured at the mix's gain
  const g = db(rmsLin(pcm(mixPath), 0, BLACK) / Math.max(1e-9, rmsLin(pcm(pre), 0, BLACK)));
  function rmsLin(arr, a, b) { let s = 0, n = 0; for (let i = Math.round(a * SR); i < Math.min(arr.length, Math.round(b * SR)); i++) { s += arr[i] * arr[i]; n++; } return Math.sqrt(s / Math.max(1, n)); }
  const bad = [];
  for (const id of ORDER) { const l = LINE[id], a = l.at, b = Math.min(l.end, BLACK); const rest = bandRms(xo, a, b) + g, mixd = bandRms(xv, a, b); const d = mixd - rest; if (d < 6) bad.push(`${id}:${d.toFixed(1)}`); }
  console.log("lines vs the rest, 1-4 kHz (mix minus score+sfx, want >= 6 dB); under 6 dB:", bad.length ? bad.join(" ") : "none");
}
// the cry measurably falls 62.9 -> 71.7: its own stem, rendered from the same gain steps
{
  const st = `${OUT}/cry-fall-stem.wav`;
  ff("-i", CRYN, "-af", `aloop=loop=-1:size=2e9,atrim=0:7.1,volume='${stepsExpr(64.6, FALL)}':eval=frame`, "-ar", "44100", "-ac", "1", st);
  const y = pcm(st), lv = []; for (let t = 0; t + 1.5 <= 7.1; t += 1.5) lv.push(rmsOf(y, t, t + 1.5));
  console.log("cry stem RMS per 1.5 s, 64.6-71.7:", lv.map((v) => v.toFixed(1)).join(" "), lv.every((v, i) => i === 0 || v < lv[i - 1]) ? "(falls every step)" : "(NOT monotonic)");
  const mixLv = []; for (let t = 62.9; t + 1.5 <= 71.7; t += 1.5) mixLv.push(rms(t, t + 1.5).toFixed(1)); console.log("mix RMS per 1.5 s from 62.9 (voices L18 64.8-67.05, L19 70-72.1 included):", mixLv.join(" "));
}
const eb = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mixPath, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const sum = eb.slice(eb.lastIndexOf("Summary:"));
console.log("loudness:", (sum.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1], "LUFS; true peak:", (sum.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1], "dBTP (limit -1.5)");
