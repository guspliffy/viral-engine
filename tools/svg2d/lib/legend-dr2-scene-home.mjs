// Wake the dead: shots 4, 5, 8, 24, 25, 26 (HOME). Contract: HAS = shot numbers (4) or shot + framing ("9B"); draw(shot, t, x) -> svg body without grade / vignette / grain.
// One function per framing takes a plain state S; stateOf(shot, t, x) types the motion from SHOT-SPEC out of x.s (seconds in the shot), the framings and the words. No absolute times.
import * as DR from "./legend-dr2-look.mjs";
import * as DP from "./legend-dr2-plan.mjs";
import * as SH from "./legend-dr2-shore.mjs";
import * as DO from "./legend-dr2-home.mjs";
import * as P from "./folklore/base/people/draug.mjs";
import { DR_MOVES as N } from "./folklore/base/moves-draug.mjs";
import { MOVES } from "./folklore/base/moves.mjs";
import { standing } from "./folklore/base/stand.mjs";
import { reach, within } from "./folklore/base/figure.mjs";
const { M, E, clamp, lerp } = DR;

export const HAS = [4, 5, 8, 24, 25, 26];

const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, soft = (a, b, t) => ease((t - a) / (b - a)), hump = (u) => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 2);
const once = new Map(), mk = (key, f) => { if (!once.has(key)) once.set(key, f()); return once.get(key); };   // a move is built once, outside the frame
const ola = () => P.makeOla({ cap: false, vest: false }), liv = (feet = "boots") => P.makeLiv({ cap: false, coat: false, feet }), gran = () => P.makeGrandma({});
const thin = (s, tol = 0.6) => P.slim(s, tol), g = (tr, s) => `<g transform="${tr}">${s}</g>`;
const camOf = (key, move, t0, i, xyk, yaw, tilt = 0.08) => mk("cam:" + key, () => P.camAt(move.at(t0).people[i], xyk, { yaw, tilt }));   // the head stands at xyk at t0; after that the camera is still and the BODY moves
const show = (move, t, cam, f = null) => P.putAt(f ? f(move.at(t)) : move.at(t), { cam });
const far = (o) => (b, t) => { const f = SH.farHouse(b, t, { back: 1, ...o }); return f.svg + f.light; };   // what stands outside: sea, boathouse, his back
const halo = (x, y, r, col, a) => { const id = DR.uid("ha"); return a <= 0.005 ? "" : `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${a.toFixed(3)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
const pushTo = (z, [px, py], [qx, qy]) => `translate(${(qx - px * z).toFixed(2)} ${(qy - py * z).toFixed(2)}) scale(${z.toFixed(4)})`;   // point p of the set lands at q, z times as big

// ================================================================ 4  Grandma's rule; on "help" one dolly past them to the window
const D4 = { gran: 1.18, ola: 1.44, table: 0.95, win: 3.5 };   // metres from the camera (f / px per metre)
function table4(S) {
  const R = DO.home("TABLE", S.t, { blink: S.blink, outside: far({ glow: 0.4 + 0.4 * S.blink, blink: 0 }) }), pe = R.people, w = R.at("window"), b = R.at("blink");
  const wave = mk("wave", () => MOVES.wave({ a: liv(), stay: true, dur: 60 })), V = show(wave, S.wave, camOf("4v", wave, 2, 0, [pe.liv[0] - 14 * S.dolly, pe.liv[1], pe.liv[2]], 172));
  const z = 3.5 / (3.5 - S.go), q = [lerp(w[0], 540, S.dolly), lerp(w[1], 840, S.dolly)], T = (d) => (d - S.go < 0.06 ? null : pushTo(d / (d - S.go) * S.drift, w, q));   // everything near moves out faster than the wall: a real dolly
  let near = "";
  if (S.go < 1.4) {
    const eat = mk("eat", () => N.spoonFalls({ a: ola(), table: false, drop: 9, up: 10, turn: -30 })), warn = mk("warn", () => N.warn({ a: gran(), table: false, stool: false, up: 0.42, beats: S.beats }));
    const co = camOf("4o", eat, 1, 0, pe.ola, -16), cg = camOf("4g", warn, 1, 0, pe.gran, 26); const O = show(eat, S.s, co, (f) => { f.people[0].face = { ...f.people[0].face, ...S.olaFace }; return f; });
    const G = show(warn, S.s, cg, (f) => { f.people[0].face = { ...f.people[0].face, talk: S.talk, look: S.granLook }; return f; });
    for (const [d, s] of [[D4.ola, O.svg], [D4.gran, G.svg], [D4.table, R.front]]) { const tr = T(d); if (tr) near += g(tr, s); }
  }
  return g(pushTo(z * S.drift, w, q), thin(R.back, 0.5) + V.svg + R.mid + halo(b[0], b[1], 150, E.sea, 0.55 * S.blink)) + near + g(pushTo(z * S.drift, w, q), R.light);
}

// ================================================================ 5  the hole in the frost: his back, and the wet tracks up to her window
const wipeMove = () => { const a = liv(), pa = a.prop; return { at(t, S) {   // seen from behind; her right hand wipes the glass at the screen point S.wipe
  const st = standing(a, { t, yaw: 0, stance: pa.hw * 1.3, seed: 5, face: { blink: 0 }, pose: { root: [0.02 * Math.sin(t * 0.9), pa.hip - 0.014 + 0.05 * (S?.up ?? 0), 0.05 * (S?.lean ?? 0)], pitch: 3 * (S?.lean ?? 0), bend: 3 * (S?.lean ?? 0), breath: Math.sin(t * 2), breathAmp: 0.02, head: { nod: -8 - 5 * (S?.up ?? 0), yaw: S?.yaw ?? 0, tilt: S?.tilt ?? 0 } } });
  if (S?.hand > 0.001) { const rest = st.hands.R, r = within(st, "R", { p: S.p, aim: S.aim, palm: [0, 0, 1], pose: "palm", pole: [0.9, -0.8, 0] }), u = S.hand, L = (p, q) => p.map((v, i) => lerp(v, q[i], u)); reach(st, "R", L(rest.target, r.p), { ...r, aim: L(rest.aim ?? [0, -1, 0.1], S.aim), palm: L([1, 0, 0.3], [0, 0, 1]) }); }
  return { people: [st], solids: [], at: { hand: st.hands.R.target } }; } }; };
function window5(S) {
  const R = DO.home("WINDOW", S.t, { outside: far({ glow: 1, blink: 0 }) }), m = mk("wipe", wipeMove), cam = camOf("5", m, 0, 0, R.people.liv, 172), o0 = cam.px([0, 0, 0]), hc = R.at("hole"), hb = R.box("hole"), k = hb.w;
  const at = (v) => { const [a, b] = wipeAt(v); return [hc[0] + a * k, hc[1] + b * k]; }, hp = at(S.wipe), W = { up: S.hand, lean: S.lean, hand: S.hand, yaw: S.yaw, tilt: S.tilt, p: P.fromScreen({ x: o0[0], y: o0[1], k: cam.k, yaw: 172, tilt: 0.08 }, hp, 0.85), aim: [0.25 - 0.5 * S.swing, 1, 0.12] };
  const V = P.putAt(m.at(S.t, W), { cam });
  let haze = ""; if (S.haze > 0.01) { const id = DR.uid("hz"), pts = []; for (let i = 0; i <= 40 * S.wipe + 0.001; i++) pts.push(at(i / 40)); if (S.wipe > 0) pts.push(at(S.wipe)); const d = pts.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(""), c = DR.mix(M.frost, M.pane, 0.3), blob = (r, sx) => `<ellipse cx="${hc[0].toFixed(1)}" cy="${(hc[1] + 0.08 * k).toFixed(1)}" rx="${(k * r * sx).toFixed(1)}" ry="${(k * r).toFixed(1)}" fill="${c}"/>`;
    haze = `<clipPath id="${id}c"><path d="${R.holeD}"/></clipPath><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><rect width="1080" height="1920" fill="#fff"/>${S.wipe > 0 ? `<path d="${d}" fill="none" stroke="#000" stroke-width="${(0.36 * k).toFixed(0)}" stroke-linecap="round" stroke-linejoin="round"/>` : ""}</mask><g clip-path="url(#${id}c)"><g mask="url(#${id}m)" opacity="${S.haze.toFixed(3)}"><g opacity=".5">${blob(0.6, 0.98)}</g><g opacity=".75">${blob(0.47, 1.05)}</g></g></g>`; }
  return g(pushTo(S.z, hc, [lerp(hc[0], 560, S.pan), lerp(hc[1], 800, S.pan)]), R.back + haze + V.svg + R.front + R.light);
}
const wipeAt = (v) => [0.27 * Math.cos(v * Math.PI * 3.1 + 0.35) * -1 + 0.02, 0.36 - 0.46 * v];   // the hand's way over the glass: three swings, upward

// ================================================================ 8  the empty hook
function door8(S) {
  const R = DO.home("DOOR", S.t, {}), m = mk("fall8", () => N.spoonFalls({ a: ola(), table: false, turn: 40, drop: 0.5, up: 0.8 })), O = show(m, S.s, camOf("8", m, 0.62, 0, [310, 1000, 300], 22), (f) => { f.people[0].face = { ...f.people[0].face, ...S.face }; return f; });
  return g(pushTo(S.z, [540, 900], [540 - S.pan, 900]), R.back + O.svg + R.front + R.light);
}

// ================================================================ 24  he holds her hand; something hammers
const again = (y, s) => { const id = DR.uid("hp"); return `<clipPath id="${id}"><rect x="-200" y="${y}" width="1500" height="800"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };   // the straw once more over the front face of the blanket
function straw24(S) {
  const R = DO.home("STRAW", S.t, { hits: S.hits }), m = mk("watch", () => N.watch({ a: ola(), b: liv("sock"), window: 1, y: 0.25, start: S.hits })), W = show(m, S.t, camOf("24", m, 0.3, 0, [410, 940, 195], 4), (f) => { f.people[0].face = { ...f.people[0].face, ...S.face }; return f; });
  const s = R.at("stool"), c = DO.nightCandle(S.t, { x: s[0], y: s[1], h: 95, shake: 0.4 + 2 * S.hit, power: 1 - 0.35 * S.hit });
  return g(pushTo(S.z, [500, 1180], [500, 1180 + S.jolt]), R.back + c.svg + R.mid + W.svg + again(1475, R.mid) + R.front + R.light + c.light);
}

