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
//   the pool is NORTH of it (y negative): the girl's rock at (-105 .. -5, -290), the falls at (30 .. 590, -1500), the stump (-185, -475). hh = 25.5 cm (stock). Camera = KW.camera.
// EXPORTS
//   PLAN        { SHORE [x,y] water polygon, SHELF [x,y] rock shelf top (2.2 x 1.4 m), SHELF_H 30, CHAIN [x,y] cliff foot line (vertex u = index), CLIFF_H 1000, FALLS { x0 30, x1 590, top 900, yAt(h) }, GAP { x0 142, x1 220, h0 100, h1 520 },
//                 STUMP { x -185, y -475, r 45 (90 cm across), h 60 }, BLOCK { x -640, y -90 } (chopping block r 28 h 45), LOG, PATH [x,y] (from the clearing down the slope to the SW), POOL_C (330,-800), TRUNKS [x,y,r] }
//   VIEWS       { name: { C, yaw, pitch, F, cx, cy, shot, wl (screen y of the water line a body is cut at, see waterLine), th, dawn, what } }.  VIEW_NAMES = the ten names.  camera(view) = KW.camera of a name or a view object.
//               F-FRAME0 F-ANKLE F-FACE F-EDGE F-LOW F-GAP F-STUMP F-WIDE F-RISE F-BANK (F-SINK is not needed: shot 17 = F-RISE with the leg tip rings at riseAt).
//   ANCHORS     3D points (cm) { girlHead girlFoot ankle rockEdge stump stumpHole gap cliffShadow pool axePlop riseAt fatherBank poleTip block log path0 }.
//   anchor(view, name) -> { x, y, k, s, z } screen px of the point (k = stock head height px = 25.5 * s; s = px per cm); cliffShadow also { w, h } = the projected size (px) of the shadow area (leave it smooth + lit).
//   sandalAt(view, t) -> { x, y, k } the red sandal floating from the girl's foot toward the falls, t seconds from the slip (0 .. 2 = the 2 s of shot 2; keeps drifting after). sandalPlan(t) -> [x, y, 0].
//   spots(view) -> [[x, y, k]] standing spots that land in the frame (feet px, stock k): see SPOTS for the plan points.  VIEW_TABLE() prints the view table.
//   pool(view, t = 0, o = {}) -> { back, veil, mid, front, light, at, cam, k(x,y,h), view } as the order above.  Layer content:
//     back  sky (flat bands, drifting cloud streaks), far ridge, forest walls (needle tufts, trunks), the cliff (strata, wet sheen, moss ledges, the GOLD-LIT area where the shadow lands, the dark hollow behind the falls),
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
const SHELF = [[-440, -178], [-250, -192], [-90, -202], [-26, -226], [-14, -300], [-30, -345], [-118, -392], [-300, -418], [-452, -380]];
const SHORE = [[330, -110], [120, -150], [10, -186], [-24, -228], [-14, -300], [-30, -345], [-118, -392], [-122, -470], [-150, -560], [-220, -700], [-300, -880], [-320, -1060], [-260, -1240], [-150, -1380], [-20, -1470],
  [200, -1476], [420, -1476], [600, -1476], [820, -1380], [960, -1150], [1010, -850], [950, -560], [800, -330], [620, -190], [470, -118]];
