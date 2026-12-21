// The Black-Eyed Children: PROPS LIB (builder P1, 21 Dec 2026): BREATH (the sign of the film), the red patchwork BLANKET in all its states, the wall TELEPHONE. Pure functions: every frame is
// a function of (points, t, options); seeded hashes only, no random, no clock. Colours only from LB.M (mood) and LB.E (constant light); people keep their own colours (stock).
// ============================== USAGE ==============================
//   import * as BP from "./legend-bek-props.mjs";        LB.resetIds() once per svg document, LB.mood(..) FIRST (the cloth follows the mood). All points are SCREEN px, y down.
//
// ---------------------------------------------------------------- BREATH
//   BP.breath(mouth [x, y], dir deg (screen angle of the exhale: 0 right, 90 down, 180 left, -90 up), k (px per head height), t (s), o = {}) -> svg ("" when nobody breathes now)
//     o.period 80 f   one puff every 80 frames (30 fps frames; t is seconds)     o.start 0 f   first puff at this frame (before it: nothing)     o.strength 1   cloud size (1 = at k 380 the cloud is
//     o.hold 0 f      keep exhaling this long (a pant)                           o.count Infinity   at most this many puffs      o.seed 1   o.owner "june" (for breathLog)
//     200 px+ wide by frame 12); 3-4 hand-cut lobes, a shade crescent and one thin line round the union, white #f6fbff; grows in 12 f, bends up, thins out, gone at ~50 f. Reads over gold and over blue snow.
//     BP.breath.LAST = { bbox [x0, y0, x1, y1], age (f), alpha }
//   BP.breathBig(mouth, k, t, o = {}) -> svg   the ONE slow cloud of shot 34: o.t0 0 (s), o.dur 5.5 (s), o.strength 1, o.seed 1, o.stripes [[[x, y], ...], ...] screen polygons of moon light (the cloud is dim
//     in the dark and lit white where a stripe crosses it), o.owner. It rises, widens to ~1.5 k and fades in the last 1.2 s.
//   BP.breathReset() at the start of a frame;  BP.breathLog() -> ["june", "sam", ...] the owners whose cloud was drawn since the last reset (a check proves boy and girl never appear).
//
// ---------------------------------------------------------------- BLANKET  (7 x 9 patches red / cream / ochre, stitched leaf + star motifs, bound edge, thick folds, cloth lag)
//   BP.blanket(state, a, t, o = {}) -> { back, front, at }    draw order: back -> the person -> front -> the person's `over` layer (long hair, free hand). Both are svg strings.
//   state "cape"   round a standing / walking person's shoulders (Sam 5-15, every yaw): held shut at the chest by ONE hand (o.hold "R" | "L", default "R": that hand is cut out of the cloth so the person's
//                  own mitten shows; put it ON at.hold with reachTo / gripTarget), trails on the floor, an A-line V opens below the hand. o.v [vx, vy] px/s = the body's velocity (the hem lags it), o.cover [top, mid, hem] turns.
//          "bundle" June pushes it through the gap at arm's length: gathered in her fist (o.hand "R" | "L"), the rest hangs in pleats. o.swing 0 deg (sway amplitude), o.gather 0.3.
//          "fall"   drops from the fist (o.p0 [x, y] fist, o.p1 [x, y] landing centre on the floor, o.u 0..1 or o.t0 s: 10 f), opens, tumbles, lands as the heap.
//          "heap"   on the snow (o.c [x, y] centre on the floor, o.snow 1 = snow lumps on it, o.size 1): a crumpled mound; o.pitch 28 (deg you look down on it). Its back layer holds the contact shadow.
//          "wrap"   o.u 0..1: June lays it round the SITTING girl (a = the girl sitting; o.hands [[x, y], [x, y]] = June's hands holding the top corners until u 0.55, then they let go).
//          "worn"   the standing girl, closed in front, o.free "L" | "R" = the free hand (its whole arm is cut out of the cloth), the other hand holds the edge at the chest (o.hold). Trails a little.
//   a = the BODY (px): { k px per head height, hh cm per head height (Sam 23, June 28, girl 23.5; default 23), yaw (stock yaw: 0 faces us, +90 faces screen right, 180 back), sL, sR (shoulders), neck, head, pelvis,
//        floor (y of the floor under the body), handL, handR (grip points), wrL, wrR, elbL, elbR, sit (true when seated), kneeL, kneeR }. Stock people: a = BP.ptsOf(person, pose, at) gives all of it (also for
//        fine: true people: the solve is the same). The coded girl (cast/black-eyed.mjs) gives `pts` with these keys; only sL sR neck pelvis floor k yaw are mandatory (a hand that is missing gets no hole).
//   at = { hold, free, hem, top, centre, grip, bottom ... } screen px of the contact points the state defines (others are left out). BP.blanket.LAST = { bytes, pieces, bbox, state }.
//   BP.velOf(aNow, aPrev, dt) -> [vx, vy] px/s from the pelvis, for o.v.        o.fine true (default): the weave (finish.mjs dress) on the patches; o.fine false = plain.
//   Colours: M.bRed / bCream / bOchre / bStitch (+T shade, +L line); dark mood keeps it red. A patch is 12 cm (84 x 108 cm cloth); a patch is 12 * k / hh px.
//
// ---------------------------------------------------------------- TELEPHONE  (cream wall phone, 15 x 34 cm housing, dial or push buttons, coiled cord, handset)
//   BP.phoneView(cam, at = BW.PLAN.PHONE.at) -> view   the wall phone seen through a BW.camera(...) (affine frame of the wall: ex = 1 cm right, ey = 1 cm up, ez = 1 cm out of the wall, all screen px).
//   BP.phoneFront(c [x, y], k) -> view   straight on, no camera (k px per cm; c = the centre of the housing).
//   BP.phone(view, t, o = {}) -> svg   o.receiver "hung" | { hand: [x, y] screen grip point, ang deg (0 = earpiece up, + clockwise) } | "dangle" (swings from the cord, o.swing 14 deg damped)
//     o.ring 0..1 the handset shakes on its hook (22) and short motion arcs show each side     o.dial "rotary" (10 finger holes as dots, no numerals) | "push" (3 x 4 blank buttons)
//     o.cord true   o.cordLen 90 (cm of cord, 26 turns: a true coiled spring curve, the pitch widens as it stretches)     o.seed 1
//     BP.phone.LAST = { socket [x, y] (where the cord enters the housing), port [x, y] (the handset's cord end), handset [x, y] (its centre), grip [x, y] (middle of the handle) }.
//   BP.handset(x, y, k, rot, o = {}) -> svg   the receiver alone (origin = the middle of the handle = the grip; k px per cm; rot deg clockwise; o.cordTo [x, y] draws the cord to that screen point;
//     o.inner true shows the perforated inner face). BP.holdSpec(k, st) -> { id, grip [0, 0], k, turn: true, rot0: 0, draw(x, y, rot) } for stock/hold.mjs holdProp (st.cordTo = the housing socket, screen px).
//   BP.phoneClose(c [x, y], w = 700, t, o = {}) -> svg   the big close-up of 26: the receiver across the frame, w px long, inner face with the hole rosettes, scuffs, the cord running off (o.cordTo).
//
// ---------------------------------------------------------------- BODY POINTS
//   BP.ptsOf(person, pose, at, o = {}) -> a   from a stock person (makeStock) + the pose you draw + at = the drawStock at ({ x, y, k, yaw }); o.hh cm per head height; solves the figure only (no draw, no logs).
// Deterministic. A blanket frame is 25-60 KB (k 140-380; LOD: motifs from 24 px a patch, stitching from 30, 2-3 pieces a patch from 38 px).
import * as LB from "./legend-bek-look.mjs";
import * as BW from "./legend-bek-world.mjs";
import { dress } from "./folklore/finish.mjs";
const { M, E, INK, n, lerp, clamp, hash, mix } = LB;
const D2R = Math.PI / 180, TAU = Math.PI * 2;
const sm = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const P2 = (p) => `${n(p[0])},${n(p[1])}`;
const poly = (pts) => "M" + pts.map(P2).join("L") + "Z";
const smooth = (pts, closed = true, ten = 0.5) => LB.smoothPath(pts, closed, ten);
const bboxOf = (pts) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const lineCol = (c, u = 0.5) => mix(c, INK, u);
const mid2 = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];

