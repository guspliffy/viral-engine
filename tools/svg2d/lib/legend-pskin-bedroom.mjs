// Painted Skin (China, legend): S3 THE BEDROOM (builder D, 11 Dec 2026). Design: design/DESIGN-SETS.md sections 1, 2 "S3", 3, 4; shots 11-21, 25-33, 39-44. The Kuchisake home logic (a sliding paper door lit by
// the moon outside, shadows land on the paper; legend-kuchi-home.mjs: surf / box / paperShadow) re-dressed as an old Chinese room: ice-crack + square-in-square lattice, dark wood, plaster, grey tile outside,
// a curtained canopy bed, a paper screen, a dressing table with a round bronze mirror. One 3D plan (PW.PLAN.S3, cm), drawn through PW.camera. Colours ONLY from PK.M / PK.E (mix of two keys). NO writing anywhere.
// Hash seeds only, no random, no clock; whole frame sharp; no gradients (stepped painted cells + painted blobs). People / demon / skins are NOT here (the board draws them at S.at).
// ============================== USAGE ==============================
//   import * as PK from "./legend-pskin-look.mjs"; import * as PB from "./legend-pskin-bedroom.mjs";
//   per frame:  PK.resetIds(); PK.mood(PK.SHOT_TH[n], PK.shotDawn(n)) FIRST;  S = PB.bedroom(view, t, { lamp, candle, door, dawn, ...})
//   in ONE <svg> with PK.defs():  S.back -> people (at S.at.*) -> S.mid -> S.front -> S.light -> PK.grade() -> PK.vignette() -> PK.grain(seed).
//   view  a PW view NAME ("s3-door-out", "s3-screen", ... every S3 view of legend-pskin-world.mjs) or a view object { C, yaw, pitch, F, cx, cy }; PW.viewAt(t, beats) works.
//   t     seconds (flames flicker by t; nothing else moves).
//   o.lamp    0..1 the oil lamp on its stand (PW.light().lamp: 1 on, .35 low, 0 out). A lit lamp never goes below .3 (PW.lampLevel).  o.lampFallen 1 = the dish lies on the floor (shot 19+, empty stand).
//   o.candle  0..1 the dressing-table candle (shots 42-44).   o.door 0..1 the paper door OPEN (0 shut; the leaves slide into the wall: 1 = the 170 cm opening clear; courtyard + the far study window show).
//   o.dawn    0..1 grey-rose dawn through the south window + the door (shot 41; calls PK.mood(o.th ?? the caller's, dawn) when given).   o.th  threat for PK.mood (else the caller's mood stays).
//   o.moon    0..1 the moon outside (default 1; 0 from dawn 1).  o.glow 0..1 the door-glow (default = moon; the paper glows doorGlow from outside and a cold fan falls on the floor when the door is open).
//   o.whisk   null (default: no whisk) | { torn 0|1, swing -1..1 }: the whisk hangs from the hook outside the door frame (north post, outer face). Its SHADOW lands on the door paper (a few cm inside the north edge,
//             dx o.whiskDx = 22 cm south of the hook, because the moon's light is a little oblique); the whisk itself shows when the door is open. o.hook false = no hook.
//   o.doorShadow / o.screenShadow   content for the paper, an svg STRING in cm (x = along the plane, + = south on both; y = -height above the floor, so y -150 is 150 cm up; origin = plane centre x on the floor), or a function
//             (ctx) => svg with ctx = { proj(u, h) -> [x, y] screen px, k (px per cm), scale, clip (a path d of the paper) }. Drawn through the paper clip (door: scale 1.0, screen: scale 1.15), flat
//             PK.E.shadowPaper (set as fill on the wrapping group: give shapes no fill), multiply, UNDER the lattice (the bars are drawn over it). The door paper spans u -77..77, h 25..188; the screen u -102..102, h 42..168.
//   o.mirror  svg string drawn in the bronze mirror, in the view's screen px, NOT reversed: the bedroom reverses it about the disc centre, tones it bronze and clips it to the disc. Or use mirror(view, content) directly.
//   o.split   a depth in cm: set parts nearer than this go to S.mid (drawn AFTER the people).   o.quiltFront true: quilt + pillows go to S.mid (they cover a person lying in bed).   o.faces [faceBoxes] keeps halos off faces.
//   Returns { back, mid, front, light, at, cam, k, view, name, glow, parts }:  at.<name> = { x, y, kcm, khh, k } screen px of every PW.ANCHORS s3* point and PW.PLAN.S3.SPOTS point (feet h 0); k(x, y, h) stock k there;
//   light = flame halos (painted, screen blend, faces cut out) for the lamp + candle; the floor pools (lamp, candle, door fan, dawn window) are already inside `back`, under the furniture and the people.
// X3 (11 Dec 2026, FABLE-CHECK 5 + 6): the room has its own palette M (from PK.M, then WARM by the lamp: lamp 1 = wood #7a4a32 / walls #c99a6a at ANY threat; lamp .35 = part way; lamp out = lifted toward moon-lilac,
//   mean luma >= 22 %); curtains crimson #7a2f4a, quilt #6a4a7a, gold #c9a24a, cream #f4ead8. New painted parts (no new options): floor boards 18 cm, bolsters, scalloped quilt + 9 cloud scrolls, 3-panel screen, 2 wall scrolls (north + south
//   behind the mirror), shelf + 3 blue-white jars (east wall, north of the door), rug cloud border, bed feet, valance scallops, 6-fold curtains + 30 cm tassel, mirror rim + 8 knobs + carved stand, ONE flat moon shape on the floor.
//   VIEW NOTE: s3-chen-below (C -400,40,66) only sees the south wall; for boards + carved bed base + quilt edge use e.g. C [-380,175,110] aimed at [-405,100,25], F 1500 (tested in the bench).
// EXPORTS  bedroom(view, t, o), mirror(view, content, o), mirrorGeom(view), PLACE, WARM (plan extras: wall thickness 12, paper planes, wainscot 95), LIGHT_POS.
// Layout: east wall x 0..12 with the door y +-85 h 0..200; west x -520 (bed head); north y -240 (screen at y -208); south y 240 (window x -180..-60 h 90..200; dressing table x -325..-175, mirror c -250,212,102 r 18).
// Deterministic: no random, no wall clock.
import * as PK from "./legend-pskin-look.mjs";
import * as PW from "./legend-pskin-world.mjs";
import * as PP from "./legend-pskin-props.mjs";
import { floorPool, air } from "./folklore/light.mjs";
const { E, n, lerp, clamp, hash, mix, INK } = PK;
// X3 (11 Dec 2026): the room's own palette M = the look's M (PK.M) after the mood, then pulled toward the WARM table by the lamp (a lit lamp = the safe warm room at EVERY threat: wood #7a4a32,
// walls #c99a6a, lamp #ffc46b; cool stays at the door paper + moon only). The curtains / quilt / gold are the keys' crimson / purple / gold, not "dark" (DESIGN-SETS section 2 "Open", #7a2f4a).
const PM = PK.M, M = {};
export const WARM = { bfloor: "#7a4a32", bwall: "#c99a6a", doorFrame: "#6a4430", bedWood: "#6a4432", quilt: "#6a4a7a", dresser: "#6a4232", bronze: "#c0904e", bronzeHi: "#e8c078", screen: "#f3e3c0", comb: "#6a4a3a", powder: "#ecd8c8" };
const GOLD = "#c9a24a", CREAM = "#f4ead8", CRIMSON = "#7a2f4a", CRIMSON_D = "#4a2038", VALANCE = "#5a2038";
let WARMW = 0;
function palette(w, ws = w, lift = 0) {
  WARMW = w; for (const k in PM) M[k] = PM[k];
  for (const k in WARM) M[k] = mix(PM[k], WARM[k], w);
  M.curtain = mix(CRIMSON, PM.curtain, 0.3 * (1 - w));
  M.screen = mix(PM.screen, WARM.screen, ws);                    // the paper screen is lit by the lamp from its own side: warm even at the low lamp
  if (lift > 0) for (const k of [...Object.keys(WARM), "curtain"]) M[k] = mix(M[k], "#9aa4d8", lift);   // lamp out: the moon-lit room is lifted toward moon-lilac so it reads (mean luma >= 22 %)
}
const S3 = PW.PLAN.S3;

export const PLACE = { WALL_T: 12, DADO: 95, PAPER_DOOR: { x: 5, y: [-77, 77], h: [25, 188] }, PAPER_SCREEN: { y: -207, x: [-502, -298], h: [42, 168] }, CEIL: 280 };
export const LIGHT_POS = { lamp: [-330, -105, 100], candle: S3.DRESSER.candle, door: [10, 0, 105], window: [-120, 236, 145] };

// ---------------------------------------------------------------- per-call state
let CAM, CC, OUT = [], LS = { lamp: 0, candle: 0, glow: 1, dawn: 0, door: 0, t: 0 }, AMB = 0.5, SPLIT = 0, QF = false;
const pr = (p) => CAM.project(p);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const D = (q) => (q.length < 3 ? "" : "M" + q.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + "Z");
const lnw = (s) => clamp(s * 0.4, 0.8, 3.2);
const add = (rank, z, svg, tag) => { if (svg && !((tag === "curtain" || tag === "post" || tag === "canopy") && z < 70)) OUT.push({ rank, z, svg, tag }); };   // a camera inside the bed (shot 44) sees no curtain in its face
const mid3 = (P3) => [0, 1, 2].map((i) => P3.reduce((a, p) => a + p[i], 0) / P3.length);
const vis = (c, nr) => dot(nr, sub(CC, c)) > 0;
const q4 = (o0, U, V) => [o0, [o0[0] + U[0], o0[1] + U[1], o0[2] + U[2]], [o0[0] + U[0] + V[0], o0[1] + U[1] + V[1], o0[2] + U[2] + V[2]], [o0[0] + V[0], o0[1] + V[1], o0[2] + V[2]]];
const poly = (P3, zn = 14) => CAM.poly(P3, zn);
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const flat = (q) => q.map((p) => [p[0], p[1]]);
const bboxOf = (q) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of q) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); } return [Math.max(-300, x0), Math.max(-300, y0), Math.min(1380, x1), Math.min(2220, y1)]; };

// ---------------------------------------------------------------- light: lamp + candle (warm), the door glow + the dawn window (cool / grey-rose); nothing is a gradient
function lights(c, nr) {
  const one = (P, lv, R, soft = 0.3) => { if (!(lv > 0)) return 0; const d = sub(P, c), L = Math.hypot(d[0], d[1], d[2]) + 1e-6, nd = nr ? Math.max(0, dot(nr, d) / L) : 0.6; return lv * clamp((soft + (1 - soft) * nd) * (1 - L / R), 0, 1); };
  return { lamp: one(LIGHT_POS.lamp, LS.lamp, 420), can: one(LIGHT_POS.candle, LS.candle, 260), glow: one(LIGHT_POS.door, LS.glow * (0.35 + 0.65 * LS.door), 520, 0.4), win: one(LIGHT_POS.window, LS.dawn, 460) };
}
function shade(base, c, nr) {
  const l = lights(c, nr), warm = Math.max(l.lamp, l.can);
  const lv = Math.round(clamp(AMB + 0.7 * warm + 0.55 * l.glow + 0.5 * l.win) * 24) / 24;
  let col = mix(mix(base, INK, 0.5), base, lv);
  if (l.lamp > 0) col = mix(col, E.lampPool, l.lamp * 0.28);
  if (l.can > 0) col = mix(col, E.candlePool, l.can * 0.28);
  if (l.glow > 0) col = mix(col, E.doorGlow, l.glow * 0.22);
  if (l.win > 0) col = mix(col, M.paper, l.win * 0.2);
  return col;
}

