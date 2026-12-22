// Black-Eyed Children, slice p3b: shots 29-31 (74.70-83.50). In the closet June holds a small hand while Sam begs outside.
// Spec: SHOT-SPEC-P3.md shots 29-31. Nothing here is chosen by the builder: every pose, camera and time is the spec's or timing.json's.
import * as K from "../kit.mjs";
import { dw } from "../../../../../tools/svg2d/lib/folklore/stock/doorway.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo } from "../../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { preset } from "../../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
const { BW, LB, BP, BE } = K;

const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u, ramp = (t, a, b) => sm((t - a) / (b - a));

const V29a = { C: [782, 34, 120], yaw: 143, pitch: 1, F: 1000, cx: 540, cy: 960, cut: ["closet"] };
const V29b = { C: [778, 40, 100], yaw: 144, pitch: 20, F: 3600, cx: 204, cy: 32, cut: ["closet"] };
const V30 = { C: [717, 84, 109.4], yaw: 174.8, pitch: 2, F: 2700, cx: 540, cy: 960, cut: ["closetSlit"] };
const V31 = { C: [782, 34, 120], yaw: 140, pitch: 4, F: 1250, cx: 540, cy: 1090, cut: ["closet"] };
const GRIP = [722, 72, 56];
const hall = { lamps: [0, 0, 0], moon: 1, snowIn: 0.8, closet: 0, wind: 1, max: 0.2, room: true };
const door = { open: 100, chain: "off", bolt: 0, jam: 0 };

const AJ = new Map();
const JUNE = K.june("dark", { white: 1 });                       // the frozen hand is the one that holds
const actorJ = () => { if (!AJ.has("j")) AJ.set("j", actor(JUNE, { dir: -1 })); return AJ.get("j"); };
const OPT = new Map();
const optOf = (key, make) => { if (!OPT.has(key)) OPT.set(key, make()); return OPT.get(key); };

// June + the shape beside her, drawn through K.closet (shots 29, 31). hand 1 = over her mouth, 0 = sunk to her chin
const COVER = { dx: -0.17, dy: 0.36 }, CHIN = [-0.2, 3.36, 0.5];
function closetPair(v, t, x, jOpt, edit) {
  LB.mood("dark");
  const c = BW.camera(v), z = c.project(GRIP), grip = [z.x + (jOpt.pull ?? 0), z.y + 0.25 * (jOpt.pull ?? 0)];
  const Aj = K.put(v, "june", [734, 84], 320, 0, -18), Ag = K.put(v, "girl", [728, 56], 335, 0, 165);
  const o = optOf(jOpt.key, () => ({ ...jOpt.o }));
  o.at = Aj; o.grip = grip; o.yaw = -18; o.dir = -1;
  const s = dw("closetPress", actorJ(), t - 74.0, o), h = jOpt.hand ?? 1;
  s.pose = { ...s.pose, hands: { ...s.pose.hands, R: { ...s.pose.hands.R, at: jOpt.chin ?? CHIN, pose: "open" } }, fold: { R: { ...COVER, w: lerp(0.18, 0.7, h) } } };
  if (edit) edit(s);
  const at = { x: Aj.x + s.x * Aj.k, y: Aj.y, k: Aj.k, yaw: s.yaw, on: "floor" };
  const jSvg = drawLayered(JUNE, s.pose, at);
  const sq = BE.closetStand(t - 74.0, { yaw: 165, dim: 1, hand: "L", grip });
  sq.st.snow = 0; sq.st.frost = 0; sq.st.dimHand = 0.35;
  const G = BE.drawBek("girl", sq.st, { ...Ag });
  const hd = s.pts.head;
  x.face(hd[0], hd[1], Aj.k * 0.5);
  const set = K.set(v, t, { hall, door, out: { heap: 1 }, heads: [[hd[0] - Aj.k * 0.5, hd[1] - Aj.k * 0.5, hd[0] + Aj.k * 0.5, hd[1] + Aj.k * 0.5]] });
  const face = { x: hd[0], y: hd[1], rx: Aj.k * 0.42, ry: Aj.k * 0.5 };
  if (process.env.P3B_DBG) console.error("dbg", t.toFixed(2), "head", hd.map(Math.round), "k", Math.round(Aj.k), "grip", grip.map(Math.round));
  return K.closet(v, t, { set, hall, door, closet: { press: 1 }, la: 1,
    inside: [{ svg: jSvg, foot: [Aj.x, Aj.y], stripes: { at: Aj, a: 0.5, faces: [face] }, pre: (G.back ?? "") + (G.body ?? ""), post: jOpt.post ? jOpt.post(s, at, grip) : G.front ?? "" }] });
}

