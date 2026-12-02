// Legend: La Mano Peluda, code-drawn ROUGH DRAFT 4 (story v2 after Jonny's draft-1 note; draft 3 = picture polish, same story; shot list: SHOTS-v2.md, lines: lines.json v2).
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
const KEY = /hand|peluda|foot|feet|blanket|sock|safe|bed|grabbed|pulled|arm/i;
export const DEV = process.env.MP_DEV === "1";
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
// long lines are split into phrases of at most ~36 characters so the subtitle stays at 74 px (two rows of <= 19)
const CAPS = { L00: "Your foot's out of|the blanket.", L01: "Pull it back.|Slowly.", L02: "They call it|La Mano Peluda.|The hairy hand.", L03: "If it gets your foot,|it drags you under the bed...|and you're never|seen again.", L05: "Every kid in Mexico|knows the rule.|Feet under the blanket.|Always.", L07: "She couldn't put her feet|on the floor.|So she grabbed his arm,|and pulled.", L09: "Safe.|Feet under the blanket.", L10: "It doesn't wait for your foot|to slip out." };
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
// story v2 (SHOTS-v2.md): beats 10 and 11 have no line (silence, the blanket slides); beat 12 is L10, hard cut on "out."
const CFG = [
  [0, "L00", 2.4, { lead: 0.05, tail: 0.1 }], [1, "L01", 2.6, { lead: 0.1, tail: 0.2 }], [2, "L02", 5.0, { lead: 0.15, tail: 0.2 }],
  [3, "L03", 6.3, { lead: 0.1, tail: 0.3 }], [4, "L04", 2.4, { lead: 0.1, tail: 0.3 }], [5, "L05", 6.0, { lead: 0.2, tail: 0.4 }],
  [6, "L06", 3.0, { lead: 0.35, tail: 0.2 }], [7, "L07", 5.4, { lead: 0.15, tail: 0.4 }], [8, "L08", 3.0, { lead: 0.1, tail: 0.2 }],
  [9, "L09", 4.0, { lead: 0.2, tail: 0.5 }], [10, null, 2.6], [11, null, 2.4], [12, "L10", 2.8, { lead: 0.8, tail: 0.0 }],
];
export const BEAT = {};
{ let cur = 0;
  for (const [nn, id, nom, o = {}] of CFG) {
    const b = { n: nn, line: id, at: cur }; BEAT[nn] = b;
    const need = id ? (o.lead ?? 0.1) + LINE[id].len + (o.tail ?? 0.25) : 0;
    b.dur = Math.max(nom, need); b.end = b.at + b.dur;
    if (id) { LINE[id].at = b.at + (o.lead ?? 0.1); LINE[id].end = LINE[id].at + LINE[id].len; }
    cur = b.end;
  } }
for (let i = 1; i < ORDER.length; i++) if (LINE[ORDER[i]].at < LINE[ORDER[i - 1]].end) throw new Error("voices overlap at " + ORDER[i]);
const B = (k) => BEAT[k];
const WD = (id, w, k = 0) => LINE[id].at + wordAt(LINE[id], w, k), WE = (id, w, k = 0) => LINE[id].at + wordEnd(LINE[id], w, k);
export const WDt = WD, WEt = WE;
export const DUR = +(WE("L10", "out") + 0.08).toFixed(2);   // hard cut on "out."
export const TL_LINES = ORDER.map((id) => LINE[id]);

// ---------------------------------------------------------------- helpers
const ramp = (t, a, b) => ease(clamp((t - a) / Math.max(1e-6, b - a)));
const hz = (k) => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const eo = (t, a, b) => { const q = clamp((t - a) / Math.max(1e-6, b - a)); return 1 - (1 - q) * (1 - q); };   // ease-out 0..1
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
const GAITW = 1.2;   // Sol r1 #16: a long stride (6.6 cm per cycle at 0a's scale): the palm advances between the planted tips
[0.4, 0.6, 0.8, 1.2].forEach((g) => MN.creepStride(g));
const strideM = (g, sc) => MN.creepStride(g) * sc / 100;
// phase of a walk at v cycles/s that stops: full speed until a, then slows linearly to rest over b seconds
const walkStop = (u, v, a, b) => { const q = clamp((u - a) / b) * b; return v * (Math.min(u, a) + q - q * q / (2 * b)); };
const W0 = (tw) => walkStop(tw, 1.5, 1.9, 0.5);
// ---------------------------------------------------------------- the shots
const SHOTS = [];
const shot = (id, beat, off, fn, capPref) => SHOTS.push({ id, beat, off, fn, capPref });
const S_ = (id) => SHOTS.find((s) => s.id === id);
const CAP_HI = [260, 330, 400, 480], CAP_TOP = [330, 260, 400, 480, 560], CAP_LOW = [560, 480, 400, 330, 260];
const F0 = SH.F0;