const CHAIN = [[-900, -700], [-720, -1050], [-480, -1380], [-250, -1500], [1000, -1500], [1250, -1300], [1400, -900]];
const FOREST = [[[-1500, 1100], [-1500, -300], [-1300, -520], [-900, -700]], [[1400, -900], [1500, -300], [1450, 500], [1500, 1100]], [[1500, 1100], [200, 1100], [-1500, 1100]]];
export const PLAN = {
  SHORE, SHELF, SHELF_H: 30, CHAIN, CLIFF_H: 1000, FOREST, GROUND_H: 25,
  FALLS: { x0: 30, x1: 590, top: 900, yAt: (h) => -1500 + 58 * Math.pow(1 - clamp(h / 900), 2.2) },
  GAP: { x0: 142, x1: 220, h0: 100, h1: 520 },
  STUMP: { x: -185, y: -475, r: 45, h: 60 },
  BLOCK: { x: -640, y: -90, r: 28, h: 45 }, LOG: { a: [-700, -40], b: [-610, -30], r: 16 },
  PATH: [[-560, -60], [-700, 150], [-900, 420], [-1150, 700]],
  POOL_C: [330, -800],
  TRUNKS: [[-330, -700, 58], [-560, -905, 72], [-770, -560, 64], [-470, -250, 48], [-1000, -300, 80], [1060, -800, 70], [1200, -450, 66], [900, -1300, 70], [620, 150, 56], [-250, 120, 50], [-900, 150, 74]],
};
const SP = (x, y, h = 0) => [x, y, h];
export const ANCHORS = {
  girlHead: SP(-105, -292, 38), girlFoot: SP(5, -263, 0), ankle: SP(-6, -268, 10), rockEdge: SP(-22, -262, 30),
  stump: SP(-185, -475, 60), stumpHole: SP(-185, -475, 0), gap: SP(181, -1486, 300), cliffShadow: SP(-300, -1470, 520), pool: SP(330, -800, 0),
  axePlop: SP(0, -330, 0), riseAt: SP(-20, -560, 0), fatherBank: SP(-200, -262, 30), poleTip: SP(-30, -440, 0), block: SP(-640, -90, 45), log: SP(-655, -35, 16), path0: SP(-560, -60, 25),
};
const SHADOW = { w: 640, h: 700 };
// the sandal floats from the girl's foot toward the falls: 2 s slip + 2 s more
export function sandalPlan(t) {
  const u = clamp(t / 4), d = u * u * (3 - 2 * u * 0.5), x = lerp(-4, 150, d) + 5 * Math.sin(t * 2.1), y = lerp(-262, -700, d) + 3 * Math.sin(t * 1.6);
  return [x, y, 0];
}
// standing spots (plan cm, feet; the stock hh 25.5)
const SPOTS = { shelfW: [-310, -285, 30], shelfM: [-200, -262, 30], shelfE: [-80, -300, 30], shelfN: [-150, -355, 30], bankStump: [-260, -520, 25], bankN: [-215, -620, 25], clear: [-560, -60, 25], clearE: [-440, -110, 25], pathA: [-700, 150, 25], pathB: [-900, 420, 25] };

// ---------------------------------------------------------------- the ten views (camera numbers solved from the keys; see VIEW_TABLE)
export const VIEWS = {
  "F-FRAME0": { C: [0, 0, 224], yaw: -90, pitch: 0, F: 1100, cx: 540, cy: 828, shot: 1, wl: 1520, th: 0.1, dawn: 0, what: "low 3/4 from the bank: rock lower third, falls + gap + cliff shadow above" },
  "F-ANKLE": { C: [95, -150, 40], yaw: -133, pitch: 14, F: 1500, cx: 540, cy: 900, shot: 2, wl: 1500, th: 0.25, dawn: 0, what: "close on the rock edge at water level: the ankle and the loops" },
  "F-FACE": { C: [-100, -150, 52], yaw: -90, pitch: 6, F: 1250, cx: 540, cy: 930, shot: 3, wl: 1650, th: 0.35, dawn: 0, what: "close on the rock: the sleeper's face" },
  "F-EDGE": { C: [-960, -20, 150], yaw: -22, pitch: 2, F: 900, cx: 540, cy: 900, shot: 4, wl: 1500, th: 0.3, dawn: 0, what: "the clearing edge: chopping block, the pool and falls far" },
  "F-LOW": { C: [-60, -215, 45], yaw: -62, pitch: 2, F: 1000, cx: 540, cy: 900, shot: 5, wl: 1250, th: 0.45, dawn: 0, what: "low over the pool from the rock, falls far" },
  "F-GAP": { C: [181, -1190, 250], yaw: -90, pitch: 2, F: 1500, cx: 540, cy: 960, shot: 7, wl: 1700, th: 0.65, dawn: 0, what: "close through the gap in the falls" },
  "F-STUMP": { C: [-330, -60, 95], yaw: -75, pitch: 3, F: 1250, cx: 540, cy: 900, shot: 8, wl: 1500, th: 0.85, dawn: 0, what: "stump + rock + falls" },
  "F-WIDE": { C: [-700, 480, 360], yaw: -58, pitch: 9, F: 720, cx: 540, cy: 960, shot: 10, wl: 1500, th: 0.15, dawn: 0, what: "the whole pool from the path" },
  "F-RISE": { C: [-215, -205, 287], yaw: -62, pitch: 0, F: 1100, cx: 540, cy: 640, shot: 14, wl: 1150, th: 0.45, dawn: 1, what: "dawn, across the pool from the bank: she rises mid-right, the father left foreground" },
  "F-BANK": { C: [60, -150, 190], yaw: -150, pitch: 4, F: 1000, cx: 540, cy: 900, shot: 15, wl: 1500, th: 0.3, dawn: 1, what: "dawn: the father on the bank seen from the water" },
};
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
