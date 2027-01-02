// Tailypo: THE FILM, part A, shots 1-8 (composer SA, 23 Dec 2026). One function per framing: plain STATE in, whole frame body out (without grade / vignette / grain: the board does those).
// ============================== USAGE ==============================
//   import * as A from "../../../../tools/svg2d/lib/legend-tp-scene-a.mjs";      TP.resetIds(); TP.mood(..) FIRST (the board does it)
//   A.draw(shot, t, x)      the motion of shots 1-8 (t = board seconds, x = the kit of CLIP/board.mjs)
//   A.bed(st) -> svg        THE BED FRAME of shots 1 AND 26, same camera. Every number optional; all things it draws are switches:
//     t (s, idle life: breath, plaits, fire, snow) | shot 1 | 26 (defaults of the cabin: 26 = little fire, door wide open)
//     cam (string of PL.cam; default none = FRAME 0's camera exactly; 26: move it the same way) | dent [x, y]
//     it: null | { look [x, y], jolt px, slide px, head { any number of itHead } }      default: there in shot 1, null in 26
//     dog: null | { act, ...numbers of DG.calico, laid over DOG1 }      default: growls in shot 1, null in 26
//     door 0..1 (default 1) | fire 0..1 (default of the shot)
//     strip: null | { tipLift 0..1, wag deg, tight 0..1 }      default: null in shot 1, there in 26: the furry strip where the arm lay, from under the turned-back sheet to its tip on the quilt, her hand on it
//     ada: { hug 0..1, pat 0..1, expr, look, head {..}, ... any st of PP.ada("hugArm") }      26: expr "gold", arm = the line of the strip under her hand
//   26 in one line:  A.bed({ shot: 26, t: t - x.t0, cam: PL.cam(1 + 0.05 * x.u, [540, 1100]), strip: { tipLift: k }, ada: { head: { roll: 9 } } })
// ===================================================================
import * as TP from "./legend-tp-look.mjs";
import * as PL from "./legend-tp-plan.mjs";
import * as CB from "./legend-tp-cabin.mjs";
import * as PR from "./legend-tp-props.mjs";
import * as IT from "./folklore/cast/tailypo.mjs";
import * as TB from "./folklore/cast/tailypo-body.mjs";
import * as TT from "./folklore/cast/tailypo-tail.mjs";
import * as PP from "./folklore/cast/tp-people.mjs";
import * as DG from "./folklore/cast/tp-dogs.mjs";
import { embers } from "./folklore/finish.mjs";
const V = PL.VIEWS;
const DOG1 = { x: 120, y: 812, k: 5, yaw: 20, lookYaw: 25 };   // Calico in the open door, his head clear of its arm
const wrap = (cam, s) => (cam ? `<g transform="${cam}">${s}</g>` : s);
const clipTo = (d, s) => { const id = TP.uid("cl"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };

const { clamp, lerp } = TP;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, ramp = (t, a, b) => ease((t - a) / (b - a)), out3 = (u) => 1 - (1 - clamp(u)) ** 3, in2 = (u) => clamp(u) ** 2.4;
// keys(t, [[t0, v0], [t1, v1, how]]) between two keys: eased; how "in" | "out" | "lin" = the way INTO that key
const keys = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const u = (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]), e = { in: in2, out: out3, lin: clamp }[K[i][2]] ?? ease, w = e(u), A = K[i - 1][1], B = K[i][1]; return Array.isArray(A) ? A.map((v, j) => lerp(v, B[j], w)) : lerp(A, B, w); } return K.at(-1)[1]; };
const bump = (t, at, a = 0.08, b = 0.25) => (t < at - a || t > at + b ? 0 : t < at ? ease((t - at + a) / a) : 1 - ease((t - at) / b));
// the shadow something throws on cloth or wood right behind it: flat strokes, one opacity (the fire stands right: it falls left and down)
const thrown = (lines, a = 0.34) => `<g opacity="${a}" fill="none" stroke="${TP.E.vig}" stroke-linecap="round" stroke-linejoin="round">${lines.map(([w, P]) => `<path d="M${P.map((q) => q.map(Math.round).join(" ")).join("L")}" stroke-width="${Math.round(w)}"/>`).join("")}</g>`;
const pool = (x, y, rx, ry, a = 0.4) => `<ellipse cx="${Math.round(x)}" cy="${Math.round(y)}" rx="${Math.round(rx)}" ry="${Math.round(ry)}" fill="${TP.E.vig}" opacity="${a}"/>`;
const above = (y, s) => clipTo(`M-200 -200H1280V${y}H-200Z`, s);

