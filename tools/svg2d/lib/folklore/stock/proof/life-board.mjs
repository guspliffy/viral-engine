// Proof of life.mjs (21 Dec 2026): the same moves twice on one frame, top row as the stock plays them, bottom row through live().
//   1 walk + turn (skirt, plait)   2 reach + point + lookUp (order, settle)   3 a talker and a listener   4 sit + kneel (pinned hands)   5 a beast's spine and a tentacle (chain)
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/life-board.mjs   (and headcheck, armcheck, legcheck, contactcheck, facecheck)
//   LIFE_ONLY=after | before draws one row (the gates compare them); default both
import { logSurface } from "../../../contacts.mjs";
import { makeStock, resetIds } from "../stock.mjs";
import { drawLayered } from "../layers.mjs";
import { preset } from "../presets.mjs";
import { actor, play } from "../actions.mjs";
import { turnTo } from "../turn.mjs";
import { live, chain } from "../life.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
const F1 = 880, F2 = 1800, only = process.env.LIFE_ONLY;
const mk = (person, dir, x, k, clips, o = {}) => { const A = actor(person, { dir }), c = clips(A), f = (t) => play(t, ...c); return { person, x, k, f, L: live(person, f, o), dur: c.reduce((a, q) => a + q.dur, 0) }; };
const girl = () => preset("girl-linen", { owner: "girl" }), mum = () => makeStock("woman", { owner: "mum", hair: "scarf", palette: "plum" }), man = () => preset("man-woodcutter", { owner: "dad" }), gran = () => preset("abuela-shawl", { owner: "gran" });
const beats = [1.4, 2.9, 4.2];
const say = (t) => (Math.max(0, Math.sin(t * 9)) * (t % 1.5 < 1.1 ? 0.8 : 0));
export const SCENES = [
  { id: "walk-turn", dur: 6.4, who: [mk(girl(), 1, 200, 88, (A) => [A.walk(3), turnTo(A, A.rest(0), 90), turnTo(A, { ...A.rest(0), Y: 90 }, 35)], { seed: 2 }), mk(mum(), -1, 860, 88, (A) => [A.walk(2), A.turn()], { seed: 5 })] },
  { id: "gestures", dur: 8, who: [mk(mum(), 1, 280, 88, (A) => [A.reach(), A.point(), A.lookUp()], { seed: 5 }), mk(man(), -1, 800, 84, (A) => [A.point(), A.lookUp(), A.reach()], { seed: 8 })] },
  { id: "listen", dur: 6, talk: 0, who: [mk(man(), 1, 300, 84, (A) => [A.idle(6)], { seed: 8 }), mk(girl(), -1, 780, 88, (A) => [A.idle(6)], { seed: 2, listen: [{ at: 0.6, to: 5.2, toward: -80, beats }] })] },
  { id: "sit-kneel", dur: 5.6, who: [mk(mum(), 1, 280, 88, (A) => [A.kneel(), A.idle(2)], { seed: 5 }), mk(man(), -1, 800, 84, (A) => [A.kneel(), A.idle(2)], { seed: 8 })] },
  { id: "spine", dur: 6, beast: true, who: [] },
];
export const TIMELINE = []; let T0 = 0;
for (const s of SCENES) { TIMELINE.push({ id: s.id, at: +T0.toFixed(3), end: +(T0 + s.dur).toFixed(3) }); s.at = T0; T0 += s.dur; }
export const DUR = +T0.toFixed(3);

