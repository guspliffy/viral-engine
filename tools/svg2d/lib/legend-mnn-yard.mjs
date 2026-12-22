// Manananggal: THE YARD, one place, 27 framings, one morning. D4, 22 Dec 2026, typed off key-I1 / I7 / I8 on the numbers of legend-mnn-plan.mjs. Scenes import ONLY this file.
// ============================== USAGE ==============================
//   import * as YD from "./legend-mnn-yard.mjs";       MN.resetIds(); MN.mood(a, b, u) FIRST: the mood is the clock, the yard reads the light off it.
//   const y = YD.yard("LEGS", { t });    draw: y.back, YD.castShadow(..) per person, people, y.front, then MN.grade() / vignette() / grain().   Whole set + people go inside one MP.cam(..) group: nothing slides.
//   yard(view, st) -> { back, front, at }      view = any name of MP.VIEWS. back already holds sky, plants, house, props, lamp + pool, moon edges, sunlight, fireflies / dust. front = leaf edges, never over a head.
//     st  t seconds (needed: everything moves by it)    wind 0..1 (.35)    sway 0..1 how far the washing swings (.5)
//         lamp 0..1 (default: follows the mood; full in "lamp", weaker in "deep", out from "pale" on)    lampProp: false = the pool without my lamp, if you draw PR.oilLamp yourself (place: at.lamp)
//         sun 0..1 (only seen while the mood is or becomes "sun"; default 1) = the hard edge of light comes DOWN over house and yard: 31 runs mood("pale", "sun", u) over about 12 f, then sun 0 -> 1 over about 25 f
//         crow "sleep" | "call" | 0..1 (0..1 = stretches up; 4-5 f up, 20 f call, 8 f down). The rooster is in LADDER, ASH, HUG, WIDE, FLOAT, BURNED, MATEO
//         shake { x, y, a 0..1, r px (520) } or an array = leafShake: leaves near (x, y) shiver; a: up in 3 f, down over about 20 f (6, 7, 11b)
//         sack { level, dent } (as PR.saltSack) | false = you draw it (a hand goes in: PR.saltSack at at.sack: back, hand, front)      air: false = no fireflies / dust
//   at / at(view) = { ground, hor (where the earth begins), steps: [[xLeft, xRight, yLeft, yRight], ..] ladder rungs from the bottom, sack { x, y, w }, lamp { x, y (foot), h }, jar { x, y, w } }   missing = not in this view
//   castShadow(view, { x, y (between the feet), w px, len px, kind: "person" | "kneel" | "legs" | "wings", a })   dark, on the earth; direction from the mood: away from the lamp, from the moon, or (sun) away behind
//   wallShadow(fig, { a })     28: fig = a path "M.." or ANY svg markup, already standing where it shall fall (MP.VIEWS.WALL.shadow): flat dark, the weave shows through. Draw after y.back, before the trousers
//   lampLight(view, { flicker 0..1, on 0..1, part }), moonEdge(view, a), sunLight(view, u, part), air(view, t, { flies, dust })   the pieces yard() already draws; call them only for an extra
//   grey(view) = the same data as boxes.   SET[view] = the data; crop() cuts a nearer or farther framing out of a master (FOOTMOVE = LOWFEET, ASH / HUG = LADDER, FLOAT / BURNED = WIDE).
//   Weight 40-200 KB a view. Not here: people, feet, shots. The open salt sack and the lamp are D2's (legend-mnn-props.mjs).
// ===================================================================
import * as MN from "./legend-mnn-look.mjs";
import * as MP from "./legend-mnn-plan.mjs";
import * as P from "./legend-mnn-yard-parts.mjs";
import * as PR from "./legend-mnn-props.mjs";
const { M, E, hash, lerp, clamp, mix, uid } = MN, { F, FI, S, tl, path, poly, f1, iw, J } = P;

