// Erlking: design sheets for the three people (father, Lukas, mother) on the character kit. Prefix EP (tools/svg2d/lib/legend-erlking-people.mjs).
// Pick the sheet with SHEET = turn | poses | phone; one still per render:
//   SHEET=turn node tools/svg2d/render.mjs storyboards/series/legend/erlking/ep-sheets.mjs out/ep.mp4 --stills 0.5 --dir out/ep
// Background #2a2466, no lettering. Checks: node tools/svg2d/armcheck.mjs <this file> --lib tools/svg2d/lib/kit/body.mjs  (and handcheck.mjs).
import * as EP from "../../../../tools/svg2d/lib/legend-erlking-people.mjs";
import { surface } from "../../../../tools/svg2d/lib/contacts.mjs";
const SHEET = process.env.SHEET || "turn";
const SIZES = { turn: [2400, 1900], poses: [3000, 2200], phone: [360, 640] };
export const [W, H] = SIZES[SHEET];
export const FPS = 30, DUR = 1;
export const TIMELINE = [{ id: SHEET, at: 0, end: 1, cut: "time" }];
export const probe = () => ({ faces: [], captions: [] });
const BG = "#2a2466", CELL = "#322b78", LINE = "#4a428f";
const cell = (x, y, w, h, inner, id) => `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" fill="${CELL}"/><clipPath id="cl${id}"><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}"/></clipPath><g clip-path="url(#cl${id})">${inner}</g>`;
const gnd = (x, y, w) => `<path d="M${x + 20},${y} H${x + w - 20}" stroke="${LINE}" stroke-width="2"/>`;
const svg = (b) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${BG}"/>${b}</svg>`;
const U = EP.SETS, UHH = { father: 27, lukas: 22.7, mother: 25.6 };
const stood = (ch, who, at, o = {}) => EP.drawFigure(ch, EP.stand(0, { blinks: [] }, ch.prop), { ...at, owner: who });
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

