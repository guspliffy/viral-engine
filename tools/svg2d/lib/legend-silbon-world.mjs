// El Silbon (Venezuela, Llanos legend): THE WORLD = one plan, one 3D camera, every framing a named view (builder K4, 11 Dec 2026).
// Source: storyboards/series/legend/silbon/design/DESIGN-SETS.md sections 0, 2, 3 + "Director overrides" + brief K4 (S2 re-placed for the REACH override).
// Pure geometry + timing; no colours (those are legend-silbon-look.mjs).
// Units: plan cm, x east, y south (north = -y, the back wall), h up, origin = centre of the doorway sill on the OUTER face... measured at the door plane y 0 (= inner face of the S wall;
// the S wall runs y 0..18, the corredor y 18..240). yaw 0 looks east, 90 south, -90 north; pitch + looks DOWN, - looks UP. hh 25.5 cm (him 12 hh ~ 306, elder 6.5 hh, child 5 hh).
// project([x, y, h]) -> { x, y, s (px per cm), z (depth cm) } on the 1080 x 1920 frame (cx 540; cy per view, default 960).
// ============================== USAGE ==============================
//   import * as SW from "./legend-silbon-world.mjs";
//   SW.PLAN            every plan constant, cm. S1: HOUSE, ROOF, CORREDOR (posts y 225), PORCH props (chinchorro, saddle rack, bench, tapara, broom), YARD (fence y 900, corral), MARKS (his folded mark
//                      (-40,140), where he rises (-180,360)). S2 (director's REACH layout): BACKWALL (inner face y -451, solera h 158, gap h 158..184), BAYS (70-cm bays between rafters, ENTRY bay
//                      x -10..80 with one broken rafter at x 35), SHOULDER [35,-440,175] + REACH 71 / REACH_GRAN 90, SACK (35,-415), ROW (FABLE-CHECK 6: ONE rank on y -392, bones 4 cm apart and at right angles to the wall (along y),
//                      east end x 64 next to the plate, runs WEST: bone i at x = 64 - 4 i; PLAN.ROW.y / eastX / dir -1 / spacing 4; row1 / row2 / row3 anchors are the same two points x -10 / 64), PLATE (80,-392), LASTBONE (96,-396), TABLE (x 110..170, y -451..-411, h 72) + CANDLE (128,-430), HAMMOCKS (hooks, low h 50, head ends; NO posts: ropes[] 2 cm from the inner hooks to TIEBEAM y -375 h 180 d 10, x -300..300), DOOR,
//                      CRACK (E jamb x 50, h 70..165), AJI, BAR, TINAJA, SAINT, HAT, CUATRO.  Change a number in PLAN and ANCHORS / the reach check follow.
//   SW.hammockH(which, x) -> h of the cloth under x ("gran" | "girl"; cubic sag, low h 50);  SW.hammockPts(which, n = 24) -> [[x, y, h]] the cloth curve.
//   SW.thatchUnder(x, y, sag = 0) -> h of the thatch underside (back slope y < -230, front slope y > -230; the sag bulge lowers it by up to `sag` cm around (35, -330), pinned at the back wall).
//   SW.camera(view)    the Adze camera() copied verbatim: { project, poly(P3, zn = 14), depth, F, C, v }.
//   SW.VIEWS           { "P-YARD": { C, yaw, pitch, F, cx: 540, cy }, ... } every named view of DESIGN-SETS 3 (S1 as designed, S2 re-framed): P-YARD P-GIRL P-LOW P-RUN H-DOOR H-CRACK C-CRACK
//                      H-TABLE H-HAMS H-WIDE H-ROW H-PLATE H-LAST H-GRAN H-FACE (+ PL-WIDE spare).  SW.view(name, over) = a copy with overrides.
//   SW.viewAt(name, o = {}) -> a view object: the named view with overrides o (any of C, yaw, pitch, F, cx, cy); o.to (a view name or partial view) + o.u 0..1 = a push / move (smoothstep).
//   SW.SHOT_VIEWS      { shot: [ { view, over?, to? } ... ] } the view(s) of each of the 30 shots (DESIGN-SETS 3 "Shots"); shot 1 pushes F 1300 -> 1700, shot 30 H-LAST 1250 -> 1700.
//   SW.shotView(shot, u = 0, beat = 0) -> the view at u 0..1 inside that shot (the push eased).
//   SW.MOON            { az -60, el 38 } (az 0 east, 90 south; NE, BEHIND the house).  SW.moonDir() -> unit vector TOWARD the moon [x, y, h].
//   SW.moonAt(cam) -> { x, y, R, visible } screen centre + disc radius R = clamp(130 * F / 1000, 100, 200) (130 px at F 1000); visible = in front of the camera and on frame (+- 200 px).
//   SW.STATE           { PORCH .8, ROOM .4, CRACK .9, BLUE 1 } default threat per light state.
//   SW.lightTimeline(shot, t = 0, o = {}) -> the light levels at t seconds INTO shot `shot` (o.dur = shot length for the sag ramps, default 3 s):
//                      { doorGlow (1 in shots 1-5), candle (1 in 6-18; shot 19: flame bends 6 f from o.bend0 = .2 s, dies 8 f, then 0 to the end), flame (the flicker multiplier .85..1, deterministic),
//                        bend (0..1, 1 = leaning), smoke (0..1 curl over 1.5 s after it dies; 0 else), moonLine (.45 shots 1-18 -> 1 in 19-30, ramping over the die), gapDark (1 in 6-12),
//                        brim, glints (1 in shots 14 and 30: his brim + 2 eye glints in the gap), sag (cm, 0 -> 12 in shot 11 -> 25 in shot 13), dust (0..1, shot 13 burst) }.
//   SW.moonLine(view, o = {}) -> { level, bays: [{ x0, x1, entry, quad (plan, 4 pts), poly (screen) }], rafters: [{ x, quad, poly }] }: the gap bays projected to the floor along moonDir (the pale band;
//                      the rafter shadows cut it into bays, 8 cm).  o.level overrides, o.sag (cm) lowers the ENTRY bay's top edge by sag * .25 (the bulge) in the room.  `view` = view name or object.
//   SW.ANCHORS         3D points [x, y, h] (cm): porch (girlFace, girlSeat, himHead1 at his folded mark, himHead4 risen, doorTop / doorBase / doorMid), room (shoulder, sack, row1W / row1E .. row3E, plate,
//                      lastBone, flame, tablePlate, tableTop, saint, aji, bar, crackTop / crackMid / crackBot, bayL / bayC / bayR, granFace, granShoulder, girlFace2, girlShoulder, hand meet).
//   SW.reach(view, anchor) -> { x, y, s } screen px of an anchor (name or [x, y, h]) in any view (name or view object); s px per cm.
//   SW.reachCheck() -> { rows: [{ name, d, max, ok }], ok } horizontal distance of every touch anchor from the floor point under the shoulder (<= 71 cm; grandma's shoulder <= 90); SW.printReach().
//   SW.viewTable(names?) -> rows [{ view, line }] the measured screen points of each view (the "*" lines of DESIGN-SETS 3, logged).
// Deterministic: no random, no clock (nothing reads the time).
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const FPS = 30;
export const HH = 25.5;