// ================================================================ SHOT 29
function draw29(t, x) {
  x.cap(420);
  if (t >= 77.02 - 1e-6) return clasp(t, x);
  const v = { ...V29a, F: lerp(1000, 1080, sm((t - x.t0) / (77.0 - x.t0))) };
  return closetPair(v, t, x, { key: "29", o: {}, hand: 1 - ramp(t, 74.92, 75.1) + ramp(t, 76.8, 77.0), post: claspOver(t, 99) });
}

// 29 B (hard cut 77.02): the two hands, close. The small one is drawn here at its own size: four small fingers over June's hand and a thumb, pale and dim, a plain dark sleeve: nothing that says whose.
const JW = JUNE.id.handSkin.L, JS = LB.mix(JW, "#7f8fc0", 0.45), SW = "#a3a0c4", SS = "#7a78a8", SLE = "#4a55a0";
const P = (q) => q.map((n) => n.toFixed(1)).join(",");
const blob = (pts, fill, ink = 7) => `<path d="${LB.smoothPath(pts, true, 0.5)}" fill="${fill}" stroke="${LB.INK}" stroke-width="${ink}" stroke-linejoin="round"/>`;
const tube = (q, w, fill, ink = 7) => { const d = `M${P(q[0])}Q${P(q[1])} ${P(q[2])}`, l = (c, x) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${x}" stroke-linecap="round" stroke-linejoin="round"/>`; return l(LB.INK, w + 2 * ink) + l(fill, w); };
const ln = (a, b, c, col, w = 5) => `<path d="M${P(a)}Q${P(b)} ${P(c)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
function hands(t, cueT, wristFrom, k) {
  const q = ramp(t, cueT, cueT + 5 / 30), hold = q * (1 - 0.25 * ramp(t, cueT + 0.3, cueT + 0.5)), st = ramp(t, cueT + 0.12, cueT + 0.24) * (1 - 0.6 * ramp(t, cueT + 0.36, cueT + 0.48));
  const br = 1.5 * Math.sin(t * 5.2), sq = (p) => [p[0] + 0.0 * hold, p[1] - 9 * hold * (p[1] > 0 ? 1 : -0.4)];
  let s = "";
  // June's hand: wrist from her cuff, the palm, four finger tips under the small hand
  s += tube([wristFrom, [(wristFrom[0] - 80) / 2, (wristFrom[1] - 130) / 2], [-78, -120]], 100, JW);
  for (const [x0, y0, x1, y1] of [[70, 70, 178, 92], [40, 95, 142, 138], [5, 110, 92, 170], [-35, 115, 34, 184]]) s += tube([sq([x0, y0]), sq([(x0 + x1) / 2 - 4, (y0 + y1) / 2 + 14]), sq([x1, y1])], 46, JW);
  s += blob([[-128, -170], [-60, -186], [20, -150], [95, -60], [112, 30], [60, 112], [-20, 138], [-95, 108], [-138, 20], [-146, -80]].map(sq), JW);
  s += tube([wristFrom, [(wristFrom[0] - 80) / 2, (wristFrom[1] - 130) / 2], [-78, -110]], 97, JW, 0) + ln([-122, -60], [-124, 30], [-84, 92], JS, 9);
  // the small hand: a plain dark sleeve, wrist, thumb, back of the hand, four fingers over June's
  s += tube([[196, -140], [170, -110], [140, -70]], 74, SW);
  s += tube([[120, -92], [66, -148], [-14 + 10 * hold, -138 + 6 * hold]], 42, SW);
  s += blob([[176, -128], [204, -76], [180, 10], [128, 66], [62, 62], [28, 10], [36, -62], [88, -118]], SW);
  s += tube([[196, -140], [172, -112], [138, -62]], 71, SW, 0);
  const tips = [[-84, -62], [-108, -8], [-100, 46], [-62, 94]], bas = [[62, -62], [48, -18], [54, 26], [80, 58]];
  for (let i = 3; i >= 0; i--) { const b = bas[i], e = [tips[i][0] + 20 * hold + br * 0.5, tips[i][1] - 3 * hold], m = [(b[0] + e[0]) / 2 - 6, (b[1] + e[1]) / 2 - 16 - 9 * hold]; s += tube([b, m, e], 43 + 3 * hold, SW, 6) + `<ellipse cx="${(e[0] - 5).toFixed(1)}" cy="${(e[1] - 2).toFixed(1)}" rx="12" ry="9.5" fill="${LB.mix(SW, "#e9ecfa", 0.5)}" stroke="${SS}" stroke-width="2.5"/>` + ln([m[0] + 10, m[1] - 2], [m[0] + 4, m[1] + 8], [m[0] + 7, m[1] + 18], SS, 3.5); }
  s += blob([[166, -112], [190, -66], [168, 6], [122, 54], [82, 50], [66, 6], [74, -58], [108, -104]], SW, 0) + ln([186, -58], [172, 14], [124, 56], SS, 9);
  // June's thumb: once over the small fingers' knuckles, after the squeeze
  const tp = [lerp(48, 96, st), lerp(-112, -34, st)];
  s += tube([[-86, -156], [lerp(-14, 22, st), -176 + 20 * st], tp], 54, JW) + tube([[-92, -150], [-76, -150], [-60, -158]], 60, JW, 0) + `<ellipse cx="${tp[0].toFixed(1)}" cy="${tp[1].toFixed(1)}" rx="15" ry="17" fill="${LB.mix(JW, "#ffffff", 0.45)}" stroke="${JS}" stroke-width="2.5"/>`;
  return s;
}
const sleeve = () => `<path d="M${P([300, -560])}L${P([620, -470])}L${P([284, -104])}L${P([150, -182])}Z" fill="#2b2a63" stroke="${LB.INK}" stroke-width="8" stroke-linejoin="round"/>` + ln([300, -560], [228, -360], [150, -182], SLE, 6) + ln([172, -214], [240, -190], [306, -132], "#1a1945", 6);
const claspOver = (t, cueT) => (s, at, grip) => {   // both hands of the clasp at the grip point, June's forearm from her own cuff
  const K1 = 1.12 * at.k / 1097, el = s.pts.elbL, wr = s.pts.wrL, u = 0.9, c0 = [el[0] + (wr[0] - el[0]) * u, el[1] + (wr[1] - el[1]) * u], d = Math.hypot(wr[0] - el[0], wr[1] - el[1]), ux = (wr[0] - el[0]) / d, uy = (wr[1] - el[1]) / d;
  const wf = [(c0[0] - grip[0]) / K1, (c0[1] - grip[1]) / K1], id = LB.uid("cw"), L = 1500, q = [[-uy * L, ux * L], [uy * L, -ux * L], [uy * L + ux * L, -ux * L + uy * L], [-uy * L + ux * L, ux * L + uy * L]].map((p) => [c0[0] + p[0], c0[1] + p[1]]);
  const tr = `transform="translate(${P(grip)}) scale(${K1.toFixed(4)})"`;
  return `<g ${tr}>${sleeve()}</g><clipPath id="${id}"><path d="M${q.map(P).join("L")}Z"/></clipPath><g clip-path="url(#${id})"><g ${tr}>${hands(t, cueT, wf)}</g></g>`;
};
function clasp(t, x) {
  const cueT = x.TIM.cues.squeeze[0], pull = 18 * ramp(t, cueT, cueT + 5 / 30) - 4 * ramp(t, cueT + 0.3, cueT + 0.5);
  return closetPair({ ...V29b, F: lerp(3600, 3720, (t - 77.02) / 1.08) }, t, x, { key: "29", o: {}, hand: 1, pull, post: claspOver(t, cueT) });
}

