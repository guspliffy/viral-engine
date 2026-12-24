// White foam, red foam: THE SCENES of shots 10, 11, 22-25a, 30-34 (composer SC): the call three times, the twelve at dawn, the run, the red wave, the last picture. 24 Dec 2026.
// draw(shot, t, x): t = BOARD seconds, x = the kit of storyboards/series/legend/egle/board.mjs. One function per framing (callPic, handPic, walkPic, runPic, lastPic) takes a plain state and returns the picture in the set's layer order; draw() only types the motion.
// The three counted calls run on board time (cues.w0.a / b / c), so nothing jumps at a cut inside a call. ORDER of a CALL: S.back, far snake, S.mid, boys, the leaping snake, caller + girl, S.front, S.light, drops.
import * as EG from "./legend-eg-look.mjs";
import * as EP from "./legend-eg-plan.mjs";
import * as SH from "./legend-eg-shore.mjs";
import * as F from "./legend-eg-foam.mjs";
import * as K from "./folklore/cast/eg-snake.mjs";
import { EMV, draw as drawP, aimCam, headPx, spot, resetBase, moods, kf, soft } from "./folklore/cast/eg-moves.mjs";
import { makeEgle } from "./folklore/base/people/eg-egle.mjs";
import { makeKid } from "./folklore/base/people/eg-kids.mjs";
import { makeEldest, makeYoung, makeHeavy, makeBrother } from "./folklore/base/people/eg-brothers.mjs";
import { flatHand, held } from "./folklore/cast/eg-hands.mjs";
import { slim } from "./legend-eg-slim.mjs";
import { scythe } from "./folklore/cast/eg-scythe.mjs";
import { solved } from "./folklore/base/figure.mjs";
const { M, E, lerp, clamp, hash } = EG, V = EP.VIEWS, r1 = (v) => Math.round(v * 10) / 10, G = (tr, s) => (s ? `<g transform="${tr}">${s}</g>` : ""), once = (f) => { let v; return () => (v ??= f()); };
const seg = (t, a, b) => soft(a, b, t);                                    // eased 0..1 between two times
const cut = (t, a, b) => clamp((t - a) / (b - a));                          // linear 0..1
// whole pixels for a drawing that is shown at 0.7 of its size (only paths of absolute points: nothing adds up)
const whole = (svg) => svg.replace(/ d="([^"]*)"/g, (a, d) => (/[a-y]/.test(d) ? a : ` d="${d.replace(/-?\d+\.\d+/g, (v) => Math.round(+v))}"`));
export const weight = { kb: 0 };

// ---------------------------------------------------------------- the people, once
const EGLE = once(() => makeEgle()), GIRL = once(() => makeKid(3)), BOYS = once(() => [0, 1, 2].map((i) => makeKid(i))), ELDEST = once(() => makeEldest());
const MEN = once(() => [makeEldest(), makeYoung({ hat: true }), makeHeavy({ hat: true }), ...[3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => makeBrother(i, { far: true }))]);
// a camera that puts the FEET of a one-person move on x, y
const footCam = (m, x, y, k, yaw, tilt = 0.1) => { const c = aimCam(m, 0, { x: 0, y: 0, k, yaw }, { tilt, fixed: true }), p = spot(c, m.at(0).people[0].pos ?? [0, 0, 0]); return aimCam(m, 0, { x: x - p[0], y: y - p[1], k, yaw }, { tilt, fixed: true }); };
const drops = (list) => { let d = ""; for (const [x, y, r] of list) d += `M${r1(x - r)} ${r1(y)}a${r1(r)} ${r1(r * 1.1)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r * 1.1)} 0 1 0 ${r1(-2 * r)} 0`; return d ? `<path d="${d}" fill="${M.foamL}" stroke="${EG.mix(E.ink, M.sea, 0.45)}" stroke-width="2.6"/>` : ""; };

