// Sound mix for The buried school bus rough draft 1: voices at LINE[id].at (bus.mjs) + own beds (assets/music/ai/bus-*) + own sfx
// (assets/sfx/ai/bus-*), the music cue column of story-v3.md implemented per shot:
//   node storyboards/series/crime/bus/bus-mix.mjs out/bus-mix.wav
// L01 fan alone 1 s, then low cello (bus-drone) under it; L02 cello + fan; L03 the fan's hum dips on "stumbled", cello CUT at the end of the line;
// L04 bus-calm guitar only (+ the engine), CUT on "brakes" (L05) + one muted low hit on "gun"; L06-L08 bus-bass (+ drone from L08), CUT on the lid
// slam (L09); then only the fans + breathing (L10-L11); the fans wind down at L12 = true silence; L13 the wood crack (bus-creak) is the sting;
// L14 nothing until "mattress", then bus-build climbing, a hit on the battery crash (L15), CUT on Mike's first strike on the wood (L16);
// L17 only digging; L18 all out except wind + one breath; L19 bus-harmonic, CUT at "reached" (L20); L21 bus-release, the first warm chord, then end.
// A missing file is skipped with a warning (printed at the end), never a crash.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, FANT } from "./bus.mjs";
const [mixPath = "out/bus-mix.wav"] = process.argv.slice(2), VO = "out/bus-voice", missing = [];
const CAT = JSON.parse(readFileSync("assets/sfx/catalog.json", "utf8")).sounds;
// sfx id ("ai/bus-fan" or "bus-fan"): the catalog first, else the picked files in assets/sfx/ai/<id>/ (the catalog may not list a fresh take yet)
// stand-ins when our own take is missing (printed at the end): the picker found no usable cut of bus-wind / bus-shovel (empty dirs)
const SFX_ALT = { "bus-wind": "ai/dr-wind", "bus-shovel": "bus-dust" }, standin = [];
const sfx = (id, k = 0, alt = true) => {
  const key = id.includes("/") ? id : `ai/${id}`, s = CAT[key];
  if (s?.files?.length) { const fs = s.files.filter((f) => existsSync(`assets/sfx/${f}`)); if (fs.length) return `assets/sfx/${fs[k % fs.length]}`; }
  const d = `assets/sfx/${key}`; let fs = [];
  try { fs = readdirSync(d).filter((f) => /\.(wav|ogg|mp3)$/.test(f)).sort(); } catch { /* none yet */ }
  if (!fs.length) { if (alt && SFX_ALT[id]) { standin.push(`${id} -> ${SFX_ALT[id]}`); return sfx(SFX_ALT[id], k, false); } missing.push(id); return null; }
  return `${d}/${fs[k % fs.length]}`;
};
const musFile = (id, k) => { const d = `assets/music/ai/${id}`; for (const ext of ["ogg", "wav"]) { const f = `${d}/${id}-0${(k % 9) + 1}.${ext}`; if (existsSync(f)) return f; } for (const ext of ["ogg", "wav"]) { const f = `${d}/${id}-01.${ext}`; if (existsSync(f)) return f; } return null; };
const mus = (id, k = 0) => { const f = musFile(id, k); if (!f) missing.push(id); return f; };
const ins = [], f = [];
// extra = filters on the file before gain/delay; vol = an ffmpeg volume expression of the segment time t (0 = file start), eval per frame
const add = (file, t0, gain, extra = "", vol = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}${vol ? `volume='${vol}':eval=frame,` : ""}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.3, fo = 0.3, vol = "", pre = "") => { if (!file || t1 - t0 < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${fo},${pre}`, vol); };
const at = (id) => LINE[id].at, end = (id) => LINE[id].end, nw = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const w = (id, p, k = 0, e = false) => { let xs = LINE[id].words.filter((q) => nw(q[0]) === p); if (xs.length <= k) xs = LINE[id].words.filter((q) => nw(q[0]).startsWith(p)); return xs.length > k ? LINE[id].at + xs[k][e ? 2 : 1] : (missing.push(`word ${id}:${p}`), LINE[id].at); };
const M = (id, a, b, g, fi, fo, k = 0, vol = "") => loop(mus(id, k), a, b, g, fi, fo, vol);
const S = (id, t0, g, extra = "", k = 0) => add(sfx(id, k), t0, g, extra);
const SL = (id, a, b, g, fi = 0.5, fo = 0.5, k = 0, vol = "", pre = "") => loop(sfx(id, k), a, b, g, fi, fo, vol, pre);
const CUT = (secs, fo = 0.3) => `atrim=0:${secs},afade=t=out:st=${Math.max(0, secs - fo).toFixed(2)}:d=${fo},`;

for (const ln of Object.values(LINE)) add(`${VO}/${ln.id}.wav`, ln.at, 1.0);   // voices always on top

const lidT = w("L09", "lid"), brakes = w("L05", "brakes") - 0.05, wood = w("L16", "wood"), reached = w("L20", "reached"), shifted = w("L15", "hatch")   /* the lid moves on "hatch" (bus.mjs S15) */;
const mattress = w("L14", "mattress") - 0.1;

// ---- music (beds about -18 dB under the voice)
M("bus-drone", 1.0, end("L03"), 0.3, 0.9, 0.12, 0);                                          // cello enters after the fan's 1 s alone, CUT at the end of L03
M("bus-calm", at("L04") - 0.05, brakes, 0.3, 0.25, 0.08, 0);                                  // guitar only, breathes; CUT on the brake
M("bus-bass", at("L06") - 0.1, lidT, 0.28, 0.5, 0.1, 0);                                      // the van ride, holds; CUT on the lid slam
M("bus-drone", at("L08") - 0.1, lidT, 0.18, 0.6, 0.1, 1);                                     // + a low drone (L08)
M("bus-build", mattress, wood, 1.0, 0.3, 0.06, 0, `0.2+0.2*clip(t/${(wood - mattress).toFixed(2)},0,1)`);   // unscored until "mattress", then climbs; CUT on the first strike
M("bus-harmonic", at("L19") - 0.05, reached, 0.25, 0.6, 0.12, 0);                             // a thin harmonic, CUT as he reaches
M("bus-release", at("L21") - 0.15, DUR, 0.42, 0.02, 0.45, 0);                                 // the first warm chord at the last shot, then the end

// ---- sound
// the fan: alone 1 s, under the cello; its hum dips on "stumbled"; out at the cut to the bus
const dipA = FANT.stumble - 0.05;
SL("bus-fan", 0, at("L04") - 0.1, 0.4, 0.05, 0.1, 0, `1-0.8*sin(PI*clip((t-${dipA.toFixed(2)})/0.85,0,1))`);
SL("bus-dust", 0.3, at("L02") + 0.5, 0.16, 0.2, 0.6, 0);                                       // frame 0: dirt trickles through the seam
// calm 1 + the brake
SL("bus-bus", at("L04") - 0.15, brakes, 0.2, 0.4, 0.08, 0);
S("bus-brake", brakes - 0.05, 0.6);
S("bus-thud", w("L05", "gun") - 0.02, 1.1, `lowpass=f=170,${CUT(1.2, 0.8)}`);                // one muted low hit on "gun" (READ: bus-thud low-passed = the bass drum)
// the vans, the night
SL("bus-van", at("L06") - 0.1, w("L07", "doors") + 0.2, 0.25, 0.4, 0.3, 0);
SL("bus-night", w("L07", "doors"), lidT, 0.15, 0.6, 0.1, 0);
// the lid slam, the batteries, the dirt; from here only the fans + the breathing
S("bus-lid", lidT, 0.85);
S("bus-thud", lidT + 0.45, 0.7);
S("bus-shovel", lidT + 0.85, 0.4, CUT(2.4, 0.8), 0);
SL("bus-fan", lidT + 1.0, FANT.stop, 0.38, 0.8, 0.05, 1);
SL("bus-breath", lidT + 1.0, FANT.stop - 0.05, 0.34, 1.0, 0.1, 0);
S("bus-fanstop", FANT.stop, 0.5, CUT(1.2, 0.7), 0);                                            // the fans wind down on "the fans", then true silence
// the turn: the wood crack is the sting, no music
S("bus-creak", at("L13") + 0.05, 0.95, CUT(3.8, 1.4), 0);
S("bus-dust", at("L13") + 0.4, 0.16, CUT(2.6, 1.0), 1);
// the build's hit on the battery crash, Mike's first strike on the wood
S("bus-crash", shifted + 0.5, 0.95, "", 0);
S("bus-thud", shifted + 0.5, 0.6, "", 1);
S("bus-wood", wood, 0.9, "", 0);
// only digging under L17
SL("bus-dig", at("L17") - 0.1, end("L17") + 0.4, 0.5, 0.1, 0.3, 0);
// the send moment: all out except air + one breath
SL("bus-wind", at("L18") - 0.05, at("L21") - 0.1, 0.3, 0.4, 0.3, 0);
S("bus-breath", w("L18", "light") + 0.1, 0.4, CUT(1.8, 0.8) + "afade=t=in:d=0.3,", 1);

const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("mix", mixPath, "inputs", k, "dur", DUR, standin.length ? "STAND-INS: " + [...new Set(standin)].join(", ") + ". " : "", missing.length ? "MISSING (skipped): " + [...new Set(missing)].join(",") : standin.length ? "" : "all own sounds present");
