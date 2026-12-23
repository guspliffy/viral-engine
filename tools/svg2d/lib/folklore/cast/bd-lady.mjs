// THE WHITE LADY of Only in the mirror (A1, 23 Dec 2026): a strangler fig that grew through a dead girl and wears her face. Truth: design/ref/monster-A2 + RESULTS.md. Her glass: bd-lady-glass.mjs.
// FIRST STAND-IN (right size and place, simple shapes); the exports, fields and numbers below stay.
// ============================== USAGE ==============================
//   import { ladyHead, ladyEye, ladyBeam, ladyBody, rootHand, flicker } from "./folklore/cast/bd-lady.mjs";     every frame: BD.resetIds(); BD.mood(...) FIRST
//   const b = ladyBody("seat", { x, y, k, t }), h = ladyHead({ ...b.at.headAt, light: 1, t });     DRAW ORDER  h.back, b.back, b.front, h.front, b.hands, then h.light (the beam, over everything it falls on)
//   ladyHead(o) -> { back, front, light, at }
//     x, y head centre px; k px per hh (crown to chin); yaw -35..35 (+ = screen right); pitch -15..15; roll any (180 = the cake lid)
//     light 0..1 the headlight eye (flicker()); beam: { to: [x, y], w (px at the end), a } or none; dark -1 | 0 | 1 which SCREEN half lies in black (default 1); gapOpen 0..1 (default .5); talk 0..1 (the roots tremble and spread, the wood never moves)
//     look [lx, ly] -1..1: ONLY the lidless eye follows; near 0..1 how much fine detail (default from k); creep = seconds of the growing roots (default t); flip: true = the direct view, headlight on OUR RIGHT
//     at = { crown, chin, mouth, eyeL, eyeR, earL, earR, neckTop, lamp: { x, y, r }, eye: { x, y, r } }
//   ladyEye({ x, y, r, light, t, near: 1, k }) -> svg      the headlight alone (shot 10: r 300..700)
//   ladyBeam({ from: [x, y], to: [x, y], w0, w1, a, light, t }) -> svg
//   ladyBody(pose, { x, y, k, t, ... }) -> { back, front, hands, arm, at: { headAt, handL, handR } }
//     seat    bent over the back seat, both root hands on the lower inside of the glass: st.edge = y px of that lower edge, handL / handR [x, y] (fingertips)
//     behind  right behind his headrest: three root fingers of each hand over its top edge: st.rest = { x0, x1, y }
//     beside  shot 31: next to him; `arm` = the root arm round his shoulders, an own layer to lie OVER him: st.him = { x, y (his head centre), k }
//   rootHand(kind, o) -> { svg, at }
//     reveal  { x, y, k, light, u 0..1 (comes out of the black), hand: [x, y], t }      creepIn { x: 0, y, k, u, t } from the picture's edge      give { from: [x, y], elbow, to: [x, y] (his wrist), k, u 0..1 (closes round it), t }
//   flicker(t, t0) -> light 0..1: 0 before t0, three stutters, steady 1 after .5 s;  flicker(t, t0, { off: true }) = the same backwards (shot 31)
// ===================================================================
import * as BD from "../../legend-bd-look.mjs";
const { M, E, clamp, lerp } = BD, D = Math.PI / 180, R1 = (v) => Math.round(v * 10) / 10;
const PAT = [[0, 1], [.05, .15], [.12, .85], [.17, .1], [.3, .65], [.36, .2], [.46, 1]];
export function flicker(t, t0 = 0, o = {}) { const u = t - t0; if (o.off) return u < 0 ? 1 : u >= .5 ? 0 : flicker(.5 - u, 0); if (u < 0) return 0; let v = 1; for (const [a, b] of PAT) if (u >= a) v = b; return v; }
const el = (x, y, a, b, f, w = 4) => `<ellipse cx="${R1(x)}" cy="${R1(y)}" rx="${R1(a)}" ry="${R1(b)}" fill="${f}" stroke="${E.ink}" stroke-width="${w}"/>`;
export const ladyBeam = ({ from, to, w0 = 40, w1 = 300, a = .3, light = 1 }) => { const dx = to[0] - from[0], dy = to[1] - from[1], l = Math.hypot(dx, dy) || 1, p = [-dy / l, dx / l], q = (c, w) => `${R1(c[0] + p[0] * w / 2)},${R1(c[1] + p[1] * w / 2)}`; return `<path d="M${q(from, w0)}L${q(to, w1)}L${q(to, -w1)}L${q(from, -w0)}Z" fill="${E.yellow}" opacity="${R1(a * light * 10) / 10}" style="mix-blend-mode:screen"/>`; };
export const ladyEye = ({ x, y, r, light = 1 }) => el(x, y, r * 1.22, r * 1.22, M.chrome) + el(x, y, r, r, BD.mix("#2a2a20", E.yellow, light));
export function ladyHead(o = {}) {
  const { x = 540, y = 960, k = 400, yaw = 0, roll = 0, light = 1, look = [0, 0], flip } = o, f = flip ? -1 : 1, s = Math.sin(roll * D), c = Math.cos(roll * D), sh = Math.sin(yaw * D) * .15;
  const P = (a, b) => { const X = (a * f + sh) * k, Y = b * k; return [x + X * c - Y * s, y + X * s + Y * c]; }, g = `<g transform="translate(${R1(x)} ${R1(y)}) rotate(${R1(roll)}) scale(${f * k} ${k}) translate(${sh * f} 0)">`, w = .02;
  const back = g + `<path d="M-.75,1 V-.3 Q-.6,-.7 0,-.72 Q.6,-.7 .75,-.3 V1Z" fill="${M.curS}" stroke="${E.ink}" stroke-width="${w}"/></g>`;
  const half = (d, col) => `<path d="${d}" fill="${col}" stroke="${E.ink}" stroke-width="${w}"/>`;
  const front = g + `<path d="M-.2,-.5H.12V.55H-.2Z" fill="${M.gap}"/>` + half("M-.14,-.45 L-.08,.24 L-.17,.42 L-.02,.6 L-.42,.2 L-.46,-.2Z", M.mask) + half("M.06,-.56 L.02,.14 L.18,.3 L.2,.4 L.42,.05 L.42,-.3 Q.35,-.54 .06,-.56Z", M.maskS) + `<ellipse cx=".245" cy="-.108" rx=".09" ry=".07" fill="${M.ball}" stroke="${E.ink}" stroke-width="${w}"/><circle cx="${.245 + look[0] * f * .04}" cy="${-.108 + look[1] * .03}" r=".02" fill="${E.ink}"/></g>` + ladyEye({ x: P(-.2825, -.056)[0], y: P(-.2825, -.056)[1], r: k * .1, light });
  const lamp = P(-.2825, -.056), eye = P(.245, -.108), el_ = flip ? eye : lamp, er = flip ? lamp : eye;
  return { back, front, light: o.beam && light > 0 ? ladyBeam({ from: lamp, w0: k * .2, light, ...o.beam, w1: o.beam.w ?? k }) : "", at: { crown: P(0, -.5), chin: P(0, .5), mouth: P(0, .34), eyeL: el_, eyeR: er, earL: P(-.5 * f, 0), earR: P(.5 * f, 0), neckTop: P(0, -.5), lamp: { x: lamp[0], y: lamp[1], r: k * .1 }, eye: { x: eye[0], y: eye[1], r: k * .08 } } };
}
const limb = (pts, w) => `<path d="M${pts.map((p) => p.map(R1).join(",")).join("L")}" fill="none" stroke="${E.ink}" stroke-width="${R1(w + 8)}" stroke-linejoin="round" stroke-linecap="round"/><path d="M${pts.map((p) => p.map(R1).join(",")).join("L")}" fill="none" stroke="${M.root}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const hand0 = (x, y, k) => [-1, 0, 1].map((i) => limb([[x + i * k * .07, y - k * .16], [x + i * k * .1, y]], k * .06)).join("");
export function ladyBody(pose = "seat", st = {}) {
  const { x = 540, y = 480, k = 400 } = st, headAt = { x, y, k, t: st.t ?? 0 }, edge = st.edge ?? y + k * .46, rest = st.rest ?? { x0: x - k * .45, x1: x + k * .45, y: y + k * .62 };
  const hl = st.handL ?? (pose === "behind" ? [rest.x0 + k * .1, rest.y + k * .1] : [x - k * .72, edge]), hr = st.handR ?? (pose === "behind" ? [rest.x1 - k * .1, rest.y + k * .1] : [x + k * .72, edge]), him = st.him ?? { x: x + k * .95, y: y + k * .1, k: k * .7 };
  const front = `<path d="M${R1(x - k)},${R1(y + k * 1.2)}Q${R1(x - k * .8)},${R1(y + k * .1)} ${x},${R1(y + k * .1)}T${R1(x + k)},${R1(y + k * 1.2)}Z" fill="${M.rootS}" stroke="${E.ink}" stroke-width="${R1(k * .02)}"/>`;
  return { back: "", front, hands: pose === "beside" ? "" : limb([[x - k * .6, y + k * .4], [hl[0], hl[1] - k * .16]], k * .14) + limb([[x + k * .6, y + k * .4], [hr[0], hr[1] - k * .16]], k * .14) + hand0(hl[0], hl[1], k) + hand0(hr[0], hr[1], k), arm: pose === "beside" ? limb([[x + k * .4, y + k * .5], [him.x, him.y + him.k * .75], [him.x + him.k * .75, him.y + him.k * .8]], k * .13) : "", at: { headAt, handL: hl, handR: hr } };
}
export function rootHand(kind = "creepIn", o = {}) {
  const { x = 0, y = 1050, k = 400, u = 1, t = 0 } = o;
  if (kind === "reveal") { const h = ladyHead({ ...o, flip: true, light: o.light ?? 1, dark: -1 }), hp = o.hand ?? [x + k * .1, y + k * .95]; return { svg: h.front + hand0(hp[0], hp[1], k), light: h.light, at: { ...h.at, hand: hp } }; }
  if (kind === "give") { const a = o.from ?? [700, 900], b = o.to ?? [440, 1120]; return { svg: limb([a, o.elbow ?? [lerp(a[0], b[0], .5), lerp(a[1], b[1], .5) + k * .1], b], k * .16), at: { tip: b, wrist: b } }; }
  return { svg: [-1, 0, 1].map((i) => limb([[x - k * .3, y + i * k * .12], [x + k * (.7 - Math.abs(i) * .12) * clamp(u), y + i * k * .16]], k * .09)).join(""), at: { tip: [x + k * .7 * clamp(u), y] } };
}