// ================================================================= THE VIEWS AS DATA (screen px)
// hor (the earth begins) s (closeness of the earth) moon palms [x, y, h, lean, seed] trees [yTop, yBase, near?] far = leaves / shrubs behind the house, near = before it
// house { post [x, w, y0, y1, bands, orn], deck [x0, y, h], wall { box, ups, win }, under [x0, y0, y1], piles [[x, w, y0, y1]], eave { a, b, c } } ladder { tl, bl, tr, br, w, n } sack [step, u] lamp [x, y (its foot), px wide]
const L = (x, y, len, ang, bend, w, seed, more = {}) => ({ leaf: 1, x, y, len, ang, bend, w, seed, ...more }), B = (x, y, s, seed, more = {}) => ({ kind: "blade", x, y, s, seed, ...more }), H = (x, y, s, seed, fl = 2, more = {}) => ({ kind: "broad", x, y, s, seed, fl, n: 13, ...more });
export const SET = {
  // key-I1
  LEGS: { hor: 1500, s: 1, moon: [343, 95, 48], trees: [860, 1520], clouds: 1, palms: [[130, 1300, 620, 40, 1], [470, 1500, 760, -30, 2]],
    house: { u: 0.8, post: [683, 52, -20, 1570, [150, 400, 1010], 330], deck: [610, 945, 46], wall: { box: [912, 80, 1120, 930], ups: [1040] }, under: [700, 985, 1520], piles: [[815, 46, 985, 1540]], eave: { a: [425, 170], b: [770, -20], c: [560, -160] }, beam: [560, 1120, 38, 34] },
    ladder: { tl: [1040, 925], bl: [872, 1662], tr: [1215, 925], br: [1052, 1662], w: 34, n: 5 }, sack: [2, 0.5], jar: [580, 1552, 215], lamp: [113, 1262, 130], stump: [70, 1262, 1580, 270],
    tree: [[430, 420, 1530, 62]], far: [L(440, 470, 330, -150, 58, 62, 3), L(425, 440, 300, -78, 60, 60, 5), L(420, 500, 280, -128, -70, 54, 7), L(440, 520, 290, -44, 74, 54, 10), L(-30, 960, 210, -72, 84, 46, 9), B(330, 1520, 170, 4), B(740, 1540, 140, 8)], near: [B(20, 1905, 130, 12, { n: 7 }), B(1050, 1900, 150, 15, { n: 7 })], slippers: [905, 1772, 78], broom: [770, 1545, 330, -82] },
  // key-I7
  WIDE: { hor: 1345, s: 0.75, moon: [160, 130, 36], clouds: 2, trees: [1150, 1370], palms: [[325, 1370, 330, 10, 1], [440, 1360, 210, -10, 2], [575, 1360, 270, 14, 3], [100, 1370, 420, -20, 4]],
    house: { u: 0.62, post: [768, 46, 890, 1640, [1045, 1420], 985], post2: [672, 32, 930, 1640], deck: [628, 1258, 38], wall: { box: [832, 905, 1120, 1238], ups: [955], win: [975, 925, 1085, 1085], mid: 1105 }, under: [668, 1296, 1420], piles: [[1010, 34, 1296, 1600]], eave: { a: [528, 992], b: [1120, 760], c: [1120, 560] }, beam: [650, 1120, 905, 26] },
    ladder: { tl: [946, 1190], bl: [840, 1672], tr: [1085, 1190], br: [990, 1682], w: 27, n: 4 }, sack: [1, 0.5], jar: [716, 1632, 150], lamp: null,
    wash: { a: [-20, 1118], b: [250, 1140], u: 0.5, items: [[0.3, 78, 118, "A"], [0.68, 66, 96, "B"]] }, pole: [250, 1118, 1400], fence: [-20, 175, 1430, 96], rooster: [128, 1364, 92],
    far: [L(20, 1420, 300, -82, 74, 58, 2), L(60, 1470, 330, -48, 66, 56, 4), L(10, 1400, 210, -118, -40, 44, 6), B(250, 1420, 105, 3), B(600, 1420, 90, 5)], near: [B(40, 1590, 120, 7, { n: 6 })], front: [H(985, 1930, 230, 3, 3)], slippers: [858, 1742, 62], broom: [805, 1600, 230, -78] },
  // key-I8 (its lower edge = the plan's feet)
  LOWFEET: { hor: 1050, s: 1.7, moon: [122, 84, 62], trees: [330, 1060], palms: [[40, 560, 440, 10, 1], [335, 560, 330, -6, 2]],
    house: { u: 1, post: [396, 74, -20, 1062, [178, 450], 146], deck: [268, 424, 44], wall: { box: [438, 92, 1120, 362], ups: [790], dy: -52 }, under: [420, 466, 1060], piles: [[550, 62, 466, 1030], [800, 40, 466, 1010]], eave: { a: [242, 88], b: [640, -40], c: [420, -170] }, brace: 1, beam: [430, 1120, 6, 30] },
    ladder: { tl: [752, 344], bl: [584, 1075], tr: [958, 344], br: [800, 1075], w: 44, n: 5 }, sack: [2, 0.5], jar: [800, 1105, 236], lamp: null,
    far: [L(24, 470, 460, -76, 74, 88, 2, { cuts: 5 }), L(-20, 520, 440, -62, 84, 74, 5), L(80, 560, 240, -44, 80, 50, 8), H(70, 930, 290, 4, 3), B(50, 1060, 260, 7), B(300, 1060, 190, 9), B(480, 1040, 150, 3)], near: [], front: [B(20, 1925, 130, 12, { n: 7 }), B(1050, 1925, 150, 15, { n: 7 })], slippers: [905, 1168, 100], broom: null },
  // the yard wide: ladder and house right, washing and rooster left
  LADDER: { hor: 1330, s: 0.95, moon: [215, 330, 44], clouds: 1, trees: [900, 1350], palms: [[70, 1350, 720, 20, 1], [420, 1350, 560, -20, 2], [545, 1350, 380, 14, 3]],
    house: { u: 0.85, post: [622, 60, -20, 1480, [250, 640], 190], deck: [540, 418, 46], wall: { box: [668, 60, 1120, 392], ups: [900] }, under: [640, 464, 1400], piles: [[1030, 52, 464, 1440], [760, 36, 464, 1380]], eave: { a: [410, 150], b: [900, -60], c: [640, -190] }, brace: 1, beam: [600, 1120, 14, 30] },
    ladder: { tl: [800, 400], bl: [700, 1512], tr: [1000, 400], br: [908, 1520], w: 40, n: 7 }, sack: [4, 0.5], jar: [1010, 1590, 200], lamp: [1050, 418, 86],
    wash: { a: [-30, 590], b: [596, 560], u: 0.85, items: [[0.24, 150, 250, "S"], [0.5, 130, 190, "A"], [0.76, 120, 170, "B"]] }, fence: [-20, 270, 1400, 150], rooster: [185, 1296, 150],
    far: [L(-20, 1160, 420, -78, 78, 78, 2), L(30, 1230, 380, -40, 62, 66, 5), L(330, 1370, 300, -112, -52, 56, 7), L(345, 1370, 320, -66, 66, 58, 8), B(470, 1390, 150, 3)], near: [B(20, 1560, 160, 6, { n: 8 })], front: [H(20, 1950, 170, 5, 2)], slippers: [728, 1626, 92], broom: [610, 1490, 360, -84] },
  // ---------------- faces: big simple backgrounds of the same parts
  TFACE: { hor: 2100, s: 2, moon: [905, 210, 50], trees: [1180, 1960], palms: [[930, 1960, 1250, -40, 1]], clouds: 1, tree: [[60, 1270, 1980, 170]], far: [L(60, 1300, 1000, -104, 62, 175, 2, { cuts: 6 }), L(1120, 1520, 940, -78, -58, 165, 5, { cuts: 6 }), L(-60, 1700, 760, -58, 72, 140, 7), L(1130, 1840, 700, -128, -52, 130, 9), L(-80, 520, 620, -40, 76, 110, 12, { dark: 0.5 }), H(120, 1950, 420, 4, 2), H(1000, 1960, 420, 6, 2)] },
  TLEAF: { hor: 2100, s: 2, moon: [180, 240, 46], trees: [1000, 1960], palms: [], clouds: 1, far: [L(-70, 900, 900, -62, 74, 160, 3, { cuts: 6 }), L(1150, 860, 900, -120, -70, 160, 6, { cuts: 6 }), L(-60, 1500, 660, -52, 60, 135, 8), L(1140, 1560, 640, -126, -60, 135, 4)], front: [L(-120, 1960, 980, -72, 64, 170, 11, { black: true, cuts: 6 }), L(1200, 1960, 960, -110, -58, 170, 13, { black: true, cuts: 6 }), L(-90, 260, 640, 8, 40, 100, 15, { black: true }), L(1170, 210, 600, 172, -42, 95, 17, { black: true })] },
  HIM: { hor: 1420, s: 1.8, moon: null, trees: [520, 1440], palms: [[130, 1440, 1040, 30, 1]], clouds: 1, house: { u: 1.25, post: [905, 96, -20, 1440, [420, 980], 330], deck: [800, 1120, 60], wall: { box: [975, -20, 1140, 1080] }, under: [900, 1180, 1430], piles: [] }, jar: [225, 1560, 300], lamp: [1010, 1120, 130],
    tree: [[20, 675, 1460, 96]], far: [L(-60, 1120, 640, -76, 72, 120, 3, { cuts: 5 }), L(20, 700, 520, -98, 66, 95, 6, { dark: 0.3 }), H(420, 1440, 260, 4, 0), B(800, 1450, 230, 6)] },
  NFACE: { hor: 1700, s: 1.6, moon: null, trees: [980, 1720], palms: [[90, 1720, 1240, 40, 1], [330, 1720, 820, -20, 2]], clouds: 1, wash: { a: [-30, 640], b: [700, 600], u: 1.2, items: [[0.2, 230, 330, "A"]] },
    house: { u: 1.35, post: [745, 104, -20, 1760, [330, 1230], 240], deck: [640, 1420, 66], wall: { box: [830, -20, 1140, 1380], ups: [] }, under: [760, 1486, 1720], piles: [[960, 80, 1486, 1720]] }, lamp: null, wreath: [745, 560, 66],
    far: [L(-40, 1620, 720, -74, 66, 130, 4, { cuts: 5 }), H(280, 1740, 330, 5, 2), B(640, 1740, 260, 7)] },
  BACKUP: { hor: 1800, s: 1.4, moon: [560, 130, 40], trees: [1050, 1820], palms: [[600, 1820, 900, 20, 2]], clouds: 1, house: { u: 1, post: [985, 76, -20, 1800, [500, 1130], 420], deck: [900, 1290, 56], wall: { box: [1040, -20, 1140, 1250] }, under: [980, 1346, 1800], piles: [] }, lamp: [1085, 1290, 110],
    tree: [[60, 1050, 1830, 120], [922, 955, 1830, 110]], far: [L(60, 1080, 760, -92, 62, 130, 2, { cuts: 6 }), L(-40, 760, 620, -70, 72, 110, 4, { cuts: 5 }), L(930, 980, 720, -100, -66, 125, 6, { cuts: 6 }), L(-60, 1420, 460, -60, 74, 90, 8), H(80, 1830, 300, 3, 2), H(560, 1830, 260, 6, 1)], front: [L(-80, 60, 620, 14, 44, 105, 11), L(1160, 40, 560, 166, -48, 95, 14)] },
  SALT: { hor: 1560, s: 1.4, moon: null, trees: [700, 1580], palms: [[60, 1580, 1100, 30, 1]], house: { u: 1.15, post: [430, 84, -20, 1600, [380, 900], 280], deck: [330, 560, 58], wall: { box: [492, -20, 1140, 520], ups: [820] }, under: [440, 618, 1560], piles: [[950, 74, 618, 1580]] },
    ladder: { tl: [590, 540], bl: [450, 1960], tr: [1030, 540], br: [935, 1960], w: 62, n: 5 }, sack: [2, 0.5], jar: [215, 1690, 290], lamp: [905, 560, 120], far: [L(-40, 1240, 560, -80, 74, 105, 3), L(60, 1300, 460, -42, 62, 84, 6), B(320, 1590, 210, 4)], wreath: null },
  SLEEVE: { hor: 1640, s: 1.3, moon: [500, 130, 42], clouds: 1, trees: [980, 1660], palms: [[470, 1660, 1040, 20, 1]], house: { u: 1.05, post: [905, 78, -20, 1660, [300, 800], 210], deck: [820, 930, 52], wall: { box: [962, -20, 1140, 892] }, under: [900, 982, 1640], piles: [], eave: { a: [640, 120], b: [1120, -80], c: [900, -190] } }, lamp: null, jar: [560, 1720, 240], wash: { a: [-30, 470], b: [860, 420], u: 0.95, items: [[0.42, 150, 240, "A"], [0.64, 130, 200, "B"]] },
    tree: [[30, 1035, 1670, 100]], far: [L(-40, 1000, 620, -82, 78, 110, 3, { cuts: 5 }), L(30, 1060, 560, -46, 66, 96, 6), B(480, 1660, 210, 4), B(1000, 1660, 190, 7)], slippers: null },
  TURNED: { hor: 1500, s: 1.3, moon: [560, 260, 44], clouds: 1, trees: [860, 1520], palms: [[610, 1520, 980, -26, 1], [470, 1520, 700, 10, 2]], house: { u: 1.05, post: [985, 78, -20, 1520, [330, 1050], 240], deck: [890, 1180, 52], wall: { box: [1040, -20, 1140, 1140] }, under: [980, 1232, 1500], piles: [] }, lamp: [1035, 1180, 108], jar: [830, 1600, 230], wash: { a: [-30, 390], b: [945, 430], u: 1, items: [[0.12, 170, 270, "S"], [0.52, 140, 210, "A"]] },
    far: [L(-40, 1100, 640, -86, 76, 112, 3, { cuts: 5 }), L(640, 1540, 420, -66, 72, 74, 7), B(660, 1520, 190, 4)] },
  MATEO: { hor: 1610, s: 1.5, moon: [885, 170, 40], clouds: 2, trees: [1020, 1630], palms: [[190, 1630, 1020, -30, 1], [900, 1630, 860, 20, 2], [1040, 1630, 560, 10, 3]], fence: [700, 1100, 1660, 260], rooster: [905, 1454, 230], far: [L(-60, 1380, 760, -80, 72, 130, 4, { cuts: 5 }), L(40, 1500, 560, -46, 60, 100, 6), H(430, 1640, 260, 5, 2), B(660, 1640, 210, 8)] },
  THROAT: { hor: 2100, s: 2, moon: null, clouds: 2, trees: [1240, 1960], palms: [[120, 1960, 1500, 20, 1], [980, 1960, 1240, -30, 2]], far: [L(-60, 1560, 900, -84, 60, 160, 3, { cuts: 6 }), L(1140, 1620, 900, -98, -58, 160, 6, { cuts: 6 }), H(150, 1950, 380, 4, 1), H(960, 1960, 380, 6, 1)] },
  KISS: { hor: 1800, s: 1.4, moon: [540, 300, 60], clouds: 3, trees: [1400, 1820], palms: [[120, 1820, 860, -20, 1], [955, 1820, 980, 24, 2], [540, 1820, 520, 8, 3], [800, 1820, 600, -10, 4]], far: [L(-60, 1760, 560, -70, 66, 100, 4), L(1140, 1780, 560, -112, -62, 100, 6)] },
  BLANKET: { hor: 1640, s: 1.4, moon: [540, 190, 48], clouds: 2, trees: [1060, 1660], palms: [[150, 1660, 1080, -26, 1], [860, 1660, 900, 20, 2]], house: { u: 1.1, post: [1010, 80, -20, 1680, [300, 1020], 210], deck: [900, 1240, 54], wall: { box: [1060, -20, 1140, 1200] }, under: [1000, 1294, 1640], piles: [] }, lamp: [945, 1240, 110], far: [L(-50, 1280, 700, -82, 76, 125, 3, { cuts: 5 }), L(20, 1420, 560, -48, 60, 100, 6), H(300, 1660, 260, 5, 2), B(700, 1660, 220, 8)] },
  // ---------------- the ground close
  FOOT: { hor: 300, s: 2.4, moon: null, trees: [-60, 320], palms: [], far: [B(120, 330, 240, 3), B(560, 310, 200, 5), H(960, 330, 230, 7, 1)], pile: [[330, 80, -20, 330]], glow: 640, fallen: [[860, 700, 120, "leaf"], [170, 1130, 90, "flower"], [930, 1720, 80, "flower"]], prints: [[180, 720], [980, 560], 5, 120], front: [] },
  FEET2: { hor: 330, s: 2.2, moon: null, trees: [-40, 350], palms: [], far: [B(80, 350, 230, 4)], jar: [215, 520, 300], ladder: { tl: [700, -420], bl: [590, 470], tr: [1010, -420], br: [920, 480], w: 60, n: 4 }, slippers: [420, 640, 150], glow: 560, fallen: [[900, 760, 110, "leaf"], [120, 900, 84, "flower"]], prints: [[640, 560], [560, 900], 3, 120] },
  RIM: { hor: 560, s: 1.8, moon: null, trees: [40, 580], palms: [], far: [L(-40, 420, 520, -60, 74, 95, 3), B(200, 590, 230, 4), H(560, 590, 200, 6, 1)], jar: [900, 760, 280], pile: [[700, 76, -20, 600]], prints: [[120, 1500], [960, 1160], 5, 110], slippers: [130, 900, 120], glow: 820, fallen: [[180, 1330, 110, "leaf"], [900, 1560, 84, "flower"]] },
  SHADOW: { hor: 330, s: 1.5, moon: null, trees: [-20, 350], palms: [], far: [L(-60, 300, 420, -56, 70, 80, 3), B(330, 350, 180, 4), B(560, 345, 150, 6)], pile: [[700, 60, -20, 380]], jar: [470, 470, 210], ladder: { tl: [930, -330], bl: [770, 1240], tr: [1230, -330], br: [1085, 1260], w: 58, n: 6 }, sack: [2, 0.5], slippers: [640, 1330, 125], prints: [[620, 1180], [180, 820], 6, 96], lamp: [1180, 700, 120] },
  HAND: { hor: 1080, s: 2, moon: [860, 170, 44], clouds: 2, trees: [560, 1100], palms: [[150, 1100, 860, -20, 1], [930, 1100, 700, 20, 2]], far: [L(-60, 900, 620, -78, 76, 110, 4, { cuts: 5 }), L(1140, 940, 600, -104, -70, 108, 6, { cuts: 5 }), H(180, 1110, 260, 5, 2), B(840, 1110, 230, 8)], prints: [[120, 1700], [960, 1560], 4, 120], fallen: [[230, 1330, 100, "leaf"], [900, 1330, 74, "flower"]] },
  WALL: { hor: 1560, s: 1.1, moon: null, trees: [1300, 1580], palms: [], big: { box: [-40, 40, 1120, 1330], ups: [30, 1052] }, house: { u: 1.2, post: null, deck: [-40, 1352, 62], under: [-40, 1414, 1570], piles: [[60, 78, 1414, 1610], [830, 78, 1414, 1610]] }, far: [B(560, 1580, 130, 4)], jar: [985, 1720, 210], slippers: [640, 1690, 96], broom: [900, 1640, 330, -80], wreath: [968, 250, 62] },
};
// framings cut out of a master: the same yard, nearer or farther ([z, about x, y, moved by dx, dy])
const isP = (v) => Array.isArray(v) && typeof v[0] === "number";
function crop(name, z, px, py, dx, dy, over = {}) {
  const V = SET[name], X = (x) => (x - px) * z + px + dx, Y = (y) => (y - py) * z + py + dy, p2 = (p) => [X(p[0]), Y(p[1])], pl = (o) => ({ ...o, x: X(o.x), y: Y(o.y), ...(o.leaf ? { len: o.len * z, w: o.w * z } : { s: o.s * z }) }), h = V.house, R = { ...V, hor: Y(V.hor), s: V.s * z };
  R.moon = V.moon && [...p2(V.moon), V.moon[2] * z]; R.trees = V.trees?.map(Y); R.palms = V.palms?.map((q) => [X(q[0]), Y(q[1]), q[2] * z, q[3] * z, q[4]]); for (const k of ["far", "near", "front"]) R[k] = V[k]?.map(pl);
  const po = (q) => q && [X(q[0]), q[1] * z, Y(q[2]), Y(q[3]), q[4]?.map(Y), q[5] && Y(q[5])], bx = (b) => [X(b[0]), Y(b[1]), X(b[2]), Y(b[3])];
  if (h) R.house = { ...h, u: h.u * z, post: po(h.post), post2: po(h.post2), deck: h.deck && [X(h.deck[0]), Y(h.deck[1]), h.deck[2] * z], wall: h.wall && { ...h.wall, box: bx(h.wall.box), ups: h.wall.ups?.map(X), win: h.wall.win && bx(h.wall.win), mid: h.wall.mid && Y(h.wall.mid), dy: (h.wall.dy ?? 0) * z }, under: h.under && [X(h.under[0]), Y(h.under[1]), Y(h.under[2])], piles: h.piles?.map(po), eave: h.eave && { a: p2(h.eave.a), b: p2(h.eave.b), c: p2(h.eave.c) }, beam: h.beam && [X(h.beam[0]), X(h.beam[1]), Y(h.beam[2]), h.beam[3] * z] };
  if (V.ladder) R.ladder = { ...V.ladder, tl: p2(V.ladder.tl), bl: p2(V.ladder.bl), tr: p2(V.ladder.tr), br: p2(V.ladder.br), w: V.ladder.w * z };
  for (const k of ["jar", "lamp", "slippers", "rooster"]) R[k] = V[k] && [...p2(V[k]), V[k][2] * z]; R.broom = V.broom && [...p2(V.broom), V.broom[2] * z, V.broom[3]]; R.stump = V.stump && [X(V.stump[0]), Y(V.stump[1]), Y(V.stump[2]), V.stump[3] * z];
  R.wash = V.wash && { a: p2(V.wash.a), b: p2(V.wash.b), u: V.wash.u * z, items: V.wash.items.map((q) => [q[0], q[1] * z, q[2] * z, q[3]]) }; R.pole = V.pole && [X(V.pole[0]), Y(V.pole[1]), Y(V.pole[2])]; R.fence = V.fence && [X(V.fence[0]), X(V.fence[1]), Y(V.fence[2]), V.fence[3] * z];
  return { ...R, ...over };
}
SET.FOOTMOVE = crop("LOWFEET", 1, 0, 0, 0, -360, { moon: null, front: [] });
SET.ASH = crop("LADDER", 1, 0, 0, 90, 0, { front: [], hor: 1330 });
SET.HUG = crop("LADDER", 0.78, 1080, 1500, 60, -200, { front: [], slippers: null });
SET.FLOAT = crop("WIDE", 1.05, 540, 1345, 40, 120, { front: [], moon: [215, 170, 40] });
SET.BURNED = crop("WIDE", 1.3, 540, 1345, 30, 250, { front: [], moon: [850, 210, 46] });

