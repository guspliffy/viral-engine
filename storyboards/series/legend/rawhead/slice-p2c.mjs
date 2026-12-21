// Rawhead slice P2c: shot 15 (15a 47.95-49.95 stoolInsert, 15b 49.95-52.46 roomNW) and shot 16 (52.46-54.29 bedToDoor). SHOT-SPEC-P2 lines 140-201.
// 15a: Granny's R hand + forearm from frame right set the lit stub (saucer grip) on the stool, open, withdraw. 15b: Granny climbs the flight
// (N1 stairs elder up, rail R, brass candle in the L hand via armTo PRESET.forward), one eye dot in the crack follows her and drops back.
// 16: Tom's POV, no people: door + crack widen 0.35 -> 0.55 at even speed (nail tips on the free edge from 52.6), breathing swell, fog breath, flame pool leans in.
// Mouths: nobody speaks on screen in these shots (L14, L15 are the narrator); Granny's mouth stays closed (talk 0).
import * as RS from "../../../../tools/svg2d/lib/legend-rawhead-sets.mjs";
import * as RF from "../../../../tools/svg2d/lib/legend-rawhead-furniture.mjs";
import * as RG from "../../../../tools/svg2d/lib/legend-rawhead-furniture2.mjs";
import { LK, threatOf, LT, pools } from "../../../../tools/svg2d/lib/legend-rawhead-look.mjs";
import { candleStub, candleBrass, LAST } from "../../../../tools/svg2d/lib/legend-rawhead-props.mjs";
import { granny, drawPerson } from "../../../../tools/svg2d/lib/legend-rawhead-people.mjs";
import { stairs, armTo, logStairFeet, PRESET } from "../../../../tools/svg2d/lib/legend-rawhead-actions.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { solve, project } from "../../../../tools/svg2d/lib/kit/skeleton.mjs";
import { attachedArm } from "../../../../tools/svg2d/lib/limbs.mjs";
import { gripTarget, heldProp } from "../../../../tools/svg2d/lib/contacts.mjs";

const W = 1080, H = 1920;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const D2R = Math.PI / 180;
const T_15A = 47.95, T_15B = 49.95, T_16 = 52.46, T_END = 54.29;   // board seconds (timing.json / spec)
const STOOL = RF.STOOL, HH = 25.5;

function setUp(t, shot) { RS.resetIds(); RF.resetIds(); RG.resetIds(); stockReset(); LK.mood(threatOf(shot, t)); }
function furniture(c, t) { return RF.rug(c, {}) + RF.hearth(c, t, { fire: LT.level("fire", t) }) + RF.stool(c, {}) + RF.beamHerbs(c, t, {}); }
const ptPool = (pt, plan, t, light, o = {}) => pools(LK, { project: () => pt, depth: () => 100 }, t, [{ light, plan, ...o }]);   // a pool at a known screen point

