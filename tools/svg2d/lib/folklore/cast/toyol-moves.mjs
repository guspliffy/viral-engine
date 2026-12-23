// The Toyol WHEN IT MOVES (A2, 23 Dec 2026): from the side, on its belly, its shadow. (Out of the jar and back = toyol-fold.mjs.) Truth: toyol-monster-v2b, crop-body, key-i1-v2. Hide, coins, limbs, hands = toyol-kit.mjs, head = toyol.mjs (A1).
import * as TY from "../../legend-toy-look.mjs";
import * as TK from "./toyol-kit.mjs";
import * as T from "./toyol.mjs";
import { logLeg } from "../../limbs.mjs";
const { M, E, lerp, clamp, hash, mix } = TY, { path, sample, tubePts, taperLine, f1, D, sm, union, tones } = TK;
const NIGHT = "#0b0d14";
export const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s];
export const mixP = (a, b, u) => a.map((v, i) => (Array.isArray(v) ? mixP(v, b[i], u) : lerp(v, b[i] ?? v, u)));
// two bones a -> b: the joint. side +1 = the joint lies to the right of the way a -> b on screen (x right, y down: clockwise); past the reach both stretch.
export function joint(a, b, l1, l2, side = 1) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, s = Math.max(1, d / ((l1 + l2) * .992)), lo = Math.abs(l1 - l2) * 1.01, e = Math.max(d, lo), A = l1 * s, B = l2 * s, p = clamp((A * A - B * B + e * e) / (2 * e), -A, A), h = Math.sqrt(Math.max(0, A * A - p * p)) * side;
  return [a[0] + dx / d * p - dy / d * h, a[1] + dy / d * p + dx / d * h];
}
// ---- the long foot. a = ankle, ang = the way the toes point (deg), side = which side the sole lies on, curl 0..1 the toes grip / twitch
export function foot(a, o) {
  const k = o.k, L = k * .52 * (o.len ?? 1), w = k * .08 * (o.w ?? 1), sd = o.side ?? 1, lw = o.lw ?? TK.lwOf(k) * .8, tn = tones(o), rim = o.rim === undefined ? TK.RIM : o.rim, lamp = o.lamp === undefined ? TK.LAMP : o.lamp, cu = o.curl ?? 0;
  const S = ([x, y]) => { const q = TK.rot([x * L, y * L * sd], o.ang ?? 0); return [a[0] + q[0], a[1] + q[1]]; };
  const sole = path([[-.1, -.15], [.1, -.17], [.3, -.12], [.5, -.14], [.58, 0], [.5, .16], [.26, .1], [.02, .16], [-.2, .24], [-.31, .12], [-.24, -.04]].map(S));
  const toes = [[-.09, -.2, .92], [.0, .0, 1], [.09, .2, .86]].map(([by, sp, l], i) => { const c = cu * (i === 1 ? 1 : .8), h = .1 + c * .16; return { P: [[.42, by], [.42 + .26 * l, by + sp * .6 - h], [.42 + (.52 - c * .14) * l, by + sp + .02 + c * .06]], hook: [[.42 + (.5 - c * .14) * l, by + sp + .0 + c * .06], [.42 + (.68 - c * .22) * l, by + sp * 1.15 - .01 + c * .06], [.42 + (.8 - c * .36) * l, by + sp * 1.2 + .16 + c * .12]] }; });
  const hooks = toes.map((t) => `<path d="${path(tubePts(sample(t.hook.map(S), 4), (s) => w * .52 * Math.max(.07, (1 - s) ** .75), { root: true }))}" fill="${o.flat ?? mix(M.claw, NIGHT, (o.dark ?? 0) * .6)}" stroke="${o.flat ?? E.ink}" stroke-width="${f1(lw * .7)}"/>`).join("");
  const ds = [sole, ...toes.map((t) => path(tubePts(sample(t.P.map(S), 4), (s) => w * (lerp(.8, .66, s) + .16 * Math.exp(-(((s - .5) / .2) ** 2))))))];
  if (o.flat) return hooks + union(ds, { flat: o.flat });
  const ins = `<path d="${path([[-.1, -.1], [.3, -.05], [.56, 0], [.3, .05], [0, .03]].map(S))}" fill="${tn.l}" opacity=".5"/>` + taperLine([[.1, -.06], [.32, .0], [.5, .02]].map(S), lw * .45) + taperLine([[-.02, .08], [.2, .09], [.42, .13]].map(S), lw * .42) + taperLine([[-.2, .02], [-.1, .1], [-.12, .2]].map(S), lw * .45);
  return hooks + union(ds, { w: lw, f: tn.f, s: tn.s, rim, rimW: lw * .8, lamp, lampW: lw * .7, lit: [0, L * .05], inside: ins });
}
// ---- a leg: hip, knee, ankle + its foot. -> svg (foot behind the shin)
export function leg(hip, knee, ankle, o) {
  const k = o.k, w = o.w ?? 1, l = TK.limb([hip, knee, ankle], [.24 * k * w, .23 * k * w, .115 * k * w], { crust: 1, coins: 3, bow: [.03, -.05], ...o, w: undefined });
  const f = o.foot === false ? "" : foot(ankle, { ...o, ...(o.foot ?? {}) });
  logLeg({ owner: o.owner ?? "toy.L", fig: "toy", hip, knee, ankle, heel: ankle, toe: ankle, headH: k, creature: true, edge: true, planted: false });
  return f + l.svg;
}
// ---- an arm to a free target. up = [upper arm, forearm] in k; side = elbow side
export function arm(from, h, o) {
  const k = o.k, hand = { ...h, k, ang: h.ang ?? o.ang ?? 90, side: h.tside ?? o.tside ?? 1, size: o.size ?? 1, u: h.u, to: h.poseTo }, pose = h.hand ?? h.pose ?? "flat", wr = TK.wristFor(pose, { ...hand, grip: h.to }), [l1, l2] = o.up ?? [.85, 1.6];
  const J = h.elbowAt ?? joint(from, wr, l1 * k, l2 * k, (o.bend ?? 1) * (h.bend ?? 1));
  return { ...TK.reach({ crust: 1, coins: 5, bow: [.02, .03], ...o, up: undefined, from, to: h.to, pose, elbow: J, ang: hand.ang, side: hand.side, size: hand.size, u: hand.u, poseTo: h.poseTo }) };
}
export const headOf = (o) => T.toyolHead(o);