// ---------------------------------------------------------------- 1, 26: THE BED
export function bed(st = {}) {
  const shot = st.shot ?? 1, gold = shot === 26, t = st.t ?? 0;
  const o = { it: gold ? null : {}, dog: gold ? null : {}, strip: gold ? {} : null, ada: {}, dent: [550, 1086], ...st };
  const R = CB.set("BED", { t, shot, dent: o.dent, ...(o.door != null ? { door: o.door } : {}), ...(o.fire != null ? { fire: o.fire } : {}) });
  const dog = o.dog ? DG.calico({ act: "growl", t, ...DOG1, ...o.dog }).svg : "";
  const i = o.it ? IT.it("behind", { t, jolt: o.it.jolt ?? 0, slide: o.it.slide ?? 0 }, { look: o.it.look ?? [0, 0.9], ...(o.it.head ?? {}) }) : { back: "", front: "", hands: "" };
  const a = PP.ada("hugArm", { t, hug: 0.6, ...(gold ? { expr: "gold", arm: [[770, 1440], [640, 1470]] } : {}), ...o.ada });
  const T = o.strip ? TT.tail({ mode: "strip", pts: V.BED.strip.path, w: V.BED.strip.w, t, ...o.strip }) : null;
  const f = i.at?.handR ? thrown([[70, [i.at.elbowR, i.at.handR.wrist]], ...i.at.handR.tips.map((q) => [52, [i.at.handR.palm, [lerp(i.at.handR.palm[0], q[0], 0.72), lerp(i.at.handR.palm[1], q[1], 0.72)]]])].map(([w, P]) => [w, P.map(([p, q]) => [p - 26, q + 22])])) : "";
  const g = i.at?.handL ? thrown(i.at.handL.tips.map((q) => [44, [[i.at.handL.palm[0] - 16, i.at.handL.palm[1] + 14], [q[0] - 20, q[1] - 16]]]), 0.36) : "";
  return wrap(o.cam, R.back + R.glow + dog + i.back + R.mid + g + i.front + a.back + R.front + (T ? clipTo(R.at.foldClip, T.shadow + T.svg) : "") + f + i.hands + a.front + a.hands + (gold ? "" : embers(t, { x: 1040, y: 860, w: 90, rise: 420, n: 9, seed: 3 })) + R.vig);
}

// ---------------------------------------------------------------- 2: SHE STROKES IT      st: t, u (stroke down the fur), push, slide px (the arm comes closer), talk, bark [s], head, cam
export function adaBed(st = {}) {
  const o = { t: 0, u: 0.3, push: 0, slide: 0, talk: 0, bark: [], head: {}, ...st }, { t } = o, v = V.ADA, dx = 128 - o.slide, sh = (p) => [p[0] + dx, p[1]];
  const R = CB.set("ADA", { t }), i = IT.it("arm", { t, view: "ADA", from: sh(v.arm.from), to: sh(v.arm.to) }), a = PP.ada("stroke", { t, u: o.u, push: o.push, talk: o.talk, head: o.head, arm: [[v.hand.x + 52 + dx, v.hand.y - 100], [v.hand.x - 48 + dx, v.hand.y + 60]] });
  const dog = DG.calico({ act: "growl", t, x: 86, y: 806, k: 5.6, yaw: 26, lookYaw: 32, bark: o.bark }).svg;
  return wrap(o.cam, R.back + R.glow + dog + R.mid + a.back + R.front + thrown([[190, [[v.arm.from[0] + dx - 60, v.arm.from[1] + 60], [v.arm.to[0] + dx - 60, v.arm.to[1]]]]], 0.26) + i.front + a.front + a.hands + R.vig);
}

// ---------------------------------------------------------------- 3a: THE ELBOW      st: t, slide 0..1 (her hand along the fur; 1 = on the bone), press 0..1, shake
export function arm(st = {}) {
  const o = { t: 0, slide: 1, press: 0, shake: 0, ...st }, { t } = o, R = CB.set("ARM", { t }), i = IT.it("arm", { t, view: "ARM" }), a = PP.ada("handAlone", { t, slide: o.slide, press: o.press, shake: o.shake, from: [lerp(-420, -120, o.slide), lerp(1640, 1420, o.slide)] }), h = a.at;
  return wrap(o.cam, R.back + R.glow + R.mid + R.front + thrown([[250, [[-80, 1330], [590, 920], [1160, 1290]]]], 0.3) + i.front + (h.wrist ? thrown([[150, [[h.from[0] - 10, h.from[1] + 30], [h.wrist[0] - 6, h.wrist[1] + 34]]]], 0.34) : "") + a.hands + R.vig);
}

// ---------------------------------------------------------------- 3b: THE STUMP      st: t, u 0..1 (the travel along the flank), knock 0..1, face 0..1 (its head comes up behind its own back and looks at us), look
export function stump(st = {}) {
  const o = { t: 0, u: 1, knock: 0, face: 0, look: [0, 0], ...st }, R = CB.set("STUMP", { t: o.t }), b = TB.body("ribsPan", { t: o.t, u: o.u, x: 596, knock: o.knock });
  return wrap(o.cam, R.back + R.glow + R.mid + (o.face > 0 ? IT.itHead({ x: lerp(430, 452, o.face), y: lerp(930, 590, o.face), k: 385, yaw: lerp(64, 16, o.face), pitch: 8, roll: lerp(26, 9, o.face), look: o.look, light: { c: [-0.7, -0.7], w: [0.7, 0.5], ca: 1, wa: 0.8 } }).svg : "") + b.back + b.front + R.front + R.vig);
}

