// El Silbon, board slice p2a = shots 11-15 (SHOT-SPEC-P2.md lines 17-80, 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
// Room frame order: R.back -> sack on the floor -> people (hammocks) -> his gap D.back -> wall top -> R.mid -> his gap D.front -> wall-top fringe -> R.front -> R.light -> grade, vignette, grain.
// Every position is a plan point through the view (SW.camera(view).project); stock k = 25.5 * s at the person's feet point. Times come from x (T, TIM.cues, word()), never typed twice.
import * as LK from "../../../../tools/svg2d/lib/legend-silbon-look.mjs";
import * as SW from "../../../../tools/svg2d/lib/legend-silbon-world.mjs";
import * as RM from "../../../../tools/svg2d/lib/legend-silbon-room.mjs";
import * as S from "../../../../tools/svg2d/lib/folklore/cast/silbon.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { hammock, hammockSit, drawHammock, hammockSwing } from "../../../../tools/svg2d/lib/folklore/stock/hammock.mjs";
import { reachTo } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { bodyLight, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const F6 = 6 / 30;   // 6 frames

const girl = preset("girl-llano", { owner: "girl", hat: "back" });
const gran = preset("abuela-shawl", { owner: "gran" });
const gA = actor(girl, { dir: -1 });   // she faces screen left (toward grandma)
const nA = actor(gran, { dir: 1 });    // grandma faces screen right (toward the girl)
const EAR = nA.earCup(5, { yaw: 35 });   // her 3/4 yaw toward the girl (the rest yaw: no step); clip t 1.4 = the cup is up; dur 5 (not 3.6) so the hold lasts to clip t 3.7: no out move inside the 1.8 s shot
const EAR_T0 = 1.4;

// the plan: pelvis spots (cm) and the two rope anchors of each hammock (inner = the plan's cloth end, outer = a hook 150-160 cm on, 140 high)
const SEAT = { girl: [52, -360], gran: [-45, -390] };
// the inner anchor sits under the plan's cloth end (x, y as the room's tie ropes) at h 110; a rope stub of my own joins it to the room's rope (h 165). Outer anchor 110 cm on.
const HOOKS = { girl: { inner: [20, -360, 110], outer: [200, -360, 110], top: [20, -360, 165] }, gran: { inner: [-15, -390, 110], outer: [-185, -390, 110], top: [-15, -390, 165] } };

// the head log is only on while a check tool runs: switch it on for this frame (faceBoxes needs it) and restore it in faces()
let KEEP = null;
const begin = (n) => { KEEP = globalThis.__HEADLOG; if (!Array.isArray(KEEP)) globalThis.__HEADLOG = []; resetIds(); LK.resetIds(); const th = LK.shotThreat(n); LK.mood(th); return th; };
const faces = (x) => { for (const f of faceBoxes()) { x.face(f.x, f.y, Math.max(f.rx, f.ry)); if (process.env.P2DBG) console.error("FACE", x.shot, f.owner, Math.round(f.x), Math.round(f.y), Math.round(f.rx)); } if (!Array.isArray(KEEP)) globalThis.__HEADLOG = KEEP; };

// the room of shot n at time t
function room(n, t, x, view, th) {
  const u = t - x.t0, dur = x.t1 - x.t0;
  return RM.room(view, t, { ...RM.optsFor(n, u, dur), threat: th, seed: n });
}
const gapAt = (view) => { const g = SW.reach(view, [35, -451, 158]); return { x: g.x, y: g.y, k: 25.5 * g.s }; };
const cx = (view) => SW.camera(view);

// one sitter in her hammock: the hammock (a, b = the rope anchors through the view), hammockSit. k = 25.5 * s at the pelvis (or at o.kAt, a plan point: shot 13)
function sitter(who, view, t, o = {}) {
  const cam = cx(view), P = SEAT[who], A = who === "girl" ? gA : nA, dangle = who === "girl", seat = dangle ? 1.9 : 1.5;
  const pel = cam.project([P[0], P[1], seat * 25.5]), k = o.kAt ? 25.5 * cam.project(o.kAt).s : 25.5 * pel.s, floorY = pel.y + seat * k;
  const hk = HOOKS[who], a = cam.project(hk.inner), b = cam.project(hk.outer);
  const H = hammock([a.x, a.y], [b.x, b.y], 1, { k, floor: floorY, seat, seatX: pel.x, sway: hammockSwing(t), colour: who === "girl" ? LK.M.hamGirl : LK.M.hamGran, legs: dangle ? -1 : 0 });
  const s = hammockSit(A, H, t, { dangle });
  const top = cam.project(hk.top), lw = Math.max(2, 0.06 * k), ln = (c, w) => `<path d="M${a.x.toFixed(1)},${a.y.toFixed(1)}L${top.x.toFixed(1)},${top.y.toFixed(1)}" stroke="${c}" stroke-width="${w.toFixed(1)}" stroke-linecap="round" fill="none"/>`;
  H.back += ln(LK.INK, lw * 1.7) + ln("#c9a56a", lw * 0.95);   // the rope from the anchor up to the room's tie rope
  return { who, A, H, s, k, floor: { x: pel.x, y: floorY }, pose: s.pose, at: s.at, person: who === "girl" ? girl : gran };
}
// the pose of a sitter with expression / head overrides (and the held hand while w > 0)
function withHand(R, view, t, o = {}) {
  // hands meet at SW.ANCHORS.handMeet until t1 (the reach ramps out over 0.4 s before it)
  const hm = cx(view).project(SW.ANCHORS.handMeet), { A, s } = R;
  const tg = () => [(hm.x - R.at.x) / R.k, (R.floor.y - hm.y) / R.k];
  return reachTo(A, s.state, s.near, tg, { t, t0: -100, t1: o.t1, ramp: 0.4, step: false, pose: "hold" }).pose;
}
function posed(R, pose, expr, head) {
  const p = { ...pose, expr };
  if (head) p.head = { ...pose.head, ...head };
  return { ...R.s, pose: p };
}
const sitSvg = (R, s) => drawHammock(R.person, R.H, s);

// the tie beam, its ropes and the table are all NORTH of the hammocks: R.mid goes before the people (the spec order has it after: it would paint the table over the girl)
const finish = (Rm, people, t, him = {}) => Rm.back + (him.back ?? "") + (him.wall ?? "") + Rm.mid + (him.floor ?? "") + people + (him.front ?? "") + (him.fringe ?? "") + Rm.front + Rm.light + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));