// ---------------------------------------------------------------- the plan (cm)
const SHOULDER = [35, -440, 175];
const ROWX = [-10, 64];   // FABLE-CHECK 6: ONE rank along the back wall, bones 4 cm apart, each at right angles to the wall (along y); the east end (x 64) sits one bone short of the plate rim (plate x 80, r 11) and the rank runs WEST (out of his reach past x -10 is fine: he lays the newest at the east end)
const ROWY = -392;    // the rank's line = the plate's y
export const PLAN = {
  HH,
  // S1 + shell. Interior x -300..300, y -451..0 (back wall inner face -451, 18 thick -> outer -469); S wall y 0..18; side walls 18 thick.
  HOUSE: { x0: -300, x1: 300, yBack: -451, yFront: 0, wall: 18, topBack: 158, topFront: 180 },   // wall top (solera): 158 at the back, 180 at the front, linear on the sides; front / side gaps are closed with mud infill up to the thatch
  ROOF: { ridgeY: -230, ridgeTop: 500, thick: 18, frontEave: { y: 240, top: 190, fringe: 178 }, backEave: { y: -471, top: 175, fringe: 163 }, underBack: 184 },   // thatch underside 184 at the back wall inner face; front slope runs on over the corredor
  CORREDOR: { y0: 18, y1: 240, posts: [[-380, 225], [-130, 225], [130, 225], [380, 225]], postD: 16, postTop: 205 },
  DOOR: { x0: -45, x1: 45, y: 0, h: 170, barH: 95, barLen: 130, brackets: [[-55, 0, 95], [55, 0, 95]] },
  AJI: [0, 0, 175], CRACK: { x: 50, y: 0, h0: 70, h1: 165, w: 3 },
  PORCH: {
    chinchorro: { hooks: [[-130, 225, 165], [130, 225, 165]], low: [0, 225, 55], ropeW: [-130, 225] },   // girl's chinchorro between posts x +-130; his fingers slide down the W rope (1-2)
    saddleRack: [-300, 60, 90], soga: [-380, 225, 120], bench: { x0: 150, x1: 280, y: 20 }, tapara: [130, 225, 160], broom: [60, 24, 0],
  },
  YARD: { fenceY: 900, corral: { x0: 700, x1: 1300, y0: 300, y1: 900 }, earthLitFrom: 330 },
  MARKS: { himFolded: [-40, 140], himRise: [-180, 360], thatchAtMark: 245 },
  // S2, the director's REACH layout
  BACKWALL: { yIn: -451, yOut: -469, top: 158, gapTop: 184 },
  RAFTERS: [-300, -230, -160, -90, -10, 80, 150, 220, 290, 300],   // bay edges; bays are the spans between (rafter d 8, shadow 8 cm)
  ENTRY: { x0: -10, x1: 80, brokenRafter: 35 },
  SHOULDER, SHOULDER_FLOOR: [SHOULDER[0], SHOULDER[1]], SHOULDER_SLIDE: [0, 70], REACH: 71, REACH_GRAN: 90, ARM: 195,
  SACK: [35, -415, 8],
  ROW: { y: ROWY, lines: [ROWY, ROWY, ROWY], x: ROWX, eastX: ROWX[1], dir: -1, spacing: 4, h: 2, alongY: true },   // ONE rank (lines kept as 3 equal entries for old readers); bone i stands at x = eastX - 4 i, runs along y (across the wall)
  PLATE: [80, -392, 2], LASTBONE: [96, -396, 2],
  TABLE: { x0: 105, x1: 165, y0: -451, y1: -411, h: 72 }, CANDLE: [122, -432, 73], FLAME: [122, -432, 84],
  HAMMOCKS: {
    gran: { hookW: [-290, -390, 165], hookE: [-15, -390, 165], low: 50, head: [-35, -390], dir: -1, len: 166 },   // head at the inner (E) end, body runs W; 6.5 hh
    girl: { hookW: [95, -360, 160], hookE: [290, -360, 160], low: 50, head: [120, -360], dir: 1, len: 127.5 },     // head at the inner (W) end, body runs E; 5 hh.  R1 (11 Dec): inner hook x 20 -> 95, out of the entry bay's sight line in every room view (it crossed the bay at x -15..80)
    posts: [],                                                                                                      // FABLE-CHECK 8: no post in the room; the inner ends hang on 2 cm ropes from the tie beam (TIEBEAM)
    ropes: [[[-15, -390, 165], [-15, -375, 180]], [[95, -360, 160], [95, -375, 180]]], ropeD: 2,                    // [hook on the cloth end, point on the beam]
  },
  TIEBEAM: { y: -375, h: 180, d: 10, x0: -300, x1: 300 },   // E-W beam between the side walls, centre h 180, passes behind the sight line to the entry bay (it projects above the gap from every room view)
  TINAJA: [-250, -40], SAINT: [300, -400, 150], HAT: [-300, -150, 140], CUATRO: [-300, -110, 112],   // HAT / CUATRO: positions assumed (DESIGN-SETS 1 gives only "W wall")
  GAPPOSE: { feet: [35, -545, 0], hip: [35, -530, 150], shoulder: SHOULDER, head: [35, -428, 178], hand: [35, -405, 10] },   // his 12 hh pose in the entry bay (blockout)
};

