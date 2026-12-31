// Jorogumo (Japan 1970s, legend): S1 THE WATERFALL POOL (dusk + grey dawn) = one 3D plan, ten named views, ONE moving-water helper. Builder W1, 11 Dec 2026.
// Source: design/DESIGN-SETS.md sections 2 + 4, STORY.md shots 1-17, keys I1 (F-FRAME0) and I6 (F-RISE). Drawn through KW.camera (legend-kuchi-world.mjs, read-only) from the plan below.
// Whole frame sharp, no lettering, no radial glow (light = hand-cut polygons), no cherry blossom, nothing brighter than the subject. WATER ALWAYS MOVES: every water layer reads t.
// ============================== USAGE ==============================
//   import * as FL from "./legend-joro-falls.mjs";  import * as LJ from "./legend-joro-look.mjs";   (the look is imported for you; people use LJ.M)
//   per frame:  LJ.resetIds() ONCE per svg;  const S = FL.pool(view, t, { dawn, threat, stumpGone, stumpFront, seed, props });
//   one <svg viewBox="0 0 1080 1920"> with LJ.defs():  S.back -> [F2: the 8-leg shadow on the cliff, the woman behind the falls] -> S.veil -> S.mid -> [people on the rock / in the water]
//                                                        -> S.front -> S.light -> LJ.grade() -> LJ.vignette() -> LJ.grain(seed)       (FL.draw(...) does exactly this, no people)
//   LJ.mood(th, dawn) is called by pool() from o (o.threat default FL.MOOD_OF[view].th, o.dawn default 0 dusk / 1 for F-RISE, F-BANK) unless o.keepMood = true.
// UNITS / ORIGIN: plan cm, x east, y south, h up (the water surface is h 0, the rock shelf top h 30, the bank h 25). ORIGIN = the F-FRAME0 camera's foot (ground under the lens):
//   the pool is NORTH of it (y negative): the girl's rock at (-105 .. -5, -290), the falls at (50 .. 590, -1500), the stump (-185, -475). hh = 25.5 cm (stock). Camera = KW.camera.
// EXPORTS
//   PLAN        { SHORE [x,y] water polygon (~13 x 13 m), SHELF [x,y] the rock bank top (5 x 2.5 m; its east end is the flat warm sleeping rock SLEEP x -234 .. -14, y -372 .. -232 = 2.2 x 1.4 m), SHELF_H 30, CHAIN [x,y] cliff foot line (vertex u = index), CLIFF_H 1060, FALLS { x0 50, x1 590, top 955 (+-34 spill lobes), ledge 525 (55 %, the break + foam line; 15 % wider at the foot), yAt(h) }, GAP { x0 113, x1 249, h0 90, h1 700 } (a band = 1/4 of the curtain),
//                 STUMP { x -185, y -475, r 45 (90 cm across), h 60 }, BLOCK { x -640, y -90 } (chopping block r 28 h 45), LOG, PATH [x,y] (from the clearing down the slope to the SW), POOL_C (330,-800), TRUNKS [x,y,r] }
//   FIX 11 Dec 2026 (FABLE-CHECK 1 + 11): F-FRAME0 cx 560 (the falls x 600-1010, top y 290 px); the lit cliff has a rock rim, ledge steps, 7 cracks, 4 wet streaks, 15 moss cushions + hanging ferns, roots; rock walls 80-140 px each side + a dark lip band above the falls;
//     3 strand layers (6-14 px), the gap = a wet hollow (#1a1f2a -> moss-dark) with 5 thin moving strands (no black oval), 7 separate foam curls (bob +-6 px, T 0.8 s); shelf = flagstones + micro cracks + pits + lichen + moss + wet band; pool = 8 depth bands, sliding glints / strands /
//     sparkles, 7 floating leaves, wobbling reflection columns; bank = moss, blades, leaf litter, stones. Detail is scattered in SCREEN px on the plan planes (scatter()), so it holds at k 250-330.
//   VIEWS       { name: { C, yaw, pitch, F, cx, cy, shot, wl (screen y of the water line a body is cut at, see waterLine), th, dawn, what } }.  VIEW_NAMES = the ten names.  camera(view) = KW.camera of a name or a view object.
//               F-FRAME0 F-ANKLE F-FACE F-EDGE F-LOW F-GAP F-STUMP F-WIDE F-RISE F-BANK (F-SINK is not needed: shot 17 = F-RISE with the leg tip rings at riseAt).
//   ANCHORS     3D points (cm) { girlHead girlFoot ankle rockEdge stump stumpHole gap cliffShadow pool axePlop riseAt fatherBank poleTip block log path0 }. riseAt = (-43, -425, 0) now (was (140, -717)): F-RISE px (734, 1788) k 102; F-BANK px (679, 1900) k 170; F-FRAME0 px (449, 1408) k 66. cliffShadow = (-330, -1470, 480), SHADOW 760 x 880 cm = 569 x 659 px at F-FRAME0.
//   unproject(view, px, py, h = 0) -> [x, y, h] plan point under a screen px on the plane h (F-RISE fixes riseAt = px (735, 1790) on h 0 and fatherBank = px (300, 1850) on h 25 this way).
//   poolMask(view) -> path d of the pool outline on screen (the water pixels; the proof check measures motion inside it).
//   anchor(view, name) -> { x, y, k, s, z } screen px of the point (k = stock head height px = 25.5 * s; s = px per cm); cliffShadow also { w, h } = the projected size (px) of the shadow area (leave it smooth + lit).
//   sandalAt(view, t) -> { x, y, k } the red sandal floating from the girl's foot toward the falls, t seconds from the slip (0 .. 2 = the 2 s of shot 2; keeps drifting after). sandalPlan(t) -> [x, y, 0].
//   spots(view) -> [[x, y, k]] standing spots that land in the frame (feet px, stock k): see SPOTS for the plan points.  VIEW_TABLE() prints the view table.
//   pool(view, t = 0, o = {}) -> { back, veil, mid, front, light, at, cam, k(x,y,h), view } as the order above.  Layer content:
//     back  sky (flat bands, drifting cloud streaks), far ridge, forest walls (needle tufts, trunks), the cliff (strata, wet sheen, moss ledges, the GOLD-LIT face where the shadow lands (rock rim + cracks + streaks + cushions), the rock walls + lip band + wet gap hollow of the falls, hanging roots),
//           ground (moss, fern clumps), the pool (5 depth bands, ring + reflection + ripple + glint layers from falls().water), the shore wet line.
//     veil  falls().curtain + foam + spray + mist (the white curtain; the woman stands BEHIND it: draw her between back and veil).
//     mid   rock shelf (top, wet sides, moss, cracks), chopping block + log + split wood, path, the OLD CEDAR STUMP with roots (o.stumpGone 0 -> 1: shake 0-.18, RIP at .18 = dark hole + torn roots + chunks, dragged over the water into the falls by .95, gone at 1),
//           the hole (stays), debris. (o.stumpFront true moves the stump into front.)
//     front near ferns / trunks in the outer screen margins (x < 190 or > 890, depth < 700) and the flying chunks of the rip.  light = sun shafts + warm rock rim (screen blend; none at dawn).
//   falls(view, t, mood) -> { water, curtain, foam, spray, mist, glints, svg }.  THE SHARED WATER HELPER: mood = { th, dawn } | [th, dawn] | undefined (= keep the current LJ.mood). t seconds, every layer is a pure function of t (loops: strands 4 s, foam 3 s, rings 2.8 s).
//     water = pool-surface motion (falls rings, falls reflection, sliding ripple dashes, glints), curtain = 3 layers of scrolling strands over a wobbling sheet + the GAP (thin band, her face at ANCHORS.gap) + lip, foam = scalloped lumps that pulse and roll,
//     spray = droplets + side drift, mist = drifting hand-cut bands (dusk faint, dawn strong), glints = surface sparkles. svg = water + curtain + foam + spray + mist in the right order for a falls-only tile.
//   rings(list, t, sq = .34) -> svg: contact rings on the water. list = [{ x, y, t0, k, n = 3, life = 2.2 }] screen px of the contact point; k = ring scale in px (max radius 1.5 k, ellipse height sq x width). Pass the foot / axe plop / stump / hand / leg-tip points from F1 / F2; clipped by nothing: you pick points on water.
//   waterLine(view, x0, x1, t, y0) -> { y(x), clipId, svg, wrap(bodySvg) }: the wobbling water line a body is cut at (y0 default VIEWS[view].wl). svg = the clipPath def + the pale ripple line + dark band + broken highlights (draw OVER the body);
//     wrap(body) = body clipped ABOVE the line + a faded mirrored copy below it (the reflection, wobbling) + the line. Use wrap().
//   swell(x, y, amt, t) -> svg: the bulge before she rises: amt 0..1 (from F1's bulge(t)): a lens-shaped dome with sliding highlight bands and 3 rings; x, y screen px on the water line.
//   draw(view, t, o) -> svg body (with LJ.defs()), no people.  chunks are in front.
// SCALE NOTE: riseAt is now 2.75 m from the F-RISE lens (3.4 m closer than before): k 102 beside the father's k 118 (shot 14 >= 100), k 170 in F-BANK (shots 15-16 >= 150). Her waterline is at px y 1788 (low in the frame: she is as near as the father).
// OPTIONS o: dawn 0..1, threat 0..1, stumpGone 0..1 (default 0 dusk, 1 dawn), stumpFront, props false (leave block / log / split wood out), seed 1, keepMood.
// Deterministic: hash seeds only; no random, no clock.
import * as LJ from "./legend-joro-look.mjs";
import * as KW from "./legend-kuchi-world.mjs";
const M = LJ.M, E = LJ.E, { n, lerp, clamp, hash, mix, W, H } = LJ;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const fr = (x) => x - Math.floor(x);
const TAU = Math.PI * 2, rad = (a) => a * Math.PI / 180;
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const f1 = (v) => Math.round(v * 10) / 10;

// ---------------------------------------------------------------- the plan (cm)
const SHELF = [[-440, -178], [-250, -192], [-60, -168], [58, -170], [40, -215], [-22, -234], [-14, -300], [-30, -345], [-118, -392], [-300, -418], [-452, -380]];
const SHORE = [[330, -110], [160, -128], [78, -160], [58, -170], [40, -215], [-22, -234], [-14, -300], [-30, -345], [-118, -392], [-122, -470], [-150, -560], [-220, -700], [-300, -880], [-320, -1060], [-260, -1240], [-150, -1380], [-20, -1470],
  [200, -1476], [420, -1476], [600, -1476], [820, -1380], [960, -1150], [1010, -850], [950, -560], [800, -330], [620, -190], [470, -118]];
const CHAIN = [[-900, -700], [-720, -1050], [-480, -1380], [-250, -1500], [1000, -1500], [1250, -1300], [1400, -900]];
const FOREST = [[[-1500, 1100], [-1500, -300], [-1300, -520], [-900, -700]], [[1400, -900], [1500, -300], [1450, 500], [1500, 1100]], [[1500, 1100], [200, 1100], [-1500, 1100]]];
export const PLAN = {
  SHORE, SHELF, SLEEP: { x0: -234, x1: -14, y0: -372, y1: -232 }, SHELF_H: 30, CHAIN, CLIFF_H: 1060, FOREST, GROUND_H: 25,
  FALLS: { x0: 50, x1: 590, top: 955, ledge: 525, yAt: (h) => -1500 + 58 * Math.pow(1 - clamp(h / 955), 2.2) + (h < 525 ? 22 * sm(1 - h / 525 * 0.35) : 0) },   // top 955 = 3 spill lobes +-34 cm; ledge break at 55 %; 15 % wider at the foot (see curtain())
  GAP: { x0: 113, x1: 249, h0: 90, h1: 700 },   // a band = 1/4 of the curtain width (135 of 540 cm)
  STUMP: { x: -185, y: -475, r: 45, h: 60 },
  BLOCK: { x: -640, y: -90, r: 28, h: 45 }, LOG: { a: [-700, -40], b: [-610, -30], r: 16 },
  PATH: [[-560, -60], [-700, 150], [-900, 420], [-1150, 700]],
  POOL_C: [330, -800],
  TRUNKS: [[-330, -700, 58], [-560, -905, 72], [-770, -560, 64], [-470, -250, 48], [-1000, -300, 80], [1060, -800, 70], [1200, -450, 66], [900, -1300, 70], [620, 150, 56], [-250, 120, 50], [-900, 150, 74]],
};
const SP = (x, y, h = 0) => [x, y, h];
export const ANCHORS = {
  girlHead: SP(-105, -292, 38), girlFoot: SP(5, -263, 0), ankle: SP(-6, -268, 10), rockEdge: SP(-22, -262, 30),
  stump: SP(-185, -475, 60), stumpHole: SP(-185, -475, 0), gap: SP(181, -1486, 300), cliffShadow: SP(-330, -1470, 480), pool: SP(330, -800, 0),
  axePlop: SP(0, -330, 0), riseAt: SP(-20, -560, 0), fatherBank: SP(-200, -262, 30), poleTip: SP(-30, -440, 0), block: SP(-640, -90, 45), log: SP(-655, -35, 16), path0: SP(-560, -60, 25),
};
const SHADOW = { w: 760, h: 880 };   // the shadow area on the lit cliff (cm): >= 650 px high in F-FRAME0
// the sandal floats from the girl's foot toward the falls: 2 s slip + 2 s more
export function sandalPlan(t) {
  const u = clamp(t / 4), d = u * u * (3 - 2 * u * 0.5), x = lerp(-4, 150, d) + 5 * Math.sin(t * 2.1), y = lerp(-262, -700, d) + 3 * Math.sin(t * 1.6);
  return [x, y, 0];
}
// standing spots (plan cm, feet; the stock hh 25.5)
const SPOTS = { shelfW: [-310, -285, 30], shelfM: [-200, -262, 30], shelfE: [-80, -300, 30], shelfN: [-150, -355, 30], bankStump: [-260, -520, 25], bankN: [-215, -620, 25], clear: [-560, -60, 25], clearE: [-440, -110, 25], pathA: [-700, 150, 25], pathB: [-900, 420, 25] };

// ---------------------------------------------------------------- the ten views (camera numbers solved from the keys; see VIEW_TABLE)
// look-at helper: the camera sits at C, looks at `at`, and `at` lands on screen px `px` (cx, cy = px: the principal point carries the framing, no keystone)
const look = (C, at, F, px, ex) => { const dx = at[0] - C[0], dy = at[1] - C[1], hz = Math.hypot(dx, dy); return { C, yaw: Math.round(Math.atan2(dy, dx) * 1800 / Math.PI) / 10, pitch: Math.round(Math.atan2(C[2] - at[2], hz) * 1800 / Math.PI) / 10, F, cx: px[0], cy: px[1], ...ex }; };
export const VIEWS = {
  "F-FRAME0": { C: [0, 0, 224], yaw: -90, pitch: 0, F: 1100, cx: 560, cy: 828, shot: 1, wl: 1520, th: 0.1, dawn: 0, what: "low 3/4 from the bank: rock lower third, falls + gap + cliff shadow above (key I1)" },
  "F-ANKLE": look([98, -222, 30], [-6, -268, 10], 1500, [560, 1010], { shot: 2, wl: 1330, th: 0.25, dawn: 0, what: "close on the rock edge at water level: the ankle, the loops, the sandal slipping" }),
  "F-FACE": look([-100, -168, 52], [-105, -292, 40], 1250, [520, 930], { shot: 3, wl: 1700, th: 0.35, dawn: 0, what: "close on the rock: the sleeper's face" }),
  "F-EDGE": look([-1000, 60, 165], [-250, -560, 60], 900, [600, 1030], { shot: 4, wl: 1500, th: 0.3, dawn: 0, what: "the clearing edge: chopping block, the path, the pool and the falls far" }),
  "F-LOW": look([-40, -212, 46], [40, -700, 5], 1000, [560, 880], { shot: 5, wl: 1300, th: 0.45, dawn: 0, what: "low on the rock, looking out over the pool: legs in the water, falls far" }),
  "F-GAP": look([181, -1060, 260], [181, -1486, 300], 1500, [540, 820], { shot: 7, wl: 1700, th: 0.65, dawn: 0, what: "close through the gap in the falls: her face at ANCHORS.gap" }),
  "F-STUMP": look([-330, -60, 95], [-190, -520, 90], 1250, [560, 930], { shot: 8, wl: 1500, th: 0.85, dawn: 0, what: "stump + rock + falls" }),
  "F-WIDE": look([-560, 150, 300], [250, -780, 40], 1000, [540, 1020], { shot: 10, wl: 1500, th: 0.15, dawn: 0, what: "the whole pool from the path" }),
  "F-RISE": { C: [-215, -205, 287], yaw: -62, pitch: 0, F: 1100, cx: 540, cy: 640, shot: 14, wl: 1150, th: 0.45, dawn: 1, what: "dawn, across the pool from the bank: she rises mid-right, the father left foreground (key I6)" },
  "F-BANK": look([60, -330, 150], [-150, -435, 125], 1000, [420, 1000], { shot: 15, wl: 1500, th: 0.3, dawn: 1, what: "dawn: the father on the bank seen from the water (3/4 front)" }),
};
// back-project a screen px of a view onto the plane h -> plan [x, y, h]
export function unproject(view, px, py, h = 0) {
  const v = typeof view === "string" ? VIEWS[view] : view, th = rad(v.yaw), pi = rad(v.pitch || 0), f = [Math.cos(th) * Math.cos(pi), Math.sin(th) * Math.cos(pi), -Math.sin(pi)], r = [-Math.sin(th), Math.cos(th), 0];
  const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]], a = (px - v.cx) / v.F, b = -(py - v.cy) / v.F, d = [f[0] + a * r[0] + b * u[0], f[1] + a * r[1] + b * u[1], f[2] + a * r[2] + b * u[2]], t = (h - v.C[2]) / d[2];
  return [Math.round(v.C[0] + t * d[0]), Math.round(v.C[1] + t * d[1]), h];
}
// F-RISE fixes two things: riseAt = px (735, 1790) on h 0 (k ~105 in F-RISE, 3.4 m closer than the old (670, 1150) / k 45; ~190 in F-BANK), the father's feet are at (300, 1850) on the bank
ANCHORS.riseAt = unproject("F-RISE", 735, 1790, 0); ANCHORS.fatherBank = unproject("F-RISE", 300, 1850, PLAN.GROUND_H);
ANCHORS.poleTip = [ANCHORS.fatherBank[0] + 80, ANCHORS.fatherBank[1] - 85, 0];
SPOTS.bankRise = ANCHORS.fatherBank;
export const VIEW_NAMES = Object.keys(VIEWS);
export const MOOD_OF = Object.fromEntries(VIEW_NAMES.map((v) => [v, { th: VIEWS[v].th, dawn: VIEWS[v].dawn }]));
const viewObj = (v) => (typeof v === "string" ? (VIEWS[v] ?? (() => { throw new Error(`falls: no view "${v}" (have: ${VIEW_NAMES.join(", ")})`); })()) : v);
export const camera = (v) => KW.camera(viewObj(v));
export function anchor(view, name, p3) {
  const cam = camera(view), P = p3 ?? ANCHORS[name]; if (!P) throw new Error(`falls: no anchor "${name}"`);
  const q = cam.project(P), r = { x: f1(q.x), y: f1(q.y), s: q.s, k: f1(q.s * 25.5), z: q.z };
  if (name === "cliffShadow") { r.w = Math.round(SHADOW.w * q.s); r.h = Math.round(SHADOW.h * q.s); }
  return r;
}
export function sandalAt(view, t) { const q = camera(view).project(sandalPlan(t)); return { x: f1(q.x), y: f1(q.y), k: f1(q.s * 25.5) }; }
export function spots(view) {
  const cam = camera(view), out = [];
  for (const k in SPOTS) { const [x, y, h] = SPOTS[k], q = cam.project([x, y, h]), hd = cam.project([x, y, h + 155]);
    if (q.z > 40 && hd.y > -200 && q.x > 20 && q.x < 1060 && q.y > 200 && q.y < 1960 && q.s * 25.5 < 400) out.push([f1(q.x), f1(q.y), f1(q.s * 25.5)]); }
  return out;
}
export function VIEW_TABLE() {
  return VIEW_NAMES.map((v) => { const V = VIEWS[v], a = (nm) => { const q = anchor(v, nm); return `${nm} ${Math.round(q.x)},${Math.round(q.y)} k${Math.round(q.k)}`; };
    return `${v.padEnd(9)} shot ${String(V.shot).padEnd(2)} C ${V.C.join(",")} yaw ${V.yaw} pitch ${V.pitch} F ${V.F} cy ${V.cy} | ${["girlHead", "ankle", "stump", "gap", "riseAt"].map(a).join(" | ")} | spots ${JSON.stringify(spots(v))}`; }).join("\n");
}

