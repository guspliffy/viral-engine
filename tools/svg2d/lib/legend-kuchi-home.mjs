// Kuchisake-onna (Japan 1979, legend): S3 THE HOME INSIDE (builder C / K7, 10 Dec 2026). Genkan, the paper (shoji-lattice) front door seen from inside, the raised tatami room, the pendant lamp
// that goes off, the bar across the door, the 2.5 cm gap under the door and the PAPER-SHADOW plane. One 3D plan, drawn through KW.camera (legend-kuchi-world.mjs). Design: design/DESIGN-SETS.md 1 (S3), 2, 3 (H-*).
// Colours ONLY from LK.M / LK.E (mix of two keys is the only colour maths; no hex here). Hash seeds only, no random, no clock. Whole frame sharp. People / creature are NOT here (the board draws them at S.at).
// ============================== USAGE ==============================
//   import * as KH from "./legend-kuchi-home.mjs"; import * as LK from "./legend-kuchi-look.mjs"; import * as KP from "./legend-kuchi-props.mjs";
//   per frame:  LK.resetIds(); KP.resetIds(); then  S = KH.home(c, t, { view, threat, pendant, bar, glow, cord, pull, candy, split })   (mood is set from o.threat if given, else the caller's LK.mood(th) stays)
//   in ONE <svg> with LK.defs():  S.back -> [KH.paperShadow(pts, { S, ... })]  -> S.paper -> people / creature (at S.at.*) -> S.mid -> S.front -> [KH.gapSliver({ S })] -> S.light (screen) -> LK.grade() -> LK.vignette() -> LK.grain(seed)
//   (paperShadow(...) ALREADY ends with S.paper, so with a shadow call: S.back, paperShadow(...), people; without a shadow: S.back, S.paper, people. Never both: S.paper just redraws the lattice.)
//   c        { zoom 1, dx 0, dy 0 } slow push of the set layers about (540, 1000) (people are NOT in it); c may be {} or null.
//   t        seconds; only used with o.pull (the pendant fade of shot 29).
//   o.view   a view NAME of KW.VIEWS ("H-DOOR", "H-WIDE", "H-PHONE", "H-GIRL", "H-GRAN", "H-GAP", "H-SHADOW", "H-OUT"...) or a view object { C, yaw, pitch, F, cx, cy } (KW.viewAt(t, beats), shot 26 / 34 pushes). Default "H-DOOR".
//   o.threat -3.. -1..1 sets LK.mood(o.threat) (the state: HOME -.5 warm, BLUE .9).      o.pendant 0..1 the lamp level (default: pendantFade(t, o.pull) when o.pull is a time, else 1).
//   o.bar    0..1: 0 = the 6 x 4 x 120 bar leans against the wall E of the door (rot 78), 1 = across both leaves at h 95 (default 1). Seen flat to the camera (the prop sprite), fine for yaw -90 +- 20.
//   o.slam   seconds since the door slammed (null = none, default): for frames 0, 1, 2 after it the two sliding leaves (frame, paper, lattice and the S.paper redraw) shift +6, -4, +2 px x k (k = px per cm at the door); nothing else moves.
//   o.receiver "hung" (default) | "ear" | "off" (the handset lifted: empty cradle + the cord end hanging, anchor at.phoneCord; for shot 19).   o.cordLen cm (default 0): the pendant pull cord is that much longer (anchor at.pullEnd = the bead; the pull cord is 78 cm below the fixing by default, h 184).
//   gapSliver({ part: "hard" | "spill" | "all" (default) }): "hard" = slit, sill lines, candy: draw it UNDER the people (after S.back / S.paper); "spill" = the cold fan on the floor, may stay over the people.
//   o.glow   0..1: the paper warm -> doorGlow (blue field, cold spill on the floor, tube-lit gap). Default 0.      o.cord 0..1 the pull cord is pulled (shot 29, default 0).
//   o.split  a depth in cm: set parts nearer than this go to S.mid (drawn AFTER the people); default none.
//   Returns { back, mid, front, paper, light, at, cam, k, view, name }:
//     back  = ceiling, walls, floor, tatami, door (paper + lattice + frame, gap strip), furniture + props in depth order;  front = anything nearer than 90 cm to the camera;  mid = only with o.split;
//     paper = the lattice + frame + bar drawn AGAIN (goes over the paper shadow);  light = pendant pool + ceiling halo + bulb halo (warm), door-glow spill (cold): screen blend, painted blobs, no gradients;
//     cam = KW.camera(view); k(x, y, h = 0) = stock k (25.5 * px per cm) at a plan point; at.<name> = { x, y, kcm, khh, k } (screen px of the plan point, kcm = px per cm there, khh = 25.5 * kcm):
//     girl (feet at the sill 7600,4520), girlFace (7600,4520,105), grandmother (7350,4700, on the tatami h 35), grandPhone (7735,4680 feet, standing at the phone), phone (7783,4680,95), pendant (7600,4650,226),
//     doorL / doorR (the two leaves, h 90), doorTop, sill, gap (7600,4400,1.25), paperTop / paperBot (h 172 / 25), bar (centre at o.bar), tansu, getabako.
// EXPORTS  home, paperShadow(pts, o), gapSliver(o), pendantFade(t, pull), PLACE (the plan numbers), anchorsOf(view, o) -> { name: {x, y, kcm, khh, k} }.
//   pendantFade(t, pull): 1 until pull + 4/30, then linear to 0 over 6 frames (the same keys as KW.light().pendant): the filament fade; the bulb goes orange as it drops.
//   paperShadow(pts, o): pts = her silhouette in cm, [x, h] pairs or {x, y} (y = h up), x RELATIVE to her feet (o.x = her feet's world x, default 7600), feet h 0 (Fable's doorShadow).
//     Projection (design section 2): plane y 4400, lamp Lw = (x 7700, h 430), p' = Lw + (p - Lw) * 350 / (350 - d), d = her gap to the door in cm (o.d, default 8: x 1.02). Clipped to the paper (h 25..172),
//     drawn UNDER the lattice (the string ends with S.paper), multiply E.shadowPaper, hard edge + a 1.5 % larger copy at 30 %, no blur.   o: { S (the home() result; gives the camera and the lattice), x, d, a (.92), Lw }.
//   gapSliver(o): the 2.5 cm gap at the sill, drawn over the door foot: cold outside light (lane ground lit by L5), the sill, a fan of light on the genkan floor, ONE candy (Ø2.2 cm = 34 px at H-GAP) in the gap.
//     o: { S | view | cam, candy 0..1 (1: how far the candy is pushed in; below 1 it is partly outside, 0 = none), x (7596, the candy's world x), glow 0..1 }.
// The step: the genkan floor is h 0, the kamachi step 35 at y 4580, the tatami floor h 35. A person standing in the genkan at the sill has her feet hidden by the step from H-DOOR; the board draws people over the set, so she reads as standing on it.
// Deterministic: no random, no wall clock.
import * as LK from "./legend-kuchi-look.mjs";
import * as KW from "./legend-kuchi-world.mjs";
import * as KP from "./legend-kuchi-props.mjs";
const { M, E, n, lerp, clamp, hash, mix, INK } = LK;
const FPS = 30;

