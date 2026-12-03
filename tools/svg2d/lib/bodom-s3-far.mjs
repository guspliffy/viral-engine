// Lake Bodom HK restyle, kit part B6 FAR SETS (builder, 3 Dec 2026; spec storyboards/series/crime/bodom/DESIGN-SETS-HK.md section 4 S3 / S4 / S5, section 7 cameras 7, 8, 25, 32-34, section 8 B6).
// One module I own: the forest TRACK (S3, shot 7), the REED SPIT + hummock across the lake (S4, shots 32-34), the FOREST FLOOR 500 m in (S5, shot 25) and the cameras of
// 7, 8a, 8b, 8c, 25a, 25b, 32, 33, 34. It imports the kit (crime-bodom-sets3), the shore (bodom-s3-shore), the tent (bodom-s3-tent) and the props (bodom-s3-props) READ ONLY.
// People are GREY PLACEHOLDERS at true scale (thick-stroke figures, ink outline) until the people lib is wired in: riders sit on `bikePoints`, the hand in 25 is a grey arm from
// the frame top. NO LETTERING. Deterministic: seeds (h2 / rng) + t only.
//
// ---------------------------------------------------------------- USAGE (the director reads this, not the code)
// Every set is  xxxInto(K, t, o, B) -> under SVG  (sky, far things, ground, shadows; the solids go into the bin B = S.bin(K)) and the frame is
//   under + B.out() + the set's grade.   The whole-shot wrapper does exactly that:
//   farFrame(id, t, o) -> the full <svg> for shot id "7" | "8a" | "8b" | "8c" | "25a" | "25b" | "32" | "33" | "34" at shot-local second t.
//        o { people [true: grey placeholders], sway [shot default] }.  33 returns the frame INSIDE the binocular mask.
//   farCam(id, t, o) -> K (S.camKeys of CAMS[id]; key times already scaled to the real shot length); CAMS[id] = { len, light, keys, s, sway }.
//   SHOTS = the ids. LEN[id] = real shot length in seconds (P1/P2 timeline).
// S3 TRACK (GOLD)   trackInto(K, t, o, B)  o { riders [true], bikeA/bikeB override {z}, shafts [true], mist [true] }  ground y = -0.105 z (6 deg to the lake), z -45..10; ruts #9a7a50 0.25 m
//   at x +-0.65 pressed 4 cm into the mesh, grass crown between; solid pines + birches 2.6-8 m each side with hard trunk shadow stripes across the ruts; split-rail fence x -2.2 (posts
//   every 2.4 m, z -10..6, one rail sags, lichen #c8b040); milk-can stand (2.4, -4) (platform top y 0.9, dented can, ladle); boulder r 0.6 (-1.8, 2.5); 4 sun shafts (beam #fff0c0 22 %) with
//   motes and a lit pool where each lands; the resin drop on the pine at (-3.0, -6.5). Bikes A (red, x 1.5) and B (teal, x 0.75, 3.2 m behind) ride +z at 3.9 m/s (A z = -2.5 + 3.9 t), bounce +-3 cm
//   3 Hz (bodies 2 frames late), dust puffs 0.4 m / 0.4 s. Riders = grey cards seated on bikePoints (seat / pillion / pegs / bars). trackY(x, z) = the ground height.
// S4 SPIT (DAWN)    spitInto(K, t, o, B)  o { tent ["STANDING"|"SHAKE"|"FLAT"; default STANDING] amp, tc (collapse seconds), boys [true], pose {up 0..1 heads up, point 0..1 BOY 2 pointing, swing 0..1
//   binoculars swung}, glint [0..1], bino [true] }.  Written UNROTATED (spec) and turned by SPIT_ROT = 30 deg east round the tent (origin) by spitRot(p) / spitDir(d); cameras 32-34 and shot 12 use
//   spitRot too (rot12 keys exported as CAMS12 for the B5 hero builder). Spit local: tip z 66, centre line x 2.5, 2.2 m wide at the tip widening 0.075 m/m, ground y 0.05, mud edge #4a4038 down to the
//   water; extended to the far shore (local z 116 = world z ~100). Hummock r 1.4 h 0.35 at (2.0, 68.5), sedge ticks, wet dark tip side. Reeds 1.6-2.2 m along both edges with the gap x 1.4..2.6,
//   z 66.0..66.6 clear; two grebes at (6, -0.25, 58) (one dives at 2 s); lapping line every 1.2 s; duckweed; 3 lily pads; canvas satchel at the knees. Boys = grey boxes prone, heads -z.
// S5 FLOOR (MORNING) floorInto(K, t, o, B)  o { people [true], line [true: the search line], u [mat lift 0..1 by t], hand [true] }  origin = the shoes. Moss mesh3 (lumps 5-12 cm, flat under the mat), blueberry
//   0.25 m with pink bells #e8a0b0, lingonberry leaves, fallen pine log (r 0.22, 4 m, along x at z 1.0, bracket fungus), rotten stump r 0.3 (1.4, -0.6), pines 1.5-12 m off, 3 sun shafts (#fff6d8 22 %)
//   one landing on the mat, motes, fern tips nod, a spider web between two twigs in the shaft. Moss mat 0.6 x 0.4 hinged on its FAR long edge (+z), lifted at the near edge by the grey arm
//   (arm from the frame top: enters 2.3, slides under 2.5, lifts 2.75-3.45, fingers pull back 3.6); the shoes (HIDDEN) lie half under it. floorHand(K, t) = the arm svg.
// Exports also: SPIT_ROT, spitRot, spitDir, trackY, CAMS, CAMS12, SHOTS, LEN, farCam, farFrame, trackInto, spitInto, floorInto, figure (placeholder person).
import { n, mix, clamp, lerp, rng, ink, glint } from "./oldcel.mjs";
import { toCam, P3, pth, vsub, vdot, vnorm, vadd, vcross, cen, h2, proj, mkCam, onScr } from "./oldcel3d.mjs";
import * as S from "./crime-bodom-sets3.mjs";
import * as SH from "./bodom-s3-shore.mjs";
import * as TN from "./bodom-s3-tent.mjs";
import * as PR from "./bodom-s3-props.mjs";
import * as KIT from "./kit.mjs";
import { drawTeen, SETS as TSETS } from "./crime-bodom-hk-people.mjs";
import * as HC from "./crime-bodom-hk-cast.mjs";
import { heldProp, logProp } from "./contacts.mjs";

const PI = Math.PI, TAU = 2 * PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, DEG = PI / 180, INK = "#1c1a28";
let ID = 0; const uid = (p) => `bf${p}${ID++}`;
const dep = (K, p) => toCam(K, p)[2];
const vsc = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const sstep = (a, b, u) => { u = clamp((u - a) / (b - a)); return u * u * (3 - 2 * u); };
const dark = (c, k) => mix(c, "#0e1218", k);
const DEFS = S.DEPTH_DEFS;
// Fable check 2 (3 Dec): 4 px #1a1420 ink on the big set solids (SH.inked = a dilated-alpha filter), the plates' red + blue bikes (a luminance tint of the grey-white bike svg), ground toward #9a8f38 + dark olive hatch.
const inked = SH.inked, PLATE_GROUND = "#9a8f38";
const BD_TINT = `<filter id="bdRed" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.285 0.56 0.105 0 0  0.06 0.118 0.022 0 0  0.051 0.1 0.019 0 0  0 0 0 1 0"/></filter><filter id="bdBlue" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.057 0.112 0.021 0 0  0.135 0.265 0.05 0 0  0.234 0.46 0.086 0 0  0 0 0 1 0"/></filter>`;
const bikeTint = (svg, w) => `<g filter="url(#${w === "A" ? "bdRed" : "bdBlue"})">${svg}</g>`;

// ================================================================ the spit turn (30 deg east round the tent, CAMLOG R30)
export const SPIT_ROT = 30;
const RA = SPIT_ROT * DEG;
export const spitRot = (p) => [p[0] * cos(RA) + p[2] * sin(RA), p[1], -p[0] * sin(RA) + p[2] * cos(RA)];
export const spitDir = spitRot;   // a pure rotation about y (through the origin): points and directions turn the same way

// ================================================================ cameras (DESIGN-SETS-HK section 7, key times scaled to the real shot length)
const rk = (keys) => keys.map((k) => ({ ...k, C: spitRot(k.C), T: spitRot(k.T) }));
const K8 = [{ C: [-9.2, 1.35, -3.6], T: [-7.0, 1.25, -1.2], f3: 1000 }, { C: [-8.4, 1.5, -2.6], T: [-6.0, 1.2, 1.0], f3: 1050 }, { C: [-7.6, 2.4, -1.4], T: [-3.0, 0.6, 12], f3: 1000 }];
export const LEN = { "7": 2.9, "8a": 2.55, "8b": 2.65, "8c": 2.3, "25a": 4.45, "25b": 1.78, "32": 4.47, "33": 4.5, "34": 2.48 };
export const CAMS = {
  "7": { light: "GOLD", s: 2.9 / 2.8, sway: 1, keys: [{ at: 0, C: [0.9, 0.6, 6.0], T: [0, 0.9, -2.0], f3: 1100 }, { at: 2.8, C: [1.0, 0.65, 8.6], T: [0, 0.9, 3.5], f3: 1100 }] },
  "8a": { light: "GOLD", s: 2.55 / 2.6, sway: 1, keys: [{ at: 0, ...K8[0] }, { at: 2.6, ...K8[1] }] },                           // row 8, first segment (0 -> 2.6)
  "8b": { light: "GOLD", s: 2.65 / 2.8, sway: 1, keys: [{ at: 0, ...K8[1] }, { at: 2.8, ...K8[2] }] },                          // row 8, second segment (2.6 -> 5.4); the hero is row 4.5 = 8b 1.8 s
  "8c": { light: "GOLD", s: 1, sway: 1, keys: [{ at: 0, C: [5.2, 1.25, 2.6], T: [3.3, 1.1, -0.2], f3: 1250 }, { at: 2.3, C: [4.2, 1.25, 2.9], T: [3.1, 1.1, -0.2], f3: 1250 }] },   // ASSUMED (no row): slow lateral track along bike B
  "25a": { light: "MORNING", s: 4.45 / 4.6, sway: 1, keys: [{ at: 0, C: [1.6, 1.6, 0.4], T: [-10, 1.2, 0.5], f3: 1000 }, { at: 2.0, C: [1.1, 0.85, -0.55], T: [0, 0.08, 0], f3: 1150 }, { at: 4.6, C: [1.0, 0.6, -0.55], T: [0.05, 0.1, -0.04], f3: 1250 }] },
  "25b": { light: "MORNING", s: 1, sway: 1, keys: [{ at: 0, C: [1.0, 0.6, -0.55], T: [0.05, 0.1, -0.04], f3: 1250 }, { at: 1.78, C: [0.8, 0.4, -0.45], T: [0.05, 0.09, -0.05], f3: 1400, ease: "push" }] },   // ASSUMED: continues the last key, lower, slow push
  "32": { light: "DAWN", s: 4.47 / 4.0, sway: 1, keys: rk([{ at: 0, C: [2.6, 0.75, 70.6], T: [2.0, 0.3, 68.5], f3: 1100 }, { at: 1.8, C: [3.6, 1.6, 71.8], T: [1.6, 0.3, 67.8], f3: 1100 }, { at: 4.0, C: [3.9, 1.7, 72.2], T: [1.4, 0.3, 67.6], f3: 1100 }]) },
  "33": { light: "DAWN", s: 1, sway: 0, keys: rk([{ at: 0, C: [2.0, 0.45, 69], T: [-0.2, 0.7, 0], f3: 16000 }, { at: 3.0, C: [2.0, 0.45, 69], T: [-0.2, 0.7, 0], f3: 16000 }, { at: 4.5, C: [2.0, 0.45, 69], T: [-0.6, 1.0, -3.0], f3: 16000 }]) },
  "34": { light: "DAWN", s: 1, sway: 1, keys: rk([{ at: 0, C: [2.3, 0.35, 66.9], T: [2.0, 0.40, 68.5], f3: 1100 }, { at: 1.2, C: [3.4, 0.7, 67.4], T: [1.8, 0.4, 68.4], f3: 1100 }, { at: 2.45, C: [2.4, 1.4, 70.2], T: [0, 1.0, 0], f3: 2400 }]) },   // P2 timing 0 / 1.2 / 2.45 (row: 0 / 1.4 / 3.2)
};
export const CAMS12 = [{ at: 0, C: spitRot([-0.6, 1.4, 100]), T: [0, 1.1, 0], f3: 6800 }, { at: 2.0, C: spitRot([0.0, 1.45, 100]), T: [0, 1.1, 0], f3: 7000 }];   // shot 12 turned by R30 (for the B5 hero pass)
export const SHOTS = Object.keys(CAMS);
export function farCam(id, t, o = {}) { const c = CAMS[id]; return S.camKeys(c.keys, c.s, t, { sway: o.sway ?? c.sway }); }

