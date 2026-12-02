// Sound mix for the Setagaya family murder rough draft 1: voices at LINE[id].at (setagaya.mjs) + own score (assets/music/ai/sg-*) + own sfx (assets/sfx/ai/sg-*).
//   node storyboards/series/crime/setagaya/sg-mix.mjs out/sg-mix.wav
// Implements the music / sound columns of the story v2 table (options-v1.md) row by row. Real orchestra + Japanese colour (koto, shakuhachi, a temple bell
// for the name line); never a synth pad. Silence is a tool: the music is dead for L14 ("it was over") and for L32 ("not one pointed to a name"),
// the calm L21 has only the clock, the film ends on the window scrape and a hard cut at DUR.
// Sounds are read straight from their own folders (assets/sfx/ai/sg-<id>/*.wav, assets/music/ai/sg-<id>/*.ogg): no shared catalog is edited.
import { readdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, TIMELINE, wordT } from "./setagaya.mjs";
const [mixPath = "out/sg-mix.wav"] = process.argv.slice(2), VO = "out/sg-voice", missing = [], standin = [], CUES = [];
const files = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => /\.(wav|ogg)$/.test(f)).sort().map((f) => `${dir}/${f}`) : []);
const ALT = { "sg-switch": "sg-pin" };   // READ: the generator found no clean single click for the light switch: the thumbtack click stands in (listed in the report)
const sfx = (id, k = 0) => { let fs = files(`assets/sfx/ai/${id}`); if (!fs.length && ALT[id]) { standin.push(`${id} -> ${ALT[id]}`); fs = files(`assets/sfx/ai/${ALT[id]}`); } if (!fs.length) { missing.push(id); return null; } return fs[k % fs.length]; };
const mus = (id, k = 0) => { const fs = files(`assets/music/ai/${id}`); if (!fs.length) { missing.push(id); return null; } return fs[k % fs.length]; };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; if (!Number.isFinite(t0)) console.log("NaN t0", file); ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.3, fo = 0.3, fx = "") => { if (!file || t1 - t0 < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${Math.max(0.005, fo)},${fx}`); };
const one = (file, t0, gain, len, fo = 0.3) => { if (!file || len < 0.1) return; add(file, t0, gain, `atrim=0:${len.toFixed(2)},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},`); };
const at = (id) => LINE[id].at, end = (id) => LINE[id].end;
const sAt = (id) => { const s = TIMELINE.find((q) => q.id === id); if (!s) throw new Error("no shot " + id); return s.at; };
const MG = 0.45;   // music level under the voice
const M = (id, a, b, g, fi, fo, k = 0, fx = "") => { CUES.push(`${id} ${a.toFixed(2)}-${b.toFixed(2)}`); loop(mus(id, k), a, b, g, fi, fo, fx); };    // a music bed (loops)
const MS = (id, t0, g, len, fo = 0.3, k = 0) => { CUES.push(`${id} ${t0.toFixed(2)}+${len.toFixed(2)}`); one(mus(id, k), t0, g, len, fo); };      // a sting / one note
const S = (id, t0, g, len = 4, fo = 0.2, k = 0) => one(sfx(id, k), t0, g, len, fo);
const SL = (id, a, b, g, fi = 0.6, fo = 0.6, k = 0) => loop(sfx(id, k), a, b, g, fi, fo);
const ticks = (a, b, step, g, k0 = 0) => { for (let t = a, i = 0; t < b; t += step, i++) S("sg-clock", t, g, 0.5, 0.1, k0 + i); };
for (const ln of Object.values(LINE)) add(`${VO}/${ln.id}.wav`, ln.at, 1.0);   // voices on top

const w = (id, re, k = 0, e = false) => wordT(id, re, k, e);
const silA = at("L14") - 0.05, silB = at("L15") - 0.1, sil2A = at("L32") - 0.1, sil2B = at("L33") - 0.1;   // the two silences

// ---- wind bed ~0.06 (dead in both silences, dead at DUR)
SL("sg-wind", 0, silA, 0.06, 0.5, 0.05); SL("sg-wind", silB, sil2A, 0.06, 0.4, 0.05, 1); SL("sg-wind", sil2B, DUR, 0.06, 0.4, 0.02, 0);

// ---- L01-L05 hook: S01 window scrape + low string cluster, S02 timpani + held note, S03 fridge + lid, S04 spoon taps + clock, S05 one cello
M("sg-dread", 0, at("L05") + 0.1, MG, 0.2, 0.5);
S("sg-window", sAt("S01a") + 0.28, 0.8, 1.6, 0.3);                  // the sash slides 0.3-0.8 s
S("sg-step", sAt("S01a") + 0.85, 0.35, 0.6, 0.2, 1);                // the glove lands on the sill
S("sg-step", sAt("S01b") + 0.76, 0.7, 0.7, 0.2, 0);                 // the sneaker steps down (t 0.75)
MS("sg-hit", sAt("S02"), 0.3, 1.6, 0.5);                            // timpani, held note
M("sg-koto", at("L02"), end("L04") + 0.1, 0.32, 0.3, 0.4);
S("sg-fridgeopen", sAt("S03") - 0.25, 0.6, 1.4, 0.3);
SL("sg-fridge", sAt("S03") - 0.1, sAt("S06") - 0.05, 0.22, 0.4, 0.3);   // the fridge, until the house from the park
S("sg-lid", sAt("S03") + 0.62, 0.85, 1.6, 0.3);                     // the lid peels t 0.6-2.0
for (let i = 0; i < 4; i++) S("sg-spoon", sAt("S04") + 0.04 + 0.55 * i, 0.7, 0.5, 0.1, i);   // each cup appears with a tap
ticks(sAt("S04") + 0.3, end("L04") + 0.2, 0.9, 0.22);
M("sg-cello", at("L05") - 0.05, end("L05") + 0.25, MG, 0.4, 0.5, 0);
// ---- L06: the temple bell on the name; shakuhachi under the house from the park
S("sg-bell", w("L06", /^setagaya$/) - 0.12, 0.75, 4.0, 1.5);
M("sg-shaku", at("L06") - 0.1, end("L07"), 0.4, 0.5, 0.5);
// ---- L07 clock; L08 wind; L09 four houses go dark; L10 fence, air conditioner, window
ticks(at("L07"), end("L07") + 0.1, 1.0, 0.3, 3);
M("sg-koto", at("L08") + 0.5, end("L09") + 0.1, 0.3, 0.6, 0.3, 1);
for (let i = 0; i < 3; i++) S("sg-switch", sAt("S09") + 0.7 * (i + 1) - 0.05, 0.5, 0.5, 0.1, i);   // three lights go out, one by one
M("sg-dread", at("L10") - 0.2, end("L10") + 0.2, 0.36, 0.3, 0.3, 1);
S("sg-fence", sAt("S10a") + 0.05, 0.75, 1.3, 0.25);
S("sg-ac", sAt("S10b") + 0.62, 0.8, 1.2, 0.25);                     // the shoe lands on the box at t 0.7
S("sg-window", sAt("S10c") + 0.18, 0.75, 1.5, 0.3, 1);              // the sash slides t 0.2-1.2
// ---- L11 the boy: music box out of tune; L12 strings rush + running feet; L13 sting, the knife slides out
M("sg-musicbox", at("L11") - 0.1, end("L11") + 0.15, 0.4, 0.3, 0.4);
M("sg-rush", at("L12") - 0.05, end("L12") + 0.1, MG, 0.15, 0.1);
for (let t = at("L12") + 0.9, i = 0; t < end("L12") - 0.05; t += 0.3, i++) S("sg-step", t, 0.4, 0.4, 0.08, i + 2);
one("assets/sfx/kenney/rpg/creak1.ogg", sAt("S12") - 0.3, 0.4, 0.66, 0.25);   // Sol r1 #15: a soft creak of the boy's door 0.3 s before the father runs (kenney rpg creak, CC0)
MS("sg-hit", at("L13") - 0.05, 0.4, 1.0, 0.4, 0);
S("sg-knife", w("L13", /^took$/) - 0.5, 0.75, 1.6, 0.3);
M("sg-koto", at("L13") + 0.8, end("L13") + 0.15, 0.3, 0.4, 0.2, 0);
// ---- L14: SILENCE (the music, the wind: dead). Only the clock and the click of the light under the door.
ticks(at("L14") - 0.05, end("L14") + 0.7, 0.8, 0.3, 9);
S("sg-switch", w("L14", /^over$/) + 0.05, 0.7, 0.5, 0.1, 3);   // S14: the light under the door goes out on "over" (setagaya.mjs: gap ramp tOver+0.05 .. +0.2)
// ---- L15 breath hiss; L16 tape tears; L17 drawers, papers + drips; L18 glug, crunch
M("sg-koto", at("L15") - 0.1, end("L16") + 0.1, 0.34, 0.3, 0.3, 1);
S("sg-breath", at("L15") + 0.05, 0.7, 1.4, 0.3);
SL("sg-fridge", at("L16") - 0.1, end("L18") + 0.1, 0.18, 0.4, 0.4, 1);
S("sg-tape", sAt("S16") + 0.5, 0.65, 1.2, 0.2, 0); S("sg-tape", sAt("S16") + 1.7, 0.6, 1.2, 0.2, 1);
M("sg-dread", at("L17") - 0.15, end("L18") + 0.1, 0.36, 0.4, 0.2, 0);
S("sg-drawers", sAt("S17") + 0.05, 0.7, 2.0, 0.3);
S("sg-paper", w("L17", /^papers$/) - 0.3, 0.7, 3.0, 0.5);
for (let i = 0; i < 3; i++) S("sg-glug", sAt("S18") + 0.55 * (i + 1) + 0.05 * i, 0.6, 0.9, 0.2, i);
S("sg-crunch", sAt("S18") + 1.25, 0.6, 1.1, 0.2, 0); S("sg-crunch", sAt("S18") + 2.2, 0.55, 1.1, 0.2, 1);
// ---- L19-L20: the modem chirp + out-of-tune celesta (the music is cut dead at the screen); the chirp stops at "for five minutes"
S("sg-modem", sAt("S19") + 0.28, 0.6, end("L19") - sAt("S19") - 0.28 + 0.1, 0.25, 0);
M("sg-celesta", sAt("S19") + 0.3, end("L20") + 0.2, 0.4, 0.25, 0.5);
ticks(sAt("S20") + 0.3, end("L20") + 0.5, 1.0, 0.28, 12);
// ---- L21 CALM: only the clock; L22 birds, then the key (the birds stop); L23 sting
ticks(at("L21") - 0.15, end("L21") + 0.5, 1.0, 0.35, 20);
SL("sg-birds", at("L22") - 0.2, w("L22", /^grandma$/, 0, true) + 0.35, 0.4, 0.4, 0.05, 0);
S("sg-key", w("L22", /^grandma$/, 0, true) + 0.3, 0.75, 2.2, 0.3);
M("sg-shaku", at("L22") + 0.4, end("L22") + 0.3, 0.3, 0.8, 0.5, 1);
MS("sg-hit", at("L23") + 0.1, 0.38, 1.4, 0.5, 1);
M("sg-dread", at("L23") + 0.5, end("L23") + 0.1, 0.34, 0.5, 0.3, 0);
// ---- L24 rehook: strings climb; L25 a click per item (file slams); L26 low pulse
M("sg-climb", at("L24") - 0.1, end("L24") + 0.15, MG, 0.3, 0.2);
for (const [id, d] of [["S25a", 0.12], ["S25b", 0.12], ["S25c", 0.12], ["S25d", 0.12]]) S("sg-slam", sAt(id) + d, 0.7, 0.9, 0.2, ["S25a", "S25b", "S25c", "S25d"].indexOf(id));
M("sg-pulse", at("L25") - 0.1, end("L26") + 0.1, 0.42, 0.3, 0.3);
S("sg-tape", sAt("S26") + 0.35, 0.4, 1.0, 0.2, 1);                  // the print is lifted
// ---- L27 warm pulse + pins; L28 sting; L29 one note each; L30 sand hiss; L31 one note, printouts slide
M("sg-warm", at("L27") - 0.1, end("L27") + 0.15, 0.4, 0.3, 0.3);
for (let i = 0; i < 3; i++) S("sg-pin", sAt("S27") + 0.3 + 0.7 * i, 0.55, 0.4, 0.1, i);
MS("sg-hit", w("L28", /^130$/) - 0.15, 0.3, 1.3, 0.4, 0);
MS("sg-note", w("L29", /^korea$/) - 0.1, 0.42, 1.6, 0.5, 0);
MS("sg-note", w("L29", /^cologne$/) - 0.1, 0.42, 1.6, 0.5, 1);
M("sg-pulse", at("L30") - 0.1, end("L30") + 0.1, 0.36, 0.3, 0.3, 1);
S("sg-sand", sAt("S30") + 0.15, 0.7, 3.2, 0.5);
MS("sg-note", at("L31") - 0.05, 0.42, 1.8, 0.5, 1);
S("sg-paper", sAt("S31") + 0.3, 0.4, 1.8, 0.4, 1);
// ---- L32: the music DROPS OUT (dead from sil2A), silence until L33; L33 slow strings (winter, the gate); L34 one held note; L35 the window scrape, then the hard cut
M("sg-slow", sil2B, end("L33") + 0.2, MG, 0.4, 0.5);
M("sg-shaku", at("L34") - 0.1, end("L34") + 0.5, 0.42, 0.3, 0.8, 0);
S("sg-window", w("L35", /^check$/) - 0.1, 0.8, DUR - (w("L35", /^check$/) - 0.1), 0.02, 0);
MS("sg-note", at("L35") - 0.05, 0.3, 2.0, 0.6, 0);
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("CUES", JSON.stringify({ silence1: [+silA.toFixed(2), +silB.toFixed(2)], silence2: [+sil2A.toFixed(2), +sil2B.toFixed(2)], bell: +(w("L06", /^setagaya$/) - 0.12).toFixed(2), modem: +(sAt("S19") + 0.28).toFixed(2), dead: DUR }));
console.log("mix", mixPath, "inputs", k, "dur", DUR, missing.length ? "MISSING: " + [...new Set(missing)].join(",") : (standin.length ? "STAND-INS: " + [...new Set(standin)].join(", ") : "all own sounds present"));
