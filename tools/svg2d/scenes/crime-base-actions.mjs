// Crime base proof board: the traced actors (talker, teller, lean, compact) doing the base actions in the records hall and the rain street, through
// lib/crime/stage-c.mjs (anchors on anchors, in screen space) and lib/crime/sets-c.mjs. 7 shots x 4 s = 28 s, 1080x1920, 30 fps, cuts, no text.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/crime-base-actions.mjs <out.mp4> [--stills 0.5,2 --dir <dir>]
//   checks: node tools/svg2d/armcheck.mjs <this> --lib tools/svg2d/lib/crime/stage-c.mjs (also handcheck, contactcheck, needcheck: no render)
// Shots: 1 wide (two extras on the walk keys + the Talker at the counter) | 2 desk (Teller seated, blink 1.2 s, head turn, talk 2-3 s) | 3 aisle (Talker kneels, folder on the shelf board, pull back)
//   4 counter (ONE envelope, Talker gives, Teller takes, passes at 2 s) | 5 stair (Teller, hand on the rail, feet on treads) | 6 carry (Talker, box) | 7 street (Teller, umbrella, rain).
// Holds 5-7: each shot has ONE place to put a walk cycle: CYCLE[shot] = null now; set { views: [...], step } (H per step) and the figure walks it (see cycleAt).
import { SETS, camOf, GEOM } from "../lib/crime/sets-c.mjs";
import { camTrack, mkCam } from "../lib/crime/cam.mjs";
import { person, walker, floorLine, footOn, footOnFloor, seatOnChair, handOnDesk, handOnRail, handOnShelfItem, envelopeShared, reachTo, logKeyHand, cardAt, floorPoint, toScreen } from "../lib/crime/stage-c.mjs";
import { bump, E } from "../lib/crime/util.mjs";
import { tellerHead } from "../lib/crime/cast/traced/lean.mjs";
import { logProp } from "../lib/contacts.mjs";

export const W = 1080, H = 1920, FPS = 30, DUR = 28;
export const HEAD = "";
const HALL = SETS["records-hall"], STREET = SETS["rain-street"], SL = 4;

// ------------------------------------------------------------------------------------------------ ONE place per hold for a walk-cycle key list (shots 5, 6, 7)
//   CYCLE.stair = { views: ["stair1", "stair2", ...], step: 1.6 }   (views per phase, H per step): cycleAt() returns { view, steps } for the shot-local time; null = hold the key.
const CYCLE = { stair: null, carry: null, umbrella: null };
const cycleAt = (c, key, u, speed) => (c ? { view: c.views[Math.floor(u * speed / c.step * c.views.length) % c.views.length], steps: u * speed / c.step } : { view: key, steps: 0 });

// ------------------------------------------------------------------------------------------------ small animation helpers (deterministic)
const breathe = (t, seed = 0) => Math.sin(t * 2 * Math.PI / 3.6 + seed);
const blinkAt = (t, t0) => bump(t, t0 - 0.07, t0, t0 + 0.03, t0 + 0.1);   // 0 -> 1 -> 0 around t0 (a 0.17 s blink)
const talk = (t, t0, t1) => (t < t0 || t > t1 ? 0 : 0.15 + 0.55 * Math.abs(Math.sin((t - t0) * 9.3)) * (0.6 + 0.4 * Math.sin((t - t0) * 3.1)));