// ================================================================ shared: the place of a pose. Typed facing LEFT, 1 = k, 0,0 = the head; q() puts it on the screen; d() moves it with the body (never the head)
const ctx = (st) => {
  const k = st.k ?? 300, X = st.x, Y = st.y, dir = st.flip ? -1 : 1, off = st.body ?? [0, 0];
  const q = ([x, y, c]) => (c ? [X + dir * x * k, Y + y * k, 1] : [X + dir * x * k, Y + y * k]);
  const wt = (x, y) => sm((Math.hypot(x, y) - .2) / .6);   // the neck gives, the head stays nailed
  return { k, X, Y, dir, q, b: ([x, y, c]) => { const w = wt(x, y); return q([x + off[0] * w, y + off[1] * w, c]); }, p: { k, rim: st.rim, lamp: st.lamp, coat: st.coat ?? .55, dark: st.dark, flat: st.flat, seed: st.seed ?? 5 } };
};
const line = (g, L) => L.map((l) => l.map(g.b));
// the trunk: a hand-cut outline, coins only on the back (cull), ribs, spine knobs
function trunk(g, o) {
  const P = o.P.map(g.b), c = o.coins, cu = c && ((x, y) => { const u = g.dir * (x - g.X) / g.k, v = (y - g.Y) / g.k; return c(u, v); });
  return TK.hide(P, { ...g.p, lines: line(g, o.lines ?? []), lights: line(g, o.lights ?? []), shades: line(g, o.shades ?? []), spine: (o.spine ?? []).map(([x, y, r]) => [...g.b([x, y]), r * g.k]), crust: (o.crust ?? []).map(([x, y, r]) => [...g.b([x, y]), r * g.k]), cull: cu, flow: o.flow ? (x, y) => { const f = o.flow(g.dir * (x - g.X) / g.k, (y - g.Y) / g.k); return g.dir < 0 ? 180 - f : f; } : 90, coat: c ? g.p.coat : 0, coinR: .068 * g.k });
}
// where a near limb grows out of the body: a plate of hide and coins over its root, no ink of its own
export function plate(g, [x, y], r, seed) {
  if (g.p.flat) return "";
  const P = [[-1, -.1], [-.7, -.75], [0, -1], [.75, -.7], [1, .05], [.7, .75], [0, .95], [-.75, .7]].map(([u, v], i) => g.b([x + u * r * (1 + .12 * hash(seed, i)) * .8, y + v * r * .62]));
  return `<g>${coinPatch(P, g, seed)}</g>`;
}
const coinPatch = (P, g, seed) => TK.coinSkin(P, { ...g.p, coat: .55 + .45 * g.p.coat, seed, coinR: .06 * g.k, r: .06 * g.k });
// the torn batik strip round its loins + the red string of the jar: typed per pose as { cloth: outline, tail: outline, string: line }
function loin(g, o, t) { if (!o || g.p.flat) return ""; const sw = .012 * Math.sin(t * 1.3); void sw; return (o.cloth ? TK.batik(o.cloth.map(g.b), g.k, { ...g.p, lines: line(g, o.lines ?? []) }) : "") + (o.string ? TK.string(o.string.map(g.b), g.k * .032, g.p) : ""); }
export const headOpts = (st, g, yaw, h = {}) => ({ x: g.X, y: g.Y, k: g.k, yaw: st.yaw ?? yaw * g.dir, pitch: st.pitch ?? 0, t: st.t ?? 1, seed: st.seed, rim: st.rim, lamp: st.lamp, coat: st.coat, dark: st.dark, flat: st.flat, look: st.look, jaw: st.jaw, ...(st.head ?? {}), ...h });
const pack = (o, st, head) => { const H = st.head === false ? { back: "", front: "", at: {} } : headOf(head), h = o.hands; return { ...o, head: H.back + H.front, body: o.trunk + (o.mid ?? "") + H.back + H.front, svg: o.behind + h.farUnder + o.trunk + (o.mid ?? "") + H.back + H.front + h.farOver + o.front + h.under + h.over, at: { ...o.at, head: H.at } }; };