// ================================================================ BREATH
let BLOG = [];
export const breathReset = () => { BLOG = []; };
export const breathLog = () => BLOG.slice();
const lobeShape = (cx, cy, r, seed) => {
  const N = 9, pts = [];
  for (let i = 0; i < N; i++) { const a = (i / N) * TAU + hash(seed) * 6, rr = r * (1 + (hash(seed * 3.7 + i * 1.9) - 0.5) * 0.34); pts.push([cx + Math.cos(a) * rr * 1.06, cy + Math.sin(a) * rr * 0.94]); }
  return pts;
};
// one lobe's position after `a` frames: leaves along dir, slows, bends up (buoyancy), keeps rising a little
function lobePos(mouth, dir, k, a, j, seed, strength) {
  let x = mouth[0], y = mouth[1];
  const sp0 = (0.075 - j * 0.0105) * k * strength, per = (hash(seed + j * 5.1) - 0.5) * 0.5, steps = Math.floor(a);
  for (let i = 0; i <= steps; i++) {
    const dt = i === steps ? a - steps : 1; if (dt <= 0) continue;
    const bend = sm(i / 38), ang = lerp(dir + per * 20, -90, bend) * D2R, sp = sp0 * Math.exp(-i / 11) + 0.0042 * k * strength * (0.4 + bend);
    x += Math.cos(ang) * sp * dt; y += Math.sin(ang) * sp * dt;
  }
  return [x, y];
}
// the lobes drawn as: ONE outline round the union (a wide line under every lobe), then per lobe its shade crescent and its white
function cloudSvg(lobes, lw, fillC, shC, lnC) {
  const ds = lobes.map((L) => ({ d: smooth(lobeShape(L.p[0], L.p[1], L.r, L.s), true, 0.55), sh: smooth(lobeShape(L.p[0] + L.r * 0.07, L.p[1] + L.r * 0.1, L.r, L.s), true, 0.55) }));
  return ds.map((q) => `<path d="${q.d}" fill="${lnC}" stroke="${lnC}" stroke-width="${n(2 * lw)}" stroke-linejoin="round"/>`).join("") + ds.map((q) => `<path d="${q.sh}" fill="${shC}"/><path d="${q.d}" fill="${fillC}"/>`).join("");
}
function puffSvg(mouth, dir, k, age, st, seed) {
  const strength = st.strength, life = 50, alpha = age < 22 ? 1 : clamp(1 - (age - 22) / (life - 22)), lobes = [], pts = [];
  const NL = strength >= 0.6 ? 4 : 3, RMAX = [0.26, 0.245, 0.215, 0.18];
  for (let j = 0; j < NL; j++) {
    const a = age - j * 3.1; if (a <= 0) continue;
    const p = lobePos(mouth, dir, k, a, j, seed, strength), grow = 1 - Math.exp(-a / 5.5), late = 1 + 0.38 * sm(a / 46), thin = 1 - 0.18 * sm((age - 24) / 26);
    const r = RMAX[j] * k * strength * grow * late * thin;
    if (r < 1.2) continue;
    lobes.push({ p, r, s: seed * 11 + j * 7 }); pts.push([p[0] - r, p[1] - r], [p[0] + r, p[1] + r]);
  }
  if (!lobes.length) return null;
  const lw = Math.max(1.3, 0.011 * k);
  return { svg: `<g opacity="${n(alpha * 100) / 100}">${cloudSvg(lobes, lw, E.breath, E.breathS, lineCol(E.breathS, 0.42))}</g>`, bbox: bboxOf(pts), alpha };
}
export function breath(mouth, dir, k, t, o = {}) {
  const st = { strength: o.strength ?? 1, hold: o.hold ?? 0 }, period = o.period ?? 80, start = o.start ?? 0, seed = o.seed ?? 1, count = o.count ?? Infinity;
  const f = t * 30 - start; breath.LAST = null; if (f < 0) return "";
  const nPuff = Math.min(Math.floor(f / period), count - 1);
  let s = "", box = null, last = null;
  for (let i = Math.max(0, nPuff - 1); i <= nPuff; i++) {
    const age = f - i * period; if (age < 0 || age >= 50 + st.hold) continue;
    const r = puffSvg(mouth, dir, k, st.hold > 0 ? Math.min(age, 40 + 10 * (age >= 50 ? 1 : 0)) : age, st, seed + i * 3.3);   // a held exhale keeps the cloud at its young size
    if (!r) continue;
    s += r.svg; last = { age, alpha: r.alpha };
    box = box ? [Math.min(box[0], r.bbox[0]), Math.min(box[1], r.bbox[1]), Math.max(box[2], r.bbox[2]), Math.max(box[3], r.bbox[3])] : r.bbox;
  }
  if (!s) return "";
  breath.LAST = { bbox: box, ...last };
  if (o.owner) BLOG.push(o.owner);
  return s;
}
export function breathBig(mouth, k, t, o = {}) {
  const dur = o.dur ?? 5.5, u = (t - (o.t0 ?? 0)) / dur, seed = o.seed ?? 1, S = o.strength ?? 1; breathBig.LAST = null;
  if (u <= 0 || u >= 1) return "";
  const fadeOut = 1 - sm((u - (1 - 1.2 / dur)) / (1.2 / dur)), alpha = clamp(Math.min(sm(u / 0.1), fadeOut) * 0.96), lobes = [], NL = 7;
  for (let j = 0; j < NL; j++) {
    const a = u * 165 - j * 5.2; if (a <= 0) continue;
    const rise = (a / 165) ** 1.25 * 1.9 * k * S, sway = Math.sin(a / 33 + seed + j * 0.7) * 0.07 * k * S, side = (hash(seed + j * 4.3) - 0.5) * 0.36 * k * S;
    const p = [mouth[0] + side * sm(a / 30) + sway, mouth[1] - rise * (0.82 + 0.05 * j) - 0.05 * k * S * (1 - Math.exp(-a / 12))];
    const r = (0.15 + 0.12 * (NL - j) / NL) * k * S * (1 - Math.exp(-a / 20)) * (1 + 0.55 * sm(a / 150));
    if (r > 1.2) lobes.push({ p, r, s: seed * 13 + j * 9 });
  }
  if (!lobes.length) return "";
  const lw = Math.max(1.4, 0.011 * k), ln = lineCol(E.breathS, 0.42), dim = mix(E.breathS, M.sky1, 0.42), dimS = mix(E.breathS, M.sky0, 0.62);
  let svg;
  if (o.stripes?.length) {
    const id = LB.uid("bb");
    svg = cloudSvg(lobes, lw, dim, dimS, lineCol(dimS, 0.3)) + `<clipPath id="${id}">${o.stripes.map((p) => `<path d="${poly(p)}"/>`).join("")}</clipPath><g clip-path="url(#${id})">${cloudSvg(lobes, lw, E.breath, E.breathS, ln)}</g>`;
  } else svg = cloudSvg(lobes, lw, E.breath, E.breathS, ln);
  breathBig.LAST = { bbox: bboxOf(lobes.flatMap((L) => [[L.p[0] - L.r, L.p[1] - L.r], [L.p[0] + L.r, L.p[1] + L.r]])), alpha };
  if (o.owner) BLOG.push(o.owner);
  return `<g opacity="${n(alpha * 100) / 100}">${svg}</g>`;
}

