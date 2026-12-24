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
  const O = put(mk("r12", () => N.rush({ a: ola(), target: [0, 7.6, 4], bowl0: [0.05, 2.55, 1.75], bowl: bowl12, face: () => ({ talk: F12.talk }) })), s, cam, -0.6, 4.25, 66), p = DX.porridge({ from: [O.at.rim.x, O.at.rim.y], to: [d.at.face[0], d.at.face[1]], u: clamp((s - 0.62) / (L - 0.6)) * 0.45, m: 620, t });
  return S.back + S.light + d.back + SH.shadowUnder(cam, -0.02, 4.75, 0.45) + V.svg + d.front + d.hands + SH.shadowUnder(cam, -0.6, 4.25, 0.5) + O.svg + p.svg + p.steam + S.mid + S.front + scr(d.light);
};
// ================================================================ 12B: the hit; all shut from the hit outward; the dark
STATE["12B"] = (t, x) => { const s = t - x.f0 - 0.1; return { t, s, L: x.f1 - x.f0 }; };   // s = seconds since the hit
const free12 = () => mk("f12", () => N.dragged({ a: liv(), bowl: false, slide: () => D11.sl, hold: [-0.12, 2.35, 1.5], face: () => F12.face }));
PIC["12B"] = ({ t, s, L }) => {
  const cam = DP.cam("FACE", { zoom: 1 + 0.04 * soft(0.3, L, s) }), fl = soft(0, 0.42, s), late = soft(0.45, L, s), sn = clamp(s / 0.28), J = jolt(s, 32), dk = soft(0.12, 0.4, s), S = SH.boat(cam, t, { wetFloor: 1, glow: 0.5 * (1 - dk), barrel: false }), sh = 7 * Math.sin(s * 34) * soft(0.1, 0.3, s) * (1 - 0.8 * late);   // he shakes with it
  F12.face = { expr: "fright", blink: 0, sea: 0.7 * (1 - dk), seaFrom: 1, look: [s < 0.3 ? 0.6 : -0.5, s < 0.3 ? -0.6 : 0] }; D11.sl = 0.2;
  const go = in2((s - 0.3) / 0.6), V = P.putAt(free12().at(1 + Math.max(0, s)), { cam: camOf(free12(), 1, [205 - 540 * go, 1420 + 20 * fl, 235], 66) }), G0 = [505, 1500], hx = keys([[0, G0[0]], [0.4, 470], [L, 455]], s), hy = keys([[0, G0[1]], [0.36, 1390], [0.6, 1415], [L, 1470]], s);
  const d = B.draug("flinch", { x: 700 + 40 * late, y: 1750, m: 595, u: fl, face: [600 - 125 * fl + 30 * late + sh, 715 + 175 * fl - 24 * late], k: 860 - 50 * late, part: 1, open: 1, snap: sn, hit: [560, 760], hand: [hx + sh * 0.6, hy], t, look: [330, 1250], glow: 0.3 * (1 - dk), dark: 0 });
  const p = DX.porridge({ from: [60, 1500], to: [d.at.face[0] - 30, d.at.face[1] + 20], u: s < 0 ? 0.5 + s * 1.2 : 0.5 + s * 0.36, m: 1300, t });
  return g(`translate(${f1(J[0] - 22)} ${f1(J[1] - 38)}) scale(1.04)`, S.back + S.light + d.back + d.front + p.svg + (go < 1 ? V.svg : "") + d.hands + p.steam + S.mid + S.front + scr(d.light));
};

export function stateOf(shot, t, x) { const k = shot === 10 ? 10 : x.framing ? shot + x.framing : shot; return [k, STATE[k](t, x)]; }
export function draw(shot, t, x) { resetIds(); const [k, q] = stateOf(shot, t, x); return PIC[k](q); }