// ------------------------------------------------------------------------------------------------ shot 11
function draw11(t, x) {
  const th = begin(11), u = t - x.t0, dur = x.t1 - x.t0, view = SW.viewAt("H-HAMS", { to: { F: 940 }, u: u / dur });
  const R = room(11, t, x, view, th);
  const G = sitter("girl", view, t), N = sitter("gran", view, t);
  const tL = x.word("L09", 2) ?? x.LINE.L09.at + 0.5;
  // 29.40-29.80 she lets go (hand back to the rim); grandma's hand goes with it
  const gp = withHand(G, view, t, { t1: 29.80 }), np = withHand(N, view, t, { t1: 29.80 });
  const talk = x.talk("L09", t), down = ease((t - tL) / 0.25);
  const ge = talk > 0.03 ? { state: "talk", talk, look: 0 } : { state: "calm", look: 0 };
  const gs = posed(G, gp, ge, { nod: 12 * down });
  const ns = posed(N, np, { state: "calm" }, { yaw: 0 });
  const svg = finish(R, sitSvg(N, ns) + sitSvg(G, gs), t);
  faces(x);
  return svg;
}

// ------------------------------------------------------------------------------------------------ shot 12
function draw12(t, x) {
  const th = begin(12), u = t - x.t0, dur = x.t1 - x.t0, view = SW.viewAt("H-GRAN", { to: { F: SW.VIEWS["H-GRAN"].F * 1.06 }, u: u / dur });
  const R = room(12, t, x, view, th);
  // grandma: the earCup STAND clip played from its hold, her head on SW.ANCHORS.granFace; the hammock band in front of her lower body
  const gf = SW.camera(view).project(SW.ANCHORS.granFace), k = 25.5 * gf.s;
  const smile = u < 0.80 ? 1 : 1 - ease((u - 0.80) / F6);   // smile 31.60-32.40, then drops over 6 f
  const talk = x.talk("L10", t), blink = Math.abs(t - 33.0) < 0.07 ? 1 : 0;
  const look = ease((t - x.LINE.L10.at) / 0.12);            // eyes at the girl (off screen right) from the line
  const upN = ease((t - 33.05) / 0.2) * 0.2;                // eyes up toward the thatch at the end
  const pl = play(EAR_T0 + u, EAR);
  const pose = { ...pl.pose, expr: talk > 0.03 ? { state: "talk", talk, look: 0.5 * look, up: upN, blink } : smile > 0.5 ? { state: "calm", look: 0.5 * look, blink } : { state: "talk", talk: 0.0, look: 0.5 * look, up: upN, blink } };
  // draw once away to find where the head lands, then place it on the anchor
  const keep = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"].map((l) => globalThis[l]); ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"].forEach((l) => { globalThis[l] = []; });
  drawLayered(gran, pose, { x: 0, y: 0, k, yaw: pl.yaw, on: "floor" });
  const hd = globalThis.__HEADLOG.filter((e) => e.owner === "gran").at(-1).head;
  ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"].forEach((l, i) => { globalThis[l] = keep[i]; });
  const at = { x: gf.x - hd[0], y: gf.y - hd[1], k, yaw: pl.yaw };   // no on: "floor" (she sits in the hammock; the feet are hidden)
  const body = () => drawLayered(gran, pose, at);
  const fl = SW.camera(view).project(SW.ANCHORS.flame);
  const rim = bodyLight(() => drawLayered(gran, pose, at), pose, at, { from: [fl.x, fl.y], col: LK.E.candle, a: 0.30 });
    // her hammock: the far wall + rope behind her, the near band over her hips (the body is cut inside the band), the near rope strand above the ring left out
  const hk = hamBand(view, gf, k, t);
  const cl1 = LK.uid("gc"), cl2 = LK.uid("gc"), cut = hk.cutY;
  const clip = (id, y0, y1, g) => `<clipPath id="${id}"><rect x="-200" y="${y0.toFixed(1)}" width="1500" height="${(y1 - y0).toFixed(1)}"/></clipPath><g clip-path="url(#${id})">${g}</g>`;
  const bodySvg = hk.back + clip(cl1, 0, cut, body() + rim) + clip(cl2, hk.frontY, 2600, hk.front);
  const svg = finish(R, bodySvg, t);
  faces(x);
  return svg;
}
// the hammock of shot 12 at k (her head on gf): { back, front, cutY, frontY }
function hamBand(view, gf, k, t) {
  // a cradle round her seat: anchors 80 cm either side of her pelvis (the cloth is level under her), scaled by s at her head; the room's tie ropes continue up from them
  const sc = gf.s, seat = 1.5, hip = gf.y + 3.1 * k, floorY = hip + seat * k, hy = floorY - 110 * sc, ty = floorY - 165 * sc;
  const a = { x: gf.x + 80 * sc, y: hy }, b = { x: gf.x - 80 * sc, y: hy };
  const H = hammock([a.x, a.y], [b.x, b.y], 1, { k, floor: floorY, seat, seatX: gf.x, sway: hammockSwing(t), colour: LK.M.hamGran });
  const lw = Math.max(2, 0.06 * k), ln = (p, q, c, w) => `<path d="M${p.x.toFixed(1)},${p.y.toFixed(1)}L${q.x.toFixed(1)},${q.y.toFixed(1)}" stroke="${c}" stroke-width="${w.toFixed(1)}" stroke-linecap="round" fill="none"/>`;
  const stub = [a, b].map((p) => ln(p, { x: p.x, y: ty }, LK.INK, lw * 1.7) + ln(p, { x: p.x, y: ty }, "#c9a56a", lw * 0.95)).join("");
  const xr = a.x - 0.55 * k * 1.1, xl = b.x + 0.55 * k * 1.1;
  return { back: H.back + stub, front: H.front, cutY: H.R(gf.x) + 0.4 * k, frontY: Math.min(H.R(xr), H.R(xl)) - 0.12 * k };
}

