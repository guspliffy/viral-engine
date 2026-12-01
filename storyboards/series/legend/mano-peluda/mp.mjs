// Legend: La Mano Peluda, code-drawn ROUGH DRAFT 1 (shot list: SHOTS.md, story: OPTIONS-v1.md, lines: lines.json).
//   node storyboards/series/legend/mano-peluda/mp-render.mjs <out-subs.mp4> [<out-nosubs.mp4>] [--from s --to s]
// Voice-led like el-coco/co.mjs: every beat starts when the previous beat ends; a line sits inside its beat (lead); a beat is as long
// as the story says or as long as its voice needs. Designs: tools/svg2d/lib/legend-mano.mjs (MN); the sheet's shots
// (tools/svg2d/scenes/mano-sheet.mjs, SH) are called with animated options. No lettering except the subtitles (word by word, upper third).
// HOOK TRIAL F1: 0-10.5 s the hand is on screen in every frame, a new angle at most every 2.5 s.
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as MN from "../../../../tools/svg2d/lib/legend-mano.mjs";
import * as SH from "../../../../tools/svg2d/scenes/mano-sheet.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { lerp, clamp, ease, n } = L;

export const W = 1080, H = 1920, FPS = 30;
const VO = "out/legend-mano/vo", SPEC = JSON.parse(readFileSync("storyboards/series/legend/mano-peluda/lines.json", "utf8"));
const KEY = /hand|peluda|foot|feet|blanket|sock|cat|door|safe|dark|thief|wrist|bed/i;
export const DEV = process.env.MP_DEV === "1";
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
// long lines are split into phrases of at most ~36 characters so the subtitle stays at 74 px (two rows of <= 19)
const CAPS = { L02: "They call it|La Mano Peluda.|The hairy hand.", L05: "In Mexico,|every kid knows it.|The hand of a thief,|cut off at the wrist...|still looking|for the rest of him.", L06: "Valeria knew the rule.|Feet under the blanket.|Always.", L07: "Then the hand stopped.|And turned.|Toward her bed.", L09: "She couldn't scream.|She couldn't get out of bed.", L10: "So she reached across...|and kept her feet|under her own blanket.", L11: "The hand felt the blanket...|and slid back into the dark.", L13: "Then the cat scratched|at the door.|From the hallway.", L15: "Tonight, keep your feet|under the blanket.|Unless something's already|in there with you." };
const capText = (ln) => { if (CAPS[ln.id]) return CAPS[ln.id]; const ws = ln.text.split(/\s+/), tot = ln.text.length, k = Math.ceil(tot / 36); if (k < 2) return ln.text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) { out.push([]); } out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
export const LINE = Object.fromEntries(SPEC.lines.map(([id, who, text]) => [id, { id, who, text }]));
for (const ln of Object.values(LINE)) {
  ln.cuts = [];
  if (!existsSync(`${VO}/${ln.id}.words.json`) || !existsSync(`${VO}/${ln.id}.wav`)) {
    if (!DEV) throw new Error("missing voice " + ln.id + " (MP_DEV=1 for stand-in timing)");
    const ws = ln.text.split(/\s+/), step = 0.34; ln.dur = ws.length * step; ln.env = new Array(Math.ceil(ln.dur * FPS)).fill(0.4); ln.words = ws.map((w, i) => [w, i * step, i * step + step * 0.85]); ln.phrases = phrases(ln.words, ln.text, capText(ln)); ln.len = ln.dur; ln.shift = (t) => t; continue;
  }
  let { sr, s } = readWav(`${VO}/${ln.id}.wav`);
  // long stretches of REAL silence (< -55 dBFS, >= 0.5 s, strictly between two sounds) are shortened to 0.3 s; no sound is touched
  { const h = Math.round(sr / 100), cuts = []; let st = null, lastLoud = 0, firstLoud = null;
    const db = []; for (let i = 0; i + h <= s.length; i += h) { let a = 0; for (let j = i; j < i + h; j++) a += (s[j] / 32768) ** 2; db.push(10 * Math.log10(a / h + 1e-18)); }
    db.forEach((v, i) => { if (v >= -55) { lastLoud = i; if (firstLoud === null) firstLoud = i; } });
    for (let i = 0; i <= db.length; i++) { const q = i < db.length && db[i] < -55; if (q && st === null) st = i; if (!q && st !== null) { if (i - st >= 50 && st > firstLoud && i - 1 < lastLoud) cuts.push([(st + 15) / 100, (i - 15) / 100]); st = null; } }
    ln.cuts = cuts;
    if (cuts.length) { const keep = []; for (let i = 0; i < s.length; i++) { const t = i / sr; if (!cuts.some(([a, b]) => t >= a && t < b)) keep.push(s[i]); } s = Int16Array.from(keep); } }
  ln.shift = (t) => t - ln.cuts.reduce((a, [c0, c1]) => a + Math.max(0, Math.min(t, c1) - c0), 0);
  ln.dur = s.length / sr;
  const hop = Math.round(sr / FPS), env = []; let last = 0;
  for (let i = 0; i < s.length; i += hop) { let a = 0; for (let j = i; j < Math.min(s.length, i + hop); j++) a += (s[j] / 32768) ** 2; const r = Math.sqrt(a / hop); env.push(r); if (r > 0.004) last = (i + hop) / sr; }
  const mx = Math.max(...env) || 1; ln.env = env.map((v) => clamp((v / mx - 0.08) * 1.6));
  ln.words = align(ln.text.split(/\s+/), JSON.parse(readFileSync(`${VO}/${ln.id}.words.json`, "utf8")).map(([w, a, b]) => [w, ln.shift(a), ln.shift(b)]));
  ln.phrases = phrases(ln.words, ln.text, capText(ln));
  for (let i = 1; i < ln.phrases.length; i++) { const pv = ln.phrases[i - 1], lw = pv.ws[pv.ws.length - 1]; ln.phrases[i].at = Math.max(ln.phrases[i].at, Math.min(ln.phrases[i].at + 0.55, lw[1] + 0.35)); }
  ln.len = Math.max(last, ln.words[ln.words.length - 1][2]);
}
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
const wordAt = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); const x = xs[k]; if (!x) throw new Error("no word " + w + " in " + ln.id); return x[1]; };
const wordEnd = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); return xs[k][2]; };
export const ORDER = Object.keys(LINE).sort();

