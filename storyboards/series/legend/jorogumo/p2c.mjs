// Jorogumo board slice p2c = shots 26-29 (night 3: the father asleep on the axe, "there's a lady on the ceiling", I10 the true form on the TWANG, lamp out).
// SHOT-SPEC-P2.md lines 124-172 + SLICES.md rules + LIB-NOTES.md (boards 1 / lamp 1 / lived 1 in every act 3 view; girl quilt "girl").
// Exports shots = [{ shot, draw(t, x) }]; draw returns the whole frame body, the board adds root, defs, captions.
//   26 V26 (lamp low): father wallSit + doze on the axe, girl + grandma on their futons, the ceiling thread over the girl.
//   27 V27 (from the ceiling corner): the girl's eyes open, she looks up: "Papa... there's a lady on the ceiling."
//   28 H-UP: I10, the true form unfolds on the TWANG (JL.joroCeiling), the girl's face at the bottom edge.
//   29 H-UP continued: the lamp goes out, near black, two eye glints, the girl's scream.
// Frame order home: S.back -> S.paper -> floorPool -> axe -> people -> thread -> S.mid -> S.front -> S.light -> air -> grade -> vignette -> grain.
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KLK from "../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as KH from "../../../../tools/svg2d/lib/legend-kuchi-home.mjs";
import * as JH from "../../../../tools/svg2d/lib/legend-joro-home.mjs";
import * as JP from "../../../../tools/svg2d/lib/legend-joro-props.mjs";
import * as TH from "../../../../tools/svg2d/lib/legend-joro-thread.mjs";
import * as JL from "../../../../tools/svg2d/lib/folklore/cast/jorogumo-legs.mjs";
import { joroFace } from "../../../../tools/svg2d/lib/folklore/cast/jorogumo.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds, drawStock } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { futonLie, drawFuton } from "../../../../tools/svg2d/lib/folklore/stock/lie.mjs";
import { holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { floorPool, bodyLight, air, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

const girl = preset("girl-palenight", { owner: "girl" });
const dad = preset("man-woodcutter", { owner: "dad" });
const gran = preset("granny-kappogi", { owner: "gran" });
const AG = actor(girl, { dir: 1 }), AD = actor(dad, { dir: 1 }), AN = actor(gran, { dir: 1 });

// ------------------------------------------------------------------ views (spec) and the reframe of SLICES.md
const V26 = { C: [7540, 5290, 175], yaw: -90, pitch: 14.9, F: 900, cx: 540, cy: 1151 };
const V27 = { C: [7330, 4420, 255], yaw: 59, pitch: 21.2, F: 3300, cx: 538, cy: 1148 };
const reframe = (v, sc, P, px) => { const w = { ...v, F: v.F * sc }, q = KW.camera(w).project(P); return { ...w, cx: w.cx + px[0] - q.x, cy: w.cy + px[1] - q.y }; };
const FACE27 = [7600, 4880, 58];   // the girl's head centre on her pillow (plan cm), the push centre of 27

// ------------------------------------------------------------------ helpers
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__FOOTLOG", "__HEADLOG", "__SURFLOG", "__PROPLOG"];
function probe(fn) {   // a throw-away draw: only the head log is kept, every other log is switched off so the real draw is the only one logged
  const keep = LOGS.map((g) => globalThis[g]); LOGS.forEach((g) => { if (globalThis[g] !== undefined) globalThis[g] = null; });
  globalThis.__HEADLOG = [];
  try { fn(); return globalThis.__HEADLOG; } finally { LOGS.forEach((g, i) => { globalThis[g] = keep[i]; }); }
}
const wrapUp = (S, t, faces) => S.light + air({ x: 540, y: 960, r: 1, a: 0, faces }) + KLK.grade() + KLK.vignette() + KLK.grain(Math.round(t * 30));
const begin = (th) => { resetIds(); KLK.resetIds(); KLK.mood(th); };
const homeO = (extra) => ({ futons: 1, boards: 1, lamp: 1, lived: 1, ...extra });
const sway = (t) => Math.sin(2 * Math.PI * t / 3);   // the ceiling thread sways 1 cm, T 3 s

// a pale-skinned stand-in axe lying across the father's knees: JP "lying", held at the support point by his grip
const axeSpec = (kcm, t) => ({ id: "axe", grip: [0, 0], k: 1, turn: false, rot0: 0, draw: (x, y) => JP.prop("axe", x, y, kcm, { state: "lying", dir: 1, yaw: 0 }, t) });

// the three people of night 3 on their futons (26, 27): pillow px = head centre, k px per hh
function futonPeople(view, t, x, opt) {
  const cam = KW.camera(view), at = JH.anchors(view), tt = t - 59.7 + 6;   // the father's doze began before the cut
  const head = (P) => { const q = cam.project(P); return { x: q.x, y: q.y, k: q.s * 25.5 }; };
  const hk = head([7600, 4880, opt.headH ?? 58]), hg = head([7730, 4880, opt.headH ?? 58]);
  const wallP = at.wallSit, kd = wallP.k;
  const mat = wallP.y, wallX = wallP.x - 0.35 * kd - 0.9 * kd + 60;   // the W wall behind his back
  const sd = futonLie(AD, tt, { k: kd, pillow: [wallX + 0.9 * kd, mat - 0.85 * kd], mat, dir: 1, view: "side", quilt: "indigo", wall: wallX, sitUp: 0.5, wallSit: 1.5, axe: true, doze: 6.1, dozeDur: 1.1, dozeDeg: 20, eyes: "shut" });
  const sg = futonLie(AN, t, { k: hg.k, pillow: [hg.x, hg.y], dir: 1, view: "above34", quilt: "rust", eyes: "shut" });
  const sk = futonLie(AG, t, { k: hk.k, pillow: [hk.x, hk.y], dir: 1, view: "above34", quilt: "girl", ...opt.girl });
  return { sd, sg, sk, hk, hg, kd };
}

// ------------------------------------------------------------------ shot 26
function draw26(t, x) {
  begin(0.6);
  const u = t - x.t0, view = { ...V26, F: lerp(900, 960, u / (x.t1 - x.t0)) };
  const S = JH.joroHome(view, t, homeO({ pendant: 0.35, threat: 0.6, quilts: { F: "empty", K: "on", G: "on" } }));
  const P = futonPeople(view, t, x, { girl: { eyes: "shut" } });
  const bulb = S.at.bulb ?? S.at.pendant, cam = KW.camera(view), pool = cam.project([7600, 4650, 35]);
  let svg = S.back + S.paper + floorPool({ x: pool.x, y: pool.y, rx: 260 * (view.F / 900), col: KLK.E.pendant, a: 0.20 });
  svg += drawFuton(dad, P.sd);
  const ax = holdProp(dad, P.sd.pose, P.sd.at, P.sd.near, axeSpec(P.kd / 25.5, t));
  svg += ax.svg;
  const lit = (person, s, k) => bodyLight(person, s.pose, s.at, { from: [bulb.x, bulb.y], col: KLK.E.pendant, a: 0.30 });
  svg += drawFuton(gran, P.sg) + drawFuton(girl, P.sk);
  // the ceiling thread: top (7600, 4860, 262) down to h 180 -> 170 over the shot, sways 1 cm
  const hEnd = lerp(180, 170, u / (x.t1 - x.t0)), sx = sway(t);
  const a = cam.project([7600 + sx, 4860, 262]), b = cam.project([7600 + sx, 4860, hEnd]);
  svg += TH.thread([[a.x, a.y], [b.x, b.y]], "taut", t, { k: 3, hh: P.hk.k, threat: 1 });
  svg += S.mid + S.front;
  return svg + wrapUp(S, t, faceBoxes());
}

// ------------------------------------------------------------------ shot 27
function draw27(t, x) {
  begin(0.6);
  const u = t - x.t0, dur = x.t1 - x.t0, sc = lerp(1.0, 1.05, u / dur);
  const view = reframe(V27, sc, FACE27, [540, 1150]);
  const S = JH.joroHome(view, t, homeO({ pendant: 0.35, threat: 0.6, quilts: { F: "empty", K: "on", G: "on" } }));
  const cam = KW.camera(view), q = cam.project(FACE27), k = 149 * sc;
  const tk = x.talk("L16", t), opened = u >= 0.10;
  const sw = 3 * Math.sin(Math.PI * clamp((u - 1.3) / 0.3));   // a swallow after "Papa" (nod 3 deg)
  const sk = futonLie(AG, t, { k, pillow: [q.x, q.y], dir: 1, view: "above34", quilt: "girl", eyes: opened ? "open" : "shut", ...(opened ? { expr: { state: "fear", up: 1, ...(tk > 0.03 ? { talk: tk } : {}) } } : {}) });
  sk.pose.head = { ...(sk.pose.head ?? {}), nod: (sk.pose.head?.nod ?? 0) + sw };
  let svg = S.back + S.paper;
  svg += drawFuton(girl, sk);
  const hd = globalThis.__HEADLOG?.filter?.((h) => h.owner === "girl").at(-1)?.head;
  if (hd) x.face(hd[0], hd[1], 0.5 * k); else x.face(q.x, q.y, 0.5 * k);
  // the ceiling thread hangs from the top of the frame toward her face (end h 170 -> 150)
  const hEnd = lerp(170, 150, u / dur), sx = sway(t);
  const a = cam.project([7600 + sx, 4860, 262]), b = cam.project([7600 + sx, 4860, hEnd]);
  svg += TH.thread([[a.x, a.y], [b.x, b.y]], "taut", t, { k: 5, hh: k, threat: 1 });
  svg += S.mid + S.front;
  return svg + wrapUp(S, t, faceBoxes());
}

// ------------------------------------------------------------------ shots 28 + 29 (H-UP)
const TWANG = 64.15;
function up(t, x, o = {}) {
  const lampLvl = o.lamp ?? 0.35;
  const S = JH.joroHome("H-UP", t, homeO({ pendant: lampLvl, threat: o.th ?? 0.6, futons: 0 }));
  const K = 100, face = [540, 675];
  const C = JL.joroCeiling(t, { faceAt: face, k: K, twangAt: TWANG, face: "black", edge: "in", owner: "joro" });
  // the girl: head front, nod -12, eyes up; face centre (540, 1800) at k 240
  const kg = 240, pose = { yaw: 0, head: { nod: -12 }, expr: o.expr ?? { state: "fear", up: 1 } };
  const at0 = { x: 540, y: 1800 + 4 * kg, k: kg, yaw: 0, on: "floor" };
  const h0 = probe(() => drawStock(girl, pose, at0)).find((h) => h.owner === "girl")?.head;
  const at = h0 ? { ...at0, x: at0.x + 540 - h0[0], y: at0.y + 1800 - h0[1] } : at0;
  const gSvg = drawStock(girl, pose, at);
  const hd = h0 ? [540, 1800] : [540, 1800];
  x.face(hd[0], hd[1], 0.5 * kg);
  const quilt = `<path d="M-10,1862 Q540,1850 1090,1862 L1090,1930 L-10,1930Z" fill="#b8323a" stroke="#15111c" stroke-width="4"/><path d="M-10,1880 Q540,1868 1090,1880" fill="none" stroke="#8a2430" stroke-width="10"/>`;
  return { S, C, gSvg, quilt, K };
}
const shake = (t) => { const f = (t - TWANG) * 30; if (f < 0 || f >= 4) return [0, 0]; return [5 * (f % 2 < 1 ? 1 : -1) * (1 - f / 4), 2 * Math.sin(f * 2.4)]; };

function draw28(t, x) {
  begin(0.6);
  const { S, C, gSvg, quilt } = up(t, x), lm = S.mid;
  const [dx, dy] = shake(t);
  let svg = S.back + S.paper + C.back + C.body + C.front + C.face + S.mid + gSvg + quilt + S.front;
  return `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${svg}</g>` + wrapUp(S, t, faceBoxes()) + (lm ? "" : "");
}

function draw29(t, x) {
  const u = t - x.t0, lamp = 0.35 * KH.pendantFade(t, 66.10), dark = clamp((u - 0.28) / 0.05);
  begin(lerp(0.6, 1, dark));
  const { S, C, gSvg, quilt } = up(t, x, { lamp, th: lerp(0.6, 1, dark), expr: u >= 0.20 ? { state: "scream" } : { state: "fear", up: 1 } });
  let svg = S.back + S.paper + C.back + C.body + C.front + C.face + S.mid + gSvg + quilt + S.front;
  svg += wrapUp(S, t, faceBoxes());
  if (dark > 0) svg += `<rect x="-20" y="-20" width="1120" height="1960" fill="#0a0a15" opacity="${(0.94 * dark).toFixed(3)}"/>`;
  if (u < 0.45) {
    const es = joroFace.last?.eyes ?? [], gl = 0.02 * 100;
    for (const e of es) if (e?.c) svg += `<circle cx="${(e.c[0] - 0.03 * 100).toFixed(1)}" cy="${(e.c[1] + 0.022 * 100).toFixed(1)}" r="${gl.toFixed(2)}" fill="#8fa6c8"/>`;
  }
  return svg;
}

export const shots = [{ shot: 26, draw: draw26 }, { shot: 27, draw: draw27 }, { shot: 28, draw: draw28 }, { shot: 29, draw: draw29 }];
