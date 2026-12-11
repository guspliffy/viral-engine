// Painted Skin (China, legend): THE WORLD = one plan per set, one 3D camera, every framing a named view (builder A, 11 Dec 2026).
// Source: design/DESIGN-SETS.md sections 2, 4 + STORY.md (44 shots). Pure geometry + timing; no colours (those are legend-pskin-look.mjs). Model: legend-kuchi-world.mjs.
// Units: plan cm, x east, y south, h up. yaw 0 looks east, 90 south, -90 north, 180 west; pitch + looks DOWN. project([x, y, h]) -> { x, y, s (px per cm), z (depth cm) } on the
// 1080 x 1920 frame (cx 540; cy per view, default 960). Stock people: hh 25.5 cm (Wang 166, Chen 160, Taoist 172, madman 158, the demon 190 standing / 100 head h kneeling).
// THREE SETS, THREE LOCAL ORIGINS (a view only ever sees its own set; ANCHORS are prefixed s1 / s2 / s3):
//   S1 study + courtyard: origin = centre of the study's south wall at the ground, ON the torn hole's vertical (courtyard south y > 0, study north y < 0, floor h 15 inside).
//   S2 market:           origin = the temple door sill at the north end of the square (square y 0..900 x +-420, the lantern lane runs south y 900..4200, x +-170).
//   S3 bedroom:          origin = the centre of the paper door sill in the EAST wall (room x -520..0, y -240..240; bed head at the west wall; the courtyard and the far study window are east, x > 0).
// ============================== USAGE ==============================
//   import * as PW from "./legend-pskin-world.mjs";
//   PW.PLAN            every plan constant per set: S1 {WALL, WINDOW, HOLE (40 x 52, centre h 135), COURT, GATE (moon gate r 110 at x 620), JARS, PLUM, STUDY (table, candle, ink, shelf, mat, scroll jar), SPOTS}, S2 {SQUARE, LANE, STALL, HEAP, TEMPLE, LANTERNS, SHOPS, SPOTS},
//                      S3 {ROOM, DOOR, HOOK (outside, east post), BED, SCREEN, DRESSER (table + round bronze mirror + stool + candle), LAMP stand, WINDOW (east wall), SPOTS}.
//   PW.camera(view)    the Adze camera() copied verbatim: { project, poly(P3, zn = 14), depth, F, C, v }.
//   PW.VIEWS           { name: { C, yaw, pitch, F, cx: 540, cy, set, shots: [..], note } } every named view (yaw / pitch are computed ONCE from "camera at C looks at this anchor", rounded to .1; the numbers are what counts).
//                      S1: s1-hole s1-hole-end s1-inside-med s1-close s1-from-inside s1-face-big s1-courtyard-wide
//                      S2: s2-lane-track s2-stall s2-taoist-close s2-whisk s2-heap-dawn s2-heap-med s2-madman-close s2-chen-close s2-temple
//                      S3: s3-door-out s3-bed-to-door s3-door-paper s3-bed-two s3-bed-close s3-screen s3-bed-med s3-fight s3-wrist s3-gourd s3-skin-roll s3-brush-floor s3-chen-below s3-bed-dawn
//                          s3-dressing-back s3-wang-face s3-mirror s3-chen-turn
//   PW.view(name, over)   a copy with overrides.   PW.track(name, g)  the tracking view at a runner position: track("s2-lane-track", { y }) -> C [0, y - 300, 120] yaw 90 (camera NORTH of the runner, looking south:
//                      a runner going north comes AT the camera (shot 7), a runner going south shows the back (shot 24)). VIEWS holds it at y 2400.
//   PW.PUSH            { shot: { view, to } } the moves STORY names: 1 s1-hole -> s1-hole-end (slow push into the hole); 31 s3-skin-roll -> s3-brush-floor (push past the rolled skin to the floor).
//   PW.VIEW_OF         { shot 1..44: view name } the main view of each shot; PW.EXTRA_SHOTS { view: [shots] } views a shot uses besides its main one (43: s3-wang-face is the first half, cut to s3-mirror).
//   PW.SHOT_T          { 1..44, END }  the start times of STORY.md's table (the board passes its own T).  PW.shotBeats(T = SHOT_T, o = {}) -> beats [{ t0, t1, view, to?, shot }];
//                      o.g7 = [y0, y1] makes shot 7 a tracking move on Wang's y (default [3700, 1100], he runs north), o.g24 = [y0, y1] shot 24 (default [700, 3500], south). Both linear.
//   PW.viewAt(t, beats = shotBeats()) -> the view object at posted time t (lerp of C, yaw, pitch, F, cx, cy; smoothstep; name = the beat's view).   PW.cameraAt(t, beats).
//   PW.light(T = SHOT_T, o = {}) a lightTimeline, level 0..1 per source: candle1 (S1 candle + the glow in the study window: on shots 1-6, off from T[7]), studyWin (= candle1), moon (.9 night; .25 from T[34] pale before dawn; 0 at
//                      T[41]; .9 again from T[42]), dawn (0; .7 shots 34-38; 0 in 39-40 (lamp room); 1 at 41; 0 from T[42]; = SHOT_DAWN in the look), lantern (1; 0 from T[34]: S2 lanterns out at grey dawn), lamp (S3 oil lamp: on from T[11], LOW .35 from T[12]
//                      (Chen turns it low), OUT at T[19] + o.fall (default .5 s: it falls), relit 1 at T[21], .5 in 41, off at T[42]), candle3 (S3 dressing-table candle: on T[42] + o.blackIn (default .4 s: the
//                      black frame first), out at T[44] + o.blow (default 1.0 s)), black (1 while the screen is the only near-black frame: T[42] .. + o.blackIn, and T[44] + o.blow .. END (0.8 s, then cut)).
//                      PW.LIGHT = light(SHOT_T).  PW.LIGHT.level(name, t) -> 0..1.
//   PW.lampLevel(base, t) the ONE intensity curve of a flame: low floor .3 (a lamp turned low is still a lamp), no dip.
//   PW.MOON            { az 100, azS3 0, el0 14, el1 22 } (az 0 east, 90 south). S1 + S2: az 100 (south, a little west: it lights the study wall face; behind a north-looking camera). S3: azS3 0 (EAST, outside the door: it lights the paper door from outside).
//   PW.moonEl(t, T) = el lerped over the video.   PW.moonDir(el, az).   PW.moonAt(cam, el = 14, az = MOON.az; S3 views pass MOON.azS3) -> { x, y, R, visible } screen centre + disc radius R = clamp(110 * F / 1100, 100, 150).
//   PW.ANCHORS         3D points (cm): s1* / s2* / s3* plan points and the people spots (feet / head / hands / faces). PW.VIEW_ANCHORS { view: [names] } = what each view must show (viewTable checks them).
//   PW.anchor(view, name) -> { x, y, s } ; PW.viewTable(names?) -> rows [{ view, set, shots, C, yaw, pitch, F, cy, anchors, inFrame, moon, line }] (printed into design/anchors-world.json).
// NUMBERS I CHOSE (not in the design; the director can overrule): hole 40 x 52 cm ("size of a face", read generously so the whole demon is seen through it at 250 cm: visible patch at her plane ~ 55 x 70 cm);
//   S1 window h 85..195 x +-70 in the south wall; her kneeling spot (20,-150) NORTH of the low table (20,-105), so the window sees her over the table; the moon gate sits in the same wall line east of the study (x 620) so shot 6 holds
//   window + gate + runner in one wide; S3 the door is in the EAST wall and the bed head at the WEST wall, so shots 11-14 look down the room's axis from behind the pillow; Chen sleeps on the north side, Wang on the south; the screen is NORTH of the bed; the dressing table on the south wall (Chen faces south) so shot 42 sees Chen and Wang; the window is in the south wall.
// Deterministic: no random, no clock (nothing reads the time).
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

