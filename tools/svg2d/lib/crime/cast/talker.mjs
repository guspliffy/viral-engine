// Crime cast, layer 2: the TALKER identity on the LEAN base (DESIGN-TALKER section 4). Only identity: face, hair, tie, welt, expressions.
// USAGE   import { TALKER } from "./talker.mjs";   drawFigure(TALKER, pose, { x, y, k, yaw, owner })     TALKER = kit ch { name, prop, skin, look }
//   pose.expr: "neutral" (alias "calm") | "suspicious" (alias "concerned") | "amused" | { from: "neutral", to: "suspicious", u: 0..1 } (a blend; a board eases u over >= 6 frames)
//   pose.talk 0..1: the chin drops 0.035 x talk, mouth opens from 0.3 (0.02 high) and 0.7 (0.05 high + teeth). pose.blink 0..1 closes the lid. The head ctx nod gets +5 x suspicious.
//   Face values at front, in k (a = across, + = HIS left; v down from the head centre; d = depth): eye (+-0.155, -0.035, 0.23) 0.165 x 0.062 lid 0.25; brow (+-0.16, -0.118, 0.27) 0.21 x 0.034 drop 0.02;
//   nose root / mid / tip (0; -0.07 / 0.05 / 0.165; 0.33 / 0.40 / 0.47); mouth (0, 0.285, 0.29) 0.15 wide, HIS right corner 0.008 higher; cheek line near side (0.30,0.04,0.10) -> (0.235,0.17,0.19).
//   Hair #2F2724 (brows too), strands #4D423B, tie #8A3A2B / #6F2B21, breast welt on HIS left. Suit, shoes, hands: the base (lean.mjs), unchanged.
// "amused" is not in the design: my plain reading = the mouth 0.17 wide, both corners 0.02 up (his right 0.008 more), nothing else. "concerned" = the design's `suspicious`.
import { D2R, clamp } from "../../kit/skeleton.mjs";
import { smooth, ink as ocInk } from "../../oldcel.mjs";
import { leanSkin, leanHead, LEAN_PROP, COL, LW, SHARE, KEY_UL, fillPoly, line, lerp, ramp, fadeK } from "./lean.mjs";

export const TCOL = { hair: "#2F2724", strand: "#4D423B", tie: "#8A3A2B", tieS: "#6F2B21", iris: "#3B2A22", mouth: "#4A241E", teeth: "#EFE4CE" };
const f1 = (v) => Math.round(v * 10) / 10, pth = (p) => "M" + p.map((q) => `${f1(q[0])},${f1(q[1])}`).join("L");
// ---- expressions (4.4): numbers in k
const NEUTRAL = { lid: 0.25, lowLid: 0, browIn: 0, browInX: 0, browOutL: 0, mouthW: 0.15, rRaise: 0.008, lRaise: 0, gaze: 0, nod: 0 };
export const EXPR = { neutral: NEUTRAL, calm: NEUTRAL, suspicious: { ...NEUTRAL, lid: 0.45, lowLid: 0.012, browIn: 0.02, browInX: 0.01, browOutL: 0.02, mouthW: 0.13, rRaise: 0, gaze: 0.5, nod: 5 }, amused: { ...NEUTRAL, mouthW: 0.17, rRaise: 0.028, lRaise: 0.02 } };
EXPR.concerned = EXPR.suspicious;
export function exprVals(e) {
  if (e && typeof e === "object") { const A = exprVals(e.from ?? "neutral"), B = exprVals(e.to ?? "neutral"), u = e.u ?? 0; return Object.fromEntries(Object.keys(NEUTRAL).map((q) => [q, lerp(A[q], B[q], u)])); }
  return EXPR[e] ?? NEUTRAL;
}