// ---------------------------------------------------------------- the plan (cm, x east, y south, h up)
export const PLACE = {
  X0: 7300, X1: 7800, YF: 4400, YS: 5300, CEIL: 262, STEP: 35, YSTEP: 4580, YTAT: 4600,
  DOOR: { x0: 7450, x1: 7750, h: 180, gap: 2.5, pb: 25, pt: 172, stile: 4, units: [[7450, 7510, 3], [7510, 7600, 5], [7600, 7690, 5], [7690, 7750, 3]] },   // [u0, u1, inner bars]
  PEND: [7600, 4650, 262], BULB: [7600, 4650, 213],
  LAMP_W: [7700, 430], LAMP_D: 350,
  PHONE: [7783, 4680, 95], BAR_ACROSS: [7600, 4408, 95], BAR_LEAN: [7771, 4422, 60],
  SPOT: { girl: [7600, 4520, 0], grandmother: [7350, 4700, 35], grandPhone: [7735, 4680, 0] },
};
const P0 = PLACE, DR = P0.DOOR;
export const pendantFade = (t, pull) => clamp(1 - (t - pull - 4 / FPS) / (6 / FPS));

// ---------------------------------------------------------------- per-call state
let SLAM = null, CAM, CC, PL = 1, GL = 0, AMB = 0.34, OUT = [], SPLIT = 0, VIEWN = "";
const pr = (p) => CAM.project(p);
const pts2 = (P3, zn = 14) => CAM.poly(P3, zn);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const D = (q) => (q.length < 3 ? "" : "M" + q.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + "Z");
const lnw = (s) => clamp(s * 0.4, 0.8, 3.2);
const add = (rank, z, svg) => { if (svg) OUT.push({ rank, z, svg }); };
const mid3 = (P3) => [0, 1, 2].map((i) => P3.reduce((a, p) => a + p[i], 0) / P3.length);
const vis = (c, nr) => dot(nr, sub(CC, c)) > 0;
const q4 = (o0, U, V) => [o0, [o0[0] + U[0], o0[1] + U[1], o0[2] + U[2]], [o0[0] + U[0] + V[0], o0[1] + U[1] + V[1], o0[2] + U[2] + V[2]], [o0[0] + V[0], o0[1] + V[1], o0[2] + V[2]]];

// light on a point: p = pendant (warm), g = door glow (cold); nr = unit normal or null
function light3(c, nr) {
  let p = 0, g = 0;
  if (PL > 0) { const d = sub(P0.BULB, c), L = Math.hypot(d[0], d[1], d[2]) + 1e-6, nd = nr ? Math.max(0, dot(nr, d) / L) : 0.6; p = PL * clamp((0.25 + 0.75 * nd) * (1.0 - L / 420), 0, 1); }
  if (GL > 0) { const d = sub([7600, 4412, 100], c), L = Math.hypot(d[0], d[1], d[2]) + 1e-6, nd = nr ? Math.max(0, dot(nr, d) / L) : 0.5; g = GL * clamp((0.3 + 0.7 * nd) * (1 - L / 460), 0, 1); }
  return { p, g };
}
function shade(base, c, nr) {
  const { p, g } = light3(c, nr);
  const b0 = AMB + 0.6 * PL, lv = Math.round(clamp(b0 + (1 - b0) * clamp(p / 0.4) + g * 1.0, 0, 1) * 30) / 30;   // warm: no surface below ~60 % lit, the inner pool >= 85 %
  let col = mix(mix(mix(base, M.tree, 0.9), INK, 0.35), base, lv);
  if (p > 0) col = mix(col, E.pool, p * 0.2);
  if (g > 0) col = mix(col, E.doorGlow, g * 0.22);
  return col;
}
const bboxOf = (q) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of q) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); } return [Math.max(-300, x0), Math.max(-300, y0), Math.min(1380, x1), Math.min(2220, y1)]; };

// a flat surface cut into nu x nv painted cells (stepped light, no gradient); culls if turned away
function surf(o0, U, V, nu, nv, base, nr, seed, o = {}) {
  const whole = q4(o0, U, V), cw = mid3(whole);
  if (!vis(cw, nr)) return "";
  let s = "";
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = [o0[0] + U[0] * i / nu + V[0] * j / nv, o0[1] + U[1] * i / nu + V[1] * j / nv, o0[2] + U[2] * i / nu + V[2] * j / nv];
    const cell = q4(a, U.map((x) => x / nu), V.map((x) => x / nv)), q = pts2(cell);
    if (q.length < 3) continue;
    const col = shade(base, mid3(cell), nr);
    s += `<path d="${D(q)}" fill="${col}" stroke="${col}" stroke-width=".8" stroke-linejoin="round"/>`;
  }
  const q = pts2(whole);
  if (q.length >= 3 && o.tex !== false) {
    const id = LK.uid("hs"), bb = bboxOf(q), c0 = shade(base, cw, nr);
    s += `<clipPath id="${id}"><path d="${D(q)}"/></clipPath><g clip-path="url(#${id})">${LK.patches(bb, [mix(c0, M.paper, 0.35), mix(c0, M.tree, 0.4)], seed, o.np ?? 4, o.pa ?? 0.14)}${o.extra ? o.extra(q, c0) : ""}</g>`;
  }
  return s;
}
const plane = (ax, c, u0, u1, h0, h1) => (ax === "y" ? { o0: [u0, c, h0], U: [u1 - u0, 0, 0], V: [0, 0, h1 - h0] } : { o0: [c, u0, h0], U: [0, u1 - u0, 0], V: [0, 0, h1 - h0] });
const at3 = (ax, c, u, h) => (ax === "y" ? [u, c, h] : [c, u, h]);

// a box with the three faces turned to the camera, painted + ink edge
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
    const q = pts2(P); if (q.length < 3) continue;
    const col = shade(o.faces && o.faces[f[4].join()] || base, c, f[4]), sc = pr(c).s;
    s += `<path d="${D(q)}" fill="${col}" stroke="${INK}" stroke-opacity=".8" stroke-width="${n(lnw(sc))}" stroke-linejoin="round"/>`;
    if (o.face && o.face[f[4].join()]) s += o.face[f[4].join()](q, P, col, sc);
  }
  return s;
}

// a flat sprite (KP.prop) standing on a vertical wall / cabinet front: the screen x axis follows the plane's direction (axis = a 3D unit vector along the wall)
function sprite(kind, P3, axis, st, t = 0, wrap = null) {
  const q = pr(P3); if (CAM.depth(P3) < 25) return "";
  const q2 = pr([P3[0] + axis[0], P3[1] + axis[1], P3[2] + axis[2]]), k = q.s;
  const c1x = (q2.x - q.x) / k, c1y = (q2.y - q.y) / k;
  let inner = KP.prop(kind, 0, 0, k, st, t);
  if (wrap) inner = wrap(inner, k);
  return axis ? `<g transform="matrix(${n(c1x)} ${n(c1y)} 0 1 ${n(q.x)} ${n(q.y)})">${inner}</g>` : KP.prop(kind, q.x, q.y, k, st, t);
}
const flatSprite = (kind, P3, st, t = 0) => { const q = pr(P3); return CAM.depth(P3) < 25 ? "" : KP.prop(kind, q.x, q.y, q.s, st, t); };

