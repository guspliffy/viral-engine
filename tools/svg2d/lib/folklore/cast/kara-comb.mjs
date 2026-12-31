// Say "black": THE IRON WOOL COMB. One drawing for every shot. M1 (Opus 5.6), 24 Dec 2026. Typed off key-i1-v2.
// ============================== USAGE ==============================
//   import { comb, combNear, COMB } from "./folklore/cast/kara-comb.mjs";      KK.resetIds() + KK.mood(..) first
//   comb({ x, y, ang, k, side, frost, hairIn, sink, t, seed }) -> { back, front, svg, at }       DRAW back, then front (svg = both)
//     x, y   the GRIP (middle of the fist), screen px          k  px of the whole comb, butt to free end (FRONT: 640; Gul's forearm)
//     ang    deg, where the FREE END points from the grip: 0 = screen right, 90 = down, 180 = left, 270 = up. Key-i1: 219
//     side   1 | -1: on which side of the wood the teeth stand. ang 219 + side -1 = teeth down-left as in key-i1. (ang 270: side 1 = teeth to the right)
//     frost  0..1 rime + small icicles (.5)       hairIn 0..1  one long dark hair, caught, hangs out of it (10)
//     sink   0..1  the teeth lie IN hair: dark locks (M.hair) close over their lower part (0 = free). Use .7 in FRONT with lift 0
//     back   = the teeth, front = the wood + rime + hairs: draw something between them if the teeth must go behind it
//     at     { tips [[x, y] x 9, from the free end], gap (middle of the missing tooth), grip, root (first tooth's foot), end (free end), butt, teeth: angle of the teeth in deg, line [[x, y], [x, y]] = the row of the tips }
//   Ten places, the THIRD FROM THE FREE END is empty (a rusty stump). Same place in combNear.
//   combNear({ x, y, w, h, ang, t, frost, pitch, bar, seed }) -> { svg, at: { gap, stump }, gaps: [[x0, x1, y0, y1], ...] (9 - 1 = 8 slots, screen px, before ang), holes: "path d", gapD: "path d" (only the wide gap) }
//     the comb right in front of us (4, 6), teeth stand from top to bottom. x, y = the MIDDLE OF THE WIDE GAP on the screen: slide the comb by moving x
//     pitch  px from tooth to tooth (default 200: gap about 335 px wide)      w, h  the frame it must fill (1080 x 1920)      bar  y of the wood's lower edge (default 60; -200 = no wood seen)
//     tip    y where the teeth END, pointed (default: they run out of the picture). With pitch 178, bar 128 and x near the middle the free end of the wood is seen at the right: it reads as a comb
//     room seen through the teeth (6): <clipPath><path d={holes}/></clipPath>, set inside it, then svg on top. Outside the comb's two ends holes is empty: only between the teeth
//   Weight: comb 14 KB, combNear 22 KB
// ===================================================================
import * as KK from "../../legend-kk-look.mjs";
import { layer, R, rnd, sm, fill, pen, inked, clipTo, poly, tube, open, curve, icicle, dab, D2R, spine } from "./kara-ink.mjs";
const { M, E, INK, lerp, clamp, mix } = KK;
export const COMB = { N: 10, MISS: 2, end: 0.585, butt: -0.415, t0: 0.535, pitch: 0.0575, len: 0.25, w: 0.021, bar: 0.052 };
const C = COMB, slotX = (i) => C.t0 - i * C.pitch;

