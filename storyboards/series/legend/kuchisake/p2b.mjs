// Kuchisake-onna, board slice p2b = shots 16-18 (SHOT-SPEC-P2.md lines 73-132 + SHOT-SPEC-P1 rules; builder 10 Dec 2026).
// Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
//   16 street A-SHADOW (KS): the girl runs past the lens, her shadow sweeps past her feet.   17 box P-OUT (KB): slam, coin, dial; the woman at the corner, head tilted, snaps upright.
//   18 box P-CLOSE (KB): the girl, receiver at her ear: "Grandma! She's here!".
// Frame order: street  S.back -> shadow -> people -> S.mid -> S.front -> S.light -> grade;  box  S.back -> woman beyond -> S.mid -> girl inside -> S.glass -> S.front -> S.light -> grade.
import * as LK from "../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KC from "../../../../tools/svg2d/lib/legend-kuchi-creature.mjs";
import * as KS from "../../../../tools/svg2d/lib/legend-kuchi-street.mjs";
import * as KB from "../../../../tools/svg2d/lib/legend-kuchi-box.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-kuchi-props.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { attachedArm } from "../../../../tools/svg2d/lib/limbs.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const R2D = 180 / Math.PI;

const girlL = preset("girl-school", { owner: "girl", cheek: "left" });
const her = KC.kuchi();
const GA = actor(girlL, { dir: 1 });
const REST_L = play(0, GA.stand(0.61)).pose.hands.L;   // the resting hanging hand (the door grip blends out to it, the reach blends in from it)
const G_RUN = GA.run(4), G_STAND = GA.stand(0.61), G_REACH = GA.reach(2.6), G_IDLE = GA.stand(3);

let LCACHE = null;
const lightOf = (x) => (LCACHE ??= KW.light(x.T));
// head screen position of an owner from a throw-away draw (the head log)
function headOf(owner, fn) {
  const G = globalThis, keep = { H: G.__HEADLOG, A: G.__ARMLOG, L: G.__LEGLOG, N: G.__HANDLOG };   // a probe draw must not feed the checks
  G.__HEADLOG = []; G.__ARMLOG = undefined; G.__LEGLOG = undefined; G.__HANDLOG = undefined;
  fn(); const h = G.__HEADLOG.find((e) => e.owner === owner);
  G.__HEADLOG = keep.H; G.__ARMLOG = keep.A; G.__LEGLOG = keep.L; G.__HANDLOG = keep.N; return h;
}
const wrap = (S, t, seed) => S.light + LK.grade() + LK.vignette() + LK.grain(seed);
function begin(n, t, x) {
  resetIds(); LK.resetIds(); KP.resetIds();
  const th = LK.shotThreat(n, (t - x.t0) / (x.t1 - x.t0)); LK.mood(th); return th;
}

// ------------------------------------------------------------------------------------------------ shot 16
const L3 = [5000, -130, 460], HEAD_H = 186;
function draw16(t, x) {
  const th = begin(16, t, x), L = lightOf(x), u = t - x.t0;
  const view = KW.view("A-SHADOW", { cy: 1230 });
  const S = KS.street(null, t, { view, shot: 16, threat: th, lights: L });
  // woman: a glide, no cycle
  const wx = 5500 + 118 * u, wp = S.cam.project([wx, 10, 0]), wk = S.k(wx, 10);
  // shadow tip: L3 + (head - L3) * 460 / (460 - 186), on the ground
  const f = L3[2] / (L3[2] - HEAD_H), tx = L3[0] + (wx - L3[0]) * f, ty = L3[1] + (10 - L3[1]) * f, tp = S.cam.project([tx, ty, 0]);
  const dx = tp.x - wp.x, dy = tp.y - wp.y, ang = Math.atan2(dy, dx) * R2D, len = Math.hypot(dx, dy) / (7.8 * wk);
  const open = KC.snips(t, [32.20, 32.75, 33.30]);
  let svg = S.back;
  svg += KC.shadow(her, t, { x: wp.x, y: wp.y, k: wk }, { ang, len, flat: 0.9, open, dir: 1 });
  // the woman (idle frozen except hair; shears snip with the cues)
  const s = KC.stand(her, u, { yaw: 0, carry: "out", open });
  const st = { ...s.st, face: 3, mask: 1, hem: 0.12, lag: [0, 0.2], shears: s.st.shears ? { ...s.st.shears, open } : null };
  svg += KC.draw(her, s.pose, { x: wp.x, y: wp.y, k: wk, yaw: s.yaw, on: "floor" }, st);
  x.face(KC.last.head[0], KC.last.head[1], 0.4 * wk);
  // the girl: feet (5900, 60) -> (6080, -110) over 31.51 -> 32.60, drawn while on frame, k <= 125
  const gu = clamp((t - 31.51) / (32.60 - 31.51)), gx = lerp(5900, 6080, gu), gy = lerp(60, -110, gu);
  const gp = S.cam.project([gx, gy, 0]), gk = S.k(gx, gy);
  if (gk <= 125 && gp.x > -150 && gp.x < 1230 && gp.y < 2100) {
    const g = play(t - 31.51 + 1.6, G_RUN), pose = { ...g.pose, expr: "fear" };
    // the stock run carries its own forward travel in pose.root[2] (hh): take it out so the board's linear feet path rules
    const gat = { x: gp.x - (pose.root?.[2] ?? 0) * gk * Math.sin(g.yaw * Math.PI / 180), y: gp.y, k: gk, yaw: g.yaw, on: "floor" };
    const h = headOf("girl", () => drawLayered(girlL, pose, gat));
    svg += drawLayered(girlL, pose, gat);
    if (h) x.face(h.head[0], h.head[1], 0.5 * gk);
  }
  return svg + S.mid + S.front + wrap(S, t, Math.round(t * 30));
}