// ---------------------------------------------------------------- the room shell
function shell(seed) {
  const { X0, X1, YF, YS, CEIL, STEP, YSTEP, YTAT } = P0, W = X1 - X0;
  const cols = (w) => Math.max(1, Math.round(w / 60));
  add(0, 2e6, `<rect x="-300" y="-300" width="1680" height="2520" fill="${mix(M.tataki, INK, 0.4)}"/>`);
  // ceiling (boards along y) + a beam over the door wall
  const ceil = surf([X0, YF, CEIL], [W, 0, 0], [0, YS - YF, 0], 6, 8, mix(M.iwall, M.wood, 0.55), [0, 0, -1], seed + 1, { extra: (q, c0) => {
    let d = ""; for (let i = 1; i < 6; i++) { const a = pr([X0 + W * i / 6, YF, CEIL]), b = pr([X0 + W * i / 6, YS, CEIL]); d += `M${n(a.x)},${n(a.y)}L${n(b.x)},${n(b.y)}`; }
    return `<path d="${d}" stroke="${mix(c0, M.tree, 0.6)}" stroke-width="1.6" opacity=".55" fill="none"/>`; } });
  add(0, 1e6, ceil);
  // walls: front (door wall, with the door opening), E, W, S
  const wall = (ax, c, u0, u1, h0, h1, nr, sd, base = M.iwall) => { const p = plane(ax, c, u0, u1, h0, h1); return surf(p.o0, p.U, p.V, cols(u1 - u0), Math.max(1, Math.round((h1 - h0) / 65)), base, nr, sd); };
  add(0, 1e6 - 1, wall("y", YF, X0, 7442, 0, CEIL, [0, 1, 0], seed + 2) + wall("y", YF, 7758, X1, 0, CEIL, [0, 1, 0], seed + 3) + wall("y", YF, 7442, 7758, 192, CEIL, [0, 1, 0], seed + 4));
  add(0, 1e6 - 2, wall("x", X1, YF, YS, 0, CEIL, [-1, 0, 0], seed + 5) + wall("x", X0, YF, YS, 0, CEIL, [1, 0, 0], seed + 6) + wall("y", YS, X0, X1, 0, CEIL, [0, -1, 0], seed + 7));
  // baseboards
  const bb = (ax, c, u0, u1, h0, nr, sd) => { const p = plane(ax, c, u0, u1, h0, h0 + 8); return surf(p.o0, p.U, p.V, Math.max(1, Math.round((u1 - u0) / 120)), 1, M.wood, nr, sd, { tex: false }); };
  add(1, 1e6 - 3, bb("x", X1, YF, YSTEP, 0, [-1, 0, 0], 11) + bb("x", X1, YTAT, YS, STEP, [-1, 0, 0], 12) + bb("x", X0, YF, YSTEP, 0, [1, 0, 0], 13) + bb("x", X0, YTAT, YS, STEP, [1, 0, 0], 14) + bb("y", YS, X0, X1, STEP, [0, -1, 0], 15)
    + bb("y", YF, X0, 7442, 0, [0, 1, 0], 16) + bb("y", YF, 7758, X1, 0, [0, 1, 0], 17));
  // genkan floor (pebble concrete) + pebbles
  const peb = (q) => { let s = ""; for (let i = 0; i < 150; i++) { const x = X0 + hash(seed + i * 3.1) * W, y = YF + hash(seed + i * 5.3 + 1) * (YSTEP - YF), a = pr([x, y, 0]); if (CAM.depth([x, y, 0]) < 40) continue; const r = Math.max(1.2, a.s * (0.9 + hash(seed + i * 7.7) * 1.1));
    s += `<ellipse cx="${n(a.x)}" cy="${n(a.y)}" rx="${n(r)}" ry="${n(r * 0.45)}" fill="${i % 3 ? mix(M.tataki, M.iwall, 0.3) : mix(M.tataki, M.tree, 0.5)}" opacity=".7"/>`; } return s; };
  add(0, 1e6 - 4, surf([X0, YF, 0], [W, 0, 0], [0, YSTEP - YF, 0], 5, 3, M.tataki, [0, 0, 1], seed + 20, { extra: peb }));
  // the step (kamachi): face + top board
  add(1, 1e6 - 5, surf([X0, YSTEP, 0], [W, 0, 0], [0, 0, STEP], 4, 1, M.wood, [0, -1, 0], seed + 21, { np: 2 }) + surf([X0, YSTEP, STEP], [W, 0, 0], [0, YTAT - YSTEP, 0], 4, 1, mix(M.wood, M.iwall, 0.25), [0, 0, 1], seed + 22, { np: 1 }));
  // tatami floor: mats 91 wide along x, 182 long along y, weave + dark heri
  const TAT = mix(M.wood, M.iwall, 0.5), HERI = mix(M.board, M.wood, 0.45);
  let mats = "";
  const xs = [7300, 7391, 7482, 7573, 7664, 7755, 7800], ys = [YTAT, YTAT + 182, YTAT + 364, YTAT + 546, YS];
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) {
    const xa = xs[i], xb = xs[i + 1], ya = ys[j], yb = ys[j + 1], P = [[xa, ya, STEP], [xb, ya, STEP], [xb, yb, STEP], [xa, yb, STEP]], c = mid3(P), q = pts2(P);
    if (q.length < 3) continue;
    const col = mix(shade(TAT, c, [0, 0, 1]), M.tataki, hash(seed + i * 9 + j) * 0.12), sc = pr(c).s;
    mats += `<path d="${D(q)}" fill="${col}" stroke="${col}" stroke-width=".6"/>`;
    // weave along y
    const sp = 2.4, stride = Math.max(1, Math.ceil(2.6 / (sc * sp))); let d1 = "", d2 = "";
    for (let m = 1, x = xa + 4; x < xb - 4; m++, x += sp) { if (m % stride) continue; const a = pr([x, ya, STEP]), b = pr([x, yb, STEP]); const seg = `M${n(a.x)},${n(a.y)}L${n(b.x)},${n(b.y)}`; if (m % 3) d1 += seg; else d2 += seg; }
    mats += `<path d="${d1}" stroke="${mix(col, M.tree, 0.45)}" stroke-width="${n(Math.max(0.5, sc * 0.25))}" opacity=".35" fill="none"/><path d="${d2}" stroke="${mix(col, M.paper, 0.3)}" stroke-width="${n(Math.max(0.5, sc * 0.25))}" opacity=".3" fill="none"/>`;
    for (const [h0, h1] of [[xa, xa + 3], [xb - 3, xb]]) { const hq = pts2([[h0, ya, STEP], [h1, ya, STEP], [h1, yb, STEP], [h0, yb, STEP]]); mats += `<path d="${D(hq)}" fill="${shade(HERI, c, [0, 0, 1])}" opacity=".95"/>`; }
    { const st = Math.max(1, Math.ceil(5 / (sc * 6))); let dd = "";
      for (const xc of [xa + 1.5, xb - 1.5]) for (let k = 0, y = ya + 3; y < yb - 1; k++, y += 6) { if (k % st) continue; const a = pr([xc - 1.1, y, STEP]), b = pr([xc + 1.1, y, STEP]), c0 = pr([xc, y - 1.6, STEP]), c1 = pr([xc, y + 1.6, STEP]); if (CAM.depth([xc, y, STEP]) < 30) continue; dd += `M${n(a.x)},${n(a.y)}L${n(c0.x)},${n(c0.y)}L${n(b.x)},${n(b.y)}L${n(c1.x)},${n(c1.y)}Z`; }
      mats += `<path d="${dd}" fill="${mix(HERI, M.candy, 0.65)}" opacity=".9"/>`; }
    mats += `<path d="${D(q)}" fill="none" stroke="${mix(col, INK, 0.55)}" stroke-width="${n(Math.max(0.6, sc * 0.45))}" opacity=".6"/>`;
  }
  add(0, 1e6 - 6, mats);
}

