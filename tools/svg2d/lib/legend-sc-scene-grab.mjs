// Don't take the cross (Santa Compana): THE SCENES of composer GRAB: shots 10 (she buries the cross), 18 (the circle, one foot), 19 (her hand), 20 (over the line), 21 (they turn, the foot slides), 22 (dawn, the empty hand), 23 (the hug). S0, 23 Dec 2026.
// ============================== USAGE ==============================
//   import { SHOTS, draw } from ".../legend-sc-scene-grab.mjs";      draw(shot, t, x) -> inner svg (t = board seconds, x = the board's kit). The board does ids, mood, grade, vignette, grain, captions.
//   One function per shot and framing: S10A S10B S18A S18B S19 S20 S21A HEEL S22A S22B S23A S23B. All times come from x.cues / x.word / x.f0. A stage is made once (on(key, ...)); what changes with time is a function of t in it.
//   19 and 20 stand still: rain, breath and cloth hang in the air (lane stops, dead stop) till cues.turnAll; only her hair, her hand and the camera move.
//   In every picture of 20 and 21 the toes stay left of the chalk line; the line is never covered.
// ===================================================================
import * as SC from "./legend-sc-look.mjs";
import * as SP from "./legend-sc-plan.mjs";
import * as LN from "./legend-sc-lane.mjs";
import * as FD from "./legend-sc-field.mjs";
import * as PR from "./legend-sc-props.mjs";
import * as DEAD from "./folklore/cast/shroud.mjs";
import * as CU from "./folklore/cast/sc-closeups.mjs";
import { handAt, cuff, rel as relD, stroke as penS } from "./folklore/cast/sc-hands.mjs";
import { blinkAt } from "./folklore/cast/sc-heads.mjs";
import { SC_PEOPLE } from "./folklore/base/people/santa-compana.mjs";
import { stage, slim } from "./folklore/base/people/santa-compana-moves.mjs";
import { solved, reach, within } from "./folklore/base/figure.mjs";
import { standing, hang } from "./folklore/base/stand.mjs";
import { grab } from "./folklore/base/moves-things.mjs";
import { shovel as shovelOf } from "./folklore/base/things.mjs";
import { add, sub, mul, unit, mv, Ry } from "./kit/skeleton.mjs";
const { lane, chalkIn, chalkLine, boneLight } = LN, V = SP.VIEWS, { clamp, lerp, hash, M, E } = SC, TAU = Math.PI * 2, SIDES = ["L", "R"], sdOf = (S) => (S === "L" ? 1 : -1);
export const SHOTS = [10, 18, 19, 20, 21, 22, 23];

// ---------- small tools
const ease = (a, b, t) => { const v = clamp((t - a) / (b - a)); return v * v * (3 - 2 * v); }, lin = (a, b, t) => clamp((t - a) / (b - a)), out = (a, b, t) => 1 - (1 - lin(a, b, t)) ** 3, inn = (a, b, t) => lin(a, b, t) ** 2, L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
// keys [[t, value], ...] with a soft way between two of them
const keys = (K) => (t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const u = ease(K[i - 1][0], K[i][0], t), a = K[i - 1][1], b = K[i][1]; return Array.isArray(a) ? L3(a, b, u) : lerp(a, b, u); } return K[K.length - 1][1]; };
const over = (t0, t, amp = 1, f = 3, d = 6) => (t < t0 ? 0 : amp * Math.exp(-d * (t - t0)) * Math.sin(TAU * f * (t - t0)));      // a hit that rings out
const cam = (o, s) => `<g transform="${SP.cam(o)}">${s}</g>`, u = (v) => () => v, rim = (side, col = "rim") => ({ rim: { col, side } });
const DD = Object.fromEntries(Object.entries(DEAD).map(([n, f]) => [n, typeof f !== "function" ? f : (o) => { const r = f(o); for (const s of ["back", "front"]) if (typeof r?.[s] === "string" && r[s].length > 2e4) r[s] = slim(r[s]); return r; }]));
const cast = {}, person = (n, shoes = false, o = {}) => (cast[n + shoes + JSON.stringify(o)] ??= SC_PEOPLE[n]({ ...(shoes ? { shoes: true } : {}), ...o }));
const stages = new Map(), on = (key, make) => { if (!stages.has(key)) stages.set(key, make()); return stages.get(key); };
const wood = (o = {}) => (g) => PR.cross({ x: g.x, y: g.y, h: g.h, ang: g.ang, wax: 0.7, t: g.t, ...o }).svg;
const quiet = (f) => { const l = globalThis.__LEGLOG; globalThis.__LEGLOG = undefined; const r = f(); globalThis.__LEGLOG = l; return r; };      // legs that are clipped away: the gates read the big foot
// a world point of a stage in px, through its lens
const pxOf = (q, p) => { const a = q.cam.px(p).slice(0, 2); return q.bend ? q.bend(...a) : a; };
// whole pixels: a third of the bytes of a crowd (19)
const whole = (s) => slim(s).replace(/ d="([^"]*)"/g, (m, d) => ' d="' + d.replace(/-?\d*\.\d+/g, (v) => ` ${Math.round(+v) || 0}`).replace(/ +/g, " ").replace(/ -/g, "-").replace(/([A-Za-z]) /g, "$1") + '"');
// flying mud: u 0..1, falls back
const spray = (x, y, v, n, R, seed) => { if (v <= 0 || v >= 1) return ""; let s = ""; for (let i = 0; i < n; i++) { const a = -Math.PI * (0.08 + 0.84 * ((i + 0.5) / n)) + 0.3 * (hash(seed + i) - 0.5), r = R * (0.6 + 0.8 * hash(seed + i * 2.3)), px = x + Math.cos(a) * r * (0.3 + v), py = y + Math.sin(a) * r * 1.8 * v + R * 2.3 * v * v; if (py > y + R * 0.35) continue; const c = R * (0.03 + 0.05 * hash(seed + i * 4.7)) * (1 - 0.4 * v), P = Array.from({ length: 6 }, (_, j) => { const e = (j / 6) * TAU + i, q = c * (0.75 + 0.5 * hash(seed + i * 5 + j)); return [px + Math.cos(e) * q, py + Math.sin(e) * q * 1.2]; }); s += `<path d="${SC.smoothPath(P, true)}" fill="${i % 3 ? M.mud : M.mudLit}" stroke="${E.ink}" stroke-width="4"/>`; } return s; };