// ---- the eye (2.2): a narrow almond; frame x = toward the OUTER corner, y down; c0 = centre px, so = screen direction of the outer corner
const rot = (F, c0, so) => { const t = (F.c.tilt ?? 0) * D2R, ct = Math.cos(t), st = Math.sin(t); return (lx, ly) => [c0[0] + so * lx * ct - ly * st, c0[1] + so * lx * st + ly * ct]; };
function eye(F, as, share, X) {
  const { k } = F, E = { a: 0.155, v: -0.035, d: 0.23, w: 0.165, h: 0.062 }, c0 = F.P(as * E.a, E.v, E.d), so = Math.sign(F.U(as * (E.a + 0.0825), E.d - 0.05) - F.U(as * (E.a - 0.0825), E.d + 0.01)) || 1, L = rot(F, c0, so);
  const w = E.w * k * share, h = E.h * k, lid = lerp(X.lid, 1, F.c.blink ?? 0), pk = -0.58 * h + lid * h, lo = 0.42 * h - X.lowLid * k;
  const up = smooth([L(-0.5 * w, 0.13 * h), L(-0.1 * w, pk), L(0.5 * w, -0.1 * h)], false, 4), low = smooth([L(0.5 * w, -0.1 * h), L(0.05 * w, lo), L(-0.5 * w, 0.13 * h)], false, 4);
  const white = [...up, ...low.slice(1, -1)], id = `ey-${F.id}-${as}`, gd = (F.sg || 1) * so * X.gaze * 0.3 * w, ir = 0.55 * h, ic = L(gd, -0.13 * h);
  let s = `<clipPath id="${id}"><path d="${pth(white)}Z"/></clipPath>` + fillPoly(white, COL.white);
  s += `<g clip-path="url(#${id})"><circle cx="${f1(ic[0])}" cy="${f1(ic[1])}" r="${f1(ir)}" fill="${TCOL.iris}"/>` + (k >= 260 ? `<circle cx="${f1(ic[0] - ir * 0.3)}" cy="${f1(ic[1] - ir * 0.3)}" r="${f1(0.11 * h)}" fill="${COL.white}"/>` : "") + `</g>`;
  if (k >= 240) { const n = Math.ceil(low.length * 0.55); s += `<g opacity="${ramp(k, 240, 280).toFixed(2)}">` + line(low.slice(0, n), LW.fine(k), COL.sepia) + `</g>`; }
  s += ocInk(up, { w: LW.lid(k), col: COL.ink, taper: 0.5, wob: 0, press: 0, raw: true });   // the upper lid: the heaviest face line, thickest at its peak
  return s;
}
// ---- the brow (2.2): a bar in the hair colour, no outline: blunt inner end, highest at 65 %, outer end tapers to 0.35 t
function brow(F, as, share, X) {
  const { k } = F, B = { a: 0.16, v: -0.118, d: 0.27, w: 0.21, t: 0.034, drop: 0.02 }, up = F.c.talk > 0.7 ? 0.01 * ramp(F.c.talk, 0.7, 0.8) : 0, c0 = F.P(as * B.a, B.v - up, B.d), so = Math.sign(F.U(as * (B.a + 0.105), B.d - 0.05) - F.U(as * (B.a - 0.105), B.d + 0.01)) || 1, L = rot(F, c0, so);
  const w = B.w * k * share, t = B.t * k, top = [], bot = [];
  for (let i = 0; i <= 6; i++) {
    const s = i / 6, yc = (s < 0.65 ? lerp(B.drop * k, -0.5 * t, s / 0.65) : lerp(-0.5 * t, 0, (s - 0.65) / 0.35)) + X.browIn * k * (1 - s) - (as > 0 ? X.browOutL * k * s * s : 0), th = s < 0.65 ? t : lerp(t, 0.35 * t, (s - 0.65) / 0.35), x = (s - 0.5) * w - X.browInX * k * (1 - s);
    top.push(L(x, yc - th / 2)); bot.push(L(x, yc + th / 2));
  }
  return F.look.shape([...top, ...bot.reverse()], TCOL.hair, { line: false });
}
// ---- the nose (2.2): skin-fill triangle, far-edge bridge line (grows 8 -> 25), under-curve with a hook at each wing
function nose(F, X) {
  const { k, ay } = F, N = { root: [-0.07, 0.33], mid: [0.05, 0.4], tip: [0.165, 0.47], base: [0.205, 0.36], wv: 0.185, wd: 0.37, wa: 0.065 }, near = F.near, far = -near, P = F.P;
  const R = P(0, N.root[0], N.root[1]), T = P(0, N.tip[0], N.tip[1]), B = P(0, N.base[0], N.base[1]), Wn = P(near * N.wa, N.wv, N.wd), Wf = P(far * N.wa, N.wv, N.wd), Mi = P(0, N.mid[0], N.mid[1]);
  let s = F.look.shape([R, T, B, Wn], F.skin, { line: false });
  const bridge = smooth([P(far * 0.02, N.root[0], N.root[1]), P(far * 0.03, N.mid[0], N.mid[1]), P(far * 0.035, N.tip[0], N.tip[1])], false, 6), sh = ramp(ay, 8, 25), wt = lerp(LW.inner(k), LW.outer(k), ramp(ay, 45, 80));
  if (sh > 0.02) { const pts = []; let tot = 0; for (let i = 1; i < bridge.length; i++) tot += Math.hypot(bridge[i][0] - bridge[i - 1][0], bridge[i][1] - bridge[i - 1][1]); let run = 0; pts.push(bridge[0]); for (let i = 1; i < bridge.length && run < tot * sh; i++) { run += Math.hypot(bridge[i][0] - bridge[i - 1][0], bridge[i][1] - bridge[i - 1][1]); pts.push(bridge[i]); } s += line(pts, wt, COL.ink); }
  s += line(smooth([P(far * N.wa, N.wv - 0.02, N.wd), Wf, B, Wn, P(near * N.wa, N.wv - 0.02, N.wd)], false, 6), LW.inner(k), COL.ink);
  // KEY_UL shade: a triangle on the nose's right side, mid bridge -> wing -> tip
  const Wr = Wn[0] > Wf[0] ? Wn : Wf, tilt = F.light[0] < 0;
  void Mi; if (tilt) s += fillPoly([Mi, Wr, T], F.skinS);
  return s;
}
// ---- the mouth: one ink line with the knowing corner, a lower-lip sliver, the opening when he talks
function mouth(F, X, share) {
  if (share < 0.02) return "";
  const { k } = F, M = { v: 0.285, d: 0.29 }, hw = X.mouthW / 2, c = F.c, uc = F.U(0, M.d), sR = Math.sign(F.U(-hw, M.d - 0.03) - uc) || -1, half = hw * share, P2 = (u, v) => F.M(u, v + M.d * Math.sin((c.nod ?? 0) * D2R));
  const vc = M.v + 0.035 * 0 + F.talk * 0.035, Rc = P2(uc + sR * half, vc - X.rRaise), Lc = P2(uc - sR * half, vc - X.lRaise), Cc = P2(uc, vc + 0.004 + (X.rRaise + X.lRaise) * 0.5 * 0.4);
  let s = "";
  const oh = (0.02 * ramp(F.talk, 0.3, 0.4) + 0.03 * ramp(F.talk, 0.7, 0.8)) * k;
  if (oh > 0.3) {
    const Cb = [Cc[0], Cc[1] + oh], Rb = [Rc[0] * 0.8 + Cb[0] * 0.2, Rc[1] + oh * 0.35], Lb = [Lc[0] * 0.8 + Cb[0] * 0.2, Lc[1] + oh * 0.35];
    s += fillPoly(smooth([Rc, Rb, Cb, Lb, Lc, Cc], true, 4), TCOL.mouth);
    if (F.talk >= 0.7) s += fillPoly([[Rc[0] * 0.8 + Cc[0] * 0.2, Rc[1]], [Lc[0] * 0.8 + Cc[0] * 0.2, Lc[1]], [Lc[0] * 0.8 + Cc[0] * 0.2, Lc[1] + 0.012 * k], [Rc[0] * 0.8 + Cc[0] * 0.2, Rc[1] + 0.012 * k]], TCOL.teeth);
  }
  const lip = P2(uc, vc + 0.035 + oh / k), lw = 0.45 * half * 2;
  s += `<g clip-path="${F.clip}">` + fillPoly(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2; return [lip[0] + Math.cos(a) * lw / 2 * k, lip[1] + Math.sin(a) * 0.006 * k]; }), F.skinS) + `</g>`;
  return s + line(smooth([Rc, Cc, Lc], false, 5), LW.inner(k), COL.ink);
}
// ---- features: "behind" = nose and mouth under the skull (|Y| > 90), "front" = the rest
function features(F, mode) {
  const X = exprVals(F.c.expr), ay = F.ay, near = F.near, k = F.k;
  if (mode === "behind") return nose(F, X) + mouth(F, X, SHARE.mouth(ay));
  let s = `<g clip-path="${F.clip}">` + (SHARE.eyeFar(ay) > 0.02 ? eye(F, -near, SHARE.eyeFar(ay), X) : "") + (SHARE.eye(ay) > 0.02 ? eye(F, near, SHARE.eye(ay), X) : "") + `</g>`;
  s += `<g clip-path="${F.clipB}">` + (SHARE.eyeFar(ay) > 0.02 ? brow(F, -near, SHARE.eyeFar(ay), X) : "") + (SHARE.eye(ay) > 0.02 ? brow(F, near, SHARE.eye(ay), X) : "") + `</g>`;
  if (ay <= 90) s += nose(F, X) + mouth(F, X, SHARE.mouth(ay));
  const ch = SHARE.cheek(ay);
  if (ch > 0.02) { const a0 = F.P(near * 0.30, 0.04, 0.10), a1 = F.P(near * 0.235, 0.17, 0.19); s += `<g opacity="${fadeK(k).toFixed(2)}">` + line([a0, [a0[0] + (a1[0] - a0[0]) * ch, a0[1] + (a1[1] - a0[1]) * ch]], LW.fine(k), COL.sepia) + `</g>`; }
  return s;
}

