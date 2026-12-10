// The Hand of Glory (legend/hand-of-glory DESIGN.md section 1, Fable 10 Dec 2026): a dried RIGHT hand on its wrist, four fingers burning as
// candles, the thumb dark. Self-contained svg strings, deterministic (hash of seed + frame; no Math.random, no clock).
//
//   import { handOfGlory, handLight, gloryRim, gloryFace, GLORY } from ".../folklore/cast/hand-of-glory.mjs";
//   const H = handOfGlory({ x, y, L: 540, state: "lit4", t, st: t - tLit });
//   svg += set + H.light + people + H.back + mittenOfTheHolder + H.front;      // H.svg = H.back + H.front (no light)
//
// ORIGIN = centre of the rag = gripTarget = (o.x, o.y). Local units are L (1.0 = rag's bottom tuft y -0.16 .. middle fingertip y +0.84),
//   +y toward the fingertips, +x = thumb side. L = 0.9 hh of the man (k = L / 0.9). A hand HOLDS it round the rag, fist from y -0.09 to
//   +0.07 (HOLD_SPAN): draw H.back, then the holder's grip mitten, then H.front. A STOCK grip mitten is 0.28 L tall (0.25 hh), taller than that span:
//   put the Hand's point HOLD_AT (0, -0.07 L: 0.07 L below the rag centre) on the mitten's grip point, i.e. heldProp({ hand: { grip, ang: 0 },
//   grip: [0, 0.07 * L], turn: false }) -> { x, y } = o.x, o.y. Then 0.03 of rag shows above the fist; the rope knot is under the mitten; both rope tails are drawn in `front` (after the mitten), 0.10 / 0.07 L below the fist.
// TIME: the board passes t = clip seconds (drives flicker, lean, sparks, gutter; 30 fps) and st = seconds since THIS state began (drives the
//   one-shot of lit4 / sputter / blaze / hissOut; leave it out for the settled state). SIZE: L in px: insert 780, frame 0 540, medium 190.
//
// handOfGlory(o) options (default):
//   x, y (0, 0)      origin px; or path: (t) => [x, y] (then the flames drag against the motion by themselves, 3 f lag)
//   L (540)          length px; k (L / 0.9) px per head height, only for the light radii
//   state ("lit4")   unlit | lit4 | sputter | blaze | hissOut | held | table | far        (DESIGN 1.4)
//   fire             the fire state while held / table: any of the first five (held: lit4, table: unlit)
//   view ("back")    back (knuckles to us, thumb screen left) | palm (thumb screen right); table is always palm
//   rot (0)          degrees from upright, + = tips lean screen right; clamped to 35 while lit, 20 when held; flames stay world-up
//   t (0), st (settled), seed (7)
//   vel ([0, 0])     px / s of the hand 3 f ago, when no path is given (drag: lean = -vel x 0.08 s, max 25 deg)
//   dark (false)     unlit in a dark set: cold rim #9fb0e6 on the upper-left contour (else the stock upper-left light)
//   awake (-1)       screen side (-1 left, +1 right) of the person who is awake: the sputter's thumb jerk (8 deg, 4 f out, 8 f back) goes there
//   breath (none)    { nose: [x, y], k, phase: 0, hold: false }: within 0.5 hh of the nose the nearest flame bends 10 deg away on each
//                    out-breath (every 3 s from phase); hold true = that flame stands dead straight (she holds her breath)
//   detail (by L)    3 insert (L >= 650: everything + pad dots + the falling drip bead) | 2 (L >= 300) | 1 medium (silhouette set, DESIGN 1.6)
//   dir (-1)         table only: fingers point screen left (-1) or right (+1); tableY: y of the wood (then o.y is not needed)
//   s (1)            far only: scale of the 5-flame figure (flames 20 x 9 px at s 1); x, y = its middle flame's root
//   id               prefix for the clip-path ids when two Hands share a frame at the same x, y, L
// returns { back, front, light, svg, grip: [x, y], tips: { index, middle, ring, little, thumb }, flames: [{ finger, root, tip, h }],
//   flameRow: [x, y] (centre of the fire = centre of the light), level (0..1 light), rot, base (table: y of the wood), box: [x0, y0, x1, y1] }
// handLight({ at, k, level: 1, blaze: 0, gutter: 0, t, seed })   the three 12-corner blobs alone, feathered (screen blend), DESIGN 1.5 + FIX-1
// gloryRim(figureSvg, { id, at: [x, y] of the figure (head), from: H.flameRow, k, level: H.level, reach: 1.0 * k })
//   -> the figure with a 0.02 hh rim #f6f0b8 on the contour that faces the Hand (unchanged outside the outer blob)
// gloryFace({ id, head: [x, y], k, from: H.flameRow, level: H.level, within: 0.8 (hh, + 0.5 hh of head), rx: 0.36, ry: 0.44 })
//   -> a hard patch, 35 % #f6ecc0, on the side of the face that looks at the Hand (within 0.8 hh; from below: jaw lit, brow not). Draw it over the figure.
import { INK } from "../../legend.mjs";

export const GLORY = { ink: INK, leather: "#4a3540", leatherS: "#2e2030", lit: "#7a5a4c", rim: "#c98a4a", cold: "#9fb0e6", nail: "#cdbf9a", nailS: "#9a8a66",
  rag: "#cbb98a", ragS: "#9c8a62", stain: "#8a744e", rope: "#8a6a3a", ropeS: "#5e4526", tallow: "#e6d6a8", tallowS: "#bfae80", char: "#120c14",
  ember: "#d8443a", emberS: "#7a2a2a", smoke: "#cfc8dc", smokeS: "#a79fba", milk: "#f4f2ec", glory: "#e9d36a", gloryMid: "#f8f0b0", core: "#ffffff",
  gloryRoot: "#5fb3c4", gloryHalo: "#efe39a", blaze: "#ffd98a", blazeEdge: "#f2a93b", peopleRim: "#f6f0b8", facePull: "#f6ecc0", shadow: "#1a1040" };