// a flat surface cut into painted cells (stepped light), culled if turned away
function surf(o0, U, V, nu, nv, base, nr, seed, o = {}) {
  const whole = q4(o0, U, V), cw = mid3(whole);
  if (!vis(cw, nr)) return "";
  let s = "";
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = [o0[0] + U[0] * i / nu + V[0] * j / nv, o0[1] + U[1] * i / nu + V[1] * j / nv, o0[2] + U[2] * i / nu + V[2] * j / nv];
    const cell = q4(a, U.map((x) => x / nu), V.map((x) => x / nv)), q = poly(cell);
    if (q.length < 3) continue;
    const col = shade(base, mid3(cell), nr);
    s += `<path d="${D(q)}" fill="${col}" stroke="${col}" stroke-width=".8" stroke-linejoin="round"/>`;
  }
  const q = poly(whole);
  if (q.length >= 3 && o.tex !== false) {
    const id = PK.uid("bs"), bb = bboxOf(q), c0 = shade(base, cw, nr);
    s += `<clipPath id="${id}"><path d="${D(q)}"/></clipPath><g clip-path="url(#${id})">${PK.patches(bb, [mix(c0, M.paper, 0.3), mix(c0, INK, 0.3)], seed, o.np ?? 4, o.pa ?? 0.12)}${o.extra ? o.extra(q, c0) : ""}</g>`;
  }
  return s;
}
const plane = (ax, c, u0, u1, h0, h1) => (ax === "y" ? { o0: [u0, c, h0], U: [u1 - u0, 0, 0], V: [0, 0, h1 - h0] } : { o0: [c, u0, h0], U: [0, u1 - u0, 0], V: [0, 0, h1 - h0] });
const at3 = (ax, c, u, h) => (ax === "y" ? [u, c, h] : [c, u, h]);
const cells = (len, step) => Math.max(1, Math.round(len / step));

// ---------------------------------------------------------------- X3 painted details: cloud scrolls, round bolsters, scalloped edges, wood grain
// a 3D point on a plane: o + a*U + b*V (U, V unit vectors in cm)
const onPlane = (o, U, V) => (a, b) => [o[0] + a * U[0] + b * V[0], o[1] + a * U[1] + b * V[1], o[2] + a * U[2] + b * V[2]];
// a ruyi cloud scroll of size `sz` cm (a spiral head + a short tail), stroked in `col`, drawn ONCE at plane point (a0, b0); returns svg ("" when behind the camera)
function cloudScroll(pt, a0, b0, sz, col, wcm = 1.1, flip = 1) {
  const c3 = pt(a0, b0); if (CAM.depth(c3) < 25) return "";
  const k = pr(c3).s, pts = [];
  for (let i = 0; i <= 22; i++) { const t = i / 22, ang = 0.4 + t * 7.6, r = sz * (0.06 + 0.34 * t); pts.push(pt(a0 + flip * r * Math.cos(ang), b0 + r * Math.sin(ang))); }
  const tail = [pt(a0 + flip * sz * 0.28, b0 + sz * 0.05), pt(a0 + flip * sz * 0.55, b0 - sz * 0.22), pt(a0 + flip * sz * 0.85, b0 - sz * 0.12), pt(a0 + flip * sz * 1.05, b0 + sz * 0.1)];
  const P = (arr) => arr.map((q) => { const z = pr(q); return `${n(z.x)},${n(z.y)}`; });
  const w = n(clamp(wcm * k, 1.2, 4.5));
  return `<path d="M${P(pts).join("L")}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${P(tail).join("L")}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const gold = (c, nr) => shade(GOLD, c, nr);
// convex hull (monotone chain) of screen points
function hull(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
// a round bolster lying along y: centre c = [x, y, z], length L, radius r; light tone on top, shade band underneath, end discs with a crimson centre disc (5 cm)
function bolster(c, L, r, top, low, endC) {
  const ring = (y, rr, a0 = 0, a1 = 360, m = 20) => Array.from({ length: m + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / m) * Math.PI / 180; return [c[0] + Math.cos(a) * rr, y, c[2] + Math.sin(a) * rr]; });
  const sc = (arr) => arr.map((q) => { const z = pr(q); return [z.x, z.y]; });
  if (CAM.depth(c) < 30) return "";
  const yA = c[1] - L / 2, yB = c[1] + L / 2, body = hull([...sc(ring(yA, r)), ...sc(ring(yB, r))]);
  let o = `<path d="${D(body)}" fill="${shade(top, c, [0, 0, 1])}" stroke="${INK}" stroke-opacity=".8" stroke-width="${n(lnw(pr(c).s))}" stroke-linejoin="round"/>`;
  o += `<path d="${D([...sc(ring(yA, r, 190, 350, 8)), ...sc(ring(yB, r, 350, 190, 8))])}" fill="${shade(low, c, [0, 0, 1])}" opacity=".9"/>`;
  for (const [yy, sg] of [[yA, -1], [yB, 1]]) {
    if (dot([0, sg, 0], sub(CC, [c[0], yy, c[2]])) <= 0) continue;
    const disc = sc(ring(yy, r, 0, 360, 20)), cc = pr([c[0], yy + sg * 0.2, c[2]]), rr = pr([c[0] + 2.5, yy, c[2]]), rx = Math.max(2, Math.abs(rr.x - cc.x)), ry = Math.max(2, Math.abs(pr([c[0], yy, c[2] + 2.5]).y - cc.y));
    o += `<path d="${D(disc)}" fill="${shade(low, c, [0, sg, 0])}" stroke="${INK}" stroke-opacity=".8" stroke-width="${n(lnw(cc.s))}"/><ellipse cx="${n(cc.x)}" cy="${n(cc.y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${endC}" stroke="${INK}" stroke-opacity=".6" stroke-width="1"/>`;
  }
  return o;
}
// grain lines on a post (3 thin lines on the face turned to the camera)
function grain(x, y, hw, h0, h1, col) {
  const f = Math.abs(CC[0] - x) > Math.abs(CC[1] - y) ? ["x", Math.sign(CC[0] - x)] : ["y", Math.sign(CC[1] - y)];
  let s = ""; const sc = pr([x, y, (h0 + h1) / 2]).s;
  for (const off of [-0.5, 0, 0.5]) { const u = off * hw * 1.1, a = f[0] === "x" ? [x + f[1] * (hw + 0.3), y + u, h0 + 6] : [x + u, y + f[1] * (hw + 0.3), h0 + 6], b = f[0] === "x" ? [x + f[1] * (hw + 0.3), y + u + off * 0.4, h1 - 6] : [x + u + off * 0.4, y + f[1] * (hw + 0.3), h1 - 6]; s += line3(a, b, col, Math.max(1, 0.35 * sc), 0.55); }
  return s;
}
// a scalloped lower edge: points along a plane strip from u0 to u1 at top height hTop, `nsc` round scallops hanging to hBot (cloud-scallop band)
const scallopPts = (ax, c, u0, u1, hTop, hBot, nsc, m = 6) => {
  const dep = (hTop - hBot) * 0.4, p = [at3(ax, c, u0, hTop), at3(ax, c, u1, hTop)];
  for (let i = nsc - 1; i >= 0; i--) { const ua = lerp(u0, u1, (i + 1) / nsc), ub = lerp(u0, u1, i / nsc); for (let j = 0; j <= m; j++) { const t = j / m; p.push(at3(ax, c, lerp(ua, ub, t), hBot + dep * (1 - Math.sin(Math.PI * t)))); } }
  return p;
};

// a box, the faces turned to the camera, painted + ink edge; o.face[normal] = (q, P, col, sc) => extra svg
function box(x0, x1, y0, y1, h0, h1, base, o = {}) {
  const Fc = [
    [[x0, y0, h0], [x1, y0, h0], [x1, y0, h1], [x0, y0, h1], [0, -1, 0]], [[x0, y1, h0], [x1, y1, h0], [x1, y1, h1], [x0, y1, h1], [0, 1, 0]],
    [[x0, y0, h0], [x0, y1, h0], [x0, y1, h1], [x0, y0, h1], [-1, 0, 0]], [[x1, y0, h0], [x1, y1, h0], [x1, y1, h1], [x1, y0, h1], [1, 0, 0]],
    [[x0, y0, h1], [x1, y0, h1], [x1, y1, h1], [x0, y1, h1], [0, 0, 1]], [[x0, y0, h0], [x1, y0, h0], [x1, y1, h0], [x0, y1, h0], [0, 0, -1]],
  ];
  let s = "";
  for (const f of Fc) {
    const P = f.slice(0, 4), c = mid3(P);
    if (!vis(c, f[4])) continue;
    const q = poly(P); if (q.length < 3) continue;
    const key = f[4].join(), col = shade((o.faces && o.faces[key]) || base, c, f[4]), sc = pr(c).s;
    s += `<path d="${D(q)}" fill="${col}" stroke="${INK}" stroke-opacity=".8" stroke-width="${n(lnw(sc))}" stroke-linejoin="round"/>`;
    if (o.face && o.face[key]) s += o.face[key](q, P, col, sc);
  }
  return s;
}
const boxZ = (x0, x1, y0, y1, h0, h1) => CAM.depth([(x0 + x1) / 2, (y0 + y1) / 2, (h0 + h1) / 2]);
const line3 = (a, b, col, w, op = 1) => { const A = pr(a), B = pr(b); return CAM.depth(a) < 20 || CAM.depth(b) < 20 ? "" : `<path d="M${n(A.x)},${n(A.y)}L${n(B.x)},${n(B.y)}" stroke="${col}" stroke-width="${n(w)}" opacity="${op}" fill="none" stroke-linecap="round"/>`; };
const quadPath = (ax, c, u0, u1, h0, h1) => D(poly([at3(ax, c, u0, h0), at3(ax, c, u1, h0), at3(ax, c, u1, h1), at3(ax, c, u0, h1)]));
const sprite = (P3, fn, k = 1) => { const q = pr(P3); return CAM.depth(P3) < 25 ? "" : fn(q.x, q.y, q.s * k); };

// ---------------------------------------------------------------- patterns (lattice): ice-crack (window, screen rail) + square-in-square (door, bed apron)
function iceCrack(ax, c, u0, u1, h0, h1, seed, nc, nr, col, wcm = 1.3) {
  const node = (i, j) => { const edge = i === 0 || j === 0 || i === nc || j === nr, jx = edge ? 0 : (hash(seed + i * 7.1 + j * 13.3) - 0.5) * 0.7, jy = edge ? 0 : (hash(seed + i * 5.3 + j * 11.7) - 0.5) * 0.7;
    return at3(ax, c, lerp(u0, u1, (i + jx) / nc), lerp(h0, h1, (j + jy) / nr)); };
  let d = "";
  for (let i = 0; i <= nc; i++) for (let j = 0; j <= nr; j++) {
    const a = node(i, j);
    for (const [di, dj] of [[1, 0], [0, 1]]) { if (i + di > nc || j + dj > nr) continue; if (hash(seed + i * 3.7 + j * 9.1 + di) < 0.14 && i > 0 && j > 0 && i < nc && j < nr) continue; const b = node(i + di, j + dj); if (CAM.depth(a) < 20 || CAM.depth(b) < 20) continue; const A = pr(a), B = pr(b); d += `M${n(A.x)},${n(A.y)}L${n(B.x)},${n(B.y)}`; } }
  const s = pr(at3(ax, c, (u0 + u1) / 2, (h0 + h1) / 2)).s;
  return `<path d="${d}" stroke="${col}" stroke-width="${n(clamp(wcm * s, 1.4, 8))}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function nestSquares(ax, c, u0, u1, h0, h1, nc, nr, inset, col, wcm = 0.9) {
  let s = ""; const du = (u1 - u0) / nc, dh = (h1 - h0) / nr, sc = pr(at3(ax, c, (u0 + u1) / 2, (h0 + h1) / 2)).s;
  for (let i = 0; i < nc; i++) for (let j = 0; j < nr; j++) for (const ins of [inset, inset * 2.2]) {
    const a = u0 + i * du + ins, b = u0 + (i + 1) * du - ins, e = h0 + j * dh + ins, f = h0 + (j + 1) * dh - ins; if (b <= a || f <= e) continue;
    s += `<path d="${quadPath(ax, c, a, b, e, f)}" fill="none" stroke="${col}" stroke-width="${n(clamp(wcm * sc, 1, 5))}" stroke-linejoin="miter"/>`;
  }
  return s;
}