// ================================================================ SHOT 30: the shadow outside = the REAL small figure in one flat colour (K.sil), never a made-up shape; no tail: it may be him, it may be the other one
const SAM = preset("boy-sam", { owner: "sam", layers: [], fine: { light: { from: [0.8, -0.4], col: LB.E.snowGlow, a: 0.3 } } }), AS = actor(SAM, { dir: 1 });
const step2 = (u, n) => { u = clamp(u); const i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i; return { p: (i + sm(f * 1.25)) / n, bob: Math.sin(Math.PI * clamp(f * 1.25)), side: i % 2 ? 1 : -1 }; };   // n planted steps: go, stand, go
function draw30(t, x) {
  x.cap(420);
  const u = (t - x.t0) / (x.t1 - x.t0), v = { ...V30, F: lerp(2700, 2900, u) };
  LB.mood("dark");
  const w1 = x.word("L23", 1), w4 = x.word("L23", 4), tIn = x.TIM.cues.shadow_stops[0];
  const A = step2((t - (x.t0 - 0.1)) / (tIn - x.t0 + 0.1), 2), B = step2((t - w4) / 0.55, 3), S = step2((t - w1 - 0.05) / 0.4, 1), S2 = step2((t - w1 - 0.5) / 0.4, 1);
  const px = lerp(452, 545, B.p), py = lerp(133, 101, A.p) - 6 * S.p + 9 * S2.p - 2 * B.p;
  const stepOf = [A, B, S, S2].reduce((m, q) => ({ bob: Math.max(m.bob, q.bob), side: q.bob > m.bob ? q.side : m.side }), { bob: 0, side: 1 });
  const at0 = K.put(v, "sam", [px, py], 0, 0, 0);
  const f = (a, b) => ramp(t, a, b);
  const look = -48 * f(w1, w1 + 0.2) + 100 * f(w1 + 0.42, w1 + 0.68) - 52 * f(w4 - 0.12, w4 + 0.08) + 9 * Math.sin((t - w4) * 5) * f(w4 + 0.2, w4 + 0.4);
  const body = lerp(48, 0, f(tIn - 0.12, tIn + 0.12)) + 0.3 * look;
  const call = x.talk("L23", t);
  const st = (tt) => { const s = AS.rest(tt); return { pose: s.pose, Y: 0, x: 0 }; };
  // the hand feels along the slats: three pats from place to place, beside his head
  const P0 = [[1.0, 3.35], [1.32, 3.6], [0.98, 3.85], [1.25, 3.5], [1.0, 3.75], [1.18, 3.55]], tp = clamp((t - tIn) / 0.42, 0, 4.999), i = Math.floor(tp), q = sm((tp - i) * 1.7), pat = [lerp(P0[i][0], P0[i + 1][0], q), lerp(P0[i][1], P0[i + 1][1], q)];
  let s = reachTo(AS, st(t), "R", () => [-pat[0], pat[1] + 0.4 * B.p, 0.8], { t, t0: tIn - 0.15, ramp: 0.3, step: false, lean: 0, pose: "open", comfort: 1.3, reach: 0.96 });
  const pose = { ...s.pose, side: (s.pose.side ?? 0) + 4 * stepOf.side * stepOf.bob, head: { ...(s.pose.head ?? {}), yaw: look * 0.8, nod: -4 * call, tilt: -3 * stepOf.side * stepOf.bob }, expr: { state: "calm", talk: call } };
  const at = { x: at0.x, y: at0.y - 0.06 * at0.k * stepOf.bob, k: at0.k, yaw: body, on: "floor" };
  const who = K.sil(drawLayered(SAM, pose, at), "#0a0d2a");
  const set = K.set(v, t, { hall, door, out: { heap: 1 }, heads: [] });
  return K.closet(v, t, { set, hall, door, closet: { press: 0 }, la: 1, afterBack: who, inside: [] });
}