// ================================================================ small solids (oriented boxes, tubes, crowns) and the grey placeholder people
const sunSide = (K, name) => { const sn = S.LIGHT[name].sun; if (!sn) return 1; return Math.sign(vdot(K.r, vsc(sn.dir, -1))) || 1; };
function treeVisible(K, b, h, rad) {
  let front = false, behind = false;
  for (const p of [b, [b[0], b[1] + h * 0.5, b[2]], [b[0], b[1] + h, b[2]]]) { const q = toCam(K, p); if (q[2] < 0.3) { behind = true; continue; } front = true; const sx = 540 + K.f3 * q[0] / q[2], m = rad * K.f3 / q[2] + 80; if (sx > -m && sx < 1080 + m) return true; }
  return behind && front;
}
// a closed solid from corners (8 box corners in the order of boxCorners) -> toned faces + inked edges
function boxCorners(c, sx, sy, sz, yaw = 0, tf = (p) => p) {
  const a = yaw * DEG, ca = cos(a), sa = sin(a), out = [];
  for (const [i, j, k] of [[-1, 0, -1], [1, 0, -1], [1, 1, -1], [-1, 1, -1], [-1, 0, 1], [1, 0, 1], [1, 1, 1], [-1, 1, 1]]) { const x = i * sx / 2, y = j * sy, z = k * sz / 2; out.push(tf([c[0] + x * ca + z * sa, c[1] + y, c[2] - x * sa + z * ca])); }
  return out;
}
const BOXFACES = [[[0, 1, 2, 3]], [[5, 4, 7, 6]], [[4, 0, 3, 7]], [[1, 5, 6, 2]], [[3, 2, 6, 7]], [[4, 5, 1, 0]]];
function solid(K, Ls, name, V, col, seed, o = {}) {
  let s = "";
  for (const [f] of BOXFACES) {
    const P = f.map((i) => V[i]), c = cen(P); let nr = vnorm(vcross(vsub(P[1], P[0]), vsub(P[3], P[0]))); const mid = cen(V); if (vdot(nr, vsub(c, mid)) < 0) nr = vsc(nr, -1);
    if (vdot(nr, vsub(K.C, c)) <= 0) continue; const q = P3(K, P); if (!q) continue;
    const cc = S.tone(Ls, S.hazeCol(name, col, dep(K, c)), c, nr);
    s += `<path d="${pth(q)}Z" fill="${cc}" stroke="${o.ink ?? dark(cc, 0.55)}" stroke-width="${o.w ?? 2}" stroke-linejoin="round"/>`;
  }
  return s;
}
// an N-sided tube between A and B (radii rA, rB): visible faces cel-toned, silhouette edges inked
function tube(K, Ls, name, A, B, rA, rB, col, seed, o = {}) {
  const N = o.N ?? 8, ax = vnorm(vsub(B, A)); let u = vcross(ax, [0, 1, 0]); if (Math.hypot(...u) < 1e-3) u = vcross(ax, [1, 0, 0]); u = vnorm(u); const v = vcross(ax, u), rot = o.rot ?? 0;
  const ring = (C, r, a) => vadd(vadd(C, u, r * cos(a)), v, r * sin(a)), vis = []; let s = "";
  for (let a = 0; a < N; a++) {
    const a0 = rot + a / N * TAU, a1 = rot + (a + 1) / N * TAU, am = (a0 + a1) / 2, nr = vnorm(vadd(vsc(u, cos(am)), v, sin(am))), P = [ring(A, rA, a0), ring(A, rA, a1), ring(B, rB, a1), ring(B, rB, a0)], c = cen(P);
    vis[a] = vdot(nr, vsub(K.C, c)) > 0; if (!vis[a]) continue; const q = P3(K, P); if (!q) continue;
    const base = o.colAt ? o.colAt(a) : col, cc = S.tone(Ls, S.hazeCol(name, base, dep(K, c)), c, nr);
    s += `<path d="${pth(q)}Z" fill="${cc}" stroke="${cc}" stroke-width="1.3" stroke-linejoin="round"/>`;
  }
  if (o.ink !== false) for (let a = 0; a < N; a++) { const b = (a + 1) % N; if (vis[a] !== vis[b]) { const aa = rot + (a + 1) / N * TAU; s += S.ink3(K, [ring(A, rA, aa), ring(B, rB, aa)], { w: o.w ?? 2.6, seed: seed + a, col: o.inkCol }); } }
  return s;
}
// a flat inked crown / leaf card facing the lens, split lit / shade by the sun side (no clip paths: the lit part is a smaller card shifted to the sun)
function crown(K, name, c, w, h, cols, seed, o = {}) {
  const d = dep(K, c); if (d < 0.35) return "";
  const bumps = o.bumps ?? 7, N = bumps * 4, flat = o.flat ?? 0.55, side = sunSide(K, name), loc = [];
  for (let i = 0; i < N; i++) { const th = i / N * TAU, r = (0.86 + 0.14 * abs(sin(bumps * th / 2))) * (0.95 + 0.1 * h2(seed, i, 2)); let v = sin(th) * h / 2 * r; if (v < 0) v *= flat; loc.push([cos(th) * w / 2 * r, v]); }
  const W = ([u, v], k = 1, du = 0) => [c[0] + K.r[0] * (u * k + du), c[1] + v * k, c[2] + K.r[2] * (u * k + du)];
  const q = P3(K, loc.map((p) => W(p))); if (!q || !onScr(q, 150)) return "";
  const colL = S.hazeCol(name, cols.lit, d), colS = S.hazeCol(name, cols.shade, d), edge = dark(colS, 0.45);
  let s = `<path d="${pth(q)}Z" fill="${colS}" stroke="${edge}" stroke-width="2" stroke-linejoin="round"/>`;
  const ql = P3(K, loc.map((p) => W([p[0], p[1] + 0.12 * h], 0.78, side * 0.1 * w))); if (ql) s += `<path d="${pth(ql)}Z" fill="${colL}"/>`;
  return s;
}
const hullXZ = (pts) => {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
};
// hard shadow of world points on a plane given by gy(x, z) (the sun's direction, clipped 25 m); returns a path d
function shadowOn(K, name, verts, gy) {
  const sn = S.LIGHT[name].sun; if (!sn || sn.sky) return ""; const dir = sn.dir, hp = Math.hypot(dir[0], dir[2]) || 1e-6, sMax = 25 / hp, pts = [];
  for (const v of verts) {
    const f = (s) => v[1] + dir[1] * s - gy(v[0] + dir[0] * s, v[2] + dir[2] * s); let lo = 0, hi = sMax; if (f(0) <= 0) { pts.push([v[0], v[2]]); continue; }
    if (f(hi) > 0) { pts.push([v[0] + dir[0] * hi, v[2] + dir[2] * hi]); continue; }
    for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; }
    pts.push([v[0] + dir[0] * hi, v[2] + dir[2] * hi]);
  }
  const H = hullXZ(pts); if (H.length < 3) return ""; const q = P3(K, H.map(([x, z]) => [x, gy(x, z) + 0.004, z])); return q ? `M${q.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z` : "";
}
const shadowG = (name, d) => { const sh = S.LIGHT[name].shadow; return d && sh ? `<g fill="${sh.col}" opacity="${sh.op}"><path d="${d}"/></g>` : ""; };

// ---- grey placeholder person (true scale): a thick-stroke figure with an ink outline. J = joints in world metres.
const GREY = "#9fa1ac";
function stroke3(K, Ls, a, b, wM, col, name) {
  const pa = proj(K, a), pb = proj(K, b); if (!pa || !pb) return "";
  const m = cen([a, b]), d = dep(K, m), w = Math.max(2, wM * K.f3 / d), cc = S.tone(Ls, col, m, null), dd = `M${n(pa[0])},${n(pa[1])}L${n(pb[0])},${n(pb[1])}`;
  return `<path d="${dd}" stroke="${INK}" stroke-width="${n(w + 5)}" stroke-linecap="round" fill="none"/><path d="${dd}" stroke="${cc}" stroke-width="${n(w)}" stroke-linecap="round" fill="none"/>`;
}
// joints: {hip, sho, head, kL, fL, kR, fR, eL, hL, eR, hR}; o {col, hair, hairCol, name}
export function figure(K, Ls, name, J, o = {}) {
  const col = o.col ?? GREY, r = K.r; let s = "";
  const hw = (p, k) => vadd(p, r, k);
  s += stroke3(K, Ls, hw(J.sho, -0.17), J.eL, 0.085, dark(col, 0.12), name) + stroke3(K, Ls, J.eL, J.hL, 0.075, dark(col, 0.12), name);   // the far arm first
  s += stroke3(K, Ls, hw(J.hip, -0.09), J.kL, 0.14, col, name) + stroke3(K, Ls, J.kL, J.fL, 0.115, col, name);
  s += stroke3(K, Ls, hw(J.hip, 0.09), J.kR, 0.14, col, name) + stroke3(K, Ls, J.kR, J.fR, 0.115, col, name);
  s += stroke3(K, Ls, J.hip, J.sho, 0.34, col, name);
  const ph = proj(K, J.head), d = dep(K, J.head);
  if (ph) { const rr = 0.105 * K.f3 / d, cc = S.tone(Ls, col, J.head, null); s += `<ellipse cx="${n(ph[0])}" cy="${n(ph[1])}" rx="${n(rr * 0.92)}" ry="${n(rr * 1.12)}" fill="${cc}" stroke="${INK}" stroke-width="3"/>`;
    if (o.hair) s += `<path d="M${n(ph[0] - rr * 0.95)},${n(ph[1] - rr * 0.1)}Q${n(ph[0])},${n(ph[1] - rr * 1.9)} ${n(ph[0] + rr * 0.95)},${n(ph[1] - rr * 0.1)}Q${n(ph[0])},${n(ph[1] - rr * 0.8)} ${n(ph[0] - rr * 0.95)},${n(ph[1] - rr * 0.1)}Z" fill="${o.hairCol ?? "#f2d46a"}" stroke="${INK}" stroke-width="2"/>`; }
  s += stroke3(K, Ls, hw(J.sho, 0.17), J.eR, 0.085, col, name) + stroke3(K, Ls, J.eR, J.hR, 0.075, col, name);
  return s;
}
// standing / walking / kneeling joints at ground point p (a card facing the lens). o {h 1.75, walk phase (rad), dir [x,z] heading, kneel 0..1}
export function standJ(K, p, o = {}) {
  const h = o.h ?? 1.75, r = K.r, kn = o.kneel ?? 0, up = (y) => [p[0], p[1] + y, p[2]], sw = o.walk != null ? sin(o.walk) : 0, dr = o.dir ? [o.dir[0], 0, o.dir[1]] : [0, 0, 0], st = 0.26 * sw;
  const hip = up(lerp(0.5, 0.34, kn) * h), sho = up(lerp(0.81, 0.64, kn) * h), head = up(lerp(0.925, 0.76, kn) * h);
  const foot = (side, ph) => { const f = vadd(vadd(p, r, side * 0.09), dr, ph); return [f[0], f[1] + Math.max(0, ph) * 0.25, f[2]]; };
  let fL = foot(-1, st), fR = foot(1, -st), kL, kR;
  if (kn > 0.5) { const tc = vnorm([K.C[0] - p[0], 0, K.C[2] - p[2]]), at = (side, d, y) => { const q = vadd(vadd(p, r, side * 0.1), tc, d); return [q[0], q[1] + y, q[2]]; }; kL = at(-1, 0.3, 0.06); kR = at(1, 0.3, 0.06); fL = at(-1, -0.3, 0.1); fR = at(1, -0.3, 0.1); }
  else { kL = vadd(lerp3(hip, fL, 0.5), dr, 0.05); kR = vadd(lerp3(hip, fR, 0.5), dr, 0.05); }
  const hL = vadd(vadd(vadd(sho, r, -0.2), [0, -0.33 * h, 0]), dr, -st * 0.7), hR = vadd(vadd(vadd(sho, r, 0.2), [0, -0.33 * h, 0]), dr, st * 0.7);
  return { hip, sho, head, kL, fL, kR, fR, eL: lerp3(vadd(sho, r, -0.2), hL, 0.5), hL, eR: lerp3(vadd(sho, r, 0.2), hR, 0.5), hR };
}
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
// a card's flat cast shadow laid along the sun (its outline projected to y = gy)
function cardShadow(K, name, p, h, gy = 0) {
  const sn = S.LIGHT[name].sun; if (!sn || sn.sky || sn.dir[1] > -0.02) return ""; const r = K.r, pts = [];
  for (const [u, v] of [[-0.2, 0], [0.2, 0], [0.22, 0.8 * h], [0.15, 0.9 * h], [0.1, h], [-0.1, h], [-0.15, 0.9 * h], [-0.22, 0.8 * h]]) { const w = [p[0] + r[0] * u, gy + v, p[2] + r[2] * u], s = (v) / -sn.dir[1]; pts.push([w[0] + sn.dir[0] * Math.min(s, 25 / Math.hypot(sn.dir[0], sn.dir[2])), w[2] + sn.dir[2] * Math.min(s, 25 / Math.hypot(sn.dir[0], sn.dir[2]))]); }
  const H = hullXZ(pts.concat([[p[0] - r[0] * 0.2, p[2] - r[2] * 0.2], [p[0] + r[0] * 0.2, p[2] + r[2] * 0.2]])); if (H.length < 3) return ""; const q = P3(K, H.map(([x, z]) => [x, gy + 0.004, z])); return q ? `M${q.map((a) => `${n(a[0])},${n(a[1])}`).join("L")}Z` : "";
}
// a lit pool (hard ellipse) on the ground at g (radius r), flat fill
function pool(K, g, r, gy, col, op) {
  const pts = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, x = g[0] + cos(a) * r * (1 + 0.08 * sin(i * 2.3)), z = g[1] + sin(a) * r * 1.5 * (1 + 0.08 * sin(i * 1.7)); pts.push([x, gy(x, z) + 0.006, z]); }
  const q = P3(K, pts); return q ? `<path d="${pth(q)}Z" fill="${col}" opacity="${op}"/>` : "";
}
// a sun shaft (flat ribbon turned to the lens): foot on the ground, climbing back along the sun to height top; motes inside it
function shaft(K, name, foot, wM, top, col, op, t, seed, o = {}) {
  if (o.beam) {   // a low sun: a near-horizontal beam 7 m long, vertical width wM, centred on foot (floating between the trunks), motes in it
    const dr = S.LIGHT[name].sun.dir, A = vadd(foot, dr, -3.5), Bq = vadd(foot, dr, 3.5), q = P3(K, [vadd(A, [0, 1, 0], -wM / 2), vadd(A, [0, 1, 0], wM / 2), vadd(Bq, [0, 1, 0], wM / 2), vadd(Bq, [0, 1, 0], -wM / 2)]); if (!q) return "";
    let m = ""; for (let i = 0; i < 14; i++) { const u = (h2(i, seed, 3) + 0.04 * t * (1 + h2(i, seed, 4))) % 1, p = proj(K, vadd(vadd(A, vsub(Bq, A), u), [0, wM * (h2(i, seed, 5) - 0.5) * 0.9 + 0.05 * sin(TAU * 0.3 * t + i), 0])); if (p) m += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(2 + 2 * h2(i, seed, 6))}"/>`; }
    return `<path d="${pth(q)}Z" fill="${col}" opacity="${op}"/><g fill="#fffbe8" opacity="0.7">${m}</g>`;
  }
  const dir = S.LIGHT[name].sun.dir, s = Math.min(6, (top - foot[1]) / -dir[1]), A = vadd(foot, dir, -s), perp = vnorm(vcross(dir, K.f)), w = vsc(perp, wM / 2);
  const q = P3(K, [vadd(A, w, -1), vadd(A, w, 1), vadd(foot, w, 1), vadd(foot, w, -1)]); if (!q) return "";
  let m = ""; const q0 = (u, k) => vadd(vadd(foot, dir, -s * u), perp, wM * 0.45 * k);
  for (let i = 0; i < 16; i++) { const u = (h2(i, seed, 3) + 0.04 * t * (1 + h2(i, seed, 4))) % 1, k = 2 * h2(i, seed, 5) - 1 + 0.12 * sin(TAU * 0.3 * t + i), p = proj(K, q0(u, k)); if (p) m += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(2 + 2 * h2(i, seed, 6))}"/>`; }
  return `<path d="${pth(q)}Z" fill="${col}" opacity="${op}"/><g fill="#fffbe8" opacity="0.7">${m}</g>`;
}