// ================================================================ 25  Grandma at the dark window; after the second blow she looks round
function night25(S) {
  const R = DO.home("NIGHTWIN", S.t, { hits: S.hits }), w = mk("sit25", () => N.watch({ a: ola(), b: liv("sock"), start: S.hits })), O = show(w, S.t, camOf("25o", w, 0.1, 0, R.people.ola, 6), (f) => { f.people[0].face = { ...f.people[0].face, look: S.olaLook }; return f; });
  const m = mk("win", () => N.atWindow({ a: gran(), hand: "R", side: "R", turn: S.turn })), G = show(m, S.gt, camOf("25g", m, S.turn, 0, R.people.gran, 112)), f = G.at.flame, c = DO.nightCandle(S.t, { x: f.x, y: f.y + 60, h: 110, shake: 1 + S.hit, power: 1 - 0.3 * S.hit });
  return g(pushTo(S.z, [430, 900], [430, 900 + S.jolt]), R.back + O.svg + R.mid + G.svg + R.front + R.light + c.light);
}

// ================================================================ 26  the empty straw, then she stands over him and laughs
function morn26(S) {
  const R = DO.home("STRAWM", S.t, {}), m = mk("wake", () => N.wakeHim({ a: ola(), b: liv("shoe"), y: 0.2, at: 0.4 })), W = show(m, S.s, camOf("26", m, 1.6, 1, R.people.liv, 0), (f) => { f.people[1].face = { ...f.people[1].face, talk: S.talk }; return f; });
  return g(pushTo(S.z, S.from, S.to), R.back + R.mid + W.svg + again(1300, g("translate(0 -130)", R.mid)) + g("translate(0 -95)", R.front) + R.front + R.light);
}