const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`;
const faces = [];   // probe(t) faces of the frame being drawn (head circle)

// the coded set's world geometry -> screen segments (a plate set hands the board these in px directly: the staging helpers only see px)
const seg = (K, id, a, b) => { const [A, B] = toScreen(K, a, b); return { id, a: A, b: B }; };
const railTop = (K, z0, z1, n = 6) => toScreen(K, ...Array.from({ length: n + 1 }, (_, i) => { const z = z0 + (z1 - z0) * i / n; return [GEOM.railX, GEOM.railY(z) + GEOM.railTubeR, z]; }));
const head = (f) => { const p = f.joint("head", "head"); faces.push({ x: p[0], y: p[1] - 0.3 * f.H, r: 0.65 * f.H }); };

// ------------------------------------------------------------------------------------------------ the shots
const SHOTS = [];
const shot = (id, fn, needs = []) => SHOTS.push({ id, at: SHOTS.length * SL, end: (SHOTS.length + 1) * SL, cut: "time", needs, fn });

// ---- 1. records-hall/wide: two extras walk across (lean; compact recoloured + look.body), the Talker stands at the counter
// the sets-c `wide` camera craned up 0.6 m (same pitch and lens): from its 1.75 m eye the counter hides every floor point behind it, so no walker's feet could be seen
const wideK = (() => { const c = HALL.cams.wide, up = (p) => [p[0], p[1] + 0.6, p[2]]; return { ...mkCam(up(c.C), up(c.T), c.f3), d0: c.d0 }; })();
shot("1-wide", (u, t) => {
  const K = wideK, acts = [], P1 = floorPoint(K, 250, 9.6), P2 = floorPoint(K, 1000, 8.4), c1 = cardAt(K, P1), c2 = cardAt(K, P2);
  const a = walker("lean", { id: "extraA", from: c1.at, scale: c1.scale, speed: 1.15 * c1.scale, t: u, face: 1 });
  const b = walker("compact", { id: "extraB", from: c2.at, scale: c2.scale, speed: 1.05 * c2.scale, t: u, face: -1, steps: 0.5,
    look: { colors: { vest: "#3f5f66", sleeve: "#d8c8a8", leg: "#4a4036" }, body: { w: 1.12, h: 0.96 } } });
  acts.push({ at: P1, draw: () => a.svg() }, { at: P2, draw: () => b.svg() });
  const TP = [-0.75, 0, 2.2], talker = person("talker", { view: "tq", id: "talker", ...cardAt(K, TP), ground: true, pose: { torso: 0.6 * breathe(u), head: 1.2 * breathe(u, 1.7) } });
  footOnFloor(talker, { owner: "talker.feet", at: [0, 0], part: "bootN" });
  acts.push({ at: TP, draw: () => talker.svg() });
  for (const f of [a, b, talker]) head(f);
  return wrap(HALL.draw(K, t, { actors: acts }));
}, []);

// ---- 2. records-hall/desk: the Teller on the chair, far hand on the desk top; blink at 1.2 s, head turn toward the camera, talk 2-3 s
shot("2-desk", (u, t) => {
  const K = camOf("records-hall", "desk"), c = GEOM.chair, d = GEOM.desk, P = [-2.108, 0, 8.0];
  const turn = E((u - 1.3) / 0.45) * (1 - E((u - 3.3) / 0.5));
  const lk = { head: { actor: tellerHead, views: { desk: turn > 0.5 ? "front" : "tq" } } };
  const f = person("teller", { view: "desk", id: "teller", ...cardAt(K, P), pin: "floor", pinX: 0, look: lk,
    pose: { blink: blinkAt(u, 1.2), mouth: talk(u, 2, 3), torso: 0.5 * breathe(u), head: -3 * turn + 0.8 * breathe(u, 2) } });
  seatOnChair(f, { seat: seg(K, "chair.seat", [c.x - c.depth / 2, c.seat, c.z], [c.x + c.depth / 2, c.seat, c.z]) });
  handOnDesk(f, { top: seg(K, "desk.top", [d.nearEdge, d.top, d.z], [-0.5, d.top, d.z]) });
  footOnFloor(f, { owner: "teller.feet", at: "floor", part: "bootN" }); head(f);
  return wrap(HALL.draw(K, t, { actors: [{ at: P, draw: () => f.svg() }] }));
}, [{ id: "hand-on-desk", kind: "rest", prop: "teller.handrest", on: "desk.top", from: 0, to: 4 }, { id: "seat", kind: "rest", prop: "teller.seat", on: "chair.seat", from: 0, to: 4 }]);

// ---- 3. records-hall/aisle: the Talker kneels at the low shelf, the folder on the board; a small pull back (rock back) with the folder, a head turn
shot("3-aisle", (u, t) => {
  const K = camOf("records-hall", "aisle"), sh = GEOM.shelf, G = [sh.x + 0.03, 0.6, sh.z];
  const pull = E((u - 1.6) / 1.4) * (1 - E((u - 3.0) / 1.0)), turn = E((u - 0.5) / 0.5) * (1 - E((u - 2.2) / 0.6));
  const f = person("talker", { view: "kneel", id: "talker", ...cardAt(K, G), pin: "grip", pose: { at: [-0.25 * pull, 0], torso: 0.5 * breathe(u), head: 4 * turn - 3 * pull + 0.8 * breathe(u, 1) } });
  handOnShelfItem(f, { board: seg(K, "shelf.2", [sh.x - 0.4, sh.board2, sh.z], [sh.x + 0.5, sh.board2, sh.z]), base: [2.614, 2.039] });
  footOnFloor(f, { owner: "talker.knee", at: [0.5, 0.05], part: "legN", planted: u < 1.6 || u > 3.95 }); head(f);
  return wrap(HALL.draw(K, t, { actors: [{ at: [2.57, 0, sh.z], draw: () => f.svg(), bias: 0.2 }] }));
}, [{ id: "folder-on-board", kind: "rest", prop: "talker.folder", on: "shelf.2", from: 0, to: 1.5 }, { id: "grip-folder", kind: "grip", hand: "talker.handF", prop: "talker.folder", from: 0, to: 4 }]);

// ---- 4. records-hall/counter: ONE envelope. Talker gives (faces right), Teller takes (flip -1); at 2.0 s the hand opens and withdraws, the envelope stays with her
//   The two key drawings of the envelope are fitted to ONE segment e0 -> e1 (the mean of the two drawings' ends); each arm is solved (reachTo) so its grip lands on its end of it.
const PASS = 2.0, HAND = {};
function handoff(K) {
  if (HAND.K === K) return HAND;
  const a = HALL.anchors["handoff.a"], b = HALL.anchors["handoff.b"], mkG = (ex = {}, omit = []) => person("talker", { view: "give", id: "talker", ...cardAt(K, a), pin: "floor", pinX: 0, pose: ex, omit }),
    mkT = (ex = {}) => person("teller", { view: "take", id: "teller", ...cardAt(K, b), pin: "floor", pinX: 0, flip: -1, pose: ex }), g0 = mkG(), t0 = mkT(), mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  // the shared segment starts at the Talker's own grip (his hand stays as drawn: a horizontal arm cannot move sideways by bone angles) and runs along HIS envelope, of the mean length; the Teller's
  // arm (arm, fore, hand bones) puts her grip on the far end and aims her free end back along it
  const gG = g0.anchor("grip", "handF"), gF = g0.anchor("freeEnd", "handF"), tG = t0.anchor("grip", "handN"), tF = t0.anchor("freeEnd", "handN");
  const lg = Math.hypot(gF[0] - gG[0], gF[1] - gG[1]), lt = Math.hypot(tG[0] - tF[0], tG[1] - tF[1]), L = (lg + lt) / 2, u = [(gF[0] - gG[0]) / lg, (gF[1] - gG[1]) / lg];
  const e0 = gG, e1 = [e0[0] + u[0] * L, e0[1] + u[1] * L];
  Object.assign(HAND, { K, a, b, e0, e1, mkG, mkT, gArm: { armF: 0, foreF: 0, handF: 0 },
    tArm: reachTo(mkT, { anchor: "grip", part: "handN", target: e1, bones: ["armN", "foreN", "handN"], also: { anchor: "freeEnd", target: [e1[0] - u[0] * lt, e1[1] - u[1] * lt] } }) });
  return HAND;
}
shot("4-counter", (u, t) => {
  const K = camOf("records-hall", "counter"), { mkG, mkT, gArm, tArm, a, b, e0, e1 } = handoff(K), w = E((u - PASS) / 0.7);   // w: the giver's arm withdrawing after the pass
  const gv = mkG({ armF: gArm.armF - 3 * w, foreF: gArm.foreF - 26 * w, handF: gArm.handF, head: -1.2 * w + 0.5 * breathe(u), torso: 0.4 * breathe(u, 1) }, u >= PASS ? ["envelope"] : []);
  const tk = mkT({ ...tArm, torso: 0.4 * breathe(u, 2), head: 0.6 * breathe(u, 0.6) });
  const env = envelopeShared(gv, tk, { e0, e1, giverHolds: u < PASS, takerHolds: true }); if (process.env.ENVDBG) console.log(u.toFixed(2), JSON.stringify(env), e0, e1);
  footOnFloor(gv, { owner: "talker.feet", at: "floor", part: "bootN" }); footOnFloor(tk, { owner: "teller.feet", at: "floor", part: "bootN" });
  head(gv); head(tk);
  return wrap(HALL.draw(K, t, { actors: [{ at: a, draw: () => gv.svg() }, { at: b, draw: () => tk.svg() }] }));
}, [{ id: "giver-holds", kind: "grip", hand: "talker.handF", prop: "envelope.give", from: 0, to: 1.9 }, { id: "taker-holds", kind: "grip", hand: "teller.handN", prop: "envelope.take", from: 0, to: 4 }]);

// ---- 5. records-hall/stair: the Teller on the stair, far hand on the rail, rear shoe on the floor, front shoe on tread 2. HOLD (breathing + a head turn) until a stair-climb cycle is traced (CYCLE.stair)
shot("5-stair", (u, t) => {
  const K = camOf("records-hall", "stair"), S = GEOM.stair, cyc = cycleAt(CYCLE.stair, "stair", u, 0.5), turn = E((u - 1.0) / 0.6) * (1 - E((u - 2.6) / 0.7));
  const P = [GEOM.railX, 0, 4.575], f = person("teller", { view: cyc.view, id: "teller", ...cardAt(K, P), pin: "floor", pinX: 0, pose: { torso: 0.7 * breathe(u), head: 3 * turn + 0.8 * breathe(u, 1.3) } });
  handOnRail(f, { rail: railTop(K, 4.5, 6.5) });
  footOn(f, { owner: "teller.footN", at: [-0.975, 0.023], part: "bootN", on: seg(K, "floor", [GEOM.railX, 0, 3.6], [GEOM.railX, 0, S.z0 - 0.02]) });
  footOn(f, { owner: "teller.footF", at: [1.2, 1.198], part: "bootF", on: seg(K, "tread.2", [GEOM.railX, 2 * S.rise, S.z0 + S.run], [GEOM.railX, 2 * S.rise, S.z0 + 2 * S.run]) });
  head(f);
  return wrap(HALL.draw(K, t, { actors: [{ at: P, draw: () => f.svg(), bias: -0.6 }] }));
}, [{ id: "hand-on-rail", kind: "rest", prop: "teller.grip", on: "rail.2", from: 0, to: 4 }, { id: "rear-foot", kind: "foot", foot: "teller.footN", on: "floor", from: 0, to: 4 }, { id: "front-foot", kind: "foot", foot: "teller.footF", on: "tread.2", from: 0, to: 4 }]);

// ---- 6. records-hall/carry: the Talker carries the box down the aisle. HOLD the key; the camera eases in (no sliding). CYCLE.carry replaces the hold
const carryTrack = camTrack([{ at: 0, C: HALL.cams.carry.C, T: HALL.cams.carry.T, f3: HALL.cams.carry.f3 }, { at: SL, push: 0.05 }], { extra: { d0: 4 } });
shot("6-carry", (u, t) => {
  const K = carryTrack(u), cyc = cycleAt(CYCLE.carry, "carry", u, 0.8), turn = E((u - 1.2) / 0.6) * (1 - E((u - 2.8) / 0.7)), P = HALL.anchors["carry.start"];
  const f = person("talker", { view: cyc.view, id: "talker", ...cardAt(K, P), pin: "floor", pinX: 0, pose: { torso: 0.5 * breathe(u), head: -2.5 * turn + 0.8 * breathe(u, 0.9) } });
  footOnFloor(f, { owner: "talker.feet", at: "floor", part: "bootN" });
  const gN = logKeyHand(f, { side: "N", anchor: "gripN", part: "handN", dir: [1, 0], holds: "talker.box" }); logKeyHand(f, { side: "F", anchor: "gripF", part: "handF", dir: [-1, 0], holds: "talker.box" });
  const bb = f.info.anchors.boxBottom, bm = f.pt([(bb[0][0] + bb[1][0]) / 2, (bb[0][1] + bb[1][1]) / 2], "box");
  logProp({ id: "talker.box", at: bm, base: bm, grip: gN, heldBy: ["talker.handN", "talker.handF"], state: "carried" });
  head(f);
  return wrap(HALL.draw(K, t, { actors: [{ at: P, draw: () => f.svg() }] }));
}, []);

// ---- 7. rain-street/street: the Teller under the umbrella. HOLD the key in the rain (breathing, a head turn); CYCLE.umbrella replaces it
shot("7-street", (u, t) => {
  const K = camOf("rain-street", "street"), cyc = cycleAt(CYCLE.umbrella, "umbrella", u, 0.9), turn = E((u - 1.1) / 0.6) * (1 - E((u - 2.7) / 0.7)), P = [0, 0, 0];
  const f = person("teller", { view: cyc.view, id: "teller", ...cardAt(K, P), pin: "floor", pose: { torso: 0.5 * breathe(u), head: 3 * turn + 0.8 * breathe(u, 2.1) } });
  footOnFloor(f, { owner: "teller.feet", at: [0, 0], part: "bootN" });
  logKeyHand(f, { side: "F", anchor: "grip", part: "handF", dir: [0, -1], holds: "teller.umbrella" }); head(f);
  return wrap(STREET.draw(K, t, { actors: [{ at: P, draw: () => f.svg() }] }));
}, []);

// ------------------------------------------------------------------------------------------------ board contract
export const TIMELINE = SHOTS.map(({ id, at, end, cut, needs }) => ({ id, at, end, cut, needs }));
const shotAt = (t) => SHOTS.find((s) => t >= s.at && t < s.end) ?? SHOTS[SHOTS.length - 1];
export function draw(t) { faces.length = 0; const s = shotAt(t); return s.fn(Math.min(t, DUR - 1e-6) - s.at, Math.min(t, DUR - 1e-6)); }
export function probe(t) { draw(t); return { shot: shotAt(t).id, faces: faces.map((f, i) => ({ id: "f" + i, ...f })), props: [], caption: null, captionLine: null }; }
