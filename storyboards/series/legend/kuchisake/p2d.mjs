// Kuchisake-onna, board slice p2d = shots 22-24 (SHOT-SPEC-P2.md lines 197-258 + SHOT-SPEC-P1 rules; builder 10 Dec 2026).
// Exports shots = [{ shot, draw(t, x) }] and pickT(t); the board adds root svg, LK.defs(), captions.
//   22 box C-KNEEL (KB): she kneels at the box corner and counts the candies one by one; the girl runs out of the box door behind her.
//   23 lane R-LANE tracking (KB.lane): the girl runs home down the dark lane, glances back at 54.40.
//   24 box C-HANDS F 3120 (KB): two attached arms, candies into her palm (count five, six, seven).
// Frame order (box / lane): S.back -> people beyond / on the road -> S.mid -> S.glass -> people in front -> S.front -> S.light -> grade -> vignette -> grain.
// THE WOMAN'S CANDY CLOCK: pickT(t) (SHOT-SPEC-P2 top) maps board time to the kneelPick time; shots 22 and 24 share the cup moments CUP.
import * as LK from "../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KC from "../../../../tools/svg2d/lib/legend-kuchi-creature.mjs";
import * as KB from "../../../../tools/svg2d/lib/legend-kuchi-box.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-kuchi-props.mjs";
import { attachedArm } from "../../../../tools/svg2d/lib/limbs.mjs";
import { gripTarget } from "../../../../tools/svg2d/lib/contacts.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

const girlL = preset("girl-school", { owner: "girl", cheek: "left" });
const girl0 = preset("girl-school", { owner: "girl", cheek: "off" });
const her = KC.kuchi();
const RUN6 = actor(girlL, { dir: 1 }).run(8), RUN16 = actor(girl0, { dir: 1 }).run(18);   // spec run(6) / run(16): those clips decelerate to a stop at tc 2.8 / turn at tc 7.7, inside the shot; 8 / 18 keep the stride to the end

let LCACHE = null;
const lightOf = (x) => (LCACHE ??= KW.light(x.T));
let BEATS = null;
function headOf(owner, fn) {   // head centre of an owner from a throw-away draw (the head log)
  const prev = globalThis.__HEADLOG; globalThis.__HEADLOG = [];
  fn(); const h = globalThis.__HEADLOG.find((e) => e.owner === owner); globalThis.__HEADLOG = prev; return h;
}
function begin(n, t, x) {
  resetIds(); LK.resetIds(); KP.resetIds();
  const th = LK.shotThreat(n, (t - x.t0) / (x.t1 - x.t0)); LK.mood(th); return th;
}
const wrap = (S, t) => S.light + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));

// ------------------------------------------------------------------------------------------------ the candy clock (SHOT-SPEC-P2 top)
export const KS0 = 46.30;                                          // kneel start
export const CUP = [47.60, 48.40, 49.20, 50.19, 57.60, 58.63, 61.13];   // c1..c7: candy k is in her hand at CUP[k-1]
export function pickT(t) {
  if (t < KS0 + 0.5) return Math.max(0, t - KS0);
  let k = 1; for (let i = 0; i < CUP.length; i++) if (t >= CUP[i] - 0.8) k = i + 1;   // the current or last cycle
  return 0.5 + 0.8 * (k - 1) + clamp(t - (CUP[k - 1] - 0.8), 0, 0.8);
}

