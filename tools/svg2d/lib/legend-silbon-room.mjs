// El Silbon (Venezuela, Llanos legend): S2 THE BAHAREQUE HOUSE INSIDE + THE DOOR + THE CRACK (builder K6, 11 Dec 2026).
// Source: DESIGN-SETS.md sections 1 (S2 inside, S3 plain), 2, 3 + "Director overrides"; geometry from legend-silbon-world.mjs (PLAN, ANCHORS, VIEWS, moonLine, thatchUnder); colours only from LK.M / LK.E (legend-silbon-look.mjs).
// Everything is a painted 3D plane projected through the world camera, so every S2 view (and any pushed view) shows the same room. Deterministic: hash seeds only, no random, no clock.
// ============================== USAGE ==============================
//   import * as RM from "./legend-silbon-room.mjs"; import * as LK from "./legend-silbon-look.mjs"; import * as SW from "./legend-silbon-world.mjs";
//   per frame: LK.resetIds(); LK.mood(th) FIRST (or pass o.threat); const S = RM.room(view, t, o);   view = a view name ("H-HAMS") or a world view object (SW.shotView(n, u) / SW.viewAt(..)).
//   one <svg> with LK.defs():  S.back -> people (at S.at.*, k = S.at.X.k) -> S.mid -> S.front -> S.light (screen / multiply) -> LK.grade() -> LK.vignette() -> LK.grain(seed)
//   RM.optsFor(shot, t, dur) -> the room options of a shot from SW.lightTimeline (candle, moon, gapDark, sag, dust, threat) so a board only spreads it: RM.room(view, t, RM.optsFor(19, t)).
// RETURNS { back, mid, front, light, at, cam, k, wallTop, mask }
//   back   floor (earth, broom arcs), the 4 whitewashed mud walls (lime to 150 cm, mud above, fallen-mud patches with the cane lattice showing), the back-wall GAP (h 158..184, bays between round rafters,
//          the entry bay's broken rafter, dark or sky), wall-top log (solera), thatch underside (mesh with the SAG bulge, leaf strokes, rafters, battens, bejuco ties, frayed fringe) + falling DUST,
//          saint print + rosary (E wall), felt hat + cuatro (W wall), tapara gourds on a rafter, the crack's bright slit field.  Nothing in it moves with the people.
//   mid    props that stand between: the door (5 planks, crossbars, nails, straps, inner lintel), the bar brackets + the bar, the tie beam (h 180) + the two 2 cm ropes of the hammocks' inner ends (no posts), table + cowhide taburete.
//   front  "" (nothing in this room is nearer than the people; the wall top is a separate piece: wallTop).
//   light  screen layer: candle (floorPool on the earth, table top, wall, thatch), the moon band on the floor (SW.moonLine, MOON_ROOM) + cold floorPool over the bone row + cold wash on the wall under
//          the gap, the crack's cold bloom; then multiply `expo` and screen `lift` so the frame holds the DESIGN-SETS 2 luminance (ROOM 30-36, CRACK 26-32, BLUE 22-28).
//   at     { <every SW.ANCHORS name>: {x, y, s (px per cm), k (px per hh = 25.5 s)}, slotL, slotR (bar bracket forks), ajiNail (the inner-lintel nail), fingers (where his fingertips enter the crack),
//          doorTop, tableTop, flame, <view focus> } screen px.   k = the focus anchor's k (H-DOOR crackMid, H-TABLE flame, H-HAMS/H-WIDE/H-LAST/H-GRAN granFace, H-ROW sack, H-PLATE plate, H-FACE girlFace2).
//   wallTop  { svg, fringe } the wall-top log + 14 cm of wall face (svg) and the frayed thatch ends over the gap (fringe): draw AFTER his chest / head in the gap so the wall top is in front of his chest
//          and the fringe over his brim (back already holds both; this is a copy to layer over people).   mask  only in C-CRACK.
// o (default): threat (none; calls LK.mood), candle 1 (0..1 incl. the flicker: pass lightTimeline().flame), sag 0 (cm bulge), dust 0 (0..1), gapDark 1 (1 dark bays, 0 pale gapSky bays),
//   moon .45 (moonLine level), crack 1 (0..1 the slit's cold bloom; the slit is always there), width 5.5 (slit cm), bar "across" ("across" | false), barH 95, barRot 0 (deg, the bar's tilt for the drop),
//   plain null (function (view, t) -> svg of the plain seen through the slit; default K5's plain() if legend-silbon-porch.mjs exports it, else a flat moonlit band), expo / lift (override the auto grade), seed 1.
// crack(view, t, o) -> { back, front, light, at, mask, plain }:  3D views (H-CRACK, H-DOOR ...): back = the ragged slit with the plain in it (room() already draws it), front = the two lips (ragged edge
//   shade, draw after the fingers), light = the cold bloom, at.fingers, mask = { d (slit path, px), wrap(svg) clipped to the slit }.
//   C-CRACK (camera in the slit, view.name "C-CRACK" or o.screen): back = the plain clipped to the slit, FRONT = the two plank masks with the ragged slit (o.slit px, default 330) drawn after the figure,
//   light = the cold rim on the slit edges, mask = { d, bbox, wrap(svg, id) }.   room("C-CRACK") returns exactly this (+ mid "" and at anchors).
// Units: plan cm, x east, y south (north = -y, the back wall inner face y -451), h up, as the world. hh 25.5. Inner S wall face = door plane y 0, the door leaf at y -1.5.
// R3 (11 Dec 2026): gapClip(view, o) -> { id, defs, wrap(svg), poly, room: { id, defs, wrap(svg), poly } }: his parts OUTSIDE the back wall -> wrap (only the entry-bay opening shows them, never
//   thatch / solera / wall / another bay); his arm INSIDE the room -> room.wrap (under the thatch edge line).  E.g. svg += G.wrap(D.back) + wt.svg + wt.fringe + G.room.wrap(D.front).  See the code.
// Other exports: wallTop(view, o), optsFor(shot, t, dur), lumaOf(png) is in the proof. Gaps: tinaja / tinajero (K7), the ají string (K7: hang it at at.ajiNail), the candle flame + plate (K7: at.flame / at.tablePlate),
//   hammocks (K3), people.  The porch plain: PL.plain is called as plain(view, t, { band: true }) when the module exists; its output must be an SVG string or { back }.
import * as LK from "./legend-silbon-look.mjs";
import * as SW from "./legend-silbon-world.mjs";
import { floorPool } from "./folklore/light.mjs";
const { M, E, W, H, n, lerp, clamp, hash, mix, INK } = LK;
let PL = null; try { PL = await import("./legend-silbon-porch.mjs"); } catch { PL = null; }

const PLAN = SW.PLAN, B = PLAN.BACKWALL, HS = PLAN.HOUSE, YB = B.yIn, NEAR = 14, HH = SW.HH;
let CAM = null, VW = null, RAND = 1;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const uid = (p) => LK.uid("r" + p);
const D = (pts, close = true) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + (close ? "Z" : "");
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const dep = (P) => CAM.depth(P);
const proj = (P) => CAM.project(P);
const topAt = (y) => lerp(HS.topBack, HS.topFront, clamp((y - YB) / (HS.yFront - YB)));
const under = (x, y, sag = 0) => SW.thatchUnder(x, y, sag);

