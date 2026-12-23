// Hoichi: PEOPLE TOGETHER (A3, 23 Dec 2026): the pairs whose hands meet. One scene() of the movement base, so every arm lies in front of or behind the other body by its real depth. Hoichi = A2 (ho-hoichi.mjs), boy and priest = A3.
// ============================== USAGE ==============================
//   import * as T from "./folklore/cast/ho-together.mjs";      per frame: HO.resetIds(); resetIds() (base/figure.mjs); HO.mood(...); then  const f = T.hangOn({ x, y, k, t, u ... })  -> { svg, at: { hoichi, boy, priest }, notes }
//   x, y, k, yaw = HOICHI's head centre and scale (the anchors of HP.VIEWS; wristWipe: his wrist). The others stand by themselves where the hands reach; shift them with o.boyAt / o.priestAt = [px, py] (their head anchor of the plan; x is taken, the height comes from the body).
//   o.hoichi = more options for hoichi() (write, writeCheek, wet, bandage, rest, washOff, head: { expr .. }, lute ..)      o.boy / o.priest = more options for boy() / priest() (head: { expr, u, look, talk .. }, tears, wet)      light: { kind, from, a }
//   paintBoth   (18)  { priestAt, boyAt, hoichi: { write }, priestTo, boyTo [px, py] (default: the front edge of the writing), stroke }     both kneel and paint; k 270 (view A) and 420 (B)
//   tickle      (19, 20) { u 0..1 (19: the brush touches, he jumps and laughs), on: "ear" | "cheek", v 0..1 (20: the way down the cheek), wave 0..1 (20: the boy waves it off first) }
//   drag        (16)  { phase (steps; default from t), yaw -60, lean 12 }  the feet slide 600 px/s at k 185: graves travel = 600 * t       they run to the left, x, y = his head
//   wristWipe   (17A) { x, y (his wrist), k 900, wipe 0..1 (two strokes, the print goes), back 0..1 (0-.42 the cloth moves away, from .3 on it comes up again from inside, wetter) }
//   hugMorning  (30)  { u 0..1 (the boy's arms close), v 0..1 (the priest wipes his eye) }     hoichi: { bandage: 1 } is set
//   hangOn (36), strokeHead (37), handOff (37) = ONE picture that runs on: beg({ tug 0..1, stroke 0..1, off 0..1, rainArm: [right, up, near] hh from his chest = where the bare hand lies in the rain (36, only with washOff) }); hangOn = beg({ tug }), strokeHead({ u }) = beg({ stroke: u }), handOff({ u }) = beg({ stroke: 1, off: u }). u 0 of each = the end of the one before
//        off: 0-0.3 his hand finds the small one, 0.3-0.75 takes it off the sleeve and leads it back to the boy's chest, then lets go
// ===================================================================
import * as HO from "../../legend-ho-look.mjs";
import { scene, reach, within, solved, surf } from "../base/figure.mjs";
import { hoichi, hoichiState, both } from "./ho-hoichi.mjs";
import { boy, boyBuild, makeBoy } from "./ho-boy.mjs";
import { priest, priestBuild, makePriest } from "./ho-priest.mjs";
import { hanging, blendReach } from "../base/moves.mjs";
import { hand, arm, taperLine, path, sample, tubePts, mixc, f1, uid, clamp, lerp, INK } from "../base/limbs.mjs";
import { add, sub, mul, unit, mv, Ry } from "../../kit/skeleton.mjs";
import { soft, X, Hh, HD, pointsOf, ltOf, slim, bareHands, softWrist } from "./ho-people-kit.mjs";
const { M, E } = HO, L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), sdOf = (S) => (S === "L" ? 1 : -1);
const go = (st, S, r, soft_) => { const q = within(st, S, r, soft_); reach(st, S, q.p, q); return q; };
// Hoichi in his pose + others(q) -> { people, solids, front(cam) }; drawn once in skin, and once more alone in glass when he wears the writing
function together(o, pose, own, others) {
  const st = { x: 540, y: 900, k: 250, yaw: 0, t: 0, light: o.light, ...o, ...own, ...(o.hoichi ?? {}), head: { ...(own.head ?? {}), ...(o.hoichi?.head ?? {}) } }; let at = {}, notes = [], last = [];
  const r = both(st, (P) => { const q = hoichiState(P, pose, st), more = others(q, st); if (P.gl) return scene([q.st], q.solids, q.cam); for (const p of [q.st, ...more.people]) p._cam = q.cam; last = [q.st, ...more.people]; [q.st, ...more.people].forEach((p) => softWrist(p)); [q.st, ...more.people].forEach(bareHands); const s = scene([q.st, ...more.people], [...rebag(q, P, pose, { ...st, pull: more.pull }), ...(more.solids ?? []), ...(more.things?.(q.cam) ?? [])], q.cam); notes = s.notes; const h = P.opt.head; for (const p of [q.st, ...more.people]) at[p === q.st ? "hoichi" : p.P.id] = pointsOf(p, q.cam); if (h) at.hoichi = { ...h.at, ...at.hoichi, head: { x: st.x, y: st.y, k: st.k } }; at.contact = more.contact && q.cam.px(more.contact).slice(0, 2); return { svg: s.svg + (more.front?.(q.cam) ?? "") }; });
  const svg = slim(r.svg); return { svg, back: "", front: svg, hands: "", ears: r.ears, at, notes, people: last };
}
// A2's wide sleeve hangs from the forearm as hoichiState() left it: an arm that got a new place here gets its pocket again from the same function
function rebag(q, P, pose, st) {
  const S = q.st, J = solved(S).J, cam = q.cam, arms = {}; for (const Q of ["L", "R"]) { const h = S.hands[Q]; if (!h?.target) continue; const g = Q === "L" ? 1 : -1, v = mv(Ry(-(S.yaw ?? 0)), sub(J["elbow" + Q], mul(add(J["shoulder" + Q], J["wrist" + Q]), 0.5))), p = cam.px(h.target), z = Math.max(0.08, h.aim[2]); arms["arm" + Q] = { to: [p[0], p[1]], z: h.target[2] - J.chest[2], aim: [h.aim[0] * 0.15 / z, -h.aim[1] * 0.15 / z], palm: h.palm, hand: (h.u ?? 0) > 0.5 ? h.to ?? h.pose : h.pose, pole: [v[0] * g, v[1], v[2]] }; }
  const bags = hoichiState(P, pose, { ...st, ...arms }).solids.filter((b) => /\.bag[LR]$/.test(b.id)); return [...q.solids.filter((b) => !/\.bag[LR]$/.test(b.id)), ...bags];
}
const worldX = (cam, at, d) => (at ? (at[0] - cam.x) / cam.k : d);
const kid = (o, q, c) => ({ t: o.t ?? 0, seed: 0, light: o.light, ...c, ...(o.boy ?? {}), head: { ...(c.head ?? {}), ...(o.boy?.head ?? {}) }, cam: q.cam, k: q.cam.k * 0.92, P: makeBoy() });
const old = (o, q, c) => ({ t: o.t ?? 0, seed: 0, light: o.light, ...c, ...(o.priest ?? {}), head: { ...(c.head ?? {}), ...(o.priest?.head ?? {}) }, cam: q.cam, k: q.cam.k, P: makePriest() });

// ---------- 18: three figures, nobody reaches round anybody: Hoichi lies under them, the two brushes find his skin
export function paintBoth(o = {}) {
  const k = o.k ?? 270, x = o.x ?? 540, y = o.y ?? 860, t = o.t ?? 0, w = o.hoichi?.write ?? 0.4, h = hoichi("kneel", { x, y, k, yaw: o.yaw ?? 0, t, wear: "loin", light: o.light, ...(o.hoichi ?? {}), head: { expr: "calm", ...(o.hoichi?.head ?? {}) } }), A = h.at, mix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  const pt = o.priestTo ?? (w < 0.31 ? (w < 0.23 ? mix(A.wristR, A.elbowR, clamp((w - 0.08) / 0.15)) : mix(A.elbowR, A.shoulderR, clamp((w - 0.23) / 0.08))) : mix(A.shoulderR, [A.neck[0] - 0.12 * k, A.neck[1] + 0.62 * k], clamp((w - 0.31) / 0.14))), bt = o.boyTo ?? mix([A.shoulderL[0] - 0.12 * k, A.shoulderL[1] + 0.32 * k], [A.neck[0] + 0.16 * k, A.neck[1] + 0.95 * k], clamp((w - 0.2) / 0.5));
  const pa = o.priestAt ?? [x - 1.22 * k, y - 0.22 * k], ba = o.boyAt ?? [x + 1.15 * k, y + 0.44 * k], p = priest("paint", { x: pa[0], y: pa[1], k: o.priestK ?? 0.93 * k, yaw: 50, t, light: o.light, to: pt, stroke: o.stroke ?? 0.08, ...(o.priest ?? {}) }), b = boy("paint", { x: ba[0], y: ba[1], k: o.boyK ?? 0.92 * k, yaw: -48, t, light: o.light, to: bt, stroke: o.stroke ?? 0.09, ...(o.boy ?? {}) }), svg = h.svg + p.svg + b.svg;
  return { svg, back: "", front: svg, hands: "", ears: h.ears, at: { hoichi: A, priest: p.at, boy: b.at, tipPriest: pt, tipBoy: bt } };
}
// ---------- 19, 20: the brush at the bare ear
export function tickle(o = {}) {
  const k = o.k ?? 400, x = o.x ?? 420, y = o.y ?? 900, t = o.t ?? 0, u = soft(0, 1, o.u ?? 1), v = clamp(o.v ?? 0), shake = Math.sin(t * 13) * u, hop = Math.sin(Math.PI * clamp((o.u ?? 1) * 1.15)) * 0.07 * k, cheek = o.on === "cheek", wv = o.wave ?? 0;
  const h = hoichi("kneel", { x: x - 0.05 * k * u, y: y - hop + 0.006 * k * shake, k, yaw: o.yaw ?? 16, t, wear: "loin", light: o.light, write: 0.9, writeCheek: 0, ...(o.hoichi ?? {}), head: { expr: { from: "calm", to: "laugh", u }, roll: -9 * u + 0.8 * shake, pitch: -4 * u, ...(o.hoichi?.head ?? {}) } }), A = h.at, e = A.earL, c = [lerp(A.eyeL[0], e[0], 0.58), A.eyeL[1] + 0.13 * k], j = [lerp(A.mouth[0], e[0], 0.72), A.mouth[1] + 0.03 * k], to = o.boyTo ?? (cheek ? [lerp(c[0], j[0], v), lerp(c[1], j[1], v)] : [e[0] + 0.035 * k, e[1] + 0.02 * k]), ba = o.boyAt ?? [x + 0.95 * k, y + 0.28 * k];
  const b = boy(wv > 0 ? "wave" : "paint", { x: ba[0], y: ba[1], k: o.boyK ?? 0.86 * k, yaw: -50, t, light: o.light, to, u: wv, stroke: cheek ? 0.05 : 0.025, rate: cheek ? 1.5 : 2.6, dir: [0.42, 0.9, 0.1], grip: 0.78, ...(o.boy ?? {}), head: { ...(cheek && !wv ? { expr: "busy" } : { expr: { from: "proud", to: "laugh", u } }), ...(o.boy?.head ?? {}) } }), svg = h.svg + b.svg;
  return { svg, back: "", front: svg, hands: "", ears: h.ears, at: { hoichi: A, boy: b.at, tip: to } };
}
// ---------- 16: he pulls him along with both hands
export function drag(o = {}) {
  const t = o.t ?? 0, ph = o.phase ?? t / 0.62, yaw = o.yaw ?? -60, jerk = 0.05 * Math.sin(ph * Math.PI * 4);
  return together({ ...o, yaw }, "run", { phase: ph * 0.775 + 0.2, stride: 1.28, lead: "L", wet: 1, head: { yaw: 30 + 6 * Math.sin(t * 2.1), roll: 7, expr: "listen" }, ...(o.lute === undefined ? {} : { lute: o.lute }) }, (q) => {
    const st = q.st, J = solved(st).J, bx = worldX(q.cam, o.boyAt, -1.72), c = kid(o, q, { yaw: -52, move: 1, pos: [bx, 0, 0.42], speed: 1.08, head: { yaw: -66, pitch: 2, expr: "scared", look: [-1.4, 0] }, wet: 1 }), b = boyBuild("run", { ...c, brush: false }).people[0]; b.pose = { ...b.pose, bend: (b.pose.bend ?? 0) + 5, pitch: (b.pose.pitch ?? 0) + 7, twist: 22, head: { ...b.pose.head, yaw: clamp((b.pose.head?.yaw ?? 0) - 24, -78, 78) } }; b._s = null;
    const bj = solved(b).J, G = add(L3(bj.chest, J.shoulderL, 0.47), [0.02 + jerk, -0.34 + 0.4 * jerk, 0.3]), h = go(st, "L", { p: G, aim: unit([-0.95, -0.25, 0.1]), palm: [0.1, -1, 0.3], pose: "relax", pole: [0.3, -1, 0.2] });
    go(b, "L", { p: add(h.p, [-0.13, 0.05, 0.05]), aim: unit([0.75, 0.5, -0.1]), palm: unit([0.2, -0.7, -0.6]), pose: "grip", pole: [1, -0.5, 0.2] }); go(b, "R", { p: add(h.p, [-0.27, -0.08, 0.0]), aim: unit([0.9, 0.35, 0.1]), palm: unit([0.1, 0.8, 0.5]), pose: "grip", pole: [-0.5, -0.8, 0.9] });
    return { people: [b], contact: h.p };
  });
}
// ---------- 30: morning
export function hugMorning(o = {}) {
  const u = soft(0, 1, o.u ?? 1), t = o.t ?? 0, sq = 0.02 * Math.sin(t * 2.6);
  return together(o, "sit", { bandage: 1, lute: false, head: { yaw: 6, roll: 5 * u, expr: "joy" } }, (q) => {
    const st = q.st, bx = worldX(q.cam, o.boyAt, 0.86) , B = boyBuild("hug", { ...kid(o, q, { yaw: -62, kneel: 30, pos: [Math.max(0.72, Math.min(bx, 0.95)), 0, 0.36], tears: 0.35, head: { yaw: -30, roll: -13, pitch: 2, expr: "hugHappy" } }), cam: null }).people[0], Hf = surf(st, st.P.prop.hip + 0.6, 6, 0.1), Hb = surf(st, st.P.prop.hip + 0.75, 160, 0.12);
    for (const [S, g, a] of [["L", Hf, [-0.95, 0.05, 0.1]], ["R", Hb, [-0.9, 0.1, -0.35]]]) { const r = within(B, S, { p: add(g.p, [sq, 0, 0]), aim: unit(a), palm: mul(g.n, -1), pose: "chest", pole: S === "L" ? [0.7, -0.9, 0.1] : [0.9, -0.4, -0.3] }); u < 1 ? blendReach(B, S, hanging(B, S), r, u, { arc: 0.03 }) : reach(B, S, r.p, r); }
    // his left arm lies round the small back, his right hand on the boy's arm
    const bk = surf(B, B.P.prop.shoulder - 0.22, 176, 0.09), rL = within(st, "L", { p: bk.p, aim: unit([0.85, -0.3, 0.35]), palm: mul(bk.n, -1), pose: "chest", pole: [0.8, -0.6, -0.5] }); u < 1 ? blendReach(st, "L", { ...st.hands.L, p: st.hands.L.target }, rL, u, { arc: 0.12, via: [0.25, 0.1, -0.2] }) : reach(st, "L", rL.p, rL);
    const people = [B]; if (o.priest !== false) { const px = worldX(q.cam, o.priestAt, -1.12), P = priestBuild("laugh", { ...old(o, q, { yaw: 46, low: 0.92, u: o.v ?? 1, hand: "R", pos: [Math.min(px, -1.24), 0, -0.16], talk: 0.5 + 0.5 * Math.sin(t * 9), head: { yaw: 40, pitch: 5, expr: "relief" } }), cam: null }).people[0], J = solved(st).J; go(P, "L", { p: add(J.shoulderR, [0.2, 0.16 + 0.03 * Math.abs(Math.sin(t * 5)), -0.16]), aim: unit([0.85, -0.12, 0.35]), palm: [0, -1, 0.1], pose: "cover", pole: [0.2, -1, -0.5] }); people.push(P); }
    return { people };
  });
}
// ---------- 36, 37: the boy hangs on his sleeve; he strokes the small head; he takes the small hand off
export function beg(o = {}) {
  const t = o.t ?? 0, s = clamp(o.stroke ?? 0), f = clamp(o.off ?? 0), tug = (o.tug ?? 0.5) * (1 - soft(0, 0.3, s)), pull = 0.5 + 0.5 * Math.sin(t * 5.2), a = tug * pull, sIn = soft(0, 0.4, s), sTo = soft(0.42, 1, s), f1_ = soft(0, 0.3, f), f2 = soft(0.3, 0.76, f), f3 = soft(0.78, 1, f);
  const pose = s > 0 ? { from: "stand", to: "stroke", u: sIn } : "stand";
  return together({ yaw: 34, ...o }, pose, { bandage: 1, lean: 1.5 * a, lute: o.lute ?? { broken: 1, back: 1 }, head: { roll: 3 * a, pitch: -7 * (1 - sIn) + (f > 0 ? 3 * (1 - f3) : 2 * sIn), expr: s <= 0 && f <= 0 ? "listen" : "tender" } }, (q) => {
    const st = q.st, bx = worldX(q.cam, o.boyAt, 1.12) + 0.07 * a, calm = sIn; let sl = [0, 0, 0];
    const b = boyBuild("hang", { ...kid(o, q, { yaw: -52, pos: [bx + 0.12, 0, 0.55], tug: a, calm, tears: 1, talk: s > 0 ? 0 : 0.5 + 0.5 * Math.sin(t * 8.3), head: { yaw: -34, expr: f > 0.2 ? { from: "beg", to: "given", u: 1 } : { from: "beg", to: "given", u: sIn } }, wet: o.wet ?? 0.7 }), cam: null }).people[0], bj = () => solved(b).J;
    // his LEFT hand (the side of the boy) does everything: rest, up onto the small head, down to the small hand; the right arm hangs. The boy holds the hanging cloth of that sleeve
    const low = { p: add(solved(st).J.chest, X(st, [0.62, -0.95, 0.42])), aim: unit(X(st, [0.25, -0.75, 0.6])), palm: unit(X(st, [-0.6, -0.3, -0.7])), pose: "rest", pole: [0.9, -0.8, -0.2] }, top = (v) => ({ p: Hh(b, [lerp(-0.02, 0.12, v), lerp(0.57, 0.54, v), lerp(0.2, -0.16, v)]), aim: unit([0.9, lerp(0.05, -0.3, v), 0.25]), palm: unit([lerp(-0.15, 0.25, v), -1, 0]), pose: "cover", pole: [0.35, -0.9, 0.5] });
    const rR = hanging(st, "R", { fwd: 0.1, bend: 0.2 }), wet = o.hoichi?.washOff !== undefined || o.washOff !== undefined ? 1 - sIn : 0, ro = o.rainArm ?? [1.42, -0.34, 0.62], rain = { p: add(solved(st).J.chest, [ro[0], ro[1] + 0.03 * Math.sin(t * 1.4), ro[2]]), aim: unit([0.95, 0.12, 0.25]), palm: unit([-0.1, 1, 0.45]), pose: "palm", pole: o.rainPole ?? [0.5, -1, 0.3] };   // 36: his free arm lies open in the rain before him, the marks run off it
    if (wet >= 1) go(st, "R", rain); else if (wet > 0) blendReach(st, "R", within(st, "R", rain), rR, 1 - wet, { arc: 0.03 }); else reach(st, "R", rR.p, rR); if (sIn <= 0) go(st, "L", low); else if (sIn < 1) blendReach(st, "L", within(st, "L", low), within(st, "L", top(0)), sIn, { arc: 0.12, via: [-0.42, 0.42, 0.35], aimVia: [0.3, 0.5, 0.4] }); else go(st, "L", top(sTo));
    const hold = () => { const Z = solved(st).J; return add(L3(Z.elbowL, Z.wristL, lerp(0.35, 0.02, sIn)), [0.05 * a - 0.05 * sIn, -0.62 + 0.24 * wet - 0.03 * a - 0.14 * sIn, 0.14]); }; sl = hold();
    const gL = { p: add(sl, [0.06, -0.05, 0.06]), aim: unit([-0.7, 0.6, 0.1]), palm: unit([-0.5, -0.1, -0.85]), pose: "grip", pole: [1.2, -0.5, 0.5] }, gR = { p: add(sl, [-0.06, -0.24, 0]), aim: unit([-0.75, 0.55, 0.15]), palm: unit([-0.2, 0.1, -1]), pose: "grip", pole: [0.6, -1, 0] }, home = { p: add(solved(b).J.chest, X(b, [0.1, -0.42, 0.42])), aim: unit(X(b, [-0.75, 0.5, 0.3])), palm: unit(X(b, [0, 0, -1])), pose: "relax", pole: [0.7, -1, 0] };
    const wl = within(b, "L", gL), wr = within(b, "R", gR); f2 > 0 ? (f2 < 1 ? blendReach(b, "L", wl, within(b, "L", home), f2, { arc: 0.03, via: [0.02, -0.05, 0.22] }) : go(b, "L", home)) : reach(b, "L", wl.p, wl); const fr = soft(0.5, 0.95, f); fr > 0 ? blendReach(b, "R", wr, hanging(b, "R", { fwd: 0.2, bend: 0.6 }), fr, { arc: 0, via: [0.1, 0, 0.15] }) : reach(b, "R", wr.p, wr);
    if (f > 0) { const h = b.hands.L, sm = { p: add(h.target, [-0.04, 0.08, 0.12]), aim: unit([0.7, -0.6, 0.2]), palm: unit([0.1, -0.5, -0.85]), pose: "grip", pole: [0.6, -0.9, 0.1] }; if (f1_ < 1) blendReach(st, "L", within(st, "L", top(1)), within(st, "L", sm), f1_, { arc: 0.02, via: [-0.62, 0.1, 0.4] }); else go(st, "L", sm); }
    return { people: [b], contact: sl, pull: { L: { p: add(sl, [0.0, -0.36, 0.05]), w: 1 - f2 } } };
  });
}
export const hangOn = (o = {}) => beg({ ...o, tug: o.tug ?? o.u ?? 0.8 });
export const strokeHead = (o = {}) => beg({ ...o, stroke: o.u ?? 1 });
export const handOff = (o = {}) => beg({ ...o, stroke: 1, off: o.u ?? 1 });

