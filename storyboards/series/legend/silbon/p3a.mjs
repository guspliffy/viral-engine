// El Silbon, board slice p3a = shots 21-25 (SHOT-SPEC-P3.md lines 1-81, 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
// Room frame order used here: R.back -> his gap D.back -> wall top + fringe (over his chest / brim) -> floor shadows, sack, bone row, laid bones -> R.mid (table, beam, ropes)
//   -> table candle + plate -> the girl (+ held plate) -> his gap D.front (forearm + hand) -> R.front -> R.light -> grade, vignette, grain.
// Every position is a plan point through the view (SW.reach); stock k = 25.5 * s at the person's feet point. Times come from x (T, TIM.cues, TIM.bones), never typed twice.
// LOCAL DEVIATIONS (reported to the director): (1) the row's real slots 198-204 lie at x -277..-286 at the west wall, out of frame and out of his reach, so the bones laid in 22-24 (199-205) lie at
//   VIRTUAL slots in his reach (VSLOT below; the kinds, tilts and lengths are the real rowSlot ones); (2) the crawl lane is at the plate's y (-392) so the plate lands on ANCHORS.plate.
import * as LK from "../../../../tools/svg2d/lib/legend-silbon-look.mjs";
import * as SW from "../../../../tools/svg2d/lib/legend-silbon-world.mjs";
import * as RM from "../../../../tools/svg2d/lib/legend-silbon-room.mjs";
import * as PR from "../../../../tools/svg2d/lib/legend-silbon-props.mjs";
import * as S from "../../../../tools/svg2d/lib/folklore/cast/silbon.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { hammock, hammockLie, drawHammock, hammockSwing } from "../../../../tools/svg2d/lib/folklore/stock/hammock.mjs";
import { faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const rad = (d) => (d * Math.PI) / 180;
const f1 = (v) => Math.round(v * 10) / 10;

const girl = preset("girl-llano", { owner: "girl", hat: "back" });
const gran = preset("abuela-shawl", { owner: "gran" });
const gA = actor(girl, { dir: -1 });
const nA = actor(gran, { dir: -1 });
const KNEEL = gA.kneel(8);                         // 21: held at its down frame (clip t 1.65 on)
const KNEEL_T = 1.7;
const CYC = 6, C = gA.crawl({ cycles: CYC, rim: true });
const DOWN = 1.7, END_CLIP = DOWN + CYC * 20 / 30;  // the crawl is played only from DOWN to DOWN + cycles * 20/30 (L1)
const RIM_END = C.rim(END_CLIP)[0];                 // lane hh of the near hand at the end of cycle 6 (negative = west)
const PL_R = 11;                                     // plate radius cm
const PLATE = SW.ANCHORS.plate, TABLE_PLATE = SW.ANCHORS.tablePlate;
const LANE_Y = PLATE[1];                              // -392 (deviation 2)
const P0X = PLATE[0] + PL_R - 25.5 * RIM_END;        // plan x of the lane origin (her pelvis at clip x 0): solved ONCE so the plate centre lands on ANCHORS.plate at the end of cycle 6

// ---- shared helpers ---------------------------------------------------------------------------------------------------------------------------------------------------
let KEEP = null;
const begin = (n) => { KEEP = globalThis.__HEADLOG; if (!Array.isArray(KEEP)) globalThis.__HEADLOG = []; resetIds(); LK.resetIds(); const th = LK.shotThreat(n); LK.mood(th); return th; };
const faces = (x) => { for (const f of faceBoxes()) x.face(f.x, f.y, Math.max(f.rx, f.ry)); if (!Array.isArray(KEEP)) globalThis.__HEADLOG = KEEP; };
const dirOf = (view) => (SW.reach(view, [0, -392, 0]).x < SW.reach(view, [100, -392, 0]).x ? 1 : -1);
const gapOf = (view) => { const q = SW.reach(view, [35, -451, 158]); return { at: { x: q.x, y: q.y, k: 25.5 * q.s }, dir: dirOf(view) }; };
const pitchOf = (view) => clamp(Math.sin(rad(view.pitch ?? 0)), 0.14, 1);
const px = (view, P) => SW.reach(view, P);
const paint = (kind, x, y, rot, k) => PR.bone(kind, x, y, rot, k / 25.5);   // S passes px per hh, PR.bone takes px per cm
const wrapY = (y) => { while (y > 180) y -= 360; while (y < -180) y += 360; return y; };
const noteList = (cue, t1) => { const out = []; const p = cue.step * 7 + cue.phrase_gap; for (let a = cue.notes_from; a < t1; a += p) for (let i = 0; i < 7; i++) out.push(a + i * cue.step); return out; };

// the bone row: count of bones lying at t (timing.json bones.n_at; a clack entry counts 5 f after the clack, while layBone's own bone is on screen)
function rowN(t, x) {
  const cuts = [53.1, 59.4]; let n = 0;
  for (const [tt, nn] of x.TIM.bones.n_at) { const d = cuts.includes(tt) ? 0 : 5 / 30; if (t >= tt + d - 1e-9) n = nn; }
  return n;
}
// real slot or (bones 199-205) the virtual slot in his reach (deviation 1). b = 1-based bone number
const VX = { 198: 66, 199: 62, 200: 58, 201: 54, 202: 50, 203: 46, 204: 42, 205: 106 };
function slotOf(b) {
  const r = PR.rowSlot(b - 1);
  if (b >= 198 && VX[b] != null) return { ...r, p3: [VX[b], -392, 2] };
  return r;
}
// a bone lying in the row as this view draws it: screen centre, rot, fore (foreshortening along its axis), kind
function layOf(view, slot, minFore = 0.1) {
  const a = rad(slot.ang), hx = Math.sin(a) * slot.len / 2, hy = Math.cos(a) * slot.len / 2, P = slot.p3;
  const q0 = px(view, P), q1 = px(view, [P[0] + hx, P[1] + hy, P[2]]), q2 = px(view, [P[0] - hx, P[1] - hy, P[2]]);
  const vx = q1.x - q2.x, vy = q1.y - q2.y, rot = ((Math.atan2(vy, vx) * 180 / Math.PI) % 180 + 180) % 180;
  return { to: [q0.x, q0.y], lay: { rot, fore: clamp(Math.hypot(vx, vy) / (slot.len * q0.s), minFore, 1) }, kind: slot.kind, s: q0.s };
}
const minForeOf = (b) => (b === 205 ? 0.3 : 0.1);   // bone 205 is the subject of 24: in H-FACE (pitch 0) a bone along the depth axis would be a dot, so it never draws shorter than 0.3 of its length
const boneOpts = (view, b, G, lip) => { const L = layOf(view, slotOf(b), minForeOf(b)); return { at: G.at, dir: G.dir, from: lip, to: L.to, kind: L.kind, lay: L.lay, bone: paint }; };
const laidSvg = (view, b, G) => { const L = layOf(view, slotOf(b), minForeOf(b)); return S.laidBone(L.kind, L.to, G.at.k, { lay: L.lay, bone: paint }); };

// the creature's own sack lies on the floor at ANCHORS.sack
function sackOf(view) { const q = px(view, [SW.ANCHORS.sack[0], SW.ANCHORS.sack[1], 0]); return S.sack({ x: q.x, y: q.y, k: 25.5 * q.s, open: 1 }); }

// the shadow of his arm on the floor along the moon-room light: from the gap to the hand (a tapered dark band)
function armShadow(view, hand3, a = 0.34) {
  const m = SW.MOON_ROOM, e = rad(m.el), az = rad(m.az), tl = 1 / Math.tan(e);   // shadow runs AWAY from the moon (south) by h / tan(el)
  const off = (P) => [P[0] - Math.cos(az) * P[2] * tl, P[1] - Math.sin(az) * P[2] * tl, 0];
  const A = off([35, -451, 158]), B = off(hand3), w0 = 7, w1 = 3.5;
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const P = [[A[0] + nx * w0, A[1] + ny * w0], [B[0] + nx * w1, B[1] + ny * w1], [B[0] - nx * w1, B[1] - ny * w1], [A[0] - nx * w0, A[1] - ny * w0]].map((p) => px(view, [p[0], p[1], 0]));
  return `<polygon points="${P.map((p) => `${f1(p.x)},${f1(p.y)}`).join(" ")}" fill="${LK.E.shadowGround}" opacity="${a}"/>`;
}
const floorLog = (y) => logSurface({ id: "floor", a: [-200, y], b: [1300, y] });
// 21: the shadow of his arm on the north wall (plan y -450), swinging toward bone 103 on the lay (57.45-57.80) and hanging still after
function wallShadow(view, t) {
  const sw = Math.sin(Math.PI * clamp((t - 57.45) / 0.35)) * (t < 57.8 ? 1 : 0), xt = 88 - 12 * sw, xh = 70 - 26 * sw;
  const P = [[xt - 7, 158], [xt + 7, 158], [xh + 3, 92], [xh - 3, 92], [xh - 9, 78], [xh - 3, 82], [xh + 1, 76], [xh + 5, 84], [xh + 9, 76], [xh + 6, 92]].map(([x, h]) => px(view, [x, -450, h]));
  return `<polygon points="${P.map((p) => `${f1(p.x)},${f1(p.y)}`).join(" ")}" fill="${LK.E.shadowGround}" opacity="0.42"/>`;
}
const groundShadow = (x, y, k, w = 1.6) => `<ellipse cx="${f1(x)}" cy="${f1(y + 0.03 * k)}" rx="${f1(w * k)}" ry="${f1(0.16 * k)}" fill="${LK.E.shadowGround}" opacity="0.42"/>`;

const dbg = (n, t, D) => { if (process.env.P3A_DBG && D.hands?.near) { const h = D.hands.near; console.error(`S${n} t=${t.toFixed(2)} short=${!!h.short} tip=${h.tip && h.tip.map((v) => Math.round(v))}`); } };
// the room frame pieces
function roomOf(n, t, x, view, th) { return RM.room(view, t, { ...RM.optsFor(n, t - x.t0, x.t1 - x.t0), threat: th, seed: n }); }
function tail(R, t) { return R.front + R.light + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30)); }

