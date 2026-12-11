// Stock hold proof (base-v2 T4): reachTo / holdProp / carry (stock/hold.mjs). Three shots, one person each, plain wall + floor.
//   1 latch.woman   a woman reaches up to a door latch 0.3 hh past her comfortable reach (lean, then one step), grips it, slides it
//                   0.3 hh toward her over 1 s and lifts it; the latch is drawn from her hand (holdProp) while she holds it
//   2 lantern.man   a man carries a lantern in the near hand through stand, A.walk(), A.turn() (carry): the lantern is pinned to
//                   the hand every frame
//   3 handset.child a child picks a handset off a table (restOn), raises it to the ear, puts it back and lets go
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/hold-board.mjs     (and armcheck / legcheck / contactcheck)
import { logProp, surface, restOn } from "../../../contacts.mjs";
import { torso, Ry, mv } from "../../../kit/skeleton.mjs";
import { makeStock, drawStock, resetIds } from "../stock.mjs";
import { actor, play } from "../actions.mjs";
import { reachTo, holdProp, carry } from "../hold.mjs";

export const W = 1080, H = 1920, FPS = 30, FLOOR = 1580;
const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const INK = "#2a1c22";
const woman = makeStock("woman", { owner: "ana" }), man = makeStock("man", { owner: "tomas" }), child = makeStock("child", { owner: "kid" });
const AW = actor(woman, { dir: 1 }), AM = actor(man, { dir: 1 }), AC = actor(child, { dir: 1 });
const KW = 88, KM = 84, KC = 92, XW = 300, XM = 170, XC = 250;

// ---- shot 1: latch. Hand weight ramps 0.8 s (a long reach: the elbow moves as fast as the hand) from t 0.3 (at the latch by 1.1), out 4.0 -> 4.8
const LATCH = { x0: 3.3, y: 6.4, slide: [1.6, 2.6], lift: [2.8, 3.5], r0: 0.2, r1: 4.9, ramp: 1.0 };   // world hh from the woman's rest spot / floor
const latchAt = (t) => [LATCH.x0 - 0.3 * ease((t - LATCH.slide[0]) / (LATCH.slide[1] - LATCH.slide[0])), LATCH.y + 0.25 * ease((t - LATCH.lift[0]) / (LATCH.lift[1] - LATCH.lift[0]))];
const latchHeld = (t) => t >= LATCH.r0 + LATCH.ramp && t <= LATCH.r1 - LATCH.ramp;
const latch = { id: "latch", grip: [0, 0], len: 100, draw: (x, y) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><rect x="-46" y="-9" width="100" height="18" rx="5" fill="#5a4a44" stroke="${INK}" stroke-width="3"/><rect x="-16" y="-17" width="22" height="34" rx="6" fill="#7a6458" stroke="${INK}" stroke-width="3"/></g>` };
const doorX = XW + 2.6 * KW;   // the door leaf, left edge
function shot1(t) {
  const st = reachTo(AW, AW.rest(t), "L", latchAt, { t, t0: LATCH.r0, t1: LATCH.r1, ramp: LATCH.ramp });
  const at = { x: XW + st.x * KW, y: FLOOR, k: KW, yaw: st.Y, on: "floor" };
  const lw = latchAt(t), lx = XW + lw[0] * KW, ly = FLOOR - lw[1] * KW;
  let back = `<rect x="${doorX}" y="560" width="330" height="${FLOOR - 560}" fill="#6b4a3a" stroke="${INK}" stroke-width="5"/>`;
  for (let i = 1; i < 3; i++) back += `<line x1="${doorX + 110 * i}" y1="560" x2="${doorX + 110 * i}" y2="${FLOOR}" stroke="${INK}" stroke-width="3" opacity="0.5"/>`;
  back += `<rect x="${XW + 2.5 * KW}" y="${FLOOR - 6.65 * KW - 8}" width="${1.3 * KW}" height="${0.25 * KW + 16}" fill="#3b2a24" opacity="0.55"/>`;   // the track the latch runs in
  const fig = drawStock(woman, st.pose, at);
  if (latchHeld(t)) { const h = holdProp(woman, st.pose, at, "L", latch); return { back, fig, front: h.svg, k: KW, x: at.x }; }
  logProp({ id: "latch", at: [lx, ly], grip: [lx, ly], free: "bolted to the door (slides in its track)" });
  return { back, fig, front: latch.draw(lx, ly), k: KW, x: at.x };
}

// ---- shot 2: lantern. Carried in the near hand (dir +1: R) from the first frame through stand, walk, turn
const lantern = { id: "lantern", grip: [0, 0], len: 80, draw: (x, y) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle cx="0" cy="-8" r="12" fill="none" stroke="${INK}" stroke-width="4"/><path d="M-22 4 H22 L26 72 H-26 Z" fill="#f0c060" stroke="${INK}" stroke-width="4"/><rect x="-30" y="72" width="60" height="9" fill="#4a3a30" stroke="${INK}" stroke-width="3"/><rect x="-12" y="18" width="24" height="40" fill="#fff4b8" opacity="0.8"/></g>` };
const LC = carry(AM, [AM.stand(0.6), AM.walk(), AM.turn()], "R", lantern);
function shot2(t) {
  const s = LC.play(t), at = { x: XM + s.x * KM, y: FLOOR, k: KM, yaw: s.yaw, on: "floor" };
  const fig = drawStock(man, s.pose, at), h = LC.hold(man, s, at);
  return { back: "", fig, front: h.svg + `<circle cx="${(h.x).toFixed(1)}" cy="${(h.y + 40).toFixed(1)}" r="110" fill="#ffd070" opacity="0.14"/>`, k: KM, x: at.x };
}

