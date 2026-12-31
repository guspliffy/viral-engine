// Proof board for tools/svg2d/lib/legend-bek-door.mjs (S2): every option over its range at 12 fps, each state into the next:
//   outside (wind -1..1, jam 0..1, kick, snow always falling) -> door close + slam -> bolt in -> chain by itself -> door wide + heap -> window shake / prints / fog -> knocks -> footprints "one" / "two".
//   node tools/svg2d/limbgate.mjs is NOT needed (no people); render: node engine/render.mjs storyboards/series/legend/black-eyed/proof/shared-door.mjs --draft
import { frame } from "../../../../../tools/svg2d/lib/legend-bek-door-proof.mjs";
export const W = 1080, H = 1920, FPS = 12, HEAD = "";
const L = (a, b, u) => a + (b - a) * u, ease = (u) => u * u * (3 - 2 * u);
// [id, seconds, (u 0..1, tt seconds into the segment) -> [view, options]]
const SEG = [
  ["wind-jam", 2, (u) => ["DOOR-SIDE", { door: { open: 8.8, jam: ease(Math.min(1, u * 1.6)) }, out: { wind: L(-1, 1, u), prints: 0 } }]],
  ["kick", 1.2, (u) => ["DOOR-SIDE", { door: { open: 8.8, jam: 1, kick: u }, out: { wind: 1 } }]],
  ["door-open-to-4", 1.2, (u) => ["DOOR-SIDE", { door: { open: L(8.8, 4, ease(u)), chain: "on" }, out: { wind: 0.2 } }]],
  ["phone-view-close", 1.2, (u) => ["PHONE", { door: { open: L(8.8, 0, ease(u)), chain: "on" } }]],
  ["slam", 1.2, (u, tt) => ["PHONE", { door: { open: 0, slam: tt, chain: "on" } }]],
  ["bolt-in", 1.2, (u) => ["PHONE", { door: { open: 0, bolt: ease(u), chain: "on" } }]],
  ["knocks", 2, (u, tt) => ["PHONE", { door: { open: 0, bolt: 1, shake: Math.sin(u * Math.PI), chain: "on" }, win: { shake: Math.sin(u * Math.PI) } }]],
  ["bolt-out-chain-falls", 2.4, (u) => ["PHONE", { door: { open: 0, bolt: 1 - ease(Math.min(1, u * 1.5)), chain: u < 0.3 ? "on" : (u - 0.3) / 0.7 } }]],
  ["door-wide-heap", 2.4, (u) => ["STEP", { door: { open: L(0, 100, ease(Math.min(1, u * 1.4))), chain: "off" }, out: { heap: u, wind: 0.6, moon: { az: 183, el: 16 }, faces: [[300, 500, 700, 900]] } }]],
  ["step-low", 1, (u) => ["STEP-LOW", { mood: "snow", door: { open: 100, chain: "off" }, out: { heap: 1, wind: 0.3 } }]],
  ["window-prints", 2, (u) => ["WINDOW", { win: { prints: { grow: ease(u) }, shake: u > 0.6 ? 0.6 : 0 }, out: { wind: -0.5 } }]],
  ["window-fog", 1.6, (u) => ["WINDOW-3Q", { win: { fog: { x: 56, h: 108, r: 10, a: ease(u) } }, out: { wind: -0.2 } }]],
  ["window-out-prints-one", 1.2, (u) => ["WINDOW-OUT", { out: { prints: "one", printN: Math.ceil(u * 12) }, win: {} }]],
  ["slit-two", 1.4, (u) => ["CLOSET-SLIT", { mood: "dark", door: { open: 100, chain: "off" }, out: { prints: "two", printEnd: L(-150, -450, u), wind: 0 } }]],
];
let at = 0; export const TIMELINE = SEG.map(([id, d]) => { const r = { id, at, end: at + d }; at += d; return r; });
export const DUR = at;
export const draw = (time) => { const t = Math.min(Math.max(time, 0), DUR - 1e-6), i = TIMELINE.findIndex((s) => t < s.end), s = TIMELINE[i], u = (t - s.at) / (s.end - s.at), [view, o] = SEG[i][2](u, t - s.at); return frame(view, t, o); };