// ---------------------------------------------------------------- the shell: floor, walls (plaster over a wood dado), ceiling beams
function shell() {
  const seed = 11;
  // floor (X3): boards 18 cm wide running along x to the door, 3 tones round the floor colour (#7a4a32 / #5f3826 when the lamp is lit), seams 2 px, END JOINTS staggered per board; no grid lines
  const BW = 18, NB = 480 / BW, SEG = 52;
  let f = "", sm = "", jt = "";
  const ft = [mix(M.bfloor, M.paper, 0.07), M.bfloor, mix(M.bfloor, INK, 0.24)], seamC = mix(M.bfloor, INK, 0.5);
  const jx = []; for (let b = 0; b < NB; b++) { const J = []; let x = -520 + 70 + hash(seed + b * 1.7) * 140; while (x < -30) { J.push(x); x += 150 + hash(seed + b * 3.3 + x) * 110; } jx.push(J); }
  for (let b = 0; b < NB; b++) {
    const y0 = -240 + b * BW, tone = ft[Math.floor(hash(seed + b * 5.1) * 3) % 3], J = [-520, ...jx[b], 0];
    for (let j = 0; j < J.length - 1; j++) {
      const tj = j === 0 ? tone : ft[(Math.floor(hash(seed + b * 5.1 + j * 2.3) * 3) + j) % 3], nseg = cells(J[j + 1] - J[j], SEG);
      for (let c = 0; c < nseg; c++) {
        const xa = lerp(J[j], J[j + 1], c / nseg), xb = lerp(J[j], J[j + 1], (c + 1) / nseg), cell = [[xa, y0, 0], [xb, y0, 0], [xb, y0 + BW, 0], [xa, y0 + BW, 0]], q = poly(cell); if (q.length < 3) continue;
        const col = shade(tj, mid3(cell), [0, 0, 1]); f += `<path d="${D(q)}" fill="${col}" stroke="${col}" stroke-width=".8" stroke-linejoin="round"/>`;
      }
    }
  }
  for (let b = 0; b <= NB; b++) sm += line3([-520, -240 + b * BW, 0], [0, -240 + b * BW, 0], seamC, 2, 0.85);
  for (let b = 0; b < NB; b++) for (const x of jx[b]) jt += line3([x, -240 + b * BW, 0], [x, -240 + (b + 1) * BW, 0], seamC, 2, 0.85);
  add(0, 9e5 - 0.5, sm + jt);
  add(0, 9e5, f);
  // ceiling (dark) + beams across y
  add(0, 9e5 - 1, surf([-520, -240, 280], [520, 0, 0], [0, 480, 0], 6, 6, mix(M.bedWood, M.bwall, 0.15), [0, 0, -1], seed + 9, { tex: false }));
  for (const x of [-480, -360, -240, -120, -20]) add(0, 9e5 - 2, box(x - 8, x + 8, -240, 240, 262, 280, M.doorFrame));
  // walls: wood dado h 0..95, plaster above; each wall as lower + upper segments (the door / window cut handled by passing u-ranges)
  const Dh = PLACE.DADO, wood = mix(M.doorFrame, M.bwall, 0.12);
  const wall = (ax, c, u0, u1, h0, h1, nr, sd) => {
    let s = "";
    if (h0 < Dh) s += surf(...Object.values(plane(ax, c, u0, u1, h0, Math.min(h1, Dh))), cells(u1 - u0, 55), cells(Math.min(h1, Dh) - h0, 50), wood, nr, sd, { np: 3, pa: 0.1,
      extra: (q) => { let l = ""; for (let i = 1; i < cells(u1 - u0, 38); i++) { const u = lerp(u0, u1, i / cells(u1 - u0, 38)); l += line3(at3(ax, c, u, h0), at3(ax, c, u, Math.min(h1, Dh)), INK, 1.1, 0.35); } return l; } });
    if (h1 > Dh) s += surf(...Object.values(plane(ax, c, u0, u1, Math.max(h0, Dh), h1)), cells(u1 - u0, 70), cells(h1 - Math.max(h0, Dh), 60), M.bwall, nr, sd + 3, { np: 6, pa: 0.14,
      extra: () => { let l = ""; for (let i = 0; i < 3; i++) { const u = lerp(u0, u1, 0.15 + 0.3 * hash(sd + i * 2.1) + i * 0.2), h = lerp(Math.max(h0, Dh) + 15, h1 - 15, hash(sd + i * 5.3)), a = at3(ax, c, u, h), b = at3(ax, c, u + 14, h - 18); l += line3(a, b, mix(M.bwall, INK, 0.4), 1.2, 0.35); } return l; } });
    return s;
  };
  const rail = (ax, c, u0, u1, nr) => line3(at3(ax, c, u0, Dh), at3(ax, c, u1, Dh), INK, 2.2, 0.6) + line3(at3(ax, c, u0, Dh + 4), at3(ax, c, u1, Dh + 4), mix(M.doorFrame, M.paper, 0.2), 2.2, 0.8);
  // north (y -240) faces south; the scroll hangs on it
  add(0, 8e5, wall("y", -240, -520, 0, 0, 280, [0, 1, 0], seed + 20) + rail("y", -240, -520, 0, 0));
  // south (y 240) faces north; window x -180..-60 h 90..200 is its own item
  const wx0 = -180, wx1 = -60, wh0 = 90, wh1 = 200;
  add(0, 8e5, wall("y", 240, -520, wx0, 0, 280, [0, -1, 0], seed + 30) + wall("y", 240, wx1, 0, 0, 280, [0, -1, 0], seed + 31) + wall("y", 240, wx0, wx1, 0, wh0, [0, -1, 0], seed + 32) + wall("y", 240, wx0, wx1, wh1, 280, [0, -1, 0], seed + 33)
    + rail("y", 240, -520, wx0, 0) + rail("y", 240, wx1, 0, 0));
  // west (x -520) faces east
  add(0, 8e5, wall("x", -520, -240, 240, 0, 280, [1, 0, 0], seed + 40) + rail("x", -520, -240, 240, 0));
  // east (x 0 inner face) faces west: north piece, south piece, lintel over the 170 opening (the door itself is separate)
  add(0, 8e5, wall("x", 0, -240, -85, 0, 280, [-1, 0, 0], seed + 50) + wall("x", 0, 85, 240, 0, 280, [-1, 0, 0], seed + 51) + wall("x", 0, -85, 85, 200, 280, [-1, 0, 0], seed + 52) + rail("x", 0, -240, -85, 0) + rail("x", 0, 85, 240, 0));
  // the door reveal (jambs, lintel soffit, sill): wood
  const T = PLACE.WALL_T;
  add(0, 7.9e5, box(0, T, -92, -85, 0, 200, M.doorFrame) + box(0, T, 85, 92, 0, 200, M.doorFrame) + box(0, T, -92, 92, 200, 210, M.doorFrame) + box(-3, T, -85, 85, -1, 3, M.doorFrame));
  // tie beam round the top of the walls + posts in the corners
  add(0, 7.8e5, box(-522, -514, -242, 242, 255, 280, M.doorFrame) + box(-522, 0, 236, 244, 255, 280, M.doorFrame) + box(-522, 0, -244, -236, 255, 280, M.doorFrame) + box(-6, 2, -242, 242, 255, 280, M.doorFrame));
  for (const [x, y] of [[-520, -240], [-520, 240], [0, -240], [0, 240]]) add(0, 7.7e5, box(x - 8, x + 8 * (x === 0 ? 1 : 1), y - 8, y + 8, 0, 280, M.doorFrame));
  // the hanging scroll on the north wall: painted mountains only
  add(1, CAM.depth([-150, -238, 160]), scroll(-150, -238, 160));
  // the second scroll, south wall: its left edge hides behind the dressing-table mirror (x -250 r 18), the wainscot rail (h 95) runs under it
  add(1, CAM.depth([-218, 238, 160]) + 3, scroll(-218, 238, 160, [0, -1, 0]));
}

// a hanging landscape scroll (paper, wood rollers, three painted ridges, mist): mountains only, no characters
function scroll(x, y, hc, nr = [0, 1, 0]) {
  const w = 45, h = 120, u0 = x - w / 2, u1 = x + w / 2, h0 = hc - h / 2, h1 = hc + h / 2;
  if (!vis([x, y, hc], nr)) return "";
  const P = (u, hh) => at3("y", y, u, hh), s = pr([x, y, hc]).s;
  let o = `<path d="${quadPath("y", y, u0 - 5, u1 + 5, h0 - 8, h1 + 8)}" fill="${shade(mix(M.shelf, M.curtain, 0.4), [x, y, hc], nr)}" stroke="${INK}" stroke-width="${n(lnw(s))}"/>`;
  const pap = shade(mix(M.scroll, M.paper, 0.3), [x, y, hc], nr);
  o += `<path d="${quadPath("y", y, u0, u1, h0, h1)}" fill="${pap}"/>`;
  const id = PK.uid("sc"); o += `<clipPath id="${id}"><path d="${quadPath("y", y, u0, u1, h0, h1)}"/></clipPath><g clip-path="url(#${id})">`;
  const ridge = (hb, amp, col, seed, a) => { const pts = []; for (let i = 0; i <= 8; i++) { const u = lerp(u0, u1, i / 8), hh = hb + amp * (hash(seed + i * 3.3) * 0.8 + 0.2 * Math.sin(i * 1.3)); pts.push(P(u, hh)); } const q = [P(u0, h0), ...pts, P(u1, h0)].map((p) => pr(p)); return `<path d="${D(q.map((p) => [p.x, p.y]))}" fill="${col}" opacity="${a}"/>`; };
  o += ridge(h0 + 58, 34, mix(pap, M.shelf, 0.28), 5, 0.8) + ridge(h0 + 38, 28, mix(pap, M.shelf, 0.5), 8, 0.85) + ridge(h0 + 16, 22, mix(pap, INK, 0.6), 12, 0.9);
  const m = pr(P(x, h0 + 52)); o += `<ellipse cx="${n(m.x)}" cy="${n(m.y)}" rx="${n(w * 0.45 * s)}" ry="${n(4 * s)}" fill="${mix(pap, M.paper, 0.7)}" opacity=".8"/>`;
  o += "</g>";
  for (const hh of [h0, h1]) { const a = pr(P(u0 - 4, hh)), b = pr(P(u1 + 4, hh)); o += `<path d="M${n(a.x)},${n(a.y)}L${n(b.x)},${n(b.y)}" stroke="${INK}" stroke-width="${n(3.4 * s)}" stroke-linecap="round" opacity=".85"/><path d="M${n(a.x)},${n(a.y)}L${n(b.x)},${n(b.y)}" stroke="${shade(M.bedWood, [x, y, hh], nr)}" stroke-width="${n(2.2 * s)}" stroke-linecap="round"/>`; }
  return o;
}

