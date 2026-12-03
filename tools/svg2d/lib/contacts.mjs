// Contact logs for tools/svg2d/contactcheck.mjs (3 Dec 2026, from the Sol lists of 17 videos: prop contacts were in 33 % of
// round-1 items: a hand floating next to the cup, a bowl that jumps from hands to a waist, a chimney floating above its roof,
// a sock gliding with no hand, a goose foot hanging at mattress height, a figure sliding in a held mid-step pose). Same pattern
// as logArm / logHand in limbs.mjs: nothing runs unless contactcheck set the arrays, so renders are unchanged.
// All points are [x, y]; screen = o + p * k (leave o and k out when the rig already works in screen px).
//   logSurface({ id: "sill", a: [x, y], b: [x, y] })   the top edge a prop or a foot rests on, or a face a hand touches (a table
//              top, the floor line, a stair tread, the window glass), left to right. Log it in every draw that shows it.
//   logProp({ id: "bowl", at: [x, y] (centre), base: [x, y] (the point it rests on), grip: [x, y] (where a hand holds it),
//             heldBy: "mama.R" | ["leni.L", "leni.R"] (hand owners) | null, on: "<surface id>" | null,
//             free: "<why nothing holds it: falling | thrown | hanging on a nail | floating ghost>", state: "full" | "open" ... })
//   logFoot({ owner: "perchta.goose", at: [x, y] (the sole point that touches the floor), planted: true | false, on: "<surface id>" })
const push = (name, e) => { const L = globalThis[name]; if (!Array.isArray(L)) return null; const entry = { k: 1, o: [0, 0], ...e }; L.push(entry); return entry; };
export const logSurface = (e) => push("__SURFLOG", e);
export const logProp = (e) => push("__PROPLOG", e);
export const logFoot = (e) => push("__FOOTLOG", e);

// ---------------------------------------------------------------- computed contacts (3 Dec 2026, Jonny: "sounds good")
// A contact is computed from the thing touched, never placed by eye: the hand goes to the prop's grip point, a held prop hangs
// from the hand's grip point, a resting prop's base sits on its surface, a walking figure's feet come from how far the body
// travelled. Each helper logs what it placed, so contactcheck judges it with no extra call.
import { handPoints, rootPoint } from "./limbs.mjs";

const rad = (d) => d * Math.PI / 180;
const rot = (p, deg) => { const a = rad(deg); return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; };
const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

// a surface: log it and get it back, to pass to restOn / plantFeet. a -> b left to right, screen px (or o + p * k).
//   const sill = surface("sill", [300, 1200], [800, 1200]);
export function surface(id, a, b, o = {}) { const e = { id, a, b, ...o }; logSurface(e); return e; }
// the screen point s px along a surface from its a end, and the surface's slope in degrees
export function along(sf, s) {
  const k = sf.k ?? 1, ox = sf.o?.[0] ?? 0, oy = sf.o?.[1] ?? 0, A = [ox + sf.a[0] * k, oy + sf.a[1] * k], B = [ox + sf.b[0] * k, oy + sf.b[1] * k];
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
  return { x: A[0] + (B[0] - A[0]) * s / L, y: A[1] + (B[1] - A[1]) * s / L, slope: Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI, len: L };
}

// a prop resting on a surface: where to draw it so its base sits ON the line.
//   restOn({ id: "bowl", on: sill, s: 240 (px along sill from its a end) | x: 540 (screen x), base: [0, 30] (the prop's base in its
//            own drawing units, from its origin), k: 1 (prop scale), tilt: false (true: turn the prop with the slope), state })
//   -> { x, y, rot } : draw the prop with translate(x, y) rotate(rot) scale(k)
export function restOn(o) {
  const sf = o.on, s = o.s ?? (() => { const p = along(sf, 0), q = along(sf, 1); return (o.x - p.x) / ((q.x - p.x) || 1); })();
  const P = along(sf, s), r = o.tilt ? P.slope : 0, b = rot([(o.base?.[0] ?? 0) * (o.k ?? 1), (o.base?.[1] ?? 0) * (o.k ?? 1)], r);
  const x = P.x - b[0], y = P.y - b[1], g = o.grip ? rot([o.grip[0] * (o.k ?? 1), o.grip[1] * (o.k ?? 1)], r) : null;
  logProp({ id: o.id, at: [x, y], base: [P.x, P.y], grip: g ? [x + g[0], y + g[1]] : undefined, on: sf.id, state: o.state });
  return { x, y, rot: r };
}

