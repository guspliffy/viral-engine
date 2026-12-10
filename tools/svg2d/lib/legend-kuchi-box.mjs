// Kuchisake-onna (Japan 1979, legend): S2 the PHONE BOX at the corner + LANE B + the HOME seen from outside (builder E / K6, 10 Dec 2026).
// Design: storyboards/series/legend/kuchisake/design/DESIGN-SETS.md sections 0, 1 (S2, S3 outside), 2, 3. One 3D plan, the Adze camera of legend-kuchi-world.mjs, colours ONLY from LK.M / LK.E,
// hash seeds only (no random, no clock), whole frame sharp, no grass row, no lettering, no radial-gradient glow.
// ============================== USAGE ==============================
//   import * as KB from "./legend-kuchi-box.mjs"; import * as LK from "./legend-kuchi-look.mjs"; import * as KW from "./legend-kuchi-world.mjs";
//   per frame:  LK.resetIds(); LK.mood(th);  S = KB.box(c, t, { view, threat?, door, receiver, fog, fogFace, light, doorGlow, bar, ... })      (box corner shots 17-22, 24)
//               S = KB.lane(c, t, { view, ... })                                                                                             (lane + home outside, shots 23, 25)
//   box() and lane() draw the SAME world (corner + box + lane + home front); they differ in the default view (P-OUT / R-LANE) and in the backdrop (box() wires K5's street() last when it exists).
//   ONE <svg> with LK.defs(), in this order:
//     S.back -> people BEYOND the box (she seen through the glass) -> S.mid -> people INSIDE the box -> S.glass -> people OUTSIDE (a face pressed on the pane, P-GLASS) -> S.front -> S.light (screen) -> LK.grade() -> LK.vignette() -> LK.grain(seed)
//   back   sky, moon, far town, ground, lane walls + fences, neighbour roofs, the home front (door, roof, hood, milk box, bicycle ...), L4 / L5, shadows.
//   mid    the box's FAR half: floor, far glass panes, far posts, far cap faces, shelf + phone + coins + directory, tube, moths, the bifold door leaves (a person inside stands in FRONT of this).
//   glass  the box's NEAR half: near glass panes (tint, reflection bands, streaks, grime, breath fog Ø25), mullions h 90 / 180, near posts, near cap faces, plinth.  A face pressing on the OUTSIDE is drawn after this.
//   front  anything nearer than 120 cm to the camera (nothing in the stock views).   light = tube / lamp / door pools + tube discs (screen blend).
//   c       { zoom 1, dx 0, dy 0 } slow push of every layer about (540, 1000); may be {} or null (people are NOT in it).
//   o.view      a VIEWS name of legend-kuchi-world.mjs or a view object { C, yaw, pitch, F, cx, cy } (default P-OUT in box(), R-LANE in lane()).   o.threat  overrides LK.mood for this call.
//   o.door      the bifold door 0..1 (0 shut, .25 cracked, 1 folded back against the W jamb; default 0).   o.receiver  0 hung .. 1 at her ear (default 0; the cord is drawn either way).
//   o.fog       breath fog on the glass 0..1 (default 1); o.fogFace "W" | "E" | "N" | "S" (default "W"); o.fogAt [x, y, h] (default the grin point 7905,-320,150).   Ø25 cm.
//   o.press     a pane name that is forced into the glass layer (default "W" in view P-GLASS: the pane a face presses on).
//   o.light     a KW.light(T) timeline (default KW.LIGHT: placeholder times; the board passes its own).   o.doorGlow 0..1 (default 0: the paper door glows blue after shot 29).
//   o.homeDoor  0..1 (default 0): the home's right sliding leaf (90 cm) slides left behind the left leaf; the opening shows the warm genkan (iwall / window warm, pebble floor, step up 35) and a warm trapezoid (<= 20 %) spills on the lane (back).
//   o.poolsUnder  true = the ground light pools (tube / L5 / L4 / door / moon strip, screen blend) are returned in S.ground (draw it right after S.back, BEFORE the people) instead of S.light; default false (S.ground is "" and the pools stay in S.light).
//                 Pools are nested ground polygons clipped at the near plane, so each slides off the lower frame edge instead of switching off.
//   o.bar       "lean" | "across" (the bar by the home door, shots 26+; default none).   o.moonEl degrees (default 18).
//   Returns { back, ground, mid, glass, front, light, at, cam, k, view, missing }: cam = KW.camera(view); k(x, y, h = 0) = stock k (25.5 * px per cm) at a plan point.
//     at.<name> = { x, y, kcm, khh, k } the screen point and the px per cm there: girlInside (feet) phone (the phone, N wall) ear (her ear, receiver at ear) wGlass (W pane centre) grin (her grin point on the W glass)
//     homeSill / homeDoorIn (the home door opening's centre on the sill / 40 cm inside it, for the grandmother; they follow o.homeDoor) door (S face, ground) kneel (her feet in 22) palm (the candy hand in 24) laneGirl (feet in 23) houseDoor (the door sill) L5 (the tube head) doorMid (door paper, h 90) tubeBox (box tube).
// BOX MATERIAL (FABLE-CHECK item 15, key-I6): LK has no key for these, so they are literal constants BOX below (the only hex in this file): posts #3f8f98 + light edge #7fc4c8, cap #c8386a / #8e2450, kick panel h 0-40 cream #e8dcc0 with a blue #3a5aa0 leaf every 15 cm.
// Lamp cone (item 12): one trapezoid (40 cm at the head, 300 cm on the ground) in BACK at 12 % (9 % at threat >= .6), never over people; tube pools #a8c8ff (tubePool) 8 / 14 / 22 %.
// Boxes: 90 x 90 x 215 at (7950,-300), posts 4 cm, panes h 10-198, mullions h 90 / 180, red cap, door = S face (y -255).  People never in here.
import * as LK from "./legend-kuchi-look.mjs";
import * as KW from "./legend-kuchi-world.mjs";
import * as KP from "./legend-kuchi-props.mjs";
let STREET = null; try { STREET = await import("./legend-kuchi-street.mjs"); } catch { STREET = null; }

const M = LK.M, E = LK.E, INK = LK.INK, { n, lerp, clamp, hash, mix } = LK;
const BOX = { post: "#3f8f98", edge: "#7fc4c8", cap: "#c8386a", capDk: "#8e2450", cream: "#e8dcc0", blue: "#3a5aa0" };
const PL = KW.PLAN, BOXP = PL.BOX, HOME = PL.HOME;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const D = (pts, close = true) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + (close ? "Z" : "");
const blob = (pts, ten = 0.5) => LK.smoothPath(pts, true, ten);
const dr = (a) => a * Math.PI / 180;

// ---------------------------------------------------------------- per-call state
let CAM, V, O, LV, TT, LAY, MISSING, HY, HZ, SRC, VNAME = "", FRONTZ = 120;
const add = (layer, z, svg, ord = 1) => { if (!svg) return; if (layer === "back" && z < FRONTZ) layer = "front"; LAY[layer].push({ z, svg, ord }); };
const flat = (layer) => LAY[layer].sort((a, b) => a.ord - b.ord || b.z - a.z).map((i) => i.svg).join("");
const pj = (x, y, h = 0) => CAM.project([x, y, h]);
const dep = (x, y, h = 0) => CAM.depth([x, y, h]);
const fadeC = (col, z) => (z > 1800 ? mix(col, HZ, clamp((z - 1800) / 9000, 0, 0.72)) : col);
const lw = (cm, z, mn = 0.7) => Math.max(mn, cm * CAM.F / Math.max(40, z));
const inkA = (w, op = 0.7) => `stroke="${INK}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-opacity="${op}"`;
const gpoly = (pts2, h = 0) => CAM.poly(pts2.map((p) => [p[0], p[1], h]));
const path = (pts3, fill, extra = "") => { const q = CAM.poly(pts3); return q.length > 2 ? `<path d="${D(q)}" fill="${fill}" ${extra}/>` : ""; };

