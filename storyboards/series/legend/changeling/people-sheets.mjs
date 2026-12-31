// The Changeling: PEOPLE sheets (T3, the Erlking rig ported the Adze way). SHEET=turn | poses | phone (default: by t, 0-1 turn, 1-2 poses, 2-3 phone). One still per render:
//   SHEET=poses node tools/svg2d/render.mjs storyboards/series/legend/changeling/people-sheets.mjs /tmp/x.mp4 --stills 1.5 --dir out/legend-changeling/sheets   (then rename the png to people-<sheet>.png)
// SHEET=step: the I10 frame at full size (1080 x 1920): flat dawn ground, the real baby on its pillow, the mother's hand down from the top edge (the fix-10 numbers, the same calls the combined sheet makes).
// SHEET=heat (M9): the scissors cooling in her hand, heat 30, tl 0 | 0.5 | 1 | 1.5 (4 cells of 360 x 640, close, light IR).
// SHEET=babydog (T5): the real baby + the farm dog, 3 x 2 cells of 640 x 720 (sleeping in the bonnet by the fire | bare + reaching at dawn beside a crop of Sol ref 5 | humming in the moon | dog lie | cower | growl).
// Cells 360 x 640 px, 3.35 px per u (tall / wide poses smaller). Grade + grain on, mid-indigo ground (LK.M.wall). No lettering. Light NF unless the pose needs IR / DS / WW.
import fs from "node:fs";
import * as LK from "../../../../tools/svg2d/lib/legend-changeling-look.mjs";
import * as CP from "../../../../tools/svg2d/lib/legend-changeling-people.mjs";
const SHEET = process.env.SHEET || null;
const SIZES = { turn: [1800, 1280], poses: [1800, 3200], phone: [1080, 640], babydog: [1920, 1440], step: [1080, 1920], heat: [1440, 640] };
const pick = (t) => SHEET ?? (t < 1 ? "turn" : t < 2 ? "poses" : "phone");
export const [W, H] = SIZES[SHEET ?? "poses"];
export const FPS = 30, DUR = 3;
export const TIMELINE = [{ id: "turn", at: 0, end: 1 }, { id: "poses", at: 1, end: 2 }, { id: "phone", at: 2, end: 3 }];
const K = 3.35, GY = 580, CW = 360, CH = 640, T0 = 0.9;
// Every figure is placed in PAGE coordinates (OFF = the cell's corner) and drawn in a group that undoes the cell's translate, so armcheck / handcheck read each cell's own arms and heads (cells no longer pile up at the same logged px).
let OFF = [0, 0];
const place = (at) => ({ ...at, x: (at.x ?? 180) + OFF[0], y: (at.y ?? GY) + OFF[1] }), un = (svg) => `<g transform="translate(${-OFF[0]},${-OFF[1]})">${svg}</g>`;
const cell = (i, cols, light, body) => {
  const x0 = (i % cols) * CW, y0 = Math.floor(i / cols) * CH; OFF = [x0, y0]; LK.mood(LK.STATE[light] ?? 0);
  const bg = `<rect width="${CW}" height="${CH}" fill="${LK.M.wall}"/><path d="M0,${GY - 6} Q180,${GY - 14} 360,${GY - 4} L360,${CH} L0,${CH} Z" fill="${LK.M.floor}"/><path d="M0,${GY - 6} Q180,${GY - 14} 360,${GY - 4}" stroke="${LK.M.floorS}" stroke-width="2" fill="none"/>`;
  const id = `cc${i}`;
  return `<clipPath id="${id}"><rect x="${x0}" y="${y0}" width="${CW}" height="${CH}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${x0},${y0})">${bg}${body()}</g></g>`;
};
const F = { mother: CP.mother, wise: CP.wise };
const wrap = (svg) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${LK.defs()}</defs>${svg}${LK.grade()}${LK.vignette()}${LK.grain(5)}</svg>`;
const HEADC = { mother: 151.2, wise: 132 };
const draw1 = (who, light, name, o = {}, at = {}, co = {}) => { const ch = F[who]({ light, ...co }), p = CP.pose(who, name, T0, o); return un(CP.drawFigure(ch, p, place({ x: 180, y: GY, u: K, owner: `${who}-${name}`, ...at }))); };
const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${LK.INK}" stroke-width="3"/>`;