// a hand going to a prop: the wrist position (for attachedArm's hand, or a rig's arm IK target) that puts a limbs.mjs hand's grip
// point exactly on the prop's grip point.
//   gripTarget({ grip: [x, y] (screen), pose: "hold" | "pinch" | "grip", scale, root (attachedArm's root: the hand then points
//                away from it, as attachedArm draws it) | ang (deg, 0 = fingers up: a rig that sets the hand angle itself) })
//   -> { x, y, ang, scale } : the wrist, and the angle and scale the hand is drawn at (pass them on to heldProp's hand)
export function gripTarget(o) {
  const pose = o.pose ?? "hold", G = o.grip;
  const at = (ang, k) => { const g = handPoints({ x: 0, y: 0 }, ang, k, pose).grip; return { x: G[0] - g[0], y: G[1] - g[1] }; };
  if (o.root == null) { const ang = o.ang ?? 0, k = o.scale ?? 1; return { ...at(ang, k), ang, scale: k }; }
  const r = rootPoint(o.root, o.W ?? 1080, o.H ?? 1920); let w = { x: G[0], y: G[1] }, ang = 0, k = o.scale ?? 1;
  for (let i = 0; i < 60; i++) {   // attachedArm turns and sizes the hand from root -> wrist, which moves with the answer: settle it (damped)
    const dx = w.x - r.x, dy = w.y - r.y, len = Math.max(1, Math.hypot(dx, dy));
    ang = Math.atan2(dx, -dy) * 180 / Math.PI; k = Math.min(Math.max(o.scale ?? 1, 0.15), Math.max(0.15, len / 300));
    const nw = at(ang, k); if (Math.hypot(nw.x - w.x, nw.y - w.y) < 0.01) { w = nw; break; } w = { x: (w.x + nw.x) / 2, y: (w.y + nw.y) / 2 };
  }
  return { ...w, ang, scale: k };
}
// a held prop: where to draw it so ITS grip point sits in the hand's grip point, turning with the hand.
//   heldProp({ id: "bowl", hand: { wrist: {x, y}, ang, scale, pose } (a limbs.mjs hand) | { grip: [x, y], ang } (a rig's own hand),
//              by: "mama.R" (the hand's owner), grip: [gx, gy] (the prop's grip point in its own units), k: prop scale, turn: true
//              (the prop turns with the hand: rot = ang + rot0), rot0: 0, state })
//   -> { x, y, rot } : draw the prop with translate(x, y) rotate(rot) scale(k)
export function heldProp(o) {
  const h = o.hand, G = h.grip ?? handPoints(h.wrist, h.ang ?? 0, h.scale ?? 1, h.pose ?? "hold").grip, r = (o.turn === false ? 0 : h.ang ?? 0) + (o.rot0 ?? 0);
  const g = rot([(o.grip?.[0] ?? 0) * (o.k ?? 1), (o.grip?.[1] ?? 0) * (o.k ?? 1)], r), x = G[0] - g[0], y = G[1] - g[1];
  logProp({ id: o.id, at: [x, y], grip: [G[0], G[1]], heldBy: o.by, state: o.state });
  return { x, y, rot: r };
}

// a walking figure's feet, from how far its body travelled along the floor: a foot stays exactly where it landed until the
// body has passed it, then swings to the next landing spot. A body that stands still keeps both feet planted; a body that
// moves always steps, so a glide in a held mid-step pose cannot happen.
//   plantFeet({ owner: "perchta", on: floor, d: body position along the floor (px from its a end, at this t), d0: where the walk
//               started (both feet together there), stride: px per step of ONE foot (e.g. 0.8 leg lengths), lift: px at mid-swing,
//               duty: 0.6 (share of the cycle a foot is planted; > 0.5 keeps one foot down), sep: [left offset, right offset] px across
//               the screen (a front view's stance), names: ["L", "R"] })
//   -> [{ at: [x, y], planted, lift, side }] for the two feet (draw the leg from the hip to at; lift is how high it is off the floor)
export function plantFeet(o) {
  const st = o.stride, duty = o.duty ?? 0.6, lift = o.lift ?? st * 0.12, d = o.d - (o.d0 ?? 0), names = o.names ?? ["L", "R"], sep = o.sep ?? [0, 0];
  const sgn = Math.sign(d) || 1, ad = Math.abs(d);
  return [0, 0.5].map((phi, i) => {
    // foot i swings over u in [n, n + 1 - duty) from spot n - 1 to spot n, then stays planted on spot n; spot -1 is the start, and
    // spot n is where the body will be halfway through that foot's stance (so it lands a little ahead of the body)
    const X = (m) => (m < 0 ? 0 : (m + 1 - duty / 2 + phi) * st), u = ad / st - phi;
    let s = 0, up = 0, planted = true;
    if (u > 0) {
      const n = Math.floor(u), f = u - n, sw = 1 - duty;
      if (f < sw) { const q = ease(f / sw); s = X(n - 1) + (X(n) - X(n - 1)) * q; up = lift * Math.sin(Math.PI * q); planted = q >= 1; }
      else s = X(n);
    }
    const P = along(o.on, (o.d0 ?? 0) + sgn * s + sep[i]), a = rad(P.slope), at = [P.x + Math.sin(a) * up, P.y - Math.cos(a) * up];
    logFoot({ owner: `${o.owner ?? "feet"}.${names[i]}`, at, planted, on: o.on.id });
    return { at, planted, lift: up, side: names[i] };
  });
}
// the nearest body position at or after d where both feet are planted (end a walk there, or a foot stays in the air)
export function stopAt(d, o) {
  const st = o.stride, duty = o.duty ?? 0.6, d0 = o.d0 ?? 0, x = Math.abs(d - d0) / st;
  for (let k = 0; k < 400; k++) { const v = x + k * 0.01, ok = [0, 0.5].every((phi) => { const u = v - phi; return u <= 0 || u - Math.floor(u) >= 1 - duty; }); if (ok) return d0 + Math.sign(d - d0 || 1) * v * st; }
  return d;
}