// ================================================================ PICTURE A: THE CALL
const CTILT = 0.12, CP = V.CALL.pose ?? {};
// WHO DOES WHAT in each of the three calls, on board time: hair and cloth lag behind the body (counted from the start of the move), so everything that moves a body is a pure function of the time, never of the frame before.
// X = the kit's cues and lines, the same for every frame. p0 = where the move's own clock starts.
const LIVE = {};                                                            // the state of the frame for faces (never for bodies)
let X = null; const BASE = 1.5, st0 = (n) => X.T[n];
const three = (t, a) => Math.max(...[0, 0.25, 0.5].map((d, i) => Math.max(0, Math.sin(Math.PI * clamp((t - a - d) / 0.23))) * [0.75, 0.6, 0.95][i]));
const nameAt = () => st0("10") + Math.min(1.0, (X.cues.w0.a - st0("10")) * 0.46), gust = (t) => { const a = nameAt(); return seg(t, a - 0.12, a + 0.14) * (1 - seg(t, a + 0.75, a + 1.35)); };
const breeze = (t, k = 1) => [-(0.1 + 0.05 * Math.sin(t * 1.9)) * k, 0.02 * Math.sin(t * 2.7) * k];
const hold = (t) => (t > X.LINE.L10.voEnd - 0.05 && t < X.cues.leap + 0.5 ? { blink: 0 } : {});      // nobody blinks while he does not come
const SCRIPT = {
  a: { t0: () => st0("10"), wind: (t) => { const g = gust(t), b = breeze(t); return [b[0] - 0.62 * g, b[1] + g * (0.12 + 0.06 * Math.sin(t * 17))]; }, tremble: () => 0,
    face: (t) => { const n = nameAt(), L = X.cues.leap; return { expr: moods(t, [[0, "smile"], [n - 0.2, "calls"], [n + 1.0, "smile"], [X.cues.w0.a + 2.2, "waits"], [L + 0.12, "afraid"], [L + 0.45, "laughs"]], 0.28), ...hold(t), talk: three(t, n), look: [0.45 - 0.5 * seg(t, L + 0.2, L + 0.4), -0.1] }; },
    head: (t) => { const n = nameAt(), L = X.cues.leap; return { nod: -7 * seg(t, n - 0.3, n) + 5 * seg(t, n + 0.9, n + 1.4) - 9 * seg(t, L + 0.1, L + 0.4), yaw: 0 }; },
    faceB: (t) => ({ expr: moods(t, [[0, "smile"], [X.LINE.L10.voEnd + 0.12, "stopSmile"], [X.cues.leap + 0.3, "joy"]], 0.25), ...hold(t), look: [0.5, 0] }), headB: (t) => ({ nod: -5 * seg(t, X.cues.leap + 0.1, X.cues.leap + 0.45), yaw: 4 * Math.sin(t * 0.9) }),
    boy: (t, i) => { const L = X.cues.leap, f = (id) => { const at = X.LINE[id].at - 0.12 + 0.05 * i; return 0.45 * seg(t, at - 0.06, at + 0.28) * (id === "L10" ? 1 - soft(X.LINE.L10.voEnd - 0.06, X.cues.leap - 0.1, t) : 1 - cut(t, at + 0.6, at + 1.35)); }, up = Math.max(f("L09"), f("L10") * (t < X.LINE.L10.voEnd + 1.2 ? 1 : 0)); return { jump: t > L + 0.14 ? t - L - 0.14 - 0.07 * i : 0, cheer: t > L ? 0 : up, face: { expr: moods(t, [[0, "smile"], [X.LINE.L09.at - 0.1, "shout"], [X.LINE.L09.voEnd + 0.4, "smile"], [X.LINE.L10.at - 0.12, "shout"], [X.LINE.L10.voEnd + 0.15, "stopSmile"], [L + 0.3, "joy"]], 0.2), ...hold(t), talk: Math.max(X.talk("L09", t), X.talk("L10", t)), look: [0.4, 0] }, head: { yaw: 6 * Math.sin(t * 0.8 + i), nod: 0 } }; } },
  b: { t0: () => st0("23"), wind: (t) => breeze(t, 0.5), face: (t) => ({ expr: "gentle", talk: Math.max(X.talk("L21", t), X.talk("L22", t)), look: [0.5, -0.05] }), head: (t) => ({ nod: -3 * seg(t, X.cues.w0.b - 0.3, X.cues.w0.b + 0.5) - 4 * seg(t, X.cues.hill, X.cues.hill + 0.6) }) },
  c: { t0: () => st0("31"), from: BASE - 0.4, wind: (t) => breeze(t, 1.6), cloth: () => 0.7, tremble: () => 1,
    face: (t) => { const w = X.cues.w0.c; return { expr: moods(t, [[0, "callsBroken"], [w + 0.15, "hope"], [w + 0.8, "relief"], [w + 2.0, "waits"], [X.cues.red - 0.2, "relief"], [X.cues.red + 0.25, "afraid"], [X.cues.wide + 0.55, "sees"]], 0.35), talk: X.talk("L29", t), look: [0.45, -0.05 + 0.5 * seg(t, w + 0.5, w + 0.8) * (1 - seg(t, w + 1.7, w + 2)) + 0.6 * seg(t, X.cues.red, X.cues.red + 0.3)] }; },
    head: (t) => { const w = X.cues.w0.c; return { nod: -8 * (1 - seg(t, w - 0.1, w + 0.5)) + 10 * seg(t, w + 0.5, w + 1.0) * (1 - seg(t, w + 1.75, w + 2.2)) + 9 * seg(t, X.cues.red, X.cues.red + 0.5) }; },
    faceB: (t) => { const w = X.cues.w0.c; return { expr: moods(t, [[0, "afraid"], [w + 0.9, "guilty"], [w + 2.05, "afraid"]], 0.3), look: [0.4 - 0.2 * seg(t, w + 0.9, w + 1.2), 0] }; }, headB: (t) => ({ nod: 8 * seg(t, X.cues.w0.c + 0.9, X.cues.w0.c + 1.3) * (1 - seg(t, X.cues.w0.c + 2.0, X.cues.w0.c + 2.4)) }),
    boy: (t, i) => ({ face: { expr: i === 0 ? "guilty" : "afraid", talk: i === 2 ? X.talk("L30", t) : 0, look: [0.4, 0] }, head: { yaw: 3 * Math.sin(t * 0.8 + i), nod: i === 0 ? 9 : 0 } }) },
};
const CALLS = {}, onBoard = (key, f, d) => { const S = SCRIPT[key], p0 = S.t0() - BASE; return f ? (t) => f(t + p0) : d; };
function callOf(key, man) {                                                  // the move of one call and its camera; made once
  if (CALLS[key]) return CALLS[key]; const S = SCRIPT[key], b = (n, d) => onBoard(key, S[n], d), rim = () => SH.rimFrom("CALL"), z = { t0: S.t0(), rim, yaw: 0, face: b("face"), head: b("head", {}), wind: b("wind") };
  const m = man ? EMV.call({ a: ELDEST(), ...z }) : EMV.call({ a: EGLE(), b: GIRL(), ...z, faceB: b("faceB"), headB: b("headB", {}), wet: 0, cloth: b("cloth", 0), tremble: b("tremble", 0), sit: CP.sit, hand: CP.hand, girlAt: CP.girlAt, girlYaw: CP.girlYaw, from: S.from });
  // the camera is taken from the pose alone, without the script: the same place in every call
  const c = man ? EMV.call({ a: ELDEST(), yaw: 0 }) : EMV.call({ a: EGLE(), b: GIRL(), yaw: 0, sit: CP.sit, hand: CP.hand }), cam = aimCam(c, 1, V.CALL.heads[man ? "eldest" : "egle"], { tilt: CTILT });
  const boysAt = (L) => L.map(([x, y], i) => footCam(EMV.standKid({ a: BOYS()[i], yaw: 0 }), x, y, hhAt(y) * BOYS()[i].headSize, BOYAT[i][2]));
  const boys = S.boy ? BOYS().map((a, i) => { const w = { a, yaw: 0, rim, wind: b("wind"), face: (t) => S.boy(LIVE.t, i).face, head: (t) => S.boy(LIVE.t, i).head }; return { stand: EMV.standKid(w), jump: EMV.jump({ ...w, t0: 0, high: 0.55 }), cheer: EMV.jump({ ...w, t0: 0, T: 1.35, high: 0.55 }), cam: null }; }) : null, sets = { call: boysAt(BOYAT), leap: boysAt([[338, 1292], [36, 1290], [236, 1250]]) };
  return (CALLS[key] = { m, cam, boys, sets, S, p0: S.t0() - BASE });
}
// the three boys behind, at the edge of the water: foot points on the sand, sizes from the ground (1.13 m eye height, hh = .27 m)
const BOYAT = V.CALL.boys.map(([x, y], i) => [x, y, [60, 50, 54][i]]);
const BOD = { E: [[V.CALL.hand.x, 78, V.CALL.hand.y], [345, 215, 1500]], M: [[V.CALL.hand.x, 84, V.CALL.hand.y], [360, 215, 1500]] };   // what stands in the water: the hand, the knees
const hhAt = (y) => ((y - 690) / 1.13) * 0.262;
function boysArt(C, t, set = "call") { LIVE.t = t; return [1, 0, 2].map((i) => { const b = C.boys[i], q = C.S.boy(t, i), j = q.jump ?? 0, c = q.cheer ?? 0; return drawP(j > 0 ? b.jump.at(j) : c > 0 ? b.cheer.at(c) : b.stand.at(t - C.p0 + i * 0.7)  , C.sets[set][i], { tol: set === "leap" ? 1.7 : 0.8 }).svg; }).join(""); }
// a light that runs along the blade: u 0..1
const glint = (p, k, an, u) => { const a = an * Math.PI / 180, R = (x, y) => [p[0] + k * (x * Math.cos(a) - y * Math.sin(a)), p[1] + k * (x * Math.sin(a) + y * Math.cos(a))], B = [[0.1, -0.86], [0.8, -0.98], [1.5, -0.78], [2.1, -0.4], [2.5, 0.05]], i = clamp(u, 0, 0.999) * 4, j = Math.floor(i), q = B[j].map((v, n) => lerp(v, B[j + 1][n], i - j)), c = R(...q), r = k * 0.5 * Math.sin(Math.PI * clamp(u)); return r < 2 ? "" : `<path d="M${r1(c[0])} ${r1(c[1] - r)}Q${r1(c[0])} ${r1(c[1])} ${r1(c[0] + r)} ${r1(c[1])}Q${r1(c[0])} ${r1(c[1])} ${r1(c[0])} ${r1(c[1] + r)}Q${r1(c[0])} ${r1(c[1])} ${r1(c[0] - r)} ${r1(c[1])}Q${r1(c[0])} ${r1(c[1])} ${r1(c[0])} ${r1(c[1] - r)}Z" fill="${E.white}"/>`; };
// the hand lies in thin water, also between the waves: two rings that open round it
const handRings = (t, x, y) => { let d = ""; for (let i = 0; i < 3; i++) { const u = (t * 0.55 + i / 3) % 1, R = 70 + 95 * u, h = R * 0.27; d += `<path d="M${r1(x - R)} ${r1(y)}A${r1(R)} ${r1(h)} 0 0 0 ${r1(x + R)} ${r1(y)}" fill="none" stroke="${M.foamL}" stroke-width="${r1(4.5 * (1 - u) + 1)}" opacity="${r1(0.8 * Math.sin(Math.PI * Math.min(1, u * 1.15)))}"/>`; } return d; };
// the gust that takes the name away: sand and spray fly across, and one gull is thrown round
function gustArt(t, g, a) {
  if (g < 0.02) return ""; let d = "", w = ""; for (let i = 0; i < 46; i++) { const q = i * 7.1, v = 1500 + 900 * hash(q), X = 1250 - (((t - a) * v + 1500 * hash(q + 1)) % 1500), y = 620 + 1080 * hash(q + 2) ** 0.8, y1 = y + 26 * Math.sin(X / 130 + i), l = (90 + 190 * hash(q + 3)) * g, h = (2.2 + 4.2 * hash(q + 4)) * g; if (Math.abs(y1 - 1006) < 95 && X > 420 && X < 690) continue; const p = `M${r1(X)} ${r1(y1)}q${r1(l * 0.5)} ${r1(-h * 2)} ${r1(l)} ${r1(-h)}q${r1(-l * 0.5)} ${r1(h * 2.4)} ${r1(-l)} ${r1(h)}Z`; if (y > 1240) w += p; else d += p; }
  const gr = Array.from({ length: 34 }, (_, i) => { const q = i * 3.7 + 90, v = 1300 + 1100 * hash(q), X = 1200 - (((t - a) * v + 1400 * hash(q + 1)) % 1400); return [X, 700 + 960 * hash(q + 2), (2.5 + 5 * hash(q + 3)) * g]; }).filter(([x, y]) => !(x > 420 && x < 690 && Math.abs(y - 1006) < 110));
  return `<path d="${w}" fill="${M.duneL}" stroke="${M.sandD}" stroke-width="1.5" opacity=".95"/><path d="${d}" fill="${M.foamL}" opacity=".9"/>` + drops(gr);
}
const gullArt = (t, a) => { const u = seg(t, a - 0.15, a + 0.95), x = 930 - 560 * Math.sin(u * 2.2) * (u < 1 ? 1 : 1) - 60 * u, y = 560 - 170 * u + 60 * Math.sin(u * Math.PI * 2), r = -34 * Math.sin(Math.PI * u) - 10 * u, k = 62 - 14 * u; return G(`translate(${r1(x + 14 * Math.sin(t * 1.3))} ${r1(y + 8 * Math.sin(t * 2.1))}) rotate(${r1(r)})`, SH.gull(0, 0, k, t * (1 + 0.6 * u), 5)); };
// o: key "a" | "b" | "c", foam, rings, hill, spray (the set's), far = the snake far out, leapBack = the snake that shoots up, over = drops, wind-blown sand, fall [dx, dy], blade {...}
export function callPic(t, o = {}) {
  const man = o.key === "b", C = callOf(o.key, man), { m, cam } = C, f = m.at(t - C.p0), g = drawP(f, cam, o.boys === "leap" ? { tol: 1.1 } : {}), S = SH.shore("CALL", t, { foam: o.foam, hill: o.hill, crown: o.rings, spray: o.spray });
  // his left hand behind his back holds the scythe close under the blade; the blade comes up behind him
  let who = g.svg; if (man) { const p = spot(cam, f.at.back), an = o.blade ?? -30, up = [Math.sin(an * Math.PI / 180), -Math.cos(an * Math.PI / 180)], k = cam.k, LN = 2.85, d = Math.abs(scythe({ x: 0, y: 0, k: 100, ang: 0, side: 1, len: LN }).at.hook[1]) / 100 - 0.8; who = scythe({ x: p[0] - up[0] * d * k + (o.bladeIn ?? 0), y: p[1] - up[1] * d * k, k, ang: an, side: 1, len: LN, t, i: 0, rim: SH.rimFrom("CALL") }).svg + (o.glint ? glint(p, k, an, o.glint) : "") + who; }
  if (o.fall) who = G(`translate(${r1(o.fall[0])} ${r1(o.fall[1])})`, who);
  callPic.last = { hand: spot(cam, f.at.water).map(Math.round), back: f.at.back && spot(cam, f.at.back), held: f.at.held && spot(cam, f.at.held).map(Math.round), heads: f.people.map((p) => Object.values(headPx(p, cam)).map(Math.round)) };
  return S.back + (o.far ?? "") + S.mid + (o.leapBack ?? "") + (C.boys ? (o.boys === "leap" ? whole(boysArt(C, t, o.boys)) : boysArt(C, t, o.boys)) : "") + who + (f.at.water && !(o.foam?.wet > 0.3) ? handRings(t, callPic.last.hand[0] + 8, callPic.last.hand[1] + 12) : "") + S.front + (o.over ?? "") + S.light;
}

