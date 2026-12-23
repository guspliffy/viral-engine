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
  const k = o.k, L = k * .5 * (o.len ?? 1), w = k * .085 * (o.w ?? 1), sd = o.side ?? 1, lw = o.lw ?? TK.lwOf(k) * .8, tn = tones(o), rim = o.rim === undefined ? TK.RIM : o.rim, lamp = o.lamp === undefined ? TK.LAMP : o.lamp, cu = o.curl ?? 0;
  const S = ([x, y]) => { const q = TK.rot([x * L, y * L * sd], o.ang ?? 0); return [a[0] + q[0], a[1] + q[1]]; };
  const sole = path([[-.12, -.16], [.12, -.17], [.36, -.1], [.6, -.06], [.72, .06], [.6, .2], [.3, .17], [0, .24], [-.24, .25], [-.32, .1]].map(S));
  const toes = [[.02, -.2, .9], [.07, -.02, 1], [.13, .17, .86]].map(([by, sp, l], i) => { const c = cu * (i === 1 ? 1 : .75), up = -.1 - c * .26; return { P: [[.5, by], [.5 + .22 * l, by + sp * .35 + up * .8], [.5 + (.44 - c * .1) * l, by + sp * .8 + .05 + c * .1]], hook: [[.5 + (.43 - c * .1) * l, by + sp * .8 + .04 + c * .1], [.5 + (.6 - c * .16) * l, by + sp + .02 + c * .1], [.5 + (.7 - c * .28) * l, by + sp + .16 + c * .16]] }; });
  const hooks = toes.map((t) => `<path d="${path(tubePts(sample(t.hook.map(S), 4), (s) => w * .62 * Math.max(.07, (1 - s) ** .75), { root: true }))}" fill="${o.flat ?? mix(M.claw, NIGHT, (o.dark ?? 0) * .6)}" stroke="${o.flat ?? E.ink}" stroke-width="${f1(lw * .7)}"/>`).join("");
  const ds = [sole, ...toes.map((t) => path(tubePts(sample(t.P.map(S), 4), (s) => w * lerp(1, .82, s))))];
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
const headOf = (o) => (T.toyolHead ? T.toyolHead(o) : (() => { const k = o.k, ya = Math.abs(o.yaw ?? 0) / 90, s = Math.sign(o.yaw || 1), P = [[-.5 + .1 * ya, 0], [-.42, -.22], [-.1, -.3], [.3, -.26], [.5 + .12 * ya, -.05], [.46 + .1 * ya, .18], [.1, .27], [-.4, .2]].map(([x, y]) => [o.x + s * x * k, o.y + y * k]); return { back: "", front: `<path d="${path(P)}" fill="${o.flat ?? "#3d352c"}" stroke="${o.flat ?? E.ink}" stroke-width="5"/>` + (o.flat ? "" : `<circle cx="${o.x}" cy="${o.y - 5}" r="7" fill="${E.red}"/>`) + TK.ear({ x: o.x + s * .3 * k, y: o.y - .05 * k, k: k * .8, side: 1, t: o.t ?? 0, flat: o.flat }), at: {} }; })());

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
const headOpts = (st, g, yaw, h = {}) => ({ x: g.X, y: g.Y, k: g.k, yaw: st.yaw ?? yaw * g.dir, pitch: st.pitch ?? 0, t: st.t ?? 1, seed: st.seed, rim: st.rim, lamp: st.lamp, coat: st.coat, dark: st.dark, flat: st.flat, look: st.look, jaw: st.jaw, ...(st.head ?? {}), ...h });
const pack = (o, st, head) => { const H = st.head === false ? { back: "", front: "", at: {} } : headOf(head), h = o.hands; return { ...o, head: H.back + H.front, body: o.trunk + H.back + H.front, svg: o.behind + h.farUnder + o.trunk + H.back + H.front + h.farOver + o.front + h.under + h.over, at: { ...o.at, head: H.at } }; };

