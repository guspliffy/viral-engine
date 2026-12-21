// Set bank: RAWHEAD AND BLOODY BONES (England, folk tale). Wraps legend-rawhead-{sets,furniture,furniture2,props,look}.mjs; the video libs stay where they are.
// ============================== USAGE ==============================
//   import { SETS } from "./rawhead.mjs";       SETS = [ { id, video, what, country, tags, views, look, draw } ]  (see ../README.md)
//   const s = SETS.find((e) => e.id === "rawhead-room");  s.views.bedSide.people -> [[x, y, k]] feet (screen px) + head height k (px, stock k = 25.5 * px per cm)
//   svg body (NO <svg> root; carries LK.defs()) = s.draw("bedSide", t = 0, { threat, p, crack, swing, fire, winEve, winMorn, lip, seed })
//   draw is self-contained: all resetIds, LK.mood(threat), the room (RS.room back / inside / leaf / front) + furniture in the video's order + painted light pools +
//   LK.grade() + LK.vignette() + LK.grain(seed). It returns the EMPTY set: people stand at views[v].people.
// Entries (2): rawhead-stairs (the cupboard under the stairs with THE door, open-tread stairs, landing: 12 views),
//   rawhead-room (the furnished cottage room: hearth, dresser, box bed, rocking chair, stool, rug, herbs: 12 views).
// Options (default): threat = the video's threat for the view's first shot (threatOf); t = SET seconds from the first shot's start (flames, herbs, chair: film clock
//   = that shot's board start + t, so the light timeline LT gives the video's levels); p 0 (camera push / drift progress 0..1); crack = the view's crack (0..1 door gap);
//   swing 0 (0..1 door leaf swing); fire = the hearth flame (default LT "fire" level at that time, floor .2 so the hearth is never cold unless 0 passed);
//   winEve / winMorn = LT window levels; lip = LT candle / fire lip on the jamb; seed 1.
//   rawhead-room draws bed back + cover and the chair (o.rock deg, default 0 still); the morning views (chairMorn, floorTom, shawlStairs) light the window, not the evening.
// Plan: cm, origin = the room's inner NW corner (x east 0-480, y south 0-400, h up). Stairs x 106-310 along y 0-80 (rise 23.6, going 20), cupboard door x 250-298 at y 83.
// people spots: plan points where the video stood people (Tom on stair 5 (218,40,118), Tom at (248,165), Granny (208,218), stool (330,150), her chair stool (440,295),
//   Tom on the bed edge (395,330)) projected through the view's own camera (shot override of the first shot); only spots with the head (163 cm up) in the frame are kept.
// ---- K4b / S0 FRAME COMPOSER (11 Dec 2026): CONTRACT: draw() is ONE string with NO back/front split: room + furniture + fire light + K5 hearth + door hardware + storm / shutter / slat bands + bed (pillow W) + grade + vignette + grain.
//   People are NOT inside it: the caller draws them after the bank draw (on top of the graded set), or passes o.insert(cam, T) to draw before the grade (inside it, after the room and bed cover).
//   New options (JD views): pillow "W" (default; "E" = Rawhead), hearthState ("fire" | "embers" | "flare" | "wet" | "ashBurst" or { state, u, level, sparks, soot, dust, dustAmt, steamTint, st }; default fire at o.fire, embers at fire 0),
//   doorBar / shoe / bow / gapLight (door hardware; default drawn in JD-DOOR, JD-DOOR-REV, JD-GAP, JD-ROOM), stool "hearth" | "door", firelight 1 (painted wall / quilt / floor light bands + floor pool). View-local placement (JD_VIEWS[v].place):
//   bed [dx] (the bed drawn at x + dx: JD-BED -30, JD-WINDOW -100 so the window stands over the pillow; its marks carry the shift), chair, rug, herbs [dx...] (a piece drawn once, or herbs again, with a shifted camera).
// ---- JERSEY DEVIL ADDITIONS (K4, 11 Dec 2026): rawhead-room grows 11 views (same plan, same camera model), a storm window, a shutter with slat light, an insert hook, cam().
//   New views (s.views[v].people = [[x, y, k]] feet px + head height k of the staging marks; s.views[v].marks = [{ who, plan: [x, y, h] }]; the camera + TARGET numbers are above JD_VIEWS below):
//     JD-BED (shot 1) JD-MOTHER (2, 9) JD-BUNDLE (3, 4) JD-HEARTH (5, 11, 22-24) JD-FLOOR (6) JD-DOOR (8, 16-21) JD-DOOR-REV (20, 21) JD-GAP (19) JD-WINDOW (12-14) JD-ROOM (10, 15, 25-28) JD-LAP (29)
//     JD-BED C (335,120,105) yaw 92 pitch 9 F 880 push 880-940, chair OFF; JD-MOTHER (350,290,85) 36/12/1400; JD-BUNDLE (315,205,45) 90/-12/1000; JD-HEARTH (300,135,45) 22/-8/1100;
//     JD-FLOOR (295,230,80) 80/38/1000; JD-DOOR (240,230,110) 133/-8/950; JD-DOOR-REV (100,340,100) -25/0/900; JD-GAP (80,330,8) 90/0/1200; JD-WINDOW (320,265,100) 118/0/1150;
//     JD-ROOM (12,50,165) 48/14/850; JD-LAP (280,310,75) -22/10/1300 push 1300-1380. (pitch + looks DOWN; yaw 0 east, 90 south.)
//   draw(view, t, o) on a JD view, or on an old view when any of storm / flash / shutter / slat / insert is passed, uses the storm pipeline (drawStorm): the room, rug, slat bands on the floor, the storm window
//     (parts/storm.mjs glass), the shutter leaf, furniture, bed, slat bands on the bed, fire pool, cold window pool, flash wash, cold sky fill, o.insert, grade + vignette + grain. Old views without those options draw as before (drawRoom, untouched).
//   New options (JD default): storm 1 (rain + sway, 0 = still), flash 0 (0..1: white-violet lightning, a 3-frame .5 / 1 / .5 is the board's call), shutter 0 (0 open leaf drawn, 1 shut; undefined on an old view = no leaf),
//     slat 0 (0..1 cold slat bands, only seen with the shutter shut), fire .45 (flame level, 0 = cold), threat .45, T (film seconds for flicker / rain; default t), body 0, rock 0, chair (1; JD-BED and JD-BUNDLE 0), seed 1,
//     insert: (cam, T) => svg, drawn AFTER the room + furniture + bed + lights and BEFORE LK.grade / vignette / grain (hearth states, door parts and props go through the grade).
//   s.cam(view, p = 0, over = {}) -> the view's camera { project([x,y,h]) -> {x,y,s,z}, poly, depth, C, F }: JD views, and the old views with their first shot's override: place parts and people in plan cm.
//   Storm window: parts/storm.mjs repaints the opening (60 x 55 cm, 4 panes) as storm sky, 3 pines, rain, a bolt; the old splayed reveal is covered. The proof board is storyboards/series/legend/jersey-devil/proof/room-views.mjs.
import * as RS from "../../../legend-rawhead-sets.mjs";
import * as RF from "../../../legend-rawhead-furniture.mjs";
import * as RF2 from "../../../legend-rawhead-furniture2.mjs";
import { LK, threatOf, LT, pools, SHOT_T } from "../../../legend-rawhead-look.mjs";
import * as STM from "../parts/storm.mjs";
import { hearth } from "../parts/hearth.mjs";
import { doorHardware } from "../parts/door.mjs";
import { floorPool } from "../../light.mjs";

