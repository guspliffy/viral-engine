// The coin game (Kokkuri-san): MIO AND YUI, ready to place (K1, 25 Dec 2026). Heads = folklore/cast/ko-heads.mjs (all expressions stand in its header), bodies = folklore/base/people/kokkuri.mjs, Yui afterwards = folklore/cast/ko-dead.mjs.
// ============================== USAGE ==============================
//   import * as PP from "./legend-ko-people.mjs";     per frame: KL.resetIds(); PP.resetIds(); KL.mood(...) first.
//   person("mio" | "yui", o) -> { back, front, hands, svg, at, miss }
//   DRAW ORDER: room.back, p.front, room.table, KC.paper, KC.coin, the other girl's own arm (KH.armTo), p.hands, room.front, room.light. miss.L / R > 0 = that arm is too short for its point (px).
//   Copy the calls of every shot from legend-ko-people-proof.mjs MOVES (S01 .. S29).
//   o:  x, y, k            KP.VIEWS[v].people.*  (head centre = eye line, px from crown to chin)
//       yaw                deg, + = she looks to the viewer's right; 0 MIO / YUI, SIDE: Mio 48, Yui -42; Mio's back of head at the edge of YUI: x 40, y 1330, k 400, yaw 118, raise .02, noArms true (NOT the KP numbers: she would take a third of the picture); draw it LAST, as p.svg; her finger = KH.armTo
//       headYaw pitch roll lean      the head apart from the body; lean = the whole body in the picture, + = to the viewer's right
//       expr look lookAbs talk blink tear sweat under top fringe hairLift past      go to the head (see ko-heads.mjs).  { from, to, u } blends expressions; { name: "smileGoes", step } 21
//       hands { L, R }     SCREEN side of the shoulder. Each: { at: [x, y] = the fingertip (point) or the middle of the hand, pose: "point" (default) | "rest" | "fist" | "palm" | "spread", to + u (blend into another pose), aim: [dx, dy] where the hand points,
//                          press 0..1, el: [x, y] (elbow by hand), pole: [dx, dy] (side of the elbow), angle (deg at the elbow, 168 = straight), kh (hand bigger: it comes at us), tremble, handTop: true (the hand lies over its own sleeve: it comes at us) }.   A hand that is not named hangs behind the table. Yui's free hand in YUI lies on the paper's edge: R { at: [806, 1420], pose: "rest", aim: [-1, .2], el: [1062, 1392] }.
//                          The finger on the coin: at = KC.coinPt(view, uv, [a, b]) with a, b in coin units (Mio's -.35, -.2 in MIO). Her pointing hand is ALWAYS "L" (her right).
//       noArms "L" | "R" | true      that arm is drawn by someone else (5: L by KH.fingers5, 23: R by KH.handAtUs with shoulder: p.at.shoulderR)
//       tremble 0..1       hands, shoulders and breath shake          idle 0 = holds her breath, no blink (14, 27)          light -1 | 1 = side of the candle (Mio -1, Yui 1)
//       braid (Yui)        { mode: "hang" } | { mode: "pull", to: [x, y], u 0..1 }: straight and taut from her head to that point (6B, 7).   { drift } swings it sideways (heads); past(t) -> { x, y } makes it lag
//   POSES (o.pose)
//       "table"            sits on the floor, arms on the table (default)
//       "flat"    u 0..1   11A: pulled flat over the table; head goes down and in by itself; table = screen y of the rim she lies on (SIDE: 1310); x, y stay the KP place
//       "shove"   u 0..1   24 Mio: throws herself into it (wind 0..1 = draws back before); give hands.R { at, pose: "palm", aim: [1, -.25] } on her sister, L stays on the coin
//       "fallBack" u 0..1  24 Yui: tips over backwards about her hips, the head last; hit 0..1 = the push in her chest before it, flop 0..1 = the arms drop at the end; both arms fly up by themselves, hands.L.at = where her finger was on the coin
//       "floor"   drag 0..1   25B, 26: half lying on one elbow, legs away in the dark, the other hand up with one finger. drag 1 = k x .56 and up (KP yui26). reach 0..1 (26): the hand she leaned on comes at us. g 1 | -1 = side the body lies to. hands.L / R { .. } overrule
//       "top"              TOPWIDE: people.mioTop / yuiTop: front = shoulders, braid; hands = crown of the head. Order: front, KH.topArms, hands.   roll, lag
//   at: eyeL eyeR earL earR mouth chin crown hairline braidRoot braidEnd braidTie star (as far as seen), shoulderL R, elbowL R, wristL R, handL R, tipL R, chest, hip, sleeveL R and sleeve = [x, y, radius, direction deg] of the forearm (26: the raised one, for KH.sleeveGrip)
//   group([p, p, ..]) -> the same fields joined.    Weight: Mio 90 KB, Yui 105 KB, only a head 60.    Pure in (t, o): no memory between frames.
// ===================================================================
import * as KL from "./legend-ko-look.mjs";
import { resetIds as limbIds } from "./folklore/base/limbs.mjs";
import { HEADS, blinkAt, holdOf, curve, sm, brush } from "./folklore/cast/ko-heads.mjs";
import { bust, neck, limb, braidArt, form, PROP, lineOf, topOf } from "./folklore/base/people/kokkuri.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = KL, D2R = Math.PI / 180, R1 = (v) => Math.round(v * 10) / 10;
export const resetIds = limbIds;
const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], SEED = { mio: 1, yui: 4 }, LIGHT = { mio: -1, yui: 1 };
const outside = (d, svg) => { const id = uid("x"); return `<clipPath id="${id}"><path d="M-3000 -3000H4000V5000H-3000Z${d}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
// the poses move the head from its KP place; the body hangs on the head. dir = the way she faces in the picture
export function place(who, o) {
  const yaw = o.yaw ?? 0, k = o.k, dir = Math.sign(Math.sin(yaw * D2R)) || 1, u = clamp(o.u ?? 1), q = { ...o, x: o.x, y: o.y };
  if (o.pose === "flat") { const rim = o.table ?? o.y + 0.85 * k; q.x += dir * 0.26 * k * u; q.y = lerp(o.y, rim - 0.24 * k, u); q.lean = (o.lean ?? 0) + dir * 62 * u; q.roll = (o.roll ?? 0) + dir * 24 * u; q.raise = o.raise ?? lerp(0.17, 0.06, u); q.rim = rim; q.len = o.len ?? lerp(1.55, 1.15, u); }
  else if (o.pose === "shove") { const w = clamp(o.wind ?? 0); q.x += dir * (0.4 * u - 0.1 * w) * k; q.y += 0.1 * k * u; q.lean = (o.lean ?? 0) + dir * (25 * u - 7 * w); q.roll = (o.roll ?? 0) + dir * (7 * u - 4 * w); q.raise = o.raise ?? lerp(0.14, 0.08, u); }
  else if (o.pose === "fallBack") {   // about her hips. hit = the palm in her chest: the body gives way under the head; then the shoulders go first, the head hangs behind them, whips over at the end
    const g = -dir, hit = clamp(o.hit ?? 0), f = 86 * u, R = 1.3 * k, hump = Math.sin(Math.PI * Math.pow(u, 0.75)), a = (d) => [Math.cos(d * D2R) * dir, -Math.sin(d * D2R)], fl = clamp(o.flop ?? 0);
    q.x += g * (Math.sin(f * D2R) * R + 0.1 * k * hit); q.y += (1 - Math.cos(f * D2R)) * R + 0.03 * k * hit + 0.12 * k * fl * fl; q.lean = (o.lean ?? 0) * (1 - u) + g * (f + 13 * hit * (1 - u)); q.roll = (o.roll ?? 0) * (1 - u) + g * (f - 40 * hump - 15 * hit * (1 - u) + 14 * sm(0.75, 1, u)); q.raise = o.raise ?? lerp(0.17, 0.05, u); q.bow = (o.bow ?? 0) + 16 * hit * (1 - u) + 10 * hump; q.len = o.len ?? lerp(1.55, 1.3, u);
    q.fling = u > 0 ? { L: { v: a(lerp(lerp(84, 62, sm(0.1, 0.9, u)), 172, fl)), u }, R: { v: a(lerp(lerp(76, 97, sm(0, 0.9, u)), 172, fl)), u } } : null; }
  else if (o.pose === "floor") { const d = clamp(o.drag ?? 0), g = o.g ?? 1; q.k = k * lerp(1, 0.56, d); q.y = o.y - 0.235 * k * d; q.lean = (o.lean ?? 0) - g * lerp(40, 28, d); q.roll = (o.roll ?? 0) - g * 9; q.raise = o.raise ?? 0.05; q.len = o.len ?? 1.4; q.floorY = q.y + 1.66 * q.k; q.d = d; q.g = g; }
  return q;
}
export function person(who, o0 = {}) {
  if (o0.pose === "top") return top(who, o0);
  const o = place(who, o0);
  const k = o.k, t = o.t ?? 0, seed = o.seed ?? SEED[who], idle = o.idle ?? 1, yaw = o.yaw ?? 0, hy = o.headYaw ?? yaw, pose = o.pose ?? "table", tr = clamp(o.tremble ?? 0), light = o.light ?? LIGHT[who], still = o.idle === 0 ? 0 : 1, cy = Math.cos(yaw * D2R);
  const jig = tr * (Math.sin(t * 53 + seed) + 0.6 * Math.sin(t * 71 + 2 * seed)) * 0.0028 * k, x = o.x + jig, y = o.y + still * 0.004 * k * Math.sin(t * 1.9 + seed), hold = holdOf(o.expr, who);
  const h = HEADS[who]({ x, y, k, yaw: hy, pitch: o.pitch, roll: o.roll, expr: o.expr, look: o.look, lookAbs: o.lookAbs, talk: o.talk, blink: o.blink ?? (idle > 0 ? blinkAt(t, seed) * (1 - hold) : 0), tear: o.tear, sweat: o.sweat, under: o.under, top: o.top, fringe: o.fringe, hairLift: o.hairLift, t, seed, light, past: o.past, owner: o.owner });
  const b = bust(who, { x, y, k, yaw, lean: o.lean ?? 0, bow: o.bow ?? 0, curl: o.curl, raise: o.raise ?? (pose === "table" ? 0.17 : 0.04), t, seed, light, len: o.len, breath: 0.018 * idle * Math.sin(t * 1.9 + seed) + 0.012 * tr * Math.sin(t * 37) }), nk = neck(who, b, h.at, { k });
  let back = "", mid = "", front = "", hands = ""; const at = { ...h.at, ...b.at }, miss = {};
  const mine = (S) => ((cy >= -1e-6) === (S === "L") ? "R" : "L");
  let br = "", brId = null; if (who === "yui") { const q = braid(o, b, h.at, k, t); brId = uid("br"); br = `<g id="${brId}">${q.svg}</g>`; at.braidEnd = q.end; at.braidTie = q.tie; }
  for (const S of ["L", "R"]) {
    if (o.noArms === S || o.noArms === true) continue; const g = S === "L" ? -1 : 1; let H = o.hands?.[S]; const own = mine(S), z = b.at["z" + S], far = z < -0.14 && Math.abs(cy) < 0.75, Sh = b.at["shoulder" + S];
    H = auto(who, o, b, S, g, H, Sh, k); if (pose === "flat" && far && !o.hands?.[S]?.at && (o.u ?? 1) > 0.05) continue; // the sleeve grows out of the slope of the shoulder (seen from the front); from the side it starts on the body
    let root; if (cy > 0.8 && !far && pose !== "flat") { const at2 = (s) => { const q = b.X.rim(s); return (q[0][0] < q[1][0]) === (g < 0) ? q[0] : q[1]; }, a = at2(0.1), c = at2(0.17), v = [(c[0] - a[0]), (c[1] - a[1]) * 0.55], l = Math.hypot(...v) || 1, m = at2(0.5), bc = b.X.ell(0.5).c; root = { out: c, dir: [v[0] / l, v[1] / l], inn: L2(m, bc, 0.16) }; }
    const base = { S: Sh, k, g, t, root, owner: `${o.owner ?? who}.${own}`, light, far, insert: brId && !far && cy > 0.3 && own === "R" ? `<use href="#${brId}"/>` : "", tr: tr * (H?.tremble ?? 1), side: H?.side ?? (own === "R" ? 1 : -1) };
    const a = limb(who, H?.at ? { ...base, T: [H.at[0], H.at[1] + (H.press ?? 0) * 0.012 * k], pose: H.pose ?? "point", to: H.to, u: H.u, aim: H.aim, el: H.el, rest: H.rest ?? (pose === "table" && Math.abs(cy) > 0.8 && !H.pole ? who === "mio" ? [0.22, 0.62] : [0.16, 0.58] : undefined), pole: H.pole, angle: H.angle, kh: H.kh, sx: H.sx ?? (pose === "table" && Math.abs(cy) > 0.8 && (H.pose ?? "point") === "point" ? 0.86 : 1), fingers: H.fingers, touch: H.touch, holds: H.holds, long: H.long, handTop: H.handTop } : { ...base, T: [Sh[0] + g * 0.02 * k, Sh[1] + (PROP[who].ua + PROP[who].fa) * 0.93 * k], pose: "rest", log: false });
    if (H?.at && H.over !== false) hands += far ? outside(b.outline, a.svg) : a.svg; else if (far || H?.behind) back += a.svg; else mid += a.svg;
    Object.assign(at, { ["elbow" + S]: a.at.elbow, ["wrist" + S]: a.at.wrist, ["hand" + S]: a.at.hand, ["tip" + S]: a.at.tip, ["sleeve" + S]: a.at.sleeve }); if (H?.at) miss[S] = a.miss;
  }
  front = h.back + back + nk + b.svg + mid + br + h.front;
  if (pose === "flat") { const id = uid("fl"), X = b.X, dir = Math.sign(Math.sin(yaw * D2R)) || 1; let xc = null; for (let s = 0.2; s <= X.end; s += 0.05) { const e = X.rim(s), p = e[0][1] > e[1][1] ? e[0] : e[1]; if ((p[0] - x) * dir < -0.15 * k && p[1] > o.rim) { xc = p[0]; break; } } xc ??= x - dir * 1.1 * k; front = `<g id="${id}">${front}</g>`; hands = `<clipPath id="${id}c"><path d="M${R1(xc)} -400H${dir > 0 ? 1500 : -500}V2300H${R1(xc)}Z"/></clipPath><g clip-path="url(#${id}c)"><use href="#${id}"/></g>` + hands; at.lies = xc; }
  if (pose === "floor") front = legs(who, o, b, k) + front;
  const sl = pose === "floor" ? (o.g ?? 1) > 0 ? "L" : "R" : "L"; at.sleeve = at["sleeve" + sl];
  return { back: "", front, hands, svg: front + hands, at, miss };
}
// what an arm does when the pose decides it
function auto(who, o, b, S, g, H, Sh, k) {
  const A = PROP[who], R = (A.ua + A.fa + A.hand * 0.5) * k;
  if (o.pose === "fallBack" && o.fling) { const f = o.fling[S], rr = R * (S === "L" ? 0.7 : 0.92), T = [Sh[0] + f.v[0] * rr, Sh[1] + f.v[1] * rr], w = sm(S === "L" ? 0.05 : 0, 0.42, f.u); return { ...H, at: H?.at ? L2(H.at, [T[0] - Math.sign(Math.sin((o.yaw ?? 0) * D2R)) * 0.25 * k * Math.sin(Math.PI * w), T[1]], w) : T, pose: H?.pose ?? (S === "L" ? "point" : "palm"), to: S === "L" ? "palm" : H?.to, u: S === "L" ? sm(0.1, 0.4, f.u) : H?.u, angle: lerp(112, 158, sm(0, 0.4, f.u)), pole: H?.pole ?? [-0.3, 1], aim: f.u > 0.18 ? f.v : H?.aim, over: f.u < 0.1 }; }
  if (o.pose === "flat") { if (H?.at) return { angle: 168, ...H }; const d = Math.sign(Math.sin((o.yaw ?? 0) * D2R)) || 1, u = clamp(o.u ?? 1), q = (a, v) => [o.x + d * a * k, o.rim + v * k]; return u < 0.05 ? H : { el: L2([Sh[0] - d * 0.05 * k, Sh[1] + 0.6 * k], q(-0.62, 0.34), u), at: L2([Sh[0], Sh[1] + 1.0 * k], q(-0.02, 0.36), u), pose: "rest", aim: [d, 0.15], ...H }; }
  if (o.pose === "floor" && !H?.at) { const up = S === ((o.g ?? 1) > 0 ? "L" : "R"), fy = o.floorY; if (up) return { at: [Sh[0] + g * 0.66 * k, Sh[1] - 0.7 * k], pose: "point", aim: [g * 0.04, -1], kh: 1.12, el: [Sh[0] + g * 0.56 * k, Sh[1] + 0.52 * k], ...H }; const r = sm(0, 1, clamp(o.reach ?? 0)); return { at: L2([Sh[0] - g * 0.62 * k, fy + 0.02 * k], [Sh[0] + g * 0.06 * k, Sh[1] - 0.02 * k], r), pose: r < 0.4 ? "rest" : "spread", handTop: r >= 0.4, el: L2([Sh[0] + g * 0.1 * k, fy - 0.1 * k], [Sh[0] + g * 0.3 * k, Sh[1] + 0.85 * k], r), aim: [-g * lerp(1, 0.12, r), lerp(0.12, -1, r)], kh: lerp(1, 1.55, r), ...H }; }
  return H;
}
// half lying: the hips on the mats, the legs under the nightshirt go away into the dark
function legs(who, o, b, k) {
  const g = o.g ?? 1, h = b.X.ell(1.2).c, fy = o.floorY, id = uid("lg"), Q = (a, v) => [h[0] + g * a * k, fy + v * k], P = [Q(-0.05, -0.36), Q(0.1, -0.56), Q(0.42, -0.56), Q(0.95, -0.7), Q(1.5, -0.42), Q(1.8, -0.12), Q(1.2, 0.06), Q(0.5, 0.06), Q(0.15, -0.02), Q(-0.02, -0.16)], c = who === "mio" ? M.pyj : M.gown, cs = who === "mio" ? M.pyjS : M.gownS, D = curve(P), w = lineOf(k);
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${R1(h[0])}" y1="0" x2="${R1(h[0] + g * 1.7 * k)}" y2="0"><stop offset="0" stop-color="${E.vig}" stop-opacity=".25"/><stop offset=".75" stop-color="${E.vig}" stop-opacity="1"/></linearGradient>` + form(D, c, cs, w, 0.02 * k, -0.06 * k, [[[0.35, -0.5], [0.6, -0.3], [0.7, -0.08]], [[0.1, -0.4], [0.3, -0.25], [0.55, -0.15]], [[0.95, -0.55], [1.0, -0.3], [1.15, -0.1]]].map((L) => brush(L.map(([a, v]) => [h[0] + g * a * k, fy + v * k]), [0.1, 2, 0.1].map((v) => v * 0.0105 * k), mix(cs, INK, 0.4))).join("")) + `<path d="${D}" fill="url(#${id})" stroke="url(#${id})" stroke-width="${R1(3 * w)}"/>`;
}
function top(who, o) { const q = topOf(who, { ...o, dir: o.dir ?? (who === "mio" ? 1 : -1) }); return { back: "", front: q.back, hands: q.head, svg: q.back + q.head, at: q.at, miss: {} }; }
export function group(L) { return { list: L, back: L.map((p) => p.back).join(""), front: L.map((p) => p.front).join(""), hands: L.map((p) => p.hands).join(""), svg: L.map((p) => p.svg).join(""), at: L.map((p) => p.at), miss: L.map((p) => p.miss) }; }
function braid(o, b, h, k, t) {
  const q = o.braid ?? {}, X = b.X, root = h.braidRoot, L = 1.42 * k, lag = (u) => { const p = o.past; if (!p) return [0, 0]; const a = p(t), c = p(t - 0.05 - 0.22 * u); return [clamp((c.x - a.x) * u * 0.9, -0.5 * k, 0.5 * k), clamp((c.y - a.y) * u * 0.7, -0.4 * k, 0.4 * k)]; }, n = 9, sw = (o.idle ?? 1) * 0.012 * k;
  const up = sm(0.45, 0.85, Math.cos((o.lean ?? 0) * D2R)), hang = Array.from({ length: n }, (_, i) => { const u = i / (n - 1), s = lerp(-0.2, 1.08, u), c = X.front(lerp(-0.3, -0.2, u) - 0.05 * Math.sin(u * 3), Math.max(0.02, s), 0.1), a = u < 0.18 ? L2(root, c, u / 0.18) : c, f = [root[0] + (q.drift ?? 0) * u * k, root[1] + u * L], l = lag(u); return [lerp(f[0], a[0], up) + l[0] + sw * Math.sin(t * 1.6 + u * 2) * u, lerp(f[1], a[1], up) + l[1]]; });
  if (o.pose === "flat") { const d = Math.sign(Math.sin((o.yaw ?? 0) * D2R)) || 1, f = clamp(o.u ?? 1); for (let i = 0; i < n; i++) { const v = i / (n - 1), p = v < 0.35 ? [root[0] + d * 0.05 * k * v, lerp(root[1], o.rim + 0.2 * k, v / 0.35)] : [root[0] + d * (0.02 + 0.5 * Math.sin((v - 0.35) * 1.9)) * k, o.rim + (0.2 + 0.52 * (v - 0.35)) * k]; hang[i] = L2(hang[i], p, f); } }
  let P = hang; const u = q.mode === "pull" ? clamp(q.u ?? 1) : 0; if (u > 0 && q.to) { const d = Math.hypot(q.to[0] - root[0], q.to[1] - root[1]), f = clamp(d / L, 0.3, 0.8); P = hang.map((p, i) => { const v = i / (n - 1), e = v <= f ? [lerp(root[0], q.to[0], v / f), lerp(root[1], q.to[1], v / f) + (1 - u) * 0.12 * k * Math.sin(Math.PI * v / f)] : [q.to[0] + (v - f) * 0.1 * k, q.to[1] + (v - f) * L]; return L2(p, e, sm(0, 1, u)); }); }
  return braidArt({ P, k, r: 0.088 * k });
}
void hash;