// ---------------------------------------------------------------- the paper door seen from inside
function door(seed) {
  const Y = P0.YF, hb = DR.gap, S = DR.stile;
  const wood = (c) => shade(M.wood, c, [0, 1, 0]), barC = (c) => shade(mix(M.wood, M.tree, 0.3), c, [0, 1, 0]);
  const pap = mix(M.paper, E.doorGlow, GL);
  let paper = "", frame = "", bars = "";
  const bw = 1.5;
  const rq = (u0, u1, h0, h1) => pts2([[u0, Y, h0], [u1, Y, h0], [u1, Y, h1], [u0, Y, h1]]);
  // jamb posts + the lintel (kamoi) round the opening
  const post = (x0, x1) => box(x0, x1, Y, Y + 6, 0, 195, M.wood), lintel = box(7442, 7758, Y, Y + 6, 180, 195, M.wood);
  add(1, 5e5, post(7442, 7450) + post(7750, 7758) + lintel);
  // the gap under the door: cold outside light (the lane ground under L5), drawn full width, the leaves float 2.5 cm above the sill
  const gq = rq(DR.x0, DR.x1, 0, hb);
  const sill = box(7442, 7758, Y - 2, Y + 8, -2, 0, M.wood);
  add(1, 5e5 + 1, sill + `<path d="${D(gq)}" fill="${mix(E.tubePool, E.tube, 0.35)}" opacity="${n(0.75 + 0.2 * GL)}"/>`);
  const DX = slamDx(SLAM, pr([7600, Y, 90]).s);
  for (const [u0, u1, nb] of DR.units) {
    const lf = frame.length, lp = paper.length, lb = bars.length, leaf = nb === 5 && DX !== 0;
    const unit = rq(u0, u1, hb, DR.h), pq = rq(u0 + S, u1 - S, DR.pb, DR.pt);
    frame += `<path d="${D(unit)}" fill="${wood([(u0 + u1) / 2, Y, 100])}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`;
    // kick panel: wood grain lines
    const kq = rq(u0 + S, u1 - S, hb + 0.6, DR.pb - 0.6), kc = wood([(u0 + u1) / 2, Y, 12]);
    frame += `<path d="${D(kq)}" fill="${mix(kc, M.paper, 0.1)}" stroke="${INK}" stroke-opacity=".5" stroke-width="1"/>`;
    let gd = ""; for (let i = 1; i < 3; i++) { const a = pr([u0 + S + 1, Y, hb + i * (DR.pb - hb) / 3]), b = pr([u1 - S - 1, Y, hb + i * (DR.pb - hb) / 3]); gd += `M${n(a.x)},${n(a.y)}L${n(b.x)},${n(b.y)}`; }
    frame += `<path d="${gd}" stroke="${mix(kc, M.tree, 0.5)}" stroke-width="1" opacity=".5" fill="none"/>`;
    // the paper: a bright flat field, each cell a hair different
    const cw = (u1 - u0 - 2 * S) / (nb + 1), rows = 8, rh = (DR.pt - DR.pb) / (rows + 1);
    paper += `<path d="${D(pq)}" fill="${pap}"/>`;
    for (let i = 0; i <= nb; i++) for (let j = 0; j <= rows; j++) {
      const h = hash(seed + u0 * 0.7 + i * 5 + j * 11); if (h < 0.55) continue;
      const cq = rq(u0 + S + i * cw, u0 + S + (i + 1) * cw, DR.pb + j * rh, DR.pb + (j + 1) * rh);
      paper += `<path d="${D(cq)}" fill="${h > 0.9 ? mix(pap, E.bulb, 0.5) : mix(pap, M.tree, 0.55)}" opacity="${n(h > 0.9 ? 0.18 : 0.05)}"/>`;
    }
    // faint fibres (kept few: the paper must stay a clean field)
    let fd = ""; for (let i = 0; i < 9; i++) { const u = u0 + S + hash(seed + i * 3 + u0) * (u1 - u0 - 2 * S), h = DR.pb + hash(seed + i * 7 + u0) * (DR.pt - DR.pb), a = pr([u, Y, h]), L = 2.2 * a.s, an = hash(seed + i * 9 + u1) * 6.28; fd += `M${n(a.x)},${n(a.y)}q${n(Math.cos(an) * L * 0.5 + 2)},${n(Math.sin(an) * L * 0.5)} ${n(Math.cos(an) * L)},${n(Math.sin(an) * L)}`; }
    paper += `<path d="${fd}" stroke="${mix(pap, M.wood, 0.4)}" stroke-width=".8" fill="none" opacity=".25"/>`;
    // kumiko bars (quads, so the perspective is true) + the inner frame edge
    for (let i = 1; i <= nb; i++) { const u = u0 + S + i * cw; bars += `<path d="${D(rq(u - bw / 2, u + bw / 2, DR.pb, DR.pt))}" fill="${barC([u, Y, 100])}"/>`; }
    for (let j = 1; j <= rows; j++) { const h = DR.pb + j * rh; bars += `<path d="${D(rq(u0 + S, u1 - S, h - bw / 2, h + bw / 2))}" fill="${barC([(u0 + u1) / 2, Y, h])}"/>`; }
    bars += `<path d="${D(pq)}" fill="none" stroke="${INK}" stroke-opacity=".7" stroke-width="1.2"/>`;
    if (leaf) { const g = (a, i) => a.slice(0, i) + `<g transform="translate(${n(DX)} 0)">` + a.slice(i) + "</g>"; frame = g(frame, lf); paper = g(paper, lp); bars = g(bars, lb); }
  }
  // the lattice layer = frames + bars; the paper field goes under it
  add(1, 5e5 + 2, frame + paper + bars);
  LAT.frame = frame; LAT.bars = bars;
}
// o.slam: the door slammed SLAM seconds ago -> the two leaves (frame, paper, lattice) shake 3 frames: +6, -4, +2 px at k 1 (px per cm 1), scaled by the px per cm at the door
const SLAM_PX = [6, -4, 2];
const slamDx = (t, k) => (t == null || t < 0 ? 0 : (SLAM_PX[Math.floor(t * FPS + 1e-6)] ?? 0) * k);
const LAT = { frame: "", bars: "", bar: "" };