// ================================================================ 10  THE FIELD
const flat = (P, w, y = 0, z = 0) => Object.fromEntries(SIDES.map((S) => [S, { ball: [sdOf(S) * w, y, z + 0.47 * P.foot], planted: y < 0.01, yaw: sdOf(S) * 10 }]));
const place = (o) => { const yaw = o.yaw ?? 0; return { yaw, X: (v) => mv(Ry(yaw), v) }; };
// she holds the shovel out, away from herself, both arms long; tip(t) 0 level .. 1 blade down, heave(t) the little lift before it
function shovelOut(o) {
  const a = o.a, P = a.prop, q = P.H / 6.1, l = 4.1 * q - 0.78;
  return { id: "shovelOut", fast: true, dur: 3, at(t) {
    const { yaw, X } = place(o), d = o.tip(t), hv = o.heave(t), sh = 0.012 * Math.sin(t * 31) * (1 - d), ax = X(unit([-0.1, lerp(-0.42, -0.98, d) + 0.2 * hv, lerp(0.98, 0.8, d)])), top = X([0.1, lerp(2.72, 3.12, d) - 0.12 * hv + sh, lerp(0.12, 0.8, d)]);
    const st = standing(a, { t, yaw, face: { ...o.face(t), blink: blinkAt(t, 3) }, pose: { root: [0, P.hip - 0.12 + 0.03 * d, lerp(-0.12, 0.06, d)], feet: flat(P, P.hw * 1.9), pitch: lerp(-7, 9, d) - 4 * hv, bend: lerp(3, 10, d), twist: 6 * d, legPole: [0.25, 0, 1], head: { nod: lerp(6, 14, d), yaw: -10 + 8 * d, tilt: 5 - 4 * d }, breath: Math.sin(t * 3), breathAmp: 0.03 } });
    const at = (v) => add(top, mul(ax, v)), v2 = 1.15 * q, G = [at(0.04), at(v2)], up = mul(ax, -1), S = shovelOf({ top, axis: ax, l, flat: X([1, 0, 0]), load: 0, grips: G });
    const A = grab("R", G[0], X([0.5, -0.4, 0.75]), add(up, X([0, 0.2, 0])), { swing: 40 }), B = grab("L", G[1], X([-0.5, 0.3, 0.8]), up, { swing: 20 }); for (const [Q, r] of [["R", A], ["L", B]]) { const w = within(st, Q, r); reach(st, Q, w.p, w); }
    return { people: [st], solids: [S], track: solved(st).J.pelvis, blade: at(l + 0.36), mid: at(l * 0.6) };
  } };
}
// both feet: down(t) 0..1 the crouch, up(t) hh over the ground, sink(t) hh. The shovel stands beside her in her right hand
function stampBoth(o) {
  const a = o.a, P = a.prop;
  return { id: "stampBoth", fast: true, dur: 3, at(t) {
    const { yaw, X } = place(o), dn = o.down(t), y = o.up(t), late = o.up(t - 0.07), st = standing(a, { t, yaw, face: { ...o.face(t), blink: blinkAt(t, 5) }, pose: { root: [0, P.hip - 0.03 - 0.62 * dn + y * 0.92, -0.16 * dn], feet: Object.fromEntries(SIDES.map((S) => [S, { ball: [sdOf(S) * P.hw * 1.5, y * (S === "L" ? 1.12 : 0.95), 0.47 * P.foot], planted: y < 0.01, pitch: 20 * clamp(y * 3), yaw: sdOf(S) * 14 }])), pitch: 4 + 15 * dn, bend: 6 + 14 * dn, legPole: [0.35, 0, 1], head: { nod: 14 - 4 * dn - 14 * late, tilt: 2 }, breath: Math.sin(t * 7), breathAmp: 0.035 } });
    const J = solved(st).J; for (const S of SIDES) { const sd = sdOf(S), r = within(st, S, { p: add(J["shoulder" + S], X([sd * (0.36 + 0.3 * late), -1.44 + 0.22 * late + 0.1 * dn, 0.16 + 0.12 * dn - 0.1 * late])), aim: X([sd * (0.12 + 0.3 * late), -1, 0.12]), palm: X([-sd, 0, -0.15]), pose: "fist", pole: [0.75, 0, -0.8] }); reach(st, S, r.p, r); }
    return { people: [st], solids: [], track: J.pelvis };
  } };
}
function S10A(t, x) {
  const c = x.cues, [s0, s1] = c.slide, F = V.FIELD, T = t - x.t0, L = FD.field(t, { fill: 0.04, skip: [{ x: 748, y: 820, rx: 230, ry: 240 }] });
  const q = on("10A", () => stage(shovelOut, { a: person("girl", true), tip: keys([[0, 0], [s0 - 0.02, 0], [s0 + 0.36, 1], [99, 1]]), heave: keys([[s0 - 0.3, 0], [s0 - 0.06, 1], [s0 + 0.12, 0]]), face: (v) => ({ expr: { from: "decide", to: "strain", u: 0.35 * ease(s0, s0 + 0.3, v) }, look: [-0.7, 0.5], talk: x.talk("L10", v) }), state: (v) => ({ wet: 1, face: { talk: x.talk("L10", v) } }) }, [785, 790, 270, -49], { feetY: 1690, t0: s0 - 0.5 })), g = q.draw(t);
  const b = pxOf(q, g.f.blade), m = pxOf(q, g.f.mid), hole = L.at("hole"), e = lin(s0 + 0.16, s1 + 0.04, t) ** 1.7, ang0 = Math.atan2(b[0] - m[0], b[1] - m[1]) * -180 / Math.PI, p = [lerp(b[0] + 26, hole[0] + 10, Math.min(1, e * 1.5)), lerp(b[1] - 34, L.at("lipY") + 215, e)];
  const cross = PR.cross({ x: p[0], y: p[1], h: 356, ang: lerp(ang0, ang0 * 0.25, e), wax: 0.7, t, earth: 0 }).svg, id = SC.uid("ho"), lip = L.at("lipY"), hw = hole[2];
  const cut = `<clipPath id="${id}"><path d="M-90 -90H1180V${hole[1]}H${hole[0] + hw}Q${hole[0] + hw * 0.8} ${lip} ${hole[0]} ${lip}Q${hole[0] - hw * 0.8} ${lip} ${hole[0] - hw} ${hole[1]}H-90Z"/></clipPath>`;
  return cam({ z: 1.04 + 0.07 * T / 1.4, at: [480, 1350], d: [0, over(s1, t, 7, 6, 9)] }, L.back + (L.mid ?? "") + g.svg + (e < 1 ? `${cut}<g clip-path="url(#${id})">${cross}</g>` : "") + spray(hole[0], hole[1] + 10, lin(s1 - 0.04, s1 + 0.4, t), 8, 150, 4) + L.front);
}
function S10B(t, x) {
  const [h1, h2] = x.cues.stamp, f0 = x.f0, hit = h => out(h, h + 0.1, t), L = FD.field(t, { fill: lerp(0.9, 1, ease(f0, f0 + 0.3, t)), press: 0.45 * hit(h1) + 0.55 * hit(h2), heap: 0.12, skip: [{ x: 330, y: 800, rx: 220, ry: 230 }] });
  const jump = (h, up) => (v) => { const a = h - 0.24; return v <= a || v >= h ? 0 : up * Math.sin(Math.PI * ((v - a) / 0.24) ** 0.8); }, j1 = jump(h1, 0.62), j2 = jump(h2, 0.74);
  const q = on("10B", () => stage(stampBoth, { a: person("girl", true), up: (v) => j1(v) + j2(v), down: keys([[f0, 0.35], [h1 - 0.25, 0.7], [h1 - 0.16, 0], [h1 - 0.01, 0.05], [h1 + 0.07, 0.75], [h2 - 0.24, 0.62], [h2 - 0.16, 0], [h2 - 0.01, 0.05], [h2 + 0.08, 0.85], [h2 + 0.34, 0.12], [99, 0.1]]), face: (v) => ({ expr: { from: "strain", to: "decide", u: ease(h2 + 0.12, h2 + 0.35, v) }, look: [-0.1, 0.8] }), state: u({ wet: 1 }) }, [330, 800, 258, -16], { feetY: 1580, t0: h2 + 0.4 })), g = q.draw(t);
  const sink = 12 * hit(h1) + 14 * hit(h2);
  return cam({ z: 1.36 + 0.06 * (t - f0), at: [340, 1420], d: [190, 60 + over(h1, t, 14, 5, 9) + over(h2, t, 20, 5, 8)] }, L.back + (L.mid ?? "") + FD.clods([760, 1180], [320, 1500], lin(f0 - 0.12, f0 + 0.26, t), { n: 12, k: 1.2, seed: 7 }) + spray(330, 1550, lin(h1, h1 + 0.5, t), 11, 230, 3) + `<g transform="translate(0 ${sink.toFixed(1)})">${g.svg}</g>` + spray(330, 1590, lin(h2, h2 + 0.55, t), 14, 290, 9) + L.front);
}