// painted light on a face: each live source mixes its colour in by distance and by the angle to the face
function lit(col, p, nrm, amt = 1) {
  let c = col;
  for (const s of SRC) {
    const d = [s.p[0] - p[0], s.p[1] - p[1], s.p[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]) || 1, dn = (d[0] * nrm[0] + d[1] * nrm[1] + d[2] * nrm[2]) / L;
    if (dn <= 0 || s.a <= 0.01) continue;
    const f = clamp(1 - L / s.R) ** 1.15 * (0.35 + 0.65 * dn) * s.a * amt;
    if (f > 0.01) c = mix(c, s.col, clamp(f * 0.62, 0, 0.62));
  }
  return c;
}
// an axis-aligned slab: draws the faces the camera can see; o.fade (default true) fades far ones; returns svg
function slab(x0, x1, y0, y1, h0, h1, col, o = {}) {
  const C = CAM.C, zc = dep((x0 + x1) / 2, (y0 + y1) / 2, (h0 + h1) / 2), c = o.fade === false ? col : fadeC(col, zc), sw = lw(o.ink ?? 0.35, zc, 0.6);
  const ex = o.ink === 0 ? "" : inkA(sw, 0.65);
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mh = (h0 + h1) / 2;
  const F = [];
  if (C[0] < x0) F.push([[[x0, y0, h0], [x0, y1, h0], [x0, y1, h1], [x0, y0, h1]], [-1, 0, 0], [x0, my, mh], 0.1]);
  if (C[0] > x1) F.push([[[x1, y0, h0], [x1, y1, h0], [x1, y1, h1], [x1, y0, h1]], [1, 0, 0], [x1, my, mh], 0.1]);
  if (C[1] < y0) F.push([[[x0, y0, h0], [x1, y0, h0], [x1, y0, h1], [x0, y0, h1]], [0, -1, 0], [mx, y0, mh], 0]);
  if (C[1] > y1) F.push([[[x0, y1, h0], [x1, y1, h0], [x1, y1, h1], [x0, y1, h1]], [0, 1, 0], [mx, y1, mh], 0]);
  if (C[2] > h1) F.push([[[x0, y0, h1], [x1, y0, h1], [x1, y1, h1], [x0, y1, h1]], [0, 0, 1], [mx, my, h1], -0.12]);
  let s = "";
  for (const [q, nr, cen, sh] of F) {
    let cc = lit(sh > 0 ? mix(c, INK, sh) : sh < 0 ? mix(c, M.sky2, -sh) : c, cen, nr, o.lit ?? 1);
    s += path(q, cc, ex);
  }
  return s;
}
// a seeded set of short strokes on a vertical / flat face: origin P0, along U (unit), up V (unit), w x h cm
function faceMarks(P0, U, Vv, w, h, count, seed, cols, a, len, wcm, z) {
  let s = "";
  const sw = lw(wcm, z, 0.6);
  for (let i = 0; i < count; i++) {
    const u = hash(seed + i * 3) * w, v = hash(seed + i * 3 + 1) * h, L = len * (0.4 + hash(seed + i * 3 + 2)), u2 = Math.min(w, u + L);
    const p = CAM.project([P0[0] + U[0] * u + Vv[0] * v, P0[1] + U[1] * u + Vv[1] * v, P0[2] + U[2] * u + Vv[2] * v]);
    const q = CAM.project([P0[0] + U[0] * u2 + Vv[0] * v, P0[1] + U[1] * u2 + Vv[1] * v, P0[2] + U[2] * u2 + Vv[2] * v]);
    s += `<path d="M${n(p.x)},${n(p.y)} L${n(q.x)},${n(q.y)}" stroke="${cols[i % cols.length]}" stroke-width="${n(sw * (0.6 + hash(seed + i * 7)))}" stroke-linecap="round" opacity="${n(a * (0.6 + 0.6 * hash(seed + i * 11)))}"/>`;
  }
  return s;
}
const line3 = (a, b, col, wcm, op = 1, z = 500) => { const p = CAM.project(a), q = CAM.project(b); return `<path d="M${n(p.x)},${n(p.y)} L${n(q.x)},${n(q.y)}" stroke="${col}" stroke-width="${n(lw(wcm, z))}" stroke-linecap="round" opacity="${op}"/>`; };
// ground circle -> screen blobs (painted light pool): radii in cm
function pool(x, y, radii, col, alphas, seed, h = 0) {
  const c = pj(x, y, h); if (c.z < 40) return "";
  const fx = Math.cos(dr(V.yaw)), fy = Math.sin(dr(V.yaw)), rx = -Math.sin(dr(V.yaw)), ry = Math.cos(dr(V.yaw));
  const R = radii[0], a = pj(x + rx * R, y + ry * R, h), b = pj(x + fx * R, y + fy * R, h);
  const sx = Math.abs(a.x - c.x) / R, sy = Math.abs(b.y - c.y) / R;
  if (!(sx > 0)) return "";
  // the ground circle seen from the camera is an ellipse about the projected centre: rx = r sx (if the camera is not at the centre), ry = r sy
  return LK.lightBlobs(c.x, c.y, radii.map((r) => r * sx), col, alphas, seed, Math.max(0.05, sy / sx));
}

// ---------------------------------------------------------------- sky, moon, far town (fallback backdrop when K5's street() is not wired)
function dirPt(az, el, R = 1e5) { const a = dr(az), e = dr(el); return [CAM.C[0] + Math.cos(e) * Math.cos(a) * R, CAM.C[1] + Math.cos(e) * Math.sin(a) * R, CAM.C[2] + Math.sin(e) * R]; }
function sky() {
  const gid = LK.uid("sk"), y2 = HY, y1 = HY - 1500;
  let s = `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(y1)}" x2="0" y2="${n(y2)}"><stop offset="0" stop-color="${M.sky0}"/><stop offset=".5" stop-color="${mix(M.sky0, M.sky1, 0.85)}"/><stop offset=".8" stop-color="${M.sky1}"/><stop offset="1" stop-color="${M.sky2}"/></linearGradient></defs>`;
  s += `<rect x="-20" y="-20" width="1120" height="1960" fill="url(#${gid})"/>`;
  // long flat cloud streaks placed by direction
  for (let i = 0; i < 9; i++) {
    const az = hash(i * 7 + 1) * 360, el = 3 + hash(i * 7 + 2) * 22, p = dirPt(az, el), q = CAM.project(p);
    if (CAM.depth(p) <= 0 || q.x < -300 || q.x > 1380) continue;
    const w = 260 + 420 * hash(i + 9), h = 8 + 14 * hash(i + 11);
    s += `<path d="M${n(q.x - w / 2)},${n(q.y)} q${n(w * 0.3)},${n(-h)} ${n(w * 0.55)},${n(-h * 0.3)} t${n(w * 0.45)},${n(h * 0.5)} q${n(-w * 0.45)},${n(h * 0.9)} ${n(-w)},${n(-h * 0.2)} Z" fill="${mix(M.sky1, M.sky2, 0.55)}" opacity="${n(0.25 + 0.2 * hash(i + 3))}"/>`;
  }
  // haze band on the horizon
  s += `<rect x="-20" y="${n(HY - 70)}" width="1120" height="74" fill="${mix(M.sky2, M.sky1, 0.3)}" opacity=".35"/><rect x="-20" y="${n(HY - 26)}" width="1120" height="30" fill="${M.sky2}" opacity=".5"/>`;
  // the moon: flat disc, 3 flat halo rings, a shade side, craters
  const mq = KW.moonAt(CAM, O.moonEl ?? 18);
  if (mq.visible) {
    const R = mq.R, mc = mix(E.tube, M.sky2, 0.18), ring = (r, seed) => blob(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2, rr = r * (1 + jit(seed + i, 0.015)); return [mq.x + Math.cos(a) * rr, mq.y + Math.sin(a) * rr]; }));
    s += `<path d="${ring(R * 2.7, 11)}" fill="${mc}" opacity=".035"/><path d="${ring(R * 2.1, 14)}" fill="${mc}" opacity=".045"/><path d="${ring(R * 1.6, 12)}" fill="${mc}" opacity=".06"/><path d="${ring(R * 1.25, 15)}" fill="${mc}" opacity=".08"/>`;
    s += `<path d="${ring(R, 3)}" fill="${mc}"/>`;
    s += `<path d="M${n(mq.x + R * 0.2)},${n(mq.y - R * 0.97)} Q${n(mq.x + R * 1.32)},${n(mq.y)} ${n(mq.x + R * 0.15)},${n(mq.y + R * 0.98)} Q${n(mq.x + R * 0.82)},${n(mq.y)} ${n(mq.x + R * 0.2)},${n(mq.y - R * 0.97)} Z" fill="${mix(mc, M.sky1, 0.45)}" opacity=".7"/>`;
    for (const [ax, ay, r] of [[-0.32, -0.3, 0.17], [0.2, 0.34, 0.12], [-0.42, 0.36, 0.08], [0.32, -0.46, 0.07], [-0.08, 0.08, 0.06]]) s += `<ellipse cx="${n(mq.x + ax * R)}" cy="${n(mq.y + ay * R)}" rx="${n(r * R)}" ry="${n(r * R * 0.9)}" fill="${mix(mc, M.sky1, 0.3)}" opacity=".6"/>`;
  }
  return s;
}
// a hipped kawara roof on a plan rectangle: ridge along the longer axis. Draws the faces the camera sees (outward normal . (C - P) > 0)
function roofFace(q, rows, cols, col, seed, detail) {
  const C = CAM.C, a = q[0], b = q[1], c = q[2], d = q[3];
  const nrm = (() => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], X = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...X) || 1; return X.map((x) => x / L); })();
  const cen = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
  let dn = nrm[0] * (C[0] - cen[0]) + nrm[1] * (C[1] - cen[1]) + nrm[2] * (C[2] - cen[2]);
  let sg = 1; if (dn < 0) { sg = -1; dn = -dn; }
  const nn = nrm.map((x) => x * sg), z = CAM.depth(cen);
  if (nrm[0] * (C[0] - cen[0]) + nrm[1] * (C[1] - cen[1]) + nrm[2] * (C[2] - cen[2]) <= 0 && false) return "";
  const cc = fadeC(lit(col, cen, nn), z);
  let s = path(q, cc, inkA(lw(0.5, z, 0.6), 0.6));
  if (detail && z < 3600) {
    const L = (p, r, t) => [lerp(p[0], r[0], t), lerp(p[1], r[1], t), lerp(p[2], r[2], t)], sw = lw(0.9, z, 0.5);
    let g = "";
    for (let i = 1; i < rows; i++) { const t = i / rows, p0 = CAM.project(L(a, d, t)), p1 = CAM.project(L(b, c, t)); g += `M${n(p0.x)},${n(p0.y)}L${n(p1.x)},${n(p1.y)}`; }
    s += `<path d="${g}" stroke="${mix(cc, INK, 0.5)}" stroke-width="${n(sw)}" fill="none" opacity=".55"/>`;
    let g2 = "";
    for (let j = 1; j < cols; j++) { const t = j / cols, p0 = CAM.project(L(a, b, t)), p1 = CAM.project(L(d, c, t)); g2 += `M${n(p0.x)},${n(p0.y)}L${n(p1.x)},${n(p1.y)}`; }
    s += `<path d="${g2}" stroke="${mix(cc, E.tube, 0.25)}" stroke-width="${n(sw * 0.8)}" fill="none" opacity=".3"/>`;
  }
  return s;
}
function triFace(p, q, r, col) {
  const C = CAM.C, u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
  let X = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const L = Math.hypot(...X) || 1; X = X.map((x) => x / L);
  const cen = [(p[0] + q[0] + r[0]) / 3, (p[1] + q[1] + r[1]) / 3, (p[2] + q[2] + r[2]) / 3], dn = X[0] * (C[0] - cen[0]) + X[1] * (C[1] - cen[1]) + X[2] * (C[2] - cen[2]);
  if (dn < 0) X = X.map((x) => -x);
  const z = CAM.depth(cen);
  return path([p, q, r], fadeC(lit(col, cen, X), z), inkA(lw(0.5, z, 0.6), 0.6));
}
// a house: slab walls + hipped kawara roof. x0..x1 east, y0..y1 south; hw wall height, ridge height; o { far, win: [[x,y,h,w,hh,side], ...], lit }
function house(x0, x1, y0, y1, hw, ridge, seed, o = {}) {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, z = dep(cx, cy, hw);
  if (z < 200) return;
  const ov = 55, X0 = x0 - ov, X1 = x1 + ov, Y0 = y0 - ov, Y1 = y1 + ov, eh = hw - 12;
  const longX = (x1 - x0) >= (y1 - y0);
  let s = slab(x0, x1, y0, y1, 0, hw, o.wall || M.plaster, { lit: 1 });
  // lower dark boards
  s += slab(x0 - 0.5, x1 + 0.5, y0 - 0.5, y1 + 0.5, 0, Math.min(70, hw * 0.3), M.board, { ink: 0 });
  // windows (dark or lit) on the faces: o.win = [[side, u0, u1, h0, h1, lit]], side "N|S|E|W"
  for (const w of o.win || []) {
    const [side, u0, u1, h0, h1, lt] = w, d = 0.6;
    let q;
    if (side === "S" && CAM.C[1] > y1) q = [[x0 + u0, y1 + d, h0], [x0 + u1, y1 + d, h0], [x0 + u1, y1 + d, h1], [x0 + u0, y1 + d, h1]];
    else if (side === "N" && CAM.C[1] < y0) q = [[x0 + u0, y0 - d, h0], [x0 + u1, y0 - d, h0], [x0 + u1, y0 - d, h1], [x0 + u0, y0 - d, h1]];
    else if (side === "E" && CAM.C[0] > x1) q = [[x1 + d, y0 + u0, h0], [x1 + d, y0 + u1, h0], [x1 + d, y0 + u1, h1], [x1 + d, y0 + u0, h1]];
    else if (side === "W" && CAM.C[0] < x0) q = [[x0 - d, y0 + u0, h0], [x0 - d, y0 + u1, h0], [x0 - d, y0 + u1, h1], [x0 - d, y0 + u0, h1]];
    if (!q) continue;
    s += path(q, lt ? mix(E.window, M.plaster, 0.1) : mix(M.glass, INK, 0.7), inkA(lw(0.8, z, 0.6), 0.7));
  }
  // roof: eave rectangle at eh, ridge segment at ridge
  const rd = longX ? (Y1 - Y0) / 2 : (X1 - X0) / 2, rl = Math.min(rd * 0.95, 140);
  let A, B, C2, D2;   // eave corners NW NE SE SW; ridge ends R0 R1
  const NW = [X0, Y0, eh], NE = [X1, Y0, eh], SE = [X1, Y1, eh], SW = [X0, Y1, eh];
  let R0, R1;
  if (longX) { const my = (Y0 + Y1) / 2; R0 = [X0 + rd, my, ridge]; R1 = [X1 - rd, my, ridge]; } else { const mx = (X0 + X1) / 2; R0 = [mx, Y0 + rd, ridge]; R1 = [mx, Y1 - rd, ridge]; }
  const rows = o.far ? 4 : 7, rc = o.far ? 6 : 30, det = !o.far;
  if (longX) {
    s += roofFace([NW, NE, R1, R0], rows, rc, M.roof, seed, det) + roofFace([SE, SW, R0, R1], rows, rc, M.roof, seed + 1, det);
    s += triFace(NW, SW, R0, M.roof) + triFace(NE, SE, R1, M.roof);
  } else {
    s += roofFace([NE, SE, R1, R0], rows, rc, M.roof, seed, det) + roofFace([SW, NW, R0, R1], rows, rc, M.roof, seed + 1, det);
    s += triFace(NW, NE, R0, M.roof) + triFace(SE, SW, R1, M.roof);
  }
  // ridge cap
  const p0 = CAM.project(R0), p1 = CAM.project(R1);
  s += `<path d="M${n(p0.x)},${n(p0.y)}L${n(p1.x)},${n(p1.y)}" stroke="${fadeC(mix(M.roofT, INK, 0.2), z)}" stroke-width="${n(lw(10, z, 1.2))}" stroke-linecap="round"/>`;
  add("back", z, s);
}
function tree(x, y, h, r, seed) {
  const c = pj(x, y, h * 0.62), z = c.z; if (z < 200) return;
  const R = r * c.s, col = fadeC(M.tree, z);
  if (c.x < -R - 40 || c.x > 1120 + R) return;
  const pts = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2, rr = R * (1 + jit(seed + i, 0.16)); return [c.x + Math.cos(a) * rr, c.y + Math.sin(a) * rr * 0.9]; });
  const tr = pj(x, y, 0), tt = pj(x, y, h * 0.5);
  let s = `<path d="M${n(tr.x)},${n(tr.y)}L${n(tt.x)},${n(tt.y)}" stroke="${fadeC(M.board, z)}" stroke-width="${n(Math.max(1.5, 14 * c.s))}" stroke-linecap="round"/>`;
  s += `<path d="${blob(pts, 0.45)}" fill="${col}" ${inkA(Math.max(0.7, 0.4 * c.s), 0.5)}/>`;
  s += `<path d="${blob(pts.map((p) => [lerp(c.x - R * 0.25, p[0], 0.55), lerp(c.y - R * 0.3, p[1], 0.5)]), 0.45)}" fill="${mix(col, M.treeT, 0.5)}" opacity=".5"/>`;
  add("back", z, s);
}
function farTown() {
  const hv = Math.hypot(CAM.C[0] - 7600, CAM.C[1] - 1500);
  for (let ix = 0; ix < 22; ix++) for (let iy = 0; iy < 26; iy++) {
    const sd = ix * 101 + iy * 17, x = 3600 + ix * 520 + jit(sd, 150), y = -4600 + iy * 520 + jit(sd + 5, 150);
    if (hash(sd + 9) < 0.28) continue;
    const dx = 150 + 130 * hash(sd + 1), dy = 140 + 110 * hash(sd + 2);
    const x0 = x - dx, x1 = x + dx, y0 = y - dy, y1 = y + dy;
    // the world is already taken: road A, box, lane corridor, home
    if (y1 > -480 && y0 < 480 && x0 < 9000) continue;
    if (x1 > 6950 && x0 < 8250 && y1 > -480 && y0 < 5800) continue;
    if (Math.hypot(x - CAM.C[0], y - CAM.C[1]) < 900) continue;
    const q = pj(x, y, 200); if (q.z < 700 || q.z > 11000 || q.x < -500 || q.x > 1580) continue;
    const hw = 230 + 70 * hash(sd + 3), lt = hash(sd + 4) < 0.4;
    house(x0, x1, y0, y1, hw, hw + 150 + 60 * hash(sd + 6), sd, { far: true, wall: mix(M.plaster, M.block, 0.4), win: [["S", dx * 0.4, dx * 0.9, 110, 170, lt], ["N", dx * 0.4, dx * 0.9, 110, 170, lt], ["E", dy * 0.4, dy * 0.9, 110, 170, lt], ["W", dy * 0.4, dy * 0.9, 110, 170, lt]] });
    if (hash(sd + 7) < 0.45) tree(x + 330, y + 260, 520 + 200 * hash(sd + 8), 230 + 70 * hash(sd + 12), sd + 40);
  }
  void hv;
}