// the bar (6 x 4 x 120): leaning against the wall E of the door (u 0) -> across both leaves at h 95 (u 1)
function barItem(u) {
  const a = P0.BAR_LEAN, b = P0.BAR_ACROSS, m = [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  // two small catches on the leaves it rests on
  let s = "";
  if (u > 0.5) for (const x of [7545, 7655]) s += box(x - 3, x + 3, P0.YF, P0.YF + 4, 90, 96, M.wood);
  s += flatSprite("bar", m, { state: "across", rot: 78 * (1 - u) });
  return s;
}

// a shoji screen in the W wall (plane x 7300): paper + frame + kumiko bars, painted by the room light (the paper takes the pendant)
function wallShoji(u0, u1, h0, h1, leaves, rows, seed) {
  const X = P0.X0 + 0.5, nr = [1, 0, 0], rq = (a, b, c, d) => pts2([[X, a, c], [X, b, c], [X, b, d], [X, a, d]]);
  if (!vis([X, (u0 + u1) / 2, 100], nr)) return "";
  const c = [X, (u0 + u1) / 2, (h0 + h1) / 2], fr = shade(M.wood, c, nr), pap = shade(mix(M.paper, M.iwall, 0.2), c, nr), barc = shade(mix(M.wood, M.tree, 0.3), c, nr), lw = (u1 - u0) / leaves;
  let s = `<path d="${D(rq(u0 - 3, u1 + 3, h0 - 3, h1 + 3))}" fill="${fr}" stroke="${INK}" stroke-width="1.6"/>`;
  for (let l = 0; l < leaves; l++) {
    const a = u0 + l * lw, b = a + lw, nb = 4, cw = (lw - 6) / (nb + 1), rh = (h1 - h0 - 8) / (rows + 1);
    s += `<path d="${D(rq(a, b, h0, h1))}" fill="${fr}" stroke="${INK}" stroke-width="1.2"/><path d="${D(rq(a + 3, b - 3, h0 + 4, h1 - 4))}" fill="${pap}"/>`;
    for (let i = 1; i <= nb; i++) s += `<path d="${D(rq(a + 3 + i * cw - 0.7, a + 3 + i * cw + 0.7, h0 + 4, h1 - 4))}" fill="${barc}"/>`;
    for (let j = 1; j <= rows; j++) s += `<path d="${D(rq(a + 3, b - 3, h0 + 4 + j * rh - 0.7, h0 + 4 + j * rh + 0.7))}" fill="${barc}"/>`;
  }
  return s;
}

// o.receiver "off": the handset is lifted away (the board draws it in her hand): keep the doily, the body, the dial and the pencil, cut the handset + its cord loops, draw the empty cradle prongs
// and the cord end hanging down over the shelf edge (its free end at local (-17, 28) cm from the phone origin: S.at.phoneCord). Local px, origin = the doily centre, y down.
function emptyCradle(inner, k) {
  const id = LK.uid("rc"), r = (a, b, c, d) => `<rect x="${n(a * k)}" y="${n(b * k)}" width="${n((c - a) * k)}" height="${n((d - b) * k)}"/>`;
  const bl = mix(M.board, INK, 0.55), blL = mix(bl, M.plaster, 0.22), P = (a, b) => `${n(a * k)},${n(b * k)}`;
  const cord = `M${P(-10, -4)}C${P(-15, 0)} ${P(-11, 10)} ${P(-14, 18)}S${P(-19, 24)} ${P(-17, 28)}`;
  let s = `<clipPath id="${id}">${r(-18, -3.8, 18, 4)}${r(-11.5, -13.7, 11.5, -3.8)}${r(11.5, -6, 26, 18)}</clipPath><g clip-path="url(#${id})">${inner}</g>`;
  for (const sx of [-1, 1]) s += `<path d="M${P(sx * 6.4, -13.5)}L${P(sx * 5.4, -17)}L${P(sx * 4.2, -17)}L${P(sx * 4.6, -13.5)}Z" fill="${bl}" stroke="${INK}" stroke-width="${n(Math.max(0.8, k * 0.15))}"/>`;
  s += `<path d="${cord}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(1.4, k * 0.7))}" stroke-linecap="round"/><path d="${cord}" fill="none" stroke="${blL}" stroke-width="${n(Math.max(0.8, k * 0.3))}" stroke-linecap="round"/>`;
  return s;
}

// ---------------------------------------------------------------- furniture + props
function furniture(seed, o) {
  const { X0, X1, STEP } = P0;
  // getabako against the W wall in the genkan (front faces east) + vase, umbrellas, sandals, her shoes
  add(2, CAM.depth([7330, 4485, 50]), sprite("getabako", [7332, 4485, 0], [0, 1, 0], { vase: true }));
  add(2, CAM.depth([7336, 4550, 0]), sprite("umbrellas", [7338, 4552, 0], [0, 1, 0], { n: 3, lean: 7 }));
  add(2, CAM.depth([7420, 4520, 0]), flatSprite("sandals", [7430, 4525, 0], { sq: 0.4, rot: 8 }));
  add(2, CAM.depth([7690, 4540, 0]), flatSprite("sandals", [7690, 4545, 0], { sq: 0.4, rot: -6, swap: true }));
  // phone corner (E wall): a small wall shelf, the black dial phone on its doily, the calendar above, the pencil on its string
  add(2, CAM.depth([7790, 4680, 95]), box(7765, 7800, 4655, 4705, 92, 95, M.wood) + sprite("blackPhone", P0.PHONE, [0, 1, 0], { receiver: o.receiver === "ear" ? "ear" : "hung", pencil: "hang" }, 0, o.receiver === "off" ? emptyCradle : null));
  add(2, CAM.depth([7798, 4680, 150]), sprite("calendar", [7798, 4680, 175], [0, 1, 0], {}));
  // tansu (W wall): 90 x 45 x 110, 4 drawers, iron handles, dark red wood; a white vase 30 cm with 2 camellias on it; a hanging scroll above
  const TY0 = 4650, TY1 = 4740, TH0 = STEP, TH1 = STEP + 110, tcol = mix(M.wood, M.red, 0.35);
  const tansu = box(7300, 7345, TY0, TY1, TH0, TH1, tcol, { face: { "1,0,0": () => {
    let s = ""; for (let i = 1; i < 4; i++) { const a = pr([7345, TY0, TH0 + i * 27.5]), b = pr([7345, TY1, TH0 + i * 27.5]); s += `<path d="M${n(a.x)},${n(a.y)}L${n(b.x)},${n(b.y)}" stroke="${INK}" stroke-opacity=".75" stroke-width="${n(Math.max(1.2, a.s * 0.5))}"/>`; }
    for (let i = 0; i < 4; i++) for (const yy of [TY0 + 22, TY1 - 22]) { const c = pr([7345, yy, TH0 + 13.75 + i * 27.5]); s += `<path d="M${n(c.x - 4.5 * c.s)},${n(c.y - 1 * c.s)}a${n(4.5 * c.s)},${n(4 * c.s)} 0 0 0 ${n(9 * c.s)},0" fill="none" stroke="${INK}" stroke-width="${n(Math.max(1.4, c.s * 1.1))}"/><circle cx="${n(c.x - 4.5 * c.s)}" cy="${n(c.y - 1 * c.s)}" r="${n(Math.max(1, c.s * 0.9))}" fill="${INK}"/><circle cx="${n(c.x + 4.5 * c.s)}" cy="${n(c.y - 1 * c.s)}" r="${n(Math.max(1, c.s * 0.9))}" fill="${INK}"/>`; }
    return s; } } });
  add(2, CAM.depth([7322, 4695, 90]), tansu);
  if (CAM.depth([7322, 4695, TH1]) > 30) {   // vase + 2 camellias (flat, cut-out)
    const v = pr([7322, 4695, TH1]), u = v.s, wh = shade(mix(M.paper, M.glass, 0.15), [7322, 4695, TH1 + 10], null), br = mix(M.tree, M.wood, 0.4);
    let vs = `<path d="M${n(v.x - 3 * u)},${n(v.y - 22 * u)}L${n(v.x - 8 * u)},${n(v.y - 10 * u)}Q${n(v.x - 9 * u)},${n(v.y)} ${n(v.x - 5 * u)},${n(v.y)}L${n(v.x + 5 * u)},${n(v.y)}Q${n(v.x + 9 * u)},${n(v.y)} ${n(v.x + 8 * u)},${n(v.y - 10 * u)}L${n(v.x + 3 * u)},${n(v.y - 22 * u)}L${n(v.x + 4.5 * u)},${n(v.y - 30 * u)}L${n(v.x - 4.5 * u)},${n(v.y - 30 * u)}Z" fill="${wh}" stroke="${INK}" stroke-width="${n(lnw(u))}" stroke-linejoin="round"/>`;
    vs += `<path d="M${n(v.x - 7.6 * u)},${n(v.y - 11 * u)}Q${n(v.x)},${n(v.y - 7 * u)} ${n(v.x + 7.6 * u)},${n(v.y - 11 * u)}" fill="none" stroke="${M.glass}" stroke-width="${n(Math.max(1, u * 0.9))}"/>`;
    for (const [dx, dh, an] of [[-12, 22, -0.5], [13, 18, 0.5]]) {
      const bx = v.x + dx * u, by = v.y - (30 + dh) * u;
      vs += `<path d="M${n(v.x)},${n(v.y - 28 * u)}L${n(bx)},${n(by)}" stroke="${br}" stroke-width="${n(Math.max(1.2, u * 1.1))}" fill="none"/><ellipse cx="${n(bx + dx * 0.3 * u)}" cy="${n(by + 6 * u)}" rx="${n(5 * u)}" ry="${n(2.2 * u)}" transform="rotate(${n(an * 40)} ${n(bx)} ${n(by)})" fill="${mix(M.tree, M.glass, 0.3)}" stroke="${INK}" stroke-width="${n(lnw(u) * 0.6)}"/>`;
      vs += `<circle cx="${n(bx)}" cy="${n(by)}" r="${n(5.2 * u)}" fill="${M.red}" stroke="${INK}" stroke-width="${n(lnw(u) * 0.7)}"/><circle cx="${n(bx)}" cy="${n(by)}" r="${n(3.2 * u)}" fill="${mix(M.red, M.pink, 0.4)}"/><circle cx="${n(bx)}" cy="${n(by)}" r="${n(1.3 * u)}" fill="${M.candy}"/>`;
    }
    add(2, CAM.depth([7322, 4695, TH1]) - 1, vs);
  }
  const sc0 = plane("x", 7299, 4665, 4725, 175, 250), scrollQ = pts2(q4(sc0.o0, sc0.U, sc0.V));
  let scr = `<path d="${D(scrollQ)}" fill="${shade(mix(M.glass, M.paper, 0.4), mid3(q4(sc0.o0, sc0.U, sc0.V)), [1, 0, 0])}" stroke="${INK}" stroke-width="1.5"/>`;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const p = pr([7299, 4674 + c * 20 + (r % 2) * 10, 190 + r * 14]), rr = 8 * p.s; scr += `<path d="M${n(p.x - rr)},${n(p.y)}a${n(rr)},${n(rr)} 0 0 1 ${n(2 * rr)},0" fill="none" stroke="${mix(M.glass, M.tree, 0.5)}" stroke-width="${n(Math.max(0.8, p.s * 0.5))}"/>`; }
  add(2, CAM.depth([7299, 4695, 210]), scr);
  // the W shoji (sliding screens to the next room), two leaves, paper lit by the room
  add(1, 1e6 - 10, wallShoji(4850, 5050, 35, 215, 2, 7, seed + 40));
  // zabuton for the grandmother + a wicker basket with a cloth on the E side
  add(2, CAM.depth([7350, 4700, 38]), box(7310, 7390, 4660, 4740, STEP, STEP + 5, M.red));
  const grid = (q, nu, nv, col, w) => { if (q.length !== 4) return ""; const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; let d = ""; for (let i = 1; i < nu; i++) { const a = L2(q[0], q[1], i / nu), b = L2(q[3], q[2], i / nu); d += `M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}`; } for (let j = 1; j < nv; j++) { const a = L2(q[0], q[3], j / nv), b = L2(q[1], q[2], j / nv); d += `M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}`; } return `<path d="${d}" stroke="${col}" stroke-width="${n(w)}" fill="none"/>`; };
  const wick = mix(M.wood, M.candy, 0.3), chk = mix(M.red, M.paper, 0.55);
  const bk = box(7735, 7795, 4985, 5045, STEP, STEP + 30, wick, { face: { "-1,0,0": (q, P, c, sc) => grid(q, 1, 6, mix(wick, M.tree, 0.55), Math.max(1, sc * 0.6)) + grid(q, 12, 1, mix(wick, M.tree, 0.4), Math.max(0.8, sc * 0.4)), "0,-1,0": (q, P, c, sc) => grid(q, 1, 6, mix(wick, M.tree, 0.55), Math.max(1, sc * 0.6)) } })
    + box(7733, 7797, 4983, 5025, STEP + 14, STEP + 38, M.red, { face: { "0,0,1": (q, P, c, sc) => grid(q, 8, 6, chk, Math.max(1, sc * 1.1)), "-1,0,0": (q, P, c, sc) => grid(q, 8, 2, chk, Math.max(1, sc * 1.1)), "0,-1,0": (q, P, c, sc) => grid(q, 8, 2, chk, Math.max(1, sc * 1.1)) } });
  add(2, CAM.depth([7765, 5010, 50]), bk);
  // the pendant lamp on its cord (sprite: origin = the ceiling fixing), pull cord
  const pq = pr(P0.PEND);
  let pend = CAM.depth(P0.PEND) < 25 ? "" : KP.prop("pendant", pq.x, pq.y, pq.s, { level: PL, pull: o.cord || 0, pool: false }, 0);
  if (pend && (o.cordLen || 0) > 0) {   // a longer pull cord: the sprite's cord ends 78 cm below the fixing; continue it o.cordLen cm further, a new bead at the end (the sprite's bead stays as a knot)
    const k = pq.s, e0 = 78 + 6 * (o.cord || 0), x2 = pq.x + 2 * k, y0 = pq.y + e0 * k, y1 = pq.y + (e0 + o.cordLen) * k;
    pend += `<path d="M${n(x2)},${n(y0)}L${n(x2)},${n(y1)}" stroke="${mix(M.paper, M.board, 0.4)}" stroke-width="${n(Math.max(1, k * 0.25))}"/><ellipse cx="${n(x2)}" cy="${n(y1 + k * 1.2)}" rx="${n(0.8 * k)}" ry="${n(1.4 * k)}" fill="${M.wood}" stroke="${INK}" stroke-width="${n(Math.max(0.8, k * 0.15))}"/>`;
  }
  add(3, CAM.depth(P0.PEND) - 1, pend);
}