// ---------------------------------------------------------------- the plan (cm)
// S2 lantern strings across the lane: y every 450 from 1000 to 3700; per string 3 lanterns (centre h 330, sides h 305 at x +-95), on strings from wall to wall at h 345.
const LANTERNS = []; for (let k = 0; k < 7; k++) { const y = 1000 + 450 * k; LANTERNS.push({ y, stringH: 345, at: [[0, y, 330], [-95, y, 305], [95, y, 305]] }); }
// the square also has two strings (y 250, 650) so the lane's light reaches the stall
for (const y of [250, 650]) LANTERNS.push({ y, stringH: 350, at: [[-300, y, 320], [0, y, 335], [300, y, 320]] });
export const PLAN = {
  S1: {
    WALL: { y: 0, x: [-320, 320], h: 280, floor: 15, note: "study south wall: dark wood posts, the lattice window; plaster wall continues east x 320..900 with the moon gate" },
    WINDOW: { x: [-70, 70], h: [85, 195], pattern: "ice-crack lattice + paper" },
    HOLE: { c: [0, 0, 135], w: 40, h: 52, fibre: "6-9 px torn paper fibres" },
    COURT: { x: [-420, 900], y: [0, 900], ground: "packed earth", farWallY: 900 },
    GATE: { c: [620, 0, 125], r: 110, wall: "white plaster, grey tile coping h 250" },
    JARS: [[150, 60], [-70, 55]], PLUM: [450, 170],
    STUDY: { x: [-320, 320], y: [-420, 0], table: { c: [20, -105], size: [100, 50], h: 38, lacquer: "dark red-brown" }, candle: [52, -105, 38], inkRed: [-12, -92, 38], inkBlack: [-4, -118, 38],
      brushRest: [8, -122, 38], mat: { c: [0, -130], size: [260, 190] }, shelf: [-150, -410], scrollJar: [190, -330], skinOnTable: [20, -105, 40] },
    SPOTS: { wangOut: [-24, 150], wangRun0: [-30, 90], wangRun1: [560, 60], demonKneel: [20, -150], demonStand: [20, -170] },
  },
  S2: {
    SQUARE: { x: [-420, 420], y: [0, 900], note: "grey slate ground; shuttered shops on both sides; the temple wall closes the north end" },
    LANE: { x: [-170, 170], y: [900, 4200], shopsH: 300 },
    STALL: { table: { c: [-250, 420], size: [130, 60], h: 75 }, backWallX: -420, note: "Taoist's folding table, plain cloud cloth, bells, red charm papers with drawn circles (NO writing)" },
    HEAP: { c: [230, 300], size: [170, 120], h: 65, note: "rubbish heap: baskets, broken jars; the madman lies on top" },
    TEMPLE: { door: [0, 0], w: 170, h: 260, steps: 40, insideDark: true },
    LANTERNS, SHOPS: { left: -170, right: 170 },
    SPOTS: { taoist: [-250, 360], wang8: [-190, 560], chen22: [-205, 520], madman: [230, 300], chenKneel: [210, 400], crowd: [[60, 640], [-60, 760], [300, 620]], templeStep: [0, 60] },
  },
  S3: {
    ROOM: { x: [-520, 0], y: [-240, 240], h: 280, note: "door in the EAST wall (x 0), bed head at the WEST wall: the room's long axis is the view axis of shots 11-14" },
    DOOR: { y: [-85, 85], h: 200, x: 0, note: "sliding paper door in the east wall, the moon (east, outside) lights it; shadows of anyone outside land on it" },
    HOOK: { p: [12, -92, 175], note: "on the OUTER face of the north door post; the whisk hangs from it (its shadow on the paper)" },
    BED: { x: [-510, -310], y: [-75, 75], head: "west wall", mattressH: 55, canopyH: 210, curtains: "dark, tied back" },
    SCREEN: { c: [-400, -210], w: 220, h: 190, note: "tall paper screen NORTH of the bed, faces south; the silhouettes of 20 and 29 land on it" },
    DRESSER: { c: [-250, 215], size: [150, 50], h: 75, mirror: { c: [-250, 212, 102], r: 18, stand: "round bronze mirror on a stand" }, stool: [-250, 150, 45], candle: [-198, 208, 78], note: "south wall; Chen sits on the stool facing south" },
    LAMP: { c: [-330, -105], standH: 85, note: "oil lamp on a stand at the bed's foot, north side (Chen's side)" },
    WINDOW: { c: [-120, 240], w: 120, h: [90, 200], note: "south wall, ice-crack lattice paper; the grey-rose dawn comes through it (41); the old woman bolts for it (27)" },
    FAR_STUDY_WINDOW: [1700, -60, 135],
    SPOTS: { wangHang: [22, -62], chenSit: [-420, -35], wangLie: [-440, 40], wangSit42: [-350, 40], demonAtBed: [-400, 105], oldWoman: [-340, 105], taoist: [-290, 80], girlDoor: [-10, 0], chenDresser: [-250, 150], chenKneel: [-400, 115] },
  },
};
const S1 = PLAN.S1, S2 = PLAN.S2, S3 = PLAN.S3;

