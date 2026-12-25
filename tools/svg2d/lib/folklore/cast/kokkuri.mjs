// KOKKURI, the thing out of the smoke hole (the coin game, C1, 25 Dec 2026): designed and coded by the creative director. Truth: design/DESIGN.md, keys n7, p27, n1, i4, p6.
// ============================== USAGE ==============================
//   import * as KK from "./folklore/cast/kokkuri.mjs";      per frame KL.resetIds(), KL.mood(...) first. Everything is pure in (t, numbers).
//   READY POSES, places from KP.VIEWS: each returns { back (goes BEHIND the people), front (OVER them), at (points on the screen: eyeL eyeR nose lip teeth chin mouth fangL fangR spit earL earR crown neck, + redHand badge grip tip where they exist) }
//   Common state for all: t (s, REQUIRED: breath, hair, things swing), jaw 0..1 (0 shut; 1 = wider than any animal), look [x, y] -1..1 (eye lights: [0, 1] = down at the coin, default; [0, 0] = us), tilt (deg, + = clockwise on the screen), earL earR -1 (laid back) .. 1 (pricked),
//        light 0..1 (eye lights), spit { len (shares of the head), u } | null, dx dy (px), z (size x), v 0..1 (speed while it lets itself down: hair and ears stay behind), s (seconds since it STOPPED DEAD: only hair, ears, spit, things settle, .6 s)
//   fall(x.s, t0, t1) -> { u, v, s }: comes down between t0 and t1, faster and faster, stops dead. Spread it into over / side / hush.
//   over({ t, u 0..1 (0 = 130 px higher), arms = true })      shots 1, 2: over Mio, both arms hang in from the upper corners. front holds the skull, back the rope and the arms
//   ear({ t, touch 0..1 (muzzle ON her ear), breath 0..1 (one puff on its way), flutter 0..1 (whispers), near 0..1 (19: only the teeth at the edge) })      shots 4, 13, 14A, 18, 19, KP MIONEAR
//   side({ t, u, laugh 0..1 (jaw wide, rocks), beat (rad, default from t), snap 0..1 (0 .. 1 in 2 frames: shut), blow 0..1 (hair laid flat), grab: [x, y] | null (6B: the small hand holds the braid THERE), things })      shots 6B, 10, 11A, 14B, 24, KP SIDE
//   hush({ t, u, finger 0..1 (comes up .. lies across its teeth), jaw, tilt (9: up to 24) })      shots 7, 9, KP SIDENEAR; front = skull + finger
//   cheek({ t, talk })      shot 8, KP YUI: a dark cheek, ear and teeth at the right edge        speak({ t, turn 0 (profile, looks into the dark) .. 1 (us), talk 0..1 (mouthAt), press 0..1 (finger on the coin) })      shot 27, KP SKULL; front = all, Mio goes in front of back
//   leave({ t, u 0 .. 1 (gone up the smoke hole), talk })      shot 28, KP MIOWIDE; already clipped by the edge of the hole; draw it over the ceiling
//   furWall({ t })      shot 6A, KP BRAID: wet fur fills the picture, breathing (svg string)          breathOf([x, y], deg, u 0..1, size)  one puff of wet breath
//   PARTS: skull(o) rope(o) arm(o) (headers of kokkuri-skull / -neck / -arm.mjs), badge bow plaster pin redHand (kokkuri-things.mjs), onCoin(o), droplets(p, u, k)
//   MOVES: tilts like a dog = tilt 0 -> 24 in .16 s, late, then still; one ear flips (earR: 1 -> -.6). Never bounce it, never shake it.
//   hole: KR.room(view).at.hole can be given to side / leave (default = R1's numbers): what is above the ceiling shows only through it. Draw order: room.back, back, people, table, coin and hands, room.front + light, front.
//   Cost: a new head angle takes about .8 s to carve (kept after that): hold yaw still, move dx / dy / tilt / jaw freely. Weights: see the board (kokkuri-proof.mjs).
import * as KL from "../../legend-ko-look.mjs";
import * as KP from "../../legend-ko-plan.mjs";
import { logHead } from "../../limbs.mjs";
import { clamp, lerp, mix, E, M, RAD, TAU, rnd, sm, fill, line, inked, soft, poly, blade, lensD, brush, r1, r2 } from "./kokkuri-kit.mjs";
import { skull, spitOf, spot } from "./kokkuri-skull.mjs";
import { rope } from "./kokkuri-neck.mjs";
import { arm } from "./kokkuri-arm.mjs";
import { badge, bow, plaster, pin, redHand } from "./kokkuri-things.mjs";
export { skull, rope, arm, badge, bow, plaster, pin, redHand, spitOf };
const V = KP.VIEWS;
export const fall = (s, t0 = 0, t1 = 0.45) => { const q = clamp((s - t0) / (t1 - t0)); return { u: q ** 1.9, v: q > 0 && q < 1 ? 0.35 + 0.65 * q : 0, s: Math.max(0, s - t1) * (q >= 1 ? 1 : 0) }; };
const settle = (s) => (s > 0 ? Math.exp(-6.5 * s) * Math.sin(21 * s) : 0);
// what stays behind when it moves, and swings on when it stands
const life = (o) => { const { v = 0, s = 0, t = 0 } = o, q = settle(s), tw = Math.max(0, Math.sin(t * 0.9 + 1.3) - 0.93) * 9; return { wind: [0, -0.55 * v + 0.5 * q], swing: 16 * q, ears: -0.75 * v + 0.6 * q, tw }; };
const head = (o, x, y, k, d) => { const L = life(o), s = skull({ t: o.t, x: x + (o.dx ?? 0), y: y + (o.dy ?? 0), k: k * (o.z ?? 1), yaw: o.yaw ?? d.yaw, pitch: o.pitch ?? d.pitch, roll: (d.roll ?? 0) + (o.tilt ?? 0), jaw: o.jaw ?? d.jaw ?? 0.12, talk: (o.talk ?? 0), look: o.look ?? d.look ?? [0, 0.7], light: o.light ?? 1, earL: clamp((o.earL ?? 0) + L.ears - L.tw, -1, 1), earR: clamp((o.earR ?? 0) + L.ears, -1, 1), wind: o.wind ?? L.wind, spit: o.spit ?? null, dark: o.dark ?? 0, fine: o.fine, res: o.res }); s.L = L; return s; };
const logs = (S, R, roll, k, owner = "kokkuri") => logHead({ owner, head: S.at.neck, rot: roll, headH: k, headW: k * 0.9, jaw: S.at.neck, neckTop: S.at.neck, neckBase: R.at(1.2).p, k: 1, view: "side", hidden: true });

