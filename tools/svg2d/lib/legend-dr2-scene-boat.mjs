// Wake the dead: shots 6, 7, 9, 10, 11, 12: the boathouse (composer BOAT, 24 Dec 2026).
// ============================== USAGE ==============================
//   import * as SC from "./legend-dr2-scene-boat.mjs";     HAS = shot numbers / shot + framing;   draw(shot, t, x) -> svg body without mood / grade / vignette / grain (x = the kit of board.mjs)
//   One function per framing: PIC[name](state) with plain numbers; stateOf(shot, t, x) types the motion (seconds of the shot, words of the voice). Pure functions of t.
//   PIC names: "6" "7" "9A" "9B" (also draws 10: the same picture, the same clock b.tau = seconds since ALL shells open) "11A" "11B" "12A" "12B".
// ===================================================================
import * as DR from "./legend-dr2-look.mjs";
import * as DP from "./legend-dr2-plan.mjs";
import * as SH from "./legend-dr2-shore.mjs";
import * as DX from "./legend-dr2-props.mjs";
import * as B from "./folklore/cast/dr2-draug.mjs";
import * as P from "./folklore/base/people/draug.mjs";
import { DR_MOVES as N } from "./folklore/base/moves-draug.mjs";
import { resetIds } from "./folklore/base/figure.mjs";
const { M, E, clamp, lerp, hash, mix } = DR, { HH } = P;
export const HAS = [6, 7, "9A", "9B", 10, "11A", "11B", "12A", "12B"];

// ---------------------------------------------------------------- small tools
const f1 = (v) => Math.round(v * 10) / 10;
const soft = (a, b, x) => { const u = clamp((x - a) / (b - a || 1e-9)); return u * u * (3 - 2 * u); };
const out3 = (u) => 1 - (1 - clamp(u)) ** 3, in2 = (u) => clamp(u) ** 2;
const keys = (K, t, e = (u) => u * u * (3 - 2 * u)) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, p] = K[i - 1], [b, q] = K[i]; return p + (q - p) * (K[i][2] ?? e)((t - a) / (b - a)); } return K[K.length - 1][1]; };
const scr = (s) => (s ? `<g style="mix-blend-mode:screen">${s}</g>` : ""), g = (tr, s) => `<g transform="${tr}">${s}</g>`;
const once = new Map(), mk = (key, f) => { if (!once.has(key)) once.set(key, f()); return once.get(key); };   // a move is built once
const liv = () => P.makeLiv({ feet: "boots" }), ola = () => P.makeOla({ cap: false, vest: false });
const st = (cam, x, z, y = 0) => { const q = DP.at(cam, x, y, z); return { x: q.x, y: q.y, m: q.m }; };
const put = (move, t, cam, x, z, yaw, o = {}) => { const q = DP.at(cam, x, o.y ?? 0, z); return P.putAt(move.at(t), { x: q.x, y: q.y, m: o.m ?? q.m, yaw, tilt: o.tilt ?? clamp((cam.h - 0.7) / q.Z, 0.02, 0.6) }); };
const camOf = (move, ref, xyk, yaw, tilt = 0.08) => P.camAt(move.at(ref).people[0], xyk, { yaw, tilt });       // the head stands at x, y, k at the moment ref; afterwards the person moves in a camera that stays
const bowlArt = (o = {}) => (p) => { const b = DX.bowl({ x: p.x, y: p.y - 0.05 * p.k / HH, m: p.k / HH, t: 1, tilt: p.tilt, full: o.full ?? (p.full ? 1 : 0), steam: 0, seen: o.seen ?? "side" }); return b.svg + (b.front ?? ""); };
const steamAt = (q, m, t, o = {}) => DX.steam({ x: q.x, y: q.y, w: (o.w ?? 0.17) * m, h: (o.h ?? 0.4) * m, t, a: o.a ?? 0.8, col: o.col ?? "#ffffff", seed: o.seed ?? 2 });
const jolt = (s, A, f = 12) => { const u = s * 30 / f; if (u < 0 || u >= 1) return [0, 0]; const e = (1 - u) ** 2 * A; return [e * Math.sin(s * 118), e * Math.cos(s * 97)]; };   // s = seconds since the blow
const flakes = (t, n, o = {}) => {   // falling snow, three sizes, wind to the right
  let a = "", b = ""; for (let i = 0; i < n; i++) { const h = hash(i * 3.7 + (o.seed ?? 1)), z = 0.5 + hash(i * 1.9), v = (110 + 130 * z) * (o.v ?? 1), y = ((h * 2300 + t * v) % 2100) - 90, x = ((hash(i * 7.3) * 1300 + t * (o.wind ?? 40) * z + 26 * Math.sin(t * 1.1 + i)) % 1240) - 80, r = (o.r ?? 3.4) * z ** 1.6; const c = `M${f1(x - r)},${f1(y)}a${f1(r)},${f1(r)} 0 1 0 ${f1(2 * r)},0a${f1(r)},${f1(r)} 0 1 0 ${f1(-2 * r)},0z`; if (z > 1.05) a += c; else b += c; }
  return `<path d="${b}" fill="${M.snow}" opacity=".7"/><path d="${a}" fill="${M.snowL}" opacity=".95"/>`;
};

