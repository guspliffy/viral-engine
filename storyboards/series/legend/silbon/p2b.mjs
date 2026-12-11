// El Silbon, board slice p2b = shots 16-20 (SHOT-SPEC-P2.md lines 82-141, 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
// Room frame order: R.back -> bone row + sack + people + his gap D.back -> wall top (over his chest) -> R.mid -> candle -> his gap D.front -> wall fringe -> R.front -> R.light -> grade, vignette, grain.
// Every position is a plan point through the view (SW.reach / SW.camera); stock k = 25.5 * s at the person's feet point. Times come from x (T, TIM.bones), never typed twice.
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
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";
import { faceBoxes, bodyLight } from "../../../../tools/svg2d/lib/folklore/light.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const rad = (d) => d * Math.PI / 180;
const f2 = (v) => Math.round(v * 100) / 100;

const HH = SW.HH;
const girl = preset("girl-llano", { owner: "girl", hat: "back" });
const gran = preset("abuela-shawl", { owner: "gran" });
const gSit = actor(girl, { dir: -1 });      // sits in her hammock facing left (toward grandma)
const nSit = actor(gran, { dir: 1 });       // grandma sits facing right (toward the girl)
const gKnl = actor(girl, { dir: 1 });       // kneels at 3/4 facing screen right (toward the newest bones)
const nEar = actor(gran, { dir: 1 });
const KNEEL = gKnl.kneel();
const EAR = nEar.earCup(3.6);               // rest yaw (35 toward screen right): hand up from clip t 1.3 to dur - 1.3 = 2.3
const KNEEL_T = 0.45 + 1.2 + 0.4;           // a still down frame of the kneel clip (bridge 0.45 + down 1.2 + hold)
const GIRL_KNEEL = [-5, -350, 0];           // plan point (spec shot 18)
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"];

