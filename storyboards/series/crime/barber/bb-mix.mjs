// Sound mix for The Phantom Barber rough draft 1: voices at LINE[id].at (barber.mjs) + own beds (assets/music/ai/bb-*) + sfx (ai/bb-*).
//   node storyboards/series/crime/barber/bb-mix.mjs out/bb-mix.wav
// Implements the "Music + sound map" of SHOTS.md (cue times are printed with the CUES line at the end). NO hum / drone / pedal anywhere:
// neither our own ids nor any stand-in may match them (guard in sfx() / mus()). Silence is a tool: S10 dead stop, S11c silence, S13 only crickets + fan wind.
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, TIMELINE } from "./barber.mjs";
const [mixPath = "out/bb-mix.wav"] = process.argv.slice(2), VO = "out/bb-voice", missing = [], standin = [], CUES = [];
const CAT = JSON.parse(readFileSync("assets/sfx/catalog.json", "utf8")).sounds;
const BAD = /hum|drone|pedal/i;   // never used, own or stand-in
// library stand-ins when our own take is missing (printed at the end)
const SFX_ALT = { "ai/bb-snip": "ai/dr-keyhole-click", "ai/bb-screen": "ai/dry-rustle", "ai/bb-crickets": "ai/night-insects", "ai/bb-lamp": "ai/glass-smash", "ai/bb-dog": "ai/dog-bark", "ai/bb-cloth": "ai/dr-cloth-rasp", "ai/bb-torch": "ai/wl-torch", "ai/bb-cell": "kenney/impact-metal-heavy", "ai/bb-breath": "ai/low-breath", "ai/bb-match": "ai/torch-flame" };
const MUS_ALT = { "bb-trem": "wl-creep", "bb-sting": "cl-hard", "bb-pizz": "cl-ticks", "bb-cello": "cl-cello", "bb-blues": "dr-guitar", "bb-harp": "cl-koto", "bb-creep": "hk-signs", "bb-hits": "wl-hit", "bb-guard": "wl-pulse", "bb-resolve": "cl-relief", "bb-cluster": "cl-high", "bb-walk": "cl-pulse", "bb-end": "wl-minor" };
const sfx = (id, k = 0) => { let s = CAT[id]; if (!s?.files?.length) { standin.push(`${id} -> ${SFX_ALT[id] || "none"}`); s = CAT[SFX_ALT[id]]; id = SFX_ALT[id] || id; } if (!s?.files?.length || BAD.test(id)) { missing.push(id); return null; } return `assets/sfx/${s.files[k % s.files.length]}`; };
const musFile = (id, k) => { const d = `assets/music/ai/${id}`, f = `${d}/${id}-0${(k % 9) + 1}.ogg`; return existsSync(f) ? f : existsSync(`${d}/${id}-01.ogg`) ? `${d}/${id}-01.ogg` : null; };
const mus = (id, k = 0) => { let f = BAD.test(id) ? null : musFile(id, k); if (!f && MUS_ALT[id]) { standin.push(`${id} -> ${MUS_ALT[id]}`); if (!BAD.test(MUS_ALT[id])) f = musFile(MUS_ALT[id], k); } if (!f) missing.push(id); return f; };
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
const snipT = sAt("S03").at + 0.46 * sAt("S03").d, smashT = sAt("S11b").at + 0.6 * sAt("S11b").d;   // S03 the snip (u 0.42-0.5); S11b the lamp smashes (lampFall 0.86)