// ---- beat 0 "Your foot's out of the blanket." 0a FRAME 0 (v2): Tomi asleep, his sock foot over the edge, the hand big on the tiles
//      creeping to it (planted walk); 0b the punch-in on the hand
const F0V = (t) => SH.v2frame0(t, { gait: GAITW, walk: W0(t), d: W0(t) * strideM(GAITW, SH.V2F0.sc) });
shot("0a", 0, () => 0, (u, x) => drift(() => F0V(x.t), 1.0, 1.06, 540, 1150, u, x.dur), CAP_HI);   // Sol r1 #50: the cue in the upper third, off the shin
const HANDC = (() => { const out = []; for (let i = 0; i <= 16; i++) { resetInfo(); F0V(1.1 + 0.1 * i); const [x0, y0, x1, y1] = SH.INFO.hand; out.push([(x0 + x1) / 2, y0 + (y1 - y0) * 0.35]); } return out; })();
const handC = (t) => { const f = Math.min(16, Math.max(0, (t - 1.1) / 0.1)), i = Math.min(15, Math.floor(f)), v = f - i; return [lerp(HANDC[i][0], HANDC[i + 1][0], v), lerp(HANDC[i][1], HANDC[i + 1][1], v)]; };
shot("0b", 0, () => WD("L00", "the") - 0.06, (u, x) => { const r = run(() => F0V(x.t)), [cx, cy] = handC(x.t), k = lerp(1.55, 1.7, ease(clamp(u / x.dur))); return cam2f(r.svg, r.faces, k, cx, cy, 540, 1200); }, CAP_HI);
// ---- beat 1 "Pull it back. Slowly." 1a under his foot, index + middle lift toward the sock; 1b Tomi's face asleep, a small frown
function creepAt(t, cam, H0, o = {}) {
  MN.mood({ candle: o.candle ?? 0.85, moon: 0.9 });
  const s = MN.underBed(t, { cam, fringe: 0.35, twitch: o.twitch ?? 0.3, props: o.props ?? [] }), hd = H0.hd, r = hd * Math.PI / 180, X = H0.X + Math.cos(r) * (o.d ?? 0), Z = H0.Z + Math.sin(r) * (o.d ?? 0), HH = { ...H0, X, Z };
  const h = MN.hand(0, 0, 1, { pose: "creep", flat: false, bristle: 0.35, gait: o.gait, walk: o.walk, lifts: o.lifts, world: { P: s.P, X, Z, heading: hd, scale: H0.sc }, rim: 1, rimSide: [0.3, -1], rimCol: "#bcd2ff", wristRim: false, t, end: 0.8, cast: { sy: o.sy ?? -1.3, skew: o.skew ?? 0.2, op: 0.36 } });
  SH.INFO.hand = h.bbox;
  return MN.frame(s.back + s.floor + s.light + s.tomi + `<g transform="translate(6,24)">${h.cast}</g>` + SH.tipShadows(h, s.P, HH) + h.svg + SH.LIFT());
}
const LOWC = { x: 0.12, y: 0.5, z: 0.15, f: 1100, h0: 900, pitch: 33 };   // Sol r1 #38: sock + ankle with headroom, less dead floor
const W1A = (u) => walkStop(u, 1.5, 0.3, 0.5);
shot("1a", 1, () => B(1).at, (u, x) => { const lf = (0.6 + 0.4 * ramp(u, 0.2, x.dur)) * ramp(u, 0.1, 0.6) * (0.88 + 0.12 * Math.sin(x.t * 11)); return drift(() => creepAt(x.t, LOWC, { X: 0.08, Z: 0.64, hd: 30, sc: 1.2 }, { gait: GAITW, walk: W1A(u) + 0.4, d: W1A(u) * strideM(GAITW, 1.2), lifts: [1.2 * lf, 1.0 * lf, 0, 0, 0], twitch: 0.3 + 0.7 * ramp(u, 0.6, 1.0) }), 1.1, 1.18, 600, 800, u, x.dur); }, CAP_HI);
// draft 3: the hand stays in every shot of the opening: its fingers creep over the edge of his mattress, below his face
const C1B = { x: 0.6, y: 1.2, z: 4.98, f: 1600, h0: 1450, pitch: 62, yaw: 8 };
shot("1b", 1, () => B(1).at + 1.4, (u, x) => { const r = drift(() => SH.tomiFace(x.t, { cam: C1B, lift: true, frown: 0, head: { fear: 0, frown: ramp(u, 0.0, 0.95), press: ramp(u, 0.1, 0.8), hold: 0.5 * ramp(u, 0.3, 1.0) } }), 1.0, 1.06, 540, 900, u, x.dur); return { ...r, svg: r.svg + SH.peekTips(u, x.dur) }; }, CAP_TOP);   // R2 3.3 (director): three fingertips cropped by the bottom frame edge, rising 20 px, staggered 3 frames; none on the quilt
// ---- beat 2 "They call it La Mano Peluda. The hairy hand." 2a the fingers drum one tap per syllable; 2b it climbs his bed leg
const DRUMC = (() => { let ax = 0, ay = 0; for (let i = 0; i < 10; i++) { resetInfo(); SH.drum(5, { drum: i / 10 }); const [x0, y0, x1, y1] = SH.INFO.hand; ax += (x0 + x1) / 20; ay += (y0 + (y1 - y0) * 0.6) / 10; } return [ax, ay]; })();
shot("2a", 2, () => B(2).at, (u, x) => { const r = run(() => SH.drum(x.t, { drum: drumPh(x.t) })), k = lerp(1.55, 1.65, ease(clamp(u / x.dur))); return cam2f(r.svg, r.faces, k, DRUMC[0], DRUMC[1], 540, 1150); });
shot("2b", 2, () => B(2).at + 2.5, (u, x) => drift(() => SH.climb(x.t, { rise: 0.08 * ramp(u, 0, x.dur), cam: { ...SH.CLIMB.cam, h0: 1420 } }), 1.0, 1.06, 540, 1100, u, x.dur));
// ---- beat 3 "If it gets your foot, it drags you under the bed... and you're never seen again." 3a the index touches the sock;
//      3b the dark gap under the bed, the hand's shadow sliding in; 3c the fringe settling, still
shot("3a", 3, () => B(3).at, (u, x) => drift(() => SH.sockTouch(x.t, { reach: ramp(x.t, B(3).at + 0.1, WE("L03", "foot")), dent: ramp(x.t, WE("L03", "foot") - 0.04, WE("L03", "foot") + 0.08) * (1 - 0.5 * ramp(x.t, WE("L03", "foot") + 0.35, WE("L03", "foot") + 0.7)), twitch: x.t > WE("L03", "foot") ? 0.5 + 0.5 * Math.sin(x.t * 9) : 0.2 }), 1.35, 1.42, 700, 380, u, x.dur));   // draft 4: close on the touch (the dent reads; not the same picture as 1a)
shot("3b", 3, () => WD("L03", "drags") - 0.15, (u, x) => drift(() => SH.underGap(x.t, { shadow: ramp(x.t, WD("L03", "drags"), WE("L03", "bed") + 0.3), fringe: 0.6 + 0.4 * ramp(u, 0, 0.8) }), 1.0, 1.1, 540, 1000, u, x.dur));
shot("3c", 3, () => WD("L03", "never") - 0.2, (u, x) => drift(() => SH.underGap(x.t, { fringe: 0.15 + 0.85 * Math.exp(-1.4 * u) * (0.6 + 0.4 * Math.abs(Math.cos(u * 5))), lift: 0.3 * Math.exp(-2 * u) * Math.abs(Math.cos(u * 4)) }), 1.1, 1.3, 540, 1000, u, x.dur));   // R2 6.1: the same camera position and scale as the end of 3b
// ---- beat 4 "Valeria saw it." her eyes over her hem slide to Tomi's bed and widen (no cat)
shot("4a", 4, () => B(4).at, (u, x) => drift(() => SH.valeriaAwake(x.t, { cam: { ...MN.ROOM.cam.foot, h0: 780 }, marks: false, v: { lump: 0 }, vh: { lookX: lerp(-0.3, 0.9, ramp(u, 0.2, 0.9)), lookY: 0.2, fear: lerp(0.2, 0.9, ramp(u, 0.6, 1.4)), blink: blinkAt(x.t, 3) } }), 1.0, 1.14, 540, 1100, u, x.dur), CAP_TOP);
// ---- beat 5 "Every kid in Mexico knows the rule. Feet under the blanket. Always." 5a her feet pull up under the blanket (slow);
//      5b she holds her breath (calm, quiet; one tk stays in the sound)
shot("5a", 5, () => B(5).at, (u, x) => drift(() => SH.tuck(x.t, { tuck: ramp(u, 0.3, 3.0), lump: 0, cat: false, vh: { blink: blinkAt(x.t, 6) } }), 1.0, 1.08, 540, 900, u, x.dur));
shot("5b", 5, () => WD("L05", "feet") - 0.1, (u, x) => drift(() => SH.holdBreath(x.t, { head: { fear: 0.3, hold: ramp(u, 0.0, 0.35), lookX: 0.9, blink: blinkAt(x.t, 7) } }), 1.0, 1.08, 540, 720, u, x.dur), CAP_TOP);
// ---- beat 6 "Then it grabbed him." 6a close on his ankle: the fingers close round the sock on "grabbed", a hard yank;
//      6b wide from the foot end: he slides toward the edge, the blanket dragging, his eyes snap open
const GRAB = () => WD("L06", "grabbed");
shot("6a", 6, () => B(6).at, (u, x) => drift(() => SH.ankleGrab(x.t, { gt: x.t - (GRAB() - 0.4), grip: ramp(x.t, GRAB() - 0.35, GRAB() + 0.05), yank: ramp(x.t, GRAB() + 0.05, GRAB() + 0.3) }), 1.0, 1.1, 540, 900, u, x.dur));
// draft 3: close on his face (C1B, the 1b framing): yanked down the bed, his eyes snap open
shot("6b", 6, () => WE("L06", "him") + 0.25, (u, x) => { const sl = 0.15 + 0.85 * ramp(u, 0, x.dur * 0.8) + 0.04 * Math.sin(x.t * 23) * ramp(u, 0, 0.3), aw = ramp(u, 0.05, 0.25); return drift(() => SH.tomiFace(x.t, { cam: C1B, head: { blink: 0, fear: aw }, tomi: { dx: -0.06 * sl, dz: -0.16 * sl, awake: aw, armDown: true } }), 1.0, 1.05, 540, 800, u, x.dur); });
// ---- beat 7 "She couldn't put her feet on the floor. So she grabbed his arm, and pulled." 7a she lunges across the gap (knees on her
//      bed, feet under her blanket); 7b close: her hand closes on his wrist; 7c the tug, wide from above, the beds shaking
const FLIPC = { x: -0.05, y: 1.3, z: 2.55, f: 2050, h0: 1060, pitch: 20 }, WRISTC = { x: 0.12, y: 1.4, z: 4.5, f: 2100, h0: 760, pitch: 62 };
// Sol r1 #5/#25/#26 (draft 4): 7a the wide ends on the LAST bit of her reach (no contact yet), his arm reaching up to meet hers, the
// hand's grip on his ankle in view; 7b the insert closes her fingers on his forearm on "grabbed"; 7c the wide pull: she braces back
// (elbow bending, lean back), his shoulder and the taut leg between her grip and the hand's
const GRABT = () => WD("L07", "grabbed") + 0.08;
shot("7a", 7, () => B(7).at, (u, x) => drift(() => SH.tug(x.t, { cam: FLIPC, pull: 0.6, reach: 0.9 * ramp(u, 0.1, x.dur - 0.1), armOut: lerp(0.25, 1, ramp(u, 0.6, x.dur - 0.2)), armUp: 3.5 * ramp(u, 0.6, x.dur - 0.2), herPose: "open", gap: 0.1, shake: 0.4 }), 1.1, 1.16, 200, 0, u, x.dur), CAP_TOP);
const GRIPI = { x: 0.18, y: 1.12, z: 4.45, f: 1500, h0: 900, pitch: 30 };   // the insert, side-on: her fist on his raised forearm, his own hand free beyond it
shot("7b", 7, () => WD("L07", "so") - 0.06, (u, x) => drift(() => SH.tug(x.t, { cam: GRIPI, pull: 0.6, reach: lerp(0.9, 1, ramp(x.t, x.s.at, GRABT() - 0.05)), armUp: 3.5, gap: 0.1 * (1 - ramp(x.t, x.s.at + 0.05, x.s.at + 0.35)), grab: ramp(x.t, GRABT() - 0.25, GRABT() + 0.15), bend: 0.4 * ramp(x.t, GRABT() + 0.1, x.s.end), shake: 0.6, grip: false }), 1.0, 1.08, 540, 1000, u, x.dur), CAP_TOP);
const PULLC = { x: 0.11, y: 1.9, z: 3.95, f: 1320, h0: 820, pitch: 56 };   // R2 4.5: 6 % wider (f 1400 -> 1320): his whole face and both ends of the tug in frame
shot("7c", 7, () => WD("L07", "pulled") - 0.2, (u, x) => drift(() => SH.tug(x.t, { cam: PULLC, pull: 0.62 - 0.22 * ramp(u, 0.1, x.dur) + 0.04 * Math.sin(x.t * 9), reach: 1, armUp: lerp(3.5, 1.5, ramp(u, 0, x.dur)), bend: lerp(0.4, 1, ramp(u, 0, 0.5)), lean: lerp(0.1, -0.04, ramp(u, 0, 0.6)), hipBack: ramp(u, 0, 0.5), grab: 1, shake: 1, headLast: true, head: { fear: 0.7, hold: 1 }, tomiHead: { fear: 1, hold: 1 }, dxExtra: -0.06 * ramp(u, 0, 0.5), leg: { rot: 16 - 8 * ramp(u, 0, 0.5), foot: 22, kneeDX: -0.1 + 0.04 * Math.pow(Math.sin(Math.PI * 2 * clamp((u - 0.08) / 0.84)), 2), kneeDY: -0.06, twitch: 0.8 } }), 1.0, 1.04, 540, 900, u, x.dur), CAP_TOP);   // R2 4.4: her hips go back 0.15 m (hipBack), his shoulders come 0.06 m toward her, his leg straightens, the hand + sock slide 0.04 m toward his bed edge and back on each of 2 pulses
// ---- beat 8 "The sock came off." 8a the sock stretches and slips off his foot; 8b the hand drags it into the dark (fast);
//      8c he falls back onto his mattress, both breathing hard
// draft 3: 8a starts in the tug (the hand pulls his foot by the sock, the leg taut and shaking), then the sock slips off
const A8 = () => WD("L07", "pulled") + 0.65;
shot("8a", 8, () => A8(), (u, x) => drift(() => SH.sockSlip(x.t, { slip: 0.75 * ramp(u, 0, 1.2) + 0.25 * ramp(u, 1.1, x.dur - 0.25), drop: ramp(u, x.dur - 0.5, x.dur - 0.08), stretch: 3 + 4 * ramp(x.t, A8(), B(8).at) + 0.8 * Math.sin(x.t * 19) * (1 - ramp(x.t, B(8).at, WE("L08", "off"))) }), 1.0, 1.08, 540, 900, u, x.dur));
const W8B = (u) => -14.5 * u;   // R2 4.8: farther, so the hand and the sock are fully in the dark before the cut
// Sol r1 #7/#8: the sock starts bunched at the pinch, straightens as it drags; the fingers plant and haul the hand backward
// (planted gait) across the moonlit tiles and through the bed's shadow line, the sock last
shot("8b", 8, () => WE("L08", "off") + 0.15, (u, x) => drift(() => SH.dragSock(x.t, { walk: W8B(u), unfold: ramp(u, 0.05, 0.5), Z0: 0.62, ZL: 0.66 }), 1.0, 1.05, 540, 900, u, x.dur));
// Sol r1 #9/#45 (draft 4): the release: he slides back up the bed and drops onto the mattress (a bounce), his bare leg swings up onto
// it, she lets go and sinks back, both panting (open mouths, breath)
shot("8c", 8, () => WE("L08", "off") + 1.05, (u, x) => { const rb = ramp(u, 0.05, 0.45), lg = ramp(u, 0.1, 0.6), pant = 0.5 + 0.5 * Math.sin(x.t * 7);
  return drift(() => SH.tug(x.t, { pull: 0.4 * (1 - rb), tomiDY: -0.05 * eo(u, 0.28, 0.28 + 0.25 / x.dur), reach: 1 - ramp(u, 0.15, 0.7), lean: 0.08 - 0.12 * ramp(u, 0.15, 0.8), grab: 1 - ramp(u, 0.2, 0.4), hipBack: 1 - ramp(u, 0.15, 0.6), armUp: 1.5 * (1 - rb), armOut: 1 - 0.998 * eo(u, 0.4, 0.93), grip: false, shake: 0.2 * (1 - ramp(u, 0, 0.4)),
    leg: { rot: lerp(16, -70, lg), foot: lerp(22, 40, lg), len: lerp(28, 14, lg), kneeDY: lerp(-0.06, 0.02, lg), kneeDX: lerp(-0.1, 0.06, lg), bare: true, twitch: 0.2 }, head: { fear: 0.5, talk: 0.6 * pant, breath: pant }, tomiHead: { fear: 0.3, talk: 0.7 * pant, breath: pant } }), 1.0, 1.05, 540, 1000, u, x.dur); });