// ------------------------------------------------------------ 3D painting helpers
const offscreen = (xs, ys, m = 40) => Math.max(...xs) < -m || Math.min(...xs) > W + m || Math.max(...ys) < -m || Math.min(...ys) > H + m;
function seg(a, b, w, col, al = 1, cap = "round") {
  let A = a, Bq = b; const near = Math.max(NEAR, 2.2 * w), da = dep(a) - near, db = dep(b) - near;
  if (da < 0 && db < 0) return "";
  if (da < 0) A = lerp3(a, b, da / (da - db)); else if (db < 0) Bq = lerp3(a, b, da / (da - db));
  const p = proj(A), q = proj(Bq);
  if (offscreen([p.x, q.x], [p.y, q.y], 60)) return "";
  const w1 = w * p.s, w2 = w * q.s;
  if (Math.max(w1, w2) < 3.2) return `<path d="M${n(p.x)},${n(p.y)}L${n(q.x)},${n(q.y)}" stroke="${col}" stroke-width="${n(Math.max(0.7, (w1 + w2) / 2))}" stroke-linecap="${cap}" opacity="${al}" fill="none"/>`;
  const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;   // a thick log: a quad with the perspective width at each end
  return `<path d="${D([[p.x + nx * w1 / 2, p.y + ny * w1 / 2], [q.x + nx * w2 / 2, q.y + ny * w2 / 2], [q.x - nx * w2 / 2, q.y - ny * w2 / 2], [p.x - nx * w1 / 2, p.y - ny * w1 / 2]])}" fill="${col}" opacity="${al}"/>`;
}
// a smooth stroke through 3D points (runs split where a point is behind the camera)
function curve(pts, w, col, al = 1) {
  let s = "", run = [];
  const flush = () => { if (run.length > 1) { const xs = run.map((p) => p.x), ys = run.map((p) => p.y); if (!offscreen(xs, ys)) { const sw = w * run.reduce((u, p) => u + p.s, 0) / run.length; s += `<path d="${LK.smoothPath(run.map((p) => [p.x, p.y]), false, 0.5)}" stroke="${col}" stroke-width="${n(Math.max(0.7, sw))}" stroke-linecap="round" stroke-linejoin="round" opacity="${al}" fill="none"/>`; } } run = []; };
  for (const P of pts) { if (dep(P) > NEAR) run.push(proj(P)); else flush(); }
  flush(); return s;
}
const path3 = (P3) => { const q = CAM.poly(P3, NEAR); return q.length < 3 ? "" : D(q); };
function clipped(P3, inner, fill) {
  const d = path3(P3); if (!d) return "";
  const id = uid("c");
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>${fill ? `<path d="${d}" fill="${fill}"/>` : ""}<g clip-path="url(#${id})">${inner}</g>`;
}
// short brush strokes scattered on a surface S(u, v) -> 3D
function dabsS(S, u0, u1, v0, v1, cnt, seed, cols, len, w, al, ang = 0, spread = 0.35) {
  let s = "";
  for (let i = 0; i < cnt; i++) {
    const u = lerp(u0, u1, hash(seed + i * 3.1)), v = lerp(v0, v1, hash(seed + i * 3.7 + 1)), L = len * (0.5 + hash(seed + i * 5.3 + 2)), a = ang + jit(seed + i * 7.1 + 3, spread), ww = w * (0.6 + 0.8 * hash(seed + i * 11 + 4));
    s += seg(S(u, v), S(u + L * Math.cos(a), v + L * Math.sin(a)), ww, cols[i % cols.length], al * (0.6 + 0.5 * hash(seed + i * 13 + 5)));
  }
  return s;
}
// a hand-cut tone blob on a surface (cm radii)
function blobS(S, u, v, ru, rv, col, al, seed, N = 11, amp = 0.18, style = "") {
  const q = [];
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, r = 1 + jit(seed + i * 3, amp), P = S(u + Math.cos(a) * ru * r, v + Math.sin(a) * rv * r); if (dep(P) < NEAR) return ""; const p = proj(P); q.push([p.x, p.y]); }
  if (offscreen(q.map((p) => p[0]), q.map((p) => p[1]), 20)) return "";
  return `<path d="${LK.smoothPath(q, true, 0.5)}" fill="${col}" opacity="${al}"${style ? ` style="${style}"` : ""}/>`;
}
// a closed shape from (u,v) points through S, smooth or straight
function shapeS(S, pts, fill, o = {}) {
  const q = [];
  for (const p of pts) { const P = S(p[0], p[1]); if (dep(P) < NEAR) return ""; const r = proj(P); q.push([r.x, r.y]); }
  if (offscreen(q.map((p) => p[0]), q.map((p) => p[1]), 20)) return "";
  const d = o.smooth ? LK.smoothPath(q, true, o.ten ?? 0.5) : D(q);
  return `<path d="${d}" fill="${fill}"${o.al != null ? ` opacity="${o.al}"` : ""}${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 1}" stroke-linejoin="round"` : ""}/>`;
}
const box3 = (x0, x1, y0, y1, h0, h1) => ({
  top: [[x0, y0, h1], [x1, y0, h1], [x1, y1, h1], [x0, y1, h1]], front: [[x0, y1, h0], [x1, y1, h0], [x1, y1, h1], [x0, y1, h1]], back: [[x0, y0, h0], [x1, y0, h0], [x1, y0, h1], [x0, y0, h1]],
  left: [[x0, y0, h0], [x0, y1, h0], [x0, y1, h1], [x0, y0, h1]], right: [[x1, y0, h0], [x1, y1, h0], [x1, y1, h1], [x1, y0, h1]],
});
const quad = (P3, fill, al = 1) => { const d = path3(P3); return d ? `<path d="${d}" fill="${fill}" opacity="${al}"/>` : ""; };
// a floor-plane / wall-plane ellipse through the camera: { x, y, rx, ry } px of radius r cm around P
function ell3(P, r) {
  const th = VW.yaw * Math.PI / 180, c = proj(P), rt = proj([P[0] - Math.sin(th) * r, P[1] + Math.cos(th) * r, P[2]]), fw = proj([P[0] + Math.cos(th) * r, P[1] + Math.sin(th) * r, P[2]]);
  return { x: c.x, y: c.y, rx: Math.abs(rt.x - c.x) + 1, ry: Math.max(r * c.s * 0.12, Math.abs(fw.y - c.y)), s: c.s };
}

// ------------------------------------------------------------ palette of the moment (after LK.mood)
const pal = () => {
  const wood = mix(M.post, M.clay, 0.45);
  return { wood, woodD: mix(wood, INK, 0.5), woodH: mix(wood, M.lime, 0.28), woodT: mix(wood, M.postT, 0.5), rope: mix(M.cane, M.lime, 0.2), leafL: mix(M.thatchU, M.thatch, 0.32), leafD: M.thatchUL,
    mudDark: mix(M.mud, INK, 0.35), limeS: mix(M.lime, M.limeT, 0.5), hide: mix(M.lime, M.mud, 0.4), cav: mix(M.mud, INK, 0.55) };
};

// ------------------------------------------------------------ FLOOR
function floorSvg(P) {
  const S = (x, y) => [x, y, 0], cols = [M.earthT, mix(M.earth, M.earthLit, 0.2), M.earthL ? mix(M.earth, INK, 0.25) : M.earth];
  let s = "";
  for (let i = 0; i < 26; i++) { const x = lerp(-300, 300, hash(RAND + i * 7)), y = lerp(-451, 0, hash(RAND + i * 7 + 1)); s += blobS(S, x, y, 20 + 34 * hash(RAND + i * 7 + 2), 14 + 24 * hash(RAND + i * 7 + 3), cols[i % 3], 0.32, RAND + i * 5, 12, 0.22); }
  // broom arcs: swept sets of concentric strokes, a cared-for floor
  const arcs = [[-190, -120, 120, 3.4, 1.1], [60, -250, 110, 3.1, 2.6], [200, -90, 100, 3.6, 0.3], [-60, -30, 90, 3.3, 1.7], [120, -330, 80, 3.0, 2.0], [-230, -300, 85, 3.2, 0.9], [20, -150, 100, 3.5, 2.2]];
  arcs.forEach(([cx, cy, r, span, a0], k) => {
    for (let j = 0; j < 5; j++) {
      const rr = r * (0.55 + j * 0.13), pts = [];
      for (let i = 0; i <= 14; i++) { const a = a0 + (span * (i / 14)) * 0.5 + jit(RAND + k * 31 + j * 7 + i, 0.02); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.9, 0]); }
      s += curve(pts, 1.7, mix(M.earth, M.earthLit, 0.28), 0.42 - j * 0.04);
    }
  });
  for (let i = 0; i < 70; i++) { const x = lerp(-300, 300, hash(RAND + i * 11 + 100)), y = lerp(-451, 0, hash(RAND + i * 11 + 101)); s += blobS(S, x, y, 1.6 + 2 * hash(RAND + i), 1.1 + 1.3 * hash(RAND + i + 7), i % 2 ? M.earthT : mix(M.earth, M.earthLit, 0.4), 0.8, RAND + i * 3, 7, 0.3); }
  s += dabsS(S, -300, 300, -451, 0, 160, RAND + 900, [M.earthT, mix(M.earth, INK, 0.3)], 9, 1.6, 0.4, 0, Math.PI);
  return clipped([[-300, -451, 0], [300, -451, 0], [300, 0, 0], [-300, 0, 0]], s, M.earth);
}

