// Sound mix for the Adze: voices (line times from board.mjs) + score + sfx -> out/legend-adze/mix.wav. Pattern = erl-mix.mjs. Run from the repo root:
//   node storyboards/series/legend/adze/adze-mix.mjs [out/legend-adze/mix.wav]
// Score 0.45 under speech, 0.7 in gaps; voices 1.0; L05 (M) with echo aecho=0.8:0.6:120:0.25; master loudnorm I=-14 TP=-1.5. Missing sounds (ad-* until engine/soundgen/recipes-adze.json is
// generated; warm-resolve) are listed at the end and skipped, never an error. SOUND rows: PART1 (SHOT-SPEC-P1); P2 / P3 builders add theirs to SFX2 / SFX3.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, ORDER, K, TIMELINE } from "./board.mjs";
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
const SH = (id) => TIMELINE.find((q) => q.id === id).at;
const { LN, WD } = K, Ls = (id) => LN(id).at, Es = (id) => LN(id).end;
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a && l.at < b).map((l) => `between(t,${(l.at - a - 0.05).toFixed(2)},${(l.end - a + 0.05).toFixed(2)})`);
const M = (id, a, b, fi = 0.05, fo = 0.3, gap = 0.7, take = 0, g0 = 1) => {
  const sp = speech(a, b), g = sp.length ? `volume='if(gt(${sp.join("+")},0),0.45,${gap})':eval=frame,` : `volume=${gap},`;
  add(find(MUS, "music", id, take), a, g0, `aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},${g}`);
};
// score P1: suspense bed under 1-10, silent 0.8 s after L10 (shot 11), the orchestra snaps in at "He didn't." (yo-turn)
M("orchestra-suspense", 0, Es("L10") + 0.05, 0.05, 0.2, 0.7);
add(find(MUS, "music", "yo-turn", 0), Ls("L11") - 0.1, 0.55, `atrim=0:${(SH("14") + 0.4 - Ls("L11") + 0.1).toFixed(2)},afade=t=out:st=${(SH("14") - 0.1 - Ls("L11") + 0.1).toFixed(2)}:d=0.5,`); // runs through 13, fades into 14
add(find(MUS, "music", "st-build-pulse", 0), dr(), 0.55, "atrim=0:2,");
function dr() { return WD("L03", "drinks"); }
// FIX-P1-1 item 10 (4 Dec): ad-bell / ad-drum were never generated (sa3: missing). Library stand-ins found with tools/sound/find.mjs: the bell tick = `clock-strike` (a wall clock's single chime, 1.0 s), the low drum = `cl-pulse` (a soft low taiko heartbeat, music bed, first 1.2 s). Same call sites, same times.
// Part 3 stand-ins (4 Dec, delivery thread): ad-clay-smash = `hs-cup-break` (ceramic cup breaking), ad-slurp = `sip` pitched down + lowpass (see SFX3).
const ALIAS = { "ad-bell": [SFX, "sfx", "clock-strike"], "ad-drum": [MUS, "music", "cl-pulse"], "ad-clay-smash": [SFX, "sfx", "hs-cup-break"], "ad-slurp": [SFX, "sfx", "sip"] };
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
// ---- SFX2: part 2 (SHOT-SPEC-P2 SOUND rows; spec times re-based on the board's real shot starts, delivery thread 4 Dec)
{ const t13 = SH("13"); one("screen-crack", t13 + 0.3, 0.6, 1.0, 0, "lowpass=f=1500,"); one("ad-drum", t13 + 0.3, 0.5, 1.2); }
{ const t = SH("14"), e = SH("15"); add(find(MUS, "music", "warm-resolve", 0), t + 0.1, 0.35, "atrim=0:1.6,afade=t=out:st=1.2:d=0.4,");
  M("orchestra-suspense", WD("L13", "wake") - 0.2, e, 0.4, 0.3, 0.4, 0, 1); one("dr-breath", t + 0.3, 0.3, 1.2); }
{ const t = SH("15"), e = SH("16"); add(find(MUS, "music", "st-build-pulse", 0), WD("L14", "looked"), 0.5, "atrim=0:2,"); lp("vl-fly", t, e, 0.3, 0, "lowpass=f=2500,"); }
{ const t = SH("16"), e = SH("17"); lp("campfire-crackle", t + 0.1, e, 0.25); one("screen-crack", WD("L15", "cracked"), 0.7, 1.0);
  add(find(MUS, "music", "st-build-pulse", 1), WD("L15", "warm"), 0.6, "atrim=0:2.4,afade=t=out:st=2.0:d=0.4,"); }
