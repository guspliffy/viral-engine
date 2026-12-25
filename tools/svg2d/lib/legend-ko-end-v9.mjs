// The coin game, the new ending (v9, 25 Dec 2026): shot 26 B and C, "who lets go first?". Drawn by the creative director; called only by legend-ko-scene-b.mjs.
// ============================== USAGE ==============================
//   grasp({ m: { w, ang }, y: { w, ang }, k, open: [4] 0..1, at0, empty 0..1, light, inkW }) -> { palm, yhand, over, at }   two sisters' hands that hold each other's wrists.
//        w = that wrist (screen px), ang = where that hand points (deg), k = one hand's length (px).   open[i] = YUI's finger i (0 = the top one): 0 round Mio's wrist .. 1 straight, off it. at0 = where Yui's wrist was held, empty 0..1 = Mio's hand holds nothing, then stretches after her.
//        DRAW ORDER: palm (Mio's), Mio's sleeve, yhand, Yui's sleeve, over (Mio's fingers and thumb round Yui's wrist).
//   stretch(q)   26B: the coin in front of us with only her fingertip, Mio over the table, her sister, whom the dark pulls away.   q: snap 0..1, pull 0..1, jerk, slip 0..1, u
//   letgo(q)     26C: the two hands in front, Yui behind them.   q: down, know, smile, talk, open [4], gone 0..1, empty 0..1
// Simple hands: palm, four round fingers, a thumb; no nails, no lines inside. Pure in (t, numbers).
// ===================================================================
import * as KL from "./legend-ko-look.mjs";
import * as KP from "./legend-ko-plan.mjs";
import * as KC from "./legend-ko-coin.mjs";
import * as KR from "./legend-ko-room.mjs";
import * as PP from "./legend-ko-people.mjs";
import * as KH from "./folklore/cast/ko-hands.mjs";
import * as KK from "./folklore/cast/kokkuri.mjs";
import { ribbon, strokeIn, path } from "./folklore/cast/ko-finger.mjs";
import { logArm, logHand } from "./limbs.mjs";
const { M, E, clamp, lerp, mix, hash } = KL, D = Math.PI / 180, f1 = (v) => Math.round(v * 10) / 10, L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, pol = (p, a, l) => [p[0] + Math.cos(a * D) * l, p[1] + Math.sin(a * D) * l];
const glow = (x, y, rx, ry, col, a) => { if (a < 0.01) return ""; const id = KL.uid("lg"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${f1(a * 100) / 100}"/><stop offset=".55" stop-color="${col}" stop-opacity="${f1(a * 42) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
// darkness, the other way round: thick in the middle, soft at the rim
const dusk = (x, y, rx, ry, a) => { if (a < 0.01) return ""; const id = KL.uid("dk"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${E.hole}" stop-opacity="${f1(a * 100) / 100}"/><stop offset=".6" stop-color="${E.hole}" stop-opacity="${f1(a * 72) / 100}"/><stop offset="1" stop-color="${E.hole}" stop-opacity="0"/></radialGradient><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#${id})"/>`; };

// ---------------------------------------------------------------- the hands
const ROOT = [-0.225, -0.078, 0.072, 0.212], LEN = [0.42, 0.47, 0.45, 0.37];
// one round finger: ink round it, shadow tone, the same form moved toward the light
function lobe(R, C, iw, li, k) {
  const d = path(R.outline(9)), id = KL.uid("fg"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${mix(C.f, C.s, 0.8)}" stroke="${E.ink}" stroke-width="${f1(iw * 2)}" stroke-linejoin="round"/><g clip-path="url(#${id})"><path d="${d}" transform="translate(${f1(li[0] * k * 0.04)} ${f1(li[1] * k * 0.04)})" fill="${C.f}"/>${strokeIn([R.at(0.35, 0.25), R.at(0.65, 0.25), R.at(0.92, 0.2)], k * 0.028, { col: C.l, a: 0.3, b: 0.4, op: 0.75 })}</g>`;
}
function palmOf(T, C, iw, li, k, wide = 1) {
  const P = [[-0.14, -0.165], [0.08, -0.18], [0.28, -0.25], [0.46, -0.3], [0.56, -0.24], [0.585, 0], [0.55, 0.23], [0.44, 0.285], [0.26, 0.26], [0.08, 0.19], [-0.14, 0.165]].map(([x, y]) => T([x, y * wide])), d = path(P), id = KL.uid("pm");
  return { id, ink: `<path d="${d}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(iw * 2)}" stroke-linejoin="round"/>`, svg: `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${mix(C.f, C.s, 0.8)}"/><g clip-path="url(#${id})"><path d="${d}" transform="translate(${f1(li[0] * k * 0.045)} ${f1(li[1] * k * 0.045)})" fill="${C.f}"/><path d="${path([[-0.2, -0.3], [0.05, -0.3], [0.09, 0], [0.04, 0.3], [-0.2, 0.3]].map(T))}" fill="${C.s}"/><path d="${path([[0.2, 0.02], [0.34, -0.12], [0.5, -0.08], [0.52, 0.08], [0.38, 0.15], [0.24, 0.13]].map(T))}" fill="${mix(C.f, C.l, 0.5)}" opacity=".4"/></g>` };
}
const armLog = (owner, a, w, k, f = (p) => p) => logArm({ owner, shoulder: f(a), elbow: f(L2(a, w, 0.5)), wrist: f(w), k: 1, headH: k * 1.2, sleeveW: k * 0.6, cuff: f(w), edge: true });
export function grasp(o) {
  const { m, y, k, light: li = [-0.25, 0.8] } = o, open = o.open ?? [0, 0, 0, 0], iw = o.inkW ?? Math.max(3.4, k * 0.0135), CM = KH.skinOf("mio"), CY = KH.skinOf("yui");
  const frame = (h, sd) => { const c = Math.cos(h.ang * D), s = Math.sin(h.ang * D); return ([x, v]) => [h.w[0] + (x * c - v * sd * s) * k, h.w[1] + (x * s + v * sd * c) * k]; };
  // Yui, the back of her hand to us: fingers lie across Mio's wrist, then each one straightens, off it, by itself
  const TY = frame(y, -1), py = palmOf(TY, CY, iw, li, k), fy = ROOT.map((v, i) => { const u = clamp(open[i]), away = Math.sin(Math.PI * u), a0 = lerp(26 + 3 * i, [-26, -9, 6, 20][i], u), b = lerp(34, 4, u), l = LEN[i] * lerp(0.72, 1.06, u) * (1 - 0.22 * away); let x = 0.5, q = v; const P = [[0.3, v * 0.8], [0.5, v]]; for (const [f, e] of [[0.5, 0.35], [0.5, 1]]) { const r = (a0 + b * e) * D; x += Math.cos(r) * l * f; q += Math.sin(r) * l * f; P.push([x, q]); } return ribbon(P.map(TY), (s) => k * lerp(0.082, 0.072, s) * (1 + 0.1 * away), { N: 18 }); });
  const op = (open[0] + open[1] + open[2] + open[3]) / 4, ty = ribbon([[0.08, 0.06], [0.22, 0.2], [0.34, lerp(0.3, 0.4, op)], [lerp(0.5, 0.46, op), lerp(0.33, 0.54, op)]].map(TY), (s) => k * lerp(0.105, 0.078, ss(0.2, 1, s)), { N: 16 });
  const yhand = py.ink + lobe(ty, CY, iw, li, k) + [3, 2, 1, 0].map((i) => lobe(fy[i], CY, iw, li, k)).join("") + py.svg;
  // Mio, her palm behind Yui's wrist; the fingers come round it from the left, the end of the thumb from the right. o.at0 = where Yui's wrist was: Mio's fingers stay there when it slides out. e (o.empty) 0..1 = they hold nothing, then stretch after her
  const TM = frame(m, 1), pm = palmOf(TM, CM, iw, li, k), H = o.at0 ?? y, e = clamp(o.empty ?? 0), edge = (s, q) => { const c = Math.cos(H.ang * D), n = Math.sin(H.ang * D); return [H.w[0] + (s * c + q * n) * k, H.w[1] + (s * n - q * c) * k]; };
  const G = [0, 1, 2, 3].map((i) => { const r = TM([0.5, ROOT[i]]), g = clamp(e * 1.25 - 0.08 * i), l = LEN[i] * lerp(0.6, 1.04, g), an = [-24, -8, 6, 20][i] * lerp(0.5, 1, g) * D, s = 0.125 * (3 - i) - 0.13, fr = (v) => TM([0.5 + Math.cos(an) * l * v, ROOT[i] + Math.sin(an) * l * v]), z = ss(0, 0.45, e); return { i, r, f: L2(edge(s, -0.24), fr(0.5), z), tip: L2(edge(s - 0.03, 0.06), fr(1), z) }; });
  const TH = [TM([0.08, 0.08]), TM([0.24, 0.22]), TM([lerp(0.4, 0.37, e), lerp(0.33, 0.38, e)]), TM([lerp(0.6, 0.5, e), lerp(0.25, 0.52, e)])], tw = (s) => k * lerp(0.11, 0.08, ss(0.2, 1, s)), whole = lobe(ribbon(TH, tw, { N: 16 }), CM, iw, li, k), fin = (q) => lobe(ribbon([L2(q.r, TM([0.3, 0]), 0.3), q.r, q.f, q.tip], () => k * 0.079, { N: 16 }), CM, iw, li, k);
  const palm = e > 0 ? "" : pm.ink + whole + G.map((q) => lobe(ribbon([L2(q.r, TM([0.3, 0]), 0.3), q.r, q.f], () => k * 0.08, { N: 12 }), CM, iw, li, k)).join("") + pm.svg;
  const over = e > 0 ? pm.ink + whole + G.map(fin).join("") + pm.svg : G.map((q) => lobe(ribbon([q.f, L2(q.f, q.tip, 0.5), q.tip], () => k * 0.078, { N: 12 }), CM, iw, li, k)).join("") + whole + `<ellipse cx="${f1(TH[0][0])}" cy="${f1(TH[0][1])}" rx="${f1(k * 0.13)}" ry="${f1(k * 0.13)}" fill="${CM.f}"/><path d="${path([[-0.2, -0.3], [0.05, -0.3], [0.09, 0], [0.04, 0.3], [-0.2, 0.3]].map(TM))}" fill="${CM.s}" clip-path="url(#${pm.id})"/>`, back = [G[0], G[1]];
  const lf = o.logAt ?? ((v) => v); if (o.yui !== false) logHand({ owner: "yui", wrist: lf(y.w), tip: lf(fy[1].at(1, 0)), pose: "hold", headH: k * 1.2, big: true, holds: "hand" }); logHand({ owner: "mio", wrist: m.w, tip: back[1].tip, pose: "hold", headH: k * 1.2, big: true, holds: "hand" });
  return { palm, yhand, over, at: { tips: fy.map((f) => f.at(1, 0)) } };
}

// a sleeve that starts at a shoulder in the picture: its square root becomes a round one (R = the root, to = where the arm goes, r = its half width)
// lo, hi 0..1 = how far its ink runs up on each side; the crown stays open, so the cloth goes on into the body
function shoulderCap(svg, R, to, r, w = 5, lo = 0.4, hi = 0.4) {
  const a = Math.atan2(to[1] - R[1], to[0] - R[0]), id = KL.uid("sc"), c = Math.cos(a), n = Math.sin(a), T = (x, y) => `${f1(R[0] + x * c - y * n)} ${f1(R[1] + x * n + y * c)}`, q = r + w * 0.5, b = 0.72 * q;
  return `<clipPath id="${id}"><path d="M${T(b, -q * 3)}L${T(3000, -q * 3)}L${T(3000, q * 3)}L${T(b, q * 3)}L${T(b, q)}C${T(-0.1 * q, q)} ${T(-0.12 * q, -q)} ${T(b, -q)}Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>${[[1, hi], [-1, lo]].map(([g, l]) => `<path pathLength="1" stroke-dasharray="${l} 2" d="M${T(b * 1.4, g * q)}C${T(0.3 * q, g * q)} ${T(0.02 * q, g * 0.6 * q)} ${T(0.01 * q, 0)}" fill="none" stroke="${E.ink}" stroke-width="${w}" stroke-linecap="round"/>`).join("")}`;
}
// ---------------------------------------------------------------- 26B
const GS = 0.66, CC = [185, 1596], setT = ([x, y]) => [CC[0] + (x - 540) * GS, CC[1] + (y - 1490) * GS];
export function stretch(q) {
  const { t } = q, a = q.snap, p = q.pull, set = (z) => `<g transform="translate(${f1(CC[0] - 540 * GS)} ${f1(CC[1] - 1490 * GS)}) scale(${GS})">${z}</g>`, sh = [q.jerk * 0.9, -q.jerk * 0.5], R = KR.room("YUIFLOOR", { t, candle: q.candle, lift: 0.5, k: 0.55 }), RT = KR.room("COIN", { t, candle: q.candle });
  // the line: coin, her arm, her shoulders, her other arm, the hands, the sister
  const KM = 262, mx = 420 + 36 * p + sh[0], my = 1048 - 38 * p + sh[1], gap = 1 - a, ang = -58, n = [Math.cos(ang * D), Math.sin(ang * D)], kH = 158;
  const c0 = setT(KC.coinPt("COIN", KP.SPOT.yes, [lerp(0.4, 0.66, q.slip), lerp(-0.28, -0.58, q.slip)])), tip = [c0[0] + q.trem * Math.sin(t * 71), c0[1]];
  const C = [734 + 38 * p + sh[0], 860 - 70 * p + sh[1]], mw = [C[0] - n[0] * 0.6 * kH - 50 * gap, C[1] - n[1] * 0.6 * kH + 74 * gap], yw = [C[0] + n[0] * 0.6 * kH - 14 + 26 * gap, C[1] + n[1] * 0.6 * kH - 8 - 40 * gap];
  const cry = { name: "cry", open: 0.62, bi: 0.09, kn: 1.2, mo: 0.13 + 0.05 * p, ms: -0.7, mw: 1.15, te: 1, tear: 1, tr: 0.8 };
  const m = PP.person("mio", { x: mx, y: my, k: KM, t, yaw: 6, headYaw: 12, roll: -17 - 3 * p, lean: -30 - 5 * p, len: 2.15, expr: cry, look: [0.25, 0.1], blink: 0, tear: 1, tremble: 0.5, noArms: true });
  const KY = 205, yx = 896 + 22 * p - 20 * gap + sh[0], yy = 488 - 58 * p + sh[1], y = PP.person("yui", { x: yx, y: yy, k: KY, t, yaw: -22, headYaw: -26, roll: 9 + 4 * p, lean: 20 + 5 * p, expr: { name: "beg", tear: 1 }, look: [-0.5, 0.5], blink: 0, tear: 1, tremble: 0.5, len: 1.35, noArms: true, braid: { drift: 0.55 } });
  const mW = mw, yW = yw, sR = [m.at.shoulderR[0] - 22, m.at.shoulderR[1] + 22], sY = [y.at.shoulderL[0] + 16, y.at.shoulderL[1] + 14], arm = (who, a, w, h0) => (armLog(who, a, w, kH), shoulderCap)(KH.sleeve({ who, from: a, to: w, k: 170, h0, h1: 0.24, light: [-0.3, 0.7] }).svg, a, w, h0 * 170), armM = arm("mio", sR, mW, 0.31), armY = arm("yui", sY, yW, 0.27), G = grasp({ m: { w: mW, ang: ang - 6 }, y: { w: yW, ang: ang + 180 - 6 }, k: kH, open: [gap, gap, gap, gap], empty: gap, light: [-0.3, 0.7] });
  const sL = m.at.shoulderL ?? [mx - 110, my + 170], A = KH.armTo({ who: "mio", tip, ang: Math.atan2(tip[1] - sL[1], tip[0] - sL[0]) / D + 4, k: 200, ky: 188, side: -1, from: [sL[0] + 10, sL[1] + 4], light: [-0.2, 0.7], press: 1, thumb: 0.4, h0: 0.33, h1: 0.26, shadow: [20, 34, 0.4], log: { hand: { holds: "coin" } } });
  // the thing in the dark behind her: skull, one hand round her arm, one over her shoulder
  const B = KK.skull({ t, fine: 0.25, x: 770 + 10 * p, y: 220 - 30 * p, k: 420, yaw: -14, pitch: 16, roll: 6, jaw: 0.3 + 0.12 * p, look: [-0.35, 0.9], dark: 0.35 });
  const room = R.back + dusk(860, 420, 760, 720, 0.96) + dusk(980, 700, 520, 620, 0.9), ch = y.at.chest, held = KH.sleeveGrip({ at: [ch[0] + 34, ch[1] + 84], r: 104, ang: 64, u: 1, side: 1, t: t + 2 }).svg;
  const Z = lerp(1.0, 1.05, q.u), pic = room + (B.back ?? "") + (B.jaw ?? "") + (B.front ?? "") + dusk(900, 300, 420, 330, 0.35) + y.back + y.front + dusk(960, 1010, 330, 270, 0.98) + held + glow(560, 1000, 640, 560, E.pool, 0.3) + m.back + m.front + `<g transform="translate(340 0)">${set(RT.table)}</g>` + set(KC.paper("COIN", { t, claw: 1 }).svg) + glow(230, 1450, 560, 300, E.pool, 0.42) + set(KC.coin("COIN", KP.SPOT.yes, { t, wax: 0.95, cool: 1 }).svg) + G.palm + (gap > 0 ? "" : armM) + G.yhand + armY + G.over + (gap > 0 ? armM : "") + A.sh + shoulderCap(A.svg, [sL[0] + 10, sL[1] + 4], [tip[0], tip[1]], 0.285 * 188, 5, 0.35, 0.95) + glow(300, 1300, 620, 560, E.pool, 0.2);
  return `<g transform="${KP.push(Z, [520, 1000], q.jerk, 0)}">${pic}</g>`;
}

// ---------------------------------------------------------------- 26C
export function letgo(q) {
  const { t } = q, g = q.gone, li = [-0.25, 0.7], K = 330, R = KR.room("YUIFLOOR", { t, candle: q.candle, lift: 0.5, k: 0.6 }), tr = q.trem * (1 - 0.7 * q.smile), jx = tr * Math.sin(t * 61), jy = tr * 0.7 * Math.sin(t * 47 + 1);
  // the dark keeps pulling: the hands creep away from us; Mio pulls back when the fingers open
  const op = (q.open[0] + q.open[1] + q.open[2] + q.open[3]) / 4, cr = 16 * q.creep, yw = [474 + jx + cr * 0.5, 1262 + jy - cr], e = q.empty, mw = [346 + jx + cr * 0.5 - 6 * op + 40 * ss(0, 1, e), 1632 + jy - cr + 16 * op - 74 * ss(0, 1, e)];
  const Y = PP.person("yui", { x: 676, y: 660 - 0.4 * cr, k: 385, t, yaw: -7, headYaw: -10, roll: 5 - 3 * q.smile, lean: 5, len: 1.95, expr: q.expr, look: q.look, lookAbs: true, talk: q.talk, pitch: 7 * q.down - 2 * q.smile, blink: q.blink, tear: q.tear, tremble: 0.35 * (1 - q.smile), noArms: true });
  const zz = lerp(1, 0.52, g), lg = (v) => [880 + (v[0] - 880) * zz, 560 + (v[1] - 560) * zz];
  const s0 = Y.at.shoulderL, from = [s0[0] + 26, s0[1] + 6], S = KH.sleeve({ who: "yui", from, to: yw, k: K * 0.95, h0: 0.33, light: li }), G = grasp({ m: { w: mw, ang: -73 }, y: { w: yw, ang: 109 }, at0: { w: [mw[0] + 130, mw[1] - 370], ang: 109 }, k: K, open: q.open, empty: e, light: li, yui: g < 1, logAt: lg });
  if (g < 1) armLog("yui", from, yw, K, lg); armLog("mio", [210, 2180], mw, K);
  const [rx, ry] = Y.at.shoulderR, c = Y.at.chest, hands = KH.sleeveGrip({ at: [rx - 4, ry + 40], r: 70, ang: 14, u: 1, side: 1, t: t + 3 }).svg + KH.sleeveGrip({ at: [c[0] + 96, c[1] + 262], r: 118, ang: 70, u: 1, side: 1, t }).svg;
  const M1 = KH.sleeve({ who: "mio", from: [210 + jx, 2180], to: mw, k: K * 0.95, light: li }).svg, z = zz, V = [880, 560], away = (v, soft = "") => `<g transform="${KP.push(z, V)}"${night > 0 ? ` opacity="${f1(100 * (1 - night)) / 100}"` : ""}>${v}${soft}</g>`, night = ss(0.25, 1, g);
  const face = Y.at.mouth, warm = glow(face[0] - 20, face[1] + 60, 300, 300, E.pool, 0.34 * (1 - 0.8 * night)), dark = (a) => dusk(700, 760, 900, 1000, a);
  const pic = R.back + dusk(760, 620, 900, 900, 0.95) + glow(640, 760, 560, 560, E.pool, 0.3 * (1 - night)) + away(Y.back + Y.front + dusk(820, 1590, 700, 330, 1) + dusk(820, 1600, 700, 300, 1) + hands + warm) + dark(night) + G.palm + (e > 0 ? "" : M1) + (g < 1 ? away(G.yhand + shoulderCap(S.svg, from, yw, 0.335 * K * 0.95, 7, 0.75, 0.75)) : "") + G.over + (e > 0 ? M1 : "") + glow(380, 1420, 560, 520, E.pool, 0.3);
  return `<g transform="${KP.push(lerp(1, 1.05, q.u), [520, 960])}">${pic}</g>`;
}