const HH = 25.5;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// first shot that used each view; board start of a shot (SHOT_T has 30 entries, 15a / 15b = shot 15)
const firstShot = (v) => { const s = RS.VIEWS[v].shots; return s.slice().sort((a, b) => parseInt(a) - parseInt(b) || String(a).localeCompare(String(b)))[0]; };
const board0 = (shot) => SHOT_T[parseInt(shot) - 1];
const MORN = new Set(["chairMorn", "floorTom", "shawlStairs", "earDoor"]);

const STAIRP = [[218, 40, 118], [170, 40, 70.8], [248, 165, 0], [208, 218, 0]];
const ROOMP = [[248, 165, 0], [208, 218, 0], [330, 150, 0], [440, 295, 0], [395, 330, 0]];
function spots(view, list) {
  const sh = firstShot(view), cam = RS.cam(view, 0, RS.SHOTS[sh] ?? {}), out = [];
  for (const [x, y, h0] of list) {
    const f = cam.project([x, y, h0]), h = cam.project([x, y, h0 + 163]);
    if (cam.depth([x, y, h0]) < 30 || h.x < 0 || h.x > 1080 || h.y < -40 || h.y > 1900 || f.y > 4200 || f.s * HH < 12 || f.s * HH > 700) continue;
    out.push([Math.round(f.x), Math.round(f.y), +(HH * f.s).toFixed(1)]);
  }
  return out;
}

