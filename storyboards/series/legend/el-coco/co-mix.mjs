// The sound mix for co-draft2: voices (times from co.mjs) + the generated library beds of assets/music/ai (no drone beds) + sfx + ambient.
//   python3 storyboards/series/legend/el-coco/co-synth.py out/legend-coco/synth      (sfx + the heartbeat timpani only; the synth score is gone)
//   node storyboards/series/legend/el-coco/co-mix.mjs out/legend-coco/mix.wav
// Score map: dr-guitar = the lullaby and the calm beats (4, 9, 16, 18); cl-strings = the tapping (opening, beat 7); cl-rise / cl-swell /
// orchestra-suspense = the build (eye, head lift, the window, the cat, "Who's still awake?", the door); cl-hit = the stings (his eye, the cat
// bolts) and wl-hit + cl-hit = the hit on her glint; cl-relief = dawn. Every bed ducks 7 dB (guitar 4-5) under each voice line and crossfades
// at the story seconds. Jonny 30 Nov: orchestral only, no synth drone, no electric or room hum, no held drone notes; the HELD MOMENT (beat 13)
// is a FULL STOP: every cue is cut 40 ms before it and nothing but silence plays until "heart" in L10 (the heartbeat). The hall voice L14 is the
// real Abuela in another room (lowpass + a small echo), in SILENCE (everything cut under it); the film ends HARD on her glint (beat 20, no tail).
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
const F = (id, lib) => pick(SFX, "sfx", id, id, lib), M = (id) => pick(MUS, "music", id, id), MU = (id, k = 0) => pick(MUS, "music", id, id, null, k);
const tile = [F("co-tile-tap-1"), F("co-tile-tap-2"), F("co-tile-tap-3")];
const TP = M("co-timp-p"), TB = M("co-timp-b-m");          // the heartbeat only (a body sound, soft timpani); the score is the generated library beds below
const CRK = F("co-crickets"), WIND = F("co-wind-gust"), BIRDS = pick(SFX, "sfx", "co-birds-dawn", "co-crickets", "assets/sfx/nature/birds-1.ogg");
const pk = (file, db, t, len, fo, fi) => once(file, t, gn(file, { pk: db }), len, fo, fi);
const lpk = (file, db, a, b, fi, fo) => loop(file, a, b, gn(file, { pk: db }), fi, fo);
const lmean = (file, db, a, b, fi, fo) => loop(file, a, b, gn(file, db), fi, fo);
// ---- the score: generated library beds (assets/music/ai), never a drone bed. Beds sit at a mean level, duck under every voice line, crossfade at story seconds.
const GUI = [MU("dr-guitar", 0), MU("dr-guitar", 1), MU("dr-guitar", 2), MU("dr-guitar", 3), MU("dr-guitar", 4), MU("dr-guitar", 5)];
const CST = [MU("cl-strings", 0), MU("cl-strings", 1)], SWL = [MU("cl-swell", 0), MU("cl-swell", 1)], RIS = [MU("cl-rise", 0), MU("cl-rise", 1)], OSU = MU("orchestra-suspense", 0);
const CLH = MU("cl-hit", 1), WLH = MU("wl-hit", 1), REL = MU("cl-relief", 0);
const WIN = [...Object.values(LINE).map((l) => [l.at, l.end]), [B(20).at + 0.4, B(20).at + 0.4 + LINE.L13.len]];
// ducking: -depth dB from 0.12 s before a line until 0.4 s after it (a smooth envelope, evaluated per frame at the absolute time)
const duck = (a, b, depth) => { const g = 10 ** (-depth / 20), tm = WIN.filter(([x, y]) => y + 0.4 > a && x - 0.12 < b).map(([x, y]) => `clip((t-${(x - 0.12).toFixed(3)})/0.12,0,1)*clip((${(y + 0.4).toFixed(3)}-t)/0.4,0,1)`); return tm.length ? `,volume=eval=frame:volume='1-${(1 - g).toFixed(3)}*min(1,${tm.join("+")})'` : ""; };
const bed = (file, a, b, db, o = {}) => {
  if (!file) return; const len = room(a, b - a); if (len < 0.1) return; const cutS = a + len < b - 1e-6, fi = o.fi ?? 0.5, fo = cutS ? 0.06 : (o.fo ?? 0.5), off = o.off ?? 0;
  ins.push("-i", file); const i = ins.length / 2 - 1, src = o.loop ? `aloop=loop=-1:size=2e9,atrim=0:${len.toFixed(3)}` : `atrim=${off}:${(off + len).toFixed(3)},asetpts=PTS-STARTPTS`;
  f.push(`[${i}:a]${src},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume=${gn(file, db)},adelay=${Math.round(Math.max(0, a) * 1000)}:all=1${o.duck === 0 ? "" : duck(a, a + len, o.duck ?? 7)}[a${i}]`);
};
// a sting: the file's own onset (about 1.0 s in for the cl-hit / wl-hit takes) lands on t; peak level in dB; trimmed to len, faded out
const sting = (file, t, db, len, fo = 1.2, skip = 0.8, onset = 1.0) => { const t0 = t - (onset - skip); if (!file || room(t0, len) < 0.05) return; add(file, t0, gn(file, { pk: db }), `atrim=${skip}:${(skip + len).toFixed(2)},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},`); };

