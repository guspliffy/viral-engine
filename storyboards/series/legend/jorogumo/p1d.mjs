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
  const T = [pq.x, pq.y + o.depth * pq.s];                                   // the tip (px), below the water by depth cm
  const dv = [T[0] - HR[0], T[1] - HR[1]], dl = Math.hypot(...dv), d = [dv[0] / dl, dv[1] / dl];
  const kp = dl / (300 - 55);                                                 // px per cm along the pole (it points into the picture: foreshortened)
  const ang = Math.atan2(d[1], d[0]) * 180 / Math.PI, B = [HR[0] + d[0] * 70 * kp, HR[1] + d[1] * 70 * kp];
  st = reachTo(AD, st, "R", () => hh(HR), { t, t0: -100, ramp: 0.4, pose: "hold", step: false });
  st = reachTo(AD, st, "L", () => hh(B), { t, t0: -100, ramp: 0.4, pose: "hold", step: false });
  const pose = st.pose;
  floorLog(at.y);
  const body = drawLayered(dad, pose, at);
  const prop = { id: "pole", grip: [d[0] * 55, d[1] * 55], k: kp, turn: false, rot0: 0, draw: (x, y) => JP.prop("pole", x, y, kp, { ang, water: pq.y }, t) };
  const h = holdProp(dad, pose, at, "R", prop);
  return { svg: body + h.svg, at, tip: { x: pq.x, y: pq.y }, entry: JP.LAST?.entry ?? null, head: [at.x, at.y - 6.8 * at.k], grips: [HR, B] };
}

// ---------------------------------------------------------------- shot 13
function shot13(t, x) {
  const u = x.u, v0 = FW.VIEWS["F-WIDE"], q0 = FW.anchor(v0, "riseAt");
  const view = reframe(v0, 1 + 0.04 * clamp(u / 1.5), A.riseAt, [q0.x, q0.y]);
  const S = begin(view, t, 0.40);
  const dips = x.TIM.cues.pole_dips;
  const depth = dipDepth(t, dips);
  const D = dadPole(view, t, { yaw: 118, depth, nod: 10 });
  x.face(D.head[0], D.head[1], 0.5 * D.at.k);
  const rq = FW.anchor(view, "riseAt"), ringList = [];
  for (const c of dips) ringList.push({ x: D.tip.x, y: D.tip.y, t0: c + 8 * F30 * 0.5, k: 0.28 * FW.anchor(view, "poleTip").k, n: 3, life: 2.0 });
  for (let i = 0; i < 4; i++) ringList.push({ x: rq.x, y: rq.y, t0: x.t0 + 0.10 + 0.8 * i, k: 0.7 * rq.k, n: 2, life: 1.6 });   // the slow ring rising at riseAt every 0.8 s
  return S.back + S.veil + S.mid + D.svg + FW.rings(ringList, t) + S.front + finish(t);
}

// ---------------------------------------------------------------- the woman (14, 15A, 16, 17)
// o: { view, rs (J.joroRise / joroSink result), face, held, talk, tilt, blink, hands, lift, sandal (st or null), axe (bool), t }
function woman(view, t, o) {
  const q = FW.anchor(view, "riseAt"), WL = FW.waterLine(view, q.x - 420, q.x + 420, t, q.y);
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
function shot15B(t, x) { return ""; }

// ---------------------------------------------------------------- shot 16
function shot16(t, x) { return ""; }
function shot17(t, x) { return ""; }

export const shots = [
  { shot: 13, draw: shot13 }, { shot: 14, draw: shot14 }, { shot: 15, draw: shot15 }, { shot: 16, draw: shot16 }, { shot: 17, draw: shot17 },
];
