// Set part: DOOR HARDWARE of the rawhead-room's yard door (K5, 11 Dec 2026, Jersey Devil): bar + two brackets, the horseshoe on its nail, the gap line under the door.
// ============================== USAGE ==============================
//   import { doorHardware } from "./folklore/sets/parts/door.mjs";
//   LK.mood(threat) first (the caller owns resetIds + mood + grade). Draw the result AFTER the room (RS.room back) and BEFORE people / the bed cover; the door leaf itself comes from the room (yard 0).
//   const d = doorHardware(cam, { bar, bounce, jump, shoe: { slip, swing, off, lean }, bow, gapLight, T, seed });
//   d.svg      the hardware (two brackets, the bar, the nail, the horseshoe, the gap strip), painter-ordered
//   d.anchors  screen px { x, y, s } (s = px per cm there; null when behind the camera) for hands:
//              barW (the W end), barE (the E end), barGrip (the peg a hand lifts the bar by, 30 cm from the W end, on the bar's FRONT), bracketW, bracketE,
//              nail (the nail head, plan [80, 396.5, 182]), hole (the shoe's hang hole), shoeL / shoeR (the two branch centres, 9 cm above the hole: 8.9 cm = 0.35 hh apart, where two mittens take it),
//              shoeTop (the shoe's top centre), gapA / gapB (the gap line ends, floor level at x 40 / 120), gapMid, and bar = { deg, pivot [x, h], tip [x, h], y } in plan cm (barW / barE are the screen points).
// cam        any room camera: project([x, y, h]) -> { x, y, s }, depth([x, y, h]); plan cm, x east, y south (the door is in the S wall y = 400, x 40-120, h 0-180, hinge E), h up.
// o.bar      0..1 (default 0): 0 = IN both brackets (barred, horizontal, h 90); 0..0.5 = the bar swings up about its W end to UPRIGHT at 0.5 (barPose's ease, `half` = ~0.25 is 45 deg, the E end clear of its bracket);
//            0.5..1 = the W end lets go and the bar slides down to LEAN against the wall at the door's W edge (80 deg, foot on the floor at x 8) = OUT.
// o.bounce   deg (0): when the bar is in (angle < 5 deg) the E end sits up by this much (the drop's rebound; glory barPose bounce).
// o.jump     cm (0): when the bar is in, the whole bar lifts this much off its brackets (the kick: glory barPose jump; 2-5 cm).
// o.shoe     { slip 0..1 (0): drops the shoe 6 cm and tilts it 25 deg about the nail, lean +1 | -1 (default -1: the top leans west, away from the hinge), swing deg (0): extra pendulum swing about the nail,
//              off false: true = the shoe is gone, only the nail stays (shot 23 after the rip) }
// o.bow      0..0.06 (0): the leaf bows into the room under the push: the BAR bends toward the room by bow x 80 cm at its middle (max 4.8 cm); the leaf itself is the bank's (K4 may bow it)
// o.gapLight 0..1 (0): the fire's line in the 6 cm gap: a warm bright line along the threshold, a warm rim on the leaf's lower edge, a warm sliver on the floor just inside. 0 = the gap is a dark strip
//            (the yard: M.crack). The strip x 40-120 x h 0-6 is ALWAYS drawn (the leaf from the bank has no gap).
// Sizes (cm): bar 130 x 7 x 6 (x 15..145 when in; centre h 90; the front face at y 391, back 397); brackets 18 wide x 20 high, 9 deep (W at x 15-33, E at x 127-145);
//             horseshoe 12 x 13.5 (props/jersey-devil.mjs, 7 holes), plane y 398; nail at (80, 400, 182), head at y 396.5.
// Deterministic: no random, no clock.
import { LK } from "../../../legend-rawhead-look.mjs";
import { drawShoe } from "../../props/jersey-devil.mjs";
import { n, mix } from "../../look.mjs";