// the girl drawn from a state: { pose, yaw (folded), x } at lane origin (ox, oy) and k
const stateOf = (st) => { const pose = { ...st.pose }; const yaw = wrapY((st.Y ?? 0) + (pose.yaw ?? 0)); pose.yaw = 0; return { pose, yaw, x: st.x ?? 0 }; };
const girlSvg = (s, ox, oy, k) => drawLayered(girl, s.pose, { x: ox + s.x * k, y: oy, k, yaw: s.yaw, on: "floor" });

// the crawl lane: origin px so that at the END of cycle 6 the plate centre (rim + 11 cm ahead) is on ANCHORS.plate in this view
function laneOf(view) {
  const pq = px(view, PLATE), s = pq.s, k = 25.5 * s;
  return { ox: pq.x + PL_R * s - RIM_END * k, oy: pq.y, k, s };
}
// the crawl as played at clip time ct: state + plate centre px
function crawlAt(view, ct, o = {}) {
  const L = laneOf(view), st = play(ct, C), rim = C.rim(ct), plate = { x: L.ox + rim[0] * L.k - PL_R * L.s, y: L.oy };
  return { L, s: st, plate };
}
// plate on the floor / in the crawl, PR.prop at (x, y) base centre, s px per cm
const floorPlate = (view, x, y, s, st = {}) => PR.prop("plate", x, y, s, { state: "floor", pitch: pitchOf(view), ...st });