// ================================================================ S3 FOREST TRACK (GOLD)
export const trackY = (x, z) => {
  const ax = abs(x); let d = 0;
  if (ax >= 0.4 && ax < 0.525) d = -0.04 * (ax - 0.4) / 0.125; else if (ax >= 0.525 && ax < 0.775) d = -0.04; else if (ax >= 0.775 && ax < 1.0) d = -0.04 * (1 - (ax - 0.775) / 0.225);
  return -0.105 * z + d + (ax > 1.2 ? 0.03 * sin(x * 1.7 + z * 0.9) * sstep(1.2, 2.4, ax) : 0);
};
const TX = [-60, -30, -16, -10, -7, -5, -3.6, -2.6, -1.8, -1.2, -1.0, -0.775, -0.525, -0.4, 0.4, 0.525, 0.775, 1.0, 1.2, 1.8, 2.6, 3.6, 5, 7, 10, 16, 30, 60];
const TZ = [-46, -38, -30, -24, -19, -15, -12, -10, -8, -6.5, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10.5];
const TREES = (() => {
  const a = [], r = rng(31);
  for (const side of [-1, 1]) { let z = -47; while (z < 9) { const x = side * (2.7 + 5.3 * r() * r() * 1.3), birch = r() < 0.2, sd = a.length * 7 + 3; if (!(abs(x - 2.4) < 1.5 && abs(z + 4) < 1.6)) a.push({ x, z, birch, sd }); z += 2.3 + 2.2 * r(); } }
  a.push({ x: -3.0, z: -6.5, birch: false, sd: 901, resin: true });
  return a;
})();
const FENCE = { x: -2.2, z0: -10, z1: 6, step: 2.4 };
function treeAt(K, Ls, name, t, tr, shd) {
  const M = S.LIGHT[name].mat, y0 = trackY(tr.x, tr.z), H = tr.birch ? 14 : 16 + 4 * h2(tr.sd, 3, 7), SEG = tr.birch ? 5 : 6, rad = tr.birch ? [0.13, 0.05] : [0.2, 0.07], d = dep(K, [tr.x, y0, tr.z]);
  if (d < -2 || !treeVisible(K, [tr.x, y0, tr.z], H, 3)) return "";
  const far = clamp((d - 6) / 40) * 0.5, sway = 1 * DEG * sin(TAU * 0.2 * t + tr.sd) * H, pts = [], rr = [];
  for (let k = 0; k <= SEG; k++) { const u = k / SEG; pts.push([tr.x + (tr.birch ? 0.1 * sin(u * 3 + tr.sd) : sway * u * u + 0.05 * sin(u * 2 + tr.sd)), y0 + u * H, tr.z + 0.05 * sin(u * 3 + tr.sd)]); rr.push(lerp(rad[0], rad[1], u)); }
  let s = "";
  for (let k = 0; k < SEG; k++) {
    const hh = pts[k][1] - y0, base = tr.birch ? mix(M.birch.lit, M.birch.shade, 0.1 * h2(k, tr.sd, 1)) : hh < 5.5 ? dark(M.bark.lit, far) : hh < 8 ? mix(dark(M.bark.lit, far), M.bark.shade, 0.5) : M.bark.shade;
    s += tube(K, Ls, name, pts[k], pts[k + 1], rr[k], rr[k + 1], base, tr.sd * 5 + k, { N: tr.birch ? 8 : 8, colAt: (a) => mix(base, "#000000", 0.05 * h2(k, a, tr.sd)), w: d < 20 ? 3 : 2 });
  }
  // wrapped bark marks / lenticels on the near trees
  if (d < 22) { let m = ""; const rd = rng(tr.sd * 13 + 5), toCamDir = vnorm(vsub(K.C, [tr.x, 0, tr.z])), n0 = d < 10 ? 36 : 14;
    for (let i = 0; i < n0; i++) { const y = y0 + 0.2 + (tr.birch ? 6 : 5.6) * rd(), th = Math.atan2(toCamDir[2], toCamDir[0]) + (rd() - 0.5) * 2.4, da = 0.07 + 0.18 * rd(), rad2 = lerp(rad[0], rad[1], (y - y0) / H) * 1.01, cx = tr.x, cz = tr.z;
      const a = proj(K, [cx + rad2 * cos(th - da), y, cz + rad2 * sin(th - da)]), b = proj(K, [cx + rad2 * cos(th), y, cz + rad2 * sin(th)]), c = proj(K, [cx + rad2 * cos(th + da), y, cz + rad2 * sin(th + da)]); if (a && b && c) m += `M${n(a[0])},${n(a[1])}Q${n(b[0])},${n(b[1] - 1)} ${n(c[0])},${n(c[1])}`; }
    s += `<path d="${m}" fill="none" stroke="${tr.birch ? mix(M.birch.shade, "#0c0a10", 0.8) : dark(M.bark.lit, 0.5)}" stroke-width="${d < 10 ? 3.2 : 2}" stroke-linecap="round" opacity="0.85"/>`; }
  // crown
  const cols = tr.birch ? { lit: mix(M.pine.lit, M.grass.lit, 0.5), shade: mix(M.pine.shade, M.grass.shade, 0.5) } : { lit: dark(M.pine.lit, 0.15 + far), shade: dark(M.pine.shade, 0.25 + far) };
  const nC = tr.birch ? 6 : 4; for (let i = nC - 1; i >= 0; i--) { const u = i / (nC - 1), y = y0 + (tr.birch ? 6 + 7 * u : 10.5 + (H - 11.5) * u), w = tr.birch ? 1.6 + 0.5 * h2(i, tr.sd, 3) : lerp(5.2, 3, u), hh = tr.birch ? 1.5 : lerp(2.3, 1.5, u);
    const c = [pts[Math.min(SEG, Math.round(u * 0.8 * SEG + 1))][0] + (tr.birch ? (h2(i, tr.sd, 8) - 0.5) * 1.6 : 0), y, tr.z]; s += crown(K, name, c, w, hh, cols, tr.sd * 10 + i, { bumps: tr.birch ? 5 : 7, flat: tr.birch ? 1.2 : 0.5 }); }
  if (tr.resin) { const dv = vnorm(vsub(K.C, [tr.x, 0, tr.z])), p = [tr.x + dv[0] * 0.2, y0 + 1.5, tr.z + dv[2] * 0.2], q = proj(K, p); if (q) { const rr2 = Math.max(3, 0.018 * K.f3 / dep(K, p)); s += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(rr2)}" ry="${n(rr2 * 1.35)}" fill="#e8a838" stroke="#6a3a10" stroke-width="1.6"/>` + (sin(TAU * 0.4 * t) > 0.5 ? glint(q[0] - rr2 * 0.3, q[1] - rr2 * 0.4, rr2 * 2.2, "#fffbe0") : `<circle cx="${n(q[0] - rr2 * 0.3)}" cy="${n(q[1] - rr2 * 0.4)}" r="${n(rr2 * 0.3)}" fill="#fff3c0"/>`); } }
  const w0 = rr[0]; shd.push(shadowOn(K, name, [[tr.x + w0, y0, tr.z], [tr.x - w0, y0, tr.z], [pts[SEG][0] + 0.07, pts[SEG][1], tr.z], [pts[SEG][0] - 0.07, pts[SEG][1], tr.z]], trackY));
  return s;
}
function groundTrack(K, Ls, name, t) {
  const M = S.LIGHT[name].mat, nu = TX.length - 1, nv = TZ.length - 1;
  const colAt = (i, j) => {
    const xc = (TX[i] + TX[i + 1]) / 2, zc = (TZ[j] + TZ[j + 1]) / 2, ax = abs(xc), d = Math.hypot(xc - K.C[0], zc - K.C[2]);
    const gr = (c) => mix(c, PLATE_GROUND, 0.5), base = ax > 0.525 && ax < 0.775 ? mix("#9a7a50", M.path.shade, 0.12 * h2(i, j, 2)) : ax >= 0.775 && ax < 1.0 ? gr(mix(M.grass.shade, M.path.shade, 0.22)) : gr(mix(M.grass.lit, M.grass.shade, 0.1 + 0.3 * h2(i, j, 3)));
    return S.hazeCol(name, base, d);
  };
  const mesh = S.mesh3(K, Ls, nu, nv, (i, j) => [TX[i], trackY(TX[i], TZ[j]), TZ[j]], colAt, { outline: false });
  let s = mesh.svg;
  // grass ticks on the crown + shoulders near the lens (0 by 9 m)
  const buckets = new Map(), add = (col, w, dd) => { const key = col + "|" + w; buckets.set(key, (buckets.get(key) || "") + dd); };
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const x0 = TX[i], x1 = TX[i + 1], z0 = TZ[j], z1 = TZ[j + 1], xc = (x0 + x1) / 2, zc = (z0 + z1) / 2, ax = abs(xc); if (ax > 0.525 && ax < 0.775) continue;
    const dp = Math.hypot(xc - K.C[0], zc - K.C[2]); if (dp > 9 || ax > 3.6) continue; const cnt = Math.min(90, Math.round(380 * (1 - dp / 9) ** 2 * (x1 - x0) * (z1 - z0)));
    const lt = S.tone(Ls, mix(M.grass.lit, S.LIGHT[name].hot, 0.15), [xc, trackY(xc, zc), zc], [0, 1, 0]), dk = S.tone(Ls, mix(mix(M.grass.shade, M.grass.lit, 0.3), "#3c3a14", 0.5), [xc, trackY(xc, zc), zc], [0, 1, 0]);
    for (let k = 0; k < cnt; k++) { const x = x0 + (x1 - x0) * h2(i * 31 + k, j, 61), z = z0 + (z1 - z0) * h2(i, j * 29 + k, 62), y = trackY(x, z), hh = 0.07 + 0.1 * h2(k, i, j + 3), a = proj(K, [x, y, z]), b = proj(K, [x + (h2(k, j, i) - 0.5) * 0.05, y + hh, z]); if (!a || !b || a[1] > 1950) continue; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 2.5) continue; add(k % 3 === 0 ? lt : dk, dp < 4 ? 3.2 : 2, `M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}`); }
  }
  for (const [key, d] of buckets) { const [col, w] = key.split("|"); s += `<path d="${d}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`; }
  // pebbles in the ruts (hard dots)
  let pb = ""; for (let k = 0; k < 90; k++) { const x = (k % 2 ? 1 : -1) * (0.55 + 0.2 * h2(k, 1, 9)), z = K.C[2] - 1 - 11 * h2(k, 2, 9), p = proj(K, [x, trackY(x, z) + 0.01, z]); if (p) pb += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(1.5 + 2 * h2(k, 3, 9))}"/>`; }
  return s + `<g fill="${dark(M.path.shade, 0.15)}">${pb}</g>`;
}
function fenceSvg(K, Ls, name, B) {
  const M = S.LIGHT[name].mat, rail = "#b6b2a6", post = "#9a9488", z0 = FENCE.z0, N = Math.round((FENCE.z1 - z0) / FENCE.step), sagSpan = 2;
  for (let i = 0; i <= N; i++) { const z = z0 + i * FENCE.step, y = trackY(FENCE.x, z); B.add([FENCE.x, y + 0.5, z], inked(S.boxL(K, Ls, [FENCE.x - 0.06, y - 0.02, z - 0.06], [FENCE.x + 0.06, y + 1.1, z + 0.06], post, 400 + i, { w: 2.2 })), 0); }
  for (let i = 0; i < N; i++) {
    const za = z0 + i * FENCE.step, zb = za + FENCE.step;
    for (const hy of [0.45, 0.85]) {
      const sag = i === sagSpan && hy === 0.85 ? -0.2 : 0, A = [FENCE.x + 0.07, trackY(FENCE.x, za) + hy, za], Bp = [FENCE.x + 0.07, trackY(FENCE.x, zb) + hy + sag, zb], mid = [FENCE.x + 0.07, (A[1] + Bp[1]) / 2 + (sag ? -0.12 : 0), (za + zb) / 2];
      let s = S.boxL ? "" : ""; s += mkRail(K, Ls, A, mid, rail, 500 + i * 3) + mkRail(K, Ls, mid, Bp, rail, 520 + i * 3);
      const lq = proj(K, vadd(A, vsub(Bp, A), 0.3)); if (lq && dep(K, A) < 25) { for (let l = 0; l < 3; l++) { const p = proj(K, vadd(A, vsub(Bp, A), 0.2 + 0.25 * l + 0.07 * h2(l, i, hy * 10))), rr = Math.max(2, 0.05 * K.f3 / dep(K, A)); if (p) s += `<ellipse cx="${n(p[0])}" cy="${n(p[1] - rr * 0.4)}" rx="${n(rr)}" ry="${n(rr * 0.45)}" fill="#c8b040" opacity="0.85"/>`; } }
      B.add(mid, inked(s), 0.2);
    }
  }
}
const mkRail = (K, Ls, A, B2, col, seed) => S.beam3(K, Ls, A, B2, 0.07, 0.07, col, seed, { w: 2 });
function milkStand(K, Ls, name, B) {
  const c = [2.4, 0, -4], gy = trackY(2.4, -4), top = 0.9;
  for (const [dx, dz] of [[-0.45, -0.35], [0.45, -0.35], [-0.45, 0.35], [0.45, 0.35]]) B.add([c[0] + dx, gy + 0.4, c[2] + dz], S.boxL(K, Ls, [c[0] + dx - 0.05, gy - 0.02, c[2] + dz - 0.05], [c[0] + dx + 0.05, gy + top, c[2] + dz + 0.05], "#8a6a48", 600, { w: 2 }), 0);
  B.add([c[0], gy + top, c[2]], S.boxL(K, Ls, [c[0] - 0.5, gy + top - 0.06, c[2] - 0.4], [c[0] + 0.5, gy + top, c[2] + 0.4], "#a88458", 610, { w: 2.4 }), 0.3);
  // the dented milk can with a dull ring of light, and a ladle hooked on its rim
  const b = [c[0] + 0.05, gy + top, c[2]], can = S.cylinder(K, Ls, b, 0.17, 0.56, "#a8aeb8", 620, {}), p0 = vadd(b, [0, 0.36, 0]);
  let ring = ""; { const pts = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU; pts.push([b[0] + 0.172 * cos(a), b[1] + 0.36, b[2] + 0.172 * sin(a)]); } ring = S.ink3(K, pts.filter((p) => vdot([p[0] - b[0], 0, p[2] - b[2]], vsub(K.C, b)) > 0), { w: 3, seed: 9, col: "#e8e4d8" }); }
  const dq = proj(K, [b[0] - 0.02, b[1] + 0.25, b[2] - 0.17]), dr = Math.max(3, 0.05 * K.f3 / dep(K, b)); let dent = dq ? `<ellipse cx="${n(dq[0])}" cy="${n(dq[1])}" rx="${n(dr)}" ry="${n(dr * 0.7)}" fill="${dark("#a8aeb8", 0.4)}" opacity="0.7"/>` : "";
  const l0 = proj(K, vadd(b, [0.17, 0.56, 0.0])), l1 = proj(K, vadd(b, [0.3, 0.2, -0.04])), l2 = proj(K, vadd(b, [0.34, 0.12, -0.04])); let ladle = ""; if (l0 && l1 && l2) ladle = `<path d="M${n(l0[0])},${n(l0[1])}L${n(l1[0])},${n(l1[1])}" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${n(l0[0])},${n(l0[1])}L${n(l1[0])},${n(l1[1])}" stroke="#b8b4a8" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="${n(l2[0])}" cy="${n(l2[1])}" rx="${n(dr * 0.8)}" ry="${n(dr * 0.6)}" fill="#b8b4a8" stroke="${INK}" stroke-width="2"/>`;
  B.add(b, can + ring + dent + ladle, 0.4);
}
function boulder(K, Ls, name, B) {
  const c = [-1.8, trackY(-1.8, 2.5), 2.5], r = 0.6, NU = 10, NV = 6;
  const F = (i, j) => { const th = i / NU * TAU, ph = j / NV * PI / 2, k = 1 + 0.1 * sin(th * 3 + 1) + 0.06 * sin(th * 5 + j); return [c[0] + r * 1.1 * k * cos(ph) * cos(th), c[1] - 0.05 + r * 0.85 * sin(ph), c[2] + r * k * cos(ph) * sin(th)]; };
  B.add(vadd(c, [0, 0.3, 0]), inked(S.mesh3(K, Ls, NU, NV, F, (i, j) => mix("#8a8a90", "#6a6a74", 0.4 * h2(i, j, 4)), { outline: false }).svg), 0);
}
export function trackInto(K, t, o = {}, B) {
  ID = 0; const name = "GOLD", Ls = S.lights(name), M = S.LIGHT[name].mat; let shd = [];
  let s = S.sky(K, name, t);
  // the forest wall far down the track (dark crowns over dark trunks) so the ground never ends on bare sky
  { const q = P3(K, [[-70, -3, -52], [70, -3, -52], [70, 26, -52], [-70, 26, -52]]); if (q) s += `<path d="${pth(q)}Z" fill="${S.hazeCol(name, dark(M.pine.shade, 0.2), 52)}"/>`; }
  s += groundTrack(K, Ls, name, t);
  const sh0 = s.length; void sh0;
  for (const tr of TREES) { const sv = treeAt(K, Ls, name, t, tr, shd); if (sv) B.add([tr.x, trackY(tr.x, tr.z) + 1, tr.z], inked(sv), 0); }
  fenceSvg(K, Ls, name, B); milkStand(K, Ls, name, B); boulder(K, Ls, name, B);
  // hard trunk shadows lie as stripes across the ruts (one flat opacity group)
  const sd = shd.filter(Boolean).join(""); s += shadowG(name, sd);
  // shaft pools on the ground + the shafts themselves (drawn in the bin by depth)
  const SH_ = [[-1.2, -9], [1.2, -5.5], [-3.6, -2.5], [3.4, -13], [0.2, -18]];
  if (o.shafts !== false) for (let i = 0; i < SH_.length; i++) { const [x, z] = SH_[i], g = [x, trackY(x, z), z]; s += pool(K, [x, z], 0.55, trackY, "#fff0c0", 0.3); B.add(g, shaft(K, name, [x, g[1] + 1.6 + 0.5 * h2(i, 1, 2), z], 0.9, 9, "#fff0c0", 0.22, t, i + 1, { beam: true }), 0.5); }
  if (o.mist !== false) S.mist(K, name, t, [{ z: -26, y0: 0, y1: 4, x0: -40, x1: 40, kind: "mid", seed: 3 }, { z: -9, y0: 0, y1: 0.5, x0: -30, x1: 30, kind: "low", seed: 5 }], B);
  // the bikes
  if (o.riders !== false || o.bikes !== false) bikesTrack(K, Ls, name, t, o, B);
  return s;
}
// the hand exactly as drawFigure draws it (scenes/bodom-hk-cast-sheet.mjs drawnHand): wrist, angle, scale for heldProp
function drawnHandC(ch, pose, at, S2) {
  const { J, Jp, P, Y } = KIT.joints(ch, pose, at), h = pose.hands[S2], w = Jp["wrist" + S2], A = (a, b2) => Math.atan2(b2[0] - a[0], -(b2[1] - a[1])) * 180 / PI;
  const ang = h.ang ?? (h.dir ? A(w, KIT.project(KIT.add(J["wrist" + S2], h.dir), at, Y, J.pelvis)) : A(Jp["elbow" + S2], w));
  return { wrist: { x: w[0], y: w[1] }, ang, scale: P.hand * at.k / 280, pose: h.pose ?? "open" };
}
// ---- HK people on a bike (shot 7): kit ride + pillion, drawn as a card at the seat's depth; every bike point is projected with the real camera, so seat, pegs and bar ends are where the 3D bike is
const HHM = { nils: 1.78 / 7.77, maila: 1.62 / 7.28, seppo: 1.74 / 7.77, anja: 1.64 / 7.28 };   // metres per body unit (hh) of each person
const BIKE_WHO = { A: ["nils", "maila"], B: ["seppo", "anja"] };
const GOLD_PEOPLE = "dusk";
function hkRiders(K, name, t, bi, w, x, z, gy) {
  const [rid, pid] = BIKE_WHO[w], hh = HHM[rid], Kg = mkCam([K.C[0], K.C[1] - gy, K.C[2]], [K.C[0] + K.f[0], K.C[1] - gy + K.f[1], K.C[2] + K.f[2]], K.f3);
  const bp = PR.bikePoints(w, { x, z, yaw: 0 }), S0 = bp.seat, q0 = proj(Kg, [S0[0], 0, S0[2]]), none = { pillion: "", rider: "", shadow: "" };
  if (!q0 || [bp.barL, bp.barR, bp.pegL, bp.pegR, bp.pegPL, bp.pegPR, bp.pillion].some((p) => !proj(Kg, p) || dep(Kg, p) < 0.4)) return none;   // a bike passing the lens: the riders leave with it
  const k = hh * K.f3 / dep(Kg, S0), at = { x: q0[0], y: q0[1], k, yaw: 0, dz: 0 };
  const fg = (p) => { const q = proj(Kg, p); return [(q[0] - at.x) / k, (at.y - q[1]) / k, (p[2] - S0[2]) / hh]; };
  const side = (a, b) => (proj(Kg, a)[0] >= proj(Kg, b)[0] ? [fg(a), fg(b)] : [fg(b), fg(a)]);   // [screen right = the figure's L, screen left = R]
  const [barL, barR] = side(bp.barL, bp.barR), [pegL, pegR] = side(bp.pegL, bp.pegR), [pPL, pPR] = side(bp.pegPL, bp.pegPR);
  const mid = (a, b) => [(abs(a[0]) + abs(b[0])) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], pillion = fg(bp.pillion), seat = fg(S0);
  const bk = { seat, peg: mid(pegL, pegR), bar: mid(barL, barR), pillion, pegP: mid(pPL, pPR), wheel: { r: 1.4, front: 4, rear: -4 } };
  const amp = 0.03 / hh, bump = (x2) => sin(TAU * 3 * (x2 + bi * 0.1)), o = { bike: bk, bump, amp, at, blinks: [0.6 + 0.3 * bi, 1.9 + 0.2 * bi] };
  const Pr = TSETS[rid], Pp = TSETS[pid], P = KIT.propOf(Pr);
  const R = KIT.ride(t, o, Pr), s = R.ride.dy;
  for (const [S, bar, peg] of [["L", barL, pegL], ["R", barR, pegR]]) {   // the true side-by-side points (the kit's bike is mirror symmetric; perspective is not)
    const G = [bar[0], bar[1] + s, bar[2]], h = R.hands[S], T = KIT.joints({ prop: Pr }, R, at).J, sh = S === "L" ? T.shoulderL : T.shoulderR;
    h.dir = KIT.unit(KIT.sub(G, sh)); h.at = KIT.gripWrist(P, G, h.dir, at, 0);
    R.feet[S].ball = [peg[0], peg[1] + s, peg[2]];
  }
  const Q = KIT.pillion(t, { ...o, rider: R, riderProp: Pr, riderOwner: rid, far: "L" }, Pp);
  if (t > 0.9 && t < 1.9 && pid === "maila") Q.expr = "laugh";
  if (t > 1.6 && t < 1.9 && rid === "seppo") R.expr = "laugh";
  const shadeSide = -sunSide(K, name), draw = (id, pose, owner) => drawTeen(id, pose, { ...at, owner }, { light: GOLD_PEOPLE, shadeSide, helmet: id === "nils", kerchief: id === "anja" });
  const sh = S.LIGHT[name].shadow, gp = (p, h) => cardShadow(K, name, [p[0], gy, p[2]], h, gy);
  const shd = sh ? `<g fill="${sh.col}" opacity="${sh.op}"><path d="${[gp(S0, 1.5), gp(bp.pillion, 1.45)].filter(Boolean).join("") || "M0,0"}"/></g>` : "";
  return { pillion: draw(pid, Q, `${pid}.ride`), rider: draw(rid, R, `${rid}.ride`), shadow: shd };
}
function bikesTrack(K, Ls, name, t, o, B) {
  const specs = [{ w: "A", x: 1.5, z: o.bikeA?.z ?? (-2.5 + 3.9 * t), who: ["Nils", "Maila"] }, { w: "B", x: 0.75, z: o.bikeB?.z ?? (-2.5 + 3.9 * t - 3.2), who: ["Seppo", "Anja"] }];
  specs.forEach(({ w, x, z }, bi) => {
    const bump = 0.03 * sin(TAU * 3 * (t + bi * 0.1)), gy = trackY(x, z), bodyBump = 0.03 * sin(TAU * 3 * (t + bi * 0.1 - 2 / 30)), shiftY = gy + bump;
    const Ks = mkCam([K.C[0], K.C[1] - shiftY, K.C[2]], [K.C[0] + K.f[0], K.C[1] - shiftY + K.f[1], K.C[2] + K.f[2]], K.f3);
    const r = PR.bike(K === Ks ? K : Ks, name, w, { x, z, yaw: 0, key: "in", t }); B.put(r.z, inked(bikeTint(r.svg, w))); B.put(r.z + 3, "");
    shadowBike.push(r.shadow);
    if (o.riders !== false) {
      const hk = hkRiders(K, name, t, bi, w, x, z, gy), a = hk.pillion, b2 = hk.rider;
      B.put(r.z - 0.2, a); B.put(r.z - 0.4, b2); shadowBike.push(hk.shadow);
    }
    // dust puffs 0.4 m / 0.4 s behind the rear wheel
    let d = ""; for (let k = 0; k < 3; k++) { const ph = ((t / 0.4) + k / 3 + bi * 0.37) % 1, p = [x + 0.12 * (k - 1), gy + 0.12 + 0.15 * ph, z - 1.25 - 0.7 * ph], q = proj(K, p), rr = (0.12 + 0.2 * ph) * K.f3 / dep(K, p); if (q) d += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(rr)}" ry="${n(rr * 0.8)}" fill="#e8c898" stroke="${dark("#e8c898", 0.35)}" stroke-width="2" opacity="${n(0.7 * (1 - ph))}"/>`; }
    B.add([x, gy, z - 1.4], d, 0);
  });
}
let shadowBike = [];