// ================================================================ 18  THE CIRCLE
// the far half is drawn already; she does the NEAR half in two sweeps, always facing us: left to right (the ring closes), back again (it gets thick). NEAR = how far round to each side (deg, 0 = toward us)
function S18A(t, x) {
  const [a, b] = x.cues.circle, C = V.CIRCLE.A.circle, tilt = C.ry / C.rx, r = 1.5, k = 262, NEAR = 60, s1 = keys([[a - 0.16, 0], [a + 0.72, 1]]), s2 = keys([[a + 0.78, 0], [b, 1]]), turn = (v) => ((s1(v) - s2(v)) * 2 * NEAR) / 360;
  const q = on("18A", () => { const o = { a: person("girl"), u: turn, from: -NEAR, r, state: (v) => ({ mud: 0.12, face: { expr: { from: "brave", to: "decide", u: s2(v) }, look: [0.1, 0.7], blink: v < a + 0.3 ? 0 : blinkAt(v, 3) } }) }, mk = (A) => stage("drawCircle", o, A, { tilt, t0: b }), A = [600, 760, k, 0], p = mk(A).cam.px([0, 0, 0]); return mk([A[0] + C.c[0] - p[0], A[1] + C.c[1] - p[1], k, 0]); }), g = q.draw(t), R = r * q.cam.k, near = (2 * NEAR) / 360;
  const L = lane("CIRCLE.A", t, {}), G = { ...chalkIn("CIRCLE.A", {}, true), rx: R, ry: R * tilt, a0: 90 - NEAR }, ch = chalkLine({ ...G, dir: -1, u: Math.min(1, 1 - near + near * s1(t)), double: 1 - near }) + (s2(t) > 0.01 ? chalkLine({ ...G, dir: 1, u: near * s2(t), thick: (G.thick ?? 40) * 1.45, seed: 53, wet: false }) : "");
  return cam({ z: 1.0 + 0.06 * ease(x.f0, x.f1, t), at: [540, 1240], roll: lerp(-1.6, 0.6, ease(x.f0, x.f1, t)) }, L.back + ch + L.mid + g.svg + L.front + L.light);
}
// the first of them, far back in the bend: one low pale cloth under four small flames
function farDead(t, x) {
  const F = x.cues.flames, [bx, by] = V.CIRCLE.B.bend, P = [[-44, 40, 58], [8, 26, 66], [58, 46, 60], [104, 70, 70]]; let s = "", l = []; const come = ease(F[0] - 0.1, x.t1 + 0.2, t);
  const n = P.map((p, i) => ease(F[i] - 0.06, F[i] + 0.22, t)), top = P.map(([a, b, h], i) => [bx + a, by + b + 34 + (1 - n[i]) * 60 - 6 * come]);
  if (n[0] > 0) { const d = [[bx - 92, by + 176], [bx - 84, by + 110]]; top.forEach(([a, b], i) => d.push([a - 20, b + 16], [a, b - 10], [a + 20, b + 14])); d.push([bx + 150, by + 130], [bx + 156, by + 190], [bx + 96, by + 178], [bx + 40, by + 190], [bx - 30, by + 178]); s += `<path d="${SC.smoothPath(d, true)}" fill="${SC.mix(M.shroud, M.sky, 0.3)}" stroke="${E.ink}" stroke-width="5"/>`; top.forEach(([a, b], i) => { s += `<path d="M${a - 9} ${b + 12}q4 5 8 0M${a + 4} ${b + 12}q4 5 8 0M${a - 3} ${b + 27}q4 9 7 0" fill="${E.ink}" stroke="${E.ink}" stroke-width="2" opacity=".75"/><path d="M${a - 18} ${b + 20}Q${a - 34} ${b + 70} ${a - 26} ${b + 130}" fill="none" stroke="${E.ink}" stroke-width="3" opacity=".6"/>`; }); }
  P.forEach(([a, b, h], i) => { if (n[i] <= 0.02) return; const X = bx + a + 16, Y = top[i][1] + 34; s += DD.boneCandle({ x: X, y: Y, ang: -6 + 5 * i, h: h * n[i], t: t + i, seed: i + 2, power: n[i] }).svg ?? ""; const c = DD.boneCandle({ x: X, y: Y, ang: -6 + 5 * i, h: h * n[i], t: t + i, seed: i + 2, power: n[i] }); s += (c.back ?? "") + (c.front ?? ""); l.push([X, Y - h, 0.6 * n[i]]); });
  return { svg: s, light: l.length ? boneLight(l, { t, r: 260 }) : "" };
}
function S18B(t, x) {
  const h = x.cues.stamp18, v = t < h ? lerp(0.03, 0.3, lin(x.f0 - 0.02, h, t)) : 0.3 + 0.7 * lin(h, h + 0.8, t), L = lane("CIRCLE.B", t, {}), D = farDead(t, x), F = CU.stampFoot({ t, u: v });
  return cam({ z: 1.0 + 0.05 * ease(x.f0, x.f1, t), at: [600, 1200], d: [0, over(h, t, 18, 6, 9)] }, L.back + D.svg + chalkIn("CIRCLE.B", { double: 1 }) + L.mid + F.svg + L.front + D.light + L.light);
}