// ------------------------------------------------------------------------------------------------ the bones of 22-24 in flight / lying
// the gap arm for a list of laid bones [{ b, clack }] ending at the last release; returns { s (gap state), laying (svg of the bone in the hand), dust, last }
function armFor(t, view, G, lip, list, rest) {
  let prevB = list.prevB, out = null, relFrom = null;
  for (const e of list.bones) {
    const o = boneOpts(view, e.b, G, lip), start = e.clack - 0.5;
    const po = e.b - 1 >= list.firstPrev ? boneOpts(view, e.b - 1, G, lip) : null;
    const prev = po ? S.layBone(1, e.b - 1, po).release : null;
    if (t >= start - 1e-9 && t < start + 20 / 30 + 1e-9) { const s = S.layBone(t - start, e.b, { ...o, ...(prev ? { prev } : {}) }); out = { s, bone: s.bone.svg, dust: s.dust, laying: e.b }; break; }
    if (t >= start + 20 / 30) relFrom = S.layBone(1, e.b, { ...o, ...(prev ? { prev } : {}) }).release;
  }
  if (out) return out;
  return { s: null, relFrom: relFrom ?? (prevB != null ? S.layBone(1, prevB, boneOpts(view, prevB, G, lip)).release : null) };
}

// ------------------------------------------------------------------------------------------------ shot 21
// deviation 3: at plan (150,-385) the table plate is 2.18 hh from her feet on screen and reachTo needs a 1.29 hh STEP (a kneeling child cannot step); at (130,-405) the step is 0.16 hh
const KNEEL_AT = [130, -405, 0];
const STEP = false;   // lean only: with the step the hand waits until t0 + 2 x ramp and the kneeling body would slide
const CX22 = 288;   // pans plan x -62..228 into the frame at F 1050 (gran head at the left edge, her start at the right)
const T_REACH = 58.40, T_HELD = 58.70, T_SLIDE_END = 59.40;
function draw21(t, x) {
  const th = begin(21), u = t - x.t0, view = SW.view("H-TABLE", { F: 750 }), R = roomOf(21, t, x, view, th), G = gapOf(view);
  const cam = SW.camera(view);
  const gf = px(view, KNEEL_AT), kG = 25.5 * gf.s, tp = px(view, TABLE_PLATE), sp = tp.s, pit = pitchOf(view);
  // the arm laying bone 103 far to the west (off frame): the shadow of the arm on the floor is the sign
  const sk = sackOf(view), lip = sk.lip;
  const A = armFor(t, view, G, lip, { bones: [{ b: 103, clack: x.T[21] + 0.5 }], firstPrev: 1, prevB: 102 }, null);
  const s = A.s ?? S.gapRest(t, { at: G.at, dir: G.dir, hand: A.relFrom, fingers: "hang" });
  const D = S.draw(s, G.at, { silent: true }); dbg(21, t, D);
  const h3 = [slotOf(103).p3[0], slotOf(103).p3[1], 40];
  const sh = armShadow(view, h3, 0.36);
  // the plate on the table until it is in her hand; the stub stays
  const slideU = ease((t - T_HELD) / (T_SLIDE_END - T_HELD));
  const plateP = (uu) => { const a = ease(uu / 0.6), b = ease((uu - 0.6) / 0.4); return uu < 0.6 ? [TABLE_PLATE[0], lerp(TABLE_PLATE[1], -413, a), TABLE_PLATE[2]] : [TABLE_PLATE[0], lerp(-413, -404, b), lerp(TABLE_PLATE[2], 64, b)]; };
  const pc = px(view, t < T_HELD ? TABLE_PLATE : plateP(slideU));
  const rimLocal = -1.1 + 11 * pit;
  const target = (tt) => { const P = px(view, tt < T_HELD ? TABLE_PLATE : plateP(ease((tt - T_HELD) / (T_SLIDE_END - T_HELD)))); return [(P.x - gf.x) / kG, (gf.y - (P.y + rimLocal * P.s)) / kG]; };
  let st = KNEEL.at(KNEEL_T + u);
  st = reachTo(gA, st, "L", target, { t, t0: T_REACH, ramp: 0.3, step: STEP, lean: 8 });
  const g = stateOf(st);
  // looks and acting (head yaw: negative = toward screen left = the table; positive = grandma on screen right)
  // looks: 57.40 the candle (toward the table, negative yaw), 58.10 grandma (screen right, 0.3 s turn), 58.40 back to the plate
  const hy = -12 + 34 * ease((t - 58.10) / 0.3) - 34 * ease((t - 58.40) / 0.25) - 4 * ease((t - 58.40) / 0.25);
  const cal = ease((t - 58.30) / 0.2);
  g.pose.head = { ...(g.pose.head ?? {}), yaw: hy, nod: 8 };
  g.pose.expr = cal > 0.5 ? { state: "calm" } : { state: "fear" };
  // plate in hand from T_HELD
  floorLog(gf.y);
  let girlDraw = girlSvg(g, gf.x, gf.y, kG), plateHeld = "";
  const atG = { x: gf.x + g.x * kG, y: gf.y, k: kG, yaw: g.yaw, on: "floor" };
  if (t >= T_HELD) {
    const pr = holdProp(girl, g.pose, atG, "L", { id: "plate", grip: [0, rimLocal], k: pc.s, draw: (xx, yy) => PR.prop("plate", xx, yy, pc.s, { state: "held", pitch: pit }) });
    plateHeld = pr.svg;
    if (process.env.P3A_DBG) { const tg = target(t); console.error("21 t", t.toFixed(2), "grip err px", Math.round(Math.hypot(pr.x - (gf.x + tg[0] * kG), pr.y - (gf.y - tg[1] * kG - 0) - 0)), "stepx", st.x.toFixed(2)); }
  }
  const tablePart = (t < T_HELD ? PR.prop("plate", tp.x, tp.y, sp, { state: "table", pitch: pit }) : "") + PR.prop("candle", tp.x, tp.y, sp, { state: "out", smoke: 0, plate: false }, t);
  const wt = RM.wallTop(view);
  const svg = R.back + wallShadow(view, t) + D.back + wt.svg + wt.fringe + sh + sk.back + sk.front + PR.boneRow(rowN(t, x), view, {}) + (A.laying ? "" : "") + R.mid + tablePart + groundShadow(gf.x, gf.y, kG) + girlDraw + plateHeld + D.front + tail(R, t);
  faces(x);
  return svg;
}

