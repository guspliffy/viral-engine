// Wake the dead: shots 1, 2, 3, 16, 17, 18 (part A, the churchyard by night). Composer YARD (Opus), 24 Dec 2026. Grown out of proof/frames.mjs (K).
// ============================== USAGE ==============================
//   HAS = shot numbers; draw(shot, t, x) -> svg body without grade / vignette / grain (the board does mood, grade, captions).
//   One function per framing: P1 P2 P3 P16 P17A P17B P17C P18A P18E (S) -> svg, S = plain numbers from st1 .. st18 (seconds of the shot, words of the kit). 17D IS shot 1: P1(st1(seconds since the cut)).
//   Beats for the mix (seconds of the shot): 1 fingers through the snow .40 .50 .75 | 2 the shell on "sister." | 3 hands .20 .32, lid first push .40, open .80 to .96 | 16 down from the wall 1.2, wave 1.9, claws slap down 2.35 2.55 2.8 2.85 2.95 | 17D as shot 1 | 18 thuds = THUDS (.32 .78 1.24, nine 1.68 to 1.77).
// ===================================================================
import * as DR from "./legend-dr2-look.mjs";
import * as DP from "./legend-dr2-plan.mjs";
import * as Y from "./legend-dr2-yard.mjs";
import * as D from "./folklore/cast/dr2-dead.mjs";
import * as B from "./folklore/cast/dr2-draug.mjs";
import * as P from "./folklore/base/people/draug.mjs";
import { DR_MOVES as N } from "./folklore/base/moves-draug.mjs";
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
  const { t } = S, sh = pop(0, 0.35, S.hit), cam = DP.cam("WALL", { dz: 3.6, dx: -0.35 + 0.1 * soft(0, 2, t), zoom: 1.42, py: 300 + 14 * sh * Math.sin(t * 60) }), Yd = Y.yard(cam, t, { seaGlow: S.glow, waterOver: 0.6 * out(0, 0.5, S.hit) * (1 - 0.35 * soft(0.7, 1.4, S.hit)), snow: 0.4 });
  const c = S.come, many = (line, headLod) => B.crowd(t, { cam, line, dir: [0, 0], wave: false, open: 1, part: 1, headLod, rise: lerp(0.75, 1, c) }).back;
  const cr = { back: many([[60, 26], [-0.75, 24.6 - 1.6 * c], [2.6, 26 - 3 * c]], 2) + many([[1.1 - 0.15 * S.rise, 25 - 2.6 * c - 0.9 * S.rise]], 0) };   // only the one in the middle gets the full crust
  const a = W16.yaw * Math.PI / 180, dir = [Math.sin(a), -Math.cos(a)], climb = S.run <= 0, stum = pop(0.02, 0.45, S.run), go = 0.62 + 2.3 * S.run - 0.25 * (1 - Math.exp(-S.run * 5)), X = climb ? W16.x : W16.x + dir[0] * go, Z = climb ? W16.z : W16.z + dir[1] * go;
  const fb = { sea: 0.35, seaFrom: -1 }, mv = climb ? mk("cl16", () => N.piggyback({ a: ola(), b: liv(), mode: "climb", look: 0.8, side: "R", u: () => NOW.u, wet: 0.6, faceB: fb })) : mk("rn16", () => N.piggyback({ a: ola(), b: liv(), look: 0.8, side: "R", wet: 0.6, phase: 0.27 - W16.T / BEAT, lean: () => 16 * NOW.st, faceB: fb }));
  const gone = DP.at(cam, X, 0, Z).Z < 0.6 || DP.at(cam, X, 0, Z).x > 1750, kids = gone ? { svg: "" } : place(at(mv, { ...S, st: stum }, t), cam, X, Z, W16.yaw), behind = climb && S.u < 0.56;
  const claw = ([x, side, size, an], i) => { const u = S.claws[i]; if (u <= 0) return ""; const p = Y.wallTop(cam, x), dig = soft(0.1, 1.2, t - 2.9 - 0.06 * i), h = B.draugHand({ x: p.x, y: p.y + (lerp(0.12, -0.03, out(0, 0.5, u)) + 0.05 * dig + 0.012 * Math.sin(t * 9 + i * 2) * dig) * p.m, ang: lerp(-70, an, soft(0.3, 1, u)) + 5 * pop(1, 0.2, u), k: size * p.m, side, pose: "lay", t, seed: x + 3 }); return h.back + h.front; };
  const L = [[-0.35, 1, 0.42, 78], [1.05, -1, 0.36, 100], [0.2, -1, 0.34, 66], [1.5, 1, 0.4, 84], [0.66, 1, 0.31, 96]].map(claw).join(""), w = Y.wallTop(cam, 0.4);
  return thin(Yd.back, 0.8) + thin(cr.back, 1.3) + thin(Yd.mid, 0.9) + spray(w, S.hit, 1080) + L + Yd.light + (behind ? overWall(cam, kids.svg, lerp(0.085, 0, soft(0.44, 0.55, S.u))) : kids.svg) + (climb || gone ? "" : kicks(cam, t, () => [X, Z], 0.27 - W16.T / BEAT)) + Yd.front;
}
// somebody who is still behind the wall, but drawn after the light: only what looks over the snow on top of it
function overWall(cam, s, up = 0) { const id = DR.uid("ow"), L = Array.from({ length: 15 }, (_, i) => Y.wallTop(cam, -1.4 + i * 0.28)); return `<clipPath id="${id}"><path d="M-400 -400L${L.map((p) => `${p.x.toFixed(0)} ${(p.y - up * p.m).toFixed(0)}`).join("L")}L1500 -400Z"/></clipPath><g clip-path="url(#${id})">${s}</g>`; }
// the wave hits the stones: one breaking body of water jumps up behind the wall, a torn white crest on it, then it falls over the top
function spray(w, h, wide) {
  const u = h / 1.0; if (u <= 0 || u >= 1) return ""; const m = w.m, up = Math.sin(Math.min(1, u / 0.3) * Math.PI / 2) * (1 - soft(0.3, 0.9, u)), y0 = w.y + 0.05 * m, f = (v) => v.toFixed(0);
  const F = Array.from({ length: 11 }, (_, i) => [(i + 0.2 + 0.6 * hash(i * 2.9)) / 11 * wide, 0.35 + 0.75 * hash(i * 4.3 + 2), (0.1 + 0.12 * hash(i * 6.1)) * m, (hash(i * 8.3) - 0.5) * 0.5]);   // the fingers of the splash
  const top = (x, k = 1) => y0 - m * up * k * F.reduce((v, [fx, fh, fw, sl]) => Math.max(v, fh * Math.exp(-(Math.abs((x - fx - sl * fw * up) / fw) ** 2.4))), 0.3 + 0.08 * Math.sin(x / m * 5 + u * 6)) - m * up * 0.03 * Math.sin(x / m * 31 + u * 11);
  const X = Array.from({ length: 141 }, (_, i) => -60 + i * (wide + 120) / 140), body = (dn, k = 1) => `M-60 ${f(y0)}` + X.map((x) => `L${f(x)} ${f(Math.min(y0, top(x, k) + dn * m * (0.8 + 0.4 * Math.sin(x / m * 17))))}`).join("") + `L${wide + 60} ${f(y0)}Z`;
  let s = `<path d="${body(0)}" fill="${M.snowL}" stroke="${E.ink}" stroke-width="8" stroke-linejoin="round"/><path d="${body(0.055)}" fill="${M.snow}"/><path d="${body(0.11, 0.97)}" fill="${M.waterL}"/><path d="${body(0.2, 0.86)}" fill="${M.water}"/><path d="${body(0.3, 0.6)}" fill="${M.waterD}"/>`;
  let run = "", big = "", bigR = "", sea = "", str = "", str2 = "", str3 = "";
  const bl = (x, y, a, b, k = 0) => `M${f(x - a - k)} ${f(y)}C${f(x - a - k)} ${f(y - b * 1.3 - k)} ${f(x + a * 0.8 + k)} ${f(y - b * 1.1 - k)} ${f(x + a + k)} ${f(y)}C${f(x + a * 0.9 + k)} ${f(y + b * 1.2 + k)} ${f(x - a * 0.7 - k)} ${f(y + b * 1.2 + k)} ${f(x - a - k)} ${f(y)}Z`;
  F.forEach(([fx, fh, fw, sl], i) => { const tx = fx + sl * fw * up, ty = top(tx), w1 = fw * 0.34;   // every finger tears: lumps leave its tip, white veins run up inside it
    for (let j = 0; j < 3; j++) { const q = clamp(u * 1.5 - 0.08 * j), a = w1 * (0.8 - 0.15 * j) * (0.7 + 0.5 * hash(i * 3 + j)), x = tx + (hash(i + j * 5) - 0.5) * fw * 1.8 * (0.4 + q), y = Math.min(ty - (0.02 + 0.13 * (j + 0.5) * (0.5 + q)) * m * (0.6 + fh * 0.6), y0); if (up > 0.1 && ty < y0 - 0.1 * m) { bigR += bl(x, y, a * 0.7, a * 1.3, 5); big += bl(x, y, a * 0.7, a * 1.3); } }
    for (const [o, k] of [[-0.45, 0.5], [-0.12, 0.8], [0.22, 0.65], [0.55, 0.4]]) { const x = fx + o * fw, y1 = lerp(y0, ty, k); if (ty < y0 - 0.12 * m) str += `M${f(x - w1 * 0.3)} ${f(y0)}Q${f(x + w1 * 0.25)} ${f((y0 + y1) / 2)} ${f(lerp(x, tx, 0.6))} ${f(y1)}L${f(lerp(x, tx, 0.6) + 5)} ${f(y1 + 10)}Q${f(x + w1 * 0.55)} ${f((y0 + y1) / 2)} ${f(x + w1 * 0.25)} ${f(y0)}Z`; } });
  for (let i = 0; i < 26; i++) { const x = -30 + (i + hash(i * 2.7)) / 26 * (wide + 60), a = (0.05 + 0.07 * hash(i * 3.9)) * m * Math.min(1, u * 6) * (1 - 0.6 * soft(0.6, 1, u)); str2 += bl(x, y0 + 0.03 * m * hash(i), a, a * 0.55); str3 += bl(x, y0 + 0.03 * m * hash(i), a, a * 0.55, 6); } for (let i = 0; i < 26; i++) { const x = (i + hash(i * 1.7)) / 26 * wide, a = top(x, 0.86), l = (0.12 + 0.3 * hash(i * 5)) * m * up; if (a < y0 - 0.1 * m) run += `M${f(x)} ${f(a)}q${f((hash(i) - 0.5) * 30)} ${f(l * 0.5)} ${f((hash(i * 2) - 0.5) * 24)} ${f(l)}`; }
  for (let i = 0; i < 44; i++) { const v = 0.9 + 1.5 * hash(i * 2.3), r = clamp((u - 0.05) / 0.9), x = hash(i * 7.7) * wide + (hash(i) - 0.5) * m * 1.1 * r, y = y0 - v * 3.7 * r * (1 - r) * m, q = (0.018 + 0.036 * hash(i * 9) ** 2) * m, sl = (hash(i) - 0.5) * 1.1, L = q * (1.6 + 1.6 * Math.abs(1 - 2 * r)); if (r <= 0 || y > y0 - 5) continue; const e = (k) => `M${f(x + sl * L)} ${f(y - L - k)}Q${f(x + q + k)} ${f(y)} ${f(x)} ${f(y + q + k)}Q${f(x - q - k)} ${f(y)} ${f(x + sl * L)} ${f(y - L - k)}Z`; if (i % 9 === 4) sea += e(0); else big += e(0); bigR += e(5); }
  return s + `<path d="${str}" fill="${M.foam}" opacity=".8"/><path d="${str3}" fill="${E.ink}"/><path d="${str2}" fill="${M.snow}"/><path d="${run}" fill="none" stroke="${M.foam}" stroke-width="5" stroke-linecap="round" opacity=".7"/><path d="${bigR}" fill="${E.ink}"/><path d="${big}" fill="${M.snowL}"/><path d="${sea}" fill="${E.sea}"/>`;
}

