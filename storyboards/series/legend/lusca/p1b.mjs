// Lusca slice p1b: shots 3, 4, 5, 6 (SHOT-SPEC-P1.md 102-140, director's notes C1-slice-notes.md line p1b). Built on proof/scene-boat.mjs (3B, 4, 5A) + the boat scene composer.
//   3  3.70-6.60  A F-BOYSIDE / B F-SWELL: the boy leans on the gunwale, bubbles, the sea swells; Papa behind left, back to us, hauls the net
//   4  6.60-7.60  F-PAPANET: Papa freezes (note: 60 px left, left hand on his own knee, boy beside him, face clear)
//   5  7.60-9.50  A F-TILT / B F-SLIDE: the water drops, anchor line taut, the boy slides (one hand on the rail), Papa's arm comes in
//   6  9.50-11.10 F-CHOP: the rope snaps tight, Papa's fist with the knife chops the anchor line three times
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import { scene, persons } from "../../../../tools/svg2d/lib/legend-lusca-scene-boat.mjs";
import { anchorLine, knife } from "../../../../tools/svg2d/lib/legend-lusca-boat.mjs";
import { rope as ropeSvg } from "../../../../tools/svg2d/lib/legend-lusca-rope.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { live } from "../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { reachTo } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { leanOver, stiffSit } from "../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
const { clamp, lerp } = LU, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const P = persons(), Ab = actor(P.boy, { dir: 1 }), Ap = actor(P.papa, { dir: 1 }), Apl = actor(P.papa, { dir: -1 });
let CUR = null;   // ctx of the frame being drawn (the people read their k, seats and edges from it)
const toHH = (at, p, d = 1) => [d * (p[0] - at.x) / at.k, (at.y - p[1]) / at.k];
function hands(A, st, pts, u, pose = "open") {   // hands of a seated figure to px points (functions of u allowed)
  const at = st.at;
  for (const [S, p] of Object.entries(pts)) { if (!p) continue; st = reachTo(A, { ...st, Y: st.Y ?? st.yaw }, S, (tt) => toHH(at, typeof p === "function" ? p(tt) : p), { t: u, t0: -100, t1: 1e9, ramp: 0.3, step: false, lean: 0, pose, reach: 0.97 }); }
  return { ...st, at };
}
const expr = (st, e) => { st.pose.expr = { ...(typeof st.pose.expr === "object" ? st.pose.expr : { state: st.pose.expr }), ...(typeof e === "string" ? { state: e } : e) }; return st; };
const L = (person, f, seed, amount = 0.4, o = {}) => live(person, f, { seed, amount, ...o });

// ============================================================ shot 3
// A: the boy chin over the gunwale, right hand on its edge, looks down, says "Papa..." (L02) without turning; his eyes follow a bubble up. B: head left to Papa 5.10-5.40, "the sea is breathing", free hand rises + sinks with the water.
const boy3 = L(P.boy, (u) => { const c = CUR, k = c.bp([95, 0, 10]).k, e = c.gun(95), t = c.t, lvl = c.x.fr === "B" ? c.x.breath.level / 15 : 0;
  const look = t < 4.3 ? -0.7 : t < 4.6 ? -0.7 + 1.2 * sm((t - 4.3) / 0.3) : t < 4.9 ? 0.5 : -0.5;   // eyes down, follow a bubble up (4.3-4.6), burst (4.6), back
  const st = leanOver(Ab, u, { k, yaw: 35, edge: [e.x, e.y], hand: () => [e.x + 0.2 * k, e.y - 0.02 * k - 0.3 * k * lvl], snatch: -3, sitUp: false, expr: "wonder", look: () => look, blinks: [1.15, 2.1] });
  const yaw = -55 * sm((t - 5.10) / 0.30);   // head left to Papa, 5.10-5.40
  st.pose.head = { ...st.pose.head, yaw: (st.pose.head?.yaw ?? 0) + yaw };
  expr(st, { state: "talk", talk: c.x.talk("L02", t) }); if (t < 3.75) st.pose.expr = { ...st.pose.expr, state: "wonder", talk: 0 };
  return { ...st, seat: "bow", outside: null }; }, 7, 0.3);
// Papa: back to us, bent over the net, pulls 1.2 s apart, then (5.6 on) slower
const papaNet = L(P.papa, (u) => {
  const c = CUR, a = c.bp([45, 0, -4]), n = c.bp([21, 0, 36]), t = c.t, ph = t < 5.6 ? t / 1.2 : 5.6 / 1.2 + (t - 5.6) / 2.4, pull = 15 * (1 - Math.cos(2 * Math.PI * ph));
  const st = stiffSit(Apl, u, { k: a.k, yaw: 160, seat: [a.x, a.y], floor: c.floor(45), shake: 0, expr: "calm", look: -0.3 }); st.pose.pitch = 20;
  return { ...hands(Apl, st, { L: [n.x - 0.3 * a.k + pull, n.y], R: [Math.max(n.x + 0.2 * a.k, a.x + 0.05 * a.k) + pull, n.y + 0.2 * a.k] }, u), seat: "mid" };
}, 3, 0.3, { listen: [{ at: 3.75, to: 4.2, toward: 90 }, { at: 5.15, to: 6.5, toward: 90 }] });
function shot3(t, x) { const u = t - x.t0; return scene(x, t, { net: { at: [21, 0], up: 16 }, bucket: { at: [137, -24], up: 22, fish: 3 }, boy: (c) => { CUR = c; return boy3(u); }, papa: (c) => { CUR = c; return papaNet(u); } }); }

