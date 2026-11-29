// The sound mix for the La Llorona draft 2: the takes (times from ll.mjs) + Sol's cue sheet (SOL-MUSIC.md) as moved by SHOTS.md v4 "Cue shifts" + sound design, all synthesised
// by ll-synth.py (out/legend-llorona/synth). Same cue list for both cuts, in LONG time; the short cut lays each cue over the windows of
// ll.mjs SEGS: a cue that began before a window restarts at the window start (0.3 s fade-in), a cue cut by a window end fades 0.3 s.
//   node storyboards/series/legend/llorona/ll-mix.mjs long|short <silent.mp4> <out.mp4>
// Levels are dB against the narration's active RMS (Sol: warm music -19, horror beds -24, -17 on the run).
import { readFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, ORDER, SEGF, SHORT_LINES, SHORT_DUR, DUR, FPS, DRIPS } from "./ll.mjs";
const [cut, silent, outMp4] = process.argv.slice(2), SHORT = cut === "short", OUT = "out/legend-llorona", SYN = `${OUT}/synth`, VC = `${OUT}/${SHORT ? "vcut-s3" : "vcut"}`;
mkdirSync(VC, { recursive: true });
const TOTAL = SHORT ? SHORT_DUR : DUR;
// windows that are back to back in the long timeline are one window (no join there)
const SEG = SHORT ? SEGF.reduce((m, s) => { const l = m[m.length - 1]; if (l && Math.abs(l.f1 - s.f0) <= 1) { l.f1 = s.f0 + s.nf; l.b = l.f1 / FPS; } else m.push({ f0: s.f0, f1: s.f0 + s.nf, a: s.f0 / FPS, b: (s.f0 + s.nf) / FPS, at: s.at / FPS }); return m; }, []) : [{ a: 0, b: DUR, at: 0 }];
function wav(p) { const b = readFileSync(p); let o = 12, nb = 0, off = 0; while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "data") { off = o + 8; nb = sz; break; } o += 8 + sz + (sz & 1); } return new Int16Array(b.buffer.slice(b.byteOffset + off, b.byteOffset + off + (nb & ~1))); }
const active = (s) => { const h = 441, fr = []; for (let i = 0; i + h <= s.length; i += h) { let a = 0; for (let j = i; j < i + h; j++) a += (s[j] / 32768) ** 2; fr.push(a / h); } const mx = Math.max(...fr) || 1e-12, act = fr.filter((v) => v > mx * 1e-4); return 10 * Math.log10(act.reduce((x, y) => x + y, 0) / (act.length || 1) + 1e-18); };
const NARR = (() => { const v = ORDER.filter((id) => !["L33"].includes(id)).map((id) => active(wav(LINE[id].src))); return v.reduce((a, b) => a + b, 0) / v.length; })();
const lvl = {}, gainFor = (file, db) => { lvl[file] ??= active(wav(file)); return 10 ** ((NARR + db - lvl[file]) / 20); };
const ins = [], flt = []; let K = 0;
const piece = (file, srcOff, len, outAt, gain, fi, fo, loop, vx) => {
  if (len < 0.02) return; ins.push("-i", file); const k = K++;
  flt.push(`[${k}:a]${loop ? "aloop=loop=-1:size=2e9," : ""}atrim=start=${srcOff.toFixed(3)}:end=${(srcOff + len).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=${Math.max(0.002, fi).toFixed(3)},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${Math.max(0.002, fo).toFixed(3)},volume=${gain.toFixed(4)},adelay=${Math.round(outAt * 1000)}:all=1${vx ? `,volume='${vx}':eval=frame` : ""}[a${k}]`);
};
// cue(file, t0 long start, dur, dB, { fi, fo, music (restart rule), loop })
function cue(file, t0, dur, db, o = {}) {
  const g = gainFor(file, db), t1 = t0 + dur;
  for (const s of SEG) {
    const a = Math.max(t0, s.a), b = Math.min(t1, s.b); if (b - a < 0.05) continue;
    const restart = SHORT && a > t0 + 1e-6 && o.music, startsHere = a <= t0 + 1e-6, endsHere = b >= t1 - 1e-6;
    const fi = startsHere ? (o.fi ?? 0.005) : restart ? 0.3 : 0.005, fo = endsHere ? (o.fo ?? 0.005) : (SHORT && o.music ? 0.3 : 0.005);
    piece(file, restart || o.loop ? 0 : a - t0, b - a, s.at + (a - s.a), g, fi, fo, o.loop || (restart && o.loop), o.duck ? duckExpr(s.at - s.a) : null);
  }
}
// the violin ducks -10 dB (200 ms ramps) on every cut-back; the expression runs on the output clock, off = output time - long time of the window
const CUTB = [[47.06, 48.01], [51.58, 52.58], [54.35, 55.25], [57.48, 58.58], [61.42, 62.47], [64.41, 65.31], [68.20, 69.05]];
const duckExpr = (off) => "1-0.684*(" + CUTB.map(([a, b]) => `min(max((t-${(a + off).toFixed(3)})/0.2,0),1)-min(max((t-${(b + off).toFixed(3)})/0.2,0),1)`).join("+") + ")";
const syn = (n) => { const p = `${SYN}/${n}.wav`; if (!existsSync(p)) throw new Error("missing synth " + n); return p; };
// ---- the voices (the short cut windows are line start - 0.15 .. end + 0.15 through the same slicing)
for (const id of ORDER) {
  const ln = LINE[id]; if (SHORT && !SHORT_LINES.includes(id)) continue;
  if (id === "L33") continue;   // her voice is a sound effect (monitor speaker), below
  const len = ln.dur;
  for (const s of SEG) {
    const a = Math.max(ln.at, s.a), b = Math.min(ln.at + len, s.b); if (b - a < 0.02) continue;
    const off = a - ln.at, outAt = s.at + (a - s.a), last = b >= ln.at + len - 1e-6;
    piece(ln.src, off, b - a, outAt, 1.0, a > ln.at + 1e-6 ? 0.02 : 0.003, (!last ? 0.1 : 0.003), false);   // a window cut is faded (60 ms) inside the take's breath tail, never mid-word
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", ln.src, "-ss", off.toFixed(3), "-t", (b - a).toFixed(3), "-af", `afade=t=out:st=${Math.max(0, b - a - (last ? 0.003 : 0.1)).toFixed(3)}:d=${last ? 0.003 : 0.1}`, `${VC}/${id}_${s.at.toFixed(2)}.wav`]);   // the cut takes, for qa/voiceedges.py
  }
}
const M = true, W = (n, t0, dur, db, o = {}) => cue(syn(n), t0, dur, db, o);
const lerp2 = (a, b, u) => a + (b - a) * u;
// ---- music (SOL-MUSIC.md as moved by SHOTS.md v4 "Cue shifts")
W("ll-bow-e3", 4.00, 6.41, -24, { fi: 1.5, fo: 0.05, music: M }); W("ll-bow-bb3", 8.80, 1.61, -26, { fi: 0.8, fo: 0.05, music: M });   // both tails killed at 10.41
W("ll-requinto-phrase", 10.86, 5.4, -19, { fo: 0.4, music: M });                                      // ONE phrase, no repeat
W("ll-guitarron-a", 10.46, 0.6, -19); W("ll-guitarron-d", 12.44, 0.6, -19); W("ll-guitarron-d", 13.90, 0.6, -19);
W("ll-pickup-c4", 16.06, 2.6, -19, { music: M });                                                      // pickup + C4 only, then Mom clear
W("ll-bow-e3", 23.86, 4.83, -24, { fi: 1.0, fo: 0.4, music: M });                                      // E3 out by 28.69
W("ll-mobile-up", 32.74, 2.5, -21, { music: M });
W("ll-bow-e3", 35.55, 9.7, -24, { fi: 1.0, fo: 1.0, music: M });                                       // score off to 35.55, E3 until the violin
W("ll-violin-theme", 45.23, 13.0, -21, { fo: 0.7, music: M, duck: 1 }); W("ll-bow-f4", 60.13, 7.97, -22, { fi: 1.0, fo: 1.5, music: M, duck: 1 });   // violin out at 68.10
W("ll-mobile-broken", 76.02, 2.2, -22, { music: M });
W("ll-bow-bb3", 79.93, 7.44, -24, { fi: 2.0, fo: 0.05, music: M });                                    // cut dead at the hard cut 87.37
for (let t = 87.52, i = 0; t < 92.30; i++) { const u = (t - 87.52) / (92.45 - 87.52); W(i % 2 ? "ll-pulse-bb3" : "ll-pulse-e3", t, 0.4, lerp2(-24, -17, u), { music: M }); if (t > 88.17 && t < 91.83 && i % 2 === 0) W("ll-footfall", t + 0.02, 0.5, -21); t += 0.62 + (0.34 - 0.62) * u; }   // 620 -> 340 ms
W("ll-requinto-a3e4", 102.94, 1.8, -19, { music: M }); W("ll-bow-e3", 105.70, 4.84, -24, { fi: 1.0, fo: 1.0, music: M });
W("ll-requinto-c4", 115.92, 2.5, -19, { music: M }); W("ll-bow-e3", 116.2, 4.0, -26, { fi: 1.0, fo: 0.8, music: M });   // score off at 120.20
// ---- beds
W("ll-bedroom-tone", 0, DUR, -36, { loop: true, fi: 0.1, fo: 0.02 }); W("ll-bedroom-tone", 65.31, 2.9, -30, { loop: true, fi: 0.5, fo: 0.5 });
W("ll-tree-buzz", 10.29, 10.33, -32, { loop: true, fi: 0.3, fo: 0.03 }); W("ll-latch", 20.62, 0.5, -14);   // the front-door latch kills the buzz
W("ll-rain-glass", 24.18, 0.95, -31, { loop: true, fi: 0.5, fo: 0.2 }); W("ll-rain-open", 25.13, 3.51, -27, { loop: true, fi: 0.25, fo: 0.4 });
W("ll-grit", 26.51, 0.9, -22); W("ll-river", 26.51, 2.13, -27, { loop: true, fi: 0.3, fo: 0.4 });
W("ll-heater", 28.64, 5.4, -31, { loop: true, fi: 0.6, fo: 0.4 }); W("ll-rain-glass", 28.64, 4.6, -27, { loop: true, fi: 0.5, fo: 0.05 });
W("ll-rain-open", 33.24, 46.7, -27, { loop: true, fi: 0.25, fo: 1.2 });                                 // the crack opens the rain (900 Hz -> 4 kHz) at 33.24
W("ll-rain-open", 79.93, 7.4, -33, { loop: true, fi: 1.0, fo: 0.05 });                                  // rain thins from the white shoulder
W("ll-rain-open", 87.52, 4.93, -28, { loop: true, fi: 0.1, fo: 0.02 });
// memory shots: the painted-river noise only under them (quieter in 30)
for (const [a, b, db] of [[45.08, 47.06, -27], [48.01, 51.58, -27], [52.58, 54.35, -27], [55.25, 57.48, -27], [58.58, 61.42, -27], [62.47, 64.41, -27], [65.31, 68.20, -35]]) W("ll-river", a, b - a, db, { loop: true, fi: 0.2, fo: 0.2 });
W("ll-tick", 0.50, 0.18, -16); W("ll-grains", 0.06, 0.3, -18); W("ll-grains", 34.90, 0.3, -18); W("ll-grains", 129.82, 0.3, -18);
W("ll-static", 34.15, 0.045, -9);
// the monitor hiss: live from the crackle, +4 dB on every cut-back (+3 on the "It wasn't." cut), all gone for 0.5 s at 92.45, then alone at -30
const HISS = [[34.15, 42.58, -34]], hb = (a, b, db) => HISS.push([a, b, db]);
hb(42.58, 43.81, -31); hb(43.81, 47.06, -34);
{ let p = 47.06; for (const [a, b] of CUTB.filter((q) => q[0] > 47)) { if (a > p) hb(p, a, -34); hb(a, b, -30); p = b; } hb(p, 92.45, -34); }
for (const [a, b, db] of HISS) W("ll-hiss", a - 0.1, b - a + 0.2, db, { loop: true, fi: 0.1, fo: 0.1 });
W("ll-hiss", 92.95, 3.35, -30, { loop: true, fi: 0.02, fo: 0.1 }); W("ll-hiss", 108.85, 1.54, -26, { loop: true, fi: 0.1, fo: 0.1 });   // IR hiss up for the NV recall
W("ll-hiss", 96.30, 32.8, -34, { loop: true, fi: 0.3, fo: 0.9 });                                        // rain + hiss to "quiet" (129.10)
W("ll-rain-open", 96.40, 15.9, -24, { loop: true, fi: 0.05, fo: 0.8 }); W("ll-rain-open", 112.46, 8.34, -34, { loop: true, fi: 0.8, fo: 0.8 }); W("ll-rain-open", 120.65, 8.45, -28, { loop: true, fi: 0.8, fo: 0.99 });
// the monitor cry: the voiced L33 at 39.83 (-15 dB); the sob bed under everything after it (levels per SHOTS.md; +4 dB on cut-backs), gone as she closes in
W("ll-cry-take", 39.83, LINE.L33.dur, -15);
const SOB = []; { const sb = (a, b, db) => SOB.push([a, b, db]);
  sb(34.90, 42.58, -15); sb(42.58, 45.23, -18);
  let p = 45.23; for (const [a, b] of CUTB) { if (a > p) sb(p, a, -24); sb(a, b, -20); p = b; } sb(p, 72.23, -22); sb(72.23, 79.93, -24); sb(79.93, 87.37, -28);
  sb(87.52, 89.0, -30); sb(89.0, 90.5, -34); sb(90.5, 92.45, -38); }
