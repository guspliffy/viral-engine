// Was it like this?: THE FIVE HEADS (P, 24 Dec 2026). Truth: key-i1-v2 (Shiro, Haru), key-i7-v1 (both without a face), DESIGN.md 2.
// ============================== USAGE ==============================
//   import { shiroHead, haruHead, wifeHead, oldHead, guardHead, HEADS, EXPR, blinkAt } from "./folklore/cast/np-heads.mjs";      colours come from NB.M: call NB.mood() first
//   head(o) -> { back, front, feat, at }      o = { x, y (HEAD CENTRE, px, without topknot), k (px crown to chin), yaw (+ faces screen right, 0 front, 180 from behind), pitch (+ down), roll (+ clockwise),
//             expr: name | { name, ...own numbers } | { from, to, u } (from / to may be such objects), look: [lx, ly] -1..1 on the SCREEN (left out = the expression's own look), talk 0..1 (small, open, round mouth), blink 0..1 (blinkAt(t, seed)), t, seed,
//             past: (t) => ({ x, y }) of this head (loose hair lags), wind -1..1, rim: { side: -1 | 1, col, a }, under 0..1 (lantern or coals from below), face: undefined | "none" (feat = "", smooth profile) | "noMouth" (brows, eyes, nose stay) }
//     draw: back, (body), front, feat.   front = a FINISHED SMOOTH FACE with ears and hair; feat = one <g> of brows, eyes, nose, mouth. Everything that wipes, smears or presses goes on `feat`, clipped to at.face (outline points, px)
//     at = { crown, chin, mouth, eyeL, eyeR, browL, browR (screen left / right), ear (the nearer one), neckTop, nose, nape, face: [[x, y] ...] }
//   shiroHead   k 84..640   exprs: calm frightened search (frame 0) tornOff runBack breathless tenderSmile (7) stopSmile (8a) cantSay (8b) tremble (12b) pressLips (13) shout (15) relief (16) telling (19) puzzled (19) frown sleepy (21) yes (22) shock (23: use face: "noMouth") kind tender
//   haruHead    long wet black hair, middle parting; SMOOTH by itself: feat is "" until o.real 0..1 > 0 (her own features, group opacity = real; G's haruSkin does the relief). exprs: calling wetEyes soft        o.wet 0..1 drops (default 1)      o.dry false
//   wifeHead    the SAME face, neat bun with one pin. exprs: soft smile (late) blank washed tender tooCalm lookAt calling     flat ink look: hand her feat to G's borrowed()
//   oldHead     k 100..700  exprs: warm (never moves) kind      talk moves only his lips
//   guardHead   k 100..440  exprs: friendly horror gasp breathIn run
//   Expression numbers (all heads): bi bo = inner / outer brow up, bf = brows together, by = both up, lid 0 open .. 1 shut, lo = lower lid up, er = eye size, pu = iris, lx ly = look, mo = mouth open, rd = round, mw = width, mc = corners up (- down), press, tremble, crook, fold = cheek line, wr = forehead lines, bag, wet, tear, sweat
// ===================================================================
import { makeHead, capShape, strand, blinkAt, sm, LW, fillP, lineP, inkP, shapeP, brush, stroke, taper, clipped, curve, blob, M, E, lerp, clamp, hash, mix, uid, path, D } from "./np-heads-kit.mjs";
import { hairLong } from "./np-heads-hair.mjs";
import { oldFace, oldCap, OLD_WARP } from "./np-heads-old.mjs";
export { blinkAt, sm };
const ss = (P) => (a) => { let i = 0; while (i < P.length - 2 && a > P[i + 1][0]) i++; const u = clamp((a - P[i][0]) / (P[i + 1][0] - P[i][0])), v = u * u * (3 - 2 * u); return lerp(P[i][1], P[i + 1][1], v); };
const pt3 = (c, x, v, z) => c.T(x * c.cy + z * c.sy, v, z * c.cy - x * c.sy);

