// The Kishi (Angola, Chokwe legend): THE WORLD = one plan, one 3D camera, every framing a named view (builder A, 10 Dec 2026).
// Source: storyboards/series/legend/kishi/design/DESIGN-SETS.md sections 0, 1, 3. Pure geometry + timing; no colours (those are legend-kishi-look.mjs).
// Units: plan cm, x east, y south, h up, origin = the house centre on the ground. yaw 0 looks east, 90 south, -90 north; pitch + looks down.
// project([x, y, h]) -> { x, y, s (px per cm), z (depth cm) } on the 1080 x 1920 frame (cx 540; cy per view, default 960). Stock: hh 25.5 cm, k = 25.5 * kcm.
// ============================== USAGE ==============================
//   import * as KW from "./legend-kishi-world.mjs";
//   KW.PLAN            every plan constant (house, door, fire, fence, baobab, gap, path, props of S1 / S2 / S3, WIND, SPOTS where people stand).
//   KW.ground(x, y)    ground height h in cm = 25 * clamp((y - 300) / 700) (the yard rises 25 cm from the house to the gap; beads roll back to the door).
//   KW.at(x, y, h = 0) -> [x, y, ground(x,y) + h]   a point standing ON the ground.
//   KW.camera(view)    the Adze camera() copied verbatim: { project, poly(P3, zn = 14), depth, F, C, v }.
//   KW.VIEWS           { "Y-BEHIND": { C, yaw, pitch, F, cx: 540, cy }, ... } all 23 named views of section 3 (+ R-GRIND, R-BAR). KW.view(name, over) = a copy with overrides.
//   KW.PUSH            { shot: { view, to } } the moves inside a shot (push F 1500 -> 1750 etc.); `to` = a view name or a partial { C, yaw, pitch, F, cx, cy }.
//   KW.SHOT_T          start time of each shot = timing.json t0 (1x voices), END = timing.json end 97.09; the board passes its own real times.
//   KW.shotBeats(T = SHOT_T)  -> beats [{ t0, t1, view, to?, shot }] one per shot (shot 13 is 3 cuts: R-GRAN, R-GRIND, R-WIDE).
//   KW.viewAt(t, beats = shotBeats()) -> the view object at posted time t (lerp of C, yaw, pitch, F, cx, cy; smoothstep; name = the beat's view).
//   KW.cameraAt(t, beats)  = camera(viewAt(t, beats)).
//   KW.light(T = SHOT_T)  a lightTimeline: yardFire (1 shots 1-5, .4 end of 7, off in 9), embers (.25, 14-24), hearth (.9 10-13, .5 25-30), moon (.8 -> 1.0 at 14),
//                         crack (.4 10-13, 1 25-30), crackWarm (.6 shots 27, 29, 30). KW.LIGHT = light(SHOT_T). L.level(name, t).
//   KW.MOON            { 1: { az 105, el 26 }, 3: { az 100, el 40 } } (az 0 east, 90 south); a view may carry moonAz / moonEl (Y-BEHIND: 68 / 6, frame 0 moon high left): moonAt only, the light direction stays. KW.nightAt(t) -> 1 | 3.   KW.moonDir(night) -> [x, y, h] unit vector.
//   KW.moonAt(cam, night) -> { x, y, R, visible } screen centre + disc radius R = clamp(110 * F / 1100, 100, 150); visible = in front of the camera and above the horizon of the view.
//   KW.ANCHORS         3D points projected for the table below: door*, fire, gap, girlStool, him1 / him3 (head), girl3, sis3, beadsEnd, granny, hearth, grind, doorIn ...
//   KW.anchor(view, name) -> { x, y, s } ; KW.viewTable(names?) -> rows [{ view, anchor: [x, y, s] }] (the table below is printed by it).
//   KW.beads(u) -> [x, y, h] the string rolling from (10,420) to (0,320) (shot 19), u 0..1.
// Deterministic: no random, no clock (nothing reads the time).
//
// ---- VIEWS table (px on 1080 x 1920; printed by:  node -e 'import("./tools/svg2d/lib/legend-kishi-world.mjs").then(W=>console.log(W.viewTable().map(r=>r.line).join("\n")))' )
// Y-BEHIND     C[-10,420,200] yaw 78 pit 16 F 1500 cy 900 | fire 13,1671 k6.4 | gap 819,928 k2.5 | gapTop 844,456 k2.7 | girlStool 840,1015 k6 | him1 244,1250 k23.2 | girl3 1058,1111 k14.6 | girlTest 737,918 k10.6 | sis3 231,1515 k11.8 | moon 256,291 R150
//   Y-BEHIND (FX-L, 10 Dec): re-aimed to the key image I1: him1 head lower left (k 23 = 590 px per head height), girlStool (the girl at the fire) upper right k6 (she is ~650 px tall), moon high left via the view's moonAz/moonEl. The round house cannot stand behind the girl: from behind him it is 244 cm NORTH of him, she is 190 cm SOUTH (OPEN, director).
// Y-FACE       C[-10,650,150] yaw -88 pit -2 F 1900 cy 900 | doorBase 519,1654 k4.6 | doorTop 519,899 k4.5 | doorMid 519,1276 k4.6 | sisDoor 519,1165 k4.6 | him1 737,776 k10.7 | him3 544,865 k7 | him3Feet 544,2022 k7.2 | girl3 254,851 k14.7 | girlTest 677,780 k20.3 | sis3 1173,1479 k14.6 | himRoom 839,1028 k2.5 | beadsEnd 531,1834 k5.9 | granny 304,1149 k2.8 | hearth 534,1362 k3 | grind 546,1296 k2.4 | doorIn 517,1263 k4.4 | crackEye 517,945 k4.3
// Y-GIRL       C[15,500,150] yaw 90 pit 22 F 1500 cy 960 | gap 584,750 k2.9 | gapTop 591,153 k3.4 | girlStool 771,724 k9.2 | girlTest 995,53 k30.4
// Y-DOOR       C[70,540,115] yaw -95 pit 0 F 2300 cy 960 | doorBase 228,1800 k7.3 | doorTop 228,595 k7.3 | doorMid 228,1201 k7.3 | sisDoor 218,1020 k7.4 | him3 -235,274 k13.9 | himRoom 984,924 k3.6 | beadsEnd 24,2117 k10.2 | granny 184,1079 k4 | hearth 476,1378 k4.4 | grind 572,1301 k3.4 | doorIn 256,1188 k6.9 | crackEye 256,684 k6.9
// Y-INSERT     C[60,500,70] yaw 70 pit 35 F 1400 cy 960 | fire 337,739 k12.5 | gap 1348,175 k3.6
// Y-TWO        C[430,545,120] yaw 180 pit 3 F 1500 cy 1000 | fire 332,1382 k4.6 | girlStool 148,946 k3.4 | him1 798,748 k3.6 | him3 1120,765 k3.5 | him3Feet 1108,1325 k3.4 | girl3 623,796 k3.3 | girlTest 498,784 k3.5 | sis3 636,941 k3.8 | beadsEnd 1315,1329 k3.4
// Y-LOW        C[230,300,55] yaw 102 pit -7 F 1100 cy 1150 | fire 748,1412 k3.6 | gap 661,1331 k1.5 | gapTop 657,1062 k1.5 | girlStool 973,1127 k2.7 | girl3 1344,876 k3.9 | girlTest 1149,912 k3.6 | sis3 1140,1030 k4.2 | moon 595,771 R110
// G-BACK       C[12,1070,172] yaw -92 pit 6 F 1450 cy 980 | doorBase 569,1121 k1.7 | doorTop 570,840 k1.7 | doorMid 570,983 k1.7 | sisDoor 570,941 k1.7 | fire 880,1279 k3 | gapTop 332,105 k21.8 | girlStool 513,1036 k3.5 | him1 597,838 k2.4 | him3 566,844 k2.1 | him3Feet 565,1178 k2.1 | girl3 493,865 k2.6 | girlTest 557,864 k2.8 | sis3 659,979 k2.6 | himRoom 746,886 k1.2 | beadsEnd 567,1153 k1.9 | granny 483,942 k1.3 | hearth 587,1037 k1.4 | grind 600,1017 k1.2 | doorIn 570,980 k1.7 | crackEye 570,857 k1.7
// G-OUT        C[0,1260,150] yaw -90 pit 0 F 2000 cy 900 | doorBase 540,1191 k1.9 | doorTop 540,871 k1.9 | doorMid 540,1032 k1.9 | sisDoor 540,984 k2 | fire 868,1287 k3 | gap 540,1862 k7.7 | gapTop 540,477 k7.7 | girlStool 507,1024 k3.3 | him1 577,855 k2.5 | him3 540,867 k2.3 | him3Feet 540,1234 k2.3 | girl3 472,879 k2.7 | girlTest 540,874 k2.8 | sis3 643,995 k2.7 | himRoom 741,936 k1.5 | beadsEnd 540,1216 k2.1 | granny 431,1001 k1.6 | hearth 556,1110 k1.6 | grind 569,1094 k1.4 | doorIn 540,1030 k1.9 | crackEye 540,890 k1.9
// Y-BETWEEN    C[-40,640,150] yaw -95 pit 0 F 1700 cy 960 | doorBase 857,1590 k4.2 | doorTop 857,897 k4.2 | doorMid 857,1245 k4.2 | sisDoor 860,1143 k4.3 | him1 1268,773 k10.6 | him3 956,864 k6.7 | him3Feet 956,1939 k6.7 | girl3 905,847 k14.4 | himRoom 1101,1018 k2.3 | beadsEnd 905,1760 k5.4 | granny 612,1125 k2.5 | hearth 828,1320 k2.8 | grind 821,1260 k2.2 | doorIn 850,1233 k4 | crackEye 850,940 k4
// Y-FACE3      C[10,580,160] yaw -90 pit -1 F 2100 cy 900 | doorBase 480,1905 k6 | doorTop 480,907 k6 | doorMid 480,1407 k6 | sisDoor 479,1261 k6.1 | him1 629,784 k19.8 | him3 435,891 k10.5 | himRoom 927,1042 k3 | granny 264,1195 k3.5 | hearth 540,1464 k3.8 | grind 569,1364 k2.9 | doorIn 483,1384 k5.7 | crackEye 483,965 k5.7
// Y-HANDS      C[-10,520,110] yaw 0 pit 10 F 1800 cy 960 | sis3 540,451 k38.8
// Y-GIRL3      C[0,400,150] yaw 90 pit 0 F 2200 cy 960 | gap 540,1418 k3.7 | gapTop 540,758 k3.7 | girlStool 625,1274 k8.5 | him1 109,433 k29.7 | girl3 998,816 k18.3 | girlTest 540,831 k14 | sis3 -157,1604 k18.3
// Y-BEADS      C[30,420,20] yaw -90 pit 8 F 1100 cy 960 | doorBase 367,922 k5.8 | doorTop 344,-153 k6.5 | doorMid 356,422 k6.1 | sisDoor 346,237 k6.5 | him3Feet -246,1259 k26.2 | himRoom 770,579 k2.1 | beadsEnd 215,1005 k10.8 | granny 288,640 k2.5 | hearth 484,805 k2.8 | grind 520,817 k2 | doorIn 373,456 k5.6 | crackEye 364,4 k5.9
// Y-BEHIND3    C[-8,240,215] yaw 91 pit 26 F 1250 cy 640 | fire 150,710 k3.1 | gap 505,375 k1.6 | gapTop 501,51 k1.8 | girlStool 524,367 k3 | him1 396,315 k5.4 | him3 452,507 k8.5 | him3Feet 480,1379 k5.7 | girl3 595,317 k4.5 | girlTest 485,281 k4 | sis3 324,503 k4.2 | beadsEnd 469,1825 k7.6
// Y-RUN        C[-380,430,120] yaw 0 pit 2 F 1300 cy 960 | doorBase -137,1321 k3.4 | doorTop -147,760 k3.4 | doorMid -142,1044 k3.4 | sisDoor -123,959 k3.4 | fire 962,1177 k2.6 | girlStool 1348,940 k3.5 | him1 686,757 k3.3 | him3 368,762 k3.4 | him3Feet 371,1312 k3.4 | girl3 871,775 k3.7 | girlTest 976,780 k3.4 | sis3 820,931 k3.1 | beadsEnd 168,1315 k3.4 | doorIn -204,1044 k3.4 | crackEye -209,794 k3.4
// R-WIDE       C[-30,200,125] yaw -75 pit 5 F 1100 cy 960 | himRoom 795,864 k3.2 | granny 37,1070 k5.1 | hearth 495,1466 k5.7 | grind 415,1214 k3.1
// R-WALL       C[50,-10,140] yaw -50 pit -3 F 2000 cy 960 | himRoom 529,1284 k14.6
// R-GRAN       C[40,30,110] yaw -151.4 pit 15.6 F 2000 cy 960 | granny 540,809 k15.7
// R-GRIND      C[20,-60,90] yaw -90 pit 20 F 1600 cy 960 | grind 540,1657 k15.8
// R-DOOR       C[0,20,120] yaw 90 pit 0 F 1300 cy 960 | doorBase 540,1703 k6.2 | doorTop 540,681 k6.2 | doorMid 540,1195 k6.2 | sisDoor 540,1038 k6 | fire 289,1187 k2.3 | gap 540,1086 k1.3 | gapTop 540,847 k1.3 | girlStool 560,975 k2 | him1 498,823 k2.9 | him3 540,800 k3.6 | him3Feet 540,1383 k3.6 | girl3 605,862 k2.6 | girlTest 540,865 k2.4 | sis3 441,973 k2.6 | beadsEnd 540,1473 k4.3 | doorIn 540,1217 k6.8 | crackEye 540,723 k6.8 | moon 888,304 R83
// R-BAR        C[0,20,120] yaw 90 pit 0 F 2600 cy 960 | doorTop 540,403 k12.4 | doorMid 540,1430 k12.4 | sisDoor 540,1116 k12 | fire 38,1415 k4.6 | gap 540,1212 k2.7 | gapTop 540,734 k2.7 | girlStool 581,989 k4.1 | him1 457,687 k5.7 | him3 540,640 k7.2 | him3Feet 540,1806 k7.2 | girl3 670,763 k5.2 | girlTest 540,770 k4.8 | sis3 342,987 k5.2 | beadsEnd 540,1985 k8.7 | doorIn 540,1475 k13.5 | crackEye 540,486 k13.5
// R-CRACKFACE  C[0,226,150] yaw 90 pit 0 F 900 cy 960 | fire 268,1281 k2.5 | gap 540,1105 k1.2 | gapTop 540,896 k1.2 | girlStool 561,1037 k2.1 | him1 487,896 k3.6 | him3 540,876 k5.8 | him3Feet 540,1820 k5.8 | girl3 617,936 k3.1 | girlTest 540,935 k2.7 | sis3 424,1068 k3.1 | moon 781,506 R60
// R-CRACKWIDE  C[0,226,150] yaw 90 pit 0 F 2400 cy 900 | fire -185,1755 k6.6 | gap 540,1288 k3.1 | gapTop 540,729 k3.1 | girlStool 595,1105 k5.5 | him1 400,729 k9.7 | him3 540,676 k15.6 | girl3 744,836 k8.2 | girlTest 540,833 k7.3 | sis3 230,1187 k8.2
// R-CRACKTELE  C[0,226,150] yaw 90 pit 0 F 13000 cy 1380 | gapTop 540,456 k16.8 | him1 -220,451 k52.4 | him3 540,168 k84.4 | girlTest 540,1020 k39.3
//   (anchor names: see ANCHORS; "kN" = px per cm there. Design numbers reproduced within a few px for Y-BEHIND, Y-FACE (him 737,776), Y-DOOR depth, Y-LOW (gap 661,1331), G-BACK, G-OUT,
//   Y-FACE3 (435,907), Y-BEHIND3 (girl 595,317, sister 324,503), R-WALL (529,1284 with him seated, head h 125), Y-GIRL3 (girlTest 540,831).
//   NOT reproduced (logged, left as the design gives the camera): Y-DOOR doorway centre 228 (design 309-336); Y-TWO fire 332,1382 (design 470,1432) and the seated girl (352): the girl in shot 6 sits
//   elsewhere than the stool (-10,660), him matches (797,754); Y-BETWEEN: with yaw -95 him (0,380) lands right of centre at 956 (aiming at him would be yaw -81). R-GRAN yaw/pitch computed by aim().)
import { lightTimeline } from "./lighttime.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// ---------------------------------------------------------------- the plan (DESIGN-SETS section 1)
export const PLAN = {
  HH: 25.5, WIND: [1, 0],                                   // smoke drifts EAST (+x) = screen left in south-looking views
  HOUSE: { r: 230, wall: 185, daub: 18, eaveR: 290, eaveH: 175, eaveBand: 25, apex: 440, rings: 3, finialPot: 30, kaolinBand: [55, 80], ringH: 380 },
  DOOR: { x: 0, y: 230, w: 72, h: 165, post: 10, planks: 4, plankW: [17, 19], crackX: 2, crackH: [118, 162], crackW: [1.5, 3], gaps: 3, eye: 155, bar: { len: 115, d: 6, leanAt: [-70, 200], acrossH: 95, staples: [-50, 50] } },
  FIRE_YARD: { x: 110, y: 590, stone: [22, 18, 16], triR: 20, ashR: 45, pot: { x: 150, y: 615, d: 36 }, flameH: [35, 50] },
  YARD: {
    stool1: { x: -10, y: 660, d: 30, h: 24 }, stool2: { x: 230, y: 520 }, gourd: { x: 75, y: 575, w: 18, h: 26 }, henBasket: { x: 140, y: 230, d: 60, h: 45 },
    lusona: { x: 60, y: 720, w: 80, d: 60 }, beads: { from: [10, 420], to: [0, 320], count: 14 }, mortar: { x: -300, y: 520, d: 40, h: 55, pestle: 150 },
    potCluster: { x: -180, y: 180, d: [50, 35, 25] }, broom: { x: -90, y: 215 },
  },
  FENCE: { cx: 0, cy: 350, r: 650, h: [130, 165], d: [4, 7], gapSpacing: [9, 14], lean: 4, ties: [45, 110] },
  BAOBAB: { x: -950, y: 700, dBase: 260, h: 950, branches: 7, branchFrom: 600 },
  GAP: { x0: -45, x1: 45, y: 1000, posts: { x: [-52, 52], y: 998, d: 12, h: 180 }, herbs: { post: -52, h: 140 }, prints: 6, strip: [1000, 1150], milletY: [1150, 1600], stalkH: [170, 230], panicle: [20, 28] },
  PATH: [[0, 1000], [30, 1400], [150, 1900], [110, 2600]], PATH_W: 70,
  HILLS: "planalto: two bands + a far neighbour roof on the far ridge + one far baobab",
  ROOM: {
    r: 212, ring: [0, 0, 380], hearth: { x: 10, y: 20, d: 40, flameH: [35, 50] }, grind: { x: 20, y: -140, stone: [55, 35, 14], hand: [24, 9, 7] }, winnow: { x: 20, y: -100 },
    granny: { x: -70, y: -30, spindle: 30, whorl: 4 }, henBasketIn: { x: 75, y: 185 }, stoolHim: { x: 138, y: -116 }, pegsWall: "W wall h 125-160 (3 gourds)",
    milletBundle: { x: -60, y: -100, h: 230 }, waterPot: { x: -150, y: 130 }, mat: { x: -120, y: -160 }, wallCracksDeg: [70, 115], wallCrackH: [60, 140], wallSegmentsPer90: 6, rafters: 16,
  },
  SPOTS: {   // where people stand (plan cm, ground); heads per stock hh: man 173, woman 163, elder 143, child 120
    girlStool: [-10, 660], him1: [14.5, 474], him3: [0, 380], girl3: [-25, 520], sis3: [38, 520], girlTest: [0, 557], granny: [-70, -30], himRoom: [138, -116], girlGrind: [20, -140],
    doorway: [0, 232], gap: [0, 1000], fireSide: [110, 590],
  },
};
export const ground = (x, y) => 25 * clamp((y - 300) / 700);
export const at = (x, y, h = 0) => [x, y, ground(x, y) + h];
export const beads = (u) => { const [x0, y0] = PLAN.YARD.beads.from, [x1, y1] = PLAN.YARD.beads.to, x = lerp(x0, x1, u), y = lerp(y0, y1, u); return [x, y, ground(x, y) + 1]; };