// ================================================================ painter state + helpers
let CAM, V, T = 0, O = {}, SEED = 1, ST = {};
const pr = (x, y, h = 0) => CAM.project([x, y, h]);
const poly3 = (P3) => CAM.poly(P3, 14);
const D = (pts, close = true) => (pts.length < 2 ? "" : "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + (close ? "Z" : ""));
const fill = (pts, col, a = 1, extra = "") => (pts.length > 2 ? `<path d="${D(pts)}" fill="${col}"${a < 1 ? ` opacity="${n(a)}"` : ""}${extra}/>` : "");
const sk = (pts, col, w, a = 1, extra = "") => (pts.length > 1 ? `<path d="${D(pts, false)}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${n(a)}"` : ""}${extra}/>` : "");
const clipG = (d, inner, extra = "") => { const id = LJ.uid("c"); return `<clipPath id="${id}"><path d="${d}"${extra}/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const ring3 = (cx, cy, h, rx, ry, N = 14, seed = 1, amp = 0.06) => Array.from({ length: N }, (_, i) => { const a = i / N * TAU, r = 1 + jit(seed + i * 3, amp); return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r, h]; });
const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const scr = (P3) => P3.map((p) => CAM.project(p)).filter((q) => q.z >= 14).map((q) => [q.x, q.y]);
const ring = (pts, k = 5) => { const N = pts.length, out = []; for (let i = 0; i < N; i++) { const p0 = pts[(i + N - 1) % N], p1 = pts[i], p2 = pts[(i + 1) % N], p3 = pts[(i + 2) % N]; for (let j = 0; j < k; j++) { const u = j / k, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * u + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * u2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * u3))); } } return out; };
const wallPt = (u, h) => { const i = clamp(Math.floor(u), 0, PLAN.CHAIN.length - 2), f = u - i, a = PLAN.CHAIN[i], b = PLAN.CHAIN[i + 1]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), h]; };
const lens = (P3a, P3b, w) => [P3a, [(P3a[0] + P3b[0]) / 2, (P3a[1] + P3b[1]) / 2 - w, (P3a[2] + P3b[2]) / 2], P3b, [(P3a[0] + P3b[0]) / 2, (P3a[1] + P3b[1]) / 2 + w, (P3a[2] + P3b[2]) / 2]];
const blobAt = (cx, cy, r, seed, N = 12, amp = 0.12) => LJ.smoothPath(Array.from({ length: N }, (_, i) => { const a = i / N * TAU, rr = r * (1 + jit(seed + i * 7, amp)); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; }), true, 0.5);
const scallop = (cx, cy, r, seed, bumps = 9, amp = 0.16) => LJ.smoothPath(Array.from({ length: bumps * 2 }, (_, i) => { const a = i / (bumps * 2) * TAU, rr = r * (i % 2 ? 1 + amp * (0.6 + 0.4 * hash(seed + i)) : 1 - amp * 0.4); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.9]; }), true, 0.55);
const hull = (pts) => { const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = [];
  for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of P.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); };
const inkc = (c, a = 0.5) => mix(c, LJ.INK, a);
const horizonY = () => { const c = V.C, th = rad(V.yaw); return CAM.project([c[0] + 90000 * Math.cos(th), c[1] + 90000 * Math.sin(th), c[2]]).y; };

// ================================================================ sky, ridge, forest, cliff
function sky() {
  const hy = horizonY(), top = Math.min(-100, hy - 1500), N = 10, bh = (hy - top) / N, dawn = LJ.dawnOf();
  let s = `<rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="${inkc(M.ridge, 0.3)}"/>`;
  for (let i = 0; i < N; i++) { const u = i / (N - 1), c = u < 0.5 ? mix(M.sky0, M.sky1, u * 2) : mix(M.sky1, M.sky2, (u - 0.5) * 2); s += `<rect x="-50" y="${n(top + i * bh)}" width="${W + 100}" height="${n(bh + 2)}" fill="${c}"/>`; }
  s += `<rect x="-50" y="${n(hy - 3)}" width="${W + 100}" height="${n(H)}" fill="${mix(M.sky2, M.ridge, 0.5)}"/>`;
  for (let i = 0; i < 7; i++) {        // hand-cut cloud streaks, drifting slowly (the sky is never still)
    const y = hy - 120 - i * 150 * (0.8 + 0.5 * hash(i + 3)), x = ((hash(i * 9 + 2) * 1700 + T * (5 + 3 * hash(i))) % 1700) - 300, w = 260 + 380 * hash(i + 5), hh = 10 + 12 * hash(i + 8);
    s += `<path d="M${n(x)},${n(y)} Q${n(x + w / 2)},${n(y - hh)} ${n(x + w)},${n(y)} Q${n(x + w / 2)},${n(y + hh * 0.7)} ${n(x)},${n(y)}Z" fill="${mix(M.sky2, "#ffffff", 0.3)}" opacity="${n(0.5 - 0.25 * dawn)}"/>`;
  }
  return s;
}
function ridge() {
  const th0 = V.yaw, hy = horizonY(); let s = "";
  for (let L = 0; L < 2; L++) {
    const pts = []; for (let a = -75; a <= 75; a += 4) { const an = rad(th0 + a), d = 7000 + L * 1500, h = (500 + L * 150) + 480 * (0.5 + 0.5 * Math.sin((a + L * 33) * 0.09 + L)) + 350 * hash(Math.round(a) + L * 40 + 5);
      const q = CAM.project([V.C[0] + d * Math.cos(an), V.C[1] + d * Math.sin(an), h]); pts.push([q.x, q.y]); }
    pts.push([W + 200, hy + 600], [-200, hy + 600]);
    s += fill(pts, mix(M.ridge, M.sky2, L ? 0.45 : 0.2));
  }
  return s;
}
const gone = (a, b) => CAM.depth([a[0], a[1], 0]) < 14 && CAM.depth([b[0], b[1], 0]) < 14;
function forestWall(A, B, seed) {
  if (gone(A, B)) return "";
  const len = Math.hypot(B[0] - A[0], B[1] - A[1]), HT = 2600, at = (u, h) => [lerp(A[0], B[0], u), lerp(A[1], B[1], u), h];
  let s = fill(poly3([at(0, 0), at(1, 0), at(1, HT), at(0, HT)]), inkc(M.needle, 0.45));
  const nt = Math.round(len / 100);
  for (let i = 0; i < nt; i++) { const u = (i + 0.5 + jit(seed + i, 0.3)) / nt, w = 12 + 16 * hash(seed + i * 3), top = HT * (0.6 + 0.4 * hash(seed + i * 5));   // trunks
    s += fill(poly3([[at(u, 0)[0] - w, at(u, 0)[1], 0], [at(u, 0)[0] + w, at(u, 0)[1], 0], [at(u, 0)[0] + w * 0.8, at(u, 0)[1], top], [at(u, 0)[0] - w * 0.8, at(u, 0)[1], top]]), inkc(M.trunk, 0.5), 0.9); }
  for (let r = 0; r < 5; r++) { const hb = 380 + r * 440, nn = Math.round(len / 120);                                                                 // needle tuft rows
    for (let i = 0; i < nn; i++) { const u0 = (i + jit(seed + r * 40 + i, 0.2)) / nn, u1 = (i + 1.15) / nn, um = (u0 + u1) / 2, col = hash(seed + r * 31 + i * 2) > 0.93 ? M.needleLit : (r % 2 ? inkc(M.needle, 0.15) : inkc(M.needle, 0.4));
      s += fill(poly3([at(u0, hb), at(um, hb + 150 + 90 * hash(seed + i + r)), at(u1, hb)]), col, 0.95); }
    s += fill(poly3([at(0, hb - 40), at(1, hb - 40), at(1, hb + 10), at(0, hb + 10)]), r % 2 ? M.needle : inkc(M.needle, 0.3)); }
  return s;
}
function crown() {
  const C = PLAN.CHAIN; let s = "";
  for (let i = 0; i < 44; i++) {
    const u = 0.1 + (C.length - 1.2) * i / 44 + jit(i, 0.03), P = wallPt(u, 0), x = P[0], y = P[1] - 90 - 120 * hash(i + 5), base = 900 + 60 * hash(i + 6), ht = 380 + 520 * hash(i + 7) * hash(i + 9), w = 80 + 60 * hash(i + 8);
    const q0 = CAM.project([x, y, base]); if (q0.z < 60) continue; let tr = "";
    for (let k = 0; k < 4; k++) { const hb = base + ht * (k * 0.22), tip = base + ht * (k * 0.22 + 0.42), ww = w * (1 - k * 0.2), a = CAM.project([x - ww, y, hb]), b = CAM.project([x + ww, y, hb]), c = CAM.project([x, y, tip]);
      tr += `<path d="M${n(a.x)},${n(a.y)}L${n(c.x)},${n(c.y)}L${n(b.x)},${n(b.y)}Q${n((a.x + b.x) / 2)},${n(a.y + (b.y - c.y) * 0.1)} ${n(a.x)},${n(a.y)}Z" fill="${k % 2 ? M.needle : inkc(M.needle, 0.25)}"/>`; }
    s += tr;
  }
  return s;
}
// the cliff: u = chain vertex index (fractional), h up. The GOLD-LIT area (u .55 .. 3.18, h 40 .. 880) is smooth: the 8-leg shadow lands there (F2 draws it).
const LIT = [[1.55, 90], [2.2, 30], [2.9, 28], [3.06, 120], [3.09, 480], [3.03, 760], [2.7, 930], [2.1, 960], [1.65, 800], [1.5, 420]];
const inLit = (u, h) => u > 1.45 && u < 3.12 && h > 20 && h < 970;
function sub3(P) { const out = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; for (let j = 0; j < 4; j++) out.push(wallPt(lerp(a[0], b[0], j / 4), lerp(a[1], b[1], j / 4))); }); return out; }
function cliff() {
  const C = PLAN.CHAIN; let s = "";
  const topAt = (u) => PLAN.CLIFF_H + 70 * Math.sin(u * 4.1) + 50 * jit(Math.round(u * 8) + 3, 1);
  for (let i = 0; i < C.length - 1; i++) {
    if (gone(C[i], C[i + 1])) continue;
    const us = []; for (let k = 0; k <= 10; k++) us.push(i + k / 10);
    const face = poly3([...us.map((u) => wallPt(u, 20)), ...us.slice().reverse().map((u) => wallPt(u, topAt(u)))]);
    s += fill(face, M.cliff);
    for (let k = 0; k < 44; k++) { const u0 = i + k / 44; if (u0 > 1.45 && u0 < 3.2) continue; const tone = hash(i * 90 + k) > 0.5 ? mix(M.cliff, M.cliffDark, 0.35) : mix(M.cliff, M.cliffLit, 0.14), tp = topAt(u0) - 30 * hash(i * 90 + k + 1);
      s += fill(poly3([wallPt(u0, 20), wallPt(u0 + 1 / 44, 20), wallPt(u0 + 1 / 44, tp), wallPt(u0, tp)]), tone, 0.6); }
    // wet strata: dark vertical streaks + pale sheen lines
    for (let k = 0; k < 30; k++) { const u = i + hash(i * 60 + k), h0 = 40 + 700 * hash(i * 60 + k + 1), len = 120 + 320 * hash(i * 60 + k + 2); if (inLit(u, h0) && inLit(u, h0 + len)) continue;
      s += fill(poly3([wallPt(u - 0.012, h0), wallPt(u + 0.012, h0), wallPt(u + 0.008, h0 + len), wallPt(u - 0.008, h0 + len)]), M.cliffDark, 0.55); }
    for (let k = 0; k < 14; k++) { const u = i + hash(i * 70 + k + 9), h0 = 60 + 700 * hash(i * 70 + k + 10); if (inLit(u, h0)) continue;
      s += sk(scr([wallPt(u, h0), wallPt(u + 0.004, h0 + 260 * hash(i + k + 3))]), M.fallM, 2.2, 0.22); }
  }
  {   // the GOLD-LIT face (rim, strata, cracks, wet streaks, chips, lichen, cushions: litFace) and the rock the falls pours out of (fallsRock)
    const edge = []; LIT.forEach(([u, h], i) => { const b2 = LIT[(i + 1) % LIT.length]; for (let j = 0; j < 3; j++) edge.push(wallPt(lerp(u, b2[0], j / 3) + jit(i * 9 + j, 0.015), lerp(h, b2[1], j / 3) + jit(i * 9 + j + 50, 14))); });
    s += litFace(poly3(edge));
  }
  s += fallsRock() + wallRoots();
  // moss ledges (not in the shadow zone) + hanging vines
  for (let k = 0; k < 90; k++) {
    const u = 0.2 + hash(k * 3 + 1) * (C.length - 1.6); let h = 120 + 820 * hash(k * 3 + 2); if (k % 3 === 0) h = 950 + 50 * hash(k); else { if (u > 3.1 && u < 4.0 && h < 1010) continue; if (inLit(u, h) && h > 100 && h < 850) continue; }
    const P = wallPt(u, h), q = CAM.project(P); if (q.z < 30 || q.x < -200 || q.x > W + 200) continue;
    const r = (30 + 50 * hash(k + 40)) * q.s; s += `<path d="${blobAt(q.x, q.y, r, k * 5, 10, 0.2)}" fill="${M.moss}"/><path d="${blobAt(q.x - r * 0.15, q.y - r * 0.2, r * 0.62, k * 5 + 1, 10, 0.2)}" fill="${M.mossLit}" opacity="0.85"/>`;
    for (let j = 0; j < 3; j++) { const x0 = q.x + (j - 1) * r * 0.6, len = (60 + 120 * hash(k * 4 + j)) * q.s; s += `<path d="${LJ.taper([[x0, q.y + r * 0.3], [x0 + 4, q.y + r * 0.3 + len / 2], [x0 - 2, q.y + r * 0.3 + len]], 6 * q.s * 3 + 1, 1, 0, k + j)}" fill="${M.moss}"/>`; }
  }
  return s;
}

