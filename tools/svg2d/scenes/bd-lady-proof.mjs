// Gate board of the White Lady (A1): each pose 1.5 s, then the moves of her hands. Look only.
//   node tools/svg2d/limbgate.mjs tools/svg2d/scenes/bd-lady-proof.mjs      node tools/svg2d/headcheck.mjs tools/svg2d/scenes/bd-lady-proof.mjs
import * as BD from "../lib/legend-bd-look.mjs"; import * as BP from "../lib/legend-bd-plan.mjs";
import * as LD from "../lib/folklore/cast/bd-lady.mjs"; import { ladyGlass, glassSwap } from "../lib/folklore/cast/bd-lady-glass.mjs";
export const W = 1080, H = 1920, FPS = 30, TIMELINE = []; const T = BP.TWIN, V = BP.VIEWS, head = { x: T.lady.x, y: T.lady.y, k: T.lady.k }, rect = T.mirror.glass, g = (q) => q.svg + q.light;
const rest = { x0: 250, x1: 830, y: 1080 }, big = V.MIRROR.heads.lady;
const S = [
  ["seat", 1.5, (t) => g(ladyGlass("mirror", { rect, head, t, light: LD.flicker(t, .2), beam: { to: [600, 960], w: 330, a: .32 } }))],
  ["seat_talk", 1.5, (t) => g(ladyGlass("mirror", { rect, head, t, talk: Math.abs(Math.sin(t * 8)), light: 1 }))],
  ["turn", 1.5, (t) => g(ladyGlass("mirror", { rect: { x0: -40, x1: 1120, y0: -60, y1: 440 }, head: { ...V.FACE.heads.lady, yaw: BD.lerp(-20, 12, BD.clamp(t / 1.2)) }, pose: null, t }))],
  ["behind", 1.5, (t) => { const h = LD.ladyHead({ ...big, y: 800, t }), b = LD.ladyBody("behind", { ...big, y: 800, rest, t }); return h.back + b.back + b.front + h.front + `<rect x="250" y="1080" width="580" height="500" fill="${BD.M.seat}"/>` + b.hands; }],
  ["beside", 1.5, (t) => g(ladyGlass("mirror", { rect, pose: "beside", head: { x: 400, y: 480, k: 385 }, him: { at: { x: 745, y: 455, k: 245 }, back: "", front: "" }, t }))],
  ["lid", 1, (t) => g(ladyGlass("lid", { rect: { x0: 230, x1: 870, y0: 790, y1: 1010 }, r: 30, t }))], ["side", 1, (t) => g(ladyGlass("side", { rect: { x0: 200, x1: 880, y0: 600, y1: 1000 }, t }))],
  ["swap", .3, (t) => g(ladyGlass("mirror", { rect, head, t, true: glassSwap(t / .3), woman: { back: "", front: "" } }))],
  ["eye", 1, (t) => LD.ladyEye({ x: 540, y: 865, r: 330, t })],
  ["reveal", 1.5, (t) => { const h = LD.rootHand("reveal", { ...V.REVEAL.heads.lady, u: BD.clamp(t), t }); return h.svg + h.light; }],
  ["creepIn", 2, (t) => LD.rootHand("creepIn", { x: 0, y: 1050, k: 420, u: BD.clamp(t / 1.8), t }).svg],
  ["give", 1.5, (t) => LD.rootHand("give", { from: [700, 850], to: [V.HAND.reach.x, V.HAND.reach.y], k: 250, u: BD.clamp(t / 1.2), t }).svg],
];
let c = 0; for (const [id, d] of S) { TIMELINE.push({ id, at: c, t0: c, t1: c + d, start: c, end: c + d }); c += d; }
export const DUR = c;
export function draw(t) { BD.resetIds(); BD.mood("night"); let i = TIMELINE.findIndex((s) => t < s.t1); if (i < 0) i = TIMELINE.length - 1; return S[i][2](t - TIMELINE[i].t0); }
