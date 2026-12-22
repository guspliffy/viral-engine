// Teke Teke: TEKE TEKE herself, the HALF BODY (her and Hana), the blue sheet, shoes, dots, frost hand. A1, 22 Dec 2026. FIRST VERSION: contract + right-sized simple shapes; the drawings follow in tt-teke / tt-sheet, names stay.
// ============================== USAGE ==============================   TT.mood() + TT.resetIds() first. Screen px, k = px per hh.
//   sheet("hang" | "flat" | "slide" | "drag", { from: [x, y] belt middle, k, ang, u, sway, len, corner }) -> { svg, at: { end, corner } }
//   tekeHead({ x, y, k, yaw, pitch, roll, look: [lx, ly], talk, jaw 0..1, tilt, t, past, rim }) -> { back, front, at: { crown, chin, mouth, eyeL, eyeR, neckTop } }
//   halfBody("teke" | "hana", pose, { x, y, k, t, stage 1..3, ...pose numbers }) -> { back, front, hands, at: { neck, headAt, elbowL, elbowR, handL, handR, belt, shoulderL, shoulderR } }
//      (x, y) = the ground / edge / table-top point midway between the two elbows. poses: prop, prop34, front, crawl, sill, sillSide, table, climb, side
//   grip({ x, y, k, ang }, { who, open: 0..1 | [a, b, c], from: [x, y] elbow }) -> { under, over, at }      draw under, the leg, over
//   frostHand({ x, y, k, ang, u, melt }) -> svg      shoes({ from, to, k, k2, n, hana }) -> svg      dots({ path, u, k, kind: "snow" | "wet" }) -> svg
//   eyesInDark({ x, y, k, u, grin, t }) -> svg      glassShape("teke" | "hana", { x, y, k, u, t, near }) -> svg      frame0(t) -> { back, under, over, hands }
import * as TT from "../../legend-tt-look.mjs";
const { M, E, n } = TT;
const P = (d, f) => `<path d="${d}" fill="${f}" stroke="${E.ink}" stroke-width="7" stroke-linejoin="round"/>`, Q = (a, f) => P("M" + a.map((p) => `${n(p[0])} ${n(p[1])}`).join("L") + "Z", f), L = (a, c, w) => `<path d="M${a.map((p) => `${n(p[0])} ${n(p[1])}`).join("L")}" fill="none" stroke="${E.ink}" stroke-width="${w + 12}" stroke-linejoin="round" stroke-linecap="round"/><path d="M${a.map((p) => `${n(p[0])} ${n(p[1])}`).join("L")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const O = (x, y, r, f) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * 1.1)}" fill="${f}" stroke="${E.ink}" stroke-width="6"/>`;
export { sheet, shoes, shoe, dots, eyelet, ropeAlong } from "./tt-sheet.mjs"; import { sheet, shoes, dots } from "./tt-sheet.mjs";
export { tekeHead, eyesInDark } from "./tt-teke.mjs"; import { tekeHead } from "./tt-teke.mjs";
export function halfBody(who, pose, st) { const { x, y, k } = st, T = who === "teke", q = (a, b) => [x + a * k, y + b * k], up = T ? 2.1 : 1.35, w = T ? .75 : .5, sL = q(-w, -up), sR = q(w, -up), eL = q(-w * 1.2, 0), eR = q(w * 1.2, 0), be = pose === "sill" || pose === "table" ? q(0, -.1) : q(1.6, -.3), c = T ? M.tcoat : M.coat, s = T ? M.tskin : M.skin;
  return { back: Q([sL, sR, be, [be[0] - .5 * k, be[1] + .1 * k]], c), front: L([sL, eL], T ? s : c, .2 * k) + L([sR, eR], T ? s : c, .2 * k), hands: L([eL, q(-w * .5, .02)], T ? M.black : s, .16 * k) + L([eR, q(w * .5, .02)], T ? M.black : s, .16 * k), at: { neck: q(0, -up), headAt: { x, y: y - (T ? 1.3 : 1.9) * k, k, yaw: 0, pitch: 0, roll: 0 }, shoulderL: sL, shoulderR: sR, elbowL: eL, elbowR: eR, handL: q(-w * .5, .02), handR: q(w * .5, .02), belt: be } }; }
export function grip(tg, st = {}) { const { x, y, k } = tg, c = st.who === "hana" ? M.skin : M.black; return { under: O(x, y, .22 * k, c), over: L([[x - .2 * k, y], [x + .15 * k, y + .05 * k]], c, .12 * k), at: { wrist: [x - .3 * k, y] } }; }
export const frostHand = ({ x, y, k, u = 1 }) => u <= 0 ? "" : O(x, y, .16 * k * u, M.frost);
export const glassShape = (who, { x, y, k }) => `<path d="M${n(x - .8 * k)} ${n(y + 1.6 * k)}L${n(x - .7 * k)} ${n(y - .7 * k)}L${n(x)} ${n(y - .4 * k)}L${n(x + .7 * k)} ${n(y - .7 * k)}L${n(x + .8 * k)} ${n(y + 1.6 * k)}Z" fill="${M.sheetD}"/>`;
export const frame0 = () => { const b = halfBody("teke", "front", { x: 540, y: 1720, k: 360 }), h = tekeHead({ x: 520, y: 1150, k: 360, roll: 25 }); return { back: "", under: "", over: h.back + b.back + b.front + h.front, hands: b.hands }; };