// ---- beat 9 "Safe. Feet under the blanket." 9a she tucks his blanket tight round his feet; 9b she lies back, eyes close, exhale
// Sol r1 #10/#11/#33: her arm keeps its length (IK); she leans in from her knees, lifts the dino quilt over his bare foot (in frame)
// and presses the corner down, then starts back toward her pillow before the cut
shot("9a", 9, () => B(9).at, (u, x) => { const back = ramp(u, 0.72, x.dur); return drift(() => SH.lunge(x.t, { cam: { ...SH.TUG_CAM, x: 0.27 }, reach: ramp(u, 0.0, 0.45) * (1 - 0.6 * back), press: ramp(u, 0.45, 0.7), lean: lerp(0.05, 0.3, ramp(u, 0, 0.4)) - 0.3 * back, shDZ: -0.2 * ramp(u, 0, 0.4) * (1 - back), headLast: true, neckBehind: true, cover: ramp(u, 0.3, 0.82), tomi: { dy: -0.05, armOut: 0.002, leg: { rot: -70, foot: 40, len: 14, kneeDY: 0.02, kneeDX: 0.06, bare: true, twitch: 0.1 }, awake: 0.6, head: { fear: 0.2, talk: 0.3 * (0.5 + 0.5 * Math.sin(x.t * 6)) } }, head: { fear: 0.2, hold: 0, lookX: 0.8, lookY: 0.9 } }), 1.0, 1.02, 640, 800, u, x.dur); }, CAP_HI);   // draft 4: Tomi's face fully in frame
shot("9b", 9, () => WD("L09", "feet") - 0.2, (u, x) => drift(() => SH.relief(x.t, { hdx: 0.1 * (1 - eo(u, 0, 0.6)), hdy: 0.025 * (1 - ramp(u, 0, 0.5)), exhale: ramp(u, 0.4, 1.2), head: { blink: lerp(0, 0.95, ramp(u, 0.3, 1.2)), relief: ramp(u, 0, 0.8), breath: 0.5 + 0.5 * Math.sin(x.t * 1.6) } }), 1.16, 1.22, 540, 0, u, x.dur), CAP_HI);   // Sol r1 #33/#44: her head settles onto the pillow, then the exhale drops her chest
// ---- beat 10 (silence) her bed from its foot end, eyes closed; then the blanket starts to slide toward us, slowly, pulled from below
shot("10a", 10, () => B(10).at, (u, x) => drift(() => SH.bedEnd(x.t, { slide: 0.45 * ramp(u, 0.9, x.dur), breath: 0.5 + 0.5 * Math.sin(x.t * 1.8), head: { blink: 1, relief: 0.6 } }), 1.0, 1.08, 540, 1000, u, x.dur));
// ---- beat 11 (no line) 11a her face: eyes open; 11b her bare feet come out into the moonlight, toes curl
shot("11a", 11, () => B(11).at, (u, x) => drift(() => SH.holdBreath(x.t, { z1: 5.56 - lerp(0.45, 0.6, ramp(u, 0, x.dur)), head: { blink: 1 - ramp(u, 0.1, 0.25), fear: ramp(u, 0.2, 0.6), hold: 1, lookX: 0.1, lookY: 1 } }), 1.04, 1.12, 540, 700, u, x.dur), CAP_TOP);   // Sol r1 #34: the hem is where the wides have it (sliding off her chest)
shot("11b", 11, () => B(11).at + 1.0, (u, x) => drift(() => SH.bedEnd(x.t, { slide: 0.6 + 1.0 * ramp(u, 0, x.dur), curl: ramp(u, 0.6, x.dur), head: { blink: 0, fear: 1, lookY: 1, turn: 0.12 * Math.sin(x.t * 2.3), tilt: 4 * Math.sin(x.t * 1.7) } }), 1.05, 1.12, 540, 900, u, x.dur));   // Sol r1 #46: her face stays clear; a small head movement
// ---- beat 12 "It doesn't wait for your foot to slip out." five fingers rise over the bed end, moon-rimmed; HARD CUT on "out."
shot("12a", 12, () => B(12).at, (u, x) => drift(() => SH.bedEnd(x.t, { slide: 1.6, curl: lerp(1, 0.6, ramp(u, 0.3, 0.5)) + 0.4 * ramp(u, 0.5, 0.8), recoil: ramp(u, 1.1, 1.6), recoilR: ramp(u, 1.2, 1.7), rise: ramp(u, 0.1, x.dur - 0.3), head: { blink: 0, fear: 1, hold: 1, lookY: 1, turn: 0.12 * Math.sin(x.t * 2.3), tilt: 4 * Math.sin(x.t * 1.7) } }), 1.1, 1.2, 540, 1000, u, x.dur), CAP_TOP);   // R2 5.6: once the fingers clear the rail both feet draw back 0.12 m over 0.5 s (staggered 3 frames); R2 5.4: her eyes keep looking down

