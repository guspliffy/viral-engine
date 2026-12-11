// Jorogumo board slice p3a = shots 30-33 (I11: the drag to the black corner, the chop and the rescue, the lamp relit, grandma begging him to tell).
// SHOT-SPEC-P3.md lines 15-71 + SLICES.md rules + LIB-NOTES.md (boards 1 / lamp 1 / lived 1 in every act 3 view; girl quilt "girl"; embrace yaw 35).
// Exports shots = [{ shot, draw(t, x) }]; draw returns the whole frame body, the board adds root, defs, captions.
//   30 H-WIDE, moon blue, lamp off: the girl dragged feet first to the black corner, the father runs after her, the thread from her ankle up to the NE ceiling corner.
//   31 A H-CORNER (69.15-70.55): she goes waist-deep into the wedge, he chops the thread (TWANG 70.25).  B (70.55-71.75) reframe: he kneels, grips her wrists, pulls her out.
//   32 H-WIDE relit: grandma pulls the cord (lamp on), the father gathers the girl (embrace kneel -> clutch at FK), the wet sandal on her foot.
//   33 V33: grandma on her knees at the lamp, crying, L17.
// Frame order home: S.back -> S.paper -> floorPool -> floor props -> people -> thread back/front -> S.mid (wedge) -> S.front -> S.light -> air -> grade -> vignette -> grain.
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KLK from "../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as JH from "../../../../tools/svg2d/lib/legend-joro-home.mjs";
import * as JP from "../../../../tools/svg2d/lib/legend-joro-props.mjs";
import * as TH from "../../../../tools/svg2d/lib/legend-joro-thread.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds, drawStock } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { futonLie, drawFuton, dragFeetFirst, drawDrag } from "../../../../tools/svg2d/lib/folklore/stock/lie.mjs";
import { embrace, drawEmbrace } from "../../../../tools/svg2d/lib/folklore/stock/embrace.mjs";
import { reachTo, holdProp, carry } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { floorPool, bodyLight, air, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const D2R = Math.PI / 180;
const f1 = (v) => (+v).toFixed(1);

const girl = preset("girl-palenight", { owner: "girl" });
const dad = preset("man-woodcutter", { owner: "dad" });
const gran = preset("granny-kappogi", { owner: "gran" });
const AG = actor(girl, { dir: 1 }), AD = actor(dad, { dir: 1 }), AN = actor(gran, { dir: -1 });

// ------------------------------------------------------------------ views, spots, plan points (spec; cm)
const WIDE = () => JH.VIEWS["H-WIDE"] ?? KW.VIEWS["H-WIDE"];
const CORNER = () => JH.VIEWS["H-CORNER"] ?? KW.VIEWS["H-CORNER"];
const V33 = { C: [7410, 4680, 160], yaw: 1.5, pitch: 7.8, F: 1680, cx: 873, cy: 1038 };
const reframe = (v, sc, P, px) => { const w = { ...v, F: v.F * sc }, q = KW.camera(w).project(P); return { ...w, cx: w.cx + px[0] - q.x, cy: w.cy + px[1] - q.y }; };
const GIRL0 = [7640, 4690, 35], CORNER_P = [7800, 4600, 35], DADEND = [7690, 4680, 35], CTC = [7790, 4415, 262];
const FK = [7520, 4720, 35], GK = [7640, 4640, 35], AXE = [7480, 4775, 35], BULB_FLOOR = [7600, 4650, 35];
const pj = (v, P) => { const q = KW.camera(v).project(P); return { x: q.x, y: q.y, k: q.s * 25.5, s: q.s }; };
const onFloor = (v, px, h = 35) => {   // screen px -> plan cm on the plane z = h
  const cam = KW.camera(v), th = v.yaw * D2R, pi = (v.pitch || 0) * D2R, C = v.C;
  const f = [Math.cos(th) * Math.cos(pi), Math.sin(th) * Math.cos(pi), -Math.sin(pi)], r = [-Math.sin(th), Math.cos(th), 0];
  const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
  const a = (px[0] - v.cx) / v.F, b = -(px[1] - v.cy) / v.F, d = [0, 1, 2].map((i) => f[i] + a * r[i] + b * u[i]), z = (h - C[2]) / d[2];
  void cam; return [C[0] + d[0] * z, C[1] + d[1] * z, h];
};

// ------------------------------------------------------------------ helpers
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__FOOTLOG", "__HEADLOG", "__SURFLOG", "__PROPLOG"];
function quiet(fn) {   // a throw-away draw / solve: every limb log is swapped for a local one, the real draw is the only one logged
  const keep = LOGS.map((g) => globalThis[g]); LOGS.forEach((g) => { if (globalThis[g] !== undefined) globalThis[g] = null; });
  globalThis.__HANDLOG = []; globalThis.__HEADLOG = [];
  try { return fn(globalThis); } finally { LOGS.forEach((g, i) => { globalThis[g] = keep[i]; }); }
}
const gripsOf = (person, pose, at) => quiet((g) => { drawStock(person, pose, at); const o = {}; for (const S of ["L", "R"]) o[S] = g.__HANDLOG.filter((e) => e.owner === `${person.owner}.${S}`).at(-1)?.grip; return o; });
const headOf = (owner) => globalThis.__HEADLOG?.filter?.((h) => h.owner === owner).at(-1)?.head;
const pip = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const begin = (th) => { resetIds(); KLK.resetIds(); KLK.mood(th); JP.look.mood(th); };
const homeO = (extra) => ({ futons: 1, boards: 1, lamp: 1, lived: 1, ...extra });
const wrapUp = (S, t, faces) => S.light + air({ x: 540, y: 960, r: 1, a: 0, faces }) + KLK.grade() + KLK.vignette() + KLK.grain(Math.round(t * 30));
const clipOut = (S, id, inner) => {   // frame minus the wedge (floor + wall polygons): what lies in the wedge is not drawn
  const poly = (a) => "M" + a.map((p) => f1(p[0]) + "," + f1(p[1])).join(" L") + " Z";
  return `<clipPath id="${id}"><path clip-rule="evenodd" d="M-200,-200 H1300 V2200 H-200 Z ${poly(S.corner.floor)} ${poly(S.corner.wall)}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
};
const shake = (t, at, amp = 10) => { const f = (t - at) * 30; if (f < 0 || f >= 4) return [0, 0]; return [amp * (f % 2 < 1 ? 1 : -1) * (1 - f / 4), 0.3 * amp * Math.sin(f * 2.4)]; };

// the sleeping grandma on her futon (shots 30-31 only: G "on"); pillow px = head centre
function granFuton(view, t) {
  const q = pj(view, [7730, 4880, 58]), s = futonLie(AN, t, { k: q.k, pillow: [q.x, q.y], dir: 1, view: "above", quilt: "rust", eyes: "shut" });
  return drawFuton(gran, s);
}

// the axe held by the father (JP held / strike), drawn from the hand's own grip
const axeSpec = (kcm, state) => JP.holdSpec("axe", kcm, { state, dir: 1 });

// ------------------------------------------------------------------ the dragged girl (30, 31A, 31B share one chain)
const TH_FOOT = () => 1.02 * (AG.P.thigh + AG.P.shin);
const SPEED = 1.6;                 // hh/s (spec)
function girlChain(view, S, t, x, kG) {
  const f0 = pj(view, GIRL0), c = pj(view, CORNER_P);
  const h = Math.atan2(c.y - f0.y, c.x - f0.x) / D2R, fd = [Math.cos(h * D2R), Math.sin(h * D2R)];
  const pel0 = [f0.x - fd[0] * TH_FOOT() * kG, f0.y - fd[1] * TH_FOOT() * kG - 0 * kG];
  return { h, fd, pel0 };
}

// ------------------------------------------------------------------ shot 30
function dadRun(view, t, x, kD, endPx) {
  const clip = AD.run(3), C = carry(AD, [clip], "R", axeSpec(kD / 25.5, "held")), c0 = 0.3, cE = c0 + (x.t1 - x.t0);
  const s = C.play(c0 + clamp(t - x.t0, 0, x.t1 - x.t0)), sE = C.play(cE);
  const probe0 = { x: 0, y: endPx.y, k: kD, yaw: sE.yaw, on: "floor" };
  const hips = quiet(() => { const L = TH.limbsOf(dad, sE.pose, probe0); return (L.legL.hip[0] + L.legR.hip[0]) / 2; });
  const at = { x: endPx.x - hips, y: endPx.y, k: kD, yaw: s.yaw, on: "floor" };
  return { s, at, C };
}
function draw30(t, x) {
  const u = t - x.t0, view = WIDE();
  begin(0.95);
  const S = JH.joroHome(view, t, homeO({ pendant: 0, glow: 0.6, corner: 1, threat: 0.95, quilts: { F: "empty", K: "empty", G: "on" } }));
  const g0 = pj(view, GIRL0), kG = g0.k, kD = pj(view, DADEND).k, dEnd = pj(view, DADEND);
  const ch = girlChain(view, S, t, x, kG);
  const sg = dragFeetFirst(AG, t, { k: kG, view: "above", heading: ch.h, x: ch.pel0[0], pelY: ch.pel0[1], speed: SPEED, t0: x.t0, expr: "scream" });
  const D = dadRun(view, t, x, kD, dEnd);
  D.s.pose.expr = { state: "fear" };
  const limb = TH.ankleOf(girl, sg.pose, "L", sg.at), ctc = pj(view, CTC), top = [ctc.x, ctc.y];
  const loops = TH.thread([top, TH.loopHead(top, limb)], "loops", t, { around: limb, turns: 3, wind: 1, k: 3, hh: kG, threat: 1 });
  let svg = S.back + S.paper;
  svg += granFuton(view, t);
  svg += loops.back + drawDrag(girl, sg) + loops.front;
  svg += TH.thread([top, TH.loopHead(top, limb)], "taut", t, { k: 3, hh: kG, threat: 1 });
  svg += drawStock(dad, D.s.pose, D.at);
  svg += D.C.hold(dad, D.s, D.at).svg;
  svg += S.mid + S.front;
  const hd = headOf("dad"); if (hd) x.face(hd[0], hd[1], 0.5 * kD);
  const hg = headOf("girl"); if (hg) x.face(hg[0], hg[1], 0.5 * kG);
  void u;
  return svg + wrapUp(S, t, faceBoxes());
}

export const shots = [{ shot: 30, draw: draw30 }];
