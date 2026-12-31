// Black-Eyed Children, slice p2e: shots 25-26 (62.45-69.10). June says "Yes!" into the receiver, Sam reaches too late, the boy smiles late;
// then the dropped receiver on the shut door, and the bolt and chain undo themselves.
// Spec: SHOT-SPEC-P2.md shots 25-26. Nothing here is chosen by the builder: every pose, camera and time is the spec's or timing.json's.
import * as K from "../kit.mjs";
import { sib, drawSib, KS } from "../../../../../tools/svg2d/lib/folklore/stock/siblings.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { holdProp } from "../../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
const { BW, LB, BP, BE } = K;

const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const eo = (u) => { u = clamp(u); return 1 - (1 - u) * (1 - u); };
const AJ = new Map();
const actorOf = (who, dir) => { const key = who + dir; if (!AJ.has(key)) AJ.set(key, actor(who === "june" ? K.june("lamp") : K.sam("lamp"), { dir })); return AJ.get(key); };

const V25a = { C: [215, 100, 126], yaw: 180, pitch: 0, F: 2100, cx: 760, cy: 960, cut: [] }, V25a1 = { ...V25a, F: 2260 };
const V25b = { C: [190, 100, 112], yaw: 182, pitch: 0, F: 1000, cx: 560, cy: 1080, cut: [] }, V25b1 = { ...V25b, F: 1100 }, V25b2 = { ...V25b, F: 1750, cx: 330 };
const V26 = { C: [190, 150, 132], yaw: 180, pitch: 0, F: 1500, cx: 540, cy: 960, cut: [] };

// one arm to a stage point (local copy of p2d's helper: the lib has no phone move for the far hand). side +-1 = which way the elbow bends; "down" = the lower elbow of the two
function elbow2(L1, L2, w, side) {
  const l = Math.hypot(w[0], w[1]) || 1e-6, D = clamp(l, Math.abs(L1 - L2) + 1e-3, 0.995 * (L1 + L2)), u = [w[0] / l, w[1] / l], a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  return { e: [u[0] * a - u[1] * h * side, u[1] * a + u[0] * h * side], w: [u[0] * D, u[1] * D] };
}
function armTo(f, S, tgt, side, touch) {
  const sh = f.sh(S), r = [(tgt[0] - sh[0]) / f.sc, (tgt[1] - sh[1]) / f.sc], palm = 0.5 * f.P.hand; let w = r;
  if (side === "down") side = elbow2(f.P.ua, f.P.fa, r, 1).e[1] <= elbow2(f.P.ua, f.P.fa, r, -1).e[1] ? 1 : -1;
  for (let i = 0; i < 4; i++) { const { e, w: wc } = elbow2(f.P.ua, f.P.fa, w, side), d = [wc[0] - e[0], wc[1] - e[1]], l = Math.hypot(d[0], d[1]) || 1; w = [r[0] - d[0] / l * palm, r[1] - d[1] / l * palm]; }
  const { e, w: wc } = elbow2(f.P.ua, f.P.fa, w, side), s3 = S === "L" ? f.T.sL : f.T.sR, at3 = (q) => [s3[0] + f.c * q[0], s3[1] + q[1], s3[2] + f.s * q[0]];
  return { at: at3(wc), elbow: at3(e), pose: "hold", ...(touch ? { touch } : {}) };
}
const lerp3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const hall = { lamps: [1, 1, 1], moon: 0, snowIn: 0, closet: 0, max: 0.5, room: true };
const hb = (p, k) => [p[0] - 0.7 * k, p[1] - 0.7 * k, p[0] + 0.7 * k, p[1] + 0.7 * k];

