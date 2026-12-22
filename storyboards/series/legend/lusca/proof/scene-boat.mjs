// The Lusca S0a proof board: the boat scene composer (tools/svg2d/lib/legend-lusca-scene-boat.mjs) on the specified shots, real kit, real moves, real light, 1080 x 1920.
//   node storyboards/series/legend/lusca/proof/scene-boat.mjs list                       -> the frames
//   node storyboards/series/legend/lusca/proof/scene-boat.mjs one <i> <out.png> [w]      -> one still (default 540 px wide)
//   node storyboards/series/legend/lusca/proof/scene-boat.mjs sheets [--out <dir>]       -> weights table + sceneA-1.jpg, sceneA-2.jpg, sceneA-frame0.jpg
// As a board (limbgate / headcheck / render --layout): TIMELINE = one 1 s slot per frame; draw(time) = frame floor(time).
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { kitAt } from "../board.mjs";
import * as LU from "../../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import * as SEA from "../../../../../tools/svg2d/lib/legend-lusca-sea.mjs";
import * as K from "../../../../../tools/svg2d/lib/folklore/cast/lusca.mjs";
import { scene, persons, leapFish } from "../../../../../tools/svg2d/lib/legend-lusca-scene-boat.mjs";
import { resetIds as stockReset } from "../../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { live } from "../../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { rope as ropeSvg } from "../../../../../tools/svg2d/lib/legend-lusca-rope.mjs";
import { reachTo } from "../../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { leanOver, rowSeat, stiffSit, ripRope } from "../../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
const { E, M, clamp, lerp } = LU, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const W = 1080, H = 1920, FPS = 30, HEAD = "", SUBS = { on: false };
const P = persons(), Ab = actor(P.boy, { dir: 1 }), Ap = actor(P.papa, { dir: 1 }), Apl = actor(P.papa, { dir: -1 }), Abl = actor(P.boy, { dir: -1 });
let CUR = null;   // the ctx of the frame being drawn (a slice computes k and edges from numbers instead; a proof reads them from ctx)
const toHH = (at, p, d = 1) => [d * (p[0] - at.x) / at.k, (at.y - p[1]) / at.k];
// both hands of a seated figure to px points (functions of u allowed), pose "open" or "hold"
function hands(A, st, pts, u, pose = "open") {
  const at = st.at;
  for (const [S, p] of Object.entries(pts)) { if (!p) continue; st = reachTo(A, { ...st, Y: st.Y ?? st.yaw }, S, (tt) => toHH(at, typeof p === "function" ? p(tt) : p), { t: u, t0: -100, t1: 1e9, ramp: 0.3, step: false, lean: 0, pose, reach: 0.97 }); }
  return { ...st, at };
}
const withAt = (st, at) => ({ ...st, at: st.at ?? at });

// ------------------------------------------------------------------------------------------------------------------ the people, built once
// (a slice computes k and edges from its own numbers; the proof reads them from the ctx of the frame: CUR)
const L = (person, f, seed, amount = 0.4) => live(person, (u) => f(u), { seed, amount });
const cc = () => CUR, sit = (c, person, name) => c.seat(name, person);
const expr = (st, e) => { st.pose.expr = { ...(typeof st.pose.expr === "object" ? st.pose.expr : { state: st.pose.expr }), ...(typeof e === "string" ? { state: e } : e) }; return st; };

// shots 1 / 3: the boy leans on the south gunwale at X 95; Papa sits low at X 45 with his back to us, hauling the net
const boyLean = (o) => L(P.boy, (u) => { const c = cc(), k = c.bp([95, 0, 10]).k, e = c.gun(95), hand = o.hand ?? ((tt) => [548 + 10 * Math.sin(2.1 * (c.x.t0 + tt)), c.wl(548) + 22]);
  return { ...leanOver(Ab, u, { k: o.k ?? k, yaw: o.yaw ?? 35, edge: o.edge ?? [e.x, e.y], hand, snatch: o.snatch, sitUp: o.sitUp, lean: o.lean, expr: o.expr ?? "wonder", look: o.look ?? (() => -0.55), blinks: [1.15] }), seat: "bow" }; }, 7, 0.4);
