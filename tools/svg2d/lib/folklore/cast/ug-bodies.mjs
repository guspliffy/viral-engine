// The Unquiet Grave: THE BODIES of Tom and Nell (P2, 22 Dec 2026). Truth: key-I1, I2 + I3 (mirrored), I6, I7; every torso is a curve typed off them, in 1/100 hh round the head centre.
// ============================== USAGE ==============================
//   import { tomBody, nellBody, TOM_POSES, NELL_POSES } from "./ug-bodies.mjs";      UG.resetIds() + UG.mood(..) first in every frame
//   const b = tomBody(pose, st) | nellBody(pose, st) -> { back, front, handsUnder, hands, at }
//   DRAW ORDER one person: head.back, b.back, b.front, head.front, [b.handsUnder, the held thing or Rose's shoulder,] b.hands.   head = tomHead({ ...b.at.headAt, expr, look, ... })
//   st: { x, y = the plan's anchor (UP.VIEWS.<V>.at.t | .n: head centre), k,      (exceptions: holdHand x, y = the held fingers; sleeveSide x, y = tShoulder)
//         yaw, roll, pitch (of the head; left out = the plan's; lean and pose moves are added), flip (mirror the plan's orientation; never needed in this film), lean deg (+ = toward where he looks; kissBust: 0..1), twist -1..1, sh 0..1 (shoulders up),
//         breath (1 normal, 0 off, 2.5 panting), t, seed, light 1 | -1 (from the right | left), rim: colour | null + rimSide 1 | -1, clay 0..1 (Tom's skin turns to clay), shirtOnly: true (Tom without waistcoat and band; the bed poses do it alone), shawl: true | false (Nell),
//         near, far = what an arm does (near = the arm closer to us): { target: [x, y] SCREEN px, by: "palm" (default) | "lobes" (the fingers, for a mouth) | "grip" | "tip" | "thumb" | "wrist", pose (ug-hands), ang (screen deg of the hand; left out = natural), side, u + to (hand morph),
//                     bend 1 | -1, mix 0..1 (the way from the pose's own hand place to target), top: true (whole arm over the head), hide: true } }.   Everything has a default at the plan's place: tomBody("gate", { ...V.at.t, t, u }) is complete.
//   at: { headAt: { x, y, k, yaw, pitch, roll }, neck, chest, near, far (hand points: wrist, palm, tip, thumb, grip), handL, handR (the person's own side), nearElbow, farElbow, miss: { near, far } px, + what the pose names }
//   TOM (looks screen right)                                                                   0..1 numbers of st, with defaults
//     lieGrave   1, 4     sob (shoulders jerk). The near hand lies in the grass and is part of `front` (Rose's sleeve goes over it)
//     lieCut     5        stroke (any running number: 1 = one stroke of her hair and back); near.target = her hair
//     kissBust   6, 9     lean 0 = drawn back, 1 = head on the plan's anchor (lips a finger from hers); up 0 = lying up on his arms (6), 1 = standing (9)
//     holdHand   7        slip 0..1 (his arm is pulled along)
//     faceBust   8A 12B 16B
//     coatGive   10       u 0 = holds the coat open before his chest, 1 = both hands on her shoulders. far arm in handsUnder (behind her), near arm in hands. near.target / far.target = her shoulders
//     stand      12A      step 0..1 (one step back, to the left)
//     sleeveSide 13       pull 0..1 (Nell drags at the sleeve); at.sleeve = where her fists hold
//     gate       14       u 0..1 gate swings shut, bolt; down 0..1 head hangs, hand stays on the bolt.  far hand: a bar
//     sitGrave   15A      u 0 wipes his eyes, .45 finger before his eyes, 1 hand has dropped
//     crawl      18B      phase 0..2 (two pushes to the left; at.headAt moves with him). lift 0..1 = the near hand raised against her
//     lean       19A      st.breath 2.5 = the chest heaves
//     supper     20       spoon 0..1 (table -> mouth), bread 0..1 (far hand holds it out to Nell), laugh 0..1. at.near.grip = the spoon, at.far.grip = the bread
//     bedTop     21 25 28 u 0 = hand in Rose's, 1 = round Nell's (slides over the quilt). The whole near arm is in hands: draw the quilt before it
//     bedSit     22-24A   clap 0..1 (near hand from the quilt to his own mouth; pass near.target = head.at.mouth)
//     bedLie     24C      on his back, head at the left
//   NELL (looks screen left)
//     lantern    11       u 0..1 lifts it. at.lantern = { x, y } the RING point: hang the lantern there, between handsUnder and hands
//     lanternSide 12A     same, whole figure        holdSleeve 13   wipe 0..1; near / far .target = the sleeve
//     atGate     14       u 0..1 lets go of the bar; cross 0..1 the lantern arm comes across her front (its elbow free); at.lantern (other hand)      walkOff 14   phase (steps), from behind; at.lantern
//     dryEyes    19A      rub (any running number, 1 = one rub to and fro); near.target = Tom's eyes. The lifted hem is in hands
//     supper     20       spoon, bread (takes it), laugh        kneelTop 25 28   near.target = their hands (she bends toward a far one by herself); far hand by her mouth (far: { hide: true } drops it)
//     faceHand   26       u 0..1 the hand comes up on her own mouth (pass near.target = head.at.mouth)
// Pure functions of (t, numbers).
import * as UG from "../../legend-ug-look.mjs";
import { logArm, logLeg } from "../../limbs.mjs";
import { tomHand, nellHand, path, sample } from "./ug-hands.mjs";
const { M, E, clamp, lerp, hash, mix } = UG, D = Math.PI / 180, TAU = Math.PI * 2;
const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : String(q); };
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ss = (a, b, v) => ease((v - a) / (b - a)), over = (u) => { u = clamp(u); return ease(u) + 0.06 * Math.sin(Math.PI * ss(0.55, 1, u)) * (u < 1 ? 1 : 0); };
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), lerpA = (a, b, u) => a + (((b - a + 540) % 360 + 360) % 360 - 180) * u;
const keys = (u, L) => { u = clamp(u); let i = 0; while (i < L.length - 2 && u > L[i + 1][0]) i++; return l2(L[i][1], L[i + 1][1], ease((u - L[i][0]) / (L[i + 1][0] - L[i][0]))); };
const K = (cx, cy, k, m = 1) => (L) => L.map(([x, y, c]) => [(x - cx) / k * 100 * m, (y - cy) / k * 100, ...(c ? [1] : [])]);      // key px -> units
const SIZE = { tom: 0.56, nell: 0.52 }, ARM = { tom: [1.15, 0.9], nell: [1.0, 0.8] };
export const TOM_POSES = [], NELL_POSES = []; const TOM = {}, NELL = {};

// ---------- the rig: units (1/100 hh round the head centre, screen orientation of the plan) -> warps -> screen px
const rotW = (px, py, h, deg) => deg ? ([x, y]) => { const a = deg * D * ss(0, 1, (py - y) / h + 0.15), dx = x - px, dy = y - py, c = Math.cos(a), s = Math.sin(a); return [px + dx * c - dy * s, py + dx * s + dy * c]; } : null;
const shiftW = (dx, dy, y0 = 1e4, h = 1) => dx || dy ? ([x, y]) => { const v = 1 - ss(0, 1, (y - y0) / h); return [x + dx * v, y + dy * v]; } : null;
const chestW = (cx, cy, r, st) => { const t = st.t ?? 0, sd = st.seed ?? 1, B = st.breath ?? 1, sob = st.sob ?? 0, b = B * Math.sin(TAU * t / (B > 1.6 ? 1.15 : 3.5) + sd * 1.7), j = sob * Math.max(0, Math.sin(TAU * t / 0.62 + sd)) ** 3 * (0.5 + 0.5 * Math.sin(TAU * t / 2.7)), up = (st.sh ?? 0) * 0.1 * r, tw = st.twist ?? 0;
  return ([x, y]) => { const v = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r)); return [x + (x - cx) * v * b * 0.014 + tw * 0.07 * r * v, y - (b * 0.018 * r + up + j * 0.075 * r) * v]; }; };
function rig(st, warps = [], who = "tom") {
  const k = st.k, f = st.flip ? -1 : 1, s = k / 100, ws = warps.filter(Boolean), W = (p) => { let q = [p[0], p[1]]; for (const g of ws) q = g(q); return q; }, T = (p) => { const q = W(p); return [st.x + q[0] * s * f, st.y + q[1] * s, ...(p[2] ? [1] : [])]; };
  const R = { k, f, st, who, w: clamp(0.0165 * k, 3.5, 9.5) * (k < 260 ? 1.1 : 1), lt: (st.light ?? 1), T, P: (L) => L.map(T), rot: (p) => { const a = W(p), b = W([p[0], p[1] + 5]); return Math.atan2(a[0] - b[0], b[1] - a[1]) / D; } };
  R.S = (L, w, col) => sliver(R.P(L), w * k, col); R.line = (L, w = 0.55, col) => sliver(R.P(L), R.w * w * 1.5, col ?? E.ink, 0.35); return R;
}
// a cut fold: thin at both ends, fat in the middle (lo = how thin the ends are)
function sliver(P, w, col, lo = 0) {
  const C = P.length > 2 ? sample(P, 4) : sample([P[0], l2(P[0], P[1], 0.5), P[1]], 4), N = C.length, A = [], B = [];
  C.forEach((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(N - 1, i + 1)], l = dist(a, b) || 1, u = i / (N - 1), h = w / 2 * (lo + (1 - lo) * Math.sin(Math.PI * u) ** 0.8), nx = (a[1] - b[1]) / l * h, ny = (b[0] - a[0]) / l * h; if (i % 2 && i < N - 1) return; A.push([p[0] + nx, p[1] + ny]); B.push([p[0] - nx, p[1] - ny]); });
  return `<path d="${path(A.concat(B.reverse()))}" fill="${col}"/>`;
}
const inkUse = (id, w) => `<g fill="none" stroke="${E.ink}" stroke-linejoin="round"><use href="#${id}" stroke-width="${f1(w)}"/><use href="#${id}" x="${f1(w * 0.18)}" y="${f1(w * 0.22)}" stroke-width="${f1(w)}"/></g>`;
// a painted form: shadow tone, the light tone pushed toward the light, folds on it, a rim of light, the ink. o: sh (depth of the shadow, hh), ink 0, id out
function form(R, L, fill, shade, inside = "", o = {}) {
  const d = path(o.raw ? L : R.P(L)), id = UG.uid("b"), q = (o.sh ?? 0.05) * R.k; if (o.out) o.out.id = id;
  let s = `<path id="${id}" d="${d}" fill="${shade ?? fill}"/><clipPath id="${id}c"><use href="#${id}"/></clipPath><g clip-path="url(#${id}c)">` + (shade ? `<path transform="translate(${f1(q * R.lt)} ${f1(-q * 0.7)})" d="${d}" fill="${fill}"/>` : "") + inside + rimOf(R, d, o) + `</g>`;
  return s + (o.ink === 0 ? "" : inkUse2(d, id, (o.w ?? 1) * R.w));
}
const inkUse2 = (d, id, w) => `<path d="${d}" fill="none" stroke="${E.ink}" stroke-linejoin="round" stroke-width="${f1(w)}"/><path d="${d}" transform="translate(${f1(w * 0.18)} ${f1(w * 0.22)})" fill="none" stroke="${E.ink}" stroke-linejoin="round" stroke-width="${f1(w)}"/>`;
const rimOf = (R, d, o = {}) => R.st.rim && o.rim !== 0 ? `<path d="${d}M-9000 -9000H9000V9000H-9000Z" fill-rule="evenodd" transform="translate(${f1(-0.028 * R.k * (R.st.rimSide ?? R.lt))} ${f1(0.022 * R.k)})" fill="${R.st.rim}" opacity="0.8"/>` : "";
const skinOf = (R) => { const c = R.who === "tom" ? clamp(R.st.clay ?? 0) : 0; return [mix(M.skin, M.clay, c), mix(M.skinS, M.clayS, c)]; };

