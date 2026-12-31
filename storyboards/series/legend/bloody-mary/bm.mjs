// Legend: Bloody Mary, code-drawn ROUGH DRAFT 1 (shots: SHOTS.md, lines: lines.json, designs: tools/svg2d/lib/legend-mary.mjs,
// approved stills: tools/svg2d/scenes/mary-sheet.mjs cells, drawn here at the board's own time through SC.cell(i, t)).
//   node storyboards/series/legend/bloody-mary/bm-render.mjs <out-subs.mp4> [<out-nosubs.mp4>|-] [--from s --to s]
// Voice-led like hidebehind/hb.mjs: each line starts when the previous line's last sound has ended (+ a gap); no voice is cut.
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as BM from "../../../../tools/svg2d/lib/legend-mary.mjs";
import * as SC from "../../../../tools/svg2d/scenes/mary-sheet.mjs";
import { attachedArm } from "../../../../tools/svg2d/lib/limbs.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { lerp, clamp, ease, n } = L;

export const W = 1080, H = 1920, FPS = 30;
const VO = "out/legend-mary/vo", SPEC = JSON.parse(readFileSync("storyboards/series/legend/bloody-mary/lines.json", "utf8"));
const KEY = /mirror|mary|glass|three|reflection|window|asleep|not|eyes|face|wait/i;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
const CAPS = { L05: "Say it three times in the dark...|and she comes through the glass.", L15: "Her mom was asleep.|Her mom in the mirror...|was not.", L16: "Old families covered every mirror|in a house where someone had died.|Now Mia knew why.", L25: "She doesn't need a mirror.|Just glass...|and your face in it." };
const capText = (ln) => { if (CAPS[ln.id]) return CAPS[ln.id]; const ws = ln.text.split(/\s+/), tot = ln.text.length, k = Math.ceil(tot / 36); if (k < 2) return ln.text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) out.push([]); out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
export const LINE = Object.fromEntries(SPEC.lines.map(([id, who, text]) => [id, { id, who, text }]));
for (const ln of Object.values(LINE)) {
  ln.cuts = [];
  if (!existsSync(`${VO}/${ln.id}.words.json`) || !existsSync(`${VO}/${ln.id}.wav`)) throw new Error("missing voice " + ln.id);
  let { sr, s } = readWav(`${VO}/${ln.id}.wav`);
  // long stretches of REAL silence (< -55 dBFS, >= 0.5 s, strictly between two sounds) are shortened to 0.3 s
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

export const ORDER = SPEC.lines.map(([id]) => id);
// breath after the previous line's last sound. L06 0.7: the turn to "earlier" (calm strings). L13 1.5: the candle drops,
// she runs. L16 2.4: she backs out of Mom's room without a sound. L18b 2.0: calm on the bags. L22 1.4: the drawer slam,
// the hiss, silence. L25 2.4: the phone buzzes, she lifts it.
const GAP = { L01: 0.3, L02: 0.45, L03: 0.45, L04: 0.45, L05: 0.5, L06: 1.0, L07: 0.45, L08: 0.6, L09: 0.45, L10: 0.5, L11: 0.45, L12: 0.5, L13: 1.8, L14: 0.5, L15: 0.5, L16: 2.8, L17: 0.5, L18: 0.5, L18b: 2.4, L19: 0.3, L20: 0.5, L21: 0.5, L22: 1.8, L23: 0.5, L23a: 0.4, L23b: 0.5, L24: 0.6, L25: 2.8 };
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.end + GAP[id] : 0; ln.end = ln.at + ln.len; prev = ln; } }
for (let i = 1; i < ORDER.length; i++) if (LINE[ORDER[i]].at < LINE[ORDER[i - 1]].end) throw new Error("voices overlap at " + ORDER[i]);
export const DUR = +(LINE.L25.at + LINE.L25.len + 0.8).toFixed(2);   // cut on "it" + 0.8 s
export const TL_LINES = ORDER.map((id) => LINE[id]);

// ---------------------------------------------------------------- helpers
const talkAt = (ln, lu) => clamp(ln.env[Math.round(lu * FPS)] ?? 0);
const D2R = Math.PI / 180;
const E = (v) => ease(clamp(v));
const pulse = (u, c, w = 0.09) => clamp(1 - Math.abs(u - c) / w);
const LN = (id) => LINE[id], WD = (id, w, k = 0) => LINE[id].at + wordAt(LINE[id], w, k);
const TALK = (x, who) => (x.ln && x.ln.who === who ? talkAt(x.ln, x.lu) : 0);
const C = BM.C, GR = SC.GR, OVER = SC.OVER;
const HALLW = `<path d="M1080,180 L1080,520 L120,1480 L0,1480 L0,1260 Z" fill="#f0b860" opacity="0.3" style="mix-blend-mode:screen"/>`;
const momMirror = (bw, bh, mary = 0) => `<g transform="scale(${(bw / 620).toFixed(4)})">${SC.momB(620, bh * 620 / bw, undefined, mary)}</g>`;   // mary 0..1: MARY-V7 C11
// the hall with the coat over its mirror, Mia with the towel over her forearm (cell 66, here with her eyes and walk free)
function hallMia(tt, o) {
  const h = BM.hall(tt, { coatOver: 1 }), m = BM.fig({ who: "mia", x: o.x, y: 1760, k: 7.6, turn: o.turn ?? 0.45, lean: 4, blink: o.blink, fear: 0.6, mouth: "press", wN: o.wN ?? [36, -112], hN: "open", wF: [26, -84], hF: "open", eF: 1, step: o.step, lt: { dir: [-1, -0.3], col: C.moon, a: 0.5 } }, tt), a = m.hand.F, I = BM.INK;
  const d = `M${a.x - 70},${a.y - 8} Q${a.x - 30},${a.y - 22} ${a.x + 10},${a.y - 10} L${a.x + 22},${a.y + 230} Q${a.x - 6},${a.y + 250} ${a.x - 24},${a.y + 236} L${a.x - 30},${a.y + 40} L${a.x - 52},${a.y + 196} Q${a.x - 76},${a.y + 210} ${a.x - 96},${a.y + 190} Z`;
  return h.svg + BM.contact(o.x, 1760, 90, 0.5, 0.25) + m.svg + `<path d="${d}" fill="#e8e0d0" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>` + `<path d="M${a.x - 92},${a.y + 160} L${a.x - 54},${a.y + 166} M${a.x - 20},${a.y + 196} L${a.x + 18},${a.y + 200}" stroke="#4f8fae" stroke-width="9"/>` + h.light;
}

// ---------------------------------------------------------------- draft1b helpers (sets only; people stay in BM.fig / BM.headAt)
const INK = BM.INK;
const pts = (a) => a.map((p) => `${n(p[0])},${n(p[1])}`).join(" ");
const poly = (a, fill, ex = "") => `<polygon points="${pts(a)}" fill="${fill}" ${ex}/>`;
const R = (x, y, w, h, fill) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"/>`;
const R2 = (x, y, w, h, fill) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"/>`;
// INSERT ARMS (Jonny's watch item): a sleeve that enters from ONE frame edge, tapers from the edge (width cw/0.72) to the cuff (cw), a cuff band 0.18 cw tall with one fold line, one soft crease,
// 0.25 cw of bare wrist, then a simple mitten with a thumb (width 1.05 cw, length 1.35 x its width). h = the mitten's centre in screen px, ang = direction from the hand to the arm's origin (deg, 0 = right,
// -90 = up), lt = where the light comes from (rim light on that edge). The visible arm stays under 40 % of the frame diagonal.
function insertArm(h, o = {}) {
  const ang = o.ang ?? -32, a = ang * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), cw = o.cw ?? 100, hw = 1.05 * cw, hl = 1.35 * hw, lt = o.lt ?? [0, -1];
  const wx = h.x + ux * hl / 2, wy = h.y + uy * hl / 2;
  let tE = Infinity; for (const [v, d, lim] of [[wx, ux, ux > 0 ? W : 0], [wy, uy, uy > 0 ? H : 0]]) if (Math.abs(d) > 1e-6) { const q = (lim - v) / d; if (q > 0) tE = Math.min(tE, q); }
  const len = Math.min(tE + 60, 0.4 * Math.hypot(W, H) + 60), px = -uy, py = ux, side = (px * lt[0] + py * lt[1]) >= 0 ? 1 : -1;
  const c0 = 0.25 * cw, c1 = c0 + 0.18 * cw, e = cw / 0.72, wAt = (x) => cw + (e - cw) * clamp((x - c1) / Math.max(1, len - c1)), P = (x, y) => `${n(x)},${n(y)}`;
  let g = "";
  // sleeve body (tapered) + shade on the side away from the light
  g += `<path d="M${P(c1, -cw / 2)} L${P(len, -e / 2)} L${P(len, e / 2)} L${P(c1, cw / 2)} Z" fill="${C.mPj}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`;
  g += `<path d="M${P(c1, -side * cw / 2)} L${P(len, -side * e / 2)} L${P(len, -side * e * 0.18)} L${P(c1, -side * cw * 0.2)} Z" fill="${C.mPjS}" opacity="0.5"/>`;
  // one soft fold crease
  const fx = c1 + (len - c1) * 0.42, fw = wAt(fx);
  g += `<path d="M${P(fx - 14, -fw * 0.46)} Q${P(fx + 12, -fw * 0.1)} ${P(fx - 6, fw * 0.46)}" fill="none" stroke="${C.mPjS}" stroke-width="9" opacity="0.4" stroke-linecap="round"/><path d="M${P(fx - 4, -fw * 0.44)} Q${P(fx + 20, -fw * 0.1)} ${P(fx + 4, fw * 0.44)}" fill="none" stroke="${C.mPjHi}" stroke-width="4" opacity="0.35" stroke-linecap="round"/>`;
  // wrist skin, cuff band with one fold line
  g += `<path d="M0,${n(-0.27 * cw)} L${n(c0 + 3)},${n(-0.3 * cw)} L${n(c0 + 3)},${n(0.3 * cw)} L0,${n(0.27 * cw)} Z" fill="${C.mSkin}" stroke="${INK}" stroke-width="3"/>`;
  g += `<path d="M${P(c0, -cw / 2)} L${P(c1, -cw / 2)} L${P(c1, cw / 2)} L${P(c0, cw / 2)} Z" fill="${C.mPjHi}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${P((c0 + c1) / 2, -cw / 2)} L${P((c0 + c1) / 2 + 3, cw / 2)}" stroke="${C.mPjS}" stroke-width="2.4"/>`;
  // mitten with a thumb on the lit side's far edge
  const t0 = -side;   // the thumb sits on the side away from the light (its shadow edge)
  g += `<path d="M0,${n(-0.36 * hw)} C${P(-0.15 * hl, -0.5 * hw)} ${P(-0.7 * hl, -0.52 * hw)} ${P(-0.92 * hl, -0.26 * hw)} Q${P(-hl, 0)} ${P(-0.92 * hl, 0.26 * hw)} C${P(-0.7 * hl, 0.52 * hw)} ${P(-0.15 * hl, 0.5 * hw)} ${P(0, 0.36 * hw)} Z" fill="${C.mSkin}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`;
  g += `<path d="M${P(-0.28 * hl, t0 * 0.42 * hw)} Q${P(-0.4 * hl, t0 * 0.78 * hw)} ${P(-0.62 * hl, t0 * 0.62 * hw)} Q${P(-0.6 * hl, t0 * 0.4 * hw)} ${P(-0.5 * hl, t0 * 0.3 * hw)} Z" fill="${C.mSkin}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  g += `<path d="M${P(-0.3 * hl, -t0 * 0.3 * hw)} Q${P(-0.6 * hl, -t0 * 0.22 * hw)} ${P(-0.82 * hl, -t0 * 0.14 * hw)}" fill="none" stroke="${C.mSkinS}" stroke-width="3" opacity="0.5"/>`;
  // rim light along the edge nearest the light: sleeve, cuff, mitten
  g += `<path d="M${P(c1, side * (cw / 2 - 3))} L${P(len, side * (e / 2 - 3))}" stroke="#ffe8cc" stroke-width="5" opacity="0.55" stroke-linecap="round"/><path d="M${P(c0, side * (cw / 2 - 2))} L${P(c1, side * (cw / 2 - 2))}" stroke="#fff3e0" stroke-width="4" opacity="0.7"/><path d="M${P(-0.1 * hl, side * 0.45 * hw)} Q${P(-0.6 * hl, side * 0.5 * hw)} ${P(-0.88 * hl, side * 0.28 * hw)}" fill="none" stroke="#fff0dc" stroke-width="4" opacity="0.6" stroke-linecap="round"/>`;
  return `<g transform="translate(${n(wx)},${n(wy)}) rotate(${n(ang)})">${g}</g>`;
}
// the elbow that makes a two-segment arm (upper a, forearm b) reach the wrist W from the shoulder S: the lower of the two solutions (px)
function elbowSolve(S, W, a, b) { const dx = W.x - S.x, dy = W.y - S.y, d = Math.min(Math.hypot(dx, dy), a + b - 0.5), x = (a * a - b * b + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, a * a - x * x)), ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy), e1 = { x: S.x + ux * x - uy * hh, y: S.y + uy * x + ux * hh }, e2 = { x: S.x + ux * x + uy * hh, y: S.y + uy * x - ux * hh }; return e1.y > e2.y ? e1 : e2; }
const SIN = (t, w, ph = 0) => Math.sin(t * w + ph);
// the towel over a forearm (hand point a), sc = figure k / 7.6, sw = swing deg
function towelArm(a, sw = 0, sc = 1) {
  const d = `M${a.x - 70},${a.y - 8} Q${a.x - 30},${a.y - 22} ${a.x + 10},${a.y - 10} L${a.x + 22},${a.y + 230} Q${a.x - 6},${a.y + 250} ${a.x - 24},${a.y + 236} L${a.x - 30},${a.y + 40} L${a.x - 52},${a.y + 196} Q${a.x - 76},${a.y + 210} ${a.x - 96},${a.y + 190} Z`;
  return `<g transform="translate(${n(a.x)},${n(a.y)}) scale(${sc.toFixed(3)}) rotate(${n(sw)}) translate(${n(-a.x)},${n(-a.y)})"><path d="${d}" fill="#e8e0d0" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${a.x - 92},${a.y + 160} L${a.x - 54},${a.y + 166} M${a.x - 20},${a.y + 196} L${a.x + 18},${a.y + 200}" stroke="#4f8fae" stroke-width="9"/><path d="M${a.x - 74},${a.y - 12} Q${a.x - 30},${a.y - 26} ${a.x + 12},${a.y - 14} L${a.x + 12},${a.y + 10} Q${a.x - 30},${a.y - 2} ${a.x - 74},${a.y + 10} Z" fill="#d9ccb4" stroke="${INK}" stroke-width="2.4"/></g>`;   /* FIX 36: the top fold wraps the forearm by 22 px */
}
// Draft 5b (director): the towel as soft cloth DRAPED over a visible forearm (E = elbow, Wr = wrist, same units as H = Mia's head height).
// The cloth covers the forearm from 12 % of its length for min(0.8H, 0.75 x forearm), so the sleeve shows at the elbow end and the mitten past
// the cloth; its top is the round fold over the arm; two layers hang 0.9H: the front (warm cream, one pair of blue stripes on its lower hem) is
// 0.19H (~40 px) shorter than the back (muted lilac underside); each hem is ONE wavy line with 2 soft dips of 0.05H (~10 px); the sides taper
// 10 % toward the hem; sw = the hanging layers' sway (deg) about the fold
function towelDrape(E, Wr, H, sw = 0) {
  const P = (q) => `${n(q[0])},${n(q[1])}`, smooth = (q) => { let d = `M${P(q[0])}`; for (let i = 0; i < q.length - 1; i++) { const a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], e = q[Math.min(q.length - 1, i + 2)]; d += ` C${P([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${P([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${P(c)}`; } return d; }, dx = Wr.x - E.x, dy = Wr.y - E.y, Lf = Math.hypot(dx, dy) || 1, ux = dx / Lf, uy = dy / Lf, nx = uy * (ux >= 0 ? 1 : -1), ny = -Math.abs(ux);   // n: the arm's upward normal
  const sp = Math.min(0.46 * H, 0.55 * Lf), s0 = 0.52 * Lf - sp / 2, s1 = s0 + sp, rA = 0.085 * H,   /* the cloth sits mid-forearm: sleeve shows at both ends */ at = (s, o) => [E.x + ux * s + nx * o, E.y + uy * s + ny * o];
  // the round fold over the forearm: an arc from one rounded end over the arm (apex 1.7 x the sleeve radius) to the other
  const eL = at(s0 - 0.3 * rA, -0.2 * rA), eR = at(s1 + 0.3 * rA, -0.2 * rA), roll = [eL, at(s0 - 0.15 * rA, 0.8 * rA), at(s0 + 0.25 * sp, 1.25 * rA), at(s0 + 0.55 * sp, 1.32 * rA), at(s1 - 0.1 * sp, 1.15 * rA), at(s1 + 0.15 * rA, 0.7 * rA), eR];
  const xl = Math.min(eL[0], eR[0]), xr = Math.max(eL[0], eR[0]), w = xr - xl, yt = (eL[1] + eR[1]) / 2, cx = (xl + xr) / 2;
  const side = (len, ox, dd) => { const hy = yt + len, a = xl + ox, b = xr + ox, il = a + 0.05 * w, ir = b - 0.05 * w, hem = `Q${P([lerp(il, ir, 0.22), hy + 2 * dd])} ${P([lerp(il, ir, 0.52), hy - 0.2 * dd])} Q${P([lerp(il, ir, 0.8), hy + 1.7 * dd])} ${P([ir, hy - 0.4 * dd])}`;   /* sides taper 5% each (10%) to a hem of 2 soft dips */
    return { hy, il, ir, dd, fill: `M${P([a, yt - 0.04 * H])} L${P([il, hy])} ${hem} L${P([b, yt - 0.04 * H])} Z`, line: `M${P([a, yt])} L${P([il, hy])} ${hem} L${P([b, yt])}` }; };
  const back = side(0.9 * H, -0.1 * w, 0.045 * H), front = side(0.9 * H - 0.19 * H, 0, 0.05 * H);   // the back layer hangs 0.19H (~40 px) below the front
  const wave = (y0) => `M${P([front.il - 6, y0])} Q${P([lerp(front.il, front.ir, 0.25), y0 + 2 * front.dd])} ${P([lerp(front.il, front.ir, 0.5), y0])} Q${P([lerp(front.il, front.ir, 0.75), y0 + 2 * front.dd])} ${P([front.ir + 6, y0])}`;
  let hang = `<path d="${back.fill}" fill="#a996b8"/><path d="${back.line}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  hang += `<clipPath id="bmTd"><path d="${front.fill}"/></clipPath><path d="${front.fill}" fill="#eddcbf"/><g clip-path="url(#bmTd)">` +
    `<path d="${wave(front.hy - 0.12 * H)} ${wave(front.hy - 0.075 * H)}" fill="none" stroke="#4f8fae" stroke-width="${n(0.03 * H)}"/>` +
    `<path d="M${P([cx + 0.18 * w, yt + 0.1 * H])} Q${P([cx + 0.24 * w, yt + 0.35 * H])} ${P([cx + 0.2 * w, front.hy - 0.05 * H])}" fill="none" stroke="#cbb898" stroke-width="${n(0.024 * H)}" opacity="0.7"/>` +   /* two soft creases, no cylinder shading */
    `<path d="M${P([xl - 5, yt + 2])} Q${P([cx, yt + 0.09 * H])} ${P([xr + 5, yt + 2])}" fill="none" stroke="#cdb995" stroke-width="${n(0.035 * H)}" opacity="0.8"/>` +   /* the shadow under the fold */
    `<path d="M${P([cx - 0.12 * w, yt + 0.12 * H])} Q${P([cx - 0.07 * w, yt + 0.38 * H])} ${P([cx - 0.14 * w, front.hy - 0.18 * H])}" fill="none" stroke="#cbb898" stroke-width="${n(0.028 * H)}" opacity="0.7"/></g>` +
    `<path d="${front.line}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  const rollD = `${smooth(roll)} L${P([eR[0], yt + 0.02 * H])} L${P([eL[0], yt + 0.02 * H])} Z`;
  return `<g transform="rotate(${n(sw)} ${n(cx)} ${n(yt)})">${hang}</g><path d="${rollD}" fill="#eddcbf"/><path d="${smooth(roll)}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="${smooth([at(s0 + 0.05 * sp, 0.9 * rA), at(s0 + 0.5 * sp, 1.15 * rA), at(s0 + 0.95 * sp, 0.9 * rA)])}" fill="none" stroke="#fff3dc" stroke-width="${n(0.025 * H)}" opacity="0.6"/>`;   // a highlight along the fold
}
// one-point view down the hall: walls, boards, the runner, a side door, the hall mirror (coat over it), the far doorway.
// o.far "bath" (dark, a faint mirror glint, the door leaf open) | "living" (warm, o.inDoor drawn inside the opening)
function hallDeep(t, o = {}) {
  const ex = o.ex ?? 540, e = { x0: ex - 150, x1: ex + 150, y0: 560, y1: 1060 }, warm = o.far === "living";
  const LW = (d, v) => { const yf = lerp(1920, e.y1, d), yc = lerp(0, e.y0, d); return [lerp(0, e.x0, d), lerp(yf, yc, v)]; };
  const RW = (d, v) => { const yf = lerp(1920, e.y1, d), yc = lerp(0, e.y0, d); return [lerp(1080, e.x1, d), lerp(yf, yc, v)]; };
  const FL = (d, s) => [lerp(lerp(0, 1080, s), lerp(e.x0, e.x1, s), d), lerp(1920, e.y1, d)];
  let s = poly([[0, 0], [1080, 0], [e.x1, e.y0], [e.x0, e.y0]], "#20263f") + poly([[0, 0], [e.x0, e.y0], [e.x0, e.y1], [0, 1920]], "#3b4572") + poly([[1080, 0], [e.x1, e.y0], [e.x1, e.y1], [1080, 1920]], "#313a63") + poly([[0, 1920], [e.x0, e.y1], [e.x1, e.y1], [1080, 1920]], "#4f3a33") + poly([[e.x0, e.y0], [e.x1, e.y0], [e.x1, e.y1], [e.x0, e.y1]], "#2e3658");
  let b = ""; for (let i = 1; i < 12; i++) { const p = FL(0, i / 12), q = FL(1, i / 12); b += `M${n(p[0])},${n(p[1])} L${n(q[0])},${n(q[1])} `; }
  s += `<path d="${b}" stroke="#36261f" stroke-width="3" opacity="0.7"/>` + poly([LW(0, 0), LW(1, 0), LW(1, 0.05), LW(0, 0.05)], "#cfc6b4", `opacity="0.45"`) + poly([RW(0, 0), RW(1, 0), RW(1, 0.05), RW(0, 0.05)], "#cfc6b4", `opacity="0.45"`);
  s += poly([FL(0, 0.24), FL(1, 0.36), FL(1, 0.64), FL(0, 0.76)], "#8a3434", `stroke="${INK}" stroke-width="3"`) + poly([FL(0, 0.29), FL(1, 0.39), FL(1, 0.61), FL(0, 0.71)], "none", `stroke="#d9a860" stroke-width="6" opacity="0.55"`);
  const SW = o.mirSide === 1 ? LW : RW, MW = o.mirSide === 1 ? RW : LW;
  s += poly([SW(0.3, 0), SW(0.52, 0), SW(0.52, 0.8), SW(0.3, 0.8)], "#4a3f5e", `stroke="${INK}" stroke-width="3"`) + `<circle cx="${n(SW(0.33, 0.4)[0])}" cy="${n(SW(0.33, 0.4)[1])}" r="9" fill="#c9b47a"/>`;
  s += poly([MW(0.2, 0.36), MW(0.48, 0.36), MW(0.48, 0.8), MW(0.2, 0.8)], "#9a7a4a", `stroke="${INK}" stroke-width="3"`) + poly([MW(0.22, 0.39), MW(0.46, 0.39), MW(0.46, 0.77), MW(0.22, 0.77)], "#1a2038");
  if (o.coat) {
    const hk = MW(0.34, 0.86), sw = 1.6 * SIN(t, 1.5) + 0.8 * SIN(t, 3.7, 1), c = [MW(0.17, 0.25), MW(0.51, 0.27), MW(0.5, 0.79), MW(0.18, 0.81)], m0 = MW(0.34, 0.27), m1 = MW(0.34, 0.8);
    s += `<g transform="rotate(${n(sw)} ${n(hk[0])} ${n(hk[1])})">` + poly(c, "#5a4640", `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`) + poly([MW(0.27, 0.81), MW(0.34, 0.66), MW(0.41, 0.8)], "#46352f", `stroke="${INK}" stroke-width="2.4"`) + `<path d="M${n(m0[0])},${n(m0[1])} L${n(m1[0])},${n(m1[1])}" stroke="${INK}" stroke-width="2.4"/>` + poly([MW(0.17, 0.25), MW(0.23, 0.25), MW(0.23, 0.7), MW(0.17, 0.72)], "#4c3a35") + `</g><circle cx="${n(hk[0])}" cy="${n(hk[1])}" r="8" fill="#b8a070"/>`;
  }
  const dc = ex + (o.doorDx ?? 0), dw = { x0: dc - 74, x1: dc + 74, y0: 640, y1: e.y1 };   // Sol r2 FIX 33: o.doorDx slides the far door along the far wall
  if (warm) s += `<rect x="${dw.x0}" y="${dw.y0}" width="${dw.x1 - dw.x0}" height="${dw.y1 - dw.y0}" fill="#f2c27a"/>` + BM.glow(dc, 860, 260, "warm", 0.9) + (o.inDoor ?? "");
  else s += `<rect x="${dw.x0}" y="${dw.y0}" width="${dw.x1 - dw.x0}" height="${dw.y1 - dw.y0}" fill="#0b0f20"/><rect x="${dw.x0}" y="905" width="${dw.x1 - dw.x0}" height="16" fill="#7b62c4"/><path d="M${dw.x0},921 L${dw.x1},921" stroke="#4e3d86" stroke-width="3"/>` +   /* Sol r2 FIX 32: the purple tile seam, then the vanity: counter + basin + tap + cabinet */
    `<rect x="${dw.x0 + 8}" y="954" width="${dw.x1 - dw.x0 - 16}" height="${dw.y1 - 954}" fill="#5a6378" stroke="${INK}" stroke-width="2"/><path d="M${dc},966 L${dc},${dw.y1}" stroke="${INK}" stroke-width="2"/><circle cx="${dc - 9}" cy="990" r="3" fill="#cfd3d9"/><circle cx="${dc + 9}" cy="990" r="3" fill="#cfd3d9"/>` +
    `<rect x="${dw.x0 + 2}" y="940" width="${dw.x1 - dw.x0 - 4}" height="16" rx="3" fill="#dde1e7" stroke="${INK}" stroke-width="2"/><ellipse cx="${dc}" cy="944" rx="30" ry="5" fill="#9aa3b0" stroke="${INK}" stroke-width="1.6"/><path d="M${dc - 4},941 L${dc - 4},928 Q${dc - 4},923 ${dc + 4},923 L${dc + 12},923" fill="none" stroke="#cfd3d9" stroke-width="4" stroke-linecap="round"/>` +
    `<rect x="${dc - 34}" y="${dw.y0 + 70}" width="68" height="130" fill="#7f96d0" opacity="${n(0.16 + 0.08 * SIN(t, 2.3))}"/>` + poly([[dw.x1, dw.y0], [dw.x1 + 46, dw.y0 - 18], [dw.x1 + 46, dw.y1 + 20], [dw.x1, dw.y1]], "#3c3f58", `stroke="${INK}" stroke-width="2.4"`);
  s += `<rect x="${dw.x0}" y="${dw.y0}" width="${dw.x1 - dw.x0}" height="${dw.y1 - dw.y0}" fill="none" stroke="#cfc6b4" stroke-width="8"/>`;
  if (warm) s += poly([[dw.x0, dw.y1], [dw.x1, dw.y1], FL(0.45, 0.72), FL(0.45, 0.28)], "#f0b860", `opacity="0.22" style="mix-blend-mode:screen"`);
  s += BM.shade(ex, 900, 1250, 0.45, C.night, 1);
  return { s, e, dw, FL };
}
// a bare foot seen from the front, low (s = scale, lift 0..1 heel up, inner = side of the big toe)
function bareFoot(x, y, s, lift = 0, inner = 1) {
  const sk = C.mSkin, sh = C.mSkinS, yy = y - 46 * s * lift, sq = 1 - 0.22 * lift;
  let g = `<ellipse cx="${n(x)}" cy="${n(y + 34 * s)}" rx="${n(86 * s * (1 - 0.35 * lift))}" ry="${n(16 * s)}" fill="#000" opacity="${n(0.4 * (1 - 0.5 * lift))}"/>`;
  g += `<rect x="${n(x - 40 * s)}" y="${n(yy - 900 * s)}" width="${n(80 * s)}" height="${n(820 * s)}" fill="${sk}" stroke="${INK}" stroke-width="3"/>`;
  g += `<g transform="translate(0,${n(yy)}) scale(1,${n(sq)}) translate(0,${n(-yy)})"><path d="M${n(x - 46 * s)},${n(yy - 120 * s)} C${n(x - 56 * s)},${n(yy - 40 * s)} ${n(x - 88 * s)},${n(yy + 6 * s)} ${n(x - 70 * s)},${n(yy + 34 * s)} Q${n(x)},${n(yy + 62 * s)} ${n(x + 70 * s)},${n(yy + 34 * s)} C${n(x + 88 * s)},${n(yy + 6 * s)} ${n(x + 56 * s)},${n(yy - 40 * s)} ${n(x + 46 * s)},${n(yy - 120 * s)} Z" fill="${sk}" stroke="${INK}" stroke-width="3"/>`;
  for (let i = 0; i < 5; i++) { const ti = inner > 0 ? 4 - i : i, r = (ti === 4 ? 17 : 11.5 - ti * 0.8) * s, tx = x + (-58 + i * 29) * s; g += `<ellipse cx="${n(tx)}" cy="${n(yy + 40 * s - Math.abs(i - 2) * 4 * s)}" rx="${n(r)}" ry="${n(r * 0.9)}" fill="${sk}" stroke="${INK}" stroke-width="2.2"/>`; }
  g += `<path d="M${n(x - 30 * s)},${n(yy - 60 * s)} Q${n(x)},${n(yy - 72 * s)} ${n(x + 30 * s)},${n(yy - 60 * s)}" fill="none" stroke="${sh}" stroke-width="4"/></g>`;
  g += `<path d="M${n(x - 62 * s)},${n(yy - 1500 * s)} L${n(x + 62 * s)},${n(yy - 1500 * s)} L${n(x + 74 * s)},${n(yy - 520 * s)} L${n(x - 74 * s)},${n(yy - 520 * s)} Z" fill="${C.mPj}" stroke="${INK}" stroke-width="3"/><rect x="${n(x - 76 * s)}" y="${n(yy - 560 * s)}" width="${n(152 * s)}" height="${n(44 * s)}" fill="${C.mPjS}" stroke="${INK}" stroke-width="3"/>`;
  return g;
}
// the sink seen side-on (earlier, warm, the candle just lit): mirror on the right wall receding left
function sinkSide(t, o = {}) {
  const d = o.dip ?? 0;
  let s = `<rect width="${W}" height="${H}" fill="#86697a"/>`;
  let gl = ""; for (let i = 1; i < 12; i++) gl += `M${i * 92},0 L${i * 92},1400 `; for (let j = 1; j < 16; j++) gl += `M0,${j * 92} L1080,${j * 92} `;
  s += `<path d="${gl}" stroke="#73596a" stroke-width="3"/>`;
  const mw = o.mw ?? 0;   /* FIX 3 (B1): o.mw widens the glass to the left by mw px along its own slanted top and bottom edges (default 0: shots that do not pass it are unchanged) */
  const M = [[610 - mw, 300 + 0.319 * mw], [1080, 150], [1080, 1470], [610 - mw, 1350 - 0.255 * mw]], Mi = [[634 - mw, 330 + 0.309 * mw], [1080, 192], [1080, 1432], [634 - mw, 1322 - 0.247 * mw]];
  s += poly(M, "#8a6a44", `stroke="${INK}" stroke-width="3"`) + `<clipPath id="bmSS"><polygon points="${pts(Mi)}"/></clipPath><g clip-path="url(#bmSS)">` + poly(Mi, "#2e2f4c") + BM.glow(960, 1230, 340, "warm", 0.55 * (1 - 0.4 * d));
  s += o.refl ? `<g opacity="0.82" filter="url(#bm-glass)">${o.refl}</g>` : `<g opacity="0.8" filter="url(#bm-glass)">${BM.headAt("mia", o.rx ?? 860, 820, 8.6, { look: [-0.7, 0], th: -25, fear: o.fear ?? 0.3, mouth: o.talk > 0.2 ? "o" : "press", smile: o.smile ?? 0, neck: 15, collar: BM.CH.mia.top }, t)}</g>`;
  s += BM.candle(985, 1330, 6, t + 0.05, { lit: 1, dip: d, flare: o.flare ?? 0 }) + poly([[634, 330], [760, 290], [700, 1340], [634, 1322]], "#ffffff", `opacity="0.06"`) + `</g>`;
  s += poly([[0, 1380], [1080, 1470], [1080, 1580], [0, 1500]], "#ddd6ca", `stroke="${INK}" stroke-width="3"`) + poly([[0, 1500], [1080, 1580], [1080, 1920], [0, 1920]], "#7d6c78", `stroke="${INK}" stroke-width="3"`);
  s += `<ellipse cx="690" cy="1460" rx="190" ry="34" fill="#c9cdd2" stroke="${INK}" stroke-width="3"/><ellipse cx="690" cy="1466" rx="150" ry="20" fill="#9aa2ac"/>`;
  s += BM.candle(880, 1500, 9, t, { lit: 1, dip: d, lean: o.flLean ?? 0, flare: o.flare ?? 0 });
  s += o.fig ?? "";
  s += BM.glow(880, 1300, 760, "warm", 0.6 * (1 - 0.35 * d)) + BM.shade(820, 1250, 1350, 0.4, C.night, 1);
  return s;
}

