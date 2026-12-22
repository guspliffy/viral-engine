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

// ================================================================= SHOT 10
const T10 = 24.7, CUE_SCREAM = [24.78, 26.8], CUE_PRINTS = [24.8, 25.05, 25.3, 25.55];
// both heads: Sam's head turns into her side at 25.6 (screen yaw, 0.3 s)
const SAMHEAD = { t: 25.6 - T10 + 0.8 };                         // move clock = u + 0.8 (below)
const heads10b = (m) => (m >= SAMHEAD.t ? { j: null, s: lerp(-40, -80, sm((m - SAMHEAD.t) / 0.3)) } : null);

function shot10(t, x) {
  x.cap(400);
  const u = t - T10;
  // shake 8 px on every print (3 cycles, 6 f)
  let sh = 0; for (const c of CUE_PRINTS) { const d = t - c; if (d >= 0 && d < 0.2) sh += 8 * (1 - d / 0.2) * Math.sin(d * 2 * Math.PI * 15); }
  const v = { C: [208, 60, 132], yaw: 182, pitch: 0, F: lerp(2700, 2900, 1 - (1 - clamp((t - T10) / 1.2)) ** 3), cx: 600 + sh, cy: 960, cut: [] };
  const A = anchor(v, [52, 98], [66, 78], 185);
  // the jerk back at 24.78: 0.15 hh toward us in 4 f
  const jk = ease(t, CUE_SCREAM[0], 4 * FR);
  const at = { x: A.x, y: A.y + 0.15 * A.k * 0.6 * jk, k: A.k * (1 + 0.03 * jk) };
  const s = sib("holdTight", J, S, 0.8 + u, { yaw: 180, hold: 3, heads: heads10b });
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
  const br = BP.breath(mouthOf(pj, P.J.k, -1), -90, P.J.k, t, { start: 0, owner: "june" }) + BP.breath(mouthOf(ps, P.S.k, 1), -90, P.S.k, t, { start: 23, owner: "sam" });
  return K.frame(v, t, { hall: HALL, door: { bolt: 1, chain: "on", open: 0 }, win, heads, porch: [B.svg], inside: [{ svg: pair, foot: [at.x, at.y] }], breath: br });
}

export const shots = [{ shot: 10, draw: shot10 }];