// ---------------------------------------------------------------- 4a: TWO FACES      st: t, bend px, talk (its), it { yaw, look ..}, ada { u, look, expr, head }
export function two(st = {}) {
  const o = { t: 0, bend: 0, talk: 0, it: {}, ada: {}, ...st }, { t } = o, R = CB.set("TWO", { t, dent: [430, 1372] }), i = IT.it("two", { t, bend: o.bend }, { y: 548, k: 620, look: [-0.25, 0.9], talk: o.talk, ...o.it }), a = PP.ada("frozen", { t, u: 1, blink: 0, look: [0, 0], ...o.ada, head: { y: 1372, ...(o.ada.head ?? {}) } });
  return wrap(o.cam, R.back + R.glow + i.back + R.mid + i.front + a.back + R.front + (i.hands || "") + a.front + a.hands + R.vig);
}

// ---------------------------------------------------------------- 4b: THE MOUTH      st: t, gape 0..1, look, head
export function mouth(st = {}) {
  const o = { t: 0, gape: 0.5, look: [0, 0], head: {}, ...st }, R = CB.set("MOUTH", { t: o.t }), i = IT.it("face", { t: o.t, view: "MOUTH" }, { gape: o.gape, look: o.look, ...o.head });
  return wrap(o.cam, R.back + R.glow + R.mid + i.back + i.front + R.front + R.vig);
}

// ---------------------------------------------------------------- 5a: CAUGHT      st: t, u 0..1 (the swing), jolt 0..1, reach 0..1 (its arm shoots in), shake px, it { yaw, pitch, look }
export function caught(st = {}) {
  const o = { t: 0, u: 1, jolt: 0, reach: 1, shake: 0, it: {}, ...st }, { t } = o, R = CB.set("CATCH", { t }), p = PP.pa("swing", { t, u: o.u, jolt: o.jolt, talk: 0 }), h = p.at.haft, X = PR.axe({ x: h.b[0], y: h.b[1], l: 600, rot: h.rot, by: "gripC" });
  const g = lerpP(h.a, X.at.gripA, 0.42), i = IT.it("caught", { t, reach: o.reach, shake: o.shake, grip: g }, o.it);
  return wrap(o.cam, R.back + R.glow + R.mid + i.back + X.svg + p.back + p.front + p.hands + (o.reach > 0 ? i.front : "") + R.front + R.vig);
}
const lerpP = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ---------------------------------------------------------------- 5b: IT RISES      st: t, rise 0..1, tip deg, stump -1..1, catchU 0..1, it { head numbers }, drop: null (the axe hangs in its fist) | 0..1 (it falls on the quilt), pa { u, dx, dy, look }, ada { u, head }
export function rise(st = {}) {
  const o = { t: 0, rise: 1, tip: 0, stump: 0, catchU: 0, drop: null, it: {}, pa: {}, ada: {}, ...st }, { t } = o, v = V.RISE, R = CB.set("RISE", { t }), held = o.drop == null;
  const b = TB.body("stand", { ...v.heads.it, t, rise: o.rise, tip: o.tip, stump: o.stump, ...(held ? {} : { fist: null }), ...(o.catchU > 0 ? { catch: { by: "handR", at: [930, 384], u: o.catchU } } : {}) }, { yaw: -14, ...o.it });
  const p = PP.pa("guard", { t, u: 1, ...o.pa }), a = PP.ada("behindPa", { t, u: 1, ...o.ada }), h = b.at.handL, X = held ? { x: h[0], y: h[1], rot: -48 - 0.6 * o.tip + 24 * (1 - o.rise) } : { x: 520 + 20 * o.drop, y: 1030 + 210 * o.drop ** 2, rot: -48 - 46 * o.drop };
  const F = [b.at.footL, b.at.footR].map(([x, y]) => pool(x - 10, y + 6, 74, 20, 0.42)).join("");
  return wrap(o.cam, R.back + R.glow + R.mid + F + b.back + (X ? PR.axe({ l: 480, by: "gripA", ...X }).svg : "") + b.front + R.front + p.all + a.all + embers(t, { x: 1010, y: 1000, w: 90, rise: 560, n: 8, seed: 5 }) + R.vig);
}

