// The sound mix for the La Llorona draft 3 (SHOTS.md v6): the takes + Sol's cue palette (SOL-MUSIC.md) + his viral-review mix notes
// (section 8/9: the bead click is the loudest small sound, the scream is quieter than the click, 0.6 s with no VO and no score, the
// post-L37 silence at full length), all synthesised by ll-synth.py (out/legend-llorona/synth). The two cuts have their own timelines
// (a cue time is [long, short]); nothing is cut from the takes. Levels are dB against the narration's active RMS.
//   node storyboards/series/legend/llorona/ll-mix.mjs long|short <silent.mp4> <out.mp4>
import { readFileSync, mkdirSync, existsSync, copyFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, LINE_S, ORDER, ORDER_S, SHORT_DUR, DUR } from "./ll.mjs";
const [cut, silent, outMp4] = process.argv.slice(2), SHORT = cut === "short", OUT = "out/legend-llorona", SYN = `${OUT}/synth`, VC = `${OUT}/${SHORT ? "vcut-d3s" : "vcut-d3"}`;
mkdirSync(VC, { recursive: true });
const TOTAL = SHORT ? SHORT_DUR : DUR, LN = SHORT ? LINE_S : LINE, ORD = SHORT ? ORDER_S : ORDER;
function wav(p) { const b = readFileSync(p); let o = 12, nb = 0, off = 0; while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "data") { off = o + 8; nb = sz; break; } o += 8 + sz + (sz & 1); } return new Int16Array(b.buffer.slice(b.byteOffset + off, b.byteOffset + off + (nb & ~1))); }
const active = (s) => { const h = 441, fr = []; for (let i = 0; i + h <= s.length; i += h) { let a = 0; for (let j = i; j < i + h; j++) a += (s[j] / 32768) ** 2; fr.push(a / h); } const mx = Math.max(...fr) || 1e-12, act = fr.filter((v) => v > mx * 1e-4); return 10 * Math.log10(act.reduce((x, y) => x + y, 0) / (act.length || 1) + 1e-18); };
const NARR = (() => { const v = ORDER.filter((id) => !["L33"].includes(id)).map((id) => active(wav(LINE[id].src))); return v.reduce((a, b) => a + b, 0) / v.length; })();
const lvl = {}, gainFor = (file, db) => { lvl[file] ??= active(wav(file)); return 10 ** ((NARR + db - lvl[file]) / 20); };
const ins = [], flt = []; let K = 0;
const piece = (file, srcOff, len, outAt, gain, fi, fo, loop) => {
  if (len < 0.02) return; ins.push("-i", file); const k = K++;
  flt.push(`[${k}:a]${loop ? "aloop=loop=-1:size=2e9," : ""}atrim=start=${srcOff.toFixed(3)}:end=${(srcOff + len).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=${Math.max(0.002, fi).toFixed(3)},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${Math.max(0.002, fo).toFixed(3)},volume=${gain.toFixed(4)},adelay=${Math.round(outAt * 1000)}:all=1[a${k}]`);
};
const syn = (n) => { const p = `${SYN}/${n}.wav`; if (!existsSync(p)) throw new Error("missing synth " + n); return p; };
// a time is a number (both cuts) or [long, short] (null = that cut does not have it)
const T = (v) => (Array.isArray(v) ? v[SHORT ? 1 : 0] : v);
// W(name, start, end, dB, opts): the cue from start to end on this cut's timeline (end = a time too, or { dur })
function W(name, a, b, db, o = {}) {
  const t0 = T(a); if (t0 == null) return; const t1 = o.dur != null ? t0 + o.dur : T(b); if (t1 == null || t1 - t0 < 0.02) return;
  const file = syn(name); piece(file, 0, t1 - t0, t0, gainFor(file, db), o.fi ?? 0.005, o.fo ?? 0.005, !!o.loop);
}
// ---- the voices (full takes, no cutting); L39 is silent in the short; L33 is a sound effect (below)
for (const id of ORD) {
  const ln = LN[id]; if (id === "L33") continue;
  piece(ln.src, 0, ln.dur, ln.at, 1.0, 0.003, 0.003, false); copyFileSync(ln.src, `${VC}/${id}.wav`);
}
const P = (l, s) => [l, s];
// ---- music (SOL-MUSIC.md palette as placed by SHOTS.md v6)
W("ll-bow-e3", P(3.85, 3.80), P(10.1, 10.0), -24, { fi: 1.5, fo: 0.4 });
W("ll-requinto-phrase", P(6.88, 6.78), P(11.8, 11.65), -19, { fo: 0.4 });
W("ll-guitarron-a", P(6.58, 6.48), null, -19, { dur: 0.6 }); W("ll-guitarron-d", P(8.34, 8.23), null, -19, { dur: 0.6 });
W("ll-pickup-c4", P(11.80, 11.65), P(14.4, 14.25), -19);
W("ll-bow-e3", P(14.83, null), P(17.9, null), -24, { fi: 1.0, fo: 0.6 });                 // long only: under L32's silence-after, the light dies
W("ll-bow-e3", P(24.85, 22.06), P(39.9, 33.3), -24, { fi: 1.0, fo: 0.05 });               // E3 pp under the crackle and the plant ... until the hard cut
W("ll-mobile-broken", P(32.38, 25.90), null, -22, { dur: 2.2 });
W("ll-bow-bb3", P(35.91, 29.43), P(39.95, 33.36), -24, { fi: 1.5, fo: 0.05 });            // Bb3 fades in with the sleeve, thins, dead at the hard cut
for (let t = 40.30, i = 0; t < 46.2; i++) { const u = (t - 40.30) / (46.44 - 40.30), tt = SHORT ? t - 6.79 : t; W(i % 2 ? "ll-pulse-bb3" : "ll-pulse-e3", tt, null, -24 + 7 * u, { dur: 0.4 }); if (t > 40.90 && t < 43.82 && i % 2 === 0) W("ll-footfall", tt + 0.02, null, -21, { dur: 0.5 }); t += 0.62 + (0.34 - 0.62) * u; }   // 620 -> 340 ms
W("ll-requinto-a3e4", P(60.65, 52.34), null, -19, { dur: 1.8 });
W("ll-bow-e3", P(61.82, 53.36), P(64.5, 56.04), -24, { fi: 0.8, fo: 0.3 });
W("ll-requinto-c4", P(67.10, null), null, -19, { dur: 2.5 });
// ---- beds
W("ll-bedroom-tone", 0, TOTAL, -36, { loop: true, fi: 0.1, fo: 0.02 });
W("ll-tree-buzz", P(6.43, 6.33), P(13.50, 13.35), -32, { loop: true, fi: 0.3, fo: 0.03 }); W("ll-latch", P(13.50, 13.35), null, -14, { dur: 0.5 });   // the front-door latch kills the buzz
W("ll-heater", P(16.19, 13.45), P(18.41, 15.67), -31, { loop: true, fi: 0.5, fo: 0.3 });
W("ll-rain-glass", P(16.19, 13.45), P(18.51, 15.77), -29, { loop: true, fi: 0.5, fo: 0.1 });
W("ll-rain-open", P(18.41, 15.67), P(46.44, 39.56), -27, { loop: true, fi: 0.25, fo: 0.02 });   // the crack opens the rain (900 Hz -> 4 kHz) at 18.41
W("ll-river", P(20.0, 17.3), P(22.15, 19.36), -26, { loop: true, fi: 0.6, fo: 0.4 });             // the wash roar under "flooding"
W("ll-rain-open", P(46.94, 39.96), P(47.09, 40.06), -34, { loop: true, fi: 0.02, fo: 0.02 });     // only rain far off after the silence
W("ll-rain-open", P(47.09, 40.06), P(58.5, 50.5), -24, { loop: true, fi: 0.05, fo: 0.4 });        // the real room: rain local, unmuffled
W("ll-river", P(58.0, 50.0), P(59.86, 51.55), -25, { loop: true, fi: 0.3, fo: 0.4 });
W("ll-rain-open", P(58.4, 50.39), P(65.39, 53.21), -27, { loop: true, fi: 0.4, fo: 0.4 });
W("ll-rain-open", P(65.39, null), P(71.29, null), -34, { loop: true, fi: 0.8, fo: 0.8 });          // dawn: calmer
W("ll-rain-glass", P(71.29, 56.93), TOTAL, -28, { loop: true, fi: 0.6, fo: 0.02 });
W("ll-tick", 0.50, null, -16, { dur: 0.18 }); W("ll-grains", 0.06, null, -18, { dur: 0.3 });
W("ll-static", P(22.30, 19.51), null, -9, { dur: 0.045 });
// the monitor: IR hiss in shot 01 and from the crackle to the silence; the sob bed under L01 (quieter and quieter), from 23.86 (-15), up +6 dB on "up" and fading (long), under everything to the door
W("ll-hiss", 0, P(6.43, 6.33), -34, { loop: true, fi: 0.1, fo: 0.2 }); W("ll-hiss", P(22.30, 19.51), P(46.44, 39.56), -34, { loop: true, fi: 0.1, fo: 0.02 });
W("ll-cry-bed", 0.30, 2.0, -26, { fi: 0.1, fo: 0.8 }); W("ll-cry-bed", 1.6, 3.6, -33, { fi: 0.8, fo: 0.4 });
W("ll-cry-bed", P(23.86, 21.07), P(28.24, null), -15, { fi: 0.3, fo: 0.2 }); W("ll-cry-bed", P(28.24, null), P(29.11, null), -9, { fi: 0.1, fo: 0.2 });
W("ll-cry-bed", P(29.11, null), P(30.0, null), -14, { fi: 0.3, fo: 0.2 }); W("ll-cry-bed", P(30.0, null), P(31.0, null), -20, { fi: 0.3, fo: 0.2 });
W("ll-cry-bed", P(31.0, 21.5), P(35.8, 29.4), -24, { fi: 0.3, fo: 0.3 }); W("ll-cry-bed", P(35.8, 29.4), P(40.3, 33.5), -30, { fi: 0.3, fo: 0.3 });
W("ll-cry-bed", P(40.3, 33.5), P(41.5, 34.8), -28, { fi: 0.3, fo: 0.3 }); W("ll-cry-bed", P(41.5, 34.8), P(43.0, 36.3), -35, { fi: 0.3, fo: 0.3 }); W("ll-cry-bed", P(43.0, 36.3), P(46.4, 39.5), -42, { fi: 0.3, fo: 0.2 });
W("ll-cry-take", P(25.47, 22.59), null, -15, { dur: LN.L33.dur });
// feet and cloth: contacts on the prints, the cloth drag, the creak, the wet ticks, breath
for (const [a, b] of [[30.89, 24.40], [32.82, 26.33], [33.48, 27.00]]) W("ll-foot", P(a, b), null, -20, { dur: 0.9 });
W("ll-wet-curtain", P(35.91, 29.43), null, -24, { dur: 0.8 });
W("ll-swish", P(47.09, 40.06), null, -20, { dur: 0.5 }); W("ll-creak", P(48.67, 41.64), null, -26, { dur: 0.5 });
W("ll-drip", P(49.06, 42.02), null, -22, { dur: 0.4 }); W("ll-baby-exhale", P(49.3, 42.3), null, -32, { dur: 1.6 });
// the reach (shot 19): only local sounds, then the bead CLICK (the loudest small sound), then the scream 0.6 s with no VO, no score
W("ll-drip", P(51.5, 44.0), null, -24, { dur: 0.4 }); W("ll-baby-exhale", P(51.9, 44.4), null, -30, { dur: 1.6 });
W("ll-bead", P(54.25, 46.30), null, -3, { dur: 0.2 });
W("ll-scream", P(54.42, 46.47), null, -19, { dur: 0.9 });
W("ll-rush", P(57.90, 49.90), null, -22, { dur: 0.9 }); W("ll-splash", P(58.93, 50.92), null, -24, { dur: 0.7 });
W("ll-baby-exhale", P(61.32, 53.01), null, -23, { dur: 1.6 });
W("ll-bead", P(64.50, 56.04), null, -22, { dur: 0.2 }); W("ll-bead", P(64.73, 56.27), null, -23, { dur: 0.2 });
W("ll-latch", P(74.17, 59.82), null, -12, { dur: 0.5 });
// ---- mix; the silences (all sound out for 0.5 s after "the crying stopped"; one frame at the hard cut into the run) are applied after the loudness step so they are digital zero
const N = K, chain = Array.from({ length: N }, (_, i) => `[a${i}]`).join("");
const gates = [[T(P(46.44, 39.56)), T(P(46.94, 40.06))], [T(P(39.95, 33.36)), T(P(39.95, 33.36)) + 1 / 30]].map(([a, b]) => `volume=0:enable='between(t,${a.toFixed(3)},${b.toFixed(3)})'`);
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", flt.join(";") + `;${chain}amix=inputs=${N}:normalize=0,atrim=0:${TOTAL.toFixed(3)},loudnorm=I=-14:TP=-1.5:LRA=11,atrim=0:${TOTAL.toFixed(3)},${gates.join(",")},afade=t=out:st=${(TOTAL - 0.03).toFixed(3)}:d=0.03[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", `${OUT}/mix-d3-${cut}.wav`], { maxBuffer: 1 << 26 });
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", silent, "-i", `${OUT}/mix-d3-${cut}.wav`, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", TOTAL.toFixed(3), outMp4]);
console.log(`mix ${cut}: ${N} pieces, narration ${NARR.toFixed(1)} dBFS, ${TOTAL.toFixed(2)} s -> ${outMp4}`);
