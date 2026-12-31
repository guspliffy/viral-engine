// Hoichi: THE TEMPLE PORCH, its garden and its gate, in four lights (warm evening, moon night, white morning, night rain). A5 (Opus 5.6), 23 Dec 2026. Numbers of the people = legend-ho-plan.mjs, colours = legend-ho-look.mjs, marks and props = legend-ho-temple-kit.mjs.
// ============================== USAGE ==============================
//   import * as PO from "./legend-ho-porch.mjs";     per frame: HO.resetIds(); HO.mood("night") FIRST; const P = PO.porch("SEEN", t, {});
//   views (key of HP.VIEWS + framing): SEEN EMPTY FACE BESIDE EVE.A EVE.B FAR LOOM.A LOOM.B LIPS LUTE | PAINT PAINT.B TICKLE.A TICKLE.B CALLED.B SIDE.B MORN.A MORN.A2 MORN.B MORN.B2 POUR.A POUR.B BEG.A BEG.B TAKEN | SIDE.A (the porch from the gate, a small lit stage) | BOY.A BOY.B CALLED.A CALLED.A2 (the gate close)
//          an unknown framing falls back: "BOY.A2" -> "BOY.A", "BESIDE.A" -> "BESIDE".       (BOY's framings "side" and "lips" = views SIDE.A and LIPS)
//   draw order:  P.back -> whoever stands OUTSIDE the door frame (the samurai in EVE.A, LOOM.A, FAR; the one who walks out through the gate in BOY.B) -> P.mid -> everybody else -> P.front -> P.air -> HO.grade() HO.vignette() HO.grain()
//      back  sky, garden, boards, water, small things.   mid  the door frame + the beam that cuts the helmet (EVE.A, LOOM.A), the passing fog bank; "" elsewhere.   front  what stands nearer than the people: the lamp, drips.   air  light only (screen / multiply).
//   P.at(name) -> [x, y]: lamp (the wick) lute (its place) gate (middle of the opening) gateFoot moon lantern pond beam (underside) eave edge (front edge of the boards) sandals bowl top bell persimmons floor.       P.light = [{ kind: "moon" | "lamp" | "day", x, y, r, k, col }]
//   o: gate 0..1 open (default 1 night / eve, 0 morn, rain; CALLED.B: give 0)     lampOn 0..1     lean -1..1 of the flame (23: toward the gate = 0.7)     moonlight 0..1
//      rain 0..1 (default 1 in the mood "rain"): rain in the garden, ropes of water off the roof edge, rings on the edge of the boards
//      water { u 0..1, stop: [x, y] }   black water runs over the boards toward us, stops at the point and piles up there (24; LOOM.B has it standing by default)
//      drips [[x, y], ...]  points that drip (hem, glove, helmet), floor: y where they land       footprints 0..1  wet iron-shoe prints on the boards, from the garden toward him
//      fireflies 0..1 (default 1 in the evening), outAt: [t0, t1]  they go out one by one between these two moments, pass: { x, y, u 0..1 }  one more flies past BEHIND this point (18: through his glass chest)
//      bank 0..1   a thick bank of fog slides past the gate; at 0.5 it hides it (23: put the samurai in from 0.5 on)      fog 0..1 low mist in the garden        drop 0..1  LUTE: a drop creeps toward the lute      props: false = no small things
//   underWater(svg, t, { roll = 0, edge = 1, swim = 1 }) -> svg     what the samurai sees (3): the picture swims, wet dark edge, a faint net of light. Give it everything of the frame that he sees; the ears go in there too. Uses one displacement filter: for shot 3 only.
// Push and drift: HP.cam() round place and people together; every view is drawn 60 px over the edges. Deterministic: (t, o) only. 25-190 KB a view.
import * as HO from "./legend-ho-look.mjs";
import * as HP from "./legend-ho-plan.mjs";
import * as K from "./legend-ho-temple-kit.mjs";
import { rain as RAIN, drips as DRIPS } from "./folklore/elements/weather.mjs";
import { rings } from "./folklore/elements/water.mjs";
import { flame, flicker } from "./folklore/elements/fire.mjs";
const { M, E, hash, mix, clamp, lerp } = HO, { R, r1, r2, j, TAU, sm, F, S, FS, clipG, poly, rect, sp, blob, glow, wash, grain, timber, boards, shoji, tileRoof, clump, bush, treeline, pine, lantern, rock, reeds, pond, stepStone, tufts, PROPS, dots } = K;
// ---- LAYOUT. One world in metres: boards at Y 0, garden ground at Y -0.6; every view = horizon vy, camera height h over the boards.
// OUT  : fy front edge of the boards on screen, post [inner left, inner right], pw post width, beam [top, bottom], gate [x, base y, px per m], moon [x, y, r] (the sun in the evening), lan [x, base], reeds [x, base, size], lamp [x, y, s]
// SIDE : vx, f (px), end (depth of the last board, m), wall / edge (m left / right of the camera), ceil
const NIGHTM = [771, 888, 64], SD = { kind: "SIDE", wall: 0.62 };
export const LAY = {
  SEEN: { kind: "OUT", vy: 1046, h: 0.633, fy: 1522, post: [121, 957], pw: 54, beam: [76, 160], gate: [748, 1196, 45], moon: NIGHTM, lan: [857, 1402], reeds: [215, 1400, 1], lamp: [339, 1764, 1], things: { sandals: [196, 1606, 0.8], bowl: [150, 1748, 1], top: [985, 1640, 0.9], bell: [270, 168, 1], persimmons: [1034, 170, 0.9] } },
  FACE: { kind: "OUT", vy: 1010, h: 0.66, fy: 2300, post: [-90, 1012], pw: 90, beam: [40, 150], gate: [965, 1285, 92], moon: [868, 560, 92], lan: [925, 1640], reeds: [70, 1660, 1.5], things: { bell: [180, 160, 1.4] } },
  EMPTY: { like: "SEEN" },
  BESIDE: { kind: "OUT", vy: 1040, h: 0.66, fy: 2100, post: [30, 1120], pw: 84, beam: [30, 130], gate: [560, 1290, 110], moon: [235, 500, 84], lan: [950, 1600], reeds: [90, 1640, 1.4], things: { bell: [500, 140, 1.3] } },
  "EVE.A": { kind: "OUT", vy: 1040, h: 0.68, fy: 1470, post: [96, 992], pw: 58, beam: [150, 318], beamFront: true, gate: [212, 1214, 78], moon: [262, 822, 84], lan: [905, 1372], reeds: [150, 1400, 0.8], lamp: [150, 1800, 0.9], things: { sandals: [180, 1560, 0.8], bowl: [905, 1770, 1.1], top: [270, 1690, 0.9], bell: [190, 322, 1], persimmons: [905, 322, 0.9] } },
  "EVE.B": { kind: "OUT", vy: 1010, h: 0.68, fy: 1700, post: [-40, 1040], pw: 80, beam: [60, 170], gate: [690, 1270, 120], moon: [172, 716, 110], lan: [930, 1520], reeds: [80, 1560, 1.2], things: { bell: [640, 180, 1.3], persimmons: [90, 180, 1.2], sandals: [140, 1800, 1.1] } },
  FAR: { kind: "OUT", vy: 1000, h: 0.62, fy: 1690, post: [-60, 1016], pw: 74, beam: [50, 160], gate: [790, 1262, 200], moon: [520, 380, 78], lan: [1000, 1480], reeds: [590, 1500, 0.9], lamp: [880, 1800, 1.1], things: { bell: [250, 170, 1.3], sandals: [650, 1770, 1] } },
  "LOOM.A": { kind: "OUT", vy: 1290, h: 0.587, fy: 1478, post: [70, 985], pw: 70, beam: [110, 330], beamFront: true, gate: [190, 1352, 74], moon: [180, 860, 74], lan: [900, 1445], reeds: [215, 1462, 0.9], lamp: [850, 1810, 1], things: { bell: [250, 334, 1.1], persimmons: [900, 334, 1], bowl: [150, 1800, 1] } },
  "LOOM.B": { kind: "BOARDS" },
  LIPS: { kind: "OUT", vy: 1000, h: 0.66, fy: 2500, post: [-200, 1300], pw: 100, beam: [-160, -60], gate: [-300, 1400, 200], moon: [930, 420, 120], lan: [1000, 1800], reeds: [120, 1800, 2] },
  PAINT: { ...SD, vx: 500, vy: 760, h: 0.767, f: 2000, end: 6.2, edge: 0.95, gate: [815, 950, 98], moon: [622, 672, 84], lan: [893, 1085], reeds: [1040, 1170, 0.9] },
  "PAINT.B": { ...SD, vx: 480, vy: 640, h: 0.77, f: 3000, end: 6.4, edge: 0.75, gate: [905, 930, 140], moon: [640, 470, 120], lan: [960, 1180], reeds: [770, 1130, 0.9] },
  "TICKLE.A": { ...SD, vx: 520, vy: 700, h: 0.8, f: 2600, end: 6.6, edge: 0.7, gate: [905, 992, 180], moon: [640, 470, 88], lan: [1060, 1230], reeds: [780, 1100, 0.7] },
  "TICKLE.B": { ...SD, vx: 520, vy: 700, h: 0.776, f: 3000, end: 6.6, edge: 0.7, gate: [830, 1010, 165], moon: [700, 420, 104], lan: [1010, 1300], reeds: [1050, 1300, 1.1] },
  "CALLED.B": { ...SD, vx: 470, vy: 860, h: 0.84, f: 1800, end: 6.4, edge: 1.0, pine: 385, gate: [800, 1048, 118], moon: [860, 510, 66], lan: [925, 1190], reeds: [1050, 1240, 0.9], lamp: [270, 1690, 0.9] },
  "SIDE.B": { ...SD, vx: 400, vy: 900, h: 0.888, f: 1900, end: 5.6, edge: 1.0, gate: [890, 1090, 112], moon: [935, 470, 78], lan: [985, 1290], reeds: [1060, 1330, 1], lamp: [130, 1790, 1] },
  "MORN.A": { ...SD, vx: 520, vy: 760, h: 0.777, f: 2000, end: 6.2, edge: 0.95, gate: [795, 950, 105], moon: [870, 440, 80], lan: [935, 1120], reeds: [1040, 1160, 0.9] },
  "MORN.A2": { ...SD, vx: 520, vy: 720, h: 0.77, f: 2700, end: 6.4, edge: 0.8, gate: [865, 985, 140], moon: [880, 390, 96], lan: [985, 1230], reeds: [1050, 1260, 1.1] },
  "MORN.B": { ...SD, vx: 520, vy: 760, h: 0.756, f: 3000, end: 6.4, edge: 0.75, gate: [900, 1030, 165], moon: [880, 400, 100], lan: [1010, 1370], reeds: [1060, 1340, 1.2] },
  "MORN.B2": { like: "MORN.B" },
  "POUR.A": { ...SD, vx: 480, vy: 760, h: 0.793, f: 2000, end: 6.2, edge: 0.95, gate: [690, 948, 100], moon: [880, 450, 74], lan: [905, 1110], reeds: [1040, 1160, 0.9], lamp: [190, 1660, 0.9] },
  "POUR.B": { ...SD, vx: 480, vy: 740, h: 0.78, f: 2800, end: 6.4, edge: 0.75, gate: [850, 1000, 155], moon: [880, 400, 96], lan: [1000, 1290], reeds: [1060, 1320, 1.2], lamp: [120, 1760, 1] },
  "BEG.A": { ...SD, vx: 430, vy: 820, h: 1.44, f: 2000, end: 6.2, edge: 0.95, ceil: 2.95, gate: [800, 1100, 120], moon: [900, 500, 74], lan: [935, 1330], reeds: [1040, 1400, 1], lamp: [120, 1690, 1] },
  "BEG.B": { ...SD, vx: 430, vy: 800, h: 1.437, f: 2600, end: 6.4, edge: 0.85, ceil: 2.95, gate: [860, 1130, 145], moon: [900, 450, 90], lan: [985, 1480], reeds: [1060, 1540, 1.2], lamp: [110, 1790, 1.1] },
  TAKEN: { ...SD, vx: 430, vy: 820, h: 1.49, f: 2600, end: 6.4, edge: 0.8, ceil: 2.95, gate: [740, 1160, 150], moon: [900, 480, 90], lan: [975, 1500], reeds: [1060, 1600, 1.2], lamp: [120, 1790, 1.1] },
  "SIDE.A": { kind: "STAGE", vy: 1000, m: 447, fy: 1332, lip: 1376, ground: 1600, post: [120, 420, 890], door: [440, 870], eave: 470, moon: [150, 250, 66], lan: [255, 1560], reeds: [1000, 1660, 1.1], lamp: [510, 1318, 0.55] },
  "BOY.A": { kind: "GATE", open: [205, 885, 395, 1440], vy: 960, moon: [330, 560, 84] },
  "BOY.B": { kind: "GATE", open: [420, 1050, 400, 1560], vy: 1080, moon: [540, 560, 66] },
  "CALLED.A": { kind: "GATE", open: [280, 960, 380, 1560], vy: 900, moon: [560, 600, 92] },
  "CALLED.A2": { kind: "GATE", open: [130, 1160, 210, 1800], vy: 880, moon: [330, 470, 120] },
  LUTE: { kind: "BOARDS", top: true },
};
for (const k in LAY) if (LAY[k].like) LAY[k] = { ...LAY[LAY[k].like] };
const keyOf = (v) => [v, v.replace(/\d+$/, ""), v.split(".")[0], v.split(".")[0] + ".A"].find((k) => LAY[k]);
export const layOf = (view) => { const k = keyOf(view); if (!k) throw new Error(`ho porch: no view "${view}" (have ${Object.keys(LAY).join(", ")})`); return LAY[k]; };
// SIDE camera: X metres right of the camera, Y over the boards, Z depth -> screen
export const cam3 = (L) => (X, Y, Z) => [L.vx + (L.f * X) / Z, L.vy + (L.f * (L.h - Y)) / Z];
const chan = (h, i) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16) / 255;
export const moodMix = () => ({ night: chan(M.mkA, 0), eve: chan(M.mkA, 1), morn: chan(M.mkA, 2), rain: chan(M.mkB, 0), grave: chan(M.mkB, 1), room: chan(M.mkB, 2) });
export const sceneOf = (lamps = []) => ({ dark: M.seaD, light: M.moon, mid: M.wet, lamps });
const ALL = "M-60,-60H1140V1980H-60Z";