const proofBoy = boyLean({});
const papaNet = L(P.papa, (u) => {
  const c = cc(), a = c.bp([45, 0, -4]), pull = 15 * (1 - Math.cos(2 * Math.PI * (c.t) / 1.2)), n = c.bp([21, 0, 36]);
  const st = stiffSit(Apl, u, { k: a.k, yaw: 160, seat: [a.x, a.y], floor: c.floor(45), shake: 0, expr: "calm", look: -0.3 }); st.pose.pitch = 20;
  return { ...hands(Apl, st, { L: [n.x - 0.3 * a.k + pull, n.y], R: [Math.max(n.x + 0.2 * a.k, a.x + 0.05 * a.k) + pull, n.y + 0.2 * a.k] }, u), seat: "mid" };   // his right hand stays on his own side of the body (no sling across the chest)
}, 3, 0.3);
const Rt = (ts) => ts;
// the rowers: Papa faces the stern (the camera), the boy sits behind us on the stern thwart (back to the camera) or in front of Papa
const papaRow = (yaw, effort, id) => (u) => { const c = cc(), s = c.seat("mid", P.papa); const st = rowSeat(Ap, u, { k: s.k, yaw, seat: s.seat, floor: s.floor, T: 40 / 30, effort, row: [13.1 - c.x.t0, Infinity], grips: c.grips(yaw) });
  if (id) expr(st, { state: "talk", talk: c.x.talk(id, c.t) }); return { ...st, seat: "mid" }; };
const boyBack = (name = "stern", hands = "lap", look = 0) => (u) => { const c = cc(), s = c.seat(name, P.boy); return { ...stiffSit(Ab, u, { k: s.k, yaw: 180, seat: s.seat, floor: s.floor, shake: 0, hands, expr: "calm", look }), seat: name }; };

// ------------------------------------------------------------------------------------------------------------------ the frames
const ROPE_L = { to: [-120, 1500] };
export const FRAMES = [
  { id: "1-0.0", t: 0.0, build: (x, t, st) => shot1(x, t, st) },
  { id: "1-1.6", t: 1.6, build: (x, t, st) => shot1(x, t, st) },
  { id: "2-2.4", t: 2.4, build: (x, t, st) => shot2(x, t, st) },
  { id: "2-3.1", t: 3.1, build: (x, t, st) => shot2(x, t, st) },
  { id: "3B-6.2", t: 6.2, build: (x, t, st) => shot3(x, t, st) },
  { id: "4-7.2", t: 7.2, build: (x, t, st) => shot4(x, t, st) },
  { id: "5A-8.3", t: 8.3, build: (x, t, st) => shot5(x, t, st) },
  { id: "8A-13.5", t: 13.5, build: (x, t, st) => shot8(x, t, st) },
  { id: "10-20", t: 20.0, build: (x, t, st) => shot10(x, t, st) },
  { id: "11B-24.6", t: 24.6, build: (x, t, st) => shot11(x, t, st) },
  { id: "14-32.3", t: 32.3, build: (x, t, st) => shot14(x, t, st) },
  { id: "16-39", t: 39.0, build: (x, t, st) => shot16(x, t, st) },
  { id: "17B-42.2", t: 42.2, build: (x, t, st) => shot17(x, t, st) },
  { id: "18-44.3", t: 44.3, build: (x, t, st) => shot18(x, t, st) },
  { id: "19-46.5", t: 46.5, build: (x, t, st) => shot19(x, t, st) },
  { id: "20A-47.6", t: 47.6, build: (x, t, st) => shot20(x, t, st) },
  { id: "8B-15.0", t: 15.0, build: (x, t, st) => shot8B(x, t, st) },
];
// shot 8B: HIGH: the boat rows right, two small shapes, the lantern a warm dot; the hole's shadow turns toward the boat (not on the director's proof list: the composer's HIGH view)
function shot8B(x, t, st) {
  const u = t - x.t0;
  return scene(x, t, { stats: st, boy: () => ({}), papa: () => ({}), lusca: (c) => { const b = c.bp([-60, 0, 0]); return { back: K.holeShadow(u, { cx: 540, cy: 1000, rx: 380, ry: 380, follow: [b.x, b.y], amt: 0.62 }) }; } });
}