// ---------------------------------------------------------------- hammocks, thatch
export function hammockH(which, x) {
  const H = PLAN.HAMMOCKS[which], a = H.hookW, b = H.hookE, xm = (a[0] + b[0]) / 2, half = (b[0] - a[0]) / 2, hook = (a[2] + b[2]) / 2;
  return H.low + (hook - H.low) * Math.pow(Math.min(1, Math.abs(x - xm) / half), 3);
}
export function hammockPts(which, n = 24) {
  const H = PLAN.HAMMOCKS[which], a = H.hookW, b = H.hookE, out = [];
  for (let i = 0; i <= n; i++) { const x = lerp(a[0], b[0], i / n); out.push([x, lerp(a[1], b[1], i / n), hammockH(which, x)]); }
  return out;
}
export function thatchUnder(x, y, sag = 0) {
  const R = PLAN.ROOF, B = PLAN.BACKWALL, under = R.ridgeTop - R.thick;
  let h;
  if (y <= R.ridgeY) h = lerp(R.underBack, under, clamp((y - B.yIn) / (R.ridgeY - B.yIn), -0.1, 1));
  else h = lerp(under, R.frontEave.top - R.thick, clamp((y - R.ridgeY) / (R.frontEave.y - R.ridgeY)));
  const r = Math.hypot(x - 35, y + 330), pin = clamp((y - B.yIn) / 60);
  return h - sag * pin * Math.max(0, 1 - (r / 170) ** 2) ** 2;
}

