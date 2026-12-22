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
//   state "cape"   round a standing / walking person's shoulders (Sam 5-15, every yaw): held shut at the chest by ONE hand (o.hold "L" | "R", default "L": proven through walk + turn; "R" pops its elbow at yaw 0 in stock reachTo: that hand is cut out of the cloth so the person's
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
let PREC = 1;
const fx = (v) => (PREC ? Math.round(v * 10) / 10 : Math.round(v));
const P2 = (p) => `${fx(p[0])},${fx(p[1])}`;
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
  const sp0 = (0.075 - j * 0.0135) * k * strength, per = (hash(seed + j * 5.1) - 0.5) * 0.5, steps = Math.floor(a);
  for (let i = 0; i <= steps; i++) {
    const dt = i === steps ? a - steps : 1; if (dt <= 0) continue;
    const bend = sm(i / 38), ang = lerp(dir + per * 20, -90, bend) * D2R, sp = sp0 * Math.exp(-i / 11) + 0.0042 * k * strength * (0.4 + bend);
    x += Math.cos(ang) * sp * dt; y += Math.sin(ang) * sp * dt;
  }
  return [x, y];
}
const BREATH_LINE = "#9fb4d8";
// the lobes drawn as ONE airy puff: round lobes, one union outline, a cool rim only along the underside of the whole cloud, no inner lines (22 Dec: inner lines and a see-through fade read as a stone in front of a face)
function cloudSvg(lobes, lw, fillC, shC, lnC) {
  const c = (L, dx, dy, r) => `<circle cx="${n(L.p[0] + dx)}" cy="${n(L.p[1] + dy)}" r="${n(Math.max(0.5, r))}"/>`, w = Math.max(2, lw);
  return `<g fill="${lnC}">${lobes.map((L) => c(L, 0, 0, L.r + w)).join("")}</g><g fill="${shC}">${lobes.map((L) => c(L, 0, 0, L.r)).join("")}</g><g fill="${fillC}">${lobes.map((L) => c(L, -0.07 * L.r, -0.16 * L.r, L.r * 0.88)).join("")}</g>`;
}
// one puff: seven round lobes leave the mouth one after the other, spread, rise a little and then SHRINK away one by one (it breaks into small bits and is gone): never a big see-through blob
const PUFF = [[0.15, 0], [0.135, 0.75], [0.13, -0.8], [0.115, 0.35], [0.105, -0.05], [0.085, 1], [0.07, -0.9]], GONE = [9, 4, 7, 2, 5, 0, 3];
function puffSvg(mouth, dir, k, age, st, seed) {
  const S = st.strength, a0 = dir * Math.PI / 180, ux = Math.cos(a0), uy = Math.sin(a0), NL = S >= 0.6 ? 7 : 5, K = k * S, lobes = [], pts = [];
  for (let j = 0; j < NL; j++) {
    const a = age - j * 1.5; if (a <= 0) continue;
    const e = 1 - Math.exp(-a / 8), along = K * (0.1 + (0.62 - 0.065 * j) * e + 0.0035 * a), side = K * 0.15 * PUFF[j][1] * e * (1 + 0.012 * a) + Math.sin(a / 9 + j * 1.9 + seed) * 0.012 * K;
    const r = K * PUFF[j][0] * (0.92 + 0.16 * hash(seed * 7 + j)) * (1 - Math.exp(-a / 5)) * (1 - sm((age - 20 - 1.6 * GONE[j]) / 13));
    if (r < 1.2) continue;
    const q = [mouth[0] + ux * along - uy * side, mouth[1] + uy * along + ux * side - 0.0045 * k * a];
    lobes.push({ p: q, r }); pts.push([q[0] - r, q[1] - r], [q[0] + r, q[1] + r]);
  }
  if (!lobes.length) return null;
  return { svg: `<g opacity=".94">${cloudSvg(lobes, 0.009 * k, E.breath, E.breathS, BREATH_LINE)}</g>`, bbox: bboxOf(pts), alpha: lobes.length / NL };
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
  const fadeOut = 1 - sm((u - (1 - 1.2 / dur)) / (1.2 / dur)), alpha = 0.95, lobes = [], NL = 9;
  for (let j = 0; j < NL; j++) {
    const a = u * 165 - j * 5.2; if (a <= 0) continue;
    const rise = (a / 165) ** 1.25 * 1.9 * k * S, sway = Math.sin(a / 33 + seed + j * 0.7) * 0.07 * k * S, side = [-0.02, 0.17, -0.19, 0.08, 0.27, -0.1, -0.29, 0.02, 0.2][j] * k * S * (1 + 0.35 * u);
    const p = [mouth[0] + side * sm(a / 30) + sway, mouth[1] - rise * (0.82 + 0.05 * j) - 0.05 * k * S * (1 - Math.exp(-a / 12))];
    const r = (0.1 + 0.085 * (NL - j) / NL) * k * S * (1 - Math.exp(-a / 14)) * (1 + 0.45 * sm(a / 150)) * (1 - sm((fadeOut > 0.999 ? 0 : 1 - fadeOut) * 1.7 - 0.09 * [4, 1, 6, 2, 0, 5, 3, 7, 0][j]));
    if (r > 1.2) lobes.push({ p, r, s: seed * 13 + j * 9 });
  }
  if (!lobes.length) return "";
  const lw = Math.max(1.4, 0.011 * k), ln = lineCol(E.breathS, 0.42), dim = mix(E.breathS, M.sky1, 0.42), dimS = mix(E.breathS, M.sky0, 0.62);
  let svg;
  if (o.stripes?.length) {
    const id = LB.uid("bb");
    svg = cloudSvg(lobes, lw, dim, dimS, lineCol(dimS, 0.3)) + `<clipPath id="${id}">${o.stripes.map((p) => `<path d="${poly(p)}"/>`).join("")}</clipPath><g clip-path="url(#${id})">${cloudSvg(lobes, lw, E.breath, E.breathS, BREATH_LINE)}</g>`;
  } else svg = cloudSvg(lobes, lw, E.breath, E.breathS, BREATH_LINE);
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
  const red = (i + j) % 2 === 0, base = red ? "bRed" : (((i >> 1) + j) % 2 ? "bCream" : "bOchre"), h = hash(i * 3.1 + j * 7.7 + 0.5), m = Math.floor(h * 4);
  return { base, motif: h < 0.5 ? "leaf" : "star", mc: base === "bRed" ? (m % 2 ? "bCream" : "bOchre") : "bRed" };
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
    for (const y of [0.16, -0.06]) d += lens(mp, [0, y], [-0.27, y - 0.14], 0.12) + lens(mp, [0, y], [0.27, y - 0.14], 0.12);
    d += lens(mp, [0, -0.2], [0, -0.38], 0.15);
  } else {
    const pts = []; for (let i = 0; i < 16; i++) { const an = i * Math.PI / 8, r = i % 2 ? 0.115 : (i % 4 ? 0.25 : 0.38); pts.push(mp([Math.cos(an) * r, Math.sin(an) * r])); }
    d += poly(pts);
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
  PREC = c.pp >= 160 ? 1 : 0;
  const pr = (c.pitch ?? 10) * D2R, sp = Math.sin(pr), cp = Math.cos(pr), pp = c.pp, seed = c.seed ?? 1, lw = c.lw;
  const su = pp >= 60 ? 2 : 1, sv = 1, RU = NU * su * 2, RV = NV * sv * 2, scr = (p) => [p[0], p[1] + p[2] * sp];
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
    const am = (a0 + a1) / 2, bm = (b0 + b1) / 2, ring = [G[b0][a0], G[b0][am], G[b0][a1], G[bm][a1], G[b1][a1], G[b1][am], G[b1][a0], G[bm][a0]];
    const ringS = ring.map(scr); allPts.push(...ringS);
    const nP = normalOf(...pc), face = nP[0] * view[0] + nP[1] * view[1] + nP[2] * view[2], zc = (pc[0][2] + pc[1][2] + pc[2][2] + pc[3][2]) / 4;
    let g = "";
    for (let sa = 0; sa < su; sa++) for (let sb = 0; sb < sv; sb++) {
      const x0 = (i * su + sa) * 2, y0 = (j * sv + sb) * 2, q = [G[y0][x0], G[y0][x0 + 2], G[y0 + 2][x0 + 2], G[y0 + 2][x0]];
      const nn = normalOf(...q), fc = nn[0] * view[0] + nn[1] * view[1] + nn[2] * view[2], lam = nn[0] * LIGHT[0] + nn[1] * LIGHT[1] + nn[2] * LIGHT[2];
      const d = clamp((0.62 - lam) / 1.15), qd = Math.round(d * 5) / 5, baseC = M[pk.base], tone = M[pk.base + "T"];
      const col = fc < 0.04 ? mix(tone, M[pk.base + "L"], 0.45) : mix(baseC, tone, qd * 0.92);
      used.add(col);
      const pts = (pp >= 45 ? [q[0], G[y0][x0 + 1], q[1], G[y0 + 1][x0 + 2], q[2], G[y0 + 2][x0 + 1], q[3], G[y0 + 1][x0]] : q).map(scr);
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
  { v: 0, h: -0.05, rx: 0.3, rz: 0.3, zc: 0, cov: cov[0], pl: 0 }, { v: 0.07, h: 0.0, rx: 0.66, rz: 0.4, zc: 0, cov: cov[0], pl: 0.01 }, { v: 0.18, h: 0.14, rx: 0.9, rz: 0.5, zc: 0, cov: lerp(cov[0], cov[1], 0.3), pl: 0.03 },
  { v: 0.45, h: 0.48, rx: 0.96, rz: 0.55, zc: 0, cov: cov[1], pl: 0.05 }, { v: 0.8, h: 0.9, rx: 1.0, rz: 0.64, zc: 0, cov: lerp(cov[1], cov[2], 0.7), pl: 0.07 }, { v: 0.9, h: 1, rx: 1.12, rz: 0.72, zc: 0, cov: cov[2], pl: 0.08 },
  { v: 1, h: 1, rx: 1.5, rz: 1.05, zc: 0, cov: cov[2] - 0.02, pl: 0.05 }];
const WORN = (cov) => [
  { v: 0, h: -0.09, rx: 0.34, rz: 0.32, zc: 0, cov: cov[0], pl: 0 }, { v: 0.07, h: 0.0, rx: 0.6, rz: 0.4, zc: 0, cov: cov[0], pl: 0.01 }, { v: 0.2, h: 0.14, rx: 0.8, rz: 0.48, zc: 0, cov: cov[0], pl: 0.03 },
  { v: 0.5, h: 0.5, rx: 0.8, rz: 0.52, zc: 0, cov: cov[1], pl: 0.05 }, { v: 0.84, h: 0.97, rx: 0.86, rz: 0.58, zc: 0, cov: cov[2], pl: 0.06 }, { v: 0.92, h: 1, rx: 0.98, rz: 0.68, zc: 0, cov: cov[2], pl: 0.07 },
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
// the folded armful (June's bundle): a rounded, squashed parcel 1.5 k wide and 0.85 k high, hung from the grip g (top middle); two ridges (fold edges) run across its front,
// the patches are bent with them, and the lower right corner hangs down 0.35 k. u across, v down; `spread` (0..1, the fall) opens it out a little.
function parcelSurface(g, o) {
  const k = o.k, Wd = 1.5 * k * (1 + 0.25 * (o.spread ?? 0)), Hd = 0.85 * k, ang = (o.ang ?? 0) * D2R, c = Math.cos(ang), s = Math.sin(ang), ph = (o.seed ?? 1) * 1.7, cy = 0.46 * Hd;
  const F = [[0.34, 0.1, 0.2], [0.68, -0.08, 0.24]];   // fold ridges: v at the middle, slope across u, height (k)
  return (u, v) => {
    const a = 2 * u - 1, b = 2 * v - 1, rx = lerp(a, a * Math.sqrt(1 - b * b / 2), 0.55), ry = lerp(b, b * Math.sqrt(1 - a * a / 2), 0.55);
    const cw = sm(clamp((a - 0.3) / 0.7)) * sm(clamp((b - 0.25) / 0.75));            // the hanging corner (lower right)
    let x = rx * Wd / 2 - cw * 0.12 * k * a, y = cy + ry * Hd / 2 + cw * 0.35 * k;
    let z = (0.2 * Math.max(0, 1 - (a * a + b * b) * 0.62) + 0.03 * Math.sin(u * 7 + ph)) * k;
    for (const [fv, sl, h] of F) {
      const d = v - (fv + sl * (u - 0.5)), w = Math.max(0, 1 - Math.abs(d) / 0.13);
      z += h * k * w * w * (3 - 2 * w) * (1 - Math.abs(a) * 0.35); y += d > 0 ? 0.07 * k * w : -0.07 * k * w; x += 0.02 * k * d * 8 * w;
    }
    const sx = (o.sx ?? 0) * v * v;
    return [g[0] + (x + sx) * c - y * s, g[1] + (x + sx) * s + y * c, z];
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
  const k = a.k ?? 100, hh = a.hh ?? 23, pp = PATCH_CM * k / hh, lw = clamp(k * 0.02, 1.6, 4.5), seed = o.seed ?? 1, side = o.hold ?? "L", at = {};
  const cfg = { pp, lw, seed, pitch: o.pitch ?? 10 }, holes = [], over = [];
  const near = Math.cos((a.yaw ?? 0) * D2R) > -0.3, handHole = (S, r = 0.19) => { const wr = a["wr" + S], hd = a["hand" + S], el = a["elb" + S]; if (wr && hd) { holes.push({ pts: [[wr[0] + (hd[0] - wr[0]) * 1.8, wr[1] + (hd[1] - wr[1]) * 1.8], wr], r: r * k }); if (el) holes.push({ pts: [el, wr], r: 0.17 * k }); } };
  let S, back = "";
  const v = o.v ?? [0, 0], lagX = clamp(-v[0] * 0.11, -0.7 * k, 0.7 * k), lagY = 0, swayAmp = clamp(Math.hypot(v[0], v[1]) / (2.2 * k), 0, 1), sway = Math.sin(t * 5.2 + seed) * 0.5 * swayAmp + t * 0;
  if (state === "cape" || state === "worn") {
    const worn = state === "worn", free = o.free ?? "L", cov = o.cover ?? (worn ? [1.0, 0.92, 0.9] : [0.86, 0.8, 0.74]);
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
      cfg.creases = [{ pts: Array.from({ length: 9 }, (_, i) => [0.06 + i * 0.11, 0.34 - 0.08 * (0.06 + i * 0.11 - 0.5)]), w0: 1, w1: 4.2, op: 0.85 }, { pts: Array.from({ length: 9 }, (_, i) => [0.06 + i * 0.11, 0.68 + 0.08 * (0.06 + i * 0.11 - 0.5)]), w0: 1, w1: 4.2, op: 0.85 }];
      cfg.pitch = o.pitch ?? 16; S = parcelSurface(g, { k, ang: sw, seed, sx: -sw * 0.004 * k }); at.grip = g; if (a["wr" + hand]) { const wr = a["wr" + hand]; holes.push({ pts: [wr, [g[0] + (g[0] - wr[0]) * 0.0, g[1]]], r: 0.0 }); holes.pop(); }
      const bt = S(0.95, 1); at.bottom = [bt[0], bt[1]];
    } else {
      const u = clamp(o.u ?? ((t - (o.t0 ?? 0)) * 3)), p0 = o.p0 ?? g, p1 = o.p1 ?? [p0[0], a.floor ?? p0[1] + 4 * k], w = u * u, gg = [lerp(p0[0], p1[0], w), lerp(p0[1], p1[1], w)];
      const e = sm(clamp((u - 0.3) / 0.7)), tumble = 28 * Math.sin(Math.PI * u) * (hash(seed) > 0.5 ? 1 : -1), pitch = lerp(6, o.pitch ?? 28, e);
      const A = parcelSurface(gg, { k, spread: u, ang: tumble, seed }), B = heapSurface(p1, { pp, seed, size: o.size ?? 1 });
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
    const B = ringSurface(a, SIT, { phiC: Math.PI, seed, lag: [0, 0] }), d = [hands[1][0] - hands[0][0], hands[1][1] - hands[0][1]], span = Math.hypot(d[0], d[1]) || 1, Wf = NU * pp;
    // held by both hands at the top corners, gathered between them, the rest hangs in pleats
    const A = hangSurface(mid2(hands[0], hands[1]), { pp, sw: 1.0, sl: 0.82, gather: clamp(span / Wf, 0.18, 0.55), ang: Math.atan2(d[1], d[0]) / D2R * 0.5, seed });
    S = (uu, vv) => lerp3(A(uu, vv), B(uu, vv), sm(clamp((u - 0.28 * vv) / 0.72)));
    cfg.pitch = o.pitch ?? 12; if (u < 0.55) hands.forEach((h) => holes.push({ pts: [h, h], r: 0.3 * k }));
    const e = S(0, 0); at.edge = [e[0], e[1]];
  } else throw new Error(`bek blanket: no state ${state} (cape | bundle | fall | heap | wrap | worn)`);
  cfg.holes = holes; cfg.over = over.join(""); cfg.extraBack = back;
  const R = renderCloth(S, cfg);
  let backS = R.back, frontS = R.front;
  if (o.fine !== false && k >= 200) {
    const map = {}; for (const c of R.used) map[c] = { kind: "weave", a: 0.32, size: 1, max: 14 };
    const od = { k, min: Math.max(20, pp * 0.4), light: M.bCream, budget: 160 };
    backS = dress(backS, map, od); frontS = dress(frontS, map, od);
  }
  blanket.LAST = { bytes: backS.length + frontS.length, pieces: R.pieces, bbox: R.bbox, state };
  return { back: backS, front: frontS, at };
}

// ================================================================ TELEPHONE
export const phoneFront = (c, k) => ({ c, ex: [k, 0], ey: [0, -k], ez: [0, 0] });
export function phoneView(cam, at = BW.PLAN.PHONE.at) {
  const wallY = BW.PLAN.PHONE.at[1] ?? 238, p = (dx, dh, dy = 0) => cam.project([at[0] + dx, wallY + dy, at[2] + dh]), c = p(0, 0), px = p(1, 0), py = p(0, 1), pz = p(0, 0, -1);
  return { c: [c.x, c.y], ex: [px.x - c.x, px.y - c.y], ey: [py.x - c.x, py.y - c.y], ez: [pz.x - c.x, pz.y - c.y] };
}
const HS = 0.9;   // the handset is drawn 23 cm long in local units, squashed to 20.9
const HAND_OUT = [[-3.4, 11], [0, 11.6], [3.4, 11], [3.9, 8.6], [3.3, 6.4], [1.9, 5], [1.8, 0], [1.9, -5], [3.3, -6.4], [3.9, -8.6], [3.4, -11], [0, -11.6], [-3.4, -11], [-3.9, -8.6], [-3.3, -6.4], [-1.9, -5], [-1.8, 0], [-1.9, 5], [-3.3, 6.4], [-3.9, 8.6]];
const ell = (cx, cy, rx, ry, N = 20) => Array.from({ length: N }, (_, i) => [cx + Math.cos(i / N * TAU) * rx, cy + Math.sin(i / N * TAU) * ry]);
// the coiled cord between two screen points: a true spring (prolate cycloid) along a hanging curve; turns fixed, pitch widens as it stretches
function cordSvg(P0, P1, lenCm, ks, o = {}) {
  const d = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]) || 1, arc = Math.max(lenCm * ks, d * 1.02), s = Math.sqrt(Math.max(0, 3 * d * (arc - d) / 8)) + 0.02 * d;
  const ctl = [(P0[0] + P1[0]) / 2 + (o.side ?? 0) * s * 0.3, (P0[1] + P1[1]) / 2 + 2 * s], r = Math.max(1.1, 0.75 * ks), turns = o.turns ?? 64, N = turns * 7, pts = [];
  const B = (t) => [(1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * ctl[0] + t * t * P1[0], (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * ctl[1] + t * t * P1[1]];
  for (let i = 0; i <= N; i++) {
    const t = i / N, c = B(t), c2 = B(Math.min(1, t + 0.002)), c1 = B(Math.max(0, t - 0.002)), tx = c2[0] - c1[0], ty = c2[1] - c1[1], l = Math.hypot(tx, ty) || 1, Tx = tx / l, Ty = ty / l, th = TAU * turns * t, fade = Math.min(1, t * 40, (1 - t) * 40);
    pts.push([c[0] - Ty * r * Math.sin(th) * fade + Tx * r * 1.05 * -Math.cos(th) * fade, c[1] + Tx * r * Math.sin(th) * fade + Ty * r * 1.05 * -Math.cos(th) * fade]);
  }
  const w = Math.max(1.3, 0.3 * ks), pr = PREC; PREC = ks >= 12 ? 1 : 0;
  const dd = "M" + pts.map(P2).join("L"); PREC = pr;
  return `<path d="${dd}" fill="none" stroke="${INK}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${dd}" fill="none" stroke="${mix(INK, M.phone, 0.4)}" stroke-width="${n(w * 0.4)}" opacity="0.75" stroke-linejoin="round" stroke-linecap="round"/>`;
}
// the handset in its own cm frame (origin = middle of the handle, y up) mapped to the screen by f; ks px per cm
function handsetSvg(f, ks, o = {}) {
  const lw = clamp(ks * 0.13, 1.4, 4.2), sk = (pts) => pts.map((p) => f(p[0], p[1] * HS));
  let s = "";
  const out = smooth(sk(HAND_OUT), true, 0.4);
  s += `<path d="${out}" fill="${M.phone}" stroke="${INK}" stroke-width="${n(lw * 2)}" stroke-linejoin="round"/>`;
  // shade down the left of the handle and under the cups, a lit band on the right
  s += `<path d="${smooth(sk([[-3.9, 8.6], [-3.3, 6.4], [-1.9, 5], [-1.8, 0], [-1.9, -5], [-3.3, -6.4], [-3.9, -8.6], [-3.4, -11], [-2.2, -10.2], [-2.7, -8.6], [-1.3, -5.4], [-1.1, 0], [-1.3, 5.4], [-2.7, 8.6], [-2.2, 10.2], [-3.4, 11]]), true, 0.3)}" fill="${M.phoneT}"/>`;
  s += `<path d="${smooth(sk([[1.2, 4.6], [1.4, 0], [1.2, -4.6], [1.0, -4.6], [0.8, 0], [1.0, 4.6]]), true, 0.2)}" fill="${mix(M.phone, M.bStitch, 0.5)}" opacity="0.7"/>`;
  for (const y of [-2.6, -0.9, 0.9, 2.6]) s += `<path d="M${P2(f(-1.7, y * HS))}L${P2(f(1.7, y * HS))}" stroke="${M.phoneT}" stroke-width="${n(Math.max(1, lw * 0.7))}" stroke-linecap="round" fill="none"/>`;
  for (const sg of [1, -1]) {   // the cups: a rim ring; the inner face (perforated) when asked
    const cy = sg * 8.6, rim = smooth(sk(ell(0, cy, 3.0, 2.2)), true, 0.5);
    s += `<path d="${rim}" fill="${o.inner ? M.phoneT : M.phone}" stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round" opacity="0.95"/>`;
    if (o.inner && ks >= 5) {
      const dots = [[0, 0]]; for (let i = 0; i < 6; i++) dots.push([Math.cos(i * 1.047) * 1.15, Math.sin(i * 1.047) * 0.85]); if (ks >= 14) for (let i = 0; i < 12; i++) dots.push([Math.cos(i * 0.5236 + 0.26) * 2.2, Math.sin(i * 0.5236 + 0.26) * 1.6]);
      s += dots.map(([dx, dy]) => `<path d="${poly(ell(0, 0, 0.26, 0.2 * 1, 7).map(([x, y]) => f(x + dx, (y + dy + cy) * HS)))}" fill="${INK}"/>`).join("");
    }
  }
  return s;
}
export function handset(x, y, k, rot, o = {}) {
  const c = Math.cos(rot * D2R), sn = Math.sin(rot * D2R), f = (px, py) => [x + (px * c - (-py) * sn) * k, y + (px * sn + (-py) * c) * k];
  const port = f(0, -11.6 * HS);
  let s = "";
  if (o.cordTo) s += cordSvg(port, o.cordTo, o.cordLen ?? 90, k, { side: 1 });
  s += handsetSvg(f, k, o);
  handset.LAST = { port, grip: [x, y] };
  return s;
}
export function holdSpec(k, st = {}) {
  return { id: "bek-phone", grip: [0, 0], len: 23 * k, k, turn: true, rot0: 0, draw: (x, y, rot) => handset(x, y, k, rot, { cordTo: st.cordTo, inner: st.inner ?? false }) };
}
export function phone(view, t, o = {}) {
  const { c, ex, ey, ez } = view, m = (x, y, z = 0) => [c[0] + ex[0] * x + ey[0] * y + ez[0] * z, c[1] + ex[1] * x + ey[1] * y + ez[1] * z], ks = Math.hypot(ey[0], ey[1]), lw = clamp(ks * 0.12, 1.4, 4);
  const ring = clamp(o.ring ?? 0), recv = o.receiver ?? "hung", seed = o.seed ?? 1, shake = ring * Math.sin(TAU * 17 * t) , jit = ring * Math.sin(TAU * 23 * t + 1);
  const hx = ring ? 0.12 * jit : 0;   // the whole housing trembles a hair
  const m2 = (x, y, z = 0) => m(x + hx, y, z);
  let s = "";
  // socket + cord first (behind the housing)
  const socket = m2(-4.2, -17.1), L = o.cordLen ?? 90;
  let portP, handSvgFn = null, grip, cent;
  const fr = (ox, oy, rot) => { const c2 = Math.cos(rot * D2R), s2 = Math.sin(rot * D2R); return (px, py) => [ox + (px * c2 + py * s2) * ks, oy + (px * s2 - py * c2) * ks]; };   // handset cm (y already squashed) -> screen
  if (recv === "hung") {
    const rot = shake * 2.2, cr = Math.cos(rot * D2R), sr = Math.sin(rot * D2R), oy = 7.6 + ring * 0.28 * jit;
    const f = (px, py) => m2(px * cr + py * sr + (ring ? 0.1 * shake : 0), -px * sr + py * cr + oy, 1.2);
    portP = f(0, -11.6 * HS); handSvgFn = () => handsetSvg(f, ks, o); cent = f(0, 0); grip = cent;
  } else if (recv === "dangle") {
    const th = (o.swing ?? 14) * Math.exp(-t * 0.35) * Math.sin(TAU * t * 0.62) * D2R, len = 44 * ks, top = [socket[0] + Math.sin(th) * len, socket[1] + Math.cos(th) * len], rot = 180 + th / D2R;
    const f0 = fr(0, 0, rot), pp = f0(0, -11.6 * HS), f = fr(top[0] - pp[0], top[1] - pp[1], rot);
    portP = top; handSvgFn = () => handsetSvg(f, ks, o); cent = f(0, 0); grip = cent;
  } else {
    const hp = recv.hand, f = fr(hp[0], hp[1], recv.ang ?? 0);
    portP = f(0, -11.6 * HS); handSvgFn = () => handsetSvg(f, ks, o); cent = hp; grip = hp;
  }
  if (o.cord !== false) s += cordSvg(socket, portP, L, ks, { side: recv === "hung" ? -1 : 1 });
  // ring arcs, behind the housing edge
  if (ring > 0.05 && recv === "hung") {
    const vis = Math.sin(TAU * 8.5 * t) > -0.2 ? 1 : 0.35;
    for (const sg of [-1, 1]) for (let i = 0; i < 3; i++) { const r = 10.4 + i * 2.3, pts = Array.from({ length: 7 }, (_, q) => { const a = (-30 + q * 10) * D2R; return m2(sg * Math.cos(a) * r, 7.6 + Math.sin(a) * r * 0.9); }); s += `<path d="M${pts.map(P2).join("L")}" fill="none" stroke="${INK}" stroke-width="${n(lw * (1.1 - i * 0.15))}" stroke-linecap="round" opacity="${n(ring * vis * (0.85 - i * 0.2) * 100) / 100}"/>`; }
  }
  // housing: soft-shouldered back box, shade on the right, screws, a bottom lip
  const hp = [[-7.5, 14.8], [-3.5, 17], [0, 17.5], [3.5, 17], [7.5, 14.8], [7.9, 6], [7.9, -6], [7.2, -15.5], [3.6, -17.3], [-3.6, -17.3], [-7.2, -15.5], [-7.9, -6], [-7.9, 6]].map((p) => m2(...p));
  s += `<path d="${smooth(hp.map((p) => [p[0] + ez[0] * 0.4, p[1] + ez[1] * 0.4 + ks * 0.5]), true, 0.4)}" fill="${INK}" opacity="0.18"/>`;
  s += `<path d="${smooth(hp, true, 0.4)}" fill="${M.phone}" stroke="${INK}" stroke-width="${n(lw * 2)}" stroke-linejoin="round"/>`;
  s += `<path d="${smooth([[5.2, 15.2], [7.9, 6], [7.9, -6], [7.2, -15.5], [3.6, -17.3], [5.2, -15], [6.2, -6], [6.2, 6]].map((p) => m2(...p)), true, 0.35)}" fill="${M.phoneT}"/>`;
  s += `<path d="M${P2(m2(-7.4, -13.6))}Q${P2(m2(0, -15.4))} ${P2(m2(7, -13.6))}" fill="none" stroke="${M.phoneT}" stroke-width="${n(lw * 0.9)}" stroke-linecap="round"/>`;
  for (const sx of [-5.2, 5.2]) s += `<path d="${poly(ell(0, 0, 0.5, 0.5, 6).map(([x, y]) => m2(sx + x, 14.6 + y)))}" fill="${M.phoneT}" stroke="${INK}" stroke-width="${n(lw * 0.6)}"/>`;
  // cradle prongs under the handset
  for (const sg of [-1, 1]) s += `<path d="${smooth([[sg * 4.7, 3], [sg * 6.2, 3.4], [sg * 6.2, 11], [sg * 4.7, 11.4]].map((p) => m2(...p)), true, 0.2)}" fill="${M.phoneT}" stroke="${INK}" stroke-width="${n(lw)}"/>`;
  // dial or buttons
  if ((o.dial ?? "rotary") === "rotary") {
    const dc = [0, -9.6];
    s += `<path d="${smooth(ell(dc[0], dc[1], 5.4, 5.4, 24).map((p) => m2(...p)), true, 0.5)}" fill="${mix(M.phone, M.phoneT, 0.55)}" stroke="${INK}" stroke-width="${n(lw * 1.2)}"/>`;
    s += `<path d="${smooth(ell(dc[0], dc[1], 4.8, 4.8, 24).map((p) => m2(...p)), true, 0.5)}" fill="none" stroke="${M.phoneT}" stroke-width="${n(lw * 0.7)}"/>`;
    for (let i = 0; i < 10; i++) { const a = (50 + i * 29) * D2R, p = m2(dc[0] + Math.cos(a) * 3.85, dc[1] + Math.sin(a) * 3.85), r = Math.max(1.3, ks * 0.55); s += `<path d="${poly(ell(0, 0, r, r * 0.92, 8).map(([x, y]) => [p[0] + x, p[1] + y]))}" fill="${INK}"/>`; }
    s += `<path d="${smooth(ell(dc[0], dc[1], 1.9, 1.9, 16).map((p) => m2(...p)), true, 0.5)}" fill="${M.phone}" stroke="${INK}" stroke-width="${n(lw * 0.9)}"/>`;
    s += `<path d="${poly([[4.6, -5.6], [5.9, -6.4], [5.6, -7.6], [4.4, -6.9]].map((p) => m2(...p)))}" fill="${M.phoneT}" stroke="${INK}" stroke-width="${n(lw * 0.7)}"/>`;
  } else {
    for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) s += `<path d="${smooth([[-1.25, -0.9], [1.25, -0.9], [1.25, 0.9], [-1.25, 0.9]].map(([x, y]) => m2(-3.2 + q * 3.2 + x, -4.6 - r * 3 + y)), true, 0.15)}" fill="${mix(M.phone, M.phoneT, 0.35)}" stroke="${INK}" stroke-width="${n(lw * 0.8)}" stroke-linejoin="round"/>`;
  }
  s += handSvgFn();
  phone.LAST = { socket, port: portP, handset: cent, grip };
  return s;
}
export function phoneClose(c, w = 700, t, o = {}) {
  const k = w / (23.2 * HS), x = c[0], y = c[1], ang = o.ang ?? 84;
  let s = handset(x, y, k, ang, { inner: true, cordTo: o.cordTo ?? [x - w * 0.55, y + 760], cordLen: o.cordLen ?? 110 });
  const cr = Math.cos(ang * D2R), sn = Math.sin(ang * D2R), f = (px, py) => [x + (px * cr + py * HS * sn) * k, y + (px * sn - py * HS * cr) * k];
  // scuffs and a worn thumb patch on the handle: short light strokes, hand-cut
  for (let i = 0; i < 7; i++) { const a = f((hash(i + 3) - 0.5) * 2.2, (hash(i * 2.7) - 0.5) * 10), b = [a[0] + (hash(i * 1.3) - 0.3) * 0.9 * k, a[1] + (hash(i * 4.1) - 0.5) * 0.5 * k]; s += `<path d="M${P2(a)}L${P2(b)}" stroke="${M.bStitch}" stroke-width="${n(Math.max(1.2, k * 0.05))}" stroke-linecap="round" opacity="0.5"/>`; }
  return s;
}

// ================================================================ prop shelf helpers (folklore/props/index.mjs entries bek-blanket, bek-phone)
const shelfMood = (o) => { LB.mood(o.threat != null && o.threat >= 0.55 ? "dark" : "lamp"); };
export const shelf = {
  blanket(st = {}, o = {}) { shelfMood(o); const k = (st.k ?? 6) * 23, x = st.x ?? 0, y = st.y ?? 0, a = { k, hh: 23, floor: y, pelvis: [x, y], yaw: 0, sL: [x - k, y - k * 3], sR: [x + k, y - k * 3], neck: [x, y - 3.2 * k] }, B = blanket(st.state ?? "heap", a, st.t ?? 0, { c: [x, y], pitch: 26, fine: false, ...st.o }); return B.back + B.front; },
  phone(st = {}, o = {}) { shelfMood(o); return phone(phoneFront([st.x ?? 0, st.y ?? 0], st.k ?? 10), st.t ?? 0, { ring: st.ring ?? 0, ...st.o }); },
  hold: holdSpec,
};
