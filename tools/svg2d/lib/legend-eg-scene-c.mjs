// White foam, red foam: THE SCENES of shots 10, 11, 22-25a, 30-34 (composer SC): the call three times, the twelve at dawn, the run, the red wave, the last picture. 24 Dec 2026.
// draw(shot, t, x): t = BOARD seconds, x = the kit of storyboards/series/legend/egle/board.mjs. One function per framing (callPic, handPic, walkPic, runPic, lastPic) takes a plain state and returns the picture in the set's layer order; draw() only types the motion.
// The three counted calls run on board time (cues.w0.a / b / c), so nothing jumps at a cut inside a call. ORDER of a CALL: S.back, far snake, S.mid, boys, the leaping snake, caller + girl, S.front, S.light, drops.
import * as EG from "./legend-eg-look.mjs";
import * as EP from "./legend-eg-plan.mjs";
import * as SH from "./legend-eg-shore.mjs";
import * as F from "./legend-eg-foam.mjs";
import * as K from "./folklore/cast/eg-snake.mjs";
import { EMV, draw as drawP, aimCam, headPx, spot, resetBase, mix2, moods, kf, soft } from "./folklore/cast/eg-moves.mjs";
import { makeEgle } from "./folklore/base/people/eg-egle.mjs";
import { makeKid } from "./folklore/base/people/eg-kids.mjs";
import { makeEldest, makeYoung, makeHeavy, makeBrother } from "./folklore/base/people/eg-brothers.mjs";
import { flatHand, held, tremble } from "./folklore/cast/eg-hands.mjs";
import { scythe } from "./folklore/cast/eg-scythe.mjs";
import { solved } from "./folklore/base/figure.mjs";
const { M, E, lerp, clamp, hash } = EG, V = EP.VIEWS, r1 = (v) => Math.round(v * 10) / 10, G = (tr, s) => (s ? `<g transform="${tr}">${s}</g>` : ""), once = (f) => { let v; return () => (v ??= f()); };
const seg = (t, a, b) => soft(a, b, t);                                    // eased 0..1 between two times
const cut = (t, a, b) => clamp((t - a) / (b - a));                          // linear 0..1
export const weight = { kb: 0 };

// ---------------------------------------------------------------- the people, once
const EGLE = once(() => makeEgle()), GIRL = once(() => makeKid(3)), BOYS = once(() => [0, 1, 2].map((i) => makeKid(i))), ELDEST = once(() => makeEldest());
const MEN = once(() => [makeEldest(), makeYoung({ hat: true }), makeHeavy({ hat: true }), ...[3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => makeBrother(i, { far: true }))]);
// a camera that puts the FEET of a one-person move on x, y
const footCam = (m, x, y, k, yaw, tilt = 0.1) => { const c = aimCam(m, 0, { x: 0, y: 0, k, yaw }, { tilt, fixed: true }), p = spot(c, m.at(0).people[0].pos ?? [0, 0, 0]); return aimCam(m, 0, { x: x - p[0], y: y - p[1], k, yaw }, { tilt, fixed: true }); };
const drops = (list) => { let d = ""; for (const [x, y, r] of list) d += `M${r1(x - r)} ${r1(y)}a${r1(r)} ${r1(r * 1.1)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r * 1.1)} 0 1 0 ${r1(-2 * r)} 0`; return d ? `<path d="${d}" fill="${M.foamL}" stroke="${EG.mix(E.ink, M.sea, 0.45)}" stroke-width="2.6"/>` : ""; };

// ================================================================ PICTURE A: THE CALL
const CTILT = 0.12;
const LIVE = {};                                                            // the state of the frame, read by the moves (they are made once)
const opt = (key, d) => (t) => LIVE[key] ?? d, faceOf = (k) => () => LIVE[k] ?? {};
const callE = once(() => { const m = EMV.call({ a: EGLE(), b: GIRL(), yaw: 0, face: faceOf("face"), faceB: faceOf("faceB"), head: () => LIVE.head ?? {}, headB: () => LIVE.headB ?? {}, wind: opt("wind", null), wet: opt("wet", 0), cloth: () => LIVE.cloth ?? 0, tremble: opt("tremble", 0), rim: () => LIVE.rim, press: opt("press", 0), sit: V.CALL.pose?.sit, hand: V.CALL.pose?.hand, girlAt: V.CALL.pose?.girlAt }); return m; });
const callMan = once(() => EMV.call({ a: ELDEST(), yaw: 0, face: faceOf("face"), head: () => LIVE.head ?? {}, wind: opt("wind", null), rim: () => LIVE.rim, press: opt("press", 0) }));
const still = (f) => { const o = { ...LIVE }; for (const k in LIVE) delete LIVE[k]; const v = f(); Object.assign(LIVE, o); return v; };
const camE = once(() => still(() => aimCam(callE(), 1, V.CALL.heads.egle, { tilt: CTILT }))), camM = once(() => still(() => aimCam(callMan(), 1, V.CALL.heads.eldest, { tilt: CTILT })));
// the three boys behind, at the edge of the water: foot points on the sand, sizes from the ground (1.13 m eye height, hh = .27 m)
const BOYAT = [[338, 1296, 60], [196, 1262, 48], [66, 1312, 62]];
const hhAt = (y) => ((y - 690) / 1.13) * 0.262;
const boyMove = once(() => BOYS().map((a, i) => ({ stand: EMV.standKid({ a, yaw: 0, face: () => LIVE.boys?.[i]?.face ?? {}, head: () => LIVE.boys?.[i]?.head ?? {}, wind: opt("wind", null), rim: () => LIVE.rim }), jump: EMV.jump({ a, yaw: 0, t0: 0, face: () => LIVE.boys?.[i]?.face ?? {}, head: () => LIVE.boys?.[i]?.head ?? {}, wind: opt("wind", null), rim: () => LIVE.rim }) })));
const boyCams = once(() => still(() => BOYAT.map(([x, y, yaw], i) => footCam(boyMove()[i].stand, x, y, hhAt(y) * BOYS()[i].headSize, yaw))));
function boysArt(t) { return [1, 0, 2].map((i) => { const b = LIVE.boys?.[i] ?? {}, m = boyMove()[i], tj = b.jump; return drawP(tj === undefined ? m.stand.at(t + i * 0.7) : m.jump.at(tj), boyCams()[i]).svg; }).join(""); }
export function callPic(t, o = {}) {
  for (const k in LIVE) delete LIVE[k]; Object.assign(LIVE, { rim: SH.rimFrom("CALL"), ...o });
  const S = SH.shore("CALL", t, { foam: o.foam, hill: o.hill, crown: o.rings, spray: o.spray }), man = o.who === "eldest", m = man ? callMan() : callE(), cam = man ? camM() : camE(), f = m.at(t), g = drawP(f, cam);
  let who = g.svg; if (man && o.blade !== false) { const p = spot(cam, f.at.back), a = o.blade ?? {}; who = scythe({ x: p[0], y: p[1], k: cam.k, ang: a.ang ?? -104, side: a.side ?? 1, t, i: 0, len: a.len ?? 5.4, turn: a.turn ?? 0, rim: LIVE.rim }).svg + who; }
  if (o.fall) who = G(`translate(${r1(o.fall[0])} ${r1(o.fall[1])})`, who);
  const boys = o.boys ? boysArt(t) : "";
  callPic.last = { hand: spot(cam, f.at.water), back: f.at.back && spot(cam, f.at.back), held: f.at.held && spot(cam, f.at.held), heads: f.people.map((p) => headPx(p, cam)) };
  return S.back + (o.far ?? "") + S.mid + (o.leapBack ?? "") + boys + (o.leapWater ?? "") + who + S.front + (o.over ?? "") + S.light;
}

// ================================================================ THE HAND from above
export function handPic(t, o = {}) {
  const c = o.foam, h = o.h, S = SH.shore("HAND", t, { foam: c });
  return S.back + h.under + S.mid + h.svg + S.front + S.light;
}

// ================================================================ THE TWELVE AT DAWN
const walkM = once(() => MEN().map((a, i) => EMV.walkScythe({ a, yaw: 0, i, T: 1.1, far: i > 3, stride: 1.0, covered: false, face: (t) => ({ expr: i === 1 ? "eyesDown" : "still", ...(LIVE.men?.[i] ?? {}) }), rim: () => LIVE.rim, wind: opt("wind", null) })));
export function walkPic(t, o = {}) {
  for (const k in LIVE) delete LIVE[k]; Object.assign(LIVE, { rim: SH.rimFrom("WALK"), wind: [0.22, 0.02] });
  const R = V.WALK.row, N = 12, ts = o.steps, path = [[R.first[0] + o.dx, R.first[1], R.first[2]], [R.last[0] + o.dx * R.last[2] / R.first[2], R.last[1], R.last[2]]], S = SH.shore("WALK", t, { steps: ts, }), L = [];
  for (let i = N - 1; i >= 0; i--) { const ik = lerp(1 / R.first[2], 1 / R.last[2], i / (N - 1)), k = 1 / ik, x = lerp((R.first[0] - 540) / R.first[2], (R.last[0] - 540) / R.last[2], i / (N - 1)) * k + 540 + o.dx * k / R.first[2], yG = 860 + k * 7.85; if (x < -260 || x > 1420) continue; const m = walkM()[i], c0 = footCam(m, x, yG, k * MEN()[i].headSize, -74, 0.06); L.push([i, x, k, drawP(m.at(ts), c0).svg]); }
  let men = ""; for (const [i, , , s] of L) men += s + (o.veil?.(i) ?? ""); void path;
  return S.back + S.mid + men + S.front + S.light;
}

// ================================================================ THE RUN
const runE = once(() => EMV.runDown({ a: EGLE(), b: GIRL(), yaw: 0, face: faceOf("face"), faceB: faceOf("faceB"), wind: opt("wind", null), rim: () => LIVE.rim, tremble: 1 })), runB = once(() => BOYS().map((a, i) => EMV.runDown({ a, yaw: 0, T: 0.56 + 0.03 * i, face: () => ({ expr: "afraid", ...(LIVE.boys?.[i] ?? {}) }), wind: opt("wind", null), rim: () => LIVE.rim })));
export function runPic(t, o = {}) {
  for (const k in LIVE) delete LIVE[k]; Object.assign(LIVE, { rim: SH.rimFrom("RUN"), ...o });
  const S = SH.shore("RUN", t); let boys = ""; for (const i of [2, 1, 0]) { const b = o.boyAt(i); if (!b) continue; boys += drawP(runB()[i].at(t + i * 0.23), footCam(runB()[i], b[0], b[1], b[2] * BOYS()[i].headSize, 12 - 6 * i, 0.08)).svg; }
  const e = o.egleAt, g = drawP(runE().at(t), footCam(runE(), e[0], e[1], e[2], 14, 0.08));
  return S.back + S.mid + boys + g.svg + S.front + S.light;
}

// ================================================================ THE LAST PICTURE
const LP = V.LAST.pose ?? {};
const lastM = once(() => EMV.call({ a: EGLE(), b: GIRL(), front: true, yaw: 0, face: faceOf("face"), faceB: faceOf("faceB"), head: () => LIVE.head ?? {}, headB: () => LIVE.headB ?? {}, wind: opt("wind", null), wet: opt("wet", 0), cloth: () => LIVE.cloth ?? 1, tremble: opt("tremble", 1), rim: () => LIVE.rim, sit: LP.sit, hand: LP.hand, girlAt: LP.girlAt, girlYaw: LP.girlYaw, hold: LP.hold }));
const camL = once(() => still(() => aimCam(lastM(), 1, V.LAST.heads.egle, { tilt: LP.tilt ?? 0.16, fixed: true })));
export function lastPic(t, o = {}) {
  for (const k in LIVE) delete LIVE[k]; Object.assign(LIVE, { rim: SH.rimFrom("LAST"), ...o });
  const S = SH.shore("LAST", t, { foam: o.foam }), cam = camL(), f = lastM().at(t), g = drawP(f, cam);
  lastPic.last = { hand: spot(cam, f.at.water), held: f.at.held && spot(cam, f.at.held), heads: f.people.map((p) => headPx(p, cam)) };
  return S.back + S.mid + g.svg + S.front + S.light;
}