// ---------------------------------------------------------------- 6a: HUNGER      st: t, shake 0..1, dustAt (s, when the pinch falls), out 0..1 (the tail), pa, ada { look, head, expr }
export function table(st = {}) {
  const o = { t: 0, shake: 0, dustT: -1, out: 0, pa: {}, ada: {}, ...st }, { t } = o, g = V.TABLE.gap, R = CB.set("TABLE", { t });
  const p = PP.pa("sack", { t, shake: o.shake, sack: { x: 706, y: 1010, w: 170 }, ...o.pa, head: { x: 872, y: 742, k: 282, ...(o.pa.head ?? {}) } }), a = PP.ada("tableSit", { t, bowl: { x: 262, y: 1428, w: 236 }, ...o.ada, head: { x: 206, y: 1068, k: 272, ...(o.ada.head ?? {}) } }), s = p.at.sack, S = PR.sack({ x: s.x, y: s.y, w: 186, h: 236, t, shake: o.shake, u: 1 });
  const T = PR.table({ x: 540, y: 1600, w: 1420, d: 260, h: 520 }), [ab, ao] = armsOver(a, 1312, ["L", "R"], 54), K = PR.pot({ x: s.x, y: 1420, w: 270, t, fill: 0 });
  const tl = o.out > 0.02 ? TT.tail({ mode: "feel", root: [g.x - 40, g.y + 40], l: 520, w: 36, out: o.out, ang: o.tailAng, wave: 9, t }) : null;
  return wrap(o.cam, R.back + R.glow + R.mid + (tl ? clipTo(R.at.gapClip, tl.svg) : "") + above(1600, p.back + ab) + `<path d="M-60 1620H1140V1990H-60Z" fill="${TP.E.vig}" opacity=".55"/>` + T.svg + ao + pool(s.x - 14, 1520, 130, 20) + K.back + (o.dustT >= 0 ? PR.dust(o.dustT, { x: S.at.mouth[0], y: S.at.mouth[1], w: 46, fall: Math.max(60, 1420 - S.at.mouth[1]), n: 26, seed: 4 }) : "") + K.front + S.svg + pool(254, 1490, 110, 16) + PR.bowl({ ...a.at.bowl, tilt: 0.3 }).svg + p.hands + a.hands + R.front + R.vig);
}

// ---------------------------------------------------------------- 6b: CHOP      st: t, tail (numbers of TT.tail), boots 0..1 (he steps in), swing 0..1 (1 = the edge is in the wood), q (s since the blow, < 0 = not yet)
export function chop(st = {}) {
  const o = { t: 0, tail: null, tail2: null, crumb: null, boots: 0, swing: 0, q: -1, ...st }, { t } = o, R = CB.set("GAPT", { t }), at = [600, 1196], T = o.tail ? TT.tail(o.tail) : null, T2 = o.tail2 ? TT.tail(o.tail2) : null;
  let man = "", arms = "", X = null;
  if (o.boots > 0) { const k = 330, bx = lerp(1290, 830, o.boots), by = 1074 - 34 * Math.sin(Math.PI * o.boots), hy = by - 6.12 * k; man = pool(bx + 10, 1076, 190, 24) + clipTo(`M${bx - 0.56 * k} -80H${bx + 0.56 * k}V640H1400V1200H200V640H${bx - 0.56 * k}Z`, PP.pa("standWatch", { t, view: "EAT", head: { x: bx, y: hy, k, yaw: -14 }, rim: { side: -1, col: TP.M.rimW, a: 0.6 } }).all); }
  if (o.boots > 0) { const w = o.swing, stuck = o.q >= 0; X = PR.axe(stuck ? { x: at[0], y: at[1], l: 960, rot: -140, stuck: true, hum: Math.max(0, 1 - o.q * 2.2), t } : { x: at[0] + 60 * (1 - w), y: at[1] - 880 * (1 - w), l: 960, rot: lerp(-84, -140, w), by: "edge" });
    const hd = (q, from, tt) => PP.pa("handCollar", { t: tt, x: q[0], y: q[1], k: 330, u: 1, ang: 200, side: 1, from }).hands; arms = hd(lerpP(X.at.gripC, X.at.gripB, 0.55), [1130, -260], t) ; arms = X.svg + arms + hd(lerpP(X.at.gripC, X.at.butt, 0.2), [1300, -160], t); }
  const cut = o.tail && o.tail.mode === "cut";
  return wrap(o.cam, R.back + R.glow + R.mid + man + (o.crumb ? crumbs(...o.crumb) : "") + (T && !cut ? T.shadow + clipTo(R.at.gapClip, T.svg) : "") + (T2 ? clipTo(R.at.gapClip, T2.svg) : "") + (X ? (X.back ?? "") : "") + arms + (o.q >= 0 && o.q < 0.8 ? PR.splinters(o.q, { x: at[0], y: at[1], n: 13, seed: 2, size: 1.7 }) + PR.dust(o.q, { x: at[0], y: at[1] + 10, w: 260, n: 14, seed: 6, kind: "floor" }) : "") + (cut ? T.shadow + T.svg : "") + R.front + R.vig);
}

const crumbs = (x, y) => `<g fill="${TP.M.pillowL}" stroke="${TP.E.ink}" stroke-width="3.5" stroke-linejoin="round"><path d="M${x - 20} ${y + 6}l7 -16l17 -5l15 9l2 13l-19 8Z"/><path d="M${x + 36} ${y + 14}l5 -8l9 1l3 8l-9 4Z"/><path d="M${x - 46} ${y + 16}l5 -6l8 2l0 7l-8 2Z"/></g>`;

// ---------------------------------------------------------------- 6c: IT LIVES      st: t, q (s since the blow), hum
export function tailAlive(st = {}) {
  const o = { t: 0, tail: {}, hum: 0.5, ...st }, { t } = o, R = CB.set("TAIL", { t }), X = PR.axe({ x: 330, y: 900, l: 860, rot: -128, stuck: true, hum: o.hum, t }), T = TT.tail({ mode: "cut", x: 560, y: 1230, l: 1000, w: 66, t, ...o.tail });
  return wrap(o.cam, R.back + R.glow + R.mid + (X.back ?? "") + X.svg + T.shadow + T.svg + R.front + R.vig);
}

