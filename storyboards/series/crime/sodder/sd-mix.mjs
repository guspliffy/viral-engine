// Sound mix for The Sodder children rough draft 1: voices at LINE[id].at (sodder.mjs) + own beds (assets/music/ai/sd-*) + sfx (ai/sd-*).
//   node storyboards/series/crime/sodder/sd-mix.mjs out/sd-mix.wav
// Implements the "Music map" of SHOTS.md row by row (cue times are printed with the CUES line at the end). NO hum / drone / pedal anywhere
// (Jonny dislikes hum): neither our own ids nor any stand-in may match them (guard in sfx() / mus()).
// Silence is a tool: L10-L11 only the clock ticks (stop dead on the roof bang), L12 nothing, the rescue music cuts dead on "gone" (L15),
// the dawn cello + wind stop dead at L20, L25 paper only, the carol's two notes stop dead at DUR.
// Voice M (L23) is mixed like every narrator line (gain 1.0).
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, TIMELINE } from "./sodder.mjs";
const [mixPath = "out/sd-mix.wav"] = process.argv.slice(2), VO = "out/sd-voice", missing = [], standin = [], CUES = [];
const CAT = JSON.parse(readFileSync("assets/sfx/catalog.json", "utf8")).sounds;
const BAD = /hum|drone|pedal/i;   // never used, own or stand-in
// library stand-ins when our own take is missing (printed at the end)
const SFX_ALT = { "ai/sd-ring": "kenney/impact-bell-heavy", "ai/sd-party": "ai/men-laugh", "ai/sd-clock": "ai/clock-tick", "ai/sd-roof": "ai/golem-attic-thud", "ai/sd-crackle": "ai/house-fire", "ai/sd-grind": "kenney/engine-circular", "ai/sd-glass": "ai/glass-smash", "ai/sd-ice": "kenney/impact-wood-heavy", "ai/sd-wind": "ai/winter-wind", "ai/sd-paper": "ai/wa-paper" };
const MUS_ALT = { "sd-fire": "cl-strings", "sd-carol": "cl-koto", "sd-pizz": "cl-pulse", "sd-hit": "cl-hit", "sd-rescue": "hk-climb", "sd-dawn": "cl-cello", "sd-brass": "wa-creep", "sd-carol-minor": "wa-letter", "sd-violin": "cl-high" };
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

for (const ln of Object.values(LINE)) add(`${VO}/${ln.id}.wav`, ln.at, 1.0);   // voices on top (N and M, same gain)
const ringT = w("L06", "rang") - 0.05, hitT = w("L11", "hit") - 0.05, goneT = w("L15", "gone"), frozenT = w("L18", "frozen"), neverT = w("L27", "never") - 0.05;