// ================================================================= GREY BOXES (the rough: the same numbers, no drawing)
export function grey(view) {
  const V = SET[view], r = (x0, y0, x1, y1, c) => `<rect x="${f1(Math.min(x0, x1))}" y="${f1(y0)}" width="${f1(Math.abs(x1 - x0))}" height="${f1(Math.max(1, y1 - y0))}" fill="${c}" stroke="#222" stroke-width="4"/>`, ln = (a, b, w, c) => `<path d="M${a.join(" ")}L${b.join(" ")}" stroke="${c}" stroke-width="${w}"/>`, h = V.house; let s = r(-9, -9, 1090, 1930, "#8a93a8") + (V.trees ? r(-9, V.trees[0], 1090, V.trees[1], "#6a7288") : "") + r(-9, V.hor, 1090, 1930, "#a89a90");
  if (V.moon) s += `<circle cx="${V.moon[0]}" cy="${V.moon[1]}" r="${V.moon[2]}" fill="#eee"/>`; for (const p of V.palms ?? []) s += ln([p[0], p[1]], [p[0] + p[3], p[1] - p[2]], 10, "#444c60") + r(p[0] + p[3] - p[2] * 0.3, p[1] - p[2] * 1.2, p[0] + p[3] + p[2] * 0.3, p[1] - p[2] * 0.8, "#565f78");
  if (h?.under) s += r(h.under[0], h.under[1], 1090, h.under[2], "#444"); for (const w of [h?.wall, V.big]) if (w) s += r(...w.box, "#c9b48a"); if (h?.deck) s += r(h.deck[0], h.deck[1], 1090, h.deck[1] + h.deck[2], "#7c6a60"); for (const p of [h?.post2, h?.post, ...(h?.piles ?? [])]) if (p) s += r(p[0] - p[1] / 2, p[2], p[0] + p[1] / 2, p[3], "#86705f"); if (h?.eave) s += `<path d="${poly([h.eave.a, h.eave.b, h.eave.c])}" fill="#5c5050" stroke="#222" stroke-width="4"/>`;
  for (const l of [...(V.far ?? []), ...(V.near ?? []), ...(V.front ?? [])]) if (l.leaf) { const a = (l.ang + l.bend * 0.4) * Math.PI / 180; s += ln([l.x, l.y], [l.x + Math.cos(a) * l.len * 0.9, l.y + Math.sin(a) * l.len * 0.9], l.w * 1.3, "#7fa08a"); } else s += r(l.x - l.s * 0.7, l.y - l.s * 0.8, l.x + l.s * 0.7, l.y, "#7fa08a");
  if (V.ladder) { const l = V.ladder; s += ln(l.tl, l.bl, l.w, "#e0c070") + ln(l.tr, l.br, l.w, "#e0c070"); for (const q of P.steps(l)) s += ln([q[0], q[2]], [q[1], q[3]], l.w * 0.8, "#e0c070"); }
  if (V.jar) s += r(V.jar[0] - V.jar[2] / 2, V.jar[1] - V.jar[2] * 1.1, V.jar[0] + V.jar[2] / 2, V.jar[1], "#a8685a"); if (V.stump) s += r(V.stump[0] - V.stump[3] / 2, V.stump[1], V.stump[0] + V.stump[3] / 2, V.stump[2], "#86705f"); if (V.lamp) s += r(V.lamp[0] - V.lamp[2] / 2, V.lamp[1] - V.lamp[2] * 1.7, V.lamp[0] + V.lamp[2] / 2, V.lamp[1], "#ffd070"); if (V.rooster) s += r(V.rooster[0] - 40, V.rooster[1] - V.rooster[2], V.rooster[0] + 40, V.rooster[1], "#c04040");
  return s;
}