// common per-frame setup: shot, film time T, threat, camera, room()
function frame(view, t, o) {
  if (!RS.VIEWS[view]) throw new Error(`rawhead bank: no view "${view}" (have: ${Object.keys(RS.VIEWS).join(", ")})`);
  const sh = firstShot(view), T = board0(sh) + t, sp = RS.SHOTS[sh] ?? {}, c = RS.cam(view, o.p ?? 0, sp);
  RS.resetIds(); RF.resetIds(); RF2.resetIds(); LK.mood(o.threat ?? threatOf(sh, T));
  const winEve = o.winEve ?? LT.level("windowEve", T), winMorn = o.winMorn ?? LT.level("windowMorn", T), fire = LT.level("fire", T);
  const lip = o.lip ?? Math.min(1, Math.max(LT.level("candleTom", T), LT.level("candleGran", T)) * 0.7 + fire * 0.5);
  const crack = o.crack ?? sp.crack ?? RS.VIEWS[view].crack, swing = o.swing ?? sp.swing ?? 0;
  const r = RS.room(LK, c, T, { crack, swing, lip, winEve, winMorn, seed: o.seed ?? 1 });
  return { c, r, T, sh, fire: o.fire ?? Math.max(fire, 0.2), light: [{ light: "fire", plan: RF.FIRE_AT }, { light: "windowEve", plan: [215, 395, 115], k: 0.75 }, { light: "windowMorn", plan: [220, 5, 120], k: 0.75 }] };
}
const tail = (o) => LK.grade() + LK.vignette() + LK.grain(o.seed ?? 1);

// the cupboard under the stairs + the stairs + the landing (the bare shell, as the stair shots drew it; the hearth only in the views that look down into the room)
function drawStairs(view, t = 0, o = {}) {
  const F = frame(view, t, o), { c, r } = F, down = view === "clingDown" || view === "landingUp";
  const furn = down ? RF.rug(c, {}) + RF.hearth(c, F.T, { fire: F.fire }) + RF.stool(c, {}) : "";
  const shawl = view === "shawlStairs" ? RF2.shawlStairs(c, {}) : "";
  const spill = pools(LK, c, F.T, [{ light: "candleTom", plan: [293, 84, 66], r: 24, core: 10, k: 1.4, seed: 31 }]);
  return `${LK.defs()}<rect width="1080" height="1920" fill="#0c0a0c"/>${r.back}${furn}${r.inside}${r.leaf}${shawl}${spill}${r.front}${pools(LK, c, F.T, F.light)}${tail(o)}`;
}
// the furnished room: rug, dresser, hearth + fire, stool, herbs, rocking chair, box bed (back + cover)
function drawRoom(view, t = 0, o = {}) {
  const F = frame(view, t, o), { c, r, T } = F;
  const furn = RF.rug(c, {}) + RF.dresser(c, {}) + RF.hearth(c, T, { fire: F.fire }) + RF.stool(c, {}) + RF.beamHerbs(c, T, {}) + RF2.chair(c, T, { rock: o.rock ?? 0 });
  const morn = MORN.has(view) ? { light: [220, 5, 120], amb: 0.3, lit: 0.45 } : {};
  const bed = RF2.bed(c, { layer: "back", ...morn }), cover = RF2.bedCover(c, { body: o.body ?? 0, ...morn });
  return `${LK.defs()}<rect width="1080" height="1920" fill="#0c0a0c"/>${r.back}${furn}${bed}${r.inside}${cover}${r.leaf}${r.front}${pools(LK, c, F.T, F.light)}${tail(o)}`;
}