// ================================================================ SHOT 25
function draw25(t, x) {
  x.cap(420);
  const cut = x.cut[0], B = t >= cut, tN = B ? clamp((t - cut) / (x.t1 - cut)) : clamp((t - x.t0) / (cut - x.t0));
  const v = B ? BW.lerpView(BW.lerpView(V25b, V25b1, sm(tN)), V25b2, sm(clamp((t - 65.2) / .5))) : BW.lerpView(V25a, V25a1, sm(tN));
  LB.mood("lamp");
  const Aj = K.put(v, "june", [85, 118], 10, 0), As = K.put(v, "sam", [94, 90], 60, 0), Ab = K.put(v, "boy", [-16, 43], 0, 8);
  const reach = x.TIM.cues.sam_reaches[0], R = 3.8, last = x.word("L19", 3);
  // move clock: Sam's reach starts at cue.sam_reaches[0]; June has the receiver at her ear long before (take / tug far in the past); frozen when the hand stops
  const mv = Math.min(t - (reach - R), R + 1.25);
  const J = actorOf("june", Aj.yaw >= 0 ? 1 : -1), S = actorOf("sam", Aj.yaw >= 0 ? 1 : -1);
  const joy = { state: "joy", tear: clamp((t - 62.9) / 0.5) };
  const s00 = sib("phoneCall", J, S, mv, { take: -3, tug: -6, reach: R, yaw: -90, hook: [0, 0], seed: 0, tear: joy.tear });
  const fx = s00.J.yaw >= 0 ? 1 : -1, fJ = s00.frames.J, fS = s00.frames.S, nS = Math.sin(s00.S.yaw * Math.PI / 180) >= 0 ? "R" : "L";   // the lib's own near arm of Sam (siblings.mjs nearOf)
  // June: the receiver upright at her FAR ear in her good hand (R; p2d shot 23 / 24), eye, cheek, tear and mouth free. "Yes!" bursts out: head up 5 deg for 4 f from the first word of L19
  const hands = {}; const ear = fJ.head(-0.12 * fx, 0.1); hands.R = armTo(fJ, "R", ear, 1, { id: "june" });
  const bump = (() => { const w0 = x.word("L19", 0); return t < w0 ? 0 : t < w0 + 4 / 30 ? sm((t - w0) / (4 / 30)) : 1 - sm((t - w0 - 4 / 30) / (8 / 30)); })();
  const h0 = s00.J.pose.head ?? {};
  const pJ0 = { ...s00.J.pose, hands, head: { ...h0, nod: (h0.nod ?? 0) - 5 * bump } };
  // Sam: the arm goes up for the receiver, FINGER TIPS lead, the elbow stays BELOW his chin (the lib's elbow flipped over his forehead), hand stops 0.4 hh short; whole face free
  const hS0 = s00.S.pose.hands?.[nS], rE = clamp((mv - R) / 0.5), hS = { ...s00.S.pose.hands };
  if (hS0 && rE > 0) {
    const shS = fS.sh(nS), dv = [ear[0] - shS[0], ear[1] - shS[1]], dl = Math.hypot(dv[0], dv[1]) || 1, tip = [ear[0] - dv[0] / dl * 0.55, ear[1] - dv[1] / dl * 0.55];
    const mine = { ...armTo(fS, nS, tip, "down"), pose: rE > 0.3 ? "open" : hS0.pose };
    hS[nS] = { ...hS0, ...mine, at: lerp3(hS0.at, mine.at, rE), elbow: hS0.elbow ? lerp3(hS0.elbow, mine.elbow, rE) : mine.elbow, touch: undefined };
  }
  const s0 = { ...s00, J: { ...s00.J, pose: pJ0 }, S: { ...s00.S, pose: { ...s00.S.pose, hands: hS } } };
  const at = { x: Aj.x - s0.J.x * Aj.k, y: Aj.y, k: Aj.k, on: "floor" };
  const sSvg0 = drawSib(K.june("lamp"), K.sam("lamp"), s0, at);
  const atJ = { x: at.x + s0.J.x * at.k, y: at.y, k: at.k, yaw: s0.J.yaw, on: "floor" };
  const view = BP.phoneView(BW.camera(v)); BP.phone(view, t, { receiver: "hung" });
  const rcv = holdProp(K.june("lamp"), s0.J.pose, atJ, "R", { ...BP.holdSpec(Aj.k * 0.03247, { cordTo: [...BP.phone.LAST.socket] }), turn: false, rot0: 12 * fx }).svg;
  const sSvg = sSvg0 + rcv;
  const jP = BP.ptsOf(K.june("lamp"), s0.J.pose, { x: at.x + s0.J.x * at.k, y: at.y, k: at.k, yaw: s0.J.yaw });
  const sP = BP.ptsOf(K.sam("lamp"), s0.S.pose, { x: at.x + s0.S.x * at.k * KS, y: at.y, k: at.k * KS, yaw: s0.S.yaw });
  x.face(jP.head[0], jP.head[1], at.k * 0.5);
  if (B) x.face(sP.head[0], sP.head[1], at.k * KS * 0.5);
  // the boy in the window: dead still, hand at his ear, lips shut; the smile comes late (65.85, 6 f)
  const sm0 = clamp((t - 65.6) / (6 / 30)), mime = BE.phoneMime(99, { who: "boy", yaw: Ab.yaw, talk: 0, glint: -0.8 });
  mime.st.face = sm0 > 0 ? "smile" : "still"; mime.st.smile = sm0;
  const dB = BE.drawBek("boy", mime.st, { ...Ab });
  x.face(dB.pts.head[0], dB.pts.head[1], Ab.k * 0.5);
  const set = K.set(v, t, { hall, out: {}, heads: [hb(jP.head, Aj.k), hb(dB.pts.head, Ab.k)] });
  const ins = [{ svg: sSvg, foot: [Aj.x, Aj.y] }];
  return K.frame(v, t, { set, inside: ins, porch: [dB.svg], la: 1 });
}