// ---- hair (4.2): ONE closed polygon, 19 points, five keys 0 / 45 / 90 / 135 / 180
const HK = [
  [[0, -.575], [-.02, -.585], [0, -.585], [-.03, -.585], [0, -.575]], [[.18, -.555], [.17, -.57], [.19, -.57], [.16, -.57], [.18, -.555]], [[.31, -.46], [.3, -.475], [.33, -.47], [.29, -.475], [.31, -.46]],
  [[.385, -.29], [.35, -.34], [.335, -.37], [.345, -.36], [.385, -.29]], [[.36, .03], [.338, -.22], [.325, -.345], [.342, -.31], [.385, -.22]], [[.305, .02], [.33, -.225], [.32, -.34], [.34, -.29], [.381, -.18]],
  [[.3, -.2], [.318, -.26], [.318, -.335], [.338, -.265], [.377, -.15]], [[.21, -.335], [.295, -.33], [.317, -.33], [.336, -.24], [.372, -.11]], [[0, -.31], [.2, -.32], [.315, -.325], [.334, -.22], [.368, -.07]],
  [[-.21, -.335], [.03, -.345], [.25, -.345], [.325, -.205], [.364, -.03]], [[-.3, -.2], [-.13, -.21], [.12, -.21], [.297, -.2], [.36, 0]], [[-.305, .02], [-.15, .02], [.1, .02], [.286, .02], [.355, .04]],
  [[-.36, .03], [-.235, .04], [0, .04], [.235, .04], [.33, .1]], [[-.37, -.07], [-.29, .12], [-.13, .13], [.14, .14], [.12, .24]], [[-.38, -.18], [-.38, .14], [-.3, .19], [-.08, .24], [-.12, .24]],
  [[-.385, -.29], [-.445, .02], [-.43, .06], [-.36, .12], [-.33, .1]], [[-.36, -.38], [-.485, -.16], [-.51, -.14], [-.47, -.14], [-.385, -.2]], [[-.31, -.46], [-.42, -.38], [-.44, -.39], [-.4, -.38], [-.32, -.45]],
  [[-.18, -.555], [-.24, -.535], [-.25, -.545], [-.23, -.54], [-.18, -.555]],
];
const HKEYS = [0, 45, 90, 135, 180];
const WAVE_SEG = new Set([14, 15, 16, 17, 18, 0]);
// strand lines: points (a, v, d) and the length share over psi (signed Y)
const R_ = (v, a, b) => ramp(v, a, b), wave = (p) => (p >= 0 ? R_(p, 15, 45) : 1 - R_(p, -150, -120));
const STRANDS = [
  { pts: [[0.17, -0.335, 0.2], [0.17, -0.47, 0.08], [0.15, -0.52, -0.05]], share: (p) => R_(p, -170, -140) * (1 - R_(p, 25, 55)) },
  { pts: [[0.15, -0.33, 0.22], [-0.2, -0.47, 0.1], [-0.33, -0.3, -0.05]], share: (p) => R_(p, -70, -40) * (1 - R_(p, 120, 150)) },
  { pts: [[-0.3, -0.4, -0.2], [-0.34, -0.05, -0.28], [-0.22, 0.12, -0.34]], share: wave },
  { pts: [[0.3, -0.4, -0.2], [0.34, -0.05, -0.28], [0.22, 0.12, -0.34]], share: (p) => wave(-p) },
];
function hair(F) {
  const { k, ay, sg } = F, keys = HKEYS.map((a, i) => [a, HK.map((p) => p[i])]);
  let i = 0; while (i < 3 && ay > HKEYS[i + 1]) i++;
  const u = clamp((ay - HKEYS[i]) / 45), pts = HK.map((p) => [lerp(p[i][0], p[i + 1][0], u), lerp(p[i][1], p[i + 1][1], u)]), n = pts.length;
  void keys;
  const cen = [pts.reduce((t, q) => t + q[0], 0) / n, pts.reduce((t, q) => t + q[1], 0) / n], poly = [];
  for (let j = 0; j < n; j++) {
    const A = pts[j], B = pts[(j + 1) % n]; poly.push(A);
    if (WAVE_SEG.has(j)) { const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1; let nx = dy / l, ny = -dx / l; if (nx * (m[0] - cen[0]) + ny * (m[1] - cen[1]) < 0) { nx = -nx; ny = -ny; } poly.push([m[0] + nx * 0.022, m[1] + ny * 0.022]); }
  }
  const px = poly.map(([a, v]) => F.M(sg * a, v)), sm = smooth(px, true), hid = `hr-${F.id}`;
  let s = `<clipPath id="${hid}"><path d="${pth(sm)}Z"/></clipPath>` + F.look.shape(px, TCOL.hair, { seed: 5 });
  const psi = F.Y, fd = fadeK(k);
  if (fd > 0) {
    s += `<g clip-path="url(#${hid})" opacity="${fd.toFixed(2)}">`;
    for (const S of STRANDS) {
      const sh = S.share(psi); if (sh < 0.02) continue;
      const c = smooth(S.pts.map(([a, v, d]) => F.P(a, v, d)), false, 5); let tot = 0; for (let j = 1; j < c.length; j++) tot += Math.hypot(c[j][0] - c[j - 1][0], c[j][1] - c[j - 1][1]);
      const o = [c[0]]; let run = 0; for (let j = 1; j < c.length && run < tot * sh; j++) { run += Math.hypot(c[j][0] - c[j - 1][0], c[j][1] - c[j - 1][1]); o.push(c[j]); }
      s += line(o, LW.fine(k), TCOL.strand);
    }
    s += `</g>`;
  }
  return s;
}