// ------------------------------------------------------------------------------------------------ shot 15a: the insert (hand + stub)
const GRAN = granny("granny");
const SKIN = "#dcb494", SLEEVE = "#34405c";
function draw15a(t, X) {
  setUp(t, "15a");
  const u = cl((t - T_15A) / (T_15B - T_15A)), c = RS.cam("stoolInsert", u, { push: [1800, 1880] });
  const yaw = c.v.yaw * D2R, R = [-Math.sin(yaw), Math.cos(yaw)];   // plan direction of screen right
  // candle base path: in from frame right 47.95-48.85 while lowering 48.0-48.85 (<= 60 cm/s); set down at 48.85
  const dx = 10 * (1 - ease((t - T_15A) / 0.9)), lift = 6 * (1 - ease((t - 48.0) / 0.85));
  const Pc = [STOOL.x + R[0] * dx, STOOL.y + R[1] * dx, STOOL.h + lift];
  const r = RS.room(LK, c, t, { crack: 0.35, lip: 0.5 });
  const sf = RG.furnSurfaces(c);
  let s = LK.defs() + r.back + furniture(c, t) + RG.bed(c, { layer: "back" });
  const Pb = c.project(Pc), k = Pb.s, held = t < 48.9;
  // the stub: lit already on entry; flame leans back while carried, settles (damped) after 48.85
  const sd = t - 48.85, lean = t < 48.85 ? 9 * dx / 10 : -12 * Math.exp(-sd * 4.5) * Math.cos(sd * 11);
  const G = [Pb.x + 3.0 * k, Pb.y - 1.0 * k];
  const stubSt = { id: "s15a", k, t, state: "lean", leanDeg: lean, lit: 1 };
  s += t < 48.85 ? candleStub({ ...stubSt, hand: { grip: G, ang: 0 }, by: "gran.R", turn: false }) : candleStub({ ...stubSt, on: sf.stool, x: Pb.x });
  const flame = LAST.stub?.flame ?? [Pb.x, Pb.y - 8 * k];
  s += ptPool({ x: flame[0], y: flame[1], s: k }, [STOOL.x, STOOL.y, STOOL.h + 8], t, "candleTom", { r: 16, core: 1.2, k: 1 });
  s += pools(LK, c, t, [{ light: "fire", plan: RF.FIRE_AT, r: 110, k: 0.8 }, { light: "candleGran", plan: [STOOL.x + R[0] * 40, STOOL.y + R[1] * 40, 45], r: 26, k: 0.7 }]);
  s += RG.bedCover(c, {});
  // Granny's R hand + forearm: hold pose on the saucer until 48.9, fingers open 48.9-49.05, withdraws to frame right 49.1-49.5
  const ROOT_R = { edge: "right", at: (G[1] + 70) / H };   // the arm runs in level from frame right: the fingers curl over the saucer rim, flame clear
  const sc = 7 * k / 190, away = ease((t - 49.1) / 0.4);
  const gt = gripTarget({ grip: G, pose: "hold", scale: sc, root: ROOT_R });
  const G0 = [Pb.x + 3.0 * k, Pb.y - 1.0 * k];
  const gt0 = gripTarget({ grip: t < 48.85 ? G : G0, pose: "hold", scale: sc, root: ROOT_R });
  const wrist = { x: gt0.x + away * 520, y: gt0.y + away * 90 };
  if (away < 1) s += attachedArm({ root: ROOT_R, hand: held ? { x: gt.x, y: gt.y } : wrist, scale: sc, sleeve: SLEEVE, skin: SKIN, pose: held ? "hold" : "open", bar: { d: 1.0 * k, fill: "#8a8478" }, owner: "granny.R", holds: "stub", headH: HH * k });
  return s + LK.grade() + LK.vignette() + LK.grain(15);
}

// ------------------------------------------------------------------------------------------------ shot 15b: Granny climbs (roomNW)
const AG = actor(GRAN, { dir: 1 });
const ST = stairs(AG, { dir: "up", from: 0, steps: 9, tempo: "elder", frames: 30, rail: "R" });
const CL = armTo(AG, ST, "L", PRESET.forward, { pose: "hold", holds: "brass", ramp: 0 });
const CRACK = [299, 78, 62];
const screenYaw = (c, worldYaw) => 180 - (worldYaw - c.v.yaw);

function eyeDot(c, t) {
  const lv = LT.level("eyes", t), a = cl(lv / 0.4); if (a <= 0.02) return "";
  const rise = 30 * ease((t - 50.5) / 1.2) * (1 - ease((t - 51.9) / 0.4)), P = c.project([CRACK[0] - 0.4, CRACK[1], CRACK[2] + rise]);
  return `<circle cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="12" fill="#FF7A30" opacity="${(0.32 * a).toFixed(2)}"/><circle cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="6.5" fill="#FFB25A" opacity="${(0.7 * a).toFixed(2)}"/><circle cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="5" fill="#FFF0C0" opacity="${a.toFixed(2)}"/>`;
}

