// Black-Eyed Children, slice p2c: shots 19-21 (45.30-56.10). June kneels and wraps the girl, the small hand closes on hers, the boots stop at the sill,
// the girl lets go, June falls back and kicks the door shut, bolt and chain, Sam warms the white hand.
// Spec: SHOT-SPEC-P2.md shots 19-21. Nothing here is chosen by the builder: every pose, camera and time is the spec's or timing.json's.
import * as K from "../kit.mjs";
import { dw } from "../../../../../tools/svg2d/lib/folklore/stock/doorway.mjs";
import { sib, drawSib, KS } from "../../../../../tools/svg2d/lib/folklore/stock/siblings.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo } from "../../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { drawLayered } from "../../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { torso as torsoOf } from "../../../../../tools/svg2d/lib/kit/skeleton.mjs";
const { BW, LB, BP, BE, BD } = K;

const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const pxHH = (p, at) => [(p[0] - at.x) / at.k, (at.y - p[1]) / at.k];
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], lerp3 = (a, b, u) => a.map((q, i) => lerp(q, b[i], u)), add3 = (a, b) => a.map((q, i) => q + b[i]);
const DBG = process.env.P2C_DBG;

// June's LEFT hand frozen white from 47.15: 47.20-48.60 in steps of .25 (0 before)
const whiteAt = (t) => (t < 47.15 ? 0 : clamp(Math.floor((t - 47.2) / 0.35 + 1e-6) + 1, 0, 4) / 4);
const AJ = new Map();
const actorOf = (who, mood, white, side, dir) => { const key = [who, mood, white, side, dir].join("|"); if (!AJ.has(key)) AJ.set(key, actor(who === "june" ? K.june(mood, { white, side }) : K.sam(mood, { side }), { dir })); return AJ.get(key); };

const hall = { lamps: [1, 1, 1], moon: 0, snowIn: 0, closet: 0, max: 0.3, room: true };
const MEET = [-8, 128, 52];                                        // plan point where the two hands meet (19B)
const meetPx = (v) => { const q = BW.camera(v).project(MEET); return [q.x, q.y]; };
const boxOf = (p, r) => [p[0] - r, p[1] - r, p[0] + r, p[1] + r];

// ---- the moves' shared clock (shots 19 + 20): wrap0 board 45.51 (hands let go at 46.06 = blanket u .55), touch 47.15, pull 48.2
const W0 = 45.35, MV0 = 1.9, TOUCH = 47.15, PULL = 48.2;
const mvOf = (t) => t - W0 + MV0;
const moveO = (v, Aj, D, grip, extra = {}) => {
  const sh = D.pts.shoulder;
  return { at: Aj, yaw: Aj.yaw, hold: "L", kneel0: -1.5, wrap0: MV0, touch: TOUCH - W0 + MV0, pull: PULL - W0 + MV0, grip, shoulders: [sh.L, sh.R], expr: undefined, ...extra };
};

// ---- the girl, sitting in the snow, wrapped
function girl(v, t, st, o, at = [-44, 118]) {
  const A = K.put(v, "girl", at, 10, -8, o.yaw ?? null);
  const s = st(A);
  const D = BE.drawBek("girl", s.st, { ...A, yaw: s.yaw ?? A.yaw });
  return { A, s, D };
}

// frost on June's left hand: from where the small hand touches over her fingers, hand and cuff
function frostOf(pts, grow, seed = 3) {
  if (grow <= 0) return "";
  const h = pts.handL ?? pts.holdHand, w = pts.wrL, e = pts.elbL, p = [h, w, [w[0] + 0.35 * (e[0] - w[0]), w[1] + 0.35 * (e[1] - w[1])]];
  return BE.frostWay(p, grow, { h: 0.09 * Math.hypot(e[0] - w[0], e[1] - w[1]) + 14, seed });
}

// ================================================================ THE CLASP (fix S17): June's left hand, palm half to us, and the small white hand lying over it, drawn big (stock mittens are too small to read at 260 px+)
// clasp(p0, p1, s, o) -> svg: p0 = the end of June's cuff, p1 = the end of the girl's cuff (screen px), s = px of one hand length, o = { white 0..1 (the wave from the touch to the wrist), close 0..1 (the small fingers round hers), flip }
const INKC = "#1a1328", WHITE = "#dfe8f2", WHITES = "#aebfd8", SKIN = "#f0c4a2", SKINS = "#d9a584";
const cap2 = (pts, w, fill, lw) => { const d = `M${pts[0].map(f1)}` + (pts.length === 3 ? `Q${pts[1].map(f1)} ${pts[2].map(f1)}` : `L${pts[1].map(f1)}`); return `<path d="${d}" fill="none" stroke="${INKC}" stroke-width="${f1(w + 2 * lw)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${f1(w)}" stroke-linecap="round"/>`; };
function f1(v) { return Math.round(v * 10) / 10; }
export function clasp(p0, p1, s, o = {}) {
  const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / s, flip = o.flip ? -1 : 1, lw = clamp(0.022 * s, 3, 5.5), mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
  const X = (x, y) => [x * s, y * s], a0 = -L / 2, a1 = L / 2, cl = o.close ?? 1, id = LB.uid("clw"), wv = o.white ?? 1;
  const P = (str) => str.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, a, b) => `${f1(a * s)},${f1(b * s)}`);
  const gS = LB.tint(BE.GIRL.colours.skin), gD = LB.tint(BE.GIRL.colours.skinS), gN = LB.tint(BE.GIRL.colours.nail);
  const palm = P(`M${a0 - 0.12},-0.15 C${a0 + 0.12},-0.16 ${a0 + 0.22},-0.27 -0.18,-0.27 C0.05,-0.27 0.35,-0.2 0.45,-0.05 L0.45,0.2 C0.36,0.36 0.05,0.4 -0.14,0.35 C${a0 + 0.3},0.3 ${a0 + 0.18},0.18 ${a0 - 0.12},0.16 Z`);
  const palmOf = (c, d) => `<path d="${palm}" fill="${c}"/><path d="${P(`M${a0 - 0.12},0.16 C${a0 + 0.18},0.18 ${a0 + 0.3},0.3 -0.14,0.35 C0.05,0.4 0.36,0.36 0.45,0.2 C0.2,0.27 -0.05,0.27 -0.2,0.2 C-0.35,0.1 ${a0 + 0.12},0.07 ${a0 - 0.12},0.06 Z`)}" fill="${d}"/><path d="${P(`M-0.3,-0.2 C-0.2,-0.1 -0.2,0.06 -0.3,0.17`)}" fill="none" stroke="${d}" stroke-width="${f1(lw)}" stroke-linecap="round"/>`;
  // June's four fingers come up from below over the small hand's edge, the thumb lies across its top
  const fing = (c, d) => [0.44, 0.31, 0.18, 0.05].map((x, i) => cap2([X(x - 0.05, 0.31), X(x + 0.05, 0.28), X(x + 0.045 - i * 0.006, 0.1 + i * 0.012)], 0.105 * s, c, lw) + `<path d="${P(`M${x - 0.012},0.17 Q${x + 0.03},0.155 ${x + 0.07},0.17`)}" fill="none" stroke="${d}" stroke-width="${f1(lw * 0.7)}"/>`).join("")
    + cap2([X(-0.26, -0.2), X(0.0, -0.33), X(0.27, -0.23)], 0.125 * s, c, lw) + `<path d="${P(`M0.24,-0.27 Q0.31,-0.27 0.32,-0.22 Q0.29,-0.2 0.24,-0.21 Z`)}" fill="${wv > 0.3 ? "#f3f7fc" : "#f8dcc6"}"/>`;
  // the ice wave: everything right of a jagged edge that runs from the touch (x .5) to beyond the wrist
  const xe = lerp(0.62, a0 - 0.3, wv); let z = `M${f1(2 * s)},${-s}L${f1(xe * s)},${-s}`; for (let i = 0; i <= 14; i++) z += `L${f1((xe + (i % 2 ? 0.09 : -0.05) * (0.6 + 0.5 * Math.abs(Math.sin(i * 2.4)))) * s)},${f1((-0.5 + i / 14) * s)}`; z += `L${f1(xe * s)},${s}L${f1(2 * s)},${s}Z`;
  const both = (fn) => (wv < 1 ? fn(SKIN, SKINS) : "") + (wv > 0 ? `<g clip-path="url(#${id})">${fn(WHITE, WHITES)}</g>` : "");
  // the small hand: back of the hand to us, four fingers laid over June's palm; open = they lift off, one after the other
  const gx = a1 + 0.12, back = P(`M${gx},-0.13 C0.42,-0.17 0.28,-0.21 0.12,-0.19 C0.02,-0.17 0.0,0.17 0.1,0.21 C0.26,0.24 0.42,0.17 ${gx},0.13 Z`);
  const sf = [0, 1, 2, 3].map((i) => { const c = clamp(cl * 1.9 - (3 - i) * 0.3), y = -0.135 + i * 0.095, len = [0.3, 0.33, 0.31, 0.25][i], a = lerp(-0.75 + i * 0.22, 0.12 + i * 0.05, c), q = [0.09 - len * 0.55 * Math.cos(a * 0.6), y + len * 0.5 * Math.sin(a * 0.6)], e = [0.09 - len * Math.cos(a), y + len * Math.sin(a) + 0.03 * c];
    return cap2([X(0.11, y), X(...q), X(...e)], 0.082 * s, gS, lw) + `<ellipse cx="${f1((e[0] + 0.005) * s)}" cy="${f1((e[1] - 0.006) * s)}" rx="${f1(0.03 * s)}" ry="${f1(0.024 * s)}" fill="${gN}"/>`; }).join("");
  const small = sf + `<path d="${back}" fill="${gS}" stroke="${INKC}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round" paint-order="stroke"/><path d="${P(`M${gx},0.13 C0.42,0.17 0.26,0.24 0.1,0.21 C0.2,0.13 0.4,0.08 ${gx},0.06 Z`)}" fill="${gD}"/>` + [0, 1, 2].map((i) => `<path d="${P(`M0.1,${-0.09 + i * 0.095} Q0.17,${-0.085 + i * 0.09} 0.22,${-0.07 + i * 0.075}`)}" fill="none" stroke="${gD}" stroke-width="${f1(lw * 0.8)}" stroke-linecap="round"/>`).join("");
  // the two cuffs lie over the wrists, so both sleeves run into the hands without a seam
  const cuff = (x, d, h, c, c2) => `<path d="${P(`M${x},${-h / 2} Q${x - d * 0.05},0 ${x},${h / 2} L${x + d * 0.2},${h / 2 - 0.01} Q${x + d * 0.16},0 ${x + d * 0.2},${-h / 2 + 0.01} Z`)}" fill="${c}" stroke="${INKC}" stroke-width="${f1(lw * 1.6)}" stroke-linejoin="round"/><path d="${P(`M${x + d * 0.01},${h * 0.18} L${x + d * 0.19},${h * 0.18} L${x + d * 0.2},${h / 2 - 0.03} L${x + d * 0.01},${h / 2 - 0.03} Z`)}" fill="${c2}"/>`;
  return `<g transform="translate(${f1(mid[0])},${f1(mid[1])}) rotate(${f1(ang / Math.PI * 180)}) scale(1,${flip})"><clipPath id="${id}"><path d="${z}"/></clipPath><path d="${palm}" fill="none" stroke="${INKC}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"/>${both(palmOf)}${small}${both(fing)}${o.cuffs === false ? "" : cuff(a0, -1, o.wJ ?? 0.62, LB.tint("#d9a032"), LB.tint("#a97722")) + cuff(a1, 1, o.wG ?? 0.56, LB.tint(BE.GIRL.colours.coat), LB.tint(BE.GIRL.colours.coatS))}</g>`;
}

// ================================================================ SHOT 19
const V19a0 = { C: [180, 112, 92], yaw: 182, pitch: 3, F: 1800, cx: 640, cy: 960, cut: [] };
const V19a1 = { ...V19a0, F: 1960, cx: 600 };
const V19b0 = { C: [-4, -34, 78], yaw: 91, pitch: 0, F: 1650, cx: 560, cy: 960, cut: ["north", "front"] };
const V19b1 = { ...V19b0, F: 2600, cx: 835, cy: 880 }, V19b2 = { ...V19b1, F: 2630 };
const T19A = (t) => (t < 46.35 ? 2.0 + 0.4 * (t - 45.3) / 1.05 : 2.4 + (t - 46.35));      // A: June's move clock: both hands stay on the cloth until 46.4

// A: she lifts the red corner from the boards and draws it up round the girl, who sits up
function scene19a(v, t, x) {
  LB.mood("snow");
  const Aj = K.put(v, "june", [34, 142], 195, 0, null), rise = sm((t - 45.36) / 0.62);
  const A = K.put(v, "girl", [-44, 118], 10, -8, null), up = clamp((t - 45.3) / 0.5);
  const gs = BE.sitStep(0, { yaw: A.yaw, t0: 99, nod: lerp(38, 4, up), hand: "L" }), D = BE.drawBek("girl", gs.st, { ...A, yaw: gs.yaw ?? A.yaw });
  const J = actorOf("june", "snow", 0, 1, Aj.yaw >= 0 ? 1 : -1), sh = D.pts.shoulder, kg = A.k;
  // the two corners: from the boards beside her feet up to her shoulders
  const lift = (q, dx) => [lerp(A.x + dx * kg, q[0], rise), lerp(A.y - 0.55 * kg, q[1], rise) - 0.25 * kg * Math.sin(Math.PI * rise)];
  const o = moveO(v, Aj, D, meetPx(v), { shoulders: [lift(sh.L, -0.5), lift(sh.R, -1.35)] });
  const s = dw("kneelWrap", J, T19A(t), o), at = { x: Aj.x + s.x * Aj.k, y: Aj.y, k: Aj.k, yaw: s.yaw, on: "floor" };
  const jSvg = drawLayered(K.june("snow", { side: 1 }), s.pose, at);
  const u = lerp(0.02, 0.8, sm((t - 45.75) / 1.1)), bl = BP.blanket("wrap", K.bekBody(D, A, true), t, { u, hands: [...s.pts.wrapHands].sort((a, b) => a[0] - b[0]), fine: false });
  if (DBG) console.error("s19A", t.toFixed(2), "june head", s.pts.head.map(Math.round), "girl", D.pts.head.map(Math.round), "hands", JSON.stringify(s.pts.wrapHands), "u", u.toFixed(2));
  x.face(s.pts.head[0], s.pts.head[1], at.k * 0.5); x.face(D.pts.head[0], D.pts.head[1], A.k * 0.5);
  const set = K.set(v, t, { hall, out: { prints: "one", heap: 0.3 }, door: { open: 100, chain: "off" }, heads: [boxOf(s.pts.head, 0.7 * at.k), boxOf(D.pts.head, 0.7 * A.k)] });
  // what is still on the boards: the rest of the heap, going up with the corner
  const hs = lerp(0.62, 0.05, sm((t - 45.4) / 0.5)), q = [A.x - 0.9 * kg, A.y + 0.12 * kg], hp = hs > 0.08 ? BP.blanket("heap", { k: kg, yaw: 0 }, t, { c: q, pitch: 14, size: hs, snow: 0, fine: false }) : { back: "", front: "" };
  return K.frame(v, t, { set, porch: [bl.back + D.back + D.body + bl.front + hp.back + hp.front], inside: [{ svg: jSvg, foot: [Aj.x, Aj.y], post: D.front, nocast: true }], la: 0.5 });
}

// the pair hand in hand from the side (19B and the start of 20B): June leans in, both hands go to the clasp, the clasp is drawn on top
const SIDE = { june: [18, 140], girl: [-40, 118], meet: [-4, 128, 50] };
// from the side her other hand stays under the blanket, behind her (loose at the frame's edge it read as a third hand in the clasp's picture)
const tuck = (s) => { s.st.pose.hands.R = { at: [-0.3, 1.25, -0.25], curl: 0.6 }; return s; };
function pairSide(v, t, o = {}) {
  const Aj = K.put(v, "june", SIDE.june, 190, 0, null), q = BW.camera(v).project(SIDE.meet), m = [q.x, q.y], gap = 0.16 * Aj.k, kj = Aj.k, gy = -60;
  const gG = [m[0] + gap, m[1] - 0.04 * kj], pull = o.pull ?? 0, gJ = [m[0] - gap, m[1] + 0.04 * kj];
  const G = girl(v, t, () => tuck(o.open ? BE.letGo(t, { yaw: gy, t0: o.open, smileAt: 4, grip: gG, hand: "L" }) : BE.sitStep(t, { yaw: gy, t0: TOUCH - 32 / 30, grip: gG, hand: "L" })), SIDE.girl.length ? { yaw: gy } : {}, SIDE.girl);
  const J = actorOf("june", "snow", whiteAt(t), 1, 1), lim = { limit: BW.camera(v).project([0, 140, 0]).x, limitSide: 1 };
  const s = dw("kneelWrap", J, mvOf(t), moveO(v, Aj, G.D, gJ, { ...lim, pullDeg: 2 })), pose = JSON.parse(JSON.stringify(s.pose));
  pose.pitch = (pose.pitch ?? 0) + (o.lean ?? 14) - 3 * pull; pose.head = { ...(pose.head ?? {}), nod: o.nod ?? pose.head?.nod ?? 10 }; if (o.expr) pose.expr = o.expr;
  let st = reachTo(J, { pose, Y: s.yaw, x: s.x }, "L", () => pxHH(gJ, Aj), { t: 1e3, step: false, lean: 0, pose: "hold" });
  const at = { x: Aj.x + st.x * kj, y: Aj.y, k: kj, yaw: st.Y, on: "floor" }, person = K.june("snow", { white: whiteAt(t), side: 1 }), pts = BP.ptsOf(person, st.pose, at);
  const jSvg = drawLayered(person, st.pose, at), H = 0.62 * kj, along = (a, b, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) / l * d, a[1] + (b[1] - a[1]) / l * d]; };
  const p0 = along(pts.wrL, pts.elbL, -0.02 * kj), gw = G.D.pts.wrist.L, ge = G.D.pts.elbow.L, p1 = along(gw, ge, 0.02 * kj);
  const cl = clasp(p0, p1, H, { white: clamp((t - TOUCH - 0.05) / 1.2), close: o.close ?? 1 });
  const grow = clamp((t - TOUCH - 0.2) / 1.05), ferns = grow > 0 ? BE.frostWay([along(p0, p1, 0.36 * H), along(p0, p1, 0.02 * H), along(p0, pts.elbL, 0.5 * H)], grow, { h: 0.2 * H, seed: 3 }) : "";
  const u = lerp(0.8, 1, clamp((t - 47.0) / 2.0)), bl = BP.blanket("wrap", K.bekBody(G.D, G.A, true), t, { u, fine: false });
  const mouth = [s.pts.mouth[0] + pts.head[0] - s.pts.head[0], s.pts.mouth[1] + pts.head[1] - s.pts.head[1]];
  return { Aj, G, at, pts, mouth, jSvg, gSvg: bl.back + G.D.back + G.D.body + bl.front, post: G.D.front + cl + ferns, pose: st.pose, st, J, p0, p1 };
}
function scene19b(v, t, x) {
  LB.mood("snow");
  const wide = t >= 47.75, pull = sm((t - PULL) / 0.12) * (1 - 0.35 * sm((t - PULL - 0.2) / 0.3));
  const p = pairSide(v, t, { close: sm((t - 46.98) / 0.2), pull, nod: lerp(14, 6, pull), expr: wide ? { state: "fear" } : t >= 47.2 ? { state: "tearful" } : { state: "calm" } });
  if (DBG) console.error("s19B", t.toFixed(2), "june head", p.pts.head.map(Math.round), "k", Math.round(p.at.k), "girl", p.G.D.pts.head.map(Math.round), "clasp", p.p0.map(Math.round), p.p1.map(Math.round));
  x.face(p.pts.head[0], p.pts.head[1], p.at.k * 0.5); x.face(p.G.D.pts.head[0], p.G.D.pts.head[1], p.G.A.k * 0.5);
  const set = K.set(v, t, { hall, out: { prints: "one", heap: 0.3 }, door: { open: 100, chain: "off" }, heads: [boxOf(p.pts.head, 0.7 * p.at.k), boxOf(p.G.D.pts.head, 0.7 * p.G.A.k)] });
  return K.frame(v, t, { set, porch: [p.gSvg], inside: [{ svg: p.jSvg, foot: [p.Aj.x, p.Aj.y], post: p.post, nocast: true }], la: 0.5 });
}
function draw19(t, x) {
  x.cap(420);
  const cut = x.cut?.[0] ?? 47.0;
  if (t < cut) return scene19a(BW.lerpView(V19a0, V19a1, sm((t - x.t0) / (cut - x.t0))), t, x);
  return scene19b(BW.lerpView(BW.lerpView(V19b0, V19b1, sm((t - 47.22) / 0.5)), V19b2, clamp((t - 47.72) / (x.t1 - 47.72))), t, x);
}

// ================================================================ SHOT 20
const V20a = { C: [150, 188, 30], yaw: 186, pitch: -6, F: 1700, cx: 418, cy: 760, cut: [] };
const V20b = { ...V20a, pitch: -22, cy: 1040 };
const V20Ba = { C: [-4, -34, 78], yaw: 91, pitch: 0, F: 1900, cx: 512, cy: 965, cut: ["north", "front"] };
const V20Bb = { C: [22, -70, 78], yaw: 91, pitch: 0, F: 1100, cx: 678, cy: 1020, cut: ["north", "front"] };
const FREE = 51.62, SEAT = 51.88, SOLE = 52.04, OPEN20 = 42;      // her hand is free; she sits; the sole is on the leaf (from here on it moves); how far the leaf stands open in 20B

// A: from behind June: her left arm goes out to the left, the girl sits between her and the boy, the clasp clear of both outlines
function scene20a(v, t, x) {
  LB.mood("snow");
  const Aj = K.put(v, "june", [36, 134], 195, 0, null), q = BW.camera(v).project([1, 130, 36]), m = [q.x, q.y], kj = Aj.k, gap = 0.23 * kj, gJ = [m[0] + gap, m[1] + 0.03 * kj], gG = [m[0] - gap, m[1] - 0.03 * kj];
  const G = girl(v, t, (A) => BE.sitStep(99, { yaw: A.yaw, grip: gG, hand: "L" }), {}, [-40, 150]);
  const bTo = K.put(v, "boy", [-31, 175], 0, -8, null), bFrom = K.put(v, "boy", [-112, 175], 0, -8, null);
  const bs = BE.bootsStep(t - 48.65, { from: bFrom, to: bTo, steps: 3, stepF: 11, yaw: bTo.yaw });
  bs.st.tilt = 10; bs.st.face = "talk"; bs.st.talk = x.talk("L15", t);
  const bD = BE.drawBek("boy", bs.st, { ...bTo, ...(bs.at ?? {}), yaw: bs.yaw ?? bTo.yaw });
  const J = actorOf("june", "snow", 1, 1, Aj.yaw >= 0 ? 1 : -1), s = dw("kneelWrap", J, mvOf(t), moveO(v, Aj, G.D, gJ, { pullDeg: 2 })), lift = sm((t - 49.9) / 0.45);
  const pose = JSON.parse(JSON.stringify(s.pose)); pose.head = { ...(pose.head ?? {}), nod: lerp(pose.head?.nod ?? 10, -14, lift) };
  // the elbow low: under the line from her shoulder to the clasp
  const st = { pose, Y: s.yaw, x: s.x }, at = { x: Aj.x + s.x * kj, y: Aj.y, k: kj, yaw: s.yaw, on: "floor" }, person = K.june("snow", { white: 1, side: 1 });
  const h = pose.hands.L, P = J.P, sL = torsoOf(pose, P).sL, mid = [0, 1, 2].map((i) => (sL[i] + h.at[i]) / 2); h.elbow = [mid[0] + 0.12, mid[1] - 0.6, mid[2]];
  const pts = BP.ptsOf(person, pose, at), jSvg = drawLayered(person, pose, at), H = 0.5 * kj;
  const along = (a, b, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) / l * d, a[1] + (b[1] - a[1]) / l * d]; };
  const p0 = pts.wrL, p1 = along(G.D.pts.wrist.L, G.D.pts.elbow.L, 0.02 * kj), cl = clasp(p0, p1, H, { flip: true });
  const ferns = BE.frostWay([along(p0, p1, 0.36 * H), along(p0, p1, 0.02 * H), along(p0, pts.elbL, 0.5 * H)], 1, { h: 0.2 * H, seed: 3 });
  const bl = BP.blanket("wrap", K.bekBody(G.D, G.A, true), t, { u: 1, fine: false });
  if (DBG) console.error("s20A", t.toFixed(2), "june head", s.pts.head.map(Math.round), "k", Math.round(kj), "boy", bD.pts.head.map(Math.round), "girl", G.D.pts.head.map(Math.round), "clasp", p0.map(Math.round), p1.map(Math.round), "m", m.map(Math.round));
  const kb = bs.at?.k ?? bTo.k; x.face(s.pts.head[0], s.pts.head[1], kj * 0.5); x.face(bD.pts.head[0], bD.pts.head[1], kb * 0.5);
  const set = K.set(v, t, { hall, out: { prints: "one", heap: 0.3 }, door: { open: 100, chain: "off" }, heads: [boxOf(s.pts.head, 0.7 * kj), boxOf(bD.pts.head, 0.7 * kb)] });
  return K.frame(v, t, { set, porch: [bD.svg, bl.back + G.D.back + G.D.body + bl.front], inside: [{ svg: jSvg, foot: [Aj.x, Aj.y], post: G.D.front + cl + ferns, nocast: true }], la: 1 });
}

// B: the leaf waits until her sole is on it, then goes with the foot and falls shut on the last of the swing
const open20 = (t) => (t < SOLE ? OPEN20 : OPEN20 * (1 - Math.pow(clamp((t - SOLE) / (52.25 - SOLE)), 1.35)));
// her fall: from the kneel (pose p0 at FREE) to the seat, a short slide back, knees up, the right hand on the floor behind her, the white one held against her; the near sole goes to the leaf
function fall(v, t, base, J) {
  const { Aj, st } = base, P = J.P, p = JSON.parse(JSON.stringify(st.pose)), X = st.x, cam = BW.camera(v), zOf = (px) => (px - Aj.x) / Aj.k - X, f = sm((t - FREE) / (SEAT - FREE)), sl = sm((t - SEAT) / 0.14);
  const seat = zOf(cam.project([lerp(80, 93, sl), 140, 0]).x), K0 = st.pose, sit = { root: [0, 0.3, seat], pitch: -20 };
  p.root = lerp3(K0.root, sit.root, f); p.root[1] += 0.16 * Math.sin(Math.PI * f); p.pitch = lerp(K0.pitch ?? 0, sit.pitch, f); p.bend = lerp(K0.bend ?? 0, 6, f); p.twist = 0; p.side = 0;
  const leafP = (th) => { const L = BW.leaf(th), q = L.at(1, 2), e = cam.project([q[0], q[1], 25]); return [zOf(e.x) - 0.1, (Aj.y - e.y) / Aj.k]; };
  const hip = [p.root[0], p.root[1], p.root[2]], cap = 0.985 * (P.thigh + P.shin), go = sm((t - (SOLE - 0.13)) / 0.13), dn = sm((t - 52.32) / 0.28);
  const foot = (S) => {
    const d = S === "L" ? 1 : -1, b0 = K0.feet[S], rest = [d * 0.26, 0, p.root[2] + (S === "L" ? 1.3 : 1.62) + (S === "L" ? -0.22 : 0)], near = S === "R", up = 0.3 * Math.sin(Math.PI * f) * (S === "L" ? 1 : 0.7);
    let b = lerp3(b0.ball, rest, f), pitch = lerp(b0.pitch ?? 0, 0, f); b[1] = Math.max(0, b[1] + up);
    if (near && go > 0) { let [z, y] = leafP(open20(t)); const dz = z - hip[2], dy = y - hip[1] - 0.2, l = Math.hypot(dz, dy); if (l > cap) { z = hip[2] + dz * cap / l; y = hip[1] + 0.2 + dy * cap / l; } b = lerp3(lerp3(b, [d * 0.2, y, z], go), rest, dn); pitch = lerp(lerp(pitch, -68, go), 0, dn); }
    return { ball: b, pitch, planted: false, yaw: 0 };
  };
  p.feet = { L: foot("L"), R: foot("R") }; p.legPoles = { L: [0.12, 1, 0.7], R: [-0.12, 1, 0.7] }; p.cloth = { run: 0, kneel: 1 - f, sit: 0 };
  p.head = { ...(K0.head ?? {}), nod: lerp(K0.head?.nod ?? 8, 4, f), yaw: 0, tilt: 0 };
  const pant = t > 52.3 ? 0.5 + 0.5 * Math.sin((t - 52.3) * 10.7) : 0; p.breath = pant; p.breathAmp = 0.06; p.breathSh = 0.1;
  p.expr = f > 0.15 && t < 52.32 ? { state: "scream" } : { state: "fear", talk: 0.15 + 0.2 * pant };
  const T = torsoOf(p, P), hR = [-0.5, 0.12, p.root[2] - 0.95], hL = add3(T.chest ?? T.neck, [0.1, -0.15, 0.62]);
  p.hands = { R: { at: lerp3(K0.hands.R.at, hR, sm((t - FREE) / 0.24)), elbow: lerp3(K0.hands.R.elbow ?? K0.hands.R.at, add3(T.sR, [-0.3, -0.55, -0.55]), f), pose: "open" }, L: { at: lerp3(K0.hands.L.at, hL, sm((t - FREE) / 0.3)), elbow: lerp3(K0.hands.L.elbow, add3(T.sL, [0.35, -0.8, 0.1]), f), pose: "open" } };
  return { pose: p, at: { x: Aj.x + X * Aj.k, y: Aj.y, k: Aj.k, yaw: st.Y, on: "floor" } };
}
// Sam behind her on his own feet, both hands on her shoulders, pulling
function samPulls(v, t, jp) {
  const w = sm((t - SEAT) / 0.14), As = K.put(v, "sam", [lerp(119, 131, w), 147], 180, 0, 78), S = actorOf("sam", "snow", 0, 1, 1), r = S.rest(t), pose = JSON.parse(JSON.stringify(r.pose));
  pose.pitch = lerp(20, 10, w); pose.expr = t < 52.3 ? { state: "scream" } : { state: "fear" }; pose.head = { ...(pose.head ?? {}), nod: 12 };
  let st = { pose, Y: As.yaw, x: 0 }; const tg = { L: [jp.sL[0] - 0.05 * jp.k, jp.sL[1] - 0.08 * jp.k], R: [jp.sR[0] - 0.12 * jp.k, jp.sR[1] + 0.02 * jp.k] };
  for (const s of ["L", "R"]) st = reachTo(S, st, s, () => pxHH(tg[s], As), { t: 1e3, step: false, lean: 6, pose: "open" });
  return { svg: drawLayered(K.sam("snow", { side: 1 }), st.pose, { x: As.x + st.x * As.k, y: As.y, k: As.k, yaw: st.Y, on: "floor" }), foot: [As.x, As.y] };
}
// a plain contact shadow on the boards (the kit's cast shadow copies the whole figure: 250 KB a frame for two)
const ground = (c, rx, ry) => `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rx)}" ry="${f1(ry)}" fill="#0c0a20" opacity="0.38"/>`;
// the kneel she falls from is only worked out, not drawn, after FREE: it stays out of the checkers' logs
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"];
const unlogged = (on, fn) => { if (!on) return fn(); const keep = LOGS.map((n) => globalThis[n]); LOGS.forEach((n) => { globalThis[n] = []; }); try { return fn(); } finally { LOGS.forEach((n, i) => { globalThis[n] = keep[i]; }); } };
function scene20b(v, t, x) {
  LB.mood("snow");
  const cs = x.TIM.cues, p = unlogged(t > FREE, () => pairSide(v, Math.min(t, FREE), { open: cs.hand_opens[0], close: 1 - clamp((t - cs.hand_opens[0]) / 0.2), lean: 18, pull: 0.4, nod: 6, expr: { state: "fear" } }));
  let jSvg = p.jSvg, jp = p.pts, mouth = p.mouth, post = p.post, sam = null, foot = [p.Aj.x, p.Aj.y];
  if (t > FREE) {
    const q = fall(v, t, p, p.J), person = K.june("snow", { white: 1, side: 1 }); jp = BP.ptsOf(person, q.pose, q.at); jSvg = drawLayered(person, q.pose, q.at); mouth = [jp.head[0] + 0.42 * jp.k, jp.head[1] + 0.3 * jp.k];
    const G = girl(v, t, () => tuck(BE.letGo(t, { yaw: -60, t0: cs.hand_opens[0], smileAt: 4, grip: [p.G.D.pts.hand.L[0], p.G.D.pts.hand.L[1]], hand: "L" })), { yaw: -60 }, SIDE.girl); p.G = G;
    const bl = BP.blanket("wrap", K.bekBody(G.D, G.A, true), t, { u: 1, fine: false }); p.gSvg = bl.back + G.D.back + G.D.body + bl.front; post = ""; p.front = G.D.front; sam = samPulls(v, t, jp); foot = [q.at.x + q.pose.root[2] * q.at.k, q.at.y];
  }
  const bA = K.put(v, "boy", [-31, 168], 0, -8, -60), bs = BE.bootsStep(99, { from: bA, to: bA, steps: 3, stepF: 11, yaw: -60 }); bs.st.tilt = 10; bs.st.face = t < cs.hand_opens[0] - 0.02 ? "talk" : "smile"; bs.st.talk = x.talk("L15", t); bs.st.smile = 0.4;
  const bD = BE.drawBek("boy", bs.st, { ...bA, yaw: -60 }), kb = bA.k;
  if (DBG) console.error("s20B", t.toFixed(2), "june head", jp.head.map(Math.round), "k", Math.round(jp.k), "boy", bD.pts.head.map(Math.round), "girl", p.G.D.pts.head.map(Math.round), "ankleR", jp.ankleR?.map(Math.round), "leaf", open20(t).toFixed(1), "floor", Math.round(p.Aj.y), "pelvis", jp.pelvis.map(Math.round));
  x.face(jp.head[0], jp.head[1], jp.k * 0.5); x.face(bD.pts.head[0], bD.pts.head[1], kb * 0.5); x.face(p.G.D.pts.head[0], p.G.D.pts.head[1], p.G.A.k * 0.5);
  const slam = t >= cs.slam[1] ? t - cs.slam[1] : undefined;
  const set = K.set(v, t, { hall, out: { prints: "one", heap: 0.3 }, door: { open: open20(t), chain: "off", ...(slam != null ? { slam } : {}) }, heads: [boxOf(jp.head, 0.7 * jp.k), boxOf(bD.pts.head, 0.7 * kb)] });
  const breath = t > 52.3 ? BP.breath(mouth, 1, jp.k, t, { start: 52.32 * 30, strength: 0.6, owner: "june" }) : "";
  return K.frame(v, t, { set, porch: [bD.svg, p.gSvg, p.front ?? ""], inside: [...(sam ? [{ ...sam, nocast: true, pre: ground(sam.foot, 0.5 * jp.k, 0.1 * jp.k) }] : []), { svg: jSvg, foot, post, nocast: true, pre: t > FREE ? ground([foot[0] + 0.35 * jp.k, foot[1] + 0.03 * jp.k], 1.5 * jp.k, 0.16 * jp.k) : "" }], la: 0.5, breath });
}
function draw20(t, x) {
  const cut = x.cut?.[0] ?? 51.1;
  x.cap(t < x.TIM.lines.find((l) => l[0] === "L15")[1] + x.TIM.voEnd.L15 + 0.02 ? 300 : "none");
  if (t < cut) { const tl = sm((t - 49.74) / 0.3), v = BW.lerpView(V20a, V20b, tl); return scene20a({ ...v, F: 1700 + 80 * clamp((t - 50.04) / (cut - 50.04)) }, t, x); }
  let v = BW.lerpView(V20Ba, V20Bb, sm((t - FREE) / (8 / 30)));
  if (t >= 52.25 && t < 52.25 + 6 / 30) { const q = (t - 52.25) / (6 / 30), a = 12 * (1 - q); v = { ...v, cx: v.cx + a * Math.sin(q * 20), cy: v.cy + a * Math.cos(q * 17) }; }
  return scene20b(v, t, x);
}

// ================================================================ SHOT 21
const V21i = { C: [96, 84, 139], yaw: 168, pitch: 0, F: 1950, cx: 560, cy: 960, cut: [] };      // the insert: bolt and chain, as in 18a / 26
const V21a = { C: [150, 60, 112], yaw: 134, pitch: 0, F: 1750, cx: 610, cy: 1040, cut: [] };
const PAIR = 53.6, OFFER = 54.5, TAKE = 54.95, LIPS = 55.35;
// 52.70-53.60: June's right hand shoves the bolt home (53.0) and hooks the chain in its keeper (53.35)
function insert21(v, t) {
  LB.mood("calm");
  const bolt = sm((t - 52.78) / 0.22), chain = t < 53.35 ? 1 - sm((t - 53.13) / 0.22) : "on", D = K.set(v, t, { hall: { ...hall, max: 0.5 }, door: { open: 0, bolt, chain } }), a = D.D.at, kk = 560, pt = (q) => [q.x, q.y];
  const b0 = pt(a.boltKnob), c0 = pt(a.chainEnd), go = sm((t - 53.01) / 0.12), off = sm((t - 53.44) / 0.16), tg = [lerp(b0[0], c0[0], go) - 0.3 * kk * off, lerp(b0[1], c0[1], go) + 0.22 * kk * off];
  const J = actorOf("june", "calm", 1, 1, 1), at0 = { x: -330, y: 1010 + 3.78 * kk, k: kk, yaw: 90 }, base = J.rest(t);
  const st = reachTo(J, { ...base, Y: 90, x: 0 }, "R", () => pxHH(tg, at0), { t: 1e3, step: false, lean: 6, pose: t > 53.46 ? "open" : "hold" });
  if (DBG) console.error("s21i", t.toFixed(2), "bolt", b0.map(Math.round), "chain", c0.map(Math.round), "keeper", pt(a.keeper).map(Math.round));
  const svg = drawLayered(K.june("calm", { white: 1, side: 1 }), st.pose, { x: at0.x + st.x * kk, y: at0.y, k: kk, yaw: 90, on: "floor" });
  return K.frame(v, t, { set: D, inside: [{ svg, foot: [at0.x, at0.y], nocast: true }], la: 1 });
}
function draw21(t, x) {
  x.cap(420);
  if (t < PAIR) return insert21({ ...V21i, F: lerp(1950, 2030, clamp((t - x.t0) / (PAIR - x.t0))) }, t);
  const v = { ...V21a, F: lerp(1750, 1860, clamp((t - PAIR) / (x.t1 - PAIR))) };
  LB.mood("calm");
  const Aj = K.put(v, "june", [40, 135], 0, 0, lerp(-16, -38, sm((t - 54.5) / 0.26))), As = K.put(v, "sam", [82, 160], 0, 0, 52); As.x -= 0.42 * As.k; As.k = Aj.k * KS;
  const JJ = actorOf("june", "calm", 1, 1, -1), SS = actorOf("sam", "calm", 0, 1, 1), kj = Aj.k, ks = As.k;
  const clone = (o) => JSON.parse(JSON.stringify(o)), offer = sm((t - OFFER) / (TAKE - OFFER)), lift = sm((t - TAKE - 0.04) / (LIPS - TAKE - 0.04)), puff = clamp((t - LIPS - 0.03) / 0.35);
  // the two bodies: both heads over the hand
  const pj = clone(JJ.rest(t).pose), ps = clone(SS.rest(t).pose);
  pj.pitch = (pj.pitch ?? 0) + 3 + 3 * offer; pj.head = { yaw: -43 - Aj.yaw, tilt: -7, nod: 26 }; pj.expr = { state: "tearful", look: -0.35, talk: x.talk("L16", t) };
  ps.pitch = (ps.pitch ?? 0) + 2 + 3 * lift; ps.head = { yaw: 6, tilt: 3, nod: lerp(-6, 10, offer) }; ps.expr = puff > 0 && puff < 1 ? { state: "talk", talk: 0.22 * Math.sin(Math.PI * puff) } : { state: "tearful" };
  let sJ = { pose: pj, Y: Aj.yaw, x: 0 }, sS = { pose: ps, Y: As.yaw, x: 0 };
  const sh = Aj.y - 3.78 * kj, hold = [Aj.x - 0.5 * kj, sh + 0.42 * kj], inS = [As.x + 1.2 * ks, As.y - 3.45 * ks], lips = [As.x + 0.98 * ks, As.y - 4.08 * ks], low = (S, d) => { const h = sJ.pose.hands[S], q = torsoOf(sJ.pose, JJ.P)[S === "L" ? "sL" : "sR"]; h.elbow = [(q[0] + h.at[0]) / 2 + (S === "L" ? 0.12 : -0.12), (q[1] + h.at[1]) / 2 - d, (q[2] + h.at[2]) / 2 - 0.2]; };
  const hand = lerp2(lerp2(hold, inS, offer), lips, lift), P1 = { t: 1e3, step: false, lean: 0 };
  sJ = reachTo(JJ, sJ, "L", () => pxHH(hand, Aj), { ...P1, pose: "open" }); low("L", 0.7);
  const w = BP.ptsOf(K.june("calm", { white: 1 }), sJ.pose, { ...Aj, yaw: sJ.Y }), rel = sm((t - 53.95) / 0.95);
  if (rel < 1) { const g = [w.wrL[0] + 0.1 * (w.elbL[0] - w.wrL[0]), w.wrL[1] + 0.1 * (w.elbL[1] - w.wrL[1]) + 0.05 * kj], down = [Aj.x - 0.52 * kj, sh + 1.5 * kj]; sJ = reachTo(JJ, sJ, "R", () => pxHH(lerp2(g, down, rel), Aj), { ...P1, pose: t > 53.9 ? "open" : "hold" });
    const h = sJ.pose.hands.R, q = torsoOf(sJ.pose, JJ.P).sR, low0 = h.elbow, low1 = [(q[0] + h.at[0]) / 2 - 0.12, (q[1] + h.at[1]) / 2 - 0.62, (q[2] + h.at[2]) / 2 - 0.2]; h.elbow = lerp3(low0, low1, rel); }
  else sJ = reachTo(JJ, sJ, "R", () => pxHH([Aj.x - 0.52 * kj, sh + 1.5 * kj], Aj), { ...P1, pose: "open" });
  low("R", 0.62);
  const sIn = { t, t0: OFFER, ramp: 0.42, step: false, lean: 0, pose: "open" }, cup = lerp2(inS, lips, lift);
  sS = reachTo(SS, sS, "L", () => pxHH([cup[0] + 0.02 * ks, cup[1] + 0.12 * ks], As), sIn);
  sS = reachTo(SS, sS, "R", () => pxHH([cup[0] + 0.06 * ks, cup[1] + 0.02 * ks], As), sIn);
  const jP = BP.ptsOf(K.june("calm", { white: 1 }), sJ.pose, { ...Aj, yaw: sJ.Y }), sP = BP.ptsOf(K.sam("calm"), sS.pose, { ...As, yaw: sS.Y });
  const atS = { x: As.x, y: As.y, k: ks / KS }, one = { S: { pose: sS.pose, yaw: sS.Y, x: sS.x } };
  const sam = drawSib(K.june("calm", { white: 1, side: 1 }), K.sam("calm", { side: 1 }), { ...one, order: ["S"], over: [] }, atS), near = t > OFFER + 0.3 ? drawSib(K.june("calm", { white: 1, side: 1 }), K.sam("calm", { side: 1 }), { ...one, order: [], over: [{ who: "S", side: "R", from: "elbow" }] }, atS) : "";
  // Sam's near forearm over her hand: the same drawing again through the limb's clip (a <use>, not a second copy)
  const nearUse = near ? near.slice(0, near.indexOf("</clipPath>") + 11) + near.slice(near.indexOf("</clipPath>") + 11).match(/^<g [^>]*>/)[0] + '<use href="#sam21"/></g>' : "";
  const jun = drawLayered(K.june("calm", { white: 1, side: 1 }), sJ.pose, { x: Aj.x + sJ.x * kj, y: Aj.y, k: kj, yaw: sJ.Y, on: "floor" });
  if (DBG) console.error("s21", t.toFixed(2), "june head", jP.head.map(Math.round), "k", Math.round(kj), "sam", sP.head.map(Math.round), "hand", hand.map(Math.round), "shL", jP.sL.map(Math.round));
  x.face(jP.head[0], jP.head[1], kj * 0.5); x.face(sP.head[0], sP.head[1], ks * 0.5);
  const set = K.set(v, t, { hall: { ...hall, max: 0.5 }, door: { open: 0, bolt: 1, chain: "on" }, heads: [boxOf(jP.head, 0.7 * kj), boxOf(sP.head, 0.7 * ks)] });
  const mouth = [sP.head[0] + 0.32 * ks, sP.head[1] + 0.3 * ks], breath = t >= LIPS + 0.05 ? BP.breath(mouth, 0, ks, t, { start: (LIPS + 0.05) * 30, count: 1, strength: 0.7, owner: "sam" }) : "";
  return K.frame(v, t, { set, inside: [{ svg: `<g id="sam21">${sam}</g>`, foot: [As.x, As.y], nocast: true }, { svg: jun, foot: [Aj.x, Aj.y], nocast: true, post: frostOf(jP, lerp(1, 0.75, sm((t - LIPS - 0.1) / 0.3))) + nearUse }], la: 1, breath });
}

export const shots = [{ shot: 19, draw: draw19 }, { shot: 20, draw: draw20 }, { shot: 21, draw: draw21 }];
