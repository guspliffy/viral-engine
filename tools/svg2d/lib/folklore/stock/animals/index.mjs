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
// one script per move, for the check and the proof sheets; also examples to copy
const w = (m) => ({ at: 0.2, ...m });
export const MOVES = {
  dog: { walk: [w({ do: "walk", dist: 150 })], trot: [w({ do: "trot", dist: 260 })], run: [w({ do: "run", dist: 700 })], turn: [w({ do: "turn", turn: 180 })], arc: [w({ do: "walk", dist: 160, turn: 90 })], back: [w({ do: "back", dist: 40 })], sit: [w({ do: "sit" }), { at: 1.6, do: "stand" }], lie: [w({ do: "lie" }), { at: 1.6, do: "sleep" }, { at: 3.2, do: "stand" }], cower: [w({ do: "start" }), { at: 0.6, do: "cower" }, { at: 1.8, do: "back", dist: 30, keep: true }],
    growl: [w({ do: "growl" }), { at: 0.9, do: "bark", n: 3 }], howl: [w({ do: "sit" }), { at: 1.1, do: "howl" }], eat: [w({ do: "eat", dur: 2.4 })], wag: [w({ do: "wag", dur: 2 }), { at: 0.6, do: "look", yaw: 0 }], shake: [w({ do: "shake" })], enter: [{ at: 0, do: "trot", dist: 260, enter: true }, { at: 2.6, do: "sit" }], bolt: [w({ do: "start" }), { at: 0.7, do: "run", dist: 600, exit: true }] },
  cat: { walk: [w({ do: "walk", dist: 80 })], trot: [w({ do: "trot", dist: 150 })], run: [w({ do: "run", dist: 450 })], turn: [w({ do: "turn", turn: -180 })], arc: [w({ do: "walk", dist: 80, turn: 90 })], sit: [w({ do: "sit" }), { at: 1.6, do: "stand" }], lie: [w({ do: "lie" }), { at: 1.6, do: "sleep" }, { at: 3.2, do: "stand" }], arch: [w({ do: "arch" }), { at: 0.6, do: "hiss" }, { at: 1.7, do: "back", dist: 12, keep: true }],
    stalk: [w({ do: "stalk" }), { at: 0.8, do: "walk", dist: 40, speed: 0.5 }], cower: [w({ do: "cower" })], eat: [w({ do: "eat", dur: 2.4 })], meow: [w({ do: "sit" }), { at: 1, do: "meow" }, { at: 2, do: "yawn" }], bolt: [w({ do: "start" }), { at: 0.7, do: "run", dist: 400, exit: true }] },
};