// ================================================================ 19  HER HAND
function S19(t, x) {
  const c = x.cues, S = V.SHOULDER, L = lane("SHOULDER", 3.1, { stops: [[0, 99]] }), D = DD.lane({ t: 3.1, view: "SHOULDER", stop: 0, hands: null });
  const boy = on("19b", () => stage("carryCross", { a: person("boy"), cross: wood(), state: u({ grey: 1, wax: 0.6, ...rim("both") }) }, [330, 845, 250, 10], { grip: [368, 1250] })).draw(0);
  const girl = on("19g", () => stage("fromBehind", { a: person("girl"), hand: "L", up: u(0), state: u(rim("left")) }, [905, 1085, 480, 160], { hide: { L: true } })).draw(t), sh = girl.at.girl.shoulderL;
  // her left hand, big: open, palm down, comes up from below and shakes; the arm lies behind her shawl
  const w = ease(c.handUp[0], c.handUp[1], t), wl = ease(c.handUp[0] + 0.1, c.handUp[1] + 0.12, t), sk = 0.35 + 0.65 * w, sx = 4.2 * sk * Math.sin(t * 41), sy = 3.6 * sk * Math.sin(t * 34 + 1), g = [lerp(650, 588, w) + sx, lerp(2020, 1290, w) - 60 * Math.sin(Math.PI * w) + sy];
  const H = handAt("girl", "reach", { grip: g, by: "palm", k: 470, ang: lerp(-84, -106, w), fdir: lerp(-80, -118, wl), side: -1, light: -1, rim: E.rim, owner: "girl.L" }), A = cuff({ who: "girl", from: [sh[0] + 30, sh[1] + 60], via: [lerp(sh[0] - 20, sh[0] - 40, w), lerp(1990, 1660, wl)], to: H.at.wrist, k: 470, cap: true, owner: "girl.L", light: -1 });
  const z = 1.0 + 0.06 * ease(x.t0, x.t1, t);
  return cam({ z, at: [480, 1180] }, L.back + whole(D.back) + L.mid + boy.svg + D.front + L.front + boneLight(D.at.flames.map(([a, b]) => [a, b, 1]), { t: 3.1 }) + H.svg + A.svg + girl.svg + L.light);
}

