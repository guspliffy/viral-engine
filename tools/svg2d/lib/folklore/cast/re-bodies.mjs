// The Red Envelope: THE BODIES of Jun and Lin, alone and together (B1, 22 Dec 2026). Every part is a curve typed off key-I1b / I4 / I6 / I8; new angles are drawn in the same proportions.
// ============================== USAGE ==============================
//   import { junBody, linBody, duoHug, duoPropose, duoBack, duoLast, duoTear } from "./re-bodies.mjs";     RE.resetIds() + RE.mood(..) first in every frame
//   const b = junBody(pose, st) | linBody(pose, st)  -> { back, front, hands, handsUnder, at: { headAt: { x, y, k, yaw, pitch, roll }, neck, chest, near, far (hand points of re-hands: wrist, tip, grip, ringBase ...), miss, ... } }
//   DRAW ORDER one person: head.back, b.back, b.front, head.front, [b.handsUnder, the held thing,] b.hands.     head = junHead({ ...b.at.headAt, expr, look, ... })
//   st: { head: [x, y] = where the HEAD CENTRE stands at rest (take it from RP.VIEWS; lean, bow ... move away from there)  |  x, y = the pose's own point (busts: base of the neck; whole figures: the floor between the feet),
//         k (px per hh), flip (true = faces screen left), lean deg (+ = forward), twist -1..1, sh 0..1 (shoulders up), breath (0 off, 1), t, seed, sway -1..1 (cloth lag), light 1 | -1 (lamp right | left), rim: colour | null,
//         near, far = what each arm does (near = the arm closer to the camera): { pose (re-hands), grip: [x, y] | wrist: [x, y] (SCREEN), ang (screen deg; left out = natural), to2 + u (blend to another hand pose), bend, side, l,
//                     ring: true, glint, top: true (the whole arm goes into b.hands: over the head or over a held thing), hide: true, mix: 0..1 (the way from the pose's rest arm to grip / wrist) }
//                     left out = the pose's rest arm. bend / side are the pose's own already: leave them.
//         paper: { arm: 0..1, body: 0..1 }  Lin's near arm: 0..0.3 the ring lobe + hand, then the sleeve turns red up to the shoulder (arm: 1); body = red paper runs over the blouse from that shoulder. handPaper overrides.
//   JUN   crouch (key-I1b; at.sheet = where the envelope sits; draw front, handsUnder, envelope, hands: the knee comes over it) | bust (chest up, 3/4) | standSide { bow 0..1, step phase: + walks right, - backs away } |
//         kneel (key-I6; near arm = the ring, beg 0..1 opens the second hand, u 0..1 = the arm comes up) | led { phase } (from behind, walks right; far = the arm ahead, near hangs) | back (chest up from behind) |
//         held { u 0..1 torn loose; far = the held wrist } | paperSit (key-I8, all paper; near = screen-right arm lies across the table)
//   LIN   sitTable (bowl: at.bowl, both hands round it) | bust | stand (key-I6; near hand raised, far hangs) | shield (3/4, lamp in the raised near fist, at.near.grip) | throw { u 0..1 the lamp swing, release at 0.55 } | behind (key-I8)
//   WHOLE PAIRS with heads, contact right -> { svg, at, headJ, headL }: every one takes { x, y, k, t, light, rim, jun: {head options}, lin: {head options}, junBody: {st}, linBody: {st} }; x, y = JUN'S HEAD CENTRE at rest, k = his px per hh
//     duoHug { u 0..1 she throws her arms round him, sway deg } (14-16; key-I4 = RP.HUG.jun) | duoPropose { u 0..1 ring comes up, give 0..1 her hand goes from her mouth to him, gap px between them, woman: [x, y, k] = her head (RP.TWO) } (12) |
//     duoBack { sway } (34) | duoLast { lay 0..1 her hand comes down on his, ember 0..1 the fire line on his hand } (35) | duoTear { u 0..1, mei: [x, y] the wrist's place while she holds it } (32; at.wrist = his held wrist)
//   ease(u) smooth. walkRoot(phase) hh a walker has moved after `phase` steps (st.x / st.head stay where phase 0 stood).
// Pure functions of (t, numbers).
import * as RE from "../../legend-re-look.mjs";
import { logLeg } from "../../limbs.mjs";
import { limb, arm, hand, path, poly, sample, tubePts, ink, taperLine, blossom, f1, skin } from "./re-hands.mjs";
import * as PA from "./re-paper.mjs";
import * as HD from "./re-heads.mjs";
const { M, E, clamp, lerp, hash, mix } = RE, D = Math.PI / 180, TAU = Math.PI * 2;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ss = (a, b, v) => ease((v - a) / (b - a)), back = (u) => { u = clamp(u); return ease(u) + 0.07 * Math.sin(Math.PI * clamp((u - 0.5) / 0.5)) * (u < 1 ? 1 : 0); };
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ---------- the rig: typed points (U units = one hh) -> warps -> screen
function rig(U, org, st, warps = []) {
  const k = st.k, f = st.flip ? -1 : 1, s = k / U, W = (p) => { let q = [p[0], p[1]]; for (const g of warps) q = g(q); return q; };
  const T = (p) => { const q = W(p); return [st.x + (q[0] - org[0]) * s * f, st.y + (q[1] - org[1]) * s, ...(p[2] ? [1] : [])]; };
  const R = { k, f, s, U, st, w: Math.max(3.5, 0.026 * k), lt: st.light ?? 1, T, P: (L) => L.map(T), rot: (p) => { const a = W(p), b = W([p[0], p[1] - U * 0.05]); return Math.atan2(b[0] - a[0], a[1] - b[1]) / D; } };
  R.line = (L, w = R.w * 0.6, o = {}) => taperLine(R.P(L), w, o); R.flat = (L, col, op = 1, pol) => `<path d="${(pol ? poly : path)(R.P(L))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
  R.fl = (x, y, r, a = 0) => { const q = R.T([x, y]); return blossom(q[0], q[1], r * s, a + R.rot([x, y])); };
  return R;
}
const rotW = (px, py, h, deg) => { const a0 = deg * D; return a0 ? ([x, y]) => { const a = a0 * ss(0, 1, (py - y) / h + 0.15), dx = x - px, dy = y - py, c = Math.cos(a), s = Math.sin(a); return [px + dx * c - dy * s, py + dx * s + dy * c]; } : (p) => p; };
const chestW = (cx, cy, r, st) => { const b = (st.breath ?? 1) * Math.sin(TAU * (st.t ?? 0) / 3.6 + (st.seed ?? 1) * 1.7), sh = (st.sh ?? 0) * 0.1 * r, tw = st.twist ?? 0; return ([x, y]) => { const v = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r)); return [x + (x - cx) * v * b * 0.012 + tw * 0.07 * r * v, y - (b * 0.018 * r + sh) * v]; }; };
const swayW = (y0, h, st, amp = 1) => { const a = (st.sway ?? 0) * 0.07 * h + amp * 0.008 * h * Math.sin(TAU * (st.t ?? 0) / 4.3 + (st.seed ?? 1)); return ([x, y]) => [x + a * ss(0, 1, (y - y0) / h), y]; };
// place by the head centre at rest instead of the pose's point
const placed = (U, org, hp, st) => { if (!st.head) return st; const s = st.k / U, f = st.flip ? -1 : 1; return { ...st, x: st.head[0] - (hp[0] - org[0]) * s * f, y: st.head[1] - (hp[1] - org[1]) * s }; };
// a painted form: shadow tone, the light tone pushed toward the lamp, what lies on it, a lamp rim, the ink
function form(R, L, fill, shade, inside = "", o = {}) {
  const pts = o.raw ? L : R.P(L), d = (o.pol ? poly : path)(pts), id = RE.uid("b"), q = (o.sh ?? 0.05) * R.k, u = (x, y, at) => `<use href="#${id}"${x || y ? ` x="${f1(x)}" y="${f1(y)}"` : ""} ${at}/>`, w = o.w ?? R.w;
  let s = `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>` + u(0, 0, `fill="${shade ?? fill}"`) + `<g clip-path="url(#${id}c)">` + (shade ? u(q * R.lt, -q * 0.7, `fill="${fill}"`) : "") + inside;
  if (R.st.rim && o.rim) s += `<path d="${d}M-9000 -9000H9000V9000H-9000Z" fill-rule="evenodd" transform="translate(${f1(-0.03 * R.k * R.lt * (o.rimx ?? 1))} ${f1(0.035 * R.k)})" fill="${R.st.rim}" opacity="0.85"/>`;
  s += `</g>`; if (o.ink === 0) return s; const st = `fill="none" stroke="${E.ink}" stroke-linejoin="round" stroke-width="${f1(w)}"`, sw = w * 0.2;
  return s + (o.open ? ink(path(pts.slice(o.open[0], o.open[1]), false), w) : u(0, 0, st) + u(sw, sw, st));
}
const cloth = (R, L, inside, o) => form(R, L, M.vest, M.vestD, inside, { rim: 1, ...o }), shirt = (R, L, inside, o) => form(R, L, M.shirt, M.shirtD, inside, o), trou = (R, L, inside, o) => form(R, L, M.trou, M.trouD, inside, o);
const vline = (R, L, w = 0.5) => R.line(L, R.w * w, { col: mix(M.vestD, E.ink, 0.45) });
const neckOf = (R, L, shadow) => { const sk = skin(); return form(R, L, sk.f, null, `<path d="${path(R.P(shadow))}" fill="${M.skinS}"/>`, {}); };

// ---------- arms: d = the pose's own arm (typed units), o = the scene's wish (screen px)
function armOf(R, who, name, d, o = {}, st = {}) {
  const c = { ...d, ...o }; if (c.hide) return { arm: "", under: "", over: "", at: null, miss: 0 };
  const F = R.f, S = R.T(d.S), side = (c.side ?? 1) * F, bend = (o.bend ?? (d.auto && (o.wrist || o.grip) ? (((o.grip ?? o.wrist)[0] - S[0]) * F >= 0 ? 1 : -1) : d.bend ?? 1)) * F, ang = o.ang !== undefined ? o.ang : d.ang !== undefined && !o.pose && !o.wrist && !o.grip ? (F > 0 ? d.ang : 180 - d.ang) + (c.follow ? R.rot(d.S) * F : 0) : undefined;
  let g = o.grip, wr = o.wrist ?? (o.grip ? undefined : R.T(d.W));
  if (o.mix !== undefined && (o.wrist || o.grip)) { const rest = R.T(d.W), m = clamp(o.mix); if (g) { g = l2(rest, g, m); wr = undefined; } else wr = l2(rest, wr, m); }
  const pa = st.paper?.arm ?? 0, lin = who === "lin", isP = lin ? name === "near" : true, p = isP ? pa : 0;
  const seam = (El) => { if (!d.patch) return ""; const up = El[1] < S[1] - 0.25 * R.k, q = d.patch; return form(R, q.p, q.fill, null, q.inside ?? "", { ink: up || !q.ink ? 0 : 1, open: q.ink, pol: q.pol }) + (q.rim && R.st.rim && !up ? ink(path(R.P(q.rim), false), R.k * 0.03, { col: R.st.rim, swell: 0 }) : ""); };
  const r = limb({ from: S, mid: seam, pose: c.pose ?? "rest", ...(g ? { grip: g } : { wrist: wr }), ang, to2: c.to2, u: c.u, bend, side, k: R.k, who, l: c.l, light: R.lt, roll: c.roll, bell: c.bell, front: c.front, sleeve: c.sleeve, size: c.size, ring: c.ring, glint: c.glint, holds: c.holds, touch: c.touch, cover: c.cover, flexMax: c.flexMax, elbow: o.elbow ?? (d.El && !o.free ? R.T(d.El) : undefined), fore: c.fore ?? (d.l ? Math.min(1, (d.l[0] + d.l[1]) / 2) : 1),
    armPaper: c.armPaper ?? (lin ? clamp((p - 0.3) / 0.7) : p), handPaper: c.handPaper ?? (lin ? clamp(p / 0.3) : p), owner: `${who}.${name}`, edge: c.edge });
  if (!lin && p >= 0.999) r.arm += seam(r.elbow);
  return { ...r, over: d.noHand ? "" : r.over, under: d.noHand ? "" : r.under, top: c.top, elbow: r.elbow };
}
const pack = (R, bk, torso, far, near, at, o = {}) => ({ back: bk + (o.farBack ? far.arm : ""), front: torso + (o.farBack || far.top ? "" : far.arm) + (near.top ? "" : near.arm), handsUnder: far.under + near.under, hands: (o.pre ?? "") + (far.top ? far.arm : "") + far.over + (near.top ? near.arm : "") + near.over + (o.post ?? ""), at: { ...at, near: near.at, far: far.at, nearElbow: near.elbow, farElbow: far.elbow, miss: { near: near.miss, far: far.miss } }, parts: { near, far } });
const headAt = (R, p, o = {}) => { const q = R.T(p), r = R.rot([p[0], p[1] + R.U * 0.3]); return { x: q[0], y: q[1], k: R.k, yaw: (o.yaw ?? 25) * R.f, pitch: o.pitch ?? 0, roll: ((o.roll ?? 0) + r) * R.f }; };

// ---------- red paper that runs over Lin's blouse from the near shoulder: u 0..1
function redOver(R, u, x0, x1, y0, y1) {
  if (!(u > 0)) return ""; const e = lerp(x0 - 0.1 * R.U, x1, u), Z = Array.from({ length: 13 }, (_, i) => [e + (i % 2 ? 1 : -1) * R.U * (0.02 + 0.05 * hash(i * 3.1)) - i * R.U * 0.02, lerp(y0, y1, i / 12)]), far = x0 - 0.5 * R.U; let s = R.flat([...Z, [far, y1], [far, y0]], M.red, 1, 1);
  for (let i = 0; i < 7; i++) { const x = lerp(x0 - 0.1 * R.U, x1, (i + 0.35) / 7); if (x < e - 0.05 * R.U) s += R.flat([[x, y0], [x + 0.055 * R.U, y0], [x + 0.03 * R.U, y1], [x - 0.05 * R.U, y1]], i % 2 ? M.redD : mix(M.red, M.redD, 0.5), 1, 1); }
  const z = poly(R.P(Z), false); return s + `<path d="${z}" fill="none" stroke="${E.ink}" stroke-width="${f1(R.w * 1.5)}"/><path d="${z}" fill="none" stroke="${M.paperL}" stroke-width="${f1(R.w * 0.6)}"/>`;
}
const twigs = (R, L) => L.map((l) => R.line(l, R.w * 0.55, { col: M.bloD, a: 0, b: 0.6 })).join("");
const fl = (R, L) => L.map(([x, y, r, a = 0]) => R.fl(x, y, r, a)).join("");

// ---------- legs (whole figures, units: 100 = hh, floor y = 0)
export const STRIDE = 0.85;
export const walkRoot = (phase, s = STRIDE) => { const p = Math.abs(phase), i = Math.floor(p); return Math.sign(phase) * (i + ease(p - i)) * s; };
// where two feet stand while the body walks: x in hh from the body, lift 0..1; a planted foot stays on its spot
function gait(phase, s = STRIDE, wide = 0.42) {
  const p = Math.abs(phase), sg = Math.sign(phase) || 1, i = Math.floor(p), u = p - i, root = walkRoot(phase, s), spot = (foot, n) => { let x = foot ? wide / 2 : -wide / 2; const lead = sg > 0 ? 0 : 1; for (let m = 0; m < n; m++) if ((m % 2 === 0 ? lead : 1 - lead) === foot) x = sg * (m + 1) * s + (foot ? wide / 2 : -wide / 2) + sg * s * 0.28; return x; };
  return [0, 1].map((foot) => { const lead = sg > 0 ? 0 : 1, sw = (i % 2 === 0 ? lead : 1 - lead) === foot && u > 0, a = spot(foot, i), b = sw ? lerp(a, spot(foot, i + 1), ease(clamp(u * 1.1))) : a; return { x: b - root, lift: sw ? Math.sin(Math.PI * clamp(u * 1.1)) : 0, swing: sw, u: sw ? u : 0 }; });
}
function shoeSide(R, a, pitch, sz = 1) {   // a = ankle (typed units), toes to the right
  const c = Math.cos(pitch * D), s = Math.sin(pitch * D), B = [30, 17], T = ([x, y, q]) => { const dx = x - B[0], dy = y - B[1]; return [a[0] + (B[0] + dx * c - dy * s) * sz, a[1] + (B[1] + dx * s + dy * c) * sz, q]; };
  return form(R, [[-12, -22], [12, -22], [13, -4], [18, 2], [-14, 4]].map(T), M.skin, null, "") + form(R, [[-15, -3], [-18, 9], [-15, 17, 1], [48, 17, 1], [49, 9], [36, 2], [22, -4], [12, 4], [-4, 3]].map(T), M.shoe, null, R.line([[-14, 14], [16, 14], [46, 14]].map(T), R.w * 0.6, { col: M.shirt, a: 0, b: 0 })) ;
}
function legOf(R, name, H, foot, o = {}) {   // hip H, foot { x (units), y, pitch }: a soft trouser leg through hip, knee, ankle
  const A = [foot.x, foot.y - 17], l1 = o.l1 ?? 160, lsh = o.l2 ?? 157, dx = A[0] - H[0], dy = A[1] - H[1], d = Math.min(Math.hypot(dx, dy), (l1 + lsh) * 0.999), a = Math.atan2(dy, dx) - Math.acos(clamp((l1 * l1 + d * d - lsh * lsh) / (2 * l1 * d), -1, 1)), K = [H[0] + Math.cos(a) * l1, H[1] + Math.sin(a) * l1];
  const end = l2(K, A, 0.93), C = sample([H, l2(H, K, 0.55), l2(l2(H, A, 0.5), K, 0.93), l2(K, end, 0.5), end], 4), W = o.w ?? [29, 27, 24, 22, 21.5], pts = tubePts(C, (v) => { const i = Math.min(3, Math.floor(v * 4)), q = v * 4 - i; return lerp(W[i], W[i + 1], q); }, { tip: false, root: true });
  logLeg({ owner: `${name}`, fig: name.split(".")[0], hip: R.T(H).slice(0, 2), knee: R.T(K).slice(0, 2), ankle: R.T(A).slice(0, 2), heel: R.T([A[0] - 15, A[1] + 17]).slice(0, 2), toe: R.T([A[0] + 47, A[1] + 17]).slice(0, 2), k: 1, headH: R.k, fwd: [R.f, 0], fore: 1, planted: !foot.lift, pelvis: R.T([o.px ?? H[0], H[1]]).slice(0, 2) });
  return shoeSide(R, A, foot.pitch ?? 0) + trou(R, pts, R.line([l2(H, K, 0.35), l2(K, end, 0.05), l2(K, end, 0.8)].map((p) => [p[0] + 5, p[1]]), R.w * 0.45, { col: M.trouD }) + R.line([[K[0] + 17, K[1] - 8], [K[0] + 4, K[1] + 4], [K[0] - 8, K[1] + 4]], R.w * 0.45, { col: M.trouD }));
}

// =====================================================================================================================================
// JUN
// =====================================================================================================================================
const collar = (R, L) => L.map((l) => shirt(R, l, "", { w: R.w * 0.85, sh: 0.03 })).join("");
const JUN = {
  // key-I1b, typed in key px: he crouches over the envelope, both elbows on his knees
  crouch(st) {
    const U = 380, org = [365, 780], hp = [481, 584]; st = placed(U, org, hp, st);
    const R = rig(U, org, st, [chestW(390, 860, 260, st), rotW(330, 1180, 520, st.lean ?? 0)]);
    const vest = [[190, 664, 1], [256, 642], [322, 620], [440, 640], [545, 690], [592, 738, 1], [574, 815], [556, 900], [548, 1010], [556, 1190], [556, 1320, 1], [40, 1320, 1], [60, 1190], [118, 1120], [190, 1010], [224, 920], [246, 830], [240, 752], [222, 700]];
    let s = form(R, vest, M.vest, M.vestD, R.flat([[222, 700], [250, 780], [252, 870], [300, 960], [240, 1200], [100, 1200], [190, 990]], M.vestD) + R.flat([[600, 720], [560, 800], [520, 1000], [540, 1200], [640, 1200]], M.vestD, 0.8) + vline(R, [[452, 765], [444, 800], [430, 845]]) + vline(R, [[262, 700], [285, 790], [288, 900]], 0.4) + vline(R, [[530, 720], [520, 800], [505, 880]], 0.4));
    s += shirt(R, [[322, 630], [306, 680], [314, 760], [334, 830], [352, 920], [390, 920], [402, 840], [421, 765], [410, 700]], R.flat([[352, 780], [366, 800], [372, 930], [350, 930]], M.shirtD, 0.8));
    s += neckOf(R, [[330, 560], [328, 640], [334, 690], [350, 740], [365, 802, 1], [392, 768], [424, 740], [440, 660]], [[330, 560], [330, 660], [342, 710], [372, 760], [392, 768], [440, 740], [450, 560]]);
    s += collar(R, [[[324, 620], [337, 634], [333, 680], [345, 718], [364, 742, 1], [357, 780, 1], [334, 765], [316, 730], [307, 690], [309, 648]], [[363, 803, 1], [376, 782], [408, 755], [421, 764, 1], [414, 792], [388, 812], [364, 830, 1]]]);
    const far = armOf(R, "jun", "far", { S: [604, 826], W: [552, 1030], El: [612, 1112], bend: -1, pose: "holdFront", side: -1, ang: 180, roll: -0.04, front: true, fore: 0.6, size: 0.86, patch: { p: [[552, 698], [594, 740, 1], [578, 800], [560, 880], [540, 860], [532, 770], [540, 710]], fill: M.vest, ink: [0, 4], rim: [[556, 712], [582, 740]] } }, st.far, st), near = armOf(R, "jun", "near", { S: [196, 752], W: [222, 982], El: [112, 1072], bend: 1, pose: "holdEdge", side: 1, ang: -8, roll: -0.03, front: true, fore: 0.6, size: 0.92, patch: { p: [[258, 642], [192, 664, 1], [222, 700], [242, 752], [246, 815], [290, 790], [300, 660]], fill: M.vest, ink: [0, 5], rim: [[258, 654], [228, 662], [204, 673]] } }, st.near, st);
    const low = (a) => { const id = RE.uid("d"), p = R.P([[-300, 880], [1000, 880], [1000, 1500], [-300, 1500]]); return `<clipPath id="${id}"><path d="${poly(p)}"/></clipPath><g clip-path="url(#${id})">${a}</g>`; };   // sleeves lie under the head, forearms over the sheet and the knee
    const kneeL = trou(R, [[40, 1330, 1], [56, 1200], [100, 1174], [160, 1166], [222, 1172], [275, 1210], [320, 1330, 1]], R.line([[110, 1200], [160, 1190], [210, 1200]], R.w * 0.5, { col: M.trouD }));
    const kneeR = trou(R, [[312, 1330, 1], [332, 1180], [362, 1112], [408, 1070], [458, 1052], [512, 1060], [550, 1096], [574, 1160], [590, 1330, 1]], R.flat([[428, 1100], [408, 1150], [390, 1240], [420, 1260], [470, 1160], [520, 1112], [530, 1180], [540, 1330], [360, 1330], [372, 1230]], M.trouD, 0.75));
    return pack(R, "", s, far, near, { headAt: headAt(R, hp, { yaw: 26, pitch: 26, roll: 17 }), neck: R.T([370, 730]), chest: R.T([400, 880]), sheet: { tl: R.T([318, 968]), l: R.T([240, 1150]), t: R.T([556, 862]), r: R.T([505, 1060]) } }, { pre: kneeL + kneeR + low(far.arm) + low(near.arm) });
  },
  // chest up, three quarters to the right. Units: 100 = hh, 0,0 = base of the neck
  bust(st) {
    const U = 100, hp = [5, -67]; st = placed(U, [0, 0], hp, st); const R = rig(U, [0, 0], st, [chestW(0, 60, 75, st), rotW(0, 190, 200, st.lean ?? 0)]);
    const vest = [[-52, 7, 1], [-38, -5], [-21, -13], [0, -6], [22, -10], [36, -2], [47, 11, 1], [44, 45], [43, 80], [46, 130], [50, 235, 1], [-56, 235, 1], [-50, 130], [-45, 80], [-44, 45]];
    let s = cloth(R, vest, R.flat([[-60, 40], [-34, 60], [-28, 130], [-34, 240], [-70, 240]], M.vestD, 0.85) + vline(R, [[-30, -2], [-22, 40], [-20, 90]]) + vline(R, [[37, 6], [36, 40], [33, 80]], 0.4) + vline(R, [[-4, 80], [-3, 140], [-4, 230]], 0.4) + [128, 165, 202].map((y) => { const q = R.T([-0.5, y]); return `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(R.k * 0.017)}" fill="${E.ink}"/>`; }).join(""));
    s += shirt(R, [[-18, -14], [-19, 8], [-10, 46], [6, 112, 1], [22, 48], [25, 10], [20, -12]], R.flat([[8, 24], [10, 60], [6, 112], [26, 40], [26, 10]], M.shirtD, 0.75));
    s += neckOf(R, [[-15, -52], [-17, -24], [-20, -8], [-6, 14], [6, 34, 1], [15, 12], [21, -8], [18, -24], [19, -52]], [[-16, -52], [-15, -26], [2, -9], [17, -18], [20, -52]]);
    s += collar(R, [[[-19, -21, 1], [-25, -4], [-14, 20], [3, 44, 1], [6, 32], [-6, 12], [-14, -6]], [[20, -20, 1], [25, -4], [18, 20], [5, 45, 1], [6, 32], [14, 12], [18, -4]]]);
    const far = armOf(R, "jun", "far", { S: [38, 30], W: [50, 225], auto: true, bend: -1, pose: "rest", side: 1, patch: { p: [[34, -4], [47, 9, 1], [42, 24], [36, 40], [31, 52], [24, 46], [20, 20], [24, -8]], fill: M.vest, ink: [0, 5] } }, st.far, st), near = armOf(R, "jun", "near", { S: [-43, 30], W: [-58, 228], auto: true, bend: 1, pose: "rest", side: -1, patch: { p: [[-37, -6], [-52, 6, 1], [-46, 22], [-40, 38], [-34, 52], [-26, 46], [-22, 20], [-25, -9]], fill: M.vest, ink: [0, 5] } }, st.near, st);
    return pack(R, "", s, far, near, { headAt: headAt(R, hp), neck: R.T([0, 0]), chest: R.T([0, 70]), shoulderNear: R.T([-43, 5]), shoulderFar: R.T([40, 5]) });
  },
  // whole, three quarters to the right (key-I4's cut). Floor y 0, hip -335
  standSide(st, extra = {}) {
    const U = 100, hp = [16, -602], bow = ease(st.bow ?? 0), ph = st.step ?? 0, sd = st.stride ?? STRIDE, root = walkRoot(ph, sd) * 100, bob = 4 * Math.abs(Math.sin(Math.PI * (ph % 1))); st = placed(U, [0, 0], hp, st);
    const G = gait(ph, sd), mv = ([x, y]) => [x + root, y + bob * ss(-150, -330, y)], R = rig(U, [0, 0], st, [chestW(4, -470, 80, st), rotW(-4, -335, 90, (st.lean ?? 0) + bow * 46), mv]), R0 = rig(U, [0, 0], st, [mv]);
    const FT = (i) => ({ x: G[i].x * 100 + (i ? 4 : -4), y: -G[i].lift * 14 + (i ? -5 : 0), pitch: G[i].lift * 16, lift: G[i].lift });
    const legs = legOf(R0, "jun.legR", [16, -330], FT(1), { px: 2 }) + legOf(R0, "jun.legL", [-12, -330], FT(0), { px: 2 });
    const vest = [[-13, -544, 1], [-30, -526], [-41, -492], [-43, -450], [-37, -404], [-33, -366], [-42, -308, 1], [-10, -298], [34, -300, 1], [40, -350], [47, -410], [50, -455], [47, -490], [36, -520], [22, -536], [6, -546]];
    let s = cloth(R, vest, R.flat([[-50, -470], [-24, -440], [-18, -380], [-26, -300], [-60, -300]], M.vestD, 0.9) + vline(R, [[-10, -385], [-14, -340], [-16, -304]]) + vline(R, [[30, -440], [28, -380], [24, -302]], 0.6) + R.line([[-6, -352], [6, -350], [18, -352]], R.w * 0.55), {});
    s += shirt(R, [[14, -540], [26, -500], [31, -440], [40, -425], [46, -470], [40, -512], [26, -536]], "");
    s += neckOf(R, [[-6, -590], [-8, -556], [-10, -542], [10, -528], [26, -512, 1], [31, -530], [28, -548], [29, -580]], [[0, -590], [2, -556], [20, -545], [29, -546], [32, -590]]);
    s += collar(R, [[[-9, -560, 1], [-15, -545, 1], [4, -533], [24, -508, 1], [27, -522], [10, -544]], [[30, -548, 1], [35, -532], [28, -506, 1], [26, -520]]]);
    const far = armOf(R, "jun", "far", { S: [36, -492], W: [58, -300], bend: 1, pose: "rest", side: -1, ...extra.far }, st.far, st), near = armOf(R, "jun", "near", { S: [-14, -496], W: [-14, -292], bend: 1, pose: "rest", side: -1, ...extra.near }, st.near, st);
    return pack(R, extra.farFront ? "" : far.arm, legs + (extra.farFront ? s + far.arm : s), { ...far, arm: "" }, near, { headAt: headAt(R, hp), neck: R.T([4, -540]), chest: R.T([10, -460]), waist: R.T([0, -340]), feet: [R0.T([FT(0).x, 0]), R0.T([FT(1).x, 0])] });
  },
  held(st) {   // 32: Mei has his far wrist; u = Lin tears him loose: he falls back
    const u = clamp(st.u ?? 0), b = back(u); return JUN.standSide({ ...st, step: st.step ?? -0.95 * ease(u), lean: (st.lean ?? 0) + lerp(7, -13, b) }, { far: { W: [126, -410], bend: 1, pose: "rest", side: 1 }, near: { W: [-40, -330], bend: 1 } });
  },
  // key-I6, typed in key px: on one knee, looking up to the right
  kneel(st) {
    const U = 145, org = [120, 1125], hp = [110, 588], u = ease(st.u ?? 1), beg = ease(st.beg ?? 0); st = placed(U, org, hp, st);
    const R = rig(U, org, st, [chestW(100, 790, 110, st), rotW(70, 930, 130, (st.lean ?? 0))]), R0 = rig(U, org, st, []), sk = skin();
    const lowShoe = form(R0, [[30, 1040], [42, 1048], [38, 1082], [40, 1116], [20, 1120], [12, 1080], [18, 1050]], sk.f, sk.s) + form(R0, [[34, 1030], [14, 1033], [-2, 1046], [-8, 1075], [-6, 1112], [4, 1130, 1], [38, 1130, 1], [36, 1114], [22, 1090], [16, 1066], [22, 1046]], M.shoe, null, "");
    const farLeg = form(R0, [[170, 1056], [216, 1056], [224, 1082], [204, 1096], [176, 1090]], sk.f, null, "") + form(R0, [[170, 1078], [166, 1104], [170, 1123, 1], [272, 1123, 1], [270, 1108], [250, 1092], [222, 1078], [212, 1090], [192, 1090]], M.shoe, null, R0.line([[168, 1118], [220, 1118], [270, 1117]], R0.w * 0.7, { col: M.shirt, a: 0, b: 0 }));
    const thighF = trou(R0, [[100, 900], [150, 874], [206, 856], [238, 860], [257, 884], [258, 930], [246, 992], [234, 1068, 1], [168, 1064, 1], [172, 1010], [177, 958], [130, 992], [96, 960]], R0.flat([[177, 950], [205, 915], [228, 884], [206, 930], [194, 990], [188, 1066], [165, 1066], [170, 1000]], M.trouD, 0.85) + R0.line([[236, 890], [214, 960], [200, 1040]], R0.w * 0.45, { col: M.trouD }));
    const thighN = trou(R0, [[20, 902], [12, 965], [24, 1000], [62, 1040], [46, 1046], [38, 1082], [38, 1124], [80, 1129], [132, 1132], [160, 1122], [176, 1096], [168, 1058], [148, 1016], [118, 968], [108, 920]], R0.flat([[60, 1046], [100, 1080], [140, 1096], [120, 1134], [40, 1134], [36, 1070]], M.trouD, 0.8) + R0.line([[62, 1040], [96, 1070], [138, 1088]], R0.w * 0.7, { a: 0, b: 0.6 }) + R0.line([[84, 950], [110, 1000], [150, 1066]], R0.w * 0.5, { col: M.trouD }));
    const H = [[88, 922], [214, 878], [200, 1064]];
    logLeg({ owner: "jun.legR", fig: "jun", hip: R0.T(H[0]), knee: R0.T(H[1]), ankle: R0.T(H[2]), heel: R0.T([172, 1122]), toe: R0.T([270, 1120]), k: 1, headH: R.k, fwd: [R.f, 0], planted: true, pelvis: R0.T([90, 922]) });
    const vest = [[86, 682, 1], [64, 716], [49, 768], [43, 840], [17, 913, 1], [58, 930], [104, 942, 1], [120, 880], [138, 815], [152, 762], [150, 722], [130, 700]];
    let s = shirt(R, [[136, 700], [160, 744], [160, 800], [148, 836], [135, 884, 1], [114, 892, 1], [120, 800]], "");
    s += cloth(R, vest, R.flat([[50, 840], [74, 860], [62, 936], [10, 920]], M.vestD, 0.9) + R.flat([[88, 808, 1], [148, 796, 1], [138, 830, 1]], M.vestD, 0.9) + `<path d="${poly(R.P([[53, 878], [97, 891], [95, 906], [51, 894]]))}" fill="none" stroke="${E.ink}" stroke-width="${f1(R.w * 0.6)}" stroke-linejoin="round"/>` + [[118, 838], [111, 868]].map((p) => { const q = R.T(p); return `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(R.k * 0.018)}" fill="${E.ink}"/>`; }).join(""));
    s += neckOf(R, [[108, 632], [106, 658], [94, 676], [118, 694], [141, 704], [147, 676], [158, 652], [158, 632]], [[122, 632], [126, 654], [146, 662], [160, 654], [160, 630]]);
    s += collar(R, [[[94, 667, 1], [86, 683, 1], [112, 698], [143, 717, 1], [142, 702], [120, 688]], [[143, 690, 1], [140, 702], [143, 718, 1], [150, 704]]]);
    const nr = armOf(R, "jun", "near", { S: [100, 757], W: l2([188, 858], [289, 668], u), l: [0.8, 0.92], bend: 1, pose: "offerRing", side: 1, ring: true, fore: 0.85 }, st.near, st);
    const fr = armOf(R, "jun", "far", { S: [136, 778], W: l2([196, 862], [288, 752], beg), l: [0.56, 0.92], bend: 1, pose: "rest", to2: "palmUp", u: beg, side: 1, fore: 0.85 }, st.far, st);
    return pack(R, "", lowShoe + farLeg + thighF + thighN + fr.arm + s, { ...fr, arm: "" }, nr, { headAt: headAt(R, hp, { yaw: 62, pitch: -18, roll: 0 }), neck: R.T([120, 690]), chest: R.T([110, 780]), knee: R0.T([245, 870]) });
  },
  // three quarters from behind, walking right, one arm drawn ahead (29)
  led(st) {
    const U = 100, hp = [14, -604], ph = st.phase ?? 0, sd = st.stride ?? STRIDE, root = walkRoot(ph, sd) * 100, bob = 4 * Math.abs(Math.sin(Math.PI * (ph % 1))); st = placed(U, [0, 0], hp, st);
    const G = gait(ph, sd), sw = Math.sin(Math.PI * ph) * 5, mv = ([x, y]) => [x + root, y + bob * ss(-150, -330, y)], R = rig(U, [0, 0], st, [chestW(0, -470, 80, st), rotW(0, -335, 100, (st.lean ?? 0) + 5), mv]), R0 = rig(U, [0, 0], st, [mv]);
    const FT = (i) => ({ x: G[i].x * 100 + (i ? 4 : -4), y: -G[i].lift * 13 + (i ? -5 : 0), pitch: G[i].lift * 20, lift: G[i].lift }), legs = legOf(R0, "jun.legR", [16, -330], FT(1), { px: 2 }) + legOf(R0, "jun.legL", [-12, -330], FT(0), { px: 2 });
    let s = neckOf(R, [[-6, -590], [-7, -556], [-14, -540], [6, -532], [26, -540], [24, -560], [26, -590]], [[-10, -590], [-8, -566], [10, -558], [28, -566], [30, -590]]);
    s += cloth(R, [[-15, -545, 1], [-34, -530], [-48, -508, 1], [-46, -460], [-41, -410], [-37, -366], [-44, -306, 1], [0, -296], [42, -304, 1], [36, -366], [38, -420], [44, -470], [45, -508, 1], [34, -530], [24, -544, 1], [5, -537]], R.flat([[-55, -480], [-28, -440], [-22, -370], [-30, -290], [-60, -290]], M.vestD, 0.9) + vline(R, [[9, -536], [13, -450], [9, -370], [10, -300]], 0.7) + vline(R, [[-16, -372], [0, -366], [22, -372]], 0.6) + vline(R, [[-36, -470], [-24, -452], [-18, -420]], 0.5) + vline(R, [[36, -470], [28, -450], [26, -424]], 0.4));
    s += collar(R, [[[-12, -562, 1], [-17, -545, 1], [4, -535], [26, -543, 1], [24, -560, 1], [6, -551]]]);
    const far = armOf(R, "jun", "far", { S: [36, -492], W: [138, -402], l: [1.05, 0.86], bend: 1, pose: "rest", side: 1 }, st.far, st), near = armOf(R, "jun", "near", { S: [-34, -492], W: [-44 + sw * 1.6, -296], bend: 1, pose: "rest", side: -1 }, st.near, st);
    return pack(R, "", far.arm + legs + s, { ...far, arm: "" }, near, { headAt: headAt(R, hp, { yaw: 140 }), neck: R.T([4, -540]), chest: R.T([0, -460]), feet: [R0.T([FT(0).x, 0]), R0.T([FT(1).x, 0])] });
  },
  // chest up, straight from behind (10b, 34)
  back(st) {
    const U = 100, hp = [0, -67]; st = placed(U, [0, 0], hp, st); const R = rig(U, [0, 0], st, [chestW(0, 60, 80, st), rotW(0, 200, 210, st.lean ?? 0)]);
    let s = neckOf(R, [[-17, -52], [-18, -22], [-24, -6], [0, 4], [24, -6], [18, -22], [17, -52]], [[-20, -52], [-18, -26], [0, -16], [18, -26], [20, -52]]);
    s += cloth(R, [[-22, -10, 1], [-38, -3], [-53, 10, 1], [-49, 45], [-45, 85], [-46, 130], [-52, 240, 1], [52, 240, 1], [46, 130], [45, 85], [49, 45], [53, 10, 1], [38, -3], [22, -10, 1], [0, -2]], R.flat([[-60, 30], [-34, 60], [-30, 120], [-38, 240], [-70, 240]], M.vestD, 0.85) + vline(R, [[0, -2], [3, 60], [-1, 130], [1, 235]], 0.7) + vline(R, [[-41, 36], [-28, 50], [-20, 78]], 0.6) + vline(R, [[41, 36], [28, 50], [21, 76]], 0.6) + vline(R, [[-24, 150], [0, 156], [25, 150]], 0.6) + R.flat([[-5, 146], [5, 146], [5, 162], [-5, 162]], M.vestD, 1, 1));
    s += collar(R, [[[-19, -27, 1], [-25, -8, 1], [0, 3], [25, -8, 1], [19, -27, 1], [0, -19]]]);
    const far = armOf(R, "jun", "far", { S: [45, 31], W: [58, 230], auto: true, bend: -1, pose: "rest", side: 1, patch: { p: [[38, -4], [53, 9, 1], [47, 24], [41, 40], [35, 54], [27, 48], [23, 20], [26, -7]], fill: M.vest, ink: [0, 5] } }, st.far, st), near = armOf(R, "jun", "near", { S: [-45, 31], W: [-58, 230], auto: true, bend: 1, pose: "rest", side: -1, patch: { p: [[-38, -4], [-53, 9, 1], [-47, 24], [-41, 40], [-35, 54], [-27, 48], [-23, 20], [-26, -7]], fill: M.vest, ink: [0, 5] } }, st.near, st);
    return pack(R, "", s, far, near, { headAt: headAt(R, hp, { yaw: 180 }), neck: R.T([0, 0]), chest: R.T([0, 70]), shoulderNear: R.T([-43, 4]), shoulderFar: R.T([43, 4]) });
  },
  // key-I8, typed in key px: frontal, all paper, straight cuts, in his own ochre and cream
  paperSit(st) {
    const U = 295, org = [440, 612], hp = [430, 410]; st = placed(U, org, hp, st); const R = rig(U, org, { ...st, breath: 0 }, [rotW(430, 1150, 520, st.lean ?? 0)]), pa = { paper: { arm: 1 } };
    const V = M.vest, V2 = mix(M.vest, M.vestD, 0.55), VL = mix(M.vest, M.paperL, 0.16), S1 = mix(M.shirt, M.paperL, 0.3), S2 = mix(M.shirt, M.shirtD, 0.6), cr = (L, c = mix(M.vestD, E.ink, 0.35), w = 0.5) => `<path d="${L.map((l) => poly(R.P(l), false)).join("")}" fill="none" stroke="${c}" stroke-width="${f1(R.w * w)}" stroke-linejoin="round"/>`, F = (L, c) => R.flat(L, c, 1, 1), pf = (L, c, inside) => form(R, L.map((p) => [p[0], p[1], 1]), c, null, inside, { pol: 1 });
    let s = pf([[355, 560], [395, 600], [455, 735], [478, 930], [482, 1300], [506, 1300], [494, 930], [500, 740], [470, 604], [452, 560]], S1, F([[452, 640], [474, 760], [486, 930], [490, 1300], [506, 1300], [494, 930], [500, 740], [470, 604]], S2) + cr([[[446, 625], [474, 760], [488, 1300]]], M.crease));
    s += pf([[260, 604], [300, 588], [345, 568], [398, 612], [456, 735], [480, 930], [484, 1300], [180, 1300], [244, 1000], [300, 880], [342, 745], [328, 700], [312, 630]], V, F([[342, 745], [352, 900], [336, 1300], [180, 1300], [244, 1000], [300, 880]], M.vestD) + F([[345, 568], [372, 664], [392, 900], [396, 1300], [352, 1300], [366, 900], [346, 690], [318, 610]], V2) + F([[398, 612], [420, 740], [438, 930], [440, 1300], [418, 1300], [414, 930], [398, 760], [372, 640]], VL) + cr([[[318, 584], [372, 664], [392, 900], [396, 1300]], [[398, 612], [420, 740], [440, 1300]], [[300, 880], [330, 1000], [336, 1300]]]));
    s += pf([[470, 606], [545, 662], [543, 780], [556, 870], [562, 1000], [590, 1300], [506, 1300], [494, 930], [500, 740]], V, F([[545, 662], [543, 780], [556, 870], [562, 1000], [590, 1300], [552, 1300], [538, 1000], [532, 760], [524, 648]], V2) + cr([[[492, 622], [532, 760], [538, 1000], [552, 1300]]]));
    s += pf([[372, 500], [374, 545], [364, 566], [432, 600], [439, 626], [450, 596], [462, 560], [464, 500]], M.paper, F([[372, 500], [374, 552], [440, 580], [464, 545], [464, 500]], M.paperS) + cr([[[420, 560], [439, 626]]], M.crease));
    s += pf([[359, 545], [351, 568], [396, 600], [437, 624], [431, 592], [400, 572]], S1, F([[351, 568], [396, 600], [437, 624], [434, 606], [392, 584]], S2)) + pf([[439, 626], [468, 606], [468, 584], [446, 590]], S1, F([[439, 626], [452, 616], [456, 588], [446, 590]], S2));
    const near = armOf(R, "jun", "near", { S: [576, 724], W: [412, 988], El: [600, 926], bend: -1, pose: "lay", side: -1, ang: 172, roll: 0.26, fore: 0.8, size: 0.88, patch: { p: [[492, 622], [545, 662], [540, 730], [543, 790], [553, 880], [520, 880], [506, 780]], fill: V, ink: [0, 5], pol: 1 } }, st.near, pa), far = armOf(R, "jun", "far", { S: [274, 672], W: [306, 985], El: [228, 868], bend: 1, pose: "rest", side: -1, roll: 0.06, fore: 0.7, size: 0.92, noHand: true, patch: { p: [[318, 580], [262, 603], [312, 640], [328, 700], [340, 742], [362, 700], [352, 600]], fill: V, ink: [0, 5], pol: 1 } }, st.far, pa);
    return pack(R, "", s, { ...far, arm: far.arm + far.under + far.over, over: "", under: "" }, near, { headAt: headAt(R, hp, { yaw: 6, roll: 0 }), neck: R.T([430, 590]), chest: R.T([430, 780]), burn: [[408, 958], [372, 985], [345, 1010], [318, 1036]].map((p) => R.T(p)) });
  },
};
export const JUN_POSES = Object.keys(JUN);
export function junBody(pose, st) { const f = JUN[pose]; if (!f) throw new Error(`junBody: no pose "${pose}" (have ${JUN_POSES.join(", ")})`); return f(st); }

// =====================================================================================================================================
// LIN
// =====================================================================================================================================
const blouse = (R, L, inside, o) => form(R, L, M.blo, M.bloD, inside, { rim: 1, ...o });
const piping = (R, L) => `<path d="${path(R.P(L), false)}" fill="none" stroke="${M.bloPat}" stroke-width="${f1(R.k * 0.02)}" stroke-linecap="round" opacity="0.9"/>`;
const knot = (R, x, y) => { const a = R.T([x - 0.07 * R.U, y + 0.015 * R.U]), b = R.T([x + 0.05 * R.U, y - 0.02 * R.U]), w = 0.05 * R.k; return `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}" stroke="${E.ink}" stroke-width="${f1(w + R.w * 1.2)}" stroke-linecap="round"/><path d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}" stroke="${M.tie}" stroke-width="${f1(w)}" stroke-linecap="round"/><circle cx="${f1(b[0])}" cy="${f1(b[1])}" r="${f1(w * 0.75)}" fill="${M.tie}" stroke="${E.ink}" stroke-width="${f1(R.w * 0.6)}"/>`; };
function skirtOf(R, L, folds) { return form(R, L, M.skirt, M.skirtD, folds.map((l, i) => i % 2 ? R.line(l, R.w * 0.55, { col: mix(M.skirtD, E.ink, 0.35), a: 0.2, b: 0 }) : R.flat([...l, ...l.slice().reverse().map((p, j) => [p[0] + R.U * (0.03 + 0.03 * (l.length - j)), p[1]])], M.skirtD, 0.8)).join("")); }
const linTorso100 = (R, st, y1 = 235) => {   // chest up, three quarters to the right; 0,0 = base of the neck
  const L = [[-14, -13, 1], [-30, -6], [-42, 7], [-43, 45], [-38, 82], [-35, 115], [-40, 160], [-47, y1, 1], [45, y1, 1], [37, 160], [32, 115], [35, 82], [38, 45], [36, 8], [26, -6], [16, -13, 1]];
  let s = neckOf(R, [[-12, -50], [-13, -26], [-15, -10], [2, 4], [17, -10], [15, -26], [16, -50]], [[-14, -50], [-13, -30], [2, -16], [15, -26], [18, -50]]);
  s += blouse(R, L, twigs(R, [[[-40, 60], [-20, 40], [-4, 34]], [[-34, 130], [-14, 112], [6, 92]], [[34, 70], [22, 88], [6, 92]], [[-30, 200], [-8, 176], [18, 166]]]) + fl(R, [[-1, 44, 8, 30], [6, 88, 9, 10], [-18, 108, 8, 44], [27, 116, 7, 20], [19, 164, 9, 0], [-12, 176, 8, 30], [-32, 204, 7, 10], [30, 212, 7, 50]]) + R.flat([[-50, 60], [-31, 90], [-27, 130], [-34, y1], [-60, y1]], M.bloD, 0.75) + redOver(R, st.paper?.body ?? 0, -40, 34, -20, y1 + 10) + R.line([[3, 6], [18, 18], [29, 42], [33, 66]], R.w * 0.6, { a: 0, b: 0.5 }) + R.line([[-33, 92], [-22, 104], [-14, 106]], R.w * 0.55, { a: 0, b: 0.7 }));
  s += form(R, [[-13, -31, 1], [-17, -11], [2, 8, 1], [19, -11], [16, -30, 1], [4, -14, 1]], M.blo, M.bloD, piping(R, [[-13, -28], [4, -10], [16, -27]]), { w: R.w * 0.85, sh: 0.025 }) + knot(R, 7, 9);
  return s;
};
// whole, three quarters to the right: skirt + shoes, floor y 0, waist -330
function linLow(R0, st, ph, spread = 0, sd = 0.7) {
  const G = gait(ph, sd, 0.3 + spread), F = G.map((g, i) => ({ x: g.x * 100 + (i ? 3 : -3), y: -g.lift * 10 - (i ? 5 : 0), pitch: g.lift * 14, lift: g.lift })), lo = Math.min(F[0].x, F[1].x), hi = Math.max(F[0].x, F[1].x);
  F.forEach((f, i) => { const kn = [lerp(i ? 10 : -10, f.x, 0.5) + 9, -165]; logLeg({ owner: `lin.leg${i ? "R" : "L"}`, fig: "lin", hip: R0.T([i ? 10 : -10, -318]), knee: R0.T(kn), ankle: R0.T([f.x, f.y - 17]), heel: R0.T([f.x - 14, f.y]), toe: R0.T([f.x + 40, f.y]), k: 1, headH: R0.k, fwd: [R0.f, 0], planted: !f.lift, pelvis: R0.T([0, -318]) }); });
  const shoes = [1, 0].map((i) => shoeSide(R0, [F[i].x, F[i].y - 17], F[i].pitch, 0.86)).join(""), a = lo - 34, b = hi + 36, X = (u, y) => lerp(lerp(-30, a, u), 0, 0) + 0 * y;
  const L = [[-29, -345, 1], [-37, -290], [lerp(-40, a, 0.55), -170], [a, -34, 1], [lerp(a, b, 0.25), -22], [lerp(a, b, 0.5), -19], [lerp(a, b, 0.78), -24], [b, -38, 1], [lerp(40, b, 0.6), -170], [36, -290], [29, -345, 1]];
  const fold = (u) => [[lerp(-26, 26, u), -330], [lerp(-34, 36, u), -200], [lerp(a, b, u), -20]];
  return { svg: shoes + skirtOf(R0, L, [fold(0.12), fold(0.28), fold(0.44), fold(0.6), fold(0.74), fold(0.88)]), F, X };
}
const linTop = (R, st) => {   // the torso of a whole figure (key-I6), floor units
  const Y = -520, L = [[-13, Y - 12, 1], [-28, Y - 5], [-38, Y + 9], [-39, Y + 45], [-34, Y + 85], [-31, Y + 120], [-36, Y + 160], [-43, Y + 212, 1], [0, Y + 219], [42, Y + 212, 1], [35, Y + 160], [29, Y + 120], [32, Y + 85], [36, Y + 45], [34, Y + 9], [25, Y - 5], [15, Y - 12, 1]];
  let s = neckOf(R, [[-10, Y - 48], [-11, Y - 26], [-14, Y - 9], [2, Y + 4], [16, Y - 9], [14, Y - 26], [15, Y - 48]], [[-12, Y - 48], [-11, Y - 28], [3, Y - 15], [14, Y - 24], [17, Y - 48]]);
  s += blouse(R, L, fl(R, [[1, Y + 46, 8, 30], [-15, Y + 82, 8, 44], [14, Y + 92, 9, 10], [-20, Y + 140, 8.5, 20], [6, Y + 156, 8, 0], [25, Y + 180, 8, 30], [-24, Y + 194, 7.5, 60]]) + R.flat([[-45, Y + 60], [-26, Y + 95], [-23, Y + 130], [-32, Y + 220], [-55, Y + 220]], M.bloD, 0.7) + redOver(R, st.paper?.body ?? 0, -36, 32, Y - 20, Y + 222) + R.line([[3, Y + 6], [17, Y + 18], [27, Y + 42], [30, Y + 66]], R.w * 0.6, { a: 0, b: 0.5 }) + R.line([[30, Y + 180], [31, Y + 200], [30, Y + 216]], R.w * 0.6));
  return s + form(R, [[-12, Y - 30, 1], [-16, Y - 10], [2, Y + 8, 1], [18, Y - 10], [15, Y - 29, 1], [4, Y - 13, 1]], M.blo, M.bloD, piping(R, [[-12, Y - 27], [4, Y - 9], [15, Y - 26]]), { w: R.w * 0.85, sh: 0.025 }) + knot(R, 7, Y + 9);
};
const LIN = {
  bust(st) {
    const U = 100, hp = [3, -64]; st = placed(U, [0, 0], hp, st); const R = rig(U, [0, 0], st, [chestW(0, 60, 70, st), rotW(0, 190, 200, st.lean ?? 0)]);
    const far = armOf(R, "lin", "far", { S: [29, 25], W: [40, 208], auto: true, bend: -1, pose: "rest", side: 1, patch: { p: [[17, -11], [26, -6], [35, 2], [43, 13], [36, 32], [18, 48], [9, 38], [8, 22], [17, 11]], fill: M.blo, ink: [0, 4] } }, st.far, st), near = armOf(R, "lin", "near", { S: [-33, 25], W: [-46, 208], auto: true, bend: 1, pose: "rest", side: -1, patch: { p: [[-15, -11], [-30, -6], [-40, 2], [-47, 13], [-40, 32], [-20, 48], [-11, 38], [-11, 22], [-16, 8]], fill: M.blo, ink: [0, 4] } }, st.near, st);
    return pack(R, "", linTorso100(R, st), far, near, { headAt: headAt(R, hp), neck: R.T([0, 0]), chest: R.T([0, 70]), shoulderNear: R.T([-34, 4]), shoulderFar: R.T([32, 4]) });
  },
  sitTable(st) {   // 11: she sits at the table (its edge hides her from about y +165), looks up, the bowl in both hands
    const U = 100, hp = [3, -64]; st = placed(U, [0, 0], hp, st); const R = rig(U, [0, 0], st, [chestW(0, 60, 70, st), rotW(0, 190, 200, (st.lean ?? 0) + 4)]), c = st.bowl ?? R.T([42, 122]), k = R.k;
    const lap = skirtOf(R, [[-40, 185, 1], [-52, 230], [-46, 262, 1], [90, 262, 1], [96, 220], [70, 196], [30, 186]], [[[-20, 190], [10, 220], [30, 258]], [[10, 190], [44, 215], [66, 256]]]);
    const far = armOf(R, "lin", "far", { S: [29, 25], W: [60, 130], bend: 1, pose: "clasp", side: 1, patch: { p: [[17, -11], [26, -6], [35, 2], [43, 13], [36, 32], [18, 48], [9, 38], [8, 22], [17, 11]], fill: M.blo, ink: [0, 4] } }, { grip: [c[0] + 0.13 * k * R.f, c[1] + 0.02 * k], ang: R.f > 0 ? 160 : 20, side: -1, ...st.far }, st), near = armOf(R, "lin", "near", { S: [-33, 24], W: [10, 130], bend: 1, pose: "clasp", side: 1, l: [1.0, 0.8], patch: { p: [[-15, -11], [-30, -6], [-40, 2], [-47, 13], [-40, 32], [-20, 48], [-11, 38], [-11, 22], [-16, 8]], fill: M.blo, ink: [0, 4] } }, { grip: [c[0] - 0.12 * k * R.f, c[1] + 0.03 * k], ang: R.f > 0 ? 4 : 176, ...st.near }, st);
    return pack(R, "", lap + linTorso100(R, st, 200), far, near, { headAt: headAt(R, hp, { yaw: 24, pitch: -12 }), neck: R.T([0, 0]), chest: R.T([0, 70]), bowl: c });
  },
  stand(st, extra = {}) {
    const U = 100, hp = [5, -583], ph = st.step ?? 0, sd = st.stride ?? 0.7, root = walkRoot(ph, sd) * 100; st = placed(U, [0, 0], hp, st); const mv = ([x, y]) => [x + root, y];
    const R = rig(U, [0, 0], st, [chestW(0, -460, 70, st), rotW(0, -330, 100, st.lean ?? 0), mv]), R0 = rig(U, [0, 0], st, [swayW(-330, 330, st), mv]), low = linLow(R0, st, ph, extra.spread, sd);
    const far = armOf(R, "lin", "far", { S: [27, -497], W: [36, -318], bend: -1, pose: "rest", side: 1, patch: { p: [[16, -531], [24, -526], [33, -517], [43, -503], [33, -488], [17, -472], [8, -482], [7, -498], [16, -509]], fill: M.blo, ink: [0, 4] }, ...extra.far }, st.far, st), near = armOf(R, "lin", "near", { patch: { p: [[-14, -531], [-28, -526], [-38, -517], [-46, -503], [-37, -488], [-19, -472], [-9, -482], [-9, -498], [-15, -512]], fill: M.blo, ink: [0, 4] }, S: [-28, -497], W: [62, -474], l: [0.95, 0.8], bend: 1, pose: "stop", side: 1, ang: -74, ...extra.near }, st.near, st);
    const fb = !!(extra.farBack ?? st.farBack);
    return pack(R, fb ? far.arm : "", low.svg + linTop(R, st), fb ? { ...far, arm: "" } : far, near, { headAt: headAt(R, hp), neck: R.T([0, -520]), chest: R.T([0, -450]), waist: R.T([0, -335]), feet: low.F.map((f) => R0.T([f.x, 0])) });
  },
  shield(st) { return LIN.stand(st, { farBack: false, spread: 0.3, near: { S: [-28, -497], W: [-30, -668], l: [0.98, 0.8], bend: -1, pose: "grip", side: 1, ang: -70 }, far: { W: [84, -452], bend: 1, pose: "stop", side: 1, ang: -60 } }); },
  throw(st) {   // u 0 lamp behind the head .. 0.55 it leaves the hand .. 1 follow through
    const u = clamp(st.u ?? 0), a = u < 0.25 ? -ease(u / 0.25) * 0.25 : lerp(-0.25, 1, ease((u - 0.25) / 0.45)), P = [[-62, -652], [-30, -668], [50, -664], [126, -584], [104, -440]], q = clamp((a + 0.25) / 1.25) * 4, i = Math.min(3, Math.floor(q)), W = sample(P, 6)[Math.min(24, Math.round(q * 6))] ?? P[4], v = q * 6 - Math.floor(q * 6), S6 = sample(P, 6), n0 = Math.min(23, Math.floor(q * 6)), Wv = l2(S6[n0], S6[n0 + 1], clamp(q * 6 - n0));
    return LIN.stand({ ...st, step: st.step ?? 0.9 * ease((u - 0.15) / 0.5), lean: (st.lean ?? 0) + lerp(-7, 15, ease((u - 0.2) / 0.5)) }, { spread: 0.3, near: { S: [-26, -497], W: Wv, l: [0.98, 0.8], bend: q < 3 ? -1 : 1, pose: "grip", side: 1, to2: "open", u: ease((u - 0.5) / 0.12) }, far: { W: [lerp(84, 40, ease(u * 1.6)), lerp(-452, -400, ease(u * 1.6))], bend: 1, pose: "open", side: 1 } });
  },
  // key-I8, typed in key px: she leans at his shoulder from the left, one arm forward
  behind(st) {
    const U = 275, org = [225, 590], hp = [250, 450]; st = placed(U, org, hp, st); const R = rig(U, org, st, [chestW(150, 760, 190, st), rotW(110, 1080, 520, st.lean ?? 0)]);
    const sk = skirtOf(R, [[40, 860, 1], [6, 940], [-26, 1060], [-40, 1300, 1], [330, 1300, 1], [280, 1000], [215, 880, 1]], [[[60, 900], [30, 1040], [10, 1290]], [[100, 940], [80, 1100], [70, 1290]], [[140, 960], [130, 1100], [130, 1290]]]);
    let s = sk + neckOf(R, [[196, 520], [200, 556], [190, 574], [222, 600], [244, 612], [262, 584], [262, 540]], [[196, 520], [202, 560], [236, 580], [262, 574], [264, 520]]);
    s += blouse(R, [[196, 552, 1], [150, 556], [100, 574], [64, 616], [42, 690], [34, 780], [44, 850], [30, 905, 1], [130, 930], [240, 960, 1], [262, 800], [282, 680], [276, 625], [250, 612, 1], [220, 590]], twigs(R, [[[36, 706], [90, 680], [130, 640]], [[150, 740], [190, 690], [236, 650]]]) + fl(R, [[108, 610, 19, 0], [66, 672, 20, 20], [122, 664, 17, 50], [92, 700, 15, 10], [206, 676, 16, 30], [172, 760, 17, 0], [226, 740, 14, 40]]) + R.flat([[200, 700], [160, 800], [170, 960], [290, 960], [290, 640]], M.bloD, 0.7) + redOver(R, st.paper?.body ?? 0, 60, 260, 540, 960));
    s += form(R, [[193, 545, 1], [190, 572], [222, 604], [241, 628, 1], [249, 606], [226, 588], [204, 562]], M.blo, M.bloD, piping(R, [[196, 552], [218, 584], [244, 604]]), { w: R.w * 0.85, sh: 0.02 }) + knot(R, 232, 632);
    const near = armOf(R, "lin", "near", { S: [92, 668], W: [214, 946], l: [0.84, 0.56], bend: 1, pose: "lay", side: 1, ang: 4, fore: 0.75 }, st.near, st), far = armOf(R, "lin", "far", { S: [262, 670], W: [330, 700], pose: "rest", hide: true }, st.far, st);
    return pack(R, "", s, far, { ...near, top: true }, { headAt: headAt(R, hp, { yaw: 28, pitch: 2, roll: -20 }), neck: R.T([225, 590]), chest: R.T([170, 740]) });
  },
};
export const LIN_POSES = Object.keys(LIN);
export function linBody(pose, st) { const f = LIN[pose]; if (!f) throw new Error(`linBody: no pose "${pose}" (have ${LIN_POSES.join(", ")})`); return f(st); }

// =====================================================================================================================================
// THE TWO TOGETHER
// =====================================================================================================================================
const headOf = (fn, at, o = {}, st = {}) => fn({ t: st.t ?? 0, light: st.light, rim: st.rim, ...at, ...o, x: at.x + (o.dx ?? 0), y: at.y + (o.dy ?? 0), roll: at.roll + (o.droll ?? 0) });
const person = (b, h, hands = true) => h.back + b.back + b.front + h.front + (hands ? b.handsUnder + b.hands : "");
const base = (o) => ({ k: o.k, t: o.t ?? 0, light: o.light, rim: o.rim });

// key-I4, typed in key px (U 160). She throws herself at him: u 0 a step away with open arms .. 1 closed
export function duoHug(o) {
  const U = 160, hp = [160, 605], u = clamp(o.u ?? 1), c = back(u), near = ease(u * 1.25), br = { ...base(o), seed: 1 }, away = (1 - c) * 62, sw = o.sway ?? 0;
  const st = { ...br, x: o.x, y: o.y }, S = rotW(110, 1500, 900, sw), RJ = rig(U, hp, st, [chestW(110, 820, 130, st), rotW(100, 1100, 420, lerp(-3, 0, c)), S]), RL = rig(U, hp, st, [chestW(225, 900, 120, st), rotW(230, 1100, 420, lerp(3, 0, c)), ([x, y]) => [x + away, y], S]);
  // him: trousers, vest, neck, collar
  let j = trou(RJ, [[42, 1080, 1], [38, 1300], [34, 1680, 1], [160, 1680, 1], [172, 1300], [170, 1080, 1]], RJ.line([[104, 1100], [102, 1300], [100, 1660]], RJ.w * 0.6, { col: M.trouD }) + RJ.flat([[150, 1090], [140, 1300], [140, 1680], [190, 1680], [190, 1090]], M.trouD, 0.8));
  j += cloth(RJ, [[73, 699, 1], [50, 738], [36, 790], [33, 850], [43, 920], [52, 985], [47, 1040], [32, 1083, 1], [84, 1100], [146, 1106, 1], [185, 1080], [205, 940], [204, 860], [192, 800], [168, 755], [130, 722]], RJ.flat([[170, 760], [160, 860], [150, 1000], [120, 1110], [230, 1110], [230, 780]], M.vestD, 0.85) + vline(RJ, [[60, 1000], [66, 1040], [62, 1090]], 0.6) + vline(RJ, [[108, 1040], [110, 1070], [106, 1100]], 0.5));
  j += neckOf(RJ, [[104, 630], [94, 664], [86, 684], [110, 704], [140, 730], [150, 716], [158, 690], [160, 640]], [[118, 640], [122, 668], [142, 690], [160, 690], [166, 640]]);
  j += collar(RJ, [[[80, 675, 1], [72, 696, 1], [104, 710], [136, 744, 1], [142, 720], [112, 694]], [[142, 712, 1], [136, 744, 1], [154, 760], [164, 744, 1], [154, 722]]]);
  const hJ = headOf(HD.junHead, headAt(RJ, hp, { yaw: lerp(26, 32, c), pitch: 6, roll: lerp(10, 23, c) }), { expr: "bliss", ...o.jun }, br);
  // her: skirt, blouse from the side and behind, collar
  const RS = rig(U, hp, { ...st, sway: (1 - c) * 1.2 - (o.lag ?? 0) }, [swayW(1090, 500, { ...st, sway: (1 - c) * 1.2 + (o.lag ?? 0) }), ([x, y]) => [x + away, y], S]);
  let l = skirtOf(RS, [[146, 1078, 1], [138, 1250], [128, 1640, 1], [230, 1656], [356, 1636, 1], [326, 1250], [290, 1062, 1]], [[[180, 1096], [172, 1300], [166, 1650]], [[205, 1098], [204, 1300], [206, 1650]], [[232, 1096], [240, 1300], [250, 1650]], [[256, 1090], [276, 1300], [298, 1650]], [[276, 1084], [302, 1300], [330, 1645]]]);
  l += neckOf(RL, [[212, 760], [216, 800], [224, 822], [262, 816], [262, 790], [256, 750]], [[210, 750], [214, 796], [240, 800], [264, 786], [262, 740]]);
  l += blouse(RL, [[222, 818, 1], [198, 834], [180, 876], [170, 930], [158, 1010], [145, 1094, 1], [196, 1100], [250, 1092], [293, 1070, 1], [278, 1030], [284, 960], [295, 895], [294, 852], [283, 828], [264, 811, 1]], fl(RL, [[212, 846, 14, 0], [252, 832, 12, 30], [237, 873, 12, 50], [262, 935, 12, 10], [190, 1040, 11, 0], [208, 1053, 12, 30], [247, 1060, 9, 50], [281, 1056, 9, 0], [172, 1084, 10, 20]]) + RL.flat([[178, 890], [196, 960], [180, 1040], [175, 1110], [130, 1110], [150, 960]], M.bloD, 0.85) + redOver(RL, o.linBody?.paper?.body ?? 0, 190, 290, 800, 1110) + RL.line([[200, 1046], [200, 1074], [201, 1100]], RL.w * 0.7, { a: 0.3, b: 0 }));
  l += form(RL, [[224, 797, 1], [221, 820, 1], [244, 818], [266, 813, 1], [263, 789, 1], [242, 796]], M.blo, M.bloD, piping(RL, [[224, 801], [243, 800], [263, 793]]), { w: RL.w * 0.85, sh: 0.02 });
  const hL = headOf(HD.linHead, headAt(RL, [lerp(214, 206, c), lerp(700, 724, c)], { yaw: lerp(-32, -28, c), pitch: 4, roll: lerp(-8, -24, c) }), { expr: "bliss", braid: { side: "front", shoulder: "right" }, ...o.lin }, br);
  // his arm round her back, her hand on his arm (the ring shows)
  const aJ = armOf(RJ, "jun", "near", { S: [106, 786], W: [106, 1010] }, { l: [1.18, 0.86], bend: 1, side: 1, pose: "open", to2: "flat", u: near, wrist: l2(RJ.T([205, 1035]), RL.T([232, 985]), near), ang: lerp(20, -4, near), roll: 0.24, ...o.junBody?.near }, {});
  const aL = armOf(RL, "lin", "near", { S: [222, 866], W: [128, 896] }, { l: [0.72, 0.68], bend: -1, side: 1, pose: "open", to2: "flat", u: near, wrist: l2(RL.T([120, 830]), RJ.T([134, 888]), near), ang: lerp(-160, -116, near), ring: o.ring ?? true, glint: o.glint, ...o.linBody?.near }, o.linBody ?? {});
  const svg = hJ.back + hL.back + j + hJ.front + l + aJ.arm + aJ.under + aJ.over + hL.front + aL.arm + aL.under + aL.over;
  return { svg, at: { ring: aL.at?.ringBase, handL: aL.at, handJ: aJ.at }, headJ: hJ.at, headL: hL.at };
}
export function duoPropose(o) {
  const k = o.k, b0 = { ...base(o), seed: 1 }, g = ease(o.give ?? 0), bj = junBody("kneel", { ...b0, head: [o.x, o.y], u: o.u ?? 1, ...o.junBody }), kl = o.woman?.[2] ?? k, gap = o.gap ?? 2.35 * k;
  const lx = o.woman?.[0] ?? o.x + gap, ly = o.woman?.[1] ?? o.y + (1125 - 588) / 145 * k - 5.83 * kl, st = { ...b0, seed: 2.3, k: kl, flip: true, head: [lx, ly], lean: 6 * g, ...o.linBody }, r = bj.at.near.grip, f0 = linBody("bust", { ...st, head: [lx, ly], near: { hide: true }, far: { hide: true } }), m = [lx - 0.14 * kl, ly + 0.36 * kl];
  const bl = linBody("stand", { ...st, near: { pose: "flat", to2: "rest", u: g, wrist: l2([m[0] + 0.24 * kl, m[1] + 0.36 * kl], [r[0] + 0.62 * kl, r[1] + 0.02 * kl], g), ang: lerp(-112, -178, g), side: -1, bend: 1, top: true, l: [lerp(0.44, 1.02, g), lerp(0.64, 0.8, g)], fore: lerp(0.55, 1, g) }, far: { pose: "flat", wrist: [m[0] + 0.02 * kl, m[1] + 0.42 * kl + g * 0.5 * kl], ang: lerp(-72, -60, g), side: 1, bend: -1, l: [0.46, 0.64], fore: 0.55 }, ...o.linBody });
  const hJ = headOf(HD.junHead, bj.at.headAt, { expr: "love", ...o.jun }, b0), hL = headOf(HD.linHead, { ...bl.at.headAt, pitch: 16 }, { expr: "joy", braid: { side: "front" }, ...o.lin }, b0); void f0;
  return { svg: person(bl, hL) + person(bj, hJ), at: { ring: r, lin: bl.at, jun: bj.at }, headJ: hJ.at, headL: hL.at };
}
// his back to us; her face over his shoulder, both arms round him with the hands on his back
export function duoBack(o) {
  const k = o.k, b0 = { ...base(o), seed: 1 }, sw = o.sway ?? 0, bj = junBody("back", { ...b0, head: [o.x, o.y], lean: sw, far: { bend: -1 }, ...o.junBody }), T = (x, y) => { const a = sw * D, ox = o.x, oy = o.y + 2.67 * k, dx = x * k, dy = (y - 2.0) * k; return [ox + dx * Math.cos(a) - dy * Math.sin(a), oy + dx * Math.sin(a) + dy * Math.cos(a)]; };
  const kl = k * 0.95, h0 = T(0.5, -0.54), bl = linBody("bust", { ...b0, seed: 2, k: kl, flip: true, head: h0, near: { hide: true }, far: { hide: true }, ...o.linBody });
  const hJ = headOf(HD.junHead, bj.at.headAt, { expr: "empty", ...o.jun }, b0), hL = headOf(HD.linHead, { x: h0[0], y: h0[1], k: kl, yaw: -20, pitch: 8, roll: -15 + sw }, { expr: "relief", braid: { side: "back" }, ...o.lin }, b0);
  const A = (from, el, wr, pose, side, ang, owner) => { const a = arm({ from, to: wr, elbow: el, who: "lin", k: kl, light: o.light, owner, fore: 0.7, paper: 0, part: "fore" }), h = hand(pose, { x: wr[0], y: wr[1], who: "lin", k: kl, side, ang: ang + sw, fdir: a.dir, stub: a.stub, owner, light: o.light }); return { a: a.svg, h: h.svg, el, wr, at: h.at }; };
  const a1 = A(T(0.55, 0.45), T(0.85, 1.16), T(0.17, 1.3), "flat", -1, 176, "lin.near"), a2 = A(T(-0.5, 0.4), T(-0.84, 0.96), T(-0.2, 0.72), "flat", 1, -18, "lin.far");   // the elbows look out behind his sleeves, the forearms lie on his back
  return { svg: hJ.back + hL.back + bl.back + bl.front + hL.front + bj.back + bj.front + hJ.front + a2.a + a2.h + a1.a + a1.h, at: { hands: [a1.at, a2.at] }, headJ: hJ.at, headL: hL.at };
}
// key-I8: the last frame
export function duoLast(o) {
  const k = o.k, s = k / 295, b0 = { ...base(o), seed: 1 }, lay = ease(o.lay ?? 1), K = (x, y) => [o.x + (x - 430) * s, o.y + (y - 410) * s], bj = junBody("paperSit", { ...b0, head: [o.x, o.y], ...o.junBody });
  const bl = linBody("behind", { ...b0, seed: 2, k: 275 * s, head: K(250, 450), near: { wrist: l2(K(170, 900), K(214, 940), lay), ang: lerp(-24, 5, lay), ...o.linBody?.near }, ...o.linBody });
  const hJ = headOf(HD.junHead, bj.at.headAt, { expr: "empty", paper: 1, from: "neck", ...o.jun }, b0), hL = headOf(HD.linHead, { ...bl.at.headAt, roll: bl.at.headAt.roll }, { expr: "relief", braid: { side: "front" }, ...o.lin }, b0);
  const L = bj.at.burn, e = clamp(o.ember ?? 0), ln = e > 0 ? sample([L[0], L[1], L[2], L[3]], 5).slice(0, Math.max(2, Math.round(e * 16))) : null;
  return { svg: hJ.back + hL.back + bl.back + bl.front + bj.back + bj.front + hJ.front + hL.front + bj.handsUnder + bj.hands + (ln ? PA.ember(ln, { side: -1, t: o.t ?? 0, k: k * 0.5, seed: 4, wide: 0.8, char: 0.5, sparks: 3 }) : "") + bl.hands, at: { burn: L, junHand: bj.at.near, linHand: bl.at.near }, headJ: hJ.at, headL: hL.at };
}
// Mei holds his wrist at o.mei; Lin has both arms round his chest and tears him loose: a first pull, it holds, then he comes free and both stagger back
export function duoTear(o) {
  const k = o.k, u = clamp(o.u ?? 0), b0 = { ...base(o), seed: 1, stride: 0.8 }, hold = ease((u - 0.4) / 0.25), ph = -1.5 * ease((u - 0.36) / 0.64), kl = k * 0.97, tug = ease(u / 0.38) * (1 - 0.4 * ease((u - 0.4) / 0.3)), lean = -11 * tug - 3 * Math.sin(Math.PI * clamp((u - 0.45) / 0.5));
  const root = walkRoot(ph, 0.8) * k, wr = l2(o.mei ?? [o.x + 1.5 * k, o.y + 1.72 * k], [o.x + root + lerp(1.3, 0.95, ease((u - 0.6) / 0.4)) * k, o.y + lerp(1.5, 2.1, ease((u - 0.6) / 0.4)) * k], hold);
  const bj = junBody("standSide", { ...b0, head: [o.x, o.y], step: ph, lean: lean + 3, far: { wrist: wr, pose: "rest", to2: "open", u: hold * 0.7, side: 1, bend: 1 }, near: { wrist: [o.x + root - 0.36 * k, o.y + 2.72 * k], bend: 1, pose: "rest", to2: "open", u: 0.5 }, ...o.junBody });
  const C = bj.at.chest, bl = linBody("stand", { ...b0, seed: 2, k: kl, head: [o.x - 0.72 * k, o.y + 0.26 * k], lean: lean * 0.8, step: ph, near: { hide: true }, far: { hide: true }, ...o.linBody });
  const S1 = [bl.at.neck[0] - 0.02 * k, bl.at.neck[1] + 0.27 * k], a1 = limb({ from: S1, wrist: [C[0] + 0.1 * k, C[1] + 0.14 * k], pose: "flat", ang: -6, side: 1, bend: 1, k: kl, who: "lin", l: [0.78, 0.74], light: o.light, owner: "lin.near", fore: 0.8 });
  const hJ = headOf(HD.junHead, bj.at.headAt, { expr: "startled", ...o.jun }, b0), hL = headOf(HD.linHead, { ...bl.at.headAt, yaw: 30 }, { expr: "rage", braid: { side: "back" }, ...o.lin }, b0);
  return { svg: hL.back + bl.back + bl.front + hJ.back + bj.back + bj.front + hL.front + hJ.front + bj.handsUnder + bj.hands + a1.arm + a1.under + a1.over, at: { wrist: bj.at.far.wrist, jun: bj.at, lin: bl.at }, headJ: hJ.at, headL: hL.at };
}
