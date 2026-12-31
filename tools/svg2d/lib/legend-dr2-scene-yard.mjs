// Wake the dead: shots 1, 2, 3, 16, 17, 18 (part A, the churchyard by night). Composer YARD (Opus), 24 Dec 2026. Grown out of proof/frames.mjs (K).
// ============================== USAGE ==============================
//   HAS = shot numbers; draw(shot, t, x) -> svg body without grade / vignette / grain (the board does mood, grade, captions).
//   One function per framing: P1 P2 P3 P16 P17A P17B P17C P18A P18E (S) -> svg, S = plain numbers from st1 .. st18 (seconds of the shot, words of the kit). 17D IS shot 1: P1(st1(seconds since the cut)).
//   Beats for the mix (seconds of the shot): 1 fingers through the snow .40 .50 .75 | 2 the shell on "sister." | 3 hands .20 .32, lid first push .40, open .80 to .96 | 16 down from the wall 1.2, wave 1.9, claws slap down 2.35 2.55 2.8 2.85 2.95 | 17D as shot 1 | 18 thuds = THUDS (.32 .78 1.24, nine 1.68 to 1.77).
// ===================================================================
import * as DR from "./legend-dr2-look.mjs";
import * as DP from "./legend-dr2-plan.mjs";
import * as Y from "./legend-dr2-yard.mjs";
import * as WV from "./legend-dr2-breaker.mjs";
import * as D from "./folklore/cast/dr2-dead.mjs";
import * as B from "./folklore/cast/dr2-draug.mjs";
import * as P from "./folklore/base/people/draug.mjs";
import { DR_MOVES as N } from "./folklore/base/moves-draug.mjs";
import { reach, solved, within } from "./folklore/base/figure.mjs";
import { add, mv } from "./kit/skeleton.mjs";
const { M, E, clamp, lerp, hash } = DR, { HH } = P, TAU = Math.PI * 2;