// ============================================================ shot 4
// F-PAPANET: Papa k 224 facing us (yaw 30), 60 px left of the proof, right hand on the net, LEFT hand on his own knee (note: the near arm never crosses the boy). One pull 6.60-6.80, stop 6.90, eyes wide 7.00, eyes to the bow 7.10, head 7.15-7.35.
const papa4 = L(P.papa, (u) => { const c = CUR, a = c.bp([45, 0, -4]), t = c.t, ax = a.x - 60, pull = 0.3 * a.k * Math.sin(Math.PI * clamp((t - 6.6) / 0.2));
  const fear = 0.7 * sm((t - 7.0) / 0.1), look = -0.8 * sm((t - 7.1) / 0.1), hy = -12 * sm((t - 7.15) / 0.2);
  const st = stiffSit(Ap, u, { k: a.k, yaw: 30, seat: [ax, a.y], floor: c.floor(45), shake: 0, expr: t < 7.0 ? "calm" : "fear", look: t < 7.1 ? 0 : look }); st.pose.pitch = 12;
  st.pose.head = { ...st.pose.head, yaw: hy }; if (t >= 7.0) st.pose.expr = { ...st.pose.expr, amount: fear };
  return { ...hands(Ap, st, { R: [410, 1330 - pull] }, u), seat: "mid" }; }, 3, 0.12);
const boy4 = L(P.boy, (u) => { const c = CUR, a = c.bp([95, 38, -4]); return { ...stiffSit(Ab, u, { k: a.k, yaw: 35, seat: [a.x, a.y], floor: c.floor(95, 38), shake: 0, hands: "lap", expr: "wonder", look: 0.2 }), seat: "bow" }; }, 7, 0.15);
function shot4(t, x) { const u = t - x.t0; return scene(x, t, { bubbles: false, net: { at: [21, 0], up: 0 }, lusca: (c) => ({ front: anchorLine(c.cam, x.pose, t, { mode: "slack" }) }), boy: (c) => { CUR = c; return boy4(u); }, papa: (c) => { CUR = c; return papa4(u); } }); }

// ============================================================ shot 5
const papa5 = L(P.papa, (u) => { const c = CUR, a = c.bp([45, 0, -4]), th = c.bp([10, 40, 24]), t = c.t; const st = stiffSit(Ap, u, { k: a.k, yaw: 40, seat: c.x.fr === "B" ? [-110, 1188] : [a.x, a.y], floor: c.floor(45), shake: 0, expr: t < 8.6 ? "scream" : "fear", look: 0.4 }); st.pose.pitch = -14;
  if (t >= 8.6) expr(st, { state: "fear" }); else expr(st, { state: "talk", talk: c.x.talk("L03", t) });
  const B = c.x.fr === "B", fist = [40 + 150 * sm((t - 9.2) / 0.3), 1050], r = hands(Ap, st, { R: [th.x, th.y], L: B ? fist : [a.x - 1.5 * a.k, a.y - 3.2 * a.k] }, u, "open");
  return { ...r, seat: "mid", ...(B ? { outside: { limb: "L", below: 0, w: 0.16 }, hand: fist } : {}) }; }, 3, 0.1);
const boy5 = L(P.boy, (u) => { const c = CUR, t = c.t, X = t < 8.7 ? 95 + 35 * sm((t - 8.05) / 0.65) : 130 + 20 * sm((t - 8.7) / 0.5), a = c.bp([X, 10, -2 + (c.x.fr === "B" ? 14 * sm((t - 8.7) / 0.4) : 0)]), g = c.gun(X);
  const st = stiffSit(Ab, u, { k: a.k, yaw: 35, seat: [a.x, a.y], floor: c.floor(X, 10), shake: 0, hands: "lap", expr: "fear", look: t > 9 ? -0.7 : -0.5 }); st.pose.pitch = c.x.fr === "B" ? 8 : -25 * sm((t - 7.9) / 0.15);
  const up = c.x.fr === "B" ? [g.x + 0.3 * a.k, g.y + 0.05 * a.k] : [a.x + 1.3 * a.k, a.y - 2.6 * a.k];   // B: left hand on the rail, the right arm up the rope
  return { ...hands(Ab, st, { R: c.x.fr === "B" ? [150, 1010] : [g.x + 0.1 * a.k, g.y + 0.05 * a.k], L: up }, u), seat: "bow" }; }, 7, 0.1);   // A: right hand grips the rail, left arm out
const anchorTaut = (c, x, t) => { const sh = t >= 7.75 ? 4 * Math.sin(60 * t) : 0; return `<g transform="translate(${sh.toFixed(1)} ${(0.5 * sh).toFixed(1)})">${anchorLine(c.cam, x.pose, t, { mode: t >= 7.75 ? "taut" : "slack" })}</g>`; };
function shot5(t, x) { const u = t - x.t0;
  return scene(x, t, { lean: 1, shake: t < 8.15 ? 8 * clamp((t - 7.75) / 0.05) : 8 * (1 - sm((t - 8.15) / 0.2)), net: { at: [21, 0], up: 0 }, bucket: { at: [137, -24], tip: 20, slide: 6, up: 0, fish: 3 }, rope: { mode: "between", sag: x.fr === "B" ? 12 : 60 }, lusca: (c) => ({ front: anchorTaut(c, x, t) }), boy: (c) => { CUR = c; return boy5(u); }, papa: (c) => { CUR = c; return papa5(u); } }); }

export const shots = [{ shot: 3, draw: shot3 }, { shot: 4, draw: shot4 }, { shot: 5, draw: shot5 }];
