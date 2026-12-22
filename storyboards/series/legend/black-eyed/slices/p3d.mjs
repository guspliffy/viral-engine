// Black-Eyed Children, slice p3d: shots 35-36 (92.10-100.05 s, black from 99.48), BEK_PART=3. Spec: SHOT-SPEC-P3.md shots 35-36. Nothing is chosen here: poses, cameras and times are the spec's, timing.json's or the libs'.
import * as K from "../kit.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo } from "../../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { live } from "../../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { dw, hhOf } from "../../../../../tools/svg2d/lib/folklore/stock/doorway.mjs";
import { torso } from "../../../../../tools/svg2d/lib/kit/skeleton.mjs";
import { walk } from "../../../../../tools/svg2d/lib/kit/moves.mjs";
const { BW, LB, BP, BE, BD, BC } = K;
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u;
const dk = { lamps: [0, 0, 0], moon: 1, snowIn: 0.8, closet: 0, max: 0.5, room: true };
const door = { open: 100, chain: "off" };
const slit = (F, pitch) => ({ C: [717, 84, 109.4], yaw: 174.8, pitch, F, cx: 540, cy: 960, cut: ["closetSlit"] });
const V35a = slit(3300, 5.5), V35b = slit(3420, 5.2);

// ================================================================ SHOT 35
const SAM = K.sam("dark"), AS = actor(SAM, { dir: 1 });
const PB0 = [-160, 181], PB1 = [-545, 214], PS0 = [-150, 124], PS1 = [-530, 151];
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
    const back = clamp((tt - cue.look_back[0] + 0.2) / 0.36), e = sm(back);      // shoulders and head turn back over his free side, away from the boy: both eyes on us
    pose.head = { ...(pose.head ?? {}), yaw: -102 * e, nod: 0 };
    pose.expr = e > 0 ? { state: "calm", look: 0 } : "calm";
    let s = { pose, Y: 180 - 52 * e, x: 0 };
    const r = reachTo(AS, s, "L", () => hhS(bd.pts.hand[bs.hand]), { t: tt, t0: T0 - 2, ramp: 0.3, step: false, lean: 0, pose: "hold", comfort: 1.2, reach: 0.99 });
    // his elbow points away from his back (outward), so the arm hangs from the near shoulder straight to the boy's hand
    const h = r.pose.hands.L, sL = torso(r.pose, AS.P).sL; r.pose.hands = { ...r.pose.hands, L: { ...h, elbow: [(h.at[0] + sL[0]) / 2 + 0.22, (h.at[1] + sL[1]) / 2 - 0.3, sL[2] + 0.45] } };
    return r;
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
// the joined hands hang between the two, in front of the blanket (key I9): their point is raised and moved toward June, so nothing covers it
const GP = [726, 72, 65], GIRL36 = [728, 53];
const V36a = { C: [778, 40, 122], yaw: 132, pitch: 1, F: 1300, cx: 540, cy: 960, cut: ["closet"] };
const V36b = { C: [782, 34, 120], yaw: 145, pitch: 8, F: 1000, cx: 540, cy: 1000, cut: ["closet"] };
const V36c = { C: [782, 34, 116], yaw: 149, pitch: 8, F: 1420, cx: 540, cy: 960, cut: ["closet"] };
const JD = K.june("dark", { white: 1 }), AJ = actor(JD, { dir: -1 });
// June: relief until 96.0, then her eyes stop on the blanket (96.6), the hand (97.1), the face (97.8): [time it lands, nod, head yaw, look]
const STOPS = [[95.8, 5, 4, 0], [96.5, 16, 8, 0.8], [97.1, 22, 14, 0.55], [97.8, 9, 24, 0.95]];
const gaze = (t) => { let q = STOPS[0].slice(1); for (let i = 1; i < STOPS.length; i++) { const [tl, ...b] = STOPS[i], u = sm((t - (tl - 0.3)) / 0.3); q = q.map((v, n) => lerp(v, b[n], u)); } return q; };
const pill = (a, b, r) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, f = (q) => q.map((e) => e.toFixed(1)).join(","); return `M${f([a[0] - uy * r, a[1] + ux * r])}A${r.toFixed(1)},${r.toFixed(1)} 0 0 1 ${f([a[0] + uy * r, a[1] - ux * r])}L${f([b[0] + uy * r, b[1] - ux * r])}A${r.toFixed(1)},${r.toFixed(1)} 0 0 1 ${f([b[0] - uy * r, b[1] + ux * r])}Z`; };
function draw36(t, x) {
  const cue = x.TIM.cues;
  const v = t < 96 ? V36a : t < 97.2 ? BW.lerpView(V36a, V36b, sm((t - 96) / 1.2)) : t < 97.8 ? V36b : BW.lerpView(V36b, V36c, sm((t - 97.8) / (cue.black[0] - 97.8)));
  LB.mood("dark");
  const cam = BW.camera(v), P = (p) => { const z = cam.project(p); return [z.x, z.y]; }, grip = P(GP);
  const Aj = K.put(v, "june", [734, 84], 320), Ag = K.put(v, "girl", GIRL36, 335, 0, -38);
  const oJ = { at: Aj, yaw: Aj.yaw, dir: Aj.yaw >= 0 ? 1 : -1, grip, t0: 0, ease: -10, open: -10 };
  const sJ = dw("closetPress", actor(JD, { dir: oJ.dir }), t, oJ);
  const [nod, hy, look] = gaze(t);
  const pose = { ...sJ.pose, head: { ...sJ.pose.head, nod, yaw: hy, tilt: 4 * sm((t - 97.5) / 0.3) }, expr: t < 96.02 ? { state: "smile", look } : t < 97.6 ? { state: "calm", look, talk: 0.1, blink: 0.2 * sm((t - 96.2) / 0.3) + 0.16 * sm((t - 96.85) / 0.25) } : { state: "wide", look } };
  // her left arm hangs from the shoulder on the girl's side to the hands: the hand a little forward, the elbow back (never across her own chest)
  { const h = pose.hands.L, sL = torso(pose, AJ.P).sL, at = [h.at[0], h.at[1], sL[2] + 0.75]; pose.hands = { ...pose.hands, L: { ...h, at, elbow: [(at[0] + sL[0]) / 2 + 0.12, (at[1] + sL[1]) / 2, sL[2] - 0.6], pose: "hold" } }; }
  const jAt = { x: Aj.x + sJ.x * Aj.k, y: Aj.y, k: Aj.k, yaw: sJ.yaw, on: "floor" };
  const jSvg = K.drawLayered(JD, pose, jAt), pj = BP.ptsOf(JD, pose, jAt);
  const tUp = cue.girl_eyes_up[0], light = sm((t - 96) / 0.6);
  const gs = BE.lookUp36(t, { t0: tUp, f: 24, dimFrom: 0.75, dimTo: 0, dimHand: 0, blinkAt: 6, hand: "R", grip, yaw: Ag.yaw, up: -18 });
  gs.st.nod = lerp(42, -18, sm((t - tUp) / 0.95)); gs.st.snow = 1;   // face down (hair over the eyes) until 97.8
  gs.st.frost = 0.8 * light; const tk = x.talk("L28", t); if (tk > 0.02) { gs.st.face = "talk"; gs.st.talk = tk; }
  LB.mood(["lamp", "dark", lerp(1, 0.12, sm((t - 96) / 1.1))]);        // the moon finds her: the red blanket gets its colour, her face goes pale
  const gD = BE.drawBek("girl", gs.st, { ...Ag, yaw: gs.yaw, ...(t >= 97.8 ? { only: "bust" } : {}) });
  const bl = BP.blanket("worn", K.bekBody(gD, Ag, false), t, { free: "R", fine: false });
  LB.mood("dark");
  const dim = lerp(0.35, 1, sm((t - 96) / 1.1)), fade = (s, d) => (d < 0.999 ? `<g style="filter:brightness(${d.toFixed(3)})">${s}</g>` : s);
  const body = fade(bl.back + gD.back + gD.body + bl.front, dim);
  // the joined hands on top of everything, lit: June's white hand with its cuff, then the girl's fingers round it
  const jid = LB.uid("j36"), cid = LB.uid("j36c"), wr = pj.wrL, hd2 = pj.handL, el = pj.elbL, a0 = [lerp(wr[0], el[0], 0.3), lerp(wr[1], el[1], 0.3)], tip = [hd2[0] + (hd2[0] - wr[0]) * 0.6, hd2[1] + (hd2[1] - wr[1]) * 0.6];
  const gr = 0.5 * sm((t - 98.6) / 0.8), fr = gr > 0 ? BE.frostWay([hd2, wr, a0], gr, { h: 0.2 * Aj.k }) : "";   // frost climbs June's fingers again from 98.6
  const jTop = `<clipPath id="${cid}"><path d="${pill(a0, tip, 0.27 * Aj.k)}"/></clipPath><g clip-path="url(#${cid})"><use href="#${jid}"/></g>`;
  const hands = jTop + fr + fade(gD.front, lerp(0.5, 1, light));
  if (process.env.P3D_DBG) console.error("j", t.toFixed(2), "kJ", Math.round(Aj.k), "kG", Math.round(Ag.k), "grip", grip.map(Math.round), "sL", pj.sL?.map(Math.round), "el", el?.map(Math.round), "wr", wr?.map(Math.round), "g", gD.pts.hand.R.map(Math.round), "gsh", gD.pts.shoulder.R.map(Math.round), "ghead", gD.pts.head.map(Math.round));
  x.face(pj.head[0], pj.head[1], Aj.k * 0.5); x.face(gD.pts.head[0], gD.pts.head[1], Ag.k * 0.5); x.cap(420);
  const br = t >= 96.4 && t < 97.8 && pj.mouth ? BP.breath(pj.mouth, 170, Aj.k, t, { start: 96.4 * 30, owner: "june", count: 1 }) : "";
  // the moon stripes: on June all over, on the girl only on the blanket (her face stays clear)
  const yN = gD.pts.neck[1] + 0.3 * Ag.k, gid = LB.uid("j36g"), gStr = `<clipPath id="${gid}"><rect x="0" y="${yN.toFixed(1)}" width="1080" height="1920"/></clipPath><g clip-path="url(#${gid})">${BC.stripes(() => bl.front, v, t, { box: [Ag.x - 3 * Ag.k, yN, Ag.x + 3 * Ag.k, 1960], k: Ag.k, a: 0.3 })}</g>`;
  const ins = [{ svg: `<g id="${jid}">${jSvg}</g>`, z: Aj.z, at: jAt, stripes: { faces: { x: pj.head[0], y: pj.head[1], rx: 0.56 * Aj.k, ry: 0.56 * Aj.k }, phase: pj.head[1] + 0.27 * Aj.k, drift: 0 } }, { svg: body + gStr, z: Ag.z, stripes: false }].sort((a, b) => b.z - a.z);
  return K.closet(v, t, { hall: dk, out: {}, door, heads: [], closet: { press: lerp(1, 0.3, sm((t - 96) / 1)) }, inside: [...ins, { svg: hands, stripes: false }], breath: br });
}

export const shots = [{ shot: 35, draw: draw35 }, { shot: 36, draw: draw36 }];