// ---------------------------------------------------------------- ground
function ground() {
  const ex = 14000, cx = CAM.C[0], cy = CAM.C[1];
  const own = !O._street;
  let s = own ? `<path d="${D(gpoly([[cx - ex, cy - ex], [cx + ex, cy - ex], [cx + ex, cy + ex], [cx - ex, cy + ex]]))}" fill="${mix(M.road, M.tree, 0.5)}"/>` : "";
  const fillQ = (x0, x1, y0, y1, col, op = 1, ex2 = "") => { const q = gpoly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); return q.length > 2 ? `<path d="${D(q)}" fill="${col}" opacity="${op}" ${ex2}/>` : ""; };
  // forecourt (paving), road A, lane
  s += fillQ(7100, 8700, -420, -214, mix(M.road, M.block, 0.28));
  if (own) { s += fillQ(-1500, 8700, -215, 215, M.road); s += fillQ(-1500, 8700, -190, 190, mix(M.road, INK, 0.06)); }
  s += fillQ(7430, 7770, 150, 4420, mix(M.road, INK, 0.12));
  // gutter lids: strips y +-190..215 (road), x 7430..7450 / 7750..7770 (lane), joints every 50 cm
  const gut = [];
  if (own) { gut.push([[6200, -215], [8700, -190]]); gut.push([[6200, 190], [8700, 215]]); }
  gut.push([[7430, 215], [7450, 4400]], [[7750, 215], [7770, 4400]]);
  for (const [a, b] of gut) {
    const horiz = b[0] - a[0] > b[1] - a[1];
    s += fillQ(a[0], b[0], a[1], b[1], mix(M.road, M.block, 0.18));
    let g = "";
    const st = 50, N0 = Math.ceil(((horiz ? b[0] - a[0] : b[1] - a[1])) / st), skip = (CAM.F > 1800 ? 1 : 1);
    for (let i = 0; i <= N0; i += skip) {
      const u = i * st, P = horiz ? [[a[0] + u, a[1]], [a[0] + u, b[1]]] : [[a[0], a[1] + u], [b[0], a[1] + u]];
      const p0 = pj(P[0][0], P[0][1], 0), p1 = pj(P[1][0], P[1][1], 0);
      if (p0.z < 30 || p1.z < 30 || p0.z > 3500) continue;
      g += `M${n(p0.x)},${n(p0.y)}L${n(p1.x)},${n(p1.y)}`;
    }
    s += `<path d="${g}" stroke="${mix(M.road, INK, 0.5)}" stroke-width="1.3" fill="none" opacity=".7"/>`;
  }
  // edge lines of road A
  if (own) { s += fillQ(6200, 8700, -182, -174, mix(M.pole, M.road, 0.45), 0.8); s += fillQ(6200, 8700, 174, 182, mix(M.pole, M.road, 0.45), 0.8); }
  // patched asphalt: world-locked rectangles
  const PT = [[7420, 7700, -120, -40, 1], [7800, 8100, 40, 130, 0], [7480, 7700, 420, 560, 1], [7500, 7650, 1250, 1480, 0], [7520, 7740, 2150, 2330, 1], [7450, 7600, 2900, 3110, 0], [7560, 7740, 3600, 3760, 1], [7500, 7700, 4050, 4180, 0], [7050, 7300, -100, -20, 0], [8000, 8400, -380, -300, 1]];
  PT.forEach(([x0, x1, y0, y1, d], i) => { s += fillQ(x0, x1, y0, y1, d ? mix(M.road, INK, 0.3) : mix(M.road, M.roadLit, 0.1), 0.4); });
  // L4 pool on the road (painted, not screen): fallback only
  if (own && LV.L4 > 0.05) {
    const radii = [420, 260, 140], als = [0.16, 0.22, 0.3];
    radii.forEach((r, j) => { const q = gpoly(Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2, rr = r * (1 + jit(j * 31 + i + 700, 0.06)); return [7400 + Math.cos(a) * rr, -130 + Math.sin(a) * rr]; })); if (q.length > 2) s += `<path d="${blob(q, 0.5)}" fill="${M.roadLit}" opacity="${n(als[j] * LV.L4)}"/>`; });
  }
  // puddles (sky in them)
  for (const [x, y, rx, ry] of [[7580, 1800, 110, 46], [7510, 2650, 90, 38], [7660, 3350, 120, 50], [7690, 420, 90, 40], [7560, 3900, 80, 34], [7800, 60, 120, 44]]) {
    const q = gpoly(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, rr = 1 + jit(x + i, 0.16); return [x + Math.cos(a) * rx * rr, y + Math.sin(a) * ry * rr]; }));
    if (q.length > 2) s += `<path d="${blob(q, 0.5)}" fill="${mix(M.sky1, M.road, 0.45)}" opacity=".55"/>`;
  }
  // box shadow from L4 (hard edge, + a 1.5 % larger copy at 30 %)
  {
    const Lp = [7400, -130, 460], pts = [];
    for (const [x, y] of [[7905, -345], [7995, -345], [7995, -255], [7905, -255]]) for (const h of [0, 215]) { const k = Lp[2] / (Lp[2] - h); pts.push([Lp[0] + (x - Lp[0]) * k, Lp[1] + (y - Lp[1]) * k]); }
    const hull = convex(pts), q = gpoly(hull);
    if (q.length > 2 && LV.L4 > 0.05 && !O.noShadow && hull.every((p) => dep(p[0], p[1], 0) > 60)) {
      const mxx = q.reduce((a, p) => a + p[0], 0) / q.length, myy = q.reduce((a, p) => a + p[1], 0) / q.length;
      s += `<path d="${D(q.map((p) => [mxx + (p[0] - mxx) * 1.015, myy + (p[1] - myy) * 1.015]))}" fill="${E.shadowGround}" opacity=".3"/><path d="${D(q)}" fill="${E.shadowGround}" opacity=".42"/>`;
    }
  }
  // grit, pebbles, cracks: world-locked cells in three rings
  s += grit();
  return s;
}
function convex(pts) {
  const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = []; for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  const up = []; for (const p of P.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
function groundType(x, y) {
  if (x > 7895 && x < 8005 && y > -355 && y < -245) return null;
  if (y > 4400) return null;
  if (y > 215 && (x < 7430 || x > 7770)) return null;
  if (y >= 190 && x >= 7430 && x <= 7770) return "lane";
  if (y > -215 && y < 215) return "road";
  if (y <= -215 && y > -420 && x > 7100 && x < 8700) return "court";
  return "verge";
}
function grit() {
  let s = "";
  const rings = [[10, 12, 190, 0], [28, 180, 520, 1], [84, 500, 1500, 2], [250, 1400, 4600, 3]], cx = CAM.C[0], cy = CAM.C[1];
  for (const [cell, lo, hi, lvl] of rings) {
    const R = Math.min(hi, 1700), i0 = Math.floor((cx - R) / cell), i1 = Math.ceil((cx + R) / cell), j0 = Math.floor((cy - R) / cell), j1 = Math.ceil((cy + R) / cell);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const sd = i * 7919 + j * 104729 + lvl * 31;
      const x = (i + hash(sd)) * cell, y = (j + hash(sd + 1)) * cell, gt = groundType(x, y); if (!gt) continue;
      const q = CAM.project([x, y, 0]); if (q.z < lo || q.z > hi || q.x < -60 || q.x > 1140 || q.y < HY + 1 || q.y > 1990) continue;
      const base = gt === "lane" ? mix(M.road, INK, 0.22) : gt === "court" ? mix(M.road, M.block, 0.28) : M.road;
      const pr = hash(sd + 2);
      if (pr < 0.55) {      // pebble / grit
        const rcm = cell * (0.04 + 0.07 * hash(sd + 3)) * (lvl === 0 ? 1.4 : 1), rx = Math.max(0.9, rcm * q.s), ry = Math.max(0.5, rx * 0.5);
        s += `<ellipse cx="${n(q.x)}" cy="${n(q.y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${hash(sd + 4) < 0.5 ? mix(base, INK, 0.38) : mix(base, M.roadLit, 0.34)}" opacity="${n(0.5 + 0.35 * hash(sd + 5))}"/>`;
        if (rx > 3) s += `<ellipse cx="${n(q.x - rx * 0.2)}" cy="${n(q.y - ry * 0.25)}" rx="${n(rx * 0.55)}" ry="${n(ry * 0.5)}" fill="${mix(base, M.roadLit, 0.5)}" opacity=".4"/>`;
      } else if (pr < (lvl === 0 ? 0.62 : 0.72)) {   // crack
        const a = hash(sd + 6) * Math.PI, L = cell * (0.5 + 0.9 * hash(sd + 7));
        const e = CAM.project([x + Math.cos(a) * L, y + Math.sin(a) * L, 0]), m = CAM.project([x + Math.cos(a + 0.4) * L * 0.5, y + Math.sin(a + 0.4) * L * 0.5, 0]);
        if (e.z > 20) s += `<path d="M${n(q.x)},${n(q.y)}Q${n(m.x)},${n(m.y)} ${n(e.x)},${n(e.y)}" stroke="${mix(base, INK, 0.6)}" stroke-width="${n(Math.max(0.6, 0.5 * q.s))}" fill="none" opacity=".6"/>`;
      } else if (pr < 0.8 && lvl === 1) {   // moss / damp stain
        s += `<ellipse cx="${n(q.x)}" cy="${n(q.y)}" rx="${n(Math.max(2, cell * 0.5 * q.s))}" ry="${n(Math.max(1, cell * 0.5 * q.s * 0.4))}" fill="${mix(base, M.tree, 0.5)}" opacity=".28"/>`;
      }
    }
  }
  return s;
}

// ---------------------------------------------------------------- lane walls, neighbours, wires
function laneWorld() {
  for (let y = 215; y < 4400; y += 200) {
    const y1 = Math.min(4400, y + 200), z = dep(7430, (y + y1) / 2, 75);
    if (z < 20) continue;
    // W: block wall 150, cap stones
    let s = slab(7410, 7430, y, y1, 0, 150, M.block, { lit: 1 }) + slab(7406, 7434, y, y1, 150, 158, mix(M.block, M.sky2, 0.1), { ink: 0.3 });
    if (z < 1800) {
      const C = CAM.C;
      if (C[0] > 7430) {   // inner face, E side
        s += faceMarks([7430, y, 0], [0, 1, 0], [0, 0, 1], y1 - y, 150, 18, y * 3 + 1, [mix(M.block, INK, 0.5)], 0.5, 38, 0.5, z);
        for (let h = 25; h < 150; h += 25) s += line3([7430, y, h], [7430, y1, h], mix(M.block, INK, 0.45), 0.5, 0.45, z);
        s += faceMarks([7430, y, 0], [0, 1, 0], [0, 0, 1], y1 - y, 60, 5, y + 9, [mix(M.block, M.tree, 0.55)], 0.45, 60, 3, z);   // moss at the foot
      }
    }
    add("back", z, s);
    // E: plank fence 170 with posts every 100
    let f = slab(7770, 7782, y, y1, 0, 170, M.board, { lit: 1 });
    for (let yy = y; yy < y1; yy += 100) f += slab(7766, 7786, yy, yy + 9, 0, 182, mix(M.board, INK, 0.2), { ink: 0.3 });
    if (z < 1800 && CAM.C[0] < 7770) {
      f += faceMarks([7770, y, 0], [0, 1, 0], [0, 0, 1], y1 - y, 170, 14, y * 5 + 3, [mix(M.board, INK, 0.5)], 0.45, 1e3, 0.5, z).replace(/L[^"]*"/g, (m) => m);
      for (let yy = y; yy <= y1; yy += 12) f += line3([7770, yy, 0], [7770, yy, 170], mix(M.board, INK, 0.45), 0.4, 0.35, z);
    }
    add("back", dep(7776, (y + y1) / 2, 85), f);
  }
}
function neighbours() {
  // the houses either side of the lane: walls hidden by the lane walls, roofs + upper wall + a lit window or two over them
  const W = [[7060, 7390, 560, 1280, 0], [7060, 7390, 1480, 2320, 1], [7060, 7390, 2500, 3250, 0], [7060, 7390, 3420, 4180, 1]];
  const Ee = [[7810, 8140, 380, 1120, 1], [7810, 8140, 1320, 2040, 0], [7810, 8140, 2260, 3040, 1], [7810, 8140, 3280, 4220, 0]];
  W.forEach(([x0, x1, y0, y1, lt], i) => house(x0, x1, y0, y1, 300 + 20 * (i % 2), 440 + 15 * i, 300 + i, { win: [["E", 60, 140, 190, 250, lt && i === 1], ["E", 220, 300, 190, 250, false]] }));
  Ee.forEach(([x0, x1, y0, y1, lt], i) => house(x0, x1, y0, y1, 290 + 20 * (i % 2), 430 + 12 * i, 400 + i, { win: [["W", 80, 160, 190, 250, lt && i === 0], ["W", 260, 340, 190, 250, false]] }));
  tree(7140, 1330, 620, 260, 71); tree(8230, 2150, 700, 300, 72); tree(7110, 3350, 560, 240, 73); tree(8210, 3210, 600, 260, 74);
}
function wire(a, b, sag, col, wcm) {
  const pts = Array.from({ length: 13 }, (_, i) => { const u = i / 12, q = CAM.project([lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u) - sag * 4 * u * (1 - u)]); return q; });
  if (pts.some((p) => p.z < 30)) return "";
  const z = (pts[0].z + pts[12].z) / 2;
  return `<path d="${D(pts.map((p) => [p.x, p.y]), false)}" stroke="${col}" stroke-width="${n(lw(wcm, z, 0.8))}" fill="none" opacity=".8"/>`;
}
function wires() {
  let s = "";
  for (const y of [1200, 2600]) s += wire([7390, y, 330], [7810, y + 20, 335], 22, mix(INK, M.road, 0.3), 0.7);
  s += wire([7700, 4050, 425], [7640, 4360, 262], 18, mix(INK, M.road, 0.3), 0.7);
  add("back", 900, s);
}

// ---------------------------------------------------------------- L4 (fallback) + L5
function lampL4() {
  if (O._street) return;
  const p = pj(7400, -240, 0), z = p.z; if (z < 100 || dep(7400, -130, 460) < 100) return;
  let s = KP.prop("pole", p.x, p.y, p.s, { arm: 1, level: LV.L4, dir: 1 }, TT);
  add("back", z, s);
}
// lamp cone: ONE trapezoid, 40 cm at the head to 300 cm on the ground, in back (never over people): 12 %, 9 % at threat >= .6
function cone(x, y, h, col, lv) {
  if (lv < 0.02 || dep(x, y, h) < 60) return;
  const r = [-Math.sin(dr(V.yaw)), Math.cos(dr(V.yaw))], P = (w, hh) => [x + r[0] * w, y + r[1] * w, hh];
  add("back", dep(x, y, h) + 40, path([P(-20, h), P(20, h), P(150, 0), P(-150, 0)], col, `opacity="${n((LK.threat() >= 0.6 ? 0.09 : 0.12) * lv)}"`));
}
function lampL5() {
  const foot = pj(7700, 4050, 0), z = foot.z; if (z < 60 || dep(7700, 4050, 430) < 60) return;
  let s = slab(7692, 7708, 4042, 4058, 0, 430, M.pole, { lit: 1 }) + slab(7686, 7714, 4039, 4061, 424, 434, mix(M.pole, INK, 0.3), { ink: 0.3 });
  const h = pj(7700, 4050, 430);
  s += KP.prop("tube", h.x, h.y + 3 * h.s, h.s, { type: "L5", level: LV.L5 }, TT);
  add("back", z, s);
  cone(7700, 4050, 430, E.tubePool, LV.L5);
}

// ---------------------------------------------------------------- the home outside (front plane y 4400, x 7200-8400)
function home() {
  const Y = 4400, z = dep(7600, Y, 100); if (z < 60) return;
  const spriteOk = (x, y, h) => dep(x, y, h) > 60 && dep(x, y, h + 100) > 60;
  const lt = clamp(LV.pendant), glow = clamp(O.doorGlow ?? 0);
  const paperC = mix(mix(M.paper, E.pendant, 0.55 * lt), E.doorGlow, 0.7 * glow);
  const P = (x, h, d = 0) => [x, Y - d, h];
  const qd = (x0, x1, h0, h1, d = 0) => [P(x0, h0, d), P(x1, h0, d), P(x1, h1, d), P(x0, h1, d)];
  const cen = [7600, Y, 100], nr = [0, -1, 0], sw = lw(0.5, z, 0.6);
  let s = "";
  // wall: plaster over dark boards, timber posts
  s += path(qd(7200, 8400, 0, 250), fadeC(lit(M.plaster, cen, nr), z), inkA(sw));
  s += path(qd(7200, 8400, 0, 62), lit(M.board, cen, nr), inkA(sw));
  s += faceMarks([7200, Y - 0.2, 0], [1, 0, 0], [0, 0, 1], 1200, 62, 60, 501, [mix(M.board, INK, 0.5)], 0.5, 40, 1, z);
  for (let x = 7200; x <= 8400; x += 150) s += path(qd(x - 4, x + 4, 62, 250, 0.3), mix(M.wood, M.plaster, 0.1), inkA(sw, 0.4));
  s += faceMarks([7200, Y - 0.3, 62], [1, 0, 0], [0, 0, 1], 1200, 188, 90, 77, [mix(M.plaster, M.plasterL, 0.3), mix(M.plaster, M.plasterT, 0.5)], 0.22, 60, 3, z);
  s += path(qd(7200, 8400, 62, 66, 0.4), M.wood, inkA(sw, 0.4));
  // W window: lit shoji (tatami room)
  const wl = clamp(1, 0, 1);
  s += path(qd(7230, 7390, 78, 170, 0.6), mix(M.wood, INK, 0.2), inkA(sw));
  s += path(qd(7238, 7382, 84, 164, 1), mix(E.window, M.paper, 0.2), "");
  for (let i = 1; i < 6; i++) s += path(qd(7238 + i * 24 - 0.8, 7238 + i * 24 + 0.8, 84, 164, 1.2), mix(M.wood, INK, 0.3), "");
  for (let h = 100; h < 164; h += 16) s += path(qd(7238, 7382, h - 0.7, h + 0.7, 1.2), mix(M.wood, INK, 0.3), "");
  // E window: dark glass with a sill
  s += path(qd(8010, 8150, 90, 165, 0.6), mix(M.wood, INK, 0.2), inkA(sw)) + path(qd(8016, 8144, 96, 159, 1), mix(M.glass, INK, 0.75), "") + path(qd(8000, 8160, 84, 90, 3), M.wood, inkA(sw, 0.5));
  s += line3(P(8080, 96, 1.2), P(8080, 159, 1.2), mix(M.wood, INK, 0.2), 1.5, 0.9, z);
  // the door: lintel, two fixed panels (60), two sliding leaves (90), lattice over paper
  s += path(qd(7436, 7764, 178, 196, 1.5), M.wood, inkA(sw));
  s += path(qd(7444, 7756, 4, 180, 1), mix(M.wood, INK, 0.25), "");
  const paper = (x0, x1) => path(qd(x0, x1, 3, 178, 2), paperC, "");
  // homeDoor 0..1: the right leaf (90) slides left behind the left leaf; the opening shows the warm genkan
  const hd = clamp(O.homeDoor ?? 0), X0 = 7690 - 90 * hd, X1 = 7690;
  if (hd > 0.01) {
    const gw = mix(M.iwall, E.window, 0.8), Q = (pts) => pts;
    s += path(Q([[X0, 4700, 35], [X1, 4700, 35], [X1, 4700, 178], [X0, 4700, 178]]), gw, "");                       // back wall (iwall, warm)
    s += path(Q([[X1, 4400, 0], [X1, 4700, 0], [X1, 4700, 178], [X1, 4400, 178]]), mix(gw, M.wood, 0.3), "");         // jamb wall
    s += path(Q([[X0, 4400, 178], [X1, 4400, 178], [X1, 4700, 178], [X0, 4700, 178]]), mix(M.board, E.window, 0.12), "");   // ceiling
    s += path(Q([[X0, 4580, 35], [X1, 4580, 35], [X1, 4700, 35], [X0, 4700, 35]]), mix(M.wood, E.window, 0.65), "");   // raised floor
    s += path(Q([[X0, 4580, 0], [X1, 4580, 0], [X1, 4580, 35], [X0, 4580, 35]]), mix(M.wood, E.window, 0.5), inkA(sw, 0.4));   // step riser
    s += path(Q([[X0, 4400, 0.2], [X1, 4400, 0.2], [X1, 4580, 0.2], [X0, 4580, 0.2]]), mix(M.tataki, E.window, 0.6), "");   // pebble floor
    for (let i = 0; i < 40; i++) { const px = X0 + 3 + hash(i + 900) * (X1 - X0 - 6), py = 4405 + hash(i + 930) * 170, q = CAM.project([px, py, 0.4]), r = Math.max(0.8, (0.9 + 0.8 * hash(i + 960)) * q.s); if (q.z > 40) s += `<ellipse cx="${n(q.x)}" cy="${n(q.y)}" rx="${n(r * 1.2)}" ry="${n(r * 0.6)}" fill="${hash(i + 990) < 0.5 ? mix(M.tataki, INK, 0.35) : mix(M.tataki, E.window, 0.6)}" opacity=".8"/>`; }
  }
  const parts = [[7450, 7510], [7690, 7750], [7600 - 90 * hd, 7690 - 90 * hd], [7510, 7600]];
  for (const [a, b] of parts) {
    s += paper(a, b);
    // lattice: vertical bars every 15, 4 horizontal rails
    const nb = Math.round((b - a) / 15);
    for (let i = 0; i <= nb; i++) s += path(qd(a + i * (b - a) / nb - 0.9, a + i * (b - a) / nb + 0.9, 3, 178, 2.4), mix(M.wood, INK, 0.2), "");
    for (const h of [3, 48, 92, 135, 177]) s += path(qd(a, b, h - 1.3, h + 1.3, 2.4), mix(M.wood, INK, 0.2), "");
  }
  s += path(qd(7597 - 90 * hd + (hd > 0.01 ? 90 * hd : 0), 7603 - 90 * hd + (hd > 0.01 ? 90 * hd : 0), 3, 178, 2.8), mix(M.wood, INK, 0.45), "");   // the overlap of the two leaves
  // sill + the 2.5 cm gap: a lit sliver
  s += path(qd(7436, 7764, -0.5, 3, 0), M.tataki, inkA(sw, 0.5));
  s += path(qd(7450, 7750, 0.4, 2.9, 1.8), mix(E.pendant, M.paper, 0.1), `opacity="${n(0.15 + 0.85 * lt)}"`);
  // blank nameplate + milk box (sprites) + bar
  const np = pj(7790, Y - 1, 150);
  s += path(qd(7784, 7798, 142, 160, 1.5), mix(M.plaster, M.paper, 0.35), inkA(sw, 0.5));
  add("back", z + 1, s);
  if (hd > 0.01) {   // warm trapezoid on the lane (<= 20 %)
    const q = gpoly([[X0, 4400], [X1, 4400], [Math.min(7770, X1 + 150), 4400 - 420], [Math.max(7430, X0 - 150), 4400 - 420]]);
    if (q.length > 2) add("back", 1e5, `<path d="${D(q)}" fill="${E.window}" opacity="${n(0.2 * hd)}"/>`);
  }
  let sp = "";
  const mb = pj(7835, Y - 3, 70); if (spriteOk(7835, Y - 3, 70)) sp += KP.prop("milkBox", mb.x, mb.y, mb.s, {}, TT);
  const bc = pj(8250, Y - 4, 0); if (spriteOk(8250, Y - 4, 0)) sp += KP.prop("bicycle", bc.x, bc.y, bc.s, { dir: 1 }, TT);
  void np;
  // morning glories on the E end: vine up the post, leaves, 7 flowers
  let g = "";
  const vx = 8330; let pts = [];
  for (let i = 0; i <= 14; i++) { const h = i / 14 * 236, x = vx + Math.sin(i * 1.3 + 1) * 10 + jit(i + 600, 4), q = CAM.project([x, Y - 3, h]); pts.push([q.x, q.y]); }
  g += `<path d="${D(pts, false)}" stroke="${M.tree}" stroke-width="${n(Math.max(0.8, 1.2 * pj(vx, Y, 100).s))}" fill="none"/>`;
  for (let i = 0; i < 22; i++) { const h = 10 + hash(i + 610) * 235, x = vx + jit(i + 640, 28), q = CAM.project([x, Y - 3.5, h]), r = Math.max(1.5, 7 * q.s); g += `<path d="M${n(q.x)},${n(q.y)} q${n(r * 0.8)},${n(-r * 0.9)} ${n(r * 1.6)},${n(0)} q${n(-r * 0.7)},${n(r * 0.9)} ${n(-r * 1.6)},${n(0)}Z" fill="${hash(i + 650) < 0.5 ? M.treeT : M.tree}" opacity=".9"/>`; }
  for (let i = 0; i < 7; i++) { const h = 40 + hash(i + 670) * 190, x = vx + jit(i + 690, 24), q = CAM.project([x, Y - 4, h]), r = Math.max(2, 6 * q.s); g += `<ellipse cx="${n(q.x)}" cy="${n(q.y)}" rx="${n(r)}" ry="${n(r * 0.9)}" fill="${i % 2 ? M.pink : mix(M.glass, M.pink, 0.35)}" ${inkA(Math.max(0.6, r * 0.12), 0.5)}/><ellipse cx="${n(q.x)}" cy="${n(q.y)}" rx="${n(r * 0.3)}" ry="${n(r * 0.28)}" fill="${mix(M.pink, E.tube, 0.5)}"/>`; }
  sp += g;
  add("back", z, sp);
  if (O.bar) {
    const b = pj(O.bar === "lean" ? 7438 : 7600, Y - 6, O.bar === "lean" ? 0 : 95);
    if (b.z > 60) add("back", z - 1, KP.prop("bar", b.x, b.y, b.s, { state: O.bar, rot: O.bar === "lean" ? 78 : 0 }, TT));
  }
  // tiled hood over the door (fascia + soffit + roof edge), then the main roof (hip), eave 245 at y 4340, ridge 520 at y 4800
  let h = path([[7380, Y - 100, 196], [7820, Y - 100, 196], [7820, Y - 100, 214], [7380, Y - 100, 214]], lit(M.roofT, [7600, Y - 100, 205], [0, -1, 0]), inkA(sw));
  h += path([[7380, Y - 100, 196], [7820, Y - 100, 196], [7820, Y, 232], [7380, Y, 232]], mix(M.boardL, M.board, 0.3), inkA(sw, 0.4));   // soffit (seen from below)
  h += roofFace([[7370, Y - 100, 214], [7830, Y - 100, 214], [7830, Y, 250], [7370, Y, 250]], 5, 20, M.roof, 91, true);
  add("back", z - 2, h);
  const eh = 245, ey = 4340, rx0 = 7500, rx1 = 8100, ry = 4800, rh = 520;
  let r = roofFace([[7140, ey, eh], [8460, ey, eh], [rx1, ry, rh], [rx0, ry, rh]], 9, 40, M.roof, 31, true);
  r += triFace([7140, ey, eh], [7140, ey + 520, eh], [rx0, ry, rh], M.roof) + triFace([8460, ey, eh], [8460, ey + 520, eh], [rx1, ry, rh], M.roof);
  r += path([[7140, ey, eh], [8460, ey, eh], [8460, ey, eh - 12], [7140, ey, eh - 12]], lit(mix(M.roofT, M.board, 0.4), [7600, ey, eh], [0, -1, 0]), inkA(sw));
  const p0 = pj(rx0, ry, rh), p1 = pj(rx1, ry, rh);
  r += `<path d="M${n(p0.x)},${n(p0.y)}L${n(p1.x)},${n(p1.y)}" stroke="${mix(M.roofT, INK, 0.2)}" stroke-width="${n(lw(12, z, 1.5))}" stroke-linecap="round"/>`;
  add("back", z + 3, r);
}

// ---------------------------------------------------------------- the box
function pane(a, b, h0, h1, name, layer, seed, ord) {
  const Q = CAM.poly([[a[0], a[1], h0], [b[0], b[1], h0], [b[0], b[1], h1], [a[0], a[1], h1]]); if (Q.length < 3) return;
  const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, z = dep(cx, cy, (h0 + h1) / 2), len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
  const at = (u, v) => { const q = CAM.project([a[0] + ux * len * u, a[1] + uy * len * u, lerp(h0, h1, v)]); return [q.x, q.y]; };
  const near = layer === "glass", tint = mix(M.glass, M.sky0, 0.45);
  let s = `<path d="${D(Q)}" fill="${tint}" opacity="${near ? 0.3 : 0.2}"/>`;
  const sw = (cm) => lw(cm, z, 0.7);
  // reflection bands (the tube in the pane): two skewed strips
  const tl = clamp(LV.tube);
  for (const [u0, u1, sk] of [[0.12, 0.2, 0.3], [0.27, 0.3, 0.3]]) s += `<path d="${D([at(u0, 0.02), at(u1, 0.02), at(u1 + sk, 0.98), at(u0 + sk, 0.98)])}" fill="${E.tube}" opacity="${n(0.06 + 0.07 * tl)}"/>`;
  // grime at the foot, streaks from the top / mullions
  s += `<path d="${D([at(0, 0), at(1, 0), at(1, 0.13), at(0.5, 0.17), at(0, 0.12)])}" fill="${M.glassT}" opacity=".28"/>`;
  let st = "", st2 = "";
  const nst = near ? 9 : 5;
  for (let i = 0; i < nst; i++) {
    const u = 0.06 + 0.88 * hash(seed + i * 5), v0 = 0.98 - 0.1 * hash(seed + i * 5 + 1), L = 0.18 + 0.5 * hash(seed + i * 5 + 2), dxu = jit(seed + i * 5 + 3, 0.025);
    const p0 = at(u, v0), p1 = at(u + dxu * 0.4, v0 - L * 0.5), p2 = at(u + dxu, v0 - L);
    st += `M${n(p0[0])},${n(p0[1])}Q${n(p1[0])},${n(p1[1])} ${n(p2[0])},${n(p2[1])}`;
    const q0 = at(u + 0.012, v0 - 0.02), q2 = at(u + dxu + 0.012, v0 - L);
    st2 += `M${n(q0[0])},${n(q0[1])}L${n(q2[0])},${n(q2[1])}`;
  }
  s += `<path d="${st}" stroke="${mix(M.glass, E.tube, 0.45)}" stroke-width="${n(sw(1.1))}" fill="none" stroke-linecap="round" opacity=".42"/><path d="${st2}" stroke="${mix(M.glass, INK, 0.5)}" stroke-width="${n(sw(0.6))}" fill="none" opacity=".3"/>`;
  // smudges
  for (let i = 0; i < 3; i++) { const u = 0.15 + 0.7 * hash(seed + 90 + i), v = 0.2 + 0.6 * hash(seed + 95 + i), c = at(u, v), r = lw(5 + 4 * hash(seed + 99 + i), z, 2); s += `<ellipse cx="${n(c[0])}" cy="${n(c[1])}" rx="${n(r)}" ry="${n(r * 0.7)}" fill="${mix(M.glass, E.tube, 0.3)}" opacity=".1"/>`; }
  // mullions h 90 and 180 + head and foot rails
  for (const mh of [90, 180]) s += path([[a[0], a[1], mh - 1.6], [b[0], b[1], mh - 1.6], [b[0], b[1], mh + 1.6], [a[0], a[1], mh + 1.6]], lit(BOX.post, [cx, cy, mh], [uy, -ux, 0], 0.6), inkA(lw(0.3, z, 0.5), 0.6));
  s += path([[a[0], a[1], 40], [b[0], b[1], 40], [b[0], b[1], 43], [a[0], a[1], 43]], mix(BOX.post, INK, 0.2), "") + path([[a[0], a[1], 197], [b[0], b[1], 197], [b[0], b[1], 200], [a[0], a[1], 200]], mix(BOX.post, INK, 0.2), "");
  // breath fog Ø25 + a wiped swipe
  const fl = clamp(O.fog ?? 1);
  if (fl > 0.02 && name === (O.fogFace || "W")) {
    const fa = O.fogAt || [7905, -320, 150], fu = (fa[0] - a[0]) * ux + (fa[1] - a[1]) * uy, F = (r, sd, ex = 1) => Array.from({ length: 16 }, (_, i) => { const t = i / 16 * Math.PI * 2, rr = r * (1 + jit(sd + i, 0.07)), q = CAM.project([a[0] + ux * (fu + Math.cos(t) * rr * ex), a[1] + uy * (fu + Math.cos(t) * rr * ex), fa[2] + Math.sin(t) * rr]); return [q.x, q.y]; });
    const fc = mix(M.glass, E.tube, 0.6);
    s += `<path d="${blob(F(19, 800, 1.1), 0.5)}" fill="${fc}" opacity="${n(0.1 * fl)}"/><path d="${blob(F(12.5, 820), 0.5)}" fill="${fc}" opacity="${n(0.16 * fl)}"/><path d="${blob(F(8, 840), 0.5)}" fill="${fc}" opacity="${n(0.14 * fl)}"/>`;
    // drips under the fog + a wiped swipe through it
    let dr2 = ""; for (let i = 0; i < 4; i++) { const t0 = CAM.project([a[0] + ux * (fu - 8 + i * 5.5), a[1] + uy * (fu - 8 + i * 5.5), fa[2] - 11]), t1 = CAM.project([a[0] + ux * (fu - 8 + i * 5.5), a[1] + uy * (fu - 8 + i * 5.5), fa[2] - 18 - 12 * hash(i + 850)]); dr2 += `M${n(t0.x)},${n(t0.y)}L${n(t1.x)},${n(t1.y)}`; }
    s += `<path d="${dr2}" stroke="${fc}" stroke-width="${n(sw(0.9))}" stroke-linecap="round" opacity="${n(0.3 * fl)}" fill="none"/>`;
    const w0 = CAM.project([a[0] + ux * (fu - 8), a[1] + uy * (fu - 8), fa[2] - 6]), w1 = CAM.project([a[0] + ux * (fu + 1), a[1] + uy * (fu + 1), fa[2] + 2]), w2 = CAM.project([a[0] + ux * (fu + 7), a[1] + uy * (fu + 7), fa[2] + 8]);
    s += `<path d="M${n(w0.x)},${n(w0.y)}Q${n(w1.x)},${n(w1.y)} ${n(w2.x)},${n(w2.y)}" stroke="${mix(M.glass, M.sky0, 0.5)}" stroke-width="${n(sw(2.6))}" stroke-linecap="round" fill="none" opacity="${n(0.5 * fl)}"/>`;
  }
  add(layer, z, s, ord);
}
// kick panel h 0-40: cream, a blue leaf every 15 cm (a = start, b = end of the panel on the plan)
function kick(a, b, layer, ord) {
  const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, z = dep(cx, cy, 20), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (len < 1) return;
  const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, nr = [uy, -ux, 0];
  let s = path([[a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], 40], [a[0], a[1], 40]], lit(BOX.cream, [cx, cy, 20], nr, 0.5), inkA(lw(0.35, z, 0.6), 0.6));
  s += path([[a[0], a[1], 36], [b[0], b[1], 36], [b[0], b[1], 40], [a[0], a[1], 40]], BOX.blue, "");
  const P = (u, h) => [a[0] + ux * u, a[1] + uy * u, h];
  for (let u = 7.5; u < len - 4; u += 15) {
    const leaf = Array.from({ length: 12 }, (_, i) => { const t = i / 12 * Math.PI * 2; return P(u + Math.cos(t) * 3.6, 18 + Math.sin(t) * 9 * (1 + 0.25 * Math.cos(t))); });
    s += path(leaf, BOX.blue, "") + line3(P(u, 11), P(u, 25), BOX.cream, 0.5, 0.9, z);
  }
  add(layer, z - 0.3, s, ord);
}
function post(x, y, layer, ord) {
  const x0 = x - 2, x1 = x + 2, y0 = y - 2, y1 = y + 2, z = dep(x, y, 100);
  let s = slab(x0, x1, y0, y1, 0, 200, BOX.post, { lit: 1 });
  // rim on the edge that faces the inside (the tube side)
  const ix = Math.sign(BOXP.c[0] - x), iy = Math.sign(BOXP.c[1] - y), a = pj(x + ix * 1.8, y + iy * 1.8, 40), b = pj(x + ix * 1.8, y + iy * 1.8, 196);
  s += `<path d="M${n(a.x)},${n(a.y)}L${n(b.x)},${n(b.y)}" stroke="${BOX.edge}" stroke-width="${n(lw(1.1, z, 1.2))}" opacity="${n(0.5 + 0.5 * clamp(LV.tube))}" stroke-linecap="round"/>`;
  add(layer, z, s, ord);
}
function boxScene() {
  const [bx, by] = BOXP.c, x0 = bx - 45, x1 = bx + 45, y0 = by - 45, y1 = by + 45, zc = dep(bx, by, 100), C = CAM.C;
  const side = (zf) => (zf < zc - 6 ? "glass" : "mid");
  const press = O.press ?? (VNAME === "P-GLASS" ? "W" : null);
  const faces = { N: [[x0, y0], [x1, y0], [bx, y0]], S: [[x0, y1], [x1, y1], [bx, y1]], W: [[x0, y0], [x0, y1], [x0, by]], E: [[x1, y0], [x1, y1], [x1, by]] };
  const open = clamp(O.door ?? 0);
  // floor + ceiling: always behind the people (mid ord 0); floor lit by the tube
  const tl = clamp(LV.tube);
  add("mid", 1e6, path([[x0, y0, 0.3], [x1, y0, 0.3], [x1, y1, 0.3], [x0, y1, 0.3]], mix(mix(M.road, INK, 0.3), E.tubePool, 0.06 * tl), ""), 0);
  add("mid", 1e6 - 1, path([[x0 + 4, y0 + 4, 0.5], [x1 - 4, y0 + 4, 0.5], [x1 - 4, y1 - 4, 0.5], [x0 + 4, y1 - 4, 0.5]], mix(mix(M.road, INK, 0.3), E.tubePool, 0.12 * tl), `opacity=".5"`), 0);
  // panes
  for (const [name, [a, b, c]] of Object.entries(faces)) {
    if (name === "S" && open > 0.02) continue;
    const zf = dep(c[0], c[1], 100), layer = press === name ? "glass" : side(zf);
    // pane geometry: skip posts' width
    const pa = name === "N" || name === "S" ? [a[0] + 2, a[1]] : [a[0], a[1] + 2], pb = name === "N" || name === "S" ? [b[0] - 2, b[1]] : [b[0], b[1] - 2];
    pane(pa, pb, 40, 198, name, layer, name.charCodeAt(0) * 13, layer === "mid" ? 1 : 1);
    // pale door frame lines on S (closed): centre fold + handle
    if (name === "S") {
      const z = zf, hc = [bx, y1, 100];
      add(layer, z - 0.5, path([[bx - 0.7, y1, 10], [bx + 0.7, y1, 10], [bx + 0.7, y1, 198], [bx - 0.7, y1, 198]], mix(M.pole, INK, 0.3), "") + path([[bx + 6, y1, 98], [bx + 9, y1, 98], [bx + 9, y1, 112], [bx + 6, y1, 112]], M.pole, inkA(0.5, 0.5)), layer === "mid" ? 2 : 1);
      void hc;
    }
  }
  // door leaves (bifold) on the S face, W jamb hinge
  if (open > 0.02) {
    const th = Math.acos(clamp(1 - open, -1, 1)), hx = x0 + 4, hy = y1, L = 41, e1 = [hx + L * Math.cos(th), hy - L * Math.sin(th)], e2 = [hx + 2 * L * Math.cos(th), hy];
    pane([hx, hy], e1, 40, 198, "L1", "mid", 301, 2); pane(e1, e2, 40, 198, "L2", "mid", 302, 2); kick([hx, hy], e1, "mid", 2); kick(e1, e2, "mid", 2);
    for (const e of [e1]) { const zz = dep(e[0], e[1], 100); add("mid", zz, slab(e[0] - 1.5, e[0] + 1.5, e[1] - 1.5, e[1] + 1.5, 8, 200, M.pole, { lit: 1 }), 2); }
  }
  // posts
  for (const [x, y] of [[x0 + 2, y0 + 2], [x1 - 2, y0 + 2], [x0 + 2, y1 - 2], [x1 - 2, y1 - 2]]) post(x, y, side(dep(x, y, 100)), 1);
  // plinth + cap (red) with soffit
  for (const [nm, [a, b, c]] of Object.entries({ N: [[x0, y0], [x1, y0], [bx, y0]], S: [[x0, y1], [x1, y1], [bx, y1]], W: [[x0, y0], [x0, y1], [x0, by]], E: [[x1, y0], [x1, y1], [x1, by]] })) { void nm; void a; void b; void c; }
  for (const [nm, [a, b, c]] of Object.entries(faces)) { if (nm === "S" && open > 0.02) continue; const pa = nm === "N" || nm === "S" ? [a[0] + 2, a[1]] : [a[0], a[1] + 2], pb = nm === "N" || nm === "S" ? [b[0] - 2, b[1]] : [b[0], b[1] - 2]; kick(pa, pb, press === nm ? "glass" : side(dep(c[0], c[1], 20)), 1); }
  // cap: 4 faces (overhang 5), far faces to mid, near faces + top to glass; soffit in mid
  const cx0 = x0 - 5, cx1 = x1 + 5, cy0 = y0 - 5, cy1 = y1 + 5, ch0 = 200, ch1 = 215;
  add("mid", dep(bx, by, 199) + 1, path([[cx0, cy0, ch0], [cx1, cy0, ch0], [cx1, cy1, ch0], [cx0, cy1, ch0]], lit(BOX.capDk, [bx, by, 200], [0, 0, -1], 0.15), ""), 1);
  const capFaces = [["N", C[1] < cy0, [[cx0, cy0, ch0], [cx1, cy0, ch0], [cx1 - 6, cy0 + 6, ch1], [cx0 + 6, cy0 + 6, ch1]], [0, -1, 0.3], [bx, cy0, 207]], ["S", C[1] > cy1, [[cx0, cy1, ch0], [cx1, cy1, ch0], [cx1 - 6, cy1 - 6, ch1], [cx0 + 6, cy1 - 6, ch1]], [0, 1, 0.3], [bx, cy1, 207]],
    ["W", C[0] < cx0, [[cx0, cy0, ch0], [cx0, cy1, ch0], [cx0 + 6, cy1 - 6, ch1], [cx0 + 6, cy0 + 6, ch1]], [-1, 0, 0.3], [cx0, by, 207]], ["E", C[0] > cx1, [[cx1, cy0, ch0], [cx1, cy1, ch0], [cx1 - 6, cy1 - 6, ch1], [cx1 - 6, cy0 + 6, ch1]], [1, 0, 0.3], [cx1, by, 207]]];
  for (const [nm, vis, q, nr, cen] of capFaces) {
    if (!vis) continue; const zf = dep(cen[0], cen[1], cen[2]);
    add(nm === "N" || nm === "S" || nm === "W" || nm === "E" ? side(zf) : "glass", zf, path(q, lit(BOX.cap, cen, nr, 0.5), inkA(lw(0.4, zf, 0.6))) + path([[q[0][0], q[0][1], 200], [q[1][0], q[1][1], 200], [q[1][0], q[1][1], 202.5], [q[0][0], q[0][1], 202.5]], BOX.capDk, ""), 1);
  }
  if (C[2] > ch1) add("glass", dep(bx, by, ch1), path([[cx0 + 6, cy0 + 6, ch1], [cx1 - 6, cy0 + 6, ch1], [cx1 - 6, cy1 - 6, ch1], [cx0 + 6, cy1 - 6, ch1]], lit(BOX.cap, [bx, by, ch1], [0, 0, 1], 0.5), inkA(lw(0.4, zc))), 1);
  // inside: tube under the cap, shelf + phone + coins + directory on the N wall, moths
  const tb = pj(bx, by, 196);
  if (tb.z > 25) add("mid", zc - 8, KP.prop("tube", tb.x, tb.y, tb.s, { type: "box", level: LV.tube }, TT), 2);
  const sh = slab(x0 + 8, x1 - 8, y0 + 2, y0 + 27, 92, 95, M.wood, { lit: 1 });
  add("mid", dep(bx, y0 + 12, 94) + 2, sh, 2);
  const ph = pj(bx, y0 + 16, 95);
  if (ph.z > 25) add("mid", dep(bx, y0 + 12, 100), KP.prop("phone", ph.x, ph.y, ph.s, { receiver: (O.receiver ?? 0) > 0.5 ? "ear" : "hung", coins: 3 }, TT), 2);
  // directory on a chain: a flat red book hung under the shelf at the E end
  const dz = dep(x1 - 14, y0 + 4, 70);
  add("mid", dz, line3([x1 - 14, y0 + 4, 92], [x1 - 14, y0 + 4, 82], M.pole, 0.5, 0.9, zc) + slab(x1 - 22, x1 - 8, y0 + 2, y0 + 5, 52, 82, mix(M.board, M.red, 0.4), { lit: 1 }), 2);
  // moths round the tube (t drives them)
  let mo = "";
  for (let i = 0; i < 3; i++) {
    const a = TT * (5 + i) + i * 2.1, r = 11 + 7 * hash(i + 3), q = CAM.project([bx + Math.cos(a) * r, by + 18 + Math.sin(a) * r * 0.5, 188 - 8 * hash(i + 5) + 5 * Math.sin(TT * 3 + i)]), fl = 0.4 + 0.6 * Math.abs(Math.sin(TT * 30 + i * 2)), w = Math.max(1.4, 2.6 * q.s);
    if (q.z < 20) continue;
    mo += `<ellipse cx="${n(q.x - w * 0.6)}" cy="${n(q.y)}" rx="${n(w * fl)}" ry="${n(w * 0.7)}" fill="${mix(M.plaster, E.tube, 0.5)}" opacity=".85"/><ellipse cx="${n(q.x + w * 0.6)}" cy="${n(q.y)}" rx="${n(w * fl)}" ry="${n(w * 0.7)}" fill="${mix(M.plaster, E.tube, 0.5)}" opacity=".85"/><rect x="${n(q.x - w * 0.15)}" y="${n(q.y - w * 0.5)}" width="${n(w * 0.3)}" height="${n(w)}" fill="${INK}"/>`;
  }
  add("mid", zc - 20, mo, 2);
}