// ---------------------------------------------------------------- the shots
// fn(u, x) -> { s: svg body (anything after OVER is drawn after the night grade), g: grade [cx, cy, a, r] | null,
// f: faces [[x, y, r]] in screen px before the camera; cam: [k0, k1, cx, cy] slow push over the shot }
const SHOTS = [];
const shot = (id, line, off, cam, fn) => SHOTS.push({ id, line, off, cam, fn });
const lit = (tt) => ({ dir: [0.5, 1], col: "#ffb860", a: 0.7, sh: 0.4 });
// 1 L00 FRAME 0, draft 6 (Jonny 2 Dec: "more scary and not just the hand"; "i dont know if we need the hand at all"): no palm. Mary v7
// stands in the glass behind Mia's reflection from frame 0, her face 1.1 x Mia's head (r 140.5 -> 154.5) and 40 px above it (Mia's head
// centre 351, 839); the candle lights her from below (warm chin + cheek, the far half in shadow), a violet light on top; her eyes are
// open from frame 0, an ungraded copy over the night grade; her head tilts 4 deg toward Mia over the shot, no blink. Mia: from 0.25 s
// her eyes widen and the pupils shrink, the mouth opens to a small oval by 0.6 s, her eyes stay on her reflection, no head turn.
// Push 1.00 -> 1.08 centred 70 % of the way from Mia's face to Mary's.
const MQ1 = { hx: 720, hy: 806, k: 19.4 };   // 1.08 x Mia's head, 33 px higher: the hair top keeps 30 px under the L00 caption box through the push
shot("1", "L00", () => 0, [1.0, 1.08, 609, 816], (u, x) => { const w = E((u - 0.25) / 0.35);
  const mq = BM.maryIn(x.t, { ...MQ1, halo: 0, veil: [0.2, 0.35], look: [-0.6, 0.15], tilt: -4 * E(u / x.dur), lt: { dir: [-0.75, 0.66], col: "#ffb860", a: 0.7, sh: 0.8 } });
  const behind = BM.glow(MQ1.hx, MQ1.hy + 9 * MQ1.k, 26 * MQ1.k, "cool", 0.28) + BM.litOver(mq.svg, MQ1.hx + 60, MQ1.hy - 2.2 * mq.head.r, MQ1.hx, MQ1.hy + 0.4 * mq.head.r, "#8a78ff", 0.45, 0);
  const r = BM.frame0(u, { maryPalm: null, fogIn: [], trailsIn: [], maryBehind: behind, mia: { look: [0, 0.05], fear: lerp(0.45, 1, w), open: lerp(1, 1.15, w), mouth: u < 0.3 ? "press" : "talk", talk: 0.55 * E((u - 0.3) / 0.3) } });
  const eyes = `<defs><clipPath id="bmMe1">${mq.eyeClip}</clipPath></defs><g clip-path="url(#bmMe1)" style="filter:brightness(1.2)">${mq.fig.svg}</g>`;
  return { s: r.svg + OVER + r.over + eyes, g: GR[37], f: [[330, 870, 190], [MQ1.hx, MQ1.hy, mq.head.r]] }; });
// 2 L01 reverse past Mia's shoulder: Zoe in phone light whispering in the door crack; the palm slides back into the dark at the mirror edge
shot("2", "L01", () => LN("L01").at - 0.1, [1.0, 1.05, 600, 900], (u, x) => ({ s: BM.bathDoor(x.t, { crack: 1, sliver: BM.glassPalm({ wrist: { x: 1010 + 150 * E(u / 1.4), y: 900 }, root: { x: 1240, y: 1400 }, W: 150, halo: 0.6, inGlass: 1 }).svg }), g: GR[38], f: [[590, 860, 170]] }));
// 2b: a new framing, a tight close on Zoe's face in the crack (BM.bathDoor's door, her head redrawn here so the lips whisper on L01)
function zoeCrack(t, o = {}) {
  const { dx, gap } = BM.DOOR, zk = 14.3, zx = dx + 140, zy = 860, tk = o.talk ?? 0, wob = 3 * Math.sin(t * 1.9);
  // FIX 2: the same door + body as shot 2 (BM.zoeBody), the head redrawn here so the lips whisper on L01; the leaf (drawn by bathDoor) masks the far side
  const hx0 = zx + wob;
  let z = BM.zoeBody(hx0, t) + BM.headAt("zoe", hx0, zy, zk, { th: 12, body: 38, rot: 3, mouth: "talk", talk: 0.12 + 0.5 * tk, smile: 1, look: [-0.6, 0.1], neck: 15, lt: { dir: [0.1, 1], col: "#cfe6ff", a: 0.65, sh: 0.55 } }, t) + BM.zoeCollar(hx0, t, { ov: 7.5 });   /* Sol r2 FIX 1: the V collar over the neck base, 12 px overlap on screen */
  z += BM.glow(zx + 10 + wob, zy + 150, 250, "phone", 0.55) + BM.glow(zx + wob, zy + 20, 150, "phone", 0.22);
  return BM.bathDoor(t, { crack: 1, zoe: 0 }) + `<clipPath id="bmZk"><rect x="${dx}" y="0" width="${gap}" height="2000"/></clipPath><g clip-path="url(#bmZk)">${z}${BM.shade(700, 900, 1300, 0.5, C.night, 1)}</g>`;
}
shot("2b", "L01", () => WD("L01", "her") - 0.1, [1.62, 1.72, 600, 1000], (u, x) => ({ s: zoeCrack(x.t, { talk: x.ln.id === "L01" ? talkAt(x.ln, x.lu) : 0 }), g: GR[38], f: [[600, 880, 130]] }));
// 3 L02 mirror close from behind: she lifts her head, the reflection lifts its head a beat LATE
// FIX 17 (B1): BM.reflTwo's picture (copied, the rig lib is read-only) with the real girl's back-3/4 pose free: the head turns toward the glass until ~35 px of cheek
// silhouette shows past the hair, the chin rises 20-25 px on a 10 deg neck pivot by 5.02 s (u 0.34), the lifted shoulder stays 15 px higher until the reflection answers (5.35 s)
function reflTwo3(t, o) {
  const lag = o.lag ?? 0, up = o.up ?? 0, T = { wood: "#e7e1d6", counter: "#e9e5dd" };
  let inner = BM.bathReflection(t, { cx: 760, doorX: -0.1, towelX: 0.5 }) + BM.glow(700, 1450, 700, "warm", 0.55);
  inner += `<g filter="url(#bm-glass)">${BM.fig({ who: "mia", x: 830, y: 900 + 133 * 15 + lag * 70, k: 15, turn: -0.55, nod: lag * 2, stare: 1, open: 1.05, look: [-0.7, 0.1], fear: 0.1, mouth: "line", tear: 0, lt: { dir: [-0.4, 1], col: "#ffb860", a: 0.6 } }, t).svg}</g>`;
  inner += BM.shade(700, 1250, 1200, 0.5, C.night, 1);
  let s = R(0, 0, W, H, "#4f6f92") + BM.mirror({ x: 520, y: 120, w: 650, h: 1420, frame: 34, col: T.wood, content: inner, sheenX: 0.4, wallShadow: 0 });
  s += R(0, 1580, W, 340, T.counter) + R(0, 1580, W, 12, "#c7c3bb") + BM.candle(900, 1700, 9, t, { lean: 0.2 });
  const rp = { who: "mia", x: 200, y: 980 + 133 * 14 - 15 * o.sh, k: 14, view: "back", turn: 0.5, th: 148, nod: 0, tilt: -10 * up, legs: "none", lt: { dir: [1, 0.8], col: "#ffb860", a: 0.6 } }, rf = BM.fig(rp, t);
  // the cheek and jaw crescent: skin that shows 35 px past the hair's right edge, riding the head (its centre rf.head), the chin on the neck pivot's swing
  const hx = rf.head.x, hy = rf.head.y;
  s += `<g transform="translate(${n(hx)},${n(hy)}) rotate(${n(rp.tilt)})"><path d="M116,-26 C146,-10 170,18 168,54 C166,92 154,116 134,132 C124,140 104,136 94,126 L84,90 Z" fill="${C.mSkin}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M146,64 C146,96 136,118 118,130 C134,126 150,100 152,66 Z" fill="${C.mSkinS}" opacity="0.6"/></g>` + rf.svg;
  return { svg: s + BM.glow(900, 1500, 700, "warm", 0.4) + BM.shade(700, 1300, 1400, 0.45, C.night, 1) };
}
shot("3", "L02", () => LN("L02").at - 0.1, [1.28, 1.34, 830, 1050], (u, x) => ({ s: reflTwo3(x.t, { lag: 1 - E((u - 0.67) / 0.33), up: E((u - 0.04) / 0.30), sh: E((u - 0.04) / 0.30) * (1 - 0.8 * E((u - 0.67) / 0.6)) }).svg, g: GR[39], f: [[830, 1000, 170]] }));
// 4 L03 ECU both faces: Mia blinks, the reflection does not; a dark tear runs
// FIX 9: a 0.25 s blink on real Mia from 6.28 s (u 0.25 in shot 4), lid fully shut 0.12 s while the reflected eye stays open; a 9 px bead on the reflected
// lower lid by the cut at 6.78 s, running 160 px down the cheek over 0.65 s into shot 4b (the trail stays into shot 5)
const blinkAt = (u, u0, d = 0.25) => { const q = (u - u0) / d; return q <= 0 || q >= 1 ? 0 : q < 0.26 ? q / 0.26 : q < 0.74 ? 1 : (1 - q) / 0.26; };
/* draft 6b (openingcheck SAME vs shot 3): the candle dips on the name: over the first 0.25 s the flame drops to 40 %, the warm pools to half radius, the frame grades cold; held through 4; 4b returns over 0.3 s */
shot("4", "L03", () => LN("L03").at - 0.1, [1.0, 1.05, 540, 1050], (u, x) => ({ s: BM.reflTwo(x.t, { lag: 0, tear: 0.05 * E((u - 0.5) / 0.25), blinkReal: 1, blinkAmt: blinkAt(u, 0.25), cold: E(u / 0.25) }).svg + OVER + `<rect width="${W}" height="${H}" fill="url(#bm-vig)" opacity="${n(0.15 * E(u / 0.25))}"/>`, g: GR[40], f: [[830, 1000, 170], [250, 1100, 160]] }));
shot("4b", "L03", () => WD("L03", "doesn't") - 0.1, [3.6, 3.7, 900, 880], (u, x) => ({ s: BM.reflTwo(x.t, { lag: 0, tear: lerp(0.05, 1, E(u / 0.65)), blinkReal: 1, blinkAmt: 0, pale: E((u - 0.55) / 0.5), cold: 1 - E(u / 0.3) }).svg, g: GR[40], f: [[830, 1000, 170]] }));
// 5 L04: over Mia's shoulder onto the glass, the reflection's hand rises big into frame toward the glass (no doorway Mary)
const shot5 = (u, x) => { const tt = x.t, rise = E((u - 0.05) / 1.0); const palm = BM.glassPalm({ wrist: { x: 660 - 30 * rise, y: lerp(1760, 1200, rise) }, root: { x: 800, y: 2200 }, W: 240, ang: lerp(-14, -6, rise), press: 0.3 * E((u - 0.9) / 0.3), inGlass: 1, fore: 0 });
  /* FIX 18 (B1): the palm base tapers into a 50 px shaded wrist (43 px at its end) aimed down-left toward the reflected shoulder; its last 20+ px run behind the foreground head (drawn after) */
  { const wx = 660 - 30 * rise, wy = lerp(1760, 1200, rise), an = lerp(-14, -6, rise), cl = `M-97,-26 L-96,4 C-92,46 -88,70 -72,104 C-66,122 -62,138 -62,164 L-8,164 C-8,138 -6,122 4,104 C28,70 74,46 96,4 L97,-26 Z`;
    palm.svg += `<g transform="translate(${n(wx)},${n(wy)}) rotate(${n(an)})" style="filter:saturate(0.7)"><defs><linearGradient id="bmWr5" gradientUnits="userSpaceOnUse" x1="-110" y1="0" x2="110" y2="-20"><stop offset="0" stop-color="${C.ySkinS}" stop-opacity="0"/><stop offset="0.5" stop-color="${C.ySkinS}" stop-opacity="0.18"/><stop offset="1" stop-color="${C.ySkinS}" stop-opacity="0.8"/></linearGradient></defs><path d="${cl}" fill="${C.ySkin}"/><path d="${cl}" fill="url(#bmWr5)"/><path d="M-96,4 C-92,46 -88,70 -72,104 C-66,122 -62,138 -62,164 M96,4 C74,46 28,70 4,104 C-6,122 -8,138 -8,164" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M96,4 C74,46 28,70 4,104 C-6,122 -8,138 -8,164 L-30,164 C-34,126 -4,96 38,50 C62,30 84,18 96,4 Z" fill="${C.ySkinS}" opacity="0.35"/></g>`; }
  const r = BM.bathClose(tt, { mia: { x: 400, fear: 0.6, look: [0.1, 0], mouth: "press", tear: 1, pale: 1 }, candle: { lit: 1, lean: 0.3 + 0.2 * SIN(tt, 3) }, door: {}, maryPalm: palm }); const fg = BM.fig({ who: "mia", x: 400 + 8 * SIN(tt, 1.6), y: 1380 + 133 * 24, k: 24, view: "back", legs: "none", tilt: 3 * SIN(tt, 1.2), lt: { dir: [0.6, -0.3], col: "#ffb860", a: 0.5 } }, tt).svg; return { s: r.svg + fg, g: GR[42], f: [[430, 880, 190], [400, 1380, 250]] }; };
