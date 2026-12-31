// Jorogumo slice p2b: shots 22-25 (night 2, moonlight), 47.50-59.70 s at 1x. Spec: SHOT-SPEC-P2.md 69-123; rules SLICES.md.
//   22 (A gap / B genkan): the thread creeps in under the door, hooks the other sandal, drags it out through the gap
//   23 (A H-FATHER / B H-FUTONS): the father frozen on his futon, her voice through the gap; the ceiling thread over the girl
//   24 V24: grandma sits up, "You can tell me."   25 V25: he sits against the wall, the axe across his knees, eyes shut.
import * as KLK from "../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KH from "../../../../tools/svg2d/lib/legend-kuchi-home.mjs";
import * as JH from "../../../../tools/svg2d/lib/legend-joro-home.mjs";
import * as JP from "../../../../tools/svg2d/lib/legend-joro-props.mjs";
import * as TH from "../../../../tools/svg2d/lib/legend-joro-thread.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { futonLie, drawFuton } from "../../../../tools/svg2d/lib/folklore/stock/lie.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

const dad = preset("man-woodcutter", { owner: "dad" });
const girl = preset("girl-palenight", { owner: "girl" });
const gran = preset("granny-kappogi", { owner: "gran" });
const Ad = actor(dad, { dir: 1 }), Ak = actor(girl, { dir: 1 }), Agr = actor(gran, { dir: 1 });

const TH_NIGHT = 0.9, GLOW = 0.6;
const GAPP = [7600, 4400, 1.25];           // the door gap (plan cm)
const CT0 = [7600, 4860, 262], CT_H = 150;  // the ceiling thread, plan cm (H1 plant for 23-28)
const reframe = (v, sc, P, px) => { const w = { ...v, F: v.F * sc }, q = KW.camera(w).project(P); return { ...w, cx: w.cx + px[0] - q.x, cy: w.cy + px[1] - q.y }; };

// the set: moon night 2 (th 0.9, pendant 0, glow 0.6, bar 1); every act-3 view passes lamp / boards / lived
function setOf(view, t, quilts = { F: "on", K: "on", G: "on" }, futons = 1) {
  KLK.resetIds(); resetIds(); KLK.mood(TH_NIGHT);
  return JH.joroHome(view, t, { threat: TH_NIGHT, pendant: 0, glow: GLOW, bar: 1, candy: 0, futons, quilts, lamp: 1, boards: 1, lived: 1 });
}
const px = (S, P) => { const q = S.cam.project(P); return { x: q.x, y: q.y, kcm: q.s, k: 25.5 * q.s }; };
const closeFrame = (S, t, extra = "") => `${S.front}${extra}${S.light}${KLK.grade()}${KLK.vignette()}${KLK.grain(Math.round(t * 30))}`;

// the ceiling thread: from where she hangs down toward the girl's pillow, sways 1 cm (sine T 3 s)
function ceilingThread(S, t, hh) {
  const sw = Math.sin(2 * Math.PI * t / 3) * 1, a = S.cam.project([CT0[0] + sw, CT0[1], CT0[2]]), b = S.cam.project([CT0[0] + sw, CT0[1], CT_H]);
  return TH.thread([[a.x, a.y], [b.x, b.y]], "taut", t, { k: 4, hh, threat: 1, glintAt: 0.15 });
}

// the gap slit at a slanted view (Sol 20): KH.gapSliver paints the BOUNDING BOX of the slanted door foot (a bright block raised off the track);
// clip its hard part to the true 2.5 cm parallelogram on the track and ink its two edges
function slitHard(S) {
  const DR = KH.PLACE.DOOR, Y = KH.PLACE.YF, pj = (x, h) => S.cam.project([x, Y, h]);
  const q = [pj(DR.x0, 0), pj(DR.x1, 0), pj(DR.x1, DR.gap), pj(DR.x0, DR.gap)], pts = q.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const id = `p2bs${Math.round(S.cam.project([7600, Y, 0]).x)}_${Math.round(S.cam.project([7600, Y, 0]).y)}`;
  const w = Math.max(1.2, 0.12 * q[0].s);
  return `<clipPath id="${id}"><polygon points="${pts}"/></clipPath><g clip-path="url(#${id})">${KH.gapSliver({ S, part: "hard", candy: 0, glow: GLOW })}</g>`
    + `<path d="M${q[0].x.toFixed(1)},${q[0].y.toFixed(1)}L${q[1].x.toFixed(1)},${q[1].y.toFixed(1)}M${q[3].x.toFixed(1)},${q[3].y.toFixed(1)}L${q[2].x.toFixed(1)},${q[2].y.toFixed(1)}" stroke="#0b0f1c" stroke-width="${w.toFixed(1)}" opacity=".8" fill="none"/>`;
}