// ------------------------------------------------------------------------------------------------ shot 13
function draw13(t, x) {
  const th = begin(13), u = t - x.t0, dur = x.t1 - x.t0, base = SW.view("H-WIDE", { pitch: -35 }), view = SW.viewAt("H-WIDE", { pitch: -35, to: { F: 760 }, u: u / dur });
  void base;
  const R = room(13, t, x, view, th);
  // k at the head height (spec k ~47-56: the floor is below the frame), the pelvis on its plan spot
  const G = sitter("girl", view, t, { kAt: SW.ANCHORS.girlFace2 }), N = sitter("gran", view, t, { kAt: SW.ANCHORS.granFace });
  const up = ease((t - 33.70) / 0.25);
  const gs = posed(G, G.pose, up > 0.05 ? { state: "lookUp" } : { state: "calm" }, { nod: -18 * up });
  const ns = posed(N, N.pose, up > 0.05 ? { state: "lookUp" } : { state: "calm" }, { nod: -18 * up });
  const svg = finish(R, sitSvg(N, ns) + sitSvg(G, gs), t);
  faces(x);
  return svg;
}

// ------------------------------------------------------------------------------------------------ shot 14
const PUSH_T = 37.43;
function view14(t) {
  const A = SW.view("H-HAMS"), z = { ...A, F: 1500 }, c0 = SW.camera({ ...z, cx: 0, cy: 0 }).project(SW.ANCHORS.bayC);
  const to = { F: 1500, cx: 540 - c0.x, cy: 900 - c0.y };
  return SW.viewAt("H-HAMS", { to, u: (t - PUSH_T) / (38.10 - PUSH_T) });
}
function draw14(t, x) {
  const th = begin(14), u = t - x.t0, view = view14(t), cam = SW.camera(view);
  const R = room(14, t, x, view, th);
  const at = gapAt(view), sk = SW.reach(view, SW.ANCHORS.sack), sk0 = S.sack({ x: sk.x, y: sk.y, k: 25.5 * sk.s });
  const thud = x.TIM.cues.THUD_sack[0];
  const G = sitter("girl", view, t), N = sitter("gran", view, t);
  const nod = 20 * ease((t - thud) / (4 / 30)), upG = ease((t - 37.40) / 0.25);
  const gs = posed(G, G.pose, { state: "fear", up: 0.4 * upG }, { nod: nod * (1 - upG) - 10 * upG });
  const ns = posed(N, N.pose, { state: "talk", talk: 0.18 }, { nod });
  // him: the sack falls f 0-9, the arm unfolds f 32-60, then the hand rests on the sack's neck
  const bow = sk0.bowEnd, arm = u < 2.0;
  const s = arm ? S.gapArm(u, { at, dir: 1, floor: [sk.x, sk.y], target: bow }) : S.gapRest(u, { at, dir: 1, hand: bow, fingers: "hover" });
  const D = S.draw(s, at), wt = RM.wallTop(view);
  const sack = arm ? s.sack + (s.dust ?? "") : S.sack({ x: sk.x, y: sk.y, k: 25.5 * sk.s }).svg + S.dust(sk.x, sk.y, 25.5 * sk.s * 1.6, u * 30 - 9, 3);
  const svg = finish(R, sitSvg(N, ns) + sitSvg(G, gs), t, { back: D.back, wall: wt.wall ?? wt.svg, floor: sack, front: D.front, fringe: wt.fringe });
  void cam;
  faces(x);
  return svg;
}