shot("5", "L04", () => LN("L04").at - 0.1, [1.6, 1.72, 800, 900], shot5);
// 5b: ECU, Mia's real eyes slide toward the door (no mirror)
shot("5b", "L04", () => WD("L04", "look") - 0.15, [1.0, 1.08, 540, 900], (u, x) => { const tt = x.t, sl = E((u - 0.62) / 0.25);   /* FIX 10: pupils hold on the palm side, blink at 0.45, then the gaze + head go to the doorway over 0.25 s */
  return { s: `<rect width="${W}" height="${H}" fill="#202842"/>` + BM.glow(1000, 500, 900, "warm", 0.6) + BM.headAt("mia", 600 - 40 * sl, 980, 64, { look: [lerp(-0.15, 1, sl), 0.05], fear: lerp(0.6, 1, sl), mouth: "press", th: 14 * sl, rot: -8 + 4 * sl, blink: E(pulse(u, 0.48, 0.13)), brow: 0.2 * sl, neck: 15, collar: BM.CH.mia.top }, tt), g: [900, 600, 0.5, 1100], f: [[580, 980, 430]] }; });
// 6 L05 the candle flame leans TOWARD the mirror, the glass fogs from inside. FIX 11: at 13.42 s (u 2.84) the tip bends 25 deg (lean 1.1) for 0.35 s with the wick fixed, a cool fog patch 215 x 105 grows in the glass over 0.55 s
// MARY-V7 C6: her figure thickens in the fog behind the reflection's shoulder (a fog-white copy, then the real figure under it:
// the film's only opacity ramp); on "glass" her eyes open in 2 frames and an ungraded copy of them goes into the OVER layer
shot("6", "L05", () => LN("L05").at - 0.1, [1.0, 1.08, 600, 1100], (u, x) => { const fg = E(u / 3.5), gu = x.t - WD("L05", "glass"), gl = x.dur - (u - gu);
  const mq = BM.maryIn(x.t, { hx: 800, hy: 760, k: 15, veil: [0.3, 0.3], look: [-0.4, 0.1], shut: 1 - clamp(gu / 0.3), tilt: gu < 0 ? -6 : lerp(-6, -16, clamp(gu / gl)) });
  const real = E((u - 2.1) / 0.8), wc = u < 1.6 ? 0 : u < 2.1 ? 0.8 * E((u - 1.6) / 0.5) : u < 2.9 ? lerp(0.8, 0.3, E((u - 2.1) / 0.8)) : gu < 0 ? 0.3 : lerp(0.3, 0.2, clamp(gu / gl));
  const lift = 1 + 0.15 * E(gu / 0.3);   /* FIX 9 (B1): the eyes (rings, pupils) open and fade up with the face over 0.3 s from 13.58 s; the mask reads 15 % brighter through the hold */
  const behind = (real > 0 ? `<g opacity="${n(real)}" style="filter:brightness(${n(lift)})">${mq.svg}</g>` : "") + (wc > 0 ? `<g filter="url(#bm-white)" opacity="${n(wc)}">${mq.fig.svg}</g>` : "");
  const eyes = gu >= 0 && real > 0 ? `<defs><clipPath id="bmMe6">${mq.eyeClip}</clipPath></defs><g clip-path="url(#bmMe6)" opacity="${n(E(gu / 0.3))}">${mq.fig.svg}</g>` : "";
  return { f: u >= 1.6 ? [[400, 870, 190], [800, 760, 125]] : [[400, 870, 190]], s: BM.bathClose(x.t, { maryBehind: behind, mia: { x: 400, fear: 0.6, look: [0.4, 0], pale: 1 }, candle: { lit: 1, lean: 0.2 + 0.25 * E(u / 2) + 0.65 * (E((u - 2.7) / 0.15) - E((u - 3.3) / 0.2)) }, fog: [{ x: 700, y: 950, r: 107 * E((u - 2.8) / 0.55), sq: 0.49, a: 0.85 * E((u - 2.8) / 0.55) }, { x: 300, y: 500, r: 200 + 180 * fg, a: 0.5 * fg }, { x: 860, y: 700, r: 220 + 200 * fg, a: 0.5 * fg }, { x: 600, y: 1200, r: 160 + 140 * fg, a: 0.35 * fg }], door: {} }).svg + OVER + eyes, g: GR[42] }; });
// 7 L06 EARLIER: Zoe scrolls and grins, Mia hugs her knees and glances at the hall
shot("7", "L06", () => LN("L06").at - 0.35, [1.0, 1.12, 540, 920], (u, x) => { const tt = x.t, st7 = E((u - 1.1) / 0.15) * (1 - E((u - 1.75) / 0.25)), gl = E((u - 0.9) / 0.5) * (1 - E((u - 2.2) / 0.5)), ey = E((u - 0.78) / 0.5) * (1 - E((u - 2.2) / 0.5));   /* FIX 13: eyes lead the head turn by 0.12 s, the shoulders turn only 10 deg */
  const mo = { turn: lerp(0.3, 0.19, gl), hturn: lerp(0.15, -0.55, gl), look: [lerp(0.5, -1, ey), 0], fear: 0.3 + 0.3 * gl, mouth: "press", wN: [16, -80], hN: "grip", wF: [-10, -82], hF: "grip", tilt: 4 * SIN(tt, 1.3) };
  const zo = { turn: -0.35, hturn: -0.2, look: [lerp(0.3, 0, st7), lerp(0.7, 1, st7)], smile: 1, mouth: SIN(tt, 2.2) > 0.3 ? "grin" : "smile", wN: [12, -95.1 + 3 * SIN(tt, 5)], hN: "hold",   /* FIX 3: low elbow, forearm up and inward to the phone; FIX 2 (B1): the wrist 25 px (3.1 cm at k 3.1, view 2.6x) higher */ tilt: 5 + 4 * SIN(tt, 1.9), lean: 3 * SIN(tt, 1.1) };
  const post = (ms, zs) => { const lt = { dir: [-1, -0.4], col: "#ffc070", a: 0.45 }, m = BM.fig({ who: "mia", ...ms, legs: "none", lt, ...mo }, tt), z = BM.fig({ who: "zoe", ...zs, legs: "none", lt, ...zo }, tt), k = ms.k, hx = (m.hand.N.x + m.hand.F.x) / 2, hy = (m.hand.N.y + m.hand.F.y) / 2;
    let p = `<ellipse cx="${n(hx)}" cy="${n(hy + 13 * k)}" rx="${n(24 * k)}" ry="${n(15 * k)}" fill="#c76f8a" stroke="${INK}" stroke-width="2.4"/><ellipse cx="${n(hx - 4 * k)}" cy="${n(hy + 9 * k)}" rx="${n(18 * k)}" ry="${n(11 * k)}" fill="#d8849c" stroke="#9c4f6a" stroke-width="2.4"/><path d="M${n(hx - 16 * k)},${n(hy + 8 * k)} Q${n(hx)},${n(hy + 2 * k)} ${n(hx + 16 * k)},${n(hy + 8 * k)}" fill="none" stroke="#9c4f6a" stroke-width="3"/>`;   /* FIX 13: the knee bulge under the quilt, forearm hooked over it */
    for (const h of [m.hand.N, m.hand.F]) p += `<ellipse cx="${n(h.x)}" cy="${n(h.y + 2 * k)}" rx="${n(4.4 * k)}" ry="${n(3.6 * k)}" fill="${C.mSkin}" stroke="${INK}" stroke-width="2"/>`;
    const zh = z.hand.N, px = zh.x - 3 * k, py = zh.y - 15 * k, pw = 9 * k, ph = 16 * k, pcx = px + pw / 2, pcy = py + ph / 2, sk = BM.CH.zoe.skin;
    /* FIX 2 (B1): the phone face yawed 25 deg toward Zoe (width x cos 25, a darker far bezel, 25 % less glow); the near thumb crosses the inside bezel by 8 px (3 scene px at 2.6x) and strokes up 14 px (5.4 scene px) over 0.25 s from 16.05 s */
    const ty = py + 0.8 * ph - 5.4 * E((u - 1.25) / 0.25), tx = px + 4.3 + 0.6 * E((u - 1.25) / 0.25);
    p += `<g transform="rotate(-12 ${n(pcx)} ${n(pcy)})"><g transform="translate(${n(pcx)},0) scale(0.906,1) translate(${n(-pcx)},0)">` + BM.phone(px, py, pw, ph, { glass: "#cfe0f8", rot: 0 }) + `</g>` + `<path d="M${n(px - 0.28 * pw)},${n(py + 0.99 * ph)} L${n(tx)},${n(ty)}" stroke="${INK}" stroke-width="${n(0.22 * pw + 2.2)}" stroke-linecap="round" fill="none"/><path d="M${n(px - 0.28 * pw)},${n(py + 0.99 * ph)} L${n(tx)},${n(ty)}" stroke="${sk}" stroke-width="${n(0.22 * pw)}" stroke-linecap="round" fill="none"/></g>` + BM.glow(zh.x, zh.y - 10 * k, 46 * k, "phone", 0.34 + 0.09 * SIN(tt, 7));
    return p; };
  return { s: BM.view(SC.livingAt(tt, "warm", { mo, zo, post }), { x: 540, y: 1060, z: 2.6 }), g: null, f: [[230, 930, 100], [860, 930, 100]] }; });
// 8 L07 Zoe close 3/4: finger on the bridge of her glasses, laughing
shot("8", "L07", () => LN("L07").at - 0.1, [1.0, 1.05, 520, 900], (u, x) => { const tk = TALK(x, "Z"), tap = E((u - 0.55) / 0.1) - E((u - 0.78) / 0.1);   /* FIX 14: seated chest-up crop, headboard + pillow from shot 7, teal quilt over the lower torso, Zoe 30 deg screen-left, the near index lands on the bridge at 19.12 s (u 0.75) */
  const nud = 6 * E((u - 0.75) / 0.17) * (1 - E((u - 0.93) / 0.1)), zp = { who: "zoe", x: 560, y: 760 + 133 * 14.3, k: 14.3, turn: -0.33, hturn: -0.1, legs: "none", wN: [6 + 4 * E((u - 0.93) / 0.35), -126 + 3 * tap + 6.3 * E((u - 0.93) / 0.35)], hN: u < 0.93 ? "point" : "open", wF: [8, -88], hF: "grip", eF: 1, smile: 1, mouth: "grin", talk: tk, tilt: 5 + 2 * Math.sin(u * 5), lt: { dir: [-1, -0.4], col: "#ffc070", a: 0.45 } };
  const z = BM.fig(zp, x.t);   /* FIX 14: from 19.12 s the frames (and the fingertip on the bridge) ride 6 px up over 0.17 s: the head is drawn without glasses and the glasses band is redrawn shifted */
  const bg = `<rect width="${W}" height="${H}" fill="#6a5a88"/><rect width="${W}" height="${H}" fill="url(#bm-paper)"/>` + `<rect x="-20" y="360" width="1120" height="1400" rx="60" fill="#7a5a44" stroke="${INK}" stroke-width="4"/><rect x="30" y="420" width="1020" height="1340" rx="40" fill="#8d6a50"/>` + BM.pillow(300, 1150, 520, 330, "#e6deef") + BM.pillow(820, 1190, 480, 300, "#e6deef") + BM.glow(200, 500, 800, "warm", 0.4);
  const quilt = `<path d="M-20,1640 Q300,1580 560,1620 Q860,1580 1100,1630 L1100,1940 L-20,1940 Z" fill="#3f8f86" stroke="${INK}" stroke-width="3"/><path d="M-20,1710 Q300,1660 560,1695 Q860,1660 1100,1710" fill="none" stroke="#2f6f73" stroke-width="6"/>`;
  let zs = z.svg;
  if (nud > 0.01) { const zA = BM.fig({ ...zp, glasses: 0 }, x.t), sc = 14.3 * 0.86, by = z.head.y - 4.6 * sc, bh = 10.4 * sc; zs = zA.svg + `<clipPath id="bmGb"><rect x="${n(z.head.x - 13 * sc)}" y="${n(by)}" width="${n(26 * sc)}" height="${n(bh)}"/></clipPath><g clip-path="url(#bmGb)"><g transform="translate(0,${n(-nud)})">${z.svg}</g></g>`; }
  /* FIX 19 (B1): the bridge is released 0.18 s after the nudge (u 0.93) and the wrist drops 82 px (5.7 cm) to 19.65 s (u 1.28), clearing the mouth for the second clause; the phone's bottom 15 px sit in the free palm (a skin cup over it) and the thumb overlaps the left bezel by 8 px */
  const hf = z.hand.F, pbx = hf.x - 52, pby = hf.y + 22 - 146, sk8 = BM.CH.zoe.skin;
  const ph8 = `<g transform="rotate(8 ${n(pbx + 40)} ${n(pby + 73)})">` + BM.phone(pbx, pby, 80, 146, { glass: "#e6f1ff", rot: 0 }) + `<path d="M${n(pbx - 14)},${n(pby + 146 - 15)} Q${n(pbx + 40)},${n(pby + 146 - 26)} ${n(pbx + 86)},${n(pby + 146 - 15)} L${n(pbx + 84)},${n(pby + 146 + 22)} Q${n(pbx + 40)},${n(pby + 146 + 34)} ${n(pbx - 12)},${n(pby + 146 + 22)} Z" fill="${sk8}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${n(pbx - 10)},${n(pby + 146 - 12)} L${n(pbx + 14)},${n(pby + 146 - 70)}" stroke="${INK}" stroke-width="${n(23)}" stroke-linecap="round" fill="none"/><path d="M${n(pbx - 10)},${n(pby + 146 - 12)} L${n(pbx + 14)},${n(pby + 146 - 70)}" stroke="${sk8}" stroke-width="${n(17)}" stroke-linecap="round" fill="none"/></g>`;
  return { s: bg + zs + ph8 + BM.glow(hf.x, hf.y - 120, 250, "phone", 0.35) + quilt, g: null, f: [[560, 880, 230]] }; });
const dipAt = (t, t0) => { const q = t - t0; return 0.91 * (q < 0 ? 0 : q < 0.04 ? q / 0.04 : q < 0.2 ? 1 : q < 0.38 ? 1 - (q - 0.2) / 0.18 : 0); };
// 9 L08 EARLIER, side 3/4 at the sink, warm, candle just lit: Mia leans to the mirror whispering, the flame dips on each name
// FIX 4 / 15: the glass shows ONE Mia model: the same pose params as the real girl, scaled 0.72 and turned to face back at her (mirrored across the glass plane);
// her real hand is braced on the vanity (heel 15 px inside the top plane, a 5 px contact shadow, fingers over the lip) and leaves toward Mia, then up, clear of the flame
const miaSink = (tt, o) => ({ who: "mia", legs: "none", fear: 0.25, look: [1, -0.05], lt: { dir: [1, 0.3], col: "#ffb860", a: 0.6 }, ...o });
const reflFig = (mp, tt, mx, dx = 0) => BM.fig({ ...mp, legs: "none", x: 900 + 0.7 * (340 - mx) + dx, y: 760 + 133 * 9.4, k: 9.4, turn: -mp.turn * 0.8, hturn: -(mp.hturn ?? 0), look: [-mp.look[0] * 0.7, mp.look[1]], wN: mp.wN && [mp.wN[0], mp.wN[1]], wF: undefined, hF: undefined, lt: { dir: [-0.5, 0.3], col: "#ffb860", a: 0.4 } }, tt);
const reflOf = (mp, tt, mx, dx = 0) => reflFig(mp, tt, mx, dx).svg;
const handPad = (m, bracing) => { const h = m.hand.N; return bracing ? `<ellipse cx="${n(h.x + 4)}" cy="${n(h.y + 22)}" rx="46" ry="9" fill="#000" opacity="0.32"/>` : ""; };
shot("9", "L08", () => LN("L08").at - 0.3, [1.0, 1.1, 640, 950], (u, x) => { const tt = x.t, d = Math.max(dipAt(tt, WD("L08", "mary", 0)), dipAt(tt, WD("L08", "mary", 1))), tk = TALK(x, "M"), li = E(u / 2.2), fl0 = clamp(1 - u / 0.3);   /* FIX 12/16: the first frames are the match flare; each name squeezes the flame to 50 % for 0.16 s (the glass copy dips with it) */
  const mp = miaSink(tt, { legs: "stand", x: 300 + 40 * li, y: 900 + 133 * 13, k: 13, turn: 0.72,   /* FIX 20 (B1): matching pajama hips + trousers under the hem, through the lower crop */  hturn: 0.3, lean: 6 + 10 * li, talk: tk, wN: [44, -78], hN: "grip", eN: 1, tilt: 2 * SIN(tt, 1.4) });
  const m = BM.fig(mp, tt);
  return { s: sinkSide(tt, { dip: d, flare: fl0, fig: handPad(m, 1) + m.svg, talk: tk, mw: 70, refl: reflOf(mp, tt, mp.x, -80 - 0.3 * (340 - mp.x)) }), g: null, f: [[m.head.x, m.head.y, m.head.r]] }; });
