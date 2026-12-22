// Black-Eyed Children, slice p3d: shots 35-36 (92.10-100.05 s, black from 99.48), BEK_PART=3. Spec: SHOT-SPEC-P3.md shots 35-36. Nothing is chosen here: poses, cameras and times are the spec's, timing.json's or the libs'.
import * as K from "../kit.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo } from "../../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { live } from "../../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { dw, hhOf } from "../../../../../tools/svg2d/lib/folklore/stock/doorway.mjs";
import { walk } from "../../../../../tools/svg2d/lib/kit/moves.mjs";
const { BW, LB, BP, BE, BD } = K;
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u;
const dk = { lamps: [0, 0, 0], moon: 1, snowIn: 0.8, closet: 0, max: 0.5, room: true };
const door = { open: 100, chain: "off" };
const slit = (F, pitch) => ({ C: [717, 84, 109.4], yaw: 174.8, pitch, F, cx: 540, cy: 960, cut: ["closetSlit"] });
const V35a = slit(3300, 5.5), V35b = slit(3700, 4.9);

// ================================================================ SHOT 35
const SAM = K.sam("dark"), AS = actor(SAM, { dir: 1 });
const PB0 = [-160, 158], PB1 = [-400, 162], PS0 = [-150, 122], PS1 = [-392, 134];
const STEPS = 7, STEPF = 14, SN = 10;                         // the boy: 7 steps of 14 f; Sam: his own shorter steps (10)
const walkDur = (STEPS * STEPF) / 30;
const TUNE = { T: (walkDur - 0.9 - 0.2) * 2 / SN, step: 0.34, bob: 0.012 };
const sTune = { ...TUNE, lean: 3, stance: (11 / 30 + 0.12) * TUNE.T / (22 / 30) };
const noZ = (pose) => { const dz = pose.root[2]; pose.root = [pose.root[0], pose.root[1], 0]; for (const S of ["L", "R"]) { const f = pose.feet[S]; f.ball = [f.ball[0], f.ball[1], f.ball[2] - dz]; const h = pose.hands?.[S]; if (h?.at) { h.at = [h.at[0], h.at[1], h.at[2] - dz]; if (h.elbow) h.elbow = [h.elbow[0], h.elbow[1], h.elbow[2] - dz]; } } return dz; };
const zEnd = (() => { const p = walk(SN * TUNE.T / 2 + 2, { gait: "quiet", steps: SN, tune: sTune, view: 180 }, AS.P); return p.root[2]; })();

function draw35(t, x) {
  const T0 = x.t0, u = t - T0, cue = x.TIM.cues;
  const v = BW.lerpView(V35a, V35b, sm(u / (x.t1 - x.t0)));
  LB.mood("dark");
  const w = clamp((t - T0) / walkDur), pw = w * w * (3 - 2 * w) * 0 + w;                    // the boy: even, slow
  const mk = (p0, p1, f) => [lerp(p0[0], p1[0], f), lerp(p0[1], p1[1], f)];
  const bAt0 = K.put(V35a, "boy", PB0, 180, -34), bAt1 = K.put(V35b, "boy", PB1, 180, -34);   // the walk's own from / to (start and end camera)
  const bP = mk(PB0, PB1, pw), qB = K.put(v, "boy", bP, 180, -34);
  const bs = BE.leadAway(t, { t0: T0, from: bAt0, to: bAt1, steps: STEPS, stepF: STEPF, partner: 1, grip: undefined });
  // the boy is drawn at the path place of the CURRENT camera (K.put), the move gives the pose
  const bAt = { ...qB, yaw: qB.yaw };
  const bd = BE.drawBek("boy", bs.st, { ...bAt, yaw: bs.yaw });
  // Sam
  const tw = t - T0, zs = (() => { const p = walk(tw, { gait: "quiet", steps: SN, tune: sTune, view: 180 }, AS.P); return p.root[2]; })(), ps = clamp(zs / zEnd);
  const sP = mk(PS0, PS1, ps), qS = K.put(v, "sam", sP, 180, -34);
  const hhS = (p) => hhOf({ x: qS.x, y: qS.y, k: qS.k }, p);
  const sState = (tt) => {
    const pose = { ...walk(tt - T0, { gait: "quiet", steps: SN, tune: sTune, view: 180 }, AS.P), cloth: { run: 0, kneel: 0, sit: 0 } };
    noZ(pose);
    const back = clamp((tt - cue.look_back[0]) / (8 / 30)), e = sm(back);
    pose.head = { ...(pose.head ?? {}), yaw: -100 * e, nod: 0 };
    pose.expr = e > 0 ? { state: "calm", look: 0.9 * e } : "calm";
    let s = { pose, Y: 180, x: 0 };
    return reachTo(AS, s, "L", () => hhS(bd.pts.hand[bs.hand]), { t: tt, t0: T0 - 2, ramp: 0.3, step: false, lean: 0, pose: "hold", comfort: 1.2, reach: 0.99 });
  };
  const sl = live(SAM, sState, { seed: 5, amount: 0.7 }), ss = sl(t);
  const sat = { x: qS.x + (ss.x ?? 0) * qS.k, y: qS.y, k: qS.k, yaw: ss.yaw ?? qS.yaw, on: "floor" };
  const sSvg = K.drawLayered(SAM, ss.pose, sat), sp = BP.ptsOf(SAM, ss.pose, sat);
  if (t >= cue.look_back[0] + 0.15) x.face(sp.head[0], sp.head[1], qS.k * 0.5);
  x.cap(420);
  const heads = [[bd.pts.head[0] - 60, bd.pts.head[1] - 60, bd.pts.head[0] + 60, bd.pts.head[1] + 60], [sp.head[0] - 50, sp.head[1] - 50, sp.head[0] + 50, sp.head[1] + 50]];
  const set = K.set(v, t, { hall: dk, out: { prints: "two", printEnd: bP[0] + 25, heap: 1 }, door, heads });
  const boySvg = bd.back + bd.body + bd.front, farFirst = qS.z > qB.z;
  const both = farFirst ? [sSvg, boySvg] : [boySvg, sSvg];
  return K.closet(v, t, { set, closet: { press: 1 }, far: [], porch: [both.join("")] });
}

