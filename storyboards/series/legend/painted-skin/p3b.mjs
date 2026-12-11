// Painted Skin, board slice p3b = shots 36-39 (SHOT-SPEC-P3.md lines 88-156, SHOT-SPEC-P1.md rules, SLICES.md; 11 Dec 2026). Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, PK.defs(), captions.
// 36 the madman (head target, seated, held) hawks, spits into his palm, holds it out to the lens; 37 Chen close: fear -> shut -> swallow (the madman behind her, his hand at her mouth);
// 38 the madman walks away into the temple door (depth walk, in place + plan point travel), Chen walks lateral; 39 S3 bedroom: Chen wipes Wang's chest with the silk, chokes.
// Frame order: set back -> people far to near (each with bodyLight) -> set mid -> held props -> set front -> light (faceBoxes()) -> PK.grade / vignette / grain.
// LOCAL HELPERS / DEPARTURES (the report lists them):
//  - PL has no separate "temple dark inside" layer (the inside is drawn in `back` with the wall): shot 38 draws the madman after PL's back and puts a doorway-shaped dark polygon (M.templeIn, the lib's own
//    colour, same door opening) over him, rising from his feet as he passes the sill (coverDark below). No opacity fade of the figure.
//  - the madman's depth walk: the clip's own root z advance (pose.root[2], hh) moves the plan point (25.5 cm / hh), so the planted feet never slide; the cycle rate is warped (tcAt) to hit [0,140] -> [0,40] -> [0,-40] at the spec times.
import * as PK from "../../../../tools/svg2d/lib/legend-pskin-look.mjs";
import * as PW from "../../../../tools/svg2d/lib/legend-pskin-world.mjs";
import * as PL from "../../../../tools/svg2d/lib/legend-pskin-lane.mjs";
import * as PB from "../../../../tools/svg2d/lib/legend-pskin-bedroom.mjs";
import * as PP from "../../../../tools/svg2d/lib/legend-pskin-props.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered, headInBed } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo, holdProp, carry } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { floorPool, bodyLight, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => ease((t - a) / (b - a));
const HH = 25.5;

const mad = preset("beggar-rags", { owner: "madman" });
const chen = preset("wife-pine", { owner: "chen" });
const wang = preset("scholar-blue", { owner: "wang" });
// headInBed (layers.mjs) hands the face hook no ctx.sp, which the scholar head needs (man.mjs scholarFace): a local wrapper of Wang's def adds it (lib gap, one line in the report)
const wangBed = { ...wang, def: { ...wang.def, face: (F, c, fb, ctx) => wang.def.face(F, c, fb, { ...ctx, sp: wang.def.faceSpec(ctx.id) }) } };
const Am = actor(mad, { dir: -1 }), Ac = actor(chen, { dir: -1 }), Ac3 = actor(chen, { dir: 1 });
const SEATED = Am.strike({ seated: true }), KNEEL_C = Ac.kneel(60), KNEEL_C3 = Ac3.kneel(60);

let LT = null;
const light = (x) => (LT ??= PW.light(x.T, { fall: 0.5, blackIn: 0.4, blow: 3.80 }));
const mood = (n) => { PK.resetIds(); resetIds(); PK.mood(PK.SHOT_TH[n], PK.shotDawn(n)); return PK.SHOT_TH[n]; };
const finish = (set, t) => set + PK.grade() + PK.vignette() + PK.grain(Math.round(t * 30));

// ---- probe: draw once with private logs and return the last head (centre px) and what the figure drew
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"];
function probeHead(person, pose, at) {
  const keep = LOGS.map((n) => globalThis[n]);
  LOGS.forEach((n) => { globalThis[n] = []; });
  try { drawLayered(person, pose, at); return globalThis.__HEADLOG.at(-1).head.slice(); } finally { LOGS.forEach((n, i) => { globalThis[n] = keep[i]; }); }
}
// head-target placement for a held pose: at.y = hy + P.head k, then shift by the head the figure really draws (seated / kneeling heads sit lower)
const placed = (person, state, hx, hy, k, yaw) => {
  const at0 = { x: hx, y: hy + person.fig.P.head * k, k, yaw, on: "floor" }, h = probeHead(person, state.pose, at0);
  return { x: hx + (hx - h[0]), y: at0.y + (hy - h[1]), k, yaw, on: "floor", head0: [hx, hy] };
};
// the stick, upright in his R hand (p3a 34 spec: turn false, rot0 0); only the real draw calls it (heldProp logs)
const holdR = (pose) => ({ ...pose, hands: { ...(pose.hands ?? {}), R: { ...(pose.hands?.R ?? {}), pose: "hold" } } });   // the R hand grips the stick (hand shape "hold", as in the 38 carry: no CUT_POSE)
const stickR = (pose, at) => holdProp(mad, pose, at, "R", { ...PP.holdSpec("stick", at.k / HH, {}), turn: false, rot0: 30 }).svg;
const toHH = (at, X, Y, z = 0) => [(X - at.x) / at.k, (at.y - Y) / at.k, z];