// ---------------------------------------------------------------- the 3D camera (Adze camera(), copied verbatim)
export function camera(v) {
  const th = v.yaw * Math.PI / 180, pi = (v.pitch || 0) * Math.PI / 180, C = v.C, F = v.F;
  const f = [Math.cos(th) * Math.cos(pi), Math.sin(th) * Math.cos(pi), -Math.sin(pi)], r = [-Math.sin(th), Math.cos(th), 0];
  const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], rel = (P) => [P[0] - C[0], P[1] - C[1], P[2] - C[2]];
  const depth = (P) => dot(rel(P), f);
  const project = (P) => { const d = rel(P), z = Math.max(1, dot(d, f)); return { x: v.cx + F * dot(d, r) / z, y: v.cy - F * dot(d, u) / z, s: F / z, z }; };
  // clip a 3D polygon to depth >= zn, project it
  const poly = (P3, zn = 14) => {
    const out = [];
    P3.forEach((a, i) => { const b = P3[(i + 1) % P3.length], za = depth(a) - zn, zb = depth(b) - zn;
      if (za >= 0) out.push(a);
      if ((za >= 0) !== (zb >= 0)) { const t = za / (za - zb); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]); } });
    return out.map((p) => { const q = project(p); return [q.x, q.y]; });
  };
  return { project, poly, depth, F, C, v };
}