// ================================================================ 20, 21 A  OVER THE LINE
// my layout: the plan's, with the wall and the foot 45-60 px further left and her, the cross and him 45 px further right: so a good piece of her arm is outside, and the cloth has an arm to climb
const G2 = { wall: 655, girl: [485, 690, 196, 72], cross: [840, 880], boy: [1000, 905, 205, -68], line: [[0, 1400], [664, 1560], [330, 1900]], foot: -64 };
function grabScene(t, x) {
  const c = x.cues, S = { ...V.GRAB, ...G2 }, h = V.GRAB.cross.h, T0 = c.turnAll, still = t < T0, hang0 = 53.1, tw = still ? hang0 : hang0 + (t - T0), L = lane("GRAB", tw, { u: 0, stops: [] }), o1 = c.overLine[0], o2 = c.overLine[1], gr = c.grab, op = c.hisOpen;
  const gu = keys([[o1 - 0.02, 0], [o2, 0.42], [gr - 0.04, 0.545], [gr + 0.2, 0.74], [op, 0.765], [op + 0.62, 1]])(t), turn = lin(T0, T0 + 0.1, t), sl = out(c.clothArm[0], c.clothArm[1], t), pullF = (v) => out(c.clothArm[1] - 0.06, c.clothArm[1] + 0.14, v) * (0.82 + 0.18 * Math.sin((v - T0) * 15)), pull = pullF(t), drag = (v) => out(c.clothArm[0] + 0.12, c.clothArm[0] + 0.3, v) * (0.7 + 0.3 * lin(c.clothArm[1], x.cues.gaps[0], v) + 0.1 * Math.sin((v - T0) * 19)), CR = [S.cross[0] + 46 * drag(t), S.cross[1] + 6 * drag(t)];
  // before they turn they look past her: at the boy, at the road, at nothing
  const away = [-6, 24, -2, 30], F = S.faces.map(([a, b, k, yaw], i) => ({ x: a, y: b, k, yaw: away[i], kind: [1, 0, 3, 5][i], roll: lerp([7, -9, 6, -5][i], 0, turn), ...(turn > 0 ? { suck: lerp(0.15, 0.75, sl), talk: 0 } : { suck: 0.12, blow: 0 }) }));
  const D = DD.wall({ t: still ? 3 : t, stop: still ? 0 : undefined, x: S.wall, side: S.deadSide, faces: F, rays: { to: CR, u: sl }, turn: { to: S.girl, u: turn } });
  const boy = on("GRb", () => stage("carryCross", { a: person("boy"), kneel: true, cross: false, open: u(1), state: (v) => ({ grey: lerp(1, 0.45, ease(op + 0.3, T0 + 1.1, v)), ...rim("right") }) }, S.boy, { hide: { R: true }, t0: 53.1 })).draw(still ? 53.1 : tw);
  const girl = quiet(() => on("GRg", () => stage("reachOver", { a: person("girl"), cross: false, grab: u(1), tremble: 0.5, lunge: (v) => keys([[o1 - 0.1, 0.86], [o2 + 0.1, 1]])(v) + 0.15 * drag(v), reach: keys([[o1 - 0.2, 0.62], [o2, 1]]), pull: pullF, state: (v) => ({ headYaw: -44 * ease(c.scream[0] + 0.05, c.scream[0] + 0.3, v), face: { expr: v < c.scream[0] ? "strain" : "scream", look: [0.8, 0.1], blink: v < gr ? blinkAt(v, 2) : 0, talk: v < c.scream[0] ? 0 : 0.3 + 0.2 * Math.sin(v * 23) }, ...rim("right") }) }, S.girl, { grip: [808, 930], hide: { R: true, L: true }, t0: o2 + 0.2 })).draw(t));
  const g = girl.at.girl, W = [lerp(g.pelvis[0], g.neckTop[0], 0.27), lerp(g.pelvis[1], g.neckTop[1], 0.27)], K = CU.lungeSkirt({ t, waist: W }), id = SC.uid("gw");
  const H = CU.grabHand({ t, u: gu, pull, from: g.shoulderR, k: 236, kb: 222, h, crossAt: CR, hisFrom: boy.at.boy.shoulderR, grey: 0, greyTo: 0.6, greyU: out(c.clothArm[0], c.clothArm[1] + 0.35, t), hisPink: ease(op + 0.25, op + 0.8, t) }), foot = CU.grabFoot({ t, press: 0.25 + 0.2 * ease(o1, o2, t) + 0.55 * pull, slide: S.foot + 8 * pull + 8 * lin(c.clothArm[1], x.cues.gaps[0], t), to: K.at.knee });
  const upper = `<clipPath id="${id}"><path d="M-80 -80H1160V${Math.round(W[1] + 60)}L${Math.round(W[0] + 70)} ${Math.round(W[1] + 26)}L${Math.round(W[0] - 70)} ${Math.round(W[1] - 14)}L-80 ${Math.round(W[1] + 10)}Z"/></clipPath><g clip-path="url(#${id})">${girl.svg}</g>`;
  const sleeve = sl > 0 ? DD.armSleeve({ t, from: H.at.wrist, to: [S.wall, lerp(H.at.shoulder[1], H.at.wrist[1], 0.6)], u: sl }).front : "";
  return { svg: L.back + chalkIn("GRAB", { through: S.line }) + D.back + boy.svg + L.mid + K.back + foot.svg + upper + K.front + H.svg + sleeve + L.front + L.light, hand: H.at };
}
function S20(t, x) {      // foot, line, arm: we begin low at the foot and rise with her arm
  const c = x.cues, a = ease(x.t0 + 0.12, c.overLine[1] - 0.05, t), z = lerp(1.42, 1.03, a) + 0.09 * ease(c.overLine[1], c.turnAll, t);
  return cam({ z, at: [lerp(420, 560, a), lerp(1640, 960, a)], d: [lerp(60, 0, a), lerp(-240, 0, a)] }, grabScene(t, x).svg);
}
function S21A(t, x) {
  const c = x.cues, s = Math.exp(-3.2 * Math.max(0, t - c.turnAll)), on1 = t < c.turnAll ? 0 : 1, j = on1 * (4 + 13 * s);
  return cam({ z: 1.12 - 0.09 * out(c.turnAll, c.turnAll + 0.25, t) + 0.05 * lin(c.clothArm[1], x.f1, t), at: [560, 960], d: [j * Math.sin(t * 61), j * Math.sin(t * 53 + 1)], roll: 0.7 * on1 * s * Math.sin(t * 47) }, grabScene(t, x).svg);
}
// ================================================================ 21 B C D  THE HEEL
function HEEL(t, x) {
  const i = "BCD".indexOf(x.framing), G = V.HEEL.gaps, v = lin(x.f0, x.f1, t), sk = x.moodU ?? [0.15, 0.32, 0.5][i], L = lane("HEEL", t, { u: sk });
  // it slides in jerks, each picture ends on the plan's gap; the last one holds
  const from = [330, 175, 84][i], jerk = i < 2 ? (0.55 * out(0.04, 0.4, v) + 0.45 * out(0.5, 0.92, v)) : out(0.02, 0.4, v), gap = lerp(from, G[i], jerk), F = CU.heelFoot({ t, gap, tremble: i < 2 ? 1 : lerp(1, 0.55, v), ridge: [0.35, 0.65, 1][i] - 0.12 * (1 - jerk), rim: i === 2 ? E.rimDawn : E.rim });
  const C = [{ z: 1.0, at: [540, 1200] }, { z: 1.22, at: [1000, 1300] }, { z: 1.5, at: [1010, 1330] }][i], q = [7, 9, 6][i] * (1 - 0.5 * v);
  return cam({ z: C.z * (1 + 0.05 * v), at: C.at, d: [q * Math.sin(t * 57), q * 0.7 * Math.sin(t * 49 + 2)] }, L.back + chalkIn("HEEL") + F.svg + L.mid + L.front + L.light);
}

