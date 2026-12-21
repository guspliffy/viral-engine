// Proof of the FINE finish (21 Dec 2026): stock/fine.mjs (people), finish.mjs (monster hide, sets, light, shadows, air). Four shots on bank sets, the same acting twice.
//   FINE=before | after (default after): one full 1080 x 1920 frame each, so the gates and a side-by-side clip read both
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/proof/fine-board.mjs   (and headcheck, armcheck, legcheck, contactcheck, facecheck)
import { logSurface } from "../../contacts.mjs";
import { resetIds } from "../stock/stock.mjs";
import { drawLayered } from "../stock/layers.mjs";
import { preset } from "../stock/presets.mjs";
import { actor, play } from "../stock/actions.mjs";
import { turnTo } from "../stock/turn.mjs";
import { live } from "../stock/life.mjs";
import { bodyLight } from "../light.mjs";
import { byId } from "../sets/bank/index.mjs";
import { dress, dressSet, castShadow, lightRoom, motes, mist, embers } from "../finish.mjs";
import * as PS from "../../legend-pskin-creature.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
const FINE = process.env.FINE !== "before";
const clamp = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const say = (t) => clamp(0.4 + 0.45 * Math.sin(t * 11) + 0.3 * Math.sin(t * 17.3)) * (t % 2.2 < 1.7 ? 1 : 0);
const person = (name, o, light) => preset(name, FINE ? { ...o, fine: light ? { light } : true } : o);
const mk = (p, dir, clips, o = {}) => { const A = actor(p, { dir }), c = clips(A), f = (t) => play(t, ...c); return { p, L: live(p, f, o) }; };
// one person in the set: shadow, figure, lamp wash
function put(m, u, at, { lamp, shadow = 0.34, floor, talk, expr } = {}) {
  const s = m.L(u), E = typeof s.pose.expr === "object" ? s.pose.expr : {}, pose = talk != null ? { ...s.pose, expr: { ...E, state: "talk", talk } } : expr ? { ...s.pose, expr } : s.pose, pos = { x: at.x + s.x * at.k, y: at.y, k: at.k, yaw: s.yaw, on: floor }, g = drawLayered(m.p, pose, pos);
  if (!FINE) return `<ellipse cx="${pos.x.toFixed(1)}" cy="${at.y}" rx="${0.9 * at.k}" ry="${0.1 * at.k}" fill="#000" opacity="0.2"/>` + g;
  return (shadow ? `<ellipse cx="${pos.x.toFixed(1)}" cy="${at.y}" rx="${0.8 * at.k}" ry="${0.09 * at.k}" fill="#0d0a22" opacity="0.35"/>` + castShadow(g, [pos.x, at.y], { lamp, a: shadow }) : "") + g;   // the lamp on the figure itself is its fine.light (a bodyLight wash on top costs a mask per person)
}
const setSvg = (id, view, u, o) => { const S = byId(id), s = S.draw(view, u, o); return FINE ? dressSet(s, S.look.M) : s; };
const cam = (g, z, x, y) => `<g transform="translate(540 960) scale(${z.toFixed(4)}) translate(${(-x).toFixed(1)} ${(-y).toFixed(1)})">${g}</g>`;

const mum = mk(person("wife-pine", { owner: "mum" }, { from: [-0.8, -0.35], col: "#ffbe72", a: 0.5 }), 1, (A) => [A.walk(3), turnTo(A, { ...A.rest(0), Y: 90 }, 35), A.idle(4)], { seed: 4 });
const man = mk(person("man-woodcutter", { owner: "man" }, { from: [0.5, -0.8], col: "#cfe0ff", a: 0.55 }), 1, (A) => [A.walk(5), A.idle(3)], { seed: 8 });
const face = mk(person("wife-pine", { owner: "ana" }, { from: [-0.8, -0.35], col: "#ffbe72", a: 0.5 }), 1, (A) => [turnTo(A, { ...A.rest(0), Y: 80 }, 35), A.idle(6)], { seed: 3 });
const girl = mk(person("girl-redskirt", { owner: "girl" }, { from: [0.8, -0.3], col: "#ffbe72", a: 0.5 }), 1, (A) => [A.idle(6)], { seed: 2 });
const demon = PS.demon({ owner: "demon" });
const HIDE = { [PS.COL.skin]: { kind: "scales", size: 0.62, a: 0.95 }, [PS.COL.skinS]: { kind: "scales", size: 0.62, a: 0.6 }, [PS.COL.hair]: { kind: "fur", size: 1.5, light: "#8f7fd0", a: 0.85 }, [PS.COL.shift]: "weave" };