// the head log is only on while a check tool runs: switch it on for this frame (faceBoxes needs it) and restore it in faces()
let KEEP = null;
function begin(n) { KEEP = globalThis.__HEADLOG; if (!Array.isArray(KEEP)) globalThis.__HEADLOG = []; resetIds(); LK.resetIds(); const th = LK.shotThreat(n); LK.mood(th); return th; }
const faces = (x) => { for (const f of faceBoxes()) x.face(f.x, f.y, Math.max(f.rx, f.ry)); if (!Array.isArray(KEEP)) globalThis.__HEADLOG = KEEP; };
// run fn with every check log off (a calibration draw must not show up in the checks)
function quiet(fn) { const keep = LOGS.map((l) => globalThis[l]); LOGS.forEach((l) => { globalThis[l] = []; }); try { return fn(); } finally { LOGS.forEach((l, i) => { globalThis[l] = keep[i]; }); } }
// no light shape over a face (hard rule 6): the screen-blend light is masked out of every face box (padded), computed after the people are drawn.
// A masked group is isolated (its mix-blend children would blend with nothing and paint opaque), so the group itself carries the screen blend and the
// flat exposure rect (multiply) stays outside it.
function cutFaces(svg) {
  const fb = faceBoxes(); if (!svg || !fb.length) return svg;
  const id = LK.uid("gm"), mult = [];
  const rest = svg.replace(/<rect[^>]*mix-blend-mode:multiply[^>]*\/>/g, (m) => { mult.push(m); return ""; }).replace(/ style="mix-blend-mode:screen"/g, "");
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><rect width="1080" height="1920" fill="#fff"/>${fb.map((f) => `<ellipse cx="${f.x.toFixed(1)}" cy="${f.y.toFixed(1)}" rx="${(f.rx * 1.35).toFixed(1)}" ry="${(f.ry * 1.35).toFixed(1)}" fill="#000" transform="rotate(${(f.rot ?? 0).toFixed(1)} ${f.x.toFixed(1)} ${f.y.toFixed(1)})"/>`).join("")}</mask><g style="mix-blend-mode:screen"><g mask="url(#${id})">${rest}</g></g>${mult.join("")}`;
}

// ---------------------------------------------------------------- timing: bone counts, clacks
const nOf = (x, t) => { let n = 0, tc = -9; for (const [tt, nn] of x.TIM.bones.n_at) if (tt <= t + 1e-9) { n = nn; tc = tt; } return { n, tc }; };
const clackOf = (x, i) => { const e = x.TIM.bones.n_at.find((q) => q[1] === i); return e ? e[0] : null; };

// ---------------------------------------------------------------- the view context: plan points -> screen
function ctxOf(view, extra = {}) {
  const cam = SW.camera(view), q = (P) => cam.project(P), r = (P) => SW.reach(view, P);
  const ga = r([35, -451, 158]), at = { x: ga.x, y: ga.y, k: HH * ga.s };
  const sk = r(SW.ANCHORS.sack), skK = HH * sk.s;
  const sack = S.sack({ x: sk.x, y: sk.y, k: skK, open: 1, bone: boneP });
  return { view, cam, q, r, ga, at, k: at.k, sack, lip: sack.lip, ...extra };
}
// the film's one bone painter, in the creature's units (px per hh)
function boneP(kind, x, y, rot, k) { return PR.bone(kind, x, y, rot, k / HH); }
// how bone i lies in this view: lay = { rot (deg centre -> near end), fore (length / its upright length at the gap k) }
function layFor(C, slot) {
  const P = slot.p3, a = rad(slot.ang), hx = Math.sin(a) * slot.len / 2, hy = Math.cos(a) * slot.len / 2;
  const q0 = C.q(P), q1 = C.q([P[0] + hx, P[1] + hy, P[2]]), q2 = C.q([P[0] - hx, P[1] - hy, P[2]]);
  return { rot: Math.atan2(q1.y - q0.y, q1.x - q0.x) * 180 / Math.PI, fore: Math.hypot(q1.x - q2.x, q1.y - q2.y) / (S.boneKinds[slot.kind] * C.k) };
}
function layOpts(C, i, o = {}) {
  const slot = (C.slotOf ? C.slotOf(i) : null) ?? PR.rowSlot(i - 1), c = C.r(slot.p3);
  return { at: C.at, dir: 1, from: o.from ?? C.lip, to: [c.x, c.y], kind: slot.kind, lay: layFor(C, slot), bone: boneP, ...(o.prev ? { prev: o.prev } : {}), ...(o.st ? { st: o.st } : {}), ...(o.fromPose ? { fromPose: o.fromPose } : {}), ...(o.lead != null ? { lead: o.lead } : {}) };
}
// release point of bone i (where the hand is when the bone has landed), in this view
const releaseOf = (C, i, from) => S.layBone(1, i, layOpts(C, i, { from })).release;

// the hand over a list of bones [{ i, clack }]: S.layBones (Wave A: every bone flat ON its clack, the hand already on its way back between, open over the row after); `rest0` = tip before the first start
function handFor(C, t, bones, rest0, o = {}) {
  const from = o.from0 ?? C.lip;
  return S.layBones(t, bones.map((b) => ({ i: b.i, clack: b.clack, ...layOpts(C, b.i, { from }) })), { at: C.at, dir: 1, bone: boneP, rest: rest0, lead0: o.lead0, st: o.st });
}
const lastBoneDone = (bones, t) => { let k = 0; for (const b of bones) if (t >= b.clack - 1e-9) k = b.i; return k; };

// ---------------------------------------------------------------- people
function placeHead(person, pose, k, yaw, target) {   // x, y so that the head centre of the drawn figure lands on target (calibration draw, logs off)
  return quiet(() => { globalThis.__HEADLOG = []; drawLayered(person, pose, { x: 0, y: 0, k, yaw, on: "floor" }); const f = faceBoxes().at(-1); return { dx: target.x - (f?.x ?? 0), dy: target.y - (f?.y ?? 0) }; });
}
// R1 (FIX-PASS): both sitters and the empty girl hammock come from HM.roomHammock at the working x of the view (H-HAMS gran -117.5 / girl 132.5; H-WIDE gran -152.5)
// H-HAMS (S16B, F 900-940): gran -92.5, girl 104 (the working 132.5 put her face 55-85 % over the right edge; 104 keeps it in to the F +40 creep). S18 (F 1250-1290) passes its own xs: gran -72 (face fully in, her arm clear of the girl), girl hammock empty
const SIT_XS = { "H-HAMS": { gran: -92.5, girl: 104 }, "H-WIDE": { gran: -152.5, girl: 192.5 }, "H-GRAN": { gran: -107.5, girl: 132.5 } };
function sitters(C, t, o = {}) {
  const GRAN_SEAT = [-80, -390, 0], xs = o.xs ?? SIT_XS[C.view.name] ?? SIT_XS["H-HAMS"];
  const out = { gran: "", girl: "" };
  const dp = C.cam.depth(GRAN_SEAT), fade = clamp((dp - 150) / 120);
  if (fade <= 0) return out;   // closer than 150 cm she is a giant at the frame edge: culled, faded in to 270 cm as the camera pulls back
  try {
    const gf = quiet(() => HM.roomHammock(C.view, "gran", t, { pose: "sit", x: xs.gran })).face;   // FACE_EDGE: a face is drawn fully in the frame or not at all (she enters on the S19 pull)
    if (gf && gf.x - gf.r >= 0 && gf.x + gf.r <= 1080 && gf.y - gf.r >= 0 && gf.y + gf.r <= 1920)
    out.gran = HM.roomHammock(C.view, "gran", t, { pose: "sit", x: xs.gran, expr: o.granExpr ?? { state: "calm", look: 0.3 } }).svg;
    if (fade < 1 && out.gran) out.gran = `<g opacity="${f2(fade)}">${out.gran}</g>`;   // slides in from the frame edge on the H-TABLE -> H-WIDE pull, faded over depth 150-270 cm (no pop)
    out.girl = HM.roomHammock(C.view, "girl", t, o.girlEmpty ? { pose: "empty", x: xs.girl } : { pose: "sit", x: xs.girl, hand: o.girlHand, expr: o.girlExpr ?? { state: "calm", look: -0.2 } }).svg;
  } catch (e) { return { gran: "", girl: "" }; }   // a hook behind the camera in the H-TABLE -> H-WIDE pull: nobody is in frame there
  return out;
}
// the kneeling girl (shots 18-20), a still down frame at plan GIRL_KNEEL
function kneeler(C, t, expr, head, o = {}) {
  if (C.cam.depth(GIRL_KNEEL) < 150) return { svg: "", pose: null, at: null, k: 0, f: null };
  const f = C.q(GIRL_KNEEL), k = HH * f.s, pl = play(KNEEL_T, KNEEL);
  const pose = { ...pl.pose, expr, head: { ...pl.pose.head, ...(head ?? {}) } };
  const at = { x: f.x + pl.x * k, y: f.y, k, yaw: pl.yaw, on: "floor" };
  const fb = quiet(() => { globalThis.__HEADLOG = []; drawLayered(girl, pose, at); return faceBoxes().at(-1); }), r = fb ? Math.max(fb.rx, fb.ry) : 0;
  if (!fb || fb.x - r < 0 || fb.x + r > 1080 || fb.y - r < 0 || fb.y + r > 1920) return { svg: "", pose: null, at: null, k: 0, f: null };   // FACE_EDGE: fully in the frame or not drawn (she enters on the S19 pull)
  logSurface({ id: "floor", a: [-300, f.y], b: [1400, f.y] });   // the floor she kneels on (contactcheck)
  const a = clamp(Math.min(fb.x - r, 1080 - fb.x - r) / 80), svg = drawLayered(girl, pose, at);   // slides in from the edge with a short fade (no pop)
  return { svg: a < 1 ? `<g opacity="${f2(a)}">${svg}</g>` : svg, pose, at, k, f };
}

// ---------------------------------------------------------------- one room frame
function roomFrame(n, t, x, view, C, parts, o = {}) {
  const th = o.th, u = t - x.t0, dur = x.t1 - x.t0;
  const L = SW.lightTimeline(n, u, { dur });
  const R = RM.room(view, t, { ...RM.optsFor(n, u, dur), threat: th, seed: n });
  const WT = RM.wallTop(view);
  const cp = R.at.tablePlate, candle = PR.prop("candle", cp.x, cp.y, cp.s, PR.candleFromLight(L), t);
    const SK = (process.env.P2B_SKIP ?? "").split(","); const pick = (k, v) => (SK.includes(k) ? "" : v);
  parts = { ...parts, people: pick("people", parts.people), D: SK.includes("D") ? null : parts.D, row: pick("row", parts.row) };
  let D = parts.D, row = parts.row ?? "", gdefs = "";
  if (D) { const G = RM.gapClip(view, { id: "gp" + n }); gdefs = G.defs + G.room.defs; D = { ...D, back: G.wrap(D.back), front: G.room.wrap(D.front) }; }   // R3: him only through the entry bay
  const svg = gdefs + pick("back", R.back) + row + (parts.sack ?? "") + (parts.under ?? "") + (parts.people ?? "") + (D ? D.back : "") + (D ? WT.svg : "") + pick("mid", R.mid) + pick("candle", candle) + (parts.candleTop ?? "") + (D ? D.front : "") + (D ? WT.fringe : "") + (parts.over ?? "") + R.front;
  return { svg, R, L, light: SK.includes("light") ? "" : R.light };
}
function finish(t, f) { return f.svg + cutFaces(f.light) + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30)); }
const rowOf = (x, t, view) => { const { n, tc } = nOf(x, t); return n > 0 ? PR.boneRow(n, view, { age: t - tc, highlight: true }) : ""; };
const sackSvg = (C) => C.sack.back + C.sack.front;
// the creature in a gap move: s -> draw, its head and arm logs on
export const DBG = {};   // last creature draw (numbers for the report: short hand, k)
const himOf = (s) => { const D = S.draw(s, s.at); if (process.env.P2B_DBG) console.error("DBG", s.t?.toFixed?.(2), s.at.k.toFixed(0), JSON.stringify(D.hands.near?.wrist?.map?.((v) => Math.round(v))), JSON.stringify(D.hands.near?.elbow?.map?.((v) => Math.round(v)))); DBG.short = D.hands.near?.short ?? false; DBG.k = s.at.k; DBG.tip = D.hands.near?.tip; DBG.wrist = D.hands.near?.wrist; DBG.elbow = D.hands.near?.elbow; return D; };

// ================================================================================================ shot 16
function draw16(t, x) {
  const th = begin(16), T16 = x.t0, TB = 42.30;
  const A = t < TB, view = A ? SW.shotView(16) : SW.view("H-HAMS", { F: SW.VIEWS["H-HAMS"].F + 40 * ease((t - TB) / (x.t1 - TB)) });
  const C = ctxOf(view), c1 = clackOf(x, 1), c2 = clackOf(x, 2);
  let s, people = "", extra = {};
  if (A) {   // (A) bone 1 laid: layBone from the lip, clack 40.65, then the hand rests on the last tip
    s = handFor(C, t, [{ i: 1, clack: c1 }], C.lip, { from0: C.lip });
  } else {   // (B) layBones from the rest on bone 1's release: the arm comes to the lip, pinches bone 2, lays it flat on its clack
    s = handFor(C, t, [{ i: 2, clack: c2 }], releaseOf(C, 1, C.lip), { lead0: 1.2 });
    // both in their hammocks (HM.roomHammock), nobody moves; grandma's hand drifts toward her ear at 44.0 (no cup yet)
    const sit = sitters(C, t, { girlHand: "lap", girlExpr: { state: "fear", look: 0.1 }, granExpr: { state: "calm", look: 0.2 } });
    people = sit.gran + sit.girl;
  }
  const D = himOf(s), nb = nOf(x, t).n;
  const F = roomFrame(16, t, x, view, C, { D, row: rowOf(x, t, view), sack: sackSvg(C), people, under: s.bone?.svg ? "" : "", over: "" }, { th });
  const bone = s.bone?.svg ?? "";
  F.svg = F.svg.replace(/$/, "") + "";
  const svg = finish(t, { svg: F.svg + bone, light: F.light });
  faces(x); return svg;
}

// ================================================================================================ shot 17
function draw17(t, x) {
  const th = begin(17), view = SW.shotView(17), u = t - x.t0, dur = x.t1 - x.t0;
  const v2 = { ...view, F: view.F * (1 + 0.08 * ease(u / dur)) };
  const C = ctxOf(v2), gf = C.q(SW.ANCHORS.granFace), kg = HH * gf.s;
  // grandma SITS in her loaded sling (Sol 6; HM.roomHammock gran at x -60 (-107.5 put the face at the frame edge, -35 a narrow V with the rope across her face): the cloth runs under and in front of her), the near hand cupped at her ear
  const talk = x.talk("L13", t), blink = Math.max(0, 1 - Math.abs(t - 46.6) / 0.2);
  const look = t < 45.75 ? { look: -0.5 } : { look: 0.9 };
  const expr = { state: "tearful", talk, ...look, blink };
  const base = { pose: "sit", x: -60, expr }, f0 = quiet(() => HM.roomHammock(v2, "gran", t, base)).face;
  const earAt = f0 ? { x: f0.x - 1.0 * f0.r, y: f0.y + 0.1 * f0.r } : null;
  const G = HM.roomHammock(v2, "gran", t, earAt ? { ...base, hand: earAt, handT0: -100, handRamp: 0.01 } : base);
  const fl = C.r(SW.PLAN.FLAME);
  const body = G.svg + bodyLight(gran, G.s.pose, G.s.at, { from: [fl.x, fl.y], col: LK.E.candle, a: 0.30 });
  const D = null;
  const F = roomFrame(17, t, x, v2, C, { D, row: "", people: body }, { th });
  const svg = finish(t, F);
  faces(x); return svg;
}

// ================================================================================================ shot 18
function draw18(t, x) {
  const th = begin(18), u = t - x.t0, dur = x.t1 - x.t0;
  const view = SW.view("H-HAMS", { F: 1250 + 40 * ease(u / dur) }), C = ctxOf(view);
  const bones = [4, 5, 6].map((i) => ({ i, clack: clackOf(x, i) }));
  const rest0 = releaseOf(C, 3, C.lip);
  const s = handFor(C, t, bones, rest0, {});
  const D = himOf(s);
  // Sol 10: bones 1-3 lie in the row before "One" (D1); each count 4, 5, 6 = ONE PR.boneDropSvg from his release (6 f before the clack, 8 f drop, touchdown at the clack), then it stays in the row (rank 1)
  const DROP_F = 8, REL = 6 / 30; let drops = "", inAir = 0;
  for (const b of bones) {
    const tR = b.clack - REL, uD = (t - tR) / (DROP_F / 30);
    if (uD < 0 || uD > 1 + 1e-9) continue;
    if (t >= b.clack - 1e-9) inAir++;   // from its clack on the row count has it: leave it out until the drop is at rest
    const from = quiet(() => handFor(C, tR, bones, rest0, {}).bone.at);
    drops += PR.boneDropSvg(b.i, uD, view, { fromScreen: { x: from[0], y: from[1] }, frames: DROP_F });
  }
  const sBone = s.bone?.lifted && !s.bone.touched ? s.bone.svg : "";
  // grandma behind in her hammock (held), the girl kneeling beside her hammock head
  const sit = sitters(C, t, { girlEmpty: true, xs: { gran: -72, girl: 132.5 }, granExpr: { state: "calm", look: 0.2 } });
  const talk = x.talk("L14", t), c3 = clackOf(x, 6), toGran = ease((t - (c3 + 0.12)) / 0.2);
  const lk = lerp(0.8, -0.9, toGran);
  const tremble = 1.6 * Math.sin(t * 41);
  const girlK = kneeler(C, t, talk > 0.03 ? { state: "talk", talk: talk * 0.75, look: lk } : { state: "tearful", look: lk }, { tilt: tremble });
  const fl = C.r(SW.PLAN.FLAME);
  const rim = bodyLight(girl, girlK.pose, girlK.at, { from: [fl.x, fl.y], col: LK.E.candle, a: 0.30, heads: 5 });
  const nRow = nOf(x, t).n - inAir, row = nRow > 0 ? PR.boneRow(nRow, view, { highlight: true }) : "";
  const F = roomFrame(18, t, x, view, C, { D, row, sack: sackSvg(C), people: sit.gran + sit.girl + girlK.svg + rim }, { th });
  const svg = finish(t, { svg: F.svg + sBone + drops, light: F.light });
  faces(x); return svg;
}

// ================================================================================================ shot 19
function draw19(t, x) {
  const th = begin(19), u = t - x.t0, dur = x.t1 - x.t0;
  const up = ease((u - 0.75) / 1.55), view = SW.shotView(19, up), C = ctxOf(view);
  const flame = C.r(SW.ANCHORS.flame), tgt = C.r([150, -440, 84]), k = C.k;
  const dx = tgt.x - flame.x, dy = tgt.y - flame.y, dl = Math.hypot(dx, dy) || 1, from = [flame.x - dx / dl * 0.4 * k, flame.y - dy / dl * 0.4 * k];
  const tSw = x.t0, swO = { at: C.at, dir: 1, from, to: [tgt.x, tgt.y], flameAt: [flame.x, flame.y] }, sw = S.sweep(t - tSw, swO);
  const c7 = clackOf(x, 7), LEAD7 = 0.8, tL = c7 - 20 / 30 - LEAD7; if (process.env.P2B_DBG && t === x.t0) console.error("SWEEP dur", sw.dur, "pass", sw.flame?.tPass, "tL", tL);   // bone 7: layBone starts its 0.6 s lead at tL, eased from the end of the sweep (Wave A: fromPose; lead 0.8 instead of 0.6: slower return, under the px cap as far as the camera pull allows)
  let s;
  if (t >= tL) s = S.layBone(t - (c7 - 20 / 30), 7, layOpts(C, 7, { fromPose: S.sweep(tL - tSw, swO), lead: LEAD7 }));
  else s = sw;   // the sweep runs until the lead of bone 7 begins (tL); layBone eases from the sweep state AT tL
  // cuts S18 -> S19 (50.80) and S19 -> S20 (53.10): his hand keeps the one state "pinch" (layBones' open hand) through the sweep too, so the cut and the sweep -> layBone swap show no change of pose
  if (s.gap?.hand && s.gap.hand.name === "sweep") s = { ...s, gap: { ...s.gap, hand: { ...s.gap.hand, name: "pinch" } } };
  const D = himOf(s);
  const sit = sitters(C, t, { girlEmpty: true, xs: SIT_XS["H-WIDE"], granExpr: { state: "calm", look: 0.2 } });
  const flinch = 8 * (0.5 - 0.5 * Math.cos(2 * Math.PI * clamp((t - 51.50) / (4 / 30))) ) * (t >= 51.5 && t < 51.5 + 4 / 30 ? 1 : 0), after = t >= 51.5 + 4 / 30 ? 8 * (1 - ease((t - 51.64) / 0.6)) : 0;
  const girlK = kneeler(C, t, { state: "fear", look: 0.4 }, { nod: (flinch || after) });
  const row = rowOf(x, t, view);
  const wisp = s.flame?.wisp ?? "";
  const F = roomFrame(19, t, x, view, C, { D, row, sack: sackSvg(C), people: sit.gran + sit.girl + girlK.svg, candleTop: wisp }, { th });
  const svg = finish(t, { svg: F.svg + (s.bone?.svg ?? ""), light: F.light });
  faces(x); return svg;
}

// ================================================================================================ shot 20
function draw20(t, x) {
  // director 11 Dec: rank 1 (bones 1-100, from the props lib) runs west out of frame; the bones he lays here (101, 102) go into a SECOND rank at plan y -380, x = 60 - 4 (n - 101), inside his reach
  const th = begin(20), view = SW.shotView(20);
  const slotOf = (i) => { if (i < 101) return null; const b = PR.rowSlot(i - 1); return { ...b, p3: [60 - 4 * (i - 101), -380, 2] }; };
  const C = ctxOf(view, { slotOf });
  const bones = [101, 102].map((i) => ({ i, clack: clackOf(x, i) }));
  const s = handFor(C, t, bones, C.lip, { lead0: 1.2 });   // lead0 1.2: he is already coming back to the sack at the cut from shot 19 (pinch -> pinch)
  const D = himOf(s);
  const { n, tc } = nOf(x, t), n1 = Math.min(n, 100), tc1 = clackOf(x, n1) ?? tc;
  const second = bones.filter((b) => t >= b.clack - 1e-9).map((b) => { const l = layOpts(C, b.i); return S.laidBone(l.kind, l.to, C.k, { lay: l.lay, bone: boneP }); }).join("");
  const row = PR.boneRow(n1, view, { age: t - tc1, highlight: n < 101 }) + second;
  // his arm's shadow on the row along the moon (BLUE light, th .8): the arm drawn as one flat colour, moved along the floor away from the moon, multiply, hard edge, only over the floor
  const md = SW.moonDir(), hl = Math.hypot(md[0], md[1]), F0 = C.q([40, -392, 0]), F1 = C.q([40 - md[0] / hl * 60, -392 - md[1] / hl * 60, 0]);
  const sil = S.draw({ ...s, st: { ...s.st, sil: "#0a1024", legRim: false } }, s.at, { silent: true }), cid = LK.uid("sh");
  const floorY = C.q([0, -430, 0]).y;
  const shadow = `<clipPath id="${cid}"><rect x="0" y="${f2(floorY)}" width="1080" height="${f2(1920 - floorY)}"/></clipPath><g clip-path="url(#${cid})" style="mix-blend-mode:multiply" opacity="0.55"><g transform="translate(${f2(F1.x - F0.x)} ${f2(F1.y - F0.y)})">${sil.front}</g></g>`;
  const F = roomFrame(20, t, x, view, C, { D, row, sack: sackSvg(C), under: shadow, people: "" }, { th });
  const svg = finish(t, { svg: F.svg + (s.bone?.svg ?? ""), light: F.light });
  faces(x); return svg;
}

export const shots = [{ shot: 16, draw: draw16 }, { shot: 17, draw: draw17 }, { shot: 18, draw: draw18 }, { shot: 19, draw: draw19 }, { shot: 20, draw: draw20 }];
