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
const { r1, r2, D, jj, ease, F, L, C, G, I, sp, po, rp, rpPts, box, oval, T, stroke, sheen, tex, lin, rad, K: C2, vinyl, seams, film, dent, own } = SX;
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
  const whole = (s) => s.replace(/ d="[^"]+"/g, (m) => m.replace(/(\d{3,})\.\d+/g, "$1")), q = SX.share({ stand: whole(X.stand), back: whole(X.back), mid: X.mid, front: X.front, light: X.light, defs0: X.defs });
  return { view: X.view, stand: w(q.stand), back: `<defs>${q.defs0}${q.defs}</defs>` + (X.o.stand ? w(q.stand) : "") + w(q.back), mid: w(q.mid), front: w(q.front), light: w(q.light), glass, at, wrap: (s) => (s ? `<g transform="${tr}">${s}</g>` : "") };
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
GREY.RACE_SEAT = (X) => { X.V = BP.VIEWS.SEAT; GREY.SEAT(X); };
GREY.FRONT_IN = (X) => {
  const W = BP.TWIN; X.glassPts.mirror = rpPts(box(W.mirror.glass.x0, W.mirror.glass.y0, W.mirror.glass.x1, W.mirror.glass.y1), 70); const R = (q, c, r = 40) => T(rp(box(...q), r), c);
  X.back = F(po(box(-60, -60, 1140, 1980)), M.roof) + R(W.rear.window, M.win) + R(W.rear.back, M.seat) + R(W.rear.head, M.seatL) + R(W.rear.cushion, M.seatL) + R([-60, W.seatPass.y0, W.seatPass.x1, W.seatPass.y1], M.seatS) + R(W.seatHis.back, M.seat, 90) + R(W.seatHis.head, M.seatL) + T(rp(W.mirror.frame, 50), M.chromeS) + T(po(X.glassPts.mirror), M.win);
  X.front = L(oval(W.wheel.x, W.wheel.y, W.wheel.rx, W.wheel.ry, 1, 16, 0), M.wheel, 44) + F(po(box(-60, W.dashY + 30, 1140, 1980)), M.dash);
  X.pts = { wheel: W.wheel, handL: W.hands[0], handR: W.hands[1], eye: W.eye };
};
GREY.FACE = GREY.FRONT_IN;
const PAINT = {};
const frac = (v) => v - Math.floor(v), bbOf = (p) => { const a = p.map((q) => q[0]), b = p.map((q) => q[1]); return [Math.min(...a), Math.min(...b), Math.max(...a), Math.max(...b)]; };
// ================================================================= the wet night behind a pane: dark street, lamps that drift past, rain, drops on the glass
// pts = the hole; o { vp [x, y] (lamps run into it: rear window) | pass -1 / 1 (side window: lamps slide past), seed, glass true (drops), n lamps }
function night(X, pts, o = {}) {
  const [x0, y0, x1, y1] = bbOf(pts), w = x1 - x0, h = y1 - y0, d = rp(pts, o.r ?? 20), s = o.seed ?? 1, tr = X.track; let far = "", glow = "", st = "", rf = "";
  if (o.vp) { const [vx, vy] = o.vp; far = F(po([[x0, y1], [x0, y0 + h * 0.2], [lerp(x0, vx, 0.3), y0 + h * 0.3], [lerp(x0, vx, 0.36), y0 + h * 0.12], [lerp(x0, vx, 0.62), y0 + h * 0.3], [vx - 20, vy], [vx + 24, vy], [lerp(vx, x1, 0.34), y0 + h * 0.34], [lerp(vx, x1, 0.4), y0 + h * 0.16], [lerp(vx, x1, 0.74), y0 + h * 0.24], [x1, y0 + h * 0.06], [x1, y1]]), M.far, 0.85) + F(po([[vx - 18, vy], [vx + 20, vy], [x1 - w * 0.1, y1 + 10], [x0 + w * 0.1, y1 + 10]]), M.roadL, 0.2); }
  else far = F(po([[x0 - 9, y1 + 9], [x0 - 9, y0 + h * 0.5], [x0 + w * 0.3, y0 + h * 0.42], [x0 + w * 0.36, y0 + h * 0.62], [x0 + w * 0.8, y0 + h * 0.55], [x1 + 9, y0 + h * 0.7], [x1 + 9, y1 + 9]]), M.far, 0.8);
  const N = o.n ?? 6; for (let i = 0; i < N; i++) {
    const c = i % 3 === 1 ? E.rimWarm : E.street, lane = hash(s + i * 3.3); let x, y, r, a;
    if (o.vp) { const u = frac(tr / 62 + i / N), z = (1 - u) ** 2.1, sd = i % 2 ? 1 : -1; x = o.vp[0] + sd * (0.12 + z) * w * (0.36 + 0.18 * lane); y = o.vp[1] - z * h * (0.3 + 0.35 * lane) - 4; r = 4 + 17 * z; a = Math.min(1, u * 7, (1 - u) * 5); }
    else { const u = frac(tr / 34 + i / N + hash(s)); x = o.pass > 0 ? lerp(x0 - 30, x1 + 30, u) : lerp(x1 + 30, x0 - 30, u); y = y0 + h * (0.2 + 0.3 * lane); r = 9 + 9 * lane; a = 1; }
    r *= o.k ?? 1; glow += F(oval(x, y, r * 2.3, r * 1.7, i, 9, 0.12), c, 0.16 * a) + F(oval(x, y, r * 1.25, r, i + 4, 8, 0.1), c, 0.45 * a) + F(oval(x, y, r * 0.55, r * 0.45, i + 7, 7), E.white, 0.6 * a); rf += o.vp ? F(BD.taper([[x, o.vp[1] + (y1 - o.vp[1]) * 0.25 + r], [x + 3, y1 - h * 0.12], [x - 2, y1 + 6]], 1, 2, r * 1.1, i).replace(/-?\d+\.\d+/g, (z) => r1(+z)), c, 0.3 * a) : ""; }
  const n = Math.round((w * h) / 2600); for (let i = 0; i < Math.min(80, n); i++) { const l = (16 + 24 * hash(s + i * 5)) * (o.k ?? 1), v = 900 + 500 * hash(i), y = y0 - 40 + frac(hash(s + i * 1.7) + (X.t * v) / (h + 80)) * (h + 80), x = x0 + hash(s + i * 2.9) * (w + 30); st += `M${r1(x)},${r1(y)}l${r1(-l * 0.22)},${r1(l)}`; }
  const g = o.glass === false ? "" : rainGlass(X.t, { rect: [x0, y0, x1, y1].map(r1), seed: s, k: o.dk ?? 0.72, scene: { dark: M.win, light: E.drop, mid: M.winL, lamps: [] } });
  return F(d, lin(0, y0, 0, y1, M.sky, [mix(M.win, M.sky2, 0.5), 0.6], M.win)) + C(d, far + rf + glow + L(st, M.wet, 2.4 * (o.k ?? 1), 0.55) + g + (o.sheen === false ? "" : F(po([[x0 + w * 0.6, y0], [x0 + w * 0.72, y0], [x0 + w * 0.52, y1], [x0 + w * 0.38, y1]]) + po([[x0 + w * 0.76, y0], [x0 + w * 0.79, y0], [x0 + w * 0.6, y1], [x0 + w * 0.565, y1]]), M.winL, 0.16)) + G("translate(0 6)", L(d, BD.INK, 16, 0.4)));
}
// a rubber-framed pane
const windowOf = (X, name, pts, o = {}) => { X.glassPts[name] ??= rpPts(pts, o.r ?? 20); const d = rp(pts, o.r ?? 20), f = o.f ?? 16; return L(d, BD.INK, f * 2 + 9) + L(d, M.dash, f * 2 - 4) + G("translate(-2 -4)", L(d, M.dashL, 3.4, 0.55)) + night(X, pts, o) + I(d, 6, o.seed ?? 1); };
// a panel of roof lining / plastic: base, dark side cut, worn light edge
const panel = (d, bb, a, b, o = {}) => T(d, lin(bb[0], bb[1], bb[0] + (o.dx ?? 0), bb[3], a, b), (o.extra ?? "") + tex(d, 0.8) + (o.edge ? G(`translate(${o.off ?? "0 6"})`, L(d, o.edge, o.ew ?? 7, o.ea ?? 0.5)) : ""), o.w ?? 7, o.seed ?? 1);
// ================================================================= seats seen from the front (FRONT_IN, the mirror)
function headrest(b, o = {}) { const [x0, y0, x1, y1] = b, w = x1 - x0, h = y1 - y0, k = o.k ?? 1, d = rp([[x0 + w * 0.03, y0], [x1 - w * 0.03, y0], [x1, y0 + h * 0.5], [x1 - w * 0.02, y1], [x0 + w * 0.02, y1], [x0, y0 + h * 0.5]], [h * 0.26, h * 0.26, h * 0.3, h * 0.26, h * 0.26, h * 0.3]); const post = [0.22, 0.78].map((u) => T(po(box(x0 + w * u - 7 * k, y1 - 6, x0 + w * u + 7 * k, y1 + (o.post ?? 30) * k)), M.chrome, F(po(box(x0 + w * u, y1 - 6, x0 + w * u + 9 * k, y1 + 60 * k)), M.chromeS), 5 * k)).join("");
  return post + vinyl(d, b, { seed: o.seed ?? 3, k, side: o.side, tone: o.tone, w: 8 * k, extra: L(sp([[x0 + w * 0.05, y1 - h * 0.2], [x0 + w * 0.5, y1 - h * 0.15], [x1 - w * 0.05, y1 - h * 0.2]], false), BD.INK, 3.6 * k, 0.55) }) + C(d, film(b, { seed: (o.seed ?? 3) + 2, k: k * 0.85, lines: 2, a: o.a ?? 1 })); }
function seatBack(pts, r, xs, ys, o = {}) { const b = bbOf(pts), d = rp(pts, r), k = o.k ?? 1; return vinyl(d, b, { seed: o.seed ?? 5, k, side: o.side, tone: o.tone, w: 8.5 * k, extra: seams(xs, ys[0], ys[1], k) + (o.cross ? L(sp(o.cross, false), M.seatL, 5 * k, 0.5) + G(`translate(0 ${-6 * k})`, L(sp(o.cross, false), BD.INK, 5 * k, 0.85)) : "") + (o.extra ?? "") }) + C(d, film([b[0], b[1], b[2], Math.min(b[3], o.yFilm ?? b[3])], { seed: (o.seed ?? 5) + 1, k, lines: o.lines ?? 3, tape: o.tape, a: o.a ?? 1 }) + (o.over ?? "")); }
// ================================================================= what the mirror shows without her: the back seat, the rear window (local 936 x 368, open above and below)
function reflection(X, gb, o = {}) {
  const s = (gb[2] - gb[0]) / 936, oy = (gb[1] + gb[3]) / 2 - 184 * s, tn = 0.22, W1 = [[150, -46], [786, -46], [800, 205], [136, 205]], old = X.o.old;
  const pane = (p, q) => L(rp(p, 16), BD.INK, 25) + L(rp(p, 16), M.roofS, 15) + night(X, p, q) + I(rp(p, 16), 5);
  const g = F(po(box(-40, -260, 976, 640)), lin(0, -200, 0, 210, M.roofS, M.roof)) + L(sp([[-20, -96], [200, -84], [468, -90], [736, -84], [960, -96]], false), M.roofL, 5, 0.5) + pane([[-30, -20], [70, -30], [104, 190], [-30, 200]], { pass: -1, seed: 21, n: 2, glass: false, k: 0.8, sheen: false }) + pane([[866, -30], [966, -20], [966, 200], [832, 190]], { pass: 1, seed: 27, n: 2, glass: false, k: 0.8, sheen: false }) + pane(W1, { vp: [468, 118], seed: 24, n: 5, dk: 0.6, k: 0.85 }) + F(po(box(-40, 204, 976, 226)), M.dashS)
    + seatBack([[-60, 214], [330, 214], [330, 560], [-60, 560]], [60, 20, 0, 0], [[60, 52], [142, 138], [226, 224]], [262, 470], { seed: 31, k: 0.8, tone: tn, lines: 2 }) + seatBack([[606, 214], [996, 214], [996, 560], [606, 560]], [20, 60, 0, 0], [[710, 712], [794, 798], [876, 884]], [262, 470], { seed: 35, k: 0.8, tone: tn + 0.06, lines: 2, side: -1 }) + seatBack([[330, 220], [606, 220], [606, 560], [330, 560]], [18, 18, 0, 0], [], [0, 0], { seed: 33, k: 0.8, tone: tn + 0.12, lines: 2 })
    + headrest([111, 122, 226, 226], { seed: 41, k: 0.72, tone: tn, post: 18 }) + headrest([716, 126, 838, 228], { seed: 44, k: 0.72, tone: tn, side: -1, post: 18 }) + vinyl(rp([[-60, 440], [996, 440], [996, 700], [-60, 700]], 30), [-60, 440, 996, 640], { seed: 37, k: 0.8, tone: tn });
  return G(`translate(${r1(gb[0])} ${r1(oy)}) scale(${r2(s * 100) / 100})`, g) + F(po(box(gb[0] - 9, gb[1] - 9, gb[2] + 9, gb[3] + 9)), M.win, 0.13);
}
// the mirror: casing, glass, chrome lip. frame + glass = closed points
function mirrorUnit(X, frame, glass, o = {}) {
  const k = o.k ?? 1, fd = rp(frame, (o.r ?? 46) * k), gd = po(glass), gb = bbOf(glass), fb = bbOf(frame), w = gb[2] - gb[0], h = gb[3] - gb[1]; X.glassPts.mirror = glass; let s = "";
  s += T(fd, lin(0, fb[1], 0, fb[3], mix(M.dash, M.dashL, 0.35), [M.dash, 0.4], [M.dashS, 1]), G(`translate(0 ${6 * k})`, L(fd, M.dashL, 9 * k, 0.75)) + tex(fd), 11 * k, 4) + T(rp(box(fb[0] + (fb[2] - fb[0]) / 2 - 46 * k, fb[3] - 8 * k, fb[0] + (fb[2] - fb[0]) / 2 + 46 * k, fb[3] + 20 * k), 9 * k), M.dash, F(po(box(fb[0] + (fb[2] - fb[0]) / 2, fb[3], fb[2], fb[3] + 30)), M.dashS, 0.7), 6 * k);
  s += C(gd, X.o.mirror === "towel" && !X.o.towelU && X.o.towelU !== 0 && !X.o.towelOff ? F(gd, M.win) : (X.o.reflect === false ? F(gd, M.win) : reflection(X, gb)));
  X.mid += C(gd, F(po([[gb[0] + w * 0.71, gb[1]], [gb[0] + w * 0.8, gb[1]], [gb[0] + w * 0.68, gb[3]], [gb[0] + w * 0.57, gb[3]]]), M.chromeL, 0.1) + F(po([[gb[0] + w * 0.83, gb[1]], [gb[0] + w * 0.855, gb[1]], [gb[0] + w * 0.745, gb[3]], [gb[0] + w * 0.71, gb[3]]]), M.chromeL, 0.13) + F(po([[gb[0], gb[1]], [gb[0] + w * 0.09, gb[1]], [gb[0], gb[1] + h * 0.6]]), M.chromeL, 0.1) + sheen([[gb[0] + 26 * k, gb[3] - 18 * k], [gb[0] + w * 0.2, gb[3] - 9 * k], [gb[0] + w * 0.36, gb[3] - 8 * k]], 9 * k, 7, 0.4) + G(`translate(${4 * k} ${9 * k})`, L(gd, BD.INK, 16 * k, 0.45))) + L(gd, BD.INK, 15 * k) + L(gd, M.chromeS, 8 * k) + L(gd, M.chrome, 4.4 * k, 1, ` stroke-dasharray="${[220, 14, 90, 9, 320, 20].map((v) => r1(v * k)).join(" ")}"`) + L(po([[gb[0] + w * 0.08, gb[3] + 1], [gb[0] + w * 0.4, gb[3] + 2]], false) + po([[gb[0] + w * 0.55, gb[1] - 1], [gb[0] + w * 0.93, gb[1]]], false), M.chromeL, 4 * k, 0.95);
  return s;
}
// steering wheel, worn where his hands have been for twenty years. c = { x, y, rx, ry }
function wheelOf(c, steer = 0, k = 1, o = {}) {
  const R = c.rx, ring = oval(0, 0, R, R, 7, 16, 0), a = (g, r) => [R * r * Math.cos(g * D), R * r * Math.sin(g * D)], arc = (g0, g1, r) => sp(Array.from({ length: 8 }, (_, i) => a(lerp(g0, g1, i / 7), r)), false); let nt = ""; for (let i = 0; i < 9; i++) { const g = -158 + i * 17, p = a(g, 0.92), q = a(g, 0.955); nt += `M${r1(p[0])},${r1(p[1])}L${r1(q[0])},${r1(q[1])}`; }
  const spk = [[190, 214], [-34, -10], [78, 102]].map(([g, q], i) => { const d = sp([a(g, 0.95), a((g + q) / 2 + (i ? -2 : 2), 0.58), a(g, 0.24), a(q, 0.24), a((g + q) / 2 + 9, 0.6), a(q, 0.95)], true, 0.5); return T(d, M.wheel, G("translate(0 5)", L(d, M.wheelL, 6 * k, 0.55)) + tex(d), 7 * k, i); }).join("");
  const hub = rp([a(208, 0.42), a(-90, 0.3), a(-28, 0.42), a(24, 0.42), a(90, 0.36), a(156, 0.42)], R * 0.1);
  return G(`translate(${r1(c.x)} ${r1(c.y)}) scale(1 ${r2((c.ry / c.rx) * 100) / 100}) rotate(${r1(steer)})`, spk + T(hub, lin(0, -R * 0.35, 0, R * 0.3, mix(M.wheel, M.wheelL, 0.3), M.wheel), F(rp([a(-60, 0.34), a(-28, 0.5), a(24, 0.5), a(80, 0.42)], 8), M.dashS, 0.5) + G("translate(0 6)", L(hub, M.wheelL, 6 * k, 0.7)) + tex(hub), 7 * k, 3) + L(ring, BD.INK, 62 * k) + L(ring, M.wheel, 46 * k) + L(arc(-20, 160, 1.045), M.dashS, 15 * k, 0.7) + L(arc(-172, -100, 1.03), M.wheelL, 9 * k, 0.75) + L(arc(-88, -28, 1.035), M.wheelL, 7 * k, 0.6) + L(arc(-160, -136, 1.0), M.chrome, 17 * k, 0.24) + L(arc(-46, -20, 1.0), M.chrome, 17 * k, 0.24) + L(nt, BD.INK, 5 * k, 0.8));
}
const visor = (pts, r, hx, seed) => { const b = bbOf(pts), d = rp(pts, r); return T(d, lin(b[0], b[1], b[0] + 30, b[3], mix(M.roof, M.roofL, 0.2), [M.roofL, 0.75], [M.roof, 1]), F(po([[b[0], b[1]], [b[2], b[1]], [b[2], b[1] + (b[3] - b[1]) * 0.34], [b[0], b[1] + (b[3] - b[1]) * 0.2]]), M.roofS, 0.55) + tex(d) + G("translate(0 -7)", L(d, mix(M.roofL, M.plastic, 0.3), 6, 0.6)), 9, seed) + T(rp(box(hx - 34, b[3] - 16, hx + 34, b[3] + 16), 10), M.dash, F(po(box(hx - 26, b[3] - 9, hx + 26, b[3] - 3)), M.dashL), 5); };

// ================================================================= FRONT_IN: shots 1, 11, 12, 20, 31 (and 2, closer). One layout. `driver: false` only adds the hanging belt.
PAINT.FRONT_IN = (X) => {
  const { t, o } = X, W = BP.TWIN, old = !!o.old, rd = X.S.r, sw = 3.4 * Math.sin(t * 2.2) * (0.25 + X.dr) + rd * 6; let s = "";
  // roof lining, its dome line, the stain, the lamp
  s += F(po(box(-60, -60, 1140, 1240)), lin(0, 0, 0, 1000, M.roofS, [M.roof, 0.32], [mix(M.roof, M.roofL, 0.5), 0.72], M.roof));
  s += F(sp([[-70, 860], [60, 780], [240, 735], [540, 722], [850, 735], [1010, 775], [1150, 850], [1150, 1240], [-70, 1240]]), M.roofS, 0.5) + L(sp([[-70, 850], [70, 776], [240, 732], [540, 719], [850, 732], [1006, 771], [1150, 842]], false), M.roofL, 6, 0.7) + L(sp([[-70, 858], [70, 784], [240, 740], [540, 727], [850, 740], [1006, 779], [1150, 850]], false), BD.INK, 6, 0.8) + L(sp([[120, 838], [330, 800], [540, 792], [750, 800], [930, 836]], false), M.roofL, 4, 0.4);
  if (!old) s += F(sp([[776, 742], [850, 750], [884, 786], [846, 826], [770, 832], [716, 806], [722, 762]]), "#5a4a2c", 0.2) + L(sp([[776, 742], [850, 750], [884, 786], [846, 826], [770, 832], [716, 806], [722, 762]]), "#8a7448", 4, 0.28) + L(sp([[790, 764], [836, 772], [848, 796], [800, 812], [758, 796]]), "#8a7448", 3, 0.2);
  s += tex(po(box(-60, 690, 1140, 1100)), 0.7) + SX.domeLamp(540, 762, 150, o.lamp ?? 0);
  // back pillars and windows
  s += panel(po([[60, 850], [190, 850], [200, 1120], [60, 1150]]), [60, 850, 200, 1150], M.roof, M.roofS, { edge: M.roofL, off: "5 5" }) + panel(po([[812, 850], [915, 838], [935, 1160], [806, 1120]]), [806, 838, 935, 1160], M.roofS, M.roofS, { edge: M.roofL, off: "5 5", ea: 0.3 });
  s += windowOf(X, "rear", [[182, 884], [822, 884], [806, 1086], [198, 1086]], { r: 26, vp: [505, 972], seed: 3, n: 7, f: 13 }) + windowOf(X, "sideL", [[-50, 872], [44, 880], [78, 1090], [74, 1128], [-50, 1150]], { r: 14, pass: -1, seed: 8, n: 3, glass: false }) + windowOf(X, "sideR", [[1002, 868], [1130, 836], [1130, 1180], [1002, 1146]], { r: 14, pass: 1, seed: 12, n: 3, glass: false }) + windowOf(X, "quarterR", [[922, 896], [972, 874], [976, 1138], [934, 1112]], { r: 10, pass: 1, seed: 15, n: 1, f: 9, glass: false });
  if (!old) s += SX.garland([[206, 872], [360, 898], [505, 906], [650, 898], [800, 872]], t, 1.05);
  // grab handles, her first shoes, parcel shelf
  const grip = (x, q) => T(sp([[x - 62, 826], [x - 40, 804], [x + 34, 796 + q], [x + 60, 814 + q], [x + 46, 832 + q], [x + 24, 818 + q], [x - 30, 824], [x - 44, 842]], true, 0.4), M.dash, L(sp([[x - 44, 812], [x + 30, 803 + q]], false) || po([[x - 44, 812], [x + 30, 803 + q]], false), M.dashL, 5), 5.5); s += grip(92, -12) + G("translate(1048 0) scale(-1 1)", grip(76, -6));
  if (!old) s += SX.shoes(104, 830, 60, sw);
  s += F(po(box(150, 1096, 900, 1128)), M.dashS) + L("M160,1100H890", M.dashL, 4, 0.5) + F(po([[-60, 1140], [74, 1132], [150, 1120], [120, 1500], [-60, 1500]]), M.dashS) + F(po([[860, 1130], [1140, 1190], [1140, 1980], [860, 1980]]), M.dashS) + L(po([[925, 1168], [1140, 1212]], false), M.dashL, 6, 0.6);
  // the back seat: dent and film are the same everywhere
  s += seatBack([[400, 1124], [1010, 1124], [1010, 1470], [396, 1470]], [18, 50, 0, 0], [[430, 428], [560, 560]], [1210, 1460], { seed: 14, tone: 0.25, lines: 2, cross: [[404, 1206], [600, 1202], [1000, 1206]] });
  s += seatBack([[104, 1122], [398, 1122], [402, 1474], [72, 1474], [84, 1220]], [54, 24, 0, 20, 60], [[156, 146], [212, 206], [270, 268], [330, 332]], [1212, 1462], { seed: 9, lines: 3, cross: [[92, 1212], [240, 1204], [398, 1208]] }) + headrest([194, 1036, 372, 1140], { seed: 17, k: 0.9 }) + (old ? "" : SX.crochet([204, 1052], [362, 1052], 34, -5));
  s += T(sp([[128, 1010], [152, 1004], [162, 1120], [134, 1126]], true, 0.4), M.belt, L("M139,1016L146,1118", C2.blackL, 5, 0.7), 5);
  s += F(po(box(60, 1560, 1000, 1900)), M.seatD) + vinyl(rp([[120, 1452], [1000, 1452], [1000, 1590], [110, 1590]], 30), [110, 1452, 700, 1590], { seed: 22, extra: L(sp([[116, 1548], [300, 1556], [600, 1552]], false), BD.INK, 5, 0.7) + L("M268,1460L262,1548M404,1460L408,1550", BD.INK, 4, 0.7) }) + film([124, 1456, 440, 1590], { seed: 26, k: 0.8, lines: 2 });
  s += F(po([[400, 1130], [470, 1126], [440, 1300], [404, 1600], [330, 1600], [372, 1400]]), M.seatD, 0.4) + F(oval(284, 1158, 100, 22, 5), M.seatD, 0.5) + F(po(BD.wob([[86, 1380], [70, 1600], [420, 1600], [410, 1500], [300, 1520], [180, 1470]], 5, 8, 60)), M.seatD, 0.3);
  if (o.pressSeat) s += C(rp([[86, 1122], [398, 1122], [402, 1590], [72, 1590]], 30), dent(246, 1330, 104, 124, o.pressSeat, 3));
  s += SX.buckle(388, 1458, 0.8, 8) + T(rp(box(374, 1436, 402, 1450), 5), C2.red, "", 4);
  // between the seats: tunnel, box, hand brake
  s += F(po([[150, 1600], [470, 1600], [470, 1900], [150, 1900]]), BD.INK, 0.45) + panel(rp([[218, 1690], [402, 1684], [446, 1900], [176, 1900]], 22), [176, 1684, 446, 1900], M.dash, M.dashS, { edge: M.dashL }) + T(rp([[238, 1708], [384, 1703], [404, 1800], [216, 1806]], 16), M.dashS, G("translate(0 5)", L(rp([[238, 1708], [384, 1703], [404, 1800], [216, 1806]], 16), M.dashL, 4, 0.5)), 5);
  // passenger seat (cut by the picture's edge), the cake on it, buckled in
  s += headrest([-150, 1022, 76, 1212], { seed: 51, side: 1 }) + (old ? "" : SX.crochet([-60, 1040], [66, 1040], 46, -4)) + seatBack([[-160, 1246], [96, 1250], [150, 1310], [176, 1560], [170, 1900], [-160, 1900]], [0, 50, 50, 60, 0, 0], [[70, 88]], [1330, 1880], { seed: 54, lines: 2, cross: [[-160, 1520], [0, 1516], [90, 1512]], tape: old ? null : [52, 1420, 92, -12] });
  if (o.cake !== false) s += SX.cakeSmall(4, 1812, 330, { belt: true, warm: 0.35 + 0.4 * (o.warm ?? 0) });
  // his seat
  s += seatBack([[462, 1262], [560, 1244], [980, 1244], [1090, 1290], [1140, 1400], [1140, 1900], [398, 1900], [408, 1560], [436, 1330]], [50, 60, 60, 60, 60, 0, 0, 40, 60], [[548, 538], [656, 652], [776, 776], [874, 878], [980, 990]], [1510, 1890], { seed: 61, lines: 4, cross: [[540, 1512], [770, 1500], [988, 1512]], extra: L(sp([[556, 1286], [536, 1400], [540, 1512]], false), BD.INK, 5, 0.8) + L(sp([[976, 1286], [990, 1400], [988, 1512]], false), BD.INK, 5, 0.8) + L(sp([[562, 1288], [543, 1400], [547, 1506]], false), M.seatL, 4, 0.5), tape: old ? null : [612, 1306, 96, 9] }) + headrest([563, 1022, 950, 1236], { seed: 64, k: 1.15 });
  s += F(sp([[590, 1262], [756, 1250], [930, 1262], [900, 1290], [760, 1300], [620, 1292]]), M.seatD, 0.55) + F(po(box(-60, 1480, 1140, 1900)), lin(0, 1480, 0, 1880, [BD.INK, 0, 0], [BD.INK, 1, 0.6])) + F(po(box(-60, 1000, 150, 1900)), lin(-20, 0, 150, 0, [BD.INK, 0, 0.42], [BD.INK, 1, 0]));
  // belt post on our right
  s += panel(po([[1064, 820], [1150, 800], [1150, 1330], [1076, 1330]]), [1064, 800, 1150, 1330], M.roof, M.roofS, { edge: M.roofL, off: "6 0" }) + T(rp([[1028, 958], [1068, 950], [1080, 1026], [1034, 1034]], 12), M.dash, F(po(box(1040, 1000, 1070, 1014)), BD.INK) + L("M1038,966L1062,961", M.dashL, 5), 5);
  // visors, her drawing, plate, stalk, jasmine, mirror
  s += F(po(box(-60, -60, 1140, 40)), M.roofS) + visor([[-60, 8], [276, 14], [338, 162], [312, 190], [-60, 214]], [0, 26, 40, 26, 0], 206, 2) + visor([[806, 14], [1140, 6], [1140, 218], [768, 186], [742, 160]], [26, 0, 0, 26, 40], 872, 5) + (old ? "" : SX.drawing(142, 118, 186, -5));
  s += T(sp([[506, 118], [574, 118], [562, 180], [558, 276], [522, 276], [518, 180]], true, 0.35), M.dash, F(po(box(542, 100, 580, 290)), M.dashS, 0.7) + L("M524,140L530,264", M.dashL, 6, 0.8), 7) + panel(rp([[440, 60], [640, 60], [626, 132], [454, 132]], 16), [440, 60, 640, 132], mix(M.dash, M.dashL, 0.3), M.dash, { edge: M.dashL });
  s += mirrorUnit(X, W.mirror.frame, rpPts([[78, 318], [150, 296], [540, 291], [930, 296], [1002, 318], [998, 610], [930, 664], [540, 670], [150, 664], [82, 610]], [40, 70, 0, 70, 40, 44, 70, 0, 70, 44], 3)) + (old ? "" : SX.jasmine(588, 118, 158, sw * 1.5, 0.95));
  X.back = s;
  // in front of him: wheel, dash, coin tray, little fan, belt
  let f = "";
  if (o.driver === false) { const q = 5 * Math.sin(t * 1.9) * X.dr; X.back += L(sp([[1050, 1000], [1024 + q * 0.3, 1130], [972 + q, 1290]], false), BD.INK, 60) + L(sp([[1050, 1000], [1024 + q * 0.3, 1130], [972 + q, 1290]], false), M.belt, 47) + L(sp([[1036, 1008], [1010 + q * 0.3, 1130], [960 + q, 1284]], false), C2.blackL, 5, 0.8) + L(sp([[1066, 1008], [1040 + q * 0.3, 1138], [990 + q, 1290]], false), BD.INK, 5, 0.6) + SX.buckle(966 + q, 1312, 1.35, 20 + q); }
  f += wheelOf(W.wheel, o.steer ?? 0) + (old ? "" : SX.fan(318, 1652, 74, t, o.fanOn ?? 1));
  const dd = sp([[-80, 1800], [150, 1802], [360, 1790], [520, 1762], [760, 1740], [980, 1752], [1160, 1780], [1160, 2000], [-80, 2000]], true, 0.5); f += T(dd, lin(0, 1740, 0, 1930, mix(M.dash, M.dashL, 0.35), [M.dash, 0.3], M.dashS), F(sp([[-90, 1870], [260, 1862], [520, 1826], [800, 1810], [1170, 1846], [1170, 2020], [-90, 2020]]), M.dashS, 0.7) + tex(dd) + G("translate(0 9)", L(dd, M.dashL, 9, 0.75)), 10, 6) + (old ? "" : SX.coinTray(330, 1850, 210));
  X.front = f + towelOn(X, null);
  X.pts = { wheel: { ...W.wheel }, handL: W.hands[0], handR: W.hands[1], eye: W.eye, belt: { x: 1050, y: 1000 }, mirror: { x: 540, y: 478 }, mirrorHand: { x: 836, y: 668 }, headrest: { x: 756, y: 1030 }, cake: { x: 4, y: 1812, w: 330 }, seat: { x: 760, y: 1400 }, dent: { x: 246, y: 1330 }, lamp: { x: 540, y: 762 }, dash: { x: 560, y: 1790 } };
};
PAINT.FACE = PAINT.FRONT_IN;
const towelOn = (X, b) => { const o = X.o; if (o.mirror !== "towel") return ""; return SX.mirrorTowel(X.t, { ...(b ? { box: b } : {}), u: o.towelU, since: o.towelSince, off: o.towelOff, from: o.towelFrom, to: o.towelTo }); };
// ================================================================= THE CALL
export function inside(view, t = 0, o = {}) { if (!GREY[view]) throw new Error(`bd taxi: no view "${view}" (have ${VIEWS.join(", ")})`); const X = ctx(view, t, o); SX.takeDefs(); X.defs += SX.texDefs(); (PAINT[view] ?? GREY[view])(X); if (PAINT[view]) X.light += lightOf(X); X.defs += SX.takeDefs(); return finish(X); }
// ================================================================= light
export const insideLight = (view, o = {}) => own(() => lightOf({ view, o, t: o.t ?? 0, track: o.track ?? (o.t ?? 0) * (o.drive ?? 0) * 8, V: BP.VIEWS[view] ?? {} }))();
// her beam: from the eye, hand-cut edges, a brighter core, dust and drops in it. q = beamOf()
function beamSvg(q, t, a) {
  if (a < 0.01) return ""; const [A0, A1] = q.from, [ax, ay] = A0, [bx, by] = A1, P = (u, v) => [lerp(lerp(ax, q.a[0], u), lerp(bx, q.b[0], u), v), lerp(lerp(ay, q.a[1], u), lerp(by, q.b[1], u), v)], U = q.end ?? 1.25, ed = (v, s, j) => Array.from({ length: 9 }, (_, i) => { const u = (U * i) / 8, p = P(u, v); return [p[0] + jj(s + i, j * u), p[1]]; }), m0 = P(0, 0.5), m1 = P(U, 0.5), g = (k) => lin(m0[0], m0[1], m1[0], m1[1], [E.yellowL, 0, 0.75 * k], [E.yellow, 0.3, 0.5 * k], [E.yellow, 0.72, 0.4 * k], [E.yellow, 1, 0]);
  let mo = "", dr = ""; for (let i = 0; i < 34; i++) { const u = 0.06 + (U - 0.2) * frac(hash(i) + t * (0.012 + 0.02 * hash(i + 50))), v = clamp(0.08 + 0.84 * hash(i * 3.1) + 0.05 * Math.sin(t * 0.9 + i)), p = P(u, v), r = 1.6 + 3 * hash(i * 7) ** 2; mo += oval(p[0], p[1], r, r, i, 5); if (i % 6 === 0) dr += SX.teardrop(p[0] + 9, p[1] + 20, 3.4, 2); }
  const po2 = q.pool; return `<g style="mix-blend-mode:screen">${F(po(ed(0, 3, 9).concat(ed(1, 23, 9).reverse())), g(0.72 * a)) + F(po(ed(0.2, 43, 7).concat(ed(0.76, 63, 7).reverse())), g(0.6 * a)) + (po2 ? F(oval(po2.x, po2.y, po2.rx, po2.ry, 5, 11, 0.07, po2.rot ?? 0), E.yellow, 0.13 * a) + F(oval(po2.x + 6, po2.y - 4, po2.rx * 0.66, po2.ry * 0.62, 9, 10, 0.08, po2.rot ?? 0), E.yellowL, 0.12 * a) : "")}</g>` + F(mo, E.yellowL, 0.75 * a) + F(dr, E.white, 0.7 * a);
}
// cold street light that wanders over seats and faces: a slanted band of green, now and then amber
function street(X, y0, y1, a = 1) { let s = ""; for (let i = 0; i < 2; i++) { const u = frac(X.track / 46 + i * 0.5 + 0.18), x = lerp(-420, 1420, u), c = i ? E.rimWarm : E.street, k = (i ? 0.15 : 0.27) * a; s += F(po(BD.wob([[x - 60, y0], [x + 250, y0], [x + 90, y1], [x - 260, y1]], 3 + i, 9, 120)), lin(x - 230, 0, x + 230, 0, [c, 0, 0], [c, 0.35, k], [c, 0.62, k * 0.8], [c, 1, 0])); } return `<g style="mix-blend-mode:screen">${s}</g>`; }
const flashOn = (a) => (a > 0.01 ? `<g style="mix-blend-mode:screen">${F(po(box(-60, -60, 1140, 1980)), lin(0, 0, 0, 1920, [E.rimIce, 0, 0.5 * a], [E.whiteLamp, 0.5, 0.62 * a], [E.rimIce, 1, 0.3 * a]))}</g>` : "");
const STREET = { FRONT_IN: [700, 1800], FACE: [700, 1800], OUT: [1330, 1930], SEAT: [-20, 1930], RACE_SEAT: [-20, 1930], PROFILE: [-20, 1930], MIRROR: [-20, 560], PHONE: [1000, 1930], REAR: [-20, 1930] };
function lightOf(X) {
  const { view, o, t } = X, wm = o.warm ?? 0, w = X.V, b = STREET[view]; let s = X.o.old ? "" : street(X, b[0], b[1], 0.55 + 0.45 * (X.dr ?? 0));
  if (o.beam) s += beamSvg(beamOf(view, o), t, o.beam);
  const spill = (x, y, r, a) => `<g style="mix-blend-mode:screen">${F(oval(x, y, r, r * 0.9, 3, 14, 0.03), rad(x, y, r, [E.rimWarm, 0, 0.5 * a], [E.rimWarm, 0.5, 0.2 * a], [E.rimWarm, 1, 0]))}</g>`;
  if (wm) s += view === "SEAT" ? spill(w.lid.cx, w.lid.cy + 160, 620, 0.55 * wm) : view === "PHONE" ? spill(541, 1154, 900, 0.6 * wm) : view === "PROFILE" ? spill(1010, 1400, 720, 0.8 * wm) : view === "OUT" ? spill(780, 1560, 480, 0.8 * wm) : spill(view.startsWith("F") ? 640 : 500, 1700, 640, 0.7 * wm);
  if (o.flash) s += flashOn(o.flash);
  return s;
}
export function rimFrom(view, o = {}) { if ((o.beam ?? 0) > 0.5) return { side: -1, col: E.rimWarm, a: 0.9 * o.beam }; if (o.flash > 0.3) return { side: view === "PROFILE" ? 1 : -1, col: E.whiteLampL, a: o.flash }; if ((o.warm ?? 0) > 0.4) return { side: view === "PROFILE" ? 1 : -1, col: E.rimWarm, a: 0.55 + 0.35 * o.warm }; return { side: view === "REAR" || view === "PROFILE" ? -1 : -1, col: o.old ? E.rimWarm : E.rimIce, a: 0.7 }; }
export function beamOf(view, o = {}) {
  const I0 = BP.TWIN.eye, em = o.driver === false, q = { from: [[I0.x - 34, I0.y + 22], [I0.x + 36, I0.y - 14]], a: em ? [596, 950] : [640, 950], b: em ? [812, 930] : [884, 930], end: em ? 2.05 : 1.16, pool: em ? { x: 908, y: 1345, rx: 200, ry: 118, rot: 28 } : { x: 758, y: 936, rx: 118, ry: 58 } };
  if (view === "MIRROR") { const l = BP.VIEWS.MIRROR.heads.lady, e = { x: l.x - 158, y: l.y - 42 }; return { from: [[e.x - 48, e.y + 30], [e.x + 50, e.y - 20]], a: [470, 1500], b: [900, 1470], end: 1.3 }; }
  if (view === "OUT") { const l = BP.VIEWS.OUT.heads.lady, e = { x: l.x - 56, y: l.y - 14 }; return { from: [[e.x - 16, e.y + 10], [e.x + 18, e.y - 6]], a: [420, 900], b: [640, 940], end: 1.3 }; }
  return q;
}