// ------------------------------------------------------------ WALLS (bahareque: mud over cane, lime to 150)
function canePatch(S, c, seed, P) {
  const { u, h, w, hh } = c, N = 13, ring = [];
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, r = 1 + jit(seed + i * 5, 0.2); ring.push([u + Math.cos(a) * w / 2 * r, h + Math.sin(a) * hh / 2 * r]); }
  const wr = LK.wob(ring, seed, 3, 18).map((p) => [p.x, p.y]), big = wr.map(([a, b]) => [u + (a - u) * 1.1 + 1.2, h + (b - h) * 1.08 - 1.5]);
  let inner = "";
  for (let x = u - w / 2 - 40 + (seed % 7) * 3; x <= u + w / 2 + 40; x += 40) inner += seg(S(x, h - hh), S(x + jit(seed + x, 1.5), h + hh), 8, mix(M.cane, INK, 0.38), 1) + seg(S(x - 1.8, h - hh), S(x - 1.8 + jit(seed + x, 1.5), h + hh), 1.6, mix(M.cane, M.lime, 0.25), 0.8);   // poles Ø8 / 40
  for (let y = h - hh / 2 - 12; y <= h + hh / 2 + 12; y += 12) inner += seg(S(u - w, y), S(u + w, y + jit(seed + y, 1.2)), 2.4, M.cane, 0.95);   // split cane / 12
  for (let x = u - w / 2 - 40 + (seed % 7) * 3; x <= u + w / 2 + 40; x += 40) for (let y = h - hh / 2 - 12; y <= h + hh / 2 + 12; y += 36) inner += seg(S(x - 2.5, y - 2), S(x + 2.5, y + 2), 1.1, P.rope, 0.9);   // bejuco ties
  inner += dabsS(S, u - w / 2, u + w / 2, h - hh / 2, h + hh / 2, 14, seed + 3, [P.cav], 9, 1.4, 0.5, Math.PI / 2, 0.4);
  const d = path3(wr.map(([a, b]) => S(a, b))); if (!d) return "";
  const bd = path3(big.map(([a, b]) => S(a, b))), id = uid("cp");
  return `<path d="${bd}" fill="${P.cav}" opacity="0.9"/><path d="${d}" fill="${P.cav}"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`
    + blobS(S, u - w * 0.4, h + hh * 0.38, w * 0.22, 3, M.mud, 0.95, seed + 11) + blobS(S, u + w * 0.35, h - hh * 0.4, w * 0.2, 3.4, M.mud, 0.95, seed + 13);   // mud lumps at the rim
}
function wallSvg(P, o) {
  const { S, u0, u1, top, full, seed, holes = [], lime = 150, id } = o, N = 8, us = Array.from({ length: N + 1 }, (_, i) => lerp(u0, u1, i / N)), fmax = Math.max(...us.map(full));
  const outline = [[u0, 0], [u1, 0], ...us.slice().reverse().map((u) => [u, full(u)])].map(([u, h]) => S(u, h));
  const lt = (u) => Math.min(lime, top(u) - 7);
  let s = "";
  // mud zone above the lime + the gable infill, darker up toward the thatch
  s += dabsS(S, u0, u1, 100, fmax, Math.round((u1 - u0) * (fmax - 100) / 260), seed + 1, [M.mudT, P.mudDark, mix(M.mud, M.lime, 0.2)], 16, 2.6, 0.55, 0, 0.5);
  s += blobS(S, (u0 + u1) / 2, fmax - 10, (u1 - u0) * 0.45, Math.max(10, (fmax - top((u0 + u1) / 2)) * 0.6), P.mudDark, 0.4, seed + 2, 12, 0.1);
  // the lime wash, a hand-cut edge
  const lw = LK.wob([[u0 - 20, 7], [u1 + 20, 7], ...Array.from({ length: Math.round((u1 - u0) / 40) + 2 }, (_, i) => [u1 + 20 - i * 40, lt(Math.max(u0, Math.min(u1, u1 + 20 - i * 40)))]).filter((p, i, a) => i < a.length)], seed, 2.4, 34);
  let L = ""; const ld = path3(lw.map((p) => S(p.x, p.y)));
  if (ld) {
    let inn = "";
    inn += dabsS(S, u0, u1, 6, lime, Math.round((u1 - u0) * lime / 150), seed + 5, [P.limeS, M.limeT, mix(M.lime, M.cane, 0.12), M.lime], 20, 3.4, 0.5, 0, 0.45);   // brush strokes of the wash
    for (let i = 0; i < 6; i++) inn += blobS(S, lerp(u0, u1, hash(seed + i * 9)), lerp(30, lime, hash(seed + i * 9 + 1)), 30 + 40 * hash(seed + i * 9 + 2), 14 + 16 * hash(seed + i * 9 + 3), i % 2 ? M.limeT : mix(M.lime, M.mud, 0.15), 0.4, seed + i);
    inn += blobS(S, (u0 + u1) / 2, 4, (u1 - u0) * 0.55, 20, P.mudDark, 0.55, seed + 31, 14, 0.12);   // earth splashed up the foot
    inn += `<path d="${D([[u0 - 30, 0], [u1 + 30, 0], [u1 + 30, 24], [u0 - 30, 20]].map(([a, b]) => { const q = proj(S(a, b)); return [q.x, q.y]; }))}" fill="${M.mudT}" opacity=".38"/>`;   // the dado, 22 cm of dirty wash
    for (let i = 0; i < 5; i++) inn += blobS(S, lerp(u0, u1, hash(seed + i * 29 + 3)), lerp(20, 130, hash(seed + i * 29 + 4)), 24 + 30 * hash(seed + i * 29 + 5), 40 + 40 * hash(seed + i * 29 + 6), M.mud, 0.2, seed + i * 3, 10, 0.2);   // damp stains
    for (let i = 0; i < 9; i++) { const u = lerp(u0, u1, hash(seed + i * 19 + 7)), hh = lt(u); inn += seg(S(u, hh), S(u + jit(seed + i, 3), hh - 18 - 22 * hash(seed + i * 5)), 1.6, M.mudT, 0.3); }   // drips off the lime edge
    const gid = uid("lm");
    L = `<clipPath id="${gid}"><path d="${ld}"/></clipPath><path d="${ld}" fill="${M.lime}"/><g clip-path="url(#${gid})">${inn}</g>`;
  }
  s += L;
  // hairline cracks
  for (let i = 0; i < 4; i++) { const u = lerp(u0 + 20, u1 - 20, hash(seed + i * 23 + 4)), h0 = lerp(40, 140, hash(seed + i * 23 + 5)), pts = []; for (let j = 0; j < 5; j++) pts.push(S(u + jit(seed + i * 23 + j, 6) + j * 2, h0 - j * 14, 0)); s += curve(pts.map((p, j) => S(u + jit(seed + i * 23 + j, 6) + j * 2, h0 - j * 14)), 0.9, P.mudDark, 0.55); }
  for (const c of holes) s += canePatch(S, c, seed + 41 + Math.round(c.u), P);
  return clipped(outline, s, M.mud);
}
function shell(P, sag) {
  let s = "";
  s += floorSvg(P);
  s += wallSvg(P, { S: (u, h) => [u, YB, h], u0: -300, u1: 300, top: () => B.top, full: () => B.top, seed: RAND + 100,
    holes: [{ u: 35, h: 112, w: 74, hh: 68 }, { u: -215, h: 100, w: 56, hh: 56 }, { u: 235, h: 96, w: 50, hh: 46 }] });
  s += wallSvg(P, { S: (u, h) => [-300, u, h], u0: YB, u1: 0, top: topAt, full: (y) => under(-300, y), seed: RAND + 200, holes: [{ u: -290, h: 110, w: 60, hh: 54 }] });
  s += wallSvg(P, { S: (u, h) => [300, u, h], u0: YB, u1: 0, top: topAt, full: (y) => under(300, y), seed: RAND + 300, holes: [{ u: -170, h: 100, w: 56, hh: 52 }] });
  s += wallSvg(P, { S: (u, h) => [u, 0, h], u0: -300, u1: 300, top: () => HS.topFront, full: (x) => under(x, 0), seed: RAND + 400, holes: [{ u: 78, h: 118, w: 56, hh: 100 }] });
  return s;
}