export function over(o = {}) {
  const [X, Y, K] = V.MIO.skull, u = o.u ?? 1, up = -130 * (1 - u), S = head({ ...o, dy: (o.dy ?? 0) + up - 30 }, X, Y, K, { yaw: 5, pitch: 14, look: [0, 0.75], jaw: 0.16 }), n = S.at.neck, R = rope({ pts: [n, [n[0] + 14, n[1] - 130], [X - 26, 150 + up * 0.6], [X + 30, -60], [X, -300]], w: K * 0.47, t: o.t, spine: 0.1, bare: 1, swing: S.L.swing, wind: S.L.wind }); logs(S, R, o.tilt ?? 0, K);
  let arms = ""; if (o.arms !== false) { const q = up * 0.8, sw = Math.sin((o.t ?? 0) * 1.1) * 4 + S.L.swing * 0.8, cl = 0.5 + 0.5 * Math.sin((o.t ?? 0) * 0.7); const x = (a) => 540 + a, W = [x(318) + sw, 590 + q], id = KL.uid("arm"), A = arm({ pts: [[x(330), -190 + q], [x(470), 110 + q], [x(384) + sw * 0.4, 370 + q], W], tips: [[x(392) + sw * 1.4, W[1] + 212], [x(338) + sw * 1.5, W[1] + 262 + cl * 6], [x(282) + sw * 1.5, W[1] + 246 + cl * 10], [x(224) + sw * 1.3, W[1] + 170 + cl * 8]], w: 34, fw: 130, t: o.t ?? 0, rim: 1, thumb: 3, furTo: 0.74, owner: "kokkuri.R" });
    arms = `<g id="${id}">${A.svg}</g><use href="#${id}" transform="translate(1080 -22) scale(-1 1) rotate(${r2(1.2 + 0.5 * Math.sin((o.t ?? 0) * 0.9 + 1))} 870 -190)"/>`; }
  return { back: arms + R.svg + S.back, front: S.jaw + S.front, at: { ...S.at }, rope: R };
}
const EAR = [444, 1046], BY = [384, 1000];       // MIONEAR: her ear (viewer's left), and where the lip waits beside it
export function ear(o = {}) {
  const [X, Y, K] = V.MIONEAR.skull, touch = o.touch ?? 0, near = o.near ?? 0, fl = o.flutter ? o.flutter * (0.5 + 0.5 * Math.sin((o.t ?? 0) * 37) * Math.sin((o.t ?? 0) * 11.3)) : 0, D = { yaw: 30, pitch: 12, roll: -4, look: [0.4, 0.7], jaw: 0.2 }, q = { ...o, jaw: (o.jaw ?? D.jaw) + 0.1 * fl };
  const probe = skullAt(o, X, Y, K, D), g = (i) => lerp(BY[i], EAR[i], touch) - probe[i], S = head({ ...q, dx: (o.dx ?? 0) + g(0) - 200 * near, dy: (o.dy ?? 0) + g(1) + 60 * near }, X, Y, K, D), n = S.at.neck, R = rope({ pts: [n, [n[0] - 40, n[1] - 130], [n[0] + 10, n[1] - 340], [n[0] + 90, -60], [n[0] + 110, -330]], w: K * 0.45, t: o.t, spine: 0.35, bare: 1, swing: S.L.swing, wind: S.L.wind }); logs(S, R, o.tilt ?? 0, K);
  const br = o.breath > 0 && o.breath < 1 ? breathOf([S.at.mouth[0] + 10, S.at.mouth[1] - 20], -30, o.breath, K * 0.5) : "";
  return { back: R.svg + S.back, front: S.jaw + S.front + br, at: S.at, rope: R };
}
const skullAt = (o, X, Y, K, D) => spot({ x: X, y: Y, k: K * (o.z ?? 1), yaw: o.yaw ?? D.yaw, pitch: o.pitch ?? D.pitch, roll: D.roll + (o.tilt ?? 0) });
export const SIDEPATH = [[400, 372], [205, 440], [118, 740], [240, 1030], [520, 1130], [800, 1070], [1010, 800], [1000, 500], [840, 310], [640, 215], [556, 60], [540, -150]];
// what is above the ceiling is seen only through the smoke hole (corners as KR.room(..).at.hole gives them)
const HOLE = { SIDE: [[372, 52], [716, 52], [668, 218], [420, 218]], MIOWIDE: [[350, 250], [730, 250], [680, 420], [400, 420]] };
const through = (h, svg) => { const id = KL.uid("hole"); return `<clipPath id="${id}"><path d="M${h[0]}L${h[1]}L${h[2]}H1300V2100H-200V${h[3][1]}H${h[3][0]}Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
export function side(o = {}) {
  const [X, Y, K] = V.SIDE.skull, u = o.u ?? 1, la = o.laugh ?? 0, sn = o.snap ?? 0, t = o.t ?? 0, beat = Math.sin(o.beat ?? t * 21), bl = o.blow ?? 0, up = -150 * (1 - u), jaw = lerp(lerp(o.jaw ?? 0.2, 0.62 + 0.38 * la, sm(0, 0.25, la)) + 0.07 * la * beat, 0, sn), q = { ...o, jaw, tilt: (o.tilt ?? 0) + la * (1 - sn) * (beat * 4 - 5) + sn * 7, dy: (o.dy ?? 0) + up + la * beat * 6 * (1 - sn) + sn * 26, earL: lerp(o.earL ?? 0, -1, Math.max(sn, bl)), earR: lerp(o.earR ?? 0, -1, Math.max(sn, bl)) };
  if (bl) q.wind = [-0.5 * bl, -0.35 * bl]; const S = head(q, X, Y, K, { yaw: 22, pitch: 10, look: [-0.1, 0.9], jaw: 0.2 }), n = S.at.neck, R = rope({ pts: [n, ...SIDEPATH.map(([x, y], i) => [x + Math.sin(t * 0.8 + i) * 3, y + up * (i < 2 ? 0.7 : 0.1)])], w: K * 0.45, t, spine: -1, bare: 1, swing: S.L.swing + bl * -14, wind: bl ? [-0.7 * bl, -0.3 * bl] : [0, 0], things: { badge: true, redHand: o.grab ? false : true, ...(o.things ?? {}) }, thin: 0.44 }); logs(S, R, q.tilt, K);
  const hang = R.at(8.2).p, gr = o.grab ? grabHand(hang, o.grab, t) : "", b = R.things.find((h) => h.kind === "badge");
  return { back: through(o.hole ?? HOLE.SIDE, R.svg) + gr + S.back, front: S.jaw + S.front + (sn > 0 || o.drops ? droplets(S.at.teeth, clamp(o.drops ?? sn * 0.3), K) : ""), at: { ...S.at, redHand: hang, badge: b?.at, grip: o.grab ?? [hang[0], hang[1] + K * 0.5] }, rope: R };
}
// the small grey hand holds on: torn red sleeve from the fur to a closed fist at p
function grabHand(a, p, t) { const dx = p[0] - a[0], dy = p[1] - a[1], L = Math.hypot(dx, dy) || 1, dg = Math.atan2(dy, dx) / RAD, w = 58, q = (x, y) => [x, y], s = Math.sign(dx) || 1; const F = [[L - 78, -20], [L - 40, -34], [L + 4, -36], [L + 32, -22], [L + 40, 4], [L + 30, 26], [L - 4, 36], [L - 40, 30], [L - 78, 20]], T = [[L - 40, -30], [L - 6, -46], [L + 26, -38], [L + 30, -22], [L + 6, -18], [L - 24, -12]]; const sl = [[-20, -w * 0.5], [L * 0.3, -w * 0.52], [L * 0.62, -w * 0.62], [L - 62, -w * 0.72], [L - 52, -w * 0.3], [L - 70, -w * 0.1], [L - 44, w * 0.16], [L - 66, w * 0.34], [L - 54, w * 0.66], [L * 0.5, w * 0.56], [-20, w * 0.5]]; let f = ""; for (const [x0, y0, x1, y1] of [[0.1, -0.2, 0.5, -0.3], [0.3, 0.2, 0.7, 0.24], [0.5, -0.05, 0.78, 0]]) f += lensD([x0 * L, y0 * w], [x1 * L, y1 * w], 3.4, 0.05); const crisp = "M" + sl.map((c) => Math.round(c[0]) + " " + Math.round(c[1])).join("L") + "Z", flip = s < 0 ? " scale(1 -1)" : ""; return `<g transform="translate(${r1(a[0])} ${r1(a[1])}) rotate(${r2(dg)})${flip}">${inked(soft(F), M.ghand, 5)}${fill(soft([[L - 60, 8], [L - 10, 12], [L + 34, 4], [L + 28, 24], [L - 4, 33], [L - 60, 24]]), M.ghandS)}${inked(soft(T), M.ghand, 4)}${fill(lensD([L - 26, -36], [L + 14, -36], 3), M.ghandL)}${inked(crisp, M.rag, 5.5)}${fill("M" + [[-20, 2], [L * 0.5, 8], [L - 66, w * 0.1], [L - 66, w * 0.34], [L - 54, w * 0.66], [L * 0.5, w * 0.56], [-20, w * 0.5]].map((c) => Math.round(c[0]) + " " + Math.round(c[1])).join("L") + "Z", M.ragS)}${fill(f, M.ragD)}</g>`; }
export function hush(o = {}) {
  const [X, Y, K] = V.SIDENEAR.skull, u = o.u ?? 1, up = -520 * (1 - u), f = o.finger ?? 0, S = head({ ...o, dy: (o.dy ?? 0) + up }, X, Y, K, { yaw: 0, pitch: 12, look: [0, 0.75], jaw: 0.22 }), n = S.at.neck, R = rope({ pts: [n, [n[0] + 30, n[1] - 190], [X - 30, -80 + up * 0.5], [X + 40, -420]], w: K * 0.45, t: o.t, spine: 0.1, bare: 1, swing: S.L.swing, wind: S.L.wind, thin: 0.65 }); logs(S, R, o.tilt ?? 0, K);
  let hand = "", tip = null; if (f > 0.001) { const e = f * f * (3 - 2 * f), a = S.at, dy = 620 * (1 - e), q = Math.sin((o.t ?? 0) * 1.2) * 2; tip = [a.lip[0] - 4 + 40 * (1 - e), a.nose[1] + 14 + dy + q]; const W = [a.lip[0] - 128, a.chin[1] + 300 + dy], kn = [W[0] + 78, W[1] - 138]; const curl = (i) => { const x = kn[0] + 34 + i * 22, y = kn[1] + 26 + i * 44; return [[x, y], [x + 62, y - 46 + i * 8], [x + 122, y - 6 + i * 6], [x + 104, y + 46], [x + 52, y + 58], [x + 14, y + 52]]; };
    hand = arm({ pts: [[W[0] - 210, W[1] + 620], [W[0] - 250, W[1] + 330], [W[0] - 90, W[1] + 190], W], tips: [tip, curl(0)[5], curl(1)[5], curl(2)[5]], fpts: [null, curl(0), curl(1), curl(2)], bend: [0.05, 0, 0, 0], order: [0, 3, 2, 1], w: 56, fw: 190, t: o.t, rim: 1, furTo: 0.6, owner: "kokkuri.hush", pose: "point" }).svg; }
  return { back: R.svg + S.back, front: S.jaw + S.front + hand, at: { ...S.at, tip }, rope: R };
}
export function cheek(o = {}) {
  const S = head({ dark: 0.35, ...o }, 1190, 800, 640, { yaw: -138, pitch: 4, look: [0, 0], jaw: 0.16, roll: 0 }); return { back: "", front: `<g>${S.back}${S.jaw}${S.front}</g>`, at: S.at };
}
export function onCoin(o = {}) { // its finger on the coin, lower left (27)
  const [cx, cy] = V.SKULL.coinAt, p = o.press ?? 1, t = o.t ?? 0, d = -170 * (1 - p), tip = [cx + 6, cy - 4 + d], W = [cx - 118, cy - 292 + d]; return arm({ pts: [[-150, cy - 980 + d * 0.4], [-60, cy - 700 + d * 0.6], [70, cy - 560 + d], W], tips: [tip, [cx + 100, cy - 118 + d], [cx + 6, cy - 88 + d], [cx - 78, cy - 78 + d]], bend: [0.16, 0.3, 0.26, 0.2], order: [3, 2, 1, 0], w: 50, fw: 190, t, rim: 1, furTo: 0.7, owner: "kokkuri.coin", pose: "point", touch: { id: "coin", at: tip } }); }
export function speak(o = {}) {
  const [X, Y, K] = V.SKULL.skull, tu = o.turn ?? 1, e = tu * tu * (3 - 2 * tu), yaw = lerp(-78, 6, e), S = head({ ...o, yaw, pitch: lerp(2, 11, e), look: o.look ?? [0, lerp(0.7, 0.05, e)], jaw: o.jaw ?? 0.1 }, X + lerp(150, 0, e), Y - 20, K, { roll: lerp(3, -3, e) }), n = S.at.neck, R = rope({ pts: [n, [n[0] - 120, n[1] - 230], [n[0] - 230, n[1] - 520], [n[0] - 160, -560]], w: K * 0.5, t: o.t, spine: 0.2, bare: 0.7, swing: 0, thin: 1.2 }), A = onCoin(o); logs(S, R, o.tilt ?? 0, K);
  return { back: R.svg + S.back, front: S.jaw + S.front + A.svg, arm: A.svg, at: { ...S.at, tip: A.at.tips[0] }, rope: R };
}
export function leave(o = {}) {
  const v = V.MIOWIDE, [X, Y, K] = v.skull, u = clamp(o.u ?? 0), h = o.hole ?? HOLE.MIOWIDE, y = lerp(Y, 60, u), k = K * lerp(1, 0.86, u), S = head({ ...o, look: o.look ?? [0, 0.1] }, X + 6 * Math.sin((o.t ?? 0) * 2) * (u > 0 && u < 1 ? 1 : 0), y, k, { yaw: 4, pitch: 14, jaw: 0.14 }), n = S.at.neck, slide = (Y - y) / (K * 0.47), R = rope({ pts: [n, [n[0] + 14, n[1] - 90], [X - 14, Math.min(h[0][1], n[1] - 160)], [X, Math.min(h[0][1], n[1] - 160) - 260]], w: k * 0.47, t: (o.t ?? 0), spine: 0.1, bare: 1, swing: u > 0 && u < 1 ? 7 * Math.sin((o.t ?? 0) * 9) : 0 }); logs(S, R, 0, k);
  return { back: "", front: u >= 1 ? "" : through(o.hole ?? HOLE.MIOWIDE, R.svg + S.svg), at: S.at, slide };
}
// a puff of wet breath: torn strips that curl, thin out and are gone (u 0 .. 1)
export function breathOf(p, deg = 0, u = 0, k = 200) {
  if (u <= 0 || u >= 1) return ""; const a = Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.05)), g = 0.35 + 0.9 * (1 - (1 - u) ** 2), c = Math.cos(deg * RAD), s = Math.sin(deg * RAD), q = (x, y) => [p[0] + (x * c - y * s) * k, p[1] + (x * s + y * c) * k]; let S = "";
  for (let i = 0; i < 7; i++) { const y = (rnd(i, 41) - 0.5) * 0.5 * g, x0 = 0.1 * i / 7 + 0.55 * u * rnd(i, 42), l = (0.5 + 0.6 * rnd(i, 43)) * g, P = []; for (let j = 0; j <= 6; j++) { const v = j / 6; P.push(q(x0 + l * v, y * (0.35 + 0.8 * v) + (0.05 + 0.09 * v) * g * Math.sin(v * 7 + i * 1.7 - u * 4))); } S += `<path d="${brush(P, k * (0.03 + 0.05 * rnd(i, 44)) * g, 0.2, 0)}" fill="${i % 3 ? E.smoke : E.light}" opacity="${r2((0.16 + 0.16 * rnd(i, 45)) * a)}"/>`; } return S;
}
// spit flies when the jaw snaps (u 0 .. 1)
export function droplets(p, u, k) { if (u <= 0 || u >= 1) return ""; let d = ""; for (let i = 0; i < 16; i++) { const a = (rnd(i, 46) * 230 - 25) * RAD, v = k * (0.5 + 0.9 * rnd(i, 47)), x = p[0] + Math.cos(a) * v * u, y = p[1] + Math.sin(a) * v * u + k * 1.1 * u * u, r = k * 0.02 * (0.5 + rnd(i, 48)); d += lensD([x, y], [x - Math.cos(a) * r * 5, y - Math.sin(a) * r * 5 - k * 0.05 * u], r); } return fill(d, E.spit, 1 - u ** 3); }
// 6A: nothing but wet fur, and it breathes
export function furWall(o = {}) {
  const t = o.t ?? 0, br = (y) => 1 + 0.03 * Math.sin(TAU * t / 3.2 - y * 0.0016); let S = `<rect x="-120" y="-120" width="1320" height="2160" fill="${M.furD}"/>`; const rows = 17;
  for (let r = rows; r >= 0; r--) { let sh = "", a = "", a2 = "", b = "", g = "", w = "", e = ""; const y0 = -240 + r * 122, n = 11; for (let i = 0; i < n; i++) { const sd = r * 37 + i, x0 = -120 + (i + 0.5 * (r % 2) + 0.8 * rnd(sd, 1)) * 1320 / n, x = 540 + (x0 - 540) * br(y0), y = y0 + 90 * rnd(sd, 2) - 24 * Math.sin(TAU * t / 3.2 - y0 * 0.0016), L = 170 + 210 * rnd(sd, 3), lean = 120 * Math.sin(x0 * 0.005 + r * 0.62) + (rnd(sd, 4) - 0.5) * 150 + 7 * Math.sin(t * 1.3 + sd), wd = 96 + 70 * rnd(sd, 5), cv = (rnd(sd, 6) - 0.5) * 0.55;
      sh += blade(x + 14, y + 34, lean, L * 1.05, wd * 1.12, cv); const main = blade(x, y, lean, L, wd, cv) + blade(x - wd * 0.3, y + 6, lean * 0.8 - 34, L * 0.78, wd * 0.5, cv - 0.1) + blade(x + wd * 0.3, y + 2, lean * 0.9 + 30, L * 0.86, wd * 0.46, cv + 0.12); if (rnd(sd, 14) > 0.5) a += main; else a2 += main;
      for (let j = 0; j < 5; j++) { const q = (j - 2) * wd * 0.16, l = L * (0.5 + 0.42 * rnd(sd, 20 + j)); b += blade(x + q, y - 6, lean * l / L - q * 0.7, l, wd * 0.07, cv); } for (let j = 0; j < 3; j++) g += lensD([x + (j - 1) * wd * 0.2, y + 6 + 20 * j], [x + lean * 0.86 + (j - 1) * wd * 0.05, y + L * (0.7 + 0.1 * j)], 2.4, cv * 0.9); if (rnd(sd, 11) > 0.45) w += lensD([x + wd * 0.1 + lean * 0.3, y + L * 0.3], [x + lean * 0.66 + wd * 0.06, y + L * 0.66], 5, cv * 0.8); if (rnd(sd, 12) > 0.55 && r < 8) e += lensD([x - wd * 0.24, y + 8], [x + lean * 0.62 - wd * 0.1, y + L * 0.62], 6, cv * 0.8); }
    const k = 0.35 + 0.45 * sm(2, 11, r); S += fill(sh, E.hole, 0.85) + inked(a, mix(M.furD, M.fur, k), 4.5, E.ink) + inked(a2, mix(M.furD, M.fur, k + 0.2), 4.5, E.ink) + fill(b, mix(M.fur, M.furL, 0.15 + 0.35 * k)) + fill(g, M.furL, 0.9) + fill(w, M.furW, 0.85) + fill(e, E.rim, 0.75);
    if (r === 13) S += bow({ x: 850, y: 1560, s: 230, ang: 8 + 3 * Math.sin(t * 1.7), seed: 3 }); if (r === 4) S += bow({ x: 160, y: 520, s: 210, ang: -10 + 3 * Math.sin(t * 1.5 + 1), c: 1, seed: 5 }) + badge({ x: 850, y: 430, w: 220, ang: 9 + 3 * Math.sin(t * 1.3 + 2), clean: false, seed: 6 }); if (r === 8) S += plaster({ x: 915, y: 1010, s: 220, lie: -62 }); if (r === 12) S += pin({ x: 130, y: 1500, s: 200, lie: 64, seed: 1 }); }
  let dr = ""; for (let i = 0; i < 9; i++) { const x = 60 + 960 * rnd(i, 61), v = (t * (0.35 + 0.3 * rnd(i, 62)) + rnd(i, 63)) % 1, y = -60 + 2040 * v * v + 100 * rnd(i, 64); dr += lensD([x, y - 60], [x, y + 16], 5); } return S + fill(dr, E.spit, 0.8);
}