// ================================================================== SHIRO, 30
const S_LINE = ss([[0, -0.285], [14, -0.31], [34, -0.335], [47, -0.29], [57, -0.15], [66, -0.06], [73, 0.075], [80, 0.05], [84, -0.09], [97, -0.11], [108, 0.0], [120, 0.16], [150, 0.25], [180, 0.265]]);
export const SHIRO_B0 = { bi: 0.15, bo: 0, bf: 0, by: 0, lid: 0.14, lo: 0.1, er: 1, lx: 0, ly: 0, mo: 0, rd: 0, mw: 1, mc: 0.12, wr: 0, bag: 0, fold: 0, wet: 0, tear: 0, press: 0, tremble: 0 };
export const SHIRO_EXPR = {
  calm: {}, kind: { mc: 0.5, lid: 0.22, lo: 0.3, bi: 0.2, fold: 0.4 }, tender: { bi: 0.5, mc: 0.4, lid: 0.3, wet: 0.4 },
  frightened: { bi: 0.85, bo: 0.15, by: 0.6, er: 1.42, lid: 0, pu: 0.86, mo: 0.42, mw: 0.95, mc: -0.5, wr: 1, sweat: 0.8 },
  search: { bi: 1.1, bo: -0.1, bf: 0.45, by: 0.25, er: 1.4, lid: 0, pu: 0.86, mo: 0.42, mw: 1.12, mc: -0.55, wr: 0.7, lx: -0.6, ly: 0.35 },
  tornOff: { bi: 0.5, bf: 0.9, er: 1.3, lid: 0.05, lo: 0.4, mo: 0.6, mw: 1.15, mc: -0.75, wr: 0.7, fold: 1, sweat: 0.8 },
  runBack: { bi: 0.9, by: 0.4, er: 1.4, lid: 0, pu: 0.85, mo: 0.5, mw: 1, mc: -0.5, wr: 1, sweat: 1 },
  breathless: { bi: 0.8, er: 1.15, lid: 0.12, mo: 0.38, rd: 0.35, mc: -0.2, wr: 0.6, sweat: 1, fold: 0.5 },
  tenderSmile: { bi: 0.55, lid: 0.36, lo: 0.35, mc: 0.75, mw: 1.06, lx: 0.45, ly: 0.75, fold: 0.6, wet: 0.35 },
  stopSmile: { bi: 0.35, bf: 0.35, lid: 0.06, er: 1.16, mc: -0.12, lx: 0.55, ly: 0.05, pu: 0.92 },
  cantSay: { bi: 1, bf: 0.4, er: 1.25, lid: 0.04, mo: 0.13, mw: 0.85, mc: -0.5, wr: 0.7, wet: 0.7, sweat: 0.6, pu: 0.9 },
  tremble: { bi: 1.05, bf: 0.5, er: 1.28, lid: 0.04, lo: 0.25, mo: 0.09, mw: 0.9, mc: -0.55, wr: 0.7, wet: 1, sweat: 0.7, tremble: 1, pu: 0.88 },
  pressLips: { bi: 0.8, bf: 0.7, er: 1.35, lid: 0, lo: 0.2, press: 1, mw: 0.85, mc: -0.3, wr: 1, wet: 0.7, sweat: 1 },
  shout: { bi: 0.6, bf: 0.5, er: 1.25, lid: 0.04, mo: 0.72, mw: 1.12, mc: -0.3, wr: 0.7, fold: 0.9, sweat: 0.7 },
  relief: { bi: 1, by: 0.25, er: 1.08, lid: 0.14, mo: 0.2, mw: 1.1, mc: 0.6, wet: 0.9, wr: 0.5, fold: 0.5 },
  telling: { bi: 0.7, bf: 0.25, er: 1.08, lid: 0.12, mo: 0.16, mc: -0.12, wr: 0.3, fold: 0.3, wet: 0.3 },
  puzzled: { bi: 0.35, bo: 0.5, bf: 0.65, lid: 0.12, er: 1.05, mc: -0.3, mw: 0.88, wr: 0.4 }, frown: { bi: -0.15, bo: 0.1, bf: 1, lid: 0.24, lo: 0.25, mc: -0.45, mw: 0.86, ly: 0.7 },
  sleepy: { bi: 0.4, lid: 0.95, lo: 0.1, mc: 0.12, mo: 0.03, er: 0.95, fold: 0.2 }, yes: { bi: 0.75, lid: 0.55, lo: 0.3, mc: 0.72, mw: 1.05, fold: 0.6, wet: 0.5 },
  shock: { bi: 1, by: 0.8, er: 1.6, lid: 0, pu: 0.74, wr: 1, wet: 0.8, sweat: 0.8, mc: -0.2 },
};
function shiroCap(c) {
  const { k, lw, T, S, lag, small, tiny, t } = c, H = capShape(c, S_LINE, 0.022), hair = M.hair, kn = pt3(c, 0, -0.49, -0.36), away = c.yaw > 100; let s = "";
  const ends = [[12, -0.31], [30, -0.335], [46, -0.3], [58, -0.15], [66, -0.05], [84, -0.09], [100, -0.1], [118, 0.13], [140, 0.22], [165, 0.25]], L = []; if (!tiny) for (const [a, v] of small ? ends.filter((_, i) => i % 2) : ends) for (const g of [-1, 1]) L.push([g * a, v, strand(c, g * a, v + 0.012, 180 * g, -0.455)]);
  let inn = ""; L.forEach(([a, v, P], i) => { if (P.length < 3) return; inn += stroke(P, lw * (i % 3 ? 0.55 : 0.9), i % 3 === 1 ? mix(M.hair, M.sheen, 0.45) : M.hairS); if (!small && i % 2 === 0 && P.length > 4) { const m = P.slice(1, 5); inn += i % 4 ? "" : stroke(m, 0.02 * k, M.sheen, 0.55); } });
  // the knot: a loose ball of three turns on a cord, ends stick out
  const kr = 0.128 * k, B = (a, r2, q = 1) => { const g = a * D; return [kn[0] + Math.cos(g) * kr * 1.18 * r2 + lag[0] * 0.06, kn[1] + Math.sin(g) * kr * 0.98 * r2 * q]; };
  const ball = [B(100, 0.98), B(140, 1.02), B(180, 1.03), B(220, 0.96), B(262, 1.04), B(300, 1.0), B(338, 1.05), B(15, 1.0), B(55, 1.03)], bunD = path(ball); let bi = ""; if (!tiny) bi = fillP(path([B(200, 0.85), B(250, 0.9), B(290, 0.8), B(270, 0.5), B(220, 0.45)]), M.sheen, 0.6) + stroke([B(150, 1), B(215, 0.55), B(300, 0.45), B(20, 0.7), B(70, 0.5)], lw * 0.8, M.hairS) + stroke([B(230, 1), B(280, 0.62), B(350, 0.95)], lw * 0.75, M.hairS) + stroke([B(100, 0.9), B(60, 0.55), B(10, 0.3), B(330, 0.1), B(250, 0.2)], lw * 0.7, M.hairS) + stroke([B(170, 0.9), B(140, 0.6), B(95, 0.62)], lw * 0.6, mix(M.hair, M.sheen, 0.4));
  let bun = shapeP(bunD, hair, lw, { in: bi }); if (!small) for (const [a, l, g] of [[215, 0.55, -14], [318, 0.45, 18], [10, 0.4, 20], [150, 0.35, -16]]) bun += taper([B(a, 0.9), B(a + g * 0.5, 1.12 + l * 0.4), B(a + g, 1 + l)], lw * 0.95, hair);
  const tie = (() => { const a = pt3(c, 0.075, -0.445, -0.285), b = pt3(c, -0.075, -0.445, -0.285); const m = S(180, -0.44, 0.03); return small ? "" : brush([[lerp(a[0], b[0], -0.35), a[1]], [m[0], (a[1] + b[1]) / 2 + 0.012 * k], [lerp(a[0], b[0], 1.35), b[1]]], [0.5 * lw, 0.045 * k, 0.5 * lw], M.sashD); })();
  s = H.P.length ? shapeP(H.P, hair, lw, { in: inn }) : "";
  let loose = ""; if (!small) { const bend = (P, w, i) => taper(P.map((p, j) => { const u = j / (P.length - 1); return [p[0] + lag[0] * 0.4 * u * u + Math.sin(t * 2.1 + i) * 0.012 * k * u, p[1] + lag[1] * 0.3 * u]; }), w); const ST = [[[52, -0.27, 0.02], [50, -0.17, 0.09], [56, -0.06, 0.1], [64, 0.02, 0.07]], [[40, -0.32, 0.03], [38, -0.24, 0.1], [44, -0.16, 0.12]], [[84, -0.09, 0.04], [80, 0.02, 0.1], [84, 0.1, 0.09]]]; ST.forEach((Q, i) => { for (const g of i === 1 ? [-1] : [-1, 1]) { const q0 = S(g * Q[0][0], Q[0][1]); if (q0.f < -0.02) continue; loose += bend(Q.map(([a, v, o]) => S(g * a, v, o).slice(0, 2)), lw * (1.1 - i * 0.15), i + g); } }); if (c.yaw < 70) loose += bend([S(6, -0.29).slice(0, 2), S(12, -0.225, 0.02).slice(0, 2), S(10, -0.16, 0.03).slice(0, 2)], lw * 0.8, 5);
    for (const a of [150, 175, -160]) { const q = S(a, 0.25); if (q.f > 0.1) loose += bend([q.slice(0, 2), S(a + 6, 0.33, -0.1).slice(0, 2), S(a + 2, 0.4, -0.12).slice(0, 2)], lw * 0.8, a); } }
  return { under: away ? "" : bun + tie, front: s, over: loose + (away ? tie + bun : ""), arc: H.arc };
}
const S_JAW = { 5: 0.99, 6: 0.98, 7: 0.965, 8: 0.95, 9: 0.93, 10: 0.915, 11: 0.92, 13: 0.92, 14: 0.93, 15: 0.985 };      // a younger, leaner jaw
const manWarp = ([u, v], i, yaw) => { const m = yaw < 100 ? lerp(0, 0.17, clamp(yaw / 88)) : 0.17, f = 1 - (1 - (S_JAW[i] ?? 1)) * (i > 12 || yaw < 50 ? 1 : 0.3); return [m + (u - m) * f, v]; };
export const shiroHead = makeHead({ who: "shiro", young: true, skin: ["skin", "skinL", "skinS"], warp: manWarp, cap: shiroCap, B0: SHIRO_B0, EXPR: SHIRO_EXPR, eye: { x: 0.155, y: 0.02, w: 0.172, h: 0.088, iris: 0.037, tilt: 0.014 }, brow: { up: 0.1, w: 0.041, arch: 0.012, end: 0.004 }, nose: { w: 0.043, y: 0.2 }, mouth: { y: 0.325, w: 0.2, lipH: 0.018, lip: 0.3 }, bag: 0,
  extra: { feat: (c) => cheekHatch(c) } });