// ---------------------------------------------------------------- light layer (screen): painted pools, no gradients
function pool(x, y, h, r, col, alphas, seed) {
  const c = pr([x, y, h]); if (CAM.depth([x, y, h]) < 30) return "";
  const rx = Math.abs(pr([x + r, y, h]).x - pr([x - r, y, h]).x) / 2 || 1, a = pr([x, y - r, h]), b = pr([x, y + r, h]), ry = Math.abs(a.y - b.y) / 2;
  if (CAM.depth([x, y + r, h]) < 25 || CAM.depth([x, y - r, h]) < 25) return "";
  return LK.lightBlobs(c.x, c.y, [rx, rx * 0.62, rx * 0.33], col, alphas, seed, ry / rx);
}
function lightLayer(seed) {
  let s = "";
  if (PL > 0.01) {
    s += pool(P0.PEND[0], P0.PEND[1], P0.STEP, 420, E.pool, [0.03 * PL, 0.06 * PL, 0.09 * PL], seed);
    s += pool(P0.PEND[0], P0.PEND[1], P0.CEIL, 260, E.pool, [0.03 * PL, 0.05 * PL, 0.08 * PL], seed + 3);
    if (CAM.depth(P0.BULB) > 40) { const b = pr(P0.BULB), r = Math.min(20, 2.6 * b.s); s += LK.lightBlobs(b.x, b.y, [r * 3.2, r * 2.1, r * 1.3], E.pendant, [0.03 * PL, 0.05 * PL, 0.07 * PL], seed + 5, 1); }
  }
  if (GL > 0.01) {
    s += pool(7600, 4470, 0, 300, E.doorGlow, [0.03 * GL, 0.05 * GL, 0.07 * GL], seed + 7);
    s += pool(7600, 4700, P0.STEP, 360, E.doorGlow, [0.03 * GL, 0.04 * GL, 0.05 * GL], seed + 9);
  }
  return s;
}

