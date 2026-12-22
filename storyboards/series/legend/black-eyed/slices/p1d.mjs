// Black-Eyed Children, slice p1d: shots 10-12 (24.70-29.70 s, BEK_PART=1). Spec: SHOT-SPEC-P1.md. Own file; every pose / camera / beat is the director's.
import * as K from "../kit.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { sib, drawSib, SIB } from "../../../../../tools/svg2d/lib/folklore/stock/siblings.mjs";
import { drawLayered } from "../../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { ptsOf } from "../../../../../tools/svg2d/lib/legend-bek-props.mjs";
const { BW, LB, BP, BE, BD } = K;

const FR = 1 / 30, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ease = (t, a, d) => sm((t - a) / d);                      // 0 -> 1 from a over d s
const lerp = (a, b, u) => a + (b - a) * u;
const june = K.june("lamp"), sam = K.sam("lamp");
const J = actor(june, { dir: 1 }), S = actor(sam, { dir: 1 });
const HALL = { lamps: [1, 1, 0.5], max: 0.3 };                   // L3 at half from 23.2 on (shot 9 SET)

// where the pair's two figures stand on the screen (drawSib's own placement)
const atOf = (s, at) => ({ J: { x: at.x + s.J.x * at.k, y: at.y, k: at.k, yaw: s.J.yaw, on: "floor" }, S: { x: at.x + s.S.x * at.k * SIB.KS, y: at.y, k: at.k * SIB.KS, yaw: s.S.yaw, on: "floor" } });
// the pair's anchor: middle of the two K.put places, June's k
const anchor = (v, pj, ps, hd) => { const a = K.put(v, "june", pj, hd), b = K.put(v, "sam", ps, hd); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, k: a.k, a, b }; };
const mouthOf = (P, k, sx) => [P.head[0] + sx * 0.18 * k, P.head[1] + 0.3 * k];
const chinOf = (P, k) => [P.head[0], P.head[1] + 0.5 * k];


// local arm helper (as p1c): a hand spec whose palm is at the stage point tgt, elbow on `side`; lib has no hand-on-head move for the holdTight pair
function elbow2(L1, L2, w, side) {
  const l = Math.hypot(w[0], w[1]) || 1e-6, D = Math.min(0.995 * (L1 + L2), Math.max(Math.abs(L1 - L2) + 1e-3, l)), u = [w[0] / l, w[1] / l], a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  return { e: [u[0] * a - u[1] * h * side, u[1] * a + u[0] * h * side], w: [u[0] * D, u[1] * D] };
}
function armTo(f, S, tgt, side, touch) {
  const sh = f.sh(S), r = [(tgt[0] - sh[0]) / f.sc, (tgt[1] - sh[1]) / f.sc], palm = 0.5 * f.P.hand; let w = r;
  for (let i = 0; i < 4; i++) { const { e, w: wc } = elbow2(f.P.ua, f.P.fa, w, side), d = [wc[0] - e[0], wc[1] - e[1]], l = Math.hypot(d[0], d[1]) || 1; w = [r[0] - d[0] / l * palm, r[1] - d[1] / l * palm]; }
  const { e, w: wc } = elbow2(f.P.ua, f.P.fa, w, side), s3 = S === "L" ? f.T.sL : f.T.sR, at3 = (q) => [s3[0] + f.c * q[0], s3[1] + q[1], s3[2] + f.s * q[0]];
  return { at: at3(wc), elbow: at3(e), pose: "hold", ...(touch ? { touch } : {}) };
}
// June's arm round Sam from behind: the hand on his far upper arm, the elbow LOW (the move's own arm lifts its elbow to head height)
function armRound(s, up = 0.1) {
  const f = s.frames.J, fS = s.frames.S, near = "R", jn = f.sh(near), c = ["L", "R"].map((q) => fS.sh(q)), sh = Math.abs(c[0][0] - jn[0]) > Math.abs(c[1][0] - jn[0]) ? c[0] : c[1];
  const tgt = [sh[0] + (sh[0] > jn[0] ? -1 : 1) * 0.05 * fS.sc, sh[1] - up * fS.sc];
  const two = [1, -1].map((sd) => armTo(f, near, tgt, sd, "sam")), mine = two[0].elbow[1] <= two[1].elbow[1] ? two[0] : two[1];
  s.J.pose = { ...s.J.pose, hands: { ...s.J.pose.hands, [near]: { ...s.J.pose.hands[near], ...mine } } };
}