function cheekHatch(c) { if (c.k < 170 || c.yaw > 110) return ""; const { F, lw, sk } = c, col = mix(sk[2], E.ink, 0.15); let s = ""; for (let i = 0; i < 4; i++) s += stroke([F(-0.262 + i * 0.026, 0.135 + i * 0.006), F(-0.284 + i * 0.026, 0.185 + i * 0.008)], lw * 0.5, col, 0.85); for (let i = 0; i < 3; i++) s += stroke([F(-0.3 + i * 0.018, 0.29 + i * 0.03), F(-0.262 + i * 0.02, 0.33 + i * 0.03)], lw * 0.55, col, 0.8); return s; }

// ================================================================== HARU AND THE THING THAT LOOKS LIKE HER
const JAW_W = [1, 0.985, 0.97, 0.985, 0.985, 0.985, 0.975, 0.955, 0.93, 0.9, 0.87, 0.85, 1, 0.85, 0.9, 0.955, 0.985, 0.97, 0.985];
const womanWarp = ([u, v], i, yaw) => { const m = yaw < 100 ? lerp(0, 0.17, clamp(yaw / 88)) : 0.17, f = 1 - (1 - JAW_W[i]) * (i > 12 || yaw < 50 ? 1 : 0.35); return [m + (u - m) * f, v * (i > 10 && i < 14 ? 0.985 : 1)]; };
const WOMAN = { skin: ["wskin", "wskinL", "wskinS"], warp: womanWarp, eye: { x: 0.148, y: 0.04, w: 0.172, h: 0.1, iris: 0.041, tilt: 0.02 }, brow: { up: 0.115, w: 0.019, arch: 0.016, end: 0.012 }, nose: { w: 0.038, y: 0.195 }, mouth: { y: 0.318, w: 0.142, lipH: 0.024, lip: 0.72 }, lashes: true, lash: 1.25 };
export const WIFE_B0 = { bi: 0.15, lid: 0.12, lo: 0.08, er: 1, mc: 0.12, mw: 1, mo: 0, wet: 0 };
export const WIFE_EXPR = { soft: { mc: 0.3, bi: 0.3, lid: 0.18 }, smile: { mc: 0.8, mw: 1.16, lo: 0.32, lid: 0.22, bi: 0.2 }, blank: { mc: 0, lid: 0.04, bi: 0, er: 1.04 }, washed: { mc: 0.12, lid: 0.1, bi: 0.35, bf: 0.1 }, tender: { bi: 0.55, lid: 0.32, mc: 0.38, ly: 0.35 }, tooCalm: { mc: 0.1, lid: 0.0, lo: 0, bi: 0.05, er: 1.06, pu: 0.94 }, lookAt: { mc: 0.28, lid: 0.08, lx: 0.4 },
  calling: { bi: 1.15, bf: 0.35, er: 1.3, lid: 0.02, mo: 0.6, mw: 0.95, mc: -0.3, wet: 1, tear: 0.9, pu: 0.95 }, wetEyes: { bi: 1.0, er: 1.15, lid: 0.12, wet: 1, tear: 0.7, mc: -0.35, mo: 0.06 } };
