// Only in the mirror: THE TAXI FROM INSIDE: turquoise vinyl under clear plastic, dark roof, rain, and the things this man loves. A4 (Opus 5.6), 23 Dec 2026. Numbers = legend-bd-plan.mjs, colours = legend-bd-look.mjs, small things = legend-bd-props.mjs, outside = A5's legend-bd-out.mjs.
// ============================== USAGE ==============================
//   import * as BT from "./legend-bd-taxi.mjs";     per frame: BD.resetIds(); BD.mood(...) FIRST; const R = BT.inside("FRONT_IN", t, { drive: 1 });
//   DRAW ORDER:  A5's outside(...) behind OUT / PHONE / MIRROR (or R.stand, a dim stand-in) -> R.back -> the lady in the glass (clipped to R.glass.mirror) -> R.mid (ALWAYS: sheen + inner edge of the mirror, his headrest over her in MIRROR) -> people -> R.front (wheel, dash, towel over the mirror) -> hands on things -> R.light -> BD.grade() BD.vignette() BD.grain()
//   SHAKE: BP.road(t, drive) is already in every layer, in R.glass and in R.at(). People: place them at R.at() points, or draw them at the plan's numbers and wrap: R.wrap(svg). Never both. A camera (BP.cam) wraps ALL layers together.
//   views: FRONT_IN (1, 11, 12, 20, 31) FACE (2 = FRONT_IN, 1.85 x, same lines) OUT (4, 7, 18) SEAT (5) PROFILE (6, 16) MIRROR (9, 10, 24) PHONE (13-17, 30) REAR (19) RACE_SEAT (23b)
//   o  drive 0..1 (0 = stands: no shake, street lights stand still)   track = metres driven (default t * drive * 8: pass it when drive changes inside a shot)
//      mirror "open" | "towel" | "empty"     towelU 0..1 (towel on its way, see SX.mirrorTowel; default 1 = it hangs)     steer deg     driver false (31: belt hangs, nothing else changes)
//      pressSeat 0..1 (the clear cover sinks in under nobody)     door 0..1 (REAR: back door on our left swings open)     wipe = a WIPE() result; wipeStop = second at which the wipers stop in the middle
//      beam 0..1  flash 0..1  warm 0..1 (cake / phone)  old true (that night: the car is newer, no tape, no stain, no child's things)     cake false = seat empty     stand true = R.stand also in back
//   R.glass: closed point lists, screen px: mirror (FRONT_IN FACE OUT PHONE MIRROR), rear, sideL, sideR (FRONT_IN FACE REAR), side (PROFILE), lid (SEAT), windscreen (OUT PHONE MIRROR), door (REAR)
//   R.at(name) -> { x, y, ... } screen px: an unknown name throws with the list of what the view has.
//   BT.insideLight(view, o) (already in R.light)     BT.rimFrom(view, o) -> { side, col, a } for people     BT.beamOf(view, o) -> { apex, a, b } the edges of her beam, for A1 inside the glass
// Deterministic: seeds and t only.
import * as BD from "./legend-bd-look.mjs";
import * as BP from "./legend-bd-plan.mjs";
import * as SX from "./legend-bd-props.mjs";
import { rainGlass } from "./folklore/elements/weather.mjs";
const { M, E, hash, mix, clamp, lerp } = BD;
const { r1, r2, D, jj, ease, F, L, C, G, I, sp, po, rp, rpPts, box, oval, T, stroke, sheen, tex } = SX;
export const VIEWS = ["FRONT_IN", "FACE", "OUT", "SEAT", "PROFILE", "MIRROR", "PHONE", "REAR", "RACE_SEAT"];
const K = (s) => s.trim().split(/\s+/).map((p) => p.split(",").map((v) => (+v * 1080) / 756));     // points traced from the keys (756 x 1344)
// ================================================================= the context of one view: shake, layers, points, gradients
function ctx(view, t, o) {
  const dr = clamp(o.drive ?? 0), S = o.shake ?? BP.road(t, dr), c = Math.cos(S.r * D), n = Math.sin(S.r * D), Z = view === "FACE" ? FACEZ : null;
  const mv = ([x, y]) => { if (Z) { x = Z.x + (x - Z.px) * Z.s; y = Z.y + (y - Z.py) * Z.s; } return [540 + S.x + (x - 540) * c - (y - 960) * n, 960 + S.y + (x - 540) * n + (y - 960) * c]; };
  const tr = `translate(${r2(S.x)} ${r2(S.y)})${S.r ? ` rotate(${r2(S.r)} 540 960)` : ""}`, inn = Z ? `translate(${r2(Z.x - Z.px * Z.s)} ${r2(Z.y - Z.py * Z.s)}) scale(${r2(Z.s * 1000) / 1000})` : "";
  const X = { view, t, o, S, dr, track: o.track ?? t * dr * 8, V: BP.VIEWS[view] ?? {}, mv, tr, inn, k: Z ? Z.s : 1, pts: {}, glassPts: {}, defs: "", stand: "", back: "", mid: "", front: "", light: "" };
  X.grad = (x0, y0, x1, y1, ...st) => { const id = BD.uid("g"); X.defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r1(x0)}" y1="${r1(y0)}" x2="${r1(x1)}" y2="${r1(y1)}">${st.map((q, i) => { const [col, at, op] = Array.isArray(q) ? q : [q]; return `<stop offset="${at ?? r2(i / (st.length - 1))}" stop-color="${col}"${op != null ? ` stop-opacity="${op}"` : ""}/>`; }).join("")}</linearGradient>`; return `url(#${id})`; };
  X.W = { pass: 0, a: 0.5, ...(o.wipeStop != null && t >= o.wipeStop ? { a: 0.5 } : o.wipe ?? BP.WIPE(t)) };
  return X;
}
const FACEZ = (() => { const a = BP.TWIN.driver, b = BP.VIEWS.FACE.heads.driver; return { px: a.x, py: a.y, x: b.x, y: b.y, s: b.k / a.k }; })();
function finish(X) {
  const { mv, tr, inn } = X, w = (s) => (s ? `<g transform="${tr}">${inn ? G(inn, s) : s}</g>` : ""), glass = {};
  for (const k in X.glassPts) glass[k] = X.glassPts[k].map((p) => mv(p).map(r1));
  const at = (nm) => { const p = X.pts[nm]; if (!p) throw new Error(`bd taxi ${X.view}: no at("${nm}") (have ${Object.keys(X.pts).join(", ")})`); const m = mv([p.x, p.y]); return { ...p, x: r1(m[0]), y: r1(m[1]) }; };
  if (X.o.stand) X.back = X.stand + X.back;
  return { view: X.view, stand: w(X.stand), back: `<defs>${X.defs}</defs>` + w(X.back), mid: w(X.mid), front: w(X.front), light: X.lightDone ?? w(X.light), glass, at, wrap: (s) => (s ? `<g transform="${tr}">${s}</g>` : "") };
}
// ================================================================= grey boxes: what a view is before its painting
const GREY = {
  SEAT: (X) => { const b = X.V.box, l = X.V.lid; X.back = F(po(box(-60, -60, 1140, 1980)), M.seatS) + T(rp(box(b.x0, b.y0, b.x1, b.y1), 20), M.dressS); X.glassPts.lid = rpPts(box(l.cx - l.rx, l.cy - l.ry, l.cx + l.rx, l.cy + l.ry), 80); X.back += T(po(X.glassPts.lid), M.winL); X.pts = { lid: { x: l.cx, y: l.cy }, crown: { x: l.cx, y: b.y0 - 80 } }; },
  PROFILE: (X) => { const b = X.V.backSeat; X.glassPts.side = rpPts(box(330, 420, 1010, 1010), 60); X.back = F(po(box(-60, -60, 1140, 1980)), M.roof) + T(po(X.glassPts.side), M.win) + T(rp(box(b.x0, b.y0, b.x1, b.y1), 50), M.seat); X.pts = { mic: X.V.mic, dent: { x: 150, y: 1250 } }; },
  MIRROR: (X) => { const g = X.V.glass; X.glassPts.mirror = rpPts(box(g.x0, g.y0, g.x1, g.y1), 90); X.back = F(po(box(-60, -60, 1140, 1240)), M.roof) + T(rp(box(g.x0 - 30, g.y0 - 30, g.x1 + 30, g.y1 + 30), 110), M.chromeS) + T(po(X.glassPts.mirror), M.win); X.pts = { mirror: { x: 540, y: 865 }, handL: X.V.handsPast[0], handR: X.V.handsPast[1] }; },
  PHONE: (X) => { const m = X.V.mirror; X.back = F(po(box(-60, 1000, 1140, 1980)), M.dash); X.glassPts.mirror = rpPts(box(m.x0, m.y0, m.x1, m.y1), 40); X.back += T(po(X.glassPts.mirror), M.win); X.pts = { phone: { x: 541, y: 1154 }, mirror: { x: 539, y: 343 } }; },
  OUT: (X) => { const s = X.V.screen, m = X.V.mirror, w = X.V.wheel; X.stand = F(po(box(-60, -60, 1140, 1400)), M.sky2); X.glassPts.windscreen = rpPts(box(-60, s.y0, 1140, s.y1), 30); X.glassPts.mirror = rpPts(box(m.x - m.w / 2, m.y - m.h / 2, m.x + m.w / 2, m.y + m.h / 2), 50); X.back = F(po(box(-60, -60, 1140, s.y0)), M.roof) + T(po(X.glassPts.mirror), M.win) + F(po(box(-60, s.y1, 1140, 1980)), M.dash); X.front = I(oval(w.x, w.y, w.rx, w.ry), 40); X.pts = { mirror: m, wheel: w }; },
  REAR: (X) => { const s = X.V.seat, d = X.V.door; X.back = F(po(box(-60, -60, 1140, 1980)), M.roof) + T(rp(box(s.x0, s.y0, s.x1, s.y1), 60), M.seat) + T(po(box(d.x0, d.y0, d.x1, d.y1)), M.win); X.glassPts.door = box(d.x0, d.y0, d.x1, d.y1); X.pts = { dent: X.V.dent, door: { x: 55, y: 1100 } }; },
};
GREY.RACE_SEAT = GREY.SEAT;
GREY.FRONT_IN = (X) => {
  const W = BP.TWIN; X.glassPts.mirror = rpPts(box(W.mirror.glass.x0, W.mirror.glass.y0, W.mirror.glass.x1, W.mirror.glass.y1), 70); const R = (q, c, r = 40) => T(rp(box(...q), r), c);
  X.back = F(po(box(-60, -60, 1140, 1980)), M.roof) + R(W.rear.window, M.win) + R(W.rear.back, M.seat) + R(W.rear.head, M.seatL) + R(W.rear.cushion, M.seatL) + R([-60, W.seatPass.y0, W.seatPass.x1, W.seatPass.y1], M.seatS) + R(W.seatHis.back, M.seat, 90) + R(W.seatHis.head, M.seatL) + T(rp(W.mirror.frame, 50), M.chromeS) + T(po(X.glassPts.mirror), M.win);
  X.front = L(oval(W.wheel.x, W.wheel.y, W.wheel.rx, W.wheel.ry, 1, 16, 0), M.wheel, 44) + F(po(box(-60, W.dashY + 30, 1140, 1980)), M.dash);
  X.pts = { wheel: W.wheel, handL: W.hands[0], handR: W.hands[1], eye: W.eye };
};
GREY.FACE = GREY.FRONT_IN;
const PAINT = {};
// ================================================================= THE CALL
export function inside(view, t = 0, o = {}) { if (!GREY[view]) throw new Error(`bd taxi: no view "${view}" (have ${VIEWS.join(", ")})`); const X = ctx(view, t, o); X.defs += SX.texDefs(); (PAINT[view] ?? GREY[view])(X); return finish(X); }
export function insideLight(view, o = {}) { return ""; }
export function rimFrom(view, o = {}) { return { side: -1, col: E.rimIce, a: 0.7 }; }
export function beamOf(view, o = {}) { return { apex: [BP.TWIN.eye.x, BP.TWIN.eye.y], a: [610, 940], b: [905, 960] }; }