const opt = (key, d) => () => LIVE[key] ?? d, faceOf = (k) => () => LIVE[k] ?? {}, still = (f) => { const o = { ...LIVE }; for (const k in LIVE) delete LIVE[k]; const v = f(); Object.assign(LIVE, o); return v; };
// ================================================================ THE HAND from above
export function handPic(t, o = {}) {
  const c = o.foam, h = o.h, S = SH.shore("HAND", t, { foam: c });
  return S.back + h.under + (o.seed ?? "") + S.mid + h.svg + S.front + S.light;
}

// ================================================================ THE TWELVE AT DAWN
const walkM = once(() => MEN().map((a, i) => EMV.walkScythe({ a, yaw: 0, i, T: 1.1, far: i > 3, stride: 1.0, covered: false, face: (t) => ({ expr: i === 1 ? "eyesDown" : "still", ...(LIVE.men?.[i] ?? {}) }), rim: () => LIVE.rim, wind: opt("wind", null) })));
const WROW = [[250, 1000, 150], [1420, 950, 88]], WV = 2.6;                   // the first and the last man: x, head y, px per hh; WV = hh a second
export function walkPic(t, o = {}) {
  for (const k in LIVE) delete LIVE[k]; const N = 12, ts = o.steps, [A, Z] = WROW, path = [[A[0] + o.dx, A[1], A[2]], [Z[0] + o.dx * Z[2] / A[2], Z[1], Z[2]]], S = SH.shore("WALK", t, { steps: ts, walk: { path, v: WV } }), at = [];
  for (let i = 0; i < N; i++) { const k = 1 / lerp(1 / A[2], 1 / Z[2], i / (N - 1)), x = lerp((path[0][0] - 540) / A[2], (path[1][0] - 540) / Z[2], i / (N - 1)) * k + 540; at.push({ i, k, x, y: 860 + k * 7.85 }); }
  // the first six are drawn, the ones the mist eats are the same men again, smaller
  const art = {}, one = (i, k) => drawP(walkM()[i].at(ts), footCam(walkM()[i], 0, 0, k * MEN()[i].headSize, -72, 0.06), { tol: i > 2 ? 0.8 : 0.4 }).svg; let men = "", defs = "";
  for (const m of at.slice().reverse()) { if (m.x < -300 || m.x > 1380) continue; const src = m.i < 7 ? m.i : 3 + (m.i - 3) % 4; if (!art[src]) { art[src] = { id: EG.uid("wm"), k: at[src].k }; defs += `<g id="${art[src].id}">${one(src, at[src].k)}</g>`; } const a = art[src]; men += `<use href="#${a.id}" transform="translate(${r1(m.x)} ${r1(m.y)}) scale(${r1(m.k / a.k * 1000) / 1000})"/>` + (m.i > 2 ? veil(t, m) : ""); }
  return S.back + S.mid + `<defs>${defs}</defs>` + men + S.front + S.light;
}
// a thin sheet of mist between two men: the further back, the more of them is gone
const veil = (t, m) => `<path d="M${r1(m.x - 230)} ${r1(m.y - m.k * 8.6)}Q${r1(m.x - 300 + 10 * Math.sin(t + m.i))} ${r1(m.y - m.k * 4)} ${r1(m.x - 210)} ${r1(m.y + 30)}H1400V${r1(m.y - m.k * 8.6)}Z" fill="${M.sky2}" opacity="${r1(100 * (0.07 + 0.012 * m.i)) / 100}"/>`;

// ================================================================ THE RUN
const runE = once(() => EMV.runDown({ a: EGLE(), b: GIRL(), real: true, yaw: 0, lean: 21, leanB: 24, pump: 1.7, trail: -1.35, face: faceOf("face"), faceB: faceOf("faceB"), wind: opt("wind", null), rim: () => LIVE.rim, tremble: 1 })), runB = once(() => BOYS().map((a, i) => EMV.runDown({ a, real: true, yaw: 0, lean: 20, pump: 1.7, T: 0.56 + 0.03 * i, face: () => ({ expr: "afraid", ...(LIVE.boys?.[i] ?? {}) }), wind: opt("wind", null), rim: () => LIVE.rim })));
const CREST = [[-60, 1090], [90, 1062], [250, 1096], [430, 1150], [620, 1172], [800, 1140], [960, 1092], [1140, 1078]], crestY = (x) => { let i = 0; while (i < CREST.length - 2 && CREST[i + 1][0] < x) i++; const [a, b] = [CREST[i], CREST[i + 1]]; return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]))); };
const slopeK = (y) => 104 + (y - 1160) * 0.132;                              // px per hh of somebody whose feet stand at y on our side of the dune
// w = way: < 0 behind the crest (it hides the feet), then down toward us
const onDune = (w, x) => { const c = crestY(1080 - x) + 14; return w < 0 ? { x, y: c - w * 420, k: slopeK(c) * (1 + 0.2 * w), hide: true } : { x, y: c + w * 730, k: slopeK(c + w * 730) }; };
const puffs = (s, T, x, y, k) => { let d = ""; for (let j = 0; j < 3; j++) { const n = Math.floor(s / (T / 2)) - j, e = s - n * T / 2; if (e > 0.5) continue; for (let i = 0; i < 9; i++) { const q = n * 13 + i * 3.7, a = -Math.PI * (0.1 + 0.8 * hash(q)), v = k * (0.7 + 1.5 * hash(q + 1)), r = k * (0.02 + 0.035 * hash(q + 2)) * (1 - e * 1.6), X = x + (n % 2 ? 0.2 : -0.2) * k + Math.cos(a) * v * e, Y = y - 6 + Math.sin(a) * v * e * 1.4 + k * 5 * e * e; if (r > 0.6) d += `M${r1(X - r)} ${r1(Y)}a${r1(r)} ${r1(r * 0.8)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r * 0.8)} 0 1 0 ${r1(-2 * r)} 0`; } } return d ? `<path d="${d}" fill="${M.duneL}" stroke="${M.duneD}" stroke-width="2"/>` : ""; };
// the skirts fly: the hem trails and billows with every step
const fly = (f, s) => { f.people.forEach((st, i) => { const w = st.swing?.skirt; if (!w) return; const p = Math.abs(Math.sin(Math.PI * s / (i ? 0.23 : 0.33) + i)); st.swing = { ...st.swing, skirt: { ...w, o: [w.o[0] * 1.6, w.o[1] + 0.1 * p, w.o[2] * 1.6 - 0.32 - 0.14 * p], fl: Math.max(w.fl ?? 0, 0.25 + 0.35 * p), tw: (w.tw ?? 0) + 5 * Math.sin(Math.PI * s / 0.33) } }; }); return f; };
// the shadow stays on the sand while the feet leave it
const shade = (x, y, k) => `<ellipse cx="${r1(x)}" cy="${r1(y + 0.02 * k)}" rx="${r1(0.95 * k)}" ry="${r1(0.15 * k)}" fill="${M.duneD}" opacity=".7"/>`;
export function runPic(t, o = {}) {
  for (const k in LIVE) delete LIVE[k]; Object.assign(LIVE, { rim: SH.rimFrom("RUN"), ...o });
  const S = SH.shore("RUN", t), id = EG.uid("cr"), clip = `<clipPath id="${id}"><path d="M-200 -200H1300V1078L${CREST.slice().reverse().map((p) => `${p[0]} ${p[1] - 3}`).join("L")}L-200 1090Z"/></clipPath>`; let hid = "", boys = "";
  for (const i of [2, 1, 0]) { const b = o.boyAt(i), a = drawP(runB()[i].at(o.s + i * 0.23), footCam(runB()[i], b.x, b.y, b.k * BOYS()[i].headSize, b.yaw ?? -34, 0.08), { tol: 0.7 }).svg; if (b.hide) hid += a; else boys += puffs(o.s + i * 0.23, 0.56 + 0.03 * i, b.x, b.y, b.k) + a; }
  const e = o.egleAt, g = drawP(fly(runE().at(o.s), o.s), footCam(runE(), e.x, e.y, e.k, o.yaw ?? -36, 0.08));
  // the people are mirrored: they run to the right, the child pulled along behind, as they kneel in the call
  const flip = (svg) => (svg ? G("translate(1080 0) scale(-1 1)", svg) : "");
  return S.back + S.mid + clip + (hid ? `<g clip-path="url(#${id})">${flip(hid)}</g>` : "") + flip(boys + shade(e.x, e.y, e.k) + shade(e.x + 1.62 * e.k, e.y + 0.1 * e.k, e.k * 0.6) + puffs(o.s, 0.66, e.x, e.y, e.k) + g.svg + puffs(o.s + 0.17, 0.46, e.x + 1.5 * e.k, e.y, e.k * 0.7)) + S.front + S.light;
}