// ---- poses
const rider = (o) => {
  const k = 27 * (o.s ?? 2.2), atF = { x: o.x, y: o.y, k, yaw: o.yaw ?? 70, owner: "father" }, fa = EP.father({ hat: o.hat !== false, light: o.light ?? "lantern", wind: o.wind ?? 1, t: 0.2 }), lu = EP.lukas({ light: o.light ?? "lantern", wrap: o.carry ?? "A", cold: o.cold ?? 0, frost: o.frost ?? 0, swing: o.swing ?? -14, t: 1 });
  const atL = EP.rideAt(atF, o.carry ?? "A");
  const fp = EP.ride("father", { lean: o.lean, carry: o.carry, head: o.fhead, expr: o.fexpr, talk: o.ftalk, hands: o.fhands, bounce: 0 });
  const lp = EP.ride("lukas", { carry: o.carry, lean: o.llean, head: o.lhead ?? { yaw: -70, tilt: 0, nod: 0 }, expr: o.lexpr, hands: { R: { fx: o.fist ? { fist: 1, frost: o.frost ?? 0 } : undefined, pose: o.fist ? "grip" : "open" }, ...(o.lhands ?? {}) } });
  return EP.saddleLine(o.x, o.y, k / 27) + EP.drawFigure(fa, fp, atF) + EP.drawFigure(lu, lp, atL);
};
function poses() {
  let s = "", id = 0;
  const row1 = [
    { x: 250, y: 560, yaw: 70, fexpr: { open: 1, brow: 0.1 }, lexpr: { open: 1.2, brow: 0.6 }, lean: 18 },   // 1: eyes on the road, Lukas chin on the shoulder, looking back
    { x: 250, y: 560, yaw: 70, fhead: { yaw: -60, tilt: 0, nod: 0 }, fexpr: { open: 1, brow: 0.2 }, lexpr: { open: 1.25, brow: 1 }, fist: 1 },   // 5 / 11
    { x: 250, y: 560, yaw: 60, carry: "B", lean: 4, fhead: { yaw: 0, tilt: 0, nod: 25 }, fexpr: { open: 0.8, smile: 0.6 }, lexpr: { open: 0.6, smile: 0.4 }, wind: 0.2, fist: 1 },   // 13 cradle, fist on the chest
    { x: 250, y: 560, yaw: 70, hat: false, fexpr: { open: 1.2, brow: -0.6 }, ftalk: 0.8, lexpr: { open: 0.5, cold: 0.5 }, cold: 0.5, lean: 22, fist: 1, frost: 0.5 },   // 26-27 hatless, shouting
    { x: 250, y: 560, yaw: 70, fexpr: { open: 1.2, brow: 1 }, lexpr: { open: 1.25, scream: 1, brow: 1 }, lean: 20, fist: 1, frost: 0.5 },   // 24
  ];
  row1.forEach((o, i) => { s += cell(i * 600, 0, 600, 700, gnd(i * 600, 640, 600) + rider({ ...o, x: i * 600 + 280, y: 400, s: 2.4 }), id++); });
  // faces at 450 px (head height)
  const faces = [
    ["father", EP.father({ hat: true }), { open: 1 }], ["father", EP.father({ hat: true }), { open: 1.2, brow: -0.6, talk: 0.8 }], ["father", EP.father({ hat: false, light: "farm" }), { open: 1.1, brow: 1, smile: -0.6, tear: 1 }],
    ["lukas", EP.lukas({}), { open: 0.8 }], ["lukas", EP.lukas({}), { open: 1.2, brow: 1, scream: 1 }], ["lukas", EP.lukas({ light: "farm", cold: 1 }), { open: 0.05, cold: 1 }],
  ];
  faces.forEach(([who, ch, e], i) => {
    const c = i % 6, x0 = c * 500, y0 = 700, k = 380;
    s += cell(x0, y0, 500, 560, EP.drawFigure({ ...ch, prop: { ...ch.prop } }, { ...EP.stand(0, { blinks: [] }, ch.prop), expr: e, talk: e.talk ?? 0, hands: {} }, { x: x0 + 250, y: y0 + 280 + k * (ch.prop.H - 0.5), k, yaw: 40, owner: who + "f" + i }), id++);
  });
  const mf = [{ smile: 0.3, brow: 0.4 }, { open: 1.2, brow: 1 }, { smile: 0 }];
  s += mf.map((e, i) => { const m = EP.mother({}), x0 = i * 500, y0 = 1260, k = 360; return cell(x0, y0, 500, 480, EP.drawFigure(m, { ...EP.stand(0, { blinks: [] }, m.prop), expr: e, hands: {} }, { x: x0 + 250, y: y0 + 240 + k * (m.prop.H - 0.5), k, yaw: 40, owner: "mf" + i }), id++); }).join("");
  // hands at 300 px: Lukas's fist at its 4 frost steps
  [0, 0.15, 0.5, 0.8].forEach((fr, i) => {
    const ch = EP.lukas({ light: "lantern", swing: -10 }), x0 = 1500 + i * 375, y0 = 1260, k = 545, at0 = { x: 0, y: 0, k, yaw: 0, owner: "hand" + i };
    const pose = { ...EP.stand(0, { blinks: [] }, ch.prop), hands: { R: { at: [-0.7, 4.0, 0.2], pose: "grip", fx: { fist: 1, frost: fr } } } };
    const J = EP.joints(ch, pose, at0).Jp.wristR, at = { ...at0, x: x0 + 190 - J[0], y: y0 + 370 - J[1] };
    s += cell(x0, y0, 375, 480, EP.drawFigure(ch, pose, at), id++);
  });
  // mother 29 lamp, father grip (11)
  { const m = EP.mother({}), k = 25.6 * 2.6, at = { x: 2800, y: 1200, k, yaw: 40, owner: "mother" }, p = { ...EP.stand(0, { blinks: [] }, m.prop), expr: { smile: 0.3, brow: 0.4 }, hands: { R: { at: [-0.9, 5.0, 0.4], pose: "hold" }, L: { at: [0.9, 4.6, -0.2], pose: "palm" } } };
    s += cell(2400, 700, 600, 1500, EP.drawFigure(m, p, { ...at, y: 2100 }) + EP.lamp(2800 - 0.9 * k * 0.55 * 0 + 0.0, 1100, k / 25.6, {}), id++); }
  return s;
}
function phone() {
  const k = 27 * 1.35, atF = { x: 150, y: 400, k, yaw: 70, owner: "father" };
  return rider({ x: 150, y: 400, s: 1.35, lexpr: { open: 1.2 } }) + (() => { const m = EP.mother({}), p = EP.stand(0, { blinks: [] }, m.prop); return EP.drawFigure(m, p, { x: 290, y: 600, k: 25.6 * 1.35, yaw: 40, owner: "mother" }); })() + `<path d="M0,600 H360" stroke="${LINE}" stroke-width="2"/>`;
}
const SHEETS = { turn, poses, phone };
export function draw(t) { EP.resetIds(); surface("ground", [0, 600], [W, 600]); return svg(SHEETS[SHEET](t)); }