// frame 0 (F2a, DC 3 + DN A1 / A3): the boy BEHIND the near side except his near arm (the composer cuts him at the rail), head pitched down ~27 deg, eyes on his own hand, mouth closed, far forearm on the
// gunwale; Papa 3/4 back at the net, both hands on it, the rope between their wrists (one 90 px sag); faces at y 640-760; his fingertips y 1010, the pale ones y 1150 (gap 140 -> 60 px by 1.6 s)
const boy1 = L(P.boy, (u) => { const c = cc(), k = c.bp([95, 0, 10]).k, e = c.gun(95), hand = (tt) => [548 + 10 * Math.sin(2.1 * (c.x.t0 + tt)), 1000];
  const st = leanOver(Ab, u, { k, yaw: 35, edge: [e.x, e.y + 0], hand, snatch: undefined, sitUp: false, lean: 40, expr: "calm", look: () => 0, blinks: [1.15] });
  st.pose.head = { ...st.pose.head, nod: 27, tilt: 50 }; st.pose.expr = { ...st.pose.expr, up: -1.2 }; return { ...st, seat: "bow" }; }, 7, 0.3);
const papa1 = L(P.papa, (u) => { const c = cc(), k = c.bp([45, 0, 10]).k, s = c.seatAt(P.papa, [45, 0, 24], { face: [250, 700], yaw: 160, k }), pull = 15 * (1 - Math.cos(2 * Math.PI * c.t / 1.2));
  const st = stiffSit(Apl, u, { k: s.k, yaw: 160, seat: s.seat, shake: 0, expr: "calm", look: -0.3 }); st.pose.pitch = 20;
  return { ...hands(Apl, st, { L: [110 + pull, 690], R: [170 + pull, 730] }, u), seat: "mid" }; }, 3, 0.3);