// K.sil of a holdTight pair keeps two flat 4-point quads (876 x 405 px at k 150) that show as a dark box: cut every 5-segment path wider than 3 head heights
const stripQuads = (svg) => svg.replace(/<path d="(M[^"]*)" fill="[^"]*"\/>/g, (m, d) => { const n = (d.match(/-?\d+(\.\d+)?/g) || []).map(Number), xs = n.filter((_, j) => j % 2 === 0); return /^M[^CQ]*L[^CQ]*L[^CQ]*L[^CQ]*Z$/.test(d) && Math.max(...xs) - Math.min(...xs) > 450 ? "" : m; });

// ================================================================ SHOT 26
function draw26(t, x) {
  x.cap(420);
  const u = t - x.t0, dur = x.t1 - x.t0;
  const v = { ...V26, F: 1500 + 500 * sm(u / dur), cx: 540 - 290 * sm((t - 67.6) / (x.t1 - 67.6)) };
  LB.mood("lamp");
  const cue = x.TIM.cues, bolt = 1 - clamp((t - cue.bolt[2]) / (12 / 30)), cu = clamp((t - cue.chain[1]) / 1.4);
  const set = K.set(v, t, { hall, out: {}, door: { open: 0, bolt, chain: t < cue.chain[1] ? "on" : cu } });
  // June and Sam, holding on to each other: two soft shadows on the door (behind the camera), stepping back at 68.3
  // the shadows are the REAL June and Sam (holdTight from behind, drawSib -> K.sil), soft (a .35); they step back at 68.3: smaller, lower, fading
  const back = sm((t - 68.3) / 0.5), ss = sib("holdTight", actorOf("june", 1), actorOf("sam", 1), 1.2, { yaw: 180, hold: 3, seed: 2 });
  const k0 = 150, at0 = { x: 0, y: 0, k: k0, on: "floor" }, hd = BP.ptsOf(K.june("lamp"), ss.J.pose, { x: at0.x + ss.J.x * k0, y: 0, k: k0, yaw: ss.J.yaw }).head;
  const pair = drawSib(K.june("lamp"), K.sam("lamp"), ss, at0), sc = 1 - 0.2 * back, hx0 = 600 - 40 * back, hy0 = 1060 + 60 * back;
  const shadows = `<g style="mix-blend-mode:multiply" opacity="${(0.35 * (1 - back)).toFixed(3)}"><g transform="translate(${hx0.toFixed(1)} ${hy0.toFixed(1)}) scale(${sc.toFixed(3)}) translate(${(-hd[0]).toFixed(1)} ${(-hd[1]).toFixed(1)})">${stripQuads(K.sil(pair, "#0b0a1c"))}</g></g>`;
  // the receiver, June let it fall: drops in from y 900 in 6 f, then swings on its cord
  const w = t - (x.t0 + 6 / 30), uu = Math.max(0, w), env = Math.exp(-0.7 * uu), cs = Math.cos(2 * Math.PI * 0.55 * uu);
  const drop = 1 - eo((t - x.t0) / (6 / 30)), shiv = 1.5 * x.talk("L20", t) * Math.sin(t * 95);
  // ONE cord: the receiver hangs from its mouthpiece end (rot + 180: the port is up), the cord runs straight up out of the frame, nothing below the receiver
  const hx = 420 + 90 * env * cs + shiv, hy = 1240 - 340 * drop, cordTo = [300, -60], port0 = [hx, hy - 11.6 * 0.9 * 30], cordLen = Math.hypot(cordTo[0] - port0[0], cordTo[1] - port0[1]) / 30 * 1.04;
  const hs = BP.handset(hx, hy, 30, 160 + 24 * env * cs, { cordTo, cordLen, inner: true });
  return K.frame(v, t, { set, afterDoor: shadows, front: hs });
}

export const shots = [{ shot: 25, draw: draw25 }, { shot: 26, draw: draw26 }];
