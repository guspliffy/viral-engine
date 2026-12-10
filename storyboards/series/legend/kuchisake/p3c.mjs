// Kuchisake-onna, board slice p3c = shots 31-34 (SHOT-SPEC-P3 lines 139-217, SHOT-SPEC-P1 rules, 10 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
// Frame order (home inside): S.back -> [KC.doorShadow] -> S.paper -> people -> S.mid -> S.front -> [KH.gapSliver] -> S.light -> LK.grade() -> LK.vignette() -> LK.grain(frame).
// 31 grandma whispers (VH31 view); 32 the candy under the door (H-GAP, the girl's arm only, the mitten tips); 33 the calm beat (H-DOOR, shadow still); 34 the bend, "Am I pretty?", SNIP (H-SHADOW push).
// The shadow is ONE silhouette (SPEC-P3 top): KC.doorShadow(her, td, { x, y: the paper's feet line (h 0), k: paper khh x 1.02 }, { clip: paper rect, dir: -1 }), td frozen at 0 in 33.
import * as LK from "../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KH from "../../../../tools/svg2d/lib/legend-kuchi-home.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-kuchi-props.mjs";
import * as KC from "../../../../tools/svg2d/lib/legend-kuchi-creature.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { attachedArm } from "../../../../tools/svg2d/lib/limbs.mjs";
import { gripTarget, heldProp, logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const n1 = (v) => Math.round(v * 10) / 10;

const her = KC.kuchi();
const girl0 = preset("girl-school", { owner: "girl", cheek: "off" });
const gran = preset("granny-kappogi", { owner: "gran" });
const G_STAND = actor(girl0, { dir: 1, blinks: [] }).stand(120), N_STAND = actor(gran, { dir: -1, blinks: [] }).stand(120), N_BACK = actor(gran, { dir: 1, blinks: [] }).stand(120);
const GIRL_ID = { 33: 1.4 };   // breath multipliers per shot (33 eases 1.4 -> 1 by 84.4)
let BEATS = null;

// a draw with the head log open: the first log entry of `owner` (the caller's log stays intact)
function probeHead(fn, owner) {
  const prev = globalThis.__HEADLOG; globalThis.__HEADLOG = [];
  fn(); const h = globalThis.__HEADLOG.find((q) => q.owner === owner); globalThis.__HEADLOG = prev; return h;
}
const frameStart = (x, t, num) => { resetIds(); LK.resetIds(); KP.resetIds(); const th = LK.shotThreat(num, (t - x.t0) / (x.t1 - x.t0)); LK.mood(th); return th; };
const frameEnd = (S, t, gap = "") => S.mid + S.front + gap + S.light + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));
const breathed = (p, m) => ({ ...p, breathAmp: (p.breathAmp ?? 0.05) * m, breathSh: (p.breathSh ?? 0.05) * m });
const pulse = (t, t0, d = 0.09) => (t >= t0 && t < t0 + d ? Math.sin(Math.PI * (t - t0) / d) : 0);
// the paper in px: rect + feet line (h 0) + x centre; the shadow's at.k = paper khh x 1.02 (d 8 cm)
function paperOf(S) {
  const c = S.cam, a = c.project([7450, 4400, 172]), b = c.project([7750, 4400, 25]), f = c.project([7600, 4400, 0]);
  return { x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y), feetY: f.y, cx: f.x, k: S.at.paperTop.khh * 1.02 };
}

// ---------------------------------------------------------------- shot 31: grandma whispers "Give it back. Under the door."
const VH31 = { C: [7560, 4640, 125], yaw: -45, pitch: 2, F: 2564, cx: 540, cy: 975 };
function draw31(t, x) {
  const th = frameStart(x, t, 31);
  const S = KH.home(null, t, { view: VH31, threat: th, pendant: 0, glow: 1, bar: 1 });
  const g = S.cam.project([7690, 4520, 0]), k = Math.min(S.k(7690, 4520), 331), tk = x.talk("L23", t);   // k ~331 (spec); S.k gives 361, which would put the head under the caption clear line (640 + 0.5 k = 820 > 808)
  const p = breathed(play(t, N_STAND).pose, 0.5);
  const pose = { ...p, blink: pulse(t, 79.45), expr: tk > 0.03 ? { state: "stern", talk: tk, look: 0.3 } : { state: "stern", look: 0.3 } };   // DEPARTURE: the elder's "calm"/"talk" draw closed lid arcs (a smile); "stern" keeps the eyes open and unblinking
  const gat = { x: g.x, y: g.y, k, yaw: -35, on: "floor" };
  // her head centre on the design anchor (540, 808): measured from a probe draw, never by eye
  const h0 = probeHead(() => drawLayered(gran, pose, gat), "gran");
  if (h0) { gat.x += 540 - h0.head[0]; gat.y += 808 - h0.head[1]; }
  const gh = probeHead(() => drawLayered(gran, pose, gat), "gran");
  if (gh) x.face(gh.head[0], gh.head[1], 0.4 * k);
  // the shadow (still, td 0, door centre) seen through the oblique plane: the doorShadow drawn in plane units (1 unit = 1 cm: k = 25.5 x 1.02) and mapped by the camera's local axes; clipped to the paper quad
  const cam = S.cam, o = cam.project([7600, 4400, 0]), ex = cam.project([7601, 4400, 0]), eh = cam.project([7600, 4400, 1]);
  const q = [[7450, 172], [7750, 172], [7750, 25], [7450, 25]].map(([X, Hh]) => cam.project([X, 4400, Hh]));
  const onScreen = Math.max(...q.map((p2) => p2.x)) > 0;
  let sh = "";
  if (onScreen) {
    const id = LK.uid("pq");
    sh = `<clipPath id="${id}"><path d="M${q.map((p2) => `${n1(p2.x)},${n1(p2.y)}`).join("L")}Z"/></clipPath><g clip-path="url(#${id})"><g transform="matrix(${ex.x - o.x} ${ex.y - o.y} ${-(eh.x - o.x)} ${-(eh.y - o.y)} ${o.x} ${o.y})">${KC.doorShadow(her, 0, { x: 0, y: 0, k: 25.5 * 1.02 }, { dir: -1, silent: true })}</g></g>`;
  }
  return S.back + sh + S.paper + drawLayered(gran, pose, gat) + frameEnd(S, t);
}

