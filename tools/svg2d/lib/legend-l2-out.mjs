// Lock it twice (Lobizón redo): OUTSIDE THE BARN AT NIGHT. O, 25 Dec 2026. Views and numbers: legend-l2-plan.mjs (L2.VIEWS, set "out"); kit: legend-lb-farm2.mjs; the lock: legend-l2-lock.mjs. The dogs: legend-l2-dogs.mjs.
// ============================== USAGE (scene writers need ONLY this) ==============================
//   import { out } from "./legend-l2-out.mjs";   LB.resetIds(); LB.mood("night") first, then
//   const S = out(view, t, o)  -> { back, mid, front, light, at(name) }   svg, screen px. Order: S.back, figures, S.front, S.light. mid = "" unless named. All moves by itself with t (grass, stars); wind 0..1.5.
//   For every view:  lamp 0..1 = the light of the lantern that stands at L2.VIEWS[view].lantern (the lantern itself = PR.lantern, drawn by YOU; its pool of light on door and earth is mine: pass pool 0 to PR.lantern)   flick -1..1 = its flicker
//   For every view with the lock: bolts [a, b] 0..1 (default both 1), key null | 0..2 turns (the lock's key is in S.front: the hand on it comes after S.front), jolt 0..1. at("lock") = the lock's own anchors { hole, ring, axis, bolt1, bolt2, tip1, tip2 }
// view      o (defaults)                      what / layers / extra anchors
//   BARN    -                                 frame 0: the wing at the left stands OPEN, its inner side with the three marks toward us; the empty staples on the post. at: sill (his feet), hoop, horse, lock
//   KEYF    glow 1                            old
//   SWING   a 160 (deg: 160 open .. 0 shut)   back = wall + black opening, the boy, then S.mid = THE WING (it passes over him: his eyes are covered between 97 and 91 deg), S.front = dust 0..1 of the slam. Run a with an ease-in, 160 -> 0 in 12-16 frames (92..108 only 1-2 of them: the thick edge with the lock is right before our nose).
//           Real perspective, 1000 px per metre at the door; his feet are out of the picture (k 235 is right). at("free") = the wing's free edge on the screen: { x, z (0..1.5 m toward us) }
//   LOCKB   bolts [0, 0]                      the box lock, very big
//   MAMAKEY MAMAC BRUNOC   bump 0..1 = one blow from inside: 1 on the hit, 0 after 5-6 f (the door jumps toward us, the lock hops, the cracks blink); dust 0..1 = run of the dust from the lintel after it (0 = none, about 0.9 s)
//   VIGIL   lamp 1, bump, dust                the whole door from the front, moonlit sky at the upper left
//   GAPB BEND   lamp 1                        door foot + the black gap: S.back, then the FINGERS that come out of it, then S.mid (the lower ends of the planks, over the fingers' roots), then Bruno. BEND = nearer and lower. at: gap
//   ARM     lamp 1                            very low before the gap: S.back, arm, S.mid (the door's edge over the arm's root), S.front (straw, grass). at: gap, dust
//   KEYCH   lit 1 (house window)              the yard from the barn door. dogsFar() stands at at("dogs")
//   DOGS    tall 0..1 (instead of pass; for the push at the window; near 0..1 = how near: the lamp's haze over the bars goes) = Mama by the lamp, beside her the small boy sits up and looks at us, his eyes shine white: 0 only she, 1 he looks
//   DOGS    lit 1, pass 0..1                  the old yard without barn and stakes (dogs2 brings its own). pass = something dark goes past behind the bars, left to right; 0 and 1 = nothing there. at: window, door
//   YARD    split 0..1, gold 1                S.back (yard, the gold room), THE WOLF IN THE DOOR, S.mid (the house's front with the opening, frame, plaster), then the wolf's head / claws that are already outside, people, S.front.
//           split 0 whole; 0.15 first crack; 0.45 the frame breaks; 0.5..1 planks and plaster fly and fall; 1 = all lies on the ground (17b). at: wheel, trough, door, stride (where the foreleg comes down)
//   KEYMISS bolts [1, 1], key, lamp 0         the door in steep perspective at the left, post, the barn's corner, night yard, far the house with the broken door. at("hole"), at("miss") = where the key scratches past
//   LANT    lamp 1                            straight down between two black board edges: earth, the door's foot at the bottom edge with the gap, gold. S.back, wolf's claws + lantern + band, S.front (the board edges)
// The marks are on the INNER side only: BARN, SWING, KEYF. mix-blend light: never put mid / light in a group with opacity or a filter.
import * as LB from "./legend-lb-look.mjs";
import * as L2 from "./legend-l2-plan.mjs";
import * as K from "./legend-lb-farm2.mjs";
import { farm, marks } from "./legend-lb-farm.mjs";
import { boxLock, staple } from "./legend-l2-lock.mjs";
const { M, E, hash, lerp, clamp, mix } = LB;
const { cut, soft, poly, fill, line, edge, clip, MUL, SCR, r1 } = K;
const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const R = (x0, y0, x1, y1) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
const shade = (pts, a = 0.5, col = M.night) => fill(poly(pts), col, a, MUL);
const dusky = () => mix(M.night, M.woodDD, 0.6);
const lightCut = (pts, col, a) => fill(soft(pts, true, 0.5), col, a, SCR);
const grp = (a, s) => (a <= 0 ? "" : a >= 1 ? s : `<g opacity="${r1(a * 100) / 100}">${s}</g>`);
// light paths that lie only inside d: the clip sits on every path itself (a clipped group would cut the blend off from the wood)
const lit = (d, svg) => { if (!svg) return ""; const id = LB.uid("q"); return `<clipPath id="${id}"><path d="${d}"/></clipPath>` + svg.replace(/\/>/g, ` clip-path="url(#${id})"/>`); };
const nightSky = (y1, t, o = {}) => K.sky(y1, { stars: 60, t, ...o });
// ---------------------------------------------------------------- iron and wood of the door
const rv = (p, z) => `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r1(z)}" fill="${M.ink}"/><circle cx="${r1(p[0] - z * 0.16)}" cy="${r1(p[1] - z * 0.22)}" r="${r1(z * 0.62)}" fill="${M.iron}"/><circle cx="${r1(p[0] - z * 0.3)}" cy="${r1(p[1] - z * 0.36)}" r="${r1(z * 0.26)}" fill="${M.ironL}"/>`;
// a long strap hinge that runs over the planks from u0 (the hinge) to its leaf at u1; m(u, v), hv = half height, z = size of a rivet
function strap(m, v, z, o = {}) {
  const u0 = o.u0 ?? -0.01, u1 = o.u1 ?? 0.8, h = o.h ?? 0.017, L = [[u0, v - h * 1.25], [lerp(u0, u1, 0.5), v - h], [lerp(u0, u1, 0.86), v - h * 0.8], [lerp(u0, u1, 0.93), v - h * 1.7], [u1, v], [lerp(u0, u1, 0.93), v + h * 1.7], [lerp(u0, u1, 0.86), v + h * 0.8], [lerp(u0, u1, 0.45), v + h * 1.05], [u0, v + h * 1.3]], P = (l, dv = 0) => l.map(([a, b]) => m(a, b + dv)), d = cut(P(L), 3, z * 0.12, z * 9);
  return fill(poly(P(L, h * 0.75)), M.ink, 0.5) + fill(d, mix(M.iron, M.ironL, 0.12)) + clip(d, fill(poly(P([[u0, v - h * 2], [u1, v - h * 2], [u1, v - h * 0.5], [lerp(u0, u1, 0.6), v - h * 0.35], [lerp(u0, u1, 0.3), v - h * 0.5], [u0, v - h * 0.4]])), M.ironL, 0.8) + fill(poly(P([[u0, v + h * 0.4], [lerp(u0, u1, 0.4), v + h * 0.3], [u1, v + h * 0.45], [u1, v + h * 2], [u0, v + h * 2]])), M.ironD) + [0.22, 0.5, 0.74].map((q, i) => fill(soft(P([[lerp(u0, u1, q), v - h * 0.3], [lerp(u0, u1, q + 0.05), v - h * 0.6], [lerp(u0, u1, q + 0.08), v + h * 0.4], [lerp(u0, u1, q + 0.02), v + h * 0.9]])), M.scarD, 0.4)).join("")) + edge(d, Math.max(3, z * 0.5), 5) + [0.1, 0.34, 0.6, 0.82].map((q) => rv(m(lerp(u0, u1, q), v), z * 0.85)).join("");
}
const US = [0, 0.13, 0.275, 0.4, 0.545, 0.68, 0.83, 1];
// the OUTER side: smooth planks, two strap hinges. o: w ink, rag px, z rivet, straps [v], cracks 0..1 (cold light between the boards), light = extra svg
function outer(m, o = {}) {
  const w = o.w ?? 6; let s = K.planks(m, US, { seed: o.seed ?? 5, w, grain: o.grain ?? 4, rag: o.rag ?? 0, nails: o.nails ?? [0.045, 0.955], knots: [[1, 0.36, 1], [4, 0.6, 1.1], [2, 0.12, 0.9], [6, 0.3, 0.8], [3, 0.88, 0.8], [5, 0.44, 0.7]], long: 3 });
  const c = o.cracks ?? 0.25; s += [[1, 0.2, 0.42], [2, 0.5, 0.66], [3, 0.24, 0.36], [4, 0.7, 0.86], [5, 0.12, 0.3], [6, 0.56, 0.74]].map(([i, a, b], j) => line([m(US[i], a), m(US[i] + 0.002, (a + b) / 2), m(US[i], b)], w * (0.55 + 0.5 * c), j, M.moonDisc, clamp(c * (0.6 + 0.4 * hash(j))))).join("");
  for (const v of o.straps ?? [0.15, 0.82]) s += strap(m, v, o.z ?? 9, { u1: o.u1 });
  return s;
}
// the INNER side: planks, two ledges, one slanting brace, THREE marks. u 0 = the hinge, 1 = the free edge. o.mk = (u, v) => [u, v]: where the marks lie on it
function inner(m, W, o = {}) {
  const w = o.w ?? 6, z = o.z ?? 7, B = (a, sd) => K.beam(a.map((p) => m(...p)), { seed: sd, w: w * 1.05, grain: 4, col: mix(M.wood, M.woodL, 0.25), amp: 2 }), nl = (u, v) => rv(m(u, v), z * 0.8); let s = K.planks(m, US, { seed: 9, w, grain: 4, rag: o.rag ?? 0, nails: [], knots: [[1, 0.3, 1.1], [4, 0.52, 1], [2, 0.72, 1], [6, 0.9, 0.8]], tones: [mix(M.wood, M.woodD, 0.15), mix(M.wood, M.woodD, 0.5), M.wood, mix(M.wood, M.woodL, 0.12)], long: 3 });
  const lg = [0.13, 0.8], h = 0.062, sh = (l) => fill(poly(l.map((p) => m(p[0], p[1] + 0.012))), M.ink, 0.5), br = [[0.03, lg[1]], [0.17, lg[1]], [0.95, lg[0] + h], [0.8, lg[0] + h]];
  s += sh(br) + B([br[0], br[3], br[2], br[1]], 6) + lg.map((v, i) => { const q = [[0.015, v], [0.985, v], [0.985, v + h], [0.015, v + h]]; return sh(q) + B(q, 4 + i) + US.slice(0, -1).map((u, j) => nl((u + US[j + 1]) / 2 + 0.015, v + h * (j % 2 ? 0.32 : 0.68))).join(""); }).join("");
  const mk = o.mk ?? ((u, v) => [1 - u, v]); return s + marks((u, v) => m(...mk(u, v)), o.mw ?? W, { w, sp: o.sp ?? 1 });
}
// dust that trickles from the lintel after a blow: u 0..1 its run
function trickle(x0, x1, y, u, sd = 1, len = 300) { if (!(u > 0 && u < 1)) return ""; let s = ""; for (let i = 0; i < 17; i++) { const q = clamp(u * 1.7 - 0.7 * hash(sd + i * 1.7)); if (q <= 0 || q >= 1) continue; const x = lerp(x0, x1, (i + 0.1 + 0.8 * hash(sd + i * 3)) / 17), fall = len * q * q * (0.5 + 1.3 * hash(i + sd)), L = len * 0.34 * (0.3 + q), w = 2.5 + 5 * hash(sd + i * 7), a = 0.6 * Math.pow(1 - q, 0.7) * Math.min(1, q * 9); s += fill(soft([[x - w * 0.3, y + fall - L], [x + w * 0.7, y + fall - L * 0.4], [x + w * 1.6, y + fall + w], [x, y + fall + w * 1.6], [x - w * 1.6, y + fall + w * 0.6], [x - w * 0.7, y + fall - L * 0.4]]), i % 3 ? M.scarD : M.pathL, a) + [0.35, 0.7].map((g, j) => `<circle cx="${r1(x + (j ? 14 : -11) * (1 + q))}" cy="${r1(y + fall + L * g * (j ? 1 : -1))}" r="${r1(w * 0.45)}" fill="${M.scar}" opacity="${r1(a * 100) / 100}"/>`).join(""); } return s; }
const puffs = (x0, x1, y, u, z = 90, sd = 1) => { if (!(u > 0 && u < 1)) return ""; const e = 1 - Math.pow(1 - u, 2.4); return Array.from({ length: 9 }, (_, i) => { const c = i / 8 - 0.5, x = (x0 + x1) / 2 + c * (x1 - x0) * (0.8 + 0.5 * e), q = z * (0.4 + 0.8 * hash(sd + i + 3)) * (0.4 + 0.9 * e), yy = y - z * 0.9 * e * hash(sd + i + 7) + 20 * hash(i); return fill(soft([[x - q * 1.4, yy + q * 0.2], [x - q * 0.9, yy - q * 0.45], [x - q * 0.1, yy - q * 0.8], [x + q * 0.7, yy - q * 0.5], [x + q * 1.4, yy + q * 0.1], [x + q * 0.3, yy + q * 0.34]]), i % 2 ? M.earthL : M.pathL, 0.55 * Math.pow(1 - u, 0.8)); }).join(""); };
// the lantern's light on the earth: flat hand-cut tones, gold in the middle
const glow = (x, y, rx, ry, a, sd = 1) => [[1, M.lampG, 0.34], [0.66, M.lampG, 0.5], [0.36, M.lampGL, 0.6]].map(([k, c, q], j) => fill(soft(Array.from({ length: 11 }, (_, i) => { const an = i / 11 * 6.2832, z = k * (1 + 0.1 * Math.sin(an * 2 + sd) + 0.16 * (hash(sd + j * 13 + i) - 0.5)); return [x + Math.cos(an) * rx * z, y + Math.sin(an) * ry * z]; })), c, q * a)).join("");
const V = {};