// ---------------------------------------------------------------- the paper door (two leaves) + the courtyard behind it + the hook and the whisk
function paperWithShadow(ax, c, u0, u1, h0, h1, pap, content, scale, extraBars, seed) {
  // paper field, the shadow content through a clip, the bars drawn over it
  const P = (u, h) => { const q = pr(at3(ax, c, u, h)); return [q.x, q.y]; };
  const clip = D(poly([at3(ax, c, u0, h0), at3(ax, c, u1, h0), at3(ax, c, u1, h1), at3(ax, c, u0, h1)]));
  let s = `<path d="${clip}" fill="${pap}"/>`;
  // fibres + a few faint tone patches (the paper must stay a clean field)
  let fd = ""; for (let i = 0; i < 12; i++) { const u = lerp(u0, u1, hash(seed + i * 3.1)), h = lerp(h0, h1, hash(seed + i * 7.3)), a = P(u, h), L = 2.4 * pr(at3(ax, c, u, h)).s, an = hash(seed + i * 9.1) * 6.28; fd += `M${n(a[0])},${n(a[1])}q${n(Math.cos(an) * L * 0.5 + 2)},${n(Math.sin(an) * L * 0.5)} ${n(Math.cos(an) * L)},${n(Math.sin(an) * L)}`; }
  s += `<path d="${fd}" stroke="${mix(pap, M.doorFrame, 0.4)}" stroke-width=".9" fill="none" opacity=".3"/>`;
  if (content) {
    const A = P(0, 0), B = P(1, 0), Cc = P(0, 1), ctx = { proj: (u, h) => P(u, h), k: pr(at3(ax, c, (u0 + u1) / 2, (h0 + h1) / 2)).s, scale, clip };
    const body = typeof content === "function" ? content(ctx) : `<g transform="matrix(${n(B[0] - A[0])} ${n(B[1] - A[1])} ${n(-(Cc[0] - A[0]))} ${n(-(Cc[1] - A[1]))} ${n(A[0])} ${n(A[1])}) scale(${scale})">${content}</g>`;
    const id = PK.uid("sh");
    s += `<clipPath id="${id}"><path d="${clip}"/></clipPath><g clip-path="url(#${id})" style="mix-blend-mode:multiply" fill="${E.shadowPaper}" opacity=".93">${body}</g>`;
  }
  return s + (extraBars || "");
}

function door(o) {
  const T = PLACE.WALL_T, X = PLACE.PAPER_DOOR.x, seed = 71, d = LS.door;
  const glow = LS.glow, pap = mix(M.door, E.doorGlow, 0.28 * glow);
  const wood = (c) => shade(M.doorFrame, c, [-1, 0, 0]), pb = 25, pt = 188, st = 5;
  const rq = (y0, y1, h0, h1) => D(poly([[X, y0, h0], [X, y1, h0], [X, y1, h1], [X, y0, h1]]));
  let out = "";
  const leaves = [[-85, 0, -1], [0, 85, 1]];
  // shadow content: the door paper spans the whole opening; the board's content lands on it once, clipped to the visible leaves
  const parts = [];
  for (const [a0, a1, dir] of leaves) {
    const sh = dir * d * 85, y0 = a0 + sh, y1 = a1 + sh;
    parts.push([y0, y1]);
    let lf = `<path d="${rq(y0, y1, 3, 195)}" fill="${wood([X, (y0 + y1) / 2, 100])}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`;
    const kc = wood([X, (y0 + y1) / 2, 12]);
    lf += `<path d="${rq(y0 + st, y1 - st, 4, pb - 1)}" fill="${mix(kc, M.paper, 0.1)}" stroke="${INK}" stroke-opacity=".5" stroke-width="1"/>`;
    lf += nestSquares("x", X, y0 + st + 1, y1 - st - 1, 6, pb - 3, 2, 1, 2.4, mix(kc, M.paper, 0.35), 0.7);
    out += lf;
  }
  // paper, shadow, bars: drawn per leaf so a leaf that has slid away takes its paper with it; the shadow content is drawn once over both papers (the same plane)
  let paperAll = "", barsAll = "";
  for (const [y0, y1] of parts) {
    const ax = "x", cw = (y1 - y0 - 2 * st) / 4, rows = 8, rh = (pt - pb) / rows;
    paperAll += `<path d="${rq(y0 + st, y1 - st, pb, pt)}" fill="${pap}"/>`;
    let bars = "";
    const barC = mix(wood([X, (y0 + y1) / 2, 100]), M.doorFrame, 0.3);
    for (let i = 1; i < 4; i++) { const u = y0 + st + i * cw; bars += `<path d="${rq(u - 0.8, u + 0.8, pb, pt)}" fill="${barC}"/>`; }
    for (let j = 1; j < rows; j++) { const h = pb + j * rh; bars += `<path d="${rq(y0 + st, y1 - st, h - 0.8, h + 0.8)}" fill="${barC}"/>`; }
    bars += nestSquares(ax, X - 2, y0 + st, y1 - st, pt - 2 * rh, pt, 4, 2, 3.6, barC, 0.9);          // the top band: square-in-square
    bars += `<path d="${rq(y0 + st, y1 - st, pb, pt)}" fill="none" stroke="${INK}" stroke-opacity=".7" stroke-width="1.2"/>`;
    barsAll += bars;
  }
  const vis0 = parts.map(([y0, y1]) => rq(y0 + st, y1 - st, pb, pt)).join("");
  // the shadow content + whisk shadow, through one clip (the visible paper)
  let shadow = "";
  const content = [o.doorShadow, o.whisk ? whiskShadowSvg(o.whisk, o.whiskDx ?? 22) : null].filter(Boolean);
  if (content.length) {
    const P = (u, h) => { const q = pr([X, u, h]); return [q.x, q.y]; };
    const A = P(0, 0), B = P(1, 0), Cc = P(0, 1), ctx = { proj: P, k: pr([X, 0, 100]).s, scale: 1, clip: vis0 };
    const id = PK.uid("ds");
    const body = content.map((c) => (typeof c === "function" ? c(ctx) : `<g transform="matrix(${n(B[0] - A[0])} ${n(B[1] - A[1])} ${n(-(Cc[0] - A[0]))} ${n(-(Cc[1] - A[1]))} ${n(A[0])} ${n(A[1])})">${c}</g>`)).join("");
    shadow = `<clipPath id="${id}"><path d="${vis0}"/></clipPath><g clip-path="url(#${id})" style="mix-blend-mode:multiply" fill="${E.shadowPaper}" opacity=".93">${body}</g>`;
  }
  // door-paper fibres + faint patches over the field
  let fib = "";
  for (const [y0, y1] of parts) for (let i = 0; i < 8; i++) { const u = lerp(y0 + st, y1 - st, hash(seed + i * 3 + y0)), h = lerp(pb, pt, hash(seed + i * 7 + y0)), a = pr([X, u, h]), L = 2.4 * a.s, an = hash(seed + i * 9 + y1) * 6.28; fib += `M${n(a.x)},${n(a.y)}q${n(Math.cos(an) * L * 0.5 + 2)},${n(Math.sin(an) * L * 0.5)} ${n(Math.cos(an) * L)},${n(Math.sin(an) * L)}`; }
  out += paperAll + `<path d="${fib}" stroke="${mix(pap, M.doorFrame, 0.4)}" stroke-width=".9" fill="none" opacity=".28"/>` + shadow + barsAll;
  add(0, 7.95e5, out, "door");
}

// the whisk as a flat silhouette in the door plane (cm, x = along, y = -h): hangs from the hook (y -92, h 175 -> the handle), shifted by dx
function whiskShadowSvg(w, dx) {
  const hy = S3.HOOK.p[1] + dx, hh = S3.HOOK.p[2];
  return `<g transform="translate(${n(hy)} ${n(-(hh - 17.5))})">${PP.silhouette("whisk", { torn: w.torn ? 1 : 0, swing: w.swing || 0, k: 1, x: 0, y: 0 })}</g>`;
}

