// The Adze: PEOPLE sheets (T3b, the Erlking rig ported). SHEET=turn | poses | phone (default: by t, 0-1 turn, 1-2 poses, 2-3 phone). One still per render:
//   SHEET=poses node tools/svg2d/render.mjs storyboards/series/legend/adze/people-sheets.mjs /tmp/x.mp4 --stills 1.5 --dir out/legend-adze/sheets   (then rename the png)
// Cells 360 x 640 px, 3.35 px per u (lying / pair cells smaller). Grade + grain on, mid-indigo ground (LK.M.wall). No lettering.
import * as LK from "../../../../tools/svg2d/lib/legend-adze-look.mjs";
import * as AP from "../../../../tools/svg2d/lib/legend-adze-people.mjs";
const SHEET = process.env.SHEET || null;
const SIZES = { turn: [1800, 1920], poses: [1800, 2560], phone: [1080, 640] };
const pick = (t) => SHEET ?? (t < 1 ? "turn" : t < 2 ? "poses" : "phone");
export const [W, H] = SIZES[SHEET ?? "poses"];
export const FPS = 30, DUR = 3;
export const TIMELINE = [{ id: "turn", at: 0, end: 1 }, { id: "poses", at: 1, end: 2 }, { id: "phone", at: 2, end: 3 }];
const K = 3.35, GY = 580, CW = 360, CH = 640, T0 = 0.9;
const cell = (i, cols, light, body) => {
  const x0 = (i % cols) * CW, y0 = Math.floor(i / cols) * CH; LK.mood(LK.STATE[light] ?? 0);
  const bg = `<rect width="${CW}" height="${CH}" fill="${LK.M.wall}"/><path d="M0,${GY - 6} Q180,${GY - 14} 360,${GY - 4} L360,${CH} L0,${CH} Z" fill="${LK.M.floor}"/><path d="M0,${GY - 6} Q180,${GY - 14} 360,${GY - 4}" stroke="${LK.M.floorL}" stroke-width="2" fill="none"/>`;
  const id = `cc${i}`;
  return `<clipPath id="${id}"><rect x="${x0}" y="${y0}" width="${CW}" height="${CH}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${x0},${y0})">${bg}${body()}</g></g>`;
};
const F = { boy: AP.boy, sister: AP.sister, mother: AP.mother };
const wrap = (svg) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${LK.defs()}</defs>${svg}${LK.grade()}${LK.vignette()}${LK.grain(5)}</svg>`;
const HEADC = { boy: 119, sister: 91.5, mother: 152 };
const draw1 = (who, light, name, o = {}, at = {}, co = {}) => { const ch = F[who]({ light, ...co }), p = AP.pose(who, name, T0, o); return AP.drawFigure(ch, p, { x: 180, y: GY, u: K, ...at }); };

function turn() {
  let s = ""; const views = [0, 38, 90, 180];
  ["boy", "sister", "mother"].forEach((who, r) => {
    views.forEach((yaw, j) => { s += cell(r * 5 + j, 5, "NIGHT", () => draw1(who, "NIGHT", "stand", {}, { yaw, owner: who })); });
    s += cell(r * 5 + 4, 5, "NIGHT", () => draw1(who, "NIGHT", "stand", { expr: { brow: who === "boy" ? 0.3 : 0.1 } }, { yaw: 28, u: 9, y: 330 + HEADC[who] * 9, owner: who }));
  });
  return s;
}
// pair helper: figure A (the held one) first, then B placed so its shoulder midpoint lands at `want` px (x shifted only)
const joints = (who, light, name, o, at, co = {}) => AP.joints(F[who]({ light, ...co }), AP.pose(who, name, T0, o), at);
const POSE_CELLS = [];   // [light, body()] in sheet order; poseBody(i) = one cell's figures alone (dev / measuring)
export const poseBody = (i) => { AP.resetIds(); if (!POSE_CELLS.length) poseCells(); const [light, fn] = POSE_CELLS[i]; LK.mood(LK.STATE[light] ?? 0); return fn(); };
function poses() { if (!POSE_CELLS.length) poseCells(); return POSE_CELLS.map(([light, fn], i) => cell(i, 5, light, fn)).join(""); }
function poseCells() {
  let i = 0; const L = (light, fn) => { POSE_CELLS.push([light, fn]); }, u2 = 2.5;
  const lyB = { x: 492, y: 529, u: K }, lyS = { x: 362, y: 520, u: 3 };
  L("GLOW", () => draw1("boy", "GLOW", "lying_asleep", {}, lyB));
  L("GLOW", () => draw1("boy", "GLOW", "lying_eyes", {}, lyB));
  L("GLOW", () => draw1("sister", "GLOW", "lying_finger", {}, { ...lyS, y: 538 }));
  L("FEED", () => draw1("sister", "FEED", "lying_cool", {}, { ...lyS, y: 530 }, { skinCool: 0.7, mark: 1 }));
  L("GLOW", () => { const a = { x: 130, y: GY, u: K }, ch = F.boy({ light: "GLOW" }), p = AP.pose("boy", "kneel_slam", T0, {}); return AP.held(ch, p, a, { kind: "jar", hand: "R", grip: [0, 10], rot: 180 }) + AP.drawFigure(ch, p, a); });
  L("GLOW", () => { const a = { x: 180, y: GY, u: K }, ch = F.boy({ light: "GLOW" }), p = AP.pose("boy", "jar_up", T0, {}); return AP.drawFigure(ch, p, a) + AP.held(ch, p, a, { kind: "jar", hand: "R", grip: [-6.5, 0] }); });
  // drag: the sister reclined, the boy behind her with his forearms under her armpits
  L("TRUE", () => { const sa = { x: 250, y: GY, u: K }, J = joints("sister", "TRUE", "limp", {}, sa).Jp, o = { L: [J.shoulderL[0], J.shoulderL[1] + 8], R: [J.shoulderR[0], J.shoulderR[1] + 8] };
    const m0 = joints("boy", "TRUE", "drag", o, { x: 0, y: GY, u: K }).Jp, mid = (m0.shoulderL[0] + m0.shoulderR[0]) / 2, bx = (J.shoulderL[0] + J.shoulderR[0]) / 2 - 30 * K - mid;
    return draw1("sister", "TRUE", "limp", {}, sa) + draw1("boy", "TRUE", "drag", o, { x: bx }); });
  // wrists: she lies on her back, head left; he sits left of her head holding her wrists and sliding back
  L("TRUE", () => { const sa = { x: 335, y: 561, u: 1.9 }, J = joints("sister", "TRUE", "lying_back", {}, sa).Jp, o = { L: J.gripL, R: J.gripR };
    return draw1("sister", "TRUE", "lying_back", {}, sa) + draw1("boy", "TRUE", "wrists", o, { x: J.gripL[0] - 40, y: GY, u: 1.9 }); });
  L("TRUE", () => { const sa = { x: 335, y: 561, u: 1.9 }, J = joints("sister", "TRUE", "lying_back", {}, sa).Jp, o = { L: J.gripL, R: J.gripR };
    const m0 = joints("boy", "TRUE", "brace", o, { x: 0, y: GY, u: 1.9 }).Jp, mid = (m0.shoulderL[0] + m0.shoulderR[0]) / 2;
    return draw1("sister", "TRUE", "lying_back", {}, sa) + draw1("boy", "TRUE", "brace", o, { x: J.gripL[0] - 32 * 1.9 - mid, y: GY, u: 1.9 }); });
  L("LAMP", () => { const a = { x: 150, y: GY, u: K }, ch = F.boy({ light: "LAMP" }), p = AP.pose("boy", "smash_wind", T0, {}); return AP.drawFigure(ch, p, a) + AP.held(ch, p, a, { kind: "lamp", hand: "R" }); });
  L("FIRE", () => { const a = { x: 150, y: GY, u: K }, ch = F.boy({ light: "FIRE" }), p = AP.pose("boy", "smash", T0, {}); return AP.drawFigure(ch, p, a) + AP.held(ch, p, a, { kind: "lamp", hand: "R" }); });
  // sit_hold: he sits on his heels, front to the camera; she lies on her back across his lap, head to screen right in the crook of his L arm (cell 13: her R hand flat on his cheek)
  const sitPair = (light, reach) => () => {
    const U = 3, ba = { x: 150, y: GY, u: U }, bch = F.boy({ light }), sch = F.sister({ light });
    const sa = { x: 150 - 8 * U - 44.5 * U, y: GY - 26 * U, u: U }, sJ = AP.joints(sch, AP.pose("sister", "reach", T0, {}), sa).Jp;
    const bo0 = { L: [sJ.neck[0] - 4, sJ.neck[1] + 6], R: sJ.kneeR }, bp0 = AP.pose("boy", "sit_hold", T0, bo0);
    const cheek = AP.faceAt(bch, bp0, ba).cheek, sRo = reach ? { R: cheek } : {};
    const bAt = (o) => draw1("boy", light, "sit_hold", o, ba), sis = draw1("sister", light, "reach", { ...sRo, expr: reach ? {} : { shut: true, part: 0.8 } }, sa), id = `sp${reach ? 1 : 0}`, hw = AP.joints(bch, bp0, ba).Jp.wristR;
    return bAt(bo0) + sis + `<clipPath id="${id}"><rect x="${hw[0] - 34}" y="${hw[1] - 40}" width="68" height="64"/></clipPath><g clip-path="url(#${id})">${bAt(bo0)}</g>`; };  L("TORCH", sitPair("TORCH", false));
  L("TORCH", sitPair("TORCH", true));
  L("TORCH", () => { const a = { x: 130, y: GY, u: 2.5 }, ch = F.mother({ light: "TORCH" }), p = AP.pose("mother", "burst", T0, {}); return AP.drawFigure(ch, p, a) + AP.held(ch, p, a, { kind: "torch", hand: "R", rot: 30 }); });
  // wrap: the sit_hold pair (as cell 12) with the mother kneeling behind them, leaning in; her arms (drawn again on top, clipped) go round the boy's shoulders and the sister
  L("TORCH", () => { const light = "TORCH", U = 2.6, ba = { x: 150, y: GY, u: U }, bch = F.boy({ light }), sch = F.sister({ light }), mch = F.mother({ light });
    const sa = { x: 150 - 8 * U - 44.5 * U, y: GY - 26 * U, u: U }, sJ = AP.joints(sch, AP.pose("sister", "reach", T0, {}), sa).Jp;
    const bo = { L: [sJ.neck[0] - 4, sJ.neck[1] + 6], R: sJ.kneeR }, bp = AP.pose("boy", "sit_hold", T0, bo), bJ = AP.joints(bch, bp, ba).Jp;
    const ma = { x: 150 + 40 * U, y: GY, u: U }, mo = { L: [sJ.neck[0] + 8, sJ.neck[1] - 8], R: [bJ.shoulderR[0] - 6, bJ.shoulderR[1] - 2] };
    const mJ = AP.joints(mch, AP.pose("mother", "wrap", T0, mo), ma).Jp, box = (a, b, m = 16) => [Math.min(a[0], b[0]) - m, Math.min(a[1], b[1]) - m, Math.abs(a[0] - b[0]) + 2 * m, Math.abs(a[1] - b[1]) + 2 * m];
    const mom = () => draw1("mother", light, "wrap", mo, ma), clip = (id, r, body) => `<clipPath id="${id}"><rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}"/></clipPath><g clip-path="url(#${id})">${body}</g>`;
    return mom() + draw1("boy", light, "sit_hold", bo, ba) + draw1("sister", light, "reach", { expr: { shut: true, part: 0.8 } }, sa) + clip("wr0", box(mJ.wristR, mJ.gripR, 24), mom()) + clip("wr1", box(mJ.wristL, mJ.gripL, 24), mom()); });
  L("DAWN", () => { const a = { x: 95, y: GY, u: K }, ch = F.mother({ light: "DAWN" }), p = AP.pose("mother", "sweep", T0, { k: 0 }); return AP.drawFigure(ch, p, a) + AP.held(ch, p, a, { kind: "handbroom", hand: "R", rot: -28 }) + AP.held(ch, p, a, { kind: "basket", hand: "L", grip: [-13, -7], rot: -10 }); });
  L("DAWN", () => { const a = { x: 95, y: GY, u: K }, ch = F.mother({ light: "DAWN" }), p = AP.pose("mother", "sweep", T0, { k: 1 }); return AP.drawFigure(ch, p, a) + AP.held(ch, p, a, { kind: "handbroom", hand: "R", rot: -28 }) + AP.held(ch, p, a, { kind: "basket", hand: "L", grip: [-13, -7], rot: -10 }); });
  L("YARD", () => { const a = { x: 180, y: GY, u: K }, ch = F.mother({ light: "YARD" }), p = AP.pose("mother", "door", T0, {}); return AP.held(ch, p, a, { kind: "basket", hand: "L", grip: [-2, -3] }) + AP.drawFigure(ch, p, a); });
  L("GLOW", () => { const a = { x: 180, y: GY, u: K }, ch = F.mother({ light: "GLOW" }), p = AP.pose("mother", "freeze", T0, {}); return AP.drawFigure(ch, p, a) + AP.held(ch, p, a, { kind: "basket", hand: "L", grip: [13, -4], rot: 5 }); });
  L("NIGHT", () => draw1("sister", "NIGHT", "lying_asleep", {}, { ...lyS, y: 502 }));
}
function phone() { let s = ""; ["boy", "sister", "mother"].forEach((who, j) => { s += cell(j, 3, "NIGHT", () => draw1(who, "NIGHT", "stand", {}, { yaw: 30, owner: who })); }); return s; }
export function draw(t) { AP.resetIds(); const w = pick(t); return wrap({ turn, poses, phone }[w]()); }