for (const [a, b, db] of SOB) W("ll-cry-bed", a - 0.1, b - a + 0.2, db, { loop: true, fi: 0.2, fo: 0.2 });
// feet: one damp contact at 57.78 (-24, through the speaker), then 73.80 / 75.53 / 76.82 on the screen; the palm slap on the rail at 83.01
W("ll-foot", 57.78, 0.9, -24); for (const t of [73.80, 75.53, 76.82]) W("ll-foot", t, 0.9, -20); W("ll-foot", 83.01, 0.9, -20);
// door thud, wet curtain + drips (one clock with the picture), baby, the rail
W("ll-door-thud", 96.40, 1.5, -12); W("ll-wet-curtain", 97.02, 8.2, -27, { fi: 0.4, fo: 0.8, loop: true });
for (const q of DRIPS.filter((q) => q < 102.4)) W("ll-drip", q + 0.78, 0.4, -24);
W("ll-baby-exhale", 105.00, 1.6, -23); W("ll-fingertip", 108.95, 0.6, -22); W("ll-bead", 111.58, 0.2, -22); W("ll-bead", 111.81, 0.2, -23);
W("ll-foot", 129.82, 0.9, -22);                                                                         // the last squelch
// ---- mix; the dropout at 92.45-92.95 is applied after the loudness step so it is digital zero
const N = K, chain = Array.from({ length: N }, (_, i) => `[a${i}]`).join("");
const gate = SEG.filter((s) => s.a <= 92.45 && s.b >= 92.45).map((s) => { const a = s.at + (92.45 - s.a), b = s.at + (Math.min(92.95, s.b) - s.a); return `volume=0:enable='between(t,${a.toFixed(3)},${b.toFixed(3)})'`; });
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", flt.join(";") + `;${chain}amix=inputs=${N}:normalize=0,atrim=0:${TOTAL.toFixed(3)},loudnorm=I=-14:TP=-1.5:LRA=11,atrim=0:${TOTAL.toFixed(3)}${gate.length ? "," + gate.join(",") : ""},afade=t=out:st=${(TOTAL - 0.03).toFixed(3)}:d=0.03[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", `${OUT}/mix-${cut}.wav`], { maxBuffer: 1 << 26 });
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", silent, "-i", `${OUT}/mix-${cut}.wav`, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", TOTAL.toFixed(3), outMp4]);
console.log(`mix ${cut}: ${N} pieces, narration ${NARR.toFixed(1)} dBFS, ${TOTAL.toFixed(2)} s -> ${outMp4}`);
