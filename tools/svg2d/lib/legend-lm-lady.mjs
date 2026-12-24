// Until one o'clock: LADY MIDDAY, ready poses for the shot writer. Truth = design/ref/lady-big-v2. L1 (Opus), 24 Dec 2026. Parts: folklore/cast/midday-{face,body,parts}.mjs
// ============================== USAGE ==============================
//   import * as LD from "./legend-lm-lady.mjs";    per frame first: LL.resetIds(); LL.mood(..)
//   Every pose: (o) -> { back, front, top, at }   DRAW: set, r.back, the boy, r.front, r.top. Every default is its LP number.
//   COMMON o:  t (seconds) | calm 0..1 (1 = moves in the wave of the field, 0 = the wind has stopped, she stands still) | sway (-1..1 instead of the wind) | x, y, k (centre and height of her FACE)
//     yaw (- = her face turns to screen left), roll (180 = upside down), pitch | lookAt: [px, py] (both pupils to that point: his eyes, nearly always) or look: [-1..1, -1..1]
//     mouth: { shape: "rest" | "wait" (open, waiting) | "a" | "o" | "m", open 0..1 }   or  mouth: LD.say(v, t)  with any talk value v 0..1 (for the lips BEFORE him: v of t + 0.15)
//     gape 0..1 (15: the tall black hole) | crumbs 0..1 (clay falls while she speaks) | dim 0..1 (face dark in the hood; .86 = only the eyes) | dark 1 | -1 (which half is in shadow)
//   at: eyeL, eyeR, mouth, chin, tip, crown (px); poses with the blade round his neck also: edge(u) (0 = left, .5 = under his chin, 1 = right: for a tear, a thread, a glint), blade [x, y], lift (px to raise HIS head), grip
//   THE BLADE: near 0..1 = LP.BLADE[shot] (ramp it from [0] to [1]; 0 far left, .3 a hand away, .6 on the cloth, .9 at the skin, 1 = lifts the chin by at.lift). shine 0..1 moves the light along the edge.
//
//   far({ at: LP.VIEWS.STRIP.people.lady })   5B, 6, 7B (SHIRT.people.lady, CART.people.lady7): white in the heat; k decides how much is seen. heat 0..1
//   tree()                8: upright and stooped behind the cart, hemY = where the wheat hides her
//   ground({ u })         10: 0 = high as a church, sun behind the hood .. 1 = bowed down, face at GROUND.ladyDown. Give u LINEAR in time over 2.5 s or more, it eases itself. Her sickle hangs in her hand (at.grip)
//   ear({ view })         view "EAR" (1) | "ROUND" (11B, 16) | "STILL" (21B) | "FACE" (18, 19, 20B): arched over him, blade round his neck
//   lips()                2: mouth, nose, chin; the eyes stay in the dark (veil 1)
//   belt({ pan, hat8, drop })   4: pan 0 (biggest hat) .. 1 (empty loop); 14B: hat8 0..1 her hands tie his hat into the loop; 29: hat8 1 + drop 0..1 it falls out. at.loop, at.hat. Fills the whole frame. swing: (i) => deg of hat i, loopTurn (rad, turns on its string), loopSwing (deg)
//   nails()               13: the face from the front; board and fibres of the set go over it
//   chin({ gape })        15: gape 0..1 also drives near .7 -> 1 (or give near)
//   stroke({ u, p, along })   16: ROUND + one black finger: u 0 .. .35 comes to p = [x, y], .35 .. 1 strokes by along = [dx, dy]. at.finger
//   edge()                22: hanging sickle and a bit of cloth at the left edge, still (calm 0 is the default)
//   hem({ lift, hooves }) 9B: lift 0..1 (one gust: LL.gust), hooves 1; 23: lift 1, hooves 2. She never steps. shade: false = without the shadow on the earth
//   hoodTip({ u, p })     24: the tip of the hood slides up to p
//   down({ view, come, shake })   25 "DOWN", 28 "TEAR": upside down from above. come 0..1 brings her in; shake -1..1 slow head shake (Math.sin(t * 2) * .8). blade: false = without arm and sickle. neckAt, handle: [x, y], r: his neck, her grip, size of the sickle, when he stands elsewhere
//   back()                26, 27B: white back and hood from behind, left edge
//   beside()              14A: { body, head }: her hood at the left edge from the side, the torn edge toward him
//   turn({ u })           29B: the body is still, the head turns 0..180 degrees; linear u over 2 s or more. dir 1 = over the right shoulder
//   above({ s })          3: s 9 -> 1, straight from above, scale about ABOVE.centre. It draws the boy as his hat (hat: false = without)
//   reflection({ near, ripple })   12A: in the black water
//   shadow({ from, to, w, w2, u, sickle, side, on })  -> { svg, on }: her hard shadow from the feet to the tip of the hood; u 0..1 slides it out; on: { clip: "path d of his body", feet: [x, y], at: 0..1, h: px } climbs up him:
//                         30: set, shadow.svg, the little one, shadow.on
//   Pieces: ring(neckX, neckY, neckW, near, { grip }), sickle({ grip, ang, r, sweep, k }), face(o).
//   WEIGHT (KB): ear 220-240, ground 190-255, stroke 250, tree 185, turn 115-190, belt 155-205, chin / FACE / STILL / down 135-145, lips 130, nails 115, reflection 115, above 100, back 95, edge 50, hem 40, far 3, shadow 6
//   PROOF: node tools/svg2d/lib/legend-lm-lady-proof.mjs [face | poses | moves]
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
const GAP = knots([[0, 1.9], [0.3, 1.05], [0.6, 0.42], [0.9, 0.06], [1, -0.02]]);
export function ring(neckX, neckY, neckW, near = 0.6, o = {}) {
  const k = o.k ?? neckW * 3.2, lift = (o.lift ?? neckW * 0.3) * sm(0.9, 1, near), w = neckW * (o.wide ?? 0.62), rx = o.r ?? neckW * 2.75, ry = rx * (o.flat ?? 0.6), yE = neckY + neckW * GAP(near) - lift, away = sm(0.34, 0, near) * neckW, cx = neckX + neckW * 0.12 - 3.4 * away, cy = yE - ry + w * 0.5;
  const a0 = o.a0 ?? 188, a1 = o.a1 ?? -14, s0 = [cx + rx * Math.cos(a0 * D2R), cy + ry * Math.sin(a0 * D2R)], grip = o.grip ? add(o.grip, [-3.4 * away, 1.2 * away]) : [s0[0] - k * 0.1, s0[1] - k * 0.42], dg = dist(grip, s0) || 1, tang = lp(s0, grip, Math.min(0.5, (k * 0.15) / dg));
  const s = B.sickle({ cx, cy, rx, ry, a0, a1, w, tang, grip, k, split: false, flat: 0.5, shine: o.shine ?? 0.5 });
  return { back: "", front: s.front, handle: s.handle, edge: (u) => s.edge(clamp((a0 - lerp(170, 0, u)) / (a0 - a1))), at: { lift, y: yE, grip, end: s.at.end, dir: s.at.dir, tip: s.at.tip, touch: [neckX, yE] } };
}
// ---- the sickle in a hanging hand (flat to us): grip, ang = the way from the handle to the blade
export function sickle({ grip, ang = 80, r = 150, sweep = 215, side = "left", k = 300, w, shine = 0.5 } = {}) {
  const d = [Math.cos(ang * D2R), Math.sin(ang * D2R)], s = side === "left" ? 1 : -1, tang = add(grip, d, k * 0.2), st = add(tang, d, k * 0.12), n = [d[1] * s, -d[0] * s], c = add(add(st, n, r), d, r * 0.25), a0 = Math.atan2(st[1] - c[1], st[0] - c[0]) / D2R, R0 = dist(st, c);
  const q = B.sickle({ cx: c[0], cy: c[1], rx: R0, a0, a1: a0 - s * sweep, w: w ?? r * 0.24, tang, grip, k, shine }); return { back: "", front: q.front + q.handle, blade: q.front, handle: q.handle, edge: q.edge, at: { grip, tip: q.at.tip, centre: c, end: q.at.end } };
}
// ---- one arm with a hand; hold = a sickle result (the fist closes round its handle)
export function limb({ sh, el, grip, ang, hk, pose = "hang", flip = 1, k, sw, owner, w, seed, sleeve = true, edge, holding, curl, hand: withHand = true }) {
  const off = { grip: [0.5, 0.06], hook: [0.72, 0.18], tie: [0.84, 0.14] }[pose] ?? [0, 0], wr = add(grip, rot([-off[0] * hk, -off[1] * hk * flip], ang)), A = B.arm({ sh, el, wr, k, w, wind: sw, seed, owner, edge, hold: holding }), H = withHand ? B.hand({ wr, ang, hk, pose, flip, k, owner, curl }) : { back: "", front: "", at: {} };
  const s1 = lp(sh, el, 0.62), sl = sleeve ? B.drape({ pts: [add(sh, [0, -k * 0.06]), lp(sh, el, 0.3), s1], w: [k * 0.12, k * 0.17, k * 0.175], k, folds: 8, seed: 5 + (seed ?? 1), wind: sw, hem: "torn", tear: 0.09, gather: 0.7, light: [-0.05, -0.03] }).svg : "";
  return { arm: A.svg, sleeve: sl, hand: H, wr };
}
// ---- the whole lady, bowed or upright. All points in screen px. Returns layers
function body(o) {
  const { S, k, sw, bend = 1, belt, hem, wS = 0.44, wB = 0.26, wH = 0.56, hem: _h, hemKind = "roots", hats = [0, 1, 2], seed = 1, mantleW = wS, tilt = 0, hole = true, t = 0 } = o; void bend; void _h; void t;
  const skirt = B.drape({ pts: [belt, lp(belt, hem, 0.4), hem], w: [k * wB, k * lerp(wB, wH, 0.55), k * wH], k, folds: o.folds ?? 26, seed: seed + 3, wind: sw, hem: hemKind, tear: 0.09 }), chest = B.drape({ pts: [add(S, [0, k * 0.2]), lp(S, belt, 0.6), add(belt, [0, k * 0.04])], w: [k * wS * 0.86, k * lerp(wS, wB, 0.5), k * wB * 1.02], k, folds: 11, seed: seed + 9, wind: 0, hem: "none", gather: 0.3 });
  const rp = [skirt.tube.at(0, 1.1), add(belt, [0, k * 0.045]), skirt.tube.at(0, -1.1)], R = B.rope({ pts: rp, w: k * 0.032, k, wind: sw }); let hs = "";
  const H = [[0.8, 0.26, 0.66, 1], [0.95, 0.2, 0.5, 2], [0.83, 0.72, 0.46, 3], [0.62, 0.4, 0.34, 4], [0.1, 0.26, 0.55, 5], [0.24, 0.42, 1, 6]]; for (const i of hats) { const [u, len, sz, sd] = H[i], a = R.tube.at(u, 0); hs += B.hangHat({ at: a, len: len * k + 0.1 * k * sz, hk: k * 0.56, size: sz, fine: o.fine, seed: sd, roll: 5 * sw * (1 + 0.2 * i) + 3 * jit(i, 4), k, band: i % 2 ? M.cordD : undefined }).svg; }
  const knot = R.tube.at(0.42), tl = [0, 1].map((i) => B.cord([knot, add(knot, [(i ? 0.05 : -0.03) * k + sw * 0.02 * k, k * 0.22]), add(knot, [(i ? 0.03 : -0.05) * k + sw * 0.05 * k, k * (0.42 + 0.1 * i)])], k * 0.026, k)).join("");
  const mt = B.mantle({ c: S, w: k * mantleW * 1.24, h: k * 0.58, k, wind: sw, tilt, seed: seed + 2 });
  return { skirt: skirt.svg, chest: chest.svg, belt: R.svg + tl + hs, mantle: mt.svg, at: { ...mt.at, belt, low: skirt.low, rope: R.tube } };
}
const headArgs = (o) => ({ t: o.t ?? 0, look: o.look, lookAt: o.lookAt, mouth: o.mouth, gape: o.gape, crumbs: o.crumbs, pitch: o.pitch, dark: o.dark, dim: o.dim, tip: o.tip });
// THE BOWED LADY: shoulders upper left, the neck goes over in one long curve, the face hangs at the right of his
function bowed(o, D) {
  const sw = swayOf(o, D.head[0]), k = o.k ?? D.head[2], hx = (o.x ?? D.head[0]) + sw * 0.03 * k, hy = (o.y ?? D.head[1]) + Math.abs(sw) * 0.008 * k, kb = D.kb ?? k, S = add(o.S ?? D.S, [sw * 0.012 * kb, 0]), yaw = o.yaw ?? D.yaw, roll = (o.roll ?? D.roll) + sw * 1.6;
  const F = face({ ...headArgs(o), x: hx, y: hy, k, yaw, roll, wind: sw, dim: o.dim ?? D.dim, dark: o.dark ?? D.dark });
  const bl = add(S, [-0.12 * kb, 0.78 * kb]), hm = add(S, [-0.1 * kb, (D.hemY ?? 3.4) * kb]), Bd = D.noBody ? null : body({ S, k: kb, sw, belt: bl, hem: hm, hats: o.hats ?? D.hats ?? [0, 2], tilt: D.tilt ?? 8, wH: D.wH });
  const top = (o.neckTop ?? D.top).map((p, i) => add(p, [sw * k * 0.02 * (i + 1), 0])), en = F.at.neck, start = Bd ? add(S, [-0.06 * kb, 0.12 * kb]) : S;
  const N = B.neck({ pts: [start, ...top, en], w: D.wN ?? [k * 0.37, k * 0.27, k * 0.205, k * 0.18, k * 0.175, k * 0.17], k: Math.min(k, kb * 1.1), seed: 2, wind: sw });
  return { sw, k, kb, F, Bd, N, S, back: (Bd ? Bd.skirt + Bd.chest + Bd.belt : ""), head: N.svg + (Bd ? B.cowl(N.tube, kb, { wind: sw }) : "") + F.svg };
}
function withSickle(o, W, D) { // her left-screen arm with the sickle round his neck
  const { neck, nw, handle } = D, near = o.near ?? D.near ?? 0.6, r = ring(neck[0], neck[1], nw, near, { grip: o.grip ?? handle, k: D.sk ?? W.k * 0.8, lift: o.lift, shine: o.shine ?? 0.5 + 0.35 * W.sw, r: D.r, a0: D.a0, a1: D.a1 }), dir = r.at.dir;
  const sh = W.Bd ? W.Bd.at.l : D.sh, el = o.elbow ?? (D.el && add(D.el, [(r.at.grip[0] - handle[0]) * 0.55, 0])) ?? add(lp(sh, r.at.grip, 0.52), [-0.16 * W.kb, 0]), hk = D.hk ?? W.kb * 0.3, L = limb({ sh, el, grip: r.at.grip, ang: D.ha ?? (dir + 180) * 0 + 78, hk, pose: "grip", flip: D.flip ?? -1, k: W.kb, sw: W.sw, holding: "sickle", edge: D.edge ?? !W.Bd, sleeve: !!W.Bd, seed: 1 });
  return { r, L };
}
export function ear(o = {}) {
  const view = o.view ?? "EAR", P = V[view], D = { EAR: { head: V.EAR.people.lady, S: [272, 560], top: [[375, 420], [520, 345], [675, 395], [755, 540]], yaw: -20, roll: 22, neck: [390, 1400], nw: 112, handle: [92, 1176], el: [30, 905], near: 0.57, a1: 2 },
    ROUND: { head: V.ROUND.people.lady, S: [300, 500], top: [[405, 355], [550, 285], [710, 330], [800, 450]], yaw: -20, roll: 19, neck: [420, 1318], nw: 106, handle: [78, 1216], el: [44, 880], near: 0.3 },
    STILL: { head: V.STILL.people.lady, S: [440, -340], top: [[620, -230], [850, -150], [1000, 60]], yaw: -34, roll: 12, neck: [500, 1300], nw: 176, handle: [40, 1130], sh: [-60, 560], el: [-70, 850], hk: 150, noBody: true, near: 0.95, sk: 430, a1: 16 },
    FACE: { head: V.FACE.people.lady, S: [430, -420], top: [[630, -280], [860, -190], [1010, 20]], yaw: -38, roll: 10, neck: V.FACE.neck, nw: 210, handle: [20, 1290], sh: [-90, 760], el: [-80, 1000], hk: 170, noBody: true, near: 0.65, sk: 500 } }[view === "STILL" || view === "FACE" || view === "ROUND" ? view : "EAR"];
  const W = bowed(o, D), { r, L } = withSickle(o, W, D);
  return out({ back: W.back + L.arm + L.sleeve + (W.Bd ? W.Bd.mantle : "") + W.head + r.back, front: r.front + r.handle + L.hand.back, top: L.hand.front, at: { ...W.F.at, edge: r.edge, lift: r.at.lift, blade: r.at.touch, grip: r.at.grip, face: [W.F.at.eyeL, W.F.at.eyeR] } });
}
export function chin(o = {}) {
  const D = { head: V.CHIN.people.lady, a1: 34, S: [330, -380], top: [[480, -250], [660, -160], [790, 40]], yaw: -26, roll: 8, neck: [310, 1492], nw: 160, handle: [22, 1330], sh: [-90, 860], el: [-70, 1080], hk: 150, noBody: true, sk: 400 }, u = clamp(o.gape ?? 0), W = bowed({ ...o, roll: (o.roll ?? D.roll) - 3 * u }, D), { r, L } = withSickle({ near: lerp(0.7, 1, u), ...o }, W, D);
  return out({ back: W.head + r.back + L.arm, front: r.front + r.handle + L.hand.back, top: L.hand.front, at: { ...W.F.at, edge: r.edge, lift: r.at.lift, blade: r.at.touch } });
}
export function lips(o = {}) { const sw = swayOf(o, 900), [x, y, k] = V.LIPS.people.lady, F = face({ ...headArgs(o), x: (o.x ?? x) + sw * 8, y: o.y ?? y, k: o.k ?? k, yaw: o.yaw ?? -24, roll: (o.roll ?? 5) + sw * 0.6, wind: sw, veil: o.veil ?? 1, dark: o.dark ?? 1 }); return out({ back: F.svg, at: F.at }); }
export function nails(o = {}) { const sw = swayOf(o, 500), [x, y, k] = V.NAILS.people.lady, X = (o.x ?? x) + sw * 14, Y = o.y ?? y, K = o.k ?? k, F = face({ ...headArgs(o), x: X, y: Y, k: K, yaw: (o.yaw ?? -5) + sw, roll: (o.roll ?? 11) + sw * 1.4, wind: sw }), N = B.neck({ pts: [[-140, 20], [90, 60], [260, 220], F.at.neck], w: [0.42 * K, 0.36 * K, 0.3 * K, 0.26 * K], k: K * 0.75, seed: 4, n: 9, wind: sw }); return out({ back: N.svg + F.svg, at: F.at }); }
const ARMW = [0.105, 0.07, 0.045];
// UPRIGHT: as tall as the trees, both arms hanging, face dark in the hood
export function tree(o = {}) {
  const [X, Y, K] = o.at ?? V.CART.people.lady, k = o.k ?? K, sw = swayOf(o, X), x = o.x ?? X, y = o.y ?? Y, hx = x + sw * 0.05 * k, hy = y, S = [x - 0.62 * k + sw * 0.02 * k, y + 0.12 * k], hem = [x - 0.5 * k, o.hemY ?? y + 6.2 * k], belt = [x - 0.62 * k, y + 1.75 * k], small = k < 60;
  const Bd = body({ S, k, sw, belt, hem, wS: 0.37, wB: 0.24, wH: 0.52, hats: o.hats ?? (small ? [0] : [0, 1, 2]), folds: small ? 9 : 20, tilt: -6 }), F = face({ ...headArgs(o), x: hx, y: hy, k, yaw: o.yaw ?? 14, roll: (o.roll ?? 13) + sw * 2, wind: sw, dim: o.dim ?? 0.86 });
  const N = B.neck({ pts: [add(S, [-0.04 * k, 0.2 * k]), add(S, [0.06 * k, -0.2 * k]), add(S, [0.3 * k, -0.38 * k]), F.at.neck], w: [0.36 * k, 0.29 * k, 0.21 * k, 0.17 * k], k, n: 9, wind: sw }), Lg = add(Bd.at.l, [-0.1 * k + sw * 0.05 * k, 3.05 * k]), Rg = add(Bd.at.r, [0.1 * k + sw * 0.05 * k, 3.0 * k]);
  const s = sickle({ grip: Lg, ang: 62 + sw * 3, r: k * 0.62, k: k * 1.15, side: "left", sweep: 165, shine: 0.5 + 0.4 * sw }), a = limb({ sh: Bd.at.l, el: add(Bd.at.l, [-0.2 * k, 1.5 * k]), grip: Lg, ang: 82, hk: 0.36 * k, pose: "grip", flip: -1, k, sw, w: ARMW, owner: "lady.L", holding: "sickle", seed: 1 }), b = limb({ sh: Bd.at.r, el: add(Bd.at.r, [0.16 * k, 1.45 * k]), grip: Rg, ang: 88, hk: 0.42 * k, pose: "hang", flip: 1, k, sw, w: ARMW, owner: "lady.R", seed: 2, curl: 0.6 });
  return out({ back: b.arm + Bd.skirt + Bd.chest + b.sleeve + b.hand.front + Bd.belt + a.arm + a.sleeve + Bd.mantle + N.svg + B.cowl(N.tube, k, { wind: sw }) + F.svg + a.hand.back + s.front + a.hand.front, at: { ...F.at, belt, hem } });
}
// THE BIG MOVE (10): u 0 = from below, higher than a church; u 1 = bowed down in one long curve, her face in front of his
export function ground(o = {}) {
  const u = clamp(o.u ?? 0), e = ez(u), sw = swayOf(o, 560) * lerp(1, 0.6, e), [ax, ay, ak] = V.GROUND.people.lady, [bx, by, bk] = V.GROUND.people.ladyDown, q = (a, b, c, v) => a * (1 - v) ** 2 + 2 * b * v * (1 - v) + c * v * v, k = ak * (bk / ak) ** (e ** 1.15), hx = q(ax, 830, bx, e) + sw * 0.05 * k, hy = q(ay, 340, by, e), kb = lerp(ak, 270, e), S = lp([ax - 0.6 * ak, ay + 0.16 * ak], [285, 560], e), belt = lp([ax - 0.62 * ak, ay + 1.75 * ak], [255, 840], e), hem = [lerp(ax - 50, 250, e), 1700];
  const Bd = body({ S, k: kb, sw, belt, hem, wS: lerp(0.37, 0.42, e), wB: lerp(0.25, 0.3, e), wH: lerp(1.35, 1.05, e), hats: o.hats ?? [0, 2], tilt: 6 * e, folds: 26 }), F = face({ ...headArgs(o), x: hx, y: hy, k, yaw: o.yaw ?? lerp(8, -20, e), roll: (o.roll ?? lerp(12, 20, sm(0.1, 1, e))) + sw * 1.8, pitch: o.pitch ?? 0, wind: sw, dim: o.dim ?? 0.9 * (1 - sm(0.25, 0.75, e)) });
  const st = add(S, [-0.05 * kb, 0.16 * kb]), P0 = [[0.02, -0.12], [0.13, -0.3], [0.3, -0.38], [0.45, -0.3]].map((p) => add(S, p, ak)), P1 = [[385, 420], [530, 345], [680, 415], [752, 610]], md = P0.map((p, i) => lp(p, P1[i], e)), wa = [0.36, 0.31, 0.26, 0.21, 0.18, 0.17].map((v) => v * ak), wb = [145, 112, 86, 74, 70, 68];
  const N = B.neck({ pts: [st, ...md, F.at.neck], w: wa.map((v, i) => lerp(v, wb[i], e)), k: lerp(kb, k * 0.95, e), n: 17, seed: 2, wind: sw });
  const Lg = lp([ax - 1.12 * ak, ay + 3.7 * ak], [70, 1300], e), el = lp([ax - 1.2 * ak, ay + 2.1 * ak], [40, 930], e), hang = sickle({ grip: Lg, ang: lerp(66, 62, e) + sw * 2, r: lerp(ak * 0.75, 215, e), k: kb * 1.1, sweep: 165, shine: 0.5 + 0.4 * sw });
  const a = limb({ sh: Bd.at.l, el, grip: Lg, ang: 80, hk: kb * 0.34, pose: "grip", flip: -1, k: kb, sw, w: ARMW, owner: "lady.L", holding: "sickle", seed: 1 }), Rg = lp([ax - 0.06 * ak, ay + 3.65 * ak], [470, 1330], e), b = limb({ sh: Bd.at.r, el: lp([ax - 0.02 * ak, ay + 2.1 * ak], [492, 980], e), grip: Rg, ang: 88, hk: kb * 0.4, flip: 1, k: kb, sw, w: ARMW, owner: "lady.R", seed: 2, curl: 0.6 });
  return out({ back: b.arm + Bd.skirt + Bd.chest + b.sleeve + b.hand.front + Bd.belt + a.arm + a.sleeve + Bd.mantle + N.svg + B.cowl(N.tube, kb, { wind: sw }) + F.svg + a.hand.back + hang.front + a.hand.front, at: { ...F.at, grip: Lg, head: [hx, hy, k] } });
}
// STROKE (16): she hangs over him as in ROUND, and one long black finger of her other hand comes to o.p = [x, y] (u 0 .. .35) and strokes along o.along (u .35 .. 1)
export function stroke(o = {}) {
  const E0 = ear({ view: "ROUND", near: o.near ?? 0.6, ...o }), sw = swayOf(o, 800), u = clamp(o.u ?? 1), p = o.p ?? [452, 1322], al = o.along ?? [-26, 74], v = ez((u - 0.35) / 0.65), c = 1 - ez(u / 0.35), tip = [p[0] + al[0] * v + 560 * c, p[1] + al[1] * v + 210 * c], hk = o.hk ?? 150, ang = 186 - 10 * v + 14 * c, wr = add(tip, rot([-1.34 * hk, 0], ang)), sh = [770, 820], el = [lerp(1010, 1120, c) + sw * 6, lerp(1290, 1330, c)];
  const A = B.arm({ sh, el, wr, k: 330, w: [0.12, 0.08, 0.055], wind: sw, seed: 5, owner: "lady.R", edge: true }), H = B.hand({ wr, ang, hk, pose: "stroke", flip: -1, k: 330, owner: "lady.R" }), y0 = 1205, id = uid("sa");
  return out({ back: `<g id="${id}">${A.svg}</g>` + E0.back, front: E0.front + clip(`M700 ${y0}H1300V2000H-80V1100H700Z`, `<use href="#${id}"/>`) + H.front, top: E0.top, at: { ...E0.at, finger: tip } });
}
// EDGE (22): only her hanging sickle and a bit of her cloth at the left edge. It hangs STILL (calm 0 unless given)
export function edge(o = {}) {
  const sw = swayOf({ calm: 0, ...o }, 60), k = o.k ?? 330, c = V.FREE.blade, grip = [c[0] - 104 + (o.dx ?? 0), c[1] - 130 + (o.dy ?? 0)], s = sickle({ grip, ang: 66 + sw * 3, r: 172, k, sweep: 170, shine: o.shine ?? 0.5 }), L = limb({ sh: [grip[0] - 92, grip[1] - 640], el: [grip[0] - 74, grip[1] - 300], grip, ang: 78, hk: k * 0.33, pose: "grip", flip: -1, k, sw, owner: "lady.L", holding: "sickle", edge: true, seed: 1 });
  const D = B.drape({ pts: [[-150, -200], [-112, 700], [-90, 1560]], w: [100, 120, 168], k, folds: 16, seed: 4, wind: sw, hem: "roots", tear: 0.09 }); return out({ back: D.svg + L.arm + L.sleeve + L.hand.back + s.front + L.hand.front, at: { ...s.at, edge: s.edge } });
}
// HEM (9B, 23): the seam over the earth, frayed into roots. lift 0..1 = a gust lifts it off the hooves. hooves: 1 (9B) or 2 (23)
export function hem(o = {}) {
  const sw = swayOf(o, 520), k = o.k ?? 420, li = ez(o.lift ?? 1), hv = V.HANDS.hooves, y = lerp(V.HANDS.hem + 190, V.HANDS.hem - 84, li) + (o.y ?? 0), x = 512 + (o.x ?? 0) + sw * 10, D = B.drape({ pts: [[x + 10, -330], [x + 4, 160], [x + li * 16, y]], w: [250, 330, 392 + 26 * li], k, folds: 26, seed: 6, wind: sw + li * 0.8, hem: "roots", tear: 0.13 }), low = D.low, n = o.hooves ?? 2;
  let sh = blob([[190, y - 60], [400, y - 90], [760, y - 80], [900, y - 40], [880, 820 + (o.y ?? 0)], [640, 872 + (o.y ?? 0)], [420, 880 + (o.y ?? 0)], [180, 800 + (o.y ?? 0)]]);
  return out({ back: (o.shade === false ? "" : `<path d="${sh}" fill="${E.shadow}" opacity=".5"/>`) + hv.slice(0, n).map(([hx, hy], i) => B.hoof({ top: [hx + (i ? 18 : -10), y - 200], foot: [hx, hy + (o.y ?? 0)], k: k * 1.5, flip: i ? 1 : -1, seed: i + 1 })).join("") + D.svg, at: { low, hooves: hv } });
}
// HOODTIP (24): the tip of her hood, seen from behind, slides in front of the clock. u 0 = out of the picture, 1 = tip at o.p
export function hoodTip(o = {}) {
  const u = ez(o.u ?? 1), sw = swayOf(o, 300), k = o.k ?? 760, p = o.p ?? [470, 1130], F = face({ x: 0, y: 0, k, yaw: 158, roll: (o.roll ?? 16) + sw, wind: sw, only: "hood", dark: o.dark ?? 1 }), d = [lerp(p[0] - 560, p[0], u) - F.at.tip[0], lerp(1990, p[1], u) - F.at.tip[1]];
  const N = B.neck({ pts: [[-420, 1500], [-330, 900], F.at.neck], w: [k * 0.42, k * 0.34, k * 0.26], k, n: 8, seed: 3 }); return out({ back: g(`translate(${f1(d[0])} ${f1(d[1])})`, N.svg + F.svg), at: { tip: add(F.at.tip, d) } });
}
// DOWN (25, 28): the neck comes from above out of the frame, the face hangs upside down beside his. shake -1..1 = the slow, sorry shake of the head; come 0..1 = it comes down
export function down(o = {}) {
  const T = o.view === "TEAR", D = T ? { head: V.TEAR.people.lady, neck: [760, 1392], nw: 168, handle: [250, 1316], a0: 150, sh: [-120, 640], el: [-30, 1000], r: 440, near: 0.95, hk: 150, sk: 420 } : { head: V.DOWN.people.lady, neck: [740, 1396], nw: 140, handle: [236, 1300], a0: 150, sh: [-120, 660], el: [-24, 990], r: 400, near: 0.83, hk: 140, sk: 400 };
  if (o.neckAt) D.neck = o.neckAt; if (o.handle) D.handle = o.handle; if (o.r) D.r = o.r;
  const sw = swayOf(o, 330), k = o.k ?? D.head[2], c = 1 - ez(o.come ?? 1), hx = (o.x ?? D.head[0]) + sw * 0.03 * k, hy = (o.y ?? D.head[1]) - c * 1250, q = o.shake ?? 0, F = face({ ...headArgs(o), x: hx + q * 6, y: hy, k, yaw: (o.yaw ?? 14) + q * 17, roll: (o.roll ?? 168) + sw * 1.6 + q * 3, wind: sw });
  const N = B.neck({ pts: [[hx - 130, hy - 1.02 * k - 640], [hx - 120, hy - 1.02 * k - 240], [hx - 60, hy - 0.8 * k], [hx - 6, hy - 0.42 * k], F.at.neck], w: [0.44 * k, 0.38 * k, 0.31 * k, 0.27 * k, 0.25 * k], k: k * 0.95, n: 13, seed: 5, wind: sw }), W = { k, kb: k * 0.85, sw, Bd: null }, { r: R, L } = o.blade === false ? { r: null, L: null } : withSickle(o, W, D);
  return out({ back: N.svg + F.svg + (L ? L.arm : ""), front: R ? R.front + R.handle + L.hand.back : "", top: L ? L.hand.front : "", at: { ...F.at, ...(R ? { edge: R.edge, lift: R.at.lift, blade: R.at.touch, grip: R.at.grip } : {}) } });
}
// BACK (26, 27B): her white back and the hood from behind at the left edge
export function back(o = {}) {
  const sw = swayOf(o, 100), k = o.k ?? 300, x = (o.x ?? 0) + sw * 4, S = [70 + x, 800], bl = [40 + x, 1230], Bd = body({ S, k, sw, belt: bl, hem: [20 + x, 2240], wS: 0.5, wB: 0.42, wH: 0.9, hats: o.hats ?? [0, 1], folds: 20, tilt: 6 }), F = face({ x: 212 + x + sw * 8, y: o.y ?? 560, k, yaw: o.yaw ?? 152, roll: (o.roll ?? 20) + sw * 1.6, wind: sw, only: "hood", dark: o.dark ?? 1 });
  const N = B.neck({ pts: [[52 + x, 850], [66 + x, 690], [130 + x, 590], F.at.neck], w: [0.5 * k, 0.4 * k, 0.32 * k, 0.28 * k], k, n: 8, seed: 3, wind: sw }); return out({ back: Bd.skirt + Bd.chest + Bd.belt + Bd.mantle + N.svg + B.cowl(N.tube, k, { wind: sw }) + F.svg, at: F.at });
}
// BESIDE (14A): at the left edge, from behind and from the side: the bowed hood with its point up, the torn black edge of the opening toward him (screen right), her shoulder and robe under it
export function beside(o = {}) {
  const sw = o.wind ?? swayOf(o, 100), k = o.k ?? 305, x = (o.x ?? 74) + sw * 5, y = o.y ?? 660, Bd = body({ S: [-120, 960], k: k * 1.15, sw, belt: [-150, 1500], hem: [-150, 2300], wS: 0.5, wB: 0.42, wH: 0.8, hats: [], folds: 18, tilt: 10 }), F = face({ x, y, k, yaw: 76, roll: (o.roll ?? 43) + sw * 1.4, wind: sw, only: "hood", dark: 1 });
  const N = B.neck({ pts: [[-150, 1010], [-130, 830], [-80, 690], F.at.neck], w: [0.5 * k, 0.42 * k, 0.36 * k, 0.32 * k], k, n: 9, seed: 3, wind: sw }); const R = roots([[0.56, 0.1, 0.3, 78], [0.3, 0.42, 0.24, 96], [0.1, 0.64, 0.28, 84]].map(([a, b, l, g]) => ({ at: [x + a * k, y + b * k], ang: g - sw * 8, len: l * k, w: 0.02 * k, n: 4 })), { sway: sw, seed: 12, lw: LW(k) * 0.5 });
  return { body: Bd.skirt + Bd.chest + Bd.mantle, head: N.svg + R + F.svg, at: F.at };
}
// TURN (29B): her body stands still from the front; only the head turns, u 0..1 = 0..180 degrees, and the linen of the neck is wrung like straw
export function turn(o = {}) {
  const u = clamp(o.u ?? 0), sw = swayOf({ calm: 0.15, ...o }, 540), [X, Y, k0] = V.TURN.people.lady, k = o.k ?? k0, x = o.x ?? X, y = o.y ?? Y, S = [x - 6, y + 1.5 * k], bl = [x - 4, y + 2.3 * k], Bd = body({ S, k, sw, belt: bl, hem: [x, y + 5 * k], wS: 0.42, wB: 0.27, wH: 0.6, hats: [], folds: 18, tilt: 0 }), hump = Math.sin(Math.PI * u);
  const F = face({ ...headArgs(o), x: x + hump * 0.05 * k + sw * 6, y: y + hump * 0.02 * k, k, yaw: u * 180 * (o.dir ?? 1), roll: (o.roll ?? lerp(12, 4, u)) + sw, pitch: (o.pitch ?? 0) + 4 * hump, wind: sw }), N = B.neck({ pts: [add(S, [0, 0.22 * k]), add(S, [4, -0.25 * k]), [x + 4 + hump * 0.02 * k, y + 0.7 * k], F.at.neck.map((v, i) => lerp(v, [x, y + 0.1 * k][i], 0.7))], w: [0.36 * k, lerp(0.27, 0.23, u) * k, lerp(0.22, 0.17, u) * k, 0.2 * k], k, n: 12, seed: 6, twist: ez(u), wind: sw });
  const a = limb({ sh: add(Bd.at.l, [0.1 * k, 0.04 * k]), el: add(Bd.at.l, [-0.06 * k, 1.3 * k]), grip: add(Bd.at.l, [-0.02 * k, 2.6 * k]), ang: 86, hk: 0.36 * k, k, sw, w: ARMW, owner: "lady.L", seed: 1, hand: false }), b = limb({ sh: add(Bd.at.r, [-0.1 * k, 0.04 * k]), el: add(Bd.at.r, [0.06 * k, 1.3 * k]), grip: add(Bd.at.r, [0.04 * k, 2.6 * k]), ang: 90, hk: 0.36 * k, k, sw, w: ARMW, owner: "lady.R", seed: 2, hand: false });
  return out({ back: a.arm + b.arm + Bd.skirt + Bd.chest + Bd.belt + a.sleeve + b.sleeve + Bd.mantle + N.svg + B.cowl(N.tube, k, { wind: sw }) + F.svg, at: F.at });
}
// BELT (4, 14B): pan 0 = the first, biggest hat .. 1 = the empty loop. hat8 0..1 = her hands tie HIS hat into the loop; drop 0..1 = it falls out again
const HATS = [[-430, 150, 1.02, 1], [-215, 250, 0.94, 2], [-35, 120, 0.9, 3], [118, 262, 0.8, 4], [262, 118, 0.72, 5], [390, 236, 0.6, 6], [508, 104, 0.46, 7]];
export function belt(o = {}) {
  const sw = swayOf(o, 540), k = 420, pan = o.pan ?? 1, dx = lerp(455, 0, pan), hk = 262, [lx, ly] = V.BELT.loop, h8 = o.hat8, dr = clamp(o.drop ?? 0), has = h8 !== undefined;
  const pts = [-700, -330, 40, 400, 760, 1130, 1500].map((x) => [x, 880 - 0.000115 * (x - 540) ** 2 + 14 * Math.sin(x * 0.011)]), R = B.rope({ pts, w: 27, k, wind: sw }), yR = (x) => R.tube.at(clamp((x + 700) / 2200), 0)[1];
  // the cloth: one huge skirt over the whole picture
  const D = B.drape({ pts: [[330, -420], [330, 800], [330, 2300]], w: [1120, 1260, 1600], k, ox: dx, folds: 74, seed: 8, wind: sw * 0.5, hem: "none", gather: 0.3, light: [-0.02, 0] });
  let puff = ""; for (let i = 0; i < 34; i++) { const x = -640 + 62 * i + 20 * jit(i, 3), y = yR(x), dn = i % 2; puff += swell([x, y + (dn ? 20 : -20)], [x + 16 * jit(i, 4), y + (dn ? 90 : -80)], [x + 34 * jit(i, 5), y + (dn ? 150 + 160 * rnd(i, 6) : -120 - 140 * rnd(i, 7))], 7 + 5 * rnd(i, 8)); }
  const vis = (x, w) => x + dx + w > -40 && x + dx - w < 1120, hats = HATS.map(([x, len, z, sd], i) => vis(x, hk * z) ? B.hangHat({ at: [x, yR(x) + 8], len: len + hk * z * 0.62, hk, size: z, seed: sd, roll: (o.swing ? o.swing(i) : sw * (4 + i % 3)) + 3 * jit(i, 9), pitch: 68 + 8 * rnd(i, 10), yaw: 60 * i, k, band: i % 2 ? M.cordD : undefined, fine: vis(x, hk * z) && z > 0.7 }) : { svg: "", at: {} }), shs = HATS.map(([x, len, z], i) => vis(x, hk * z) ? `<ellipse cx="${f1(hats[i].at.c[0] + 30)}" cy="${f1(hats[i].at.c[1] + 30)}" rx="${f1(hk * z * 0.8)}" ry="${f1(hk * z * 0.76)}" fill="${M.linenD}" opacity=".6"/>` : "").join("");
  const order = [1, 3, 5, 0, 2, 4, 6].map((i) => hats[i].svg).join("");
  // the loop, his hat, her hands
  const u = has ? clamp(h8) : 0, inn = ez(u / 0.38), tie = ez((u - 0.4) / 0.32), go = ez((u - 0.8) / 0.2), top = [lx, yR(lx) + 6], q = (1 - 0.72 * (has ? tie : 0)), sg = sw * 9, L0 = [[-4, 0], [-46 * q, 70], [-58 * q, 140], [-26 * q, 196], [4, 204], [34 * q, 190], [58 * q, 132], [40 * q, 60], [5, 0]].map(([a, b]) => add(top, rot([a * (o.loopTurn === undefined ? 1 : Math.cos(o.loopTurn)), b * (has ? lerp(1, 0.8, tie) : 1)], o.loopSwing ?? sg * (dr ? 1.6 : 0.7)))), loop = B.cord(L0, 13, k * 0.9), knot = `<path d="${blob([[-20, -6], [4, -18], [22, -4], [20, 20], [0, 30], [-22, 18]].map((p) => add(top, p)))}" fill="${M.cord}" stroke="${INK}" stroke-width="4"/>` + fill(swell(add(top, [-14, 14]), add(top, [0, -2]), add(top, [16, 4]), 6), M.cordD);
  let his = "", hands = "", at = {};
  if (has) {
    const fall = dr * dr * 1500, c = add([lerp(lx + 210, lx + 6, inn), lerp(ly + 1230, ly + 236, inn) + fall], [sg * 2 * (1 - dr), 0]), roll = lerp(24, 3, inn) + sg * 0.5 + 46 * dr * dr, H = strawHat({ x: c[0], y: c[1], k: hk, size: 1, seed: 1, wear: 0.55, pitch: lerp(52, 70, inn) - 30 * dr, roll });
    his = (u > 0.02 ? (dr < 0.05 ? `<ellipse cx="${f1(c[0] + 34)}" cy="${f1(c[1] + 34)}" rx="${f1(hk * 0.8)}" ry="${f1(hk * 0.75)}" fill="${M.linenD}" opacity=".6"/>` : "") + H.svg : ""); at.hat = c;
    if (u > 0.001 && u < 0.999 && !dr) { const pl = 58 * Math.sin(Math.PI * clamp((u - 0.42) / 0.36)), gl = [lerp(lx - 60, lx - 36, inn) - pl - go * 900, lerp(ly + 60, ly - 10, tie) - go * 60], gr = [lerp(c[0] + 150, lx + 44, ez((u - 0.36) / 0.1)) + pl + go * 700, lerp(c[1] - 40, lerp(ly + 60, ly - 10, tie), ez((u - 0.36) / 0.1)) - go * 40], off = (1 - ez(u / 0.14)), Gl = add(gl, [-760 * off, 120 * off]), hq = 200;
      const La = limb({ sh: [-560, 420], el: [lerp(-210, -190, inn) - go * 500, 1230], grip: Gl, ang: -22, hk: hq, pose: "tie", flip: -1, k: 430, sw, owner: "lady.L", sleeve: false, edge: true, seed: 1 }), Ra = limb({ sh: [1640, 460], el: [1330 + go * 500, 1290], grip: gr, ang: 202, hk: hq, pose: "tie", flip: 1, k: 430, sw, owner: "lady.R", sleeve: false, edge: true, seed: 2 }); hands = La.arm + La.hand.front + Ra.arm + Ra.hand.front; at.hands = [Gl, gr]; }
  }
  return out({ back: g(`translate(${f1(dx)} 0)`, D.svg + fill(puff, INK, 0.85) + shs + R.svg + order + loop + his + knot), top: g(`translate(${f1(dx)} 0)`, hands), at: { ...at, loop: add(L0[4], [dx, 0]) } });
}
// ABOVE (3): straight from above. s 9 = at the blade, 1 = two tiny figures in the field. One drawing, only scaled: nothing pops on the way up
export function above(o = {}) {
  const s = (o.s ?? 9) / 9, sw = swayOf(o, 540), [cx, cy] = V.ABOVE.centre, k = 330, S = [170, 560], q = (f, r, j = 0) => [S[0] + 60 + Math.cos(f) * r * (1 + 0.05 * jit(j, 1)), S[1] + Math.sin(f) * r * 0.86 * (1 + 0.05 * jit(j, 2))];
  const rob = blob(Array.from({ length: 26 }, (_, i) => q((i / 26) * 6.283, 330 * (i % 2 ? 1 : 0.93), i))), sho = blob(Array.from({ length: 16 }, (_, i) => { const f = (i / 16) * 6.283; return add(S, rot([Math.cos(f) * 290 * (1 + 0.04 * jit(i, 4)), Math.sin(f) * 170 * (1 + 0.06 * jit(i, 5))], -38)); })); let fo = "", fs = ""; for (let i = 0; i < 26; i++) { const f = (i / 26) * 6.283 + 0.1 * jit(i, 3), a = q(f, 150 + 60 * rnd(i, 6)), b = q(f + 0.06 * jit(i, 7), 322); fo += swell(a, lp(a, b, 0.5), b, 5 + 5 * rnd(i, 8)); if (i % 2) fs += swell(add(a, [10, 6]), add(lp(a, b, 0.5), [14, 8]), b, 26); }
  let f2 = ""; for (let i = 0; i < 18; i++) { const f = (i / 18) * 6.283, a = add(S, rot([Math.cos(f) * 110, Math.sin(f) * 60], -38)), b = add(S, rot([Math.cos(f + 0.1) * 270, Math.sin(f + 0.1) * 152], -38)); f2 += swell(a, lp(a, b, 0.5), b, 4 + 5 * rnd(i, 9)); }
  const rob1 = B.neck({ pts: [[S[0] - 30, S[1] + 10], [S[0] + 170, S[1] - 40], [660, 480], [820, 640], [840, 770]], w: [150, 118, 88, 76, 70], k, n: 13, seed: 2, wind: sw }), hd = face({ x: 812 + sw * 5, y: 846, k: 330, yaw: -30, pitch: 66, roll: 38 + sw * 2, only: "hood", wind: sw }), grip = [196, 1010], sk = B.sickle({ cx: cx + 6, cy: cy + 26, rx: 318, ry: 300, a0: 184, a1: 6, w: 56, tang: [214, 958], grip, k, shine: 0.5 + 0.4 * sw, handleLen: 120 });
  const A = B.arm({ sh: [60, 690], el: [36, 880], wr: [150, 1000], k, wind: sw, seed: 1, owner: "lady.L", hold: "sickle" }), H = B.hand({ wr: [136, 990], ang: 22, hk: 110, pose: "grip", flip: 1, k, owner: "lady.L" }), hat = o.hat === false ? "" : strawHat({ x: cx, y: cy, k: 300, pitch: 88, yaw: 20, size: 1, seed: 1 }).svg, lw = LW(k) * 1.3;
  return out({ back: `<g transform="translate(${f1(cx * (1 - s))} ${f1(cy * (1 - s))}) scale(${s.toFixed(4)})">` + inked(rob, M.linenS, lw) + clip(rob, fill(fs, M.linenD, 0.6) + fill(fo, INK, 0.8)) + A.svg + inked(sho, Q.LB(), lw) + clip(sho, fill(f2, INK, 0.75)) + sk.front + H.back + sk.handle + H.front + hat + rob1.svg + hd.svg + "</g>", at: { hat: [cx, cy] } });
}
// REFLECTION (12A): hood and face in black water; near 0..1 she leans closer, ripple 0..1 breaks the picture
export function reflection(o = {}) {
  const sw = swayOf(o, 600), t = o.t ?? 0, [x, y, k] = V.POND.people.ladyRefl, nr = o.near ?? 1, K = (o.k ?? k) * lerp(0.86, 1.12, nr), X = (o.x ?? x), Y = (o.y ?? y) + (1 - nr) * -60, rp = o.ripple ?? 0.35, F = face({ ...headArgs(o), x: X, y: Y, k: K, yaw: o.yaw ?? -8, roll: (o.roll ?? 172) + sw * 2, wind: sw, dim: 0 }), id = uid("rf"), N = 26, y0 = Y - 1.25 * K, H = (2.8 * K) / N; let st = "";
  const nb = B.neck({ pts: [[X + 120, Y - 4 * K], [X + 40, Y - 2.4 * K], [X - 60, Y - 1.35 * K], F.at.neck], w: [0.44 * K, 0.4 * K, 0.34 * K, 0.28 * K], k: K, n: 13, seed: 3 });
  for (let i = 0; i < N; i++) { const yy = y0 + i * H, c = uid("rc"), d = rp * (12 * Math.sin(i * 0.9 - t * 2.6) + 7 * Math.sin(i * 2.1 + t * 3.7)); st += `<clipPath id="${c}"><rect x="-60" y="${f1(yy - (i ? 0.4 : 400))}" width="1200" height="${f1(H + 2 + (i ? 0 : 400))}"/></clipPath><g clip-path="url(#${c})"><use href="#${id}" x="${f1(d)}"/></g>`; }
  let ln = ""; for (let i = 0; i < 9; i++) { const yy = y0 + ((i + 0.5) / 9) * 2.35 * K + 6 * Math.sin(t * 1.7 + i), xx = X + jit(i, 5) * 0.6 * K, l = K * (0.12 + 0.25 * rnd(i, 6)); ln += swell([xx - l, yy], [xx, yy + 5 * Math.sin(t * 2 + i)], [xx + l, yy], 3 + 5 * rp); }
  return out({ back: `<defs><g id="${id}">${nb.svg}${F.svg}</g></defs><g opacity="${o.a ?? 0.66}">${st}</g>` + fill(ln, M.waterL, 0.25 + 0.5 * rp), at: F.at });
}
// FAR (5B, 6, 7B): something white in the heat. k 16..40. x, y = middle of the hood; it flickers with t (heat 0..1)
export function far(o = {}) {
  const [X, Y, K] = o.at ?? V.STRIP.people.lady, k = o.k ?? K, x = o.x ?? X, y = o.y ?? Y, t = o.t ?? 0, sw = swayOf(o, x), he = o.heat ?? lerp(1, 0.35, sm(20, 42, k)), HH = (o.tall ?? 6.4) * k, S = (v) => he * k * (0.06 + 0.1 * v) * (Math.sin(v * 17 - t * 5.1) + 0.6 * Math.sin(v * 31 + t * 7.3)) * 0.7 + sw * 0.12 * k * (1 - v), pt = (a, v) => [x + a * k + S(v), y + v * HH], side = (W, s) => W.map(([v, a]) => pt(a * s - 0.42 * sm(0, 0.12, v), v));
  const W = [[-0.02, 0.4], [0.05, 0.42], [0.09, 0.44], [0.14, 0.42], [0.25, 0.3], [0.32, 0.25], [0.45, 0.33], [0.6, 0.4], [0.75, 0.45], [0.9, 0.5], [0.97, 0.52]], robe = curve([...side(W, 1), ...side(W, -1).reverse()], true), hoodP = curve([[0.22, -0.92], [0.42, -0.4], [0.46, 0.2], [0.2, 0.62], [-0.22, 0.6], [-0.5, 0.15], [-0.4, -0.4], [-0.05, -0.75]].map(([a, b]) => [x + a * k + S(0), y + b * k]), true), lw = clamp(k * 0.06, 1, 2.6), dk = mix(M.linenD, M.sky2, 0.25 * he), ol = (d, c) => `<path d="${d}" fill="${c}" stroke="${dk}" stroke-width="${f1(lw)}" stroke-linejoin="round"/>`;
  const arm = (s) => fill(curveRibbon([[0.16, 0.36 * s - 0.4], [0.28, 0.5 * s - 0.42], [0.4, 0.5 * s - 0.42], [0.5, 0.46 * s - 0.4]].map(([v, a]) => pt(a, v)), (u) => k * (0.17 - 0.07 * u)), M.hide), shade = fill(curve([...W.map(([v, a]) => pt(a - 0.42 * sm(0, 0.12, v), v)), ...W.slice().reverse().map(([v, a]) => pt(a * 0.25 - 0.42 * sm(0, 0.12, v), v))], true), M.linenS, 0.75), hole = fill(curve([[0.16, -0.4], [0.32, -0.05], [0.24, 0.35], [0, 0.46], [-0.24, 0.3], [-0.24, -0.15], [-0.08, -0.42]].map(([a, b]) => [x + (a + 0.05) * k + S(0), y + b * k]), true), E.hole, 0.9);
  const big = sm(26, 36, k), eyes = big > 0.02 ? `<g fill="${E.eye}" opacity="${f1(big)}">${[-0.09, 0.16].map((a) => `<circle cx="${f1(x + (a + 0.03) * k + S(0))}" cy="${f1(y - 0.02 * k)}" r="${f1(k * 0.065)}"/>`).join("")}</g>` : "", h = pt(-0.86, 0.52), sk = big > 0.02 ? `<g opacity="${f1(big)}">${line(curve([[-0.16, -0.2], [0, 0.05], [0.16, 0.42], [0.55, 0.66], [0.98, 0.5], [1.2, 0.12]].map((p) => add(h, p, k)), false), k * 0.13, dk)}${line(curve([[0, 0.05], [0.16, 0.42], [0.55, 0.66], [0.98, 0.5], [1.2, 0.12]].map((p) => add(h, p, k)), false), k * 0.075, E.goldL)}</g>` : "";
  // the heat eats her feet: she ends in loose strips over the wheat
  let st = ""; for (let i = 0; i < 4; i++) { const v = 1.0 + 0.03 * i, a = pt(-0.42 - 0.4 + 0.1 * i, v), b = pt(-0.42 + 0.42 - 0.12 * i, v); st += swell(a, lp(a, b, 0.5), b, k * 0.11 * (1 - i * 0.2) * (0.6 + 0.4 * Math.sin(t * 6 + i * 2))); }
  return out({ back: `<g opacity="${f1(lerp(1, 0.86 + 0.1 * Math.sin(t * 6.1), he) * 100) / 100}">` + fill(st, M.linen, 0.7 * he) + arm(-1) + arm(1) + ol(robe, M.linenL) + shade + ol(hoodP, M.linenL) + hole + eyes + sk + "</g>", at: { head: [x, y] } });
}
// HER SHADOW: long, hard, flat. from = her feet, to = the tip of the hood (screen), w = her width across the shoulders at `from`, w2 at `to`; u 0..1 = it slides out. on: { clip: "path of his body", feet: [x, y], at: 0..1 (where on the shadow he stands), h: px } = the same shadow climbs up him
const SHB = [[0, -0.4], [0.2, -0.36], [0.42, -0.3], [0.52, -0.34], [0.6, -0.5], [0.66, -0.56], [0.7, -0.46], [0.735, -0.27], [0.755, -0.21], [0.79, -0.27], [0.84, -0.26], [0.89, -0.17], [0.95, -0.04], [1.0, 0.08], [0.965, 0.12], [0.9, 0.2], [0.84, 0.27], [0.79, 0.27], [0.755, 0.21], [0.735, 0.28], [0.7, 0.46], [0.66, 0.58], [0.6, 0.5], [0.52, 0.34], [0.42, 0.3], [0.2, 0.36], [0, 0.4]];
export function shadow(o = {}) {
  const a = o.from ?? [560, 1980], b = o.to ?? [540, 1150], w = o.w ?? 420, w2 = o.w2 ?? w * 0.62, u = clamp(o.u ?? 1), sw = swayOf(o, a[0]) * 0.012, d = [b[0] - a[0], b[1] - a[1]], L = dist(a, b) || 1, n = [-d[1] / L, d[0] / L], col = o.col ?? E.shadow, al = o.a ?? 0.62, side = o.side ?? 1, flat = (v, x) => { const z = lerp(w, w2, v), c = v * u; return add(add(a, d, c), n, (x * side + sw * v * v) * z); }, up = o.on ? (v, x) => { const f = o.on.feet, z = lerp(w, w2, o.on.at); return [f[0] + (flat(o.on.at, 0)[0] - f[0]) + n[0] * (x * side + sw) * z, f[1] - (v * u - o.on.at) * o.on.h]; } : null;
  const draw = (m) => { const armP = [[0.66, 0.4], [0.58, 0.56], [0.59, 0.69], [0.68, 0.75], [0.77, 0.76]].map(([v, x]) => m(v, x)), ww = lerp(w, w2, 0.7), bl = []; for (let i = 0; i <= 18; i++) { const f = lerp(200, -10, i / 18) * D2R, q = 0.3; bl.push(m(0.9 + (Math.sin(f) * q * w2) / L * 0.9, 0.46 + Math.cos(f) * q)); } let hr = ""; for (let i = 0; i < 16; i++) { const j = Math.min(3, Math.floor(i / 4)), p = lp(armP[j], armP[j + 1], (i % 4) / 4), e = (i % 2 ? 1 : -1) * ww * 0.075; hr += spike(p, add(add(p, n, e), d, 0.02), 0, ww * 0.03); }
    return [curve(SHB.map(([v, x]) => m(v, x)), true, 0.12), curveRibbon(armP, (c) => ww * (0.16 - 0.07 * c)), hr, o.sickle === false ? "" : curveRibbon([m(0.72, 0.77), m(0.84, 0.77), ...bl.reverse()], (c) => ww * 0.1 * knots([[0, 0.7], [0.12, 0.6], [0.2, 0.5], [0.45, 1], [0.8, 0.7], [1, 0.02]])(c))]; };
  const one = (m) => `<g fill="${col}" opacity="${al}">${draw(m).map((d) => (d ? `<path d="${d}"/>` : "")).join("")}</g>`; return { svg: u > 0.004 ? one(flat) : "", on: up && u > o.on.at ? clip(o.on.clip, one(up)) : "", at: { tip: flat(1, 0.06) } };
}
