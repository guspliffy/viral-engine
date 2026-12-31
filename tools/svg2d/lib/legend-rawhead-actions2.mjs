// Rawhead stock-cast actions, round 2 (T-B5e, 10 Dec 2026): N3 hideFaceMouth + N4 cling rebuilt in a NEW file (the first versions live in
// legend-rawhead-actions.mjs and stay as they are). Never edits folklore/stock. Same clip contract as actor(): { name, dur, at(t) -> { pose, Y, x } }.
//   import { actor, play } from "./folklore/stock/actions.mjs";   const A = actor(person, { dir: 1 });
//   import { hideFaceMouth, cling, drawCling, CLING } from "./legend-rawhead-actions2.mjs";
//
// N3  hideFaceMouth(A, { host: A.sit(4.2) (host clip), t0: 0.8, hold: until the end - 0.9 (t1 = dur - 0.9 - release), ramp: 0.15 (the bolt, s),
//                        release: 0.4, drop: 0.35 (hh the fold layout is lowered: eyes stay clear) })   child only, any host (sit, stand).
//     both hands fold over the MOUTH (stock fold layout, dy lowered by `drop`), nod 0, expr fear. Hands pass the chest on the way in.
// N4  cling(A, { drag: "auto" | 0..1 (auto), slideAt: 1.2 (s), slide: 0.4 (s), dur: 3.2, scream: [t0, t1] ([2, 3]) })   child only, one shot.
//     clip.at(t) -> { pose, Y, x, cling: { u, grip, scream, g: { L: [x,y,z], R }, free: { L, R } } }.
//     Figure frame: tread-5 top y 0, tread-6 nosing z 0 (y = R = 0.983 hh), +z up the flight, hh = 24 cm (rise 0.983, run 0.833 hh).
//     Prone ALONG the flight, head UP the slope (pitch 40.3 = the slope), chest on the stairs, face to the stairs, head turned to camera.
//     The head centre sits 0.9 hh DOWN the slope of the hand line (hand line = the nosing, measured along the slope: straight down it is
//     2.0 hh out of the 1.92 hh arm), head pitch 18 deg (nod -22), 8 deg while the scream lifts it 10 deg (expr scream). Arms bend OUT
//     (elbow pole = sideways, ~120 deg) so both forearms lie flat along the tread, both wrists placed by gripTarget so the grip of the
//     hand sits on the nosing (pose grip, hands x = +-1.3 hh). Hands carry one "intended" line (HAND_SIZE 0.44).
//     Drag: the WHOLE layer (body, arms, nightshirt) slides one tread down the slope (20 cm along, -23.6 up) in `slide` s, eased;
//     the hands let go 0.1 s before the slide (open, 0.14 hh off the nosing) and re-grip the tread-5 nosing 0.1 s after it.
//     A numeric `drag` freezes the pose at that progress (grip 0 while 0 < drag < 1).
//   drawCling(person, drawStock, state, at, { shirt, dark, draw }) -> svg. The stock figure clipped 0.35 hh below the chest, the
//     nightshirt silhouette laid over the cut, widening a little and fading into the crack dark within 40 cm (1.7 hh); no legs ever.
//     It first places the wrists with gripTarget (needs the screen `at` = { x, y, k }), so call it, never drawStock, for a cling frame.
//   CLING = the numbers (R, run, slope unit vectors, headDown 0.9, grip x).
import { layer } from "./kit/moves.mjs";
import { torso, solve, project, unproject, Ry, mv, add, sub, mul, unit, len, lerp, clamp, smooth, D2R } from "./kit/skeleton.mjs";
import { gripTarget } from "./contacts.mjs";
import { uid } from "./folklore/stock/draw.mjs";

const ease = smooth, clone = (o) => JSON.parse(JSON.stringify(o));
const lerp3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const sdOf = (S) => (S === "L" ? 1 : -1);
const CMc = 24, RISE = 23.6, GOING = 20;
const norm = (s) => { const py = s.pose.yaw ?? 0; return py ? { ...s, Y: s.Y + py, pose: { ...s.pose, yaw: 0 } } : s; };
const R_ = RISE / CMc, RUN = GOING / CMc, SL = Math.hypot(R_, RUN);
// slope unit (up the flight) and the outward normal, as (z, y) in the figure frame
export const CLING = { R: R_, run: RUN, u: [RUN / SL, R_ / SL], n: [-R_ / SL, RUN / SL], headDown: 1.3, gripX: 1.3, pitch: Math.atan2(RUN, R_) / D2R, nod: -22, lift: 10 };