function draw15b(t, X) {
  setUp(t, "15b");
  const u = cl((t - T_15B) / (T_16 - T_15B)), c = RS.cam("roomNW", u, { push: [1250, 1330], drift: [0, 0, 15], cx: 40, cy: 1790 });   // fix1: Granny climbs mid-frame (face y 700-1300), not tiny top right
  const cand = Math.max(LT.level("candleGran", t), LT.level("candleTom", t)), fire = LT.level("fire", t);
  const r = RS.room(LK, c, t, { crack: 0.35, lip: Math.min(1, cand * 0.7 + fire * 0.5) });
  RS.surfaces(c);
  let s = LK.defs() + r.back + furniture(c, t);
  // Granny: clip time where her lead foot lifts off tread 6 at 49.95 (1 s per step)
  const ct = t - T_15B + 0.4 + 6.0, A = CL.at(ct), pose = A.pose, Y = screenYaw(c, 0);
  pose.head = { ...(pose.head ?? {}), yaw: 0, nod: -5, tilt: 0 };
  pose.expr = { state: "talk", talk: 0, look: 0.3 };
  const J = solve(pose, GRAN.fig.P).J, bz = ST.info.bz0, pel = J.pelvis;
  const world = [106 + (pel[2] - bz) * HH, 40, pel[1] * HH];
  const S = c.project(world), k = S.s * HH, P0 = project(pel, { x: 0, y: 0, k }, Y);
  const at = { x: S.x - P0[0], y: S.y - P0[1], k, yaw: Y };
  const had = Array.isArray(globalThis.__HANDLOG); if (!had) globalThis.__HANDLOG = [];
  const hl = globalThis.__HANDLOG, n0 = hl.length;
  const person = drawPerson(GRAN, pose, at);
  const hand = hl.slice(n0).reverse().find((h) => h.owner === "granny.L") ?? null;
  if (!had) globalThis.__HANDLOG = undefined;
  logStairFeet(GRAN, pose, at, Y, CL);
  const hd = project(J.head ?? pel, at, Y);
  s += r.inside + r.leaf + r.front;
  // the stub on the stool (frame edge, low), lit
  const sf = RG.furnSurfaces(c), Ps = c.project([STOOL.x, STOOL.y, STOOL.h]);
  s += candleStub({ id: "s15b", k: Ps.s, t, state: "lean", leanDeg: 0, lit: 1, on: sf.stool, x: Ps.x });
  s += person;
  let pool = ptPool({ x: Ps.x, y: Ps.y - 8 * Ps.s, s: Ps.s }, [STOOL.x, STOOL.y, STOOL.h + 8], t, "candleTom", { r: 60, k: 0.7 });
  if (hand) {
    const lean = 6 * Math.sin(2 * Math.PI * 0.9 * t) * 0.5 + (t > 50.4 && t < 52 ? -5 : 0);
    s += candleBrass({ id: "g15b", k: S.s, t, state: "lean", leanDeg: lean, hand: { grip: hand.grip, ang: 0 }, by: "gran.L", turn: false });
    if (LAST.brass?.flame) {   // fix1: gold candle glow on her and on the treads she climbs (flickers with the flame)
      const fl = 1 + 0.06 * Math.sin(t * 17) + 0.04 * Math.sin(t * 29 + 1), fp = LAST.brass.flame, tr = c.project([world[0] + 10, world[1], Math.max(0, world[2] - 95)]);
      pool += ptPool({ x: fp[0], y: fp[1], s: S.s }, [world[0], world[1], world[2] + 120], t, "candleGran", { r: 85 * fl, core: 28, k: 0.9 });
      pool += ptPool({ x: tr.x, y: tr.y, s: tr.s }, [world[0] + 10, world[1], Math.max(0, world[2] - 95) + 10], t, "candleGran", { r: 70 * fl, core: 22, k: 0.75 });
    }
  }
  pool += pools(LK, c, t, [{ light: "fire", plan: RF.FIRE_AT }]);
  s += pool + eyeDot(c, t);
  const hh = project(J.head ?? pel, at, Y);
  X.face(hh[0], hh[1], 0.55 * k); void hd;
  return s + LK.grade() + LK.vignette() + LK.grain(15 + Math.round(t * 30));
}