// ---------------------------------------------------------------- 6d: SHE EATS IT      st: t, spoon 0..1, fill (in the spoon), ada { blow, expr, look, head }, pa { look, head, expr }
export function eat(st = {}) {
  const o = { t: 0, spoon: 0, fill: 1, ada: {}, pa: {}, ...st }, { t } = o, R = CB.set("EAT", { t }), p = PP.pa("standWatch", { t, ...o.pa }), a = PP.ada("eat", { t, spoon: o.spoon, ...o.ada }), b = a.at.bowl, B = PR.bowl({ ...b, tilt: 0.34, fill: 1, t, steam: 0.9 }), s = a.at.spoon, S = PR.spoon({ x: s.bowl[0], y: s.bowl[1], l: s.l, rot: s.rot, by: "bowl", fill: o.fill, wet: true }).svg, T = PR.table({ x: 540, y: 1800, w: 1500, d: 440, h: 400 }), [ab, ao] = armsOver(a, 1330, ["L", "R"], 84);
  return wrap(o.cam, R.back + R.glow + R.mid + p.all + above(1780, ab) + T.svg + ao + pool(b.x - 20, 1752, 250, 34) + B.back + (o.spoon < 0.25 ? S + B.front : B.front + S) + a.front + a.hands + R.front + R.vig);
}

