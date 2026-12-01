// The panels of the Setagaya design sheets (see sg-sheet.mjs). Each panel = [label, () => svg body 1080x1920].
import * as SGL from "../../../../tools/svg2d/lib/crime-setagaya.mjs";
import { setInk } from "../../../../tools/svg2d/lib/oldcel.mjs";
const { figure, turnaround, WHO, geo, SG, HELD } = SGL;
const id_ = (c) => c;
const at = (fn, x, y, k) => { setInk(1 / k); const s = fn(); setInk(1); return `<g transform="translate(${x},${y}) scale(${k})">${s}</g>`; };
const paper = (floorY = 1500) => `<rect width="1080" height="1920" fill="#e9e1cf"/><rect y="${floorY}" width="1080" height="${1920 - floorY}" fill="#ddd2bb"/>`;
const shadowE = (x, y, w) => `<ellipse cx="${x}" cy="${y + 6}" rx="${w}" ry="${w * 0.12}" fill="#4a4050" opacity="0.25"/>`;
const NAMES = { man: "THE MAN", grandma: "grandma", detA: "detective A (older)", detB: "detective B", forensic: "forensic officer", officer: "memorial officer" };
// turnaround: front, true 3/4, side, back at one scale; the heads at 2.2x below (front, 3/4, side)
function turnPanel(who) {
  return () => { const k = 0.5; let s = paper(1080);
    [0, 0.5, 1, 2].forEach((v, i) => { const x = 135 + i * 270; s += shadowE(x, 1080, 120) + at(() => turnaround(who, v), x, 1080, k); });
    const G = geo(who), hk = 1.25;
    // head close-ups: the same figure drawn big and clipped to the head + shoulders
    [0, 0.5, 1].forEach((v, i) => { const x = 180 + i * 360, cy = 1560, id = `hc${who}${i}`; s += `<clipPath id="${id}"><rect x="${x - 175}" y="1180" width="350" height="700" rx="18"/></clipPath><rect x="${x - 175}" y="1180" width="350" height="700" rx="18" fill="#efe8d8"/><g clip-path="url(#${id})">${at(() => figure(who, { still: true, view: v }), x, 1470 + (G.H - G.hh * 0.55) * hk, hk)}</g>`; });
    return s; };
}
function posePanel(who, o, k = 0.95, x = 540, base = 1820) { return () => paper(base) + shadowE(x, base, 220) + at(() => figure(who, o), x, base, k); }
const POSES = {
  man: [
    ["peels a lid at the open fridge (fridge light on his coat)", { view: -0.35, t: 1.2, rim: -1, head: { nod: 30, turn: -0.2 }, arms: { L: { wr: [-60, -1080], pose: "hold", d: 70, bar: "#f6efe0", bend: 1, front: true, prop: (W, a, T) => `<g transform="translate(${W[0]},${W[1] + 10}) scale(0.55)">${SGL.iceCup({ T, lid: 1, peel: 0.5 })}</g>` }, R: { wr: [60, -1150], pose: "pinch", bend: -1, front: true } } }],
    ["climbs: knee up, gloves on the fence top", { view: 0.85, t: 0.4, rim: -1, lean: 14, legs: { R: { ank: [240, -520], bend: -1 } }, arms: { L: { wr: [380, -1320], pose: "hold", d: 40, bar: "#9a9a96", bend: 1 }, R: { wr: [340, -1290], pose: "hold", d: 40, bar: "#9a9a96", bend: 1 } } }],
    ["stands by the stairs, cut hand clenched", { view: 0.3, t: 2.1, rim: 1, head: { nod: 40, tilt: -6 }, weight: -0.8, arms: { L: "down", R: { wr: [40, -980], pose: "grip", bend: -1, front: true } } }],
  ],
  grandma: [
    ["the key at the door, breath in the cold", { view: 0.5, t: 0.3, e: { mouth: "soft", look: [0.8, -0.2] }, arms: { L: { wr: [-90, -720], pose: "hold", d: 40, bar: "#4a2c1e", prop: HELD.bag(id_) }, R: { wr: [290, -1010], pose: "pinch", bend: 1, prop: HELD.key(id_) } } }],
    ["her face goes still", { view: 0.15, t: 1.0, e: { wide: 0.7, worry: 1, brow: 0.4, mouth: "open", open: 0.5, look: [0, 0.3] }, arms: { L: { wr: [-40, -1040], pose: "palm", bend: 1, front: true }, R: { wr: [140, -720], pose: "hold", d: 40, bar: "#4a2c1e", prop: HELD.bag(id_) } } }],
    ["walks to the house, bag on the arm", { view: 0.9, pose: "walk", walk: 0.15, t: 0.6, e: { mouth: "smile" }, arms: { L: { wr: [150, -760], pose: "hold", d: 40, bar: "#4a2c1e", prop: HELD.bag(id_) }, R: "down" } }],
  ],
  detA: [
    ["pins a photo on the board", { view: -0.55, t: 0.2, e: { look: [-0.7, -0.5], mouth: "line" }, arms: { L: { wr: [-420, -1500], pose: "palm", bend: -1, prop: HELD.photo(id_) }, R: "pocket" } }],
    ["sniffs the handkerchief, frowns", { view: 0.4, t: 1.0, e: { knit: true, blink: 0.6, mouth: "frown" }, head: { tilt: 6 }, arms: { L: { wr: [170, -1300], pose: "hold", d: 40, bar: "#cfd0d8", bend: 1, front: true, prop: HELD.hanky(id_) }, R: "down" } }],
    ["warms his hands on the coffee, looks up at the board", { view: 0.5, t: 2.0, e: { mouth: "soft", look: [0.5, -0.6] }, head: { nod: -10 }, arms: { L: { wr: [60, -1060], pose: "hold", d: 60, bar: "#e8e4dc", bend: 1, front: true, prop: HELD.mug(id_) }, R: "pocket" } }],
  ],
  detB: [
    ["coffee in hand, steam", { view: 0.45, t: 0.7, e: { mouth: "soft", look: [0.4, 0.2] }, arms: { L: { wr: [60, -1090], pose: "hold", d: 60, bar: "#e8e4dc", bend: 1, front: true, prop: HELD.mug(id_) }, R: "pocket" } }],
    ["points at the map", { view: -0.4, t: 1.7, e: { mouth: "open", open: 0.5, look: [-0.8, -0.4] }, arms: { L: { wr: [-560, -1480], pose: "point", bend: -1 }, R: "down" } }],
    ["hands on hips, looks at the board", { view: -0.2, back: true, t: 2.4, arms: { L: "hip", R: "hip" } }],
  ],
  forensic: [
    ["dusts the print on the fridge door", { view: 0.6, t: 0.1, e: { look: [0.8, 0], mouth: "line" }, arms: { L: { wr: [300, -1280], pose: "hold", d: 22, bar: "#2a2a30", bend: 1, front: true, prop: HELD.brush(id_) }, R: "down" } }],
    ["holds the swab up to the light", { view: 0.2, t: 1.2, e: { look: [-0.6, -0.7], mouth: "line" }, arms: { L: { wr: [-300, -1460], pose: "pinch", bend: -1, prop: HELD.swab(id_) }, R: "down" } }],
    ["pours the sand on the tray", { view: 0.5, lean: 18, t: 2.2, e: { look: [0.5, 0.8], mouth: "line" }, arms: { L: { wr: [-60, -980], pose: "palm", bend: 1 }, R: { wr: [260, -1100], pose: "hold", d: 60, bar: "#d8d2c0", bend: 1, prop: HELD.jar(id_) } } }],
  ],
  officer: [
    ["bows at the gate", { view: 1, pose: "bow", lean: 40, t: 0.4, e: { blink: 1 }, arms: { L: "bow", R: "bow" } }],
    ["stands at attention", { view: 0.3, t: 1.4, e: { mouth: "line" } }],
    ["lays the flowers", { view: 0.7, lean: 22, t: 2.0, e: { look: [0.6, 0.8] }, arms: { L: { wr: [330, -980], pose: "hold", d: 40, bar: "#5a8a4a", bend: 1, front: true, prop: HELD.flowers(id_) }, R: { wr: [300, -1000], pose: "hold", d: 40, bar: "#5a8a4a", bend: 1 } } }],
  ],
};
// v5 (Fable people design): a face close-up row per person: six heads at 1.75x (turns + the expressions the shots use)
const FACES = {
  man: [[0, {}], [0.5, {}], [1, {}], [-0.5, {}], [0.35, {}, { back: true }], [0.2, {}, { head: { nod: 30 } }]],
  grandma: [[0.15, { mouth: "soft" }], [-0.5, { mouth: "soft", look: [-0.5, 0] }], [-1, { mouth: "soft" }], [0.15, { wide: 0.8, worry: 1, brow: 0.4, mouth: "open", open: 0.5, look: [0, 0.2] }], [0.4, { mouth: "smile" }], [-1, { wide: 0.8, worry: 1, mouth: "open", open: 0.6 }]],
  detA: [[0.1, { mouth: "line" }], [0.5, { mouth: "soft", look: [0.4, -0.3] }], [1, {}], [0.4, { knit: true, blink: 0.6, mouth: "frown" }], [-0.4, { brow: 0.6, mouth: "open", open: 0.4 }], [0.35, {}, { back: true }]],
  detB: [[0.1, { mouth: "soft" }], [-0.5, { mouth: "soft", look: [-0.5, -0.2] }], [-1, {}], [0.3, { knit: true, mouth: "line" }], [-0.35, { mouth: "open", open: 0.5, look: [-0.7, -0.3] }], [0.35, {}, { back: true }]],
  forensic: [[0.1, { mouth: "line" }], [0.5, { mouth: "line", look: [0.5, 0.5] }], [1, {}], [0.2, { knit: true, look: [0, 0.8], mouth: "line" }], [-0.4, { mouth: "soft", look: [-0.5, -0.6] }], [0.35, {}, { back: true }]],
  officer: [[0.1, { mouth: "line" }], [0.5, { mouth: "line" }], [1, { blink: 1 }], [0.3, { blink: 1, mouth: "line" }], [-0.5, { mouth: "soft" }], [0.35, {}, { back: true }]],
};
function facePanel(who) { return () => { const G = geo(who), hk = 1.75; let s = paper(1920);
  FACES[who].forEach(([v, e, x], i) => { const cx = 270 + (i % 2) * 540, top = 14 + Math.floor(i / 2) * 636, id = `fp${who}${i}`; s += `<clipPath id="${id}"><rect x="${cx - 262}" y="${top}" width="524" height="620" rx="18"/></clipPath><rect x="${cx - 262}" y="${top}" width="524" height="620" rx="18" fill="#efe8d8"/><g clip-path="url(#${id})">${at(() => figure(who, { still: true, view: v, e, ...(x || {}) }), cx, top + 300 + (G.H - G.hh * 0.5) * hk, hk)}</g>`; });
  return s; }; }
