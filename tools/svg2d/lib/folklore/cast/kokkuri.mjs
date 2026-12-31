// KOKKURI, the thing out of the smoke hole (the coin game, C1 + F3, 25 Dec 2026): designed and coded by the creative director. Truth: design/DESIGN.md, keys n7, p27, n1, i4, p6.
// ============================== USAGE ==============================
//   import * as KK from "./folklore/cast/kokkuri.mjs";      per frame KL.resetIds(), KL.mood(...) first. Everything is pure in (t, numbers).
//   READY POSES, places from KP.VIEWS: each returns { back (goes BEHIND the people), front (OVER them), at (points on the screen: eyeL eyeR nose lip teeth chin mouth fangL fangR spit earL earR crown neck, + redHand badge grip tip where they exist) }
//   Common state for all: t (s, REQUIRED: breath, hair, things swing), jaw 0..1 (0 shut; 1 = wider than any animal), look [x, y] -1..1 (eye lights: [0, 1] = down at the coin, default; [0, 0] = us), tilt (deg, + = clockwise on the screen), earL earR -1 (laid back) .. 1 (pricked),
//        light 0..1 (eye lights), spit { len (shares of the head), u } | null, dx dy (px), z (size x), v 0..1 (speed while it lets itself down: hair and ears stay behind), s (seconds since it STOPPED DEAD: only hair, ears, spit, things settle, .6 s)
//   fall(x.s, t0, t1) -> { u, v, s }: comes down between t0 and t1, faster and faster, stops dead. Spread it into over / side / hush.
//   over({ t, u 0..1 (0 = 130 px higher), arms = true })      shots 1, 2: over Mio, both arms hang in from the upper corners. front holds the skull, back the rope and the arms
//   ear({ t, touch 0..1 (muzzle ON her ear), breath 0..1 (one puff on its way), flutter 0..1 (whispers), near 0..1 (19: only the teeth at the edge) })      shots 4, 13, 14A, 18, 19, KP MIONEAR
//   side({ t, u, laugh 0..1 (jaw wide, rocks), beat (rad, default from t), snap 0..1 (0 .. 1 in 2 frames: shut), blow 0..1 (hair laid flat), grab: [x, y] | null (6B: the small hand holds the braid THERE: [590, 900] = K1's braid; sleeve and fist lie in back, the closed fingers again in front, over the braid), things })      shots 6B, 10, 11A, 14B, 24, KP SIDE
//   hush({ t, u, finger 0..1 (comes up .. lies across its teeth), jaw, tilt (9: up to 24) })      shots 7, 9, KP SIDENEAR; front = skull + finger
//   cheek({ t, talk })      shot 8, KP YUI: a dark cheek, ear and teeth at the right edge        speak({ t, turn 0 (profile, looks into the dark) .. 1 (us), talk 0..1 (mouthAt), press 0..1 (finger on the coin) })      shot 27, KP SKULL; front = all, Mio goes in front of back
//   leave({ t, u 0 .. 1 (gone up the smoke hole), talk })      shot 28, KP MIOWIDE; already clipped by the edge of the hole; draw it over the ceiling
//   furWall({ t })      shot 6A, KP BRAID: wet fur fills the picture, breathing (svg string)          breathOf([x, y], deg, u 0..1, size)  one puff of wet breath
//   PARTS: skull(o) rope(o) arm(o) (headers of kokkuri-skull / -neck / -arm.mjs), claws hangHand chain (its hands, kokkuri-arm.mjs), badge bow plaster pin redHand (kokkuri-things.mjs), onCoin(o), droplets(p, u, k)
//   MOVES: tilts like a dog = tilt 0 -> 24 in .16 s, late, then still; one ear flips (earR: 1 -> -.6). Never bounce it, never shake it.
//   hole: KR.room(view).at.hole can be given to side / leave (default = R1's numbers): what is above the ceiling shows only through it. Draw order: room.back, back, people, table, coin and hands, room.front + light, front.
//   Cost: a new head angle takes about .8 s to carve (kept after that): hold yaw still, move dx / dy / tilt / jaw freely. Weights (KB): over 220, ear side hush 250, speak 315, leave 170, cheek 135.  SIDE: the badge "Yui" (at.badge) and the small hand hang in the free place between the girls: keep x 415-640, y 980-1240 clear.
import * as KL from "../../legend-ko-look.mjs";
import * as KP from "../../legend-ko-plan.mjs";
import { logHead } from "../../limbs.mjs";
import { clamp, lerp, mix, E, M, RAD, TAU, rnd, sm, fill, line, inked, soft, poly, blade, lensD, brush, r1, r2 } from "./kokkuri-kit.mjs";
import { skull, spitOf, spot } from "./kokkuri-skull.mjs";
import { rope } from "./kokkuri-neck.mjs";
import { arm, claws, hangHand, chain } from "./kokkuri-arm.mjs";
import { badge, bow, plaster, pin, redHand } from "./kokkuri-things.mjs";
export { skull, rope, arm, claws, hangHand, chain, badge, bow, plaster, pin, redHand, spitOf };
const V = KP.VIEWS;
export const fall = (s, t0 = 0, t1 = 0.45) => { const q = clamp((s - t0) / (t1 - t0)); return { u: q ** 1.9, v: q > 0 && q < 1 ? 0.35 + 0.65 * q : 0, s: Math.max(0, s - t1) * (q >= 1 ? 1 : 0) }; };
const settle = (s) => (s > 0 ? Math.exp(-6.5 * s) * Math.sin(21 * s) : 0);
// what stays behind when it moves, and swings on when it stands
const life = (o) => { const { v = 0, s = 0, t = 0 } = o, q = settle(s), tw = Math.max(0, Math.sin(t * 0.9 + 1.3) - 0.93) * 9; return { wind: [0, -0.55 * v + 0.5 * q], swing: 16 * q, ears: -0.75 * v + 0.6 * q, tw }; };
const head = (o, x, y, k, d) => { const L = life(o), s = skull({ t: o.t, x: x + (o.dx ?? 0), y: y + (o.dy ?? 0), k: k * (o.z ?? 1), yaw: o.yaw ?? d.yaw, pitch: o.pitch ?? d.pitch, roll: (d.roll ?? 0) + (o.tilt ?? 0), jaw: o.jaw ?? d.jaw ?? 0.12, talk: (o.talk ?? 0), look: o.look ?? d.look ?? [0, 0.7], light: o.light ?? 1, earL: clamp((o.earL ?? 0) + L.ears - L.tw, -1, 1), earR: clamp((o.earR ?? 0) + L.ears, -1, 1), wind: o.wind ?? L.wind, spit: o.spit ?? null, dark: o.dark ?? 0, fine: o.fine, res: o.res }); s.L = L; return s; };
const logs = (S, R, roll, k, owner = "kokkuri") => logHead({ owner, head: S.at.neck, rot: roll, headH: k, headW: k * 0.9, jaw: S.at.neck, neckTop: S.at.neck, neckBase: R.at(1.2).p, k: 1, view: "side", hidden: true });