// 10 L09 the same moment, wider: she laughs nervously and steps back from the sink
shot("10", "L09", () => LN("L09").at - 0.1, [1.12, 0.96, 560, 1000], (u, x) => { const tt = x.t, tk = TALK(x, "M"), bk = E((u - 0.3) / 1.5), up = E((u - 0.62) / 0.7), rel = E((u - 0.2) / 0.3);   /* FIX 21 (B1): the fingertips peel off the vanity, the heel of the palm comes 65 px (5 cm) toward Mia first (u 0.3-0.55), then the raise starts at u 0.62 */
  const hb = E((u - 0.3) / 0.6), mp = miaSink(tt, { legs: "stand", x: 340 - 62 * hb - 48 * bk, y: 900 + 20 * bk + 133 * 13, k: 13, turn: lerp(0.72, 0.4, bk), hturn: 0.2, lean: lerp(16, -4, bk), talk: tk, smile: 0.5, fear: 0.45, look: [lerp(1, 0.2, bk), 0], wN: [lerp(44, 40, rel) - 20 * bk - 5 * E((u - 0.3) / 0.25), lerp(-78, -112, up) - 2 * pulse(u, 0.45, 0.2)], hN: bk < 0.02 && up < 0.02 ? "grip" : "open", eN: 1, tilt: -4 + 5 * SIN(tt, 6) * (1 - bk * 0.5) });
  const m = BM.fig(mp, tt);
  return { s: sinkSide(tt, { fig: handPad(m, up < 0.02) + m.svg, talk: tk, smile: 0.5, flLean: 0.3 * SIN(tt, 2), mw: 70, refl: reflOf(mp, tt, mp.x, -80 - 0.3 * (340 - mp.x)) }), g: null, f: [[m.head.x, m.head.y, m.head.r]] }; });
// 11 L10 the door crack: Zoe's grin in phone light, whispering the third name
shot("11", "L10", () => LN("L10").at - 0.2, [1.0, 1.12, 590, 900], (u, x) => { const tt = x.t, o1 = clamp((tt - 26.88) / 0.04) * (1 - clamp((tt - 27.18) / 0.04)), o2 = clamp((tt - 27.28) / 0.04) * (1 - clamp((tt - 27.58) / 0.05)), wh = tt > 26.8 && tt < 27.6, hold = clamp((tt - 27.6) / 0.06) * (1 - clamp((tt - 27.82) / 0.06));
  /* FIX 17: two 12-16 px whisper openings on the "Bloody" / "Mary" beats separated by a 0.10 s close, the chin 7 px lower, then 0.20 s of eye contact toward Mia */
  return { s: BM.bathDoor(tt, { crack: 1, zw: { talk: tt < 26.8 ? undefined : Math.max(o1, o2) * 0.34, dy: 7 * clamp((tt - 26.8) / 0.08) * (1 - clamp((tt - 27.9) / 0.15)), look: hold > 0.5 ? [-0.95, 0.35] : [-0.6, 0.1] } }), g: GR[45], f: [[590, 860, 170]] }; });
// 11b L11: close on the flame: it dips a third time and goes blue
shot("11b", "L11", () => LN("L11").at - 0.1, [1.0, 1.16, 540, 1300], (u, x) => { const tt = x.t, b = E(u / 0.5), out = E((u - (x.dur - 0.14)) / 0.12), dp = lerp(0.6, 1.18, E(u / 0.4)) + 0.05 * b * SIN(tt, 9), k = 46   /* FIX 16/18: the flame is already squeezing to 35 % at the first frame, blue by 29.10 s, out in the last 0.12 s with a wisp across the cut */, cx = 540, cy = 2240, top = cy - k * 12.2, fx = cx + k * 0.1, fy = top - k * 0.8;
  let s = `<defs><filter id="bmBlue"><feColorMatrix type="hueRotate" values="200"/></filter></defs><rect width="${W}" height="${H}" fill="#2c2f4c"/>` + `<g filter="url(#bm-b16)" opacity="0.55">${BM.headAt("mia", 330, 780, 20, { fear: 0.8, look: [0.4, 0.2], neck: 15, collar: BM.CH.mia.top }, tt)}<rect x="${330 - 34 * 20 * 0.86}" y="${780 + 37 * 20 * 0.86 - 3}" width="${68 * 20 * 0.86}" height="900" fill="${BM.CH.mia.top}"/></g>` + BM.glow(700, 1250, 160, "warm", 0.4 * (1 - b));
  s += BM.candle(cx, cy, k, tt, { lit: 0 }) + `<g opacity="${(1 - b).toFixed(3)}">${BM.flame(fx, fy, k, tt, { dip: dp })}</g><g opacity="${(b * (1 - out)).toFixed(3)}" filter="url(#bmBlue)">${BM.flame(fx, fy, k, tt, { dip: dp })}</g>` + `<path d="M${fx},${fy + 20} q${-70 * out},${-90 * out} ${20 * out},${-190 * out} q${70 * out},${-90 * out} ${-10 * out},${-200 * out}" stroke="#c9d2e6" stroke-width="${n(14 * out)}" fill="none" stroke-linecap="round" opacity="${n(0.55 * Math.sin(Math.PI * out))}"/>` + `<rect width="${W}" height="${H}" fill="#4060c0" opacity="${(0.22 * b).toFixed(3)}" style="mix-blend-mode:multiply"/>`;
  return { s, g: null, f: [] }; });
// 12 L12 now: the palm flat on the glass, the candle out
shot("12", "L12", () => LN("L12").at - 0.2, [1.04, 1.12, 560, 1000], (u, x) => {
  /* FIX 10 (B1): the palm sits the full slide minus SL12 px (the cuff runs back toward Mary's shoulder), its diffuse glow (ring + fog bloom) is 35 % smaller, so Mia's nearer eye keeps a clear margin; the candle's smoke is its own thin drifting wisp (no tether to the cuff) */
  const SL12 = 60, CX12 = 640, sl = 180 - SL12, wr12 = { x: 905 - sl, y: 1180 - sl * 0.1 }, P12 = BM.glassPalm({ wrist: wr12, root: { x: wr12.x + 150, y: wr12.y + 250 }, W: 216, ang: -30, press: 1, ring: 90 * 0.65, inGlass: 1, fore: 0 }), P0 = BM.glassPalm({ wrist: { x: 905, y: 1180 }, root: { x: 1055, y: 1430 }, W: 216, ang: -30, inGlass: 1 });
  const wk = { x: 641, y: 1476 }, ws = clamp((x.t - 31.35) / 0.3) * (1 - clamp((x.t - 32.6) / 0.5)), wsp = (q) => { const h = 150 * q, dx = 9 * Math.sin(q * 5 + x.t * 2.1) * q; return `${n(wk.x + dx)},${n(wk.y - h)}`; };
  let wisp = ""; { let d = `M${wk.x},${wk.y}`; for (let i = 1; i <= 12; i++) d += ` L${wsp(i / 12)}`; wisp = `<path d="${d}" fill="none" stroke="#b9c4e0" stroke-width="${n(8 - 3 * 1)}" stroke-linecap="round" stroke-linejoin="round" opacity="${n(0.4 * ws)}" style="filter:blur(2px)"/>`; }
  const r = BM.frame0(2.2 + u, { candle: { lit: 0, smoke: 0 }, maryPalm: P12, fogIn: [{ x: P0.palm.x - 40 + SL12 * 0.5, y: P0.palm.y - 30, r: 250 * 0.65, a: 0.3, sq: 0.9 }], mia: { fear: 1, mouth: "o", open: 1.2, lean: -10 * E((u - 1.08) / 0.35) }, fore: 0, maryOver: `<defs><clipPath id="bmM12"><path clip-rule="evenodd" d="M-100,-100 H1200 V2100 H-100 Z M${CX12 - 20},1410 H${CX12 + 170} V2100 H${CX12 - 20} Z"/></clipPath></defs><g clip-path="url(#bmM12)">` + BM.maryIn(x.t, { hx: 850, hy: 760, k: 15.4, veil: [0.1, 0.95], look: [-0.8, 0.5], tilt: lerp(-8, -18, clamp(u / x.dur)), grin: 0 }).svg + `</g><path d="M${CX12 - 8},1400 L${CX12 + 150},1420" stroke="${INK}" stroke-width="30" stroke-linecap="butt"/><path d="M${CX12 - 8},1400 L${CX12 + 150},1420" stroke="${C.yLace}" stroke-width="22" stroke-linecap="butt"/>` });   /* MARY-V7 C7: half her face beside her own palm */   /* FIX 19: recoil from 32.25 s, a 10 deg backward lean, the palm stays pinned */ return { s: r.svg + wisp + OVER + r.over, g: GR[37], f: [[330, 870, 190], [850, 760, 130]] }; });
// 12b FIX 18/19: the same extinguished wick and saucer (smoke across the cut). Mia's pink cuff grazes the saucer rim (10 px) and pushes it 55 px along the
// counter over 0.17 s; the saucer tips round the front lip, the candle follows 32 px apart; both reach the tile plane by u 0.5 (33.43 s), shadows touching,
// a 12 px rebound and a 0.30 s settle. Only the phone / hall bounce lights the counter and floor (no candle glow).
shot("12b", "L12", () => LN("L12").end + 0.4, [1.0, 1.08, 600, 1300], (u, x) => { const tt = x.t;
  /* FIX 22 + 23 (B1): the first 0.25 s keep the last 40 px of Mary's palm + her lace cuff in the matching glass spot (shot 12's final frame, same camera); the wax base is seated on the saucer, the pink sleeve ends in a small mitten that hooks the rim by 10 px at 33.13 s (u 0.16), cuff + saucer + candle slide 55 px together (u 0.16-0.30), then the candle leaves the lip; 10 px contact shadows where saucer and wax land on the tile */
  const sl = E((u - 0.16) / 0.14), tp = clamp((u - 0.27) / 0.23), fall = tp * tp, cf = clamp((u - 0.30) / 0.20), cfall = cf * cf, rb = u > 0.5 ? 12 * Math.exp(-(u - 0.5) * 9) * Math.abs(Math.sin((u - 0.5) * 24)) : 0, st = E((u - 0.5) / 0.3);
  const sx = lerp(640, 585, sl) - 20 * tp, sy = lerp(1048, 1690, fall) - rb, srot = 38 * (1 - tp) * tp * 2 + (tp < 1 ? 0 : 0);
  const cxp = sx + 135 * cfall + 30 * st, cyp = lerp(1048, 1640, cfall) - rb * 0.8, crot = 100 * cfall + 6 * st;
  const cuff = (1 - E((u - 0.30) / 0.15)) * E(u / 0.16), cxr = lerp(1180, sx + 95 - 10, cuff);   /* the mitten tip sits 10 px inside the saucer rim */
  let s = `<g transform="translate(0,-560)">${BM.bathClose(tt, { mia: false, candle: { lit: 0 }, candleX: -900, door: {} }).svg}</g>` + `<rect y="1358" width="${W}" height="${H - 1358}" fill="#565c6e"/>`;
  let gr = ""; for (let i = -6; i < 14; i++) gr += `M${540 + i * 120},1360 L${540 + i * 190},1920 `; s += `<path d="${gr}M0,1480 L1080,1480 M0,1660 L1080,1660" stroke="#3a3f50" stroke-width="4"/>`;
  s += BM.glow(400, 1250, 700, "phone", 0.28) + BM.glow(940, 1500, 420, "warm", 0.16);
  s += `<ellipse cx="${n(sx + 6)}" cy="${n(1704 + 6)}" rx="${n(104 * tp * tp)}" ry="${n(10 * tp * tp)}" fill="#000" opacity="${n(0.4 * tp * tp)}"/><ellipse cx="${n(cxp)}" cy="${n(1640 + 30)}" rx="${n(66 * cfall)}" ry="${n(9 * cfall)}" fill="#000" opacity="${n(0.4 * cfall)}"/>`;
  s += `<g transform="translate(${n(sx)},${n(sy)}) rotate(${n(srot)})">${BM.candle(0, 0, 11, tt, { onlySaucer: 1 })}</g>`;
  s += `<g transform="translate(${n(cxp)},${n(cyp)}) rotate(${n(crot)})">${BM.candle(0, 0, 11, tt, { lit: 0, noSaucer: 1, smoke: 1 - 0.7 * cf })}</g>`;
  s += `<g opacity="${n(cuff > 0.01 ? 1 : 0)}"><path d="M${n(cxr + 66)},962 L1180,930 L1180,1090 L${n(cxr + 66)},1066 Q${n(cxr + 50)},1014 ${n(cxr + 66)},962 Z" fill="${C.mPj}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M${n(cxr + 70)},966 Q${n(cxr + 52)},1014 ${n(cxr + 70)},1062" stroke="${C.mPjHi}" stroke-width="12" fill="none"/>` + `<path d="M${n(cxr + 74)},980 Q${n(cxr + 34)},968 ${n(cxr + 8)},990 Q${n(cxr - 4)},1014 ${n(cxr + 8)},1038 Q${n(cxr + 34)},1060 ${n(cxr + 74)},1048 Z" fill="${C.mSkin}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M${n(cxr + 48)},984 Q${n(cxr + 28)},958 ${n(cxr + 8)},968 Q${n(cxr - 2)},976 ${n(cxr + 14)},990 Z" fill="${C.mSkin}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>`;
  /* FIX 22: shot 12's last frame in the glass position of this insert (its pane sits 560 px higher): the bottom 40 px of the palm, the sleeve and its lace cuff, gone in 0.25 s */
  { const gh = 1 - E(u / 0.25), wr = { x: 785, y: 1168 }; if (gh > 0.01) { const P = BM.glassPalm({ wrist: wr, root: { x: wr.x + 150, y: wr.y + 250 }, W: 216, ang: -30, press: 1, ring: 90 * 0.65, inGlass: 1, fore: 0 });
    s += `<g opacity="${n(gh)}" transform="translate(0,-560)"><defs><clipPath id="bm12bP"><rect x="0" y="${wr.y + 10}" width="1080" height="400"/></clipPath></defs><g clip-path="url(#bm12bP)">${P.svg}</g><path d="M676,1330 L810,1330 L810,1420 L632,1400 Z" fill="#2b1d78"/><path d="M676,1330 L632,1400" stroke="#7c8fe0" stroke-width="3"/><path d="M632,1400 L790,1420" stroke="${INK}" stroke-width="30"/><path d="M632,1400 L790,1420" stroke="${C.yLace}" stroke-width="22"/></g>`; } }
  s += `<rect width="${W}" height="${H}" fill="#0c1026" opacity="0.28"/>`;
  return { s: `<g transform="translate(${n(6 * Math.sin(u * 37))},${n(5 * Math.sin(u * 29 + 1))})">${s}</g>`, g: null, f: [] }; });
// 13 L13 the hall: Mia runs past the hall mirror; her reflection stays behind, head turned after her
// RIG-API (FIX 5): the side run is the rig's "run" gait (L 420 px, k 5.68), mid-run from the first frame, pelvis at x 165 at 34.03 s, off the right edge by ~35.2 s; the glass keeps her hips + feet and
// only the reflected head turns 18 deg after her over 0.25 s (from 34.46 s, when she passes the glass)
shot("13", "L13", () => LN("L13").at - 0.3, [1.0, 1.1, 570, 900], (u, x) => { const tt = x.t, K = 5.68, lt = { dir: [-1, -0.3], col: C.moon, a: 0.5 }, rt = tt - 34.03 + 1.0, x0 = 165 - BM.gaitAt("run", 1.0, 73.9).x * K;
  const h = BM.hall(tt, { reflFig: BM.maryIn(tt, { hx: 655, hy: 549, k: 5.4, legs: "dress", veil: [0.1, 0.1], look: [1, 0.1], tilt: u < 1.4 ? 6 : lerp(6, 26, clamp((u - 1.4) / 2.0)) }).svg + `<g filter="url(#bm-glass)">${BM.fig({ who: "mia", x: 565, y: 1480, k: 6.2, turn: 0.25, hturn: 0.2 * E((tt - 34.46) / 0.25), stare: 1, look: [lerp(0.3, 1, E(u / 1.2)), 0.05], tear: 0, lt: { dir: [-1, 0], col: C.moon, a: 0.45 } }, tt).svg}</g>` });
  const m = BM.fig({ who: "mia", x: x0, y: 1660, k: K, turn: 1, walk: { gait: "run", t: rt }, fear: 1, mouth: "o", hN: "grip", hF: "grip", lt }, tt), on = m.walk.root.x < 1340;
  return { s: h.svg + (on ? m.svg : "") + h.light, g: GR[47], f: on ? [[565, 800, 70], [655, 549, 46], [m.head.x, m.head.y, 80]] : [[565, 800, 70], [655, 549, 46]] }; });
// 14 L14 Mom's room: Mia slips in through the door
// Sol r2 FIX 5 + 24: 72 px quiet steps (15 px clearance, heel settles 0.10 s, 6 px bob, the free near arm swings 8 deg), and a 4th step at the end of the shot
// (the foot travels ~110 px along the aisle toward Mom, contact 39.08 s) stopping with the shoes 30 px staggered; 16 starts from this spot
// RIG-API (FIX 5, quiet entry): the room seen from inside the doorway at screen right; the foreground jamb at x 1015 clips her trailing shoulder, hip and foot as she steps through, her shoulders
// turn 30 deg into the room over 0.25 s on the planted ball, three quiet steps (L 315 px, k 4.26) stopping with a 35 px gap by 39.35 s; the mirror shows only quilt + pillow (FIX 20)
shot("14", "L14", () => LN("L14").at - 0.2, [1.0, 1.1, 600, 1300], (u, x) => { const tt = x.t, r = BM.momRoom(tt, { open: 0, mirrorMom: { sit: 0 } }), lt = { dir: [1, 0.2], col: "#ffcf8a", a: 0.4 };
  const m = BM.fig({ who: "mia", x: 1010, y: 1770, k: 4.26, turn: lerp(-0.7, -1, E(u / 0.25)), walk: { gait: "quiet", t: tt - 37.60 + 0.12, steps: 4, gap: 0.085 }, wF: [4, -96], fear: 0.9, mouth: "o", lt }, tt);
  const jamb = `<rect x="1015" y="0" width="90" height="${H}" fill="#2a2236" stroke="${INK}" stroke-width="4"/><rect x="1015" y="0" width="12" height="${H}" fill="#6a5a74"/><path d="M1015,0 L1015,${H}" stroke="#ffcf8a" stroke-width="3" opacity="0.4"/>`;
  return { s: r.svg + m.svg + jamb + r.light, g: null, f: [[m.head.x, m.head.y, 60]] }; });
// 15 L15 three angles: (a) Mia shakes sleeping Mom from pillow height; (b) the wardrobe mirror, mirror-Mom sits up; (c) the shh close
// FIX 21: Mia stops at the bedside (hip on the aisle side), a 22 px strip of mattress between her pink torso and the quilt, her face aimed 18 deg down at Mom;
// the near hand comes down on the quilt over Mom's shoulder by 40.13 s (u 0.66), 12 px overlap, a 5 px compression shadow
// Sol r2 FIX 24: her head turns 25 deg toward Mom (screen-left: head yaw -25 deg on the 3/4-right body), the reaching hand lands 50 px lower over the
// shoulder, and her pyjama trousers continue under the hem through the frame bottom (the crop runs through hips / upper thighs)
shot("15a", "L15", () => LN("L15").at - 0.2, [1.0, 1.04, 100, 1300], (u, x) => { const tt = x.t, dn = E((u - 0.1) / 0.56), b = BM.quiltBed(-120, 1720, 1600, 11, tt, {});
  const m = BM.fig({ who: "mia", x: 700, y: 1720 + 60 * 11, k: 11, turn: 0.4, hturn: -0.71, nod: 1.6, legs: "stand", lean: 16 + 4 * dn, tilt: -10, wN: [lerp(-26, -8, dn), lerp(-124, -99.5, dn)], hN: "palm", wF: [18, -70], hF: "open", eF: -1, fear: 0.85, mouth: "o", look: [-0.7, 0.75], lt: { dir: [-1, 0.2], col: "#ffcf8a", a: 0.35 } }, tt), h = m.hand.N;
  const sc = `<rect width="${W}" height="${H}" fill="#3a4a86"/>` + BM.glow(200, 500, 700, "cool", 0.35) + b.svg + `<rect x="-120" y="1698" width="1600" height="22" fill="#e9e3d6" stroke="${INK}" stroke-width="2.4"/>` + m.svg + `<ellipse cx="${n(h.x)}" cy="${n(h.y + 20)}" rx="${n(34 + 20 * dn)}" ry="7" fill="#5a4a7a" opacity="${n(0.5 * dn)}"/>` + BM.shade(540, 900, 1300, 0.35, C.night, 1);
  return { s: `<g transform="translate(${n(4 * Math.sin(u * 22) * (1 - dn))},0)">${sc}</g>`, g: null, f: [[680, 900, 150], [100, 1180, 130]] }; });