function shot1(x, t, st) {
  const u = t - x.t0, hand = (tt) => [548 + 10 * Math.sin(2.1 * (x.t0 + tt)), 1000];
  return scene(x, t, {
    stats: st, net: { at: [21, 0], up: 16 }, bucket: { at: [137, -24], up: 22, fish: 3 }, boy: (c) => { CUR = c; return boy1(u); }, papa: (c) => { CUR = c; return papa1(u); }, rope: { mode: "between", sag: 90 },
    lusca: () => ({ below: K.crowd(12, 41, null, u, { tip: (tt) => { const h = hand(tt); return [h[0] + 4, h[1] + 10]; }, heroK: 172, gap: (tt) => lerp(140, 60, sm(tt / 1.6)), rise: 1 }).svg }),
  });
}
// shot 2 (F2a, DC 15): LINE, close: the scene zooms 1.8x (the slice keeps its unzoomed px) so the water line lands on y 1050; his hand 260 px wide, the pale one 340; three fingertips break the surface (60 px zoomed)
// ~40 px from his, a ring each; a fish leaps over them (two jumps so both stills show one); his arm under water is tinted. Old spec numbers: hand (577, y), gunwale (517, 869), pale tips 2.25-2.45, snaps shut 3.00-3.12
const WL2 = (c) => c.wl(600), ZOOM2 = { s: 1.8, x: 600, wl: 1050 };
const boy2 = L(P.boy, (u) => { const c = cc(), sn = 0.82, y0 = WL2(c) - 55; const st2 = leanOver(Ab, u, { k: 264, yaw: 35, edge: [517, 905], hand: (tt) => [577 + 14 * sm(tt / 0.55) - (tt > sn ? 30 * sm((tt - sn) / 0.1) : 0), y0 - (tt > sn ? 190 * sm((tt - sn) / 0.1) : 0)], snatch: sn, sitUp: false, expr: "wonder", look: () => -0.4, blinks: [] }); st2.pose.head = { ...st2.pose.head, tilt: 50 * (1 - sm((u - sn) / 0.3)) }; return { ...st2, seat: "bow" }; }, 7, 0.3);
function shot2(x, t, st) {
  const u = t - x.t0;
  return scene(x, t, {
    stats: st, boy: (c) => { CUR = c; return boy2(u); }, papa: null, rope: { mode: "slack", to: [-200, 420] }, zoom: ZOOM2,
    lusca: (c) => {
      const SURF = WL2(c), tipY = lerp(SURF + 110, SURF - 33, sm((u - 0.2) / 0.1)), k = 270, tx = 668, closed = u >= 1.1;
      const arm = closed ? K.snapAt(u, { target: [577, SURF - 8], dir: -90, t0: 1.1, root: [640, SURF + 900], k, seed: 11, owner: "lusca.snap" }) : K.lusca({ root: [tx + 20, SURF + 900], rootDir: -92, target: [tx, tipY + 0.78 * k], dir: -90, state: "reach", k, seed: 11, owner: "lusca.reach" });
      const svg = arm.svg;
      const rings = u >= 0.25 && u < 1.1 ? SEA.rings([-30, 5, 38].map((dx, i) => ({ x: tx + dx, y: SURF, k: 16, t0: x.t0 + 0.28 + 0.05 * i, n: 2, life: 1.4 })), t) : "";   // one ring a fingertip
      const fish = leapFish(t, { from: [760, SURF + 6], to: [900, SURF + 6], apex: 170, len: 167, t0: x.t0 + 0.25, dur: 0.6 }) + leapFish(t, { from: [830, SURF + 4], to: [690, SURF + 4], apex: 150, len: 167, t0: x.t0 + 0.95, dur: 0.55 });
      return { back: SEA.under(svg, c.S, t, { y0: SURF - 10, y1: 2400, x0: 200, x1: 1080 }) + (u > 0.3 ? `<clipPath id="c2s"><rect x="0" y="0" width="1080" height="${SURF + 12}"/></clipPath><g clip-path="url(#c2s)">${svg}</g>` : ""), front: rings + fish };
    },
  });
}
// shot 3B: F-SWELL: the boy turns his head left to Papa, his free hand rises with the water; Papa at the net (back to us)
const boy3 = L(P.boy, (u) => { const c = cc(), k = c.bp([95, 0, 10]).k, e = c.gun(95), st = leanOver(Ab, u, { k, yaw: 35, edge: [e.x, e.y], hand: () => [e.x + 0.2 * k, e.y - 0.02 * k], snatch: -3, sitUp: false, expr: "talk", look: () => -0.5, blinks: [] });
  st.pose.head = { ...st.pose.head, yaw: -55 }; expr(st, { state: "talk", talk: c.x.talk("L02", c.t) }); return { ...st, seat: "bow", outside: null }; }, 7, 0.3);
function shot3(x, t, st) { const u = t - x.t0; return scene(x, t, { stats: st, net: { at: [21, 0], up: 16 }, bucket: { at: [137, -24], up: 22, fish: 3 }, boy: (c) => { CUR = c; return boy3(u); }, papa: (c) => { CUR = c; return papaNet(u); } }); }
// shot 4: F-PAPANET: Papa k 224 facing us (yaw 30), low at X 45, both hands on the net (470, 1330), (610, 1350), eyes wide, to the bow; the boy small behind right, still looking at the water
const papa4 = L(P.papa, (u) => { const c = cc(), a = c.bp([45, 0, -4]); const st = stiffSit(Ap, u, { k: a.k, yaw: 30, seat: [a.x, a.y], floor: c.floor(45), shake: 0, expr: "fear", look: -0.8 }); st.pose.pitch = 12; st.pose.head = { ...st.pose.head, yaw: -12 };
  return { ...hands(Ap, st, { R: [470, 1330], L: [610, 1350] }, u), seat: "mid" }; }, 3, 0.15);
