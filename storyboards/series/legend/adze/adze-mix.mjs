// Sound mix for the Adze: voices (line times from board.mjs) + score + sfx -> out/legend-adze/mix.wav. Pattern = erl-mix.mjs. Run from the repo root:
//   node storyboards/series/legend/adze/adze-mix.mjs [out/legend-adze/mix.wav]
// Score 0.45 under speech, 0.7 in gaps; voices 1.0; L05 (M) with echo aecho=0.8:0.6:120:0.25; master loudnorm I=-14 TP=-1.5. Missing sounds (ad-* until engine/soundgen/recipes-adze.json is
// generated; warm-resolve) are listed at the end and skipped, never an error. SOUND rows: PART1 (SHOT-SPEC-P1); P2 / P3 builders add theirs to SFX2 / SFX3.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, ORDER, K } from "./board.mjs";
const OUT = "out/legend-adze", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const man = (p) => JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("assets/music/ai/manifest.json"), SFX = man("assets/sfx/ai/manifest.json"), CAT = JSON.parse(readFileSync("assets/sfx/catalog.json", "utf8")).sounds, missing = [];
const find = (arr, dir, id, k = 0) => {
  let m = arr.find((s) => s.id === id);
  if (!m && CAT[id]) m = { files: CAT[id].files, takes: [], base: "assets/sfx/" };
  if (!m && dir === "music") { const s = SFX.find((q) => q.id === id); if (s) m = s; }
  if (!m || !m.files.length) { if (!missing.includes(id)) missing.push(id); return null; }
  const base = m.base || (SFX.includes(m) ? "assets/sfx/ai/" : `assets/${dir}/ai/`);
  return `${base}${m.files[k % m.files.length]}`;
};
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
// ---- voices
for (const ln of Object.values(LINE)) {
  const fl = `${OUT}/vo/${ln.id}.wav`, ex = ln.id === "L05" ? "aecho=0.8:0.6:120:0.25," : "";
  if (!ln.cuts.length) { add(fl, ln.at, 1.0, ex); continue; }
  let pos = 0, o = 0; const segs = [...ln.cuts.map(([a, b]) => [a, b]), [1e9, 1e9]];
  for (const [a, b] of segs) { add(fl, ln.at + o, 1.0, `atrim=${pos}${a < 1e8 ? ":" + a : ""},asetpts=PTS-STARTPTS,${ex}`); o += (a < 1e8 ? a : 0) - pos; pos = b; }
}
const { LN, WD } = K, Ls = (id) => LN(id).at, Es = (id) => LN(id).end;
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a && l.at < b).map((l) => `between(t,${(l.at - a - 0.05).toFixed(2)},${(l.end - a + 0.05).toFixed(2)})`);
const M = (id, a, b, fi = 0.05, fo = 0.3, gap = 0.7, take = 0, g0 = 1) => {
  const sp = speech(a, b), g = sp.length ? `volume='if(gt(${sp.join("+")},0),0.45,${gap})':eval=frame,` : `volume=${gap},`;
  add(find(MUS, "music", id, take), a, g0, `aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},${g}`);
};
// score P1: suspense bed under 1-10, silent 0.8 s after L10 (shot 11), the orchestra snaps in at "He didn't." (yo-turn)
M("orchestra-suspense", 0, Es("L10") + 0.05, 0.05, 0.2, 0.7);
add(find(MUS, "music", "yo-turn", 0), Ls("L11") - 0.1, 0.55, "atrim=0:6,afade=t=out:st=5.5:d=0.5,");
add(find(MUS, "music", "st-build-pulse", 0), dr(), 0.55, "atrim=0:2,");
function dr() { return WD("L03", "drinks"); }
// FIX-P1-1 item 10 (4 Dec): ad-bell / ad-drum were never generated (sa3: missing). Library stand-ins found with tools/sound/find.mjs: the bell tick = `clock-strike` (a wall clock's single chime, 1.0 s), the low drum = `cl-pulse` (a soft low taiko heartbeat, music bed, first 1.2 s). Same call sites, same times.
const ALIAS = { "ad-bell": [SFX, "sfx", "clock-strike"], "ad-drum": [MUS, "music", "cl-pulse"] };
const one = (id, t, g = 0.8, len = 3, k = 0, extra = "") => { const al = ALIAS[id]; add(al ? find(al[0], al[1], al[2], k) : find(SFX, "sfx", id, k), t, id === "ad-bell" ? g * 0.7 : g, `atrim=0:${len},afade=t=out:st=${Math.max(0, len - 0.3)}:d=0.3,${extra}`); };
const lp = (id, a, b, g, k = 0, extra = "") => add(find(SFX, "sfx", id, k), a, g, `aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=0.2,afade=t=out:st=${Math.max(0, b - a - 0.2).toFixed(2)}:d=0.2,${extra}`);
const s2 = Ls("L02") - 0.2, s5 = Ls("L05") - 0.25, s6 = Ls("L06") - 0.2, s8 = Ls("L07") - 0.2, s10 = Ls("L09") - 0.2, s11 = Ls("L10") - 0.2;
// shot 1: bell every 0.85 s to the cut, fly buzz muffled
for (let t = 0; t < s2; t += 0.85) one("ad-bell", t, 0.5, 0.8);
lp("vl-fly", 0, s2, 0.5, 0, "lowpass=f=2500,");
one("ad-drum", s2, 0.6, 1.2); lp("vl-fly", s2 + 0.15, s2 + 1.95, 0.4);
lp("vl-fly", WD("L02", "it", 1) - 0.1, Ls("L03") + 1.6, 0.45); one("ad-bell", WD("L02", "it", 1) + 0.8, 0.5, 0.8);
one("ad-bell", WD("L03", "while") + 0.2, 0.5, 0.8);
for (let t = Ls("L04") - 0.2; t < s5; t += 0.75) one("ad-bell", t, 0.35, 0.8);       // calm gankogui in shot 4
one("ad-bell", WD("L05", "oil") - 0.1, 0.5, 0.8); lp("vl-fly", s5 + 0.6, s5 + 2.4, 0.35);
add(find(MUS, "music", "warm-resolve", 0), s6, 0.35, "atrim=0:1.2,"); for (const a of [0.6, 1.0, 1.4]) one("sip", s6 + a, 0.3, 0.6);
one("dr-breath", WD("L06", "just") - 0.15, 0.5, 1.2);
one("bb-cloth", Es("L06") + 0.4, 0.35, 0.8);
one("ad-drum", WD("L07", "all"), 0.8, 1.2); add(find(MUS, "music", "st-build-pulse", 1), WD("L07", "all"), 0.5, "atrim=0:2,"); lp("vl-fly", s8, s8 + 3.2, 0.7); one("branch-snap", WD("L07", "breath"), 0.5, 0.6);
for (let t = Ls("L08") - 0.2; t < s10; t += 0.5) one("ad-bell", t, 0.35, 0.8); one("bb-cloth", WD("L08", "hole") + 0.4, 0.4, 0.8);
for (let t = WD("L09", "landed"), i = 0; t < s11; t += 0.8, i++) { one("heartbeat", t, 0.6, 0.8, 0, "lowpass=f=900,"); if (i % 2) one("ad-drum", t, 0.4, 1.2); }
// shot 11: all ad-bell stops at s11; full silence after L10 (nothing is scheduled between Es(L10) and the snap)
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath], { maxBuffer: 1 << 26 });
console.log("mix", mixPath, `${DUR.toFixed(2)} s`, "inputs", k, missing.length ? "MISSING: " + missing.join(",") : "all sounds present");
