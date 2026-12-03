// Erlking: design sheets for the three people (father, Lukas, mother) on the character kit. Prefix EP (tools/svg2d/lib/legend-erlking-people.mjs).
// Pick the sheet with SHEET = turn | poses | phone; one still per render:
//   SHEET=turn node tools/svg2d/render.mjs storyboards/series/legend/erlking/ep-sheets.mjs out/ep.mp4 --stills 0.5 --dir out/ep
// Background #2a2466, no lettering. Checks: node tools/svg2d/armcheck.mjs <this file> --lib tools/svg2d/lib/kit/body.mjs  (and handcheck.mjs).
import * as EP from "../../../../tools/svg2d/lib/legend-erlking-people.mjs";
import { surface } from "../../../../tools/svg2d/lib/contacts.mjs";
const SHEET = process.env.SHEET || "turn";
const SIZES = { turn: [2400, 1900], poses: [3600, 3900], phone: [360, 640] };
export const [W, H] = SIZES[SHEET];
export const FPS = 30, DUR = 1;
export const TIMELINE = [{ id: SHEET, at: 0, end: 1, cut: "time" }];
export const probe = () => ({ faces: [], captions: [] });
const BG = "#2a2466", CELL = "#322b78", LINE = "#4a428f";
const cell = (x, y, w, h, inner, id) => `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" fill="${CELL}"/><clipPath id="cl${id}"><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}"/></clipPath><g clip-path="url(#cl${id})">${inner}</g>`;
const gnd = (x, y, w) => `<path d="M${x + 20},${y} H${x + w - 20}" stroke="${LINE}" stroke-width="2"/>`;
const svg = (b) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${BG}"/>${b}</svg>`;
const U = EP.SETS, UHH = { father: 27, lukas: 22.7, mother: 25.6 };
const ex = (o) => ({ expr: o });

// ---- turnaround: father, Lukas, mother x front, true 3/4, side, back (standing model sheet; Lukas never stands in the film)
function turn() {
  let s = "", id = 0;
  const cast = [["father", EP.father({ hat: true, light: "lantern" }), { open: 1, smile: 0.1 }], ["lukas", EP.lukas({ light: "lantern", swing: 0 }), { open: 0.8, sweat: 1 }], ["mother", EP.mother({ light: "farm" }), { smile: 0.2 }]];
  cast.forEach(([who, ch, e], r) => [0, 45, 90, 180].forEach((yaw, j) => {
    const x0 = j * 600, y0 = r * 620, k = UHH[who] * 3.0, pose = { ...EP.stand(0, { blinks: [] }, ch.prop), expr: e };
    s += cell(x0, y0, 600, 620, gnd(x0, y0 + 570, 600) + EP.drawFigure(ch, pose, { x: x0 + 300, y: y0 + 570, k, yaw, owner: who }), id++);
  }));
  return s;
}