const PIC = {}, STATE = {};
// ================================================================ 6: from above, tiny, in his tracks
STATE[6] = (t, x) => ({ t, s: x.s, i: 5.0 + x.s / 0.66, u: x.u });
PIC[6] = ({ t, s, i, u }) => {
  const cam = DP.cam("PATH", { dz: 1.0 * u, zoom: 1.1 + 0.08 * u, px: 420, py: 760 }), S = SH.path(t, { cam, glow: 0.35, back: 0, lights: 0.4 }), q = S.at("step", i);
  // the real man on his barrel, seen through the land door (the stand-in of the set hangs in the air)
  const c = [[-1.08, 0], [1.08, 0], [1.08, 2.86], [-1.08, 2.86]].map(([X, Y]) => DP.at(cam, X, Y, 0)), id = DR.uid("ld"), w = st(cam, 0.1, 3.4), D = B.draug("seat", { ...w, m: w.m * 0.98, t, dark: 0.35, lod: 1, glow: 0.5 }), man = `<clipPath id="${id}"><path d="M${c.map((p) => f1(p.x) + "," + f1(p.y)).join("L")}Z"/></clipPath><g clip-path="url(#${id})">${SH.shadowUnder(cam, 0.1, 3.4, 1.5)}${D.back}${D.front}${D.hands}${scr(D.light)}</g>`;
  const V = P.putAt(mk("w6", () => N.holdBowl({ a: liv(), walk: true, T: 0.66, bowl: bowlArt({ seen: "above" }), face: { expr: "curious" } })).at(s), { x: q.x, y: q.y, m: q.m, yaw: 172, tilt: 0.5 });
  return S.back + man + V.svg + steamAt(V.at.steam, q.m, t, { h: 0.7 }) + S.mid + S.front + S.light + flakes(t, 90);
};
// ================================================================ 7: he fills the door; she asks
STATE[7] = (t, x) => { const c = (x.word("L06", "cold?") ?? x.t0 + 2.2) - x.t0; return { t, s: x.s, lift: soft(c - 0.35, c + 0.2, x.s), up: soft(0.1, 0.9, x.s), push: x.u, talk: x.talk("L06", t) }; };
const ST7 = { lift: 0, up: 0, talk: 0 };                                  // what the move of 7 / 9A reads (set before every .at: no state between frames)
const hold7 = () => mk("h7", () => N.holdBowl({ a: liv(), lift: () => ST7.lift, look: () => ST7.up, bowl: bowlArt(), face: () => ({ expr: "polite", talk: ST7.talk }) }));
PIC[7] = ({ t, lift, up, push, talk, tight = 0, rise = null, drip = 0.6, pour = 1, water = 1 }) => {
  const z = lerp(1.14, 1.24, push) + tight, cam = DP.cam("BACK", { zoom: z, px: 330, py: 1420 }); if (rise !== null) cam.hy += 150 * soft(0.3, 1.0, rise);
  const S = SH.boat(cam, t, { wetFloor: 0.8, drip, door: 0 }), dq = { ...st(cam, 0.25, 3.9), t }, d = rise === null ? B.draug("seat", { ...dq, pour }) : B.draug("rise", { ...dq, u: rise, pour });
  Object.assign(ST7, { lift, up, talk }); const V = put(hold7(), t, cam, -0.62, 3.05, 142), m = st(cam, -0.62, 3.05).m; void water;
  return S.back + d.back + d.front + d.hands + S.mid + SH.shadowUnder(cam, -0.62, 3.05, 0.4) + V.svg + steamAt(V.at.steam, m, t) + S.front + S.light + scr(d.light);
};
// ================================================================ 9A: the water stops; he rises and rises
STATE["9A"] = (t, x) => { const L = x.f1 - x.f0; return { t, lift: 1, up: soft(0.25, L * 0.8, x.s), push: 1, talk: 0, tight: 0.24 * soft(0.2, L, x.s), rise: keys([[0.38, 0], [L * 0.62, 0.62], [L + 0.1, 1]], x.s), drip: 0.35, pour: 1 - soft(0.08, 0.24, x.s) }; };
PIC["9A"] = PIC[7];
// ================================================================ 9B + 10: he bends down over her; the kelp parts; ALL open
//  tau = seconds since all shells open (< 0 in 9B)
STATE["9B"] = (t, x) => {
  const T10 = x.T[10], tau = t - T10 - 0.15, b0 = x.shot === 9 ? x.f0 : null, no = x.word("L07", "no") ?? T10 - 1.6, end = x.voEnd("L07") ?? T10 - 0.8;
  const s = b0 === null ? 9 : t - b0;   // seconds since the cut to the face
  return { t, tau, s, bend: keys([[0, 0.3], [0.95, 0.94], [1.35, 1]], s), part: soft(no - 0.35, no + 0.5, t), claw: keys([[0.7, 0], [1.9, 0.62], [2.8, 0.8]], s) + 0.2 * out3(tau / 0.16) + 0.12 * soft(0.5, 1.5, tau), twitch: tau < 0 ? soft(end + 0.16, end + 0.24, t) * (1 - 0.55 * soft(end + 0.3, end + 0.45, t)) : 0, open: clamp(tau / 0.17),
    near: keys([[0.02, 0], [0.24, 0.8, out3], [1.55, 1]], tau), creep: soft(1.2, 3, s), stare: soft(0.42, 0.52, tau) };
};
const H9 = { v: {} }, hold9 = () => mk("h9", () => N.holdBowl({ a: liv(), lift: () => H9.v.lift, look: () => H9.v.look, bowl: bowlArt(), face: () => H9.v.face }));
PIC["9B"] = (q) => {
  const { t, tau, bend, part, claw, twitch, open, near, stare, creep } = q, on = clamp(open * 1.2), J = jolt(tau, 30), hit = soft(0.04, 0.16, tau);
  const cam = DP.cam("FACE", { zoom: 1 + 0.03 * creep }), S = SH.boat(cam, t, { wetFloor: 1, glow: 0.4 * on, drip: 0.4, barrel: false });
  // she shrinks away from it: sinks and leans back, the bowl comes down
  const face = { expr: { from: "awe", to: "fright", u: hit }, sea: on, seaFrom: 1, look: [0.5, -0.7] };
  H9.v = { lift: 0.55, look: 1, face }; const c9 = camOf(hold9(), 0, [262, 1345, 235], 96), c10 = { ...c9 }; H9.v = { lift: 0.55 - 0.25 * soft(0.05, 0.3, tau), look: lerp(0.55, 1, soft(0.3, 1, bend)), face };
  const V = P.putAt(hold9().at(tau), { cam: c10 }), m = 235 / 0.21, eye = [345, 1330], k = lerp(770 + 40 * creep, 1010, near), fx = lerp(612, 640, near), fy = lerp(700 + 14 * creep, 742, near) + 5 * Math.sin(t * 1.1);
  const tip = [lerp(-190, 128, claw), lerp(980, 1205, claw) + 4 * Math.sin(t * 2.3)];
  const d = B.draug("turnBend", { x: 720, y: 1780, m: 610, u: bend, face: [fx, fy], k, part, open: open || 0, twitch, hand: claw > 0.01 ? tip : undefined, handU: clamp(claw * 3), look: [lerp(900, eye[0], stare), lerp(300, eye[1], stare)], t, glow: 0.1 + 0.2 * on });
  const col = mix("#ffffff", E.sea, on), sh = `translate(${f1(J[0] + 18 * hit)} ${f1(J[1] + 10 * hit)})`;
  return g(`translate(${f1(J[0] - 22)} ${f1(J[1] - 38)}) scale(1.04)`, S.back + S.light + d.back + d.front + d.hands + g(sh, V.svg + steamAt(V.at.steam, m, t, { h: 0.5, col })) + S.mid + S.front + scr(d.light));
};
STATE[10] = STATE["9B"]; PIC[10] = PIC["9B"];
// ================================================================ 11A: the hand closes round mitten and bowl, almost kindly
STATE["11A"] = (t, x) => ({ t, s: x.s, L: x.f1 - x.f0 });
const H11 = { v: {} }, hold11 = () => mk("h11", () => N.holdBowl({ a: liv(), lift: 0.35, bowl: bowlArt(), face: () => H11.v }));
PIC["11A"] = ({ t, s, L }) => {
  const cam = DP.cam("FACE", { zoom: 1.2 + 0.05 * s / L }), S = SH.boat(cam, t, { wetFloor: 1, glow: 0.5, barrel: false }), tug = in2((s - (L - 0.28)) / 0.28);
  H11.v = { expr: "fright", sea: 0.45, seaFrom: 1, look: s < 0.75 ? [0.6, -0.5] : [0.5, 0.5] }; const V = P.putAt(hold11().at(s), { cam: camOf(hold11(), 0, [300 + 60 * tug, 900 + 14 * tug, 350], 62) }), b = V.at.bowl, m = 350 / 0.21;
  const r = soft(0.1, 0.85, s), h = [lerp(1210, b.x + 70, r), lerp(b.y + 330, b.y - 10, r)];
  const d = B.draug("take", { x: 1010 + 40 * tug, y: 2300, m: 780, t, u: soft(0.7, 1.2, s), hand: h, aim: lerp(200, 172, r), part: 1, open: 1, look: [330, 900], lean: 0.2 + 0.03 * Math.sin(t * 1.3), glow: 0.2 });
  return S.back + S.light + d.back + scr(d.light) + V.svg + d.front + d.hands + steamAt(V.at.steam, m, t, { col: E.sea, a: 0.55 }) + S.front;
};
// ================================================================ 11B: to the sea; Ola in the side door
STATE["11B"] = (t, x) => { const s = t - x.f0, al = x.word("L08", "alone.") ?? x.f1 - 0.9; return { t, s, L: x.f1 - x.f0, ola: t - al }; };
const D11 = { sl: 0 }, drag = (bowl = true) => mk("dr" + bowl, () => N.dragged({ a: liv(), bowl: bowl ? bowlArt() : false, slide: () => D11.sl, hold: [-0.12, 2.35, 1.5] }));
PIC["11B"] = ({ t, s, L, ola: o }) => {
  const sf = B.surf(s * 1.15), go = 0.25 * Math.max(-0.15, sf.fwd), dx = 0.3, dz = 5.15, cam = { ...DP.cam("OUT"), x: 1.75, z: 2.7, h: 1.3, head: lerp(-38.5, -34.5, soft(0.3, 1.5, s)), f: 1300, hy: 960, cx: 540 }, S = SH.boat(cam, t, { wetFloor: 1, glow: 0.45, door: 1, glowAt: [0.9, 2, 5.6], him: 0, barrel: false });
  const dq = st(cam, dx + go * 0.3, dz + go), lx = dx - 0.62 + go * 0.3, lz = dz - 0.8 + go; D11.sl = s / L;
  const V = put(drag(), s, cam, lx, lz, 62), gp = V.at.grip, d = B.draug("take", { ...dq, t, u: 1, hand: [gp.x + 34, gp.y + 6], aim: 172, handScale: 0.85, turn: 35, wave: sf.p, sway: sf.sway, lean: 0.25 + 0.3 * sf.lean, part: 1, open: 1, glow: 0.35, look: [gp.x, gp.y - 100] });
  const O = o < -0.45 ? { svg: "" } : put(mk("r11", () => N.rush({ a: ola(), t0: 5, t1: 6, bowl: false })), 1.2 + o, cam, lerp(-2.75, -1.85, out3((o + 0.45) / 0.75)), 5.9, 60);
  return S.back + S.light + O.svg + SH.shadowUnder(cam, dx + go * 0.3, dz + go, 1.1) + d.back + SH.shadowUnder(cam, lx, lz, 0.45) + V.svg + d.front + d.hands + S.mid + S.front + scr(d.light);
};
// ================================================================ 12A: the snatch and the throw
STATE["12A"] = (t, x) => ({ t, s: x.s, L: x.f1 - x.f0, talk: x.talk("L09", t) });
const F12 = { talk: 0, has: true }, bowl12 = (p) => (F12.has ? bowlArt()(p) : "");
PIC["12A"] = ({ t, s, L, talk }) => {
  const cam = { ...DP.cam("OUT"), x: 1.75, z: 2.3, h: 1.05, head: -38, f: 1620 + 60 * s / L, hy: 1080, cx: 540 }, S = SH.boat(cam, t, { wetFloor: 1, glow: 0.45, door: 1, him: 0, barrel: false }); D11.sl = s / 2; F12.talk = talk;
  F12.has = s > 0.3; const V = put(drag(!F12.has), s, cam, -0.02, 4.75, 66), gp = V.at.grip, d = B.draug("take", { ...st(cam, 0.62, 5.5), t, u: 0.8, hand: [gp.x + 34, gp.y + 6], aim: 172, handScale: 0.85, part: 1, open: 1, glow: 0.35, look: [380, 1000] });
  const O = put(mk("r12", () => N.rush({ a: ola(), target: [0, 7.6, 4], bowl0: [0.05, 2.55, 1.75], bowl: bowl12, face: () => ({ talk: F12.talk }) })), s, cam, -0.6, 4.25, 66), p = thrown({ from: [O.at.rim.x, O.at.rim.y], to: [d.at.face[0], d.at.face[1]], u: clamp((s - 0.62) / (L - 0.6)) * 0.45, m: 620, t });
  return S.back + S.light + d.back + SH.shadowUnder(cam, -0.02, 4.75, 0.45) + V.svg + d.front + d.hands + SH.shadowUnder(cam, -0.6, 4.25, 0.5) + O.svg + p.svg + p.steam + S.mid + S.front + scr(d.light);
};
// ================================================================ 12B: the hit; all shut from the hit outward; the dark
// the hot porridge on his face: s = seconds since the hit, (x, y) = its middle, R = its size in px. One thick cream-white mass, three slow tongues, a streak of butter, thin steam from its edge; g 0..1 = he grinds: it trembles and drops fall
function hotPorridge({ x, y, R, s, t, g: gr }) {
  const cream = mix(M.porr, "#ffecc6", 0.9), sh = mix(cream, "#a07c5c", 0.58), deep = mix(cream, "#7c5c4c", 0.7), butter = mix(M.butter, "#ffd050", 0.9), w = 7, S = DX.smooth, e = out3(s / 0.16), run = 1 - Math.exp(-Math.max(0, s - 0.06) * 1.35), at = (a, b) => [x + a * R, y + b * R];
  // the mass: broad on top, heavy below
  const top = [[-1.36, 0.3], [-1.62, 0.02], [-1.34, -0.24], [-1.12, -0.6], [-0.72, -0.62], [-0.4, -0.98], [0.06, -1.06], [0.36, -0.8], [0.8, -0.84], [1.0, -0.5], [1.5, -0.42], [1.42, -0.02], [1.24, 0.3]];
  // the tongues: root x, half width, length, bend
  const T = [[-0.86, 0.25, 1.55, -0.16, 0], [0.1, 0.33, 2.35, 0.1, 0.02], [0.96, 0.22, 1.2, 0.2, 0.12]], tips = [], low = [];
  for (const [rx, hw, len, bend, late] of [...T].reverse()) {
    const l = len * clamp(run - late * (1 - run)) * (0.92 + 0.02 * Math.sin(t * 2.2 + rx * 5)), y0 = 0.42, c = (v) => rx + bend * v * v + 0.05 * Math.sin(v * 7 + rx * 3) * Math.min(1, l), neck = hw * lerp(1, 0.74, run), bulb = hw * lerp(1, 1.12, run), Y = (v) => y0 + 0.2 + l * v, n = 5, Rr = [], Ll = [];
    for (let i = 0; i <= n; i++) { const v = i / n, h = v < 0.62 ? lerp(hw * 1.25, neck, v / 0.62) : lerp(neck, bulb, (v - 0.62) / 0.38); Rr.push([c(v) + h, Y(v) - (i === n ? 0.05 : 0)]); Ll.unshift([c(v) - h, Y(v) - (i === n ? 0.05 : 0)]); }
    const tip = [c(1), Y(1) + bulb * 0.95]; tips.push({ p: tip, hw: bulb, c, Y, neck, l }); low.push(...Rr, [tip[0] + bulb * 0.62, tip[1] - bulb * 0.28], tip, [tip[0] - bulb * 0.62, tip[1] - bulb * 0.28], ...Ll, [rx - hw * 1.75, y0 + 0.12]);
  }
  low.pop(); const Q = [...top, ...low].map(([a, b], i) => at(a * lerp(0.62, 1, e) + 0.012 * gr * Math.sin(t * 61 + i), b * (b < 0.5 ? lerp(0.62, 1, e) : 1) + 0.012 * gr * Math.cos(t * 53 + i * 2))), d = S(Q, true, 0.52);
  // thrown out by the blow: thick strings and drops, gone after a third of a second
  let spl = ""; if (s < 0.42) for (let i = 0; i < 15; i++) { const h = hash(i * 3.3), a = -2.9 + 5.9 * (i + 1.7 * hash(i * 1.7)) / 16, v = 3.5 + 10 * hash(i * 5.1), q = s, r0 = 0.6 + 0.5 * hash(i * 9.1), X = Math.cos(a) * (r0 + v * q) * 1.15, Yy = Math.sin(a) * (r0 * 0.75 + v * q) + 15 * q * q, rr = (0.07 + 0.15 * h * h) * (1 - q / 0.46), vx = Math.cos(a), vy = Math.sin(a) + 5 * q, vl = Math.hypot(vx, vy) || 1, ux = vx / vl, uy = vy / vl, tl = rr * (5.5 - 7 * q); if (rr > 0.012) spl += S([[X + ux * rr, Yy + uy * rr], [X - uy * rr, Yy + ux * rr], [X - ux * tl, Yy - uy * tl], [X + uy * rr, Yy - ux * rr]].map(([a1, b1]) => at(a1, b1)), true, 0.6); }
  // what falls: from the tips of the tongues when he shakes
  let fall = ""; for (const [i, s0] of [[1, 0.84], [0, 0.98], [2, 1.08], [1, 1.2]]) { const q = s - s0, tp = tips[i === 0 ? 2 : i === 1 ? 1 : 0]; if (q <= 0) continue; const b = tp.p[1] + 0.05 + 11 * q * q, r = tp.hw * 0.34, st = 1 + 3 * q; fall += S([[tp.p[0], b + r], [tp.p[0] + r, b], [tp.p[0], b - r * 1.7 * st], [tp.p[0] - r, b]].map(([a1, b1]) => at(a1, b1)), true, 0.6); }
  // form: the light comes from the snow on the left, the lower right side of every part is in shade
  const M1 = tips[1], inner = tips.map((q) => { const V = [0.02, 0.35, 0.7, 1], L = V.map((v) => [q.c(v) + q.neck * 0.28, q.Y(v)]), Rr = V.map((v) => [q.c(v) + q.hw * 1.7, q.Y(v)]).reverse(); return S([...L, [q.p[0], q.p[1] - q.hw * 0.45], [q.p[0] - q.hw * 0.9, q.p[1] - q.hw * 0.3], [q.p[0] - q.hw * 0.6, q.p[1] + 0.3], [q.p[0] + q.hw * 1.5, q.p[1] + 0.3], ...Rr].map(([a, b]) => at(a, b)), true, 0.4); }).join("");
  const under = S([[1.6, -0.45], [1.1, 0.0], [0.72, 0.22], [0.42, 0.5], [-0.2, 0.36], [-0.5, 0.5], [-0.9, 0.36], [-1.5, 0.34], [-1.5, 0.56], [-0.5, 0.68], [0.4, 0.75], [1.6, 0.6]].map(([a, b]) => at(a, b)), true, 0.45);
  const lumps = [[-0.9, -0.12, 0.2], [-0.42, -0.42, 0.26], [0.62, -0.44, 0.24], [0.98, -0.14, 0.17], [-0.36, 0.12, 0.18], [0.46, 0.14, 0.16]], lum = lumps.map(([a, b, r]) => S([[a - r, b + r * 0.35], [a - r * 0.1, b + r * 0.72], [a + r, b + r * 0.18]].map(([p, q]) => at(p, q)), false)).join(""), hi = lumps.map(([a, b, r]) => S([[a - r * 0.8, b - r * 0.2], [a - r * 0.2, b - r * 0.62], [a + r * 0.5, b - r * 0.5]].map(([p, q]) => at(p, q)), false)).join("") + tips.map((q) => S([0.25, 0.5, 0.78].map((v) => at(q.c(v) - q.neck * 0.52, q.Y(v))), false)).join("");
  // the butter: a small slab that melts high on the left; one thin streak wanders from it into the middle tongue, a second one starts and stops
  const bl = clamp(run * 1.2), BP = [[-0.5, -0.5], [-0.3, -0.3], [-0.2, -0.08], [0.02, 0.12], [0.08, 0.4], ...[0.12, 0.32, 0.52, 0.72, 0.9].map((v) => [M1.c(v) + 0.05 * Math.sin(v * 9), M1.Y(v)])], cutN = lerp(3, BP.length, bl), str = (P0, w0) => { const L = [], Rr = [], n = P0.length; P0.forEach(([a, b], i) => { const [a0, b0] = P0[Math.max(0, i - 1)], [a2, b2] = P0[Math.min(n - 1, i + 1)], l = Math.hypot(a2 - a0, b2 - b0) || 1, h = w0 * (1 - 0.45 * i / n) * (1 + 0.3 * Math.sin(i * 2.7)); L.push([a - (b2 - b0) / l * h, b + (a2 - a0) / l * h]); Rr.push([a + (b2 - b0) / l * h, b - (a2 - a0) / l * h]); }); const [ea, eb] = P0[n - 1]; return S([...L, [ea, eb + w0 * 1.3], ...Rr.reverse()].map(([p, q]) => at(p, q)), true, 0.5); };
  const buts = [str(BP.slice(0, Math.floor(cutN)), 0.1), str([[-0.52, -0.42], [-0.66, -0.2], [-0.62, 0.02 + 0.1 * bl], [-0.7, 0.16 + 0.34 * bl]], 0.075), S([[-0.82, -0.5], [-0.6, -0.72], [-0.28, -0.6], [-0.2, -0.38], [-0.42, -0.24], [-0.74, -0.28]].map(([a, b]) => at(a, b)), true, 0.5)], pat = DX.poly([[-0.68, -0.52], [-0.42, -0.62], [-0.32, -0.45], [-0.58, -0.34]].map(([a, b]) => at(a, b)));
  // splashes that stay on the shells round it
  const stuck = s < 0.1 ? "" : [[-1.75, -0.5, 0.13], [-1.28, -0.98, 0.09], [1.12, -1.0, 0.12], [1.72, -0.7, 0.08], [1.68, 0.34, 0.11], [-1.72, 0.5, 0.08], [0.55, -1.32, 0.07]].map(([a, b, r], i) => S([[a - r, b], [a - r * 0.5, b - r * 0.8], [a + r * 0.6, b - r * 0.7], [a + r, b + r * 0.1], [a + r * 0.45, b + r * 0.8], [a + r * 0.2, b + r * (1 + 2.6 * run * hash(i * 3.7))], [a - r * 0.2, b + r * (0.95 + 2.6 * run * hash(i * 3.7))], [a - r * 0.6, b + r * 0.7]].map(([p, q]) => at(p, q)), true, 0.5)).join("");
  // steam: thin threads that are born at the edge, rise, curl and go
  let st = ""; for (let i = 0; i < 6; i++) { const T0 = 0.95 + 0.4 * hash(i * 2.9), u = ((s + 0.35 + hash(i * 7.7) * T0) % T0) / T0, a = 0.5 * soft(0, 0.2, u) * (1 - soft(0.45, 1, u)) * soft(0.02, 0.2, s); if (a < 0.02) continue; const q0 = top[1 + Math.round(i * 1.8)], H = 1.5 + 0.8 * hash(i * 3.1), L = [], Rr = []; for (let j = 0; j <= 7; j++) { const v = j / 7, cx = q0[0] + 0.24 * v * Math.sin(v * 5.5 - t * 2.4 + i * 1.9) + 0.1 * v, cy = q0[1] + 0.12 - u * 1.1 - v * H * (0.35 + 0.65 * u), h = 0.065 * Math.sin(Math.PI * Math.min(1, v * 0.94 + 0.05)); L.push(at(cx - h, cy)); Rr.push(at(cx + h, cy)); } st += DX.fill(S([...L, ...Rr.reverse()]), "#ffffff", a); }
  const id = DR.uid("pd"), all = spl + fall + stuck;
  return { svg: `<path id="${id}" d="${d}" transform="translate(${f1(R * 0.07)} ${f1(R * 0.13)})" fill="${E.ink}" opacity=".55"/>` + `<path d="${d}${all}" fill="${cream}" stroke="${E.ink}" stroke-width="${w * 2}" stroke-linejoin="round"/>` + DX.fill(d + all, cream) + DX.clip(d, DX.fill(under + inner, sh) + DX.line(lum, deep, w * 0.7, 0.75) + buts.map((q) => DX.line(q, mix(butter, "#8a5a20", 0.5), w * 0.9)).join("") + buts.map((q) => DX.fill(q, butter)).join("") + DX.fill(pat, mix(butter, "#ffffff", 0.55)) + DX.line(pat, mix(butter, "#8a5a20", 0.5), w * 0.5) + DX.line(hi, "#ffffff", w * 1.25, 0.95)), steam: st };
}
// the same porridge in flight: cream white, not the blue of the night
const thrown = (o) => { const keep = [M.porr, M.porrD, M.butter]; M.porr = mix(M.porr, "#ffecc6", 0.9); M.porrD = mix(M.porr, "#a07c5c", 0.5); M.butter = mix(M.butter, "#ffd050", 0.9); try { return DX.porridge(o); } finally { [M.porr, M.porrD, M.butter] = keep; } };
const G12 = 0.86;   // from here to the end of the shot: the shells grind, a shudder runs through the kelp
STATE["12B"] = (t, x) => { const s = t - x.f0 - 0.1; return { t, s, L: x.f1 - x.f0 }; };   // s = seconds since the hit
const free12 = () => mk("f12", () => N.dragged({ a: liv(), bowl: false, slide: () => D11.sl, hold: [-0.12, 2.35, 1.5], face: () => F12.face }));
PIC["12B"] = ({ t, s, L }) => {
  const cam = DP.cam("FACE", { zoom: 1 + 0.04 * soft(0.3, L, s) }), fl = soft(0, 0.42, s), late = soft(0.45, L, s), sn = clamp(s / 0.28), J = jolt(s, 32), dk = soft(0.12, 0.4, s), S = SH.boat(cam, t, { wetFloor: 1, glow: 0.5 * (1 - dk), barrel: false }), sh = 7 * Math.sin(s * 34) * soft(0.1, 0.3, s) * (1 - 0.8 * late);   // he shakes with it
  F12.face = { expr: "fright", blink: 0, sea: 0.7 * (1 - dk), seaFrom: 1, look: [s < 0.3 ? 0.6 : -0.5, s < 0.3 ? -0.6 : 0] }; D11.sl = 0.2;
  const go = in2((s - 0.3) / 0.6), V = P.putAt(free12().at(1 + Math.max(0, s)), { cam: camOf(free12(), 1, [190 - 800 * go, 1455 + 20 * fl, 235], 66) }), G0 = [452, 1425], hx = keys([[0, G0[0]], [0.4, 470], [L, 455]], s), hy = keys([[0, G0[1]], [0.36, 1390], [0.6, 1415], [L, 1470]], s);
  const gr = soft(G12, G12 + 0.14, s) * (0.72 + 0.28 * Math.sin(s * 17)), gx = 5 * gr * Math.sin(t * 58), gy = 3.5 * gr * Math.cos(t * 47), wave = (lag = 0) => 0.42 * soft(0, 0.12, s - G12 - lag) * Math.exp(-Math.max(0, s - G12 - lag) * 2.2) * Math.sin((s - G12 - lag) * 26);
  const d = B.draug("flinch", { x: 700 + 40 * late, y: 1750, m: 595, u: fl, face: [600 - 125 * fl + 30 * late + sh + gx, 715 + 175 * fl - 24 * late + gy], k: 860 - 50 * late, part: 1, open: s < G12 ? 1 : (i) => 0.2 * gr * (0.5 + 0.5 * Math.sin(t * 41 + i * 2.4)), snap: s < G12 ? sn : 0, still: true, sway: s < G12 ? 0 : wave, hit: [560, 760], hand: [hx + sh * 0.6, hy], t, look: [330, 1250], glow: 0.3 * (1 - dk), dark: 0 });
  const to = [d.at.face[0] - 30, d.at.face[1] + 20], p = s < 0 ? thrown({ from: [60, 1500], to, u: 0.5 + s * 1.2, m: 1300, t }) : hotPorridge({ x: to[0], y: to[1] - 40, R: 138, s, t, g: gr });
  // the shudder throws the water out of the kelp
  let dr = ""; if (s > G12) for (let i = 0; i < 26; i++) { const q = s - G12 - 0.34 * hash(i * 4.7); if (q <= 0) continue; const sd = hash(i * 1.3) < 0.5 ? -1 : 1, x0 = to[0] + sd * (250 + 130 * hash(i * 2.1)), y0 = to[1] - 160 + 620 * hash(i * 6.3), X = x0 + sd * (60 + 220 * hash(i * 8.9)) * q, Y = y0 - 90 * q + 1500 * q * q, r = 4 + 8 * hash(i * 5.9) ** 2; dr += DX.smooth([[X, Y + r], [X + r * 0.8, Y], [X, Y - r * (2 + 5 * q)], [X - r * 0.8, Y]]); }
  if (dr) p.svg += `<path d="${dr}" fill="${M.waterL}" stroke="${E.ink}" stroke-width="2.5"/>`;
  return g(`translate(${f1(J[0] - 22)} ${f1(J[1] - 38)}) scale(1.04)`, S.back + S.light + d.back + d.front + p.svg + (go < 1 ? V.svg : "") + d.hands + p.steam + S.mid + S.front + scr(d.light));
};

export function stateOf(shot, t, x) { const k = shot === 10 ? 10 : x.framing ? shot + x.framing : shot; return [k, STATE[k](t, x)]; }
export function draw(shot, t, x) { resetIds(); const [k, q] = stateOf(shot, t, x); return PIC[k](q); }