// ---------------------------------------------------------------- home()
const SPOTS = (o) => ({
  girl: P0.SPOT.girl, girlFace: [7600, 4520, 105], grandmother: P0.SPOT.grandmother, grandPhone: P0.SPOT.grandPhone, phone: P0.PHONE, pendant: [7600, 4650, 226],
  doorL: [7555, 4400, 90], doorR: [7645, 4400, 90], doorTop: [7600, 4400, DR.h], sill: [7600, 4400, 0], gap: [7600, 4400, 1.25], paperTop: [7600, 4400, DR.pt], paperBot: [7600, 4400, DR.pb],
  pullEnd: [7602, 4650, 262 - 78 - (o.cordLen || 0) - 6 * (o.cord || 0)], phoneCord: [7783, 4663, 95 - 28],
  bar: [lerp(P0.BAR_LEAN[0], P0.BAR_ACROSS[0], o.bar ?? 1), lerp(P0.BAR_LEAN[1], P0.BAR_ACROSS[1], o.bar ?? 1), lerp(P0.BAR_LEAN[2], P0.BAR_ACROSS[2], o.bar ?? 1)], tansu: [7322, 4720, 35], getabako: [7332, 4485, 0],
});
export function anchorsOf(view, o = {}) {
  const cam = KW.camera(typeof view === "string" ? KW.view(view) : view), out = {};
  for (const [k, p] of Object.entries(SPOTS(o))) { const q = cam.project(p), d = cam.depth(p); if (d < 20) continue; out[k] = { x: Math.round(q.x), y: Math.round(q.y), kcm: +q.s.toFixed(3), khh: +(25.5 * q.s).toFixed(2), k: +(25.5 * q.s).toFixed(2) }; }
  return out;
}
export function home(c, t, o = {}) {
  if (o.threat != null) LK.mood(o.threat);
  const v = o.view ?? "H-DOOR", vo = typeof v === "string" ? KW.view(v) : v;
  CAM = KW.camera(vo); CC = CAM.C; VIEWN = typeof v === "string" ? v : (v.name || "");
  PL = o.pendant ?? (typeof o.pull === "number" ? pendantFade(t || 0, o.pull) : 1); PL = clamp(PL); GL = clamp(o.glow ?? 0);
  SLAM = o.slam ?? null; AMB = 0.03 + 0.42 * GL; OUT = []; SPLIT = o.split || 0;
  const seed = 7; LAT.frame = ""; LAT.bars = "";
  shell(seed); door(seed); furniture(seed, o);
  const bar = barItem(o.bar ?? 1); add(2, CAM.depth([7600, 4408, 95]) - 0.5, bar);
  OUT.sort((a, b) => a.rank - b.rank || b.z - a.z);
  let back = "", mid = "", front = "";
  for (const it of OUT) { const z = it.z < 1e5 ? it.z : 1e9; if (it.rank >= 2 && z < 90) front += it.svg; else if (SPLIT && it.rank >= 2 && z < SPLIT) mid += it.svg; else back += it.svg; }
  const paperLayer = LAT.bars + bar;
  const wrapL = (s) => (c && (c.zoom && c.zoom !== 1 || c.dx || c.dy) && s ? `<g transform="translate(540 1000) scale(${n(c.zoom || 1)}) translate(-540 -1000) translate(${n(c.dx || 0)} ${n(c.dy || 0)})">${s}</g>` : s);
  const at = {}; for (const [k, p] of Object.entries(SPOTS(o))) { const q = pr(p); at[k] = { x: q.x, y: q.y, kcm: q.s, khh: 25.5 * q.s, k: 25.5 * q.s }; }
  return { back: wrapL(back), mid: wrapL(mid), front: wrapL(front), paper: wrapL(paperLayer), light: wrapL(lightLayer(seed)), at, cam: CAM, k: (x, y, h = 0) => 25.5 * pr([x, y, h]).s, view: vo, name: VIEWN, PL, GL };
}