// ------------------------------------------------------------------------------------------------ shot 15
function draw15(t, x) {
  const th = begin(15), u = t - x.t0, dur = x.t1 - x.t0, view = SW.viewAt("H-ROW", { F: 1400, to: { F: 1460 }, u: u / dur });
  const R = room(15, t, x, view, th);
  const at = gapAt(view), sk = SW.reach(view, SW.ANCHORS.sack), k = 25.5 * sk.s;
  const sk0 = S.sack({ x: sk.x, y: sk.y, k }), bow = sk0.bowEnd;
  const s = S.untie(t - 38.15, { at, dir: 1, from: bow, bowAt: bow });
  const open = ease((t - 38.95) / 0.45), rat = t - 39.20;
  const sack = S.sack({ x: sk.x, y: sk.y, k, open, bow: s.pulled, rattle: rat >= 0 && rat < 0.4 ? rat : null });
  const D = S.draw(s, at), wt = RM.wallTop(view);
  const svg = finish(R, "", t, { back: D.back, wall: wt.svg, floor: sack.back + sack.front, front: D.front, fringe: wt.fringe });
  faces(x);
  return svg;
}

export const shots = [{ shot: 11, draw: draw11 }, { shot: 12, draw: draw12 }, { shot: 13, draw: draw13 }, { shot: 14, draw: draw14 }, { shot: 15, draw: draw15 }];