function turn() {
  let s = ""; const views = [0, 38, 90, 180];
  ["mother", "wise"].forEach((who, r) => {
    views.forEach((yaw, j) => { s += cell(r * 5 + j, 5, "NF", () => draw1(who, "NF", "stand", {}, { yaw, owner: who })); });
    s += cell(r * 5 + 4, 5, "NF", () => draw1(who, "NF", "stand", {}, { yaw: 28, u: 9, y: 330 + HEADC[who] * 9, owner: who }));
  });
  return s;
}
const POSE_CELLS = [];
export const poseBody = (i) => { OFF = [0, 0]; CP.resetIds(); if (!POSE_CELLS.length) poseCells(); const [light, fn] = POSE_CELLS[i]; LK.mood(LK.STATE[light] ?? 0); return fn(); };
function poses() { if (!POSE_CELLS.length) poseCells(); return POSE_CELLS.map(([light, fn], i) => cell(i, 5, light, fn)).join(""); }
function poseCells() {
  const L = (light, fn) => { POSE_CELLS.push([light, fn]); };
  const withProp = (who, light, name, o, at, co) => { const a = place({ x: 180, y: GY, u: K, owner: `${who}-${name}`, ...at }), ch = F[who]({ light, ...co }), p = CP.pose(who, name, T0, o); return un(CP.drawFigure(ch, p, a) + CP.held(ch, p, a)); };
  const M = () => LK.M, floorLine = (y, c) => `<path d="M0,${y} H360" stroke="${c}" stroke-width="3"/>`;
  L("NF", () => draw1("mother", "NF", "stand"));
  L("NF", () => rect(190, GY - 46 * 2.6, 70, 46 * 2.6, M().wood) + rect(100, GY - 46 * 2.6 - 6, 120, 8, M().wood) + withProp("mother", "NF", "sit_mend", {}, { u: 2.6, x: 150 }));
  L("NF", () => withProp("mother", "NF", "reach_up", {}, { u: 2.8 }));
  L("NF", () => rect(190, GY - 46 * 2.6, 70, 46 * 2.6, M().wood) + draw1("mother", "NF", "doze", {}, { u: 2.6, x: 150 }));
  L("NF", () => draw1("mother", "NF", "run", { k: 0.2 }, { u: 2.8, y: GY - 6 }));
  L("NF", () => draw1("mother", "NF", "lean_cradle", {}, { u: 2.8, x: 140 }));
  L("NF", () => draw1("mother", "NF", "hang_scissors", {}, { u: 2.8 }));
  L("MK", () => rect(210, GY - 100 * 2.8, 140, 16, M().sill) + draw1("mother", "MK", "window_look", {}, { u: 2.8 }));
  L("NF", () => rect(20, GY - 40 * 2.6, 320, 40 * 2.6, M().wood) + draw1("mother", "NF", "bed_sit_up", {}, { u: 2.6, x: 130 }) + rect(100, GY - 40 * 2.6 + 70, 240, 40 * 2.6 - 70, M().pad));
  L("MK", () => draw1("mother", "MK", "creep", {}, { u: 2.8, x: 140 }) + rect(250, GY - 120 * 2.8, 10, 120 * 2.8, M().door));
  L("NF", () => rect(40, GY - 90 * 2.8, 280, 8, M().wood) + draw1("mother", "NF", "crack_egg", {}, { u: 2.8, x: 150 }));
  L("NF", () => rect(230, GY - 20 * 2.8, 110, 20 * 2.8, M().hearthS) + draw1("mother", "NF", "lay_in_coals", {}, { u: 2.8, x: 140 }));
  L("IR", () => rect(110, GY - 40 * 2.8, 190, 40 * 2.8, M().hearth) + withProp("mother", "IR", "seated_hob", { seat: 40 }, { u: 2.8, x: 215 }));   // the hob: 40 u high; pose option seat = its height
  L("IR", () => withProp("mother", "IR", "lunge", {}, { u: 2.8, x: 220 }));
  L("IR", () => withProp("mother", "IR", "stand_shaking", {}, { u: 2.8, x: 220 }));
  L("NF", () => rect(250, GY - 120 * 2.8, 14, 120 * 2.8, M().door) + draw1("mother", "NF", "open_door", {}, { u: 2.8, x: 150 }));
  L("DS", () => `<g transform="scale(0.3333)">${CP.handDown({ light: "DS" })}</g>`);   // the I10 sleeve + hand at 1/3 of the frame (px numbers of Fable fix 10)
  L("NF", () => { const a = place({ x: 180, y: GY, u: K, owner: "mother-tie_thread" }), ch = F.mother({ light: "NF" }), p = CP.pose("mother", "tie_thread", T0, {}), J = CP.joints(ch, p, a).Jp; return un(CP.drawFigure(ch, p, a) + `<path d="M${J.gripL} Q${(J.gripL[0] + J.gripR[0]) / 2},${J.gripL[1] + 16} ${J.gripR}" stroke="${M().thread}" stroke-width="2" fill="none"/>`); });
  L("WW", () => draw1("wise", "WW", "stand", {}, { u: 3.6 }));
  L("WW", () => { const a = { x: 180, y: GY, u: 3.4, owner: "wise-lean_halfdoor" }, ey = CP.doorEdgeY(a); return rect(10, ey, 340, 640 - ey, M().door) + `<path d="M10,${ey} H350" stroke="${M().doorS}" stroke-width="4"/>` + `<clipPath id="ldc"><rect x="0" y="0" width="360" height="${ey + 12}"/></clipPath><g clip-path="url(#ldc)">${draw1("wise", "WW", "lean_halfdoor", {}, a)}</g>`; });   // the door behind, the body clipped just under the edge: the forearms lie ON it
  L("WW", () => { const a = { x: 130, y: GY, u: 3.4, owner: "wise-tap_egg" }; return draw1("wise", "WW", "tap_egg", {}, a) + rect(180, GY - 66 * 3.4, 150, 8, M().wood) + `<ellipse cx="${130 + 8 * 3.4 + 18}" cy="${GY - 76 * 3.4 + 10}" rx="9" ry="12" fill="${M().apron}" stroke="${LK.INK}" stroke-width="2"/>`; });
  L("NF", () => draw1("mother", "NF", "stand_shaking", { tremble: 0 }, { yaw: 28, u: 3.3 }));
  L("NF", () => { const u = 1.9, yM = GY - 28 * u; return rect(8, GY - 40 * u, 344, 40 * u, M().wood) + rect(20, yM - 20 * u, 70, 14 * u, M().apron) + draw1("mother", "NF", "bed_lie", {}, { u, x: 165, y: yM }) + rect(190, yM - 30 * u, 162, 30 * u + (GY - yM) - 4, M().pad); });   // bed_lie: box bed 40 u, mattress 28 u, the bolster at the head end, the quilt over the legs (no feet)
}
function phone() {
  let s = ""; [["mother", "NF", 30], ["mother", "IR", -30], ["wise", "WW", 30]].forEach(([who, light, yaw], j) => { s += cell(j, 3, light, () => draw1(who, light, "stand", {}, { yaw, owner: who, u: who === "wise" ? 3.7 : K })); });
  return s;
}
function heat() {
  return [0, 0.5, 1, 1.5].map((tl, i) => cell(i, 4, "IR", () => { const a = place({ x: 345, y: 835, u: 4.2, owner: "mother-heat" }), ch = F.mother({ light: "IR" }), p = CP.pose("mother", "stand_shaking", T0, { tremble: 0 }); return un(CP.drawFigure(ch, p, a) + CP.held(ch, p, a, { heat: 30, tl })); })).join("");
}
function babydog() {
  const CWb = 640, CHb = 720, cellB = (i, light, body) => { const x0 = (i % 3) * CWb, y0 = Math.floor(i / 3) * CHb; LK.mood(LK.STATE[light] ?? 0); const id = `cb${i}`;
    return `<clipPath id="${id}"><rect x="${x0}" y="${y0}" width="${CWb}" height="${CHb}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${x0},${y0})"><rect width="${CWb}" height="${CHb}" fill="${LK.M.wall}"/><path d="M0,${CHb - 110} Q320,${CHb - 122} 640,${CHb - 108} L640,${CHb} L0,${CHb} Z" fill="${LK.M.floor}"/>${body()}</g></g>`; };
  const ref = fs.readFileSync(new URL("./ref/changeling-5-step.jpg", import.meta.url)).toString("base64");
  const refCrop = () => `<svg x="20" y="20" width="600" height="293" viewBox="0 900 941 460" preserveAspectRatio="xMidYMid slice"><image href="data:image/jpeg;base64,${ref}" width="941" height="1672"/></svg><rect x="20" y="20" width="600" height="293" fill="none" stroke="${LK.INK}" stroke-width="3"/>`;
  let s = "";
  s += cellB(0, "NF", () => CP.baby({ x: 320, y: 220, k: 1.35, bonnet: true, eyes: "closed", light: "fire", t: 0.8 }));
  s += cellB(1, "DS", () => refCrop() + CP.baby({ x: 190, y: 480, k: 1.25, rot: -90, wrap: "loose", reach: 1, eyes: "open", look: [0.4, -0.8], light: "dawn", t: 0.8 }) );
  s += cellB(2, "MK", () => CP.baby({ x: 320, y: 220, k: 1.45, wrap: "loose", fingerTap: true, hum: 1, eyes: "closed", light: "moon", t: 0.35 }));
  s += cellB(3, "NF", () => CP.dog({ x: 330, y: CHb - 220, k: 4.6, pose: "lie", light: "fire", t: 0.8 }));
  s += cellB(4, "MK", () => CP.dog({ x: 330, y: CHb - 220, k: 4.6, pose: "cower", light: "moon", t: 0.8 }));
  s += cellB(5, "MK", () => CP.dog({ x: 235, y: CHb - 220, k: 4.2, pose: "growl", light: "moon", t: 0.8 }));
  return s;
}
function step() {
  LK.mood(LK.STATE.DS ?? -0.6);
  const bg = `<rect width="1080" height="1920" fill="${LK.M.skyDawn0}"/><rect y="1000" width="1080" height="920" fill="${LK.M.stoneTread ?? LK.M.floor}"/>`;
  return bg + CP.pillow({ x0: 18, y0: 1290, x1: 285, y1: 1490 }) + CP.baby({ x: 262, y: 1252, k: 3.3, rot: -90, headRot: 42, wrap: "loose", reach: 1, reachTo: [526, 1098], armW: 1.25, handS: 1.05, collar: false, bw: 0.67, bl: 0.67, bx: -30, stripeY: 141, armS: [-6, 52], faceTurn: [1, -0.9], eyes: "open", look: [0.9, -1], bonnet: false, light: "dawn", t: 0.8 })
    + CP.handDown({ light: "DS", top: [845, 955], cuff: [735, 722], cuffW: 100, cuffLen: 38, tip: [572, 1124], slim: 0.7 });
}
export function draw(t) { CP.resetIds(); const w = pick(t); return wrap({ turn, poses, phone, babydog, step, heat }[w]()); }
