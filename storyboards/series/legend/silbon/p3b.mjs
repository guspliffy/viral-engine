// El Silbon, board slice p3b = shots 26-30 (SHOT-SPEC-P3.md lines 82-147, 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
// Room frame order (R.mid, the table, is FARTHER than the girl at y -385: people go after it): R.back -> bone row + his gap D.back + wall top -> R.mid -> plate + people -> his gap D.front -> wall-top fringe -> R.front -> R.light -> grade, vignette, grain.
// Every position is a plan point through the view (SW.reach / camera.project); stock k = 25.5 * s at the person's FEET point. Times come from x (T, LINE, TIM.cues, TIM.bones), never typed twice.
//   26 H-PLATE: setGently lays bone 206 beside the plate (tiny clack) | 27 H-FACE: the girl, "two hundred and six" | 28 H-WIDE: the faint whistle, the pale band | 29 H-LAST: grandma smiles | 30 H-LAST push: gapBend, black at 84.25.
import * as LK from "../../../../tools/svg2d/lib/legend-silbon-look.mjs";
import * as SW from "../../../../tools/svg2d/lib/legend-silbon-world.mjs";
import * as RM from "../../../../tools/svg2d/lib/legend-silbon-room.mjs";
import * as PR from "../../../../tools/svg2d/lib/legend-silbon-props.mjs";
import * as S from "../../../../tools/svg2d/lib/folklore/cast/silbon.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import * as HM from "../../../../tools/svg2d/lib/legend-silbon-hammock.mjs";
import { faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const HH = SW.HH, A_ = SW.ANCHORS, GRAN = SW.PLAN.HAMMOCKS.gran;

// the film's bone painter takes px per CM (PR.bone); the creature's moves call it with px per hh: one wrapper
// th < 1 thins it to the row's px per cm when the hand is drawn larger than the row (length unchanged: o.len grows by 1 / th)
const boneBy = (th = 1) => (kind, x, y, rot, k, o) => PR.bone(kind, x, y, rot, k / HH * th, { ...o, len: PR.BONE_LEN[kind] / th });
const girl = preset("girl-llano", { owner: "girl", hat: "back" });   // hat back from shot 6
const gran = preset("abuela-shawl", { owner: "gran" });
const gA = actor(girl, { dir: -1 });   // faces screen left (west) in every view of 26-30
const nA = actor(gran, { dir: -1 });
// the crawl: 6 cycles, dir -1, the near hand on the plate rim; held at the end of cycle 6 (clip time DOWN + 6 x 20 f) in 26-27
const CR = gA.crawl({ cycles: 6, rim: true }), DOWN = 1.7, CR_END = DOWN + 6 * 20 / 30, RIM = CR.rim(CR_END);
const CRAWL = play(CR_END, CR);
const KNEEL = play(0.45 + 1.2 + 0.15, gA.kneel());   // 28-30: the kneel held at its down frame (cut 27 -> 28 moves her, Departure 7)
const GIRL_KNEEL = [-5, -350, 0];

// the head log is only on while a check tool runs: switch it on for this frame (faceBoxes needs it) and restore it in faces()
let KEEP = null;
const begin = (n) => { KEEP = globalThis.__HEADLOG; if (!Array.isArray(KEEP)) globalThis.__HEADLOG = []; resetIds(); LK.resetIds(); const th = LK.shotThreat(n); LK.mood(th); return th; };
const faces = (x) => { for (const f of faceBoxes()) x.face(f.x, f.y, Math.max(f.rx, f.ry)); if (!Array.isArray(KEEP)) globalThis.__HEADLOG = KEEP; };
const finish = (R, under, over, t, o = {}) => R.back + under + R.mid + R.front + R.light + over + (o.front ?? "") + (o.fringe ?? "") + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30));

// the gap anchor: his floor-less point on the wall top; dir +1: plan +x runs screen right in every view used here (checked with two reach points in each view)
function gapAt(view) { const ga = SW.reach(view, [35, -451, 158]), dir = SW.reach(view, [100, -451, 0]).x > SW.reach(view, [0, -451, 0]).x ? 1 : -1; return { ga, dir, at: { x: ga.x, y: ga.y, k: HH * ga.s } }; }
const proj = (view, P) => SW.camera(view).project(P);

// the plate and the sack: THE painters of the props lib (R2), the same in every shot (the plate on the earth at PLAN.PLATE, the sack at PLAN.SACK where the view frames it)
const inFrame = (view, P, m = 60) => { const cam = SW.camera(view), q = cam.project(P); return cam.depth(P) > 40 && q.x > -m && q.x < 1080 + m && q.y > -m && q.y < 1920 + m; };
const plateSvg = (view) => (inFrame(view, A_.plate) ? PR.plate(view) : "");
const sackOf = (view) => { const k = PR.sack(view); return k.inFrame ? k.back + k.front : ""; };

