// The Adze: PEOPLE sheets (T3b, the Erlking rig ported). SHEET=turn | poses | phone (default: by t, 0-1 turn, 1-2 poses, 2-3 phone). One still per render:
//   SHEET=poses node tools/svg2d/render.mjs storyboards/series/legend/adze/people-sheets.mjs /tmp/x.mp4 --stills 1.5 --dir out/legend-adze/sheets   (then rename the png)
// Cells 360 x 640 px, 3.35 px per u (lying / pair cells smaller). Grade + grain on, mid-indigo ground (LK.M.wall). No lettering.
import * as LK from "../../../../tools/svg2d/lib/legend-adze-look.mjs";
import * as AP from "../../../../tools/svg2d/lib/legend-adze-people.mjs";
const SHEET = process.env.SHEET || null;
const SIZES = { turn: [1800, 1920], poses: [1800, 3200], phone: [1080, 640] };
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
const f1 = (v) => Math.round(v * 10) / 10;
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
export const cellBody = (i) => { AP.resetIds(); if (!POSE_CELLS.length) poseCells(); const [light, fn] = POSE_CELLS[i]; LK.mood(LK.STATE[light] ?? 0); return fn(); };
export const poseBody = (i) => { AP.resetIds(); if (!POSE_CELLS.length) poseCells(); const [light, fn] = POSE_CELLS[i]; LK.mood(LK.STATE[light] ?? 0); return fn(); };
function poses() { if (!POSE_CELLS.length) poseCells(); return POSE_CELLS.map(([light, fn], i) => cell(i, 5, light, fn)).join(""); }
function poseCells() {
  let i = 0; const L = (light, fn) => { POSE_CELLS.push([light, fn]); }, u2 = 2.5;
  const lyB = { x: 350, y: 543, u: 2.55 }, lyS = { x: 362, y: 520, u: 3 };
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
  // sit_hold (Fable check 1 item 7): origin = the floor under the boy's pelvis. He sits on his heels turned 35 deg to screen-right; she lies on her back diagonal across his thighs, head up-right in the crook of his far arm,
  // face 3/4 to the camera, knees over his near thigh. Draw order back to front: his far arm, boy, sister, his near arm, her reaching arm (cell 13: its hand flat on his cheek, thumb at the jaw).
  const pair = (light, U, ox) => {
    const P = (x, h) => [ox + x * U, GY - h * U], bch = F.boy({ light }), sch = F.sister({ light }), ba = { x: ox, y: GY, u: U, owner: "boy" };
    const sa0 = { x: 0, y: 0, u: U, owner: "sister" }, sp0 = AP.pose("sister", "reach", T0, {}), w = AP.joints(sch, sp0, sa0).Jp.pelvis, want = P(3, 29), sa = { ...sa0, x: want[0] - w[0], y: want[1] - w[1] };
    const sJ = AP.joints(sch, sp0, sa).Jp, kn = [(sJ.kneeL[0] + sJ.kneeR[0]) / 2, (sJ.kneeL[1] + sJ.kneeR[1]) / 2], bo = { L: P(34, 48), R: P(-16, 30) };
    const c0 = AP.faceAt(bch, AP.pose("boy", "sit_hold", T0, bo), ba).cheek, cheek = [c0[0] + 2.5 * U, c0[1] + 3 * U];
    return { P, bch, sch, ba, sa, sJ, bo, cheek, boy: (only) => draw1("boy", light, "sit_hold", bo, { ...ba, only }), sis: (only, reach) => draw1("sister", light, "reach", reach ? { L: cheek } : { expr: { shut: true, part: 0.8 } }, { ...sa, only }) };
  };
  const sitCell = (light, reach) => () => { const q = pair(light, 3.2, 150); return q.boy(["far"]) + q.boy(["core"]) + q.sis(reach ? ["far", "core"] : ["far", "core", "near"], reach) + q.boy(["near"]) + (reach ? q.sis(["near"], true) : ""); };
  L("TORCH", sitCell("TORCH", false));
  L("TORCH", sitCell("TORCH", true));
  L("TORCH", () => { const a = { x: 130, y: GY, u: 2.5 }, ch = F.mother({ light: "TORCH" }), p = AP.pose("mother", "burst", T0, {}); return AP.drawFigure(ch, p, a) + AP.held(ch, p, a, { kind: "torch", hand: "R", rot: 30 }); });
  // wrap (item 8): the same pair; the mother kneels behind and screen-left of the boy (pelvis x -22, head x -14 h 100, forehead on his crown). Her near arm: shoulder x -10 h 96, elbow x +2 h 62, hand flat on the sister's waist x +14 h 40.
  // Her far arm goes behind the boy; only its hand shows on his far shoulder. Order: mother (far arm included), boy, sister, her near arm, then the far hand again clipped to his shoulder.
  L("TORCH", () => { const light = "TORCH", U = 3.0, ox = 150, q = pair(light, U, ox), mch = F.mother({ light }), P = q.P;
    const ma0 = { x: 0, y: 0, u: U, owner: "mother" }, w0 = AP.joints(mch, AP.pose("mother", "wrap", T0, {}), ma0).Jp.pelvis, wn = P(-22, 0), ma = { ...ma0, x: wn[0] - w0[0], y: GY };
    const bJ = AP.joints(q.bch, AP.pose("boy", "sit_hold", T0, q.bo), q.ba).Jp, waist = P(14, 40), mo = { R: waist, eR: 1, L: [bJ.shoulderL[0] - 0.5 * U, bJ.shoulderL[1] + 0.5 * U], eL: -1 };
    const mJ = AP.joints(mch, AP.pose("mother", "wrap", T0, mo), ma).Jp, m = (only) => draw1("mother", light, "wrap", mo, { ...ma, only }), box = (a, mg) => [a[0] - mg, a[1] - mg, 2 * mg, 2 * mg];
    const clip = (id, r, body) => `<clipPath id="${id}"><rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}"/></clipPath><g clip-path="url(#${id})">${body}</g>`;
    return m(["far", "core"]) + q.boy(["far"]) + q.boy(["core"]) + q.sis(["far", "core", "near"], false) + q.boy(["near"]) + m(["near"]) + clip("wr0", [mJ.gripL[0] - 1.6 * U, mJ.gripL[1] - 2.2 * U, 4.4 * U, 4.4 * U], m(["far"])); });
  L("DAWN", () => { const a = { x: 95, y: GY, u: K }, ch = F.mother({ light: "DAWN" }), p = AP.pose("mother", "sweep", T0, { k: 0 }); return AP.drawFigure(ch, p, a) + AP.held(ch, p, a, { kind: "handbroom", hand: "R", rot: -28 }) + AP.held(ch, p, a, { kind: "basket", hand: "L", grip: [-13, -9], rot: 0 }); });
  L("DAWN", () => { const a = { x: 95, y: GY, u: K }, ch = F.mother({ light: "DAWN" }), p = AP.pose("mother", "sweep", T0, { k: 1 }); return AP.drawFigure(ch, p, a) + AP.held(ch, p, a, { kind: "handbroom", hand: "R", rot: -28 }) + AP.held(ch, p, a, { kind: "basket", hand: "L", grip: [-13, -9], rot: 0 }); });
  // door + freeze (item 9, Sol ref 5): back 3/4, her right side to the camera. Positions in u from the spine (x screen-right) and height h. Basket on the RIGHT hip: rim centre x +13 h 103, R hand on its lower front (x +22 h 84).
  const spineX = 180, Pm = (x, h) => [spineX + x * K, GY - h * K], bkt = (ch, p, a, tip) => AP.held(ch, p, a, { kind: "basket", hand: "R", grip: [9, 11.5], rot: tip, deep: true });
  L("YARD", () => { const a = { x: spineX, y: GY, u: K }, ch = F.mother({ light: "YARD" }), o = { R: Pm(22, 84), L: Pm(-30, 130), eL: 1 }, p = AP.pose("mother", "door", T0, o);
    return AP.drawFigure(ch, p, a) + bkt(ch, p, a, 0) + `<rect x="${f1(Pm(-32, 0)[0])}" y="${f1(Pm(0, 165)[1])}" width="${f1(4 * K)}" height="${f1(165 * K)}" fill="${LK.M.door}" stroke="${LK.INK}" stroke-width="1.4"/>`; });
  L("GLOW", () => { const a = { x: spineX, y: GY, u: K }, ch = F.mother({ light: "GLOW" }), o = { R: Pm(22, 84), L: Pm(-19, 61), eL: -1 }, p = AP.pose("mother", "freeze", T0, o);
    return AP.drawFigure(ch, p, a) + bkt(ch, p, a, 5); });
  L("NIGHT", () => draw1("sister", "NIGHT", "lying_asleep", {}, { ...lyS, y: 502 }));
  // row 5 (P-FIX2): the light-state rim test (boy + sister standing in GLOW, FEED, TORCH), the boy's missing `frozen` pose (shot 11) and the `brace` head turn (shot 23: he looks at the lamp by his hand)
  for (const st of ["GLOW", "FEED", "TORCH"]) L(st, () => draw1("boy", st, "stand", {}, { x: 120, u: 3.6, yaw: 38, owner: "boy" }) + draw1("sister", st, "stand", {}, { x: 255, u: 3.6, yaw: -38, owner: "sister" }, st === "FEED" ? { mark: 1 } : {}));
  L("GLOW", () => draw1("boy", "GLOW", "frozen", {}, { x: 352, y: 548, u: 2.55 }));
  L("TRUE", () => { const sa = { x: 335, y: 561, u: 1.9 }, J = joints("sister", "TRUE", "lying_back", {}, sa).Jp, o = { L: J.gripL, R: J.gripR };
    const m0 = joints("boy", "TRUE", "brace", o, { x: 0, y: GY, u: 1.9 }).Jp, mid = (m0.shoulderL[0] + m0.shoulderR[0]) / 2, bx = J.gripL[0] - 32 * 1.9 - mid, lamp = [J.gripL[0] + 14, 561 - 4];
    return draw1("sister", "TRUE", "lying_back", {}, sa) + AP.prop("lamp", lamp[0], lamp[1], 1.9, {}) + draw1("boy", "TRUE", "brace", { ...o, lookAt: [lamp[0], lamp[1]], turn: -25 }, { x: bx, y: GY, u: 1.9 }); });
}
function phone() { let s = ""; ["boy", "sister", "mother"].forEach((who, j) => { s += cell(j, 3, "NIGHT", () => draw1(who, "NIGHT", "stand", {}, { yaw: 30, owner: who })); }); return s; }
export function draw(t) { AP.resetIds(); const w = pick(t); return wrap({ turn, poses, phone }[w]()); }