// ------------------------------------------------------------------------------------------------ shot 16: the door breathes (bedToDoor POV)
const leafAt = (crack, h, off, swing = 0) => { const th = RS.GEO.leafAngle(crack, swing) * D2R; return [250 + 48 * Math.cos(th) + off * Math.sin(th), 83 + 48 * Math.sin(th) - off * Math.cos(th), h]; };
function nailTips(c, crack, a, swing) {
  if (a <= 0.01) return "";
  let s = "";
  for (const h of [59.2, 63.4]) {
    const b = c.project(leafAt(crack, h, 0.6, swing)), tp = c.project(leafAt(crack, h + 1.5, 0.6, swing)), q = b.s;
    s += `<g opacity="${a.toFixed(2)}"><ellipse cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" rx="${(1.0 * q).toFixed(1)}" ry="${(1.5 * q).toFixed(1)}" fill="#5a4a44" stroke="#14100c" stroke-width="2"/>`
      + `<ellipse cx="${((b.x + tp.x) / 2).toFixed(1)}" cy="${((b.y + tp.y) / 2 - 0.2 * q).toFixed(1)}" rx="${(0.62 * q).toFixed(1)}" ry="${(1.0 * q).toFixed(1)}" fill="#cdbfa6" stroke="#14100c" stroke-width="1.6"/></g>`;
  }
  return s;
}
function fogBreath(c, t, crack, swing) {   // fix1: a breath out of the gap with each opening (two), drifting into the room
  const cyc = (t - T_16) / 0.915, p = cyc - Math.floor(cyc), a = Math.sin(Math.PI * p) * ease((t - 52.6) / 0.35); if (a <= 0.02) return "";
  const s0 = c.project([CRACK[0] + 4, CRACK[1] + 1, 56]), len = lerp(14, 42, ease(p)) * (1 + 0.15 * Math.floor(cyc));
  const e = c.project([CRACK[0] + 3, CRACK[1] + len, 56 + 4 * p]), q = s0.s;
  const col = LK.M.fog ?? "#B8BCC8";
  let o = "";
  for (let i = 0; i < 5; i++) { const f = (i + 1) / 5, x = lerp(s0.x, e.x, f), y = lerp(s0.y, e.y, f) - i * 0.5 * q; o += LK.lightBlobs(x, y, [(2.4 + 3.2 * f) * q, (1.6 + 2.2 * f) * q], col, [0.20 * a * (1 - 0.5 * f), 0.12 * a], 40 + i, 0.8); }
  return o;
}
function draw16(t, X) {
  setUp(t, 16);
  const u = cl((t - T_16) / (T_END - T_16)), Fd = lerp(1500, 3000, ease(u)), c = RS.cam("bedToDoor", u, { push: [1500, 3000], cx: 540 - 135 * Fd / 1050, cy: 1000 - 52 * Fd / 1050 });   // fix1: hard push in on the door
  const cyc = (t - T_16) / 0.915, swing = 0.12 + 0.08 * (0.5 - 0.5 * Math.cos(2 * Math.PI * cl(cyc, 0, 2)));   // fix1: swing 0.12 -> 0.2 -> 0.12, twice (0.915 s each)
  const crack = 0.45;
  const lean = ease((t - 52.5) / 0.7);   // the candle flame leans toward the door while the breath goes in
  const lip = Math.min(1, LT.level("candleTom", t) * 0.5 + LT.level("fire", t) * 0.5 + 0.2 * lean);
  const r = RS.room(LK, c, t, { crack, swing, lip });
  let s = LK.defs() + r.back + furniture(c, t) + RG.bed(c, { layer: "back" }) + RG.bedCover(c, {});
  s += pools(LK, c, t, [{ light: "fire", plan: RF.FIRE_AT }, { light: "candleTom", plan: [STOOL.x - 6 * lean, STOOL.y - 8 * lean, STOOL.h + 8] }]);   // granDoor key (0.3 at 53.0) has no pool in look.mjs POOL: left out
  s += r.inside + r.leaf + r.front + fogBreath(c, t, crack, swing) + nailTips(c, crack, ease((t - 52.6) / 0.25), swing);
  return s + LK.grade() + LK.vignette() + LK.grain(16 + Math.round(t * 30));
}

export const shots = [{ shot: 15, draw: (t, X) => (t < T_15B ? draw15a(t, X) : draw15b(t, X)) }, { shot: 16, draw: draw16 }];