// ================================================================ S4 REED SPIT (DAWN), unrotated plan turned by spitRot
const SX = 2.5, spitW = (z) => (z < 66.8 ? 1.1 * Math.sqrt(Math.max(0, (z - 65.6) / 1.2)) : 1.1 + 0.075 * (z - 66.8));
const SU = [-1.0, -0.88, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 0.88, 1.0];
const SZN = [65.6, 66, 66.4, 66.8, 67.6, 68.4, 69.2, 70, 71, 72, 73.5, 75, 77, 80, 84, 89, 95, 102, 109, 116];
const spitH = (u) => { const a = abs(u); return a <= 0.75 ? 0.05 : a <= 0.88 ? lerp(0.05, 0.0, (a - 0.75) / 0.13) : lerp(0.0, -0.22, (a - 0.88) / 0.12); };
const HUM = { c: [2.0, 68.5], r: 1.4, h: 0.35 };
const humpY = (x, z) => { const rho = Math.hypot((x - HUM.c[0]) / (HUM.r * 1.15), (z - HUM.c[1]) / HUM.r); return rho >= 1 ? 0.05 : 0.05 + HUM.h * (1 - rho * rho) ** 0.9; };
const spitLocal = (u, z) => [SX + u * spitW(z), spitH(u), z];
function spitSvg(K, Ls, name, t, o, B) {
  const M = S.LIGHT[name].mat, nu = SU.length - 1, nv = SZN.length - 1, RT = spitRot;
  const colAt = (i, j) => { const z = (SZN[j] + SZN[j + 1]) / 2, ua = abs((SU[i] + SU[i + 1]) / 2), p = RT(spitLocal(0, z)), dd = dep(K, p); const base = ua >= 0.75 ? "#4a4038" : mix(mix(M.grass.lit, M.grass.shade, 0.1 + 0.35 * h2(i, j, 5)), PLATE_GROUND, 0.6); return S.hazeCol(name, base, dd); };
  let s = inked(S.mesh3(K, Ls, nu, nv, (i, j) => RT(spitLocal(SU[i], SZN[j])), colAt, { outline: false }).svg);
  // sedge ticks near the lens
  const bk = new Map(), add = (c, w, d) => { const k = c + "|" + w; bk.set(k, (bk.get(k) || "") + d); }, lt = S.tone(Ls, mix(M.grass.lit, S.LIGHT[name].hot, 0.12), [0, 0, 0], [0, 1, 0]), dk = S.tone(Ls, mix(M.grass.shade, "#3c3a14", 0.55), [0, 0, 0], [0, 1, 0]);
  for (let k = 0; k < 760; k++) { const z = 66.3 + 9 * h2(k, 1, 77) ** 1.3, u = (h2(k, 2, 77) - 0.5) * 1.5, p0 = spitLocal(u, z); if (z < 66.8 && abs(u) * spitW(z) > spitW(z) * 0.7) continue; const hh = 0.1 + 0.16 * h2(k, 3, 77), lean = (h2(k, 4, 77) - 0.5) * 0.12, a = proj(K, RT(p0)), b = proj(K, RT([p0[0] + lean, p0[1] + hh, p0[2] + lean * 0.4])); if (!a || !b || dep(K, RT(p0)) > 14) continue; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 2.5) continue; add(k % 3 ? dk : lt, dep(K, RT(p0)) < 5 ? 3.2 : 2.2, `M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}`); }
  for (const [key, d] of bk) { const [c, w] = key.split("|"); s += `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`; }
  // the hummock: lofted mound r 1.4, h 0.35, a wet dark side toward the tip (local -z)
  const NA = 18, NR = 5, Fh = (i, j) => { const a = i / NA * TAU, rho = j / NR, rr = HUM.r * rho * (1 + 0.06 * sin(a * 3 + 1)); return RT([HUM.c[0] + rr * cos(a) * 1.15, 0.05 + HUM.h * (1 - rho * rho) ** 0.9 + 0.012 * sin(a * 5 + j), HUM.c[1] + rr * sin(a)]); };
  const hum = S.mesh3(K, Ls, NA, NR, Fh, (i, j) => { const a = (i + 0.5) / NA * TAU, wet = sin(a) < -0.35 && j >= 2; return S.hazeCol(name, wet ? "#2a3a40" : mix(mix(M.grass.lit, "#6a7a58", 0.3 + 0.3 * h2(i, j, 8)), PLATE_GROUND, 0.5), 4); }, { outline: false });
  B.add(RT([HUM.c[0], 0.2, HUM.c[1]]), inked(hum.svg), 0);
  // sedge on the hummock
  { let tk = ""; for (let k = 0; k < 150; k++) { const a = h2(k, 1, 31) * TAU, rho = Math.sqrt(h2(k, 2, 31)), p = [HUM.c[0] + HUM.r * rho * cos(a) * 1.1, 0.05 + HUM.h * (1 - rho * rho) ** 0.9, HUM.c[1] + HUM.r * rho * sin(a)], hh = 0.12 + 0.12 * h2(k, 3, 31), p0 = proj(K, RT(p)), p1 = proj(K, RT([p[0] + (h2(k, 4, 31) - 0.5) * 0.12, p[1] + hh, p[2]])); if (p0 && p1) tk += `M${n(p0[0])},${n(p0[1])}L${n(p1[0])},${n(p1[1])}`; }
    B.add(RT([HUM.c[0], 0.5, HUM.c[1]]), `<path d="${tk}" stroke="${S.tone(Ls, mix(M.grass.lit, "#8a9a60", 0.4), [0, 0, 0], [0, 1, 0])}" stroke-width="2.2" stroke-linecap="round" fill="none"/>`, -0.3); }
  return s;
}
// water details: lapping line, duckweed, lily pads, hummock lap
function spitWater(K, name, t) {
  const RT = spitRot, Wy = -0.25; let s = "";
  // lapping line along both mud edges near the tip (a lighter wavy dash that pulses every 1.2 s)
  const pulse = 0.5 + 0.5 * sin(TAU * t / 1.2);
  for (const sd of [-1, 1]) { const pts = []; for (let z = 66.2; z <= 80; z += 0.7) { const w = spitW(z) * 1.06; pts.push(RT([SX + sd * w, Wy + 0.01, z])); } s += S.ink3(K, pts.filter((p) => dep(K, p) > 0.3), { w: 2.4, seed: sd + 5, col: "#c8d8ec" }).replace(/<path /g, `<path opacity="${n(0.4 + 0.4 * pulse)}" `); }
  { const pts = []; for (let a = 0; a < 18; a++) { const th = a / 17 * PI * 1.0 + PI * 1.0; pts.push(RT([HUM.c[0] + 1.5 * cos(th) * 1.15, 0.045, HUM.c[1] + 1.5 * sin(th)])); } s += S.ink3(K, pts, { w: 2, seed: 3, col: "#dce8f4" }).replace(/<path /g, `<path opacity="${n(0.3 + 0.5 * pulse)}" `); }
  // duckweed + 3 lily pads off the tip
  let dw = ""; for (let k = 0; k < 60; k++) { const p = RT([SX + (h2(k, 1, 4) - 0.5) * 5, Wy + 0.008, 62.5 + 4 * h2(k, 2, 4)]), q = proj(K, p); if (q && dep(K, p) < 30) dw += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(clamp(0.03 * K.f3 / dep(K, p), 1.5, 5))}"/>`; }
  s += `<g fill="#6a9a4a" opacity="0.8">${dw}</g>`;
  for (const [x, z, r0] of [[0.6, 64.2, 0.24], [4.0, 64.8, 0.2], [3.4, 62.6, 0.26]]) { const pts = []; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; if (i === 0) continue; pts.push(RT([x + r0 * cos(a), Wy + 0.01, z + r0 * sin(a)])); } pts.push(RT([x, Wy + 0.01, z])); const q = P3(K, pts); if (q) s += `<path d="${pth(q)}Z" fill="#4e7a52" stroke="${INK}" stroke-width="2"/>`; }
  return s;
}
function spitReeds(K, Ls, name, t, B) {
  const M = S.LIGHT[name].mat, RT = spitRot, dry = M.reeds.lit, grn = M.reeds.shade, list = [];
  for (const sd of [-1, 1]) for (let z = 66.7; z < 112; z += (z < 80 ? 0.55 : 1.6)) list.push([sd, z, 0]);
  for (const x of [0.95, 4.05, 0.5, 4.5]) list.push([0, 65.9 + 0.5 * h2(x * 10, 1, 2), x]);   // tip clumps (outside the binocular gap x 1.4..2.6)
  list.forEach(([sd, z, tx], idx) => {
    const lz = tx ? z : z, w = spitW(lz) * 1.02, lx = tx || SX + sd * (w + 0.1 * h2(idx, 1, 3)), p0 = RT([lx, -0.2, lz]), dpt = dep(K, p0); if (dpt < 0.3 || dpt > 130) return;
    if (!tx && lz > 100 && lz < 120) { /* base of the spit near the far shore: keep */ }
    const sx = 540 + K.f3 * toCam(K, p0)[0] / dpt, m = 3 * K.f3 / dpt + 60; if (sx < -m || sx > 1080 + m) return;
    const rd = rng(idx * 37 + 11), nS = 5 + Math.floor(rd() * 4.99), ph = rd() * TAU, sway = 4 * DEG * sin(TAU * 0.4 * t + ph); let g = "", sg = "";
    const col = (c) => S.tone(Ls, S.hazeCol(name, c, dpt), p0, null), cd = col(dry), cg = col(grn), wpx = clamp(0.008 * K.f3 / dpt, 1.2, 6);
    for (let i = 0; i < nS + 3; i++) {
      const green = i >= nS, h = green ? 0.6 + 0.3 * rd() : 1.6 + 0.6 * rd(), lean = (rd() - 0.5) * 16 * DEG + sway * (green ? 0.6 : 1), bx = lx + (rd() - 0.5) * 0.22, bz = lz + (rd() - 0.5) * 0.22, brk = !green && i === 2 && idx % 9 === 0;
      const b = [bx, -0.2, bz], top = [bx + h * sin(lean), -0.2 + h * cos(lean), bz], tip = brk ? [top[0] + 0.1, -0.2 + h * 0.62, bz] : top, mid = lerp3(b, tip, 0.55), pb = proj(K, RT(b)), pm = proj(K, RT(mid)), pt = proj(K, RT(tip)); if (!pb || !pm || !pt) continue;
      const d = `M${n(pb[0])},${n(pb[1])}Q${n(pm[0] + (pt[0] - pb[0]) * 0.1)},${n(pm[1])} ${n(pt[0])},${n(pt[1])}`;
      if (dpt < 7) g += `<path d="${d}" fill="none" stroke="${dark(green ? cg : cd, 0.5)}" stroke-width="${n(wpx + 2.4)}" stroke-linecap="round"/>`;
      sg += `<path d="${d}" fill="none" stroke="${green ? cg : cd}" stroke-width="${n(wpx)}" stroke-linecap="round"/>`;
      if (!green) { const dv = [pt[0] - pm[0], pt[1] - pm[1]], dl = Math.hypot(...dv) || 1, ux = dv[0] / dl, uy = dv[1] / dl, L = 0.3 * K.f3 / dpt, Wd = clamp(0.045 * K.f3 / dpt, 3, 22), bx0 = pt[0] - ux * L, by0 = pt[1] - uy * L;
        sg += `<path d="M${n(bx0)},${n(by0)}Q${n(bx0 + ux * L * 0.5 - uy * Wd)},${n(by0 + uy * L * 0.5 + ux * Wd)} ${n(pt[0] + ux * L * 0.08)},${n(pt[1] + uy * L * 0.08)}Q${n(bx0 + ux * L * 0.5 + uy * Wd)},${n(by0 + uy * L * 0.5 - ux * Wd)} ${n(bx0)},${n(by0)}Z" fill="${mix(cd, "#ffffff", 0.18)}" stroke="${dark(cd, 0.5)}" stroke-width="1.8" stroke-linejoin="round"/>`;
        if (L > 14) for (let f = 0; f < 3; f++) { const fu = 0.25 + 0.25 * f, fx = bx0 + ux * L * fu, fy = by0 + uy * L * fu, sg2 = f % 2 ? 1 : -1; sg += `<path d="M${n(fx)},${n(fy)}l${n(-uy * Wd * 1.1 * sg2 + ux * 6)},${n(ux * Wd * 1.1 * sg2 + uy * 6)}" stroke="${dark(cd, 0.35)}" stroke-width="1.4" stroke-linecap="round"/>`; } }
    }
    B.put(dpt, g + sg);
  });
}
// the two boys, prone, heads -z (grey boxes; the people lib replaces them)
function boysSvg(K, Ls, name, t, o, B) {
  const RT = spitRot, pose = o.pose || {}, up = pose.up ?? 0, tf = (p) => RT(p), yaw = 0;
  const mk = (cx, col, who) => {
    const hy = lerp(0.12, 0.34, up), pt = who === 2 ? (pose.point ?? 0) : 0, G = "#8f929e", Gd = "#7a7d8a";
    let s = ""; const z0 = 67.55;
    const part = (c, sx, sy, sz, cc, sd, y0 = 0, rot = 0) => solid(K, Ls, name, boxCorners([c[0], humpY(c[0], c[2]) - 0.03 + c[1] + y0, c[2]], sx, sy, sz, yaw + rot, tf), cc, sd);
    const parts = [];
    parts.push([dep(K, tf([cx, 0.1, z0 + 1.6])), part([cx - 0.09, 0.0, z0 + 1.65], 0.15, 0.13, 0.7, Gd, 1)], [dep(K, tf([cx, 0.1, z0 + 1.6])) - 0.01, part([cx + 0.09, 0.0, z0 + 1.65], 0.15, 0.13, 0.7, Gd, 2)]);   // legs (soles toward +z)
    parts.push([dep(K, tf([cx, 0.1, z0 + 0.9])), part([cx, 0.0, z0 + 0.95], 0.4, 0.22, 0.6, col, 3)]);   // torso
    parts.push([dep(K, tf([cx, 0.1, z0 + 0.3])), part([cx, 0.0, z0 + 0.4], 0.21, 0.22, 0.22, G, 4, hy - 0.11)]);   // head (raised by up)
    // forearms forward (elbows under the chest); BOY 2's right arm points when pose.point
    parts.push([dep(K, tf([cx, 0.1, z0])) + 0.1, part([cx - 0.14, 0, z0 + 0.38], 0.09, 0.09, 0.45, G, 5, hy * 0.2)]);
    parts.push([dep(K, tf([cx, 0.1, z0])) + 0.1, pt > 0 ? part([cx + 0.2, hy * 0.5 + 0.1, z0 + 0.3 - 0.2 * pt], 0.09, 0.09, 0.55, G, 6, 0, 0) : part([cx + 0.14, 0, z0 + 0.38], 0.09, 0.09, 0.45, G, 6, hy * 0.2)]);
    for (const [d, sv] of parts) s += `<g>${sv}</g>`, void d;
    return parts.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join("");
  };
  if (!o.hk) { B.add(RT([1.7, 0.2, 68.5]), mk(1.7, "#8a8d9c", 1), -0.8); B.add(RT([2.3, 0.2, 68.5]), mk(2.3, "#9a9ca6", 2), -0.8); }
  // satchel by their knees (canvas, a flap, a strap loop)
  B.add(RT([2.75, 0.1, 69.2]), solid(K, Ls, name, boxCorners([2.8, 0.05, 69.3], 0.3, 0.2, 0.14, 10, tf), "#8a7a50", 9) + solid(K, Ls, name, boxCorners([2.8, 0.2, 69.3], 0.3, 0.03, 0.16, 10, tf), "#76683f", 10), 0);
  // binoculars (BOY 1 holds them; swings to the point at 3.8-4.3 s in 32)
  if (o.bino !== false) { const sw = pose.swing ?? 0, p = RT([lerp(1.7, 1.45, sw), hyBino(up), 67.12]), r = PR.binoculars(K, name, p, { yaw: 180 + SPIT_ROT + 22 * sw, pitch: lerp(0, 6, up) * 0, glint: o.glint ?? 0, knot: true }); B.put(r.z, r.svg); if (r.shadow) shadowBino.push(r.shadow); glintPt = (o.glint ?? 0) > 0 && r.pts ? { p: r.pts.rimGlint, g: o.glint } : null;
    if (o.hk) hkBoys32(K, name, t, p, sw, pose, B); }
}