// ================================================================ BODY POINTS
function quiet(fn) {
  const names = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"], keep = names.map((q) => globalThis[q]);
  names.forEach((q) => { globalThis[q] = []; });
  try { return fn(); } finally { names.forEach((q, i) => { globalThis[q] = keep[i]; }); }
}
export function ptsOf(person, pose0, at = {}, o = {}) {
  const k = at.k ?? 100, at2 = { x: at.x ?? 0, y: at.y ?? 0, k, yaw: at.yaw ?? 0, on: at.on }, pose = person.def?.pose ? person.def.pose(pose0, at2) : pose0;
  const R = quiet(() => person.fig.solve(pose, at2)), Pn = R.P, P = person.fig.P;
  const xy = (p) => [p[0], p[1]], grip = (el, wr) => { const dx = wr[0] - el[0], dy = wr[1] - el[1], l = Math.hypot(dx, dy) || 1, g = 0.37 * P.hand * k; return [wr[0] + dx / l * g, wr[1] + dy / l * g]; };
  const a = { k, hh: o.hh ?? 23, yaw: at2.yaw + (pose.yaw ?? 0), floor: at2.y, sw: P.sw * k, rz: 0.5 * P.torsoDepth * k };
  for (const q of ["sL", "sR"]) a[q] = xy(Pn[q === "sL" ? "shoulderL" : "shoulderR"]);
  Object.assign(a, { neck: xy(Pn.neck), head: xy(Pn.head), pelvis: xy(Pn.pelvis), chest: xy(Pn.chest) });
  for (const S of ["L", "R"]) {
    a["elb" + S] = xy(Pn["elbow" + S]); a["wr" + S] = xy(Pn["wrist" + S]); a["hand" + S] = grip(a["elb" + S], a["wr" + S]); a["knee" + S] = xy(Pn["knee" + S]); a["ankle" + S] = xy(Pn["ankle" + S]);
  }
  a.sit = (pose.cloth?.sit ?? 0) > 0.5;
  return a;
}
export const velOf = (a, b, dt) => (b ? [(a.pelvis[0] - b.pelvis[0]) / dt, (a.pelvis[1] - b.pelvis[1]) / dt] : [0, 0]);

