// Sound mix for The Villisca axe murders rough draft 1: voices at LINE[id].at (villisca.mjs) + the vl-m-* music beds (assets/music/ai/vl-m-*) +
// the vl-* sfx (assets/sfx catalog "ai/vl-*"), all from engine/soundgen/recipes-villisca.json. Implements BOARD-BRIEF "Mix" row by row.
//   node storyboards/series/crime/villisca/vl-mix.mjs out/vl-draft/mix.wav        (a missing sound is listed under MISSING and left out; vl-make.sh fails on it)
// Real orchestra, NO hum / drone / pedal anywhere (guard in sfx() / mus()). Music sits at ~0.45 of voice level (gain 0.45 per bed) and ducks under
// the voice (sidechain on the voice bus). Silence is a tool: music OUT for S06, church hymn fades in S10a, the brass swell is CUT DEAD on S11,
// the morning has no music, the last frame is a HARD cut (no fade).
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, TIMELINE } from "./villisca.mjs";
const [mixPath = "out/vl-draft/mix.wav"] = process.argv.slice(2), VO = "out/vl-voice", missing = [], CUES = [];
const CAT = existsSync("assets/sfx/catalog.json") ? JSON.parse(readFileSync("assets/sfx/catalog.json", "utf8")).sounds : {};
const BAD = /hum|drone|pedal/i;
const sfx = (id, k = 0) => { const s = CAT[id]; if (!s?.files?.length || BAD.test(id)) { missing.push(id); return null; } return `assets/sfx/${s.files[k % s.files.length]}`; };
const musFile = (id, k) => { const d = `assets/music/ai/${id}`, f = `${d}/${id}-0${(k % 9) + 1}.ogg`; return existsSync(f) ? f : existsSync(`${d}/${id}-01.ogg`) ? `${d}/${id}-01.ogg` : null; };
const mus = (id, k = 0) => { const f = BAD.test(id) ? null : musFile(id, k); if (!f) missing.push(id); return f; };
// three buses: voice, music (ducked under the voice), sfx
const ins = [], bus = { v: [], m: [], s: [] };
const add = (b, file, t0, gain, extra = "") => { if (!file) return; if (!Number.isFinite(t0)) console.log("NaN t0", file); ins.push("-i", file); const k = ins.length / 2 - 1; bus[b].push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); return k; };
const loop = (b, file, t0, t1, gain, fi = 0.3, fo = 0.3, fx = "") => { if (!file || t1 - t0 < 0.1) return; add(b, file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${Math.max(0.005, fo)},${fx}`); };
const one = (b, file, t0, gain, len, fo = 0.3) => { if (!file || len < 0.1) return; add(b, file, t0, gain, `atrim=0:${len.toFixed(2)},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},`); };
const at = (id) => LINE[id].at, end = (id) => LINE[id].end;
const sh = (id) => { const s = TIMELINE.find((q) => q.id === id); return { ...s, d: s.end - s.at }; };
const nw = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const word = (id, p, e = false) => { const x = LINE[id].words.find((q) => nw(q[0]) === p); return x ? LINE[id].at + x[e ? 2 : 1] : (missing.push(`word ${id}:${p}`), LINE[id].at); };
const G = 0.45;   // music level relative to the voice (BOARD-BRIEF)
const M = (id, a, b, g = G, fi = 0.4, fo = 0.4, k = 0) => { CUES.push(`${id} ${a.toFixed(2)}-${b.toFixed(2)}`); loop("m", mus(id, k), a, b, g, fi, fo); };       // a music bed
const MS = (id, t0, g, len, fo = 0.3, k = 0) => { CUES.push(`${id} ${t0.toFixed(2)}+${len.toFixed(2)}`); one("m", mus(id, k), t0, g, len, fo); };           // a music sting
const S = (id, t0, g, len = 4, fo = 0.2, k = 0) => one("s", sfx("ai/" + id, k), t0, g, len, fo);
const SL = (id, a, b, g, fi = 0.6, fo = 0.6, k = 0) => loop("s", sfx("ai/" + id, k), a, b, g, fi, fo);

for (const ln of Object.values(LINE)) add("v", `${VO}/${ln.id}.wav`, ln.at, 1.0);   // voices

const S01a = sh("S01a"), S04a = sh("S04a"), S04b = sh("S04b"), S05 = sh("S05"), S06 = sh("S06"), S07 = sh("S07"), S08 = sh("S08"), S10a = sh("S10a"), S10b = sh("S10b"), S11 = sh("S11"), S12 = sh("S12"), S13 = sh("S13"), S14 = sh("S14"), S15b = sh("S15b"),
  S16 = sh("S16"), S17 = sh("S17"), S18 = sh("S18"), S19 = sh("S19"), S20a = sh("S20a"), S20b = sh("S20b"), S21 = sh("S21"), S22 = sh("S22"), S23b = sh("S23b"), S24 = sh("S24"), S25 = sh("S25"), S26 = sh("S26"), S27 = sh("S27"), S28 = sh("S28"), S02a = sh("S02a"), S09 = sh("S09");
// ---- music
M("vl-m-dread", 0, S06.at, G, 0.15, 0.3);                                 // dread cue S01a-S05, from 0.0; OUT for S06 (one breath, crickets only)
MS("vl-m-sting", S05.at + 0.26 * S05.d - 0.05, 0.55, 2.2, 0.5);           // the sting on S05, the dress hits the mirror (u 0.26-0.4)
MS("vl-m-sting", S07.at + 0.1, 0.25, 2.6, 0.9, 1);                        // low bell/sting on S07 (the window dims), quieter
M("vl-m-hymn", S08.at - 0.1, S10a.at + 1.0, G, 0.3, 1.2);                 // church hymn S08-S09, fades during S10a
M("vl-m-walk", S10a.at + 0.3, S11.at, G, 0.8, 0.03);                      // the walk home tightens S10a-S10b ...
M("vl-m-dread", S10b.at, S11.at, 0.5, 1.3, 0.03, 1);                      // ... and the brass swell (low strings, brass-weight) rises under the key, CUT DEAD on S11
// S11 attic: pipe crackle + creak only. S12-S13 morning bed: no music.
M("vl-m-discovery", S14.at, S17.at + 0.1, G, 0.3, 0.5);                   // discovery strings S14-S16 (held cello)
MS("vl-m-sting", S15b.at + 0.1, 0.5, 2.4, 0.6, 1);                        // the brass hit at S15b
M("vl-m-weird", S17.at, S19.at + 0.05, G, 0.3, 0.3);                      // investigation weird S17-S18
M("vl-m-crowd", S19.at, S20a.at + 0.05, G, 0.2, 0.3);                     // crowd + agitated strings S19
M("vl-m-suspects", S20a.at, S24.at + 0.05, G, 0.3, 0.4);                  // suspects pulse S20a-S23b
M("vl-m-train", S24.at, S27.at, G, 1.2, 0.03);                            // railroad climax S24-S26, stops dead as the boot lands and the picture moves on
M("vl-m-end", S27.at, DUR, G, 0.6, 0.02);                                 // ending cue S27-S28, HARD cut at DUR
// ---- sfx at their on-screen moments
S("vl-smoke", 0.05, 0.5, 2.2, 0.4);                                       // frame 0: the inhale, sound from 0.0
S("vl-attic-creak", S02a.at + 0.1, 0.45, 1.6, 0.3);
S("vl-hatch", S04a.at + 0.45 * S04a.d, 0.6, 2.0, 0.3);                    // hatch lift (S04a, u 0.15-0.85)
S("vl-lamp", S04b.at + 0.25, 0.6, 3.0, 0.4);                              // lamp chimney clink + wick
S("vl-cloth-throw", S05.at + 0.26 * S05.d, 0.6, 1.5, 0.3);                // cloth swish
S("vl-sheet-slide", S06.at + 0.25, 0.6, 2.5, 0.4);                        // sheet slide (the one breath)
SL("vl-crickets", 0, S08.at + 0.2, 0.06, 0.2, 0.5);                       // crickets low in every night scene
SL("vl-crickets", S10a.at, S12.at + 0.1, 0.06, 0.4, 0.3, 1);
SL("vl-crickets", S24.at, S27.at, 0.05, 0.6, 0.3);
SL("vl-crickets", S28.at, DUR, 0.05, 0.1, 0.02);
S("vl-key-lock", word("L11", "locked") - 0.1, 0.6, 1.8, 0.3);             // key + bolt
S("vl-smoke", S11.at + 0.4, 0.4, 2.4, 0.4, 1);                            // the pipe crackle (S11)
S("vl-attic-creak", S11.at + 1.0, 0.5, 1.6, 0.3, 1);
SL("vl-m-morning", S12.at, S14.at + 0.1, 0.4, 0.3, 0.4);                  // morning bed (birds, rooster), NO music
S("vl-knock3", S13.at + 0.15, 0.7, 2.2, 0.3);                             // three knocks
S("vl-door-creak", S14.at + 0.3, 0.6, 2.4, 0.4);                          // the door swings into the hall
S("vl-boots-stairs", S16.at, 0.6, S16.d + 0.2, 0.3);                      // the marshal's boots
S("vl-drip", S17.at + 0.55 * S17.d, 0.5, 2.0, 0.3);                       // one drip from the rim
SL("vl-fly", S18.at, S19.at, 0.3, 0.3, 0.3);                              // the fly
SL("vl-crowd-outdoor", S19.at, S20a.at + 0.3, 0.3, 0.3, 0.4);
S("vl-train-whistle", S20b.at + 0.1, 0.5, 2.6, 0.5);                      // the train pulls out
S("vl-paper-push", S21.at + 0.6 * S21.d, 0.5, 2.0, 0.3);                  // he pushes the paper away
S("vl-gavel", S22.at + 0.15, 0.55, 1.4, 0.3);                             // door / gavel
S("vl-train-night", S25.at + 0.2, 0.55, S25.d - 0.2, 0.5);                // train passing
S("vl-platform-step", S26.at + 0.5 * S26.d, 0.65, 1.6, 0.3);              // the boot on the planks (u 0.5)
S("vl-house-creak", S28.at + 1.4, 0.6, 2.4, 0.4);                         // the modern ceiling creak (hatch edge darkens)
// ---- assemble: voice bus + music bus ducked by the voice (sidechain) + sfx bus -> loudnorm -> hard cut at DUR
const ks = (b) => bus[b].map((x) => x.match(/\[(a\d+)\]$/)[1]);
const mixOf = (b, out) => (ks(b).length ? `${ks(b).map((x) => `[${x}]`).join("")}amix=inputs=${ks(b).length}:normalize=0:duration=longest[${out}]` : `anullsrc=r=44100:cl=stereo,atrim=0:${DUR.toFixed(2)}[${out}]`);
const fc = [...bus.v, ...bus.m, ...bus.s, mixOf("v", "vb"), mixOf("m", "mb"), mixOf("s", "sb"), "[vb]asplit=2[vo][vsc]", "[mb][vsc]sidechaincompress=threshold=0.02:ratio=4:attack=25:release=450:makeup=1[md]", `[vo][md][sb]amix=inputs=3:normalize=0:duration=longest,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`];
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", fc.join(";"), "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("CUES", CUES.join(" | "));
console.log("mix", mixPath, "inputs", ins.length / 2, "dur", DUR, missing.length ? "MISSING: " + [...new Set(missing)].join(",") : "all sounds present");