// ---- moss cushion (screen px r): a flat dome with a dark underside, a lit crown, bobbles, and hanging fern fronds (stem + leaflet pairs) that sway
const leafP = (x, y, ang, len, wid) => { const c = Math.cos(ang), s_ = Math.sin(ang), px = -s_, py = c; return `M${n(x)},${n(y)} Q${n(x + c * len * 0.5 + px * wid)},${n(y + s_ * len * 0.5 + py * wid)} ${n(x + c * len)},${n(y + s_ * len)} Q${n(x + c * len * 0.5 - px * wid)},${n(y + s_ * len * 0.5 - py * wid)} ${n(x)},${n(y)}Z`; };
function frondHang(x0, y0, len, w0, seed, sw = 0) {
  const P = [[x0, y0], [x0 + sw * 0.4 + jit(seed, len * 0.06), y0 + len * 0.5], [x0 + sw + jit(seed + 1, len * 0.1), y0 + len]]; let s = `<path d="${LJ.taper(P, w0, 0.8, 0, seed)}" fill="${inkc(M.fern, 0.3)}"/>`; const N = 7;
  for (let m = 1; m <= N; m++) { const u = m / (N + 1), px = u < 0.5 ? lerp(P[0][0], P[1][0], u * 2) : lerp(P[1][0], P[2][0], u * 2 - 1), py = lerp(y0, y0 + len, u), L = len * 0.3 * (1 - u * 0.6), wd = L * 0.2;
    s += `<path d="${leafP(px, py, 0.45, L, wd)}" fill="${m % 2 ? M.fern : M.fernLit}"/><path d="${leafP(px, py, Math.PI - 0.45, L, wd)}" fill="${m % 2 ? M.fernLit : M.fern}"/>`; }
  return s;
}
function cushion(x, y, r, seed, hang = 2) {
  const dome = (cx, cy, rr, sd, col, al = 1) => `<g transform="translate(${n(cx)},${n(cy)}) scale(1.15,0.7) translate(${n(-cx)},${n(-cy)})"><path d="${blobAt(cx, cy, rr, sd, 12, 0.2)}" fill="${col}"${al < 1 ? ` opacity="${al}"` : ""}/></g>`;
  let s = dome(x + r * 0.05, y + r * 0.22, r, seed, inkc(M.moss, 0.55)) + dome(x, y, r, seed + 1, M.moss) + dome(x - r * 0.15, y - r * 0.18, r * 0.62, seed + 2, M.mossLit, 0.9);
  for (let j = 0; j < 5; j++) s += `<circle cx="${n(x + (hash(seed + j * 3) - 0.5) * r * 1.6)}" cy="${n(y - r * 0.25 + (hash(seed + j * 3 + 1) - 0.5) * r * 0.5)}" r="${n(Math.max(1.6, r * 0.09))}" fill="${M.mossLit}"/>`;
  for (let j = 0; j < hang; j++) { const x0 = x + (j - (hang - 1) / 2) * r * 0.9 + jit(seed + j, r * 0.15), len = r * (1.4 + 1.1 * hash(seed + j * 5 + 2)); s += frondHang(x0, y + r * 0.4, len, Math.max(2.4, r * 0.1), seed + j * 13, 3.5 * Math.sin(T * 0.9 + seed + j * 1.7)); }
  return s;
}
// ---- the rock the falls pours out of: dark hollow + the gap's wet hollow, the lip band above, a rock wall each side (boulder rows, cracks, moss), all drawn on the wall plane
function fallsRock() {
  const F = PLAN.FALLS, G = PLAN.GAP, TOP = F.top, X0 = F.x0, X1 = F.x1, WY = -1499; let s = "";
  const wpt = (x, h) => [x, WY, h], wf = (pts, col, a = 1) => fill(poly3(pts.map(([x, h]) => wpt(x, h))), col, a), wl = (pts, col, w, a = 1) => sk(poly3(pts.map(([x, h]) => wpt(x, h))), col, w, a);
  const rA = mix(M.cliff, M.cliffDark, 0.4), rB = mix(M.cliff, M.cliffRock, 0.3), rC = mix(M.cliff, M.cliffLit, 0.12), dk = inkc(M.cliffDark, 0.5), dawn = LJ.dawnOf();
  s += wf([[X0 - 8, 0], [X1 + 8, 0], [X1 + 8, TOP + 130], [X0 - 8, TOP + 130]], M.cliffDark);
  // the gap: a wet hollow (#1a1f2a at the top -> moss-dark at the foot), rock blocks, cracks, green seep, sliding wet glints; her dim shape is painted over it by F2
  { const gp = poly3(gapPts(0, 7)), gd = D(gp); let inner = "";
    for (let k = 0; k < 10; k++) { const h0 = lerp(G.h0 - 30, G.h1 + 30, k / 10), h1 = lerp(G.h0 - 30, G.h1 + 30, (k + 1) / 10 + 0.02), u = 1 - k / 9; inner += wf([[G.x0 - 20, h0], [G.x1 + 20, h0], [G.x1 + 20, h1], [G.x0 - 20, h1]], mix(M.gapHollow, mix(M.moss, M.cliffDark, 0.4), Math.pow(u, 0.8) * 0.92)); }
    for (let k = 0; k < 40; k++) { const x = lerp(G.x0 - 10, G.x1 + 10, hash(k + 500)), h = lerp(G.h0, G.h1, hash(k + 501)), w = 18 + 34 * hash(k + 502), hh = 16 + 34 * hash(k + 503); inner += wf([[x, h], [x + w, h + jit(k, 10)], [x + w * 0.92, h + hh], [x + w * 0.08, h + hh * 0.86]], k % 3 ? mix(M.gapHollow, M.cliffRock, 0.34) : mix(M.gapHollow, M.mossLit, 0.3), 0.62) + wl([[x, h + hh * 0.9], [x + w * 0.5, h + hh], [x + w * 0.92, h + hh * 0.9]], M.gapHollow, 4, 0.7); }
    inner += wf([[G.x0 - 20, G.h0 - 30], [G.x0 + 20, G.h0 - 30], [G.x0 + 20, G.h1 + 30], [G.x0 - 20, G.h1 + 30]], M.fallD, 0.32) + wf([[G.x1 - 20, G.h0 - 30], [G.x1 + 20, G.h0 - 30], [G.x1 + 20, G.h1 + 30], [G.x1 - 20, G.h1 + 30]], M.fallD, 0.32);
    for (let k = 0; k < 11; k++) { const x = lerp(G.x0, G.x1, (k + 0.5) / 11 + jit(k + 520, 0.05)), h0 = lerp(G.h0 + 60, G.h1 - 60, hash(k + 521)); inner += wl([[x, h0], [x + jit(k + 1, 12), h0 - 50], [x + jit(k + 2, 16), h0 - 100], [x + jit(k + 6, 20), h0 - 160]], mix(M.gapHollow, M.cliffRock, 0.35), 2.6, 0.75); }
    for (let k = 0; k < 7; k++) { const x = lerp(G.x0 + 12, G.x1 - 12, hash(k + 540)), h = lerp(G.h0 + 20, G.h1 - 60, fr(hash(k + 541) + T * 0.12 * (0.6 + hash(k + 542)))); inner += wl([[x, h], [x + 4, h - 50]], M.fallM, 2.4, 0.2 + 0.2 * Math.sin(T * 1.3 + k * 2.1) ** 2); }
    for (let k = 0; k < 12; k++) { const q = CAM.project(wpt(lerp(G.x0, G.x1, hash(k + 560)), lerp(G.h0, G.h0 + 260, hash(k + 561)))); if (q.z > 30) inner += cushion(q.x, q.y, 20 * q.s, 570 + k * 7, 0).replace(/<g transform/g, "<g opacity=\"0.85\" transform").slice(0); }
    s += clipG(gd, inner); }
  // the lip band: dark rock 82-130 cm (60-90 px) above the falls, a lit top, a ragged overhang, drip lumps
  { const lo = [], hi = []; for (let x = X0 - 190; x <= X1 + 190; x += 16) { const i = Math.round(x / 16); lo.push([x, TOP + 38 + 14 * Math.sin(x * 0.045) + jit(i + 600, 14)]); hi.push([x, TOP + 135 + 22 * Math.sin(x * 0.03 + 1) + jit(i + 700, 12)]); }
    s += wf([...lo, ...hi.slice().reverse()], rA) + wf([...lo, ...lo.map(([x, h]) => [x, h + 26]).reverse()].map(([x, h], i, A) => i < A.length / 2 ? [x, h + 2] : [x, h]), dk, 0.0);
    s += wf([...hi.map(([x, h]) => [x, h - 26]), ...hi.slice().reverse()], mix(M.cliffRock, M.cliffLit, 0.5), 0.45 * (1 - dawn * 0.5)) + wl(hi.map(([x, h]) => [x, h - 2]), mix(M.cliffRock, M.cliffLit, 0.6), 4, 0.8);
    s += wl(lo.map(([x, h]) => [x, h - 7]), M.cliffDark, 11, 0.55) + wl(lo, dk, 3, 0.85);
    for (let i = 0; i < 12; i++) { const x = lerp(X0 - 170, X1 + 170, (i + 0.5 + jit(i + 31, 0.2)) / 12), h = TOP + 38 + 14 * Math.sin(x * 0.045); s += wf([[x - 12, h + 2], [x + 12, h + 2], [x + jit(i + 4, 4), h - 14 - 10 * hash(i + 7)]], rA) ; }
    for (let i = 0; i < 9; i++) { const x = lerp(X0 - 150, X1 + 150, (i + 0.5) / 9); s += wl([[x, TOP + 48], [x + jit(i + 4, 14), TOP + 90], [x + jit(i + 5, 18), TOP + 125]], dk, 3, 0.7); }
    for (let i = 0; i < 8; i++) { const x = lerp(X0 - 150, X1 + 150, hash(i + 770)), q = CAM.project(wpt(x, TOP + 120)); if (q.z > 30) s += `<path d="${blobAt(q.x, q.y, 14 * q.s, 780 + i, 7, 0.25)}" fill="${M.cliffRock}" opacity="0.5"/>`; } }
  // a rock wall each side: boulder rows with slanted joints, lit tops, dark crevices, cracks, lichen, wet streaks near the water, moss on the ledges
  const wall = (xo, xi, sd, side) => {
    let w = "", h = 0, row = 0;
    while (h < TOP + 140) { const bh = 55 + 135 * hash(sd + row * 3), xa = xo + jit(sd + row * 5 + 1, 14), xb = xi + side * jit(sd + row * 5 + 2, 12), h1 = Math.min(h + bh, TOP + 140), sl = jit(sd + row * 3 + 1, 18), cut = lerp(xa, xb, 0.28 + 0.44 * hash(sd + row * 3 + 2)), cs = jit(sd + row * 3 + 7, 22);
      const t0 = [rA, rB, rC][(row + (side > 0 ? 0 : 1)) % 3], t1 = [rB, rC, rA][(row + 2) % 3];
      w += wf([[xa, h], [cut + cs, h + sl], [cut, h1 + sl], [xa, h1]], t0) + wf([[cut + cs, h + sl], [xb, h], [xb - side * 4, h1], [cut, h1 + sl]], t1);
      w += wl([[cut + cs, h + sl], [cut, h1 + sl]], dk, 4, 0.8) + wl([[xa, h1 - 2], [(xa + cut) / 2, h1 + sl * 0.5], [cut, h1 + sl]], M.cliffDark, 8, 0.4) + wl([[cut, h1 + sl], [(cut + xb) / 2, h1 - 2], [xb, h1]], M.cliffDark, 8, 0.4);
      w += wl([[xa + 4, h + 4], [(xa + cut) / 2, h + sl * 0.5 + 4], [cut + cs, h + sl + 3]], mix(M.cliffRock, M.cliffLit, 0.35), 4, 0.55 * (1 - dawn * 0.5));
      for (let c = 0; c < 2; c++) { const cx = lerp(xa, xb, 0.15 + 0.7 * hash(sd + row * 7 + c)); w += wl([[cx, h1 - 4], [cx + jit(sd + row * 7 + c + 1, 10), (h + h1) / 2 + 10], [cx + jit(sd + row * 7 + c + 2, 14), (h + h1) / 2 - 10], [cx + jit(sd + row * 7 + c + 3, 16), h + 6]], dk, 3, 0.75); }
      for (let c = 0; c < 4; c++) { const q = CAM.project(wpt(lerp(xa, xb, hash(sd + row * 11 + c)), lerp(h, h1, hash(sd + row * 11 + c + 1)))); if (q.z > 30) w += `<circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(Math.max(1.8, 5 * q.s))}" fill="${M.lichen}" opacity="0.7"/>`; }
      h = h1; row++; }
    w += wf([[xi - side * 45, 0], [xi, 0], [xi, TOP + 140], [xi - side * 45, TOP + 140]], M.cliffDark, 0.4);
    for (let k = 0; k < 5; k++) { const x = xi - side * (10 + 40 * hash(sd + k + 80)), h0 = 150 + 700 * hash(sd + k + 81); w += wl([[x, h0], [x + jit(sd + k, 5), h0 - 120 - 100 * hash(sd + k + 82)]], M.fallM, 3.2, 0.35); }
    return w;
  };
  s += wall(X0 - 190, X0 + 6, 900, 1) + wall(X1 + 190, X1 - 6, 950, -1);
  [[X0 - 150, 335], [X0 - 40, 520], [X0 - 90, 770], [X0 - 20, TOP + 38], [X0 - 140, TOP + 40], [X1 + 20, 440], [X1 + 110, 690], [X1 + 40, TOP + 38], [X1 + 140, TOP + 36], [X1 + 90, 160], [X0 - 60, 160], [X1 + 15, 880]].forEach(([x, h], i) => { const q = CAM.project(wpt(x, h)); if (q.z > 30) s += cushion(q.x, q.y, (26 + 16 * hash(i + 910)) * q.s, 920 + i * 7, 2); });
  return s;
}
// ---- the lit face: a rock rim, the gold over it, ledge steps with lit lips, jagged cracks (3 px), 4 wet streaks (20-40 px), chips, lichen, cushions on the top + right edges
function litFace(litPoly) {
  const d = LJ.smoothPath(litPoly, true, 0.45), litCol = M.cliffLit, pj = (u, h) => CAM.project(wallPt(u, h)); let s = "";
  s += `<path d="${d}" fill="${M.cliffRock}" stroke="${M.cliffRock}" stroke-width="44" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${inkc(M.cliffRock, 0.35)}" stroke-width="58" stroke-linejoin="round" opacity="0.25"/><path d="${d}" fill="${litCol}"/>`;
  let inner = `<path d="${d}" fill="none" stroke="${mix(litCol, M.cliffRock, 0.7)}" stroke-width="64" opacity="0.5"/><path d="${d}" fill="none" stroke="${mix(litCol, M.cliffRock, 0.9)}" stroke-width="26" opacity="0.4"/>`;
  const st = (pts, col, al) => fill(pts.map(([u, h]) => { const q = pj(u, h); return [q.x, q.y]; }), col, al), stl = (pts, col, w, al) => sk(pts.map(([u, h]) => { const q = pj(u, h); return [q.x, q.y]; }), col, w, al);
  // ledge steps: a lit lip on top, a shaded face below, a dark crevice under (9 of them, slanted, broken)
  for (let k = 0; k < 9; k++) { const u0 = 1.55 + 0.9 * hash(k + 1000) , u1 = u0 + 0.5 + 0.6 * hash(k + 1001), h = 110 + 800 * (k + hash(k + 1002) * 0.8) / 9, sl = jit(k + 1004, 30), th = 40 + 40 * hash(k + 1003);
    inner += st([[u0, h], [(u0 + u1) / 2, h + sl * 0.5 + 10], [u1, h + sl], [u1, h + sl - th], [(u0 + u1) / 2, h + sl * 0.5 - th - 6], [u0, h - th]], mix(litCol, M.cliffRock, 0.3), 0.35)
      + stl([[u0, h], [(u0 + u1) / 2, h + sl * 0.5 + 10], [u1, h + sl]], mix(litCol, "#ffffff", 0.45), 5, 0.65) + stl([[u0, h - 4], [(u0 + u1) / 2, h + sl * 0.5 + 5], [u1, h + sl - 4]], mix(M.cliffRock, LJ.INK, 0.5), 3, 0.7)
      + stl([[u0 + 0.03, h - th - 2], [(u0 + u1) / 2, h + sl * 0.5 - th - 8], [u1 - 0.03, h + sl - th - 2]], mix(M.cliffRock, LJ.INK, 0.3), 6, 0.32); }
  for (let k = 0; k < 44; k++) { const u = 1.6 + 1.45 * hash(k + 1100), h = 60 + 860 * hash(k + 1101), w = 0.03 + 0.05 * hash(k + 1102), hh = 14 + 30 * hash(k + 1103), dk = k % 3;
    inner += st([[u, h], [u + w, h + jit(k, 8)], [u + w * 0.9, h + hh], [u + w * 0.1, h + hh * 0.8]], dk ? mix(litCol, M.cliffRock, 0.45) : mix(litCol, "#ffffff", 0.2), dk ? 0.3 : 0.28); }
  // 7 cracks, jagged (angular zig-zags), a light lip under each, a side branch
  for (let k = 0; k < 7; k++) { let u = 1.75 + 1.25 * hash(k + 1200), h = 900 - 90 * hash(k + 1201) - (k % 3) * 160; const pts = [[u, h]], L = 6 + (k % 3);
    for (let i = 0; i < L; i++) { u += jit(k * 9 + i, 0.05); h -= 28 + 42 * hash(k * 5 + i + 1210); pts.push([u, h]); if (i % 2) { u += (i % 4 === 1 ? 1 : -1) * 0.03; pts.push([u, h - 6]); } }
    const sc = pts.map(([uu, hh]) => { const q = pj(uu, hh); return [q.x, q.y]; }); inner += sk(sc.map((p) => [p[0] + 2.5, p[1] + 2]), mix(litCol, "#ffffff", 0.4), 2, 0.55) + sk(sc, mix(M.cliffRock, LJ.INK, 0.55), 3, 0.92);
    const b = Math.min(sc.length - 1, 2 + (k % 2)), pb = sc[b], sg = k % 2 ? 1 : -1; inner += sk([pb, [pb[0] + sg * 14, pb[1] + 16], [pb[0] + sg * 10, pb[1] + 34], [pb[0] + sg * 28, pb[1] + 52]], mix(M.cliffRock, LJ.INK, 0.55), 2.4, 0.85); }
  // 4 wet streaks, 20-40 px wide: darker damp rock, a pale sheen, a bead of water sliding down, a damp patch at the foot
  for (let k = 0; k < 4; k++) { const u = [1.95, 2.35, 2.72, 2.98][k], h0 = [880, 860, 910, 780][k], len = [430, 540, 400, 470][k], wpx = [34, 26, 40, 22][k], pts = [pj(u, h0), pj(u + 0.02, h0 - len * 0.5), pj(u - 0.01, h0 - len)].map((q) => [q.x, q.y]);
    inner += `<path d="${LJ.taper(pts, wpx, wpx * 0.5, 0.2, 1300 + k)}" fill="${mix(litCol, M.cliffRock, 0.7)}" opacity="0.7"/><path d="${LJ.taper(pts.map((p) => [p[0] - wpx * 0.25, p[1]]), wpx * 0.2, 0.6, 0, 1310 + k)}" fill="${M.fallM}" opacity="${n(0.3 + 0.15 * Math.sin(T * 0.9 + k * 1.7))}"/>`;
    const u2 = fr(T / 1.7 + k * 0.27), dp = pj(u + 0.005, h0 - 60 - (len - 80) * u2); inner += `<ellipse cx="${n(dp.x - wpx * 0.25)}" cy="${n(dp.y)}" rx="2.6" ry="${n(4.5 + 3 * u2)}" fill="${M.fallW}" opacity="${n(0.8 * Math.sin(Math.PI * u2))}"/>`;
    const bq = pts[2]; inner += `<path d="${blobAt(bq[0], bq[1], wpx * 1.1, 1320 + k, 9, 0.25)}" fill="${mix(litCol, M.cliffRock, 0.65)}" opacity="0.5"/>`; }
  for (let k = 0; k < 16; k++) { const u = 1.65 + 1.4 * hash(k + 1400), h = 80 + 820 * hash(k + 1401), q = pj(u, h); for (let j = 0; j < 5; j++) inner += `<circle cx="${n(q.x + jit(k * 9 + j, 12))}" cy="${n(q.y + jit(k * 9 + j + 4, 9))}" r="${n(1.8 + 2 * hash(k * 9 + j + 8))}" fill="${M.lichen}" opacity="0.8"/>`; }
  s += clipG(d, inner);
  // cushions on the TOP edge and the RIGHT edge of the lit face
  const cu = []; for (let i = 0; i < 9; i++) cu.push([1.78 + i * 0.16 + jit(i + 1500, 0.03), 925 + 40 * Math.sin(i * 1.3) + jit(i + 1510, 20)]);
  for (let i = 0; i < 6; i++) cu.push([3.03 + jit(i + 1520, 0.03), 140 + i * 135 + jit(i + 1530, 30)]);
  cu.forEach(([u, h], i) => { const q = pj(u, h); if (q.z > 30) s += cushion(q.x, q.y, (22 + 22 * hash(i + 1540)) * q.s, 1550 + i * 7, 1 + (i % 2)); });
  return s;
}
// ---- cedar roots clinging to the cliff at both frame edges: thick knuckles at the top, tapered, branching, bark lines, moss
function wallRoots() {
  let s = ""; const C = PLAN.CLIFF_H;
  const R = [[1.34, 1000, 360, 0], [1.42, 1000, 300, 1], [1.5, 980, 230, 2], [3.78, 1040, 420, 3], [3.84, 1040, 330, 4], [3.72, 1040, 250, 5], [4.02, 1030, 380, 6]];
  R.forEach(([u, h0, len, k], i) => { const wob = (h) => 18 * Math.sin(h * 0.012 + k * 1.9) + 9 * Math.sin(h * 0.031 + k), P = []; for (let j = 0; j <= 6; j++) { const h = h0 - len * j / 6, q = CAM.project(wallPt(u, h)); if (q.z < 30) return; P.push([q.x + wob(h) * q.s, q.y]); }
    const q0 = CAM.project(wallPt(u, h0)), w0 = 22 * q0.s;
    s += `<path d="${LJ.taper(P, w0, 2, 0.15, 1700 + k)}" fill="${inkc(M.trunk, 0.35)}"/><path d="${LJ.taper(P.map((p) => [p[0] - w0 * 0.2, p[1]]), w0 * 0.4, 1.4, 0, 1710 + k)}" fill="${M.trunkLit}" opacity="${n(0.7 - 0.4 * LJ.dawnOf())}"/>`;
    for (let b = 1; b <= 2; b++) { const pb = P[b + 1], sg = (b + k) % 2 ? 1 : -1, bl = len * 0.35 * q0.s; s += `<path d="${LJ.taper([pb, [pb[0] + sg * bl * 0.4, pb[1] + bl * 0.3], [pb[0] + sg * bl * 0.55, pb[1] + bl * 0.75]], w0 * 0.4, 1.5, 0, 1720 + k * 3 + b)}" fill="${inkc(M.trunk, 0.35)}"/>`; }
    for (let b = 0; b < 4; b++) { const a = P[b], c = P[b + 1]; s += sk([[a[0] - w0 * 0.1, a[1]], [c[0] - w0 * 0.1, c[1]]], inkc(M.trunk, 0.7), 2, 0.5); }
    s += cushion(P[0][0], P[0][1] + 4, 16 * q0.s, 1730 + k * 5, 0); });
  return s;
}