const CHARS = Object.keys(POSES).flatMap((w) => [[`${NAMES[w]}: front, 3/4, side, back`, turnPanel(w)], ...POSES[w].map(([lab, o]) => [`${NAMES[w]}: ${lab}`, o.pose === "bow" ? posePanel(w, o, 0.95, 400) : posePanel(w, o)]), [`${NAMES[w]}: face close-ups`, facePanel(w)]]);
const V5 = [["S22", 0.5, 1.5], ["S23", 0.5, 1.5], ["S27", 0.5, 1.5], ["S29", 0.5, 1.5], ["S30", 0.5, 1.5], ["S33", 0.88, 2.2], ["S05b", 0.5, 1], ["S03", 0.5, 1.5]];
export const SINGLE5 = V5.map(([id, u, t]) => [`${id}-full-v5`, () => SGL.shot(id, u, t)]);
export const PHONE5 = V5.map(([id, u, t]) => [id, () => SGL.shot(id, u, t)]);
export const SINGLE = [["S01b-full-v4", () => SGL.shot("S01b", 0.6, 1.5)], ["S12-full-v4", () => SGL.shot("S12", 0.2, 0.5)], ["S12-full-B-v4", () => SGL.shot("S12", 0.64, 1.6)], ["S22-full-v4", () => SGL.shot("S22", 0.5, 1.5)], ["S29-full-v4", () => SGL.shot("S29", 0.5, 1.5)], ["S33-full-v4", () => SGL.shot("S33", 0.88, 2.2)], ["S05b-full-v4", () => SGL.shot("S05b", 0.5, 1)]];
export const DEV = (process.env.SG_DEV_T ? [] : []).concat((process.env.SG_DEV || "S02,S03,S04,S05,S11,S12,S14,S15,S16").split(",").map((x) => { const [main, ...fl] = x.split("!"), [id, tt] = main.split("@"), ov = fl.length ? Object.fromEntries(fl.map((f) => f === "noact" ? ["actors", []] : f === "noleg" ? ["legV2", null] : f === "noover" ? ["over", null] : [f, true])) : null; return [x, () => SGL.shot(id, tt != null ? Math.min(1, +tt / 2.5) : 0.5, tt != null ? +tt : 1.5, ov)]; }));
export function PANELS_OF(part) {
  if (part === "dev") return DEV;
  if (part === "chars") return CHARS;
  if (part === "single") return SINGLE;
  if (part === "single5") return SINGLE5;
  if (part === "phone5") return PHONE5;
  if (part === "sets") return SETS;
  if (part === "props") return PROPS;
  if (part === "strip") return STRIP;
  if (part === "strip01b") return STRIP01B;
  if (part === "shots") return SHOTSP;
  if (part === "burst") return BURST;
  return [];
}