// ================================================================ BLANKET
const NU = 7, NV = 9, PATCH_CM = 12;
// patch plan: red on the checker, cream / ochre in blocks between; every patch has a motif (leaf branch or star flower) in a contrast colour
const patchOf = (i, j) => {
  const red = (i + j) % 2 === 0, base = red ? "bRed" : (((i >> 1) + j) % 2 ? "bCream" : "bOchre"), m = (i * 7 + j * 3 + (red ? 1 : 0)) % 4;
  return { base, motif: m % 2 === 0 ? "leaf" : "star", mc: base === "bRed" ? (m < 2 ? "bCream" : "bOchre") : "bRed" };
};
// a lens (leaf) from p0 to p1 in unit patch coords, width w, mapped through mp
const lens = (mp, p0, p1, w) => {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1, px = -dy / l * w, py = dx / l * w, m = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
  return `M${P2(mp(p0))}Q${P2(mp([m[0] + px, m[1] + py]))} ${P2(mp(p1))}Q${P2(mp([m[0] - px, m[1] - py]))} ${P2(mp(p0))}Z`;
};
const motifD = (kind, mp) => {
  let d = "";
  if (kind === "leaf") {
    d += lens(mp, [0, 0.36], [0, -0.3], 0.05);
    for (const y of [0.2, 0.02, -0.16]) d += lens(mp, [0, y], [-0.27, y - 0.13], 0.12) + lens(mp, [0, y], [0.27, y - 0.13], 0.12);
    d += lens(mp, [0, -0.14], [0, -0.38], 0.16);
  } else {
    for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, L = i % 2 ? 0.22 : 0.37; d += lens(mp, [0, 0], [Math.cos(an) * L, Math.sin(an) * L], 0.11); }
    d += poly(Array.from({ length: 6 }, (_, i) => mp([Math.cos(i * 1.047) * 0.07, Math.sin(i * 1.047) * 0.07])));
  }
  return d;
};
const profAt = (keys, v) => {
  let i = 0; while (i < keys.length - 2 && v > keys[i + 1].v) i++;
  const A = keys[i], B = keys[i + 1], w = sm((v - A.v) / (B.v - A.v)), o = {};
  for (const q in A) if (q !== "v") o[q] = lerp(A[q], B[q] ?? A[q], w);
  return o;
};
const V3 = (p) => [p[0], -p[1], p[2]];
const normalOf = (c00, c10, c11, c01) => {
  const A = V3(c00), B = V3(c10), C = V3(c11), D = V3(c01);
  const a = [(B[0] - A[0] + C[0] - D[0]) / 2, (B[1] - A[1] + C[1] - D[1]) / 2, (B[2] - A[2] + C[2] - D[2]) / 2], b = [(D[0] - A[0] + C[0] - B[0]) / 2, (D[1] - A[1] + C[1] - B[1]) / 2, (D[2] - A[2] + C[2] - B[2]) / 2];
  const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0], l = Math.hypot(x, y, z) || 1;
  return [-x / l, -y / l, -z / l];
};
const LIGHT = (() => { const v = [-0.42, 0.5, 0.75], l = Math.hypot(...v); return v.map((q) => q / l); })();

