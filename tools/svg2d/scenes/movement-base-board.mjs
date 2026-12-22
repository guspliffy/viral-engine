// The movement base on one board: every move of lib/folklore/base with its people, seen while the camera walks round them. For Jonny's look, and as the example of how a board uses the base.
//   node tools/svg2d/board-render.mjs tools/svg2d/scenes/movement-base-board.mjs out/movement-base.mp4
import { readFileSync } from "node:fs";
import { camera, scene, solved, resetIds } from "../lib/folklore/base/figure.mjs";
import { MOVES, soft } from "../lib/folklore/base/moves.mjs";
import { makeKate } from "../lib/folklore/base/people/kate.mjs";
import { makeDad } from "../lib/folklore/base/people/wendigo-dad.mjs";
export const W = 1080, H = 1920, FPS = 30;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const dad = makeDad(), kate = makeKate(), pair = (a, b) => ({ dur: a.dur, at: (t) => { const p = a.at(t), q = b.at(t + 1.1); return { people: [...p.people, ...q.people], solids: [] }; } });
// at = [yaw from, yaw to], k = px per head, eye = [world x, y, z] that sits in the middle of the picture
const SHOTS = [
  { id: "stand", label: "Standing", move: pair(MOVES.stand({ a: dad, x: -0.95 }), MOVES.stand({ a: kate, x: 1.05, seed: 2 })), t: [0, 4.6], yaw: [-38, 42], k: 185, eye: [0, 3.1, 0] },
  { id: "give", label: "Give and take", move: MOVES.give({ a: dad, b: kate }), t: [0, 5], yaw: [100, 50], k: 185, eye: [0, 3.1, 0] },
  { id: "give2", label: "Give and take, the other way", move: MOVES.give({ a: kate, b: dad }), t: [0.3, 4.6], yaw: [-60, -125], k: 195, eye: [0, 3.1, 0] },
  { id: "pot", label: "Lift a heavy pot", move: MOVES.pot({ a: dad }), t: [0.1, 4.6], yaw: [50, -15], k: 185, eye: [0, 3.1, 0.7] },
  { id: "potclose", label: "The hands on the pot", move: MOVES.pot({ a: kate }), t: [0.9, 4.3], yaw: [30, 75], k: 330, eye: [0, 3.2, 0.7] },
  { id: "table", label: "Elbows on the table", move: MOVES.table({ a: kate }), t: [0.6, 5.4], yaw: [55, -20], k: 215, eye: [0, 2.7, 0.6] },
  { id: "table2", label: "Elbows on the table", move: MOVES.table({ a: dad }), t: [1.6, 5.4], yaw: [100, 140], k: 200, eye: [0, 2.8, 0.6] },
  { id: "hug", label: "Hug", move: MOVES.hug({ a: dad, b: kate }), t: [0, 5.4], yaw: [10, -60], k: 190, eye: [0.55, 3.1, 0] },
  { id: "hugback", label: "Hug from behind", move: MOVES.hug({ a: dad, b: kate }), t: [1.2, 5.4], yaw: [40, 120], k: 190, eye: [0.4, 3.1, 0] },
  { id: "hugclose", label: "The hands in the hug", move: MOVES.hug({ a: dad, b: kate }), t: [1.3, 5], yaw: [-75, -35], k: 300, eye: [0.5, 3.75, 0] },
];
let at = 0; export const TIMELINE = SHOTS.map((s) => { const e = { id: s.id, at, end: Math.round((at + s.t[1] - s.t[0]) * FPS) / FPS }; at = e.end; return e; });
export const DUR = at;
const BACK = `<defs><radialGradient id="wl" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#a48fb0"/><stop offset=".55" stop-color="#7b6a94"/><stop offset="1" stop-color="#4c4068"/></radialGradient><linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a4a6e"/><stop offset="1" stop-color="#3a2f50"/></linearGradient><filter id="sf" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter></defs>`;
function shadows(f, cam) {
  let s = ""; const spot = (p, rx) => { const q = cam.px([p[0], 0, p[2]]); s += `<ellipse cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" rx="${(rx * cam.k).toFixed(1)}" ry="${(rx * 0.26 * cam.k).toFixed(1)}"/>`; };
  for (const st of f.people) { const { J } = solved(st); for (const S of ["L", "R"]) spot(J["ankle" + S].map((v, i) => (v + J["ball" + S][i]) / 2), 0.5); spot(J.pelvis, 0.75); }
  for (const q of f.solids) for (const b of (q.blocks ?? []).slice(2)) spot(b.c, 0.26);
  return `<g fill="#1d1430" opacity=".42" filter="url(#sf)">${s}</g>`;
}
export function draw(time) {
  resetIds(); const i = Math.max(0, TIMELINE.findIndex((s) => time < s.end - 1e-6)), n = time >= DUR ? SHOTS.length - 1 : i, S = SHOTS[n], u = (time - TIMELINE[n].at), v = Math.min(1, u / (S.t[1] - S.t[0])), f = S.move.at(S.t[0] + u);
  const yaw = S.yaw[0] + (S.yaw[1] - S.yaw[0]) * (0.35 * v + 0.65 * soft(0, 1, v)), c0 = camera({ x: 0, y: 0, k: S.k, yaw }), e = c0.px(S.eye), cam = camera({ x: 540 - e[0], y: 1030 - e[1], k: S.k, yaw }), far = cam.px([0, 0, 0])[1] - 0.55 * S.k;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${BACK}<rect width="${W}" height="${H}" fill="url(#wl)"/><rect y="${far.toFixed(1)}" width="${W}" height="${H}" fill="url(#fl)"/>${shadows(f, cam)}${scene(f.people, f.solids, cam).svg}`
    + `<text x="540" y="215" font-family="Inter" font-weight="900" font-size="58" text-anchor="middle" fill="#fff6e6" stroke="#1a1226" stroke-width="12" paint-order="stroke" stroke-linejoin="round">${S.label}</text></svg>`;
}
