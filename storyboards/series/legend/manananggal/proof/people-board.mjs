// Proof board for the gates: every pose of Mateo and Nanay at the size of its shot, moving (D3).  node tools/svg2d/limbgate.mjs <this>  |  node tools/svg2d/headcheck.mjs <this>
import * as MN from "../../../../../tools/svg2d/lib/legend-mnn-look.mjs";
import * as HD from "../../../../../tools/svg2d/lib/folklore/cast/mnn-heads.mjs";
import * as B from "../../../../../tools/svg2d/lib/folklore/cast/mnn-bodies.mjs";
export const W = 1080, H = 1920, FPS = 30, HEAD = "";
const e = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
const S = [
  ["m", "kneelFoot", (t) => ({ head: [500, 1170], k: 300, lean: -26 * e((t - .8) / .3) }), "crying"], ["m", "bust", (t) => ({ head: [540, 760], k: 380, view: "front", lean: 3 * e(t) }), "crying"],
  ["m", "drag", (t) => ({ head: [470 - 60 * e(t), 1000], k: 230, flip: true, u: e(t / .5) }), "afraid"], ["n", "ladder", (t) => ({ head: [700, 640], k: 230, flip: true, u: e(t), near: { pose: "grip", grip: [470, 1130], mix: e(t) } }), "shout"],
  ["m", "bust", (t) => ({ head: [280, 760], k: 350, near: { pose: "cup", grip: [500, 1240], mix: .2 + .8 * e(t / 1.35) }, far: { pose: "cup", grip: [640, 1225], mix: .2 + .8 * e(t / 1.35) } }), "torn"], ["n", "bust", (t) => ({ head: [700, 720], k: 350, flip: true, near: { pose: "scoop", grip: [560, 1260], mix: e(t) } }), "stern"],
  ["m", "standBack", () => ({ head: [720, 760], k: 350 }), "calm"], ["n", "turned", () => ({ head: [280, 860], k: 430, flip: true }), "shut"], ["m", "side", (t) => ({ head: [330, 820], k: 400, near: { pose: "flat", grip: [640, 1000], mix: .5 + .5 * e(t) } }), "stunned"],
  ["m", "hug", () => ({ head: [330, 800], k: 400 }), "shut"], ["n", "kneelSmall", () => ({ head: [900, 1010], k: 110, flip: true }), "tenderCry"], ["n", "standSack", () => ({ head: [270, 820], k: 300 }), "tenderCry"], ["m", "kneelAsh", () => ({ head: [540, 800], k: 520 }), "sure"],
  ["n", "run", (t) => ({ head: [540, 560], k: 190, ...(t < .5 ? { run: t } : { fall: t - .5 }) }), "beg"], ["m", "half", () => ({ head: [720, 330], k: 290, flip: true }), "love"], ["n", "allFours", (t) => ({ head: [400, 560], k: 400, light: 1 }), "smileStays"],
];
export const TIMELINE = S.map(([w, p], i) => ({ id: `S${i + 1}`, at: i * 1.4, end: (i + 1) * 1.4, what: `${w} ${p}` })), DUR = S.length * 1.4;
export function draw(T) {
  const i = Math.min(S.length - 1, Math.floor(T / 1.4 + 1e-6)), t = Math.max(0, T - i * 1.4), [w, p, f, expr] = S[i]; MN.resetIds(); MN.mood(p === "allFours" || p === "run" ? "sun" : "lamp");
  const b = (w === "m" ? B.mateoBody : B.nanayBody)(p, { t, ...f(t) }), h = (w === "m" ? HD.mateoHead : HD.nanayHead)({ ...b.at.headAt, t, expr });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${MN.defs()}<rect width="1080" height="1920" fill="${MN.M.skyB}"/>${h.back + b.back + b.front + h.front + b.hands}</svg>`;
}
