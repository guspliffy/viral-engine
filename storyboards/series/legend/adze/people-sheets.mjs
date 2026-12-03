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
function poses() {
  let s = "", i = 0; const L = (light, fn) => { s += cell(i++, 5, light, fn); }, u2 = 2.5;
  const lyAt = { x: 330, y: 400, u: u2 };
  L("GLOW", () => draw1("boy", "GLOW", "lying_asleep", {}, lyAt));
  L("GLOW", () => draw1("boy", "GLOW", "lying_eyes", {}, lyAt));
  L("GLOW", () => draw1("sister", "GLOW", "lying_finger", {}, { ...lyAt, u: 3 }));
  L("FEED", () => draw1("sister", "FEED", "lying_cool", {}, { ...lyAt, u: 3.4 }, { skinCool: 0.7, mark: 1 }));
  L("GLOW", () => { const a = { x: 150, y: GY, u: K }, ch = F.boy({ light: "GLOW" }), p = AP.pose("boy", "kneel_slam", T0, {}), g = AP.joints(ch, p, a).Jp.gripR; return AP.held(ch, p, a, { kind: "jar", hand: "R", grip: [0, -10] }) + AP.drawFigure(ch, p, a); });
  L("GLOW", () => { const a = { x: 180, y: GY, u: K }, ch = F.boy({ light: "GLOW" }), p = AP.pose("boy", "jar_up", T0, {}); return AP.drawFigure(ch, p, a) + AP.held(ch, p, a, { kind: "jar", hand: "R", grip: [6.5, 0] }); });
  // drag: the sister reclined, the boy behind her with his forearms under her armpits
  L("TRUE", () => { const sa = { x: 250, y: GY, u: K }, J = joints("sister", "TRUE", "limp", {}, sa).Jp, o = { L: [J.shoulderL[0], J.shoulderL[1] + 8], R: [J.shoulderR[0], J.shoulderR[1] + 8] };
    const m0 = joints("boy", "TRUE", "drag", o, { x: 0, y: GY, u: K }).Jp, mid = (m0.shoulderL[0] + m0.shoulderR[0]) / 2, bx = (J.shoulderL[0] + J.shoulderR[0]) / 2 - 30 * K - mid;
    return draw1("sister", "TRUE", "limp", {}, sa) + draw1("boy", "TRUE", "drag", o, { x: bx }); });
  // wrists: she lies on her back, head left; he sits left of her head holding her wrists and sliding back
  L("TRUE", () => { const sa = { x: 330, y: 470, u: 2.4 }, J = joints("sister", "TRUE", "lying_back", {}, sa).Jp, o = { L: J.gripL, R: J.gripR };
    return draw1("sister", "TRUE", "lying_back", {}, sa) + draw1("boy", "TRUE", "wrists", o, { x: J.gripL[0] - 40, y: 470, u: 2.4 }); });
  L("TRUE", () => { const sa = { x: 330, y: 470, u: 2.4 }, J = joints("sister", "TRUE", "lying_back", {}, sa).Jp, o = { L: J.gripL, R: J.gripR };
    const m0 = joints("boy", "TRUE", "brace", o, { x: 0, y: 470, u: 2.4 }).Jp, mid = (m0.shoulderL[0] + m0.shoulderR[0]) / 2;
    return draw1("sister", "TRUE", "lying_back", {}, sa) + draw1("boy", "TRUE", "brace", o, { x: J.gripL[0] - 32 * 2.4 - mid, y: 470, u: 2.4 }); });
  L("LAMP", () => { const a = { x: 150, y: GY, u: K }, ch = F.boy({ light: "LAMP" }), p = AP.pose("boy", "smash_wind", T0, {}); return AP.drawFigure(ch, p, a) + AP.held(ch, p, a, { kind: "lamp", hand: "R" }); });
  L("FIRE", () => { const a = { x: 150, y: GY, u: K }, ch = F.boy({ light: "FIRE" }), p = AP.pose("boy", "smash", T0, {}); return AP.drawFigure(ch, p, a) + AP.held(ch, p, a, { kind: "lamp", hand: "R" }); });
  // sit_hold: he sits on his heels, she lies across his lap; her hand reaches his cheek (next cell)
  const sitPair = (light, reach) => () => {
    const ba = { x: 120, y: GY, u: 2.9 }, bch = F.boy({ light }), sa0 = { x: 0, y: GY - 34, u: 2.9 };
    const bp0 = AP.pose("boy", "sit_hold", T0, {}), bJ = AP.joints(bch, bp0, ba).Jp, so = { R: undefined };
    const sJ = joints("sister", light, "reach", so, sa0).Jp, sa = { x: bJ.pelvis[0] + 78 - (sJ.pelvis[0]), y: GY - 34, u: 2.9 };
    const sp = AP.joints(F.sister({ light }), AP.pose("sister", "reach", T0, so), sa).Jp;
    const cheek = AP.faceAt(bch, bp0, ba).cheek, sRo = reach ? { R: cheek } : {};
    const bo = { L: [sp.head[0] - 8, sp.head[1] + 10], R: [sp.kneeR[0] , sp.kneeR[1]] };
    return draw1("sister", light, "reach", sRo, sa, { }) .replace(/^/, "") + draw1("boy", light, "sit_hold", bo, ba); };
  L("TORCH", sitPair("TORCH", false));
  L("TORCH", sitPair("TORCH", true));
  L("TORCH", () => { const a = { x: 130, y: GY, u: K }, ch = F.mother({ light: "TORCH" }), p = AP.pose("mother", "burst", T0, {}); return AP.drawFigure(ch, p, a) + AP.held(ch, p, a, { kind: "torch", hand: "R" }); });
  L("TORCH", () => { const ba = { x: 100, y: GY, u: 2.5 }, sa = { x: 215, y: GY - 12, u: 2.5 }, ma = { x: 230, y: GY, u: 2.5 };
    const bj = joints("boy", "TORCH", "sit_hold", {}, ba).Jp, sj = joints("sister", "TORCH", "limp", {}, sa).Jp;
    const mp = joints("mother", "TORCH", "wrap", { L: [bj.shoulderL[0], bj.shoulderL[1]], R: [sj.shoulderR[0], sj.shoulderR[1]] }, ma).Jp;
    return draw1("boy", "TORCH", "sit_hold", {}, ba) + draw1("sister", "TORCH", "limp", {}, sa) + draw1("mother", "TORCH", "wrap", { L: [bj.shoulderL[0], bj.shoulderL[1]], R: [sj.shoulderR[0], sj.shoulderR[1]] }, ma); });
  L("DAWN", () => { const a = { x: 180, y: GY, u: K }, ch = F.mother({ light: "DAWN" }), p = AP.pose("mother", "sweep", T0, { k: 0 }); return AP.drawFigure(ch, p, a) + AP.held(ch, p, a, { kind: "broom", hand: "R" }) + AP.held(ch, p, a, { kind: "basket", hand: "L" }); });
  L("DAWN", () => { const a = { x: 180, y: GY, u: K }, ch = F.mother({ light: "DAWN" }), p = AP.pose("mother", "sweep", T0, { k: 1 }); return AP.drawFigure(ch, p, a) + AP.held(ch, p, a, { kind: "broom", hand: "R" }) + AP.held(ch, p, a, { kind: "basket", hand: "L" }); });
  L("YARD", () => { const a = { x: 180, y: GY, u: K }, ch = F.mother({ light: "YARD" }), p = AP.pose("mother", "door", T0, {}); return AP.drawFigure(ch, p, a) + AP.held(ch, p, a, { kind: "basket", hand: "L" }); });
  L("GLOW", () => { const a = { x: 180, y: GY, u: K }, ch = F.mother({ light: "GLOW" }), p = AP.pose("mother", "freeze", T0, {}); return AP.drawFigure(ch, p, a) + AP.held(ch, p, a, { kind: "basket", hand: "L", rot: 5 }); });
  L("NIGHT", () => draw1("sister", "NIGHT", "lying_asleep", {}, lyAt));
  return s;
}
function phone() { let s = ""; ["boy", "sister", "mother"].forEach((who, j) => { s += cell(j, 3, "NIGHT", () => draw1(who, "NIGHT", "stand", {}, { yaw: 30, owner: who })); }); return s; }
export function draw(t) { AP.resetIds(); const w = pick(t); return wrap({ turn, poses, phone }[w]()); }