const boy4 = L(P.boy, (u) => { const c = cc(), a = c.bp([95, 38, -4]); return { ...stiffSit(Ab, u, { k: a.k, yaw: 35, seat: [a.x, a.y], floor: c.floor(95, 38), shake: 0, hands: "lap", expr: "wonder", look: 0.2 }), seat: "bow" }; }, 7, 0.15);
function shot4(x, t, st) { const u = t - x.t0; return scene(x, t, { stats: st, net: { at: [30, 0], up: 0 }, boy: (c) => { CUR = c; return boy4(u); }, papa: (c) => { CUR = c; return papa4(u); } }); }
// shot 5A: F-TILT: Papa thrown back (right hand on the thwart, left arm out with the rope), facing right (yaw 40); the boy slides X 95 -> 130, torn off the gunwale: sits hard, trunk back, arms up and out, fear. Shake 8
const papa5 = L(P.papa, (u) => { const c = cc(), a = c.bp([45, 0, -4]), th = c.bp([10, 40, 24]); const st = stiffSit(Ap, u, { k: a.k, yaw: 40, seat: [a.x, a.y], floor: c.floor(45), shake: 0, expr: "scream", look: 0.4 }); st.pose.pitch = -14;
  return { ...hands(Ap, st, { R: [th.x, th.y], L: [a.x - 1.5 * a.k, a.y - 3.2 * a.k] }, u, "open"), seat: "mid" }; }, 3, 0.1);
const boy5 = L(P.boy, (u) => { const c = cc(), X = 95 + 35 * sm((c.t - 8.05) / 0.65), a = c.bp([X, 10, -2]); const st = stiffSit(Ab, u, { k: a.k, yaw: 35, seat: [a.x, a.y], floor: c.floor(X, 10), shake: 0, hands: "lap", expr: "fear", look: -0.5 }); st.pose.pitch = -25;
  return { ...hands(Ab, st, { R: [a.x - 0.6 * a.k, a.y - 3.0 * a.k], L: [a.x + 1.3 * a.k, a.y - 2.6 * a.k] }, u), seat: "bow" }; }, 7, 0.1);
function shot5(x, t, st) { const u = t - x.t0; return scene(x, t, { stats: st, lean: 1, shake: 8, net: { at: [21, 0], up: 0 }, bucket: { at: [137, -24], tip: 20, slide: 6, up: 0, fish: 3 }, boy: (c) => { CUR = c; return boy5(u); }, papa: (c) => { CUR = c; return papa5(u); } }); }
// shot 8A: F-OARS: the boy from behind on the stern thwart hugging himself, Papa on the middle thwart facing us (yaw 25), rowing, oars out
function shot8(x, t, st) { const u = t - x.t0; return scene(x, t, { stats: st, boy: (c) => { CUR = c; return boyB8(u); }, papa: (c) => { CUR = c; return papaR8(u); } }); }
const papaR8 = papaRow(25, 1, null), boyB8 = L(P.boy, boyBack("stern", "lap", 0), 7, 0.5);
// shot 10A: F-PAPA: Papa close k 232, yaw 20, rowSeat, talking (L06); the boy is below the frame
const papaR10 = papaRow(20, 1, "L06");
function shot10(x, t, st) { const u = t - x.t0; return scene(x, t, { stats: st, zoom: { s: 1.45, x: 540, y: 860, to: [540, 880] }, boy: null, papa: (c) => { CUR = c; return papaR10(u); }, rope: { mode: "slack", to: [1300, 1900] } }); }
// shot 11B: F-LOOKAWAY: Papa k 177 rowing slower (effort .5), face turned away (yaw 48, down at the oar blade) saying L08; the boy's dark head at the left edge (back view)
const papaR11 = (u) => { const st = papaRow(48, 0.5, "L08")(u); st.pose.expr = { ...st.pose.expr, look: -0.6 }; return st; };
function shot11(x, t, st) { const u = t - x.t0; return scene(x, t, { stats: st, boy: (c) => { CUR = c; return boyB11(u); }, papa: (c) => { CUR = c; return papaR11(u); } }); }
const boyB11 = L(P.boy, boyBack("stern", "lap", 0), 7, 0.5);
// shots 14-20: both on the middle thwart facing the stern: Papa (10, -27, 24) left, the boy (10, 27, 24) right
const twoK = { papa: [10, -27], boy: [10, 27] };
const seat2 = (c, who, o) => c.seatAt(P[who], [...twoK[who], 24], o);
const sit2 = (who, yaw, o = {}) => (u) => { const c = cc(), s = seat2(c, who, o.face ? { face: o.face, yaw, k: o.k } : {}), A = who === "papa" ? Ap : Ab; let st = stiffSit(A, u, { k: s.k, yaw, seat: s.seat, floor: s.floor, shake: o.shake ?? 0.25, hands: o.hands ?? "knees", expr: o.expr ?? "fear", look: o.look ?? 0 });
  if (o.pitch != null) st.pose.pitch = o.pitch; if (o.talk) expr(st, { state: "talk", talk: o.talk(c) }); if (o.hands2) st = o.hands2(st, c, u); return { ...st, seat: "mid" }; };