// the girl crawling-held, placed by the PLATE (contacts computed, not by eye): the near hand (the clip's rim point) sits on the plate's EAST rim (plate centre = rim + 11 cm ahead = west),
// k = 25.5 x the plate's s. In an oblique view (H-PLATE yaw -80) the plan lane y -385 slants on screen and a sprite cannot follow it, so the origin is solved from the hand, not from the lane.
// (SHOT-SPEC-P3 "P0x - 25.5 x" has the wrong sign for dir -1: the clip's x runs negative toward the west.)
function lane(view) {
  const cam = SW.camera(view), pl = cam.project(A_.plate), k = HH * pl.s, rimX = pl.x + 11 * pl.s, rimY = pl.y;
  return { x: rimX - RIM[0] * k, y: rimY + RIM[1] * k, k };
}
const bump = (t, t0, len) => { const u = (t - t0) / len; return u < 0 || u > 1 ? 0 : Math.sin(Math.PI * u); };
function girlCrawl(view, expr, head = {}, t = 0) {
  const L = lane(view), br = Math.sin(t * 2 * Math.PI / 3.6), pose = { ...CRAWL.pose, expr, head: { ...CRAWL.pose.head, ...head, nod: (head.nod ?? CRAWL.pose.head?.nod ?? 0) + 2.4 * br } };   // her breath: the head rises and sinks 2.4 deg, the body 0.8 % of k (3.6 s)
  logSurface({ id: "floor", a: [0, L.y], b: [1080, L.y] });
  return { svg: drawLayered(girl, pose, { x: L.x + CRAWL.x * L.k, y: L.y - 0.008 * L.k * br, k: L.k, yaw: CRAWL.yaw, on: "floor" }), L };
}
function girlKneel(view, expr, head = {}) {
  const q = proj(view, GIRL_KNEEL), k = HH * q.s, pose = { ...KNEEL.pose, expr, head: { ...KNEEL.pose.head, ...head } };
  const FL = globalThis.__FOOTLOG, n0 = Array.isArray(FL) ? FL.length : 0;
  const svg = drawLayered(girl, pose, { x: q.x + KNEEL.x * k, y: q.y, k, yaw: KNEEL.yaw, on: "floor" });
  // the floor line is the plan floor (y -350, h 0) through THIS frame's camera; its a end is the mid point of her planted feet (a foot fixed in the world stays at s = 0 while the push scales the view)
  if (Array.isArray(FL)) { const fs = FL.slice(n0).filter((e) => String(e.owner).startsWith("girl")), ax = fs.length ? fs.reduce((a, e) => a + e.at[0], 0) / fs.length : q.x; logSurface({ id: "floor", a: [ax, q.y], b: [ax + 1000, q.y] }); }
  return svg;
}

// grandma lying in her hammock: R1 roomHammock "lie" (full span, head at PLAN.HAMMOCKS.gran.head); the face circle is logged by faces() (the head log)
function granLie(view, t, expr, o = {}) { const G = HM.roomHammock(view, "gran", t, { pose: "lie", expr, head: o.nod != null ? { nod: o.nod } : undefined, swing: { amp: 1.2 } }); return G.svg; }

// his gap (R3): D.back (head, brim, shoulders OUTSIDE the wall) only through the entry opening, then the wall-top copy over it; D.front (the arm INSIDE the room) under the thatch edge line; the fringe over his brim
function gapLayers(D, WT, view) { const G = RM.gapClip(view); return { back: G.wrap(D.back) + WT.svg, front: G.room.wrap(D.front), fringe: WT.fringe }; }