// the blink: eyes shut for 4 f at each time
const blink = (u, ts) => ts.some((b) => u >= b && u < b + 4 / 30);

// ---------------------------------------------------------------- shot 22
const HG = KW.VIEWS["H-GAP"];
function drawA22(t, x) {
  const u = t - x.t0, S = setOf(HG, t, { F: "on", K: "on", G: "on" }, 0);
  const q = px(S, GAPP), kc = q.kcm, speed = 22 * kc;
  const o0 = S.cam.project([7600, 4395, 1.25]), m = S.cam.project([7600, 4400, 1.25]), fl = S.cam.project([7600, 4450, 0]);
  const th = TH.thread([[o0.x, o0.y], [m.x, m.y], [fl.x, fl.y]], "creep", u, { k: 4, speed, len0: 6, hh: q.k, threat: 1, glintAt: 0.15 });
  return `${S.back}${S.paper}${KH.gapSliver({ S, part: "hard", candy: 0, glow: GLOW })}${th}${KH.gapSliver({ S, part: "spill", candy: 0, glow: GLOW })}${closeFrame(S, t)}`;
}

const GEN = JH.VIEWS["H-GENKAN"], GCAM = KW.camera(GEN);
const rp = (P) => { const q = GCAM.project(P); return [q.x, q.y]; };   // reference screen px (H-GENKAN as written)
const STEPP = [7520, 4585, 35], STEPF = [7520, 4580, 0], DOORX = 7590;
const K0 = GCAM.project(STEPP).s;
const POST0 = (() => { const c = rp(STEPP); return [c[0] + 7.5 * K0, c[1]]; })();
// the strap-end path in plan cm (a value of uB): at rest on the step until the hook (0.40), slides to the edge, drops at 0.60, crosses the genkan, out through the gap at 1.65
function pullPlan(uu) {
  if (uu <= 0.4) return STEPP;
  if (uu <= 0.6) { const e = sm((uu - 0.4) / 0.2); return [lerp(7520, 7524, e), lerp(4585, 4574, e), 35]; }
  if (uu <= 0.8) { const e = (uu - 0.6) / 0.2; return [lerp(7524, 7540, e), lerp(4574, 4528, e), 35 * (1 - e * e)]; }
  if (uu <= 1.65) { const e = (uu - 0.8) / 0.85; return [lerp(7540, DOORX - 14, e), lerp(4528, 4380, e), 0]; }
  return [DOORX - 14 + (uu - 1.65) * 20, 4380 - (uu - 1.65) * 125, 0];
}
const sandalSim = (uB) => {
  const p0 = rp(pullPlan(0));
  const pull = (q) => { const p = rp(pullPlan(q)); return [POST0[0] + p[0] - p0[0], POST0[1] + p[1] - p0[1]]; };
  const door = rp([DOORX, 4400, 0]);
  const svg = JP.prop("sandal", ...rp(STEPP), K0, { state: "drag", dir: 1, pull, floor: rp(STEPP)[1], pitch: 0.3, sill: { x: door[0] - 0.2 * K0, h: 3, dir: 1 } }, uB);
  return { svg, centre: [...JP.LAST.centre], post: [...JP.LAST.post] };
};
function drawB22(t, x) {
  const uB = clamp(t - x.cut[0], 0, 1.85);
  let sx = 0, nn = 0; for (let d = -0.3; d <= 0.3; d += 0.05) { sx += sandalSim(clamp(uB + d, 0, 1.85)).centre[0]; nn++; }
  const dx = clamp(540 - sx / nn, -400, 400), view = { ...GEN, cx: GEN.cx + dx };
  const S = setOf(view, t, { F: "on", K: "on", G: "on" }, 0);
  const sm0 = sandalSim(uB), post = [sm0.post[0] + dx, sm0.post[1]], C = [sm0.centre[0] + dx, sm0.centre[1]];
  const kc = S.cam.project(pullPlan(uB)).s, sc = kc / K0;
  const door = rp([DOORX, 4400, 0]), dl = [[-3000, 910 + (-3000 - 544) * 100 / 774], [4000, 910 + (4000 - 544) * 100 / 774]];
  const cid = `p2bc${Math.round(t * 30)}`, clip = `<clipPath id="${cid}"><polygon points="${dl[0][0] + dx},${dl[0][1]} ${dl[1][0] + dx},${dl[1][1]} ${dl[1][0] + dx},4000 ${dl[0][0] + dx},4000"/></clipPath>`;
  // sandal: sim in the reference frame at K0, scaled about its centre to the depth, shifted by the pan
  // the post after scaling about the centre
  const postS = [C[0] + sc * (post[0] - C[0]), C[1] + sc * (post[1] - C[1])];
  const g0 = S.cam.project([7600, 4400, 0]), sf = S.cam.project(STEPF), st35 = S.cam.project([7520, 4580, 35]);
  const gapP = [g0.x, g0.y + 1];
  let th = "";
  const hh = kc * 25.5;
  if (uB < 0.4) {
    const pts = [gapP, [sf.x, sf.y], [st35.x, st35.y], postS], L = TH.threadPath(pts, "creep", 99, { k: 4, speed: 1e4, hh }).len ?? 600, len0 = 0.12 * L;
    th = TH.thread(pts, "creep", uB, { k: 4, speed: (L - len0) / 0.4, len0, hook: sm((uB - 0.22) / 0.18), hh, threat: 1, glintAt: 0.15, });
  } else {
    const pts = uB < 0.8 ? [gapP, [sf.x, sf.y], postS] : [gapP, postS];
    if (Math.hypot(postS[0] - gapP[0], postS[1] - gapP[1]) > 8) th = TH.thread(pts, "taut", uB, { k: 4, sagTaut: 0, hh, threat: 1, glintAt: 0.15, pluckAt: 0.4, pluckDur: 0.3 });
  }
  const sandalG = `${clip}<g clip-path="url(#${cid})"><g transform="translate(${C[0] - sc * C[0]} ${C[1] - sc * C[1]}) scale(${sc})"><g transform="translate(${dx} 0)">${sm0.svg}</g></g></g>`;
  return `${S.back}${S.paper}${slitHard(S)}${sandalG}${th}${KH.gapSliver({ S, part: "spill", candy: 0, glow: GLOW })}${closeFrame(S, t)}`;
}

