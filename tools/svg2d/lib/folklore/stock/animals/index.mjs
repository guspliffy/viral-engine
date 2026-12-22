// ================= STOCK ANIMALS: dog, cat (23 Dec 2026). Full table of looks, moves and options: ANIMALS.md =================
import { makeFour, drawFour, LOOKS as L4 } from "./four.mjs";
import { fourScript } from "./four-moves.mjs";
import { n } from "./kit.mjs";
export const LOOKS = { ...L4 };
export function animal(kind, o = {}) {
  if (!LOOKS[kind]) throw new Error(`no animal "${kind}": ${Object.keys(LOOKS)}`);
  const A = makeFour(kind, o), play = fourScript(A, o.script ?? [], o), base = { x: o.x ?? 540, y: o.y ?? 1500, k: o.k ?? 6, yaw: o.yaw ?? 90, tilt: o.tilt ?? 8, light: o.light };
  const draw = (t, at = {}) => drawFour(A, play(t), { ...base, ...at });
  return { A, state: play, draw, svg: (t, at = {}) => { const a = { ...base, ...at }; return (a.shadow === false || a.flat ? "" : shadow(A, play(t), a)) + draw(t, at).svg; }, at: (t, at) => draw(t, at).at };
}
export function shadow(A, s, a) { const k = a.k * A.size, yw = (a.yaw + s.root.h) * Math.PI / 180, y0 = a.yaw * Math.PI / 180, st = Math.sin(a.tilt * Math.PI / 180), x = a.x + a.k * (s.root.x * Math.sin(y0) + s.root.z * Math.cos(y0)), y = a.y + a.k * st * (s.root.x * Math.cos(y0) - s.root.z * Math.sin(y0)), L = (A.home[0][0] - A.home[2][0]) * 0.62, W = A.home[0][1] * 1.6; return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(k * Math.hypot(L * Math.sin(yw), W * Math.cos(yw)))}" ry="${n(k * Math.max(1.1 * W * 0.28, st * L * Math.abs(Math.cos(yw))))}" fill="#120f2a" opacity="0.26"/>`; }