// ================================================================ ground, ferns, trunks, shelf, block, path
const GROUND = [[-1500, 1100], ...PLAN.FOREST[0], ...PLAN.CHAIN, ...PLAN.FOREST[1].slice(0, 3), [1500, 1100]];
function ground() {
  const gh = PLAN.GROUND_H; let s = fill(poly3(GROUND.map(([x, y]) => [x, y, gh])), inkc(M.moss, 0.12));
  // the packed-earth clearing round the chopping block + the path down the slope
  s += fill(poly3(ring3(-600, -70, gh + 0.5, 230, 150, 16, 41, 0.12)), mix(M.soil, M.rock, 0.35), 0.9);
  const Pa = PLAN.PATH, w = 60; const pl = [], pr_ = []; Pa.forEach((p, i) => { const a = Pa[Math.max(0, i - 1)], b = Pa[Math.min(Pa.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; pl.push([p[0] - dy / l * w, p[1] + dx / l * w, gh + 0.6]); pr_.push([p[0] + dy / l * w, p[1] - dx / l * w, gh + 0.6]); });
  s += fill(poly3([...pl, ...pr_.reverse()]), mix(M.soil, M.rock, 0.3), 0.95);
  for (let i = 0; i < 380; i++) {   // moss + light patches (3D ellipses on the bank)
    const x = lerp(-1450, 1450, hash(i * 3 + 100)), y = lerp(-1450, 1050, hash(i * 3 + 101)); if (hash(i + 55) < 0.6 && Math.hypot(x + 300, y + 300) > 900) continue; if (!inPoly(x, y, GROUND) || inPoly(x, y, PLAN.SHORE)) continue;
    const c = hash(i + 7), col = c < 0.4 ? M.mossLit : c < 0.7 ? M.moss : c < 0.85 ? M.rockDark : mix(M.rock, M.moss, 0.5); s += fill(poly3(ring3(x, y, gh + 0.4, 25 + 55 * hash(i + 11), 14 + 30 * hash(i + 12), 10, i * 5, 0.2)), col, 0.5);
  }
  s += groundDetail();
  return s;
}
function frond(x, y, h, L, ang, seed, lit) {
  const a = CAM.project([x, y, h]); if (a.z < 30) return "";
  const m = CAM.project([x + Math.cos(ang) * L * 0.45, y + Math.sin(ang) * L * 0.45, h + L * 0.62]), e = CAM.project([x + Math.cos(ang) * L, y + Math.sin(ang) * L, h + L * 0.4]);
  const pts = [[a.x, a.y], [m.x, m.y], [e.x, e.y]], w0 = Math.max(2, L * 0.16 * a.s);
  return `<path d="${LJ.taper(pts, w0, 1, 0, seed)}" fill="${M.fern}"/>` + (lit ? `<path d="${LJ.taper(pts.map((p) => [p[0] - w0 * 0.12, p[1]]), w0 * 0.45, 0.6, 0, seed + 1)}" fill="${M.fernLit}" opacity="0.85"/>` : "");
}
function fern(x, y, h, sc, seed) {
  const q = CAM.project([x, y, h]); if (q.z < 30 || q.x < -250 || q.x > W + 250) return "";
  let s = ""; const N = 8; for (let i = 0; i < N; i++) s += frond(x, y, h, 78 * sc * (0.7 + 0.5 * hash(seed + i)), (i / N) * TAU + jit(seed + i * 3, 0.4), seed + i * 11, hash(seed + i + 5) > 0.35);
  if (hash(seed + 99) > 0.45) { const top = CAM.project([x + jit(seed + 90, 15), y + jit(seed + 91, 15), h + 85 * sc]), r = Math.max(2.5, 5 * q.s * sc);
    s += sk([[q.x, q.y], [top.x, top.y]], M.fern, Math.max(1.5, 2.2 * q.s)) + [0, 1, 2, 3].map((j) => `<circle cx="${n(top.x + jit(seed + j * 4, 8 * q.s * sc))}" cy="${n(top.y + jit(seed + j * 4 + 1, 8 * q.s * sc))}" r="${n(r)}" fill="${M.berry}"/>`).join(""); }
  return s;
}
const FERNS = (() => { const out = []; for (let i = 0; i < 70; i++) { const x = lerp(-1300, 1300, hash(i * 7 + 300)), y = lerp(-1400, 1000, hash(i * 7 + 301)); if (!inPoly(x, y, GROUND) || inPoly(x, y, PLAN.SHORE) || inPoly(x, y, PLAN.SHELF)) continue; const dx = x - PLAN.POOL_C[0], dy = y - PLAN.POOL_C[1]; if (Math.hypot(dx * 0.8, dy) > 900 && hash(i + 5) > 0.35) continue; if (Math.hypot(x + 600, y + 70) < 260) continue; out.push([x, y, 0.7 + 0.8 * hash(i + 9), i]); }
  // fixed foreground clumps at the shelf's corners
  out.push([380, -150, 1.5, 901], [-470, -150, 1.4, 902], [-470, -430, 1.0, 903], [-60, -150, 1.0, 907], [-300, -470, 1.2, 904], [-112, -540, 0.9, 905], [-210, -425, 0.8, 906], [690, -1492, 1.5, 908], [770, -1450, 1.3, 909], [905, -1330, 1.5, 910], [-210, -1478, 1.3, 911], [-120, -1440, 1.0, 912]);
  return out; })();
const margin = (q) => q.x < 190 || q.x > 890;
function ferns(front) {
  const gh = PLAN.GROUND_H; return FERNS.map(([x, y, sc, sd]) => { const q = CAM.project([x, y, gh]); if (q.z < 30) return ""; const fg = margin(q) && q.z < 700; return fg === front ? { q, s: fern(x, y, gh, sc, sd) } : ""; })
    .filter((e) => e && e.s).sort((a, b) => b.q.z - a.q.z).map((e) => e.s).join("");
}
function trunk(x, y, r, seed) {
  const th = rad(V.yaw), rx = -Math.sin(th), ry = Math.cos(th), q0 = CAM.project([x, y, 20]); if (q0.z < 40) return "";
  const P = (dx, h, k) => CAM.project([x + rx * dx * k, y + ry * dx * k, h]), top = 2900, kt = 0.66;
  const bl = P(-r, 20, 1), br = P(r, 20, 1), tl = P(-r, top, kt), tr = P(r, top, kt); let s = "";
  if (Math.max(tl.x, bl.x) < -150 || Math.min(tr.x, br.x) > W + 150) return "";
  s += fill([[bl.x, bl.y], [br.x, br.y], [tr.x, tr.y], [tl.x, tl.y]], M.trunk);
  const m1 = P(-r * 0.15, 20, 1), m2 = P(-r * 0.15, top, kt); s += fill([[bl.x, bl.y], [m1.x, m1.y], [m2.x, m2.y], [tl.x, tl.y]], M.trunkLit, 0.9 - 0.4 * LJ.dawnOf());
  for (let k = 0; k < 7; k++) { const o = -0.85 + 1.7 * hash(seed + k), a = P(o * r, 20, 1), b = P(o * r + jit(seed + k + 9, r * 0.1), 200 + 1900 * hash(seed + k + 4), lerp(1, kt, 0.4)); s += sk([[a.x, a.y], [b.x, b.y]], inkc(M.trunk, 0.6), Math.max(1.4, 3 * q0.s), 0.5); }
  for (let k = 0; k < 16; k++) { const o = -0.92 + 1.84 * hash(seed + k + 40), a = P(o * r, 20, 1), m = P(o * r + jit(seed + k + 50, r * 0.08), 400 + 700 * hash(seed + k + 41), lerp(1, kt, 0.2)), b = P(o * r + jit(seed + k + 60, r * 0.1), 900 + 1700 * hash(seed + k + 42), lerp(1, kt, 0.5)); s += sk([[a.x, a.y], [m.x, m.y], [b.x, b.y]], k % 3 ? inkc(M.trunk, 0.55) : M.trunkLit, Math.max(1.6, (2 + 4 * hash(seed + k + 43)) * q0.s), k % 3 ? 0.55 : 0.4); }
  for (let k = 0; k < 6; k++) { const o = -0.8 + 1.5 * hash(seed + k + 70), hh = 30 + 240 * hash(seed + k + 71), pq = P(o * r, hh, 1); s += cushion(pq.x, pq.y, (10 + 9 * hash(seed + k + 72)) * q0.s, seed + k * 19, 0); }
  { const base = CAM.project([x, y, 20]); for (let a = 0; a < 7; a++) { const ang = (a / 7) * TAU + 0.3 + jit(seed + a, 0.2), cx = V.C[0] - x, cy = V.C[1] - y, dl = Math.hypot(cx, cy) || 1; if (Math.cos(ang) * cx / dl + Math.sin(ang) * cy / dl < -0.3) continue;
      const pts = [[0.8, 70], [1.35, 34], [2.0, 22], [2.8, 12]].map(([k2, h2]) => { const e = CAM.project([x + Math.cos(ang + 0.15 * k2) * r * k2, y + Math.sin(ang + 0.15 * k2) * r * k2, h2]); return [e.x, e.y]; }), w0 = r * 0.55 * base.s;
      s += `<path d="${LJ.taper(pts, w0, 2, 0.1, seed + a * 5)}" fill="${inkc(M.trunk, 0.3)}"/><path d="${LJ.taper(pts.map((p) => [p[0] - w0 * 0.15, p[1] - w0 * 0.1]), w0 * 0.35, 1.2, 0, seed + a * 5 + 1)}" fill="${M.trunkLit}" opacity="0.6"/>`; } }
  for (let c = 0; c < 4; c++) { const ct = CAM.project([x + jit(seed + c, 120), y + jit(seed + c + 7, 120), 2300 + 300 * c % 2 * 1 + 120 * c]); if (ct.y > -400 && ct.y < H) { const rr = (260 + 80 * hash(seed + c)) * ct.s; s += `<path d="${scallop(ct.x, ct.y, rr, seed + c, 10, 0.18)}" fill="${c % 2 ? M.needle : inkc(M.needle, 0.2)}"/><path d="${scallop(ct.x - rr * 0.1, ct.y - rr * 0.18, rr * 0.7, seed + c + 3, 8, 0.2)}" fill="${M.needleLit}" opacity="0.85"/>`; } }
  return s;
}
function trunks(front) {
  return PLAN.TRUNKS.map(([x, y, r], i) => { const q = CAM.project([x, y, 20]); if (q.z < 40) return null; const fg = margin(q) && q.z < 1000; return fg === front ? { q, s: trunk(x, y, r, 600 + i * 13) } : null; })
    .filter((e) => e && e.s).sort((a, b) => b.q.z - a.q.z).map((e) => e.s).join("");
}
// rock face of the shelf (u along the face, h up): strata lines, jagged cracks with a pale lip, chips, lichen, algae drips
function faceDetail(a, b, sh, fl, sd) {
  const fp = (u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), h]; let s = "";
  for (let r = 0; r < 4; r++) { const pts = []; for (let j = 0; j <= 10; j++) { const u = j / 10; pts.push(fp(u, 10 + r * 6.5 + 1.6 * Math.sin(u * 9 + r + sd) + jit(sd + r * 20 + j, 0.8))); } s += sk(scr(pts), r % 2 ? M.rockLit : inkc(M.rockDark, 0.5), 2 + (r % 2), r % 2 ? 0.35 : 0.5); }
  const nc = Math.max(2, Math.round(fl / 26));
  for (let k = 0; k < nc; k++) { const u = (k + 0.15 + 0.7 * hash(sd + k + 5)) / nc, pts = [fp(u, sh - 1)]; let uu = u, hh = sh - 1; for (let j = 0; j < 4; j++) { uu += jit(sd + k * 7 + j, 0.012); hh -= 4 + 5 * hash(sd + k * 7 + j + 1); pts.push(fp(uu, Math.max(2, hh))); }
    const sp = scr(pts); s += sk(sp.map((p) => [p[0] + 2, p[1]]), M.rockLit, 1.8, 0.45) + sk(sp, inkc(M.rockDark, 0.65), 2.8, 0.9); }
  for (let k = 0; k < Math.max(2, Math.round(fl / 22)); k++) { const u = hash(sd + k + 30), w = 0.012 + 0.03 * hash(sd + k + 31), h0 = 4 + 22 * hash(sd + k + 32); s += fill(scr([fp(u, h0), fp(u + w, h0 + 1), fp(u + w * 0.9, h0 + 5), fp(u + w * 0.1, h0 + 4.5)]), k % 2 ? M.rockLit : inkc(M.rockDark, 0.4), 0.35); }
  for (let k = 0; k < Math.max(1, Math.round(fl / 60)); k++) { const q = CAM.project(fp(hash(sd + k + 40), 18 + 10 * hash(sd + k + 41))); if (q.z < 30) continue; for (let j = 0; j < 5; j++) s += `<circle cx="${n(q.x + jit(sd + k * 9 + j, 12))}" cy="${n(q.y + jit(sd + k * 9 + j + 4, 8))}" r="${n(1.8 + 2 * hash(sd + k * 9 + j + 8))}" fill="${M.lichen}" opacity="0.75"/>`; }
  for (let k = 0; k < Math.max(2, Math.round(fl / 40)); k++) { const u = hash(sd + k + 50), g = fr(T * 0.2 + hash(sd + k + 51)); s += sk(scr([fp(u, sh - 2), fp(u + 0.003, 14 + 12 * g)]), M.moss, 3, 0.5) + `<circle cx="${n(CAM.project(fp(u, 8 + 18 * (1 - g))).x)}" cy="${n(CAM.project(fp(u, 8 + 18 * (1 - g))).y)}" r="2" fill="${M.fallM}" opacity="${n(0.6 * Math.sin(Math.PI * g))}"/>`; }
  return s;
}
function shelf() {
  const SH = PLAN.SHELF, sh = PLAN.SHELF_H, C = CAM.C ?? V.C; let s = "";
  const faces = []; SH.forEach((a, i) => { const b = SH[(i + 1) % SH.length], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; const ex = b[0] - a[0], ey = b[1] - a[1], nx = ey, ny = -ex, vx = V.C[0] - mx, vy = V.C[1] - my;
    if ((nx * vx + ny * vy) * Math.sign(shelfArea()) > 0) faces.push([a, b, CAM.depth([mx, my, 10])]); });
  faces.sort((p, q) => q[2] - p[2]);
  for (const [a, b] of faces) { const f = poly3([[a[0], a[1], sh], [b[0], b[1], sh], [b[0], b[1], -5], [a[0], a[1], -5]]); s += fill(f, M.rockDark) + fill(poly3([[a[0], a[1], sh], [b[0], b[1], sh], [b[0], b[1], sh * 0.62], [a[0], a[1], sh * 0.62]]), mix(M.rockDark, M.rock, 0.4), 0.9);
    const fw = (u0, u1, h0, h1, col, al) => fill(poly3([[lerp(a[0], b[0], u0), lerp(a[1], b[1], u0), h0], [lerp(a[0], b[0], u1), lerp(a[1], b[1], u1), h0], [lerp(a[0], b[0], u1), lerp(a[1], b[1], u1), h1], [lerp(a[0], b[0], u0), lerp(a[1], b[1], u0), h1]]), col, al), fl = Math.hypot(b[0] - a[0], b[1] - a[1]), sdx = Math.round(a[0] * 3 + a[1]);
    for (let r = 0; r < 3; r++) { const h0 = 6 + r * 7.5; s += fw(0, 1, h0, h0 + 1.6, M.rockLit, 0.3) + fw(0, 1, h0 + 1.6, h0 + 3, M.rockDark, 0.35); }
    for (let k = 0; k < Math.max(2, Math.round(fl / 40)); k++) { const u = (k + 0.2 + 0.6 * hash(sdx + k)) / Math.max(2, Math.round(fl / 40)), hh = 8 + 18 * hash(sdx + k + 1); s += fw(u, u + 6 / fl, 6, 30, inkc(M.rockDark, 0.4), 0.55) + sk(scr([[lerp(a[0], b[0], u), lerp(a[1], b[1], u), 28], [lerp(a[0], b[0], u) + jit(sdx + k, 4), lerp(a[1], b[1], u), hh]]), inkc(M.rockDark, 0.6), 2.4, 0.8); }
    s += fw(0, 1, 0, 9, mix(M.poolDeep, M.rockDark, 0.4), 0.78) + fw(0, 1, 9, 14, M.moss, 0.3);
    { const wv = []; for (let j = 0; j <= 14; j++) { const u = j / 14; wv.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u), 9 + 1.6 * Math.sin(u * 22 + T * 2.2)]); } s += sk(scr(wv), M.poolPale, clamp(2.6 * CAM.project([a[0], a[1], 0]).s, 1.6, 5), 0.8); }
    s += faceDetail(a, b, sh, fl, sdx);
    s += sk(scr([[a[0], a[1], 2], [b[0], b[1], 2]]), M.poolPale, clamp(3.5 * CAM.project([a[0], a[1], 0]).s, 2, 7), 0.7); }
  const top = poly3(SH.map(([x, y]) => [x, y, sh])), d = D(top);
  let inner = "";
  for (let i = 0; i < 22; i++) { const x = lerp(-450, -20, hash(i * 3 + 500)), y = lerp(-415, -190, hash(i * 3 + 501)); if (!inPoly(x, y, SH)) continue; const c = hash(i + 3); inner += fill(poly3(ring3(x, y, sh, 30 + 50 * hash(i + 2), 20 + 28 * hash(i + 4), 9, i * 7, 0.2)), c < 0.45 ? M.rockLit : c < 0.75 ? mix(M.rock, M.rockDark, 0.35) : mix(M.rock, M.moss, 0.6), 0.4); }
  inner += shelfDetail(sh, SH);
  s += `<path d="${d}" fill="${M.rock}"/>` + clipG(d, inner) + shelfMoss();
  s += `<path d="${d}" fill="none" stroke="${LJ.INK}" stroke-width="1.6" stroke-linejoin="round" opacity="0.5"/>`;
  return s;
}
const shelfArea = () => { const P = PLAN.SHELF; let a = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a; };
function cutBlock() {
  const B = PLAN.BLOCK, L = PLAN.LOG, gh = PLAN.GROUND_H; if (O.props === false) return ""; let s = "";
  const q = CAM.project([B.x, B.y, gh]); if (q.z < 40) return "";
  const cyl = (cx, cy, r, h0, h1, body, topc, seed) => { const top = scr(ring3(cx, cy, h1, r, r, 16, seed, 0.03)), bot = scr(ring3(cx, cy, h0, r, r, 16, seed, 0.03)); const hl = hull([...top, ...bot]); return fill(hl, body) + fill(top, topc) + sk([...top, top[0]], inkc(body, 0.6), 1.6, 0.8) + sk(scr(ring3(cx, cy, h1, r * 0.55, r * 0.55, 12, seed + 1, 0.05)).concat([scr(ring3(cx, cy, h1, r * 0.55, r * 0.55, 12, seed + 1, 0.05))[0]]), inkc(topc, 0.35), 1.2, 0.7); };
  s += cyl(B.x, B.y, B.r, gh, gh + B.h, M.stump, M.stumpTop, 700);
  // the log (lying) + split wood
  const a = pr(L.a[0], L.a[1], gh + L.r), b = pr(L.b[0], L.b[1], gh + L.r), rr = L.r * (a.s + b.s) / 2; s += `<path d="${LJ.taper([[a.x, a.y], [b.x, b.y]], rr * 2, rr * 2, 0, 3)}" fill="${M.stump}"/>` + `<ellipse cx="${n(b.x)}" cy="${n(b.y)}" rx="${n(rr * 0.55)}" ry="${n(rr)}" fill="${M.stumpTop}"/>`;
  for (let i = 0; i < 6; i++) { const x = B.x - 90 + i * 14 + jit(i, 8), y = B.y + 70 + jit(i + 4, 18), p = pr(x, y, gh + 8), r2 = 7 * p.s, q2 = pr(x + 30, y + jit(i + 9, 10), gh + 8); s += `<path d="${LJ.taper([[p.x, p.y], [q2.x, q2.y]], r2 * 2, r2 * 1.6, 0, i)}" fill="${i % 2 ? M.stump : mix(M.stump, M.stumpTop, 0.3)}"/>`; }
  return s;
}