// ---------------------------------------------------------------- the views (DESIGN-SETS 3; S2 re-framed for the REACH layout, see the table at the end)
const V = (C, yaw, pitch, F, cy = 960) => ({ C, yaw, pitch, F, cx: 540, cy });
export const VIEWS = {
  // S1 (the porch): as designed (* measured with this camera, see viewTable)
  "P-YARD": V([-170, 560, 80], -66, -19, 1300, 1050), "P-GIRL": V([-40, 470, 108], -70, -1, 1500, 1000), "P-LOW": V([-401, 743, 20], -60, -36, 1350, 690), "P-RUN": V([-330, 560, 100], -40, 2, 1100, 1000),
  // S2 (the room)
  "H-DOOR": V([20, -330, 120], 90, 0, 1300, 960), "H-CRACK": V([-40, -150, 125], 58, -2, 1300, 960), "C-CRACK": V([52, -6, 140], 90, 0, 1100, 960),
  "H-TABLE": V([20, -300, 110], -40, 12, 900, 1000), "H-HAMS": V([15, -120, 105], -90, 6, 900, 1100), "H-WIDE": V([15, -20, 110], -90, 6, 700, 1100),
  "H-ROW": V([27, -235, 150], -90, 40, 1250, 1000), "H-PLATE": V([62, -262, 150], -80, 38, 1320, 780),
  "H-LAST": V([-19, -67, 105], -92, -8, 1250, 740), "H-GRAN": V([-19, -67, 105], -92, -8, 1800, 838), "H-FACE": V([75, -215, 60], -90, 0, 1600, 1000),
  "PL-WIDE": V([40, 100, 130], 90, 4, 700, 1000),   // spare: the plain from the corredor (no v2 shot)
};
export const view = (name, over = {}) => { const v = VIEWS[name]; if (!v) throw new Error(`silbon world: no view "${name}" (have: ${Object.keys(VIEWS).join(", ")})`); return { ...v, C: [...v.C], name, ...over }; };
const resolve = (v) => (typeof v === "string" ? view(v) : { ...v, C: [...v.C] });
export function viewAt(name, o = {}) {
  const { to, u = 0, ...over } = o, A = { ...resolve(name), ...over };
  if (!to) return A;
  const Z = { ...A, ...(typeof to === "string" ? VIEWS[to] : to) }, e = ease(u);
  return { C: A.C.map((c, i) => lerp(c, Z.C[i], e)), yaw: lerp(A.yaw, Z.yaw, e), pitch: lerp(A.pitch, Z.pitch, e), F: lerp(A.F, Z.F, e), cx: lerp(A.cx, Z.cx, e), cy: lerp(A.cy, Z.cy, e), name: A.name };
}
// the view(s) of each shot (DESIGN-SETS 3 "Shots")
export const SHOT_VIEWS = {
  1: [{ view: "P-YARD", over: { F: 1300 }, to: { F: 1700 } }], 2: [{ view: "P-YARD", over: { F: 1700 } }], 3: [{ view: "P-GIRL" }], 4: [{ view: "P-LOW" }], 5: [{ view: "P-RUN" }],
  6: [{ view: "H-DOOR" }, { view: "H-TABLE" }], 7: [{ view: "H-CRACK" }], 8: [{ view: "H-DOOR" }, { view: "C-CRACK" }], 9: [{ view: "H-WIDE" }], 10: [{ view: "H-HAMS", over: { F: 1300 } }],
  11: [{ view: "H-HAMS" }], 12: [{ view: "H-GRAN" }], 13: [{ view: "H-WIDE", over: { pitch: -35 } }], 14: [{ view: "H-HAMS" }], 15: [{ view: "H-ROW", over: { F: 1400 } }], 16: [{ view: "H-ROW" }],
  17: [{ view: "H-GRAN" }], 18: [{ view: "H-FACE" }], 19: [{ view: "H-TABLE", to: "H-WIDE" }], 20: [{ view: "H-ROW", over: { F: 700 } }], 21: [{ view: "H-TABLE" }], 22: [{ view: "H-HAMS" }],
  23: [{ view: "H-PLATE", over: { F: 900 } }], 24: [{ view: "H-FACE" }], 25: [{ view: "H-PLATE" }], 26: [{ view: "H-PLATE" }], 27: [{ view: "H-FACE" }], 28: [{ view: "H-WIDE" }], 29: [{ view: "H-LAST" }],
  30: [{ view: "H-LAST", over: { F: 1250 }, to: { F: 1700 } }],
};
export function shotView(shot, u = 0, beat = 0) {
  const bs = SHOT_VIEWS[shot], b = bs[Math.min(beat, bs.length - 1)];
  return viewAt(b.view, { ...(b.over || {}), ...(b.to ? { to: b.to, u } : {}) });
}