// ---------------------------------------------------------------- the courtyard seen through the open door: sky, moon, the far study wall (window dark), side walls, packed earth, jars, a bare plum
function courtyard(o) {
  const T = PLACE.WALL_T, hole = poly([[T, -85, 0], [T, 85, 0], [T, 85, 200], [T, -85, 200]]);
  if (hole.length < 3) return;
  const id = PK.uid("cy"); let s = `<clipPath id="${id}"><path d="${D(hole)}"/></clipPath><g clip-path="url(#${id})">`;
  const hz = pr([1e5, 0, CC[2]]).y, bands = [M.sky2, mix(M.sky2, M.sky1, 0.5), M.sky1, mix(M.sky1, M.sky0, 0.5), M.sky0];
  const top = Math.min(...hole.map((p) => p[1])) - 50, bot = Math.max(...hole.map((p) => p[1])) + 50, hy = clamp(hz, top, bot);
  s += `<rect x="-50" y="${n(top)}" width="1200" height="${n(bot - top)}" fill="${M.sky0}"/>`;
  bands.forEach((c, i) => { const y1 = hy - i * 150; s += `<rect x="-50" y="${n(y1 - 150)}" width="1200" height="${n(150)}" fill="${c}"/>`; });
  // moon
  const mo = PW.moonAt(CAM, PW.MOON.el0, PW.MOON.azS3), mv = o.moon ?? 1;
  if (mo.visible && mv > 0.02) {
    const R = mo.R;
    s += PK.lightBlobs(mo.x, mo.y, [R * 2.1, R * 1.5], E.moon, [0.1 * mv, 0.16 * mv], 5, 1);
    s += `<circle cx="${n(mo.x)}" cy="${n(mo.y)}" r="${n(R)}" fill="${mix(E.moon, M.sky2, 1 - mv)}"/>`;
    for (let i = 0; i < 6; i++) s += `<ellipse cx="${n(mo.x + (hash(3 + i) - 0.5) * R * 1.1)}" cy="${n(mo.y + (hash(9 + i) - 0.5) * R * 1.1)}" rx="${n(R * (0.1 + 0.1 * hash(i)))}" ry="${n(R * (0.08 + 0.08 * hash(i + 2)))}" fill="${mix(E.moon, M.sky1, 0.3)}" opacity=".5" clip-path="none"/>`;
  }
  const G = (P3, col, nr, w = 0.8) => { const q = poly(P3, 5); return q.length < 3 ? "" : `<path d="${D(q)}" fill="${col}" stroke="${col}" stroke-width="${w}"/>`; };
  // ground: packed earth in depth bands, lit patches near the door (moon)
  const xs = [T, 60, 140, 260, 450, 800, 1250, 1700];
  for (let i = 0; i < xs.length - 1; i++) s += G([[xs[i], -480, 0], [xs[i + 1], -480, 0], [xs[i + 1], 480, 0], [xs[i], 480, 0]], mix(M.earth, M.earthLit, clamp(0.55 - i * 0.09, 0, 1) * LS.glow));
  // side walls (plaster, grey tile coping) + the far study wall with its dark lattice window
  for (const y of [-440, 440]) {
    s += G([[T, y, 0], [1700, y, 0], [1700, y, 250], [T, y, 250]], mix(M.plaster, INK, 0.2));
    s += G([[T, y, 250], [1700, y, 250], [1700, y + (y < 0 ? 24 : -24), 270], [T, y + (y < 0 ? 24 : -24), 270]], M.tile);
  }
  s += G([[1700, -440, 0], [1700, 440, 0], [1700, 440, 270], [1700, -440, 270]], mix(M.plaster, INK, 0.12));
  s += G([[1700, -440, 250], [1700, 440, 250], [1700, 440, 275], [1700, -440, 275]], M.tile);
  const fw = S3.FAR_STUDY_WINDOW; s += G([[1699, fw[1] - 70, 85], [1699, fw[1] + 70, 85], [1699, fw[1] + 70, 195], [1699, fw[1] - 70, 195]], mix(M.lattice, INK, 0.4), null, 1);
  s += `<path d="${iceCrackD(1699, fw[1] - 70, fw[1] + 70, 85, 195)}" stroke="${mix(M.lattice, M.plaster, 0.25)}" stroke-width="2" fill="none" opacity=".7"/>`;
  s += `<path d="${D(poly([[1699, fw[1] - 74, 81], [1699, fw[1] + 74, 81], [1699, fw[1] + 74, 199], [1699, fw[1] - 74, 199]], 5))}" fill="none" stroke="${M.lattice}" stroke-width="7"/>`;
  // two glazed jars + a bare plum (ink strokes)
  for (const [x, y] of [[300, -150], [330, 140]]) { const b = pr([x, y, 0]), t = pr([x, y, 62]); if (CAM.depth([x, y, 0]) > 20) s += `<path d="M${n(b.x - 16 * b.s)},${n(b.y)} C${n(b.x - 34 * b.s)},${n(b.y - 30 * b.s)} ${n(b.x - 30 * b.s)},${n(t.y + 4 * b.s)} ${n(b.x - 14 * b.s)},${n(t.y)} L${n(b.x + 14 * b.s)},${n(t.y)} C${n(b.x + 30 * b.s)},${n(t.y + 4 * b.s)} ${n(b.x + 34 * b.s)},${n(b.y - 30 * b.s)} ${n(b.x + 16 * b.s)},${n(b.y)}Z" fill="${M.jar}" stroke="${INK}" stroke-width="${n(lnw(b.s))}"/>`; }
  s += plum(650, -230, 0);
  s += "</g>";
  add(-1, 1e7, s, "court");
}
const iceCrackD = (x, u0, u1, h0, h1) => { let d = ""; const nc = 4, nr = 5; const nd = (i, j) => { const e = i === 0 || j === 0 || i === nc || j === nr; return pr([x, lerp(u0, u1, (i + (e ? 0 : (hash(i * 7.1 + j * 13.3) - 0.5) * 0.7)) / nc), lerp(h0, h1, (j + (e ? 0 : (hash(i * 5.3 + j * 11.7) - 0.5) * 0.7)) / nr)]); };
  for (let i = 0; i <= nc; i++) for (let j = 0; j <= nr; j++) for (const [a, b] of [[1, 0], [0, 1]]) { if (i + a > nc || j + b > nr) continue; const p = nd(i, j), q = nd(i + a, j + b); d += `M${n(p.x)},${n(p.y)}L${n(q.x)},${n(q.y)}`; } return d; };
function plum(x, y, h) {
  const b = pr([x, y, h]); if (CAM.depth([x, y, h]) < 20) return ""; const k = b.s;
  let s = `<path d="M${n(b.x - 5 * k)},${n(b.y)} C${n(b.x - 3 * k)},${n(b.y - 70 * k)} ${n(b.x + 6 * k)},${n(b.y - 120 * k)} ${n(b.x + 2 * k)},${n(b.y - 170 * k)} L${n(b.x + 7 * k)},${n(b.y - 172 * k)} C${n(b.x + 12 * k)},${n(b.y - 110 * k)} ${n(b.x + 5 * k)},${n(b.y - 60 * k)} ${n(b.x + 6 * k)},${n(b.y)}Z" fill="${M.plum}"/>`;
  for (let i = 0; i < 7; i++) { const r = hash(21 + i), y0 = 70 + i * 16, dir = i % 2 ? 1 : -1; s += `<path d="M${n(b.x + 3 * k)},${n(b.y - y0 * k)} q${n(dir * 30 * k)},${n(-14 * k - r * 12 * k)} ${n(dir * (50 + r * 40) * k)},${n(-30 * k - r * 20 * k)}" stroke="${M.plum}" stroke-width="${n(Math.max(1.5, 2.6 * k))}" fill="none" stroke-linecap="round"/>`; }
  return s;
}

// the hook on the outer face of the north post, the whisk on it (seen through the open door)
function hook(o) {
  const T = PLACE.WALL_T, hp = S3.HOOK.p; if (o.hook === false) return;
  const q = pr(hp), k = q.s; if (CAM.depth(hp) < 20) return;
  let s = `<path d="M${n(q.x)},${n(q.y)} q${n(-5 * k)},${n(-3 * k)} ${n(-9 * k)},${n(0)} q${n(2 * k)},${n(4 * k)} ${n(8 * k)},${n(6 * k)}" stroke="${INK}" stroke-width="${n(Math.max(2, 3 * k))}" fill="none" stroke-linecap="round" opacity=".9"/><path d="M${n(q.x)},${n(q.y)} q${n(-5 * k)},${n(-3 * k)} ${n(-9 * k)},${n(0)} q${n(2 * k)},${n(4 * k)} ${n(8 * k)},${n(6 * k)}" stroke="${M.bronze}" stroke-width="${n(Math.max(1, 1.6 * k))}" fill="none" stroke-linecap="round"/>`;
  if (o.whisk && LS.door > 0.05) s += PP.whisk({ x: q.x, y: q.y + 17.5 * k, k: k, torn: o.whisk.torn ? 1 : 0, swing: o.whisk.swing || 0 });
  add(-0.5, 1e7 - 1, s, "hook");
}

