// Sound mix for Dark River: voices + score + sfx -> out/legend-dark-river/mix.wav (1x, END 90.40 s). Pattern = kuntilanak-mix.mjs + bek-mix.mjs (voice bus ducks the rest).
//   python3 storyboards/series/legend/dark-river/make-timing.py   (once, tightens the vo + writes timing.json)
//   node storyboards/series/legend/dark-river/dark-river-mix.mjs [out/legend-dark-river/mix.wav]      (run from the repo root)
// Library takes only (no synth), none from assets/sfx/catalog.json (step-snow, bell-heavy, thud ... are NOT used).
// Every level is a NUMBER: one-shots are set by PEAK dBFS (measured through their own filter chain), beds and music by MEAN dBFS
// (premaster, before loudnorm I=-14.5 TP=-1.5). Voices are levelled to a mean of -20 dBFS, the storyteller +1.5 dB.
// Buses: v = voices (gently compressed), r = score + sfx (ducked under the voices, muffled 11.6-14.3, gone 23.9-24.7 and 84.75-86.25),
//        x = the bells + the wind of 84.75-86.25 (never muffled or gated). Hard cut at cues.black (90.0): digital silence only after it.
// THE LOVE THEME: no folk dance fiddle in the library; closest = cg-fiddle-hope (solo Irish fiddle, 3/4, D major, lilting, warm).
//   The same file (take 1) and the same bars every time, only slower and sweeter each time: gallop x1.6 (a quarter = one stride),
//   tender x1.0, through the door x0.85 (thin), one phrase x0.9, final x0.8 (full). First note = measured onset (skip).
// SUBSTITUTIONS: spade on saddle = step-wood lowpassed + cg-iron-ting; ice crack gong = sd-ice + ax-bell pitched down; bell = kr-church-bell + ax-bell
//   (0.7) + chapel-bell (0.5) layered; far bell = kr-church-bell lowpassed + echo; horse snort = bear-huff pitched up; coat flapping = vl-cloth-throw on
//   the gallop clock; fist on wood = heavy-stair lowpassed; dragging snow = bag-drag lowpassed; stone-room voice = two short aecho taps;
//   frame drum = cg-m06-bodhran; langspil/zither colour = dr-strings + hs-low-strings (no zither used); running in snow = wl-snowrun hits (real onsets).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { hoofStrikes } from "../../../../tools/svg2d/lib/folklore/cast/faxi.mjs";
const D = new URL(".", import.meta.url).pathname;
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8"));
const OUT = "out/legend-dark-river", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const DUR = TJ.end, C = TJ.cues, BLACK = C.black;
const man = (p) => JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("assets/music/ai/manifest.json"), SFX = man("assets/sfx/ai/manifest.json"), missing = [];
const find = (id, k = 0) => {   // AI libraries only: the old game catalog is forbidden
  let m = MUS.find((s) => s.id === id), base = "assets/music/ai/";
  if (!m) { m = SFX.find((s) => s.id === id); base = "assets/sfx/ai/"; }
  if (!m || !m.files?.length) { if (!missing.includes(id)) missing.push(id); return null; }
  return (m.base || base) + m.files[k % m.files.length];
};
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
const SR = 8000, db = (v) => 20 * Math.log10(Math.max(v, 1e-9)), lin = (d) => Math.pow(10, d / 20);
const pcm = (p, extra = [], sr = SR) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 29 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
// ---- measuring (cached on disk: out/legend-dark-river/meas.json)
const MP = `${OUT}/meas.json`; const MC = existsSync(MP) ? JSON.parse(readFileSync(MP, "utf8")) : {};
const meas = (file, chain) => {
  const key = file + "|" + chain; if (MC[key]) return MC[key];
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `${chain},volumedetect`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const mean = parseFloat((r.match(/mean_volume:\s*(-?[\d.]+)/) || [])[1]), max = parseFloat((r.match(/max_volume:\s*(-?[\d.]+)/) || [])[1]);
  if (!isFinite(mean) || !isFinite(max)) throw new Error("measure failed " + key + "\n" + r.slice(-300));
  return (MC[key] = { mean, max });
};
const OC = {};   // onset of a file: first sample over 12 % of its peak, minus 15 ms
const onset = (file) => {
  if (OC[file] !== undefined) return OC[file];
  const x = pcm(file); let mx = 0; for (const v of x) mx = Math.max(mx, Math.abs(v));
  let i = 0; while (i < x.length && Math.abs(x[i]) < 0.12 * mx) i++;
  return (OC[file] = Math.max(0, +(i / SR - 0.015).toFixed(3)));
};
const HC = {};   // onsets of every hit in a file (local energy jumps), for steps
const hitsOf = (file) => {
  if (HC[file]) return HC[file];
  const x = pcm(file, [], 8000), w = 80, e = []; for (let i = 0; i + w < x.length; i += w) { let s = 0; for (let j = 0; j < w; j++) s += x[i + j] * x[i + j]; e.push(Math.sqrt(s / w)); }
  const mx = Math.max(...e), out = []; let last = -9;
  for (let i = 1; i < e.length; i++) { const t = i * w / 8000; if (e[i] > 0.3 * mx && e[i] > 2 * e[i - 1] && t - last > 0.16) { out.push(Math.max(0, +(t - 0.03).toFixed(3))); last = t; } }
  return (HC[file] = out.length ? out : [0]);
};
// ---- lines
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) { const at = TJ.lines[id].at, d = dur(`${OUT}/vo/${id}.wav`); LINE[id] = { id, spk: TJ.lines[id].who, at, end: at + d }; }
const inSp = (t) => ORDER.some((id) => t >= LINE[id].at - 0.05 && t <= LINE[id].end + 0.05);
const speechExpr = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a && l.at < b).map((l) => `between(t,${(l.at - a - 0.05).toFixed(2)},${(l.end - a + 0.05).toFixed(2)})`);
// ---- designed sounds (built once from library takes)
const BELL = `${OUT}/bell.wav`, BELLFARW = `${OUT}/bell-far.wav`, ICE = `${OUT}/ice-gong.wav`, SNORT = `${OUT}/snort.wav`;
{
  const kb = find("kr-church-bell", 0), ab = find("ax-bell", 2), cb = find("chapel-bell", 4), ab1 = find("ax-bell", 1), si = find("sd-ice", 0), bh = find("bear-huff", 0);
  const o = (f) => onset(f).toFixed(3);
  // huge bronze bell, near: three real bells layered, two of them pitched down
  ff("-i", kb, "-i", ab, "-i", cb, "-filter_complex",
    `[0:a]atrim=start=${o(kb)},asetpts=PTS-STARTPTS,volume=1.0[a];[1:a]atrim=start=${o(ab)},asetpts=PTS-STARTPTS,rubberband=pitch=0.7,volume=0.9[b];[2:a]atrim=start=${o(cb)},asetpts=PTS-STARTPTS,rubberband=pitch=0.5,lowpass=f=1500,volume=1.1[c];[a][b][c]amix=inputs=3:normalize=0,atrim=0:5.8,afade=t=out:st=4.2:d=1.6,aecho=0.7:0.5:90:0.25,alimiter=limit=0.9[o]`, "-map", "[o]", "-ar", "44100", "-ac", "1", BELL);
  // one far stroke: the same church bell, small, lowpassed, with an outdoor tail
  ff("-i", kb, "-af", `atrim=start=${o(kb)}:duration=4.0,asetpts=PTS-STARTPTS,lowpass=f=1700,highpass=f=180,aecho=0.6:0.5:160|330:0.35|0.2,afade=t=out:st=2.6:d=1.4,alimiter=limit=0.9`, "-ar", "44100", "-ac", "1", BELLFARW);
  // ice that cracks like a gong: the ice crack with a pitched-down bell body under it
  ff("-i", si, "-i", ab1, "-filter_complex", `[0:a]atrim=start=${o(si)}:duration=0.7,asetpts=PTS-STARTPTS,highpass=f=250,volume=1.0[a];[1:a]atrim=start=${o(ab1)}:duration=2.0,asetpts=PTS-STARTPTS,rubberband=pitch=0.4,lowpass=f=700,volume=0.7,afade=t=out:st=1.0:d=1.0[b];[a][b]amix=inputs=2:normalize=0,aecho=0.6:0.5:120:0.3,alimiter=limit=0.9[o]`, "-map", "[o]", "-ar", "44100", "-ac", "1", ICE);
  ff("-i", bh, "-af", `atrim=start=${o(bh)}:duration=0.6,asetpts=PTS-STARTPTS,rubberband=pitch=1.3,lowpass=f=3500,afade=t=out:st=0.4:d=0.2`, "-ar", "44100", "-ac", "1", SNORT);
}
// ---- the event list (inputs de-duplicated, each file read once and split)
const EV = [], cueRows = new Map();
const note = (lab, t, file, level) => { const r = cueRows.get(lab) ?? { t: [], f: new Set(), l: new Set() }; r.t.push(+t.toFixed(2)); r.f.add(file.split("/").pop()); r.l.add(level); cueRows.set(lab, r); };
const dipAt = (t, base) => (inSp(t) ? base : 1) * (LINE.L06 && t >= LINE.L06.at - 0.05 && t <= LINE.L07.end + 0.05 ? 0.65 : 1);
// one-shot at its measured onset; level = PEAK dBFS after its filters
const ev = (id, t, pk, len = 0.5, o = {}) => {
  const file = o.file ?? find(id, o.k ?? 0); if (!file) return;
  const on = (o.raw ? 0 : onset(file)) + (o.skip ?? 0), fo = Math.min(o.fo ?? 0.2, len);
  const chain = `atrim=start=${on.toFixed(3)}:duration=${len},asetpts=PTS-STARTPTS${o.f ? "," + o.f : ""},afade=t=out:st=${(len - fo).toFixed(3)}:d=${fo.toFixed(3)}`;
  const m = meas(file, chain), g = lin(pk - m.max) * (o.nodip ? 1 : dipAt(t, o.dip ?? 0.7));
  EV.push({ file, t, chain, g, bus: o.bus ?? "r", score: !!o.score }); note(o.lab ?? id, t, file, `${pk} dB pk`);
};
// bed or music over [a, b], level = MEAN dBFS in the gaps between lines, dips under speech; ramp = start amplitude 0..1 climbing to 1
const bd = (id, a, b, mean, o = {}) => {
  const file = o.file ?? find(id, o.k ?? 0); if (!file) return; const L = +(b - a).toFixed(3), sk = o.skip === "on" ? onset(file) : (o.skip ?? 0);
  const pre = `atrim=start=${sk}${o.f ? "," + o.f : ""}`.replace(/^atrim=start=0$/, "anull");
  const m = meas(file, `${pre},asetpts=PTS-STARTPTS`);
  const sp = speechExpr(a, b), dipv = o.dip ?? 0.45;
  const vol = [`volume=${lin(mean - m.mean).toFixed(4)}`];
  if (sp.length && dipv < 1) vol.push(`volume='if(gt(${sp.join("+")},0),${dipv},1)':eval=frame`);
  if (o.ramp !== undefined) vol.push(`volume='${o.ramp}+${(1 - o.ramp).toFixed(3)}*pow(min(1,t/${L}),${o.pw ?? 1.5})':eval=frame`);
  const fi = Math.min(o.fi ?? 0.3, L / 2), fo = Math.min(o.fo ?? 0.3, L / 2);
  const chain = `${pre},asetpts=PTS-STARTPTS,aloop=loop=-1:size=2e9,atrim=0:${L},asetpts=PTS-STARTPTS,afade=t=in:d=${fi},afade=t=out:st=${(L - fo).toFixed(3)}:d=${fo},${vol.join(",")}`;
  EV.push({ file, t: a, chain, g: 1, bus: o.bus ?? "r", score: !!o.score }); note(o.lab ?? id, a, file, `${mean} dB mean ${a.toFixed(1)}-${b.toFixed(1)}`);
};
// voices
const VOXF = { L02: 1, L06: 1, L07: 1, L11: 1, L16: 1, L27: 1 };   // his lines (D)
const DEE = {
  D: "equalizer=f=180:t=q:w=1:g=2,aecho=0.85:0.35:41|67:0.10|0.06",   // close and warm, a hint of cold stone room
};
const VX = (id) => {
  const f = [];
  if (TJ.lines[id].who === "D") f.push(DEE.D);
  if (id === "L16" || id === "L27") f.push("highshelf=f=3000:g=5");
  if (id === "L17") f.push("deesser=i=0.35:m=0.5:f=0.5");
  return f.join(",");
};
const voRows = [];
for (const id of ORDER) {
  const file = `${OUT}/vo/${id}.wav`, x = VX(id), chain0 = x || "anull", m = meas(file, chain0);
  const tg = -20 + (LINE[id].spk === "N" ? 1.5 : 0), g = Math.max(-9, Math.min(12, tg - m.mean));
  EV.push({ file, t: LINE[id].at, chain: `${chain0},volume=${g.toFixed(2)}dB`, g: 1, bus: "v" });
  voRows.push([id, LINE[id].spk, LINE[id].at.toFixed(2), LINE[id].end.toFixed(2), `${g >= 0 ? "+" : ""}${g.toFixed(1)} dB (mean ${m.mean.toFixed(1)} -> ${tg})`, x || "dry"]);
}
// ================= THE CUES =================
const strikes = (a, b) => hoofStrikes(a, b);
const HOOF = (a, b, pk, o = {}) => { strikes(a, b).forEach((q, i) => ev("hooves-gallop", q.t, pk - (q.leg === "hn" || q.leg === "fn" ? 3 : 0), 0.22, { k: i + (q.leg === "hf" ? 1 : 0), fo: 0.08, lab: o.lab ?? "hooves (hoofStrikes clock)", ...o, dip: 0.7 })); };
// ---- hooves on the 14-frame clock
HOOF(0, 11.6, -18);                                             // on ice, 12 dB under speech via dip + sidechain
HOOF(11.6, 13.0, -13, { f: "lowpass=f=700,volume=1.0", lab: "hooves overhead (muffled)" });   // over the ice, till 13.0
HOOF(14.3, 26.6, -18);
HOOF(27.4, 28.9, -18, { lab: "hooves after the leap" });
HOOF(29.2, 30.3, -25, { f: "lowpass=f=2200,highpass=f=150", lab: "hooves pass outside, left to right" });
// coat flapping on the gallop (cloth throws on every home hoof)
strikes(0, 11.6).filter((q) => q.leg === "hf").forEach((q, i) => ev("vl-cloth-throw", q.t + 0.12, -32, 0.3, { k: i % 8, fo: 0.1, lab: "coat flapping" }));
// ice cracks like a gong
for (const t of [0.9, 3.4, 7.2, 8.0]) ev("ice", t, -15, 1.8, { file: ICE, raw: true, fo: 0.9, lab: "ice crack (gong)" });
// spade on the saddle: 5.6 and on the beat till 7
[5.6, 6.07, 6.53, 7.0].forEach((t, i) => { ev("step-wood", t, i ? -20 : -17, 0.3, { k: i, f: "lowpass=f=1500", fo: 0.1, lab: "spade knock (step-wood lowpassed)", nodip: 1 }); });
ev("cg-iron-ting", 5.6, -30, 0.8, { fo: 0.5, lab: "spade iron ting", nodip: 1 });
for (const t of [6.4, 7.5]) ev("golem-crumble", t, -27, 1.0, { fo: 0.5, lab: "earth crumbles off the spade" });
// 11.6-14.3 under the ice: water, lantern dies 13.9
bd("water-gush", 11.6, 14.3, -42, { f: "lowpass=f=800", fi: 0.2, fo: 0.2, dip: 1, lab: "water under the ice" });
ev("bs-snuff", 13.9, -26, 0.7, { k: 0, fo: 0.3, lab: "lantern dies" });
// hat in the wind 15.2, creaks of the neck 18.1 and 19.0
ev("vl-cloth-throw", 15.2, -22, 0.3, { k: 2, fo: 0.1, lab: "hat flies (cloth in wind)" });
ev("bb-cloth", 15.28, -30, 0.7, { k: 0, fo: 0.3, f: "highpass=f=500", lab: "hat flies (cloth in wind)" });
ev("ax-creak", 18.1, -24, 0.9, { k: 0, f: "lowpass=f=2200", fo: 0.4, lab: "neck creak" });
ev("ax-creak", 19.0, -23, 0.9, { k: 1, f: "lowpass=f=2200", fo: 0.4, lab: "neck creak" });
// far bell 23.9: one stroke; the rest is gone 23.9-24.7 (gate in the graph)
ev("bellfar", C.bellFar, -17, 3.6, { file: BELLFARW, raw: true, fo: 1.4, bus: "x", nodip: 1, lab: "BELLFAR (one far stroke)" });
// leap: hooves stop 26.6-27.4, a breath, water below, landing 27.4
bd("water-gush", 26.45, 27.7, -40, { f: "lowpass=f=600", k: 1, fi: 0.2, fo: 0.3, dip: 1, lab: "water below the leap" });
ev("bb-breath", 26.95, -30, 0.9, { k: 0, fo: 0.4, lab: "one breath" });
ev("hooves-gallop", 27.4, -14, 0.25, { k: 2, fo: 0.08, lab: "landing" }); ev("hooves-gallop", 27.45, -15, 0.25, { k: 4, fo: 0.08, lab: "landing" });
ev("yo-ice-creak", 27.42, -21, 1.0, { k: 0, f: "lowpass=f=2500", fo: 0.5, lab: "landing" });
ev("hr-splash-echo", 27.4, -24, 1.0, { k: 0, f: "lowpass=f=3000", fo: 0.5, lab: "landing" });
// freeze crackle 28.1-28.7; lamp glass 29.2
ev("yo-frost", C.freeze[0], -21, C.freeze[1] - C.freeze[0], { k: 0, fo: 0.2, lab: "freeze crackle" });
ev("sd-glass", 29.2, -31, 0.7, { k: 0, fo: 0.3, lab: "lamp glass" });
// 30.5: snow steps, horse snort
[30.5, 30.95, 31.4].forEach((t, i) => { const f = find("wl-snowrun", 0), h = hitsOf(f); ev("wl-snowrun", t, -26 + i, 0.3, { file: f, raw: true, skip: h[(i * 2 + 1) % h.length], fo: 0.12, f: "lowpass=f=3000", lab: "snow steps" }); });
ev("snort", 30.85, -23, 0.6, { file: SNORT, raw: true, fo: 0.2, lab: "horse snort" });
// pulls 33.0, 33.9, 34.5 and the stitches rip 34.6
[33.0, 33.9, 34.5].forEach((t, i) => ev("hs-knee-creak", t, -24, 0.8, { k: i, f: "lowpass=f=2600", fo: 0.35, lab: "cloth creak" }));
ev("ks-cloth-rip", C.ropeGrab, -17, 0.5, { k: 0, fo: 0.15, lab: "stitches rip", nodip: 1 });
// THE BELL 35.45, 36.6, 37.8: real church bell layered, the loudest thing in the film; cut with the world at 39.6
C.bell.forEach((t, i) => ev("bell", t, -3, 39.6 - t, { file: BELL, raw: true, fo: 0.12, bus: "x", dip: 0.35, f: i ? "lowpass=f=700,lowpass=f=700" : "volume='if(gt(t,0.45),0.25,1)':eval=frame", lab: "BELL (huge bronze)" }));
bd("bag-drag", 35.7, 38.2, -38, { f: "lowpass=f=1200", fi: 0.1, fo: 0.4, dip: 0.35, lab: "dragging snow" });
ev("canvas-rip", 36.5, -23, 0.8, { k: 0, fo: 0.3, f: "lowpass=f=2500", lab: "sleeve rips off" });
// 38.7-39.6 earth and clods, then sudden silence
ev("golem-crumble", 38.7, -22, 0.9, { f: "lowpass=f=1800", fo: 0.4, lab: "earth closes" });
[38.95, 39.2, 39.4].forEach((t, i) => ev("bone-clack-earth", t, -26, 0.25, { k: i * 2, f: "lowpass=f=1500", fo: 0.1, lab: "clods" }));
// 39.6-40.5: her breath, wind in grass very low
ev("bb-breath", 39.78, -33, 1.0, { k: 1, fo: 0.4, lab: "her breath (silence)" });
// 40.6 a scratch and snow cracking
ev("dr-cloth-rasp", C.lift, -27, 0.6, { k: 0, f: "highpass=f=900", fo: 0.3, lab: "scratch in the snow" });
[40.75, 41.0].forEach((t, i) => ev("yo-ice-creak", t, -26, 0.7, { k: 3 + i, fo: 0.3, lab: "snow cracks" }));
// 41.6 running steps in snow, small lamp
[41.6, 41.83, 42.05, 42.28].forEach((t, i) => { const f = find("wl-snowrun", 1), h = hitsOf(f); ev("wl-snowrun", t, -22 - i * 1.5, 0.25, { file: f, raw: true, skip: h[(i + 1) % h.length], fo: 0.1, lab: "sister runs in snow" }); });
bd("sd-crackle", 41.6, 45.6, -50, { f: "lowpass=f=2500", fi: 0.4, fo: 0.4, dip: 1, lab: "small lamp flame" });
// 43.6 handUp: the one sad fiddle note (score below); snow creak
ev("yo-frost", 43.62, -33, 0.6, { k: 1, fo: 0.3, lab: "white hand lifts out of the snow" });
// 46.3 bolt, 46.6 fist on wood, 47.2 drip
ev("ax-bolt", C.bolt, -11, 0.8, { k: 0, fo: 0.3, lab: "heavy wooden bolt (ax-bolt)", nodip: 1 });
ev("step-wood", C.bolt + 0.02, -15, 0.35, { k: 5, f: "lowpass=f=450", fo: 0.15, lab: "bolt body", nodip: 1 });
ev("heavy-stair", 46.6, -13, 0.4, { k: 2, f: "lowpass=f=800", fo: 0.15, lab: "fist on wood", nodip: 1 });
[47.2, 48.35, 49.05].forEach((t, i) => ev("vl-drip", t, -26, 0.5, { k: i, fo: 0.2, lab: "his drip" }));
// 49.7 water runs in under the door; 50.7-53 drips on the theme's beat; pouring 55.0, 55.7, 56.3
bd("water-gush", C.water[0], 56.9, -40, { f: "lowpass=f=1400", k: 2, fi: 0.6, fo: 0.6, dip: 0.8, lab: "water runs in" });
const BEAT = 0.75 / 0.85;   // quarter note of the theme at x0.85
[0, 1, 2].forEach((n) => ev("vl-drip", 50.7 + n * BEAT, -25, 0.5, { k: 4 + n, fo: 0.2, lab: "drip on the theme's beat (50.7 + n x 0.882)" }));
C.muteTry.forEach((t, i) => ev("water-gush", t, -22 + i * 3, 0.9, { k: i, f: "lowpass=f=1800", skip: 0.4 + i, fo: 0.4, lab: "water pours out of his mouth" }));
// bolt trembles 57.6-58.3
[57.6, 57.82, 58.04, 58.25].forEach((t, i) => ev("ax-bolt", t, -27, 0.2, { k: 1 + (i % 2), skip: 0.3, fo: 0.08, lab: "bolt trembles" }));
// STEPS 59.0, 59.5, 60.0: wet feet in snow, each further away
C.steps.forEach((t, i) => { ev("gh-wetstep", t, -17 - i * 5.5, 0.35, { k: i, f: `lowpass=f=${[3200, 2300, 1500][i]}`, fo: 0.15, nodip: 1, lab: "wet steps in snow (further each time)" }); });
// 60.5-63.1 true quiet: room tone + flame only (beds below)
// 68.6 the bolt lifts, 69.6 door opens, drips, wet cloth
ev("ax-bolt", C.boltLift[0], -14, 0.9, { k: 0, skip: 0.2, fo: 0.4, lab: "bolt lifts (wood)", nodip: 1 });
ev("dr-cloth-rasp", C.boltLift[1], -28, 0.5, { k: 1, fo: 0.2, lab: "sister's hands slide off" });
ev("wood-door-creak", C.doorOpen, -16, 2.4, { k: 0, fo: 0.8, lab: "door creaks open", nodip: 1 });
ev("vl-drip", 70.8, -27, 0.5, { k: 5, fo: 0.2, lab: "one drip" });
ev("bb-cloth", C.sink, -25, 0.9, { k: 1, f: "lowpass=f=1800", fo: 0.4, lab: "wet cloth" });
[72.05, 72.3].forEach((t, i) => ev("vl-drip", t, -30, 0.4, { k: 6 + i, fo: 0.15, lab: "water runs out of the coat" }));
ev("dry-rustle", 73.5, -27, 0.9, { k: 0, f: "lowpass=f=2500", fo: 0.4, lab: "coat wrapped round her" });
// 79.35 cloth tightening like a rope, tugs
ev("vl-sheet-slide", C.tighten, -24, 1.6, { k: 0, f: "lowpass=f=2800", fo: 0.6, lab: "cloth tightens like a rope" });
ev("hs-knee-creak", C.tighten + 0.05, -25, 1.5, { k: 2, f: "lowpass=f=2400", fo: 0.6, lab: "cloth tightens like a rope" });
[80.0, 80.55, 81.05].forEach((t, i) => ev("vl-cloth-throw", t, -23, 0.3, { k: 3 + i, f: "lowpass=f=3000", fo: 0.1, lab: "tugs" }));
// 81.95 running steps: wood, then snow, further and softer
[81.95, 82.2, 82.43, 82.65, 82.88, 83.1, 83.33, 83.56].forEach((t, i) => {
  if (i < 3) ev("step-wood", t, -18, 0.3, { k: i * 2, f: "lowpass=f=3000", fo: 0.1, nodip: 1, lab: "runs out: wood" });
  else { const f = find("wl-snowrun", 2), h = hitsOf(f); ev("wl-snowrun", t, -22 - (i - 3) * 2.4, 0.25, { file: f, raw: true, skip: h[i % h.length], fo: 0.1, nodip: 1, lab: "runs out: snow, smaller and smaller" }); }
});
// 83.85 wet finger on wool, one drip
ev("bb-cloth", C.finger[0], -31, 0.5, { k: 2, f: "lowpass=f=2000", fo: 0.25, lab: "wet finger on wool" });
ev("vl-drip", 84.05, -27, 0.4, { k: 3, fo: 0.15, lab: "one drip" });
// 84.75-86.25: everything drops but her voice and wind (gate in the graph; wind on bus x)
bd("winter-wind", 84.6, 86.5, -36, { k: 1, fi: 0.15, fo: 0.4, dip: 0.6, bus: "x", lab: "wind alone (84.75-86.25)" });
// BELLEND 88.9: huge; the second stroke is the cut at 90.0 (its attack starts 30 ms before)
ev("bell", C.bellEnd[0], -2, C.black - C.bellEnd[0], { file: BELL, raw: true, fo: 0.02, bus: "x", nodip: 1, lab: "BELLEND stroke 1 (cut dead at 90.0)" });
ev("bell", C.bellEnd[1] - 0.03, -1.5, 0.03, { file: BELL, raw: true, fo: 0.005, bus: "x", nodip: 1, lab: "BELLEND stroke 2 (attack only, cut at 90.0)" });
// ---- ambience (mean dBFS in gaps): wind outside, room tone inside, always something above -45 except the asked silences
const WIND = [[0, 11.6, -44], [14.3, 26.4, -45], [26.4, 39.55, -44], [39.55, 40.6, -53], [40.6, 45.6, -45]];
WIND.forEach(([a, b, d], i) => bd("winter-wind", a, b, d, { k: i % 2, fi: 0.3, fo: 0.3, dip: 0.7, lab: "wind (outside)" }));
bd("cl-room", 45.6, 69.6, -46, { fi: 0.6, fo: 0.2, dip: 0.8, lab: "room tone (stone room)" });
bd("winter-wind", 45.6, 60.5, -50, { k: 1, fi: 1.0, fo: 0.6, dip: 0.8, f: "lowpass=f=900", lab: "wind low at the door" });
bd("sd-crackle", 60.5, 63.1, -49, { f: "lowpass=f=2200", k: 1, fi: 0.4, fo: 0.4, dip: 1, lab: "lamp flame (true quiet)" });
bd("winter-wind", 69.6, 84.75, -44, { k: 0, fi: 2.0, fo: 0.3, dip: 0.7, lab: "night air (door open)" });
bd("winter-wind", 86.25, 90.2, -42, { k: 1, fi: 0.4, fo: 0.05, dip: 0.7, lab: "wind (end)" });
// ================= M2: MORE SOUND EFFECTS (every id from assets/sfx/ai, none from the old catalog) =================
// SUBSTITUTIONS M2: horse breath = low-breath / kr-breath-wet; wet cloth squeeze = golem-clay-squelch; chain-like tie creak = kr-chain-wood; snail/wet click = teeth-snap lowpassed;
//   neck bone cracks = bone-clack-earth; lamp hiss = sand-hiss highpassed; ice breaking = sd-ice; plates tipping = plates-clink; big splash = car-lake-impact + hr-splash-echo;
//   his body falls / snow slams = bone-sack-drop; nails over frozen earth = dr-brush-scrape; bolt slam = ks-bar; gurgle = car-flooding lowpassed; door bangs = wl-slam.
const E = (id, t, pk, len, o = {}) => ev(id, t, pk, len, { fo: 0.25, ...o });
// shot 1-4
E("kr-wind-door", 0.0, -25, 1.8, { k: 0, skip: 1.2, fo: 0.9, nodip: 1, lab: "wind gust at 0" });
bd("water-gush", 0.3, 5.3, -42, { k: 3, f: "highpass=f=1600,lowpass=f=7000", fi: 0.3, fo: 0.5, dip: 0.7, lab: "water streams out of his skull (thin trickle)" });
[1.3, 2.1, 3.15].forEach((t, i) => E("vl-drip", t, -27, 0.4, { k: i, fo: 0.15, lab: "drips off the hat" }));
E("golem-clay-squelch", 4.6, -26, 0.5, { f: "lowpass=f=3200", lab: "wet cloth squeeze (his hands close)" });
E("yo-ice-creak", 4.9, -26, 1.2, { k: 1, f: "lowpass=f=1800", fo: 0.5, lab: "ice groan" });
E("dr-brush-scrape", 7.05, -26, 1.1, { k: 0, f: "highpass=f=500", fo: 0.4, lab: "spade scrape on ice" });
[6.2, 8.3].forEach((t, i) => E("kr-chain-wood", t, -27, 0.3, { k: i, fo: 0.1, lab: "chain-like tie creak" }));
E("vl-cloth-throw", 9.75, -25, 0.3, { k: 5, fo: 0.1, lab: "hat cloth flap" });
E("vl-drip", 10.8, -26, 0.4, { k: 6, fo: 0.15, lab: "one drip into his collar" });
// shot 5 under the ice
bd("underwater-amb", 11.6, 14.3, -36, { fi: 0.2, fo: 0.2, dip: 1, lab: "underwater-amb" });
E("bubbles-burst", 12.25, -26, 1.5, { fo: 0.6, lab: "bubbles" });
E("yo-ice-creak", 12.9, -25, 1.2, { k: 2, f: "lowpass=f=900", fo: 0.5, nodip: 1, lab: "ice groan from below" });
E("bs-keen-far", 13.0, -33, 2.2, { f: "lowpass=f=1600,aecho=0.6:0.5:120:0.3", fo: 1.0, lab: "drowned voice (bs-keen-far, very low and far)" });
bd("sand-hiss", 11.6, 13.9, -50, { f: "highpass=f=3000", fi: 0.2, fo: 0.2, dip: 1, lab: "lamp hiss" });
// shot 6-7
[14.95, 16.3].forEach((t, i) => E("low-breath", t, -27, 1.3, { k: i, f: "lowpass=f=2500", fo: 0.5, lab: "horse breath" }));
E("ks-cloth-rip", 15.25, -26, 0.4, { k: 1, fo: 0.15, lab: "hat torn away" });
[17.9, 18.3, 18.95, 19.35].forEach((t, i) => E("bone-clack-earth", t, -21, 0.2, { k: i, f: "highpass=f=300", fo: 0.08, nodip: 1, lab: "neck bone crack (4 over the turn)" }));
E("tk-wet-slide", 18.55, -26, 1.4, { k: 0, f: "lowpass=f=3500", fo: 0.5, lab: "wet slide" });
bd("water-gush", 17.0, 20.2, -43, { k: 4, f: "highpass=f=1500,lowpass=f=6000", fi: 0.3, fo: 0.2, dip: 0.7, lab: "water trickle (neck)" });
E("teeth-snap", 19.5, -27, 0.3, { f: "lowpass=f=1800", fo: 0.1, lab: "snail / wet click" });
E("low-breath", 17.1, -28, 1.7, { k: 1, f: "lowpass=f=2200", fo: 0.6, lab: "his slow breath" });
// shot 8-9
bd("bus-heart", 20.2, 22.7, -30, { skip: 0.1, fi: 0.1, fo: 0.15, dip: 0.8, score: 1, lab: "slow heartbeat (bus-heart)" });
E("bb-breath", 22.1, -31, 0.9, { k: 2, fo: 0.4, lab: "her breath" });
E("yo-ice-creak", 24.35, -27, 1.2, { k: 2, f: "lowpass=f=1400", fo: 0.5, lab: "ice groan after the bell" });
// shot 9B-10
E("kr-breath-wet", 25.7, -25, 1.0, { k: 0, f: "lowpass=f=3000", fo: 0.4, lab: "horse hard breath" });
[26.15, 27.7].forEach((t, i) => E("sd-ice", t, -22, 0.6, { k: i, fo: 0.2, lab: "ice breaking under the hooves" }));
E("plates-clink", 27.55, -25, 1.0, { k: 0, f: "lowpass=f=4500", fo: 0.4, lab: "plates of ice tip" });
E("car-lake-impact", 27.45, -15, 2.2, { f: "lowpass=f=2600", fo: 0.9, nodip: 1, lab: "big splash" });
E("dry-rustle", 29.6, -28, 0.9, { k: 1, f: "lowpass=f=2500", fo: 0.4, lab: "shadow: coat passes" });
E("yo-frost", C.freeze[0] + 0.1, -17, C.freeze[1] - C.freeze[0] - 0.1, { k: 2, fo: 0.2, lab: "freezing crackle (louder)" });
// shot 11-12 grave
bd("bus-dust", 30.7, 35.3, -40, { f: "lowpass=f=3500", fi: 0.4, fo: 0.2, dip: 0.6, lab: "earth trickling" });
[32.55, 33.5].forEach((t, i) => E("bs-creak", t, -26, 1.2, { k: i, f: "lowpass=f=2200", fo: 0.5, lab: "wood of the crosses creaks" }));
E("kr-breath-wet", 31.7, -30, 1.1, { k: 1, f: "lowpass=f=2500", fo: 0.4, lab: "his wet breath near" });
E("dry-rustle", 34.0, -28, 0.9, { k: 0, f: "highpass=f=400", fo: 0.4, lab: "rope rustle" });
[34.15, 34.3, 34.45].forEach((t, i) => E("bone-clack-earth", t, -28, 0.15, { k: i + 3, f: "highpass=f=1500", fo: 0.06, lab: "stitches one by one" }));
// shot 13-15
E("sack-bulge", 36.1, -25, 1.1, { k: 0, f: "lowpass=f=2500", fo: 0.5, lab: "heavy cloth pull" });
E("dr-brush-scrape", 37.0, -26, 1.0, { k: 1, f: "highpass=f=1500", fo: 0.4, lab: "nails over frozen earth" });
E("bone-sack-drop", 38.3, -16, 0.9, { k: 0, f: "lowpass=f=1200", fo: 0.3, lab: "his body falls" });
bd("bus-dust", 38.7, 39.6, -30, { f: "lowpass=f=3000", fi: 0.05, fo: 0.05, dip: 1, lab: "earth pours in" });
E("bone-sack-drop", 39.4, -14, 0.5, { k: 1, f: "lowpass=f=500", fo: 0.1, nodip: 1, lab: "snow slams shut" });
[43.1, 43.3, 43.45].forEach((t, i) => E("yo-ice-creak", t, -28, 0.5, { k: 5 + i, f: "highpass=f=400", fo: 0.2, lab: "snow cracks finger by finger" }));
// shot 16-17
E("ks-bar", C.bolt, -9, 1.0, { k: 0, fo: 0.4, nodip: 1, lab: "bolt slam (heavy)" });
E("wooden-gate", 46.85, -26, 1.1, { k: 0, f: "lowpass=f=1600", fo: 0.4, lab: "door shudder" });
bd("kr-wind-door", 46.5, 49.6, -42, { k: 0, skip: 2, f: "lowpass=f=2500", fi: 0.4, fo: 0.4, dip: 0.7, lab: "wind outside" });
[[47.5, -33, 1100], [48.4, -29, 1500], [49.2, -25, 2000]].forEach(([t, pk, lp], i) => E("gh-wetstep", t, pk, 0.35, { k: i + 3, f: `lowpass=f=${lp}`, fo: 0.15, lab: "wet steps outside, nearer" }));
// shot 18-19
bd("tk-wet-slide", 50.2, 53.0, -44, { f: "lowpass=f=2500", fi: 0.4, fo: 0.4, dip: 0.7, lab: "water creeping over the boards" });
E("vl-sheet-slide", 52.55, -27, 1.2, { k: 1, f: "lowpass=f=2000", fo: 0.5, lab: "his palm slides on wood" });
bd("car-flooding", 54.9, 57.0, -42, { f: "lowpass=f=1100", fi: 0.15, fo: 0.4, dip: 0.8, lab: "mouth: gurgle" });
C.muteTry.forEach((t, i) => E("bubbles-burst", t, -26, 0.9, { k: i, skip: 0.3 + i * 0.3, fo: 0.4, lab: "bubbles, choking water x3" }));
E("hut-groan", 57.0, -27, 2.0, { k: 0, f: "lowpass=f=1500", fo: 0.8, lab: "wood swelling" });
E("vl-house-creak", 57.9, -30, 0.9, { k: 0, f: "lowpass=f=2000", fo: 0.4, lab: "door tremble" });
// shot 20 true quiet 58.6-63.1
[61.0, 62.3].forEach((t, i) => E("hr-drip-drain", t, -31, 0.7, { k: i, fo: 0.3, lab: "ice drip" }));
E("hut-groan", 60.9, -28, 2.4, { k: 1, f: "lowpass=f=1300", fo: 1.0, lab: "a long wood creak" });
// 63.1-69.6
E("dr-brush-scrape", 65.2, -27, 2.0, { k: 2, f: "lowpass=f=2200", fo: 0.8, lab: "bolt scrape (long)" });
bd("kr-wind-door", 63.1, 69.6, -43, { k: 1, skip: 3, f: "lowpass=f=2500", fi: 0.5, fo: 0.4, dip: 0.7, lab: "wind at the crack" });
// 69.6-75
E("vl-door-creak", 70.9, -27, 2.0, { k: 0, f: "lowpass=f=1800", fo: 0.8, lab: "door groan" });
E("bb-cloth", 73.0, -28, 0.9, { k: 3, f: "lowpass=f=1800", fo: 0.4, lab: "wet wool" });
bd("water-leak-hiss", 71.95, 73.0, -46, { f: "lowpass=f=1800", fi: 0.2, fo: 0.4, dip: 1, lab: "water runs out" });
// 75-78.9 prints (times: my choice, SHOT-SPEC 22 gives none): three prints away, three back to the hem
const PRINTS = [75.5, 75.95, 76.4, 76.95, 77.45, 77.95];
PRINTS.forEach((t, i) => E("ax-hook", t - 0.1 + (i % 2) * 0.15, -29, 0.5, { k: i, f: "lowpass=f=3500", fo: 0.2, lab: "lamp swing squeak" }));
PRINTS.forEach((t, i) => { const f = find("wl-snowrun", 2), h = hitsOf(f); E("wl-snowrun", t + 0.05, -29, 0.25, { file: f, raw: true, skip: h[(i + 3) % h.length], f: "lowpass=f=2500", fo: 0.1, lab: "snow under steps" }); });
PRINTS.forEach((t, i) => E("yo-ice-creak", t + 0.2, -29, 0.5, { k: 6 + (i % 3), f: "highpass=f=500", fo: 0.2, lab: "ice in the prints cracks" }));
// 78.95-84.7
E("bone-clack-earth", 80.2, -29, 0.15, { k: 6, f: "highpass=f=1500", fo: 0.06, lab: "buttons strain" });
E("bone-clack-earth", 80.7, -29, 0.15, { k: 7, f: "highpass=f=1500", fo: 0.06, lab: "buttons strain" });
E("bb-breath", 80.3, -31, 0.6, { k: 0, fo: 0.3, lab: "her short breath" });
E("wl-slam", 82.0, -14, 0.9, { k: 0, f: "lowpass=f=5000", fo: 0.3, nodip: 1, lab: "door bangs against the wall" });
E("dr-cloth-rasp", 83.5, -30, 0.5, { k: 3, f: "lowpass=f=2200", fo: 0.2, lab: "wet hand slides out of the wool" });
// 86.25-90
E("dry-rustle", 87.0, -29, 0.9, { k: 1, f: "lowpass=f=2200", fo: 0.4, lab: "coat pulls" });
E("bag-drag", 86.9, -31, 0.9, { k: 0, f: "lowpass=f=1500", fo: 0.4, lab: "snow drags" });
[87.75, 88.1, 88.45].forEach((t, i) => { const f = find("wl-snowrun", 0), h = hitsOf(f); E("wl-snowrun", t, -35 - i * 2, 0.25, { file: f, raw: true, skip: h[(i + 4) % h.length], f: "lowpass=f=2000", fo: 0.1, lab: "far running steps" }); });
// ================= SCORE (M2): the love theme stays; HIS river (the creature motif kr-*, dread, charge) lives under and between it =================
// Levels are MEAN dBFS in the gaps of the premaster (final = premaster + ~6 dB). Targets, final scale: under a line -26..-28, between lines -18..-21, hits peak -6.
// SUBSTITUTIONS M2: no pitch shift of kr-m* (their prompts are already D / E-flat / A-flat); chug = vl-m-train at x1.19 (108 BPM -> the 14-frame stride, 128.6 BPM);
//   charge 25.8-27.4 = vl-m-crowd (ramp) + tk-09-bolo hit; sul ponticello = tk-11-face; 75-78.9 plucks = tk-03-reflection hit onsets (footprint times are my choice).
const FID = find("cg-fiddle-hope", 0);   // THE theme: one file, the same bars, every time
const S = (id, a, b, mean, o = {}) => bd(id, a, b, mean, { score: 1, ...o });
const THEME = (a, b, mean, tempo, o = {}) => bd("cg-fiddle-hope", a, b, mean, { score: 1, file: FID, skip: o.skip ?? "on", f: `${o.pitch ? `rubberband=pitch=${o.pitch}:tempo=${tempo}` : `atempo=${tempo}`}${o.f ? "," + o.f : ""}`, fi: o.fi ?? 0.05, fo: o.fo ?? 0.3, dip: o.dip ?? 0.45, lab: `LOVE THEME (cg-fiddle-hope take 1, x${tempo}${o.pitch ? ", pitch " + o.pitch : ""})` });
const PKC = {};   // time of the loudest 0.1 s of a file
const pkT = (file) => { if (PKC[file] !== undefined) return PKC[file]; const x = pcm(file, [], 8000), w = 800; let b = 0, bt = 0; for (let i = 0; i + w <= x.length; i += 400) { let s = 0; for (let j = 0; j < w; j++) s += x[i + j] * x[i + j]; if (s > b) { b = s; bt = i / 8000; } } return (PKC[file] = +bt.toFixed(2)); };
// a hit: the loudest moment of the file lands on t (pre = how much lead-in is kept)
const HIT = (id, k, t, pk, len, o = {}) => { const file = find(id, k); if (!file) return; const p = pkT(file), sk = Math.max(0, p - (o.pre ?? 0.5)); ev(id, t - (p - sk), pk, len, { file, raw: true, skip: sk, fo: o.fo ?? 0.4, nodip: 1, score: 1, f: o.f, lab: o.lab ?? id + " hit" }); };
// ---- shots 1-4: theme on the gallop + driving low strings (chug on the hoof clock), his motif after "Garun."
THEME(0, 14.3, -28, 1.607, { fi: 0.02, fo: 0.3 });
S("vl-m-train", 0.02, 8.9, -27, { k: 0, skip: "on", f: "atempo=1.19", fi: 0.02, fo: 0.35, dip: 0.55, lab: "driving low strings (vl-m-train x1.19 = the hoof clock)" });
S("hs-low-strings", 0, 14.3, -34, { k: 0, skip: 4, fi: 0.05, fo: 1.0, lab: "low strings" });
S("kr-m01", 4.15, 8.3, -24, { k: 0, skip: "on", fi: 0.05, fo: 0.8, dip: 0.6, lab: "HIS MOTIF first time, low (kr-m01)" });
HIT("kr-m05", 0, 8.62, -15, 2.2, { pre: 0.3, lab: "HIS MOTIF: one low hit on 'Dark River' (kr-m05)" });
HIT("kr-m12", 0, 11.0, -17, 2.0, { pre: 0.3, lab: "motif's last note under 'Gudrun' (kr-m12)" });
// ---- shot 5-6: muffled, harmonics creep in
S("vl-m-weird", 11.6, 17.0, -20, { k: 0, skip: 1, ramp: 0.5, pw: 1.2, fi: 0.5, fo: 0.3, dip: 0.6, lab: "harmonics creep in (vl-m-weird)" });
THEME(14.3, 17.2, -33, 1.0, { f: "highpass=f=450,lowpass=f=3500", fi: 0.3, fo: 0.03, dip: 0.55 });   // the theme gets thinner
// ---- shot 7 THE HEAD TURNS: the theme slides down a semitone and slows 17.2-19.5, tk-11-face climbs under it, stops dead at 20.2
{ const o0 = onset(FID), SEG = [[17.2, 17.9, 1.0, 1.0], [17.9, 18.6, 0.97, 0.9], [18.6, 19.5, 0.944, 0.8]]; let el = 1.6;   // elapsed in the file (s) since 15.6's start
  SEG.forEach(([a, b, pitch, tempo]) => { THEME(a, b, -30, tempo, { skip: +(o0 + el).toFixed(3), pitch: pitch === 1 ? 0 : pitch, f: pitch === 1 ? "" : "", fi: 0.02, fo: 0.03, dip: 0.55 }); el += (b - a) * tempo; }); }
{ const f = find("tk-11-face", 0), p = pkT(f); S("tk-11-face", 17.2, 19.62, -29, { file: f, k: 0, skip: Math.max(0, p - 2.42), ramp: 0.15, pw: 1.6, fi: 0.1, fo: 0.02, dip: 0.6, lab: "tk-11-face climbs to the frame where the face shows (19.6)" }); }
S("tk-03-reflection", 17.0, 19.6, -34, { k: 0, skip: 2, ramp: 0.2, pw: 1.4, fi: 0.2, fo: 0.02, dip: 0.6, lab: "tk-03-reflection under the turn" });
// 20.2-22.7: nothing but a heartbeat and hooves (heartbeat in the effects); 22.7-24.6 the far bell as it is
// ---- shot 9B-10: strings of hope turn into a charge, hard hit at the landing 27.45
S("dr-strings", 24.6, 26.0, -29, { k: 1, skip: 6, f: "highpass=f=200", fi: 0.6, fo: 0.3, lab: "hope: strings up" });
S("vl-m-crowd", 25.7, 27.42, -26, { k: 0, skip: 0.5, ramp: 0.2, pw: 1.3, fi: 0.3, fo: 0.02, dip: 0.6, lab: "strings of hope turn into a charge (vl-m-crowd)" });
HIT("tk-09-bolo", 0, 27.45, -12, 2.0, { pre: 0.15, lab: "HARD HIT at the landing 27.45 (tk-09-bolo-01)" });
S("tk-11-face", 28.1, 30.5, -26, { k: 1, skip: 0.5, ramp: 0.2, pw: 1.3, fi: 0.3, fo: 0.04, dip: 0.6, lab: "sul ponticello climb while the hands freeze (tk-11-face)" });
HIT("kr-m05", 1, 29.3, -15, 1.2, { pre: 0.3, fo: 0.5, lab: "HIS MOTIF on 'for two' (kr-m05)" });
// ---- shot 11-12: low cluster, climbs from 32.8 without a break to the bell
S("vl-m-dread", 30.5, 35.42, -26, { k: 0, skip: 1, fi: 0.4, fo: 0.04, dip: 0.6, lab: "low cluster (vl-m-dread)" });
S("vl-m-dread", 32.8, 35.42, -20, { k: 1, skip: 8, ramp: 0.1, pw: 1.5, fi: 0.2, fo: 0.04, dip: 0.6, lab: "climbs from 32.8 to the bell" });
// ---- shot 13: bells, violent strings between the strokes
S("tk-08-claw", 35.8, 36.55, -22, { k: 0, skip: 0.2, fi: 0.02, fo: 0.05, dip: 0.6, lab: "violent strings between the strokes (tk-08-claw)" });
S("tk-09-bolo", 36.8, 37.75, -22, { k: 1, skip: 0.3, fi: 0.02, fo: 0.05, dip: 0.6, lab: "violent strings between the strokes (tk-09-bolo)" });
S("tk-08-claw", 38.0, 39.55, -22, { k: 1, skip: 0.3, fi: 0.02, fo: 0.04, dip: 0.6, lab: "violent strings between the strokes (tk-08-claw)" });
// ---- shot 14-15: silence as it is; thin harmonics, small sting on the hand
S("vl-m-weird", 40.9, 45.6, -23, { k: 1, skip: 2, ramp: 0.3, pw: 1.2, fi: 0.8, fo: 0.8, dip: 0.6, lab: "thin harmonics (vl-m-weird)" });
HIT("kr-m12", 1, 43.7, -16, 2.0, { pre: 0.3, lab: "small sting when the hand lies there (kr-m12)" });
S("cg-fiddle-note", 43.6, 46.6, -29, { skip: 0.2, fi: 0.05, fo: 1.4, dip: 0.6, lab: "one sad fiddle note" });
// ---- shot 16-17: door dread, the theme through the door, vl-m-dread climbing from 53.1, hit 56.5
S("ks-door-dread", 45.6, 49.6, -23, { k: 0, skip: 0.2, fi: 0.2, fo: 0.05, dip: 0.6, lab: "ks-door-dread" });
S("ks-door-dread", 49.6, 58.6, -30, { k: 1, skip: 0.3, fi: 0.05, fo: 0.1, dip: 0.6, lab: "ks-door-dread under the theme" });
THEME(50.7, 55.0, -32, 0.85, { f: "highpass=f=450,lowpass=f=3200,aecho=0.7:0.5:60|130:0.3|0.2", fi: 0.4, fo: 0.4, dip: 0.55 });   // thin and slow, through the door
S("vl-m-dread", 53.1, 56.5, -26, { k: 0, skip: 5, ramp: 0.1, pw: 1.4, fi: 0.3, fo: 0.02, dip: 0.6, lab: "vl-m-dread climbs from 53.1" });
HIT("tk-09-bolo", 1, 56.5, -12, 2.0, { pre: 0.15, fo: 0.8, lab: "HIT 56.5 (tk-09-bolo-02)" });
// ---- shot 20 (58.6-63.1): a heartbeat that gets slower, nothing else
S("bus-heart", 58.6, 60.8, -31, { k: 1, skip: 0.1, f: "atempo=0.85", fi: 0.1, fo: 0.2, dip: 0.8, lab: "heartbeat, slower" });
S("bus-heart", 60.8, 63.1, -32, { k: 1, skip: 0.1, f: "atempo=0.6", fi: 0.1, fo: 0.2, dip: 0.8, lab: "heartbeat, slower still" });
// ---- shot 21-22: low pulse, cello answers, climbs from 68.3; one cello line, tender
S("cg-m06-bodhran", 63.5, 68.6, -23, { skip: "on", fi: 0.05, fo: 0.35, dip: 0.6, lab: "frame drum, slow pulse" });
S("cl-cello", 64.3, 68.3, -23, { k: 1, skip: 3, fi: 0.5, fo: 0.3, dip: 0.6, lab: "cello answers the pulse" });
S("vl-m-dread", 68.3, 69.6, -27, { k: 1, skip: 10, ramp: 0.1, pw: 1.3, fi: 0.1, fo: 0.15, dip: 0.6, lab: "climbs from 68.3" });
S("cl-cello", 70.0, 75.0, -29, { k: 0, skip: 6, fi: 0.8, fo: 0.4, dip: 0.55, lab: "one cello line, tender" });
THEME(C.slipOn[0], C.slipOn[1] + 0.4, -26, 0.9, { fi: 0.05, fo: 0.5, dip: 0.6 });      // one phrase as she puts the coat on
// ---- shot 23 prints: tk-03 rising, a pluck on each print, a sharp hit where they stop
S("tk-03-reflection", 75.0, 78.9, -28, { k: 1, skip: 4, ramp: 0.1, pw: 1.3, fi: 0.2, fo: 0.1, dip: 0.55, lab: "tk-03-reflection rising chromatically" });
{ const f = find("vl-m-weird", 0), ON = [0.96, 2.67, 4.32, 5.67, 6.66, 10.65]; PRINTS.forEach((t, i) => ev("vl-m-weird", t, -19 + i * 0.5, 0.7, { file: f, raw: true, skip: ON[i] - 0.03, fo: 0.35, nodip: 1, score: 1, lab: "pluck on a footprint (vl-m-weird-01 pizzicato, measured onset)" })); }
HIT("tk-09-bolo", 2, 78.78, -12, 1.6, { pre: 0.15, fo: 0.5, lab: "SHARP HIT where the prints stop (tk-09-bolo-03)" });
// ---- shot 24-26: motif fast, panic strings stopping dead at 83.8
S("kr-m08", 78.95, 81.9, -21, { k: 1, skip: "on", fi: 0.02, fo: 0.15, dip: 0.6, lab: "HIS MOTIF fast (kr-m08)" });
S("vl-m-crowd", 81.95, 83.8, -23, { k: 1, skip: 0.3, fi: 0.05, fo: 0.02, dip: 0.6, lab: "panic strings, stop dead at 83.8 (vl-m-crowd)" });
// ---- shot 27: the theme full and sweet, his motif softly under it for the first time; both cut by the bell
THEME(86.25, C.bellEnd[0], -25, 0.8, { f: "aecho=0.7:0.4:70:0.18", fi: 0.15, fo: 0.03, dip: 0.3 });
S("kr-m01", 86.25, C.bellEnd[0], -33, { k: 1, skip: "on", fi: 0.3, fo: 0.03, dip: 0.3, lab: "HIS MOTIF softly UNDER the theme (kr-m01)" });
S("cl-cello", 86.25, C.bellEnd[0], -33, { k: 0, skip: 3, fi: 0.4, fo: 0.03, dip: 0.3, lab: "full theme: cello under" });
S("dr-strings", 86.25, C.bellEnd[0], -36, { k: 1, skip: 14, fi: 0.5, fo: 0.03, dip: 0.3, lab: "full theme: strings under" });
// ================= RENDER =================
const mkGraph = (EVS, onlyScore = false) => {
const byFile = new Map(); EVS.forEach((e, i) => { if (!byFile.has(e.file)) byFile.set(e.file, []); byFile.get(e.file).push(i); });
const ins = [], fl = [], lab = {};
[...byFile.keys()].forEach((file, ki) => {
  ins.push("-i", file); const idxs = byFile.get(file);
  if (idxs.length > 1) { fl.push(`[${ki}:a]asplit=${idxs.length}${idxs.map((_, j) => `[s${ki}_${j}]`).join("")}`); idxs.forEach((ei, j) => (lab[ei] = `[s${ki}_${j}]`)); }
  else lab[idxs[0]] = `[${ki}:a]`;
});
EVS.forEach((e, i) => fl.push(`${lab[i]}${e.chain},volume=${e.g.toFixed(5)},adelay=${Math.round(Math.max(0, e.t) * 1000)}:all=1[e${i}]`));
const busOf = (b) => EVS.map((e, i) => (e.bus === b ? `[e${i}]` : "")).join("");
const nb = (b) => EVS.filter((e) => e.bus === b).length;
const W = (a, b, r = 0.03) => `clip(min((t-${a})/${r},(${b}-t)/${r}),0,1)`;
const GATE = `(1-${W(23.9, 24.7)})*(1-${W(84.75, 86.25)})`, MUF = W(11.6, 14.35, 0.05);
const SPN = ORDER.map((id) => `between(t,${(LINE[id].at - 0.05).toFixed(2)},${(LINE[id].end + 0.05).toFixed(2)})`).join("+");   // the score dips at 1.5-3.5 kHz under every voice
const DUCK = "sidechaincompress=threshold=0.02:ratio=2.6:attack=25:release=260:makeup=1";
const graph = fl.join(";") + ";" +
  `${busOf("v")}amix=inputs=${nb("v")}:normalize=0,apad=whole_dur=${DUR.toFixed(2)},acompressor=threshold=-18dB:ratio=2.5:attack=5:release=120:makeup=1.25,asplit=2[v][sc];` +
  `${busOf("r")}amix=inputs=${nb("r")}:normalize=0,apad=whole_dur=${DUR.toFixed(2)},asplit=2[rc][rd];` +
  `[rc]volume='(1-${MUF})*${GATE}':eval=frame[rc2];[rd]lowpass=f=500,volume='${MUF}*${GATE}':eval=frame[rd2];[rc2][rd2]amix=inputs=2:normalize=0[r0];` +
  `[r0][sc]${DUCK},equalizer=f=2400:t=q:w=0.6:g=-7:enable='${SPN}'[r];` +
  (nb("x") ? `${busOf("x")}amix=inputs=${nb("x")}:normalize=0,apad=whole_dur=${DUR.toFixed(2)}[x];` : `anullsrc=r=44100:cl=mono,atrim=0:${DUR.toFixed(2)}[x];`) +
  `[r][x]amix=inputs=2:normalize=0,highpass=f=60,highpass=f=60,asplit=2[ronly][rx];[v][rx]amix=inputs=2:normalize=0,highpass=f=45,atrim=0:${BLACK},afade=t=out:st=${(BLACK - 0.005).toFixed(3)}:d=0.005,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)}[out];` +
  `[ronly]atrim=0:${BLACK},apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)}[rest]`;
  return { ins, graph };
};
const { ins, graph } = mkGraph(EV);
const SCOREWAV = `${OUT}/premaster-score.wav`;   // the score alone (same ducking, gating, muffling), to measure it per shot
{ const g2 = mkGraph(EV.filter((e) => e.bus === "v" || e.score)); ff(...g2.ins, "-filter_complex", g2.graph, "-map", "[rest]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", SCOREWAV, "-map", "[out]", "-f", "null", "-"); }
const pre = `${OUT}/premaster.wav`;
ff(...ins, "-filter_complex", graph, "-map", "[out]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", pre, "-map", "[rest]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", `${OUT}/premaster-novoice.wav`);
const m1 = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", pre, "-af", "loudnorm=I=-14.5:TP=-1.5:print_format=json", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const mj = JSON.parse(m1.slice(m1.lastIndexOf("{"), m1.lastIndexOf("}") + 1));
const norm = `loudnorm=I=-14.5:TP=-1.5:measured_I=${mj.input_i}:measured_TP=${mj.input_tp}:measured_LRA=${mj.input_lra}:measured_thresh=${mj.input_thresh}:offset=${mj.target_offset}:linear=true`;
let trim = 0;
for (let pass = 0; pass < 3; pass++) {
  ff("-i", pre, "-af", `${norm},volume=${trim}dB,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)}`, "-ar", "44100", "-ac", "1", mixPath);
  const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mixPath, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const tp = parseFloat((e.slice(e.lastIndexOf("Summary:")).match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1]);
  if (tp <= -1.55) break;
  trim -= tp + 1.55;
}
writeFileSync(MP, JSON.stringify(MC));
console.log("mix", mixPath, `${dur(mixPath).toFixed(2)} s`, "inputs", ins.length / 2, "events", EV.length, missing.length ? "MISSING: " + missing.join(",") : "all sounds present", `(trim ${trim.toFixed(2)} dB; premaster ${mj.input_i} LUFS)`);
console.log("\nCUES (label | times | files | level)");
for (const [k, r] of cueRows) { const ts = r.t.length > 8 ? `${r.t[0]}..${r.t[r.t.length - 1]} (${r.t.length} hits)` : r.t.join(" "); console.log(" ", k, "|", ts, "|", [...r.f].join(" + "), "|", [...r.l].slice(0, 4).join(" / ")); }
console.log("\nLINES (id spk at end | gain | filter)"); for (const r of voRows) console.log(" ", r.join(" | "));
// ---- checks
const x = pcm(mixPath, [], 16000), SR2 = 16000, win = 0.5, xp0 = pcm(pre, [], 16000);
const rmsOf = (arr, a, b) => { let s = 0, n = 0; for (let i = Math.round(a * SR2); i < Math.min(arr.length, Math.round(b * SR2)); i++) { s += arr[i] * arr[i]; n++; } return db(Math.sqrt(s / Math.max(1, n))); };
const pkOf = (arr, a, b) => { let m = 0; for (let i = Math.round(a * SR2); i < Math.min(arr.length, Math.round(b * SR2)); i++) m = Math.max(m, Math.abs(arr[i])); return db(m); };
const rows = []; for (let t = 0; t + win <= BLACK + 1e-6; t += win) rows.push([t, rmsOf(x, t, t + win)]);
console.log(`\nRMS ${win} s windows 0-${BLACK}: min ${Math.min(...rows.map((r) => r[1])).toFixed(1)} dBFS; windows below -45: ${rows.filter((r) => r[1] < -45).map(([t, d]) => `${t.toFixed(1)}:${d.toFixed(1)}`).join(" ") || "none"}   (asked quiet: 39.6-40.5, 60.5-63.1)`);
console.log(`after cut ${BLACK}-${DUR}: peak ${pkOf(x, BLACK + 0.01, DUR).toFixed(1)} dBFS (digital silence expected); clipping: peak sample ${Math.pow(10, pkOf(x, 0, DUR) / 20).toFixed(3)}`);
{
  const bp = (p) => pcm(p, ["-af", "highpass=f=1000,lowpass=f=4000"], 16000), xv = bp(mixPath), xo = bp(`${OUT}/premaster-novoice.wav`), xp = pcm(pre, [], 16000);
  const lg = (arr, a, b) => { let s = 0, n = 0; for (let i = Math.round(a * SR2); i < Math.min(arr.length, Math.round(b * SR2)); i++) { s += arr[i] * arr[i]; n++; } return Math.sqrt(s / Math.max(1, n)); };
  const g = db(lg(x, 0, BLACK) / Math.max(1e-9, lg(xp, 0, BLACK)));
  const out = [], bad = [];
  for (const id of ORDER) { const l = LINE[id], b = Math.min(l.end, BLACK), d = rmsOf(xv, l.at, b) - (rmsOf(xo, l.at, b) + g); out.push(`${id}:${d.toFixed(1)}`); if (d < 6) bad.push(`${id}:${d.toFixed(1)}`); }
  console.log("lines vs the rest, 1-4 kHz (mix minus score+sfx, dB):", out.join(" "));
  console.log("under 6 dB:", bad.length ? bad.join(" ") : "none");
  // bells vs everything else that is not a voice: peak of the no-voice bus per 0.2 s, in dBFS of the final mix
  const BW = [[C.bell[0], 39.7], [C.bellEnd[0], BLACK]], inBell = (t) => BW.some(([a, b]) => t >= a - 0.05 && t <= b);
  let bellPk = -99, restPk = -99, restAt = 0; const xr = pcm(`${OUT}/premaster-novoice.wav`, [], 16000);
  for (let t = 0; t < BLACK; t += 0.1) { const p = pkOf(xr, t, t + 0.1) + g; if (inBell(t)) bellPk = Math.max(bellPk, p); else if (p > restPk) { restPk = p; restAt = t; } }
  console.log(`bells peak ${bellPk.toFixed(1)} dBFS vs loudest other non-voice ${restPk.toFixed(1)} dBFS at ${restAt.toFixed(1)} s (bells must be louder)`);
}
{ // sub-45 Hz rumble
  const lo = pcm(mixPath, ["-af", "lowpass=f=45"], 8000); console.log(`under 45 Hz: ${rmsOf(lo, 0, BLACK) > -60 ? "level " + rmsOf(lo, 0, BLACK).toFixed(1) + " dBFS (check)" : "cut (" + rmsOf(lo, 0, BLACK).toFixed(1) + " dBFS)"}`);
}
{ // the score per shot, spoken and unspoken apart (final scale = premaster + g)
  const xs = pcm(SCOREWAV, [], 16000), gg = db(Math.sqrt(x.reduce((a, v) => a + v * v, 0)) / Math.max(1e-9, Math.sqrt(xp0.reduce((a, v) => a + v * v, 0))));
  console.log("\nSCORE mean per shot, final dBFS (targets: spoken -26..-28, unspoken -18..-21; gain premaster->final " + gg.toFixed(1) + " dB)");
  for (const sh of TJ.shots) { let ps = 0, ns = 0, pu = 0, nu = 0; for (let t = sh.t0; t + 0.1 <= Math.min(sh.t1, BLACK); t += 0.1) { const r = rmsOf(xs, t, t + 0.1), pw = Math.pow(10, r / 10); if (inSp(t + 0.05)) { ps += pw; ns++; } else { pu += pw; nu++; } }
    const f = (p, n) => (n ? (db(Math.sqrt(p / n)) + gg).toFixed(1) : "  - "); console.log(`  shot ${String(sh.shot).padStart(2)} ${sh.t0.toFixed(1)}-${sh.t1.toFixed(1)}  spoken ${f(ps, ns).padStart(6)} (${(ns * 0.1).toFixed(1)} s)  unspoken ${f(pu, nu).padStart(6)} (${(nu * 0.1).toFixed(1)} s)`); }
}
console.log("RMS per second:", Array.from({ length: 90 }, (_, i) => rmsOf(x, i, i + 1).toFixed(0)).join(" "));
const eb = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mixPath, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const sum = eb.slice(eb.lastIndexOf("Summary:"));
console.log("loudness:", (sum.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1], "LUFS; true peak:", (sum.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1], "dBTP (limit -1.5)");