// ====================================================================================== N3 hideFace at the mouth
export function hideFaceMouth(A, o = {}) {
  const P = A.P, d = A.dir, host = o.host ?? A.sit(o.dur ?? 4.2), dur = host.dur, t0 = o.t0 ?? 0.8, ramp = o.ramp ?? 0.15, rel = o.release ?? 0.4, t1 = o.t1 ?? dur - 0.9 - rel, drop = o.drop ?? 0.35;
  if (A.person.kind !== "child") throw new Error("hideFaceMouth: child only");
  const clip = { name: host.name + "+hideMouth", dur, info: host.info };
  clip.at = (t) => {
    const s0 = norm(host.at(t)), s = { ...s0, pose: clone(s0.pose) }, p = s.pose, Tt = torso(p, P);
    const up = ease((t - t0) / ramp) * (1 - ease((t - t1) / rel)), mixW = ease((t - t0 - 0.02) / (ramp * 0.8)) * (1 - ease((t - t1 - 0.1) / (rel * 0.8))), fold = up;
    if (up <= 0) return s;
    for (const S of ["L", "R"]) {   // chest hands on the way (the fold blends in over them)
      const sd = sdOf(S), sh = S === "L" ? Tt.sL : Tt.sR, at = add(sh, [-sd * 0.25, -0.75, 0.45]), mid = lerp3(sh, at, 0.5);
      p.hands[S] = layer(p.hands[S], { at, elbow: add(mid, [sd * 0.3, -1, -sd * d * 0.2]) }, up);
    }
    if (mixW > 0) { const dy = (1 - fold) * 0.75 + drop * fold; p.fold = { L: { dx: -0.1, dy: dy - 0.06, w: mixW }, R: { dx: -0.1, dy: dy - 0.06, w: mixW } }; }
    p.head = { ...p.head, nod: lerp(p.head?.nod ?? 0, 0, fold) }; p.expr = "fear";
    return s;
  };
  return clip;
}

// ====================================================================================== N4 cling
const sn = (s, o) => [CLING.u[0] * s + CLING.n[0] * o, CLING.u[1] * s + CLING.n[1] * o];   // slope coords (along, out) -> (z, y) offset
export function cling(A, o = {}) {
  const P = A.P, d = A.dir;
  if (A.person.kind !== "child") throw new Error("cling: child only");
  const dur = o.dur ?? 3.2, slideAt = o.slideAt ?? 1.2, sl = o.slide ?? 0.4, drag = o.drag ?? "auto", sc = o.scream ?? [2.0, 3.0], Y = (o.yaw ?? 35) * d, { R, run } = CLING, gx = o.gripX ?? CLING.gripX;
  const release = o.release ?? false;   // true: the old drag (hands let go 0.1 s round the slide); default: both hands keep gripping the whole time (film, FABLE-CHECK 9)
  const uOf = (t) => (typeof drag === "number" ? drag : ease((t - slideAt) / sl));
  const gripOf = (t) => (!release ? 1 : typeof drag === "number" ? (drag > 0 && drag < 1 ? 0 : 1) : t < slideAt - 0.1 || t > slideAt + sl + 0.1 ? 1 : 0);
  const clip = { name: "cling", dur, info: { rise: R, run, cm: CMc } };
  clip.at = (t) => {
    const p = clone(A.rest(t).pose), u = uOf(t), grip = gripOf(t), scr = clamp(ease((t - sc[0]) / 0.3) * (1 - ease((t - sc[1]) / 0.3)));
    const dz = -run * u, dy = -R * u;   // the whole layer slides one tread down
    Object.assign(p, { pitch: CLING.pitch, bend: 0, twist: 0, side: 0, roll: 0, yaw: 0 });
    p.head = { ...(p.head ?? {}), yaw: -45 * d, nod: CLING.nod - CLING.lift * scr, tilt: 0 };
    p.root = [0, 0, 0];
    const T0 = torso({ ...p, head: { ...p.head, nod: CLING.nod } }, P), mid0 = lerp3(T0.sL, T0.sR, 0.5), dot2 = (a, b) => a[0] * b[0] + a[1] * b[1];
    const hs = dot2([T0.head[2], T0.head[1]], CLING.u), ms = dot2([mid0[2], mid0[1]], CLING.u), mo = dot2([mid0[2], mid0[1]], CLING.n);
    // root: head centre CLING.headDown down the slope of the nosing; shoulder line 0.38 hh off the stair surface
    const bz = dz, by = R + dy, ws = -CLING.headDown - hs, wo = 0.38 - mo, off = sn(ws, wo);
    p.root = [0, by + off[1], bz + off[0]];
    const Tt = torso(p, P), g = {}, free = {};
    p.feet = { L: { ball: [0.2, p.root[1] - 2, p.root[2] - 1.2], pitch: 0, planted: false, flat: true, yaw: 0 }, R: { ball: [-0.2, p.root[1] - 2, p.root[2] - 1.2], pitch: 0, planted: false, flat: true, yaw: 0 } };
    for (const S of ["L", "R"]) {
      const sd = sdOf(S), sh = S === "L" ? Tt.sL : Tt.sR, gp = [sd * gx, by, bz], lift = sn(0, (1 - grip) * 0.16);
      g[S] = gp; free[S] = [gp[0], gp[1] + lift[1], gp[2] + lift[0]];
      const tip = free[S], pole = [sd * 0.7, -0.8, 0.2];   // elbow out sideways and into the stair surface (forearm on the tread); the wrist is set in drawCling (gripTarget)
      const sc2 = unit(sub(tip, sh)), D = len(sub(tip, sh));
      p.hands[S] = { at: add(sh, mul(sc2, Math.min(D, 0.97 * (P.ua + P.fa)))), elbow: add(lerp3(sh, tip, 0.5), pole), pose: grip ? "grip" : "open", holds: grip ? "nosing" : undefined };
    }
    p.expr = scr > 0.5 ? "scream" : "fear";
    return { pose: p, Y, x: 0, cling: { u, grip, scream: scr, g, free } };
  };
  return clip;
}