// ---------------------------------------------------------------- moon (NE, behind the house)
export const MOON = { az: -60, el: 38 };
// the room's moonlight through the back gap is a painter's cheat (director 11 Dec): steeper, so the pale band lands on the bone row / plate, not 2 m into the room
export const MOON_ROOM = { az: -80, el: 72 };
export function moonDir() { const a = MOON.az * Math.PI / 180, e = MOON.el * Math.PI / 180; return [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)]; }
export function moonAt(cam) {
  const d = moonDir(), C = cam.C, P = [C[0] + d[0] * 1e5, C[1] + d[1] * 1e5, C[2] + d[2] * 1e5], q = cam.project(P);
  return { x: q.x, y: q.y, R: clamp(130 * cam.F / 1000, 100, 200), visible: cam.depth(P) > 0 && q.y > -200 && q.y < 1920 + 200 && q.x > -200 && q.x < 1280 };
}

// ---------------------------------------------------------------- anchors
const hv = (which, x, dh = 12) => hammockH(which, x) + dh;
const HG = PLAN.HAMMOCKS.gran, HL = PLAN.HAMMOCKS.girl;
export const ANCHORS = {
  // porch
  girlFace: [4, 225, 110], girlSeat: [-8, 225, 100], himHead1: [PLAN.MARKS.himFolded[0], PLAN.MARKS.himFolded[1], 240], himHead4: [PLAN.MARKS.himRise[0], PLAN.MARKS.himRise[1], 335],
  doorBase: [0, 0, 0], doorMid: [0, 0, 85], doorTop: [0, 0, 170],
  // room
  shoulder: SHOULDER, sack: PLAN.SACK,
  row1W: [ROWX[0], ROWY, 2], row1E: [ROWX[1], ROWY, 2], row2W: [ROWX[0], ROWY, 2], row2E: [ROWX[1], ROWY, 2],   // one rank: row1 / row2 / row3 are the same two points (kept for the readers by name)
  row3W: [ROWX[0], ROWY, 2], row3E: [ROWX[1], ROWY, 2], plate: PLAN.PLATE, lastBone: PLAN.LASTBONE,
  flame: PLAN.FLAME, tablePlate: PLAN.CANDLE, tableTop: [(PLAN.TABLE.x0 + PLAN.TABLE.x1) / 2, (PLAN.TABLE.y0 + PLAN.TABLE.y1) / 2, PLAN.TABLE.h],
  saint: PLAN.SAINT, aji: PLAN.AJI, bar: [0, 0, PLAN.DOOR.barH], crackTop: [PLAN.CRACK.x, 0, PLAN.CRACK.h1], crackMid: [PLAN.CRACK.x, 0, (PLAN.CRACK.h0 + PLAN.CRACK.h1) / 2], crackBot: [PLAN.CRACK.x, 0, PLAN.CRACK.h0],
  bayL: [PLAN.ENTRY.x0, PLAN.BACKWALL.yIn, 171], bayC: [(PLAN.ENTRY.x0 + PLAN.ENTRY.x1) / 2, PLAN.BACKWALL.yIn, 171], bayR: [PLAN.ENTRY.x1, PLAN.BACKWALL.yIn, 171],
  granFace: [HG.head[0], HG.head[1], hv("gran", HG.head[0])], granShoulder: [HG.head[0] + 15 * HG.dir, HG.head[1] - 22, hv("gran", HG.head[0] + 15 * HG.dir, 8)],
  girlFace2: [45, -360, 121.5], girlShoulder: [60, -360, 96.3],   // R1 (11 Dec): frozen at the values of the old hook (x 20): H-FACE's focus and the slices read them; the girl's face in H-FACE is not in the hammock
  handMeet: [8, -338, 100],
  figFeet: [300, 1150, 0], figTop: [300, 1150, 326], eaveEdge: [52, 240, 190],   // C-CRACK: the figure seen through the crack (far on the plain), the eave edge
};