// ------------------------------------------------------------------------------------------------ shot 22
function draw22(t, x) {
  const th = begin(22), u = t - x.t0, view = SW.view("H-HAMS", { F: lerp(1050, 1120, ease(u / (x.t1 - x.t0))), cx: CX22, cy: 1040 });
  return crawlShot(22, t, x, th, view, u);
}
// the crawl shots 22 / 23 share the lane and the arm; per-shot differences are in the view and the clip window
function crawlShot(n, t, x, th, view, u) {
  const R = roomOf(n, t, x, view, th), G = gapOf(view), sk = sackOf(view), lip = sk.lip;
  // the girl: clip time
  const ct = n === 22 ? Math.min(DOWN + (u - 0.10), DOWN + 4 * 20 / 30) : Math.min(DOWN + 4 * 20 / 30 + (u - 0.10), END_CLIP);
  const cs = crawlAt(view, Math.max(DOWN, ct));
  const g = { ...cs.s, x: 0 };
  g.pose = { ...g.pose, expr: n === 22 && t >= 62.30 ? { state: "fear", up: 0.85 * ease((t - 62.30) / 0.15) } : { state: "fear", look: -0.6 } };   // 62.30: her eyes go up, the head does not move
  const L = cs.L;
  floorLog(L.oy);
  let gSvg = groundShadow(L.ox - cs.s.pose.root[2] * L.k, L.oy, L.k, 1.9) + girlSvg(g, L.ox, L.oy, L.k);
  const plate = floorPlate(view, cs.plate.x, cs.plate.y, L.s);
  // grandma in her hammock
  let ham = "";
  if (n === 22) ham = granHammock(view, t);
  // him
  const clacks = n === 22 ? [60.30, 61.00, 61.70] : [64.00, 64.67, 65.34];
  const bs = n === 22 ? [199, 200, 201] : [202, 203, 204];
  const lastB = n === 22 ? 198 : 201;
  const A = armFor(t, view, G, lip, { bones: bs.map((b, i) => ({ b, clack: clacks[i] })), firstPrev: 198, prevB: lastB }, null);
  let s = A.s;
  const hp = () => { const f = faceBoxes().find((q) => q.owner === "girl"); return f ? [f.x, f.y - f.ry * 1.25] : [L.ox, L.oy - 3 * L.k]; };
  if (!s) {
    if (n === 22 && t >= 62.0) { const rel = A.relFrom, hv = hp(t), uu = ease((t - 62.0) / 0.45); s = S.hover(t - 62.0, { at: G.at, dir: G.dir, over: (tt) => { const r0 = rel ? [rel[0], rel[1] + 0.45 * G.at.k] : hv; return [lerp(r0[0], hv[0], uu), lerp(r0[1], hv[1], uu)]; }, gapUp: 0.45 }); }
    else s = S.gapRest(t, { at: G.at, dir: G.dir, hand: A.relFrom, fingers: "hang" });
  }
  if (n === 22) { s = { ...s, st: { ...s.st, face: "gapWhistle", note: S.notePulse(t, noteList(x.TIM.cues.whistle.find((w) => w.shot === 22), x.t1)) } }; }
  const D = S.draw(s, G.at, {}); dbg(n, t, D);
  // laid bones: the ones done before this frame
  let laid = ""; const done = [...(n === 22 ? [] : [199, 200, 201]), ...(n === 22 ? [199, 200, 201] : [202, 203, 204])];
  for (const b of [199, 200, 201, 202, 203, 204]) { const cl = x.TIM.bones.n_at.find((e) => e[1] === b); if (cl && t >= cl[0] + 5 / 30 - 1e-9) laid += laidSvg(view, b, G); }
  const wt = RM.wallTop(view);
  const sh = armShadow(view, A.s ? [slotOf(A.laying).p3[0], -392, 40] : [60, -392, 40], 0.34);
  const svg = R.back + wallShadow(view, t) + D.back + wt.svg + wt.fringe + sh + sk.back + sk.front + PR.boneRow(rowN(t, x), view, {}) + laid + (A.bone ?? "") + (A.dust ?? "") + R.mid + ham + plate + gSvg + D.front + tail(R, t);
  faces(x);
  return svg;
}
function granHammock(view, t) {
  const HG = SW.PLAN.HAMMOCKS.gran, a = px(view, HG.hookW), b = px(view, HG.hookE), seatPlanX = -90, q = px(view, [seatPlanX, HG.hookW[1], 0]), k = 25.5 * q.s;
  const H = hammock([a.x, a.y], [b.x, b.y], 1, { k, floor: q.y, seat: (50 + 0.14 * 25.5) / 25.5, seatX: q.x, sway: hammockSwing(t), colour: LK.M.hamGran });
  const gs = hammockLie(nA, H, t, { head: "right" });
  gs.pose.expr = "calm";
  return drawHammock(gran, H, gs);
}