const H_LINE = ss([[0, -0.385], [10, -0.375], [26, -0.3], [44, -0.17], [58, -0.02], [68, 0.12], [76, 0.1], [84, -0.06], [96, -0.08], [108, 0.06], [122, 0.22], [180, 0.3]]);
function parting(c, H, line, to, fill = 0) {   // hair combed from the middle parting to both sides
  const { k, lw, small, tiny, S } = c; if (tiny) return ""; let s = ""; const N = small ? 4 : 8; void H; void fill;
  for (const g of [-1, 1]) for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, a1 = lerp(24, 150, u), P = strand(c, g * (i < 2 ? 3 : 0) + (i > N * 0.5 ? 180 : 0), lerp(-0.4, -0.485, Math.min(1, u * 2)), g * a1, to(a1), 7); if (P.length > 2) s += stroke(P, lw * (i % 2 ? 0.55 : 0.85), i % 3 === 1 ? mix(M.hair, M.sheen, 0.5) : M.hairS) + (small || i % 2 || P.length < 5 ? "" : stroke(P.slice(1, 5), 0.02 * k, M.sheen, 0.6)); }
  const p = [-0.375, -0.43, -0.475].map((v) => S(0, v, 0.02)).filter((q) => q.f > 0).map((q) => q.slice(0, 2)); return s + (p.length > 1 && c.yaw < 90 ? taper(p, lw * 0.6, mix(M.wskinS, M.hair, 0.6)) : ""); }
