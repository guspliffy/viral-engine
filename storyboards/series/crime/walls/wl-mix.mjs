// Sound mix for The boy in the walls rough draft 1: voices at LINE[id].at (walls.mjs) + own beds (assets/music/ai/wl-*) + sfx (ai/wl-*).
//   node storyboards/series/crime/walls/wl-mix.mjs out/wl-mix.wav
// Implements the "Music map" of SHOTS.md row by row (cue times are printed with the CUES line at the end). NO hum / drone / pedal anywhere
// (Jonny dislikes hum): neither our own ids nor any stand-in may match them (guard in sfx() / mus()).
// Silence is a tool: L09 only wl-breath + the wl-closet creak; after the wl-sting 0.4 s silence; the chase music cuts dead after "ran";
// L15 no music, only wl-night; wl-swell stops dead at DUR.
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, TIMELINE } from "./walls.mjs";
const [mixPath = "out/wl-mix.wav"] = process.argv.slice(2), VO = "out/wl-voice", missing = [], standin = [], CUES = [];
const CAT = JSON.parse(readFileSync("assets/sfx/catalog.json", "utf8")).sounds;
const BAD = /hum|drone|pedal/i;   // never used, own or stand-in
// library stand-ins when our own take is missing (printed at the end)
const SFX_ALT = { "ai/wl-knock": "ai/dr-knock", "ai/wl-toast": "ai/crunch", "ai/wl-tv": "kenney/click", "ai/wl-flush": "ai/water-gush", "ai/wl-breath": "ai/low-breath", "ai/wl-closet": "ai/wood-door-creak", "ai/wl-slam": "ai/door-slam", "ai/wl-window": "ai/dr-gate-creak", "ai/wl-snowrun": "kenney/footstep-snow", "ai/wl-torch": "kenney/metal-click", "ai/wl-night": "ai/winter-wind", "ai/wl-gun": "ai/revolver-shot", "ai/wl-panel": "kenney/impact-plank-medium" };
const MUS_ALT = { "wl-hit": "cl-hit", "wl-dark": "wa-creep", "wl-warm": "cl-koto", "wl-note": "cl-bend", "wl-creep": "hk-signs", "wl-pulse": "cl-pulse", "wl-sad": "hk-family", "wl-sting": "cl-hard", "wl-chase": "cl-strings", "wl-ticks": "cl-ticks", "wl-relief": "cl-relief", "wl-minor": "wa-letter", "wl-stabs": "hk-eye", "wl-figure": "cl-high", "wl-cold": "cl-cello", "wl-swell": "cl-swell" };
const sfx = (id, k = 0) => { let s = CAT[id]; if (!s?.files?.length) { standin.push(`${id} -> ${SFX_ALT[id] || "none"}`); s = CAT[SFX_ALT[id]]; id = SFX_ALT[id] || id; } if (!s?.files?.length || BAD.test(id)) { missing.push(id); return null; } return `assets/sfx/${s.files[k % s.files.length]}`; };
const musFile = (id, k) => { const d = `assets/music/ai/${id}`, f = `${d}/${id}-0${(k % 9) + 1}.ogg`; return existsSync(f) ? f : existsSync(`${d}/${id}-01.ogg`) ? `${d}/${id}-01.ogg` : null; };
const mus = (id, k = 0) => { let f = musFile(id, k); if (!f && MUS_ALT[id]) { standin.push(`${id} -> ${MUS_ALT[id]}`); if (!BAD.test(MUS_ALT[id])) f = musFile(MUS_ALT[id], k); } if (!f) missing.push(id); return f; };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; if (!Number.isFinite(t0)) console.log("NaN t0", file, extra.slice(0, 40)); ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.3, fo = 0.3, rate = 1) => { if (!file || t1 - t0 < 0.1) return; add(file, t0, gain, `${rate !== 1 ? `atempo=${rate},` : ""}aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${Math.max(0.005, fo)},`); };
const one = (file, t0, gain, len, fo = 0.3) => { if (!file || len < 0.1) return; add(file, t0, gain, `atrim=0:${len.toFixed(2)},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},`); };
const at = (id) => LINE[id].at, end = (id) => LINE[id].end, nw = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const w = (id, p, k = 0, e = false) => { let xs = LINE[id].words.filter((q) => nw(q[0]) === p); if (xs.length <= k) xs = LINE[id].words.filter((q) => nw(q[0]).startsWith(p)); return xs.length > k ? LINE[id].at + xs[k][e ? 2 : 1] : (missing.push(`word ${id}:${p}`), LINE[id].at); };
const sAt = (id) => { const s = TIMELINE.find((q) => q.id === id); return { ...s, d: s.end - s.at }; };
const M = (id, a, b, g, fi, fo, k = 0, rate = 1) => { CUES.push(`${id} ${a.toFixed(2)}-${b.toFixed(2)}`); loop(mus(id, k), a, b, g, fi, fo, rate); };       // a music bed
const MS = (id, t0, g, len, fo = 0.3, k = 0) => { CUES.push(`${id} ${t0.toFixed(2)}+${len.toFixed(2)}`); one(mus(id, k), t0, g, len, fo); };           // a music sting / one-shot
const S = (id, t0, g, len = 4, fo = 0.2, k = 0) => one(sfx(id, k), t0, g, len, fo);
const SL = (id, a, b, g, fi = 0.6, fo = 0.6, k = 0) => loop(sfx(id, k), a, b, g, fi, fo);


for (const ln of Object.values(LINE)) add(`${VO}/${ln.id}.wav`, ln.at, 1.0);   // voices on top (narrator only)
const hatchetT = w("L10", "his") - 0.05, ranEnd = w("L12", "ran", 0, true);   // hatchetT = the sting = S10b opens (walls.mjs); ranEnd = the dead cut of the chase