// ---- shot 3: handset on a table (top 2.75 hh at x 1.3 .. 3.9), the near (R) hand
const TB = { top: 2.75, a: 0.5, b: 2.7 }, HX = 1.15;
const handset = { id: "handset", grip: [0, 0], len: 104, base: [0, 11], draw: (x, y, rot) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})"><rect x="-52" y="-8" width="104" height="19" rx="9" fill="#5a6e80" stroke="${INK}" stroke-width="3"/><rect x="-60" y="-15" width="26" height="30" rx="9" fill="#5a6e80" stroke="${INK}" stroke-width="3"/><rect x="34" y="-15" width="26" height="30" rx="9" fill="#5a6e80" stroke="${INK}" stroke-width="3"/></g>` };
const earW = (() => { const T = torso(AC.rest(0).pose, child.fig.P), p = mv(Ry(AC.rest(0).Y), [T.head[0] - 0.5, T.head[1] - 0.12, T.head[2]]); return [p[0] - 0.1, p[1], 0]; })();
const H3 = { r0: 0.3, up: [1.2, 2.2], down: [3.9, 4.9], r1: 5.6, ramp: 0.7 };
const tableGripW = () => [HX, TB.top + 11 / KC];   // grip world (hh): the handset's grip sits on its base + 14 px (base [0, 11])
const handAt = (t) => ease((t - H3.up[0]) / (H3.up[1] - H3.up[0])) * (1 - ease((t - H3.down[0]) / (H3.down[1] - H3.down[0])));   // 0 table .. 1 ear
const handsetTarget = (t) => { const g = tableGripW(), a = handAt(t); return [g[0] + (earW[0] - g[0]) * a, g[1] + (earW[1] - g[1]) * a]; };
const handsetHeld = (t) => t >= H3.r0 + H3.ramp && t <= H3.r1 - H3.ramp;
function shot3(t) {
  const st = reachTo(AC, AC.rest(t), "R", handsetTarget, { t, t0: H3.r0, t1: H3.r1, ramp: H3.ramp, touch: { id: "kid" } });
  const at = { x: XC + st.x * KC, y: FLOOR, k: KC, yaw: st.Y, on: "floor" };
  const tx = (v) => XC + v * KC, top = FLOOR - TB.top * KC;
  let back = `<rect x="${tx(TB.a)}" y="${top}" width="${(TB.b - TB.a) * KC}" height="16" fill="#8a5a3a" stroke="${INK}" stroke-width="4"/>`;
  for (const lx of [TB.a + 0.2, TB.b - 0.3]) back += `<rect x="${tx(lx)}" y="${top + 16}" width="14" height="${FLOOR - top - 16}" fill="#6a4128" stroke="${INK}" stroke-width="3"/>`;
  const tbl = surface("table", [tx(TB.a), top], [tx(TB.b), top]);
  const fig = drawStock(child, st.pose, at);
  if (handsetHeld(t)) {
    const a = handAt(t), h = holdProp(child, st.pose, at, "R", { ...handset, rot0: -78 * a });
    return { back, fig, front: h.svg, k: KC, x: at.x };
  }
  const r = restOn({ id: "handset", on: tbl, x: tx(HX), base: handset.base, grip: handset.grip });
  return { back, fig, front: handset.draw(r.x, r.y, 0), k: KC, x: at.x };
}

const SHOTS = [
  { id: "latch.woman", dur: 5.4, f: shot1, k: KW },
  { id: "lantern.man", dur: LC.dur + 0.3, f: shot2, k: KM },
  { id: "handset.child", dur: 6.0, f: shot3, k: KC },
];
export const TIMELINE = []; let acc = 0;
for (const s of SHOTS) { TIMELINE.push({ id: s.id, at: +acc.toFixed(3), end: +(acc + s.dur).toFixed(3) }); s.at = acc; acc += s.dur; }
export const DUR = +acc.toFixed(3);
export const shotAt = (t) => SHOTS.find((s) => t < s.at + s.dur) ?? SHOTS.at(-1);

export function draw(t) {
  resetIds();
  const sh = shotAt(t), u = Math.min(t - sh.at, sh.dur - 1e-6);
  surface("floor", [0, FLOOR], [W, FLOOR]);
  const r = sh.f(u);
  const shadow = `<ellipse cx="${r.x.toFixed(1)}" cy="${FLOOR}" rx="${(0.9 * sh.k).toFixed(1)}" ry="${(0.1 * sh.k).toFixed(1)}" fill="#000" opacity="0.2"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#d8c9b0"/><rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="#8f7a62"/><line x1="0" y1="${FLOOR}" x2="${W}" y2="${FLOOR}" stroke="${INK}" stroke-width="4"/>${r.back}${shadow}${r.fig}${r.front}</svg>`;
}