// ---- helpers
const once = new Map(), mk = (key, f) => { if (!once.has(key)) once.set(key, f()); return once.get(key); };
const ola = () => P.makeOla({ cap: false, vest: false }), liv = () => P.makeLiv({ feet: "sock" });
const soft = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const out = (a, b, v) => { const u = clamp((v - a) / (b - a)); return 1 - (1 - u) ** 3; };   // fast in, long settle
const keys = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], soft(K[i - 1][0], K[i][0], t)); return K.at(-1)[1]; };
const pop = (a, l, t) => (t < a || t > a + l ? 0 : (1 - (t - a) / l) ** 2);   // a blow that dies away
const wob = (t, s = 0) => 0.6 * Math.sin(t * 1.1 + s) + 0.4 * Math.sin(t * 2.3 + 2 * s);
const thin = (s, tol = 0.6) => P.slim(s, tol), scr = (s) => `<g style="mix-blend-mode:screen">${s}</g>`, g = (tr, s) => `<g transform="${tr}">${s}</g>`;
const st = (cam, x, z, y = 0) => { const q = DP.at(cam, x, y, z); return { x: q.x, y: q.y, m: q.m }; };
const place = (f, cam, x, z, yaw, o = {}) => { const q = DP.at(cam, x, o.y ?? 0, z); return P.putAt(f, { x: q.x, y: q.y, m: o.m ?? q.m, yaw, tilt: o.tilt ?? clamp((cam.h - 0.7) / q.Z, 0.02, 0.6) }); };
const nod = (f, i, o) => { const s = f.people[i], h = s.pose.head ?? {}; s.pose.head = { ...h, nod: (h.nod ?? 0) + (o.nod ?? 0), yaw: (h.yaw ?? 0) + (o.yaw ?? 0), tilt: (h.tilt ?? 0) + (o.tilt ?? 0) }; s._s = null; return f; };   // head only, on top of the move
// 16, 17A: her far arm goes round his neck from below (elbow down, the sleeve on his collar bone), his mouth stays free
const lowArm = (f) => { const [A, B] = f.people, s = solved(A), U = (v) => mv(s.Ru, v), r = { p: add(s.J.chest, U([0.02, -0.1, 0.5])), aim: U([-0.82, -0.42, 0.06]), palm: U([0, 0, -1]), pose: "chest", pole: [0.5, -1.2, 0.35] }, q = within(B, "L", r, 0.98); reach(B, "L", q.p, q); B._s = null; return f; };
const BEAT = 0.62;
// the sea light stands behind him: his outline must read on a phone
const halo = (x, y, r, a) => { const id = DR.uid("ha"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${E.sea}" stop-opacity=".95"/><stop offset=".55" stop-color="${E.seaM}" stop-opacity=".5"/><stop offset="1" stop-color="${E.seaM}" stop-opacity="0"/></radialGradient><ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${r}" ry="${(r * 0.86).toFixed(0)}" fill="url(#${id})" opacity="${a.toFixed(3)}" style="mix-blend-mode:screen"/>`; };
let NOW = {};   // the state the faces of a move read (set right before move.at)
const at = (move, S, t) => { NOW = S; return move.at(t); };
// a foot that lands kicks snow up: L lands at phase 0, R at .5
const kicks = (cam, t, pos, phase = 0, size = 0.42) => { let s = ""; for (const [ph, sd] of [[0, 1], [0.5, -1]]) { const q = (((t / BEAT + phase - ph) % 1) + 1) % 1, u = q / 0.55; if (u <= 0 || u >= 1) continue; const [x, z] = pos(t - q * BEAT, sd), p = st(cam, x, z); s += D.puff(p.x, p.y, p.m, u, 3 + sd + Math.floor(t / BEAT), size); } return s; };

// ================================================================ 1 (and 17D): frame 0
const RUN1 = 0.18;   // phase of the run at frame 0: mid-stride
export const st1 = (s) => ({ t: s, z: 17.85 - 0.42 * s, dz: 0.22 - 0.2 * s, close: soft(0, 2.2, s), push: 1 + 0.06 * soft(0, 2.4, s), lean: 0.79 + 0.03 * soft(0, 2.2, s), hands: [0.28, 0.38, 0.62].map((a) => clamp((s - a) / 0.42)), water: 0.3 + 0.1 * Math.sin(s * 2.6) });
export function P1(S) {
  const { t } = S, cam = DP.cam("ROW", { dx: 0.22, dz: S.dz }), Yd = Y.yard(cam, t, { waterOver: S.water, seaGlow: 0.6, snow: 0.4 });
  const mv = mk("pig1", () => N.piggyback({ a: ola(), b: liv(), look: 0.42, fear: 1, phase: RUN1, face: { blink: 0 }, faceB: (q) => ({ expr: "fright", blink: 0, sea: 0.3, seaFrom: 1, look: [0.6, -0.2 - 0.1 * Math.sin(q * 3)] }) }));
  const f = at(mv, S, t), kids = place(f, cam, -0.1, S.z, -14), cap = [0, 0.155, 0.31, 0.465].map((d) => { const p = kids.cam.px(mv.at(t - d).at.cap); return [p[0], p[1]]; }).reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]), c = 1 - S.close;   // the claw follows her, not her bouncing
  const q0 = st(cam, -0.32, 19.7), d = B.draug("climb", { x: q0.x + 9 * Math.sin(t * 2.1), y: q0.y + 26 * S.close + 6 * Math.sin(t * 2.9), m: q0.m * (1 + 0.055 * S.close), t, u: S.lean, wall: Y.wallTop(cam, 0).y, flip: true, hand: [cap[0] + 28 + 44 * c, cap[1] - 34 - 26 * c + 5 * Math.sin(t * 7)], look: cap, part: 0.4, glow: 0.75, sway: Math.sin(t * 2.6) * 0.6 });
  const H = [[-0.86, 18.55, 1, 1, 1, 1], [0.9, 18.85, 1, -1, 6, 0.92], [0.38, 17.98, 1, 1, 9, 0.95]].map(([x, z, v, side, seed, size], i) => { const p = st(cam, x, z); return S.hands[i] > 0.01 ? D.groundHand({ x: p.x, y: p.y, m: p.m, u: S.hands[i], v, side, t, seed, size }).all : ""; });
  const all = Yd.back + halo(d.at.face[0], d.at.face[1] + 60, 760, 0.55 + 0.06 * Math.sin(t * 5)) + Yd.mid + d.back + Yd.front + Y.shadowUnder(cam, -0.1, S.z, 0.4) + Yd.light + H[0] + H[1] + kids.svg + kicks(cam, t, (q, sd) => [-0.1 + 0.05 * sd, st1(q).z - 0.05], RUN1) + d.front + d.hands + H[2] + scr(d.light);
  return g(DP.push(S.push, [kids.at.cap.x, 900]), all);
}

// ================================================================ 2: one shell opens
export const st2 = (s, w = { drowned: 0.48, sister: 1.65 }) => {
  const a = w.sister - 0.05, slow = s < a ? s : a + 0.1 * (s - a) + 0.9 * (1 - Math.exp(-(s - a) * 7)) / 7;   // then everything holds its breath
  return { t: slow, s, part: 0.12 + 0.3 * out(w.drowned - 0.08, w.drowned + 0.7, s), one: s < w.sister ? 0 : clamp((s - w.sister) / 0.16) * (1 + 0.12 * pop(w.sister + 0.16, 0.3, s)), eyes: soft(w.sister + 0.06, w.sister + 0.16, s), see: soft(w.drowned, w.drowned + 0.25, s), push: 1 + 0.09 * soft(0, 2.6, s), near: soft(0, 1.5, s) };
};
export function P2(S) {
  const { t } = S, cam = DP.cam("ROW", { zoom: 1.5, dz: 1.2 - 0.25 * t, dh: 0.3 }), Yd = Y.yard(cam, S.s, { snow: 0.3, seaGlow: 0.6 });
  const mv = mk("pig2", () => N.piggyback({ a: ola(), b: liv(), look: 0.8, fear: 1, side: "L", faceB: () => ({ blink: NOW.one > 0 ? 0 : undefined, sea: 0.12 + 0.2 * NOW.part + 0.4 * NOW.one, seaFrom: 1, look: [lerp(0.55, 0.95, NOW.see) - 0.15 * NOW.eyes, lerp(-0.35, 0.05, NOW.see) + 0.05 * NOW.eyes], expr: { from: "back", to: "awe", u: clamp(0.35 + 0.65 * NOW.see) } }) }));
  const f = at(mv, S, t), b = Math.sin(t / BEAT * 2 * TAU), kids = P.putAt(f, { cam: P.camAt(f.people[1], [335 + 5 * Math.sin(t / BEAT * TAU), 1010 + 9 * b, 540], { yaw: -64, tilt: 0.08 }) });
  const d = B.draugHead({ x: lerp(1040, 985, S.near) + 4 * wob(S.s, 1), y: 900 + 6 * wob(S.s, 3), k: 900, yaw: -25, part: S.part, one: S.one, look: [380, 1000], t: S.s, glow: 0.3 + 0.3 * S.one, hang: 1.2, sway: 0.5 * wob(S.s) * (1 - 0.7 * S.one) });
  return g(DP.push(S.push, [640, 960]), Yd.back + Yd.mid + Yd.light + d.back + kids.svg + d.front + scr(d.light));
}

// ================================================================ 3: the lid comes up
export const st3 = (s) => ({ t: s, hands: [clamp((s - 0.02) / 0.3), clamp((s - 0.14) / 0.3)], grave: 0.12 + 0.8 * out(0, 0.7, s), tilt: keys([[0.3, 88], [0.5, 81], [0.64, 83.5], [0.96, 69.5], [1.06, 71.5], [1.3, 67.5]], s), snow: 1 - 0.6 * soft(0.6, 1.1, s), run: s, shake: pop(0.45, 0.2, s) + pop(0.85, 0.25, s) });
export function P3(S) {
  const { t } = S, cam = { ...DP.cam("GROUND", { dx: 0.3 - 0.08 * t, dz: -0.13, dh: 0.12, zoom: 1.22 }), hy: 930 + 7 * S.shake * Math.sin(t * 70) }, Yd = Y.yard(cam, t, { graves: (i) => (i === 9 ? S.grave : i === 10 ? 0.2 + 0.1 * t : 0), snow: 0.35 });
  const kids = place(mk("pig3", () => N.piggyback({ a: ola(), b: liv(), look: 0.8, side: "L" })).at(t), cam, -1.75, 13.75 - 2.5 * (S.run - 0.1), -84), L = D.lid({ cam, i: 9, wx: -0.62, wz: 12.8, wy: 0.02, heading: -90, tilt: S.tilt, snow: S.snow, inside: true });
  const [a, b] = [L.at.topL, L.at.topR].sort((p, q) => p[0] - q[0]), h = (wx, wz, to, side, seed, u) => { const p = st(cam, wx, wz); return u > 0.01 ? D.groundHand({ ...p, u, v: 0, side, t, seed, size: 1.12, to }).all : ""; };   // rooted in the snow left and right of the grave, the lobes on the corners of the lid
  return Yd.back + Yd.mid + kids.svg + L.all + Y.lip(cam, 9, S.grave) + h(1.28, 12.27, [a[0] + 66, a[1] + 34], 1, 1, S.hands[0]) + h(1.36, 13.33, [b[0] - 66, b[1] + 30], -1, 2, S.hands[1]) + Yd.front + Yd.light;
}

// ================================================================ 16: over the wall
const W16 = { x: 0.55, z: 20.5, yaw: 42, T: 1.4 };
export const st16 = (s) => ({ t: s, u: clamp(0.24 + 0.76 * s / W16.T), run: Math.max(0, s - W16.T), hit: s - 1.9, claws: [2.12, 2.32, 2.55, 2.62, 2.72].map((a) => clamp((s - a) / 0.28)), glow: 0.55 + 0.45 * soft(0.6, 2.2, s), come: soft(0.2, 2.1, s), rise: soft(2.2, 3.4, s) });
export function P16(S) {
  const { t } = S, sh = pop(0, 0.35, S.hit), cam = DP.cam("WALL", { dz: 3.6, dx: -0.35 + 0.1 * soft(0, 2, t), zoom: 1.42, py: 300 + 14 * sh * Math.sin(t * 60) }), Yd = Y.yard(cam, t, { seaGlow: S.glow, waterOver: S.hit < 0.5 ? 0 : 0.6 * (1 - 0.35 * soft(0.7, 1.4, S.hit)), snow: 0.4 });
  const c = S.come, many = (line, headLod) => B.crowd(t, { cam, line, dir: [0, 0], wave: false, open: 1, part: 1, headLod, rise: lerp(0.75, 1, c) }).back;
  const cr = { back: many([[60, 26], [-0.75, 24.6 - 1.6 * c], [2.6, 26 - 3 * c]], 2) + many([[1.1 - 0.15 * S.rise, 25 - 2.6 * c - 0.9 * S.rise]], 0) };   // only the one in the middle gets the full crust
  const a = W16.yaw * Math.PI / 180, dir = [Math.sin(a), -Math.cos(a)], climb = S.run <= 0, stum = pop(0.02, 0.45, S.run), go = 0.62 + 2.3 * S.run - 0.25 * (1 - Math.exp(-S.run * 5)), X = climb ? W16.x : W16.x + dir[0] * go, Z = climb ? W16.z : W16.z + dir[1] * go;
  const fb = { sea: 0.35, seaFrom: -1 }, mv = climb ? mk("cl16", () => N.piggyback({ a: ola(), b: liv(), mode: "climb", look: 0.8, side: "R", u: () => NOW.u, wet: 0.6, faceB: fb })) : mk("rn16", () => N.piggyback({ a: ola(), b: liv(), look: 0.8, side: "R", wet: 0.6, phase: 0.27 - W16.T / BEAT, lean: () => 16 * NOW.st, faceB: fb }));
  const gone = DP.at(cam, X, 0, Z).Z < 0.6 || DP.at(cam, X, 0, Z).x > 1750, kids = gone ? { svg: "" } : place(lowArm(at(mv, { ...S, st: stum }, t)), cam, X, Z, W16.yaw), behind = climb && S.u < 0.56;
  const claw = ([x, side, size, an], i) => { const u = S.claws[i]; if (u <= 0) return ""; const p = Y.wallTop(cam, x), dig = soft(0.1, 1.2, t - 2.9 - 0.06 * i), h = B.draugHand({ x: p.x, y: p.y + (lerp(0.12, -0.03, out(0, 0.5, u)) + 0.05 * dig + 0.012 * Math.sin(t * 9 + i * 2) * dig) * p.m, ang: lerp(-70, an, soft(0.3, 1, u)) + 5 * pop(1, 0.2, u), k: size * p.m, side, pose: "lay", t, seed: x + 3 }); return h.back + h.front; };
  const L = [[-0.35, 1, 0.42, 78], [1.05, -1, 0.36, 100], [0.2, -1, 0.34, 66], [1.5, 1, 0.4, 84], [0.66, 1, 0.31, 96]].map(claw).join(""), w = Y.wallTop(cam, 0.4), cid = DR.uid("bk"), mid16 = thin(Yd.mid, 0.9) + (climb ? "" : heap(cam, 1, 1, 0));   // the heap stays on the wall until the water takes it

  return thin(Yd.back, 0.8) + thin(cr.back, 1.3) + `<clipPath id="${cid}"><path d="M-80 -200H1160V${(w.y + 0.03 * w.m).toFixed(0)}H-80Z"/></clipPath>` + (S.hit < 0.02 ? `<g clip-path="url(#${cid})">${breaker(w, S.hit)}</g>` + mid16 : mid16 + `<g clip-path="url(#${cid})">${breaker(w, S.hit)}</g>`) + burst(w, S.hit) + L + Yd.light + (behind ? overWall(cam, kids.svg, lerp(0.085, 0.03, soft(0.4, 0.5, S.u))) + heap(cam, S.u, 0) : (climb ? heap(cam, S.u, soft(0.56, 1, S.u)) : "") + kids.svg) + (climb || gone ? "" : kicks(cam, t, () => [X, Z], 0.27 - W16.T / BEAT)) + Yd.front;
}
// the snow on the wall that his knee pushes up into a heap: he kneels IN it (in front of him while he is still coming over, behind him when he drops)
function heap(cam, u, h, lit = 0.12) {   // lit: the sea light on it when it is drawn after Yd.light
  const a = soft(0.24, 0.36, u); if (a < 0.02) return ""; const P = [[-0.27, -0.09], [-0.25, 0.0], [-0.2, 0.04], [-0.13, 0.066], [-0.07, 0.074], [0.0, 0.092], [0.05, 0.088], [0.11, 0.07], [0.17, 0.062], [0.23, 0.045], [0.29, 0.015], [0.34, -0.03], [0.36, -0.09]].map(([x, y], i) => { const w = Y.wallTop(cam, 0.55 + x * 1.2); return [w.x, w.y - (y * a + (y > 0 ? 0.012 * (hash(i * 3.3) - 0.5) : 0) - 0.02 * h) * w.m]; }), m = Y.wallTop(cam, 0.55).m;
  let lumps = ""; for (let i = 0; i < 9; i++) { const x = 0.55 + (hash(i * 2.9) - 0.42) * 0.85, w = Y.wallTop(cam, x), q = clamp((u - 0.3 - 0.03 * i) / 0.35), r = m * (0.012 + 0.016 * hash(i * 5.3)), yy = w.y + (-0.03 + 0.9 * q * q - 0.25 * q) * m; if (q > 0 && q < 1) lumps += `M${(w.x - r).toFixed(0)} ${yy.toFixed(0)}q${(r * 0.4).toFixed(0)} ${(-r * 1.3).toFixed(0)} ${(r * 1.2).toFixed(0)} ${(-r * 0.9).toFixed(0)}t${(r * 0.7).toFixed(0)} ${(r * 1.1).toFixed(0)}t${(-r).toFixed(0)} ${(r * 0.8).toFixed(0)}z`; }
  return `<path d="${WV.cur(P)}" fill="${DR.mix(DR.mix(M.snow, M.snowL, 0.6), E.sea, lit)}"/><path d="${WV.cur(P.slice(1, 12), false)}" fill="none" stroke="${E.ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="${(0.9 - 0.6 * h).toFixed(2)}"/><path d="${lumps}" fill="${M.snowL}" stroke="${E.ink}" stroke-width="3"/>`;
}
// somebody who is still behind the wall, but drawn after the light: only what looks over the snow on top of it
function overWall(cam, s, up = 0) { const id = DR.uid("ow"), L = Array.from({ length: 15 }, (_, i) => Y.wallTop(cam, -1.4 + i * 0.28)); return `<clipPath id="${id}"><path d="M-400 -400L${L.map((p) => `${p.x.toFixed(0)} ${(p.y - up * p.m).toFixed(0)}`).join("L")}L1500 -400Z"/></clipPath><g clip-path="url(#${id})">${s}</g>`; }
// the wave: a black swell stands up behind the wall, curls over to the right, breaks on the stones; sheets and spray fly the way it was going, the rest runs down the wall
const breaker = (w, q) => WV.curl(q, w.y + 0.05 * w.m, w.m);
function burst(w, q) {
  if (q <= 0.06) return ""; const y = w.y + 0.03 * w.m, m = w.m, C = (x0, x1, n, ang, v, seed, o = {}) => ({ x0, x1, y, m, q: q - 0.07 - (o.d ?? 0), n, ang, v, seed, spread: o.spread ?? 20, size: o.size ?? 0.08, dur: 0.34, back: o.back, shade: o.shade, tail: o.tail, sink: 0.55 });
  return WV.plume([C(380, 1080, 44, 66, 5.4, 3, { back: true, size: 0.11 }), C(-60, 460, 24, 78, 4, 8, { back: true, d: 0.05, size: 0.09 }), C(420, 1120, 46, 64, 2.9, 21, { size: 0.13, shade: 0.6, tail: 3.5 }), C(-60, 560, 30, 74, 2.2, 31, { d: 0.05, size: 0.12, shade: 0.55, tail: 3 }), C(520, 1100, 46, 58, 4.8, 5, { d: 0.01, size: 0.075 }), C(-40, 640, 32, 70, 3.4, 12, { d: 0.06, size: 0.06 })]) + WV.overStones(q, w.y + 0.05 * m, m) + WV.drops({ x0: 380, x1: 1000, y, m, q: q - 0.07, n: 70, ang: 62, spread: 40, v: 5.4, g: 7.5, seed: 4, size: 0.5 });
}

// ================================================================ 17: he decides
export const st17A = (s, d) => ({ t: s, go: 2.45 * s, rise: 0.24 + 0.3 * soft(0, 0.85 * d, s) });
export function P17A(S) {
  const { t } = S, kx = -2.55 + 0.19 * S.go, kz = 15.7 - 0.98 * S.go, cam = { world: "yard", x: kx - 1.52, z: kz - 1.4, h: 1.2 + 0.012 * Math.sin(t * 9), head: 45 - 5.5 * t, f: 1500, hy: 900 }, Yd = Y.yard(cam, t, { seaGlow: 0.8, snow: 0.4, near: 1.2 });
  const d = B.draug("climb", { ...st(cam, 1.5, 20.3), t, u: S.rise, wall: Y.wallTop(cam, 1.5).y, part: 1, open: 0, glow: 0.9 }), q = st(cam, 1.5, 21);
  const mv = mk("pig17", () => N.piggyback({ a: ola(), b: liv(), look: (q) => 0.8 + 0.08 * Math.sin(q * 2.2), side: "R", wet: 0.6, faceB: { sea: 0.25, seaFrom: -1 } }));
  return Yd.back + halo(q.x, q.y - 1.7 * q.m, 2.4 * q.m, soft(0.15, 0.5, S.rise)) + d.back + d.front + d.hands + scr(d.light) + Yd.mid + Yd.light + Y.shadowUnder(cam, kx, kz, 0.36) + kicks(cam, t, (q) => [-2.55 + 0.19 * 2.45 * q, 15.7 - 0.98 * 2.45 * q]) + place(lowArm(mv.at(t)), cam, kx, kz, 56).svg + Yd.front;
}
// B: w = seconds of "ask" and "pay" in this framing
export const st17B = (s, d, w = { ask: 0.65, pay: 1.28 }) => ({ t: s, d, sea: 0.15 + 0.45 * soft(0, d, s), shut: soft(w.ask - 0.02, w.ask + 0.12, s) * (1 - soft(w.pay - 0.16, w.pay - 0.03, s)), dec: soft(w.pay - 0.2, w.pay + 0.02, s), down: soft(w.ask - 0.3, w.ask, s) * (1 - soft(w.pay - 0.2, w.pay + 0.1, s)), back: 1 - soft(w.ask - 0.4, w.ask - 0.25, s), her: soft(w.pay, w.pay + 0.12, s) });
export function P17B(S) {
  const { t } = S, cam = { ...DP.cam("ROW", { zoom: 1.25, dx: -2.1, dz: -0.6 - 2 * t, dh: 0.02 * Math.sin(t / BEAT * 2 * TAU) }), cut: 5 }, Yd = Y.yard(cam, t, { seaGlow: 1, snow: 0.4 });
  const mv = mk("pig17b", () => N.piggyback({ a: ola(), b: liv(), look: 0.35, side: "L", face: () => ({ expr: { from: { from: "runFear", to: "willI", u: 1 - NOW.back }, to: "decided", u: NOW.dec }, blink: NOW.shut, look: [0.55 * NOW.back, 0.1 + 0.45 * NOW.down - 0.1 * NOW.dec], sea: NOW.sea, seaFrom: -1 }), faceB: () => ({ expr: "back", sea: NOW.sea, seaFrom: -1, look: [lerp(0.6, -0.8, NOW.her), lerp(-0.1, 0.05, NOW.her)] }) }));
  const f = nod(at(mv, S, t), 0, { nod: 9 * S.down - 5 * S.dec, tilt: -5 * S.down }), b = t / BEAT * TAU, z = 1 + 0.07 * soft(0, S.d, t);
  const kids = P.putAt(f, { cam: P.camAt(f.people[0], [470 + 9 * Math.sin(b), 990 + 15 * Math.sin(2 * b) + 16 * S.down, 480 * z], { yaw: 18, tilt: 0.08 }) });
  return Yd.back + Yd.mid + Yd.light + kids.svg;
}
// C: w = the end of "us!"
export const st17C = (s, d, end = 1.55) => { const t = s < end ? s : end + 0.07 * (s - end) + 0.93 * (1 - Math.exp(-(s - end) * 12)) / 12; return { t, s, shout: soft(0, 0.12, s) * (1 - soft(end, end + 0.14, s)), seek: soft(end + 0.08, end + 0.18, s), over: 0.66 + 0.18 * soft(0.1, end, s), reach: soft(0.3, end, s) }; };
export function P17C(S) {
  const { t } = S, z = 16.95 - 0.35 * t, cam = DP.cam("ROW", { dx: 0.1, dz: 0.45 - 0.35 * t, dh: 0.15 }), Yd = Y.yard(cam, S.t, { waterOver: 0.3, seaGlow: 0.8, snow: 0.4 });
  const mv = mk("pig17c", () => N.piggyback({ a: ola(), b: liv(), look: 0.42, shout: () => NOW.shout, wet: 0.6, face: () => ({ talk: NOW.talk ?? 0, blink: NOW.shout > 0.5 ? 0 : undefined, look: [0.35 * Math.sin(NOW.seek * 5), 0.3 + 0.5 * NOW.seek] }), faceB: { expr: "fright", blink: 0, sea: 0.3, seaFrom: 1 } }));
  const kids = place(nod(at(mv, S, t), 0, { nod: 12 * S.seek - 15 * S.shout }), cam, -0.42, z, -14), cap = kids.at.cap;
  const d = B.draug("climb", { ...st(cam, -0.15, 19.75), t, u: S.over, wall: Y.wallTop(cam, 0).y, flip: true, hand: [lerp(860, cap.x + 90, S.reach), lerp(330, cap.y - 90, S.reach)], look: [cap.x, cap.y], part: 1, glow: 0.8, sway: 0.5 * Math.sin(t * 2.6) });
  return Yd.back + halo(d.at.face[0], d.at.face[1] + 60, 760, 0.6) + Yd.mid + d.back + d.front + d.hands + scr(d.light) + Yd.front + Yd.light + Y.shadowUnder(cam, -0.42, z, 0.4) + kids.svg + kicks(cam, t, (q, sd) => [-0.42 + 0.05 * sd, 16.95 - 0.35 * q]);
}

// ================================================================ 18: all twelve got up
export const THUDS = [0.32, 0.78, 1.24, 1.68];   // carpenter, plaits, old man, nine at once
const rowAt = (s) => D.ORDER.map((_, i) => { const T = i < 3 ? THUDS[i] : THUDS[3] + 0.09 * hash(i * 3.3), a = T - 0.52; return s < T ? 0.6 * clamp((s - a) / 0.52) ** 1.25 : 0.6 + 0.4 * clamp((s - T) / 0.75); });
export const st18 = (s, d) => ({ t: s, d, u: rowAt(s), jolt: THUDS.reduce((v, T, i) => v + (i === 3 ? 2 : 1) * pop(T, 0.25, s), 0) });
export function P18A(S) {
  const { t } = S, cam = DP.cam("LONGROW", { dx: 0.74 + 0.12 * soft(0, 2, t), dz: 1.3, dh: -0.4, dhead: -4, py: 850 + 9 * S.jolt * Math.sin(t * 75), zoom: 1 + 0.03 * soft(0, 2, t) }), Yd = (cam.hy -= 40, Y.yard(cam, t, { snow: 0.4, seaGlow: 0.4 })), R = D.row(t, { cam, u: S.u, stand: [0.1, 0.62, 0.95, 1.28, 1.15, 0.98, 0.8, 0.62, 0.45, 0.28, 0.12, -0.05] });   // the far ones stand further left: all twelve heads and lids stay in the picture
  const kids = place(mk("stand18", () => N.piggyback({ a: ola(), b: liv(), mode: "stand", look: (q) => 0.55 + 0.35 * Math.sin(q * 2.4), side: "R" })).at(t), cam, -2.35, 8.6, 40);
  return thin(Yd.back + Yd.mid + R.back, 1.3) + Y.shadowUnder(cam, -2.35, 8.6, 0.6) + thin(kids.svg, 0.8) + R.mid.map((q) => thin(q.svg, q.i > 3 ? 1.3 : 0.7)).join("") + Yd.front + Yd.light;
}
export function P18E(S) {
  const { t } = S, u = soft(1.7, 3.7, t), cam = { world: "yard", x: 3.5 - 0.2 * u, z: 9.3 + 1.7 * u, h: 2.9 - 0.15 * u, head: -23 + 3 * u, f: 1650, hy: 640 + 9 * S.jolt * Math.sin(t * 75) }, Yd = Y.yard(cam, t, { snow: 0.4, seaGlow: 0.6 }), R = D.row(t, { cam, u: S.u, stand: [0, 0, 0, 0, 0, 0, 0, 0.1, 0.1, 0.1, 0.1, 0.1] });
  return Yd.back + Yd.mid + R.back + R.mid.map((q) => q.svg).join("") + Yd.front + Yd.light;
}

// ================================================================ the board's door
export const HAS = [1, 2, 3, 16, 17, 18];
export function draw(shot, t, x) {
  const s = x.s, w = (id, k, from, d) => { const v = x.word(id, k); return v == null ? d : v - from; };
  if (shot === 1) return P1(st1(s));
  if (shot === 2) return P2(st2(s, { drowned: w("L02", "drowned", x.t0, 0.48), sister: w("L02", "sister.", x.t0, 1.65) }));
  if (shot === 3) return P3(st3(s));
  if (shot === 16) return P16(st16(s));
  if (shot === 17) { const q = t - x.f0, d = x.f1 - x.f0;
    if (x.framing === "A") return P17A(st17A(q, d));
    if (x.framing === "B") return P17B(st17B(q, d, { ask: w("L14", "ask", x.f0, 0.65), pay: w("L14", "pay", x.f0, 1.28) }));
    if (x.framing === "C") return P17C({ ...st17C(q, d, Math.min(d - 0.45, (x.voEnd("L15") ?? x.f0 + 1.5) - x.f0)), talk: x.talk("L15", t) });
    return P1(st1(q)); }
  if (shot === 18) { const S = st18(s, x.d); return x.framing === "E" ? P18E(S) : P18A(S); }
  return "";
}