// ---------------------------------------------------------------- shot 32: the candy under the door
const ROOT = { edge: "bottom", at: 0.45 };
function draw32(t, x) {
  const th = frameStart(x, t, 32);
  // the candy in the gap: cg 0 -> 1 over 80.60-80.90, 1 -> 0 over 81.40-81.65
  const cg = t < 81.40 ? ease((t - 80.60) / 0.30) : 1 - ease((t - 81.48) / 0.10);
  const S = KH.home(null, t, { view: "H-GAP", threat: th, pendant: 0, glow: 1, bar: 1 });
  const cam = S.cam, hb = KH.PLACE.DOOR.gap, cxW = (u) => 7596 + (1 - u) * 16, cp = (u) => cam.project([cxW(u), 4400, hb / 2]);
  const ck = cp(1).s;   // px per cm at the gap (candy 34 px)
  let arm = "", held = "";
  if (t >= 79.90 && t < 81.30) {
    // grip path: in from below (79.90-80.60) to the candy, along with it while it goes in (80.60-80.90), out again (80.90-81.30)
    const home = cp(0), at = (u) => cp(u);
    let G;
    if (t < 80.60) { const e = ease((t - 79.90) / 0.70); G = [lerp(home.x + 30, home.x, e), lerp(2000, home.y, e)]; }
    else if (t < 80.90) G = [at(cg).x, at(cg).y];
    else { const e = ease((t - 80.90) / 0.40), a = at(1); G = [lerp(a.x, a.x + 30, e), lerp(a.y, 2000, e)]; }
    const gt = gripTarget({ grip: G, pose: "pinch", scale: 1.4, root: ROOT });
    arm = attachedArm({ owner: "girl", root: ROOT, hand: { x: gt.x, y: gt.y }, scale: gt.scale, pose: "pinch", sleeve: girl0.colours.top, skin: girl0.colours.skin, cuff: true });
    if (t < 80.60) {   // the pinched candy rides the hand; from 80.60 the gap's own candy takes over (the pinched one is hidden)
      const hp = heldProp({ id: "candy", hand: { wrist: { x: gt.x, y: gt.y }, ang: gt.ang, scale: gt.scale, pose: "pinch" }, by: "girl", grip: [0, 0], k: ck, turn: false });
      held = KP.prop("candy", hp.x, hp.y, ck, { rot: 90, wet: 1, lit: 0.6, sq: 0.1, spin: 20, seed: 4 }, 0);
    }
  }
  // the pale mitten tips: in from the right at the candy's x (81.40-81.52), carry it back out right (81.52-81.65), clipped to the gap rect (nothing above it)
  let tips = "";
  if (t >= 81.40 && t < 81.66) {
    const x0 = cam.project([7450, 4400, 0]).x, x1 = cam.project([7750, 4400, 0]).x, yT = cam.project([7600, 4400, hb]).y, yB = cam.project([7600, 4400, 0]).y, hgt = yB - yT;
    const c1 = cp(1), tipX = t < 81.48 ? lerp(c1.x + 330, c1.x + 10, ease((t - 81.40) / 0.08)) : t < 81.58 ? cp(cg).x + 10 : lerp(cp(0).x + 10, 1140, ease((t - 81.58) / 0.07));
    const id = LK.uid("mt"), skin = KC.COL.skin, skinS = KC.COL.skinS, r = hgt * 0.62, cy = yT + hgt / 2;
    // two blunt mitten tips (a far one in shade, a near one), each a rounded end running right out of the gap
    const tip = (tx, rr, fill) => `<path d="M${n1(tx + 480)},${n1(cy - rr)} L${n1(tx + rr)},${n1(cy - rr)} A${n1(rr)},${n1(rr)} 0 0 0 ${n1(tx + rr)},${n1(cy + rr)} L${n1(tx + 480)},${n1(cy + rr)} Z" fill="${fill}" stroke="${LK.INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
    tips = `<clipPath id="${id}"><rect x="${n1(x0)}" y="${n1(yT)}" width="${n1(x1 - x0)}" height="${n1(hgt)}"/></clipPath><g clip-path="url(#${id})">` + tip(tipX + r * 1.1, r * 0.95, skinS) + tip(tipX, r, skin) + "</g>";
  }
  const gap = KH.gapSliver({ S, candy: cg, glow: 1 });
  return S.back + S.paper + frameEnd(S, t, gap + held + arm + tips);
}

// ---------------------------------------------------------------- shot 33: the calm beat, shadow still at the door centre
function draw33(t, x) {
  const th = frameStart(x, t, 33);
  const S = KH.home(null, t, { view: "H-DOOR", threat: th, pendant: 0, glow: 1, bar: 1 });
  const P = paperOf(S), br = lerp(GIRL_ID[33], 1, ease((t - x.t0) / (84.4 - x.t0)));
  const sh = KC.doorShadow(her, 0, { x: P.cx, y: P.feetY, k: P.k }, { dir: -1, silent: true, clip: [P.x0, P.y0, P.x1 - P.x0, P.y1 - P.y0] });
  const G = S.at.girl, gk = G.khh, gp = breathed(play(t, G_STAND).pose, br), gq = S.cam.project([7690, 4520, 0]), nk = S.k(7690, 4520), np = breathed(play(t, N_BACK).pose, br);
  const gpose = { ...gp, expr: "calm" }, npose = { ...np, expr: "calm" };
  logSurface({ id: "floor", a: [0, G.y], b: [1080, G.y] });
  const gat = { x: G.x, y: G.y, k: gk, yaw: 180, on: "floor" }, nat = { x: gq.x, y: gq.y, k: nk, yaw: 180, on: "floor" };
  const gh = probeHead(() => drawLayered(girl0, gpose, gat), "girl"), nh = probeHead(() => drawLayered(gran, npose, nat), "gran");
  if (gh) x.face(gh.head[0], gh.head[1], 0.4 * gk); if (nh) x.face(nh.head[0], nh.head[1], 0.4 * nk);
  const gap = KH.gapSliver({ S, candy: 0, glow: 1 });
  return S.back + sh + S.paper + drawLayered(gran, npose, nat) + drawLayered(girl0, gpose, gat) + frameEnd(S, t, gap);
}

// ---------------------------------------------------------------- shot 34: the bend, "Am I pretty?", SNIP (black from 87.45 is the board's)
function draw34(t, x) {
  const th = frameStart(x, t, 34);
  BEATS ??= KW.shotBeats(x.T, {});
  const view = KW.viewAt(t, BEATS), S = KH.home(null, t, { view, threat: th, pendant: 0, glow: 1, bar: 1 });
  const P = paperOf(S), u = x.u, td = u;
  // the shadow: drop .20 hh, snip at frame 70; from 1.3 s the clip's bottom is her hem line (hem 1.1 hh above the floor line, dropped with her)
  const drop = 0.20, dropped = drop * P.k * ease(td / (40 / 30)), hemY = P.feetY + dropped - 1.1 * P.k;
  const bot = td >= 1.3 ? Math.min(P.y1, hemY) : P.y1;
  const sh = KC.doorShadow(her, td, { x: P.cx, y: P.feetY, k: P.k }, { dir: -1, silent: true, drop, snipAt: 70 / 30, clip: [P.x0, P.y0, P.x1 - P.x0, bot - P.y0] });
  const G = S.at.girl, gp = breathed(play(t, G_STAND).pose, 0.3), gpose = { ...gp, expr: "calm" };
  const gq = S.cam.project([7690, 4520, 0]), nk = S.k(7690, 4520), np = breathed(play(t, N_BACK).pose, 0.3), npose = { ...np, expr: "calm" };
  logSurface({ id: "floor", a: [0, G.y], b: [1080, G.y] });
  const gat = { x: G.x, y: G.y, k: G.khh, yaw: 180, on: "floor" }, nat = { x: gq.x, y: gq.y, k: nk, yaw: 180, on: "floor" };
  const gh = probeHead(() => drawLayered(girl0, gpose, gat), "girl");
  if (gh) x.face(gh.head[0], gh.head[1], 0.4 * G.khh);
  const gap = KH.gapSliver({ S, candy: 0, glow: 1 });
  const cull = S.cam.depth([7690, 4520, 100]) < 60 || gq.x > 1500;
  return S.back + sh + S.paper + (cull ? "" : drawLayered(gran, npose, nat)) + drawLayered(girl0, gpose, gat) + frameEnd(S, t, gap);
}

export const shots = [{ shot: 31, draw: draw31 }, { shot: 32, draw: draw32 }, { shot: 33, draw: draw33 }, { shot: 34, draw: draw34 }];
