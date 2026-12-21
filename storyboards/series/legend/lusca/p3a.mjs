// The Lusca, slice p3a: shot 24 (F-STAND: he stands, waist-deep), 25 (FLAT-E: wading away hand in hand), 26 (F-HELD: the rope pulls the boy back).
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import * as LP from "../../../../tools/svg2d/lib/legend-lusca-plan.mjs";
import * as SEA from "../../../../tools/svg2d/lib/legend-lusca-sea.mjs";
import { scene } from "../../../../tools/svg2d/lib/legend-lusca-scene-flat.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { live } from "../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { reachTo } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { walk } from "../../../../tools/svg2d/lib/kit/moves.mjs";
import * as BM from "../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
const { clamp, lerp } = LU, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, TAU = 2 * Math.PI;
const BOY = preset("boy-fisher", { owner: "boy" }), PAPA = preset("papa-fisher", { owner: "papa" });
const aB = (d) => actor(BOY, { dir: d }), aP = (d) => actor(PAPA, { dir: d });
const who = (person, f) => ({ person, state: f });
const toHH = (at, p) => [(p[0] - at.x) / at.k, (at.y - p[1]) / at.k];
// hands to px targets (functions of the shot-local time), as p1a: the arm follows, no lean
function hands(A, st, pts, u, o = {}) {
  const at = st.at;
  for (const [S, p] of Object.entries(pts)) st = reachTo(A, { ...st, Y: st.Y ?? st.yaw }, S, (tt) => toHH(at, typeof p === "function" ? p(tt) : p), { t: u, t0: -100, t1: 1e9, ramp: o.ramp ?? 0.25, step: false, lean: 0, pose: o.pose ?? "open", reach: 0.97 });
  return { ...st, at };
}
const rest = (A, u) => { const s = A.rest(u); return { pose: s.pose, yaw: s.Y, Y: s.Y, x: s.x ?? 0 }; };

let CUR = null, KIT = null;   // the ctx + kit of the frame being drawn (the live() wrappers are built once outside draw)
// ================================================================================================ shot 24 (55.30-57.80)
// the boy: head and shoulders come up (55.40), two slaps (55.60), a cough (55.75), "Papa!" over his shoulder (55.95), the feet find the sand (56.45-56.70), "I can stand!" (56.75), a grin to Papa (57.55)
const T24 = 55.3, RISE = 1.1;
const boy24 = live(BOY, (u) => {
  const c = CUR, A = aB(-1), P0 = LP.PLACES.STAND, [px, py] = c.feet(P0), k = c.k([...P0, 0]), wl = c.pt([...P0, 0])[1];
  const up = sm((u - 1.15) / 0.3), under = 1 - sm((u - 0.08) / 0.3), kick = (1 - up) * 7 * Math.sin(TAU * 3.1 * u);
  const dy = RISE * k * (1 - up) + 2.2 * k * under + kick;   // the feet hang below until they find the sand
  const at = { x: px, y: py + dy, k, yaw: -20 };
  const s = { ...rest(A, u), at, yaw: -20, Y: -20 }, t = T24 + u;
  const cough = Math.exp(-((u - 0.5) ** 2) / 0.01);
  s.pose = { ...s.pose, pitch: (s.pose.pitch ?? 0) + 11 * cough };
  s.pose.expr = u < 0.62 ? { state: "scream" } : { state: u < 1.1 ? "fear" : "smile", talk: KIT.talk("L13", t) };
  const look = u < 0.62 ? 0 : u < 1.1 ? -40 : u < 1.5 ? -8 : u < 2.2 ? -4 : -30;
  const nod = u > 1.15 && u < 1.6 ? 22 * Math.sin(Math.PI * clamp((u - 1.15) / 0.45)) : 0;
  s.pose.head = { ...(s.pose.head ?? {}), yaw: (s.pose.head?.yaw ?? 0) + look, nod: (s.pose.head?.nod ?? 0) + nod };
  const wy = wl - 6, lift = (tt) => (tt > 0.22 && tt < 0.52 ? 0.5 * (1 - Math.cos(TAU * (tt - 0.22) / 0.15)) : 0);
  const arm = (side) => (tt) => {
    const out = sm((tt - 1.55) / 0.35) * (1 - sm((tt - 2.4) / 0.3)), a = lift(tt - 0.02 * side);
    return [px + side * (0.85 * k + 0.55 * k * out), wy + (1 - out) * 0.35 * k * (tt > 0.6 ? 1 : 0.2) - 0.55 * k * a + 0.03 * k * Math.sin(TAU * 1.3 * tt + side)];
  };
  return hands(A, s, { L: arm(-1), R: arm(1) }, u, { pose: "open" });
}, { seed: 7, amount: 0.8, pin: ["L", "R"] });
// Papa: up on his knees at 55.60 (water to the chest), wipes his face with the near hand 56.0-56.5, sees him, a breath out, a smile at 57.2
const PK = { k: 170, x: 275, y: 1525, plan: [822, 55] };   // y 75 px below the plan point's feet: he kneels in the hollow, the waterline (1140) stands 0.8 hh over his thigh
const papa24 = live(PAPA, (u) => {
  const c = CUR, A = aP(1), { k, x: px, y: py } = PK, up = sm((u - 0.3) / 0.7), dy = 2.2 * k * (1 - up);
  const wipe = sm((u - 0.62) / 0.3) * (1 - sm((u - 1.3) / 0.3)), face = [px - 0.5 * k, py - 4.05 * k], rest0 = [px + 0.5 * k, py - 1.75 * k];
  const hand = () => { const tt = u, w = sm((tt - 0.62) / 0.3) * (1 - sm((tt - 1.3) / 0.3)); return [lerp(rest0[0], face[0], w) + 0.12 * k * w * Math.sin(TAU * 2.2 * tt), lerp(rest0[1], face[1], w) + 0.1 * k * w * Math.sin(TAU * 2.2 * tt + 1)]; };
  const s = BM.kneelTo(aP(1), 9, { k, x: px, y: py + dy, yaw: 35, expr: "calm", hand });
  const sm2 = sm((u - 1.9) / 0.3);
  s.pose.expr = u < 1.1 ? "calm" : u < 1.9 ? "tender" : "smile";
  s.pose.head = { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) + (u > 1.0 && u < 1.9 ? -4 : 0) };
  s.pose.breath = u > 1.7 ? 0.5 + 0.5 * Math.sin(TAU * (u - 1.7) / 0.9) : (s.pose.breath ?? 0);
  return s;
}, { seed: 3, amount: 0.6, pin: ["L", "R"] });
function shot24(t, x) {
  const u = t - x.t0; KIT = x;
  return scene(x, t, { pool: [...LP.PLACES.STAND, 90], boy: who(BOY, (c) => { CUR = c; return boy24(u); }), papa: { ...who(PAPA, (c) => { CUR = c; return papa24(u); }), p: PK.plan } });
}

