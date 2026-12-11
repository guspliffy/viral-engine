// Kuchisake-onna (Japan 1979, legend): THE WORLD = one plan, one 3D camera, every framing a named view (builder A K3, 10 Dec 2026).
// Source: storyboards/series/legend/kuchisake/design/DESIGN-SETS.md sections 0, 2 (timeline), 3. Pure geometry + timing; no colours (those are legend-kuchi-look.mjs).
// Units: plan cm, x east, y south, h up, origin = road A centre at the end of the bend. yaw 0 looks east, 90 south, -90 north, 180 west; pitch + looks DOWN.
// project([x, y, h]) -> { x, y, s (px per cm), z (depth cm) } on the 1080 x 1920 frame (cx 540; cy per view, default 960). Stock: hh 25.5 cm (her 199, grandma 143, girl 125).
// ============================== USAGE ==============================
//   import * as KW from "./legend-kuchi-world.mjs";
//   KW.PLAN            every plan constant: ROAD (w 380, bend r 1100 centre (0,-1100)), LAMPS L1-L5 (pole + head), BOX (7950,-300), LANE (x 7600, w 340), HOME (front y 4400, door, gap, genkan, pendant, phone corner),
//                      PROPS_S1 (mirror, vending, dagashi, post box, tricycle, wall, transformer), SPOTS (where people stand, per shot; solved from the design px, see ANCHORS).
//   KW.camera(view)    the Adze camera() copied verbatim: { project, poly(P3, zn = 14), depth, F, C, v }.
//   KW.VIEWS           { "A-SIDE": { C, yaw, pitch, F, cx: 540, cy }, ... } all views of section 3 (A-*, P-*, C-*, R-LANE, H-*).  KW.view(name, over) = a copy with overrides.
//                      H-PHONE, H-GIRL, H-GRAN: section 3 gives only "face >= 324 px", no C / yaw: PLACEHOLDER views (aimed at the face, F so the face k >= 12.7 = 324 px / 25.5): the director sets them.
//   KW.track(name, g)  the two tracking views at a girl position: track("A-TRACK", { x }) -> C [x + 60, 420, 110]; track("R-LANE", { y }) -> C [7600, y - 300, 120]. VIEWS holds them at girl x 3060 / y 1300.
//   KW.PUSH            { shot: { view, to } } the moves inside a shot: 1 A-SIDE F 1750 -> 2000; 4 A-GIRL F 1500 -> 1100; 26 H-DOOR F 1300 -> 1700; 34 H-SHADOW F 1300 -> 2300 (`to` = partial view or name).
//   KW.SHOT_T          PLACEHOLDER start times (2.6 s a shot, END 88.4): the board passes its own T = { 1: t0, ..., 34: t0, END }.
//   KW.shotBeats(T = SHOT_T, o = {})   -> beats [{ t0, t1, view, to?, shot }] one per shot (view may be an object: shot 14 = A-TALL F 1300, shot 15 = A-UNMASK, shot 4 = A-GIRL).
//                      o.g6 = [x0, x1] makes shot 6 a tracking move on the girl's x; o.g23 = [y0, y1] the same for shot 23.
//   KW.VIEW_OF         { shot: view name } the view of each shot (design "Shots" list).
//   KW.viewAt(t, beats = shotBeats()) -> the view object at posted time t (lerp of C, yaw, pitch, F, cx, cy; smoothstep; name = the beat's view).
//   KW.cameraAt(t, beats)  = camera(viewAt(t, beats)).
//   KW.FPS = 30, KW.light(T = SHOT_T, o = {}) a lightTimeline (section 2 "Timeline"): afterglow (1 shots 1-7, .5 shots 8-16, 0 from 17), L1 (blink on .6 frames 0-2, off 3-6, on 7-9, off 10-11, then 1 from frame 12 = .4 s,
//                      frames counted from T[1]; sample at t = T[1] + f / 30 and it is exact), L2 L3 L4 L5 = 1, tube (box tube 1 shots 17-24), pendant (1 shot 19 and 25-28; off in shot 29 on the cord pull:
//                      1 for 4 f from o.pull = T[29] + 0, then 6 f filament fade to 0), moon (.5 -> .9 at shot 17).  KW.LIGHT = light(SHOT_T).  L.level(name, t) -> 0..1.
//   KW.lampLevel(base, t, dip) / KW.LAMP_FLOOR (0.4): the ONE intensity curve of a street lamp (bulb, cone, pool): floor 0.4 under the blink, plus dip { t, dur, depth } (1x s, sin^2 bump, darkest at t + dur/2).
//   KW.MOON            { az 100, el0 14, el1 22 } (az 0 east, 90 south). KW.moonEl(t, T) = el lerped over the video.   KW.moonDir(el).
//   KW.moonAt(cam, el = 14) -> { x, y, R, visible } screen centre + disc radius R = clamp(110 * F / 1100, 100, 150); visible = in front of the camera and on frame (+- 200 px).
//   KW.ANCHORS         3D points (cm): plan points (lampL1..5, box*, home*, door*, gap, pendant, phone) + the people anchors of section 3 (girl1, she1, mask1, face3 ...); see below.
//   KW.VIEW_ANCHORS    { view: [anchor names the design gives px for] } (what viewTable prints first).
//   KW.anchor(view, name) -> { x, y, s } ; KW.viewTable(names?) -> rows [{ view, anchors, line }] (printed into design/anchors-world.json).
// Deterministic: no random, no clock (nothing reads the time).
//
// ---- DESIGN PX vs HERE (viewTable; the full table is in design/anchors-world.json). People positions were SOLVED from the design px with the camera below (each one logged as SPOTS / ANCHORS), so the
// ---- design px that fixed an anchor is reproduced by construction; the checks are the plan points that were NOT used to solve (L1..L4 heads, box, door, L5, front, gap) and the cross-shot consistency
// ---- (girl y -20 in shots 1-3 and 8, she (-91,-20) in 1 and 5, she (5780,10) in 16 = the design).
// ---- NOT reproduced (57 design px compared, design/anchors-world.json "compare"; 53 within a few px):
// ----   A-WALL girl head: design y 647, here 556 (feet 1102 exact): a standing girl (h 125) at y -165 is 91 px (20 % of her 546 px) taller than the design's 455 px; she must be ~105 cm (leaning / sagging at the wall) for 647.
// ----   A-TRACK: the design's C.x = girl.x + 60 puts the girl at px 324, its girl px (540) needs C.x = girl.x: track() uses the px (lead = 60 optional).
// ----   C-HANDS: palm centred at k 14 means z 114 = 10.8 cm BELOW the ground from h 70 at 45 deg; palm put at (7450,40,2) -> k 16.4 (17 % over), centred.
// ----   A-TALL: she hip 1806 (design 1747, 3 %); L3 head at px y -45 (design "just above (rim)"): head is just OUT of the frame top; A-SHADOW she head 407 (design 441, 7 %).
// ----   A-BACK: design lamp 464,738 is the L4 HEAD (reproduced exactly); the L4 pool on the ground is 464,1083; she7 mask 517,941 (design 934).
// ----   H-PHONE / H-GIRL / H-GRAN: no C in the design (placeholders). 4 A-GIRL F 1100 and 14 A-TALL F 1300 are read as a pull-back move / a static F override.
import { lightTimeline } from "./lighttime.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const FPS = 30;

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

// ---------------------------------------------------------------- the plan (section 0 + 1)
const L_HEAD = (x) => [x, -130, 460];   // pole on the north edge (x, -240), head 110 out over the road, h 460
export const PLAN = {
  ROAD: { w: 380, gutterY: 215, bendR: 1100, bendCentre: [0, -1100], bendFrom: [-1100, -1100], end: [0, 0], cornerX: [7400, 7800], blockWallY: -205, blockWallH: 150 },
  LAMPS: { L1: { pole: [0, -240], head: L_HEAD(0), kind: "bulb" }, L2: { pole: [2500, -240], head: L_HEAD(2500), kind: "bulb" }, L3: { pole: [5000, -240], head: L_HEAD(5000), kind: "bulb" },
    L4: { pole: [7400, -240], head: L_HEAD(7400), kind: "bulb" }, L5: { pole: [7700, 4050], head: [7700, 4050, 430], kind: "tube" } },
  BOX: { c: [7950, -300], size: 90, h: 215, doorY: -255, shelfH: 95, W_GLASS_FACES: "corner" },       // door = S face (y -255)
  LANE: { x: 7600, w: 340, y0: 190, y1: 4400 },
  HOME: { x: [7200, 8400], frontY: 4400, doorX: 7600, doorW: 300, doorH: 180, fixed: 60, leaf: 90, gap: 2.5, ridgeH: 520, genkanY: [4400, 4580], stepUp: 35,
    pendant: [7600, 4650, 225], phone: [7790, 4680], phoneCalendarH: 19, bar: { size: [6, 4, 120], acrossH: 95 } },
  PROPS_S1: { mirror: [-150, -260], mirrorD: 60, mirrorH: 250, vending: [1200, 235], dagashi: [2600, 3100], postBox: [3800, 225], tricycle: [4300, -230], wallX: 5000, transformer: "on L2" },
  CANDY_SCATTER: { c: [7480, 20], r: 250, n: 9, dt: 0.15 },
  MOON_AZ: 100,
  SPOTS: {   // people on the plan, [x, y] feet (cm); solved from the design px (DESIGN-SETS 3), see ANCHORS
    girl1: [20, -20], she1: [-91, -20], girl5: [150, 89], she5: [-93, -20], girl6y: 0, girl7: [5000, -10], she7: [7400, -60], girl8: [5050, -20], mask8: [5025, -20], girl9: [5000, -165], she10: [5000, -47],
    girl16: [6000, 10], she16: [5780, 10], she17: [7410, -216], girlBox: [7950, -310], she22: [7450, 0], girl22: [7700, 121], girl24: [7600, 1300], girl26: [7600, 4520],
  },
};
const S = PLAN.SPOTS;

// ---------------------------------------------------------------- the views (section 3)
const V = (C, yaw, pitch, F, cy = 960) => ({ C, yaw, pitch, F, cx: 540, cy });
const aim = (C, P) => { const d = [P[0] - C[0], P[1] - C[1], P[2] - C[2]], h = Math.hypot(d[0], d[1]); return { yaw: Math.atan2(d[1], d[0]) * 180 / Math.PI, pitch: -Math.atan2(d[2], h) * 180 / Math.PI }; };
const aimView = (C, P, k) => { const a = aim(C, P), z = Math.hypot(P[0] - C[0], P[1] - C[1], P[2] - C[2]); return { C, yaw: a.yaw, pitch: a.pitch, F: Math.round(k * z), cx: 540, cy: 960 }; };
const G_TRACK = 3060, G_LANE = 1300;
// A-TRACK: the design writes C.x = girl.x + 60, but its px (girl at x 540) need C.x = girl.x (the +60 puts her at px 324): the px win, `lead` (default 0) is the +60 if the director wants it.
export const track = (name, g, lead = 0) => (name === "A-TRACK" ? V([g.x + lead, 420, 110], -90, -2, 1500, 1000) : V([7600, g.y - 300, 120], 90, -1, 1400, 960));
export const VIEWS = {
  "A-SIDE": V([-40, 360, 125], -90, -6, 1750, 1060), "A-MASK": V([30, -20, 100], 180, -5, 1300, 960), "A-GIRL": V([-50, -20, 118], 0, 8, 1500, 960),
  "A-RUN": V([700, 60, 45], 184, -4, 1300, 1250), "A-TRACK": track("A-TRACK", { x: G_TRACK }), "A-BACK": V([4870, -29, 120], 0, -1, 1900, 960),
  "A-FRONT": V([5035, 80, 108], -90, 0, 1800, 900), "A-WALL": V([5000, -40, 186], -90, 48, 1000, 960), "A-TALL": V([5000, -150, 95], 90, -38, 1000, 1100),
  "A-UNMASK": V([5000, -150, 95], 90, -38, 2000, 1100), "A-BLADES": V([5085, 30, 106], -135, 0, 900, 960), "A-TWO": V([5030, 220, 100], -90, -4, 1300, 960),
  "A-SHADOW": V([6250, 60, 40], 180, 8, 1100, 960),
  "P-OUT": V([8330, -319, 135], 180, 0, 1500, 960), "P-CLOSE": V([7950, -340, 115], 90, 0, 720, 960), "P-GLASS": V([7985, -290, 140], 200, 2, 1300, 960), "P-THROW": V([7700, 220, 120], -64, 0, 1300, 1000),
  "C-KNEEL": V([7050, 60, 80], -10, 3, 1500, 1000), "C-HANDS": V([7380, 40, 70], 0, 45, 1600, 960),
  "R-LANE": track("R-LANE", { y: G_LANE }),
  "H-OUT": V([7600, 3900, 130], 90, 0, 1500, 1000), "H-DOOR": V([7600, 5000, 125], -90, 0, 1300, 960), "H-WIDE": V([7380, 5100, 150], -70, 6, 1000, 960),
  "H-GAP": V([7600, 4470, 12], -90, 5, 1100, 1000), "H-SHADOW": V([7600, 4900, 110], -90, 0, 1300, 960),
  // PLACEHOLDERS (section 3 names them with "face >= 324 px" only): aimed at the face, F from the distance so k = 12.7 px/cm (324 px / hh 25.5). The director fixes C and the face.
  "H-PHONE": aimView([7650, 4620, 112], [7770, 4680, 110], 12.7), "H-GIRL": aimView([7600, 4650, 105], [7600, 4500, 105], 12.7), "H-GRAN": aimView([7500, 4750, 120], [7350, 4700, 125], 12.7),
};
export const PLACEHOLDER_VIEWS = ["H-PHONE", "H-GIRL", "H-GRAN"];
export const view = (name, over = {}) => { const v = VIEWS[name]; if (!v) throw new Error(`kuchi world: no view "${name}" (have: ${Object.keys(VIEWS).join(", ")})`); return { ...v, C: [...v.C], name, ...over }; };
// the moves inside a shot (design Shots list); `to` merges onto the view
export const PUSH = {
  1: { view: "A-SIDE", to: { F: 2000 } }, 4: { view: "A-GIRL", to: { F: 1100 } }, 26: { view: "H-DOOR", to: { F: 1700 } }, 34: { view: "H-SHADOW", to: { F: 2300 } },
};
export const VIEW_OF = { 1: "A-SIDE", 2: "A-MASK", 3: "A-GIRL", 4: "A-GIRL", 5: "A-RUN", 6: "A-TRACK", 7: "A-BACK", 8: "A-FRONT", 9: "A-WALL", 10: "A-TALL", 11: "A-UNMASK", 12: "A-BLADES", 13: "A-TWO",
  14: "A-TALL", 15: "A-UNMASK", 16: "A-SHADOW", 17: "P-OUT", 18: "P-CLOSE", 19: "H-PHONE", 20: "P-GLASS", 21: "P-THROW", 22: "C-KNEEL", 23: "R-LANE", 24: "C-HANDS", 25: "H-OUT", 26: "H-DOOR",
  27: "H-WIDE", 28: "H-GIRL", 29: "H-WIDE", 30: "H-DOOR", 31: "H-GRAN", 32: "H-GAP", 33: "H-DOOR", 34: "H-SHADOW" };

// ---------------------------------------------------------------- time: shots -> beats -> the camera at t
export const SHOT_T = (() => { const T = {}; for (let k = 1; k <= 34; k++) T[k] = +((k - 1) * 2.6).toFixed(2); T.END = +(34 * 2.6).toFixed(2); return T; })();   // PLACEHOLDER: the board passes its real times
export function shotBeats(T = SHOT_T, o = {}) {
  const out = [], end = (k) => (k === 34 ? T.END : T[k + 1]);
  for (let k = 1; k <= 34; k++) {
    let view = VIEW_OF[k], to = PUSH[k] ? PUSH[k].to : undefined;
    if (k === 14) view = { ...VIEWS["A-TALL"], C: [...VIEWS["A-TALL"].C], F: 1300, name: "A-TALL" };
    if (k === 6 && o.g6) { view = { ...track("A-TRACK", { x: o.g6[0] }), name: "A-TRACK" }; to = track("A-TRACK", { x: o.g6[1] }); }
    if (k === 23 && o.g23) { view = { ...track("R-LANE", { y: o.g23[0] }), name: "R-LANE" }; to = track("R-LANE", { y: o.g23[1] }); }
    out.push({ t0: T[k], t1: end(k), view, ...(to ? { to } : {}), shot: k, ...((k === 6 && o.g6) || (k === 23 && o.g23) ? { lin: true } : {}) });
  }
  return out;
}
const BEATS = shotBeats();
const resolve = (v) => (typeof v === "string" ? view(v) : { ...v, C: v.C ? [...v.C] : undefined });
export function viewAt(t, beats = BEATS) {
  let b = beats[beats.length - 1]; for (const x of beats) if (t >= x.t0 && t < x.t1) { b = x; break; }
  const A = resolve(b.view), name = typeof b.view === "string" ? b.view : b.view.name;
  if (!b.to) return { ...A, name };
  const Z = { ...A, ...(typeof b.to === "string" ? VIEWS[b.to] : b.to) }, u = b.lin ? clamp((t - b.t0) / (b.t1 - b.t0)) : ease((t - b.t0) / (b.t1 - b.t0 || 1));
  return { C: A.C.map((c, i) => lerp(c, Z.C[i], u)), yaw: lerp(A.yaw, Z.yaw, u), pitch: lerp(A.pitch, Z.pitch, u), F: lerp(A.F, Z.F, u), cx: lerp(A.cx, Z.cx, u), cy: lerp(A.cy, Z.cy, u), name };
}
export const cameraAt = (t, beats = BEATS) => camera(viewAt(t, beats));

// ---------------------------------------------------------------- light timeline (section 2 "Timeline") + the moon
export function light(T = SHOT_T, o = {}) {
  const e = T.END, s = 0.0005, f = (n) => T[1] + n / FPS;
  const pull = o.pull ?? T[29];
  return lightTimeline({
    afterglow: { keys: [[T[1], 1], [T[8] - s, 1], [T[8], 0.5], [T[17] - s, 0.5], [T[17], 0], [e, 0]] },
    // frames 0-2 on .6, 3-6 off, 7-9 on .6, 10-11 off, from frame 12 (.4 s) steady 1: a key just before each frame start, so frame n at t = T[1] + n/30 reads the new value exactly
    L1: { keys: [[f(0), 0.6], [f(3) - s, 0.6], [f(3), 0], [f(7) - s, 0], [f(7), 0.6], [f(10) - s, 0.6], [f(10), 0], [f(12) - s, 0], [f(12), 1], [e, 1]] },
    L2: { level: 1 }, L3: { level: 1 }, L4: { level: 1 }, L5: { level: 1 },
    tube: { keys: [[T[17] - s, 0], [T[17], 1], [T[25] - s, 1], [T[25], 0], [e, 0]] },
    pendant: { keys: [[T[19] - s, 0], [T[19], 1], [T[20] - s, 1], [T[20], 0], [T[25] - s, 0], [T[25], 1], [pull + 4 / FPS, 1], [pull + 10 / FPS, 0], [e, 0]] },
    moon: { keys: [[T[1], 0.5], [T[17] - s, 0.5], [T[17], 0.9], [e, 0.9]] },
  });
}
export const LIGHT = light();
// ONE shared lamp intensity for bulb + cone + ground pool of a street lamp (FIX-1 A3.1, 10 Dec 2026): the timeline level (the L1 blink) never takes a lamp below LAMP_FLOOR 0.4 of full,
// and an optional dip { t, dur, depth } (1x seconds, deterministic) multiplies it by 1 - depth * sin^2(pi * (tt - t) / dur) over [t, t + dur] (darkest at t + dur / 2; the dip may go below the floor).
// lampLevel(base, tt, dip) -> 0..1. legend-kuchi-street.mjs calls it for L1..L4 through street(c, t, { lights, dip }); a slice passes the dip as street(c, t, { ..., dip: { t: 9.15, dur: 0.25, depth: 0.85 } }).
export const LAMP_FLOOR = 0.4;
export function lampLevel(base = 1, tt = 0, dip = null) {
  let v = Math.max(LAMP_FLOOR, clamp(base));
  if (dip && tt >= dip.t && tt <= dip.t + dip.dur) v *= 1 - (dip.depth ?? 0.85) * Math.pow(Math.sin(Math.PI * (tt - dip.t) / (dip.dur || 1)), 2);
  return v;
}
export const MOON = { az: 100, el0: 14, el1: 22 };
export const moonEl = (t, T = SHOT_T) => lerp(MOON.el0, MOON.el1, clamp((t - T[1]) / (T.END - T[1])));
export function moonDir(el = MOON.el0) { const a = MOON.az * Math.PI / 180, e = el * Math.PI / 180; return [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)]; }
export function moonAt(cam, el = MOON.el0) {
  const d = moonDir(el), C = cam.C, P = [C[0] + d[0] * 1e5, C[1] + d[1] * 1e5, C[2] + d[2] * 1e5], q = cam.project(P);
  return { x: q.x, y: q.y, R: clamp(110 * cam.F / 1100, 100, 150), visible: cam.depth(P) > 0 && q.y > -200 && q.y < 1920 + 200 && q.x > -200 && q.x < 1280 };
}