const papa14 = L(P.papa, sit2("papa", 35, { hands: "lap", expr: "tender", shake: 0 }), 3, 0.15), boy14 = L(P.boy, sit2("boy", -35, { hands: "lap", expr: "wonder", shake: 0 }), 7, 0.15);
function shot14(x, t, st) { const u = t - x.t0; return scene(x, t, { stats: st, boy: (c) => { CUR = c; return boy14(u); }, papa: (c) => { CUR = c; return papa14(u); } }); }
const papaStiff = L(P.papa, sit2("papa", 35, { talk: null, expr: "held" }), 3, 0.15), boyStiff = L(P.boy, sit2("boy", -35, { expr: "held" }), 7, 0.15);   // held breath: the `held` mouth (pressed line), never the open O
function shot16(x, t, st) {
  const u = t - x.t0;
  return scene(x, t, { stats: st, zoom: { s: 1.5, x: 540, y: 1150, to: [540, 1100] }, boy: (c) => { CUR = c; return boyStiff(u); }, papa: (c) => { CUR = c; return papaStiff(u); },
    lusca: (c) => c.rim([{ side: "L", X: 40, t0: 37.9 - x.t0 }, { side: "R", X: 70, t0: 38.35 - x.t0 }, { side: "L", X: 150, t0: 38.8 - x.t0 }, { side: "R", X: 175, t0: 39.1 - x.t0 }, { side: "L", X: 100, t0: 39.45 - x.t0 }, { side: "R", X: 20, t0: 39.3 - x.t0 }]) });
}
// shot 17B: F-PAPAFACE: N3's arm comes from the left behind Papa's shoulder and feels over HIM (hair); the boy at the right watches
const papa17 = L(P.papa, sit2("papa", 35, { talk: null, expr: "fear", shake: 0.25, face: [350, 830] }), 3, 0.15), boy17 = L(P.boy, sit2("boy", -35, { expr: "held" }), 7, 0.15);
function shot17(x, t, st) {
  const u = t - x.t0;
  return scene(x, t, { stats: st, boy: (c) => { CUR = c; return boy17(u); }, papa: (c) => { CUR = c; return papa17(u); },
    lusca: (c) => { const f = c.faces.find((q) => q.owner === "papa") ?? { x: 330, y: 830, rx: 90, ry: 120 };   // hair -> brow (above the eyes) -> one fingertip on the nose bridge: the hand hovers up and to the LEFT, both eyes stay clear
      const pts = [[f.x - 0.4 * f.rx, f.y - 1.05 * f.ry], [f.x - 0.05 * f.rx, f.y - 0.85 * f.ry], [f.x + 0.2 * f.rx, f.y - 0.68 * f.ry], [f.x + 0.04 * f.rx, f.y - 0.1 * f.ry]];
      const h = K.feelPath(u - 0.0, { points: pts, root: [-180, 300], rootDir: 15, k: 185, t0: 1.0, speed: 0.75, up: [f.x - 320, f.y - 480], seed: 9, touch: { id: "papa" }, owner: "lusca.feel" }); return { over: h.svg ?? h.back + h.front }; } });
}
// shot 18: F-ROPEWALK: the fingertips walk along the rope between the two wrists
const papa18 = L(P.papa, sit2("papa", 35, { hands: "lap", expr: "held", shake: 0.25, face: [284, 754] }), 3, 0.15), boy18 = L(P.boy, sit2("boy", -35, { hands: "lap", expr: "held", shake: 0.25, face: [759, 914] }), 7, 0.15);
function shot18(x, t, st) {
  const u = t - x.t0;
  return scene(x, t, { stats: st, boy: (c) => { CUR = c; return boy18(u); }, papa: (c) => { CUR = c; return papa18(u); },
    lusca: (c) => { const pts = c.ropePts ?? [[413, 1335], [545, 1470], [666, 1363]], mid = pts[Math.floor(pts.length / 2)], line = pts.length > 8 ? pts.filter((_, i) => i % 3 === 0) : pts;
      const h = K.feelPath(u, { points: line, root: [-40, 1250], rootDir: 0, wide: 450, t0: 0.7, speed: 0.75, up: [mid[0] - 120, mid[1] + 330], seed: 4, touch: { id: "rope" }, owner: "lusca.walk" }); return { over: h.svg ?? h.back + h.front }; } });
}
// shot 19: F-WRIST: the boy close, his wrist loop on his knee; the pale hand k 330 closes on the rope from the left (closeOnRope 46.20-46.60), the gap to his loop >= 0.35 hh
const boy19 = L(P.boy, sit2("boy", -35, { hands: "lap", expr: "held", shake: 0.4, look: 0.5, face: [645, 846] }), 7, 0.1);
function shot19(x, t, st) {
  const u = t - x.t0;
  return scene(x, t, { stats: st, boy: (c) => { CUR = c; return boy19(u); }, papa: null, rope: { mode: "taut", to: [-100, 1470] },
    lusca: (c) => { const A = c.ropePts, at = (f) => [lerp(A[0][0], A[1][0], f), lerp(A[0][1], A[1][1], f)], h = K.closeOnRope(u, { points: [at(0.75), at(0.9), at(1.0)], root: [-300, A[1][1] + 250], rootDir: -20, wide: 450, t0: 0.3, close: 0.6, speed: 0.75, up: [at(0.8)[0], at(0.8)[1] - 300], seed: 6, owner: "lusca.close" });
      return { over: h.svg ?? h.back + h.front }; } });
}
// shot 20A (F2a, DC 14): stern pulled down; Papa shouts "Jump!" with his two fists on the rope 200 px apart (ripRope, trunk back 25 deg after the jerks); the pale hand rips the line out (rippedOff, 420 px wide, 60 px gap)
// and springs open; the rope: taut from the fists to the pale hand until the rip, then it lies / hangs from the fists. Rim hands pull the stern down.
const papa20 = L(P.papa, (u) => { const c = cc(), s = seat2(c, "papa", {}), st = ripRope(Ap, u, { k: s.k, yaw: 25, seat: s.seat, floor: s.floor, jerks: [0.45, 0.95], gap: 200 * s.k / 200, expr: "scream", look: 0 }); expr(st, { state: "talk", talk: c.x.talk("L12", c.t) }); return { ...st, seat: "mid" }; }, 3, 0.4);
const boy20 = L(P.boy, sit2("boy", -35, { hands: "lap", expr: "held", shake: 0.4 }), 7, 0.4);
function shot20(x, t, st) {
  const u = t - x.t0;
  return scene(x, t, { stats: st, lean: 1, shake: 12, rope: false, boy: (c) => { CUR = c; return boy20(u); }, papa: (c) => { CUR = c; return papa20(u); },
    lusca: (c) => { const R = c.rim([{ side: "L", X: 40, t0: -9 }, { side: "R", X: 70, t0: -9 }, { side: "L", X: 150, t0: -9 }, { side: "R", X: 175, t0: -9 }, { side: "L", X: 100, t0: -9 }, { side: "R", X: 20, t0: -9 }]);
      const g = c.info.papa.grips ?? c.info.papa.st?.grips, gs = (g ?? [[560, 1380], [760, 1300]]).slice().sort((a, b) => a[0] - b[0]), g1 = gs[1], g2 = gs[0], d = [g2[0] - g1[0], g2[1] - g1[1]], l = Math.hypot(...d) || 1, e = (m) => [g2[0] + d[0] / l * m, g2[1] + d[1] / l * m];
      const pts = [e(60), e(140), e(230)], rip = 0.15, r = K.rippedOff(u, { points: pts, root: [-60, 1500], rootDir: 0, wide: 420, gap: 60, t0: -0.5, close: -0.2, rip, away: [1, -0.4], up: [g2[0] - 60, g2[1] + 380], seed: 6, owner: "lusca.rip" });
      const line = u < rip ? ropeSvg([e(300), g2, g1], "taut", t, { k: 200 }) : ropeSvg([g2, [g2[0] + 30, g2[1] + 150], [g2[0] - 40, g2[1] + 260]], "slack", t, { k: 200, sag: 20, sway: 0 });
      return { mid: R.mid, front: R.front, over: line + (r.svg ?? r.back + r.front) }; } });
}

