// Sound mix for The Lusca: voices + score + sfx -> out/legend-lusca/mix.wav (1x, END 90.60 s). Pattern = jd-mix.mjs.
//   node storyboards/series/legend/lusca/lusca-mix.mjs [out/legend-lusca/mix.wav]
// Library sounds only (no synth). NO sound of the PotatoBrawl set (Jonny, 22 Dec): no Kenney one-shots (assets/sfx/catalog.json: grab, sit, thud,
// chop, put-down, blade-draw), no cushion-poof, drip, slowmo-air, surface-gasp, wet-cough: only folklore / crime takes and plain water recordings. Voices 1.0 (the wavs are final, Papa's EQ already in them; shouts L03 L12 L17 x1.25, Papa's L14 x1.2, L16 x1.15),
// score 0.45 under speech (M() ducks to 0.64 x gap), 0.7 in gaps; holes in the music as cues.music says; a faint
// room floor (car-waves) keeps the lulls from digital silence; master loudnorm I=-14 TP=-1.5; HARD CUT at cues.black (90.20).
// DESIGNED SOUNDS, built once with ffmpeg from library takes into out/legend-lusca/ (reused; delete to rebuild):
//   breathOut.wav 6 s  low-breath stretched x2 + kr-breath-wet (attack cut, 1.2 kHz) + bubbles-burst: the sigh
//   gulp.wav 5.0 s     water-gush in three falling pitches, swelling, + hr-water-drain low, ends in a round low glup at 4.65 s
//   tap.wav 0.3 s      one soft hit cut from cg-m06-bodhran (goatskin frame drum), dry, the same file for all six tugs
//   oar.wav 0.6 s      wl-knock (oarlock) + swim-splash dip + slow splash pull
// Stems: v (voices) m (score) s (sfx); the checks read them.
import { readFileSync, mkdirSync, existsSync, writeFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
const D = new URL(".", import.meta.url).pathname;
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), LJ = JSON.parse(readFileSync(D + "lines.json", "utf8"));
const OUT = "out/legend-lusca", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const DUR = TJ.end, C = TJ.cues, SX = C.sfx, TR = TJ.trim || {};
const BLACK = C.black[0];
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
const peakNorm = (p, peak) => { // scale a built file so its sample peak = peak (linear)
  const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const mx = parseFloat(e.match(/max_volume:\s+(-?[\d.]+) dB/)[1]); const g = peak > 0 ? 20 * Math.log10(peak) - mx : 0;
  ff("-i", p, "-af", `volume=${g}dB`, "-ar", "44100", "-ac", "1", p + ".n.wav"); execFileSync("mv", [p + ".n.wav", p]);
};
// ---- designed sounds (built once)
const BR = `${OUT}/breathOut.wav`, GU = `${OUT}/gulp.wav`, TP = `${OUT}/tap.wav`, OA = `${OUT}/oar.wav`;
if (!existsSync(BR)) {
  ff("-i", find("low-breath", 1), "-i", find("kr-breath-wet", 0), "-i", find("bubbles-burst", 0), "-filter_complex",
    `[0:a]atrim=0:3.0,asetpts=PTS-STARTPTS,rubberband=tempo=0.5,lowpass=f=1800,volume=1.4[a];` +
    `[1:a]atrim=0.5:3.9,asetpts=PTS-STARTPTS,afade=t=in:d=0.7,lowpass=f=1200,rubberband=tempo=0.7,volume=1.0,adelay=700:all=1[b];` +
    `[2:a]lowpass=f=3500,volume=0.32,adelay=1200:all=1[c];` +
    `[a][b][c]amix=inputs=3:normalize=0,afade=t=in:d=0.08,afade=t=out:st=4.7:d=1.3,atrim=0:6[o]`, "-map", "[o]", "-ar", "44100", "-ac", "1", BR);
  peakNorm(BR, 0.7);
}
if (!existsSync(GU)) {
  ff("-i", find("water-gush", 0), "-i", find("hr-water-drain", 0), "-i", find("hr-drip-drain", 0), "-i", find("bubbles-burst", 1), "-filter_complex",
    `[0:a]asplit=3[a][b][c];[a]atrim=0:1.8,asetpts=PTS-STARTPTS[a1];[b]atrim=1.5:3.5,asetpts=PTS-STARTPTS,rubberband=pitch=0.8[b1];[c]atrim=3:5.4,asetpts=PTS-STARTPTS,rubberband=pitch=0.6[c1];` +
    `[a1][b1]acrossfade=d=0.4[ab];[ab][c1]acrossfade=d=0.4,lowpass=f=700,atrim=0:4.65,volume='0.6+0.4*pow(min(t/4.4,1),1.5)':eval=frame,afade=t=out:st=4.45:d=0.2[sw];` +
    `[1:a]atrim=0:4.65,asetpts=PTS-STARTPTS,lowpass=f=450,rubberband=pitch=0.7,volume=0.9,afade=t=out:st=4.4:d=0.25[lo];` +
    `[2:a]asetrate=44100*0.4,aresample=44100,lowpass=f=450,atrim=0:0.5,afade=t=out:st=0.3:d=0.2,volume=3.0,adelay=4630:all=1[gl];` +
    `[3:a]asetrate=44100*0.5,aresample=44100,lowpass=f=350,atrim=0:0.4,afade=t=out:st=0.25:d=0.15,volume=1.2,adelay=4650:all=1[gb];` +
    `[sw][lo][gl][gb]amix=inputs=4:normalize=0,afade=t=in:d=0.03,atrim=0:5.0,afade=t=out:st=4.85:d=0.15[o]`, "-map", "[o]", "-ar", "44100", "-ac", "1", GU);
  peakNorm(GU, 0.8);
}
if (!existsSync(TP)) {
  ff("-i", find("cg-m06-bodhran", 0), "-af", "atrim=3.32:3.64,asetpts=PTS-STARTPTS,afade=t=in:d=0.004,afade=t=out:st=0.18:d=0.14,lowpass=f=2800,highpass=f=70", "-ar", "44100", "-ac", "1", TP);
  peakNorm(TP, 0.8);
}
if (!existsSync(OA)) {
  ff("-i", find("wl-knock", 2), "-i", find("swim-splash", 1), "-i", find("swim-splash", 4), "-filter_complex",
    `[0:a]atrim=0:0.2,asetpts=PTS-STARTPTS,lowpass=f=1600,volume=0.8[k];[1:a]atrim=0:0.3,asetpts=PTS-STARTPTS,lowpass=f=3500,volume=0.45,adelay=140:all=1[d];` +
    `[2:a]atrim=0:0.5,asetpts=PTS-STARTPTS,rubberband=tempo=0.8,lowpass=f=1500,volume=0.5,adelay=300:all=1[p];[k][d][p]amix=inputs=3:normalize=0,afade=t=out:st=0.5:d=0.1,atrim=0:0.6[o]`, "-map", "[o]", "-ar", "44100", "-ac", "1", OA);
  peakNorm(OA, 0.7);
}
// ---- lines
const LINE = {}, ORDER = [], LT = Object.fromEntries(TJ.lines);
for (const [id, spk, text] of LJ.lines) { const at = LT[id], d = dur(`${OUT}/vo/${id}.wav`) - (TR[id] ?? 0); LINE[id] = { id, spk, text, at, end: at + d }; ORDER.push(id); }
const ins = [], f = [], tags = []; let TAG = "s";
let DUCK = 0;   // sfx under speech: x0.6 (set per cue below; the breath at 0, the gulp at 7.7 and the tugs stay full)
const add = (file, t0, gain, extra = "") => { if (!file) return; if (DUCK && TAG === "s") { const sp = speech(t0, t0 + 40).filter((x) => true); if (sp.length) extra += `volume='if(gt(${sp.join("+")},0),${DUCK},1)':eval=frame,`; } ins.push("-i", file); tags.push(TAG); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const LOUDER = { L03: 1.25, L12: 1.25, L14: 1.2, L16: 1.15, L17: 1.25 };
TAG = "v";
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a && l.at < b).map((l) => `between(t,${(l.at - a - 0.05).toFixed(2)},${(l.end - a + 0.05).toFixed(2)})`);
for (const id of ORDER) add(`${OUT}/vo/${id}.wav`, LINE[id].at, LOUDER[id] ?? 1.0, TR[id] ? `atrim=start=${TR[id]},asetpts=PTS-STARTPTS,` : "");
TAG = "s";
const M = (id, a0, b, gap = 0.7, fi = 0.3, fo = 0.4, take = 0, extra = "", skip = 0) => {
  const a = a0 > 0.1 ? Math.max(0, a0 - 0.35) : a0, fi2 = a0 > 0.1 ? Math.max(fi, 0.4) : fi;
  const sp = speech(a, b), g = sp.length ? `volume='if(gt(${sp.join("+")},0),${(gap * 0.64).toFixed(2)},${gap})':eval=frame,` : `volume=${gap},`;
  const T0 = TAG; TAG = "m";
  add(find(id, take), a, 1, `${skip ? `atrim=start=${skip},asetpts=PTS-STARTPTS,` : ""}aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi2},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},${extra}${g}`);
  TAG = T0;
};
const one = (id, t, g = 0.8, len = 3, k = 0, extra = "", fo = 0.3, skip = 0) => { add(typeof id === "string" && id.endsWith(".wav") ? id : find(id, k), t, g, `${skip ? `atrim=start=${skip},asetpts=PTS-STARTPTS,` : ""}atrim=0:${len},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},${extra}`); };
const mone = (...a) => { const T0 = TAG; TAG = "m"; one(...a); TAG = T0; };   // a one-shot that belongs to the score
const bed = (id, a, b, g, extra = "", k = 0, fi = 0.5, fo = 0.5, skip = 0) => add(find(id, k), a, g, `${skip ? `atrim=start=${skip},asetpts=PTS-STARTPTS,` : ""}aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},${extra}`);
// the designed sounds, stretched to fit: atempo keeps the sound whole
const fit = (file, t, g, tempo, cut, extra = "", fo = 0.05) => add(file, t, g, `atempo=${tempo.toFixed(4)},atrim=0:${cut},afade=t=out:st=${Math.max(0, cut - fo).toFixed(3)}:d=${fo},${extra}`);
// ---- sfx cues (SX = timing.json cues.sfx; [t, dur, what])
const R = {
  water_bed: (t, i, c) => bed("car-waves", t, t + c[1], [0.08, 0.12, 0.05, 0.07, 0.03][i], i === 4 ? "lowpass=f=1200," : "", i % 4, 0.6, 0.6),
  breath_out: (t, i, c) => {
    if (i === 0) fit(BR, 0, 0.6, 6 / 6.9, 6.9, "volume='if(lt(t,3.2),1,if(lt(t,3.7),1-(t-3.2),if(lt(t,4.7),0.5,min(0.9,0.5+(t-4.7)/1.0))))':eval=frame,", 0.03);
    else if (i === 2) fit(BR, t, 0.8, 6 / 8.7, 8.7, "volume='if(lt(t,6.8),1,max(0.05,1-(t-6.8)/1.9))':eval=frame,", 0.05);
    else if (i === 3) fit(BR, t, 0.3, 1, 6.0, "lowpass=f=1500,", 0.8);
  },
  breath_in: (t, i, c) => {
    if (i === 0) fit(GU, t, 1.0, 1, 4.95, "", 0.05);
    else if (i === 1) fit(GU, t, 1.0, 4.65 / 4.4, 4.4, "", 0.3);
    else if (i === 2) fit(GU, t, 1.0, 4.65 / 4.15, 4.46, "", 0.04);   // the glup lands on 75.05
    else fit(GU, t, 0.8, 1, 1.1, "", 0.01);                            // first half of the suck, cut hard
  },
  bubbles: (t, i, c) => one("bubbles-burst", t, [0.4, 0.5, 0.4, 0.6][i], c[1], i, "", 0.3),
  fish_jump: (t, i, c) => one("swim-splash", t, i ? 0.3 : 0.5, c[1], i, "", 0.08),
  hand_snap: (t) => one("teeth-snap", t, 0.25, 0.25, 0, "asetrate=44100*0.7,aresample=44100,lowpass=f=2000,aecho=0.7:0.5:60:0.3,", 0.05),
  rope_taut: (t, i, c) => { one("hs-knee-creak", t, 0.3, 0.5, [1, 3, 1][i], "highpass=f=120,", 0.15, [0.0, 0.04, 0.0][i]); one("hut-groan", t, 0.35, 0.3, 0, "", 0.1); },
  tumble: (t, i, c) => [() => one("bus-wood", t, 0.7, 0.3, 0, "", 0.1), () => one("bus-wood", t, 0.6, 0.6, 1, "", 0.2), () => one("sack-thump", t, 0.95, 0.35, 3, "", 0.1, 0.21), () => one("sack-thump", t, 0.5, 0.4, 0, "lowpass=f=1200,", 0.15, 0.11)][i](),
  chop: (t, i) => { one("ks-bar", t, 0.75, 0.2, 0, "highpass=f=150,", 0.08, 0.18); one("gh-knife", t, 0.35, 0.12, 0, "", 0.05); if (i === 2) one("tk-bolo-swing", t, 0.5, 0.5, 0, "", 0.2); },
  under_bed: (t, i, c) => bed("underwater-amb", t, t + c[1], 0.3, "", i, 0.2, 0.3),
  rope_rush: (t, i, c) => { one("sand-hiss", t, 0.5, c[1], 0, "lowpass=f=1500,", 0.5); },
  oars: (t, i, c) => { const g = { 14.4: 0.35, 26.35: 1.0, 28.9: 0.5, 29.9: 0.45 }[t] ?? 0.7; one(OA, t, g, c[1], 0, t === 28.9 ? "lowpass=f=600," : "", 0.1); },
  fish_slide: (t, i, c) => { one("vl-drip", t, 0.25, c[1], [6, 7, 1][i], "lowpass=f=4000,", 0.15); one("gh-wetstep", t, 0.25, c[1], i, "", 0.1); },
  oars_down: (t) => one("bus-wood", t, 0.4, 0.3, 1, "", 0.1),
  TUG_TAPS: (t) => one(TP, t, t > 80 ? 0.22 : 0.9, 0.3, 0, "", 0.05),
  tug_back: (t) => one("vl-drip", t, 0.12, 0.16, 6, "lowpass=f=4000,", 0.08),
  hands_on_wood: (t, i) => one("wl-knock", t, i < 3 ? 0.7 : 0.25, 0.2, i, "", 0.05),
  creak_hull: (t, i, c) => one("hut-groan", t, 0.5, c[1], i, "", 0.4),
  drops: (t, i, c) => { const n = Math.max(1, Math.round(c[1] / 0.9)); for (let j = 0; j < n; j++) one("hr-drip-drain", t + j * 0.9, c[1] < 1.5 ? 0.3 : t > 70 ? 0.18 : 0.5, 0.7, (j + i) % 8, "", 0.2); },
  fingers_on_rope: (t, i, c) => one("bb-cloth", t, i === 6 ? 0.1 : 0.05, c[1], i % 2 ? 1 : 2, "lowpass=f=3000,", 0.04, i % 2 ? 0.1 : 0.02 + 0.05 * i),
  rip: (t) => { one("ks-cloth-rip", t, 0.8, 0.25, 0, "", 0.05); },
  splash_big: (t, i, c) => { for (let j = 0; j < 3; j++) one("swim-splash", t + j * 0.07, 0.7, 0.5, j + 2 * i, "", 0.15); one("car-lake-impact", t, 0.45, c[1], i, "lowpass=f=900,", 0.3); },
  wood_crack: (t, i, c) => i === 0 ? one("golem-door-split", t, 0.8, c[1], 0, "", 0.3) : one("hut-groan", t, 0.7, c[1], 1, "", 0.4),
  roar: (t, i, c) => bed("water-gush", t, t + c[1], i === 1 ? 0.35 : 0.55, "lowpass=f=2500,", i, i === 0 ? 0.4 : 0.3, i === 1 ? 1.2 : i === 2 ? 0.03 : 0.5),
  shaft_bed: (t, i, c) => one("underwater-amb", t, 0.25, c[1], 2, "asetrate=44100*0.7,aresample=44100,", 1.0),
  eye_open: (t) => one("golem-clay-squelch", t, 0.25, 0.5, 0, "lowpass=f=1200,", 0.15),
  gasp: (t, i, c) => i === 0 ? (one("swim-splash", t, 0.7, 0.5, 3, "", 0.15), one("bs-breath", t + 0.12, 0.5, 0.8, 2, "", 0.3)) : null,
  wade: (t, i, c) => i < 5 ? one("swim-splash", t, 0.3, 0.3, i, "", 0.1) : i === 5 ? one("gh-wetstep", t, 0.5, 0.3, 3, "", 0.1) : one("swim-splash", t, 0.35, 0.6, 6, "lowpass=f=2500,", 0.2),
  one_drum: (t) => { one("jg-taiko", t, 0.55, 1.5, 0, "asetrate=44100*0.6,aresample=44100,lowpass=f=300,", 0.6); one("cg-m06-bodhran", t, 0.5, 1.2, 0, "lowpass=f=250,", 0.5, 2.0); },
  knife: (t) => one("gh-knife", t, 0.2, 0.3, 3, "", 0.12, 0.08),
  cut_rope: (t) => one("gh-knife", t, 0.6, 0.2, 0, "", 0.05),
  fingers_open: (t, i) => one("bb-cloth", t, 0.03, 0.15, 1, "lowpass=f=3000,", 0.05, 0.1 + 0.05 * i),
  rope_run: (t, i, c) => i === 0 ? one("sand-hiss", t, 0.2, c[1], 0, "lowpass=f=3000,", 0.6) : one("sand-hiss", t, 0.45, c[1], 1, "", 0.03),
  black: () => {},
};
const cueRows = [];
for (const [id, cs_] of Object.entries(SX)) {
  if (id === "_about") continue;
  const u0 = ins.length;
  (cs_.at || []).forEach((c, i) => { DUCK = (id === "breath_out" && i === 0) || id === "TUG_TAPS" ? 0 : 0.45; if (!R[id]) throw new Error("no recipe for cue " + id); R[id](c[0], i, c); });
  const files = [...new Set(ins.slice(u0).filter((x, i, a) => a[i - 1] === "-i"))].map((p) => p.replace(/^assets\/(sfx|music)\/(ai\/)?/, ""));
  cueRows.push([id, (cs_.at || []).map((c) => c[0]).join(" "), files.join(" + ") || "(marker)"]);
}
DUCK = 0;
// room floor under everything (never digital silence): faint lap, lowpassed
bed("car-waves", 0, BLACK + 0.2, 0.025, "lowpass=f=900,", 3, 0.1, 0.05);
cueRows.push(["room floor", `0-${BLACK} 0.025`, "car-waves lowpass 900"]);
// ---- score (timing.json cues.music): low strings + ONE goatskin drum, saw scrape, finger-picked guitar, solo cello
TAG = "m";
const L = "hs-low-strings", DR = "cg-m06-bodhran", SAW = "dr-brush-scrape";
M(L, 0, 6.6, 0.4, 0.05, 0.3, 0); M(DR, 0, 6.6, 0.3, 0.05, 0.3, 0);            // 0-6.6 low strings + one goatskin drum, pulse 66
mone("jg-taiko", 7.75, 0.12, 1.2, 0, "asetrate=44100*0.7,aresample=44100,lowpass=f=400,", 0.5);   // 7.75 drum hit on the gulp
mone("wl-note", 7.75, 0.14, 3.2, 0, "", 1.0); M("cl-strings", 8.0, 11.1, 0.2, 0.3, 0.3, 0);          // strings full
for (const t of [9.95, 10.4, 10.85]) mone(DR, t, 0.35, 0.5, 0, "", 0.2, 2.0);                          // the drum doubles the chops
M(L, 11.1, 13.0, 0.5, 0.3, 0.3, 1, "lowpass=f=900,");                                                 // 11.1 boxed: strings only
M(DR, 13.0, 26.1, 0.5, 0.2, 1.4, 0, "", 4); M(L, 13.0, 26.1, 0.45, 0.4, 1.4, 1, "", 2);              // 13 heartbeat drum + low strings, thins to 26.1
for (let t = 13.1; t < 24.2; t += 1.35) mone(SAW, t + 0.25, 0.14, 0.9, 0, "lowpass=f=3500,", 0.4);   // saw: 4 strokes a bar with the oars
M("cl-swell", 28.3, 30.75, 0.5, 1.2, 0.4, 0); M("cl-cello", 28.3, 30.75, 0.35, 1.0, 0.4, 0, "", 2);  // 28.3 opens low, rising
M("dr-guitar", 30.9, 36.7, 0.7, 0.2, 0.12, 0);                                                         // 30.9 one finger-picked guitar line; stops on 'go'
mone("wl-note", 37.2, 0.5, 2.4, 1, "", 0.5);                                                           // 37.2 one low note, out at 39.6
for (const [a, b] of [[46.9, 51.3]]) { M("cl-strings", a, b, 0.7, 0.1, 0.4, 1); M("dr-strings", a, b, 0.6, 0.1, 0.4, 1, "", 3); M(DR, a, b, 0.7, 0.1, 0.4, 0, "", 4); }   // 46.9 the loudest cue
mone("wl-hit", 46.9, 0.8, 2.4, 0, "", 0.8, 3.8);
mone("wl-note", 51.3, 0.4, 3.2, 0, "", 1.6);                                                           // 51.3 falls away; one low note to 54.5
M("wl-warm", 56.7, 60.75, 0.65, 0.2, 0.08, 0);                                                         // 56.7 warm guitar on 'I can stand'; stops on the rope
M(L, 63.1, 65.1, 0.35, 2.0, 0.2, 0, "", 4);                                                            // 63.1 strings creep in after the one drum
M("cl-strings", 65.1, 68.5, 0.55, 0.3, 0.1, 0); M(DR, 66.0, 68.5, 0.55, 0.1, 0.1, 0, "", 4); M(SAW, 65.1, 68.5, 0.18, 0.3, 0.1, 0, "lowpass=f=3500,", 0);   // 65.1 strings press, saw, drum from 66
M("cl-cello", 68.5, 70.9, 0.55, 0.15, 0.3, 1, "", 1);                                                   // 68.5 solo cello (Papa)
M("cl-rise", 70.9, 75.05, 0.55, 0.8, 0.03, 0, "", 1);                                                   // 70.9 strings join under the running water, rise with the roar
M("cl-swell", 77.8, 79.55, 0.3, 0.6, 0.15, 1, "rubberband=pitch=2.0,lowpass=f=4000,", 4);              // 77.8 one high tremolo note under the rope
mone("dr-guitar", 85.35, 0.6, 3.15, 2, "", 1.4, 0.0);                                                   // 85.35 one warm guitar note, left to ring to 88.5
// ---- mix: three stems, then the master
const stem = (tag) => {
  const idx = tags.map((t, i) => [t, i]).filter(([t]) => t === tag).map(([, i]) => i); const p = `${OUT}/stem-${tag}.wav`;
  const g = idx.map((i) => f[i]).join(";") + ";" + idx.map((i) => `[a${i}]`).join("") + `amix=inputs=${idx.length}:normalize=0,atrim=0:${DUR.toFixed(2)},apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)}[o]`;
  // inputs not in the stem are mapped away by giving ffmpeg only this stem's inputs
  const args = idx.flatMap((i) => ["-i", ins[i * 2 + 1]]); const g2 = idx.map((i, n) => f[i].replace(`[${i}:a]`, `[${n}:a]`).replace(`[a${i}]`, `[a${n}]`)).join(";") + ";" + idx.map((_, n) => `[a${n}]`).join("") + `amix=inputs=${idx.length}:normalize=0,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)}[o]`;
  ff(...args, "-filter_complex", g2, "-map", "[o]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", p); return p;
};
const ST = ["v", "m", "s"].map(stem);
const pre = `${OUT}/premaster.wav`;
ff(...ST.flatMap((p) => ["-i", p]), "-filter_complex", `[0:a][1:a][2:a]amix=inputs=3:normalize=0,highpass=f=60,alimiter=limit=0.6:attack=3:release=60:level=0,atrim=0:${BLACK},afade=t=out:st=${BLACK - 0.01}:d=0.01,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)}[o]`, "-map", "[o]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", pre);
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
console.log("mix", mixPath, `${dur(mixPath).toFixed(2)} s`, "inputs", ins.length / 2, missing.length ? "MISSING: " + missing.join(",") : "all sounds present", `(trim ${trim.toFixed(2)} dB)`);
console.log("\nCUES (id | times | files)"); for (const r of cueRows) console.log(" ", r.join(" | "));
console.log("\nLINES (id, speaker, at, end)"); for (const id of ORDER) { const l = LINE[id]; console.log(" ", id, l.spk, l.at.toFixed(2), l.end.toFixed(2), LOUDER[id] ? `x${LOUDER[id]}` : ""); }
// ---- checks
const SR = 16000, db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, af = "anull") => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, "-af", af, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 29 }); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
const rmsOf = (x, a, b) => { let s = 0, n = 0; for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return db(Math.sqrt(s / Math.max(1, n))); };
const x = pcm(mixPath), win = 0.5;
const rows = []; for (let t = 0; t + win <= BLACK + 1e-6; t += win) rows.push([t, rmsOf(x, t, t + win)]);
const HOLES = [[6.6, 7.75], [26.3, 28.3], [39.6, 46.9], [54.5, 56.7], [75.05, 77.8], [79.55, 85.35], [88.5, 89.1]];
const inHole = (t) => HOLES.some(([a, b]) => t + win > a && t < b);
const lows = rows.filter(([t, d]) => d < -45);
console.log(`\nRMS ${win} s windows 0.0-${BLACK}: below -45 dBFS: ${lows.length ? lows.map(([t, d]) => `${t.toFixed(1)}:${d.toFixed(1)}${inHole(t) ? "(hole)" : ""}`).join(" ") : "none"}; minimum ${Math.min(...rows.map((r) => r[1])).toFixed(1)}`);
console.log(`lull 80.2-85.0 RMS: ${rmsOf(x, 80.2, 85.0).toFixed(1)} dBFS; after black ${BLACK}-${DUR}: ${rmsOf(x, BLACK + 0.02, DUR).toFixed(1)} dBFS; tail 89-${BLACK}: ${rmsOf(x, 89.1, BLACK).toFixed(1)}`);
let hard = 0; for (const v of x) if (Math.abs(v) >= 0.999) hard++;
const eb = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mixPath, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const sum = eb.slice(eb.lastIndexOf("Summary:"));
console.log("loudness:", (sum.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1], "LUFS; true peak:", (sum.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1], "dBTP (limit -1.5); samples at full scale:", hard);
// voices vs the rest in 1-4 kHz, per line (needs >= 6 dB)
const BP = "highpass=f=1000,lowpass=f=4000", vb = pcm(ST[0], BP), mb = pcm(ST[1], BP), sb = pcm(ST[2], BP), mf = pcm(ST[1]), sf = pcm(ST[2]);
const rest = new Float32Array(mb.length); for (let i = 0; i < rest.length; i++) rest[i] = mb[i] + sb[i];
console.log("\nVOICE vs score+sfx, 1-4 kHz, per line (dB over):");
console.log(" ", ORDER.map((id) => { const l = LINE[id]; return `${id}:${(rmsOf(vb, l.at, l.end) - rmsOf(rest, l.at, l.end)).toFixed(1)}`; }).join(" "));
const over = (a, b) => (rmsOf(sf, a, b) - rmsOf(mf, a, b)).toFixed(1);
console.log(`breath 0.2-1.2: sfx over score ${over(0.2, 1.2)} dB (needs 6); gulp 7.7-8.0 (the onset before the L03 shout): ${over(7.7, 8.0)} dB (needs 6); gulp 10.5-12.6: ${over(10.5, 12.6)} dB`);