// ---------------------------------------------------------------- anchors (3D points, cm) and the views table
const HOME = PLAN.HOME;
export const ANCHORS = {
  // plan points (not solved from px: these are the checks)
  lampL1: PLAN.LAMPS.L1.head, lampL2: PLAN.LAMPS.L2.head, lampL3: PLAN.LAMPS.L3.head, lampL4: PLAN.LAMPS.L4.head, lampL5: PLAN.LAMPS.L5.head,
  poolL4: [7400, -130, 0], boxTop: [7950, -300, 215], boxBase: [7950, -300, 0], boxDoorBase: [7950, -255, 0], boxDoorTop: [7950, -255, 215],
  doorBase: [7600, 4400, 0], doorTop: [7600, 4400, HOME.doorH], doorMid: [7600, 4400, 90], frontL: [7450, 4400, 0], frontR: [7750, 4400, 0], frontTop: [7600, 4400, HOME.doorH],
  sill: [7600, 4400, 0], gap: [7600, 4400, 1.25], paperTop: [7600, 4400, 172], paperBot: [7600, 4400, 25], pendant: HOME.pendant, phone: [7790, 4680, 100], mirror: [-150, -260, 250],
  // people, solved from the design px of section 3 (each name = the shot's first number)
  girl1Feet: [S.girl1[0], S.girl1[1], 0], girl1Head: [S.girl1[0], S.girl1[1], 125], she1Feet: [S.she1[0], S.she1[1], 0], mask1: [-10, -20, 105], mask2: [-30, -20, 105], face3: [20, -20, 100],
  girl5Feet: [S.girl5[0], S.girl5[1], 0], girl5Head: [S.girl5[0], S.girl5[1], 125], she5Feet: [S.she5[0], S.she5[1], 0],
  girl6Feet: [G_TRACK, S.girl6y, 0], girl6Head: [G_TRACK, S.girl6y, 125], girl7Head: [5000, -10, 112], she7Mask: [7400, -60, 190],
  mask8: [5025, -20, 108], face8: [5050, -20, 106], girl9Feet: [S.girl9[0], S.girl9[1], 0], girl9Head: [S.girl9[0], S.girl9[1], 125], she10Head: [5000, -47, 199], she10Hip: [5000, -47, 100],
  mouth12: [5059.5, 4.5, 106], girl16Feet: [S.girl16[0], S.girl16[1], 0], she16Feet: [S.she16[0], S.she16[1], 0], she16Head: [S.she16[0], S.she16[1], 199],
  girlBoxHead: [7950, -310, 112], she17Feet: [S.she17[0], S.she17[1], 0], she17Head: [S.she17[0], S.she17[1], 199], faceBox: [7950, -300, 115], grin20: [7903, -320, 150],
  she22Feet: [S.she22[0], S.she22[1], 0], she22Head: [S.she22[0], S.she22[1], 139], girl22Feet: [S.girl22[0], S.girl22[1], 0], girl22Head: [S.girl22[0], S.girl22[1], 125], palm: [7450, 40, 2],
  girl24Feet: [S.girl24[0], S.girl24[1], 0], girl24Head: [S.girl24[0], S.girl24[1], 125], girl26Feet: [S.girl26[0], S.girl26[1], 0], girl26Head: [S.girl26[0], S.girl26[1], 125],
  girlDoorHead: [7600, 4408, 110],
};
export const VIEW_ANCHORS = {
  "A-SIDE": ["girl1Feet", "girl1Head", "she1Feet", "mask1", "lampL1"], "A-MASK": ["mask2"], "A-GIRL": ["face3"], "A-RUN": ["girl5Feet", "girl5Head", "she5Feet"], "A-TRACK": ["girl6Feet", "girl6Head"],
  "A-BACK": ["girl7Head", "she7Mask", "lampL4", "poolL4"], "A-FRONT": ["mask8", "face8"], "A-WALL": ["girl9Feet", "girl9Head"], "A-TALL": ["she10Head", "she10Hip", "lampL3"], "A-UNMASK": ["she10Head"],
  "A-BLADES": ["mouth12"], "A-TWO": ["mask8", "face8"], "A-SHADOW": ["girl16Feet", "she16Feet", "she16Head"], "P-OUT": ["boxBase", "boxTop", "girlBoxHead", "she17Feet", "she17Head"],
  "P-CLOSE": ["faceBox"], "P-GLASS": ["grin20"], "P-THROW": ["boxDoorBase", "boxDoorTop"], "C-KNEEL": ["she22Feet", "she22Head", "boxTop", "girl22Feet", "girl22Head"], "C-HANDS": ["palm"],
  "R-LANE": ["girl24Feet", "girl24Head", "doorBase", "doorTop", "lampL5"], "H-OUT": ["frontL", "frontR", "doorBase", "doorTop", "lampL5"], "H-DOOR": ["frontL", "frontR", "doorTop", "sill", "girl26Feet", "girl26Head"],
  "H-WIDE": ["pendant", "doorBase"], "H-GAP": ["gap"], "H-SHADOW": ["paperTop", "paperBot", "girlDoorHead"], "H-PHONE": ["phone"], "H-GIRL": [], "H-GRAN": [],
};
export function anchor(v, name) { const cam = camera(typeof v === "string" ? view(v) : v), q = cam.project(ANCHORS[name]); return { x: Math.round(q.x), y: Math.round(q.y), s: +q.s.toFixed(2) }; }
export function viewTable(names = Object.keys(VIEWS)) {
  return names.map((nm) => {
    const v = view(nm), cam = camera(v), cells = [];
    for (const k of VIEW_ANCHORS[nm] || []) { const P = ANCHORS[k]; if (cam.depth(P) < 20) continue; const q = cam.project(P); cells.push([k, Math.round(q.x), Math.round(q.y), +q.s.toFixed(1)]); }
    const m = moonAt(cam, MOON.el0);
    return { view: nm, C: v.C, yaw: +v.yaw.toFixed(1), pitch: +v.pitch.toFixed(1), F: v.F, cy: v.cy, placeholder: PLACEHOLDER_VIEWS.includes(nm), anchors: cells, moon: m.visible ? { x: Math.round(m.x), y: Math.round(m.y), R: Math.round(m.R) } : null,
      line: `${nm.padEnd(10)} C[${v.C.map((c) => Math.round(c))}] yaw ${+v.yaw.toFixed(1)} pit ${+v.pitch.toFixed(1)} F ${v.F} cy ${v.cy} | ` + cells.map((c) => `${c[0]} ${c[1]},${c[2]} k${c[3]}`).join(" | ") + (m.visible ? ` | moon ${Math.round(m.x)},${Math.round(m.y)} R${Math.round(m.R)}` : "") };
  });
}