// ================================================================ THE LAST PICTURE
const LAST0 = () => X.T["34a"] - 1.5, onLast = (f) => (s) => f(s + LAST0(), X.LINE.L31.at, X.word("L31", 2), X.T["34b"] + Math.min(0, 0.45 * (X.cues.black - X.T["34b"]) - 0.86));
const hump = (t, a) => Math.sin(Math.PI * clamp((t - a) / 0.2));   // one blink
const LAST = {
  face: (t, a, g) => ({ expr: moods(t, [[0, "sees"], [a - 0.02, "listens"], [g, "seesHand"]], 0.3), look: kf(t, [[a - 0.05, [-0.35, 0.7]], [a + 0.1, [0.05, -0.7]], [g - 0.02, [0.05, -0.6]], [g + 0.13, [0.9, 0.7]], [g + 0.6, [0.95, 1]]]), ...(t > g + 0.2 ? { blink: Math.max(0.3 * seg(t, g + 0.2, g + 0.5), hump(t, g + 1.35)) } : {}) }),
  head: (t, a, g) => { const up = seg(t, a + 0.06, a + 0.42), dn = seg(t, g + 0.12, g + 0.75); return { nod: 13 - 40 * up + 58 * dn + 0.8 * Math.sin(t * 1.7), yaw: -8 + 8 * up + 20 * dn, tilt: 3 - 3 * up + 5 * dn }; },
  faceB: (t, a, g, b) => ({ expr: "straight", look: kf(t, [[b + 0.86, [0, 0]], [b + 0.98, [-0.85, 0.1]], [b + 1.5, [-0.6, 0.1]]]), ...(t > g && t < b + 1.1 ? { blink: 0 } : {}) }), headB: (t, a, g, b) => ({ yaw: -34 * seg(t, b + 0.98, b + 1.45), nod: 1.2 * Math.sin(t * 1.3) + 4 * seg(t, b + 0.98, b + 1.45), tilt: -3 * seg(t, b + 1.0, b + 1.5) }),
};
const LP = V.LAST.pose ?? {}, LBOD = [[262, 140, 1694], [452, 205, 1545], [790, 92, 1606]];   // what stands in the red: her hand, her skirt, the girl's feet
const LAST_ = Object.fromEntries(Object.entries(LAST).map(([k, f]) => [k, onLast(f)]));
const lastM = once(() => EMV.call({ a: EGLE(), b: GIRL(), front: true, yaw: 0, ...LAST_, cloth: 1, tremble: 1, rim: () => SH.rimFrom("LAST"), wind: (s) => [-(0.1 + 0.05 * Math.sin(s * 1.9)), 0.03 * Math.sin(s * 2.7)], sit: LP.sit, hand: LP.hand, girlAt: LP.girlAt, girlYaw: LP.girlYaw, hold: LP.hold, holdB: LP.holdB, holdPole: LP.holdPole }));
const camL = once(() => still(() => aimCam(EMV.call({ a: EGLE(), b: GIRL(), front: true, yaw: 0, sit: LP.sit, hand: LP.hand }), 1, V.LAST.heads.egle, { tilt: LP.tilt ?? 0.16, fixed: true })));
export function lastPic(t, o = {}) {
  for (const k in LIVE) delete LIVE[k]; Object.assign(LIVE, { rim: SH.rimFrom("LAST"), ...o });
  const S = SH.shore("LAST", t, { foam: o.foam, bodies: LBOD }), cam = camL(), f = lastM().at(o.s);
  // the two hands: the small one lies in the big one. Both are drawn here and put under the figures' own cuffs (hands.X.art): one cuff per arm; her fingers and her thumb come over it last
  const kh = cam.k * 0.67, HA = 74, hr = (HA * Math.PI) / 180, gw = spot(cam, solved(f.people[1]).J.wristR), two = held({ x: gw[0] + Math.cos(hr) * 0.31 * kh, y: gw[1] + Math.sin(hr) * 0.31 * kh, k: kh, ang: HA, t, tremble: o.tremble ?? 1.8, close: o.close ?? 0.6, sleeve: false });
  Object.assign(f.people[0].hands.L, { art: two.big }); Object.assign(f.people[1].hands.R, { art: two.small }); const g = drawP(f, cam); lastPic.want = [two.at.wristB, spot(cam, solved(f.people[0]).J.wristL)].map((p) => p.map(Math.round));
  lastPic.last = { hand: spot(cam, f.at.water), held: f.at.held && spot(cam, f.at.held), heads: f.people.map((p) => headPx(p, cam)) };
  // her right hand from close: open and flat, palm down in the foam, seen from low in front (so it is squashed); it lies over the wrist of the figure
  const w = spot(cam, solved(f.people[0]).J.wristR), sq = 0.6, h = flatHand({ x: w[0] + 6, y: w[1] / sq + 100, k: cam.k * 1.12, ang: 97, who: "egle", t, sleeve: false, sash: false, wet: 0.6, press: 0.6 }), flat = G(`scale(1 ${sq})`, h.under + h.svg);
  { const J = solved(f.people[0]).J, Q2 = solved(f.people[1]).J, P2 = (p) => spot(cam, p).map(Math.round); lastPic.last.j = { shL: P2(J.shoulderL), elL: P2(J.elbowL), wrL: P2(J.wristL), gSh: P2(Q2.shoulderR), gEl: P2(Q2.elbowR), gWr: P2(Q2.wristR), wrR: P2(J.wristR), ball: P2(Q2.ballR), knee: P2(J.kneeL) }; } return S.back + S.mid + g.svg + two.over + flat + S.front + S.light;
}