// ================================================================================================ shot 36
// the madman, head target (540, 1150) k 430, seated pose M.at(1.9) held, yaw -15; palm out to the lens
const PALM_DY = 0.3;
let AT36 = null;
function draw36(t, x) {
  const th = mood(36), u = t - x.t0, dur = x.t1 - x.t0;
  const v = PW.view("s2-madman-close", { F: lerp(2400, 2480, ease(u / dur)) });
  const k = 430, base0 = SEATED.at(1.9);
  const st0 = { ...base0, Y: -15 };
  AT36 ??= placed(mad, st0, 540, 1150, k, -15);
  const at = { ...AT36 };
  // head nod: hawk -10 then +12 (79.05-79.55), back to 0 by 79.95
  const nod = t < 79.05 ? 0 : t < 79.30 ? lerp(0, -10, seg(t, 79.05, 79.30)) : t < 79.55 ? lerp(-10, 12, seg(t, 79.30, 79.55)) : t < 79.60 ? 12 : lerp(12, 0, seg(t, 79.60, 79.95));
  const hawk = t >= 79.05 && t < 79.55, spit = t >= 79.55 && t < 79.65;
  const tk = x.talk("L18", t);
  const expr = hawk ? { state: "talk", talk: 0.6 } : spit ? { state: "talk", talk: 0.5 } : tk > 0.03 ? { state: "talk", talk: tk } : t >= 80.85 ? "stern" : "calm";
  const base = { ...st0, pose: { ...st0.pose, head: { ...(st0.pose.head ?? {}), nod }, expr } };
  // mouth point (px) from the held head (0.28 hh under the head centre), hand targets in hh from `at`
  const mouth = [at.head0[0], at.head0[1] + 0.28 * k + PALM_DY * k];   // PALM_DY 0 = the spec (grip 0.25 hh in front of the mouth: the fingers then reach the eyes); 0.3 puts the palm under the mouth
  const P1 = toHH(at, mouth[0] + 0.00 * k, mouth[1] + 0.00 * k, 0.25);               // 0.25 hh in front of the mouth
  const P2 = [P1[0], P1[1] - 0.2, 0.25];                                           // lowered 0.2 hh
  const P3 = [P1[0], P1[1] + PALM_DY - 1.1, 0.8];                                            // chest height, 0.8 hh toward the lens
  const target = (tt) => { const a = seg(tt, 79.60, 79.95), b = seg(tt, 79.95, 80.45); return [lerp(lerp(P1[0], P2[0], a), P3[0], b), lerp(lerp(P1[1], P2[1], a), P3[1], b), lerp(lerp(P1[2], P2[2], a), P3[2], b)]; };
  const stH = reachTo(Am, base, "L", target, { t, t0: 79.0, ramp: 0.5, pose: "open", step: false, touch: { id: "madman" } });
  const pm = holdR(stH.pose), man = drawLayered(mad, pm, at) + stickR(pm, at);   // the stick stays in his R hand (35 -> 36 -> 37 -> 38), the L hand spits / reaches
  const lit = bodyLight(mad, pm, at, { from: [900, 100], col: PK.E.moon, a: 0.2, mode: "multiply" });
  logSurface({ id: "floor", a: [0, at.y], b: [1080, at.y] });
  x.face(at.head0[0], at.head0[1], 0.5 * k);
  const P = PL.laneParts(v, t, { dawn: PK.shotDawn(36), threat: th });
  const set = P.back + man + lit + P.mid + P.front + P.light(faceBoxes());
  return finish(set, t);
}