export function reach(v, a) {
  const cam = camera(typeof v === "string" ? view(v) : v), P = typeof a === "string" ? ANCHORS[a] : a;
  if (!P) throw new Error(`silbon world: no anchor "${a}"`);
  const q = cam.project(P); return { x: Math.round(q.x), y: Math.round(q.y), s: +q.s.toFixed(2) };
}
// the touch anchors the arm must reach: [name, max horizontal distance from the floor point under the shoulder]
export const TOUCH = [["sack", 71], ["row1W", 71], ["row1E", 71], ["row2W", 71], ["row2E", 71], ["row3W", 71], ["row3E", 71], ["plate", 71], ["lastBone", 71], ["flame", 71], ["granShoulder", 90]];
export function reachCheck() {
  const [, sy] = PLAN.SHOULDER_FLOOR, [s0, s1] = PLAN.SHOULDER_SLIDE, rows = TOUCH.map(([name, max]) => { const P = ANCHORS[name], sx = Math.min(s1, Math.max(s0, P[0])), dx = P[0] - sx, dy = P[1] - sy, d = Math.hypot(dx, dy);
    const k = d > max ? max / d : 1; return { name, d: +d.toFixed(1), max, ok: d <= max + 1e-9, pullIn: [+(sx + dx * k).toFixed(0), +(sy + dy * k).toFixed(0)] }; });
  return { rows, ok: rows.every((r) => r.ok) };
}
export function printReach() {
  const R = reachCheck(), s = PLAN.SHOULDER_FLOOR;
  console.log(`REACH from the floor point under the shoulder (${s[0]}, ${s[1]}): max 71 cm (grandma's shoulder 90)`);
  for (const r of R.rows) console.log(`  ${r.ok ? "ok  " : "FAIL"} ${r.name.padEnd(13)} ${String(r.d).padStart(6)} cm  (max ${r.max})${r.ok ? "" : `   nearest point inside the circle: (${r.pullIn[0]}, ${r.pullIn[1]})`}`);
  console.log(R.ok ? "REACH PASS" : `REACH FAIL: ${R.rows.filter((r) => !r.ok).map((r) => r.name).join(", ")}`);
  return R;
}

// ---------------------------------------------------------------- light timeline (DESIGN-SETS 2 "Timeline")
export const STATE = { PORCH: 0.8, ROOM: 0.4, CRACK: 0.9, BLUE: 1 };
const BEND = { t0: 0.2, bend: 6 / 30, die: 8 / 30, smoke: 1.5 };
export function lightTimeline(shot, t = 0, o = {}) {
  const dur = o.dur ?? 3, b0 = o.bend0 ?? BEND.t0, bendEnd = b0 + BEND.bend, dieEnd = bendEnd + BEND.die;
  let candle = shot >= 6 && shot <= 18 ? 1 : 0, bend = 0, smoke = 0, die = 0;
  if (shot === 19) {
    bend = ease((t - b0) / BEND.bend); die = clamp((t - bendEnd) / BEND.die);
    candle = t < bendEnd ? 1 : 1 - die; smoke = t >= dieEnd ? clamp((t - dieEnd) / BEND.smoke) : 0;
    if (t >= dieEnd) bend = 0;
  }
  const ph = shot * 0.37 + t, fl = 0.5 * Math.sin(2 * Math.PI * 6 * ph) + 0.3 * Math.sin(2 * Math.PI * 10.2 * ph + 1.3) + 0.2 * Math.sin(2 * Math.PI * 18.6 * ph + 2.1);
  const flame = candle > 0 ? +(candle * (1 - 0.15 * (0.5 + 0.5 * fl))).toFixed(4) : 0;
  const moonLine = shot < 19 ? 0.45 : shot === 19 ? lerp(0.45, 1, ease(die)) : 1;
  const sag = shot < 11 ? 0 : shot === 11 ? 12 * ease(t / dur) : shot === 12 ? 12 : shot === 13 ? lerp(12, 25, ease(t / dur)) : 25;
  const dust = shot === 13 ? Math.exp(-t * 1.3) : shot === 11 ? 0.25 * Math.sin(Math.PI * clamp(t / dur)) : 0;
  return {
    shot, t, doorGlow: shot <= 5 ? 1 : 0, candle: +candle.toFixed(4), flame, bend: +bend.toFixed(4), smoke: +smoke.toFixed(4), moonLine: +moonLine.toFixed(4),
    gapDark: shot >= 6 && shot <= 12 ? 1 : 0, brim: shot === 14 || shot === 30 ? 1 : 0, glints: shot === 14 || shot === 30 ? 1 : 0, sag: +sag.toFixed(3), dust: +dust.toFixed(4),
  };
}