// ---------- a limb of cloth: two tapered tubes, one outline (all ink first, then all cloth)
const tubeOf = (A, B, hw, k, c0, c1, bow = 0) => { const l = dist(A, B) || 1, dx = (B[0] - A[0]) / l, dy = (B[1] - A[1]) / l, n = hw.length, L = [], Q = []; const at = (s, o) => { const b = bow * Math.sin(Math.PI * s) * k; return [A[0] + dx * l * s - dy * (o * k + b), A[1] + dy * l * s + dx * (o * k + b)]; };
  hw.forEach((w, i) => { const [a, b] = Array.isArray(w) ? w : [w, w]; L.push(at(i / (n - 1), a)); Q.push(at(i / (n - 1), -b)); });
  const cap = (P, s, c) => { const [v, o] = Array.isArray(c) ? c : [c, 0]; return v === 0 ? [] : [[P[0] + (dx * s * v - dy * o) * k, P[1] + (dy * s * v + dx * o) * k]]; }; if (!c1) { L[n - 1].push(1); Q[n - 1].push(1); }
  return [...L, ...cap(B, 1, c1), ...Q.reverse(), ...cap(A, -1, c0)]; };
function limbShape(R, ds, fill, shade, inside, o = {}) {
  const id = UG.uid("l"), q = (o.sh ?? 0.05) * R.k, g = ds.map((d) => `<path d="${d}"/>`).join(""), w = (o.w ?? 1) * R.w; if (o.out) o.out.id = id;
  return `<defs><g id="${id}">${g}</g></defs><clipPath id="${id}c">${g}</clipPath><g stroke="${E.ink}" stroke-linejoin="round" fill="${E.ink}"><use href="#${id}" stroke-width="${f1(w)}"/><use href="#${id}" x="${f1(w * 0.18)}" y="${f1(w * 0.22)}" stroke-width="${f1(w * 1.1)}"/></g><use href="#${id}" fill="${shade}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${f1(q * R.lt)}" y="${f1(-q * 0.7)}" fill="${fill}"/>${inside}${ds.length === 1 ? rimOf(R, ds[0], o) : ""}</g>`;
}
function ik(S, W, a, b, bend) { const d0 = dist(S, W) || 1, max = (a + b) * 0.992, d = Math.min(d0, max), dx = (W[0] - S[0]) / d0, dy = (W[1] - S[1]) / d0, m = clamp((a * a - b * b + d * d) / (2 * d), -a, a), h = Math.sqrt(Math.max(0, a * a - m * m)); return { E: [S[0] + dx * m - dy * h * bend, S[1] + dy * m + dx * h * bend], W: [S[0] + dx * d, S[1] + dy * d], miss: Math.max(0, d0 - max) }; }
// one arm: d = the pose's own (units), o = the scene's wish (screen px). cloth: "shirt" | "gown". -> { arm, cuff, under, over, at, elbow, miss, top }
function armOf(R, name, d, o = {}) {
  const none = { arm: "", under: "", over: "", at: null, miss: 0 }; if (!d || o.hide || d.hide) return none;
  const k = R.k, who = R.who, F = R.f, S = R.T(d.S), hand = who === "tom" ? tomHand : nellHand, LL = d.l ?? ARM[who], pose = o.pose ?? d.pose ?? "rest", by = o.by ?? d.by ?? "palm", rest = d.px ?? R.T(d.to), tg = o.target ? l2(rest, o.target, o.mix ?? 1) : rest;
  const side = o.side ?? (d.side ?? 1) * F, bend = (o.bend ?? (d.bend ?? 1) * F), nat = o.ang === undefined && d.ang === undefined, sk = skinOf(R);
  let ang = o.ang ?? (d.ang !== undefined ? (F > 0 ? d.ang : 180 - d.ang) : 0), W = tg, r, hd, fd = 0;
  const ho = () => ({ x: W[0], y: W[1], k, ang, side, u: o.u ?? d.u, to: o.to ?? d.to2, ...(who === "tom" ? { clay: R.st.clay ?? 0 } : {}), light: R.lt, rim: R.st.rim ?? undefined, fdir: fd, stub: { len: 0.1 * k }, owner: null });
  for (let i = 0; i < 6; i++) {
    if (by !== "wrist") { const p = hand(pose, ho()).at, q = by === "lobes" ? l2(p.palm, p.tip, 0.5) : p[by] ?? p.palm; W = [tg[0] - (q[0] - p.wrist[0]), tg[1] - (q[1] - p.wrist[1])]; } else W = tg;
    const d0 = dist(S, W) / k, tq = d.taut ? clamp(d.taut * d0 / (LL[0] + LL[1]), 0.42, 1) : 1, a = LL[0] * tq * (d.fix || d.taut ? 1 : lerp(0.76, 1, ss(0.45, 1.55, d0))); r = ik(S, W, a * k, LL[1] * tq * k, bend); r.a = a; if (d.elbow && (d.elMix ?? 1) > 0) { const m = d.elMix ?? 1; r.E = l2(r.E, R.T(d.elbow), m); r.W = l2(r.W, W, m); r.a = Math.min(a, dist(S, r.E) / k); r.miss *= 1 - m; }
    fd = Math.atan2(r.W[1] - r.E[1], r.W[0] - r.E[0]) / D; if (nat) ang = i ? lerpA(ang, fd + (d.bent ?? 0) * F, 0.8) : fd + (d.bent ?? 0) * F;
  }
  W = r.W; const El = r.E; hd = hand(pose, { ...ho(), x: W[0], y: W[1], owner: `${who}.${name}`, touch: o.touch ?? d.touch, holds: o.holds ?? d.holds, cover: o.cover ?? d.cover, big: true });
  // the sleeve
  const c = who === "tom" ? [M.shirt, M.shirtS] : [M.gown, M.gownS], g = d.w ?? (who === "tom" ? 1 : 0.88), crossE = (r.W[0] - S[0]) * (El[1] - S[1]) - (r.W[1] - S[1]) * (El[0] - S[0]), out = (d.elbow ? crossE : bend) > 0 ? 1 : -1, up = [0.17, 0.225, 0.22, 0.2, 0.18].map((v) => v * g), fo = [0.178, 0.188, 0.178, 0.155, 0.122].map((v) => v * g), bag = 0.03 * g;
  const flex = Math.abs(lerpA(0, (Math.atan2(W[1] - El[1], W[0] - El[0]) - Math.atan2(El[1] - S[1], El[0] - S[0])) / D, 1)), cr = ss(12, 70, flex), bg = bag * ss(6, 40, flex), pt = 0.1 * g * out * ss(10, 60, flex) * (1 - 0.85 * ss(80, 140, flex));
  const pick = (L, i, v) => L.map((w, j) => { const e = i.includes(j) ? v : 0; return out > 0 ? [w + e, w] : [w, w + e]; }), dir = Math.atan2(W[1] - El[1], W[0] - El[0]), ux = Math.cos(dir), uy = Math.sin(dir), end = [W[0] - ux * 0.05 * k, W[1] - uy * 0.05 * k];
  const d1 = path(tubeOf(S, El, pick(up, [3, 4], bg * 0.6), k, 0.15 * g, [0.15 * g, pt], 0.02 * out)), d2 = path(tubeOf(El, end, pick(fo, [1, 2], bg), k, [0.15 * g, pt], 0, 0.012 * out));
  const Ud = [(El[0] - S[0]) / (dist(S, El) || 1), (El[1] - S[1]) / (dist(S, El) || 1)], up2 = (s, v) => [lerp(S[0], El[0], s) - Ud[1] * v * k * g * out, lerp(S[1], El[1], s) + Ud[0] * v * k * g * out], fo2 = (s, v) => [lerp(El[0], end[0], s) - uy * v * k * g * out, lerp(El[1], end[1], s) + ux * v * k * g * out];
  const fold = (P, w) => sliver(P, w * k * g, c[1]);
  const crease = () => { const b = [ux - Ud[0], uy - Ud[1]], bl = Math.hypot(b[0], b[1]) || 1, half = Math.max(0.35, Math.cos(flex * D / 2)), q = Math.min(0.19 * g / half, 0.58 * g) * k, at = (v) => [El[0] + b[0] / bl * v, El[1] + b[1] / bl * v], I = at(q + 0.02 * k), J = at(Math.max(-0.02 * k, q - 0.24 * g * k)); return sliver([I, [(I[0] + J[0]) / 2 + (J[1] - I[1]) * 0.1, (I[1] + J[1]) / 2 - (J[0] - I[0]) * 0.1], J], 0.024 * k * cr, E.ink, 0.25); };
  let ins = fold([up2(0.12, -0.06), up2(0.45, -0.1), up2(0.86, -0.02)], 0.035) + fold([fo2(0.98, 0.05), fo2(0.72, 0.09), fo2(0.4, 0.05)], 0.035) + fold([fo2(0.98, -0.05), fo2(0.8, -0.06), fo2(0.6, -0.02)], 0.026);
  if (cr > 0.05) ins += fold([up2(0.93, -0.2), up2(0.9, -0.04), up2(0.78, 0.09)], 0.055 * cr) + fold([fo2(0.1, -0.2), fo2(0.12, -0.03), fo2(0.24, 0.1)], 0.05 * cr) + crease();
  if (d.band) { const [a, b] = d.band === true ? [0.32, 0.51] : d.band, v = [[a, 0.32], [a + 0.025, 0], [a, -0.32], [b, -0.32], [b + 0.025, 0], [b, 0.32]].map(([s, x], i) => up2(s, x)); ins += `<path d="${path(v.map((p, i) => i % 3 === 1 ? p : [...p, 1]))}" fill="${M.band}"/>` + sliver([up2(a + 0.05, -0.12), up2(a + 0.07, 0.02), up2(a + 0.05, 0.14)], 0.018 * k, mix(M.band, M.stoneL, 0.28)); }
  const lid = {}; let arm = limbShape(R, [d1, d2], c[0], c[1], ins, { sh: 0.045, out: lid });
  if (d.seam) { const r0 = 0.235 * k * g, q = R.T(d.seamAt ?? d.S); arm += `<g clip-path="url(#${d.seam}c)"><circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(r0)}" fill="${c[0]}"/></g>`; }
  if (d.flap) { const id = UG.uid("f"), L = d.flap.map((p) => R.T(p)), m = d.edgeN ?? L.length, q = path(L.slice(0, m), false); arm = `<clipPath id="${id}"><path clip-rule="evenodd" d="M-9000 -9000H9000V9000H-9000Z${path(L)}"/></clipPath><g clip-path="url(#${id})">${arm}</g><g clip-path="url(#${lid.id}c)" fill="none"><path clip-path="url(#${id})" d="${q}" stroke="${c[1]}" stroke-width="${f1(0.09 * k)}"/><path d="${q}" stroke="${E.ink}" stroke-width="${f1(R.w * 1.15)}"/></g>`; }
  // cuff over the hand's root
  const cw = 0.135 * g, cl = 0.15 * g, cu = [[-cl, cw + 0.012], [-cl - 0.012, 0], [-cl, -cw - 0.012], [0.03, -cw], [0.045, 0], [0.03, cw]].map(([s, v], i) => [W[0] + ux * s * k - uy * v * k, W[1] + uy * s * k + ux * v * k, ...(i % 3 === 1 ? [] : [1])]), cuff = form(R, cu, c[0], c[1], "", { raw: true, sh: 0.03, w: 0.9, rim: 0 });
  logArm({ owner: `${who}.${name}`, shoulder: S, elbow: El, wrist: W, k: 1, headH: k * 0.9, headW: 0.7 * k, handLen: SIZE[who] * k, sleeveW: 0.45 * k * g, cuff: W, glove: W, side: true, holding: !!(o.holds ?? d.holds), edge: d.edge, fore: r.a / LL[0], deep: r.a < LL[0] * 0.98 });
  const top = o.top ?? d.top; return { arm, cuff, under: hd.under, over: hd.over + cuff, at: hd.at, elbow: El, miss: r.miss, top, dir: fd, W };
}
// a leg: hip, heel point (units), knee by ik; boot on it. o: { l, bend, w, toe (deg of the sole), cloth: [fill, shade], fore }
function legOf(R, name, H, A, o = {}) {
  const k = R.k, h = R.T(H), a = R.T(A), L = o.l ?? [1.55, 1.45], r = ik(h, a, L[0] * k, L[1] * k, (o.bend ?? 1) * R.f), Kn = r.E, c = o.cloth ?? [M.trou, M.trouD], w = o.w ?? 1, dn = (r.W[0] - Kn[0]) / (dist(Kn, r.W) || 1), dv = (r.W[1] - Kn[1]) / (dist(Kn, r.W) || 1);
  const d1 = path(tubeOf(h, Kn, [0.25, 0.265, 0.24, 0.21, 0.19].map((v) => v * w), k, 0.18, 0.16)), d2 = path(tubeOf(Kn, r.W, [0.19, 0.2, 0.185, 0.165, 0.16].map((v) => v * w), k, 0.16, 0));
  const ins = sliver([l2(h, Kn, 0.15), l2(h, Kn, 0.55), l2(h, Kn, 0.95)], 0.03 * k, mix(c[1], E.ink, 0.25)) + sliver([l2(Kn, r.W, 0.08), l2(Kn, r.W, 0.5), l2(Kn, r.W, 0.95)], 0.026 * k, mix(c[1], E.ink, 0.25));
  const boot = bootAt(R, r.W, o.toe ?? 0, 1, [M.boot, mix(M.boot, E.ink, 0.45)], Math.atan2(dv, dn) / D);
  logLeg({ owner: `${R.who}.${name}`, fig: R.who, hip: h, knee: Kn, ankle: r.W, heel: boot.heel, toe: boot.toe, k: 1, headH: 0.9 * k, fwd: [R.f, 0], fore: o.fore ?? 1, planted: !!o.planted, edge: o.edge, pelvis: h });
  return { svg: boot.svg + limbShape(R, [d1, d2], c[0], c[1], ins, { sh: 0.06 }), knee: Kn, ankle: r.W };
}
// a boot in the frame of its sole: ankle at p, sole direction ang (deg screen), shaft goes back up the shin
function bootAt(R, p, ang, sz, c, shin = 90, shaft = 0.2) {
  const k = R.k * sz, F = R.f, a = ang * D, cs = Math.cos(a) * F, sn = Math.sin(a), Q = (x, y) => [p[0] + (x * cs - y * sn * F) * k, p[1] + (x * sn * F * F + y * Math.cos(a)) * k], sx = -Math.cos(shin * D), sy = -Math.sin(shin * D), U = (v, w) => [p[0] + (sx * v - sy * w * F) * k, p[1] + (sy * v + sx * w * F) * k];
  const L = [U(shaft, -0.17), U(shaft, 0.17), Q(0.16, -0.02), Q(0.36, 0.07), Q(0.55, 0.12), Q(0.6, 0.24), [...Q(0.52, 0.3), 1], [...Q(0.1, 0.3), 1], [...Q(0.06, 0.27), 1], [...Q(-0.2, 0.3), 1], Q(-0.21, 0.12), Q(-0.17, 0)];
  const s = form(R, L, c[0], c[1], sliver([Q(-0.2, 0.215), Q(0.2, 0.22), Q(0.6, 0.21)], 0.03 * k, E.ink, 0.6) + sliver([Q(0.16, 0.0), Q(0.24, 0.06), Q(0.2, 0.14)], 0.03 * k, E.ink), { raw: true, sh: 0.04 });
  return { svg: s, heel: Q(-0.2, 0.3), toe: Q(0.58, 0.28) };
}
// ---------- shared pieces of the clothes
const headAt = (R, st, d, p = [0, 0]) => { const q = R.T(p); return { x: q[0], y: q[1], k: R.k, yaw: (st.yaw ?? d.yaw ?? 0) * R.f, pitch: (st.pitch ?? 0) + (st.pitch === undefined ? d.pitch ?? 0 : 0) + (d.dp ?? 0), roll: ((st.roll ?? d.roll ?? 0) + R.rot([p[0], p[1] + 30]) + (d.dr ?? 0)) * R.f }; };
const neckOf = (R, L, sh) => { const c = skinOf(R); return form(R, L, c[0], null, sh ? `<path d="${path(R.P(sh))}" fill="${c[1]}"/>` : ""); };
const vest = (R, L, ins, o) => form(R, L, M.vest, M.vestD, ins, o), shirt = (R, L, ins, o) => form(R, L, M.shirt, M.shirtS, ins, o), gown = (R, L, ins, o) => form(R, L, M.gown, M.gownS, ins, o), trou = (R, L, ins, o) => form(R, L, M.trou, M.trouD, ins, o);
const seamL = (R, L, w = 0.5) => R.line(L, w, mix(M.vestD, E.ink, 0.35)), stitch = (R, L) => `<path d="${path(R.P(L), false)}" fill="none" stroke="${M.vestL}" stroke-width="${f1(R.w * 0.5)}" stroke-dasharray="${f1(R.k * 0.035)} ${f1(R.k * 0.03)}" stroke-linecap="round"/>`;
const button = (R, x, y, r = 3.2) => { const p = R.T([x, y]), q = r * R.k / 100; return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(q * 0.85)}" ry="${f1(q)}" fill="${M.vestD}" stroke="${E.ink}" stroke-width="${f1(R.w * 0.6)}"/><path d="M${f1(p[0] - q * 0.3)} ${f1(p[1] - q * 0.4)}l${f1(q * 0.5)} ${f1(-q * 0.1)}" stroke="${M.vestL}" stroke-width="${f1(R.w * 0.45)}" stroke-linecap="round"/>`; };
const collar = (R, L, line) => form(R, L, mix(M.shirt, "#ffffff", 0.12), M.shirtS, line ? R.line(line, 0.4, M.shirtS) : "", { sh: 0.03 });
function pack(R, o) {      // o: back, body, after (over the near arm), near, far, post / pre (hands layer), farBack: arm behind the torso, at
  const n = o.near ?? { arm: "", under: "", over: "" }, f = o.far ?? { arm: "", under: "", over: "" }, L = R.who === "tom" ? (o.nearIs ?? "R") : (o.nearIs ?? "L");
  const at = { ...o.at, near: n.at, far: f.at, handR: L === "R" ? n.at : f.at, handL: L === "R" ? f.at : n.at, nearElbow: n.elbow, farElbow: f.elbow, miss: { near: n.miss ?? 0, far: f.miss ?? 0 } };
  return { back: (o.back ?? "") + (o.farBack && !f.top ? f.arm : ""), front: o.body + (o.farBack || o.farUnder || f.top ? "" : f.arm) + (n.top ? "" : n.arm) + (o.after ?? ""), handsUnder: (o.farUnder ? f.arm + f.under + f.over : f.under) + n.under, hands: (o.pre ?? "") + (o.farUnder ? "" : (f.top ? f.arm : "") + f.over) + (n.top ? n.arm : "") + n.over + (o.post ?? ""), at };
}
export function tomBody(pose, st) { if (!TOM[pose]) throw new Error(`ug-bodies: tom has no pose "${pose}" (have ${TOM_POSES.join(", ")})`); return TOM[pose]({ k: 300, x: 540, y: 700, ...st }); }
export function nellBody(pose, st) { if (!NELL[pose]) throw new Error(`ug-bodies: nell has no pose "${pose}" (have ${NELL_POSES.join(", ")})`); return NELL[pose]({ k: 250, x: 540, y: 900, ...st }); }
const T_ = (n, f) => { TOM[n] = f; TOM_POSES.push(n); }, N_ = (n, f) => { NELL[n] = f; NELL_POSES.push(n); };