// ---------------------------------------------------------------- the beats (SHOTS.md): [beat, line, nominal s, { lead, tail }]
// A beat is as long as max(nominal, lead + line + tail). Beats 0-2 add up to 10.5 s: the opening stays on the hand (F1).
const CFG = [
  [0, "L00", 2.4, { lead: 0.05, tail: 0.1 }], [1, "L01", 2.6, { lead: 0.1, tail: 0.2 }], [2, "L02", 5.5, { lead: 0.15, tail: 0.2 }],
  [3, "L03", 3.0, { lead: 0.3, tail: 0.4 }], [4, "L04", 3.0, { lead: 0.1, tail: 0.3 }], [5, "L05", 7.6, { lead: 0.15, tail: 0.3 }],
  [6, "L06", 6.0, { lead: 0.4, tail: 0.5 }], [7, "L07", 3.4, { lead: 0.2, tail: 0.5 }], [8, "L08", 2.4, { lead: 0.1, tail: 0.3 }],
  [9, "L09", 3.3, { lead: 0.1, tail: 0.3 }], [10, "L10", 3.5, { lead: 0.15, tail: 0.3 }], [11, "L11", 4.0, { lead: 0.15, tail: 0.5 }],
  [12, "L12", 1.8, { lead: 0.3, tail: 0.6 }], [13, "L13", 3.9, { lead: 0.6, tail: 0.4 }], [14, "L14", 2.9, { lead: 0.4, tail: 0.6 }],
  [15, "L15", 4.0, { lead: 0.3, tail: 0.0 }],
];
export const BEAT = {};
{ let cur = 0;
  for (const [nn, id, nom, o] of CFG) {
    const b = { n: nn, line: id, at: cur }; BEAT[nn] = b;
    const need = (o.lead ?? 0.1) + LINE[id].len + (o.tail ?? 0.25);
    b.dur = Math.max(nom, need); b.end = b.at + b.dur;
    LINE[id].at = b.at + (o.lead ?? 0.1); LINE[id].end = LINE[id].at + LINE[id].len;
    cur = b.end;
  } }
for (let i = 1; i < ORDER.length; i++) if (LINE[ORDER[i]].at < LINE[ORDER[i - 1]].end) throw new Error("voices overlap at " + ORDER[i]);
const B = (k) => BEAT[k];
const WD = (id, w, k = 0) => LINE[id].at + wordAt(LINE[id], w, k), WE = (id, w, k = 0) => LINE[id].at + wordEnd(LINE[id], w, k);
export const WDt = WD, WEt = WE;
export const DUR = +(WE("L15", "you") + 0.08).toFixed(2);   // hard cut on "with you."
export const TL_LINES = ORDER.map((id) => LINE[id]);

// ---------------------------------------------------------------- helpers
const ramp = (t, a, b) => ease(clamp((t - a) / Math.max(1e-6, b - a)));
const hz = (k) => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const tri = (t, c, h) => clamp(1 - Math.abs(t - c) / h);
// deterministic blinks every 2.4-4.8 s, 0.18 s long
const blinkAt = (t, seed = 0) => { let a = 0.6 + 1.8 * hz(seed); for (let i = 0; i < 80; i++) { const nx = a + 2.4 + 2.4 * hz(a * 13 + seed); if (nx > t) break; a = nx; } return tri(t, a + 0.09, 0.09); };
const fract = (v) => v - Math.floor(v);
const inner = (svg) => svg;   // an MN.frame is a complete <svg>: nested as is inside the frame
// a slow camera on top of the 3D camera: scale k about (cx, cy) then pan; faces follow the same transform
// fitPan: the pan that puts (cx, cy) at (tx, ty) after scale k, clamped so the scaled frame still covers the screen
const fitPan = (k, cx, cy, tx, ty) => { const dx = tx - cx, dy = ty - cy, lo = (c, Wd) => [Wd - c - k * (Wd - c), -c + k * c]; const [ax, bx] = lo(cx, W), [ay, by] = lo(cy, H); return [Math.min(bx, Math.max(ax, dx)), Math.min(by, Math.max(ay, dy))]; };
const cam2f = (svg, faces, k, cx, cy, tx, ty) => { const [dx, dy] = fitPan(k, cx, cy, tx, ty); return cam2(svg, faces, k, cx, cy, dx, dy); };
const cam2 = (svg, faces, k, cx, cy, dx = 0, dy = 0) => ({
  svg: `<g transform="translate(${n(dx)},${n(dy)}) translate(${n(cx)},${n(cy)}) scale(${(k).toFixed(4)}) translate(${n(-cx)},${n(-cy)})">${svg}</g>`,
  faces: faces.map((f) => ({ ...f, x: cx + (f.x - cx) * k + dx, y: cy + (f.y - cy) * k + dy, r: f.r * k })),
});
// what the sheet's shot drew: the hand (its bbox as a circle) and the heads, for caption placement
const grab = () => { const f = []; if (SH.INFO.hand) { const [x0, y0, x1, y1] = SH.INFO.hand; f.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, r: Math.max(x1 - x0, y1 - y0) / 2, hand: true }); } for (const h of SH.INFO.heads ?? []) f.push({ x: h.x, y: h.y, r: h.r }); return f; };
const resetInfo = () => { for (const k of Object.keys(SH.INFO)) delete SH.INFO[k]; };
const run = (fn) => { resetInfo(); const svg = inner(fn()); return { svg, faces: grab() }; };
const drift = (fn, k0, k1, cx, cy, u, dur, dx = 0, dy = 0) => { const r = run(fn), k = lerp(k0, k1, ease(clamp(u / dur))); return cam2(r.svg, r.faces, k, cx, cy, dx * ease(clamp(u / dur)), dy * ease(clamp(u / dur))); };