export const HOLD_SPAN = [-0.09, 0.07], HOLD_AT = [0, -0.07];
const C = GLORY, D2R = Math.PI / 180, TAU = Math.PI * 2;
const n = (v) => Math.round(v * 10) / 10, clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const hash = (a, b = 0, c = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
const hexA = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, u) => { const A = hexA(a), B = hexA(b); return "#" + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, "0")).join(""); };
const pt = (p) => `${n(p[0])},${n(p[1])}`;
// closed / open Catmull-Rom through pts; indices in `cor` are sharp corners
function smooth(pts, closed = true, cor = null, tn = 0.5) {
  const N = pts.length, ix = (i) => (closed ? (i + N) % N : clamp(i, 0, N - 1)), isC = (i) => !!cor && cor.has(ix(i));
  let d = "M" + pt(pts[0]);
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p0 = pts[ix(i - 1)], p1 = pts[ix(i)], p2 = pts[ix(i + 1)], p3 = pts[ix(i + 2)];
    const c1 = isC(i) ? [lerp(p1[0], p2[0], 0.12), lerp(p1[1], p2[1], 0.12)] : [p1[0] + (p2[0] - p0[0]) * tn / 3, p1[1] + (p2[1] - p0[1]) * tn / 3];
    const c2 = isC(i + 1) ? [lerp(p2[0], p1[0], 0.12), lerp(p2[1], p1[1], 0.12)] : [p2[0] - (p3[0] - p1[0]) * tn / 3, p2[1] - (p3[1] - p1[1]) * tn / 3];
    d += ` C${pt(c1)} ${pt(c2)} ${pt(p2)}`;
  }
  return d + (closed ? " Z" : "");
}
const stroke = (d, col, w, op) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${op != null && op < 1 ? ` opacity="${n(op * 100) / 100}"` : ""}/>`;
const fillP = (d, col, op) => `<path d="${d}" fill="${col}"${op != null && op < 1 ? ` opacity="${n(op * 100) / 100}"` : ""}/>`;
const dot = (c, rx, col, op, ry = rx) => `<ellipse cx="${n(c[0])}" cy="${n(c[1])}" rx="${n(rx)}" ry="${n(ry)}" fill="${col}"${op != null && op < 1 ? ` opacity="${n(op * 100) / 100}"` : ""}/>`;
const lineD = (pts) => "M" + pts.map(pt).join(" L");
// deterministic event train: the last event time <= t, the gaps hashed in lo..hi seconds
const EV = new Map();
function lastEvent(key, lo, hi, t) {
  let a = EV.get(key); if (!a) EV.set(key, a = [hi * hash(key, 1)]);
  while (a.at(-1) <= t) a.push(a.at(-1) + lo + (hi - lo) * hash(key, a.length, 3));
  let i = a.length - 1; while (i >= 0 && a[i] > t) i--;
  return i < 0 ? -1e3 : a[i];
}

// ---------------------------------------------------------------- the digits (local L units)
const SEG3 = [0.42, 0.31, 0.27];
const DIGITS = [
  { name: "index", kn: [0.135, 0.43], len: 0.36, seg: SEG3, ang: [10, 0, 0], hw: [0.0275, 0.021], knob: [0.0085, 0.009, 0.0095] },
  { name: "middle", kn: [0.045, 0.44], len: 0.40, seg: SEG3, ang: [2, -6, -4], hw: [0.0275, 0.021], knob: [0.0085, 0.009, 0.0095] },
  { name: "ring", kn: [-0.05, 0.43], len: 0.37, seg: SEG3, ang: [-7, 3, 2], hw: [0.0275, 0.021], knob: [0.0085, 0.009, 0.0095] },
  { name: "little", kn: [-0.14, 0.40], len: 0.28, seg: SEG3, ang: [-18, -4, -3], hw: [0.026, 0.02], knob: [0.008, 0.0085, 0.009] },
  { name: "thumb", kn: [0.17, 0.22], len: 0.30, seg: [0.17 / 0.3, 0.13 / 0.3], ang: [48, 20], hw: [0.043, 0.026], knob: [0.006, 0.011] },
];
function digit(def, jerk = 0) {
  const pts = [def.kn.slice()], cum = [0], dirs = [];
  def.seg.forEach((fr, i) => { const a = (def.ang[i] + jerk) * D2R, l = def.len * fr, p = pts.at(-1); dirs.push([Math.sin(a), Math.cos(a)]); pts.push([p[0] + Math.sin(a) * l, p[1] + Math.cos(a) * l]); cum.push(cum.at(-1) + l); });
  const at = (s) => {
    if (s <= 0) return [pts[0][0] + dirs[0][0] * s, pts[0][1] + dirs[0][1] * s];
    if (s >= def.len) { const d = dirs.at(-1), e = pts.at(-1); return [e[0] + d[0] * (s - def.len), e[1] + d[1] * (s - def.len)]; }
    let i = 0; while (s > cum[i + 1]) i++;
    const u = (s - cum[i]) / (cum[i + 1] - cum[i]); return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)];
  };
  const dir = (s) => { const a = at(s - 0.014), b = at(s + 0.014), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const hw = (s) => lerp(def.hw[0], def.hw[1], clamp(s / def.len)) + def.knob.reduce((v, b, j) => v + b * Math.exp(-(((s - cum[j]) / 0.02) ** 2)), 0);
  const side = (s, u) => { const p = at(s), d = dir(s), w = hw(s) * u; return [p[0] - d[1] * w, p[1] + d[0] * w]; };   // u +1 = left of travel, -1 = right
  return { def, len: def.len, cum, at, dir, hw, side, tip: pts.at(-1) };
}
// outline of the digit from s0 to s1 (round cap at s1), between the lateral fractions uL..uR of its half width
function tubePts(dg, s0, s1, cap = true, uL = 1, uR = -1) {
  const r = dg.hw(s1), sEnd = cap ? s1 - r * 0.9 : s1, N = Math.max(2, Math.ceil((sEnd - s0) / 0.016)), Ls = [], Rs = [];
  for (let i = 0; i <= N; i++) { const s = lerp(s0, sEnd, i / N); Ls.push(dg.side(s, uL)); Rs.push(dg.side(s, uR)); }
  const capP = [];
  if (cap) { const c = dg.at(sEnd), d = dg.dir(s1), w = dg.hw(sEnd), um = (uL + uR) / 2, uh = (uL - uR) / 2;
    for (const a of [30, 60, 90, 120, 150]) { const q = um + uh * Math.cos(a * D2R), e = r * 0.9 * Math.sin(a * D2R) * Math.abs(uh); capP.push([c[0] - d[1] * w * q + d[0] * e, c[1] + d[0] * w * q + d[1] * e]); } }
  return [...Ls, ...capP, ...Rs.reverse()];
}
const BACK = [[-0.1, 0.07], [-0.087, 0.16], [-0.147, 0.22], [-0.158, 0.3], [-0.198, 0.385], [-0.14, 0.412], [-0.095, 0.408], [-0.05, 0.438], [0, 0.43], [0.045, 0.45], [0.09, 0.434], [0.135, 0.44], [0.182, 0.405],
  [0.168, 0.3], [0.15, 0.22], [0.087, 0.16], [0.1, 0.07]];
const WEB = [[0.085, 0.13], [0.15, 0.155], [0.205, 0.185], [0.25, 0.25], [0.215, 0.31], [0.185, 0.4], [0.1, 0.36], [0.07, 0.2]];   // thenar mound + the web to the index

// ---------------------------------------------------------------- fire: what each state does at frame fr of the state, frame f of the clip
function fireState(fire, fr, t, seed) {
  const F = { sc: [0, 0, 0, 0], flash: [0, 0, 0, 0], lit: fire !== "unlit", blaze: 0, combH: 0, level: 0, gut: 0, jerk: 0, ember: 0, emberU: 0, nub: 0, wisp: -1, thumbSparks: -1,
    puff: [-1, -1, -1, -1], curl: [-1, -1, -1, -1], tipEmber: [-1, -1, -1, -1], milk: 0, out: false };
  if (fire === "unlit") return F;
  const ge = (t - lastEvent(seed * 100 + 91, 1.7, 2.9, t)) * 30;
  F.gut = fire === "blaze" || fire === "hissOut" ? 0 : ge < 3 ? 1 : ge < 8 ? 1 - (ge - 3) / 5 : 0;
  if ((fire === "lit4" && fr < 30) || (fire === "sputter" && fr < 40)) F.gut = 0;   // the one-shot is the event: no random gutter on top of it
  const g = 1 - 0.3 * F.gut;
  if (fire === "lit4") {
    [15, 10, 5, 0].forEach((f0, i) => { const u = fr - f0; F.flash[i] = u >= 0 && u < 2 ? 1 : 0; F.sc[i] = u < 1 ? 0 : u < 7 ? 1.2 * ease((u - 1) / 6) : u < 11 ? lerp(1.2, 1, ease((u - 7) / 4)) : 1; });
    F.sc = F.sc.map((v) => v * g);
  } else if (fire === "sputter") {
    const dip = fr < 6 || fr > 14 ? 1 : fr < 8 ? lerp(1, 0.75, (fr - 6) / 2) : fr < 12 ? 0.75 : lerp(0.75, 1, (fr - 12) / 2);
    F.sc = F.sc.map(() => dip * g);
    F.ember = fr < 0 ? 0 : fr < 6 ? lerp(0.008, 0.02, fr / 6) : fr < 10 ? 0.02 : fr < 16 ? lerp(0.02, 0, (fr - 10) / 6) : 0; F.emberU = clamp((fr - 6) / 10);
    F.nub = fr >= 6 && fr < 10 ? Math.sin(((fr - 6) / 4) * Math.PI) * 0.6 + 0.4 : 0;
    F.wisp = fr >= 10 && fr < 34 ? (fr - 10) / 24 : -1; F.thumbSparks = fr >= 6 && fr < 18 ? (fr - 6) / 12 : -1;
    F.jerk = fr < 6 || fr > 18 ? 0 : fr < 10 ? 8 * ease((fr - 6) / 4) : 8 * (1 - ease((fr - 10) / 8));
  } else if (fire === "blaze") {
    F.blaze = clamp(fr / 5); F.combH = fr < 5 ? lerp(0.16, 0.68, ease(fr / 5)) : fr < 9 ? lerp(0.68, 0.6, ease((fr - 5) / 4)) : 0.6; F.sc = [1, 1, 1, 1];
  } else if (fire === "hissOut") {
    for (let i = 0; i < 4; i++) { const u = fr - 3 * i; F.sc[i] = clamp(1 - u / 4); F.puff[i] = u >= 2 && u < 22 ? (u - 2) / 20 : -1; F.curl[i] = u >= 8 && u < 53 ? (u - 8) / 45 : -1; F.tipEmber[i] = u >= 3 && u < 43 ? (u - 3) / 40 : -1; }
    F.milk = clamp(fr / 8); F.out = true;
  }
  F.level = fire === "hissOut" ? clamp(1 - fr / 8) : fire === "blaze" ? 1 : clamp(F.sc.reduce((a, b) => a + Math.min(1, b / g), 0) / 4);
  return F;
}
// one candle flame: teardrop of 3 nested shapes + the teal root crescent; root = bottom centre, world-up, lean = tip offset px
function flameSvg(root, h, w, lean, L, cols = [C.glory, C.gloryMid, C.core]) {
  if (h < 1) return "";
  const tear = (sc, dy) => { const H = h * sc, W = w * sc, dx = lean * sc, bx = root[0], by = root[1] - dy, b0 = by + 0.03 * H;
    return `M${n(bx)},${n(b0)} C${n(bx + 0.7 * W)},${n(b0)} ${n(bx + 0.62 * W)},${n(by - 0.42 * H)} ${n(bx + dx * 0.5 + 0.12 * W)},${n(by - 0.72 * H)} Q${n(bx + dx * 0.85 + 0.02 * W)},${n(by - 0.9 * H)} ${n(bx + dx)},${n(by - H)} Q${n(bx + dx * 0.7 - 0.06 * W)},${n(by - 0.86 * H)} ${n(bx + dx * 0.45 - 0.17 * W)},${n(by - 0.68 * H)} C${n(bx - 0.62 * W)},${n(by - 0.42 * H)} ${n(bx - 0.7 * W)},${n(b0)} ${n(bx)},${n(b0)} Z`; };
  const rh = Math.min(0.02 * L, h * 0.2), a = 0.36 * w, y0 = root[1] - rh * 0.75;
  return fillP(tear(1, 0), cols[0]) + fillP(tear(0.68, rh * 1.15), cols[1]) + fillP(tear(0.36, rh * 1.7 + 0.04 * h), cols[2])
    + `<path d="M${n(root[0] - a)},${n(y0)} Q${n(root[0])},${n(y0 + rh * 2.3)} ${n(root[0] + a)},${n(y0)} Q${n(root[0])},${n(y0 + rh * 0.7)} ${n(root[0] - a)},${n(y0)} Z" fill="${C.gloryRoot}"/>`;
}
// blaze: ONE comb of fire over the four roots: 6 tongues on top, four root lobes below with a notch between neighbours
function combD(roots, L, Hc, f, seed, sc, inset, notch, lift) {
  const rs = roots.slice().sort((a, b) => a[0] - b[0]), base = rs.reduce((s, r) => s + r[1], 0) / rs.length;
  const x0 = rs[0][0] - (0.075 - inset) * L, x1 = rs.at(-1)[0] + (0.075 - inset) * L, W = x1 - x0, top = Hc * L * sc, prof = [0.58, 0.84, 1, 0.9, 0.74, 0.5], N = prof.length;
  const pts = [], cor = new Set(), add = (p, c) => { if (c) cor.add(pts.length); pts.push(p); };
  const sway = (j, a) => 0.6 * Math.sin((TAU * f) / 5.5 + TAU * hash(seed, j, a)) + 0.4 * Math.sin((TAU * f) / 8.5 + TAU * hash(seed, j, a + 1));
  const tip = (j) => [x0 + W * (0.07 + (0.86 * j) / (N - 1)) + 0.06 * L * sc * sway(j, 40), base - top * prof[j] * (1 + 0.1 * sway(j, 50))];
  const val = (j) => [x0 + W * (0.07 + (0.86 * (j + 0.5)) / (N - 1)) + 0.02 * L * sway(j, 60), base - top * Math.min(prof[j], prof[j + 1]) * (0.5 + 0.16 * hash(seed, j, 77))];
  let prev = [x0 - 0.01 * L, base - top * 0.2]; add([x0 + 0.01 * L, rs[0][1] - 0.05 * L - lift * L]); add(prev);
  for (let j = 0; j < N; j++) {
    const tp = tip(j), nx = j < N - 1 ? val(j) : [x1 + 0.01 * L, base - top * 0.2];
    add([lerp(prev[0], tp[0], 0.42) - 0.014 * L, lerp(prev[1], tp[1], 0.5)]); add(tp, true); add([lerp(tp[0], nx[0], 0.58) + 0.014 * L, lerp(tp[1], nx[1], 0.5)]); add(nx, j < N - 1); prev = nx;
  }
  const lw = (0.046 - inset * 0.6) * L;
  for (let i = rs.length - 1; i >= 0; i--) {
    const r = rs[i], by = r[1] + 0.015 * L - lift * L;
    add([r[0] + lw, by - 0.05 * L]); add([r[0] + lw * 0.6, by - 0.008 * L]); add([r[0], by]); add([r[0] - lw * 0.6, by - 0.008 * L]); add([r[0] - lw, by - 0.05 * L]);
    if (i > 0) add([(r[0] + rs[i - 1][0]) / 2, Math.min(r[1], rs[i - 1][1]) - notch * L - lift * L], true);
  }
  return smooth(pts, true, cor);
}
function scallop(c, r, bumps, ph) {
  const P = Array.from({ length: bumps }, (_, i) => [c[0] + r * Math.cos(ph + (i * TAU) / bumps), c[1] + r * Math.sin(ph + (i * TAU) / bumps)]), rb = r * Math.sin(Math.PI / bumps) * 1.25;
  return "M" + pt(P[0]) + P.map((_, i) => ` A${n(rb)},${n(rb)} 0 0 1 ${pt(P[(i + 1) % bumps])}`).join("") + " Z";
}
const blob12 = (c, r, seed, b, wob) => "M" + Array.from({ length: 12 }, (_, i) => { const rr = r * (1 + 0.08 * (hash(seed, i, 5) - 0.5)) * (1 + wob * 2 * (hash(seed, 99, b) - 0.5)), a = (i + 0.5 * hash(seed, i, 9)) * (TAU / 12); return pt([c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a)]); }).join(" L") + " Z";

// the light the Hand throws (DESIGN 1.5): 3 12-corner blobs, screen blend; radii at k 600 = 200 / 420 / 600 px (outer 760 -> 600, Fable check 10).
// FIX-1 (board check): on whole frames the hard blob edges stood as a grey polygon haze, so every blob is filled with a radial falloff that
// reaches 0 inside its outline (no polygon edge left) and the outer two rings carry half their alpha (0.05 / 0.11); the inner glow keeps its
// alpha and size, solid to 70 % of its radius.
export function handLight(o = {}) {
  const at = o.at ?? [0, 0], k = o.k ?? 600, lv = clamp(o.level ?? 1), bz = clamp(o.blaze ?? 0), gut = clamp(o.gutter ?? 0), seed = o.seed ?? 7, b = Math.floor(((o.t ?? 0) * 30) / 4);
  if (lv <= 0.01) return "";
  const col = mix(C.gloryHalo, C.blaze, bz), sc = (k / 600) * lerp(1, 1.8, bz) * (1 - 0.15 * gut) * lerp(0.55, 1, lv), op = lv * (1 - 0.3 * gut);
  return `<g style="mix-blend-mode:screen">` + [[600, 0.05, 0.03, 3, 0.3], [420, 0.11, 0.04, 2, 0.3], [200, lerp(0.4, 0.7, bz), 0.05, 1, 0.7]].map(([r, a, wob, s, solid]) => { const gid = `hl${Math.round(at[0])}_${Math.round(at[1])}_${Math.round(r * sc)}_${s}${col.slice(1)}`, st = (u, v) => `<stop offset="${n(lerp(solid, 1, u) * 100) / 100}" stop-color="${col}" stop-opacity="${v}"/>`;
    return `<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${n(at[0])}" cy="${n(at[1])}" r="${n(0.9 * r * sc)}">${st(0, 1)}${st(0.35, 0.62)}${st(0.65, 0.24)}${st(0.85, 0.07)}${st(1, 0)}</radialGradient>` + fillP(blob12(at, r * sc, seed + s, b, wob), `url(#${gid})`, a * op); }).join("") + `</g>`;
}
export function gloryRim(svg, o = {}) {
  const k = o.k ?? 210, at = o.at ?? [0, 0], from = o.from ?? [0, 0], lv = clamp(o.level ?? 1), dx = from[0] - at[0], dy = from[1] - at[1], d = Math.hypot(dx, dy) || 1;
  if (lv <= 0.02 || d > (o.reach ?? 1.0 * k)) return svg;
  const w = Math.max(1.5, 0.02 * k), id = o.id ?? `gr${Math.round(at[0])}_${Math.round(at[1])}`;
  return `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="${n((-dx / d) * w)}" dy="${n((-dy / d) * w)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="r"/><feFlood flood-color="${C.peopleRim}" flood-opacity="${n(lv * 100) / 100}"/><feComposite in2="r" operator="in" result="rim"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="rim"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
}
export function gloryFace(o = {}) {
  const k = o.k ?? 210, hd = o.head ?? [0, 0], from = o.from ?? [0, 0], lv = clamp(o.level ?? 1), dx = from[0] - hd[0], dy = from[1] - hd[1], d = Math.hypot(dx, dy) || 1;
  if (lv <= 0.02 || d > (o.within ?? 0.8) * k + 0.5 * k) return "";
  const ux = dx / d, uy = dy / d, id = o.id ?? `gf${Math.round(hd[0])}_${Math.round(hd[1])}`, c = [hd[0] - ux * 0.04 * k, hd[1] - 0.06 * k * Math.max(0, uy) - uy * 0.02 * k], R = 1.2 * k;
  const q = [[c[0] - uy * R, c[1] + ux * R], [c[0] + uy * R, c[1] - ux * R], [c[0] + uy * R + ux * R, c[1] - ux * R + uy * R], [c[0] - uy * R + ux * R, c[1] + ux * R + uy * R]];
  return `<clipPath id="${id}"><ellipse cx="${n(hd[0])}" cy="${n(hd[1] + 0.04 * k)}" rx="${n((o.rx ?? 0.36) * k)}" ry="${n((o.ry ?? 0.44) * k)}"/></clipPath><path clip-path="url(#${id})" d="M${q.map(pt).join(" L")} Z" fill="${C.facePull}" opacity="${n(35 * lv) / 100}"/>`;
}

function farHand(o, x, y, t, seed) {
  const s = o.s ?? 1, f = t * 30, bob = -3 * s * Math.abs(Math.sin((Math.PI * f) / 15)), at = [[-30, 0], [-14, -6], [0, -8], [14, -5], [34, 14]];
  let front = dot([x, y + bob - 4 * s], 60 * s, C.gloryHalo, 0.25), flames = [];
  at.forEach(([ax, ay], i) => { const b = Math.floor(f / 4), hh = 20 * s * (1 + 0.12 * (2 * hash(seed, i, b) - 1)), root = [x + ax * s, y + ay * s + bob], lean = 2.2 * s * Math.sin((TAU * f) / 11 + TAU * hash(seed, i));
    front += fillP(lineD([[root[0] - 1.2 * s, root[1] + 5 * s], [root[0] + 1.2 * s, root[1] + 5 * s], [root[0] + 1.2 * s, root[1]], [root[0] - 1.2 * s, root[1]]]) + " Z", C.char) + flameSvg(root, hh, 9 * s, lean, 100 * s);
    flames.push({ finger: ["little", "ring", "middle", "index", "thumb"][i], root, tip: [root[0] + lean, root[1] - hh], h: hh }); });
  const row = [x, y + bob - 12 * s];
  return { back: "", front, svg: front, light: "", grip: [x, y], tips: {}, flames, flameRow: row, level: 1, rot: 0, base: y + 20 * s, box: [x - 70 * s, y - 70 * s, x + 70 * s, y + 60 * s] };
}

export function handOfGlory(o = {}) {
  const state = o.state ?? "lit4", posed = state === "held" || state === "table" || state === "far", table = state === "table";
  const fire = posed ? (o.fire ?? (table ? "unlit" : "lit4")) : state, t = o.t ?? 0, f = t * 30, fr = (o.st ?? 1e3) * 30, seed = o.seed ?? 7;
  const L = o.L ?? 540, k = o.k ?? L / 0.9, dir = o.dir ?? -1;
  const p0 = o.path ? o.path(t) : [o.x ?? 0, o.tableY != null && table ? o.tableY - 0.115 * L : (o.y ?? 0)], x = p0[0], y = p0[1];
  const vel = o.vel ?? (o.path ? (() => { const a = o.path(t - 0.1 - 1 / 60), b = o.path(t - 0.1 + 1 / 60); return [(b[0] - a[0]) * 30, (b[1] - a[1]) * 30]; })() : [0, 0]);
  if (state === "far") return farHand(o, x, y, t, seed);
  const view = table ? "palm" : (o.view ?? "back"), m = view === "back" ? -1 : 1, palm = view === "palm", lvl = o.detail ?? (L >= 650 ? 3 : L >= 300 ? 2 : 1);
  const F = fireState(fire, fr, t, seed), lim = state === "held" ? 20 : F.lit && !F.out ? 35 : 180, rot = clamp(o.rot ?? 0, -lim, lim), cr = Math.cos(rot * D2R), sr = Math.sin(rot * D2R);
  // table (Fable check 9): the dead-spider curl. The Hand lies on its back along the wood; each finger's last two segments pitch 30 and 45 deg up
  // (scaled so every fingertip stands 0.12 L off the wood), the thumb 15 / 26 (tip 0.10 L). A local point rides with the digit it lies on
  // (nearest axis: full within 2 half-widths, none past 3.4), so nails, wicks, drips and flame roots follow the curl; the palm stays flat.
  let curlC = null;
  const curlOf = (d) => { const th = d.def.name === "thumb", pit = th ? [15, 26] : [0, 30, 45], sn0 = pit.map((a) => Math.sin(a * D2R)), raw = sn0.reduce((v, q, i) => v + (d.cum[i + 1] - d.cum[i]) * q, 0), g = (th ? 0.10 : 0.12) / raw;
    const sn = sn0.map((q) => Math.min(0.95, q * g)), cs = sn.map((q) => Math.sqrt(1 - q * q)), dr = pit.map((_, i) => d.dir((d.cum[i] + d.cum[i + 1]) / 2));
    return (s) => { const p = d.at(Math.min(s, 0)).slice(); let h = 0; for (let i = 0; i < pit.length; i++) { const ds = clamp(s - d.cum[i], 0, i === pit.length - 1 ? 9 : d.cum[i + 1] - d.cum[i]); p[0] += dr[i][0] * ds * cs[i]; p[1] += dr[i][1] * ds * cs[i]; h += ds * sn[i]; } return [p[0], p[1], h]; }; };
  const onDigit = (p) => { let best = null; dg.forEach((d, j) => { let s = 0, bd = 1e9; for (let i = 0; i <= 12; i++) { const q = d.at((d.len * i) / 12), dd = Math.hypot(p[0] - q[0], p[1] - q[1]); if (dd < bd) { bd = dd; s = (d.len * i) / 12; } }
    for (let it = 0; it < 2; it++) { const q = d.at(s), tn = d.dir(s); s = clamp(s + (p[0] - q[0]) * tn[0] + (p[1] - q[1]) * tn[1], -0.06, d.len + 0.2); }
    const q = d.at(s), off = [p[0] - q[0], p[1] - q[1]], r = Math.hypot(off[0], off[1]) / d.hw(Math.min(s, d.len)); if (!best || r < best.r) best = { j, s, off, r }; }); return best; };
  const S = table
    ? (p) => { const b = onDigit(p), w = clamp((3.4 - b.r) / 1.4), c = (curlC ??= dg.map(curlOf))[b.j](b.s), lx = lerp(p[0], c[0] + b.off[0], w), ly = lerp(p[1], c[1] + b.off[1], w); return [x + dir * ly * L, y + dir * lx * 0.55 * L - c[2] * w * L]; }
    : ([lx, ly]) => { const px = m * lx * L, py = -ly * L; return [x + px * cr - py * sr, y + px * sr + py * cr]; };
  const Sm = (pts) => pts.map(S), iw = clamp(0.012 * L, 2, 9), pw = Math.max(1.5, 0.006 * L), lineCol = mix(C.leatherS, INK, 0.35), id = `${o.id ?? "hg"}${Math.round(x)}_${Math.round(y)}_${Math.round(L)}`;
  const awakeSide = (o.awake ?? -1) * m * (table ? 0 : 1) >= 0 ? 1 : -1, dg = DIGITS.map((d) => digit(d, d.name === "thumb" ? F.jerk * awakeSide : 0)), fingers = dg.slice(0, 4), thumb = dg[4];
  const lv = F.level, litA = F.lit ? clamp(F.out ? lv : Math.max(lv, 0.0)) : 0;

  // ---- leather: one silhouette (all inks, then all fills), tone and pattern clipped inside it and shifted off the rim colour
  const parts = [smooth(Sm(BACK), true, null, 0.45), smooth(Sm(WEB)), ...dg.map((d) => smooth(Sm(tubePts(d, d.def.name === "thumb" ? -0.02 : -0.05, d.len))))];
  let inner = parts.map((d) => fillP(d, C.leather)).join("");
  const poly = (pts, col, op) => fillP(smooth(Sm(pts)), col, op);
  if (!palm) inner += poly([[-0.22, 0.05], [0.22, 0.05], [0.2, 0.275], [0.1, 0.3], [0.01, 0.27], [-0.08, 0.305], [-0.2, 0.28]], C.leatherS);
  else inner += poly([[-0.08, 0.2], [0.03, 0.18], [0.1, 0.27], [0.06, 0.36], [-0.06, 0.37], [-0.12, 0.29]], C.leatherS) + poly([[-0.22, 0.05], [0.22, 0.05], [0.2, 0.15], [-0.2, 0.15]], C.leatherS);
  inner += poly(tubePts(thumb, -0.02, thumb.len, true, -0.25, -1), C.leatherS);   // the thumb's under side
  if (litA < 1) for (const d of fingers) inner += poly(tubePts(d, 0, d.len, true, m > 0 ? -0.35 : 1, m > 0 ? -1 : 0.35), C.leatherS, 1 - litA);   // unlit: stock shade band, screen right
  for (const d of dg) d.cum.slice(0, -1).forEach((sj) => { inner += stroke(`M${pt(S(d.side(sj - 0.026, 0.8)))} Q${pt(S(d.at(sj - 0.04)))} ${pt(S(d.side(sj - 0.026, -0.8)))}`, C.leatherS, Math.max(1.5, 0.013 * L)); });   // shade under each knob
  if (litA > 0.02) {   // its own fire is above it: hard light patch on the upper 35 % of each digit and on the knuckle row
    for (const d of dg) inner += poly(tubePts(d, d.len * 0.65, d.len, true), C.lit, litA);
    if (!palm) for (const d of fingers) { const c = S(d.at(0.004)); inner += `<ellipse cx="${n(c[0])}" cy="${n(c[1])}" rx="${n(0.03 * L)}" ry="${n(0.02 * L)}" fill="${C.lit}" opacity="${n(litA * 100) / 100}"/>`; }
  }
  if (!palm && lvl >= 2) {   // 4 tendon ridges (light wedges) + 3 shade hollows between the knuckles + 9 scallop cracks in 3 rows
    const tc = mix(C.leather, C.lit, lerp(0.4, 0.62, litA));
    for (const d of fingers) { const kx = d.def.kn[0], ky = d.def.kn[1] - 0.035; inner += poly([[kx * 0.38 - 0.002, 0.175], [kx * 0.38 + 0.002, 0.175], [kx + 0.007, ky], [kx - 0.007, ky]], tc); }
    for (let i = 0; i < 3; i++) { const a = fingers[i].def.kn, b = fingers[i + 1].def.kn, cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2 - 0.045; inner += poly([[cx, cy + 0.035], [cx + 0.014, cy], [cx * 0.75, cy - 0.06], [cx - 0.014, cy]], C.leatherS); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { const cx = (i - 1) * 0.062 + (r % 2 ? 0.03 : 0) - 0.012, cy = 0.185 + r * 0.03; inner += stroke(`M${pt(S([cx - 0.022, cy + 0.012]))} Q${pt(S([cx, cy - 0.016]))} ${pt(S([cx + 0.022, cy + 0.012]))}`, lineCol, pw); }
  }
  if (palm) {   // 3 long palm lines; 4 dots in a row on each pad (insert only)
    for (const q of [[[-0.15, 0.37], [0, 0.325], [0.13, 0.385]], [[-0.15, 0.3], [0.02, 0.27], [0.15, 0.33]], [[0.11, 0.365], [0.02, 0.28], [0.05, 0.14]]]) inner += stroke(`M${pt(S(q[0]))} Q${pt(S(q[1]))} ${pt(S(q[2]))}`, lineCol, pw * 1.2);
    if (lvl >= 3) for (const d of dg) for (const u of [-0.6, -0.2, 0.2, 0.6]) inner += dot(S(d.side(d.len - 0.062, u)), Math.max(1.5, 0.005 * L), lineCol);
  }
  for (const d of dg) d.cum.slice(0, -1).forEach((sj, j) => {   // crease chevrons: 3 at each of the 14 joints (medium: 1)
    if (palm && j === 0 && d.def.name !== "thumb") return;
    for (const ds of lvl >= 2 ? [-0.013, 0, 0.013] : [0]) inner += stroke(`M${pt(S(d.side(sj + ds + 0.006, 0.72)))} Q${pt(S(d.at(sj + ds - 0.012)))} ${pt(S(d.side(sj + ds + 0.006, -0.72)))}`, lineCol, pw); });
  for (const d of dg) inner += poly(tubePts(d, d.len - 0.04, d.len, true), C.char);   // the last 0.04 of every digit is char
  const rimCol = mix(o.dark ? C.cold : mix(C.leather, C.lit, 0.8), C.rim, litA), rw = lerp(o.dark ? 0.01 : 0.012, 0.009, litA) * L, rdx = lerp(0.7, 0, litA) * rw, rdy = lerp(0.7, 1, litA) * rw;
  let back = "";
  if (table) back += dot([x + dir * 0.36 * L, y + 0.118 * L], 0.5 * L, C.shadow, 0.35, 0.06 * L);
  // nails: back view = pale horn almond plates on the last segment, pointed, 0.035 past the tip; palm view = only that point, behind the tip
  const nail = (d, nl, w) => { const sgn = palm ? (d.def.name === "thumb" ? -1 : (d.def.kn[0] < 0 ? 1 : -1)) : 0, off = palm ? 0.35 * sgn : 0, s0 = d.len + 0.035 - nl, e = (s, u) => { const p = d.at(s), q = d.dir(s), h = d.hw(Math.min(s, d.len)); return S([p[0] - q[1] * (u * w + off * h), p[1] + q[0] * (u * w + off * h)]); };
    const a = e(s0 + 0.012, 0.42), b = e(s0 + 0.012, -0.42), tp = e(d.len + 0.035, 0), dd = `M${pt(a)} Q${pt(e(s0 + nl * 0.5, 0.66))} ${pt(tp)} Q${pt(e(s0 + nl * 0.5, -0.66))} ${pt(b)} Q${pt(e(s0 - 0.008, 0))} ${pt(a)} Z`;
    let s = stroke(dd, INK, iw * 1.3) + fillP(dd, C.nail) + fillP(`M${pt(tp)} Q${pt(e(s0 + nl * 0.5, (m > 0 ? -1 : 1) * 0.66))} ${pt(m > 0 ? b : a)} Q${pt(e(s0 + nl * 0.45, (m > 0 ? -1 : 1) * 0.18))} ${pt(tp)} Z`, C.nailS);
    if (d.def.name === "thumb" && !palm && lvl >= 2) s += stroke(`M${pt(e(s0 + 0.02, 0.1))} L${pt(e(s0 + nl * 0.45, -0.06))} L${pt(e(s0 + nl * 0.7, 0.05))}`, C.nailS, pw);
    return s; };
  const nails = dg.map((d) => nail(d, d.def.name === "thumb" ? 0.11 : 0.09, d.def.name === "thumb" ? 0.05 : 0.04)).join("");
  if (palm) back += nails;
  back += parts.map((d) => stroke(d, INK, 2 * iw)).join("")
    + `<clipPath id="${id}">${parts.map((d) => `<path d="${d}"/>`).join("")}</clipPath><g clip-path="url(#${id})">${parts.map((d) => fillP(d, rimCol)).join("")}<g transform="translate(${n(rdx)},${n(rdy)})">${inner}</g></g>`;
  if (!palm) back += nails;
  // wicks: a stub on every tip (thumb: 0.04, bent 20 outward); the flame roots 0.01 below the wick top
  const wickTop = dg.map((d) => { const th = d.def.name === "thumb", a = d.at(d.len - 0.004), q = d.dir(d.len), h = th ? 0.04 : 0.025, bx = th ? Math.sin(20 * D2R) : 0, e = [a[0] + (q[0] * Math.cos(bx) + q[1] * bx) * h, a[1] + (q[1] * Math.cos(bx) - q[0] * bx) * h]; back += stroke(`M${pt(S(a))} L${pt(S(e))}`, C.char, Math.max(2, 0.012 * L)); return S(e); });
  // tallow: bead lines down from each burning tip (2-3 a finger, seeded 0.05-0.16; medium: 1) + ONE long drip to the back of the hand (y 0.30)
  const matte = F.lit && !F.out ? 0 : 0.45, tal = mix(C.tallow, C.leather, matte), talS = mix(C.tallowS, C.leather, matte), tw = Math.max(1.5, 0.012 * L);
  const drip = (pts, w = tw) => { const sp = Sm(pts), e = sp.at(-1); return (lvl >= 2 ? stroke(smooth(sp, false), talS, w + Math.max(1, 0.004 * L)) : "") + stroke(smooth(sp, false), tal, w) + dot(e, w * 0.95, talS) + dot([e[0] - w * 0.1, e[1] - w * 0.15], w * 0.72, tal); };
  let dripEnd = null;
  fingers.forEach((d, i) => {
    back += dot(S(d.at(d.len - 0.003)), 0.015 * L, tal, 1, 0.008 * L);
    const cnt = palm ? 1 : lvl >= 2 ? 2 + (hash(seed, i, 11) > 0.5 ? 1 : 0) : 1;
    for (let j = 0; j < cnt; j++) { const len = j === 0 && i === 1 && !palm ? 0 : palm ? 0.05 : j === 2 ? 0.05 : 0.05 + 0.11 * hash(seed, i, 20 + j), u = [0.82, -0.85, 0.2][j] * (i % 2 ? -1 : 1); if (!len) continue;
      const pts = Array.from({ length: 5 }, (_, q) => d.side(d.len - 0.006 - (len * q) / 4, u * (1 - 0.12 * Math.sin(q * 1.7 + i)))); back += drip(pts); if (i === 3 && j === 0) dripEnd = S(pts.at(-1)); }
  });
  if (!palm) { const d = fingers[1], pts = [0, 0.2, 0.4, 0.6, 0.8, 1].map((q) => d.side(d.len - 0.006 - d.len * q, 0.72 - 0.25 * q + 0.08 * Math.sin(q * 5))); pts.push([0.066, 0.385], [0.058, 0.34], [0.064, 0.3]); back += drip(pts, tw * 0.85); }
  if (F.out) {   // milk: 6 beads on the fingers + 1 white run down the back
    const bs = []; for (let i = 0; i < 6; i++) { const d = fingers[i % 4]; let sb = d.len * (0.22 + 0.5 * hash(seed, i, 31)); if (i >= 4 && Math.abs(sb - bs[i - 4]) < 0.08) sb = bs[i - 4] + (bs[i - 4] > d.len * 0.5 ? -0.09 : 0.09);   // never two beads within 0.06 L on one finger (they read as eyes)
      bs.push(sb); const c = S(d.side(sb, 0.9 * (hash(seed, i, 32) - 0.5))); if (F.milk > i / 8) back += dot(c, 0.011 * L, C.milk, 1, 0.015 * L) + dot([c[0] + 0.003 * L, c[1] + 0.006 * L], 0.004 * L, C.smokeS); }
    const run = [[0.0, 0.42], [-0.012, 0.36], [0.004, 0.3], [-0.006, 0.24], [0.002, 0.2]].map((q, i, a) => [q[0], lerp(a[0][1], q[1], F.milk)]), sp = Sm(run);
    back += stroke(smooth(sp, false), C.smokeS, tw * 1.5) + stroke(smooth(sp, false), C.milk, tw * 1.1) + dot(sp.at(-1), tw * 0.95, C.milk);
  }
  // ---- rag + rope (the cut end is never seen)
  const fray = [], ragCor = new Set();
  const ragL = [[-0.13, 0.1], [0, 0.108], [0.13, 0.1], [0.15, 0.0], [0.13, -0.1]];
  for (let i = 0; i < 7; i++) { const fx = 0.108 - i * 0.036 + 0.008 * (hash(seed, i, 40) - 0.5), wd = 0.006 + 0.007 * hash(seed, i, 43), by = () => -0.1 - 0.01 * hash(seed, i, 42 + fray.length);
    fray.push([fx + wd, by()], [fx - 0.004 * (i % 2 ? 1 : -1), i === 3 ? -0.16 : -0.118 - 0.034 * hash(seed, i, 41)], [fx - wd, by()]); }
  const ragP = [...ragL, ...fray, [-0.13, -0.1], [-0.15, 0.0]]; fray.forEach((_, i) => ragCor.add(ragL.length + i)); ragCor.add(4); ragCor.add(ragL.length + fray.length);
  const ragD = smooth(Sm(ragP), true, ragCor, 0.4), rid = id + "r";
  let rag = fillP(ragD, C.rag) + poly([[0.07, 0.12], [0.17, 0.12], [0.17, -0.17], [0.05, -0.17], [0.085, -0.02]], C.ragS) + poly([[-0.17, -0.052], [0.17, -0.046], [0.17, -0.075], [-0.17, -0.08]], C.ragS);
  (lvl >= 2 ? [-0.1, -0.05, 0.015, 0.06] : [-0.07, 0.04]).forEach((y0, i) => { rag += stroke(`M${pt(S([-0.15, y0]))} Q${pt(S([0, y0 + 0.012 + 0.01 * (i % 2)]))} ${pt(S([0.15, y0 + 0.05]))}`, C.ragS, pw * 1.2); });
  if (lvl >= 2) for (let i = 0; i < 5; i++) rag += dot(S([-0.1 + 0.2 * hash(seed, i, 51), -0.085 + 0.17 * hash(seed, i, 52)]), (0.007 + 0.007 * hash(seed, i, 53)) * L, C.stain);
  if (lvl >= 2) for (let i = 0; i < 3; i++) { const fx = -0.09 + 0.085 * i + 0.02 * hash(seed, i, 45), a = S([fx, -0.1]), b = S([fx + 0.006, -0.118]), c = S([fx - 0.004, -0.138 - 0.012 * hash(seed, i, 46)]); back += stroke(`M${pt(a)} Q${pt(b)} ${pt(c)}`, C.ragS, pw * 1.3); }
  back += stroke(ragD, INK, 2 * iw) + `<clipPath id="${rid}"><path d="${ragD}"/></clipPath><g clip-path="url(#${rid})">${rag}</g>`;
  const rw2 = 0.022 * L, ri = lvl >= 2 ? iw * 0.7 : 1;
  for (const yc of [-0.03, 0, 0.03]) { const a = S([-0.156, yc + 0.012]), c = S([0, yc - 0.012]), b = S([0.156, yc + 0.008]), dd = `M${pt(a)} Q${pt(c)} ${pt(b)}`;
    back += stroke(dd, INK, rw2 + 2 * ri) + stroke(dd, C.rope, rw2);
    if (lvl >= 2) for (let u = 0.04; u < 1; u += 0.064) { const q = [lerp(-0.156, 0.156, u), yc + 0.012 - 0.024 * 2 * u * (1 - u) * 2 + (0.008 - 0.012) * u * u]; back += stroke(`M${pt(S([q[0] - 0.006, q[1] + 0.009]))} L${pt(S([q[0] + 0.006, q[1] - 0.009]))}`, C.ropeS, pw); } }
  { const K = S([0.152, 0.0]), ex = S([1, 0])[0] - S([0, 0])[0] >= 0 ? 1 : -1, out = table ? [-dir, 0.4] : [ex, 1];
    if (state !== "held") for (const [ox, oy, cxo] of [[0.078, 0.066, 0.075], [0.03, 0.062, 0.04]]) { const e = [K[0] + out[0] * ox * L, K[1] + oy * out[1] * L], c = [K[0] + out[0] * cxo * L, K[1] - 0.012 * L], dd = `M${pt(K)} Q${pt(c)} ${pt(e)}`;
      back += stroke(dd, INK, 0.018 * L + 2 * ri) + stroke(dd, C.rope, 0.018 * L);
      for (const a of [-0.5, 0, 0.5]) back += stroke(`M${pt(e)} L${pt([e[0] + (out[0] * 0.012 + a * 0.02) * L, e[1] + 0.028 * L * (1 - Math.abs(a) * 0.3)])}`, a ? C.ropeS : C.rope, Math.max(1.2, 0.007 * L)); }
    const kd = smooth([[-0.03, -0.01], [-0.012, -0.038], [0.02, -0.034], [0.034, 0], [0.016, 0.036], [-0.02, 0.032]].map((q) => [K[0] + q[0] * L, K[1] + q[1] * L]));
    back += stroke(kd, INK, 2 * ri) + fillP(kd, C.rope) + stroke(`M${pt([K[0] - 0.02 * L, K[1] + 0.004 * L])} Q${pt([K[0] - 0.004 * L, K[1] - 0.03 * L])} ${pt([K[0] + 0.004 * L, K[1]])} Q${pt([K[0] + 0.012 * L, K[1] + 0.03 * L])} ${pt([K[0] + 0.024 * L, K[1] - 0.002 * L])}`, C.ropeS, pw * 1.4); }

  // held (Fable check 9): the fist hides knot and tails, so both tails are drawn AFTER the mitten, hanging 0.10 and 0.07 L below the fist (its lower
  // edge = y -0.21) on the thumb side
  let heldTails = "";
  if (state === "held") for (const [x0, y1, bend] of [[0.118, -0.31, 0.014], [0.07, -0.28, -0.01]]) { const a = S([x0, -0.19]), c = S([x0 + bend, (y1 - 0.19) / 2]), e = S([x0 + bend * 0.4, y1]), dd = `M${pt(a)} Q${pt(c)} ${pt(e)}`;
    heldTails += stroke(dd, INK, 0.018 * L + 2 * ri) + stroke(dd, C.rope, 0.018 * L);
    for (const u of [-0.5, 0, 0.5]) heldTails += stroke(`M${pt(e)} L${pt(S([x0 + bend * 0.4 + u * 0.02, y1 - 0.028 * (1 - Math.abs(u) * 0.3)]))}`, u ? C.ropeS : C.rope, Math.max(1.2, 0.007 * L)); }
  // ---- fire (no ink): halos, flames or the comb, sparks, smoke, embers
  const big = L < 250 ? 1.25 : 1, h0 = 0.16 * L * big, w0 = 0.07 * L * big, up = (p, d) => [p[0], p[1] - d];
  const roots = wickTop.slice(0, 4).map((p) => [p[0], p[1] + 0.01 * L]), tips = Object.fromEntries(dg.map((d) => [d.def.name, S(d.tip)]));
  let front = heldTails, flames = [], near = -1;
  if (o.breath?.nose) { let best = 0.5 * (o.breath.k ?? k); roots.forEach((r, i) => { const d = Math.hypot(r[0] - o.breath.nose[0], r[1] - h0 * 0.5 - o.breath.nose[1]); if (d < best && F.sc[i] > 0.3) { best = d; near = i; } }); }
  const dragX = clamp(-vel[0] * 0.08, -Math.tan(25 * D2R) * h0, Math.tan(25 * D2R) * h0);
  if (F.blaze > 0) {
    const Hc = F.combH, base = roots.reduce((s, r) => s + r[1], 0) / 4, cx = roots.reduce((s, r) => s + r[0], 0) / 4, dr = roots.map((r) => [r[0], r[1]]);
    front += dot([cx, base - Hc * L * 0.42], 0.36 * L * (Hc / 0.6), C.blaze, 0.3, 0.44 * L * (Hc / 0.6));
    front += fillP(combD(dr, L, Hc, f, seed, 1, 0, 0.1, 0), C.blazeEdge) + fillP(combD(dr, L, Hc, f, seed, 0.86, 0.02, 0.2, 0.012), C.blaze) + fillP(combD(dr, L, Hc, f, seed, 0.66, 0.036, 0.36 * (Hc / 0.6), 0.03), C.gloryMid);
    for (const r of roots) { const hh = Hc * L * 0.5, lean = 0.02 * L * Math.sin((TAU * f) / 5.5 + r[0]); front += fillP(`M${n(r[0])},${n(r[1] - 0.045 * L)} C${n(r[0] + 0.045 * L)},${n(r[1] - 0.045 * L)} ${n(r[0] + 0.04 * L)},${n(r[1] - hh * 0.5)} ${n(r[0] + lean)},${n(r[1] - hh)} C${n(r[0] - 0.04 * L)},${n(r[1] - hh * 0.5)} ${n(r[0] - 0.045 * L)},${n(r[1] - 0.045 * L)} ${n(r[0])},${n(r[1] - 0.045 * L)} Z`, C.core);
      const a = 0.034 * L, y0 = r[1] - 0.05 * L; front += `<path d="M${n(r[0] - a)},${n(y0)} Q${n(r[0])},${n(y0 + 0.125 * L)} ${n(r[0] + a)},${n(y0)} Q${n(r[0])},${n(y0 + 0.045 * L)} ${n(r[0] - a)},${n(y0)} Z" fill="${C.gloryRoot}"/>`; }
    const q0 = Math.floor(t * 6);   // 6 sparks a second, each lives 12 f
    if (lvl >= 2 || 0.006 * L >= 1) for (let q = q0 - 2; q <= q0; q++) { const u = (t - q / 6) * 30 / 12; if (u < 0 || u >= 1 || q < 0) continue;
      const sx = cx + (hash(seed, q, 61) - 0.5) * 0.5 * L, sy = base - Hc * L * (0.45 + 0.5 * hash(seed, q, 62)); front += dot([sx + (hash(seed, q, 63) - 0.5) * 0.16 * L * u, sy - 0.22 * L * Math.sin((u * Math.PI) / 2)], Math.max(2, 0.007 * L) * (1 - 0.5 * u), u < 0.5 ? C.blaze : C.blazeEdge); }
    flames = roots.map((r, i) => ({ finger: DIGITS[i].name, root: r, tip: [r[0], r[1] - Hc * L], h: Hc * L }));
  } else {
    roots.forEach((r, i) => {
      const sc = F.sc[i]; if (F.flash[i]) front += dot(up(r, 0.02 * L), 0.03 * L, C.core);
      if (sc <= 0.01) return;
      const b = Math.floor(f / 4), e = ease((f / 4 - b) * 2), still = near === i && o.breath.hold;
      const hv = still ? 1 : lerp(1 + 0.12 * (2 * hash(seed, i, b - 1) - 1), 1 + 0.12 * (2 * hash(seed, i, b) - 1), e), hh = h0 * sc * hv;
      let lean = still ? 0 : 0.025 * L * (0.6 * Math.sin((TAU * f) / 11 + TAU * hash(seed, i)) + 0.4 * Math.sin((TAU * f) / 17 + TAU * hash(seed, i, 2))) + dragX;
      if (near === i && !still) { const c3 = (((t - (o.breath.phase ?? 0)) % 3) + 3) % 3 / 3; if (c3 < 0.3) lean += Math.sign(r[0] - o.breath.nose[0] || 1) * Math.tan(10 * D2R) * hh * Math.sin((c3 / 0.3) * Math.PI); }
      front = dot(up(r, hh * 0.45), 0.1 * L * Math.min(1, sc), C.gloryHalo, 0.3) + front + flameSvg(r, hh, w0 * Math.min(1.1, 0.4 + 0.6 * sc), lean, L);
      flames.push({ finger: DIGITS[i].name, root: r, tip: [r[0] + lean, r[1] - hh], h: hh });
      if (lvl >= 2 && !still) { const u = ((t - lastEvent(seed * 100 + i + 10, 0.5, 1.3, t)) * 30) / 8; if (u >= 0 && u < 1) front += dot([r[0] + lean + (hash(seed, i, Math.floor(t * 3)) - 0.5) * 0.1 * L * u, r[1] - hh - 0.12 * L * Math.sin((u * Math.PI) / 2)], Math.max(2, 0.006 * L), C.gloryMid, 1 - 0.4 * u); }
    });
  }
  const tw0 = wickTop[4];
  if (F.ember > 0) front += dot(tw0, F.ember * L * 1.9, C.ember, 0.35) + dot(tw0, Math.max(1.5, F.ember * L), mix(C.ember, C.emberS, F.emberU));
  if (F.nub > 0) front += flameSvg([tw0[0], tw0[1] + 0.006 * L], 0.05 * L * F.nub, 0.03 * L, 0, L, [C.ember, mix(C.ember, C.glory, 0.7), C.glory]);
  if (F.wisp >= 0) { const u = F.wisp, hd = ease(u / 0.7), N = 16, pts = []; for (let i = 0; i <= N; i++) { const s = (i / N) * hd; pts.push([tw0[0] + 0.03 * L * Math.sin(s * TAU * 1.15) * Math.sqrt(s), tw0[1] - 0.012 * L - 0.3 * L * s]); }
    if (hd > 0.05) front += stroke(smooth(pts, false), C.smokeS, Math.max(1.5, 0.012 * L) + 1.5, 0.5 * (1 - ease((u - 0.6) / 0.4))) + stroke(smooth(pts, false), C.smoke, Math.max(1.5, 0.012 * L), 0.9 * (1 - ease((u - 0.6) / 0.4))); }
  if (F.thumbSparks >= 0) for (let i = 0; i < 3; i++) { const u = F.thumbSparks * 1.5 - i * 0.2; if (u > 0 && u < 1) front += dot([tw0[0] + (i - 1) * 0.06 * L * u, tw0[1] - 0.1 * L * Math.sin((u * Math.PI) / 2) + 0.05 * L * u * u], Math.max(2, 0.006 * L), mix(C.gloryMid, C.ember, u)); }
  if (F.out) roots.forEach((r, i) => {
    const tp = [r[0], r[1] - 0.012 * L];
    if (F.curl[i] >= 0) { const u = F.curl[i], hd = ease(u / 0.6), Hh = (0.5 - 0.04 * i) * L, sg = i % 2 ? -1 : 1, ph = TAU * hash(seed, i, 71), N = 44, pts = [];
      for (let q = 0; q <= N; q++) { const s = (q / N) * hd; let px = 0.045 * L * Math.sin(TAU * 0.9 * s + ph) * (0.25 + 0.75 * s) - 0.045 * L * Math.sin(ph) * 0.25, py = -Hh * s;
        for (const [sc2, r2] of [[0.42, 0.034], [0.78, 0.05]]) { const w = 0.085; if (s > sc2 - w && s < sc2 + w) { const th = (TAU * (s - sc2 + w)) / (2 * w); px += sg * r2 * L * Math.sin(th); py -= r2 * L * (1 - Math.cos(th)) * 0.9; } else if (s >= sc2 + w) py -= 0; }
        pts.push([tp[0] + px, tp[1] + py - 0.06 * L * u]); }
      const op = u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3, w = Math.max(1.5, 0.016 * L);
      if (hd > 0.04) front += stroke(smooth(pts.map((p) => [p[0] + 0.006 * L, p[1] + 0.004 * L]), false), C.smokeS, w, 0.7 * op) + stroke(smooth(pts, false), C.smoke, w, 0.85 * op); }
    if (F.puff[i] >= 0) { const u = F.puff[i], rise = 0.25 * L * (1 - (1 - u) ** 2), op = 0.92 * (1 - u * u);
      for (let j = 0; j < 3; j++) { const r0 = (0.03 + 0.01 * j) * L * (1 + 0.5 * u), c = [tp[0] + (j - 1) * 0.034 * L * (1 + 0.5 * u) + 0.01 * L * Math.sin(i + j), tp[1] - 0.03 * L - rise - (j === 1 ? 0.03 * L : 0)];
        front += fillP(scallop([c[0] + r0 * 0.16, c[1] + r0 * 0.18], r0, 7, i + j), C.smokeS, op) + fillP(scallop(c, r0 * 0.94, 7, i + j), C.smoke, op); } }
    if (F.tipEmber[i] >= 0) front += dot(tp, Math.max(1.5, 0.012 * L) * (1 - 0.4 * F.tipEmber[i]), mix(C.ember, C.emberS, F.tipEmber[i]), 1 - F.tipEmber[i] ** 2);
  });
  if (lvl >= 3 && F.lit && !F.out && dripEnd) { const u = ((t - lastEvent(seed * 100 + 77, 4, 6, t)) * 30) / 12; if (u >= 0 && u < 1) front += dot([dripEnd[0], dripEnd[1] + 0.4 * L * u * u], 0.008 * L, C.tallow, 1, 0.012 * L); }
  const lit = flames.length ? flames : roots.map((r) => ({ root: r, h: 0 }));
  const flameRow = [lit.reduce((s, q) => s + q.root[0], 0) / lit.length, lit.reduce((s, q) => s + q.root[1] - q.h * 0.45, 0) / lit.length];
  const light = handLight({ at: flameRow, k, level: lv, blaze: F.blaze, gutter: F.gut, t, seed });
  const xs = [x - 0.5 * L, x + 0.5 * L], top = Math.min(...Object.values(tips).map((p) => p[1])) - (F.blaze ? F.combH * L : h0 * 1.3);
  return { back, front, light, svg: back + front, grip: [x, y], tips, flames, flameRow, level: lv, rot, base: table ? y + 0.115 * L : y + 0.16 * L, box: [xs[0], top, xs[1], y + 0.18 * L] };
}