// ------------------------------------------------------------------------------------------------ shot 26
function draw26(t, x) {
  const th = begin(26), u = t - x.t0, view = SW.shotView(26), cam = SW.camera(view), tm = x.TIM;
  const R = RM.room(view, t, { ...RM.optsFor(26, u, x.t1 - x.t0), threat: th, seed: 26 }), WT = RM.wallTop(view);
  const { dir, at } = gapAt(view), pl = cam.project(A_.plate), lb = cam.project(A_.lastBone), slot = PR.boneAt(206), kind = slot.kind;
  // the lay of bone 206 as the row draws it (screen angle + foreshortening of its slot), so the held bone is the row bone
  const a = slot.ang * Math.PI / 180, hx = Math.sin(a) * slot.len / 2, hy = Math.cos(a) * slot.len / 2, q1 = cam.project([slot.p3[0] + hx, slot.p3[1] + hy, slot.p3[2]]), q2 = cam.project([slot.p3[0] - hx, slot.p3[1] - hy, slot.p3[2]]);
  const rot = Math.atan2(q1.y - q2.y, q1.x - q2.x) * 180 / Math.PI, Ls = Math.hypot(q1.x - q2.x, q1.y - q2.y), kb = at.k, fore = Ls / (S.boneKinds[kind] * kb);
  // setGently moves 0.7 hh sideways; the hover point slides from the plate to (lastBone - 0.7 hh) with it (f 0-52) and ends 0.2 hh (5 cm) ABOVE the earth: he lets go of the bone there
  const f = (t - 70.20) * 30, side = Math.sign(lb.x - pl.x) || 1, sw = 0.7 * kb * side, paint = boneBy(1);
  const setG = (ff) => { const sl = ease(ff / 52), plateAt = [lerp(pl.x, lb.x - sw, sl), lerp(pl.y, lb.y, sl) - 0.2 * kb * sl];
    const fe = ff < 86 ? ff : 86 + (ff - 86) * 0.65;   // the fingers let go slowly (also keeps the fingertip hop at 73.2 under the 70 px cap)
    return S.setGently(fe / 30, { at, dir, plateAt, side, kind, lay: { rot, fore }, bone: paint }); };   // fromPose is a no-op in setGently (lib gapBase(0, ...) so the blend weight stays 0): not passed
  const s = setG(f), F0 = 84, hold = setG(F0).bone.at;
  const D = S.draw(s), L = gapLayers(D, WT, view);
  // R2: the release at f 84 (touchdown at u .55 = f 90 = 73.20, the tiny clack; flat and still by f 95); before it the held bone, after it the bone rests in its slot
  const u0 = (f - F0) / 11, held = f < F0;
  const drop = held ? "" : PR.boneDropSvg(206, u0, view, { fromScreen: { x: hold[0], y: hold[1] }, from: [slot.p3[0], slot.p3[1], slot.p3[2] + 5], tip0: 12, frames: 11 });
  const row = PR.boneRow(205, view, { age: t - tm.bones.n_at[tm.bones.n_at.length - 2][0], highlight: false });
  const g = girlCrawl(view, { state: "tearful" }, {}, t);
  // depth: after the release his open hand lifts toward her face from behind the wall (plan y -396 against her lane y -385): she is nearer, so her head covers the hand and never the other way round
  const behind = held ? "" : L.front;
  return finish(R, sackOf(view) + row + L.back, behind + plateSvg(view) + g.svg + (held ? s.bone.svg : drop), t, { front: held ? L.front : "", fringe: L.fringe }) + (faces(x), "");
}

// ------------------------------------------------------------------------------------------------ shot 27
function draw27(t, x) {
  const th = begin(27), u = t - x.t0, dur = x.t1 - x.t0, view = SW.viewAt("H-FACE", { F: 1600, to: { F: 1640 }, u: u / dur }), tm = x.TIM;
  const R = RM.room(view, t, { ...RM.optsFor(27, u, dur), threat: th, seed: 27 }), WT = RM.wallTop(view);
  const { ga, dir, at } = gapAt(view), tc = tm.bones.n_at[tm.bones.n_at.length - 1][0];
  const tk = x.talk("L17", t), bl = bump(t, 75.55, 0.3);
  const expr = { state: "tearful", talk: tk, look: -0.4, blink: bl };
  const g = girlCrawl(view, expr, { nod: (CRAWL.pose.head?.nod ?? 0) + 8 }, t);
  // the hand withdraws above: from where the arm still reaches, up over the wall top, then gone (the last bone lies in front of her face)
  const wt = [at.x + dir * 1.4 * at.k, at.y - 0.1 * at.k], t0 = [at.x + dir * 1.4 * at.k, at.y + 5.0 * at.k], w = 0.7 * ease((t - 73.70) / 2.4);
  // the cut 26 -> 27: his hand arrives as S26's last frame (setGently's open, lifting hand at u = 98.4 f, here over the last bone in THIS view) and eases into the withdraw
  const cam = SW.camera(view), lb = cam.project(A_.lastBone), slot = PR.boneAt(206), sd = Math.sign(lb.x - cam.project(A_.plate).x) || 1;
  const from = { move: S.setGently, u: 98.4 / 30, o: { at, dir, plateAt: [lb.x - 0.7 * at.k * sd, lb.y - 0.2 * at.k], side: sd, kind: slot.kind, lay: { rot: 0, fore: 1 }, bone: boneBy(1) } };
  const s = S.gapRest(t - 73.70, { at, dir, hand: [lerp(t0[0], wt[0], w), lerp(t0[1], wt[1], w)], fingers: "hover", face: "gapFace", fromPose: from });
  const D = S.draw(s), L = gapLayers(D, WT, view);   // his face would sit at y ~336 inside the caption band while L17 plays: only the arm (D.front) is drawn
  const row = PR.boneRow(206, view, { age: t - tc, highlight: true });
  return finish(R, sackOf(view) + row, plateSvg(view) + g.svg, t, { front: L.front, fringe: L.fringe }) + (faces(x), "");
}