export const SCENES = [
  { id: "walk", dur: 4.6, draw(u) {
    logSurface({ id: "floorA", a: [0, 1700], b: [W, 1700] }); const lamp = [40, 900];
    return cam(setSvg("glory-inn-kitchen", "door", u) + (FINE ? lightRoom({ x: 120, y: 1050, r: 1050, a: 0.24, dark: 0.75 }) : "") + put(mum, u, { x: 150, y: 1700, k: 168 }, { lamp, floor: "floorA" }) + (FINE ? motes(u, { n: 20, a: 0.4 }) : ""), 1.12, 540, 1060); } },
  { id: "night", dur: 4.6, draw(u) {
    logSurface({ id: "floorB", a: [0, 1640], b: [W, 1640] }); const lamp = [720, 200];
    return cam(setSvg("glory-moor", "moor", u) + (FINE ? lightRoom({ x: 720, y: 420, r: 1150, col: "#9db8ff", a: 0.16, dark: 0.6, cool: "#1d2050" }) + mist(u, { y: 1330, h: 170, a: 0.26 }) : "") + put(man, u, { x: 130, y: 1640, k: 150 }, { lamp, col: "#9db8ff", floor: "floorB", shadow: 0.4 }) + (FINE ? mist(u, { y: 1800, h: 260, a: 0.2, seed: 5 }) : ""), 1.08, 540, 1010); } },
  { id: "face", dur: 4, draw(u) {
    const lamp = [-100, 900]; logSurface({ id: "floorC", a: [0, 2560], b: [W, 2560] });
    return cam(setSvg("glory-inn-kitchen", "door", u) + (FINE ? lightRoom({ x: 60, y: 900, r: 1100, a: 0.26, dark: 0.8 }) : "") + put(face, u, { x: 540, y: 2560, k: 340 }, { lamp, shadow: 0, floor: "floorC", talk: u > 0.9 && u < 3.3 ? say(u - 0.9) : 0 }) + (FINE ? motes(u, { n: 16, a: 0.4 }) : ""), 1, 540, 960); } },
  { id: "monster", dur: 4.6, draw(u) {
    const k = 260, floor = 2390, lamp = [1050, 1150]; logSurface({ id: "floorD", a: [0, floor], b: [W, floor] });
    const q = PS.stand(demon, u, { yaw: -30, dir: -1, hunch: 0.55, face: u > 2.2 ? PS.faceMix("calm", "grin", ease((u - 2.2) / 0.5)) : "calm" }), at = { x: 700, y: floor - 60, k, yaw: q.yaw, on: "floorD" };
    let her = PS.draw(demon, q.pose, at, q.st, {}); if (FINE) { const g = her; her = dress(her, HIDE, { k, light: "#ffd59a", t: u }) + bodyLight(() => g, null, at, { from: lamp, col: "#ffb45e", a: 0.12 }); }
    return cam(setSvg("pskin-study", "s1-close", u) + (FINE ? lightRoom({ x: 900, y: 1200, r: 1150, a: 0.3, dark: 0.62 }) : "") + her + put(girl, u, { x: 330, y: floor + 60, k: 235 }, { lamp, shadow: 0, floor: "floorD", a: 0.14, expr: u > 2.6 ? { state: "fear" } : undefined }) + (FINE ? embers(u, { x: 980, y: 1500, w: 120, rise: 700, n: 12 }) : ""), 1.3, 560, 1040); } },
];
export const TIMELINE = []; let T0 = 0;
for (const s of SCENES) { TIMELINE.push({ id: s.id, at: +T0.toFixed(3), end: +(T0 + s.dur).toFixed(3) }); s.at = T0; T0 += s.dur; }
export const DUR = +T0.toFixed(3);
export const sceneAt = (t) => SCENES.find((s) => t < s.at + s.dur - 1e-6) ?? SCENES.at(-1);
export function draw(t) {
  resetIds(); const sc = sceneAt(t);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#15132e"/>${sc.draw(Math.max(0, t - sc.at))}</svg>`;
}