// ================================================================ 1. from the side
const SIDE = {
  foot: {
    P: [[0.09, -.16], [0.26, -.36], [0.38, -.64], [0.53, -.86], [0.74, -.93], [0.93, -.8], [1.05, -.52], [1.09, -.16], [1.07, .16], [0.96, .38], [0.82, .42], [0.72, .3], [0.67, .1], [0.57, .06], [0.43, .16], [0.29, .2], [0.12, .16]],
    spine: [[1.06, -.44, .05], [0.96, -.72, .055], [0.82, -.9, .06], [0.64, -.92, .06], [0.47, -.8, .055], [0.36, -.6, .045], [0.27, -.42, .035]],
    lines: [[[0.36, -.02], [0.48, -.2], [0.53, -.42]], [[0.47, .06], [0.6, -.12], [0.65, -.36]], [[0.6, .02], [0.72, -.14], [0.77, -.34]], [[0.72, .14], [0.84, 0], [0.88, -.2]], [[0.17, -.14], [0.26, -.02], [0.26, .1]], [[0.77, .36], [0.88, .22], [1.01, .16]]],
    lights: [[[0.4, 0], [0.52, -.18], [0.57, -.36], [0.6, -.3], [0.53, -.1]], [[0.53, .02], [0.65, -.12], [0.7, -.3], [0.73, -.24], [0.66, -.06]]], shades: [[[0.67, .1], [0.77, -.02], [0.95, .02], [1.08, .1], [1.03, .4], [0.77, .44]]],
    crust: [[0.95, -.2, .05], [0.34, -.2, .035]], coins: (x, y) => clamp(1.15 - (y + .42) * 2.6), flow: (x) => lerp(150, 60, clamp((x - .4) / .8)),
    hipN: [.88, .14], kneeN: [.22, -1.36], ankN: [.99, .98], hipF: [.8, .02], kneeF: [1.0, -1.42], ankF: [1.06, 1.3], shN: [.58, -.34], shF: [.32, -.24],
    armN: { to: [.42, .86], hand: "hold", ang: 180, tside: 1, bend: .3, up: [.72, 1.7] }, armF: { to: [.1, .8], hand: "hold", ang: 10, tside: -1, bend: -1, up: [.8, 1.55] }, footN: { ang: 104, side: -1 }, footF: { ang: 160, side: -1 }, yaw: -80, lift: [.16, .13],
    loin: { cloth: [[.6, .14], [.76, .1], [.92, .0], [1.08, -.04], [1.1, .2], [1.02, .36], [1.05, .62, 1], [.98, .56, 1], [.96, .74, 1], [.88, .55, 1], [.84, .62, 1], [.78, .38], [.66, .32]], lines: [[[.66, .22], [.84, .2], [1.04, .08]], [[.9, .26], [.92, .4], [.95, .54]]], string: [[.16, -.2], [.25, -.06], [.25, .1], [.19, .19], [.2, .34], [.26, .46]] },
  },
  bent: {
    P: [[-.2, -.2], [-.1, -.42], [.14, -.68], [.42, -.9], [.74, -.98], [1.02, -.84], [1.2, -.54], [1.26, -.16], [1.18, .2], [1.02, .42], [.8, .4], [.66, .2], [.42, .28], [.1, .22]],
    spine: [[1.13, -.66, .05], [.96, -.9, .06], [.72, -1, .065], [.46, -.94, .062], [.22, -.78, .055], [.04, -.58, .045]],
    lines: [[[.5, .1], [.66, -.1], [.7, -.34]], [[.66, .12], [.82, -.06], [.87, -.3]], [[.82, .24], [.96, .08], [1.01, -.12]], [[.1, -.36], [.24, -.26], [.42, -.24]], [[.98, .4], [1.06, .24], [1.2, .14]]],
    lights: [[[.55, .08], [.7, -.1], [.75, -.3], [.79, -.24], [.71, -.02]], [[.72, .16], [.87, -.02], [.92, -.22], [.96, -.16], [.88, .06]]], shades: [[[.72, .24], [.9, .16], [1.1, .16], [1.24, .02], [1.2, .4], [.8, .46]]],
    crust: [[1.1, -.24, .05], [.3, -.36, .04]], coins: (x, y) => clamp(1.1 - (y + .4) * 2.4), flow: (x) => lerp(140, 60, clamp(x / 1.1)),
    hipN: [1.0, .16], kneeN: [1.34, -1.2], ankN: [1.28, 1.3], hipF: [.3, -.3], kneeF: [-.72, -1.2], ankF: [-1.02, 1.3], shN: [.78, -.26], shF: [-.24, -.2],
    armN: { to: [.62, .92], hand: "hold", ang: 180, tside: 1, bend: -.5, up: [.8, 1.5] }, armF: { to: [-.82, 1.12], hand: "flat", ang: 120, tside: 1, bend: -1, up: [.85, 1.45] }, footN: { ang: 60, side: 1 }, footF: { ang: 130, side: -1 }, yaw: -60, lift: [.14, .12],
    loin: { cloth: [[.78, .24], [.94, .12], [1.12, .0], [1.25, -.08], [1.24, .14], [1.12, .36], [1.14, .66, 1], [1.06, .58, 1], [1.03, .82, 1], [.95, .6, 1], [.9, .68, 1], [.85, .44], [.78, .38]], lines: [[[.82, .32], [1, .22], [1.2, .02]], [[1, .32], [1.02, .48], [1.03, .62]]], string: [[-.02, -.4], [.24, -.16], [.44, .06], [.42, .26], [.46, .42], [.42, .56]] },
  },
};
export function toyolSide(st) {
  const g = ctx({ ...st, x: st.x ?? 700, y: st.y ?? 900 }), A = SIDE[st.pose ?? "foot"]; if (!A) throw new Error(`toyolSide: no pose "${st.pose}" (have ${Object.keys(SIDE).join(", ")})`);
  const { k, p } = g, un = ([x, y]) => [x - g.X, y - g.Y], tgt = (a, d) => ({ ...d, ...(a ?? {}), to: a?.to ?? g.q(d.to) }), s = clamp(st.step ?? 0), kn = st.knees ?? [0, 0]; void un;
  const mir = (d) => (g.dir < 0 ? { ang: 180 - d.ang, tside: -(d.tside ?? 1), bend: -(d.bend ?? 1) } : {});
  let kneeN = [A.kneeN[0], A.kneeN[1] - A.lift[0] * kn[0]], kneeF = [A.kneeF[0], A.kneeF[1] - A.lift[1] * kn[1]], ankN = A.ankN, wN = 1, footN = A.footN, nearBehind = false;
  if (st.pose === "bent") { // one knee comes over the bed toward us: up behind the bed, over it, down on our side; it grows because it comes nearer
    const over = [[1.28, 1.3], [1.24, .7], [1.02, .46], [.9, 1.1], [.86, 1.86]], kk = [[1.34, -1.2], [1.42, -1.28], [1.36, -1.1], [1.24, -.78], [1.16, -.56]], c = s * 4, i = Math.min(3, Math.floor(c)), f = sm(c - i);
    if (s > 0) { ankN = mixP(over[i], over[i + 1], f); kneeN = add(mixP(kk[i], kk[i + 1], f), [0, -A.lift[0] * kn[0]]); wN = 1 + .32 * sm(s); footN = { ang: lerp(60, 118, sm(s * 1.4 - .3)), side: 1, curl: .5 * Math.sin(Math.PI * s) }; }
    nearBehind = s < .3;
  }
  const fA = (d) => ({ ...d, ang: g.dir < 0 ? 180 - d.ang : d.ang, side: g.dir * d.side, len: 1.15 });
  const L = (hip, knee, ank, d, o) => leg(g.b(hip), g.b(knee), g.q(ank), { ...p, out: 1, ...o, foot: { ...fA(d), curl: d.curl ?? st.toes ?? 0 } });
  const farLeg = L(A.hipF, kneeF, st.ankF ? [0, 0] : A.ankF, A.footF, { far: true, owner: "toy.legF", seed: 7 }), nearLeg = L(A.hipN, kneeN, ankN, footN, { w: wN, owner: "toy.legN", seed: 11 });
  const aN = tgt(st.armN, A.armN), aF = tgt(st.armF, A.armF), N = arm(g.b(A.shN), { ...aN, ...(st.armN?.ang === undefined ? mir(aN) : {}) }, { ...p, up: aN.up, bend: aN.bend, ang: aN.ang, tside: aN.tside, owner: "toy.armN", seed: 3, w: st.armN?.w ?? 1, size: st.armN?.size ?? 1 }), F = arm(g.b(A.shF), { ...aF, ...(st.armF?.ang === undefined ? mir(aF) : {}) }, { ...p, up: aF.up, bend: aF.bend, ang: aF.ang, tside: aF.tside, owner: "toy.armF", seed: 9, far: st.pose !== "bent", w: st.armF?.w ?? 1, size: st.armF?.size ?? 1 });
  const body = trunk(g, A) + loin(g, A.loin, st.t ?? 1);
  return pack({ behind: farLeg + F.arm + (nearBehind ? nearLeg : ""), trunk: body, front: (nearBehind ? "" : nearLeg + plate(g, A.hipN, .2, 21)) + N.arm + plate(g, A.shN, .19, 23), hands: { farUnder: F.hand.under, farOver: F.hand.over, under: N.hand.under, over: N.hand.over }, at: { handN: N.hand.at, handF: F.hand.at, elbowN: N.joint, elbowF: F.joint, kneeN: g.b(kneeN), kneeF: g.b(kneeF), hump: g.b([.8, -.95]) } }, st, headOpts(st, g, A.yaw));
}