// ---------- 17A: his wrist, very big, in the old man's cloth
const PRINT = [[[0.5, -1.2], [0.49, -0.65], [0.45, -0.15], [0.37, 0.3]], [[0.27, -1.2], [0.26, -0.6], [0.21, -0.05], [0.11, 0.46]], [[0.04, -1.2], [0.03, -0.65], [-0.02, -0.15], [-0.1, 0.26]]], THUMB = [[0.0, 1.25], [0.07, 0.96], [0.2, 0.83], [0.4, 0.76]];   // [along the arm hh (+ = toward the elbow), across -1..1]: three thick iron fingers from above, the thumb from below, all with heavy pointed tips
export function wristWipe(o = {}) {
  const x = o.x ?? 540, y = o.y ?? 1010, k = o.k ?? 900, t = o.t ?? 0, wp = clamp(o.wipe ?? 0), bk = clamp(o.back ?? 0), lt = ltOf(o.light ?? { from: [900, 1420] }, x), lw = Math.max(5, 0.0095 * k), sc = k / 900, SK = { f: M.skin, s: M.skinS, l: M.skinL }, PS = { f: mixc(M.skin, M.skinL, 0.12), s: M.skinS, l: M.skinL }, tr = 1.5 * Math.sin(t * 7.3) * sc + 1.2 * Math.sin(t * 3.1) * sc, W0 = [x - 0.12 * k + tr * 0.4, y - 0.015 * k + tr], EL = [x + 0.95 * k, y + 0.34 * k], dx = EL[0] - W0[0], dy = EL[1] - W0[1], l = Math.hypot(dx, dy), e = [dx / l, dy / l], n = [-e[1], e[0]], hw = (a) => 0.128 * k * (1 + 0.4 * clamp(a - 0.1) - 0.12 * clamp(0.3 - a));
  const at = (a, b) => [W0[0] + e[0] * (a + 0.16) * k + n[0] * b * hw(a + 0.1), W0[1] + e[1] * (a + 0.16) * k + n[1] * b * hw(a + 0.1)], id = uid("w"), SL = { f: M.plum, d: M.plumD, l: M.plumL };
  // his forearm and hand
  const edge = [-0.3, -0.1, 0.1, 0.35, 0.6, 0.85], AR = [...edge.map((a) => at(a, -1)), ...edge.slice().reverse().map((a) => at(a, 1))], ad = path(AR), H = hand("rest", { x: at(-0.17, 0)[0], y: at(-0.17, 0)[1], ang: Math.atan2(e[1], e[0]) * 180 / Math.PI + 4, side: -1, k, len: 0.5, skin: SK, w: lw, lt, fdir: Math.atan2(e[1], e[0]) * 180 / Math.PI });
  const forearm = `<path d="${ad}" fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"/>` + H.svg + `<clipPath id="${id}"><path d="${ad}"/></clipPath><path d="${ad}" fill="${mixc(SK.f, SK.s, 0.62)}"/><g clip-path="url(#${id})"><path d="${path([...edge.map((a) => at(a - 0.02, -1.3)), ...edge.slice().reverse().map((a) => at(a, 0.45))])}" fill="${SK.f}"/><path d="${path([at(0.05, -0.75), at(0.35, -0.78), at(0.62, -0.72), at(0.35, -0.55)])}" fill="${SK.l}" opacity=".55"/>`;
  // the print: widths in hh; grown = how far it has come up; clipped where the cloth has already been
  const mark = (g, wetr) => { const bar = (L, wd, sd) => { const P = sample(L.map(([a, b]) => at(a + 0.004 * Math.sin(b * 9 + sd), b)), 5); return path(tubePts(P, (v) => wd * k * g * (0.86 + 0.14 * Math.sin(v * 9 + sd * 2)) * (v > 0.62 ? Math.max(0.03, 1 - ((v - 0.62) / 0.38) ** 1.5) : 1), { tip: false })); }, B = [...PRINT.map((L, i) => bar(L, 0.07, i)), bar(THUMB, 0.05, 5)], palm = path([[0.6, -1.3], [0.38, -0.94], [0.15, -0.94], [-0.08, -1.3]].map(([a, b]) => at(a, b)));
    let s = [...B, palm].map((d) => `<path d="${d}" fill="${E.deep}" stroke="${mixc(M.skinS, E.deep, 0.4)}" stroke-width="${f1(0.012 * k)}"/>`).join("") + [...B, palm].map((d) => `<path d="${d}" fill="${E.deep}"/>`).join("");
    for (const [i, L] of PRINT.entries()) { const P = L.slice(0, 3).map(([a, b]) => at(a + 0.026, b)); s += taperLine(P, 0.011 * k * g, { col: E.deepLit, a: 0.5, b: 0.6, op: 0.85 }); if (wetr > 0.05) { const z = wetr * (0.55 + 0.4 * HO.hash(i * 3 + 1)), q = L[3], P2 = [at(q[0], q[1] - 0.25), at(q[0] - 0.01, lerp(q[1], 1.05, z * 0.6)), at(q[0] - 0.02, lerp(q[1], 1.05, z))]; s += taperLine(P2, 0.024 * k, { col: E.deep, a: 0, b: 0.7 }); } } return s; };
  // the cloth's way: stroke 1 over the upper half, back in an arc, stroke 2 over the lower half
  const c1 = soft(0.04, 0.44, wp), c2 = soft(0.56, 0.96, wp), lift = Math.sin(Math.PI * clamp((wp - 0.44) / 0.12)), a0 = 0.56, a1 = -0.34, ca = wp < 0.5 ? lerp(a0, a1, c1) : lerp(a0, a1, c2), cb = wp < 0.44 ? -0.5 : wp > 0.56 ? 0.35 : lerp(-0.5, 0.35, (wp - 0.44) / 0.12), cur = wp > 0.44 && wp < 0.56 ? lerp(a1, a0, soft(0.44, 0.56, wp)) : ca, gone = soft(0, 0.42, bk);
  let print = ""; if (bk > 0.01) print = bk > 0.3 ? mark(0.12 + 0.88 * soft(0.3, 0.95, bk), soft(0.5, 1, bk)) : ""; else if (wp < 0.97) { const ci = uid("c"), box = (a, b0, b1) => path([[...at(-0.6, b0), 1], [...at(a, b0), 1], [...at(a, b1), 1], [...at(-0.6, b1), 1]]); print = `<clipPath id="${ci}"><path d="${box(lerp(a0, a1 - 0.1, c1) + 0.02, -1.4, 0.02)}"/><path d="${box(lerp(a0, a1 - 0.1, c2) + 0.02, 0.0, 1.4)}"/></clipPath><g clip-path="url(#${ci})">${mark(1, 0.2)}</g>`; }
  const wetSkin = wp > 0.1 || bk ? taperLine([at(0.6, -0.4), at(0.2, -0.5), at(-0.15, -0.35)], 0.014 * k, { col: SK.l, op: 0.7 }) : "";
  // cuff of his own sleeve at the right edge
  const cf = [at(0.62, -1.45), at(0.6, -0.4), at(0.6, 0.5), at(0.64, 1.6), at(1.3, 2.2), at(1.3, -2)], sleeve = `<path d="${path(cf)}" fill="${M.ochreD}" stroke="${INK}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"/><path d="${path([at(0.66, -1.35), at(0.64, -0.4), at(0.64, 0.35), at(1.3, 0.8), at(1.3, -1.9)])}" fill="${M.ochre}"/>` + [[0.67, -0.9, 1.1, -1.1], [0.67, 0.1, 1.05, 0.3]].map(([a, b, c, d]) => taperLine([at(a, b), at((a + c) / 2, (b + d) / 2 + 0.1), at(c, d)], lw * 0.8, { a: 0.1, b: 0.7, col: mixc(M.ochreD, INK, 0.35) })).join("");
  // the old man's left hand carries the wrist from below: palm under, thumb over
  const lh = [x - 0.33 * k, y + 0.36 * k + tr], LH = hand("palm", { x: lh[0], y: lh[1], ang: -32, side: 1, k, len: 0.52, skin: PS, w: lw, lt, fdir: -62 }), LA = arm({ from: [lh[0] - 0.62 * k, lh[1] + 1.05 * k], to: lh, elbow: [lh[0] - 0.32 * k, lh[1] + 0.52 * k], k, lw, widths: [0.22, 0.23, 0.24, 0.24], cloth: SL, lt, cuff: 0.05 });
  // the right hand on the cloth, from above
  const cp0 = at(cur, cb), cp = [lerp(cp0[0], x + 0.12 * k, gone), lerp(cp0[1] - 0.09 * k * lift, y - 1.25 * k, gone)], rh = [cp[0] - 0.02 * k, cp[1] - 0.31 * k], RH = hand("cover", { x: rh[0], y: rh[1], ang: 68, side: 1, k, len: 0.52, skin: PS, w: lw, lt, fdir: 82 }), RA = arm({ from: [rh[0] - 0.12 * k, rh[1] - 1.3 * k], to: rh, elbow: [rh[0] - 0.08 * k, rh[1] - 0.6 * k], k, lw, widths: [0.23, 0.235, 0.24, 0.235], cloth: SL, lt, cuff: 0.05 });
  const sw = Math.sin(wp * 40) * 0.01, C = (a, b) => [cp[0] + e[0] * a * k + n[0] * b * k, cp[1] + e[1] * a * k + n[1] * b * k], clothP = [[-0.2, -0.15], [-0.05, -0.19], [0.13, -0.17], [0.23, -0.08], [0.21, 0.07], [0.25, 0.19 + sw], [0.1, 0.16], [-0.02, 0.23 - sw], [-0.14, 0.17], [-0.25, 0.2 + sw], [-0.21, 0.04]], cd = path(clothP.map(([a, b]) => C(a, b))), ic = uid("k"), dirt = Math.max(c1 * 0.7, c2);
  const cloth = `<path d="${cd}" fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"/><clipPath id="${ic}"><path d="${cd}"/></clipPath><path d="${cd}" fill="${M.clothD}"/><g clip-path="url(#${ic})"><path d="${cd}" fill="${M.cloth}" transform="translate(${f1(0.02 * k * lt)} ${f1(-0.025 * k)})"/>${dirt > 0.02 ? [[-0.12, 0.14, 0.09], [0.06, 0.12, 0.075], [0.18, 0.1, 0.05], [-0.2, 0.05, 0.05]].map(([a, b, r], i) => { const q = C(a, b); return `<path d="${path(Array.from({ length: 8 }, (_, j) => { const z = j / 8 * Math.PI * 2, rr = r * k * dirt * (0.75 + 0.5 * HO.hash(i * 9 + j)); return [q[0] + Math.cos(z) * rr, q[1] + Math.sin(z) * rr * 0.7]; }))}" fill="${E.deep}" opacity=".78"/>`; }).join("") : ""}</g>` + [[[-0.1, -0.12], [-0.14, 0.02], [-0.12, 0.14]], [[0.08, -0.12], [0.12, 0.02], [0.1, 0.13]], [[0.0, 0.02], [-0.01, 0.1], [0.0, 0.18]]].map((L) => taperLine(L.map(([a, b]) => C(a, b)), lw * 0.75, { a: 0.4, b: 0.5, col: mixc(M.clothD, INK, 0.45) })).join("");
  const svg = LA.svg + LH.under + forearm + wetSkin + print + `</g>` + sleeve + LH.over + (gone < 1 ? cloth + RH.svg + RA.svg : ""); return { svg, back: "", front: svg, hands: "", at: { wrist: W0, print: at(0.1, 0), cloth: cp } };
}
void E; void HD;
