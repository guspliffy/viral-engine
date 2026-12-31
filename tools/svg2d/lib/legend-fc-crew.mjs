// The flying canoe: THE CANOE WITH ITS FOUR MEN, one call for every shot in the air. Director, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as CR from "./legend-fc-crew.mjs";      per frame first: FC.resetIds(); PP.resetIds();
//   const c = CR.crew({ as, canoe, men, paddle, t }) -> { back, front, svg, c (the canoe, c.at), men: [louis, leon, tom, pierre] person results (at, miss), hands (svg of the hands alone) }      DRAW svg; or back, your own thing, front
//   as       "boat" (default) = CH.canoe: side, below, over the shoulder    |  "prow" = CH.prow: the front that comes at us (1, 3A, 23, 29)      canoe = its numbers (fit, yaw, pitch, eyes, clench, ...); t is passed on
//   men      { all: {..}, louis: {..}, leon: {..}, tom: {..}, pierre: {..} }: numbers for PP.person (expr, look, headYaw, hands, mouthHand, bow, roll ...) + dx, dy (heads: moves him off his seat), dyaw (deg added to the body's yaw), hide: true.   Leon's scarf is tied (gag 1) unless you say so
//   paddle   null = none  |  a number = the stroke's phase (1 = one stroke, all four as one; x.s * .55 is calm, .9 in a hurry)  |  { phase, who: ["louis", ..], side: 1 | -1 (his left | right), a 0..1 how far it swings, up 0..1 (lifted out, they rest) }.   A man with own `hands` or `mouthHand` keeps them, his paddle lies away unless who names him
//   CR.paddleAt(seat, { phase, side, a, up }) -> { x, y, x2, y2, h1, h2 } the paddle's ends + both grips for one man
//   Presets proven beside the pictures:  CR.VIEW.hero (1, 3A, 23)   .grown (29)   .side (17, 23)   .drop (21)   .ahead (3B, 26)   .under (31)   .over (19): spread them: CR.crew({ ...CR.VIEW.side, t, paddle: ... })
// ===================================================================
import * as CH from "./folklore/cast/chasse.mjs";
import * as PP from "./legend-fc-people.mjs";
import { paddle as paddleArt } from "./legend-fc-props.mjs";
const D2R = Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), WHO = ["louis", "leon", "tom", "pierre"];
export const VIEW = {
  hero: { as: "prow", canoe: { view: "side" } },
  grown: { as: "prow", canoe: { view: "front", eyes: 1, y: 60, lift: .5 }, men: { all: { grown: 1, expr: "stern" } } },
  side: { canoe: { fit: { seat: 1, x: 560, y: 900, k: 84 }, yaw: 74, pitch: 6, D: 40, nose: 5 } },
  drop: { canoe: { fit: { seat: 1, x: 560, y: 900, k: 84 }, yaw: 66, pitch: 5, D: 34, nose: -24, clench: .8 }, men: { all: { expr: "terror" } } },
  ahead: { canoe: { fit: { seat: 1, x: 540, y: 1180, k: 150 }, yaw: 172, pitch: 30, D: 13 } },
  under: { canoe: { fit: { seat: "mid", x: 540, y: 900, k: 44 }, yaw: 60, pitch: -34, D: 34, nose: 4 } },
  over: { canoe: { fit: { seat: 1, x: 520, y: 900, k: 150 }, yaw: 28, pitch: 20, D: 14 } },
};
export function paddleAt(s, o = {}) {
  const ph = (o.phase ?? 0) * Math.PI * 2, a = o.a ?? 1, sd = o.side ?? 1, y = (s.yaw ?? 0) * D2R, c = Math.cos(y) * sd, n = Math.sin(y), k = s.k, fwd = Math.cos(ph) * a, lift = Math.max(0, -Math.sin(ph)) * a * .7 + (o.up ?? 0) * 1.1, r = (s.roll ?? 0) * D2R;
  const top = [.25 * c + .62 * n + .12 * fwd * n, 1.02 - .06 * lift], tip = [2.35 * c + (.8 + 1.5 * fwd) * n, 4.15 - lift - .3 * Math.abs(c) + .12 * fwd * Math.cos(y)], q = ([u, v]) => [s.x + k * (u * Math.cos(r) - v * Math.sin(r)), s.y + k * (u * Math.sin(r) + v * Math.cos(r))], A = q(top), B = q(tip), m = (u) => [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u];
  return { x: A[0], y: A[1], x2: B[0], y2: B[1], h1: m(.05), h2: m(.40) };
}
export function crew(o = {}) {
  const t = o.t ?? 0, prow = o.as === "prow", c = prow ? CH.prow({ t, ...o.canoe }) : CH.canoe({ t, ...o.canoe }), M_ = o.men ?? {}, pd = typeof o.paddle === "number" ? { phase: o.paddle } : o.paddle, pads = [], far = [], men = WHO.map((w, i) => {
    const m = { ...M_.all, ...M_[w] }, s = c.at.seats[i]; if (m.hide) return null; const { dx = 0, dy = 0, dyaw = 0, hide, ...p } = m, seat = { x: s.x + dx * s.k, y: s.y + dy * s.k, k: s.k, yaw: (p.yaw ?? s.yaw) + dyaw, roll: s.roll ?? 0 };
    if (pd && (pd.who ? pd.who.includes(w) : !p.hands && !p.mouthHand)) { const sd = pd.side ?? (prow ? [-1, 1, -1, 1][i] * (o.canoe?.view === "front" ? -1 : 1) : Math.sin(seat.yaw * D2R) > 0 ? -1 : 1), q = paddleAt(seat, { ...pd, phase: (pd.phase ?? 0) + .015 * i, side: sd }); if (q) { const L = q.h1[0] < q.h2[0] ? "L" : "R", bk = Math.cos(seat.yaw * D2R) < -.2, g = bk ? { pose: "grip", z: -.8, over: false } : { pose: "grip" }, H = { [L]: { ...g, at: q.h1 }, [L === "L" ? "R" : "L"]: { ...g, at: q.h2 } }; if (p.mouthHand) delete H[p.mouthHand]; p.hands = { ...H, ...p.hands }; (bk || (prow && i > 0) ? far : pads).push({ i, svg: paddleArt({ x: q.x, y: q.y, x2: q.x2, y2: q.y2, w: seat.k * .5 }).svg }); } }
    if (w === "leon" && p.gag === undefined) p.gag = 1;
    return PP.person(w, { pose: "sit", legs: false, t, seed: i + 1, roll: seat.roll, ...p, x: seat.x, y: seat.y, k: seat.k, yaw: seat.yaw });
  });
  const wrap = c.men ?? ((x) => x), order = Math.cos((c.at.seats[0].yaw ?? 0) * D2R) < -.2 ? [0, 1, 2, 3] : [3, 2, 1, 0];
  if (prow) { let b = ""; for (const i of order) if (men[i] && i) { b += wrap(men[i].front) + far.filter((q) => q.i === i).map((q) => q.svg).join("") + men[i].hands; } const front = (men[0] ? wrap(men[0].front) : "") + c.front + pads.map((q) => q.svg).join("") + (men[0]?.hands ?? ""); return { back: c.back + b, front, svg: c.back + b + front, c, men }; }
  const back = c.back + order.map((i) => far.filter((q) => q.i === i).map((q) => q.svg).join("") + (men[i]?.front ?? "")).join(""), front = c.front + order.map((i) => pads.filter((q) => q.i === i).map((q) => q.svg).join("") + (men[i]?.hands ?? "")).join("");
  return { back, front, svg: back + front, c, men };
}