shot("15b", "L15", () => WD("L15", "mirror") - 0.4, [1.0, 1.1, 820, 1000], (u, x) => { const r = BM.momRoom(x.t, { open: 0.12, mirrorMom: { sit: 1, shh: 0 }, mirrorView: momMirror }); return { s: r.svg + BM.fig({ who: "mia", x: 430, y: 1770, k: 4.6, turn: -0.55, lean: 8, nod: 1.2, fear: 0.9, mouth: "o", look: [-0.7, 0.75], wN: [30, -72], hN: "palm", lt: { dir: [1, 0.2], col: "#ffcf8a", a: 0.4 } }, x.t).svg + r.light, g: null, f: [[430, 1500, 60], [900, 800, 60]] }; });
// FIX 23: the reflected Mom's near arm runs from her screen-right shoulder across the lower ribs to a bent elbow, the forearm rises 57 deg, the simple hand lands on the chin line
shot("15c", "L15", () => WD("L15", "not") - 0.3, [1.0, 1.08, 540, 900], (u, x) => ({ s: SC.momClose(x.t, clamp((u - 0.2) / 1.0), { v2: 1, vl: 540 - 540 / (camK(x.s, u) * 1.02), vb: 900 + 1020 / (camK(x.s, u) * 1.02) }), g: null, f: u >= 0.7 ? [[540, 900, 200], [770, 700, 120]] : [[540, 900, 200]] }));   /* MARY-V7 C10 (momClose = this shot's picture, the shh on Mom's lips + Mary leaning out at even speed u 0.2-1.2) */
// 16 after L15: Mia backs out without a sound, her hand over her mouth
// RIG-API (FIX 24, backpedal): the hand leaves the quilt for her mouth over the first 0.25 s while her eyes go to the mirror; then the rig's "back" gait (two 0.25 L steps 0.60 s apart, rear ball first)
// takes her back toward the door at screen right, her head turns 22 deg toward the double, and the foreground jamb at x 1015 clips her trailing shoulder and hip as she clears it
shot("16", "L15", () => LN("L15").end + 0.9, [1.12, 0.98, 600, 1300], (u, x) => { const tt = x.t, r = BM.momRoom(tt, { open: 0.12, mirrorMom: { sit: 1, shh: 1 }, mirrorView: (bw, bh) => momMirror(bw, bh, 1) }), hd = E(u / 0.25);   /* MARY-V7 C11: the wide keeps her */   /* FIX 22: the leaf stays at 15 deg */
  /* Sol r2 FIX 16 + 24: she starts at the bedside spot where shot 14 ends (x 792, here 810), hand at the mouth, eyes + chin 18 deg toward the glass; two
     backward steps 0.60 s apart (contacts 44.82 / 45.42), 0.30 L = ~75 px on screen, rear ball first, heel settles in 0.10 s, the hip 12 px over the new
     stance foot, 15 px clearance; the jamb (in to x 945 for this wide) takes her trailing shoulder ~45.15, hip ~45.33, rear shoe ~45.4 */
  const m = BM.fig({ who: "mia", x: 810, y: 1770, k: 4.26, turn: -0.55, hturn: 0.22 * E((u - 0.25) / 0.3), look: [lerp(-0.6, 0.9, hd), 0.1], walk: { gait: "back", t: tt - 44.22, tune: { step: 0.30 } }, wN: [lerp(30, 10, hd), lerp(-76, -120, hd)], hN: "open", fear: 1, lt: { dir: [1, 0.2], col: "#ffcf8a", a: 0.4 } }, tt);
  const jamb = `<rect x="945" y="0" width="160" height="${H}" fill="#2a2236" stroke="${INK}" stroke-width="4"/><rect x="945" y="0" width="12" height="${H}" fill="#6a5a74"/>`;
  return { s: r.svg + m.svg + jamb + r.light, g: null, f: [[m.head.x, m.head.y, 60]] }; });
// 17 L16 the living room: every mirror covered (old custom), then Mia covers the big mirror, from 3/4 behind
// FIX 25: 0.85 s for Mia to get back to Zoe and reach into her bag; 46.52-47.32 a coat drops over the hall mirror (insert), 47.32-48.12 a sheet over Mom's wardrobe
// mirror (insert); each cloth reaches >= 30 px past its glass edges; then the pink blanket in 17b.
const clothInset = (tt, t0, kind, px, py) => { const q = tt - t0; if (q < -0.02 || q > 0.95) return ""; const pop = E((q + 0.02) / 0.1), p = E(q / 0.55), gx = px + 65, gy = py + 62, gw = 270, gh = 500;
  const cloth = kind === "coat" ? "#5a4640" : "#ece6da", clothS = kind === "coat" ? "#46352f" : "#cfc7b6", hem = gy - 40 + (gh + 70) * p;
  let g = `<rect x="${px}" y="${py}" width="400" height="624" rx="26" fill="#1c2140" stroke="${INK}" stroke-width="5"/>` + BM.mirror({ x: gx, y: gy, w: gw, h: gh, frame: 26, col: kind === "coat" ? "#9a7a4a" : "#8a6a4c", content: BM.glow(gx + 150, gy + 160, 300, "cool", 0.35) + `<rect x="${gx + 20}" y="${gy + 40}" width="${gw - 40}" height="${gh - 80}" fill="#2e3658" opacity="0.7"/>`, wallShadow: 0 });
  g += `<path d="M${gx - 30},${gy - 40} L${gx + gw + 30},${gy - 40} L${gx + gw + 30},${n(hem)} Q${gx + gw * 0.75},${n(hem + 24)} ${gx + gw * 0.5},${n(hem + 4)} Q${gx + gw * 0.25},${n(hem + 26)} ${gx - 30},${n(hem + 6)} Z" fill="${cloth}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>` + [0.2, 0.45, 0.72].map((u2) => `<path d="M${n(gx - 30 + (gw + 60) * u2)},${gy - 36} L${n(gx - 30 + (gw + 60) * u2 + 14)},${n(hem - 6)}" stroke="${clothS}" stroke-width="9" opacity="0.7"/>`).join("");
  if (kind === "coat") g += `<path d="M${gx - 30},${gy - 40} L${gx + gw + 30},${gy - 40}" stroke="#b8a070" stroke-width="9"/>`;
  return `<g transform="translate(${n(px + 200)},${n(py + 312)}) scale(${(0.92 + 0.08 * pop).toFixed(3)}) translate(${n(-px - 200)},${n(-py - 312)})" opacity="${n(pop * (1 - E((q - 0.8) / 0.15)))}">${g}</g>`; };
shot("17", "L16", () => LN("L16").at - 0.2, [1.0, 1.16, 540, 1000], (u, x) => { const sc = E(u / 2.8), tt = x.t, rc = E((u - 0.1) / 0.6) * (1 - E((u - 0.85) / 0.2));
  return { s: BM.view(SC.livingAt(tt, "covered", { mo: { turn: 0.35, hturn: lerp(-0.5, 0.4, sc), look: [lerp(-1, 0.8, sc), -0.1], fear: 0.5, tilt: 3 * SIN(tt, 1.2), lean: 20 * rc, wN: [lerp(10, 24, rc), lerp(-96, -46, rc)], hN: rc > 0.1 ? "open" : "grip", eN: 1 }   /* FIX 25: torso 20 deg toward the bag, the near arm reaches into the opening (hand behind the rim) */, zo: { turn: -0.4, hturn: lerp(0.3, -0.3, sc), look: [lerp(0.8, -0.6, sc), 0], fear: 0.3, tilt: -3 * SIN(tt, 1.5) } }), { x: 540, y: 1100, z: 1.75 }) + clothInset(tt, 46.52, "coat", 110, 1180) + clothInset(tt, 47.32, "sheet", 560, 1180), g: GR[26], f: [[380, 860, 90], [700, 860, 90]] }; });
// FIX 26: framed to the hips; the pink blanket starts 135 px below the rail, both grips rise to 35 px above it over 0.62 s (20 deg elbows), the top fold lowers 35 px over the rail, released by 50.55 s
shot("17b", "L16", () => WD("L16", "now") - 0.3, [1.0, 1.06, 600, 900], (u, x) => { const tt = x.t, up = E((u - 0.1) / 0.6), fold = E((u - 0.9) / 0.5), rel = E((u - 1.5) / 0.13), hP = rel > 0.5 ? "open" : "grip";
  /* Sol r2 FIX 26: the grips start 135 px below the mirror's lower rail (y 1300), rise to 30 px above it over 0.60 s (RD 0.94 = 20 deg elbows), the top fold lowers 35 px, released by 50.62 s;
     the glass shows the same two wrists + a cloth between them (mitten over each corner), mirrored through the pane */
  const dr = lerp(36.3, 16.7, up) + 4.2 * fold + 1 * rel, mir = { x: 520, y: 240, w: 486, h: 1060 };
  const K = 8.4, X = 560, mkb = (y, wN, wF) => BM.fig({ who: "mia", x: X, y, k: K, view: "back", turn: -0.35, legs: "none", wN, wF, hN: hP, hF: hP, lt: { dir: [-1, -0.4], col: "#ffc070", a: 0.45 } }, tt);
  const p0 = mkb(2200, [-30, -100], [30, -100]), Y = 2200 + (1130 - p0.shoulder.N.y), p1 = mkb(Y, [-30, -100], [30, -100]), RD = 0.94 * 44.2, cc = Math.sqrt(RD * RD - dr * dr), syL = (p1.shoulder.N.y - Y) / K;
  const aim = (sh, side) => [(X - (sh.x + side * cc * K)) / K, (sh.y + dr * K - Y) / K];
  const m = mkb(Y, aim(p1.shoulder.N, 1), aim(p1.shoulder.F, -1));
  // the reflection: front view, 6.2 px/cm (farther behind the glass), shoulders at y 880, the wrists at +-cc below the shoulders like the real ones
  const kr = 6.2, rcx = 763, rsy = 880, r = BM.fig({ who: "mia", x: rcx, y: rsy - syL * kr, k: kr, turn: 0.12, legs: "none", wN: [-cc, syL + dr], wF: [cc, syL + dr], hN: hP, hF: hP, fear: 0.8, mouth: "press", look: [0.3, 0] }, tt);
  const hl = r.hand.N.x < r.hand.F.x ? r.hand.N : r.hand.F, hr = hl === r.hand.N ? r.hand.F : r.hand.N, hy = rsy + dr * kr, sg = 5 * kr * 0.5, ax = hl.x + 3, bx = hr.x - 3, mx = (ax + bx) / 2, hang = 33 * kr, low = hy + hang;
  const cd = `M${n(ax)},${n(hy)} Q${n(mx)},${n(hy + 3 * kr)} ${n(bx)},${n(hy)} Q${n(bx + 4 * kr)},${n(hy + hang * 0.5)} ${n(bx + 5 * kr)},${n(low)} Q${n(mx + 6 * kr)},${n(low + 5 * kr)} ${n(mx)},${n(low + 1.5 * kr)} Q${n(mx - 6 * kr)},${n(low + 5 * kr)} ${n(ax - 5 * kr)},${n(low)} Q${n(ax - 4 * kr)},${n(hy + hang * 0.5)} ${n(ax)},${n(hy)} Z`;
  const rcloth = `<defs><clipPath id="bmRh"><circle cx="${n(hl.x)}" cy="${n(hl.y)}" r="${n(2.6 * kr)}"/><circle cx="${n(hr.x)}" cy="${n(hr.y)}" r="${n(2.6 * kr)}"/></clipPath><clipPath id="bmRc"><path d="${cd}"/></clipPath></defs><path d="${cd}" fill="#8f4f6a"/><g clip-path="url(#bmRc)">${[0.25, 0.7].map((q) => `<path d="M${n(ax + (bx - ax) * q)},${n(hy + 2 * kr)} L${n(ax + (bx - ax) * q - 2 * kr)},${n(low + 4 * kr)} L${n(ax + (bx - ax) * q + 2 * kr)},${n(low + 4 * kr)} Z" fill="#6f3550" opacity="0.7"/>`).join("")}<path d="M${n(ax)},${n(hy)} Q${n(mx)},${n(hy + 3 * kr)} ${n(bx)},${n(hy)}" stroke="#b06a86" stroke-width="${n(1.6 * kr)}" fill="none"/></g><path d="${cd}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><g clip-path="url(#bmRh)">${r.svg}</g>`;
  const inner = R2(mir.x, mir.y, mir.w, mir.h, "#4a5788") + `<g filter="url(#bm-glass)">${r.svg}${rcloth}</g>`;
  return { s: `<defs><linearGradient id="bmCg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a4a72"/><stop offset="1" stop-color="#8a7aa8"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#bmCg)"/><rect width="${W}" height="${H}" fill="url(#bm-paper)"/>` + R2(0, 1560, W, 360, "#6a4a3a") + BM.mirror({ ...mir, frame: 22, col: "#8a6a4c", content: inner }) + SC.blanketSag(m.hand.N, m.hand.F, 8.4 * 1.39) + m.svg + BM.shade(540, 900, 1300, 0.3, C.night, 1), g: null, f: [[rcx, 900, 130]] }; });
// 18 L17 inserts: the oven-door glass and a tea towel; then the blanket over the TV
// FIX 27: the towel starts 80 px above the handle in Mia's grip, its top 45 px folded over the handle, opens over 0.35 s to land 25 px outside all four glass edges, the mitten
// overlaps the top fold by 12 px, then the hand withdraws once the fold carries the weight
shot("18", "L17", () => LN("L17").at - 0.2, [1.0, 1.06, 540, 900], (u, x) => { const tt = x.t, I = INK, gx = 330, gy = 760, gw = 420, gh = 300, op = E((u - 0.12) / 0.35), wd = E((u - 0.55) / 0.3), cw = lerp(150, gw + 50, op), ch = lerp(190, 465, op), top = lerp(552, 620, E((u - 0.05) / 0.2)), ccx = 540;
  let s = R2(0, 0, W, H, "#5d6a8e") + `<rect x="0" y="0" width="${W}" height="420" fill="#e9e5dd" stroke="${I}" stroke-width="3"/><rect x="180" y="520" width="720" height="1180" rx="18" fill="#c9ccd2" stroke="${I}" stroke-width="4"/><rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="14" fill="#1c2236" stroke="${I}" stroke-width="4"/>`;
  /* Sol r2 FIX 27: the dim reflected neck + shoulders run 45 px down to the bezel (clipped there), and one dim streak of room light crosses the whole glass before the towel covers it */
  const stx = lerp(gx - 140, gx + gw + 60, E(u / 0.3));
  s += `<clipPath id="bmOg"><rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="14"/></clipPath><g clip-path="url(#bmOg)"><g opacity="0.45" filter="url(#bm-glass)">${BM.headAt("mia", gx + 260, gy + 170, 6, { fear: 0.6, mouth: "press", neck: 15, collar: BM.CH.mia.top, body: -8 }, tt)}</g><path d="M${n(stx)},${gy} L${n(stx + 70)},${gy} L${n(stx + 10)},${gy + gh} L${n(stx - 60)},${gy + gh} Z" fill="#dfeaff" opacity="0.14"/></g><path d="M${gx + 30},${gy + 20} L${gx + 90},${gy + 20} L${gx + 40},${gy + gh - 20} L${gx},${gy + gh - 20} Z" fill="#fff" opacity="0.12"/>` + `<rect x="250" y="630" width="580" height="34" rx="17" fill="#9aa0a8" stroke="${I}" stroke-width="3"/>`;
  const tx0 = ccx - cw / 2, tx1 = ccx + cw / 2, bot = top + ch;
  s += `<path d="M${n(tx0)},${n(top)} L${n(tx1)},${n(top)} L${n(tx1 + 6)},${n(bot)} Q${n(ccx + cw * 0.25)},${n(bot + 16)} ${n(ccx)},${n(bot + 2)} Q${n(ccx - cw * 0.25)},${n(bot + 18)} ${n(tx0 - 6)},${n(bot)} Z" fill="#e7d9b8" stroke="${I}" stroke-width="3"/><path d="M${n(tx0 + 4)},${n(top + 46)} L${n(tx1 - 4)},${n(top + 46)}" stroke="#bfae8a" stroke-width="5"/><path d="M${n(tx0 + cw * 0.12)},${n(top + ch * 0.28)} L${n(tx1 - cw * 0.12)},${n(top + ch * 0.28)} M${n(tx0 + cw * 0.1)},${n(top + ch * 0.4)} L${n(tx1 - cw * 0.1)},${n(top + ch * 0.4)}" stroke="#c74a4a" stroke-width="12"/>`;
  const hx = lerp(560, 760, wd), hy = lerp(top + 14, 380, wd), rx = lerp(1080, 1180, wd);
  s += insertArm({ x: hx, y: hy + 40 }, { ang: -32, cw: 100, lt: [0.3, -1] });
  return { s: s + BM.shade(540, 900, 1300, 0.35, C.night, 1), g: GR[64], f: [] }; });
// 18b: FIX 28: the TV is dark (14 px bezel), the pale palm shows inside the glass for 0.25 s, Mia's pink cuff comes in from the left with the mitten 12 px over the cloth's leading edge,
// the cloth folds 30 px round the bezel top and hangs 24 px past the screen bottom, the grip lets go 0.12 s after the top is supported
shot("18b", "L17", () => WD("L17", "all") - 0.1, [1.0, 1.1, 540, 960], (u, x) => { let hp = { x: 300, y: 600 }; const tt = x.t, p = E(u / 0.55), ov = 0.06 * pulse(u, 0.62, 0.12), rel = E((u - 0.6) / 0.12), wd = E((u - 0.62) / 0.2), pl = pulse(u, 0.17, 0.125);
  const post = (ms, zs, r) => { const tv = r.tv, z = 2.5, cx = tv.x + tv.w / 2, bz = 14 / z, sid = "bmTv";
    let s = `<rect x="${n(tv.x - bz)}" y="${n(tv.y - bz)}" width="${n(tv.w + 2 * bz)}" height="${n(tv.h + 2 * bz)}" rx="2" fill="#0b0e1a" stroke="${INK}" stroke-width="1.4"/><rect x="${n(tv.x)}" y="${n(tv.y)}" width="${n(tv.w)}" height="${n(tv.h)}" fill="#070a14"/>`;
    if (pl > 0.02) { const P = BM.glassPalm({ wrist: { x: cx + tv.w * 0.08, y: tv.y + tv.h * 0.95 }, root: { x: cx + tv.w * 0.4, y: tv.y + tv.h * 1.8 }, W: tv.w * 0.34, ang: -10, inGlass: 1 }); s += `<clipPath id="${sid}"><rect x="${n(tv.x)}" y="${n(tv.y)}" width="${n(tv.w)}" height="${n(tv.h)}"/></clipPath><g clip-path="url(#${sid})" opacity="${n(pl)}">${P.svg}</g>`; }
    s += BM.glow(cx, tv.y + tv.h / 2, 120, "cool", 0.18 * (1 - p));
    const dr = `<g transform="translate(${n(-30 * (1 - p) / z)},${n(-24 * (1 - p) / z)}) rotate(${n(-10 * (1 - p))} ${n(cx)} ${n(tv.y)})">${BM.blanketDrape(tv.x - 20 / z * 1.2, tv.y - 25 / z, tv.w + 40 / z * 1.2, (tv.h + (25 + 24) / z + 6) * (lerp(0.2, 1, p) + ov), "#4f7f6a", "#3b6252", tt, 0)}</g>`;
    /* Sol r2 FIX 28: the mitten pinches the cover's top-left corner 11 px deep from the first frame, rides it through the fold (25 px round the bezel), then lets go and withdraws 90 px over 0.20 s */
    const ar = -10 * (1 - p) * Math.PI / 180, ddx = tv.x - 19.6 - cx, ddy = -25 / z, cxr = cx + ddx * Math.cos(ar) - ddy * Math.sin(ar) - 30 * (1 - p) / z, cyr = tv.y + ddx * Math.sin(ar) + ddy * Math.cos(ar) - 24 * (1 - p) / z;
    hp = { x: 540 + (cxr - 930) * z + 18 - 55 - 78 * wd, y: 960 + (cyr - 950) * z + 8 - 32 - 45 * wd };
    return s + dr; };
  const room = BM.view(SC.livingAt(tt, "covered", { tvBare: 1, post }), { x: 930, y: 950, z: 2.5 });
  return { s: room + insertArm({ x: hp.x - 20, y: hp.y }, { ang: 210, cw: 90, lt: [0.4, -1] }), g: GR[26], f: [] }; });