// S(u, v) -> [x, y (screen px, y down, before pitch), z (toward the camera; 0 = the body's middle)]. c = { pitch, pp (px a patch), lw (ink px), seed, creases, holes, extraBack, extraFront, over, zs }
function renderCloth(S, c) {
  const pr = (c.pitch ?? 10) * D2R, sp = Math.sin(pr), cp = Math.cos(pr), pp = c.pp, seed = c.seed ?? 1, lw = c.lw;
  const su = pp >= 70 ? 3 : pp >= 38 ? 2 : 1, sv = pp >= 95 ? 2 : 1, RU = NU * su * 2, RV = NV * sv * 2, scr = (p) => [p[0], p[1] + p[2] * sp];
  const G = [];
  for (let b = 0; b <= RV; b++) { G[b] = []; for (let a = 0; a <= RU; a++) {
    let u = a / RU, v = b / RV;
    if (a % 2 === 0 && b % 2 === 0 && a > 0 && a < RU && b > 0 && b < RV) { u += (hash(seed + a * 13.1 + b * 7.7) - 0.5) * 0.012; v += (hash(seed + a * 5.3 + b * 17.9) - 0.5) * 0.01; }
    G[b][a] = S(u, v);
  } }
  const view = [0, sp, cp], used = new Set(), allPts = [], front = [], back = [], zs = c.zs ?? 0;
  const bind = mix(M.bRed, M.bRedL, 0.5), seam = M.bRedL, stitch = M.bStitch, wst = clamp(pp * 0.03, 1, 2.3), bw = clamp(pp * 0.075, 2.2, 9);
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
    const pk = patchOf(i, j), a0 = i * su * 2, a1 = (i + 1) * su * 2, b0 = j * sv * 2, b1 = (j + 1) * sv * 2;
    const pc = [G[b0][a0], G[b0][a1], G[b1][a1], G[b1][a0]], sc = pc.map(scr);
    // outline: every grid point round the patch
    const ring = []; for (let a = a0; a < a1; a++) ring.push(G[b0][a]); for (let b = b0; b < b1; b++) ring.push(G[b][a1]); for (let a = a1; a > a0; a--) ring.push(G[b1][a]); for (let b = b1; b > b0; b--) ring.push(G[b][a0]);
    const ringS = ring.map(scr); allPts.push(...ringS);
    const nP = normalOf(...pc), face = nP[0] * view[0] + nP[1] * view[1] + nP[2] * view[2], zc = (pc[0][2] + pc[1][2] + pc[2][2] + pc[3][2]) / 4;
    let g = "";
    for (let sa = 0; sa < su; sa++) for (let sb = 0; sb < sv; sb++) {
      const x0 = (i * su + sa) * 2, y0 = (j * sv + sb) * 2, q = [G[y0][x0], G[y0][x0 + 2], G[y0 + 2][x0 + 2], G[y0 + 2][x0]];
      const nn = normalOf(...q), fc = nn[0] * view[0] + nn[1] * view[1] + nn[2] * view[2], lam = nn[0] * LIGHT[0] + nn[1] * LIGHT[1] + nn[2] * LIGHT[2];
      const d = clamp((0.62 - lam) / 1.15), qd = Math.round(d * 5) / 5, baseC = M[pk.base], tone = M[pk.base + "T"];
      const col = fc < 0.04 ? mix(tone, M[pk.base + "L"], 0.45) : mix(baseC, tone, qd * 0.92);
      used.add(col);
      const pts = [q[0], G[y0][x0 + 1], q[1], G[y0 + 1][x0 + 2], q[2], G[y0 + 2][x0 + 1], q[3], G[y0 + 1][x0]].map(scr);
      g += `<path d="${poly(pts)}" fill="${col}" stroke="${col}" stroke-width="0.8" stroke-linejoin="round"/>`;
    }
    g += `<path d="${poly(ringS)}" fill="none" stroke="${seam}" stroke-width="${n(Math.max(0.9, lw * 0.5))}" opacity="0.5" stroke-linejoin="round"/>`;
    const mp = (p) => { const u = p[0] + 0.5, v = p[1] + 0.5; return [(1 - u) * (1 - v) * sc[0][0] + u * (1 - v) * sc[1][0] + u * v * sc[2][0] + (1 - u) * v * sc[3][0], (1 - u) * (1 - v) * sc[0][1] + u * (1 - v) * sc[1][1] + u * v * sc[2][1] + (1 - u) * v * sc[3][1]]; };
    if (face > 0.15 && pp >= 24) {
      const lamP = nP[0] * LIGHT[0] + nP[1] * LIGHT[1] + nP[2] * LIGHT[2], dP = Math.round(clamp((0.62 - lamP) / 1.15) * 5) / 5;
      g += `<path d="${motifD(pk.motif, mp)}" fill="${mix(M[pk.mc], M[pk.mc + "T"], dP * 0.9)}" stroke="${mix(M[pk.mc + "L"], M[pk.base], 0.3)}" stroke-width="${n(Math.max(0.6, lw * 0.3))}" stroke-linejoin="round"/>`;
      if (pp >= 30) { const ins = [[-0.4, -0.4], [0, -0.4], [0.4, -0.4], [0.4, 0], [0.4, 0.4], [0, 0.4], [-0.4, 0.4], [-0.4, 0]].map(mp); g += `<path d="${poly(ins)}" fill="none" stroke="${stitch}" stroke-width="${n(wst)}" stroke-dasharray="${n(wst * 2.6)} ${n(wst * 2.1)}" opacity="0.85"/>`; }
    }
    // bound edge on the cloth's outer border
    const edge = (pts) => `<path d="M${pts.map((p) => P2(scr(p))).join("L")}" fill="none" stroke="${bind}" stroke-width="${n(bw)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (i === 0) { const e = []; for (let b = b0; b <= b1; b++) e.push(G[b][a0]); g += edge(e); }
    if (i === NU - 1) { const e = []; for (let b = b0; b <= b1; b++) e.push(G[b][a1]); g += edge(e); }
    if (j === 0) { const e = []; for (let a = a0; a <= a1; a++) e.push(G[b0][a]); g += edge(e); }
    if (j === NV - 1) { const e = []; for (let a = a0; a <= a1; a++) e.push(G[b1][a]); g += edge(e); }
    (zc > zs ? front : back).push({ z: zc, g, ring: ringS });
  }
  // thick folds: tapered dark strokes along the cloth's creases (only where the cloth faces us)
  const faceAt = (u, v) => { const e = 0.012, A = S(u - e, v - e), B = S(u + e, v - e), C = S(u + e, v + e), D = S(u - e, v + e), nn = normalOf(A, B, C, D); return nn[1] * sp + nn[2] * cp; };
  let crF = "", crB = "";
  for (const cr of c.creases ?? []) {
    const run = []; const flush = () => { if (run.length >= 3) { const z = run.reduce((s, p) => s + p.z, 0) / run.length, d = LB.taper(run.map((p) => p.s), cr.w0 * lw, cr.w1 * lw, cr.swell ?? 0.4 * lw, seed + 3);
        const sv2 = `<path d="${d}" fill="${cr.hi ? mix(M.bRed, M.bCream, 0.28) : mix(M.bRedT, M.bRedL, 0.35)}" opacity="${cr.op ?? 0.55}"/>`; if (z > zs) crF += sv2; else crB += sv2; } run.length = 0; };
    for (const [u, v] of cr.pts) { const P = S(u, v); if (faceAt(u, v) > 0.1) run.push({ s: scr(P), z: P[2] }); else flush(); }
    flush();
  }
  const sortG = (L) => L.sort((p, q) => p.z - q.z);
  const inkOf = (L) => (L.length ? `<path d="${L.map((p) => poly(p.ring)).join("")}" fill="${INK}" stroke="${INK}" stroke-width="${n(2 * lw)}" stroke-linejoin="round"/>` : "");
  const bk = sortG(back), fr = sortG(front);
  let holeDef = "", maskA = "", maskB = "";
  if (c.holes?.length) {
    const id = LB.uid("bm");
    holeDef = `<mask id="${id}" maskUnits="userSpaceOnUse" x="-100" y="-100" width="${LB.W + 200}" height="${LB.H + 200}"><rect x="-100" y="-100" width="${LB.W + 200}" height="${LB.H + 200}" fill="#fff"/>${c.holes.map((h) => `<path d="M${h.pts.map(P2).join("L")}" fill="none" stroke="#000" stroke-width="${n(2 * h.r)}" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}</mask>`;
    maskA = ` mask="url(#${id})"`;
  }
  const frontSvg = holeDef + `<g${maskA}>` + inkOf(fr) + fr.map((p) => p.g).join("") + crF + "</g>" + (c.over ?? "");
  const backSvg = (c.extraBack ?? "") + inkOf(bk) + bk.map((p) => p.g).join("") + crB + (c.extraBackTop ?? "");
  return { back: backSvg, front: frontSvg, used, bbox: bboxOf(allPts), pieces: fr.length + bk.length, sp, scr, S, G };
}

// ---- surfaces
const CAPE = (cov) => [
  { v: 0, h: -0.05, rx: 0.3, rz: 0.3, zc: 0, cov: cov[0], pl: 0 }, { v: 0.07, h: 0.0, rx: 0.6, rz: 0.38, zc: 0, cov: cov[0], pl: 0.01 }, { v: 0.18, h: 0.14, rx: 0.78, rz: 0.45, zc: 0, cov: lerp(cov[0], cov[1], 0.3), pl: 0.03 },
  { v: 0.45, h: 0.48, rx: 0.84, rz: 0.5, zc: 0, cov: cov[1], pl: 0.05 }, { v: 0.8, h: 0.92, rx: 0.98, rz: 0.62, zc: 0, cov: lerp(cov[1], cov[2], 0.7), pl: 0.07 }, { v: 0.9, h: 1, rx: 1.12, rz: 0.72, zc: 0, cov: cov[2], pl: 0.08 },
  { v: 1, h: 1, rx: 1.5, rz: 1.05, zc: 0, cov: cov[2] - 0.02, pl: 0.05 }];
const WORN = (cov) => [
  { v: 0, h: -0.09, rx: 0.34, rz: 0.32, zc: 0, cov: cov[0], pl: 0 }, { v: 0.07, h: 0.0, rx: 0.56, rz: 0.4, zc: 0, cov: cov[0], pl: 0.01 }, { v: 0.2, h: 0.14, rx: 0.7, rz: 0.46, zc: 0, cov: cov[0], pl: 0.03 },
  { v: 0.5, h: 0.5, rx: 0.74, rz: 0.5, zc: 0, cov: cov[1], pl: 0.05 }, { v: 0.84, h: 0.97, rx: 0.86, rz: 0.58, zc: 0, cov: cov[2], pl: 0.06 }, { v: 0.92, h: 1, rx: 0.98, rz: 0.68, zc: 0, cov: cov[2], pl: 0.07 },
  { v: 1, h: 1, rx: 1.25, rz: 0.92, zc: 0, cov: cov[2], pl: 0.05 }];
const SIT = [
  { v: 0, h: -0.07, rx: 0.36, rz: 0.34, zc: 0.02, cov: 1.12, pl: 0 }, { v: 0.08, h: 0.0, rx: 0.64, rz: 0.42, zc: 0.05, cov: 1.12, pl: 0.01 }, { v: 0.28, h: 0.26, rx: 0.8, rz: 0.62, zc: 0.2, cov: 1.08, pl: 0.03 },
  { v: 0.55, h: 0.64, rx: 0.9, rz: 0.78, zc: 0.3, cov: 1.04, pl: 0.05 }, { v: 0.78, h: 1, rx: 1.0, rz: 0.92, zc: 0.3, cov: 1.0, pl: 0.06 }, { v: 1, h: 1, rx: 1.5, rz: 1.3, zc: 0.25, cov: 0.96, pl: 0.04 }];
function ringSurface(a, keys, o = {}) {
  const k = a.k, Y = a.yaw * D2R, cY = Math.cos(Y), sY = Math.sin(Y), top = [(a.sL[0] + a.sR[0]) / 2, (a.sL[1] + a.sR[1]) / 2], bot = [a.pelvis[0], a.floor];
  const lag = o.lag ?? [0, 0], phiC = o.phiC ?? Math.PI, sway = o.sway ?? 0, seed = o.seed ?? 1;
  return (u, v) => {
    const p = profAt(keys, v), phi = phiC + (u - 0.5) * p.cov * TAU, pl = 1 + p.pl * Math.sin(5 * phi + seed * 2 + sway), spi = 1 + (u - 0.5) * 0.05;
    const xl = p.rx * k * pl * spi * Math.sin(phi), zl = (p.zc + p.rz * pl * spi * Math.cos(phi)) * k, hw = Math.max(0, p.h) ** 1.6;
    return [lerp(top[0], bot[0], p.h) + lag[0] * hw + xl * cY + zl * sY, lerp(top[1], bot[1], p.h) + lag[1] * hw, zl * cY - xl * sY];
  };
}
function hangSurface(g, o) {
  const pp = o.pp, W = NU * pp * (o.sw ?? 0.8), L = NV * pp * (o.sl ?? 0.62), gather = o.gather ?? 0.3, ang = (o.ang ?? 0) * D2R, ph = (o.seed ?? 1) * 1.7, c = Math.cos(ang), s = Math.sin(ang);
  return (u, v) => {
    const wv = lerp(gather, 1, sm(v / 0.55)), x = (u - 0.5) * W * wv, z = Math.sin(u * TAU * 1.75 + ph) * W * 0.075 * sm(v * 3) * (0.4 + wv * 0.6), y = v * L + Math.abs(u - 0.5) * L * 0.06 * sm(v * 2);
    const bx = x + (o.sx ?? 0) * v * v;
    return [g[0] + bx * c - y * s, g[1] + bx * s + y * c, z];
  };
}
function heapSurface(cn, o) {
  const pp = o.pp, W = NU * pp * 0.62 * (o.size ?? 1), L = NV * pp * 0.5 * (o.size ?? 1), H = W * 0.2, ph = (o.seed ?? 1) * 2.3;
  return (u, v) => {
    const a = 2 * u - 1, b = 2 * v - 1, dx = a * Math.sqrt(1 - b * b / 2), dz = b * Math.sqrt(1 - a * a / 2), th = Math.atan2(dz, dx), rb = 1 + 0.07 * Math.sin(3 * th + ph) + 0.04 * Math.sin(5 * th + ph * 1.7), r2 = (dx * dx + dz * dz) * rb * rb;
    const wr = 0.34 * Math.sin(a * 4.1 + ph) * Math.cos(b * 3.3 + ph * 0.6) + 0.18 * Math.sin(a * 7 + b * 5 + ph), h = H * Math.max(0, 1 - r2) ** 0.62 * (1 + wr * Math.min(1, 1.4 - r2));
    return [cn[0] + dx * rb * W / 2, cn[1] - Math.max(0, h), dz * rb * L / 2];
  };
}
const lerp3 = (A, B, e) => [lerp(A[0], B[0], e), lerp(A[1], B[1], e), lerp(A[2], B[2], e)];

export function blanket(state, a, t, o = {}) {
  const k = a.k ?? 100, hh = a.hh ?? 23, pp = PATCH_CM * k / hh, lw = clamp(k * 0.02, 1.6, 4.5), seed = o.seed ?? 1, side = o.hold ?? "R", at = {};
  const cfg = { pp, lw, seed, pitch: o.pitch ?? 10 }, holes = [], over = [];
  const near = Math.cos((a.yaw ?? 0) * D2R) > -0.3, handHole = (S, r = 0.3) => { const wr = a["wr" + S], hd = a["hand" + S]; if (wr && hd) holes.push({ pts: [[wr[0] + (wr[0] - a["elb" + S][0]) * 0.1, wr[1] + (wr[1] - a["elb" + S][1]) * 0.1], [wr[0] + (hd[0] - wr[0]) * 1.8, wr[1] + (hd[1] - wr[1]) * 1.8]], r: r * k }); };
  let S, back = "";
  const v = o.v ?? [0, 0], lagX = clamp(-v[0] * 0.11, -0.7 * k, 0.7 * k), lagY = 0, swayAmp = clamp(Math.hypot(v[0], v[1]) / (2.2 * k), 0, 1), sway = Math.sin(t * 5.2 + seed) * 0.5 * swayAmp + t * 0;
  if (state === "cape" || state === "worn") {
    const worn = state === "worn", free = o.free ?? "L", cov = o.cover ?? (worn ? [1.0, 0.92, 0.9] : [1.14, 1.06, 0.9]);
    const phiC = worn ? (free === "L" ? 95 : -95) * D2R + Math.PI : Math.PI;
    const ringO = { lag: [lagX, lagY], phiC, sway, seed };
    if (worn) { const gapT = 0.85; ringO.phiC = phiC; }
    S = ringSurface(a, worn ? WORN(worn ? [0.82, 0.8, 0.8] : cov) : CAPE(cov), ringO);
    const uh = worn ? 0.97 : 0.95, vh = worn ? 0.2 : 0.2, ph = S(uh, vh), phs = [ph[0], ph[1] + ph[2] * Math.sin(cfg.pitch * D2R)];
    at.hold = phs;
    if (near && a["hand" + side]) handHole(side);
    if (worn && a["hand" + free]) { const S2 = free, sh = a["s" + S2], pts = [sh, a["elb" + S2], a["wr" + S2], a["hand" + S2]].filter(Boolean); holes.push({ pts: pts.map((p) => p), r: 0.2 * k }); at.free = a["hand" + S2]; }
    const hemP = S(0.5, 1); at.hem = [hemP[0], hemP[1] + hemP[2] * Math.sin(cfg.pitch * D2R)]; at.top = (() => { const p = S(uh, 0); return [p[0], p[1] + p[2] * Math.sin(cfg.pitch * D2R)]; })();
    // thick folds: the pleat valleys from the hip down + the gather radiating from the hand
    const cr = []; const uv = (m) => Array.from({ length: 7 }, (_, i) => [m, 0.3 + i * 0.1]);
    for (const m of [0.22, 0.38, 0.62, 0.8]) cr.push({ pts: uv(m + (hash(seed + m * 9) - 0.5) * 0.04), w0: 0.7, w1: 2.6, op: 0.5 }, { pts: uv(m + 0.035), w0: 0.5, w1: 1.6, op: 0.35, hi: true });
    if (near) for (let i = 0; i < 5; i++) { const du = (i - 2) * 0.018; cr.push({ pts: Array.from({ length: 5 }, (_, q) => [uh - 0.008 + du * (1 + q * 0.6) * (i < 2 ? 1 : 1), vh - 0.02 + q * 0.035 - Math.abs(i - 2) * 0.004]), w0: 0.5, w1: 2.2, op: 0.6 }); }
    cfg.creases = cr;
  } else if (state === "bundle" || state === "fall") {
    const hand = o.hand ?? "R", g = o.grip ?? (a["hand" + hand] ?? a.handR), sw = (o.swing ?? 0) * Math.sin(t * 4.2 + seed);
    if (state === "bundle") {
      cfg.pitch = o.pitch ?? 6; S = hangSurface(g, { pp, gather: o.gather ?? 0.3, ang: sw, seed, sx: -sw * 0.8 }); at.grip = g; if (a["wr" + hand]) { const wr = a["wr" + hand]; holes.push({ pts: [wr, [g[0] + (g[0] - wr[0]) * 0.0, g[1]]], r: 0.0 }); holes.pop(); }
      const bt = S(0.5, 1); at.bottom = [bt[0], bt[1]];
    } else {
      const u = clamp(o.u ?? ((t - (o.t0 ?? 0)) * 3)), p0 = o.p0 ?? g, p1 = o.p1 ?? [p0[0], a.floor ?? p0[1] + 4 * k], w = u * u, gg = [lerp(p0[0], p1[0], w), lerp(p0[1], p1[1], w)];
      const e = sm(clamp((u - 0.3) / 0.7)), tumble = 28 * Math.sin(Math.PI * u) * (hash(seed) > 0.5 ? 1 : -1), pitch = lerp(6, o.pitch ?? 28, e);
      const A = hangSurface(gg, { pp, gather: lerp(0.3, 0.6, u), ang: tumble, seed, sx: 0 }), B = heapSurface(p1, { pp, seed, size: o.size ?? 1 });
      cfg.pitch = pitch; S = (uu, vv) => lerp3(A(uu, vv), B(uu, vv), e); at.centre = [lerp(p0[0], p1[0], w), lerp(p0[1], p1[1], w) + 20];
      if (u > 0.6) back += `<ellipse cx="${n(p1[0])}" cy="${n(p1[1])}" rx="${n(NU * pp * 0.34 * e)}" ry="${n(NU * pp * 0.12 * e)}" fill="${M.snowS}" opacity="0.4"/>`;
    }
  } else if (state === "heap") {
    const c = o.c ?? [a.pelvis?.[0] ?? 540, a.floor ?? 1500]; cfg.pitch = o.pitch ?? 28; S = heapSurface(c, { pp, seed, size: o.size ?? 1 }); at.centre = c;
    back += `<ellipse cx="${n(c[0])}" cy="${n(c[1] + pp * 0.15)}" rx="${n(NU * pp * 0.36 * (o.size ?? 1))}" ry="${n(NU * pp * 0.14 * (o.size ?? 1))}" fill="${M.snowS}" opacity="0.45"/>`;
    const pk = S(0.5, 0.5); at.top = [pk[0], pk[1]];
    if ((o.snow ?? 1) > 0) { let d = ""; for (let i = 0; i < 9; i++) { const uu = 0.2 + hash(seed + i * 2.1) * 0.6, vv = 0.15 + hash(seed + i * 3.7) * 0.7, P = S(uu, vv), r = (0.06 + hash(seed + i) * 0.07) * pp; d += `<path d="${smooth(Array.from({ length: 7 }, (_, q) => [P[0] + Math.cos(q * 0.9 + i) * r * (1 + 0.3 * hash(i * 7 + q)), P[1] + P[2] * 0.14 + Math.sin(q * 0.9 + i) * r * 0.5]), true, 0.5)}" fill="${M.snow}"/>`; } over.push(d); }
  } else if (state === "wrap") {
    const u = clamp(o.u ?? 0), g = a.neck, hands = o.hands ?? [[g[0] - 0.9 * k, g[1] - 0.6 * k], [g[0] + 0.9 * k, g[1] - 0.6 * k]];
    const B = ringSurface(a, SIT, { phiC: Math.PI, seed, lag: [0, 0] }), d = [hands[1][0] - hands[0][0], hands[1][1] - hands[0][1]], L = NV * pp * 0.78;
    const A = (uu, vv) => { const s2 = (uu - 0.2) / 0.6; return [hands[0][0] + d[0] * s2, hands[0][1] + d[1] * s2 + vv * L, Math.sin(uu * TAU * 2 + seed) * pp * 0.5 * sm(vv * 3) + pp * 0.9]; };
    S = (uu, vv) => lerp3(A(uu, vv), B(uu, vv), sm(clamp((u - 0.28 * vv) / 0.72)));
    cfg.pitch = o.pitch ?? 12; if (u < 0.55) hands.forEach((h) => holes.push({ pts: [h, h], r: 0.3 * k }));
    const e = S(0, 0); at.edge = [e[0], e[1]];
  } else throw new Error(`bek blanket: no state ${state} (cape | bundle | fall | heap | wrap | worn)`);
  cfg.holes = holes; cfg.over = over.join(""); cfg.extraBack = back;
  const R = renderCloth(S, cfg);
  let backS = R.back, frontS = R.front;
  if (o.fine !== false && k >= 60) {
    const map = {}; for (const c of R.used) map[c] = { kind: "weave", a: 0.3, size: 1 };
    const od = { k, min: Math.max(16, pp * 0.35), light: M.bCream };
    backS = dress(backS, map, od); frontS = dress(frontS, map, od);
  }
  blanket.LAST = { bytes: backS.length + frontS.length, pieces: R.pieces, bbox: R.bbox, state };
  return { back: backS, front: frontS, at };
}