// ================================================================================================ shot 37
let AT37 = null;
function draw37(t, x) {
  const th = mood(37), u = t - x.t0, dur = x.t1 - x.t0;
  const v = PW.view("s2-chen-close", { F: lerp(2600, 2680, ease(u / dur)) }), cam = PW.camera(v);
  // Chen: held kneel (A.kneel(60) tc 2.1 + u), front, head target = the anchor
  const a = PW.anchor(v, "s2ChenKneelHead"), k = 472;
  const ks = { ...play(2.1 + u, KNEEL_C), Y: 0 };
  const at0 = placed(chen, { ...play(2.1, KNEEL_C), Y: 0 }, a.x, a.y, k, 0);
  const at = { x: at0.x, y: at0.y, k, yaw: 0, on: "floor" };
  // readable swallow (Sol 13, 11 Dec): chin lifts -4 (82.40-82.55), drops +5 (82.55-82.70, gulp 82.65), back by 82.95; THEN the eyes close (half lid 82.70-82.85) and "shut" + tears from 82.85 (no snap)
  const nod = t < 82.55 ? lerp(0, -4, seg(t, 82.40, 82.55)) : t < 82.70 ? lerp(-4, 5, seg(t, 82.55, 82.70)) : lerp(5, 0, seg(t, 82.70, 82.95));
  const lid = seg(t, 82.68, 82.85);
  const expr = t < 82.85 ? { state: "fear", look: 0, blink: lid } : { state: "shut" };
  const pose = { ...ks.pose, head: { ...(ks.pose.head ?? {}), nod }, expr };
  // the madman at his seat [230, 345] in this view, behind her, his near hand 0.3 hh below / 0.4 hh in front of her mouth
  const q = cam.project([230, 345, 0]), mk = HH * q.s, mst0 = { ...SEATED.at(1.9), Y: -15 };
  const MX = 780, mat = { x: MX, y: q.y, k: mk, yaw: -15, on: "floor" };   // beside her on screen right (world seat x 752 -> 780: head in frame, his L forearm lies in front of his own body to her chin; he is drawn behind her, the idle arm hides behind her)
  const HX = 130, HY = 0.55, tgt = toHH(mat, a.x + HX, a.y + HY * k, 0.2);   // just below her chin, right of the jaw: nothing crosses her head
  const mst = reachTo(Am, { ...mst0, pose: { ...mst0.pose, expr: "calm" } }, "L", () => tgt, { t, t0: -0.25, ramp: 0.25, pose: "open", step: false });
  let man = "", manLit = "";
  const pm = holdR(mst.pose); man = drawLayered(mad, pm, mat) + stickR(pm, mat); manLit = bodyLight(mad, pm, mat, { from: [900, 100], col: PK.E.moon, a: 0.2, mode: "multiply" });
  const wom = drawLayered(chen, pose, at) + holdProp(chen, pose, at, "R", { ...PP.holdSpec("silk", k / HH, { drape: 0.3 }), turn: false, rot0: 0 }).svg;   // the silk of S39 is already in her R hand (38 -> 39 CUT_NEW)
  const lit = bodyLight(chen, pose, at, { from: [150, 0], col: PK.E.moon, a: 0.3 });
  logSurface({ id: "floor", a: [0, at.y], b: [1080, at.y] });
  if (t < 81.12) { x.face(a.x, a.y, 0.5 * k); x.face(mat.x, mat.y - mad.fig.P.head * mk * 0.7, 0.5 * mk); }
  const P = PL.laneParts(v, t, { dawn: PK.shotDawn(37), threat: th });
  const set = P.back + man + manLit + wom + lit + P.mid + P.front + P.light(faceBoxes());
  return finish(set, t);
}

// ================================================================================================ shot 38
// the madman's depth walk: out leg of the stock walk clip played at yaw 180; the plan point travels by the clip's own root z (hh) so planted feet do not slide
const WALK = Am.walk(10), WCARRY = carry(Am, [WALK], "R", PP.holdSpec("stick", 1, {}));
const TC0 = 0.7 + 0.6, ROOTZ = (tc) => play(0.7 + tc, WALK).pose.root[2];
const SEG1 = [83.30, 84.60, 140, 40], SEG2 = [84.60, 85.10, 40, -40];
let TCT = null;     // [t, tc, y] every 1/120 s over 83.30..85.45
function tcTable() {
  if (TCT) return TCT;
  const vz = (ROOTZ(2.0) - ROOTZ(1.0)) / 1.0;                  // hh per clip second
  const a1 = ((SEG1[2] - SEG1[3]) / HH / vz) / (SEG1[1] - SEG1[0]);
  const build = (a2) => {
    const tab = []; let tc = TC0, tm = 83.30; const dt = 1 / 120;
    while (tm <= 85.45 + 1e-9) { tab.push([tm, tc]); const r = lerp(a1, a2, seg(tm, 84.45, 84.75)); tc += r * dt; tm += dt; }
    return tab;
  };
  const yAt = (tab, i) => SEG1[2] - (ROOTZ(tab[i][1]) - ROOTZ(TC0)) * HH;
  let lo = a1, hi = a1 * 6;
  for (let it = 0; it < 40; it++) { const mid = (lo + hi) / 2, tab = build(mid), i = Math.round((85.10 - 83.30) * 120); if (yAt(tab, i) > SEG2[3]) lo = mid; else hi = mid; }
  const tab = build((lo + hi) / 2);
  TCT = tab.map((r, i) => [r[0], r[1], yAt(tab, i)]);
  return TCT;
}
const walkAt = (t) => { const T = tcTable(), f = clamp((t - 83.30) * 120, 0, T.length - 1.001), i = Math.floor(f), w = f - i; return { tc: lerp(T[i][1], T[i + 1][1], w), y: lerp(T[i][2], T[i + 1][2], w) }; };

