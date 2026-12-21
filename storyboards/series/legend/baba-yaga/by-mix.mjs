// The sound mix for by-draft1: voices (times from by.mjs) + Sol's cue sheet (SOL-MUSIC.md) + sfx.
//   node storyboards/series/legend/baba-yaga/by-mix.mjs out/legend-yaga/mix.wav
// music: assets/music/ai (by-*, recipes-yaga.json), sfx: assets/sfx/ai (new Baba Yaga sounds + snuff, ignite, heartbeat, step-grass, winter-wind, wood-door-creak, sack-bulge, iron-slam).
// HARD DROPOUTS (Sol): score out at the candle snuff (one breath) through the doll's whisper until "Go"; out 0.5 s at the first visible fingers (shot 16);
// out from Vasilisa's glance through "I eat the curious ones"; out 0.4 s before the last line "I'm not asking"; hard cut on the last word.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, WDt as w, WEt as we, TIMELINE } from "./by.mjs";
const OUT = "out/legend-yaga", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const man = (d) => JSON.parse(readFileSync(`assets/${d}/ai/manifest.json`, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("music"), SFX = man("sfx"), missing = [];
const find = (arr, dir, id, k = 0) => {
  const m = arr.find((s) => s.id === id);
  if (m && m.files.length) return `assets/${dir}/ai/${m.files[k % m.files.length]}`;
  const d = `${OUT}/sg-raw/${id}`;   // not picked yet: the first raw take (a whole generated take, trimmed by the caller)
  if (existsSync(d)) { const fl = readdirSync(d).filter((x) => x.endsWith(".wav")).sort(); if (fl.length) return `${d}/${fl[k % fl.length]}`; }
  if (!missing.includes(id)) missing.push(id); return null; };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.25, fo = 0.25) => { if (t1 - t0 < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${fo},`); };
const at = (id) => LINE[id].at, en = (id) => LINE[id].end, sh = (id) => TIMELINE.find((s) => s.id === id).at;
for (const ln of Object.values(LINE)) {
  const g = { N: 1.0, Y: 1.0, V: 1.0, S: 1.0, D: 1.25, K: 1.1 }[ln.who], fl = `${OUT}/vo/${ln.id}.wav`;
  if (!ln.cuts.length) { add(fl, ln.at, g); continue; }
  let pos = 0, o = 0; const segs = [...ln.cuts.map(([a, b]) => [a, b]), [1e9, 1e9]];
  for (const [a, b] of segs) { add(fl, ln.at + o, g, `atrim=${pos}${a < 1e8 ? ":" + a : ""},asetpts=PTS-STARTPTS,`); o += (a < 1e8 ? a : 0) - pos; pos = b; }
}
// ---- music, ~-7 dB under the voice; every dropout is a short fade so no reverb tail survives it
const M = (id, a, b, g, fi, fo, k = 0) => loop(find(MUS, "music", id, k), a, b, g, fi, fo);
const G = 0.5;
const SNUFF = w("L05", "snuffed") + 0.3, FIRST_FINGERS = sh("16") + 0.15, GLANCE = sh("19a") + 0.3;
M("by-open", 0, en("L03") + 0.2, G, 0.02, 0.6);                                    // domra D3 on frame 0, viola D4 -> Eb under the lock, cello under "Baba Yaga"
M("by-lull", at("L04") - 0.05, SNUFF, G * 0.9, 0.3, 0.05, 0);                      // gusli warmth, CUT at the candle snuff (one breath)
M("by-lull", we("L08", "go") - 0.05, w("L09", "red") + 0.2, G, 0.05, 1.4, 1);      // the lullaby once, just after "Go", ringing into the forest
M("by-ride", w("L09", "white") - 0.1, en("L09") + 0.2, G * 0.8, 0.1, 0.3);         // pedal under the three passes
M("by-hut", at("L10") - 0.1, en("L11") + 0.2, G, 0.15, 0.4);                       // black rider's Eb held across the cut to the first lit skull, thin under the threat
M("by-work", at("L12") - 0.05, FIRST_FINGERS - 0.1, G * 0.8, 0.3, 0.05);           // sparse gusli under the doll's work; the dry clap; killed before the first fingers
M("by-hands", FIRST_FINGERS + 0.55, FIRST_FINGERS + 3.0, G * 0.9, 0.02, 0.3, 0);   // 0.5 s of nothing, then the hands' domra figure as they lift the sack
M("by-hands", at("L15") + 0.3, at("L15") + 2.8, G * 0.7, 0.02, 0.4, 1);            // once per later approach, drier
M("by-ask", at("L16") - 0.05, GLANCE - 0.05, G * 0.9, 0.05, 0.04);                 // domra Eb into held viola Eb under the riders' names; out on the glance
M("by-bless", en("L22") - 0.9, at("L23") - 0.08, G * 0.7, 0.2, 0.05);               // soft gusli after "blessing"; "Out!" exposed
M("by-bless", at("L24") - 0.05, en("L24") + 0.3, G * 0.7, 0.05, 0.4, 1);           // low cello D-Eb as the skull changes hands
M("by-skull", at("L25") - 0.05, en("L26") - 0.2, G * 0.95, 0.15, 0.25);            // viola broken motif after the skull speaks; Eb against cello D
M("by-kitchen", at("L28") + 1.2, w("L29", "i'm") - 0.4, G * 0.7, 0.6, 0.12);       // muted domra once under the cleaning; out ~0.4 s before "I'm not asking"
// ---- sfx
const one = (id, t, g = 0.8, len = 3, k = 0) => add(find(SFX, "sfx", id, k), t, g, `atrim=0:${len},afade=t=out:st=${Math.max(0, len - 0.3)}:d=0.3,`);
const lp = (id, a, b, g, fi = 0.4, fo = 0.4, k = 0) => loop(find(SFX, "sfx", id, k), a, b, g, fi, fo);
// 1-3 the gate
one("wood-door-creak", 0.25, 0.4, 1.6); one("low-breath", 1.3, 0.5, 2.0);
one("teeth-snap", w("L02", "eats"), 0.9, 0.8);
one("hut-groan", at("L03") - 0.1, 0.7, 2.6); one("wood-door-creak", w("L03", "baba") - 0.1, 0.45, 1.4, 1);
// 4-6 the house
one("snuff", w("L04", "fire") + 0.1, 0.55, 1.0);
one("snuff", SNUFF, 0.8, 1.2);
// 8-10 the riders: hoof strikes per pass (loud in the middle of the pass), wind under the white one
const pass = (a, b, g0) => { for (let t = a, i = 0; t < b; t += 0.23, i++) { const mid = 1 - Math.abs((t - a) / (b - a) - 0.5) * 1.4; one("hooves-gallop", t, g0 * Math.max(0.25, mid), 0.5, i); } };
const t8 = sh("8"), t9 = sh("9"), t10 = sh("10");
lp("winter-wind", t8, t9 + 0.4, 0.35, 0.3, 0.5);
pass(t8 + 0.2, t9 - 0.1, 0.9); pass(t9 + 0.1, t10 - 0.1, 0.9); pass(t10 + 0.1, en("L09") - 0.4, 0.9);
// 11-13 the yard wakes
for (let i = 0; i < 6; i++) one("ignite", w("L10", "skulls") + 0.25 + i * 0.3, 0.35 - i * 0.02, 0.8, i);
one("knuckle-crack", w("L10", "bolts") + 0.15, 0.8, 1.6);
one("wooden-gate", w("L10", "lock") - 0.05, 0.55, 1.4);
lp("winter-wind", sh("13a"), at("L11") + 1.6, 0.4, 0.3, 0.5, 1);
one("mortar-thud", sh("13a") + 1.45, 1.0, 1.4);
// 14-15 the doll sifts; Baba Yaga claps
lp("sieve-shush", w("L12", "doll") - 0.1, en("L12"), 0.55, 0.3, 0.4);
one("bony-clap", w("L13", "take") - 0.05, 1.0, 1.2);
// 16-17 the hands
one("dry-rustle", FIRST_FINGERS - 0.2, 0.75, 3.2);
one("dry-rustle", at("L15") + 0.1, 0.8, 3.0, 1);
// 19-20 heartbeat-like drum under her silence
lp("heartbeat", at("L19") + 0.3, en("L20") - 0.2, 0.7, 0.5, 0.5);
// 22-26 the shriek, the skull's burning hum
one("witch-shriek", at("L23") + 0.02, 0.9, 1.8); one("door-slam", en("L23") - 0.25, 0.9, 1.4);
lp("skull-hum", at("L24") + 1.0, at("L25") - 0.1, 0.4, 0.8, 0.2);
for (let i = 0; i < 4; i++) one("step-grass", sh("24") + 0.15 + i * 0.55, 0.5, 0.5, i);
lp("skull-hum", at("L25") - 0.1, en("L26"), 0.55, 0.3, 0.5, 0); lp("skull-hum", w("L26", "followed") - 0.2, en("L26") - 0.05, 0.4, 1.4, 0.1);
// 27 dawn room tone, birds far away (no score)
lp("birds-dawn", en("L26") + 0.05, en("L27") + 0.3, 0.4, 0.3, 0.6);
// 28-29 today
one("fridge-hum", at("L28") - 0.4, 0.6, 3.0); lp("window-rain", at("L28") + 1.0, DUR, 0.3, 1.0, 0.05);
lp("broom-sweep", at("L29") - 0.4, DUR, 0.45, 0.3, 0.05); one("plates-clink", w("L29", "pairs"), 0.4, 2.5);
const k = ins.length / 2;
// the last word is a HARD CUT: trim at DUR, no fade; loudnorm only measures
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("mix", mixPath, "inputs", k, missing.length ? "MISSING: " + missing.join(",") : "all sounds present");