const wifeCap = (c) => {
  const { k, lw, small, tiny } = c, H = capShape(c, W_LINE, 0.045, { edge: 0.05 }), kn = pt3(c, 0, -0.36, -0.52), away = c.yaw > 92, rx = 0.2 * k, ry = 0.17 * k, B = (a, r) => [kn[0] + Math.cos(a * D) * rx * r, kn[1] + Math.sin(a * D) * ry * r];
  const bi = tiny ? "" : fillP(path([B(200, 0.86), B(245, 0.9), B(290, 0.8), B(275, 0.6), B(225, 0.62)]), M.sheen, 0.75) + stroke([B(140, 1), B(205, 0.62), B(290, 0.55), B(10, 0.7), B(60, 0.95)], lw * 0.7, M.hairS) + stroke([B(170, 0.5), B(240, 0.3), B(320, 0.3), B(30, 0.45)], lw * 0.6, M.hairS); let bun = shapeP([0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => B(a, 1)), M.hair, lw, { in: bi });
  const p0 = [kn[0] - 0.29 * k, kn[1] - 0.1 * k], p1 = [kn[0] + 0.3 * k, kn[1] + 0.02 * k], pin = brush([p0, p1], [0.045 * k, 0.03 * k], E.ink) + brush([[p0[0] + lw * 0.5, p0[1] + lw * 0.15], [p1[0] - lw * 0.5, p1[1]]], [0.024 * k, 0.012 * k], M.obiL) + shapeP(blob(p0[0], p0[1], 0.036 * k, 0.036 * k, 3, 0.05, 8), M.obi, lw * 0.7, { swell: false }); bun = away ? bun + pin : pin + bun;
  return { under: away ? "" : bun, front: H.P.length ? shapeP(H.P, M.hair, lw, { in: parting(c, H, W_LINE, (a) => W_LINE(a) - 0.01) }) : "", over: away ? bun : "", arc: H.arc, back: small ? "" : "" }; };
