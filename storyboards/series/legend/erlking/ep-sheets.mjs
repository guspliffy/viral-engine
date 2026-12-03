// Erlking: design sheets for the three people (father, Lukas, mother), drawn the legend.mjs way (tools/svg2d/lib/legend-erlking-people.mjs, prefix EP).
// Pick the sheet with SHEET = turn | poses | phone | ride (one rider cell + two faces, for the comparison) | gift (I10 close-up, FABLE-SOL-FIT 29-33: the boy's bare hand 700 px, cloak folds, sleeve + mitten, frost sprigs, flower); one still per render:
// SHEET=fold: the E19 fold (0-0.7 s) and C5 pull (1.0-1.5 s) at 12 fps (EP.foldMotion); SHEET=motion: the same as a 3 s board for armcheck / handcheck / contactcheck; SHEET=cover: EP.lukas({ cover, gap });
// SHEET=giftclose: EP.giftHand({ close, out }).
// ROUND 2 (fix-libs-4): SHEET=strips4 = 12 fps strips of EP.recoilMotion (11), EP.crushMotion (21), EP.dismountMotion (23); SHEET=motion now runs E19, C5, recoil, crush, dismount (6 s) for armcheck / handcheck / contactcheck.
//   SHEET=turn node tools/svg2d/render.mjs storyboards/series/legend/erlking/ep-sheets.mjs /tmp/ep.mp4 --stills 0.5 --dir /home/user/erlking-look/people
// Background #2a2466 (cells take the light state's night tone), no lettering. Checks (TIMELINE = one shot per sheet; SHEET=poses is the full set):
//   SHEET=poses node tools/svg2d/armcheck.mjs <this file> --lib tools/svg2d/lib/legend-erlking-people.mjs   (and handcheck.mjs, contactcheck.mjs)
// Poses = DESIGN-PEOPLE 10.2 (people only; the king's hand, the daughters and the horse are other libs): F1 frame 0, C5, E17, E19, G28, G36, I37, H38,
// D23, B50, F49, F46, F53, A54, A55; then faces at 450 px, Lukas's fist at 4 frost steps, the mother with the lamp (29, 30, 31).
import * as EP from "../../../../tools/svg2d/lib/legend-erlking-people.mjs";
import * as LK from "../../../../tools/svg2d/lib/legend-erlking-look.mjs";
import { surface, logProp } from "../../../../tools/svg2d/lib/contacts.mjs";
import * as E from "../../../../tools/svg2d/lib/legend-erlking-sets.mjs";   // the set's saddle prop (blanket 3 u cloth, item 16), read-only
import * as ED from "../../../../tools/svg2d/lib/legend-erlking-daughters.mjs";   // flower() for the gift sheet, read-only
const SHEET = process.env.SHEET || "turn";
const SIZES = { turn: [2600, 1900], poses: [3600, 5300], phone: [360, 640], ride: [1800, 900], gift: [1080, 1920], fold: [2700, 1680], motion: [450, 420], cover: [1800, 1400], giftclose: [2080, 1040], strips4: [2700, 2100] };
export const [W, H] = SIZES[SHEET];
export const FPS = 30, DUR = SHEET === "motion" ? 6 : 1;
export const TIMELINE = SHEET === "motion" ? [{ id: "E19", at: 0, end: 1.2, cut: "time" }, { id: "C5", at: 1.2, end: 3, cut: "time" }, { id: "recoil", at: 3, end: 3.6, cut: "time" }, { id: "crush", at: 3.6, end: 4.3, cut: "time" }, { id: "dismount", at: 4.3, end: 6, cut: "time" }] : [{ id: SHEET, at: 0, end: 1, cut: "time" }];
export const probe = () => ({ faces: [], captions: [] });
const BG = "#2a2466", LINE = "#4a428f";
const STATE = { lantern: 0.1, moon: 0.3, dark: 0.85, farm: -0.6 };
const cellBg = (light) => { LK.mood(STATE[light] ?? 0.1); return LK.mix(LK.M.sky1, LK.M.sky0, 0.35); };
let CID = 0;
const cell = (x, y, w, h, light, inner) => { const id = `cl${CID++}`, bg = cellBg(light); return `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" fill="${bg}"/><clipPath id="${id}"><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}"/></clipPath><g clip-path="url(#${id})">${typeof inner === "function" ? inner() : inner}</g>`; };
const gnd = (x, y, w, id) => { surface(id, [x + 20, y], [x + w - 20, y]); return `<path d="M${x + 20},${y} H${x + w - 20}" stroke="${LINE}" stroke-width="2"/>`; };
const svg = (b) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${BG}"/>${b}</svg>`;
const UHH = { father: 27, lukas: 22.7, mother: 25.6 };

