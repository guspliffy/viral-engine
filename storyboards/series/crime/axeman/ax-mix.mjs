// Sound mix for The Axeman of New Orleans rough draft 1: voices at LINE[id].at (axeman.mjs) + own beds (assets/music/ai/ax-*) + sfx (ai/ax-*).
//   node storyboards/series/crime/axeman/ax-mix.mjs out/ax-mix.wav
// Implements the "Music map" of SHOTS.md row by row (cue times are printed with the CUES line at the end). NO hum / drone / pedal anywhere
// (Jonny dislikes hum): neither our own ids nor any stand-in may match them (guard in sfx() / mus()).
// Silence is a tool: L10-L11 only the clock ticks (stop dead on the roof bang), L12 nothing, the rescue music cuts dead on "gone" (L15),
// the dawn cello + wind stop dead at L20, L25 paper only, the carol's two notes stop dead at DUR.
// Voice M (L23) is mixed like every narrator line (gain 1.0).
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, TIMELINE } from "./axeman.mjs";
const [mixPath = "out/ax-mix.wav"] = process.argv.slice(2), VO = "out/ax-voice", missing = [], standin = [], CUES = [];
const CAT = JSON.parse(readFileSync("assets/sfx/catalog.json", "utf8")).sounds;
const BAD = /hum|drone|pedal/i;   // never used, own or stand-in
// library stand-ins when our own take is missing (printed at the end)
const SFX_ALT = { "ai/ax-newsboys": "ai/village-rush" };   // READ: no own newsboys take in the catalog -> library crowd rush as the stand-in
const MUS_ALT = {};
const sfx = (id, k = 0) => { let s = CAT[id]; if (!s?.files?.length) { standin.push(`${id} -> ${SFX_ALT[id] || "none"}`); s = CAT[SFX_ALT[id]]; id = SFX_ALT[id] || id; } if (!s?.files?.length || BAD.test(id)) { missing.push(id); return null; } return `assets/sfx/${s.files[k % s.files.length]}`; };
const musFile = (id, k) => { const d = `assets/music/ai/${id}`, f = `${d}/${id}-0${(k % 9) + 1}.ogg`; return existsSync(f) ? f : existsSync(`${d}/${id}-01.ogg`) ? `${d}/${id}-01.ogg` : null; };
const mus = (id, k = 0) => { let f = musFile(id, k); if (!f && MUS_ALT[id]) { standin.push(`${id} -> ${MUS_ALT[id]}`); if (!BAD.test(MUS_ALT[id])) f = musFile(MUS_ALT[id], k); } if (!f) missing.push(id); return f; };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; if (!Number.isFinite(t0)) console.log("NaN t0", file, extra.slice(0, 40)); ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.3, fo = 0.3, rate = 1, fx = "") => { if (!file || t1 - t0 < 0.1) return; add(file, t0, gain, `${rate !== 1 ? `atempo=${rate},` : ""}aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${Math.max(0.005, fo)},${fx}`); };
const one = (file, t0, gain, len, fo = 0.3) => { if (!file || len < 0.1) return; add(file, t0, gain, `atrim=0:${len.toFixed(2)},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},`); };
const at = (id) => LINE[id].at, end = (id) => LINE[id].end, nw = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const w = (id, p, k = 0, e = false) => { let xs = LINE[id].words.filter((q) => nw(q[0]) === p); if (xs.length <= k) xs = LINE[id].words.filter((q) => nw(q[0]).startsWith(p)); return xs.length > k ? LINE[id].at + xs[k][e ? 2 : 1] : (missing.push(`word ${id}:${p}`), LINE[id].at); };
const sAt = (id) => { const s = TIMELINE.find((q) => q.id === id); return { ...s, d: s.end - s.at }; };
const M = (id, a, b, g, fi, fo, k = 0, rate = 1, fx = "") => { CUES.push(`${id} ${a.toFixed(2)}-${b.toFixed(2)}`); loop(mus(id, k), a, b, g, fi, fo, rate, fx); };       // a music bed
const MS = (id, t0, g, len, fo = 0.3, k = 0) => { CUES.push(`${id} ${t0.toFixed(2)}+${len.toFixed(2)}`); one(mus(id, k), t0, g, len, fo); };           // a music sting / one-shot
const S = (id, t0, g, len = 4, fo = 0.2, k = 0) => one(sfx(id, k), t0, g, len, fo);
const SL = (id, a, b, g, fi = 0.6, fo = 0.6, k = 0, fx = "") => loop(sfx(id, k), a, b, g, fi, fo, 1, fx);