// ================================================================ textures: scatter in SCREEN space on a plan plane (the same pixel density in a close and a far view; no flat plane > 300 x 300 px)
function scatter(N, seed, h, inside, fn, P) {
  let s = ""; const all = P ? P.map(([x, y]) => CAM.project([x, y, h])) : null, pts = !all || all.some((q) => q.z < 30) ? [[-40, -40], [W + 40, H + 40]] : all.map((q) => [q.x, q.y]);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  x0 = clamp(x0, -40, W + 40); x1 = clamp(x1, -40, W + 40); y0 = clamp(y0, -40, H + 40); y1 = clamp(y1, -40, H + 40); if (x1 - x0 < 4 || y1 - y0 < 4) return "";
  const cnt = Math.min(N, Math.round(N * (x1 - x0) * (y1 - y0) / (W * H) * 3) + 12);
  for (let i = 0; i < cnt; i++) { const sx = lerp(x0, x1, hash(seed + i * 3)), sy = lerp(y0, y1, hash(seed + i * 3 + 1)), q = unproject(V, sx, sy, h); if (!q.every(Number.isFinite)) continue; const dp = CAM.depth(q); if (dp < 6 || dp > 5000) continue; if (inside && !inside(q[0], q[1])) continue; s += fn(sx, sy, V.F / dp, i, q); }
  return s;
}
const pebble = (x, y, r, sd) => `<ellipse cx="${n(x + r * 0.12)}" cy="${n(y + r * 0.3)}" rx="${n(r)}" ry="${n(r * 0.62)}" fill="${inkc(M.rockDark, 0.4)}" opacity="0.6"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * 0.62)}" fill="${hash(sd) > 0.5 ? mix(M.rock, M.rockDark, 0.3) : mix(M.rock, M.rockLit, 0.2)}"/><ellipse cx="${n(x - r * 0.25)}" cy="${n(y - r * 0.22)}" rx="${n(r * 0.5)}" ry="${n(r * 0.24)}" fill="${M.rockLit}" opacity="0.7"/>`;
// angular crack network on a plan plane (h): w px wide, branches, a light lip under
function crackNet(x, y, h, seed, L, w = 3) {
  let s = "", ang = hash(seed) * 6.28, px = x, py = y; const main = [[px, py]];
  for (let i = 0; i < L; i++) { ang += jit(seed + i * 3, 0.7); const st = 14 + 30 * hash(seed + i * 3 + 1); px += Math.cos(ang) * st; py += Math.sin(ang) * st * 0.9; main.push([px, py]); if (i % 3 === 1) { let bx = px, by = py, ba = ang + (i % 2 ? 1 : -1) * (0.7 + 0.5 * hash(seed + i)); const br = [[bx, by]]; for (let j = 0; j < 3; j++) { ba += jit(seed + i * 9 + j, 0.6); bx += Math.cos(ba) * (10 + 18 * hash(seed + i * 9 + j + 1)); by += Math.sin(ba) * 12; br.push([bx, by]); } const sp = scr(br.map(([a, b]) => [a, b, h])); s += sk(sp, inkc(M.rockDark, 0.55), Math.max(1.6, w * 0.6), 0.8); } }
  const sp = scr(main.map(([a, b]) => [a, b, h])); return s + sk(sp.map((p) => [p[0] + 2, p[1] + 2]), M.rockLit, 2, 0.45) + sk(sp, inkc(M.rockDark, 0.6), w, 0.9);
}
function shelfDetail(sh, SH) {
  const inS = (x, y) => inPoly(x, y, SH); let s = "";
  // flagstone slabs (jittered cells, 6-gons 55-80 cm): each its own tone, a dark joint all round, a pale lip on the sun side
  for (let gx = -480; gx < 40; gx += 62) for (let gy = -440; gy < -170; gy += 56) { const i = Math.round(gx / 62) * 31 + Math.round(gy / 56) * 7, cx = gx + jit(i + 2900, 20), cy = gy + jit(i + 2901, 18); if (!inS(cx, cy)) continue;
    const pts = Array.from({ length: 7 }, (_, j) => { const a = j / 7 * TAU + jit(i + j, 0.25), rr = (34 + 12 * hash(i + j + 2910)); return [cx + Math.cos(a) * rr * 1.1, cy + Math.sin(a) * rr * 0.9, sh + 0.3]; }), sp = scr(pts); if (sp.length < 6) continue;
    const c = hash(i + 2920); s += fill(sp, c < 0.35 ? M.rockLit : c < 0.7 ? mix(M.rock, M.rockDark, 0.3) : mix(M.rock, M.moss, 0.35), 0.3 + 0.15 * hash(i + 2921)) + sk([...sp, sp[0]], inkc(M.rockDark, 0.55), 2.6, 0.55) + sk(sp.slice(3, 6), M.rockLit, 3, 0.5); }
  s += scatter(220, 2000, sh, inS, (x, y, k, i) => { const r = 12 + 34 * hash(i + 2001), c = hash(i + 2002); return `<path d="${blobAt(x, y, r, i * 3 + 2003, 9, 0.28)}" fill="${c < 0.4 ? M.rockLit : c < 0.75 ? mix(M.rock, M.rockDark, 0.35) : mix(M.rock, M.moss, 0.55)}" opacity="${n(0.22 + 0.2 * hash(i + 2004))}"/>`; }, SH);
  for (let i = 0; i < 16; i++) { const x = lerp(-440, -20, hash(i * 5 + 2100)), y = lerp(-410, -195, hash(i * 5 + 2101)); if (inS(x, y)) s += crackNet(x, y, sh, 2110 + i * 17, 5 + (i % 4), 3); }
  s += scatter(70, 2200, sh, inS, (x, y, k, i) => pebble(x, y, 3 + 8 * hash(i + 2201), i + 2202), SH);
  s += scatter(50, 2300, sh, inS, (x, y, k, i) => { let q = ""; const orange = i % 3 === 0; for (let j = 0; j < 6; j++) q += `<circle cx="${n(x + jit(i * 9 + j, 14))}" cy="${n(y + jit(i * 9 + j + 3, 9))}" r="${n(1.6 + 2.2 * hash(i * 9 + j + 6))}" fill="${orange ? M.rockLit : M.lichen}" opacity="0.8"/>`; return q; }, SH);
  // micro rock in px (holds at k 250-330): angular hairline cracks with a lit lip, pits, mineral veins, grain
  s += scatter(95, 2500, sh, inS, (x, y, k, i) => { let px = x, py = y, a = hash(i + 2501) * 6.28; const pts = [[px, py]]; for (let j = 0; j < 3 + (i % 3); j++) { a += jit(i * 5 + j + 2502, 0.9); const L = 16 + 30 * hash(i * 5 + j + 2503); px += Math.cos(a) * L; py += Math.sin(a) * L * 0.7; pts.push([px, py]); }
    return sk(pts.map((p) => [p[0] + 1.6, p[1] + 1.6]), M.rockLit, 1.6, 0.5) + sk(pts, inkc(M.rockDark, 0.6), 2.4, 0.85); }, SH);
  s += scatter(220, 2600, sh, inS, (x, y, k, i) => { const r = 3 + 7 * hash(i + 2601); return `<ellipse cx="${n(x)}" cy="${n(y + 1.5)}" rx="${n(r)}" ry="${n(r * 0.5)}" fill="${M.rockLit}" opacity="0.5"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * 0.45)}" fill="${inkc(M.rockDark, 0.5)}" opacity="0.8"/>`; }, SH);
  s += scatter(60, 2700, sh, inS, (x, y, k, i) => { const L = 40 + 90 * hash(i + 2701), a = (hash(i + 2702) - 0.5) * 0.8; return sk([[x, y], [x + L * 0.5, y + Math.sin(a) * L * 0.4 + jit(i + 2703, 6)], [x + L, y + Math.sin(a) * L * 0.6]], i % 2 ? mix(M.rock, M.rockLit, 0.6) : mix(M.rock, M.rockDark, 0.5), 3 + 3 * hash(i + 2704), 0.4); }, SH);
  s += scatter(260, 2800, sh, inS, (x, y, k, i) => { const w = 2 + 4 * hash(i + 2801); return `<rect x="${n(x)}" y="${n(y)}" width="${n(w * 1.8)}" height="${n(w)}" fill="${i % 2 ? M.rockLit : inkc(M.rockDark, 0.4)}" opacity="${n(0.35 + 0.3 * hash(i + 2802))}" transform="rotate(${n(hash(i + 2803) * 90 - 45)} ${n(x)} ${n(y)})"/>`; }, SH);
  s += scatter(140, 2400, sh, inS, (x, y, k, i) => { const L = 8 + 26 * hash(i + 2401), a = (hash(i + 2402) - 0.5) * 1.4; return sk([[x, y], [x + Math.cos(a) * L, y + Math.sin(a) * L * 0.45]], i % 2 ? M.rockLit : inkc(M.rockDark, 0.4), 1.8 + hash(i + 2403), 0.4); }, SH);
  return s;
}
// moss cushions round the shelf: back + west edges (and small ones elsewhere), none where she lies or on the near wet front edge; px radius capped
function shelfMoss() {
  const SH = PLAN.SHELF, sh = PLAN.SHELF_H, SL = PLAN.SLEEP; let s = ""; const pts = [];
  SH.forEach((a, i) => { const b = SH[(i + 1) % SH.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 70)); for (let j = 0; j < m; j++) pts.push([lerp(a[0], b[0], (j + 0.5) / m), lerp(a[1], b[1], (j + 0.5) / m), i * 7 + j]); });
  pts.forEach(([x, y, k]) => { const q = CAM.project([x, y, sh]); if (q.z < 30 || q.x < -150 || q.x > W + 150) return; if (x > SL.x0 - 60 && x < SL.x1 + 70 && y > SL.y0 - 40 && y < SL.y1 + 60) return; if (x > -250 && y > -260) return; if (hash(k + 9) > 0.7) return;
    const back = y < -380 || x < -400; s += cushion(q.x, q.y, Math.min(60, (back ? 15 + 10 * hash(k + 3) : 8 + 6 * hash(k + 3)) * q.s), 2500 + k * 11, back ? 1 : 0); });
  return s;
}
// the pool: pebbles + fine sliding strands + broad slow bands, all in screen space so no 300 x 300 px of plain water is left
function waterTexture(t, dawn) {
  const Sh = PLAN.SHORE, inP = (x, y) => inPoly(x, y, Sh); let s = "";
  s += scatter(70, 3000, 0, inP, (x, y, k, i) => { const len = (90 + 200 * hash(i + 3001)) * clamp(k * 0.8, 0.5, 2), sl = 14 * Math.sin(t * (0.25 + 0.2 * hash(i + 3002)) + i * 1.9); return `<path d="M${n(x - len / 2 + sl)},${n(y)} q${n(len / 4)},${n(-9)} ${n(len / 2)},0 t${n(len / 2)},0" fill="none" stroke="${i % 2 ? M.poolDeep : M.poolPale}" stroke-width="${n(5 + 6 * hash(i + 3003))}" opacity="${n(i % 2 ? 0.3 : 0.16)}" stroke-linecap="round"/>`; });
  s += scatter(150, 3100, 0, inP, (x, y, k, i) => { const len = 12 + 32 * hash(i + 3101), sp = 10 + 22 * hash(i + 3102), ph = fr(t * sp / 60 + hash(i + 3103)), xx = x + (ph - 0.5) * 60, a = Math.max(0, Math.sin(Math.PI * ph)); return `<path d="M${n(xx - len / 2)},${n(y)} q${n(len / 2)},${n(-3.4)} ${n(len)},0" fill="none" stroke="${M.glint}" stroke-width="${n(2 + 1.6 * hash(i + 3104))}" opacity="${n(a * 0.7)}" stroke-linecap="round"/>`; });
  s += scatter(40, 3200, 0, inP, (x, y, k, i) => { const r = (4 + 6 * hash(i + 3201)) * clamp(k, 0.6, 3), ph = fr(t / (2.4 + hash(i + 3202)) + hash(i + 3203)), rr = r * (0.3 + 2.2 * ph); return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rr * 1.6)}" ry="${n(rr * 0.5)}" fill="none" stroke="${M.glint}" stroke-width="${n(1.2 + 2 * (1 - ph))}" opacity="${n(0.7 * (1 - ph))}"/>`; });
  // sparkles (each flickers on its own 0.5-1.2 s beat) and sliding strands (dashed wavy lines that run toward the camera): the near-field motion of F-ANKLE / F-BANK / F-LOW
  s += scatter(480, 3300, 0, inP, (x, y, k, i) => { const kk = clamp(k * 0.6, 1.8, 4), P = 0.45 + 0.75 * hash(i + 3301), a = Math.max(0, Math.sin(TAU * t / P + hash(i + 3302) * TAU)) ** 2, L = (6 + 16 * hash(i + 3303)) * kk; return a < 0.03 ? "" : `<path d="M${n(x - L / 2)},${n(y)} h${n(L)}" stroke="${M.glint}" stroke-width="${n((2 + 1.6 * hash(i + 3304)) * Math.sqrt(kk))}" stroke-linecap="round" opacity="${n(a * 0.9)}"/>`; });
  s += scatter(120, 3400, 0, inP, (x, y, k, i) => { const kk = clamp(k * 0.4, 1, 3), len = (90 + 150 * hash(i + 3401)) * kk, v = (40 + 50 * hash(i + 3402)) * kk; return `<path d="M${n(x - len / 2)},${n(y)} q${n(len / 4)},${n(-7)} ${n(len / 2)},0 t${n(len / 2)},0" fill="none" stroke="${i % 3 ? M.poolPale : M.glint}" stroke-width="${n((2.6 + 2 * hash(i + 3403)) * kk)}" stroke-dasharray="${n((26 + 30 * hash(i + 3404)) * kk)} ${n((22 + 20 * hash(i + 3405)) * kk)}" stroke-dashoffset="${n(-t * v)}" stroke-linecap="round" opacity="${n(0.32 + 0.2 * hash(i + 3406))}"/>`; });
  // the falls' reflection: wavering columns of broken light running toward the camera, sliding
  for (let c = 0; c < 9; c++) { const x0 = lerp(PLAN.FALLS.x0 + 20, PLAN.FALLS.x1 - 20, (c + 0.5) / 9), pts = []; for (let j = 0; j <= 16; j++) { const y = -1430 + j * 42, wb = 9 * Math.sin(j * 0.9 + t * 1.8 + c * 2.1) * (0.4 + j / 16); pts.push([x0 + wb + 4 * j * (c - 4) / 4, y, 0]); }
    const sp = scr(pts); if (sp.length > 3) s += `<path d="${D(sp, false)}" fill="none" stroke="${M.fallW}" stroke-width="${n(6 - c % 3)}" opacity="${n(0.2 - 0.04 * (c % 2))}" stroke-dasharray="26 18" stroke-dashoffset="${n(-t * 34 * (1 + (c % 3) * 0.3))}" stroke-linecap="round"/>`; }
  return clipG(poolClip(), s);
}
// 5 leaves floating on the pool (plan: x, y, size cm, drift)
const LEAVES = [[60, -420, 13, 0.0], [-70, -520, 11, 1.3], [150, -610, 12, 2.2], [20, -720, 10, 3.1], [220, -470, 12, 4.0], [118, -246, 9, 5.2], [64, -338, 9, 0.7]];
function leaves(t) {
  let s = "";
  LEAVES.forEach(([x0, y0, sz, ph], i) => { const x = x0 + 26 * Math.sin(t * 0.33 + ph) + 8 * Math.sin(t * 0.9 + i), y = y0 + 14 * Math.sin(t * 0.27 + ph * 1.3), rot = 0.9 * Math.sin(t * 0.4 + ph) + i, q = CAM.project([x, y, 0.5]); if (q.z < 30 || q.x < -80 || q.x > W + 80 || !inPoly(x, y, PLAN.SHORE)) return;
    const L = sz * q.s, wd = L * 0.34, c = Math.cos(rot), sn = Math.sin(rot), E_ = (u, v) => [q.x + (c * u - sn * v * 0.5) * L, q.y + (sn * u + c * v * 0.5) * L * 0.5 + (c * v * 0.0) ];
    const pts = []; for (let j = 0; j <= 8; j++) { const u = -0.5 + j / 8, w = Math.sin(Math.PI * (j / 8)) * 0.34; pts.push(E_(u, w)); } for (let j = 7; j >= 1; j--) { const u = -0.5 + j / 8, w = Math.sin(Math.PI * (j / 8)) * 0.34; pts.push(E_(u, -w)); }
    const rp = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7);
    s += `<ellipse cx="${n(q.x)}" cy="${n(q.y + 2)}" rx="${n(L * (0.8 + 0.25 * rp))}" ry="${n(L * 0.3 * (0.8 + 0.25 * rp))}" fill="none" stroke="${M.glint}" stroke-width="1.6" opacity="${n(0.5 - 0.25 * rp)}"/>`
      + `<path d="${D(pts)}" fill="${i % 2 ? M.leaf : mix(M.leaf, M.berry, 0.5)}"/>` + sk([E_(-0.5, 0), E_(0.5, 0)], inkc(M.leaf, 0.5), Math.max(1.2, L * 0.04), 0.8) + sk([E_(-0.3, 0.02), E_(-0.1, 0.14)], inkc(M.leaf, 0.4), 1, 0.6); });
  return s;
}
// the bank: screen-density moss cushions, leaf litter, blades, stones, twigs (no plain green plane)
function groundDetail() {
  const gh = PLAN.GROUND_H, inG = (x, y) => inPoly(x, y, GROUND) && !inPoly(x, y, PLAN.SHORE) && !inPoly(x, y, PLAN.SHELF); let s = "";
  s += scatter(150, 4000, gh, inG, (x, y, k, i) => { const r = clamp((7 + 18 * hash(i + 4001)) * k * 0.4, 3, 24), c = hash(i + 4002); return `<g transform="translate(${n(x)},${n(y)}) scale(1.2,0.6) translate(${n(-x)},${n(-y)})"><path d="${blobAt(x, y, r, i * 3 + 4003, 9, 0.25)}" fill="${c < 0.45 ? M.moss : c < 0.8 ? M.mossLit : inkc(M.moss, 0.4)}" opacity="${n(0.5 + 0.3 * hash(i + 4004))}"/></g>`; });
  s += scatter(180, 4100, gh, inG, (x, y, k, i) => { const L = clamp((12 + 26 * hash(i + 4101)) * k * 0.45, 6, 40), lean = jit(i + 4102, 0.7); let q = ""; for (let j = 0; j < 3; j++) { const xx = x + (j - 1) * 5 * Math.min(k, 2); q += `<path d="${LJ.taper([[xx, y], [xx + lean * L * 0.4, y - L * 0.55], [xx + lean * L, y - L]], Math.max(2, L * 0.13), 0.6, 0, i * 3 + j)}" fill="${(i + j) % 3 ? M.fern : M.fernLit}"/>`; } return q; });
  s += scatter(200, 4150, gh, inG, (x, y, k, i) => sk([[x, y], [x + 4 + 10 * hash(i + 4151), y + jit(i + 4152, 3)]], i % 2 ? M.soil : mix(M.moss, M.mossLit, 0.5), 2 + 2 * hash(i + 4153), 0.55));
  s += scatter(110, 4200, gh, inG, (x, y, k, i) => pebble(x, y, clamp((3 + 6 * hash(i + 4201)) * k, 3, 16), i + 4202));
  s += scatter(90, 4300, gh, inG, (x, y, k, i) => { const L = clamp((10 + 22 * hash(i + 4301)) * k * 0.5, 6, 34), a = hash(i + 4302) * 3.1; return i % 3 ? `<path d="${leafP(x, y, a, L, L * 0.28)}" fill="${i % 2 ? M.leaf : mix(M.leaf, M.soil, 0.5)}" opacity="0.85"/>` : sk([[x, y], [x + Math.cos(a) * L, y + Math.sin(a) * L * 0.4]], M.soil, Math.max(1.6, k * 0.8), 0.7); });
  return s;
}