export function comb(o) {
  const k = o.k ?? 640, a = (o.ang ?? 219) * D2R, side = o.side ?? -1, frost = o.frost ?? 0.5, t = o.t ?? 0, seed = o.seed ?? 1, ca = Math.cos(a), sa = Math.sin(a);
  const P = (x, y) => [o.x + (x * ca - y * side * sa) * k, o.y + (x * sa + y * side * ca) * k], PP = (l) => l.map(([x, y]) => P(x, y)), lw = clamp(k * 0.0075, 2.2, 8), lit = mix(M.steelL, E.iceRim, 0.35), rust = mix(mix(M.copperD, E.glow, 0.3), M.steelD, 0.22);
  // ---- the teeth: straight nails, four-edged, each a little different
  const tips = []; let body = "", shade = "", edge = "", rst = "", stump = "", rime = "", ici = "";
  for (let i = 0; i < C.N; i++) {
    const x = slotX(i), h = (q) => rnd(i + 1, q), miss = i === C.MISS, L = miss ? 0.036 : C.len * (0.95 + 0.09 * h(1)), lean = (h(2) - 0.5) * 0.013, w = C.w * (0.94 + 0.14 * h(3)) / 2, y0 = 0.03, y1 = C.bar + L;
    if (miss) { const d = poly(PP([[x - w, y0], [x - w * 1.05, y1 - 0.006], [x - w * 0.2, y1 - 0.014], [x + w * 0.3, y1 + 0.003], [x + w, y1 - 0.012], [x + w, y0]])); stump = inked(d, rust, lw) + pen(poly(PP([[x - w * 0.3, C.bar], [x - w * 0.3, y1 - 0.016]]), false), lw * 0.5, M.copperL, 0.6); continue; }
    tips.push(P(x + lean, y1));
    body += curve(PP([[x - w, y0], [x - w + lean * 0.5, lerp(y0, y1, 0.62)], [x + lean, y1], [x + w + lean * 0.5, lerp(y0, y1, 0.62)], [x + w, y0]]), [0, 2, 4]);
    shade += poly(PP([[x + w * 0.05, y0], [x + w * 0.1 + lean * 0.5, lerp(y0, y1, 0.62)], [x + lean, y1], [x + w + lean * 0.5, lerp(y0, y1, 0.62)], [x + w, y0]]));
    edge += poly(PP([[x - w * 0.5, C.bar + 0.028 + 0.03 * h(4)], [x - w * 0.42 + lean * 0.7, lerp(y0, y1, 0.78 + 0.1 * h(5))]]), false);
    rst += poly(PP([[x - w, y0], [x - w, C.bar + 0.02 + 0.03 * h(6)], [x - w * 0.2, C.bar + 0.012 + 0.02 * h(7)], [x + w * 0.4, C.bar + 0.035 + 0.04 * h(8)], [x + w, C.bar + 0.015], [x + w, y0]]));
    if (h(9) > 0.45) { const v = lerp(0.35, 0.75, h(10)), y = lerp(C.bar, y1, v); rst += poly(PP([[x - w * 0.6, y], [x + w * 0.1, y - 0.008], [x + w * 0.7, y + 0.006], [x, y + 0.016]])); }
    if (h(11) < frost * 0.9) { const y = lerp(C.bar, y1, 0.3 + 0.5 * h(12)); rime += curve(PP([[x - w * 1.5, y], [x - w * 0.6, y - 0.012], [x - w * 0.1, y + 0.01], [x - w * 0.5, y + 0.034], [x - w * 1.35, y + 0.026]])); }
    if (h(13) < frost * 0.55) ici += icicle(P(x + lean * 0.8 - w * 0.4, lerp(y0, y1, 0.86)), k * (0.02 + 0.03 * h(14)), k * 0.0042);
  }
  const teeth = `<path d="${body}" fill="${M.steel}" stroke="${INK}" stroke-width="${R(lw * 1.7)}"/>` + fill(body, M.steel) + fill(shade, M.steelD) + fill(rst, rust, 0.85) + pen(edge, Math.max(1.4, lw * 0.62), lit) + stump + fill(rime, M.iceL, 0.9) + (ici ? inked(ici, M.ice, Math.max(1, lw * 0.28), mix(INK, M.ice, 0.35)) : "");
  // ---- locks of her hair that close over the teeth
  let hr = ""; const sink = clamp(o.sink ?? 0);
  if (sink > 0.01) {
    let d = "", li = "", dk = ""; for (let i = 0; i < 30; i++) { const u = (i + 0.5) / 30, x = lerp(C.t0 + 0.06, slotX(9) - 0.03, u) + (rnd(i, 31) - 0.5) * 0.03, top = lerp(C.bar + C.len * 1.02, C.bar + C.len * (0.34 + 0.4 * rnd(i, 30)), sink), W = 0.012 + 0.014 * rnd(i, 32), h2 = rnd(i, 33) - 0.3, L = C.bar + C.len * (1.12 + 0.35 * rnd(i, 34)), q = PP([[x + 0.03, top], [x + 0.006, lerp(top, L, 0.3)], [x - 0.012 - 0.02 * h2, lerp(top, L, 0.65)], [x - 0.02 - 0.05 * h2, L]]);
      const g = tube(q, [0.02, 1, 1, 0.02].map((v) => v * W * k)); if (i % 5 === 1) li += tube(q, [0.3, W * k * 0.35, W * k * 0.35, 0.3]); else if (i % 3 === 0) dk += g; else d += g; }
    hr = fill(dk, M.hairS) + fill(d, M.hair) + fill(li, M.hairL, 0.85);
  }
  // ---- the wood: thick, worn, a hand has held it for a very long time
  const top = [[C.end - 0.012, -0.05], [C.end - 0.05, -0.056], [0.3, -0.058], [0.05, -0.054], [-0.1, -0.05], [-0.28, -0.052], [C.butt + 0.03, -0.053], [C.butt + 0.004, -0.036]], bot = [[C.butt, -0.002], [C.butt + 0.008, 0.032], [C.butt + 0.04, 0.045], [-0.26, 0.042], [-0.1, 0.04], [-0.035, 0.05], [0.02, C.bar + 0.002], [0.3, C.bar + 0.003], [C.end - 0.03, C.bar], [C.end - 0.003, 0.04], [C.end + 0.004, 0]];
  const wood = curve(PP([...top, ...bot])), G = (y, x0, x1, amp, s) => open(PP(spine([[x0, y], [lerp(x0, x1, 0.3), y + amp * (rnd(s, 1) - 0.5)], [lerp(x0, x1, 0.65), y + amp * (rnd(s, 2) - 0.5)], [x1, y + amp * (rnd(s, 3) - 0.5)]], 6)));
  let grain = "", gl = ""; for (let i = 0; i < 9; i++) { const y = -0.046 + i * 0.0105, x0 = lerp(C.butt + 0.01, 0.1, rnd(i, 50)), x1 = Math.min(C.end - 0.01, x0 + 0.25 + 0.4 * rnd(i, 51)); (i % 3 === 1 ? (v) => (gl += v) : (v) => (grain += v))(G(y, x0, x1, 0.012, i + seed)); }
  const kn = (x, y, r) => pen(curve(PP([[x - r * 2.2, y], [x, y - r], [x + r * 2.4, y], [x, y + r]])), lw * 0.5, M.woodS) + fill(curve(PP([[x - r, y], [x, y - r * 0.45], [x + r, y], [x, y + r * 0.45]])), M.woodS);
  const low = curve(PP([[C.end + 0.02, 0.018], [0.42, 0.022], [0.2, 0.016], [0, 0.02], [-0.2, 0.012], [C.butt - 0.02, 0.016], [C.butt - 0.02, 0.09], [C.end + 0.02, 0.09]]), [5, 6, 7]), litTop = curve(PP([[C.end - 0.02, -0.047], [0.3, -0.05], [0.02, -0.047], [-0.2, -0.045], [C.butt + 0.03, -0.045], [-0.15, -0.036], [0.06, -0.037], [0.32, -0.038]]), [0, 4]);
  let feet = "", ring = ""; for (let i = 0; i < C.N; i++) { const p = P(slotX(i), C.bar - 0.004); feet += `M${R(p[0])} ${R(p[1])}h0`; ring += poly(PP([[slotX(i) - 0.016, C.bar + 0.004], [slotX(i) - 0.006, C.bar - 0.02 - 0.01 * rnd(i, 60)], [slotX(i) + 0.008, C.bar - 0.013], [slotX(i) + 0.016, C.bar + 0.004]])); }
  const cracks = pen(open(PP([[C.end, -0.02], [C.end - 0.05, -0.014], [C.end - 0.1, -0.019], [C.end - 0.15, -0.013]])) + open(PP([[C.butt, 0.006], [C.butt + 0.05, 0.001], [C.butt + 0.11, 0.007]])), lw * 0.8, mix(INK, M.woodS, 0.25)), nl = P(C.end - 0.045, 0.012);
  let W = fill(wood, M.wood) + clipTo(wood, fill(low, M.woodS) + fill(litTop, M.woodL, 0.9) + pen(gl, lw * 0.6, M.woodL, 0.6) + pen(grain, lw * 0.55, M.woodS, 0.9) + kn(0.22, -0.012, 0.012) + kn(-0.27, -0.006, 0.009) + fill(ring, rust, 0.7) + cracks + `<circle cx="${R(nl[0])}" cy="${R(nl[1])}" r="${R(k * 0.011)}" fill="${INK}"/>`) + pen(feet, lw * 2.4) + KK.ink(wood, lw, seed, k / 500);
  // ---- rime along the upper edge (screen up) and what hangs down from it
  if (frost > 0.02) {
    const up = Math.sign(P(0, 1)[1] - P(0, -1)[1]) || 1, ey = up > 0 ? -0.053 : C.bar; let f = "", sp = "", ic = "";
    for (let i = 0; i < 7; i++) if (rnd(i, 70) < frost * 1.2) { const x = lerp(C.butt + 0.05, C.end - 0.05, (i + rnd(i, 71)) / 7), l = 0.03 + 0.05 * rnd(i, 72), g = up * (0.012 + 0.012 * rnd(i, 73)); f += curve(PP([[x - l, ey + up * 0.002], [x - l * 0.4, ey - up * 0.008], [x + l * 0.3, ey - up * 0.01], [x + l, ey + up * 0.001], [x + l * 0.5, ey + g * 0.7], [x + l * 0.1, ey + g * 0.35], [x - l * 0.45, ey + g]]), [0, 3]); }
    for (let i = 0; i < 26 * frost; i++) { const p = P(lerp(C.butt, C.end, rnd(i, 74)), lerp(-0.045, 0.045, rnd(i, 75))); sp += `M${R(p[0])} ${R(p[1])}h0`; }
    for (let i = 0; i < 4; i++) if (rnd(i, 76) < frost) ic += icicle(P(lerp(-0.36, C.end - 0.02, (i + 0.5) / 4), up > 0 ? C.bar - 0.002 : -0.05), k * (0.03 + 0.045 * rnd(i, 77)), k * 0.006);
    W += (ic ? inked(ic, M.ice, Math.max(1, lw * 0.35), mix(INK, M.ice, 0.3)) : "") + `<path d="${f}" fill="${M.iceL}"/>` + pen(sp, lw * 0.7, M.iceL, 0.75);
  }
  const hi = clamp(o.hairIn ?? 0); let hs = "";
  if (hi > 0.01) { const r = P(slotX(4), C.bar + 0.1), r2 = P(slotX(3) + 0.02, C.bar + 0.16), sw = Math.sin(t * 1.7) * 0.02 * k, l = k * 0.95 * hi, q = spine([P(slotX(5) - 0.02, C.bar + 0.05), r, r2, [r2[0] + sw * 0.3 - k * 0.012, r2[1] + l * 0.3], [r2[0] + sw + k * 0.03, r2[1] + l * 0.65], [r2[0] + sw * 1.8 - k * 0.01, r2[1] + l]], 16); hs = pen(open(q), Math.max(4, lw * 1.25), INK, 0.85) + pen(open(q), Math.max(2.4, lw * 0.7), mix(M.hairL, M.woodL, 0.35)); }
  const down = P(0, 1), g0 = P(0, 0), front = layer(W + hs), back = layer(teeth + hr);
  return { back, front, svg: back + front, at: { tips, gap: P(slotX(C.MISS), C.bar + C.len * 0.55), grip: [o.x, o.y], root: P(slotX(0), C.bar), end: P(C.end, 0), butt: P(C.butt, 0), teeth: Math.atan2(down[1] - g0[1], down[0] - g0[0]) / D2R, line: [P(C.t0, C.bar + C.len), P(slotX(9), C.bar + C.len)] } };
}

