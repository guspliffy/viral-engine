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
import { walkTo } from "../../../../tools/svg2d/lib/folklore/stock/feet.mjs";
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
const AG = actor(girl, { dir: 1 }), AD = actor(dad, { dir: 1 }), ADm = actor(dad, { dir: -1 }), AN0 = actor(gran, { dir: -1 }), AN1 = actor(gran, { dir: 1 });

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
const homeO = (extra) => ({ futons: 1, boards: 1, lamp: 1, lived: 1, ...(extra.corner ? { cornerLayer: "back" } : {}), ...extra });
const wrapUp = (S, t, faces) => S.light + air({ x: 540, y: 960, r: 1, a: 0, faces }) + KLK.grade() + KLK.vignette() + KLK.grain(Math.round(t * 30));
const clipOut = (S, id, inner, wall = false) => {   // frame minus the wedge (floor polygon; + wall polygon for a body): the wedge is drawn in S.back, a body clipped by it is swallowed, the thread stays visible over the wall part
  const poly = (a) => "M" + a.map((p) => f1(p[0]) + "," + f1(p[1])).join(" L") + " Z";
  return `<clipPath id="${id}"><path clip-rule="evenodd" d="M-200,-200 H1300 V2200 H-200 Z ${poly(S.corner.floor)}${wall ? " " + poly(S.corner.wall) : ""}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
};
const shake = (t, at, amp = 10) => { const f = (t - at) * 30; if (f < 0 || f >= 4) return [0, 0]; return [amp * (f % 2 < 1 ? 1 : -1) * (1 - f / 4), 0.3 * amp * Math.sin(f * 2.4)]; };

// Sol 25: the dark edge in FRONT of her (drawn after her, before the father): the wedge floor polygon copied back along her pull direction in 6 soft steps, so her feet, then shins, then hips
// dim as they near the black and go out in it (the wedge itself swallows her through clipOut / S.mid)
const penumbra = (S, fd, kG, id) => {
  const poly = (a, dx, dy) => "M" + a.map((p) => f1(p[0] + dx) + "," + f1(p[1] + dy)).join(" L") + " Z";
  let g = ""; for (let i = 1; i <= 6; i++) g += `<path d="${poly(S.corner.floor, -fd[0] * 0.3 * kG * i, -fd[1] * 0.3 * kG * i)}" fill="#0a0b1a" opacity="${f1(0.16 + 0.015 * (6 - i))}"/>`;
  return `<defs><filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${f1(0.25 * kG)}"/></filter></defs><g filter="url(#${id})">${g}</g>`;
};

// the sleeping grandma on her futon (shots 30-31 only: G "on"); pillow px = head centre
function granFuton(view, t) {
  const q = pj(view, [7730, 4880, 58]), s = futonLie(AN1, t, { k: q.k, pillow: [q.x, q.y], dir: 1, view: "above", quilt: "rust", eyes: "shut" });
  return drawFuton(gran, s);
}

// the axe held by the father (JP held / strike), drawn from the hand's own grip
const axeSpec = (kcm, state) => JP.holdSpec("axe", kcm, { state, dir: 1 });

// ------------------------------------------------------------------ the dragged girl (30, 31A, 31B share one chain)
const TH_FOOT = () => 1.02 * (AG.P.thigh + AG.P.shin);
const CLAW = 1.2;                 // s per claw cycle (Sol 24: a hand braced, the other reaching, two cycles over the 2.4 s drag; the lib default 16 f was a blur at this size)
const SPEED = 1.6;                 // hh/s (spec)
function girlChain(view, S, kG) {
  // spec: feet start (7640, 4690) and reach the wedge edge at u 2.40 at 1.6 hh/s: the lib's wedge (reach 178 cm) already covers that start, so the
  // chain is built backwards from the edge: feet at the first wedge-floor edge on the ray from the apex, start = 1.6 hh/s x 2.4 s behind it (re-measured, reported)
  const f0 = pj(view, GIRL0), c = pj(view, CORNER_P);
  const h = Math.atan2(c.y - f0.y, c.x - f0.x) / D2R, fd = [Math.cos(h * D2R), Math.sin(h * D2R)];
  let sd = 0; while (sd < 900 && pip([c.x - fd[0] * (sd + 1), c.y - fd[1] * (sd + 1)], S.corner.floor)) sd++;
  const edge = [c.x - fd[0] * (sd + 4), c.y - fd[1] * (sd + 4)];
  const pelE = [edge[0] - fd[0] * TH_FOOT() * kG, edge[1] - fd[1] * TH_FOOT() * kG];
  const pel0 = [pelE[0] - fd[0] * SPEED * (DRAG_U) * kG, pelE[1] - fd[1] * SPEED * (DRAG_U) * kG];
  return { h, fd, pel0, edge, pelE };
}
const DRAG_U = 2.4;

// ------------------------------------------------------------------ shot 30
const DAD_DX = 3.1;   // hh he scrambles toward the girl (the old run's travel)
// Sol 23: walkTo (stock feet.mjs): every stance boot stays fixed on the tatami while his hips travel over it; the clip is longer than the shot (min 3.48 s for 4 quick steps),
// so the shot plays its LAST 2.4 s (it starts mid-scramble) and ends in the rest stand at his spot (DADEND)
function dadRun(view, t, x, kD, endPx) {
  const W = walkTo(AD, { ...AD.rest(0), x: -DAD_DX }, 0, { dur: x.t1 - x.t0 }), C = carry(AD, [W], "R", axeSpec(kD / 25.5, "held")), c0 = Math.max(0, W.dur - (x.t1 - x.t0));
  const s = C.play(c0 + clamp(t - x.t0, 0, x.t1 - x.t0)), sE = C.play(W.dur);
  const probe0 = { x: 0, y: endPx.y, k: kD, yaw: sE.yaw, on: "floor" };
  const hips = quiet(() => { const L = TH.limbsOf(dad, sE.pose, probe0); return (L.legL.hip[0] + L.legR.hip[0]) / 2; });
  const at = { x: endPx.x - hips - sE.x * kD + s.x * kD, y: endPx.y, k: kD, yaw: s.yaw, on: "floor" };
  return { s, at, C };
}
function draw30(t, x) {
  const u = t - x.t0, view = WIDE();
  begin(0.95);
  const S = JH.joroHome(view, t, homeO({ pendant: 0, glow: 0.6, corner: 1, threat: 0.95, quilts: { F: "empty", K: "empty", G: "on" } }));
  const g0 = pj(view, GIRL0), kG = g0.k, kD = pj(view, DADEND).k, dEnd = pj(view, DADEND);
  const ch = girlChain(view, S, kG);
  const sg = dragFeetFirst(AG, t, { k: kG, view: "above", heading: ch.h, x: ch.pel0[0], pelY: ch.pel0[1], speed: SPEED, t0: x.t0, expr: "scream", period: CLAW });
  const D = dadRun(view, t, x, kD, dEnd);
  D.s.pose.expr = { state: "fear" };
  const limb = TH.ankleOf(girl, sg.pose, "L", sg.at), ctc = pj(view, CTC), top = [ctc.x, ctc.y];
  const lowP = TH.loopHead(top, limb), nr = [lowP[0] + (top[0] - lowP[0]) / Math.hypot(top[0] - lowP[0], top[1] - lowP[1]) * 10, lowP[1] + (top[1] - lowP[1]) / Math.hypot(top[0] - lowP[0], top[1] - lowP[1]) * 10];
  const loops = TH.thread([nr, lowP], "loops", t, { around: limb, turns: 3, wind: 1, k: 3, hh: kG, threat: 1 });
  let svg = S.back + S.paper;
  svg += granFuton(view, t);
  svg += clipOut(S, "p3a30c", loops.back + drawDrag(girl, sg), true) + loops.front;
  svg += penumbra(S, ch.fd, kG, "p3aPen30");
  svg += TH.thread([top, TH.loopHead(top, limb)], "taut", t, { k: 3, hh: kG, threat: 1 });
  svg += drawStock(dad, D.s.pose, D.at);
  svg += D.C.hold(dad, D.s, D.at).svg;
  svg += S.mid + S.front;
  const hd = headOf("dad"); if (hd) x.face(hd[0], hd[1], 0.5 * kD);
  const hg = headOf("girl"); if (hg) x.face(hg[0], hg[1], 0.5 * kG);
  void u;
  return svg + wrapUp(S, t, faceBoxes());
}


// ------------------------------------------------------------------ shot 31
const TUP = 0.43, TIMPACT = 1.10, UFEET = 0.15, UWAIST = 0.50;   // uA beats (spec)
const SIDE_STRIKE = "R";
const wedgeEdge = (view, S, kG) => {
  const f0 = pj(view, GIRL0), c = pj(view, CORNER_P), h = Math.atan2(c.y - f0.y, c.x - f0.x) / D2R, fd = [Math.cos(h * D2R), Math.sin(h * D2R)];
  let sd = 0; while (sd < 900 && pip([c.x - fd[0] * (sd + 1), c.y - fd[1] * (sd + 1)], S.corner.floor)) sd++;
  const edge = [c.x - fd[0] * (sd + 4), c.y - fd[1] * (sd + 4)];
  return { h, fd, edge, pelE: [edge[0] - fd[0] * TH_FOOT() * kG, edge[1] - fd[1] * TH_FOOT() * kG] };
};
// 31A girl: feet reach the wedge edge at uA 0.15, the pelvis at 0.50 (speed = the leg length over 0.35 s), then she stops
function girlA(view, S, t, x, kG) {
  const w = wedgeEdge(view, S, kG), SA = TH_FOOT() / (UWAIST - UFEET), tStop = x.t0 + UWAIST;
  const pel0 = [w.pelE[0] - w.fd[0] * SA * UFEET * kG, w.pelE[1] - w.fd[1] * SA * UFEET * kG], pelS = [w.pelE[0] + w.fd[0] * SA * (UWAIST - UFEET) * kG, w.pelE[1] + w.fd[1] * SA * (UWAIST - UFEET) * kG];
  const base = { k: kG, view: "above", heading: w.h, t0: x.t0, expr: "fear", period: CLAW };
  const s = t < tStop ? dragFeetFirst(AG, t, { ...base, x: pel0[0], pelY: pel0[1], speed: SA }) : dragFeetFirst(AG, t, { ...base, x: pelS[0], pelY: pelS[1], speed: 0 });
  return { s, w, pelS };
}
function axeHead(r, kcm) { const a = r.rot * D2R; return [r.x + kcm * (66 * Math.sin(a) + 10 * Math.cos(a)), r.y + kcm * (-66 * Math.cos(a) + 10 * Math.sin(a))]; }

function frame31A(t, x) {
  const u = t - x.t0, view = CORNER();
  begin(0.95);
  const S = JH.joroHome(view, t, homeO({ pendant: 0, glow: 0.6, corner: 1, threat: 0.95, quilts: { F: "empty", K: "empty", G: "on" } }));
  const kG = pj(view, GIRL0).k, dE0 = pj(view, DADEND), kD = dE0.k, kcm = kD / 25.5, dE = { ...dE0, x: dE0.x + 100 };   // D17: his spot 100 px to screen right so the blade meets the line at impact
  const { s: sg, pelS, w } = girlA(view, S, t, x, kG);
  const SK = ADm.strike(), st = play(Math.max(0, u - TUP), SK), at = { x: dE.x + st.x * kD, y: dE.y, k: kD, yaw: st.yaw, on: "floor" };
  st.pose.expr = { state: u < 0.9 ? "stern" : "fear" };
  const ax = holdProp(dad, st.pose, at, SIDE_STRIKE, axeSpec(kcm, "strike"));
  // the chop point: the line's point at the axe head's height at impact
  const stI = play(TIMPACT - TUP, SK), atI = { x: dE.x + stI.x * kD, y: dE.y, k: kD, yaw: stI.yaw, on: "floor" }, headI = quiet(() => axeHead(holdProp(dad, stI.pose, atI, SIDE_STRIKE, axeSpec(kcm, "strike")), kcm));   // quiet: the impact ghost must not log a second axe (GRIP_GAP / PROP_POP)
  const limb = TH.ankleOf(girl, sg.pose, "L", sg.at), ctc = pj(view, CTC), top = [ctc.x, ctc.y], low = TH.loopHead(top, limb);
  const snapU = clamp((headI[1] - top[1]) / (low[1] - top[1]), 0.05, 0.95);
  const nr = (top_, low_) => { const d = [top_[0] - low_[0], top_[1] - low_[1]], l = Math.hypot(d[0], d[1]) || 1; return [low_[0] + d[0] / l * 10, low_[1] + d[1] / l * 10]; };
  const loops = TH.thread([nr(top, low), low], "loops", t, { around: limb, turns: 3, wind: 1, k: 3, hh: kG, threat: 1 });
  const line = TH.thread([top, low], "snap", t, { k: 3, hh: kG, threat: 1, snapAt: x.TIM.cues.twang.find((q) => Math.abs(q[0] - 70.25) < 0.01)?.[0] ?? 70.25, snapU, pluckAt: 70.25 });
  let svg = S.back + S.paper + granFuton(view, t);
  svg += clipOut(S, "p3a31c", loops.back + drawDrag(girl, sg) + loops.front, true);
  svg += penumbra(S, w.fd, kG, "p3aPen31");
  svg += drawStock(dad, st.pose, at) + ax.svg;
  svg += S.mid;
  svg += clipOut(S, "p3a31e", line);
  svg += S.front;
  const hd = headOf("dad"); if (hd) x.face(hd[0], hd[1], 0.5 * kD);
  const hg = headOf("girl"); if (hg) x.face(hg[0], hg[1], 0.5 * kG);
  const [dx, dy] = shake(t, 70.25, 10);
  return `<g transform="translate(${f1(dx)} ${f1(dy)})">${svg}</g>` + wrapUp(S, t, faceBoxes());
  void pelS;
}

function frame31B(t, x) {
  const cutT = x.cut[0] ?? 70.55, uB = t - cutT, tA = x.t0 + UWAIST, viewA = CORNER();
  begin(0.95);
  // A at its stop frame gives the screen points; the framing is reframe(H-CORNER, sc, her hands' plan point, (540, 1200))
  const SA0 = (resetIds(), JH.joroHome(viewA, tA, homeO({ pendant: 0, glow: 0.6, corner: 1, threat: 0.95, quilts: { F: "empty", K: "empty", G: "on" } })));
  const kGA = pj(viewA, GIRL0).k, dA = pj(viewA, DADEND), kDA = dA.k;
  const A0 = girlA(viewA, SA0, tA, { t0: x.t0 }, kGA), P = onFloor(viewA, A0.s.handsAt, 35);
  const sc = Math.min(1.8, 130 / kDA), view = reframe(viewA, sc, P, [540, 1200]);
  const m = (p) => [(p[0] - A0.s.handsAt[0]) * sc + 540, (p[1] - A0.s.handsAt[1]) * sc + 1200];
  begin(0.95);
  const S = JH.joroHome(view, t, homeO({ pendant: 0, glow: 0.6, corner: 1, threat: 0.95, quilts: { F: "empty", K: "empty", G: "on" } }));
  const kG = kGA * sc, kD = kDA * sc, kcm = kD / 25.5, dE = [540 - 2.3 * kD, 1200 + 3.3 * kD];   // spot 0.9 hh right of the spec (3.2): at 3.2 reachTo flips his L elbow side (the shoulder-wrist line crosses 20 deg off vertical) at 71.64, a 175 px pop; at 2.3 the line never crosses (D18)   // B: he kneels beside her hands (spot re-placed on the cut: his hands must reach her wrists in the picture plane)
  // father: kneeling (one knee, held), both hands reachTo her wrists
  const kst = ADm.kneel().at(1.8);
  function girlB(hands, tt = t) {
    const pel = m(A0.pelS), base = { k: kG, view: "above", heading: A0.w.h, x: pel[0], pelY: pel[1], speed: 3.13, t0: cutT, reverseAt: 0, revDur: 0.35, expr: "fear" };
    return dragFeetFirst(AG, tt, hands ? { ...base, handsTo: hands } : base);
  }
  // pass 1: her hands where her own pull puts them; his grips go to those points (reachTo, both hands); pass 2: her wrists go to his grips (handsTo)
  const s1 = girlB(), gg = gripsOf(girl, s1.pose, s1.at), off = [(gg.L[0] - s1.wrist.L[0] + gg.R[0] - s1.wrist.R[0]) / 2, (gg.L[1] - s1.wrist.L[1] + gg.R[1] - s1.wrist.R[1]) / 2];
  const sFin = girlB(undefined, x.t1 ?? cutT + 1.2), ggF = gripsOf(girl, sFin.pose, sFin.at), leftIsL = ggF.L[0] <= ggF.R[0];   // D18: which of her wrists his L hand takes comes from the FINISHED pose (a fixed side), not the moving target
  const dad_k = kD, tgt = (S_) => () => { const w = (S_ === "L") === leftIsL ? gg.L : gg.R; return [(w[0] - dE[0]) / dad_k, (dE[1] - w[1]) / dad_k]; };
  const ro = { t: uB, t0: 0.05, ramp: 0.25, step: false, pose: "hold" };
  let sd = reachTo(ADm, kst, "L", tgt("L"), ro); sd = reachTo(ADm, sd, "R", tgt("R"), ro);
  const atD = { x: dE[0] + sd.x * kD, y: dE[1], k: kD, yaw: sd.Y ?? sd.yaw, on: "floor" }, grips = gripsOf(dad, sd.pose, atD);
  const sg = uB > 0.3 && grips.L && grips.R ? girlB([(grips.L[0] + grips.R[0]) / 2 - off[0], (grips.L[1] + grips.R[1]) / 2 - off[1]]) : s1;
  sd.pose.expr = { state: "fear" };
  const limb = TH.ankleOf(girl, sg.pose, "L", sg.at), ctc = pj(view, CTC), top = [ctc.x, ctc.y], low = TH.loopHead(top, limb);
  const nr = (top_, low_) => { const d = [top_[0] - low_[0], top_[1] - low_[1]], l = Math.hypot(d[0], d[1]) || 1; return [low_[0] + d[0] / l * 10, low_[1] + d[1] / l * 10]; };
  const loops = TH.thread([nr(top, low), low], "loops", t, { around: limb, turns: 3, wind: 1, k: 3, hh: kG, threat: 1 });
  const line = TH.thread([top, low], "snap", t, { k: 3, hh: kG, threat: 1, snapAt: 70.25, snapU: 0.5, floor: low[1] + 8 });
  // the sandal: her near foot, only once it is out of the wedge
  const fp = JP.footPoints(girl, sg.pose, sg.at, "L"), out = fp && !pip(fp.ball, S.corner.floor) && !pip(fp.heel, S.corner.floor);
  let svg = S.back + S.paper + granFuton(view, t);
  svg += clipOut(S, "p3a31f", loops.back + drawDrag(girl, sg) + loops.front, true);
  if (out) svg += JP.prop("sandal", fp.ball[0], fp.ball[1], kG / 25.5, { state: "onFoot", wet: 1, dir: 1, foot: fp, pitch: 0 }, t);
  svg += drawStock(dad, sd.pose, atD);
  svg += S.mid;
  svg += clipOut(S, "p3a31d", line);
  svg += S.front;
  const hd = headOf("dad"); if (hd) x.face(hd[0], hd[1], 0.5 * kD);
  const hg = headOf("girl"); if (hg) x.face(hg[0], hg[1], 0.5 * kG);
  void kcm;
  return svg + wrapUp(S, t, faceBoxes());
}
function draw31(t, x) { return t < (x.cut[0] ?? 70.55) ? frame31A(t, x) : frame31B(t, x); }


// ------------------------------------------------------------------ shots 32 + 33 (relit; the pair at FK, grandma at GK)
const LATE = 0.25;   // Sol 26: the dark holds 0.25 s more while her hand closes on the cord and pulls it down (cord 0.10 -> 0.35), THEN the light (u 0.38 + 3 f, flicker 0.55); the cut stays
const lampAt = (u) => {   // pendant 0 -> 1 over 3 f at u 0.13 + LATE, one 2-f flicker to 0.6 at u 0.30 + LATE
  let p = clamp((u - 0.13 - LATE) / 0.1);
  if (u >= 0.30 + LATE && u < 0.30 + LATE + 2 / 30) p = 0.6;
  return p;
};
const cordAt = (u) => { const pull = ease((u - 0.10) / (0.1 + LATE)); return u < 0.30 + LATE ? pull : lerp(1, 0.67, ease((u - 0.30 - LATE) / 0.3)); };
const rel = (view, t, o) => JH.joroHome(view, t, homeO({ glow: 0, corner: 0.6, cordLen: 25, quilts: { F: "empty", K: "empty", G: "empty" }, ...o }));
const KNEEL_T = 2.6;   // the elder's kneel held (both knees)

function grandmaAt(S, view, t, x, o = {}) {
  const AN = o.right ? AN1 : AN0;   // grandma kneels at GK, LEFT hand on the bead (reachTo, no step); o.chest: R hand at her chest
  const g0 = pj(view, GK), k = g0.k, base = AN.kneel().at(KNEEL_T), g = o.side ? { ...g0, x: g0.x + (g0.x <= S.at.pullEnd.x ? -1 : 1) * o.side * k / 25.5 } : g0, bead = () => { const b = S.at.pullEnd; return [(b.x - g.x) / k, (g.y - b.y) / k]; };   // o.side (cm): her spot that far to the side away from the bead (D19)
  let st = reachTo(AN, base, "L", bead, { t, t0: -10, ramp: 0.4, step: false, pose: "hold" });
  if (o.chest) {
    const at0 = { x: g.x + st.x * k, y: g.y, k, yaw: st.Y, on: "floor" }, L = quiet(() => TH.limbsOf(gran, st.pose, at0)), sh = [(L.armL.shoulder[0] + L.armR.shoulder[0]) / 2, (L.armL.shoulder[1] + L.armR.shoulder[1]) / 2];
    st = reachTo(AN, st, "R", () => [(sh[0] - g.x) / k, (g.y - (sh[1] + 0.7 * k)) / k], { t, t0: -10, ramp: 0.4, step: false, pose: "hold", touch: { id: "gran" } });
  }
  return { st, at: { x: g.x + st.x * k, y: g.y, k, yaw: st.Y, on: "floor" }, k };
}
const lit = (S, pend, person, pose, at) => (pend > 0 ? bodyLight(person, pose, at, { from: [(S.at.bulb ?? S.at.pendant).x, (S.at.bulb ?? S.at.pendant).y], col: KLK.E.pendant, a: 0.30 * pend }) : "");

function pairAt(view, t, tt) {   // father + girl at FK: embrace kneel (yaw 35) from tt, clutch from its end
  const f = pj(view, FK), ph = tt < 1.8 ? "kneel" : "clutch", sE = embrace(AD, AG, ph === "kneel" ? Math.max(0, tt) : tt - 1.8, { phase: ph, yaw: 35 });
  const kK = 0.94 * f.k, atF = { x: f.x + sE.F.x * f.k, y: f.y, k: f.k, yaw: sE.F.yaw, on: "floor" }, atK = { x: f.x + sE.K.x * kK, y: f.y, k: kK, yaw: sE.K.yaw, on: "floor" };
  return { sE, f, kK, atF, atK };
}
const nearFoot = (P) => { const a = JP.footPoints(girl, P.sE.K.pose, P.atK, "L"), b = JP.footPoints(girl, P.sE.K.pose, P.atK, "R"); return a.heel[1] >= b.heel[1] ? { fp: a } : { fp: b }; };

function room(view, t, x, u, extra = {}) {
  const pend = extra.pend, cord = extra.cord;
  begin(lerp(0.95, -0.3, pend));
  const S = rel(view, t, { pendant: pend, cord, glow: 0.6 * (1 - pend), threat: lerp(0.95, -0.3, pend) });
  const bu = pj(view, BULB_FLOOR);
  let svg = S.back + S.paper;
  if (pend > 0) svg += floorPool({ x: bu.x, y: bu.y, rx: 330 * bu.s, col: KLK.E.pendant, a: 0.5 * pend });
  const ax = pj(view, AXE);
  svg += JP.prop("axe", ax.x, ax.y, ax.s, { state: "lying", dir: 1 }, t);
  return { S, svg };
}
const sandalOn = (P, t) => { const { fp } = nearFoot(P); return JP.prop("sandal", fp.ball[0], fp.ball[1], P.kK / 25.5, { state: "onFoot", wet: 1, dir: 1, foot: fp, pitch: 0 }, t); };

function draw32(t, x) {
  const u = t - x.t0, view = WIDE(), pend = lampAt(u), R = room(view, t, x, u, { pend, cord: cordAt(u) }), S = R.S;
  const P = pairAt(view, t, u + 0.4);
  let svg = R.svg;
  const G = grandmaAt(S, view, t, x);
  G.st.pose.expr = { state: "tearful" };
  svg += drawEmbrace(dad, girl, P.sE, { x: P.f.x, y: P.f.y, k: P.f.k });
  svg += sandalOn(P, t);
  svg += lit(S, pend, dad, P.sE.F.pose, P.atF) + lit(S, pend, girl, P.sE.K.pose, P.atK);
  svg += drawStock(gran, G.st.pose, G.at) + lit(S, pend, gran, G.st.pose, G.at);
  svg += S.mid + S.front;
  for (const [o, k] of [["dad", P.f.k], ["girl", P.kK], ["gran", G.k]]) { const h = headOf(o); if (h) x.face(h[0], h[1], 0.5 * k); }
  return svg + wrapUp(S, t, faceBoxes());
}

function draw33(t, x) {
  const u = t - x.t0, view = V33, tk = x.talk("L17", t);
  const tkS = x.word("L17", "takes"), tug = Math.sin(Math.PI * clamp((t - tkS) / 0.2));   // a 2 cm tug on "takes"
  const R = room(view, t, x, u, { pend: 1, cord: 0.67 + 0.33 * tug }), S = R.S;
  let svg = R.svg;   // the pair at FK is out of V33's read (heads off the right edge): not drawn here
  const G = grandmaAt(S, view, t, x, { chest: true, right: true, side: 25 });
  const hs = x.word("L17", "Or"), he = x.wordEnd("L17", "takes") ?? hs + 0.87, shake = t >= hs && t <= he ? 4 * Math.sin(2 * Math.PI * 2 * (t - hs) / (he - hs)) : 0;
  G.st.pose.head = { ...(G.st.pose.head ?? {}), yaw: (G.st.pose.head?.yaw ?? 0) + shake };
  G.st.pose.expr = tk > 0.03 ? { state: "tearful", talk: tk } : { state: "tearful" };
  svg += drawStock(gran, G.st.pose, G.at) + lit(S, 1, gran, G.st.pose, G.at);
  svg += S.mid + S.front;
  const h = headOf("gran"); if (h) x.face(h[0], h[1], 0.5 * G.k);
  return svg + wrapUp(S, t, faceBoxes());
}

export const shots = [{ shot: 30, draw: draw30 }, { shot: 31, draw: draw31 }, { shot: 32, draw: draw32 }, { shot: 33, draw: draw33 }];