// ================================================================ the water (base, falls, foam, spray, mist, glints)
const poolBase = () => {
  const c = PLAN.POOL_C, Sh = PLAN.SHORE; let s = "";
  const band = (f, col, seed) => fill(poly3(ring(Sh.map(([x, y], i) => [c[0] + (x - c[0]) * f + jit(seed + i * 3, 16), c[1] + (y - c[1]) * f + jit(seed + i * 3 + 1, 16)]), 5).map(([x, y]) => [x, y, 0])), col);
  s += band(1.0, M.poolPale, 1) + band(0.955, mix(M.poolPale, M.poolFar, 0.55), 2) + band(0.925, M.poolFar, 3) + band(0.87, M.poolMid, 4) + band(0.76, mix(M.poolMid, M.poolDeep, 0.45), 5) + band(0.6, mix(M.poolMid, M.poolDeep, 0.8), 6) + band(0.42, M.poolDeep, 7) + band(0.26, mix(M.poolDeep, LJ.INK, 0.6), 8);
  s += sk(scr([...ring(Sh, 5).map(([x, y]) => [x, y, 0])]), M.poolPale, 2.4, 0.6);
  return s;
};
const poolClip = () => { const d = D(poly3(ring(PLAN.SHORE, 5).map(([x, y]) => [x, y, 0]))); return d; };
function waterFx(t, dawn) {
  const Sh = PLAN.SHORE, c = PLAN.POOL_C; let s = "";
  const inPool = (x, y) => inPoly(x, y, Sh) && inPoly(c[0] + (x - c[0]) * 1.04, c[1] + (y - c[1]) * 1.04, Sh);
  // ripple dashes sliding sideways (alive): 3D lenses
  for (let i = 0; i < 130; i++) {
    const bx = lerp(-300, 980, hash(i * 3 + 800)), by = lerp(-1440, -120, hash(i * 3 + 801)), sp = 0.25 + 0.5 * hash(i + 810), x = bx + 26 * Math.sin(t * sp + i * 1.7), y = by + 6 * Math.sin(t * 0.7 + i); if (!inPool(x, y)) continue;
    const len = 40 + 120 * hash(i + 820), a = lens([x - len / 2, y, 0], [x + len / 2, y, 0], 4 + 3 * hash(i + 830)), al = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.4 + i * 2.3)); s += fill(poly3(a), hash(i + 840) > 0.5 ? M.poolPale : M.poolFar, al);
  }
  for (let i = 0; i < 9; i++) { const x = lerp(-100, 900, hash(i + 980)) + 40 * Math.sin(t * 0.35 + i * 1.3), y = lerp(-1250, -250, hash(i + 981)) + 10 * Math.sin(t * 0.5 + i); if (!inPool(x, y)) continue; s += fill(poly3(lens([x - 160, y, 0], [x + 160, y, 0], 3.5)), M.poolPale, 0.12 + 0.08 * Math.sin(t * 0.9 + i * 2)); }
  // screen-uniform dashes: positions picked in SCREEN space, unprojected onto the water (so a close view and a far view are both covered), sliding sideways
  { const hy = Math.max(horizonY() + 20, 0); for (let i = 0; i < 120; i++) { const sx = hash(i * 3 + 1500) * W, sy = lerp(hy, H + 40, Math.pow(hash(i * 3 + 1501), 0.8)); if (sy < hy + 4) continue; const q = unproject(V, sx, sy, 0); if (!q.every(Number.isFinite)) continue;
      const dp = CAM.depth(q); if (dp < 60 || dp > 3200) continue; const sc = V.F / dp, sw = 16 * Math.sin(t * (0.5 + 0.8 * hash(i + 1502)) + i * 1.7) / sc, x = q[0] + sw * Math.cos(rad(V.yaw + 90)), y = q[1] + sw * Math.sin(rad(V.yaw + 90)); if (!inPoly(x, y, Sh)) continue;
      const len = (30 + 120 * hash(i + 1503)) / sc, th = (2 + 3.5 * hash(i + 1504)) / sc / 2; s += fill(poly3(lens([x - len / 2, y, 0], [x + len / 2, y, 0], th)), hash(i + 1505) > 0.45 ? M.poolPale : M.glint, 0.18 + 0.3 * (0.5 + 0.5 * Math.sin(t * 1.6 + i * 2.1))); }
    for (let i = 0; i < 7; i++) { const sx = hash(i + 1600) * W, sy = lerp(hy + 40, H, hash(i + 1601)), q = unproject(V, sx, sy, 0); if (!q.every(Number.isFinite) || !inPoly(q[0], q[1], Sh)) continue; const dp = CAM.depth(q); if (dp < 60) continue; const sc = V.F / dp;
      s += fill(poly3(lens([q[0] - 150 / sc, q[1], 0], [q[0] + 150 / sc, q[1], 0], 6 / sc)), M.poolPale, 0.12 + 0.1 * Math.sin(t * 0.9 + i * 2.3)); } }
  // near-field life: up to 3 foci (screen points that land on the pool) get sliding dashes + small ambient rings (fish-rise / drip rings) so a close view never shows still water
  { const inP = (x, y) => inPoly(x, y, Sh), foci = []; for (const [px, py] of [[540, 960], [540, 1300], [300, 1500], [800, 1500], [540, 1100], [800, 1000], [300, 1100], [540, 1700]]) { if (foci.length >= 3) break; const q = unproject(V, px, py, 0); if (q.every(Number.isFinite) && inP(q[0], q[1]) && Math.hypot(q[0] - V.C[0], q[1] - V.C[1]) < 1200) foci.push(q); }
    foci.forEach((fc, fi) => {
      for (let j = 0; j < 4; j++) { const per = 2.6 + 0.5 * j, u = fr(t / per + hash(j + fi * 9 + 1200)), cyc = Math.floor(t / per + hash(j + fi * 9 + 1200)), cx = fc[0] + jit(cyc * 7 + j * 31 + fi, 190), cy = fc[1] + jit(cyc * 5 + j * 17 + fi + 3, 150), r = 8 + 46 * u; if (!inP(cx, cy)) continue;
        const pts = poly3(Array.from({ length: 18 }, (_, k) => { const an = k / 18 * TAU, rr = r * (1 + jit(j * 13 + k + cyc, 0.06)); return [cx + Math.cos(an) * rr, cy + Math.sin(an) * rr, 0]; }));
        if (pts.length > 4) s += `<path d="${LJ.smoothPath(pts, true, 0.5)}" fill="none" stroke="${M.glint}" stroke-width="${n(2.4 * (1 - u) + 0.8)}" opacity="${n(Math.pow(1 - u, 1.2) * 0.8)}" stroke-dasharray="${n(r * 1.6 + 6)} ${n(r * 0.4 + 3)}"/>`; } });
  }
  for (let j = 0; j < 10; j++) { const per = 3 + 0.4 * j, ph = hash(j + 1400), u = fr(t / per + ph), cyc = Math.floor(t / per + ph), cx = lerp(-150, 900, hash(cyc * 3 + j * 7 + 1401)), cy = lerp(-1300, -260, hash(cyc * 5 + j * 11 + 1402)), r = 14 + 120 * u; if (!inPoly(cx, cy, Sh)) continue;
    const pts = poly3(Array.from({ length: 22 }, (_, k) => { const an = k / 22 * TAU, rr = r * (1 + jit(j * 13 + k + cyc, 0.05)); return [cx + Math.cos(an) * rr, cy + Math.sin(an) * rr, 0]; })); if (pts.length > 5) s += `<path d="${LJ.smoothPath(pts, true, 0.5)}" fill="none" stroke="${M.poolPale}" stroke-width="${n(2.6 * (1 - u) + 1)}" opacity="${n(Math.pow(1 - u, 1.1) * 0.85)}"/>`; }
  // the falls' reflection: a column of broken dashes below the foam, wobbling
  for (let i = 0; i < 46; i++) { const row = i % 11, x = PLAN.FALLS.x0 + (PLAN.FALLS.x1 - PLAN.FALLS.x0) * (0.12 + 0.76 * hash(i + 850)) + 14 * Math.sin(t * 1.9 + i * 1.1) , y = -1405 + row * 38 + 4 * Math.sin(t * 2.3 + i), len = 30 + 60 * hash(i + 860) * (1 - row / 14);
    s += fill(poly3(lens([x - len / 2, y, 0], [x + len / 2, y, 0], 4)), M.fallW, 0.16 + 0.22 * (1 - row / 12) * (0.6 + 0.4 * Math.sin(t * 2 + i))); }
  // the sky / gold reflection smears (dusk) in the far half
  for (let i = 0; i < 14; i++) { const x = lerp(-120, 900, hash(i + 870)) + 20 * Math.sin(t * 0.8 + i), y = lerp(-1300, -600, hash(i + 871)) + 8 * Math.sin(t * 1.1 + i * 2); if (!inPool(x, y)) continue; s += fill(poly3(lens([x - 60, y, 0], [x + 60, y, 0], 9)), M.reflect, (0.3 - 0.18 * dawn) * (0.6 + 0.4 * Math.sin(t * 1.6 + i * 1.9))); }
  // rings spreading from the foot of the falls (clipped to the pool)
  let rg = ""; for (let j = 0; j < 4; j++) { const u = fr(t / 2.8 + j / 4), r = 80 + 560 * u, al = Math.pow(1 - u, 1.2) * 0.8;
    const pts = scr(Array.from({ length: 28 }, (_, k) => { const a = k / 28 * TAU, rr = r * (1 + jit(j * 31 + k + Math.floor(t / 2.8 + j / 4) * 7, 0.05)); return [310 + Math.cos(a) * rr * 1.25, -1445 + Math.sin(a) * rr * 0.8, 0]; }));
    rg += `<path d="${LJ.smoothPath(pts, true, 0.5)}" fill="none" stroke="${M.poolDeep}" stroke-width="${n(4.5 * (1 - u) + 1.4)}" opacity="${n(al * 0.6)}" transform="translate(0,3)"/><path d="${LJ.smoothPath(pts, true, 0.5)}" fill="none" stroke="${M.glint}" stroke-width="${n(3.5 * (1 - u) + 1.2)}" opacity="${n(al * 0.7)}" stroke-dasharray="${n(60 + 80 * u)} ${n(14 + 20 * u)}"/>`; }
  s += clipG(poolClip(), rg);
  s += waterTexture(t, dawn) + leaves(t);
  return s;
}
function glints(t, dawn) {
  let s = ""; const Sh = PLAN.SHORE;
  for (let i = 0; i < 60; i++) { const x0 = lerp(-250, 950, hash(i * 3 + 900)), y0 = lerp(-1400, -150, hash(i * 3 + 901)), x = x0 + 40 * fr(t * (0.04 + 0.05 * hash(i + 902)) + hash(i + 903)) - 20; if (!inPoly(x, y0, Sh)) continue;
    const ph = Math.sin(t * (1.8 + 2 * hash(i + 904)) + i * 2.9), al = Math.max(0, ph) * (0.85 - 0.25 * dawn); if (al < 0.05) continue; const len = 14 + 34 * hash(i + 905);
    s += fill(poly3(lens([x - len / 2, y0, 0], [x + len / 2, y0, 0], 2)), M.glint, al); }
  return s;
}
// ---- the falls sheet: u 0..1 across, h up. 15 % wider at the foot, a ledge break at 55 % of the height, 3 spill lobes (+-34 cm = +-25 px at F-FRAME0) on the top edge
const fxAt = (u, h) => { const F = PLAN.FALLS, w = F.x1 - F.x0, sp = h < F.ledge ? 0.075 * w * (1 - h / F.ledge) : 0; return F.x0 - sp + u * (w + 2 * sp); };
const lobeTop = (u, t) => PLAN.FALLS.top + 34 * Math.cos(6 * Math.PI * (u - 1 / 6)) + 5 * Math.sin(t * 2 + u * 9);
const fP = (x, h, dy = 0) => [x, PLAN.FALLS.yAt(h) + dy, h];
const sheetPts = (t) => {
  const F = PLAN.FALLS, LED = F.ledge, wob = (h, k) => 6 * Math.sin(h * 0.017 * k + t * 1.2 * k), hs = [];
  for (let h = 0; h < F.top + 60; h += 60) if (Math.abs(h - LED) > 28) hs.push(h); hs.push(LED - 1, LED + 1); hs.sort((a, b) => a - b);
  const side = (u, k) => hs.filter((h) => h <= lobeTop(u, t)).map((h) => fP(fxAt(u, h) + wob(h, k) + (h < 60 ? (u ? 30 : -30) * (1 - h / 60) : 0), h));
  const L = side(0, 1), R = side(1, 1.12).reverse(), top = []; for (let i = 0; i <= 30; i++) { const u = i / 30, h = lobeTop(u, t); top.push(fP(fxAt(u, h), h)); }
  return [...L, ...top, ...R];
};
const gapPts = (t, grow = 0) => {
  const G = PLAN.GAP, cx = (G.x0 + G.x1) / 2, hw = (G.x1 - G.x0) / 2 + grow, L = [], R = [];
  for (let h = G.h0 - grow; h <= G.h1 + grow + 1; h += 34) { const e = Math.min(1, (h - G.h0 + grow) / 70, (G.h1 + grow - h) / 70), k = Math.sqrt(Math.max(0, e)), w = hw * k, wb = 5 * Math.sin(h * 0.021 + t * 1.1) * (grow ? 0 : 1);
    L.push(fP(cx - w + wb, h, 1)); R.push(fP(cx + w + wb * 0.8, h, 1)); }
  return [...L, ...R.reverse()];
};
function curtain(t, dawn) {
  const F = PLAN.FALLS, G = PLAN.GAP, TOP = F.top, LED = F.ledge; let s = "";
  const sheetD = D(poly3(sheetPts(t))), win = poly3(gapPts(t)), winD = D(win);
  s += `<path d="${sheetD} ${winD}" fill="${mix(M.fallM, M.fallD, 0.2)}" fill-rule="evenodd"/>`;
  const cid = LJ.uid("c"); s += `<clipPath id="${cid}"><path clip-rule="evenodd" d="M-9000,-9000H9000V9000H-9000Z ${winD}"/></clipPath><clipPath id="${cid}s"><path d="${sheetD}"/></clipPath><g clip-path="url(#${cid})"><g clip-path="url(#${cid}s)">`;
  // soft tonal bands down the sheet (never one flat colour): deeper at both edges, paler under the lobes, a dark band under the ledge
  const band = (u0, u1, h0, h1, col, al) => { const a = [], b = []; for (let k = 0; k <= 6; k++) { const h = lerp(h0, h1, k / 6); a.push(fP(fxAt(u0, h), h)); b.push(fP(fxAt(u1, h), h)); } return fill(poly3([...a, ...b.reverse()]), col, al); };
  { const gid = LJ.uid("g"), x0 = CAM.project(fP(fxAt(0, 0), 0)), tp = CAM.project(fP(fxAt(0.5, TOP), TOP)), bt = CAM.project(fP(fxAt(0.5, 0), 0));
    s += `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(tp.y)}" x2="0" y2="${n(bt.y)}"><stop offset="0" stop-color="${M.fallW}" stop-opacity="0.32"/><stop offset="0.3" stop-color="${M.fallW}" stop-opacity="0"/><stop offset="0.62" stop-color="${M.fallD}" stop-opacity="0.22"/><stop offset="1" stop-color="${M.fallW}" stop-opacity="0.18"/></linearGradient><rect x="-50" y="${n(tp.y - 40)}" width="1300" height="${n(bt.y - tp.y + 80)}" fill="url(#${gid})"/>`; }
  s += band(-0.05, 0.12, 0, TOP + 60, M.fallD, 0.38) + band(0.88, 1.05, 0, TOP + 60, M.fallD, 0.38) + band(0.12, 0.2, 0, TOP + 60, M.fallD, 0.14) + band(0.8, 0.88, 0, TOP + 60, M.fallD, 0.14);
  const streaks = (N, per, w, lenR, speed, col, alpha, seed) => {
    let q = "";
    for (let i = 0; i < N; i++) for (let j = 0; j < per; j++) {
      const sd = seed + i * 17 + j * 5, ui = (i + 0.5 + jit(sd, 0.38)) / N, len = lerp(lenR[0], lenR[1], hash(sd + 1)), cyc = TOP + 40 + len, v = speed * (0.8 + 0.4 * hash(sd + 2));
      const top = TOP + 40 + len - ((v * t + hash(sd + 3) * cyc) % cyc), hb = Math.max(0, top - len), ht = Math.min(lobeTop(ui, t) - 2, top); if (ht - hb < 14) continue;
      const K = 6, Lp = [], Rp = []; for (let k = 0; k <= K; k++) { const h = lerp(hb, ht, k / K), sp = (h - (top - len)) / len, wd = w * (0.3 + 0.7 * Math.sin(Math.PI * clamp(sp))), x = fxAt(ui, h) + 5 * Math.sin(h * 0.013 + t * 1.8 + i * 1.3 + j);
        Lp.push(fP(x - wd / 2, h, 2 + j)); Rp.push(fP(x + wd / 2, h, 2 + j)); }
      q += fill(poly3([...Lp, ...Rp.reverse()]), col, alpha);
    }
    return q;
  };
  // 3 strand layers at 3 speeds (6-14 px wide at F-FRAME0: 18 / 13 / 8.5 cm)
  s += streaks(15, 2, 18, [260, 560], 140, M.fallD, 0.5, 1000);
  s += streaks(22, 3, 13, [160, 380], 250, M.fallW, 0.82, 2000);
  s += streaks(28, 3, 8.5, [90, 240], 400, M.foam, 0.97, 3000);
  s += `</g></g>`;
  // the ledge break: a rock lip pokes out each side, the sheet steps out, a white foam line with 7 small curls runs across it
  for (let sd = -1; sd <= 1; sd += 2) { const x = fxAt(sd < 0 ? 0 : 1, LED), q = CAM.project(fP(x + sd * 10, LED - 14, 6)); if (q.z < 30) continue; const r = 34 * q.s;
    s += fill([[q.x - sd * r * 0.5, q.y - r * 0.5], [q.x + sd * r * 0.9, q.y - r * 0.3], [q.x + sd * r * 1.2, q.y + r * 0.3], [q.x + sd * r * 0.2, q.y + r * 0.7], [q.x - sd * r * 0.6, q.y + r * 0.45]], M.cliffDark) + fill([[q.x - sd * r * 0.3, q.y - r * 0.5], [q.x + sd * r * 0.9, q.y - r * 0.3], [q.x + sd * r * 0.6, q.y - r * 0.05], [q.x - sd * r * 0.3, q.y - r * 0.2]], M.cliffRock, 0.7); s += cushion(q.x + sd * r * 0.4, q.y - r * 0.5, r * 0.5, 40 + sd, 0); }
  { const led = []; for (let i = 0; i <= 26; i++) { const u = i / 26; led.push(fP(fxAt(u, LED) + jit(i + 5, 4), LED + 3 * Math.sin(t * 2.6 + i * 1.3), 5)); } const lp = poly3(led);
    s += sk(lp.map((p) => [p[0], p[1] + 8]), M.foamD, 14, 0.5);
    for (let i = 0; i < 19; i++) { const u = (i + 0.5 + jit(i + 70, 0.25)) / 19, q = CAM.project(fP(fxAt(u, LED), LED + 4 + 5 * hash(i + 71), 6)); if (q.z < 30) continue; const r = (9 + 8 * hash(i + 60)) * q.s, b = 3 * Math.sin(Math.PI * 2 * t / 0.8 + i * 1.9);
      s += `<path d="${blobAt(q.x, q.y + b + r * 0.25, r, 60 + i, 9, 0.16)}" fill="${M.foamD}"/><path d="${blobAt(q.x, q.y + b, r * 0.92, 61 + i, 9, 0.16)}" fill="${M.foam}"/>`; }
    s += sk(lp.map((p, i) => [p[0], p[1] + 15 + 6 * Math.sin(t * 3 + i)]), M.fallW, 3, 0.6); }
  // THE GAP (a band 1/4 of the width): a faint wobbling veil so her dim shape shows, wet sheen along both edges, 5 thin strands crossing it (the hollow is painted in back: cliff())
  s += fill(win, M.fallM, 0.08);
  { const gl = win.slice(0, win.length >> 1), gr = win.slice(win.length >> 1); s += sk(gl, M.fallD, 7, 0.55) + sk(gl, M.fallW, 3, 0.8) + sk(gr, M.fallD, 7, 0.55) + sk(gr, M.foam, 3, 0.8); }
  const cx = (G.x0 + G.x1) / 2, hwG = (G.x1 - G.x0) / 2;
  const gs = Math.max(1, CAM.project(fP(cx, 300, 3)).s * 1.15);
  for (let k = 0; k < 5; k++) { const xs = cx + hwG * (-0.62 + 0.31 * k) * 0.92, len = 230 + 170 * hash(k + 30), cyc = (G.h1 - G.h0) + len, v = 130 + 45 * k + 30 * hash(k + 31), top = G.h1 + len * 0.3 - ((t * v + k * 131) % cyc), hb = Math.max(G.h0 + 14, top - len), ht = Math.min(G.h1 - 14, top); if (ht - hb < 14) continue;
    const pts = Array.from({ length: 7 }, (_, i) => { const h = lerp(hb, ht, i / 6); return fP(xs + 5 * Math.sin(h * 0.02 + t * 2 + k * 1.7), h, 3 + k * 0.2); });
    s += `<path d="${LJ.taper(poly3(pts).reverse(), Math.max(3.4, (1.1 + (k % 2) * 1.0) * gs), Math.max(1, 0.4 * gs), 0, 90 + k)}" fill="${M.fallW}" opacity="0.95"/>`; }
  // the lip: the water bends over a rock edge, a white spill band follows the 3 lobes and breathes
  { const lip = []; for (let i = 0; i <= 30; i++) { const u = i / 30, h = lobeTop(u, t); lip.push(fP(fxAt(u, h) + jit(i, 3), h - 8 - 5 * Math.sin(t * 2 + i * 1.3), 4)); } const lp = poly3(lip);
    s += sk(lp, M.foamD, 15, 0.4) + sk(lp.map((p) => [p[0], p[1] + 3]), M.foam, 9, 0.95); }
  return s;
}
// the foam: 7 SEPARATE swirl curls (r 30-60 px) in two staggered rows, bobbing +-6 px, period 0.8 s, water showing between them, a thin wash line along the foot, small froth bits rolling out
function foam(t, dawn) {
  const F = PLAN.FALLS; let s = "";
  const wash = []; for (let i = 0; i <= 26; i++) { const u = i / 26; wash.push([lerp(F.x0 - 45, F.x1 + 45, u) + jit(i + 20, 5), -1440 + 6 * Math.sin(t * 1.9 + i * 0.9) + 8 * Math.sin(u * 17), 6 + 3 * Math.sin(t * 2.4 + i)]); }
  const wp = poly3(wash); s += sk(wp.map((p) => [p[0], p[1] + 8]), M.foamD, 13, 0.6) + sk(wp, M.foam, 9, 0.9);
  const curls = [];
  for (let i = 0; i < 7; i++) { const u = (i + 0.5 + jit(i + 7, 0.12)) / 7, back = i % 2; curls.push({ x: lerp(F.x0 - 30, F.x1 + 30, u), y: -1448 + (back ? -4 : 30) + jit(i + 11, 8), R: (back ? 56 : 66) * (0.85 + 0.3 * hash(i + 3)), sd: i, ph: hash(i + 40) * TAU }); }
  curls.sort((a, b) => a.y - b.y);
  for (const L of curls) { const q = CAM.project([L.x, L.y, 20]); if (q.z < 30 || q.x < -250 || q.x > W + 250) continue; const r = L.R * q.s; if (r < 3) continue;
    const bob = 6 * Math.sin(TAU * t / 0.8 + L.ph), cx = q.x, cy = q.y + bob, ts = Math.max(1.6, r * 0.055);
    let sp = ""; for (let k = 0; k <= 26; k++) { const a = k / 26 * 1.35 * TAU + L.sd, rr = r * (0.08 + 0.46 * k / 26); sp += `${k ? "L" : "M"}${n(cx + r * 0.08 + Math.cos(a) * rr)},${n(cy - r * 0.05 + Math.sin(a) * rr * 0.86)}`; }
    s += `<path d="${scallop(cx, cy + r * 0.2, r, L.sd * 3 + 1, 8, 0.2)}" fill="${M.foamD}"/><path d="${scallop(cx - r * 0.04, cy - r * 0.04, r * 0.93, L.sd * 3 + 2, 8, 0.2)}" fill="${M.foam}"/>`
      + `<path d="${scallop(cx - r * 0.3, cy - r * 0.55, r * 0.42, L.sd * 3 + 3, 6, 0.2)}" fill="${M.foam}"/><path d="${scallop(cx + r * 0.45, cy - r * 0.42, r * 0.3, L.sd * 3 + 4, 6, 0.2)}" fill="${M.foam}"/>`
      + `<path d="${sp}" fill="none" stroke="${M.foamD}" stroke-width="${n(ts)}" stroke-linecap="round" opacity="0.9"/>`
      + `<path d="M${n(cx - r * 0.85)},${n(cy + r * 0.45)} Q${n(cx)},${n(cy + r * 0.85)} ${n(cx + r * 0.85)},${n(cy + r * 0.45)}" fill="none" stroke="${M.foamD}" stroke-width="${n(ts)}" stroke-linecap="round" opacity="0.7"/>`; }
  for (let i = 0; i < 12; i++) { const sd = 200 + i, u = fr(t * 0.32 + hash(sd)), x = lerp(F.x0 - 20, F.x1 + 20, hash(sd + 1)), y = -1420 + u * 190, a = Math.sin(Math.PI * u), q = CAM.project([x, y, 6]); if (q.z < 30 || q.x < -100 || q.x > W + 100) continue; const r = lerp(17, 9, u) * q.s * (1 + 0.1 * Math.sin(t * 5 + i));
    s += `<g opacity="${n(a)}"><path d="${scallop(q.x, q.y + r * 0.2, r, sd, 6, 0.2)}" fill="${M.foamD}"/><path d="${scallop(q.x, q.y, r * 0.9, sd + 1, 6, 0.2)}" fill="${M.foam}"/></g>`; }
  return s;
}
function spray(t, dawn) {
  const F = PLAN.FALLS; let s = "";
  for (let i = 0; i < 44; i++) { const sd = 300 + i, u = fr(t * (0.5 + 0.3 * hash(sd)) + hash(sd + 1)), x = lerp(F.x0 - 30, F.x1 + 30, hash(sd + 2)) + jit(sd + 3, 60) * u, h = 40 + 160 * u - 90 * u * u + 30 * hash(sd + 4), y = -1445 + 140 * u * (hash(sd + 5) - 0.2), q = CAM.project([x, y, h]); if (q.z < 30) continue;
    const r = Math.max(1.8, (3 + 5 * hash(sd + 6)) * (1 - 0.5 * u) * q.s * 1.6), a = (1 - u) * 0.9; s += `<path d="M${n(q.x)},${n(q.y - r * 1.5)} Q${n(q.x + r)},${n(q.y)} ${n(q.x)},${n(q.y + r)} Q${n(q.x - r)},${n(q.y)} ${n(q.x)},${n(q.y - r * 1.5)}Z" fill="${M.spray}" opacity="${n(a)}"/>`; }
  for (let i = 0; i < 22; i++) { const sd = 400 + i, u = fr(t * 0.4 + hash(sd)), side = i % 2 ? 1 : -1, x = (side > 0 ? F.x1 : F.x0) + side * (10 + 70 * u), h = 80 + 700 * hash(sd + 1) - 120 * u, q = CAM.project([x, F.yAt(h) + 10, h]); if (q.z < 30) continue;
    s += `<circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(Math.max(1.5, (2 + 3 * hash(sd + 2)) * q.s * 1.5))}" fill="${M.spray}" opacity="${n((1 - u) * 0.8)}"/>`; }
  return s;
}
function mist(t, dawn) {
  let s = "", al = 0.11 + 0.22 * dawn;
  for (let i = 0; i < 6; i++) {
    const y = lerp(-1340, -700, (i + 0.5) / 6) + 18 * Math.sin(t * 0.3 + i), x0 = -150 + 120 * Math.sin(t * 0.22 + i * 1.4) + 60 * i, len = 620 + 260 * hash(i + 950), top = 30 + 46 * dawn + 14 * hash(i + 951), K = 9;
    const up = [], dn = []; for (let k = 0; k <= K; k++) { const e = 0.3 + 0.7 * Math.sin(Math.PI * k / K) ** 0.6, x = x0 + len * k / K; up.push([x, y, 6 + top * e * (0.7 + 0.3 * Math.sin(k * 1.3 + i + t * 0.5))]); dn.push([x, y + 10, 0]); }
    const pts = poly3([...up, ...dn.reverse()]); if (pts.length > 3) s += `<path d="${LJ.smoothPath(pts, true, 0.5)}" fill="${M.mist}" opacity="${n(al * (0.7 + 0.3 * hash(i + 952)))}"/>`;
  }
  return clipG(poolClip(), s);
}
// ---- the SHARED helper
export function falls(view, t = 0, mood) {
  const cam = camera(view), Vv = viewObj(view), keep = [CAM, V]; CAM = cam; V = Vv;
  if (mood) { const [th, dw] = Array.isArray(mood) ? mood : [mood.th ?? mood.threat ?? LJ.threat(), mood.dawn ?? LJ.dawnOf()]; LJ.mood(th, dw); }
  const dawn = LJ.dawnOf();
  const r = { water: waterFx(t, dawn), glints: glints(t, dawn), curtain: curtain(t, dawn), foam: foam(t, dawn), spray: spray(t, dawn), mist: mist(t, dawn) };
  r.svg = r.water + r.glints + r.curtain + r.foam + r.spray + r.mist;
  [CAM, V] = keep; return r;
}