// ================================================================ 2. flat on its belly
const BELLY = {
  // from the front, the body a little turned: for FLOOR
  front: {
    P: [[-.42, .1], [-.5, -.12], [-.42, -.36], [-.2, -.62], [.12, -.82], [.5, -.88], [.84, -.7], [1.02, -.36], [1.0, .02], [.8, .26], [.4, .34], [-.1, .32]],
    spine: [[.9, -.58, .055], [.72, -.8, .065], [.46, -.9, .07], [.2, -.86, .068], [-.02, -.74, .06], [-.2, -.58, .05]],
    lines: [[[.5, .2], [.66, 0], [.7, -.22]], [[.7, .16], [.84, -.02], [.88, -.22]], [[-.36, -.2], [-.2, -.34], [0, -.38]], [[.5, -.1], [.6, -.24], [.58, -.44]]], lights: [[[.56, .16], [.7, -.04], [.74, -.2], [.79, -.14], [.72, .06]]], shades: [[[.3, .2], [.6, .22], [1, 0], [1, .3], [.3, .4]]],
    crust: [[.9, -.3, .05], [-.3, -.26, .04]], coins: (x, y) => clamp(1.15 - (y + .3) * 2.2), flow: (x) => lerp(130, 70, clamp((x + .4) / 1.4)),
    hipN: [.84, -.02], kneeN: [1.14, -1.14], ankN: [1.4, .2], hipF: [.0, -.3], kneeF: [-.98, -1.1], ankF: [-1.26, .2], footN: { ang: 70, side: -1 }, footF: { ang: 112, side: 1 },
    sh: { L: [-.34, -.02], R: [.6, .02] }, rest: { L: { to: [-.62, .66], ang: 100, tside: -1 }, R: { to: [.92, .62], ang: 74, tside: 1 } }, bend: { L: 1, R: -1 }, up: [.92, 1.2], reachUp: [.9, 1.5], yaw: 0, near: "R",
    loin: { cloth: [[.72, .1], [.9, -.1], [1.04, -.34], [1.05, -.02], [.98, .2], [1.12, .36, 1], [1.02, .37, 1], [1.0, .48, 1], [.86, .36], [.74, .3]], lines: [[[.76, .2], [.9, .08], [1.02, -.12]]], string: [[-.5, .14], [-.2, .3], [.2, .33], [.5, .24], [.56, .4], [.66, .5]] },
  },
  // from the side: for FLICK
  side: {
    P: [[-0.05, -.2], [0.06, -.42], [0.2, -.64], [0.4, -.8], [0.62, -.78], [0.82, -.58], [0.98, -.3], [1.08, .02], [1.08, .28], [0.96, .42], [0.65, .42], [0.29, .4], [0.07, .28]],
    spine: [[1.02, -.2, .05], [0.89, -.48, .055], [0.73, -.7, .06], [0.55, -.83, .065], [0.36, -.8, .06], [0.2, -.66, .052], [0.09, -.48, .044]],
    lines: [[[0.33, .26], [0.4, 0], [0.39, -.24]], [[0.46, .28], [0.55, .04], [0.53, -.22]], [[0.59, .28], [0.68, .06], [0.68, -.16]], [[0.1, -.3], [0.22, -.2], [0.32, -.24]]], lights: [[[0.37, .22], [0.44, .0], [0.43, -.2], [0.47, -.14], [0.48, .06]], [[0.5, .24], [0.58, .04], [0.58, -.16], [0.61, -.1], [0.62, .08]]], shades: [[[0.22, .28], [0.58, .3], [0.94, .24], [1.08, .1], [1.08, .45], [0.29, .45]]],
    crust: [[0.84, -.1, .05], [0.26, -.36, .04]], coins: (x, y) => clamp(1.1 - (y + .3) * 2.4), flow: (x) => lerp(140, 50, clamp(x / 1.4)),
    hipN: [.9, .1], kneeN: [.4, -1.3], ankN: [1.06, .5], hipF: [.7, -.1], kneeF: [.86, -1.44], ankF: [1.4, .3], footN: { ang: 160, side: -1 }, footF: { ang: 170, side: -1 },
    sh: { L: [-.02, -.1], R: [.44, .0] }, rest: { L: { to: [-.62, .56], ang: 130, tside: 1 }, R: { to: [.34, .72], ang: 170, tside: 1 } }, bend: { L: 1, R: -.6 }, up: [.8, 1.4], reachUp: [.86, 1.5], yaw: -55, near: "R",
    loin: { cloth: [[.74, .2], [.86, .02], [1.0, -.18], [1.1, .02], [1.08, .28], [1.12, .46, 1], [1.0, .44, 1], [.94, .54, 1], [.8, .42]], lines: [[[.8, .28], [.94, .14], [1.05, 0]]], string: [[.06, -.4], [.24, -.16], [.3, .1], [.22, .34], [.26, .5], [.36, .56]] },
  },
};
export function toyolBelly(st) {
  const A = BELLY[st.view ?? "front"]; if (!A) throw new Error(`toyolBelly: no view "${st.view}" (have front, side)`);
  const g = ctx({ ...st, x: st.x ?? 560, y: st.y ?? 960 }), p = g.p, kn = st.knees ?? [0, 0], tw = Math.max(0, Math.sin(clamp(st.twitch ?? 0) * Math.PI * 2)), which = st.reach ? st.arm ?? "L" : null;
  const fA = (d, c) => ({ ...d, ang: g.dir < 0 ? 180 - d.ang : d.ang, side: g.dir * d.side, len: 1.1, curl: c }), sd = (b) => b * g.dir;
  const nearLeg = leg(g.b(A.hipN), g.b([A.kneeN[0], A.kneeN[1] - .13 * kn[0]]), g.q(A.ankN), { ...p, foot: fA(A.footN, .15 + .85 * tw), owner: "toy.legN", seed: 11 }), farLeg = leg(g.b(A.hipF), g.b([A.kneeF[0], A.kneeF[1] - .13 * kn[1]]), g.q(A.ankF), { ...p, far: st.view === "side", foot: fA(A.footF, .15 + .55 * tw), owner: "toy.legF", seed: 7 });
  const one = (s) => { const r = A.rest[s], on = which === s, a = on ? 1 : 0, dst = on ? st.reach : g.q(r.to), sh = g.b(A.sh[s]), ang = on ? st.ang ?? (st.view === "side" ? (g.dir < 0 ? 24 : 156) : clamp(Math.atan2(dst[1] - g.Y - .1 * g.k, (dst[0] - g.X)) / D, 40, 140) + (g.dir > 0 ? 8 : -8)) : (g.dir < 0 ? 180 - r.ang : r.ang);
    return arm(sh, { to: dst, hand: on ? st.hand ?? "push" : "flat", u: on ? st.u : undefined, poseTo: on ? st.poseTo : undefined }, { ...p, ang, tside: (on ? st.tside ?? 1 : r.tside) * g.dir, bend: sd(A.bend[s]), up: a ? A.reachUp : A.up, owner: "toy.arm" + s, seed: s === "L" ? 9 : 3 }); };
  const L = one("L"), R = one("R"), body = trunk(g, A) + loin(g, A.loin, st.t ?? 1), side = st.view === "side";
  return pack({ behind: farLeg + (side ? "" : nearLeg), trunk: body, mid: L.arm + plate(g, A.sh.L, .16, 25) + (side ? "" : R.arm + plate(g, A.sh.R, .18, 23)), front: side ? nearLeg + plate(g, A.hipN, .2, 21) + R.arm + plate(g, A.sh.R, .18, 23) : "", hands: { farUnder: "", farOver: "", under: L.hand.under + R.hand.under, over: L.hand.over + R.hand.over }, at: { handL: L.hand.at, handR: R.hand.at, chin: g.q([0, .5]), kneeN: g.b(A.kneeN), kneeF: g.b(A.kneeF) } }, st, headOpts(st, g, A.yaw));
}