const W_LINE = ss([[0, -0.37], [10, -0.355], [28, -0.29], [46, -0.2], [58, -0.06], [66, 0.07], [73, 0.09], [80, -0.02], [100, -0.05], [112, 0.06], [130, 0.18], [180, 0.24]]);
const blushOf = (c) => (c.k < 130 || c.yaw > 100 ? "" : [-1, 1].map((g) => (g > 0 && c.yaw > 55 ? "" : fillP(path(blob(...c.F(g * 0.2, 0.17), 0.06 * c.k, 0.03 * c.k, 5 + g, 0.12)), M.blush, 0.28))).join(""));
export const wifeHead = makeHead({ ...WOMAN, young: true, who: "wife", cap: wifeCap, B0: WIFE_B0, EXPR: WIFE_EXPR, extra: { featUnder: blushOf } });
const haru0 = makeHead({ ...WOMAN, noGlow: true, who: "haru", cap: (c) => { const H = capShape(c, H_LINE, 0.075, { edge: 0.06 }); return hairLong(c, H, H.P.length ? shapeP(H.P, M.hair, c.lw, { in: parting(c, H, H_LINE, (a) => H_LINE(a) - 0.01) }) : ""); }, B0: WIFE_B0, EXPR: WIFE_EXPR, extra: { skin: wetSkin } });
export function haruHead(o) { const u = clamp(o.real ?? 0), h = haru0({ expr: "soft", ...o, smooth: 1 - u }); return { ...h, feat: u > 0.01 && o.face !== "none" ? `<g opacity="${Math.round(u * 100) / 100}">${h.feat}</g>` : "" }; }
function wetSkin(c) { if (c.k < 130 || c.yaw > 100) return ""; const { F, k, sk, t, o } = c, w = o.wet ?? 1; let s = ""; if (w > 0.05) for (const [u, v, l, sp] of [[0.17, -0.26, 0.07, 0.05], [-0.2, -0.05, 0.05, 0.035], [0.24, -0.08, 0.055, 0.045], [-0.1, 0.36, 0.05, 0.03]]) { const y = v + (((t * sp + hash(u * 9)) % 1) * 0.12), a = F(u, y), b = F(u + 0.004, y + l); s += stroke([a, [(a[0] + b[0]) / 2 + 0.004 * k, lerp(a[1], b[1], 0.6)], b], 0.015 * k, mix(sk[2], E.tear, 0.35), 0.9) + stroke([[a[0] - 0.004 * k, a[1]], [b[0] - 0.004 * k, b[1] - 0.006 * k]], 0.007 * k, E.white); } return s; }