// ---------------------------------------------------------------- lights (screen blend)
// a ground pool as nested ground polygons clipped to the near plane (so a pool slides off the lower frame edge instead of switching off): radii cm, screen blend
function poolG(x, y, radii, col, alphas, seed) {
  let s = "";
  radii.forEach((r, j) => {
    const q = gpoly(Array.from({ length: 20 }, (_, i) => { const a = i / 20 * Math.PI * 2, rr = r * (1 + jit(seed + j * 31 + i, 0.05)); return [x + Math.cos(a) * rr, y + Math.sin(a) * rr]; }));
    if (q.length > 2) s += `<path d="${D(q)}" fill="${col}" opacity="${n(alphas[j])}" style="mix-blend-mode:screen"/>`;
  });
  return s;
}
function lights() {
  let s = "", gp = "";
  const tl = clamp(LV.tube), l5 = clamp(LV.L5), l4 = clamp(LV.L4), pl = clamp(LV.pendant);
  const inBox = clamp(dep(7950, -300, 100) / 220, 0.25, 1);   // camera inside the box: the ground pool under it is mostly out of frame, keep it faint
  if (tl > 0.02) gp += poolG(7950, -300, [420, 260, 140], E.tubePool, [0.08 * tl * inBox, 0.14 * tl * inBox, 0.22 * tl * inBox], 301);
  if (l5 > 0.02) gp += poolG(7700, 4050, [420, 260, 140], E.tubePool, [0.08 * l5, 0.14 * l5, 0.22 * l5], 302);
  // the moon comes down the lane from the south: a faint pale strip on the ground (flat blobs along the axis)
  const mo = clamp(LV.moon ?? 0.9);
  for (let y = 200; y < 4300; y += 520) gp += poolG(7600, y, [300, 190, 100], E.tube, [0.08 * mo, 0.11 * mo, 0.14 * mo], 330 + y);
  if (l4 > 0.02 && !O._street) gp += poolG(7400, -130, [420, 260, 140], E.bulbPool, [0.08 * l4, 0.12 * l4, 0.18 * l4], 303);
  if (pl > 0.02) gp += poolG(7600, 4340, [300, 180, 90], E.pool, [0.1 * pl, 0.16 * pl, 0.24 * pl], 304);
  // the discs: the box tube and the L5 tube (bulb disc <= 40 px)
  const disc = (x, y, h, lv, sd, big) => { const q = pj(x, y, h); if (q.z < 30 || lv < 0.02) return ""; const r = clamp(q.s * big, 5, 36); return LK.lightBlobs(q.x, q.y, [r * 2.6, r * 1.6, r], E.tube, [0.07 * lv, 0.14 * lv, 0.3 * lv], sd, 0.55); };
  s += disc(7950, -300, 196, tl, 311, 9) + disc(7700, 4050, 432, l5, 312, 14);
  // window + door glow on the home front
  const wq = pj(7310, 4399, 124); if (wq.z > 60) s += LK.lightBlobs(wq.x, wq.y, [90 * wq.s, 60 * wq.s], E.window, [0.07, 0.1], 321, 0.8);
  const dq = pj(7600, 4399, 92); if (dq.z > 60 && pl > 0.02) s += LK.lightBlobs(dq.x, dq.y, [200 * dq.s, 130 * dq.s, 80 * dq.s], mix(E.pendant, E.doorGlow, clamp(O.doorGlow ?? 0)), [0.05 * pl, 0.07 * pl, 0.09 * pl], 322, 0.9);
  if (O.poolsUnder) return { ground: gp, light: s };
  return { ground: "", light: gp + s };
}

