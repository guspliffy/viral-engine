// The Black-Eyed Children: THE WORLD = one plan of the hall, one 3D camera, every framing a named view (director, 21 Dec 2026). Pure geometry, no colours (legend-bek-look.mjs has them).
// Units: plan cm. x east (into the house), y south, h up. Origin = the inside face of the front wall at its north corner, floor. x < 0 = the porch / the snow. yaw 0 looks east, 90 south, 180 west, -90 north; pitch + looks DOWN.
// Looking WEST (yaw 180, at the front door from inside): screen right = NORTH: the window is right of the door, the telephone wall left. Looking SOUTH along the front wall (DOOR-SIDE): screen left = inside, right = outside.
//   import * as BW from "./legend-bek-world.mjs";
//   BW.PLAN      every number of the house (below).        BW.camera(view) -> { project([x,y,h]) -> { x, y, s (px per cm), z }, poly(P3, zn 14) -> screen points clipped at depth zn, depth(P), F, C, v }
//   BW.VIEWS / BW.view(name, over)    named views { C, yaw, pitch, F, cx, cy, cut }. `cut` = what the set must leave out so the view is open: "north" (north wall), "front" (the front wall + window north of the door opening), "closet" ...
//   BW.lerpView(a, b, u)  a push / pan between two views.   BW.SHOT_VIEW { shot: view name }   BW.SPOTS  { who_shot: { at: [x, y], h: floor height, yaw: WORLD heading (deg, same convention as cameras), who } }
//   BW.HH        cm per stock head height k: June 28 (140 cm), Sam 23 (115), boy 29.5 (147), girl 23.5 (117). Stock child H = 5.0 hh.  k px = HH * project(feet).s
//   BW.place(view, spot) -> { x, y, k, yaw } for drawStock (screen yaw = 180 - (heading - bearing camera -> person), wrapped).
//   BW.leaf(open)   the front door leaf at an opening in deg (0 shut): { free: [x, y], hinge: [x, y], at(u 0 hinge..1 free, side) } ; BW.OPEN = { chain: 8.8 (free edge 14 cm in: ONE hand wide, chain tight), wide: 100 }.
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
export const HH = { june: 28, sam: 21.5, boy: 29.5, girl: 23.5 };
export const PLAN = {
  X1: 700, Y1: 240, CEIL: 255, WALL_T: 12,
  DOOR: { y0: 104, y1: 196, h: 205, t: 4.5, hinge: 196, knobH: 98, boltH: 158, chainH: 126, trim: 11 },          // hinge = south edge, opens INWARD (east), free edge north, next to the window
  WINDOW: { y0: 24, y1: 78, h0: 85, h1: 185, cols: 2, rows: 3, trim: 9, sill: 8 },
  STEP: { x0: -14, x1: 0, h: 0 },                                                                              // THE LINE: nothing of the two children crosses x = 0 before shot 26
  PORCH: { x0: -150, x1: -14, h: -8, y0: -40, y1: 340, posts: [[-146, 20], [-146, 285], [-75, 330]], rail: 80 }, YARD: { h: -34, fenceX: -620, fenceH: 85, moon: { az: 192, el: 13 } },
  PHONE: { at: [140, 238, 140], w: 15, h: 34 }, LAMPS: { L1: { at: [78, 230, 178], kind: "wall" }, L2: { at: [310, 8, 178], kind: "wall" }, L3: { at: [560, 8, 178], kind: "wall" } },   // go out L1 -> L2 -> L3 (toward the closet camera)
  STAIRS: { x0: 250, run: 26, rise: 19, n: 11, y0: 158, y1: 240, dir: "up to the east" },
  CLOSET: { x: 700, y0: 24, y1: 136, h: 205, depth: 95, slatPitch: 9, rodH: 178 }, BACKDOOR: { wall: "north", x0: 595, x1: 675, h: 200, knobH: 98, knobX: 606 },
  RUG: { c: [215, 118], rx: 92, ry: 58 }, SLED: [46, 232], BOOTS: [[20, 64], [24, 54], [28, 45]], HEIGHTS: "front door post, north side, h 60..142", DRAWING: [225, 238, 138], GLOVES: "shelf on the south wall x 95..185, h 100", HOOK: [262, 238, 168],
};
export const OPEN = { shut: 0, chain: 8.8, wide: 100 };
export function leaf(open = 0) {
  const D = PLAN.DOOR, W = D.y1 - D.y0, a = open * D2R, hinge = [0, D.y1], dir = [Math.sin(a), -Math.cos(a)], nrm = [Math.cos(a), Math.sin(a)];   // nrm = into the room side of the leaf
  return { hinge, free: [hinge[0] + dir[0] * W, hinge[1] + dir[1] * W], dir, nrm, at: (u, side = 0) => [hinge[0] + dir[0] * W * u + nrm[0] * side, hinge[1] + dir[1] * W * u + nrm[1] * side] };
}
const V = (C, yaw, pitch, F, cy = 960, cut = [], cx = 540) => ({ C, yaw, pitch, F, cx, cy, cut });
export const VIEWS = {
  "DOOR-SIDE": V([-2, -36, 122], 90, 0, 2000, 900, ["north", "front"], 560),
  "DOOR-FACES": V([30, 60, 124], 154, 2, 1250, 860, ["front"]),        // shot 2: past the leaf edge at the two faces
  "DOOR-JAM": V([62, 44, 78], 131, 40, 1250, 900, ["north"]),              // shot 3 low / 6: the snow in the gap
  "SIDE-WIDE": V([-40, -80, 128], 60, 1, 960, 930, ["north", "front"]),   // shot 5: the two at the gap (right), June, Sam on the stairs behind (left): all in one frame
  "STAIRS": V([10, 70, 130], 19, 2, 1900, 960),
  "WINDOW": V([208, 60, 128], 182, 0, 2100, 860),
  "WINDOW-3Q": V([72, 164, 110], 246, 0, 1650, 900),
  "WINDOW-OUT": V([46, 36, 150], 141, 24, 1300, 960),
  "PHONE": V([250, 110, 126], 171, 0, 1400, 900),
  "STEP": V([262, 134, 118], 177, 5, 1620, 980),
  "STEP-CLOSE": V([170, 122, 84], 172, 6, 1500, 960),
  "STEP-LOW": V([120, 150, 26], 180, 0, 1500, 1150),
  "LONG-E": V([14, 92, 132], 6, 3, 1000, 960),
  "LONG-W": V([640, 84, 128], 174, 2, 1500, 960),
  "CLOSET-IN": V([782, 34, 120], 147, 1, 930, 960, ["closet"]),
  "CLOSET-FACE": V([778, 40, 122], 140, 1, 1400, 960, ["closet"]),
  "CLOSET-HAND": V([778, 40, 92], 140, 18, 1500, 960, ["closet"]),
  "CLOSET-SLIT": V([722, 84, 107.5], 174.8, 1, 2700, 960, ["closetSlit"]),
};
export const view = (name, over = {}) => { const v = VIEWS[name]; if (!v) throw new Error(`bek world: no view "${name}" (have: ${Object.keys(VIEWS).join(", ")})`); return { ...v, C: [...v.C], name, ...over }; };
export const lerpView = (a, b, u) => { const A = typeof a === "string" ? view(a) : a, B = typeof b === "string" ? view(b) : b; u = clamp(u);
  return { ...A, C: A.C.map((c, i) => lerp(c, B.C[i], u)), yaw: lerp(A.yaw, B.yaw, u), pitch: lerp(A.pitch, B.pitch, u), F: lerp(A.F, B.F, u), cx: lerp(A.cx, B.cx, u), cy: lerp(A.cy, B.cy, u) }; };
