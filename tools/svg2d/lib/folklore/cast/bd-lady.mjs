// THE WHITE LADY of Only in the mirror (A1, 23 Dec 2026): a strangler fig that grew through a dead girl and wears her face. Truth: design/ref/monster-A2 + RESULTS.md. Her glass: bd-lady-glass.mjs.
// Parts: bd-lady-roots.mjs (how a root is painted), bd-lady-face.mjs (mask, gap, eyes, mouth), bd-lady-body.mjs (arms, hands, trunk). Scenes import only this file and bd-lady-glass.mjs.
// ============================== USAGE ==============================
//   import { ladyHead, ladyEye, ladyBeam, ladyBody, rootHand, flicker } from "./folklore/cast/bd-lady.mjs";     every frame: BD.resetIds(); BD.mood(...) FIRST
//   const b = ladyBody("seat", { x, y, k, t }), h = ladyHead({ ...b.at.headAt, light: 1, t });     DRAW ORDER  h.back, b.back, b.front, h.front, b.hands, then h.light (the beam, over everything it falls on)
//   ladyHead(o) -> { back, front, light, at, lampSvg (the headlight alone, to lift it out of a darkened glass) }
//     x, y head centre px; k px per hh (crown to chin); yaw -35..35 (+ = screen right); pitch -15..15; roll any (180 = the cake lid)
//     light 0..1 the headlight eye (flicker()); beam: { to: [x, y], w (px at the end), a } or none; dark -1 | 0 | 1 which SCREEN half lies in black (default 1); gapOpen 0..1 (default .5); talk 0..1 (the roots tremble and spread, the wood never moves)
//     look [lx, ly] -1..1: ONLY the lidless eye follows; near 0..1 how much fine detail (default from k: k < 260 small, > 620 all); cull: { x0, y0, x1, y1 } = roots wholly outside are left out (ladyGlass sets it); trunk: false = no trunk above her; creep = seconds of the growing roots (default t); flip: true = the direct view, headlight on OUR RIGHT
//     at = { crown, chin, mouth, eyeL, eyeR, earL, earR, neckTop, lamp: { x, y, r }, eye: { x, y, r } }
//   ladyEye({ x, y, r, light, t, near: 1, k }) -> svg      the headlight alone (shot 10: r 300..700)
//   ladyBeam({ from: [x, y], to: [x, y], w0, w1, a, light, t, rain: 9 (streaks), end: .12 (how strong it still is at `to`) }) -> svg
//   ladyBody(pose, { x, y, k, t, ... }) -> { back, front, hands, arm, at: { headAt, handL, handR } }
//     seat    bent over the back seat, both root hands on the lower inside of the glass: st.edge = y px of that lower edge, handL / handR [x, y] (fingertips)
//     behind  right behind his headrest: three root fingers of each hand over its top edge: st.rest = { x0, x1, y }
//     beside  shot 31: next to him; `arm` = the root arm round his shoulders, an own layer to lie OVER him: st.him = { x, y (his head centre), k }
//   rootHand(kind, o) -> { svg, at }
//     reveal  { x, y, k, light, u 0..1 (comes out of the black), hand: [x, y], t }      creepIn { x: 0, y, k, u, t } from the picture's edge      give { from: [x, y], elbow, to: [x, y] (his wrist), k, u 0..1 (closes round it), t }
//   flicker(t, t0) -> light 0..1: 0 before t0, three stutters, steady 1 after .5 s;  flicker(t, t0, { off: true }) = the same backwards (shot 31)
// ===================================================================
import * as BD from "../../legend-bd-look.mjs";
import * as F from "./bd-lady-face.mjs";
import { strand, tie, lay, setCull, cr, poly, feel, creepAt } from "./bd-lady-roots.mjs";
import { chain } from "../stock/life.mjs";
import { logHead } from "../../limbs.mjs";
export { ladyBody, rootHand } from "./bd-lady-body.mjs";
const { M, E, clamp, lerp, hash, mix, uid } = BD, R1 = (v) => Math.round(v * 10) / 10;
const PAT = [[0, 1], [.05, .15], [.12, .85], [.17, .1], [.3, .65], [.36, .2], [.46, 1]];
export function flicker(t, t0 = 0, o = {}) { const u = t - t0; if (o.off) return u < 0 ? 1 : u >= .5 ? 0 : flicker(.5 - u, 0); if (u < 0) return 0; let v = 1; for (const [a, b] of PAT) if (u >= a) v = b; return v; }
// the beam: hand-cut, three tones, a soft outer edge of light and a hot heart; rain falls through it
export function ladyBeam({ from, to, w0 = 40, w1 = 300, a = .3, light = 1, t = 0, rain = 9, end = .12 }) {
  if (light <= 0) return ""; const dx = to[0] - from[0], dy = to[1] - from[1], l = Math.hypot(dx, dy) || 1, d = [dx / l, dy / l], p = [-d[1], d[0]], at = (s, v) => [from[0] + dx * s + p[0] * v * lerp(w0, w1, s) / 2, from[1] + dy * s + p[1] * v * lerp(w0, w1, s) / 2];
  const cone = (v0, v1, e, sd) => cr([at(0, v0 * .9), at(.33, v0 * (1 + .03 * hash(sd))), at(.7, v0 * (1 - .02 * hash(sd + 1))), at(e, v0), at(e + .035, lerp(v0, v1, .3)), at(e + .03, lerp(v0, v1, .7)), at(e, v1), at(.7, v1 * (1 - .03 * hash(sd + 2))), at(.33, v1 * (1 + .03 * hash(sd + 3))), at(0, v1 * .9)], true, .5), A = a * light, op = (v) => Math.round(v * 100) / 100;
  const gid = uid("bm"); let s = `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${R1(from[0])}" y1="${R1(from[1])}" x2="${R1(to[0])}" y2="${R1(to[1])}"><stop offset="0" stop-color="${E.yellowL}"/><stop offset=".25" stop-color="${E.yellow}" stop-opacity=".9"/><stop offset=".7" stop-color="${E.yellow}" stop-opacity=".6"/><stop offset="1" stop-color="${E.yellow}" stop-opacity="${end}"/></linearGradient><g style="mix-blend-mode:screen"><path d="${cone(-1, 1, 1, 1)}" fill="url(#${gid})" opacity="${op(A * .8)}"/><path d="${cone(-.74, .7, .97, 5)}" fill="url(#${gid})" opacity="${op(A * .45)}"/><path d="${cone(-.36, .3, .9, 9)}" fill="url(#${gid})" opacity="${op(A * .35)}"/></g>`, r = "";
  for (let i = 0; i < rain; i++) { const c = 1.6 + hash(i * 3) * 1.2, u = (t * c + hash(i * 7.3)) % 1, q = at(.12 + .82 * hash(i * 5.1), -.8 + 1.6 * u), L = Math.max(10, w1 * .06) * (.6 + .8 * hash(i + 2)); r += `M${R1(q[0])},${R1(q[1])}l${R1(-L * .28)},${R1(L)}`; }
  return s + (r ? `<path d="${r}" stroke="${E.yellowL}" stroke-width="${R1(Math.max(1.4, w1 * .006))}" stroke-linecap="round" opacity="${op(.55 * light)}" fill="none"/>` : "");
}
// ---- the roots round the face. Air roots hang straight down, thick to thin; a knot of old fig wood sits on the crown and grips the mask. No parting, no hair.
const hang = (x, y, len, t, sd, sway) => { const c = chain(t, { root: () => [x, y], aim: () => 90 + (hash(sd * 1.7) - .5) * 5, len: [len * .34, len * .36, len * .3], wave: { amp: sway, hz: .11 + .05 * hash(sd), phase: sd * 1.9 }, late: 0 }); return c.map((p, i) => [p.x + (i && i < 3 ? (hash(sd * 3.3 + i) - .5) * len * .05 : 0), p.y]); };
function curtain(pj, o) {
  const { t, lod, dark, cull } = o, k4 = pj.k4, u = (v) => v * k4, down = -Math.cos(pj.roll * Math.PI / 180) < .5, back = [], side = [], fringe = [], extra = [];
  const seen = (P) => !cull || P.some(([x, y], i) => { const q = P[Math.min(P.length - 1, i + 1)]; return [0, .5].some((v) => { const a = lerp(x, q[0], v), b = lerp(y, q[1], v); return a > cull.x0 - u(30) && a < cull.x1 + u(30) && b > cull.y0 - u(30) && b < cull.y1 + u(30); }); });
  const H = (px, py, len, z, sd, sway = 1.6) => hang(px, py, len, t, sd, sway).map(([x, y]) => pj.Ad(x, y, z)), put = (L, P, s) => { if (seen(P)) L.push(strand(P, s)); }, dk = (px) => (dark === 2 || (dark === 1 && px > 381) || (dark === -1 && px < 381));
  const nb = lod > 1 ? 20 : lod > 0 ? 15 : 10, L = o.len ?? 1;
  for (let i = 0; i < nb; i++) { const x = lerp(118, 644, (i + .5) / nb) + 14 * (hash(i * 3) - .5), e = Math.abs(x - 381) / 263, y = 232 + 150 * e * e, len = (lerp(620, 820, hash(i * 5.3)) - 90 * e) * L; put(back, H(x, y, len, -.22, i + 200, 1.2), { thin: 1, w0: u(30 + 16 * hash(i)), w1: u(5), g: creepAt(t, i + 200, .93, 1, .12), n: lod > 1 ? 12 : 7, seed: i + 200, knots: 3, ik: u(2.4), tone: "curFar", L: pj.light, hi: false }); }
  // they leave the trunk above, cross each other over the crown and then hang: a root that ends left may start right
  for (const S of [-1, 1]) {
    const n = lod > 0 ? 13 : 7;
    for (let i = 0; i < n; i++) {
      const v = (i + .5) / n, sd = i + (S > 0 ? 300 : 340), px = 381 + S * (lerp(292, 192, v) + 14 * (hash(i * 7 + S) - .5)), fat = i % 3 === 1, w = fat ? 24 + 10 * hash(i + S) : 9 + 9 * hash(i * 2 + S), len = (fat ? 560 : 330 + 330 * hash(i * 3.7 + S)) * L * (i === 0 ? .66 : 1), z = -.14 + .12 * v, y1 = lerp(430, 330, v) + 30 * hash(sd), cross = hash(sd * 2.3) > .6 ? -1 : 1, x0 = 430 + S * cross * (14 + 60 * hash(sd * 1.3)), top = 96 + 60 * hash(sd * 4.1), h = hang(px, y1, len, t, sd, fat ? 1 : 2.1).map(([a, b], j) => [a + S * j * len * .035 * (1 - v) + (j % 2 ? 1 : -1) * (hash(sd + j * 3) * 13), b]);
      const up = [[x0, top], [lerp(x0, px, .42) + 12 * (hash(sd + 1) - .5), lerp(top, y1, .3)], [lerp(x0, px, .84), lerp(top, y1, .6)]], P = up.concat(h).map(([x, y]) => pj.Ad(x, y, z)), rim = i < 2 || i === 4;
      put(side, P, { thin: lod < 2 || !fat, w0: u(w * 1.15), w1: u(1.6), pow: .9, g: creepAt(t, sd, .88, 1, .14), n: lod > 1 ? 20 : lod > 0 ? 12 : 9, seed: sd, knots: fat ? 6 : 4, ik: u(2.1), tone: fat ? (i % 2 ? "bark" : "barkD") : i % 4 === 2 ? "barkD" : "cur", L: pj.light, grain: fat ? lod : 0, rim: rim ? { side: S * pj.f, w: u(3), a: .55 } : null });
      if (lod > 0 && i % (lod > 1 ? 2 : 3) === 0) { const a = h[1], sg = hash(sd) > .5 ? 1 : -1, l = 90 + 70 * hash(sd + 3); put(side, [a, [a[0] + sg * 13, a[1] + l * .3], [a[0] + sg * 17, a[1] + l * .65], [a[0] + sg * 12, a[1] + l]].map(([x, y]) => pj.Ad(x, y, z)), { thin: 1, w0: u(w * .45), w1: u(1), g: creepAt(t, sd + 7, .7, 1, .18), n: 7, seed: sd + 9, ik: u(1.7), tone: "cur", hi: false, L: pj.light }); }
    }
  }
  // old roots knit over the crown, crosswise: no parting
  const K = [[[520, 130], [408, 196], [300, 236], [236, 300], [202, 372], [184, 450]], [[330, 150], [430, 214], [520, 262], [560, 330], [578, 420]], [[226, 296], [296, 290], [352, 262], [420, 276], [486, 268], [560, 312]], [[400, 120], [352, 190], [376, 246], [342, 296], [350, 340]], [[470, 130], [430, 200], [452, 256], [414, 296], [416, 346]], [[270, 226], [330, 250], [400, 232], [470, 246], [540, 230]]];
  K.slice(0, lod > 0 ? 6 : 4).forEach((p, i) => { const P = p.map(([x, y]) => pj.Ad(x, y, .12)); put(fringe, P, { thin: lod < 2, w0: u([40, 36, 22, 24, 20, 15][i]), w1: u([9, 9, 11, 4, 4, 7][i]), n: lod > 1 ? 16 : 10, seed: i + 400, knots: 5, ik: u(2.6), tone: i % 2 ? "bark" : "barkD", grain: lod > 1 ? 4 : lod > 0 && i < 3 ? 2 : 0, L: pj.light }); });
  // roots that came down over the wood and hold it
  const G = [[[286, 270], [262, 326], [254, 386], [226, 438], [204, 500]], [[262, 326], [268, 384], [276, 440]], [[336, 296], [306, 352], [316, 402], [300, 446]], [[462, 280], [474, 332], [472, 372], [486, 410]], [[500, 292], [520, 352], [544, 412], [560, 500], [556, 590], [566, 690]], [[520, 352], [510, 392], [522, 426]]];
  G.forEach((p, i) => put(fringe, feel(p.map(([x, y]) => pj.Ad(x, y, F.zf(F.T(x, y)[0]) + .05)), t, i + 440, u(2)), { w0: u([17, 9, 11, 13, 19, 8][i]), w1: u([4, 1.6, 1.8, 2, 4, 1.6][i]), g: creepAt(t, i + 440, .88, 1, .2), n: 10, seed: i + 440, knots: 3, ik: u(2.1), tone: i % 2 ? "cur" : "barkD", L: pj.light, grain: lod > 1 ? 2 : 0 }));
  // the true small things: drops that hang at a tip, one dead leaf caught in the roots
  let small = ""; if (lod > 0) { for (const i of [2, 5, 9]) { const q = side[i]; if (!q || q.tip[1] > 1e6) continue; const [x, y] = q.tip, r = u(5); small += `<path d="${cr([[x, y - r * 1.6], [x + r * .8, y + r * .5], [x, y + r * 1.4], [x - r * .8, y + r * .5]])}" fill="${E.drop}" stroke="${E.ink}" stroke-width="${R1(u(1.4))}"/>`; }
    const lf = (a, b) => pj.Ad(590 + a * .82 + b * .4, 560 + b - a * .3, .02), O = [[0, -34], [15, -14], [17, 8], [7, 26], [0, 46], [-8, 24], [-16, 6], [-13, -16]].map(([a, b]) => lf(a, b)); small += `<path d="${cr(O)}" fill="${M.leaf}" stroke="${E.ink}" stroke-width="${R1(u(3))}"/><path d="${cr([[0, -34], [15, -14], [17, 8], [7, 26], [0, 46], [3, 10]].map(([a, b]) => lf(a, b)))}" fill="${M.leafS}"/><path d="${cr([[0, -30], [2, 5], [0, 42]].map(([a, b]) => lf(a, b)), false)}${cr([[1, -8], [10, -14]].map(([a, b]) => lf(a, b)), false)}${cr([[1, 6], [-10, 0]].map(([a, b]) => lf(a, b)), false)}" fill="none" stroke="${E.ink}" stroke-width="${R1(u(1.4))}"/>`; }
  const mass = cr([[250, 236], [320, 200], [440, 196], [530, 230], [600, 310], [628, 460], [630, 640], [606, 800], [588, 700], [560, 900], [532, 760], [490, 960], [452, 800], [400, 990], [352, 820], [300, 960], [262, 790], [222, 930], [190, 720], [160, 830], [134, 640], [134, 470], [170, 320]].map(([x, y]) => pj.Ad(x, y > 640 ? 640 + (y - 640) * .4 * L : y, -.2)), true, .3);
  return { back: `<path d="${mass}" fill="${mix(M.curS, M.gap, .45)}"/>` + lay(back), side: lay(side) + small, fringe: lay(fringe, { shadow: [u(3), u(7), .4] }) };
}
// the neck: a twisted trunk that comes from above, behind her
function trunk(pj, o) {
  const { t, lod, cull } = o, u = (v) => v * pj.k4, T = [[[330, -260], [420, -120], [470, 0], [380, 90], [300, 160], [226, 262]], [[560, -260], [470, -120], [380, 0], [420, 110], [500, 180], [570, 290]], [[420, -260], [540, -130], [540, 0], [450, 80], [380, 160], [330, 260]], [[480, -260], [380, -130], [360, -10], [470, 90], [560, 190], [612, 330]], [[600, -260], [560, -120], [500, 0], [520, 100], [470, 200], [420, 280]]];
  const P = T.map((p) => p.map(([x, y]) => pj.Ad(x, y, -.16))); if (cull && !P.some((p) => p.some(([x, y]) => x > cull.x0 && x < cull.x1 && y > cull.y0 - u(20) && y < cull.y1 + u(20)))) return "";
  const side = [[[330, 60], [230, 20], [130, 40], [60, 10], [-40, 40]], [[540, 40], [640, 70], [730, 30], [820, 50]]].map((p, i) => strand(feel(p.map(([x, y]) => pj.Ad(x, y, -.2)), t, i + 480, u(6)), { w0: u(38), w1: u(8), n: 12, seed: i + 480, knots: 4, ik: u(2.6), tone: "barkD", L: pj.light, rim: { side: -1, w: u(3), a: .4 } }));
  return lay(side) + lay(P.map((p, i) => strand(p, { w0: u(74), w1: u(48), n: lod > 0 ? 16 : 10, seed: i + 460, knots: 5, ik: u(3), tone: i % 2 ? "barkD" : "bark", grain: lod > 0 ? 4 : 1, L: pj.light, rim: i === 0 || i === 3 ? { side: (i ? 1 : -1) * pj.f, w: u(5), a: .75 } : null })));
}
export function ladyHead(o = {}) {
  const { k = 400, roll = 0, light = 1, look = [0, 0], flip, talk = 0, t = 0, cull } = o, near = o.near ?? 0, lod = Math.max(k < 260 ? 0 : k <= 620 ? 1 : 2, near > .66 ? 2 : near > .33 ? 1 : 0), tc = o.creep ?? t, f = flip ? -1 : 1;
  const pj = F.projector({ ...o, k, roll }), dkS = o.dark ?? 1, dark = dkS === 2 ? 2 : dkS * f; setCull(cull); const c = curtain(pj, { t: tc, lod, dark, cull, len: o.hangLen }), tr = o.trunk === false ? "" : trunk(pj, { t: tc, lod, cull }), dkL = dark === 2 || dark === -1 ? 1 : 0, dkR = dark === 2 || dark === 1 ? 1 : 0;
  const LX = 267, LY = 541, LR = 47, q = (a, b) => pj.A(LX + a * LR, LY + b * LR), lamp = pj.A(LX, LY), eye = pj.A(479, 492), r = LR * pj.k4;
  setCull(cull); const lampSvg = F.lampEye(q, r, { light, lod, t }), front = F.gapHole(pj) + F.gapRoots(pj, { t: tc, talk, lod, light }) + F.maskHalf(pj, "L", { light, dark: dkL, lod }) + F.maskHalf(pj, "R", { light, dark: dkR, lod }) + lampSvg + F.lidEye(pj, { look, lod, dim: dkR ? .28 : 0, t }) + F.mouthRoots(pj, { t: tc, talk, lod }) + c.side + c.fringe; setCull();
  logHead({ owner: "lady", head: pj.P(0, 0, 0), rot: roll, headH: k, headW: k * .8, k: 1, jaw: pj.P(0, .5, 0), hidden: true });
  const beam = o.beam && light > 0 ? ladyBeam({ from: lamp, w0: r * 1.7, light, t, ...o.beam, w1: o.beam.w ?? k }) : "", L = f > 0 ? [lamp, eye] : [eye, lamp];
  return { back: tr + c.back, front, light: beam, lampSvg, at: { crown: pj.P(0, -.5), chin: pj.P(0, .5), mouth: pj.A(376, 720), eyeL: L[0], eyeR: L[1], earL: pj.P(-.45 * f, 0), earR: pj.P(.45 * f, 0), neckTop: pj.P(0, -.5, -.2), lamp: { x: lamp[0], y: lamp[1], r }, eye: { x: eye[0], y: eye[1], r: pj.k4 * 38 } } };
}
// ---- shot 10: the headlight alone. Bone wood round it with its cracks, the torn edge and the black gap at the right, everything on the glass down to the dust
export function ladyEye(o = {}) {
  const { x, y, r, light = 1, t = 0, near = 1, surround = true } = o, q = (a, b) => [x + a * r, y + b * r], P = (L, ten) => cr(L.map(([a, b]) => q(a, b)), true, ten), f = (d, c, a = 1) => `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${a}"` : ""}/>`, ln = (d, c, w, a = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${a}"` : ""}/>`, lw = r * .03;
  const wd = mix(M.mask, M.chrome, .3), ws = mix(M.maskS, M.chromeS, .3), wl = mix(mix(M.maskL, M.maskS, .35), E.yellowL, .4 * light), dk = mix(M.maskD, M.chromeS, .12), base = mix(mix(wd, ws, .85), E.yellow, .14 * light); let s = "";
  if (surround) {
    s += f(P([[-3.2, -3.2], [3.2, -3.2], [3.2, 3.2], [-3.2, 3.2]], 0), base) + f(P([[-3.2, -3], [-1.9, -2.6], [-1.72, -1], [-1.8, .4], [-1.5, 1.6], [-1.1, 3], [-3.2, 3]]), ws) + f(P([[-1.45, -.6], [-1, -1.35], [0, -1.62], [1, -1.4], [1.5, -.6], [1.62, .4], [1.2, 1.3], [.2, 1.72], [-.9, 1.42], [-1.55, .5]]), mix(ws, dk, .4), .85) + f(P([[-.9, 1.5], [.2, 1.85], [1.1, 1.5], [1.5, 1.7], [1.2, 3], [-.8, 3]]), E.yellowL, R1(.4 * light)) + f(P([[1.1, -3], [1.7, -3], [1.62, -1.6], [1.5, -1.3], [1.2, -1.7]]), wl, .8);
    let g = "", g2 = ""; for (let i = 0; i < 30; i++) { const a = lerp(-2.6, 2.1, i / 29) + .06 * (hash(i * 3) - .5), pts = Array.from({ length: 11 }, (_, j) => { const b = lerp(-2.6, 2.6, j / 10), m = Math.exp(-((b / 1.35) ** 2)), sg = a < 0 ? -1 : 1, w = Math.max(0, 1 - Math.abs(a) / 2.6); return q(a + sg * m * 1.5 * w + .03 * (hash(i + j * 7) - .5), b); }); if (i % 4) g += cr(pts, false); else g2 += cr(pts, false); } s += ln(g, mix(ws, dk, .3), r * .012, .7) + ln(g2, dk, r * .02, .7);
    const ck = (pts, w, sd) => strand(pts.map(([a, b]) => q(a, b)), { w0: w * r, w1: .008 * r, n: 12, seed: sd, knots: 4, ik: 0, cull: false, hi: false }).body, C = ck([[-.2, -3], [-.1, -2.3], [-.32, -1.9], [-.16, -1.5], [-.24, -1.2]], .09, 3) + ck([[-.32, -1.9], [-.8, -1.75], [-1.1, -1.9]], .05, 4) + ck([[-.1, 1.25], [-.2, 1.6], [-.05, 1.95], [-.22, 2.4], [.1, 3]], .16, 5) + ck([[-1.3, .7], [-1.7, 1], [-1.6, 1.4], [-2, 2]], .06, 6); s += `<path transform="translate(${R1(r * .025)} ${R1(r * .02)})" d="${C}" fill="${wl}"/>` + f(C, E.ink);
    s += f(P([[-3.2, -3.2], [1.6, -3.2], [1.4, -1.9], [0, -1.75], [-1.3, -1.45], [-1.8, -.4], [-1.75, .8], [-2.1, 3.2], [-3.2, 3.2]]), M.gap, .42);
    const edge = [[1.6, -3], [1.68, -2.2], [1.54, -1.8], [1.72, -1.2], [1.6, -.7], [1.74, -.2], [1.6, .4], [1.7, 1], [1.56, 1.6], [1.7, 2.2], [1.6, 3]], gp = edge.map(([a, b], i) => [a + .16 + .08 * hash(i), b + .03]); s += f(P([...gp, [4, 3], [4, -3]], 0), M.gap) + f(P([...edge, ...gp.slice().reverse()], 0), mix(ws, dk, .4)) + ln(cr(edge.map(([a, b]) => q(a, b)), false, .1) + cr(gp.map(([a, b]) => q(a, b)), false, .1), E.ink, lw);
    s += tie([[[2.2, -2.4], [1.95, -1.6], [2.2, -.8], [1.95, 0], [2.25, .9], [1.95, 1.8], [2.2, 2.6]], [[2.6, -1.4], [2.1, -1.1], [1.6, -1.2], [1.25, -1.02]], [[2.6, .3], [2.1, .75], [1.65, .7], [1.32, .92], [1.16, 1.2]], [[2.7, 1.5], [2.2, 1.3], [1.8, 1.7], [1.4, 1.62]]].map((p, i) => strand(feel(p.map(([a, b]) => q(a, b)), t, i + 5, r * .03), { w0: r * [.2, .13, .15, .11][i], w1: r * .02, g: i ? creepAt(t, i + 3, .8, 1, .2) : 1, n: 14, seed: i + 5, knots: 4, ik: r * .02, grain: 3 })), { shadow: [r * .03, r * .05, .45] });
  }
  const big = near <= 0 ? null : (Q, w, on, K) => {
    let d = "", d2 = ""; for (let i = 0; i < 46; i++) { const a = hash(i * 3.7) * 6.283, v = Math.sqrt(hash(i * 5.9)) * .95, c = [Math.cos(a) * v, Math.sin(a) * v], z = .006 + .012 * hash(i * 2.1), pt = K.cr([[c[0] - z, c[1]], [c[0], c[1] - z * .8], [c[0] + z * 1.2, c[1] + z * .2], [c[0], c[1] + z]].map(([m, n]) => Q(m, n))); if (i % 3) d += pt; else d2 += pt; }
    let z = K.fill(d, on("#2b332e", "#8a6212"), .7) + K.fill(d2, on("#a9b8ad", "#ffffff"), .8);
    // rain drops that sit on the lens, each with its dark lip and its light
    for (const [a, b, c] of [[-.62, .5, .05], [-.5, .68, .035], [.66, -.42, .045], [.3, -.76, .03], [.72, .18, .028], [-.76, -.14, .03]]) z += K.fill(K.cr([[a - c, b], [a, b - c * 1.1], [a + c, b], [a + c * .7, b + c], [a, b + c * 1.4], [a - c * .7, b + c]].map(([m, n]) => Q(m, n))), on("#3c4a42", E.yellowD), .55) + K.fill(K.cr([[a - c * .5, b - c * .1], [a - c * .1, b - c * .7], [a + c * .1, b - c * .5], [a - c * .2, b]].map(([m, n]) => Q(m, n))), "#ffffff", .9);
    // the drowned moth, stuck inside at the bottom of the glass
    const B = (L, rot = -24, ox = .3, oy = .7) => L.map(([a, b]) => { const c = Math.cos(rot / 57.3), e = Math.sin(rot / 57.3); return Q(ox + a * c - b * e, oy + a * e + b * c); }), W1 = on("#3a3f38", "#7a5310"), W2 = on("#59625a", "#a87c22");
    z += K.fill(K.cr(B([[0, -.02], [-.07, -.12], [-.19, -.13], [-.21, -.05], [-.12, .02]])) + K.cr(B([[.01, -.02], [.09, -.1], [.2, -.08], [.2, 0], [.1, .03]])), W2) + K.fill(K.cr(B([[-.01, .01], [-.1, .03], [-.15, .1], [-.07, .12]])) + K.cr(B([[.02, .01], [.1, .04], [.13, .11], [.06, .11]])), W1) + K.line(K.cr(B([[-.03, -.03], [-.12, -.08], [-.19, -.09]]), false) + K.cr(B([[.03, -.03], [.12, -.06], [.19, -.05]]), false) + K.cr(B([[-.02, .04], [-.08, .18], [-.05, .23]]), false) + K.cr(B([[.02, .05], [.08, .17], [.13, .2]]), false) + K.cr(B([[-.01, -.07], [-.05, -.15]]), false) + K.cr(B([[.01, -.07], [.05, -.14]]), false), E.ink, w * .22, .9) + K.fill(K.cr(B([[0, -.08], [.028, -.03], [.024, .07], [0, .14], [-.024, .07], [-.028, -.03]])), E.ink);
    return z;
  };
  return s + F.lampEye(q, r, { light, lod: 2, t, big });
}