// Sol r2 FIX 12 + 29 (local copy of BM.blanketSlip, which is read-only here): Mary's head + shoulders 35 px higher and 25 px screen-left (off Zoe's bun); the falling blanket's left
// corner leads the right by up to 48 px through the last third, and the hem pools in two 30 px folds on the dresser within 0.20 s of contact
function blanketSlip2(t = 0, o = {}) {
  const m = { x: 120, y: 220, w: 840, h: 1180 }, sl = o.slide ?? 1, I = INK;
  let inner = BM.livingMirrorView(m, "night", t) + BM.glow(m.x + 200, m.y + 400, 500, "warm", 0.5);
  inner += BM.maryIn(t, { hx: 515, hy: 765, k: 11.5, veil: [0.1, 0.1], look: [-0.5, 0.6], ...(o.mary ?? {}) }).svg;
  inner += `<g filter="url(#bm-glass)">${BM.fig({ who: "zoe", x: 700, y: 1000 + 133 * 9.5, k: 9.5, turn: -0.1, legs: "none", smile: 0.7, mouth: "smile", lt: { dir: [-1, -0.3], a: 0.4 } }, t).svg}${BM.fig({ who: "mia", x: 420, y: 1000 + 133 * 9.5, k: 9.5, turn: lerp(0.67, 0.3, o.mHT ?? 0), hturn: 0.39 * (o.mHT ?? 0), legs: "none", stare: 1, look: [1, 0.05], mouth: "line", tear: o.tear ?? 1, lt: { dir: [-1, -0.3], a: 0.4 } }, t).svg}</g>`;
  let s = R2(0, 0, W, H, "#5d6896") + BM.mirror({ ...m, frame: 26, col: "#b08a50", content: inner, sheenX: 0.3 });
  const x0 = m.x - 20, w = m.w + 40, yt = m.y - 24 + sl * (m.h - 40), hh = 120 + (1 - sl) * m.h, yb = yt + hh, dl = 48 * Math.sin(Math.PI * clamp((sl - 0.62) / 0.38)) * (sl < 1 ? 1 : 0), bunch = E((sl - 0.8) / 0.2);
  const d = `M${n(x0 - 10)},${n(yt + dl)} Q${n(x0 + w / 2)},${n(yt - 16 + dl * 0.5)} ${n(x0 + w + 10)},${n(yt)} L${n(x0 + w + 16)},${n(yb)} L${n(x0 - 16)},${n(yb + 6)} Z`;
  s += `<path d="${d}" fill="#8f4f6a" stroke="${I}" stroke-width="2.6"/>` + [0.2, 0.42, 0.66, 0.84].map((q) => `<path d="M${n(x0 + w * q)},${n(yt + 10 + dl * (1 - q))} L${n(x0 + w * q + w * 0.07)},${n(yt + 10 + dl * (1 - q))} L${n(x0 + w * q + w * 0.03)},${n(yb - 6)} L${n(x0 + w * q - w * 0.03)},${n(yb - 6)} Z" fill="#6f3a52" opacity="0.55"/>`).join("");
  s += R2(0, 1480, W, 440, "#8a6a4c") + R2(0, 1460, W, 26, "#a0805e", `stroke="${I}" stroke-width="2"`);
  if (bunch > 0.02) for (const [cx, ww, dd] of [[185, 170, 30], [515, 100, 28]]) { const dp = dd * bunch; s += `<path d="M${n(cx - ww / 2)},${n(1456)} Q${n(cx - ww * 0.4)},${n(1456 + dp * 1.1)} ${n(cx)},${n(1456 + dp)} Q${n(cx + ww * 0.4)},${n(1456 + dp * 1.1)} ${n(cx + ww / 2)},${n(1456)} Z" fill="#8f4f6a" stroke="${I}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${n(cx - ww * 0.12)},${n(1458)} L${n(cx + ww * 0.02)},${n(1456 + dp * 0.9)}" stroke="#6f3a52" stroke-width="5" opacity="0.7"/>`; }
  s += BM.fig({ who: "mia", x: 360, y: 1560 + 133 * 12, k: 12, view: "back", turn: 0.1, legs: "none", lt: { dir: [-1, -0.5], a: 0.4 } }, t).svg + BM.fig({ who: "zoe", x: 720, y: 1560 + 133 * 12 - (o.zy ?? 0), k: 12, view: "back", turn: -0.1, legs: "none", tilt: o.ztilt ?? 0, lt: { dir: [-1, -0.5], a: 0.4 } }, t).svg;
  return { svg: s + BM.glow(150, 500, 700, "warm", 0.3) + BM.shade(540, 900, 1300, 0.4, C.night, 1) };
}
// 19 L18 Zoe laughs... the blanket slides off the big mirror: Mia's reflection faces the wrong way
shot("19", "L18", () => LN("L18").at - 0.2, [1.0, 1.26, 540, 900], (u, x) => ({ s: blanketSlip2(x.t, { slide: E((x.t - WD("L18", "until")) / 0.9), zy: 9 * (pulse(x.t, 53.18, 0.1) + pulse(x.t, 53.40, 0.1)) - 12 * E((x.t - WD("L18", "until")) / 0.3) * 0, ztilt: -7 * E((x.t - 53.18) / 0.39) * (1 - E((x.t - 53.8) / 0.3)), mHT: E((x.t - WD("L18", "until")) / 0.28), mary: { tilt: lerp(-8, -24, clamp((x.t - WD("L18", "until") - 0.9) / (x.t - u + x.dur - WD("L18", "until") - 0.9))) } }).svg   /* MARY-V7 C12: the blanket uncovers her first; once it is off, only her head tips */   /* FIX 29: two 9 px shoulder rises + a 7 deg head tip at 53.18 s, the reflected face turns 35 deg toward reflected Zoe over 0.28 s at the reveal */, g: null, f: E((x.t - WD("L18", "until")) / 0.9) >= 0.4 ? [[700, 1000, 140], [380, 1000, 140], [540, 800, 100]] : [[700, 1000, 140], [380, 1000, 140]] }));
// 20: the reverse, FIX 30: they stay UPRIGHT at the bag openings (shoulder lines on the shot-19 heights: same k 12 and floor y as the real girls of shot 19, so
// within a few px), Zoe recoils for 0.25 s and looks 20 deg to the sash; the upright torso + bent elbow she ends on is the shot-21 start (58.07 s), the pointing arm starts to lift
shot("20", "L18", () => LN("L18").end + 0.5, [1.0, 1.1, 560, 1000], (u, x) => { const tt = x.t, bM = SIN(tt, 3.1), bZ = SIN(tt, 2.2, 1), rc = E(u / 0.12) * (1 - E((u - 0.12) / 0.13)), zl = E((u - 0.3) / 0.25), lift = E((u - (x.dur - 0.55)) / 0.5), se = E((u - (x.dur - 0.17)) / 0.17), yb = 1010 + 133 * 14;   /* heads raised from the shot-19 edge peek so both faces read */
  let s = `<rect width="${W}" height="${H}" fill="#3a3050"/>` + `<rect width="${W}" height="${H}" fill="url(#bm-paper)" opacity="0.5"/>` + BM.glow(1040, 500, 800, "cool", 0.35);
  s += `<path d="M960,0 L1080,0 L1080,1300 L${n(990 + 14 * SIN(tt, 1.3))},1300 Q${n(1010 + 10 * SIN(tt, 1.1))},650 960,0 Z" fill="#2f6f73" stroke="${INK}" stroke-width="3"/>` + `<rect x="0" y="1500" width="${W}" height="420" fill="#6a4a3a"/>`;
  const lt = { dir: [-1, -0.4], col: "#ffc070", a: 0.45 };
  const z = BM.fig({ who: "zoe", x: 380, y: yb, k: 14, turn: 0.1 + 0.15 * zl, hturn: 0.1 + 0.05 * zl, lean: -6 * rc, legs: "none", wN: [lerp(8, 10, lift), lerp(-70, -90, lift)], hN: "grip", eN: 1, wF: [-8, -66], hF: "grip", eF: 1, fear: lerp(0.15, 0.7, zl), look: [lerp(-0.2, 0.55, zl) + 0.45 * se, lerp(0, -0.05, zl) - 0.3 * se], tilt: -5 * rc, lt }, tt);   /* Sol r2 FIX 30: she looks at Mia, then the eyes go 15 deg to the sash over the last 0.17 s (se); the head follows in 21 */
  const m = BM.fig({ who: "mia", x: 730, y: yb, k: 14, turn: -0.15, legs: "none", fear: 0.55, mouth: "press", look: [0.1, -0.2], blink: pulse(u, 1.25, 0.08), tilt: 2 * bM, lt }, tt);
  s += z.svg + m.svg + `<path d="M-20,1560 Q220,1490 560,1560 L560,1940 L-20,1940 Z" fill="#3f8f86" stroke="${INK}" stroke-width="3"/><path d="M520,1560 Q800,1490 1100,1560 L1100,1940 L520,1940 Z" fill="#c76f8a" stroke="${INK}" stroke-width="3"/>`;
  return { s, g: [760, 700, 0.45, 1150], f: [[400, 930, 150], [740, 930, 150]] }; });
// 21: Zoe close, pointing at the window, whispering. FIX 31: the room behind her is drawn WITHOUT the second Zoe (Mia stays on the pink bag), the reach is shortened
const livingMia = (tt) => { const r = BM.livingRoom(tt, { state: "covered" }), c = r.c, bm = BM.sleepingBag(c, -0.43, 1.3, 3.2, "#c76f8a", "#9c4f6a", { sit: 2.75 }), bz = BM.sleepingBag(c, 0.43, 1.3, 3.2, "#3f8f86", "#2c6a64", { sit: 2.75 });
  return r.back + bm.back + bz.back + BM.fig({ who: "mia", ...bm.seat, legs: "none", lt: { dir: [-1, -0.4], col: "#ffc070", a: 0.45 }, turn: 0.35, look: [0.6, 0] }, tt).svg + bm.front + bz.front + r.light; };
shot("21", "L18b", () => LN("L18b").at - 0.2, [1.0, 1.1, 520, 900], (u, x) => { const tt = x.t, pt = E((u - 0.15) / 0.5);
  const z = BM.fig({ who: "zoe", x: 430, y: 840 + 133 * 14.3, k: 14.3, turn: 0.35, hturn: lerp(0.15, 0.35, E(u / 0.3)), legs: "none", wN: [lerp(8, 24.8, pt), lerp(-88, -124, pt)], hN: "point", eN: 1, wF: [-8, -80], hF: "grip", fear: 0.75, talk: TALK(x, "Z"), look: [1, -0.35], tilt: -4 + 2 * SIN(tt, 2.3), lean: 3 * SIN(tt, 1.4), lt: { dir: [1, -0.3], col: C.moon, a: 0.5 } }, tt);
  return { s: `<g filter="url(#bm-b8)">${BM.view(livingMia(tt), { x: 520, y: 820, z: 2.4 })}</g>` + z.svg + `<path d="M-20,1560 Q500,1480 1100,1600 L1100,1940 L-20,1940 Z" fill="#3f8f86" stroke="${INK}" stroke-width="3"/>`, g: [700, 800, 0.4, 1100], f: [[430, 840, 150]] }; });
// Sol r2 FIX 30 (local copy of BM.windowPalm, read-only lib): the small reflected Zoe faces and points the way she does in 21 (turn 0.35, eyes on the sash), the muntins are 14 px
// instead of 22 so Mary's half-mask and palm read at phone size, and the fog is concentrated on the hand instead of spread over the pane
function windowPalm2(t = 0, o = {}) {
  const wx = 130, wy = 280, ww = 820, wh = 1240, u = ease(clamp((t - 0.2) / 1.2)), I = INK, LNE = (d, w, col, ex = "") => `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;
  let room = R2(wx, wy, ww, wh, "#2a2f55") + R2(wx, wy + wh * 0.62, ww, wh * 0.38, "#3a2f3a") + BM.glow(wx + 150, wy + 430, 300, "warm", 0.9);
  room += `<path d="M${wx + 120},${wy + 470} L${wx + 150},${wy + 380} L${wx + 210},${wy + 380} L${wx + 240},${wy + 470} Z" fill="#f6d08a" stroke="${I}" stroke-width="2.4"/>` + LNE(`M${wx + 180},${wy + 470} L${wx + 180},${wy + wh * 0.66}`, 6, "#3a3a4a");
  room += `<path d="M${wx + 40},${wy + wh * 0.7} Q${wx + ww / 2},${wy + wh * 0.6} ${wx + ww - 40},${wy + wh * 0.7} L${wx + ww - 40},${wy + wh * 0.86} L${wx + 40},${wy + wh * 0.86} Z" fill="#4f5f8a" stroke="${I}" stroke-width="2.4"/>`;
  room += BM.fig({ who: "mia", x: 195, y: wy + wh * 0.66 + 133 * 4.6, k: 4.6, turn: 0.25, legs: "none", fear: 0.5, look: [0.15, -0.9], lt: { dir: [-1, -0.4], a: 0.4 } }, t).svg + BM.fig({ who: "zoe", x: 280, y: wy + wh * 0.66 + 133 * 4.6, k: 4.6, turn: 0.35, hturn: 0.35, legs: "none", wN: [24.8, -124], hN: "point", eN: 1, fear: 0.7, look: [1, -0.35], lt: { dir: [-1, -0.4], a: 0.4 } }, t).svg;
  room += R2(wx, wy + wh * 0.84, ww, wh * 0.16, "#c76f8a").replace("/>", ' opacity="0.8"/>') + R2(wx + ww * 0.5, wy + wh * 0.84, ww * 0.5, wh * 0.16, "#3f8f86").replace("/>", ' opacity="0.8"/>');
  let inner = R2(wx, wy, ww, wh, "#121733") + `<g opacity="0.5">${room}</g>`;
  inner += BM.maryIn(t, { hx: 735, hy: 865, k: 19, veil: [0.1, 0.95], look: [0, 0], tilt: lerp(-6, -20, clamp(t / (o.dur ?? 1.94))) }).svg;
  const pl = BM.glassPalm({ wrist: { x: 420, y: 1215 - 25 * u }, root: { x: 460, y: 1560 }, W: 180, ang: 6, mirror: 1, press: u, ring: 30 + 40 * u, taper: 75 / 180 });
  inner += BM.fog([{ x: 425, y: 1080 - 25 * u, r: 190 * (0.7 + 0.3 * u), a: 0.42 * u }]) + `<g opacity="1">${pl.svg}</g>` + `<defs><linearGradient id="bm-wpf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121733" stop-opacity="0"/><stop offset="1" stop-color="#121733" stop-opacity="0.85"/></linearGradient></defs>` + R2(wx, 1380, ww, 140, "url(#bm-wpf)");
  let g = R2(0, 0, W, H, "#4f5d8e") + BM.mirror({ x: wx, y: wy, w: ww, h: wh, frame: 34, col: "#e8e0d0", content: inner, sheenX: 0.25, tintA: 0.02, wallShadow: 0 });
  g += LNE(`M${wx + ww / 2},${wy} L${wx + ww / 2},${wy + wh} M${wx},${wy + wh * 0.42} L${wx + ww},${wy + wh * 0.42}`, 14, "#e8e0d0") + LNE(`M${wx + ww / 2},${wy} L${wx + ww / 2},${wy + wh} M${wx},${wy + wh * 0.42} L${wx + ww},${wy + wh * 0.42}`, 2.4, I, `opacity="0.4"`);
  g += `<path d="M0,120 L150,120 Q120,900 170,1680 L0,1680 Z M1080,120 L930,120 Q960,900 910,1680 L1080,1680 Z" fill="#2f6f73" stroke="${I}" stroke-width="2.4"/>` + LNE(`M60,140 Q50,900 80,1660 M1020,140 Q1030,900 1000,1660`, 16, "#245a5e", `opacity="0.8"`) + LNE(`M0,110 L1080,110`, 9, "#b08a50");
  g += R2(80, 1560, 920, 30, "#e8e0d0").replace("/>", ` stroke="${I}" stroke-width="2.4"/>`) + R2(0, 1590, W, 330, "#4f5f8a") + BM.glow(540, 1800, 600, "warm", 0.35);
  return { svg: g + BM.shade(540, 1000, 1300, 0.35, C.night, 1) };
}
shot("21b", "L19", () => LN("L19").at - 0.1, [1.0, 1.1, 540, 900], (u, x) => ({ s: windowPalm2(u, { dur: x.dur }).svg, g: GR[52] ?? null, f: [[735, 865, 160]] }));   /* MARY-V7 C14 */
// Sol r2 FIX 13 (local copy of BM.glassesHeld, read-only lib): the two lens images differ (near lens: image +18 px toward the window, 13 % smaller; far lens: +15 px further), the lens tint
// keeps 25 % of Zoe's eye through it early in the turn, and one room highlight slides across both curved rims during the 0.27 s turn
function glassesHeld2(t = 0, o = {}) {
  const I = INK, near = o.near ?? 1, k = 40, blink = o.blink ?? 0, tn = o.turn ?? 1, pxu = 1 / (k * 0.86);
  let g = R2(0, 0, W, H, "#5a4a72") + `<rect width="${W}" height="${H}" fill="url(#bm-paper)" opacity="0.5"/>` + BM.glow(140, 300, 700, "warm", 0.5);
  { let fl = `<path d="M-20,120 Q300,330 620,170 Q820,80 1100,210" stroke="#2b2233" stroke-width="3" fill="none"/>`; for (let i = 0; i < 15; i++) { const q = i / 14, xx = lerp(-10, 1090, q), yy = q < 0.58 ? 120 + Math.sin(q / 0.58 * Math.PI) * 150 - q * 60 : 170 + Math.sin((q - 0.58) / 0.42 * Math.PI) * -40 + (q - 0.58) * 90; fl += BM.glow(xx, yy + 16, 46, "warm", 0.55) + `<ellipse cx="${n(xx)}" cy="${n(yy + 14)}" rx="7" ry="10" fill="${i % 3 ? "#ffd590" : "#ffb070"}" stroke="${I}" stroke-width="2"/>`; } g += fl; }
  g += `<path d="M900,0 L1080,0 L1080,1920 L960,1920 Q920,900 900,0 Z" fill="#2f6f73" stroke="${I}" stroke-width="2.4"/><path d="M970,0 Q980,900 1020,1920" stroke="#245a5e" stroke-width="14" fill="none" opacity="0.8"/>`;
  let li = 0;
  const lens = (l) => { const far = l.rx < 4.3 * 0.93 ? 1 : 0, dx = (far ? 33 : 18) * pxu, sc = 0.87, id = "bmGl" + li++, cx = l.x, cy = 0.8;
    const a0 = lerp(215, 320, tn) * Math.PI / 180, a1 = a0 + 0.55, rr = 0.9, P = (a) => `${n(cx + rr * l.rx * Math.cos(a))},${n(cy + rr * l.ry * Math.sin(a))}`;
    const hl = tn > 0 && tn < 1 ? `<path d="M${P(a0)} A${n(rr * l.rx)},${n(rr * l.ry)} 0 0 1 ${P(a1)}" stroke="#fff4dc" stroke-width="0.22" fill="none" stroke-linecap="round" opacity="${n(0.85 * Math.sin(Math.PI * tn))}"/>` : "";
    return `<clipPath id="${id}"><ellipse cx="${n(cx)}" cy="${cy}" rx="${n(l.rx)}" ry="${n(l.ry)}"/></clipPath><g clip-path="url(#${id})"><ellipse cx="${n(cx)}" cy="${cy}" rx="${n(l.rx)}" ry="${n(l.ry)}" fill="#4e4466" opacity="${n(lerp(0.75, 0.97, tn))}"/><g opacity="${n(lerp(0.75, 0.97, tn))}"><g transform="translate(${n(cx + dx)},${cy}) scale(${sc}) translate(${n(-cx)},${-cy})">${BM.lensScene(l, t, { near, settle: tn })}</g></g>${hl}</g>`; };
  g += BM.headAt("zoe", 560, 1000, k, { th: lerp(-10, 20, tn), rot: -4 * (1 - tn), fear: 0.9, open: 1.15, mouth: "o", look: [0, 0.05], blink, neck: 15, collar: BM.C.zPj, collarDots: 7, lt: { dir: [-0.8, -0.5], col: "#ffc070", a: 0.45, sh: 0.4 }, lensContent: lens }, t);
  return { svg: g + BM.shade(540, 980, 1300, 0.4, BM.C.night, 1) };
}
// 22 L20 HELD A: Zoe's glasses, Mary grows in each lens
shot("22", "L20", () => LN("L20").at - 0.1, [1.0, 1.06, 560, 1000], (u, x) => ({ s: glassesHeld2(x.t, { near: E(u / Math.max(1, x.dur - 0.3)), blink: pulse(u, 1.4, 0.1), turn: E(u / 0.27) }).svg, g: GR[53], f: [[560, 1000, 300]] }));
// 23 L21 the glasses pinched into the drawer; slam; a hiss; silence
// FIX 34: the mitten pinches the glasses by the bridge (9 px front overlap, the far rim behind the thumb), lowers them 65 px to the drawer floor over 0.35 s onto a contact shadow, withdraws
// from inside the box, wraps the drawer pull, then the drawer front is driven back over 0.22 s so it hides the glasses; the closed drawer holds the last 0.55 s
function drawerAnim(u, dur) {
  const I = INK, wood = "#8a6040", woodS = "#6a4630", woodHi = "#b08458", tClose = dur - 0.55 - 0.22, c = E((u - tClose) / 0.22);
  const low = E((u - 0.3) / 0.35), wd = E((u - 0.65) / 0.3), pull = E((u - 0.95) / 0.35), gx = 470, gy = 1005 + 65 * low, r = 74, fy = 1190 - 430 * c;
  let s = R2(0, 0, W, H, "#3a3f6a") + R2(0, 0, W, 700, "url(#bm-paper)") + BM.glow(860, 520, 700, "warm", 0.45) + BM.blanketDrape(90, -260, 900, 860, "#8f4f6a", "#6f3550", 1.3, 0);
  s += `<rect x="0" y="640" width="${W}" height="56" fill="${woodHi}" stroke="${I}" stroke-width="3"/><rect x="0" y="696" width="${W}" height="1224" fill="${wood}" stroke="${I}" stroke-width="3"/>`;
  s += `<path d="M70,760 L1010,760 L1050,1190 L30,1190 Z" fill="#2a1f26" stroke="${I}" stroke-width="3"/><path d="M70,760 L30,1190 L80,1190 L112,800 Z" fill="${woodS}"/><path d="M1010,760 L1050,1190 L1000,1190 L968,800 Z" fill="${woodHi}" opacity="0.7"/>`;
  /* Sol r2 FIX 31: base, items, glasses (a 7 px contact shadow on the base) and the pull travel as ONE drawer, back and up 430 px on screen (about 125 px of depth) under the fixed carcass rail
     during the slam; the opening is clipped at the rail so nothing rises "through" it */
  s += `<clipPath id="bmDc"><path d="M70,760 L1010,760 L1050,1190 L30,1190 Z"/></clipPath><g clip-path="url(#bmDc)"><g transform="translate(0,${n(-430 * c)})"><path d="M30,1150 L1050,1150 L1050,1196 L30,1196 Z" fill="#4a3446" stroke="${I}" stroke-width="2"/>` + `<ellipse cx="230" cy="1100" rx="120" ry="44" fill="#6f7fa8" stroke="${I}" stroke-width="3"/><circle cx="860" cy="1110" r="52" fill="#d9b25a" stroke="${I}" stroke-width="3"/><circle cx="860" cy="1110" r="20" fill="#2a1f26"/><rect x="380" y="1060" width="150" height="100" rx="6" fill="#e8e0d0" stroke="${I}" stroke-width="3" transform="rotate(-8 455 1110)"/><rect x="396" y="1074" width="118" height="72" fill="#7d9cbc" transform="rotate(-8 455 1110)"/>`;
  const gl = (x) => `<circle cx="${x}" cy="${n(gy)}" r="${r}" fill="#cfe0f0" fill-opacity="0.35" stroke="${C.zFrame}" stroke-width="13"/><circle cx="${x}" cy="${n(gy)}" r="${r}" fill="none" stroke="${I}" stroke-width="3"/><path d="M${x - 40},${n(gy - 30)} Q${x - 20},${n(gy - 52)} ${x + 6},${n(gy - 50)}" stroke="#ffffff" stroke-width="7" fill="none" opacity="0.8" stroke-linecap="round"/>`;
  s += `<ellipse cx="${gx}" cy="1151" rx="${n(150 * (0.4 + 0.6 * low))}" ry="${n(3 + 4 * low)}" fill="#0a0612" opacity="${n(0.25 + 0.5 * low)}"/>` + `<g transform="rotate(-14 ${gx} ${n(gy)})">${gl(gx - r - 14)}${gl(gx + r + 14)}<path d="M${gx - 16},${n(gy - 12)} Q${gx},${n(gy - 28)} ${gx + 16},${n(gy - 12)}" stroke="${C.zFrame}" stroke-width="11" fill="none"/></g></g></g>`;
  // hand: bridge pinch, then out of the box, then onto the pull
  const hx = lerp(gx + 30, 1000, wd) + (540 - 1000) * pull * (wd >= 1 ? 1 : 0), hy = lerp(gy - 22, 520, wd), hx2 = wd >= 0.999 ? lerp(1000, 548, pull) : hx, hy2 = wd >= 0.999 ? lerp(520, fy + 150 - 6, pull) : hy;
  s += `<rect x="10" y="${n(fy)}" width="1060" height="${n(1490 - fy)}" fill="${wood}" stroke="${I}" stroke-width="4"/><rect x="40" y="${n(fy + 25)}" width="1000" height="${n(Math.max(10, 250 - 0))}" rx="6" fill="none" stroke="${woodS}" stroke-width="5"/><ellipse cx="540" cy="${n(fy + 150)}" rx="34" ry="22" fill="#d9c08a" stroke="${I}" stroke-width="3"/>`;
  s += `<rect x="10" y="1490" width="1060" height="20" fill="${woodS}"/><rect x="40" y="1530" width="1000" height="330" rx="6" fill="none" stroke="${woodS}" stroke-width="5"/><ellipse cx="540" cy="1690" rx="34" ry="22" fill="#d9c08a" stroke="${I}" stroke-width="3"/>`;
  const hand = insertArm({ x: hx2 + 20, y: hy2 + 20 }, { ang: -34, cw: 96, lt: [0.4, -1] });
  return s + hand + BM.shade(540, 900, 1300, 0.35, C.night, 1);
}
shot("23", "L21", () => LN("L21").at - 0.1, [1.0, 1.14, 600, 900], (u, x) => ({ s: drawerAnim(u, x.dur), g: GR[54], f: [] }));
// 24 L22: down the dark hall to the open bathroom door far away; the coat over the hall mirror
// RIG-API (FIX 6): one slow eyes-shut walk in floor space ("shut" gait, L 440 px at the start): the camera path (k 9.5 -> 5.2, y 2150 -> 1330) follows the rig's own travel, so the feet stay put on the boards
const shutP = (t0, t1, t) => { const g = (q) => BM.gaitAt("shut", q, 73.9).x; return clamp((g(t) - g(t0)) / (g(t1) - g(t0))); };
// Sol r2 FIX 6 + 32 + 33 + 15: the same "shut" clock as 25 (gt = tt - 64.10; lead "F" = her right foot is gait leg A in this back view, as in 25),
// each 0.71 s step planted on one runner point (the camera moves her by the rig's own travel); the pelvis moves 12 px over the stance foot, 7 px bob,
// 22 px swing clearance (tune at her mid-shot screen L ~580 px); the shoulders turn 3 deg against the hips; the towel arm counter-swings 4 deg.
// Her path runs along the left (guide) wall: x 245 -> 430, so her head clears the door by 70-90 px over the first 0.5 s and the vanity + purple
// seam show through it; her left palm stays ON the wall plane (wall x at her depth, 9 px over it) with a 5 px contact shadow at the heel of the hand
shot("24", "L22", () => LN("L22").at - 0.3, [1.0, 1.16, 540, 860], (u, x) => { const tt = x.t, gt = tt - 64.10, g0 = x.s.at - 64.10, w = shutP(g0, g0 + x.dur, gt), mk = lerp(9.5, 5.2, w), K0 = 8, sc = mk / K0, mx = lerp(245, 430, w), my = lerp(2150, 1330, w);
  const hd = hallDeep(tt, { coat: 1, far: "bath" }), wallX = (1920 - my) / (1920 - hd.e.y1) * hd.e.x0, G8 = BM.gaitAt("shut", gt, 73.9), cs = 1.5 * G8.arm[0] / 5;
  const wnx = (wallX + 9 - mx) / (K0 * sc) + 2.2, H8 = 21.2 * K0;   // the wrist sits ~2 cm inside the palm's outer edge
  const m = BM.fig({ who: "mia", x: mx, y: my, k: K0, view: "back", turn: 0.08, walk: { gait: "shut", t: gt, root: "fixed", lead: "F", tune: { lat: 0.041, bob: 0.012, clear: 0.038 } }, blink: 1, wN: [wnx, -96], hN: "open", wF: [34 + cs, -89], elF: [14, -91], hF: "open", lt: { dir: [0, -1], col: C.moon, a: 0.35 } }, tt);   /* 5b: the towel forearm held out at her side, elbow ~90 deg */
  const hN = m.hand.N, tsw = 4 * Math.cos(2 * Math.PI * ((gt - 0.1) / 1.42 - 0.3));   // the cloth sways 4 deg with her step, 0.1 s behind the pelvis
  return { s: hd.s + `<g transform="translate(${mx.toFixed(2)},${my.toFixed(2)}) scale(${sc.toFixed(4)}) translate(${(-mx).toFixed(2)},${(-my).toFixed(2)})"><ellipse cx="${n(hN.x - 22)}" cy="${n(hN.y + 4)}" rx="${n(5 / sc)}" ry="${n(16 / sc)}" fill="#000" opacity="0.45"/>` + m.svg + towelDrape(m.elbow.F, m.hand.F, H8, tsw) + "</g>", g: GR[66], f: [] }; });