// ------------------------------------------------------------------------------------------------ shot 22
const candyAtPx = (S, i) => { const r = KP.candyRest(i), q = S.cam.project([7480 + r.X, 20 + r.Y, 0]); return q; };
function draw22(t, x) {
  const th = begin(22, t, x), L = lightOf(x);
  const view = KW.view("C-KNEEL");
  const S = KB.box(null, t, { view, light: L, threat: th });
  const A = S.at.kneel, k = A.khh;
  const s = KC.kneelPick(her, pickT(t), { n: 9, dir: -1 });
  if (pickT(t) >= 0.6 && s.pose.hands?.[s.pinchHand]) s.pose.hands[s.pinchHand].pose = "pinch";   // FIX-1 G3: no open <-> pinch swap while the hand moves (one fist pose from the first pick)
  const talk = x.talk("L16", t);
  const st = { ...s.st, face: 3, mask: 1, jaw: 0.3 * talk };
  const ck = k / 25.5, candyK = ck;   // px per cm at her
  const cd = (px, py, sc, extra = {}) => KP.prop("candy", px, py, sc, { wet: 1, lit: 0.5, ...extra }, t);
  // ground candies: the move's list for candies 1-4, candyRest points for 5-9 (a picked candy leaves the list)
  let road = "", roadFront = "";
  s.candies.forEach((c, j) => {
    if (c.where !== "ground") return;
    let px, py, sc;
    if (j < 4) { px = A.x + c.dx * k; py = A.y - c.dy * k; sc = ck; }
    else { const q = candyAtPx(S, j); px = q.x; py = q.y; sc = q.s; }
    if (py > A.y) roadFront += cd(px, py, sc, { seed: 5 + j * 3, rot: 0 }); else road += cd(px, py, sc, { seed: 5 + j * 3, rot: 0 });
  });
  const held = {
    [s.pinchHand]: (h) => (s.candies.some((c) => c.where === "pinch") ? cd(h.grip[0], h.grip[1], candyK * 1.0, { seed: 5, rot: 0, sq: 0.55 }) : ""),
    [s.cupHand]: (h) => { let o = ""; let n = 0; s.candies.forEach((c, j) => { if (c.where === "cup") { const f = n++; o += cd(h.grip[0] + (f % 3 - 1) * 1.7 * candyK, h.grip[1] - 0.2 * candyK - Math.floor(f / 3) * 0.5 * candyK, candyK, { seed: 5 + j * 3, rot: 0, sq: 0.5 }); } }); return o; },
  };
  let svg = S.back + S.mid + S.glass;
  // the girl: feet (7920,-200) at 46.60 -> (7640,230) at 48.40 (linear, continued), runs from the box door into the lane mouth
  const gu = (t - 46.60) / (48.40 - 46.60), gx = lerp(7920, 7640, gu), gy = lerp(-200, 230, gu);
  const gp = S.cam.project([gx, gy, 0]), gk = S.k(gx, gy);
  if (t >= 46.60 && gk <= 66 && gp.x > -100 && gp.x < 1160 && gp.y > 0 && gp.y < 2000) {
    const g = play(t - 46.60 + 1.6, RUN6), pose = g.pose;
    const gat = { x: gp.x - (pose.root?.[2] ?? 0) * gk * Math.sin(g.yaw * Math.PI / 180), y: gp.y, k: gk, yaw: g.yaw, on: "floor" };
    const h = headOf("girl", () => drawLayered(girlL, pose, gat));
    svg += drawLayered(girlL, pose, gat);
    if (h) x.face(h.head[0], h.head[1], 0.5 * gk);
  }
  svg += road;
  svg += KC.draw(her, s.pose, { x: A.x, y: A.y, k, yaw: s.yaw, on: "floor" }, st, { held });
  x.face(KC.last.head[0], KC.last.head[1], 0.4 * k);
  svg += roadFront;
  return svg + S.front + wrap(S, t);
}

// ------------------------------------------------------------------------------------------------ shot 23
function draw23(t, x) {
  const th = begin(23, t, x), L = lightOf(x);
  BEATS ??= KW.shotBeats(x.T, { g23: [400, 2040] });
  const view = { ...KW.viewAt(t, BEATS), F: 1150 };
  const S = KB.lane(null, t, { view, light: L, threat: th, poolsUnder: true });
  const gy = lerp(400, 2040, clamp((t - x.t0) / (x.t1 - x.t0))), gp = S.cam.project([7600, gy, 0]), gk = S.k(7600, gy);
  const g = play(t - x.t0 + 1.6, RUN16), turn = ease((t - 54.40) / 0.08) * (1 - ease((t - 54.59) / 0.08));
  const pose = { ...g.pose, head: { ...(g.pose.head ?? {}), yaw: 60 * turn } };
  const gat = { x: gp.x - (pose.root?.[2] ?? 0) * gk * Math.sin(180 * Math.PI / 180), y: gp.y, k: gk, yaw: 180, on: "floor" };
  const h = headOf("girl", () => drawLayered(girl0, pose, gat));
  if (h) x.face(h.head[0], h.head[1], 0.5 * gk);
  return S.back + S.ground + S.mid + S.glass + drawLayered(girl0, pose, gat) + S.front + wrap(S, t);
}