// ================================================================ THE SHUT DOOR FROM THE FRONT, one function, many croppings
// d: { x0, x1, y0, y1 } the door on the screen, gap (px under it), lock { x, y, w, h }, w ink; the rest of the wall, lintel, post follow from it
function shut(d, t, o, B) {
  const S = (d.x1 - d.x0) / 1.5, w = d.w ?? 7, bp = clamp(o.bump ?? 0), g = d.slit ?? 0.05 * S, px = d.x1 + g, pw = 0.26 * S, gy = d.y1 + (d.gap ?? 0.09 * S), lamp = clamp(o.lamp ?? 0) * (1 + 0.08 * (o.flick ?? 0)), Lx = B.lantern?.x ?? 1000, Ly = (B.lantern?.y ?? 1700) + (B.lantern?.r ?? 60), top = Math.min(-40, d.y0 - 0.3 * S), pl = 0.23 * S;
  const us = (a, b, sd) => { const n = Math.max(1, Math.round((b - a) / pl)); return Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n) + (i && i < n ? (hash(sd + i) - 0.5) * pl * 0.3 : 0)); }; let s = "";
  // wall: over the lintel, left, right
  if (d.y0 > 0) s += K.planks((x, v) => [x, lerp(top, d.y0 - 0.06 * S, v)], us(-40, 1120, 3), { seed: 21, w, grain: 2, nails: [0.9], tones: [mix(M.wood, M.woodD, 0.4), mix(M.wood, M.woodD, 0.65), M.wood] });
  if (d.x0 > -30) s += K.planks((x, v) => [x, lerp(Math.max(-40, d.y0 - 0.06 * S), gy + 8, v)], us(-40, d.x0 - 4, 5), { seed: 13, w, grain: 3, rag: 10, nails: [0.95], tones: [mix(M.wood, M.woodD, 0.4), mix(M.wood, M.woodD, 0.6)] });
  if (px + pw < 1100) s += K.planks((x, v) => [x, lerp(Math.max(-40, d.y0 - 0.06 * S), Math.min(1960, gy + 8), v)], us(px + pw, 1120, 7), { seed: 17, w, grain: 3, rag: 8, nails: [0.05, 0.95], knots: [[0, 0.5, 0.9]], tones: [mix(M.wood, M.woodD, 0.35), M.wood, mix(M.wood, M.woodD, 0.55)] });
  // the dark slit and the gap at the foot
  s += fill(poly([[d.x0 - 4, d.y0 - 4], [px + 4, d.y0 - 4], [px + 4, gy], [d.x0 - 4, gy]]), M.gap);
  // the earth
  if (gy < 1960) { s += K.earth([[-40, gy - 4], [1120, gy - 4], [1120, 1960], [-40, 1960]], { seed: 9, n: 10, cracks: 7, hard: true }) + fill(soft([[-40, gy - 6], [d.x0, gy - 6], [1120, gy - 6], [1120, gy + 16], [600, gy + 24], [-40, gy + 14]]), M.earthDD, 0.7);
    s += K.straw([d.x0, gy - 8, d.x1, gy + 0.18 * S], 40, { seed: 12, len: 0.12 * S, w: Math.max(3.5, 0.011 * S), an: 0.6 }); }
  // the post and the lintel
  s += K.planks((x, v) => [x, lerp(Math.max(-40, d.y0 - 10), Math.min(1960, gy + 10), v)], [px, px + pw], { seed: 27, w, grain: 5, tones: [mix(M.wood, M.woodL, 0.2)], knots: [[0, 0.24, 0.8]] }) + edge(poly([[px, Math.max(-40, d.y0)], [px, Math.min(1960, gy + 8)]], false), w * 1.4, 4) + edge(poly([[px + pw, Math.max(-40, d.y0)], [px + pw, Math.min(1960, gy + 8)]], false), w * 1.1, 6);
  // THE DOOR: on a blow it jumps toward us
  const cx = (d.x0 + d.x1) / 2, cy = Math.min(1100, (d.y0 + d.y1) / 2), k = 1 + 0.011 * bp, D = (u, v) => { const x = lerp(d.x0, d.x1, u), y = lerp(d.y0, d.y1, v); return [cx + (x - cx) * k + 3 * bp * v, cy + (y - cy) * k + 4 * bp]; };
  s += fill(poly([D(0, 1), D(1, 1), [D(1, 1)[0], D(1, 1)[1] + 0.03 * S], [D(0, 1)[0], D(0, 1)[1] + 0.03 * S]]), M.ink, 0.85) + outer(D, { w, rag: 0.012 * S, z: Math.max(5, 0.016 * S), cracks: 0.16 + 0.8 * bp, straps: d.straps ?? [0.15, 0.82], u1: d.u1 }) + edge(poly([D(1, 0), D(1, 1)], false), w * 1.3, 3) + fill(poly([D(0.972, 0), D(0.994, 0), D(0.994, 1), D(0.978, 1)]), M.woodL, 0.7);
  if (d.y0 > -20) { const q = [[d.x0 - 0.3 * S, d.y0 - 0.24 * S], [px + pw + 0.25 * S, d.y0 - 0.25 * S], [px + pw + 0.25 * S, d.y0], [d.x0 - 0.3 * S, d.y0 + 2]]; s += fill(poly([[d.x0 - 10, d.y0], [px + pw, d.y0], [px + pw, d.y0 + 0.1 * S], [d.x0 - 10, d.y0 + 0.07 * S]]), M.ink, 0.5) + K.beam(q, { seed: 12, w: w * 1.1, grain: 4, amp: 3 }) + [d.x0 - 0.18 * S, px + pw * 0.5].map((x) => rv([x, d.y0 - 0.12 * S], Math.max(6, 0.02 * S))).join(""); }
  // moonlight from the upper left, shadow in the other corners
  const sl = d.slant ?? [[-60, 520], [560, -60], [1000, -60], [-60, 1080]]; s += shade([[-40, -40], [1120, -40], [1120, 300], [700, 420], [-40, 560]], 0.26, dusky()) + shade([[1120, 700], [1120, Math.min(1960, gy)], [Math.max(620, 820 - 0.32 * (Math.min(1960, gy) - 1300)), Math.min(1960, gy)], [820, 1300]], 0.3, dusky()) + lightCut(sl, M.moonDisc, 0.1);
  if (lamp > 0) s += grp(1, K.pool(Lx, Ly - 0.18 * S, 0.95 * S, 1.0 * S, 1.9 * lamp, 5)) + (gy < 1900 ? glow(Lx, Ly + 6, 0.62 * S, Math.min(0.2 * S, 0.8 * (1920 - Ly) + 60), 0.9 * lamp, 4) : "");
  s += fill(poly([D(1, 0), [px, d.y0], [px, gy], [px, gy], D(1, 1)]), M.gap) + (gy < 1900 ? fill(poly([[d.x0, d.y1 + 0.034 * S], [px, d.y1 + 0.034 * S], [px, gy - 5], [d.x0, gy - 5]]), M.gap) + K.straw([d.x0 + 20, gy - 14, d.x1, gy + 0.05 * S], 14, { seed: 15, len: 0.12 * S, w: Math.max(3.5, 0.011 * S), an: 0.6 }) : "");
  const Lk = d.lock ? boxLock({ ...d.lock, post: px, bolts: o.bolts ?? [1, 1], key: o.key ?? null, jolt: Math.max(o.jolt ?? 0, bp), lamp: lamp * (d.lampLock ?? 0.4) }) : null;
  return { back: s + (Lk?.back ?? ""), front: (Lk?.front ?? "") + (o.dust ? trickle(Math.max(0, d.x0), Math.min(1080, px), Math.max(d.y0, d.dustY ?? 0), o.dust, 3, 0.7 * S) : ""), a: { lock: Lk?.at, gap: { y0: d.y1, y1: gy }, door: d } };
}
// ================================================================ 1: the old key picture; the wing stands open
V.BARN = (t, o, w, B) => {
  const beT = [[0, 279], [794, 532]], beB = [[0, 384], [794, 590]], gr = [[0, 1806], [754, 1588]], y = (l, x) => K.strip(l, l)(x, 0)[1], roof = [[412, 0], [907, 585]];
  let s = nightSky(1010, t) + K.clouds([[880, 640, 330, 34], [1010, 760, 240, 22]], M.cloud, 0.55, 3) + K.moon(B.moon.x, B.moon.y, B.moon.r);
  s += K.treeline(968, 26, 4, M.hill, 780, 1110) + K.palm(985, 975, 190, { seed: 4, t: t * w, lean: 0.05 }) + K.palm(1038, 980, 245, { seed: 9, t: t * w, lean: -0.05 });
  s += K.earth([[-20, 966], [1100, 966], [1100, 1940], [-20, 1940]], { seed: 6, hard: true, n: 13, cracks: 9 }) + fill(soft([[840, 985], [960, 978], [1100, 984], [1100, 1012], [900, 1006]]), mix(M.earthD, M.grassD, 0.4)) + fill(soft([[880, 1090], [1000, 1078], [1100, 1084], [1100, 1120], [980, 1116]]), M.earthD, 0.8);
  for (const [x, yy, h, sd] of [[930, 1030, 46, 1], [1040, 1052, 60, 2], [985, 1110, 60, 5], [1064, 1200, 92, 3], [960, 1290, 60, 8]]) s += K.tuft(x, yy, h, { seed: sd, t: t * w, n: 8 });
  // the wall above the beam and right of the door
  const wall = poly([[-10, -20], [398, -20], [907, 585], [907, y(gr, 907)], [770, y(gr, 770)], [770, 560], [-10, 380]]);
  s += fill(poly([[907, 1546], [1010, 1560], [900, 1650], [760, 1596]]), M.earthDD, 0.55) + clip(wall, K.planks((x, v) => [x, lerp(-40, y(beT, x) + 6, v)], [-10, 62, 148, 252, 348, 440, 534, 600, 676, 748, 830, 908], { seed: 21, w: 5, nails: [0.9], knots: [[4, 0.45, 1], [7, 0.75, 0.9]] }) + K.planks(K.strip([[0, 500], [907, 560]], gr), [768, 838, 908], { seed: 8, w: 5, nails: [0.1, 0.94], knots: [[0, 0.36, 1.1]], tones: [mix(M.wood, M.woodL, 0.3), M.wood] }));
  s += clip(wall, shade([[-20, -40], [900, -40], [760, 220], [610, 340], [470, 480], [-20, 380]], 0.55, dusky())) + edge(poly([[907, 560], [907, y(gr, 907)]], false), 7, 3);
  // the black opening: one deep hole, only the last straw on its floor still catches the moon
  const op = poly([[440, 480], [735, 540], [735, 1600], [440, 1700]]), inn = mix(M.gap, M.woodDD, 0.5);
  s += fill(op, M.gap) + clip(op, line([[640, 560], [644, 900], [640, 1470]], 7, 2, inn) + line([[566, 560], [562, 1000], [566, 1500]], 5, 4, inn) + fill(poly([[440, 1520], [560, 1488], [735, 1476], [735, 1720], [440, 1720]]), M.strawDD, 0.85) + K.straw([430, 1500, 760, 1570], 30, { seed: 4, len: 56, w: 4, an: 0.8, cols: [M.strawDD, M.strawD, M.strawDD] }) + K.straw([400, 1540, 780, 1670], 120, { seed: 14, len: 80, w: 5, an: 0.8, cols: [M.strawDD, M.strawD, M.straw, M.strawD, M.strawL] }));
  s += K.beam([[722, 556], [775, 572], [775, y(gr, 775)], [722, y(gr, 722)]].map((p, i, a) => a[[3, 0, 1, 2][i]]), { seed: 3, col: M.wood, light: M.woodD, dark: M.woodDD, w: 6 }) + line([[768, 640], [770, 1000], [768, 1540]], 8, 3, M.woodL);
  // lintel beam
  s += K.beam([[-20, 272], [790, 531], [796, 594], [-20, 379]], { seed: 12, w: 7, grain: 4, amp: 3 }) + K.knot(250, 392, 40, 24, 5) + fill(soft([[-20, 380], [400, 490], [794, 594], [794, 606], [400, 512], [-20, 404]], true, 0.3), M.ink, 0.6) + shade([[-20, 270], [420, 404], [330, 480], [-20, 384]], 0.6, dusky());
  for (const [x, yy] of [[88, 346], [700, 540]]) s += `<circle cx="${x}" cy="${yy}" r="7" fill="${M.ink}"/><circle cx="${x - 1.5}" cy="${yy - 2}" r="3" fill="${M.ironL}"/>`;
  // a coil of rope on its nail
  s += [0, 1, 2].map((i) => { const d = soft([[604 + i * 5, 640 - 60], [640 + i * 6, 700], [622 + i * 4, 760], [588 - i * 4, 752], [580 - i * 5, 680]].map((p) => [p[0] + 214, p[1] + 66]), true, 1); return `<path d="${d}" fill="none" stroke="${M.ink}" stroke-width="13"/><path d="${d}" fill="none" stroke="${i % 2 ? M.strawDD : M.strawD}" stroke-width="7"/>`; }).join("");
  // (new) the empty staples on the post, the WING open toward us with its inner side, seen in true perspective
  s += staple({ x: 666, y: 1118, w: 104, h: 138, side: 1, post: 726, keep: 0.42 });
  const wg = K.hom([[455, 494], [B.wing.free, 326], [B.wing.free, 1846], [455, 1676]]), LS = (dx, dy, dz) => { const p = wg(0.9 + dx / 1500, 0.6 + dy / 2700); return [p[0] + 0.19 * dz, p[1] + 0.05 * dz]; };
  s += clip(poly([[-20, 372], [462, 496], [462, 1690], [-20, 1830]]), K.planks((x, v) => [x, lerp(360, 1830, v)], [-24, 64, 170, 280, 380, 462], { seed: 5, w: 5, grain: 2, tones: [mix(M.woodD, M.woodDD, 0.4), mix(M.woodD, M.woodDD, 0.7)], bright: 0.3 }) + shade([[-20, 340], [470, 460], [470, 1700], [-20, 1840]], 0.45, dusky())) + fill(poly([[-20, 1826], [455, 1672], [470, 1700], [330, 1760], [60, 1890], [-20, 1900]]), M.earthDD, 0.85);
  s += inner(wg, 415, { w: 6, z: 7, rag: 10, mw: 680, mk: (u, v) => [1.0 - 0.9 * u, 0.03 + 0.95 * v], sp: 0.9 }) + fill(poly([wg(0.985, 0), wg(1, 0), wg(1, 1), wg(0.985, 1)]), M.woodL, 0.9) + edge(poly([wg(0, 0), wg(1, 0), wg(1, 1), wg(0, 1)]), 6.5, 2) + shade([wg(0, 0), wg(1, 0), wg(1, 0.2), wg(0.45, 0.27), wg(0, 0.4)], 0.5, dusky()) + shade([wg(1, 1), wg(1, 0.8), wg(0.7, 0.9), wg(0.5, 1)], 0.45, dusky());
  const LK = boxLock({ w: 280, h: 370, side: 1, staple: false, bolts: [0, 0], flip: true, persp: LS }); s += thin(LK.back, 0.42);
  for (const v of [0.16, 0.83]) { const p = wg(0, v); s += fill(R(p[0] - 9, p[1] - 26, p[0] + 9, p[1] + 26), M.iron) + fill(R(p[0] - 6, p[1] - 23, p[0] - 1, p[1] + 23), M.ironL) + edge(R(p[0] - 9, p[1] - 26, p[0] + 9, p[1] + 26), 4, 2); }
  // roof: soffit, purlin ends, edge board, tiles from the side
  s += fill(poly([[412, -10], [619, -10], [1026, 558], [1012, 612], [907, 592]]), M.woodDD) + shade([[700, 330], [920, 590], [880, 640], [760, 470]], 0.5);
  for (const [x, yy, z] of [[596, 176, 1], [775, 380, 1.05], [928, 590, 0.9]]) { const q = [[x - 62 * z, yy - 14 * z], [x + 18 * z, yy - 6 * z], [x + 62 * z, yy + 36 * z], [x - 10 * z, yy + 30 * z]]; s += K.beam([q[0], q[1], [q[1][0] + 4, q[1][1] + 34 * z], [q[0][0] + 6, q[0][1] + 30 * z]], { seed: x, w: 5, grain: 1 }); }
  s += K.beam([[566, -20], [612, -20], [1022, 556], [1004, 612]].map((p, i, a) => a[[1, 2, 3, 0][i]]), { seed: 9, w: 6, col: M.wood, light: M.woodL, dark: M.woodDD, grain: 4 });
  for (let i = 0; i < 11; i++) { const u = i / 10.4, x = lerp(604, 1012, u), yy = lerp(-30, 536, u), q = poly([[x - 10, yy - 14], [x + 10, yy - 20], [x + 30, yy + 4], [x + 48, yy + 40 + 5 * hash(i)], [x + 44, yy + 58], [x + 26, yy + 46], [x + 2, yy + 14]]); s += fill(q, i % 3 ? M.tileRD : mix(M.tileR, M.tileRD, 0.5)) + fill(poly([[x - 4, yy - 12], [x + 9, yy - 17], [x + 29, yy + 6], [x + 42, yy + 34], [x + 34, yy + 30]]), M.tileR) + edge(q, 5, i); }
  // moonlight on the ground, straw that spills out, his toys, stones
  s += lightCut([[470, 1712], [620, 1690], [900, 1700], [1100, 1690], [1100, 1770], [820, 1790], [600, 1762]], M.moonD, 0.07);
  s += K.straw([250, 1590, 860, 1800], 86, { seed: 31, len: 84, w: 5, an: 0.7, cols: [M.strawD, M.straw, M.strawL, M.strawD] }) + K.pebbles([[700, 1846, 20], [742, 1862, 12], [520, 1880, 15], [1010, 1560, 13], [890, 1700, 11]]);
  s += fill(soft([[250, 1822], [330, 1808], [440, 1816], [470, 1830], [360, 1840]]), M.earthDD, 0.6) + K.hoop(392, 1802, 62, { sq: 0.3 }) + K.horse(300, 1824, 82, { dir: 1 });
  const front = K.tuft(70, 1935, 300, { seed: 3, t: t * w, n: 15, ears: 4, ear: M.strawD }) + K.tuft(1050, 1640, 210, { seed: 8, t: t * w, n: 11, ears: 3, ear: M.strawD }) + K.tuft(1030, 1945, 170, { seed: 5, t: t * w, n: 13 }) + K.tuft(210, 1945, 120, { seed: 11, t: t * w, n: 9 });
  return { back: s, front, light: "", a: { lock: LK.at, horse: { x: 300, y: 1824 }, hoop: { x: 392, y: 1802 }, sill: { x: 590, y: 1640 } } };
};
V.LOCKB = (t, o, w, B) => {
  const L = B.lock, xe = L.x + L.w * 0.535, q = shut({ x0: xe - 2300, x1: xe, y0: -1500, y1: 2700, slit: 772 - xe, w: 9, u1: 0.72, straps: [0.37, 0.9], lock: L, slant: [[-60, 560], [520, -60], [900, -60], [-60, 1160]] }, t, { bolts: [0, 0], ...o }, B);
  return { back: q.back, front: q.front, a: q.a };
};
V.MAMAKEY = (t, o, w, B) => { const q = shut({ x0: -198, x1: 642, y0: 180, y1: 1700, gap: 40, w: 6, lock: B.lock }, t, o, B); return { ...q, front: q.front + K.tuft(1050, 1950, 210, { seed: 8, t: t * w, n: 10, ears: 2 }) }; };
V.MAMAC = (t, o, w, B) => { const xe = B.lock.x + B.lock.w * 0.535; return shut({ x0: xe - 1231, x1: xe, y0: -263, y1: 1954, w: 8, lock: B.lock, straps: [0.3, 0.8], u1: 0.8, dustY: 0 }, t, o, B); };
V.BRUNOC = (t, o, w, B) => { const xe = B.lock.x + B.lock.w * 0.535; return shut({ x0: xe - 1071, x1: xe, y0: 9, y1: 1937, w: 8, lock: B.lock, straps: [0.2, 0.8], u1: 0.86, dustY: 0 }, t, o, B); };
V.VIGIL = (t, o, w, B) => {
  const q = shut({ ...B.door, gap: 50, w: 5.5, lock: B.lock, lampLock: 0.15, slant: [[-60, 700], [430, -20], [760, -20], [-60, 1250]] }, t, { lamp: 1, ...o }, B);
  // the roof's edge cuts the upper left corner off: sky, moonlight
  const sk = poly([[-60, -60], [470, -60], [-60, 392]]); let s = clip(sk, nightSky(560, t, { stars: 40 }) + lightCut([[-60, -60], [260, -60], [180, 60], [40, 190], [-60, 260]], M.moonDisc, 0.05) + lightCut([[-60, -60], [130, -60], [60, 60], [-60, 130]], M.moonDisc, 0.08));
  s += K.beam([[-70, 396], [478, -72], [512, -40], [-70, 452]], { seed: 9, w: 5.5, light: M.woodL, dark: M.woodDD }); for (let i = 0; i < 11; i++) { const u = i / 10, x = lerp(-50, 470, u), y = lerp(374, -70, u), p = poly([[x - 16, y + 26], [x - 20, y + 4], [x + 6, y - 24], [x + 34, y - 26], [x + 30, y - 8]]); s += fill(p, i % 3 ? M.tileRD : M.tileR) + fill(poly([[x - 16, y + 4], [x + 6, y - 20], [x + 28, y - 23], [x, y + 2]]), M.tileR) + edge(p, 4, i); }
  s += shade([[-70, 452], [512, -40], [560, -40], [-70, 520]], 0.5, dusky());
  return { ...q, back: q.back + s + K.pebbles([[420, 1700, 18], [960, 1760, 22], [640, 1830, 14]], 4), front: q.front + K.tuft(30, 1945, 210, { seed: 3, t: t * w, n: 12, ears: 3 }) + K.tuft(1050, 1945, 240, { seed: 8, t: t * w, n: 12, ears: 3 }) };
};
// ---------------------------------------------------------------- the foot of the door, near
const foot = (z) => (t, o, w, B) => {
  const g0 = B.gap.y0, g1 = B.gap.y1, lamp = clamp(o.lamp ?? 1) * (1 + 0.08 * (o.flick ?? 0)), L = B.lantern, W = 1500 * z, H = 2700 * z, x0 = -420 * z, D = (u, v) => [x0 + W * u, g0 - H * (1 - v)];
  let s = fill(R(-40, g0 - 60, 1120, g1 + 10), M.gap) + K.straw([20, g1 - 30, 760, g1 + 6], 22, { seed: 2, len: 90, w: 6, an: 0.5, even: true, cols: [M.strawDD, M.strawDD, M.strawD] });
  s += K.earth([[-40, g1], [1120, g1], [1120, 1960], [-40, 1960]], { seed: 9, n: 9, cracks: 9 }) + line([[-20, g1 + 2], [300, g1 - 2], [700, g1 + 3], [1100, g1]], 9, 3, M.earthDD);
  s += lamp > 0 ? glow(L.x, L.y + L.r + 6, 760 * z, 190 * z, 0.95 * lamp, 4) + fill(soft([[1120, g1 - 4], [640, g1 - 4], [420, g1 + 10], [560, g1 + 44], [860, g1 + 66], [1120, g1 + 70]]), M.lampGL, 0.3 * lamp) : "";
  s += K.straw([20, g1 - 4, 1000, g1 + 190], 46, { seed: 12, len: 104 * z, w: 7, an: 0.6 }) + K.pebbles([[120, 1680, 26], [560, 1800, 20], [610, 1816, 13], [860, 1850, 24], [60, 1560, 16]], 4);
  let m = fill(poly([D(-0.1, 1), D(1.1, 1), [1200, g0 + 22], [-40, g0 + 22]]), M.ink, 0.8) + outer(D, { w: 9, rag: 14, z: 17, grain: 5, nails: [0.965], cracks: 0.12, straps: [0.8], u1: 0.72 });
  m += shade([[-40, -40], [1120, -40], [1120, 260], [-40, 620]], 0.36, dusky()) + lightCut([[-40, 700], [600, -40], [980, -40], [-40, 1150]], M.moonDisc, 0.1) + (lamp > 0 ? lit(R(-40, -40, 1120, g0 + 2), K.pool(L.x, L.y - 120, 900 * z, 1000 * z, 2.1 * lamp, 5) + fill(soft([[1120, g0 - 250], [900, g0 - 150], [560, g0 - 60], [380, g0 - 8], [700, g0 + 4], [1120, g0 + 8]]), M.lampGL, 0.16 * lamp, SCR)) : "");
  return { back: s, mid: m, front: K.tuft(20, 1960, 240, { seed: 3, t: t * w, n: 11, ears: 2 }) + K.straw([-20, 1780, 700, 1930], 14, { seed: 22, len: 150, w: 10, an: 0.6 }), a: { gap: B.gap } };
};
V.GAPB = foot(1); V.BEND = foot(1.16);
V.ARM = (t, o, w, B) => {
  const g0 = B.gap.y0, g1 = B.gap.y1, lamp = clamp(o.lamp ?? 1) * (1 + 0.08 * (o.flick ?? 0)), D = K.hom([[-260, -420], [1340, -420], [1230, g0], [-150, g0]]);
  let s = fill(R(-40, g0 - 60, 1120, g1 + 10), M.gap) + K.straw([60, g1 - 40, 1020, g1 + 6], 26, { seed: 2, len: 130, w: 8, an: 0.5, even: true, cols: [M.strawDD, M.strawDD, M.strawD] });
  s += K.earth([[-40, g1], [1120, g1], [1120, 1960], [-40, 1960]], { seed: 19, n: 12, cracks: 12 }) + line([[-20, g1 + 2], [300, g1 - 3], [700, g1 + 4], [1100, g1]], 11, 3, M.earthDD);
  if (lamp > 0) s += lit(R(-40, g1 + 2, 1120, 1960), glow(1010, 1180, 980, 560, 0.85 * lamp, 4)) + fill(soft([[1120, g1 + 10], [820, g1 + 16], [600, g1 + 40], [760, g1 + 80], [1120, g1 + 110]]), M.lampGL, 0.35 * lamp);
  // the dust lies in little waves, each lit from the right
  s += Array.from({ length: 15 }, (_, i) => { const v = Math.pow((i + 0.5) / 15, 1.3), y = lerp(g1 + 60, 1880, v), x = 1080 * hash(i * 3.7 + 2), l = 40 + 110 * v * (0.6 + hash(i)); return line([[x - l, y + 4], [x - l * 0.3, y - 7 * (1 + v)], [x + l * 0.4, y - 5], [x + l, y + 5]], 7 + 9 * v, i, M.earthD, 0.7) + line([[x - l * 0.7, y - 6 - 5 * v], [x, y - 15 - 8 * v], [x + l * 0.8, y - 4]], 5 + 6 * v, i + 3, lamp > 0.4 ? M.lampGL : M.earthL, 0.5); }).join("");
  s += K.straw([20, g1 - 6, 1060, g1 + 260], 40, { seed: 12, len: 130, w: 8, an: 0.6 }) + K.pebbles([[180, 1220, 30], [920, 1330, 36], [980, 1360, 20], [240, 1720, 44], [860, 1800, 30]], 4);
  let m = fill(poly([[-40, g0 - 10], [1120, g0 - 10], [1120, g0 + 30], [-40, g0 + 30]]), M.ink, 0.85) + K.planks(D, [0, 0.16, 0.33, 0.5, 0.68, 0.85, 1], { seed: 5, w: 11, grain: 5, rag: 20, nails: [0.9], knots: [[1, 0.7, 0.7], [4, 0.5, 0.8]] });
  m += shade([[-40, -40], [1120, -40], [1120, 120], [-40, 380]], 0.36, dusky()) + (lamp > 0 ? lit(R(-40, -40, 1120, g0 + 4), K.pool(1100, 640, 1000, 620, 2.2 * lamp, 5) + fill(soft([[1120, g0 - 170], [760, g0 - 90], [420, g0 - 20], [500, g0 + 6], [1120, g0 + 8]]), M.lampGL, 0.2 * lamp, SCR)) : "");
  return { back: s, mid: m, front: K.tuft(30, 1965, 260, { seed: 3, t: t * w, n: 11, ears: 2 }) + K.straw([-20, 1800, 1100, 1950], 16, { seed: 22, len: 190, w: 12, an: 0.6 }), a: { gap: B.gap, dust: B.dust } };
};
V.KEYF = (t, o) => { const S = farm("KEYF", t, o); return { back: S.back, mid: S.mid, front: S.front, light: S.light }; };
// ================================================================ 3a: THE WING COMES ROUND. Metres: the hinge = 0, x to the right, z toward us; the camera 1.9 m away
const SW = { S: 1000, D: 1.9, hx: 0.16, eye: 1.12, yh: 1000, top: 2.7, th: 0.055 };
function wing3(a) {
  const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), Q = (x, h, z) => { const k = SW.S * SW.D / (SW.D - z); return [540 + (SW.hx + x) * k, SW.yh + (SW.eye - h) * k]; };
  // u metres along the wing, h height, n out of its OUTER face
  const P = (u, h, n = 0) => Q(u * c - n * s, h, u * s + n * c), side = (n) => { const px = SW.hx - n * s, pz = n * c; return (0 - px) * -s + (SW.D - pz) * c; };      // > 0: the camera sees the outer side of the plane n
  return { P, side, end: Q(1.5 * c, 1.1, 1.5 * s), z: 1.5 * s };
}
V.SWING = (t, o, w, B) => {
  const a = clamp(o.a ?? 160, 0, 175), G = wing3(a), { P } = G, th = SW.th, yT = SW.top; let s = fill(R(-60, -60, 1140, 1980), M.gap);
  // the hole: last boards of the back wall, straw on its floor
  const dk = mix(M.gap, M.woodDD, 0.75); s += K.planks((x, v) => [x, lerp(-60, 1500, v)], [690, 800, 930, 1040, 1140], { seed: 4, w: 7, grain: 2, bright: 0.25, light: dk, tones: [dk, mix(M.gap, M.woodDD, 0.45)] }) + shade([[690, -60], [1140, -60], [1140, 900], [690, 1200]], 0.5) + K.heap([[690, 1610], [820, 1560], [960, 1600], [1140, 1530]], 1980, { seed: 6, len: 90, n: 50, w: 5, body: M.strawDD, low: mix(M.strawDD, M.gap, 0.4), cols: [M.strawDD, M.strawD, M.strawDD] });
  // the wall at the left of the hinge
  s += K.planks((x, v) => [x, lerp(-60, 1980, v)], [-60, 90, 320, 540, 690], { seed: 23, w: 8, grain: 4, knots: [[1, 0.4, 0.8], [2, 0.75, 0.9]], tones: [mix(M.wood, M.woodD, 0.45), M.wood] }) + shade([[-60, -60], [700, -60], [700, 420], [-60, 760]], 0.4, dusky()) + lightCut([[-60, 820], [700, 360], [700, 700], [-60, 1240]], M.moonDisc, 0.09) + fill(poly([[690, -60], [712, -60], [712, 1980], [690, 1980]]), M.woodDD) + edge(poly([[690, -60], [690, 1980]], false), 9, 3);
  s += shade([[690 - 420 * clamp((a - 90) / 50), -60], [700, -60], [700, 1980], [690 - 420 * clamp((a - 90) / 50), 1980]], 0.45, dusky());
  // THE WING
  let m = ""; const outF = G.side(th) > 0, inF = G.side(0) < 0, zf = SW.D / (SW.D - G.z), iw = clamp(6 + 2.4 * zf, 7, 15), Lw = 0.28, Lh = 0.37, lx = 1.5 - 0.15;
  const lk = (n, sg) => { const J = boxLock({ w: Lw * 1000, h: Lh * 1000, side: 1, staple: false, bolts: [0, 0], flip: sg < 0, persp: (dx, dy, dz) => P(lx + dx / 1000, 1.1 - dy / 1000, n + sg * dz * 0.55 / 1000) }); return J.back; }, end = -SW.hx * Math.cos(a * Math.PI / 180) + SW.D * Math.sin(a * Math.PI / 180) > 1.5;
  if (inF) m += inner((u, v) => P(u * 1.5, yT * (1 - v)), 700, { w: iw, z: 13, mk: (u, v) => [0.045 + 0.62 * (1 - u), 0.12 + 0.83 * v], sp: 1.6 }) + shade([P(0, yT), P(1.5, yT), P(1.5, 2.1), P(0, 1.6)], 0.34, dusky());
  if (outF) m += outer((u, v) => P(u * 1.5, yT * (1 - v), th), { w: iw, z: 15, grain: 4, straps: [0.33, 0.8], u1: 0.8, cracks: 0.05 }) + shade([P(0, yT, th), P(1.5, yT, th), P(1.5, 2.0, th), P(0, 1.55, th)], 0.4, dusky()) + fill(poly([P(0, 1.5, th), P(1.5, 2.0, th), P(1.5, 1.45, th), P(0, 0.95, th)]), M.moonDisc, 0.1, SCR);
  // on the wall behind the hinge lies a strip of iron: the hinge's eye
  let hinge = ""; for (const h of [1.81, 0.54]) { const p = P(0, h, outF ? th : 0); hinge += fill(soft([[p[0] - 24, p[1] - 44], [p[0] + 20, p[1] - 46], [p[0] + 24, p[1] + 44], [p[0] - 22, p[1] + 46]], true, 0.5), M.iron) + fill(poly([[p[0] - 14, p[1] - 40], [p[0] - 4, p[1] - 41], [p[0] - 4, p[1] + 40], [p[0] - 14, p[1] + 40]]), M.ironL) + edge(soft([[p[0] - 24, p[1] - 44], [p[0] + 20, p[1] - 46], [p[0] + 24, p[1] + 44], [p[0] - 22, p[1] + 46]], true, 0.5), 7, 2); }
  if (end) m += hinge;
  // the free edge: end grain of the boards, thick as a hand, pale
  const e = [P(1.5, yT, 0), P(1.5, yT, th), P(1.5, 0, th), P(1.5, 0, 0)]; if (end) m += fill(poly(e), mix(M.woodL, M.scarD, 0.3)) + fill(poly([lp(e[0], e[1], 0.62), e[1], e[2], lp(e[3], e[2], 0.55)]), M.woodD, 0.8) + [0.3, 0.45].map((q, i) => line([lp(e[0], e[1], q), lp(lp(e[0], e[1], q + 0.06), lp(e[3], e[2], q + 0.06), 0.5), lp(e[3], e[2], q)], iw * 0.6, i, M.woodDD, 0.7)).join("") + edge(poly(e), iw, 4);
  if (!end) m += hinge;
  if (inF || end) m += lk(0, -1);
  if (outF || end) m += lk(th, 1);
  return { back: s, mid: m, front: puffs(500, 1200, 1850, o.dust ?? 0, 150, 2), a: { free: { x: G.end[0], z: G.z } } };
};
const lp = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// ================================================================ 12: the yard with the two dogs, the barn is behind us
V.DOGS = (t, o, w, B) => {
  const lit = clamp(o.lit ?? 1); let s = nightSky(1080, t, { stars: 70 }) + K.clouds([[720, 520, 420, 40], [180, 640, 330, 30], [980, 640, 260, 24]], M.cloud, 0.6, 5) + K.moon(B.moon.x, B.moon.y, B.moon.r) + K.treeline(1085, 34, 7, M.hill) + K.treeline(1090, 20, 3, M.hillD);
  s += K.palm(400, 1092, 330, { seed: 4, t: t * w, lean: 0.06 }) + K.palm(478, 1090, 250, { seed: 9, t: t * w, lean: -0.06 });
  s += K.earth([[-30, 1084], [1110, 1084], [1110, 1950], [-30, 1950]], { seed: 13, hard: true, n: 15, cracks: 12 }) + fill(soft([[250, 1100], [420, 1094], [560, 1102], [540, 1122], [300, 1120]]), M.grassD, 0.9);
  // (the barn is behind us now)
  s += K.fence([[-20, 1186, 0.8], [80, 1180, 0.78], [172, 1176, 0.76], [262, 1182, 0.74]], 78, {}) + K.treeline(1092, 26, 11, M.hillD, -20, 330);
  // the house: its gable end and the long front; dark, quiet
  const H0 = K.hom([[648, 948], [1190, 984], [1190, 1206], [648, 1250]]), H = (a, b) => H0(a / 9.2, 1 - b / 2.55), gb = poly([[566, 1232], [562, 958], [604, 838], [650, 950], [650, 1252]]);
  s += fill(poly([[560, 1232], [650, 1252], [1100, 1216], [1100, 1250], [640, 1300], [470, 1254]]), M.earthDD, 0.55) + fill(gb, M.wallD) + clip(gb, fill(poly([[556, 1250], [556, 1196], [600, 1206], [650, 1210], [650, 1262]]), M.earthD, 0.8) + line([[600, 960], [606, 1010], [598, 1050]], 4, 2, M.wallDD) + shade([[556, 900], [650, 900], [650, 990], [556, 990]], 0.4)) + edge(gb, 5, 2);
  s += K.house(H, { px: 92, seed: 8, lit, behindBars: o.tall !== undefined ? tallPass(clamp(o.tall), H, t) : shadowPass(clamp(o.pass ?? 0), H), bare: [[3.3, 0.7, 0.4], [6.4, 1.8, 0.3]], roof: [[624, 972], [1210, 1002], [1200, 806], [590, 806]] });
  s += edge(poly([[546, 990], [604, 822], [626, 968]], false), 13, 2, M.thatchD) + edge(poly([[546, 990], [604, 822]], false), 5, 4);
  s += K.wheel(1010, 1262, 62, { sq: 0.5, roll: 0.3, tilt: 0.1 }) + K.oven(478, 1262, 84) + K.bucket(604, 1296, 46) + K.fence([[262, 1182, 0.7], [330, 1190, 0.74], [400, 1198, 0.78]], 78, {});
  s += K.trough(900, 1430, 118) + K.hoop(792, 1520, 44, { sq: 0.34 }) + K.horse(726, 1528, 50, { dir: -1 }) + K.pebbles([[180, 1700, 22], [520, 1650, 14], [960, 1690, 20], [420, 1800, 16], [820, 1790, 12]], 3);
  s += lightCut([[330, 1330], [620, 1316], [900, 1330], [1100, 1350], [1040, 1376], [700, 1392], [420, 1372]], M.moonD, 0.1) + lightCut([[100, 1440], [420, 1420], [760, 1450], [600, 1490], [260, 1486]], M.moonD, 0.08);
  { const w0 = H(4.7, 1.45); s += grp(lit * (o.tall === undefined ? 1 : 1 - 0.85 * smooth(o.near ?? 0)), K.pool(w0[0], w0[1], 170, 150, 1.6, 3) + fill(soft([[w0[0] - 90, 1268], [w0[0] + 70, 1262], [w0[0] + 40, 1330], [w0[0] - 110, 1392], [w0[0] - 260, 1400], [w0[0] - 190, 1320]]), M.lampG, 0.4)); }
  const front = K.tuft(40, 1945, 230, { seed: 3, t: t * w, n: 13, ears: 3, ear: M.strawD }) + K.tuft(1040, 1945, 260, { seed: 8, t: t * w, n: 13, ears: 3, ear: M.strawD }) + K.tuft(250, 1950, 110, { seed: 4, t: t * w, n: 9 });
  const wn = H(4.7, 1.45), dr = H(2, 1); return { back: s, front, light: "", a: { window: { x: wn[0], y: wn[1] }, door: { x: dr[0], y: dr[1] } } };
};
// what goes past the lamp behind the bars: a back with its knobs, a hanging head; metres in the window (4.1..5.3 x 0.95..1.95)
function shadowPass(u, H) { if (u <= 0 || u >= 1) return ""; const x = lerp(3.0, 6.3, u), b = 0.05 * Math.sin(u * 14), P = [[-1.1, 0.5], [-1.05, 1.2], [-0.86, 1.42], [-0.8, 1.6], [-0.72, 1.47], [-0.56, 1.58], [-0.5, 1.76], [-0.42, 1.6], [-0.24, 1.66], [-0.17, 1.82], [-0.09, 1.65], [0.1, 1.6], [0.17, 1.72], [0.24, 1.52], [0.42, 1.34], [0.62, 1.3], [0.8, 1.16], [0.84, 1.02], [0.68, 1.0], [0.5, 1.02], [0.4, 0.9], [0.3, 0.5]]; return fill(poly(P.map(([a, c]) => H(x + a, c + b))), E.ink) + line([[-0.72, 1.44], [-0.4, 1.56], [0, 1.6], [0.3, 1.45]].map(([a, c]) => H(x + a, c + b - 0.03)), 3, 2, M.hideW, 0.7); }
// 12, seen from near: Mama sits by the lamp, beside her the small boy sits up. u 0 he lies .. 1 he looks at us, white eyes. Metres, as above
function tallPass(u, H, t) {
  const m = (P) => fill(poly(P.map(([a, c, z]) => [...H(5.08 + 0.8 * a, 0.9 + 0.8 * (c - 0.9) + 0.004 * Math.sin(1.9 * t)), z])), mix(M.lampG, M.woodDD, 0.72)), mama = m([[-0.3, 0.5], [-0.27, 1.0], [-0.17, 1.13], [-0.07, 1.17], [-0.08, 1.21], [-0.15, 1.24], [-0.17, 1.31], [-0.145, 1.4], [-0.08, 1.47], [0.02, 1.48], [0.1, 1.42], [0.12, 1.32], [0.08, 1.21], [0.1, 1.15], [0.24, 1.08], [0.32, 0.95], [0.36, 0.5]]);
  if (u <= 0) return mama;
  // beside her a small head comes up out of the bed, turns to us, and its eyes throw the moonlight back like an animal's
  const r = smooth(clamp(u / 0.62)), e = clamp((u - 0.7) / 0.12), X = 4.545, Y = lerp(0.5, 1.3, r), q = 1.45, P = (L, c) => fill(poly(L.map(([a, y, z]) => [...H(X + q * a, Y + q * y + 0.004 * Math.sin(2.2 * t)), z])), c), K0 = mix(M.lampG, M.woodDD, 0.86);
  const boy = P([[-0.3, -0.75], [-0.27, -0.3], [-0.17, -0.17], [-0.06, -0.14], [-0.08, -0.1], [-0.17, -0.02], [-0.19, 0.08], [-0.16, 0.18], [-0.1, 0.22], [-0.11, 0.27], [-0.03, 0.24], [0.03, 0.28], [0.06, 0.23], [0.14, 0.19], [0.18, 0.08], [0.17, -0.02], [0.08, -0.1], [0.06, -0.14], [0.17, -0.17], [0.27, -0.3], [0.3, -0.75]], K0);
  const eye = [-0.1, 0.1].map((a) => { const [x, y] = H(X + a, Y + 0.08); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(3.6 * e).toFixed(2)}" fill="${E.wolfEye ?? "#fff"}"/>`; }).join("");
  return mama + boy + eye;
}
// ================================================================ 11: from the barn door out into the night
V.KEYCH = (t, o, w) => {
  const lit = clamp(o.lit ?? 1), H = (a, b) => [702 + a * 33, 1072 - b * 34]; let s = nightSky(1090, t, { stars: 64 }) + K.clouds([[760, 560, 420, 40], [300, 700, 330, 30], [980, 760, 240, 22]], M.cloud, 0.6, 5) + K.moon(190, 560, 70) + K.treeline(1062, 40, 7, M.hill) + K.treeline(1068, 24, 3, M.hillD) + K.palm(610, 1070, 210, { seed: 4, t: t * w, lean: 0.06 }) + K.palm(1046, 1072, 250, { seed: 9, t: t * w, lean: -0.05 });
  s += K.earth([[-40, 1064], [1120, 1064], [1120, 1960], [-40, 1960]], { seed: 13, hard: true, n: 15, cracks: 12 }) + fill(soft([[-40, 1066], [400, 1062], [1120, 1066], [1120, 1084], [600, 1092], [-40, 1088]]), M.grassD, 0.9);
  s += fill(poly([[680, 1076], [1010, 1070], [1060, 1088], [900, 1100], [690, 1098]]), M.earthDD, 0.6) + K.house(H, { px: 33, seed: 8, lit, bare: [[3.3, 0.7, 0.4]], roof: [[690, 992], [1020, 992], [1006, 938], [704, 938]] }) + K.fence([[30, 1110, 0.8], [130, 1106, 0.78], [230, 1104, 0.76], [330, 1102, 0.74]], 60, {}) + K.oven(640, 1094, 34);
  const wn = H(4.7, 1.45); s += grp(lit, K.pool(wn[0], wn[1], 120, 100, 2.2, 3) + fill(soft([[wn[0] - 30, 1082], [wn[0] + 40, 1080], [wn[0] + 96, 1130], [wn[0] + 130, 1196], [wn[0] - 20, 1200], [wn[0] - 60, 1130]]), M.lampG, 0.5) + fill(soft([[wn[0] - 14, 1084], [wn[0] + 24, 1083], [wn[0] + 62, 1130], [wn[0] + 72, 1170], [wn[0] - 6, 1172], [wn[0] - 24, 1126]]), M.lampGL, 0.35));
  s += lightCut([[-40, 1220], [380, 1190], [1120, 1230], [1120, 1290], [600, 1300], [-40, 1300]], M.moonD, 0.1) + lightCut([[-40, 1420], [500, 1380], [1120, 1440], [900, 1520], [200, 1500]], M.moonD, 0.08) + [[60, 1230, 80, 3], [180, 1330, 110, 5], [1010, 1340, 120, 8], [70, 1560, 170, 2]].map(([x, y, h, sd]) => K.tuft(x, y, h, { seed: sd, t: t * w, n: 9 })).join("") + K.pebbles([[250, 1420, 18], [900, 1480, 22], [150, 1700, 28], [960, 1760, 30]], 3) + K.straw([60, 1640, 1040, 1920], 40, { seed: 31, len: 110, w: 7, an: 0.6 });
  // the threshold lies in the shadow of the barn we stand in
  s += shade([[-40, 1700], [420, 1650], [1120, 1720], [1120, 1960], [-40, 1960]], 0.4, dusky());
  return { back: s, front: K.tuft(1040, 1950, 260, { seed: 8, t: t * w, n: 13, ears: 3 }) + K.tuft(20, 1950, 220, { seed: 3, t: t * w, n: 11, ears: 2 }), a: { dogs: [{ x: 905, y: 1196, k: 0.92 }, { x: 1002, y: 1176, k: 0.8 }], window: { x: wn[0], y: wn[1] } } };
};
// ================================================================ 17: the yard, the house, its door gives way
V.YARD = (t, o, w, B) => {
  const sp = clamp(o.split ?? 0), gold = clamp(o.gold ?? 1), H = (a, b) => [312 + a * 188, 1036 - b * 148], X1 = 4.5, brk = smooth((sp - 0.4) / 0.2), fly = clamp((sp - 0.42) / 0.5);
  let s = nightSky(980, t, { stars: 60 }) + K.clouds([[640, 380, 420, 38], [160, 560, 300, 26], [980, 500, 240, 22]], M.cloud, 0.6, 5) + K.moon(B.moon.x, B.moon.y, B.moon.r) + K.treeline(972, 44, 7, M.hill) + K.treeline(978, 24, 3, M.hillD) + K.palm(130, 984, 330, { seed: 4, t: t * w, lean: 0.06 }) + K.palm(218, 982, 250, { seed: 9, t: t * w, lean: -0.05 });
  s += K.earth([[-40, 972], [1120, 972], [1120, 1960], [-40, 1960]], { seed: 13, hard: true, n: 15, cracks: 12 }) + fill(soft([[-40, 972], [300, 970], [300, 992], [120, 1002], [-40, 998]]), M.grassD, 0.9) + K.fence([[-20, 1040, 0.9], [80, 1034, 0.86], [170, 1030, 0.82], [250, 1026, 0.8]], 78, {});
  // the hole in the wall: whole = the door, broken = torn wide
  const h0 = [[1.55, 0.1], [1.55, 0.7], [1.55, 1.3], [1.55, 2.05], [1.85, 2.05], [2.2, 2.05], [2.5, 2.05], [2.5, 1.4], [2.5, 0.8], [2.5, 0.1]], h1 = [[1.42, 0.1], [1.32, 0.62], [1.12, 1.25], [1.26, 2.02], [1.62, 2.34], [2.16, 2.42], [2.66, 2.2], [2.92, 1.5], [2.72, 0.76], [2.6, 0.1]], hole = h0.map((p, i) => H(...lp(p, h1[i], brk))), hd = poly(hole);
  // the room in it, all gold
  const rm = R(480, 640, 880, 1036); s += clip(rm, fill(rm, M.rwall) + fill(soft([[540, 1040], [560, 780], [640, 700], [740, 720], [810, 820], [820, 1040]]), M.rwallL) + fill(R(480, 990, 880, 1040), M.floorL) + fill(R(480, 640, 880, 706), M.rwallD) + fill(poly([[700, 900], [860, 900], [860, 1000], [700, 1000]]), M.sheetD) + edge(R(700, 900, 860, 1000), 4, 2));
  // its light lies on the yard toward us
  const gp = (a, l) => fill(soft([[592 - 10 * brk, 1030], [780 + 14 * brk, 1030], [820 + l * 0.2, 1130], [880 + l * 0.42, 1300 + l * 0.5], [700, 1330 + l * 0.6], [500 - l * 0.3, 1290 + l * 0.5], [560 - l * 0.12, 1120]]), a > 0.4 ? M.lampGL : M.lampG, a); const Lg = gold > 0 ? grp(gold, gp(0.38, 190) + gp(0.42, 0)) : "";
  s += fill(poly([[290, 1034], [1120, 1030], [1120, 1062], [300, 1072], [230, 1050]]), M.earthDD, 0.55) + Lg + K.wheel(330, 1196, 74, { sq: 0.5, roll: 0.3, tilt: 0.1 }) + K.trough(880, 1206, 116) + K.bucket(1010, 1120, 60) + K.pebbles([[180, 1420, 22], [520, 1650, 18], [960, 1620, 26], [420, 1800, 20], [800, 1760, 16]], 3) + [[90, 1200, 90, 3], [1040, 1300, 110, 8], [60, 1440, 130, 5]].map(([x, y, h, sd]) => K.tuft(x, y, h, { seed: sd, t: t * w, n: 9 })).join("");
  s += lightCut([[-40, 1180], [420, 1150], [600, 1200], [300, 1280], [-40, 1270]], M.moonD, 0.1) + K.straw([60, 1720, 1040, 1930], 44, { seed: 31, len: 110, w: 7, an: 0.6 });
  // ---- the front of the house with the hole in it
  let g = K.house(H, { px: 142, seed: 8, lit: 0, noDoor: true, x1: X1, bare: [[3.5, 0.8, 0.4], [0.5, 1.9, 0.26]], roof: [[272, 694], [1150, 694], [1150, 540], [304, 540]] });
  const cr = clamp(sp / 0.4); if (cr > 0) for (const [i, L] of [[[1.5, 2.1], [1.2, 2.3], [1.05, 2.18], [0.6, 2.5]], [[2.55, 2.1], [2.86, 2.28], [3.05, 2.2], [3.6, 2.5]], [[1.5, 1.2], [1.2, 1.12], [0.95, 1.3], [0.5, 1.16]], [[2.55, 1.35], [2.9, 1.5], [3.2, 1.34], [3.8, 1.5]], [[2.55, 0.6], [2.95, 0.5], [3.2, 0.24]], [[1.5, 0.5], [1.15, 0.42], [0.9, 0.12]]].entries()) { const n = clamp(cr * 1.5 - 0.12 * i), pt = L.map((p) => H(...lp(L[0], p, n))); g += line(pt, 7 + 5 * brk, i, M.ink, 0.95) + line(pt.map(([x, y]) => [x + 4, y + 4]), 3.5, i + 9, M.wallL, 0.8); }
  if (brk > 0) { const ring = hole.map((p, i) => { const c = [686, 880], k = 1 + (0.16 + 0.2 * hash(i + 4)) * brk; return [c[0] + (p[0] - c[0]) * k, Math.min(1036, c[1] + (p[1] - c[1]) * k)]; }), rd = poly(ring); g += fill(rd, M.clayD) + clip(rd, Array.from({ length: 12 }, (_, r) => Array.from({ length: 11 }, (_, c) => fill(cut([[488 + c * 40 + (r % 2) * 20, 640 + r * 34], [524 + c * 40 + (r % 2) * 20, 641 + r * 34], [523 + c * 40 + (r % 2) * 20, 668 + r * 34], [489 + c * 40 + (r % 2) * 20, 667 + r * 34]], r * 7 + c, 1.6, 30), hash(r * 5 + c) > 0.5 ? M.clay : mix(M.clay, M.clayD, 0.45))).join("")).join("")) + edge(rd, 4.5, 3); }
  const id = LB.uid("h"); let m = `<clipPath id="${id}"><path clip-rule="evenodd" d="${R(-60, 300, 1200, 1100)}${hd}"/></clipPath><g clip-path="url(#${id})">${g}</g>` + edge(hd, 5.5, 4);
  // the turquoise frame: two jambs and the lintel, each breaks once; and the open wing at the right
  const stick = (q, br, ang, dx, dy, sd) => { const mid = [lp(q[0], q[3], 0.5), lp(q[1], q[2], 0.5)], half = (h, sg) => { const an = ang * sg * br * Math.PI / 180, piv = sg < 0 ? lp(h[0], h[1], 0.5) : lp(h[2], h[3], 0.5), pr = h.map(([x, y]) => [piv[0] + (x - piv[0]) * Math.cos(an) - (y - piv[1]) * Math.sin(an) + dx * br, piv[1] + (x - piv[0]) * Math.sin(an) + (y - piv[1]) * Math.cos(an) + dy * br * (sg < 0 ? 0.4 : 1)]); return K.beam(pr, { seed: sd + sg, w: 5, grain: 2, col: M.doorD, light: M.door, dark: M.doorDD, amp: 1.5 }); }; return half([q[0], q[1], mid[1], mid[0]], -1) + half([mid[0], mid[1], q[2], q[3]], 1); };
  const Fq = (a, b, c, d) => [H(a, d), H(c, d), H(c, b), H(a, b)], wob = sp > 0 && sp < 0.4 ? Math.sin(sp * 60) * 2 : 0;
  const lf = K.hom([[776 + 6 * brk, 726 + 14 * brk], [858 + 34 * brk, 704 + 60 * brk], [858 + 22 * brk, 1062], [776, 1024]]); m += fill(poly([[776, 1024], [858, 1062], [900, 1064], [800, 1026]]), M.earthDD, 0.6) + K.planks(lf, [0, 0.27, 0.51, 0.76, 1], { seed: 6, tones: [M.door, mix(M.door, M.doorD, 0.4), mix(M.door, M.doorL, 0.25)], light: M.doorL, dark: M.doorDD, w: 4, grain: 2, long: 2 }) + [0.2, 0.78].map((v) => K.beam([lf(0, v), lf(1, v), lf(1, v + 0.07), lf(0, v + 0.07)], { seed: 5, w: 4, grain: 1, col: M.doorD, light: M.door, dark: M.doorDD })).join("") + edge(poly([lf(0, 0), lf(1, 0), lf(1, 1), lf(0, 1)]), 5, 8);
  m += stick(Fq(1.4, 0.06, 1.56, 2.1), brk, -24, -8 + wob, 6, 3) + stick(Fq(2.49, 0.06, 2.65, 2.1), brk, 22, 8 + wob, 8, 5) + stick([H(1.32, 2.24), H(1.32, 2.05), H(2.72, 2.05), H(2.72, 2.24)].map((p, i, a) => a[[1, 0, 3, 2][i]]), brk, 14, 0, -34 + wob, 7) + fill(cut([H(1.3, 0.1), H(2.74, 0.1), H(2.78, -0.05), H(1.26, -0.05)], 3, 1.5), M.stone) + edge(cut([H(1.3, 0.1), H(2.74, 0.1), H(2.78, -0.05), H(1.26, -0.05)], 3, 1.5), 4.5, 4);
  // light on frame and wing from inside
  if (gold > 0) m += grp(gold, K.pool(686, 880, 330, 300, 1.3, 6));
  // what flies: planks (turquoise, beam) and plaster; ballistic, turning, at the end it lies there
  let f = ""; if (fly > 0) for (let i = 0; i < 20; i++) { const h = (k) => hash(i * 5.3 + k), wood = i % 2 === 0, x0 = 690 + 230 * (h(1) - 0.5), y0 = 700 + 260 * h(2), x1 = 690 + (x0 - 690) * (1.6 + 1.4 * h(3)) + 60 * (h(4) - 0.5), y1 = 1080 + 250 * h(5), up = 120 + 220 * h(6), T = 0.55 + 0.4 * h(7), u = clamp(fly / T), x = lerp(x0, x1, u), y = lerp(y0, y1, u * u) - up * 4 * u * (1 - u) * 0.6, z = lerp(1, 1.5, u) * (wood ? 34 + 44 * h(8) : 13 + 20 * h(8)), an = h(9) * 6 + (u < 1 ? u * (5 + 6 * h(10)) * (i % 4 < 2 ? 1 : -1) : (5 + 6 * h(10)) * (i % 4 < 2 ? 1 : -1)), q = (a, b) => { const c = Math.cos(an), n = Math.sin(an) * (u >= 1 ? 0.4 : 1); return [x + a * z * c - b * z * Math.sin(an), y + a * z * n + b * z * Math.cos(an) * (u >= 1 ? 0.6 : 1)]; };
    const d = wood ? poly([q(-1, -0.13), q(0.7, -0.15), q(1.05, -0.02), q(0.85, 0.04), q(1, 0.13), q(-0.8, 0.14), q(-1.1, 0.05)]) : poly([q(-0.8, -0.3), q(0, -0.8), q(0.8, -0.35), q(0.7, 0.5), q(-0.1, 0.75), q(-0.75, 0.4)]); f += (u >= 1 ? fill(soft([[x - z, y + 4], [x, y - 2], [x + z * 1.2, y + 6], [x, y + z * 0.4]]), M.earthDD, 0.5) : "") + fill(d, wood ? (i % 4 ? M.door : M.beam) : M.wallL) + fill(wood ? poly([q(-1, 0.03), q(0.9, 0.04), q(1, 0.13), q(-0.8, 0.14)]) : poly([q(0, 0.1), q(0.75, 0), q(0.7, 0.5), q(-0.1, 0.75), q(-0.75, 0.4)]), wood ? (i % 4 ? M.doorD : M.beamD) : M.wallD) + edge(d, 3.6, i); }
  const pf = clamp(fly); f += pf > 0 && pf < 1 ? puffs(480, 900, 1060, pf, 120, 5) + puffs(560, 820, 860, pf, 90, 9) : "";
  return { back: s, mid: m + f, front: K.tuft(30, 1950, 250, { seed: 3, t: t * w, n: 13, ears: 3, ear: M.strawD }) + K.tuft(1050, 1950, 270, { seed: 8, t: t * w, n: 13, ears: 3, ear: M.strawD }), a: { wheel: { x: 330, y: 1196 }, trough: { x: 880, y: 1206 }, stride: { x: 730, y: 1330 }, door: B.house.door } };
};
// ================================================================ 18: along the barn's wall. Camera 1.1 m from the lock, the wall runs away from us at 25 deg. s = metres along it (0 = the lock), h = height, n = out of it
V.KEYMISS = (t, o, w, B) => {
  const th = 26 * Math.PI / 180, f = 1100, X0 = -0.262, Z0 = 1.1, P = (q, h, n = 0) => { const X = X0 + q * Math.sin(th) + n * Math.cos(th), Z = Z0 + q * Math.cos(th) - n * Math.sin(th); return [540 + f * X / Z, 900 - f * (h - 1.41) / Z]; }, lamp = clamp(o.lamp ?? 0);
  let s = nightSky(960, t, { stars: 50 }) + K.clouds([[820, 420, 380, 40], [560, 640, 300, 28]], M.cloud, 0.6, 5) + K.treeline(934, 40, 7, M.hill, 380, 1120) + K.treeline(940, 22, 3, M.hillD, 380, 1120) + K.palm(600, 944, 250, { seed: 4, t: t * w, lean: 0.06 }) + K.earth([[380, 934], [1120, 934], [1120, 1960], [380, 1960]], { seed: 13, hard: true, n: 13, cracks: 9 });
  // the house with its broken door, small, gold
  const H = (a, b) => [700 + a * 44, 958 - b * 46]; s += K.house(H, { px: 44, seed: 8, lit: 0.0, noDoor: true, bare: [[3.4, 0.8, 0.4]], roof: [[684, 850], [1120, 850], [1100, 776], [702, 776]] }) + fill(poly([[1.2, 0], [1.1, 1.2], [1.4, 2.2], [2.1, 2.36], [2.8, 2.1], [2.9, 1.1], [2.7, 0]].map((p) => H(...p))), M.rwallL) + edge(poly([[1.2, 0], [1.1, 1.2], [1.4, 2.2], [2.1, 2.36], [2.8, 2.1], [2.9, 1.1], [2.7, 0]].map((p) => H(...p))), 4, 3) + K.beam([H(2.6, 2.3), H(3.3, 1.2), H(3.15, 1.1), H(2.45, 2.2)], { seed: 3, w: 3, grain: 1, col: M.door, light: M.doorL, dark: M.doorD }) + K.pool(792, 910, 170, 130, 1.8, 3) + fill(soft([[760, 962], [830, 962], [880, 1060], [820, 1130], [720, 1110]]), M.lampG, 0.45);
  s += lightCut([[480, 1080], [1120, 1040], [1120, 1100], [700, 1160], [480, 1150]], M.moonD, 0.1);
  // wall and corner, post, slit, door
  const wq = (a, b) => K.hom([P(a, 3.4), P(b, 3.4), P(b, -0.3), P(a, -0.3)]); s += fill(poly([P(0.62, 3.4), [P(0.62, 3.4)[0] + 26, P(0.62, 3.4)[1] + 40], [P(0.62, -0.3)[0] + 26, P(0.62, -0.3)[1] - 40], P(0.62, -0.3)]), M.woodDD) + K.planks(wq(0.45, 0.62), [0, 1], { seed: 17, w: 7, grain: 3, tones: [mix(M.wood, M.woodD, 0.5)] }) + edge(poly([P(0.62, 3.4), P(0.62, -0.3)], false), 8, 2) + fill(poly([P(0.13, 3.4), P(0.23, 3.4), P(0.23, -0.3), P(0.13, -0.3)]), M.gap) + K.planks(wq(0.2, 0.46), [0, 1], { seed: 27, w: 7, grain: 5, tones: [mix(M.wood, M.woodL, 0.2)] }) + edge(poly([P(0.2, 3.4), P(0.2, -0.3)], false), 9, 4) + edge(poly([P(0.46, 3.4), P(0.46, -0.3)], false), 7, 5);
  const d = K.hom([P(-0.66, 3.4), P(0.15, 3.4), P(0.15, -0.3), P(-0.66, -0.3)]); s += K.planks(d, [0, 0.13, 0.4, 0.66, 0.9, 1], { seed: 5, w: 9, grain: 5, knots: [[2, 0.3, 0.6], [3, 0.72, 0.8], [3, 0.42, 0.5]] }) + strap(d, 0.43, 12, { u0: -0.1, u1: 0.36, h: 0.01 }) + strap(d, 0.82, 14, { u0: -0.1, u1: 0.36, h: 0.012 }) + edge(poly([P(0.15, 3.4), P(0.15, -0.3)], false), 9, 3) + fill(poly([P(0.128, 3.4), P(0.146, 3.4), P(0.146, -0.3), P(0.13, -0.3)]), M.woodL, 0.7) + fill(poly([P(0.15, 3.4), P(0.15, 3.4, -0.05), P(0.15, -0.3, -0.05), P(0.15, -0.3)]), M.woodDD);
  s += shade([[-40, -40], [420, -40], [400, 480], [200, 640], [-40, 760]], 0.4, dusky()) + shade([[-40, 1960], [-40, 1560], [260, 1500], [460, 1440], [480, 1960]], 0.34, dusky()) + lightCut([[-40, 860], [250, 720], [420, 640], [420, 800], [250, 940], [-40, 1160]], M.moonDisc, 0.1);
  const L = boxLock({ w: 280, h: 360, side: 1, post: undefined, x: 0, keep: 0.5, bolts: o.bolts ?? [1, 1], key: o.key ?? null, jolt: o.jolt ?? 0, lamp, wear: 1, persp: (dx, dy, dz) => P(dx / 1000, 1.1 - dy / 1000, dz * 0.45 / 1000) }); s += L.back;
  if (lamp > 0) s += K.pool(420, 1700, 620, 700, 1.8 * lamp, 5);
  const ho = L.at.hole; return { back: s, front: L.front + K.tuft(1060, 1960, 300, { seed: 8, t: t * w, n: 11, ears: 3 }), a: { lock: L.at, hole: { x: ho[0], y: ho[1] }, miss: [{ x: ho[0] + 44, y: ho[1] - 34 }, { x: ho[0] - 40, y: ho[1] + 42 }] } };
};
// ================================================================ 23c: straight down through the crack
V.LANT = (t, o, w, B) => {
  const lamp = clamp(o.lamp ?? 1) * (1 + 0.08 * (o.flick ?? 0)), L = B.lantern, [b0, b1] = B.boards, yb = 1660;
  let s = K.earth([[-40, -40], [1120, -40], [1120, 1960], [-40, 1960]], { seed: 29, hard: true, n: 13, cracks: 8 }) + fill(soft([[-90, -90], [1170, -90], [1170, 600], [860, 700], [640, 640], [420, 720], [200, 650], [-90, 700]]), M.night, 0.55, MUL) + fill(soft([[-90, -90], [1170, -90], [1170, 330], [800, 440], [560, 390], [330, 470], [-90, 380]]), M.night, 0.5, MUL) + K.pebbles([[330, 960, 24], [780, 1090, 30], [360, 1480, 22], [800, 1500, 18], [420, 620, 16]], 4) + K.straw([200, 1240, 900, 1640], 44, { seed: 12, len: 110, w: 7, an: 1.1, flat: 1 });
  if (lamp > 0) s += glow(L.x, L.y + 40, 430, 520, 1.05 * lamp, 4) + fill(soft([[L.x - 150, L.y - 40], [L.x, L.y - 130], [L.x + 170, L.y - 20], [L.x + 200, L.y + 170], [L.x + 60, L.y + 330], [L.x - 120, L.y + 290], [L.x - 200, L.y + 110]]), M.glassL, 0.28 * lamp);
  // the foot of the shut door, seen from above: the boards' ends, the black gap, gold that already creeps in
  s += fill(R(-40, yb, 1120, 1960), M.gap) + (lamp > 0 ? fill(soft([[b0 - 20, yb - 6], [b1 + 20, yb - 6], [760, yb + 30], [560, yb + 46], [360, yb + 28]]), M.lampGL, 0.85 * lamp) : "") + K.straw([b0, yb - 40, b1, yb + 40], 20, { seed: 5, len: 100, w: 7, an: 1.2, flat: 1 }) + line([[b0 - 30, yb - 6], [480, yb - 2], [b1 + 30, yb - 8]], 9, 3, M.earthDD);
  s += K.planks(K.hom([[150, yb + 44], [940, yb + 44], [1080, 1980], [10, 1980]]), [0, 0.24, 0.5, 0.76, 1], { seed: 5, w: 8, grain: 3, tones: [M.woodD, mix(M.woodD, M.woodDD, 0.4)] }) + edge(poly([[150, yb + 44], [940, yb + 44]], false), 10, 2) + line([[b0, yb + 50], [540, yb + 48], [b1, yb + 51]], 7, 5, M.lampGL, 0.8 * lamp);
  // the two board edges right before our eye
  const bd = (x, g) => { const E1 = [[x, -40], [x + g * 10, 330], [x - g * 8, 700], [x + g * 12, 1120], [x - g * 4, 1500], [x + g * 6, 1960]], far = x - g * 900; return fill(poly([...E1, [far, 1960], [far, -40]]), mix(M.gap, M.woodDD, 0.55)) + [0.12, 0.2, 0.31].map((q, i) => line([[x - g * 900 * q * 0.9, -40], [x - g * (900 * q * 0.9 + 14), 900], [x - g * 900 * q * 0.86, 1960]], 9 - 2 * i, i, M.woodD, 0.55)).join("") + line(E1.map((p) => [p[0] - g * 9, p[1]]), 22, 3, M.woodL, 0.55) + (lamp > 0 ? line(E1.slice(2).map((p) => [p[0] - g * 4, p[1]]), 16, 4, M.lampGL, 0.9 * lamp) : "") + edge(poly(E1, false), 7, 5) + [[430, 26], [980, -20], [1420, 22]].map(([y, h]) => fill(poly([[x - g * 6, y - 10], [x + g * 26, y + h], [x - g * 6, y + 12]]), M.woodD)).join(""); };
  return { back: s, front: bd(b0, 1) + bd(b1, -1), a: { gapY: yb } };
};
const thin = (s, k) => s.replace(/stroke-width="([\d.]+)"/g, (_, a) => `stroke-width="${r1(a * k)}"`);
export const OUT_VIEWS = Object.keys(V);
export function out(view, t = 0, o = {}) {
  const f = V[view], B = L2.VIEWS[view]; if (!f) throw new Error(`out: no view "${view}" (have ${OUT_VIEWS.join(", ")})`);
  const q = f(t, o, o.wind ?? 1, B), a = q.a ?? {};
  return { back: q.back, mid: q.mid ?? "", front: q.front ?? "", light: q.light ?? "", at: (n) => { const v = a[n] ?? B[n]; if (v === undefined) throw new Error(`out ${view}: no anchor "${n}" (have ${Object.keys({ ...B, ...a }).join(", ")})`); return v; } };
}