// ================================================================ 3. its shadow (WALL 13): ONE flat shape in two soft tones; it climbs up the wall: knees, hump, head, then the ears reach the roof and bend along its slope
export function toyolShadow(st) {
  const x = st.x ?? 430, y0 = st.y ?? 1560, cy = st.ceilingY ?? 420, g = clamp(st.grow ?? 1), k = st.k ?? (y0 - cy) * .33, sl = st.slope ?? 0, t = st.t ?? 1, col = st.col ?? "#070a14", a = st.a ?? .82, roofY = (X) => cy + (X - x) * Math.tan(sl * D);
  // each part climbs in its own window, joint by joint; nothing scales: the whole shape rises from below and unfolds
  const kn = sm((g - .02) / .4), hu = sm((g - .16) / .46), he = sm((g - .32) / .43), er = sm((g - .62) / .38), P = (u, v) => [x + u * k, y0 - v * k], dn = (v, w, from) => lerp(from, v, w);
  const kneeY = dn(2.35, kn, -.25), humpY = dn(1.72, hu, -.9), headY = dn(1.12, he, -.6), sway = .02 * Math.sin(t * .9);
  const parts = [], add = (d) => parts.push(d);
  for (const s of [-1, 1]) {
    const K = P(s * lerp(.62, 1.02, kn), kneeY + (s > 0 ? .1 : 0)), H = P(s * .3, Math.max(-.6, humpY - .55)), A = P(s * 1.12, -.12), S = P(s * .42, headY + .22), W = P(s * .55, -.1), E0 = P(s * lerp(.6, .86, he), Math.max(-.3, headY + .42));
    add(TK.limb([H, K, A], [.26 * k, .24 * k, .14 * k], { k, flat: "#000", coins: 0, bow: [.03, -.04] }).svg.match(/ d="([^"]+)"/g).map((q) => q.slice(4, -1)).join(""));
    add(TK.limb([S, E0, W], [.22 * k, .2 * k, .13 * k], { k, flat: "#000", coins: 0 }).svg.match(/ d="([^"]+)"/g).map((q) => q.slice(4, -1)).join(""));
  }
  const HP = [[-.66, -.5], [-.68, -.14], [-.58, .16], [-.36, .38], [-.16, .47], [-.06, .55], [.05, .47], [.2, .44], [.42, .3], [.6, .08], [.67, -.2], [.6, -.55], [0, -.7]];
  add(path(HP.map(([u, v]) => P(u + sway * .3, humpY + v))));
  add(path([[-.62, humpY - .2], [0, humpY], [.62, humpY - .2], [.6, lerp(humpY, headY, .5)], [.44, headY - .1], [0, headY - .3], [-.44, headY - .1], [-.6, lerp(humpY, headY, .5)]].map(([u, v]) => P(u, v))));
  const HE = [[-.5, .02], [-.47, .16], [-.36, .27], [-.2, .3], [0, .27], [.2, .3], [.36, .27], [.47, .16], [.5, .02], [.4, -.14], [.28, -.24], [.22, -.42], [.08, -.52], [-.08, -.52], [-.22, -.42], [-.28, -.24], [-.4, -.14]];
  add(path(HE.map(([u, v]) => P(u, headY + v))));
  // ears: up beside the hump, then along the roof. A leaf typed along a line that turns where the roof is
  for (const s of [-1, 1]) {
    const R = P(s * .36, headY + .16), L = (2.05 + (s < 0 ? 1 : -1) * Math.tan(sl * D) * 1.5) * k * er, n = 16, C = [R]; let X = R[0], Y = R[1]; if (er < .04) continue;
    for (let i = 0; i < n; i++) { const roof = roofY(X) + .1 * k, near = sm(1 - (Y - roof) / (.5 * k)), up = -90 + s * (9 + 5 * Math.sin(i * .5 + t * .6)), al = s > 0 ? sl : sl - 180, an = lerp(up, al, near); X += Math.cos(an * D) * L / n; Y = Math.max(roofY(X) + .06 * k, Y + Math.sin(an * D) * L / n); C.push([X, Y]); }
    const W = (u) => k * (u < .5 ? lerp(.1, .19, sm(u * 2)) : lerp(.19, .015, (u - .5) * 2)), Q = tubePts(C, W, { tip: false }), m = C.length; void m;
    // two tears in the lower edge
    add(path(Q.map((p, i) => { const j = s > 0 ? Q.length - 1 - i : i; return (j === 10 || j === 13) ? [lerp(p[0], C[Math.min(n, j)][0], .75), lerp(p[1], C[Math.min(n, j)][1], .75), 1] : p; })));
  }
  const id = TY.uid("sh"), all = parts.map((d) => `<path d="${d}"/>`).join(""), so = k * .035, use = (dx, dy, o, w) => `<use href="#${id}" x="${f1(dx)}" y="${f1(dy)}" fill="${col}" stroke="${col}" stroke-width="${f1(w)}" opacity="${f1(o)}"/>`;
  // soft, without a blur: a wider pale tone, then the core. Each tone is one group, so overlaps never show
  const clip = st.clip === false ? "" : `<clipPath id="${id}c"><path d="M-400 ${f1(roofY(-400))}L1600 ${f1(roofY(1600))}V${f1(y0)}H-400Z"/></clipPath>`;
  let s = `<defs><g id="${id}" stroke-linejoin="round">${all}</g></defs>${clip}<g${clip ? ` clip-path="url(#${id}c)"` : ""}><g opacity="${f1(a * .45)}">${use(so * .6, so * .4, 1, so * 2.2)}</g><g opacity="${f1(a)}">${use(0, 0, 1, 1)}</g>`;
  // coins slide like scales in its back: a few dull glints that come and go
  const fl = clamp(st.flecks ?? 1); if (fl > 0) for (let i = 0; i < 26; i++) { const h = (n) => hash(i + 3, n), r = i % 6, q = ((h(1) + t * (.1 + .05 * (r % 2))) % 1), u = -.5 + r * .2 + (h(2) - .5) * .1, v = .34 - q * .8 - Math.abs(u) * .35, on = Math.sin(Math.PI * q) * clamp((hu - .3) * 2) * fl * (.35 + .65 * Math.max(0, Math.sin(t * (1.6 + h(3)) + i * 2.1))); if (on < .08) continue; const [cx, cy2] = P(u, humpY + v), R = k * .05; s += `<path d="M${f1(cx - R)} ${f1(cy2 + R * .1)}C${f1(cx - R * .8)} ${f1(cy2 - R * .8)} ${f1(cx + R * .8)} ${f1(cy2 - R * .8)} ${f1(cx + R)} ${f1(cy2 + R * .1)}C${f1(cx + R * .6)} ${f1(cy2 - R * .4)} ${f1(cx - R * .6)} ${f1(cy2 - R * .4)} ${f1(cx - R)} ${f1(cy2 + R * .1)}Z" fill="${M.coinL}" opacity="${f1(on * .75)}"/>`; }
  return { svg: s + "</g>", at: { head: P(0, headY), kneeL: P(-1.02, kneeY), kneeR: P(1.02, kneeY) } };
}


// ================================================================ clicks: when a joint snaps (0..1 of the move), for the sound
const CLICKS = { step: [.12, .3, .52, .76, .98], knees: [0, .5], turn: [0], push: [.1, .55], unfold: null, fold: null, shadow: [.08, .2, .34, .5, .66, .82, .95] };
export { CLICKS };