// ------------------------------------------------------------------------------------------------ shot 24
// PROVISIONAL (OPEN QUESTION to the director): in C-HANDS F 3120 (32 px/cm, 34 cm across) the candyRest points of candies 5-9 are 150-8000 px off frame, so the spec's
// "road candies from candyRest" cannot be seen. These are in-frame screen px (index = candy number - 1) chosen only so the pinch hand has something to take; the director sets them.
const ROAD24 = { 4: [200, 1000], 5: [330, 1080], 6: [470, 1220], 7: [230, 880], 8: [400, 1330] };   // nearer the palm: the pinch hand travels < 1100 px per leg
const POSE_NEAR = "pinch", SC = 1.6, ROOT_Y = -1500;
const nearRoot = { x: 0.30 * 1080, y: ROOT_Y }, farRoot = { x: 0.85 * 1080, y: ROOT_Y };   // far-off body roots: the arm enters from the top edge and the hand keeps its size (an edge root clamps the hand to the arm length)
// FIX-1 D7: the sleeve ends at the wrist with a turned-up cuff: a second darker seam line a hand-width up the sleeve (hand units: +y runs from the wrist toward the root)
function cuffLine(w, root) {
  const ang = Math.atan2(w.x - root.x, -(w.y - root.y)) * 180 / Math.PI;
  return `<g transform="translate(${w.x.toFixed(1)},${w.y.toFixed(1)}) rotate(${ang.toFixed(2)}) scale(${SC})"><path d="M-90,118 Q0,150 90,118" fill="none" stroke="${KC.COL.coatD}" stroke-width="7" stroke-linecap="round" opacity=".85"/><path d="M-92,104 Q0,134 92,104" fill="none" stroke="${KC.COL.coatS}" stroke-width="4" stroke-linecap="round" opacity=".7"/></g>`;
}
function draw24(t, x) {
  const th = begin(24, t, x), L = lightOf(x);
  const view = KW.view("C-HANDS", { F: 3120 });
  const S = KB.box(null, t, { view, light: L, threat: th });
  const palm = S.at.palm, cpx = (i) => { const q = ROAD24[i]; return { x: q[0], y: q[1], s: 32 }; };
  // far (cup) arm: still, palm up
  const cupWrist = { x: 720, y: 700 };
  const farArm = attachedArm({ root: farRoot, hand: cupWrist, scale: SC, sleeve: KC.COL.coat, skin: KC.COL.skin, pose: "open", owner: "cup" }) + cuffLine(cupWrist, farRoot);
  // where the palm centre is (hand frame: open palm ~ (0,-120) from the wrist along the arm)
  const ang = Math.atan2(cupWrist.x - farRoot.x, -(cupWrist.y - farRoot.y)), a = ang;
  const PC = { x: cupWrist.x + (0 * Math.cos(a) - -150 * Math.sin(a)) * SC, y: cupWrist.y + (0 * Math.sin(a) + -150 * Math.cos(a)) * SC };
  const cupSpot = [[-45, -5], [25, -40], [50, 15]];
  const ps = (S.cam.project([7450, 40, 2]).s);
  // candies' cycles: candy 5 (road index 4), 6 (5), 7 (6)
  const cyc = [{ k: 5, i: 4, c: CUP[4] }, { k: 6, i: 5, c: CUP[5] }, { k: 7, i: 6, c: CUP[6] }];
  let road = "", cup = "", near = "";
  const landing = (j) => ({ x: PC.x + cupSpot[j][0] * 1.0, y: PC.y + cupSpot[j][1] * 1.0 });
  const TOP = -90;
  for (let j = 0; j < 3; j++) {
    const cy = cyc[j];
    // road candy: on the road until the pinch reaches it (f 6)
    // cup candy once landed
    if (t >= cy.c - 1e-6) { const p = landing(j); cup += KP.prop("candy", p.x, p.y, 32, { wet: 1, lit: 0.6, sq: 0.5, seed: 5 + cy.i * 3, rot: 0 }, t); }
  }
  // road candies 6..9 (indices 5..8) minus the picked ones; index 4 (candy 5) is already in her pinch at 57.5
  for (let i = 5; i < 9; i++) {
    const cy = cyc.find((q) => q.i === i), q = cpx(i);
    if (cy && t >= cy.c - 0.8 + 6 / 30) continue;
    road += KP.prop("candy", q.x, q.y, q.s, { wet: 1, lit: 0.6, sq: 0.7, seed: 5 + i * 3, rot: 0 }, t);
  }
  // the pinch hand: the active cycle (the cycle window, then 6 f to leave the frame), else off frame
  let act = null;
  for (let j = 0; j < 3; j++) { const cy = cyc[j], c0 = cy.c - 0.8; if (t >= c0 && t < cy.c + 6 / 30) act = { ...cy, c0, j }; }
  if (act) {
    const q = cpx(act.i), p = landing(act.j), f = (t - act.c0) * 30;
    const road0 = [q.x, q.y], cupP = [p.x, p.y], top1 = [q.x, TOP], top2 = [cupP[0], TOP], nx = cyc[act.j + 1] ? cpx(cyc[act.j + 1].i) : null, top3 = [nx ? nx.x : cupP[0], TOP];
    let G, carry = false;
    const mixp = (A, B, u) => [lerp(A[0], B[0], ease(u)), lerp(A[1], B[1], ease(u))];
    if (f < 6) G = mixp(top1, road0, f / 6);
    else if (f < 14) { G = mixp(road0, top1, (f - 6) / 8); carry = true; }
    else if (f < 24) { G = mixp(top2, cupP, (f - 14) / 10); carry = true; }
    else { G = mixp(cupP, top3, (f - 24) / 6); }   // leaves over 6 f toward the next candy's column (no jump while it is out of frame)
    const w = gripTarget({ grip: G, pose: POSE_NEAR, scale: SC, root: nearRoot });
    near += attachedArm({ root: nearRoot, hand: { x: w.x, y: w.y }, scale: SC, sleeve: KC.COL.coat, skin: KC.COL.skin, pose: POSE_NEAR, owner: "pinch" });
    if (carry) near += KP.prop("candy", G[0], G[1], 32, { wet: 1, lit: 0.6, sq: f < 14 ? 0.7 : lerp(0.7, 0.5, ease((f - 14) / 10)), seed: 5 + act.i * 3, rot: 0 }, t);   // one sprite per candy: road -> hand -> cup at the same size and the cup's own tilt (Sol 20)
    near += cuffLine(w, nearRoot);
  }
  return S.back + S.mid + S.glass + road + farArm + cup + near + S.front + wrap(S, t);
}

export const shots = [{ shot: 22, draw: draw22 }, { shot: 23, draw: draw23 }, { shot: 24, draw: draw24 }];