function draw22(t, x) { return t < x.cut[0] ? drawA22(t, x) : drawB22(t, x); }

// ---------------------------------------------------------------- shot 23
const FATHER_PX = 720;   // 23A pan (cx only): the head sits at x 720 so the axe 55 cm beside him (plan y) is in frame; the face still is   // H-FATHER by name puts his pillow at x -309 (off screen): panned so the head sits at x 400 (reported)
function draw23(t, x) {
  const u = t - x.t0, B = t >= x.cut[0];
  const view = B ? "H-FUTONS" : reframe(JH.VIEWS["H-FATHER"], 1, [7470, 4880, 50], [FATHER_PX, 1180]);
  const S = setOf(view, t);
  let g = `${S.back}${S.paper}`;
  const fa = px(S, [7470, 4880, 50]), gi = px(S, [7600, 4880, 50]), gr = px(S, [7730, 4880, 50]);
  const gapPx = px(S, GAPP);
  if (!B) {
    const st = futonLie(Ad, u, { k: fa.k, pillow: [fa.x, fa.y], quilt: "indigo", view: "side", eyes: blink(u, [1.2]) ? "shut" : "look", lookAt: [gapPx.x, gapPx.y] });
    g += KH.gapSliver({ S, part: "spill", candy: 0, glow: GLOW }) + drawFuton(dad, st);
    const ax = px(S, [7470 - 10, 4880 + 55, 28]);   // D13 (director): pillow + [-10, +55, 0] along the futon side, on the mat (z 28); +55 is the sign that lands in frame
    g += JP.prop("axe", ax.x, ax.y, ax.kcm, { state: "lying", dir: 1 }   /* blade in frame by his shoulder, the haft runs off to the left */, t);
    x.face(st.head[0], st.head[1], 0.5 * fa.k);
  } else {
    const uB = t - x.cut[0];
    const sD = futonLie(Ad, uB, { k: fa.k, pillow: [fa.x, fa.y], quilt: "indigo", view: "above34", eyes: "look", lookAt: [gapPx.x, gapPx.y] });
    const sK = futonLie(Ak, uB, { k: gi.k, pillow: [gi.x, gi.y], quilt: "girl", view: "above34", eyes: "shut" });
    const sG = futonLie(Agr, uB, { k: gr.k, pillow: [gr.x, gr.y], quilt: "rust", view: "above34", eyes: uB >= 1.6 ? "open" : "shut" });
    g += drawFuton(dad, sD) + drawFuton(girl, sK) + drawFuton(gran, sG) + ceilingThread(S, t, gi.k);
    x.face(sD.head[0], sD.head[1], 0.5 * fa.k); x.face(sK.head[0], sK.head[1], 0.5 * gi.k); x.face(sG.head[0], sG.head[1], 0.5 * gr.k);
  }
  return g + closeFrame(S, t);
}

