// Crime base camera (base step 2b, Dec 2026). ONE camera for crime boards; boards never build their own basis or flip K.r.
//
// THE CONVENTION (pinned by tools/svg2d/crime-base-selftest.mjs): the world of every crime set is x, y up, z, and the camera
// is lib/oldcel3d.mjs mkCam: looking toward +z, world +x is on the screen RIGHT; looking toward -z (turned round), +x is on
// the screen LEFT, exactly as in a real room you turn around in. The image is not mirrored. Malloy's "mirrored right
// vector" (p3b-1 flipX, p1b-2 A7, p2b-3 door) was a spec that placed things by reasoning "x is right" for a camera that
// looked toward -z; negating K.r alone then mirrored the room but not the flat cards in it. The fix is: never reason
// about pixels by hand. Ask the camera:
//   spot(K, P)               -> [sx, sy] where world point P lands (null behind the camera)
//   aimAt(C, P, [sx, sy], f3) -> a camera at C that puts world point P exactly on screen pixel (sx, sy) (spec pins, Sol pins)
//   placeAt(K, sx, d, y = 0) -> the world point at depth d (metres) under screen x sx, at height y (put an actor on a spec pixel)
//   yawFor(K, [fx, fz])      -> the kit yaw that makes a figure face world direction (fx, fz) as seen by K
//   sideOf(K, P)             -> "left" | "right" | "centre" of the frame, for a spec line like "the stair is screen left"
//   flop(svg)                -> the whole frame mirrored (a 'flopped' shot, when a set reads the wrong way round for a Sol
//                               image): set, cards and kit figures all mirror together. Crime frames carry no lettering.
// Scenes, not shots: camTrack(keys) is lib/beats.mjs for 3D cameras, with sugar per key (all relative to the key before):
//   { at, C, T, f3 }                 an absolute camera            { at, push: 0.3 }     move 30 % of the way toward T
//   { at, pan: 12 }  turn T about C by 12 deg (+ = to screen right) { at, tilt: -6 }      T down 6 deg (+ = up)
//   { at, crane: 0.5 } C and T up 0.5 m                            { at, orbit: 20 }     C around T by 20 deg (an arc)
//   { at, truck: 0.4 } C and T 0.4 m to screen right               { at, zoom: 1.3 }     f3 x 1.3
//   { at, close: { P, d: 0.9, f3: 1400, from: [dx, dy, dz] } }  a close-up on world point P from distance d (default from the
//                                    current camera side); add cut: true for a cut-in, otherwise the camera travels in.
//   track(t) -> K (an mkCam object: use it anywhere a set takes K)   track.state(t) -> { C, T, f3 }   track.framings() / longestHold()
// dolly(K, frac, T) keeps every extra field of K (a set's per-camera exposure stays attached).
import { mkCam, toCam, proj, vsub, vnorm, vadd, vdot } from "../oldcel3d.mjs";
import { beats } from "../beats.mjs";

export { mkCam };
export const W = 1080, H = 1920, D2R = Math.PI / 180;
export const camera = (C, T, f3 = 1000, up = null) => mkCam(C, T, f3, up);
export const spot = (K, P) => proj(K, P);
export function sideOf(K, P, m = 0.1) { const q = proj(K, P); if (!q) return "behind"; return q[0] < W * (0.5 - m) ? "left" : q[0] > W * (0.5 + m) ? "right" : "centre"; }
export function placeAt(K, sx, d, y = 0) {
  const lat = (sx - W / 2) * d / K.f3, p = [0, 1, 2].map((i) => K.C[i] + K.f[i] * d + K.r[i] * lat);
  return [p[0], y, p[2]];
}
// solve T so that world point P lands on pixel (sx, sy) for a camera at C (Newton steps on the screen error; converges in < 10)
export function aimAt(C, P, px, f3 = 1000, T0 = null) {
  let T = T0 ? T0.slice() : P.slice();
  for (let it = 0; it < 40; it++) {
    const K = mkCam(C, T, f3), q = proj(K, P);
    if (!q) { T = P.slice(); continue; }
    const ex = q[0] - px[0], ey = q[1] - px[1];
    if (Math.abs(ex) < 0.25 && Math.abs(ey) < 0.25) break;
    const dist = Math.hypot(...vsub(T, C));
    T = [0, 1, 2].map((i) => T[i] + K.r[i] * ex * dist / f3 - K.u[i] * ey * dist / f3);
  }
  return mkCam(C, T, f3);
}
export const yawFor = (K, d) => Math.atan2(d[0] * K.r[0] + d[1] * K.r[2], -(d[0] * K.f[0] + d[1] * K.f[2])) / D2R;
export const flop = (svg) => `<g transform="translate(${W} 0) scale(-1 1)">${svg}</g>`;
export function dolly(K, frac, T = null) {
  const TT = T ?? vadd(K.C, K.f, 3), d0 = Math.hypot(...vsub(TT, K.C)), C = vadd(K.C, K.f, frac * d0);
  return { ...K, ...mkCam(C, TT, K.f3) };
}

const rotY = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; };
// resolve sugar keys into absolute { C, T, f3 } keys for beats()
function resolve(keys) {
  let cur = null;
  return [...keys].sort((a, b) => a.at - b.at).map((k) => {
    let { C, T, f3 } = cur ?? {}, arc = null;
    if (k.C) C = k.C; if (k.T) T = k.T; if (k.f3) f3 = k.f3;
    if (k.close && (!C || !T)) { const c = k.close; if (!c.from) throw new Error(`camTrack: a first close key needs close.from`); T = c.P; C = vadd(c.P, vnorm(c.from), c.d ?? 0.9); f3 = c.f3 ?? f3 ?? 1200; }
    if (!C || !T || !f3) throw new Error(`camTrack: key at ${k.at} has no full camera yet (first key needs C, T, f3)`);
    const K = mkCam(C, T, f3), D = vsub(T, C);
    if (k.push) C = vadd(C, D, k.push);
    if (k.pan) T = vadd(C, rotY(D, k.pan * D2R));
    if (k.tilt) T = vadd(T, [0, Math.tan(k.tilt * D2R) * Math.hypot(D[0], D[2]), 0]);
    if (k.crane) { C = vadd(C, [0, k.crane, 0]); T = vadd(T, [0, k.crane, 0]); }
    if (k.truck) { C = vadd(C, K.r, k.truck); T = vadd(T, K.r, k.truck); }
    if (k.orbit) { const R = vsub(C, T); C = vadd(T, rotY(R, k.orbit * D2R)); arc = T; }
    if (k.zoom) f3 = f3 * k.zoom;
    if (k.close) { const c = k.close, P = c.P, dir = vnorm(c.from ?? vsub(C, P)); C = vadd(P, dir, c.d ?? 0.9); T = P; if (c.f3) f3 = c.f3; }
    cur = { C, T, f3 };
    return { at: k.at, cut: !!k.cut, ease: k.ease, arc: arc ?? k.arc, cam: { C: C.slice(), T: T.slice(), f3 } };
  });
}
export function camTrack(keys, o = {}) {
  const b = beats(resolve(keys), o), cache = new Map();
  const track = (t) => { const s = b(t), key = JSON.stringify(s); if (!cache.has(key)) { if (cache.size > 64) cache.clear(); cache.set(key, { ...(o.extra || {}), ...mkCam(s.C, s.T, s.f3) }); } return cache.get(key); };
  track.state = b; track.framings = b.framings; track.longestHold = b.longestHold; track.keys = b.keys;
  return track;
}