// ------------------------------------------------------------------------------------------------ shot 17
function draw17(t, x) {
  const th = begin(17, t, x), L = lightOf(x);
  const door = t < 34.05 ? 0.6 * (1 - clamp((t - 33.89) / (34.05 - 33.89))) : 0;
  const S = KB.box(null, t, { view: "P-OUT", door, receiver: 0, fog: 0, light: L, threat: th });
  const BIG = 1.2;   // FIX-1 D6: the figures 20 % bigger
  const spot = KW.PLAN.SPOTS.she17, wp = S.cam.project([spot[0], spot[1], 0]), wk = S.k(spot[0], spot[1]) * BIG;
  // woman beyond the box: tilt held, snaps upright at 36.20 in 5 f
  const tt = t < 36.20 ? 1.5 : Math.max(0, 0.167 - (t - 36.20));
  const s = KC.tilt(her, tt, { side: -1, yaw: 0, carry: "low" });
  const st = { ...s.st, face: 3, mask: 1 };
  const woman = KC.draw(her, s.pose, { x: wp.x, y: wp.y, k: wk, yaw: 0, on: "floor" }, st);
  x.face(KC.last.head[0], KC.last.head[1], 0.4 * wk);
  // girl inside: slam (glove on the door handle until it seats), stand, reach to the phone (coin 34.95, dial 35.40)
  const gi = S.at.girlInside, gk = gi.khh * BIG, g = play(t - 33.89, G_STAND, G_REACH), pose = { ...g.pose, expr: "fear", hands: { ...g.pose.hands } };
  const rest = REST_L, w = t - 34.50 > 1.0 ? 1 : clamp(((g.pose.hands.L.at[2] - 0.222) / (1.33 - 0.222)));   // how far the clip has reached (0..1)
  const mix3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const REACH = { at: [0.45, 3.4, 0.95 / BIG], elbow: [0.95, 2.75, 0.35 / BIG] };     // the phone is 24 cm ahead of her on the N wall: the arm stays inside the glass (no lateral 2 hh swing)
  const DOOR = { at: [0.45, 3.2, -1.5], elbow: [0.95, 2.7, -0.6] };                    // the door handle behind her
  const e = clamp((t - 34.05) / 0.8), e2 = e * e * (3 - 2 * e);                      // the glove lets go of the handle after the door seats (0.8 s, no pop)
  const base = { at: mix3(DOOR.at, rest.at, e2), elbow: mix3(DOOR.elbow, rest.elbow, e2) };
  const tgt = { at: mix3(base.at, REACH.at, w), elbow: mix3(base.elbow, REACH.elbow, w) };
  pose.hands.L = { ...rest, ...tgt };
  const gat = { x: gi.x, y: gi.y, k: gk, yaw: 90, on: "floor" };
  const girl = drawLayered(girlL, pose, gat);
  return S.back + woman + S.mid + girl + S.glass + S.front + wrap(S, t, Math.round(t * 30));
}