// Chen FOLLOWS him (F-fix S32, 11 Dec): the same depth walk (yaw 180) on the lane x +50 cm, from [50, 205] at the cut to the top step [50, 22] by 85.05 (the cadence is warped by one factor so the root z advance
// matches, planted feet by construction), she halts there at the doorway (feet where the last step left them) while the dark has closed over him at 85.10: she is at the door when it is empty. The silk of S39 is in her R hand (carry).
const CWD = Ac.walk(10), CROOTZ = (tc) => (play(0.7 + tc, CWD).pose.root?.[2] ?? 0), CC = carry(Ac, [CWD], "R", PP.holdSpec("silk", 1, { drape: 0.3 }));
const CX = 50, CY0 = 205, CY1 = 22, CT0 = 83.30, CT1 = 85.05, CTC0 = 0.6, CSLOW = 84.75;
let CTT = null;     // [t, tc] every 1/120 s: constant cadence a, easing to a stop 84.75 -> 85.05
function chenTable() {
  if (CTT) return CTT;
  const build = (a) => { const tab = []; let tc = CTC0; for (let tm = CT0; tm <= 85.45 + 1e-9; tm += 1 / 120) { tab.push([tm, tc]); tc += a * (1 - seg(tm, CSLOW, CT1)) / 120; } return tab; };
  const yEnd = (tab) => CY0 - (CROOTZ(tab.at(-1)[1]) - CROOTZ(CTC0)) * HH;
  let lo = 0.05, hi = 6; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (yEnd(build(m)) > CY1) lo = m; else hi = m; }
  CTT = build((lo + hi) / 2).map(([tm, tc]) => [tm, tc, CY0 - (CROOTZ(tc) - CROOTZ(CTC0)) * HH]);
  return CTT;
}
const chenAt = (t) => { const T = chenTable(), f = clamp((t - CT0) * 120, 0, T.length - 1.001), i = Math.floor(f), w = f - i; return { tc: lerp(T[i][1], T[i + 1][1], w), y: lerp(T[i][2], T[i + 1][2], w) }; };

function draw38(t, x) {
  const th = mood(38), u = t - x.t0, dur = x.t1 - x.t0;
  const v = PW.view("s2-temple", { F: lerp(1300, 1360, ease(u / dur)) }), cam = PW.camera(v);
  const w = walkAt(t), STEP = PW.PLAN.S2.TEMPLE.steps, hf = STEP * clamp((75 - w.y) / 75), q = cam.project([0, w.y, hf]), mk = HH * q.s;   // the 3 temple steps (y 0..75, 40 cm) as a ramp under his feet
  const ms = WCARRY.play(0.7 + w.tc), mat = { x: q.x, y: q.y, k: mk, yaw: 180, on: "floorM" };
  const mpose = { ...ms.pose, expr: "calm" };
  logSurface({ id: "floorM", a: [0, q.y], b: [1080, q.y] });
  let man = "";
  if (cam.depth([0, w.y, 0]) > 60) {
    const hs = WCARRY.hold(mad, { ...ms, pose: mpose, yaw: 180, Y: 180, x: 0 }, mat, { ...PP.holdSpec("stick", mk / HH, {}), turn: false, rot0: 0 });
    man = drawLayered(mad, mpose, mat) + (hs && hs.svg ? hs.svg : "") + bodyLight(mad, mpose, mat, { from: [900, 100], col: PK.E.moon, a: 0.2, mode: "multiply" });
  }
  // Chen: depth walk behind him, halting at the top step; her head turns to look into the dark from 85.10
  const cw = chenAt(t), chf = STEP * clamp((75 - cw.y) / 75), cq = cam.project([CX, cw.y, chf]), ck = HH * cq.s;
  const cs = CC.play(0.7 + cw.tc), cat = { x: cq.x, y: cq.y, k: ck, yaw: 180, on: "floorC" };
  const cpose = { ...cs.pose, head: { ...(cs.pose.head ?? {}), yaw: -40 * seg(t, 85.10, 85.40) }, expr: "fear" };
  logSurface({ id: "floorC", a: [0, cq.y], b: [1080, cq.y] });
  const chn = drawLayered(chen, cpose, cat) + CC.hold(chen, { ...cs, pose: cpose, yaw: 180, Y: 180, x: 0 }, cat, { ...PP.holdSpec("silk", ck / HH, { drape: 0.3 }), turn: false, rot0: 0 }).svg + bodyLight(chen, cpose, cat, { from: [900, 100], col: PK.E.moon, a: 0.25, mode: "multiply" });
  x.face(cat.x, cat.y - chen.fig.P.head * ck, 0.5 * ck);
  const P = PL.laneParts(v, t, { dawn: PK.shotDawn(38), threat: th, frontZ: 400 });
  const set = P.back + man + coverDark(cam, w.y) + chn + P.mid + P.front + P.light(faceBoxes());
  return finish(set, t);
}
// the temple door opening (x +-dw - 8, h sill .. T.h + sill) as a dark polygon over the madman, drawn after him: the dark layer closes over him as he passes y 0 (full at y -30); he is never faded
function coverDark(cam, y) {
  if (y >= 0) return "";
  const T = PW.PLAN.S2.TEMPLE, dw = T.w / 2 - 8, sill = T.steps, c = clamp(-y / 30);
  const P = cam.poly([[-dw, 0, sill], [dw, 0, sill], [dw, 0, T.h + sill], [-dw, 0, T.h + sill]]);
  return `<path d="M${P.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L")} Z" fill="${PK.M.templeIn}" opacity="${c.toFixed(3)}"/>`;
}