// ---- poses (v2): 6 mounted poses (one cell each, rider ~650 px tall), 6 father/Lukas faces at 450 px head height, mother faces, Lukas's fist at 300 px x 4 frost steps, mother + lamp x 3
const rider = (o) => {
  const k = 27 * (o.s ?? 2.2), atF = { x: o.x, y: o.y, k, yaw: o.yaw ?? 70, owner: "father" }, fa = EP.father({ hat: o.hat !== false, light: o.light ?? "lantern", wind: o.wind ?? 1, t: 0.2 }), lu = EP.lukas({ light: o.light ?? "lantern", wrap: o.carry ?? "A", cold: o.cold ?? 0, frost: o.frost ?? 0, swing: o.swing ?? -14, t: 1 });
  const atL = EP.rideAt(atF, o.carry ?? "A");
  const fp = EP.ride("father", { lean: o.lean, carry: o.carry, head: o.fhead, expr: o.fexpr, talk: o.ftalk, hands: o.fhands, bounce: 0 });
  const lp = EP.ride("lukas", { carry: o.carry, lean: o.llean, head: o.lhead ?? { yaw: -70, tilt: 0, nod: 0 }, expr: o.lexpr, hands: { R: { fx: o.fist ? { fist: 1, frost: o.frost ?? 0 } : undefined, pose: o.fist ? "grip" : "open" }, ...(o.lhands ?? {}) } });
  return EP.saddleLine(o.x, o.y, k / 27) + EP.drawFigure(fa, fp, atF) + EP.drawFigure(lu, lp, atL);
};
const RIDERS = [
  { yaw: 70, fexpr: { open: 1, brow: 0.1 }, lexpr: { open: 1.2, brow: 0.6 }, lean: 18, lhands: { R: { at: [-0.5, 1.1 + 0.31, 0.3], pose: "open" } } },   // shot 1: eyes on the road, Lukas chin on the shoulder looking back
  { yaw: 88, fhead: { yaw: -70, tilt: 0, nod: 0 }, fexpr: { open: 1, brow: 0.2 }, lexpr: { open: 1.25, brow: 1 }, fist: 1, lean: 4, fhands: { R: { pose: "grip" } }, lhands: { R: { at: [-0.5, 0.95 + 0.31, 0.6] } } },   // 5 / 11: head turned 70 deg back, right hand tucking the wrist, the fist on his chest
  { yaw: 58, carry: "B", lean: 4, fhead: { yaw: 0, tilt: 0, nod: 25 }, fexpr: { open: 0.8, smile: 0.6 }, lexpr: { open: 0.6, smile: 0.4 }, wind: 0.2, fist: 1 },   // 13: cradle, fist on the chest
  { yaw: 52, hat: false, fexpr: { open: 1.2, brow: -0.6 }, ftalk: 0.8, lexpr: { open: 0.5, cold: 0.5 }, cold: 0.5, lean: 32, fist: 1, frost: 0.5, fhands: { R: { at: [-0.7, 1.3, 1.2] } } },   // 26-27: hatless, shouting, leaning in
  { yaw: 78, fexpr: { open: 1.2, brow: 1 }, lexpr: { open: 1.25, scream: 1, brow: 1 }, lean: 2, llean: -26, fist: 1, frost: 0.5, lhead: { yaw: -35, tilt: 0, nod: 0 }, lhands: { R: { at: [-0.4, 1.3 + 0.31, 1.0] } } },   // 24: the scream, pulling away, fist out
  { yaw: 70, light: "dark", lean: 30, fhead: { yaw: 40, tilt: 0, nod: 12 }, fexpr: { open: 1, brow: 0.3 }, lexpr: { open: 0.6 }, fist: 1, frost: 0.3, wind: 0.6, fhands: { R: { at: [-0.7, 1.3, 1.2] } } },   // 21: ducks, a glance at the dead lantern
];
function poses() {
  let s = "", id = 0;
  RIDERS.forEach((o, i) => { const x0 = (i % 3) * 1200, y0 = Math.floor(i / 3) * 900; s += cell(x0, y0, 1200, 900, rider({ ...o, x: x0 + 600, y: y0 + 520, s: 4.2 }), id++); });
  // faces at 450 px head height, head centred in the cell
  const faces = [
    ["father", EP.father({ hat: true }), { open: 1 }], ["father", EP.father({ hat: true }), { open: 1.2, brow: -0.6, talk: 0.8 }], ["father", EP.father({ hat: false, light: "farm" }), { open: 1.1, brow: 1, smile: -0.6, tear: 1 }],
    ["lukas", EP.lukas({}), { open: 0.8 }], ["lukas", EP.lukas({}), { open: 1.2, brow: 1, scream: 1 }], ["lukas", EP.lukas({ light: "farm", cold: 1 }), { open: 0.05, cold: 1 }],
  ];
  const face = (who, ch, e, x0, y0, w, h, i, yaw = 40) => { const k = 450, ay = y0 + h / 2 + k * ch.prop.head, dx = who === "father" ? -26 : 0; return cell(x0, y0, w, h, EP.drawFigure(ch, { ...EP.stand(0, { blinks: [] }, ch.prop), expr: e, talk: e.talk ?? 0, hands: {} }, { x: x0 + w / 2 + dx, y: ay, k, yaw, owner: who + "f" + i }), 100 + i + y0); };
  faces.forEach(([who, ch, e], i) => { s += face(who, ch, e, i * 600, 1800, 600, 600, i); });
  [{ smile: 0.3, brow: 0.4 }, { open: 1.2, brow: 1 }, { smile: 0 }].forEach((e, i) => { s += face("mother", EP.mother({}), e, i * 600, 2400, 600, 600, 10 + i); });
  // Lukas's fist at 300 px (hand length), 4 frost steps side by side; forearm raised, fingers up, the wrist fixed in the cell
  [0, 0.15, 0.5, 0.8].forEach((fr, i) => {
    const ch = EP.lukas({ light: "lantern", swing: -10 }), x0 = 1800 + i * 450, y0 = 2400, k = 560, at0 = { x: 0, y: 0, k, yaw: 0, owner: "hand" + i };
    const pose = { ...EP.stand(0, { blinks: [] }, ch.prop), hands: { R: { at: [-0.9, 3.7, 0.5], elbow: [-0.9, 2.2, 0.2], ang: 0, pose: "grip", fx: { fist: 1, frost: fr } } } };
    const J = EP.joints(ch, pose, at0).Jp.wristR, at = { ...at0, x: 225 + x0 - J[0], y: y0 + 400 - J[1] };
    s += cell(x0, y0, 450, 600, EP.drawFigure(ch, pose, at), 200 + i);
  });
  // the mother with the lamp (29 lifted, 30 a step out and 15 u lower, 31 held out to the boy's face), ring in the R grip (heldProp)
  [[{ R: [-0.95, 4.6, 0.9], L: [1.1, 4.7, 0.2], pose: "palm" }, { smile: 0.3, brow: 0.4 }], [{ R: [-0.95, 4.0, 1.0], L: null }, { smile: 0, brow: 0 }], [{ R: [-0.7, 4.3, 1.4], L: [0.3, 5.55, 0.5], pose: "palm" }, { open: 1.2, brow: 1 }]].forEach(([a, e], i) => {
    const m = EP.mother({}), x0 = i * 1200, y0 = 3000, k = 120, at = { x: x0 + 600, y: y0 + 840, k, yaw: 40, owner: "mother" + i };
    const hands = { R: { at: a.R, elbow: [-1.3, a.R[1] - 1.0, 0.1], pose: "grip" } }; if (a.L) hands.L = { at: a.L, pose: a.pose ?? "palm" };
    const p = { ...EP.stand(0, { blinks: [] }, m.prop), expr: e, hands }, lh = EP.lampHeld(m, p, at, { k: k / 25.6, id: "lamp" + i });
    s += cell(x0, y0, 1200, 900, lh.glow + EP.drawFigure(m, p, at) + lh.body, 300 + i);
  });
  return s;
}
function phone() {
  const k = 27 * 1.35, atF = { x: 150, y: 400, k, yaw: 70, owner: "father" };
  return rider({ x: 150, y: 400, s: 1.35, lexpr: { open: 1.2 } }) + (() => { const m = EP.mother({}), p = EP.stand(0, { blinks: [] }, m.prop); return EP.drawFigure(m, p, { x: 290, y: 600, k: 25.6 * 1.35, yaw: 40, owner: "mother" }); })() + `<path d="M0,600 H360" stroke="${LINE}" stroke-width="2"/>`;
}
const SHEETS = { turn, poses, phone };
export function draw(t) { EP.resetIds(); surface("ground", [0, 600], [W, 600]); return svg(SHEETS[SHEET](t)); }