// ---------------------------------------------------------------- anchors (3D points, cm)
export const ANCHORS = {
  // S1
  s1Hole: [0, 0, 107], s1HoleTop: [0, 0, 178], s1HoleBot: [0, 0, 36], s1WindowC: [0, 0, 105], s1Table: [20, -105, 38], s1Candle: [58, -112, 38], s1Skin: S1.STUDY.skinOnTable,
  s1DemonKneelHead: [20, -150, 82], s1DemonStandHead: [20, -170, 172], s1DemonStandFeet: [20, -170, 15], s1DemonChest: [20, -170, 125], s1DemonHandL: [-5, -160, 130],
  s1WangHead: [-24, 150, 138], s1WangHand: [-39, 6, 23], s1GateC: S1.GATE.c, s1GateTop: [620, 0, 235], s1Wang6Start: [-30, 90, 85], s1Wang6End: [560, 60, 85], s1Jar: [150, 60, 45], s1Plum: [450, 170, 150],
  s1ScrollJar: [190, -330, 40], s1Shelf: [-150, -410, 100],
  // S2
  s2Temple: [0, 0, 130], s2TempleTop: [0, 0, 260], s2StallTable: [-250, 420, 75], s2TaoistHead: [-250, 360, 160], s2TaoistHands: [-250, 400, 105], s2WangHead8: [-190, 560, 150], s2ChenHead22: [-205, 520, 140],
  s2WhiskHands: [-235, 450, 108], s2HeapTop: [230, 300, 65], s2MadmanHead: [230, 300, 85], s2ChenKneelHead: [210, 400, 90], s2ChenHands: [205, 395, 60], s2Crowd1: [60, 640, 150], s2Crowd2: [-60, 760, 150],
  s2Lantern1: [0, 1000, 330], s2Lantern3: [0, 1900, 330], s2Lantern6: [0, 3250, 330], s2LaneFar: [0, 3900, 120], s2WangRun: [0, 2400, 100],
  // S3
  s3DoorMid: [0, 0, 100], s3DoorTop: [0, 0, 200], s3DoorFoot: [0, 0, 0], s3Hook: S3.HOOK.p, s3Whisk: [14, -92, 140], s3WangHang: [22, -62, 150], s3FarStudyWin: S3.FAR_STUDY_WINDOW,
  s3ChenHead: [-420, -35, 125], s3WangFace: [-440, 40, 72], s3WangChest: [-390, 40, 62], s3Lamp: [-330, -105, 100], s3Screen: [-400, -210, 100], s3ScreenTop: [-400, -210, 190],
  s3Mirror: S3.DRESSER.mirror.c, s3DresserTop: [-250, 215, 75], s3ChenBack: [-250, 150, 105], s3Candle3: S3.DRESSER.candle, s3WangSit: [-350, 40, 105], s3Window: [-120, 240, 145],
  s3OldWomanHead: [-340, 105, 125], s3OldWomanWrist: [-370, 80, 85], s3TaoistHead: [-290, 80, 165], s3DemonHead: [-400, 105, 175], s3GirlDoorHead: [-10, 0, 150],
  s3BrushFloor: [-300, 70, 3], s3SkinRoll: [-320, 85, 20], s3GourdHands: [-290, 55, 100], s3ChenFace40: [-400, 110, 108], s3ChenDresserFace: [-250, 150, 100],
};

