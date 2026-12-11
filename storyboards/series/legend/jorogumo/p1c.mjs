// Jorogumo, board slice p1c = shots 9-12 (SHOT-SPEC-P1.md lines 167-224 + Departure 20 of SHOT-SPEC-P3.md; LIB-NOTES wins where it differs). Exports shots = [{ shot, draw(t, x) }].
// 9 I5 the stump torn into the falls (F-STUMP) | 10 calm beat, the woman dim in the gap (F-FACE reframe) | 11 "Clever... clever." A F-LOW, B F-GAP push | 12 carry away, the pale hand takes the sandal (F-WIDE).
// Every px comes from FW.anchor / KW.camera of a view. Frames are heavy: stills only.
import * as FW from "../../../../tools/svg2d/lib/legend-joro-falls.mjs";
import * as JLK from "../../../../tools/svg2d/lib/legend-joro-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as TH from "../../../../tools/svg2d/lib/legend-joro-thread.mjs";
import * as JP from "../../../../tools/svg2d/lib/legend-joro-props.mjs";
import * as J from "../../../../tools/svg2d/lib/folklore/cast/jorogumo.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { embrace, drawEmbrace } from "../../../../tools/svg2d/lib/folklore/stock/embrace.mjs";
import { floorPool, bodyLight, air, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const E = JLK.E;
const reframe = (v, sc, P, px) => { const w = { ...v, F: v.F * sc }, q = KW.camera(w).project(P); return { ...w, cx: w.cx + px[0] - q.x, cy: w.cy + px[1] - q.y }; };
const pt = (v, P) => KW.camera(v).project(P);
const AN = FW.ANCHORS;
const wob = (u, a, f, ph) => a * Math.sin(u * f * 6.2832 + ph);
const shakeAt = (v, dx, dy) => ({ ...v, cx: v.cx + dx, cy: v.cy + dy });

let KEEP = null;
const begin = () => { KEEP = globalThis.__HEADLOG; if (!Array.isArray(KEEP)) globalThis.__HEADLOG = []; resetIds(); JLK.resetIds(); };
const faces = (x) => { for (const f of faceBoxes()) x.face(f.x, f.y, Math.max(f.rx, f.ry)); if (!Array.isArray(KEEP)) globalThis.__HEADLOG = KEEP; };
const finish = (t) => JLK.grade() + JLK.vignette() + JLK.grain(Math.round(t * 30));

const girl = preset("girl-redskirt", { owner: "girl" }), Ag = actor(girl, { dir: 1 });
const dad = preset("man-woodcutter", { owner: "dad" }), Ad = actor(dad, { dir: 1 });

// the woman far behind the falls at the gap: a dim shape (no face drawn at dim 1), hands per mode
function womanFar(v, t, mode, yaw = 0, extra = {}) {
  const gp = FW.anchor(v, "gap"), kw = gp.k;
  return J.drawJoro({ x: gp.x, y: gp.y + 7.3 * kw, k: kw, yaw, t, face: "sweet", dim: 1, hands: J.joroSpin(t, mode), ...extra }, { silent: true });
}
// the pair, embrace clutch at a plan point; yaw 35 * dir
function pair(v, P, dir, tt, o = {}) {
  const q = pt(v, P), k = Math.min(130, 25.5 * q.s) * (o.kMul ?? 1);
  const s = embrace(Ad, Ag, tt, { phase: "clutch", yaw: 35 * dir });
  return { s, q, k, svg: () => drawEmbrace(dad, girl, s, { x: q.x, y: q.y, k }) };
}

// ================================================================== SHOT 9 (15.35-17.50) I5: the stump torn into the falls
const V9 = FW.VIEWS["F-STUMP"];
const stumpEllipse = (v) => {
  const top = pt(v, [AN.stump[0], AN.stump[1], 60]), bot = pt(v, [AN.stump[0], AN.stump[1], 0]), a = pt(v, [AN.stump[0], AN.stump[1] - 45, 60]), b = pt(v, [AN.stump[0], AN.stump[1] + 45, 60]);
  return { c: [top.x, top.y], rx: 45 * top.s, ry: Math.abs(b.y - a.y) / 2, h: bot.y - top.y };
};
function stumpGoneAt(u) { return u < 0.10 ? 0 : u < 0.50 ? 0.05 * sm((u - 0.10) / 0.40) : u < 1.70 ? lerp(0.05, 1, (u - 0.50) / 1.20) : 1; }
function draw9(t, x) {
  begin();
  const u = t - x.t0, th = 1.0;
  let v = V9;
  if (u >= 0.50 && u <= 0.70) { const a = (u - 0.50) / 0.20, d = Math.sin(a * Math.PI) * 10; v = shakeAt(v, wob(u, d, 11, 0.4), wob(u, d, 9, 1.9)); }
  if (u >= 1.70 && u <= 1.85) { const a = (u - 1.70) / 0.15, d = Math.sin(a * Math.PI) * 6; v = shakeAt(v, wob(u, d, 11, 0.4), wob(u, d, 9, 1.9)); }
  const S = FW.pool(v, t, { dawn: 0, threat: th, stumpGone: stumpGoneAt(u), seed: 1 });
  const D = womanFar(v, t, "pause");
  const P = [AN.rockEdge[0] - 60, AN.rockEdge[1] + 40, 30];
  const pr = pair(v, P, 1, u + 2);
  const e = stumpEllipse(v), sl = TH.stumpLoops(e.c, e.rx, e.ry, e.h, 3), hh = 25.5 * pt(v, AN.stump).s;
  const tight = clamp((u - 0.05) / (4 / 30));
  const head = TH.loopHead(D.out, sl.around, { turns: 3 });
  const line = TH.thread([D.out, head], "tighten", t, { k: 5, hh, tight, pluckAt: [15.45], threat: 1 });
  const man = () => pr.svg();
  let svg = S.back + D.back + D.body + D.front + S.veil + S.mid;
  svg += floorPool({ x: pr.q.x, y: pr.q.y, rx: 260 * pr.k / 105, col: E.sun, a: 0.30 });
  svg += line + man();
  svg += FW.rings([], t) + S.front + S.light;
  faces(x);
  return svg + finish(t);
}

export const shots = [{ shot: 9, draw: draw9 }];