// ---- turnaround: father, Lukas, mother x front, 3/4, side, 3/4 back, back (standing model sheet; Lukas never stands in the film)
function turn() {
  let s = "";
  const cast = [["father", () => EP.father({ light: "lantern" }), { open: 1, brow: 0.1 }, "lantern"], ["lukas", () => EP.lukas({ light: "lantern", swing: -8 }), { open: 0.8 }, "lantern"], ["mother", () => EP.mother({ light: "farm" }), { smile: 0.25 }, "farm"]];
  cast.forEach(([who, mk, e, light], r) => [0, 45, 90, 135, 180].forEach((yaw, j) => {
    const x0 = j * 520, y0 = r * 630, k = UHH[who] * (who === "lukas" ? 3.6 : 2.95), gy = y0 + 590;
    s += cell(x0, y0, 520, 630, light, () => gnd(x0, gy, 520, `g${r}${j}`) + EP.drawFigure(mk(), { ...EP.stand(0.4), expr: e }, { x: x0 + 260, y: gy, k, yaw, owner: `${who}T${j}`, on: `g${r}${j}` }));
  }));
  return s;
}

// ---- riders: father + Lukas on the placeholder saddle (o: yaw, s px per u, light, carry, father {...ride opts}, lukas {...}, rot, wind, hat, cold, swing)
function riders(o) {
  const ku = o.s ?? 3.2, atF = { x: o.x, y: o.y, k: 27 * ku, yaw: o.yaw ?? 70, rot: o.rot ?? 0, owner: `father${o.id}`, lukasOwner: `lukas${o.id}` };
  const light = o.light ?? "lantern", fa = EP.father({ light, hat: o.hat !== false, wind: o.wind ?? 1, t: o.t ?? 0.2 }), lu = EP.lukas({ light, cold: o.cold ?? 0, swing: o.swing ?? -14, t: 1, hoodFrost: o.hoodFrost ?? 0, cover: o.cover ?? 0, gap: o.gap ?? 0, crush: o.crush ?? 0 });
  const carry = o.carry ?? "A", atL = EP.rideAt(atF, carry, null, o.at ?? {});
  const fp = EP.ride("father", { carry, bounce: 0, ...(o.father ?? {}) }), lp = EP.ride("lukas", { carry, ...(o.lukas ?? {}) });
  logProp({ id: `seat${o.id}`, at: [o.x, o.y], free: "sheet saddle placeholder" });
  return `<g transform="rotate(${o.rot ?? 0} ${o.x} ${o.y})">${E.saddle(o.x - 5 * ku, o.y + 2 * ku, ku, {})}</g>` + EP.drawFigure(fa, fp, atF) + EP.drawFigure(lu, lp, atL) + (o.after ? o.after(atF) : "");
}
export const RIDERS = [
  // F1 frame 0: gallop lean 18, eyes on the road, jaw set; Lukas chin on the shoulder, looking back, bare right hand gripping the cloak
  { id: "F1", father: { expr: { open: 1, brow: -0.15 } }, lukas: { head: { yaw: 10 }, expr: { open: 1.2, brow: 0.6, look: -0.8 } } },
  // C5: head turned 60 deg back, eyes beyond (focused through the king), the RIGHT hand grips the cloak edge 10 u under the hood point and pulls it over
  { id: "C5", father: { twist: -10, head: { yaw: -60 }, expr: { open: 1.05, brow: 0.2, look: -0.4 }, hands: { R: { on: "hood", pose: "grip", ang: -10 } } }, lukas: { expr: { open: 1.1, brow: 0.5 } } },
  // E17 tug (carry C): the boy's LEFT hand grips the cloak's front edge at the breastbone, head back 25 deg, open 1.1
  { id: "E17", carry: "C", father: { lean: 6, expr: { open: 1, brow: 0.2, look: 0.6 } }, lukas: { head: { tilt: -14, nod: -25 }, expr: { open: 1.1, brow: 0.5, look: 0.4, lookY: -0.6 }, hands: { L: { on: "fEdge", pose: "grip" } } } },
  // E19 horn (carry C): the father's LEFT hand (reins on the thumb) holds the boy's left wrist from above on the horn cap; smile 0.6 / 0.4
  { id: "E19", carry: "C", father: { lean: 4, head: { nod: 14 }, expr: { open: 0.8, smile: 0.6, look: -0.4, lookY: 0.6 }, hands: { L: { on: "wristL", pose: "palm", ang: 10 } } }, lukas: { expr: { open: 0.75, smile: 0.4, lookY: 0.3 }, hands: { L: { on: "fHorn", pose: "palm", ang: 10 } } } },
  // G28 slide: the father leans BACK 15 deg, reins pulled to the chest, mouth open
  { id: "G28", rot: 8, at: { dp: [0, -4, 16] }, father: { lean: -15, expr: { open: 1.2, brow: 0.6, talk: 0.5 }, hands: { L: { at: [5, 40, 18], pose: "grip", holds: "eh.reins" } } }, lukas: { expr: { open: 1.25, brow: 0.9 }, hands: { R: { on: "fEdge", pose: "grip" } } } },
  // G36 scramble: body pitched up 25 deg, the father leans in 30
  { id: "G36", rot: -25, father: { lean: 34, expr: { open: 1.1, brow: -0.5, talk: 0.7 } }, lukas: { expr: { open: 1.2, brow: 0.8 } } },
  // I37 pries: the right fist knuckles up, the LEFT mitten hooks under its lobes (fist glow pulses)
  { id: "I37", carry: "C", light: "dark", father: { lean: 22, expr: { open: 1, brow: 0.3 } }, lukas: { expr: { open: 1.2, brow: 1, look: 0.2, lookY: 0.8 }, hands: { R: { at: [-1, 38, 11], pose: "grip", fx: { fist: 1, frost: 0.5, halo: 12 } }, L: { at: [2, 33, 12], pose: "hold" } } } },
  // H38: the boy shakes his head and turns 70 deg into the coat
  { id: "H38", light: "dark", father: { expr: { open: 1, brow: 0.4 } }, lukas: { faceVisible: false, head: { yaw: 165, tilt: 10 }, expr: { open: 0.3, brow: 1 } } },
  // D23 the daughters' cradle: the head rocks on their beat, open 0.55 (carry B)
  { id: "D23", carry: "B", light: "moon", father: { lean: 10, head: { nod: 18 }, expr: { open: 1, brow: 0.3, look: 0.3 } }, lukas: { head: { tilt: 4 }, expr: { open: 0.55, smile: 0.1 }, hands: { R: { at: [-2, 34, 9], pose: "grip", fx: { fist: 1, frost: 0.3 } } } } },
  // B50 eyes to fist: Lukas open 1.3, jaw tremor; the fist on his chest (the king's hand is the king lib's)
  { id: "B50", carry: "B", light: "dark", cold: 0.5, father: { lean: 14, expr: { open: 1.1, brow: 0.6 } }, lukas: { expr: { open: 1.3, brow: 1, look: 0.6, lookY: -0.2, cold: 0.6 }, hands: { R: { at: [-2, 36, 9], pose: "grip", fx: { fist: 1, frost: 0.8 } } } } },
  // F49: carry B; the RIGHT hand cups the jaw, faces close, his down 30, the boy's up 35; talk 0.9, inner brows up; Lukas open 0.2 -> 0.7
  { id: "F49", carry: "B", light: "dark", cold: 0.8, at: { dp: [0, 5, -6], drot: 26 }, father: { lean: 26, head: { nod: 30 }, expr: { open: 1, brow: 1, talk: 0.9, look: -0.3, lookY: 0.8 }, hands: { R: { on: "jaw", pose: "palm", ang: 30, touch: "lukasF49" } } }, lukas: { head: { nod: -35 }, expr: { open: 0.6, cold: 0.8, look: 0.4 }, hands: { R: { at: [-2, 34, 9], pose: "grip", fx: { fist: 1, frost: 0.8 } } } } },
];
// standing with the boy (F53, A54, A55: farm lamp): the father stands, Lukas on both forearms (right under the shoulders, left under the knees)
const ELB = -1;   // the father's right elbow under the boy's shoulders (the other IK solution lifts it above his own shoulder)
function holding(o) {   // the father stands, the boy on both forearms (right under the shoulders, left under the knees), the boy's head on the father's facing side.
  // Placement is computed: pass 1 finds the father's mouth and the boy's hair point (above the brow), pass 2 moves the boy so the hair lands on the mouth (F53: face
  // buried in the hair) or a hand's breadth below it (A54 / A55: faces apart, the boy looking up into the father's).
  const ku = o.s ?? 2.6, light = "farm", fa = EP.father({ light, hat: false, t: 0.3 }), lu = EP.lukas({ light, cold: o.cold ?? 1, swing: 30, t: 1 });
  const atF = { x: o.x, y: o.y, k: 27 * ku, yaw: 60, owner: `father${o.id}`, on: o.gnd };
  const fp = { ...EP.stand(0.3), pitch: o.bury ? 12 : 6, bend: o.bury ? 12 : 4, head: { nod: o.nod ?? 26, yaw: -6 }, expr: o.fexpr, hands: { R: { on: "shoulder", pose: "palm", ang: 20, elbow: ELB }, L: { on: "knee", pose: "palm", ang: 20 } } };
  const lp = { seated: true, faceVisible: true, root: [0, 6, 0], pitch: 0, head: { nod: o.lnod ?? -20, tilt: o.ltilt ?? 0 }, expr: o.lexpr, legs: { L: { hip: 10, knee: 80 }, R: { hip: 14, knee: 84 } }, hands: { R: { at: [-2, 34, 9], pose: o.fistOpen ? "palm" : "grip", fx: o.fistOpen ? undefined : { fist: 1, frost: 0.8, halo: o.halo ?? 9 } }, L: { hide: true } } };   // the left arm is inside the wrap
  const rot = 74 + (o.lrot ?? 0), atL0 = { x: o.x, y: o.y - 120 * ku, k: 22.7 * ku, yaw: -50, rot, owner: `lukas${o.id}`, carry: "B" };
  const fh = EP.joints(fa, fp, atF).Jp.head, hhF = 27 * ku, mouth = [fh[0] + 0.22 * hhF, fh[1] + 0.34 * hhF];
  const lh = EP.joints(lu, lp, atL0).Jp.head, a = rot * Math.PI / 180, up = [Math.sin(a), -Math.cos(a)], hair = [lh[0] + up[0] * 0.5 * 22.7 * ku, lh[1] + up[1] * 0.5 * 22.7 * ku];
  const want = o.bury ? [mouth[0] - 0.08 * hhF, mouth[1] + 0.2 * hhF] : [mouth[0] + 0.62 * hhF, mouth[1] + 0.72 * hhF];
  const atL = { ...atL0, x: atL0.x + want[0] - hair[0], y: atL0.y + want[1] - hair[1] };
  return gnd(o.x - 300, o.y, 600, o.gnd) + EP.drawFigure(fa, fp, atF) + EP.drawFigure(lu, lp, atL);
}
function poses() {
  let s = ""; CID = 0;
  const CW = 900, CH = 820;
  RIDERS.forEach((o, i) => { const x0 = (i % 4) * CW, y0 = Math.floor(i / 4) * CH; s += cell(x0, y0, CW, CH, o.light ?? "lantern", () => riders({ ...o, x: x0 + CW / 2 + 90, y: y0 + 540, s: 4.0 })); });
  // F53, A54, A55 standing at the farm (cells 12-14), F46 face (cell 15)
  const st = [{ id: "F53", bury: true, fexpr: { shut: true, laugh: 1, tear: 1, brow: 0.8 }, lexpr: { open: 0.85, smile: 0.25, dead: 1, glint: 0, pupil: 0.7 }, nod: 38 },
    { id: "A54", fexpr: { open: 1, smile: 0.5, brow: 0.6, glintCol: "#ffc070" }, lexpr: { open: 0.85, smile: 0.35, look: 0.6, lookY: -0.5 }, lnod: -30, halo: 40 },
    { id: "A55", fexpr: { open: 1, brow: 1, smile: -0.4 }, lexpr: { open: 0.7, smile: 0.25, dead: 1, glint: 0, pupil: 0.72, lash: 9, lashLen: 2.5, lower: "#ffffff", cheekFern: 1, cold: 1 }, lnod: -28, ltilt: 8 }];
  st.forEach((o, j) => { const i = 11 + j, x0 = (i % 4) * CW, y0 = Math.floor(i / 4) * CH; s += cell(x0, y0, CW, CH, "farm", () => holding({ ...o, x: x0 + CW / 2 + 40, y: y0 + CH - 24, gnd: `pg${i}`, s: 4.1 })); });
  // F46 riding (the cut on the camera-side cheekbone, head snapped 12 deg away, DARK) and frame 0 at its true scale (3.0 px/u: the faces are 81 / 68 px)
  s += cell(2 * CW, 3 * CH, CW, CH, "dark", () => riders({ id: "F46", x: 2 * CW + CW / 2 + 90, y: 3 * CH + 540, s: 4.0, light: "dark", father: { lean: 20, head: { yaw: -12, tilt: -8 }, expr: { open: 0.9, brow: 0.5, cut: 1 } }, lukas: { expr: { open: 0.6, cold: 0.3 } } }));
  s += cell(3 * CW, 3 * CH, CW, CH, "lantern", () => riders({ ...RIDERS[0], id: "F0", x: 3 * CW + CW / 2 + 60, y: 3 * CH + 520, s: 3.0 }));
  // faces at 450 px head height (row 5): father road, fear shout, F46 cut, F31 tear; Lukas fever, scream, A55 dead-open
  const fy = 4 * CH, faces = [
    ["father", "lantern", { hat: true }, { open: 1, brow: -0.15 }], ["father", "lantern", { hat: true }, { open: 1.2, brow: 0.9, talk: 0.8 }], ["father", "dark", { hat: false }, { open: 1, brow: 0.6, cut: 1 }, { tilt: -12 }],
    ["lukas", "lantern", {}, { open: 0.8 }], ["lukas", "dark", { cold: 0.5 }, { open: 1.25, brow: 1, scream: 1 }], ["lukas", "farm", { cold: 1 }, { open: 0.7, smile: 0.25, dead: 1, glint: 0, pupil: 0.72, lash: 9, lashLen: 2.5, lower: "#ffffff", cheekFern: 1 }],
  ];
  faces.forEach(([who, light, co, e, hd], i) => { s += cell(i * 600, fy, 600, 600, light, () => face(who, light, co, e, i * 600, fy, 600, 600, `F${i}`, hd)); });
  // row 6: mother faces (29 smile beginning, 30 smile gone, 31 shocked), Lukas's fist at 300 px x 3 frost steps (0.15, 0.5, 0.8)
  const my = fy + 600;
  [{ smile: 0.3, brow: 0.4 }, { smile: 0, brow: 0.1 }, { open: 1.2, brow: 1 }].forEach((e, i) => { s += cell(i * 600, my, 600, 600, "farm", () => face("mother", "farm", {}, e, i * 600, my, 600, 600, `M${i}`)); });
  [0.15, 0.5, 0.8].forEach((fr, i) => { const lt = fr < 0.3 ? "lantern" : "dark"; s += cell(1800 + i * 600, my, 600, 600, lt, () => fist(fr, 1800 + i * 600, my, `H${i}`, lt)); });
  // row 7: the mother with the lamp (29 lifted, 30 a step out 15 u lower, 31 held out to the boy, left hand flat over her mouth)
  const ly = my + 600;
  [[[-14, 136, 12], [16, 128, 18], { smile: 0.3, brow: 0.4 }], [[-12, 120, 22], null, { smile: 0, brow: 0.2 }], [[-10, 128, 34], "mouth", { open: 1.2, brow: 1 }]].forEach(([r, l, e], i) => {
    const x0 = i * 1200; s += cell(x0, ly, 1200, 1000 - 50, "farm", () => mother(r, l, e, x0 + 600, ly + 900, `L${i}`));
  });
  return s;
}
function face(who, light, co, e, x0, y0, w, h, id, hd = {}) {
  const ch = EP[who]({ light, ...co }), k = 330 * w / 600, F = EP.SETS[who], at = { x: x0 + w / 2 - 10, y: y0 + h / 2 + (who === "father" && co.hat !== false ? 40 : 20) * w / 600 + (F.headY / F.hh) * k, k, yaw: 30, owner: `${who}${id}` };
  return EP.drawFigure(ch, { ...EP.stand(0.4), head: { yaw: 0, tilt: 0, nod: 0, ...hd }, expr: e }, at);
}
function fist(fr, x0, y0, id, light = "dark") {   // Lukas's right fist, hand 300 px long, forearm raised from the lower edge; the grip placed at the cell centre (two passes)
  const ch = EP.lukas({ light, swing: -10, cold: fr * 0.35 }), ku = 300 / 14.5, at0 = { x: 0, y: 0, k: 22.7 * ku, yaw: 20, owner: `lukas${id}` };
  const pose = { ...EP.stand(0), only: "arms", hands: { R: { at: [-6, 124, 14], pose: "grip", fx: { fist: 1, frost: fr } }, L: { hide: true } }, expr: {} };
  const g = EP.joints(ch, pose, at0).Jp.gripR, at = { ...at0, x: x0 + 300 - g[0], y: y0 + 270 - g[1] };
  return EP.drawFigure(ch, pose, at);
}
function mother(r, l, e, x, y, id) {
  const m = EP.mother({ light: "farm" }), at = { x, y, k: 25.6 * 4.6, yaw: 40, owner: `mother${id}`, on: `mg${id}` };
  const hands = { R: { at: r, pose: "grip", holds: `lamp${id}` } };
  if (l === "mouth") hands.L = { at: [3, 141, 10], pose: "palm", ang: -10, touch: `mother${id}` }; else if (l) hands.L = { at: l, pose: "palm" };
  const p = { ...EP.stand(0.3), expr: e, hands }, lh = EP.lampHeld(m, p, at, { id: `lamp${id}` });
  return gnd(x - 560, y, 1120, `mg${id}`) + lh.glow + EP.drawFigure(m, p, at) + lh.body;
}
function phone() {
  CID = 0;
  return cell(0, 0, 360, 640, "lantern", () => riders({ id: "P", x: 140, y: 380, s: 1.35, lukas: { expr: { open: 1.2, brow: 0.6, look: -0.8 } } }) + gnd(0, 615, 360, "pg") + EP.drawFigure(EP.mother({}), { ...EP.stand(0.3), expr: { smile: 0.2 } }, { x: 300, y: 615, k: 25.6 * 1.35, yaw: 40, owner: "motherP", on: "pg" }));
}
function ride() {   // comparison cells: frame-0 riders (900x900) + father face + Lukas face (450 x 450 each)
  CID = 0;
  return cell(0, 0, 900, 900, "lantern", () => riders({ ...RIDERS[0], id: "R", x: 470, y: 600, s: 3.4 })) +
    cell(900, 0, 900, 900, "lantern", () => face("father", "lantern", { hat: true }, { open: 1.1, brow: 0.5 }, 900, 0, 900, 900, "RF")) ;
}
function gift() {   // FABLE-SOL-FIT 29-33: FC 0.95 (the coldest frame); the boy's bare hand 700 px long (k 32.2), the cloak folds under it, sleeve + mitten, frost sprigs, the flower in the palm (290 px)
  LK.mood(0.95); const bg = LK.mix(LK.M.sky1, LK.M.sky0, 0.35);
  const g = EP.giftHand(500, 905, 700 / 21.7, { cold: 0.85, light: "dark", id: "G", swing: -4 });
  return `<rect width="${W}" height="${H}" fill="${bg}"/>` + g.svg;
}
// ---- MISSING 6 / 3 / 4 proofs
function foldCell(id, t, x, y, s, key) { const m = EP.foldMotion(id, t); if (m.father.hands?.R) m.father.hands.R.touch = `lukas${key}`; /* the grip on the cloak edge is inside the boy's head box: meant */ return riders({ id: key, x, y, s, carry: m.carry, cover: m.cover, gap: m.gap, father: m.father, lukas: m.lukas, at: id === "E19" ? undefined : undefined }); }
function fold() {   // E19 t 0..1.08 and C5 t 0.75..1.67 at 12 fps, 6 per row, each cell labelled
  let s = ""; CID = 0; const CW = 450, CH = 420;
  const cells = [...Array.from({ length: 12 }, (_, i) => ["E19", i / 12]), ...Array.from({ length: 12 }, (_, i) => ["C5", 0.75 + i / 12])];
  cells.forEach(([id, t], i) => { const x0 = (i % 6) * CW, y0 = Math.floor(i / 6) * 840 / 2; s += cell(x0, y0, CW, CH, "lantern", () => foldCell(id, t, x0 + 210, y0 + 290, 2.7, `${id}${i}`) + `<text x="${x0 + 12}" y="${y0 + 28}" font-size="20" fill="#9a94d8" font-family="monospace">${id} ${t.toFixed(2)}</text>`); });
  return s;
}
// ---- ROUND 2: recoil (11), crush (21), dismount (23)
function recoilCell(t, x, y, sc, key) { const m = EP.recoilMotion(t, { open: [0.15, 1.3] }); return riders({ id: key, x, y, s: sc, carry: m.carry, light: "moon", lukas: m.lukas }); }
function crushCell(t, x, y, sc, key) { const m = EP.crushMotion(t); m.father.hands.R.touch = `lukas${key}`; return riders({ id: key, x, y, s: sc, carry: m.carry, light: "dark", cold: 0.8, crush: m.crush, at: m.at, father: m.father, lukas: m.lukas }); }
function dismountCell(t, x0, y0, w, h, sc, key) {   // the horse is a placeholder barrel + the sheet saddle at 156 u; the father lands on the ground line at the cell middle
  const m = EP.dismountMotion(t), gy = y0 + h - 24, x = x0 + w / 2 + 40, id = `dg${key}`, fa = EP.father({ light: "farm", hat: false, wind: 0.2, t: 0.3 }), lu = EP.lukas({ light: "farm", cold: 1, swing: 30, t: 1 });
  const atF = { x, y: gy, k: 27 * sc, yaw: 60, owner: `father${key}`, lukasOwner: `lukas${key}`, on: id }, atL = EP.holdAt(fa, m.father, atF, lu, m.lukas, {});
  const hs = (v) => `<rect x="${f2(x - 78 * sc)}" y="${f2(gy - (156 - v) * sc)}" width="${f2(9 * sc)}" height="${f2(v * sc)}" rx="${f2(3 * sc)}" fill="#1c1840"/>`;
  const horse = `<ellipse cx="${f2(x - 8 * sc)}" cy="${f2(gy - 120 * sc)}" rx="${f2(85 * sc)}" ry="${f2(38 * sc)}" fill="#171233" stroke="#0b0918" stroke-width="2"/>` + hs(85) + hs2(x + 55 * sc, gy, sc) + `<path d="M${f2(x + 60 * sc)},${f2(gy - 135 * sc)} l${f2(30 * sc)},${f2(-45 * sc)} l${f2(16 * sc)},${f2(10 * sc)} l${f2(-12 * sc)},${f2(55 * sc)} Z" fill="#171233" stroke="#0b0918" stroke-width="2"/>`;
  return gnd(x0, gy, w, id) + horse + E.saddle(x - 5 * sc, gy - 156 * sc + 2 * sc, sc, {}) + EP.drawFigure(fa, m.father, atF) + EP.drawFigure(lu, m.lukas, atL);
}
const f2 = (v) => Math.round(v * 100) / 100, hs2 = (xx, gy, sc) => `<rect x="${f2(xx)}" y="${f2(gy - 85 * sc)}" width="${f2(9 * sc)}" height="${f2(85 * sc)}" rx="${f2(3 * sc)}" fill="#1c1840"/>`;
function motionCell(id, t, x0, y0, key) { if (id === "recoil") return recoilCell(t, x0 + 210, y0 + 290, 2.7, key); if (id === "crush") return crushCell(t, x0 + 210, y0 + 290, 2.7, key); if (id === "dismount") return dismountCell(t, x0, y0, 450, 420, 1.5, key); return foldCell(id, t, x0 + 210, y0 + 290, 2.7, key); }
function motion(t) { const sh = TIMELINE.find((x) => t >= x.at && t < x.end) ?? TIMELINE[0]; CID = 0; return cell(0, 0, 450, 420, sh.id === "crush" ? "dark" : sh.id === "dismount" ? "farm" : "lantern", () => motionCell(sh.id, t - sh.at, 0, 0, sh.id)); }
function strips4() {   // row 1 recoil t 0..0.42 (12 fps), row 2 crush t 0..0.5 (0.1 steps), rows 3-5 dismount t 0..1.42 (12 fps)
  let s = ""; CID = 0; const CW = 450, CH = 420, put = (i, id, t, light) => { const x0 = (i % 6) * CW, y0 = Math.floor(i / 6) * CH; s += cell(x0, y0, CW, CH, light, () => motionCell(id, t, x0, y0, `${id}${i}`) + `<text x="${x0 + 12}" y="${y0 + 28}" font-size="20" fill="#9a94d8" font-family="monospace">${id} ${t.toFixed(2)}</text>`); };
  for (let i = 0; i < 6; i++) put(i, "recoil", i / 12, "moon");
  for (let i = 0; i < 6; i++) put(6 + i, "crush", i * 0.1, "dark");
  for (let i = 0; i < 18; i++) put(12 + i, "dismount", i / 12, "farm");
  return s;
}
function cover() {   // the cloak over the hood: cover 0 / 0.48 / 1 (gap 0), 1 with gap 0.5, 1 with gap 1 (the peek), 0.7 with gap 1
  let s = ""; CID = 0; const CW = 600, CH = 700;
  [[0, 0], [0.48, 0], [1, 0], [1, 0.5], [1, 1], [0.7, 1]].forEach(([cv, gp], i) => { const x0 = (i % 3) * CW, y0 = Math.floor(i / 3) * CH; s += cell(x0, y0, CW, CH, "lantern", () => riders({ id: `CV${i}`, x: x0 + 300, y: y0 + 470, s: 4.4, cover: cv, gap: gp, father: { expr: { open: 1 } }, lukas: { expr: { open: 1.1, brow: 0.5 } } }) + `<text x="${x0 + 12}" y="${y0 + 28}" font-size="22" fill="#9a94d8" font-family="monospace">cover ${cv} gap ${gp}</text>`); });
  return s;
}
function giftclose() {   // giftHand close 0 .33 .66 1 (out 1) and out 0 .25 .5 .75 (close 0), k 12
  let s = ""; CID = 0; LK.mood(0.95); const CW = 520, CH = 520;
  [[0, 1], [0.33, 1], [0.66, 1], [1, 1], [0, 0], [0, 0.25], [0, 0.5], [0, 0.75]].forEach(([cl, ou], i) => { const x0 = (i % 4) * CW, y0 = Math.floor(i / 4) * CH; s += cell(x0, y0, CW, CH, "dark", () => `<rect x="${x0}" y="${y0}" width="${CW}" height="${CH}" fill="${LK.mix(LK.M.sky1, LK.M.sky0, 0.35)}"/>` + EP.giftHand(x0 + 260, y0 + 300, 12, { cold: 0.85, light: "dark", id: `C${i}`, swing: -4, close: cl, out: ou }).svg + `<text x="${x0 + 12}" y="${y0 + 28}" font-size="22" fill="#9a94d8" font-family="monospace">close ${cl} out ${ou}</text>`); });
  return s;
}
const SHEETS = { turn, poses, phone, ride, gift, fold, motion, cover, giftclose, strips4 };
export function draw(t) { EP.resetIds(); CID = 0; const b = SHEETS[SHEET](t); LK.mood(0.1); return svg(b); }