// ------------------------------------------------------------------------------------------------ shot 23
function draw23(t, x) {
  const th = begin(23), u = t - x.t0, view = SW.shotView(23);
  return crawlShot(23, t, x, th, view, u);
}

// ------------------------------------------------------------------------------------------------ shots 24 / 25
function endFrame(view) {
  const cs = crawlAt(view, END_CLIP), L = cs.L, pose = { ...cs.s.pose };
  return { L, g: { pose, yaw: cs.s.yaw, x: 0 }, plate: cs.plate };
}
function draw24(t, x) {
  const th = begin(24), u = t - x.t0, view = SW.shotView(24), R = roomOf(24, t, x, view, th), G = gapOf(view), sk = sackOf(view), lip = sk.lip;
  const E = endFrame(view), L = E.L;
  // acting: flinch on the clack (eyes shut 3 f, head back 0.05 hh), then L16 (tearful, quiet)
  const clack = 65.65, fl = t >= clack && t < clack + 3 / 30, back = 0.05 * Math.sin(Math.PI * clamp((t - clack) / 0.3));
  const talk = x.talk("L16", t);
  const g = { ...E.g, pose: { ...E.g.pose } };
  g.pose.head = { ...g.pose.head, nod: g.pose.head.nod + 90 * back, dy: (g.pose.head.dy ?? 0) - back };
  g.pose.expr = talk > 0.03 ? { state: "tearful", talk } : { state: "tearful", blink: fl ? 1 : 0 };
  floorLog(L.oy);
  const gSvg = groundShadow(L.ox - E.g.pose.root[2] * L.k, L.oy, L.k, 1.9) + girlSvg(g, L.ox, L.oy, L.k);
  const plate = floorPlate(view, E.plate.x, E.plate.y, L.s);
  // bone 205: layBone start 65.15, clack 65.65
  const A = armFor(t, view, G, lip, { bones: [{ b: 205, clack }], firstPrev: 204, prevB: 204 }, null);
  let s = A.s; if (!s) s = S.gapRest(t, { at: G.at, dir: G.dir, hand: t > clack ? S.layBone(1, 205, boneOpts(view, 205, G, lip)).release : A.relFrom, fingers: "hang" });
  const D = S.draw(s, G.at, {}); dbg(24, t, D);
  let laid = ""; for (const b of [199, 200, 201, 202, 203, 204]) laid += laidSvg(view, b, G);
  if (t >= clack + 5 / 30) laid += laidSvg(view, 205, G);
  const wt = RM.wallTop(view);
  const svg = R.back + D.back + wt.svg + wt.fringe + sk.back + sk.front + PR.boneRow(rowN(t, x), view, {}) + laid + (A.bone ?? "") + (A.dust ?? "") + R.mid + plate + gSvg + D.front + tail(R, t);
  faces(x);
  return svg;
}