// ---------------------------------------------------------------- shot 24
const V24 = { C: [7490, 4930, 95], yaw: -18.4, pitch: -3.4, F: 1150, cx: 641, cy: 1080 };
function draw24(t, x) {
  const u = t - x.t0, S = setOf(V24, t);
  const gr = px(S, [7730, 4880, 50]), gi = px(S, [7600, 4880, 50]);
  const tk = x.talk("L15", t);
  const stG = futonLie(Agr, u, { k: gr.k, pillow: [gr.x, gr.y], dir: -1, quilt: "rust", view: "above34", eyes: "open", sitUp: 0.2, sitDur: 18 / 30, expr: tk > 0.03 ? { state: "talk", talk: tk } : "fear" });
  const stK = futonLie(Ak, u, { k: gi.k, pillow: [gi.x, gi.y], dir: -1, quilt: "girl", view: "above34", eyes: "shut" });
  let g = `${S.back}${S.paper}${drawFuton(gran, stG)}${drawFuton(girl, stK)}${ceilingThread(S, t, gi.k)}`;
  x.face(stG.head[0], stG.head[1], 0.5 * gr.k); x.face(stK.head[0], stK.head[1], 0.5 * gi.k);
  return g + closeFrame(S, t);
}

// ---------------------------------------------------------------- shot 25
const V25 = { C: [7470, 5010, 100], yaw: -99.7, pitch: 0, F: 850, cx: 660, cy: 960 };
function draw25(t, x) {
  const u = t - x.t0, v = { ...V25, F: V25.F * lerp(1.0, 1.04, clamp(u / (x.t1 - x.t0))) };
  const S = setOf(v, t, { F: "empty", K: "on", G: "on" });
  const ws = px(S, [7330, 4790, 35]);
  const st = futonLie(Ad, u, { k: ws.k, pillow: [ws.x + 0.9 * ws.k, ws.y], mat: ws.y, quilt: "indigo", view: "side", wallSit: -10, sitUp: -10, wall: ws.x, axe: true, doze: 0.5, dozeDur: 10 / 30, dozeDeg: 25, eyes: u >= 0.55 ? "shut" : "open" });
  let g = `${S.back}${S.paper}${KH.gapSliver({ S, part: "hard", candy: 0, glow: GLOW })}${drawFuton(dad, st)}`;
  const spec = JP.holdSpec("axe", ws.kcm, { state: "lying", turn: false, rot0: 0 });   // Sol 21: the haft level across the knees
  g += holdProp(dad, st.pose, st.at, st.near, spec).svg;
  // the thread tip waiting in the gap (as 18, moon-lit): a short end lying just inside, wavering
  const g1 = S.cam.project(GAPP), g2 = S.cam.project([7600, 4445, 0]), gk = 25.5 * g1.s;
  g += TH.thread([[g1.x, g1.y], [g2.x, g2.y]], "creep", u, { k: 4, speed: 0, len0: Math.hypot(g2.x - g1.x, g2.y - g1.y) * 0.8, hh: gk, threat: 1, glintAt: 0.15 });
  g += KH.gapSliver({ S, part: "spill", candy: 0, glow: GLOW });
  x.face(st.head[0], st.head[1], 0.5 * ws.k);
  return g + closeFrame(S, t);
}

export const shots = [{ shot: 22, draw: draw22 }, { shot: 23, draw: draw23 }, { shot: 24, draw: draw24 }, { shot: 25, draw: draw25 }];