// ================================================================ 22  DAWN
// they let go: back(t) 0 = pulled forward, the arm still out in the air, the fist shut .. 1 = upright, the fist before her chest; sigh(t) the shoulders sink
function letGo(o) {
  const a = o.a, P = a.prop, l = P.ua + P.fa;
  return { id: "letGo", fast: true, dur: 4, at(t) {
    const { yaw, X } = place(o), b = o.back(t), sg = o.sigh(t), rg = o.rock(t), br = Math.sin(t * lerp(5.5, 2.6, sg));
    const st = standing(a, { t, yaw, stance: P.hw * 1.7, face: { ...o.face(t), blink: blinkAt(t, 3) }, pose: { root: [0.03 * rg, P.hip - lerp(0.34, 0.05, b) - 0.02 * sg, lerp(0.16, -0.02, b) - 0.06 * rg], feet: { L: { ball: [P.hw * 1.3, 0, 0.42 + 0.47 * P.foot], planted: true, yaw: 8 }, R: { ball: [-P.hw * 1.5, 0, -0.3 + 0.47 * P.foot], planted: true, yaw: -20 } }, pitch: lerp(15, 1, b) - 6 * rg, bend: lerp(4, 4, b) + 4 * sg - 5 * rg, twist: lerp(16, 0, b), legPole: [0.2, 0, 1], head: { nod: lerp(-12, 3, b) + 5 * sg, yaw: lerp(-8, 0, b), tilt: 3 * rg }, breath: br, breathAmp: lerp(0.05, 0.03, sg), breathSh: 0.04 } });
    const J = solved(st).J, A = within(st, "R", { p: add(J.shoulderR, X([0.1, -0.1, (l + 0.2) * 0.95])), aim: X([0, 0, 1]), palm: X([1, 0, 0.1]), pose: "fist", pole: [0.5, -0.9, 0] }), B = within(st, "R", { p: add(J.shoulderR, X([0.22, -0.62 + 0.02 * br, 0.72])), aim: X([0.35, 0.2, 0.9]), palm: X([0.9, 0.1, -0.2]), pose: "fist", pole: [0.6, -1, -0.1] });
    const r = { ...B, p: L3(A.p, B.p, b), aim: unit(L3(A.aim, B.aim, b)), palm: unit(L3(A.palm, B.palm, b)), pole: L3(A.pole, B.pole, b) }; reach(st, "R", r.p, r); hang(st, "L", { fwd: 0.05 - 0.2 * (1 - b), bend: 0.35, out: 0.1 + 0.25 * (1 - b) });
    return { people: [st], solids: [], track: J.pelvis };
  } };
}
function S22A(t, x) {
  const c = x.cues, S = V.DAWN, [a, b] = c.sinkAway, D = DD.empty({ t, u: ease(a, b - 0.25, t), lie: ease(a + 0.45, b, t), mist: 0.6 * ease(c.mist[0] - 0.1, c.mist[1], t), ground: S.cloth }), L = lane("DAWN", t, { mist: 0.25 + 0.25 * ease(b, c.mist[1], t) });
  const girl = on("22A", () => stage(letGo, { a: person("girl"), back: keys([[a, 0], [a + 0.55, 1.06], [a + 0.85, 1]]), sigh: keys([[b - 0.55, 0], [b + 0.2, 1]]), rock: (v) => over(a + 0.3, v, 0.8, 1.1, 3), face: (v) => ({ expr: { from: "scream", to: v < b - 0.5 ? "fear" : "relief", u: v < b - 0.5 ? ease(a - 0.05, a + 0.35, v) : 1 }, look: v < b - 0.4 ? [0.5, 0.1] : [0.1, 0.4] }), state: u({ mud: 0.15, ...rim("right", "rimDawn") }) }, [S.girl[0], S.girl[1], 270, 28], { feetY: S.feetY, t0: b })).draw(t);
  return cam({ z: 1.0 + 0.07 * ease(x.f0, x.f1, t), at: [450, 1200] }, L.back + D.back + chalkIn("DAWN") + L.mid + girl.svg + L.front + L.light);
}
function S22B(t, x) {      // her face over her own fist: it opens, one lobe after the other, and nothing is in it
  const c = x.cues, S = V.DAWN, o = c.emptyHand, L = lane("DAWN", t, { mist: 0.5 }), D = DD.empty({ t, u: 1, lie: 1, mist: 0.6 + 0.4 * lin(x.f0, c.mist[1] + 0.3, t), ground: S.cloth }), op = keys([[o - 0.16, 0], [o + 0.42, 1]])(t);
  const girl = on("22B", () => stage("lookHand", { a: person("girl"), u: u(0.75), state: (v) => ({ face: { expr: { from: "worried", to: "empty", u: ease(o + 0.1, o + 0.4, v) }, look: [0.25, 0.75], blink: blinkAt(v + 0.6, 2) }, ...rim("right", "rimDawn") }) }, [440, 690, 500, 24], { hide: { R: true }, t0: o })).draw(t), sh = girl.at.girl.shoulderR;
  // the hand of CU.emptyHand on an arm of its own: the shoulder lies under the shawl (the shawl is laid over it once more), the elbow low at her side
  const v = (a) => ease(a, a + 0.34, op), ut = { C: v(0.02), B: v(0.14), A: v(0.27), T: v(0.45), palm: v(0.2) }, br = 6 * Math.sin(t * 2.2), H = handAt("girl", "fist", { to: "open", u: (ut.A + ut.B + ut.C) / 3, ut, grip: [622, 1262 + br], by: "palm", k: 455, ang: -34, side: 1, fdir: -26, grey: 0.6, greyTo: 0, greyU: ease(o + 0.25, x.f1 + 0.1, t), owner: "girl.R" });
  const el = [sh[0] - 26, sh[1] + 352 + br * 0.5], A = cuff({ who: "girl", from: [sh[0] - 14, sh[1] + 150], via: el, to: H.at.wrist, k: 430, wide: 2.3, elbow: el, owner: "girl.R" });
  // the end of the shawl over the upper arm, with its fringe: it grows out of the shawl on her, so it has no line on top; it begins under the tip of the braid
  const X = (a, b) => [sh[0] + a, sh[1] + b], le = [X(-76, 84), X(-88, 160), X(-106, 268)], ri = [X(92, 268), X(98, 200), X(96, 140)], hem = [le[2], X(-10, 290), ri[0]], fr = Array.from({ length: 8 }, (_, i) => { const a = i / 7, p = X(lerp(-96, 80, a), 270 + 18 * Math.sin(Math.PI * a)); return `M${Math.round(p[0])} ${Math.round(p[1])}l${(i % 3 - 1) * 5} 44`; }).join("");
  const flap = `<path d="${fr}" stroke="${E.ink}" stroke-width="32" stroke-linecap="round"/><path d="${fr}" stroke="${M.shawl}" stroke-width="16" stroke-linecap="round"/><path d="${relD([[...X(-80, 124), 1], ...le.slice(1, 2), [...le[2], 1], hem[1], [...ri[0], 1], ri[1], [...ri[2], 1]])}" fill="${M.shawl}"/><path d="${[[-50, 158], [12, 196], [58, 150], [-44, 232], [62, 232]].map(([a, b]) => { const p = X(a, b); return `M${Math.round(p[0])} ${Math.round(p[1] + 17)}v-34m0 34q-3-17-17-26m17 26q3-17 17-26`; }).join("")}" fill="none" stroke="${M.shawlL}" stroke-width="8" stroke-linecap="round"/>` + penS([X(-90, 262), X(-10, 278), X(84, 258)], 7, { col: M.shawlL, a: 0.3, b: 0.3 }) + penS(le, 15, { a: 0.5, b: 0 }) + penS(hem, 15, { a: 0, b: 0 }) + penS(ri, 13, { a: 0, b: 0.9 });
  const body = girl.svg + H.svg + A.svg + flap;
  return cam({ z: 1.02 + 0.06 * lin(x.f0, x.f1, t), at: [600, 1200] }, `<g transform="${SP.cam({ z: 1.35, at: [540, 900] })}">${L.back}${D.back}</g>` + L.mid + L.front + body + L.light);      // the mist stays behind her
}