// ---------------------------------------------------------------- the views
// look(C, P, F, cy): the camera at C aimed at the point P (yaw / pitch computed once, rounded to .1). This is how every view is built, so nothing is placed by eye.
const aim = (C, P) => { const d = [P[0] - C[0], P[1] - C[1], P[2] - C[2]], h = Math.hypot(d[0], d[1]); return { yaw: Math.atan2(d[1], d[0]) * 180 / Math.PI, pitch: -Math.atan2(d[2], h) * 180 / Math.PI }; };
const r1 = (x) => Math.round(x * 10) / 10;
const look = (C, P, F, cy = 960) => { const a = aim(C, P); return { C, yaw: r1(a.yaw), pitch: r1(a.pitch), F, cx: 540, cy }; };
const A = ANCHORS;
const V = (set, shots, note, v) => ({ ...v, set, shots, note });
export const track = (name, g) => ({ C: [0, g.y - 300, 120], yaw: 90, pitch: -1, F: 1400, cx: 540, cy: 960 });
const RAW = {
  // ---- S1 (study + courtyard)
  "s1-hole": V("S1", [1], "frame 0: from behind Wang's shoulder (head + hand lower left) through the torn hole; the demon whole at her table; slow push (PUSH 1)", { C: [20, 278, 210], yaw: -90, pitch: 0, F: 1750, cx: 814, cy: 347 }),   // B2: straight-on shift lens (key-I1: window x 278-1097, hole c (688, 996), table 605-1024)
  "s1-hole-end": V("S1", [1], "end of the push of shot 1: closer to the hole", { C: [20, 230, 205], yaw: -90, pitch: 0, F: 1900, cx: 765, cy: 170 }),   // B2: end of the push, hole ~1000 px wide fills the frame
  "s1-inside-med": V("S1", [2], "inside, medium: she stands and shakes the skin out; camera inside at the window wall", look([10, -25, 132], [20, -150, 92], 820)),   // B2: lower aim + wider so the table, the candle and the back wall are in frame
  "s1-close": V("S1", [3], "close: the skin slides down over her head (face >= 400 px)", look([10, -40, 135], [20, -170, 150], 2400)),
  "s1-from-inside": V("S1", [4], "from inside behind her: the torn hole + Wang's eye, her head foreground turns to it", look([55, -270, 150], A.s1Hole, 1500)),
  "s1-face-big": V("S1", [5], "her face big at the hole (camera = Wang's eye at the hole)", look([0, 12, 150], [20, -170, 160], 2800)),
  "s1-courtyard-wide": V("S1", [6], "wide low: Wang runs window -> moon gate, the window glows behind him", look([310, 760, 85], [310, 0, 105], 1000)),
  // ---- S2 (market)
  "s2-lane-track": V("S2", [7, 24], "tracking: camera 3 m ahead (north) of the runner, looking south down the lantern lane; use track() / shotBeats g7, g24", track("s2-lane-track", { y: 2400 })),
  "s2-stall": V("S2", [8, 22], "the Taoist's stall: Wang / Chen runs in from the south and grabs / thrusts", look([-60, 700, 125], [-230, 430, 105], 1100)),
  "s2-taoist-close": V("S2", [9, 23], "the Taoist close, dead calm", look([-170, 545, 120], [-250, 360, 130], 2300)),
  "s2-whisk": V("S2", [10], "two-shot on the hands: the whisk held out, Wang takes it in both hands", look([-110, 540, 115], A.s2WhiskHands, 1300)),
  "s2-heap-dawn": V("S2", [34], "grey before dawn: the heap, the madman, people stepping around, Chen kneeling", look([-60, 900, 110], [230, 300, 60], 1000)),
  "s2-heap-med": V("S2", [35], "he whacks her shoulder; the crowd laughs", look([90, 520, 110], [220, 330, 95], 1800)),
  "s2-madman-close": V("S2", [36], "he hawks and spits into his palm, holds it out", look([150, 430, 105], A.s2MadmanHead, 2400)),
  "s2-chen-close": V("S2", [37], "Chen close: tears, swallows", look([200, 540, 92], A.s2ChenKneelHead, 2600)),
  "s2-temple": V("S2", [38], "the madman walks into the temple doorway, she follows: empty", look([0, 520, 115], A.s2Temple, 1300)),
  // ---- S3 (bedroom)
  "s3-door-out": V("S3", [11, 21, 33], "from behind the bed head down the room's axis through the (open) door: Chen (north side) + lamp lower left, Wang at the hook outside, the far study window dark behind him", look([-545, 15, 150], [0, -10, 110], 900)),
  "s3-bed-to-door": V("S3", [12], "from the pillow end to the glowing paper door, the whisk's shadow on it", look([-470, 10, 120], A.s3DoorMid, 1500)),
  "s3-door-paper": V("S3", [13, 14, 16, 17, 18], "square on the moonlit paper door: shadows, the whisk, the girl", look([-300, 0, 110], [0, 0, 105], 1250)),
  "s3-bed-two": V("S3", [15], "calm beat: Chen and Wang two-shot from the foot, faces", look([-250, -10, 115], [-410, 0, 85], 1500)),
  "s3-bed-close": V("S3", [19, 32], "close at the bed: Chen screams / Chen kneels to the Taoist", look([-300, 60, 100], [-420, -35, 110], 1700)),
  "s3-screen": V("S3", [20, 29], "only the paper screen north of the bed: the silhouettes (the bed edge shows low in frame)", look([-400, 130, 130], [-400, -210, 105], 1300)),
  "s3-bed-med": V("S3", [25, 39], "medium on the bed from the SE: the old woman / Chen bends over Wang's chest", look([-200, 160, 125], [-400, 20, 70], 1000)),
  "s3-fight": V("S3", [27, 28], "the Taoist swings, the old woman bolts for the south window; the skin slides off", look([-250, -140, 120], [-240, 150, 100], 900)),
  "s3-wrist": V("S3", [26], "close: her sleeve slides back, the green wrist", look([-300, 140, 100], A.s3OldWomanWrist, 2400)),
  "s3-gourd": V("S3", [30], "the Taoist uncorks the gourd, the smoke streams in", look([-130, 120, 95], A.s3GourdHands, 1500)),
  "s3-skin-roll": V("S3", [31], "he rolls the skin up like a scroll (push past it, PUSH 31)", look([-210, 150, 100], A.s3SkinRoll, 1500)),
  "s3-brush-floor": V("S3", [31], "end of the push of shot 31: the floor, the red-tipped brush", look([-260, 130, 50], A.s3BrushFloor, 2000)),
  "s3-chen-below": V("S3", [40], "close on Chen's face from below, Wang's open robe at the bottom of frame", look([-400, 40, 66], A.s3ChenFace40, 1800)),
  "s3-bed-dawn": V("S3", [41], "dawn: Wang's face on the pillow, the grey-rose paper window south", look([-330, -130, 100], A.s3WangFace, 1500)),
  "s3-dressing-back": V("S3", [42], "that night: Chen at the dressing table, back to us, candle; Wang sitting up in bed (left) watching", look([-120, -60, 125], [-300, 150, 90], 850)),
  "s3-wang-face": V("S3", [43], "Wang's face: he hears it (first half of 43, cut / pan to s3-mirror)", look([-250, -40, 110], A.s3WangSit, 1700)),
  "s3-mirror": V("S3", [43], "over Chen's shoulder into the bronze mirror: the jade brush painting her brows", look([-250, 60, 118], A.s3Mirror, 2400)),
  "s3-chen-turn": V("S3", [44], "Wang's POV from the bed: she turns and smiles, blows out the candle", look([-350, 40, 100], [-240, 160, 105], 1300)),
};
export const VIEWS = {}; for (const k in RAW) VIEWS[k] = RAW[k];
export const view = (name, over = {}) => { const v = VIEWS[name]; if (!v) throw new Error(`pskin world: no view "${name}" (have: ${Object.keys(VIEWS).join(", ")})`); return { ...v, C: [...v.C], name, ...over }; };
// the moves inside a shot (STORY.md); `to` is a view name or a partial view
export const PUSH = { 1: { view: "s1-hole", to: "s1-hole-end" }, 31: { view: "s3-skin-roll", to: "s3-brush-floor" } };
export const VIEW_OF = { 1: "s1-hole", 2: "s1-inside-med", 3: "s1-close", 4: "s1-from-inside", 5: "s1-face-big", 6: "s1-courtyard-wide", 7: "s2-lane-track", 8: "s2-stall", 9: "s2-taoist-close", 10: "s2-whisk",
  11: "s3-door-out", 12: "s3-bed-to-door", 13: "s3-door-paper", 14: "s3-door-paper", 15: "s3-bed-two", 16: "s3-door-paper", 17: "s3-door-paper", 18: "s3-door-paper", 19: "s3-bed-close", 20: "s3-screen",
  21: "s3-door-out", 22: "s2-stall", 23: "s2-taoist-close", 24: "s2-lane-track", 25: "s3-bed-med", 26: "s3-wrist", 27: "s3-fight", 28: "s3-fight", 29: "s3-screen", 30: "s3-gourd", 31: "s3-skin-roll",
  32: "s3-bed-close", 33: "s3-door-out", 34: "s2-heap-dawn", 35: "s2-heap-med", 36: "s2-madman-close", 37: "s2-chen-close", 38: "s2-temple", 39: "s3-bed-med", 40: "s3-chen-below", 41: "s3-bed-dawn",
  42: "s3-dressing-back", 43: "s3-mirror", 44: "s3-chen-turn" };