// ---------------------------------------------------------------- the canopy bed, the screen, the dressing table, the lamp stand, the window, a chest
function bed() {
  const x0 = -510, x1 = -310, y0 = -78, y1 = 78;
  // platform with a carved apron: square-in-square panels on the east and side faces + four turned feet (X3: one leg reads on the floor views)
  let plat = box(x0, x1, y0, y1, 0, 32, M.bedWood);
  const footC = mix(M.bedWood, M.paper, 0.1);
  for (const [fx, fy] of [[x0, y0], [x1 - 12, y0], [x0, y1 - 12], [x1 - 12, y1 - 12]]) plat += box(fx - (fx === x0 ? 1.5 : 0), fx + 12 + (fx === x0 ? 0 : 1.5), fy - (fy === y0 ? 1.5 : 0), fy + 12 + (fy === y0 ? 0 : 1.5), 0, 15, footC);
  let carve = ""; for (const [ax, c, a0, a1, nr] of [["x", x1, y0 + 14, y1 - 14, [1, 0, 0]], ["y", y0, x0 + 14, x1 - 14, [0, -1, 0]], ["y", y1, x0 + 14, x1 - 14, [0, 1, 0]]]) { if (!vis(at3(ax, c, (a0 + a1) / 2, 16), nr)) continue; carve += nestSquares(ax, c + (ax === "x" ? 0.3 : (c < 0 ? -0.3 : 0.3)), a0, a1, 6, 26, ax === "x" ? 4 : 6, 1, 3, mix(M.bedWood, M.paper, 0.35), 0.8); }
  add(1, boxZ(x0, x1, y0, y1, 0, 32), plat + carve, "bed");
  // mattress, quilt (soft shape: 3 fold lines, 25 cm scalloped fall over the bed side, 9 cloud scrolls of 14 cm, cream turn-down 20 cm), round bolsters
  const mat = box(x0 + 4, x1 - 2, y0 + 4, y1 - 4, 32, 40, mix(M.quilt, M.paper, 0.35));
  const qx0 = -450, qy = 76, qd = mix(M.quilt, INK, 0.3), QT = 50;
  let quilt = box(qx0, x1 - 1, -qy, qy, 40, QT, M.quilt, { faces: { "0,0,1": mix(M.quilt, M.paper, 0.1) } });
  const top = onPlane([0, 0, QT + 0.2], [1, 0, 0], [0, 1, 0]);
  if (vis([(qx0 + x1) / 2, 0, QT], [0, 0, 1])) {
    const sw = pr([-380, 0, QT]).s;
    // the cream turn-down along the head end (20 cm), folded edge shadow line
    const td = poly([[qx0, -qy, QT + 0.15], [qx0 + 20, -qy, QT + 0.15], [qx0 + 20, qy, QT + 0.15], [qx0, qy, QT + 0.15]]);
    quilt += `<path d="${D(td)}" fill="${shade(CREAM, [qx0 + 10, 0, QT], [0, 0, 1])}" stroke="${INK}" stroke-opacity=".6" stroke-width="1.2" stroke-linejoin="round"/>` + line3([qx0 + 20, -qy, QT + 0.3], [qx0 + 20, qy, QT + 0.3], qd, Math.max(1.2, sw * 0.7), 0.7);
    // 3 soft fold lines across the quilt (slightly bowed)
    for (const fx of [-405, -363, -328]) { let d = ""; for (let i = 0; i <= 8; i++) { const yy = lerp(-qy + 4, qy - 4, i / 8), q = pr([fx + Math.sin(i * 0.9 + fx) * 3, yy, QT + 0.3]); d += (i ? "L" : "M") + `${n(q.x)},${n(q.y)}`; } quilt += `<path d="${d}" stroke="${qd}" stroke-width="${n(Math.max(1.3, sw * 0.8))}" fill="none" stroke-linecap="round" opacity=".7"/>`; }
    // 9 cloud scrolls (3 x 3), each once
    const cg = shade(GOLD, [-370, 0, QT], [0, 0, 1]);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) quilt += cloudScroll(top, -420 + i * 36 + 4, -44 + j * 44, 14, cg, 1.5, j === 1 ? -1 : 1);
  }
  // the 25 cm scalloped fall over the bed side (south, north) and the foot end
  const fallS = (ax, c, a0, a1, nr, off) => {
    if (!vis(at3(ax, c, (a0 + a1) / 2, 40), nr)) return "";
    const pts = scallopPts(ax, c + off, a0, a1, QT - 0.5, QT - 25, 7), q = poly(pts), cc = shade(qd, at3(ax, c, (a0 + a1) / 2, 40), nr);
    if (q.length < 3) return "";
    let o = `<path d="${D(q)}" fill="${cc}" stroke="${INK}" stroke-opacity=".8" stroke-width="1.3" stroke-linejoin="round"/>`;
    const edge = pts.slice(2).map((p) => pr(p)); o += `<path d="M${edge.map((e) => `${n(e.x)},${n(e.y)}`).join("L")}" fill="none" stroke="${shade(GOLD, at3(ax, c, (a0 + a1) / 2, 40), nr)}" stroke-width="${n(Math.max(1.2, 0.9 * edge[0].s))}" stroke-linejoin="round"/>`;
    return o;
  };
  quilt += fallS("y", -qy, qx0, x1 - 1, [0, -1, 0], -2.6) + fallS("y", qy, qx0, x1 - 1, [0, 1, 0], 2.6) + fallS("x", x1 - 1, -qy, qy, [1, 0, 0], 2.6);
  const pil = [-1, 1].map((sg) => bolster([-478, sg * 40, 49], 55, 9, "#e9dcc0", "#cdbd9c", "#b8334a")).join("");
  add(1, boxZ(x0, x1, y0, y1, 30, 40), mat, "bed");
  add(1, boxZ(qx0, x1, y0, y1, 40, 50) - 1, quilt + pil, QF ? "quilt" : "bed");
  // headboard (carved panel) + 4 posts (3 grain lines each) + the canopy frame and the cloud-scallop valance
  add(1, boxZ(-512, -504, y0, y1, 0, 120), box(-514, -504, y0, y1, 0, 125, M.bedWood) + (vis([-503, 0, 80], [1, 0, 0]) ? nestSquares("x", -503.6, -66, 66, 56, 112, 6, 2, 3, mix(M.bedWood, M.paper, 0.3), 0.8) : ""), "bed");
  const gc = mix(M.bedWood, INK, 0.55);
  for (const [x, y] of [[-512, -78], [-512, 78], [-312, -78], [-312, 78]]) add(1, boxZ(x - 3, x + 3, y - 3, y + 3, 0, 210), box(x - 3.5, x + 3.5, y - 3.5, y + 3.5, 0, 212, M.bedWood) + grain(x, y, 3.5, 0, 212, gc), "post");
  const ctop = box(-516, -306, -82, 82, 207, 216, M.bedWood);
  let val = ""; for (const [ax, c, a0, a1, nr] of [["x", -306, -82, 82, [1, 0, 0]], ["y", -82, -516, -306, [0, -1, 0]], ["y", 82, -516, -306, [0, 1, 0]]]) {
    if (!vis(at3(ax, c, (a0 + a1) / 2, 195), nr)) continue; const mc = at3(ax, c, (a0 + a1) / 2, 195), col = shade(VALANCE, mc, nr);
    const pts = scallopPts(ax, c, a0, a1, 207, 185, 7), q = poly(pts); if (q.length < 3) continue;
    const edge = pts.slice(2).map((p) => pr(p)), k0 = edge[0].s;
    val += `<path d="${D(q)}" fill="${col}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`
      + `<path d="M${edge.map((e) => `${n(e.x)},${n(e.y)}`).join("L")}" fill="none" stroke="${shade(GOLD, mc, nr)}" stroke-width="${n(Math.max(1.6, 1.2 * k0))}" stroke-linejoin="round"/>`
      + line3(at3(ax, c, a0, 205), at3(ax, c, a1, 205), shade(GOLD, mc, nr), Math.max(1.2, 0.7 * k0), 0.8);
  }
  add(1, boxZ(-516, -306, -82, 82, 207, 216) - 90, ctop + val, "canopy");
  // curtains tied back: crimson #7a2f4a, 6 fold lines, a gold tie-back rope with a 30 cm tassel
  const drape = (ax, c, uPost, sd, nr, hi) => {
    if (!vis(at3(ax, c, uPost + sd * 14, 120), nr)) return;
    const tie = 112, wTop = 38, wTie = 12, wBot = 30, h1 = 205, h0 = 34, col = shade(M.curtain, at3(ax, c, uPost, 120), nr);
    const p = [at3(ax, c, uPost, h1), at3(ax, c, uPost + sd * wTop, h1), at3(ax, c, uPost + sd * (wTie + 6), tie + 30), at3(ax, c, uPost + sd * wTie, tie), at3(ax, c, uPost + sd * (wBot - 4), tie - 40), at3(ax, c, uPost + sd * wBot, h0), at3(ax, c, uPost, h0)];
    let s = `<path d="${D(poly(p))}" fill="${col}" stroke="${mix(col, CRIMSON_D, 0.7)}" stroke-width="1.8" stroke-linejoin="round"/>`;
    const fold = mix(col, CRIMSON_D, 0.65);
    for (let i = 1; i <= 6; i++) { const f = i / 7; s += `<path d="${D(poly([at3(ax, c, uPost + sd * wTop * f, h1), at3(ax, c, uPost + sd * (wTie + 6) * f, tie + 30), at3(ax, c, uPost + sd * wTie * f, tie), at3(ax, c, uPost + sd * wBot * f, h0)]).slice(0)).replace(/Z$/, "")}" fill="none" stroke="${fold}" stroke-width="1.2" opacity="${i % 2 ? 0.75 : 0.5}"/>`; }
    const a = pr(at3(ax, c, uPost + sd * wTie * 0.5, tie)), a0 = pr(at3(ax, c, uPost + sd * 1, tie)), a1 = pr(at3(ax, c, uPost + sd * wTie, tie)), k = a.s, rope = shade(GOLD, at3(ax, c, uPost, tie), nr), ropeD = mix(rope, INK, 0.5);
    s += `<path d="M${n(a0.x)},${n(a0.y)} Q${n(a.x)},${n(a.y + 2 * k)} ${n(a1.x)},${n(a1.y)}" stroke="${ropeD}" stroke-width="${n(Math.max(3.5, 2.6 * k))}" fill="none" stroke-linecap="round"/><path d="M${n(a0.x)},${n(a0.y)} Q${n(a.x)},${n(a.y + 2 * k)} ${n(a1.x)},${n(a1.y)}" stroke="${rope}" stroke-width="${n(Math.max(2, 1.4 * k))}" fill="none" stroke-linecap="round"/>`;
    // the 30 cm tassel: cord 8, knot 4, fringe 18 (flared, 5 strands)
    const tx = a.x, ty = a.y + 1.5 * k, tk = Math.max(k, 0.8);
    s += `<path d="M${n(tx)},${n(ty)} l0,${n(8 * tk)}" stroke="${rope}" stroke-width="${n(Math.max(1.6, 0.9 * tk))}"/>`
      + `<ellipse cx="${n(tx)}" cy="${n(ty + 10 * tk)}" rx="${n(2.1 * tk)}" ry="${n(2.4 * tk)}" fill="${rope}" stroke="${INK}" stroke-width="1"/>`
      + `<path d="M${n(tx - 2.2 * tk)},${n(ty + 12.4 * tk)} L${n(tx + 2.2 * tk)},${n(ty + 12.4 * tk)} L${n(tx + 4 * tk)},${n(ty + 30 * tk)} L${n(tx - 4 * tk)},${n(ty + 30 * tk)}Z" fill="${rope}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>`;
    for (let i = -2; i <= 2; i++) s += `<path d="M${n(tx + i * 0.6 * tk)},${n(ty + 13 * tk)} L${n(tx + i * 1.6 * tk)},${n(ty + 29.5 * tk)}" stroke="${ropeD}" stroke-width="${n(Math.max(0.8, 0.3 * tk))}" opacity=".8"/>`;
    add(1, CAM.depth(at3(ax, c, uPost, 120)) - 5, s, "curtain");
  };
  drape("y", -80, -312, -1, [0, 1, 0]); drape("y", -80, -512, 1, [0, 1, 0]); drape("y", 80, -312, -1, [0, -1, 0]); drape("y", 80, -512, 1, [0, -1, 0]);
  drape("x", -308, -80, 1, [-1, 0, 0]); drape("x", -308, 80, -1, [-1, 0, 0]);
}