// ------------------------------------------------------------------------------------------------ shot 28
const loopNotes = (from, to, step = 0.2, per = 7, gap = 0.6) => { const o = []; for (let p = from; p < to; p += per * step + gap) for (let i = 0; i < per; i++) o.push(p + i * step); return o; };
function draw28(t, x) {
  const th = begin(28), u = t - x.t0, dur = x.t1 - x.t0, view = SW.viewAt("H-WIDE", { F: 1500, to: { F: 1540 }, u: u / dur });   // over F 1500 (spec F 700 -> 740: lip ring 8 px, glints 5 px, unreadable)
  const R = RM.room(view, t, { ...RM.optsFor(28, u, dur), threat: th, seed: 28 }), WT = RM.wallTop(view);
  const { ga, dir, at } = gapAt(view), wh = x.TIM.cues.whistle.find((w) => w.shot === 28), notes = loopNotes(wh.notes_from, wh.loop_to);
  const s = S.gapRest(t, { at, dir, hand: null, face: "whistle", st: { note: S.notePulse(t, notes) } });
  const D = S.draw(s), L = gapLayers(D, WT, view);
  const row = PR.boneRow(206, view, { highlight: false });
  return finish(R, sackOf(view) + row + L.back, plateSvg(view) + granLie(view, t, { state: "calm", blink: bump(t, 76.9, 0.14) }) + girlKneel(view, { state: "tearful" }, {}), t, { front: L.front, fringe: L.fringe }) + (faces(x), "");
}

// ------------------------------------------------------------------------------------------------ shot 29
function draw29(t, x) {
  const th = begin(29), u = t - x.t0, dur = x.t1 - x.t0, view = SW.viewAt("H-LAST", { F: 1250, to: { F: 1320 }, u: u / dur });
  const R = RM.room(view, t, { ...RM.optsFor(29, u, dur), threat: th, seed: 29 });
  const tk = x.talk("L18", t), nw = x.word("L18", x.LINE.L18.words.length - 1), nod = 6 * bump(t, nw, 0.3);
  const expr = tk > 0.03 ? { state: "talk", talk: tk, look: 0.5 } : { state: "calm", look: 0.5 };
  const row = PR.boneRow(206, view, { highlight: false });
  return finish(R, sackOf(view) + row, plateSvg(view) + granLie(view, t, expr, { nod: 10 + nod }) + girlKneel(view, { state: "tearful" }, {}), t) + (faces(x), "");
}

// ------------------------------------------------------------------------------------------------ shot 30
function draw30(t, x) {
  const th = begin(30), u = t - x.t0, dur = x.t1 - x.t0, view = SW.shotView(30, u / 2.60), tm = x.TIM;
  const R = RM.room(view, t, { ...RM.optsFor(30, u, dur), threat: th, seed: 30 }), WT = RM.wallTop(view);
  const { ga, dir, at } = gapAt(view), sh = SW.reach(view, A_.granShoulder), last = tm.cues.whistle.find((w) => w.shot === 30).last_note_si[0];
  const s = S.gapBend(t - 81.80, { at, dir, shoulderAt: [sh.x, sh.y], note: S.notePulse(t, [last]) });
  const D = S.draw(s), L = gapLayers(D, WT, view);
  const scream = t >= 83.00 ? { state: "scream" } : { state: "fear" };
  const row = PR.boneRow(206, view, { highlight: false });
  return finish(R, sackOf(view) + row + L.back, plateSvg(view) + granLie(view, t, { state: "calm", look: 0.5 }) + girlKneel(view, scream, {}), t, { front: L.front, fringe: L.fringe }) + (faces(x), "");
}

export const shots = [{ shot: 26, draw: draw26 }, { shot: 27, draw: draw27 }, { shot: 28, draw: draw28 }, { shot: 29, draw: draw29 }, { shot: 30, draw: draw30 }];