// ---------------------------------------------------------------- timed events shared with the mix
// the walk: finger i lands when fract(walk + GAIT[i]) crosses 0.3 (the end of its swing); walk = 1.1 cycles per second of frame-0 time
const GAIT = [0.0, 0.42, 0.81, 0.23];
const landings = (w0, w1, t0, t1) => { const out = []; for (let i = 0; i < 4; i++) for (let m = Math.floor(w0 + GAIT[i]) - 1; m <= Math.ceil(w1 + GAIT[i]) + 1; m++) { const w = m + 0.3 - GAIT[i]; if (w > w0 && w <= w1) out.push(+(t0 + (w - w0) / (w1 - w0) * (t1 - t0)).toFixed(3)); } return out.sort((a, b) => a - b); };
// the drum: one tap per syllable of "La Ma-no Pe-lu-da"; a finger lands when fract(drum + DRUMO[i]) = 0.34
const syl = () => { const ws = [["la", 1], ["mano", 2], ["peluda", 3]], out = []; for (const [w, k] of ws) { const a = WD("L02", w), b = WE("L02", w); for (let j = 0; j < k; j++) out.push(a + (b - a) * j / k); } return out; };
export const DRUM_HITS = () => syl();
const DRUM_PH = [0.10, 0.22, 0.34, 0.98, 1.10, 1.22];
const drumPh = (t) => {
  const T = syl(), t0 = B(2).at; if (t <= T[0]) return DRUM_PH[0] - (T[0] - t) * 0.5;
  for (let j = 1; j < T.length; j++) if (t <= T[j]) return lerp(DRUM_PH[j - 1], DRUM_PH[j], (t - T[j - 1]) / (T[j] - T[j - 1]));
  return DRUM_PH[5] + (t - T[5]) * 1.2;
};
export const TAPS = [];   // filled once the shots are known (walk shots + drum hits)
export const LATE_TAPS = [];   // walk landings after the opening: { t, shot }
// Part B5 (no sliding walks): every walking shot moves the hand by the measured stride per walk cycle (MN.creepStride), so planted
// tips stay put; a walk that stops eases its phase to rest. stride(g) cm per cycle in hand units, x scale / 100 = metres.
const GAITW = 0.6;
[0.4, 0.6, 0.8].forEach((g) => MN.creepStride(g));
const strideM = (g, sc) => MN.creepStride(g) * sc / 100;
// phase of a walk at v cycles/s that stops: full speed until a, then slows linearly to rest over b seconds
const walkStop = (u, v, a, b) => { const q = clamp((u - a) / b) * b; return v * (Math.min(u, a) + q - q * q / (2 * b)); };
const W0 = (tw) => walkStop(tw, 1.5, 1.9, 0.5);
// 7a: the four nails tap one after another, each a lift, a strike on the tile and a small recoil (the mix taps on the same times)
export const TICKS = () => [0, 1, 2, 3].map((i) => B(7).at + 0.3 + 0.17 * i);
const nailUp = (i, t) => { const T = TICKS()[i], d = t - T; return d > -0.16 && d < 0 ? 26 * Math.sin(Math.PI * (d + 0.16) / 0.16) : d >= 0 && d < 0.09 ? 6 * Math.sin(Math.PI * d / 0.09) : 0; };

// ---------------------------------------------------------------- the shots
const SHOTS = [];
const shot = (id, beat, off, fn, capPref) => SHOTS.push({ id, beat, off, fn, capPref });
const S_ = (id) => SHOTS.find((s) => s.id === id);
const CAP_TOP = [330, 260, 400, 480, 560], CAP_LOW = [560, 480, 400, 330, 260];
const F0 = SH.F0;

// ---- beat 0 "Your foot's out of the blanket." 0a FRAME 0: the hand creeps to the sock from frame 1, the toes twitch
const T0B = 1.3, T1A = () => B(1).at, T1B = () => B(1).at + 1.5, T2A = () => B(2).at, T2B = () => B(2).at + 2.5, T2C = () => B(2).at + 4.0;
const F0P = (t) => SH.frame0(t, { tw: t, plant: true, gait: GAITW, walkAt: W0 });
shot("0a", 0, () => 0, (u, x) => drift(() => F0P(x.t), 1.0, 1.05, 560, 900, u, x.dur));
// 0b: the punch-in on the walking fingertips (frame 0's camera, longer lens, lower on the tips)
// 0b: the punch-in: frame 0's camera, 1.75x on the walking fingertips and their contact shadows (the tips centre the frame)
// the punch-in follows the tips' centroid smoothed: sampled every 0.1 s once at load and interpolated (a per-frame centroid bobs with
// every step and shook the frame)
const TIPC = (() => { const out = []; for (let i = 0; i <= 14; i++) { const t = 1.1 + 0.1 * i; resetInfo(); F0P(t); const tp = SH.INFO.tips.filter((q) => q.i < 4); out.push([tp.reduce((a, q) => a + q.x, 0) / tp.length, tp.reduce((a, q) => a + q.y, 0) / tp.length]); } return out; })();
const tipC = (t) => { const f = Math.min(14, Math.max(0, (t - 1.1) / 0.1)), i = Math.min(13, Math.floor(f)), v = f - i, a = TIPC[i], b = TIPC[i + 1]; const s0 = (q) => (TIPC[Math.max(0, q - 1)][0] + TIPC[q][0] + TIPC[Math.min(14, q + 1)][0]) / 3, s1 = (q) => (TIPC[Math.max(0, q - 1)][1] + TIPC[q][1] + TIPC[Math.min(14, q + 1)][1]) / 3; return [lerp(s0(i), s0(i + 1), v), lerp(s1(i), s1(i + 1), v)]; };
shot("0b", 0, () => T0B, (u, x) => { const r = run(() => F0P(x.t)), [cx, cy] = tipC(x.t), k = lerp(1.75, 1.85, ease(clamp(u / x.dur))); return cam2f(r.svg, r.faces, k, cx, cy, 540, 1050); });
// ---- beat 1 "Pull it back. Slowly." a generic floor shot: underBed + the creep hand (walking or stopped, fingers lifting), its cast
// shadow and a contact shadow under each planted tip
function creepAt(t, cam, H0, o = {}) {
  MN.mood({ candle: o.candle ?? 0.85, moon: 0.9 });
  const s = MN.underBed(t, { cam, fringe: 0.35, twitch: o.twitch ?? 0.3, props: o.props ?? [["dust", 0.55, 0.2, 0.03, 2]] }), hd = H0.hd, r = hd * Math.PI / 180, X = H0.X + Math.cos(r) * (o.d ?? 0), Z = H0.Z + Math.sin(r) * (o.d ?? 0), HH = { ...H0, X, Z };
  const h = MN.hand(0, 0, 1, { pose: "creep", gait: o.gait, walk: o.walk, lifts: o.lifts, world: { P: s.P, X, Z, heading: hd, scale: H0.sc }, rim: 0.9, rimSide: [0.3, -1], rimCol: "#e8a050", wristRim: false, t, end: 0.8, cast: { sy: o.sy ?? -1.3, skew: o.skew ?? 0.2, op: 0.36 } });
  SH.INFO.hand = h.bbox;
  return MN.frame(s.back + s.floor + s.light + s.tomi + `<g transform="translate(6,24)">${h.cast}</g>` + SH.tipShadows(h, s.P, HH) + h.svg);
}
// 1a: low along the tiles toward his bed: the sock hangs above, the hand stops under it, index + middle lift toward it, the toes curl
const LOWC = { x: 0.12, y: 0.55, z: 0.15, f: 1100, h0: 760, pitch: 40 };
const W1A = (u) => walkStop(u, 1.5, 0.3, 0.5);
shot("1a", 1, T1A, (u, x) => { const lf = ramp(u, 0.2, 1.0) * (0.85 + 0.15 * Math.sin(x.t * 2.2)); return drift(() => creepAt(x.t, LOWC, { X: 0.08, Z: 0.64, hd: 30, sc: 1.2 }, { gait: GAITW, walk: W1A(u) + 0.4, d: W1A(u) * strideM(GAITW, 1.2), lifts: [1.2 * lf, 1.0 * lf, 0, 0, 0], twitch: 0.3 + 0.7 * ramp(u, 0.6, 1.0) }), 1.18, 1.28, 600, 760, u, x.dur); });
// 1b: from Valeria's mattress edge, 40 degrees down: the hand creeps across the stripe, its candle shadow long on the tiles
const W1B = (u) => 1.5 * u;
const MATC = { x: 0.42, y: 0.55, z: -0.02, f: 1500, h0: 760, pitch: 40 };
shot("1b", 1, T1B, (u, x) => drift(() => creepAt(x.t, MATC, { X: 0.33, Z: 0.52, hd: 8, sc: 1.25 }, { gait: GAITW, walk: W1B(u) + 0.15, d: W1B(u) * strideM(GAITW, 1.25), sy: -1.6, skew: 0.5, props: [["dust", 0.7, 0.3, 0.03, 1], ["crayon", 0.22, 0.38]] }), 1.0, 1.06, 540, 900, u, x.dur));
// ---- beat 2 "They call it La Mano Peluda. The hairy hand." 2a the fingers drum one tap per syllable (cell 5); 2b/2c it climbs his bed leg
// the drum close: its centre from the hand's box averaged over a drum cycle once (the per-frame box jumped when a finger lifted)
const DRUMC = (() => { let ax = 0, ay = 0; for (let i = 0; i < 10; i++) { resetInfo(); SH.drum(5, { drum: i / 10 }); const [x0, y0, x1, y1] = SH.INFO.hand; ax += (x0 + x1) / 20; ay += (y0 + (y1 - y0) * 0.6) / 10; } return [ax, ay]; })();
shot("2a", 2, T2A, (u, x) => { const r = run(() => SH.drum(x.t, { drum: drumPh(x.t) })), k = lerp(1.55, 1.65, ease(clamp(u / x.dur))); return cam2f(r.svg, r.faces, k, DRUMC[0], DRUMC[1], 540, 1150); });   // close on the drumming fingertips
shot("2b", 2, T2B, (u, x) => drift(() => SH.climb(x.t, { rise: 0.06 * ramp(u, 0, x.dur), cam: { ...SH.CLIMB.cam, h0: 1420 } }), 1.0, 1.05, 540, 1100, u, x.dur));   // the camera tilted up: the mattress edge at the top, clear for the caption
shot("2c", 2, T2C, (u, x) => drift(() => SH.climb(x.t, { rise: 0.05 + 0.07 * ramp(u, 0, x.dur), cam: { ...SH.CLIMB.cam, y: 0.34, f: 1900, h0: 1560, pitch: 0 }, lift: 0.4 + 0.3 * ramp(u, 0.3, x.dur) }), 1.0, 1.05, 540, 800, u, x.dur));
// ---- beat 3 "Valeria saw it first." her eyes over the hem slide toward Tomi's bed; the cat lump at her feet breathes (the plant)
shot("3a", 3, () => B(3).at, (u, x) => drift(() => SH.valeriaAwake(x.t, { cam: { ...MN.ROOM.cam.foot, h0: 780 }, vh: { lookX: lerp(-0.3, 0.9, ramp(u, 0.6, 1.4)), lookY: 0.2, fear: lerp(0.2, 0.6, ramp(u, 0.8, 1.6)), blink: blinkAt(x.t, 3) } }), 1.0, 1.16, 540, 1100, u, x.dur), CAP_TOP);   // a slow push toward her eyes and the lump
// ---- beat 4 "It touched her brother's sock." 4a the index reaches and touches the sock on "touched"; 4b the toes twitch away
shot("4a", 4, () => B(4).at, (u, x) => drift(() => SH.sockTouch(x.t, { reach: ramp(x.t, B(4).at + 0.1, WD("L04", "touched") + 0.05), twitch: x.t > WD("L04", "touched") ? 0.5 + 0.5 * Math.sin(x.t * 9) : 0.2 }), 1.0, 1.06, 600, 500, u, x.dur));
const SPRAWL = { x: 0.0, y: 1.25, z: 3.55, f: 1500, h0: 800, pitch: 28, yaw: 22 };
shot("4b", 4, () => WD("L04", "sock") - 0.05, (u, x) => { MN.mood({ candle: 0.8, moon: 0.9 }); const jerk = ramp(u, 0.05, 0.35); return drift(() => SH.roomShot(x.t, { cam: SPRAWL, t: { kick: 0.4 }, twitch: 1, legRot: lerp(4, 18, jerk) + 2 * Math.sin(x.t * 8) * (1 - jerk), legFoot: lerp(30, 12, jerk) }), 1.9, 2.0, 360, 1080, u, x.dur, 180, -120); });
// ---- beat 5 the thief line: 5a it rises on its wrist, palm to us; 5a2 close on the bandaged wrist ("cut off at the wrist");
//      5b its fingers feel along Tomi's leg over the blanket ("still looking"); 5c back to Valeria's face, eyes wide
const HERO5 = { ...MN.UNDER.hero, h0: 1260 };   // the rise framed 260 px lower than the sheet: the fingertips clear the caption band
shot("5a", 5, () => B(5).at, (u, x) => drift(() => SH.thief(x.t, { cam: HERO5, from: "creep", amt: ramp(u, 0.2, 1.6) }), 1.0, 1.06, 540, 1000, u, x.dur));
shot("5a2", 5, () => WD("L05", "the") - 0.3, (u, x) => { const r = run(() => SH.thief(x.t, { cam: HERO5, bristle: 0.55 + 0.35 * ramp(u, 0, x.dur), sway: Math.sin(x.t * 1.7) })), w = SH.INFO.wrist ?? { x: 540, y: 1300 }, k = lerp(1.3, 1.5, ease(clamp(u / x.dur))); return cam2f(r.svg, r.faces, k, w.x, w.y - 80, 540, 1420); });   // the bandaged wrist low in frame, the fingertips under the caption band
shot("5b", 5, () => WD("L05", "still") - 0.2, (u, x) => drift(() => SH.feelBack(x.t, { press: 0.5 + 0.5 * Math.sin(x.t * 3) }), 1.0, 1.05, 540, 900, u, x.dur, -20, 0));
shot("5c", 5, () => WD("L05", "rest") - 0.25, (u, x) => drift(() => SH.holdBreath(x.t, { head: { fear: 0.6, hold: 0.4, lookX: 1, lookY: 0.4, blink: blinkAt(x.t, 5) } }), 1.0, 1.04, 540, 700, u, x.dur), CAP_TOP);
// ---- beat 6 "Valeria knew the rule. Feet under the blanket. Always." 6a she pulls her feet up (the cat dives under, the lump moves with
//      them); 6b she holds her breath. Calm before the storm: slow, quiet
shot("6a", 6, () => B(6).at, (u, x) => drift(() => SH.tuck(x.t, { tuck: ramp(u, 0.3, 2.6), lump: lerp(0.0, 0.35, ramp(u, 0.6, 2.4)), catDX: 14 * ramp(u, 0.4, 2.4), catDY: 6 * ramp(u, 0.4, 2.4), vh: { blink: blinkAt(x.t, 6) } }), 1.0, 1.06, 540, 900, u, x.dur));
shot("6b", 6, () => WD("L06", "feet") - 0.1, (u, x) => drift(() => SH.holdBreath(x.t, { head: { fear: 0.4, hold: ramp(u, 0.3, 1.2), lookX: 0.7, blink: blinkAt(x.t, 7) } }), 1.0, 1.06, 540, 720, u, x.dur), CAP_TOP);
// ---- beat 7 "Then the hand stopped. And turned. Toward her bed." 7a four nail tips in the dark slot, then ALL SOUND OUT; 7b it turns
//      toward the camera (her) and lifts its index
// 7a: close on the four nails in the dark slot (B6: at 1x they were small tags), pushing in while they tap
shot("7a", 7, () => B(7).at, (u, x) => { const r = run(() => SH.ticTic(x.t, { nailUp, glint: 0.6 + 0.4 * ramp(u, 0, 0.6), lift: 0.55 + 0.25 * Math.sin(x.t * 3) * (1 - ramp(u, 0.5, 1.0)) })), k = lerp(1.7, 1.9, ease(clamp(u / x.dur))); return cam2f(r.svg, r.faces, k, 365, 1250, 540, 1250); });
shot("7b", 7, () => WD("L07", "turned") - 0.3, (u, x) => drift(() => SH.sense(x.t, { hd: lerp(-60, -112, ramp(u, 0.1, 0.9)), walk: 1.6 * ramp(u, 0.05, 0.95), lf: ramp(u, 0.5, 1.3) }), 1.0, 1.1, 560, 900, u, x.dur));
// ---- beat 8 "Her brother started to kick in his sleep." Tomi kicks, the foot swings out further over the edge; the hand on the floor below
const W8A = (u) => 0.8 * u;
function kick(t, u) {
  MN.mood({ candle: 0.8, moon: 0.9 });
  const k1 = Math.max(0, Math.sin(u * 5.2)) * ramp(u, 0.2, 0.5), P = (X, Y, Z) => MN.Pc(SPRAWL, X, Y, Z), R = MN.ROOM;
  const wk = W8A(u), dd = wk * strideM(GAITW, 1.0), H0 = { X: R.bedT.x0 - 0.3 + Math.cos(70 * Math.PI / 180) * dd, Z: 4.35 + Math.sin(70 * Math.PI / 180) * dd, hd: 70, sc: 1.0 };
  const h = MN.hand(0, 0, 1, { pose: "creep", gait: GAITW, walk: wk, world: { P, X: H0.X, Z: H0.Z, heading: H0.hd, scale: H0.sc }, rim: 0.8, rimSide: [0.3, -1], rimCol: "#e8a050", wristRim: false, t, end: 0.6, cast: { sy: -1, skew: 0, op: 0.3 } });
  const r = SH.roomShot(t, { cam: SPRAWL, t: { kick: 0.4 + 0.6 * k1 }, twitch: 0.6 + 0.4 * k1, legRot: 4 + 26 * k1, legFoot: 30 - 12 * k1, front: `<g transform="translate(4,10)">${h.cast}</g>` + h.svg });
  SH.INFO.hand = h.bbox; return r;
}
shot("8a", 8, () => B(8).at, (u, x) => drift(() => kick(x.t, u), 1.0, 1.08, 420, 1150, u, x.dur));
// ---- beat 9 "She couldn't scream. She couldn't get out of bed." 9a fear 1.0, lips pressed; 9b her eyes go to her own feet and back
shot("9a", 9, () => B(9).at, (u, x) => drift(() => SH.holdBreath(x.t, { head: { fear: 1, hold: 1, breath: 1, lookX: 0.6, lookY: 0.3, blink: 0 } }), 1.04, 1.12, 540, 700, u, x.dur), CAP_TOP);
shot("9b", 9, () => WD("L09", "she", 1) - 0.1, (u, x) => drift(() => SH.holdBreath(x.t, { head: { fear: 1, hold: 1, lookX: lerp(0.6, -0.2, tri(u, 0.7, 0.6)), lookY: lerp(0.3, -1, tri(u, 0.7, 0.6)), blink: 0 } }), 1.12, 1.16, 540, 700, u, x.dur), CAP_TOP);
// ---- beat 10 "So she reached across... and kept her feet under her own blanket." 10a the flip; 10b her own blanket's foot end, the lump still there
shot("10a", 10, () => B(10).at, (u, x) => drift(() => SH.flip(x.t, { reach: ramp(u, 0.0, 1.2) }), 1.1, 1.15, 200, 0, u, x.dur), CAP_TOP);   // zoomed from the top left: her head lower, Tomi's head sliver leaves the right edge: Tomi's head sliver leaves the right edge
shot("10b", 10, () => WD("L10", "kept") - 0.15, (u, x) => drift(() => SH.valeriaAwake(x.t, { vh: { lookX: 0.2, lookY: 0.9, fear: 0.7, blink: blinkAt(x.t, 10) } }), 1.12, 1.18, 330, 1280, u, x.dur, 60, 0));   // the lump big, her eyes kept whole at the top
// ---- beat 11 "The hand felt the blanket... and slid back into the dark." 11a palm on the blanket over the foot, press, then retreat; 11b it
//      slides back under his bed into the dark, the fringe swings
shot("11a", 11, () => B(11).at, (u, x) => drift(() => SH.feelBack(x.t, { press: 0.5 + 0.5 * Math.sin(x.t * 2.2), retreat: ramp(x.t, WD("L11", "and") - 0.1, WD("L11", "slid") + 0.4) }), 1.0, 1.12, 540, 900, u, x.dur));
const BACKC = { x: 0.42, y: 0.6, z: 0.2, f: 1250, h0: 700, pitch: 45 };
const W11B = (u) => -2.6 * u;
function slideBack(t, u, dur) {
  MN.mood({ candle: 0.55, moon: 1 });
  const s = MN.underBed(t, { cam: BACKC, fringe: 0.6 + 0.3 * Math.sin(t * 2.6), lift: 0.6 * (1 - ramp(u, 0.6, dur)), liftX: 0.5, props: [["dust", 0.7, 0.3, 0.03, 1]] });
  const hd = -100, wk = W11B(u), d = -wk * strideM(0.8, 1.15), hr = hd * Math.PI / 180, X = 0.45 - Math.cos(hr) * d, Z = 0.4 - Math.sin(hr) * d, H0 = { X, Z, hd, sc: 1.15 };   // it backs away wrist first, stepping: the fingertips stay toward us
  const h = MN.hand(0, 0, 1, { pose: "creep", gait: 0.8, walk: wk, world: { P: s.P, X, Z, heading: hd, scale: 1.15 }, rim: 0.8 * (1 - ramp(u, 0.4, dur)), rimSide: [0.3, -1], wristRim: false, t, end: 0.8, cast: { sy: -1, skew: 0, op: 0.3 } });
  SH.INFO.hand = h.bbox;
  return MN.frame(s.back + s.floor + s.light + `<g transform="translate(6,20)">${h.cast}</g>` + SH.tipShadows(h, s.P, H0) + h.svg + s.tomi);
}
shot("11b", 11, () => WD("L11", "slid") + 0.35, (u, x) => drift(() => slideBack(x.t, u, x.dur), 1.0, 1.05, 540, 900, u, x.dur));
// ---- beat 12 "Safe." she lies back, the eyes close, exhale
shot("12a", 12, () => B(12).at, (u, x) => drift(() => SH.relief(x.t, { head: { blink: lerp(0, 0.9, ramp(u, 0.3, 1.0)), relief: ramp(u, 0, 0.8) } }), 1.0, 1.12, 540, 760, u, x.dur, 0, 40), CAP_TOP);
// ---- beat 13 "Then the cat scratched at the door. From the hallway." the scratch first; 13a the hallway; 13b her eyes snap open
shot("13a", 13, () => B(13).at, (u, x) => drift(() => SH.door(x.t), 1.0, 1.07, 640, 1250, u, x.dur));
shot("13b", 13, () => WD("L13", "from") - 0.35, (u, x) => drift(() => SH.holdBreath(x.t, { head: { blink: 1 - ramp(u, 0.15, 0.3), fear: ramp(u, 0.2, 0.5), hold: 1, lookX: 0.2, lookY: 1 } }), 1.08, 1.14, 540, 700, u, x.dur), CAP_TOP);
// ---- beat 14 "So what was at her feet?" the lump at her feet shifts, five finger ridges show, it starts to crawl up
shot("14a", 14, () => B(14).at, (u, x) => drift(() => SH.lumpCrawl(x.t, { lumpZ: lerp(4.8, 4.95, ramp(u, 0.6, x.dur)), fingers: lerp(0.1, 0.7, ramp(u, 0.4, x.dur)) }), 1.0, 1.08, 540, 900, u, x.dur), CAP_TOP);
// ---- beat 15 HELD MOMENT: the ridges crawl up her chest toward her chin, her eyes wide; hard cut on "with you."
shot("15a", 15, () => B(15).at, (u, x) => drift(() => SH.held(x.t, { creep: lerp(0.55, 1.0, ramp(u, 0, x.dur)) }), 1.0, 1.1, 540, 820, u, x.dur), CAP_TOP);

// ---------------------------------------------------------------- timeline
SHOTS.sort((a, b) => a.off() - b.off());
for (const s of SHOTS) s.at = Math.max(0, s.off());
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; });
for (const s of SHOTS) if (s.end - s.at < 0.2) throw new Error("shot too short " + s.id + " " + s.at.toFixed(2) + "-" + s.end.toFixed(2));
export const TIMELINE = SHOTS.map((s) => ({ id: s.id, at: s.at, end: s.end, beat: s.beat }));
// the taps: every landing in the walk shots (0a 0b 1b: walk = 1.1 x frame time) and the drum hits
// a finger lands when fract(walk + GAIT[i]) crosses 0.3 going forward (the end of its swing), or 0 going backward
const landsFn = (wf, t0, t1) => { const out = [], dt = 1 / 600; for (let t = t0; t < t1 - 1e-9; t += dt) { const a = wf(t), b = wf(Math.min(t1, t + dt)); for (const g of GAIT) { if (b > a && Math.floor(a + g - 0.3) !== Math.floor(b + g - 0.3)) out.push(+(t + dt).toFixed(3)); if (b < a && Math.floor(a + g) !== Math.floor(b + g)) out.push(+(t + dt).toFixed(3)); } } return out; };
{ const sh = (id) => S_(id), on = (id, wf) => { const s = sh(id); return landsFn((t) => wf(t - s.at), s.at, s.end); };
  TAPS.push(...landsFn(W0, 0, sh("1a").at), ...on("1a", W1A), ...on("1b", W1B), ...syl()); TAPS.sort((a, b) => a - b);
  for (const [id, wf] of [["8a", W8A], ["11b", W11B]]) LATE_TAPS.push(...on(id, wf).map((t) => ({ t, shot: id }))); }