// the pool outline on screen (path d, 1080 x 1920): the water mask of a view, for the motion check
export function poolMask(view) { const keep = [CAM, V]; CAM = camera(view); V = viewObj(view); const d = poolClip(); [CAM, V] = keep; return d; }
// ---- contact rings, the water line a body is cut at, the bulge before she rises (screen px)
export function rings(list, t = 0, sq = 0.34) {
  let s = "";
  list.forEach((it, idx) => {
    const k = it.k ?? 60, nn = it.n ?? 3, life = it.life ?? 2.2, age = t - (it.t0 ?? 0); if (age < 0) return;
    for (let j = 0; j < nn; j++) { const a = age - j * 0.28; if (a < 0 || a > life) continue; const u = a / life, r = k * (0.12 + 1.35 * (1 - Math.exp(-3.2 * u))), al = Math.pow(1 - u, 1.3) * 0.9, w = Math.max(1.4, 5 * (1 - u));
      const pts = Array.from({ length: 18 }, (_, i) => { const an = i / 18 * TAU, rr = r * (1 + jit(idx * 41 + j * 13 + i, 0.05)); return [it.x + Math.cos(an) * rr, it.y + Math.sin(an) * rr * sq]; }), d = LJ.smoothPath(pts, true, 0.5);
      s += `<path d="${d}" fill="none" stroke="${M.poolDeep}" stroke-width="${n(w + 2)}" opacity="${n(al * 0.55)}" transform="translate(0,${n(2 + r * 0.02)})"/><path d="${d}" fill="none" stroke="${M.glint}" stroke-width="${n(w)}" opacity="${n(al)}" stroke-dasharray="${n(r * 2.2)} ${n(r * 0.5)}" stroke-linecap="round"/>`; }
  });
  return s;
}
export function waterLine(view, x0, x1, t = 0, y0) {
  const base = y0 ?? viewObj(view).wl, y = (x) => base + 4 * Math.sin(x * 0.031 + t * 2.6) + 2.5 * Math.sin(x * 0.073 - t * 3.7) + 1.5 * Math.sin(x * 0.15 + t * 5.1);
  const xs = []; for (let x = x0 - 80; x <= x1 + 80; x += 20) xs.push(x);
  const line = xs.map((x) => [x, y(x)]), above = `M${n(xs[0])},-300 ` + line.map((p) => `L${n(p[0])},${n(p[1])}`).join(" ") + ` L${n(xs.at(-1))},-300Z`, below = line.map((p) => `${n(p[0])},${n(p[1])}`);
  const id = LJ.uid("wl"), id2 = LJ.uid("wr");
  const rf = `M${n(xs[0])},${n(y(xs[0]))} ` + line.map((p) => `L${n(p[0])},${n(p[1])}`).join(" ") + ` L${n(xs.at(-1))},${n(base + 190)} L${n(xs[0])},${n(base + 190)}Z`;
  let svg = `<clipPath id="${id}"><path d="${above}"/></clipPath><clipPath id="${id2}"><path d="${rf}"/></clipPath>`;
  svg += `<path d="M${line.map((p) => `${n(p[0])},${n(p[1] + 5)}`).join("L")}" fill="none" stroke="${M.poolDeep}" stroke-width="9" stroke-linecap="round" opacity="0.5"/>`;
  svg += `<path d="M${line.map((p) => `${n(p[0])},${n(p[1] + 1)}`).join("L")}" fill="none" stroke="${M.poolPale}" stroke-width="3" stroke-linecap="round" opacity="0.8"/>`;
  for (let i = 0; i < 9; i++) { const xa = lerp(x0, x1, hash(i + 960)) + 18 * Math.sin(t * 1.3 + i * 2), len = 22 + 50 * hash(i + 961); svg += sk([[xa, y(xa) + 4 + 9 * hash(i + 962)], [xa + len, y(xa + len) + 4 + 9 * hash(i + 962)]], M.glint, 2.2, 0.55 + 0.3 * Math.sin(t * 2.2 + i)); }
  const wrap = (body) => `<g clip-path="url(#${id})">${body}</g><g clip-path="url(#${id2})"><g transform="translate(${n(3 * Math.sin(t * 2.7))},${n(2 * base)}) scale(1,-1)" opacity="0.28">${body}</g></g>` + svg;
  return { y, clipId: id, svg, wrap };
}
export function swell(x, y, amt = 1, t = 0) {
  amt = clamp(amt); if (amt < 0.02) return ""; const rx = 30 + 170 * amt, ry = rx * 0.3; let s = "";
  s += `<path d="${LJ.smoothPath(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; }), true, 0.5)}" fill="${M.poolMid}" opacity="${n(0.55 * amt)}"/>`;
  const dome = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU; return [x + Math.cos(a) * rx * 0.8, y - ry * 0.2 * amt + Math.sin(a) * ry * 0.9 * (1 + 0.1 * Math.sin(t * 4 + i))]; });
  s += `<path d="${LJ.smoothPath(dome, true, 0.5)}" fill="${M.poolPale}" opacity="${n(0.4 * amt)}"/>`;
  for (let k = 0; k < 4; k++) { const ph = fr(t * 0.9 + k / 4), rr = rx * (0.35 + 0.65 * ph), a0 = Math.PI * (0.1 + 0.15 * k) + t * 0.8; s += `<path d="M${n(x + Math.cos(a0) * rr)},${n(y + Math.sin(a0) * rr * 0.3)} A${n(rr)},${n(rr * 0.3)} 0 0 1 ${n(x + Math.cos(a0 + 2.2) * rr)},${n(y + Math.sin(a0 + 2.2) * rr * 0.3)}" fill="none" stroke="${M.glint}" stroke-width="${n(3.2 * (1 - ph) + 1)}" opacity="${n(amt * (1 - ph) * 0.9)}" stroke-linecap="round"/>`; }
  s += rings([{ x, y, t0: t - 0.1 * 0, k: rx * 0.9, n: 3, life: 2.2 }].map((it) => ({ ...it, t0: Math.floor(t / 1.1) * 1.1 })), t, 0.3).replace(/opacity="/g, `opacity="`);
  return s;
}

// ================================================================ the OLD CEDAR STUMP: rooted, shaking, ripped out (hole + roots + chunks), dragged into the falls
const RIP = 0.18;
function stumpHole(u) {
  const S = PLAN.STUMP, gh = PLAN.GROUND_H; let s = "";
  if (u < RIP - 0.04) return "";
  const g = sm((u - (RIP - 0.04)) / 0.12), rim = fill(poly3(ring3(S.x, S.y, gh + 0.7, 78 * (0.4 + 0.6 * g), 62 * (0.4 + 0.6 * g), 14, 61, 0.14)), M.soil), hole = fill(poly3(ring3(S.x, S.y, gh + 0.8, 56 * g, 44 * g, 14, 62, 0.12)), M.hole);
  s += rim + hole;
  if (g > 0.3) { const inH = (x, y) => ((x - S.x) / (58 * g)) ** 2 + ((y - S.y) / (46 * g)) ** 2 < 1; s += scatter(40, 3600, gh + 1, (x, y) => inH(x, y), (x, y, k, i) => `<path d="${blobAt(x, y, 6 + 14 * hash(i + 3601), i + 3602, 8, 0.3)}" fill="${i % 2 ? M.stump : mix(M.soil, M.stump, 0.4)}" opacity="0.8"/>`) + scatter(60, 3700, gh + 0.9, (x, y) => ((x - S.x) / 80) ** 2 + ((y - S.y) / 64) ** 2 < 1 && !inH(x, y), (x, y, k, i) => `<path d="${blobAt(x, y, 4 + 9 * hash(i + 3701), i + 3702, 7, 0.3)}" fill="${i % 3 ? mix(M.soil, M.rockDark, 0.4) : M.moss}" opacity="0.7"/>`); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.3 + jit(i + 61, 0.5), p0 = [S.x + Math.cos(a) * (46 + 10 * hash(i + 62)) * g, S.y + Math.sin(a) * 40 * g, gh + 1], p1 = [S.x + Math.cos(a) * (28 + 14 * hash(i + 63)) * g, S.y + Math.sin(a) * 22 * g, gh + 1]; s += sk(scr([p0, p1]), mix(M.stump, M.hole, 0.4), Math.max(2, 7 * CAM.project(p0).s), 0.85); }
  return s;
}
function stumpBody(u) {
  const S = PLAN.STUMP, gh = PLAN.GROUND_H; let s = "";
  const end = [310, -1444], d0 = [end[0] - S.x, end[1] - S.y], dl = Math.hypot(...d0), f = [d0[0] / dl, d0[1] / dl], per = [-f[1], f[0]];
  let B, ang, rot = 0, scl = 1, lift = 0;
  if (u < RIP) { const k = sm(u / RIP); B = [S.x + 2.5 * Math.sin(T * 47) * k, S.y + 2 * Math.sin(T * 39 + 1) * k]; ang = rad(7 * k) + rad(2.4 * Math.sin(T * 53) * k); }
  else { const w = (u - RIP) / (1 - RIP), e = Math.pow(w, 0.85); B = [lerp(S.x, end[0], e), lerp(S.y, end[1], e)]; ang = rad(lerp(7, 78, sm(w * 3.2))); lift = 28 * Math.sin(Math.PI * Math.min(1, w * 2.4)); rot = w * 5.5; scl = 1 - sm((w - 0.86) / 0.14); }
  if (scl < 0.03) return "";
  const up = [Math.sin(ang) * f[0], Math.sin(ang) * f[1], Math.cos(ang)], e1 = [Math.cos(ang) * f[0], Math.cos(ang) * f[1], -Math.sin(ang)], e2 = [per[0], per[1], 0];
  const Hh = S.h * scl, R = S.r * scl, zb = gh + lift, N = 20;
  const pt = (phi, z, rr) => [B[0] + up[0] * z + rr * (Math.cos(phi) * e1[0] + Math.sin(phi) * e2[0]), B[1] + up[1] * z + rr * (Math.cos(phi) * e1[1] + Math.sin(phi) * e2[1]), zb + up[2] * z + rr * (Math.cos(phi) * e1[2] + Math.sin(phi) * e2[2])];
  const rr = (i) => R * (1 + jit(i * 5 + 71, 0.06)), top = [], bot = [];
  for (let i = 0; i < N; i++) { const phi = i / N * TAU + rot, r1 = rr(i); top.push(CAM.project(pt(phi, Hh + (i % 3 === 0 ? 7 * scl : 0), r1 * 0.9))); bot.push(CAM.project(pt(phi, 0, r1 * 1.08))); }
  if (top.some((q) => q.z < 20)) return "";
  const T2 = top.map((q) => [q.x, q.y]), B2 = bot.map((q) => [q.x, q.y]), hl = hull([...T2, ...B2]);
  // roots: rooted = splayed into the moss; ripped = hanging torn from the base
  const roots = [], torn = u >= RIP, ripK = torn ? sm((u - RIP) / 0.06) : 0;
  for (let j = 0; j < 7; j++) { const phi = j / 7 * TAU + 0.4 + rot, L = (50 + 40 * hash(j + 80)) * scl, a = pt(phi, 4, R * 1.0), b = torn ? pt(phi + jit(j + 3, 0.5), -L * (0.5 + 0.5 * ripK) , R * 1.2 + 10) : [B[0] + Math.cos(phi) * (R + L) * 0.9, B[1] + Math.sin(phi) * (R + L) * 0.8, gh + 1], m = [(a[0] + b[0]) / 2 + jit(j, 10), (a[1] + b[1]) / 2 + jit(j + 9, 10), (a[2] + b[2]) / 2 + (torn ? 0 : 6)];
    const q = [a, m, b].map((p) => CAM.project(p)), w0 = Math.max(3, 15 * scl * q[0].s); roots.push({ z: q[0].z, svg: `<path d="${LJ.taper(q.map((p) => [p.x, p.y]), w0, w0 * 0.18, w0 * 0.3, j)}" fill="${M.stump}"/>` + (torn ? `<path d="${blobAt(q[0].x + (q[1].x - q[0].x) * 0.35, q[0].y + (q[1].y - q[0].y) * 0.35, w0 * 0.8, j + 5, 7, 0.3)}" fill="${M.soil}"/>` : "") }); }
  roots.sort((a, b) => b.z - a.z); const rootsSvg = roots.map((r) => r.svg).join("");
  s += rootsSvg + fill(hl, M.stump);
  // lit side (the sun is in the west) + bark lines on the faces that look at the camera
  const lit = [], litB = []; for (let i = 0; i < N; i++) { const phi = i / N * TAU + rot, nx = Math.cos(phi) * e1[0] + Math.sin(phi) * e2[0], ny = Math.cos(phi) * e1[1] + Math.sin(phi) * e2[1], P = pt(phi, Hh * 0.5, R), face = (V.C[0] - P[0]) * nx + (V.C[1] - P[1]) * ny, sun = -nx * 0.9 + ny * -0.2;
    if (face > 0) { if (i % 2 === 0) s += sk([[bot[i].x, bot[i].y], [top[i].x, top[i].y]], inkc(M.stump, 0.55), Math.max(1.5, 3.2 * bot[i].s * scl), 0.7); if (sun > 0.25) { lit.push([top[i].x, top[i].y]); litB.push([bot[i].x, bot[i].y]); } } }
  if (lit.length > 2) s += fill([...lit, ...litB.reverse()], M.trunkLit, 0.7 - 0.3 * LJ.dawnOf());
  s += fill(T2, M.stumpTop) + sk([...T2, T2[0]], inkc(M.stump, 0.6), 2, 0.9);
  for (let k = 1; k <= 3; k++) { const rg = scr(Array.from({ length: 14 }, (_, i) => pt(i / 14 * TAU + rot, Hh + 3 * scl, R * 0.9 * k / 4 * (1 + jit(i + k * 9, 0.08))))); s += sk([...rg, rg[0]], inkc(M.stumpTop, 0.3), 1.4, 0.8); }
  const cr = scr([pt(0.8, Hh + 3, 0), pt(0.8, Hh + 3, R * 0.8)]); s += sk(cr, inkc(M.stumpTop, 0.45), 2, 0.7);
  if (torn) { for (let i = 0; i < 8; i++) { const phi = hash(i + 120) * TAU, z = 3 * i; const q = CAM.project(pt(phi, -4 - 6 * hash(i + 121), R * 1.05)); s += `<circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(Math.max(2, 5 * q.s * scl))}" fill="${M.soil}"/>`; } }
  // over the water: a pale splash trail (cut-paper lumps)
  if (torn && inPoly(B[0], B[1], PLAN.SHORE)) { const q = CAM.project([B[0], B[1], 6]); for (let i = 0; i < 7; i++) { const k = (i + 1) / 8, bx = q.x - (CAM.project([end[0], end[1], 6]).x - q.x) * 0.02 * i + jit(i, 30 * q.s), by = q.y + 6 + jit(i + 4, 10), r = (18 + 14 * hash(i)) * q.s * (1 - k * 0.4);
    s += `<path d="${scallop(bx, by, r * 0.8, i + 131, 9, 0.2)}" fill="${M.foam}" opacity="${n(0.85 - k * 0.5)}"/>`; } }
  return s;
}
function chunks(u) {
  if (u < RIP) return { fly: "", rest: "" };
  const S = PLAN.STUMP, gh = PLAN.GROUND_H; let fly = "", rest = "";
  const tau = (u - RIP) * 2.4;
  for (let i = 0; i < 22; i++) {
    const sd = 140 + i * 11, a = hash(sd) * TAU, sp = 90 + 330 * hash(sd + 1), vz = 260 + 520 * hash(sd + 2), z0 = gh + 8 + 20 * hash(sd + 7), tl = (vz + Math.sqrt(vz * vz + 4 * 490 * 6)) / 980, ts = Math.min(tau, tl), landed = tau >= tl;
    const x = S.x + Math.cos(a) * (14 + 18 * hash(sd + 3)) + Math.cos(a) * sp * ts, y = S.y + Math.sin(a) * 12 + Math.sin(a) * sp * ts * 0.8, z = Math.max(gh + 2, z0 + vz * ts - 490 * ts * ts), q = CAM.project([x, y, z]); if (q.z < 30) continue;
    const r = (5 + 11 * hash(sd + 4)) * q.s * 1.15, kind = i % 3, col = kind === 0 ? M.soil : kind === 1 ? M.stump : mix(M.cliff, M.rockLit, 0.3), spin = hash(sd + 5) * TAU + (landed ? 0 : tau * 9 * (hash(sd + 6) - 0.5));
    const poly = Array.from({ length: 6 }, (_, k) => { const an = k / 6 * TAU + spin, rr = r * (0.65 + 0.6 * hash(sd + k * 3 + 9)); return [q.x + Math.cos(an) * rr, q.y + Math.sin(an) * rr * 0.85]; });
    const sv = fill(poly, col) + sk([...poly, poly[0]], LJ.INK, 1, 0.5); if (landed) rest += sv; else fly += sv;
  }
  return { fly, rest };
}