// ---------------------------------------------------------------- paperShadow: her silhouette projected from the L5 tube onto the paper plane (y 4400), clipped to the paper, under the lattice
export function paperShadow(pts, o = {}) {
  const S = o.S, cam = o.cam || (S && S.cam) || KW.camera(typeof o.view === "string" ? KW.view(o.view) : (o.view || KW.view("H-SHADOW")));
  const [lx, lh] = o.Lw || P0.LAMP_W, x0 = o.x ?? 7600, d = o.d ?? 8, kk = P0.LAMP_D / (P0.LAMP_D - d), Y = P0.YF;
  const P = pts.map((p) => (Array.isArray(p) ? [p[0], p[1]] : [p.x, p.y]));
  const prj = (p) => { const wx = x0 + p[0], wh = p[1]; return [lx + (wx - lx) * kk, lh + (wh - lh) * kk]; };
  const sp = P.map(prj), toS = (a) => { const q = cam.project([a[0], Y, a[1]]); return [q.x, q.y]; };
  const cx = sp.reduce((a, p) => a + p[0], 0) / sp.length, ch = sp.reduce((a, p) => a + p[1], 0) / sp.length;
  const big = sp.map((p) => [cx + (p[0] - cx) * 1.015, ch + (p[1] - ch) * 1.015]);
  const poly = (A) => "M" + A.map(toS).map((p) => `${n(p[0])},${n(p[1])}`).join("L") + "Z";
  const id = LK.uid("ps"), clip = [[DR.x0 + 3, DR.pb], [DR.x1 - 3, DR.pb], [DR.x1 - 3, DR.pt], [DR.x0 + 3, DR.pt]];
  const col = E.shadowPaper, a = o.a ?? 0.92;
  const s = `<clipPath id="${id}"><path d="${poly(clip)}"/></clipPath><g clip-path="url(#${id})" style="mix-blend-mode:multiply"><path d="${poly(big)}" fill="${col}" opacity=".3"/><path d="${poly(sp)}" fill="${col}" opacity="${n(a)}"/></g>`;
  return s + (S ? S.paper : "");
}

// ---------------------------------------------------------------- gapSliver: H-GAP, the 2.5 cm gap with ONE candy and the outside light
export function gapSliver(o = {}) {
  const part = o.part || "all";   // "hard" = slit + sill lines + candy (draw UNDER the people, right after S.back / S.paper), "spill" = the cold fan on the floor (screen, over the people is fine), "all" (default) = both, as before
  const S = o.S, cam = o.cam || (S && S.cam) || KW.camera(typeof o.view === "string" ? KW.view(o.view) : (o.view || KW.view("H-GAP"))), Y = P0.YF, hb = DR.gap, g = o.glow ?? (S ? S.GL : 0);
  const pj = (x, y, h) => cam.project([x, y, h]), a = pj(DR.x0, Y, 0), b = pj(DR.x1, Y, hb), a2 = pj(DR.x0, Y, hb), b2 = pj(DR.x1, Y, 0), s0 = pj(7600, Y, hb / 2).s;
  const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), yT = Math.min(a2.y, b.y), yB = Math.max(a.y, b2.y);
  const id = LK.uid("gs"), cold = mix(E.tubePool, E.tube, 0.45 + 0.2 * g), ground = mix(mix(M.roadLit, M.road, 0.5), E.tubePool, 0.55);
  let H = `<clipPath id="${id}"><rect x="${n(x0)}" y="${n(yT)}" width="${n(x1 - x0)}" height="${n(yB - yT)}"/></clipPath><g clip-path="url(#${id})">`;
  // outside: the lit lane ground (a band, pebbles) under a bright slit; the dark under-rail edge on top
  H += `<rect x="${n(x0)}" y="${n(yT)}" width="${n(x1 - x0)}" height="${n(yB - yT)}" fill="${cold}"/>`;
  H += `<rect x="${n(x0)}" y="${n(yT + (yB - yT) * 0.58)}" width="${n(x1 - x0)}" height="${n((yB - yT) * 0.42)}" fill="${ground}" opacity=".85"/>`;
  for (let i = 0; i < 70; i++) { const px = lerp(x0, x1, hash(900 + i * 3.3)), py = lerp(yT + (yB - yT) * 0.6, yB - 1, hash(901 + i * 5.1)), r = Math.max(1, s0 * (0.12 + hash(902 + i) * 0.22)); H += `<ellipse cx="${n(px)}" cy="${n(py)}" rx="${n(r)}" ry="${n(r * 0.5)}" fill="${i % 2 ? mix(ground, E.tube, 0.45) : mix(ground, M.tree, 0.5)}" opacity=".7"/>`; }
  H += `<rect x="${n(x0)}" y="${n(yT)}" width="${n(x1 - x0)}" height="${n(Math.max(2, (yB - yT) * 0.1))}" fill="${mix(M.board, INK, 0.5)}" opacity=".75"/></g>`;
  // the sill edge (wood) under the slit + the dark rail above: ink lines
  H += `<path d="M${n(x0)},${n(yB)}L${n(x1)},${n(yB)}" stroke="${INK}" stroke-width="${n(Math.max(1.2, s0 * 0.12))}" opacity=".8"/><path d="M${n(x0)},${n(yT)}L${n(x1)},${n(yT)}" stroke="${INK}" stroke-width="${n(Math.max(1.2, s0 * 0.12))}" opacity=".8"/>`;
  // the cold fan of light spilling over the sill onto the genkan floor (screen, hard-cut trapezoids)
  const fan = (len, w, al) => { const q = [pj(DR.x0 + 20, Y, 0), pj(DR.x1 - 20, Y, 0), pj(DR.x1 - 20 + w, Y + len, 0), pj(DR.x0 + 20 - w, Y + len, 0)]; return cam.depth([7600, Y + len, 0]) < 20 ? "" : `<path d="${D(q.map((p) => [p.x, p.y]))}" fill="${E.tubePool}" opacity="${al}" style="mix-blend-mode:screen"/>`; };
  const spill = fan(30, 46, 0.16) + fan(15, 24, 0.24);
  // ONE candy: bekko-ame disc standing in the gap (Ø 2.2 cm = 34 px at k 15.6), dark rim, wet gloss, a warm rim light
  const u = clamp(o.candy ?? 1), cx = (o.x ?? 7596) + (1 - u) * 16, c = pj(cx, Y, hb / 2), r = 1.1 * c.s;
  if (u > 0.01) {
    H += `<ellipse cx="${n(c.x + r * 0.15)}" cy="${n(c.y + r * 0.98)}" rx="${n(r * 1.05)}" ry="${n(r * 0.22)}" fill="${E.shadowGround}" opacity=".55"/>`;
    H += KP.prop("candy", c.x, c.y, c.s, { rot: 90, wet: 1, lit: 0.6, sq: 0.1, spin: 20, seed: 4 }, 0);
  }
  return (part === "spill" ? "" : H) + (part === "hard" ? "" : spill);
}