// ------------------------------------------------------------------------------------------------ shot 18
function draw18(t, x) {
  const th = begin(18, t, x), L = lightOf(x), u = t - x.t0;
  const S = KB.box(null, t, { view: "P-CLOSE", receiver: 1, door: 0, light: L, threat: th });
  const g = play(u + 0.4, G_IDLE), tk = x.talk("L13", t);
  const sob = 1.6, down = clamp((t - 38.88) / 0.25);   // after the last word her eyes go down
  const dart = clamp((t - x.word("L13", "here", 0)) / 0.13) * (1 - down);   // FIX-1 Sol 3: an eye dart to the glass on "here"
  const look = lerp(-0.3, 0.8, dart);
  const pose = { ...g.pose, breathAmp: (g.pose.breathAmp ?? 0.05) * sob,
    blink: t >= 38.95 && t < 39.04 ? Math.sin(Math.PI * (t - 38.95) / 0.09) : (g.pose.blink ?? 0),
    head: { ...(g.pose.head ?? {}), nod: (g.pose.head?.nod ?? 0) + 10 * down },
    expr: { state: "fear", talk: tk > 0.03 ? tk : 0, look } };   // alarmed: the fear eyes (inner brows up, round eyes) with a tense, talking mouth
  // face at 540,960 (spec "face 540,960 k ~459"): measure the head once, move the feet so the head centre lands there
  const at0 = { x: 540, y: 1900, k: 459, yaw: 35, on: "floor" }, h0 = headOf("girl", () => drawLayered(girlL, pose, at0));
  const gat = { ...at0, x: 540 + (540 - h0.head[0]), y: 1900 + (960 - h0.head[1]) };
  const hd = [540, 960];
  x.face(hd[0], hd[1], 0.5 * 459);
  // the receiver at her FAR ear (screen right), mouthpiece toward her chin; the P-CLOSE camera culls the box's own phone, so this handset is a local helper
  const cm = 1.3 * 459 / 25.5, ear = [hd[0] + 0.58 * 459, hd[1] + 0.02 * 459], ang = 100;
  const hs = handsetSvg(ear[0], ear[1], ang, cm);
  // FIX-1 Sol 16: her raised far arm, glove around the receiver grip (arm from behind the body, drawn under the girl)
  const a = ang * Math.PI / 180, gc = [ear[0] + Math.cos(a) * 10.4 * cm, ear[1] + Math.sin(a) * 10.4 * cm];
  const arm = attachedArm({ root: { x: 720, y: 1560 }, hand: { x: gc[0], y: gc[1] }, scale: 1.15, sleeve: girlL.colours.top, skin: girlL.colours.skin, pose: "grip", owner: "girl.arm" });
  const cid = LK.uid("p2b"), hand = `<clipPath id="${cid}"><circle cx="${gc[0].toFixed(1)}" cy="${gc[1].toFixed(1)}" r="${(0.3 * 459).toFixed(0)}"/></clipPath><g clip-path="url(#${cid})">${arm}</g>`;   // the glove over the grip
  const girl = drawLayered(girlL, pose, gat);
  return S.back + S.mid + arm + hs + hand + girl + S.glass + S.front + wrap(S, t, Math.round(t * 30));
}

// a pink handset (grip 18 x 3 cm, two cups) centred on the earpiece, `ang` deg from screen right (the mouthpiece end lower), with its curly cord dropping off frame; cm = px per cm
function handsetSvg(cx, cy, ang, cm) {
  const a = ang * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), P = (u, v) => [cx + (u * ca - v * sa) * cm, cy + (u * sa + v * ca) * cm];
  const pk = LK.M.pink, dk = LK.mix(pk, LK.INK, 0.55), pd = (pts) => "M" + pts.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join("L") + "Z";
  const oval = (u0, rx, ry) => Array.from({ length: 16 }, (_, i) => { const q = i / 16 * Math.PI * 2; return P(u0 + Math.cos(q) * rx, Math.sin(q) * ry); });
  const grip = [[0, -1.6], [20.8, -1.6], [20.8, 1.6], [0, 1.6]].map(([u, v]) => P(u, v));
  const ink = `stroke="${LK.INK}" stroke-width="${Math.max(2, 0.32 * cm).toFixed(1)}" stroke-linejoin="round"`;
  let svg = `<path d="${pd(grip)}" fill="${pk}" ${ink}/>`;
  for (const u0 of [0, 20.8]) svg += `<path d="${pd(oval(u0, 4.2, 3.0))}" fill="${pk}" ${ink}/><path d="${pd(oval(u0, 2.7, 1.8))}" fill="${dk}" opacity=".85"/>`;
  // curly cord from the grip middle down off the frame
  const m = P(10.4, 1.6), pts = [];
  for (let i = 0; i <= 60; i++) { const u = i / 60, bx = m[0] + u * 60 + 140 * Math.sin(u * 2.2), by = m[1] + u * (1960 - m[1]) , ph = i * 0.9; pts.push([bx + Math.cos(ph) * 0.9 * cm, by + Math.sin(ph) * 1.5 * cm]); }
  svg += `<path d="M${pts.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join("L")}" fill="none" stroke="${dk}" stroke-width="${Math.max(3, 0.5 * cm).toFixed(1)}" stroke-linecap="round"/>`;
  return svg;
}

export const shots = [{ shot: 16, draw: draw16 }, { shot: 17, draw: draw17 }, { shot: 18, draw: draw18 }];