// ================================================================= THE LIGHT CLOCK, read off M (the board has set the mood)
const lumOf = (c) => { const v = parseInt(c.slice(1), 16); return (0.3 * (v >> 16) + 0.59 * ((v >> 8) & 255) + 0.11 * (v & 255)) / 255; };
const sunny = () => { const v = parseInt(M.skyC.slice(1), 16); return clamp(((v >> 16) - (v & 255) - 10) / 50); };
const night = () => clamp((0.68 - lumOf(M.skyC)) / 0.4);                    // 1 lamp, .7 deep, 0 grey on
const blob = (x, y, rx, ry, sd, n = 15, r = 0.09) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, k = 1 + J(sd + i * 3.7, r); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; });
const FRAME = "M-60 -60H1140V1980H-60Z";
const lampPos = (V) => V.lamp ?? (V.house ? [1120, V.house.deck[1], 110] : [V.glow ?? 1000, V.glow ? V.hor + 500 : 1400, 120]);
// warm pool: three hand-cut steps round the lamp, the rest of the yard a step darker
export function lampLight(view, { flicker = 0.5, on = 1, part = "all" } = {}) {
  const V = SET[view], [x, y0, w] = lampPos(V), y = y0 - w * 0.9, k = (1 + (flicker - 0.5) * 0.05) * (0.8 + w / 420), R = 470 * k, gy = Math.max(V.hor + 60, y0 + 150), c = E.rim; if (on <= 0.01) return "";
  let s = part !== "air" && V.hor < 1850 ? clipBelow(V.hor + 8, `<path fill-rule="evenodd" d="${FRAME}${path(blob(x, gy + 110, R * 1.9, R * 0.62, 3, 17, 0.12))}" fill="${M.skyA}" opacity="${f1(3 * on) / 10}"/>`) : "";
  if (part !== "ground") s += F(path(blob(x, y, R * 0.62, R * 0.56, 5)), E.flame, 0.07 * on) + F(path(blob(x, y - 10, R * 0.34, R * 0.32, 7)), c, 0.2 * on);
  if (part !== "air" && gy < 1900) s += clipBelow(V.hor + 8, F(path(blob(x, gy + 90, R * 1.5, Math.min(190, R * 0.4), 9, 17, 0.14)), M.groundL, 0.34 * on) + F(path(blob(x, gy + 70, R * 0.9, Math.min(110, R * 0.24), 12, 17, 0.14)), c, 0.26 * on));
  return s;
}
// thin cold light on the left edges that look at the moon
export function moonEdge(view, a = 1) {
  const V = SET[view], h = V.house, q = []; if (a <= 0.02) return "";
  if (h?.post) { const [x, w, y0, y1] = h.post; const a = Math.max(0, y0), z = (y1 - a) / 7; for (const i of [0.6, 2.4, 4.7]) q.push([[x - w * 0.4, a + z * i], [x - w * 0.42, a + z * (i + 0.6)], [x - w * 0.4, a + z * (i + 1.3)]]); }
  if (V.ladder) { const l = V.ladder, o = l.w * 0.4; for (const v of [0.1, 0.42, 0.72]) q.push([0, 0.07, 0.15].map((d) => [lerp(l.tl[0], l.bl[0], v + d) - o, lerp(l.tl[1], l.bl[1], v + d)])); }
  if (V.jar) { const [x, y, w] = V.jar; q.push([[x - w * 0.34, y - w * 0.92], [x - w * 0.47, y - w * 0.62], [x - w * 0.42, y - w * 0.28]]); }
  return `<g opacity="${f1(a * 6) / 10}">${q.map((p) => tl(p, 6, E.moonRim)).join("")}</g>`;
}
// a palm frond's shadow on the earth
const frond = (x, y, l, ang, sd) => {   // a banana leaf's shadow: broad, torn, laid flat
  const a = ang * Math.PI / 180, K = 0.5, pt = (v, g) => { const r = l * 0.2 * Math.sin(Math.PI * clamp(v) ** 0.75) ** 0.6 * g, f = l * v + Math.abs(r) * 0.5; return [x + Math.cos(a) * f - Math.sin(a) * r, y + (Math.sin(a) * f + Math.cos(a) * r) * K + Math.sin(v * 2.6) * l * 0.05]; }; let d = "";
  for (const g of [-1, 1]) { const q = [[...pt(0, 0), 1]]; let v0 = 0.06; for (let i = 0; i < 5; i++) { const v1 = 0.2 + i * 0.16 + J(sd + i * 5 + g, 0.04); q.push([...pt(v0, g), 1], pt((v0 + v1) / 2, g * 1.02), [...pt(v1, g), 1], [...pt(v1 - 0.03, g * (0.3 + 0.35 * hash(sd + i * 3 + g))), 1]); v0 = v1 + 0.035; } q.push([...pt(1, 0), 1], pt(0.5, g * 0.03)); d += path(q); }
  return d;
};
// the sun over the roof behind us: hard light on wall and earth, long shadows falling away behind; u 0..1 = its edge comes down over the yard
export function sunLight(view, u = 1, part = "all") {
  const V = SET[view], h = V.house, H = V.hor, e = u * u * (3 - 2 * u); let s = "", d = ""; const w = V.big?.box ?? h?.wall?.box;
  if (w && part !== "ground") { const [a, b, c, z] = w, k = c - a, q = z - b; s += F(poly([[a + k * 0.16, b], [a + k * 0.5, b], [a + k * 0.84, z], [a + k * 0.36, z]]), E.sunRim, 0.42) + F(poly([[a + k * 0.6, b], [c, b], [c, b + q * 0.55]]), E.sunRim, 0.42); }
  if (h?.post && part !== "ground") { const [x, pw, y0, y1] = h.post; s += F(poly([[x - pw * 0.46, y0], [x - pw * 0.08, y0], [x - pw * 0.14, y1], [x - pw * 0.46, y1]]), E.sunRim, 0.3); }
  if (H < 1800 && part !== "air") {
    const G = 1920 - H, near = (v) => H + G * v, sc = Math.sqrt(V.s); d += frond(1160, near(0.5), 560 * sc, -164, 3) + frond(1190, near(0.72), 640 * sc, -142, 5) + frond(-90, near(0.36), 480 * sc, -22, 7) + frond(-110, near(0.62), 560 * sc, -38, 9) + frond(1140, near(0.2), 380 * sc, -172, 11);
    if (V.ladder) { const l = V.ladder, f = Math.max(l.bl[1], l.br[1]), r = Math.max(60, (f - H) * 0.98), up = (x, v) => [x - v * r * 0.7, f - v * r]; for (const [x, y] of [l.bl, l.br]) d += poly([[x - l.w * 0.5, y], up(x - l.w * 0.4, 1), up(x + l.w * 0.4, 1), [x + l.w * 0.5, y]]); for (const v of [0.25, 0.55, 0.85]) d += poly([up(l.bl[0], v), up(l.br[0], v), up(l.br[0], v + 0.09), up(l.bl[0], v + 0.09)]); }
    if (V.jar) { const [x, y, jw] = V.jar, r = Math.max(50, (y - H) * 0.95); d += path([[x - jw * 0.4, y, 1], [x - jw * 0.6 - r * 0.3, y - r * 0.55], [x - jw * 0.3 - r * 0.6, y - r], [x + jw * 0.1 - r * 0.6, y - r], [x + jw * 0.4 - r * 0.3, y - r * 0.5], [x + jw * 0.35, y, 1]]); }
    s = clipBelow(H + 4, F(d, M.groundDD, 0.58)) + s;
  }
  if (e < 0.995 && part !== "ground") { const y = lerp(-160, 2080, e), Q = [[-60, 1990], [-60, y + 120]]; for (let i = 0; i <= 26; i++) { const x = -40 + i * 45; Q.push([x, y + 120 - x * 0.16 - 12 - 26 * hash(i)], [x + 18, y + 120 - x * 0.16 + 14 * hash(i + 40)]); } Q.push([1140, 1990]); s += F(poly(Q), mix(M.groundDD, "#3a4a8c", 0.45), 0.46); }
  return s;
}
const clipBelow = (y, inner) => { const id = uid("y"); return `<clipPath id="${id}"><rect x="-60" y="${f1(y)}" width="1200" height="2000"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
// a shadow on the earth for somebody who stands at (x, y), w px wide; len px long on the screen; kind "person" | "legs" | "wings" | "kneel"
const SHAPE = { person: [[0, 0.36], [0.2, 0.4], [0.42, 0.46], [0.66, 0.52], [0.74, 0.3], [0.78, 0.17], [0.84, 0.25], [0.93, 0.24], [1, 0.08]], kneel: [[0, 0.62], [0.3, 0.66], [0.55, 0.5], [0.7, 0.42], [0.76, 0.2], [0.84, 0.28], [0.95, 0.24], [1, 0.06]], wings: [[0, 0.1], [0.3, 0.24], [0.42, 0.4], [0.3, 1.1], [0.44, 1.5], [0.36, 2.3], [0.6, 2.05], [0.86, 1.5], [0.95, 0.9], [0.8, 0.5], [0.82, 0.24], [0.94, 0.22], [1, 0.05]] };
export function castShadow(view, { x, y, w = 200, len = 500, kind = "person", a = 1 } = {}) {
  const V = SET[view], su = sunny(), n = night(), lp = lampPos(V), g = su > 0.4 ? [-0.32, -1] : n > 0.35 ? [x < lp[0] ? -1 : 1, 0.28] : [0.45, 0.6], q = Math.hypot(g[0], g[1] * 0.42), dx = g[0] / q, dy = g[1] * 0.42 / q, gl = Math.hypot(...g), px = -g[1] / gl, py = g[0] / gl * 0.42, l = su > 0.4 ? len : n > 0.35 ? len : len * 0.6;
  const P = (v, c) => [x + dx * l * v + px * w * c, y + dy * l * v + py * w * c]; let d;
  if (kind === "legs") d = [-1, 1].map((k) => path([[...P(-0.03, k * 0.42), 1], P(0.2, k * 0.34), P(0.5, k * 0.4), [...P(0.62, k * 0.42), 1], [...P(0.62, -k * 0.02), 1], P(0.3, k * 0.1), [...P(-0.03, k * 0.12), 1]])).join("") + path([P(0.56, -0.44), P(0.8, -0.36), [...P(0.96, -0.46), 1], P(0.9, -0.22), [...P(1.02, -0.12), 1], P(0.92, 0), [...P(1.02, 0.14), 1], P(0.9, 0.22), [...P(0.96, 0.46), 1], P(0.8, 0.36), P(0.56, 0.44)]);
  else { const H = SHAPE[kind] ?? SHAPE.person; d = path([...H.map(([v, c]) => P(v, c)), ...H.slice().reverse().map(([v, c]) => P(v, -c))]); }
  return F(d, M.groundDD, a * (su > 0.4 ? 0.62 : n > 0.35 ? 0.6 : 0.34));
}
// ================================================================= THE WALL'S SHADOW PLAY (28)
// fig = a path ("M ...") or any svg markup, drawn where it shall stand: painted flat in the wall's shadow colour, the weave shows through
export function wallShadow(fig, { a = 0.84 } = {}) {
  const c = mix(M.wallD, M.ink, 0.66); if (/^\s*M/.test(fig)) return F(fig, c, a);
  const id = uid("f"), v = parseInt(c.slice(1), 16), r = (q) => Math.round(q / 255 * 1000) / 1000;
  return `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 ${r(v >> 16)} 0 0 0 0 ${r((v >> 8) & 255)} 0 0 0 0 ${r(v & 255)} 0 0 0 1 0"/></filter><g opacity="${a}"><g filter="url(#${id})">${fig}</g></g>`;
}
// ================================================================= AIR
export function air(view, t = 0, { flies = night(), dust = sunny(), avoid = true } = {}) {
  const hs = avoid ? Object.values(MP.VIEWS[view].heads ?? {}) : [], ok = (x, y) => !hs.some((h) => Math.hypot((x - h.x) / 0.62, (y - h.y) / 0.72) < h.k); let s = "";
  if (flies > 0.05) for (let i = 0; i < 9; i++) { const x = 60 + hash(i * 7 + 1) * 960 + Math.sin(t * 0.5 + i * 2) * 46 + Math.sin(t * 1.3 + i) * 12, y = 700 + hash(i * 5 + 3) * 900 + Math.cos(t * 0.6 + i * 1.7) * 38, on = clamp(Math.sin(t * 1.4 + i * 2.1) * 1.4 + 0.3) * flies; if (on < 0.05 || !ok(x, y)) continue; s += F(path(blob(x, y, 15, 13, i, 8, 0.2)), "#cfe86a", 0.22 * on) + F(path(blob(x, y, 5, 4.4, i, 6, 0.2)), "#f3ffae", on); }
  if (dust > 0.05) for (let i = 0; i < 30; i++) { const x = (hash(i * 3 + 5) * 1200 + t * (9 + 12 * hash(i))) % 1180 - 50, y = 260 + ((hash(i * 9 + 2) * 1500 - t * (5 + 7 * hash(i + 8)) + 3000) % 1500) + Math.sin(t * 0.9 + i) * 12, r = 2 + 3.4 * hash(i * 4); if (!ok(x, y)) continue; s += F(poly([[x - r, y], [x, y - r * 0.7], [x + r, y + r * 0.2], [x, y + r * 0.7]]), "#fff6d4", (0.35 + 0.4 * hash(i)) * dust); }
  return s;
}
// ================================================================= WHERE THINGS ARE
export function at(view) {
  const V = SET[view], st = V.ladder && P.steps(V.ladder), o = { ground: MP.VIEWS[view].ground ?? V.hor, hor: V.hor, steps: st };
  if (st && V.sack) { const [i, k] = V.sack, q = st[Math.min(st.length - 1, i)], w = (q[1] - q[0]) * 0.86, pl = MP.VIEWS[view].sack; o.sack = { x: (q[0] + q[1]) / 2 + V.ladder.w * 0.1, y: (q[2] + q[3]) / 2 - V.ladder.w * 0.3, w: pl?.w ?? w }; }
  if (V.lamp) o.lamp = { x: V.lamp[0], y: V.lamp[1], h: V.lamp[2] * 1.75 };
  if (V.jar) o.jar = { x: V.jar[0], y: V.jar[1], w: V.jar[2] }; return o;
}
// ================================================================= THE YARD
export function yard(view, st = {}) {
  const V = SET[view]; if (!V) throw new Error(`mnn yard: no view "${view}" (have ${Object.keys(SET).join(", ")})`);
  const { t = 0, wind = 0.35, crow = "sleep" } = st, n = night(), su = st.sun ?? sunny(), on = st.lamp ?? (V.lamp || V.house ? n : n * 0.6), h = V.house, u = h?.u ?? 1, sh = [].concat(st.shake ?? []), nz = 1 - sunny();
  const shk = (x, y, r = 520) => sh.reduce((m, q) => Math.max(m, q.a * clamp(1.15 - Math.hypot(x - q.x, y - q.y) / (q.r ?? r))), 0);
  const plant = (o) => { if (!o.leaf) return P.shrub(o, t, wind + 5 * shk(o.x, o.y - o.s * 0.5)); const a = (o.ang + o.bend * 0.3) * Math.PI / 180; return P.leaf(o, t, wind, shk(o.x + Math.cos(a) * o.len * 0.5, o.y + Math.sin(a) * o.len * 0.5)); };
  const A = at(view), fk = 0.5 + 0.3 * Math.sin(t * 7.3) + 0.2 * Math.sin(t * 12.1); let s = "";
  // sky
  const g = uid("s"), yb = V.trees ? Math.min(V.hor, V.trees[1]) : V.hor; s += `<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M.skyA}"/><stop offset="0.45" stop-color="${M.skyB}"/><stop offset="0.86" stop-color="${M.skyC}"/></linearGradient><rect x="-60" y="-60" width="1200" height="${f1(Math.max(200, yb + 80))}" fill="url(#${g})"/>`;
  if (V.hor > 700) {
    const a = clamp(n * 1.3); if (a > 0.05) { let d = "", d2 = ""; for (let i = 0; i < 32; i++) { const x = hash(i * 3 + 1) * 1080, y = hash(i * 7 + 2) * Math.min(1000, yb * 0.7), r = 1.6 + 2.6 * hash(i * 5); const q = `M${f1(x - r)} ${f1(y)}L${f1(x)} ${f1(y - r)}L${f1(x + r)} ${f1(y)}L${f1(x)} ${f1(y + r)}Z`; if (Math.sin(t * 1.6 + i * 2.2) > -0.3) d += q; else d2 += q; } s += F(d, M.star, 0.85 * a) + F(d2, M.star, 0.45 * a); }
    if (V.moon && nz > 0.05) { const [x, y, r] = V.moon; s += F(path(blob(x, y, r * 1.55, r * 1.5, 4, 14, 0.04)), M.moonDisc, 0.14 * nz) + F(path(blob(x, y, r, r, 2, 14, 0.02)), M.moonDisc, nz) + F(path(blob(x - r * 0.25, y - r * 0.2, r * 0.24, r * 0.17, 6, 8, 0.15)) + path(blob(x + r * 0.3, y + r * 0.28, r * 0.3, r * 0.2, 8, 8, 0.15)) + path(blob(x + r * 0.2, y - r * 0.45, r * 0.14, r * 0.1, 9, 7, 0.15)), M.star, 0.55 * nz); }
    for (let i = 0; i < (V.clouds ?? 0) * 3; i++) { const x = (hash(i * 11 + V.hor) * 1300 + t * 4) % 1400 - 160, y0 = 60 + hash(i * 5 + 7) * Math.min(780, yb * 0.55), y = V.moon && Math.abs(y0 - V.moon[1]) < V.moon[2] * 1.9 ? V.moon[1] + V.moon[2] * (2.3 + hash(i)) : y0, w = 150 + 230 * hash(i * 3), q = 9 + 15 * hash(i * 2); s += F(path([[x - w, y, 1], [x - w * 0.4, y - q], [x + w * 0.1, y - q * 0.5], [x + w * 0.5, y - q * 1.2], [x + w, y + q * 0.2, 1], [x + w * 0.35, y + q * 0.6], [x - w * 0.2, y + q * 0.35]]), M.cloud, 0.8); }
  }
  if (V.palms?.length) { const a = uid("p"), b = uid("p"); s += `<defs><g id="${a}">${P.palmCrown(3)}</g><g id="${b}">${P.palmCrown(8)}</g></defs>`; const pl = V.palms.map((q) => P.palm(q[4] % 2 ? a : b, q[0], q[1], q[2], q[3], t, wind, q[4])).join(""); s += V.trees ? P.treeline(-40, 1120, V.trees[0], V.trees[1], 3, M.palmL, 34) + pl : pl; }
  if (V.trees) s += P.treeline(-40, 1120, lerp(V.trees[0], V.trees[1], 0.32), V.trees[1] + 20, 8, M.palm, 28);
  // earth
  if (V.hor < 1900) { s += P.earth(V.hor, V.s, V.hor | 0, { pebbles: V.s > 1.6 ? 13 : 9 }); if (V.prints) s += P.prints(...V.prints); else if (V.ladder && MP.VIEWS[view].legs?.foot) s += P.prints([V.ladder.bl[0] - 20, V.ladder.bl[1] + 60], [MP.VIEWS[view].legs.foot[0] + 40, MP.VIEWS[view].legs.foot[1] - 10], 5, 56 * V.s); for (const q of V.fallen ?? []) s += P.fallen(...q); for (let i = 0; i < 6; i++) s += P.tuft(hash(V.hor + i * 3) * 1080, V.hor + (24 + 60 * hash(i)) * V.s, 46 * V.s, i + 3, t, wind); }
  if (on > 0.02) s += lampLight(view, { flicker: fk, on: on * nz, part: "ground" }); if (sunny() > 0.02) s += `<g opacity="${f1(sunny() * 10) / 10}">${sunLight(view, su, "ground")}</g>`;
  // below the house
  if (h?.under) { const [x, y0, y1] = h.under; s += F(poly([[x, y0], [1140, y0], [1140, y1 + 14 * u], [lerp(x, 1140, 0.5), y1 + 26 * u], [x + 12 * u, y1 + 6 * u]]), M.under, 0.72) + F(P.treeline(x, 1140, y1 - 150 * u, y1 + 8, 5, "#", 22 * u).match(/d="([^"]*)"/)[1], M.leafD, 0.8); }
  if (h?.brace && h.piles?.length) { const q = h.piles[0], y = h.deck[1] + h.deck[2]; s += P.pole([q[0], y + 190 * u], [q[0] + 190 * u, y - 10 * u], 26 * u, { u, dark: 1 }); }
  for (const q of h?.piles ?? []) s += P.post(q[0], q[2], q[3], q[1], { dark: 1, u, seed: q[0] });
  if (h?.brace && h.piles?.length) { const q = h.piles[0], y = h.deck[1] + h.deck[2]; s += P.beam(h.under[0], 1140, y + 330 * u, 26 * u, { dark: 1, u }); }
  for (const q of V.pile ?? []) s += P.post(q[0], q[2], q[3], q[1], { seed: 4, u: 1 });
  // washing, fence, rooster
  if (V.pole) s += P.pole([V.pole[0], V.pole[1] - 30], [V.pole[0], V.pole[2]], 15, { u: 0.55, step: 90 }); if (V.wash && !V.wash.skip) s += P.washing(V.wash, t, wind, st.sway ?? 0.5);
  for (const q of V.tree ?? []) s += P.trunk(...q, clamp(q[3] / 80, 0.7, 1.3));
  if (V.far?.length) { for (const o of V.far.filter((q) => q.leaf && q.y > V.hor - 330 * V.s && !(V.tree ?? []).some((z) => Math.abs(z[0] - q.x) < 60) && q.y < 1880 && q.x > -10 && q.x < 1090)) if (!o.dark) s += P.trunk(o.x, o.y - 6, Math.max(V.hor + 30, o.y + 90), o.w * 0.62, clamp(o.len / 420, 0.5, 1.4)); s += V.far.map(plant).join(""); }
  if (V.fence) s += P.fence(V.fence[0], V.fence[1], V.fence[2], V.fence[3], V.fence[3] / 190); if (V.rooster) s += P.rooster(...V.rooster, typeof crow === "number" ? crow : crow === "call" ? 1 : 0, t);
  // the house
  if (h?.wall || V.big) { const wv = P.weave(V.big ? 30 : 23 * u ** 0.8, V.big ? 0.8 : 0); s += `<defs>${wv.def}</defs>`; if (h?.beam) s += F(poly([[h.beam[0], h.beam[2]], [1140, h.beam[2] - 60 * u], [1140, (h.wall ?? V.big).box[1] + 8], [h.beam[0], (h.wall ?? V.big).box[1] + 8]]), M.under); if (h?.wall) { const [a, , , z] = h.wall.box, y = h.deck[1] + 6; if (y > z) { let g = ""; for (let i = 0; i < 12; i++) g += `M${f1(a + (i + 0.4) * 52 * u)} ${f1(z - 50 * u)}V${f1(y)}`; s += F(poly([[a, z - 50 * u], [1140, z - 50 * u], [1140, y], [a, y]]), M.under) + S(g, 17 * u, M.postD); } } s += P.wall(V.big ? { ...V.big, u: 1.25, shade: 0 } : { ...h.wall, u }, wv); if (h?.wall?.mid) s += P.pole([h.wall.box[0], h.wall.mid], [1120, h.wall.mid], 22 * u, { u }); }
  if (h?.beam) s += P.beam(h.beam[0], h.beam[1], h.beam[2], h.beam[3], { u, dark: 1, dy: h.wall?.dy ?? 0 });
  if (h?.post2) s += P.post(h.post2[0], h.post2[2], h.post2[3], h.post2[1], { u, seed: 6, dark: 1 });
  if (h?.deck) s += F(poly([[h.deck[0] + 20, h.deck[1] + h.deck[2]], [1140, h.deck[1] + h.deck[2]], [1140, h.deck[1] + h.deck[2] * 2], [h.deck[0] + 60, h.deck[1] + h.deck[2] * 1.7]]), M.under, 0.55) + P.beam(h.deck[0], 1140, h.deck[1], h.deck[2], { u, seed: 9 });
  if (h?.post) { const q = h.post; s += P.post(q[0], q[2], q[3], q[1], { u, bands: q[4], orn: q[5] }); }
  if (h?.eave) { const e = h.eave, k = [[e.a[0] + 40 * u, e.a[1] + 6], [e.b[0], e.b[1] + 6], [e.b[0], e.b[1] + 74 * u], [e.a[0] + 190 * u, e.a[1] + 10 * u]]; s += (e.b[1] > 0 ? F(poly(k), M.under, 0.5) : "") + P.pole([e.a[0] + 34 * u, e.a[1] + 6 * u], [e.b[0], e.b[1] + 20 * u], 20 * u, { u, dark: 1 }) + P.thatch({ ...e, u, rows: e.b[1] > 0 ? 6 : 4 }); }
  // things
  const lampSvg = V.lamp && st.lampProp !== false && nz > 0.05 ? PR.oilLamp({ x: V.lamp[0], y: V.lamp[1], h: V.lamp[2] * 1.75, t, on: clamp(on * 1.4), halo: false }).svg : "";
  if (V.stump) s += P.stump(...V.stump); if (V.broom) s += P.broom(...V.broom); if (V.jar) s += P.jar(...V.jar);
  if (V.ladder) { s += P.ladder(V.ladder); if (A.sack && st.sack !== false) s += PR.saltSack({ ...A.sack, level: 0.9, ...(st.sack ?? {}) }).svg; const l = V.ladder; if (V.wreath !== null && view !== "SHADOW") { const v = 0.14; s += P.wreath(lerp(l.tr[0], l.br[0], v), lerp(l.tr[1], l.br[1], v) + l.w * 0.9, l.w * 1.05); } }
  if (Array.isArray(V.wreath)) s += P.wreath(...V.wreath); if (V.slippers) s += P.slippers(...V.slippers); s += (V.near ?? []).map(plant).join("");
  // light, then the lamp itself
  if (on > 0.02) s += lampLight(view, { flicker: fk, on: on * nz, part: "air" }); if (n > 0.05) s += moonEdge(view, n); if (sunny() > 0.02) s += `<g opacity="${f1(sunny() * 10) / 10}">${sunLight(view, su, "air")}</g>`;
  s += lampSvg; if (st.air !== false) s += air(view, t);
  return { back: `<g>${s}</g>`, front: `<g>${(V.front ?? []).map(plant).join("")}</g>`, at: A };
}