// ---- HK boys (shots 32, 34): kit lieProne cards. 32: seen from behind (yaw 180, dz from the camera's rise), BOY 1's hands anchored on the 3D binoculars (so the glint and the swing stay), BOY 2 a step to the +x side, his L arm points at 3.3-3.7.
const BOYH = { boy1: 1.45 / 6.4, boy2: 1.45 / 6.4 * 0.93 };
const boyLight = (K, name) => ({ light: "dawnOut", shadeSide: -sunSide(K, name) });
function hkBoys32(K, name, t, pBino, sw, pose, B) {
  const RT = spitRot, hb = hyBino(0), cam = K.C, dz = (w) => clamp(1.6 * sin(Math.atan2(cam[1] - w[1] - 0.15, Math.hypot(cam[0] - w[0], cam[2] - w[2]))) + 0.3, 0.45, 0.95)   // staged: a lower look-down than the true angle so the prone bodies read as lying;
  const P = KIT.propOf("hkBoy"), pt = pose.point ?? 0;
  const p1 = KIT.lieProne(t, { blinks: [1.2, 3.1], look: -22 * sw }, "hkBoy"), c0 = p1.binoc.c;
  const p2 = KIT.lieProne(t, { noBinoc: true, blinks: [0.9, 2.6] }, "hkBoy");
  if (pt > 0) { const E = p2.hands.L.elbow, d = KIT.unit([0.7, 0.12, 1]), w0 = p2.hands.L.at, w1 = KIT.add(E, KIT.mul(d, P.fa)), u = pt; p2.hands.L = { ...p2.hands.L, at: [w0[0] + (w1[0] - w0[0]) * u, w0[1] + (w1[1] - w0[1]) * u, w0[2] + (w1[2] - w0[2]) * u], dir: KIT.unit([d[0] * u, 0.15 * u, 1]), pose: "open" }; }
  const card = (id, owner, pz, wAnchor, kp) => { const q = proj(K, wAnchor); if (!q) return ""; const k = BOYH[id] * K.f3 / dep(K, wAnchor), at = { x: 0, y: 0, k, yaw: 180, dz: dz(wAnchor), owner }, a = KIT.project(c0, at, 180);
    at.x = q[0] - a[0]; at.y = q[1] - a[1]; return HC.drawCast(id, pz, at, { face: "rest", ...boyLight(K, name) }); };
  const w1 = pBino, w2 = RT([2.3, hb, 67.12]);
  B.add(RT([2.3, 0.2, 68.5]), card("boy2", "boy2.lie", p2, w2), -0.8); B.add(RT([1.7, 0.2, 68.5]), card("boy1", "boy1.lie", p1, w1), -0.8);   // the hump is in the bin at its centre: the boys sort like the grey ones did
}

// 32 (Fable check 2 fix 4): the boys PRONE and ~420 px long: screen-space profile cards (yaw 90, heads to the right = toward the lake) anchored on the projected spit point of each boy, scaled by its depth, so they ride the real camera.
// BOY 1 (nearer, lower) holds the binoculars; BOY 2 lies a body-width behind and to the right. BOY 2's L arm points at 3.3-3.7 s, BOY 1's binoculars swing after it. Returns { svg, rim: the binoculars' front rim in px (the glint) }.
const SIDE_KK = 0.2;
function hkBoysSide(K, name, t, pose) {
  const A1 = proj(K, spitRot([1.9, 0.12, 68.3])), d1 = dep(K, spitRot([1.9, 0.12, 68.3])); if (!A1 || d1 < 0.4) return { svg: "", rim: null };
  const k1 = SIDE_KK * K.f3 / d1, sw = pose.swing ?? 0, pt = pose.point ?? 0, light = { light: "dawnOut", shadeSide: -1 };
  const p1 = KIT.lieProne(t, { blinks: [1.2, 3.1], look: -22 * sw }, "hkBoy"), p2 = KIT.lieProne(t, { noBinoc: true, blinks: [0.9, 2.6] }, "hkBoy"), P = KIT.propOf("hkBoy");
  if (pt > 0) { const E = p2.hands.L.elbow, d = KIT.unit([0.7, 0.12, 1]), w0 = p2.hands.L.at, w1 = KIT.add(E, KIT.mul(d, P.fa)); p2.hands.L = { ...p2.hands.L, at: [w0[0] + (w1[0] - w0[0]) * pt, w0[1] + (w1[1] - w0[1]) * pt, w0[2] + (w1[2] - w0[2]) * pt], dir: KIT.unit([d[0] * pt, 0.15 * pt, 1]), pose: "open" }; }
  const place = (id, owner, k, ax, ay, pz) => { const ch = HC.castMember(id, { owner, light: "dawnOut" }), at = { x: 0, y: 0, k, yaw: 90, dz: 0, owner }, pel = KIT.joints(ch, pz, at).Jp.pelvis; at.x = ax - pel[0]; at.y = ay - pel[1]; return { at, ch, svg: HC.drawCast(id, pz, at, { ...light, face: "rest" }) }; };
  const b2 = place("boy2", "boy2.lie", k1 * 0.93, A1[0] + 0.2 * k1 * 4.2, A1[1] - 0.62 * k1 * 2.0, p2), b1 = place("boy1", "boy1.lie", k1, A1[0], A1[1], p1);
  const B = p1.binoc, gp = KIT.project(B.grips.R, b1.at, 90), hp = heldProp({ id: "binoc32", hand: drawnHandC(b1.ch, p1, b1.at, "R"), by: ["boy1.lie.R", "boy1.lie.L"], grip: [0, 0], turn: false }), off = [hp.x - gp[0], hp.y - gp[1]];
  const gl = KIT.project(B.grips.L, b1.at, 90), dl = [gl[0] + off[0], gl[1] + off[1]]; logProp({ id: "binoc32.L", at: dl, grip: dl, heldBy: "boy1.lie.L" });
  const fr = KIT.project(KIT.add(B.grips.R, KIT.mul(B.F, 0.5 * B.len)), b1.at, 90), rim = [fr[0] + off[0], fr[1] + off[1]];
  return { svg: b2.svg + b1.svg + HC.binocSvg(B, b1.at, KIT.project, off), rim };
}