// ------------------------------------------------------------ THE GAP + thatch underside
function gapSvg(P, o) {
  const dark = clamp(o.gapDark ?? 1), R = PLAN.RAFTERS; let s = "";
  const pale = [E.gapSky, mix(E.gapSky, M.moon, 0.55)], night = [mix(M.sky0, INK, 0.5), mix(M.sky0, INK, 0.7)];
  for (let i = 0; i + 1 < R.length; i++) {
    const x0 = R[i], x1 = R[i + 1]; if (x1 - x0 < 30) continue;
    const q = [[x0, YB, B.top], [x1, YB, B.top], [x1, YB, B.gapTop], [x0, YB, B.gapTop]], a = proj([x0, YB, B.top]), b = proj([x0, YB, B.gapTop]), id = uid("gp"), entry = x0 === PLAN.ENTRY.x0;
    const c0 = mix(pale[0], night[0], dark), c1 = mix(pale[1], night[1], dark);
    s += `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n(a.x)}" y1="${n(a.y)}" x2="${n(b.x)}" y2="${n(b.y)}"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs>`;
    const d = path3(q); if (d) s += `<path d="${d}" fill="url(#${id})"/>`;
    if (dark < 0.6) { s += seg([x0 + 8, YB - 1, 168], [x1 - 8, YB - 1, 172 + (i % 3) * 3], 1.6, mix(E.gapSky, M.moon, 0.8), 0.45); }   // thin cloud streaks in the sky
    if (entry && dark > 0.3) s += quad([[x0, YB - 0.5, 160], [x1, YB - 0.5, 160], [x1, YB - 0.5, 184], [x0, YB - 0.5, 184]], night[1], 0.35 * dark);
  }
  for (const x of R) {   // round rafters crossing the gap (the roof's rafters come down to the wall top)
    s += seg([x, YB - 1, B.top - 6], [x, YB - 1, B.gapTop + 2], 9, P.woodD, 1, "butt") + seg([x, YB - 1.5, B.top - 6], [x, YB - 1.5, B.gapTop + 2], 6.6, P.wood, 1, "butt") + seg([x - 1.6, YB - 2, B.top - 4], [x - 1.6, YB - 2, B.gapTop], 1.5, P.woodH, 0.5, "butt");
  }
  const bk = PLAN.ENTRY.brokenRafter;   // the broken rafter: its stump at the top, the rest hanging
  s += seg([bk, YB - 1, B.gapTop + 2], [bk + 3, YB - 3, B.gapTop - 14], 8, P.woodD) + seg([bk, YB - 1.5, B.gapTop + 2], [bk + 2, YB - 3, B.gapTop - 13], 5.6, P.wood);
  s += seg([bk + 5, YB - 6, B.gapTop - 22], [bk + 22, YB - 16, B.gapTop - 62], 7, P.woodD, 1, "butt") + seg([bk + 5, YB - 6.5, B.gapTop - 22], [bk + 22, YB - 16.5, B.gapTop - 62], 4.8, P.wood, 1, "butt");
  s += seg([bk + 2, YB - 3, B.gapTop - 15], [bk + 6, YB - 6, B.gapTop - 22], 2.2, P.rope, 0.9);   // bejuco still holding it
  return s;
}
function fringeSvg(P) {   // frayed leaf ends hanging at the thatch edge over the gap; in the ENTRY bay (+-3 cm) they are <= 5 cm = 0.2 hh long, so the sky stays clean over his eyes (FABLE-CHECK 15a)
  let s = ""; const col = [P.leafD, P.leafL, M.thatchUT];
  for (let i = 0; i < 150; i++) { const x = -300 + 4 * i + jit(RAND + i, 1.6), L = (x > PLAN.ENTRY.x0 - 3 && x < PLAN.ENTRY.x1 + 3 ? 1.5 + 3.5 * hash(RAND + i * 3 + 1) : 6 + 10 * hash(RAND + i * 3 + 1)), y = YB - jit(RAND + i * 5 + 2, 2) - 2; s += seg([x, y, B.gapTop + 1], [x + jit(RAND + i * 7 + 3, 2), y - 1, B.gapTop - L], 1.5 + 1.6 * hash(RAND + i * 9 + 4), col[i % 3], 0.9); }
  s += seg([-300, YB - 1, B.gapTop + 1.5], [300, YB - 1, B.gapTop + 1.5], 3, P.leafD, 0.9);
  return s;
}
function soleraSvg(P) {   // the wall-top log + 14 cm of wall face under it
  const a = [-300, YB, B.top], b = [300, YB, B.top];
  return quad([[-300, YB, B.top - 14], [300, YB, B.top - 14], [300, YB, B.top], [-300, YB, B.top]], M.lime, 1)
    + seg([-300, YB - 1, B.top - 5], [300, YB - 1, B.top - 5], 11, P.woodD) + seg([-300, YB - 1.4, B.top - 4.6], [300, YB - 1.4, B.top - 4.6], 8.4, P.wood) + seg([-300, YB - 2, B.top - 2], [300, YB - 2, B.top - 2], 1.5, P.woodH, 0.55)
    + [-210, -120, -30, 56, 120, 210].map((x, i) => seg([x, YB - 2.5, B.top - 9], [x + 4, YB - 2.5, B.top - 1], 2.2, P.rope, 0.9)).join("");
}
function ceilingSvg(P, o) {
  const sag = o.sag ?? 0, U = (x, y) => [x, y, under(x, y, sag)];
  const xs = Array.from({ length: 16 }, (_, i) => -300 + i * 40), ys = [];
  for (let y = YB; y < -230; y += 17) ys.push(y); ys.push(-230); for (let y = -230 + 17; y < 0; y += 17) ys.push(y); ys.push(0);
  let s = "";
  for (let j = 0; j + 1 < ys.length; j++) for (let i = 0; i + 1 < xs.length; i++) {
    const q = [U(xs[i], ys[j]), U(xs[i + 1], ys[j]), U(xs[i + 1], ys[j + 1]), U(xs[i], ys[j + 1])], cx = (xs[i] + xs[i + 1]) / 2, cy = (ys[j] + ys[j + 1]) / 2, dsag = under(cx, cy, 0) - under(cx, cy, sag);
    const col = mix(mix(M.thatchU, M.thatchUT, hash(RAND + i * 13 + j * 7)), M.thatchUL, clamp(dsag / 28) * 0.5 + 0.08 * hash(RAND + i + j * 31) + (cy < -230 ? 0.06 : 0)), d = path3(q);
    if (d) s += `<path d="${d}" fill="${col}" stroke="${col}" stroke-width="1.2"/>`;
  }
  let inn = "";
  for (let i = 0; i < 2600; i++) {   // leaf strokes hanging down the slope
    const x = lerp(-300, 300, hash(RAND + i * 3.1 + 500)), y = lerp(YB, 0, hash(RAND + i * 3.7 + 501)), L = 14 + 22 * hash(RAND + i * 5 + 502), dir = y < -230 ? -1 : 1, cols = [P.leafD, P.leafL, M.thatchUT, P.leafD];
    inn += seg(U(x, y), U(x + jit(RAND + i, 6), y + dir * L), 1.6 + 2 * hash(RAND + i * 7 + 503), cols[i % 4], 0.42 * (0.6 + hash(RAND + i + 9)));
  }
  for (let j = 0; j < ys.length; j += 1) inn += ""; // (cells only)
  const rafters = PLAN.RAFTERS.filter((x, i, a) => i === 0 || x - a[i - 1] > 30 || true);
  const ysamp = []; for (let y = YB; y <= 0; y += 28) ysamp.push(y);
  for (const x of rafters) {   // round rafters down the slope, Ø8 / 70
    const pts = ysamp.map((y) => { const p = U(x, y); return [p[0], p[1], p[2] - 4.5]; });
    for (let i = 0; i + 1 < pts.length; i++) inn += seg(pts[i], pts[i + 1], 9, P.woodD, 1, "butt") + seg(pts[i], pts[i + 1], 6.4, P.wood, 1, "butt") + seg([pts[i][0] - 1.6, pts[i][1], pts[i][2] + 1.2], [pts[i + 1][0] - 1.6, pts[i + 1][1], pts[i + 1][2] + 1.2], 1.3, P.woodH, 0.45, "butt");
  }
  const bys = []; for (let y = YB + 22; y < 0; y += 38) bys.push(y);
  for (const y of bys) {   // battens of cane across the rafters + bejuco ties
    const pts = Array.from({ length: 21 }, (_, i) => { const p = U(-300 + i * 30, y); return [p[0], p[1], p[2] - 1.2]; });
    inn += curve(pts, 3.4, mix(M.cane, M.thatchU, 0.55), 0.95);
    for (const x of rafters) { const p = U(x, y), q = [p[0], p[1], p[2] - 5]; inn += seg([q[0] - 5, q[1] - 3, q[2]], [q[0] + 5, q[1] + 3, q[2]], 1.6, P.rope, 0.85, "round") + seg([q[0] - 5, q[1] + 3, q[2]], [q[0] + 5, q[1] - 3, q[2]], 1.6, P.rope, 0.85, "round"); }
  }
  s += inn;
  return s;
}
function dustSvg(o) {
  const dust = clamp(o.dust ?? 0); if (dust <= 0.01) return "";
  let s = ""; const sag = o.sag ?? 0;
  for (let i = 0; i < 70; i++) {
    const r = 90 * Math.sqrt(hash(RAND + i * 3 + 700)), a = hash(RAND + i * 3 + 701) * 6.283, x = 35 + Math.cos(a) * r, y = -330 + Math.sin(a) * r, h0 = under(x, y, sag) - 3, L = 14 + 40 * hash(RAND + i * 5 + 702) * dust, wid = 0.7 + 1.5 * hash(RAND + i * 7 + 703);
    s += seg([x, y, h0], [x + jit(RAND + i, 1.5), y, h0 - L], wid, mix(M.lime, M.cane, 0.5), 0.5 * dust);
    s += seg([x, y, h0 - L - 6], [x, y, h0 - L - 6 - 5], wid * 1.5, mix(M.lime, M.cane, 0.4), 0.35 * dust);
  }
  return s;
}