// ---------------------------------------------------------------- the cast extras: the family photo, hands, the father
import { mkCam } from "../../../../tools/svg2d/lib/oldcel3d.mjs";
import { handShape } from "../../../../tools/svg2d/lib/crime-setagaya.mjs";
const lbl = (x, y, w) => "";   // (labels live on the sheet margin only)
CHARS.push(["the family photo: face close-ups (2.6x)", () => paper(1920) + `<clipPath id="fpfam"><rect x="20" y="300" width="1040" height="1320"/></clipPath><g clip-path="url(#fpfam)">` + at(() => SGL.familyPhoto(), 580, 1560, 2.6) + `</g>`]);
CHARS.push(["the family photo (fridge): full, 50%, phone size", () => paper(1920) + at(() => SGL.familyPhoto(), 540, 760, 1.4) + at(() => SGL.familyPhoto(), 300, 1300, 0.55) + at(() => SGL.familyPhoto(), 760, 1240, 0.25) + at(() => SGL.familyPhoto(), 900, 1600, 0.12)]);
CHARS.push(["THE MAN: hands (glove): grip, hold, fist, open; the cuff", () => paper(1920) + [["grip", 270, 600], ["hold", 810, 600], ["point", 270, 1300], ["open", 810, 1300]].map(([p, x, y]) => at(() => handShape(p, "#2a2a32", { glove: "#5a5e74", d: 60, bar: p === "hold" ? "#f6efe0" : null }), x, y, 1.4)).join("")]);
CHARS.push(["the father: only legs + a hand on the rail (S12)", () => paper(1700) + at(() => figure("father", { only: "legs", view: 0.1, back: true, pose: "walk", walk: 0.3, t: 0.4 }), 540, 1700, 0.95) + at(() => handShape("hold", SG.skin, { d: 50, bar: SG.rail }), 820, 600, 1.6)]);