// R2 group 2 (captions): 0b upper left beside the leg; 6a left of the calf; 7c up between the faces
S_("0b").capX = 270; S_("6a").capXs = [270, 250]; S_("6a").capW = 440; S_("6a").capPref = [260, 330, 400]; S_("7c").capXs = [600, 640, 560, 680]; S_("7c").capW = 470; S_("7c").capPref = [330, 230, 200, 260, 400];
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
  TAPS.push(...landsFn(W0, 0, sh("1a").at), ...on("1a", W1A), ...syl()); TAPS.sort((a, b) => a - b);
  LATE_TAPS.push(...on("8b", W8B).map((t) => ({ t, shot: "8b" }))); }const shotAt = (time) => { let s = SHOTS[0]; for (const q of SHOTS) if (time >= q.at) s = q; return s; };
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3);
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };

// ---------------------------------------------------------------- captions: upper third at the captions.mjs defaults, moved only when a face or the hand sits there
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
const CAP_DEF = [560, 480, 400, 330, 260];
function capBox(ph, y, x = 540, wd = OPT.width) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length;
  let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len)), fs = Math.min(OPT.maxFs, Math.round(wd / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = rows.length * fs * 1.08 + 12;
  return { x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
const hit = (b, f) => { const dx = Math.max(b.x0 - f.x, 0, f.x - b.x1), dy = Math.max(b.y0 - f.y, 0, f.y - b.y1); return dx * dx + dy * dy < (f.r + 14) ** 2; };
const facesAt = (t) => render(t).faces;
const CAPCACHE = new Map();
const effPhrase = (ln, pi, s) => { const ph = ln.phrases[pi], ws = ph.ws;   // Sol r1 #47/#49: a phrase never resets at a cut (the cuts sit on phrase breaks instead)
   return ws.length ? { ws, at: ws[0][1] } : null; };
function capY(ln, pi, ph, time) {   // -> [x, y]: the first (x, y) in the shot's lists whose box clears every face and the hand over the phrase
  const s = shotAt(time), key = ln.id + ":" + pi + ":" + s.id;
  if (CAPCACHE.has(key)) return CAPCACHE.get(key);
  const t0 = Math.max(s.at, ln.at + ph.at), t1 = Math.min(s.end, pi + 1 < ln.phrases.length ? ln.at + ln.phrases[pi + 1].at : ln.end + 0.3);
  const ts = []; for (let t = t0 + 0.02; t < t1; t += 0.3) ts.push(t); ts.push(Math.max(t0, t1 - 0.03));
  const fs = ts.map((t) => facesAt(Math.min(t, DUR - 0.01))).flat();
  let best = null, bs = 1e9;
  outer: for (const x of s.capXs ?? [s.capX ?? 540]) for (const y of s.capPref || CAP_DEF) { const b = capBox(ph, y, x, s.capW ?? OPT.width); const bad = fs.filter((f) => hit(b, f)).length; if (!bad) { best = [x, y]; break outer; } if (bad < bs) { bs = bad; best = [x, y]; } }
  CAPCACHE.set(key, best); return best;
}
const phraseAt = (ln, u) => { let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i; return pi; };
const groupAt = (ln, time) => { const s = shotAt(time), u = time - ln.at, pi = phraseAt(ln, u); if (pi < 0) return null; const e = effPhrase(ln, pi, s); return e && u >= e.at - 0.04 ? { pi, ph: e } : null; };
function captions(t) {
  const ln = lineAtTime(t); if (!ln) return "";
  const s = shotAt(t); if (s.at >= ln.end - 1e-6 && t >= s.at) return "";
  const g = groupAt(ln, t); if (!g) return "";
  const [cx, cy] = capY(ln, g.pi, g.ph, t); return captionSvg([g.ph], t - ln.at, { ...OPT, y: cy, x: cx, width: shotAt(t).capW ?? OPT.width });
}
export const SUBS = { on: true };

const LIFTS = { "0a": 0.22, "0b": 0.22, "1a": 0.38, "1b": 0.28, "2a": 0.4, "2b": 0.42 };   // R2 3.2: a lifted shadow fill in the opening (no near-black; darkest large area >= luma 28)
const RCACHE = new Map();
function render(time) {
  const key = Math.round(time * 1000); if (RCACHE.has(key)) return RCACHE.get(key);
  L.resetIds(); MN.resetIds();
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6); SH.LIFTOPT.a = LIFTS[s.id] ?? 0.17; const r = s.fn(t - s.at, { t, s, dur: s.end - s.at });
  const out = { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#06040e"/>${r.svg}`, faces: r.faces || [], shot: s.id };
  if (RCACHE.size > 64) RCACHE.clear(); RCACHE.set(key, out); return out;
}
export function parts(time) { const r = render(time); return { pic: r.svg, cap: captions(time), shot: r.shot, faces: r.faces }; }
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));
export function probe(time) {
  const p = parts(time), ln = lineAtTime(time);
  let caption = null, captionLine = null;
  if (SUBS.on && ln && p.cap) { const g = groupAt(ln, time); if (g) { const [cx, cy] = capY(ln, g.pi, g.ph, time), b = capBox(g.ph, cy, cx, shotAt(time).capW ?? OPT.width); caption = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; captionLine = ln.id; } }
  return { shot: p.shot, faces: p.faces.filter((f) => !f.hand).map((f, i) => ({ id: "f" + i, x: f.x, y: f.y, r: f.r })), props: [], caption, captionLine };   // the hand is avoided by the captions (capY) but is not a face
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }
