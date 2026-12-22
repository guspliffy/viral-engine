// Jiangshi: THE BODIES of Sparrow, Mom and the Walker, and the two pairs that touch (B1, 22 Dec 2026). Kneeling figures and the bust are typed off key-I7 / key-I1-v2; the other angles are drawn in the same proportions.
// ============================== USAGE ==============================
//   import { girlBody, momBody, walkerBody, pairMouth, pairArms } from "./js-bodies.mjs";     JS.resetIds() + JS.mood(..) first in every frame
//   const b = girlBody(pose, st) | momBody(pose, st) | walkerBody(pose, st)  -> { back, front, hands, handsUnder, at: { headAt: { x, y, k, yaw, pitch, roll }, neck, chest, near, far (hand points: wrist, palm, tip, thumb, finger, grip), feet, bell, miss } }
//   DRAW ORDER one person: head.back, b.back, b.front, head.front, b.handsUnder, the held thing, b.hands.     head = girlHead({ ...b.at.headAt, expr, look, talk, ... }) (your own yaw / pitch / roll may replace the pose's; the place stays)
//   st: { head: [x, y] = where the HEAD CENTRE stands at rest (from JP.VIEWS; lean, bow, walk move away from there)  |  x, y = base of the neck (busts) or the floor between the feet (whole figures),
//         k (px per hh), flip (true = faces screen left), lean deg (+ = forward), twist -1..1, sh 0..1 (shoulders up: she holds her breath), breath (0 off, 1), t, seed, sway -1..1 (cloth lag), light 1 | -1 (lamp right | left), rim: colour | null,
//         near, far = what each arm does (near = the arm closer to the camera): { pose (js-hands), grip: [x, y] | wrist: [x, y] (SCREEN), ang (screen deg; left out = natural), to2 + u (blend to another hand pose), bend, side, l,
//                     mix: 0..1 (the way from the pose's rest arm to grip / wrist: animate THIS to raise an arm), top: true (the whole arm goes into b.hands: over the head or over a held thing), hide: true, holds, touch }
//                     left out = the pose's rest arm. bend and side are the pose's own already; give bend only if the elbow points the wrong way, and then keep it for the whole shot. }
//   GIRL    bust (chest up, 3/4: 1, 3, 28, 31; sh 1 = frame 0) | hold { slide 0..1 } (23, 24: she sinks down and out) | standUp { bow 0..1 } (whole, 3/4 from the front, looks up: 4B, 5) | standBack34 { bow } (whole, 3/4 from behind) |
//           small { phase, push 0..1 } (6, 8, 9: cheap whole figure; push = both hands on a stool in front of her, at.near.grip) | stool { step 0..1 } (10: the last step up, near arm out; the feet stand on st.y) | side (chest up in profile: 12, 13, 15) |
//           lap (16-18: sits on a knee, seat = at.seat, both arms free) | backView { view: "34" | "back" | "shoulder" } (7B | 21 | 22) | walkBack { phase, feel 0..1 } (30: faces right, walks to the left; far hand feels behind her) |
//           drop { u 0..1 } (32: stands, sinks, rolls out left, ends crouched) | kneel { mouth: [x, y], u 0..1 } (34-37 = key-I7: u brings the near hand up onto that mouth) | kneelFront (34, 35: in Mom's arms)
//   MOM     bust (6) | lie { turn 0..1, quilt: true (own quilt over her; leave out when the room's lies there) } (9, 25, 26, 29: head left; far arm on the quilt) | turnOver { u } (17) | kneelHug { u 0..1 arms close } (34, 35: use pairArms) | kneel (36, 37 = key-I7: far... near arm round the girl; far: { pose: "thumb", grip } strokes the cheek)
//   WALKER  kneelReach { u 0..1 hand to the bell, ring 0..1 } (1, 4A) | slapArm { grip: [x, y], u 0..1 } (4A: only the arm, from the right; from: [x, y] = its root) | bust (6: far hand = lantern, near = finger up; at.bell = where the bell hangs) | leave { phase } (8: from behind; near hand = lantern)
//   WHOLE PAIRS with heads, contact right -> { svg, parts, at }:
//     pairMouth({ girl: [x, y, k] , mom: [x, y, k] (head centres; default JP.VIEWS.MOUTH), u 0..1 hand to the mouth, arm 0..1 Mom's arm round her, t, stroke 0..1 (36: Mom's far thumb on her cheek), girlHead: {head options}, momHead: {...}, girlSt, momSt, light, rim })     (36, 37)
//     pairMouth({ adultMouth: [x, y], girl: [x, y, k], u, ... })   the girl alone; draw Dad, then .svg (14)
//     pairArms({ girl, mom (default JP.VIEWS.ARMS), u 0..1 the arms close, t, rock deg, girlHead, momHead, ... })     (34, 35)
//   ease(u) smooth. walkRoot(phase, stride) hh a walker has moved after `phase` steps (st.head stays where phase 0 stood).
// Pure functions of (t, numbers).
import * as JS from "../../legend-js-look.mjs";
import * as JP from "../../legend-js-plan.mjs";
import { logLeg } from "../../limbs.mjs";
import { limb, natural, path, poly, sample, tubePts, ink, taperLine, stamp, f1, skinOf, SIZE, CLOTH } from "./js-hands.mjs";
import * as HD from "./js-heads.mjs";
const { M, E, clamp, lerp, hash, mix } = JS, D = Math.PI / 180, TAU = Math.PI * 2;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ss = (a, b, v) => ease((v - a) / (b - a)), l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ---------- the rig: typed points (U units = one hh) -> warps -> screen
function rig(U, org, st, warps = []) {
  const k = st.k, f = st.flip ? -1 : 1, s = k / U, W = (p) => { let q = [p[0], p[1]]; for (const g of warps) q = g(q); return q; };
  const T = (p) => { const q = W(p); return [st.x + (q[0] - org[0]) * s * f, st.y + (q[1] - org[1]) * s, ...(p[2] ? [1] : [])]; };
  const R = { k, f, s, U, st, w: Math.max(3.5, 0.026 * k), lt: (st.light ?? -1), T, P: (L) => L.map(T), rot: (p) => { const a = W(p), b = W([p[0], p[1] - U * 0.05]); return Math.atan2(b[0] - a[0], a[1] - b[1]) / D; } };
  R.line = (L, w = 0.6, o = {}) => taperLine(R.P(L), R.w * w, o); R.flat = (L, col, op = 1, pol) => `<path d="${(pol ? poly : path)(R.P(L))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
  R.mo = (kind, x, y, r, a = 0, flip = false) => { const q = R.T([x, y]); return put(kind, q[0], q[1], r * s, (a + R.rot([x, y])) * f, { flip: flip !== (f < 0) }); }; const put = stamp();
  return R;
}
const rotW = (px, py, h, deg) => { const a0 = deg * D; return a0 ? ([x, y]) => { const a = a0 * ss(0, 1, (py - y) / h + 0.15), dx = x - px, dy = y - py, c = Math.cos(a), s = Math.sin(a); return [px + dx * c - dy * s, py + dx * s + dy * c]; } : (p) => p; };
const spin = (px, py, deg) => { const c = Math.cos(deg * D), s = Math.sin(deg * D); return deg ? ([x, y]) => [px + (x - px) * c - (y - py) * s, py + (x - px) * s + (y - py) * c] : (p) => p; };
// breath, twist, and the shoulders that rise while she holds her breath (the neck stays)
const chestW = (cx, cy, r, st) => { const b = (st.breath ?? 1) * Math.sin(TAU * (st.t ?? 0) / 3.6 + (st.seed ?? 1) * 1.7), sh = (st.sh ?? 0) * 0.16 * r, tw = st.twist ?? 0; return ([x, y]) => { const v = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r)), o = ss(0.12, 0.6, Math.abs(x - cx) / r) * (1 - ss(0.2, 1.3, (y - cy) / r)); return [x + (x - cx) * v * b * 0.012 + tw * 0.08 * r * v, y - b * 0.018 * r * v - sh * o]; }; };
const swayW = (y0, h, st, amp = 1) => { const a = (st.sway ?? 0) * 0.09 * h + amp * 0.008 * h * Math.sin(TAU * (st.t ?? 0) / 4.3 + (st.seed ?? 1)); return ([x, y]) => [x + a * ss(0, 1, (y - y0) / h), y]; };
const placed = (U, org, hp, st) => { if (!st.head) return st; const s = st.k / U, f = st.flip ? -1 : 1; return { ...st, x: st.head[0] - (hp[0] - org[0]) * s * f, y: st.head[1] - (hp[1] - org[1]) * s }; };
// a painted form: shadow tone, the light tone pushed toward the lamp, what lies on it, a cold or warm rim, the ink
function form(R, L, fill, shade, inside = "", o = {}) {
  const d = (o.pol ? poly : path)(o.raw ? L : R.P(L)), id = JS.uid("b"), q = (o.sh ?? 0.05) * R.k, u = (x, y, at) => `<use href="#${id}"${x || y ? ` x="${f1(x)}" y="${f1(y)}"` : ""} ${at}/>`, w = o.w ?? R.w;
  let s = `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>` + u(0, 0, `fill="${shade ?? fill}"`) + `<g clip-path="url(#${id}c)">` + (shade ? u(q * R.lt, -q * 0.7, `fill="${fill}"`) : "") + inside;
  if (R.st.rim && o.rim) s += `<path d="${d}M-9000 -9000H9000V9000H-9000Z" fill-rule="evenodd" transform="translate(${f1(-0.03 * R.k * R.lt * (o.rimx ?? 1))} ${f1(0.035 * R.k)})" fill="${R.st.rim}" opacity="0.85"/>`;
  s += `</g>`; if (o.ink === 0) return s; const st = `fill="none" stroke="${E.ink}" stroke-linejoin="round" stroke-width="${f1(w)}"`, sw = w * 0.2;
  return s + u(0, 0, st) + u(sw, sw, st);
}
const cl = (R, who, L, inside = "", o = {}) => { const c = CLOTH(who); return form(R, L, c.f, c.s, inside, { rim: 1, ...o }); };
const seamC = (who) => mix(CLOTH(who).s, E.ink, 0.55);
const seams = (R, who, L, w = 0.55) => L.map((l) => R.line(l, w, { col: seamC(who), a: 0.2, b: 0.25 })).join("");
const trou = (R, L, inside = "", o = {}) => form(R, L, o.f ?? M.trou, o.s ?? M.trouD, inside, { sh: 0.035, ...o });
const birds = (R, L) => L.map(([x, y, r = 12, a = 0, fl = false]) => R.mo("bird", x, y, r * (R.U === 100 ? 1.15 : 1.2), a, fl)).join(""), dots = (R, L) => L.map(([x, y, r = 4, a = 0]) => R.mo("dots", x, y, r, a)).join("");
const flowers = (R, x0, x1, y0, y1, st = 21, r = 5) => { let s = "", j = 0; for (let y = y0; y <= y1; y += st, j++) for (let x = x0 + (j % 2 ? st / 2 : 0); x <= x1; x += st) s += R.mo("flower", x + 3 * (hash(x * 1.7 + y) - 0.5), y + 3 * (hash(y * 2.3 + x) - 0.5), r, 45); return s; };
// a cloth button: a knot and its loop, one small bar across the closing line
const button = (R, x, y, l = 20, a = 0, who = "girl") => { const c = Math.cos(a * D), s = Math.sin(a * D), P = (u, v) => [x + u * c - v * s, y + u * s + v * c]; return form(R, [P(-l * 0.32, -2.6), P(l * 0.6, -2.4), P(l * 0.7, 0), P(l * 0.6, 2.4), P(-l * 0.32, 2.6), P(-l * 0.46, 0)], CLOTH(who).s, null, "", { w: R.w * 0.7 }) + R.line([P(-l * 0.1, 0), P(l * 0.55, 0)], 0.35, { a: 0, b: 0 }); };
const skinNeck = (R, who, L, shadow) => { const c = skinOf(who); return form(R, L, c.f, null, `<path d="${path(R.P(shadow))}" fill="${c.s}"/>`); };
const patchOn = (R, P, col, st = M.hatS) => { let s = R.flat(P.map((p) => [...p, 1]), col) + `<path d="${path(R.P(P.map((p) => [...p, 1])))}" fill="none" stroke="${seamC("walker")}" stroke-width="${f1(R.w * 0.5)}"/>`; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; for (const v of [0.2, 0.5, 0.8]) { const m = l2(a, b, v), n = [-(b[1] - a[1]), b[0] - a[0]], l = (Math.hypot(...n) || 1) / 2.4; s += `<path d="${poly(R.P([[m[0] - n[0] / l, m[1] - n[1] / l], [m[0] + n[0] / l, m[1] + n[1] / l]]), false)}" stroke="${st}" stroke-width="${f1(R.w * 0.45)}" stroke-linecap="round"/>`; } }); return s; };

// ---------- arms: d = the pose's own arm (typed units), o = the scene's wish (screen px)
const NOARM = { arm: "", pre: "", under: "", over: "", at: null, miss: 0 };
function armOf(R, who, name, d, o = {}, chest = null) {
  const c = { ...d, ...o }; if (c.hide) return NOARM;
  const F = R.f, S = R.T(d.S), side = (c.side ?? 1) * F, bend = (o.bend ?? d.bend ?? 1) * F, own = !o.pose && !o.wrist && !o.grip; let ang = o.ang !== undefined ? o.ang : d.ang !== undefined && own ? (F > 0 ? d.ang : 180 - d.ang) + R.rot(d.S) * F : undefined;
  const rest = R.T(d.W); let turnTo = 1, g = o.grip, wr = o.wrist ?? (o.grip ? undefined : rest);
  if (o.mix !== undefined && (o.wrist || o.grip)) { const m = clamp(o.mix); if (g) { if (m < 1) g = l2(rest, g, m); } else wr = l2(rest, wr, m); if (ang !== undefined && m < 0.98) turnTo = ease(m * 1.02); }
  const base = { from: S, pose: c.pose ?? "rest", ...(g ? { grip: g } : { wrist: wr }), to2: c.to2, u: c.u, bend, side, k: R.k, who, l: c.l, light: R.lt };
  if (turnTo < 1) { const n = limb(base).dir - natural(base.pose, side, c.to2, c.u); ang = n + ((((ang - n + 540) % 360) + 360) % 360 - 180) * turnTo; }   // on the way the wrist turns from its natural angle to the asked one
  const r = limb({ ...base, ang, size: c.size, holds: c.holds, touch: c.touch, cover: c.cover, flexMax: c.flexMax, elbow: o.elbow ?? (d.El && (own || o.keepElbow) ? R.T(d.El) : undefined), by: c.by, pat: c.pat, part: c.part, root: c.root ?? true, body: chest ? R.T(chest) : null, fore: c.fore ?? (d.l ? Math.min(1, (d.l[0] + d.l[1]) / 2) : 1), edge: c.edge, owner: `${who}.${name}` });
  return { ...r, top: c.top };
}
// far and near arm flow out of the torso; order: ink under, torso, far, near, hands. behind = the far arm lies behind the torso
const pack = (R, who, { back = "", under = "", torso, over = "", far = NOARM, near = NOARM, behind = false, handsBehind = false, at }) => ({
  back: back + (behind ? far.pre + (far.top ? "" : far.arm) + (handsBehind ? far.under + far.over : "") : ""), front: (behind ? "" : far.pre) + near.pre + under + torso + (behind || far.top ? "" : far.arm) + (near.top ? "" : near.arm) + over,
  handsUnder: (handsBehind ? "" : far.under) + near.under, hands: (far.top ? far.arm : "") + (handsBehind ? "" : far.over) + (near.top ? near.arm : "") + near.over,
  at: { ...at, near: near.at, far: far.at, nearElbow: near.elbow, farElbow: far.elbow, miss: { near: near.miss, far: far.miss } }, parts: { near, far, torso, under } });
const headAt = (R, p, o = {}) => { const q = R.T(p), r = R.rot([p[0], p[1] + R.U * 0.3]); return { x: q[0], y: q[1], k: R.k, yaw: (o.yaw ?? 30) * R.f, pitch: o.pitch ?? 0, roll: ((o.roll ?? 0) + r) * R.f }; };

// ---------- the jackets, in units of 100 = hh, 0,0 = the base of the neck in front
const FLOOR = { girl: 448, mom: 512, walker: 484 }, HEM = { girl: 214, mom: 236, walker: 262 }, WR = { girl: 202, mom: 242, walker: 238 };   // floor, hem, the wrist of a hanging arm
// three quarters from the front, turned to the right
function front34(R, who, len) {
  const h = len ?? HEM[who], v = (y) => y * h / 214; let s = "";
  if (who === "girl") {
    s += skinNeck(R, who, [[-15, -42], [-16, -10], [-10, 8], [2, 14], [16, 6], [18, -12], [17, -42]], [[-16, -42], [-15, -14], [2, -4], [16, -12], [20, -42]]);
    s += cl(R, who, [[-18, -5], [-42, 3], [-60, 15], [-68, 36], [-64, 66], [-58, 110], [-60, v(165)], [-66, v(210), 1], [-30, v(217)], [4, v(219)], [38, v(216)], [64, v(207), 1], [60, v(160)], [56, 110], [62, 66], [67, 36], [59, 15], [40, 3], [20, -5], [2, 6]],
      R.flat([[-70, 30], [-46, 60], [-42, 120], [-46, v(190)], [-50, v(230)], [-90, v(230)]], M.jacD) + seams(R, who, [[[-48, 62], [-24, 54], [-2, 60]], [[8, 60], [30, 50], [54, 56]], [[-52, 112], [-26, 105], [-2, 112]], [[6, 113], [30, 106], [56, 108]], [[-54, v(160)], [-26, v(156)], [-2, v(163)]], [[7, v(163)], [32, v(158)], [60, v(158)]]]) +
      birds(R, [[21, 50, 12, 0, true], [-17, 97, 12, -4], [23, 97 + 47, 12, -4, true], [-18, v(190), 12, 4], ...(h > 260 ? [[24, v(190), 12, 0, true]] : [[25, v(192), 11, 4, true]])]) + dots(R, [[-32, 40], [-13, 52], [44, 72], [24, 98], [-42, 98, 4, 40], [-14, 146, 4, 70], [46, v(166)], [-42, v(172)], [6, v(200), 4, 90]]) +
      R.line([[2, 8], [3, 60], [2, 130], [5, v(222)]], 0.8, { a: 0, b: 0 }));
    s += form(R, [[-19, -17, 1], [-22, -2], [-14, 9], [1, 17, 1], [3, 8], [-8, 0], [-14, -10]], M.jac, M.jacD, "", { w: R.w * 0.8, sh: 0.02 }) + form(R, [[22, -17, 1], [25, -2], [17, 9], [2, 17, 1], [3, 8], [13, 0], [17, -10]], M.jac, M.jacD, "", { w: R.w * 0.8, sh: 0.02 });
    s += [28, 74, 121, v(168)].map((y) => button(R, 1, y, 18.5)).join("");
  } else if (who === "mom") {
    s += skinNeck(R, who, [[-14, -46], [-15, -18], [-12, 4], [2, 18], [15, 4], [17, -18], [18, -46]], [[-16, -46], [-13, -24], [4, -8], [16, -20], [20, -46]]);
    s += cl(R, who, [[-17, -7], [-42, 2], [-60, 14], [-67, 36], [-62, 62], [-54, 100], [-51, v(130)], [-58, v(180)], [-66, v(211), 1], [-30, v(217)], [6, v(218)], [40, v(215)], [62, v(206), 1], [54, v(160)], [49, v(125)], [54, 88], [61, 62], [66, 36], [59, 14], [40, 1], [20, -7], [2, 8]],
      flowers(R, -62, 66, 14, h, 23, 5.2) + R.flat([[-70, 30], [-44, 60], [-38, 110], [-42, v(170)], [-46, v(230)], [-90, v(230)]], M.bloD, 0.85) + R.line([[2, 12], [3, 70], [1, 140], [4, v(222)]], 0.8, { a: 0, b: 0 }) + seams(R, who, [[[-34, v(128)], [-18, v(138)], [-6, v(136)]], [[40, v(120)], [26, v(134)], [12, v(136)]]]));
    s += form(R, [[-17, -21, 1], [-21, -4], [-13, 10], [1, 21, 1], [3, 10], [-7, 0], [-13, -12]], M.blo, M.bloD, "", { w: R.w * 0.8, sh: 0.02 }) + form(R, [[20, -21, 1], [24, -4], [16, 10], [2, 21, 1], [3, 10], [12, 0], [16, -12]], M.blo, M.bloD, "", { w: R.w * 0.8, sh: 0.02 });
    s += [34, 78, 122, v(158)].map((y) => button(R, 1, y, 18, 0, who)).join("");
  } else {
    s += skinNeck(R, who, [[-13, -44], [-14, -16], [-16, 2], [0, 26], [14, 6], [17, -16], [18, -44]], [[-16, -44], [-13, -20], [4, -6], [16, -18], [20, -44]]) + form(R, [[-20, -8], [-12, 14], [2, 40, 1], [18, 12], [22, -8], [12, 14], [2, 24], [-10, 10]], M.bandS, null, "", { w: R.w * 0.7 });
    s += cl(R, who, [[-20, -8], [-42, 2], [-59, 14], [-66, 36], [-61, 62], [-54, 100], [-56, v(150)], [-68, v(212), 1], [-30, v(218)], [10, v(220)], [44, v(216)], [66, v(208), 1], [56, v(150)], [51, 100], [60, 62], [65, 36], [58, 14], [40, 2], [21, -8], [14, 18], [2, 42, 1], [-12, 18]],
      R.flat([[-70, 30], [-44, 60], [-38, 110], [-44, v(170)], [-50, v(230)], [-90, v(230)]], M.ochD, 0.9) + R.line([[2, 40], [12, 74], [16, 100]], 0.9, { a: 0, b: 0 }) + R.line([[17, 118], [18, 170], [24, v(222)]], 0.8, { a: 0, b: 0 }) + patchOn(R, [[-44, v(150)], [-16, v(146)], [-13, v(178)], [-42, v(182)]], M.ochPat) + patchOn(R, [[26, 44], [44, 42], [46, 66], [27, 68]], mix(M.och, M.ochPat, 0.6)) + seams(R, who, [[[-40, 92], [-28, 80], [-26, 60]], [[40, 92], [32, 84], [30, 74]], [[-34, 122], [-32, 140], [-36, v(170)]], [[36, 122], [38, 150], [44, v(190)]]], 0.5));
    s += form(R, [[-55, 101], [-20, 107], [20, 107], [51, 100], [52, 113], [20, 120], [-20, 120], [-56, 114]], M.bandS, M.whairS, seams(R, who, [[[-50, 108], [0, 114], [48, 107]]], 0.4), { sh: 0.02, w: R.w * 0.8 });   // a rope of old cloth for a belt
  }
  return s;
}
// from behind; q -1..1 turns the middle line (0 = straight, > 0 = she faces a little right)
function back34(R, who, len, q = 0) {
  const h = len ?? HEM[who], v = (y) => y * h / 214, m = 16 * q; let s = "";
  s += skinNeck(R, who, [[-15 + m, -46], [-16 + m, -14], [0 + m, -4], [17 + m, -14], [16 + m, -46]], [[-17 + m, -46], [-15 + m, -20], [0 + m, -12], [16 + m, -20], [18 + m, -46]]);
  const L = [[-18, -6], [-42, 3], [-60, 15], [-68, 36], [-63, 66], [-56, 110], [-59, v(165)], [-66, v(209), 1], [-32, v(216)], [0, v(218)], [34, v(216)], [66, v(209), 1], [59, v(165)], [56, 110], [62, 66], [67, 36], [60, 15], [42, 3], [18, -6], [0, -2]], shade = (c) => R.flat([[-70, 30], [-44, 62], [-40, 120], [-45, v(190)], [-50, v(230)], [-90, v(230)]], c, 0.9);
  if (who === "girl") s += cl(R, who, L, shade(M.jacD) + seams(R, who, [[[-54, 50], [-26, 56], [m, 50]], [[m, 50], [28, 56], [55, 50]], [[-54, 98], [-26, 104], [m, 98]], [[m, 98], [28, 104], [55, 98]], [[-54, 146], [-26, 152], [m, 146]], [[m, 146], [28, 152], [56, 146]], ...(h > 230 ? [[[-54, 194], [-26, 200], [m, 194]], [[m, 194], [28, 200], [56, 194]]] : [])]) + R.line([[m, 2], [m * 1.1 + 1, 80], [m, v(222)]], 0.7, { col: seamC(who), a: 0, b: 0 }) +
    birds(R, [[-20, 18, 10.5], [22, 18, 10.5, -4, true], [-28, 78, 13, 4], [28, 77, 13, -6], [-26, 126, 13, -10, true], [30, 125, 13, 2], [-27, 174, 13], [29, 173, 13, -8, true], ...(h > 260 ? [[-26, 222, 13], [30, 222, 13, 0, true]] : [])]) + dots(R, [[-46, 42], [-6, 36], [48, 62], [-8, 66], [8, 88], [-46, 90], [46, 108], [-8, 114], [8, 138], [-46, 136], [48, 158], [-8, 162], [8, 186], [-46, 184]]));
  else if (who === "mom") s += cl(R, who, L, flowers(R, -62, 66, 14, h, 23, 5.2) + shade(M.bloD) + R.line([[m, 2], [m, v(222)]], 0.6, { col: seamC(who), a: 0, b: 0 }));
  else s += cl(R, who, L, shade(M.ochD) + R.line([[m, 2], [m + 1, 90], [m, v(222)]], 0.6, { col: seamC(who), a: 0, b: 0 }) + patchOn(R, [[14, v(150)], [44, v(146)], [47, v(180)], [16, v(182)]], M.ochPat) + seams(R, who, [[[-34, 124], [-30, 150], [-36, v(200)]], [[8, 124], [6, 160], [8, v(200)]]], 0.5)) + form(R, [[-55, 101], [0, 108], [54, 101], [54, 114], [0, 121], [-56, 114]], M.bandS, M.whairS, "", { sh: 0.02, w: R.w * 0.8 });
  const c = CLOTH(who); return s + form(R, [[-20 + m, -15, 1], [-23 + m * 0.8, -3], [-14 + m * 0.6, 5], [m, 8], [15 + m * 0.9, 5], [23 + m, -3], [20 + m, -15, 1], [m, -7]], c.f, c.s, "", { w: R.w * 0.8, sh: 0.02 });
}
// profile, facing right
function side90(R, who, len) {
  const h = len ?? HEM[who], v = (y) => y * h / 214; let s = skinNeck(R, who, [[-14, -44], [-17, -12], [-14, 6], [6, 12], [17, 2], [13, -16], [15, -44]], [[-6, -44], [-2, -20], [12, -10], [18, -14], [18, -44]]);
  const L = [[-16, -8], [-34, 8], [-46, 42], [-47, 88], [-45, 130], [-50, v(180)], [-57, v(210), 1], [-10, v(218)], [30, v(217)], [54, v(209), 1], [48, v(165)], [42, 120], [40, 76], [35, 40], [24, 12], [14, 0], [0, 4]];
  if (who === "girl") s += cl(R, who, L, R.flat([[-60, 40], [-34, 70], [-32, 130], [-36, v(230)], [-80, v(230)]], M.jacD, 0.9) + seams(R, who, [[[-46, 60], [-10, 66], [38, 58]], [[-46, 112], [-6, 118], [42, 108]], [[-49, v(162)], [-4, v(168)], [48, v(160)]]]) + birds(R, [[-8, 90, 12], [24, 88, 10, -12], [-22, 142, 12], [22, 140, 12, -4], [-24, v(190), 12, 2], [20, v(190), 12], [16, 34, 10]]) + dots(R, [[6, 74], [34, 106], [-36, 100], [2, 126], [-2, 154], [36, 160], [0, v(200)]]) + R.line([[14, 4], [28, 50], [34, 110], [38, v(222)]], 0.7, { a: 0, b: 0 }));
  else s += cl(R, who, L, flowers(R, -56, 60, 14, h, 23, 5.2) + R.flat([[-60, 40], [-34, 70], [-32, 130], [-36, v(230)], [-80, v(230)]], CLOTH(who).s, 0.85));
  if (who === "girl") s += [40, 88, 136].map((y) => button(R, 27 + y / 22, y, 16)).join("");
  const c = CLOTH(who); return s + form(R, [[-17, -22, 1], [-21, -6], [-10, 6], [6, 14], [18, 12, 1], [17, -2], [6, -4], [-8, -12]], c.f, c.s, "", { w: R.w * 0.8, sh: 0.02 });
}

// ---------- legs (whole figures; floor and hip in the neck's units)
export const STRIDE = 0.62;
export const walkRoot = (phase, s = STRIDE) => { const p = Math.abs(phase), i = Math.floor(p); return Math.sign(phase) * (i + ease(p - i)) * s; };
function gait(phase, s = STRIDE, wide = 0.34) {   // a planted foot stays on its spot; x in hh from the body, lift 0..1
  const p = Math.abs(phase), sg = Math.sign(phase) || 1, i = Math.floor(p), u = p - i, root = walkRoot(phase, s), spot = (foot, n) => { let x = foot ? wide / 2 : -wide / 2; const lead = sg > 0 ? 0 : 1; for (let m = 0; m < n; m++) if ((m % 2 === 0 ? lead : 1 - lead) === foot) x = sg * (m + 1) * s + (foot ? wide / 2 : -wide / 2) + sg * s * 0.28; return x; };
  return [0, 1].map((foot) => { const lead = sg > 0 ? 0 : 1, sw = (i % 2 === 0 ? lead : 1 - lead) === foot && u > 0, a = spot(foot, i), b = sw ? lerp(a, spot(foot, i + 1), ease(clamp(u * 1.1))) : a; return { x: b - root, lift: sw ? Math.sin(Math.PI * clamp(u * 1.1)) : 0 }; });
}
function shoe(R, a, pitch = 0, turn = 1) {   // a = ankle, toes to the right; turn 0..1 = how much from the side
  const c = Math.cos(pitch * D), s = Math.sin(pitch * D), q = lerp(0.62, 1, turn), T = ([x, y, z]) => { const dx = x * q - 14, dy = y - 15; return [a[0] + 14 + dx * c - dy * s, a[1] + 15 + dx * s + dy * c, z]; };
  return form(R, [[-13, -8], [-16, 5], [-14, 15, 1], [44, 15, 1], [46, 8], [36, 1], [22, -5], [13, -8]].map(T), M.shoe, null, R.line([[-14, 12], [16, 12], [45, 12]].map(T), 0.55, { col: M.band, a: 0, b: 0 }) + R.line([[2, -4], [14, 0], [26, -2]].map(T), 0.45, { col: M.trou }));
}
function legOf(R, who, name, H, foot, o = {}) {   // hip H, foot { x, y (the sole) }: a soft trouser leg through hip, knee, ankle
  const A = [foot.x, foot.y - 15], L1 = o.l ?? (FLOOR[who] - 239) / 2 + 1.5, dx = A[0] - H[0], dy = A[1] - H[1], d = Math.min(Math.hypot(dx, dy), L1 * 2 * 0.999), a = Math.atan2(dy, dx) - Math.acos(clamp(d / (2 * L1), -1, 1)) * (o.knee ?? 1), K = [H[0] + Math.cos(a) * L1, H[1] + Math.sin(a) * L1], end = l2(K, A, 0.95);
  const C = sample([H, l2(H, K, 0.55), l2(l2(H, A, 0.5), K, 0.92), l2(K, end, 0.5), end], 4), W = o.w ?? [30, 29, 26, 24, 25], pts = tubePts(C, (v) => { const i = Math.min(3, Math.floor(v * 4)), q = v * 4 - i; return lerp(W[i], W[i + 1], q); }, { tip: false, root: true });
  logLeg({ owner: `${who}.${name}`, fig: who, hip: R.T(H).slice(0, 2), knee: R.T(K).slice(0, 2), ankle: R.T(A).slice(0, 2), heel: R.T([A[0] - 14, A[1] + 15]).slice(0, 2), toe: R.T([A[0] + 44, A[1] + 15]).slice(0, 2), k: 1, headH: R.k, fwd: [R.f, 0], fore: o.fore ?? 1, planted: !foot.lift && !o.free, pelvis: R.T([o.px ?? H[0], H[1]]).slice(0, 2) });
  return shoe(R, A, foot.pitch ?? 0, o.turn ?? 1) + trou(R, pts, R.line([l2(H, K, 0.5), l2(K, end, 0.1), l2(K, end, 0.85)].map((p) => [p[0] + 6, p[1]]), 0.5, { col: M.trouD }) + R.line([[K[0] + 18, K[1] - 8], [K[0] + 5, K[1] + 3], [K[0] - 8, K[1] + 4]], 0.5, { col: E.ink }));
}
const hem = (R, who, h, x0 = -60, x1 = 58) => { const c = CLOTH(who); return form(R, [[x0, h - 14], [x0 + 2, h + 10], [x0 / 2, h + 15], [0, h + 16], [x1 / 2, h + 14], [x1 - 2, h + 8], [x1, h - 14]], mix(c.s, E.ink, 0.35), null, ""); };   // the dark inside of the jacket under its edge

// ---------- a whole standing figure; o: view "front" | "back" | "side", hip [dx, dy] (moved from its rest), rot (whole torso about the hip), phase, feet: [far, near] typed
function whole(who, st, o) {
  const U = 100, fl = FLOOR[who], hp = o.hp ?? [4, -62]; st = placed(U, [0, fl], hp, st);
  const ph = o.phase ?? 0, sd = o.stride ?? STRIDE, root = walkRoot(ph, sd) * 100, bob = 3.5 * Math.abs(Math.sin(Math.PI * (ph % 1))), G = gait(ph, sd), hy = 218, [hx, hd] = o.hip ?? [0, 0];
  const mv = ([x, y]) => [x + root, y + bob * ss(300, 200, y)], up = ([x, y]) => [x + hx, y + hd], post = o.post ?? [], R0 = rig(U, [0, fl], st, [mv, ...post]), R = rig(U, [0, fl], st, [chestW(0, 60, 80, st), swayW(120, 100, st), rotW(0, hy - 10, 120, (st.lean ?? 0) + (o.bow ?? 0)), spin(0, hy, o.rot ?? 0), up, mv, ...post]);
  const FT = o.feet ?? [0, 1].map((i) => ({ x: G[i].x * 100 + (i ? 3 : -3), y: fl - G[i].lift * 13 + (i ? -4 : 0), pitch: G[i].lift * 8, lift: G[i].lift }));
  const Hp = (x) => { const q = spin(0, hy, (o.rot ?? 0) * 0.4)([x, hy + 6]); return [q[0] + hx, q[1] + hd]; }, turn = o.view === "side" ? 1 : 0.6, lo = { px: hx, turn, free: o.free };
  const legs = legOf(R0, who, "legFar", Hp(o.view === "side" ? 8 : 20), FT[1], lo) + legOf(R0, who, "legNear", Hp(o.view === "side" ? -6 : -18), FT[0], lo);
  const h = HEM[who], tor = hem(R, who, h, ...(o.view === "side" ? [-52, 48] : [-60, 58])) + (o.view === "back" ? back34(R, who, h, o.q ?? 0.5) : o.view === "side" ? side90(R, who, h) : front34(R, who, h));
  const A = o.view === "side" ? { far: { S: [12, 34], W: [22, 190], bend: 1 }, near: { S: [-8, 36], W: [2, 196], bend: 1 } } : { far: { S: [41, 34], W: [55, WR[who] - 2], bend: -1 }, near: { S: [-41, 34], W: [-53, WR[who]], bend: 1 } };
  if (o.view === "back") { A.far = { S: [41, 34], W: [55, WR[who]], bend: -1 }; }
  const far = armOf(R, who, "far", { pose: "rest", side: -1, ...A.far, ...(o.far ?? {}) }, st.far, [0, 80]), near = armOf(R, who, "near", { pose: "rest", side: -1, ...A.near, ...(o.near ?? {}) }, st.near, [0, 80]);
  return pack(R, who, { under: legs, torso: tor, far, near, behind: o.behind ?? (o.view !== "front"), handsBehind: o.handsBehind, over: o.over ? o.over(R) : "", at: { headAt: headAt(R, hp, o.head), neck: R.T([0, 0]), chest: R.T([0, 70]), hip: R.T([0, hy]), feet: FT.map((f) => R0.T([f.x, f.y])) } });
}
// chest up. view as above
function bustOf(who, st, o = {}) {
  const U = 100, hp = o.hp ?? (who === "girl" ? [-8, -53] : who === "mom" ? [4, -68] : [8, -64]); st = placed(U, [0, 0], hp, st); const off = o.off ?? [0, 0], R = rig(U, [0, 0], st, [chestW(0, 60, 80, st), rotW(0, 200, 210, st.lean ?? 0), ([x, y]) => [x + off[0], y + off[1]]]), len = o.len ?? 345;
  const tor = o.view === "back" ? back34(R, who, len, o.q ?? 0) : o.view === "side" ? side90(R, who, len) : front34(R, who, len), dA = o.view === "side" ? { far: { S: [14, 36], W: [30, 196], bend: 1 }, near: { S: [-6, 38], W: [6, 200], bend: 1 } } : { far: { S: [41, 34], W: [56, WR[who]], bend: -1 }, near: { S: [-41, 34], W: [-54, WR[who] + 3], bend: 1 } };
  const far = armOf(R, who, "far", { pose: "rest", side: -1, ...dA.far, ...(o.far ?? {}) }, st.far, [0, 90]), near = armOf(R, who, "near", { pose: "rest", side: -1, ...dA.near, ...(o.near ?? {}) }, st.near, [0, 90]);
  return pack(R, who, { torso: tor, far, near, behind: o.behind ?? (o.view === "side"), back: o.back ? o.back(R) : "", over: o.over ? o.over(R) : "", at: { headAt: headAt(R, hp, o.head), neck: R.T([0, 0]), chest: R.T([0, 70]), bell: R.T([-38, 128]), shoulderNear: R.T([-42, 6]), shoulderFar: R.T([40, 6]) } });
}
const hatBack = (R, x, y, r, a = 0) => { const T = ([u, v]) => { const c = Math.cos(a * D), s = Math.sin(a * D); return [x + (u * c - v * s) * r, y + (u * s + v * c) * r]; }, ring = (q) => Array.from({ length: 14 }, (_, i) => T([Math.cos(i / 14 * TAU) * q, Math.sin(i / 14 * TAU) * q * 0.94])); return form(R, ring(1), M.hatS, M.hatSD, [0.78, 0.54, 0.3].map((q) => `<path d="${path(R.P(ring(q)))}" fill="none" stroke="${M.hatSD}" stroke-width="${f1(R.w * 0.55)}"/>`).join("") + Array.from({ length: 12 }, (_, i) => R.line([T([Math.cos(i / 12 * TAU) * 0.12, Math.sin(i / 12 * TAU) * 0.12]), T([Math.cos(i / 12 * TAU) * 0.6, Math.sin(i / 12 * TAU) * 0.57]), T([Math.cos(i / 12 * TAU), Math.sin(i / 12 * TAU) * 0.94])], 0.4, { col: M.hatSD })).join(""), { sh: 0.06 }); };

// =====================================================================================================================================
const GIRL = {
  bust: (st) => bustOf("girl", st, { head: { yaw: 30, pitch: -6 } }),
  hold(st) { const u = ease(st.slide ?? 0); return bustOf("girl", { ...st, sh: Math.max(st.sh ?? 0, u) }, { off: [-14 * u, 300 * u], head: { yaw: 25, pitch: -10 * u }, far: { W: [40, 176] }, near: { W: [-44, 180] } }); },
  side: (st) => bustOf("girl", st, { view: "side", hp: [6, -61], head: { yaw: 82 } }),
  backView(st) { const v = st.view ?? "back"; return v === "34" ? bustOf("girl", st, { view: "back", q: 0.7, hp: [8, -56], head: { yaw: 145 } }) : bustOf("girl", st, { view: "back", q: 0, hp: [0, -56], head: { yaw: 180 }, ...(v === "shoulder" ? { far: { hide: true }, near: { W: [-60, 200] } } : {}) }); },
  standUp: (st) => whole("girl", st, { view: "front", bow: 6 * ease(st.bow ?? 0), phase: st.phase, head: { yaw: 55, pitch: lerp(-26, 34, ease(st.bow ?? 0)) } }),
  standBack34: (st) => whole("girl", st, { view: "back", q: 0.6, bow: 6 * ease(st.bow ?? 0), phase: st.phase, hp: [8, -61], head: { yaw: 135, pitch: lerp(-22, 30, ease(st.bow ?? 0)) } }),
  small(st) {
    const p = ease(st.push ?? 0); if (p <= 0) return whole("girl", st, { view: "front", phase: st.phase, head: { yaw: 45 } });
    return whole("girl", st, { view: "side", phase: st.phase, hp: [6, -61], hip: [-10 * p, 9 * p], rot: 26 * p, head: { yaw: 75, pitch: -8 }, far: { S: [16, 36], W: [122, 58], pose: "push", side: 1, bend: 1, pat: 0 }, near: { S: [-2, 38], W: [114, 68], pose: "push", side: 1, bend: 1, pat: 0 }, behind: true });
  },
  stool(st) {   // s 0..1: the back foot comes up from one step below; she rises
    const s = ease(st.step ?? 1), hd = 46 * (1 - s) + 2, y = FLOOR.girl;
    return whole("girl", st, { view: "side", hp: [6, -61], hip: [lerp(-18, 0, s), hd], rot: lerp(16, 2, s), head: { yaw: 78, pitch: -2 }, feet: [{ x: lerp(-52, -14, ease(s * 1.25)), y: y + lerp(74, 0, ease(s * 1.25)), lift: s > 0.02 && s < 0.8 ? 1 : 0, pitch: 18 * Math.sin(Math.PI * s) }, { x: 14, y: y - 3, pitch: 0 }],
      near: { W: [104, -6], pose: "point", side: 1, bend: 1, pat: 0 }, far: { W: [30, 182], bend: 1 } });
  },
  lap(st) {
    const U = 100, hp = [0, -61]; st = placed(U, [0, 200], hp, st); const R = rig(U, [0, 200], st, [chestW(0, 60, 80, st), rotW(0, 200, 150, st.lean ?? 0)]), R0 = rig(U, [0, 200], st), sw = 3 * Math.sin(TAU * (st.t ?? 0) / 2.7);
    // two thighs come toward us and to the right, the shins hang over his knee
    const shin = (x, y, a) => shoe(R0, [x + a + 4, y + 106], 8, 0.7) + trou(R0, [[x - 24, y], [x - 22, y + 50], [x - 20 + a, y + 98], [x + 2 + a, y + 104], [x + 25 + a, y + 97], [x + 26, y + 50], [x + 27, y]], R0.line([[x + 8, y + 26], [x + 10 + a / 2, y + 60], [x + 8 + a, y + 92]], 0.5, { col: M.trouD }));
    const thigh = (x0, x, y) => trou(R0, [[x0 - 34, 180], [x0 - 42, 206], [x0 - 26, 234], [x0 + 16, 246], [x - 22, y + 27], [x + 4, y + 31], [x + 28, y + 22], [x + 32, y - 2], [x + 18, y - 25], [x - 20, y - 34], [x0 + 32, 184]], R0.line([[x - 18, y + 12], [x, y + 18], [x + 18, y + 10]], 0.5, { col: E.ink }));
    const legs = shin(104, 236, sw) + thigh(24, 102, 222) + shin(68, 250, -sw * 0.7) + thigh(-16, 66, 236);
    const tor = front34(R, "girl", 214), far = armOf(R, "girl", "far", { S: [41, 34], W: [62, 176], pose: "rest", side: -1, bend: -1 }, st.far, [0, 90]), near = armOf(R, "girl", "near", { S: [-41, 34], W: [-22, 190], pose: "rest", side: -1, bend: 1 }, st.near, [0, 90]);
    return pack(R, "girl", { under: legs, torso: tor, far, near, at: { headAt: headAt(R, hp, { yaw: 35 }), neck: R.T([0, 0]), chest: R.T([0, 70]), seat: R0.T([10, 226]) } });
  },
  walkBack(st) {   // faces right, steps to the left
    const f = ease(st.feel ?? 1); return whole("girl", st, { view: "front", phase: -Math.abs(st.phase ?? 0), stride: 0.56, bow: 0, hip: [0, 8], hp: [2, -60], head: { yaw: 55, pitch: -10 }, near: { W: [lerp(-52, -176, f), lerp(196, 112, f)], pose: "feel", side: -1, bend: 1, pat: 180, ...(f > 0.5 ? { ang: undefined } : {}) }, far: { W: [44, 150], bend: -1, pose: "fist" } });
  },
  drop(st) {   // 0-0.35 she sinks through her knees, 0.35-0.9 rolls to the left over her shoulder, 0.9-1 comes to rest in a crouch
    const u = clamp(st.u ?? 0), d = ease(u / 0.36), r = ss(0.26, 0.9, u), tk = ease(Math.sin(Math.PI * r) * 1.8), y = FLOOR.girl, c = [26, y - 112], go = -270 * ss(0.2, 1, u), air = r > 0 && r < 1 ? 1 : 0;
    const hx = -48 * d, hd = 118 * d - 4 * tk, rot = 34 * d + 34 * tk, hp = [lerp(6, 18, d) + 8 * tk, lerp(-61, -52, d) + 14 * tk], turn = spin(c[0], c[1], r < 1 ? -360 * r : 0), up = (q) => { const z = spin(0, 218, rot)(q); return [z[0] + hx, z[1] + hd]; };
    // whatever is lowest while she turns (head, back, seat, feet) lies on the floor
    const low = Math.max(...[[up(hp), 56], [up([-20, 60]), 34], [up([-10, 200]), 40], [[10, y - 24 * tk - 8], 8]].map(([q, w]) => turn(q)[1] + w)), post = [turn, ([x, z]) => [x + go, z + (air ? (y - low) * ss(0, 0.12, r) * (1 - ss(0.9, 1, r)) : 0)]];
    return whole("girl", st, { view: "side", hp, hip: [hx, hd], rot, free: d > 0.05, post, head: { yaw: 80, pitch: 24 * d + 24 * tk, roll: 6 * d }, feet: [{ x: lerp(-14, -6, d) + 14 * tk, y: y - 24 * tk, pitch: 20 * tk, lift: air }, { x: lerp(14, 20, d) + 12 * tk, y: y - 3 - 26 * tk, pitch: 20 * tk, lift: air }],
      near: { W: l2(l2([2, 196], [70, 150], d), [66, 172], tk), bend: 1, pose: "rest", side: 1 }, far: { W: l2(l2([22, 190], [78, 146], d), [72, 168], tk), bend: 1, pose: "rest", side: 1 } });
  },
  // key-I7, typed in key px: on her knees, turned to the right, the near arm goes up to a mouth
  kneel(st) {
    const U = 168, org = [190, 1184], hp = [198, 708], u = ease(st.u ?? (st.mouth ? 1 : 0)); st = placed(U, org, hp, st);
    const R = rig(U, org, st, [chestW(190, 870, 130, st), rotW(170, 1060, 260, st.lean ?? 0)]), R0 = rig(U, org, st);
    let legs = form(R0, [[14, 1178, 1], [11, 1160], [27, 1120], [54, 1092], [78, 1092], [76, 1178, 1]], M.shoe, null, R0.line([[18, 1170], [40, 1171], [62, 1171]], 0.5, { col: M.trou })) + form(R0, [[62, 1100], [92, 1100], [84, 1181, 1], [51, 1178, 1], [52, 1140]], mix(M.trou, M.jac, 0.4), M.trouD);
    legs += trou(R0, [[88, 1110], [130, 1090], [200, 1068], [262, 1062], [294, 1090], [301, 1138], [290, 1180], [240, 1187], [130, 1187], [88, 1182], [80, 1148]], R0.line([[118, 1106], [180, 1108], [228, 1122]], 0.7, { a: 0, b: 0.6 }) + R0.line([[196, 1176], [246, 1172], [280, 1150]], 0.4, { col: M.trouD }));
    legs += form(R0, [[68, 1058], [72, 1090], [104, 1107], [150, 1100], [220, 1086], [299, 1081, 1], [292, 1046], [180, 1036]], M.jacD, mix(M.jacD, E.ink, 0.35));
    let s = skinNeck(R, "girl", [[182, 726], [180, 758], [196, 772], [224, 772], [232, 750], [234, 726]], [[176, 726], [186, 756], [214, 764], [240, 752], [240, 726]]);
    s += cl(R, "girl", [[166, 762, 1], [142, 794], [120, 842], [102, 900], [84, 952], [65, 1010], [52, 1063, 1], [95, 1068], [136, 1066, 1], [180, 1050], [225, 1046], [266, 1054], [299, 1079, 1], [292, 1036], [280, 990], [268, 930], [264, 880], [272, 830], [266, 792], [246, 772], [205, 768]],
      R.flat([[100, 860], [120, 900], [104, 1000], [92, 1080], [40, 1080], [70, 960]], M.jacD, 0.9) + R.flat([[176, 1040], [230, 990], [262, 930], [320, 960], [320, 1090], [240, 1050]], M.jacD, 0.8) + seams(R, "girl", [[[116, 866], [140, 880], [172, 880]], [[84, 968], [112, 976], [146, 974]], [[156, 956], [200, 962], [254, 950]]]) + R.line([[158, 940], [146, 1000], [136, 1066]], 1, { a: 0.2, b: 0 }) +
      birds(R, [[146, 838, 20, -10], [112, 984, 19, -8], [178, 1018, 20, -10], [84, 1030, 14, -14], [150, 912, 17, 6]]) + dots(R, [[184, 800, 7], [118, 940, 7], [142, 958, 7], [170, 976, 7], [204, 998, 7], [116, 1018, 7], [126, 1048, 7], [240, 1006, 7], [232, 1030, 7], [174, 868, 7]]));
    s += form(R, [[172, 756, 1], [160, 772], [182, 780], [210, 782], [238, 780], [246, 770, 1], [230, 764], [198, 764]], M.jac, M.jacD, "", { w: R.w * 0.8, sh: 0.02 });
    const near = armOf(R, "girl", "near", { S: [202, 824], W: [262, 960], l: [0.76, 0.7], bend: 1, pose: "rest", side: 1, pat: 10, fore: 0.8 }, st.mouth ? { pose: "rest", to2: "flat", u: ease(u * 1.4), side: -1, touch: { id: st.adult ?? "mom" }, grip: st.mouth, mix: u, ang: st.mouthAng ?? (st.flip ? -118 : -62), ...st.near } : st.near, [180, 900]);
    const far = armOf(R, "girl", "far", { S: [246, 830], W: [296, 960], l: [0.76, 0.7], bend: -1, pose: "rest", side: 1, hide: !st.far, fore: 0.8 }, st.far, [180, 900]);
    return pack(R, "girl", { under: legs, torso: s, far, near, behind: true, at: { headAt: headAt(R, hp, { yaw: 48, pitch: -14 }), neck: R.T([206, 768]), chest: R.T([220, 880]), knee: R0.T([290, 1120]) } });
  },
  // on her knees, 3/4 from the front (34, 35), Mom's arms go round her
  kneelFront(st) {
    const U = 100, org = [0, 292], hp = [-2, -60]; st = placed(U, org, hp, st); const R = rig(U, org, st, [chestW(0, 60, 80, st), rotW(0, 220, 200, st.lean ?? 0)]), R0 = rig(U, org, st);
    const legs = form(R0, [[-72, 292, 1], [-98, 290], [-106, 270], [-84, 250], [-52, 246], [-50, 292, 1]], M.shoe, null) + trou(R0, [[16, 212], [54, 210], [82, 226], [94, 258], [88, 290], [40, 293], [10, 290]], R0.line([[84, 250], [66, 236], [44, 232]], 0.6)) + trou(R0, [[-62, 212], [-74, 246], [-70, 284], [-40, 294], [8, 295], [38, 288], [44, 256], [28, 226], [0, 210]], R0.line([[-50, 240], [-14, 232], [18, 246]], 0.7) + R0.line([[-30, 284], [4, 284], [28, 272]], 0.4, { col: M.trouD }));
    const far = armOf(R, "girl", "far", { S: [41, 34], W: [24, 158], pose: "rest", side: -1, bend: -1 }, st.far, [0, 90]), near = armOf(R, "girl", "near", { S: [-41, 34], W: [-10, 168], pose: "rest", side: -1, bend: 1 }, st.near, [0, 90]);
    return pack(R, "girl", { under: legs + hem(R, "girl", 214), torso: front34(R, "girl", 214), far, near, at: { headAt: headAt(R, hp, { yaw: 30 }), neck: R.T([0, 0]), chest: R.T([0, 80]) } });
  },
};
// ---------- MOM
const momSkirt = (R0) => form(R0, [[574, 1068], [612, 1070], [624, 1108], [608, 1178, 1], [570, 1177, 1], [592, 1120]], mix(M.skirt, M.bloD, 0.45), M.skirtD) + form(R0, [[620, 1088], [642, 1104], [664, 1140], [669, 1166], [656, 1178, 1], [604, 1179, 1], [622, 1120]], M.shoe, null) + trou(R0, [[318, 1066], [400, 1036], [480, 1036], [562, 1060], [588, 1088], [594, 1130], [580, 1177], [500, 1187], [400, 1191], [330, 1187], [305, 1162], [301, 1110]], R0.line([[376, 1108], [400, 1080], [446, 1056]], 0.7) + R0.line([[428, 1136], [490, 1122], [540, 1080]], 0.6) + R0.line([[330, 1170], [420, 1176], [520, 1166]], 0.4, { col: M.skirtD }), { f: M.skirt, s: M.skirtD });
const MOM = {
  bust: (st) => bustOf("mom", st, { head: { yaw: 35 }, }),
  kneel(st) {   // key-I7, typed in key px: she is on the right, turned to the left (flip = turned to the right)
    const U = 207, org = [470, 1186], hp = [349, 601], s1 = { ...st, flip: !!st.flip }; st = placed(U, org, hp, s1);
    const R = rig(U, org, st, [chestW(450, 830, 170, st), rotW(470, 1040, 330, -(st.lean ?? 0))]), R0 = rig(U, org, st), u = ease(st.u ?? 1);
    let s = skinNeck(R, "mom", [[372, 630], [376, 676], [382, 706], [408, 690], [432, 664], [436, 626]], [[368, 630], [384, 668], [404, 672], [432, 640], [444, 610]]);
    const under = momSkirt(R0) + form(R, [[322, 1040], [420, 1006], [540, 1020], [596, 1030], [590, 1068], [540, 1064], [440, 1044], [360, 1050], [318, 1072]], M.bloD, mix(M.bloD, E.ink, 0.35)) + cl(R, "mom", [[540, 880], [574, 918], [600, 985], [614, 1030, 1], [574, 1033, 1], [556, 990]], flowers(R, 540, 610, 900, 1030, 46, 10));
    const TORSO = [[436, 644, 1], [472, 686], [508, 738], [538, 800], [558, 868], [570, 930], [562, 1000], [541, 1033, 1], [480, 1018], [420, 1016], [360, 1030], [316, 1050, 1], [320, 1000], [336, 940], [344, 880], [346, 820], [356, 750], [372, 706], [400, 676]];
    s += cl(R, "mom", TORSO,
      flowers(R, 330, 580, 700, 1030, 47, 10) + R.flat([[520, 740], [545, 860], [530, 960], [560, 1050], [620, 1050], [600, 800]], M.bloD, 0.8) + R.flat([[330, 1060], [372, 980], [440, 940], [400, 900], [330, 880], [300, 1000]], M.bloD, 0.85) + R.flat([[340, 820], [352, 740], [376, 700], [388, 700], [372, 760], [366, 840], [352, 900]], M.bloD) + R.line([[392, 700], [374, 760], [366, 850]], 0.7, { a: 0 }) + R.line([[546, 896], [500, 908], [456, 934]], 0.8, { a: 0, b: 0.6 }));
    s += form(R, [[430, 638, 1], [446, 650], [420, 684], [390, 706], [374, 728, 1], [364, 712], [376, 696], [406, 672]], M.blo, M.bloD, "", { w: R.w * 0.8, sh: 0.02 }) + button(R, 376, 737, 40, 0, "mom") + button(R, 362, 802, 38, 0, "mom");
    const near = armOf(R, "mom", "near", { S: [452, 752], El: [466, 880], W: [186, 930], ang: 180, bend: -1, pose: "flat", side: -1, fore: 0.8 }, st.near, [450, 900]), far = armOf(R, "mom", "far", { S: [408, 768], W: [330, 930], bend: -1, l: [0.95, 0.9], pose: "rest", side: 1, hide: !st.far, root: false }, st.far, [450, 900]);
    if (far.arm) { const id = JS.uid("x"); far.arm = `<clipPath id="${id}"><path clip-rule="evenodd" d="M-9000 -9000H9000V9000H-9000Z${path(R.P(TORSO))}"/></clipPath><g clip-path="url(#${id})">${far.arm}</g>`; }
    return pack(R, "mom", { under, torso: s, far, near, at: { headAt: { ...headAt(R, hp, { yaw: -42, pitch: 8 }) }, neck: R.T([400, 690]), chest: R.T([420, 820]) } });
  },
  // bent over somebody in front of her; units 100 = hh, 0,0 = her head centre; turned to the left (34, 35)
  kneelHug(st) {
    const U = 100, hp = [0, 0]; st = placed(U, [0, 0], hp, st); const R = rig(U, [0, 0], st, [chestW(40, 150, 90, st), rotW(40, 320, 260, st.lean ?? 0)]), R0 = rig(U, [0, 0], st), u = ease(st.u ?? 1);
    const fy = st.floor ? (st.floor - st.y) / R.s : 366, sk = trou(R0, [[-60, fy - 90], [30, fy - 118], [100, fy - 104], [128, fy - 70], [134, fy - 30], [122, fy - 3], [40, fy + 1], [-50, fy], [-66, fy - 40]], R0.line([[30, fy - 40], [80, fy - 52], [116, fy - 84]], 0.6), { f: M.skirt, s: M.skirtD }), sh = form(R0, [[116, fy - 60], [144, fy - 46], [164, fy - 18], [160, fy - 1, 1], [108, fy, 1]], M.shoe, null);
    let s = cl(R, "mom", [[10, 24], [38, 26], [72, 46], [102, 86], [120, 140], [128, 200], [134, 250], [146, fy - 88, 1], [90, fy - 78], [20, fy - 76], [-64, fy - 84, 1], [-58, 200], [-50, 120], [-30, 60]], flowers(R, -40, 140, 50, 300, 23, 5.2) + R.flat([[96, 70], [104, 150], [110, 220], [116, 300], [170, 300], [150, 120]], M.bloD, 0.85) + R.line([[118, 196], [96, 206], [78, 222]], 0.7, { a: 0, b: 0.6 }));
    s += form(R, [[-14, 34], [6, 22], [34, 20], [48, 30], [42, 42], [16, 46], [-8, 50]], M.blo, M.bloD, "", { w: R.w * 0.8, sh: 0.02 });
    const near = armOf(R, "mom", "near", { S: [56, 90], El: l2([92, 178], [54, 200], u), W: l2([24, 252], [-64, 192], u), pose: "flat", side: -1, bend: -1, fore: 0.8 }, st.near, [60, 180]);
    const fd = { S: [-66, 92], El: l2([-150, 180], [-152, 200], u), W: l2([-176, 266], [-50, 152], u), pose: "flat", side: 1, bend: 1, root: false, fore: 0.8, edge: true }, farB = armOf(R, "mom", "far", fd, st.far, null), far = armOf(R, "mom", "far", { ...fd, part: "fore" }, st.far, null);   // the whole arm goes behind the girl, from the elbow on it lies in front of her
    const e = far.elbow, fs = R.T(fd.S), fw = far.at?.wrist ?? fs, un = (p) => { const v = [p[0] - e[0], p[1] - e[1]], l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l]; }, ua = un(fs), ub = un(fw), q = [e[0] + (ua[0] + ub[0]) * 0.13 * R.k, e[1] + (ua[1] + ub[1]) * 0.13 * R.k], bend = far.at ? `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(0.17 * R.k * ss(0.35, 0.8, u))}" fill="${M.blo}"/>` : "";   // the cloth in the bend of the elbow
    return { back: sh + sk + near.pre + s + farB.arm, front: "", handsUnder: "", hands: bend + far.arm + far.under + far.over + near.arm + near.under + near.over, at: { headAt: headAt(R, hp, { yaw: -30, pitch: 70 }), neck: R.T([24, 34]), chest: R.T([10, 120]), near: near.at, far: far.at, miss: { near: near.miss, far: far.miss } } };
  },
  // she lies, head left, on her back a little turned to us; 0,0 = her head centre; the bed's edge below
  lie(st) {
    const U = 100, hp = [0, 0], tr = ease(st.turn ?? 0); st = placed(U, [0, 0], hp, st); const b = (st.breath ?? 1) * Math.sin(TAU * (st.t ?? 0) / 3.2 + (st.seed ?? 1)), R = rig(U, [0, 0], st, [([x, y]) => [x, y - (3.2 * b + 10 * tr * Math.sin(Math.PI * tr)) * ss(60, 150, x) * ss(80, 0, y)]]);
    const up = lerp(0, 1, tr), top = [[34, -8], [54, -30 - 8 * up], [84, -52 - 16 * up], [124, -62 - 12 * up], [176, -58], [240, -52], [320, -50]];
    let s = skinNeck(R, "mom", [[20, 4], [44, -10], [66, -10], [72, 30], [50, 44], [22, 40]], [[20, 30], [48, 26], [76, 20], [70, 50], [20, 50]]);
    s += cl(R, "mom", [[52, -20], ...top.slice(2), [320, 70, 1], [140, 74], [84, 66], [58, 50], [50, 20]], flowers(R, 60, 320, -50, 70, 23, 5.2) + R.flat([[50, 40], [120, 46], [330, 50], [330, 90], [50, 90]], M.bloD, 0.85) + seams(R, "mom", [[[96, -44], [90, -10], [96, 30]]]));
    s += form(R, [[44, -20, 1], [60, -26], [68, 0], [64, 34], [48, 50, 1], [52, 16]], M.blo, M.bloD, "", { w: R.w * 0.8, sh: 0.02 });
    if (st.quilt) { const Q = [[132, -72], [180, -80], [260, -74], [360, -66], [470, -60], [560, -40], [600, 20], [600, 130, 1], [120, 130, 1], [112, 60], [118, -10]], cs = [M.quiltA, M.quilt, M.quiltB, M.quiltC, M.quilt, M.quiltB, M.quiltA]; let q = ""; for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) q += R.flat([[112 + i * 56, -92 + j * 56, 1], [168 + i * 56, -92 + j * 56, 1], [168 + i * 56, -36 + j * 56, 1], [112 + i * 56, -36 + j * 56, 1]], cs[(i * 3 + j * 2) % 7]) + R.line([[118 + i * 56, -86 + j * 56], [140 + i * 56, -84 + j * 56], [162 + i * 56, -86 + j * 56]], 0.35, { col: M.pillow }); s += form(R, Q, M.quilt, null, q + R.flat([[110, 70], [300, 60], [600, 50], [600, 140], [110, 140]], M.quiltD, 0.45) + R.line([[150, -60], [164, -10], [156, 50]], 0.6, { col: M.quiltD }) + R.line([[250, -60], [262, 0], [250, 60]], 0.6, { col: M.quiltD })) + form(R, [[126, -76], [142, -78], [136, -20], [130, 50], [134, 128], [116, 130], [110, 60], [116, -10]], M.pillow, M.quiltD, "", { sh: 0.03 }); }
    const near = armOf(R, "mom", "near", { S: [92, -6], W: l2([232, 6], [214, -40], tr), l: [0.98, 0.86], pose: "rest", side: -1, ang: 14, bend: 1, pat: 0, fore: 0.9 }, st.near, [180, 60]);
    return { ...pack(R, "mom", { torso: s, far: NOARM, near, at: { headAt: headAt(R, hp, { yaw: lerp(28, -36, tr), roll: -78, pitch: 0 }), neck: R.T([50, 16]), chest: R.T([120, 0]) } }) };
  },
  turnOver: (st) => MOM.lie({ ...st, turn: st.u ?? 0 }),
};
// ---------- THE WALKER
const WALKER = {
  bust: (st) => bustOf("walker", st, { hp: [10, -64], head: { yaw: 35 }, back: (R) => hatBack(R, -44, 24, 54, -14), over: (R) => R.line([[-30, -4], [-14, 30], [-24, 66]], 0.9, { col: M.hatSD, a: 0, b: 0.3 }), near: { W: [-14, 120], pose: "rest" }, far: { S: [41, 34], W: [94, 178], bend: -1, pose: "grip", side: -1, ang: 90 } }),
  leave(st) { return whole("walker", st, { view: "back", q: 0.2, phase: st.phase, stride: 0.7, hp: [4, -62], head: { yaw: 172, pitch: 12 }, over: (R) => hatBack(R, 3, 46, 50, 8), near: { W: [-80, 230], pose: "grip", side: 1, ang: 90, bend: 1 } }); },
  // key-I1-v2: on his knees in the door, one hand on the floor, the other goes to the bell. 0,0 = head centre; faces right, use flip: true for the door
  kneelReach(st) {
    const U = 100, fl = 176, hp = [0, 0], u = ease(st.u ?? 0), ring = Math.sin(TAU * 3 * (st.ring ?? 0)) * (st.ring > 0 && st.ring < 1 ? 1 : 0); st = placed(U, [0, fl], hp, st); const mv = ([x, y]) => [x + 14 * u * ss(-140, 0, x), y + 6 * u * ss(-140, 0, x)], R = rig(U, [0, fl], st, [chestW(-60, 80, 80, st), mv]), R0 = rig(U, [0, fl], st);
    const legs = form(R0, [[-150, fl, 1], [-196, fl - 1], [-202, fl - 20], [-176, fl - 34], [-146, fl - 30]], M.shoe, null) + trou(R0, [[-150, 108], [-168, 142], [-164, fl], [-90, fl + 1], [-34, fl], [-22, fl - 18], [-34, 138], [-70, 112]], R0.line([[-132, 146], [-90, 152], [-52, 146]], 0.6));
    let s = skinNeck(R, "walker", [[-18, 20], [-40, 34], [-30, 62], [-8, 60], [4, 42]], [[-10, 34], [-24, 48], [-10, 62], [8, 50], [6, 34]]);
    s += cl(R, "walker", [[-26, 26], [-58, 20], [-98, 34], [-134, 66], [-156, 108], [-168, 150, 1], [-110, 158], [-52, 156, 1], [-28, 126], [-8, 98], [-4, 62]], R.flat([[-160, 130], [-100, 128], [-50, 112], [-10, 70], [10, 100], [-50, 170], [-180, 170]], M.ochD, 0.9) + patchOn(R, [[-128, 88], [-102, 78], [-92, 102], [-118, 114]], M.ochPat) + R.line([[-66, 152], [-52, 128], [-34, 116]], 0.6, { a: 0 }));
    const far = armOf(R, "walker", "far", { S: [-24, 72], W: [18, fl - 12], l: [0.62, 0.56], pose: "push", side: 1, ang: 12, bend: 1, fore: 0.6 }, st.far, [-70, 90]), near = armOf(R, "walker", "near", { S: [-46, 70], W: l2([62, 112], [104, fl - 44], u).map((v, i) => v + ring * (i ? -10 : 6)), l: [0.95, 0.85], pose: "feel", to2: "grip", u: ss(0.75, 1, u), side: -1, bend: 1, fore: 0.9 }, st.near, [-70, 100]);
    return pack(R, "walker", { back: "", under: legs, torso: s, over: hatBack(R, -92, 40, 46, -30), far, near, behind: true, at: { headAt: headAt(R, hp, { yaw: 60, pitch: 6 }), neck: R.T([-20, 44]), chest: R.T([-50, 90]) } });
  },
  slapArm(st) {   // only the arm; from the right edge onto the paper
    const u = ease(st.u ?? 1), k = st.k, G = st.grip ?? [540, 700], from = st.from ?? [G[0] + 2.15 * k, G[1] + 1.05 * k], out = [2.1 * k * (1 - u), (0.7 * k - 0.5 * k * Math.sin(Math.PI * u)) * (1 - u)];
    const r = limb({ from: [from[0] + out[0], from[1] + out[1]], pose: "push", grip: [G[0] + out[0], G[1] + out[1]], ang: 180 + lerp(30, 12, u), side: 1, bend: 1, k, who: "walker", light: st.light ?? -1, owner: "walker.slap", edge: true });
    return { back: "", front: r.arm, handsUnder: r.under, hands: r.over, at: { near: r.at, far: null, headAt: null, miss: { near: r.miss } } };
  },
};
const need = (O, n, w) => { if (!O[n]) throw new Error(`js-bodies: ${w} has no pose "${n}" (have ${Object.keys(O).join(", ")})`); return O[n]; };
export const girlBody = (pose, st) => need(GIRL, pose, "girl")(st), momBody = (pose, st) => need(MOM, pose, "mom")(st), walkerBody = (pose, st) => need(WALKER, pose, "walker")(st);
export const POSES = { girl: Object.keys(GIRL), mom: Object.keys(MOM), walker: Object.keys(WALKER) };

// =====================================================================================================================================
// PAIRS
// =====================================================================================================================================
export function pairMouth(o = {}) {
  const V = JP.VIEWS.MOUTH.people, g = o.girl ?? V.girl, m = o.mom ?? V.adult, t = o.t ?? 0, com = { t, light: o.light, rim: o.rim }; let mh = null, mb = null, mouth = o.adultMouth;
  if (!mouth) {
    const near = o.arm !== undefined && o.arm < 1 ? { near: { pose: "flat", wrist: [m[0] - 163 * m[2] / 207, m[1] + 329 * m[2] / 207], mix: 1, ...(o.momSt?.near ?? {}) } } : {};
    mb = momBody("kneel", { ...com, seed: 3, head: [m[0], m[1]], k: m[2], ...near, ...o.momSt });
    mh = HD.momHead({ ...mb.at.headAt, expr: "soft", look: [-0.7, 0.4], t, seed: 3, light: o.light, rim: o.rim, ...o.momHead }); mouth = mh.at.mouth;
  }
  const gb = girlBody("kneel", { ...com, seed: 1, head: [g[0], g[1]], k: g[2], mouth, adult: o.adultMouth ? "dad" : "mom", u: o.u ?? 1, ...o.girlSt }), gh = HD.girlHead({ ...gb.at.headAt, expr: "begging", look: [0.7, -0.6], t, seed: 1, light: o.light, rim: o.rim, ...o.girlHead });
  let far = null; if (mb && o.stroke !== undefined) far = momBody("kneel", { ...com, seed: 3, head: [m[0], m[1]], k: m[2], ...o.momSt, near: { hide: true }, far: { pose: "thumb", touch: { id: "girl" }, grip: [gh.at.mouth[0] + 0.19 * g[2] + 5 * Math.sin(TAU * t / 1.6), gh.at.mouth[1] - 0.1 * g[2] - 9 * Math.sin(TAU * t / 1.6)], ang: -72, mix: o.stroke, side: 1, top: true } });
  const parts = { back: mb ? mh.back + mb.back + mb.front.replace(mb.parts.near.arm, "") + mh.front : "", girl: gh.back + gb.back + gb.front + gh.front, girlHand: gb.handsUnder + gb.hands, momArm: mb ? mb.parts.near.arm + mb.handsUnder + mb.hands : "", momFar: far ? far.hands : "" };
  return { svg: parts.back + parts.girl + parts.girlHand + parts.momArm + parts.momFar, parts, at: { girl: { ...gb.at, head: gh.at }, mom: mb ? { ...mb.at, head: mh.at } : null, hand: gb.at.near } };
}
export function pairArms(o = {}) {
  const V = JP.VIEWS.ARMS.people, g = o.girl ?? V.girl, m = o.mom ?? V.mom, t = o.t ?? 0, com = { t, light: o.light, rim: o.rim }, rk = o.rock ?? 0;
  const gb = girlBody("kneelFront", { ...com, seed: 1, head: [g[0], g[1]], k: g[2], flip: true, lean: rk, ...o.girlSt }), floor = g[1] + 3.52 * g[2];
  const mb = momBody("kneelHug", { ...com, seed: 3, head: [m[0], m[1]], k: m[2], u: o.u ?? 1, lean: -rk, floor, ...o.momSt });
  const gh = HD.girlHead({ ...gb.at.headAt, expr: "relief", t, seed: 1, light: o.light, rim: o.rim, ...o.girlHead }), mh = HD.momHead({ ...mb.at.headAt, expr: "soft", t, seed: 3, light: o.light, rim: o.rim, ...o.momHead });
  const parts = { momBody: mb.back, girl: gh.back + gb.back + gb.front + gb.handsUnder + gb.hands + gh.front, arms: mb.hands, momHead: mh.back + mh.front };
  return { svg: parts.momBody + parts.girl + parts.arms + parts.momHead, parts, at: { girl: { ...gb.at, head: gh.at }, mom: { ...mb.at, head: mh.at } } };
}