// draw a cling frame: wrists from gripTarget, the stock figure clipped below the chest, the nightshirt laid over the cut and fading into the dark
export function drawCling(person, drawStock, state, at, o = {}) {
  const P = person.fig.P, k = at.k, Y = state.Y, cl = state.cling, p = clone(state.pose), Tt0 = torso(p, P), id = uid("cling");
  for (const S of ["L", "R"]) {   // the wrist so the hand's grip lands on the nosing (screen px, as armTo place does)
    const sh = S === "L" ? Tt0.sL : Tt0.sR, sp = project(sh, at, Y, p.root), G = project(cl.free[S], at, Y, p.root);
    const ang = Math.atan2(G[0] - sp[0], -(G[1] - sp[1])) / D2R, gt = gripTarget({ grip: [G[0], G[1]], pose: cl.grip ? "grip" : "open", scale: P.hand * k / 280, ang });
    p.hands[S] = { ...p.hands[S], at: unproject([gt.x, gt.y], at, Y, sp[2]) };
  }
  const Tt = torso(p, P), J = solve(p, P).J;
  const pr = (q) => project(q, at, Y, J.pelvis), chest = pr(Tt.chest), waist = pr(Tt.waist), ax = unit([waist[0] - chest[0], waist[1] - chest[1], 0]), nx = [-ax[1], ax[0]];
  const cut = [chest[0] + ax[0] * 0.35 * k, chest[1] + ax[1] * 0.35 * k], far = 1.7 * k, big = 6 * k;
  const poly = (pts) => pts.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" ");
  const keep = [[cut[0] + nx[0] * big, cut[1] + nx[1] * big], [cut[0] - nx[0] * big, cut[1] - nx[1] * big], [cut[0] - nx[0] * big + ax[0] * big, cut[1] - nx[1] * big + ax[1] * big], [cut[0] + nx[0] * big + ax[0] * big, cut[1] + nx[1] * big + ax[1] * big]];
  // keep = the half-plane BEHIND the cut line (towards the head): flip the sign of the walk along ax
  const back = keep.map((q, i) => (i < 2 ? q : [q[0] - 2 * ax[0] * big, q[1] - 2 * ax[1] * big]));
  const w = 0.62 * k, end = [cut[0] + ax[0] * far, cut[1] + ax[1] * far], shirt = o.shirt ?? "#cfc4b0", dark = o.dark ?? "#07050a";
  // fear eyes (stock lids slope inner-low = a scowl): outer lid corner 0.1 hh lower than the stock slope (inner end up = worry, not scowl), the lid arches wide; brows stay in the fringe (hair colour)
  const N = "(-?[\\d.]+)", fixEye = (svg) => svg
    .replace(new RegExp(`M${N},${N} Q${N},${N} ${N},${N} Q${N},${N} ${N},${N} Z`, "g"), (m, a, b, c, d, e, f, g2, h, i2, j) => `M${a},${b} Q${c},${d} ${e},${(+f + 0.1 * k).toFixed(1)} Q${g2},${h} ${i2},${j} Z`)
    .replace(new RegExp(`M${N},${N} Q${N},${N} ${N},${N} l`, "g"), (m, a, b, c, d, e, f) => `M${a},${b} Q${c},${d} ${e},${(+f + 0.1 * k).toFixed(1)} l`);
  const body = fixEye(drawStock(person, p, { ...at, yaw: Y }, o.draw));
  const cloth = [[cut[0] + nx[0] * w, cut[1] + nx[1] * w], [cut[0] - nx[0] * w, cut[1] - nx[1] * w], [end[0] - nx[0] * w * 1.15, end[1] - nx[1] * w * 1.15], [end[0] + nx[0] * w * 1.15, end[1] + nx[1] * w * 1.15]];
  return `<defs><clipPath id="${id}c"><polygon points="${poly(back)}"/></clipPath><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${cut[0].toFixed(1)}" y1="${cut[1].toFixed(1)}" x2="${end[0].toFixed(1)}" y2="${end[1].toFixed(1)}"><stop offset="0" stop-color="${shirt}"/><stop offset="0.35" stop-color="${shirt}" stop-opacity="0.9"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>`
    + `<g clip-path="url(#${id}c)">${body}</g><polygon points="${poly(cloth)}" fill="url(#${id}g)"/>`;
}