function screenItem(o) {
  const sc = PLACE.PAPER_SCREEN, y = sc.y, x0 = -510, x1 = -290, nr = [0, 1, 0], seed = 91;
  const wood = (c) => shade(M.doorFrame, c, nr);
  let s = "";
  // 3 panels (frame 6 cm, stiles at -436.7 / -363.3), feet, lower lattice strip 25 cm (square-in-square), paper, ice-crack top transom
  s += box(x0 - 2, x0 + 8, y - 8, y + 8, 0, 8, M.doorFrame) + box(x1 - 8, x1 + 2, y - 8, y + 8, 0, 8, M.doorFrame);
  const quad = (u0, u1, h0, h1, col, yy = y + 1, w = 1.4) => `<path d="${quadPath("y", yy, u0, u1, h0, h1)}" fill="${col}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const bnd = [x0, lerp(x0, x1, 1 / 3), lerp(x0, x1, 2 / 3), x1];
  if (vis([-400, y, 100], nr)) {
    s += quad(x0, x1, 8, 190, wood([-400, y, 100]));
    const [pu0, pu1, ph0, ph1] = [-502, -298, 42, 168], pap = shade(M.screen, [-400, y, 100], nr), fw = wood([-400, y, 100]), lat = mix(M.doorFrame, M.paper, 0.35);
    for (let i = 0; i < 3; i++) { const a = bnd[i] + 3, b = bnd[i + 1] - 3;
      s += quad(a, b, 14, 39, shade(mix(M.doorFrame, M.paper, 0.1), [(a + b) / 2, y, 25], nr), y + 1.1, 1.1) + nestSquares("y", y + 1.3, a + 4, b - 4, 15, 38, 3, 1, 2.6, lat, 0.8); }
    let bars = "";
    for (let i = 0; i < 3; i++) bars += iceCrack("y", y + 1.5, bnd[i] + 3, bnd[i + 1] - 3, 170, 188, seed + i * 7, 5, 1, mix(M.doorFrame, M.paper, 0.2), 1.2);
    bars += quad(x0 + 3, x1 - 3, 39, 45, fw, y + 1.6, 1.2) + quad(x0 + 3, x1 - 3, 168, 172, fw, y + 1.6, 1.2);
    for (let i = 0; i < 4; i++) { const a = i === 0 ? x0 : bnd[i] - 3, b = i === 3 ? x1 : bnd[i] + 3; bars += quad(a, i === 0 ? x0 + 6 : (i === 3 ? x1 : b), 8, 190, fw, y + 1.7, 1.2).replace(/$/, ""); if (i === 3) bars += quad(x1 - 6, x1, 8, 190, fw, y + 1.7, 1.2); }
    bars += `<path d="${quadPath("y", y + 1.4, pu0, pu1, ph0, ph1)}" fill="none" stroke="${INK}" stroke-opacity=".7" stroke-width="1.4"/>`;
    s += paperWithShadow("y", y + 1.3, pu0, pu1, ph0, ph1, pap, o.screenShadow, 1.15, bars, seed);
  }
  add(1, CAM.depth([-400, y, 95]), s, "screen");
}

function dresser(o) {
  const dc = S3.DRESSER, [cx, cy] = dc.c, x0 = cx - 75, x1 = cx + 75, y0 = 190, y1 = 240, nr = [0, -1, 0];
  let s = "";
  for (const [x, y] of [[x0 + 2, y0 + 2], [x1 - 7, y0 + 2], [x0 + 2, y1 - 7], [x1 - 7, y1 - 7]]) s += box(x, x + 5, y, y + 5, 0, 66, M.dresser);
  s += box(x0 - 3, x1 + 3, y0 - 3, y1, 71, 75, mix(M.dresser, M.bedWood, 0.4));
  s += box(x0, x1, y0, y1, 58, 71, M.dresser, { face: { "0,-1,0": (q, P) => {
    let d = ""; for (let i = 0; i < 3; i++) { const u0 = x0 + 6 + i * 47, u1 = u0 + 41; d += `<path d="${quadPath("y", y0 - 0.3, u0, u1, 60, 69)}" fill="${shade(mix(M.dresser, M.paper, 0.08), [u0 + 20, y0, 64], nr)}" stroke="${INK}" stroke-width="1.1" stroke-opacity=".7"/>`;
      const p = pr([u0 + 20.5, y0 - 0.6, 64.5]), k = p.s; d += `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(Math.max(2.5, 1.6 * k))}" ry="${n(Math.max(2.5, 1.6 * k))}" fill="${M.bronze}" stroke="${INK}" stroke-width="1"/>`; } return d; } } });
  s += box(x0 + 5, x1 - 5, y0 + 4, y1 - 4, 20, 22, M.bedWood);                                         // the lower shelf
  // comb, powder box (lid), mirror stand
  s += box(cx + 40, cx + 50, 205, 209, 75, 76, M.comb);
  s += box(cx - 38, cx - 28, 206, 216, 75, 80, M.powder, { faces: { "0,0,1": mix(M.powder, M.paper, 0.2) } });
  s += box(cx - 11, cx + 11, 207, 219, 75, 79, M.bedWood) + box(cx - 2.5, cx + 2.5, 211, 216, 79, 84, M.bedWood);
  add(1, boxZ(x0, x1, y0, y1, 0, 75), s, "dresser");
  // the round bronze mirror: disc in the plane y = 212, facing north; a cloud-shaped bracket behind its lower half
  const mc = dc.mirror.c, r = dc.mirror.r;
  const disc = (n0) => Array.from({ length: n0 }, (_, i) => { const a = i / n0 * Math.PI * 2; return [mc[0] + Math.cos(a) * r, mc[1] - 1.2, mc[2] + Math.sin(a) * r]; });
  if (vis(mc, [0, -1, 0])) {
    const cr3 = (a, rr, dz = 0) => [mc[0] + Math.cos(a) * rr, mc[1] + 0.6, mc[2] + Math.sin(a) * rr + dz];
    const stand = poly(Array.from({ length: 21 }, (_, i) => cr3(Math.PI + Math.PI * i / 20, r + 3.8)).concat([[mc[0] + 9, mc[1] + 0.6, mc[2] - r - 4], [mc[0] - 9, mc[1] + 0.6, mc[2] - r - 4]])), sk = pr([mc[0], mc[1] + 0.6, mc[2] - r]).s;
    let m = stand.length < 3 ? "" : `<path d="${D(stand)}" fill="${shade(M.bedWood, mc, [0, -1, 0])}" stroke="${INK}" stroke-width="${n(lnw(sk))}" stroke-linejoin="round"/>` + [215, 250, 290, 325].map((dg) => { const q = pr(cr3(dg * Math.PI / 180, r + 1.9)); return `<circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(Math.max(2, 0.9 * q.s))}" fill="${shade(GOLD, mc, [0, -1, 0])}" stroke="${INK}" stroke-width="1" stroke-opacity=".7"/>`; }).join("");
    m += [-1, 1].map((sg) => { const A = pr([mc[0] + sg * 2, mc[1] + 1, mc[2] - r - 2]), B = pr([mc[0] + sg * r * 0.95, mc[1] + 1, mc[2] - r * 0.25]); return `<path d="M${n(A.x)},${n(A.y)} Q${n(A.x + sg * (B.x - A.x) * 0.2)},${n(B.y + (A.y - B.y) * 0.4)} ${n(B.x)},${n(B.y)}" stroke="${INK}" stroke-width="${n(Math.max(5, 3.6 * A.s))}" fill="none" stroke-linecap="round"/><path d="M${n(A.x)},${n(A.y)} Q${n(A.x + sg * (B.x - A.x) * 0.2)},${n(B.y + (A.y - B.y) * 0.4)} ${n(B.x)},${n(B.y)}" stroke="${shade(M.bedWood, mc, [0, -1, 0])}" stroke-width="${n(Math.max(3, 2.4 * A.s))}" fill="none" stroke-linecap="round"/>`; }).join("");
    m += mirrorDisc(o.mirror, mc, r);
    add(1, CAM.depth(mc) - 2, m, "mirror");
  }
  // stool + candle
  s = box(cx - 15, cx + 15, 135, 165, 40, 45, M.bedWood) + [[-12, 138], [10, 138], [-12, 160], [10, 160]].map(([dx, dy]) => box(cx + dx, cx + dx + 3, dy, dy + 3, 0, 40, M.bedWood)).join("");
  add(1, boxZ(cx - 15, cx + 15, 135, 165, 0, 45), s, "stool");
  const cp = dc.candle, cq = pr(cp), ck = cq.s;
  if (CAM.depth(cp) > 25) add(1, CAM.depth(cp) - 3, PP.candle({ x: cq.x, y: cq.y, k: ck, level: LS.candle, t: LS.t, handle: false }), "candle");
}

// the mirror disc: bronze, a rim ring, a highlight crescent; the reflection (screen px, as seen) reversed about the disc, toned, clipped
function mirrorDisc(content, mc, r) {
  const ring = poly(Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2; return [mc[0] + Math.cos(a) * r, mc[1] - 1.2, mc[2] + Math.sin(a) * r]; }));
  if (ring.length < 8) return "";
  const c = pr([mc[0], mc[1] - 1.2, mc[2]]), k = c.s, wm = Math.max(LS.candle, LS.lamp) * 0.5, bz = mix(shade(M.bronze, mc, [0, -1, 0]), E.candlePool, wm), hi = mix(shade(M.bronzeHi, mc, [0, -1, 0]), E.candle, wm);
  const inner = poly(Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2; return [mc[0] + Math.cos(a) * (r - 3), mc[1] - 1.3, mc[2] + Math.sin(a) * (r - 3)]; }));
  const id = PK.uid("mr"), bb = bboxOf(ring);
  let s = `<path d="${D(ring)}" fill="${mix(bz, INK, 0.25)}" stroke="${INK}" stroke-width="${n(lnw(k))}"/><path d="${D(inner)}" fill="${bz}"/>`;
  s += `<clipPath id="${id}"><path d="${D(inner)}"/></clipPath><g clip-path="url(#${id})">`;
  s += `<path d="M${n(c.x - r * 0.8 * k)},${n(c.y - r * 0.2 * k)} Q${n(c.x - r * 0.3 * k)},${n(c.y - r * 0.95 * k)} ${n(c.x + r * 0.55 * k)},${n(c.y - r * 0.6 * k)} Q${n(c.x - r * 0.1 * k)},${n(c.y - r * 0.5 * k)} ${n(c.x - r * 0.8 * k)},${n(c.y - r * 0.2 * k)}Z" fill="${hi}" opacity=".55"/>`;
  s += `<ellipse cx="${n(c.x)}" cy="${n(c.y)}" rx="${n(r * 0.14 * k)}" ry="${n(r * 0.14 * k)}" fill="${mix(bz, INK, 0.3)}" opacity=".5"/>`;
  if (content) s += `<g transform="translate(${n(2 * c.x)} 0) scale(-1 1)" opacity=".92">${content}</g><rect x="${n(bb[0])}" y="${n(bb[1])}" width="${n(bb[2] - bb[0])}" height="${n(bb[3] - bb[1])}" fill="${mix(M.bronze, INK, 0.2)}" opacity=".38" style="mix-blend-mode:multiply"/>`;
 s += "</g>";
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8, q = pr([mc[0] + Math.cos(a) * (r - 1.5), mc[1] - 1.5, mc[2] + Math.sin(a) * (r - 1.5)]); s += `<circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(Math.max(2.2, 1.25 * k))}" fill="${hi}" stroke="${INK}" stroke-width="1" stroke-opacity=".75"/>`; }
  s += `<path d="${D(inner)}" fill="none" stroke="${hi}" stroke-width="${n(Math.max(1, 0.5 * k))}" opacity=".7"/>`;
  return s;
}
export function mirrorGeom(view) { const cam = PW.camera(typeof view === "string" ? PW.view(view) : view), mc = S3.DRESSER.mirror.c, q = cam.project([mc[0], mc[1] - 1.2, mc[2]]); return { x: q.x, y: q.y, r: S3.DRESSER.mirror.r * q.s }; }
export function mirror(view, content, o = {}) {
  const v = typeof view === "string" ? PW.view(view) : view; CAM = PW.camera(v); CC = CAM.C; AMB = o.amb ?? 0.55; LS = { lamp: o.lamp ?? 0, candle: o.candle ?? 1, glow: 0, dawn: 0, door: 0, t: o.t || 0 };
  palette(clamp(o.lamp ?? 0)); return mirrorDisc(content, S3.DRESSER.mirror.c, S3.DRESSER.mirror.r);
}

function lampItem(o) {
  const lp = S3.LAMP.c, q = pr([lp[0], lp[1], 0]), k = q.s;
  if (CAM.depth([lp[0], lp[1], 40]) < 80) return;   // a camera beside the stand (shot 41) is not inside the lamp
  const lv = LS.lamp > 0.02 ? PW.lampLevel(LS.lamp, LS.t) : 0;
  add(1, CAM.depth([lp[0], lp[1], 40]), PP.lampStand({ x: q.x, y: q.y, k, level: o.lampFallen ? 0 : lv, t: LS.t, fallen: o.lampFallen ? 1 : 0 }), "lamp");
}