// her sleeves on a table: the arms of `back` once more over the board, cut to the piece from the shoulder to the hand, below the table's far edge
const armsOver = (a, y, sides, r) => {
  const id = TP.uid("ab"), b = a.at.bowl, ink = [], f = (p) => p.map(Math.round).join(" "), P = sides.flatMap((q) => {
    const E1 = a.at["el" + q], H = a.at["hand" + q], S = lerpP(a.at["sh" + q], E1, 0.08), un = (p, c) => { const l = Math.hypot(c[0] - p[0], c[1] - p[1]) || 1; return [(c[0] - p[0]) / l, (c[1] - p[1]) / l]; }, off = (p, d, m) => [p[0] - d[1] * m, p[1] + d[0] * m];
    const d = un(S, E1), sg = -d[1] * (b.x - S[0]) + d[0] * (b.y - S[1]) > 0 ? 1 : -1, g = un(E1, H), an = Math.atan2(g[1], g[0]), arc = (c, w0) => Array.from({ length: 7 }, (_, i) => { const w = an + w0 + Math.PI * i / 6; return f([c[0] + Math.cos(w) * r, c[1] + Math.sin(w) * r]); }).join("L");
    const i0 = off(S, d, sg * r * 0.74), i1 = off(E1, d, sg * r * 0.74); ink.push(`M${f(i0)}L${f(i1)}`);   // the side toward the bowl is cut narrower and gets its own line
    return [`M${f(i0)}L${f(i1)}L${f(off(E1, d, -sg * r * 1.05))}L${f(off(S, d, -sg * r * 1.05))}Z`, `M${arc(H, -Math.PI / 2)}L${arc(E1, Math.PI / 2)}Z`]; });
  return [`<g id="${id}">${a.back}</g>`, clipTo(`M-200 ${y}H1280V2100H-200Z`, P.map((d) => clipTo(d, `<use href="#${id}"/>`)).join("")) + clipTo(`M-200 ${y + 34}H1280V2100H-200Z`, `<path d="${ink.join("")}" fill="none" stroke="${TP.E.ink}" stroke-width="${Math.round(r * 0.11)}"/>`)];
};
// a sleeve that comes round a bowl from behind: her hands without the piece that would lie on the bowl's right side
const behindBowl = ({ x, y, w }, svg) => { const id = TP.uid("bb"), P = [[0, 45], [0.33, 45], [0.35, 84], [0.41, 98], [0.45, 98], [0.42, 125], [0.29, 190], [0, 226]].map(([u, v]) => `${Math.round(x + u * w)} ${Math.round(y + v * w / 330)}`).join("L"); return `<clipPath id="${id}"><path clip-rule="evenodd" d="M-200 -200H1280V2120H-200ZM${P}Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };

// ---------------------------------------------------------------- 7: OVER HER      st: t, sniff 0..1, lift 0..1 (the bowl), talk, it { look, x, y, roll }, ada { look, expr }
export function over(st = {}) {
  const o = { t: 0, sniff: 0, lift: 0, talk: 0, it: {}, ada: {}, ...st }, { t } = o, R = CB.set("OVER", { t }), i = IT.it("hangOver", { t, drop: 1 }, { x: 680, y: 640, roll: 52, sniff: o.sniff, ...o.it }), a = PP.ada("bowlUp", { t, u: o.lift, talk: o.talk, sniff: o.sniff, bowl: { x: 652, y: 1270, w: 330 }, ...o.ada }), b = PR.bowl({ ...a.at.bowl, tilt: 0.3, wet: true }), s = a.at.seat, S = PR.stool({ x: s[0], y: s[1], w: 330, h: 280 });
  return wrap(o.cam, R.back + R.glow + R.mid + pool(s[0] + 10, s[1] + 285, 260, 34) + S.svg + a.back + b.svg + behindBowl(a.at.bowl, a.front + a.hands) + i.back + i.front + R.front + embers(t, { x: 960, y: 1290, w: 120, rise: 520, n: 9, seed: 7 }) + R.vig);
}

// ---------------------------------------------------------------- 8: THE HAIR      st: t, turn -1..1, swing (px amp), shine 0..1, pa { look, expr, head }
export function spoon(st = {}) {
  const o = { t: 0, turn: 0, amp: 18, shine: 0.3, pa: {}, ...st }, { t } = o, v = V.SPOON, R = CB.set("SPOON", { t }), p = PP.pa("faceBig", { t, view: "SPOON", ...o.pa, head: { x: 830, y: 690, ...(o.pa.head ?? {}) } });
  const S = PR.spoon({ x: 528, y: 1050 + 5 * Math.sin(t * 2.1), l: 640, rot: 3 + 2 * Math.sin(t * 1.3), turn: o.turn, wet: true }), b = PR.bowl({ ...v.bowl, y: 1500, tilt: 0.3, wet: true }), q = S.at.hair, g = S.at.grip;
  const H = PP.ada("handAlone", { t, x: g[0], y: g[1], k: 540, ang: -150, side: 1, hand: "button", from: [1200, 1560] });
  const hh = { x: q[0], y: q[1], l: 400, t, amp: o.amp }, h = TT.hair({ ...hh, w: 16, rimCol: TP.M.furD }).svg + TT.hair({ ...hh, x: q[0] - 5, w: 4.4, shine: o.shine }).svg;   // black and thick enough for a phone, a thin cold rim, light that runs along it
  return wrap(o.cam, R.back + R.glow + R.mid + p.all + b.svg + h + S.svg + H.hands + R.front + R.vig);
}

// ================================================================ THE MOTION, shot by shot (t = board seconds, x = the board's kit)
const push = (x, z, p, d) => PL.cam(1 + z * ease(x.u) * 0.6 + z * 0.4 * x.u, p, d ?? [0, 0]);
const MOVES = {
  // dead still; only the eyes roll from her to us
  1: (t, x) => bed({ t, cam: push(x, 0.05, [609, 640]), it: { look: keys(t, [[x.t0 + 0.4, [0, 0.9]], [x.t0 + 0.75, [0, 0]]]), jolt: 11 * x.knock }, dog: { bark: [x.t0 + 1.3] }, ada: { hug: keys(t, [[x.t0 + 0.5, 0.55], [x.t0 + 1.2, 0.85], [x.t1, 0.7]]), pat: 0.35 } }),
  2(t, x) {
    const s = t - x.t0, mv = x.word("L02", 1) - x.t0, near = ramp(s, mv + 0.28, mv + 0.5);
    return adaBed({ t, cam: push(x, 0.045, [560, 1000]), u: keys(s, [[0, 0.05], [0.3, 0.95], [0.46, 0.1], [0.74, 0.95], [mv - 0.04, 0.55]]), push: keys(s, [[mv - 0.02, 0], [mv + 0.14, 1, "out"], [mv + 0.32, 0.25]]), slide: 14 * bump(s, 0.3, 0.2, 0.3) - 16 * bump(s, mv + 0.12, 0.1, 0.16) + 70 * near, talk: x.talk("L02", t), bark: [0.25, 0.62, 1.12].map((v) => x.t0 + v), head: { roll: 10 + 2.5 * bump(s, mv + 0.1, 0.14, 0.4) } });
  },
  "3a"(t, x) {
    const st = x.cues.stops; return arm({ t, cam: PL.cam(1.16 + 0.07 * x.u, [640, 760]), slide: keys(t, [[x.t0 - 0.12, 0.02], [x.t0 + 0.36, 0.46], [st - 0.16, 0.9, "lin"], [st, 1, "out"]]), press: keys(t, [[st + 0.05, 0], [st + 0.14, 1, "out"], [x.t1, 0.75]]), shake: 0 });
  },
  "3b"(t, x) { const st = x.cues.stumpStop, u = keys(t, [[x.t0 - 0.02, 0], [x.t0 + 0.24, 0.62, "lin"], [st, 1, "out"]]); return stump({ t: t < st ? t : st, u, knock: x.knock, face: keys(t, [[x.t0 + 0.06, 0], [x.t0 + 0.26, 1, "out"]]), look: [0.1, 0.1], cam: PL.cam(lerp(1.06, 1.42, ramp(t, x.t0 + 0.1, st + 0.1)) + 0.04 * ramp(t, st, x.t1), [760, 860], [lerp(0, -90, ramp(t, x.t0 + 0.1, st + 0.1)), 40 * ramp(t, x.t0, st)]) }); },
  "4a"(t, x) {
    const s = t - x.cues.hush; return two({ t, cam: push(x, 0.06, [510, 980]), talk: 1.25 * x.talk("L03", t), bend: 40 * keys(s, [[x.t0 - x.cues.hush - 0.06, -3.2], [x.t0 - x.cues.hush + 0.42, 0, "out"], [0.95, 0], [1.2, 1, "in"]]), it: { roll: keys(s, [[0.95, 0], [1.2, -4, "in"]]) }, ada: { look: keys(s, [[0, [0, 0.1]], [0.45, [0, 0.1]], [0.62, [0.45, -0.25]], [0.7, [0.45, -0.25]], [0.95, [0.6, -0.95]]]), expr: { from: "frozen", to: "scaredUp", u: 0.6 * ramp(s, 0.6, 1.3) }, head: { pitch: keys(s, [[0.7, -4], [1.1, -9]]) }, shake: 1.5 * ramp(s, 0.9, 1.3), breath: 1.6 } });
  },
  "4b"(t, x) { const W = (i) => x.word("L03", i), a = W(2), my = W(4); return mouth({ t, cam: push(x, 0.06, [540, 1000]), gape: clamp(keys(t, [[a - 0.1, 0.02], [a + 0.12, 0.5, "out"], [x.t1, 0.42]]) * (0.62 + 0.42 * x.talk("L03", t))), look: keys(t, [[my - 0.02, [-0.3, 0.9]], [my + 0.12, [0, 0]]]), head: { roll: keys(t, [[my, -3], [my + 0.1, 0]]) } }); },
  "5a"(t, x) {
    const c = x.cues.caught, q = t - c, turn = keys(t, [[x.t0 + 0.72, 0], [x.t0 + 0.88, 1, "in"]]), sh = q > 0 ? 4 * Math.exp(-q * 7) * Math.sin(q * 95) : 0;
    return caught({ t, cam: PL.cam(1.03 + 0.05 * x.u, [600, 900], q > 0 ? [sh * 1.6, sh] : [0, 0]), u: keys(t, [[x.t0 - 0.1, 0.06], [c, 1, "in"]]), jolt: q > 0 ? keys(q, [[0, 0], [0.13, 1, "out"], [0.4, 0.7]]) : 0, reach: keys(t, [[c - 0.1, 0], [c - 0.005, 1, "out"]]), shake: sh, it: { x: 760, y: 470, yaw: lerp(-74, -30, turn), pitch: lerp(20, 16, turn), look: [lerp(-0.4, -0.55, turn), 0.7] } });
  },
  "5b"(t, x) {
    const s = t - x.t0, sw = x.cues.sway - 1.4, up = x.t0 + 1.02, fall = x.t1 - 0.26, tip = keys(t, [[x.t0 + 0.4, 0], [up, 2], [sw, 1], [sw + 0.55, -6.5, "in"], [sw + 0.65, -2, "out"], [sw + 0.8, -2.6], [sw + 1.35, 4.5], [x.t1, 5]]), drop = clamp((t - fall) / 0.22);
    return rise({ t, cam: PL.cam(1.1 + 0.02 * x.u, [540, 960], [0, lerp(-52, 84, ramp(t, x.t0, up + 0.3))]), rise: keys(t, [[x.t0 - 0.1, 0.03], [up, 1]]), tip, catchU: keys(t, [[sw + 0.52, 0], [sw + 0.63, 1, "out"], [sw + 1.0, 1], [sw + 1.3, 0]]), stump: 0.8 * Math.sin(t * 13), it: { roll: -tip * 0.4, look: keys(t, [[up, [-0.3, 0.8]], [up + 0.2, [-0.2, 0.7]]]) }, drop: t < fall ? null : drop, pa: { u: ramp(s, 0.15, 0.6), dx: -20 * ramp(s, 0.3, 0.6), dy: 22 * ramp(s, 0.3, 0.6), look: [0.3, -0.9] }, ada: { u: 1, dx: 16 * ramp(s, 0.5, 0.95) - 10 * ramp(s, 1.6, 1.9), dy: 14 * ramp(s, 0.3, 0.6), shake: 1.6, head: { yaw: lerp(186, 158, ramp(s, 0.5, 0.95)) } } });
  },
  "6a"(t, x) {
    const s = t - x.t0; return table({ t, cam: push(x, 0.05, [500, 1100]), shake: keys(s, [[0, 1], [0.7, 1], [0.95, 0.15], [1.25, 0.8], [1.6, 0]]), dustT: s > 0.22 ? s - 0.22 : -1, out: keys(s, [[0.5, 0], [1.2, 0.95, "out"], [x.t1 - x.t0, 1]]), tailAng: TT.lagged([[0.5, TT.FEEL.peek], [1.0, TT.FEEL.sniffL], [1.45, TT.FEEL.high], [1.95, TT.FEEL.sniffL]], s, 0.22), pa: { look: [-0.6, 0.8] }, ada: { look: keys(s, [[0.9, [0.1, 0.9]], [1.05, [0.7, -0.5]]]), blink: bump(s, 0.97, 0.06, 0.08), head: { pitch: keys(s, [[0.95, 14], [1.25, -6]]), yaw: keys(s, [[0.95, 20], [1.25, 40]]) } } });
  },
  "6b"(t, x) {
    const b = x.cues.blow, q = t - b, crumb = [622, 1112], root = [440, 1350], sh = q >= 0 ? 9 * Math.exp(-q * 9) * Math.cos(q * 70) : 0;
    const cut = q >= 0 ? TT.cutAt(q, { x: lerp(690, 520, ease(q / 0.3)), y: lerp(1300, 1490, in2(q / 0.3)), l: 860, w: 60 }) : null;
    return chop({ t, cam: PL.cam(1.26 + 0.05 * x.u, [600, 1130], [sh * 0.5 - 30, sh + 110]), tail: cut ?? TT.feelAt(t, { t0: x.t0 - 0.25, blow: b, root, l: 730, add: { w: 50, floor: crumb[1] } }), tail2: q >= 0 && q < 0.13 ? { mode: "feel", root: [root[0], root[1] + 230 * (q / 0.13) ** 1.5], l: 210, w: 50, ang: [-110, -100, -80, -60], t } : null, crumb: [crumb[0] + 6, crumb[1] + 34], boots: keys(t, [[b - 0.24, 0], [b - 0.05, 1, "out"]]), swing: keys(t, [[b - 0.14, 0], [b, 1, "in"]]), q });
  },
  "6c"(t, x) { const s = t - x.t0; return tailAlive({ t, cam: PL.cam(1.2 + 0.06 * x.u, [580, 1130], [0, 120]), hum: Math.max(0, 0.5 - 0.55 * s), tail: { curlAt: (v) => keys(s - 0.12 * v, [[-0.1, 0.55], [0.3, 1, "out"], [0.5, 0.5], [x.t1 - x.t0 - 0.1, 1.08]]), ang: 1.5 * Math.sin(s * 5) } }); },
  "6d"(t, x) {
    const s = t - x.t0, sp = keys(s, [[0, 0.62], [0.36, 0.62], [0.58, 1], [0.86, 1], [1.2, 0.05], [1.45, 0.05], [x.t1 - x.t0, 0.75]]), blow = keys(s, [[0, 1], [0.34, 1], [0.46, 0]]), happy = ramp(s, 0.56, 0.74), away = ramp(s, 1.42, 1.56), gulp = bump(s, 1.12, 0.1, 0.2);
    return eat({ t, cam: push(x, 0.05, [520, 1000]), spoon: sp, fill: s < 0.68 || s > 1.36 ? 1 : 0, ada: { blow, expr: { from: { from: "trust", to: { name: "trust", mo: 0.022, mr: 1, mw: 0.42, ly: 0.2 }, u: blow }, to: "happyEat", u: happy }, look: [0, 0.7], head: { roll: 3 * happy * Math.sin(s * 5.2), pitch: 2 * happy } }, pa: { look: [lerp(-0.7, 0.8, away), lerp(0.7, 0.35, away)], expr: { from: "empty", to: "ashamed", u: ramp(s, 0.7, 1.3) }, head: { pitch: 6 + 5 * gulp, yaw: lerp(-22, 12, ramp(s, 1.5, 1.85)) } } });
  },
  7(t, x) {
    const s = t - x.t0, give = x.word("L06", 1), low = ramp(s, 0.02, 0.24); void low;
    return over({ t, cam: push(x, 0.05, [600, 900]), sniff: Math.max(bump(s, 0.34, 0.16, 0.22), bump(s, 0.92, 0.16, 0.22)), lift: keys(t, [[give - 0.12, 0.12], [give + 0.32, 1.03], [give + 0.45, 1]]), talk: x.talk("L06", t), it: { look: keys(t, [[give + 0.42, [-0.45, 0.6]], [give + 0.58, [0.05, 1]]]), roll: keys(s, [[0, 52], [0.2, 52], [0.34, 56], [0.8, 54], [0.92, 58]]) }, ada: { look: [0.55, -0.9], shake: 1.3, breath: 0.5, blink: 0 } });
  },
  8(t, x) {
    const w = x.word("L07", 4), s = t - x.t0, to = ramp(t, w, w + 0.18); return spoon({ t, cam: push(x, 0.08, [430, 1170]), turn: keys(s, [[0, -0.25], [1.2, 0.3], [2.6, 0]]), amp: 26 * Math.exp(-s * 0.35) + 8, shine: ((s * 0.62) % 1.25), pa: { look: [lerp(-0.75, -1, to), lerp(0.85, 0.1, to)], expr: { from: "tired", to: "dread", u: ramp(t, w + 0.06, w + 0.55) }, head: { yaw: lerp(-14, -32, ramp(t, w + 0.1, w + 0.5)), pitch: lerp(9, 0, ramp(t, w + 0.1, w + 0.5)) }, blink: t > w ? 0 : undefined } });
  },
};
export const shotIds = Object.keys(MOVES);
export function draw(shot, t, x) { const f = MOVES[shot]; if (!f) throw new Error(`scene a: no shot "${shot}" (have ${shotIds.join(", ")})`); return f(t, x); }