for (const ln of Object.values(LINE)) add(`${VO}/${ln.id}.wav`, ln.at, 1.0);   // voices on top (N and M, same gain)

const theirsE = w("L03", "theirs", 0, true), boltT = w("L02", "bolt") - 0.05, nobodyT = w("L19", "nobody") - 0.05, hellT = w("L11", "hell") - 0.05, letterT = w("L10", "letter") - 0.05, ranT = w("L21", "ran") - 0.05;
const deadL18 = at("L18") - 0.2;   // jazz + clock cut dead 0.2 s before "Twelve"

// ---- L01-L05 hook: dread bed from 0, pizzicato joins at L02; the blade punches at 0.30 / 0.85, the panel falls at 1.2, the bolt on "bolt"
M("ax-dread", 0, theirsE, 0.3, 0.2, 0.05);
M("ax-pizz", at("L02"), theirsE, 0.15, 0.3, 0.05);
S("ai/ax-chisel", 0.30, 0.7, 1.2, 0.2, 0);
S("ai/ax-chisel", 0.85, 0.6, 1.0, 0.2, 1);
S("ai/ax-panel", 1.2, 0.7, 1.6, 0.3);
S("ai/ax-bolt", boltT, 0.7, 1.2, 0.3);
// ---- L03 "theirs": the hook creak + the hit sting, then 0.4 s of ONLY the hook creak (beds are dead from the end of "theirs")
S("ai/ax-hook", w("L03", "theirs") - 0.1, 0.6, 1.4, 0.3);
MS("ax-hit", w("L03", "theirs") - 0.05, 0.3, 0.9, 0.3);
// READ: "then 0.4 s of only the hook creak" = dread + pizzicato stay dead for 0.4 s after "theirs", then the dread bed comes back under L04-L05
M("ax-dread", theirsE + 0.4, end("L05") + 0.15, 0.28, 0.4, 0.3, 1);
// ---- L04: one creaking step; the night very low under the bedroom shots L04-L06
S("ai/ax-creak", at("L04"), 0.5, 1.5, 0.3, 0);
SL("ai/ax-night", at("L04"), end("L06"), 0.12, 0.6, 0.04);
// ---- L06: brass swell under "Someone was standing over his bed", CUT DEAD at the end of L06
M("ax-brass", w("L06", "someone") - 0.15, end("L06"), 0.35, 1.4, 0.03);
// ---- L07 cello; L08 silence + one creak
M("ax-cello", at("L07") - 0.1, end("L07") + 0.1, 0.3, 0.4, 0.3);
S("ai/ax-creak", at("L08") + 0.6, 0.5, 1.5, 0.3, 1);
// ---- L09: quiet violin + clock ticks; a creak where his head snaps up (~70 % into the line)
M("ax-violin", at("L09") - 0.1, end("L09") + 0.2, 0.18, 0.4, 0.4);
for (let t = at("L09") - 0.1, i = 0; t < end("L09"); t += 0.6, i++) S("ai/ax-clock", t, 0.3, 0.5, 0.1, i);
S("ai/ax-creak", at("L09") + 0.7 * LINE.L09.len, 0.6, 1.5, 0.3, 2);
// ---- L10: music out, the envelope on "letter"; L11: the bell on "Hell"
S("ai/ax-envelope", letterT, 0.6, 1.5, 0.3);
S("ai/ax-bell", hellT, 0.6, 3.0, 0.8);
// ---- L12-L14: the celesta waltz under the letter voice, the climb joins from L13, the newsboys low under S13, the hit at the end of L14
M("ax-celesta", at("L12") - 0.1, end("L14") + 0.1, 0.25, 0.4, 0.05);
M("ax-climb", at("L13") - 0.1, end("L14") + 0.1, 0.25, 0.5, 0.05);
SL("ai/ax-newsboys", sAt("S13").at, sAt("S14").at + 0.3, 0.15, 0.4, 0.5);
MS("ax-hit", end("L14") - 0.15, 0.4, 1.5, 0.5);
// ---- L15-L16: the jazz LOUD (release): 0.45 until the narrator comes in, ducked to 0.3 under him
{ const j0 = at("L15") - 0.35; M("ax-jazz", j0, end("L16") + 0.1, 0.3, 0.1, 0.1, 0, 1, `volume='if(lt(t,${(at("L15") - j0 + 0.1).toFixed(2)}),1.5,1)':eval=frame,`); }
// ---- L17: the jazz goes muffled (lowpass ~700 Hz, -10 dB) + the clock ticks; both cut dead 0.2 s before "Twelve"
M("ax-jazz", at("L17") - 0.1, deadL18, 0.095, 0.15, 0.03, 1, 1, "lowpass=f=700,");
for (let t = at("L17") - 0.1, i = 0; t < deadL18 - 0.1; t += 0.6, i++) S("ai/ax-clock", t, 0.35, 0.5, 0.05, i + 3);
// ---- L18 + the gap after it: TOTAL silence (nothing is added between deadL18 and "Nobody")
// ---- L19: the jazz crashes back on "Nobody" for ~1.2 s, then the dawn fades in under the rest of L19
MS("ax-jazz", nobodyT, 0.5, 1.2, 0.4);
M("ax-dawn", nobodyT + 1.0, at("L20") - 0.03, 0.3, 1.2, 0.03);
// ---- L20: everything cut dead at the start of L20; pizzicato. L21: brass + the door on "ran"
M("ax-pizz", at("L20"), end("L20") + 0.1, 0.22, 0.2, 0.3, 1);
M("ax-brass", at("L21") - 0.1, end("L21") + 0.2, 0.3, 0.3, 0.5, 1);
S("ai/ax-door", ranT, 0.7, 1.6, 0.3);
// ---- L22: the cello, fading
M("ax-cello", at("L22") - 0.1, at("L23") + 0.1, 0.3, 0.4, 1.4, 1);
// ---- L23: the crackle + the jazz lowpassed like a gramophone from the start of L23 to DUR, hard stop at DUR
SL("ai/ax-crackle", at("L23"), DUR, 0.2, 0.3, 0.02);
M("ax-jazz", at("L23"), DUR, 0.2, 0.4, 0.02, 1, 1, "highpass=f=250,lowpass=f=2800,");
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("CUES", JSON.stringify({ bladeHits: [0.3, 0.85], panel: 1.2, bolt: +boltT.toFixed(2), theirsEnd: +theirsE.toFixed(2), brassDeadAtEndL06: +end("L06").toFixed(2), letter: +letterT.toFixed(2), hell: +hellT.toFixed(2), silenceFrom: +deadL18.toFixed(2), jazzCrash: +nobodyT.toFixed(2), allDeadAtL20: +at("L20").toFixed(2), door: +ranT.toFixed(2), gramophone: [+at("L23").toFixed(2), DUR], dead: DUR }));
console.log("mix", mixPath, "inputs", k, "dur", DUR, standin.length ? "STAND-INS: " + [...new Set(standin)].join(", ") : "all own sounds present", missing.length ? "MISSING: " + [...new Set(missing)].join(",") : "");
