// The Doppelgaenger: THE WORLD = one plan of the house, one 3D camera, every framing a named view, and the mirror as a REAL reflection (director, 21 Dec 2026). Pure geometry, no colours (legend-dg-look.mjs has them).
// Units: plan cm. x east (into the room), y south, h up. Origin = the inside face of the window wall (west) at its north corner, floor. x < 0 = the snow yard. Headings: yaw 0 looks east, 90 south, 180 west, -90 north; pitch + looks DOWN.
// Looking NORTH along the window wall (PANE views): screen left = the blue snow, screen right = the warm room. The camera stands IN the plane of the glass (x = 0), so the pane is a line at cx.
// Looking WEST from inside (DOOR-IN): door left, window right of it, stove far right. Looking EAST from the yard (DOOR-OUT): window left, door right.
//   import * as DW from "./legend-dg-world.mjs";
//   DW.PLAN      every number of the house.      DW.camera(view) -> { project([x,y,h]) -> { x, y, s (px per cm), z }, poly(P3, zn 14) -> screen points clipped at depth zn, depth(P), F, C, v }
//   DW.VIEWS / DW.view(name, over)   named views { C, yaw, pitch, F, cx, cy, cut }. `cut` = what the set leaves out so the view is open: "front" (window wall + window + door leaf), "leaf", "south", "east", "table".
//   DW.lerpView(a, b, u)  a push / pan between two views.   DW.SHOT_VIEW { shot: view name }
//   DW.SPOTS     { who_shot: { who, at: [x, y], h: floor height, yaw: WORLD heading } }, who = klara | dg | mama | papa
//   DW.HH        cm per PUPPET head height hh (crown of the hair to chin): the girls 28.5 (132 cm tall = 4.6 hh), Mama 27.5 (165 cm = 6 hh), Papa 30 (180 cm = 6 hh).  k px = HH * project(feet).s
//   DW.place(view, spot) -> { x, y, k, yaw, z } for drawing a person (screen yaw: 0 faces us, 90 profile facing screen right, -90 left, 180 from behind).
//   DW.leaf(open)   the door leaf at an opening in deg (0 shut, 100 wide): { free: [x, y], hinge: [x, y], at(u 0 hinge .. 1 free, side) }
// THE MIRROR: DW.MIRROR = { w, h: outer frame; pw, ph: the pane (oval-ish, clipped by dgMirror) } cm. A mirror pose m = { at: [x, y, h] (centre of the pane), yaw (world heading its glass faces), tilt (deg, + leans back) }.
//   DW.mirrorFrame(m) -> { c: centre, r: unit right (screen right when you look AT the glass), u: unit up, n: normal }.   DW.mirrorPoly(view, m, w, h) -> 4 screen corners [tl, tr, br, bl].
//   DW.reflect(view, m, zoom 1) -> { view: V2, flip: true }: draw the SAME scene with V2 (every person through DW.place(V2, spot)), then wrap it in <g transform="translate(1080,0) scale(-1,1)">
//                 and clip it with the pane: that is the true reflection. zoom < 1 shows more of the room in the glass (a cheat, keep >= 0.55). MIRROR_AT = the mirror poses by shot.
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), lerp = (a, b, u) => a + (b - a) * u, D2R = Math.PI / 180;
export function camera(v) {
  const th = v.yaw * D2R, pi = (v.pitch || 0) * D2R, C = v.C, F = v.F;
  const f = [Math.cos(th) * Math.cos(pi), Math.sin(th) * Math.cos(pi), -Math.sin(pi)], r = [-Math.sin(th), Math.cos(th), 0];
  const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]].map((q) => q);
  const up = u[2] < 0 ? u.map((q) => -q) : u;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], rel = (P) => [P[0] - C[0], P[1] - C[1], P[2] - C[2]];
  const depth = (P) => dot(rel(P), f);
  const project = (P) => { const d = rel(P), z = Math.max(1, dot(d, f)); return { x: v.cx + F * dot(d, r) / z, y: v.cy - F * dot(d, up) / z, s: F / z, z }; };
  const poly = (P3, zn = 14) => { const out = [];
    P3.forEach((a, i) => { const b = P3[(i + 1) % P3.length], za = depth(a) - zn, zb = depth(b) - zn; if (za >= 0) out.push(a);
      if ((za >= 0) !== (zb >= 0)) { const t = za / (za - zb); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]); } });
    return out.map((p) => { const q = project(p); return [q.x, q.y]; }); };
  return { project, poly, depth, F, C, v };
}