// 25 L23 + L23a: reverse, Mia walks toward us eyes shut, the towel over her forearm; Zoe in the lit living-room doorway behind her
// RIG-API (FIX 6): framing pulled back 12 % so the feet show; the rig's "shut" gait clock puts her right foot down at 75.46 s and her left at 76.17 s; the board scales the wrapper (fig at a fixed k, see below)
// Sol r2 FIX 7 + 33 + 15: the "shut" clock (her right foot = gait leg A plants on 69.78 + 1.42 j), no root sway or turn wobble, so each planted shoe
// holds one floor point; the push (rs) follows her own travel; heel release 0.14 s into double support, the pelvis 10 px over the planted shoe, the
// swing knee bends ~16 deg on screen (kneeOut), the towel arm counter-swings 4 deg. Reframed: the living-room door (Zoe) slides right on the far wall (x 776) and the zoom
// pivots on the guide wall (x 1010), so Zoe's head keeps >= 65 px clear beside Mia's head and above the lowered guide arm; Mia walks ~65 px closer to the right (guide)
// wall, the guide elbow bends 20 deg down and the palm lies on the wall plane (9 px over the wall line at her depth) with a 5 px contact shadow;
// the push pivots at (1010, 1780) so her shoes stay in frame
shot("25", "L23", () => LN("L23").at - 0.2, [1.0, 1.1, 1010, 1780], (u, x) => { const tt = x.t, KF = 10, gt = tt - 69.78, g0 = x.s.at - 69.78, w = shutP(g0, g0 + x.dur, gt), rs = lerp(0.85, 0.90, w), mx = 522, YE = 1790, DZ = 0.1, EX = 700, DD = 76, ZX = EX + DD + 20;
  const z = BM.fig({ who: "zoe", x: ZX, y: 1060, k: 2.9, turn: -0.3, legs: "stand", wN: [-24, -96], hN: "open", eN: -1, fear: 0.6, talk: TALK(x, "Z"), lean: 4 + 3 * TALK(x, "Z"), look: [0.4, 0], lt: { dir: [0, -1], col: "#ffc070", a: 0.5 } }, tt).svg;
  const hd = hallDeep(tt, { far: "living", ex: EX, doorDx: DD, coat: 1, mirSide: 1, inDoor: `<clipPath id="bmZc"><rect x="${EX + DD - 74}" y="640" width="148" height="420"/></clipPath><g clip-path="url(#bmZc)">${z}</g>` });
  const wallX = lerp(1080, hd.e.x1, (1920 - YE) / (1920 - hd.e.y1)), G8 = BM.gaitAt("shut", gt, 73.9), cs = 1.5 * G8.arm[0] / 5, H10 = 21.2 * KF;
  const base = { who: "mia", x: mx, y: YE - BM.gaitAt("shut", g0, 73.9).x * KF * DZ, k: KF, turn: 0.04, walk: { gait: "shut", t: gt, lead: "N", dz: DZ, tune: { lat: 0.028, clear: 0.03, kneeOut: 0.5 } }, blink: 1, fear: 0.6, mouth: "press", hF: "open", wN: [7 + cs, -88], elN: [-12, -91], hN: "open", lt: { dir: [0.5, -0.5], col: "#ffb860", a: 0.4 } };   /* 5b: the towel forearm across the front of her waist */
  const m0 = BM.fig({ ...base, wF: [40, -112] }, tt), X0 = m0.walk.root.x, Y0 = m0.walk.root.y, tipL = Math.hypot(m0.hand.Ftip.x - m0.hand.F.x, m0.hand.Ftip.y - m0.hand.F.y);
  const loc = (wx) => ((wx - mx) / rs + mx - X0) / KF, Sx = (m0.shoulder.F.x - X0) / KF, Sy = (m0.shoulder.F.y - Y0) / KF;
  const Wx = loc(wallX + 9) - tipL * 0.92 / KF, Wy = Sy + 10 + 0.8 * SIN(tt, 3.3), dl = Math.hypot(Wx - Sx, Wy - Sy), ux = (Wx - Sx) / dl, uy = (Wy - Sy) / dl, c20 = Math.cos(20 * Math.PI / 180), s20 = Math.sin(20 * Math.PI / 180), ue = Math.min(24, dl * 0.55);
  const m = BM.fig({ ...base, wF: [Wx, Wy], elF: [Sx + (ux * c20 - uy * s20) * ue, Sy + (ux * s20 + uy * c20) * ue] }, tt);
  const hxp = mx + (m.head.x - mx) * rs, hyp = YE + (m.head.y - YE) * rs, hF = { x: mx + (m.hand.F.x - mx) * rs, y: YE + (m.hand.F.y - YE) * rs };
  const tsw = 4 * Math.cos(2 * Math.PI * ((gt - 0.1) / 1.42 - 0.3)), DN = 98;   // 5b: the hair top stays >= 40 px under the L23 caption box (measured on pixels, not the face circle)   // the cloth sways 4 deg, 0.1 s behind the pelvis; 5b: the picture sits 64 px lower (camera tilted up) so her head stays 40+ px under the L23 caption
  const pic = `<rect x="-200" y="-200" width="1480" height="260" fill="#20263f"/>` + hd.s + `<ellipse cx="${n(wallX + 11)}" cy="${n(hF.y - 2)}" rx="3" ry="15" fill="#000" opacity="0.45"/>` + `<g transform="translate(${n(mx)},${n(YE)}) scale(${rs.toFixed(4)}) translate(${n(-mx)},${n(-YE)})">${m.svg}${towelDrape(m.elbow.N, m.hand.N, H10, tsw)}</g>`;
  return { s: `<g transform="translate(0,${DN})">${pic}</g>`, g: GR[66], f: [[hxp, hyp + DN, m.head.r * rs], [ZX, 680 + DN, 40]] }; });
// 25b: low on her bare feet on the runner, the towel end swinging from her forearm
// RIG-API (FIX 6): the 3x foot insert (L 1320, k 17.86) of the same "shut" gait clock as shot 25, so the right foot is down at 75.46 s and the left ball finds the floor at 76.17 s
shot("25b", "L23a", () => WD("L23a", "whatever") - 0.15, [1.0, 1.1, 540, 1300], (u, x) => { const tt = x.t;
  // round 4b: floor-level camera, the hall's far end at y 700 (screen), the planted soles at y 1450-1550, the legs rise into the unlit dark of the hall and are gone by y 880 (no knees)
  // the camera zooms about the screen centre: screen y = 960 + (y - 960) z, so the horizon is drawn at world 712 and the zoom (1 -> 1.1) is the walk coming on
  const HY = 712, B = 2500;
  let s = `<defs><linearGradient id="bm25w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14183a"/><stop offset="1" stop-color="#2e3a78"/></linearGradient><linearGradient id="bm25d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14183a" stop-opacity="1"/><stop offset="0.3" stop-color="#14183a" stop-opacity="0.96"/><stop offset="1" stop-color="#14183a" stop-opacity="0"/></linearGradient></defs>`;
  s += `<rect x="-300" y="-400" width="1700" height="${HY + 400}" fill="url(#bm25w)"/><rect x="500" y="${HY - 120}" width="80" height="120" fill="#f2c27a"/>` + BM.glow(540, HY - 40, 300, "warm", 0.7);
  s += `<rect x="-300" y="${HY}" width="1700" height="${B - HY}" fill="#4f3a33"/>`;
  let bd = ""; for (let i = -12; i <= 12; i++) bd += `M${540 + i * 5},${HY} L${540 + i * 300},${B} `;
  s += `<path d="${bd}" stroke="#36261f" stroke-width="3" opacity="0.7"/>`;
  let hz = ""; for (const q of [0.04, 0.1, 0.19, 0.32, 0.5, 0.78]) { const y = HY + (B - HY) * q * q * 1.3; hz += `M-300,${n(y)} L1400,${n(y)} `; }
  s += `<path d="${hz}" stroke="#2c1e19" stroke-width="3" opacity="0.45"/>`;
  s += poly([[524, HY], [556, HY], [1120, B], [-40, B]], "#8a3434", `stroke="${INK}" stroke-width="3"`) + poly([[529, HY], [551, HY], [1010, B], [70, B]], "none", `stroke="#d9a860" stroke-width="7" opacity="0.5"`) + poly([[532, HY], [548, HY], [780, B], [300, B]], "#f0b860", `opacity="0.2" style="mix-blend-mode:screen"`);
  s += BM.glow(540, 1350, 460, "warm", 0.25);
  // Sol r2 FIX 8: the root travels with the gait (dz 0.3), so the planted sole and its 10 px shadow (shY) hold one runner point until toe-off; the same clock
  // + lead as 25 (her right foot leads at the cut); the heel rises 15 deg and the projected toe shortens to 75 % on release (rig); tapered ankles, toes out 6 deg
  const g0 = x.s.at - 72.62, m = BM.fig({ who: "mia", x: 540, y: 1408 - BM.gaitAt("shut", g0, 73.9).x * 17.86 * 0.3, k: 17.86, turn: 0.04, walk: { gait: "shut", t: tt - 72.62, lead: "N", dz: 0.3, tune: { shY: 0.0038 } }, lt: { dir: [0.4, -1], col: "#ffb860", a: 0.4 } }, tt);
  s += `${m.svg}<rect x="-300" y="-400" width="1700" height="960" fill="#14183a"/><rect x="-300" y="560" width="1700" height="470" fill="url(#bm25d)"/><rect x="500" y="${HY - 120}" width="80" height="120" fill="#f2c27a"/>${BM.glow(540, HY - 40, 300, "warm", 0.7)}`;
  // the towel tails hang in from the top, 120 px at most on screen
  const tw = 4 * SIN(tt, 3.1); s += `<g transform="rotate(${n(tw)} 860 -100)"><path d="M810,-100 L920,-100 L930,112 Q900,122 874,114 L868,60 L842,108 Q820,116 808,100 Z" fill="#e8e0d0" stroke="${INK}" stroke-width="3"/><path d="M806,70 L858,76 M872,94 L928,100" stroke="#4f8fae" stroke-width="10"/></g>`;
  return { s: `<g transform="translate(0,-130)">${s}</g>`, g: GR[66], f: [] }; });   /* Sol r2 FIX 8: the camera tilts down 130 px: no towel slivers at the top */
// 26 L23b: the hall-light wedge across the towel, five domes push out, then the door slams (the wedge cut, black)
const HALLW2 = (a) => `<path d="M1080,180 L1080,560 L160,1480 L0,1480 L0,1240 Z" fill="#f0b860" opacity="${n(a)}" style="mix-blend-mode:screen"/>`;
// Sol r2 FIX 35: a low palm bulge ~120 px wide under the finger bases and a thumb ridge that slopes into it over 40 px, so thumb, palm and fingers press out as one raised shape (same cloth
// gradient as BM.towelOver's domes; BM.towelOver itself is read-only here); a = push 0..1
function palmJoin(pu) {
  const a = clamp(pu * 1.6 - 0.28);
  if (a <= 0.01) return "";
  const gd = "bmPj", ink = `<defs><radialGradient id="${gd}" cx="0.7" cy="0.32" r="0.72"><stop offset="0" stop-color="#fff6e2"/><stop offset="0.5" stop-color="#eadbb8"/><stop offset="1" stop-color="#a8946c"/></radialGradient></defs>`;
  const cx = 366, cy = 797;   // under the finger bases (410 - 0.375 * 190 = 339, y 777) and right of the thumb dome (254, 761)
  return ink + `<ellipse cx="${cx - 8}" cy="${cy + 24}" rx="${n(76 * a)}" ry="${n(52 * a)}" fill="#3a3248" opacity="${n(0.28 * a)}" filter="url(#bm-b16)"/><ellipse cx="${cx}" cy="${cy}" rx="${n(60 * a)}" ry="${n(34 * a)}" fill="url(#${gd})" opacity="${n(0.8 * a)}"/>`
    + `<g transform="translate(254,761) rotate(${n(Math.atan2(cy - 761, cx - 254) / D2R)})"><rect x="0" y="${n(-14 * a)}" width="${n(Math.hypot(cx - 254, cy - 761) + 12)}" height="${n(28 * a)}" rx="${n(14 * a)}" fill="url(#${gd})" opacity="${n(0.9 * a)}"/></g>`;
}
shot("26", "L23b", () => LN("L23b").at - 0.2, [1.0, 1.16, 620, 820], (u, x) => { const tt = x.t, sl = E((u - (x.dur - 0.42)) / 0.2), p = E((u - 0.45) / 1.25) * (1 + 0.03 * SIN(tt, 11) * E((u - 1.7) / 0.3)), sh = sl > 0 && sl < 1 ? 1 : sl >= 1 ? 0.4 : 0;
  /* Sol r2 FIX 34: the towel layer is drawn here (BM.towelOver, same geometry) so it can start 100 px below its place on the cut, rise over 0.14 s with the mitten 12 px over its top fold,
     hem 44 px past the lower rail (clipped at the counter), and the mitten withdraws with the wrist over the last 0.12 s of the 0.26 s placement */
  const lf = E(u / 0.14), dyT = 100 * (1 - lf), wdr = E((u - 0.14) / 0.12);
  const tw = BM.towelOver(64, 150, W + 60, 1320, tt, { push: p, litSide: 1, long: 1, out: E((u - 1.35) / 0.4), hand: { x: 410, y: 940, W: 190 }, face: { x: 770, y: 780, p: E((u - 1.3) / 1.0) } });   /* MARY-V7 C16: her long hand, then her face */
  const s = BM.bathClose(tt, { mia: false, candle: { lit: 0, fallen: 1 }, door: {} }).svg + `<clipPath id="bmTc"><rect x="-100" y="-100" width="1400" height="1616"/></clipPath><g clip-path="url(#bmTc)"><g transform="translate(0,${n(dyT)})">${tw}${palmJoin(p)}</g>${BM.tint(0.32, "#141c3c")}${BM.shade(640, 1250, 1400, 0.5, C.night, 1)}</g>` + BM.glow(80, 900, 700, "warm", 0.45 * (1 - sl)) + HALLW2(0.42 * (1 - sl));
  const tipX = 780 + 40 * lf, tipY = 150 + dyT + 12, hnd = u < 0.27 ? insertArm({ x: tipX + 58 + 150 * wdr * 0.87, y: tipY - 36 - 150 * wdr * 0.5 }, { ang: -32, cw: 96, lt: [0.4, -1] }) : "", cuff = hnd;
  return { s: `<g transform="translate(${n(14 * sh * Math.sin(u * 53))},${n(10 * sh * Math.sin(u * 41))})">${s}${cuff}</g>` + OVER + `<rect x="-200" y="-200" width="1480" height="2320" fill="#05060c" opacity="${n(0.9 * sl)}"/>`, g: [700, 760, 0.3, 1200], f: [] }; });