// ---------------------------------------------------------------- sets: each set in each light state
const V = (set, C, T, f3, o = {}, t = 1.0) => () => set(mkCam(C, T, f3), t, o);
export const SETS = [
  ["1 bathroom: night, frame 0", V(SGL.bath3, [0.4, 1.45, 0.15], [-0.15, 1.0, 1.4], 900, { open: 0.25 })],
  ["1 bathroom: night, window open, empty", V(SGL.bath3, [0.4, 1.45, 0.15], [-0.15, 1.0, 1.4], 900, { open: 1, empty: true })],
  ["1 bathroom: tub open, papers", V(SGL.bath3, [0.4, 1.45, 0.15], [-0.15, 1.0, 1.4], 900, { open: 0.3, lid: 0, papers: 1, empty: true })],
  ["2 hall: night, the parents' door lit", V(SGL.hall3, [-0.3, 1.5, 0.15], [0.2, 1.0, 3.4], 950, { gap: 1, clock: [23, 52] })],
  ["2 hall: the light under the door out", V(SGL.hall3, [-0.3, 1.5, 0.15], [0.2, 1.0, 3.4], 950, { gap: 0, clock: [0, 5] })],
  ["7 the boy's door ajar: night light", V(SGL.hall3, [-0.45, 0.95, 0.5], [0.95, 0.4, 2.0], 1000, { ajar: 0.55 })],
  ["2b stairs: night, kitchen spill below", V(SGL.stairs3, [0.05, 1.2, -0.9], [0, 2.2, 3.0], 950, { kitchen: 1, gapL: 0.6 })],
  ["3 kitchen: night (hood lamp + moon)", V(SGL.kitchen3, [1.9, 1.6, 0.3], [-0.3, 0.9, 3.0], 950, { cups: 4, bottles: 4, melon: true, kit: 1 })],
  ["3 kitchen: night, fridge open", V(SGL.kitchen3, [1.9, 1.6, 0.3], [-0.3, 0.9, 3.0], 950, { fridge: 0.62 })],
  ["3 kitchen: winter morning", V(SGL.kitchen3, [1.9, 1.6, 0.3], [-0.3, 0.9, 3.0], 950, { day: true, cups: 4, bottles: 4, melon: true, kit: 1 })],
  ["3 kitchen: morning, police tape", V(SGL.kitchen3, [1.9, 1.6, 0.3], [-0.3, 0.9, 3.0], 950, { day: true, cups: 4, bottles: 4, melon: true, kit: 1, tape: [[-0.2, 1.7, 1.0], [1.4, 1.4, 0.9]] })],
  ["4 study: dark (blind stripes)", V(SGL.study3, [1.1, 1.6, 0.3], [-0.2, 0.9, 2.6], 950, { screen: 0, chair: 0.4, clock: [1, 17] })],
  ["4 study: screen on, 1:18", V(SGL.study3, [1.1, 1.6, 0.3], [-0.2, 0.9, 2.6], 950, { screen: 1, chair: 0.4, clock: [1, 18] })],
  ["5 living room: night", V(SGL.living3, [1.7, 1.5, 0.2], [-0.9, 0.6, 2.4], 900, { dawn: 0 })],
  ["5 living room: dawn grey", V(SGL.living3, [1.7, 1.5, 0.2], [-0.9, 0.6, 2.4], 900, { dawn: 1, clock: [6, 30] })],
  ["6 outside: night, the park side", V(SGL.ext3, [-9, 3, -2], [0, 2.5, 12], 1000, { him: true, lit: 4 })],
  ["6 outside: winter day", V(SGL.ext3, [-9, 3, -2], [0, 2.5, 12], 1000, { day: true })],
  ["6 outside: memorial day, flowers", V(SGL.ext3, [3.3, 1.45, 4.4], [0.7, 1.0, 8.6], 1100, { day: true, flowers: [[0.55, 0, 8.45], [1.15, 0, 8.45], [0.85, 0, 8.42]] })],
  ["8 police office: the board", V(SGL.office3, [1.8, 1.6, 0.3], [-0.3, 1.2, 4.5], 950, { strings: 1 })],
  ["8 evidence table", V(SGL.evidence3, [1.6, 2.2, 0.0], [0, 0.76, 2.0], 950, { n: 4 })],
  ["8 lab bench, lamp", V(SGL.lab3, [0.9, 1.6, 0.3], [0, 0.9, 2.0], 950, { sand: 1, card: true })],
  ["8 the shop rack", V(SGL.shop3, [0.9, 1.4, -0.6], [0, 1.0, 2.0], 950, {})],
];
// ---------------------------------------------------------------- props: hero props at sheet size (each panel a group)
const PT = (c) => c;
const box3 = (fn, C, T, f3) => () => `<rect width="1080" height="1920" fill="#e9e1cf"/>` + fn(mkCam(C, T, f3));
export const PROPS = [
  ["cup of four toothbrushes (2 big, 2 small)", () => paper(1500) + at(() => SGL.brushCup(), 540, 1300, 2.2)],
  ["the fridge drawer: photo, magnets, a child's drawing", () => paper(1920) + at(() => SGL.familyPhoto(), 540, 700, 1.1) + at(() => SGL.crayonDrawing(), 540, 1400, 1.1) + at(() => SGL.magnet ? "" : "", 0, 0, 1)],
  ["ice cream cups: lid, peeling, eaten", () => paper(1300) + [[0, 0], [1, 0.6], [0, 0]].map((_, i) => at(() => SGL.iceCup({ lid: i < 2 ? 1 : 0, peel: i === 1 ? 0.6 : 0, empty: i === 2 }), 220 + i * 320, 1250, 1.2)).join("") + at(() => SGL.melonPlate(), 540, 1700, 1.4)],
  ["barley tea bottles (full, low, empty) + first aid kit", () => paper(1500) + [1, 0.15, 0].map((l, i) => at(() => SGL.teaBottle({ level: l }), 220 + i * 320, 820, 1.4)).join("") + at(() => SGL.aidKit({ open: 1 }), 540, 1700, 1.2)],
  ["knife block: one slot empty (S13)", box3((K) => SGL.knifeBlock3(K, null, [0, 0, 0], { empty: 1, pull: 0.5 }), [0.25, 0.4, -0.6], [0, 0.16, 0], 2400)],
  ["calendar: 30 crossed; kitchen clock 23:30", () => paper(1920) + at(() => SGL.calendarPage(), 540, 700, 1.7) + at(() => SGL.wallClock({ hm: [23, 30] }), 540, 1500, 1.4)],
  ["New Year: kagami mochi + pine and bamboo; door rope", () => paper(1500) + at(() => SGL.newYear(), 420, 1450, 1.4) + at(() => SGL.shimekazari(), 540, 300, 1.4)],
  ["study: CRT desktop (no text), hall clock 12:05, study clock 1:18", () => paper(1920) + at(() => SGL.crtScreen({ on: 1 }), 540, 520, 1.5) + at(() => SGL.wallClock({ hm: [0, 5] }), 300, 1350, 1.1) + at(() => SGL.wallClock({ hm: [1, 18] }), 780, 1350, 1.1)],
  ["swivel chair (empty, turning)", box3((K) => SGL.swivel3(K, null, [0, 0, 0], 0.6), [0.9, 1.0, -1.4], [0, 0.55, 0], 1300)],
  ["the boy's door: plate, toy train, night light, slipper", () => paper(1700) + at(() => SGL.trainPlate(), 540, 360, 1.4) + at(() => SGL.toyTrain(), 560, 1000, 1.4) + at(() => SGL.nightLight({ on: 1 }), 260, 1650, 1.2) + at(() => SGL.slipper(), 780, 1500, 1.0)],
  ["the board: strings to one empty card", () => paper(1920) + at(() => SGL.board({ strings: 1 }), 540, 900, 0.43)],
  ["evidence: jacket, hat, gloves, broken knife", () => `<rect width="1080" height="1920" fill="#f4f4f0"/>` + at(() => SGL.jacketFlat(), 540, 480, 0.85) + at(() => SGL.hatFlat(), 300, 1100, 1.1) + at(() => SGL.glovesFlat(), 780, 1050, 0.9) + at(() => SGL.knifeBroken(), 540, 1600, 1.2)],
  ["lab: lifted print, swab, sand tray, DNA printouts", () => paper(1920) + at(() => SGL.printCard(), 330, 320, 1.0) + at(() => SGL.swab(), 830, 560, 1.0) + at(() => SGL.sandTray({ pour: 1 }), 540, 900, 1.2) + at(() => SGL.dnaPrint({ region: "eu" }), 300, 1500, 0.9) + at(() => SGL.dnaPrint({ region: "ea", seed: 97647 }), 780, 1500, 0.9)],
  ["the sweatshirt (grey, purple sleeves) on its hanger", () => paper(1700) + at(() => SGL.sweatshirt({ hanger: true }), 540, 1000, 1.0)],
  ["plaster shoe print + the folded handkerchief", () => paper(1920) + at(() => SGL.shoePrint({ cast: true }), 540, 760, 1.0) + at(() => SGL.hanky(), 540, 1600, 1.1)],
  ["memorial flowers (white chrysanthemums)", () => paper(1700) + at(() => SGL.bouquet(), 540, 1650, 2.2)],
];
// ---------------------------------------------------------------- frame-0 strip + the phone sheet + the full-size stills
const at0 = (t) => (t < 1.2 ? SGL.shot("S01a", t / 1.2, t) : SGL.shot("S01b", (t - 1.2) / 1.3, t - 1.2));
export const STRIP = Array.from({ length: 31 }, (_, i) => [`${(i / 12).toFixed(2)} s`, () => at0(i / 12)]);
export const STRIP01B = Array.from({ length: 31 }, (_, i) => [`S01b ${(i / 12).toFixed(2)} s`, () => SGL.shot("S01b", Math.min(1, i / 12 / 2.5), i / 12)]);
const TSHOT = { S01a: 1.0, S01b: 0.6, S14: 1.5, S09: 1.5 };
export const SHOTSP = SGL.SHOT_LIST.flatMap(([id, name]) => id === "S26" ? [["print", 0.15], ["swab", 0.5], ["card", 0.85]].map(([w, u]) => [`${id} ${name} (insert: ${w})`, () => SGL.shot(id, u, 1.2)]) : [[`${id} ${name}`, () => SGL.shot(id, 0.5, TSHOT[id] ?? 1.5)]]);
// ---------------------------------------------------------------- burst: heads + necks on turns, tilts, nods (A-check)
const burstCell = (who, f) => () => { const G = geo(who), hk = 1.6; return paper(1920) + at(() => figure(who, { still: true, ...f }), 540, 1250 + (G.H - G.hh * 0.6) * hk, hk); };
// whole-figure cells: clothing details must stay on the body when it bows 45 degrees, turns side-on or 3/4
const bodyCell = (who, f) => () => { const G = geo(who), k = 1500 / G.H, x = f.pose === "bow" ? 400 : 540; return paper(1800) + shadowE(x, 1800, 200) + at(() => figure(who, { still: true, ...f }), x, 1800, k); };
const BODY = ["man", "grandma", "detA", "detB", "forensic", "officer"].flatMap((w) => [[`${w} bow 45`, { view: 0.9, pose: "bow", lean: 45, arms: { L: "bow", R: "bow" } }], [`${w} side`, { view: 1 }], [`${w} 3/4`, { view: 0.5 }]].map(([l, f]) => [l, bodyCell(w, f)]));
export const BURST = BODY.concat(["grandma", "detA", "man", "officer"].flatMap((w) => [[-1, 0, 0], [-0.5, 8, 0], [0, -6, 25], [0.3, 0, -20], [0.5, 10, 30], [0.8, -8, 0], [1, 0, 15], [0.35, 0, 0, 1]].map(([v, tl, nd, bk], i) => [`${w} ${bk ? "back" : `view ${v}`} tilt ${tl} nod ${nd}`, burstCell(w, { view: v, back: !!bk, head: { tilt: tl, nod: nd } })])));