// ---- L01 hook: frame 0 hit (low strings) at 0.0, a knock from the closet right after "closet"; L02 dark bed under "matter of fact, chilling"
MS("wl-hit", 0, 0.5, 3.6, 1.0);
S("ai/wl-knock", w("L01", "knocking", 0, true) + 0.05, 0.5, 1.2, 0.3);
M("wl-dark", at("L02") - 0.1, at("L03") + 0.5, 0.22, 0.3, 0.9);
// ---- L03-L04 CALM: warm bed + burnt toast; the held kitchen calm (GAP.L04) stays warm, only on "things" one low note slips in
M("wl-warm", at("L03") - 0.1, end("L04") + 0.3, 0.2, 0.8, 0.8);
S("ai/wl-toast", sAt("S03").at + 1.0, 0.4, 2.0, 0.4);
MS("wl-note", w("L04", "things") - 0.05, 0.3, 3.2, 1.0);
// ---- L05: creeping bed, one tick per event (the TV, the flush)
M("wl-creep", at("L05") - 0.1, end("L05") + 0.2, 0.2, 0.4, 0.3);
S("ai/wl-tv", w("L05", "tv"), 0.45, 1.2, 0.2);
S("ai/wl-flush", w("L05", "toilet") + 0.05, 0.4, 2.0, 0.4);
// ---- L06: pulse + knocks inside the walls
M("wl-pulse", sAt("S06").at, end("L06") + 0.1, 0.24, 0.3, 0.3);
for (const [dt, k] of [[0.0, 0], [0.75, 1], [1.2, 2]]) S("ai/wl-knock", w("L06", "knocking") + dt, 0.5, 1.2, 0.2, k);
// ---- L07: sad bed, then L08 the warm bed low (release), gone before the silence of L09
M("wl-sad", at("L07") - 0.1, end("L07") + 0.4, 0.24, 0.5, 0.6);
M("wl-warm", at("L08"), end("L08") + 0.3, 0.12, 0.6, 0.7, 1);
// ---- L09: near silence: ONLY the held breath and the closet creak when he opens it
S("ai/wl-breath", at("L09") - 0.7, 0.45, 2.2, 0.5);
S("ai/wl-closet", w("L09", "opened") + 0.1, 0.5, 2.6, 0.4);
// ---- L10: the door swings (creak again), then the sting on "His hatchet"; the sting ends 0.4 s before the voice of L11 (silence)
S("ai/wl-closet", sAt("S10").at + 0.05, 0.5, 1.8, 0.3, 1);
MS("wl-sting", hatchetT, 0.85, at("L11") - 0.4 - hatchetT, 0.25);
// ---- L11-L12: chase music + slam + window + the run in the snow; everything cut dead after "ran"
M("wl-chase", at("L11"), ranEnd, 0.28, 0.2, 0.04);
S("ai/wl-slam", w("L12", "slammed") + 0.05, 0.6, 1.5, 0.15);
S("ai/wl-window", w("L12", "climbed"), 0.45, 1.6, 0.2);
SL("ai/wl-snowrun", w("L12", "window") + 0.2, ranEnd, 0.4, 0.2, 0.04);
// ---- L13: ticks + torches (0.5 s of dead silence first)
M("wl-ticks", at("L13"), end("L13") + 0.1, 0.24, 0.1, 0.2);
S("ai/wl-torch", at("L13") + 0.4, 0.4, 0.8, 0.1); S("ai/wl-torch", at("L13") + 1.3, 0.4, 0.8, 0.1, 1);
// ---- L14: false relief
MS("wl-relief", at("L14") + 0.05, 0.4, at("L15") - at("L14") - 0.05, 0.4);
// ---- L15 (+ the held 1.4 s): NO music, only the outdoors night ambience
SL("ai/wl-night", at("L15") - 0.3, at("L16") - 0.05, 0.35, 0.5, 0.3);
// ---- L16: the minor bed; L17: stabs + the gun + the panel; L18: the figure; L19: cold; L20: one note then silence
M("wl-minor", at("L16") - 0.05, end("L16") + 0.3, 0.26, 0.3, 0.4);
M("wl-stabs", at("L17") - 0.1, end("L17") + 0.3, 0.3, 0.2, 0.3);
S("ai/wl-gun", w("L17", "gun"), 0.55, 1.5, 0.3);
S("ai/wl-panel", w("L17", "pulled"), 0.5, 1.5, 0.3);
M("wl-figure", at("L18") - 0.1, end("L18") + 0.2, 0.28, 0.3, 0.5);
M("wl-cold", at("L19") - 0.1, end("L19") + 0.3, 0.24, 0.4, 0.6);
MS("wl-note", at("L20") - 0.05, 0.3, 3.0, 1.0, 1);
// ---- L21-L22: the swell grows to the end and stops dead at DUR (the mix is cut there)
M("wl-swell", at("L21") - 0.1, DUR + 0.2, 0.3, 1.0, 0.01);
M("wl-swell", at("L22") - 0.4, DUR + 0.2, 0.25, 1.0, 0.01, 1);
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("CUES", JSON.stringify({ sting: +hatchetT.toFixed(2), silenceBeforeL11: [+(at("L11") - 0.4).toFixed(2), +at("L11").toFixed(2)], chaseDeadAfterRan: +ranEnd.toFixed(2), noMusicL15: [+at("L15").toFixed(2), +at("L16").toFixed(2)], dead: DUR }));
console.log("mix", mixPath, "inputs", k, "dur", DUR, standin.length ? "STAND-INS: " + [...new Set(standin)].join(", ") : "all own sounds present", missing.length ? "MISSING: " + [...new Set(missing)].join(",") : "");