// ================================================================ 1. from the side
const SIDE = {
  foot: {
    P: [[.1, -.16], [.3, -.36], [.44, -.64], [.62, -.86], [.86, -.93], [1.08, -.8], [1.22, -.52], [1.27, -.16], [1.24, .16], [1.12, .38], [.95, .42], [.84, .3], [.78, .1], [.66, .06], [.5, .16], [.34, .2], [.14, .16]],
    spine: [[1.23, -.44, .05], [1.12, -.72, .055], [.95, -.9, .06], [.74, -.92, .06], [.55, -.8, .055], [.42, -.6, .045], [.31, -.42, .035]],
    lines: [[[.42, -.02], [.56, -.2], [.62, -.42]], [[.55, .06], [.7, -.12], [.76, -.36]], [[.7, .02], [.84, -.14], [.89, -.34]], [[.84, .14], [.98, 0], [1.02, -.2]], [[.2, -.14], [.3, -.02], [.3, .1]], [[.9, .36], [1.02, .22], [1.18, .16]]],
    lights: [[[.46, 0], [.6, -.18], [.66, -.36], [.7, -.3], [.62, -.1]], [[.62, .02], [.76, -.12], [.81, -.3], [.85, -.24], [.77, -.06]]], shades: [[[.78, .1], [.9, -.02], [1.1, .02], [1.26, .1], [1.2, .4], [.9, .44]]],
    crust: [[1.1, -.2, .05], [.4, -.2, .035]], coins: (x, y) => clamp(1.15 - (y + .42) * 2.6), flow: (x) => lerp(150, 60, clamp((x - .4) / .8)),
    hipN: [1.02, .14], kneeN: [.42, -1.22], ankN: [.86, .9], hipF: [.92, .02], kneeF: [1.08, -1.4], ankF: [1.18, 1.0], shN: [.66, -.34], shF: [.36, -.24],
    armN: { to: [.42, .86], hand: "hold", ang: 180, tside: 1, bend: 1, up: [.72, 1.5] }, armF: { to: [.1, .8], hand: "hold", ang: 10, tside: -1, bend: -1, up: [.8, 1.55] }, footN: { ang: 150, side: -1 }, footF: { ang: 160, side: -1 }, yaw: -80, lift: [.16, .13],
  },
  bent: {
    P: [[-.2, -.2], [-.1, -.42], [.14, -.68], [.42, -.9], [.74, -.98], [1.02, -.84], [1.2, -.54], [1.26, -.16], [1.18, .2], [1.02, .42], [.8, .4], [.66, .2], [.42, .28], [.1, .22]],
    spine: [[1.13, -.66, .05], [.96, -.9, .06], [.72, -1, .065], [.46, -.94, .062], [.22, -.78, .055], [.04, -.58, .045]],
    lines: [[[.5, .1], [.66, -.1], [.7, -.34]], [[.66, .12], [.82, -.06], [.87, -.3]], [[.82, .24], [.96, .08], [1.01, -.12]], [[.1, -.36], [.24, -.26], [.42, -.24]], [[.98, .4], [1.06, .24], [1.2, .14]]],
    lights: [[[.55, .08], [.7, -.1], [.75, -.3], [.79, -.24], [.71, -.02]], [[.72, .16], [.87, -.02], [.92, -.22], [.96, -.16], [.88, .06]]], shades: [[[.72, .24], [.9, .16], [1.1, .16], [1.24, .02], [1.2, .4], [.8, .46]]],
    crust: [[1.1, -.24, .05], [.3, -.36, .04]], coins: (x, y) => clamp(1.1 - (y + .4) * 2.4), flow: (x) => lerp(140, 60, clamp(x / 1.1)),
    hipN: [1.0, .16], kneeN: [1.34, -1.2], ankN: [1.28, 1.3], hipF: [.3, -.3], kneeF: [-.72, -1.2], ankF: [-1.02, 1.3], shN: [.78, -.26], shF: [-.24, -.2],
    armN: { to: [.62, .92], hand: "hold", ang: 180, tside: 1, bend: 1, up: [.85, 1.35] }, armF: { to: [-.82, 1.12], hand: "flat", ang: 120, tside: 1, bend: -1, up: [.85, 1.45] }, footN: { ang: 60, side: 1 }, footF: { ang: 130, side: -1 }, yaw: -60, lift: [.14, .12],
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
  const body = trunk(g, A);
  return pack({ behind: farLeg + F.arm + (nearBehind ? nearLeg : ""), trunk: body, front: (nearBehind ? "" : nearLeg) + N.arm, hands: { farUnder: F.hand.under, farOver: F.hand.over, under: N.hand.under, over: N.hand.over }, at: { handN: N.hand.at, handF: F.hand.at, elbowN: N.joint, elbowF: F.joint, kneeN: g.b(kneeN), kneeF: g.b(kneeF), hump: g.b([.8, -.95]) } }, st, headOpts(st, g, A.yaw));
}