// ================================================================ THE SHOTS
const Q = {};
const callA = (t, x) => F.call("CALL", t, { w0: x.cues.w0.a, bodies: BOD.E }), callB = (v, t, x) => F.call(v, t, { w0: x.cues.w0.b, ...(v === "CALL" ? { bodies: BOD.M } : {}) }), callC = (v, t, x, o = {}) => F.call(v, t, { w0: x.cues.w0.c, stay: 99, red: F.redAt(t, x.cues.red), ...(v === "CALL" ? { bodies: BOD.E } : {}), ...o });
const drift = (x, t, z0, z1, p = [540, 1100]) => EP.cam(lerp(z0, z1, (t - x.t0) / (x.t1 - x.t0)), p);
// one camera for 10 and 11a: it leans in to her lips and goes back with the first wave
const CAMP = [600, 1080], CAMA = (t) => 1 + 0.15 * seg(t, X.T["10"] + 0.2, nameAt() + 0.35) * (1 - seg(t, X.cues.w0.a, X.cues.w0.a + 0.85)) + 0.02 * seg(t, X.cues.w0.a + 1, X.cues.w0.a + 3);
Q["10"] = (t, x) => {
  const s = t - x.t0, C = V.CALL.crown, u = cut(s, 0.05, 0.95);
  return G(EP.cam(CAMA(t), CAMP), callPic(t, { key: "a", foam: callA(t, x), rings: [C.x, C.y + 14, C.k * 1.5], far: G(`translate(${r1(-0.5 * C.x)} ${r1(-0.5 * (C.y + 14))}) scale(1.5)`, K.crown(t, { u }).svg), over: gullArt(t, nameAt()) + gustArt(t, gust(t), nameAt()) }));
};
Q["11a"] = (t, x) => G(EP.cam(CAMA(t), CAMP), callPic(t, { key: "a", foam: callA(t, x) }));
Q["11b"] = (t, x) => G(EP.cam(1.75, [340, 935], [200, 40]), callPic(t, { key: "a", foam: callA(t, x) }));
Q["11c"] = (t, x) => { const s = t - x.cues.leap, p = K.rise(t, { u: 0.1 + 0.9 * cut(s, 0, 0.8), near: 1 }), z = lerp(0.66, 0.78, clamp(s / 1.6)); return slim(callPic(t, { key: "a", foam: callA(t, x), spray: { t0: x.cues.leap, x: 700, y: 1150, k: 320, near: 0.35, clear: [[545, 1000, 105], [208, 790, 95], [338, 600, 70], [236, 700, 70], [50, 640, 70]] }, boys: "leap", leapBack: s > 0 ? G(`translate(${r1(692 - 600 * z)} ${r1(640 - 846 * z)}) scale(${r1(z * 1000) / 1000})`, whole(p.back + p.water)) : "" })); };
Q["22"] = (t, x) => { const s = t - x.t0; return G(EP.cam(lerp(1.03, 1.09, s / (x.t1 - x.t0)), [300, 1050], [10 * s, 0]), walkPic(t, { steps: s + 1.1, dx: 150 - 150 * s })); };
const BLADE = (t) => -86 + 56 * seg(t, X.T["23"] + 0.28, X.T["23"] + 0.75) - 7 * seg(t, X.cues.hill + 0.35, X.cues.hill + 0.6) + 0.5 * Math.sin(t * 1.7);
Q["23"] = (t, x) => G(drift(x, t, 1, 1.02), callPic(t, { key: "b", foam: callB("CALL", t, x), blade: BLADE(t), bladeIn: -420 * (1 - seg(t, x.t0 + 0.24, x.t0 + 0.62)), glint: cut(t, x.t0 + 0.6, x.t0 + 1.2) }));
Q["24a"] = (t, x) => G(EP.cam(1.02), callPic(t, { key: "b", blade: BLADE(t), foam: callB("CALL", t, x) }));
Q["24b"] = (t, x) => G(drift(x, t, 1.0, 1.05, [560, 1000]), handPic(t, { foam: callB("HAND", t, x), h: flatHand({ ...V.HAND.hand, who: "eldest", t, wet: 1, press: 0.35 + 0.3 * seg(t, x.LINE.L23.at - 0.1, x.LINE.L23.at + 0.3) }) }));
Q["24c"] = (t, x) => G(EP.cam(1.02), callPic(t, { key: "b", blade: BLADE(t), glint: cut(t, x.cues.hill + 0.45, x.cues.hill + 1.0), foam: callB("CALL", t, x), hill: { u: cut(t, x.cues.hill, x.cues.hill + 2.4) } }));
Q["25a"] = (t, x) => {                                                       // straight past him, out to the hill of water that comes at us
  const u = (t - x.t0) / (x.t1 - x.t0), e = u ** 1.7, near = 0.34 + 0.3 * u ** 1.2, z = 1 + 1.25 * u ** 2.2;
  return G(EP.cam(lerp(1.02, 1.95, e), [lerp(540, 790, e), lerp(1100, 1060, e)], [lerp(0, -250, e), lerp(0, -80, e)]), callPic(t, { key: "b", blade: BLADE(t), foam: callB("CALL", t, x), far: G(`translate(${r1(185 * e + 605 * (1 - z))} ${r1(960 * (1 - z))}) scale(${r1(z * 1000) / 1000})`, K.crown(t, { near, rim: { side: 1, col: E.rimIce, a: 0.9 } }).svg) }));
};
Q["30"] = (t, x) => {                                                        // over the crest and down to us; the camera breathes with her steps
  const s = t - x.t0, u = s / (x.t1 - x.t0), st = Math.abs(Math.sin(Math.PI * s / 0.33));
  return G(EP.cam(lerp(1.13, 1.19, u), [540, 1000], [lerp(58, -14, u), lerp(20, -84, u) - 9 * st], 0.35 * Math.sin(Math.PI * s / 0.33)), runPic(t, { s: s + 0.6, wind: [0.85, 0.24], face: { expr: { mix: ["runs", "afraid", 0.65] }, look: [0.1, 0.05], talk: 0.8 + 0.18 * Math.sin(s * 9) }, faceB: { expr: "afraid" }, egleAt: onDune(lerp(0.05, 0.95, u), lerp(640, 420, u)),
    boyAt: (i) => [onDune(lerp(-0.12, 0.5, u), lerp(930, 860, u)), onDune(lerp(-0.42, 0.3, u), lerp(520, 300, u)), onDune(lerp(-0.62, 0.16, u), lerp(760, 660, u))][i] }));
};
Q["31"] = (t, x) => {                                                        // she falls on her knees in the water, the hand after
  const s = t - x.t0, f = 1 - clamp(s / 0.22) ** 2; let sp = []; if (s > 0.18 && s < 1) for (let i = 0; i < 46; i++) { const e = s - 0.18, a = -Math.PI * (0.06 + 0.88 * hash(i * 3.1)), v = 330 + 760 * hash(i * 5.7), X = 330 + 460 * (hash(i * 7.3) - 0.5) + Math.cos(a) * v * e, Y = 1500 + Math.sin(a) * v * e + 1500 * e * e; if (Y < 1530) sp.push([X, Y, 4 + 11 * hash(i * 2.9) ** 2]); }
  return G(drift(x, t, 1.0, 1.02), callPic(t, { key: "c", foam: callC("CALL", t, x), fall: s < 0.22 ? [-40 * f, -92 * f] : null, over: drops(sp) }));
};
Q["32"] = (t, x) => G(drift(x, t, 1.02, 1.1, [560, 1150]), callPic(t, { key: "c", foam: callC("CALL", t, x) }));
Q["33a"] = (t, x) => G(drift(x, t, 1.1, 1.12, [560, 1150]), callPic(t, { key: "c", foam: callC("CALL", t, x) }));
Q["33b"] = (t, x) => {                                                       // one breath of white, then the red starts at ONE gap between her fingers
  const R = x.cues.red, u = clamp((t - R) / 0.8); EG.mood("flat", "red", u); const h = flatHand({ ...V.HAND.hand, who: "egle", t: Math.min(t, R + 0.45), wet: 1, press: 0.45 - 0.25 * seg(t, x.t0 + 0.1, x.t0 + 0.7) + 0.2 * seg(t, R - 0.4, R), curl: 0.85 * seg(t, R + 0.16, R + 0.42) }), p = h.at.gaps[1];
  return G(EP.cam(1 + 0.05 * (t - x.t0) / (x.t1 - x.t0) + 0.05 * seg(t, R - 0.1, R + 0.9), [p[0], p[1] + 60]), handPic(t, { foam: callC("HAND", t, x, { from: [p], red: Math.max(0, (t - R - 0.2) / 0.6) }), h, seed: t > R && t < R + 0.75 ? F.seed(t - R, p[0], p[1], { ang: V.HAND.hand.ang * Math.PI / 180 }) : "" }));
};
Q["33c"] = (t, x) => callPic(t, { key: "c", foam: callC("CALL", t, x) });
const lastFoam = (t, x) => F.wave("LAST", t, { bodies: LBOD, hold: true, red: Math.max(1.6, F.redAt(t, x.cues.red)) });
Q["34a"] = (t, x) => lastPic(t, { s: t - x.T["34a"] + 1.5, foam: lastFoam(t, x) });
Q["34b"] = (t, x) => { const u = (t - x.t0) / (x.cues.black - x.t0); return G(EP.cam(lerp(1.44, 1.56, seg(u, 0, 1)), [612, 850], [-72, 45]), lastPic(t, { s: t - x.T["34a"] + 1.5, foam: lastFoam(t, x) })); };
export const SHOTS = ["10", "11a", "11b", "11c", "22", "23", "24a", "24b", "24c", "25a", "30", "31", "32", "33a", "33b", "33c", "34a", "34b"];
export function draw(shot, t, x) { resetBase(); X = x; const f = Q[shot]; if (!f) throw new Error(`scene c: no shot ${shot}`); const s = f(t, x); weight.kb = Math.round(s.length / 1024); return s; }