// ---- costume on the base suit (4.3): the tie in the identity slot, the breast welt on HIS left
function slot(H) {
  const xs = H.away * (H.cY >= 0 ? 1 : -1), shade = (pts, hw0, hw1) => pts;
  void shade;
  const knot = [[-0.05, 6.23], [0.05, 6.23], [0.035, 6.14], [-0.035, 6.14]], blade = [[-0.035, 6.16], [0.035, 6.16], [0.065, 5.15], [0.065, 4.8], [0, 4.7], [-0.065, 4.8], [-0.065, 5.15]];
  const strip = (hw, h0, h1, w0, w1) => [[xs * w0 * 0.4, h0], [xs * w0, h0], [xs * w1, h1], [xs * w1 * 0.4, h1]];
  return H.poly(blade, TCOL.tie, true) + H.poly(strip(0, 6.16, 5.15, 0.035, 0.065).concat([]), TCOL.tieS, false) + H.poly(strip(0, 5.15, 4.8, 0.065, 0.065), TCOL.tieS, false) + H.poly(knot, TCOL.tie, true) + H.poly(strip(0, 6.23, 6.14, 0.05, 0.035), TCOL.tieS, false);
}
const after = (H) => H.ln([[0.32, 5.5], [0.49, 5.54]], LW.inner(H.k), COL.ink);

export const TALKER_ID = { placket: false, slot, after, hair, features, light: KEY_UL };
const base = leanSkin(TALKER_ID);
export const TALKER = { name: "talker", prop: LEAN_PROP, look: "oldcel", skin: { ...base, head: (c) => leanHead({ ...c, nod: (c.nod ?? 0) + exprVals(c.expr).nod }, TALKER_ID, KEY_UL) } };