// ------------------------------------------------------------------------------------------------------------------ board + stills
export const TIMELINE = FRAMES.map((f, i) => ({ id: "P" + String(i).padStart(2, "0"), at: i, end: i + 1 }));
export const DUR = FRAMES.length;
export const STATS = {};
export function draw(time) {
  const f = FRAMES[Math.min(FRAMES.length - 1, Math.floor(time))], t = f.t;
  LU.resetIds(); stockReset(); const x = kitAt(t); x.mood();
  const body = f.build(x, t, STATS);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LU.defs()}${body}</svg>`;
}
export const probe = (time) => ({ shot: "S0a", faces: [], props: [], caption: null, captionLine: null, talks: {} });

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2), arg = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d), req = createRequire(import.meta.url);
  const { chromium } = req("playwright");
  const png = async (svg, w) => { const h = Math.round(w * 16 / 9), br = await chromium.launch(), pg = await br.newPage({ viewport: { width: w, height: h } }); await pg.setContent(`<body style="margin:0">${svg.replace(`width="${W}" height="${H}"`, `width="${w}" height="${h}"`)}</body>`); const b = await pg.screenshot({ type: "png" }); await br.close(); return b; };
  const tmp = process.env.TMPDIR || "/tmp";
  if (a[0] === "list") FRAMES.forEach((f, i) => console.log(i, f.id, "t", f.t));
  else if (a[0] === "sheet") {   // sheet <from> <to> <out.jpg> [cols] [w]: frames i..j as one contact sheet
    const i0 = +a[1], i1 = +a[2], cols = +(a[4] ?? 5), w = +(a[5] ?? 236), h = Math.round(w * 16 / 9), files = [];
    for (let i = i0; i <= i1; i++) { const svg = draw(i + 0.5), f = `${tmp}/sb-${i}.png`; writeFileSync(f, await png(svg, w)); files.push(f); console.log(i, FRAMES[i].id, Math.round(svg.length / 1024), "KB"); }
    execFileSync("montage", [...files.flatMap((f, j) => ["-label", FRAMES[i0 + j].id, f]), "-tile", `${cols}x`, "-geometry", `${w}x${h}+2+2`, "-pointsize", "14", "-fill", "white", "-background", "#111", "-quality", "86", a[3]]); console.log("sheet ->", a[3]);
  } else if (a[0] === "one") { const i = +a[1], svg = draw(i + 0.5); writeFileSync(a[2], await png(svg, +(a[3] ?? 540))); console.log("frame", FRAMES[i].id, Math.round(svg.length / 1024), "KB ->", a[2], JSON.stringify(Object.fromEntries(Object.entries(STATS).map(([k, v]) => [k, Math.round(v / 1024)])))); }
}