function draw25(t, x) {
  const th = begin(25), u = t - x.t0, view = SW.shotView(25), R = roomOf(25, t, x, view, th), G = gapOf(view), sk = sackOf(view);
  const E = endFrame(view), L = E.L, pq = px(view, PLATE);
  const g = { ...E.g, pose: { ...E.g.pose } };
  g.pose.head = { ...g.pose.head, nod: g.pose.head.nod + 16 };   // eyes down on the bone: her face centre stays under the caption band (y > 640)
  g.pose.expr = { state: "tearful" };
  floorLog(L.oy);
  const gSvg = groundShadow(L.ox - E.g.pose.root[2] * L.k, L.oy, L.k, 1.9) + girlSvg(g, L.ox, L.oy, L.k);
  const plate = floorPlate(view, E.plate.x, E.plate.y, L.s);
  const kind = PR.rowSlot(205).kind;
  const s = S.holdOver(t - x.T[25], { at: G.at, dir: G.dir, plateAt: [pq.x, pq.y], kind, bone: paint });
  const D = S.draw(s, G.at, {}); dbg(25, t, D);
  let laid = ""; for (const b of [199, 200, 201, 202, 203, 204, 205]) laid += laidSvg(view, b, G);
  const wt = RM.wallTop(view);
  const svg = R.back + D.back + wt.svg + wt.fringe + sk.back + sk.front + PR.boneRow(rowN(t, x), view, {}) + laid + R.mid + plate + gSvg + (s.bone.svg ?? "") + D.front + dust(view, t, x) + tail(R, t);
  faces(x);
  return svg;
}
// 3 dust motes in the moon band, drifting <= 2 px a frame (the only motion of 25)
function dust(view, t, x) {
  const pq = px(view, PLATE), f = (t - x.T[25]) * 30; let o = "";
  const base = [[-70, -190, 1.0, 0.5], [40, -250, -0.6, 0.7], [110, -150, 0.5, -0.4]];
  base.forEach(([dx, dy, vx, vy], i) => { const X = pq.x + dx + vx * f * 0.6 + 6 * Math.sin(f * 0.05 + i), Y = pq.y + dy + vy * f * 0.6 + 5 * Math.cos(f * 0.04 + i * 2); o += `<circle cx="${f1(X)}" cy="${f1(Y)}" r="${3 + i % 2}" fill="#cfe0ff" opacity="0.5"/>`; });
  return o;
}

export const shots = [{ shot: 21, draw: draw21 }, { shot: 22, draw: draw22 }, { shot: 23, draw: draw23 }, { shot: 24, draw: draw24 }, { shot: 25, draw: draw25 }];