// ================================================================ SHOT 36
const GP = [722, 72, 56];
const V36a = { C: [778, 40, 122], yaw: 132, pitch: 1, F: 1300, cx: 540, cy: 960, cut: ["closet"] };
const V36b = { C: [782, 34, 120], yaw: 145, pitch: 8, F: 1000, cx: 540, cy: 1000, cut: ["closet"] };
const V36c = { C: [782, 34, 116], yaw: 151, pitch: 8, F: 1600, cx: 540, cy: 1080, cut: ["closet"] };
const JD = K.june("dark", { white: 1 }), AJ = actor(JD, { dir: -1 });
function draw36(t, x) {
  const cue = x.TIM.cues, T0 = x.t0;
  const v = t < 96 ? V36a : t < 97.3 ? BW.lerpView(V36a, V36b, sm((t - 96) / 1.3)) : t < 97.8 ? V36b : BW.lerpView(V36b, V36c, sm((t - 97.8) / (cue.black[0] - 97.8)));
  LB.mood("dark");
  const cam = BW.camera(v), P = (p) => { const z = cam.project(p); return [z.x, z.y]; }, grip = P(GP);
  const Aj = K.put(v, "june", [734, 84], 320), Ag = K.put(v, "girl", [728, 56], 335, 0, -38);
  const oJ = { at: Aj, yaw: Aj.yaw, dir: Aj.yaw >= 0 ? 1 : -1, grip, t0: 0, ease: -10, open: -10, look: cue.eyes_down[0] };
  const sJ = dw("closetPress", actor(JD, { dir: oJ.dir }), t, oJ);
  const jAt = { x: Aj.x + sJ.x * Aj.k, y: Aj.y, k: Aj.k, yaw: sJ.yaw, on: "floor" };
  const jSvg = K.drawLayered(JD, sJ.pose, jAt);
  const tUp = cue.girl_eyes_up[0], lit = sm((t - 96) / 1.2);
  const gs = BE.lookUp36(t, { t0: tUp, f: 24, dimFrom: 0.75, dimTo: 0, blinkAt: 6, hand: "R", grip, yaw: Ag.yaw });
  gs.st.snow = 1; gs.st.frost = 0.8 * lit; const tk = x.talk("L28", t); if (tk > 0.02) { gs.st.face = "talk"; gs.st.talk = tk; }
  const gD = BE.drawBek("girl", gs.st, { ...Ag, yaw: gs.yaw, ...(t >= 97.8 ? { only: "bust" } : {}) });
  const bl = BP.blanket("worn", K.bekBody(gD, Ag, false), t, { free: "R", fine: false });
  const dim = 0.35 + 0.65 * sm((t - 96) / 1.2) ;
  const gSvg0 = bl.back + gD.back + gD.body + bl.front + gD.front, gSvg = dim < 0.999 ? `<g style="filter:brightness(${dim.toFixed(3)})">${gSvg0}</g>` : gSvg0;
  if (process.env.P3D_DBG) console.error("j", t.toFixed(2), "yaw", Math.round(Aj.yaw), "k", Math.round(Aj.k), "grip", grip.map(Math.round), "hL", sJ.pts.handL?.map(Math.round), "hR", sJ.pts.handR?.map(Math.round), "sL", sJ.pts.sL?.map(Math.round), "sR", sJ.pts.sR?.map(Math.round), "girlhand", gD.pts.hand.R.map(Math.round), "gk", Math.round(Ag.k));
  const hd = sJ.pts.head; x.face(hd[0], hd[1], Aj.k * 0.5); x.face(gD.pts.head[0], gD.pts.head[1], Ag.k * 0.5); x.cap(420);
  let br = "";
  if (t >= 96.4 && t < 97.8 && sJ.pts.mouth) br = BP.breath(sJ.pts.mouth, 155, Aj.k, t, { start: 96.4 * 30, owner: "june", count: 1 });
  // frost climbs June's fingers again from 98.6
  const gr = 0.5 * sm((t - 98.6) / 0.8); let fr = "";
  if (gr > 0 && sJ.pts.handL && sJ.pts.wristL) fr = BE.frostWay([sJ.pts.handL, sJ.pts.wristL], gr, { h: 0.2 * Aj.k });
  const ins = [{ svg: jSvg, foot: [Aj.x, Aj.y], z: Aj.z, at: Aj, post: fr }, { svg: gSvg, foot: [Ag.x, Ag.y], z: Ag.z, at: Ag }].sort((a, b) => b.z - a.z);
  const heads = [];
  return K.closet(v, t, { hall: dk, out: {}, door, heads, closet: { press: lerp(1, 0.3, sm((t - 96) / 1.2)) }, inside: ins, breath: br });
}

export const shots = [{ shot: 35, draw: draw35 }, { shot: 36, draw: draw36 }];