one("glass-smash", SH("17") + 0.25, 0.8, 1.4);                                    // 17: everything else silent
{ const t = SH("18"); M("yo-turn", t, SH("22"), 0.05, 0.25, 0.7, 0, 1); for (const a of [0.4, 1.1, 1.8]) one("ad-drum", t + a, 0.6, 1.2); one("low-breath", t + 3.6, 0.5, 1.5); }
one("low-breath", SH("19") + 0.2, 0.6, 1.5);
{ const t = SH("20"); lp("dr-brush-scrape", t + 0.6, t + 2.6, 0.6); one("bb-cloth", t + 0.1, 0.35, 0.8); }
{ const t = SH("21"); lp("dr-brush-scrape", t + 0.3, t + 2.4, 0.7); lp("bowl-scrape", t + 0.3, t + 2.4, 0.3); add(find(MUS, "music", "st-build-pulse", 0), t, 0.6, "atrim=0:2.4,afade=t=out:st=2.0:d=0.4,"); }
one("dr-breath", SH("22") + 0.05, 0.6, 0.8);                                      // 22: only breath, score out
one("ad-bell", SH("23") + 0.2, 0.5, 0.8);
lp("torch-flame", SH("24"), SH("25"), 0.2);
// ---- SFX3: part 3 (SOUND-P3.md rows; u = seconds into the shot)
M("yo-turn", SH("25"), SH("30"), 0.3, 0.4, 0.6, 0, 1);                           // climax bed 25-29 (rows name no bed; P2 bed carried on)
one("ad-clay-smash", WD("L22", "smashed"), 0.9, 1.5); one("house-fire", WD("L22", "smashed") + 0.1, 0.3, 0.3);
{ const t = SH("26"), e = SH("27"); lp("sip", t, e, 0.5, 0, "asetrate=44100*0.7,aresample=44100,lowpass=f=1800,"); for (let a = 0.3; t + a < e; a += 0.7) one("ad-drum", t + a, 0.45, 1.2); add(find(MUS, "music", "st-build-pulse", 1), t, 0.55, "atrim=0:2,"); }
{ const t = SH("27"), e = SH("28"); one("flare", t, 0.7, 1.6); lp("campfire-crackle", t, e, 0.4, 0, "afade=t=in:d=1.5,"); }
{ const t = SH("28"), e = SH("29"); one("tk-shriek", t + 0.1, 0.8, 2.0, 0, "asetrate=44100*0.8409,aresample=44100,"); one("house-fire", t + 0.2, 0.8, 2.5); lp("campfire-crackle", t + 1.5, e + 0.6, 0.3); }
{ const t = SH("29"); one("ad-bell", t + 0.95, 0.35, 0.8); one("vl-fly", t + 1.2, 0.15, 0.6); }
{ const t = SH("30"); lp("torch-flame", t, SH("30b"), 0.25); one("bb-cloth", t + 0.1, 0.4, 0.8); one("ad-drum", t + 0.1, 0.4, 1.2); add(find(MUS, "music", "warm-resolve", 0), t + 0.2, 0.4, "atrim=0:5,afade=t=out:st=4.2:d=0.8,"); }
one("dr-breath", SH("30b") + 0.2, 0.45, 1.2);
M("orchestra-suspense", SH("31"), SH("32"), 0.4, 0.3, 0.35, 0, 1);              // dawn sweep: low string only
{ const t = SH("32"); one("wood-door-creak", t + 0.4, 0.5, 2.0); one("dry-rustle", t + 0.2, 0.4, 1.2); one("vl-fly", t + 1.0, 0.05, 0.6); }   // 32: music off
{ const t = SH("33"), e = SH("34"); lp("night-insects", t, DUR - 0.2, 0.35); lp("vl-fly", t, e + 1.0, 0.25, 0, "afade=t=in:d=2.5,"); lp("vl-fly", t + 0.3, e + 1.0, 0.2, 1, "afade=t=in:d=2.5,"); lp("vl-fly", t + 0.6, e + 1.0, 0.2, 2, "afade=t=in:d=2.5,"); }
one("ad-bell", LN("L29").end + 0.55, 0.6, 1.0);                                   // 34: the red pulse (board-p3 tred)
// shot 11: all ad-bell stops at s11; full silence after L10 (nothing is scheduled between Es(L10) and the snap)
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath], { maxBuffer: 1 << 26 });
console.log("mix", mixPath, `${DUR.toFixed(2)} s`, "inputs", k, missing.length ? "MISSING: " + missing.join(",") : "all sounds present");
