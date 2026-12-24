// @@HEADER@@
import * as LL from "./legend-lm-look.mjs";
import * as LP from "./legend-lm-plan.mjs";
import { face, say } from "./folklore/cast/midday-face.mjs";
import * as B from "./folklore/cast/midday-body.mjs";
import * as Q from "./folklore/cast/midday-parts.mjs";
import { strawHat } from "./legend-lm-hat.mjs";
const { M, E, INK } = LL, { add, blob, clamp, clip, curve, curveRibbon, dist, f1, fill, g, hull, inked, jit, knots, lerp, line, lp, LW, mix, poly, rnd, roots, rot, sm, spike, swell, tube, uid, D2R } = Q;
export { say, face };
const V = LP.VIEWS, ez = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const swayOf = (o, x) => (o.sway ?? LL.wind(o.t ?? 0, x ?? 540)) * (o.calm ?? 1);
const out = (r) => ({ back: "", front: "", top: "", at: {}, ...r });
// ---- the sickle round a neck
const GAP = knots([[0, 2.6], [0.3, 1.05], [0.6, 0.42], [0.9, 0.06], [1, -0.02]]);
export function ring(neckX, neckY, neckW, near = 0.6, o = {}) {
  const k = o.k ?? neckW * 3.2, lift = (o.lift ?? neckW * 0.3) * sm(0.9, 1, near), w = neckW * (o.wide ?? 0.6), rx = o.r ?? neckW * 2.8, ry = rx * (o.flat ?? 0.4), yE = neckY + neckW * GAP(near) - lift, cx = neckX + neckW * 0.2 - neckW * 1.1 * sm(0.3, 0, near), cy = yE - ry + w * 0.5;
  const a0 = 196, a1 = lerp(-60, -100, sm(0, 0.35, near)), s0 = [cx + rx * Math.cos(a0 * D2R), cy + ry * Math.sin(a0 * D2R)], grip = o.grip ?? [s0[0] - k * 0.1, s0[1] - k * 0.42], dg = dist(grip, s0) || 1, tang = lp(s0, grip, Math.min(0.5, (k * 0.15) / dg));
  const s = B.sickle({ cx, cy, rx, ry, a0, a1, w, tang, grip, k, split: true, flat: 1, shine: o.shine ?? 0.5 });
  return { back: s.back, front: s.front, handle: s.handle, edge: (u) => s.edge(clamp((a0 - lerp(180, 0, u)) / (a0 - a1))), at: { lift, y: yE, grip, end: s.at.end, dir: s.at.dir, tip: s.at.tip, touch: [neckX, yE] } };
}
// ---- the sickle in a hanging hand (flat to us): grip, ang = the way from the handle to the blade
export function sickle({ grip, ang = 80, r = 150, sweep = 215, side = "left", k = 300, w, shine = 0.5 } = {}) {
  const d = [Math.cos(ang * D2R), Math.sin(ang * D2R)], s = side === "left" ? 1 : -1, tang = add(grip, d, k * 0.2), st = add(tang, d, k * 0.12), n = [d[1] * s, -d[0] * s], c = add(add(st, n, r), d, r * 0.25), a0 = Math.atan2(st[1] - c[1], st[0] - c[0]) / D2R, R0 = dist(st, c);
  const q = B.sickle({ cx: c[0], cy: c[1], rx: R0, a0, a1: a0 - s * sweep, w: w ?? r * 0.24, tang, grip, k, shine }); return { back: "", front: q.front + q.handle, blade: q.front, handle: q.handle, edge: q.edge, at: { grip, tip: q.at.tip, centre: c, end: q.at.end } };
}
// ---- one arm with a hand; hold = a sickle result (the fist closes round its handle)
function limb({ sh, el, grip, ang, hk, pose = "hang", flip = 1, k, sw, owner, w, seed, sleeve = true, edge, holding, curl, hand: withHand = true }) {
  const off = { grip: [0.5, 0.06], hook: [0.72, 0.18], tie: [0.84, 0.14] }[pose] ?? [0, 0], wr = add(grip, rot([-off[0] * hk, -off[1] * hk * flip], ang)), A = B.arm({ sh, el, wr, k, w, wind: sw, seed, owner, edge, hold: holding }), H = withHand ? B.hand({ wr, ang, hk, pose, flip, k, owner, curl }) : { back: "", front: "", at: {} };
  const s1 = lp(sh, el, 0.62), sl = sleeve ? B.drape({ pts: [add(sh, [0, -k * 0.06]), lp(sh, el, 0.3), s1], w: [k * 0.12, k * 0.17, k * 0.175], k, folds: 12, seed: 5 + (seed ?? 1), wind: sw, hem: "torn", tear: 0.09, gather: 0.7, light: [-0.05, -0.03] }).svg : "";
  return { arm: A.svg, sleeve: sl, hand: H, wr };
}
// ---- the whole lady, bowed or upright. All points in screen px. Returns layers
function body(o) {
  const { S, k, sw, bend = 1, belt, hem, wS = 0.44, wB = 0.26, wH = 0.56, hem: _h, hemKind = "roots", hats = [0, 1, 2], seed = 1, mantleW = wS, tilt = 0, hole = true, t = 0 } = o; void bend; void _h; void t;
  const skirt = B.drape({ pts: [belt, lp(belt, hem, 0.4), hem], w: [k * wB, k * lerp(wB, wH, 0.55), k * wH], k, folds: o.folds ?? 34, seed: seed + 3, wind: sw, hem: hemKind, tear: 0.09 }), chest = B.drape({ pts: [add(S, [0, k * 0.2]), lp(S, belt, 0.6), add(belt, [0, k * 0.04])], w: [k * wS * 0.86, k * lerp(wS, wB, 0.5), k * wB * 1.02], k, folds: 20, seed: seed + 9, wind: 0, hem: "none", gather: 0.3 });
  const rp = [skirt.tube.at(0, 1.1), add(belt, [0, k * 0.045]), skirt.tube.at(0, -1.1)], R = B.rope({ pts: rp, w: k * 0.032, k, wind: sw }); let hs = "";
  const H = [[0.8, 0.26, 0.66, 1], [0.95, 0.2, 0.5, 2], [0.83, 0.72, 0.46, 3], [0.62, 0.4, 0.34, 4], [0.1, 0.26, 0.55, 5], [0.24, 0.42, 1, 6]]; for (const i of hats) { const [u, len, sz, sd] = H[i], a = R.tube.at(u, 0); hs += B.hangHat({ at: a, len: len * k + 0.1 * k * sz, hk: k * 0.62, size: sz, seed: sd, roll: 5 * sw * (1 + 0.2 * i) + 3 * jit(i, 4), k, band: i % 2 ? M.cordD : undefined }).svg; }
  const knot = R.tube.at(0.42), tl = [0, 1].map((i) => B.cord([knot, add(knot, [(i ? 0.05 : -0.03) * k + sw * 0.02 * k, k * 0.22]), add(knot, [(i ? 0.03 : -0.05) * k + sw * 0.05 * k, k * (0.42 + 0.1 * i)])], k * 0.026, k)).join("");
  const mt = B.mantle({ c: S, w: k * mantleW * 1.24, h: k * 0.58, k, wind: sw, tilt, seed: seed + 2 });
  return { skirt: skirt.svg, chest: chest.svg, belt: R.svg + tl + hs, mantle: mt.svg, lip: mt.lip, at: { ...mt.at, belt, low: skirt.low, rope: R.tube } };
}
const headArgs = (o) => ({ t: o.t ?? 0, look: o.look, lookAt: o.lookAt, mouth: o.mouth, gape: o.gape, crumbs: o.crumbs, pitch: o.pitch, dark: o.dark, dim: o.dim, tip: o.tip });
// THE BOWED LADY: shoulders upper left, the neck goes over in one long curve, the face hangs at the right of his
function bowed(o, D) {
  const sw = swayOf(o, D.head[0]), k = o.k ?? D.head[2], hx = (o.x ?? D.head[0]) + sw * 0.03 * k, hy = (o.y ?? D.head[1]) + Math.abs(sw) * 0.008 * k, kb = D.kb ?? k, S = add(o.S ?? D.S, [sw * 0.012 * kb, 0]), yaw = o.yaw ?? D.yaw, roll = (o.roll ?? D.roll) + sw * 1.6;
  const F = face({ ...headArgs(o), x: hx, y: hy, k, yaw, roll, wind: sw, dim: o.dim ?? D.dim, dark: o.dark ?? D.dark });
  const bl = add(S, [-0.12 * kb, 0.78 * kb]), hm = add(S, [-0.1 * kb, (D.hemY ?? 3.4) * kb]), Bd = D.noBody ? null : body({ S, k: kb, sw, belt: bl, hem: hm, hats: o.hats ?? D.hats ?? [0, 2], tilt: D.tilt ?? 8, wH: D.wH });
  const top = (o.neckTop ?? D.top).map((p, i) => add(p, [sw * k * 0.02 * (i + 1), 0])), en = add(F.at.crown, rot([-0.05 * k, 0.2 * k], roll)), start = Bd ? Bd.at.neck : S;
  const N = B.neck({ pts: [start, ...top, en], w: D.wN ?? [k * 0.185, k * 0.2, k * 0.17, k * 0.155, k * 0.19], k: Math.min(k, kb * 1.1), seed: 2 });
  return { sw, k, kb, F, Bd, N, S, back: (Bd ? Bd.skirt + Bd.chest + Bd.belt : ""), head: N.svg + (Bd ? Bd.lip : "") + F.svg };
}
function withSickle(o, W, D) { // her left-screen arm with the sickle round his neck
  const { neck, nw, handle } = D, near = o.near ?? D.near ?? 0.6, r = ring(neck[0], neck[1], nw, near, { grip: o.grip ?? handle, k: D.sk ?? W.k * 0.8, lift: o.lift, shine: o.shine ?? 0.5 + 0.35 * W.sw, r: D.r }), dir = r.at.dir;
  const sh = W.Bd ? W.Bd.at.l : D.sh, el = o.elbow ?? D.el ?? add(lp(sh, r.at.grip, 0.52), [-0.16 * W.kb, 0]), hk = D.hk ?? W.kb * 0.3, L = limb({ sh, el, grip: r.at.grip, ang: D.ha ?? (dir + 180) * 0 + 78, hk, pose: "grip", flip: D.flip ?? -1, k: W.kb, sw: W.sw, holding: "sickle", edge: D.edge ?? !W.Bd, sleeve: !!W.Bd, seed: 1 });
  return { r, L };
}
export function ear(o = {}) {
  const view = o.view ?? "EAR", P = V[view], D = { EAR: { head: P.people.lady, S: [285, 545], top: [[400, 385], [585, 335], [760, 440]], yaw: -24, roll: 15, neck: [390, 1400], nw: 112, handle: [92, 1176], el: [38, 905], near: 0.57 },
    ROUND: { head: V.ROUND.people.lady, S: [330, 505], top: [[450, 340], [640, 295], [800, 400]], yaw: -24, roll: 14, neck: [420, 1318], nw: 106, handle: [78, 1216], el: [60, 880], near: 0.3 },
    STILL: { head: V.STILL.people.lady, S: [420, 60], top: [[640, -60], [860, -20], [1010, 100]], yaw: -34, roll: 12, neck: [500, 1300], nw: 176, handle: [40, 1130], sh: [-60, 560], el: [-70, 850], hk: 150, noBody: true, near: 0.95, sk: 430 },
    FACE: { head: V.FACE.people.lady, S: [420, 60], top: [[640, -120], [860, -100], [1020, 60]], yaw: -38, roll: 10, neck: V.FACE.neck, nw: 210, handle: [20, 1290], sh: [-90, 760], el: [-80, 1000], hk: 170, noBody: true, near: 0.65, sk: 500 } }[view === "STILL" || view === "FACE" || view === "ROUND" ? view : "EAR"];
  const W = bowed(o, D), { r, L } = withSickle(o, W, D);
  return out({ back: W.back + L.arm + L.sleeve + (W.Bd ? W.Bd.mantle : "") + W.head + r.back, front: r.front + r.handle + L.hand.back, top: L.hand.front, at: { ...W.F.at, edge: r.edge, lift: r.at.lift, blade: r.at.touch, grip: r.at.grip, face: [W.F.at.eyeL, W.F.at.eyeR] } });
}
export function chin(o = {}) {
  const D = { head: V.CHIN.people.lady, S: [300, 60], top: [[480, -60], [660, -60], [800, 60]], yaw: -26, roll: 8, neck: [310, 1492], nw: 160, handle: [22, 1330], sh: [-90, 860], el: [-70, 1080], hk: 150, noBody: true, sk: 400 }, u = clamp(o.gape ?? 0), W = bowed({ ...o, roll: (o.roll ?? D.roll) - 3 * u }, D), { r, L } = withSickle({ near: lerp(0.7, 1, u), ...o }, W, D);
  return out({ back: W.head + r.back + L.arm, front: r.front + r.handle + L.hand.back, top: L.hand.front, at: { ...W.F.at, edge: r.edge, lift: r.at.lift, blade: r.at.touch } });
}
export function lips(o = {}) { const sw = swayOf(o, 900), [x, y, k] = V.LIPS.people.lady, F = face({ ...headArgs(o), x: (o.x ?? x) + sw * 8, y: o.y ?? y, k: o.k ?? k, yaw: o.yaw ?? -24, roll: (o.roll ?? 5) + sw * 0.6, wind: sw, veil: o.veil ?? 1, dark: o.dark ?? 1 }); return out({ back: F.svg, at: F.at }); }
export function nails(o = {}) { const sw = swayOf(o, 500), [x, y, k] = V.NAILS.people.lady, X = (o.x ?? x) + sw * 14, Y = o.y ?? y, F = face({ ...headArgs(o), x: X, y: Y, k: o.k ?? k, yaw: (o.yaw ?? -5) + sw, roll: (o.roll ?? 9) + sw * 1.4, wind: sw }), N = B.neck({ pts: [[60, -120], [250, -60], [430, 60], add(F.at.crown, [0, 90])], w: [120, 112, 110, 130], k: 420, seed: 4 }); return out({ back: N.svg + F.svg, at: F.at }); }
// UPRIGHT: as tall as the trees, both arms hanging, face dark in the hood
export function tree(o = {}) {
  const [X, Y, K] = V.CART.people.lady, k = o.k ?? K, sw = swayOf(o, X), hx = (o.x ?? X) + sw * 0.05 * k, hy = o.y ?? Y, S = [(o.x ?? X) - 0.1 * k + sw * 0.02 * k, hy + 1.02 * k], hem = [(o.x ?? X) - 0.12 * k, o.hemY ?? hy + 5.9 * k], belt = [S[0] - 0.03 * k, S[1] + 1.25 * k], Bd = body({ S, k, sw, belt, hem, wS: 0.42, wB: 0.27, wH: 0.66, hats: o.hats ?? [0, 1, 2], folds: 26 }), F = face({ ...headArgs(o), x: hx, y: hy, k, yaw: o.yaw ?? 16, roll: (o.roll ?? 7) + sw * 2, wind: sw, dim: o.dim ?? 0.86 });
  const N = B.neck({ pts: [add(S, [0, 0.2 * k]), add(S, [0.0, -0.1 * k]), add(S, [0.02 * k, -0.35 * k]), [hx - 0.04 * k, hy + 0.3 * k]], w: [0.24 * k, 0.17 * k, 0.15 * k, 0.17 * k], k, n: 9 }), Lg = add(Bd.at.l, [-0.16 * k + sw * 0.05 * k, 2.75 * k]), Rg = add(Bd.at.r, [0.14 * k + sw * 0.05 * k, 2.7 * k]);
  const s = sickle({ grip: Lg, ang: 78 + sw * 3, r: k * 0.62, k: k * 1.15, side: "left", sweep: 190, shine: 0.5 + 0.4 * sw }), a = limb({ sh: Bd.at.l, el: add(Bd.at.l, [-0.22 * k, 1.35 * k]), grip: Lg, ang: 82, hk: 0.36 * k, pose: "grip", flip: -1, k, sw, owner: "lady.L", holding: "sickle", seed: 1 }), b = limb({ sh: Bd.at.r, el: add(Bd.at.r, [0.2 * k, 1.3 * k]), grip: Rg, ang: 88, hk: 0.42 * k, pose: "hang", flip: 1, k, sw, owner: "lady.R", seed: 2, curl: 0.6 });
  return out({ back: b.arm + Bd.skirt + Bd.chest + b.sleeve + b.hand.front + Bd.belt + a.arm + a.sleeve + Bd.mantle + N.svg + Bd.lip + F.svg + a.hand.back + s.front + a.hand.front, at: { ...F.at, belt, hem } });
}
// THE BIG MOVE (10): u 0 = from below, higher than a church; u 1 = bowed down in one long curve, her face in front of his
export function ground(o = {}) {
  const u = clamp(o.u ?? 0), e = ez(u), sw = swayOf(o, 560) * lerp(1, 0.6, e), [ax, ay, ak] = V.GROUND.people.lady, [bx, by, bk] = V.GROUND.people.ladyDown, q = (a, b, c, v) => a * (1 - v) ** 2 + 2 * b * v * (1 - v) + c * v * v, k = ak * (bk / ak) ** (e ** 1.15), hx = q(ax, 830, bx, e) + sw * 0.05 * k, hy = q(ay, 330, by, e), kb = lerp(ak * 1.0, 262, e), S = lp([ax - 14, ay + 1.05 * ak], [300, 545], e), belt = lp([ax - 22, ay + 2.6 * ak], [262, 800], e), hem = [lerp(ax - 20, 250, e), 1700];
  const Bd = body({ S, k: kb, sw, belt, hem, wS: 0.44, wB: 0.3, wH: lerp(2.0, 1.15, e), hats: o.hats ?? [0, 1, 2], tilt: 8 * e, folds: 40 }), F = face({ ...headArgs(o), x: hx, y: hy, k, yaw: o.yaw ?? lerp(6, -26, e), roll: (o.roll ?? lerp(4, 16, sm(0.1, 1, e))) + sw * 1.8, pitch: o.pitch ?? 0, wind: sw, dim: o.dim ?? 0.9 * (1 - sm(0.25, 0.75, e)) });
  const up = add([hx, hy], [-0.03 * k, 0.3 * k]), dn = add(F.at.crown, rot([-0.05 * k, 0.2 * k], 14)), en = lp(up, dn, sm(0.12, 0.6, e)), st = lp(add(S, [0, 0.18 * kb]), Bd.at.neck, e), m1 = lp(lp(st, en, 0.33), [430, 372], e), m2 = lp(lp(st, en, 0.66), [600, 322], e), m3 = lp(lp(st, en, 0.85), [735, 450], e);
  const N = B.neck({ pts: [st, m1, m2, m3, en], w: [kb * 0.2, kb * lerp(0.17, 0.2, e), lerp(kb * 0.15, k * 0.165, e), lerp(kb * 0.15, k * 0.17, e), lerp(kb * 0.16, k * 0.2, e)], k: lerp(kb, k * 0.9, e), n: 17, seed: 2 });
  const sh = Bd.at.l, Lg = lp([ax - 96, ay + 4.4 * ak], [70, 1300], e), el = lp([ax - 100, ay + 2.9 * ak], [44, 930], e), hang = sickle({ grip: Lg, ang: lerp(84, 70, e) + sw * 2, r: lerp(ak * 0.75, 215, e), k: kb * 1.1, sweep: 200, shine: 0.5 + 0.4 * sw });
  const a = limb({ sh, el, grip: Lg, ang: 80, hk: kb * 0.34, pose: "grip", flip: -1, k: kb, sw, owner: "lady.L", holding: "sickle", seed: 1 }), Rg = lp([ax + 78, ay + 4.3 * ak], [470, 1330], e), b = limb({ sh: Bd.at.r, el: lp([ax + 80, ay + 2.8 * ak], [500, 980], e), grip: Rg, ang: 88, hk: kb * 0.4, flip: 1, k: kb, sw, owner: "lady.R", seed: 2, curl: 0.6 });
  return out({ back: b.arm + Bd.skirt + Bd.chest + b.sleeve + b.hand.front + Bd.belt + a.arm + a.sleeve + Bd.mantle + N.svg + Bd.lip + F.svg + a.hand.back + hang.front + a.hand.front, at: { ...F.at, grip: Lg, head: [hx, hy, k] } });
}