// ================= 1-3 THE OPENING: his four fingers drum (0.147 + 0.0889 i + 0.588 m); a taut cello ostinato under it, a rising harmonic as his eye opens, one dark hit on the eye
const eye = S("3e") + 0.25;
bed(CST[0], 0, B(4).at + 0.45, -31, { loop: true, fi: 0.3, fo: 0.9 });
for (let m = 0; m * 0.588 + 0.2 < B(4).at - 0.2; m++) for (let i = 0; i < 4; i++) { const t = 0.147 + 0.0889 * i + 0.588 * m + 0.05; if (t < B(4).at - 0.2) pk(tile[(m + i) % 3], -26 - (i ? 2 : 0), t, 0.3, 0.1); }
lpk(WIND, -31, 0.0, 4.5, 0.8, 1.2);
bed(RIS[1], eye - 2.2, B(4).at + 0.2, -33, { fi: 1.6, fo: 0.7 });
sting(CLH, eye + 0.05, -19, 2.2, 1.3);
// ================= 4 (calm): the nylon guitar under her lullaby (crossfade from the strings at the beat); crickets; a tile shifts and dust falls (4b)
bed(GUI[4], B(4).at - 0.2, HEAD_LIFT() - 0.05, -30, { fi: 0.6, fo: 0.7, duck: 4 });
lpk(CRK, -33, B(4).at - 0.1, B(5).end, 0.6, 0.6);
pk(F("co-tile-scrape"), -22, S("4b") + 0.15, 1.4, 0.3);
pk(F("co-dust-trickle"), -30, S("4b") + 0.45, 2.4, 0.8);
// ================= 5: she yawns and blows the candle out; the roof, over his shoulder: his head lifts (the guitar stops, a rising harmonic starts, one soft hit)
pk(F("co-yawn-breath"), -28, B(5).at + 0.3, 2.0, 0.5, 0.1);
pk(F("co-cloth"), -30, B(5).at + 0.95, 0.7, 0.2);
pk(F("co-candle-puff"), -15, BLOW_T() - 0.02, 0.9, 0.3);
sting(CLH, HEAD_LIFT() + 0.05, -22, 1.8, 1.0);
bed(RIS[1], HEAD_LIFT() - 0.15, TAPS[0] - 0.15, -32, { fi: 0.9, fo: 0.4, off: 6 });
lpk(WIND, -31, HEAD_LIFT() - 0.3, B(6).at + 1.5, 0.6, 1.0);
// ================= 6: the book; the page turns
pk(F("co-page-turn"), -27, S("6b") + 0.65, 0.6, 0.2);
lpk(CRK, -34, B(6).at, B(8).at, 0.5, 0.5);
// ================= 7: Tap. Tap. (the tiles); dust on the page; the cello ostinato comes back under the taps and runs into the window
TAPS.forEach((t, i) => pk(tile[i], -10, t, 0.3, 0.1, 0.001));
pk(F("co-dust-trickle"), -26, TAPS[0] + 0.2, 2.4, 0.8);
bed(CST[1], TAPS[0] - 0.3, B(8).at + 1.3, -29, { loop: true, fi: 0.15, fo: 1.0 });
// ================= 8: fingertips slide over the shutter; the orchestra swell begins under the window
pk(F("co-finger-scratch"), -18, B(8).at + 0.1, 2.0, 0.4);
bed(SWL[0], B(8).at + 0.5, B(9).at + 0.12, -31, { fi: 1.3, fo: 0.2 });
// ================= 9 (calm): crickets, the guitar, a cat on the sill: paws, a lick; she laughs
lpk(CRK, -32, B(9).at, B(10).at + 0.2, 0.3, 0.2);
bed(GUI[2], B(9).at + 0.05, B(10).at + 0.2, -30, { fi: 0.3, fo: 0.5, duck: 4 });
for (let i = 0; i < 2; i++) pk(F("co-paw-step"), -26, B(9).at + 0.12 + 0.28 * i, 0.3, 0.1);
pk(F("co-cat-land"), -20, CAT_LAND(), 0.4, 0.1);
pk(F("co-cat-lick"), -26, CAT_LAND() + 0.12, 1.1, 0.2);
// ================= 10: the fur rises (a thin harmonic), the cat bolts (the hit), the shutter creaks open by itself
bed(RIS[0], B(10).at + 0.0, CAT_BOLT() + 0.25, -31, { fi: 0.5, fo: 0.2, off: 8 });
pk(F("co-cat-scramble"), -12, CAT_BOLT(), 0.9, 0.2, 0.002);
sting(CLH, CAT_BOLT(), -13, 3.4, 2.0);
{ const sh = pick(SFX, "sfx", "co-shutter-creak", "co-shutter-creak", "assets/sfx/ai/shutters/shutters-02.wav"); pk(sh, -13, SHUTTER_OPEN() - 0.1, 2.6, 0.5); }
lpk(WIND, -28, SHUTTER_OPEN() - 0.2, B(11).at + 1.2, 0.5, 0.8);
// ================= 11: "Who's still awake?" from the corner: the low-strings suspense bed (the hit's tail fades into it)
bed(OSU, CAT_BOLT() + 1.4, TORCH_OFF() + 0.35, -30, { loop: true, fi: 1.0, fo: 0.5 });
// ================= 12: torch off (a click), the heartbeat starts, soft and slow; everything dies at the full stop
pk(F("co-torch-click"), -17, TORCH_OFF(), 0.2, 0.05, 0.001);
// ================= 13: FULL STOP (STOP0 ... "heart"): no music, no sfx
// ================= the heartbeat (soft timpani lub-dub): beat 12, then back on "heart", slowing through beat 15
for (const t of HEART()) { pk(TP, -21, t, 1.0, 0.5, 0.002); pk(TB, -27, t + 0.2, 0.9, 0.4, 0.002); }
// ================= 15: after "heart" a thin rising harmonic, the hand pulls back
bed(RIS[0], en("L10") - 0.2, B(16).at + 0.2, -31, { fi: 1.3, fo: 0.6, off: 3 });
// ================= 16 (calm): the guitar (crossfade at the beat); the floor creaks away, steps, the shutter closes, one breath out, crickets
bed(GUI[0], B(16).at + 0.25, B(17).at + 0.3, -30, { fi: 0.5, fo: 0.9, duck: 4 });
{ const c1 = pick(SFX, "sfx", "co-floor-creak", "co-floor-creak-1"), c2 = SYN("co-floor-creak-2"), st = pick(SFX, "sfx", "co-step-wood", "co-paw-step", "assets/sfx/ai/step-wood/step-wood-02.wav");
  pk(c1, -19, WALK()[0], 1.6, 0.4); pk(c2, -23, WALK()[0] + 0.9, 1.2, 0.4);
  for (let i = 0; i < 4; i++) pk(st, -24 - 2.5 * i, WALK()[0] + 0.15 + 0.38 * i, 0.5, 0.2, 0.004);
  const sh = pick(SFX, "sfx", "co-shutter-creak", "co-shutter-creak", "assets/sfx/ai/shutters/shutters-03.wav"); pk(sh, -15, SHUTTER_CLOSE() - 0.05, 2.0, 0.4);
  const br = pick(SFX, "sfx", "co-breath-out", "co-breath-out"); pk(br, -24, B(17).at - 1.0, 2.2, 0.6, 0.1); }