// ================================================================ light, the set painter, draw
function lightLayer(t, dawn) {
  if (dawn > 0.6) return "";
  const a = 1 - dawn; let s = "";
  const shaft = (p0, d, w, len, al) => { const e = [p0[0] + d[0] * len, p0[1] + d[1] * len, p0[2] + d[2] * len], pp = [-d[1], d[0], 0], l = Math.hypot(pp[0], pp[1]) || 1;
    return fill(poly3([[p0[0] - pp[0] / l * w, p0[1] - pp[1] / l * w, p0[2]], [p0[0] + pp[0] / l * w, p0[1] + pp[1] / l * w, p0[2]], [e[0] + pp[0] / l * w * 1.3, e[1] + pp[1] / l * w * 1.3, e[2]], [e[0] - pp[0] / l * w * 1.3, e[1] - pp[1] / l * w * 1.3, e[2]]]), M.cliffLit, al * a * (0.8 + 0.2 * Math.sin(t * 0.6))); };
  const d = [0.62, -0.5, -0.6];
  s += shaft([-1100, -300, 2300], d, 60, 2200, 0.1) + shaft([-1100, -300, 2300], d, 26, 2200, 0.1) + shaft([-800, -520, 2300], d, 40, 2000, 0.09) + shaft([-1300, -80, 2400], d, 44, 2200, 0.08);
  const sh = PLAN.SHELF; s += fill(poly3(sh.filter((_, i) => i < 6 || i === 10).map(([x, y]) => [x - 10 + jit(x, 5), y, PLAN.SHELF_H + 0.5])), M.rockLit, 0.18 * a, ` style="mix-blend-mode:screen"`);
  return s;
}
export function pool(view, t = 0, o = {}) {
  const Vv = viewObj(view), name = typeof view === "string" ? view : "custom", mo = MOOD_OF[name] ?? { th: 0.3, dawn: 0 };
  CAM = KW.camera(Vv); V = Vv; T = t; O = o; SEED = o.seed ?? 1;
  const dawn = o.dawn ?? mo.dawn, th = o.threat ?? mo.th; if (!o.keepMood) LJ.mood(th, dawn);
  const gone_ = o.stumpGone ?? (dawn > 0.5 ? 1 : 0);
  const fx = { water: waterFx(t, LJ.dawnOf()), glints: glints(t, LJ.dawnOf()), curtain: curtain(t, LJ.dawnOf()), foam: foam(t, LJ.dawnOf()), spray: spray(t, LJ.dawnOf()), mist: mist(t, LJ.dawnOf()) };
  const ch = chunks(gone_), body = gone_ < 1 ? stumpBody(gone_) : "";
  const back = sky() + ridge() + PLAN.FOREST.map((poly, i) => poly.slice(0, -1).map((a, j) => forestWall(a, poly[j + 1], 20 + i * 90 + j * 13)).join("")).join("") + crown() + cliff() + ground() + trunks(false) + ferns(false) + poolBase() + fx.water + fx.glints + stumpHole(gone_);
  const veil = fx.curtain + fx.foam + fx.spray + fx.mist;
  const mid = shelf() + cutBlock() + (o.stumpFront ? "" : body) + ch.rest;
  const front = ferns(true) + trunks(true) + (o.stumpFront ? body : "") + ch.fly;
  const light = lightLayer(t, LJ.dawnOf());
  const out = { back, veil, mid, front, light, at: Object.fromEntries(Object.keys(ANCHORS).map((k) => [k, anchor(Vv, k)])), cam: CAM, view: Vv, k: (x, y, h = 0) => f1(CAM.project([x, y, h]).s * 25.5) };
  return out;
}
export function draw(view, t = 0, o = {}) {
  LJ.resetIds(); const S = pool(view, t, o), seed = o.seed ?? 1;
  return LJ.defs() + S.back + S.veil + S.mid + S.front + `<g style="mix-blend-mode:screen">${S.light}</g>` + LJ.grade() + LJ.vignette() + LJ.grain(seed);
}