// ================================================================ the motion
export function stateOf(shot, t, x) {
  const s = x.s, d = x.d, W = (id, w) => (x.word(id, w) ?? x.t0) - x.t0, blow = (H) => H.reduce((a, h) => Math.max(a, s < h ? 0 : s < h + 0.06 ? (s - h) / 0.06 : Math.exp(-(s - h - 0.06) * 8)), 0);
  if (shot === 4) {
    const b0 = W("L03", "help") - 0.15, dolly = ease((s - b0) / 0.9), bl = (a) => soft(a, a + 0.08, s) * (1 - soft(a + 0.26, a + 0.38, s)), dead = W("L03", "dead,"), call = W("L03", "Ola.");
    return { s, t: s, dolly, go: 2.05 * dolly, drift: 1 + 0.045 * clamp(s / b0) + 0.05 * clamp((s - b0) / (d - b0)), blink: Math.max(bl(b0 + 0.78), bl(b0 + 1.36)), wave: 1.2 + s, beats: [W("L03", "Never") + 0.12, dead + 0.05, call + 0.02], talk: x.talk("L03", t),
      granLook: [0.75, 0.15], olaFace: { expr: { from: "listen", to: "worried", u: soft(dead, dead + 0.35, s) }, chew: s < dead - 0.05 ? 1 : 0, look: [-0.75 * soft(0.1, 0.25, s), 0.15 - 0.2 * soft(0.1, 0.25, s)] } };
  }
  if (shot === 5) {
    const bh = W("L04", "boathouse."), wipe = clamp((s - 0.42) / 0.62), hand = soft(0.12, 0.42, s) * (1 - soft(1.08, 1.5, s));
    return { s, t: s, haze: Math.min(1, 0.45 + soft(0, 0.3, s)) * (1 - soft(1.2, 2.6, s) * 0.75), wipe, hand, swing: Math.sin(wipe * Math.PI * 3.1), lean: 1 - soft(0.2, 0.6, s) + 0.5 * soft(1.4, 2, s), yaw: 0, tilt: 3 * soft(1.4, 2.1, s) * Math.sin(s * 0.8), z: 1.1 + 0.08 * clamp(s / bh) + 0.42 * ease((s - bh + 0.75) / (d - bh + 0.75)), pan: 0.35 * clamp(s / d) + 0.65 * ease((s - bh + 0.75) / (d - bh + 0.75)) };
  }
  if (shot === 8) return { s, t: s, face: { blink: 0 }, z: 1.02 + 0.05 * clamp(s / d), pan: 40 * soft(0.1, 0.6, s) };
  if (shot === 24) { const H = [0.9, 1.9, 2.9], hit = blow(H); return { s, t: s, hits: H, hit, face: {}, jolt: 5 * hit, z: 1.0 + 0.06 * clamp(s / d) }; }
  if (shot === 25) { const H = [0.3, 1.3], hit = blow(H), turn = 1.32; return { s, t: s, hits: H, hit, turn, gt: s < turn ? s : turn + (s - turn) * 1.35, olaLook: [lerp(0.9, 0.7, soft(1.5, 1.7, s)), -0.1], jolt: 5 * hit, z: 1.0 + 0.05 * clamp(s / d) + 0.03 * soft(1.4, 1.9, s) }; }
  if (shot === 26) { const u = soft(0.75, 1.3, s); return { s, t: s, talk: x.talk("L21", t), z: lerp(1.45, 1.02, u) + 0.04 * clamp((s - 1.3) / (d - 1.3)), from: [lerp(420, 540, u), lerp(1330, 960, u)], to: [lerp(480, 540, u), lerp(1080, 960, u)] }; }
  return { s, t: s };
}
const DRAW = { 4: table4, 5: window5, 8: door8, 24: straw24, 25: night25, 26: morn26 };
export function draw(shot, t, x) { return DRAW[shot](stateOf(shot, t, x)); }