// ============================== JERSEY DEVIL VIEWS (K4, 11 Dec 2026): the same room, 11 new views, a storm window ==============================
// JD_VIEWS = { name: { C, yaw, pitch, F, cx, cy, push, drift, what, marks: [[who, x, y, h0]] } } on the SAME plan and camera model as RS.VIEWS (RS.cam takes the view object).
// Each view's TARGET (1080 x 1920 px, numbers measured on the proof board room-views.mjs, fire low / shutter open) is in its comment. The old 12 views and drawRoom are untouched.
// TARGETS (1080 x 1920 px at p = 0; measured with s.cam(view).project on the plan marks; the camera numbers below are the director's starting points, moved only as far as these needed):
//   JD-BED     girl feet (565,1073) k 92 (kneeling on the W end), Mother's head (89,1042) at the pillow, window centre (873,766) x 779-967 with rain, the S wall free for the shadow x 0-760 y 130-1000,
//              hearth = the hob at the left edge (the fire pool lights the left wall; the fire itself is east of the frame). The chair is OFF (it stood in front of the bed).
//   JD-MOTHER  her head at the pillow (501,1110), k 275; the corner walls above her (y 0-900) free for the shadow's head and wings.
//   JD-BUNDLE  girl (505,1236) k 176, the bundle near (505,900); the S wall above y 0-780 free (wings); the window sliver at the right edge (999,792).
//   JD-HEARTH  fire base (578,1280); he lands (586,1423) k 173; breast stones + the flue up to y 0; the chair's rocker at the right edge.
//   JD-FLOOR   the blanket mark (282,1228) k 264 on the rug / boards, the bed's side top-left y 0-700.
//   JD-DOOR    horseshoe nail (544,807), the door column x ~300-800 below it, the open shutter at the left edge, the girl on the stool (631,1512) k 134.
//   JD-DOOR-REV  hearth fire (608,1149), Mother at the hearth (702,1220) k 66 (bucket), girl in front (381,1709) k 191, the stair wall left.
//   JD-GAP     door bottom on the horizon y ~ 960-1100, the two hooves (540,1173) at floor level.
//   JD-WINDOW  window centre (712,808), his face on two panes (637,897) k 160; the shutter at the right edge. Mother is NOT in this frame (bed W end is 36 deg left at this F): see the report.
//   JD-ROOM    bed (330,1010), hearth fire (96,1039) at the left edge, door (1074,697) at the right edge, window (710,843), Mother (317,1118) k 55, girl (242,1104) k 53, he (104,1077) k 49.
//   JD-LAP     Mother on the rug (784,1550) k 274, hearth fire (351,1075) at the left, the bed top right.
const JV = (C, yaw, pitch, F, o = {}) => ({ C, yaw, pitch, F, cx: 540, cy: 960, push: null, drift: null, crack: 0.1, ...o });
export const JD_VIEWS = {
  "JD-BED": JV([285, 80, 78], 90, 10.5, 1000, { push: [1000, 1070], chair: 0, place: { bed: [-100, 0], rug: [-75, -30], herbs: [0, 150, 270] }, what: "S0 re-frame (11 Dec): from the north of the room, straight at the S wall, the bed drawn view-locally 100 cm W so the pillow stands under the window: window in the top third, the quilt ~65 % of the width, Mother's head on the pillow at the W end (final left) under the window, the girl kneeling at the E end (final right) with the bundle, the S wall right of her free and lit warm for the shadow, herbs on the beam at the top, the hearth light as painted bands. STAGING: plan points in specs (pillow (325,362,36), girl (440,352,36)) go through jdRoom's R.cam, which carries the -100 shift", marks: [["girl", 340, 352, 36], ["mother", 225, 362, 36]] }),
  "JD-MOTHER": JV([350, 275, 90], 102, 18, 1150, { chair: 0, what: "Mother's face on the pillow, the S wall above her free for the shadow's head and wings", marks: [["mother", 325, 362, 36]] }),
  "JD-BUNDLE": JV([330, 200, 45], 54, -10, 1100, { chair: 0, what: "low by the bed looking up the S wall: the girl kneeling at the bed's E end with the bundle in her hands, wings fill the top", marks: [["girl", 440, 352, 36]] }),
  "JD-HEARTH": JV([300, 135, 45], 22, -8, 1100, { what: "low, looking E into the hearth opening, the flue mouth above: embers, sparks, steam, him dropping in", marks: [["he", 455, 205, 0]] }),
  "JD-FLOOR": JV([295, 230, 80], 80, 38, 1000, { what: "looking down at the boards in front of the bed: the empty blanket in soot snow, the bed behind", marks: [["blanket", 330, 285, 0]] }),
  "JD-DOOR": JV([240, 230, 110], 133, -8, 950, { what: "from the middle of the room at the yard door (S wall W end): door, bar, horseshoe nail at 182 cm, the stool", marks: [["girl", 95, 360, 31], ["mother", 190, 300, 0]] }),
  "JD-DOOR-REV": JV([100, 340, 100], -25, 0, 900, { what: "from the door end looking NE across the room: the girl in front, the hearth and the bucket behind", marks: [["girl", 200, 270, 0], ["mother", 440, 250, 0]] }),
  "JD-GAP": JV([80, 330, 8], 90, 0, 1200, { what: "floor level at the door bottom: the gap under the door and two hooves", marks: [["hooves", 80, 375, 0]] }),
  "JD-WINDOW": JV([250, 250, 105], 100, 17, 1100, { place: { bed: [-100, 0] }, what: "from the room at the small window and the shutter: his face on two panes, Mother (bed drawn view-locally 100 cm W, pillow under the window) with her rising hand", marks: [["mother", 225, 362, 36], ["he", 220, 420, 110]] }),
  "JD-ROOM": JV([12, 50, 165], 48, 14, 850, { what: "wide from the NW corner: bed, hearth, door, rug", marks: [["mother", 330, 250, 0], ["girl", 370, 235, 0], ["he", 455, 205, 0]] }),
  "JD-LAP": JV([280, 310, 75], -22, 10, 1300, { push: [1300, 1380], what: "Mother on the rug by the hearth, his head in her lap, the girl's hand at frame left", marks: [["mother", 390, 290, 0]] }),
};
// the bed drawn with its pillow at the W end (K4b): the bed's own draw function sees a camera whose plan x is mirrored about the bed's centre (x' = 770 - x), the light mirrored with it
const BED_MX = 770, flipCam = (c, X = BED_MX) => { const m = (p) => [X - p[0], p[1], p[2]]; return { ...c, C: m(c.C), project: (p) => c.project(m(p)), depth: (p) => c.depth(m(p)), poly: (P, zn) => c.poly(P.map(m), zn) }; };
const jdCam = (view, p = 0, over = {}) => JD_VIEWS[view] ? RS.cam(JD_VIEWS[view], p, over) : RS.cam(view, p, { ...(RS.SHOTS[firstShot(view)] ?? {}), ...over });
function jdSpots(view) {
  const c = jdCam(view, 0), out = [];
  for (const [, x, y, h0] of JD_VIEWS[view].marks) {
    const f = c.project([x, y, h0]);   // marks are not always standing (kneeling, lying, hooves): keep every mark whose feet land in or just off the frame
    if (c.depth([x, y, h0]) < 30 || f.x < -60 || f.x > 1140 || f.y < 0 || f.y > 2600 || f.s * HH < 12 || f.s * HH > 700) continue;
    out.push([Math.round(f.x), Math.round(f.y), +(HH * f.s).toFixed(1)]);
  }
  return out;
}
// beamHerbs billboards blow up when a hook (x 112 / 128 / 160 / 200, y 200, h 193) is behind or beside the camera: skip the herbs then (lib gap, local guard)
const herbs = (c, T, st) => ([112, 128, 160, 200].every((x) => c.depth([x, 200, 193]) > 40 && Math.hypot(...[x, 200, 193].map((v, k) => v - c.C[k])) >= 120) ? RF.beamHerbs(c, T, st) : "");   // S0: no bunch within 120 cm of the camera (was only > 40 deep: giant blobs)
const STORM_KEYS = ["storm", "flash", "shutter", "slat", "insert"];
// view-local placement (K4b): a piece drawn through its own draw function with a camera shifted by (dx, dy): it appears at its plan spot + (dx, dy); its light shifts the other way
const shiftCam = (c, dx = 0, dy = 0) => { const m = (p) => [p[0] + dx, p[1] + dy, p[2]]; return { ...c, C: [c.C[0] - dx, c.C[1] - dy, c.C[2]], project: (p) => c.project(m(p)), depth: (p) => c.depth(m(p)), poly: (P, zn) => c.poly(P.map(m), zn) }; };
const lightFor = (dx = 0, dy = 0) => [RF.FIRE_AT[0] - dx, RF.FIRE_AT[1] - dy, RF.FIRE_AT[2]];
// the fire's painted light (Lechuza style: 2-3 flat, nested shapes, no gradient): on the S wall (plane y 400), the bed top (z 37) and the floor, strength lv = the hearth's light level
const ringPts = (cx, cy, rx, ry, n = 14, k = 0.07) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, r = 1 + k * Math.sin(i * 2.7 + cx * 0.05); return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
function fireLight(c, lv) {
  if (lv < 0.02) return { wall: "", quilt: "", floor: "" };
  const g = clamp(lv / 0.45, 0, 1.6), M = LK.M, col = ["#B8651F", "#D99A3A", "#F2C265"];
  const shape = (pts3, fill, a) => { const q = c.poly(pts3, 6); return q.length > 2 ? `<path d="M${q.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("L")}Z" fill="${fill}" opacity="${Math.min(0.9, a).toFixed(3)}"/>` : ""; };
  let wall = "", quilt = "", floor = "";
  [[420, 100, 300, 135, 0.26], [436, 104, 215, 105, 0.22], [448, 100, 125, 74, 0.2]].forEach(([cx, ch, rx, rh, a], i) => { wall += shape(ringPts(cx, ch, rx, rh).map(([x, h]) => [Math.min(479, x), 399.6, Math.max(0, h)]), col[i], a * g); });
  [[395, 358, 108, 46, 0.13], [425, 358, 64, 36, 0.14]].forEach(([cx, cy, rx, ry, a], i) => { quilt += shape(ringPts(cx, cy, rx, ry, 12, 0.05).map(([x, y]) => [Math.min(469, x), Math.min(396, Math.max(320, y)), 37]), col[i + 1], a * g); });
  [[390, 255, 150, 100, 0.2], [415, 245, 95, 66, 0.2]].forEach(([cx, cy, rx, ry, a], i) => { floor += shape(ringPts(cx, cy, rx, ry, 14, 0.06).map(([x, y]) => [Math.min(479, x), Math.min(399, y), 0]), col[i], a * g); });
  void M; return { wall, quilt, floor };
}
const herbsAt = (c, T, st, dxs) => dxs.map((dx) => { const cc = dx ? shiftCam(c, dx, 0) : c; return herbs(cc, T, dx ? { ...st, light: lightFor(dx) } : st); }).join("");
const DOOR_VIEWS = new Set(["JD-DOOR", "JD-DOOR-REV", "JD-GAP", "JD-ROOM"]);
// the storm pipeline: JD views always, old views only when a storm option is passed. Options: threat .45, fire .45, storm 1 (rain + sway 0..1), flash 0 (0..1), shutter (JD default 0 = open leaf, old views: none),
//   slat 0 (0..1 cold bands, only with the shutter shut), insert (cam, T) => svg, body 0, rock 0, seed 1, T (default t), p 0 (push progress), pillow "W" (JD) | "E" (old views),
//   hearthState "fire" | "embers" | "flare" | "wet" | "ashBurst" or { state, u, level, sparks, soot, dust, dustAmt, steamTint, st } (K5 hearth(); default "fire" at o.fire, "embers" at fire 0),
//   doorBar 0..1, shoe { slip, swing, off, lean }, bow 0..0.06, gapLight 0..1 (K5 doorHardware on the yard door; drawn when any is passed, and by default in the door views), firelight 1 (the painted fire light),
//   stool "hearth" (Rawhead spot, default) | "door" (plan (95, 360), under the horseshoe nail, shots 8 on).
function stormParts(view, t = 0, o = {}) {
  const jd = !!JD_VIEWS[view], T = o.T ?? t, c = jdCam(view, o.p ?? 0, o.over ?? {}), sp = jd ? {} : RS.SHOTS[firstShot(view)] ?? {}, pl = o.place ?? JD_VIEWS[view]?.place ?? {};   // S0: o.over (camera override of a framing), o.place (view-local placement override)
  RS.resetIds(); RF.resetIds(); RF2.resetIds(); STM.resetIds();
  const storm = o.storm ?? 1, flash = o.flash ?? 0, fire = o.fire ?? 0.45, slat = o.slat ?? 0, sh = o.shutter ?? (jd ? 0 : undefined), shut = sh === undefined ? 0 : clamp((sh - 0.6) / 0.4);
  LK.mood(o.threat ?? 0.45);
  const r = RS.room(LK, c, T, { crack: o.crack ?? sp.crack ?? RS.VIEWS[view]?.crack ?? JD_VIEWS[view]?.crack ?? 0.1, swing: o.swing ?? sp.swing ?? 0, lip: 0, winEve: 0, winMorn: 0, seed: o.seed ?? 1 });
  const bands = STM.slatBands(LK, c, { slat, flash, shutter: sh }), moon = clamp(0.5 * storm + 0.8 * flash) * (1 - 0.85 * shut);
  const lt = { amb: 0.2 + 0.08 * clamp(storm), lit: 0.6 + 0.9 * clamp(fire) };
  // K5 hearth instead of RF.hearth
  const hso = typeof o.hearthState === "string" ? { state: o.hearthState } : { ...(o.hearthState ?? {}) }, hst = hso.state ?? (fire > 0.02 ? "fire" : "embers");
  const H = hearth(c, hst, hso.u ?? 0, { T, seed: o.seed ?? 1, level: hso.level ?? (hst === "fire" ? fire : hst === "embers" && fire <= 0.02 ? 0.04 : undefined), sparks: hso.sparks, soot: hso.soot, dust: hso.dust, dustAmt: hso.dustAmt, steamTint: hso.steamTint, st: hso.st });
  const chairP = pl.chair ?? [0, 0], stoolP = pl.stool ?? [0, 0], rugP = pl.rug ?? [0, 0];
  const chair = (o.chair ?? JD_VIEWS[view]?.chair ?? 1) ? RF2.chair(chairP[0] || chairP[1] ? shiftCam(c, ...chairP) : c, T, { rock: o.rock ?? 0, ...lt, ...(chairP[0] || chairP[1] ? { light: lightFor(...chairP) } : {}) }) : "";
  const rug = rugP[0] || rugP[1] ? RF.rug(shiftCam(c, ...rugP), { ...lt, light: lightFor(...rugP) }) : RF.rug(c, lt);
  const furn = RF.dresser(c, lt) + (o.noHearth ? "" : H.svg) + RF.stool(c, { ...lt, ...(o.stool === "door" ? { at: [95, 360] } : pl.stool ? { at: [RF.STOOL.x + stoolP[0], RF.STOOL.y + stoolP[1]] } : {}) }) + herbsAt(c, T, lt, pl.herbs ?? [0]) + chair;
  const pillW = (o.pillow ?? (jd ? "W" : "E")) === "W", bdx = pl.bed?.[0] ?? 0, c1 = bdx ? shiftCam(c, bdx, 0) : c;   // the bed may sit view-locally at x + bdx (place.bed)
  const bc = pillW ? flipCam(c1) : c1, bl = pillW ? { ...lt, light: [BED_MX - RF.FIRE_AT[0] + bdx, RF.FIRE_AT[1], RF.FIRE_AT[2]] } : { ...lt, light: lightFor(bdx) };
  const bed = RF2.bed(bc, { layer: "back", ...bl }), cover = RF2.bedCover(bc, { body: o.body ?? 0, ...bl });
  const wOK = c.depth([220, 400, 122]) > 25, glass = wOK ? STM.glass(LK, c, { storm, flash, T, seed: o.seed ?? 1 }) : "", leaf = sh === undefined || !wOK ? "" : STM.shutter(LK, c, { shutter: sh, fire, flash });
  const FL = fireLight(c, (o.firelight ?? 1) * H.light.level);
  let pool = "", floorPool_ = "";
  if (H.light.level > 0.02 && c.depth(RF.FIRE_AT) > 14) { const lv = H.light.level, q = c.project(RF.FIRE_AT), Rp = Math.min(1600, 200 * q.s * (0.7 + 0.3 * lv)), core = Math.min(Rp * 0.6, 70 * q.s * (0.7 + 0.3 * lv));
    pool = LK.lightBlobs(q.x, q.y, [Rp, Rp * 0.68, core], LK.M.glowFire, [0.1 * lv, 0.16 * lv, 0.26 * lv], 11, 1);
    const f0 = c.depth([400, 250, 0]) > 14 ? c.project([400, 250, 0]) : null;
    if (f0) floorPool_ = floorPool({ x: f0.x, y: f0.y, rx: Math.min(900, 170 * f0.s), ry: Math.min(320, 62 * f0.s), col: "#FF9A40", a: 0.3 * Math.min(1, lv / 0.45) }); }
  const wash = flash > 0.02 ? `<rect width="1080" height="1920" fill="#8E86F0" opacity="${(0.14 * flash).toFixed(3)}" style="mix-blend-mode:screen"/>` : "";
  const fillA = clamp(0.05 * storm + 0.3 * slat * shut), fill = fillA > 0.01 ? `<rect width="1080" height="1920" fill="#6272B0" opacity="${fillA.toFixed(3)}" style="mix-blend-mode:screen"/>` : "";   // cold sky-fill: the room is never an empty black field (night mean 22 %+)
  const doorOn = DOOR_VIEWS.has(view) || ["doorBar", "shoe", "bow", "gapLight"].some((k) => o[k] !== undefined);
  const D = doorOn ? doorHardware(c, { bar: o.doorBar ?? 0, bounce: o.doorBounce, jump: o.doorJump, shoe: o.shoe, bow: o.bow, gapLight: o.gapLight, T, seed: o.seed ?? 1 }) : null, hw = D ? D.svg : "";   // S0: bounce (deg) + jump (cm) of the bar
  const P = { head: `${LK.defs()}<rect width="1080" height="1920" fill="#0c0a0c"/>`, rBack: r.back, flWall: FL.wall, rug, flFloor: FL.floor, bandsFloor: bands.floor, floorPool: floorPool_, glass, leaf, furn, bed, rInside: r.inside, cover, flQuilt: FL.quilt, bandsBed: bands.bed, rLeaf: r.leaf, rFront: r.front, pool, moon: STM.moonPool(LK, c, moon), wash, fill, hOver: H.over, hw, insert: o.insert ? o.insert(c, T) : "", tail: tail(o) };
  return { P, c, H, D, T, bdx, pl, view: JD_VIEWS[view] };
}
// the whole room as ONE string (the original order; the video libs and the K4 / K5 proofs call this)
function drawStorm(view, t = 0, o = {}) {
  const { P } = stormParts(view, t, o);
  return `${P.head}${P.rBack}${P.flWall}${P.rug}${P.flFloor}${P.bandsFloor}${P.floorPool}${P.glass}${P.leaf}${P.furn}${P.bed}${P.rInside}${P.cover}${P.flQuilt}${P.bandsBed}${P.rLeaf}${P.rFront}${P.pool}${P.moon}${P.wash}${P.fill}${P.hOver}${P.hw}${P.insert}${P.tail}`;
}