// ------------------------------------------------------------ wall decor (saint, hat, cuatro, gourds)
function decorSvg(P) {
  let s = "";
  { // Virgen de Coromoto print + rosary, E wall (x 300, y -400, h 150)
    const S = (u, h) => [299, u, h], c = -400, hc = 150;
    s += shapeS(S, [[c - 13, hc - 17], [c + 13, hc - 17], [c + 13, hc + 17], [c - 13, hc + 17]], P.woodD);
    s += shapeS(S, [[c - 11, hc - 15], [c + 11, hc - 15], [c + 11, hc + 15], [c - 11, hc + 15]], mix(M.lime, M.hamGran, 0.35));
    s += shapeS(S, [[c - 8, hc - 14], [c + 8, hc - 14], [c + 6, hc - 1], [c, hc + 3], [c - 6, hc - 1]], M.hamGran, { smooth: true });   // the Virgin's mantle
    s += blobS(S, c, hc + 7, 3.4, 3.8, M.skin, 1, RAND + 51, 9, 0.05) + blobS(S, c, hc + 8, 5.5, 6, mix(M.tin, M.clay, 0.2), 0.8, RAND + 52, 12, 0.03);   // face, halo disc
    s += blobS(S, c + 4, hc - 6, 2.2, 2.6, mix(M.skin, M.lime, 0.4), 1, RAND + 53, 8, 0.05);   // the child
    const bead = []; for (let i = 0; i <= 16; i++) { const t = i / 16, a = (t - 0.5) * 2; bead.push([299, c + a * 7, 170 - 20 * (1 - a * a) * 0.95]); }
    s += curve(bead, 1.2, mix(M.bone, M.lime, 0.3), 0.9);
    for (let i = 0; i <= 16; i += 2) { const t = i / 16, a = (t - 0.5) * 2, P3 = [299, c + a * 7, 170 - 20 * (1 - a * a) * 0.95]; if (dep(P3) > NEAR) { const p = proj(P3); s += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(Math.max(0.8, 0.9 * p.s))}" fill="${M.bone}"/>`; } }
  }
  { // felt hat on a nail + cuatro, W wall (assumed positions from PLAN)
    const S = (u, h) => [-299, u, h], [hy, hh] = [PLAN.HAT[1], PLAN.HAT[2]], [cy, ch] = [PLAN.CUATRO[1], PLAN.CUATRO[2]];
    s += shapeS(S, [[hy - 19, hh - 6], [hy - 8, hh - 10], [hy + 8, hh - 10], [hy + 19, hh - 6], [hy + 8, hh - 2], [hy - 8, hh - 2]], mix(M.hide, INK, 0.25), { smooth: true });
    s += shapeS(S, [[hy - 8, hh - 4], [hy - 7, hh + 8], [hy, hh + 10], [hy + 7, hh + 8], [hy + 8, hh - 4]], mix(M.hide, INK, 0.1), { smooth: true }) + shapeS(S, [[hy - 8, hh], [hy + 8, hh], [hy + 8, hh + 3], [hy - 8, hh + 3]], M.hamGran, { al: 0.9 });
    const body = [[0, 0], [10, 3], [12, 12], [8, 20], [10, 28], [8, 34], [-8, 34], [-10, 28], [-8, 20], [-12, 12], [-10, 3]].map(([a, b]) => [cy + a, ch - 22 + b]);
    s += shapeS(S, body, mix(M.clay, M.post, 0.4), { smooth: true, stroke: P.woodD, sw: 1.2 }) + blobS(S, cy, ch - 5, 3.2, 3.2, INK, 0.85, RAND + 61, 9, 0.05);
    s += seg(S(cy, ch + 10), S(cy, ch + 36), 3.2, P.wood, 1) + seg(S(cy, ch + 36), S(cy, ch + 41), 5, P.woodD, 1);
    for (const dx of [-1.3, -0.45, 0.45, 1.3]) s += seg(S(cy + dx, ch - 8), S(cy + dx, ch + 38), 0.5, M.lime, 0.7);
  }
  { // tapara gourds hanging on cabuya from a rafter
    for (const [x, y, dl] of [[-170, -330, 46], [-140, -318, 38]]) {
      const top = [x, y, under(x, y) - 5], bot = [x, y, under(x, y) - 5 - dl];
      s += seg(top, bot, 0.9, P.rope, 0.9);
      if (dep(bot) > NEAR) { const p = proj(bot); s += `<ellipse cx="${n(p.x)}" cy="${n(p.y + 7 * p.s)}" rx="${n(8.5 * p.s)}" ry="${n(8 * p.s)}" fill="${mix(M.mud, M.cane, 0.45)}"/><ellipse cx="${n(p.x - 2 * p.s)}" cy="${n(p.y + 5 * p.s)}" rx="${n(4 * p.s)}" ry="${n(3.2 * p.s)}" fill="${M.cane}" opacity=".5"/>`; }
    }
  }
  return s;
}

// ------------------------------------------------------------ THE CRACK: slit geometry + door
const CRK = PLAN.CRACK;
function slitPts(width, seed) {
  const Lp = [], Rp = [];
  for (let i = 0; i <= 18; i++) { const h = lerp(CRK.h0 - 4, CRK.h1 + 3, i / 18), tap = i === 0 || i === 18 ? 0.3 : 1, w = width * (0.72 + 0.55 * hash(seed + i * 5)) * tap, wob = jit(seed + i * 3, 0.9); Lp.push([CRK.x - 0.5 - w / 2 + wob, h]); Rp.push([CRK.x - 0.5 + w / 2 + wob * 0.6, h]); }
  return [...Lp, ...Rp.reverse()];
}
const SD = (u, h) => [u, -0.6, h];
function plainBand(view, t, o) {
  if (o.plain) return o.plain(view, t);
  if (PL?.plain) { try { const r = PL.plain(view, t, { band: true }); const out = typeof r === "string" ? r : r?.back; if (out) return out; } catch { /* fall through to the flat band */ } }
  return "";
}
function slitField(P, o, view, t, w) {
  const pts = slitPts(w, RAND + 77), d = path3(pts.map(([u, h]) => SD(u, h))); if (!d) return { svg: "", d: "" };
  const a = proj(SD(CRK.x, CRK.h1)), b = proj(SD(CRK.x, CRK.h0)), gid = uid("sg"), cid = uid("sc");
  const top = mix(E.gapSky, M.moon, 0.4), low = mix(M.plain, E.moonPool, 0.55), mid = mix(E.gapSky, E.moonPool, 0.5);
  let inner = `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${n(a.x)}" y1="${n(a.y)}" x2="${n(b.x)}" y2="${n(b.y)}"><stop offset="0" stop-color="${top}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${low}"/></linearGradient></defs><rect x="${n(a.x - 400)}" y="${n(a.y - 60)}" width="800" height="${n(b.y - a.y + 120)}" fill="url(#${gid})"/>`;
  inner += plainBand(view, t, o);
  return { d, svg: `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${low}"/><g clip-path="url(#${cid})">${inner}</g>` };
}
function lipsSvg(P, w) {
  const pts = slitPts(w, RAND + 77), nL = pts.length / 2, L = pts.slice(0, nL), R = pts.slice(nL).reverse();
  let s = "";
  for (const [e, sgn] of [[L, -1], [R, 1]]) {
    const ed = e.map(([u, h]) => SD(u, h)), side = e.map(([u, h], i) => SD(u + sgn * (1.1 + jit(RAND + i * 7, 0.5)), h)), far = e.map(([u, h], i) => SD(u + sgn * (3.2 + jit(RAND + i * 5 + 2, 1.2)), h));
    s += curve(far, 1.8, mix(P.cav, INK, 0.2), 0.85) + curve(side, 1.1, P.woodD, 0.9) + curve(ed, 0.9, mix(E.moonPool, M.lime, 0.3), 0.8);
  }
  return s;
}
function bloomSvg(P, k) {   // cold bloom on the planks and lattice either side of the slit: hand-cut nested bars, screen
  if (k <= 0.01) return "";
  const cx = CRK.x - 0.5, ch = (CRK.h0 + CRK.h1) / 2; let s = "";
  [[16, 74, 0.1], [10, 68, 0.14], [5.5, 64, 0.22]].forEach(([ru, rv, a], j) => { s += blobS(SD, cx, ch, ru, rv, E.moonPool, a * k, RAND + 880 + j * 13, 14, 0.08, "mix-blend-mode:screen"); });
  s += shapeS((x, y) => [x, y, 0.4], [[CRK.x - 3, 0], [CRK.x + 2, 0], [CRK.x + 15, -110], [CRK.x - 9, -110]], E.moonPool, { al: 0.1 * k }).replace("/>", ' style="mix-blend-mode:screen"/>');   // a soft sliver on the floor
  return s;
}

function doorSvg(P, o) {
  const y = -1.5, edges = [-45, -26.6, -8.2, 10.2, 28.6, 47];
  let s = "";
  edges.slice(0, -1).forEach((x0, i) => {
    const x1 = edges[i + 1], col = mix(P.wood, mix(P.woodT, P.woodH, 0.5), 0.18 * hash(RAND + i * 5) + (i % 2) * 0.1), q = [[x0 + 0.5, y, 0], [x1 - 0.5, y, 0], [x1 - 0.5, y, 169 + jit(RAND + i, 1)], [x0 + 0.5, y, 169 + jit(RAND + i + 3, 1)]];
    s += quad(q, col);
    for (let k = 0; k < 5; k++) { const gx = lerp(x0 + 2.5, x1 - 2.5, hash(RAND + i * 17 + k)), h0 = hash(RAND + i * 9 + k) * 60; s += curve([[gx, y - 0.2, h0], [gx + jit(RAND + i * 7 + k, 1), y - 0.2, h0 + 40], [gx, y - 0.2, h0 + 90 + 40 * hash(RAND + k + i)]], 0.7, P.woodD, 0.5); }
    s += seg([x0 + 0.3, y - 0.3, 0], [x0 + 0.3, y - 0.3, 169], 0.9, P.woodD, 0.95, "butt") + seg([x0 + 1.6, y - 0.3, 3], [x0 + 1.6, y - 0.3, 166], 0.7, P.woodH, 0.3, "butt");
    if (i === 1) s += blobS((u, h) => [u, y - 0.3, h], lerp(x0, x1, 0.5), 96, 3, 4.5, P.woodD, 0.85, RAND + 7, 9, 0.1);   // a knot
  });
  for (const [h0, h1] of [[26, 37], [133, 144]]) {   // two crossbars
    s += quad([[-45, y - 1.2, h0], [47, y - 1.2, h0], [47, y - 1.2, h1], [-45, y - 1.2, h1]], mix(P.wood, P.woodD, 0.3)) + seg([-45, y - 1.8, h1 - 0.6], [47, y - 1.8, h1 - 0.6], 0.9, P.woodH, 0.5, "butt");
    for (const x of [-36, -17.5, 1, 19.5, 38]) { const p = proj([x, y - 1.8, (h0 + h1) / 2]); if (dep([x, y, 20]) > NEAR) s += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(Math.max(1, 1.1 * p.s))}" fill="${INK}" opacity=".85"/>`; }
  }
  s += seg([-45, y - 2.2, 148], [-18, y - 2.2, 148], 2.8, P.woodD) + seg([-45, y - 2.2, 20], [-18, y - 2.2, 20], 2.8, P.woodD);   // strap hinges (W side)
  // inner lintel log + the nail for the ají string
  s += seg([-60, -3.5, 175], [62, -3.5, 175], 10.5, P.woodD) + seg([-60, -4, 175.4], [62, -4, 175.4], 8, P.wood) + seg([-60, -4.6, 177.5], [62, -4.6, 177.5], 1.4, P.woodH, 0.55);
  for (const x of [-52, 52]) s += seg([x, -4.3, 171], [x + 1, -4.3, 180], 2.2, P.rope, 0.9);
  const nail = [0, -4.6, 175]; if (dep(nail) > NEAR) { const p = proj(nail); s += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(Math.max(1.2, 1.2 * p.s))}" fill="${INK}"/>`; }
  // forked bar brackets + the bar
  for (const sx of [-1, 1]) { const x = sx * 55;
    s += seg([x, -3, 62], [x, -3, 90], 8.5, P.woodD) + seg([x, -3.4, 62], [x, -3.4, 90], 6.4, P.wood) + seg([x - 5, -3.4, 104], [x, -3.4, 89], 5, P.woodD) + seg([x + 5, -3.4, 104], [x, -3.4, 89], 5, P.woodD) + seg([x - 5, -3.8, 104], [x, -3.8, 89], 3.4, P.wood) + seg([x + 5, -3.8, 104], [x, -3.8, 89], 3.4, P.wood);
    s += seg([x - 3, -2.5, 66], [x + 3, -2.5, 66], 1.6, INK, 0.7);   // nail heads
  }
  if (o.bar !== false) {
    const bh = o.barH ?? PLAN.DOOR.barH, r = (o.barRot ?? 0) * Math.PI / 180, dx = Math.cos(r) * 65, dz = Math.sin(r) * 65, a = [-dx, -5.2, bh - dz], b = [dx, -5.2, bh + dz];
    s += seg(a, b, 7.6, P.woodD) + seg([a[0], -5.6, a[2]], [b[0], -5.6, b[2]], 6, mix(P.wood, P.woodH, 0.2)) + seg([a[0], -6, a[2] + 2], [b[0], -6, b[2] + 2], 1.3, P.woodH, 0.55);
  }
  return s;
}

// ------------------------------------------------------------ posts, table, taburete (mid)
function postSvg(P, [x, y, hook]) {
  const top = [x, y, under(x, y) - 2]; let s = "";
  s += seg([x, y, 0], top, 17, P.woodD, 1, "butt") + seg([x - 1, y - 0.5, 0], [x - 1, y - 0.5, top[2]], 13, P.wood, 1, "butt") + seg([x - 4, y - 1, 0], [x - 4, y - 1, top[2]], 2.4, P.woodH, 0.45, "butt");
  for (let i = 0; i < 7; i++) s += seg([x - 8, y, 20 + i * 36], [x + 8, y, 22 + i * 36 + jit(RAND + i, 3)], 0.9, P.woodD, 0.6);
  for (let k = 0; k < 4; k++) s += seg([x - 8.6, y - 0.5, hook - 7 + k * 3.6], [x + 8.6, y - 0.5, hook - 5 + k * 3.6], 2.2, P.rope, 0.95);   // bejuco lashing at the hook
  return s;
}
// FABLE-CHECK 8: no post between the lens and the entry bay: the hammocks' inner ends hang on 2 cm ropes from an E-W tie beam (PLAN.TIEBEAM, h 180)
function tieSvg(P) {
  const T = PLAN.TIEBEAM; let s = "";
  s += seg([T.x0, T.y, T.h], [T.x1, T.y, T.h], T.d, P.woodD, 1, "butt") + seg([T.x0, T.y - 0.5, T.h + 0.6], [T.x1, T.y - 0.5, T.h + 0.6], T.d * 0.72, P.wood, 1, "butt") + seg([T.x0, T.y - 1.5, T.h + 2.6], [T.x1, T.y - 1.5, T.h + 2.6], 1.2, P.woodH, 0.4, "butt");
  for (let x = T.x0 + 30; x < T.x1; x += 47 + 9 * hash(RAND + x)) s += seg([x, T.y - 1.2, T.h - 3], [x + 9, T.y - 1.2, T.h + 2], 0.8, P.woodD, 0.6);
  for (const [a, b] of PLAN.HAMMOCKS.ropes) {
    s += seg(a, b, PLAN.HAMMOCKS.ropeD, P.rope, 1, "round");
    s += seg([b[0] - 2.5, b[1] - 0.2, b[2] - 1], [b[0] + 2.5, b[1] - 0.2, b[2] + 3], 2.4, P.rope, 0.95) + seg([b[0] - 2.5, b[1] - 0.2, b[2] + 3], [b[0] + 2.5, b[1] - 0.2, b[2] - 1], 2.4, P.rope, 0.95);   // the bejuco wrap round the beam
  }
  return s;
}
function tableSvg(P) {
  const T = PLAN.TABLE, b = box3(T.x0, T.x1, T.y0, T.y1, T.h - 6, T.h), wd = mix(P.wood, P.woodH, 0.12);
  let s = "";
  for (const [x, y] of [[T.x0 + 3, T.y0 + 3], [T.x1 - 3, T.y0 + 3], [T.x0 + 3, T.y1 - 3], [T.x1 - 3, T.y1 - 3]]) s += seg([x, y, 0], [x, y, T.h - 6], 5.4, P.woodD, 1, "butt") + seg([x - 0.7, y - 0.4, 0], [x - 0.7, y - 0.4, T.h - 6], 3.6, P.wood, 1, "butt");
  s += seg([T.x0 + 3, T.y1 - 3, 22], [T.x1 - 3, T.y1 - 3, 22], 2.8, P.woodD) + seg([T.x0 + 3, T.y1 - 3, 22], [T.x0 + 3, T.y0 + 3, 22], 2.8, P.woodD);
  s += quad(b.left, P.woodD) + quad(b.right, P.woodD) + quad(b.front, mix(P.wood, P.woodD, 0.35));
  s += quad(box3(T.x0 - 3, T.x1 + 3, T.y0, T.y1 + 3, T.h - 0.5, T.h + 2.5).front, P.wood) + quad(box3(T.x0 - 3, T.x1 + 3, T.y0, T.y1 + 3, T.h, T.h + 2.5).right, P.woodD) + quad(box3(T.x0 - 3, T.x1 + 3, T.y0, T.y1 + 3, T.h, T.h + 2.5).left, P.woodD);
  s += quad(box3(T.x0 - 3, T.x1 + 3, T.y0, T.y1 + 3, T.h, T.h + 2.5).top, wd);
  const th = T.h + 2.5;
  for (const yy of [-437.5, -424]) s += seg([T.x0 - 3, yy, th + 0.05], [T.x1 + 3, yy, th + 0.05], 0.8, P.woodD, 0.75);
  for (let i = 0; i < 9; i++) { const yy = lerp(T.y0 + 3, T.y1, hash(RAND + i * 4 + 800)), x = lerp(T.x0, T.x1 - 20, hash(RAND + i * 4 + 801)); s += seg([x, yy, th + 0.05], [x + 14 + 10 * hash(RAND + i), yy, th + 0.05], 0.6, P.woodT, 0.7); }
  // taburete: a cowhide stool beside the table
  const sx = 140, sy = -372, sh = 36;
  for (const [dx, dy] of [[-12, -10], [12, -10], [-12, 10], [12, 10]]) s += seg([sx + dx, sy + dy, 0], [sx + dx * 0.85, sy + dy * 0.85, sh - 3], 4, P.woodD, 1, "butt") + seg([sx + dx - 0.5, sy + dy, 0], [sx + dx * 0.85 - 0.5, sy + dy * 0.85, sh - 3], 2.6, P.wood, 1, "butt");
  const sb = box3(sx - 16, sx + 16, sy - 14, sy + 14, sh - 4, sh);
  s += quad(sb.front, mix(P.hide, M.mud, 0.3)) + quad(sb.left, mix(P.hide, M.mud, 0.45)) + quad(sb.right, mix(P.hide, M.mud, 0.45)) + quad(sb.top, P.hide);
  const SS = (u, v) => [u, v, sh];
  s += blobS(SS, sx - 5, sy - 3, 7, 5, M.mudL ? mix(M.mud, INK, 0.45) : M.mud, 0.9, RAND + 91, 9, 0.2) + blobS(SS, sx + 8, sy + 5, 5, 4.5, mix(M.mud, INK, 0.3), 0.85, RAND + 92, 9, 0.2) + blobS(SS, sx + 6, sy - 7, 3, 2.5, mix(M.mud, INK, 0.5), 0.8, RAND + 93, 8, 0.2);
  s += seg([sx - 16, sy + 14, sh - 2], [sx + 16, sy + 14, sh - 2], 0.9, P.woodD, 0.6);
  return s;
}
function pegsSvg(P) {   // hammock pegs on the side walls (hooks h 165 / 160)
  let s = ""; for (const [a, b, c] of [[-300, -390, 165], [300, -360, 160]]) { const sg = a < 0 ? 1 : -1; s += seg([a, b, c], [a + sg * 13, b, c], 6.5, P.woodD) + seg([a, b, c + 0.4], [a + sg * 12, b, c + 0.4], 4.6, P.wood) + seg([a + sg * 14, b, c - 3], [a + sg * 14, b, c + 3], 3, P.rope, 0.9); }
  return s;
}

// ------------------------------------------------------------ light
// per view [expo (multiply), lift (screen)] for a candle-lit frame (w) and a dark moon frame (b): measured with the proof against DESIGN-SETS 2 (ROOM 30-36, CRACK 26-32, BLUE 22-28); blended by the candle level.
const GR = {
  "H-DOOR": { w: [1, 0.094], b: [1, 0.123] }, "H-CRACK": { w: [0.92, 0], b: [1, 0.118] }, "C-CRACK": { w: [1, 0.02], b: [1, 0.17] }, "H-TABLE": { w: [0.866, 0], b: [0.94, 0] },
  "H-HAMS": { w: [1, 0.15], b: [1, 0.17] }, "H-WIDE": { w: [1, 0.255], b: [1, 0.225] }, "H-ROW": { w: [0.845, 0], b: [0.92, 0] }, "H-PLATE": { w: [0.755, 0], b: [0.91, 0] },
  "H-LAST": { w: [1, 0.155], b: [1, 0.125] }, "H-GRAN": { w: [1, 0.08], b: [1, 0.04] }, "H-FACE": { w: [0.76, 0], b: [0.81, 0] },
};
function gradeFor(v, o) {
  const g = GR[v.name] ?? { w: [1, 0], b: [1, 0] }, c = clamp(o.candle ?? 1);
  return [lerp(g.b[0], g.w[0], c), lerp(g.b[1], g.w[1], c)];
}
function blobLight(S, u, v, radii, col, alphas, seed, squash = 1) {
  return radii.map((r, j) => blobS(S, u, v, r, r * squash, col, alphas[j], seed + j * 31, 14, 0.07, "mix-blend-mode:screen")).join("");
}
function lightSvg(P, o) {
  const lvl = clamp(o.candle ?? 1), moon = o.moon ?? 0.45, sag = o.sag ?? 0; let s = "";
  const mood = clamp((LK.threat() - 0.2) / 0.8);
  // -- the moon band through the gap onto the floor (MOON_ROOM), cut by the rafter shadows
  const ml = SW.moonLine(VW, { level: moon, sag });
  for (const b of ml.bays) if (b.poly.length > 2) {
    const q = b.quad, xs = b.poly.map((p) => p[0]), ys = b.poly.map((p) => p[1]); if (offscreen(xs, ys, 100)) continue;
    const full = path3([[q[0][0], YB, 0.2], [q[1][0], YB, 0.2], [q[2][0], q[2][1], 0.2], [q[3][0], q[3][1], 0.2]]);   // the lit floor from the wall foot to the far edge of the bay's shadow
    if (full) s += `<path d="${full}" fill="${E.moonPool}" opacity="${n(moon * 0.34)}" style="mix-blend-mode:screen"/>`;
    s += `<path d="${D(b.poly)}" fill="${E.moonPool}" opacity="${n(moon * 0.5)}" style="mix-blend-mode:screen"/>`;
  }
  { const e = ell3([40, -418, 0], 105); s += floorPool({ x: e.x, y: e.y, rx: e.rx * 1.25, ry: e.ry * 1.25, col: E.moonPool, a: 0.5 * moon }); }   // cold wash over the bone row
  { const a = proj([0, YB, B.top]), bb = proj([0, YB, 70]), gid = uid("cw"), d = path3([[-300, YB, B.top], [300, YB, B.top], [300, YB, 70], [-300, YB, 70]]);
    if (d) s += `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(a.y)}" x2="0" y2="${n(bb.y)}"><stop offset="0" stop-color="${E.moonPool}" stop-opacity="${n(0.3 * moon)}"/><stop offset="1" stop-color="${E.moonPool}" stop-opacity="0"/></linearGradient></defs><path d="${d}" fill="url(#${gid})" style="mix-blend-mode:screen"/>`; }   // cold wash on the wall under the gap
  // -- the candle
  if (lvl > 0.01) {
    const T = PLAN.TABLE, cx = (T.x0 + T.x1) / 2, e = ell3([cx + 8, -385, 0], 175), e2 = ell3([cx + 8, -405, 0], 95);
    s += floorPool({ x: e.x, y: e.y, rx: e.rx, ry: e.ry, col: E.candlePool, a: 0.5, k: lvl }) + floorPool({ x: e2.x, y: e2.y, rx: e2.rx, ry: e2.ry, col: E.candlePool, a: 0.5, k: lvl * 0.9 });
    const SW_ = (u, h) => [u, YB + 0.4, h], ST = (u, v) => [u, v, T.h + 2.6], SC = (x, y) => [x, y, under(x, y, sag) - 0.5];
    s += blobLight(SW_, 122, 82, [105, 64, 32], E.candlePool, [0.2 * lvl, 0.22 * lvl, 0.26 * lvl], RAND + 950, 0.75);   // the wall behind the candle
    s += blobLight(ST, 135, -431, [34, 22, 13], E.candle, [0.2 * lvl, 0.22 * lvl, 0.26 * lvl], RAND + 960, 0.7);   // the table top round the flame
    s += blobLight(SC, 122, -400, [70, 42, 22], E.candlePool, [0.09 * lvl, 0.1 * lvl, 0.12 * lvl], RAND + 970, 0.8);   // warm straw above
    const SR = (u, h) => [300 - 0.4, u, h]; s += blobLight(SR, -400, 150, [30, 18], E.candlePool, [0.07 * lvl, 0.09 * lvl], RAND + 975);   // the saint print catches it
  }
  s += bloomSvg(P, clamp(o.crack ?? 1));
  // -- grade the room into the luminance band (DESIGN-SETS 2)
  const g = gradeFor(VW, o), expo = o.expo ?? g[0], lift = o.lift ?? g[1];
  if (expo < 0.999) s += `<rect width="${W}" height="${H}" fill="${mix("#ffffff", "#000000", 1 - expo)}" style="mix-blend-mode:multiply"/>`;
  if (lift > 0.001) s += `<rect width="${W}" height="${H}" fill="${mix(E.moonPool, M.sky1, 0.55)}" opacity="${n(lift)}" style="mix-blend-mode:screen"/>`;
  return s;
}

// ------------------------------------------------------------ anchors
const FOCUS = { "H-DOOR": "crackMid", "H-CRACK": "crackMid", "C-CRACK": "figFeet", "H-TABLE": "flame", "H-HAMS": "granFace", "H-WIDE": "granFace", "H-ROW": "sack", "H-PLATE": "plate", "H-LAST": "granFace", "H-GRAN": "granFace", "H-FACE": "girlFace2" };
function anchors(view, name) {
  const at = {}, put = (k, P3) => { const q = proj(P3); at[k] = { x: q.x, y: q.y, s: q.s, k: HH * q.s }; };
  for (const k in SW.ANCHORS) put(k, SW.ANCHORS[k]);
  put("slotL", [-55, -3.4, 95]); put("slotR", [55, -3.4, 95]); put("ajiNail", [0, -4.6, 175]); put("fingers", [CRK.x - 0.5, -0.6, 118]); put("doorTop", [0, -1.5, 170]);
  put("tableTop", SW.ANCHORS.tableTop);
  return { at, k: at[FOCUS[name] || "granFace"]?.k ?? 100 };
}

// ------------------------------------------------------------ public: the crack
export function crack(view, t = 0, o = {}) {
  const v = typeof view === "string" ? SW.view(view) : view; CAM = SW.camera(v); VW = v;
  if (o.threat != null) LK.mood(o.threat);
  const P = pal(), w = o.width ?? 5.5, screen = o.screen ?? v.name === "C-CRACK";
  if (!screen) {
    const f = slitField(P, o, v, t, w), { at } = anchors(v, v.name), md = f.d ? { d: f.d, wrap: (svg) => { const id = uid("mk"); return `<clipPath id="${id}"><path d="${f.d}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; } } : null;
    return { back: f.svg, front: lipsSvg(P, w), light: bloomSvg(P, clamp(o.crack ?? 1)), at: { fingers: at.fingers, slitTop: at.crackTop, slitBot: at.crackBot }, mask: md, plain: plainBand(v, t, o) };
  }
  // screen-space crack: the camera sits in the slit; two plank masks with a ragged slit, the plain beyond
  RAND = (o.seed ?? 1) * 1000; const Wd = o.slit ?? 330, seed = RAND * 17, N = 34, ys = Array.from({ length: N + 1 }, (_, i) => -40 + (H + 80) * i / N);
  const half = (y, i) => Wd / 2 * (0.82 + 0.3 * Math.sin((y / H) * Math.PI)) * (1 + jit(seed + i * 7, 0.07)), mid = (y) => 540 + Math.sin(y / 420 + seed) * 7 + Math.sin(y / 97) * 2.5;
  const Lp = ys.map((y, i) => [mid(y) - half(y, i) + jit(seed + i * 3, 5), y]), Rp = ys.map((y, i) => [mid(y) + half(y, i + 50) + jit(seed + i * 5 + 1, 5), y]);
  const d = D([...Lp, ...Rp.slice().reverse()]), sid = uid("sl");
  const wood = mix(P.wood, M.post, 0.3), shade = P.woodD, lit = mix(P.wood, P.woodH, 0.3), grain = mix(P.wood, INK, 0.65);
  const blob = (cx, cy, rx, ry, s2, col, a) => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${col}" opacity="${a}"/>`;
  const plank = (edge, side, sd) => {
    const sgn = side < 0 ? -1 : 1, out = side < 0 ? [[-80, -50], ...edge, [-80, H + 50]] : [[W + 80, -50], ...edge, [W + 80, H + 50]], cid = uid("pk"), xe = (y) => edge[clamp(Math.round((y + 40) / ((H + 80) / N)), 0, N)][0];
    let inn = "";
    for (let i = 0; i < 6; i++) { const y = H * (i + 0.5) / 6 + jit(sd + i, 90); inn += blob(xe(clamp(y, -40, H + 40)) + sgn * (30 + hash(sd + i * 3) * 400), y, 60 + hash(sd + i * 5) * 70, 180 + hash(sd + i * 7) * 140, sd + i, shade, 0.7); }
    for (let i = 0; i < 5; i++) { const y = H * (i + 0.3) / 5 + jit(sd + i * 2, 120); inn += blob(xe(clamp(y, -40, H + 40)) + sgn * (18 + hash(sd + i * 13) * 240), y, 40 + hash(sd + i * 17) * 50, 140 + hash(sd + i * 19) * 160, sd + i, lit, 0.6); }
    for (let i = 0; i < 11; i++) { const dx = 14 + hash(sd + i * 3) * 430, y0 = hash(sd + i * 5) * H - 200, y1 = y0 + 300 + hash(sd + i * 7) * 700, pts = []; for (let j = 0; j <= 7; j++) { const y = lerp(y0, y1, j / 7); pts.push([xe(clamp(y, -40, H + 40)) + sgn * (dx + Math.sin(j * 0.9 + i) * 7 + jit(sd + i * 9 + j, 3)), y]); } inn += `<path d="${D(pts, false)}" fill="none" stroke="${grain}" stroke-width="${n(3 + hash(sd + i) * 2)}" opacity=".8" stroke-linecap="round"/>`; }
    for (let k = 0; k < 3; k++) { const ky = 330 + k * 580 + jit(sd + k, 110), kx = xe(ky) + sgn * (110 + hash(sd + k * 11) * 260); inn += blob(kx, ky, 34 + 12 * k, 62 + 14 * (k % 2), sd, shade, 0.95) + blob(kx, ky, 17, 34, sd, grain, 0.9); }
    for (const f of [0.14, 0.86]) { const py = H * f; inn += blob(xe(py) + sgn * Wd * 0.62, py, 22, 22, sd, INK, 0.85); }
    const d2 = D(out);
    return `<clipPath id="${cid}"><path d="${d2}"/></clipPath><path d="${d2}" fill="${wood}"/><g clip-path="url(#${cid})">${inn}</g>`;
  };
  const front = plank(Lp, -1, seed) + plank(Rp, 1, seed + 40);
  let light = ""; const off = (e, sgn, dd) => e.map((p, i) => [p[0] + sgn * (dd + jit(seed + i * 7, 1.2)), p[1]]);
  for (const [e, sgn] of [[Lp, -1], [Rp, 1]]) light += `<path d="${D(off(e, sgn, 13), false)}" fill="none" stroke="${E.moonPool}" stroke-width="14" opacity=".16" style="mix-blend-mode:screen"/><path d="${D(off(e, sgn, 3), false)}" fill="none" stroke="${mix(E.moonPool, "#ffffff", 0.5)}" stroke-width="5" opacity=".7" style="mix-blend-mode:screen"/>`;
  { const g = gradeFor(v, { ...o, candle: o.candle ?? 1 }), expo = o.expo ?? g[0], lift = o.lift ?? g[1];
    if (expo < 0.999) light += `<rect width="${W}" height="${H}" fill="${mix("#ffffff", "#000000", 1 - expo)}" style="mix-blend-mode:multiply"/>`;
    if (lift > 0.001) light += `<rect width="${W}" height="${H}" fill="${mix(E.moonPool, M.sky1, 0.55)}" opacity="${n(lift)}" style="mix-blend-mode:screen"/>`; }
  // the plain beyond: K5's plain() when it exists, else a flat moonlit band (sky, treeline, lit plain, the eave's shadow)
  const hz = proj([v.C[0] + Math.cos(v.yaw * Math.PI / 180) * 1e6, v.C[1] + Math.sin(v.yaw * Math.PI / 180) * 1e6, v.C[2]]).y, eave = proj(SW.ANCHORS.eaveEdge).y, shadowY = proj([52, 330, 0]).y;
  let plain = plainBand(v, t, o);
  if (!plain) {
    const gid = uid("pg"); plain = `<defs><linearGradient id="${gid}" x1="0" y1="${n(eave)}" x2="0" y2="${n(hz)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${M.sky0}"/><stop offset=".6" stop-color="${M.sky1}"/><stop offset="1" stop-color="${M.sky2}"/></linearGradient></defs>`
      + `<rect x="0" y="${n(eave - 40)}" width="${W}" height="${n(hz - eave + 40)}" fill="url(#${gid})"/>`
      + `<rect x="0" y="${n(hz - 6)}" width="${W}" height="${H}" fill="${mix(M.plain, E.moonPool, 0.3)}"/>`
      + `<path d="M0,${n(hz + 2)}${Array.from({ length: 28 }, (_, i) => `L${n(i * 40)},${n(hz - 8 - 10 * hash(i + 3))}`).join("")}L${W},${n(hz + 2)}Z" fill="${M.treeLine}"/>`
      + `<rect x="0" y="${n(hz + 4)}" width="${W}" height="${n(shadowY - hz)}" fill="${mix(M.plain, E.moonPool, 0.38)}"/><rect x="0" y="${n(shadowY)}" width="${W}" height="${n(H - shadowY)}" fill="${E.shadowGround}" opacity=".85"/>`
      + `<rect x="0" y="-20" width="${W}" height="${n(eave + 20)}" fill="${M.thatchUL}"/>`
      + Array.from({ length: 40 }, (_, i) => `<path d="M${n(i * 28 + jit(i, 6))},${n(eave - 6)}l${n(jit(i + 9, 5))},${n(14 + 16 * hash(i + 4))}" stroke="${M.thatchUL}" stroke-width="${n(3 + 3 * hash(i))}" stroke-linecap="round"/>`).join("");
  }
  const back = `<clipPath id="${sid}"><path d="${d}"/></clipPath><g clip-path="url(#${sid})">${plain}</g>`, { at, k } = anchors(v, v.name);
  const mask = { d, bbox: [Math.min(...Lp.map((p) => p[0])), 0, Math.max(...Rp.map((p) => p[0])), H], id: sid, wrap: (svg, cid = uid("mk")) => `<clipPath id="${cid}"><path d="${d}"/></clipPath><g clip-path="url(#${cid})">${svg}</g>` };
  return { back, mid: "", front, light, at, cam: CAM, k, mask, plain };
}

// ------------------------------------------------------------ public: the wall top (layer over his chest) and the room
export function wallTop(view, o = {}) {
  const v = typeof view === "string" ? SW.view(view) : view; CAM = SW.camera(v); VW = v;
  const P = pal(); return { svg: soleraSvg(P), fringe: fringeSvg(P) };
}
export function optsFor(shot, t = 0, dur = 3) {
  const tl = SW.lightTimeline(shot, t, { dur });
  return { threat: LK.shotThreat(shot), candle: tl.flame, moon: tl.moonLine, gapDark: tl.gapDark, sag: tl.sag, dust: tl.dust, crack: shot === 7 || shot === 8 ? 1 : 0.35 };
}
export function room(view, t = 0, o = {}) {
  const v = typeof view === "string" ? SW.view(view) : view;
  if (o.threat != null) LK.mood(o.threat);
  if (v.name === "C-CRACK" || o.screen) return crack(v, t, { ...o, screen: true });
  CAM = SW.camera(v); VW = v; RAND = (o.seed ?? 1) * 1000;
  const P = pal(), sag = o.sag ?? 0, W_ = o.width ?? 5.5;
  const f = slitField(P, o, v, t, W_);
  const back = shell(P, sag) + gapSvg(P, o) + ceilingSvg(P, o) + soleraSvg(P) + fringeSvg(P) + decorSvg(P) + dustSvg(o) + f.svg + lipsSvg(P, W_) + pegsSvg(P);
  const mid = doorSvg(P, o) + PLAN.HAMMOCKS.posts.map((q) => postSvg(P, q)).join("") + tieSvg(P) + tableSvg(P);
  const { at, k } = anchors(v, v.name), lt = lightSvg(P, o), wt = { svg: soleraSvg(P), fringe: fringeSvg(P) };
  return { back, mid, front: "", light: lt, at, cam: CAM, k, wallTop: wt, mask: null };
}

// ------------------------------------------------------------ R3 (11 Dec 2026, FIX-PASS "Wave A2"): THE GAP CLIP
// gapClip(view, o) -> { id, defs, wrap(svg), poly, room: { id, defs, wrap(svg), poly } }: what the room shows of the outside through the ENTRY bay, as clip paths.
//   id / wrap   the OPENING: the entry bay between the rafters' inner edges (x -10 + 4.5 .. 80 - 4.5), from the solera top (h 158.5) to the thatch edge (184), seen through BOTH faces of
//               the 18 cm wall (the inner- and outer-face openings intersected), minus the broken rafter's stump and hanging piece.  Wrap every part of him that is OUTSIDE (behind the
//               back wall: head, brim, shoulders, the upper arm in the gap): it never shows over solid thatch, the solera log, the wall face or another bay.
//   room        everything under the thatch edge line of the back wall (h 186 at y -451, across the frame): wrap the part of his arm that is INSIDE the room (it may pass in front of the wall
//               face and the solera, never over the thatch above the gap).  A board that draws him in one piece: wrap(D.back) + room.wrap(D.front).
//   poly / room.poly = the screen polygons (px).  o.id = the id stem (default "gap"; pass a unique one if two clips are in one frame).  Off-frame / behind the camera: an empty polygon (wrap hides all).
const clipPoly = (subj, clipP) => {   // Sutherland-Hodgman, clipP convex (either winding)
  const area = clipP.reduce((a, p, i) => { const q = clipP[(i + 1) % clipP.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0), sg = area >= 0 ? 1 : -1;
  let out = subj;
  for (let i = 0; i < clipP.length && out.length; i++) {
    const a = clipP[i], b = clipP[(i + 1) % clipP.length], inside = (p) => sg * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) >= 0;
    const cut = (p, q) => { const d1 = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), d2 = (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]), t = d1 / (d1 - d2); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
    const inp = out; out = [];
    inp.forEach((p, j) => { const q = inp[(j + 1) % inp.length], pi = inside(p), qi = inside(q); if (pi) out.push(p); if (pi !== qi) out.push(cut(p, q)); });
  }
  return out;
};
export function gapClip(view, o = {}) {
  const v = typeof view === "string" ? SW.view(view) : view, cam = SW.camera(v), stem = o.id ?? "gap";
  const x0 = PLAN.ENTRY.x0 + 4.5, x1 = PLAN.ENTRY.x1 - 4.5, h0 = B.top + 0.5, h1 = B.gapTop, bk = PLAN.ENTRY.brokenRafter;
  const face = (y) => [[x0, y, h0], [x1, y, h0], [x1, y, h1], [x0, y, h1]];
  const ok = (P3) => P3.every((p) => cam.depth(p) > NEAR);
  const pr = (P3) => P3.map((p) => { const q = cam.project(p); return [q.x, q.y]; });
  let poly = [];
  if (ok(face(B.yIn)) && ok(face(B.yOut))) poly = clipPoly(pr(face(B.yIn)), pr(face(B.yOut)));
  // the broken rafter (gapSvg): stump [bk, h gapTop + 2] -> [bk + 3, gapTop - 14] (8 cm), hanging piece [bk + 5, gapTop - 22] -> [bk + 22, gapTop - 62] (7 cm): holes (evenodd)
  const holeOf = (a, b, w) => { const qa = cam.project(a), qb = cam.project(b), dx = qb.x - qa.x, dy = qb.y - qa.y, L = Math.hypot(dx, dy) || 1, r = (w / 2) * (qa.s + qb.s) / 2, nx = -dy / L * r, ny = dx / L * r;
    return [[qa.x + nx, qa.y + ny], [qb.x + nx, qb.y + ny], [qb.x - nx, qb.y - ny], [qa.x - nx, qa.y - ny]]; };
  const holes = poly.length && ok([[bk, YB - 6, h1 - 62]]) ? [holeOf([bk, YB - 1, h1 + 2], [bk + 3, YB - 3, h1 - 14], 8), holeOf([bk + 5, YB - 6, h1 - 22], [bk + 22, YB - 16, h1 - 62], 7)] : [];
  const id = uid(stem), d = poly.length ? D(poly) + holes.map((h) => D(h)).join("") : "M-10,-10Z";
  const defs = `<defs><clipPath id="${id}"><path d="${d}" clip-rule="evenodd"/></clipPath></defs>`;
  // the room side: under the thatch edge line (h 186 on the inner face), extended to far outside the frame
  let roomPoly = [[-4000, -4000], [5000, -4000], [5000, 6000], [-4000, 6000]];
  const La = [-300, YB, h1 + 2], Lb = [300, YB, h1 + 2];
  if (ok([La, Lb])) {
    const a = cam.project(La), b = cam.project(Lb), m = (b.y - a.y) / ((b.x - a.x) || 1e-6), yAt = (x) => a.y + m * (x - a.x);
    roomPoly = [[-4000, yAt(-4000)], [5000, yAt(5000)], [5000, 6000], [-4000, 6000]];
  }
  const rid = uid(stem + "R"), rdefs = `<defs><clipPath id="${rid}"><path d="${D(roomPoly)}"/></clipPath></defs>`;
  return {
    id, defs, poly, holes, wrap: (svg) => `${defs}<g clip-path="url(#${id})">${svg}</g>`,
    room: { id: rid, defs: rdefs, poly: roomPoly, wrap: (svg) => `${rdefs}<g clip-path="url(#${rid})">${svg}</g>` },
  };
}
