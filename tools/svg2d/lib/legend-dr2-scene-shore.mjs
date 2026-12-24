// Wake the dead: shots 13, 14, 15, 19, 20: the shore and the wall of wood (composer SHORE, 24 Dec 2026).
// ============================== USAGE ==============================
//   import * as SD from "./legend-dr2-scene-shore.mjs";     HAS = shot numbers / shot + framing;   draw(shot, t, x) -> svg body without mood / grade / vignette / grain (x = the kit of board.mjs)
//   STATE[name](t, x) types the motion (seconds of the shot, words of the voice) into plain numbers, PIC[name](state) draws them. Pure functions of t.
//   names: "13" "14" "15" "19A" "19B" "20A" "20B"
// ===================================================================
import * as DR from "./legend-dr2-look.mjs";
import * as DP from "./legend-dr2-plan.mjs";
import * as Y from "./legend-dr2-yard.mjs";
import * as SH from "./legend-dr2-shore.mjs";
import * as D from "./folklore/cast/dr2-dead.mjs";
import * as B from "./folklore/cast/dr2-draug.mjs";
import * as P from "./folklore/base/people/draug.mjs";
import { DR_MOVES as N } from "./folklore/base/moves-draug.mjs";
import { resetIds } from "./folklore/base/figure.mjs";
const { M, E, clamp, lerp, hash, mix } = DR;
export const HAS = [13, 14, 15, 19, 20];

