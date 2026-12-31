// The coin game, the new ending (v9, 25 Dec 2026): shot 26 B and C, "who lets go first?". Drawn by the creative director; called only by legend-ko-scene-b.mjs.
// ============================== USAGE ==============================
//   clasp({ m: { w, ang }, y: { w, ang }, k, open: [4] 0..1, at0, empty 0..1, light, inkW }) -> { yback, mhand, yfront }   two sisters hold each other's wrists; the arms cross at an angle, so both hands stay clear shapes.
//        w = that wrist (screen px), ang = where that hand points (deg), k = one hand's length (px).   open[i] = YUI's finger i (0 = the top one): 0 folded over Mio's cuff .. 1 flat, out to the left. at0 = where Yui's wrist was held, empty 0..1 = Mio's hand holds nothing, then stretches after her.
//        DRAW ORDER: yback, Yui's sleeve, mhand, Mio's sleeve, yfront (Yui's fingers that are still folded, on the green cloth).
//   stretch(q)   26B: the coin in front of us with only her fingertip, Mio over the table, her sister, whom the dark pulls away.   q: snap 0..1, pull 0..1, jerk, slip 0..1, u
//   letgo(q)     26C: the two hands in front, Yui behind them.   q: down, know, smile, talk, open [4], gone 0..1 (she glides back), night 0..1 (the dark takes her), empty 0..1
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
const ROOT = [-0.225, -0.078, 0.072, 0.212], LEN = [0.38, 0.45, 0.47, 0.42];      // little finger .. pointing finger (the thumb is on the + side)
// light, not another colour: the candle lies on Yui's hand, Mio's is a step darker
const SKIN = (who) => { const c = KH.skinOf(who); return who === "yui" ? { ...c, f: mix(c.f, c.l, 0.55), s: mix(c.s, c.f, 0.25), l: mix(c.l, "#fff3dc", 0.5) } : { ...c, f: mix(c.f, c.s, 0.42), s: mix(c.s, E.ink, 0.12), l: mix(c.f, c.l, 0.3) }; };
// one round finger: ink round it, shadow tone, the same form moved toward the light
const pill = (R) => { const e = R.at(0, 0), a = R.ang(0) + Math.PI, h = R.H(0); return [...R.outline(9), ...[-1.05, -0.52, 0, 0.52, 1.05].map((v) => [e[0] + Math.cos(a + v) * h, e[1] + Math.sin(a + v) * h])]; };
function lobe(R, C, iw, li, k, both = false) {
  const d = path(both ? pill(R) : R.outline(9)), id = KL.uid("fg"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${mix(C.f, C.s, 0.8)}" stroke="${E.ink}" stroke-width="${f1(iw * 2)}" stroke-linejoin="round"/><g clip-path="url(#${id})"><path d="${d}" transform="translate(${f1(li[0] * k * 0.04)} ${f1(li[1] * k * 0.04)})" fill="${C.f}"/>${strokeIn([R.at(0.35, 0.25), R.at(0.65, 0.25), R.at(0.92, 0.2)], k * 0.028, { col: C.l, a: 0.3, b: 0.4, op: 0.75 })}</g>`;
}
function palmOf(T, C, iw, li, k, wide = 1) {
  const P = [[-0.14, -0.165], [0.08, -0.18], [0.28, -0.25], [0.46, -0.3], [0.56, -0.24], [0.585, 0], [0.55, 0.23], [0.44, 0.285], [0.26, 0.26], [0.08, 0.19], [-0.14, 0.165]].map(([x, y]) => T([x, y * wide])), d = path(P), id = KL.uid("pm");
  return { id, ink: `<path d="${d}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(iw * 2)}" stroke-linejoin="round"/>`, svg: `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${mix(C.f, C.s, 0.8)}"/><g clip-path="url(#${id})"><path d="${d}" transform="translate(${f1(li[0] * k * 0.045)} ${f1(li[1] * k * 0.045)})" fill="${C.f}"/><path d="${path([[-0.2, -0.3], [0.05, -0.3], [0.09, 0], [0.04, 0.3], [-0.2, 0.3]].map(T))}" fill="${C.s}"/><path d="${path([[0.2, 0.02], [0.34, -0.12], [0.5, -0.08], [0.52, 0.08], [0.38, 0.15], [0.24, 0.13]].map(T))}" fill="${mix(C.f, C.l, 0.5)}" opacity=".4"/></g>` };
}
const armLog = (owner, a, w, k, f = (p) => p) => logArm({ owner, shoulder: f(a), elbow: f(L2(a, w, 0.5)), wrist: f(w), k: 1, headH: k * 1.2, sleeveW: k * 0.6, cuff: f(w), edge: true });
export function clasp(o) {
  const { m, y, k, light: li = [-0.25, 0.8] } = o, open = o.open ?? [0, 0, 0, 0], iw = o.inkW ?? Math.max(3.4, k * 0.0145), CM = SKIN("mio"), CY = SKIN("yui"), H = o.at0 ?? y, e = clamp(o.empty ?? 0);
  const frame = (h) => { const c = Math.cos(h.ang * D), s = Math.sin(h.ang * D); return ([x, v]) => [h.w[0] + (x * c - v * s) * k, h.w[1] + (x * s + v * c) * k]; }, TY = frame(y), TM = frame(m);
  // Yui: her palm to us, BEHIND Mio's wrist; each finger comes round its left edge to the front and lies across it. a, b = how far its two halves are folded (0 = flat): it unfolds toward us and out to the left
  const fy = ROOT.map((v, i) => { const u = clamp(open[3 - i]), a = 112 * (1 - ss(0, 0.8, u)) * D, b = (196 * (1 - ss(0.08, 1, u)) + 6) * D, l = LEN[i], fan = [-8, 1, 10, 22][i] * ss(0.25, 1, u) * D, x0 = lerp(0.555, 0.5, ss(0.4, 1, u)), up = 0.05 * Math.sin(Math.PI * u), q = (x, z) => TY([x0 + x * Math.cos(fan), v * lerp(0.98, 1.08, u) + x * Math.sin(fan) + up * z]), x1 = 0.52 * l * Math.cos(a), x2 = x1 + 0.52 * l * Math.cos(b), near = Math.sin(Math.min(a, Math.PI)) * 0.1 * Math.sin(Math.PI * clamp(u * 1.1));
    const front = x2 < 0.02; return { front, R: ribbon(front ? [q(0, 0), q(x1, 0.7), q(x2, 1)] : [q(-0.2, 0), q(0, 0), q(x1, 0.7), q(x2, 1)], (s) => k * lerp(0.081, 0.073, s) * (1 + near), { N: 16 }) }; });
  const op = clamp((open[0] + open[1]) / 2), ty = ribbon([[0.06, 0.05], [0.18, 0.2], [lerp(0.3, 0.27, op), lerp(0.24, 0.37, op)], [lerp(0.44, 0.4, op), lerp(0.24, 0.52, op)]].map(TY), (s) => k * lerp(0.105, 0.078, ss(0.2, 1, s)), { N: 16 }), py = palmOf(TY, CY, iw, li, k);
  const yback = py.ink + lobe(ty, CY, iw, li, k) + fy.filter((f) => !f.front).map((f) => lobe(f.R, CY, iw, li, k)).join("") + py.svg, yfront = fy.filter((f) => f.front).map((f) => lobe(f.R, CY, iw, li, k, true)).join("");
  // Mio: the back of her hand to us, over Yui's wrist; her fingers go over the upper edge of Yui's sleeve and round it. e = they hold nothing, then stretch after her
  const pm = palmOf(TM, CM, iw, li, k), ca = Math.cos((m.ang - H.ang) * D), sa = Math.sin((m.ang - H.ang) * D), up = [Math.sin(H.ang * D), -Math.cos(H.ang * D)];
  const G = ROOT.map((v, i) => { const r = TM([0.5, v]), g = ss(0, 1, clamp(e * 1.25 - 0.08 * i)), dn = Math.abs(sa) < 0.2 ? 0.3 : ((0.27 - ((r[0] - H.w[0]) * -up[0] + (r[1] - H.w[1]) * -up[1]) / k) / Math.abs(sa)), l = lerp(clamp(dn, 0.17, 0.3), LEN[i] * 1.02, g), an = [-22, -7, 6, 19][i] * lerp(0.35, 1, g) * D, p = (f, z) => TM([0.5 + Math.cos(an + z) * l * f, v + Math.sin(an + z) * l * f]); return ribbon([TM([0.32, v * 0.8]), r, p(0.55, 0), p(1, 0.1 * (1 - g))], (s) => k * lerp(0.082, 0.075, s), { N: 14 }); });
  const th = ribbon([TM([0.08, 0.08]), TM([0.22, 0.22]), TM([lerp(0.36, 0.37, e), lerp(0.35, 0.38, e)]), TM([lerp(0.52, 0.5, e), lerp(0.42, 0.52, e)])], (s) => k * lerp(0.11, 0.08, ss(0.2, 1, s)), { N: 16 }), mhand = pm.ink + lobe(th, CM, iw, li, k) + G.map((R) => lobe(R, CM, iw, li, k)).join("") + pm.svg;
  const lf = o.logAt ?? ((v) => v); if (o.yui !== false) logHand({ owner: "yui", wrist: lf(y.w), tip: lf(fy[2].R.at(1, 0)), pose: "hold", headH: k * 1.2, big: true, holds: "hand" }); logHand({ owner: "mio", wrist: m.w, tip: G[2].at(1, 0), pose: "hold", headH: k * 1.2, big: true, holds: "hand" });
  return { yback, mhand, yfront };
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
  const KM = 262, mx = 420 + 36 * p + sh[0], my = 1048 - 38 * p + sh[1], gap = 1 - a, kH = 172;
  const c0 = setT(KC.coinPt("COIN", KP.SPOT.yes, [lerp(0.4, 0.66, q.slip), lerp(-0.28, -0.58, q.slip)])), tip = [c0[0] + q.trem * Math.sin(t * 71), c0[1]];
  const mW = [652 + 30 * p + sh[0] - 46 * gap, 968 - 58 * p + sh[1] + 62 * gap], ma = -58, yW = [mW[0] + 0.42 * kH * Math.cos(ma * D) + 128 * gap, mW[1] + 0.42 * kH * Math.sin(ma * D) - 150 * gap];
  const cry = { name: "cry", open: 0.62, bi: 0.09, kn: 1.2, mo: 0.13 + 0.05 * p, ms: -0.7, mw: 1.15, te: 1, tear: 1, tr: 0.8 };
  const m = PP.person("mio", { x: mx, y: my, k: KM, t, yaw: 6, headYaw: 12, roll: -17 - 3 * p, lean: -30 - 5 * p, len: 2.15, expr: cry, look: [0.25, 0.1], blink: 0, tear: 1, tremble: 0.5, noArms: true });
  const KY = 277, yx = 894 + 24 * p + 34 * gap + sh[0], yy = 418 - 50 * p - 52 * gap + sh[1], y = PP.person("yui", { x: yx, y: yy, k: KY, t, yaw: -20, headYaw: -24, roll: 8 + 4 * p, lean: 14 + 5 * p, expr: { name: "beg", tear: 1 }, look: [-0.5, 0.5], blink: 0, tear: 1, tremble: 0.5, len: 1.35, noArms: true, braid: { drift: 0.55 } });
  const sR = [m.at.shoulderR[0] - 22, m.at.shoulderR[1] + 22], sY = [y.at.shoulderL[0] + 20, y.at.shoulderL[1] + 12], vY = [lerp(sY[0], yW[0], 0.52) + 26, lerp(sY[1], yW[1], 0.52) + 14], arm = (who, a, w, h0, h1, via) => (armLog(who, a, w, kH), shoulderCap)(KH.sleeve({ who, from: a, via, to: w, k: 170, h0, h1, light: [-0.3, 0.7] }).svg, a, via ?? w, h0 * 170), armM = arm("mio", sR, mW, 0.31, 0.24), armY = arm("yui", sY, yW, 0.27, 0.215, vY), G = clasp({ m: { w: mW, ang: ma }, y: { w: yW, ang: 146 }, k: kH, open: [gap, gap, gap, gap], empty: gap, light: [-0.3, 0.7] });
  const sL = m.at.shoulderL ?? [mx - 110, my + 170], A = KH.armTo({ who: "mio", tip, ang: Math.atan2(tip[1] - sL[1], tip[0] - sL[0]) / D + 4, k: 200, ky: 188, side: -1, from: [sL[0] + 10, sL[1] + 4], light: [-0.2, 0.7], press: 1, thumb: 0.4, h0: 0.33, h1: 0.26, shadow: [20, 34, 0.4], log: { hand: { holds: "coin" } } });
  // the thing in the dark behind her: skull, one hand round her arm, one over her shoulder
  const B = KK.skull({ t, fine: 0.25, x: 560 + 14 * p, y: 150 - 20 * p, k: 400, yaw: 16, pitch: 16, roll: -8, jaw: 0.3 + 0.12 * p, look: [0.5, 0.8], dark: 0.55 });
  const room = R.back + dusk(860, 420, 760, 720, 0.96) + dusk(980, 700, 520, 620, 0.9), ch = y.at.chest, held = KH.sleeveGrip({ at: [ch[0] + 60, ch[1] + 100], r: 104, ang: 64, u: 1, side: 1, t: t + 2 }).svg;
  const Z = lerp(1.0, 1.05, q.u), pic = room + (B.back ?? "") + (B.jaw ?? "") + (B.front ?? "") + dusk(620, 120, 620, 460, 0.5) + y.back + y.front + dusk(960, 1010, 330, 270, 0.98) + dusk(yx - 236, yy + 420, 150, 190, 0.95) + dusk(yx + 10, yy + 500, 300, 170, 1) + held + glow(560, 1000, 640, 560, E.pool, 0.3) + m.back + m.front + `<g transform="translate(340 0)">${set(RT.table)}</g>` + set(KC.paper("COIN", { t, claw: 1 }).svg) + glow(230, 1450, 560, 300, E.pool, 0.42) + set(KC.coin("COIN", KP.SPOT.yes, { t, wax: 0.95, cool: 1 }).svg) + G.yback + armY + G.mhand + armM + G.yfront + A.sh + shoulderCap(A.svg, [sL[0] + 10, sL[1] + 4], [tip[0], tip[1]], 0.285 * 188, 5, 0.35, 0.95) + glow(300, 1300, 620, 560, E.pool, 0.2);
  return `<g transform="${KP.push(Z, [520, 1000], q.jerk, 0)}">${pic}</g>`;
}

// ---------------------------------------------------------------- 26C
export function letgo(q) {
  const { t } = q, g = q.gone, night = q.night, li = [-0.25, 0.7], K = 350, R = KR.room("YUIFLOOR", { t, candle: q.candle, lift: 0.5, k: 0.6 }), tr = q.trem * (1 - 0.7 * q.smile), jx = tr * Math.sin(t * 61), jy = tr * 0.7 * Math.sin(t * 47 + 1);
  // the dark keeps pulling: the hands creep toward her; Mio stretches after her when they are empty
  const cr = 16 * q.creep, e = q.empty, MA = -62, yw = [418 + jx + cr * 0.5, 1330 + jy - cr], hold = [yw[0] - 0.42 * K * Math.cos(MA * D), yw[1] - 0.42 * K * Math.sin(MA * D)], mw = [hold[0] + 46 * ss(0, 1, e), hold[1] - 70 * ss(0, 1, e)];
  const Y = PP.person("yui", { x: 786, y: 610 - 0.4 * cr, k: 375, t, yaw: -12, headYaw: -14, roll: 5 - 3 * q.smile, lean: 6, len: 1.95, expr: q.expr, look: q.look, lookAbs: true, talk: q.talk, pitch: 7 * q.down - 2 * q.smile, blink: q.blink, tear: q.tear, tremble: 0.35 * (1 - q.smile), noArms: true });
  const zz = lerp(1, 0.6, g), V = [900, 620], lg = (v) => [V[0] + (v[0] - V[0]) * zz, V[1] + (v[1] - V[1]) * zz], s0 = Y.at.shoulderL, from = [s0[0] + 58, s0[1] + 4], via = [lerp(from[0], yw[0], 0.52) + 44, lerp(from[1], yw[1], 0.52) + 34], S = KH.sleeve({ who: "yui", from, via, to: yw, k: K * 0.84, h0: 0.285, h1: 0.225, light: li });
  const G = clasp({ m: { w: mw, ang: MA }, y: { w: yw, ang: 152 }, at0: { w: [mw[0] + yw[0] - hold[0], mw[1] + yw[1] - hold[1]], ang: 152 }, k: K, open: q.open, empty: e, light: li, yui: g < 1, logAt: lg });
  if (g < 1) armLog("yui", from, yw, K, lg); armLog("mio", [90, 2180], mw, K);
  const [rx, ry] = Y.at.shoulderR, c = Y.at.chest, hands = KH.sleeveGrip({ at: [rx - 4, ry + 40], r: 70, ang: 14, u: 1, side: 1, t: t + 3 }).svg + KH.sleeveGrip({ at: [c[0] + 110, c[1] + 250], r: 118, ang: 70, u: 1, side: 1, t }).svg;
  const M1 = KH.sleeve({ who: "mio", from: [90 + jx, 2180], to: mw, k: K * 0.9, light: li }).svg, away = (v) => night >= 1 ? "" : `<g transform="${KP.push(zz, V)}"${night > 0 ? ` opacity="${f1(100 * (1 - night)) / 100}"` : ""}>${v}</g>`;
  const face = Y.at.mouth, warm = glow(face[0] - 20, face[1] + 60, 300, 300, E.pool, 0.34);
  const pic = R.back + dusk(760, 620, 900, 900, 0.95) + dusk(200, 1250, 620, 620, 0.9) + glow(720, 760, 560, 560, E.pool, 0.3 * (1 - night)) + away(Y.back + Y.front + dusk(860, 1590, 700, 360, 1) + dusk(860, 1600, 700, 330, 1) + hands + warm + G.yback + shoulderCap(S.svg, from, via, 0.29 * K * 0.84, 6, 0.6, 0.6)) + dusk(760, 700, 900, 900, 0.6 * night) + G.mhand + M1 + G.yfront + glow(360, 1400, 560, 520, E.pool, 0.3);
  return `<g transform="${KP.push(lerp(1, 1.05, q.u), [520, 960])}">${pic}</g>`;
}