export const HH = { klara: 28.5, dg: 28.5, mama: 27.5, papa: 30 };
export const TALL = { klara: 4.6, dg: 4.6, mama: 6, papa: 6 };                                                     // heads tall, standing
export const PLAN = {
  X1: 400, Y1: 480, CEIL: 222, WALL_T: 14, BEAMS: [70, 170, 270, 370],                                            // beams run east-west at these y, 14 deep
  WINDOW: { y0: 100, y1: 186, h0: 88, h1: 182, cols: 2, rows: 2, trim: 9, sill: 12, horse: [6, 176, 90] },         // carved wooden horse on the sill
  DOOR: { y0: 300, y1: 392, h: 196, t: 5, hinge: 392, ringH: 98, trim: 10 },                                       // hinge = south edge, opens INWARD, free edge north (next to the window)
  STOVE: { x0: 4, x1: 38, y0: 4, y1: 40, h: 205, fire: [21, 40, 62] },                                             // green tile stove in the north-west corner, ember door faces south
  BENCH: { x0: 40, x1: 235, y0: 0, y1: 36, h: 45, back: 88 }, TABLE: { x0: 44, x1: 118, y0: 42, y1: 166, h: 74 },   // bench along the north wall; table long side north-south, its south end = Klara's place
  WREATH: [78, 112, 74], JUG: [60, 74, 74], BREAD: [98, 74, 74], BOWLS: [[62, 150], [52, 52], [86, 50], [106, 96]], SPOONS: "three; the bowl at [106, 96] has none",
  CHAIR: [40, 176], WALLMIRROR: [172, 2, 146], SHOES: [[12, 280], [12, 264], [12, 248]], SHELF: { wall: "south", x0: 90, x1: 190, h: 128, gap: 146, plates: "cups and plates, one gap where the blue cup was" }, CLOCKCASE: [398, 250],
  STEP: { x0: -60, x1: -14, y0: 285, y1: 407, h: -8 }, YARD: { h: -20, basket: [-34, 196], woodpile: [-420, 40], path: "from the door to the woodpile, trodden earlier, snowed over", firsX: -640, moon: { az: 205, el: 14 } },
};
export const MIRROR = { w: 60, h: 86, pw: 45, ph: 66 };
export function leaf(open = 0) {
  const D = PLAN.DOOR, W = D.y1 - D.y0, a = open * D2R, hinge = [0, D.y1], dir = [Math.sin(a), -Math.cos(a)], nrm = [Math.cos(a), Math.sin(a)];
  return { hinge, free: [hinge[0] + dir[0] * W, hinge[1] + dir[1] * W], dir, nrm, at: (u, side = 0) => [hinge[0] + dir[0] * W * u + nrm[0] * side, hinge[1] + dir[1] * W * u + nrm[1] * side] };
}
const V = (C, yaw, pitch, F, cy = 960, cut = [], cx = 540) => ({ C, yaw, pitch, F, cx, cy, cut });
export const VIEWS = {
  "PANE": V([0, 236, 150], -90, 0, 1330, 270, ["front"], 470),                 // 1: frame 0, both girls nose to nose; the camera is high with a shifted lens (cy 270), so the parents sit small ABOVE Klara, as in key I1
  "PANE-KLARA": V([-16, 240, 124], -72, 0, 1900, 700, ["front"], 330),                    // 2: Klara big through the frost
  "PANE-PALM": V([0, 232, 98], -90, 0, 2700, 960, ["front"], 540),                        // 3: palm on palm, close
  "WIN-OUT": V([-118, 214, 128], -26, 1, 1250, 900, []),                                   // 5: behind her shoulder, through the window at the table
  "TABLE": V([196, 58, 122], 157, 2, 1500, 930, []),                                       // 6: from the table toward the window
  "GLASS": V([-120, 143, 138], 0, 0, 2050, 930, []),                                      // 7: front on, Mama at the glass
  "YARD-RUN": V([-330, 262, 92], 0, 0, 1180, 1010, []),                                   // 8: from the yard, window left, door right, she runs left to right
  "DOOR-OUT": V([-210, 330, 104], 4, 0, 1500, 960, []),                                   // 9, 10: into the warm door
  "DOOR-IN": V([262, 316, 122], 176, 2, 1250, 950, []),                                   // from the room to the open door
  "DOOR-IN-WIDE": V([318, 420, 132], 204, 3, 1000, 950, []),                              // door, window and table in one
  "MAMA-LEAN": V([20, 330, 100], 14, -4, 1150, 900, []),                                   // 12a: Mama leans down into the camera (Klara / dg height)
  "MIRROR": V([-262, 540, 132], -33, 2, 5200, 900, ["front", "leaf"]),                             // 13-15: past the backs at Papa with the mirror
  "DOOR-FACE": V([112, 345, 112], 180, 0, 2300, 880, []),                                 // 14, 16, 19, 20: her face on the doorstep
  "YARD": V([64, 352, 128], 186, 8, 980, 860, ["front", "leaf"]),                                 // 17: past her shoulder, the smooth white yard
  "HANDS": V([-44, 349, 96], 0, 6, 2000, 960, ["front"]),                                     // 18, 21: Mama's hand and Klara's
  "SWAP": V([0, 462, 108], -90, 0, 1330, 830, ["front", "leaf"], 540),                     // 23: as PANE, without the pane
  "MIRROR-BACK": V([345, 20, 138], 126, 6, 1500, 800, []),                           // 26: the wooden back, the girl and Papa look into it toward us
  "BENCH": V([172, 330, 110], -90, 0, 2900, 800, ["south"]),                              // 27, 28: the hug, the mirror hangs on its nail again above the bench (as key I7b)
};
export const view = (name, over = {}) => { const v = VIEWS[name]; if (!v) throw new Error(`dg world: no view "${name}" (have: ${Object.keys(VIEWS).join(", ")})`); return { ...v, C: [...v.C], name, ...over }; };
export const lerpView = (a, b, u) => { const A = typeof a === "string" ? view(a) : a, B = typeof b === "string" ? view(b) : b; u = clamp(u);
  return { ...A, C: A.C.map((c, i) => lerp(c, B.C[i], u)), yaw: lerp(A.yaw, B.yaw, u), pitch: lerp(A.pitch, B.pitch, u), F: lerp(A.F, B.F, u), cx: lerp(A.cx, B.cx, u), cy: lerp(A.cy, B.cy, u) }; };
