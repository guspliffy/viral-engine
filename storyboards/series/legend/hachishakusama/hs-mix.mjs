// The sound mix for hs-draft1: voices (times from hs.mjs) + Sol's cue sheet (SOL-MUSIC.md) + the tension map (SWIPE-REVIEW.md) + sfx.
//   node storyboards/series/legend/hachishakusama/hs-mix.mjs out/legend-hachi/mix.wav
// sfx / beds: the generated takes hs-* (assets/sfx/ai, assets/music/ai, engine/soundgen/recipes-hachi.json) when they exist, else the synthesised
// fallback out/legend-hachi/synth/<id>.wav (hs-synth.py). Exact-pitch pieces (motifs, slides, pair, creep, shakuhachi D) and her "po" are always synthesised.
// HARD DROPOUTS: 0.5 s of real silence before the TAP (everything but the voice); ALL sound out from 0.12 s before "bend" until the first salt grains
// (voice only); score + tails killed 0.5 s before L20 and kept out; 0.5 s of dead air at the statue; music out before L24; one exposed "po" after
// L24 and DIGITAL SILENCE at the hard cut 0.3 s after it.
import { readFileSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { LINE, DUR, TIMELINE, PO, CREAK, CALM2, TAP_T, BEND_T, POUR_T, DAWN_T, CUP_T, WDt as w, WEt as we } from "./hs.mjs";
const OUT = "out/legend-hachi", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const man = (d) => { const p = `assets/${d}/ai/manifest.json`; return existsSync(p) ? JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds : []; };
const MUS = man("music"), SFX = man("sfx"), missing = [], fellBack = [];
const SYN = (id) => { const p = `${OUT}/synth/${id}.wav`; if (!existsSync(p)) { missing.push(id); return null; } return p; };
const gen = (arr, dir, id, k = 0, synId = id) => { const m = arr.find((s) => s.id === id); if (m && m.files.length) return `assets/${dir}/ai/${m.files[k % m.files.length]}`; if (!fellBack.includes(id)) fellBack.push(id); return SYN(synId); };
const genOnly = (arr, dir, id, k = 0) => { const m = arr.find((s) => s.id === id); return m && m.files.length ? `assets/${dir}/ai/${m.files[k % m.files.length]}` : null; };
// levels: a cue is set by its target in dB (voice = -15 dB mean, -2 dB peak): a number = mean level of the file, { pk } = peak level
const STAT = new Map();
const stat = (file) => { if (!STAT.has(file)) { const o = spawnSync("ffmpeg", ["-v", "info", "-i", file, "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8" }).stderr; STAT.set(file, { mean: +(/mean_volume: (-?[\d.]+)/.exec(o)?.[1] ?? -20), max: +(/max_volume: (-?[\d.]+)/.exec(o)?.[1] ?? -1) }); } return STAT.get(file); };
const gn = (file, spec) => { if (!file) return 0; const q = stat(file), db = typeof spec === "number" ? spec - q.mean : spec.pk - q.max; return +(10 ** (db / 20)).toFixed(4); };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.25, fo = 0.25, duck = null) => { if (t1 - t0 < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},${duck ? `volume=${duck[1]}:enable='gte(t,${duck[0].toFixed(2)})',` : ""}afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${fo},`); };
const once = (file, t0, gain, len, fo = 0.3, fi = 0.005, pre = "") => { if (len < 0.05) return; add(file, t0, gain, `${pre}atrim=0:${len.toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${Math.min(fo, len)},`); };
const at = (id) => LINE[id].at, en = (id) => LINE[id].end, S = (id) => TIMELINE.find((s) => s.id === id).at;
for (const ln of Object.values(LINE)) {
  if (process.env.HS_NOVOICE) break;   // check mode: the score and sfx alone (silence windows)
  const g = { N: 1.0, P: 1.0, F: 0.95 }[ln.who], fl = `${OUT}/vo/${ln.id}.wav`;
  if (!ln.cuts.length) { add(fl, ln.at, g); continue; }
  let pos = 0, o = 0; const segs = [...ln.cuts.map(([a, b]) => [a, b]), [1e9, 1e9]];
  for (const [a, b] of segs) { add(fl, ln.at + o, g, `atrim=${pos}${a < 1e8 ? ":" + a : ""},asetpts=PTS-STARTPTS,`); o += (a < 1e8 ? a : 0) - pos; pos = b; }
}
// targets (dB): music about -8 dB under the voice (mean -23), the exact-pitch notes a little under their file mean because plucks are peaky
const MU = -23, BED = -26, AMB = -27;
const mus = (file, t, len, tgt, fo, fi) => once(file, t, gn(file, tgt), len, fo, fi);
const one = (id, t, tgt, len, k = 0, fo = 0.3) => { const fl = gen(SFX, "sfx", id, k, id); once(fl, t, gn(fl, tgt), len, fo); };
const lp = (id, a, b, tgt, fi = 0.3, fo = 0.3, k = 0) => { const fl = gen(SFX, "sfx", id, k, id); loop(fl, a, b, gn(fl, tgt), fi, fo); };
const lpf = (file, a, b, tgt, fi, fo) => loop(file, a, b, gn(file, tgt), fi, fo);
const thenT = w("L03", "then"), DEAD = w("L22", "stopped") - 0.35, TAPQ = TAP_T() - 0.55;   // TAPQ: the 0.5 s of real silence ends at the tap
const cello = SYN("hs-cello-d");

// ---- 0-9 s: BUILD + HOLD (SOL 0-7): near-bridge viola D4 from 0.0 leaning to Eb4, thinning to bow noise on "gone in days"; muted cello D under the name
{ const v = SYN("hs-viola-open"); once(v, 0.0, gn(v, -22), 8.0, 1.2, 0.0); }
lpf(cello, at("L02") + 0.1, at("L03") - 0.1, -25, 1.2, 0.8);
// ---- CALM 1 (9-15): cicadas + the koto house motif (slow); on "Then he heard it" everything STOPS DEAD
lp("hs-cicadas-day", at("L03") - 0.15, thenT - 0.03, -26, 0.6, 0.03);
{ const k0 = SYN("hs-koto-house-slow"), t0 = at("L03") + 0.8; once(k0, t0, gn(k0, -23), thenT - 0.03 - t0, 0.03, 0.003); }
// ---- the hat: a soft viola Eb as it appears, gone before the cup; the cup breaks ALONE
{ const v = SYN("hs-viola-eb"); once(v, S("4") + 0.05, gn(v, -22), 3.3, 1.0, 0.1); }
one("hs-cup-break", CUP_T(), { pk: -4 }, 2.8, 0, 0.6);
// ---- L06: a low string for Grandpa's fear
lpf(cello, at("L06") - 0.1, en("L06") + 0.35, -25, 0.3, 0.6);
{ const lo = genOnly(MUS, "music", "hs-low-strings"); if (lo) lpf(lo, at("L06") - 0.1, en("L06") + 0.35, -32, 0.3, 0.6); }
// ---- L07: the door slides, ONE shamisen scrape; L08 nothing but room tone ("Even if it's me." lands dry)
one("hs-shoji-slide", at("L07") - 0.1, { pk: -16 }, 2.2, 0, 0.5);
one("hs-shamisen-scrape", at("L07") + 0.2, { pk: -9 }, 2.0, 0, 0.5);
// room tone (bare): L07 -> the TAP (0.5 s real silence before it) -> then back softly until 0.12 s before "bend" (nothing after that)
const room = gen(SFX, "sfx", "hs-room-tone", 0, "hs-room-tone");
lpf(room, at("L07") - 0.1, CALM2(), -36, 0.3, 0.3);
lpf(room, CALM2(), TAPQ, -42, 0.3, 0.03);
lpf(room, TAP_T() + 0.7, BEND_T() - 0.12, -36, 0.6, 0.1);
// ---- L09: the knee creak, twice, uneven, in a CLEAN gap (the plant)
CREAK().forEach((c, i) => one("hs-knee-creak", c, { pk: -7 - 2 * i }, 1.6, i, 0.3));
// ---- CALM 2: crickets only; then a high viola creeps up; 0.5 s of REAL silence (voice only); the TAP
lp("hs-crickets", CALM2() - 0.05, TAPQ, -28, 0.6, 0.12, 1);
{ const t0 = Math.max(CALM2() + 0.7, TAPQ - 2.9), v = SYN("hs-viola-creep"); once(v, t0, gn(v, -21), TAPQ - t0, 0.05, 0.4); }
one("hs-paper-tap", TAP_T(), { pk: -4 }, 0.8, 0, 0.2);
{ const sh = SYN("hs-shaku-d"); once(sh, TAP_T() + 0.4, gn(sh, -22), 3.5, 0.8, 0.05); }
{ const sh = genOnly(MUS, "music", "hs-shakuhachi"); if (sh) once(sh, TAP_T() + 0.4, gn(sh, -34), 3.5, 0.8, 0.3); }
// ---- L11/L12: the two-note koto pickup (the house sound earns his trust); the koto ENDS on "Kenta?", the fake voice is exposed with room tone
{ const t0 = at("L12") - 1.05, k0 = SYN("hs-koto-pickup"); once(k0, t0, gn(k0, -21), we("L12", "kenta") + 0.05 - t0, 0.25, 0.003); }
// ---- L13 "expected creak... nothing" (room tone only); L14: ALL SOUND CUT from 0.12 s before "bend" until the first salt grains (voice only)
// ---- L15: salt on wood, one dry biwa scrape, then the close D/Eb pair as it blackens
one("hs-salt-grains", POUR_T(), { pk: -9 }, 3.0, 0, 0.6);
one("hs-biwa-scrape", w("L15", "watched") + 0.05, { pk: -9 }, 2.2, 0, 0.5);
{ const t0 = w("L15", "turn") - 0.1, v = SYN("hs-pair-d-eb"); once(v, t0, gn(v, -21), DAWN_T() + 0.8 - t0, 1.0, 0.3); }
// ---- CALM 3: dawn birds, the whole koto phrase for the real Grandpa, its last D rings into the van
lp("hs-birds-morning", DAWN_T() - 0.1, at("L17") - 0.15, -27, 0.4, 0.6);
one("hs-shoji-slide", DAWN_T() - 0.05, { pk: -18 }, 2.2, 1, 0.5);
{ const t0 = DAWN_T() - 0.1, k0 = SYN("hs-koto-house"); once(k0, t0, gn(k0, -21), at("L17") + 1.6 - t0, 3.0, 0.003); }
// ---- the van: the engine starts under L17, tyres under everything (0.5 s dead air at the statue), cello + bass bows, her motif in fragments
one("hs-van-start", at("L17") - 0.05, -24, 6.5, 0, 1.0);
lp("hs-tyres", at("L17") + 2.0, DEAD, -29, 2.0, 0.03);
lp("hs-tyres", DEAD + 0.5, at("L23") + 1.6, -29, 0.5, 1.4);
{ const t0 = at("L17") + 1.0, t1 = at("L20") - 0.5, bw = SYN("hs-bows"), mv = SYN("hs-motif-viola"), mc = SYN("hs-motif-cello");
  once(bw, t0, gn(bw, MU), Math.min(10, t1 - t0), 0.06, 0.5);
  const lo = genOnly(MUS, "music", "hs-low-strings", 1); if (lo) lpf(lo, t0, t1, -32, 1.0, 0.06);
  once(mv, at("L18") + 0.8, gn(mv, -24), Math.min(5.8, t1 - (at("L18") + 0.8)), 0.3, 0.05);
  once(mc, at("L19") + 0.8, gn(mc, -24), Math.min(5.8, t1 - (at("L19") + 0.8)), 0.06, 0.05); }
// ---- L20-L22: score and tails dead 0.5 s before "Kenta. Look at me." and kept out; only tyres (and the dead air at the statue)
// ---- L23: one damped rin strike, the viola slides D -> Eb into your door; music out 0.3 s before L24
one("hs-rin", at("L23") + 0.05, { pk: -10 }, 1.6, 0, 0.8);
{ const t0 = at("L23") + 0.3, v = SYN("hs-viola-glide-de"); once(v, t0, gn(v, MU), at("L24") - 0.3 - t0, 0.25, 0.4); }
// ---- her "po": uneven gaps, a little lower each time; far under the narrator at the start, through the glass beside the van, exposed at the end
for (const p of PO) {
  const file = SYN(`hs-po-${p.syl}`), r = p.rate, pre = `asetrate=${Math.round(44100 * r)},aresample=44100,` + (p.far === 1 ? "lowpass=f=1800,aecho=0.6:0.5:140:0.25," : p.far === 2 ? "highpass=f=200,lowpass=f=2600,aecho=0.7:0.5:60:0.3," : "");
  const tgt = p.last ? -16 : p.far === 1 ? -30 : p.far === 2 ? -25 : -20;
  add(file, p.t, gn(file, tgt) * p.g, `${pre}afade=t=out:st=${p.last ? (DUR - p.t - 0.03).toFixed(3) : "3"}:d=0.03,`);
}
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)},${process.env.HS_NOVOICE ? "" : "loudnorm=I=-14:TP=-1.5,"}atrim=0:${DUR.toFixed(2)},afade=t=out:st=${(DUR - 0.03).toFixed(2)}:d=0.03[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath], { maxBuffer: 1 << 26 });
console.log("mix", mixPath, "inputs", k, "dur", DUR, missing.length ? "MISSING: " + missing.join(",") : "all sounds present", fellBack.length ? "| synth fallback for: " + fellBack.join(",") : "| all generated");