lpk(CRK, -33, SHUTTER_CLOSE() + 0.5, B(17).at + 1.5, 0.8, 1.0);
// ================= 17: at the door: the suspense bed returns (crossfade at the beat); the door creaks, swings shut
bed(OSU, B(17).at - 0.1, B(18).at + 0.3, -30, { loop: true, fi: 0.7, fo: 0.5 });
{ const dc = pick(SFX, "sfx", "co-door-creak", "co-door-creak", "assets/sfx/ai/wood-door-creak/wood-door-creak-01.wav"); pk(dc, -16, DOOR_T() - 0.15, 2.2, 0.4); }
pk(F("co-door-close"), -17, B(18).at - 0.35, 0.6, 0.2, 0.002);
// ================= 18 (calm): dawn: the relief chord blooms, the guitar under "Abuela's" lullaby; birds. All of it CUT to silence under "Lucia? Who's singing in there?"
const CUT = at("L14") - 0.05;
bed(REL, B(18).at - 0.3, CUT, -29, { fi: 0.5, fo: 0.08, duck: 5 });
bed(GUI[3], B(18).at, CUT, -30, { fi: 0.4, fo: 0.08, duck: 4 });
lmean(BIRDS, -34, B(18).at - 0.05, CUT, 0.3, 0.1);
// ================= 19: the real Abuela's voice from the hall (L14 above) in silence; the heartbeat returns, alone
pk(TP, -21, B(19).at + 1.7, 1.0, 0.5, 0.002); pk(TB, -27, B(19).at + 1.9, 0.9, 0.4, 0.002); pk(TP, -20, B(19).at + 2.55, 1.0, 0.5, 0.002);
// ================= 20: the twist: "Abuela" keeps singing (the same take, from the bed); the orchestra swell climbs under it; the hit lands on her glint; HARD CUT
voice(LINE.L13, B(20).at + 0.4, 0.9);
bed(SWL[1], B(20).at - 0.1, DUR, -27, { fi: 0.5, fo: 0.02, off: 19.0 - (DUR - (B(20).at - 0.1)), duck: 5 });
sting(WLH, DUR - 0.62, -10, 1.5, 0.5);
sting(CLH, DUR - 0.3, -9, 1.2, 0.4);
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5,atrim=0:${DUR.toFixed(2)},afade=t=out:st=${(DUR - 0.03).toFixed(2)}:d=0.03[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath], { maxBuffer: 1 << 26 });
console.log("mix", mixPath, "inputs", k, "dur", DUR, missing.length ? "MISSING: " + [...new Set(missing)].join(",") : "all sounds present", "| sources:", Object.entries(used).map(([a, b]) => a + "=" + b).join(" "));
