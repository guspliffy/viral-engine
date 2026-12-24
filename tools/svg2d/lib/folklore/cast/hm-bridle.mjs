// THE BRIDLE (Hide your teeth): one bar, a ring at each end, a torn strap from each ring. ONE drawing for the whole film: in the flames, in the chest, on the road, in his hand; and the scar it burns. Opus, 24 Dec 2026.
// ============================== USAGE ==============================
//   import { bridle, scar } from "./folklore/cast/hm-bridle.mjs";      (also exported by hm-mule.mjs)
//   bridle({ x, y (the middle of the bar), k (px length of the bar), ang (deg), swing (deg: straps + rings lag behind), hot 0..1 (cold iron -> red hot), ringL, ringR (true | false), straps 0..1 (length; 0 = none),
//            side: "front" | "cheek" (seen from the side: the bar is foreshortened to .5, the near ring big), lie 0..1 (it lies on the ground: straps spread flat, no hanging), pull [x, y] | null (a strap / the bar is pulled there: straps stretch), t, light 0..1 (fire on it, default 1) })
//     -> { svg, bar (only bar + rings), strapsSvg, at: { barL, barR, ringL, ringR, grip } }       layers: strapsSvg, then bar. A hand that holds it: strapsSvg + bar, then the fingers over it at `grip`.
//   scar({ a [x, y] (far end of the bar), to [x, y] (middle of the ring), w (px thick), r (px, outside of the ring), fresh 0..1 (1 = just burned), skin (hex: the palm it lies on) }) -> svg       the print of the bar and ONE ring; let it run over the edges of the palm and clip it with the hand: something that was held. Or x, y, k (bar px), ang, ring: "L" | "R"
// ===================================================================
import * as HM from "../../legend-hm-look.mjs";
import { INK, path, poly, fill, line, inked, tape, tapeD, clipTo, f1, P2, rnd, add, lerp2, TAU } from "./hm-mule-kit.mjs";
const { E, lerp, clamp, mix } = HM, D2R = Math.PI / 180;
// the outline both share, in units of the bar (length 1): bar from -.5 to .5, ferrules, ring centre at .5 + RO
const FER = 0.066, BAR = 0.042, RR = 0.165, RO = 0.115;
const ringD = (c, r, w) => { const o = r + w / 2, i = r - w / 2; return `M${P2([c[0] - o, c[1]])}a${f1(o)} ${f1(o)} 0 1 0 ${f1(2 * o)} 0a${f1(o)} ${f1(o)} 0 1 0 ${f1(-2 * o)} 0ZM${P2([c[0] - i, c[1]])}a${f1(i)} ${f1(i)} 0 1 1 ${f1(2 * i)} 0a${f1(i)} ${f1(i)} 0 1 1 ${f1(-2 * i)} 0Z`; };
export function bridle(o = {}) {
  const { x = 540, y = 960, k = 300, ang = 0, swing = 0, hot = 0, ringL = true, ringR = true, straps = 1, side = "front", lie = 0, t = 0, light = 1 } = o, c = Math.cos(ang * D2R), s = Math.sin(ang * D2R), fx = side === "cheek" ? 0.55 : 1, lw = Math.max(2.2, k * 0.021);
  const L = (u, v) => [x + (u * fx * c - v * s) * k, y + (u * fx * s + v * c) * k], glow = clamp(hot), base = mix(E.bridle, E.bridleHot, sm(glow)), hi = mix(mix(E.bridle, mix(E.bridleL, E.fireRim, 0.55), light), E.cream, sm(glow)), dk = mix(mix(E.bridle, INK, 0.6), E.flameR, sm(glow)), coo = mix(mix(E.bridle, E.moonRim, 0.35), E.flame, sm(glow));
  function sm(u) { return u * u * (3 - 2 * u); }
  const sw = swing * D2R, rc = (sd) => { const e = L(sd * 0.5, 0), a = Math.atan2(s * sd, c * sd) + 0; return add(e, [Math.cos(a) * RO * k * fx + Math.sin(sw) * RO * k * 0.5, Math.sin(a) * RO * k + 0.02 * k * (1 - lie)]); };
  const cL = rc(-1), cR = rc(1); let st = "", b = "";
  const strap = (rcn, sd, seed) => {
    if (straps < 0.03) return ""; const l = k * (sd > 0 ? 1.62 : 1.18) * straps, n = 7, w = k * 0.082, pts = [];
    for (let i = 0; i <= n; i++) { const u = i / n, a = lie > 0.5 ? [sd * (0.45 * u + 0.12 * Math.sin(u * 5 + seed)) * l, (0.42 * u * u - 0.1 * Math.sin(u * 7)) * l * 0.55 + RR * k * 0.4] : [(sd * 0.05 + Math.sin(sw * 1.2) * 1.0 * u + (sd < 0 ? -0.2 : 0.17) * Math.sin(u * 3.5 + 0.1) * (1 - 0.35 * u) + 0.03 * Math.sin(t * 2.1 - u * 4 + seed)) * l, u * l * Math.cos(sw * 0.9) + RR * k * 0.55]; pts.push(add(rcn, a)); }
    if (o.pull && sd === (o.pullSide ?? 1)) for (let i = 0; i <= n; i++) pts[i] = lerp2(pts[i], lerp2(rcn, o.pull, i / n), 0.9);
    const NN = pts.map((p, i) => { const q = [pts[Math.min(n, i + 1)][0] - pts[Math.max(0, i - 1)][0], pts[Math.min(n, i + 1)][1] - pts[Math.max(0, i - 1)][1]], m = Math.hypot(q[0], q[1]) || 1; return [-q[1] / m, q[0] / m]; }), W = (i) => w * (1 - 0.1 * i / n + 0.12 * Math.sin(i * 2.4 + seed)), A = pts.map((p, i) => add(p, NN[i], W(i) / 2)), B = pts.map((p, i) => add(p, NN[i], -W(i) / 2)), e = [pts[n][0] - pts[n - 1][0], pts[n][1] - pts[n - 1][1]], em = Math.hypot(e[0], e[1]) || 1, E1 = [e[0] / em, e[1] / em], T = (v, d) => add(add(pts[n], NN[n], v * w), E1, d * w);
    const bite = add(lerp2(B[4], B[5], 0.5), NN[4], w * 0.42), out = [...A, [...T(0.5, 0.9), 1], [...T(0.15, 0.25), 1], [...T(-0.1, 1.25), 1], [...T(-0.38, 0.4), 1], ...B.slice(5).reverse(), [...lerp2(B[4], B[5], 0.7), 1], [...bite, 1], [...lerp2(B[4], B[5], 0.3), 1], ...B.slice(0, 5).reverse()], d = path(out);
    let r = inked(d, E.strap, lw) + clipTo(d, fill(path([...pts.map((p, i) => add(p, NN[i], -w * 0.1 * sd)), ...pts.map((p, i) => add(p, NN[i], w * 0.7 * sd)).reverse()]), E.strapD) + tape(pts.map((p, i) => add(p, NN[i], -W(i) * 0.36 * sd)), w * 0.14, mix(E.strap, E.fireRim, 0.75 * light), 0.4, 0.2) + tape(pts.slice(1, 5).map((p, i) => add(p, NN[i + 1], w * 0.05)), w * 0.05, INK, 0.2, 0.1));
    const rv = lerp2(pts[0], pts[1], 0.75); r += `<circle cx="${f1(rv[0])}" cy="${f1(rv[1])}" r="${f1(w * 0.17)}" fill="${mix(E.silverD, E.strapD, 0.2)}" stroke="${INK}" stroke-width="${f1(lw * 0.6)}"/><circle cx="${f1(rv[0] - w * 0.05)}" cy="${f1(rv[1] - w * 0.05)}" r="${f1(w * 0.06)}" fill="${E.silver}"/>`;
    return r;
  };
  if (ringL) st += strap(cL, -1, 3); if (ringR) st += strap(cR, 1, 8);
  const ring = (cc, r0, sd) => { const r = r0 * k, w = k * 0.046, a = (a0, a1, rr, ww, col) => tape(Array.from({ length: 6 }, (_, i) => { const q = lerp(a0, a1, i / 5); return [cc[0] + Math.cos(q) * rr, cc[1] + Math.sin(q) * rr]; }), ww, col, 0.2, 0.1); return line(`M${P2([cc[0] - r, cc[1]])}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0Z`, w + lw * 1.7, INK) + line(`M${P2([cc[0] - r, cc[1]])}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0Z`, w, base) + a(2.0, 4.6, r + w * 0.2, w * 0.45, sd < 0 ? coo : dk) + a(-1.3, 1.4, r + w * 0.2, w * 0.45, sd < 0 ? dk : coo) + a(-0.6 + (sd < 0 ? 0 : Math.PI - 0.6), 1.2 + (sd < 0 ? 0 : Math.PI - 0.6), r - w * 0.2, w * 0.4, hi) + a(3.6, 5.4, r - w * 0.05, w * 0.22, hi); };
  const big = side === "cheek" ? 1.22 : 1;
  if (ringL) b += ring(cL, RR * (side === "cheek" ? 0.8 : 1), -1);
  if (ringR) b += ring(cR, RR * big, 1);
  // the bar: straight, a little worn in the middle, ferrules at the ends
  const wBar = (u) => BAR * (1 - 0.12 * Math.cos(u * Math.PI)), up = [], lo = []; for (let i = 0; i <= 6; i++) { const u = -0.46 + 0.92 * i / 6; up.push(L(u, -wBar(u))); lo.push(L(u, wBar(u))); }
  const dB = path([...up, ...lo.reverse()]);
  b += inked(dB, base, lw * 1.2) + clipTo(dB, fill(path([L(-0.6, 0.012), L(0, 0.02), L(0.6, 0.012), L(0.6, 0.1), L(-0.6, 0.1)]), dk) + tape([L(-0.46, -0.018), L(-0.1, -0.02), L(0.2, -0.016), L(0.46, -0.02)], k * 0.022, hi, 0.5, 0.5) + tape([L(-0.4, 0.03), L(0, 0.034), L(0.42, 0.028)], k * 0.012, hi, 0.2, 0.2) + tape([L(-0.2, 0.006), L(-0.1, 0.01), L(0.02, 0.004)], k * 0.008, INK) + tape([L(0.16, 0.0), L(0.24, 0.006), L(0.3, 0.0)], k * 0.008, INK));
  for (const sd of [-1, 1]) { if (sd < 0 ? !ringL && !o.ferL : !ringR && !o.ferR) continue; const d = path([[...L(sd * 0.41, -FER * 0.86)], [...L(sd * 0.425, -FER)], [...L(sd * 0.51, -FER)], [...L(sd * 0.53, -FER * 0.5)], [...L(sd * 0.53, FER * 0.5)], [...L(sd * 0.51, FER)], [...L(sd * 0.425, FER)], [...L(sd * 0.41, FER * 0.86)]]); b += inked(d, mix(base, coo, 0.4), lw) + clipTo(d, tape([L(sd * 0.43, -FER * 0.8), L(sd * 0.432, 0), L(sd * 0.43, FER * 0.8)], k * 0.02, hi, 0.5, 0.5) + fill(path([L(sd * 0.47, -0.1), L(sd * 0.48, 0), L(sd * 0.47, 0.1), L(sd * 0.6, 0.1), L(sd * 0.6, -0.1)]), dk)); }
  const at = { barL: L(-0.5, 0), barR: L(0.5, 0), ringL: cL, ringR: cR, grip: L(0, 0) };
  return { svg: st + b, bar: b, strapsSvg: st, at };
}
// the print of something that was HELD: the bar runs across the palm and off its edge, the ring is big and cut by the other edge. The hand clips it.
export function scar({ x = 540, y = 1000, k = 300, ang = 0, fresh = 0, ring = "R", skin = null, a = null, to = null, w = null, r = null } = {}) {
  const c0 = Math.cos(ang * D2R), s0 = Math.sin(ang * D2R), sd = ring === "L" ? -1 : 1, A = a ?? [x - sd * c0 * k * 0.5, y - sd * s0 * k * 0.5], C = to ?? [x + sd * c0 * k * 0.6, y + sd * s0 * k * 0.6], W = (w ?? k * 0.13) / 2, R = r ?? k * 0.27, l = Math.hypot(C[0] - A[0], C[1] - A[1]) || 1, e = [(C[0] - A[0]) / l, (C[1] - A[1]) / l], L = (u, v) => [A[0] + e[0] * u - e[1] * v, A[1] + e[1] * u + e[0] * v], end = l - R + W * 0.7, sk = skin ?? E.scarL, f = clamp(fresh);
  const dk = mix(mix(E.scar, E.burnD, 0.3), E.flameD, 0.4 * f), hal = mix(sk, E.scar, 0.42), md = mix(mix(sk, E.scarL, 0.55), E.emberL, 0.3 * f), hi = mix(mix(E.scarL, sk, 0.45), "#ffffff", 0.42), j = (i, q) => q * (rnd(i, 5) - 0.5);
  // out = how far beyond (or inside) the iron's own edge; jg = how torn that edge is
  const bar = (out, jg, sh = 0) => { const n = 13, U = [], D = []; for (let i = 0; i <= n; i++) { const u = lerp(-W, end + W * 0.4, i / n), z = 1 + 0.06 * Math.sin(i * 1.3); U.push(L(u, -(W * z + out) + sh + j(i * 2, jg))); D.push(L(u, W * z + out + sh + j(i * 2 + 31, jg))); } return path([...U, ...D.reverse()]); };
  const rr = (q, jg, sh = 0, rev = 0) => { const n = 22, P = Array.from({ length: n }, (_, i) => { const an = TAU * i / n, z = q + j(i + 60 + rev * 30, jg); return [C[0] + Math.cos(an) * z - e[1] * sh, C[1] + Math.sin(an) * z + e[0] * sh]; }); return path(rev ? P.reverse() : P); };
  const ann = (out, jg, sh = 0) => rr(R + out, jg, sh) + rr(R - 2 * W - out, jg, sh, 1), g = W * 0.42;
  let o = fill(bar(g * 1.5, W * 0.5), hal, 0.5) + fill(ann(g * 1.4, W * 0.5), hal, 0.5) + fill(bar(0, W * 0.36), dk) + fill(ann(0, W * 0.36), dk) + fill(bar(-g, W * 0.34, W * 0.1), md) + fill(ann(-g, W * 0.32, W * 0.08), md);
  // short puckers of skin over the dark edge, a few hard shines on the smooth middle
  let pk = "", sh = ""; for (let i = 0; i < 4; i++) { const u = end * (0.16 + 0.19 * i + 0.1 * rnd(i, 11)), q = i % 2 ? 1 : -1, v = W * (0.75 + 0.25 * rnd(i, 2)); pk += tapeD([L(u, q * v), L(u + W * 0.12, q * (v + W * 0.55)), L(u + W * 0.42 * (rnd(i, 9) - 0.3), q * (v + W * 1.05))], W * 0.2, 0.8, 0.05); } for (let i = 0; i < 5; i++) { const an = TAU * (i + 0.6 * rnd(i, 3)) / 5, q = i % 3 ? 1 : -1, r0 = q > 0 ? R - W * 0.2 : R - 1.8 * W, p = (z, d) => [C[0] + Math.cos(an + d) * z, C[1] + Math.sin(an + d) * z]; pk += tapeD([p(r0, 0), p(r0 + q * W * 0.55, 0.03), p(r0 + q * W * 1.0, 0.02 + 0.1 * (rnd(i, 7) - 0.5))], W * 0.22, 0.8, 0.05); }
  for (const [u0, u1, v] of [[0.06, 0.34, -0.2], [0.42, 0.6, -0.12], [0.66, 0.94, -0.24], [0.24, 0.44, 0.22]]) sh += tapeD([L(end * u0, W * v), L(end * (u0 + u1) / 2, W * (v - 0.08)), L(end * u1, W * v)], W * 0.2, 0.1, 0.1);
  for (const [a0, a1] of [[2.7, 4.1], [4.5, 5.6], [0.3, 1.1]]) sh += tapeD(Array.from({ length: 5 }, (_, i) => { const q = lerp(a0, a1, i / 4); return [C[0] + Math.cos(q) * (R - W * 0.92), C[1] + Math.sin(q) * (R - W * 0.92)]; }), W * 0.2, 0.1, 0.1);
  return o + fill(pk, dk, 0.75) + fill(sh, hi, 0.9);
}