// ---------------------------------------------------------------- the 3D camera (Adze camera() convention, copied verbatim from legend-adze-sets.mjs)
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

// ---------------------------------------------------------------- the views (section 3)
const V = (C, yaw, pitch, F, cy = 960) => ({ C, yaw, pitch, F, cx: 540, cy });
// aim a camera at a 3D point: yaw / pitch from C to P
const aim = (C, P) => { const d = [P[0] - C[0], P[1] - C[1], P[2] - C[2]], h = Math.hypot(d[0], d[1]); return { yaw: Math.atan2(d[1], d[0]) * 180 / Math.PI, pitch: -Math.atan2(d[2], h) * 180 / Math.PI }; };
const GRAN = aim([40, 30, 110], [-70, -30, 75]);
export const VIEWS = {
  "Y-BEHIND": { ...V([-10, 420, 200], 78, 16, 1500, 900), moonAz: 68, moonEl: 6 }, "Y-FACE": V([-10, 650, 150], -88, -2, 1900, 900), "Y-GIRL": V([15, 500, 150], 90, 22, 1500),
  "Y-DOOR": V([70, 540, 115], -95, 0, 2300, 960), "Y-INSERT": V([60, 500, 70], 70, 35, 1400), "Y-TWO": V([430, 545, 120], 180, 3, 1500, 1000),
  "Y-LOW": V([230, 300, 55], 102, -7, 1100, 1150), "G-BACK": V([12, 1070, 172], -92, 6, 1450, 980), "G-OUT": V([0, 1260, 150], -90, 0, 2000, 900),
  "Y-BETWEEN": V([-40, 640, 150], -95, 0, 1700), "Y-FACE3": V([10, 580, 160], -90, -1, 2100, 900), "Y-HANDS": V([-10, 520, 110], 0, 10, 1800),
  "Y-GIRL3": V([0, 400, 150], 90, 0, 2200), "Y-BEADS": V([30, 420, 20], -90, 8, 1100), "Y-BEHIND3": V([-8, 240, 215], 91, 26, 1250, 640),
  "Y-RUN": V([-380, 430, 120], 0, 2, 1300),
  "R-WIDE": V([-30, 200, 125], -75, 5, 1100, 960), "R-WALL": V([50, -10, 140], -50, -3, 2000, 960),
  "R-GRAN": { C: [40, 30, 110], yaw: GRAN.yaw, pitch: GRAN.pitch, F: 2000, cx: 540, cy: 960 }, "R-GRIND": V([20, -60, 90], -90, 20, 1600),
  "R-DOOR": V([0, 20, 120], 90, 0, 1300, 960), "R-BAR": V([0, 20, 120], 90, 0, 2600, 960),
  "R-CRACKFACE": V([0, 226, 150], 90, 0, 900, 960), "R-CRACKWIDE": V([0, 226, 150], 90, 0, 2400, 900), "R-CRACKTELE": V([0, 226, 150], 90, 0, 13000, 1380),
};
// the push / drift inside a shot (design table: F 1500->1750 etc.); `to` merges onto the view. 20 and 26 are the director's "push in" / "closer" as F only (ASSUMED).
export const PUSH = {
  1: { view: "Y-BEHIND", to: { F: 1750 } }, 20: { view: "Y-BETWEEN", to: { F: 2200 } }, 21: { view: "Y-BEHIND3", to: { F: 2000 } }, 22: { view: "Y-BEHIND3", to: { F: 2000 } },
  26: { view: "R-DOOR", to: { F: 1700 } },
};
export const view = (name, over = {}) => { const v = VIEWS[name]; if (!v) throw new Error(`kishi world: no view "${name}" (have: ${Object.keys(VIEWS).join(", ")})`); return { ...v, C: [...v.C], name, ...over }; };