// 34: the two boys' faces in PROFILE at the bottom of the frame (DEP: ~260 px), screen-space cards (yaw 90) that ride the real camera's move (offset and scale of the real heads' projection since t = 0), so the arc up leaves them below the frame.
// BOY 1 right and higher (binoculars lowered 0-0.5 s, shock, no blink), BOY 2 lower left (pushes up 0-0.4 s, looks at BOY 1 0.9-1.2).
function hkBoys34(K, name, t) {
  const K0 = farCam("34", 0), Wr = spitRot([2.0, 0.2, 67.9]), q0 = proj(K0, Wr), qt = proj(K, Wr); if (!q0 || !qt) return "";
  const dx = qt[0] - q0[0], dy = qt[1] - q0[1], sc = (K.f3 / dep(K, Wr)) / (K0.f3 / dep(K0, Wr)); if (dy > 2600 || sc > 6) return "";
  const lk = clamp((t - 0.9) / 0.15) * (1 - clamp((t - 1.2) / 0.15)), light = { light: "dawnOut", shadeSide: -1 };
  const card = (id, owner, k0, hx, hy, pose, o2) => {
    const ch = HC.castMember(id, { owner, light: "dawnOut" }), at = { x: 0, y: 0, k: k0 * sc, yaw: 90, dz: 0, owner }, h0 = KIT.joints(ch, pose, at).Jp.head;
    at.x = hx + dx - h0[0]; at.y = hy + dy - h0[1]; return { at, ch, svg: HC.drawCast(id, pose, at, { ...light, ...o2 }) };
  };
  const p2 = KIT.lieProne(t, { noBinoc: true, pushAt: 0, look: -32 * lk, blinks: [0.5, 1.5] }, "hkBoy"), b2 = card("boy2", "boy2.lie", 121, 380, 1330, p2, { face: "rest" });
  const p1 = KIT.lieProne(t, { lowerAt: 0, blinks: [] }, "hkBoy"), b1 = card("boy1", "boy1.lie", 130, 740, 1090, p1, { face: "fear" });
  const B = p1.binoc, gp = KIT.project(B.grips.R, b1.at, 90), hp = heldProp({ id: "binoc34", hand: drawnHandC(b1.ch, p1, b1.at, "R"), by: ["boy1.lie.R", "boy1.lie.L"], grip: [0, 0], turn: false }), off = [hp.x - gp[0], hp.y - gp[1]];
  const gl = KIT.project(B.grips.L, b1.at, 90), dl = [gl[0] + off[0], gl[1] + off[1]]; logProp({ id: "binoc34.L", at: dl, grip: dl, heldBy: "boy1.lie.L" });
  return b1.svg + HC.binocSvg(B, b1.at, KIT.project, off) + b2.svg;
}

// 34: looking along the spit the far shore (world z 100) is the shore\'s stepped-card rows, which read as tower blocks at this height. Here: the same dark ridge line, with real pines (the shore lib\'s pineSvg, dark background rows) standing on it.
function farPines(K, Ls, name, t, B) {
  const M = S.LIGHT[name].mat, col = S.hazeCol(name, mix(M.pine.lit, M.pine.shade, 0.5), 100), top = [];
  for (let x = -250; x <= 250.01; x += 4) top.push([x, 1.8 + 1.3 * (0.5 + 0.5 * sin(x * 0.07 + 1)) + 0.9 * h2(Math.round(x), 4, 6), 100]);
  const q = P3(K, top.concat([[250, -0.25, 100], [-250, -0.25, 100]])); let s = q ? `<path d="${pth(q)}Z" fill="${col}"/>` : "";
  for (let r = 0; r < 2; r++) for (let x = -200; x <= 200; x += 3.4) {
    const px = x + 1.4 * (h2(x * 3, r, 9) - 0.5) + 1.7 * r, pz = 101 + 3 * r + h2(x * 5, r, 3), b = [px, 1.5, pz], d = dep(K, b); if (d < 5) continue;
    const sx = 540 + K.f3 * toCam(K, b)[0] / d; if (sx < -260 || sx > 1340) continue;
    B.add(b, SH.pineSvg(K, Ls, name, t, px, pz, 700 + Math.round(x * 2) + 91 * r, { full: false, dark: true, shadow: false }).svg, 0);
  }
  return s;
}
let glintPt = null;
const hyBino = (up) => humpY(1.7, 67.1) + lerp(0.1, 0.3, up), shadowBino = [];
// two grebes at (6, -0.25, 58): one dives at 2 s
function grebes(K, Ls, name, t, B, tShot) {
  const RT = spitRot; let s = "";
  [[6, 58, 1], [7.4, 58.8, -1]].forEach(([x, z, sd], i) => {
    const p = RT([x, -0.25, z]), dv = i === 0 ? clamp((tShot - 2) / 0.4) : 0, sink = dv * 0.3, q = proj(K, p), d = dep(K, p); if (!q || d < 1) return;
    const k = K.f3 / d, bw = 0.42 * k, bh = 0.18 * k * (1 - dv), cx = q[0], cy = q[1] + sink * k * 0.5;
    if (dv < 1) s += `<path d="M${n(cx - bw / 2)},${n(cy)}Q${n(cx)},${n(cy - bh * 1.3)} ${n(cx + bw / 2)},${n(cy)}Q${n(cx)},${n(cy + bh * 0.3)} ${n(cx - bw / 2)},${n(cy)}Z" fill="#6a6a78" stroke="${INK}" stroke-width="2"/><path d="M${n(cx - sd * bw * 0.4)},${n(cy - bh * 0.5)}l${n(-sd * 0.06 * k)},${n(-0.22 * k * (1 - dv))}" stroke="#2a2a34" stroke-width="${n(0.04 * k)}" stroke-linecap="round"/><circle cx="${n(cx - sd * bw * 0.45)}" cy="${n(cy - bh * 0.5 - 0.23 * k * (1 - dv))}" r="${n(0.04 * k)}" fill="#2a2a34"/>`;
    if (i === 0 && tShot > 2) { const a = clamp((tShot - 2) / 1.2); for (let r = 1; r <= 2; r++) { const rr = (0.2 + 0.5 * a * r) * k; s += `<ellipse cx="${n(cx)}" cy="${n(q[1])}" rx="${n(rr)}" ry="${n(rr * 0.22)}" fill="none" stroke="#b8d0e8" stroke-width="2" opacity="${n(0.7 * (1 - a))}"/>`; } }
  });
  B.add(RT([6, -0.25, 58]), s, 0);
}
export function spitInto(K, t, o = {}, B) {
  ID = 0; const name = "DAWN", Ls = S.lights(name, { lamp: 0 }); shadowBino.length = 0;
  const under = SH.shoreInto(K, t, { light: name, farBlur: false, plate: true, backdrop: !!o.backdrop, ...(o.farPines ? { farShore: false } : {}), ...(o.shore || {}) }, B), st = o.tent ?? "STANDING", tentO = { light: name };
  if (st === "FLAT") tentO.state = "FLAT"; else if (st === "SHAKE") { tentO.state = "STANDING"; tentO.amp = o.amp ?? 1; } else if (st === "COLLAPSE") tentO.tc = o.tc ?? 0; else tentO.state = "STANDING";
  let tentFx = "";
  if (st !== "NONE") {
    TN.resetTentIds(); B.add([0, 0.7, 0], TN.tent(K, t, tentO).svg, 0);
    // the tent's cast shadow on the shore ground + its reflection in the lake (mirrored about the water plane, dark, rippled)
    const hs = st === "FLAT" ? 0.08 : st === "COLLAPSE" ? 1 - 0.78 * easeIO((o.tc ?? 0) / 1.5) : 1, tv = (x, y, z) => [x, y * hs, z];
    const hull = [tv(-1.1, 1.45, 0), tv(1.1, 1.45, 0), tv(-1.1, 0.35, 1.15), tv(1.1, 0.35, 1.15), tv(-1.1, 0.35, -1.15), tv(1.1, 0.35, -1.15), [-1.1, 0, 1.15], [1.1, 0, 1.15], [-1.1, 0, -1.15], [1.1, 0, -1.15]];
    tentFx += shadowG(name, shadowOn(K, name, hull, () => 0));
    const WL = -0.25, mir = hull.map(([x, y, z]) => [x, 2 * WL - y, z]), hl = hullXZ(mir.map(([x, y, z]) => [x, y * 0 + (y + 2) * 0 + z]));   // z-extent only; the y of each point is kept below
    void hl; const q = P3(K, [[-1.1, 2 * WL - 1.45 * hs, 0], [1.1, 2 * WL - 1.45 * hs, 0], [1.1, 2 * WL - 0.35 * hs, 1.15], [-1.1, 2 * WL - 0.35 * hs, 1.15]]), q2 = P3(K, [[-1.1, 2 * WL, 1.15], [1.1, 2 * WL, 1.15], [1.1, 2 * WL - 1.45 * hs, 0], [-1.1, 2 * WL - 1.45 * hs, 0]]);
    if (q2) { let rp = ""; for (let k = 0; k < 7; k++) { const a = q2[0], b = q2[3], yy = lerp(a[1], b[1], k / 6) + 3 * sin(t * 2 + k), x0 = lerp(a[0], b[0], k / 6) - 8, x1 = lerp(q2[1][0], q2[2][0], k / 6) + 8; rp += `<path d="M${n(x0)},${n(yy)}L${n(x1)},${n(yy)}" stroke="#7f9ccc" stroke-width="4" opacity="0.7" stroke-dasharray="${40 + 17 * k} ${16 + 5 * k}"/>`; }
      tentFx += `<g opacity="0.6"><path d="${pth(q2)}Z" fill="#d6dcec" stroke="#8a9cc0" stroke-width="3"/></g>` + rp; }
  }
  const ground = spitSvg(K, Ls, name, t, o, B) + spitWater(K, name, t) + (o.farPines ? farPines(K, Ls, name, t, B) : "");
  spitReeds(K, Ls, name, t, B); grebes(K, Ls, name, t, B, o.tShot ?? t);
  if (o.boys !== false) boysSvg(K, Ls, name, t, o, B);
  return under + tentFx + ground + shadowBino.join("");
}

