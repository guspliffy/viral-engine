// Jorogumo board slice p3c = shots 37-39 (the reveal: black eyes over his shoulder, I13 "Clever... clever.", I14 her face up at us + the 8-leg shadow, lamp out).
// SHOT-SPEC-P3.md lines 114-153 + SLICES.md rules + LIB-NOTES.md (embrace yaws overShoulder / 180; boards 1 / lamp 1 / lived 1 in act 3).
// Exports shots = [{ shot, draw(t, x) }]; draw returns the whole frame body, the board adds root, defs, captions.
//   37 V37 close over his shoulder: the girl's cheek on it, facing us, eyes all black from the first frame (a cut, never a fade).
//   38 V38 (key-I13 mirrored): she smiles too long and says L20 "Clever... clever." in the woman's voice; grandma frozen at the cord bead.
//   39 H-HIGH (from the ceiling corner): her face turns up, her small floor shadow opens eight legs round his, the lamp swings and goes out.
// Frame order home: S.back -> S.paper -> floorPool -> floor shadows -> axe -> people (+ bodyLight) -> sandal -> S.mid -> S.front -> S.light -> air -> grade -> vignette -> grain.
// Local helper (lib gap, reported): the talking mouth of the false girl (falseGirl has no o.talk): falseMouth() below.
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KLK from "../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as KH from "../../../../tools/svg2d/lib/legend-kuchi-home.mjs";
import * as JH from "../../../../tools/svg2d/lib/legend-joro-home.mjs";
import * as JP from "../../../../tools/svg2d/lib/legend-joro-props.mjs";
import * as JL from "../../../../tools/svg2d/lib/folklore/cast/jorogumo-legs.mjs";
import { falseGirl, joroSmile } from "../../../../tools/svg2d/lib/folklore/cast/jorogumo.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds, drawStock } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { embrace, drawEmbrace } from "../../../../tools/svg2d/lib/folklore/stock/embrace.mjs";
import { reachTo } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { floorPool, bodyLight, air, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const D2R = Math.PI / 180;
const f1 = (v) => v.toFixed(1);

const girl = preset("girl-palenight", { owner: "girl" });
const dad = preset("man-woodcutter", { owner: "dad" });
const gran = preset("granny-kappogi", { owner: "gran" });
const AD = actor(dad, { dir: 1 }), AG = actor(girl, { dir: 1 }), AN = actor(gran, { dir: -1 });

// ------------------------------------------------------------------ views (spec) and plan spots (SLICES.md END spots)
const V37 = { C: [7410, 4680, 160], yaw: 1.5, pitch: 7.8, F: 1085, cx: 155, cy: 1189 };
const V38 = { C: [7410, 4680, 160], yaw: 1.5, pitch: 7.8, F: 1020, cx: 286, cy: 952 };   // D20: her face hh 192 (was 132); aimed (639, 949) then panned +90 so grandma stays in frame (face lands 729, 949)
const FK = [7520, 4720, 35], GK = [7640, 4640, 35], BEAD = [7600, 4650, 159], BULB_FLOOR = [7600, 4650, 35], AXE = [7480, 4775, 35];
const GRAN_PLAN = 180;
const TC0 = 2.4;   // clip time inside the kneel hold (as p2a)
const SHAPE = { smileT: 0.10 };
const SHADOW = { dir: 135, long: 1.0, leg: 0.8, lean: [-40, 0], opacity: 0.7, colour: "#120a18" };   // D21: both floor shadows fall toward screen lower-left, away from the bulb (x 107)

// yaw in a view of a plan facing (SLICES.md yawIn)
const yawIn = (v, feet, phi) => {
  const c = v.yaw * D2R, f = [Math.cos(phi * D2R), Math.sin(phi * D2R)], r = [-Math.sin(c), Math.cos(c)], tc = [v.C[0] - feet[0], v.C[1] - feet[1]], L = Math.hypot(tc[0], tc[1]);
  return Math.atan2(f[0] * r[0] + f[1] * r[1], (f[0] * tc[0] + f[1] * tc[1]) / L) / D2R;
};

// ------------------------------------------------------------------ helpers
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__FOOTLOG", "__HEADLOG", "__SURFLOG", "__PROPLOG"];
function muted(fn) {   // a throw-away draw: every log switched off so the real draw is the only one logged
  const keep = LOGS.map((g) => globalThis[g]); LOGS.forEach((g) => { if (globalThis[g] !== undefined) globalThis[g] = null; });
  try { return fn(); } finally { LOGS.forEach((g, i) => { globalThis[g] = keep[i]; }); }
}
function probeHead(fn) {   // only the head log is kept
  const keep = LOGS.map((g) => globalThis[g]); LOGS.forEach((g) => { if (globalThis[g] !== undefined) globalThis[g] = null; });
  globalThis.__HEADLOG = [];
  try { fn(); return globalThis.__HEADLOG; } finally { LOGS.forEach((g, i) => { globalThis[g] = keep[i]; }); }
}
const wrapUp = (S, t, faces) => S.light + air({ x: 540, y: 960, r: 1, a: 0, faces }) + KLK.grade() + KLK.vignette() + KLK.grain(Math.round(t * 30));
const begin = () => { resetIds(); KLK.resetIds(); KLK.mood(-0.5); };
const homeO = (extra) => ({ futons: 0, boards: 1, lamp: 1, lived: 1, cord: 1, cordLen: 25, corner: 0.6, cornerLayer: "back", ...extra });   // corner = the same wall patch as 36 (p3b HOME)   // relit: pendant 1, cordLen 25 (KH o.cordLen)

// grandma kneeling at GK (both knees, plan facing 180), LEFT hand on the pull-cord bead (reachTo step false); frozen: no blink
function grandma(cam, view, t, beadPx) {
  const q = cam.project(GK), k = 25.5 * q.s, Y = yawIn(view, GK, GRAN_PLAN), dir = Math.sin(Y * D2R) >= 0 ? 1 : -1;
  const A = dir === AN.dir ? AN : actor(gran, { dir }), K = A.kneel(80);
  let st = { ...K.at(TC0 + 0.3 * Math.sin(t * 0.3)), Y };   // held kneel, a slow breath 0.3
  const origin = [q.x, q.y], tg = (tt) => { const p = beadPx(tt); return [(p[0] - origin[0]) / k, (origin[1] - p[1]) / k]; };
  st = reachTo(A, st, "L", tg, { t, t0: 0, ramp: 0.4, step: false, pose: "hold", touch: { id: "gran" } });   // as p3b: the raised arm beside her own head (own-head exemption)
  const pose = { ...st.pose, expr: "calm" };
  const at = { x: q.x + (st.x ?? 0) * k, y: q.y, k, yaw: st.Y, on: "floor-gran" };
  const hl = probeHead(() => drawStock(gran, pose, at));
  return { pose, at, k, svg: drawStock(gran, pose, at), head: hl.at(-1), person: gran, Y };
}

// the false girl's talking mouth inside the held smile (falseGirl has no o.talk): the lib's smile curve with the lower lip dropping by talk
function falseMouth(fg, pose, at, yaw, talk, smile) {
  const mc = fg.pts(pose, at).mouth, k = at.k, as = Math.abs(Math.sin(yaw * D2R)), skin = girl.colours.skin;
  const mw = 0.08 * (1 - 0.35 * as) * k * lerp(1, 1.33, smile), up = 0.03 * k * smile, lw = Math.max(1.5, 0.022 * k), op = 0.07 * k * talk;
  const A = [mc[0] - mw, mc[1] - 0.005 * k - up], B = [mc[0] + mw, mc[1] - 0.008 * k - up], low = mc[1] + 0.025 * k + 1.3 * up;
  return `<ellipse cx="${f1(mc[0])}" cy="${f1(mc[1] + 0.008 * k + op * 0.4)}" rx="${f1(0.08 * k * 1.33 + 0.03 * k)}" ry="${f1(0.04 * k + op * 0.8)}" fill="${skin}"/>` +
    `<path d="M${f1(A[0])},${f1(A[1])} Q${f1(mc[0])},${f1(low)} ${f1(B[0])},${f1(B[1])} Q${f1(mc[0])},${f1(low + op * 2)} ${f1(A[0])},${f1(A[1])}Z" fill="#3a1420" stroke="#6a2a38" stroke-width="${f1(lw)}" stroke-linejoin="round"/>`;
}

// ------------------------------------------------------------------ the frame (shots 37, 38, 39)
// c = { view, lamp (0..1), swing (cm), smile, faceUp, talk, shadow (39: open 0..1), pool (cm radius), granOn, axe }
function frame(t, x, c) {
  begin();
  const v = c.view, lvl = c.lamp ?? 1;
  const S = JH.joroHome(v, t + (c.tOff ?? 0), homeO({ pendant: lvl, swing: c.swing ?? 0, threat: -0.5 }));
  const cam = S.cam ?? KW.camera(v);
  const bulb0 = cam.project([7600, 4650, 213]), bulb = S.at?.swingBulb ?? bulb0, fl = cam.project(BULB_FLOOR);
  const poolC = { x: fl.x + (bulb.x - bulb0.x), y: fl.y };   // the pool follows the bulb's floor point (screen sideways swing)
  let out = S.back + S.paper;
  out += floorPool({ x: poolC.x, y: poolC.y, rx: (c.pool ?? 85) * fl.s, ry: (c.poolRy ?? 0.35) * (c.pool ?? 85) * fl.s, col: KLK.E.pendant, a: 0.5 * lvl });

  // the embrace: father kneels at FK, the girl on his right shoulder
  const fq = cam.project(FK), kF = 25.5 * fq.s;
  const s = embrace(AD, AG, t, { phase: "clutch", yaw: c.yaw, head: 1 });
  const kk = 0.94 * kF;
  const atF = { x: fq.x + s.F.x * kF, y: fq.y, k: kF, yaw: s.F.yaw, on: "floor" };
  const atK = { x: fq.x + s.K.x * kk, y: fq.y, k: kk, yaw: s.K.yaw, on: "floor" };
  const fg = falseGirl(girl, { eyes: 1, smile: c.smile, faceUp: c.faceUp ?? 0 });
  const talking = (c.talk ?? 0) > 0.03;
  s.K.pose = fg.pose(s.K.pose);

  // floor shadows (39): his plain one first, then hers with the eight legs
  if (c.shadow != null) {
    const lamp = [poolC.x, poolC.y];
    const bodyF = muted(() => drawLayered(dad, s.F.pose, atF)), bodyK = muted(() => drawLayered(girl, s.K.pose, atK));
    out += JL.joroShadow(bodyF, "tatami", { k: kF, anchor: [atF.x, atF.y], at: [atF.x, atF.y], crown: [atF.x, atF.y - 5.6 * kF], hh: 1.6, lamp, t, open: 0, ...SHADOW });
    const hd = probeHead(() => drawLayered(girl, s.K.pose, atK)).at(-1);
    const crown = hd ? [hd.head[0], hd.head[1] - 0.5 * kk] : [atK.x, atK.y - 5 * kk];
    out += JL.joroShadow(bodyK, "tatami", { k: kk, anchor: [atK.x, atK.y], at: [atK.x, atK.y], crown, hh: 1.2, lamp, t, open: c.shadow, flex: true, project: "tatami", ...SHADOW });
  }
  // the axe lying on the tatami
  const aq = cam.project(AXE);
  out += JP.prop("axe", aq.x, aq.y, aq.s, { state: "lying", dir: 1, yaw: 0 }, t);

  // people
  const gp = c.granOn === false ? null : grandma(cam, v, t, () => { const b = c.swing ? bulb : bulb0, bq = cam.project(BEAD); return [bq.x + (b.x - bulb0.x), bq.y]; });
  if (gp) { out += gp.svg; if (gp.head && gp.head.view !== "back") x.face(gp.head.head[0], gp.head.head[1], 0.5 * (gp.head.k ?? gp.k) * 1.2); out += bodyLight(gan(gp), gp.pose, gp.at, { from: [bulb.x, bulb.y], col: KLK.E.pendant, a: 0.25 * lvl }); }
  function gan(p) { return p.person; }
  out += drawEmbrace(dad, girl, s, { x: fq.x, y: fq.y, k: kF });
  const hdK = probeHead(() => drawLayered(girl, s.K.pose, atK)).find((h) => h.owner === "girl");
  // the black eyes + the smile (+ the talking mouth)
  if (talking) out += fgEyesOnly(s, atK, c) + falseMouth(fg, s.K.pose, atK, s.K.yaw, c.talk, c.smile);
  else out += fg.draw(s.K.pose, atK);
  if (hdK) x.face(hdK.head[0], hdK.head[1], 0.5 * (hdK.k ?? kk) * 1.2);
  out += bodyLight(dad, s.F.pose, atF, { from: [bulb.x, bulb.y], col: KLK.E.pendant, a: 0.25 * lvl });
  out += bodyLight(girl, s.K.pose, atK, { from: [bulb.x, bulb.y], col: KLK.E.pendant, a: 0.25 * lvl });

  // the wet red sandal on her near foot, from her foot's own points every frame
  const side = c.footSide ?? "R", foot = JP.footPoints(girl, s.K.pose, atK, side);
  out += JP.prop("sandal", foot.ball[0], foot.ball[1], kk / 25.5, { state: "onFoot", foot, wet: 1, dir: 1 }, t);

  out += S.mid + S.front;
  return out + wrapUp(S, t, faceBoxes());
}
// the lib's eyes with the smile off (so the talking mouth can be laid by falseMouth)
function fgEyesOnly(s, atK, c) {
  const f2 = falseGirl(girl, { eyes: 1, smile: 0, faceUp: c.faceUp ?? 0 });
  return f2.draw(s.K.pose, atK);
}

// ------------------------------------------------------------------ shot 37
function draw37(t, x) {
  return frame(t, x, { view: V37, yaw: "overShoulder", smile: 0, pool: 85 });
}

// ------------------------------------------------------------------ shot 38
function draw38(t, x) {
  const u = t - x.t0, smile = joroSmile(Math.max(0, u - SHAPE.smileT)), talk = x.talk("L20", t);
  return frame(t, x, { view: V38, yaw: "overShoulder", smile, talk, pool: 85 });
}

// ------------------------------------------------------------------ shot 39 (H-HIGH)
function draw39(t, x) {
  const u = t - x.t0, HIGH = JH.VIEWS["H-HIGH"];
  const view = { ...HIGH, F: HIGH.F * 0.80 * lerp(1.0, 1.04, clamp(u / 2.8)), cx: HIGH.cx + 40, cy: HIGH.cy + 340 };   // Sol 30: panned down + back so the whole shade shows
  const swing = 12 * ease((u - 1.8) / 0.4), lamp = KH.pendantFade(t, 92.45);
  const faceUp = ease((u - 0.30) * 30 / 10), open = ease((u - 1.0) * 30 / 20);
  return frame(t, x, { view, yaw: 180, smile: 1, faceUp, shadow: open, swing, tOff: -0.65, lamp, pool: 85, poolRy: 0.6 });
}

export const shots = [{ shot: 37, draw: draw37 }, { shot: 38, draw: draw38 }, { shot: 39, draw: draw39 }];