// ================================================================================================ shot 39
function draw39(t, x) {
  const th = mood(39), u = t - x.t0, dur = x.t1 - x.t0, L = light(x);
  const v = PW.view("s3-bed-med", { cx: 565, F: lerp(1400, 1456, ease(u / dur)) }), cam = PW.camera(v);
  const lamp = PW.lampLevel(L.level("lamp", t), t);
  // Wang: head in bed at s3WangFace, eyes open, no blink, no rise
  const wf = PW.anchor(v, "s3WangFace"), wk = HH * wf.s;
  const wsvg = headInBed(0, { person: wangBed, x: wf.x, y: wf.y, k: wk, dir: -1, door: 1, turn: 0, rise: 99, expr: { state: "calm", blink: 0, look: 0 } });
  // Chen: kneel at [-400, 115], held (A.kneel(60) tc 2.1 + u), yaw +60
  const q = cam.project([-400, 115, 0]), k = HH * q.s;
  const ks = play(2.1 + u, KNEEL_C3), cw = cam.project([-390, 40, 62]);
  const chest = [cw.x, cw.y];
  const retch = seg(t, 87.05, 87.35);
  const at = { x: q.x, y: q.y, k, yaw: 60, on: "floor" };
  const base = { ...ks, Y: 60, pose: { ...ks.pose, pitch: 20 * retch, expr: t >= 87.05 ? "scream" : "calm" } };
  const wipe = (tt) => { const dxh = t < 86.85 ? 0.15 * Math.sin(2 * Math.PI * (tt - 85.45)) : 0; return toHH(at, chest[0] + dxh * k, chest[1], 0); };
  const cs = reachTo(Ac3, base, "R", wipe, { t, t0: 85.43, ramp: 0.45, pose: "hold", step: false });
  const sil = PP.holdSpec("silk", k / HH, { drape: 0.3 });
  const hs = holdProp(chen, cs.pose, { ...at, x: at.x + cs.x * k }, "R", sil);
  const cat = { ...at, x: at.x + cs.x * k, yaw: cs.Y };
  const wom = drawLayered(chen, cs.pose, cat) + hs.svg;
  const S = PB.bedroom(v, t, { lamp, th, dawn: 0, faces: faceBoxes() });
  const lp = S.at.s3Lamp ?? { x: 540, y: 600 };
  const pool = floorPool({ x: q.x, y: q.y, rx: 1.4 * k, col: PK.E.lampPool, k: lamp });
  const lit = bodyLight(chen, cs.pose, cat, { from: [lp.x, lp.y], col: PK.E.lamp, a: 0.3 });
  logSurface({ id: "floor", a: [0, q.y], b: [1080, q.y] });
  x.face(cat.x, cat.y - chen.fig.P.head * k * 0.6, 0.5 * k);
  const set = S.back + pool + wsvg + S.mid + wom + lit + S.front + S.light;
  return finish(set, t);
}

export const shots = [{ shot: 36, draw: draw36 }, { shot: 37, draw: draw37 }, { shot: 38, draw: draw38 }, { shot: 39, draw: draw39 }];
