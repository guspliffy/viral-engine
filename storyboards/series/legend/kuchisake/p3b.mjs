// Kuchisake-onna, board slice p3b = shots 28-30 (SHOT-SPEC-P3.md lines 76-136 + SHOT-SPEC-P1.md rules, 10 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
// Frame order (home inside): S = KH.home(...) -> S.back -> [KC.doorShadow | S.paper] -> people -> S.mid -> S.front -> [KH.gapSliver] -> S.light -> LK.grade() -> LK.vignette() -> LK.grain(frame).
// Shot 28 H-GIRL: the click (girlL -> girl at 69.00), hand to the cheek, eyes wide, "...nine" far away. Shot 29 H-WIDE: the lamp dies, the paper turns blue, a shadow's edge enters.
// Shot 30 H-DOOR: the tall shadow slides along the paper and stops at the door: "One is missing."
import * as LK from "../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KH from "../../../../tools/svg2d/lib/legend-kuchi-home.mjs";
import * as KC from "../../../../tools/svg2d/lib/legend-kuchi-creature.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-kuchi-props.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const easeOut = (u) => { u = clamp(u); return 1 - (1 - u) * (1 - u); };

const girl = preset("girl-school", { owner: "girl", cheek: "right" });
const girlL = preset("girl-school", { owner: "girl", cheek: "left" });
const gran = preset("granny-kappogi", { owner: "gran" });
const her = KC.kuchi();
const G28 = actor(girl, { dir: 1 }).stand(6), G28L = actor(girlL, { dir: 1 }).stand(6);
const H28 = actor(girl, { dir: 1 }).hideFace(3.8), H28L = actor(girlL, { dir: 1 }).hideFace(3.8);
const G29 = actor(girl, { dir: -1 }).stand(3), N29 = actor(gran, { dir: -1 }).point(3.0);
const G30 = actor(girl, { dir: -1 }).stand(3.5), N30 = actor(gran, { dir: -1 }).stand(3.5);

const HAND = false;
const T_CLICK = 69.10 - 0.10;   // 69.00 the click; the eyes go wide at 69.10

function probe(fn) { const prev = globalThis.__HEADLOG; globalThis.__HEADLOG = []; fn(); const h = globalThis.__HEADLOG; globalThis.__HEADLOG = prev; return h; }
const headOf = (heads, owner) => heads.find((h) => h.owner === owner);

// the frame: mood first (the same threat goes to the set), then the home call order of the lib header
function frame(x, t, n, o, build) {
  resetIds(); LK.resetIds(); KP.resetIds();
  const th = LK.shotThreat(n, (t - x.t0) / (x.t1 - x.t0));
  LK.mood(th);
  const S = KH.home(null, t, { ...o, threat: th });
  const r = build(S);
  return S.back + (r.under ?? S.paper) + r.people + S.mid + S.front + (r.over ?? "") + S.light + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));
}
// a plan point on the screen: { x, y, k } (k = stock k = 25.5 x px per cm there)
const at3 = (S, p) => { const q = S.cam.project(p); return { x: q.x, y: q.y, k: 25.5 * q.s }; };
// the paper (door leaves, h 25..172) as a screen polygon, for a clip of the shadow (the view is oblique in H-WIDE)
function paperPoly(S) {
  const D = KH.PLACE.DOOR, ps = [[D.x0, 4400, D.pb], [D.x1, 4400, D.pb], [D.x1, 4400, D.pt], [D.x0, 4400, D.pt]].map((p) => S.cam.project(p));
  return ps;
}
function clipped(S, svg) {
  const ps = paperPoly(S), id = LK.uid("pp");
  return `<clipPath id="${id}"><path d="M${ps.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join("L")}Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>`;
}