// ================================================================== THE OLD MAN, 70
export const OLD_EXPR = { warm: {}, kind: { mc: 0.7, bi: 0.6 } };
export const oldHead = makeHead({ who: "old", skin: ["oskin", "oskinL", "oskinS"], warp: OLD_WARP, cap: oldCap, B0: { bi: 0.45, bo: -0.35, lid: 0.42, lo: 0.42, er: 0.95, mc: 0.95, mw: 1.12, fold: 1, wr: 0 }, EXPR: OLD_EXPR, eye: { x: 0.145, y: 0.025, w: 0.165, h: 0.082, iris: 0.034, tilt: -0.012 }, brow: { up: 0.1, w: 0.036, arch: 0.012, end: 0.026, col: "hairO" }, nose: { w: 0.062, y: 0.205 }, mouth: { y: 0.335, w: 0.215, lipH: 0.01, lip: 0.2 }, fold: 1, extra: oldFace });

// ================================================================== THE WATCHMAN, 20
const G_LINE = ss([[0, -0.27], [20, -0.285], [38, -0.3], [50, -0.22], [60, -0.1], [68, -0.03], [74, 0.09], [81, 0.06], [85, -0.07], [98, -0.08], [110, 0.04], [124, 0.19], [180, 0.27]]);
const roundWarp = ([u, v], i, yaw) => { const m = yaw < 100 ? lerp(0, 0.17, clamp(yaw / 88)) : 0.17, f = (i >= 4 && i <= 11) || (i >= 13 && i <= 16) ? [0, 0, 0, 0, 1.02, 1.05, 1.07, 1.09, 1.11, 1.13, 1.14, 1.12, 0, 1.1, 1.13, 1.07, 1.03][i] : 1, z = yaw > 50 && i < 12 ? 1 + (f - 1) * 0.12 : f; return [m + (u - m) * z, v * (i > 9 && i < 15 ? 0.965 : 1)]; };
export const GUARD_EXPR = { friendly: { mc: 0.75, mw: 1.1, bi: 0.35, by: 0.2, lo: 0.25, fold: 0.3 }, run: { bi: 0.9, by: 0.5, er: 1.4, lid: 0, pu: 0.8, mo: 0.5, mc: -0.4, sweat: 1, wr: 0.6 }, horror: { bi: 1, by: 0.9, er: 1.6, lid: 0, pu: 0.7, mo: 0.75, rd: 0.4, mc: -0.4, wr: 0.9, sweat: 1 }, gasp: { bi: 0.95, by: 0.5, er: 1.35, lid: 0, pu: 0.85, mo: 0.42, rd: 0.3, mc: -0.35, wr: 0.6, sweat: 1 }, breathIn: { bi: 0.7, by: 0.5, er: 1.28, lid: 0.02, mo: 0.4, rd: 0.55, mc: -0.1, wr: 0.3, sweat: 0.6 } };
function guardCap(c) {
  const { k, lw, small, tiny, S, lag, t } = c, H = capShape(c, G_LINE, 0.03), kn = pt3(c, 0, -0.5, -0.24), away = c.yaw > 100; let inn = "";
  if (!tiny) [[14, -0.28], [32, -0.3], [48, -0.23], [60, -0.1], [72, 0.05], [90, -0.08], [112, 0.06], [135, 0.2], [160, 0.25]].forEach(([a, v], i) => { for (const g of [-1, 1]) { const P = strand(c, g * a, v + 0.01, 180 * g, -0.47); if (P.length > 2 && !(small && i % 2)) inn += stroke(P, lw * (i % 2 ? 0.55 : 0.85), i % 3 === 1 ? mix(M.hair, M.sheen, 0.45) : M.hairS) + (small || i % 2 ? "" : stroke(P.slice(1, 4), 0.026 * k, M.sheen, 0.7)); } });
  // a short brush of hair, tied, that stands up and falls forward a little
  const f = pt3(c, 0, -0.62, -0.2), g = pt3(c, 0, -0.67, 0.0), w = 0.06 * k, dx = f[0] - kn[0], sw = lag[0] * 0.12, tuft = [[kn[0] - w * 0.8, kn[1] + 0.03 * k], [kn[0] - w * 1.25 + dx * 0.6, kn[1] - 0.09 * k], [lerp(f[0], g[0], 0.3) - w * 0.9 + sw, f[1] - 0.035 * k], [lerp(f[0], g[0], 0.75) - w * 0.1 + sw, g[1] - 0.018 * k, 1], [lerp(f[0], g[0], 0.8) + w * 0.25 + sw, g[1] + 0.03 * k, 1], [lerp(f[0], g[0], 1) + w * 0.8 + sw, g[1] + 0.05 * k, 1], [f[0] + w * 0.95 + sw * 0.6, f[1] + 0.04 * k], [kn[0] + w * 0.8, kn[1] + 0.03 * k]];
  const tail = shapeP(tuft, M.hair, lw, { in: small ? "" : stroke([tuft[0], tuft[1], tuft[2]].map((p) => [p[0] + w * 0.7, p[1] + 0.01 * k]), lw * 0.7, M.sheen) }) + brush([[kn[0] - w * 1.05, kn[1] - 0.005 * k], [kn[0], kn[1] + 0.012 * k], [kn[0] + w * 1.05, kn[1] - 0.005 * k]], [0.03 * k, 0.045 * k, 0.03 * k], E.ink) + (small ? "" : brush([[kn[0] - w * 0.85, kn[1] - 0.005 * k], [kn[0], kn[1] + 0.01 * k], [kn[0] + w * 0.85, kn[1] - 0.005 * k]], [0.014 * k, 0.026 * k, 0.014 * k], M.cord));
  let loose = ""; if (!small) for (const [a, v, b] of [[8, -0.27, 0.1], [-14, -0.28, 0.08], [70, 0.05, 0.1], [-70, 0.05, 0.1], [160, 0.26, 0.08], [-165, 0.26, 0.08]]) { const q = S(a, v); if (q.f > 0) loose += taper([q.slice(0, 2), S(a + 3, v + b * 0.5, 0.05).slice(0, 2), S(a + 1, v + b, 0.05).slice(0, 2)].map((p, i) => [p[0] + lag[0] * 0.1 * i + Math.sin(t * 2 + a) * 0.004 * k * i, p[1]]), lw * 0.9); }
  return { under: away ? "" : tail, front: H.P.length ? shapeP(H.P, M.hair, lw, { in: inn }) : "", over: loose + (away ? tail : ""), arc: H.arc };
}
export const guardHead = makeHead({ who: "guard", young: true, skin: ["yskin", "yskinL", "yskinS"], warp: roundWarp, cap: guardCap, B0: { bi: 0.15, lid: 0.08, lo: 0.1, er: 1.05, mc: 0.2, mw: 1 }, EXPR: GUARD_EXPR, eye: { x: 0.155, y: 0.045, w: 0.17, h: 0.1, iris: 0.041, tilt: 0.004 }, brow: { up: 0.115, w: 0.03, arch: 0.014, end: 0.008 }, nose: { w: 0.052, y: 0.195 }, mouth: { y: 0.318, w: 0.185, lipH: 0.018, lip: 0.4 }, extra: { featUnder: blushOf } });

export const HEADS = { shiro: shiroHead, haru: haruHead, wife: wifeHead, old: oldHead, guard: guardHead }, EXPR = { shiro: SHIRO_EXPR, haru: WIFE_EXPR, wife: WIFE_EXPR, old: OLD_EXPR, guard: GUARD_EXPR };
void LW; void lineP; void inkP; void clipped; void curve; void uid;