function windowItem() {
  const wc = S3.WINDOW.c[0], x0 = wc - 60, x1 = wc + 60, h0 = 90, h1 = 200, y = 240, nr = [0, -1, 0], seed = 17;
  if (!vis([wc, y, 145], nr)) return;
  const pap = mix(M.paper, E.doorGlow, 0.1 * (1 - LS.dawn)), pc = shade(pap, [wc, y, 145], nr), lit = LS.dawn > 0 ? mix(pc, M.paper, 0.4 * LS.dawn) : pc;
  let s = `<path d="${quadPath("y", y - 0.5, x0 - 6, x1 + 6, h0 - 6, h1 + 6)}" fill="${shade(M.doorFrame, [wc, y, 145], nr)}" stroke="${INK}" stroke-width="2"/><path d="${quadPath("y", y - 1, x0, x1, h0, h1)}" fill="${lit}"/>`;
  s += iceCrack("y", y - 1.5, x0, x1, h0, h1, seed, 7, 9, shade(M.lattice, [wc, y, 145], nr), 1.5);
  s += `<path d="${quadPath("y", y - 1, x0, x1, h0, h1)}" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
  add(0, 7.9e5, s, "window");
}

function rug() {
  // the rug at the bed foot (X3): crimson field, a cream border band with a cloud scroll every 22 cm (each drawn once), inner gold line
  const x0 = -300, x1 = -170, y0 = -70, y1 = 70, col = mix(mix(M.quilt, CRIMSON, 0.55), M.mat, 0.12), s0 = shade(col, [-235, 0, 1.2], [0, 0, 1]);
  if (!vis([-235, 0, 1.2], [0, 0, 1])) return;
  const Z = 1.2, Q = (a, b, c, d, z) => D(poly([[a, b, z], [c, b, z], [c, d, z], [a, d, z]]));
  let s = `<path d="${Q(x0, y0, x1, y1, Z)}" fill="${shade(mix(CREAM, GOLD, 0.3), [-235, 0, 1.2], [0, 0, 1])}" stroke="${INK}" stroke-width="1.4" stroke-opacity=".7"/>`;
  s += `<path d="${Q(x0 + 14, y0 + 14, x1 - 14, y1 - 14, 1.3)}" fill="${s0}"/>`;
  s += `<path d="${Q(x0 + 22, y0 + 22, x1 - 22, y1 - 22, 1.4)}" fill="none" stroke="${shade(GOLD, [-235, 0, 1.4], [0, 0, 1])}" stroke-width="${n(clamp(1.2 * pr([-235, 0, 1.4]).s, 1.2, 4))}"/>`;
  s += `<path d="${Q(x0 + 44, y0 + 40, x1 - 44, y1 - 40, 1.4)}" fill="${mix(s0, INK, 0.2)}" opacity=".8"/>`;
  const pt = onPlane([0, 0, 1.5], [1, 0, 0], [0, 1, 0]), cg = shade(mix(CRIMSON, INK, 0.1), [-235, 0, 1.5], [0, 0, 1]);
  const along = (a0, a1, b, step, fl) => { let o = ""; const m = Math.round((a1 - a0) / step); for (let i = 0; i < m; i++) o += cloudScroll(pt, a0 + (i + 0.5) * (a1 - a0) / m - 3, b, 9, cg, 1.5, fl); return o; };
  s += along(x0 + 10, x1 - 10, y0 + 7, 22, 1) + along(x0 + 10, x1 - 10, y1 - 7, 22, -1);
  const down = (b0, b1, a, step, fl) => { let o = ""; const m = Math.round((b1 - b0) / step); for (let i = 0; i < m; i++) o += cloudScroll(pt, a, b0 + (i + 0.5) * (b1 - b0) / m, 9, cg, 1.5, fl); return o; };
  s += down(y0 + 16, y1 - 16, x0 + 7, 22, 1) + down(y0 + 16, y1 - 16, x1 - 7, 22, -1);
  add(0, 6.5e5, s, "rug");
}
function chest() {
  const x0 = -150, x1 = -85, y0 = -232, y1 = -190;
  const s = box(x0, x1, y0, y1, 0, 46, M.dresser, { face: { "0,1,0": (q, P) => nestSquares("y", y1 + 0.3, x0 + 6, x1 - 6, 8, 38, 3, 1, 3, mix(M.dresser, M.paper, 0.3), 0.8) } }) + box(x0 - 1, x1 + 1, y0 - 1, y1 + 1, 46, 50, M.bedWood);
  add(1, boxZ(x0, x1, y0, y1, 0, 50), s, "chest");
}

// a blue-and-white jar (screen-facing sprite): foot at the base point, height H cm; white glaze #e8eef2, blue bands + petals #3f5f94; drawn once
function jarBlue(P3, H, nr, seed) {
  if (CAM.depth(P3) < 25) return "";
  const b = pr(P3), k = b.s * H, wf = (t) => { const pts = [[0, 0.2], [0.18, 0.31], [0.42, 0.4], [0.7, 0.3], [0.86, 0.15], [0.93, 0.17], [1, 0.2]]; for (let i = 0; i < pts.length - 1; i++) if (t <= pts[i + 1][0]) { const u = (t - pts[i][0]) / (pts[i + 1][0] - pts[i][0]); return lerp(pts[i][1], pts[i + 1][1], (1 - Math.cos(u * Math.PI)) / 2); } return 0.2; };
  const side = (t0, t1, inset = 1, m = 14) => Array.from({ length: m + 1 }, (_, i) => t0 + (t1 - t0) * i / m).map((t) => [wf(t) * inset, t]);
  const poly2 = (t0, t1, inset = 1) => { const a = side(t0, t1, inset), L = a.map(([w, t]) => `${n(b.x - w * k)},${n(b.y - t * k)}`), R = a.slice().reverse().map(([w, t]) => `${n(b.x + w * k)},${n(b.y - t * k)}`); return "M" + L.concat(R).join("L") + "Z"; };
  const white = shade("#e8eef2", P3, nr), blue = shade("#3f5f94", P3, nr);
  let o = `<path d="${poly2(0, 1)}" fill="${white}" stroke="${INK}" stroke-opacity=".85" stroke-width="${n(Math.max(1.4, 0.05 * k))}" stroke-linejoin="round"/>`;
  o += `<path d="${poly2(0.07, 0.15, 0.97)}" fill="${blue}"/><path d="${poly2(0.68, 0.76, 0.97)}" fill="${blue}"/><path d="${poly2(0.94, 1, 1)}" fill="${blue}"/>`;
  for (let i = -1; i <= 1; i++) o += `<ellipse cx="${n(b.x + i * 0.15 * k)}" cy="${n(b.y - 0.42 * k)}" rx="${n(0.045 * k)}" ry="${n(0.09 * k)}" fill="${blue}"/>`;
  return o;
}
function shelf() {
  const yc = -160, hh = 140, nr = [-1, 0, 0], c = [-6, yc, hh];
  if (!vis(c, nr)) return;
  let s = box(-9, 0, yc - 45, yc + 45, hh - 10, hh - 7, M.bedWood) + box(-12, 0, yc - 45, yc + 45, hh, hh + 3, M.bedWood);
  for (const sg of [-1, 1]) s += box(-8, -1, yc + sg * 36 - 1.5, yc + sg * 36 + 1.5, hh - 10, hh, M.bedWood);
  for (const [dy, H] of [[-28, 24], [0, 30], [28, 18]]) s += jarBlue([-6, yc + dy, hh + 3], H, nr, dy);
  add(1, CAM.depth([-6, yc, hh]), s, "shelf");
}

// ---------------------------------------------------------------- the light layer: pools on the floor (under the people), halos in the air (over them, faces cut out)
// the moon through the door: ONE flat cool shape on the floor (#bcd8ff at 35 %, 2.4 x 1.6 m, no blur) with the door lattice as shadow lines; fades when the lamp makes the room warm
function moonPatch() {
  const a = 0.35 * LS.glow * (1 - 0.85 * WARMW) * (0.7 + 0.3 * (1 - LS.dawn)); if (a < 0.01) return "";
  const hw = lerp(77, 85, LS.door), far = 80 + 0.2 * LS.door * 20, L = 240, z = 0.3;
  const q = poly([[4, -hw, z], [4, hw, z], [-L, far, z], [-L, -far, z]]); if (q.length < 3) return "";
  let o = `<path d="${D(q)}" fill="${E.doorGlow}" opacity="${n(a)}"/>`, sh = mix(M.bfloor, INK, 0.45);
  const sk = clamp(pr([-100, 0, 0]).s * 0.9, 1.5, 3.2);
  for (let i = 1; i < 4; i++) { const yy = lerp(-hw, hw, i / 4); o += line3([4, yy, z + 0.1], [-L, yy * far / hw, z + 0.1], sh, sk, 0.55 * (1 - LS.door)); }
  for (let j = 0; j < 8; j++) { const x = -22 - j * 30, yy = lerp(hw, far, (4 - x) / (L + 4)); o += line3([x, -yy, z + 0.1], [x, yy, z + 0.1], sh, sk, 0.5 * (1 - LS.door)); }
  return o;
}
function pools(S) {
  const pool = (P, rcm, col, a, k) => {
    const pts = [[P[0] - rcm, P[1], 0], [P[0] + rcm, P[1], 0], [P[0], P[1] - rcm, 0], [P[0], P[1] + rcm, 0]].map(pr), c = pr([P[0], P[1], 0]);
    if (CAM.depth([P[0], P[1], 0]) < 30) return "";
    const rx = (Math.max(...pts.map((p) => p.x)) - Math.min(...pts.map((p) => p.x))) / 2, ry = (Math.max(...pts.map((p) => p.y)) - Math.min(...pts.map((p) => p.y))) / 2;
    return floorPool({ x: c.x, y: c.y, rx, ry, col, a, k });
  };
  let s = "";
  if (LS.lamp > 0.02) s += pool([-330, -105], 190, E.lampPool, 0.5, PW.lampLevel(LS.lamp, LS.t));
  if (LS.candle > 0.02) s += pool([-250, 170], 120, E.candlePool, 0.5, LS.candle);
  if (LS.glow > 0.02) s += moonPatch();
  if (LS.dawn > 0.02) s += pool([-120, 190], 150, M.paper, 0.5, LS.dawn);
  add(0, 7e5, s, "pools");
}
function halos(o) {
  let s = ""; const faces = o.faces || [];
  if (LS.lamp > 0.02 && !o.lampFallen) { const q = pr([S3.LAMP.c[0], S3.LAMP.c[1], 94]); if (CAM.depth([S3.LAMP.c[0], S3.LAMP.c[1], 94]) > 25) s += air({ x: q.x, y: q.y, r: q.s * 70, col: E.lampPool, a: 0.28 * PW.lampLevel(LS.lamp, LS.t), faces }); }
  if (LS.candle > 0.02) { const cp = S3.DRESSER.candle, q = pr([cp[0], cp[1], cp[2] + 6]); if (CAM.depth(cp) > 25) s += air({ x: q.x, y: q.y, r: q.s * 46, col: E.candlePool, a: 0.28 * LS.candle, faces }); }
  return s;
}

// ---------------------------------------------------------------- the public call
export function bedroom(view, t = 0, o = {}) {
  if (o.th != null || o.dawn != null) PK.mood(o.th ?? PK.threat(), o.dawn ?? PK.dawnAmt());
  const v = typeof view === "string" ? PW.view(view) : view; CAM = PW.camera(v); CC = CAM.C; OUT = []; SPLIT = o.split || 0; QF = !!o.quiltFront;
  const dawn = clamp(o.dawn ?? PK.dawnAmt()), moon = o.moon ?? (1 - dawn);
  LS = { lamp: clamp(o.lamp ?? 0), candle: clamp(o.candle ?? 0), glow: clamp(o.glow ?? moon), dawn, door: clamp(o.door ?? 0), t };
  palette(clamp(LS.lamp * (1 - 0.7 * dawn)), clamp(LS.lamp * 2.4 * (1 - 0.7 * dawn)), 0.3 * clamp(1 - LS.lamp * 3 - LS.candle) * (1 - dawn));
  AMB = 0.4 + 0.2 * clamp(LS.lamp + LS.candle) + 0.12 * LS.glow + 0.2 * dawn + 0.15 * WARMW + 0.1 * (1 - clamp(LS.lamp + LS.candle)) * (1 - dawn);   // lamp out: the moon-lit room stays readable (mean luma >= 22 %)
  shell(); windowItem(); pools(); rug(); door(o); if (LS.door > 0.02) courtyard(o); hook(o);
  bed(); screenItem(o); dresser(o); lampItem(o); chest(); shelf();
  OUT.sort((a, b) => a.rank - b.rank || b.z - a.z);
  let back = "", mid = "", front = "";
  for (const it of OUT) {
    if (it.tag === "quilt") mid += it.svg;
    else if (it.rank >= 1 && it.z < 90) front += it.svg;
    else if (SPLIT && it.rank >= 1 && it.z < SPLIT) mid += it.svg;
    else back += it.svg;
  }
  const at = {}, pts = { ...Object.fromEntries(Object.entries(PW.ANCHORS).filter(([k]) => k.startsWith("s3"))), ...Object.fromEntries(Object.entries(S3.SPOTS).map(([k, p]) => ["spot_" + k, [p[0], p[1], 0]])) };
  for (const [k, p] of Object.entries(pts)) { const q = pr(p); at[k] = { x: q.x, y: q.y, kcm: q.s, khh: 25.5 * q.s, k: 25.5 * q.s }; }
  return { back, mid, front, light: halos(o), at, cam: CAM, k: (x, y, h = 0) => 25.5 * pr([x, y, h]).s, view: v, name: v.name || "", glow: LS.glow };
}