// ================================================================= SHOT 10
const T10 = 24.7, CUE_SCREAM = [24.78, 26.8], CUE_PRINTS = [24.8, 25.05, 25.3, 25.55];
// both heads: Sam's head turns into her side at 25.6 (screen yaw, 0.3 s)
const SAMHEAD = { t: 25.6 - T10 + 0.8 };                         // move clock = u + 0.8 (below)
const sam10 = (m) => lerp(115, -80, sm((m - SAMHEAD.t) / 0.3));   // Sam stares at the window, then turns into her side at 25.6
const heads10b = (m) => ({ j: 105, s: sam10(m) });   // June's head 3/4, eyes to the window (screen yaw 105)

function shot10(t, x) {
  x.cap(400);
  const u = t - T10;
  // shake 8 px on every print (3 cycles, 6 f)
  let sh = 0; for (const c of CUE_PRINTS) { const d = t - c; if (d >= 0 && d < 0.2) sh += 8 * (1 - d / 0.2) * Math.sin(d * 2 * Math.PI * 15); }
  const v = { C: [208, 60, 132], yaw: 182, pitch: 0, F: lerp(2700, 2900, 1 - (1 - clamp((t - T10) / 1.2)) ** 3), cx: 600 + sh, cy: 960, cut: [] };
  const A = anchor(v, [52, 69], [66, 49], 185);
  // the jerk back at 24.78: 0.15 hh toward us in 4 f
  const jk = ease(t, CUE_SCREAM[0], 4 * FR);
  const s = sib("holdTight", J, S, 0.8 + u, { yaw: 180, hold: 3, heads: heads10b });
  armRound(s);
  const at = { x: A.a.x - s.J.x * A.a.k, y: A.a.y - 190 + 0.15 * A.a.k * 0.6 * jk, k: A.a.k * (1 + 0.03 * jk) };   // June stands on her own put place, Sam comes from the move
  const pair = drawSib(june, sam, s, { ...at, cape: { t } });
  const P = atOf(s, at), pj = ptsOf(june, s.J.pose, P.J), ps = ptsOf(sam, s.S.pose, P.S);
  // the boy at the window
  const bAt = K.put(v, "boy", [-16, 43], 0, 8);
  const talk = t >= CUE_SCREAM[0] && t < CUE_SCREAM[1] ? x.talk("L09", t) : 0;
  const m = BE.scream(t, { t0: CUE_SCREAM[0] });
  const on = t >= CUE_SCREAM[0] && t <= CUE_SCREAM[1];
  m.st.face = on ? "scream" : "still"; m.st.scream = on ? (m.st.scream ?? 1) * (0.75 + 0.25 * talk) : 0; m.st.nod = on ? m.st.nod : 0;
  const B = BE.drawBek("boy", m.st, { ...bAt });
  x.face(B.pts.head[0], B.pts.head[1], 0.5 * bAt.k);
  const heads = [[B.pts.head[0] - 0.6 * bAt.k, B.pts.head[1] - 0.7 * bAt.k, B.pts.head[0] + 0.6 * bAt.k, B.pts.head[1] + 0.7 * bAt.k]];
  const n = CUE_PRINTS.filter((c) => t >= c).length;
  const win = { shake: on ? 0.5 : 0, ...(n ? { prints: { grow: 1, n } } : {}) };
  BP.breathReset?.();
  // both puffs start at the mouth (offset the way the head faces), blow sideways, drawn BEHIND the pair: never over hair
  const sxJ = Math.sin(105 * Math.PI / 180), sxS = Math.sin(sam10(u + 0.8) * Math.PI / 180), dirH = (sx) => Math.atan2(-0.2, sx) * 180 / Math.PI;
  const br = BP.breath(mouthOf(pj, P.J.k, sxJ), dirH(sxJ), P.J.k, t, { start: 0, owner: "june", strength: 0.6 }) + BP.breath(mouthOf(ps, P.S.k, sxS), dirH(sxS), P.S.k, t, { start: 23, owner: "sam", strength: 0.6 });
  return K.frame(v, t, { hall: HALL, door: { bolt: 1, chain: "on", open: 0 }, win, heads, porch: [B.svg], inside: [{ svg: pair, pre: br, foot: [at.x, at.y] }] });
}