// ================================================================ 23  THE HUG
// for the seat: no feet of his own (CU.frontFeet are his feet), arms a little shorter, as we look down on them
const sitter = () => (cast.sitter ??= (() => { const P = person("boy", false, { feet: { none: true } }); return { ...P, prop: { ...P.prop, ua: 0.9, fa: 0.8 } }; })());
// bare toes for the side view: four round lobes, lighter than the mud on the foot
const toesOf = (m) => ({ lobes: true, lobeC: () => { const s = SC.skinOf(0); return { f: SC.mix(s.f, M.mudLit, m), d: SC.mix(s.s, M.mud, m) }; } });
function S23A(t, x) {
  const c = x.cues, [a, b] = c.sitUp, w = x.word("L20", 1) ?? 65.1, L = lane("HUG.A", t, { mist: 0.25 });
  const q = on("23A", () => stage("sitUpLane", { a: sitter(), prop: -5, knee: true, u: (v) => clamp(0.12 + 0.88 * ease(a - 0.02, b, v) + 0.0 * v), look: keys([[w - 0.12, 0], [w + 0.3, 1], [66.0, 1], [66.25, 0.55]]), state: (v) => ({ grey: 0, mud: 0.8, face: { talk: x.talk("L20", v), blink: Math.max(blinkAt(v, 6), Math.sin(Math.PI * lin(b - 0.05, b + 0.13, v)), Math.sin(Math.PI * lin(b + 0.36, b + 0.5, v))), look: [0.3 * (1 - ease(w - 0.1, w + 0.2, v)), 0.7 * ease(w - 0.15, w + 0.12, v)] }, ...rim("right", "rimDawn") }) }, [520, 800, 322, -12], { t0: 65.6 })).draw(t);
  // his bare feet, big before us; the toes try whether they are his
  const wg = ease(w + 0.25, w + 0.45, t), tw = (i) => wg * (0.5 + 0.5 * Math.sin(t * 15 + i * 2)), up = 60 * (1 - ease(a - 0.02, b, t)), feet = quiet(() => CU.frontFeet({ at: { footR: [300, 0], toeR: [306, 1792 + up], footL: [566, 0], toeL: [568, 1764 + up] }, k: 335, hem: false, mud: 0.5, grey: 0, wig: { L: tw(0), R: tw(1) } }).svg);
  return cam({ z: 1.0 + 0.03 * lin(x.f0, x.f1, t) + 0.13 * ease(w - 0.1, w + 0.8, t), at: [450, 1560] }, L.back + LN.birds(t, { x: 760, y: 330, k: 1, n: 5 }) + L.mid + q.svg + feet + L.front + L.light);
}
function S23B(t, x) {
  const c = x.cues, s = t - (c.fly - 0.02), f = ease(0.56, 1.15, s), land = c.fly + 1.1, L = lane("HUG.B", t, { mist: 0.25 });
  const q = on("23B", () => stage("flyHug", { a: person("girl", false, { feet: toesOf(0.1) }), b: person("boy", false, { feet: toesOf(0.3) }), state: u({ mud: 0.2 }), stateB: u({ mud: 0.24 }) }, V.HUG.B.boy, { who: 1 })).draw(Math.max(0, s));
  return cam({ z: 1.02 + 0.07 * ease(0, 1.4, s), at: [540, 1050], d: [0, over(land, t, 13, 4, 7)] }, L.back + LN.birds(t, { x: 300, y: 420 - 160 * ease(land, land + 0.6, t), k: 1, n: 6 }) + L.mid + `<g transform="translate(${(66 * (1 - ease(0.3, 0.8, s)) - 405 * f).toFixed(1)} ${(-70 * f).toFixed(1)})">${q.svg}</g>` + spray(640, 1600, lin(land - 0.1, land + 0.45, t), 10, 220, 6) + L.front + L.light);
}

export function draw(shot, t, x) {
  if (shot === 10) return x.framing === "B" ? S10B(t, x) : S10A(t, x);
  if (shot === 18) return x.framing === "B" ? S18B(t, x) : S18A(t, x);
  if (shot === 19) return S19(t, x);
  if (shot === 20) return S20(t, x);
  if (shot === 21) return x.framing === "A" ? S21A(t, x) : HEEL(t, x);
  if (shot === 22) return x.framing === "B" ? S22B(t, x) : S22A(t, x);
  return x.framing === "B" ? S23B(t, x) : S23A(t, x);
}