export const EXTRA_SHOTS = { "s3-wang-face": [43], "s1-hole-end": [1], "s3-brush-floor": [31] };

// ---------------------------------------------------------------- time: shots -> beats -> the camera at t
// start times of STORY.md's table (placeholder: the board passes its own T); END placeholder 92.0
export const SHOT_T = { 1: 0, 2: 2.0, 3: 3.8, 4: 6.2, 5: 7.8, 6: 9.0, 7: 11.0, 8: 15.4, 9: 17.2, 10: 20.0, 11: 22.6, 12: 24.6, 13: 26.0, 14: 27.6, 15: 29.8, 16: 31.3, 17: 33.6, 18: 35.0, 19: 36.4, 20: 37.4,
  21: 40.2, 22: 41.4, 23: 43.2, 24: 45.0, 25: 47.0, 26: 49.4, 27: 50.8, 28: 52.6, 29: 54.6, 30: 56.0, 31: 57.6, 32: 59.4, 33: 61.0, 34: 65.4, 35: 67.6, 36: 70.6, 37: 72.4, 38: 74.4, 39: 76.4, 40: 78.4,
  41: 81.0, 42: 84.0, 43: 86.4, 44: 88.4, END: 92.0 };
export function shotBeats(T = SHOT_T, o = {}) {
  const out = [], end = (k) => (k === 44 ? T.END : T[k + 1]), g7 = o.g7 ?? [3700, 1100], g24 = o.g24 ?? [700, 3500];
  for (let k = 1; k <= 44; k++) {
    let view = VIEW_OF[k], to = PUSH[k] ? PUSH[k].to : undefined, lin = false;
    if (k === 7) { view = { ...track("s2-lane-track", { y: g7[0] }), name: "s2-lane-track" }; to = track("s2-lane-track", { y: g7[1] }); lin = true; }
    if (k === 24) { view = { ...track("s2-lane-track", { y: g24[0] }), name: "s2-lane-track" }; to = track("s2-lane-track", { y: g24[1] }); lin = true; }
    out.push({ t0: T[k], t1: end(k), view, ...(to ? { to } : {}), shot: k, ...(lin ? { lin: true } : {}) });
  }
  return out;
}
const BEATS = shotBeats();
const resolve = (v) => (typeof v === "string" ? view(v) : { ...v, C: v.C ? [...v.C] : undefined });
export function viewAt(t, beats = BEATS) {
  let b = beats[beats.length - 1]; for (const x of beats) if (t >= x.t0 && t < x.t1) { b = x; break; }
  const Av = resolve(b.view), name = typeof b.view === "string" ? b.view : b.view.name;
  if (!b.to) return { ...Av, name };
  const Z = { ...Av, ...(typeof b.to === "string" ? VIEWS[b.to] : b.to) }, u = b.lin ? clamp((t - b.t0) / (b.t1 - b.t0)) : ease((t - b.t0) / (b.t1 - b.t0 || 1));
  return { C: Av.C.map((c, i) => lerp(c, Z.C[i], u)), yaw: lerp(Av.yaw, Z.yaw, u), pitch: lerp(Av.pitch, Z.pitch, u), F: lerp(Av.F, Z.F, u), cx: lerp(Av.cx, Z.cx, u), cy: lerp(Av.cy, Z.cy, u), name };
}
export const cameraAt = (t, beats = BEATS) => camera(viewAt(t, beats));