// 27 L24: pull back from a covered mirror to the two bags
// FIX 38: both curtains drawn across the window (35 px overlap at the centre, 25 px below the sill), Mia lowers the last 60 px into her bag over 0.50 s, turns her head 15 deg
// toward Zoe and then opens her eyes; the dark blue phone lies at the edge of her pillow in the last wide frame
shot("27", "L24", () => LN("L24").at - 0.2, [2.6, 1.0, 270, 655], (u, x) => { const tt = x.t, sk = E(u / 0.5), ht = E((u - 0.5) / 0.35), eo = E((u - 0.9) / 0.25);
  const mo = { turn: 0.3, smile: 0.4, hturn: lerp(0.08, -0.17, ht), lean: 7 * (1 - sk), nod: 2.5 * (1 - sk), blink: 1 - eo }, zo = { turn: -0.3, smile: 0.5, blink: 0.9 };
  const post = (ms, zs, r) => { const w = r.win, z = 1.25, cx = w.x + w.w / 2, ov = 35 / z / 2, dn = 25 / z, lc = "#2f6f73", ls = "#245a5e";
    const panel = (x0, x1, side) => `<path d="M${n(x0)},${n(w.y - 14)} L${n(x1)},${n(w.y - 14)} L${n(x1 + side * 3)},${n(w.y + w.h + dn)} Q${n((x0 + x1) / 2)},${n(w.y + w.h + dn + 6)} ${n(x0 - side * 2)},${n(w.y + w.h + dn)} Z" fill="${lc}" stroke="${INK}" stroke-width="1.6"/><path d="M${n(x0 + (x1 - x0) * 0.3)},${n(w.y - 10)} L${n(x0 + (x1 - x0) * 0.3 - 2)},${n(w.y + w.h + dn - 4)} M${n(x0 + (x1 - x0) * 0.65)},${n(w.y - 10)} L${n(x0 + (x1 - x0) * 0.65 + 2)},${n(w.y + w.h + dn - 4)}" stroke="${ls}" stroke-width="3"/>`;
    /* Sol r2 FIX 36: the phone lies on the pink pillow's lower inside corner, 8 deg clockwise, as at the first frame of 28 */
    const c = r.c, pc = c.P(-0.43, 0.1, 3.2 - 0.14), pw = c.P(-0.43 + 0.3, 0.1, 3.2 - 0.12).x - c.P(-0.43 - 0.3, 0.1, 3.2 - 0.12).x, pwd = 7 * ms.k, phh = 12 * ms.k, pcx = pc.x + pw * 0.3, pcy = pc.y - pw * 0.02;
    const ph = BM.phone(pcx - pwd / 2, pcy - phh / 2, pwd, phh, { glass: "#16203c", case: "#24305a", rot: 8 }) + BM.contact(pcx, pcy + phh / 2, pwd * 1.3, 0.4, 0.1);
    return panel(w.x - 10, cx + ov, -1) + panel(cx - ov, w.x + w.w + 10, 1) + ph; };
  return { s: BM.view(SC.livingAt(tt, "covered", { relief: true, mo, zo, post }), { x: 400, y: 1050, z: 1.25 }), g: null, f: [] }; });
// 28 after L24: the phone buzzes on the pillow; she lifts it
// Sol r2 FIX 37 (local copy of BM.phonePillow, read-only lib): each fist comes up BEHIND a lower corner of the case (palm under the corner) with its thumb 9 px over the bezel on the same edges
// as shot 29's grips (left thumb ~76 % down, right ~78 % down), the second hand is on its bezel by 85.08 s, and the phone finishes the turn at -2 deg (shot 29's tilt)
function phonePillow2(t = 0, o = {}) {
  const bz = (o.buzz ?? 1) * (Math.sin(t * 90) * 4), lift = o.lift ?? 0, rc = o.reach ?? 0, h2 = o.hand2 ?? 0, px = 200 + bz, py = 760 - 85 * lift, rot = 8 - 10 * lift, cxp = px + 170, cyp = py + 310;
  const loc = (x, y) => { const a = rot * D2R, dx = x - cxp, dy = y - cyp; return { x: cxp + dx * Math.cos(a) - dy * Math.sin(a), y: cyp + dx * Math.sin(a) + dy * Math.cos(a) }; };
  const el = (cx, cy, rx, ry) => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${rx}" ry="${ry}" fill="${C.mSkin}" stroke="${INK}" stroke-width="3"/>`;
  let s = R(0, 0, W, H, "#c76f8a") + BM.glow(540, 300, 1000, "warm", 0.4) + BM.pillow(540, 900, 1200, 900, "#f2ece0", { dent: 60 + 12 * rc * (1 - lift) }) + `<defs><filter id="bm-dk35"><feComponentTransfer><feFuncR type="linear" slope="0.65"/><feFuncG type="linear" slope="0.65"/><feFuncB type="linear" slope="0.65"/></feComponentTransfer></filter></defs><g filter="url(#bm-dk35)" transform="translate(1010,1700) rotate(-84)">${BM.bunny(0, 0, 26)}</g>`;
  s += BM.contact(px + 170, 760 + 620 + 20 * lift, 220 + 40 * lift, 0.7 - 0.3 * lift, 0.12);
  let thumbs = "";
  if (rc > 0) {
    const g1 = loc(px + 34, py + 640), t1 = loc(px - 11, py + 474), g2 = loc(px + 306, py + 640), t2 = loc(px + 351, py + 483);
    const a1 = { x: lerp(300, g1.x, rc), y: lerp(H + 120, g1.y, rc) }, a2 = { x: lerp(W + 120, g2.x, h2), y: lerp(1900, g2.y, h2) };
    s += `<g filter="url(#bm-ol2)">${attachedArm({ root: { edge: "bottom", at: 0.3 }, hand: a1, scale: 1.1, sleeve: C.mPj, skin: C.mSkin, pose: "grip", look: "simple", mitt: true })}</g>`;
    if (h2 > 0.02) s += `<g filter="url(#bm-ol2)">${attachedArm({ root: { edge: "bottom", at: 0.85 }, hand: a2, scale: 1.1, sleeve: C.mPj, skin: C.mSkin, pose: "grip", look: "simple", mitt: true })}</g>`;
    thumbs = (rc > 0.9 ? el(t1.x, t1.y, 20, 30) : "") + (h2 > 0.9 ? el(t2.x, t2.y, 20, 30) : "");
  }
  s += BM.phone(px, py, 340, 620, { rot, screen: BM.glow(px + 240, py + 130, 100, "warm", 0.3) + `<g filter="url(#bm-dim)" opacity="0.8">${BM.headAt("mia", px + 150, py + 360, 6.4, { th: 0, look: [0, -0.3], fear: 0.2, lwAbs: 2.4, neck: 15, collar: C.mPj }, t)}</g>`, wake: o.wake ?? 0 }) + thumbs;
  return { svg: s + BM.shade(540, 900, 1300, 0.3, C.night, 1) };
}
/* draft 6b: both hands enter from off-frame over 0.30 s, ease-out, ending in the same pose at the same time as before (u 1.15 and 1.75): the first from 120 px
   below the bottom edge, the second from 120 px past the right edge (no whole-hand pop into frame) */
shot("28", "L24", () => LN("L24").end + 0.6, [1.0, 1.1, 400, 1000], (u, x) => ({ s: `<g transform="translate(${n(4 * Math.sin(u * 60) * (1 - E((u - 1) / 0.3)))},0)">${phonePillow2(x.t, { buzz: 1 - 0.8 * E((u - 1.2) / 0.3), reach: ease(clamp((u - 0.85) / 0.30), "out"), lift: E((u - 1.22) / 0.38), hand2: ease(clamp((u - 1.45) / 0.30), "out") }).svg}</g>`, g: GR[57], f: [] }));
// 29 L25 HELD B: in the black screen Mary right behind her. The hold MOVES (draft 3): Mary leans in ~40 px, Mia's pupils slide up to her at
// ~1.0 s, Mary's pale hand drifts ~20 px toward Mia's shoulder (never touching), the gloss band slides, the camera pushes 1.00 -> 1.06;
// only the last 0.8 s is nearly still. Cut on "it" + 0.8 s. phoneHeldAnim is BM.phoneHeld with those four things on parameters.
const f2 = (v) => +v.toFixed(2), RR = (x, y, w, h, fill, ex = "") => `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" fill="${fill}" ${ex}/>`;
const LL = (d, w, col, ex = "") => `<path d="${d}" stroke="${col}" stroke-width="${f2(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;
function phoneScreenAnim(w, h, t, o) {
  let s = RR(0, 0, w, h, "#14141f") + BM.glow(w * 0.8, h * 0.06, 300, "warm", 0.25);
  const mk = 19, mxh = w * 0.6, myh = h * 0.64;
  // MARY-V7 C17: the clearest, biggest face in the film; her pupils on Mia, then on the viewer; the closed smile at the end
  s += BM.maryIn(t, { hx: 215 + 26 * o.lean, hy: 395 + 30 * o.lean, k: 22, turn: 0.2, veil: [0.05, 0.05], tilt: lerp(10, 28, o.lean), tear: 1, look: o.mlook ?? [0.6, 0.5], grin: o.grin ?? 0 }).svg;
  { const wx = mxh - 205 + 14 * o.hand + 16 + 19, wy = myh + 70 + 14 * o.hand + 16, ex = wx + 0.42 * 700, ey = wy - 0.906 * 700;   /* FIX 40: Mary's dress sleeve runs into the hand (16 px of palm behind Mia's near shoulder), Mia's hair overlaps her far jaw */
    s += `<path d="M${f2(wx)},${f2(wy)} L420,840" stroke="${INK}" stroke-width="88" stroke-linecap="butt" fill="none"/><path d="M${f2(wx)},${f2(wy)} L420,840" stroke="${C.yDress}" stroke-width="80" stroke-linecap="butt" fill="none"/>`; }   /* MARY-V7 C17: an 80 px sleeve toward local (420, 840), behind Mia's head */
  s += `<g filter="url(#bm-dim)">` + BM.headAt("mia", mxh, myh, mk, { th: -8, fear: 1, open: 1.2, mouth: "terror", look: [lerp(-0.15, -0.55, o.eyes), lerp(0.15, -0.95, o.eyes)], blink: o.blink ?? 0, neck: 16, collar: C.mPj, lt: { dir: [0.4, -1], col: "#ffc070", a: 0.45 } }, t) + `</g>`;
  /* Sol r2 FIX 14: the cuff is 25 px nearer her shoulder and the pale palm now lies OVER the seam of Mia's near shoulder (drawn after her), the fingertips hang round the sleeve; the wrist still drifts 14 px with her lean */
  s += `<g transform="translate(${f2(mxh - 205 + 14 * o.hand + 16 + 19)},${f2(myh + 70 + 14 * o.hand + 16)}) rotate(205)">${BM.maryHandLocal(150, { press: 0 }).svg}</g>`;
  s += `<path transform="translate(${f2(70 * o.gloss)},0)" d="M${f2(w * 0.62)},0 L${f2(w * 0.62 + 60)},0 L${f2(w * 0.08 + 60)},${f2(h)} L${f2(w * 0.08)},${f2(h)} Z" fill="#ffffff" opacity="0.2"/>`;
  return s;
}
function phoneHeldAnim(t, o) {
  let s = RR(0, 0, W, H, "#c76f8a") + RR(0, 0, W, 560, "#d8c6a8") + RR(0, 0, W, 560, "url(#bm-paper)") + RR(0, 0, W, 560, "url(#bm-paper)") + BM.glow(540, 200, 900, "warm", 0.45);
  for (let i = 1; i < 6; i++) s += LL(`M0,${640 + i * 230} Q540,${600 + i * 230 + 40} 1080,${640 + i * 230}`, 3, "#9c4f6a", `opacity="0.8"`);
  s += RR(0, 560, W, H - 560, "url(#bm-stitch)") + BM.pillow(540, 470, 980, 330, "#f2ece0") + `<g opacity="0.35"><path d="M70,330 Q540,280 1010,330 L1010,610 Q540,660 70,610 Z" fill="url(#bm-moonmia)"/></g>`;
  const px = 150, py = 370, pw = 780, ph = 1400, rot = -2, arm = (at, x, y) => attachedArm({ root: { edge: "bottom", at }, hand: { x, y }, scale: 1.15, sleeve: C.mPj, skin: "#e9b99a", pose: "grip", look: "simple", mitt: true });
  s += `<g filter="url(#bm-ol2)">${arm(0.05, px + 90, py + ph - 40)}${arm(0.98, px + pw + 10, py + ph - 20)}</g>`;
  s += BM.contact(px + pw / 2 + 20, py + ph + 10, pw * 0.5, 0.6, 0.06);
  s += BM.phone(px, py, pw, ph, { rot, screen: `<g transform="translate(${px + 34},${py + 34})">${phoneScreenAnim(pw - 68, ph - 68, t, o)}</g>`, case: "#3b4a6e", wake: 0 });
  const thumb = (x, y, a) => `<g transform="translate(${f2(x)},${f2(y)}) rotate(${f2(a)})"><path d="M-34,70 L-34,-40 Q-34,-84 0,-84 Q34,-84 34,-40 L34,70 Z" fill="#e9b99a" stroke="${INK}" stroke-width="5"/>${LL(`M-18,-52 Q0,-64 18,-52`, 3, "#c98f74", `opacity="0.7"`)}</g>`;
  return s + thumb(px + 30, py + ph - 330, 10) + thumb(px + pw - 26, py + ph - 310, -10) + BM.shade(540, 900, 1400, 0.28, C.night, 1);
}
shot("29", "L25", () => LN("L25").at - 0.3, [1.0, 1.06, 540, 1000], (u, x) => { const T = x.dur - 0.8, m = E(u / T);
  const jy = clamp((x.t - WD("L25", "your")) / (2 / FPS)), gr = E((x.t - WD("L25", "glass")) / (WD("L25", "it") - WD("L25", "glass")));   /* MARY-V7 C17: pupils jump to the viewer in 2 frames on "your"; grin 0 -> 1 from "glass" to "it" */
  return { s: phoneHeldAnim(x.t, { lean: m, hand: E((u - 0.3) / (T - 0.3)), eyes: E((u - 0.85) / 0.25), gloss: E(u / T), blink: Math.max(pulse(u, 1.3, 0.1), pulse(u, 3.4, 0.1)), mlook: [0.6 * (1 - jy), 0.5 * (1 - jy)], grin: gr }), g: GR[58], f: [[600, 1100, 220], [399 + 26 * m, 799 + 30 * m, 190]] }; });

// ---------------------------------------------------------------- timeline
for (const s of SHOTS) { const ln = LINE[s.line]; let a = s.off(); if (a < ln.at - 0.4) a = ln.at - 0.4; s.at = Math.max(0, a); }
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; });
for (const s of SHOTS) if (s.end - s.at < 0.2) throw new Error("shot too short " + s.id + " " + s.at.toFixed(2) + "-" + s.end.toFixed(2));
for (let i = 1; i < SHOTS.length; i++) if (SHOTS[i].at < SHOTS[i - 1].at) throw new Error("shots out of order " + SHOTS[i].id);
export const TIMELINE = SHOTS;
export const WDt = WD;
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3);
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };
function shotAt(time) { let s = SHOTS[0]; for (const q of SHOTS) if (time >= q.at) s = q; return s; }

// ---------------------------------------------------------------- picture
const camK = (s, u) => lerp(s.cam[0], s.cam[1], E(u / Math.max(0.5, s.end - s.at)));
const camG = (k, cx, cy, inner) => `<g transform="translate(${cx},${cy}) scale(${n(k * 1000) / 1000}) translate(${-cx},${-cy})">${inner}</g>`;
// FIX 12 (director: no lettering): the cut into "earlier that night" is a 0.20 s white-violet flash (2 frames at 0.6, then 4 frames fading) and shots 7-10 keep a warmer grade
function timeCue(s, t) {
  const WARM = ["7", "8", "9", "10"].includes(s.id) ? `<rect width="${W}" height="${H}" fill="#ff9a4a" opacity="0.06" style="mix-blend-mode:screen"/>` : "";
  const q = Math.round((t - SHOTS.find((z) => z.id === "7").at) * FPS);
  const fl = s.id === "7" && q >= 0 && q < 6 ? `<rect width="${W}" height="${H}" fill="#e9defc" opacity="${q < 2 ? 0.6 : (0.6 * (1 - (q - 1) / 5)).toFixed(3)}"/>` : "";
  return WARM + fl;
}
let FACES = [];
function bodyAt(time) {
  BM.resetIds(); L.resetIds?.();
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6), u = t - s.at, ln = lineAtTime(t) || LINE[s.line];
  const r = s.fn(u, { ln, lu: t - ln.at, t, s, dur: s.end - s.at }), k = camK(s, u) * 1.02, [, , cx0, cy0] = s.cam;
  // handheld drift on every shot (Jonny: no still frames); the 2 % overscan hides the edges
  const cx = cx0 - 7 * Math.sin(t * 0.83) - 3 * Math.sin(t * 2.1 + 1), cy = cy0 - 6 * Math.sin(t * 0.67 + 2) - 2.5 * Math.sin(t * 1.7);
  FACES = r.f.map(([x, y, rr]) => ({ x: cx + (x - cx) * k, y: cy + (y - cy) * k, r: rr * k * 1.2 }));
  const [a, o = ""] = r.s.split(OVER);
  const pic = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${BM.defs()}${BM.printDefs()}<rect width="${W}" height="${H}" fill="#1c2140"/>${camG(k, cx, cy, a)}${r.g ? BM.grade(...r.g) : ""}${o ? camG(k, cx, cy, o) : ""}${BM.vignette(0.5)}${timeCue(s, t)}`;
  return { body: pic, shot: s.id };
}

// ---------------------------------------------------------------- captions: upper third; moved down only when a face sits there
const CAPY = [400, 320, 250, 470, 560, 620];
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
function capBox(ph, y) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length;
  let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = rows.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
const hit = (b, f) => { const dx = Math.max(b.x0 - f.x, 0, f.x - b.x1), dy = Math.max(b.y0 - f.y, 0, f.y - b.y1); return dx * dx + dy * dy < (f.r * 0.62 + 10) ** 2; };
const facesAt = (t) => { bodyAt(t); return FACES.slice(); };
const CAPCACHE = new Map(), CAPTOP = 250;
function capY(ln, pi, ph, time) {
  const sg = shotAt(time), key = ln.id + ":" + pi + ":" + sg.id;
  if (ln.id === "L04" && (sg.id === "5" || sg.id === "5b")) return CAPTOP;   // free band at the top (y < 380) over both shots
  if (CAPCACHE.has(key)) return CAPCACHE.get(key);
  const t0 = Math.max(ln.at + ph.at, sg.at), t1 = Math.min(pi + 1 < ln.phrases.length ? ln.at + ln.phrases[pi + 1].at : ln.end + 0.3, sg.end);
  const fs = [t0 + 0.05, (t0 + t1) / 2, t1 - 0.08].map((t) => facesAt(Math.min(t, DUR - 0.01))).flat();
  let best = null, bs = 1e9;
  for (const y of CAPY) { const b = capBox(ph, y); const bad = fs.filter((f) => hit(b, f)).length; if (!bad) { best = y; break; } if (bad < bs) { bs = bad; best = y; } }
  if (sg.id === "29") best -= 40;   // L25 caption 40 px up: >= 40 px clear of Mary's hair top (MARY-V7 C17 / E2: measured 25 px at -25)
  CAPCACHE.set(key, best); return best;
}
function captions(t) {
  const ln = lineAtTime(t); if (!ln) return "";
  const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
  if (pi < 0) return "";
  return captionSvg(ln.phrases, u, { ...OPT, y: capY(ln, pi, ln.phrases[pi], t) });
}
export const SUBS = { on: true };
export function parts(time) { const b = bodyAt(time), fcs = FACES.slice(); return { pic: b.body, cap: captions(time), shot: b.shot, faces: fcs }; }
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));
export function probe(time) {
  const p = parts(time), ln = lineAtTime(time);
  let caption = null, captionLine = null;
  if (SUBS.on && ln && p.cap) {
    const u = time - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
    if (pi >= 0) { const b = capBox(ln.phrases[pi], capY(ln, pi, ln.phrases[pi], time)); caption = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; captionLine = ln.id; }
  }
  return { shot: p.shot, faces: p.faces.map((f, i) => ({ id: "f" + i, x: f.x, y: f.y, r: f.r })), props: [], caption, captionLine };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }
