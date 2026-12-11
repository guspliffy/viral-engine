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
import { air, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";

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
const closeFrame = (S, t, extra = "") => `${S.front}${extra}${S.light}${air({ x: 540, y: 960, r: 0, col: "#000", a: 0, faces: faceBoxes() })}${KLK.grade()}${KLK.vignette()}${KLK.grain(Math.round(t * 30))}`;

// the ceiling thread: from where she hangs down toward the girl's pillow, sways 1 cm (sine T 3 s)
function ceilingThread(S, t, hh) {
  const sw = Math.sin(2 * Math.PI * t / 3) * 1, a = S.cam.project([CT0[0] + sw, CT0[1], CT0[2]]), b = S.cam.project([CT0[0] + sw, CT0[1], CT_H]);
  return TH.thread([[a.x, a.y], [b.x, b.y]], "taut", t, { k: 4, hh, threat: 1, glintAt: 0.15 });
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

const GEN = JH.VIEWS["H-GENKAN"];
const SAND = { step: [7520, 4585, 35], foot: [7520, 4580, 0] };
function drawB22(t, x) {
  const uB = t - x.cut[0];
  // pan: keep the sandal at x 380-700 (cx follows the sandal's plan path, low-passed)
  const base = GEN, cq = KW.camera(base);
  const sandalPlan = (uu) => {   // plan cm of the strap point: on the step until the hook, slides to the edge, drops, crosses the genkan, out at the gap
    const e = clamp((uu - 0.4) / 1.25, 0, 1.2);
    return [lerp(7520, 7590, clamp((uu - 0.4) / 1.25)), lerp(4585, 4402, clamp((uu - 0.4) / 1.25)), uu < 0.6 ? 35 : 4];
  };
  let sx = 0, nn = 0; for (let d = -0.25; d <= 0.25; d += 0.05) { const p = sandalPlan(clamp(uB + d, 0, 1.85)), q = cq.project(p); sx += q.x; nn++; }
  const view = { ...base, cx: base.cx + (540 - sx / nn) };
  const S = setOf(view, t, { F: "on", K: "on", G: "on" }, 0);
  const sp = sandalPlan(uB), q = px(S, sp), gp = px(S, [7600, 4400, 0]);
  const sandal = JP.prop("sandal", q.x, q.y, q.kcm, { state: "drag", dir: -1, pull: () => [q.x, q.y], floor: q.y }, uB);
  return `${S.back}${S.paper}${KH.gapSliver({ S, part: "hard", candy: 0, glow: GLOW })}${sandal}${KH.gapSliver({ S, part: "spill", candy: 0, glow: GLOW })}${closeFrame(S, t)}`;
}

function draw22(t, x) { return t < x.cut[0] ? drawA22(t, x) : drawB22(t, x); }

// ---------------------------------------------------------------- shot 23
function draw23(t, x) {
  const u = t - x.t0, B = t >= x.cut[0];
  const view = B ? "H-FUTONS" : "H-FATHER";
  const S = setOf(view, t);
  let g = `${S.back}${S.paper}`;
  const fa = px(S, [7470, 4880, 50]), gi = px(S, [7600, 4880, 50]), gr = px(S, [7730, 4880, 50]);
  const gapPx = px(S, GAPP);
  if (!B) {
    const st = futonLie(Ad, u, { k: fa.k, pillow: [fa.x, fa.y], quilt: "indigo", view: "side", eyes: blink(u, [1.2]) ? "shut" : "look", lookAt: [gapPx.x, gapPx.y] });
    g += KH.gapSliver({ S, part: "spill", candy: 0, glow: GLOW }) + drawFuton(dad, st);
    const ax = px(S, [7405, 4790, 35]);
    g += JP.prop("axe", ax.x, ax.y, ax.kcm, { state: "lying" }, t);
    x.face(st.head[0], st.head[1], 0.5 * fa.k);
  } else {
    const uB = t - x.cut[0];
    const sD = futonLie(Ad, uB, { k: fa.k, pillow: [fa.x, fa.y], quilt: "indigo", view: "above", eyes: "look", lookAt: [gapPx.x, gapPx.y] });
    const sK = futonLie(Ak, uB, { k: gi.k, pillow: [gi.x, gi.y], quilt: "girl", view: "above", eyes: "shut" });
    const sG = futonLie(Agr, uB, { k: gr.k, pillow: [gr.x, gr.y], quilt: "rust", view: "above", eyes: uB >= 1.6 ? "open" : "shut" });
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
  const stG = futonLie(Agr, u, { k: gr.k, pillow: [gr.x, gr.y], quilt: "rust", view: "side", eyes: "open", sitUp: 0.2, expr: tk > 0.03 ? { state: "talk", talk: tk } : "fear" });
  const stK = futonLie(Ak, u, { k: gi.k, pillow: [gi.x, gi.y], quilt: "girl", view: "side", eyes: "shut" });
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
  const st = futonLie(Ad, u, { k: ws.k, pillow: [ws.x + 0.9 * ws.k, ws.y], mat: ws.y, quilt: "indigo", view: "side", wallSit: -10, sitUp: -10, wall: ws.x, axe: true, eyes: u >= 0.55 ? "shut" : "open" });
  let g = `${S.back}${S.paper}${KH.gapSliver({ S, part: "hard", candy: 0, glow: GLOW })}${drawFuton(dad, st)}`;
  const spec = JP.holdSpec("axe", ws.kcm, { state: "lying" });
  g += holdProp(dad, st.pose, st.at, st.near, spec).svg;
  g += KH.gapSliver({ S, part: "spill", candy: 0, glow: GLOW });
  x.face(st.head[0], st.head[1], 0.5 * ws.k);
  return g + closeFrame(S, t);
}

export const shots = [{ shot: 22, draw: draw22 }, { shot: 23, draw: draw23 }, { shot: 24, draw: draw24 }, { shot: 25, draw: draw25 }];
