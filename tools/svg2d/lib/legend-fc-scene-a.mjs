// ============================== USAGE ==============================
//   The flying canoe, scenes A (the air and the canoe): shots 1, 2, 3, 9, 17-27, 29, 31.  Called only by the clip's board.mjs: draw(shot, t, x) -> svg body (set, canoe, people, light).
//   Every framing = one function of a plain STATE (s = seconds inside the framing, plus word times from x). Numbers of the pictures: legend-fc-plan.mjs, legend-fc-crew.mjs (CR.VIEW), cast/chasse.mjs.
// ===================================================================
import * as FC from "./legend-fc-look.mjs";
import * as FP from "./legend-fc-plan.mjs";
import * as PP from "./legend-fc-people.mjs";
import * as FR from "./legend-fc-props.mjs";
import * as FS from "./legend-fc-sky.mjs";
import * as FL from "./legend-fc-land.mjs";
import * as CR from "./legend-fc-crew.mjs";
import * as CH from "./folklore/cast/chasse.mjs";
const { M, E, INK, mix, hash } = FC, clamp = FC.clamp, lerp = FC.lerp, V = CR.VIEW;
// ---------------------------------------------------------------- time
const ez = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, out = (u) => 1 - (1 - clamp(u)) ** 3, inn = (u) => clamp(u) ** 2;
const on = (s, a, b, f = ez) => f((s - a) / (b - a));                    // 0 -> 1 between a and b
const keys = (s, K, f = ez) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) { const [a, p] = K[i - 1], [b, q] = K[i], u = f((s - a) / (b - a)); return Array.isArray(p) ? p.map((v, j) => lerp(v, q[j], u)) : lerp(p, q, u); } return K[K.length - 1][1]; };
const over = (s, a, b, over = .12) => { const u = clamp((s - a) / (b - a)); return u <= 0 ? 0 : 1 - Math.cos(u * Math.PI * 1.5) * (1 - u) + over * Math.sin(u * Math.PI) * u; };   // runs past its end and settles
const wave = (t, hz, ph = 0) => Math.sin((t * hz + ph) * Math.PI * 2);
const G = (tr, s) => `<g transform="${tr}">${s}</g>`, rot = (s, a, x, y) => `<g transform="rotate(${a.toFixed(2)} ${x.toFixed(1)} ${y.toFixed(1)})">${s}</g>`;
const stage = (S, mid, tr) => G(tr ?? FP.push(1), S.back + mid + S.front + S.light);
// ---------------------------------------------------------------- small things
function breath(s, x, y, k, dx = 1, seed = 1) {      // a cloud of breath: s = seconds since it left the mouth (1.1 s)
  if (s <= 0 || s >= 1.1) return ""; const u = s / 1.1, a = .62 * Math.min(1, u * 5) * (1 - u) ** 1.1; let d = "";
  for (let i = 0; i < 5; i++) { const q = i / 5, r = k * (.07 + .17 * u) * (.75 + .5 * hash(seed + i)), X = x + dx * k * (.12 + 1.0 * out(u) * (.45 + .6 * q)), Y = y + k * (.06 - .3 * u * q + .13 * (hash(seed * 3 + i) - .5)); d += FR.oval(X, Y, r, r * .74); }
  return `<path d="${d}" fill="${M.snowL}" opacity="${a.toFixed(3)}"/>`;
}
function flakes(t, n, o = {}) {      // a few big flakes that pass near us, outward from [540, 1000]
  let d = ""; for (let i = 0; i < n; i++) { const p = ((t * (o.v ?? .55) + hash(i * 7 + 3)) % 1 + 1) % 1, a = hash(i * 13 + 5) * 6.283, r = 160 + 1100 * p * p, X = 540 + Math.cos(a) * r, Y = (o.cy ?? 1000) + Math.sin(a) * r * 1.3; if (Y < 430 || (o.skip && o.skip.some(([x0, y0, x1, y1]) => X > x0 && X < x1 && Y > y0 && Y < y1))) continue; d += FR.oval(X, Y, 3 + 12 * p * p); }
  return `<path d="${d}" fill="${M.snowL}" opacity=".85"/>`;
}
// ================================================================ 1, 3A, 23: the canoe comes at us (key-i1)
function hero(q) {
  const z = q.z ?? 1, bob = 7 * wave(q.t, .38), S = FS.sky("ATUS", { t: q.t + 20, speed: q.speed ?? 1, spire: !!q.spire, snowOn: q.snowOn ?? 1, spireAt: q.spireAt, snow: q.snow ?? 0 });
  const canoe = { ...V.hero.canoe, eyes: q.eyes ?? 0, look: q.look, wind: q.wind ?? [.5, -.25], breath: q.breath ?? 1, still: q.still ?? 0 }, r = CH.prow({ t: q.t, ...canoe }).at.rail("R", .4);
  const c = CR.crew({ ...V.hero, t: q.t, canoe, paddle: q.paddle, men: { ...q.men, louis: { yaw: -6, frost: .8, hands: { R: { at: [r[0] + 40, r[1] - 10], pose: "grip", aim: [-.6, .8, .2] } }, ...q.men.louis } } });
  const L = c.men[0].at;
  return S.back + G(FP.push(z, [440, 1050], 0, bob), c.svg + (q.after?.(c) ?? "")) + S.front + S.light;
}
const BEHIND = ["leon", "tom", "pierre"];
function s1(s, t, x) {
  const f = x.word("L01", "fall.") - x.t0, d = on(s, f - .05, f + .12), dn = on(s, f + .06, f + .32), look = [lerp(.12, -.1, d), lerp(-.12, 1, d)];
  return hero({ t: s, z: lerp(1, 1.07, s / x.d), spire: true, snowOn: 1 - on(s, .15, 1, (u) => u), paddle: { phase: s * .8, who: BEHIND },
    men: { all: { expr: "afraid", look, pitch: 12 * dn }, louis: { expr: "terror", mouthHand: "L", mouthU: 1, look, pitch: 9 * dn }, leon: { expr: "afraid", look, headYaw: -10, pitch: 12 * on(s, f + .1, f + .36) } } }) + flakes(s, 9, { skip: [[230, 430, 760, 860]] });
}
// ================================================================ 2: one dash of the bark is an eye
function s2(s, t, x) {
  const tr = on(s, .5, .6) * (1 - on(s, .8, .9)), open = .0 + .1 * tr * (0.5 + .5 * wave(s, 11)) + on(s, .8, 1.15, out), lk = keys(s, [[1.1, [0, 0]], [1.22, [-.75, .1]], [1.36, [-.7, .2]], [1.52, [.85, -.8]], [2, [.85, -.8]]]);
  const br = 1 + .006 * wave(s, .3), mit = PP.openMitten({ x: 1010, y: 640 + 5 * wave(s, .3), k: 900, ang: 128, t: s, u: .62, side: 1 });
  return G(FP.push((1.02 + .05 * ez(s / 2)) * br, [470, 1000]), CH.barkWall({ t: s, k: 300, eye: { x: 470, y: 1000 + 5 * tr * wave(s, 13), r: 210, open, look: lk }, dark: .12 }) + mit.svg);
}
// ================================================================ 3A: the eye stays on him.  3B: far ahead one window
function s3a(s, t, x) {
  const dn = on(s, .15, .85), up = on(s, .95, 1.3), face = dn < .75 ? "afraid" : "relief";
  return hero({ t: s + 2.6, z: lerp(1.1, 1.15, s / 1.7), eyes: (e) => (e.big ? .5 : 0), look: [470, 720], paddle: { phase: s * .8, who: BEHIND },
    men: { all: { expr: "calm" }, leon: { expr: "calm", look: [-.6, 0] }, louis: { mouthHand: "L", mouthU: 1 - dn, expr: { from: "afraid", to: "smile", u: on(s, .5, 1.1) }, look: [lerp(0, -.1, up), lerp(.6, -.8, up)], pitch: lerp(4, -8, on(s, 1, 1.45)) } },
    after: (c) => breath(s - .75, ...c.men[0].at.mouth, 300, -.7, 4) }) + flakes(s + 5, 7, { skip: [[230, 430, 760, 860]] });
}
function s3b(s, t, x) {
  const S = FS.sky("AHEAD", { t: s + 30, speed: 1.1, part: on(s, -.1, 1.4), window: true }), bob = 5 * wave(s, .4);
  const c = CR.crew({ ...V.ahead, t: s + 4, canoe: { fit: { seat: 1, x: 545, y: 1575 + bob, k: 165 }, yaw: 176, pitch: 17, D: 13, eyes: 0 }, paddle: s * .8 + .1, men: { all: { frost: .3 }, louis: { headYaw: 150 }, pierre: { hide: true } } });
  return stage(S, c.svg, FP.push(1 + .05 * ez(s / 1.7), [560, 1090]));
}
// ================================================================ the board's door
const F = { 1: s1, 2: s2, 3: (s, t, x) => (x.framing === "A" ? s3a : s3b)(t - x.f0, t, x) };
export const HAS = Object.keys(F).map(Number);
export function draw(shot, t, x) { PP.resetIds(); return F[shot](x.s, t, x); }