// a plain beast: the body turns and rears; top row one stiff bar, bottom row chain()
const aimAt = (t) => -20 - 38 * Math.min(1, Math.max(0, (t - 1.2) / 0.35)) + 38 * Math.min(1, Math.max(0, (t - 3.6) / 0.35));
const limb = (pts, w0, w1, fill) => { const L = [], R = []; pts.forEach((p, i) => { const w = w0 + (w1 - w0) * i / (pts.length - 1), a = (p.ang + 90) * Math.PI / 180; L.push([p.x + Math.cos(a) * w, p.y + Math.sin(a) * w]); R.unshift([p.x - Math.cos(a) * w, p.y - Math.sin(a) * w]); });
  const q = [...L, ...R], m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(q.at(-1), q[0]); return `<path d="M${s[0].toFixed(1)},${s[1].toFixed(1)} ${q.map((p, i) => { const e = m(p, q[(i + 1) % q.length]); return `Q${p[0].toFixed(1)},${p[1].toFixed(1)} ${e[0].toFixed(1)},${e[1].toFixed(1)}`; }).join(" ")}Z" fill="${fill}" stroke="#141a22" stroke-width="7"/>`; };
function beast(t, floor, alive) {
  const body = (o) => (alive ? chain(t, o) : chain(0, { ...o, root: () => o.root(t), aim: () => o.aim(t), bend: () => 0, wave: {}, }));
  const sp = body({ root: () => [330, floor - 190], aim: aimAt, len: [130, 120, 100], bend: (s) => (aimAt(s) + 20) * -0.9, wave: { amp: 3, hz: 0.45 } }), hd = sp.at(-1);
  const te = body({ root: () => [760, floor], aim: (s) => -90 + (aimAt(s) + 20) * 0.9, len: Array(9).fill(62), bend: (s) => 40 - (aimAt(s) + 20) * 1.6, hz: 1.5, late: 0.045, wave: { amp: 9, hz: 0.4 } });
  return limb([{ x: 330, y: floor - 190, ang: -90 }, { x: 330, y: floor, ang: 90 }].map((p, i) => ({ ...p, ang: 90 })), 46, 30, "#2f4552") + limb(sp, 74, 40, "#3f5b69")
    + `<g transform="translate(${hd.x.toFixed(1)},${hd.y.toFixed(1)}) rotate(${(hd.ang + 20).toFixed(1)})"><ellipse rx="86" ry="54" cx="46" fill="#3f5b69" stroke="#141a22" stroke-width="7"/><circle cx="66" cy="-14" r="11" fill="#ffd66b"/></g>` + limb(te, 44, 8, "#7a3f4d");
}
const LABEL = [["BEFORE", 90], ["AFTER", 1010]].map(([s, y]) => `<text x="540" y="${y}" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="52" fill="#3a2f26">${s}</text>`).join("");
const shadow = (x, y, k) => `<ellipse cx="${x.toFixed(1)}" cy="${y}" rx="${(0.9 * k).toFixed(1)}" ry="${(0.1 * k).toFixed(1)}" fill="#000" opacity="0.18"/>`;
export const sceneAt = (t) => SCENES.find((s) => t < s.at + s.dur - 1e-6) ?? SCENES.at(-1);
export function draw(t) {
  resetIds();
  const sc = sceneAt(t), u = Math.max(0, t - sc.at), rows = [];
  if (only !== "after") rows.push([F1, false]);
  if (only !== "before") rows.push([F2, true]);
  let g = "";
  for (const [fl, alive] of rows) {
    logSurface({ id: `floor${fl}`, a: [0, fl], b: [W, fl] });
    if (sc.beast) g += beast(u, fl, alive);
    sc.who.forEach((m, i) => { const s = alive ? m.L(u) : m.f(u), x = m.x + s.x * m.k, pose = i === sc.talk ? { ...s.pose, expr: { ...(typeof s.pose.expr === "object" ? s.pose.expr : {}), state: "talk", talk: say(u) } } : s.pose;
      const person = alive || only ? m.person : { ...m.person, owner: m.person.owner + "0" };
      g += shadow(x, fl, m.k) + drawLayered(person, pose, { x, y: fl, k: m.k, yaw: s.yaw, on: `floor${fl}` }); });
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#e9dcc6"/><rect y="${F1}" width="${W}" height="70" fill="#b99c78"/><rect y="${F2}" width="${W}" height="120" fill="#b99c78"/>${g}${only ? "" : LABEL}</svg>`;
}