// ---------------------------------------------------------------- time: shots -> beats -> the camera at t
export const SHOT_T = { 1: 0, 2: 3.07, 3: 5.27, 4: 7.7, 5: 10.15, 6: 11.92, 7: 13.49, 8: 15.46, 9: 18.99, 10: 26.32, 11: 29.92, 12: 34.0, 13: 38.1, 14: 43.61, 15: 47.4, 16: 49.85, 17: 52.2, 18: 55.04, 19: 59.4, 20: 62.97, 21: 67.09, 22: 70.62, 23: 75.1, 24: 77.5, 25: 80.26, 26: 82.84, 27: 84.84, 28: 88.21, 29: 91.59, 30: 95.43, END: 97.09 };   // = storyboards/series/legend/kishi/timing.json (1x, 10 Dec 2026): t0 per shot, END = "end"
const VIEW_OF = { 1: "Y-BEHIND", 2: "Y-FACE", 3: "Y-GIRL", 4: "Y-DOOR", 5: "Y-INSERT", 6: "Y-TWO", 7: "Y-LOW", 8: "G-BACK", 9: "G-OUT", 10: "R-WIDE", 11: "R-WALL", 12: "R-GRAN", 14: "Y-BETWEEN", 15: "Y-FACE3",
  16: "Y-HANDS", 17: "Y-GIRL3", 18: "Y-FACE3", 19: "Y-BEADS", 20: "Y-BETWEEN", 21: "Y-BEHIND3", 22: "Y-BEHIND3", 23: "Y-RUN", 24: "Y-DOOR", 25: "R-DOOR", 26: "R-DOOR", 27: "R-CRACKFACE", 28: "R-BAR",
  29: "R-CRACKWIDE", 30: "R-CRACKTELE" };