// ================================================================================================ shot 25 (57.80-60.40)
// FLAT-E, seen from behind at k 69: Papa right, the boy at his left, hand in hand, a slow wade (T 32 f), the boy skips a step (58.6), Papa's head bends to him (59.0)
const T25 = 57.8, WADE = { T: 32 / 30, step: 0.4, bob: 0.014, stance: 16 / 30 + 0.12, lean: 3 };
const wadeState = (A, t, yaw, at) => {
  const g = walk(t, { gait: "quiet", view: yaw, tune: WADE }, A.P);
  return { pose: { ...g, cloth: { run: 0, kneel: 0, sit: 0 }, expr: "calm" }, yaw, Y: yaw, x: 0, at: { ...at, yaw } };
};
const feet25 = (c, u, who) => c.feet(who === "papa" ? [960 + 50 * (u / 2.6), -58] : [945 + 50 * (u / 2.6), -150]);
const grip25 = (c, u) => { const a = feet25(c, u, "boy"), b = feet25(c, u, "papa"), k = c.k([970, -100, 0]); return [(a[0] + b[0]) / 2 + 0.12 * k, (a[1] + b[1]) / 2 - 2.35 * k + 0.07 * k * Math.sin(TAU * u / 1.07)]; };
const papa25 = live(PAPA, (u) => {
  const c = CUR, A = aP(1), [px, py] = feet25(c, u, "papa"), k = c.k([985, -58, 0]);
  const s = wadeState(A, u + 0.35, 166, { x: px, y: py, k }), bend = sm((u - 1.05) / 0.35) * (1 - sm((u - 2.1) / 0.4));
  s.pose.head = { ...(s.pose.head ?? {}), yaw: -22 * bend, nod: 14 * bend, tilt: 6 * bend };
  return hands(A, s, { L: () => grip25(c, u) }, u, { pose: "hold", ramp: 0.01 });
}, { seed: 3, amount: 0.5, pin: ["L", "R"] });
const boy25 = live(BOY, (u) => {
  const c = CUR, A = aB(1), [px, py] = feet25(c, u, "boy"), k = c.k([985, -150, 0]);
  const skip = sm((u - 0.65) / 0.3), hop = 0.2 * k * Math.sin(Math.PI * clamp((u - 0.7) / 0.35));
  const s = wadeState(A, u * 1.12 + 0.2 + 0.5 * skip, 168, { x: px, y: py - hop, k });
  s.pose.head = { ...(s.pose.head ?? {}), yaw: 8 * Math.sin(Math.PI * clamp((u - 1.25) / 0.8)), nod: -4 };
  return hands(A, s, { R: () => grip25(c, u) }, u, { pose: "hold", ramp: 0.01 });
}, { seed: 7, amount: 0.5, pin: ["L", "R"] });
function shot25(t, x) {
  const u = t - x.t0; KIT = x;
  const ring = sm((t - 59.6) / 0.8), ringSvg = (c) => (t > 59.5 && t < 60.5 ? `<ellipse cx="560" cy="1400" rx="${Math.round(60 + 520 * ring)}" ry="${Math.round(14 + 120 * ring)}" fill="none" stroke="#dff3f6" stroke-width="5" opacity="${(0.5 * Math.sin(Math.PI * clamp(ring))).toFixed(2)}"/>` : "");
  return scene(x, t, { boy: who(BOY, (c) => { CUR = c; return boy25(u); }), papa: who(PAPA, (c) => { CUR = c; return papa25(u); }), extra: (c) => ({ mid: ringSvg(c) }) });
}
export const shots = [{ shot: 24, draw: shot24 }, { shot: 25, draw: shot25 }];