const INK = "#15152B", R = Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const E = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
export const DOOR = { x0: 40, x1: 120, h: 180, y: 400, gap: 6, nail: [80, 396.5, 182], bar: { len: 130, tall: 7, deep: 6, h: 90, x0: 15, front: 391, back: 397 } };

const pj = (c, p) => (c.depth(p) < 14 ? null : c.project(p));
const A = (q) => (q ? { x: q.x, y: q.y, s: q.s } : null);
const fillQ = (c, P, fill, o = {}) => {                       // a planar polygon in plan cm -> svg (null if any corner is behind the camera)
  const q = P.map((p) => pj(c, p)); if (q.some((v) => !v)) return "";
  const sw = o.sw ?? 1.6;
  return `<path d="M${q.map((v) => `${n(v.x)},${n(v.y)}`).join("L")}Z" fill="${fill}"${o.a != null ? ` opacity="${o.a}"` : ""} stroke="${o.ink === 0 ? "none" : INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
};
// a box prism from a front quad (4 plan points, clockwise as seen from the room) pushed back by dy (+y): draw the visible side faces, then the front
function prism(c, F, dy, fills, o = {}) {
  const B = F.map((p) => [p[0], p[1] + dy, p[2]]), cen = F.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4, a[2] + p[2] / 4], [0, 0, 0]), C = c.C;
  let s = "";
  for (let i = 0; i < 4; i++) {
    const a = F[i], b = F[(i + 1) % 4], e = [b[0] - a[0], 0, b[2] - a[2]], nn = [e[2], 0, -e[0]], mid = [(a[0] + b[0]) / 2, a[1] + dy / 2, (a[2] + b[2]) / 2];
    const out = (mid[0] - cen[0]) * nn[0] + (mid[2] - cen[2]) * nn[2] >= 0 ? nn : [-nn[0], 0, -nn[2]], tow = (C[0] - mid[0]) * out[0] + (C[2] - mid[2]) * out[2];
    if (tow > 0) s += fillQ(c, [a, b, B[(i + 1) % 4], B[i]], fills.side, { sw: o.sw });
  }
  return s + fillQ(c, F, fills.front, { sw: o.sw });
}

function bracket(c, x0, M, front) {            // back plate + two cheeks (front = the strap across the bar's front)
  const x1 = x0 + 18, h0 = 80, h1 = 100, Y = 399.4;
  if (!front) {
    let s = fillQ(c, [[x0 - 1.5, Y, h0 - 2], [x1 + 1.5, Y, h0 - 2], [x1 + 1.5, Y, h1 + 2], [x0 - 1.5, Y, h1 + 2]], mix(M.iron, M.crack, 0.25), { sw: 1.4 });
    for (const xc of [x0 + 0.2, x1 - 2.2]) s += prism(c, [[xc, 391, h0], [xc + 2, 391, h0], [xc + 2, 391, h1], [xc, 391, h1]], 8.4, { front: M.iron, side: mix(M.iron, M.crack, 0.4) }, { sw: 1.3 });
    return s;
  }
  return fillQ(c, [[x0 - 0.5, 390.2, 83], [x1 + 0.5, 390.2, 83], [x1 + 0.5, 390.2, 97], [x0 - 0.5, 390.2, 97]], M.iron, { sw: 1.5 })
    + [x0 + 3, x1 - 3].map((xc) => { const q = pj(c, [xc, 389.8, 90]); return q ? `<circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(Math.max(1.4, 0.8 * q.s))}" fill="${mix(M.iron, "#ffffff", 0.35)}" stroke="${INK}" stroke-width="1"/>` : ""; }).join("");
}