// ================================================================ sky
const cloud = (x, y, w, h, seed) => { const n = 7, p = [[x - w / 2, y]]; for (let i = 1; i < n; i++) { const u = i / n; p.push([x + (u - 0.5) * w, y - h * Math.sin(u * Math.PI) ** 0.7 * (0.75 + 0.5 * hash(seed + i * 1.7))]); } p.push([x + w / 2, y]); let d = `M${R(p[0][0])},${R(p[0][1])}`; for (let i = 1; i < p.length; i++) { const r = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) * 0.58; d += `A${R(r)},${R(r)} 0 0 1 ${R(p[i][0])},${R(p[i][1])}`; } return d + `Q${R(x + w * 0.2)},${R(y + h * 0.28)} ${R(x)},${R(y + h * 0.1)}T${R(x - w / 2)},${R(y)}Z`; };
function sky(L, t, q, o) {
  const dk = q.night + q.rain + q.grave, y1 = L.vy + 60, top = mix(M.sky, M.seaD, 0.55 * dk), [mx, my, mr] = L.moon ?? [860, 420, 80], s = mr / 64; let g = wash([0, 0], [0, y1], [[0, top], [0.42, mix(top, M.sky, 0.85)], [0.72, mix(M.sky, M.skyLow, 0.45)], [0.95, M.skyLow]], ALL);
  if (q.night > 0.05) { let a = "", b = ""; for (let i = 0; i < 46; i++) { const x = hash(i * 3.1) * 1080, y = 40 + hash(i * 5.7) * (y1 - 320), r = 1.6 + 2 * hash(i * 9.1); if (Math.hypot(x - mx, y - my) < mr * 2.1) continue; const d = `M${R(x)},${r1(y - r * 1.7)}L${r1(x + r * 0.6)},${R(y)}L${R(x)},${r1(y + r * 1.7)}L${r1(x - r * 0.6)},${R(y)}Z`; (Math.sin(t * (0.9 + hash(i)) + i) > 0.1 ? (a += d) : (b += d)); } g += F(a, M.star, 0.95 * q.night) + F(b, M.star, 0.5 * q.night); }
  // the moon at night, the low sun in the evening, only a white patch in the morning
  g += glow(mx, my, mr * (4.6 + 3 * q.eve + 2 * q.morn), M.moon, 0.5 * q.night + 0.8 * q.eve + 0.6 * q.morn + 0.3 * q.rain + 0.4 * q.grave) + glow(mx, my, mr * 1.9, M.moon, 0.5 * (1 - q.morn));
  const disc = blob(mx, my, mr, mr, 4, 14, 0.012); g += F(disc, M.moon, 1 - 0.55 * q.rain - 0.3 * q.morn) + clipG(disc, (q.eve + q.morn < 0.5 ? F(blob(mx - mr * 0.35, my - mr * 0.3, mr * 0.28, mr * 0.2, 2) + blob(mx + mr * 0.3, my + mr * 0.15, mr * 0.33, mr * 0.24, 7) + blob(mx - mr * 0.15, my + mr * 0.5, mr * 0.2, mr * 0.14, 9) + blob(mx + mr * 0.25, my - mr * 0.5, mr * 0.12, mr * 0.1, 5), M.moonD, 0.75) : "") + F(`M${R(mx - mr * 1.1)},${R(my + mr * 0.5)}Q${R(mx)},${R(my + mr * 1.1)} ${R(mx + mr * 1.1)},${R(my + mr * 0.2)}V${R(my + mr * 1.2)}H${R(mx - mr * 1.1)}Z`, M.moonD, 0.45));
  const cl = [[mx - 250 * s, my + 92 * s, 330 * s, 34 * s, 3], [mx + 210 * s, my - 100 * s, 300 * s, 32 * s, 8], [mx - 420 * s, my - 210 * s, 380 * s, 44 * s, 13], [mx + 120 * s, my + 60 * s, 240 * s, 20 * s, 21]]; let c0 = "", c1 = "";
  cl.forEach(([x, y, w, h, sd], i) => { const X = x + 9 * t * (i % 2 ? 0.6 : 1) - 30; c0 += cloud(X, y, w, h, sd); c1 += cloud(X + w * 0.06, y - h * 0.12, w * 0.62, h * 0.5, sd + 2); });
  if (q.rain > 0.02) for (let i = 0; i < 4; i++) g += F(cloud(lerp(-60, 1140, (i + 0.5) / 4) + 8 * t, my - 40 + 130 * j(i * 3.3), 620, 110, i + 30), i % 2 ? M.cloud : mix(M.cloud, M.skyLow, 0.35), 0.62 * q.rain);
  return g + F(c0, M.cloud, 0.75 - 0.2 * q.rain) + F(c1, mix(M.cloud, M.skyLow, 0.55), 0.7 - 0.2 * q.rain);
}
// ================================================================ wall + gate
function wall(y, m, x0, x1, lw, seed = 3) {
  const top = y - 1.7 * m, st = Math.max(0.24 * m, 17), ch = 0.3 * m; let g = "", til = "", hi = "", stn = ""; const end = [];
  const b = rect(x0, top, x1, y); g += F(b, M.wall); let p1 = ""; for (let i = 0; i < 7; i++) p1 += blob(lerp(x0, x1, hash(seed + i * 2.2)), lerp(top, y, 0.15 + 0.8 * hash(seed + i * 4.1)), m * (0.4 + 0.7 * hash(seed + i)), m * (0.14 + 0.2 * hash(seed + i * 7)), seed + i, 8, 0.2);
  g += clipG(b, F(p1, mix(M.wall, M.wallD, 0.5), 0.6) + F(rect(x0, top, x1, top + 0.3 * m), M.wallD, 0.75) + F(rect(x0, y - 0.34 * m, x1, y), M.wallD, 0.85));
  for (let x = x0 - 5; x < x1; x += st * 2.2) stn += blob(x + st, y - 0.13 * m, st * 1.12, 0.15 * m, seed + x, 6, 0.1); g += FS(stn, M.stoneD, lw * 0.6);
  for (let i = 0; i < 3; i++) { const x = lerp(x0, x1, hash(seed + i * 8.8)); g += S(`M${R(x)},${R(top + 0.5 * m)}l${R(0.1 * m)},${R(0.2 * m)}l${R(-0.06 * m)},${R(0.16 * m)}l${R(0.12 * m)},${R(0.2 * m)}`, E.ink, lw * 0.4, 0.5); }
  g += F(rect(x0, top - ch, x1, top + 0.05 * m), M.tile); for (let x = x0; x < x1; x += st) { til += `M${R(x)},${R(top - ch)}V${R(top)}`; hi += `M${R(x - st * 0.34)},${R(top - ch * 0.9)}V${R(top)}`; end.push([x, top + 0.02 * m]); }
  return g + S(til, M.tileD, st * 0.22) + S(hi, M.stoneLit, st * 0.1, 0.45) + dots(end, M.tileD, st * 0.56, lw) + S(`M${R(x0)},${R(top - ch)}H${R(x1)}M${R(x0)},${R(top + 0.06 * m)}H${R(x1)}`, E.ink, lw) + FS(rect(x0, top - ch - 0.08 * m, x1, top - ch + 0.04 * m), M.tileD, lw * 0.7);
}
// one wing: P(u from the hinge, v from the top)
function wing(x, y, m, H, s, open, vy, lw) {
  const w = 0.95 * m, th = open * 1.86, sc = 1 + 0.3 * Math.sin(th), X = x + s * w, top = y - H * m, ex = x + (X - s * w * Math.cos(th) - x) * sc, py = (yy, u) => vy + (yy - vy) * lerp(1, sc, u), P = (u, v) => { const yy = lerp(top + 0.02 * m, y - 0.03 * m, v); return [lerp(X, ex, u), py(yy, u)]; }, Q = (a, b, c, d) => poly([P(a, b), P(c, b), P(c, d), P(a, d)]), out = Q(0, 0, 1, 1), n = 5; if (Math.abs(ex - X) < 3) return "";
  let g = F(out, mix(M.wood, M.woodD, 0.3 + 0.25 * open)), ln = ""; const nl = []; for (let i = 0; i < n; i++) { if (hash(i * 3 + s) > 0.5) g += F(Q(i / n, 0, (i + 1) / n, 1), hash(i * 5 + s) > 0.5 ? M.woodD : M.wood, 0.4); if (i) ln += poly([P(i / n, 0), P(i / n, 1)], ""); }
  g += grain(P, 0.03, 0.97, 0.02, 0.98, 11 + s, m > 220 ? 13 : 5, M.woodD, Math.max(1.4, lw * 0.4), 0.8) + F(Q(0, 0.9, 1, 1), M.moss, 0.35) + S(ln, E.ink, lw * 0.55);
  for (const v of [0.14, 0.5, 0.84]) { g += FS(Q(0, v - 0.035, 1, v + 0.035), M.beam, lw * 0.7); for (let i = 0; i < n; i++) { const c = P((i + 0.5) / n, v), r = Math.max(2, 0.045 * m) * (0.35 + 0.65 * Math.abs((ex - X) / w)); nl.push(c); } }
  const c = P(0.86, 0.56), rr = 0.09 * m; return clipG(out, g) + dots(nl, M.tileD, 0.085 * m * (0.4 + 0.6 * Math.abs((ex - X) / w)), lw * 0.8) + S(blob(c[0], c[1] + rr, rr * 0.7, rr, 3, 8, 0.03), E.ink, lw * 1.3) + S(blob(c[0], c[1] + rr, rr * 0.7, rr, 3, 8, 0.03), M.rust, lw * 0.6) + S(out, E.ink, lw);
}
export function gateAt(x, y, m, { open = 1, H = 2.7, vy = y - 1.5 * m, lw = 4, t = 0, q = moodMix(), bare = false, seed = 5 } = {}) {
  const w = 0.95 * m, top = y - H * m, pw = 0.2 * m, hole = rect(x - w, top, x + w, y); let g = "";
  if (!bare) { const hy = y - 1.05 * m, lt = 0.75 * q.night + 0.9 * q.eve + q.morn + 0.45 * q.rain; let ln = wash([0, top], [0, y], [[0, M.sky], [0.55, mix(M.sky, M.skyLow, 0.7)], [0.72, mix(M.skyLow, M.moon, 0.55 * lt)], [1, mix(M.path, M.moon, 0.25 * lt)]], hole);
    ln += F(clump(x - w * 0.95, hy, w * 0.7, 0.8 * m, 3, 9) + clump(x + w * 1.0, hy, w * 0.66, 0.95 * m, 6, 9), mix(M.tree, M.skyLow, 0.35)) + F(`M${R(x - w * 0.12)},${R(hy + 0.12 * m)}H${R(x + w * 0.1)}Q${R(x + w * 0.2)},${R(y - 0.4 * m)} ${R(x + w * 0.9)},${R(y)}H${R(x - w * 0.9)}Q${R(x - w * 0.3)},${R(y - 0.5 * m)} ${R(x - w * 0.12)},${R(hy + 0.12 * m)}Z`, mix(M.path, M.moon, 0.5 * lt)) + F(blob(x + 0.12 * w * Math.sin(t * 0.4), hy + 0.12 * m, w * 0.95, 0.12 * m, 5, 9, 0.1), mix(M.skyLow, M.moon, 0.6), 0.6) + F(blob(x - 0.15 * w * Math.sin(t * 0.33), y - 0.55 * m, w * 0.75, 0.07 * m, 8, 9, 0.12), M.moon, 0.28); g += clipG(hole, ln); }
  g += FS(poly([[x - w - pw * 1.3, y], [x + w + pw * 1.3, y], [x + w + pw * 1.6, y + 0.14 * m], [x - w - pw * 1.6, y + 0.14 * m]]), mix(M.stone, M.stoneLit, 0.3), lw);
  g += wing(x, y, m, H, -1, open, vy, lw) + wing(x, y, m, H, 1, open, vy, lw);
  for (const s of [-1, 1]) { const a = s < 0 ? x - w - pw : x + w; g += timber(a, top - 0.35 * m, a + pw, y + 0.04 * m, { seed: seed + s, lit: x > 540 ? "l" : "r", lw, n: 5 }) + FS(rect(a - 0.03 * m, y - 0.14 * m, a + pw + 0.03 * m, y + 0.09 * m), M.stoneD, lw * 0.7); }
  g += F(rect(x - w * 1.1, top - 0.32 * m, x + w * 1.1, top), M.beamD) + timber(x - w - pw * 2, top - 0.02 * m, x + w + pw * 2, top + 0.17 * m, { seed: seed + 5, dir: "h", lit: "b", lw, n: 4 }) + timber(x - w - pw * 1.5, top - 0.36 * m, x + w + pw * 1.5, top - 0.22 * m, { seed: seed + 7, dir: "h", lit: "b", lw: lw * 0.8, n: 3 });
  return g + tileRoof(x - 1.62 * m, x + 1.62 * m, top - 0.92 * m, top - 0.32 * m, m, { lw, seed });
}
// the open air of a view (between the posts / beyond the roof edge): rain falls only here
function open(L) { if (L.kind === "OUT") return rect(Math.max(-60, L.post[0]), L.beam[1] + 20, Math.min(1140, L.post[1]), L.fy); const c = cam3(L), e = L.end, C = L.ceil ?? 2.6, X1 = L.edge + 0.5, cl = (p) => [clamp(p[0], -60, 1500), clamp(p[1], -400, 2600)]; return poly([c(-L.wall, 0, e), c(-L.wall, C - 0.1, e + 0.25), c(X1, C - 0.42, e + 0.25), cl(c(X1, C - 0.42, 1.6)), [1500, 2600], cl(c(L.edge, 0, 1.6)), c(L.edge, 0, e)]); }
// ================================================================ the garden: from the sky down to the boards
function garden(L, t, q, o, rec) {
  const [gx, gy, gm] = L.gate, lit = (L.moon?.[0] ?? 540) > 540 ? 1 : -1, side = L.kind === "SIDE", y1 = side ? 1980 : Math.min(1980, L.fy + 20), s = side ? L.f / 2000 : ((L.fy - L.vy) / 476) ** 0.7, lw = 4 * Math.min(1.5, s), gh = Math.max(1, (side ? 420 : L.fy - gy)); let g = sky(L, t, q, o);
  g += treeline(gy, 205 * s + gm * 0.6, 7, mix(M.tree, M.skyLow, 0.42), mix(M.treeLit, M.skyLow, 0.35), { step: 150 * s }) + treeline(gy, 130 * s + gm * 0.85, 19, mix(M.tree, M.treeD, 0.5), M.treeLit, { step: 105 * s, lw: lw * 0.7 });
  g += wash([0, gy - 260 * s], [0, gy], [[0, M.skyLow, 0], [1, M.skyLow, 0.35]], rect(-60, gy - 260 * s, 1140, gy));
  g += wall(gy, gm, -70, gx - 1.1 * gm, lw * 0.75, 3) + wall(gy, gm, gx + 1.1 * gm, 1150, lw * 0.75, 9);
  // ground
  g += F(rect(-60, gy, 1140, y1), M.grass) + F(sp([[-60, gy - 2], [300, gy + gh * 0.05], [700, gy - 2], [1140, gy + gh * 0.07], [1140, gy + gh * 0.3], [820, gy + gh * 0.2], [420, gy + gh * 0.32], [-60, gy + gh * 0.18]], true), M.grassD, 0.8);
  const px = side ? L.vx + (L.f * (L.edge + 0.5)) / 3.4 : 700, pd = [[gx - gm * 0.8, gy + 2], [gx + gm * 0.8, gy + 2], [lerp(gx, px, 0.45) + gm * 1.1, gy + gh * 0.3], [px + 130 * s, gy + gh * 0.66], [px + 210 * s, gy + gh * 1.1], [px - 170 * s, gy + gh * 1.1], [px - 60 * s, gy + gh * 0.62], [lerp(gx, px, 0.4) - gm, gy + gh * 0.28]];
  const pdD = sp(pd, true, 0.8); g += F(pdD, M.path, 0.9) + clipG(pdD, F(sp([[gx - gm, gy], [gx, gy + gh * 0.1], [lerp(gx, px, 0.5) - gm * 0.4, gy + gh * 0.4], [px - 90 * s, gy + gh * 1.2], [px - 240 * s, gy + gh * 1.1]], true), M.pathD, 0.55)) + S(pdD, M.grassD, lw, 0.9);
  // where the moon or the sun lies on the grass
  if (L.moon) g += glow(L.moon[0], gy + gh * 0.42, 330 * s, mix(M.moon, M.grassLit, 0.4), 0.34 * q.night + 0.5 * q.eve + 0.2 * q.rain, 0.3);
  g += gateAt(gx, gy, gm, { open: o.gate, lw: lw * 0.8, t, q });
  g += tufts(-40, 1120, gy + gh * 0.12, gy + gh * 0.9, 34, 5, s) + tufts(-40, 1120, gy + gh * 0.1, gy + gh * 0.8, 16, 77, s * 0.9, M.grassD, 0.9);
  const ok = (x, w) => Math.abs(x - gx) > gm * 0.95 + w * 0.42, B = (x, v, w, h, sd, op = {}) => (ok(x, w * s) || v > 0.45 ? bush(x, gy + gh * v, w * s, h * s, sd, { side: lit * (x > (L.moon?.[0] ?? 540) ? -1 : 1), lw, ...op }) : "");
  const mL = (y) => ((y - L.vy) / (L.h + 0.6)) * 0.955;
  if (!side) {
    g += B(-10, 0.15, 400, 330, 3, { n: 13, leaves: 12 }) + B(218, 0.13, 270, 150, 11) + B(410, 0.09, 210, 96, 17, { leaves: 8 }) + B(1060, 0.18, 390, 350, 23, { n: 13, leaves: 12 }) + B(880, 0.12, 250, 170, 31) + B(565, 0.06, 190, 70, 41, { leaves: 6 });
    const pc = L.pond ?? [L.reeds[0] + 150 * s, lerp(L.vy, L.fy, 0.835), 330 * s, 47 * s]; rec.pond = [pc[0], pc[1]]; const mr = clamp(L.moon?.[0] ?? 540, pc[0] - pc[2] * 0.6, pc[0] + pc[2] * 0.72);
    g += pond(pc[0], pc[1], pc[2], pc[3], t, { seed: 4, lw, moonX: q.morn > 0.5 ? null : mr, moonA: 0.85 - 0.4 * q.rain });
    if (o.rain > 0.02) g += rings(t, Array.from({ length: 9 }, (_, i) => ({ x: pc[0] + pc[2] * 0.8 * j(i * 3.3), y: pc[1] + pc[3] * 0.7 * j(i * 7.1), t0: -hash(i) * 2, every: 0.7 + 0.5 * hash(i * 2), k: 0.35 })), { scene: sceneOf() });
    g += rock(pc[0] - pc[2] * 0.72, pc[1] - pc[3] * 0.35, 210 * s, 84 * s, 5, { lw, side: lit }) + rock(pc[0] - pc[2] * 0.3, pc[1] - pc[3] * 0.72, 110 * s, 46 * s, 9, { lw, side: lit }) + reeds(L.reeds[0], L.reeds[1], L.reeds[2] * 0.95, t, 3, { lw: lw * 0.8 }) + rock(pc[0] - pc[2] * 0.68, pc[1] + pc[3] * 1.28, 230 * s, 66 * s, 14, { lw, side: lit });
    g += B(1010, 0.62, 320, 205, 53, { leaves: 14 }) + flowers(1010, gy + gh * 0.62, 320 * s, 205 * s, 5) + (L.lan ? lantern(L.lan[0], L.lan[1], mL(L.lan[1]), { lw: lw * 1.1, side: lit, lit: 0.9 * q.eve }) : "") + B(1100, 0.86, 250, 120, 61);
    for (const [x, v, w] of [[812, 0.62, 74], [742, 0.76, 104], [900, 0.86, 128], [640, 0.94, 150]]) g += stepStone(x, gy + gh * v, w * s, w * 0.27 * s, x, lw * 0.9);
  } else {
    const c = cam3(L), ex = (y) => L.vx + ((L.edge + 0.45) * (y - L.vy)) / (L.h + 0.6);
    g += B(1110, 0.2, 300, 250, 23) + B(gx + gm * 1.9, 0.08, 200, 120, 31) + B(gx - gm * 2.0, 0.06, 260, 130, 3) + B(L.vx - 40, 0.07, 280, 170, 11) + (q.night + q.rain + q.morn + q.eve > 0 ? pine(L.pine ?? gx + (gx > 780 ? -2.35 : 2.35) * gm, gy + gh * 0.1, 330 * s, 4, t, { lw, side: lit }) : "");
    const py = lerp(gy, L.lan[1], 0.55); rec.pond = [ex(py) + 160 * s, py]; g += pond(ex(py) + 190 * s, py, 190 * s, 24 * s, t, { seed: 4, lw, moonX: q.morn > 0.5 ? null : ex(py) + 150 * s, moonA: 0.8 - 0.4 * q.rain }) + rock(ex(py) + 60 * s, py + 14 * s, 110 * s, 44 * s, 5, { lw, side: lit });
    g += lantern(L.lan[0], L.lan[1], mL(L.lan[1]), { lw: lw * 1.05, side: lit, lit: 0.9 * q.eve }) + reeds(L.reeds[0], L.reeds[1], L.reeds[2] * 0.95, t, 3, { lw: lw * 0.8, n: 20 }) + B(1120, 0.9, 260, 150, 53) + flowers(1120, gy + gh * 0.9, 260 * s, 150 * s, 5);
    for (let i = 0; i < 4; i++) { const Z = 5.6 - i * 0.8, p = c(L.edge + 0.52 + 0.1 * j(i * 3), -0.6, Z); g += stepStone(p[0], p[1], (L.f * 0.42) / Z, ((L.f * 0.42) / Z) * 0.32, i + 9, lw * 0.9); }
  }
  rec.gate = [gx, gy - 1.35 * gm]; rec.gateFoot = [gx, gy]; rec.moon = L.moon?.slice(0, 2); rec.lantern = L.lan;
  if (o.rain > 0.02) rec.late = (rec.late ?? "") + clipG(open(L), RAIN(t, { layer: "back", ground: [gy, Math.min(1900, y1)], power: 0.42 * o.rain, wind: -0.12, scene: sceneOf(), seed: 3 }));
  const fg = o.fog ?? 0.35 * q.night + 0.25 * q.rain + 0.3 * q.morn + 0.12 * q.eve; if (fg > 0.02) for (let i = 0; i < 4; i++) { const x = 540 + 520 * j(i * 4.4) + 60 * Math.sin(t * 0.22 + i * 2), y = gy + gh * (0.04 + 0.1 * i); g += glow(x, y, (420 + 90 * i) * s, mix(M.skyLow, M.moon, 0.5), 0.42 * fg, 0.13, { plain: true }); }
  rec.late = (rec.late ?? "") + flies(L, t, o, gy, gh);
  return g;
}
const flowers = (x, y, w, h, seed) => { let a = "", b = ""; for (let i = 0; i < 9; i++) { const an = Math.PI * (0.12 + 0.76 * hash(seed + i * 3.1)), q = 0.35 + 0.5 * hash(seed + i * 5.3), px = x - Math.cos(an) * (w / 2) * q, py = y - Math.sin(an) * h * q, r = 4 + 4 * hash(seed + i); a += blob(px, py, r * 1.2, r, seed + i, 6, 0.15); b += `M${R(px)},${R(py)}l.1,0`; } return FS(a, M.coral, 2.2) + S(b, M.ochreL, 3.4); };
// fireflies: each has its own slow loop and breath; outAt = they go out one by one; pass = one that crosses behind a point
function flies(L, t, o, gy, gh) {
  const a = o.fireflies; let g = ""; const N = 14, one = (x, y, k, r) => (k < 0.03 ? "" : glow(x, y, r * 8, E.flame, 0.5 * k, 1, { plain: true }) + glow(x, y, r * 5, E.flameCore, 0.8 * k, 1, { plain: true }) + F(blob(x, y, r, r * 0.86, 3, 7, 0.08), E.flameCore, Math.min(1, k * 1.3)));
  if (a > 0.02) for (let i = 0; i < N; i++) { const h = (k) => hash(i * 4.7 + k), x = 60 + 960 * ((i * 0.618 + 0.13) % 1) + 46 * Math.sin(t * (0.35 + 0.3 * h(1)) + h(2) * 6.3) + 14 * Math.sin(t * 1.3 + i), y = lerp(gy - 190, gy + gh * 0.75, h(3)) + 34 * Math.sin(t * (0.45 + 0.25 * h(4)) + h(5) * 6.3); let k = a * (0.35 + 0.65 * sm(0.5 + 0.75 * Math.sin(t * (1.1 + 0.8 * h(6)) + h(7) * 6.3)));
    if (o.outAt) { const te = lerp(o.outAt[0], o.outAt[1], ((i * 7) % N) / (N - 1)); k *= 1 - sm((t - te) / 0.22); if (t > te - 0.18 && t < te) k *= 1.5; } g += one(x, y, Math.min(1.2, k), 4.6 + 3.4 * h(8)); }
  if (o.pass && o.pass.u > 0 && o.pass.u < 1) { const { x, y, u, span = 460 } = o.pass; g += one(x + (u - 0.5) * span, y - 46 * Math.sin(u * Math.PI * 1.5) + 24, sm(u / 0.12) * sm((1 - u) / 0.12), 10); }
  return g;
}
// water that falls off the roof in ropes: list [x, y0, y1, w]
function ropes(t, list, p, lw = 3) {
  let a = "", b = "", c = ""; list.forEach(([x, y0, y1, w], i) => { const n = clamp(Math.round((y1 - y0) / (w * 16)), 5, 8), l = [], r = [], sw = 5 * Math.sin(t * 1.7 + i * 2.1), ph = i * 3.7; let k = 0; for (; k <= n; k++) { const u = k / n, y = lerp(y0, y1, u), f = 0.5 + 0.5 * Math.sin(y * (0.05 / Math.sqrt(w / 6)) - t * 21 + ph), ww = w * (0.28 + 0.75 * f * (0.5 + 0.5 * Math.sin(y * 0.013 - t * 7 + ph * 2))) * p * (1 - 0.35 * u), xx = x + sw * u * u + w * 0.35 * Math.sin(y * 0.03 - t * 12 + ph); l.push([xx - ww, y]); r.unshift([xx + ww, y]); }
    a += sp([...l, ...r], true, 0.8); b += sp(l.map(([q, y]) => [q + w * 0.55, y]).filter((_, z) => z % 7 < 5)); for (let z = 0; z < 4; z++) { const u = (t * 2.6 + hash(i * 5 + z)) % 1, an = -Math.PI * (0.12 + 0.76 * hash(i * 9 + z)), rr = w * 5.5 * u; c += `M${R(x + sw + Math.cos(an) * rr)},${R(y1 + Math.sin(an) * rr * 0.9 + w * 5 * u * u)}l${r1(Math.cos(an) * w * 0.9 * (1 - u) + 0.1)},${r1(Math.sin(an) * w * 0.9 * (1 - u))}`; } });
  return S(a, E.ink, lw * 0.7, 0.4 * p) + F(a, mix(E.water, M.wet, 0.35), 0.82 * p) + S(b, E.tear, lw, 0.95 * p) + S(c, E.tear, lw * 1.1, 0.8 * p);
}
// black water over the boards. y0 = where it comes from; it runs to `stop` and piles up there as at a pane
function blackWater(t, { u, stop, y0, wid = 430, lw = 5, rough = 1, flat = 2.1 }) {
  if (!(u > 0.01)) return ""; const e = 1 - (1 - clamp(u)) ** 2.2, yF = lerp(y0 + 14, stop[1], e), N = 25, fr = []; for (let i = 0; i <= N; i++) { const q = (i / N) * 2 - 1, fin = 0.8 + rough * (0.13 * Math.sin(q * 7 + 1) + 0.07 * Math.sin(q * 12 + 2.4)), env = Math.max(0, 1 - Math.abs(q) ** flat), z = Math.min(1, env * (Math.abs(q) < 0.2 ? 1.1 : fin * 1.02)); fr.push([stop[0] + q * wid * (0.75 + 0.25 * e) * (1 + 0.12 * (1 - z)), y0 + (yF - y0) * z + 2.5 * Math.sin(t * 2.4 + i)]); }
  const top = [[stop[0] + wid * 1.25, y0 - 4], [stop[0] - wid * 1.25, y0 - 4]], line = sp(fr), d = line + `L${top.map((p) => p.map(R).join()).join("L")}Z`, up = (k) => sp(fr.map(([x, y]) => [x, y - k])); let st = "", s2 = ""; for (let i = 0; i < 12; i++) { const v = hash(i * 3.1), y = lerp(y0, yF, v), x = stop[0] + wid * 0.8 * j(i * 5.7) * (1 - 0.5 * v) + 12 * Math.sin(t * 1.3 + i), w = 24 + 70 * hash(i * 7), q = `M${R(x - w)},${R(y)}Q${R(x)},${r1(y - 4 - 3 * v)} ${R(x + w)},${R(y)}Q${R(x)},${r1(y + 4)} ${R(x - w)},${R(y)}Z`; i % 3 ? (st += q) : (s2 += q); }
  return F(sp(fr.map(([x, y]) => [x + 4, y + 12])) + `L${top.map((p) => p.map(R).join()).join("L")}Z`, E.ink, 0.45) + F(d, E.deep) + clipG(d, F(st, E.deepLit, 0.5) + F(s2, M.moon, 0.32) + S(up(13), E.deepLit, 13, 0.55) + S(up(9), E.water, 4, 0.9) + S(up(22), M.moon, 2.4, 0.35)) + S(line, E.ink, lw);
}
const footprint = (x, y, s, sq, rot) => { const q = (a, b) => { const c = Math.cos(rot), z = Math.sin(rot); return [x + (a * c - b * z) * s, y + (a * z + b * c) * s * sq]; }; return [sp([[-20, -52], [0, -62], [21, -50], [24, -14], [15, 12], [-14, 12], [-23, -12]].map(([a, b]) => q(a, b)), true), sp([[-14, 24], [0, 20], [15, 24], [17, 46], [0, 58], [-16, 46]].map(([a, b]) => q(a, b)), true)]; };
const prints = (list, u) => { let d = "", h = ""; list.forEach(([x, y, s, sq, rot], i) => { if (i / list.length < u) { const f = footprint(x, y, s, sq, rot); d += f[0] + f[1]; h += `M${R(x - 9 * s)},${R(y - 40 * s * sq)}q${R(8 * s)},${R(-7 * s * sq)} ${R(17 * s)},${R(-1 * s)}`; } }); return F(d, E.deep, 0.8) + S(d, M.wet, 2.2, 0.6) + S(h, E.water, 3, 0.8); };
// ================================================================ OUT: from the room over the boards into the garden
function out(L, t, q, o, rec) {
  const [pl, pr] = L.post, pw = L.pw, [b0, b1] = L.beam, s = pw / 54, lw = 5 * Math.min(1.5, s), lit = L.moon[0] > 540 ? 1 : -1; let back = garden(L, t, q, o, rec), mid = "";
  // under the eaves: rafters, tile ends
  const eh = 58 * s, ey = b1 + eh; rec.eave = [540, ey]; let ev = F(rect(-60, b1 - 4, 1140, ey - 14 * s), M.beamD), rf = "", rl = ""; for (let i = -5; i <= 5; i++) { const x = 540 + i * 118 * s, xx = 540 + i * 118 * s * 1.17, w = 17 * s; rf += poly([[xx - w * 1.15, b1 - 6], [xx + w * 1.15, b1 - 6], [x + w, ey - 6 * s], [x - w, ey - 6 * s]]); rl += rect(x - w, ey - 14 * s, x + w, ey - 2 * s); } ev += FS(rf, M.beam, lw * 0.6) + FS(rl, M.wood, lw * 0.5) + S(`M-60,${R(ey - 15 * s)}H1140`, E.ink, lw * 0.8); const te = []; for (let x = -40; x < 1140; x += 47 * s) te.push([x, ey + 2 * s]); ev += F(rect(-60, ey - 14 * s, 1140, ey - 4 * s), M.tileD, 0) + dots(te, M.tile, 26 * s, lw * 1.1) + dots(te.map(([x, y]) => [x - 3 * s, y - 4 * s]), M.stoneLit, 7 * s) + dots(te, M.tileD, 5 * s); 
  if (o.rain > 0.02) rec.ropes = ropes(t, Array.from({ length: Math.ceil(1200 / (124 * s)) }, (_, i) => [-40 + i * 124 * s + 34 * s * j(i * 3.7), ey + 8 * s, L.fy + 8, (3.5 + 6.5 * hash(i * 5.3) ** 1.5) * s]), o.rain, lw * 0.6);
  // the boards
  const vx = 540, P = (X, y) => [vx + (X * (y - L.vy)) / L.h, y]; let fl = "";
  if (L.fy < 1960) { const wide = (620 * L.h) / (L.fy - L.vy); fl += boards(P, -wide, wide, L.fy, 1985, { bw: 0.13, seed: 3, lw, mend: [Math.floor(wide / 0.13) + (L.mend ?? 4), 0.42, 0.7], wet: 0.35 * q.rain });
    fl += wash([0, L.fy], [0, L.fy + 130], [[0, M.floorD, 0.55], [1, M.floorD, 0]], rect(-60, L.fy, 1140, L.fy + 130));
    // light from outside lies on the boards, the posts cut it
    const lx = L.moon[0], a = 0.3 * q.night + 0.5 * q.eve + 0.35 * q.morn + 0.12 * q.rain, sl = (540 - lx) * 0.5; const mp = (d, y1, k) => wash([0, L.fy], [0, y1], [[0, M.floorLit, k], [0.55, M.floorLit, k * 0.7], [1, M.floorLit, 0]], d); a > 0.02 && (fl += mp(poly([[pl + 20, L.fy], [pr - 20, L.fy], [pr + 90 + sl * 0.7, L.fy + 260], [pl - 110 + sl * 0.7, L.fy + 260]]), L.fy + 260, a * (o.moonlight ?? 1)));
    fl += timber(-70, L.fy - 11 * s, 1150, L.fy + 13 * s, { seed: 8, dir: "h", lit: "t", lw: lw * 0.8, col: M.wood, n: 3 }); }
  rec.edge = [540, L.fy];
  // door frame: paper doors, posts, beam, the room's ceiling
  const door = (x0, x1, sd, pt) => shoji((u, v) => [lerp(x0, x1, u), lerp(b1 - 4, L.fy + 8, v)], { nx: 3, ny: 7, low: 0.79, lit: 0.22 * q.night + 0.35 * q.rain + 0.3 * q.eve, seed: sd, lw, patch: pt, tone: 0.2 * q.night + 0.25 * q.rain });
  let fr = (pl - pw > -20 ? door(pl - pw - 268 * s, pl - pw + 4, 3, [2, 4]) : "") + (pr + pw < 1100 ? door(pr + pw - 4, pr + pw + 268 * s, 8, [0, 2]) : "");
  fr += (pl > -20 ? timber(pl - pw, b1 - 20, pl, L.fy + 12, { seed: 4, lit: "r", lw, ka: 0.4 }) : "") + (pr < 1100 ? timber(pr, b1 - 20, pr + pw, L.fy + 12, { seed: 9, lit: "l", lw, ka: 0.4 }) + S(blob(pr + pw * 0.45, lerp(b1, L.fy, 0.66), 9 * s, 10 * s, 3, 8), M.beamD, lw) : "");
  const jo = []; for (let i = -3; i <= 3; i++) { const x = 540 + i * 210 * s, w = 25 * s; jo.push(poly([[540 + (x - w - 540) * 1.38, b0 - 190 * s], [540 + (x + w - 540) * 1.38, b0 - 190 * s], [x + w, b0 + 4], [x - w, b0 + 4]])); }
  if (b1 > 0) fr += F(rect(-60, -60, 1140, b0 + 6), M.beamD) + S(`M-60,${R(b0 - 34 * s)}H1140M-60,${R(b0 - 92 * s)}H1140`, E.ink, lw * 0.7, 0.8) + FS(jo.join(""), M.beam, lw * 0.9) + S(jo.map((d) => d.replace(/L.*/, "")).join(""), M.woodLit, 2) + timber(-80, b0, 1160, b1, { seed: 21, dir: "h", lit: "b", lw, n: 9, ka: 0.35 }) + F(rect(-60, b1 - 9 * s, 1140, b1), M.woodLit, 0.35);
  back += ev + fl; if (L.beamFront) mid += fr; else back += fr; rec.beam = [540, b1];
  if (o.water) back += blackWater(t, { y0: L.fy + 12, ...o.water });
  if (o.footprints) { const n = 7; back += prints(Array.from({ length: n }, (_, i) => { const v = 0.08 + i * 0.1, y = lerp(L.fy, 1960, v), k = (y - L.vy) / 914; return [lerp(690, 610, i / n) + (i % 2 ? 48 : -48) * k, y, 1.15 * k, 0.42, Math.PI + 0.1]; }), o.footprints); }
  if (o.bank > 0 && o.bank < 1) mid = clipG(open(L), fogBank(L, t, o.bank)) + mid;
  return { back, mid };
}
function fogBank(L, t, u) { const [gx, gy, gm] = L.gate, w = gm * 3.2, x = gx + (0.5 - u) * w * 2.3, a = sm(u / 0.2) * sm((1 - u) / 0.2), c = mix(mix(M.skyLow, M.wet, 0.55), M.moon, 0.36); let g = ""; for (let i = 0; i < 22; i++) g += glow(x + w * (i % 2 ? 0.44 : 0.16) * j(i * 3.3) + 16 * Math.sin(t * 0.8 + i), gy - gm * (0.13 * i - 0.05), w * (0.34 + 0.2 * hash(i * 1.9)), c, 0.95 * a * (1 - 0.012 * i), 0.36 + 0.16 * hash(i * 4), { plain: true }); return g; }
// ================================================================ SIDE: along the porch: paper doors left, garden and gate right
function sideV(L, t, q, o, rec) {
  const c = cam3(L), e = L.end, C = L.ceil ?? 2.6, CE = C - 0.26, ZN = 1.05, wl = -L.wall, ed = L.edge, f = L.f, lw = 5 * Math.min(1.35, f / 2000), dk = q.night + q.rain; let back = garden(L, t, q, o, rec), QZ = (X, Y0, Y1, Z0, Z1) => poly([c(X, Y0, Z0), c(X, Y1, Z0), c(X, Y1, Z1), c(X, Y0, Z1)]), QY = (Y, X0, X1, Z0, Z1) => poly([c(X0, Y, Z0), c(X1, Y, Z0), c(X1, Y, Z1), c(X0, Y, Z1)]);
  // boards + their edge
  const y0 = c(0, 0, e)[1], P = (X, y) => [L.vx + (X * (y - L.vy)) / L.h, y]; let fl = F(poly([c(ed - 0.02, 0, e), c(ed, -0.5, e), c(ed, -0.5, ZN), c(ed, 0, ZN)]), M.beamD) + boards(P, wl, ed, y0, 1985, { bw: (ed - wl) / 9, seed: 5, lw, mend: [6, 0.3, 0.5], wet: 0.5 * q.rain }) + FS(QZ(ed, -0.07, 0.0, ZN, e), M.woodLit, lw * 0.7) + FS(poly([c(wl, 0, e), c(ed, 0, e), c(ed, -0.09, e), c(wl, -0.09, e)]), M.wood, lw * 0.7);
  const fc = poly([c(wl, 0, e), c(ed, 0, e), c(ed, 0, ZN), c(wl, 0, ZN)]), la = 0.32 * q.night + 0.62 * q.eve + 0.5 * q.morn + 0.16 * q.rain; let li = ""; for (let i = 0; i < 4; i++) { const Z = e - 0.35 - i * 1.25; li += poly([c(ed, 0, Z), c(ed, 0, Z - 0.95), c(ed - 0.95, 0, Z - 0.95 - 0.35), c(ed - 0.95, 0, Z - 0.35)]); }
  let wa = ""; if (q.morn < 0.5) for (let i = 0; i < 5; i++) { const Z = e - 0.1 - i * 0.98; wa += poly([c(wl, 0, Z), c(wl, 0, Z - 0.8), c(wl + 0.42, 0, Z - 0.9), c(wl + 0.42, 0, Z - 0.1)]); }
  fl += clipG(fc, F(li, M.floorLit, la) + F(wa, mix(M.lampWin, M.floorLit, 0.35), 0.4 * dk + 0.25 * q.eve) + F(poly([c(wl, 0, e), c(wl + 0.12, 0, e), c(wl + 0.12, 0, ZN), c(wl, 0, ZN)]), M.floorD, 0.6));
  if (q.rain > 0.02 || o.rain > 0.02) { let w = "", w2 = ""; for (let i = 0; i < 11; i++) { const Z = 1.6 + (e - 1.7) * hash(i * 3.7), p = c(ed - 0.05 - 0.22 * hash(i * 5), 0, Z), k = f / Z; w += blob(p[0], p[1], 0.17 * k, 0.035 * k, i, 9, 0.2); w2 += `M${R(p[0] - 0.1 * k)},${R(p[1] - 0.01 * k)}q${R(0.08 * k)},${R(-0.015 * k)} ${R(0.17 * k)},0`; } fl += clipG(fc, F(w, M.wetD, 0.8) + S(w2, E.water, 3, 0.7)) + rings(t, Array.from({ length: 8 }, (_, i) => { const Z = 1.7 + (e - 1.8) * hash(i * 2.9), p = c(ed - 0.04 - 0.3 * hash(i * 4.1), 0, Z); return { x: p[0], y: p[1], t0: -2 * hash(i), every: 0.5 + 0.5 * hash(i * 3), k: 0.9 / Z }; }), { scene: sceneOf() }); }
  back += fl; rec.edge = c(ed, 0, 2.6);
  // the house wall: paper doors, a rail, plaster, the corner post
  const DH = 1.86, dw = 0.98; let hw = F(QZ(wl, 0, C, ZN, e), M.wood) + F(QZ(wl, DH + 0.1, C, ZN, e), M.wall) + F(QZ(wl, C - 0.3, C, ZN, e), M.wallD, 0.8); const lit = 0.9 * q.night + 0.95 * q.rain + 0.55 * q.eve + 0.02 * q.morn; let k = 0;
  for (let Z1 = e - 0.1; Z1 > ZN + 0.3; Z1 -= dw, k++) { const Z0 = Math.max(ZN, Z1 - dw); if (c(wl, 0, Z1)[0] < -60) break; hw += shoji((u, v) => c(wl + (k % 2) * 0.02, lerp(DH, 0.05, v), lerp(Z1, Z0, u)), { nx: 3, ny: 5, low: 0.78, lit, seed: 5 + k * 3, lw, bar: 0.034, bh: 0.016, patch: k === 1 ? [1, 2] : null }); }
  hw += FS(QZ(wl, DH, DH + 0.12, ZN, e), M.beam, lw * 0.8) + FS(QZ(wl, 0, 0.06, ZN, e), M.beam, lw * 0.7); const cp = c(wl, 0, e), cw = (0.14 * f) / e; hw += timber(cp[0] - cw * 0.35, c(0, C, e)[1] - 10, cp[0] + cw * 0.65, cp[1] + 3, { seed: 4, lit: "r", lw });
  // ceiling: boards, rafters across, the eave beam on the posts, tile ends in a row
  const X1 = ed + 0.5, cy = (X) => lerp(C, CE - 0.12, clamp((X - wl) / (X1 - wl))), U = (X, Z, dy = 0) => c(X, cy(X) + dy, Z); let ce = F(poly([U(wl, ZN), U(X1, ZN), U(X1, e + 0.25), U(wl, e + 0.25)]), mix(M.beamD, M.beam, 0.25 + 0.5 * q.morn)), rf = "", ln = "", rs = ""; for (let i = 1; i < 6; i++) { const X = lerp(wl, X1, i / 6); ln += poly([U(X, ZN), U(X, e + 0.25)], ""); }
  for (let Z = e + 0.18; Z > ZN; Z -= 0.46) { rf += poly([U(wl, Z, -0.09), U(X1, Z, -0.09), U(X1, Z - 0.1, -0.09), U(wl, Z - 0.1, -0.09)]); rs += poly([U(wl, Z, -0.09), U(X1, Z, -0.09), U(X1, Z, 0), U(wl, Z, 0)]); }
  ce += S(ln, E.ink, lw * 0.5, 0.7) + FS(rs, M.beam, lw * 0.5) + FS(rf, mix(M.beam, M.wood, 0.4), lw * 0.6); const by = cy(ed) - 0.09; ce += FS(QZ(ed - 0.07, by - 0.17, by, ZN, e + 0.1), M.wood, lw * 0.8) + FS(QY(by - 0.17, ed - 0.07, ed + 0.05, ZN, e + 0.1), M.woodD, lw * 0.7);
  const fa = (dy0, dy1) => poly([U(X1, ZN, dy0), U(X1, e + 0.28, dy0), U(X1, e + 0.28, dy1), U(X1, ZN, dy1)]); ce += FS(fa(-0.1, 0.06), M.woodD, lw * 0.7) + FS(fa(0.04, 0.2), M.tileD, lw * 0.7); let te = "", th = ""; for (let Z = e + 0.2; Z > 2.2; Z -= 0.2) { const p = U(X1 + 0.02, Z, 0.07), r = (0.085 * f) / Z; if (p[0] > 1160) break; te += blob(p[0], p[1], r * 0.72, r, Z * 10, 8, 0.04); th += blob(p[0] - r * 0.2, p[1] - r * 0.25, r * 0.22, r * 0.36, 3, 6, 0.1); } ce += FS(te, M.tile, lw * 0.7) + F(th, M.stoneLit, 0.7); rec.eave = U(X1, 4);
  // far end of the roof
  ce += FS(poly([U(wl, e + 0.25, -0.12), U(X1, e + 0.25, -0.12), U(X1, e + 0.25, 0.05), U(wl, e + 0.25, 0.05)]), M.wood, lw * 0.8);
  back += hw; const post = (Z, sd) => { const p = c(ed - 0.12, 0, Z), w = (0.13 * f) / Z, y = c(0, by - 0.15, Z)[1]; return timber(p[0], y, p[0] + w, p[1] + 4, { seed: sd, lit: q.eve > 0.5 || L.moon[0] > p[0] ? "r" : "l", lw, ka: 0.45 }) + FS(rect(p[0] - w * 0.12, p[1] - w * 0.3, p[0] + w * 1.12, p[1] + w * 0.12), M.stoneD, lw * 0.7); };
  const pz = (f * ed) / (1062 - L.vx); if (o.rain > 0.02) rec.ropes = (ropes(t, Array.from({ length: 10 }, (_, i) => { const Z = e + 0.1 - i * 0.36 - 0.1 * hash(i * 3), a = U(X1 + 0.04, Z, -0.04), b = c(X1 + 0.04, -0.6, Z); return [a[0], a[1], b[1], ((0.012 + 0.018 * hash(i * 5.3)) * f) / Z]; }).filter((r) => r[0] < 1150), o.rain, lw * 0.6)) + ropes(t, Array.from({ length: 6 }, (_, i) => { const X = lerp(wl + 0.12, ed - 0.16, (i + 0.5 + 0.35 * j(i * 4.1)) / 6), a = U(X, e + 0.27, -0.1), b = c(X, 0.0, e); return [a[0], a[1], b[1], ((0.007 + 0.012 * hash(i * 6.1)) * f) / e]; }), 0.9 * o.rain, lw * 0.45); back += post(e - 0.12, 6) + ce + post(pz, 9);
  // small things
  if (o.props !== false) { const at = (X, Z) => [...c(X, 0, Z), f / Z / 420], hang = (Z) => [...c(ed - 0.02, by - 0.17, Z), f / Z / 420]; rec.sandals = at(ed - 0.3, Math.min(e - 0.7, 5.0)); rec.bowl = at(wl + 0.2, 4.3); rec.top = at(ed - 0.2, 2.75); rec.bell = hang(e - 1.1); rec.persimmons = hang(pz + 0.32);
    const [sx, sy, ss] = rec.sandals; back += `<g transform="translate(${R(sx)} ${R(sy)}) scale(1 0.42) translate(${R(-sx)} ${R(-sy)})">${PROPS.sandals(sx, sy, ss * 0.8)}</g>` + PROPS.bowl(...rec.bowl.slice(0, 2), rec.bowl[2] * 1.05) + PROPS.top(...rec.top.slice(0, 2), rec.top[2] * 0.9) + PROPS.bell(rec.bell[0], rec.bell[1], rec.bell[2] * 1.05, t) + PROPS.persimmons(rec.persimmons[0], rec.persimmons[1], rec.persimmons[2] * 0.8, t, 2, 4); }
  if (o.water) back += blackWater(t, { y0, ...o.water });
  if (o.footprints) back += prints(Array.from({ length: 8 }, (_, i) => { const Z = e - 0.5 - i * 0.42, p = c(0.25 + (i % 2 ? 0.12 : -0.12), 0, Z), k = f / Z / 500; return [p[0], p[1], k, 0.34, Math.PI]; }), o.footprints);
  return { back, mid: o.bank > 0 && o.bank < 1 ? clipG(open(L), fogBank(L, t, o.bank)) : "" };
}
// ================================================================ STAGE: the porch from the gate, small, lit, like a stage
function stage(L, t, q, o, rec) {
  const { fy, lip, ground, eave, door: [d0, d1], post } = L, lw = 4, on = o.lampOn; let g = sky(L, t, q, o);
  g += treeline(900, 560, 5, mix(M.tree, M.skyLow, 0.3), M.treeLit, { step: 170 }) + treeline(1500, 1040, 12, M.treeD, M.tree, { step: 210, x0: 1010, x1: 1240 }) + F(rect(-60, 880, 1140, 1980), M.treeD);
  // the wall of the house: paper doors, the open middle
  const top = eave + 46, dt = 640; g += F(rect(40, top, 1140, fy), M.wallD) + F(rect(40, top, 1140, dt - 26), M.wall, 0.7) + S(`M40,${dt - 60}H1140`, M.wallD, 5);
  const dr = (x0, x1, sd, pt) => shoji((u, v) => [lerp(x0, x1, u), lerp(dt, fy - 26, v)], { nx: 3, ny: 6, low: 0.8, lit: 0.55 + 0.42 * on, seed: sd, lw: lw * 0.85, patch: pt });
  g += dr(148, 296, 3, [1, 2]) + dr(290, 436, 7) + dr(874, 1010, 9) + dr(1006, 1150, 12);
  const hole = rect(d0, dt, d1, fy - 24); g += F(hole, M.beamD) + clipG(hole, wash([0, dt], [0, fy], [[0, mix(M.beamD, M.woodD, 0.5)], [0.6, mix(M.woodD, M.lampWin, 0.3 * on)], [1, mix(M.wood, M.lampWin, 0.55 * on)]], hole) + F(rect(d0 + 40, dt + 60, d1 - 40, fy - 110), M.lampWin, 0.16 * on) + S(`M${d0 + 40},${dt}V${fy - 110}M${d1 - 40},${dt}V${fy - 110}M${d0 + 40},${fy - 110}H${d1 - 40}`, E.ink, 3, 0.7) + [0, 1, 2].map((i) => { const X = d0 + 66 + i * 74, y0 = i % 2 ? 985 : 1000, d = poly([[X, y0], [X + 74, i % 2 ? 1000 : 985], [X + 74, i % 2 ? 1224 : 1212], [X, i % 2 ? 1212 : 1224]]); return FS(d, mix(M.gold, M.lampWin, 0.3 * on), 3.4) + S(`M${X + 16},1200q-4,-70 20,-130M${X + 30},1204q4,-60 -6,-112M${X + 44},1206q2,-50 16,-92`, M.weedD, 4.4) + F(blob(X + 38, 1052, 13, 7, i, 7, 0.1), M.collar); }).join("") + FS(rect(d1 - 150, 760, d1 - 80, 1000), M.paper, 3) + S(sp([[d1 - 128, 800], [d1 - 108, 850], [d1 - 124, 900], [d1 - 104, 950]]), M.beamD, 6, 0.8) + FS(rect(d1 - 158, 750, d1 - 72, 764) + rect(d1 - 158, 996, d1 - 72, 1010), M.collar, 3) + glow(L.lamp[0], L.lamp[1] - 120, 420, M.lampWin, 0.5 * on, 1.1));
  g += timber(40, dt - 26, 1140, dt + 2, { seed: 3, dir: "h", lit: "b", lw, n: 3 }) + timber(40, fy - 28, 1140, fy - 14, { seed: 5, dir: "h", lit: "t", lw: 3, n: 2 });
  // boards from the side: their top is a lit strip, then the lip, the dark below, short stone feet
  g += F(rect(20, fy - 16, 1140, fy + 4), mix(M.floorLit, M.lampWin, 0.35 * on)); let bl = ""; for (let x = 34; x < 1140; x += 38) bl += `M${x},${fy - 15}L${R(x + (x - 640) * 0.05)},${fy + 4}`; g += S(bl, E.ink, 2.2, 0.7) + F(rect(60, lip, 1140, ground - 30), E.ink) + F(rect(60, lip, 1140, ground - 30), M.beamD, 0.55);
  for (const x of [130, 415, 700, 985]) g += timber(x, lip, x + 34, ground - 26, { seed: x, lit: "l", lw: 3, n: 3 }) + rock(x + 17, ground - 14, 84, 32, x, { lw: 3 }); g += timber(16, fy + 2, 1150, lip, { seed: 7, dir: "h", lit: "t", lw, n: 4, col: M.wood });
  // roof
  g += F(rect(40, eave - 6, 1140, top + 4), M.beamD) + wash([0, eave], [0, eave + 190], [[0, E.ink, 0.6], [1, E.ink, 0]], rect(40, eave, 1140, eave + 190)); let rf = ""; for (let x = 60; x < 1140; x += 62) rf += rect(x, eave + 4, x + 20, eave + 34); g += FS(rf, M.wood, 3) + F(rect(40, top - 2, 1140, top + 2), E.ink);
  for (const x of post) g += timber(x - 15, eave + 30, x + 15, fy, { seed: x, lit: "r", lw, n: 4 }) + FS(rect(x - 19, fy - 18, x + 19, fy + 3), M.stoneD, 3);
  g += tileRoof(-20, 1260, 150, eave, 150, { inset: 0.2, seed: 4, lw, up: 0.035 }); rec.eave = [540, eave]; rec.beam = [540, dt]; rec.edge = [540, fy];
  // things
  if (o.props !== false) { rec.bell = [330, eave + 34]; rec.persimmons = [965, eave + 34]; rec.bowl = [320, fy - 2]; rec.top = [835, fy - 2]; rec.sandals = [560, ground - 62]; g += PROPS.bell(330, eave + 34, 0.72, t) + PROPS.persimmons(965, eave + 34, 0.62, t, 2, 4) + PROPS.bowl(330, fy - 2, 0.55) + PROPS.top(835, fy - 2, 0.55); }
  // garden toward us
  g += F(sp([[-60, 1585], [300, 1570], [700, 1578], [1140, 1562], [1140, 1980], [-60, 1980]], true, 0.4), M.grassD) + F(sp([[430, 1600], [760, 1600], [840, 1760], [980, 1990], [300, 1990], [400, 1760]], true, 0.7), mix(M.pathD, M.path, 0.6)) + glow(620, 1610, 480, M.lampWin, 0.42 * on, 0.24);
  const st = blob(600, 1560, 150, 26, 3, 10, 0.05); g += FS(blob(600, 1584, 154, 30, 3, 10, 0.05), M.stoneD, lw) + FS(st, mix(M.stoneLit, M.lampWin, 0.3 * on), 3); if (o.props !== false) g += `<g transform="translate(600 1556) scale(1 .36) translate(-600 -1556)">${PROPS.sandals(576, 1556, 0.75)}</g>`;
  g += stepStone(612, 1672, 170, 42, 3) + stepStone(560, 1762, 220, 58, 6) + stepStone(690, 1868, 290, 80, 9) + tufts(-40, 420, 1610, 1900, 26, 3, 1.3) + tufts(820, 1130, 1600, 1900, 22, 9, 1.3) + bush(20, 1640, 330, 250, 5, { side: 1 }) + lantern(L.lan[0], L.lan[1], 300, { lw, side: 1, lit: 0.9 * q.eve }) + bush(1090, 1640, 280, 210, 15, { side: -1 }) + flowers(1090, 1640, 280, 210, 3) + reeds(L.reeds[0], L.reeds[1], L.reeds[2] * 0.8, t, 5); rec.lantern = L.lan; rec.moon = L.moon.slice(0, 2);
  if (o.water) g += blackWater(t, { y0: fy, wid: 200, ...o.water }); if (o.rain > 0.02) g += RAIN(t, { layer: "back", ground: [1600, 1900], power: o.rain, scene: sceneOf(), seed: 3 }) + ropes(t, Array.from({ length: 18 }, (_, i) => [i * 64 + 10, eave + 8, 1590, 4]), o.rain, 2.5);
  return { back: g + flies(L, t, o, 1500, 300), mid: "" };
}
// ================================================================ GATE close: old wings, a small tiled roof, the lane outside in the fog
function gateV(L, t, q, o, rec) {
  const [a, b, top, y] = L.open, m = (b - a) / 1.9, x = (a + b) / 2, H = (y - top) / m, hy = L.vy, lw = 5.5, lt = 0.7 * q.night + 0.8 * q.eve + q.morn + 0.4 * q.rain; let g = sky(L, t, q, o);
  // outside: trees on both sides, the pale lane, banks of fog
  g += treeline(hy + 40, 330, 7, mix(M.tree, M.skyLow, 0.55), mix(M.treeLit, M.skyLow, 0.5), { step: 130 }); for (const [bx, w, h, sd] of [[a + 30, 330, 520, 3], [b - 20, 360, 600, 8]]) g += bush(bx, hy + 190, w, h, sd, { side: L.moon[0] > bx ? 1 : -1, c: mix(M.tree, M.skyLow, 0.2), n: 15, leaves: 26, lw: 4 });
  const bamboo = (bx, sd) => { let st = "", nd = "", lf = ""; for (let i = 0; i < 4; i++) { const X = bx + i * 23 * (sd > 3 ? -1 : 1), tx = X + 22 * Math.sin(t * 0.5 + i + sd) + (sd > 3 ? -44 : 44), yb = hy + 170 + 14 * i, yy = top - 60; st += `M${X},${yb}Q${X},${hy - 160} ${R(tx)},${yy}`; for (let k = 1; k < 7; k++) { const u = k / 7, px = lerp(X, tx, u * u), py = lerp(yb, yy, u); nd += `M${R(px - 8)},${R(py)}h16`; if (k > 2) for (let z = 0; z < 3; z++) { const an = (sd > 3 ? 2.2 : 0.9) + 0.9 * j(i * 7 + k * 3 + z, 1) + 0.06 * Math.sin(t * 1.3 + k), l = 38 + 26 * hash(k * 3 + z + i); lf += `M${R(px)},${R(py)}q${R(Math.cos(an) * l * 0.6 - 7)},${R(Math.sin(an) * l * 0.4)} ${R(Math.cos(an) * l)},${R(Math.sin(an) * l)}q${R(-Math.cos(an) * l * 0.3 + 6)},${R(-Math.sin(an) * l * 0.7)} ${R(-Math.cos(an) * l)},${R(-Math.sin(an) * l)}Z`; } } } return S(st, E.ink, 16) + S(st, M.reedD, 9.5) + S(nd, E.ink, 3) + FS(lf, M.treeLit, 2); };
  const LX = (v) => x + 74 * Math.sin(v * 3.3) * (1 - v), LW = (v) => 26 + (b - a + 120) * 0.5 * v ** 1.35, LY = (v) => lerp(hy + 52, y + 40, v), V = [0, 0.12, 0.25, 0.4, 0.6, 0.8, 1], edge = (k, w = 1) => V.map((v) => [LX(v) + k * LW(v) * w + 8 * j(v * 31 + k), LY(v)]);
  g += F(rect(-60, hy + 46, 1140, 1980), mix(M.grass, M.skyLow, 0.18)) + F(blob(a + 60, hy + 330, 300, 60, 3, 10, 0.2) + blob(b - 40, hy + 240, 280, 50, 6, 10, 0.2) + blob(b - 60, y - 60, 300, 54, 9, 10, 0.2), M.grassD, 0.8);
  const ld = sp([...edge(-1), ...edge(1).reverse()], true, 0.8); g += F(ld, mix(M.path, M.moon, 0.34 * lt)) + S(sp(edge(-1)) + sp(edge(1)), M.grassD, 6, 0.9) + S(sp(edge(-0.5).slice(1)) + sp(edge(0.45).slice(1)), M.pathD, 7, 0.5);
  for (const [hx, w, h, sd] of [[x - 210, 300, 96, 4], [x + 170, 320, 110, 9], [x - 40, 160, 48, 12]]) g += bush(hx, hy + 62, w, h, sd, { c: mix(M.tree, M.skyLow, 0.3), side: 1, lw: 3, leaves: 7 }); g += bamboo(a + 96, 2) + bamboo(b - 100, 5) + tufts(a - 20, a + 200, hy + 130, y, 16, 3, 1.2) + tufts(b - 200, b + 20, hy + 130, y, 16, 8, 1.2);
  for (let i = 0; i < 6; i++) g += glow(x + 330 * j(i * 3.1) + 70 * Math.sin(t * 0.25 + i * 1.8), hy + 40 + i * 46, 430, mix(M.skyLow, M.moon, 0.55), (o.fog ?? 0.5) * (1 - 0.3 * q.eve), 0.2, { plain: true });
  if (o.rain > 0.02) g += RAIN(t, { layer: "back", ground: [hy + 90, y], power: o.rain, scene: sceneOf(), seed: 3 }); g += flies(L, t, o, hy, y - hy);
  // inside: the wall, the gate, the ground toward us
  g += wall(y, m * 0.98, -70, a - 0.19 * m, lw, 3) + wall(y, m * 0.98, b + 0.19 * m, 1150, lw, 9) + F(rect(-60, y - 4, 1140, 1980), M.grassD) + F(sp([[-60, y + 20], [a, y + 60], [x, y + 50], [b, y + 70], [1140, y + 20], [1140, y + 210], [540, y + 170], [-60, y + 230]], true), M.grass, 0.65) + F(sp([[a + 10, y - 6], [b - 10, y - 6], [b + 60, y + 190], [b + 180, 2060], [a - 220, 2060], [a - 60, y + 180]], true, 0.6), M.path, 0.8) + glow(x, y + 60, 520, mix(M.moon, M.path, 0.3), 0.4 * lt, 0.35);
  g += gateAt(x, y, m, { open: o.gate, H, vy: hy, lw, t, q, bare: true }) + F(rect(a, top, b, top + 0.32 * m), M.beamD, 0);
  for (const [sx, sy, w] of [[x - 60, y + 130, 250], [x + 110, y + 260, 330], [x - 130, y + 410, 400]]) if (sy < 1960) g += stepStone(sx, sy, w, w * 0.26, w, lw * 0.8);
  g += tufts(-40, a - 60, y + 20, 1900, 22, 13, 1.5) + tufts(b + 60, 1130, y + 20, 1900, 18, 17, 1.5) + bush(-30, y + 90, 300, 240, 15, { side: 1, lw }) + bush(1130, y + 80, 260, 200, 25, { side: -1, lw }) + flowers(1130, y + 80, 260, 200, 4);
  rec.gate = [x, (top + y) / 2]; rec.gateFoot = [x, y]; rec.moon = L.moon.slice(0, 2); rec.beam = [x, top];
  if (o.footprints) g += prints(Array.from({ length: 7 }, (_, i) => { const v = i / 6, yy = lerp(y + 330, hy + 220, v), k = (yy - hy) / 700; return [x + (i % 2 ? 60 : -60) * k + 20, yy, 1.2 * k, 0.36, 0]; }), o.footprints);
  return { back: g, mid: "" };
}
// ================================================================ BOARDS: straight from above (LUTE) and low, close, with the black water (LOOM.B)
function boardsV(L, t, q, o, rec) {
  if (L.top) { const bw = 238, a = 0.06, cs = Math.cos(a), sn = Math.sin(a), rot = (x, y) => [540 + (x - 540) * cs - (y - 960) * sn, 960 + (x - 540) * sn + (y - 960) * cs]; let g = boards(rot, -260, 1340, -120, 2040, { bw, seed: 7, lw: 7, mend: [5, 0.06, 0.17] }), a1 = "", a2 = "", kn = "";
    for (let i = 0; i < 7; i++) { const x0 = -260 + i * bw, q2 = (u, v) => rot(x0 + u * bw, lerp(-120, 2040, v)), ky = 0.2 + 0.6 * hash(i * 3.3), ku = 0.35 + 0.3 * hash(i * 5.1), kk = hash(i * 2.7) > 0.35;
      for (let k = 0; k < 11; k++) { const u = (k + 0.6) / 11.4, pts = []; for (let z = 0; z <= 12; z++) { const v = z / 12, d = kk ? Math.exp(-(((v - ky) / 0.045) ** 2)) * 0.13 * Math.sign(u - ku || 1) * Math.exp(-Math.abs(u - ku) * 3) : 0; pts.push(q2(clamp(u + d + 0.018 * Math.sin(v * 7 + i * 2 + k * 0.6), 0.02, 0.98), v)); } (k % 3 ? (a1 += sp(pts)) : (a2 += sp(pts))); }
      if (kk) { const ring = (s) => sp(Array.from({ length: 9 }, (_, z) => { const an = (z / 9) * TAU; return q2(ku + (Math.cos(an) * 17 * s) / bw, ky + (Math.sin(an) * 27 * s) / 2160); }), true); kn += F(ring(1), M.woodD) + S(ring(0.55) + ring(1.35), E.ink, 2.6, 0.7) + F(ring(0.4), E.ink, 0.6); } }
    g += S(a1, M.floorD, 2.6, 0.6) + S(a2, M.floorLit, 2.4, 0.3) + kn; const nx = [rot(182, 320), rot(262, 322), rot(896, 1610), rot(972, 1612)]; g += nx.map(([x, y], i) => F(blob(x + 4, y + 6, 15, 14, i), E.ink, 0.5) + FS(blob(x, y, 13, 12, i, 8, 0.07), M.tile, 4) + F(blob(x - 4, y - 4, 4, 3, 3), M.stoneLit, 0.9)).join("");
    // moonlight with the shadow of a post, the drop that creeps
    g += F(poly([[-60, 260], [1140, -160], [1140, 900], [-60, 1420]]), M.floorLit, 0.12 * q.night + 0.08) + F(poly([[-60, 760], [1140, 300], [1140, 430], [-60, 900]]), M.floorD, 0.55); rec.lute = [540, 1020]; g += wash([1080, 0], [0, 1920], [[0, M.floorD, 0.1], [0.5, M.floorD, 0.35], [1, M.floorD, 0.8]], ALL, "multiply"); const u = sm(o.drop ?? 0.4), tr = [[84, 1702], [150, 1668], [196, 1612], [262, 1590], [312, 1532]], ip = u * 4, i0 = Math.min(3, ip | 0), dx = lerp(tr[i0][0], tr[i0 + 1][0], ip - i0), dy = lerp(tr[i0][1], tr[i0 + 1][1], ip - i0), tail = [...tr.slice(0, i0 + 1), [dx, dy]]; rec.drop = [dx, dy];
    g += S(sp(tail.length > 1 ? tail : [tr[0], tr[0]]), E.deep, 17, 0.55) + S(sp(tail), E.deepLit, 5, 0.5) + F(blob(dx + 5, dy + 8, 26, 22, 3), E.ink, 0.5) + FS(blob(dx, dy, 25, 21 + 1.5 * Math.sin(t * 5), 3, 9, 0.05), E.deep, 4) + F(blob(dx - 8, dy - 7, 8, 5, 5), E.water) + S(`M${R(dx - 12)},${R(dy + 10)}q12,8 24,-3`, E.deepLit, 3.5); return { back: g, mid: "" }; }
  // close and low over the boards: garden light far behind, the black water stands like glass
  const vy = -120, P = (X, y) => [540 + X * (y - vy), y]; let g = boards(P, -1.6, 1.6, 90, 1985, { bw: 0.17, seed: 9, lw: 7 }) + wash([0, 60], [0, 900], [[0, M.beamD, 0.95], [0.4, M.beamD, 0.35], [1, M.beamD, 0]]) + F(poly([[250, 90], [1140, 90], [1140, 900], [620, 700]]), M.floorLit, 0.2); rec.lamp = null;
  g += blackWater(t, { u: 1, stop: [420, 930], y0: 60, wid: 900, lw: 7, rough: 0.8, flat: 5, ...(o.water ?? {}) }); let mr = ""; for (let i = 0; i < 9; i++) mr += blob(770 + 12 * Math.sin(t * 1.6 + i), 230 + i * 34, 90 - i * 5 + 16 * Math.sin(t * 2 + i * 2), 7, i, 9, 0.1); return { back: g + F(mr, M.moon, 0.55), mid: "" };
}
// ================================================================ the lamp: an oil dish, a flame that bends
export function lampAt([x, y, s], t, { on = 1, lean = 0, q = moodMix() } = {}) {
  const wx = x + 2 * s, wy = y - 12 * s, k = flicker(t, 3) * on, fl = on > 0.03 ? flame(t, { x: wx, y: wy, h: 76 * s, power: on, lean, halo: 0, smoke: false, seed: 3 }) : null;
  return { svg: PROPS.dish(x, y, s) + S(`M${R(x - 22 * s)},${R(y - 4 * s)}Q${R(x - 6 * s)},${R(y - 12 * s)} ${R(wx)},${R(wy - 2 * s)}`, M.cloth, 7 * s) + (fl?.svg ?? ""), wick: [wx, wy], k, pool: glow(x, y + 46 * s, 470 * s, E.halo, 0.62 * k * (1 - 0.6 * q.morn), 0.42), air: glow(wx, wy - 30 * s, 330 * s, E.halo, 0.5 * k * (1 - 0.6 * q.morn)) + glow(wx, wy - 34 * s, 105 * s, E.flameCore, 0.55 * k) };
}
// ================================================================
// the key's wood is brown at night, not violet: the wood colours of M are warmed for this call only
const WOODS = ["wood", "woodD", "woodLit", "beam", "beamD", "floor", "floorD", "floorLit"];
export function warmWood(fn) { const q = moodMix(), a = 0.3 * (q.night + q.rain), old = WOODS.map((k) => M[k]); if (a > 0.01) WOODS.forEach((k) => { M[k] = mix(M[k], /D$|beam/.test(k) ? M.luteDark : k === "woodLit" || k === "floorLit" ? M.lute : M.luteD, a * (k === "beamD" ? 0.5 : 1)); }); try { return fn(); } finally { WOODS.forEach((k, i) => { M[k] = old[i]; }); } }
export const porch = (view, t = 0, o = {}) => warmWood(() => draw(view, t, o));
function draw(view, t, o) {
  const L = layOf(view), q = moodMix(), rec = {}; o = { gate: q.night + q.eve + q.grave > 0.5 ? 1 : 0, rain: q.rain, lampOn: q.night + q.rain + q.grave + q.room + q.eve, fireflies: q.eve, ...o };
  const V = { OUT: out, SIDE: sideV, STAGE: stage, GATE: gateV, BOARDS: boardsV }[L.kind](L, t, q, o, rec); let { back, mid } = V, front = "", air = ""; const light = []; const late = (rec.late ?? "") + (rec.ropes ?? ""); delete rec.late; delete rec.ropes;
  if (L.things && o.props !== false) for (const n in L.things) { const [x, y, s] = L.things[n]; rec[n] = [x, y]; const g = n === "sandals" ? `<g transform="translate(${x} ${y}) scale(1 .55) translate(${-x} ${-y})">${PROPS.sandals(x, y, s)}</g>` : n === "bell" || n === "persimmons" ? PROPS[n](x, y, s, t, 2) : PROPS[n](x, y, s); if ((n === "bell" || n === "persimmons") && L.beamFront) mid += g; else back += g; }
  if (L.moon) light.push({ kind: q.morn > 0.5 || q.eve > 0.5 ? "day" : "moon", x: L.moon[0], y: L.moon[1], r: L.moon[2], k: 1 - 0.6 * q.rain, col: M.moon });
  const VV = HP.VIEWS[view.split(".")[0]] ?? {}; if (Array.isArray(VV.lute)) rec.lute = VV.lute.slice(0, 2);
  if (L.lamp && o.lampOn > 0.02) { const la = lampAt(L.lamp, t, { on: o.lampOn, lean: o.lean ?? 0, q }); back += la.pool; if (L.kind === "STAGE") back += la.svg; else front += la.svg; air += la.air; rec.lamp = la.wick; light.push({ kind: "lamp", x: la.wick[0], y: la.wick[1] - 30, r: 330 * L.lamp[2], k: la.k, col: E.halo }); }
  if (o.drips?.length) front += DRIPS(t, { from: o.drips, floor: o.floor ?? 1700, every: 0.9, scene: sceneOf(), seed: 5 });
  // the light of the hour over everything
  if (L.kind !== "BOARDS") { const dk = 0.42 * q.night + 0.5 * q.rain; if (q.rain > 0.02) back += F(ALL, mix(M.tile, M.stone, 0.45), 0.5 * q.rain).replace("/>", ` style="mix-blend-mode:multiply"/>`); if (q.eve > 0.02) back += wash([0, -60], [0, 1980], [[0, M.wood, 0.85 * q.eve], [0.4, M.woodLit, 0.75 * q.eve], [0.7, M.wood, 0.42 * q.eve], [1, M.woodD, 0.55 * q.eve]], ALL, "multiply"); if (dk > 0.02) back += wash([0, -60], [0, 620], [[0, M.beamD, dk * 1.4], [1, M.beamD, 0]], ALL, "multiply"); if (q.eve > 0.02 && L.moon) air += glow(L.moon[0], L.moon[1], 760, M.moon, 0.3 * q.eve); if (q.morn > 0.02) air += glow(L.moon?.[0] ?? 700, 600, 1100, E.white, 0.32 * q.morn); }
  if (L.kind === "SIDE" && q.night > 0.02) back += F(ALL, M.floorD, 0.3 * q.night).replace("/>", ' style="mix-blend-mode:multiply"/>');
  back += late; rec.floor ??= [540, 1700]; rec.beam ??= [540, 160];
  return { back, mid, front, air, light, lay: L, at: (n) => { if (!rec[n]) throw new Error(`ho porch ${view}: no anchor "${n}" (have ${Object.keys(rec).filter((k) => rec[k]).join(", ")})`); return rec[n].slice(0, 2); } };
}
// ================================================================ what the dead man sees
export function underWater(svg, t, { roll = 0, edge = 1, swim = 1 } = {}) {
  const id = HO.uid("uw"), dx = 70 * Math.sin(t * 0.8), dy = 90 * Math.sin(t * 0.55 + 1), amp = 34 * swim * (0.85 + 0.15 * Math.sin(t * 1.3));
  const f = `<filter id="${id}" filterUnits="userSpaceOnUse" x="-60" y="-60" width="1200" height="2040" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.0042 0.0066" numOctaves="1" seed="4" x="-260" y="-260" width="1600" height="2440" result="n"/><feOffset in="n" dx="${r1(dx)}" dy="${r1(dy)}" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="${r1(amp)}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
  // a net of light: the edges of slowly moving cells
  const nx = 6, ny = 10, N = (i, k) => [(-0.12 + (1.24 * i) / nx + (k % 2) * 0.1) * 1080 + 62 * Math.sin(t * 0.7 + i * 2.3 + k * 1.1), (-0.06 + (1.12 * k) / ny) * 1920 + 54 * Math.sin(t * 0.6 + i * 1.7 + k * 2.9)]; let a = "", b = ""; for (let k = 0; k <= ny; k++) for (let i = 0; i <= nx; i++) { const p = N(i, k), l = [[i + 1, k], [k % 2 ? i + 1 : i, k + 1]]; for (const [u, v] of l) { const z = N(u, v), h = hash(i * 3 + k * 7 + u), mx = (p[0] + z[0]) / 2 + 40 * Math.sin(t * 0.9 + h * 9), my = (p[1] + z[1]) / 2 + 34 * Math.cos(t * 0.8 + h * 7), d = `M${R(p[0])},${R(p[1])}Q${R(mx)},${R(my)} ${R(z[0])},${R(z[1])}`; h > 0.45 ? (a += d) : (b += d); } }
  const net = `<g style="mix-blend-mode:screen">${S(a, E.rimSea, 15, 0.09)}${S(a, E.rimSea, 5, 0.16)}${S(b, E.water, 3, 0.12)}</g>`;
  // the wet dark edge, with drops that hang in it
  const eg = HO.uid("ue"), rim = Array.from({ length: 40 }, (_, i) => { const an = (i / 40) * TAU, w = 1 + 0.014 * Math.sin(t * 0.9 + i * 1.9) + 0.012 * j(i * 3.3), pw = (v) => Math.sign(v) * Math.abs(v) ** 0.42; return [540 + pw(Math.cos(an)) * 522 * w, 960 + pw(Math.sin(an)) * 948 * w]; });
  const ring = sp(rim, true), dark = `<radialGradient id="${eg}" gradientUnits="userSpaceOnUse" cx="540" cy="540" r="640" gradientTransform="scale(1 1.7778)"><stop offset="0.6" stop-color="${E.deep}" stop-opacity="0"/><stop offset="0.88" stop-color="${E.deep}" stop-opacity="${r2(0.34 * edge)}"/><stop offset="1" stop-color="${E.deep}" stop-opacity="${r2(0.75 * edge)}"/></radialGradient><rect x="-60" y="-60" width="1200" height="2040" fill="url(#${eg})"/><path d="M-80,-80H1160V2000H-80Z${ring}" fill-rule="evenodd" fill="${E.deep}" opacity="${r2(0.9 * edge)}"/>` + S(ring, E.deepLit, 7, 0.45 * edge) + S(sp(rim.map(([x, y]) => [540 + (x - 540) * 0.985, 960 + (y - 960) * 0.985]), true), E.water, 2.4, 0.4 * edge);
  return `${f}<g filter="url(#${id})"><g transform="rotate(${r2(roll)} 540 960) translate(540 960) scale(${r2(1.05 + Math.abs(roll) * 0.013)}) translate(-540 -960)">${svg}</g></g><rect x="-60" y="-60" width="1200" height="2040" fill="${M.wet}" opacity="0.12" style="mix-blend-mode:multiply"/>${net}${dark}`;
}