// =================================================================== TOM
// key-I1, typed in its own px
const K1 = K(417, 784, 545);      // = UP.VIEWS.SIDE.at.t
T_("lieGrave", (st) => {
  const R = rig(st, [chestW(-62, 30, 60, { ...st, breath: (st.breath ?? 1) * 0.8 }), rotW(-60, 110, 160, (st.lean ?? 0))]), P = (L) => K1(L);
  const neck = neckOf(R, P([[215, 730], [300, 735], [345, 880], [352, 1000], [318, 1032], [288, 1010], [262, 900], [225, 800]]), P([[300, 880], [352, 960], [352, 1040], [290, 1030], [292, 960]]));
  const body = vest(R, P([[-460, 960], [-220, 800], [-60, 742], [40, 731], [130, 742], [196, 775], [236, 850], [256, 940], [250, 1020], [216, 1090], [150, 1165], [60, 1270], [-200, 1420], [-460, 1420]]), R.S(P([[-60, 780], [70, 768], [150, 800], [205, 900]]), 0.02, M.vestL) + seamL(R, P([[-60, 806], [60, 792], [138, 822], [190, 915], [206, 1010], [180, 1100]]), 0.6) + R.S(P([[-420, 1010], [-250, 900], [-90, 850]]), 0.06, M.vestD));
  const col = collar(R, P([[188, 766], [226, 780], [262, 850], [280, 930], [292, 1022, 1], [256, 1066, 1], [252, 975], [234, 880]]), P([[214, 790], [248, 870], [264, 960]]));
  // the arm he lies on: shoulder, band, elbow in the grass, rolled cuff, forearm along the ground (planted: outside the chest warp)
  const el = shirt(R, P([[-120, 1230], [-40, 1212], [60, 1222], [126, 1254], [168, 1300], [176, 1360], [150, 1420], [60, 1450], [-120, 1450]]), R.S(P([[20, 1262], [80, 1290], [104, 1370], [84, 1430]]), 0.02, E.ink) + R.S(P([[-60, 1250], [10, 1290], [34, 1390]]), 0.04, M.shirtS));
  const S = R.T(K1([[90, 940]])[0]), id = {}, sl = form(R, P([[-90, 930], [-30, 880], [40, 856], [110, 856], [168, 884], [202, 942], [214, 1010], [204, 1080], [176, 1150], [146, 1212], [130, 1262], [60, 1290], [-60, 1270], [-120, 1100]]), M.shirt, M.shirtS,
    R.S(P([[132, 868], [118, 950], [128, 1040]]), 0.05, M.shirtS) + R.S(P([[56, 872], [18, 950], [0, 1030]]), 0.055, M.shirtS) + R.S(P([[190, 940], [186, 1010], [172, 1070]]), 0.035, M.shirtS) + R.S(P([[126, 1190], [96, 1225], [40, 1236]]), 0.05, M.shirtS) + R.S(P([[20, 1160], [10, 1210], [40, 1262]]), 0.04, M.shirtS) +
    `<path d="${path(R.P(P([[-140, 1046, 1], [0, 1052], [100, 1068], [230, 1106, 1], [214, 1190, 1], [120, 1160], [0, 1128], [-140, 1118, 1]])))}" fill="${M.band}"/>` + R.S(P([[10, 1070], [90, 1082], [176, 1110]]), 0.02, mix(M.band, M.stoneL, 0.3)), { out: id });
  const W = R.T(K1([[214, 1378]])[0]), fd = 8, hd = tomHand("rest", { x: W[0], y: W[1], k: R.k * 0.8, ang: R.f > 0 ? fd : 180 - fd, side: R.f, clay: st.clay ?? 0, light: R.lt, rim: st.rim ?? undefined, owner: "tom.near", cover: "lies in the grass under Rose's sleeve" });
  const cuff = shirt(R, P([[96, 1292], [160, 1290], [214, 1316], [238, 1336, 1], [220, 1400], [226, 1446, 1], [150, 1456], [90, 1440], [106, 1370]]), R.S(P([[190, 1310], [176, 1372], [186, 1440]]), 0.022, E.ink) + R.S(P([[130, 1300], [120, 1370], [130, 1440]]), 0.04, M.shirtS));
  logArm({ owner: "tom.near", shoulder: S, elbow: R.T(K1([[40, 1340]])[0]), wrist: W, k: 1, headH: 0.9 * R.k, headW: 0.7 * R.k, handLen: 0.5 * R.k, sleeveW: 0.45 * R.k, cuff: W, glove: W, side: true, fore: 0.8, deep: true });
  const near = { arm: "", under: "", over: "", at: hd.at, elbow: R.T(K1([[40, 1340]])[0]), miss: 0 };
  return pack(R, { body: neck + body + col + hd.under + hd.over + cuff + el + sl, near, at: { headAt: headAt(R, st, { yaw: 90, roll: 37 }), neck: R.T([-28, 45]), chest: R.T([-45, 80]) } });
});
// key-I2 mirrored: he lies on his front along the grass
const K2 = K(510, 400, 175, -1);
T_("lieCut", (st) => {
  const R = rig(st, [chestW(-70, 10, 60, st), rotW(-110, 90, 120, st.lean ?? 0)]), P = K2, g = 118, s = Math.sin(TAU * (st.stroke ?? 0) - Math.PI / 2) * 0.5 + 0.5, q = Math.cos(TAU * (st.stroke ?? 0) - Math.PI / 2);
  const cl = [M.trou, M.trouD], leg = (nm, H, A, toe) => legOf(R, nm, H, A, { bend: 1, l: [1.42, 1.34], w: 0.98, toe, cloth: cl });
  const far = leg("legL", [-200, 40], [-464, 78], 74), nr = leg("legR", [-206, 62], [-474, 92], 78);
  const legs = far.svg + nr.svg + trou(R, [[-176, 14], [-206, 16], [-250, 34], [-276, 62], [-262, 96], [-220, 104], [-186, 98], [-170, 60]], "", {});
  const neck = neckOf(R, P([[560, 368], [600, 366], [625, 400], [620, 450], [590, 462], [560, 440]]), P([[590, 420], [625, 420], [625, 470], [560, 460]]));
  const body = vest(R, [[-50, -22], [-70, -32], [-104, -33], [-140, -22], [-178, 2], [-206, 20], [-212, 60], [-200, 96], [-160, 104], [-118, 104], [-80, 92], [-56, 66], [-44, 34], [-42, 0]], seamL(R, [[-58, -20], [-72, 20], [-70, 60], [-96, 92]], 0.6) + R.S([[-110, -20], [-160, 6], [-196, 34]], 0.03, M.vestL) + R.S([[-120, 70], [-160, 74], [-200, 66]], 0.05, M.vestD) + seamL(R, [[-170, 6], [-178, 50], [-168, 96]], 0.5));
  const col = collar(R, P([[592, 352], [616, 350], [632, 400], [628, 462, 1], [606, 478, 1], [606, 420]]));
  const near = armOf(R, "near", { S: [-84, 6], to: [82 + 14 * s, 76 + 24 * s - 7 * q], pose: "stroke", ang: 6 + 22 * s, side: 1, bend: 1, band: [0.36, 0.62], touch: { id: "rose", at: [0, 0] } }, st.near);
  return pack(R, { back: legs, body: neck + body + col, near: { ...near, top: true }, at: { headAt: headAt(R, st, { yaw: 84, roll: 40 }), neck: R.T([-50, 20]), chest: R.T([-60, 70]) } });
});
// side view, standing: key-I3 mirrored
const VEST_S = [[-14, 70], [-32, 79], [-49, 102], [-56, 138], [-53, 180], [-47, 222], [-45, 250, 1], [-8, 241], [27, 254, 1], [36, 208], [41, 172], [36, 128], [23, 92], [8, 74]];
const neckS = (R) => neckOf(R, [[-27, 10], [12, 22], [15, 58], [19, 80], [-6, 86], [-27, 66]], [[-14, 40], [14, 34], [16, 60], [-2, 58]]);
const collarS = (R) => collar(R, [[-29, 56], [-8, 62], [12, 72], [24, 90, 1], [10, 97, 1], [-8, 84], [-28, 73]], [[-22, 66], [0, 74], [12, 84]]);
const sideTorso = (R, only) => shirt(R, [[0, 74], [22, 82], [38, 116], [46, 165], [42, 206], [32, 236], [-10, 238], [-10, 90]], R.S([[30, 110], [36, 150], [32, 200]], 0.03, M.shirtS)) + (only ? "" : vest(R, VEST_S, seamL(R, [[-20, 82], [-28, 130], [-24, 190], [-28, 244]], 0.5) + stitch(R, [[13, 84], [28, 126], [32, 172], [27, 206], [20, 245]]) + R.S([[-46, 230], [-20, 205], [8, 200]], 0.045, M.vestD) + R.S([[6, 230], [16, 190], [12, 150]], 0.04, M.vestD) + [118, 142, 166, 190, 214].map((y, i) => button(R, [27, 32, 34, 31, 27][i], y, 2.6)).join("") + seamL(R, [[-4, 206], [10, 210], [22, 206]], 0.6)));
T_("stand", (st) => {
  const e = ease(st.step ?? 0), dx = -34 * e, R = rig(st, [chestW(-10, 130, 70, st), rotW(-8, 250, 170, (st.lean ?? 0) - 4 * Math.sin(Math.PI * e)), shiftW(dx, 3 * Math.sin(Math.PI * e))]);
  const lift = Math.sin(Math.PI * clamp(e * 1.0)), leg = (n, h, a, o = {}) => legOf(R, n, [h, 258], [a - dx * (o.stay ?? 0), 572 - (o.up ?? 0)], { bend: -1, planted: !o.up, toe: 0 });
  const far = leg("legL", 6, 12, { stay: 1 - ss(0.5, 1, e) }), nr = leg("legR", -12, -10, { up: 9 * lift, stay: 1 - ss(0, 0.8, e) });
  const hips = trou(R, [[-46, 236], [-8, 232], [29, 240], [32, 275], [24, 300], [-12, 304], [-44, 296], [-50, 268]], "", { ink: 0, rim: 0 });
  const farA = armOf(R, "far", { S: [14, 112], to: [30, 336], ang: 88, side: 1, bend: 1, pose: "rest", by: "tip" }, st.far), near = armOf(R, "near", { S: [-20, 116], to: [-22, 362], ang: 86, side: 1, bend: 1, pose: "rest", by: "tip", band: true }, st.near);
  return pack(R, { back: far.svg + nr.svg, farBack: true, body: hips + neckS(R) + sideTorso(R, st.shirtOnly) + collarS(R), near, far: farA, at: { headAt: headAt(R, st, { yaw: 88 }), neck: R.T([-4, 60]), chest: R.T([30, 140]) } });
});
T_("kissBust", (st) => {
  const up = clamp(st.up ?? 1), l = st.lean ?? 1, e = 1 - l, R = rig(st, [chestW(-20, 130, 70, st), rotW(-20, 270, 190, 7 * l - 6), shiftW(-26 * e, -4 * e, 40, 210)]), hd = [0, 0];
  let body, near, far;
  if (up > 0.5) { body = neckS(R) + sideTorso(R, st.shirtOnly) + collarS(R); near = armOf(R, "near", { S: [-22, 116], to: [-14, 360], ang: 80, by: "tip", bend: 1, band: true }, st.near); far = armOf(R, "far", { S: [14, 112], to: [36, 336], ang: 84, by: "tip", bend: 1 }, st.far); }
  else {      // up on his arms: the back runs away to the left, the shoulder is pushed up toward the ear
    body = neckOf(R, [[-34, 6], [10, 20], [16, 56], [20, 88], [-8, 92], [-34, 62]], [[-12, 40], [14, 34], [18, 64], [0, 60]]) + shirt(R, [[-6, 70], [24, 82], [32, 120], [22, 170], [-8, 220], [-60, 250], [-60, 100]], R.S([[22, 100], [20, 140], [0, 190]], 0.035, M.shirtS)) +
      vest(R, [[-300, 104], [-200, 62], [-120, 46], [-60, 48], [-24, 62], [2, 78], [18, 100], [22, 134], [8, 180], [-30, 226], [-100, 262], [-200, 282], [-300, 290]], R.S([[-210, 84], [-120, 66], [-50, 68]], 0.025, M.vestL) + stitch(R, [[-2, 84], [12, 112], [10, 142], [-8, 184], [-44, 222]]) + R.S([[-280, 190], [-190, 205], [-90, 200]], 0.07, M.vestD) + seamL(R, [[-20, 72], [-10, 120], [-26, 180], [-70, 226]], 0.55) + button(R, 3, 122) + button(R, -4, 158)) +
      collar(R, [[-37, 46], [-14, 56], [10, 72], [23, 98, 1], [6, 108, 1], [-12, 90], [-36, 68]], [[-28, 60], [-2, 74], [10, 90]]);
    near = armOf(R, "near", { S: [-50, 108], to: [-20, 316], pose: "rest", ang: 62, by: "palm", bend: 1, band: [0.4, 0.64] }, st.near); far = armOf(R, "far", { S: [8, 118], to: [30, 300], pose: "rest", ang: 62, bend: 1 }, st.far);
  }
  return pack(R, { body, near, far, farBack: true, at: { headAt: headAt(R, st, { yaw: 90, dp: -5 * e }, hd), neck: R.T([-6, 60]), chest: R.T([26, 130]) } });
});
T_("holdHand", (st) => {
  const s = ease(st.slip ?? 0), R = rig({ ...st }, []), tg = [6 * s, 5 * s];
  const near = armOf(R, "near", { S: [-150, 172], to: tg, pose: "hold", ang: -38, by: "grip", side: 1, bend: -1, l: [1.15, 0.96], band: true, edge: true, fix: true, holds: "rose.hand", touch: { id: "rose", at: [st.x, st.y] } }, st.near);
  return pack(R, { body: "", near: { ...near, top: true }, at: { headAt: null } });
});
// front, shoulders
T_("faceBust", (st) => {
  const R = rig(st, [chestW(0, 120, 80, st), rotW(0, 260, 200, st.lean ?? 0)]), v = {};
  const neck = neckOf(R, [[-27, 14], [26, 14], [28, 52], [40, 84], [24, 124], [6, 146], [-14, 124], [-26, 88], [-28, 56]], [[-30, 36], [26, 40], [30, 58], [6, 66], [-26, 56]]);
  const sh = shirt(R, [[-26, 66], [-10, 100], [6, 128], [26, 98], [34, 66], [56, 84], [66, 120], [70, 260], [-60, 260], [-56, 120], [-44, 84]], R.S([[-4, 130], [-8, 170], [-4, 230]], 0.03, M.shirtS) + R.S([[16, 128], [24, 170], [20, 220]], 0.03, M.shirtS) + R.line([[5, 126], [7, 180], [5, 250]], 0.6), { out: v });
  const V = (m, L) => L.map(([x, y, c]) => [6 + m * x, y, ...(c ? [1] : [])]), half = (m) => vest(R, V(m, [[34, 68], [54, 74], [76, 88], [86, 112], [80, 150], [76, 200], [76, 280], [4, 280, 1], [3, 206, 1], [18, 160], [32, 110]]), stitch(R, V(m, [[40, 76], [38, 112], [24, 160], [10, 206], [9, 270]])) + R.S(V(m, [[70, 100], [62, 150], [66, 220]]), 0.05, M.vestD) + seamL(R, V(m, [[62, 82], [68, 110], [62, 150], [60, 200]]), 0.4));
  const only = st.shirtOnly, col = (m) => collar(R, V(m, [[20, 58], [32, 60], [38, 74], [30, 104, 1], [8, 128, 1], [8, 112], [18, 88]]), V(m, [[30, 72], [24, 96], [12, 114]]));
  const near = armOf(R, "near", { S: [-80, 122], to: [-92, 366], ang: 90, by: "tip", bend: 1, band: true }, st.near), far = armOf(R, "far", { S: [90, 122], to: [100, 366], ang: 90, by: "tip", side: -1, bend: -1 }, st.far);
  return pack(R, { body: neck + sh + (only ? "" : half(-1) + half(1) + button(R, 1, 222) + button(R, 1, 252)) + col(1) + col(-1), near, far, at: { headAt: headAt(R, st, { yaw: 18 }), neck: R.T([4, 70]), chest: R.T([4, 150]) } });
});
// 3/4 to the right, standing or sitting: the torso of coatGive, gate, lean, supper
function half34(R, st, o = {}) {
  const neck = neckOf(R, [[-27, 12], [16, 24], [20, 60], [30, 84], [28, 120], [18, 148], [0, 120], [-14, 88], [-28, 60]], [[-26, 38], [16, 40], [22, 62], [6, 66], [-20, 54]]);
  const sh = shirt(R, [[-20, 66], [0, 98], [18, 134], [28, 104], [28, 72], [44, 90], [54, 130], [50, o.only ? 262 : 236], [-36, o.only ? 262 : 240], [-50, 90]], R.S([[12, 118], [16, 160], [14, 230]], 0.03, M.shirtS) + R.S([[30, 110], [36, 160], [30, 220]], 0.03, M.shirtS) + (o.only ? R.S([[-40, 130], [-20, 180], [-30, 240]], 0.05, M.shirtS) + R.S([[-46, 200], [-14, 214], [6, 250]], 0.035, M.shirtS) : "") + R.line([[18, 132], [22, 190], [19, 258]], 0.6), { out: o.out });
  const nr = vest(R, [[-26, 66], [-46, 78], [-64, 98], [-70, 130], [-67, 172], [-61, 220], [-60, 254, 1], [-20, 264], [16, 268, 1], [20, 200], [17, 138, 1], [4, 106], [-12, 78]], stitch(R, [[-16, 80], [-2, 108], [11, 142], [14, 200], [10, 260]]) + R.S([[-62, 236], [-40, 214], [-10, 208]], 0.045, M.vestD) + R.S([[-52, 110], [-46, 160], [-54, 210]], 0.055, M.vestD) + seamL(R, [[-34, 212], [-16, 218], [2, 212]], 0.6) + seamL(R, [[-38, 80], [-44, 120], [-38, 190], [-42, 256]], 0.4) + [152, 178, 204, 230].map((y) => button(R, 14 + (y > 200 ? 0 : 1), y, 2.9)).join(""));
  const fr = vest(R, [[30, 74], [42, 84], [53, 104], [57, 140], [56, 190], [51, 246, 1], [30, 262], [18, 266, 1], [21, 200], [18, 140, 1], [28, 110]], stitch(R, [[33, 84], [32, 114], [24, 142], [26, 200]]) + R.S([[50, 130], [46, 180], [48, 230]], 0.04, M.vestD));
  const col = collar(R, [[-29, 54], [-20, 58], [-8, 78], [6, 104], [17, 132, 1], [-2, 124, 1], [-16, 98], [-30, 72]], [[-22, 70], [-6, 96], [6, 116]]) + collar(R, [[20, 60], [28, 66], [31, 86], [28, 118, 1], [18, 132, 1], [18, 108], [22, 84]]);
  return neck + sh + (o.only ? "" : fr + nr) + col;
}
const hips34 = (R) => trou(R, [[-60, 240], [-10, 250], [52, 236], [58, 290], [60, 360], [58, 480], [14, 480], [4, 330, 1], [-6, 480], [-62, 480], [-66, 350]], R.S([[4, 270], [2, 310], [4, 340]], 0.03, E.ink) + R.S([[-40, 280], [-44, 360], [-38, 460]], 0.05, M.trouD));
T_("coatGive", (st) => {
  const u = ease(st.u ?? 1), R = rig(st, [chestW(-6, 130, 80, st), rotW(-6, 260, 200, (st.lean ?? 0) + 5 * u)]);
  const near = armOf(R, "near", { S: [-54, 116], to: [lerp(70, 106, u), lerp(176, 96, over(u)) - 26 * Math.sin(Math.PI * u)], pose: "stroke", ang: lerp(-10, 14, u), side: 1, bend: 1, taut: 1.14, band: true, touch: { id: "rose", at: [0, 0] } }, st.near), far = armOf(R, "far", { S: [42, 108], to: [lerp(96, 158, u), lerp(164, 84, over(u)) - 30 * Math.sin(Math.PI * u)], pose: "stroke", ang: 10, side: 1, bend: 1, taut: 1.14, touch: { id: "rose", at: [0, 0] } }, st.far);
  return pack(R, { back: hips34(R), body: half34(R, st), near: { ...near, top: true }, far, farUnder: true, at: { headAt: headAt(R, st, { yaw: 52 }), neck: R.T([0, 70]), chest: R.T([15, 150]) }, ...{} });
});
T_("gate", (st) => {
  const u = over(st.u ?? 1), dn = ease(st.down ?? 0), R = rig(st, [chestW(-6, 130, 80, st), shiftW(7 * dn, 13 * dn, 30, 60), rotW(-6, 280, 200, (st.lean ?? 0) + 7 * Math.sin(Math.PI * clamp(st.u ?? 1)) + 3 * dn)]);
  const near = armOf(R, "near", { S: [-54, 116], to: [lerp(52, 76, u), lerp(96, 106, u)], pose: "grip", by: "grip", ang: -6, side: 1, bend: 1, band: true, holds: "bolt" }, st.near), far = armOf(R, "far", { S: [42, 108], to: [lerp(74, 92, u), lerp(60, 56, u)], pose: "push", ang: -66, side: 1, bend: 1, taut: 1.3, touch: { id: "gate", at: [0, 0] } }, st.far);
  return pack(R, { back: hips34(R), body: half34(R, st), near, far, at: { headAt: headAt(R, st, { yaw: 70, dp: 26 * dn, dr: 6 * dn }), neck: R.T([0, 70]), chest: R.T([15, 150]) } });
});
T_("lean", (st) => {
  const R = rig({ breath: 2.5, ...st }, [chestW(-4, 125, 85, { breath: 2.5, ...st }), rotW(-6, 290, 220, (st.lean ?? 0) - 1)]);
  const near = armOf(R, "near", { S: [-56, 116], to: [-104, 328], pose: "rest", ang: 100, side: -1, bend: 1, taut: 1.03, band: true, touch: { id: "door", at: [0, 0] } }, st.near), far = armOf(R, "far", { S: [44, 110], to: [86, 320], pose: "rest", ang: 80, side: 1, bend: -1, taut: 1.03, touch: { id: "door", at: [0, 0] } }, st.far);
  return pack(R, { back: hips34(R), farBack: true, body: half34(R, st), near, far, at: { headAt: headAt(R, st, { yaw: 34, pitch: 14 }), neck: R.T([0, 70]), chest: R.T([15, 150]) } });
});
T_("supper", (st) => {
  const t = st.t ?? 0, l = st.laugh ?? 0, j = l * Math.abs(Math.sin(TAU * t / 0.44)) , R = rig(st, [chestW(-6, 120, 80, { ...st, sh: (st.sh ?? 0) + 0.25 * l + 0.35 * j }), rotW(-6, 230, 180, (st.lean ?? 0) + 4 - 9 * l)]), sp = over(st.spoon ?? 0), br = over(st.bread ?? 0);
  const near = armOf(R, "near", { S: [-54, 116], to: l2([58, 134], [48, 48], sp), pose: "grip", by: "grip", ang: lerp(-8, -52, sp), side: 1, bend: 1, band: true, holds: "spoon" }, st.near), far = armOf(R, "far", { S: [42, 108], to: l2([92, 138], [150, 98], br), pose: "hold", by: "grip", ang: lerp(12, -14, br), side: 1, bend: 1, taut: 1.16, holds: "bread" }, st.far);
  return pack(R, { body: half34(R, st), far, near, at: { headAt: headAt(R, st, { yaw: 58 }), neck: R.T([0, 70]), chest: R.T([15, 150]) } });
});
T_("sleeveSide", (st) => {
  const p = ease(st.pull ?? 0), R = rig(st, [chestW(-30, 60, 70, st)]);      // x, y = the shoulder
  const body = vest(R, [[-160, -36], [-70, -40], [-24, -22], [6, 10], [10, 60], [0, 110], [-8, 150, 1], [-60, 160], [-160, 160]], seamL(R, [[-30, -20], [-24, 40], [-30, 100], [-34, 154]], 0.5) + R.S([[-90, 100], [-50, 84], [-6, 92]], 0.05, M.vestD)) + trou(R, [[-160, 146], [-60, 150], [-6, 142], [0, 200], [2, 280], [0, 380], [-160, 380]], R.S([[-20, 170], [-24, 240], [-16, 350]], 0.06, M.trouD));
  const near = armOf(R, "near", { S: [-6, 6], to: [44 + 12 * p, 232 - 8 * p], pose: "rest", ang: 82, by: "tip", side: 1, bend: 1, band: true }, st.near), a = near.elbow ? l2(near.elbow, near.W, 0.62) : null;
  return pack(R, { back: body.slice(0, 0), body, near, at: { headAt: null, sleeve: a, chest: R.T([-40, 60]) } });
});
T_("sitGrave", (st) => {
  const u = st.u ?? 0, w = (1 - ss(0.2, 0.36, u)) * Math.sin(TAU * (st.t ?? 0) / 0.7) * 5, R = rig(st, [chestW(-50, 70, 60, st), rotW(-130, 130, 150, st.lean ?? 0)]);
  const far = legOf(R, "legL", [-122, 112], [142, 108], { bend: -1, l: [1.45, 1.35], toe: -34 }), nr = legOf(R, "legR", [-132, 118], [122, 116], { bend: -1, l: [1.45, 1.35], toe: -34 });
  const neck = neckOf(R, [[-34, 8], [16, 24], [18, 62], [4, 78], [-26, 70], [-42, 40]], [[-20, 40], [16, 42], [16, 60], [-10, 62]]);
  const sh = shirt(R, [[-6, 60], [20, 66], [28, 96], [10, 126], [-40, 130], [-40, 70]], R.S([[16, 78], [14, 100], [-6, 118]], 0.03, M.shirtS));
  const body = vest(R, [[-30, 42], [-60, 42], [-100, 58], [-138, 88], [-160, 122], [-160, 146], [-110, 150], [-60, 140], [-12, 126], [10, 100], [8, 76], [-10, 58]], seamL(R, [[-40, 50], [-56, 84], [-50, 124]], 0.5) + R.S([[-150, 128], [-110, 116], [-70, 126]], 0.05, M.vestD) + R.S([[-140, 100], [-104, 74], [-64, 58]], 0.025, M.vestL) + button(R, 0, 100) + button(R, -10, 118)) + collar(R, [[-38, 36], [-22, 48], [2, 62], [20, 84, 1], [2, 92, 1], [-20, 74], [-40, 56]]) + collar(R, [[14, 52], [24, 60], [30, 82, 1], [18, 86, 1]]);
  const near = armOf(R, "near", { S: [-52, 82], to: keys(u, [[0, [-4 + w, 6]], [0.24, [-4 + w, 8]], [0.45, [46, 34]], [0.72, [48, 32]], [1, [34, 108]]]), pose: u < 0.34 ? "wipe" : "rest", ang: keys(u, [[0, [-62, 0]], [0.24, [-62, 0]], [0.45, [-74, 0]], [0.72, [-66, 0]], [1, [12, 0]]])[0], side: 1, bend: 1, band: true, top: true, elbow: [-34 + 10 * u, 112] }, st.near), farA = armOf(R, "far", { S: [6, 80], to: [56, 118], pose: "rest", ang: 20, bend: 1, taut: 1.05 }, st.far);
  return pack(R, { back: far.svg, body: neck + sh + body + farA.arm + farA.under + farA.over + nr.svg, near, at: { headAt: headAt(R, st, { yaw: 20, dp: 10 * ss(0.6, 1, u) }), neck: R.T([-10, 60]), chest: R.T([0, 90]), finger: near.at.tip } });
});
T_("crawl", (st) => {
  const g = 155, ph = clamp(st.phase ?? 0, 0, 2), i = Math.min(1, Math.floor(ph)), u = ph - i, D0 = 42, step = (a, b) => -D0 * (i + ss(a, b, u)), X = -D0 * (i + ss(0.22, 0.68, u)), hv = Math.sin(Math.PI * ss(0.22, 0.68, u)), R = rig(st, [chestW(0, 85, 60, { breath: 2.2, ...st }), rotW(120, 150, 190, (st.lean ?? 0) + 4 * hv), shiftW(X, -5 * hv)]);
  const pl = (p) => { const q = R.f; return [st.x + p[0] * R.k / 100 * q, st.y + p[1] * R.k / 100]; }, lf = (a, b) => 16 * Math.sin(Math.PI * ss(a, b, u)), inv = (p) => { const a = pl(p); return a; };
  const leg = (n, H, fx, a, b, toe) => { const L = R.T, R2 = { ...R, T: (p) => p.px ? p.px : L(p) }, foot = { px: pl([fx + step(a, b), 128 - lf(a, b)]) }; return legOf(R2, n, H, foot, { bend: -1, l: [1.5, 1.42], toe: toe - 14 * Math.sin(Math.PI * ss(a, b, u))}); };
  const far = leg("legL", [172, 122], 428, 0.0, 0.2, -26), nr = leg("legR", [180, 132], 356, 0.72, 0.98, -8);
  const neck = neckOf(R, [[-34, 14], [8, 26], [30, 58], [32, 78], [4, 92], [-24, 72], [-38, 42]], [[-10, 42], [14, 38], [32, 62], [10, 66]]), hips = trou(R, [[140, 104], [176, 98], [204, 112], [208, 140], [190, 158], [150, 160], [132, 140]], "", { ink: 0, rim: 0 });
  const body = shirt(R, [[14, 66], [40, 72], [96, 92], [150, 108], [150, 130], [20, 130]], "", {}) + vest(R, [[-30, 58], [-36, 82], [-20, 108], [20, 132], [80, 152], [140, 160], [160, 158, 1], [168, 128], [160, 106, 1], [110, 98], [60, 88], [24, 80], [0, 66]], stitch(R, [[14, 86], [60, 98], [110, 108], [158, 116]]) + R.S([[0, 112], [60, 136], [130, 148]], 0.06, M.vestD) + seamL(R, [[-22, 70], [10, 96], [70, 122], [160, 140]], 0.45) + [40, 70, 100, 130].map((x) => button(R, x, 89 + (x - 40) * 0.16, 2.6)).join("")) + collar(R, [[-40, 44], [-22, 56], [6, 64], [34, 66, 1], [34, 82, 1], [4, 86], [-26, 78], [-42, 60]], [[-30, 58], [-4, 72], [22, 74]]);
  // near arm: the elbow is the prop, planted while he pushes
  const back0 = step(0.72, 0.98), Ex = pl([-66 + back0, g - 50 - 0.6 * lf(0.72, 0.98)]), lift = ease(st.lift ?? 0), W = pl([12 + back0, g - 12 - 0.8 * lf(0.72, 0.98)]);
  let near; if (lift > 0) near = armOf(R, "near", { S: [-6, 84], px: l2(W, R.T([92, 10]), lift), pose: "shake", ang: lerp(10, -62, lift), side: 1, bend: 1, band: true }, st.near); else near = armOf(R, "near", { S: [-6, 84], px: W, by: "wrist", pose: "rest", ang: 8, side: 1, bend: 1, band: true, l: [Math.max(0.36, dist(R.T([-6, 84]), Ex) / R.k), Math.max(0.7, dist(Ex, W) / R.k)], fix: true }, st.near);
  const farA = armOf(R, "far", { S: [16, 80], px: pl([64 + step(0.0, 0.3), g - 10 - 0.7 * lf(0, 0.2)]), by: "wrist", pose: "rest", ang: 12, side: 1, bend: 1, taut: 1.06 }, st.far);
  return pack(R, { back: far.svg + farA.arm + farA.under + farA.over, body: nr.svg + hips + neck + body, near, at: { headAt: headAt(R, st, { yaw: 78, roll: -20 }), neck: R.T([-10, 60]), chest: R.T([40, 90]), heel: nr.ankle } });
});
// key-I7, from above, in his shirt
const K7 = K(215, 585, 205), K7n = K(855, 725, 175), shirtFolds = (R, L) => L.map(([p, w]) => R.S(p, w, M.shirtS)).join("");
T_("bedTop", (st) => {
  const u = st.u ?? 0, R = rig(st, [chestW(0, 110, 80, st)]), o = {}, P = K7;
  const neck = neckOf(R, [[-34, 20], [18, 34], [24, 62], [22, 96], [2, 128], [-18, 104], [-26, 80], [-36, 56]], [[-24, 34], [20, 42], [22, 60], [-8, 58]]);
  const body = shirt(R, [[-36, 54], [-62, 68], [-88, 84], [-100, 116], [-102, 170], [-100, 230], [66, 230], [62, 170], [60, 120], [48, 88], [24, 62], [10, 100], [2, 112], [-12, 96]], shirtFolds(R, [[[[-60, 110], [-54, 150], [-62, 200]], 0.05], [[[36, 100], [30, 150], [38, 210]], 0.05], [[[-20, 130], [-26, 180], [-20, 220]], 0.035]]) + R.line([[1, 112], [4, 160], [2, 220]], 0.6) + R.line([[10, 128], [12, 170], [11, 220]], 0.35, M.shirtS), { out: o });
  const col = collar(R, P([[142, 690], [160, 700], [182, 740], [216, 790, 1], [176, 796, 1], [150, 752], [136, 716]]), P([[156, 716], [172, 748], [190, 778]])) + collar(R, P([[246, 700], [262, 708], [262, 748], [240, 800, 1], [218, 790, 1], [236, 748]]));
  const farA = shirt(R, [[-74, 82], [-98, 86], [-114, 112], [-120, 160], [-118, 240], [-72, 240], [-70, 180], [-72, 130]], shirtFolds(R, [[[[-104, 110], [-106, 150], [-100, 200]], 0.05]]));
  const e = ease(u), arc = Math.sin(Math.PI * e), near = armOf(R, "near", { S: [50, 110], to: [lerp(75, 206, e), lerp(243, 204, e) - 20 * arc], pose: "hold", by: "grip", ang: lerp(70, 34, ss(0, 0.8, u)), side: -1, bend: -1, taut: lerp(1.05, 1.24, e), seam: o.id, top: true, holds: "hand", touch: { id: "rose", at: [0, 0] } }, st.near);
  return pack(R, { nearIs: "L", body: neck + body + farA + col, near, at: { headAt: headAt(R, st, { yaw: 14 }), neck: R.T([0, 70]), chest: R.T([0, 140]) } });
});
T_("bedSit", (st) => {
  const c = clamp(st.clap ?? 1), R = rig(st, [chestW(0, 100, 80, st), rotW(10, 230, 180, st.lean ?? 0)]), o = {}, P = (L) => L.map(([x, y, c]) => [x * 0.93 - 7, y * 0.93 - 2.3, ...(c ? [1] : [])]), p1 = (x, y) => P([[x, y]])[0];
  const neck = neckOf(R, P([[-30, 10], [18, 18], [26, 58], [28, 90], [10, 120], [-10, 96], [-24, 74], [-36, 48]]), P([[-20, 40], [22, 40], [26, 62], [-4, 62]]));
  const body = shirt(R, P([[-34, 42], [-42, 47], [-48, 62], [-46, 110], [-42, 170], [-40, 250], [66, 250], [62, 190], [52, 130], [42, 92], [26, 66], [18, 88], [10, 104], [-8, 82]]), shirtFolds(R, [[[[-34, 90], [-20, 140], [-30, 210]], 0.055], [[[36, 100], [36, 150], [46, 220]], 0.05], [[[-6, 130], [-10, 170], [-4, 230]], 0.035]]) + R.line(P([[10, 104], [18, 160], [18, 246]]), 0.6) + R.line(P([[19, 116], [27, 165], [27, 246]]), 0.35, M.shirtS), { out: o });
  const col = collar(R, P([[-37, 38], [-24, 44], [-6, 62], [9, 104, 1], [-10, 100, 1], [-26, 76], [-40, 56]]), [[-28, 52], [-12, 72], [0, 92]]) + collar(R, P([[18, 56], [28, 60], [34, 80], [24, 106, 1], [10, 104, 1], [20, 82]]));
  const farA = shirt(R, P([[34, 72], [52, 86], [66, 124], [78, 180], [92, 250], [50, 250], [42, 180]]), shirtFolds(R, [[[[56, 110], [60, 160], [74, 220]], 0.045]]));
  const m = over(c), near = armOf(R, "near", { S: [-43, 60], to: l2(p1(54, 190), [20, 28], m), pose: "clap", by: "lobes", ang: lerp(20, -60, m), elbow: [lerp(-8, -35, m), 147], elMix: m, side: 1, bend: 1, l: [1.15, 0.95], top: true, touch: { id: "tom", at: [0, 0] } }, { ...(st.near ?? {}), mix: (st.near?.mix ?? 1) * m });
  return pack(R, { body: neck + farA + body + col, near, at: { headAt: headAt(R, st, { yaw: 42 }), neck: R.T([0, 60]), chest: R.T([10, 140]) } });
});
T_("bedLie", (st) => {
  const R = rig(st, [chestW(110, 20, 70, st)]), o = {};
  const neck = neckOf(R, [[14, -26], [50, -30], [76, -26], [90, 0], [80, 34], [40, 34], [16, 28]], [[30, 6], [80, 8], [86, 36], [30, 38]]);
  const body = shirt(R, [[66, -34], [96, -44], [140, -50], [200, -46], [280, -34], [360, -22], [360, 70], [200, 74], [110, 68], [72, 48], [62, 20], [92, 4]], shirtFolds(R, [[[[120, -30], [170, -20], [240, -24]], 0.05], [[[110, 40], [180, 48], [260, 40]], 0.06]]) + R.line([[96, -4], [170, -12], [340, -6]], 0.6), { out: o });
  const col = collar(R, [[60, -36], [76, -34], [96, -14], [104, 6, 1], [84, 8, 1], [66, -14]]) + collar(R, [[58, 34], [72, 42], [92, 34], [104, 8, 1], [84, 6, 1], [66, 22]]);
  const near = armOf(R, "near", { S: [102, 34], to: [300, 40], pose: "rest", ang: 2, side: 1, bend: 1 }, st.near);
  return pack(R, { body: neck + body + col, near, at: { headAt: headAt(R, st, { yaw: 20, roll: -70 }), neck: R.T([60, 0]), chest: R.T([130, 0]) } });
});

// =================================================================== NELL (typed as she stands in the plan: she looks screen left)
const gFold = (R, L) => L.map(([p, w]) => R.S(p, w, M.gownS)).join("");
const nNeck = (R) => neckOf(R, [[-20, 14], [18, 12], [20, 52], [26, 70], [4, 84], [-20, 70], [-18, 50]], [[-20, 36], [18, 34], [20, 56], [-4, 60]]);
// the shawl: green wool with small leaf marks, a dark hem, a fringe that hangs and swings
function shawlOf(R, L, hem, ins = "", o = {}) {
  const k = R.k, id = UG.uid("sw"), q = 0.17 * k, t = R.st.t ?? 0, n = o.n ?? 16, H = sample(R.P(hem), 10), per = H.length - 1, len = (o.len ?? 0.13) * k; let a = "";
  for (let i = 0; i <= n; i++) { const p = H[Math.round(i / n * per)], s = Math.sin(TAU * t / 3.1 + i * 0.5) * 0.015 * k + (R.st.sway ?? 0) * 0.05 * k, l = len * (0.85 + 0.3 * hash(i * 3.1 + 2)); a += `M${f1(p[0])} ${f1(p[1] - 0.02 * k)}q${f1(s * 0.3)} ${f1(l * 0.6)} ${f1(s)} ${f1(l)}`; }
  const fr = `<g fill="none" stroke-linecap="round"><path d="${a}" stroke="${E.ink}" stroke-width="${f1(0.034 * k + R.w * 1.1)}"/><path d="${a}" stroke="${M.shawl}" stroke-width="${f1(0.034 * k)}"/></g>`;
  const o0 = R.T([0, 100]), pat = `<pattern id="${id}" width="${f1(q)}" height="${f1(q * 1.2)}" patternUnits="userSpaceOnUse" patternTransform="translate(${f1(o0[0])} ${f1(o0[1])}) rotate(${o.rot ?? 24})"><path d="M${f1(q * 0.25)} ${f1(q * 0.85)}q${f1(q * 0.02)} ${f1(-q * 0.3)} ${f1(q * 0.24)} ${f1(-q * 0.42)}q${f1(q * 0.22)} ${f1(q * 0.12)} ${f1(q * 0.24)} ${f1(q * 0.42)}M${f1(q * 0.49)} ${f1(q * 0.43)}v${f1(q * 0.5)}" fill="none" stroke="${M.shawlD}" stroke-width="${f1(Math.max(1.6, 0.017 * k))}" stroke-linecap="round"/></pattern>`;
  const big = R.P(L), bx = [Math.min(...big.map((p) => p[0])), Math.min(...big.map((p) => p[1])), Math.max(...big.map((p) => p[0])), Math.max(...big.map((p) => p[1]))];
  return `<defs>${pat}</defs>` + fr + form(R, L, M.shawl, M.shawlD, `<rect x="${f1(bx[0])}" y="${f1(bx[1])}" width="${f1(bx[2] - bx[0])}" height="${f1(bx[3] - bx[1])}" fill="url(#${id})"/>` + ins + sliver(R.P(hem.map(([x, y]) => [x, y - 5])), 0.022 * k, M.shawlPat, 0.8), { sh: 0.04 });
}
const nBoots = (R, st, o = {}) => [[14, o.fy ?? 0, "legR"], [-22, 0, "legL"]].map(([x, up, nm], i) => { const H = R.T([x * 0.9, 220]), A = R.T([x + (o.dx?.[i] ?? 0), 420 - (o.up?.[i] ?? 0)]), c = skinOf(R), k = R.k, Kn = l2(H, A, 0.52), leg = form(R, tubeOf(l2(H, A, 0.6), A, [0.13, 0.12, 0.11], k, 0, 0), c[0], c[1], "", { raw: true });
  const F = R.f; R.f = -F; const b = bootAt(R, A, -(o.toe ?? 0), 0.98, [i ? M.bootN : mix(M.bootN, M.bootND, 0.4), M.bootND], 90, 0.36); R.f = F; logLeg({ owner: `nell.${nm}`, fig: "nell", hip: H, knee: Kn, ankle: A, heel: b.heel, toe: b.toe, k: 1, headH: 0.9 * k, fwd: [-F, 0], planted: !(o.up?.[i]), pelvis: R.T([0, 220]) }); return leg + b.svg; }).join("");
// gown 3/4 left, whole figure; sway = the hem lags
const swayH = (st, amp = 1) => { const a = (st.sway ?? 0) * 12 + amp * 1.6 * Math.sin(TAU * (st.t ?? 0) / 4.1 + (st.seed ?? 2)); return ([x, y]) => [x + a * ss(150, 380, y) * (0.7 + 0.3 * Math.sin(x * 0.05)), y]; };
const GOWN = [[-18, 62], [-44, 76], [-58, 98], [-58, 140], [-54, 180], [-60, 240], [-72, 310], [-84, 366, 1], [-40, 376], [10, 372], [50, 378], [82, 364, 1], [72, 300], [60, 240], [54, 180], [58, 140], [60, 100], [46, 78], [20, 62], [4, 80]];
const gownOf = (R, out, L = GOWN) => gown(R, L, gFold(R, [[[[-34, 180], [-44, 260], [-56, 360]], 0.06], [[[-6, 170], [-10, 270], [-12, 372]], 0.05], [[[28, 180], [34, 270], [44, 370]], 0.07], [[[-40, 100], [-32, 130], [-38, 170]], 0.04]]) + R.line([[-70, 352], [0, 360], [74, 350]], 0.35, M.gownS) + R.S([[-12, 84], [0, 92], [16, 82]], 0.03, M.gownS), { out });
const SHAWL = [[-20, 58], [-44, 70], [-64, 92], [-76, 126], [-80, 160], [-56, 176], [-30, 196], [0, 224], [22, 206], [52, 186], [78, 160], [74, 122], [62, 90], [42, 70], [20, 58], [10, 84], [-4, 100], [-14, 84]], HEM = [[-80, 156], [-56, 174], [-30, 194], [0, 222], [24, 204], [52, 184], [78, 158]];
const shawl34 = (R) => shawlOf(R, SHAWL, HEM, R.line([[-6, 98], [4, 140], [2, 214]], 0.6) + R.S([[-52, 90], [-58, 126], [-60, 160]], 0.05, M.shawlD) + R.S([[44, 84], [40, 126], [52, 170]], 0.06, M.shawlD));
const nPack = (R, o) => pack(R, o), nAt = (R, st, d) => ({ headAt: headAt(R, st, d), neck: R.T([0, 66]), chest: R.T([-4, 120]) });
const lanternPose = (n, yaw, S0, ring0, ring1, sup) => N_(n, (st) => {
  const u = over(st.u ?? 1), R = rig(st, [chestW(0, 120, 70, st), swayH(st), rotW(0, 330, 270, (st.lean ?? 0) - 2 * u)], "nell"), o = {};
  const g = gownOf(R, o), far = armOf(R, "far", { S: S0, to: l2(ring0, ring1, u), pose: "ring", by: "grip", ang: lerp(140, -100, u) - (u < 0.5 ? 0 : 0), side: 1, bend: -1, holds: "lantern" }, st.far), near = armOf(R, "near", { S: [44, 106], to: sup ? l2([-24, 210], sup, u) : [40, 290], pose: "rest", ang: sup ? 200 : 96, side: 1, bend: -1 }, st.near);
  const rg = far.at.grip; return nPack(R, { back: nBoots(R, st), body: nNeck(R) + g, after: st.shawl === false ? "" : shawl34(R), near, far, farBack: true, at: { ...nAt(R, st, { yaw }), lantern: { x: rg[0], y: rg[1] } } });
});
lanternPose("lantern", -48, [-44, 104], [-86, 190], [-74, -72], [-64, 50]);
lanternPose("lanternSide", -70, [-40, 104], [-84, 190], [-80, -62], null);
N_("holdSleeve", (st) => {
  const w = ease(st.wipe ?? 0), tug = Math.sin(TAU * (st.t ?? 0) / 2.3) * 1.2, R = rig(st, [chestW(0, 120, 70, st), swayH(st), rotW(0, 330, 270, (st.lean ?? 0) - 3)], "nell"), o = {}, g = gownOf(R, o), P0 = [-70, 59];
  const far = armOf(R, "far", { S: [-44, 106], to: [P0[0] - 2 + tug, P0[1] - 6], pose: "fist", by: "grip", ang: 236, side: -1, bend: -1, elbow: [-58, 172], holds: "sleeve" }, st.far), nw = st.near?.target ? { ...st.near, mix: (st.near.mix ?? 1) * (1 - w) } : st.near;
  const rub = Math.sin(TAU * (st.t ?? 0) / 0.5) * 3 * ss(0.8, 1, w), base = [P0[0] + 14 + tug, P0[1] + 22], eye = [-4 + rub, 4], from = st.near?.target ? [((st.near.target[0] - st.x) / R.k * 100) * R.f, (st.near.target[1] - st.y) / R.k * 100] : base;
  const near = armOf(R, "near", { S: [44, 108], to: l2(from, eye, w), pose: "fist", by: w > 0.5 ? "palm" : "grip", ang: lerp(188, 250, w), side: -1, bend: -1, holds: "sleeve", top: true, elbow: [66, 150], elMix: w, ...(st.shawl === false ? {} : { flap: [[18 + 36 * w, 92 - 14 * w], [28 + 30 * w, 128 - 22 * w], [52 + 20 * w, 146 - 22 * w], [92, 150 - 20 * w], [98, 90], [60, 50], [30 + 24 * w, 60]], edgeN: 4 }) }, st.near ? { ...st.near, target: undefined } : {});
  return nPack(R, { back: nBoots(R, st), body: nNeck(R) + g, after: st.shawl === false ? "" : shawl34(R), near, far, at: nAt(R, st, { yaw: -34 }) });
});
N_("atGate", (st) => {
  const u = ease(st.u ?? 0), R = rig(st, [chestW(0, 120, 70, st), swayH(st), rotW(0, 330, 270, (st.lean ?? 0) - 3 * (1 - u))], "nell"), o = {}, g = gownOf(R, o);
  const far = armOf(R, "far", { S: [-44, 106], to: keys(u, [[0, [-66, 62]], [0.3, [-62, 66]], [1, [-44, 236]]]), pose: "bar", to2: "rest", u: ss(0.05, 0.35, u), by: "palm", ang: lerp(-96, -262, ss(0.2, 1, u)), side: 1, bend: -1, holds: "bar" }, st.far), near = armOf(R, "near", { S: [44, 108], to: [48, 72], pose: "ring", by: "grip", ang: -98, side: 1, bend: -1, elbow: [76, 182], elMix: 1 - ease(st.cross ?? 0), holds: "lantern" }, st.near), rg = near.at.grip;
  return nPack(R, { back: nBoots(R, st), body: nNeck(R) + g, after: st.shawl === false ? "" : shawl34(R), near, far, at: { ...nAt(R, st, { yaw: -30 }), lantern: { x: rg[0], y: rg[1] } } });
});
N_("walkOff", (st) => {
  const p = (st.phase ?? 0), a = Math.sin(Math.PI * p), R = rig(st, [([x, y]) => [x + a * 2.5, y - 2.5 * Math.abs(Math.cos(Math.PI * p))], ([x, y]) => [x + a * 5 * ss(180, 370, y), y]], "nell"), o = {};
  const g = gown(R, GOWN, gFold(R, [[[[-30, 200], [-40, 280], [-54, 370]], 0.07], [[[4, 210], [6, 290], [2, 372]], 0.06], [[[32, 200], [40, 280], [52, 370]], 0.07]]), { out: o });
  const lg = [-26, 26].map((x, i) => { const s = Math.max(0, i ? a : -a), A = R.T([x, 424 - 26 * s]), c = skinOf(R), k = R.k; logLeg({ owner: `nell.leg${i ? "R" : "L"}`, fig: "nell", hip: R.T([x * 0.8, 205]), knee: l2(R.T([x * 0.8, 205]), A, 0.52), ankle: A, heel: [A[0], A[1] + 0.26 * k], toe: [A[0] + 0.1 * k * Math.sign(x), A[1] + 0.26 * k], k: 1, headH: 0.9 * k, fwd: [0, 0], planted: s < 0.05 });
    return form(R, tubeOf([A[0], A[1] - 0.7 * k], A, [0.13, 0.12, 0.11], k, 0, 0), c[0], c[1], "", { raw: true }) + form(R, [[-0.17, -0.36], [0.17, -0.36], [0.17, -0.05], [0.19, 0.18], [0.17, 0.28, 1], [-0.17, 0.28, 1], [-0.19, 0.18], [-0.17, -0.05]].map(([u, v, q]) => [A[0] + u * k, A[1] + v * k * (1 - 0.15 * s), ...(q ? [1] : [])]), M.bootN, M.bootND, "", { raw: true }); }).join("");
  const near = armOf(R, "near", { S: [44, 106], to: [60 + 3 * a, 276], pose: "ring", by: "grip", ang: 90, side: -1, bend: -1, taut: 1.07, holds: "lantern" }, st.near), far = armOf(R, "far", { S: [-44, 106], to: [-54 - 4 * a, 322], pose: "rest", ang: 94, side: 1, bend: 1, taut: 1.05, by: "tip" }, st.far), rg = near.at.grip;
  const sw = st.shawl === false ? "" : shawlOf(R, [[-24, 56], [-52, 74], [-72, 104], [-80, 150], [-46, 184], [0, 238], [46, 184], [80, 150], [72, 104], [52, 74], [24, 56], [0, 62]], [[-80, 148], [-46, 182], [0, 236], [46, 182], [80, 148]], R.S([[0, 80], [-6, 140], [0, 220]], 0.06, M.shawlD));
  return nPack(R, { nearIs: "R", back: lg, body: nNeck(R) + g, after: sw, near, far, at: { ...nAt(R, st, { yaw: 172 }), lantern: { x: rg[0], y: rg[1] } } });
});
N_("dryEyes", (st) => {
  const s = Math.sin(TAU * (st.rub ?? 0)), R = rig(st, [chestW(0, 120, 70, st), swayH(st, 0.6), rotW(0, 330, 270, (st.lean ?? 0) - 5)], "nell"), k = R.k, tg = st.near?.target ?? [st.x - 1.05 * k * R.f, st.y - 0.84 * k], a = [tg[0] + (0.09 * s + 0.13) * k * R.f, tg[1] + 0.02 * k * Math.abs(s)], b = [a[0] - 0.24 * k * R.f, a[1] + 0.05 * k];
  // the gown is pulled up in front: under it an under-skirt, boots on tiptoe
  const petti = form(R, [[-52, 180], [50, 180], [64, 280], [66, 336, 1], [0, 344], [-62, 338, 1], [-60, 270]], M.gownS, mix(M.gownS, M.plasterD, 0.3), R.S([[-20, 220], [-24, 290], [-20, 340]], 0.05, mix(M.gownS, M.plasterD, 0.3)) + R.S([[20, 220], [26, 290], [22, 340]], 0.05, mix(M.gownS, M.plasterD, 0.3)));
  const o = {}, top = gown(R, [[-18, 62], [-44, 76], [-58, 98], [-58, 140], [-56, 190], [-60, 226], [-20, 244], [30, 262], [74, 330, 1], [74, 284], [68, 236], [60, 202], [47, 172], [52, 140], [60, 100], [46, 78], [20, 62], [4, 80]], gFold(R, [[[[46, 178], [30, 190], [4, 192]], 0.06], [[[52, 194], [36, 214], [14, 226]], 0.05], [[[34, 206], [50, 256], [62, 316]], 0.06], [[[44, 116], [42, 140], [34, 162]], 0.05]]) + R.line([[48, 172], [34, 179], [16, 179]], 0.6) + R.line([[54, 192], [44, 198], [34, 199]], 0.4) + R.line([[22, 76], [32, 90], [34, 112], [24, 132], [8, 138]], 0.55) + R.S([[-12, 84], [0, 92], [16, 82]], 0.03, M.gownS), { out: o });
  const far = armOf(R, "far", { S: [-34, 104], px: b, seam: o.id, pose: "fist", by: "grip", ang: 236, side: -1, bend: -1, holds: "hem" }, st.far), near = armOf(R, "near", { S: [8, 108], px: a, l: [1.1, 0.9], seam: o.id, pose: "fist", by: "grip", ang: 224, side: -1, bend: -1, holds: "hem", top: true, touch: { id: "tom", at: tg } }, st.near ? { ...st.near, target: undefined } : {});
  const U = R.T, F = R.f, wv = 0.02 * k * s, A = near.at.grip, B = far.at.grip, off = (p, x, y) => [p[0] + x * k * F, p[1] + y * k];
  const hem = [off(A, 0.1, 0.04), off(A, 0.06, -0.12), off(A, -0.06, -0.17), off(B, -0.02, -0.13), off(B, -0.12, 0), off(B, -0.09, 0.16), off(B, 0.14, 0.52), U([-104, 130]), U([-76, 200]), U([-58, 236]), U([-20, 256]), U([22, 252]), U([48, 226]), U([44, 200]), U([12, 184]), U([-22, 152]), U([-44, 112]), off(A, 0.02, 0.5)];
  const cl = form(R, hem, M.gown, M.gownS, sliver([off(A, 0.02, 0.1), off(A, -0.02, 0.5), U([-66, 130]), U([-34, 196]), U([16, 222])], 0.05 * k, M.gownS) + sliver([off(B, 0.02, 0.1), off(B, 0.08, 0.5), U([-88, 130]), U([-56, 210])], 0.045 * k, M.gownS) + sliver([off(l2(A, B, 0.5), 0, 0.1), off(l2(A, B, 0.5), 0.04, 0.4), U([-84, 100])], 0.035 * k, M.gownS), { raw: true });
  return nPack(R, { back: nBoots(R, st, { up: [16, 14], toe: 24 }), body: petti + nNeck(R) + top + far.arm, far: { ...far, arm: "" }, pre: cl, near, at: { ...nAt(R, st, { yaw: -56, pitch: -16 }), hem: [A, B] } });
});
N_("supper", (st) => {
  const t = st.t ?? 0, l = st.laugh ?? 0, j = l * Math.abs(Math.sin(TAU * t / 0.4 + 0.6)), R = rig(st, [chestW(0, 115, 70, { ...st, sh: (st.sh ?? 0) + 0.3 * l + 0.4 * j }), rotW(0, 240, 190, (st.lean ?? 0) - 4 + 9 * l)], "nell"), o = {}, g = gownOf(R, o), sp = over(st.spoon ?? 0), br = over(st.bread ?? 0);
  const near = armOf(R, "near", { S: [44, 106], to: l2([-36, 120], [-40, 40], sp), pose: "spoon", by: "grip", ang: lerp(196, 236, sp), side: -1, bend: -1, holds: "spoon" }, st.near), far = armOf(R, "far", { S: [-42, 106], to: l2([-72, 124], [-108, 88], br), pose: "rest", ang: lerp(170, 194, br), side: -1, bend: -1, taut: 1.16, holds: "bread" }, st.far);
  return nPack(R, { body: nNeck(R) + g, near, far, farBack: true, after: st.shawl ? shawl34(R) : "", at: nAt(R, st, { yaw: -58 }) });
});
// key-I7: on her knees beside the bed, from above
N_("kneelTop", (st) => {
  const P = K7n, g0 = st.near?.target, far0 = g0 ? Math.max(0, Math.hypot(st.x + 14 * st.k / 100 - g0[0], st.y + 94 * st.k / 100 - g0[1]) / st.k - 1.95) * (st.near.mix ?? 1) : 0, rc = 0.75 * (1 - Math.exp(-far0 * 1.5)) * 100, R = rig(st, [chestW(10, 90, 70, st), rotW(20, 260, 220, (st.lean ?? 0) - rc * 0.12), shiftW(-rc, rc * 0.4, 150, 130)], "nell"), bt = (L) => form(R, P(L), M.bootN, M.bootND, "", { sh: 0.06 });
  const boots = bt([[851, 1110], [926, 1098], [978, 1110], [988, 1148], [966, 1176], [886, 1178], [846, 1158]]) + bt([[851, 1188], [911, 1174], [966, 1178], [992, 1218], [998, 1278], [978, 1324], [936, 1320], [928, 1258], [856, 1258]]) + R.line(P([[930, 1260], [938, 1218], [926, 1178]]), 0.6) + R.line(P([[992, 1310], [966, 1300], [938, 1306]]), 0.7);
  // one skirt over both knees, spread on the rug (the key's looks like trousers: RESULTS.md)
  const g = gown(R, P([[828, 960], [802, 1010], [766, 1072], [742, 1138], [738, 1192], [752, 1222, 1], [800, 1234], [862, 1230], [922, 1240], [966, 1226, 1], [980, 1160], [990, 1090], [992, 1030], [984, 960]]), gFold(R, [[P([[838, 1000], [800, 1080], [778, 1180], [776, 1228]]), 0.075], [P([[880, 1010], [858, 1100], [846, 1228]]), 0.09], [P([[930, 1010], [922, 1100], [910, 1236]]), 0.075], [P([[972, 1020], [964, 1110], [950, 1226]]), 0.06]]) + R.line(P([[744, 1206], [800, 1218], [862, 1214], [922, 1224], [972, 1210]]), 0.4, M.gownS) + R.line(P([[820, 1010], [796, 1062], [784, 1110]]), 0.45));
  const neck = neckOf(R, P([[838, 760], [890, 770], [900, 820], [868, 850], [834, 826]]), P([[838, 780], [890, 800], [880, 830], [834, 812]]));
  const chest = gown(R, P([[822, 812], [850, 838], [890, 820], [930, 900], [930, 1000], [830, 1000], [812, 900]]), "", {}), far = armOf(R, "far", { S: P([[826, 850]])[0], to: [-34, 40], pose: "onMouth", by: "lobes", ang: -62, side: -1, bend: -1, w: 0.72, l: [0.92, 0.72], touch: { id: "nell", at: [0, 0] } }, st.far);
  const near = armOf(R, "near", { S: P([[880, 890]])[0], to: [-98, 146], pose: "rest", ang: 164, side: 1, bend: -1, l: [1.05, 0.88], taut: 1.08, w: 0.82, touch: { id: "tom", at: [0, 0] } }, st.near);
  const sw = st.shawl === false ? "" : shawlOf(R, P([[828, 808], [842, 842], [858, 852], [884, 822], [936, 846], [980, 900], [992, 960], [990, 1010], [950, 1012], [900, 990], [846, 952], [806, 928], [820, 880]]), P([[808, 926], [846, 952], [900, 990], [950, 1010], [990, 1006]]), R.S(P([[930, 860], [950, 920], [950, 990]]), 0.07, M.shawlD) + R.line(P([[858, 852], [850, 890], [826, 930]]), 0.6), { n: 14 });
  return nPack(R, { back: boots, body: g + neck + chest, near, far, after: sw, at: { headAt: headAt(R, st, { yaw: -60 }), neck: R.T([0, 60]), chest: R.T([10, 110]) } });
});
N_("faceHand", (st) => {
  const u = over(st.u ?? 1), R = rig(st, [chestW(0, 125, 80, st), rotW(0, 260, 200, st.lean ?? 0)], "nell"), o = {};
  const neck = neckOf(R, [[-20, 14], [20, 14], [21, 52], [30, 72], [0, 92], [-30, 72], [-21, 52]], [[-22, 36], [22, 36], [22, 56], [0, 64], [-22, 56]]);
  const g = gown(R, [[-24, 62], [-50, 78], [-70, 104], [-70, 260], [70, 260], [70, 104], [50, 78], [24, 62], [14, 82], [0, 90], [-14, 82]], R.S([[-22, 74], [0, 100], [22, 74]], 0.03, M.gownS) + R.line([[0, 92], [1, 130], [0, 200]], 0.5) + gFold(R, [[[[-14, 110], [-18, 150], [-12, 220]], 0.04], [[[18, 108], [22, 150], [16, 220]], 0.04]]), { out: o });
  const sw = st.shawl === false ? "" : [-1, 1].map((m) => { const V = (L) => L.map(([x, y]) => [x * m, y]); return shawlOf(R, V([[26, 58], [54, 72], [78, 98], [90, 140], [92, 200], [60, 210], [26, 220], [12, 200], [30, 160], [34, 120], [28, 88]]), V([[92, 198], [60, 210], [26, 220], [12, 202]]), R.S(V([[60, 84], [62, 130], [70, 190]]), 0.06, M.shawlD), { rot: 24 * m, n: 8 }); }).join("");
  const near = armOf(R, "near", { S: [54, 118], to: l2([30, 230], [3, 28], u), pose: "onMouth", by: "lobes", ang: lerp(-126, -122, u), side: 1, bend: -1, top: true, elbow: [lerp(66, 58, u), lerp(196, 176, u)], ...(st.shawl === false ? {} : { flap: [[33, 96], [38, 126], [60, 150], [96, 156], [110, 80], [60, 40], [32, 60]], edgeN: 4 }), touch: { id: "nell", at: [0, 0] } }, { ...(st.near ?? {}), mix: (st.near?.mix ?? 1) * u });
  return nPack(R, { body: neck + g + sw, near, at: { headAt: headAt(R, st, { yaw: 0, pitch: 10 }), neck: R.T([0, 66]), chest: R.T([0, 130]) } });
});