// ---------------------------------------------------------------- small tools
const f1 = (v) => Math.round(v * 10) / 10;
const soft = (a, b, x) => { const u = clamp((x - a) / (b - a || 1e-9)); return u * u * (3 - 2 * u); };
const in2 = (u) => clamp(u) ** 2, out3 = (u) => 1 - (1 - clamp(u)) ** 3, sm = (u) => u * u * (3 - 2 * u);
const keys = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, p] = K[i - 1], [b, q] = K[i]; return p + (q - p) * (K[i][2] ?? sm)((t - a) / (b - a)); } return K[K.length - 1][1]; };   // [time, value, ease into it]
const scr = (s) => (s ? `<g style="mix-blend-mode:screen">${s}</g>` : ""), g = (tr, s) => `<g transform="${tr}">${s}</g>`, thin = (s, tol = 0.6) => P.slim(s, tol);
const once = new Map(), mk = (key, f) => { if (!once.has(key)) once.set(key, f()); return once.get(key); };   // a move is built once
const liv = () => P.makeLiv({ feet: "boots" }), livSock = () => P.makeLiv({ feet: "sock" }), ola = () => P.makeOla({ cap: false, vest: false });
const st = (cam, x, z, y = 0) => { const q = DP.at(cam, x, y, z); return { x: q.x, y: q.y, m: q.m }; };
const put = (move, t, cam, x, z, yaw, o = {}) => { const q = DP.at(cam, x, o.y ?? 0, z); return P.putAt(move.at(t), { x: q.x, y: q.y, m: o.m ?? q.m, yaw, tilt: o.tilt ?? clamp((cam.h - (o.y ?? 0) - 0.7) / q.Z, 0.02, 0.6) }); };
const jolt = (s, A, f = 12) => { const u = s * 30 / f; if (u < 0 || u >= 1) return [0, 0]; const e = (1 - u) ** 2 * A; return [e * Math.sin(s * 118 + 0.6), e * Math.cos(s * 97)]; };   // s = seconds since the blow
const shake = (cam, ...js) => { for (const [a, b] of js) { cam.cx = (cam.cx ?? 540) + a; cam.hy += b; } return cam; };
const blot = (x, y, rx, ry) => rx > 7 ? `M${Math.round(x - rx)} ${Math.round(y)}a${Math.round(rx)} ${Math.round(ry)} 0 1 0 ${2 * Math.round(rx)} 0a${Math.round(rx)} ${Math.round(ry)} 0 1 0 ${-2 * Math.round(rx)} 0z` : `M${f1(x - rx)} ${f1(y)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0z`;
const flakes = (t, n, o = {}) => {
  let a = "", b = ""; for (let i = 0; i < n; i++) { const h = hash(i * 3.7 + (o.seed ?? 1)), z = 0.5 + hash(i * 1.9), v = (110 + 130 * z) * (o.v ?? 1), y = ((h * 2300 + t * v) % 2100) - 90, x = (((hash(i * 7.3) * 1300 + t * (o.wind ?? 40) * z + 26 * Math.sin(t * 1.1 + i)) % 1240) + 1240) % 1240 - 80, r = (o.r ?? 3.4) * z ** 1.6; const c = blot(x, y, r, r); if (z > 1.05) a += c; else b += c; }
  return `<path d="${b}" fill="${M.snow}" opacity=".7"/><path d="${a}" fill="${M.snowL}" opacity=".95"/>`;
};
// water that flies: drops thrown up from a line x0..x1 at y, u 0..1 the flight; m = px per metre
function spray(x0, x1, y, m, u, o = {}) {
  if (u <= 0 || u >= 1) return ""; const n = o.n ?? 70, sd = o.seed ?? 1, L = ["", "", "", ""], T = o.T ?? 1; const s = u * T;
  for (let i = 0; i < n; i++) { const a = hash(sd + i * 1.7), b = hash(sd * 3 + i * 2.9), v = (o.v ?? 4) * (0.35 + 0.65 * b), vx = (a - 0.5) * (o.side ?? 2.4) + (o.wind ?? 0), X = lerp(x0, x1, a) + vx * s * m, Yy = y - (v * s - 4.9 * s * s) * m, vy = -(v - 9.8 * s), r = m * (0.012 + 0.034 * hash(sd + i * 5.3) ** 2) * (1 - 0.55 * u); if (Yy > y + 0.7 * m) continue; const l = clamp(Math.abs(vy) * 0.35, 1, 2.6), an = Math.atan2(vy, vx), dx = Math.cos(an) * r * l, dy = Math.sin(an) * r * l, k = i % 7 === 0 ? 3 : i % 3; L[k] += X < -20 || X > 1100 || Yy < -20 ? "" : `M${Math.round(X + dx)} ${Math.round(Yy + dy)}q${f1(-dx - dy * 0.8)} ${f1(-dy + dx * 0.8)} ${f1(-2 * dx)} ${f1(-2 * dy)}q${f1(dx + dy * 0.8)} ${f1(dy - dx * 0.8)} ${f1(2 * dx)} ${f1(2 * dy)}z`; }
  return `<path d="${L[0]}" fill="${M.foam}"/><path d="${L[1]}" fill="${M.waterL}" stroke="${E.ink}" stroke-width="1.5"/><path d="${L[2]}" fill="${M.water}" stroke="${M.foam}" stroke-width="1.5"/>` + (o.dull ? "" : `<path d="${L[3]}" fill="${E.sea}"/>`);
}
// torn kelp that flies: strands thrown up, turning
function kelpFly(x, y, m, u, o = {}) {
  if (u <= 0 || u >= 1) return ""; let a = "", b = ""; const s = u * (o.T ?? 1);
  for (let i = 0; i < (o.n ?? 9); i++) { const h = hash(i * 4.7 + (o.seed ?? 2)), q = hash(i * 2.3 + 9), v = (o.v ?? 4.2) * (0.5 + 0.5 * q), X = x + ((h - 0.5) * (o.w ?? 4) + (h - 0.5) * 2.2 * s) * m, Yy = y - (v * s - 4.9 * s * s) * m, an = h * 6 + s * (h > 0.5 ? 5 : -5), l = m * (0.3 + 0.4 * q), pts = [0, 1, 2, 3, 4].map((j) => { const e = (j / 4 - 0.5) * l, w = Math.sin(j * 1.8 + s * 9 + i) * l * 0.13; return [X + Math.cos(an) * e - Math.sin(an) * w, Yy + Math.sin(an) * e + Math.cos(an) * w]; }); a += DR.smoothPath(DR.taperPts(pts, m * 0.06, m * 0.012, 0, i), true); b += DR.smoothPath(pts.map(([c, d]) => [c, d - m * 0.008]), false); }
  return `<path d="${a}" fill="${M.kelp}" stroke="${E.ink}" stroke-width="4" stroke-linejoin="round"/><path d="${b}" fill="none" stroke="${M.kelpL}" stroke-width="2.4" opacity=".8"/>`;
}
// the near water: a living edge at y0, long lens-shaped lights that grow towards us and drift; k 0..1 how strong
function nearWater(y0, y1, t, k = 1, o = {}) {
  let a = "", b = "", c = "", e = "", f = ""; for (let i = 0; i < 46; i++) { const v = hash(i * 3.3 + 4) ** 1.3, y = lerp(y0 + 26, y1, v), w = lerp(34, 210, v) * (0.5 + 0.8 * hash(i * 1.7)), x = ((hash(i * 7.9) * 1500 + (o.drift ?? 60) * t * (0.4 + v) + 1500) % 1500) - 200, h = w * (0.06 + 0.04 * hash(i)) * (1 + 0.25 * Math.sin(t * 2.4 + i)); const d = `M${f1(x - w)} ${f1(y)}Q${f1(x - w * 0.2)} ${f1(y - h * 1.6)} ${f1(x + w)} ${f1(y + h * 0.3)}Q${f1(x)} ${f1(y + h * 1.5)} ${f1(x - w)} ${f1(y)}Z`; if (i % 7 === 0) c += d; else if (i % 7 === 3) e += d; else if (i % 2) a += d; else b += d; }
  let up = `M-80 ${f1(y0 + 40)}`; for (let i = 0; i <= 26; i++) { const x = -80 + i * 48, yy = y0 + 10 * Math.sin(i * 0.9 + t * 3.1) + 7 * Math.sin(i * 2.3 - t * 4); up += `L${x} ${f1(yy)}`; f += blot(x + 10 * jj(i), yy + 3, 26 + 12 * hash(i), 7 + 5 * hash(i * 3)); } up += `L1170 ${f1(y0 + 40)}Z`;
  return `<g opacity="${f1(k * 10) / 10}"><path d="${up}" fill="${M.waterD}"/><path d="${a}" fill="${M.waterL}" opacity=".55"/><path d="${b}" fill="${M.water}"/><path d="${e}" fill="${M.foam}" opacity=".5"/><path d="${c}" fill="${E.seaM}" opacity=".75"/><path d="${f}" fill="${M.foam}" stroke="${E.ink}" stroke-width="2"/></g>`;
}
const collars = (at, t) => { let a = ""; for (const q of at) for (const sd of [-1, 1]) { const w = 0.3 * q.m, x = q.x + sd * 0.32 * q.m, y = q.y + 0.02 * q.m; a += `M${f1(x - w)} ${f1(y)}Q${f1(x)} ${f1(y - (0.09 + 0.03 * Math.sin(t * 5 + q.x)) * q.m)} ${f1(x + w)} ${f1(y)}Q${f1(x)} ${f1(y + 0.1 * q.m)} ${f1(x - w)} ${f1(y)}Z`; } return a ? `<path d="${a}" fill="${M.foam}" opacity=".85"/>` : ""; };   // foam where they stand in the water
const halo = (x, y, r, a, col = E.sea) => { if (a < 0.02) return ""; const id = DR.uid("sl"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${f1(a * 10) / 10}"/><stop offset=".55" stop-color="${col}" stop-opacity="${Math.round(a * 35) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#${id})"/>`; };

const PIC = {}, STATE = {}, NOW = {};   // NOW = what the moves of this file read; set before every .at (no state between frames)
const W0 = (x, id, w, d) => (x.word(id, w) ?? x.t0 + d) - x.t0;

// ================================================================ 13: he runs at us up the snow; behind him the whole beach stands up
STATE[13] = (t, x) => { const a = W0(x, "L10", "behind", 1.3), b = W0(x, "L10", "whole", 2.4), c = W0(x, "L10", "stood", 3.2);
  return { t: x.s, u: x.u, near: keys([[a, 0], [a + 0.5, 0.42, out3], [b, 0.5], [c + 0.3, 1]], x.s), mid: keys([[b - 0.1, 0], [c + 0.35, 1]], x.s), far: keys([[b + 0.25, 0], [x.d, 0.96]], x.s), come: keys([[0, 0.25], [x.d, 1]], x.s) }; };
PIC[13] = ({ t, u, near, mid, far, come }) => {
  const zO = lerp(0.1, -4.35, u), Z = lerp(2.15, 1.6, soft(0, 1, u)), cz = zO - Z, bob = 7 * Math.sin(t * 2 * Math.PI / 0.44), gy = SH.groundY(zO), cam = { ...DP.cam("LONG"), x: 0.12 * Math.sin(t * 0.9), z: cz, h: SH.groundY(cz) + lerp(1.55, 1.82, soft(0.3, 1, u)), f: 1430, hy: 655 + bob, anchor: { x: 0, z: -8.5 } };
  const S = SH.shore(cam, t, { come, glow: 1, tracks: clamp((-0.5 - zO - 0.35) / 0.42 / 16), trackX: -0.22 }), C = (line, rise, detail) => (rise > 0.01 ? B.crowd(t, { cam, line, detail, rise, wave: false, dir: [0, 0], vary: true }) : { back: "", at: [] });
  const fr = C([[-6.2, 7], [-3.6, 6.4], [-0.6, 6.2], [2.4, 6.6], [5.2, 6.8]], far, 0), md = C([[-4.4, 3.8], [-1.55, 3.4], [1.2, 3.2], [3.9, 3.6]], mid, 1), nr = C([[-1.95, 1.4], [0.35, 1.5], [2.3, 1.6]], near, 3);
  const kids = put(mk("p13", () => N.piggyback({ a: ola(), b: liv(), look: (q) => 0.42 + 0.1 * Math.sin(q * 2), wet: 0.35, beat: 0.88, fear: 1, faceB: { sea: 0.3, seaFrom: 1 } })), t, cam, -0.22, zO, -14, { y: gy });
  const ft = DP.at(cam, -0.22, gy, zO), kick = zO > -0.9 ? spray(ft.x - 60, ft.x + 60, ft.y, ft.m * 0.8, (t % 0.44) / 0.44, { T: 0.5, v: 2.4, n: 34, seed: Math.floor(t / 0.44) + 3, side: 2 }) : "";
  return S.back + thin(fr.back + md.back, 1.2) + thin(nr.back, 0.9) + collars(nr.at, t) + S.mid + S.light + (zO < -0.5 ? SH.shadowUnder(cam, -0.22, zO, 0.42, { y: gy, a: 0.42 * soft(-0.5, -1, zO) }) : "") + kids.svg + kick + S.front + flakes(t, 70);
};

// ================================================================ 14: they come the way waves come: sway back, three steps, BREAK; twice, the second one to his knees
STATE[14] = (t, x) => ({ t: x.s, u: x.u });
PIC[14] = ({ t, u }) => {
  const T = 2.4, brk = 0.62 * T, xO = lerp(-0.6, 3.3, u), zO = lerp(-1.35, -3.0, u), cz = zO - lerp(1.86, 1.72, u), cx = xO - 0.27, w = SH.wave(t), first = t < T + 0.28, hi = first ? 0.62 : 1;   // the first sheet dies at his heels, the second one takes his knees
  const cam = shake({ ...DP.cam("LOW"), x: cx, z: cz, h: SH.groundY(cz) + 0.62, f: 1400, hy: 1090, anchor: { x: 1.3, z: -9 } }, jolt(t - brk, 20), jolt(t - brk - T, 30));
  const S = SH.shore(cam, t, { come: 1, swash: 0, surf: 1 }), z1 = -4.6, dep = first ? 0.12 : 0.85, dry = 1 - 0.45 * soft(T, T * 1.45, t), W1 = SH.blackWater({ cam, reach: first ? w.reach * hi : 0, wet: Math.max(first ? w.wet * hi : 0, t > T ? 0.62 * dry : 0), phase: t, x0: -4.5, x1: 7.5, z0: 0.3, z1, cut: zO + 0.12, depth: dep });
  const yA = DP.at(cam, 0, 0, 0.3).y, W2 = !first && w.reach > 0.02 ? SH.blackWater({ from: [[-80, yA], [1160, yA]], to: [[-80, 2900], [1160, 2900]], m: 560, reach: w.reach, wet: w.reach, phase: t, depth: 0.7, glow: 1 }) : null;
  const line = Array.from({ length: 9 }, (_, i) => [-4.6 + i * 1.5, 2.1 + 0.35 * hash(i * 3.3)]), b = B.crowd(t, { cam, line, n: 9, detail: 4, headLod: 2, stride: 0.52, dir: [0, -1] });
  const m = DP.at(cam, xO, 0, zO).m, gy = SH.groundY(zO), foot = DP.at(cam, xO, gy, zO), wetAt = first ? 0.18 : clamp(0.2 + 0.5 * soft(T + brk, T + brk + 0.3, t));
  NOW.wet14 = wetAt; const kids = put(mk("p14", () => N.piggyback({ a: ola(), b: liv(), look: 0.8, side: "R", wet: () => NOW.wet14, beat: 1.0, fear: 1, faceB: { sea: 0.3, seaFrom: -1 } })), t, cam, xO, zO, 56, { y: gy });
  const wid = DR.uid("wt"), deep = W2 ? 0.35 * m * soft(0.35, 0.8, w.reach) : 0, wl = foot.y - deep;   // to his knees
  const fly = (t0, v, n, sd) => spray(-60, 1140, DP.at(cam, cx, SH.groundY(zO + 1.1), zO + 1.1).y, m * 0.75, (t - t0) / 0.75, { T: 0.75, v, n, seed: sd }), sp = fly(brk - 0.03, 3.4, 60, 3) + fly(brk + T - 0.03, 5, 110, 7);
  const kick = spray(foot.x - 60, foot.x + 60, foot.y - deep, m * 0.8, ((t % 0.5) / 0.5), { T: 0.5, v: 1.9, n: w.reach > 0.5 ? 26 : 0, seed: Math.floor(t / 0.5) + 11, side: 1.4 });
  return S.back + thin(b.back, 0.8) + S.mid + W1.back + (W2 ? `<g id="${wid}">${W2.back}${nearWater(yA - 0.7 * 0.42 * 560 * soft(0, 0.25, w.reach) - 4, 1980, t, soft(0.2, 0.7, w.reach))}</g>` : "") + sp + (first && w.reach < 0.3 ? SH.shadowUnder(cam, xO, zO, 0.42, { y: gy }) : "") + kids.svg + W1.front + (deep > 4 ? `<clipPath id="${wid}c"><path d="M-80 ${f1(wl)}${Array.from({ length: 13 }, (_, i) => `L${-80 + i * 104} ${f1(wl + 7 * Math.sin(i * 1.7 + t * 5))}`).join("")}L1160 2000L-80 2000Z"/></clipPath><g clip-path="url(#${wid}c)" opacity=".9"><use href="#${wid}"/></g><path d="M${f1(foot.x - 130)} ${f1(wl + 5)}q50 -22 105 -6t120 0t60 4" fill="none" stroke="${M.foam}" stroke-width="9" stroke-linecap="round"/>` : "") + kick + S.front + S.light + scr(b.light) + flakes(t, 60);
};

// ================================================================ 15: "he's got my foot"
STATE[15] = (t, x) => { const s = x.s, off = Math.max(2.4, (x.voEnd("L12") ?? 0) - x.t0 + 0.12); return { t: s, s, d: x.d, off, tug: keys([[0, 0.55], [0.35, 0.95, out3], [0.8, 0.6], [1.15, 1, out3], [1.7, 0.7], [2.0, 1, out3]], s), free: soft(off, off + 0.2, s), back: soft(off, off + 0.85, s), talk: x.talk("L12", t), push: x.u }; };
// her little boot, alone in the claw: x, y = the middle of the foot, k = px per hh, ang
const bootAlone = (x, y, k, ang) => { const o = `M-.2-.62L.2-.62L.22-.06C.42 0 .56.06.56.2C.56.3.5.32.4.32L-.2.32C-.3.32-.3.1-.26-.06Z`; return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)}) scale(${f1(k)})" stroke-linejoin="round"><path d="${o}" fill="${mix(M.boot, M.bootL, 0.45)}" stroke="${E.ink}" stroke-width=".04"/><path d="M-.27 .2L.55 .2C.55.3.5.32.4.32L-.2.32C-.28.32-.28.25-.27.2Z" fill="${M.bootD}"/><path d="M-.2-.5L-.06-.5L-.1.18L-.25.18Z" fill="${M.bootD}" opacity=".7"/><path d="M.02-.36L.18-.3M.03-.2L.2-.14" stroke="${M.cord}" stroke-width=".035" fill="none"/><path d="M-.28-.72C-.2-.82.2-.82.27-.72L.27-.54C.18-.46-.2-.46-.28-.54Z" fill="${M.wool}" stroke="${E.ink}" stroke-width=".04"/></g>`; };
PIC[15] = ({ t, s, off, tug, free, back, talk, push }) => {
  const cam = shake(DP.cam("LOW", { dh: 0.5, dz: 0.2 * push, zoom: 1.12, py: 1100 }), jolt(s - off, 16)), S = SH.shore(cam, t, { come: 1, swash: 0 }), k = 262 * (1 + 0.06 * push), run = in2((s - off) / 1.2);
  Object.assign(NOW, { pull: tug, free, talk, scare: free }); const Lv = free > 0.02 ? "p15s" : "p15", mv = mk(Lv, () => N.piggyback({ a: ola(), b: free > 0.02 ? livSock() : liv(), mode: "grab", look: 0.95, side: "R", wet: 0.9, pull: () => NOW.pull, free: () => NOW.free, faceB: () => ({ expr: "wetFoot", talk: NOW.talk, sea: 0.3, seaFrom: -1, look: [-0.7, 0.7] }), face: () => ({ expr: "runFear", look: [0.5, 0] }) }));
  const kids = P.putAt(mv.at(t), { x: 640 + 26 * (tug - 0.8) + 60 * run, y: 1890 - 10 * free, k, yaw: 62, tilt: 0.05 }), a0 = P.putAt(mk("p15ref", () => N.piggyback({ a: ola(), b: liv(), mode: "grab", look: 0.95, side: "R", pull: () => NOW.pull, free: 0 })).at(t), { x: 640 + 26 * (tug - 0.8), y: 1890, k, yaw: 62, tilt: 0.05 }).at.boot, id = DR.uid("kg");
  const hx = a0.x - 66, hy = a0.y + 66, h = B.draug("grabFoot", { m: 520, root: [-280, 2020], hand: [hx, hy], u: soft(-0.6, 0.1, s), pull: back, t, glow: 0.4 }), pm = h.at.palm;
  const cr = B.crowd(t + 0.6, { cam, line: [[0.55, 3.1], [-4.3, 3.9], [2.8, 3.4]], detail: 3, headLod: 2, stride: 0.25, dir: [0, -1] });
  const lvl = 1815 + 9 * Math.sin(t * 2.6) + 40 * back, W2 = SH.blackWater({ from: [[-60, lvl], [1140, lvl - 10]], to: [[-60, 2260], [1140, 2260]], m: 600, reach: 1, phase: t * 1.4, glow: 0.7, depth: 1 });
  const held = free > 0.02 ? bootAlone(pm[0] + 84, pm[1] - 84, k * 0.78, 50 - 40 * back) : "", over = free > 0.02 ? "" : `<clipPath id="${id}c"><circle cx="${f1(a0.x + 66)}" cy="${f1(a0.y - 44)}" r="68"/></clipPath><g clip-path="url(#${id}c)"><use href="#${id}"/></g>`;
  const pop = spray(a0.x - 40, a0.x + 60, a0.y + 20, 330, (s - off) / 0.7, { T: 0.7, v: 3, n: 40, seed: 5 }), thighs = spray(620, 800, lvl - 230, 230, (t * 1.3 % 1), { T: 0.5, v: 1.7, n: 14, seed: Math.floor(t * 1.3) + 2, dull: true });
  return S.back + thin(cr.back, 0.9) + S.mid + S.light + h.back + (free > 0.02 ? kids.svg + held : `<g id="${id}">${kids.svg}</g>`) + h.front + (h.hands ?? "") + over + pop + `<g opacity=".93">${W2.back}</g>` + W2.front + nearWater(lvl - 254, 1980, t, 1, { drift: -50 }) + thighs + S.front + (h.light ? `<clipPath id="${id}w"><rect x="-80" y="-80" width="1240" height="${f1(lvl - 160)}"/></clipPath><g clip-path="url(#${id}w)">${scr(h.light)}</g>` : "") + flakes(t, 60);
};

// ================================================================ 19A: THUD: the carpenter's lid between Liv and the claw
STATE["19A"] = (t, x) => ({ t: x.s, s: x.s, fall: in2((x.s + 0.02) / 0.2), hit: x.s - 0.2, claw: soft(-0.2, 0.16, x.s), push: x.u });
PIC["19A"] = ({ t, s, fall, hit, claw }) => {
  const cam = shake(DP.cam("WALL", { dz: 1.75 + 0.1 * s, dx: -0.1 }), jolt(hit, 34, 14)), S = Y.yard(cam, t, { seaGlow: 1, waterOver: 0.5, snow: 0.4 }), L = D.lid({ cam, i: 1, wx: 0.98, wz: 18.1, wy: (1 - fall) * 1.7, heading: 128, tilt: -4 + 5 * (hit > 0 ? Math.exp(-hit * 9) * Math.sin(hit * 30) : 0), snow: 0.2 });
  const rec = soft(0.02, 0.3, hit), K = put(mk("c19a", () => N.crouch({ a: ola(), b: livSock(), u: (q) => 0.75 + q, away: (q) => 0.3 + 0.7 * soft(0.05, 0.35, q), claw: [-1.6, 2.4, 0.4], faceB: { expr: "fright", sea: 0.3, seaFrom: 1 } })), t, cam, 0.4, 17.35, 25), c = K.at.cap;
  const d = B.draug("climb", { ...st(cam, 1.9, 19.9), t, u: 0.95, hand: [lerp(lerp(860, c.x + 120, claw), 800, rec), lerp(lerp(700, c.y - 40, claw), 840, rec)], look: [300, 1200], part: 1, open: 1, glow: 1, sway: -0.5 * rec }), C = D.dead("carpenter", "turn", { ...st(cam, 0.3, 18.6), t, yaw: 62, u: 1 });
  return thin(S.back + S.mid, 1.4) + thin(d.back + C.all + d.front + d.hands, 0.9) + scr(d.light) + S.light + L.all + D.puff(L.at.foot[0], L.at.foot[1], 520, hit / 0.7, 3, 1.8) + Y.shadowUnder(cam, 0.4, 17.35, 0.62) + thin(K.svg) + S.front;
};

// ================================================================ 19B: lid beside lid; the whole sea breaks on them; they give a hand's width and stand
STATE["19B"] = (t, x) => { const s = x.s, br = W0(x, "L17", "broke", 3.1), q = s - br, f0 = x.f0 - x.t0, sb = W0(x, "L17", "side,", 1.95); return { t: s, q, wall: keys([[f0 - 0.12, 0.14], [sb + 0.35, 1, (u) => u]], s), rise: keys([[br - 0.85, 0], [br - 0.08, 1], [br + 0.04, 0.8, in2], [br + 0.7, 0]], s), hit: keys([[br - 0.02, 0], [br + 0.1, 1, out3], [br + 0.4, 0.72], [br + 0.62, 0.8], [br + 1.0, 0.12]], s), brace: soft(br - 0.7, br - 0.2, s), burst: q / 1.15, u: clamp((t - x.f0) / (x.f1 - x.f0)), from: f0 - 0.12, to: sb + 0.35, grab: [0, 1, 2, 3, 4].map((i) => soft(br - 1.05 + 0.15 * i, br - 0.8 + 0.15 * i, s) * (1 - soft(br, br + 0.12, s))) }; };
PIC["19B"] = ({ t, q, wall, rise, hit, brace, burst, u, from, to, grab }) => {
  const land = [1, 2, 3, 4, 5, 6, 7, 8].map((k) => jolt(t - lerp(from, to, slamAt(ORD[k]) + 0.09), 9 + (k > 5 ? 6 : 0), 6));
  const cam = shake(DP.cam("WALL", { dz: -0.2 + 0.4 * u, dh: 0.15, dx: -0.2 }), jolt(q, 46, 18), ...land), S = Y.yard(cam, t, { seaGlow: 1, waterOver: 0.3 + 0.12 * soft(0.05, 0.4, q) * (1 - soft(0.6, 1.1, q)), snow: 0.4 }), z = 18.75, m = DP.at(cam, 0.6, 0, z).m;
  const cr = B.crowd(Math.max(0, q + 1.62), { cam, line: [[-1.5, 21.3], [0.25, 21.4], [2.0, 21.3]], dir: [0, -1], stride: 0.3, open: 1, part: 1, detail: 3, headLod: 2 }), mc = DP.at(cam, 0, 0, 20.6).m;
  // their claws come over the top of the wood before the sea does
  let claws = ""; [[2.95, 1], [7.05, -1], [4.1, 1], [8.1, -1], [1.95, 1]].forEach(([j, side], i) => { if (grab[i] < 0.03) return; const p = DP.at(cam, 0.6 + (j - 5) * 0.6, 2.2, 19.15), h = B.draugHand({ x: p.x, y: p.y + p.m * (0.42 * (1 - grab[i]) - 0.05), ang: 82 - side * 8, k: 0.46 * p.m, side, pose: "lay", t, seed: i + 5 }), id = DR.uid("cl"), top = p.y + 0.02 * p.m; claws += `<clipPath id="${id}"><rect x="${f1(p.x - p.m)}" y="${f1(top - 2 * p.m)}" width="${f1(2 * p.m)}" height="${f1(2 * p.m + 0.45 * p.m * grab[i])}"/></clipPath><g clip-path="url(#${id})">${h.back}${h.front}</g>`; });
  const L = wall < 1 ? lidsFall(cam, wall) : D.lidWall(cam, t, { u: 1, hit, splash: clamp(burst * 0.95) }), R = D.wallRow(t, { cam, turn: 0, brace: Math.max(0.02, brace * 0.5 + 0.5 * hit), st: { lod: 2 } });
  const K = put(mk("c19b", () => N.crouch({ a: ola(), b: livSock(), u: 1, away: 0.3, look: 0, faceB: { expr: "fright" } })), t, cam, 0.62, 16.2, -15), top = DP.at(cam, 0, 2.2, z);
  const over = spray(-80, 1160, top.y, m, burst, { T: 1.15, v: 6.4, n: 110, side: 2.6, seed: 4 }) + spray(100, 980, top.y + 60, m * 1.5, burst * 1.15, { T: 1.0, v: 5, n: 60, side: 3, seed: 21 }) + kelpFly(540, top.y, m, burst, { T: 1.15, v: 6, n: 14, w: 3.4 }) + (q > 0 && q < 0.5 ? scr(halo(540, top.y + 60, 900, 0.5 * (1 - q / 0.5) ** 2)) + sparks(q, top.y, m) : "");
  return thin(S.back + S.mid, 1.4) + thin(g(`translate(0 ${f1(-0.62 * mc)})`, cr.back), 1.2) + bigSea(t, cam, rise) + S.light + thin(g(`translate(0 ${f1(0.03 * hit * m)})`, L.all + claws + R.all), 1.4) + crown(q, top.y, m) + over + Y.shadowUnder(cam, 0.62, 16.2, 0.62) + thin(K.svg, 0.9) + S.front;
};
// the lids of the wall, held up high and slammed down one after another from the middle outward; w 0..1 (1 = the wall of D.lidWall, u 1)
const ORD = [5, 6, 4, 7, 3, 8, 2, 9, 1, 10, 0, 11], jt = (s, a) => (hash(s) * 2 - 1) * a;
const slamAt = (j) => (ORD.indexOf(j) === 0 ? -1 : Math.min(0.9, 0.08 + 0.82 * (ORD.indexOf(j) - 1) / 5.5));
function lidsFall(cam, w) {
  const Q = []; for (let j = 0; j < 12; j++) { const x = 0.6 + (j - 5) * 0.6, z = 19.25 + (j % 2) * 0.05, q = DP.at(cam, x, 0, z); if (q.x < -0.6 * q.m || q.x > 1080 + 0.6 * q.m) continue; const d = clamp((w - slamAt(j)) / 0.09), up = clamp((w + 0.25 - slamAt(j) * 0.8) / 0.2), wy = d >= 1 ? 0 : (0.75 + 0.35 * sm(up)) * (1 - d * d), land = (w - slamAt(j) - 0.09) / 0.22, k = d >= 1 && land < 1 ? Math.sin(land * 9) * (1 - land) * 1.6 : 0, l = D.lid({ cam, i: j + 1, wx: x, wz: z, wy, heading: 180, tilt: -k, roll: jt(j * 3.3, 1.1) + k, h: DP.WHO.lid.h * (0.95 + 0.07 * hash(j * 4.4)), snow: 0.35 }); Q.push([j % 2, l.all + (d >= 1 ? D.puff(l.at.foot[0], l.at.foot[1], q.m, land, j + 3, 1.5) : "")]); }
  return { all: Q.sort((a, b) => b[0] - a[0]).map((q) => q[1]).join("") };
}
// the sea itself, one swell that stands up behind the lids and curls over; up 0..1
function bigSea(t, cam, up) {
  if (up <= 0.01) return ""; const b = DP.at(cam, 0, 1.0, 19.9), m = b.m, y0 = b.y + 40, h = up * 4.3 * m, n = 30, pr = (u) => 0.74 + 0.17 * Math.sin(u * 5.4 + 0.5 - t * 0.6) + 0.07 * Math.sin(u * 13 + t * 1.1) + 0.03 * Math.sin(u * 31), X = (u) => lerp(-150, 1230, u), at = (u, k) => [X(u) + 34 * Math.sin(k * 3 + u * 4), y0 - h * pr(u) * (1 - k)];   // k = 0 the crest .. 1 its foot
  const row = (k, a = 0, e = 1) => Array.from({ length: n + 1 }, (_, i) => at(lerp(a, e, i / n), k)), area = (k) => DR.smoothPath(row(k), false) + `L1230 ${f1(y0 + 80)}L-150 ${f1(y0 + 80)}Z`, body = area(0), id = DR.uid("bs"); let a = "", l = "", e = "", f = "", d = "";
  for (let i = 0; i < 46; i++) { const u = hash(i * 2.7), k = 0.2 + 0.75 * hash(i * 4.9), w = 0.05 + 0.11 * hash(i * 1.3), pts = [0, 1, 2, 3, 4].map((j) => at(u + w * (j / 4 - 0.5), k + 0.05 * (j / 4 - 0.5) * (i % 2 ? 1 : -1))), q = DR.smoothPath(DR.taperPts(pts, 3, 2, m * (0.03 + 0.05 * hash(i)), i), true); if (i % 4 === 0) e += q; else if (i % 4 === 1) l += q; else a += q; }
  for (let i = 0; i < 34; i++) { const u = (i + 0.5 * hash(i)) / 33, [x, y] = at(u, 0), L = m * (0.16 + 0.3 * hash(i * 3.3)) * (0.35 + 0.65 * up), bx = x + 0.3 * L, w = m * (0.05 + 0.05 * hash(i * 6.1)); f += `M${f1(x - w)} ${f1(y - w * 0.4)}Q${f1(x + w)} ${f1(y - w * 1.5)} ${f1(bx + w)} ${f1(y + L * 0.45)}Q${f1(bx + w * 0.8)} ${f1(y + L * 0.9)} ${f1(bx - w * 0.3)} ${f1(y + L)}Q${f1(bx + w * 0.1)} ${f1(y + L * 0.5)} ${f1(x - w)} ${f1(y + w * 1.1)}Z`; d += blot(x + jj(i) * 30, y - m * (0.08 + 0.3 * hash(i * 7.7)) * up, 4 + 7 * hash(i * 2), 4 + 7 * hash(i * 2)); }
  return `<clipPath id="${id}"><path d="${body}"/></clipPath><path d="${body}" fill="${M.waterL}" stroke="${E.ink}" stroke-width="7"/><g clip-path="url(#${id})"><path d="${area(0.13)}" fill="${M.waterD}"/><path d="${area(0.34)}" fill="${M.water}"/><path d="${a}" fill="${M.waterL}" opacity=".7"/><path d="${l}" fill="${M.foam}" opacity=".55"/><path d="${e}" fill="${E.seaM}" opacity=".9"/></g>` + `<path d="${f}" fill="${M.foam}" stroke="${E.ink}" stroke-width="3" stroke-linejoin="round"/><path d="${d}" fill="${M.foam}"/>`;
}
const quill = (p, w) => { const a = p[0], m = p[2], b = p[4], n = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l]; }, q = n(a, m), e = n(m, b), c = [2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2]; return `M${f1(a[0] + q[0] * w)} ${f1(a[1] + q[1] * w)}Q${f1(c[0] + e[0] * w * 0.7)} ${f1(c[1] + e[1] * w * 0.7)} ${f1(b[0])} ${f1(b[1])}Q${f1(c[0] - e[0] * w * 0.7)} ${f1(c[1] - e[1] * w * 0.7)} ${f1(a[0] - q[0] * w)} ${f1(a[1] - q[1] * w)}Z`; };
// it breaks: a crown of jets thrown up and over from the edge of the lids; q = seconds since the blow
function crown(q, y, m) {
  if (q <= 0 || q > 1.05) return ""; const L = ["", "", ""]; for (let i = 0; i < 78; i++) { const lay = i % 3, u = hash(i * 1.9 + 2), x0 = lerp(-90, 1170, u), an = (x0 - 540) / 540 * 0.5 + jj(i * 1.3) * 0.55, v = (3.6 + 4.4 * hash(i * 4.3)) * [1.12, 1, 0.92][lay], T = q - 0.03 * hash(i * 9), P = (s) => [x0 + Math.sin(an) * v * s * m, y + 30 - (Math.cos(an) * v * s - 6.4 * s * s) * m]; if (T <= 0) continue; const s1 = T, s0 = Math.max(0, T - 0.26 - 0.14 * hash(i)), pts = [0, 1, 2, 3, 4].map((j) => P(lerp(s0, s1, j / 4))), w = m * [0.4, 0.27, 0.17][lay] * (0.55 + 0.7 * hash(i * 5.5)) * (1 - soft(0.35, 1.05, q)), ln = Math.hypot(pts[4][0] - pts[0][0], pts[4][1] - pts[0][1]), ww = Math.min(w, ln * 0.22); if (ww < 2.5 || ln < 26) continue; const tip = P(s1 + 0.045), t2 = P(s1 + 0.075); L[lay] += quill(pts, ww * 0.75) + blot(tip[0], tip[1], ww * 0.2, ww * 0.26) + blot(t2[0], t2[1], ww * 0.13, ww * 0.16); }
  // the foam that boils along the edge and slides down the wood
  let c = "", c2 = ""; const o = 1 - soft(0.3, 0.95, q), ap = soft(-0.02, 0.08, q); for (let i = 0; i < 44; i++) { const x = -20 + i * 26 + 20 * jj(i * 5), cl = Math.abs(Math.sin(x * 0.0094 + 0.7)), r = m * (0.05 + 0.2 * hash(i * 2.2) ** 1.5) * (0.45 + 0.95 * cl) * o * ap, yy = y + 45 - 0.42 * m * cl * soft(0, 0.2, q) + jj(i * 3) * 0.24 * m + 0.75 * m * soft(0.1, 0.9, q) * hash(i * 8.1); c += blot(x, yy, r * 1.15, r); c2 += blot(x - r * 0.12, yy - r * 0.22, r * 0.9, r * 0.72); }
  const lay2 = (d, col, w = 7) => `<path d="${d}" fill="${col}" stroke="${E.ink}" stroke-width="${w}"/><path d="${d}" fill="${col}"/>`;   // ink only round the whole layer, not inside it
  return `<g stroke-linejoin="round">${lay2(L[0], M.water)}${lay2(L[1], M.waterL)}${lay2(c, M.foam)}${lay2(L[2], M.snowL, 5)}<path d="${c2}" fill="${M.snowL}"/></g>`;
}
function sparks(q, y, m) { let a = ""; for (let i = 0; i < 54; i++) { const k = i % 6, x0 = 110 + 172 * k + 60 * jj(k), y0 = y + 40 + 80 * jj(k * 3), an = hash(i * 2.9) * 6.283, v = m * (0.7 + 1.9 * hash(i * 5.7)), r0 = v * q * 1.3, l = m * (0.1 + 0.2 * hash(i)) * (1 - q / 0.5), c = Math.cos(an), d = Math.sin(an), w = 5; a += `M${f1(x0 + c * r0 - d * w)} ${f1(y0 + d * r0 + c * w)}L${f1(x0 + c * (r0 + l))} ${f1(y0 + d * (r0 + l))} ${f1(x0 + c * r0 + d * w)} ${f1(y0 + d * r0 - c * w)}Z`; } return `<path d="${a}" fill="${E.seaCore}"/>`; }
const jj = (i) => hash(i * 5.1) * 2 - 1;