// ---------------------------------------------------------------- light timeline + the moon
export function light(T = SHOT_T, o = {}) {
  const e = T.END, s = 0.0005, fall = o.fall ?? 0.5, blackIn = o.blackIn ?? 0.4, blow = o.blow ?? 1.0;
  return lightTimeline({
    candle1: { keys: [[T[1], 1], [T[7] - s, 1], [T[7], 0], [e, 0]] },       // S1 candle, shots 1-6 (the study window still glows in 6)
    studyWin: { keys: [[T[1], 1], [T[7] - s, 1], [T[7], 0], [e, 0]] },      // the lit study window seen from outside (6); dark from 7 (and in 11)
    moon: { keys: [[T[1], 0.9], [T[34] - s, 0.9], [T[34], 0.25], [T[41] - s, 0.25], [T[41], 0], [T[42] - s, 0], [T[42], 0.9], [e, 0.9]] },
    dawn: { keys: [[T[1], 0], [T[34] - s, 0], [T[34], 0.7], [T[39] - s, 0.7], [T[39], 0], [T[41] - s, 0], [T[41], 1], [T[42] - s, 1], [T[42], 0], [e, 0]] },
    lantern: { keys: [[T[1], 1], [T[34] - s, 1], [T[34], 0], [e, 0]] },
    // S3 oil lamp: on 11, low .35 from 12 (turned low), OUT when it falls in 19, relit in 21, .5 at dawn 41, off for the night scene 42
    lamp: { keys: [[T[11] - s, 0], [T[11], 1], [T[12] - s, 1], [T[12], 0.35], [T[19] + fall - s, 0.35], [T[19] + fall, 0], [T[21] - s, 0], [T[21], 1], [T[41] - s, 1], [T[41], 0.5], [T[42] - s, 0.5], [T[42], 0], [e, 0]] },
    candle3: { keys: [[T[42] + blackIn - s, 0], [T[42] + blackIn, 1], [T[44] + blow - s, 1], [T[44] + blow, 0], [e, 0]] },
    black: { keys: [[T[42] - s, 0], [T[42], 1], [T[42] + blackIn - s, 1], [T[42] + blackIn, 0], [T[44] + blow - s, 0], [T[44] + blow, 1], [e, 1]] },
  });
}
export const LIGHT = light();
export const LAMP_FLOOR = 0.3;
export const lampLevel = (base = 1, tt = 0) => (base <= 0.02 ? 0 : Math.max(LAMP_FLOOR, clamp(base)));
export const MOON = { az: 100, azS3: 0, el0: 14, el1: 22 };
export const moonEl = (t, T = SHOT_T) => lerp(MOON.el0, MOON.el1, clamp((t - T[1]) / (T.END - T[1])));
export function moonDir(el = MOON.el0, az = MOON.az) { const a = az * Math.PI / 180, e = el * Math.PI / 180; return [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)]; }
export function moonAt(cam, el = MOON.el0, az = MOON.az) {
  const d = moonDir(el, az), C = cam.C, P = [C[0] + d[0] * 1e5, C[1] + d[1] * 1e5, C[2] + d[2] * 1e5], q = cam.project(P);
  return { x: q.x, y: q.y, R: clamp(110 * cam.F / 1100, 100, 150), visible: cam.depth(P) > 0 && q.y > -200 && q.y < 1920 + 200 && q.x > -200 && q.x < 1280 };
}