// ================================================================ S5 FOREST FLOOR (MORNING)
const FX = (() => { const a = []; for (let x = -40; x < -8; x += 4) a.push(x); for (let x = -8; x < -2; x += 1) a.push(x); a.push(-2, -1.6, -1.2); for (let x = -1.1; x < 1.15; x += 0.1) a.push(+x.toFixed(2)); a.push(1.2, 1.6, 2); for (let x = 3; x <= 8; x += 1) a.push(x); for (let x = 12; x <= 40; x += 4) a.push(x); return a; })();
const FZ = (() => { const a = []; for (let z = -40; z < -8; z += 4) a.push(z); for (let z = -8; z < -2; z += 1) a.push(z); a.push(-2, -1.6, -1.2); for (let z = -1.1; z < 1.15; z += 0.1) a.push(+z.toFixed(2)); a.push(1.2, 1.6, 2); for (let z = 3; z <= 8; z += 1) a.push(z); for (let z = 12; z <= 40; z += 4) a.push(z); return a; })();
const MAT = { x: 0.1, z: 0, y: 0.09 };
const floorY = (x, z) => { const f = sstep(0.55, 1.15, Math.hypot(x - MAT.x, z - MAT.z) * 0.9); return f * (0.045 * (0.5 + 0.5 * sin(x * 9.1 + 1.3) * sin(z * 7.7 + 0.4)) + 0.03 * sin(x * 17 + z * 13) + 0.025 * sin(x * 3.1 - z * 2.3)); };
const FLOGX = [-2.2, 1.8], FLOGZ = 1.0;
const FTREES = (() => { const a = [], r = rng(57); for (let i = 0; i < 46; i++) { const x = -34 + 46 * r(), z = -16 + 30 * r(); if (Math.hypot(x, z) < 1.8 || (x > -3 && x < 3 && abs(z - 1) < 0.9)) continue; a.push({ x, z, sd: i * 11 + 5 }); } return a; })();
function floorTree(K, Ls, name, t, tr, shd) {
  const M = S.LIGHT[name].mat, y0 = floorY(tr.x, tr.z), H = 17 + 3 * h2(tr.sd, 3, 7), d = dep(K, [tr.x, y0, tr.z]); if (d < 0 || !treeVisible(K, [tr.x, y0, tr.z], H, 3)) return "";
  const far = clamp((d - 6) / 40) * 0.45, SEG = 5, pts = [], rr = []; for (let k = 0; k <= SEG; k++) { const u = k / SEG; pts.push([tr.x + 0.05 * sin(u * 2 + tr.sd), y0 + u * H, tr.z + 0.04 * sin(u * 3 + tr.sd)]); rr.push(lerp(0.2, 0.07, u)); }
  let s = ""; for (let k = 0; k < SEG; k++) { const hh = pts[k][1] - y0, base = hh < 6 ? dark(M.bark.lit, far) : hh < 8 ? mix(dark(M.bark.lit, far), M.bark.shade, 0.5) : M.bark.shade; s += tube(K, Ls, name, pts[k], pts[k + 1], rr[k], rr[k + 1], base, tr.sd + k, { colAt: (a) => mix(base, "#000000", 0.05 * h2(k, a, tr.sd)), w: d < 20 ? 3 : 2 }); }
  if (d < 14) { let m = ""; const rd = rng(tr.sd * 13 + 5), cd = vnorm(vsub(K.C, [tr.x, 0, tr.z])); for (let i = 0; i < 26; i++) { const y = y0 + 0.2 + 5.6 * rd(), th = Math.atan2(cd[2], cd[0]) + (rd() - 0.5) * 2.4, da = 0.07 + 0.18 * rd(), r2 = lerp(0.2, 0.07, (y - y0) / H) * 1.01;
    const a = proj(K, [tr.x + r2 * cos(th - da), y, tr.z + r2 * sin(th - da)]), b = proj(K, [tr.x + r2 * cos(th), y, tr.z + r2 * sin(th)]), c = proj(K, [tr.x + r2 * cos(th + da), y, tr.z + r2 * sin(th + da)]); if (a && b && c) m += `M${n(a[0])},${n(a[1])}Q${n(b[0])},${n(b[1] - 1)} ${n(c[0])},${n(c[1])}`; }
    s += `<path d="${m}" fill="none" stroke="${dark(M.bark.lit, 0.5)}" stroke-width="3" stroke-linecap="round" opacity="0.85"/>`; }
  const cols = { lit: dark(M.pine.lit, far), shade: dark(M.pine.shade, far + 0.1) }; for (let i = 2; i >= 0; i--) { const u = i / 2, y = y0 + lerp(11.5, H - 1, u), c = [pts[Math.min(SEG, 4 + (i === 0 ? 0 : 1))][0], y, tr.z]; s += crown(K, name, c, lerp(5.2, 3, u), lerp(2.3, 1.5, u), cols, tr.sd * 10 + i, { bumps: 7 }); }
  shd.push(shadowOn(K, name, [[tr.x + 0.2, y0, tr.z], [tr.x - 0.2, y0, tr.z], [pts[SEG][0], pts[SEG][1], tr.z]], floorY));
  return s;
}
function floorGround(K, Ls, name, t) {
  const M = S.LIGHT[name].mat, nu = FX.length - 1, nv = FZ.length - 1, MOSS = mix("#6a8a3a", PLATE_GROUND, 0.55);
  const colAt = (i, j) => { const xc = (FX[i] + FX[i + 1]) / 2, zc = (FZ[j] + FZ[j + 1]) / 2, d = Math.hypot(xc - K.C[0], zc - K.C[2]), r = h2(i, j, 3); const base = r > 0.82 ? mix(MOSS, "#a8c060", 0.08) : r > 0.45 ? mix(MOSS, M.grass.shade, 0.08) : MOSS; return S.hazeCol(name, base, d); };
  let s = S.mesh3(K, Ls, nu, nv, (i, j) => [FX[i], floorY(FX[i], FZ[j]), FZ[j]], colAt, { outline: false }).svg;
  // star-tipped moss with dew near the lens: 3 rays on a tip, a dew bead with a dark rim, a glint on 1 in 12 (<= 2 pulses/s)
  let st = "", dw = "", gl = "", ge = 0; const rim = dark(MOSS, 0.55);
  for (let k = 0; k < 380; k++) { const a = h2(k, 1, 41) * TAU, rr = 1.3 * Math.sqrt(h2(k, 2, 41)), x = MAT.x + rr * cos(a) * 1.2 + (h2(k, 3, 41) - 0.5) * 0.4, z = rr * sin(a); if (abs(x - MAT.x) < 0.33 && abs(z) < 0.23) continue; const p = [x, floorY(x, z) + 0.01, z], dp = Math.hypot(p[0] - K.C[0], p[2] - K.C[2]); if (dp > 2.6) continue; const q = proj(K, p); if (!q) continue;
    const L = clamp(0.045 * K.f3 / dep(K, p), 3, 12); for (let r = 0; r < 3; r++) { const an = -PI / 2 + (r - 1) * 0.8; st += `M${n(q[0])},${n(q[1])}l${n(cos(an) * L)},${n(sin(an) * L)}`; }
    if (k % 3 === 0) { dw += `<circle cx="${n(q[0])}" cy="${n(q[1] - L)}" r="${n(clamp(0.011 * K.f3 / dep(K, p), 1.6, 3.4))}"/>`; if (k % 36 === 0 && ge < 4) { ge++; if (((t * 0.5 + h2(k, 4, 8)) % 1) < 0.14) gl += glint(q[0], q[1] - L, 9, "#ffffff"); } } }
  // the plates' grass hatch: short dark olive strokes in 3-stroke tufts across the ground near the lens
  { let hx = ""; for (let k = 0; k < 520; k++) { const x = K.C[0] - 7 + 14 * h2(k, 1, 91) + 4 * h2(k, 7, 91), z = K.C[2] - 6 + 12 * h2(k, 2, 91), p = [x, floorY(x, z), z], d = dep(K, p); if (d < 0.5 || d > 12 || (abs(x - MAT.x) < 0.4 && abs(z) < 0.3)) continue; const q = proj(K, p); if (!q || q[1] > 1960 || q[0] < -20 || q[0] > 1100) continue; const L = clamp(0.1 * K.f3 / d, 7, 34);
      for (let r = -1; r <= 1; r++) hx += `M${n(q[0])},${n(q[1])}l${n(r * L * 0.32)},${n(-L * (r === 0 ? 1 : 0.78))}`; }
    s += `<path d="${hx}" stroke="${S.hazeCol(name, "#4a4818", 6)}" stroke-width="3" stroke-linecap="round" fill="none"/>`; }
  s += `<path d="${st}" stroke="${S.tone(Ls, mix(MOSS, "#c8e090", 0.35), [0, 0, 0], [0, 1, 0])}" stroke-width="1.8" stroke-linecap="round" fill="none"/><g fill="${M.dew || "#e8f4ff"}" stroke="${rim}" stroke-width="1">${dw}</g>` + gl;
  return s;
}
function floorPlants(K, Ls, name, t, B) {
  const M = S.LIGHT[name].mat; let s = "";
  // blueberry sprigs 0.25 m with pink bells, lingonberry leaves
  for (let k = 0; k < 9; k++) { const x = -0.9 + 2.6 * h2(k, 1, 51), z = -0.9 + 1.2 * h2(k, 2, 51) + (k > 4 ? 1.1 : 0); if (abs(x - MAT.x) < 0.45 && abs(z) < 0.35) continue; const g = [x, floorY(x, z), z], d = dep(K, g); if (d < 0.35 || d > 9) continue;
    let sp = ""; const nb = 5, sw = 0.01 * sin(TAU * 0.4 * t + k);
    for (let b = 0; b < nb; b++) { const lean = (b - 2) * 0.12, tp = [g[0] + lean + sw, g[1] + 0.22 + 0.04 * h2(k, b, 52), g[2] + (h2(k, b, 53) - 0.5) * 0.08], p0 = proj(K, g), p1 = proj(K, tp); if (!p0 || !p1) continue;
      sp += `<path d="M${n(p0[0])},${n(p0[1])}L${n(p1[0])},${n(p1[1])}" stroke="#4a5a30" stroke-width="${n(clamp(0.006 * K.f3 / d, 1.4, 4))}" stroke-linecap="round"/>`;
      for (let l = 0; l < 3; l++) { const u = 0.3 + 0.25 * l, lp = vadd(g, vsub(tp, g), u), q = proj(K, vadd(lp, [0.025 * (l % 2 ? 1 : -1), 0, 0])); if (q) sp += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(clamp(0.03 * K.f3 / d, 2, 9))}" ry="${n(clamp(0.017 * K.f3 / d, 1.2, 5))}" fill="${S.tone(Ls, "#4e7a34", lp, [0, 1, 0])}" stroke="${dark("#4e7a34", 0.5)}" stroke-width="1.2"/>`; }
      const bq = proj(K, vadd(tp, [0, -0.02, 0])); if (bq && b % 2 === 0) { const br = clamp(0.014 * K.f3 / d, 2, 7); sp += `<path d="M${n(bq[0] - br)},${n(bq[1] - br * 0.6)}Q${n(bq[0])},${n(bq[1] + br * 1.4)} ${n(bq[0] + br)},${n(bq[1] - br * 0.6)}Z" fill="#e8a0b0" stroke="#8a4a60" stroke-width="1.4"/>`; } }
    B.add(g, sp, 0.1); }
  // fern tips nodding near the stump
  { let f = ""; const g0 = [1.1, floorY(1.1, -0.9), -0.9]; for (let k = 0; k < 6; k++) { const a = -0.6 + k * 0.5, nod = 0.04 * sin(TAU * 0.35 * t + k), pts = []; for (let u = 0; u <= 1.01; u += 0.25) pts.push([g0[0] + 0.36 * u * cos(a) * 0.9 + (k % 2 ? 0.05 : -0.05), g0[1] + 0.3 * Math.sin(u * 2.1) - 0.1 * u * u + nod * u, g0[2] + 0.36 * u * sin(a) * 0.9]); f += S.ink3(K, pts, { w: 4, seed: 70 + k, col: S.tone(Ls, "#4a7a30", g0, [0, 1, 0]) }); } B.add(g0, f, 0.1); }
  return s;
}
function logAndStump(K, Ls, name, B) {
  const M = S.LIGHT[name].mat, y = 0.22, z = FLOGZ, x0 = FLOGX[0], x1 = FLOGX[1];
  for (let k = 0; k < 4; k++) { const xa = lerp(x0, x1, k / 4), xb = lerp(x0, x1, (k + 1) / 4); B.add([(xa + xb) / 2, y, z], inked(tube(K, Ls, name, [xa, y, z + 0.02 * k], [xb, y, z + 0.02 * (k + 1)], 0.22, 0.22 - 0.01 * k, "#7a6a58", 80 + k, { N: 10, w: 3 })), 0); }
  // bracket fungus shelves on the camera side of the log
  let f = ""; for (let k = 0; k < 4; k++) { const x = -0.6 + 0.42 * k + 0.1 * h2(k, 1, 90), p = [x, y + 0.05 + 0.06 * h2(k, 2, 90), z - 0.2], q = proj(K, p), d = dep(K, p); if (!q) continue; const w = clamp(0.1 * K.f3 / d, 5, 80), hh = w * 0.35, cc = S.tone(Ls, "#c8a878", p, [0, 0, -1]); f += `<path d="M${n(q[0] - w)},${n(q[1])}Q${n(q[0])},${n(q[1] - hh * 1.4)} ${n(q[0] + w)},${n(q[1])}Q${n(q[0])},${n(q[1] + hh * 0.5)} ${n(q[0] - w)},${n(q[1])}Z" fill="${cc}" stroke="${INK}" stroke-width="2"/><path d="M${n(q[0] - w * 0.8)},${n(q[1] - hh * 0.3)}Q${n(q[0])},${n(q[1] - hh * 0.9)} ${n(q[0] + w * 0.8)},${n(q[1] - hh * 0.3)}" fill="none" stroke="${dark(cc, 0.4)}" stroke-width="1.6"/>`; }
  B.add([0, y, z - 0.2], f, -0.1);
  // the rotten stump r 0.3 at (1.4, -0.6)
  B.add([1.4, 0.2, -0.6], inked(S.cylinder(K, Ls, [1.4, floorY(1.4, -0.6), -0.6], 0.3, 0.42, "#6a5a48", 85, {})), 0);
}
// the web + twigs in the shaft
function spiderWeb(K, t) {
  const A = [-0.55, 0.62, 0.9], Bp = [-0.1, 0.72, 0.95], c = [(A[0] + Bp[0]) / 2, 0.52, 0.93], qa = proj(K, A), qb = proj(K, Bp), qc = proj(K, c); if (!qa || !qb || !qc) return "";
  const d = dep(K, c), R = 0.17 * K.f3 / d; let s = `<path d="M${n(qa[0] - 20)},${n(qa[1] - 30)}L${n(qa[0])},${n(qa[1])}M${n(qb[0] + 20)},${n(qb[1] - 20)}L${n(qb[0])},${n(qb[1])}" stroke="#4a3a28" stroke-width="3" fill="none" stroke-linecap="round"/>`; let sp = "";
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; sp += `M${n(qc[0])},${n(qc[1])}L${n(qc[0] + cos(a) * R)},${n(qc[1] + sin(a) * R)}`; }
  for (let r = 1; r <= 4; r++) { let pth2 = ""; for (let i = 0; i <= 9; i++) { const a = i / 9 * TAU, rr = R * r / 4 * (1 + 0.03 * sin(i * 2)); pth2 += `${i ? "L" : "M"}${n(qc[0] + cos(a) * rr)},${n(qc[1] + sin(a) * rr)}`; } sp += pth2; }
  return s + `<path d="${sp}" stroke="#ffffff" stroke-width="1.4" fill="none" opacity="${n(0.75 + 0.15 * sin(TAU * 0.5 * t))}"/>`;
}
const easeIO = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const matU = (t) => easeIO((t - 2.75) / 0.7);   // the lift 2.75 -> 3.45 (25a); 25b keeps it up
// the grey arm from the frame top (placeholder): enters 2.3, slides flat under the edge 2.5, lifts with the mat 2.75-3.45, fingers pull back 3.6 (25a)
export function floorHand(K, t, tShot = t) {
  const T = tShot; if (T < 2.3) return ""; const mp = PR.mossMat(K, "MORNING", { ...MAT, hinge: "-z", u: T >= 4.45 ? 1 : matU(T) }).pts, lp = mp.liftPt;
  const away = T >= 3.6 ? easeIO((T - 3.6) / 0.35) * 0.1 : 0, enter = 1 - easeIO((T - 2.3) / 0.2), under = easeIO((T - 2.5) / 0.25), hp = vadd(lp, [0, 0.0, 0], 1), hand = vadd(vadd(vadd(hp, [0, 0.12 * (1 - under) + 0.02, 0], 1), K.f, -0.0), [0, 0, 0.06 * under + away]);
  const ph = proj(K, hand); if (!ph) return ""; const d = dep(K, hand), k = K.f3 / d, ang = -PI / 2 + 0.25, L = Math.max(900, 2100 - ph[1] * 0);
  const top = [ph[0] + Math.cos(ang) * 0 + 120, -160 - 400 * enter]; const dx = top[0] - ph[0], dy = top[1] - ph[1], m = Math.hypot(dx, dy) || 1, ux = dx / m, uy = dy / m;
  let s = "";
  const fing = T >= 3.6 ? 1 : 0, dd = Math.hypot(top[0] - ph[0], top[1] - ph[1]), sc = 0.15 * k / 280, angD = Math.atan2(-ux, uy) * 180 / PI, shp = HC.searchHand({ grip: [ph[0], ph[1]], ang: angD, w: sc * 260, pose: fing ? "pinch" : "palm", forearm: 0, sleeve: { col: "#7a6e84", len: dd, cuff: "rolled" }, owner: "search.hand" });
  s = `<g>${shp}</g>`;
  void L; return s;
}
export function floorInto(K, t, o = {}, B) {
  ID = 0; const name = "MORNING", Ls = S.lights(name), M = S.LIGHT[name].mat, tShot = o.tShot ?? t; let shd = [];
  let s = S.sky(K, name, t) + `<rect x="0" y="1180" width="1080" height="760" fill="${S.hazeCol(name, mix("#6a8a3a", PLATE_GROUND, 0.55), 3)}"/>`;
  { const q = P3(K, [[-70, -3, -52], [70, -3, -52], [70, 26, -52], [-70, 26, -52]]), q2 = P3(K, [[-52, -3, -70], [-52, -3, 70], [-52, 26, 70], [-52, 26, -70]]); const c = mix(S.hazeCol(name, dark(M.pine.shade, 0.1), 52), S.LIGHT[name].haze, 0.45); if (q) s += `<path d="${pth(q)}Z" fill="${c}"/>`; if (q2) s += `<path d="${pth(q2)}Z" fill="${c}"/>`; }
  s += floorGround(K, Ls, name, t);
  for (const tr of FTREES) { const sv = floorTree(K, Ls, name, t, tr, shd); if (sv) B.add([tr.x, floorY(tr.x, tr.z) + 1, tr.z], inked(sv), 0); }
  s += shadowG(name, shd.filter(Boolean).join(""));
  logAndStump(K, Ls, name, B); floorPlants(K, Ls, name, t, B);
  // the moss mat + the shoes (HIDDEN, half under it)
  const u = o.u ?? (tShot >= 4.45 ? 1 : matU(tShot)), mat = PR.mossMat(K, name, { ...MAT, hinge: "-z", u }), shoes = PR.shoePair(K, name, "HIDDEN", { x: 0.0, z: -0.1, gap: 0.16, y: 0, t });
  s += mat.shadow + shoes.shadow; B.put(mat.z, inked(mat.svg)); B.put(shoes.z + 0.05, shoes.svg);
  // shafts: 3 (#fff6d8 22 %), one landing on the mat; pools on the ground
  const SHF = [[0.1, 0.0], [-3.6, 2.6], [-6.5, -2.8]];
  for (let i = 0; i < 3; i++) { const [x, z] = SHF[i], g = [x, floorY(x, z), z]; s += pool(K, [x, z], i === 0 ? 0.5 : 0.65, floorY, "#fff6d8", 0.26); B.add(g, shaft(K, name, g, i === 0 ? 0.8 : 1.0, 8, "#fff6d8", 0.22, t, 11 + i), 0.5); }
  // the spider web hangs in the mat's shaft
  B.add([-0.3, 0.6, 0.9], spiderWeb(K, t), 0);
  // the search line: 5 HK searchers (policeman, two conscripts, braces man, farmer) walk toward the lens at x -12.., quiet gait slowed so the feet plant exactly (world speed = the gait's own), sticks prod the moss once a stride; they stop after 13 steps
  if (o.line !== false) {
    const X0 = [-12.6, -11.4, -12.1, -11.0, -12.9], Z0 = [-3.6, -1.8, 0.4, 2.2, 4.0], IDS = ["conscript", "p1", "bracesMan", "farmer", "conscript"], TS = 1.25, NST = 13, SPD = 1.356 * TS;   // 1.356 hh/s = the quiet gait's pelvis speed
    for (let i = 0; i < 5; i++) {
      const id = IDS[i], set = HC.castSet(id), P = KIT.propOf(set), hgt = 1.74 + 0.04 * (i % 3 - 1), hhm = hgt / P.H, tg = tShot * TS + 0.37 * i, tn = NST * 0.4, tStop = Math.max(0, (tn - 0.37 * i) / TS);
      const x = X0[i] + SPD * hhm * Math.min(tShot, tStop), z = Z0[i] + 0.1 * sin(Math.min(tShot, tStop) * 0.5 + i), g = [x, floorY(x, z), z], q = proj(K, g); if (!q) continue;
      const kk = hhm * K.f3 / dep(K, g), owner = `search${i}`, at = { x: q[0], y: q[1], k: kk, yaw: 0, dz: 0, owner };
      let pose = KIT.walk(tg, { gait: "quiet", view: 0, steps: NST, blinks: [1.1 + 0.4 * i] }, set); pose = { ...pose, hands: { ...pose.hands, R: { ...pose.hands.R, pose: "grip" } } };
      const ch = HC.castMember(id, { owner, light: "morning" }), hd = drawnHandC(ch, pose, at, "R"), r = heldProp({ id: `stick${i}`, hand: hd, by: `${owner}.R`, grip: [0, 0], turn: false });
      const pr = tg / 0.8, lift = tg > tn ? 0 : 0.18 * Math.max(0, sin(TAU * pr + 0.4)) ** 2, m = K.f3 / dep(K, g), tip = [r.x + 0.28 * m, q[1] - lift * m], len = Math.hypot(tip[0] - r.x, tip[1] - r.y), ang = Math.atan2(tip[0] - r.x, tip[1] - r.y) * 180 / PI;
      const stick = `<g transform="translate(${n(r.x)},${n(r.y)})">${HC.stickSvg(len, { ang, seed: 8100 + i })}</g>`;
      const body = HC.drawCast(id, pose, at, { face: "down", light: "morning", shadeSide: -sunSide(K, name) });
      B.add(g, body + stick, 0); s += `<g fill="${S.LIGHT[name].shadow.col}" opacity="${S.LIGHT[name].shadow.op}"><path d="${cardShadow(K, name, g, hgt, floorY(g[0], g[2])) || "M0,0"}"/></g>`;
    }
  }
  return s;
}