export function combNear(o = {}) {
  const w = o.w ?? 1080, h = o.h ?? 1920, p = o.pitch ?? 200, x = o.x ?? w / 2, y = o.y ?? h / 2, bar = o.bar ?? 60, frost = o.frost ?? 0.6, ang = o.ang ?? 0, seed = o.seed ?? 1, y1 = o.tip ?? h + 420, tw = p * 0.4, lw = 9;
  const a = ang * D2R, ca = Math.cos(a), sa = Math.sin(a), Q = ([X, Y]) => [x + (X - x) * ca - (Y - y) * sa, y + (X - x) * sa + (Y - y) * ca], S = (l) => l.map(Q), rust = mix(mix(M.copperD, E.glow, 0.3), M.steelD, 0.22), lit = mix(M.steelL, E.iceRim, 0.3);
  const cx = (i) => x + (C.MISS - i) * p, half = (Y) => { const v = clamp((Y - bar) / (y1 - bar)); return o.tip ? lerp(tw * 0.5, tw * 0.34, v) * (v > 0.72 ? 1 - 0.94 * ((v - 0.72) / 0.28) ** 1.3 : 1) : lerp(tw / 2, tw * 0.27, v); };   // the free end is on the RIGHT, as when it hangs over her
  let body = "", s = "", gaps = [], holes = "", gapD = "", stump = "";
  const slab = [];
  for (let i = 0; i < C.N; i++) {
    const X = cx(i), rn = (q) => rnd(i + 3, q); slab.push(X);
    if (i === C.MISS) { const d = poly(S([[X - tw / 2, bar - 20], [X - tw / 2, bar + 66], [X - tw * 0.3, bar + 92], [X - tw * 0.08, bar + 74], [X + tw * 0.16, bar + 104], [X + tw * 0.34, bar + 84], [X + tw / 2, bar + 70], [X + tw / 2, bar - 20]])); stump = fill(d, rust) + clipTo(d, fill(poly(S([[X + tw * 0.12, bar - 20], [X + tw * 0.2, bar + 140], [X + tw, bar + 140], [X + tw, bar - 20]])), M.steelD) + pen(open(S([[X - tw * 0.3, bar], [X - tw * 0.27, bar + 70]])), 6, M.copperL, 0.7)) + pen(d, lw); continue; }
    if (X < -p || X > w + p) { if (Math.abs(ang) < 0.01) continue; }
    const E0 = (sd) => (o.tip ? [bar - 20, lerp(bar, y1, 0.3), lerp(bar, y1, 0.6), lerp(bar, y1, 0.74), lerp(bar, y1, 0.88), y1 + (rn(5) - 0.5) * 50] : [bar - 20, 300, 700, 1100, 1500, y1]).map((Y, j) => [X + sd * half(Y) + (j && !(o.tip && j > 3) ? (rn(j + (sd > 0 ? 7 : 0)) - 0.5) * 11 : 0), Y]), L = E0(-1), Rr = E0(1), d = curve(S([...L, ...Rr.reverse()]), [0, 5, 6, 11]);
    const face = curve(S([[X + tw * 0.08, bar - 20], [X + tw * 0.1, 500], [X + tw * 0.05, 1100], [X + tw * 0.07, y1], [X + tw, y1], [X + tw, bar - 20]]), [0, 3, 4, 5]), dkE = curve(S([[X + tw * 0.33, bar], [X + tw * 0.34, 900], [X + tw * 0.25, y1], [X + tw, y1], [X + tw, bar]]), [0, 2, 3, 4]);
    let hm = "", hd = "", fc = "";for (let j = 0; j < 9; j++) { const Y = lerp(bar + 40, h, (j + rn(j + 170) * 0.8) / 9), l = 70 + 120 * rn(j + 180), z = tw * (0.12 + 0.2 * rn(j + 190)); fc += curve(S([[X - tw * 0.3, Y], [X - tw * 0.3 + z, Y + l * 0.3], [X - tw * 0.34 + z, Y + l * 0.8], [X - tw * 0.3, Y + l]]), [0, 3]); } let rs = "", fr = "", dr = "", ic = "";
    for (let j = 0; j < 15; j++) { const Y = lerp(bar + 60, h + 40, (j + rn(j + 20)) / 15), X0 = X + (rn(j + 40) - 0.62) * tw * 0.62, l = 24 + 90 * rn(j + 60); (j % 3 ? (v) => (hd += v) : (v) => (hm += v))(dab(Q([X0, Y]), Math.PI / 2 + a, l, 2 + 3 * rn(j + 80), 2)); }
    for (let j = 0; j < 6; j++) { const Y = j ? lerp(bar + 120, h, rn(j + 100)) : bar + 10, r = (j ? 0.16 : 0.42) * tw * (0.6 + rn(j + 110)), X0 = X + (rn(j + 120) - 0.5) * tw * 0.6; rs += curve(S(Array.from({ length: 8 }, (_, q) => { const z = q * Math.PI / 4, R0 = r * (0.65 + 0.6 * rnd(q + j * 9, i + 5)); return [X0 + Math.cos(z) * R0, Y + Math.sin(z) * R0 * 1.8]; }))); }
    for (let j = 0; j < 5; j++) { const Y = lerp(bar + 60, h, (j + rn(j + 130)) / 5), l = 60 + 130 * rn(j + 140), g = 5 + 12 * rn(j + 150); if (rn(j + 160) > frost) continue; fr += curve(S([[X - half(Y) - 3, Y], [X - half(Y) + g, Y + l * 0.2], [X - half(Y) + g * 0.5, Y + l * 0.45], [X - half(Y) + g * 1.3, Y + l * 0.7], [X - half(Y) - 3, Y + l]]), [0, 4]); for (let q = 0; q < 5; q++) { const z = Q([X - half(Y) + g + 12 * rnd(q, j + i), Y + l * rnd(q + 9, j + i)]); dr += `M${R(z[0])} ${R(z[1])}h0`; } }
    s += fill(d, M.steel) + clipTo(d, fill(face, mix(M.steel, M.steelD, 0.55)) + fill(dkE, M.steelD) + fill(fc, M.steelL, 0.3) + fill(hd, M.steelD, 0.75) + fill(hm, M.steelL, 0.45) + fill(rs, rust, 0.75) + pen(open(S([[X - tw * 0.34, bar], [X - tw * 0.33, 800], [X - tw * 0.25, y1]])), tw * 0.075, lit) + pen(open(S([[X + tw * 0.06, bar + 90], [X + tw * 0.07, 900], [X + tw * 0.04, y1]])), 3, M.steelL, 0.55) + pen(poly(S([[X - tw, bar + 6], [X + tw, bar + 6]]), false), 34, INK, 0.45) + fill(fr, M.iceL, 0.95) + pen(dr, 4.5, M.iceL, 0.8)) + pen(d, lw) + pen(open(S(Rr.map(([X1, Y1]) => [X1 + 1.5, Y1]))), lw * 0.8);
  }
  for (let i = 0; i < C.N - 1; i++) {   // the slots, from the right to the left
    if (i === C.MISS) continue; const j = i + 1 === C.MISS ? i + 2 : i + 1, Xr = cx(i), Xl = cx(j), wide = j === i + 2, q = [[Xl + half(bar), bar], [Xl + half(960), 960], [Xl + half(y1), y1], [Xr - half(y1), y1], [Xr - half(960), 960], [Xr - half(bar), bar]], d = poly(S(q)); holes += d; if (wide) gapD = d; gaps.push([R(Xl + half(960)), R(Xr - half(960)), bar, h]);
  }
  // the wood above
  if (bar > -150) {
    const x0 = Math.max(-140, cx(9) - p * 1.4), x1 = Math.min(w + 140, cx(0) + p * 0.9), T = bar - 230, d = curve(S([[x0, T], [x1 - 10, T], [x1, bar - 120], [x1 - 14, bar - 14], [x1 - 60, bar + 5], [lerp(x0, x1, 0.7), bar + 1], [lerp(x0, x1, 0.4), bar + 6], [x0, bar]]), [0, 1, 7]); let g = "", gl = "";
    for (let i = 0; i < 11; i++) { const Y = bar - 16 - i * 19, xa = lerp(x0, x1, rnd(i, 200) * 0.6), xb = xa + (x1 - x0) * (0.25 + 0.4 * rnd(i, 201)), q = open(S(spine([[xa, Y], [lerp(xa, xb, 0.35), Y + 12 * (rnd(i, 202) - 0.5)], [lerp(xa, xb, 0.7), Y + 14 * (rnd(i, 203) - 0.5)], [xb, Y]], 6))); if (i % 3 === 2) gl += q; else g += q; }
    let sock = "", rg = "", ic = "", fr = ""; for (const X of slab) { if (X < x0 || X > x1) continue; sock += curve(S([[X - tw * 0.62, bar + 12], [X - tw * 0.55, bar - 18], [X, bar - 26], [X + tw * 0.55, bar - 18], [X + tw * 0.62, bar + 12]]), [0, 4]); rg += curve(S([[X - tw * 0.8, bar + 12], [X - tw * 0.6, bar - 40 - 30 * rnd(X, 1)], [X - tw * 0.1, bar - 34], [X + tw * 0.3, bar - 62], [X + tw * 0.8, bar + 12]]), [0, 4]); }
    for (let i = 0; i < 8; i++) { const X = lerp(x0, x1, (i + rnd(i, 210)) / 8), l = 40 + 70 * rnd(i, 211); if (rnd(i, 212) < frost) { fr += curve(S([[X - l, bar + 5], [X - l * 0.6, bar - 14], [X, bar - 10 - 14 * rnd(i, 213)], [X + l * 0.5, bar - 20], [X + l, bar + 5]]), [0, 4]); if (i % 2) ic += icicle(Q([X, bar + 3]), 60 + 110 * rnd(i, 214), 9); } }
    s = stump + s + fill(d, M.wood) + clipTo(d, fill(poly(S([[x0, bar - 62], [lerp(x0, x1, 0.5), bar - 74], [x1, bar - 58], [x1, bar + 40], [x0, bar + 40]])), M.woodS) + fill(rg, rust, 0.6) + pen(g, 5, M.woodS) + pen(gl, 5, M.woodL, 0.7) + fill(sock, INK) + fill(fr, M.iceL, 0.9)) + (ic ? inked(ic, M.ice, 3, mix(INK, M.ice, 0.3)) : "") + KK.ink(d, lw * 1.1, seed + 40, 2);
  } else s = stump + s;
  return { svg: layer(s), at: { gap: [x, y], stump: Q([x, bar + 80]) }, gaps, holes, gapD };
}