// ---------------------------------------------------------------- anchors
const AT = { girlInside: [7950, -310, 0], phone: [7950, -334, 100], ear: [7950, -312, 112], wGlass: [7905, -300, 140], grin: [7903, -320, 150], door: [7950, -255, 0], kneel: [7450, 0, 0], palm: [7450, 40, 2], laneGirl: [7600, 1300, 0], houseDoor: [7600, 4400, 0], doorMid: [7600, 4400, 90], L5: [7700, 4050, 430], tubeBox: [7950, -300, 196] };

function build(c, t, o, mode) {
  O = { ...o }; TT = t;
  if (o.threat != null) LK.mood(o.threat);
  const vw = o.view ?? (mode === "box" ? "P-OUT" : "R-LANE");
  V = typeof vw === "string" ? KW.view(vw) : { ...vw, C: [...vw.C] }; VNAME = typeof vw === "string" ? vw : vw.name || "";
  CAM = KW.camera(V);
  const T = o.light || KW.LIGHT; LV = T.at ? T.at(t) : KW.LIGHT.at(t);
  LV = { L4: 1, L5: 1, tube: 0, pendant: 0, moon: 0.9, afterglow: 0, ...LV };
  if (o.pendant != null) LV.pendant = o.pendant; if (o.tube != null) LV.tube = o.tube;
  HZ = mix(M.sky2, M.sky1, 0.4);
  HY = CAM.project([CAM.C[0] + Math.cos(dr(V.yaw)) * 1e7, CAM.C[1] + Math.sin(dr(V.yaw)) * 1e7, CAM.C[2]]).y;
  MISSING = [];
  LAY = { back: [], mid: [], glass: [], front: [] };
  SRC = [{ p: [7400, -130, 460], col: E.bulbPool, R: 1100, a: LV.L4 }, { p: [7950, -300, 196], col: E.tubePool, R: 800, a: LV.tube }, { p: [7700, 4050, 430], col: E.tubePool, R: 900, a: LV.L5 },
    { p: [7600, 4380, 100], col: E.pool, R: 600, a: LV.pendant * 0.8 }, { p: [7600 - 1700, 5600 - 1700, 5000], col: E.tube, R: 20000, a: 0.34 * (LV.moon ?? 0.9) }];
  // the moon lights faces turned south-ish: direction from KW.moonDir, placed far
  const md = KW.moonDir(o.moonEl ?? 18); SRC[4].p = [CAM.C[0] + md[0] * 6000, CAM.C[1] + md[1] * 6000, CAM.C[2] + md[2] * 6000]; SRC[4].R = 12000;
  // street() from K5 (box() only; wired last, tolerant of a missing or different file)
  let street = null; O._street = false;
  if (mode === "box" && !o.noStreet && STREET && typeof STREET.street === "function") { try { street = STREET.street(c, t, { view: V, threat: o.threat, lights: o.light || KW.LIGHT, moonEl: o.moonEl }); O._street = !!street; } catch { street = null; O._street = false; } }
  let back = "";
  if (!O._street) { back += sky(); farTown(); }
  back += ground();
  laneWorld(); neighbours(); wires(); lampL4(); lampL5(); home(); boxScene();
  const LT = lights(); let light = LT.light;
  if (street) { light += street.light || ""; }
  const bk = (O._street ? (street.back || "") + (street.mid || "") : "") + back + flat("back");
  const wrap = (svg) => {
    const z = c && c.zoom != null ? c.zoom : 1, dx = c?.dx || 0, dy = c?.dy || 0;
    return !svg || (z === 1 && !dx && !dy) ? svg : `<g transform="translate(${n(540 + dx)} ${n(1000 + dy)}) scale(${n(z)}) translate(-540 -1000)">${svg}</g>`;
  };
  const k = (x, y, h = 0) => 25.5 * CAM.project([x, y, h]).s;
  const hdc = clamp(o.homeDoor ?? 0), hcx = hdc > 0.01 ? 7690 - 45 * hdc : 7645;
  const at = {}; for (const [nm, P] of Object.entries({ ...AT, homeSill: [hcx, 4400, 0], homeDoorIn: [hcx, 4440, 0] })) { const q = CAM.project(P); at[nm] = { x: q.x, y: q.y, kcm: q.s, khh: 25.5 * q.s, k: 25.5 * q.s }; }
  return { back: wrap(bk + (street && street.front ? "" : "")), ground: wrap(LT.ground), mid: wrap(flat("mid")), glass: wrap(flat("glass")), front: wrap(flat("front") + (street ? street.front || "" : "")), light: wrap(light), at, cam: CAM, k, view: V, missing: MISSING };
}
export const box = (c, t = 0, o = {}) => build(c, t, o, "box");
export const lane = (c, t = 0, o = {}) => build(c, t, o, "lane");