// ================================================================ SHOT 12 (Fable check 2): the DAWN lake from the far reed side, in the plates' look (SH.plateBackdrop, grey-blue bands + one apricot band at the horizon).
// The tiny tent (the 3D STANDING tent at 100 m, f3 6800, ~150 px wide) on the far shore under a low inked pine row; two flat mist strips drift at different speeds; the reeds low left with a gap; the glint (4-point star)
// pulses at 0.6 and 1.5 s (0.3 s each, one star at ~(115, 1180)); a slow linear push 0 -> 2 s. farFrame-free: shot12(t) returns the full <svg>. Deterministic (t only).
export const LEN12 = 2.0;
const SKY12 = [[0, 0.2, "#7f8fae"], [0.2, 0.42, "#97a5c0"], [0.42, 0.5, "#8793ae"], [0.5, 0.72, "#b0b9cf"], [0.72, 0.86, "#c6c3cf"], [0.86, 1.0, "#ecc5a4"]];
export function shot12(t) {
  S.resetIds(); TN.resetTentIds(); ID = 0;
  const K = S.camKeys(CAMS12_PLAIN, 1, Math.min(t, 2), { sway: 1 }), B = S.bin(K), name = "DAWN";
  B.add([0, 0.7, 0], inked(TN.tent(K, t, { light: name, state: "STANDING" }).svg), 0);
  const bd = SH.plateBackdrop(K, t, { sky: SKY12, cloud: "#6f7f9c", pine: [95, 175], pineCol: ["#44525a", "#34424a"], ys: true }), yS = bd.yS, push = 1 + 0.06 * Math.min(t, 2) / 2;
  // two mist strips (soft gradients, flat, drifting at different speeds and directions)
  const strip = (y, h, sp, ph, op) => { const x = ((t * sp + ph) % 1400) - 300; return `<rect x="${n(x)}" y="${n(y)}" width="1700" height="${n(h)}" fill="url(#m12)" opacity="${op}"/>`; };
  const mist = `<defs><linearGradient id="m12" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4e8f0" stop-opacity="0"/><stop offset="0.5" stop-color="#e4e8f0" stop-opacity="1"/><stop offset="1" stop-color="#e4e8f0" stop-opacity="0"/></linearGradient></defs>` + strip(yS - 70, 120, 14, 0, 0.5) + strip(yS + 60, 150, -9, 700, 0.4);
  const far = `<g transform="translate(540 ${n(yS)}) scale(${n(push)}) translate(-540 ${n(-yS)})">${bd.svg}${B.out()}${mist}</g>`;
  // the reeds, low left (the plate's olive blades + cattail heads, 4 px ink); the gap at x 90-150 y 1110-1250 keeps the glint findable
  const rr = rng(1212); let reeds = "", heads = ""; const pv = 1 + 0.1 * Math.min(t, 2) / 2;
  for (let i = 0; i < 30; i++) {
    const x0 = -20 + 360 * rr(), top = 1060 + 420 * rr() * rr() + 40 * rr(), lean = (rr() - 0.5) * 120 - (x0 > 90 && x0 < 150 ? 0 : 0), sway = 5 * sin(TAU * 0.4 * t + i), x1 = x0 + lean + sway;
    if (x1 > 70 && x1 < 170 && top < 1260) continue;
    const w = 7 + 5 * rr(), c = i % 3 ? "#6f6b36" : "#8a8140";
    reeds += `<path d="M${n(x0 - w)},1940Q${n((x0 + x1) / 2 - w)},${n((1940 + top) / 2)} ${n(x1)},${n(top)}Q${n((x0 + x1) / 2 + w)},${n((1940 + top) / 2)} ${n(x0 + w)},1940Z" fill="${c}" stroke="${INK4_}" stroke-width="4" stroke-linejoin="round"/>`;
    if (i % 4 === 0) heads += `<ellipse cx="${n(x1)}" cy="${n(top - 30)}" rx="11" ry="34" fill="#5a3f2c" stroke="${INK4_}" stroke-width="4"/><path d="M${n(x1)},${n(top + 2)}L${n(x1)},${n(top - 4)}" stroke="${INK4_}" stroke-width="4"/>`;
  }
  const gOn = [0.6, 1.5].reduce((m, t0) => Math.max(m, t >= t0 && t < t0 + 0.3 ? sin((t - t0) / 0.3 * PI) : 0), 0);
  const gl = gOn > 0.02 ? `<circle cx="115" cy="1180" r="${n(20 * gOn)}" fill="#fffdf4" opacity="0.5"/>` + glint(115, 1180, 34 * gOn, "#fffdf4") + glint(115, 1180, 15 * gOn, "#ffffff") : "";
  const fg = `<g transform="translate(115 1940) scale(${n(pv)}) translate(-115 -1940)">${reeds}${heads}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEFS}${SH.BD_INK}</defs>${far}${fg}${gl}</svg>`;
}
const INK4_ = "#1a1420";
const CAMS12_PLAIN = [{ at: 0, C: [-0.6, 1.4, 100], T: [0, 1.1, 0], f3: 6800, ease: "lin" }, { at: 2.0, C: [0.0, 1.45, 100], T: [0, 1.1, 0], f3: 7000, ease: "lin" }];   // shot 12, unrotated (the camera sits on the far side straight across from the tent)

// ================================================================ the whole shot
const NILS = [-7.0, 0, -1.2], MAILA = [-6.45, 0, -0.95], BIKE_A8 = { x: -5.6, z: -0.7, yaw: 14 }, BIKE_B8 = { x: 3.3, z: 0, yaw: 28 };
const matUAt = (T) => (T >= 4.45 ? lerp(1, 0.85, easeIO((T - 4.45) / 0.6)) : matU(T));
const wrap = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEFS}${SH.BD_INK}${BD_TINT}</defs>${inner}</svg>`;
const SHD = (name, p, h, gy = 0) => { const d = cardShadow(null, name, p, h, gy); return d; };
export function farFrame(id, t, o = {}) {
  S.resetIds(); TN.resetTentIds(); ID = 0; shadowBike = [];
  const c = CAMS[id], K = farCam(id, t, o), name = c.light, B = S.bin(K), people = o.people !== false, Ls = S.lights(name, { lamp: 0 });
  const sh = S.LIGHT[name].shadow, gshadow = (K2, ps) => { const d = ps.map(([p, h, gy]) => cardShadow(K2, name, p, h, gy)).filter(Boolean).join(""); return d && sh ? `<g fill="${sh.col}" opacity="${sh.op}"><path d="${d}"/></g>` : ""; };
  if (id === "7") { const under = trackInto(K, t, { riders: people, ...o }, B); return wrap(under + shadowBike.join("") + B.out() + S.grade(K, name, { Ls: S.lights(name) })); }
  if (id === "8a" || id === "8b" || id === "8c") {
    const under = SH.shoreInto(K, t, { light: name, farBlur: false }, B), bike = id === "8c" ? { w: "B", ...BIKE_B8 } : { w: "A", ...BIKE_A8 }, r = PR.bike(K, name, bike.w, { x: bike.x, z: bike.z, yaw: bike.yaw, key: "in", t }); B.put(r.z, r.svg);
    const who = [];
    if (id === "8c") { const bp = PR.bikePoints("B", { x: bike.x, z: bike.z, yaw: bike.yaw }), g = (p, k, f) => vadd(vadd(vadd(p, bp.right, k), bp.fwd, f), [0, -p[1], 0]); who.push([g(bp.barR, 0.55, 0.05), 1.76], [g(bp.seat, 0.6, 0), 1.64]); }
    else if (id === "8b") who.push([[-6.6, 0, 0.3], 1.78], [[-6.0, 0, 0.5], 1.62]);
    else who.push([NILS, 1.78], [MAILA, 1.62]);
    let shd = ""; if (people) { for (const [p, h] of who) { const J = standJ(K, p, { h }); B.add(p, figure(K, Ls, name, J, { col: GREY }), 0.1); } shd = gshadow(K, who.map(([p, h]) => [p, h, 0])); }
    // 8c: the forest edge sat too dark: a warm gold haze over the trunks only (fades out to the ground), under the people and the bike
    const lift = id === "8c" ? `<defs><linearGradient id="fl8c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6cf8a" stop-opacity="0.34"/><stop offset="0.62" stop-color="#f6cf8a" stop-opacity="0.3"/><stop offset="1" stop-color="#f6cf8a" stop-opacity="0"/></linearGradient></defs><rect x="0" y="0" width="1080" height="1120" fill="url(#fl8c)"/>` : "";
    return wrap(under + lift + r.shadow + shd + B.out() + SH.shoreGrade(K, { light: name }));
  }
  if (id === "25a" || id === "25b") {
    const tShot = id === "25b" ? 4.45 + t : t, under = floorInto(K, t, { tShot, ...o }, B), hand = people && id === "25a" && o.hand !== false ? floorHand(K, t, tShot) : "";
    return wrap(under + B.out() + hand + S.grade(K, name, { Ls }));
  }
  if (id === "32" || id === "34") {
    const pose = id === "32" ? { up: 0, point: clamp((t - 3.3) / 0.4), swing: easeIO((t - 3.8) / 0.5) } : { up: easeIO((t - 0.3) / 0.6), point: 0, swing: 0 };
    const under = spitInto(K, t, { tent: id === "34" ? "FLAT" : "STANDING", pose, glint: 0, boys: false, hk: true, backdrop: true, tShot: t }, B);
    const ps = id === "32" ? S.passer(K, "DAWN", t, { kind: "reeds", t0: 0.5, dur: 0.55, dir: 1, d: 0.6, zone: "low", seed: 3 }) : "";
    // 32: the boys are screen-space prone cards (hkBoysSide); the rim glint rides ON TOP of them (a flare, never hidden): the circle + 4-point star of shot 12's glint, size 38 px x g
    let boys = "", gfx = ""; if (id === "32" && people) { const r = hkBoysSide(K, name, t, pose), g = clamp(1 - (t - 0.35) / 0.45); boys = r.svg; if (r.rim && g > 0) gfx = `<circle cx="${n(r.rim[0])}" cy="${n(r.rim[1])}" r="${n(7 + 14 * g)}" fill="#fff8e2" opacity="${n(0.5 * g)}"/>${glint(r.rim[0], r.rim[1], 38 * g, "#fffaf0")}`; }
    return wrap(under + B.out() + boys + (id === "34" && people ? hkBoys34(K, name, t) : "") + gfx + ps + SH.shoreGrade(K, { light: "DAWN" }));
  }
  if (id === "33") {
    const tc = t - 0.8, st = t < 0.8 ? "SHAKE" : "COLLAPSE", under = spitInto(K, t, { tent: st, amp: 1, tc, boys: false, tShot: t, shore: {} }, B);
    if (people) {   // K6: kneels up 1.7-2.4 (back to us), then walks calmly toward the west birches, 0.6 s a step; grey placeholder, blond hair the one light note
      const p0 = [-1.7, 0, -1.4], dv = vnorm([-2.7, 0, -2.2]), tw = Math.max(0, t - 2.4), p = vadd(p0, dv, 1.15 * tw), kn = 1 - easeIO((t - 1.7) / 0.7), a = clamp((t - 1.0) / 0.7) * 0.65 + 0.35 * clamp((t - 1.7) / 0.7);
      const J = standJ(K, p, { h: 1.84, kneel: kn, walk: t > 2.4 ? tw / 0.6 * PI : null, dir: [dv[0], dv[2]] });
      // dark navy jacket against the pale mist, a big bright blond head: the one dark + one bright note in the mask
      if (t > 1.0) B.add(p, `<g opacity="${n(Math.max(a, 0.9) * clamp((t - 1.0) / 0.4))}">${figure(K, Ls, name, J, { col: "#26324c", hair: true, hairCol: "#ffe27a" })}</g>`, -0.2);
    }
    const dx = 10 * sin(TAU * 7 * t) + 20 * sin(TAU * 0.31 * t + 1), dy = 10 * sin(TAU * 7 * t + 2) + 20 * sin(TAU * 0.23 * t), inner = under + B.out() + SH.shoreGrade(K, { light: "DAWN" });
    // 33: the mask read pale: pull contrast and add a cool haze at the horizon only, so the dark figure + blond hair carry at phone size
    const cf = `<defs><filter id="c33" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope="1.55" intercept="-0.3"/><feFuncG type="linear" slope="1.55" intercept="-0.3"/><feFuncB type="linear" slope="1.5" intercept="-0.22"/></feComponentTransfer></filter></defs>`;
    return wrap(cf + PR.binoMask(`<g filter="url(#c33)" transform="translate(${n(dx)},${n(dy)})">${inner}</g>`));
  }
  return wrap("");
}
