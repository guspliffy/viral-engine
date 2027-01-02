// Tailypo: THE SCENES, part C (SC, 23 Dec 2026): shots 19a-29 of SHOT-SPEC.md. The film itself: people, creature, dogs and set of one framing in the right layers, and how they move.
// ============================== USAGE ==============================
//   import * as C from "./legend-tp-scene-c.mjs";      C.draw("21a", t, x) -> svg of the whole frame body (x = the kit of CLIP/board.mjs)      C.shotIds
//   One function per framing, each a pure function of its STATE (plain numbers, all optional): nails footend take smell drag shout head jump above back smile gone hold morning sill bedGold padoor pinch ow under.
//   Common state: t (idle life), cam [z, [px, py], [dx, dy], rot]. The rest stands at each function.
import * as TP from "./legend-tp-look.mjs";
import * as PL from "./legend-tp-plan.mjs";
import * as CB from "./legend-tp-cabin.mjs";
import * as PR from "./legend-tp-props.mjs";
import * as IT from "./folklore/cast/tailypo.mjs";
import * as TB from "./folklore/cast/tailypo-body.mjs";
import * as TT from "./folklore/cast/tailypo-tail.mjs";
import * as PP from "./folklore/cast/tp-people.mjs";
import * as DG from "./folklore/cast/tp-dogs.mjs";
import * as A from "./legend-tp-scene-a.mjs";
import { castShadow, motes, embers } from "./folklore/finish.mjs";
const { clamp, lerp } = TP, V = PL.VIEWS, S = Math.sin, PI = Math.PI;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (t, a, b) => ease((t - a) / (b - a)), lin = (t, a, b) => clamp((t - a) / (b - a));
const out = (t, a, b) => 1 - Math.pow(1 - lin(t, a, b), 3), inn = (t, a, b) => Math.pow(lin(t, a, b), 2.2);
const over = (t, a, d = 0.2, o = 0.12) => { const u = lin(t, a, a + d); return u >= 1 ? 1 + o * Math.exp(-(t - a - d) * 9) * S((t - a - d) * 16) : ease(u); };   // people: arrives, a small overshoot
const kf = (t, K, e = ease) => { let v = K[0][1]; for (let i = 1; i < K.length; i++) if (t > K[i - 1][0]) v = lerp(K[i - 1][1], K[i][1], e(lin(t, K[i - 1][0], K[i][0]))); return v; };
const snap = (u) => 1 - Math.pow(1 - clamp(u), 2.4);   // ITS head: fast, then dead still
const shakeAt = (t, a, amp = 8, d = 0.3) => t < a || t > a + d ? [0, 0] : [S((t - a) * 95) * amp * (1 - (t - a) / d), S((t - a) * 71 + 1) * amp * 0.7 * (1 - (t - a) / d)];
const shot = (st, s) => `<g transform="${PL.cam(...(st.cam ?? [1]))}">${s}</g>`;
const pool = (x, y, rx, ry, a = 0.5) => { const id = TP.uid("pl"); return `<radialGradient id="${id}"><stop offset="0" stop-color="#0a0714" stop-opacity="${a}"/><stop offset=".6" stop-color="#0a0714" stop-opacity="${a * 0.6}"/><stop offset="1" stop-color="#0a0714" stop-opacity="0"/></radialGradient><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`; };
// firelight that falls on something the shot is about (floor, wall: always UNDER the figures)
const glow = (x, y, rx, ry, a = 0.5, col = TP.M.lit) => { const id = TP.uid("gl"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${a}"/><stop offset=".45" stop-color="${col}" stop-opacity="${a * 0.5}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
const clipTo = (d, s) => { const id = TP.uid("cl"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
const fold = (R, s) => { const id = TP.uid("f"); return `<clipPath id="${id}"><path d="${R.at.foldClip}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };

// 19a   swing [deg x3]
export function nails(st = {}) {
  const t = st.t ?? 0, N = V.NAILS, z = 1.35, at = [[208, 640], [520, 612], [842, 640]], R = CB.set("NAILS", { t, fire: st.fire ?? 1 }), sw = st.swing ?? [0, 0, 0], fl = 0.94 + 0.06 * S(t * 9) * S(t * 5.3 + 1);
  const c = [0, 1, 2].map((i) => PR.collar({ mode: "hang", x: at[i][0], y: at[i][1], r: N.r * z, n: i + 1, swing: sw[i], yaw: 51, nail: true }));
  // low firelight from below left lies on the wood; the shadows of the collars go up to the right
  const lay = (cx, cy, r, c, a, m) => { const id = TP.uid("nl"); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset=".5" stop-color="${c}" stop-opacity="${a * 0.55}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><rect x="-60" y="-60" width="1200" height="2040" fill="url(#${id})" style="mix-blend-mode:${m}"/>`; };
  const light = lay(200, 1600, 2000, TP.M.wallL, 0.4, "screen") + lay(100, 1750, 1500, TP.M.lit, 0.6 * fl, "soft-light") + lay(60, 1800, 1300, TP.M.lit, 0.27 * fl, "screen"), r = N.r * z;
  const sh = at.map(([a, b], i) => `<g transform="translate(${a + 44} ${b - 26}) rotate(${sw[i].toFixed(2)})"><ellipse cx="0" cy="${r * 1.06}" rx="${r * 0.66}" ry="${r * 1.07}" fill="none" stroke-width="${r * 0.17}"/><circle cx="0" cy="${r * 2.38}" r="${r * 0.12}" stroke-width="${r * 0.12}"/></g>`).join("");
  return shot(st, R.back + light + R.mid + family(196, 1500, 27) + `<g stroke="${TP.E.ink}" fill="${TP.E.ink}" opacity=".34">${sh}</g>` + c.map((q) => q.svg).join("") + R.front);
}
// Ada's charcoal drawing on the logs: she, Pa and THREE dogs, holding hands. Strokes of a child: heavy, a little crooked. (x, y) = the ground under her, u = px per unit
function family(x, y, u) {
  const p = (a, b) => `${(x + a * u).toFixed(1)} ${(y + b * u).toFixed(1)}`, L = (...q) => "M" + q.map((v) => p(v[0], v[1])).join("L"), Q = (a, b, c) => `M${p(...a)}Q${p(...b)} ${p(...c)}`, ring = (a, b, r) => { let d = ""; for (let i = 0; i <= 13; i++) { const w = i / 12 * 2 * PI + 0.5; d += (i ? "L" : "M") + p(a + r * (1 + 0.05 * S(i * 2.3)) * Math.cos(w), b + r * 1.06 * S(w)); } return d; };
  const eyes = (a, b, r) => L([a - r * 0.36, b - 0.1], [a - r * 0.33, b + 0.12]) + L([a + r * 0.36, b - 0.1], [a + r * 0.33, b + 0.12]) + Q([a - r * 0.5, b + r * 0.36], [a, b + r * 0.85], [a + r * 0.5, b + r * 0.32]);
  const ada = ring(0, -5.2, 1.15) + eyes(0, -5.3, 1.15) + Q([-0.9, -6], [-1.9, -5], [-1.7, -3.7]) + Q([0.9, -6], [1.9, -5], [1.65, -3.7]) + L([0, -4], [-1.5, -1.3], [1.55, -1.2], [0, -4]) + L([-0.6, -1.3], [-0.7, 0]) + L([0.6, -1.2], [0.75, 0.05]) + L([-0.3, -3.3], [-1.9, -2.3]) + L([0.3, -3.3], [2.7, -3]);
  const pa = ring(5, -8.1, 1.3) + eyes(5, -8.4, 1.2) + Q([3.8, -7.6], [5, -5], [6.2, -7.6]) + L([4.3, -7.2], [4.5, -6.5]) + L([5, -7], [5, -6.3]) + L([5.7, -7.2], [5.5, -6.5]) + L([5, -6.3], [3.9, -5.9], [4.1, -2.9], [6, -2.8], [6.1, -5.9], [5, -6.3]) + L([4.5, -2.9], [4.2, 0]) + L([5.6, -2.8], [5.9, 0.1]) + L([4, -5.5], [2.7, -3]) + L([6.1, -5.5], [7.8, -3.2]);
  const dog = (a, k, spot) => { const q = (m, n) => [a + m * k, n * k]; return L(q(0, -1.7), q(2.9, -1.8), q(2.9, -0.95), q(0, -0.9), q(0, -1.7)) + L(q(0.15, -0.9), q(0.05, 0)) + L(q(0.8, -0.9), q(0.85, 0.05)) + L(q(2.1, -0.95), q(2.05, 0)) + L(q(2.75, -0.95), q(2.85, 0)) + Q(q(0, -1.6), q(-1, -1.9), q(-0.8, -3)) + ring(a + 3.5 * k, -2.6 * k, 0.78 * k) + L(q(3, -3.2), q(2.7, -2.2)) + L(q(3.9, -3.3), q(4.4, -2.5)) + L(q(3.7, -2.75), q(3.75, -2.6)) + (spot ? L(q(0.9, -1.7), q(1.3, -1), q(1.7, -1.7), q(2.1, -1), q(2.4, -1.75)) : ""); };
  const d = ada + pa + dog(9.2, 1.02) + dog(15, 1.06) + dog(20.9, 0.96, true) + `M${p(-2.6, 0.35)}Q${p(10, -0.15)} ${p(25.4, 0.45)}`, g = (c, w, o, dx = 0) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"${dx ? ` transform="translate(${dx} ${dx * 0.7})"` : ""}/>`;
  return g(TP.E.ink, u * 0.62, 0.22) + g(TP.E.ink, u * 0.3, 0.86) + g(TP.M.chink, u * 0.07, 0.3, -2.5);
}
// 19b   itY (its head), tip, clawsU, bow (the head bends under the roof), stump | hug 0..1, paYaw, adaYaw
export function footend(st = {}) {
  const t = st.t ?? 0, R = CB.set("FOOTEND", { t }), v = V.FOOTEND.heads, b = TB.body("stand", { ...v.it, y: st.itY ?? v.it.y, t, rise: 1, view: "front", tip: st.tip ?? 0, clawsU: st.clawsU ?? 1, claws: st.claws ?? [862, 1140], stump: st.stump ?? 0 }, { yaw: st.itYaw ?? 0, pitch: st.bow ?? 0, look: st.look ?? [0, 0.5], earBend: st.earBend ?? 0 });
  const p = PP.pair("backs", { t, u: st.hug ?? 1, pa: st.pa, ada: st.ada, shake: st.shake ?? 0 });
  return shot(st, R.back + R.glow + b.back + R.mid + b.front + p.all + R.front + R.vig);
}
// 20a   grab 0..1 (hand arrives), tug 0..1 (the axe in all four hands: fists and haft go with it, the haft slips through them), away 0..1 (out of his fists, along its own line), let 0..1 (falls behind it), arms 0..1 (Pa spreads his), talk, look
export function take(st = {}) {
  const t = st.t ?? 0, R = CB.set("TAKE", { t }), u = st.arms ?? 0, tu = st.tug ?? 0, aw = st.away ?? 0, g = st.grab ?? 0, let0 = st.let ?? 0, back = 1 - ease(u), rot = 52, H = V.TAKE.heads.pa.k * 2.05, dir = [S(rot * PI / 180), -Math.cos(rot * PI / 180)];
  const pa = PP.pa("armsOut", { t, u, tug: [44 * tu * back, -30 * tu * back], talk: st.talk ?? 0, expr: st.expr ?? "dread", head: st.paHead, look: st.paLook, dx: st.paDx ?? 0, blink: st.blink }), F = V.TAKE.axe, m = pa.at.haft?.mid ?? [F.x - 60 + 44, F.y + 10 - 30];
  // the axe is ONE stiff thing: its line always runs through his two fists until it is out of them
  const sl = 104 * tu + 330 * aw, a0 = PR.axe({ x: m[0] + dir[0] * sl, y: m[1] + dir[1] * sl, l: H, rot: rot + 10 * aw * aw, by: "gripB" }), G = a0.at.gripA, lf = 0.35 * tu + 0.65 * aw, e = ease(lf), kI = V.TAKE.heads.it.k, T = [G[0] - e * 0.66 * kI + (1 - g) * 420, G[1] + e * 0.28 * kI - (1 - g) * 160];
  const it = IT.it("bend", { t, view: "TAKE", drop: 1, take: T, lift: lf, x: st.itX, y: st.itY }, { yaw: st.itYaw ?? -52, pitch: 12, roll: st.itRoll ?? 0, look: st.itLook ?? [0, 0] });
  const ax = let0 > 0 ? PR.axe({ x: G[0] + 210 * let0, y: G[1] + 1150 * let0 * let0 - 90 * S(PI * Math.min(1, let0 * 1.6)), l: H, rot: rot + 10 + 190 * let0, by: "gripA" }) : a0;
  // between the two fists nothing lies over the haft (the rolled sleeve is redrawn with the arm)
  const hf = u <= 0 && let0 <= 0 && pa.at.haft, along = (p, d, w) => [p[0] + dir[0] * d - dir[1] * w, p[1] + dir[1] * d + dir[0] * w].map((v) => v.toFixed(1)).join(" "), mid = hf ? clipTo(`M${along(hf.b, 74, -26)}L${along(hf.a, -73, -26)}L${along(hf.a, -73, 26)}L${along(hf.b, 74, 26)}Z`, PR.axe({ x: m[0] + dir[0] * sl, y: m[1] + dir[1] * sl, l: H, rot: rot + 10 * aw * aw, by: "gripB" }).svg) : "";
  return shot(st, R.back + R.glow + R.mid + (let0 > 0 ? ax.svg : "") + it.back + (let0 <= 0 && u > 0 ? ax.svg : "") + pa.back + (let0 > 0 || u > 0 ? "" : ax.svg) + pa.hands + mid + (it.hands || "") + R.front + R.vig);
}
// 20b   sniff, roll, close 0..1, itX (comes nearer), pa: expr
export function smell(st = {}) {
  const t = st.t ?? 0, R = CB.set("SMELL", { t }), h = V.SMELL.heads, p = PP.pa("faceBig", { t, view: "SMELL", expr: st.expr ?? "dread", blink: st.shut ?? 1, look: [0.6, -0.2], shake: st.shake ?? 0, talk: st.talk ?? 0, dx: -26 + (st.paDx ?? 0), dy: st.paDy ?? 0 });
  const it = IT.it("bend", { t, view: "SMELL", drop: 1, close: st.close ?? 0, x: h.it.x + 44 + (st.itX ?? 0) }, { yaw: -58 + (st.yaw ?? 0), sniff: st.sniff ?? 0, roll: st.roll ?? 0, look: st.look ?? [-0.3, 0.1] });
  return shot(st, R.back + R.glow + R.mid + it.back + p.all + (it.hands || "") + R.front + R.vig);
}
// 21a   phase 0..3 (pulls) | scr (Pa's scrabbling) | ada: { up 0..1 (gets up), u, sway, talk, expr }
export function drag(st = {}) {
  const t = st.t ?? 0, R = CB.set("DRAG", { t, fire: st.fire ?? 0.32 }), h = V.DRAG.heads, ph = st.phase ?? 0, n = Math.floor(ph), e = n + ease(((ph - n) - 0.06) / 0.36), step = 0.2, A = st.ada ?? {};
  const mv = [e * 92, e * 15], P0 = { t, u: st.scr ?? 0, head: { x: 180, y: 1290, k: 212 } }, p0 = PP.pa("dragged", P0), F = p0.at.ankle, probe = TB.body("drag", { ...h.it, t, fist: F, gap: V.DRAG.gap, phase: ph, step }), d = probe.at.pull;
  const b = TB.body("drag", { ...h.it, t, fist: [F[0] + mv[0] - d[0], F[1] + mv[1] - d[1]], gap: V.DRAG.gap, phase: ph, step, stump: st.stump ?? 0 }, { yaw: st.itYaw ?? -30, look: st.itLook ?? [-0.4, 0.4], pitch: 8 });
  const p = PP.pa("dragged", { ...P0, dx: mv[0], dy: mv[1], talk: st.talk ?? 0, expr: st.expr ?? "beg", look: st.paLook });
  const a = PP.ada("standBed", { t, view: "DRAG", u: A.u ?? 0, sway: A.sway ?? 0, low: 0.62 * (1 - (A.up ?? 1)), dy: -130, talk: A.talk ?? 0, expr: A.expr ?? "terror", blink: A.blink, head: { yaw: 30, ...(A.head ?? {}) } });
  // he goes down over the edge of the hole: what is below its near lip is under the boards; left of the hole his seat rests on the floor. The arm that claws at the boards lies in front of all that
  const bz = (u) => [648, 604, 560, 512].map((a, i) => [a, [1577, 1586, 1622, 1652][i]]).reduce((v, c, i) => { const w = [1, 3, 3, 1][i] * Math.pow(1 - u, 3 - i) * Math.pow(u, i); return [v[0] + c[0] * w, v[1] + c[1] * w]; }, [0, 0]), pts = Array.from({ length: 15 }, (_, i) => bz(i / 14)), P2 = (l) => l.map((c) => c.map((w) => w.toFixed(1)).join(" ")).join("L"), seat = pts.filter((c) => c[0] > 526 + mv[0] * 0.62);
  const lip = `M-300 -300H1400V1575L1202 1560L1154 1539L1143 1572L1068 1530L1050 1566L990 1546L961 1581L942 1575L795 1573L${P2(pts)}L470 2300H-300Z`, hd = p.at.handL, h0 = p0.at.handL;
  const L1 = "M640 1577L795 1575L942 1577L961 1583L990 1548L1050 1568L1068 1532L1143 1574L1154 1541L1202 1562", cut = TP.uid("lp"), edge = (seat.length > 1 ? `<path d="M${P2(seat)}" fill="none" stroke="${TP.E.ink}" stroke-width="6" stroke-linecap="round"/>` : "") + `<clipPath id="${cut}"><path d="M634 1560L652 1582L700 1640H1300V1400H634Z"/></clipPath><g clip-path="url(#${cut})"><path d="${L1}" transform="translate(0 13)" fill="none" stroke="${TP.mix(TP.M.floorL, TP.M.floor, 0.35)}" stroke-width="20" stroke-linejoin="round"/><path d="${L1}" transform="translate(0 25)" fill="none" stroke="${TP.E.ink}" stroke-width="3" opacity=".6"/></g><path d="${L1}" fill="none" stroke="${TP.E.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
  const sc = ph > 0 ? PR.scrape({ from: [h0[0] + 6, h0[1] + 26], to: [hd[0] + 6, hd[1] + 26], u: 1, gap: 34, w: 9 }).svg : "";
  return shot(st, R.back + R.glow + R.mid + pool(250, 1016, 120, 22, 0.55) + a.all + glow(420, 1560, 760, 420, 0.5) + (st.quilt === false ? "" : dragQuilt(p.at.handR)) + sc + pool(330 + mv[0], 1560 + mv[1], 330, 60, 0.6) + clipTo(lip, b.back) + clipTo(lip, p.back) + edge + p.hands + b.front + R.front + R.vig);
}
// the corner of the quilt he has hold of: it hangs off the bed and runs taut to his fist
function dragQuilt([hx, hy]) {
  const M = TP.M, A = [18, 1150], B = [330, 1165], n = 3, m = 2, at = (u, v) => { const a = [lerp(A[0], B[0], u), lerp(A[1], B[1], u)], w = 1 - v, x = lerp(hx + (u - 0.5) * 46, a[0], w), y = lerp(hy + 6, a[1], w); return [x + 10 * S(u * 9 + v * 3) * v * w * 4, y + 34 * S(PI * v) * (0.6 + 0.4 * S(u * 6))]; };
  const cols = [M.q4, M.q1, M.q2, M.q5, M.q6, M.q3]; let s = "";
  const r = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`, edge = (f) => Array.from({ length: 9 }, (_, i) => r(f(i / 8))).join("L");
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u0 = i / n, u1 = (i + 1) / n, v0 = j / m, v1 = (j + 1) / m; s += `<path d="M${edge((q) => at(lerp(u0, u1, q), v0))}L${edge((q) => at(u1, lerp(v0, v1, q)))}L${edge((q) => at(lerp(u1, u0, q), v1))}L${edge((q) => at(u0, lerp(v1, v0, q)))}Z" fill="${cols[(i + j * 2) % 6]}" stroke="${M.stitch}" stroke-width="3" stroke-dasharray="9 8"/>`; }
  const o = `M${edge((q) => at(0, q))}L${edge((q) => at(1, 1 - q))}`;
  return s + `<path d="M${edge((q) => at(0.38, q))}L${edge((q) => at(0.5, 1 - q))}Z" fill="${TP.E.vig}" opacity=".3"/><path d="${o}" fill="none" stroke="${TP.E.ink}" stroke-width="7" stroke-linejoin="round"/>`;
}
// 21b   u (the shout), talk
export function shout(st = {}) {
  const t = st.t ?? 0, R = CB.set("SHOUT", { t }), a = PP.ada("standBed", { t, view: "SHOUT", u: st.u ?? 1, talk: st.talk ?? 0, expr: st.expr ?? "shout", sway: st.sway ?? 0, tear: 1, drag: st.drag, look: st.look });
  return shot(st, R.back + R.glow + R.mid + a.all + R.front + R.vig);
}
// 21c   u 0..1 (the head: 180 deg in three clicks), look
export function head(st = {}) {
  const t = st.t ?? 0, R = CB.set("HEAD", { t }), i = IT.it("headTurn", { t, u: st.u ?? 0 }, { look: st.look ?? [0, 0] });
  return shot(st, R.back + R.glow + R.mid + i.back + i.front + (i.hands || "") + R.front + R.vig);
}
// 22a   u 0..1 (5 f)
export function jump(st = {}) {
  const t = st.t ?? 0, R = CB.set("JUMP", { t }), h = V.JUMP.heads.it, b = TB.body("jump", { ...h, t, u: st.u ?? 1, from: st.from }, { look: st.look ?? [0, 0.1], ...(st.gape != null ? { gape: st.gape } : {}) });
  return shot(st, R.back + R.glow + R.mid + b.svg + R.front + R.vig);
}
// 22b   since (s since the claws), swing (Pa), pull 0..1, talk, adaLook, itY
export function above(st = {}) {
  const t = st.t ?? 0, s = st.since ?? 9, h = V.ABOVE.heads, R = CB.set("ABOVE", { t, dent: [h.ada.x, h.ada.y] }), a = PP.ada("pinned", { t, look: st.adaLook ?? [0.7, -0.8], shake: st.shake ?? 3 });
  const b = TB.body("over", { ...h.it, y: h.it.y + (st.itY ?? 0), t, claws: V.ABOVE.claws, pull: st.pull ?? 0.3 }, { yaw: -70, pitch: 24, look: st.look ?? [-0.3, 0.6] }), p = PP.pa("hangOn", { t, swing: st.swing ?? -4, hold: b.at.hang, talk: st.talk ?? 0, dy: -66 + (st.paDy ?? 0), dx: st.paDx ?? 0 });
  return shot(st, R.back + R.glow + R.mid + PR.feathers(s, { x: 230, y: 1010, n: 12, spread: 460, up: 560, seed: 5 }) + PR.feathers(s, { x: 850, y: 1070, n: 11, spread: 420, up: 560, seed: 9 }) + a.back + R.front + a.front + a.hands + b.back + p.back + p.front + p.hands + b.front + PR.feathers(s, { x: 120, y: 1090, n: 5, spread: 170, up: 380, seed: 12 }) + PR.feathers(s, { x: 930, y: 1120, n: 5, spread: 150, up: 330, seed: 14 }) + R.vig);
}
// 23a   yaw, wag -1..1
export function back(st = {}) {
  const t = st.t ?? 0, R = CB.set("BACK", { t }), h = V.BACK, b = TB.body("lookBack", { ...h.heads.it, t, stumpAt: [h.stump.x, h.stump.y], wag: st.wag ?? 0 }, { yaw: st.yaw ?? 120, look: st.look ?? [0.6, 0.2], roll: st.roll ?? 0 });
  return shot(st, R.back + R.glow + R.mid + glow(880, 930, 420, 380, 0.95) + b.svg + R.front + R.vig);
}
// 23b   smile, talk
export function smile(st = {}) {
  const t = st.t ?? 0, R = CB.set("SMILE", { t }), i = IT.it("face", { t, view: "SMILE" }, { yaw: st.yaw ?? 0, talk: st.talk ?? 0, smile: st.smile ?? 0, look: st.look ?? [0, 0], roll: st.roll ?? 0 });
  return shot(st, R.back + R.glow + R.mid + i.back + (i.front || "") + (i.hands || "") + R.front + R.vig);
}
// 24a   u 0..1
export function gone(st = {}) {
  const t = st.t ?? 0, R = CB.set("GONE", { t }), b = TB.body("pour", { u: st.u ?? 0, t, back: true, gap: V.GONE.gap, hz: V.GONE.hz }, { look: st.look ?? [-0.35, -0.3] });
  const e = st.eyes ?? 0, G = V.GONE.gap;
  // version 2: it has not gone away. Two eyes stay in the black of the gap
  const i = e > 0 ? `<g opacity="${clamp(e).toFixed(2)}">${clipTo(R.at.gapClip, IT.itHead({ x: G.x + 10, y: G.y + 12, k: 250, yaw: 4, roll: -5, dark: 1, ears: -0.9, glow: 0.5, look: st.eyeLook ?? [0, -0.2] }).svg)}</g>` : "";
  return shot(st, R.back + R.glow + R.mid + b.svg + i + R.front + R.vig);
}
// 24b   fire 0..1, u, breath, pa, ada: their st
export function hold(st = {}) {
  const t = st.t ?? 0, R = CB.set("HOLD", { t, fire: st.fire ?? 0.22 }), p = PP.pair("holdListen", { t, u: st.u ?? 1, breath: st.breath ?? 0.4, dy: st.dy ?? 0, pa: st.pa, ada: st.ada });
  return shot(st, R.back + R.glow + R.mid + p.all + (st.embers ? embers(t, { x: 960, y: 1000, w: 90, n: 7, rise: 330 }) : "") + R.front + R.vig);
}
// 25a   pa: { talk ... }, head: its st, at (s, for the dogs), watch 0..1 (IT comes up between us and them, its back to us), turn 0..1 (its head comes round, one eye)
export function morning(st = {}) {
  const t = st.t ?? 0, R = CB.set("MORNING", { t }), v = V.MORNING.dogs, q = { collar: false }, p = PP.pa("kneelDogs", { t, head: st.paHead, look: st.paLook, dx: st.paDx ?? 0, dy: st.paDy ?? 0, expr: st.expr ?? "laughCry", tear: st.tear ?? 0.9 });
  const h1 = DG.hound(1, { act: "jump", t: t + 0.25, ...v.h1, ...q }), h2 = DG.hound(2, { act: "lick", t: t + 0.4, ...v.h2, ...q }), c = DG.calico({ act: "wag", t, ...v.calico, ...q, ...(st.calico ?? {}) });
  // version 2 (2 Jan 2027, no false ending): the danger is in the happy picture
  const w = st.watch ?? 0, i = w > 0 ? IT.it("headTurn", { t, x: 540, y: 2500 - 930 * w, k: 560, light: { c: [-0.7, -0.7], w: [0.7, -0.7], ca: 0.4, wa: 1 } }, { yaw: 180 - 102 * (st.turn ?? 0), roll: st.itRoll ?? 0, look: st.itLook ?? [0.5, 0.1], ears: st.itEars ?? 0.3 }) : null;
  return shot(st, R.back + R.glow + R.mid + pool(540, 1500, 420, 60, 0.35) + p.back + p.front + h1.svg + h2.svg + p.hands + c.svg + motes(t, { box: [80, 250, 1000, 1700], n: 18 }) + R.front + (i ? i.back + i.front + (i.hands || "") : "") + R.vig);
}
// 25b   t = since the cut
export function sill(st = {}) {
  const t = st.t ?? 0, R = CB.set("SILL", { t }), c = DG.calico({ act: "stop", stopAt: 0.34, pawAt: 0.72, tailAt: 0.6, t, ...V.SILL.dogs.calico, collar: false, mod: (p, s) => { s.blink = 0; const g = seg(t, 0.5, 0.72); p.snarl = Math.max(p.snarl ?? 0, g * (0.75 + 0.08 * S(t * 40))); p.sad = (p.sad ?? 0) * (1 - g); p.ear = lerp(p.ear, 1, g); } });
  return shot(st, R.back + R.glow + R.mid + c.svg + motes(t, { n: 14 }) + R.front + R.vig);
}
// 27    u 0..1 (the smile goes), paYaw, paPitch, look, talk
export function padoor(st = {}) {
  const t = st.t ?? 0, R = CB.set("PADOOR", { t }), v = V.PADOOR, c = DG.calico({ act: "pa", t, ...v.dogs.calico, collar: false, growlAt: st.growlAt ?? 1.9 }), hand = c.at.crown;
  const p = PP.pa("doorway", { t, u: st.u ?? 0, hand: [hand[0] - 26, hand[1] - 62 + (st.pat ?? 0)], talk: st.talk ?? 0, look: st.look ?? [0, 0], head: { yaw: st.yaw ?? -4, pitch: st.pitch ?? 0, roll: st.roll ?? 0 }, ...(st.expr ? { expr: st.expr } : {}) });
  return shot(st, R.back + R.glow + pool(600, 1720, 330, 50, 0.4) + p.back + p.front + R.mid + c.svg + p.hands + motes(t, { box: [150, 200, 950, 1700], n: 16 }) + R.front + R.vig);
}
// 28a   come 0..1 (his hand arrives), pull 0..1, tight 0..1, bulge 0..1
export function pinch(st = {}) {
  const t = st.t ?? 0, u = st.pull ?? 0, g = st.come ?? 1, d = [-95 * u, 75 * u], B = st.bulge ?? 0, h = { x: 590, y: 380, k: 470, roll: 10 }, R = CB.set("PINCH", { t, dent: [h.x, h.y], bulge: [[830 - 80 * B, 960 + 70 * B, 150, 100, 0.8]] });
  const T0 = V.PINCH.path.map((p, i) => [p[0] + d[0] * (1 - i / 3), p[1] + d[1] * (1 - i / 3)]).reverse(), T = TT.tail({ mode: "strip", pts: T0, w: 50, t, tight: st.tight ?? 0 }), tip = T.at.tip;
  const a = PP.ada("hugArm", { t, join: 666, head: { ...h, ...(st.adaHead ?? {}) }, expr: st.adaExpr ?? "sleepSmile", arm: [[930, 640], [830, 900]] }), p = PP.pa("pinch", { t, x: V.PINCH.tip.x - 260 * (1 - g), y: V.PINCH.tip.y + 330 * (1 - g), pull: d });
  void tip; return shot(st, R.back + R.glow + R.mid + a.back + R.front + p.back + fold(R, T.shadow + T.svg) + a.front + a.hands + p.hands + R.vig);
}
// 28b   u 0..1 (jerks up), look, jerk px
export function ow(st = {}) {
  const t = st.t ?? 0, h = V.OW.heads.ada, R = CB.set("OW", { t, dent: [h.x, h.y] }), a = PP.ada("ow", { t, u: st.u ?? 1, look: st.look ?? [0, 0], talk: st.talk ?? 0, expr: st.expr ?? "ow", drag: st.drag, blink: st.blink });
  const T = TT.tail({ mode: "strip", pts: st.strip ?? [[430, 1600], [350, 1730], [220, 1830], [40, 1930], [-90, 1990]], w: 60, t, tight: st.tight ?? 0.5 });
  return shot(st, R.back + R.glow + R.mid + a.back + R.front + fold(R, T.shadow + T.svg) + a.front + a.hands + R.vig);
}
// 29    lift 0..1 (quilt), open 0..1 (the eyes), claw 0..1, thump 0..1 (the tail in its hand), adaLook, itLook, talk
export function under(st = {}) {
  const t = st.t ?? 0, v = V.UNDER, l = st.lift ?? 1, th = st.thump ?? 0, R = CB.set("UNDER", { t, shot: 29, lift: l }), a = PP.ada("quiltUp", { t, u: l, look: st.adaLook ?? [0.5, 0.85], head: st.adaHead, expr: st.expr ?? "puzzled", blink: st.blink });
  const P = v.tail.map((p, i) => [p[0] + [0, 0, 6, 0, 26][i] * th, p[1] - [0, 0, 6, 0, 40][i] * th]), T = TT.tail({ mode: "strip", pts: P, w: v.tailW, t }), i = IT.it("under", { t, u: st.claw ?? 1, open: st.open ?? 1, hold: [v.claw.x, v.claw.y + 330 * (1 - ease((st.claw ?? 1) / 0.3))] }, { look: st.itLook ?? [0.35, -0.5], talk: st.talk ?? 0 });
  return shot(st, R.back + R.glow + R.mid + a.back + R.front + i.back + clipTo("M744 300H1400V2300H-300V648H744Z", T.shadow + T.svg) + (R.at.tailLip || "") + a.front + a.hands + (i.hands || "") + R.vig);
}
// 26    SA's bed(st): FRAME 0's camera, empty headboard, the strip under her hand
export const bedGold = (st = {}) => A.bed({ shot: 26, t: st.t ?? 0, cam: PL.cam(...(st.cam ?? [1])), strip: { tipLift: st.tipLift ?? 0 }, ada: { talk: st.talk ?? 0, pat: st.pat ?? 0, ...(st.ada ?? {}) } }) + motes(st.t ?? 0, { n: 14 });

// ================================================================= the shots: board time -> state
const push = (x, z0, z1, p, d = [0, 0]) => { const u = x.u, e = 0.6 * u + 0.4 * ease(u); return [lerp(z0, z1, e), p, [d[0] * e, d[1] * e]]; };
const plus = (cam, s) => [cam[0], cam[1], [(cam[2]?.[0] ?? 0) + s[0], (cam[2]?.[1] ?? 0) + s[1]], cam[3] ?? 0];
const LS = (x, id) => (n) => x.word(id, n);
const SHOTS = {
  "19a": (t, x) => { const s = t - x.t0; return nails({ t, swing: [1.2 * S(s * 3 + 1), 1.4 * S(s * 2.7), -18 * Math.exp(-s * 0.8) * Math.cos(s * 5.6)], cam: push(x, 1.0, 1.05, [560, 960], [8, 0]) }); },
  "19b": (t, x) => {
    const s = t - x.t0, tock = x.t0 + 2.75, y = kf(s, [[0, 1400], [0.35, 1385], [0.75, 1235], [1.05, 1225], [1.6, 860], [1.85, 850], [2.45, 470], [3.4, 450]]), k = seg(s, 2.2, 2.6);
    return footend({ t, itY: y, tip: kf(s, [[0.6, 0], [1.1, 3], [1.5, -3], [2.15, -2], [2.7, 7.5], [2.8, 4], [3.4, 3.4]]), clawsU: lin(t, tock - 0.13, tock), bow: 16 * k, earBend: 0.7 * k, look: [0, lerp(0.2, 0.65, seg(s, 0.8, 2.4))], hug: 0.72 + 0.28 * ease(s / 1.2),
      pa: { head: { pitch: -10 * seg(s, 0.7, 2.4) } }, ada: { head: { pitch: -14 * seg(s, 0.6, 2.3), yaw: 188 - 6 * seg(s, 0.5, 1.4) } }, shake: 1.5 + 2 * seg(s, 1.4, 2.4), cam: plus(push(x, 1.05, 1.01, [540, 1300], [0, 18]), shakeAt(t, tock, 5, 0.2)) });
  },
  "20a": (t, x) => {
    const s = t - x.t0, arms = x.LINE.L20.at - 0.04, u = seg(t, arms, arms + 0.42) + 0.03 * Math.exp(-Math.max(0, t - arms - 0.42) * 6) * S(Math.max(0, t - arms - 0.42) * 15);
    return take({ t, blink: s > 0.25 && s < 1.5 ? 0 : undefined, paDx: -70 * (1 - over(s, 0, 0.28)), grab: snap(lin(s, 0.18, 0.42)), tug: over(s, 0.5, 0.2, 0.1), away: Math.pow(lin(s, 1.15, 1.33), 1.4), let: lin(s, 1.4, 1.9), arms: u, talk: x.talk("L20", t), expr: s < 0.5 ? "dread" : { from: "dread", to: "offer", u: seg(t, arms - 0.2, arms + 0.2) }, itYaw: -52, itRoll: -9 * snap(lin(t, x.LINE.L20.at + 0.55, x.LINE.L20.at + 0.72)),
      paLook: [lerp(0.6, 0.7, seg(s, 0.4, 0.6)), lerp(-0.7, -0.5, seg(s, 0.9, 1.3))], itLook: s < 0.95 ? [-0.2, 0.7] : [-0.5, 0.25], cam: push(x, 1.02, 1.08, [470, 800]) });
  },
  "20b": (t, x) => {
    const s = t - x.t0, sn = Math.max(S(PI * lin(s, 0.08, 0.3)), S(PI * lin(s, 0.38, 0.62))), c = [0.86, 1.06, 1.26].reduce((v, a) => v + snap(lin(s, a, a + 0.12)) / 3, 0), g = seg(s, 1.0, 1.5);
    return smell({ t, sniff: sn, itX: -34 * seg(s, 0, 0.25) - 12 * sn, roll: 12 * snap(lin(s, 0.68, 0.82)), close: c, shut: s < 1.02 ? 1 : 1 - seg(s, 1.02, 1.12), expr: "dread", shake: 2 + 3 * c, paDx: 16 * g, paDy: -14 * g, cam: push(x, 1.02, 1.08, [560, 960]) });
  },
  "21a": (t, x) => {   // three pulls: fast, dead still, fast; her words fall into the stillness
    const s = t - x.t0, L = LS(x, "L21"), pulls = [0.04, 0.88, 2.0], d = 0.62, ph = pulls.reduce((v, a) => v + lin(s, a, a + d) * 0.9999, 0), n = pulls.filter((a) => s >= a).length, phase = n ? n - 1 + lin(s, pulls[n - 1], pulls[n - 1] + d) * 0.9999 : 0, up = 1, j = pulls.map((a) => shakeAt(t, x.t0 + a + 0.05, 7, 0.24)).reduce((a, b) => [a[0] + b[0], a[1] + b[1]]);
    return drag({ t, phase, scr: s * 1.5 + ph * 1.5, paLook: s > 1.4 ? [-0.9, -0.7] : [0.7, -0.4], expr: s > 1.4 ? { from: "beg", to: "horror", u: seg(s, 1.4, 1.55) } : "beg",
      ada: { up, blink: s < 0.9 ? 0 : undefined, u: seg(t, L(0) - 0.1, L(0) + 0.08), sway: 1.5 * S(s * 4.6) * (1 - 0.55 * seg(s, 1.2, 1.7)), talk: x.talk("L21", t), expr: s < 1.1 ? "terror" : "shout" }, cam: plus(push(x, 1.01, 1.07, [1080, 960]), j) });
  },
  "21b": (t, x) => { const s = t - x.t0, w = x.word("L21", 7); return shout({ t, u: seg(s, 0, 0.14), talk: x.talk("L21", t), sway: 0.3 * S(s * 7), drag: [0.05 * S(s * 9), -0.1 * S(PI * lin(t, w - 0.05, w + 0.2))], look: [0.05, -0.05], cam: plus(push(x, 1.0, 1.09, [540, 860]), shakeAt(t, w, 5, 0.2)) }); },
  "21c": (t, x) => { const s = t - x.t0; return head({ t: x.t0, u: lin(s, 0.3, 1.0), look: s < 1.08 ? [0, 0] : [0, 0.12], cam: s < 0.3 ? [1.01, [540, 760]] : [1.01 + 0.05 * seg(s, 0.95, 1.05) + 0.02 * lin(s, 1.05, 1.36), [540, 760]] }); },
  "22a": (t, x) => { const s = t - x.t0, u = 0.42 + 0.58 * lin(s, 0.02, 0.02 + 4 / 30); return jump({ t, u, cam: plus([1 + 0.14 * lin(s, 0.16, 0.45) + 1.5 * inn(s, 0.43, 0.63), [560, 900]], u >= 1 ? shakeAt(t, x.t0 + 0.22, 9, 0.4) : [0, 0]) }); },
  "22b": (t, x) => { const s = t - x.t0, w = S(s * 6.5) * Math.exp(-s * 0.5), k = x.talk("L22", t); return above({ t, since: s + 0.03, swing: -4 + 11 * w, pull: clamp(0.35 + 0.35 * S(s * 6.5 + 0.6)), talk: k, paDx: 24 * w, paDy: 18 * Math.abs(w), adaLook: [0.7, -0.8], itY: 10 * seg(s, 0.2, 1.5), look: [-0.3, 0.6], shake: 3, cam: plus(push(x, 1.05, 1.01, [520, 900]), shakeAt(t, x.t0, 15, 0.3)) }); },
  "23a": (t, x) => { const s = t - x.t0, hits = [x.cues.stump + 0.95, x.cues.stump + 1.3]; return back({ t, yaw: lerp(62, 120, snap(lin(s, 0.3, 0.52))), look: s < 0.62 ? [0, 0.2] : [0.7, 0.2], wag: TB.beat(t, hits), cam: plus([1.02 + 0.3 * seg(s, 0.4, 1.25) + 0.03 * lin(s, 1.25, 1.7), [900, 960], [-60 * seg(s, 0.4, 1.25), 0]], hits.map((q) => shakeAt(t, q, 3, 0.12)).reduce((a, b) => [a[0] + b[0], a[1] + b[1]])) }); },
  "23b": (t, x) => smile({ t, talk: x.talk("L23", t), smile: ease(lin(t, x.cues.smile - 0.3, x.cues.smile + 0.5)), cam: push(x, 1.13, 1.2, [540, 900], [0, 10]).map((c, i) => i === 2 ? [c[0], c[1] + 105] : c) }),
  "24a": (t, x) => gone({ t, u: kf(t - x.t0, [[0, 0.06], [0.32, 0.4], [0.42, 0.42], [0.72, 0.8], [0.84, 0.86], [1.0, 1]]), eyes: lin(t - x.t0, 1.18, 1.3), eyeLook: t - x.t0 < 1.75 ? [0, -0.2] : [-0.8, -0.3], cam: push(x, 1.02, 1.12, [560, 1240]) }),
  "24b": (t, x) => { const s = t - x.t0; return hold({ t, fire: 0.2 + 0.16 * seg(s, 0.5, 1.3), breath: 0.25, dy: 0, embers: true, u: 1, ada: { blink: 0 }, cam: push(x, 1.02, 1.07, [520, 900]) }); },
  "25a": (t, x) => { const s = t - x.t0; return morning({ t: s, paHead: { yaw: kf(s, [[0, -16], [0.5, -20], [0.85, 18], [1.6, 22], [2.0, -6], [3, -4]]), roll: 6 * S(s * 2.6), pitch: -4 + 5 * S(s * 3.4) + 20 * seg(s, 0.45, 0.8) }, expr: { from: "laughCry", to: { name: "laughCry", open: 0 }, u: seg(s, 0.4, 0.6) }, paLook: kf(s, [[0.4, 0], [0.7, 1], [1.7, 1], [1.95, 0]]) > 0.5 ? [0.5, 0.2] : [-0.3, 0.2], paDx: 8 * S(s * 4.2), paDy: 7 * S(s * 6), watch: kf(s, [[0.85, 0], [1.13, 0.42], [1.29, 0.45], [1.57, 1]]), turn: snap(lin(s, 1.95, 2.13)), itEars: s < 2.13 ? 0.3 : 0.7, cam: push(x, 1.05, 1.0, [540, 900]) }); },
  "25b": (t, x) => sill({ t: t - x.t0, cam: push(x, 1.08, 1.13, [540, 760]) }),
  "26": (t, x) => { const th = x.cues.thump, t0 = x.cues.thump0, w = Math.max(0, ...[t0, t0 + 0.3, th - 0.42, th - 0.02, th + 0.32].map((q) => t < q - 0.2 || t > q ? 0 : S(PI * Math.pow(lin(t, q - 0.2, q), 0.6)))); return bedGold({ t, talk: x.talk("L25", t), tipLift: w, pat: 0, cam: push(x, 1, 1.05, [600, 1240]) }); },
  "27": (t, x) => {
    const s = t - x.t0, L = LS(x, "L26"), u = seg(s, 1.35, 2.1);
    return padoor({ t: s, u, talk: x.talk("L26", t), yaw: kf(s, [[0, -10], [0.3, -10], [0.5, 4], [0.95, 4], [1.15, -14], [1.6, -14], [1.82, 5], [3.1, 6]]), pitch: kf(s, [[0, 10], [0.3, 10], [0.5, 0], [0.95, 0], [1.15, 17], [1.6, 17], [1.82, 3], [3.1, 5]]), look: s < 0.28 ? [-0.5, 0.7] : s < 0.92 ? [0.05, 0.2] : s < 1.52 ? [-0.6, 0.9] : [0.05, 0.3], pat: s < 0.95 ? 7 * S(s * 11) : 0, growlAt: 1.9, cam: push(x, 1.0, 1.08, [560, 800]) });
  },
  "28a": (t, x) => { const s = t - x.t0, p = 0.75 * over(s, 0.62, 0.28, 0.15) + 0.25 * out(s, 1.15, 1.32); return pinch({ t, adaExpr: { from: "sleepSmile", to: { name: "cross", open: 0, low: 0.1 }, u: seg(s, 0.95, 1.3) }, adaHead: { roll: 10 - 5 * out(s, 1.18, 1.36) }, come: out(s, 0, 0.36), pull: p, tight: seg(s, 0.6, 0.85), bulge: out(s, 0.72, 0.95) * 0.6 + 0.4 * out(s, 1.2, 1.36), cam: push(x, 1.0, 1.05, [560, 1050]) }); },
  "28b": (t, x) => { const s = t - x.t0; return ow({ t, u: over(s, 0, 0.16, 0.16), talk: x.talk("L27", t), look: s < 0.52 ? [0, -0.1] : s < 1.02 ? [0.55, 1] : [0, 0], drag: [0, -0.16 * Math.exp(-s * 5)], tight: 1 - 0.7 * seg(s, 0.4, 0.8), blink: S(PI * lin(s, 0.95, 1.1)), cam: push(x, 1.0, 1.05, [540, 1000]) }); },
  "29": (t, x) => {
    const s = t - x.t0, c0 = x.cues.under + 0.5, v0 = x.LINE.L28.at, th = x.cues.close + 0.32;
    return under({ t, lift: 0.25 + 0.75 * over(s, 0.05, 0.45, 0.06), open: lin(s, 0.5, 0.7), expr: { from: "puzzled", to: { name: "puzzled", open: 1.32, low: -0.08, bi: 0.062, iris: 0.68, mo: 0.062, ms: -0.8, bl: 0.3 }, u: seg(t, v0 + 0.2, v0 + 0.34) }, claw: kf(t, [[c0, 0], [v0 - 0.05, 0.44], [x.cues.close - 0.1, 1]], (u) => u), thump: S(PI * lin(t, th - 0.16, th + 0.1)), talk: x.talk("L28", t), itLook: kf(t, [[c0 + 0.1, 0], [c0 + 0.24, 1]]) > 0.5 ? [0.7, -0.55] : [0, -0.1],
      adaLook: s < 0.35 ? [0.3, 0.4] : t < v0 + 0.22 ? [0.55, 0.9] : [0.12, 1], adaHead: { pitch: 6 + 5 * seg(s, 0.3, 0.7) }, cam: push(x, 1.0, 1.045, [600, 1120], [0, 40]).map((c, i) => i === 2 ? [c[0], c[1] + 50] : c) });
  },
};
export const shotIds = Object.keys(SHOTS);
export function draw(id, t, x) { const f = SHOTS[id]; if (!f) throw new Error(`scene-c: no shot ${id}`); return f(t, x); }
void castShadow;