// ---- L01-L03 hook: tremolo strings rising (two more layers join on L02 / L03) + the fire crackle bed; timpani roll on L03
M("sd-fire", 0, at("L04") - 0.05, 0.3, 0.2, 0.3);
M("sd-fire", at("L02") - 0.1, at("L04") - 0.05, 0.12, 0.8, 0.3, 1);
MS("sd-hit", at("L03") - 0.05, 0.22, end("L03") - at("L03") + 0.2, 0.5);           // READ: sd-hit (horns + timpani) quiet, as the L03 timpani roll
SL("ai/sd-crackle", 0, at("L04") + 0.15, 0.3, 0.2, 0.6);
// ---- L04-L05: the warm celesta lullaby (Christmas), CUT DEAD on the first ring of the phone
M("sd-carol", at("L04") - 0.1, ringT, 0.3, 0.5, 0.04);
// ---- L06: the ring (the bell shakes)
S("ai/sd-ring", ringT, 0.6, at("L07") - ringT + 0.1, 0.3);
// ---- L07: soft pizzicato under the call, the party through the line from "Behind her"; L08: the pizzicato goes on, step by step
M("sd-pizz", at("L07") - 0.1, end("L08") + 0.2, 0.22, 0.4, 0.4);
S("ai/sd-party", w("L07", "behind") - 0.15, 0.4, end("L07") - w("L07", "behind") + 0.5, 0.5);
// ---- L09: one held strings note
MS("sd-violin", at("L09") - 0.1, 0.22, end("L09") - at("L09") + 0.5, 0.5);    // READ: the held note of L09 = sd-violin at low gain (the map names no id)
// ---- L10-L11 CALM: silence + the clock tick (one tick every 0.6 s), stops dead on the roof bang
for (let t = at("L10") - 0.1, i = 0; t < hitT - 0.2; t += 0.6, i++) S("ai/sd-clock", t, 0.4, 0.5, 0.1, i);
// ---- L11: the bang + the roll on "hit", no music; L12: silence (the roll is gone before L12)
S("ai/sd-roof", hitT, 0.7, Math.max(1.5, at("L12") - hitT), 0.4);
// ---- L13: horns + timpani on "She woke to smoke"
MS("sd-hit", at("L13") - 0.05, 0.5, 3.0, 0.7);
SL("ai/sd-crackle", at("L13") + 0.4, end("L18") + 0.4, 0.3, 1.0, 0.8);          // the crackle bed under every burning shot (L13 smoke -> L18 outside)
// ---- L14-L18: fast orchestral tremolo + horns climbing, dead on "gone" (L15), back on L16, dead on the ice knock
M("sd-rescue", at("L14"), goneT, 0.3, 0.2, 0.04);
M("sd-rescue", at("L16") - 0.05, frozenT, 0.3, 0.1, 0.04, 1);
S("ai/sd-grind", w("L16", "neither") - 0.1, 0.55, end("L16") - w("L16", "neither") + 0.3, 0.3);
S("ai/sd-glass", w("L17", "smashed"), 0.6, 1.8, 0.3);
S("ai/sd-ice", frozenT, 0.7, 1.5, 0.3);
// ---- L19: the dawn cello + the cold wind (arrive with the picture, 0.5 s before the voice), both stop dead as L20 begins
M("sd-dawn", sAt("S19").at, at("L20"), 0.3, 0.8, 0.04);
SL("ai/sd-wind", sAt("S19").at, at("L20"), 0.3, 0.8, 0.04);
// ---- L21: pizzicato again, faster
M("sd-pizz", at("L21") - 0.1, end("L21") + 0.2, 0.26, 0.2, 0.3, 1, 1.25);
// ---- L22-L23: low minor brass
M("sd-brass", at("L22") - 0.1, end("L23") + 0.3, 0.3, 0.4, 0.6);
// ---- L24: the carol slow in minor, the fire crackle again under the burning house
M("sd-carol-minor", at("L24") - 0.1, end("L24") + 0.3, 0.28, 0.4, 0.5);
SL("ai/sd-crackle", sAt("S24").at, end("L24") + 0.2, 0.16, 0.6, 0.6, 1);
// ---- L25: paper only (the envelope, the photo sliding out)
S("ai/sd-paper", w("L25", "envelope") - 0.2, 0.5, 2.2, 0.3);
S("ai/sd-paper", w("L25", "photo") - 0.1, 0.4, 1.6, 0.3, 1);
// ---- L26: one held violin note
MS("sd-violin", at("L26") - 0.1, 0.3, end("L26") - at("L26") + 0.6, 0.6, 1);
// ---- L27: the first two notes of the carol from the match cut on "never", stop dead at DUR
MS("sd-carol", DUR - 0.9, 0.32, 0.9, 0.05);   // director: the carol notes now land on the S27m match cut (after L27, Sol r2 R1-23)
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("CUES", JSON.stringify({ carolCutOnRing: +ringT.toFixed(2), roofHit: +hitT.toFixed(2), rescueDeadOnGone: +goneT.toFixed(2), iceKnock: +frozenT.toFixed(2), dawnCelloStopsAtL20: +at("L20").toFixed(2), carolNotes: [+(DUR - 0.9).toFixed(2), DUR], dead: DUR }));
console.log("mix", mixPath, "inputs", k, "dur", DUR, standin.length ? "STAND-INS: " + [...new Set(standin)].join(", ") : "all own sounds present", missing.length ? "MISSING: " + [...new Set(missing)].join(",") : "");
