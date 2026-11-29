// The sound mix for the La Llorona draft: the takes (times from ll.mjs) + Sol's cue sheet (SOL-MUSIC.md) + sound design, all synthesised
// by ll-synth.py (out/legend-llorona/synth). Same cue list for both cuts, in LONG time; the short cut lays each cue over the windows of
// ll.mjs SEGS: a cue that began before a window restarts at the window start (0.3 s fade-in), a cue cut by a window end fades 0.3 s.
//   node storyboards/series/legend/llorona/ll-mix.mjs long|short <silent.mp4> <out.mp4>
// Levels are dB against the narration's active RMS (Sol: warm music -19, horror beds -24, -17 on the run).
import { readFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, ORDER, TRIM, SEGF, SHORT_LINES, SHORT_DUR, DUR, FPS } from "./ll.mjs";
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
const piece = (file, srcOff, len, outAt, gain, fi, fo, loop) => {
  if (len < 0.02) return; ins.push("-i", file); const k = K++;
  flt.push(`[${k}:a]${loop ? "aloop=loop=-1:size=2e9," : ""}atrim=start=${srcOff.toFixed(3)}:end=${(srcOff + len).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=${Math.max(0.002, fi).toFixed(3)},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${Math.max(0.002, fo).toFixed(3)},volume=${gain.toFixed(4)},adelay=${Math.round(outAt * 1000)}:all=1[a${k}]`);
};
// cue(file, t0 long start, dur, dB, { fi, fo, music (restart rule), loop })
function cue(file, t0, dur, db, o = {}) {
  const g = gainFor(file, db), t1 = t0 + dur;
  for (const s of SEG) {
    const a = Math.max(t0, s.a), b = Math.min(t1, s.b); if (b - a < 0.05) continue;
    const restart = SHORT && a > t0 + 1e-6 && o.music, startsHere = a <= t0 + 1e-6, endsHere = b >= t1 - 1e-6;
    const fi = startsHere ? (o.fi ?? 0.005) : restart ? 0.3 : 0.005, fo = endsHere ? (o.fo ?? 0.005) : (SHORT && o.music ? 0.3 : 0.005);
    piece(file, restart || o.loop ? 0 : a - t0, b - a, s.at + (a - s.a), g, fi, fo, o.loop || (restart && o.loop));
  }
}
const syn = (n) => { const p = `${SYN}/${n}.wav`; if (!existsSync(p)) throw new Error("missing synth " + n); return p; };
// ---- the voices (L07 cut inside its measured silence; the short cut windows are line start - 0.15 .. end + 0.15 through the same slicing)
for (const id of ORDER) {
  const ln = LINE[id]; if (SHORT && !SHORT_LINES.includes(id)) continue;
  if (id === "L33") continue;   // her voice is a sound effect (monitor speaker), below
  const len = TRIM[id] ?? ln.dur;
  for (const s of SEG) {
    const a = Math.max(ln.at, s.a), b = Math.min(ln.at + len, s.b); if (b - a < 0.02) continue;
    const off = a - ln.at, outAt = s.at + (a - s.a), last = b >= ln.at + len - 1e-6;
    piece(ln.src, off, b - a, outAt, 1.0, a > ln.at + 1e-6 ? 0.02 : 0.003, id === "L07" && last ? 0.02 : (!last ? 0.1 : 0.003), false);   // a window cut is faded (60 ms) inside the take's breath tail, never mid-word
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", ln.src, "-ss", off.toFixed(3), "-t", (b - a).toFixed(3), "-af", `afade=t=out:st=${Math.max(0, b - a - (last ? 0.003 : 0.1)).toFixed(3)}:d=${last ? 0.003 : 0.1}`, `${VC}/${id}_${s.at.toFixed(2)}.wav`]);   // the cut takes, for qa/voiceedges.py
  }
}
const M = true, W = (n, t0, dur, db, o = {}) => cue(syn(n), t0, dur, db, o);
// ---- music (SOL-MUSIC.md table; seconds already shifted to the real timeline, see SHOTS.md "Cue shifts")
W("ll-bow-e3", 4.00, 6.5, -24, { fi: 1.5, fo: 0.4, music: M }); W("ll-bow-bb3", 8.80, 1.7, -26, { fi: 0.8, fo: 0.4, music: M });
W("ll-theme-warm", 12.00, 9.0, -19, { fo: 0.5, music: M }); W("ll-pickup-c4", 21.00, 2.5, -19, { music: M });
W("ll-bow-e3", 27.10, 6.0, -24, { fi: 1.0, fo: 0.4, music: M });
W("ll-violin-theme", 34.10, 13.0, -21, { fo: 0.7, music: M }); W("ll-bow-f4", 49.00, 4.8, -22, { fi: 1.0, fo: 1.5, music: M });
W("ll-mobile-up", 67.00, 2.5, -21, { music: M });
W("ll-bow-e3", 74.50, 11.5, -24, { fi: 1.0, fo: 1.0, music: M });
W("ll-mobile-broken", 92.20, 2.2, -22, { music: M });
W("ll-bow-bb3", 96.30, 3.16, -24, { fi: 2.0, fo: 0.05, music: M });
for (let t = 99.46, i = 0; t < 105.9; i++) { const u = (t - 99.46) / (105.9 - 99.46); W(i % 2 ? "ll-pulse-bb3" : "ll-pulse-e3", t, 0.4, lerp2(-24, -17, u), { music: M }); if (t > 100.2 && t < 103.85 && i % 2 === 0) W("ll-footfall", t + 0.02, 0.5, -21); t += 0.62 + (0.34 - 0.62) * u; }
function lerp2(a, b, u) { return a + (b - a) * u; }
W("ll-requinto-a3e4", 114.50, 2.6, -19, { music: M }); W("ll-bow-e3", 118.00, 4.0, -24, { fi: 1.0, fo: 1.0, music: M }); W("ll-requinto-c4", 129.11, 2.5, -19, { music: M });
// ---- beds
W("ll-bedroom-tone", 0, DUR, -36, { loop: true, fi: 0.1, fo: 0.02 }); W("ll-bedroom-tone", 54.8, 3.6, -30, { loop: true, fi: 0.5, fo: 0.5 });
W("ll-tree-buzz", 11.40, 15.30, -32, { loop: true, fi: 0.3, fo: 0.03 }); W("ll-latch", 26.70, 0.5, -14);
W("ll-wind", 26.70, 6.6, -27, { loop: true, fi: 0.4, fo: 0.4 }); W("ll-grit", 30.20, 0.9, -22);
W("ll-river", 33.30, 21.5, -27, { loop: true, fi: 0.8, fo: 0.4 }); W("ll-river", 54.8, 3.6, -35, { loop: true, fi: 0.4, fo: 0.5 });
W("ll-heater", 58.40, 14.7, -31, { loop: true, fi: 0.6, fo: 0.4 }); W("ll-rain-glass", 60.70, 6.78, -27, { loop: true, fi: 0.8, fo: 0.25 });
W("ll-rain-open", 67.48, 28.82, -27, { loop: true, fi: 0.25, fo: 1.0 }); W("ll-rain-open", 96.30, 10.1, -36, { loop: true, fi: 0.8, fo: 0.5 });
W("ll-rain-open", 106.40, 37.9, -28, { loop: true, fi: 0.6, fo: 0.9 });
W("ll-tap", 71.60, 0.25, -18); W("ll-static", 73.10, 0.045, -9);
W("ll-hiss", 73.20, 72.0, -34, { loop: true, fi: 0.1, fo: 0.05 });
W("ll-grains", 0.06, 0.3, -18); W("ll-grains", 73.85, 0.3, -18); W("ll-grains", 145.00, 0.3, -18); W("ll-tick", 0.50, 0.18, -16);
// the monitor cry: the voiced take at 78.78 (band-passed, -15 dB), the sob bed fading, quieter AND drier as she closes in, gone at 105.31
W("ll-cry-take", 78.78, 1.72, -15);
W("ll-cry-bed", 73.85, 6.1, -15, { fi: 0.3, fo: 0.3 }); W("ll-cry-bed", 80.0, 6.0, -19, { fi: 0.3, fo: 0.3 }); W("ll-cry-bed", 86.0, 5.5, -22, { fi: 0.3, fo: 0.3 });
W("ll-cry-bed", 96.30, 4.0, -28, { fi: 0.4, fo: 0.3 }); W("ll-cry-bed", 100.3, 3.4, -32, { fi: 0.2, fo: 0.2 }); W("ll-cry-bed", 103.7, 1.61, -40, { fi: 0.2, fo: 0.2 });
for (const t of [90.05, 91.79, 93.07]) W("ll-foot", t, 0.9, -20);
// door thud, wet curtain + drips, baby, the rail
W("ll-door-thud", 107.40, 1.5, -12); W("ll-wet-curtain", 108.45, 5.4, -27, { fi: 0.4, fo: 0.8, loop: true });
for (const t of [108.6, 109.0, 109.4, 109.8, 110.2]) W("ll-drip", t + 0.35, 0.4, -24);
W("ll-baby-exhale", 116.60, 1.6, -23); W("ll-fingertip", 121.30, 0.6, -22); W("ll-bead", 123.92, 0.2, -22); W("ll-bead", 124.15, 0.2, -23);
// ---- mix
const N = K, chain = Array.from({ length: N }, (_, i) => `[a${i}]`).join("");
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", flt.join(";") + `;${chain}amix=inputs=${N}:normalize=0,atrim=0:${TOTAL.toFixed(3)},loudnorm=I=-14:TP=-1.5:LRA=11,atrim=0:${TOTAL.toFixed(3)},afade=t=out:st=${(TOTAL - 0.03).toFixed(3)}:d=0.03[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", `${OUT}/mix-${cut}.wav`], { maxBuffer: 1 << 26 });
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", silent, "-i", `${OUT}/mix-${cut}.wav`, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", TOTAL.toFixed(3), outMp4]);
console.log(`mix ${cut}: ${N} pieces, narration ${NARR.toFixed(1)} dBFS, ${TOTAL.toFixed(2)} s -> ${outMp4}`);