export function over(o = {}) {
  const [X, Y, K] = V.MIO.skull, u = o.u ?? 1, up = -130 * (1 - u), S = head({ ...o, dy: (o.dy ?? 0) + up - 30 }, X, Y, K, { yaw: 5, pitch: 14, look: [0, 0.75], jaw: 0.16 }), n = S.at.neck, R = rope({ pts: [n, [n[0] + 14, n[1] - 130], [X - 26, 150 + up * 0.6], [X + 30, -60], [X, -300]], w: K * 0.47, t: o.t, spine: 0.1, bare: 1, swing: S.L.swing, wind: S.L.wind }); logs(S, R, o.tilt ?? 0, K);
  let arms = ""; if (o.arms !== false) { const t = o.t ?? 0, q = up * 0.8, one = (m) => { const sw = Math.sin(t * 1.1 + (m < 0 ? 1.4 : 0)) * 4 + S.L.swing * 0.8, op = 0.45 + 0.25 * Math.sin(t * 0.7 + (m < 0 ? 2 : 0)), X0 = (a) => 540 + m * a, dy = m < 0 ? -26 : 0, W = [X0(345) + sw, 560 + q + dy], w = 41;
      return arm({ pts: [[X0(352), -210 + q], [X0(458), 90 + q + dy], [X0(420) + sw * 0.5, 352 + q + dy], W], hand: hangHand({ wrist: W, w, m, open: op, sway: m * 3 - sw * 0.5, rim: 1 }), w, fw: 150, t: t + (m < 0 ? 3 : 0), rim: 1, furTo: 0.7, owner: m > 0 ? "kokkuri.R" : "kokkuri.L" }).svg; }; const id = KL.uid("arm"); arms = `<g id="${id}">${one(1)}</g><use href="#${id}" transform="translate(1080 -24) scale(-1 1) rotate(${r2(1.6 + 0.6 * Math.sin(t * 0.9 + 1))} 892 -210)"/>`; }
  return { back: arms + R.svg + S.back, front: S.jaw + S.front, at: { ...S.at }, rope: R };
}
const EAR = [444, 1046], BY = [384, 1000];       // MIONEAR: her ear (viewer's left), and where the lip waits beside it
export function ear(o = {}) {
  const [X, Y, K] = V.MIONEAR.skull, touch = o.touch ?? 0, near = o.near ?? 0, fl = o.flutter ? o.flutter * (0.5 + 0.5 * Math.sin((o.t ?? 0) * 37) * Math.sin((o.t ?? 0) * 11.3)) : 0, D = { yaw: 30, pitch: 12, roll: -4, look: [0.4, 0.7], jaw: 0.2 }, q = { ...o, jaw: (o.jaw ?? D.jaw) + 0.1 * fl };
  const probe = skullAt(o, X, Y, K, D), g = (i) => lerp(BY[i], EAR[i], touch) - probe[i], S = head({ ...q, dx: (o.dx ?? 0) + g(0) - 200 * near, dy: (o.dy ?? 0) + g(1) + 60 * near }, X, Y, K, D), n = S.at.neck, R = rope({ pts: [n, [n[0] - 40, n[1] - 130], [n[0] + 10, n[1] - 340], [n[0] + 90, -60], [n[0] + 110, -330]], w: K * 0.45, t: o.t, spine: 0.35, bare: 1, swing: S.L.swing, wind: S.L.wind, thin: 0.6 }); logs(S, R, o.tilt ?? 0, K);
  const br = o.breath > 0 && o.breath < 1 ? breathOf([S.at.mouth[0] + 10, S.at.mouth[1] - 20], -30, o.breath, K * 0.5) : "";
  return { back: R.svg + S.back, front: S.jaw + S.front + br, at: S.at, rope: R };
}
const skullAt = (o, X, Y, K, D) => spot({ x: X, y: Y, k: K * (o.z ?? 1), yaw: o.yaw ?? D.yaw, pitch: o.pitch ?? D.pitch, roll: D.roll + (o.tilt ?? 0) });
export const SIDEPATH = [[440, 352], [240, 420], [128, 690], [222, 950], [530, 1055], [840, 965], [965, 740], [930, 470], [790, 300], [640, 190], [560, 40], [540, -170]];
// what is above the ceiling is seen only through the smoke hole (corners as KR.room(..).at.hole gives them)
const HOLE = { SIDE: [[372, 52], [716, 52], [668, 218], [420, 218]], MIOWIDE: [[350, 250], [730, 250], [680, 420], [400, 420]] };
const through = (h, svg) => { const id = KL.uid("hole"); return `<clipPath id="${id}"><path d="M${h[0]}L${h[1]}L${h[2]}H1300V2100H-200V${h[3][1]}H${h[3][0]}Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
export function side(o = {}) {
  const [X, Y, K] = V.SIDE.skull, u = o.u ?? 1, la = o.laugh ?? 0, sn = o.snap ?? 0, t = o.t ?? 0, beat = Math.sin(o.beat ?? t * 21), bl = o.blow ?? 0, up = -150 * (1 - u), jaw = lerp(lerp(o.jaw ?? 0.2, 0.62 + 0.38 * la, sm(0, 0.25, la)) + 0.07 * la * beat, 0, sn), q = { ...o, jaw, tilt: (o.tilt ?? 0) + la * (1 - sn) * (beat * 4 - 5) + sn * 7, dy: (o.dy ?? 0) + up + la * beat * 6 * (1 - sn) + sn * 26, earL: lerp(o.earL ?? 0, -1, Math.max(sn, bl)), earR: lerp(o.earR ?? 0, -1, Math.max(sn, bl)) };
  if (bl) q.wind = [-0.5 * bl, -0.35 * bl]; const S = head(q, X, Y, K, { yaw: 22, pitch: 10, look: [-0.1, 0.9], jaw: 0.2 }), n = S.at.neck, R = rope({ pts: [n, ...SIDEPATH.map(([x, y], i) => [x + Math.sin(t * 0.8 + i) * 3, y + up * (i < 2 ? 0.7 : 0.1)])], w: K * 0.7, far: true, t, spine: -1, bare: 1, swing: S.L.swing + bl * -14, wind: bl ? [-0.7 * bl, -0.3 * bl] : [0, 0], things: { badge: true, redHand: o.grab ? false : true, ...(o.things ?? {}) }, thin: 0.57 }); logs(S, R, q.tilt, K);
  const hang = R.things.find((h) => h.kind === "redHand")?.at ?? R.at(6.08).p, [gr, fist] = o.grab ? grabHand([o.grab[0] - 178, o.grab[1] + 78], o.grab) : ["", ""], b = R.things.find((h) => h.kind === "badge");
  return { back: through(o.hole ?? HOLE.SIDE, R.svg) + gr + S.back, front: fist + S.jaw + S.front + (sn > 0 || o.drops ? droplets(S.at.teeth, clamp(o.drops ?? sn * 0.3), K) : ""), at: { ...S.at, redHand: hang, badge: b?.at, grip: o.grab ?? [hang[0], hang[1] + K * 0.5] }, rope: R };
}
// the small grey hand holds on: a torn red sleeve out of the fur, a closed fist at p. -> [all of it (behind the people), the fingers alone (over the braid they hold)]
export function grabHand(a, p) {
  const dx = p[0] - a[0], dy = p[1] - a[1], L = Math.hypot(dx, dy) || 1, dg = Math.atan2(dy, dx) / RAD, w = 74, iw = 5, crisp = (l) => "M" + l.map((c) => Math.round(c[0]) + " " + Math.round(c[1])).join("L") + "Z", G = (s) => `<g transform="translate(${r1(a[0])} ${r1(a[1])}) rotate(${r2(dg)})">${s}</g>`;
  const back = [[L - 96, -24], [L - 56, -36], [L - 14, -40], [L + 14, -30], [L + 20, 6], [L + 10, 34], [L - 26, 40], [L - 60, 34], [L - 96, 24]], sl = [[-40, -w * 0.62], [L * 0.3, -w * 0.6], [L * 0.52, -w * 0.72], [L - 74, -w * 0.62], [L - 58, -w * 0.34], [L - 80, -w * 0.12], [L - 52, w * 0.14], [L - 78, w * 0.3], [L - 62, w * 0.66], [L * 0.42, w * 0.7], [L * 0.24, w * 0.6], [-40, w * 0.62]];
  // four short round fingers closed round the braid, the thumb over them
  const fg = [0, 1, 2, 3].map((i) => { const y = -33 + i * 19, r = 28 - 3 * i; return soft([[L - 14, y - 9], [L + r * 0.6, y - 11], [L + r, y - 3], [L + r - 3, y + 8], [L + r * 0.3, y + 10], [L - 16, y + 8]]); }), th = soft([[L - 52, -16], [L - 24, -26], [L + 6, -20], [L + 14, -9], [L + 2, -2], [L - 24, -4], [L - 48, 8]]);
  const F = fg.reverse().map((d) => inked(d, M.ghand, iw * 0.9)).join("") + fill([0, 1, 2, 3].map((i) => lensD([L - 6, -27 + i * 19], [L + 20 - 3 * i, -27 + i * 19], 3.4, -0.06)).join(""), M.ghandS) + inked(th, M.ghand, iw * 0.9) + fill(lensD([L - 38, -14], [L + 6, -14], 3), M.ghandL);
  let f = ""; for (const [x0, y0, x1, y1] of [[0.02, -0.25, 0.42, -0.34], [0.2, 0.22, 0.6, 0.26], [0.4, -0.05, 0.62, 0], [0.1, 0.02, 0.36, 0.08]]) f += lensD([x0 * L, y0 * w], [x1 * L, y1 * w], 3.6, 0.05);
  const all = inked(soft(back), M.ghand, iw) + fill(soft([[L - 90, 6], [L - 30, 12], [L + 14, 8], [L + 6, 32], [L - 28, 37], [L - 90, 22]]), M.ghandS) + F + inked(crisp(sl), M.rag, iw * 1.1) + fill(crisp([[-40, 2], [L * 0.42, 10], [L - 66, w * 0.1], [L - 78, w * 0.3], [L - 62, w * 0.66], [L * 0.42, w * 0.7], [-40, w * 0.62]]), M.ragS) + fill(f, M.ragD) + fill(lensD([L * 0.16, -w * 0.5], [L * 0.5, -w * 0.6], 4), mix(M.rag, M.boneL, 0.35), 0.8);
  return [G(all), G(F)];
}
export function hush(o = {}) {
  const [X, Y, K] = V.SIDENEAR.skull, u = o.u ?? 1, up = -520 * (1 - u), f = o.finger ?? 0, S = head({ ...o, dy: (o.dy ?? 0) + up }, X, Y, K, { yaw: 0, pitch: 12, look: [0, 0.75], jaw: 0.22 }), n = S.at.neck, R = rope({ pts: [n, [n[0] + 30, n[1] - 190], [X - 30, -80 + up * 0.5], [X + 40, -420]], w: K * 0.45, t: o.t, spine: 0.1, bare: 1, swing: S.L.swing, wind: S.L.wind, thin: 0.45 }); logs(S, R, o.tilt ?? 0, K);
  let hand = "", tip = null; if (f > 0.001) { const e = f * f * (3 - 2 * f), a = S.at, dy = 760 * (1 - e), q = Math.sin((o.t ?? 0) * 1.2) * 2, w = 62; tip = [a.lip[0] - 2 + 40 * (1 - e), a.nose[1] + 20 + dy + q];
    const P = (x, y) => [tip[0] + (x * 0.96 - y * 0.27) * w, tip[1] + (y * 0.96 + x * 0.27) * w], L = (l) => l.map((c) => P(...c)), cl = (i) => L([[0.45, 4.85 + 0.84 * i], [1.35, 4.62 + 0.86 * i], [2.35 - 0.14 * i, 4.72 + 0.88 * i], [2.5 - 0.14 * i, 5.2 + 0.86 * i], [1.75, 5.4 + 0.84 * i]]), W = P(-0.35, 8.9);
    hand = arm({ pts: [[W[0] - 190, W[1] + 800], [W[0] - 240, W[1] + 420], [W[0] - 110, W[1] + 200], W], hand: claws({ wrist: W, fingers: [cl(2), cl(1), cl(0), L([[0.0, 5.2], [0.16, 3.2], [0.1, 1.55], [0, 0]])], ws: [0.98, 1.06, 1.1, 1.02], over: [0, 1, 2], tendons: [3], palm: L([[-0.55, 4.5], [0.35, 4.25], [1.2, 4.35], [1.75, 5.2], [1.75, 6.6], [1.35, 7.6], [0.6, 8.5], [0.5, 9.2], [-1.2, 9.2], [-1.35, 8.2], [-1.6, 6.9], [-1.35, 5.5]]), thumb: L([[-0.95, 7.7], [-0.25, 6.75], [0.55, 6.0], [1.5, 5.75]]), w, rim: 1, halfW: w * 0.86, edge: L([[0.55, 8.9], [0.8, 8.35], [1.5, 7.6]]) }), w, fw: 210, t: o.t, rim: 1, furTo: 0.7, owner: "kokkuri.hush", pose: "point" }).svg; }
  return { back: R.svg + S.back, front: S.jaw + S.front + hand, at: { ...S.at, tip }, rope: R };
}
export function cheek(o = {}) {
  const S = head({ dark: 0.35, fine: 0.3, res: 150, ...o }, 1190, 800, 640, { yaw: -138, pitch: 4, look: [0, 0], jaw: 0.16, roll: 0 }); return { back: "", front: `<g>${S.back}${S.jaw}${S.front}</g>`, at: S.at };
}
export function onCoin(o = {}) { // its finger on the coin, lower left (27)
  const [cx, cy] = V.SKULL.coinAt, p = o.press ?? 1, t = o.t ?? 0, d = -190 * (1 - p), w = 60, tip = [cx + 4, cy - 6 + d], q = Math.sin(t * 0.8) * 0.06, L = (l) => l.map(([x, y]) => [tip[0] + x * w, tip[1] + y * w]), W = L([[-2.7, -7.7]])[0];
  return arm({ pts: [[W[0] - 420, W[1] - 640], [W[0] - 200, W[1] - 440], [W[0] - 50, W[1] - 225], W], hand: claws({ wrist: W, fingers: [L([[-3.2, -4.9], [-3.5, -3.8], [-3.75, -3.0 + q], [-3.6, -2.4 + q]]), L([[-2.45, -4.4], [-2.55, -2.95], [-2.65, -1.95 - q], [-2.3, -1.25 - q]]), L([[-1.6, -4.1], [-1.3, -2.55], [-1.35, -1.45 + q], [-1.05, -0.75 + q]]), L([[-0.75, -4.2], [0.2, -2.95], [0.3, -1.4], [0, 0]])], palm: L([[-3.6, -7.9], [-1.8, -7.9], [-1.4, -6.8], [-0.45, -5.4], [-0.1, -4.4], [-0.7, -3.8], [-1.7, -3.6], [-2.6, -3.9], [-3.4, -4.4], [-3.95, -5.4], [-3.8, -6.6]]), thumb: L([[-1.3, -6.3], [-0.1, -5.5], [0.8, -4.5], [1.0, -3.6]]), w, rim: 1, halfW: w * 0.88, edge: L([[-1.75, -7.6], [-1.45, -6.9]]) }), w, fw: 200, t, rim: 1, furTo: 0.72, owner: "kokkuri.coin", pose: "point", touch: { id: "coin", at: tip } }); }
export function speak(o = {}) {
  const [X, Y, K] = V.SKULL.skull, tu = o.turn ?? 1, e = tu * tu * (3 - 2 * tu), yaw = lerp(-78, 6, e), S = head({ ...o, yaw, pitch: lerp(2, 11, e), look: o.look ?? [0, lerp(0.7, 0.05, e)], jaw: o.jaw ?? 0.1 }, X + lerp(150, 0, e), Y - 20, K, { roll: lerp(3, -3, e) }), n = S.at.neck, R = rope({ pts: [n, [n[0] - 120, n[1] - 230], [n[0] - 230, n[1] - 520], [n[0] - 160, -560]], w: K * 0.5, t: o.t, spine: 0.2, bare: 0.7, swing: 0, thin: 1.2 }), A = onCoin(o); logs(S, R, o.tilt ?? 0, K);
  return { back: R.svg + S.back, front: S.jaw + S.front + (e > 0.3 ? [0, 0.5].map((q) => breathOf([S.at.mouth[0] + (q ? 60 : -70), S.at.chin[1] - 60], q ? 35 : 150, ((o.t ?? 0) * 0.42 + q) % 1, K * 0.42 * e)).join("") : "") + A.svg, arm: A.svg, at: { ...S.at, tip: A.at.tips[0] }, rope: R };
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