// ================================================================ 20A: a hand through the gap; the lids close; the claws break like china
STATE["20A"] = (t, x) => { const s = x.s, shut = 0.72; return { t: s, s, reach: keys([[-0.15, 0.3], [0.42, 0.93, out3], [0.7, 1]], s), gap: 1 - in2((s - shut) / 0.12), crack: soft(shut + 0.11, shut + 0.3, s), c: s - shut - 0.12 }; };
PIC["20A"] = ({ t, s, reach, gap, crack, c }) => {
  const cam = shake(DP.cam("WALL", { dz: 1.3 + 0.12 * s, dh: -0.1, dx: 0.1 }), jolt(c, 26)), S = Y.yard(cam, t, { seaGlow: 1, snow: 0.3 }), L = D.lidWall(cam, t, { u: 1, gap: Math.max(gap, 0.16) }), G1 = D.lidWall(cam, t, { u: 1, gap: 1 }).at.gap;
  const K = put(mk("c20", () => N.crouch({ a: ola(), b: livSock(), u: 1, away: (q) => 0.5 + 0.5 * soft(0.05, 0.5, q), claw: [-1.6, 2.4, 0.4], look: -0.9, faceB: { expr: "fright", sea: 0.35, seaFrom: -1 } })), t, cam, 1.1, 16.95, -14), cp = K.at.cap;
  const h = B.draug("gap", { m: 490, root: [G1[0] + 30, G1[1] - 30], hand: [cp.x - 62, cp.y - 46 + 70 * soft(0.1, 0.45, c)], u: reach, broken: crack, t }), tips = h.at.tips ?? [h.at.tip];
  let sh = ""; if (c > 0 && c < 0.6) for (let i = 0; i < 26; i++) { const p = tips[i % tips.length] ?? h.at.tip, a = hash(i * 3.1) * 6.3, v = 260 + 520 * hash(i * 1.3), X = p[0] + Math.cos(a) * v * c, Yy = p[1] + Math.sin(a) * v * c * 0.8 + 900 * c * c, r = 7 + 15 * hash(i * 7), w = a + c * 14; sh += "M" + [0, 2.2, 4].map((e, j) => `${f1(X + Math.cos(w + e) * r * (j ? 1 : 1.7))} ${f1(Yy + Math.sin(w + e) * r * (j ? 1 : 1.7))}`).join("L") + "Z"; }
  return S.back + S.mid + S.light + L.back + h.back + h.front + (h.hands ?? "") + L.front + Y.shadowUnder(cam, 1.1, 16.95, 0.62) + K.svg + (sh ? `<path d="${sh}" fill="${M.claw}" stroke="${M.clawL}" stroke-width="2.5" stroke-linejoin="round"/>` : "") + S.front + scr(h.light ?? "");
};