// ================================================================ THE SHOTS
const Q = {};
const callA = (t, x) => F.call("CALL", t, { w0: x.cues.w0.a }), callB = (v, t, x) => F.call(v, t, { w0: x.cues.w0.b }), callC = (v, t, x, o = {}) => F.call(v, t, { w0: x.cues.w0.c, stay: 99, red: F.redAt(t, x.cues.red), ...o });
const drift = (x, t, z0, z1, p = [540, 1100]) => EP.cam(lerp(z0, z1, (t - x.t0) / (x.t1 - x.t0)), p);
const boysAll = (f) => [0, 1, 2].map(f);
Q["10"] = (t, x) => {
  const s = t - x.t0, C = V.CALL.crown, u = cut(s, 0.05, 0.95);
  return G(drift(x, t, 1, 1.02), callPic(t, { foam: callA(t, x), rings: [C.x, C.y + 14, C.k], far: K.crown(t, { u }).svg, face: { expr: "calls", talk: 0 }, faceB: { expr: "smile" }, boys: boysAll(() => ({ face: { expr: "smile" } })) }));
};
Q["11a"] = (t, x) => G(EP.cam(1.02), callPic(t, { foam: callA(t, x), face: { expr: "waits" }, faceB: { expr: "smile" }, boys: boysAll(() => ({ face: { expr: "shout", talk: Math.max(x.talk("L09", t), x.talk("L10", t)) } })) }));
Q["11b"] = (t, x) => G(EP.cam(1.75, [340, 935], [200, 40]), callPic(t, { foam: callA(t, x), face: { expr: "waits" }, faceB: { expr: "stopSmile" }, boys: boysAll(() => ({ face: { expr: "stopSmile" } })) }));
Q["11c"] = (t, x) => { const s = t - x.cues.leap, p = K.rise(t, { u: cut(s, 0, 0.95), near: 1 }); return callPic(t, { foam: callA(t, x), spray: { t0: x.cues.leap }, leapBack: s > 0 ? p.back : "", leapWater: "", face: { expr: "laughs" }, faceB: { expr: "joy" }, boys: boysAll((i) => ({ jump: s > 0.3 ? s - 0.3 : 0, face: { expr: "joy" } })) }); };
Q["22"] = (t, x) => { const s = t - x.t0; return G(drift(x, t, 1, 1.05), walkPic(t, { steps: s + 1.1, dx: 200 - 240 * s })); };
Q["23"] = (t, x) => G(drift(x, t, 1, 1.02), callPic(t, { who: "eldest", foam: callB("CALL", t, x), face: { expr: "gentle", talk: x.talk("L21", t) } }));
Q["24a"] = (t, x) => G(EP.cam(1.02), callPic(t, { who: "eldest", foam: callB("CALL", t, x), face: { expr: "gentle", talk: x.talk("L22", t) } }));
Q["24b"] = (t, x) => handPic(t, { foam: callB("HAND", t, x), h: flatHand({ ...V.HAND.hand, who: "eldest", t, wet: 1 }) });
Q["24c"] = (t, x) => G(EP.cam(1.02), callPic(t, { who: "eldest", foam: callB("CALL", t, x), hill: { u: cut(t, x.cues.hill, x.cues.hill + 2.4) }, face: { expr: "gentle" } }));
Q["25a"] = (t, x) => { const u = (t - x.t0) / (x.t1 - x.t0); return G(EP.cam(lerp(1, 1.5, u * u), [612, 1000]), callPic(t, { who: "eldest", foam: callB("CALL", t, x), far: K.crown(t, { near: 0.1 + 0.9 * u ** 1.6, rim: { side: 1, col: E.rimIce, a: 0.9 } }).svg, face: { expr: "gentle" } })); };
Q["30"] = (t, x) => { const u = (t - x.t0) / (x.t1 - x.t0); return runPic(t, { wind: [0.4, 0.1], egleAt: [lerp(470, 500, u), lerp(1500, 1900, u), lerp(120, 190, u)], boyAt: (i) => [[250, 1300, 100], [800, 1240, 92], [150, 1200, 86]][i].map((v, j) => v + u * [0, 160, 24][j]) }); };
Q["31"] = (t, x) => callPic(t, { foam: callC("CALL", t, x), cloth: 0.7, tremble: 1, face: { expr: "callsBroken", talk: x.talk("L29", t) }, faceB: { expr: "afraid" }, boys: boysAll(() => ({ face: { expr: "afraid" } })) });
Q["32"] = (t, x) => callPic(t, { foam: callC("CALL", t, x), cloth: 0.7, tremble: 1, face: { expr: "relief" }, faceB: { expr: "guilty" }, boys: boysAll(() => ({ face: { expr: "afraid" } })) });
Q["33a"] = (t, x) => callPic(t, { foam: callC("CALL", t, x), cloth: 0.7, tremble: 1, face: { expr: "hope" }, faceB: { expr: "afraid" }, boys: boysAll(() => ({ face: { expr: "afraid" } })) });
Q["33b"] = (t, x) => { const u = clamp((t - x.cues.red) / 0.8); EG.mood("flat", "red", u); const h = flatHand({ ...V.HAND.hand, who: "egle", t, wet: 1 }); return handPic(t, { foam: callC("HAND", t, x, { from: [h.at.gaps[1]] }), h }); };
Q["33c"] = (t, x) => callPic(t, { foam: callC("CALL", t, x), cloth: 0.7, tremble: 1, face: { expr: "sees" }, faceB: { expr: "straight" }, boys: boysAll(() => ({ face: { expr: "afraid" } })) });
const lastFoam = (t, x) => F.wave("LAST", t, { hold: true, red: Math.max(1.6, F.redAt(t, x.cues.red)) });
Q["34a"] = (t, x) => lastPic(t, { foam: lastFoam(t, x), face: { expr: "listens" }, faceB: { expr: "straight" } });
Q["34b"] = (t, x) => G(EP.cam(1.7, [740, 900], [-180, 60]), lastPic(t, { foam: lastFoam(t, x), face: { expr: "seesHand" }, faceB: { expr: "straight" } }));
export const SHOTS = ["10", "11a", "11b", "11c", "22", "23", "24a", "24b", "24c", "25a", "30", "31", "32", "33a", "33b", "33c", "34a", "34b"];
export function draw(shot, t, x) { resetBase(); const f = Q[shot]; if (!f) throw new Error(`scene c: no shot ${shot}`); const s = f(t, x); weight.kb = Math.round(s.length / 1024); return s; }
void kf; void moods; void mix2; void held; void tremble; void solved;