// ================================================================= SHOT 11
const T11 = 26.9, CUE_CLAP = 27.2;
function shot11(t, x) {
  x.cap("none");
  const v = { C: [2, 48, 112], yaw: 39, pitch: 0, F: lerp(1350, 1470, clamp((t - T11) / 1.4)), cx: 540, cy: 960, cut: [] };
  const a = K.put(v, "june", [82, 124], 215), b = K.put(v, "sam", [66, 86], 205);
  const m = t - CUE_CLAP + (1.0 + 5 * FR);                        // the move's own clock: both hands land on 27.20
  const s = sib("selfClap", J, S, m, { at: 1.0, yaw: 0, june: true, open: 0.88, dir: -1 });
  // June: the window (the lens side) first, at him from 27.10, two tiny shakes from 27.55
  const look = Math.sign(s.J.pose.head.yaw) * Math.min(48, Math.abs(s.J.pose.head.yaw)), hd = s.J.pose.head;
  const sh = (d) => { const w = clamp(d / (20 * FR), 0, 1); return d <= 0 || d > 20 * FR ? 0 : 6 * Math.sin(w * 4 * Math.PI); };
  s.J.pose = { ...s.J.pose, head: { ...hd, yaw: -look * ease(t, 27.05, 0.45) + sh(t - 27.55), nod: lerp(hd.nod ?? 0, 18, ease(t, 27.05, 0.45)) } };   // as his hands fly up her chin goes DOWN to him, eyes on his covered mouth
  const kk = (a.k + b.k / SIB.KS) / 2, at = { x: (a.x + b.x) / 2 - (s.J.x + s.S.x * SIB.KS) / 2 * kk, y: (a.y + b.y) / 2, k: kk };   // one k and one floor line for the pair: the mean of the two put places
  const P = atOf(s, at), jp = ptsOf(june, s.J.pose, P.J), sp = ptsOf(sam, s.S.pose, P.S);
  const sa = { ...sp }; delete sa.handL; delete sa.handR;           // the cape keeps its clasp without a hand: no hole cut for the hands
  const cape = BP.blanket("cape", sa, t, {});
  const one = (w) => (w === "S" ? cape.back + drawLayered(sam, s.S.pose, P.S) + cape.front : drawLayered(june, s.J.pose, P.J));
  const pair = s.order.map(one).join("");
  x.face(jp.head[0], jp.head[1], 0.5 * P.J.k); x.face(sp.head[0], sp.head[1], 0.5 * P.S.k);
  const heads = [[jp.head[0] - 0.6 * P.J.k, jp.head[1] - 0.7 * P.J.k, jp.head[0] + 0.6 * P.J.k, jp.head[1] + 0.7 * P.J.k], [sp.head[0] - 0.6 * P.S.k, sp.head[1] - 0.7 * P.S.k, sp.head[0] + 0.6 * P.S.k, sp.head[1] + 0.7 * P.S.k]];
  // both puffs start at a mouth: Sam's escapes beside his fingers (his left of the hands, drifting away), June's leaves her lips (she faces him) and drifts sideways; neither lands on collar or chest
  const faceJ = -0.9 * ease(t, 27.05, 0.45);
  const br = BP.breath(mouthOf(jp, P.J.k, faceJ), 190, P.J.k, t, { start: 0, owner: "june", strength: 0.55 }) + BP.breath([sp.head[0] - 0.2 * P.S.k, sp.head[1] + 0.32 * P.S.k], 165, P.S.k, t, { start: 23, owner: "sam", strength: 0.5 });
  return K.frame(v, t, { hall: HALL, door: { bolt: 1, chain: "on", open: 0 }, win: { prints: { grow: 1, n: 4 } }, heads, inside: [{ svg: pair, foot: [at.x, at.y] }], breath: br });
}