// ---------------------------------------------------------------- what each view must show, and the views table
export const VIEW_ANCHORS = {
  "s1-hole": ["s1Hole", "s1HoleTop", "s1HoleBot", "s1DemonKneelHead", "s1Table", "s1WangHead", "s1WangHand"], "s1-hole-end": ["s1Hole", "s1HoleTop", "s1HoleBot", "s1DemonKneelHead"],
  "s1-inside-med": ["s1DemonStandHead", "s1DemonStandFeet", "s1DemonChest"], "s1-close": ["s1DemonStandHead"], "s1-from-inside": ["s1Hole"], "s1-face-big": ["s1DemonStandHead"],
  "s1-courtyard-wide": ["s1WindowC", "s1GateC", "s1GateTop", "s1Wang6Start", "s1Wang6End", "s1Jar", "s1Plum"],
  "s2-lane-track": ["s2WangRun", "s2Lantern6", "s2LaneFar"], "s2-stall": ["s2StallTable", "s2TaoistHead", "s2WangHead8", "s2ChenHead22"], "s2-taoist-close": ["s2TaoistHead"], "s2-whisk": ["s2WhiskHands", "s2TaoistHead"],
  "s2-heap-dawn": ["s2HeapTop", "s2MadmanHead", "s2ChenKneelHead", "s2Crowd1"], "s2-heap-med": ["s2MadmanHead", "s2ChenKneelHead"], "s2-madman-close": ["s2MadmanHead"], "s2-chen-close": ["s2ChenKneelHead"], "s2-temple": ["s2Temple", "s2TempleTop"],
  "s3-door-out": ["s3DoorMid", "s3DoorTop", "s3Hook", "s3WangHang", "s3FarStudyWin", "s3ChenHead"], "s3-bed-to-door": ["s3DoorMid", "s3DoorTop", "s3Whisk"], "s3-door-paper": ["s3DoorMid", "s3DoorTop", "s3Whisk"],
  "s3-bed-two": ["s3WangFace", "s3ChenHead"], "s3-bed-close": ["s3ChenHead"], "s3-screen": ["s3Screen", "s3ScreenTop"], "s3-bed-med": ["s3ChenHead", "s3WangChest"],
  "s3-fight": ["s3OldWomanHead", "s3TaoistHead", "s3Window"], "s3-wrist": ["s3OldWomanWrist"], "s3-gourd": ["s3GourdHands"], "s3-skin-roll": ["s3SkinRoll"], "s3-brush-floor": ["s3BrushFloor"],
  "s3-chen-below": ["s3ChenFace40"], "s3-bed-dawn": ["s3WangFace"], "s3-dressing-back": ["s3ChenBack", "s3Mirror", "s3Candle3", "s3WangSit"], "s3-wang-face": ["s3WangSit"], "s3-mirror": ["s3Mirror"], "s3-chen-turn": ["s3ChenDresserFace", "s3Candle3"],
};
export function anchor(v, name) { const cam = camera(typeof v === "string" ? view(v) : v), q = cam.project(ANCHORS[name]); return { x: Math.round(q.x), y: Math.round(q.y), s: +q.s.toFixed(2) }; }
const onFrame = (q) => q.x >= 0 && q.x <= 1080 && q.y >= 0 && q.y <= 1920;
export function viewTable(names = Object.keys(VIEWS)) {
  return names.map((nm) => {
    const v = view(nm), cam = camera(v), cells = [], shots = [...new Set([...Object.entries(VIEW_OF).filter(([, n]) => n === nm).map(([k]) => +k), ...(EXTRA_SHOTS[nm] || [])])].sort((a, b) => a - b);
    for (const k of VIEW_ANCHORS[nm] || []) { const P = ANCHORS[k]; const q = cam.project(P); cells.push([k, Math.round(q.x), Math.round(q.y), +q.s.toFixed(1), cam.depth(P) > 20 && onFrame(q)]); }
    const m = moonAt(cam, MOON.el0, v.set === "S3" ? MOON.azS3 : MOON.az);
    return { view: nm, set: v.set, shots, note: v.note, C: v.C, yaw: v.yaw, pitch: v.pitch, F: v.F, cy: v.cy, anchors: cells, inFrame: cells.every((c) => c[4]), moon: m.visible ? { x: Math.round(m.x), y: Math.round(m.y), R: Math.round(m.R) } : null,
      line: `${nm.padEnd(18)} shots ${shots.join(",")} C[${v.C.map((c) => Math.round(c))}] yaw ${v.yaw} pit ${v.pitch} F ${v.F} cy ${v.cy} | ` + cells.map((c) => `${c[0]} ${c[1]},${c[2]} k${c[3]}${c[4] ? "" : " OFF"}`).join(" | ") + (m.visible ? ` | moon ${Math.round(m.x)},${Math.round(m.y)} R${Math.round(m.R)}` : "") };
  });
}
