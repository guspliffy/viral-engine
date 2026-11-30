// The sound mix for co-draft1: voices (times from co.mjs) + an ORCHESTRAL score + sfx + ambient. Silence is part of it.
//   python3 storyboards/series/legend/el-coco/co-synth.py out/legend-coco/synth
//   node storyboards/series/legend/el-coco/co-mix.mjs out/legend-coco/mix.wav
// Jonny 30 Nov (every line was a complaint on earlier drafts): orchestral only (Spanish guitar lullaby for the calm beats; strings, pizzicato and
// timpani for tension); NO synth drone, NO electric or room hum, no held drone notes; the HELD MOMENT (beat 13) is a FULL STOP: every cue is cut
// 40 ms before it and nothing but silence plays until "heart" in L10. The hall voice L14 is the real Abuela in another room (lowpass + a small
// echo); the film ends HARD on her glint (beat 20, no tail): the last cue is a tremolo crescendo + timpani roll, then digital silence.
// Sounds: a generated take (assets/sfx/ai, assets/music/ai, recipes-coco.json) when it exists, else a library file, else out/legend-coco/synth/<id>.wav.
import { readFileSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { LINE, DUR, BEAT, TIMELINE, TAPS, CAT_LAND, CAT_BOLT, SHUTTER_OPEN, BLOW_T, HEAD_LIFT, TORCH_OFF, HEART, SHUTTER_CLOSE, WALK, DOOR_T, WDt as w } from "./co.mjs";
const OUT = "out/legend-coco", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const man = (d) => { const p = `assets/${d}/ai/manifest.json`; return existsSync(p) ? JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds : []; };
const MUS = man("music"), SFX = man("sfx"), missing = [], used = {};
const SYN = (id) => { const p = `${OUT}/synth/${id}.wav`; if (!existsSync(p)) { missing.push(id); return null; } return p; };
// a generated take (id) -> a library file (lib) -> the synthesised fallback (syn)
const pick = (arr, dir, id, syn, lib = null, k = 0) => { const m = arr.find((s) => s.id === id); if (m && m.files.length) { used[id] = "generated"; return `assets/${dir}/ai/${m.files[k % m.files.length]}`; } if (lib && existsSync(lib)) { used[id] = "library"; return lib; } used[id] = "synth"; return SYN(syn); };
const STAT = new Map();
const stat = (file) => { if (!STAT.has(file)) { const o = spawnSync("ffmpeg", ["-v", "info", "-i", file, "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8" }).stderr; STAT.set(file, { mean: +(/mean_volume: (-?[\d.]+)/.exec(o)?.[1] ?? -20), max: +(/max_volume: (-?[\d.]+)/.exec(o)?.[1] ?? -1) }); } return STAT.get(file); };
// levels in dB: { pk } = peak level of the file as played, a number = its mean level (beds). The voice sits at -15 mean / -2 peak.
const gn = (file, spec) => { if (!file) return 0; const q = stat(file), db = typeof spec === "number" ? spec - q.mean : spec.pk - q.max; return +(10 ** (db / 20)).toFixed(4); };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const at = (id) => LINE[id].at, en = (id) => LINE[id].end, B = (n) => BEAT[n], S = (id) => TIMELINE.find((s) => s.id === id).at;
// THE FULL STOP: no cue may sound inside [STOP0, STOP1]; a cue that starts before it is cut at STOP0 (fade 60 ms), one that starts inside is dropped
const STOP0 = B(13).at - 0.04, STOP1 = w("L10", "heart") - 0.02;
const room = (t0, len) => { if (t0 >= STOP1 || t0 + len <= STOP0) return len; if (t0 >= STOP0) return 0; return Math.max(0, STOP0 - t0); };
const once = (file, t0, gain, len, fo = 0.3, fi = 0.004) => { len = room(t0, len); if (!file || len < 0.05) return; const cutEnd = t0 + len > STOP0 - 1e-6 && t0 < STOP0; add(file, t0, gain, `atrim=0:${len.toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - (cutEnd ? 0.06 : fo)).toFixed(2)}:d=${Math.min(cutEnd ? 0.06 : fo, len)},`); };
const loop = (file, t0, t1, gain, fi = 0.4, fo = 0.4) => { const len = room(t0, t1 - t0); if (!file || len < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${len.toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},`); };
// voices (silences inside a line were shortened by co.mjs: the same cuts here)
const voice = (ln, t0, g, pre = "", post = "") => {
  const fl = `${OUT}/vo/${ln.id}.wav`; if (!existsSync(fl)) { missing.push(ln.id); return; }
  if (!ln.cuts.length) { add(fl, t0, g, `${pre}${post}`); return; }
  let pos = 0, o = 0; const segs = [...ln.cuts.map(([a, b]) => [a, b]), [1e9, 1e9]];
  for (const [a, b] of segs) { add(fl, t0 + o, g, `atrim=${pos}${a < 1e8 ? ":" + a : ""},asetpts=PTS-STARTPTS,${pre}${post}`); o += (a < 1e8 ? a : 0) - pos; pos = b; }
};
// the hall voice: another room (lowpass + a small echo), quieter
const HALL = "highpass=f=180,lowpass=f=2400,aecho=0.55:0.4:70|140:0.3|0.18,";
for (const ln of Object.values(LINE)) voice(ln, ln.at, ln.id === "L14" ? 0.85 : 1.0, ln.id === "L14" ? HALL : "");
// ---- file handles
const F = (id, lib) => pick(SFX, "sfx", id, id, lib), M = (id) => pick(MUS, "music", id, id);
const tile = [F("co-tile-tap-1"), F("co-tile-tap-2"), F("co-tile-tap-3")];
const PZ = M("co-pizz-tap"), PZC = M("co-pizz-creep"), TP = M("co-timp-p"), TM = M("co-timp-m"), TF = M("co-timp-f"), TB = M("co-timp-b-m"), TRS = M("co-timp-roll-soft"), TRC = M("co-timp-roll-cresc");
const SLO = M("co-str-swell-lo"), SHI = M("co-str-swell-hi"), STR = M("co-str-trem"), STAB = M("co-str-stab"), SIGH = M("co-str-sigh");
const GL = M("co-gtr-lull"), GF = M("co-gtr-frag"), GE = M("co-gtr-end"), GD = M("co-gtr-dawn");
const CRK = F("co-crickets"), WIND = F("co-wind-gust"), BIRDS = pick(SFX, "sfx", "co-birds-dawn", "co-crickets", "assets/sfx/nature/birds-1.ogg");
const pk = (file, db, t, len, fo, fi) => once(file, t, gn(file, { pk: db }), len, fo, fi);
const lpk = (file, db, a, b, fi, fo) => loop(file, a, b, gn(file, { pk: db }), fi, fo);
const lmean = (file, db, a, b, fi, fo) => loop(file, a, b, gn(file, db), fi, fo);

// ================= 1-3 THE OPENING: his four fingers drum (0.147 + 0.0889 i + 0.588 m); the cello answers on the first; timpani, a string swell, a stab as his eye opens
const eye = S("3e") + 0.25;
pk(PZ, -17, 0, B(4).at - 0.1, 0.3, 0.002);
for (let m = 0; m * 0.588 + 0.2 < B(4).at - 0.2; m++) for (let i = 0; i < 4; i++) { const t = 0.147 + 0.0889 * i + 0.588 * m + 0.05; if (t < B(4).at - 0.2) pk(tile[(m + i) % 3], -26 - (i ? 2 : 0), t, 0.3, 0.1); }
pk(TRS, -24, 0.0, 3.0, 1.2);
pk(SLO, -23, 1.0, 3.5, 1.0, 0.6);
lpk(WIND, -31, 0.0, 4.5, 0.8, 1.2);
pk(SHI, -24, S("3b") - 0.2, 3.1, 1.0, 0.6);
pk(TM, -17, eye + 0.05, 2.4, 0.8);
pk(STAB, -17, eye + 0.05, 1.6, 0.8);
// ================= 4 (calm): the Spanish guitar lullaby under her song; crickets; a tile shifts and dust falls (4b)
pk(GL, -23, B(4).at, en("L04") + 0.35 - B(4).at, 1.0, 0.1);
lpk(CRK, -33, B(4).at - 0.1, B(5).end, 0.6, 0.6);
pk(F("co-tile-scrape"), -22, S("4b") + 0.15, 1.4, 0.3);
pk(F("co-dust-trickle"), -30, S("4b") + 0.45, 2.4, 0.8);
// ================= 5: she yawns and blows the candle out; the roof: his head lifts (timpani + a swell)
pk(F("co-yawn-breath"), -28, B(5).at + 0.3, 2.0, 0.5, 0.1);
pk(F("co-cloth"), -30, B(5).at + 0.95, 0.7, 0.2);
pk(F("co-candle-puff"), -15, BLOW_T() - 0.02, 0.9, 0.3);
pk(SLO, -22, HEAD_LIFT() - 0.25, 3.3, 1.0, 0.4);
pk(TM, -17, HEAD_LIFT() - 0.05, 2.4, 0.8);
lpk(WIND, -31, HEAD_LIFT() - 0.3, B(6).at + 1.5, 0.6, 1.0);
// ================= 6: pizzicato creeps (the book); the page turns
pk(PZC, -22, B(6).at + 0.15, B(7).at - B(6).at - 0.2, 0.4);
pk(F("co-page-turn"), -27, S("6b") + 0.65, 0.6, 0.2);
lpk(CRK, -34, B(6).at, B(8).at, 0.5, 0.5);
// ================= 7: Tap. Tap. (the tiles, then timpani); dust on the page; tremolo violins rise into the window
TAPS.forEach((t, i) => { pk(tile[i], -10, t, 0.3, 0.1, 0.001); pk(TM, i ? -14 : -17, t, 2.0, 0.6, 0.001); });
pk(F("co-dust-trickle"), -26, TAPS[0] + 0.2, 2.4, 0.8);
pk(STR, -21, TAPS[1] + 0.2, 3.5, 0.12, 0.2);
// ================= 8: fingertips slide over the shutter
pk(F("co-finger-scratch"), -18, B(8).at + 0.1, 2.0, 0.4);
pk(TRS, -25, B(8).at + 1.0, 3.0, 0.8);
// ================= 9 (calm): crickets, four soft guitar notes, a cat on the sill: paws, a lick; she laughs
lpk(CRK, -32, B(9).at, B(10).at + 0.2, 0.3, 0.2);
pk(GF, -25, B(9).at + 0.05, 3.6, 0.8, 0.02);
for (let i = 0; i < 2; i++) pk(F("co-paw-step"), -26, B(9).at + 0.12 + 0.28 * i, 0.3, 0.1);
pk(F("co-cat-land"), -20, CAT_LAND(), 0.4, 0.1);
pk(F("co-cat-lick"), -26, CAT_LAND() + 0.12, 1.1, 0.2);
// ================= 10: the fur rises (swell + roll), the cat bolts (stab, timpani), the shutter creaks open by itself
pk(SLO, -22, B(10).at + 0.0, 3.3, 0.9, 0.5);
pk(TRS, -25, B(10).at + 0.2, 1.6, 0.4);
pk(F("co-cat-scramble"), -12, CAT_BOLT(), 0.9, 0.2, 0.002);
pk(STAB, -15, CAT_BOLT(), 1.6, 0.6, 0.002);
pk(TF, -13, CAT_BOLT(), 2.6, 0.8, 0.002);
{ const sh = pick(SFX, "sfx", "co-shutter-creak", "co-shutter-creak", "assets/sfx/ai/shutters/shutters-02.wav"); pk(sh, -13, SHUTTER_OPEN() - 0.1, 2.6, 0.5); }
lpk(WIND, -28, SHUTTER_OPEN() - 0.2, B(11).at + 1.2, 0.5, 0.8);
// ================= 11: "Who's still awake?" from the corner
pk(TB, -19, B(11).at + 0.1, 2.5, 0.8);
pk(SHI, -25, B(11).at + 0.3, 3.1, 0.9, 0.5);
// ================= 12: torch off (a click), the heartbeat starts, soft and slow; everything dies at the full stop
pk(F("co-torch-click"), -17, TORCH_OFF(), 0.2, 0.05, 0.001);
// ================= 13: FULL STOP (STOP0 ... "heart")
// ================= the heartbeat (soft timpani lub-dub): beat 12, then back on "heart", slowing through beat 15
for (const t of HEART()) { pk(TP, -21, t, 1.0, 0.5, 0.002); pk(TB, -27, t + 0.2, 0.9, 0.4, 0.002); }
// ================= 15: thin violins, a pizzicato hover; the hand pulls back (a sigh)
pk(SHI, -27, B(15).at + 0.5, 3.1, 0.9, 0.6);
pk(PZC, -25, B(15).at + 1.2, 3.0, 0.5);
pk(SIGH, -24, B(15).end - 1.3, 2.3, 0.8);
// ================= 16 (calm): the floor creaks away, steps, the shutter closes, one breath out, crickets, one low harmonic pair
{ const c1 = pick(SFX, "sfx", "co-floor-creak", "co-floor-creak-1"), c2 = SYN("co-floor-creak-2"), st = pick(SFX, "sfx", "co-step-wood", "co-paw-step", "assets/sfx/ai/step-wood/step-wood-02.wav");
  pk(c1, -19, WALK()[0], 1.6, 0.4); pk(c2, -23, WALK()[0] + 0.9, 1.2, 0.4);
  for (let i = 0; i < 4; i++) pk(st, -24 - 2.5 * i, WALK()[0] + 0.15 + 0.38 * i, 0.5, 0.2, 0.004);
  const sh = pick(SFX, "sfx", "co-shutter-creak", "co-shutter-creak", "assets/sfx/ai/shutters/shutters-03.wav"); pk(sh, -15, SHUTTER_CLOSE() - 0.05, 2.0, 0.4);
  const br = pick(SFX, "sfx", "co-breath-out", "co-breath-out"); pk(br, -24, B(17).at - 1.0, 2.2, 0.6, 0.1); }
lpk(CRK, -33, SHUTTER_CLOSE() + 0.5, B(17).at + 1.5, 0.8, 1.0);
pk(GE, -27, B(16).at + 1.75, 4.0, 1.4, 0.02);
// ================= 17: at the door: pizzicato, timpani, a swell as the head turns back; the door creaks, swings shut
pk(PZC, -24, B(17).at + 0.2, 4.0, 0.5);
pk(TM, -19, B(17).at + 0.3, 2.4, 0.8);
pk(SLO, -21, B(17).at + 0.5, 3.3, 0.9, 0.5);
{ const dc = pick(SFX, "sfx", "co-door-creak", "co-door-creak", "assets/sfx/ai/wood-door-creak/wood-door-creak-01.wav"); pk(dc, -16, DOOR_T() - 0.15, 2.2, 0.4); }
pk(F("co-door-close"), -17, B(18).at - 0.35, 0.6, 0.2, 0.002);
// ================= 18 (calm): dawn: birds, the lullaby again on the guitar (its last note a little flat), under "Abuela's" singing
lmean(BIRDS, -34, B(18).at - 0.05, B(19).end, 0.3, 0.6);
pk(GD, -24, B(18).at, at("L14") - B(18).at + 0.15, 0.2, 0.1);
// ================= 19: the real Abuela's voice from the hall (L14 above); the guitar stops; the heartbeat returns, thin violins
pk(TP, -21, B(19).at + 1.7, 1.0, 0.5, 0.002); pk(TB, -27, B(19).at + 1.9, 0.9, 0.4, 0.002); pk(TP, -20, B(19).at + 2.55, 1.0, 0.5, 0.002);
pk(SHI, -25, B(19).at + 1.2, 3.1, 0.9, 0.6);
// ================= 20: the twist: "Abuela" keeps singing (the same take, from the bed); a tremolo crescendo + a timpani roll; HARD CUT on her glint
voice(LINE.L13, B(20).at + 0.4, 0.9);
pk(STR, -16, B(20).at - 0.5, 3.5, 0.02, 0.2);
pk(TRC, -17, B(20).at, DUR - B(20).at, 0.02, 0.2);
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5,atrim=0:${DUR.toFixed(2)},afade=t=out:st=${(DUR - 0.03).toFixed(2)}:d=0.03[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath], { maxBuffer: 1 << 26 });
console.log("mix", mixPath, "inputs", k, "dur", DUR, missing.length ? "MISSING: " + [...new Set(missing)].join(",") : "all sounds present", "| sources:", Object.entries(used).map(([a, b]) => a + "=" + b).join(" "));