const V = (names, text, list) => Object.fromEntries(names.map((v) => [v, { what: text[v], people: spots(v, list) }]));
const ST = {
  frame0: "low from the south-east looking up into the open crack of the cupboard door, the stairs rising upper left (Rawhead's eye in the gap)",
  crackClose: "close on the cupboard door and its crack, jamb lit, at the crack's height", floorHeel: "floor level, the heel of the stairs and the door's bottom gap",
  slitPeek: "from just in front of the cupboard door peeking through the slit", slitOut: "from inside the cupboard looking out through the slit toward the room",
  ankle: "waist height at the stair foot looking up the stairs at an ankle on the treads", clingDown: "from above the stairs looking down at the room and the hearth",
  landingUp: "from the stair foot looking up at the landing", granClose: "close on the grandmother's position by the cupboard, stairs left",
  crackUp: "low at the crack looking up the door's crack to the top", earDoor: "morning, near the door's gap with the ear close to the crack",
  shawlStairs: "morning: the grey shawl lying over treads 6-7 and hanging down into the crack",
};
const RM = {
  eveJug: "evening: the jug on the dresser, window light, the room's west wall", eveKneel: "evening at the hearth, kneel height, from the east",
  catLie: "low from the bed side to the hob where the cat lies", granLook: "from the dresser side looking into the room toward the hearth and the chair",
  bedSide: "beside the box bed looking east to the hearth, bed in the foreground", bedToDoor: "from the bed's head back across the room to the cupboard door",
  bedClose: "close on the bed edge and the quilt", stoolInsert: "tight on the three-legged stool by the hearth",
  roomNW: "from the north-east corner across the whole room, hearth and bed", bedSit: "sitting height on the bed looking west across the rug",
  chairMorn: "morning: the empty rocking chair with Granny's shawl, window light", floorTom: "morning, floor level by the hearth, the chair behind",
};
export const SETS = [
  {
    id: "rawhead-stairs", video: "rawhead", country: "England",
    what: "Rawhead's cottage at night: the cupboard under the open-tread stairs, the cupboard door with its crack (leaf swings), stone wall, nine treads and the landing; dark, candle spill on the jamb, hearth glow; morning light for the last shots",
    tags: ["interior", "stairs", "cupboard", "door", "crack", "night", "cottage", "england", "horror", "candle", "morning"],
    views: V(Object.keys(ST), ST, STAIRP), look: LK, draw: drawStairs,
  },
  {
    id: "rawhead-room", video: "rawhead", country: "England",
    what: "the cottage's one room at night (La Lechuza look): stone hearth with fire and pot, welsh dresser with plates, beam herbs, rag rug, three-legged stool, rocking chair with shawl, box bed with patchwork quilt, the cupboard door in the wall; evening window or grey morning",
    tags: ["interior", "room", "cottage", "england", "hearth", "fire", "bed", "chair", "dresser", "night", "evening", "morning"],
    views: { ...V(Object.keys(RM), RM, ROOMP), ...Object.fromEntries(Object.keys(JD_VIEWS).map((v) => [v, { what: JD_VIEWS[v].what, people: jdSpots(v), marks: JD_VIEWS[v].marks.map(([who, x, y, h]) => ({ who, plan: [x, y, h] })) }])) },
    look: LK, draw: (view, t = 0, o = {}) => (JD_VIEWS[view] || STORM_KEYS.some((k) => o[k] !== undefined) ? drawStorm(view, t, o) : drawRoom(view, t, o)), cam: jdCam, parts: (view, t = 0, o = {}) => stormParts(view, t, o),
  },
];