// ================================================================ SHOT 31: she leans to the shape beside her; eyes shut on "Don't listen, Sam"; from "It even sounds" they are open: doubt
function draw31(t, x) {
  x.cap(420);
  const u = (t - x.t0) / (x.t1 - x.t0), v = { ...V31, F: lerp(1150, 1260, u), cx: lerp(640, 610, sm(u)) };
  const wIt = x.word("L24", 3), op = ramp(t, wIt - 0.14, wIt + 0.02), to = ramp(t, wIt + 0.42, wIt + 0.95);
  return closetPair(v, t, x, { key: "31", o: { toward: 1, bend: { t: 81.1 - 74.0, deg: 14, f: 12 } }, hand: 1 - ramp(t, x.t0 - 0.1, x.t0 + 0.1), chin: [CHIN[0] + 0.2 * ramp(t, 81.1, 81.5), CHIN[1] - 0.04, 0.5] }, (s) => {
    const talk = x.talk("L24", t);
    s.pose.expr = op < 0.5 ? { state: "fakeSleep", talk } : { state: "tearful", talk, look: lerp(0.55, 0.95, to), up: 0.55 * (1 - to), blink: 0.5 * (1 - ramp(t, wIt - 0.06, wIt + 0.05)) };
    s.pose.blink = 0; s.pose.talk = talk;
    s.pose.head = { ...(s.pose.head ?? {}), yaw: Math.min(12.5, (s.pose.head?.yaw ?? 0) + 5 * op), tilt: (s.pose.head?.tilt ?? 0) + 5 * to,   // (total yaw stays under -4: her braid keeps its side)
      nod: (s.pose.head?.nod ?? 0) - 8 * op * (1 - to) + 5 * to };
  });
}

export const shots = [{ shot: 29, draw: draw29 }, { shot: 30, draw: draw30 }, { shot: 31, draw: draw31 }];