// ---------------------------------------------------------------- the moon line on the floor
// p' = p + h / tan(el) * (-cos az', ...) : a point at height h on the back wall lands h / tan 38 along the light's travel direction, horizontal (-moonDir x, -moonDir y) normalised.
function floorOf(x, y, h) { const a = MOON_ROOM.az * Math.PI / 180, e = MOON_ROOM.el * Math.PI / 180, m = [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a)], k = h / Math.tan(e), g = Math.hypot(m[0], m[1]); return [x - m[0] / g * k, y - m[1] / g * k, 0]; }
export function moonLine(v, o = {}) {
  const cam = camera(typeof v === "string" ? view(v) : v), B = PLAN.BACKWALL, R = PLAN.RAFTERS, rd = 4, level = o.level ?? 0.45, sag = o.sag ?? 0;
  const bays = [], rafters = [];
  for (let i = 0; i + 1 < R.length; i++) {
    const x0 = R[i], x1 = R[i + 1], entry = x0 === PLAN.ENTRY.x0 && x1 === PLAN.ENTRY.x1;
    if (x1 - x0 < 30) continue;
    const a = entry ? x0 + rd : x0 + rd, b = x1 - rd, top = B.gapTop - (entry ? sag * 0.25 : 0);
    const quad = [floorOf(a, B.yIn, B.top), floorOf(b, B.yIn, B.top), floorOf(b, B.yIn, top), floorOf(a, B.yIn, top)];
    bays.push({ x0, x1, entry, quad: quad.map((p) => [+p[0].toFixed(1), +p[1].toFixed(1)]), poly: cam.poly(quad) });
  }
  for (const x of R) { const quad = [floorOf(x - rd, B.yIn, B.top), floorOf(x + rd, B.yIn, B.top), floorOf(x + rd, B.yIn, B.gapTop), floorOf(x - rd, B.yIn, B.gapTop)]; rafters.push({ x, quad: quad.map((p) => [+p[0].toFixed(1), +p[1].toFixed(1)]), poly: cam.poly(quad) }); }
  return { level, bays, rafters };
}

// ---------------------------------------------------------------- the measured table
const VIEW_ANCHORS = {
  "P-YARD": ["girlSeat", "himHead1", "doorMid"], "P-GIRL": ["girlFace", "doorTop", "doorBase"], "P-LOW": ["himHead4"], "P-RUN": ["girlSeat", "doorTop", "doorBase"],
  "H-DOOR": ["doorTop", "aji", "bar", "crackMid"], "H-CRACK": ["crackTop", "crackBot", "aji", "bar"], "C-CRACK": ["figFeet", "figTop", "eaveEdge"],
  "H-TABLE": ["flame", "tablePlate", "saint", "sack", "plate"], "H-HAMS": ["granFace", "girlFace2", "bayC", "row2W", "row2E", "tableTop"], "H-WIDE": ["granFace", "girlFace2", "bayL", "bayR", "tableTop"],
  "H-ROW": ["row1W", "row1E", "row3W", "row3E", "bayC", "sack"], "H-PLATE": ["plate", "lastBone", "row3W", "row3E"], "H-LAST": ["granFace", "granShoulder", "bayC"], "H-GRAN": ["granFace", "granShoulder"],
  "H-FACE": ["girlFace2", "lastBone", "plate"], "PL-WIDE": [],
};
export function viewTable(names = Object.keys(VIEWS)) {
  return names.map((name) => {
    const v = view(name), cam = camera(v), parts = (VIEW_ANCHORS[name] || []).map((a) => { const q = reach(v, a), z = cam.depth(ANCHORS[a]); return `${a} ${q.x},${q.y} k${q.s}${z <= 0 ? " BEHIND" : ""}`; });
    const m = moonAt(cam); if (m.visible) parts.push(`moon ${Math.round(m.x)},${Math.round(m.y)} R${Math.round(m.R)}`);
    const C = v.C.map((c) => Math.round(c)).join(","); return { view: name, line: `${name.padEnd(8)} C[${C}] yaw ${v.yaw} pit ${v.pitch} F ${v.F} cy ${v.cy} | ${parts.join(" | ")}` };
  });
}