export const SHOT_VIEW = { 1: "PANE", 2: "PANE-KLARA", 3: "PANE-PALM", 4: "PANE", 5: "WIN-OUT", 6: "TABLE", 7: "GLASS", 8: "YARD-RUN", 9: "DOOR-OUT", 10: "DOOR-OUT", 11: "DOOR-IN-WIDE", 12: "MAMA-LEAN", 13: "MIRROR", 14: "DOOR-FACE", 15: "MIRROR", 16: "DOOR-FACE", 17: "YARD", 18: "HANDS", 19: "DOOR-FACE", 20: "DOOR-OUT",
  21: "HANDS", 22: "DOOR-IN", 23: "SWAP", 24: "SWAP", 25: "DOOR-IN", 26: "MIRROR-BACK", 27: "BENCH", 28: "BENCH" };
const S = (who, x, y, yaw, h = 0) => ({ who, at: [x, y], h, yaw }), Y = -20, ST = -8;
export const SPOTS = {
  dg1: S("dg", -23, 150, 0, Y), klara1: S("klara", 24, 150, 180, -20), mama1: S("mama", 50, 26, 80, -28), papa1: S("papa", 86, 26, 100, -34),                 // h below the floor = seated (bench 45, chair 45); dg stands on packed snow so both faces meet at h ~112
  dg5: S("dg", -34, 158, -10, Y), klara6: S("klara", 40, 150, 165), mama6: S("mama", 88, 176, 200), dg6: S("dg", -30, 140, 0, Y), mama7: S("mama", 26, 143, 180), dg8: S("dg", -70, 230, 80, Y),
  mama9: S("mama", 48, 362, 180), klara9: S("klara", 62, 320, 180), dg9: S("dg", -36, 326, 0, ST), papa11: S("papa", 128, 268, 170), mama12: S("mama", 112, 352, 190), klara12: S("klara", 92, 318, 180), dg12: S("dg", -30, 350, 0, ST),
  mama15: S("mama", 62, 402, -40), klara15: S("klara", 40, 388, -36), dg15: S("dg", -14, 345, -30, ST), papa15: S("papa", 196, 243, 147), dg16: S("dg", -30, 345, 0, ST), dg17: S("dg", -26, 352, 178, ST),
  mama18: S("mama", 78, 372, 190), klara18: S("klara", 82, 326, 185), papa18: S("papa", 44, 304, 190), mama22: S("mama", 30, 372, 190), klara22: S("klara", 42, 322, 180), dg22: S("dg", -30, 330, 0, ST),
  dg23: S("dg", -23, 376, 0, 0), klara23: S("klara", 23, 378, 180, 0), papa25: S("papa", 150, 300, 185), dg25: S("dg", 60, 330, 0), papa26: S("papa", 196, 178, -48), dg26: S("dg", 232, 172, -50), mama28: S("mama", 158, 72, 20, -55), dg28: S("dg", 188, 66, 200, -22),
};
export const MIRROR_AT = { wall: { at: PLAN.WALLMIRROR, yaw: 90, tilt: 0 }, 15: { at: [170, 260, 101], yaw: 144, tilt: 0 }, 26: { at: [262, 124, 62], yaw: 126, tilt: 0 }, 28: { at: [172, 3, 146], yaw: 90, tilt: -9 } };
export function mirrorFrame(m) {
  const a = m.yaw * D2R, t = (m.tilt || 0) * D2R, n = [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t), Math.sin(t)], r = [Math.sin(a), -Math.cos(a), 0];      // r = screen right for someone who looks at the glass
  const u = [-Math.cos(a) * Math.sin(t), -Math.sin(a) * Math.sin(t), Math.cos(t)]; return { c: m.at, n, r, u };
}
export const mirrorPoint = (m, x, y) => { const f = mirrorFrame(m); return f.c.map((q, i) => q + f.r[i] * x + f.u[i] * y); };                       // x right, y up (cm from the centre), as seen from the front
export const mirrorPoly = (v, m, w = MIRROR.pw, h = MIRROR.ph) => { const c = camera(typeof v === "string" ? view(v) : v); return [[-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h / 2], [-w / 2, -h / 2]].map(([x, y]) => { const p = c.project(mirrorPoint(m, x, y)); return [p.x, p.y]; }); };
export function reflect(v, m, zoom = 1) {
  const vv = typeof v === "string" ? view(v) : v, f = mirrorFrame(m), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], d = dot(vv.C.map((q, i) => q - f.c[i]), f.n), C = vv.C.map((q, i) => q - 2 * d * f.n[i]);
  const th = vv.yaw * D2R, pi = (vv.pitch || 0) * D2R, w = [Math.cos(th) * Math.cos(pi), Math.sin(th) * Math.cos(pi), -Math.sin(pi)], e = dot(w, f.n), g = w.map((q, i) => q - 2 * e * f.n[i]);
  const V2 = { ...vv, C, yaw: Math.atan2(g[1], g[0]) / D2R, pitch: -Math.asin(clamp(g[2], -1, 1)) / D2R, cx: 1080 - vv.cx, name: (vv.name ?? "") + "~mirror" };
  // V2 is drawn in its own un-flipped picture with centre 1080 - cx; flip about x = 540 puts it on vv.cx. zoom scales about the pane's centre on screen.
  if (zoom !== 1) { const q = camera(vv).project(m.at), px = 1080 - q.x; V2.F = vv.F * zoom; V2.cx = px + (V2.cx - px) * zoom; V2.cy = q.y + (vv.cy - q.y) * zoom; }
  return { view: V2, flip: true, transform: "translate(1080,0) scale(-1,1)", near: Math.abs(d) };                                              // near = cm from V2's camera to the mirror plane: draw nothing closer than that (it is behind the glass)
}
const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
export function place(v, spot) {
  const vv = typeof v === "string" ? view(v) : v, sp = typeof spot === "string" ? SPOTS[spot] : spot, c = camera(vv), p = c.project([sp.at[0], sp.at[1], sp.h]);
  const bearing = Math.atan2(sp.at[1] - vv.C[1], sp.at[0] - vv.C[0]) / D2R;
  return { x: p.x, y: p.y, k: HH[sp.who] * p.s, yaw: wrap(180 - wrap(sp.yaw - bearing)), z: p.z };
}