// ================================================================ 17: he decides
export const st17A = (s, d) => ({ t: s, go: 2.45 * s, rise: 0.24 + 0.3 * soft(0, 0.85 * d, s) });
export function P17A(S) {
  const { t } = S, kx = -2.55 + 0.19 * S.go, kz = 15.7 - 0.98 * S.go, cam = { world: "yard", x: kx - 1.52, z: kz - 1.4, h: 1.2 + 0.012 * Math.sin(t * 9), head: 45 - 5.5 * t, f: 1500, hy: 900 }, Yd = Y.yard(cam, t, { seaGlow: 0.8, snow: 0.4, near: 1.2 });
  const d = B.draug("climb", { ...st(cam, 1.5, 20.3), t, u: S.rise, wall: Y.wallTop(cam, 1.5).y, part: 1, open: 0, glow: 0.9 }), q = st(cam, 1.5, 21);
  const mv = mk("pig17", () => N.piggyback({ a: ola(), b: liv(), look: (q) => 0.8 + 0.08 * Math.sin(q * 2.2), side: "R", wet: 0.6, faceB: { sea: 0.25, seaFrom: -1 } }));
  return Yd.back + halo(q.x, q.y - 1.7 * q.m, 2.4 * q.m, soft(0.15, 0.5, S.rise)) + d.back + d.front + d.hands + scr(d.light) + Yd.mid + Yd.light + Y.shadowUnder(cam, kx, kz, 0.36) + place(mv.at(t), cam, kx, kz, 56).svg + kicks(cam, t, (q) => [-2.55 + 0.19 * 2.45 * q, 15.7 - 0.98 * 2.45 * q]) + Yd.front;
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
  const { t } = S, cam = DP.cam("LONGROW", { dx: 0.12 * soft(0, 2, t), py: 960 + 9 * S.jolt * Math.sin(t * 75), zoom: 1 + 0.03 * soft(0, 2, t) }), Yd = Y.yard(cam, t, { snow: 0.4, seaGlow: 0.4 }), R = D.row(t, { cam, u: S.u });
  const kids = place(mk("stand18", () => N.piggyback({ a: ola(), b: liv(), mode: "stand", look: (q) => 0.55 + 0.35 * Math.sin(q * 2.4), side: "R" })).at(t), cam, -2.3, 5.2, 40);
  return thin(Yd.back + Yd.mid + R.back, 1.3) + Y.shadowUnder(cam, -2.3, 5.2, 0.6) + thin(kids.svg, 0.8) + R.mid.map((q) => thin(q.svg, q.i > 3 ? 1.3 : 0.7)).join("") + Yd.front + Yd.light;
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