// ---- S01: two dry snips on the closed blades (S01a onset 0.3 s), then low string tremolo + slow timpani pulse under S02 (READ: the pulse is part of the bb-trem take)
S("ai/bb-snip", 0.55, 0.55, 1.0, 0.2); S("ai/bb-snip", 1.25, 0.55, 1.0, 0.2, 1);
M("bb-trem", 1.6, sAt("S03").at + 0.2, 0.26, 0.4, 0.2);
// ---- S03: the snip is the sting, the strings drop
S("ai/bb-snip", snipT, 0.6, 1.0, 0.2, 2);
MS("bb-sting", snipT - 0.05, 0.6, at("L04") - 0.1 - snipT, 0.2);
// ---- S04: brass stab on the scream, pizzicato running, the screen flap as he goes
MS("bb-hits", sAt("S04a").at + 0.05, 0.55, 1.4, 0.3);
M("bb-pizz", sAt("S04a").at + 0.9, sAt("S05").at + 0.2, 0.26, 0.2, 0.3);
S("ai/bb-screen", sAt("S04b").at + 0.1, 0.5, 2.0, 0.3);
// ---- S05: single cello
M("bb-cello", sAt("S05").at, end("L05") + 0.3, 0.26, 0.4, 0.6);
// ---- S06 CALM 1: warm muted blues guitar + crickets; S07 the guitar cuts, silence + crickets
M("bb-blues", sAt("S06").at, sAt("S07").at, 0.24, 0.6, 0.12);
SL("ai/bb-crickets", sAt("S06").at - 0.2, sAt("S08").at + 0.3, 0.28, 0.8, 0.5);
// ---- S08 held breath: one low harp note + a held breath
MS("bb-harp", sAt("S08").at + 0.1, 0.4, sAt("S09").at - sAt("S08").at, 0.5);
S("ai/bb-breath", sAt("S08").at + 0.5, 0.3, 2.4, 0.4);
// ---- S09: low strings creep; S10 dead stop (music ends where S10 begins, nothing under S10)
M("bb-creep", sAt("S09").at, sAt("S10").at, 0.26, 0.5, 0.05);
// ---- S11: timpani + low brass hits, the lamp smash, then silence (S11c)
MS("bb-hits", sAt("S11a").at + 0.3, 0.6, smashT - sAt("S11a").at - 0.2, 0.05, 1);
S("ai/bb-lamp", smashT - 0.05, 0.6, 2.2, 0.3);
// ---- S12: snare roll + low horns, a dog's bark, a match; S12b the horns resolve warm
M("bb-guard", sAt("S12a").at, sAt("S12b").at + 0.05, 0.3, 0.2, 0.1);
S("ai/bb-match", sAt("S12a").at + 0.5, 0.4, 1.2, 0.2);
S("ai/bb-dog", sAt("S12a").at + 1.4, 0.5, 1.6, 0.25);
MS("bb-resolve", sAt("S12b").at, 0.4, end("L12") + 0.3 - sAt("S12b").at, 0.5);
// ---- S13 CALM 3: almost nothing: crickets + the soft fan wind (a soft wind, no hum)
SL("ai/bb-crickets", sAt("S13").at - 0.3, sAt("S14a").at + 0.2, 0.22, 0.6, 0.3, 1);
SL("ai/dr-wind", sAt("S13").at, sAt("S14a").at + 0.2, 0.1, 0.8, 0.3);
// ---- S14: high violin cluster rising, the cloth; S15 cut (everything stops where S15 begins)
MS("bb-cluster", sAt("S14a").at, 0.4, sAt("S15").at - sAt("S14a").at, 0.04);
S("ai/bb-cloth", sAt("S14b").at + 0.1, 0.5, 1.6, 0.2);
// ---- S16: slow timpani walk, flashlight clicks; S16b stop, one cello
M("bb-walk", sAt("S16a").at, sAt("S16b").at, 0.28, 0.4, 0.08);
S("ai/bb-torch", sAt("S16a").at + 0.4, 0.4, 0.8, 0.1); S("ai/bb-torch", sAt("S16b").at + 0.1, 0.4, 0.8, 0.1, 1);
MS("bb-cello", sAt("S16b").at + 0.15, 0.3, sAt("S17").at - sAt("S16b").at, 0.3, 1);
// ---- S17: harp + cello
MS("bb-harp", sAt("S17").at, 0.4, 3.0, 0.5, 1);
M("bb-cello", sAt("S17").at + 0.2, end("L17") + 0.4, 0.26, 0.4, 0.6, 2);
// ---- S18: low minor chord under the verdict; hard cut after "scissors"
S("ai/bb-cell", sAt("S18a").at + 0.1, 0.4, 2.0, 0.3);
M("bb-end", sAt("S18a").at, DUR + 0.2, 0.3, 0.6, 0.01);
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("CUES", JSON.stringify({ snip: +snipT.toFixed(2), lampSmash: +smashT.toFixed(2), dead: DUR }), CUES.join(" | "));
console.log("mix", mixPath, "inputs", k, "dur", DUR, standin.length ? "STAND-INS: " + [...new Set(standin)].join(", ") : "all own sounds present", missing.length ? "MISSING: " + [...new Set(missing)].join(",") : "");