const shotAt = (time) => { let s = SHOTS[0]; for (const q of SHOTS) if (time >= q.at) s = q; return s; };
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3);
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };

// ---------------------------------------------------------------- captions: upper third at the captions.mjs defaults, moved only when a face or the hand sits there
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
const CAP_DEF = [560, 480, 400, 330, 260];
function capBox(ph, y) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length;
  let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = rows.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
const hit = (b, f) => { const dx = Math.max(b.x0 - f.x, 0, f.x - b.x1), dy = Math.max(b.y0 - f.y, 0, f.y - b.y1); return dx * dx + dy * dy < (f.r + 14) ** 2; };
const facesAt = (t) => render(t).faces;
const CAPCACHE = new Map();
const effPhrase = (ln, pi, s) => { const ph = ln.phrases[pi], ws = ph.ws.filter((w) => ln.at + w[1] >= s.at - 0.05); return ws.length ? { ws, at: ws[0][1] } : null; };
function capY(ln, pi, ph, time) {
  const s = shotAt(time), key = ln.id + ":" + pi + ":" + s.id;
  if (CAPCACHE.has(key)) return CAPCACHE.get(key);
  const t0 = Math.max(s.at, ln.at + ph.at), t1 = Math.min(s.end, pi + 1 < ln.phrases.length ? ln.at + ln.phrases[pi + 1].at : ln.end + 0.3);
  const ts = []; for (let t = t0 + 0.02; t < t1; t += 0.3) ts.push(t); ts.push(Math.max(t0, t1 - 0.03));
  const fs = ts.map((t) => facesAt(Math.min(t, DUR - 0.01))).flat();
  let best = null, bs = 1e9;
  for (const y of s.capPref || CAP_DEF) { const b = capBox(ph, y); const bad = fs.filter((f) => hit(b, f)).length; if (!bad) { best = y; break; } if (bad < bs) { bs = bad; best = y; } }
  CAPCACHE.set(key, best); return best;
}
const phraseAt = (ln, u) => { let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i; return pi; };
const groupAt = (ln, time) => { const s = shotAt(time), u = time - ln.at, pi = phraseAt(ln, u); if (pi < 0) return null; const e = effPhrase(ln, pi, s); return e && u >= e.at - 0.04 ? { pi, ph: e } : null; };
function captions(t) {
  const ln = lineAtTime(t); if (!ln) return "";
  const s = shotAt(t); if (s.at >= ln.end - 1e-6 && t >= s.at) return "";
  const g = groupAt(ln, t); if (!g) return "";
  return captionSvg([g.ph], t - ln.at, { ...OPT, y: capY(ln, g.pi, g.ph, t) });
}
export const SUBS = { on: true };

const RCACHE = new Map();
function render(time) {
  const key = Math.round(time * 1000); if (RCACHE.has(key)) return RCACHE.get(key);
  L.resetIds(); MN.resetIds();
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6), r = s.fn(t - s.at, { t, s, dur: s.end - s.at });
  const out = { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#06040e"/>${r.svg}`, faces: r.faces || [], shot: s.id };
  if (RCACHE.size > 64) RCACHE.clear(); RCACHE.set(key, out); return out;
}
export function parts(time) { const r = render(time); return { pic: r.svg, cap: captions(time), shot: r.shot, faces: r.faces }; }
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));
export function probe(time) {
  const p = parts(time), ln = lineAtTime(time);
  let caption = null, captionLine = null;
  if (SUBS.on && ln && p.cap) { const g = groupAt(ln, time); if (g) { const b = capBox(g.ph, capY(ln, g.pi, g.ph, time)); caption = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; captionLine = ln.id; } }
  return { shot: p.shot, faces: p.faces.filter((f) => !f.hand).map((f, i) => ({ id: "f" + i, x: f.x, y: f.y, r: f.r })), props: [], caption, captionLine };   // the hand is avoided by the captions (capY) but is not a face
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }
