// Jorogumo, board slice p1d = shots 13-17 (SHOT-SPEC-P1.md 225-296, SLICES.md, LIB-NOTES.md; 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, JLK.defs(), captions.
// Grey dawn at the pool: 13 the father probes with the pole (F-WIDE), 14 she rises with his axe (F-RISE, key I6), 15 "Is this yours?" (A her cut-in, B the father on the bank F-BANK),
// 16 the sandal by its strap (the rule + the threat), 17 she sinks, the spider leg slides under after her.
// Frame order: FW.pool back -> swell -> her (cut at FW.waterLine, her own clip) -> veil -> mid -> father -> props -> rings -> front -> light -> grade -> vignette -> grain.
import * as FW from "../../../../tools/svg2d/lib/legend-joro-falls.mjs";
import * as JLK from "../../../../tools/svg2d/lib/legend-joro-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as J from "../../../../tools/svg2d/lib/folklore/cast/jorogumo.mjs";
import * as JL from "../../../../tools/svg2d/lib/folklore/cast/jorogumo-legs.mjs";
import * as JP from "../../../../tools/svg2d/lib/legend-joro-props.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const F30 = 1 / 30, HH = 25.5, A = FW.ANCHORS;
const rot2 = (p, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };

const dad = preset("man-woodcutter", { owner: "dad" });
const AD = actor(dad, { dir: 1 });

// reframe (SLICES.md): a shifted / scaled framing of a named view; P plan cm (3 numbers), px the screen target
const reframe = (v, sc, P, px) => { const w = { ...v, F: v.F * sc }, q = KW.camera(w).project(P); return { ...w, cx: w.cx + px[0] - q.x, cy: w.cy + px[1] - q.y }; };
const plus = (P, d) => [P[0] + d[0], P[1] + d[1], P[2] + d[2]];
// F-RISE with a push about the water point she stands at (the rise point keeps its px)
const riseView = (sc) => reframe(FW.VIEWS["F-RISE"], sc, A.riseAt, [FW.anchor("F-RISE", "riseAt").x, FW.anchor("F-RISE", "riseAt").y]);
// her face plan point: riseAt + 87 cm up (rise 3.9 hh: head centre 3.4 hh above the water line)
const FACE_P = plus(A.riseAt, [0, 0, 3.4 * HH]);

// ---------------------------------------------------------------- frame pieces
function begin(view, t, th) {
  resetIds(); JLK.resetIds();
  const S = FW.pool(view, t, { dawn: 1, threat: th });
  JP.look.mood(th);
  return S;
}
const finish = (t) => JLK.grade() + JLK.vignette() + JLK.grain(Math.round(t * 30));
const floorLog = (y) => logSurface({ id: "floor", a: [0, y], b: [1080, y] });

// ---------------------------------------------------------------- the father with the pole (13, 14)
// depth(t) cm of the pole tip below the water: -12 (just above) at rest, +30 at each dip (down 8 f, up 10 f)
const dipDepth = (t, dips, rest = -12, peak = 30) => {
  let d = 0;
  for (const c of dips) { const a = (t - c) / (8 * F30), b = (t - c - 8 * F30) / (10 * F30); d = Math.max(d, a <= 0 ? 0 : b <= 0 ? ease(a) : 1 - ease(b)); }
  return rest + (peak - rest) * d;
};
// returns { svg (father + pole), at, tip: { x, y (entry on the water) }, head: [x, y] }; o: { yaw, freezeAt, depth cm, nod }
function dadPole(view, t, o) {
  const q = FW.anchor(view, "fatherBank"), pq = FW.anchor(view, "poleTip");
  const at = { x: q.x, y: q.y, k: q.k, yaw: o.yaw, on: "floor" }, tt = o.freezeAt != null ? Math.min(t, o.freezeAt) : t;
  const rest = AD.rest(tt, { head: { nod: o.nod ?? 8 } });
  let st = { ...rest, Y: o.yaw };
  const hh = (p) => [(p[0] - at.x) / at.k, (at.y - p[1]) / at.k];
  // R hand: a fixed point in front of his chest (the target stays put: the pole angle comes from the tip)
  const HR = [at.x + (o.hand?.[0] ?? 0.80) * at.k, at.y - (o.hand?.[1] ?? 4.3) * at.k];
  const sw = o.sweep ? o.sweep(t) : 0;                                         // tip sweep (cm across the pool)
  const T = [pq.x + sw * pq.s, pq.y + o.depth * pq.s];                                   // the tip (px), below the water by depth cm
  const dv = [T[0] - HR[0], T[1] - HR[1]], dl = Math.hypot(...dv), d = [dv[0] / dl, dv[1] / dl];
  const kp = o.kp ?? 1.3;                                                     // px per cm along the pole: it points into the picture (foreshortened) so it stays readable; the part past the tip point runs under the water (faint copy)
  const ang = Math.atan2(d[1], d[0]) * 180 / Math.PI, B = [HR[0] + d[0] * 70 * kp, HR[1] + d[1] * 70 * kp];
  st = reachTo(AD, st, "R", () => hh(HR), { t, t0: -100, ramp: 0.4, pose: "hold", step: false });
  st = reachTo(AD, st, "L", () => hh(B), { t, t0: -100, ramp: 0.4, pose: "hold", step: false });
  const pose = st.pose;
  floorLog(at.y);
  const body = drawLayered(dad, pose, at);
  const prop = { id: "pole", grip: [d[0] * 55, d[1] * 55], k: kp, turn: false, rot0: 0, draw: (x, y) => JP.prop("pole", x, y, kp, { ang, water: pq.y }, t) };
  const h = holdProp(dad, pose, at, "R", prop);
  return { svg: body + h.svg, at, tip: (() => { const e = JP.LAST?.entry; return e ? { x: e.x ?? e[0], y: e.y ?? e[1] } : { x: pq.x, y: pq.y }; })(), head: [at.x, at.y - 6.8 * at.k], grips: [HR, B] };
}

// ---------------------------------------------------------------- shot 13
function shot13(t, x) {
  const u = x.u, v0 = FW.VIEWS["F-WIDE"], q0 = FW.anchor(v0, "riseAt");
  const view = reframe(v0, 1 + 0.04 * clamp(u / 1.5), A.riseAt, [q0.x, q0.y]);
  const S = begin(view, t, 0.40);
  const dips = x.TIM.cues.pole_dips;
  const depth = dipDepth(t, dips);
  const SW = (tt) => 60 * Math.sin(2 * Math.PI * (tt - x.t0) / 2.6);       // +-60 cm = 1.2 m sweep, the pole angled away from his body
  const D = dadPole(view, t, { yaw: 118, depth, nod: 10, sweep: SW });
  x.face(D.head[0], D.head[1], 0.5 * D.at.k);
  const rq = FW.anchor(view, "riseAt"), ringList = [];
  for (const c of dips) ringList.push({ x: D.tip.x, y: D.tip.y, t0: c + 8 * F30 * 0.5, k: 0.28 * FW.anchor(view, "poleTip").k, n: 3, life: 2.0 });
  for (let tt = x.t0; tt <= t; tt += 0.12) { const pq = FW.anchor(view, "poleTip"); ringList.push({ x: pq.x + SW(tt) * pq.s, y: pq.y, t0: tt, k: 0.2 * pq.k, n: 2, life: 1.2 }); }   // ripple trail along the sweep
  for (let i = 0; i < 4; i++) ringList.push({ x: rq.x, y: rq.y, t0: x.t0 + 0.10 + 0.8 * i, k: 0.7 * rq.k, n: 2, life: 1.6 });   // the slow ring rising at riseAt every 0.8 s
  return S.back + S.veil + S.mid + D.svg + FW.rings(ringList, t) + S.front + finish(t);
}

// ---------------------------------------------------------------- the woman (14, 15A, 16, 17)
// o: { view, rs (J.joroRise / joroSink result), face, held, talk, tilt, blink, hands, lift, sandal (st or null), axe (bool), t }
function woman(view, t, o) {
  const q = o.pt ? FW.anchor(view, "riseAt", o.pt) : FW.anchor(view, "riseAt"), WL = FW.waterLine(view, q.x - 420, q.x + 420, t, q.y);
  const st = { x: q.x, y: q.y, k: q.k, yaw: 0, t, face: o.face ?? "sweet", held: o.held ?? 0, talk: o.talk ?? 0, blink: o.blink ?? 0, tilt: o.tilt ?? 0, ...o.rs.st, hands: o.hands ?? o.rs.st.hands, lift: o.lift, clip: false };
  const D = J.drawJoro(st);
  let body = D.svg;
  if (D.palms && o.axe) body += JP.prop("axe", D.palms.mid[0], D.palms.mid[1], D.palms.kcm, { state: "palms", dir: 1, rot: D.palms.rot, yaw: D.palms.yaw }, t);
  if (o.sandal && D.strap) body += o.sandal(D);
  return { q, WL, D, svg: WL.wrap(body), face: [(D.crown[0] + D.chin[0]) / 2, (D.crown[1] + D.chin[1]) / 2] };
}

// ---------------------------------------------------------------- shot 14
function shot14(t, x) {
  const u = x.u, view = riseView(1 + 0.03 * ease((u - 1.3) / (3.0 - 1.3)));
  const S = begin(view, t, 0.80);
  const r = J.joroRise(u - 0.37), q = FW.anchor(view, "riseAt");
  const W = woman(view, t, { rs: r, axe: true, face: "sweet", blink: J.joroBlink(t) });
  const sw = FW.swell(q.x, q.y, r.bulge * (u < 0.37 ? ease((u - 0.37 + 8 * F30) / (8 * F30)) : 1), t);
  const frozen = 0.37;
  const D = dadPole(view, t, { yaw: 125, depth: -12, freezeAt: x.t0 + frozen, nod: 4 });
  x.face(W.face[0], W.face[1], 0.5 * q.k); x.face(D.head[0], D.head[1], 0.5 * D.at.k);
  const rl = [{ x: D.tip.x, y: D.tip.y, t0: x.t0 - 0.10, k: 0.28 * FW.anchor(view, "poleTip").k, n: 3, life: 2.0 }];
  for (let i = 0; i < 5; i++) rl.push({ x: q.x, y: q.y, t0: x.t0 + 0.40 + 0.5 * i, k: 0.9 * q.k, n: 2, life: 1.6 });
  return S.back + sw + W.svg + S.veil + S.mid + D.svg + FW.rings(rl, t) + S.front + finish(t);
}

// ---------------------------------------------------------------- shot 15
function shot15(t, x) {
  const u = x.u, cut = x.cut[0] ?? 29.6;
  const r = J.joroRise(9);
  const talk = x.talk("L06", t);
  if (t < cut) {
    const v0 = FW.VIEWS["F-RISE"], view = reframe(v0, 1.7, FACE_P, [600, 920]), S = begin(view, t, 0.70);
    const W = woman(view, t, { rs: r, axe: true, face: "sweet", talk, tilt: J.joroTilt(u - 0.10), blink: J.joroBlink(t) });
    x.face(W.face[0], W.face[1], 0.5 * W.q.k);
    const rl = [];
    for (let i = 0; i < 5; i++) rl.push({ x: W.q.x, y: W.q.y, t0: x.t0 - 0.2 + 0.5 * i, k: 0.9 * W.q.k, n: 2, life: 1.6 });
    return S.back + W.svg + S.veil + S.mid + FW.rings(rl, t) + S.front + finish(t);
  }
  return shot15B(t, x);
}
// ---- shot 15B: the father on the bank (F-BANK), her palms + the axe at the frame bottom
function shot15B(t, x) {
  const cut = x.cut[0] ?? 29.6, uB = t - cut, view = FW.VIEWS["F-BANK"], S = begin(view, t, 0.70);
  // Departure 21: he KNEELS on the bank lip (stock one-knee kneel, held), she has glided close to the bank
  const E = process.env, LIP = +(E.P1D_L ?? 5), D15 = +(E.P1D_D ?? 25), RAISE = +(E.P1D_R ?? 0) / HH;
  const fb = A.fatherBank, ra = A.riseAt, dl = Math.hypot(ra[0] - fb[0], ra[1] - fb[1]), ux = (ra[0] - fb[0]) / dl, uy = (ra[1] - fb[1]) / dl;
  const lipP = [fb[0] + ux * LIP, fb[1] + uy * LIP, fb[2]], hp = [lipP[0] + ux * D15, lipP[1] + uy * D15, 0];
  const q = FW.anchor(view, "fatherBank", lipP), at = { x: q.x, y: q.y, k: q.k, yaw: 30, on: "floor" }, kcm = q.k / HH;
  const rq = FW.anchor(view, "riseAt", hp), handed = uB >= 0.80;
  const r0 = J.joroRise(9), r = { ...r0, st: { ...r0.st, rise: r0.st.rise + RAISE } };
  const W = woman(view, t, { rs: r, axe: !handed, face: "sweet", blink: 0, tilt: 10, pt: hp });
  const hh = (p) => [(p[0] - at.x) / at.k, (at.y - p[1]) / at.k];
  const nod = (uB >= 0.05 && uB < 0.35 ? 10 * Math.sin(Math.PI * (uB - 0.05) / 0.30) : 0) + (uB >= 0.60 && uB < 0.70 ? 4 * Math.sin(Math.PI * (uB - 0.60) / 0.10) : 0);
  const KC = AD.kneel(), ks = KC.at(0.45 + 1.2 + 0.3);
  let st = { ...ks, Y: at.yaw, pose: { ...ks.pose, head: { ...(ks.pose.head ?? {}), nod } } };
  const P = W.D.palms;
  const shake = (k0) => 0.015 * at.k * Math.sin(2 * Math.PI * 9 * t + k0);
  const tA = () => [P.R[0] + shake(0.0), P.R[1] + shake(1.3)], tB = () => [P.L[0] + shake(2.1), P.L[1] + shake(3.4)];
  const o0 = { t, t0: cut + 0.30, ramp: 0.30, pose: "hold", step: false, lean: 25 };
  st = reachTo(AD, st, "R", () => hh(tA()), o0);
  let svg, axe = "";
  const spec = JP.holdSpec("axe", kcm, { state: "held" });
  if (handed) {
    // his R hand holds the axe (same grip point as the palms contact), his L stays on the haft
    const h0 = holdProp(dad, st.pose, at, "R", spec);
    const hd = rot2([0, -42 * kcm], h0.rot), Ltg = [h0.x + hd[0], h0.y + hd[1]];
    st = reachTo(AD, st, "L", () => hh(Ltg), { ...o0, t0: cut + 0.30 });
    floorLog(at.y); if (E.P1D_DBG) globalThis.__HANDLOG = [];
    svg = drawLayered(dad, st.pose, at); const h = holdProp(dad, st.pose, at, "R", spec); axe = h.svg;
  } else {
    st = reachTo(AD, st, "L", () => hh(tB()), o0);
    floorLog(at.y); if (E.P1D_DBG) globalThis.__HANDLOG = [];
    svg = drawLayered(dad, st.pose, at);
    if (uB >= 0.30) axe = "";   // the axe lies on her palms (drawn with her)
  }
  x.face(at.x, at.y - 5.4 * at.k, 0.5 * at.k);
  if (E.P1D_DBG) { const g = (globalThis.__HANDLOG ?? []).filter((e) => e.owner === "dad.R").at(-1); console.error("DBG", LIP, D15, E.P1D_R, g ? (Math.hypot(g.grip[0] - tA()[0], g.grip[1] - tA()[1]) / at.k).toFixed(2) : "nolog", "face", W.face.map(Math.round).join(",")); }
  const pole = JP.prop("pole", at.x - 250, at.y + 0.25 * at.k, 1.6, { ang: 6 }, t);   // Departure 4: the pole lies on the bank at his feet
  const rl = [];
  for (let i = 0; i < 5; i++) rl.push({ x: rq.x, y: rq.y, t0: x.t0 + 0.10 + 0.5 * i, k: 0.9 * rq.k, n: 2, life: 1.6 });
  return S.back + W.svg + S.veil + S.mid + pole + svg + axe + FW.rings(rl, t) + S.front + finish(t);
}

// ---------------------------------------------------------------- the sandal on the strap (16, 17): a pendulum behind her hand
// grip(lift) samples: drawJoro's own strap point at 9 lift values (silent), then the hand path is read from the table
function strapTable(base, lifts) { return lifts.map((l) => J.drawJoro({ ...base, lift: l }, { silent: true }).strap.at); }
const lerpP = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// off = [dx, dy] in hh: the strap is held farther out (a longer cord from the hand to the grip knot, red #c8202a), against open water
function sandalFor(handAt, t, u, waterY, dropT0, off = [0, 0]) {
  return (D) => {
    const dr = dropT0 != null && u >= dropT0 ? (u - dropT0) % 1.4 : undefined, k = D.strap.kcm * HH, o = [off[0] * k, off[1] * k];
    const g = [D.strap.at[0] + o[0], D.strap.at[1] + o[1]], h2 = (tt) => { const p = handAt(tt); return [p[0] + o[0], p[1] + o[1]]; };
    const cord = (o[0] || o[1]) ? `<path d="M${D.strap.at[0].toFixed(1)} ${D.strap.at[1].toFixed(1)}L${g[0].toFixed(1)} ${g[1].toFixed(1)}" stroke="#c8202a" stroke-width="${(0.14 * k).toFixed(1)}" stroke-linecap="round" fill="none"/>` : "";
    return cord + JP.prop("sandal", g[0], g[1], D.strap.kcm, { state: "strap", wet: 0.25, dir: D.strap.side, hand: h2, sim0: 0, drop: dr, dropLand: waterY + 6 }, u);
  };
}

