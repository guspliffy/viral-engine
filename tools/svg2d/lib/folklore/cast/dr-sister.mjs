// The Deacon of Dark River: HIS LITTLE SISTER'S BODIES (~9, five of her own heads tall). Soft puppet cut from key-I6. D1, 22 Dec 2026.
// ============================== USAGE ==============================
//   import { sisterBody, mitten, SISTER_POSES } from "./folklore/cast/dr-sister.mjs";   import { sisterHead } from "./folklore/cast/dr-heads.mjs";
//   per frame: DR.resetIds(); DR.mood(..) FIRST.   const b = sisterBody("tugSkirt", { x, y, k, t }), h = sisterHead({ ...b.at.headAt, expr: "sad", look: [.6, -.9], blink, talk, t, seed: 5, past });
//   DRAW: h.back  b.back  b.front  h.front  b.hands
//   x, y = HEAD CENTRE wanted (the plan's anchor), k = px per hh of HER head. She faces screen RIGHT; flip: true = left. Soles: y + 4.55 k (at.sole; lampLow 3.56). b = { back, front, hands, at }
//   at = { headAt { x, y, k, roll, yaw, bodyYaw } (spread it), neck, chest, waist, shL, shR, elL, elR, handL, handR (grip points; HER own left / right), lamp { x, y } (= the lampHook: the lamp's ring hangs here; lamp poses only), hem [left, right], sole, miss (px a wished target was out of reach; keep < .1 k) }
// st, all poses: x, y, k, t, seed, flip, lean deg (+ = forward), breath 0..1, sway -1..1 (hem + fringe swing; your own late clock), wind -1..1 (+ = cloth blows toward screen right), head roll: headRoll, sh 0..1 shoulders up, boots 0 | 1 (outside; default 0 = bare feet),
//      handL / handR: [x, y] screen px override for any arm (angL / angR deg = where that hand then points), target: [x, y] px where a pose takes one
// POSES
//   feetAt: [x0, x1] px = the body x at which each foot stands (feet stay put while the body moves), feetUp: [0..., 0...] hh lifted: one step
//   windowBust  (10C)  behind a sill, front, both hands on the lamp's ring: at.lamp. Cut it at y + 1.9 k with your window
//   runLamp     (15A)  comes running and stops, lamp lifted: phase = steps (2.6 a second, whole number = a foot lands; move x by 1.34 k per step and the feet do not slide), stop 0..1 (linear, 14 f: she overshoots, the hem swings on). The plan's yaw is -50: pass flip: true
//   standLamp   (15B)  lamp under her face
//   tugSkirt    (17)   key I6: target = where her fist holds the skirt (default x + .5 k, y + 1.12 k), tug 0..1 = one pull
//   shoutDoor   (16A)  target = the planks (default x + .85 k, y + .35 k); bang 0..1 (0 = on the wood, 1 = drawn back), palm: true = the hand is open and flat
//   hangArm     (18C, 20)  both hands round an arm: target (default x + 1 k, y + .52 k), pull 0..1 = her weight goes back
//   listenDoor  (19)   both flat hands on the planks: target = upper hand (default x + .62 k, y + .8 k)
//   lampLow     (22)   bends down, lamp near the snow: at.lamp
//   pullCoat    (23)   both fists on cloth: target (default x + .85 k, y + 1.25 k), pull 0..1; point: true = the near hand points (give it handL + angL)
//   runAway     (23)   3/4 from behind, phase, shawl flies: use sisterHead yaw 140
//   ropeHang    (25)   hangs on a rope that runs through x + .8 k (at.handL = the upper hand), swing -1..1, pull 0..1 (knees up). Good at k 34 and at k 90
//   mitten(p, ang, pose, o) -> svg   poses rest hold grip fist flat point; p = wrist px, ang deg (0 = to the right), o = { k, side 1 | -1 (which side the thumb is on) }
// ===================================================================
import * as DR from "../../legend-dr-look.mjs";
import { logArm, logHand, logLeg } from "../../limbs.mjs";
import { curve, brush, cr3, mixPt, fillPath, strokeLine, clipPath } from "./dr-heads.mjs";
const { lerp, clamp, mix, hash, INK } = DR, D2R = Math.PI / 180, sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, R1 = (v) => Math.round(v * 10) / 10;
const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// ---------- simple hands: one shape, three short lobes, a clear thumb. hh; wrist at 0,0, fingers along +x, thumb on -y ----------
const MITT = {
  rest: { p: [[-.04, -.085], [.05, -.1], [.09, -.17], [.15, -.215], [.2, -.185], [.17, -.115, 1], [.27, -.115], [.325, -.075], [.305, -.03, 1], [.35, .005], [.33, .05], [.295, .05, 1], [.3, .095], [.24, .125], [.12, .12], [-.04, .085]], g: [.2, .0] },
  flat: { p: [[-.04, -.085], [.05, -.105], [.12, -.19], [.19, -.225], [.225, -.18], [.18, -.105, 1], [.33, -.11], [.395, -.07], [.375, -.028, 1], [.425, .005], [.405, .05], [.37, .052, 1], [.37, .1], [.29, .125], [.12, .12], [-.04, .085]], g: [.24, .0] },
  fist: { p: [[-.04, -.09], [.05, -.14], [.17, -.165], [.255, -.125], [.262, -.07, 1], [.3, -.04], [.292, .015], [.268, .022, 1], [.275, .075], [.2, .13], [.08, .13], [-.04, .09]], g: [.15, .0], thumb: [[.05, -.03], [.15, -.055], [.225, -.02], [.205, .035], [.12, .04]] },
  hold: { p: [[-.04, -.09], [.05, -.125], [.1, -.2], [.16, -.225], [.2, -.17], [.19, -.115, 1], [.27, -.1], [.285, -.045], [.262, -.03, 1], [.29, .01], [.262, .05, 1], [.265, .1], [.19, .135], [.07, .13], [-.04, .09]], g: [.17, .0] },
  point: { p: [[-.04, -.09], [.05, -.13], [.17, -.14], [.4, -.115], [.42, -.07], [.39, -.04], [.25, -.03, 1], [.285, .02], [.262, .04, 1], [.265, .095], [.18, .13], [.07, .13], [-.04, .09]], g: [.2, 0], thumb: [[.05, .0], [.14, -.03], [.21, .0], [.19, .045], [.11, .05]] },
};
for (const q of Object.values(MITT)) { const z = 1.15; q.p = q.p.map((v) => [v[0] * z, v[1] * z, ...v.slice(2)]); q.g = q.g.map((v) => v * z); if (q.thumb) q.thumb = q.thumb.map((v) => v.map((w) => w * z)); q.len = Math.max(...q.p.map((v) => v[0])); }
MITT.grip = MITT.fist;
export function mitten(p, ang = 0, pose = "rest", o = {}) {
  const k = o.k ?? 200, q = MITT[pose] ?? MITT.rest, s = o.side ?? 1, c = Math.cos(ang * D2R), n = Math.sin(ang * D2R), M = DR.M, T = ([x, y]) => [p[0] + (x * c - y * s * n) * k, p[1] + (x * n + y * s * c) * k], lw = Math.max(k < 60 ? 1.4 : 2.6, .025 * k), D = curve(q.p.map(T), q.p.map((v, i) => v[2] ? i : -1).filter((i) => i >= 0));
  let s0 = fillPath(D, M.skin) + (k < 90 ? "" : clipPath(D, fillPath(curve([[-.05, .02], [.1, .06], [.24, .05], [.4, .08], [.3, .2], [-.05, .2]].map(T)), M.skinS, .5))) + strokeLine(D, lw, INK);
  if (q.thumb && k >= 60) s0 += fillPath(curve(q.thumb.map(T)), M.skin) + brush(q.thumb.map(T), [.2, 1, 1, .9, .2].map((v) => v * lw * .75), INK);
  return s0;
}
const gripAt = (pose, ang, s, k) => { const [x, y] = (MITT[pose] ?? MITT.rest).g, c = Math.cos(ang * D2R), n = Math.sin(ang * D2R); return [(x * c - y * s * n) * k, (x * n + y * s * c) * k]; };

// ---------- poses. sp = spine nodes (hh from the head centre) at y .6 1.2 1.9 2.8 3.6 4.25 of the standing cut; arms a (screen left) b (screen right): { g: grip point hh, pose, ang, bend, top } ----------
const YS = [.6, 1.2, 1.9, 2.8, 3.6, 4.25], STAND = [[0, .6], [-.02, 1.2], [-.05, 1.9], [-.05, 2.8], [-.03, 3.6], [-.02, 4.25]];
const RUN = [[-.02, .6], [-.16, 1.18], [-.38, 1.85], [-.62, 2.68], [-.84, 3.32], [-1.0, 3.8]];
const POSE = {
  windowBust: (st) => ({ view: "front", yaw: 0, sp: STAND, a: { g: [-.02, 1.2], pose: "fist", ang: -18, bend: 1 }, b: { g: [.14, 1.24], pose: "fist", ang: 198, bend: -1 }, lamp: [.06, 1.3], feet: 0 }),
  standLamp: (st) => ({ yaw: 30, sp: STAND, a: { g: [.08, 1.42], pose: "fist", ang: -30, bend: 1 }, b: { g: [.66, 1.04], pose: "fist", ang: -34, bend: 1 }, lamp: "b", feet: [[-.2, 4.42], [.2, 4.46]] }),
  runLamp: (st) => { const u = clamp(st.stop ?? 0), e = sm(0, .7, u), over = Math.sin(Math.PI * clamp((u - .25) / .75)) * .16, S = RUN.map((p, i) => add(mixPt(p, STAND[i], e), [over * [0, -.2, -.5, -.3, .1, .3][i], 0])); return { yaw: 40, run: 1 - e, sp: S, hemUp: 1 - e, swing: over * 3 - (1 - e) * .5, a: { g: mixPt([-.62, 1.62], [.06, 1.45], e), pose: "fist", ang: lerp(92, -28, e), bend: 1 }, b: { g: mixPt([.98, .52], [.66, 1.04], e), pose: "fist", ang: lerp(-44, -34, e), bend: 1 }, lamp: "b", feet: [[-.2, 4.42], [.2, 4.46]] }; },
  tugSkirt: (st) => { const p = Math.sin(Math.PI * clamp(st.tug ?? 0)); return { yaw: 40, roll: -14, sp: STAND.map((q, i) => add(q, [-.14 * p * [0, .3, 1, .7, .2, 0][i], 0])), a: { g: [-.1, 1.75], pose: "rest", ang: 60, bend: 1, hide: 1 }, b: { g: [.5 - .06 * p, 1.12], pose: "fist", ang: -52, bend: 1, target: 1 }, feet: [[-.2, 4.42], [.2, 4.46]] }; },
  shoutDoor: (st) => { const d = clamp(st.bang ?? 0); return { yaw: 40, sp: [[0, .6], [-.06, 1.2], [-.14, 1.9], [-.18, 2.8], [-.16, 3.6], [-.14, 4.25]], a: { g: [-.42, 2.05], pose: "fist", ang: 86, bend: 1 }, b: { g: [.85, .35], off: [-.3 * d, -.12 * d], pose: st.palm ? "flat" : "fist", ang: st.palm ? -74 : -56, bend: 1, target: 1, wing: 1, top: 1 }, feet: [[-.42, 4.42], [.12, 4.46]] }; },
  hangArm: (st) => { const p = st.pull ?? .6, dx = [0, -.14, -.36, -.4, -.22, -.02]; return { yaw: 40, roll: 4, sp: STAND.map((q, i) => [q[0] + dx[i] * (.4 + .9 * p), q[1] - (i > 1 ? .06 * p * (i > 3 ? 2 : 1) : 0)]), a: { g: [.8, .62], tOff: [-.2, .1], pose: "fist", ang: -8, bend: 1, target: 1, wing: 1 }, b: { g: [1, .52], pose: "fist", ang: -22, bend: 1, target: 1, wing: 1, top: 1 }, swing: .3 * p, feet: [[-.08, 4.34 - .06 * p], [.42 + .12 * p, 4.4 - .06 * p]] }; },
  listenDoor: () => ({ yaw: 40, roll: 6, sp: [[-.02, .6], [-.12, 1.2], [-.26, 1.9], [-.34, 2.8], [-.34, 3.6], [-.33, 4.25]], a: { g: [.46, 1.34], tOff: [-.12, .54], pose: "flat", ang: -52, bend: 1, target: 1 }, b: { g: [.62, .8], pose: "flat", ang: -66, bend: 1, target: 1, top: 1 }, feet: [[-.56, 4.42], [-.12, 4.46]] }),
  lampLow: () => ({ yaw: 34, roll: 14, pitch: 12, sp: [[-.04, .6], [-.38, 1.02], [-.9, 1.42], [-.98, 2.2], [-.84, 2.75], [-.8, 3.2]], a: { g: [-.44, 1.98], pose: "rest", ang: 62, bend: 1 }, b: { g: [.36, 1.72], pose: "hold", ang: 62, bend: -1 }, lamp: "b", feet: [[-1.02, 3.42], [-.52, 3.46]] }),
  pullCoat: (st) => { const p = st.pull ?? .6, dx = [0, -.16, -.42, -.46, -.26, -.06]; return { yaw: 40, sp: STAND.map((q, i) => [q[0] + dx[i] * (.4 + .9 * p), q[1] - (i > 1 ? .05 * p * (i > 3 ? 2 : 1) : 0)]), a: { g: [.68, 1.38], tOff: [-.17, .1], pose: "fist", ang: 4, bend: 1, target: 1 }, b: { g: [.85, 1.25], pose: st.point ? "point" : "fist", ang: -8, bend: 1, target: 1, top: 1 }, swing: .3 * p, feet: [[-.1, 4.34 - .06 * p], [.4 + .12 * p, 4.4 - .06 * p]] }; },
  runAway: () => ({ view: "back", yaw: 140, run: 1, hemUp: 1, fly: 1, sp: RUN, swing: -.6, a: { g: [-.5, 1.75], pose: "fist", ang: 40, bend: 1, under: 1 }, b: { g: [.24, 1.7], pose: "fist", ang: 140, bend: -1, under: 1 } }),
  ropeHang: (st) => { const w = st.swing ?? 0, p = st.pull ?? 0; return { yaw: 40, roll: -10 + 6 * w, sp: STAND.map((q, i) => [q[0] - .06 * i * .5 + w * .34 * (i / 5) ** 1.6 + (i > 2 ? .16 * p : 0), q[1] - (i > 2 ? .22 * p * (i - 2) : 0) - .02 * i]), a: { g: [.78, .02], pose: "fist", ang: -56, bend: 1 }, b: { g: [.8, -.28], pose: "fist", ang: -80, bend: 1, top: 1, wing: 1 }, swing: -w * .8, hang: 1, feet: [[-.2 + w * .36, 4.32 - .72 * p], [.12 + w * .4, 4.38 - .62 * p]] }; },
};
export const SISTER_POSES = Object.keys(POSE);

export function sisterBody(pose, st = {}) {
  if (!POSE[pose]) throw new Error(`dr-sister: no pose "${pose}" (have ${SISTER_POSES.join(", ")})`);
  const Q = POSE[pose](st), M = DR.M, k = st.k ?? 200, f = st.flip ? -1 : 1, t = st.t ?? 0, seed = st.seed ?? 5, small = k < 90, tiny = k < 50, lw = Math.max(tiny ? 1.5 : 2.8, .026 * k), li = Math.max(1.1, .015 * k), view = Q.view ?? "34", back = view === "back";
  const phase = st.phase ?? 0, run = Q.run ?? 0, wind = clamp((st.wind ?? 0) * f, -1, 1), br = (st.breath ?? 1) * Math.sin(t * Math.PI * 2 / 3.4 + seed) * .012, sw = (st.sway ?? 0) * f + (Q.swing ?? 0) + Math.sin(t * 1.5 + seed) * .06, bob = -Math.abs(Math.sin(phase * Math.PI)) * .09 * run;
  const lean = (st.lean ?? 0) * D2R, S = (p) => [st.x + p[0] * k * f, st.y + (p[1] + bob) * k];
  const SP = Q.sp.map(([x, y], i) => { const dy = y - .6; return [x - Math.sin(lean) * dy * (i ? 1 : 0), .6 + dy * lerp(1, Math.cos(lean), .8)]; });
  // the cut of a standing body -> bent along the spine
  const spine = (y) => { if (y <= YS[0]) { const a = SP[0], b = cr3(SP, .12), l = dist(a, b), T = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { p: add(a, T, y - YS[0]), T }; } let i = 0; while (i < YS.length - 2 && y > YS[i + 1]) i++; const x = i + (y - YS[i]) / (YS[i + 1] - YS[i]), X = Math.min(x, YS.length - 1), p = cr3(SP, X), q0 = cr3(SP, Math.max(0, X - .1)), q1 = cr3(SP, Math.min(YS.length - 1, X + .1)), l = dist(q0, q1) || 1, T = [(q1[0] - q0[0]) / l, (q1[1] - q0[1]) / l]; return { p: x > X ? add(p, T, y - YS[YS.length - 1]) : p, T }; };
  const B = ([x, y]) => { const yy = y - (y < 2 ? (br + (st.sh ?? 0) * .07) * Math.exp(-(((y - 1) / .6) ** 2)) : 0), xx = x * (1 + br * Math.exp(-(((y - 1.2) / .5) ** 2))), q = spine(yy), n = [q.T[1], -q.T[0]], h = clamp((y - 2.1) / 2.2) ** 1.7, sx = (sw * .16 + wind * .3 + Math.sin(t * 7 + y * 2 + x * 3) * .03 * Math.abs(wind)) * h; return [q.p[0] + n[0] * xx + sx, q.p[1] + n[1] * xx]; }, Z = (p) => S(B(p));
  const at = {}, ownA = back !== !!st.flip ? "L" : "R", ownB = ownA === "L" ? "R" : "L";   // which of HER arms is the one on the left of the unflipped drawing

  // ---------- feet and legs ----------
  let legs = ""; const shoe = st.boots ? mix(M.woodD, INK, .15) : M.skin, shoeS = st.boots ? mix(M.woodD, INK, .5) : M.skinS;
  const foot = (an, ang, i, planted, hip, knee) => { const c = Math.cos(ang), n = Math.sin(ang), big = st.boots ? 1.12 : 1, T = ([x, y]) => S([an[0] + (x * c - y * n) * big, an[1] + (x * n + y * c) * big]), F = back ? [[-.09, -.12], [-.12, .02], [-.07, .1], [.05, .11], [.14, .07], [.13, -.02], [.09, -.12]] : [[-.09, -.14], [-.115, .02], [-.08, .1], [.1, .105], [.27, .1], [.325, .055], [.27, .0], [.12, -.045], [.085, -.14]], D = curve(F.map(T));
    legs += fillPath(D, shoe) + (small ? "" : clipPath(D, fillPath(curve([[-.14, .05], [.1, .05], [.34, .06], [.3, .16], [-.1, .16]].map(T)), shoeS, .6))) + strokeLine(D, lw, INK) + (st.boots || small || back ? "" : brush([[.255, .035], [.215, .055], [.2, .085]].map(T), [.2, 1, .2].map((v) => v * li), INK));
    logLeg({ owner: `sister.${i ? ownB : ownA}`, fig: "sister", hip: S(hip), knee: S(knee), ankle: S(an), heel: T([-.1, .1]), toe: T([.32, .08]), k: 1, headH: k, fwd: [back ? .4 * f : .7 * f, 0], fore: .7, planted, pelvis: S(B([0, 2.2])) }); };
  const leg = (hip, kn, an, i) => { const pts = [hip, mixPt(hip, kn, .55), kn, mixPt(kn, an, .5), an].map(S), ws = [.3, .27, .22, .19, st.boots ? .24 : .17].map((v) => v * k), col = st.boots ? M.gownD : M.skin; legs += brush(pts, ws.map((v) => v + lw), INK) + brush(pts, ws.map((v) => v - lw), i ? col : mix(col, st.boots ? M.shawlD : M.skinS, .55)) + (st.boots ? brush([mixPt(kn, an, .35), mixPt(kn, an, .7), an].map(S), [.24, .23, .24].map((v) => v * k + lw), INK) + brush([mixPt(kn, an, .38), mixPt(kn, an, .7), an].map(S), [.24, .23, .24].map((v) => v * k - lw), shoe) : ""); };
  let hemL = 0, hemR = 0;
  if (Q.feet !== 0) for (const i of [0, 1]) {
    const hip = B([i ? .12 : -.12, 2.3]), std = Q.feet ? Q.feet[i] : [i ? .2 : -.2, 4.44]; let an = st.feetAt ? [std[0] + (st.feetAt[i] - st.x) / k * f, std[1] - (st.feetUp?.[i] ?? 0)] : std, ang = (Q.hang ? .9 : 0) * (1 - .5 * i), planted = !Q.hang, sheer = 0;
    if (run > 0) { const p = (((phase + i) / 2) % 1 + 1) % 1, sw1 = p < .5 ? p * 2 : 0, x = p < .5 ? lerp(.62, -.72, sw1) : lerp(-.72, .62, sm(0, 1, (p - .5) * 2)), up = p < .5 ? 0 : Math.sin((p - .5) * 2 * Math.PI) * .62, r = [hip[0] + .16 + x, 4.36 - up - bob]; ang = lerp(0, p < .5 ? lerp(-.25, .5, sw1) : lerp(1.2, -.3, (p - .5) * 2), run); an = mixPt(std, r, run); planted = p < .5 || run < .05; sheer = x * run; }
    const d = dist(hip, an), L = 1.12, h = Math.sqrt(Math.max(.0004, L * L - (Math.min(d, 2 * L - .02) / 2) ** 2)), m = mixPt(hip, an, .5), dir = [(an[0] - hip[0]) / d, (an[1] - hip[1]) / d], kn = [m[0] + dir[1] * h * (run + (Q.hang ? 1 : .3) * (1 - run)), m[1] - dir[0] * h * run];
    hemL = Math.min(hemL, sheer * .5); hemR = Math.max(hemR, sheer * .42); if (run > .02 || Q.hang) leg(hip, kn, an, i); foot(an, ang, i, planted, hip, kn);
  }

  // ---------- the nightgown ----------
  const HY = 4.24 - .32 * (Q.hemUp ?? 0), gl = [[-.2, .72], [-.38, .92], [-.42, 1.35], [-.43, 1.9], [-.55, 2.7], [-.68 + hemL * .5, 3.5], [-.78 + hemL, HY - .02]], gr = [[.2, .72], [.35, .92], [.38, 1.35], [.37, 1.9], [.47, 2.7], [.6 + hemR * .5, 3.5], [.7 + hemR, HY - .02]];
  const hx = (u) => lerp(gl[6][0], gr[6][0], u), hy = (u) => HY + .07 * Math.sin(Math.PI * u) + (small ? 0 : .022 * Math.sin(u * 19 + seed)), hem = [.2, .4, .6, .8].map((u) => [hx(u), hy(u)]), GD = curve([...gl, ...hem, ...gr.slice().reverse()].map(Z), [0, 6, 11, 17]);
  const zig = (pt, N, d, a0, w, col) => { const P = Array.from({ length: N * 2 + 1 }, (_, i) => pt(i / (N * 2), d + (i % 2 ? a0 : -a0))); return `<path d="M${P.map((p) => p.map(R1).join(",")).join("L")}" fill="none" stroke="${col}" stroke-width="${R1(w)}" stroke-linejoin="miter"/>`; }, hp = (u, d) => Z([hx(u) * lerp(1, .955, d / .4), hy(u) - d]), pat = mix(M.dressL, M.gownD, .35);
  let gi = fillPath(curve([[-.8, 1.2], [-.24, 1.5], [-.2, 2.2], [-.3, 3.2], [-.34, 4.5], [-1.2, 4.5]].map(Z)), M.gownD, .62) + (small ? "" : fillPath(curve([[.02, 2.0], [.1, 2.6], [.2, 3.5], [.26, 4.5], [.04, 4.5], [.03, 3.4]].map(Z), [0, 3, 4]), M.gownD, .5) + fillPath(curve([[.34, 1.6], [.27, 2.4], [.36, 3.3], [.42, 4.5], [.6, 4.5], [.6, 1.6]].map(Z), [0, 3]), M.gownD, .4));
  if (!tiny) gi += zig(hp, small ? 6 : 9, .27, .05, (small ? .03 : .034) * k, pat) + (small ? "" : zig(hp, 9, .15, .05, .024 * k, M.shawl) + Array.from({ length: 17 }, (_, i) => { const p = hp((i + .5) / 17, .37); return `<circle cx="${R1(p[0])}" cy="${R1(p[1])}" r="${R1(.013 * k)}" fill="${pat}"/>`; }).join(""));
  if (!small) for (const [x0, y0, x1, y1, w] of [[-.12, 2.02, -.3, 3.7, 1], [.06, 1.95, .1, 3.55, 1.1], [.2, 2.1, .34, 3.75, .9], [-.28, 2.6, -.44, 3.8, .7]]) gi += brush([0, .3, .65, 1].map((u) => Z([lerp(x0, x1, u) + .03 * Math.sin(u * 4 + x0 * 9), lerp(y0, y1, u)])), [.1, 1, .9, .1].map((v) => v * w * li * 1.3), mix(M.gownD, INK, .45));
  const gown = fillPath(GD, M.gownS) + clipPath(GD, gi) + strokeLine(GD, lw, INK);

  // ---------- arms ----------
  const UP = .7, FO = .64; let behind = "", sleeves = "", top = "", hands = "", cloth = []; at.miss = 0;
  const arm = (d, side, own) => {
    if (st[`ang${own}`] !== undefined) d = { ...d, ang: st[`ang${own}`] };
    const sh = B([side * (view === "front" ? .33 : side < 0 ? .34 : .29), d.top ? .84 : .95]), ov = st[`hand${own}`]; let g = add(d.g, d.off ?? [0, 0]);
    const loc = (p) => [(p[0] - st.x) / k / f, (p[1] - st.y) / k - bob]; if (ov) g = loc(ov); else if (d.target && st.target) g = add(add(loc(st.target), d.tOff ?? [0, 0]), d.off ?? [0, 0]);
    let ang = d.ang * D2R; const hs = side * (d.thumb ?? 1), go = gripAt(d.pose, d.ang, 1, 1); let w = add(g, go, -1), dd = dist(sh, w); const R = (UP + FO) * 1.06; if (dd > R) { const w2 = add(sh, [(w[0] - sh[0]) / dd, (w[1] - sh[1]) / dd], R); at.miss = Math.max(at.miss, (dd - R) * k); w = w2; dd = R; }
    const z = Math.max(1, dd / (UP + FO - .005)), a1 = UP * z, a2 = FO * z, q = (a1 * a1 - a2 * a2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, a1 * a1 - q * q)), u = [(w[0] - sh[0]) / dd, (w[1] - sh[1]) / dd], el = [sh[0] + u[0] * q - u[1] * h * d.bend, sh[1] + u[1] * q + u[0] * h * d.bend];
    // the sleeve: one soft tube, a little sag under the forearm, a wide cuff
    const fa = [(w[0] - el[0]), (w[1] - el[1])], fl = Math.hypot(...fa) || 1, F = [fa[0] / fl, fa[1] / fl], sag = Math.abs(F[0]), C = [sh, mixPt(sh, el, .5), mixPt(sh, el, .86), mixPt(el, w, .16), mixPt(el, w, .58), add(w, F, .03)], hw = [.17, .16, .155, .15, .14, .155]; let up = [], dn = [];
    const low5 = -F[0] * 1 < 0 ? 1 : -1;   // which side of the tube hangs down
    C.forEach((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(5, i + 1)], l = dist(a, b) || 1, n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], g = (i === 3 ? .02 : i === 4 ? .06 : i === 5 ? .075 : 0) * sag; up.push(add(p, n, -low5 * hw[i])); dn.push(add(p, n, low5 * (hw[i] + g))); });
    const tight = clamp((1.15 - dd) / .5); for (const e of [up, dn]) if (dist(e[2], e[3]) < .1 || (e[3][0] - e[2][0]) * (C[3][0] - C[2][0]) + (e[3][1] - e[2][1]) * (C[3][1] - C[2][1]) < 0) { const m = mixPt(e[2], e[3], .5), c = mixPt(C[2], C[3], .5); e[2] = e[3] = add(m, [m[0] - c[0], m[1] - c[1]], -.1 * tight); e[3] = add(e[3], F, .012); }
    const D = curve([...up, ...dn.slice().reverse()].map(S), [0, 5, 6, 11]); let s = fillPath(D, M.gownS) + clipPath(D, fillPath(curve([...dn, ...dn.map((p, i) => mixPt(p, up[i], .36)).reverse()].map(S), [0, 5, 6, 11]), M.gownD, .6) + (small ? "" : brush([mixPt(up[2], dn[2], .1), mixPt(up[3], dn[3], .45), mixPt(C[4], up[4], .1)].map(S), [.1, 1, .1].map((v) => v * li * 1.2), mix(M.gownD, INK, .4)))) + strokeLine(D, lw, INK);
    const wS = S(w), gS = S(add(w, go)), cu = curve([up[5], mixPt(up[5], up[4], .42), mixPt(dn[5], dn[4], .42), dn[5]].map(S), [0, 1, 2, 3]), deg = f < 0 ? 180 - d.ang : d.ang; const H = d.hide && !ov ? "" : mitten(wS, deg, d.pose, { k, side: f * (d.thumb ?? 1) }) + fillPath(cu, M.gownS) + strokeLine(cu, lw, INK);
    at[`sh${own}`] = S(sh); at[`el${own}`] = S(el); at[`hand${own}`] = gS;
    logArm({ owner: `sister.${own}`, shoulder: S(sh), elbow: S(el), wrist: wS, k: 1, headH: k, headW: .95 * k, handLen: .32 * k, sleeveW: .34 * k, cuff: wS, glove: wS, side: view !== "front", holding: d.pose !== "rest" }); if (H) logHand({ owner: `sister.${own}`, wrist: wS, tip: S(add(w, [Math.cos(ang), Math.sin(ang)], MITT[d.pose].len)), grip: gS, pose: d.pose === "fist" ? "grip" : d.pose === "flat" ? "palm" : d.pose, headH: k });
    if (d.under) behind += H + s; else if (d.top) { top += s; hands += H; } else { sleeves += s; hands += H; }
    // the shawl goes with the arm: a wing over the upper arm
    if (tiny && d.top) return; const e = mixPt(sh, el, d.wing ? .74 : .62), l = dist(sh, el) || 1, n0 = [-(el[1] - sh[1]) / l, (el[0] - sh[0]) / l], n = n0[0] * side > 0 || (Math.abs(n0[0]) < .2 && n0[1] < 0) ? n0 : [-n0[0], -n0[1]], nk = B([side * .1, .74]), pit = B([side * (d.top ? .24 : .16), d.top ? 1.32 : 1.5]);
    cloth.push({ side, O: curve([nk, add(sh, n, .2), add(e, n, .21), add(e, n, -.24), pit].map(S), [2, 3], false), D: curve([nk, add(sh, n, .2), add(e, n, .21), add(e, n, -.24), pit].map(S), [0, 2, 3]), e0: add(e, n, .21), e1: add(e, n, -.24), sh, n, top: d.top });
  };
  arm(Q.a, -1, ownA); arm(Q.b, 1, ownB);

  // ---------- the shawl: bell over the shoulders, crossed at the front, knitted zigzags, fringe ----------
  const fly = Q.fly ?? 0, tw = Math.sin(t * 8 + seed) * .05 * Math.max(fly, Math.abs(wind)), pull = -fly * .55, bl = [[-.6 + pull * .9, 1.62 - fly * .36 + tw], [-.4 + pull * .5, 1.86 - fly * .2 + tw], [-.08 + pull * .3, 1.98 - fly * .06], [.22, 1.86], [.44, 1.6]], tl = [[-.24, .7], [-.1, .74], [0, .75], [.1, .74], [.22, .7]], mid = [[-.5, 1.0], [-.3, 1.2], [-.02, 1.28], [.24, 1.2], [.42, .98]];
  const sq = (u, v) => { const x = clamp(u) * 4, a = cr3(tl, x), b = cr3(mid, x), c = cr3(bl, x); return [lerp(lerp(a[0], b[0], v), lerp(b[0], c[0], v), v), lerp(lerp(a[1], b[1], v), lerp(b[1], c[1], v), v)]; }, SQ = (u, v) => Z(sq(u, v));
  const sideL = [.25, .5, .75].map((v) => [sq(0, v)[0] - .05 * Math.sin(v * 3), sq(0, v)[1]]), sideR = [.75, .5, .25].map((v) => [sq(1, v)[0] + .04 * Math.sin(v * 3), sq(1, v)[1]]), SD = curve([tl[0], ...sideL, ...bl, ...sideR, tl[4], tl[2]].map(Z), [0, 4, 8, 12]);
  const fr = (pts, n, len, sd) => { let a = "", b = ""; for (let i = 0; i < n; i++) { const u = (i + .5) / n, p = pts(u), L = len * (.85 + .3 * hash(i * 2.3 + sd)) * k, g = [(sw * .22 + wind * .5) * f - fly * .8 * f + Math.sin(t * (3 + 5 * Math.abs(wind) + 4 * fly) + i * .7) * (.05 + .12 * fly), 1 - fly * .5], q = [0, .45, .8, 1].map((v) => [p[0] + g[0] * L * v * v, p[1] + g[1] * L * v - .02 * k]), w = [.045, .06, .062, .02]; a += brush(q, w.map((v) => v * k + lw * .9), "x").match(/d="([^"]+)"/)[1]; b += brush(q, w.map((v) => v * k - lw * .35), "x").match(/d="([^"]+)"/)[1]; } return fillPath(a, INK) + fillPath(b, mix(M.shawl, M.shawlD, .45)); };
  const wingZ = (c) => { const pt = (u, d) => S(add(add(mixPt(c.e0, c.e1, u), [(c.sh[0] - c.e0[0]), (c.sh[1] - c.e0[1])], d), c.n, d * .2)); return small ? zig(pt, 3, .3, .07, .035 * k, M.shawlPat) : zig(pt, 4, .2, .06, .036 * k, M.shawlPat) + zig(pt, 4, .46, .06, .036 * k, M.shawlPat); };
  const wings = (L) => { if (!L.length) return ""; let s = ""; for (const c of L) s += (tiny ? "" : fr((u) => S(mixPt(c.e0, c.e1, u)), small ? 4 : 6, .17, c.side + 4)) + strokeLine(c.top ? c.O : c.D, lw * 2, INK); for (const c of L) s += fillPath(c.D, M.shawl) + clipPath(c.D, fillPath(curve([c.e1, c.e0, add(c.e0, c.n, -.16), add(c.e1, [c.sh[0] - c.e1[0], c.sh[1] - c.e1[1]], .5)].map(S)), M.shawlD, .5) + (tiny ? "" : wingZ(c))); return s; };
  const inner = fillPath(curve([[-.9, .8], [-.3, 1.0], [-.24, 1.5], [-.2, 2.2], [-1.3, 2.2]].map(Z)), M.shawlD, .62) + (small ? "" : fillPath(curve([SQ(0, .55), SQ(.25, .6), SQ(.5, .62), SQ(.75, .6), SQ(1, .55), SQ(1, .74), SQ(.75, .78), SQ(.5, .8), SQ(.25, .78), SQ(0, .74)], [0, 4, 5, 9]), M.shawlD, .55)) + (tiny ? zig(SQ, 4, .7, .06, .05 * k, M.shawlPat) : zig(SQ, small ? 6 : 8, .58, .045, .036 * k, M.shawlPat) + zig(SQ, small ? 6 : 8, .82, .045, .036 * k, M.shawlPat));
  const low = cloth.filter((c) => !c.top), high = cloth.filter((c) => c.top); let shawl = (tiny ? "" : fr((u) => SQ(lerp(.02, .98, u), .985), small ? 9 : 15, .22, 1)) + (low.length ? strokeLine(low.map((c) => c.D).join(""), lw * 2, INK) : "") + strokeLine(SD, lw * 2, INK) + wings(low).replace(new RegExp(`<path[^>]*stroke="${INK}" stroke-width="${R1(lw * 2)}"[^>]*/>`, "g"), "") + fillPath(SD, M.shawl) + clipPath(SD, inner);
  if (view !== "back" && !tiny) shawl += brush([[.17, .78], [.1, 1.1], [-.04, 1.5], [-.2, 1.84]].map(Z), [.5, 1, 1, .3].map((v) => v * lw * .85), INK) + (small ? "" : brush([[-.3, 1.0], [-.4, 1.3], [-.42, 1.55]].map(Z), [.1, 1, .1].map((v) => v * li * 1.2), mix(M.shawlD, INK, .45)));
  // neck and the rolled collar of the shawl
  const n0 = [0, .3], n1 = B([0, .82]), nw = .13, neck = curve([add(n0, [-nw, 0]), add(n1, [-nw * 1.1, 0]), add(n1, [nw * 1.1, 0]), add(n0, [nw, 0])].map(S), [0, 1, 2, 3]), roll = view === "back" ? [[-.3, .76], [-.22, .58], [0, .52], [.2, .58], [.28, .76], [.1, .84], [-.12, .84]] : [[-.32, .78], [-.25, .6], [-.13, .6], [0, .7], [.13, .6], [.23, .6], [.3, .78], [.14, .88], [-.02, .92], [-.18, .89]], RD = curve(roll.map(Z), view === "back" ? [] : [2, 4]);
  const nk = fillPath(neck, M.skin) + clipPath(neck, fillPath(curve([[-.2, .2], [.2, .2], [.2, .52], [.02, .56], [-.2, .66]].map(S)), M.skinS, .75)) + strokeLine(neck, lw, INK), collar = fillPath(RD, M.shawl) + clipPath(RD, fillPath(curve([[-.34, .8], [-.1, .8], [.3, .74], [.3, 1], [-.34, 1]].map(Z)), M.shawlD, .5)) + strokeLine(RD, lw, INK);

  const roll0 = (st.headRoll ?? 0) + (Q.roll ?? 0) * f + lerp(0, (SP[0][0] - SP[1][0]) * 14 * f, run);
  Object.assign(at, { headAt: { x: st.x, y: st.y + (bob - br * .6) * k, k, roll: roll0, yaw: (Q.yaw ?? 30) * f, bodyYaw: (Q.yaw ?? 30) * f, ...(Q.pitch ? { pitch: Q.pitch } : {}) }, neck: S(B([0, .7])), chest: Z([0, 1.2]), waist: Z([0, 1.9]), hem: [Z(gl[6]), Z(gr[6])], sole: st.y + (pose === "lampLow" ? 3.56 : 4.55) * k });
  if (Q.lamp) { const q = Array.isArray(Q.lamp) ? st.lamp ?? mixPt(at.handL, at.handR, .5) : at[`hand${ownB}`]; at.lamp = { x: q[0], y: q[1] + (Array.isArray(Q.lamp) ? .1 * k : .06 * k) }; }
  return { back: "", front: behind + legs + gown + sleeves + shawl + nk + collar, hands: top + wings(high) + hands, at };
}
