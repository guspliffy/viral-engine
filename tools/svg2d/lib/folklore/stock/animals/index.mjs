// ================= STOCK ANIMALS: dog, cat (23 Dec 2026). Full table of looks, moves and options: ANIMALS.md =================
import { makeFour, drawFour, LOOKS as L4 } from "./four.mjs";
import { fourScript } from "./four-moves.mjs";
import { makeBird, drawBird, BIRDS, BIRD_LOOKS } from "./birds.mjs";
import { birdScript } from "./bird-moves.mjs";
import { n } from "./kit.mjs";
export const LOOKS = { ...L4, ...BIRD_LOOKS };
export function animal(kind, o = {}) {
  if (!LOOKS[kind]) throw new Error(`no animal "${kind}": ${Object.keys(LOOKS)}`);
  const bird = !!BIRD_LOOKS[kind], A = (bird ? makeBird : makeFour)(kind, o), play = (bird ? birdScript : fourScript)(A, o.script ?? [], o), drawIt = bird ? drawBird : drawFour, base = { x: o.x ?? 540, y: o.y ?? 1500, k: o.k ?? 6, yaw: o.yaw ?? 90, tilt: o.tilt ?? 8, light: o.light };
  const draw = (t, at = {}) => drawIt(A, play(t), { ...base, ...at });
  return { A, state: play, draw, svg: (t, at = {}) => { const a = { ...base, ...at }; return (a.shadow === false || a.flat ? "" : shadow(A, play(t), a)) + draw(t, at).svg; }, at: (t, at) => draw(t, at).at };
}
// far birds that cross the sky: flock({ kind, n, x, y, w, h, k, dir: 1 | -1, speed, col, seed }) -> svg(t). One flat colour, every bird with its own beat
export function flock({ kind = "crow", look, n: N = 9, x = 540, y = 500, w = 700, h = 260, k = 1.6, dir = 1, speed = 1, col = "#1c1a30", seed = 1, glide } = {}) {
  const r = (i, q) => { const v = Math.sin((i + 1) * 12.9898 + (seed * 7 + q) * 78.233) * 43758.5453; return v - Math.floor(v); }, v = BIRDS[kind].fly.speed * speed * 0.5;
  const list = Array.from({ length: N }, (_, i) => { const z = 0.75 + 0.5 * r(i, 1); return animal(kind, { look, k: k * z, seed: seed * 31 + i, yaw: dir * (74 + 26 * r(i, 2)), x: x + (r(i, 3) - 0.5) * w, y: y + (r(i, 4) - 0.5) * h, still: true, script: [{ at: -r(i, 5) * 2, do: "fly", enter: true, exit: true, from: 0, dist: v * (0.9 + 0.2 * r(i, 6)) * 20, up: (r(i, 7) - 0.5) * 60, dur: 20, beat: 0.9 + 0.25 * r(i, 8), glide }] }); });
  return (t) => list.map((b) => b.draw(t, { flat: col }).svg).join("");
}
export function shadow(A, s, a) {
  const k = a.k * A.size, yw = (a.yaw + s.root.h) * Math.PI / 180, y0 = a.yaw * Math.PI / 180, st = Math.sin(a.tilt * Math.PI / 180), fl = s.floor ?? 0, x = a.x + a.k * (s.root.x * Math.sin(y0) + s.root.z * Math.cos(y0)), y = a.y - a.k * fl + a.k * st * (s.root.x * Math.cos(y0) - s.root.z * Math.sin(y0));
  const h = Math.max(0, (s.root.y ?? 0) - fl) / A.size, up = A.bird ? (s.shade ?? 1) / (1 + h / (A.B.pose.stand.ch * 3)) : 1; if (up < 0.12) return "";   // a flying bird's shadow grows fainter and smaller
  const L = A.bird ? A.B.body[2][2] * 1.15 : (A.home[0][0] - A.home[2][0]) * 0.62, W = A.bird ? A.B.body[2][2] * 0.95 : A.home[0][1] * 1.6;
  return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(k * up * Math.hypot(L * Math.sin(yw), W * Math.cos(yw)))}" ry="${n(k * up * Math.max(1.1 * W * 0.28, st * L * Math.abs(Math.cos(yw))))}" fill="#120f2a" opacity="${n(26 * up) / 100}"/>`;
}
// one script per move, for the check and the proof sheets; also examples to copy
const w = (m) => ({ at: 0.2, ...m });
export const MOVES = {
  dog: { walk: [w({ do: "walk", dist: 150 })], trot: [w({ do: "trot", dist: 260 })], run: [w({ do: "run", dist: 700 })], turn: [w({ do: "turn", turn: 180 })], arc: [w({ do: "walk", dist: 160, turn: 90 })], back: [w({ do: "back", dist: 40 })], sit: [w({ do: "sit" }), { at: 1.6, do: "stand" }], lie: [w({ do: "lie" }), { at: 1.6, do: "sleep" }, { at: 3.2, do: "stand" }], cower: [w({ do: "start" }), { at: 0.6, do: "cower" }, { at: 1.8, do: "back", dist: 30, keep: true }],
    growl: [w({ do: "growl" }), { at: 0.9, do: "bark", n: 3 }], howl: [w({ do: "sit" }), { at: 1.1, do: "howl" }], eat: [w({ do: "eat", dur: 2.4 })], wag: [w({ do: "wag", dur: 2 }), { at: 0.6, do: "look", yaw: 0 }], shake: [w({ do: "shake" })], enter: [{ at: 0, do: "trot", dist: 260, enter: true }, { at: 2.6, do: "sit" }], bolt: [w({ do: "start" }), { at: 0.7, do: "run", dist: 600, exit: true }] },
  cat: { walk: [w({ do: "walk", dist: 80 })], trot: [w({ do: "trot", dist: 150 })], run: [w({ do: "run", dist: 450 })], turn: [w({ do: "turn", turn: -180 })], arc: [w({ do: "walk", dist: 80, turn: 90 })], sit: [w({ do: "sit" }), { at: 1.6, do: "stand" }], lie: [w({ do: "lie" }), { at: 1.6, do: "sleep" }, { at: 3.2, do: "stand" }], arch: [w({ do: "arch" }), { at: 0.6, do: "hiss" }, { at: 1.7, do: "back", dist: 12, keep: true }],
    stalk: [w({ do: "stalk" }), { at: 0.8, do: "walk", dist: 40, speed: 0.5 }], cower: [w({ do: "cower" })], eat: [w({ do: "eat", dur: 2.4 })], meow: [w({ do: "sit" }), { at: 1, do: "meow" }, { at: 2, do: "yawn" }], bolt: [w({ do: "start" }), { at: 0.7, do: "run", dist: 400, exit: true }] },
};
// birds: distances in body heights, so one list fits a chick and a raven
for (const kind of Object.keys(BIRD_LOOKS)) { const h = BIRDS[kind].pose.stand.ch, own = { crow: "hop", owl: "hop", hen: "run", rooster: "run", chick: "run", small: "hop", gull: "run" }[kind];
  MOVES[kind] = { walk: [w({ do: "walk", dist: 4 * h })], [own]: [w({ do: own, dist: 7 * h })], turn: [w({ do: "turn", turn: 150 })], peck: [w({ do: "peck", n: 3 })], call: [w({ do: "call" })], look: [w({ do: "look", yaw: 0 }), { at: 1.5, do: "tilt" }], preen: [w({ do: "preen" })], shake: [w({ do: "shake" })], flap: [w({ do: "flap" })], start: [w({ do: "start" }), { at: 0.6, do: "cower" }], rest: [w({ do: "sit" }), { at: 1.2, do: "sleep" }, { at: 2.6, do: "stand" }],
    fly: [w({ do: "fly", dist: 16 * h, up: 0 })], up: [w({ do: "fly", dist: 9 * h, up: 5 * h, perch: true })], away: [w({ do: "start" }), { at: 0.5, do: "fly", dist: 20 * h, up: 10 * h, exit: true }], land: [{ at: 0, do: "fly", enter: true, from: 6 * h, dist: 16 * h, up: 0 }, { at: 2.4, do: "alert" }], pass: [{ at: 0, do: "fly", dist: 20 * h, dur: 2.4, enter: true, exit: true }] }; }
delete MOVES.chick.away; delete MOVES.chick.up; delete MOVES.chick.pass; delete MOVES.chick.land;