// ---------------------------------------------------------------- shot 16
function shot16(t, x) {
  const u = x.u, push = 1 + 0.06 * ease((u - 1.5) / (4.1 - 1.5)), v0 = FW.VIEWS["F-RISE"], view = reframe(v0, 1.5 * push, FACE_P, [540, 1000]), S = begin(view, t, 0.90);
  const r = J.joroRise(9), q = FW.anchor(view, "riseAt");
  const tw = J.joroHeld ? 33.97 : 0, held = t >= tw ? J.joroHeld(t - tw) : 0;
  const talk = Math.max(x.talk("L07", t), x.talk("L08", t));
  const lift = (uu) => ease((uu - 0.10) / 0.50);
  const base = { x: q.x, y: q.y, k: q.k, yaw: 0, t, face: "sweet", ...r.st, hands: "strap", clip: false };
  const lifts = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => i / 8), tab = strapTable(base, lifts);
  const grip = (l) => { const f = clamp(l) * 8, i = Math.min(7, Math.floor(f)); return lerpP(tab[i], tab[i + 1], f - i); };
  const handAt = (tt) => grip(lift(tt));
  const W = woman(view, t, { rs: r, face: "sweet", held, talk, blink: held > 0 || t > tw - 0.3 ? 0 : J.joroBlink(t), hands: "strap", lift: lift(u), sandal: sandalFor(handAt, t, u, q.y, 0.45, [+(process.env.P1D_SX ?? -0.2), +(process.env.P1D_SY ?? -0.75)]) });
  x.face(W.face[0], W.face[1], 0.5 * q.k);
  const rl = [{ x: grip(lift(0.30))[0], y: q.y, t0: x.t0 + 0.30, k: 0.5 * q.k, n: 3, life: 1.8 }];
  for (let i = 0; i < 7; i++) rl.push({ x: q.x, y: q.y, t0: x.t0 + 0.2 + 0.6 * i, k: 0.9 * q.k, n: 2, life: 1.6 });
  return S.back + W.svg + S.veil + S.mid + FW.rings(rl, t) + S.front + finish(t);
}
// ---------------------------------------------------------------- shot 17
// the father in the left foreground, the axe pressed to his chest: R forearm across the chest holds it, L hand on the axe head
function dadAxe(view, t, o) {
  const q = FW.anchor(view, "fatherBank"), at = { x: q.x, y: q.y, k: q.k, yaw: o.yaw, on: "floor" }, kcm = q.k / HH;
  const hh = (p) => [(p[0] - at.x) / at.k, (at.y - p[1]) / at.k];
  let st = { ...AD.rest(t), Y: o.yaw };
  const chest = [at.x + 0.45 * at.k, at.y - 4.6 * at.k], spec = JP.holdSpec("axe", kcm, { state: "held" });
  st = reachTo(AD, st, "R", () => hh(chest), { t, t0: -100, ramp: 0.4, pose: "hold", step: false });
  const h0 = holdProp(dad, st.pose, at, "R", spec), hd = rot2([0, -66 * kcm], h0.rot), Ltg = [h0.x + hd[0], h0.y + hd[1]];
  st = reachTo(AD, st, "L", () => hh(Ltg), { t, t0: -100, ramp: 0.4, pose: "hold", step: false });
  floorLog(at.y);
  const body = drawLayered(dad, st.pose, at), h = holdProp(dad, st.pose, at, "R", spec);
  return { svg: body + h.svg, at, head: [at.x, at.y - 6.8 * at.k] };
}
function shot17(t, x) {
  const u = x.u, view = FW.VIEWS["F-RISE"], S = begin(view, t, 0.80), q = FW.anchor(view, "riseAt");
  const sink = (uu) => J.joroSink(uu - 0.10, { hands: "strap" });
  const rs = sink(u), baseAt = (uu) => { const s = sink(uu); return { x: q.x, y: q.y, k: q.k, yaw: 0, t: x.t0 + uu, face: "held", held: 1, ...s.st, hands: "strap", lift: 1, clip: false }; };
  // the strap point over time: one silent draw per frame (memo), linear between frames
  const memo = new Map(), at = (f) => { if (!memo.has(f)) memo.set(f, J.drawJoro(baseAt(f / 30), { silent: true }).strap.at); return memo.get(f); };
  const handAt = (tt) => { const f = clamp(tt, 0, 3) * 30, i = Math.floor(f); return lerpP(at(i), at(i + 1), f - i); };
  const W = woman(view, t, { rs, face: "held", held: 1, hands: "strap", lift: 1, sandal: sandalFor(handAt, t, u, q.y, null) });
  const D = dadAxe(view, t, { yaw: 125 });
  x.face(W.face[0], W.face[1], 0.5 * q.k); x.face(D.head[0], D.head[1], 0.5 * D.at.k);
  // the leg: 1 m behind her, from u 0.50 (6 f up, 6 f hold, 18 f under, tip last)
  const lp = KW.camera(view).project(plus(A.riseAt, [0, -100, 0]));
  let leg = "";
  if (u >= 0.5) { const T = JL.joroLegTip(u - 0.50, { at: [lp.x + +(process.env.P1D_LX ?? 1.9) * q.k, lp.y], waterY: lp.y, k: Math.max(120, lp.s * HH), dir: 1 }); leg = T.svg; }
  const rl = [];
  for (const c of [0.10, 0.50]) rl.push({ x: q.x, y: q.y, t0: x.t0 + c, k: 0.9 * q.k, n: 2, life: 1.6 });
  return S.back + W.svg + leg + S.veil + S.mid + D.svg + FW.rings(rl, t) + S.front + finish(t);
}

export const shots = [
  { shot: 13, draw: shot13 }, { shot: 14, draw: shot14 }, { shot: 15, draw: shot15 }, { shot: 16, draw: shot16 }, { shot: 17, draw: shot17 },
];