export const SHOT_VIEW = { 1: "DOOR-SIDE", 2: "DOOR-FACES", 3: "DOOR-SIDE", 4: "DOOR-SIDE", 5: "SIDE-WIDE", 6: "DOOR-SIDE", 7: "WINDOW-3Q", 8: "PHONE", 9: "LONG-E", 10: "WINDOW", 11: "STAIRS", 12: "STAIRS", 13: "WINDOW", 14: "WINDOW-OUT", 15: "DOOR-SIDE",
  16: "STEP-CLOSE", 17: "STEP-CLOSE", 18: "STEP", 19: "STEP-CLOSE", 20: "STEP-LOW", 21: "STEP-CLOSE", 22: "PHONE", 23: "PHONE", 24: "PHONE", 25: "PHONE", 26: "PHONE", 27: "LONG-W", 28: "LONG-W", 29: "CLOSET-IN", 30: "CLOSET-SLIT", 31: "CLOSET-IN", 32: "CLOSET-FACE",
  33: "CLOSET-FACE", 34: "CLOSET-FACE", 35: "CLOSET-SLIT", 36: "CLOSET-IN" };
const S = (who, x, y, yaw, h = 0) => ({ who, at: [x, y], h, yaw });
export const SPOTS = {
  june1: S("june", 31, 126, 180), boy1: S("boy", -31, 146, 10, -8), girl1: S("girl", -17, 112, 10, -8), boy2: S("boy", -52, 128, -36, -8), girl2: S("girl", -52, 78, -13, -8),
  sam5: S("sam", 315, 198, 180, 57), june5: S("june", 130, 84, 180), sam7: S("sam", 17, 58, 180), june7: S("june", 42, 60, 180),
  june8: S("june", 112, 204, 90), sam8: S("sam", 140, 176, 60), boy10: S("boy", -20, 52, 0, -8), june10: S("june", 42, 96, 180), sam10: S("sam", 36, 72, 180),
  girl14: S("girl", -96, 152, 0, -8), june16: S("june", 24, 128, 180), sam17: S("sam", 52, 106, 200), june19: S("june", 34, 164, 190), girl19: S("girl", -30, 130, 10, -8), boy19: S("boy", -92, 128, 0, -8),
  june22: S("june", 112, 196, 100), boy24: S("boy", -20, 52, 0, -8), sam24: S("sam", 128, 150, 200), june24: S("june", 100, 165, 110), june28: S("june", 420, 96, 0), sam28: S("sam", 300, 122, 0),
  june29: S("june", 734, 84, 320), girl29: S("girl", 728, 56, 335), boy35: S("boy", -210, 158, 180, -34), sam35: S("sam", -196, 122, 180, -34),
};
const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
export function place(v, spot) {
  const vv = typeof v === "string" ? view(v) : v, sp = typeof spot === "string" ? SPOTS[spot] : spot, c = camera(vv), p = c.project([sp.at[0], sp.at[1], sp.h]);
  const bearing = Math.atan2(sp.at[1] - vv.C[1], sp.at[0] - vv.C[0]) / D2R;
  return { x: p.x, y: p.y, k: HH[sp.who] * p.s, yaw: wrap(180 - wrap(sp.yaw - bearing)), z: p.z };
}