export function shotBeats(T = SHOT_T) {
  const out = [], end = (k) => (k === 30 ? T.END : T[k + 1]);
  for (let k = 1; k <= 30; k++) {
    if (k === 13) { const a = T[13], b = T[14], m = b - a; [["R-GRAN", 0, 0.4], ["R-GRIND", 0.4, 0.7], ["R-WIDE", 0.7, 1]].forEach(([vw, u0, u1]) => out.push({ t0: a + m * u0, t1: a + m * u1, view: vw, shot: 13 })); continue; }
    const p = PUSH[k]; out.push({ t0: T[k], t1: end(k), view: VIEW_OF[k], ...(p ? { to: p.to } : {}), shot: k });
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

// ---------------------------------------------------------------- light timeline (section 2) + the moon
export function light(T = SHOT_T) {
  const e = T.END, s = 0.01;
  return lightTimeline({
    yardFire: { keys: [[0, 1], [T[6], 1], [T[8], 0.4], [T[9], 0.4], [T[9] + 1, 0]] },
    embers: { on: [[T[14], T[25]]], level: 0.25, fade: 0.3 },
    hearth: { keys: [[T[10] - s, 0], [T[10], 0.9], [T[14] - s, 0.9], [T[14], 0], [T[25] - s, 0], [T[25], 0.5], [e, 0.5]] },
    moon: { keys: [[0, 0.8], [T[14] - 0.3, 0.8], [T[14], 1], [e, 1]] },
    crack: { keys: [[T[10] - s, 0], [T[10], 0.4], [T[14] - s, 0.4], [T[14], 0], [T[25] - s, 0], [T[25], 1], [e, 1]] },
    crackWarm: { on: [[T[27], T[28]], [T[29], e]], level: 0.6, fade: 0.2 },
  });
}
export const LIGHT = light();
export const MOON = { 1: { az: 105, el: 26 }, 3: { az: 100, el: 40 } };
export const nightAt = (t, T = SHOT_T) => (t >= T[14] ? 3 : 1);
export function moonDir(night = 1, o = null) { const { az, el } = o || MOON[night], a = az * Math.PI / 180, e = el * Math.PI / 180; return [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)]; }
export function moonAt(cam, night = 1) {
  const d = moonDir(night, cam.v && cam.v.moonAz != null ? { az: cam.v.moonAz, el: cam.v.moonEl ?? MOON[night].el } : null), C = cam.C, P = [C[0] + d[0] * 1e5, C[1] + d[1] * 1e5, C[2] + d[2] * 1e5], q = cam.project(P);
  return { x: q.x, y: q.y, R: clamp(110 * cam.F / 1100, 100, 150), visible: cam.depth(P) > 0 && q.y > -200 && q.y < 1920 + 200 && q.x > -200 && q.x < 1280 };
}

// ---------------------------------------------------------------- anchors (3D points) and the views table
const S = PLAN.SPOTS, HEAD = 161.5;
export const ANCHORS = {
  doorBase: at(0, 230, 0), doorTop: at(0, 230, 165), doorMid: at(0, 230, 82), sisDoor: at(0, 236, 107), fire: at(110, 590, 10), gap: at(0, 1000, 0), gapTop: at(0, 1000, 180),
  girlStool: at(S.girlStool[0], S.girlStool[1], 100), him1: at(S.him1[0], S.him1[1], HEAD), him3: at(S.him3[0], S.him3[1], HEAD), him3Feet: at(S.him3[0], S.him3[1], 0),
  girl3: at(S.girl3[0], S.girl3[1], 150), girlTest: at(S.girlTest[0], S.girlTest[1], 150), sis3: at(S.sis3[0], S.sis3[1], 107), himRoom: [138, -116, 125], beadsEnd: beads(1), granny: [-70, -30, 85], hearth: [10, 20, 20], grind: [20, -140, 14], doorIn: [0, 212, 82],
  crackEye: [0, 212, 155],
};
export function anchor(v, name) { const cam = camera(typeof v === "string" ? view(v) : v), q = cam.project(ANCHORS[name]); return { x: Math.round(q.x), y: Math.round(q.y), s: +q.s.toFixed(2) }; }
// per view: the anchors that are in front of the camera and on the 1080 x 1920 frame (+/- 300 px), "name x,y s"
export function viewTable(names = Object.keys(VIEWS)) {
  return names.map((nm) => {
    const v = view(nm), cam = camera(v), cells = [];
    for (const k in ANCHORS) { const P = ANCHORS[k]; if (cam.depth(P) < 20) continue; const q = cam.project(P); if (q.x < -300 || q.x > 1380 || q.y < -300 || q.y > 2220) continue; cells.push([k, Math.round(q.x), Math.round(q.y), +q.s.toFixed(1)]); }
    const m = moonAt(cam, nm.startsWith("R-") ? 1 : (nm.match(/3$|BETWEEN|BEADS|RUN|HANDS/) ? 3 : 1));
    return { view: nm, anchors: cells, line: `${nm.padEnd(12)} C[${v.C}] yaw ${+v.yaw.toFixed(1)} pit ${+v.pitch.toFixed(1)} F ${v.F} cy ${v.cy} | ` + cells.map((c) => `${c[0]} ${c[1]},${c[2]} k${c[3]}`).join(" | ") + (m.visible ? ` | moon ${Math.round(m.x)},${Math.round(m.y)} R${Math.round(m.R)}` : "") };
  });
}