// ================================================================ 20B: only shadows on the church wall; three blows; one light after another goes out
STATE["20B"] = (t, x) => { const s = t - x.f0, L = x.f1 - x.f0; return { t: s, u: s / L, hits: [0.36, 0.98, 1.6].map((h) => h * L / 2.25), L }; };
const PAIR = [{ who: "carpenter", dx: 95, wx: 505, m: 262, k: 0, c: 0.76 }, { who: "plaits", dx: 455, wx: 830, m: 262, k: 1, c: 0.56 }, { who: "carpenter", dx: 760, wx: 1120, m: 250, k: 2, c: 0.38 }];
PIC["20B"] = ({ t, u, hits, L }) => {
  const cam = shake(DP.cam("CHURCH", { zoom: 1.26 + 0.05 * u, py: 1180 }), ...hits.map((h) => jolt(t - h, 18))), S = Y.yard(cam, t, { snow: 0.4 }), id = DR.uid("sh"), y0 = 1180 + 260 * 1.29, scrn = S.at("screen").q; let nearS = "", li = "", lamps = "";
  for (const p of [PAIR[2], PAIR[1], PAIR[0]]) { const q = t - hits[p.k], col = mix(M.chwD, E.ink, p.c), su = clamp(0.4 + q / 0.62, 0, 1) * (q > -0.35 ? 1 : 0) + (q <= -0.35 ? 0 : 0), dn = soft(0, 0.55, q), y = y0 + 20;
    const a = D.shadowDead({ x: p.dx, y, m: p.m, u: q < 0 ? 0.38 + 0.02 * q : su, dir: 1, who: p.who, col }), cut = (k) => (v) => `<g stroke="${mix(M.chw, M.chwS, 0.5)}" stroke-width="13" stroke-linejoin="round">${v}</g>` + v, sway = Math.sin(t * 3 + p.k * 2) * 0.12, dr = dn < 1 ? g(`translate(${f1(60 * dn)} ${f1(dn * dn * 2.6 * p.m)})`, B.shadowOf(q > 0 ? "break" : "roll", { x: p.wx, y, m: p.m * 0.84, u: clamp(q / 0.4), stalk: true, t, flip: true, wave: 0.5, lean: 0.2 + sway }, col)) : "";
    const on = q < 0 ? 0.85 + 0.15 * Math.sin(t * 23 + p.k) : Math.max(0, 1 - q / 0.22) * (Math.sin(q * 90) > -0.3 ? 1 : 0.2); li += halo(p.wx, y - 1.9 * p.m, p.m * 1.5, 0.6 * on);
    const O = cut(); nearS += (dr ? O(dr) : "") + O(a.all); const fx = p.wx - 0.42 * p.m, fy = y - 1.62 * p.m; if (on > 0.05) { let sp = ""; for (let i = 0; i < 9; i++) sp += blot(fx + jj(i * 3 + p.k) * 0.12 * p.m, fy + jj(i * 7 + p.k) * 0.2 * p.m, 0.022 * p.m, 0.045 * p.m); lamps += scr(halo(fx, fy, 0.75 * p.m, 0.75 * on)) + `<path d="${sp}" fill="${E.seaCore}" opacity="${f1(on)}"/>`; } }
  const clip = `<clipPath id="${id}"><rect x="0" y="${f1(scrn?.[0]?.[1] ?? 440)}" width="1080" height="${f1(y0 - (scrn?.[0]?.[1] ?? 440))}"/></clipPath>`, rc = 1 - 1.02 * soft(0, L * 0.92, t), W2 = SH.blackWater({ from: [[1240, 1600], [1240, 2080]], to: [[-260, 1560], [-260, 2100]], m: 420, span: 500, reach: Math.max(0, rc), wet: 1, phase: t, glow: 0.7 * (1 - u), depth: 0.3, back: 1 });
  return S.back + S.mid + clip + `<g clip-path="url(#${id})">${scr(li)}<g opacity=".94">${nearS}</g>${lamps}</g>` + W2.back + W2.front + S.front + S.light;
};

export function draw(shot, t, x) { resetIds(); const k = PIC[`${shot}${x.framing ?? ""}`] ? `${shot}${x.framing ?? ""}` : shot; return PIC[k](STATE[k](t, x)); }