// ================================================================= SHOT 12
const T12 = 28.3, CUE_STEP = [28.6, 29.2];
const OFF12 = 0.8 - T12;                                          // move clock = t + OFF12
const heads12 = (m) => { const e = (c) => sm((m - (c + OFF12)) / (8 * FR)), d = 12 * e(CUE_STEP[0]) + 12 * e(CUE_STEP[1]); return d > 0 ? { j: 168 - d, s: -40 + d } : null; };   // toward the window = screen right
function shot12(t, x) {
  x.cap("none");
  const v = { C: [400, 96, 128], yaw: 178, pitch: 0, F: lerp(1500, 1550, clamp((t - T12) / 1.4)), cx: 540, cy: 960, cut: [] };
  const A = anchor(v, [90, 112], [102, 82], 195);
  const s = sib("holdTight", J, S, t + OFF12, { yaw: 180, hold: 3, heads: heads12 });
  s.J.pose = { ...s.J.pose, pitch: (s.J.pose.pitch ?? 0) + 4 * ease(t, CUE_STEP[1] + 0.1, 0.5) };   // her shoulders sink a little after the second step
  armRound(s);
  // Sam holds on to her waist with BOTH arms (hands on her belt line, elbows low): no arm goes up behind her head
  { const f = s.frames.J, fS = s.frames.S, w = f.scr(f.T.waist), c = ["L", "R"].map((q) => fS.sh(q)), hands = {};
    for (const [i, q] of ["L", "R"].entries()) {
      const tgt = [w[0] + (c[i][0] <= c[1 - i][0] ? 0.02 : 0.28) * f.sc, w[1] - 0.05 * f.sc], two = [1, -1].map((sd) => armTo(fS, q, tgt, sd, "june"));
      hands[q] = two[0].elbow[1] <= two[1].elbow[1] ? two[0] : two[1];
    }
    s.S.pose = { ...s.S.pose, hands: { ...s.S.pose.hands, ...hands } }; }
  const at = { x: A.a.x - s.J.x * A.a.k, y: A.a.y, k: A.a.k };
  const pair = drawSib(june, sam, s, { ...at, cape: { t } });
  const P = atOf(s, at), pj = ptsOf(june, s.J.pose, P.J), ps = ptsOf(sam, s.S.pose, P.S);
  const heads = [[pj.head[0] - 0.6 * P.J.k, pj.head[1] - 0.7 * P.J.k, pj.head[0] + 0.6 * P.J.k, pj.head[1] + 0.7 * P.J.k], [ps.head[0] - 0.6 * P.S.k, ps.head[1] - 0.7 * P.S.k, ps.head[0] + 0.6 * P.S.k, ps.head[1] + 0.7 * P.S.k]];
  // June is seen from behind: her breath starts behind her head and shows beside it (drawn under the pair), never on her hair; Sam's leaves his face to the side away from her
  const brJ = BP.breath([pj.head[0] - 0.1 * P.J.k, pj.head[1] + 0.1 * P.J.k], 190, P.J.k, t, { start: 0, owner: "june", strength: 0.6 });
  const brS = BP.breath(mouthOf(ps, P.S.k, -0.3), -20, P.S.k, t, { start: 23, owner: "sam", strength: 0.55 });
  return K.frame(v, t, { hall: HALL, door: { bolt: 1, chain: "on", open: 0 }, win: { prints: { grow: lerp(1, 0.6, clamp((t - T12) / 1.4)), n: 4 } }, heads, inside: [{ svg: pair, pre: brJ, foot: [at.x, at.y] }], breath: brS });
}

export const shots = [{ shot: 10, draw: shot10 }, { shot: 11, draw: shot11 }, { shot: 12, draw: shot12 }];