export function doorHardware(c, o = {}) {
  const M = LK.M, B = DOOR.bar, u = clamp(o.bar ?? 0), bow = clamp(o.bow ?? 0, 0, 0.06), shoe = { slip: 0, swing: 0, off: false, lean: -1, ...(o.shoe ?? {}) };
  // ---- the bar: pivot (W end) + angle
  let deg, px, ph;
  if (u <= 0.5) { deg = 90 * E(u / 0.5); px = B.x0; ph = B.h; }
  else { const p = E((u - 0.5) / 0.5); deg = 90 - 10 * p; px = lerp(B.x0, 8, p); ph = lerp(B.h, 3.5, p); }
  if (deg < 5) deg += clamp(o.bounce ?? 0, 0, 20) * (1 - deg / 5);
  if (deg < 4) ph += o.jump ?? 0;
  const L = B.len, ca = Math.cos(deg * R), sa = Math.sin(deg * R), tipX = px + L * ca, tipH = ph + L * sa;
  const nx = -sa, nh = ca;                                // the bar's up-normal in (x, h)
  let svg = bracket(c, B.x0, M, false) + bracket(c, B.x0 + 112, M, false);
  // ---- the horseshoe + nail (drawn before the bar: the bar swings in front of the wall)
  const nl = DOOR.nail;
  const nailQ = pj(c, nl);
  svg += fillQ(c, [[nl[0] - 0.5, 399.9, nl[2] - 0.5], [nl[0] + 0.5, 399.9, nl[2] - 0.5], [nl[0] + 0.5, 396.5, nl[2] + 0.5], [nl[0] - 0.5, 396.5, nl[2] + 0.5]], M.iron, { ink: 0 });
  let hole = null, shoeL = null, shoeR = null, shoeTop = null;
  if (!shoe.off) {
    const th = (shoe.lean * 25 * clamp(shoe.slip) + (shoe.swing ?? 0)) * R, cs = Math.cos(th), sn = Math.sin(th), drop = 6 * clamp(shoe.slip), Ys = 398;
    // local (u right as seen from the room = -x, v up) -> plan: the room looks S, so screen-right is WEST (-x)
    const at = (u_, v_) => { const ru = u_ * cs - v_ * sn, rv = u_ * sn + v_ * cs; return [nl[0] - ru, Ys, nl[2] + rv - drop]; };
    const s0 = pj(c, at(0, 0)), s1 = pj(c, at(0, 5));
    const sc = s0 ? s0.s : 1;
    svg += drawShoe((uu, vv) => { const q = pj(c, at(uu, vv)); return q ? [q.x, q.y] : [0, 0]; }, sc, M);
    // a nail head in front of the shoe
    if (nailQ) svg += `<circle cx="${n(nailQ.x)}" cy="${n(nailQ.y)}" r="${n(Math.max(1.8, 0.75 * nailQ.s))}" fill="${mix(M.iron, "#ffffff", 0.25)}" stroke="${INK}" stroke-width="1.2"/>`;
    hole = A(s0); shoeL = A(pj(c, at(-4.5, 9))); shoeR = A(pj(c, at(4.5, 9))); shoeTop = A(pj(c, at(0, 15.35)));
    void s1;
  } else if (nailQ) svg += `<circle cx="${n(nailQ.x)}" cy="${n(nailQ.y)}" r="${n(Math.max(1.8, 0.75 * nailQ.s))}" fill="${mix(M.iron, "#ffffff", 0.25)}" stroke="${INK}" stroke-width="1.2"/>`;
  // ---- the bar (N segments when it bows)
  const N = bow > 0.001 ? 8 : 1, dyAt = (t) => -bow * 80 * Math.sin(Math.PI * clamp(t)) * (deg < 6 ? 1 : 0);
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N;
    const P = (t, side) => [px + L * t * ca + nx * side * B.tall / 2, B.front + dyAt(t), ph + L * t * sa + nh * side * B.tall / 2];
    const seg = [P(t0, 1), P(t1, 1), P(t1, -1), P(t0, -1)];
    svg += prism(c, seg, B.deep, { front: i % 2 ? M.wood : mix(M.wood, M.woodT ?? M.wood, 0.25), side: mix(M.woodT ?? M.wood, M.crack, 0.25) }, { sw: 1.5 });
  }
  const along = (t, side = 0, y = B.front) => [px + L * t * ca + nx * side, y + dyAt(t), ph + L * t * sa + nh * side];
  const sq = (p) => pj(c, p);
  // iron bands + the grip peg on the front face
  for (const t of [0.07, 0.92]) { const a = sq(along(t, 3.8, B.front - 0.15)), b = sq(along(t, -3.8, B.front - 0.15)); if (a && b) svg += `<path d="M${n(a.x)},${n(a.y)}L${n(b.x)},${n(b.y)}" stroke="${INK}" stroke-width="${n(Math.max(3, 1.7 * a.s))}" stroke-linecap="butt"/><path d="M${n(a.x)},${n(a.y)}L${n(b.x)},${n(b.y)}" stroke="${M.iron}" stroke-width="${n(Math.max(1.6, 1.1 * a.s))}"/>`; }
  const gripT = 30 / L, gp = sq(along(gripT, 0, B.front - 1.8));
  if (gp) svg += `<circle cx="${n(gp.x)}" cy="${n(gp.y)}" r="${n(Math.max(2.4, 2.1 * gp.s))}" fill="${M.wood}" stroke="${INK}" stroke-width="1.6"/><circle cx="${n(gp.x - 0.6 * gp.s)}" cy="${n(gp.y - 0.6 * gp.s)}" r="${n(Math.max(1, 0.8 * gp.s))}" fill="${mix(M.wood, "#ffffff", 0.35)}" opacity="0.7"/>`;
  // straps over the bar: W always (the bar's hinge), E only while the bar is in it
  svg += bracket(c, B.x0, M, true);
  if (u < 0.02 && deg < 6) svg += bracket(c, B.x0 + 112, M, true);
  // ---- the gap under the door: dark strip + the fire's lines
  const g = clamp(o.gapLight ?? 0), D = DOOR, Yg = D.y - 0.2;
  svg += fillQ(c, [[D.x0, Yg, 0], [D.x1, Yg, 0], [D.x1, Yg, D.gap], [D.x0, Yg, D.gap]], mix(M.crack, "#2A3048", 0.35), { ink: 0 });
  if (g > 0.02) {
    svg += fillQ(c, [[D.x0, Yg - 0.05, 0], [D.x1, Yg - 0.05, 0], [D.x1, Yg - 0.05, 1.3], [D.x0, Yg - 0.05, 1.3]], M.flame, { ink: 0, a: n(0.35 + 0.6 * g) })
      + fillQ(c, [[D.x0, Yg - 0.05, 0], [D.x1, Yg - 0.05, 0], [D.x1, Yg - 0.05, 0.5], [D.x0, Yg - 0.05, 0.5]], M.flameCore, { ink: 0, a: n(0.7 * g) })
      + fillQ(c, [[D.x0, Yg - 0.05, D.gap - 0.7], [D.x1, Yg - 0.05, D.gap - 0.7], [D.x1, Yg - 0.05, D.gap], [D.x0, Yg - 0.05, D.gap]], M.glowFire, { ink: 0, a: n(0.55 * g) })
      + fillQ(c, [[D.x0 + 4, 392, 0.05], [D.x1 - 4, 392, 0.05], [D.x1 - 1, 399.9, 0.05], [D.x0 + 1, 399.9, 0.05]], M.glowFire, { ink: 0, a: n(0.28 * g) });
  }
  const anchors = {
    barW: A(sq([px, B.front, ph])), barE: A(sq([tipX, B.front, tipH])), barGrip: A(gp ? { ...gp, z: 0 } : null), bracketW: A(sq([B.x0 + 9, 391, 90])), bracketE: A(sq([B.x0 + 121, 391, 90])),
    nail: A(nailQ), hole, shoeL, shoeR, shoeTop, gapA: A(sq([D.x0, D.y, 0])), gapB: A(sq([D.x1, D.y, 0])), gapMid: A(sq([(D.x0 + D.x1) / 2, D.y, D.gap / 2])),
    bar: { deg, pivot: [px, ph], tip: [tipX, tipH], y: B.front },
  };
  return { svg, anchors };
}