// ------------------------------------------------------------------------------------------------ shot 28
function draw28(t, x) {
  return frame(x, t, 28, { view: "H-GIRL", pendant: 1, bar: 1 }, (S) => {
    const click = t >= T_CLICK, gp = click ? girl : girlL;
    // SPEC FALLBACK (SHOT 28 ACTING): the hand to the cheek (A.hideFace tc 0..0.45) fails armcheck at k 374 (ARM_POP, CROSS, ARM_RATIO) and does not reach the cheek: dropped, click + eyes kept. HAND = true brings it back.
    const hand = HAND && t >= 69.10 ? (click ? H28 : H28L) : null;
    const s = hand ? play(clamp((t - 69.10) * 0.9, 0, 0.45), hand) : play(x.u, click ? G28 : G28L), p = s.pose;
    const look = t >= 70.15 ? 0.6 * smooth((t - 70.15) / 0.25) : 0;
    const pose = { ...p, expr: t >= 69.10 ? { state: "fear", look } : { state: "calm", look: 0 } };
    // the head lands on the design anchor (540, 857): the plan point leaves the stock head 117 px right, so the feet move by a fixed stand probe (only the head moves with the hand)
    const at = { x: S.at.girl.x, y: S.at.girl.y, k: S.at.girl.khh, yaw: 0, on: "floor" };
    const h0 = headOf(probe(() => drawLayered(girl, play(0, G28).pose, at)), "girl");
    at.x += 540 - h0.head[0]; at.y += 857 - h0.head[1];
    const gs = drawLayered(gp, pose, at);
    const gh = headOf(probe(() => drawLayered(gp, pose, at)), "girl");
    if (gh) { x.face(gh.head[0], gh.head[1], 80); globalThis.__P3B28 = { head: gh.head, k: at.k }; }
    return { people: gs };
  });
}

// ------------------------------------------------------------------------------------------------ shot 29
function draw29(t, x) {
  const T29 = x.T[29], u = t - T29;
  const cord = u < 0.14 ? 1 : 0;
  return frame(x, t, 29, { view: "H-WIDE", pull: T29, cord, glow: 1 - KH.pendantFade(t, T29), bar: 1 }, (S) => {
    // shadow (from 73.30): her edge enters the left of the paper; at.x from the paper's left edge - 0.4 hh to + 0.6 hh, linear
    let under = null;
    if (t >= 73.30) {
      const k = at3(S, [7600, 4400, 0]).k * 1.02, left = S.cam.project([KH.PLACE.DOOR.x0, 4400, 0]);
      const sx = left.x + k * lerp(-0.4, 0.6, clamp((t - 73.30) / (x.t1 - 73.30)));
      const feet = S.cam.project([7600, 4400, 0]);
      under = clipped(S, KC.doorShadow(her, 0, { x: sx, y: feet.y, k }, { dir: -1, silent: true })) + S.paper;
    }
    const ga = S.at.girl, gat = { x: ga.x, y: ga.y, k: ga.khh, yaw: 180, on: "floor" };
    const gs = drawLayered(girl, play(u, G29).pose, gat);
    const na = at3(S, [7660, 4630, 35]), nat = { x: na.x, y: na.y, k: na.k, yaw: -90, on: "floor" };
    const np = play(Math.max(0, 1.4 - 1.6 * u), N29), npose = t >= 72.2 ? { ...np.pose, expr: { state: "calm", look: -0.6 * smooth((t - 72.2) / 0.3) } } : np.pose;   // head turns to the paper at 72.2
    const ns = drawLayered(gran, npose, nat);
    globalThis.__P3B29 = { girl: gat, gran: nat, grandYaw: np.yaw };
    return { under, people: gs + ns };
  });
}

// ------------------------------------------------------------------------------------------------ shot 30
function draw30(t, x) {
  const u = t - x.t0;
  return frame(x, t, 30, { view: "H-DOOR", pendant: 0, glow: 1, bar: 1 }, (S) => {
    const k = at3(S, [7600, 4400, 0]).k * 1.02;
    const x0 = S.cam.project([7380, 4400, 0]).x, x1 = S.cam.project([7600, 4400, 0]).x, feet = S.cam.project([7600, 4400, 0]);
    const sx = lerp(x0, x1, easeOut((t - x.t0) / 1.0));
    const under = clipped(S, KC.doorShadow(her, 0, { x: sx, y: feet.y, k }, { dir: -1, silent: true })) + S.paper;
    const ga = S.at.girl, gat = { x: ga.x, y: ga.y, k: ga.khh, yaw: 180, on: "floor" };
    const gp0 = play(u, G30).pose, w = 1.6, hy = lerp(-20, 0, smooth((t - x.t0) / (74.7 - x.t0)));
    const gpose = { ...gp0, breathAmp: (gp0.breathAmp ?? 0.05) * w, breathSh: (gp0.breathSh ?? 0.05) * w, head: { ...gp0.head, yaw: (gp0.head?.yaw ?? 0) + hy } };
    const gs = drawLayered(girl, gpose, gat);
    const na = at3(S, [7690, 4520, 35]), nat = { x: na.x, y: na.y, k: na.k, yaw: 180, on: "floor" };
    const ns = drawLayered(gran, play(u, N30).pose, nat);
    return { under, people: gs + ns, over: KH.gapSliver({ S, candy: 0, glow: 1 }) };
  });
}

export const shots = [{ shot: 28, draw: draw28 }, { shot: 29, draw: draw29 }, { shot: 30, draw: draw30 }];
