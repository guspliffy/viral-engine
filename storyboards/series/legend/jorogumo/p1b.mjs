// Jorogumo, board slice p1b = shots 5-8 (SHOT-SPEC-P1.md lines 92-166 + Departure 20 of SHOT-SPEC-P3.md; LIB-NOTES wins where it differs). Exports shots = [{ shot, draw(t, x) }].
// 5 I3: the grab at the rock edge (F-GRAB) | 6 he pulls the thread, three jerks (F-GRAB x 1.2) | 7 I4: her face through the gap (F-GAP push) | 8 slack, the stump winding, the ankle loops off (A F-GRAB, B F-STUMP x 1.5, C F-ANKLE x .40).
// F-GRAB = slice camera (director, Departure 20; F-LOW put the pair at k 300-550). Every px comes from FW.anchor / KW.camera of the view. Frames are heavy: stills only.
import * as FW from "../../../../tools/svg2d/lib/legend-joro-falls.mjs";
import * as JLK from "../../../../tools/svg2d/lib/legend-joro-look.mjs";
import * as KW from "../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as TH from "../../../../tools/svg2d/lib/legend-joro-thread.mjs";
import * as JP from "../../../../tools/svg2d/lib/legend-joro-props.mjs";
import * as J from "../../../../tools/svg2d/lib/folklore/cast/jorogumo.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds, drawStock } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { lieSide, drawLie } from "../../../../tools/svg2d/lib/folklore/stock/lie.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";
import { floorPool, bodyLight, air, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const E = JLK.E;
const reframe = (v, sc, P, px) => { const w = { ...v, F: v.F * sc }, q = KW.camera(w).project(P); return { ...w, cx: w.cx + px[0] - q.x, cy: w.cy + px[1] - q.y }; };
const pt = (v, P) => KW.camera(v).project(P);
const AN = FW.ANCHORS;

// slice camera (Departure 20): same look() math as the lib, resolved numbers
const F_GRAB = { C: [-140, -60, 135], yaw: -75.1, pitch: 7.3, F: 1050, cx: 600, cy: 860, wl: 1300, th: 0.45, dawn: 0 };
const FA = [AN.rockEdge[0] - 45, AN.rockEdge[1] + 55, AN.rockEdge[2]];   // D3: rockEdge + [-45, +55, 0], beside her shoulder, land side;          // the father's kneel spot on the rock (shots 5, 6, 8A)
const FB = [AN.stump[0], AN.stump[1] + 70, 25];                 // 8B: land side of the stump
const FC = [AN.rockEdge[0] - 45, AN.rockEdge[1], 30];          // 8C: at her feet (spec gives no plan point: same rock spot as 5)

// the head log is only on while a check tool runs: switch it on for this frame (faceBoxes needs it); faces() reports and restores
let KEEP = null;
const begin = () => { KEEP = globalThis.__HEADLOG; if (!Array.isArray(KEEP)) globalThis.__HEADLOG = []; resetIds(); JLK.resetIds(); };
const faces = (x) => { for (const f of faceBoxes()) x.face(f.x, f.y, Math.max(f.rx, f.ry)); if (!Array.isArray(KEEP)) globalThis.__HEADLOG = KEEP; };
const finish = (t) => JLK.grade() + JLK.vignette() + JLK.grain(Math.round(t * 30));
// seeded shake: a decaying sine, px
const shakeAt = (v, dx, dy) => ({ ...v, cx: v.cx + dx, cy: v.cy + dy });
const wob = (u, a, f, ph) => a * Math.sin(u * f * 6.2832 + ph);
// thread pluckAt takes ONE time (an array of 2+ gives NaN): the latest twang already struck, else the first
const pluckFor = (tws, t) => tws.filter((w) => w <= t).pop() ?? tws[0];

const girl = preset("girl-redskirt", { owner: "girl" }), Ag = actor(girl, { dir: 1 });
const dad = preset("man-woodcutter", { owner: "dad" }), Ad = actor(dad, { dir: 1 }), AdL = actor(dad, { dir: -1 });
const KN = Ad.kneel(80), KNL = AdL.kneel(80);
const T0 = 7.65;
const ttOf = (t) => 1.5 * (t - T0);   // kneel clip time: 1.5 x from the cut (spec; 3.3 x made a NECK_POP), the hold runs on through 6 and 8A

// ---------------------------------------------------------------- the girl on the rock, foot on the ankle anchor at slide 0.30 (S0)
function girlG(v, t, o) {
  const ank = FW.anchor(v, "ankle"), k = ank.k, S0 = 0.30;
  const wl = pt(v, [AN.ankle[0], AN.ankle[1], 0]).y;
  const edge = ank.x - (0.22 + 0.4 * S0) * k;
  const surf = pt(v, [AN.ankle[0] - (ank.x - edge) / ank.s - 1.3 * k / ank.s, -292, 30]).y;
  const base = { k, y: surf, edge, water: wl, dir: 1, view: "side", footIn: 1, lids: o.lids ?? "open", slide: { d: o.slide, t0: t - 2, dur: 2 }, sink: o.sink, x: edge - 1.3 * k };
  if (o.wake != null) { base.wake = o.wake; base.grabAt = o.grabAt; }
  const s = lieSide(Ag, t, base);
  if (o.expr) s.pose = { ...s.pose, expr: o.expr, blink: 0 };
  return { s, k, surf, edge, wl, lim: TH.ankleOf(girl, s.pose, "low", s.at) };
}
// leg rings every `per` s at the leg's water point
function legRings(px, py, k, t, t0, per = 0.3) {
  const L = []; for (let j = Math.max(0, Math.floor((t - t0 - 2.2) / per)); j <= Math.floor((t - t0) / per); j++) L.push({ x: px, y: py, t0: t0 + j * per, k: 0.3 * k, n: 3, life: 2.2 });
  return L;
}
// the woman far behind the falls: a dim shape (no face), hands per mode
function womanFar(v, t, mode) {
  const gp = FW.anchor(v, "gap"), kw = gp.k;
  return J.drawJoro({ x: gp.x, y: gp.y + 7.3 * kw, k: kw, yaw: 0, t, face: "sweet", dim: 1, hands: J.joroSpin(t, mode) }, { silent: true });
}
// where the span out -> ankle crosses the water line
const entryOf = (out, an, wly) => { const u = Math.abs(an[1] - out[1]) < 1 ? 1 : clamp((wly - out[1]) / (an[1] - out[1]), 0, 1); return [lerp(out[0], an[0], u), lerp(out[1], an[1], u)]; };

// ---------------------------------------------------------------- the father kneeling (a held clip state + reaches), drawn at plan spot P
// st0 = the clip state ({ pose, Y, x }); hands = [{ side, target(px point per frame), t0, ramp, ut, pose }]; head = { yaw }
function dadAt(v, P, K, A, tt, hands, o = {}) {
  const q = pt(v, P), k = 25.5 * q.s, org = [q.x, q.y];
  let st = { ...K.at(tt) };
  if (o.pitch) st = { ...st, pose: { ...st.pose, pitch: (st.pose.pitch ?? 0) + o.pitch } };   // Sol 5: shoulders pitch about the hip, the planted knee stays
  for (const h of hands) {
    const tg = (ut) => { const p = h.target(ut); return [(p[0] - org[0]) / k, (org[1] - p[1]) / k]; };
    st = reachTo(A, st, h.side, tg, { t: h.ut, t0: h.t0, ramp: h.ramp, step: h.step ?? false, lean: h.lean ?? 8, comfort: h.comfort, pose: h.pose ?? "hold" });
  }
  const pose = { ...st.pose, expr: o.expr ?? "stern", head: { ...st.pose.head, yaw: o.headYaw ?? st.pose.head?.yaw ?? 0 } };
  const at = { x: q.x + (st.x ?? 0) * k, y: q.y, k, yaw: st.Y, on: "floor" };
  logSurface({ id: "floor", a: [0, q.y], b: [1080, q.y] });
  return { pose, at, k, org, svg: () => drawStock(dad, pose, at) };
}

// ================================================================== SHOT 5 (7.65-9.45) I3: the grab
const AXE_T0 = 0.20;
function draw5(t, x) {
  begin();
  const u = t - x.t0, th = 0.90;
  let v = F_GRAB;
  if (u >= 0.30 && u <= 0.60) { const a = (u - 0.30) / 0.30, d = Math.sin(a * Math.PI) * 4; v = shakeAt(v, wob(u, d, 11, 0.4), wob(u, d, 9, 1.9)); }
  const S = FW.pool(v, t, { dawn: 0, threat: th, seed: 1 });
  const fq = pt(v, FA), kd = 25.5 * fq.s;
  const grabAt = [fq.x + 0.6 * kd, fq.y - 2.6 * kd];
  const g = girlG(v, t, { slide: lerp(0.30, 0.45, sm((u - 0.30) / 1.2)), sink: (tt) => lerp(0.8, 1.0, sm((tt - x.t0) / 0.30)), wake: (tt) => sm((tt - x.t0 - 0.40) / 0.35) * 0.7, grabAt, lids: u >= 0.40 ? "open" : "fakeSleep", expr: u >= 0.40 ? "scream" : "fear" });
  const wrist = () => g.s.wrist;
  const D = womanFar(v, t, "pull");
  const lim = g.lim, entry = entryOf(D.out, lim.ankle, g.wl);
  const line = TH.thread([D.out, entry], "taut", t, { k: 3.5, hh: g.k, pluckAt: 8.30, threat: 1 });
  // the father: kneel at 1.5 x from the cut; L on her wrist from u .30 (closed by .55); R holds the axe until .20, then rests on the rock
  const hands = [{ side: "L", target: wrist, t0: 0.30, ramp: 0.25, ut: u }];
  const F = dadAt(v, FA, KN, Ad, ttOf(t), hands, { expr: "fear" });
  // the axe: in his R hand until .20, then dropped onto the rock lip, slides off and sinks (plop 8.75)
  const corner = pt(v, AN.rockEdge), kcm = kd / 25.5, wly = pt(v, [AN.rockEdge[0], AN.rockEdge[1], 0]).y;   // the water straight under the lip (the lib axe falls DOWN the screen: AN.axePlop is far behind the lip, 10 px above it, so the plop was immediate and the axe sank over the rock)
  let axe = "", plopPx = null;
  const axeSt = (sx, tS) => ({ state: "sliding", dir: 1, rock: { x: corner.x, y: corner.y }, water: wly, t0: tS });
  const sx = fq.x + 0.45 * kd;   // where the dropped axe starts, on the rock top, left of the lip
  const tP = JP.points("axe", sx, corner.y, kcm, axeSt(sx, 0), 9).tPlop ?? 0.9;
  const tS = Math.max(8.75 - tP, x.t0 + AXE_T0);
  JP.points("axe", sx, corner.y, kcm, axeSt(sx, tS), 20);
  plopPx = JP.LAST.plop;
  const body = () => drawLie(girl, g.s), man = () => F.svg();
  let svg = S.back + D.back + D.body + D.front + S.veil + S.mid;
  svg += floorPool({ x: g.s.hip[0], y: g.surf, rx: 300 * g.k / 105, col: E.sun, a: 0.30 });
  const wlq = FW.waterLine(v, g.lim.ankle[0] - 400, 1500, t, g.wl);
  svg += line + `<g clip-path="url(#${wlq.clipId})">${body()}</g>` + bodyLight(body, g.s.pose, g.s.at, { from: [-300, 500], col: E.sun, a: 0.30 }) + wlq.svg;
  svg += man() + bodyLight(man, F.pose, F.at, { from: [-300, 500], col: E.sun, a: 0.30 });
  let axeSvg = "";
  if (u < AXE_T0) svg += holdProp(dad, F.pose, F.at, "R", JP.holdSpec("axe", kcm, { state: "held", dir: 1 })).svg;
  else axeSvg = JP.prop("axe", sx, corner.y, kcm, axeSt(sx, tS), t);   // Sol 4: drawn over the foreground reeds, so the slide and the plop are never lost behind them
  const R = legRings(g.lim.ankle[0], g.wl, g.k, t, x.t0 + 0.1);
  if (plopPx) R.push({ x: plopPx[0], y: plopPx[1], t0: tS + tP, k: 0.12 * g.k, n: 3, life: 2.2 });
  // Sol 4: the splash column HELD 0.3 s at the plop (then 0.1 s fade), over the rings
  let splash = "";
  if (plopPx) { const a = t - (tS + tP), hh = 0.9 * kd; if (a >= 0 && a < 0.4) { const op = a < 0.3 ? 0.95 : 0.95 * (1 - (a - 0.3) / 0.1), [px, py] = plopPx; splash = `<g opacity="${op.toFixed(2)}" fill="#e6efff" stroke="#9fb8e8" stroke-width="2"><path d="M${px - 0.28 * hh} ${py} L${px - 0.12 * hh} ${py - 1.0 * hh} L${px} ${py - 0.55 * hh} L${px + 0.1 * hh} ${py - 1.15 * hh} L${px + 0.2 * hh} ${py - 0.5 * hh} L${px + 0.34 * hh} ${py - 0.8 * hh} L${px + 0.3 * hh} ${py} Z"/><ellipse cx="${px}" cy="${py}" rx="${0.5 * hh}" ry="${0.14 * hh}"/></g>`; } }
  svg += FW.rings(R, t) + S.front + axeSvg + splash + S.light;
  faces(x);
  svg += air({ x: 140, y: 380, r: 320, col: E.sun, a: 0.06, faces: faceBoxes() });
  return svg + finish(t);
}

// ================================================================== SHOT 6 (9.45-10.85) three jerks
const TW6 = [9.60, 10.05, 10.50];
function draw6(t, x) {
  begin();
  const u = t - x.t0, th = 0.90, ut = t - T0;
  const fPlan = FA, base = reframe(F_GRAB, 1.2, fPlan, [660, 1150]);
  let dx = 0, dy = 0, jerk = 0, scream = 0;
  TW6.forEach((tw, i) => { const a = t - tw; if (a >= 0 && a < 0.1) { const d = 6 * (1 - a / 0.1); dx += wob(a, d, 13, i); dy += wob(a, d, 10, 2 * i + 1); } if (a >= 0 && a < 0.3) scream = 1; });
  const v = shakeAt(base, dx, dy);
  const S = FW.pool(v, t, { dawn: 0, threat: th, seed: 1 });
  const fq = pt(v, FA), kd = 25.5 * fq.s;
  const step = (tw, a, b) => sm((t - tw) / 0.1), slide = 0.45 + 0.05 * (TW6.filter((tw) => t >= tw).length ? TW6.reduce((s, tw) => s + sm((t - tw) / 0.1), 0) : 0);
  const grabAt = [fq.x + 0.6 * kd, fq.y - 2.6 * kd];
  const g = girlG(v, t, { slide: slide - 0.15, sink: 1, wake: 0.7, grabAt, lids: "open", expr: scream ? "scream" : "fear" });
  const D = womanFar(v, t, "pull");
  const lim = g.lim, entry = entryOf(D.out, lim.ankle, g.wl);
  const line = TH.thread([D.out, entry], "taut", t, { k: 4, hh: g.k, pluckAt: pluckFor(TW6, t), threat: 1 });
  // R hand on the line 0.12 of the way from the water entry toward her out point; shoved 0.25 hh toward the falls on each twang (3 f), back 0.15 hh over 0.3 s
  const pushAt = (tt) => { let d = 0; for (const tw of TW6) { const a = tt - tw; if (a < 0) continue; d += 0.25 * sm(a / 0.1) - 0.10 * sm((a - 0.1) / 0.3); } return d; };
  const dirv = (() => { const dx_ = D.out[0] - entry[0], dy_ = D.out[1] - entry[1], l = Math.hypot(dx_, dy_) || 1; return [dx_ / l, dy_ / l]; })();
  // spec: 0.12 of the way from the entry; at F-GRAB x 1.2 that point is out of his reach (4 hh), so f = the span point 1.8 hh from his chest (nearest the water side)
  const sh = [fq.x + 0.1 * kd, fq.y - 3.6 * kd]; let f0 = 0.12, bestE = 1e9;
  for (let i = 0; i <= 100; i++) { const f = i / 100, p = [lerp(entry[0], D.out[0], f), lerp(entry[1], D.out[1], f)], e = p[1] < sh[1] ? 1e8 : Math.abs(Math.hypot(p[0] - sh[0], p[1] - sh[1]) - 1.8 * kd); if (e < bestE - 1e-9) { bestE = e; f0 = f; } }
  const rT = (tt) => { const e = entry, o = D.out, b = [lerp(e[0], o[0], f0), lerp(e[1], o[1], f0)], d = pushAt(tt) * kd; return [b[0] + dirv[0] * d, b[1] + dirv[1] * d]; };
  const pitchAt = TW6.reduce((a, tw) => { const q = t - tw; return q < 0 ? a : a + 8 * sm(q / 0.1) - 8 * sm((q - 0.1) / 0.3); }, 0);   // +8 deg (12 flips the arm solution above a total pitch of about 18) toward the pool over 3 f, back over 0.3 s (Sol 5); fed to the L reach as its lean (comfort 0.2: always leaning) so the hand stays ON her wrist and the arm solution never flips
  const hands = [{ side: "L", target: () => g.s.wrist, t0: -5, ramp: 0.25, ut, lean: 8 + pitchAt, comfort: 0.2 }, { side: "R", target: () => rT(t), t0: 0.05, ramp: 0.20, ut: u, lean: 0, comfort: 1.3 }];
  const F = dadAt(v, FA, KN, Ad, ttOf(t), hands, { expr: scream || TW6.some((tw) => t - tw >= 0 && t - tw < 0.2) ? "fear" : "stern" });
  const body = () => drawLie(girl, g.s), man = () => F.svg();
  const wlq = FW.waterLine(v, g.lim.ankle[0] - 400, 1500, t, g.wl);
  let svg = S.back + D.back + D.body + D.front + S.veil + S.mid;
  svg += floorPool({ x: g.s.hip[0], y: g.surf, rx: 300 * g.k / 105, col: E.sun, a: 0.30 });
  svg += line + `<g clip-path="url(#${wlq.clipId})">${body()}</g>` + bodyLight(body, g.s.pose, g.s.at, { from: [-300, 500], col: E.sun, a: 0.30 }) + wlq.svg;
  svg += man() + bodyLight(man, F.pose, F.at, { from: [-300, 500], col: E.sun, a: 0.30 });
  const hp = rT(t);   // the span passes in FRONT of his hand only (a clipped copy), behind the rest of him: it never crosses his face
  svg += `<clipPath id="p1bgrip"><circle cx="${hp[0].toFixed(1)}" cy="${hp[1].toFixed(1)}" r="${(0.5 * kd).toFixed(1)}"/></clipPath><g clip-path="url(#p1bgrip)">${line}</g>`;
  const R = legRings(g.lim.ankle[0], g.wl, g.k, t, x.t0 - 1.2);
  for (const tw of TW6) R.push({ x: entry[0], y: g.wl, t0: tw, k: 0.25 * g.k, n: 3, life: 1.6 });
  svg += FW.rings(R, t) + S.front + S.light;
  faces(x);
  return svg + finish(t);
}

// ================================================================== SHOT 7 (10.85-12.35) I4: her face through the gap
const V7_0 = FW.VIEWS["F-GAP"];
function draw7(t, x) {
  begin();
  const u = t - x.t0, th = 1.0;
  // D5: reframe(F-GAP, 2.0, gap, (540, 900)) -> face k ~180; a slow push 2.0 -> 2.1 over the shot
  const v = reframe(V7_0, lerp(2.0, 2.1, sm(u / 1.5)), FW.ANCHORS.gap, [540, 900]);
  const S = FW.pool(v, t, { dawn: 0, threat: th, seed: 1 });
  const gp = FW.anchor(v, "gap"), kw = gp.k;
  const f = (u - 0.70) * 30, blink = f < 0 || f > 5 ? 0 : f < 2 ? f / 2 : 1 - (f - 2) / 3;
  const D = J.drawJoro({ x: gp.x, y: gp.y + 7.3 * kw, k: kw, yaw: 0, t, face: "sweet", dim: 0, blink, look: -0.5, hands: J.joroSpin(t, "pull"), threat: 0.5 });
  // Sol 6: her hands alternate a high grip and a low pull (joroSpin pull phase); the strand starts at the GRIPPING (higher) hand, blending between the hands
  // as they swap, and runs down to the lamp-side corner. In front of her only outside the face band (a clip that cuts the head out), never across her face.
  const hL = D.hands.L.tip, hR = D.hands.R.tip, wR = sm(clamp(0.5 + (hL[1] - hR[1]) / (0.5 * kw)));   // wR 1: the R hand is the higher one
  const start = [lerp(hL[0], hR[0], wR) * 0.6 + D.out[0] * 0.4, lerp(hL[1], hR[1], wR) * 0.6 + D.out[1] * 0.4], dl = [D.out[0] - 80, 2100];
  const taut = TH.thread([start, dl], "taut", t, { k: 4, hh: kw, threat: 1 });
  const fc = [(D.crown[0] + D.chin[0]) / 2, (D.crown[1] + D.chin[1]) / 2], fr = Math.hypot(D.crown[0] - D.chin[0], D.crown[1] - D.chin[1]) / 2 + 0.25 * kw, FACEBAND = "p1b7face";
  const clip = `<clipPath id="${FACEBAND}"><path clip-rule="evenodd" d="M-200 -200H1400V2400H-200Z M${(fc[0] - 0.9 * kw).toFixed(1)} ${(fc[1] - fr).toFixed(1)}H${(fc[0] + 0.9 * kw).toFixed(1)}V${(fc[1] + fr).toFixed(1)}H${(fc[0] - 0.9 * kw).toFixed(1)}Z"/></clipPath>`;
  let svg = S.back + D.back + D.body + D.front + S.veil + S.mid + clip + `<g clip-path="url(#${FACEBAND})">${taut}</g>`;
  svg += FW.rings([], t) + S.front + S.light;
  faces(x);
  return svg + finish(t);
}

// ================================================================== SHOT 8 (12.35-15.35): A slack / B stump winding / C ankle loops off
const V8B_0 = FW.VIEWS["F-STUMP"], V8C_0 = FW.VIEWS["F-ANKLE"];
function draw8A(t, x) {
  begin();
  const u = t - x.t0, th = 1.0, ut = t - T0, v = F_GRAB;
  const S = FW.pool(v, t, { dawn: 0, threat: th, seed: 1 });
  const fq = pt(v, FA), kd = 25.5 * fq.s;
  const grabAt = [fq.x + 0.6 * kd, fq.y - 2.6 * kd];
  const g = girlG(v, t, { slide: 0.45 - 0.15 + 0.15, sink: 1, wake: 0.7, grabAt, lids: "open", expr: "fear" });
  const D = womanFar(v, t, "pause");
  const lim = g.lim, entry = entryOf(D.out, lim.ankle, g.wl);
  const line = TH.thread([D.out, entry], "tighten", t, { k: 4, hh: g.k, tight: 1 - clamp((u - 0.05) / 0.27), pluckAt: 12.45, threat: 1 });
  const hands = [{ side: "L", target: () => g.s.wrist, t0: -5, ramp: 0.25, ut }];
  const F = dadAt(v, FA, KN, Ad, ttOf(t), hands, { expr: "stern", headYaw: 35 * sm((u - 0.05) / (8 / 30)) });
  const body = () => drawLie(girl, g.s), man = () => F.svg();
  const wlq = FW.waterLine(v, g.lim.ankle[0] - 400, 1500, t, g.wl);
  let svg = S.back + D.back + D.body + D.front + S.veil + S.mid;
  svg += floorPool({ x: g.s.hip[0], y: g.surf, rx: 300 * g.k / 105, col: E.sun, a: 0.30 });
  svg += line + `<g clip-path="url(#${wlq.clipId})">${body()}</g>` + bodyLight(body, g.s.pose, g.s.at, { from: [-300, 500], col: E.sun, a: 0.30 }) + wlq.svg;
  svg += man() + bodyLight(man, F.pose, F.at, { from: [-300, 500], col: E.sun, a: 0.30 });
  svg += FW.rings(legRings(g.lim.ankle[0], g.wl, g.k, t, x.t0 - 2.0), t) + S.front + S.light;
  faces(x);
  return svg + finish(t);
}

function stumpEllipse(v) {
  const gh = FW.PLAN.GROUND_H, ht = gh + FW.PLAN.STUMP.h, top = pt(v, [AN.stump[0], AN.stump[1], ht]), bot = pt(v, [AN.stump[0], AN.stump[1], gh]), a = pt(v, [AN.stump[0], AN.stump[1] - 45, ht]), b = pt(v, [AN.stump[0], AN.stump[1] + 45, ht]);   // the lib stump stands on the bank (h 25) and is 60 high
  return { c: [top.x, top.y], rx: 45 * top.s, ry: Math.abs(b.y - a.y) / 2, h: bot.y - top.y };
}
function draw8B(t, x) {
  begin();
  const uB = t - x.cut[0], th = 1.0, sc = 1.5 * (1 + 0.05 * sm((t - 13.0) / 1.45));
  const v = reframe(V8B_0, sc, AN.stump, [520, 1150]);
  const S = FW.pool(v, t, { dawn: 0, threat: th, seed: 1 });
  const D = womanFar(v, t, "pause");
  const e = stumpEllipse(v), sl = TH.stumpLoops(e.c, e.rx, e.ry, e.h, 3), hh = 25.5 * pt(v, FB).s;
  const wind = clamp((uB - 0.10) / 1.0), out = D.out, head = TH.loopHead(out, sl.around, { turns: 3 });
  const span = TH.thread([out, head], "tighten", t, { k: 5, hh, tight: 0.2, threat: 1 });
  const loops = TH.thread([out, head], "loops", t, { k: 5, hh, ...sl, wind, tight: 0.2, threat: 1 });
  const tip = (tt) => TH.threadPath([out, head], "loops", tt, { k: 5, hh, ...sl, wind: clamp((tt - x.cut[0] - 0.10) / 1.0), tight: 0.2 }).tip;
  const knot = tip(x.cut[0] + 1.2);
  // D6: the R hand follows the wrap only while the head is on a FRONT arc (helix front = cos(turns 2pi wind + 0.9) >= 0); behind the stump it holds the last front point
  const wAt = (tt) => clamp((tt - x.cut[0] - 0.10) / 1.0), frontAt = (tt) => Math.cos(3 * 2 * Math.PI * wAt(tt) + 0.9) >= 0;
  const handTip = (tt) => { let q = tt; for (let i = 0; i < 90 && !frontAt(q); i++) q -= 1 / 30; return tip(q); };
  const hands = [{ side: "R", target: () => (uB < 1.10 ? handTip(t) : knot), t0: 0.05, ramp: 0.12, ut: uB, pose: "hold" }, { side: "L", target: () => knot, t0: 1.0, ramp: 0.12, ut: uB, pose: "hold" }];
  const F = dadAt(v, FB, KNL, AdL, ttOf(t), hands, { expr: "stern" });
  const man = () => F.svg();
  let svg = S.back + D.back + D.body + D.front + S.veil + S.mid;
  svg += span + loops.back + man() + bodyLight(man, F.pose, F.at, { from: [-300, 500], col: E.sun, a: 0.30 }) + loops.front;
  svg += FW.rings([], t) + S.front + S.light;
  faces(x);
  return svg + finish(t);
}

function draw8C(t, x) {
  begin();
  const uC = t - x.cut[1], th = 1.0, v = reframe(V8C_0, 0.40, AN.ankle, [560, 1250]), ut = t - T0;
  const S = FW.pool(v, t, { dawn: 0, threat: th, seed: 1 });
  const FCp = [AN.ankle[0] - 35, AN.ankle[1] + 40, AN.rockEdge[2]];   // D7: kneel point = ankle + [-35, +40, 0] along her shins
  const fq = pt(v, FCp), kd = 25.5 * fq.s;
  const grabAt = [fq.x + 0.6 * kd, fq.y - 2.6 * kd];
  const g = girlG(v, t, { slide: 0.45, sink: (tt) => lerp(1.0, 0.6, sm((tt - x.cut[1]) / 0.8)), wake: 0.7, grabAt, lids: "open", expr: "fear" });
  const lim = g.lim, sp = pt(v, AN.stump), far = [sp.x, sp.y], head = TH.loopHead(far, lim, { turns: 5 });
  const wind = 1 - clamp(uC / 0.50), lip = pt(v, AN.rockEdge);   // D7: the loops wind 1 -> 0 by 14.95
  let thr = { back: "", front: "" };
  if (uC < 0.50) {
    thr = TH.thread([far, head], "loops", t, { k: 5, hh: g.k, around: lim, turns: 5, wind, tight: 1, threat: 1 });
    thr.back = TH.thread([far, head], "taut", t, { k: 5, hh: g.k, threat: 1 }) + thr.back;
  } else {
    // peeled off: the free end lifts over the heel and lies 0.7 hh clear of her ankle (toward the rock lip) before the cut at 15.35
    const a = sm((uC - 0.50) / 0.30), dx = lip.x - lim.ankle[0], dy = lip.y - lim.ankle[1], dl = Math.hypot(dx, dy) || 1;
    const tgt = [lim.ankle[0] + dx / dl * 0.7 * g.k, lim.ankle[1] + dy / dl * 0.7 * g.k - 0.25 * g.k], end = [lerp(head[0], tgt[0], a), lerp(head[1], tgt[1], a)];
    thr.back = TH.thread([far, end], "tighten", t, { k: 5, hh: g.k, tight: 1 - a, sag: 40, threat: 1 });
  }
  const F = dadAt(v, FCp, KN, Ad, ttOf(t), [{ side: "L", target: () => lim.ankle, t0: 0, ramp: 0.15, ut: uC, step: true }, { side: "R", target: () => [fq.x + 0.9 * kd, fq.y - 0.15 * kd], t0: -5, ramp: 0.2, ut: uC, pose: "open" }], { expr: "stern" });
  const body = () => drawLie(girl, g.s), man = () => F.svg();
  const wlq = FW.waterLine(v, g.lim.ankle[0] - 400, 1500, t, g.wl);
  let svg = S.back + S.veil + S.mid;
  svg += floorPool({ x: g.s.hip[0], y: g.surf, rx: 300 * g.k / 105, col: E.sun, a: 0.30 });
  svg += thr.back + `<g clip-path="url(#${wlq.clipId})">${body()}</g>` + bodyLight(body, g.s.pose, g.s.at, { from: [-300, 500], col: E.sun, a: 0.30 }) + thr.front + wlq.svg;
  svg += man() + bodyLight(man, F.pose, F.at, { from: [-300, 500], col: E.sun, a: 0.30 });
  svg += FW.rings(legRings(lim.ankle[0], g.wl, g.k, t, x.cut[1] - 2.0), t) + S.front + S.light;
  faces(x);
  return svg + finish(t);
}
function draw8(t, x) {
  const c = { ...x, cut: x.cut };
  return t < x.cut[0] ? draw8A(t, c) : t < x.cut[1] ? draw8B(t, c) : draw8C(t, c);
}

export const shots = [{ shot: 5, draw: draw5 }, { shot: 6, draw: draw6 }, { shot: 7, draw: draw7 }, { shot: 8, draw: draw8 }];
