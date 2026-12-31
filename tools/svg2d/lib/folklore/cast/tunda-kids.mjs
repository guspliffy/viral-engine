// La Tunda: NILO (6) and LUZ (10), their bodies, and how they hold each other (K3, 22 Dec 2026). Truth: key-I1 (Nilo), I4 (both), I5 (from behind), I7 (running), I8 (table).
// ============================== USAGE ==============================
//   import { niloBody, luzBody, holdHands, holdFace, pullArm, runPair, hugIn, backPair, whiskPiece } from "./folklore/cast/tunda-kids.mjs";      pure functions; per frame TL.resetIds(); TL.mood(..) first
//   const b = niloBody("stand", { x, y, k, t, seed }), h = niloHead({ ...b.at.headAt, expr, look, talk, blink, t, seed });      ORDER: h.back  b.back  b.front (own neck)  h.front  b.hands
//   b = { back, front, hands, handsUnder "", at }     at = { headAt: { x, y, k, yaw, roll } (the pose's default yaw: override after the spread), neck, shoulderL/R, handL/R (grip points, screen left / right), wristL/R, hands: { near, far }
//        (all points of tunda-hands: wrist tip index thumb grip palm), miss: { near, far } px (wished against reached: keep 0), parts: { near, far } svg of one whole arm, T([x, y]) design units (100 = 1 hh, up minus) -> px }
// st (all poses)   x, y (floor point between the feet; BUST poses: base of the neck, 0.58 hh under the head centre) · k px per hh · t s · seed · flip (true = mirrored; the darned patch stays on his right) · lean deg (0; + = clockwise) · breath 0..1 (1) · sh 0..1 shoulders up
//        sway (hh/33: hem and shirt lag, -6 .. 6, your own clock) · headYaw · tall hh (nilo 4.4, luz 4.9; view CLOSE / HANDS needs tall: 4.0 so that feet AND head sit where VIEWS puts them; constant per shot) · colours { nilo | luz (skin), shirt, patch, shorts, dress, dressDot }
//        near / far: arm overrides (near = screen-LEFT arm as drawn, before flip; from behind and in profile: the one nearer to us)
//        { grip: [x, y] px (the hand's grip point lands there) | at: [x, y] px (wrist), pose (tunda-hands), to + u (blend), ang, side 1 | -1, bend 1 | -1 (elbow side), fit 1.07 .. 1.25 (arm length = distance x fit: 1.07 nearly straight; without it the arm keeps its length and folds), elbow: [x, y] px, layer, hide, touch }
//        layer: "front" arm in front, hand over the head | "under" arm behind the sleeve, hand in `hands` | "back" all behind the body | "over" all in `hands`
// niloBody(pose)   stand (I1; 3/4 to the right) · standSide (I4; front, looks left; near hand out) · bust (4, 7, 19; fist: true = the two whisk pieces, fistAt: [x, y] DU) · lean (24; pull 0..1, near = the arm she pulls) · back (I5, 25; phase in steps, walk 0..1) ·
//        run (I7; phase 0..1 = a cycle of two steps, ~0.5 s; move him yourself) · table (I8; bust; up 0..1 = both fists up) · sitBetween (14-17; y = soles, at.seat = where he sits, 1.1 hh up; swing 0..1 his feet dangle)
// luzBody(pose)    stand (I4; 3/4 right; recoil 0..1 = draws back, skirt sweeps; default .3) · bust (16, 18, 22) · whirl (18; bust; u 0..1 linear, ~24 f: right -> left, head first, shoulders 4 f later, cloth last) · pull (24; pull 0..1; at 1 her head hangs 1 hh to the left of x) · walkBack (25; phase in steps) ·
//        run (I7; row 0..1 (1) = how far the free arms swing, as Nilo's; phase = a cycle, ~0.62 s; wind -1..1 = the skirt flies left / right) · runIn (view: "back" 12 | "left" 14; phase = a cycle, ~0.64 s, "left" moves 1.8 hh per 0.32 s) · table (I8; bust; lookUp 0..1, board = y of the table under her neck, DU, -218) ·
//        overShoulder (35; bust from behind, yaw 120) · back (23; from behind, near = the hand that reaches right)
// CONTACTS   luz / nilo = st objects. All return { luz, nilo (bodies), at, svg(headL, headN) }:  const r = holdHands({..}); r.svg(luzHead({ ...r.luz.at.headAt, .. }), niloHead({ ...r.nilo.at.headAt, .. }))
//   holdHands({ luz, nilo, open 0..1 linear ~40 f, away 150 px, at: [x, y], luzPose, niloPose })   15, 20: hand in hand; his mitten opens, sinks; the fingertips end `away` px apart (at.gap)
//   holdFace({ luz, nilo, close 0..1 })   25, 26: her hands under his jaw and on his cheek, they follow HIS head.     pullArm({ luz, nilo, pull 0..1, at })   24
//   runPair({ phase (her cycles), x, y, k (hers), t, gap 2.45 hh, luz: {..}, nilo: {..} })   I7, 28-30: he makes four steps to her three.      backPair({ luz, nilo, pull 0..1 })   I5, 23: from behind, her hand on his shoulder
//   hugIn({ luz, nilo, around: { left, right } px (the grown-up's waist), u 0..1 })   31: draw the grown-up, then svg(..), then the grown-up's arms (tunda.mjs)
// whiskPiece("star" | "shaft", { x, y (where the fist holds it), ang (0 upright), k }) -> svg: the two halves of the broken kitchen whisk
// Weight 15-30 KB a child.   Logs: owner "nilo.L" / "nilo.R" / "nilo.leg0" ..., "luz.*".
// ===================================================================
import * as TL from "../../legend-tunda-look.mjs";
import { logArm, logLeg } from "../../limbs.mjs";
import { hand, wristFor, natural } from "./tunda-hands.mjs";
const { clamp, lerp, mix, C, E } = TL, INK = E.ink, TAU = Math.PI * 2;

// =====================================================================================================================================
// TOOLS (screen px; copied from dg-hands.mjs, on TL's ids and ink; tunda-family.mjs imports them from here)
// =====================================================================================================================================
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };
export const D = Math.PI / 180, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, ss = (a, b, v) => ease((v - a) / (b - a)), mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const lineW = (k) => 0.0145 * k + 1.9;                                      // = tunda-hands
export function path(P, closed = true) {
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1); const q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]]; const l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  const r1 = (v) => Math.round(v * 10) / 10; let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}`; const g = (v) => { const q = f1(v); return q[0] === "-" ? q : " " + q; };
  for (let i = 0; i < last; i++) {
    const a = at(i), b = at(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.34, t0 = tan(i, 1), t1 = tan(i + 1, -1), ex = r1(b[0]), ey = r1(b[1]);
    d += "c" + (g(a[0] + t0[0] * L - cx) + g(a[1] + t0[1] * L - cy) + g(b[0] - t1[0] * L - cx) + g(b[1] - t1[1] * L - cy) + g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey;
  }
  return d + (closed ? "Z" : "");
}
export function sample(P, st = 4) {
  const N = P.length, out = []; if (N < 2) return P;
  const at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let j = 0; j < st; j++) { const u = j / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
export function tubePts(Cn, w, { tip = true, root = false } = {}) {
  const N = Cn.length, L = [], R = []; let a = 0;
  for (let i = 0; i < N; i++) { const p = Cn[Math.max(0, i - 1)], q = Cn[Math.min(N - 1, i + 1)]; a = Math.atan2(q[1] - p[1], q[0] - p[0]); const h = w(i / (N - 1)), s = Math.sin(a), c = Math.cos(a); L.push([Cn[i][0] + s * h, Cn[i][1] - c * h]); R.push([Cn[i][0] - s * h, Cn[i][1] + c * h]); }
  const cap = (p, an, h) => [-0.75, 0, 0.75].map((v) => [p[0] + Math.cos(an + v) * h * 0.98, p[1] + Math.sin(an + v) * h * 0.98]), a0 = Math.atan2(Cn[1][1] - Cn[0][1], Cn[1][0] - Cn[0][0]) + Math.PI;
  return [...L, ...(tip ? cap(Cn[N - 1], a, w(1)) : []), ...R.reverse(), ...(root ? cap(Cn[0], a0, w(0)) : [])];
}
export function ink(d, w, { col = INK, swell = 0.2 } = {}) {
  const a = `fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"`; if (!swell || w < 3) return `<path d="${d}" ${a}/>`;
  const id = TL.uid("i"), o = f1(w * swell); return `<path id="${id}" d="${d}" ${a}/><use href="#${id}" x="${o}" y="${o}"/>`;
}
export function taperLine(P, w, { col = INK, a = 0.12, b = 0.12, op = 1 } = {}) {
  if (w < 2.2) return `<path d="${path(P, false)}" fill="none" stroke="${col}" stroke-width="${f1(Math.max(0.6, w * 0.72))}" stroke-linecap="round"${op < 1 ? ` opacity="${op}"` : ""}/>`;
  return `<path d="${path(tubePts(sample(P, 3), (s) => w / 2 * Math.max(0.12, Math.min(1, a > 0 ? 0.12 + s / a / 2.2 : 1, b > 0 ? 0.12 + (1 - s) / b / 2.2 : 1)), { tip: false }))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
}
// a painted form: c = { f, s, h }. Shade side = away from the sun (screen upper left), a thin sun edge, `inside` clipped to it, the swelling ink. o = { w, k, q shade hh, rim hh, open: [i, j] ink only along these points | [[i, j], ..], ink: false }
export function form(pts, c, inside = "", o = {}) {
  const id = TL.uid("b"), k = o.k, lt = o.lt ?? 1, q = (o.q ?? 0.05) * k, r = (o.rim ?? 0.016) * k, w = o.w ?? lineW(k), use = (x, y, at) => `<use href="#${id}"${x || y ? ` x="${f1(x)}" y="${f1(y)}"` : ""} ${at}/>`;
  let s = `<defs><path id="${id}" d="${path(pts)}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>` + use(0, 0, `fill="${c.s ?? c.f}"`) + `<g clip-path="url(#${id}c)">` + (c.s ? use(-q * lt, -q * 0.45, `fill="${c.h && r ? c.h : c.f}"`) + (c.h && r ? use((r - q) * lt, r * 0.8 - q * 0.45, `fill="${c.f}"`) : "") : "") + inside + `</g>`;
  if (o.ink !== false) { if (o.open) for (const [i, j] of Array.isArray(o.open[0]) ? o.open : [o.open]) s += ink(path(pts.slice(i, j + 1), false), w); else s += use(0, 0, `fill="none" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"`) + (w > 3 ? use(w * 0.2, w * 0.2, `fill="none" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"`) : ""); }
  return s;
}
// ---------- the rig: DU (100 = 1 hh, up = minus) -> warps -> screen. tall = [typed height hh, wanted height hh]: what lies between ankle and chin stretches, feet and head do not
export function rig(st, org = [0, 0], warps = [], tall = null) {
  const k = st.k, f = st.flip ? -1 : 1, s = k / 100, w = st.w ?? lineW(k);
  const tl = tall && ((y) => { const c0 = -(tall[0] - 1) * 100, c1 = -(tall[1] - 1) * 100; return y > -30 ? y : y < c0 ? y - c0 + c1 : -30 + (y + 30) * (c1 + 30) / (c0 + 30); });
  const W = (p) => { let q = [p[0], tl ? tl(p[1]) : p[1]]; for (const g of warps) q = g(q); return q; }, o2 = [org[0], tl ? tl(org[1]) : org[1]];
  const T = (p) => { const q = W(p); return [st.x + (q[0] - o2[0]) * s * f, st.y + (q[1] - o2[1]) * s, ...(p[2] ? [1] : [])]; }, P = (L) => L.map(T);
  const back = (z) => [(z[0] - st.x) / s / f + o2[0], (z[1] - st.y) / s + o2[1]];                     // screen -> DU, warps ignored
  const rot = (p) => { const a = W(p), b = W([p[0], p[1] - 4]); return Math.atan2(b[0] - a[0], a[1] - b[1]) / D; };
  const line = (L, ww = 0.7, o = {}) => k < 150 && o.col && ww < 0.65 ? "" : taperLine(P(L), w * ww, o), shade = (L, col, op = 1) => `<path d="${path(P(L))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
  return { k, f, s, w, T, P, back, rot, line, shade, lt: 1, st, F: (L, c, ins, o = {}) => form(P(L), c, ins, { k, w, ...o }) };
}
export const leanW = (px, py, h, deg) => { const a0 = deg * D; return ([x, y]) => { const a = a0 * ss(0, 1, (py - y) / h); if (!a) return [x, y]; const dx = x - px, dy = y - py, c = Math.cos(a), s = Math.sin(a); return [px + dx * c - dy * s, py + dx * s + dy * c]; }; };
export const chestW = (cx, cy, r, st) => { const b = (st.breath ?? 1) * Math.sin(TAU * (st.t ?? 0) / 3.4 + (st.seed ?? 1) * 1.7) * 1.2, sh = (st.sh ?? 0) * 7; return ([x, y]) => { const v = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r)); return [x + (x - cx) * v * b * 0.012, y - (b + sh) * v]; }; };
export const swayW = (y0, h, st, amp = 0.8) => { const t = st.t ?? 0, sd = st.seed ?? 1, a = (st.sway ?? 0) + amp * Math.sin(TAU * t / 4.1 + sd); return ([x, y]) => { const u = clamp((y - y0) / h); return [x + a * u * u * 3 + 0.7 * amp * u * Math.sin(TAU * t / 3 + x * 0.05 + sd), y]; }; };
// periodic keys: K = [[phase 0..1, v1, v2, ...], ...] -> values, smooth
export const cyc = (K, p) => { p = ((p % 1) + 1) % 1; const N = K.length; let i = N - 1; for (let j = 0; j < N; j++) if (K[j][0] <= p) i = j; const at = (j) => { const m = ((j % N) + N) % N, t = Math.floor(j / N); return [K[m][0] + t, K[m]]; }; if (p < K[0][0]) i = -1;
  const [t0, a] = at(i), [t1, b] = at(i + 1), [tm, z] = at(i - 1), [t2, d] = at(i + 2), h = t1 - t0, u = (p - t0) / h; return a.slice(1).map((_, q) => { const q1 = q + 1, m0 = (b[q1] - z[q1]) / (t1 - tm) * h, m1 = (d[q1] - a[q1]) / (t2 - t0) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[q1] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[q1] + (u3 - u2) * m1; }); };

// =====================================================================================================================================
// ARMS: a bare arm in one ink outline, the mitten of tunda-hands on it, a sleeve that hangs from it
// =====================================================================================================================================
// d (the pose's own, DU) = { S shoulder, W wrist | G grip, pose, ang, bend 1 | -1, side, l: [upper, fore] hh, elbow, ww: arm widths }; o = the scene's overrides (px)
export const ARMW = { nilo: { l: [0.62, 0.58], up: [0.135, 0.138, 0.125], fo: [0.125, 0.132, 0.092], headH: 0.56, size: "child" }, luz: { l: [0.78, 0.7], up: [0.11, 0.115, 0.105], fo: [0.108, 0.112, 0.082], headH: 0.66, size: "child" } };
export function armOf(R, sk, who, tag, d, o = {}, AW = ARMW[who]) {
  if (!d || d.hide || o.hide) return null;
  const k = R.k, f = R.f, m = { ...d, ...o }, S = o.S ?? R.T(d.S), own = o.at || o.grip, size = m.size ?? AW.size, side = (m.side ?? 1) * (o.sideAbs ? 1 : f), pose = m.pose ?? "relax", grip = o.grip ?? (o.at ? null : d.G ? R.T(d.G) : null);
  let fz = 1, l1, l2; const bend = (m.bend ?? 1) * f, H0 = { k, size, side, skin: sk, w: R.w, to: m.to, u: m.u, by: m.by, palm: m.palm ?? 0, scale: m.scale ?? (who === "nilo" ? 0.93 : 1), stroke: m.stroke };
  let ang = m.ang === undefined || (own && o.ang === undefined && !d.fix) ? 0 : m.ang * (o.sideAbs ? 1 : f), free = m.ang === undefined || (own && o.ang === undefined && !d.fix), W, El, want, fd, ud; const bm = m.bendMax ?? 55;
  for (let i = 0; i < 6; i++) {
    want = grip ? wristFor(pose, { ...H0, ang, grip }) : o.at ?? R.T(m.W); W = want.slice(0, 2);
    if (o.fit) fz = clamp(Math.hypot(W[0] - S[0], W[1] - S[1]) / k * Math.max(1.07, o.fit === true ? 1.07 : o.fit) / (AW.l[0] + AW.l[1]), 0.42, 1);   // a hand close to its own shoulder: the arm is seen shortened, not folded
    [l1, l2] = (o.fit ? AW.l : m.l ?? AW.l).map((v) => v * k * fz);
    let dx = W[0] - S[0], dy = W[1] - S[1], L = Math.hypot(dx, dy) || 1; const max = (l1 + l2) * 0.995, soft = max * 0.94; if (L > soft) { const e = soft + (max - soft) * (1 - Math.exp(-(L - soft) / (max - soft))); W = [S[0] + dx / L * e, S[1] + dy / L * e]; dx = W[0] - S[0]; dy = W[1] - S[1]; L = e; }
    const n = Math.max(L, Math.abs(l1 - l2) + 0.12 * k), ca = clamp((l1 * l1 + n * n - l2 * l2) / (2 * l1 * n), -1, 1), a = Math.atan2(dy, dx) + bend * Math.acos(ca); El = o.elbow ?? (m.elbow && d.elbow && !own ? R.T(d.elbow) : [S[0] + Math.cos(a) * l1, S[1] + Math.sin(a) * l1]);
    fd = Math.atan2(W[1] - El[1], W[0] - El[0]); ud = Math.atan2(El[1] - S[1], El[0] - S[0]); if (i === 5) break;
    let e = fd / D - natural(pose, { ...H0 }) - ang; e = ((e + 540) % 360 + 360) % 360 - 180; ang += free ? (grip ? (Math.abs(e) > 8 ? e - Math.sign(e) * 8 : 0) : e) : Math.abs(e) > bm ? e - Math.sign(e) * bm : 0;
  }
  const prof = (ws, s) => { const N = ws.length - 1, i = Math.min(N - 1, Math.floor(s * N)), v = s * N - i; return Math.max(1, lerp(ws[i], ws[i + 1], v * v * (3 - 2 * v)) * k - R.w * 0.4); };
  const cut = 0.1 * k, Wc = [W[0] - Math.cos(fd) * cut, W[1] - Math.sin(fd) * cut], bend2 = Math.abs(((fd - ud) / D + 540) % 360 - 180), seg = (A, B, ws, op) => tubePts(Array.from({ length: 7 }, (_, i) => mid(A, B, i / 6)), (s) => prof(ws, s), op), U = path(seg(S, El, AW.up, { root: true })), Fo = path(seg(El, Wc, AW.fo, { root: true, tip: false })), g = TL.uid("a");
  const st = `fill="${INK}" stroke="${INK}" stroke-width="${f1(R.w * 2)}" stroke-linejoin="round"`, q = 0.045 * k, r = 0.014 * k, one = (i) => `<clipPath id="${g}${i}c"><use href="#${g}${i}"/></clipPath><use href="#${g}${i}" fill="${sk.s}"/><g clip-path="url(#${g}${i}c)"><use href="#${g}${i}" x="${f1(-q)}" y="${f1(-q * 0.5)}" fill="${sk.h}"/><use href="#${g}${i}" x="${f1(r - q)}" y="${f1(r * 0.8 - q * 0.5)}" fill="${sk.f}"/></g>`;
  if (bend2 < 62) { const El2 = mid(El, mid(S, W), 0.25 * clamp(bend2 / 60)), all = [...AW.up.slice(0, 2), mix2(AW.up[2], AW.fo[0]), ...AW.fo.slice(1)], C1 = sample([S, mid(S, El2, 0.5), El2, mid(El2, Wc, 0.5), Wc], k < 150 ? 2 : 4); const svg1 = form(tubePts(C1, (s) => prof(all, s * (1 - cut / (l1 + l2))), { root: true, tip: false }), sk, "", { k, w: R.w, q: 0.05, rim: 0.012, open: [[0, C1.length - 1], [C1.length, 2 * C1.length - 1]] }); const e1 = C1[C1.length - 1], e0 = C1[C1.length - 3]; fd = Math.atan2(e1[1] - e0[1], e1[0] - e0[0]); return finish(svg1, (d) => prof(all, clamp(1 - d / (l1 + l2)))); }
  let svg = `<defs><path id="${g}u" d="${U}"/><path id="${g}f" d="${Fo}"/></defs><use href="#${g}u" ${st}/><use href="#${g}f" ${st}/>` + one("u") + one("f");
  if (bend2 > 35) { const n = [-Math.sin(fd), Math.cos(fd)], F = [Math.cos(fd), Math.sin(fd)], sg = Math.sign(Math.sin(fd - ud)) || 1, rr = AW.up[2] * k, t0 = Math.min(l2 * 0.8, rr / Math.tan(Math.max(0.15, (180 - bend2) / 2 * D))), e = (t, v) => [El[0] + F[0] * t + n[0] * sg * rr * v, El[1] + F[1] * t + n[1] * sg * rr * v]; svg += taperLine([e(t0, 0.98), e(t0 - 0.09 * k, 0.9), e(t0 - 0.17 * k, 0.62)], R.w * 0.9, { a: 0, b: 0.7 }); }
  return finish(svg);
  function finish(svg, stub) {
  const typed = !!(o.elbow || (m.elbow && d.elbow && !own));
  logArm({ owner: `${who}.${tag}`, shoulder: S, elbow: El, wrist: W, k: 1, headH: AW.headH * k, deep: typed, headW: 0.85 * k, handLen: 0.5 * k, sleeveW: 0.36 * k, cuff: W, glove: W, side: m.logSide ?? true, holding: !!m.holds, fore: m.fore ?? (typed || fz < 0.995 || m.l ? 0.95 : 1) });
  const fl = Math.hypot(W[0] - El[0], W[1] - El[1]) || 1, Hn = hand(pose, { ...H0, x: W[0], y: W[1], ang, fdir: fd / D, stubHw: (z) => { const d = Math.max(0, (z - 0.17 * k) / 1.4); return (stub ? stub(d) : prof(AW.fo, clamp(1 - d / fl))) - R.w * 0.5; }, owner: `${who}.${tag}`, holds: m.holds, touch: m.touch, cover: m.cover });
  return { arm: svg, hand: Hn.under + (m.held ? m.held(Hn.at) : "") + Hn.over, S, elbow: El, wrist: W, ud, fd, at: Hn.at, layer: m.layer ?? d.layer ?? "front", miss: Math.hypot(W[0] - want[0], W[1] - want[1]) };
  }
}
const mix2 = (a, b) => (a + b) / 2;
// a sleeve in the arm's own frame: x along the upper arm, y across, both DU
const aFrame = (R, A, dx = 0) => { const c = Math.cos(A.ud), s = Math.sin(A.ud), z = R.s; return ([x, y, q]) => [A.S[0] + ((x + dx) * c - y * s) * z, A.S[1] + ((x + dx) * s + y * c) * z, ...(q ? [1] : [])]; };
// T-shirt sleeve. o = { len, wid, up: 1 | -1 (which side of the arm is the top / outside; +1 = y minus), hole: true (the armhole line) }
export function teeSleeve(R, A, c, o = {}) {
  if (!A) return ""; const z = aFrame(R, A), L = (o.len ?? 52) / 52, w = o.wid ?? 1, u = o.up ?? 1, q = ([x, y, e]) => z([x > 0 ? x * L : x, y * u * w, e]);
  const pts = [[-9, 14], [-17, 2], [-12, -15], [4, -20.5], [28, -22.5], [53, -25, 1], [57, -9], [57, 8], [52, 25, 1], [30, 20], [12, 16.5]].map(q);
  const nk = o.nk && R.T(o.nk), g = nk ? [nk, mid(nk, q([-2, -19]), 0.55).map((v, i) => v + (i ? -0.03 * R.k * (A.S[1] > nk[1] ? 1 : 0) : 0)), q([-2, -19.6]), q([12, -21.4]), q([26, -22.4])] : null, joint = g ? `<path d="${path([...g, q([14, -6]), A.S.slice(0, 2)].map((p) => [p[0], p[1], 0]))}" fill="${c.f}"/>` : "";
  return joint + form(pts, c, `<path d="${path([[60, -2], [36, 2], [14, 8], [10, 26], [60, 30]].map(q))}" fill="${c.s}" opacity=".42"/>`, { k: R.k, w: R.w, q: 0.03, open: [[4, 9]] }) + (g ? ink(path(g, false), R.w) : ink(path(pts.slice(1, 5), false), R.w)) + (o.hole === false ? "" : taperLine([[12, 16.5], [2, 15], [-6, 8]].map(q), R.w * 0.8, { a: 0.05, b: 0.7 })) + (R.k < 150 ? "" : taperLine([[8, -12], [14, -5], [17, 4]].map(q), R.w * 0.55, { col: c.d, a: 0.5, b: 0.6 }) + taperLine([[50, 6], [40, 6.5], [30, 10]].map(q), R.w * 0.5, { col: c.d, a: 0.1, b: 0.8 }));
}
// puff sleeve with its band, dots and gathers. o = { size, up }
export function puffSleeve(R, A, c, dot, o = {}) {
  if (!A) return ""; const z = aFrame(R, A, o.dx ?? 0), w = o.size ?? 1, u = o.up ?? 1, q = ([x, y, e]) => z([x * w, y * u * w, e]);
  const band = [[37, -15], [46, -15.5, 1], [48, 0], [46, 15.5, 1], [37, 15]].map(q), pts = [[-14, 10], [-17, -6], [-10, -21], [6, -29], [24, -27], [38, -16], [40, 0], [38, 16], [24, 23], [8, 21]].map(q);
  const dots = [[-7, -9], [4, -19], [6, -3], [19, -16], [20, 3], [31, -7], [8, 12], [28, 13], [-7, 5]].map(q);
  return form(band, c, "", { k: R.k, w: R.w * 0.9, q: 0.03 }) + form(pts, c, `<path d="${path([[40, 2], [22, 8], [2, 10], [-10, 14], [4, 30], [44, 26]].map(q))}" fill="${c.s}" opacity=".6"/>` + dotsPath(dots, 5.6 * w * R.s, dot.f) + [[-9, -3], [0, -1], [9, 1]].map(([y0, y1]) => taperLine([[38, y0], [30, y0 * 0.9 + y1], [23, y0 * 0.8 + y1 * 2]].map(q), R.w * 0.5, { col: c.d, a: 0.05, b: 0.8 })).join(""), { k: R.k, w: R.w, q: 0.04, open: [[1, 9]] });
}
export const dotsPath = (L, w, col) => `<path d="${L.map((p) => `M${f1(p[0])} ${f1(p[1])}h.1`).join("")}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round"/>`;

// =====================================================================================================================================
// LEGS: one soft tube hip - knee - ankle, a foot in its sandal. Every view of the foot has the same points, so one view can turn into the next
// =====================================================================================================================================
const FOOT = {
  side: { skin: [[-11, -12], [-12, 6], [-19, 19], [-14, 30], [6, 32], [29, 31], [44, 25], [38, 15], [18, 6], [11, -12]], sole: [[-20, 26], [0, 31.5], [22, 31], [44, 25], [47, 30], [26, 36.5], [0, 38], [-19, 34.5]], st: [[[-24, 9], [-14, 17], [-8, 40]], [[-7, 41], [2, 17], [17, -3]], [[16, 41], [25, 23], [43, 11]]], toe: [[30, 26], [30, 20], [34, 16]] },
  front: { skin: [[-11, -11], [-13, 6], [-19, 16], [-24, 26], [-19, 33], [-6, 34], [8, 32], [13, 24], [12, 11], [11, -11]], sole: [[-25, 27], [-12, 33], [2, 33], [14, 27], [15.5, 32.5], [4, 39], [-13, 40], [-26, 34]], st: [[[-20, 2], [0, 5], [18, 1]], [[-27, 21], [-6, 10], [18, 18]], [[-27, 21], [-6, 10], [18, 18]]], toe: [[-9, 33], [-8, 28], [-9, 24]] },
  up: { skin: [[-11.5, -11], [-20, 9], [-31, 36], [-35, 56], [-24, 64], [-4, 56], [17, 42], [25, 25], [20, 8], [10, -11]], sole: [[-31, 56], [-11, 33], [9, 24], [25, 27], [22, 42], [3, 55], [-16, 64], [-31, 65]], st: [[[-27, 18], [-6, 3], [15, 1]], [[-37, 47], [-9, 17], [29, 11]], [[-37, 47], [-9, 17], [29, 11]]], toe: [[14, 24], [15, 20], [14, 17]] },
  hang: { skin: [[-11, -11], [-15, 9], [-19, 23], [-18, 35], [-8, 41], [3, 40], [11, 31], [14, 16], [13, 4], [11, -11]], sole: [[-20, 12], [-17, 34], [-2, 40], [13, 29], [17, 33], [2, 47], [-20, 43], [-25, 14]], st: [[[-21, 8], [0, 15], [19, 7]], [[-25, 21], [-4, 30], [19, 19]], [[-25, 21], [-4, 30], [19, 19]]], toe: [[-6, 40], [-5, 36], [-6, 33]] },
  heel: { skin: [[-10, -11], [-10.5, 6], [-13, 16], [-14, 26], [-5, 32], [6, 32], [14, 26], [13, 16], [10.5, 6], [10, -11]], sole: [[-16, 23], [-5, 31], [5, 31], [16, 23], [17, 32], [6, 37], [-6, 37], [-17, 32]], st: [[[-17, 6], [0, 11], [17, 6]], [[-14, 25], [-14, 20], [-10, 15]], [[-14, 25], [-14, 20], [-10, 15]]], toe: [[0, 30], [0, 30], [0, 30]] },
  kick: { skin: [[-10, -11], [-13, 2], [-15, 14], [-15, 28], [-6, 40], [7, 40], [15, 28], [15, 14], [13, 2], [10, -11]], sole: [[-15, 12], [-10, -5], [8, -5], [15, 11], [16, 27], [8, 43], [-7, 43], [-16, 27]], st: [[[-18, -1], [0, 2], [18, -1]], [[-14, 14], [-14, 10], [-12, 6]], [[-14, 14], [-14, 10], [-12, 6]]], toe: [[0, 40], [0, 40], [0, 40]] } };
const mixP = (a, b, u) => a.map((p, i) => mid(p, b[i], u));
// o = { v view, to, u, rot deg, sx 1 | -1 (mirror), w: [hip, knee, calf, ankle] half widths, hem: how far down the cloth's shadow falls (0..1 of the leg), far, id, planted, size }
export function leg(R, sk, who, hip, knee, ankle, o = {}) {
  const fr = clamp(+(o.far ?? 0)), [wh, wk, wc, wa] = o.w ?? (who === "nilo" ? [17, 14.5, 14, 11] : [15, 12, 12.2, 9]), c = fr ? { f: mix(sk.f, sk.s, 0.55 * fr), s: mix(sk.s, sk.d, 0.5 * fr), d: sk.d, h: mix(sk.h, sk.f, fr) } : sk, a = (o.rot ?? 0) * D, sx = o.sx ?? 1, z = o.size ?? 1;
  const A = FOOT[o.v ?? "front"], B = o.to && o.u ? FOOT[o.to] : null, uu = clamp(o.u ?? 0), G = (g) => B ? mixP(A[g], B[g], uu) : A[g], ro = ([x, y]) => { x *= sx * z; y *= z; return R.T([ankle[0] + x * Math.cos(a) - y * Math.sin(a), ankle[1] + x * Math.sin(a) + y * Math.cos(a)]); }, ST = B ? A.st.map((s, i) => mixP(s, B.st[i], uu)) : A.st;
  const Cn = sample([hip, mid(hip, knee, 0.55), knee, mid(knee, ankle, 0.5), ankle].map(R.T), R.k < 150 ? 2 : 3), w = (s) => (s < 0.5 ? lerp(wh, wk, ease(s * 2)) : s < 0.72 ? lerp(wk, wc, ease((s - 0.5) / 0.22)) : lerp(wc, wa, ease((s - 0.72) / 0.28))) * R.s;
  const pts = tubePts(Cn, w, { tip: false }), h = o.hem ?? 0, n = Cn.length;
  const shadow = h ? `<path d="${path(tubePts(Cn.slice(0, Math.max(3, Math.round(n * h))), (s) => w(s * h) + 4))}" fill="${c.s}" opacity=".8"/>` : "";
  let s = form(pts, c, shadow, { k: R.k, w: R.w, q: 0.06, open: [[0, n - 1], [n, 2 * n - 1]] });
  const sd = C.sandal, sw = 7.6 * z * R.s, strap = (L, i) => { const d = path(L.map(ro), false); return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f1(sw + R.w * 1.15)}"/><path d="${d}" fill="none" stroke="${i ? sd.f : sd.f}" stroke-width="${f1(sw)}"/>`; };
  const skin = G("skin").map((q, i) => (i === 0 || i === 9 ? [...ro(q), 1] : ro(q))), sole = G("sole").map(ro), ld = o.v === "up" || o.to === "up" || o.v === "kick" || o.to === "kick";
  s += form(skin, { f: c.f, s: c.s }, ST.map(strap).join("") + (R.w > 3.4 ? taperLine(G("toe").map(ro), R.w * 0.6, { col: c.d }) : ""), { k: R.k, w: R.w, q: 0.04, ink: false }) + ink(path([mid(skin[0], skin[1], 0.12), ...skin.slice(1, -1), mid(skin[9], skin[8], 0.12)], false), R.w);
  s += form(sole, ld ? { f: sd.s, s: sd.d, h: sd.f } : { f: sd.f, s: sd.s, h: sd.h }, "", { k: R.k, w: R.w * 0.95, q: 0.03 });
  const side = o.v === "side", q2 = (p) => p.slice(0, 2);
  // the log gets the anatomy: a standing leg's hip sits inside the cloth and its knee half way down (as dg-girl.mjs does)
  const hipY = !o.fore && o.planted ? { nilo: -190, luz: -236, abuela: -300 }[who] : null, hp = hipY ? [hip[0] * 0.8, hipY] : hip, kn = hipY ? mid(hp, ankle) : knee;
  logLeg({ owner: `${who}.leg${o.id ?? 0}`, fig: who, hip: q2(R.T(hp)), knee: q2(R.T(kn)), ankle: q2(R.T(ankle)), heel: q2(side ? ro([-19, 32]) : ro([0, 34])), toe: q2(side ? ro([44, 30]) : ro([4, 36])), k: 1, headH: R.k * (who === "nilo" ? 0.6 : 0.75), fwd: side ? [R.f * sx, 0] : [0, 0], fore: o.fore ?? 1, planted: o.planted ?? false, pelvis: q2(R.T(o.pelvis ?? [0, hip[1]])) });
  return s;
}

// =====================================================================================================================================
// CLOTH
// =====================================================================================================================================
const curveAt = (P) => { const S = sample(P, 5), L = [0]; for (let i = 1; i < S.length; i++) L.push(L[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1])); const T = L[L.length - 1] || 1; return (u) => { const v = clamp(u) * T; let i = 1; while (i < L.length - 1 && L[i] < v) i++; return mid(S[i - 1], S[i], (v - L[i - 1]) / (L[i] - L[i - 1] || 1)); }; };
// a skirt as a patch between four typed curves (DU): waist left -> right, hem left -> right, the two sides from the waist down. Dots, folds and the white band follow it.
export function skirt(R, c, dot, o) {
  const Wc = curveAt(o.waist), Hc = curveAt(o.hem), L = curveAt([o.waist[0], ...(o.left ?? []), o.hem[0]]), Q = curveAt([o.waist[o.waist.length - 1], ...(o.right ?? []), o.hem[o.hem.length - 1]]), w0 = Wc(0), w1 = Wc(1), h0 = Hc(0), h1 = Hc(1);
  const q = (u, v) => { const a = L(v), b = Q(v), x = Wc(u), y = Hc(u); return [0, 1].map((i) => lerp(a[i], b[i], u) + lerp(x[i], y[i], v) - lerp(lerp(w0[i], w1[i], u), lerp(h0[i], h1[i], u), v)); };
  const pts = [...o.waist, ...(o.right ?? []), ...[...o.hem].reverse(), ...[...(o.left ?? [])].reverse()].map((p) => [...p.slice(0, 2), p[2] ?? 0]); pts[0][2] = 1; pts[o.waist.length - 1][2] = 1; const iR = o.waist.length + (o.right ?? []).length; if (!o.round) { pts[iR][2] = 1; pts[iR + o.hem.length - 1][2] = 1; }
  let ins = ""; for (const [u, wd, op = 0.6] of o.shades ?? [[0.3, 0.09], [0.62, 0.1], [0.86, 0.14]]) ins += R.shade([q(u, 0), q(u + wd * 0.25, 0.35), q(u + wd * 0.8, 0.7), q(u + wd, 1.03), q(u - wd * 0.25, 1.03), q(u - wd * 0.1, 0.5)], c.s, op);
  const D2 = []; const rows = o.rows ?? 9; for (let r = 0; r < rows; r++) { const v = (r + 0.55) / rows, n = Math.round(lerp(o.n0 ?? 4, o.n1 ?? 9, v)); for (let i = 0; i < n; i++) { const u = (i + (r % 2 ? 0.25 : 0.75)) / n; if (Math.abs(v - (o.band ?? 0.83)) > 0.035) D2.push(R.T(q(u + 0.015 * Math.sin(i * 7 + r * 3), v + 0.012 * Math.sin(i * 5 + r)))); } }
  ins += dotsPath(D2, 5.6 * R.s, dot.f);
  if (o.band !== 0) { const b = Array.from({ length: 13 }, (_, i) => R.T(q(lerp(-0.03, 1.03, i / 12), o.band ?? 0.83))); ins += `<path d="${path(b, false)}" fill="none" stroke="${dot.f}" stroke-width="${f1(4.6 * R.s)}"/>`; }
  for (const [u, v0 = 0.01, v1 = 1, b = 0.02] of o.folds ?? [[0.17], [0.36], [0.55], [0.74]]) ins += R.line([q(u, v0), q(u + b * 0.5, lerp(v0, v1, 0.33)), q(u + b, lerp(v0, v1, 0.66)), q(u, v1)], 0.75, { a: 0.03, b: v1 < 1 ? 0.8 : 0.1 });
  let s = ""; if (o.inside) s += R.F([o.hem[1], ...o.inside, o.hem[o.hem.length - 2], ...[...o.hem].reverse().slice(2, -2).map(([x, y]) => [x, y - 12])], { f: c.d, s: c.d }, "");
  return { back: s, front: R.F(pts, c, ins, { q: 0.055 }), q };
}
// Nilo's one darned patch: centre (DU), size, turn
const darn = (R, x, y, rot = 8, z = 1) => { const a = rot * D * R.f, q = ([u, v]) => { const p = R.T([x, y]); return [p[0] + (u * Math.cos(a) - v * Math.sin(a)) * R.s * z, p[1] + (u * Math.sin(a) + v * Math.cos(a)) * R.s * z, 1]; }, c = R.c.patch, st = [];
  for (const i of [-0.6, 0, 0.6]) st.push([[i * 11, -18], [i * 11 + 0.6, -10]], [[i * 11, 10], [i * 11 - 0.6, 18.5]], [[-15.5, i * 13], [-7.5, i * 13 + 0.7]], [[7.5, i * 13], [15.5, i * 13 - 0.7]]);
  return form([[-11.5, -13.5], [11, -14], [11.5, 13.5], [-11, 14]].map(q), c, "", { k: R.k, w: R.w * 0.62, q: 0.03 }) + `<path d="${st.map(([a1, b]) => { const u = q(a1), v = q(b); return `M${f1(u[0])} ${f1(u[1])}L${f1(v[0])} ${f1(v[1])}`; }).join("")}" fill="none" stroke="${INK}" stroke-width="${f1(R.w * 0.55)}" stroke-linecap="round"/>`; };
const cols = (st, sk) => { const o = st.colours ?? {}, g = (n) => o[n] ?? C[n]; return { skin: o.skin ?? o[sk] ?? C[sk], shirt: g("shirt"), patch: g("patch"), shorts: g("shorts"), dress: g("dress"), dot: g("dressDot") }; };
const neckForm = (R, sk, x, y, w, o = {}) => R.F([[x - w, y - 40], [x - w * 0.98, y - 12], [x - w * 1.35, y + 3], [x, y + 14], [x + w * 1.35, y + 3], [x + w * 0.98, y - 12], [x + w, y - 40]], sk, R.shade([[x - w - 4, y - 42], [x + w + 4, y - 42], [x + w + 2, y - 14], [x + 2, y - 5], [x - w - 2, y - 14]], sk.s, 0.9), { q: 0.03, open: [[0, 2], [4, 6]], ...o });
// =====================================================================================================================================
// NILO
// =====================================================================================================================================
export const TALL = { nilo: 4.4, luz: 4.9 };
// what every pose ends with: arms sorted into layers. A = [{ a: armOf(), s: sleeve svg, l: layer }]
const tee = (R, A, c, o) => (Rb) => teeSleeve(R, A, c, { ...o, nk: Rb.nk?.[A?.S && (o.right ?? (o.up > 0)) ? 1 : 0] });
function pack(R, who, st, { back = "", legs = "", body, arms, head, extra = {} }) {
  for (const x of arms) if (x && typeof x.s === "function") x.s = x.a ? x.s(R) : ""; let b = back, fr = "", hands = "";
  const top = R.top ?? ""; for (const x of arms) { if (!x?.a) continue; const L = x.a.layer; if (L === "back") b += x.a.arm + x.a.hand + x.s; else if (L === "split") { b += x.a.arm + x.s; hands += x.a.hand; } else if (L === "under") { b += x.a.arm; fr += x.s; hands += x.a.hand; } else if (L === "underBack") { b += x.a.arm + x.a.hand; fr += x.s; } else if (L === "over") hands += x.a.arm + x.s + x.a.hand; else { fr += x.a.arm + x.s; hands += x.a.hand; } }
  const H = R.T(head), at = { headAt: { x: H[0], y: H[1], k: R.k, yaw: (st.headYaw ?? extra.yaw ?? 0) * R.f, roll: (extra.roll ?? 0) * R.f + R.rot([head[0], head[1] + 60]) }, neck: R.T([head[0], head[1] + 58]) };
  const v = arms.filter((x) => x?.a), srt = [...v].sort((p, q) => p.a.S[0] - q.a.S[0]), L = srt[0]?.a, Rr = srt[srt.length - 1]?.a;
  Object.assign(at, { handL: L?.at.grip, handR: Rr?.at.grip, wristL: L?.wrist, wristR: Rr?.wrist, shoulderL: L?.S, shoulderR: Rr?.S, hands: Object.fromEntries(v.map((x) => [x.n, x.a.at])), miss: Object.fromEntries(v.map((x) => [x.n, x.a.miss])), parts: Object.fromEntries(v.map((x) => [x.n, x.a.arm + x.s + x.a.hand])), T: R.T, ...extra.at });
  return { back: b, front: legs + body + fr + top, hands, handsUnder: "", at };
}
const NB = -58;                                                                    // head centre above the neck's base
// ---------- the shirt, three drawings
// front, a little turned to screen left (key-I4). Typed 4.52 hh: chin -352
const topInk = (R, ...L) => { R.top = L.map((P) => R.line(P, 1.08, { a: 0.02, b: 0.3 })).join(""); };
function shirtFront(R, o = {}) {
  R.nk = [[-21, -353], [27, -353]];
  const c = R.c.shirt, d = c.d, px = o.patchX ?? -22 * R.f;
  const pts = [[-22, -353], [-38, -345], [-45, -328], [-42, -300], [-41, -262], [-45, -230], [-51, -198, 1], [-30, -194], [0, -191], [28, -193], [54, -197, 1], [50, -230], [47, -262], [48, -300], [50, -328], [44, -343], [28, -352]];
  return neckForm(R, R.c.skin, 1, -352, 15.5) + R.F(pts, c, R.shade([[-52, -262], [-40, -300], [-24, -330], [-20, -280], [-31, -230], [-30, -188], [-56, -190]], c.s, 0.75) + R.shade([[49, -300], [40, -270], [44, -230], [42, -188], [60, -188], [60, -300]], c.s, 0.6) + R.line([[-14, -312], [-19, -288], [-23, -262]], 0.6, { col: c.d, b: 0.8 }) + R.line([[30, -205], [24, -224], [12, -238]], 0.6, { col: c.d, b: 0.8 }) + R.line([[4, -200], [6, -214], [2, -230]], 0.5, { col: c.d, b: 0.8 }), { open: [[1, 15]] })
    + R.F([[-19, -354], [-10, -346], [5, -342, 1], [9.5, -320, 1], [14, -342, 1], [21, -347], [26, -354], [10, -362], [-6, -362]], R.c.skin, R.shade([[-22, -366], [30, -366], [24, -349], [6, -344], [-14, -350]], R.c.skin.s, 0.9), { q: 0.02, open: [[0, 6]] }) + (o.patch === false ? "" : darn(R, px, -221, -4));
}
// 3/4 to screen right (key-I1). Typed 4.0 hh: chin -300
function shirt34(R, o = {}) {
  R.nk = [[1, -291], [34, -283]];
  const c = R.c.shirt;
  const pts = [[0, -291], [-14, -283], [-24, -262], [-30, -232], [-37, -200], [-44, -168, 1], [-28, -161], [-8, -156.5], [16, -153.5], [34, -154.5], [43, -159, 1], [42.5, -190], [42, -230], [41, -258], [37, -275], [31, -283], [16, -289]];
  return neckForm(R, R.c.skin, 14, -292, 14.5) + R.F(pts, c, R.shade([[-50, -166], [-36, -200], [-26, -240], [2, -236], [-6, -200], [-8, -150], [-50, -150]], c.s, 0.6) + R.shade([[44, -262], [33, -240], [34, -200], [30, -148], [50, -148]], c.s, 0.5) + R.line([[28, -168], [22, -186], [24, -204]], 0.55, { col: c.d, b: 0.8 }) + R.line([[8, -262], [12, -240], [11, -218]], 0.5, { col: c.d, a: 0.5, b: 0.6 }), { open: [[1, 15]] })
    + R.F([[0, -293], [12, -288], [25, -281.5, 1], [31.5, -257, 1], [33, -282, 1], [35, -288], [24, -297], [10, -300]], R.c.skin, R.shade([[-4, -303], [40, -300], [36, -290], [26, -285], [10, -291]], R.c.skin.s, 0.9), { q: 0.02, open: [[0, 5]] }) + darn(R, 9, -179, 10 * R.f, 0.98);
}
const shortsTone = (R, L) => R.shade(L, R.c.shorts.s, 0.85);
// from behind (key-I5). chin -340
function shirtBack(R) {
  R.nk = [[-19, -345], [19, -345]];
  const c = R.c.shirt; const pts = [[-18, -345], [-36, -339], [-46, -322], [-45, -296], [-44, -262], [-47, -225], [-51, -192, 1], [-28, -186], [0, -183], [28, -184], [50, -188, 1], [46, -225], [43, -262], [44, -296], [46, -322], [37, -338], [18, -345]];
  return R.F(pts, c, R.shade([[46, -330], [30, -300], [32, -250], [28, -178], [58, -178], [56, -300]], c.s, 0.6) + R.line([[-32, -340], [-38, -326], [-41, -312]], 0.6, { a: 0.1, b: 0.6 }) + R.line([[33, -340], [38, -326], [40, -312]], 0.6, { a: 0.1, b: 0.6 }) + R.line([[-8, -300], [-14, -270], [-26, -244]], 0.6, { col: c.d, a: 0.5, b: 0.7 }) + R.line([[10, -196], [14, -218], [10, -240]], 0.55, { col: c.d, b: 0.8 }), { open: [[1, 15]] }) + neckForm(R, R.c.skin, 0, -350, 14) + R.F([[-19, -346], [0, -338], [19, -346], [17, -340], [0, -332], [-17, -340]], c, "", { q: 0.01 });
}
// one trouser leg that follows its thigh: hip -> toward the knee, a flat wide end that shows its inside when it looks at us
function trouser(R, hip, knee, o = {}) {
  const c = R.c.shorts, L = o.len ?? 0.72, e = mid(hip, knee, L), dx = knee[0] - hip[0], dy = knee[1] - hip[1], l = Math.hypot(dx, dy) || 1, X = [dx / l, dy / l], Y = [-X[1], X[0]], w0 = o.w0 ?? 25, w1 = o.w1 ?? 28, q = (b, a, v, z) => [b[0] + X[0] * a + Y[0] * v, b[1] + X[1] * a + Y[1] * v, z];
  const pts = [q(hip, -14, w0 * 0.7), q(hip, 0, w0), q(e, -12, w1 * 0.98), q(e, 0, w1, 1), q(e, 5, w1 * 0.4), q(e, 5, -w1 * 0.4), q(e, 0, -w1, 1), q(e, -12, -w1 * 0.98), q(hip, 0, -w0), q(hip, -14, -w0 * 0.7)];
  const fr = clamp(+(o.far ?? 0)), cc = fr ? { f: mix(c.f, c.s, 0.6 * fr), s: mix(c.s, c.d, 0.5 * fr), d: c.d, h: mix(c.h, c.f, fr) } : c; let s = R.F(pts, cc, R.shade([q(hip, -10, -w0 * 0.1), q(e, 0, -w1 * 0.35), q(e, 10, -w1 * 0.2), q(e, 10, -w1 * 1.2), q(hip, -10, -w0 * 1.2)], c.s, 0.55) + R.line([q(hip, 6, w0 * 0.2), q(hip, l * L * 0.4, w1 * 0.05), q(e, -10, -w1 * 0.1)], 0.55, { col: c.d, a: 0.4, b: 0.7 }), { q: 0.05, open: [[1, 8]] });
  if (o.mouth) s += R.F([q(e, -1, w1 * 0.95), q(e, -8 * o.mouth - 3, w1 * 0.55), q(e, -12 * o.mouth - 3, 0), q(e, -8 * o.mouth - 3, -w1 * 0.55), q(e, -1, -w1 * 0.95), q(e, 5, -w1 * 0.4), q(e, 5, w1 * 0.4)], { f: c.d, s: c.d }, "", { w: R.w * 0.9 });
  return s;
}
const seat = (R, y0, y1, w0, w1, dx = 0) => R.F([[-w0, y0], [-w1 + dx, y1], [dx, y1 + 9], [w1 + dx, y1], [w0, y0]], R.c.shorts, R.shade([[-w0 - 4, y0 - 6], [w0 + 4, y0 - 6], [w0 + 4, y0 + 13], [0, y0 + 18], [-w0 - 4, y0 + 13]], R.c.shorts.s, 0.9), { q: 0.03, open: [[0, 1], [3, 4]] });
const teeSl = { len: 50, wid: 1 };
const NILO = {
  // key-I1: 3/4 to screen right, head up
  stand(st, c) {
    const R = rig(st, [0, 0], [leanW(0, -110, 120, st.lean ?? 0), chestW(6, -262, 60, st), swayW(-250, 150, st, 0.5)], [4.0, st.tall ?? 4.4]); R.c = c; const sk = c.skin, sh = c.shorts;
    const near = armOf(R, sk, "nilo", "L", { S: [-7, -270], W: [-21, -166], bend: 1, side: -1, l: [0.55, 0.52] }, st.near), far = armOf(R, sk, "nilo", "R", { S: [32, -266], W: [41, -160], bend: -1, side: 1, l: [0.52, 0.5], layer: "underBack" }, st.far);
    const legs = leg(R, sk, "nilo", [18, -140], [16, -80], [15, -38], { v: "side", size: 0.93, hem: 0.45, id: 1, planted: true, pelvis: [0, -150], far: 0 }) + leg(R, sk, "nilo", [-18, -140], [-20, -75], [-21, -30], { v: "side", hem: 0.42, id: 0, planted: true, pelvis: [0, -150], w: [17, 14.5, 14, 11.5] });
    const short = R.F([[-38, -168, 1], [-41, -140], [-45, -112, 1], [-26, -105], [-4, -101], [9, -101, 1], [36, -103, 1], [37, -130], [37, -166, 1]], sh, shortsTone(R, [[-46, -170], [42, -170], [42, -146], [10, -145], [-20, -149], [-46, -156]]) + shortsTone(R, [[20, -152], [9, -101], [20, -98], [27, -125]]) + R.line([[20, -150], [15, -128], [9.5, -101]], 0.95, { a: 0.3, b: 0.05 }), { open: [[0, 8]] });
    return pack(R, "nilo", st, { legs, body: short + shirt34(R), arms: [{ n: "far", a: far, s: tee(R, far, c.shirt, { len: 44, wid: 0.56, up: 1, hole: false }) }, { n: "near", a: near, s: tee(R, near, c.shirt, { ...teeSl, len: 50, wid: 1.0, up: -1 }) }], head: [13, -348], extra: { yaw: 40, roll: 0 } });
  },
  // key-I4: front, head turned to the left (typed); near = the arm on screen left, far = the one on screen right
  standSide(st, c, o = {}) {
    const R = rig(st, o.org ?? [0, 0], [leanW(0, -150, 130, st.lean ?? 0), chestW(2, -310, 60, st), swayW(-300, 150, st, 0.5), ...(o.warps ?? [])], [4.52, st.tall ?? 4.4]); R.c = c; const sk = c.skin, sh = c.shorts;
    const A = o.arms ?? {}, near = armOf(R, sk, "nilo", "L", A.near ?? { S: [-35, -330], W: [-96, -244], bend: 1, l: [0.57, 0.53], side: -1, pose: "open", layer: "under" }, st.near), far = armOf(R, sk, "nilo", "R", A.far ?? { S: [40, -330], W: [56, -221], bend: -1, l: [0.57, 0.53], side: 1, layer: "under" }, st.far);
    const legs = o.legs ?? leg(R, sk, "nilo", [24, -160], [23, -90], [20, -32], { v: "side", size: 0.95, hem: 0.4, id: 1, planted: true, pelvis: [0, -160] }) + leg(R, sk, "nilo", [-28, -160], [-32, -90], [-36, -36], { v: "front", hem: 0.4, id: 0, planted: true, pelvis: [0, -160] });
    const short = o.shorts ?? R.F([[-45, -205, 1], [-49, -165], [-55, -125, 1], [-28, -120], [-1, -119, 1], [24, -122], [48, -124, 1], [49, -160], [48, -205, 1]], sh, shortsTone(R, [[-56, -210], [56, -210], [56, -181], [10, -180], [-20, -183], [-56, -188]]) + shortsTone(R, [[8, -182], [-1, -118], [16, -118], [20, -150]]) + R.line([[8, -184], [3, -150], [-1, -119]], 0.95, { a: 0.2, b: 0.05 }), { open: [[0, 8]] });
    return pack(R, "nilo", st, { legs, body: short + shirtFront(R), arms: [{ n: "far", a: far, s: tee(R, far, c.shirt, { ...teeSl, up: 1 }) }, { n: "near", a: near, s: tee(R, near, c.shirt, { ...teeSl, up: -1 }) }], head: [o.hx ?? 1, -404], extra: { yaw: o.yaw ?? -35, roll: o.roll ?? 0 } });
  },
  // front from the base of the neck down (4, 7, 19). fist: true = the near fist holds the broken whisk before his chest
  bust(st, c) {
    const F = st.fist ? { S: [-37, -328], G: [st.fistAt?.[0] ?? 2, st.fistAt?.[1] ?? -268], elbow: [-60, -272], bend: 1, side: 1, ang: -50, bendMax: 60, pose: "fist", layer: "over", fix: true } : null, z = st.sq ?? 0;
    const held = F && ((at) => whiskPiece("shaft", { x: at.grip[0], y: at.grip[1], ang: 14, k: st.k, side: 1 }) + whiskPiece("star", { x: at.grip[0] + 0.03 * st.k, y: at.grip[1] + 0.02 * st.k, ang: -26, k: st.k }));
    return NILO.standSide({ ...st, near: { ...(F && held ? { held } : {}), ...st.near } }, c, { org: [0, -346], yaw: -20, arms: { near: F ?? { S: [-37, -330], W: [-55, -221], bend: 1, l: [0.57, 0.53], side: -1, layer: "under" }, far: { S: [40, -330], W: [57, -221], bend: -1, l: [0.57, 0.53], side: 1, layer: "under" } } });
  },
  // pulled to screen left by his arm (near), the weight leaning back to screen right; pull 0..1
  lean(st, c) {
    const u = st.pull ?? 1, a = lerp(4, 17, u), sk = c.skin, dig = Math.sin(TAU * (st.t ?? 0) * 1.6) * 1.5 * u, R0 = { ...st, lean: a + dig + (st.lean ?? 0) }, hl = [-20, -178], hr = [22, -178];
    const kL = [lerp(-28, -52, u), -100], kR = [lerp(28, 22, u), -98], aL = [lerp(-34, -76, u), -34], aR = [lerp(34, 12, u), -34];
    const R = rig(R0, [0, 0], [], [4.52, st.tall ?? 4.4]); R.c = c;
    const legs = leg(R, sk, "nilo", hr, kR, aR, { v: "front", sx: -1, hem: 0.5, id: 1, planted: true, pelvis: [-20, -170] }) + leg(R, sk, "nilo", hl, kL, aL, { v: "side", sx: -1, rot: -10 * u, hem: 0.5, id: 0, planted: true, pelvis: [-20, -170] });
    return NILO.standSide(R0, c, { legs, shorts: trouser(R, hr, kR) + trouser(R, hl, kL) + seat(R, -206, -176, 44, 42), hx: 4, yaw: 45, arms: { near: { S: [-37, -328], W: [-128, -330], bend: -1, side: -1, pose: "held", layer: "under" }, far: { S: [40, -328], W: [104, -270], bend: 1, side: 1, pose: "open", layer: "under" } } });
  },
  // key-I5: from behind, walking up into the picture to the right; phase in steps
  back(st, c) {
    const p = st.phase ?? 0.12, sw = Math.sin(TAU * p / 2), am = st.walk ?? 1, R = rig(st, [0, 0], [leanW(0, -150, 160, st.lean ?? 5), chestW(0, -300, 60, st), swayW(-280, 150, st, 0.6)], [4.4, st.tall ?? 4.4]); R.c = c; const sk = c.skin;
    const hl = [-21, -172], hr = [21, -172], aL = [-24 - 16 * sw * am, -42 + 8 * sw * am - 10 * Math.max(0, Math.cos(TAU * p / 2)) * am], aR = [24 + 16 * sw * am, -40 - 6 * sw * am - 10 * Math.max(0, -Math.cos(TAU * p / 2)) * am], kL = [lerp(hl[0], aL[0], 0.5) + 3, -104], kR = [lerp(hr[0], aR[0], 0.5) + 5, -104];
    const legs = leg(R, sk, "nilo", hl, kL, aL, { v: "side", size: 0.95, hem: 0.45, id: 0, planted: true, pelvis: [0, -170] }) + leg(R, sk, "nilo", hr, kR, aR, { v: "side", hem: 0.45, id: 1, planted: true, pelvis: [0, -170] });
    const near = armOf(R, sk, "nilo", "R", { S: [39, -322], W: [82, -228], bend: -1, l: [0.57, 0.53], side: 1, layer: "under" }, st.near), far = armOf(R, sk, "nilo", "L", { S: [-39, -322], W: [-55, -213], bend: 1, l: [0.57, 0.53], side: -1, layer: "under" }, st.far);
    return pack(R, "nilo", st, { legs, body: trouser(R, hl, kL) + trouser(R, hr, kR) + seat(R, -196, -170, 45, 45.5) + shirtBack(R), arms: [{ n: "far", a: far, s: tee(R, far, c.shirt, { ...teeSl, up: -1 }) }, { n: "near", a: near, s: tee(R, near, c.shirt, { ...teeSl, up: 1 }) }], head: [2, -392], extra: { yaw: 180, roll: 4 } });
  },
  // key-I7: running at us. phase 0..1 = one whole cycle (two steps); small quick steps, arms rowing
  run(st, c) {
    const p = st.phase ?? 0, b = Math.cos(TAU * 2 * (p - 0.12)), bob = 7 * b, R = rig(st, [0, 0], [leanW(0, -150, 150, (st.lean ?? 0) + 3 * Math.sin(TAU * p)), ([x, y]) => [x + 3 * Math.sin(TAU * p) * ss(-60, -180, y), y + bob * ss(-60, -170, y)], chestW(0, -300, 60, st)], [4.4, (st.tall ?? 4.4) - 0.12]); R.c = c; const sk = c.skin;
    const LG = runFront(p, "nilo"), RG = runFront(p + 0.5, "nilo"), one = (g, m, id) => ({ z: g.z, s: leg(R, sk, "nilo", [m * 20, -168], [m * g.k[0], g.k[1]], [m * g.a[0], g.a[1]], { v: g.v, to: g.to, u: g.u, sx: m, size: 1 + 0.16 * Math.max(-0.5, g.z), hem: 0.45, id, far: clamp(-g.z * 1.2), fore: 0.7 }) + trouser(R, [m * 21, -172], [m * g.k[0], g.k[1]], { len: 0.8, w0: 25, w1: 29, mouth: clamp(g.z) * 0.9, far: clamp(-g.z * 1.2) }) });
    const L = [one(LG, -1, 0), one(RG, 1, 1)].sort((x, y) => x.z - y.z), sL = Math.sin(TAU * p + 0.5) * (st.row ?? 1), A = (m, s, tag) => armOf(R, sk, "nilo", tag, { S: [m * 39, -320], ...rowArm(m, s, [[80, -274], [106, -232]], [[74, -274], [58, -300]]), side: m, pose: "fist", layer: "under", l: [0.6, 0.56] }, m < 0 ? st.near : st.far);
    const near = A(-1, sL, "L"), far = A(1, -sL, "R"), fl = 5 * Math.sin(TAU * 2 * (p - 0.22)), W = R;
    R.nk = [[-20, -342], [20, -342]];
    const shirt = (() => { const cc = c.shirt, h = [[-52, -196, 1], [-34, -184 + fl * 0.6], [-10, -180 + fl], [16, -190 + fl], [38, -200 + fl * 0.8], [56, -204, 1]]; return neckForm(W, sk, 0, -340, 15) + W.F([[-20, -342], [-38, -336], [-46, -318], [-41, -290], [-40, -250], [-46, -222], ...h, [50, -230], [42, -258], [42, -290], [46, -318], [38, -336], [20, -342]], cc, W.shade([[54, -310], [30, -280], [32, -240], [38, -186], [66, -186]], cc.s, 0.6) + W.line([[-34, -320], [-26, -300], [-6, -288]], 0.7, { col: cc.d, a: 0.05, b: 0.6 }) + W.line([[34, -320], [30, -302], [18, -290]], 0.7, { col: cc.d, a: 0.05, b: 0.6 }) + W.line([[2, -308], [6, -290], [2, -266]], 0.6, { col: cc.d, a: 0.05, b: 0.7 }) + W.line([[-8, -200], [10, -214], [36, -226]], 0.8, { col: cc.d, a: 0.2, b: 0.5 }), { open: [[1, 16]] }) + W.F([[-20, -344], [-12, -326], [2, -311], [13, -326], [20, -344], [0, -352]], sk, W.shade([[-24, -356], [24, -356], [20, -334], [2, -324], [-18, -334]], sk.s, 0.85), { q: 0.02, open: [[0, 4]] }) + darn(W, -24 * W.f, -222 + fl * 0.4, 12); })();
    return pack(R, "nilo", st, { legs: L.map((x) => x.s).join("") + seat(R, -204, -170, 44, 45.5), body: shirt, arms: [{ n: "far", a: far, s: tee(R, far, c.shirt, { ...teeSl, len: 46, up: 1 }) }, { n: "near", a: near, s: tee(R, near, c.shirt, { ...teeSl, len: 46, up: -1 }) }], head: [2, -390], extra: { yaw: 12 } });
  },
  // key-I8: at the table, both fists up with joy (up 0..1); y = base of the neck; the table covers what is below -180
  table(st, c) {
    const u = st.up ?? 1, j = 2 * Math.sin(TAU * (st.t ?? 0) * 2.2) * u;
    return NILO.standSide(st, c, { org: [0, -346], yaw: 20, legs: "", arms: { near: { S: [-38, -328], G: [lerp(-50, -28, u), lerp(-214, -300, u) + j], bend: -1, elbow: u ? [-60, -272] : undefined, side: 1, ang: u ? -72 : undefined, pose: u ? "fist" : "rest", layer: "front", bendMax: 70 }, far: { S: [41, -328], G: [lerp(50, 32, u), lerp(-212, -302, u) - j], bend: 1, elbow: u ? [64, -272] : undefined, side: -1, ang: u ? 72 : undefined, pose: u ? "fist" : "rest", layer: "front", bendMax: 70 } } });
  },
  // 14-17: sitting on the root between her knees; y = the soles; his seat is 1.05 hh above them; swing 0..1 = his feet dangle and swing
  sitBetween(st, c) {
    const R = rig(st, [0, 0], [([x, y]) => [x, y < -105 ? y + 74 : y], leanW(0, -110, 130, st.lean ?? 0), chestW(0, -232, 60, st)], [4.4, st.tall ?? 4.4]); R.c = c; const sk = c.skin, t = st.t ?? 0, sg = st.swing ?? 0.4, s1 = 9 * sg * Math.sin(TAU * t / 1.9), s2 = 9 * sg * Math.sin(TAU * t / 1.9 + 2.2);
    const R0 = rig(st, [0, 0], [], [4.4, st.tall ?? 4.4]); R0.c = c;
    const legs = [[-1, s1, 0], [1, s2, 1]].map(([m, q, id]) => leg(R0, sk, "nilo", [m * 24, -112], [m * 27, -84], [m * 27 + q, -34 - Math.abs(q) * 0.4], { v: "front", sx: m < 0 ? 1 : -1, id, hem: 0.62, rot: -q, fore: 0.6, w: [22, 17, 14, 11] })).join("");
    const lap = R0.F([[-45, -140, 1], [-53, -116], [-55, -90], [-50, -78, 1], [-28, -72], [-5, -78, 1], [0, -98, 1], [5, -78, 1], [28, -72], [50, -78, 1], [55, -90], [53, -116], [45, -140, 1]], c.shorts, shortsTone(R0, [[-60, -146], [60, -146], [60, -114], [28, -108], [0, -112], [-28, -108], [-60, -114]]) + R0.line([[-28, -108], [-27, -98], [-32, -90]], 0.5, { col: c.shorts.d, b: 0.8 }) + R0.line([[28, -108], [27, -98], [32, -90]], 0.5, { col: c.shorts.d, b: 0.8 }) + R0.line([[0, -118], [0.5, -106], [0, -97]], 0.9, { a: 0.4, b: 0.05 }), { open: [[0, 12]] });
    const near = armOf(R, sk, "nilo", "L", { S: [-39, -322], G: [-30, -180], bend: 1, side: 1, pose: "rest", layer: "front", ang: 40, bendMax: 60 }, st.near), far = armOf(R, sk, "nilo", "R", { S: [40, -322], G: [30, -180], bend: -1, side: -1, pose: "rest", layer: "front", ang: -40, bendMax: 60 }, st.far);
    const R2 = { ...R }; const G = rig({ ...st }, [0, 0], [([x, y]) => [x, y + 74], leanW(0, -110, 130, st.lean ?? 0), chestW(0, -232, 60, st)], [4.52, st.tall ?? 4.4]); G.c = c;
    const sh = shirtFront(G); R2.nk = [[-21, -340], [27, -340]]; return pack(R2, "nilo", st, { legs, body: lap + sh, arms: [{ n: "far", a: far, s: tee(R, far, c.shirt, { ...teeSl, up: 1 }) }, { n: "near", a: near, s: tee(R, near, c.shirt, { ...teeSl, up: -1 }) }], head: [0, -392], extra: { yaw: 10, at: { seat: R0.T([0, -110]) } } });
  },
};
// one leg running at us: phase -> knee, ankle (x = outwards), foot view, z (1 = close to us, -1 = behind)
const RUNF = [[0, 24, -104, 6, -36, 1, 0], [0.14, 21, -98, 14, -30, 0.6, 0], [0.3, 20, -98, 24, -42, -0.1, 0.4], [0.46, 24, -106, 37, -90, -0.8, 1], [0.6, 26, -110, 38, -112, -1, 1], [0.74, 29.5, -120, 31, -92, -0.1, 0.5], [0.84, 31, -124, 23, -73, 0.5, 0], [0.93, 31, -124, 15, -62, 0.9, 0]];   // phase, knee x y, ankle x y, z, hang
function runFront(p, who) {
  const [kx, ky, ax, ay, z, hg] = cyc(RUNF, p), q = ((p % 1) + 1) % 1, up = q > 0.5 ? ss(0.845, 0.95, q) : 1 - ss(0.03, 0.14, q), h = ease(hg), s = who === "luz" ? 1.1 : 1, e = who === "luz" ? 0.8 : 1;
  return { k: [kx * e, ky * s], a: [ax * e, (ay + 34) * s - 34], z, ...(h > 0.001 ? { v: "front", to: "hang", u: h } : { v: "front", to: "up", u: up }) };
}
const sideArm = (x, s) => { const u = ease((s + 1) / 2), e = [lerp(-56, 24, u), lerp(-318, -294, u) + 10 * Math.sin(Math.PI * u)], w = [lerp(-34, 66, u), lerp(-262, -330, u) + 14 * Math.sin(Math.PI * u)]; return { elbow: [x + e[0], e[1]], W: [x + w[0], w[1]] }; };
const rowArm = (m, s, B, F) => { const u = ease((s + 1) / 2), e = mid(B[0], F[0], u), w = mid(B[1], F[1], u); return { elbow: [m * e[0], e[1] + 6 * Math.sin(Math.PI * u)], W: [m * (w[0] + 14 * Math.sin(Math.PI * u)), w[1]], fore: 0.8 }; };
export function niloBody(pose, st) { const P = NILO[pose]; if (!P) throw new Error(`niloBody: no pose "${pose}" (${Object.keys(NILO).join(" ")})`); return P(st, cols(st, "nilo")); }

// the kitchen whisk he broke: part "star" (head + a splintered bit of shaft) | "shaft" (handle with rings, splintered end). (x, y) = the point the fist holds, ang 0 = upright, k = his hh; whole: both together
export function whiskPiece(part, { x, y, ang = 0, k, w, t = 0 } = {}) {
  const s = k / 100, a = ang * D, q = ([u, v, z]) => [x + (u * Math.cos(a) - v * Math.sin(a)) * s, y + (u * Math.sin(a) + v * Math.cos(a)) * s, ...(z ? [1] : [])], c = C.whisk, lw = (w ?? lineW(k)) * 0.8, o = { k: k * 0.5, w: lw }, L = (P, col = C.notch.f, z = 0.8) => taperLine(P.map(q), lw * z, { col, a: 0.05, b: 0.05 });
  if (part === "shaft") return form([[-6, -14, 1], [-3, -23, 1], [-1, -15, 1], [2, -26, 1], [4, -16, 1], [6, -19, 1], [6, 20], [8, 24], [8, 32], [6, 36], [7, 52], [9, 62], [5, 71], [-5, 71], [-9, 62], [-7, 52], [-6, 36], [-8, 32], [-8, 24], [-6, 20]].map(q), c, "", o) + L([[-7, 26], [0, 28.5], [7, 26]]) + L([[-7, 31], [0, 33.5], [7, 31]]) + L([[-7, 54], [0, 56.5], [7, 54]]);
  const st = C.star, P = []; for (let i = 0; i < 16; i++) { const A = i / 16 * TAU - Math.PI / 2, r = i % 2 ? 14.5 : 23; P.push([Math.cos(A) * r, -56 + Math.sin(A) * r * 0.92, 1]); }
  let r = ""; for (let i = 0; i < 8; i++) { const A = i / 8 * TAU - Math.PI / 2; r += L([[0, -56], [Math.cos(A) * 20, -56 + Math.sin(A) * 18.4]], st.d, 0.65); }
  return form([[-6, -36], [-6, 2, 1], [-3, 12, 1], [-1, 4, 1], [2, 15, 1], [4, 5, 1], [6, 8, 1], [6, -36]].map(q), c, "", o) + L([[-6, -28], [0, -26], [6, -28]]) + form(P.map(q), st, r, o);
}
// =====================================================================================================================================
// LUZ
// =====================================================================================================================================
const BD = [[-16, -9], [4, -5], [22, -10], [-24, -27], [-4, -24], [15, -27], [32, -29], [-32, -46], [-13, -43], [6, -45], [25, -46], [38, -60], [-36, -66], [-20, -62]];
// the bodice from the front (typed centred, chin -390, waist -292). turn -1..1 = 3/4 toward screen left / right (DU); square neck with its white trim
function bodiceFront(R, o = {}) {
  const c = R.c.dress, sk = R.c.skin, dt = R.c.dot.f, tn = (o.turn ?? 0) * 9, X = (P) => P.map(([x, y, z]) => [x + tn * Math.max(0, 1 - (x / 52) ** 2), y, z ?? 0]);
  const pts = [[-24, -383], [-38, -377], [-46, -362], [-43, -338], [-37, -314], [-34, -291, 1], [-16, -286.5], [0, -285.5], [16, -286.5], [34, -291, 1], [37, -314], [43, -338], [46, -362], [38, -377], [24, -383]];
  topInk(R, X([[-22, -383], [-32, -380.5], [-40, -375], [-45, -366]]), X([[22, -383], [32, -380.5], [40, -375], [45, -366]]));
  const nk = [[-22, -386, 1], [-20.5, -362, 1], [0, -358.5], [20.5, -362, 1], [22, -386, 1], [0, -394]], trim = X([[-29, -384], [-27, -355.5, 1], [0, -351.5], [27, -355.5, 1], [29, -384]]);
  return neckForm(R, sk, tn * 0.8, -386, 12.5) + R.F(X(pts), c, R.shade(X([[46, -380], [30, -345], [28, -310], [22, -280], [54, -280], [58, -340]]), c.s, 0.65) + R.shade(X([[-40, -300], [0, -295], [40, -300], [40, -280], [-40, -280]]), c.s, 0.5) + dotsPath(X(BD.map(([x, y]) => [x, y - 288])).filter((p) => p[1] > -350 || Math.abs(p[0] - tn) > 30).map(R.T), 5.4 * R.s, dt)
    + R.line(X([[-18, -345], [-20, -320], [-17, -290]]), 0.5, { col: c.d, a: 0.3, b: 0.2 }) + R.line(X([[18, -345], [20, -320], [17, -290]]), 0.5, { col: c.d, a: 0.3, b: 0.2 }) + `<path d="${path(trim.map(R.T), false)}" fill="none" stroke="${dt}" stroke-width="${f1(4.2 * R.s)}"/>`, { q: 0.04, open: [[1, 13]] })
    + R.F(X(nk), sk, R.shade(X([[-26, -396], [26, -396], [23, -374], [4, -368], [-14, -376]]), sk.s, 0.85), { q: 0.02, open: [[0, 4]] });
}
function bodiceBack(R, o = {}) {
  const c = R.c.dress, sk = R.c.skin, dt = R.c.dot.f, pts = [[-22, -385], [-37, -378], [-46, -362], [-43, -338], [-37, -314], [-34, -291, 1], [-16, -286.5], [0, -285.5], [16, -286.5], [34, -291, 1], [37, -314], [43, -338], [46, -362], [37, -378], [22, -385], [0, -380]];
  topInk(R, [[-18, -384], [-32, -380.5], [-40, -375], [-45, -366]], [[18, -384], [32, -380.5], [40, -375], [45, -366]]);
  return R.F(pts, c, R.shade([[46, -380], [28, -345], [28, -310], [22, -280], [54, -280], [58, -340]], c.s, 0.6) + dotsPath(BD.concat([[2, -66], [20, -68], [-6, -82], [12, -84]]).map(([x, y]) => R.T([x, y - 288])), 5.4 * R.s, dt) + R.line([[0, -376], [0.6, -335], [0, -289]], 0.6, { col: c.d }), { q: 0.04, open: [[1, 14]] }) + neckForm(R, sk, 0, -389, 12) + R.F([[-20, -385], [0, -377], [20, -385], [18, -379], [0, -370.5], [-18, -379]], c, "", { q: 0.01 });
}
const WAIST = [[-35, -293], [-16, -288], [0, -287], [16, -288], [35, -293]], belt = (R, P = WAIST) => R.line(P, 1, { a: 0.02, b: 0.02 });
const puff = (R, A, c, up, o = {}) => puffSleeve(R, A, c.dress, c.dot, { up, ...o });
const lay = (n, a, s) => ({ n, a, s });
const LUZ = {
  // key-I4: 3/4 to screen right; the near fist before her chest, the far arm reaches out (or down); recoil 0..1 = drawn back from what she sees
  stand(st, c, o = {}) {
    const R = rig(st, o.org ?? [0, 0], [leanW(-4, -110, 220, (st.lean ?? 0) - 7 * (st.recoil ?? 0.3)), chestW(0, -340, 62, st), swayW(-270, 190, st, 0.8), ...(o.warps ?? [])], [4.9, st.tall ?? 4.9]); R.c = c; const sk = c.skin, A = o.arms ?? {};
    const rc = st.recoil ?? 0.3, legs = o.legs ?? leg(R, sk, "luz", [22, -150], [25, -92], [lerp(27, 34, rc), -40], { v: "side", size: 0.95, hem: 0.55, id: 1, planted: true, pelvis: [0, -200] }) + leg(R, sk, "luz", [-20, -150], [lerp(-24, -36, rc), -90], [lerp(-32, -56, rc), -32], { v: "side", size: 0.95, hem: 0.5, id: 0, planted: true, pelvis: [0, -200] });
    const K = skirt(R, c.dress, c.dot, o.skirt ?? { waist: WAIST, left: mixP([[-50, -262], [-60, -220], [-66, -165]], [[-55, -262], [-66, -222], [-64, -165]], rc), hem: mixP([[-80, -102], [-56, -94], [-26, -88], [4, -86], [34, -89], [62, -97], [86, -108]], [[-82, -100], [-60, -93], [-34, -87], [-4, -82], [32, -84], [70, -99], [112, -120]], rc), right: mixP([[46, -264], [60, -215], [74, -158]], [[44, -262], [64, -214], [92, -160]], rc) });
    const near = armOf(R, sk, "luz", "L", A.near ?? { S: [-38, -362], G: [4, -334], elbow: [-52, -290], bend: -1, side: 1, pose: "fist", ang: -42, bendMax: 60, layer: "front" }, st.near), far = armOf(R, sk, "luz", "R", A.far ?? { S: [40, -362], W: [92, -258], bend: -1, l: [0.6, 0.56], side: 1, pose: "open", layer: "under" }, st.far);
    return pack(R, "luz", st, { back: K.back, legs, body: K.front + (o.bodice ?? bodiceFront)(R, { turn: o.turn ?? 0.6 }) + belt(R), arms: [lay("far", far, puff(R, far, c, 1, { size: 0.94 })), lay("near", near, puff(R, near, c, -1))], head: o.head ?? [6, -441], extra: { yaw: o.yaw ?? 35, roll: o.roll ?? 0 } });
  },
  // 3/4 face shots (16, 18, 22): from the base of the neck down. near / far hang unless told
  bust(st, c, o = {}) { return LUZ.stand(st, c, { org: [0, -383], arms: { near: { S: [-39, -362], W: [-57, -232], bend: 1, l: [0.67, 0.63], side: -1, layer: "under" }, far: { S: [41, -362], W: [59, -232], bend: -1, l: [0.67, 0.63], side: 1, layer: "under" } }, ...o }); },
  // 18: turn of the shoulders only. u 0..1 = from the far side (screen right) round to screen left; the head leads (yaw 40 -> -35), shoulders 4 f later, sleeves and skirt last
  whirl(st, c) {
    const u = clamp(st.u ?? 1), hd = ease(u * 1.3), sh = ease((u - 0.14) * 1.25), lg = ease((u - 0.3) * 1.35), over = Math.sin(Math.PI * clamp((u - 0.55) / 0.45)) * 2.2, tr = lerp(1, -1, sh), sw = lerp(3, -3, lg) + over;
    return LUZ.bust({ ...st, headYaw: st.headYaw ?? lerp(40, -35, hd), sway: (st.sway ?? 0) + sw * 1.5, lean: (st.lean ?? 0) + lerp(2, -3, sh) + over * 0.6 }, c, { turn: tr, head: [lerp(6, -6, hd), -441],
      warps: [([x, y]) => [x * (1 - 0.1 * (1 - tr * tr)) + 0, y + tr * x * 0.09 * ss(-290, -350, y)]], arms: { near: { S: [lerp(-37, -42, sh), -362], W: [lerp(-66, -54, lg) - 12 * Math.sin(Math.PI * sh), -233], bend: 1, l: [0.67, 0.64], side: -1, layer: "under" }, far: { S: [lerp(42, 37, sh), -362], W: [lerp(54, 66, lg) + 12 * Math.sin(Math.PI * sh), -233], bend: -1, l: [0.67, 0.64], side: 1, layer: "under" } } });
  },
  // 24: her whole weight to screen left, both hands on his (near / far: { grip }); pull 0..1, small jerks of her own
  pull(st, c) {
    const u = st.pull ?? 1, t = st.t ?? 0, j = (0.5 + 0.5 * Math.sin(TAU * t * 1.6)) * u, a = -(lerp(5, 21, u) + j * 2.5);
    const legs = (R, sk) => "", R = rig({ ...st }, [0, 0], [], [4.9, st.tall ?? 4.9]); R.c = c;
    const L = leg(R, c.skin, "luz", [-18, -165], [lerp(-22, -34, u), -100], [lerp(-26, -30, u), -34], { v: "side", sx: -1, size: 0.95, hem: 0.5, id: 0, planted: true, pelvis: [6, -190] }) + leg(R, c.skin, "luz", [12, -165], [lerp(24, 48, u), -96], [lerp(28, 78, u), -34], { v: "side", sx: -1, rot: 6 * u, size: 0.95, hem: 0.5, id: 1, planted: true, pelvis: [6, -190] });
    return LUZ.stand({ ...st, lean: (st.lean ?? 0) + a }, c, { legs: L, turn: 0.4, yaw: st.headYaw ?? -30, roll: 6, head: [2, -441], warps: [], skirt: { waist: WAIST, left: [[-48, -262], [-60, -218], [-64, -165]], hem: [[-76, -108], [-52, -97], [-22, -90], [10, -88], [44, -91], [76, -100], [100, -114]], right: [[48, -262], [68, -212], [86, -158]] },
      arms: { far: { S: [40, -360], W: [142, -316], bend: 1, side: 1, pose: "holdHand", layer: "over", l: [0.76, 0.68] }, near: { S: [-36, -360], W: [92, -306], bend: -1, side: 1, pose: "holdHand", layer: "over", l: [0.78, 0.7] } } });
  },
  // 25, 26: walking backwards (to screen left), facing right, both hands on his face; phase = steps
  walkBack(st, c) {
    const p = st.phase ?? 0, q = ((p % 1) + 1) % 1, e = ease(q), odd = Math.floor(p) % 2 !== 0, bob = 3 * Math.sin(Math.PI * q), plant = lerp(-34, 34, 1 - e * 0.5 + 0.0), R = rig(st, [0, 0], [], [4.9, st.tall ?? 4.9]); R.c = c;
    const a1 = [lerp(-32, 6, q), -34], a2 = [lerp(38, -32, e), -34 - 22 * Math.sin(Math.PI * q)], a0 = [lerp(6, 38, q), -34 - 6 * Math.max(0, q - 0.6)], swing = a2, stand = [lerp(-32, 38, q), -34], F = (a, id, far) => leg(R, c.skin, "luz", [id ? 12 : -12, -165], [a[0] * 0.6 + 8, -98 + (a[1] + 34) * 0.4], a, { v: "side", rot: a === swing ? -12 * Math.sin(Math.PI * q) : 0, size: 0.95, hem: 0.5, id, far, planted: a !== swing, pelvis: [0, -190] });
    const legs = odd ? F(stand, 1, true) + F(swing, 0) : F(swing, 1, true) + F(stand, 0);
    return LUZ.stand({ ...st, lean: (st.lean ?? 0) + 5, sway: (st.sway ?? 0) + 2 * Math.sin(Math.PI * p) }, c, { legs, yaw: 50, warps: [([x, y]) => [x, y - bob * ss(-60, -200, y)]], arms: { far: { S: [38, -362], W: [104, -400], bend: 1, side: 1, pose: "cupChin", layer: "over", l: [0.76, 0.68] }, near: { S: [-32, -362], W: [92, -392], bend: 1, side: 1, pose: "cupChin", layer: "over" } } });
  },
  // key-I7: long strides at us, the skirt flies. phase 0..1 = a whole cycle (two strides)
  run(st, c) {
    const p = st.phase ?? 0, a = TAU * p, bob = 9 * Math.cos(2 * (a - 0.9)), S1 = Math.cos(a), R = rig(st, [0, 0], [leanW(0, -150, 200, (st.lean ?? 0) + 3.5 * Math.sin(a)), ([x, y]) => [x + 4 * Math.sin(a) * ss(-60, -200, y), y + bob * ss(-60, -170, y)], chestW(0, -340, 62, st)], [4.9, (st.tall ?? 4.9) - 0.1]); R.c = c; const sk = c.skin;
    const one = (g, m, id) => ({ z: g.z, s: leg(R, sk, "luz", [m * 15, -190], [m * g.k[0], g.k[1]], [m * g.a[0], g.a[1]], { v: g.v, to: g.to, u: g.u, sx: m, size: 1 + 0.16 * Math.max(-0.5, g.z), hem: 0.52, id, far: clamp(-g.z * 1.2), fore: 0.7, w: [16, 13.5, 13.5, 10] }) }), L = [one(runFront(p, "luz"), -1, 0), one(runFront(p + 0.5, "luz"), 1, 1)].sort((x, y) => x.z - y.z);
    // two drawings of the flying skirt (thigh forward on screen left / right) that turn into each other, a wave runs along the hem 4 f late
    const HA = [[-104, -232], [-106, -196], [-84, -168], [-62, -150], [-38, -172], [-6, -192], [22, -186], [38, -160], [60, -146], [84, -164], [96, -200]], HB = HA.map(([x, y]) => [-x, y]).reverse(), u = 0.5 - 0.5 * Math.cos(a - 0.45), H = HA.map((q, i) => { const z = mid(q, HB[i], u), v = 7 * Math.sin(2 * a - i * 0.75); const wd = st.wind ?? 0, e = Math.max(0, -z[0] * Math.sign(wd || 1) / 104); return [z[0] + v * 0.5 + wd * 9 + wd * 16 * e, z[1] + v - 26 * Math.abs(wd) * e * e]; }), K = skirt(R, c.dress, c.dot, { waist: WAIST, left: [[-58, -285], [-84, -262]], right: [[58, -285], [84, -262]], hem: H, inside: [[-50, -150], [0, -146], [50, -150]].map(([x, y]) => [x, y + 3 * Math.sin(2 * a)]), round: true, n1: 10, band: 0.84, folds: [[0.13, 0.01, 1, -0.02], [0.3, 0.01, 0.95, -0.03], [0.62, 0.01, 1, 0.03], [0.82, 0.01, 0.8, 0.03]] });
    const s = Math.sin(a + 0.5) * (st.row ?? 1), A = (m, z, tag, o) => armOf(R, sk, "luz", tag, { S: [m * 40, -360], ...rowArm(m, z, [[90, -306], [126, -262]], [[88, -302], [64, -338]]), side: m, pose: "fist", layer: "under" }, o), near = A(-1, s, "L", st.near), far = A(1, -s, "R", st.far);
    return pack(R, "luz", st, { back: "", legs: K.back + L.map((x) => x.s).join(""), body: K.front + bodiceFront(R, { turn: 0.3 * S1 }) + belt(R), arms: [lay("far", far, puff(R, far, c, 1, { size: 1.06 })), lay("near", near, puff(R, near, c, -1, { size: 1.06 }))], head: [2, -440], extra: { yaw: 12 } });
  },
  // 12 (view "back": away from us), 14 (view "left": profile 3/4, to screen right). phase 0..1 = a whole cycle
  runIn(st, c) {
    const p = st.phase ?? 0, a = TAU * p, sk = c.skin;
    if ((st.view ?? "back") === "back") {
      const R = rig(st, [0, 0], [leanW(0, -150, 200, (st.lean ?? 0) + 3 * Math.sin(a)), ([x, y]) => [x, y + 6 * Math.cos(2 * (a - 0.9)) * ss(-60, -170, y)], chestW(0, -340, 62, st)], [4.9, (st.tall ?? 4.9) - 0.1]); R.c = c;
      const K0 = [[0, 14, -112, 14, -58, 0], [0.16, 15, -106, 15, -40, 0], [0.34, 15, -100, 13, -32, 0.1], [0.5, 15, -92, 14, -84, 1], [0.64, 17, -96, 18, -104, 1], [0.8, 19, -112, 18, -84, 0.6], [0.92, 17, -116, 15, -66, 0.1]], one = (q, m, id) => { const [kx, ky, ax, ay, h] = cyc(K0, q); return { z: h, s: leg(R, sk, "luz", [m * 15, -180], [m * kx, ky], [m * ax, ay], { v: "heel", to: "kick", u: clamp(h), sx: m, hem: 0.5, id, fore: 0.7 }) }; }, L = [one(p, -1, 0), one(p + 0.5, 1, 1)].sort((x, y) => x.z - y.z);
      const H = [[-82, -138], [-56, -126], [-28, -120], [0, -120], [28, -120], [56, -126], [82, -138]].map(([x, y], i) => [x + 9 * Math.sin(a - 0.5), y + 7 * Math.sin(2 * a - i * 0.8) + 6 * Math.sin(a) * (x / 80)]), K = skirt(R, c.dress, c.dot, { waist: WAIST, left: [[-52, -268], [-68, -210]], right: [[52, -268], [68, -210]], hem: H, inside: [[-40, -122], [0, -116], [40, -122]], band: 0.86, folds: [[0.17], [0.36, 0.01, 0.8], [0.5], [0.66, 0.01, 0.75], [0.84]] });
      const s = Math.sin(a), A = (m, z, tag, o) => armOf(R, sk, "luz", tag, { S: [m * 40, -360], ...rowArm(m, z, [[90, -306], [124, -264]], [[86, -302], [80, -258]]), side: m, pose: "fist", layer: "back" }, o), near = A(1, s, "R", st.near), far = A(-1, -s, "L", st.far);
      return pack(R, "luz", st, { legs: K.back + L.map((x) => x.s).join(""), body: K.front + bodiceBack(R) + belt(R), arms: [lay("far", far, puff(R, far, c, -1)), lay("near", near, puff(R, near, c, 1))], head: [2, -440], extra: { yaw: 180 } });
    }
    const R = rig(st, [0, 0], [leanW(0, -170, 200, (st.lean ?? 0) + 9), ([x, y]) => [x, y + 6 * Math.cos(2 * (a - 0.7)) * ss(-60, -170, y)], chestW(0, -340, 62, st)], [4.9, (st.tall ?? 4.9) - 0.12]); R.c = c;
    const K0 = [[0, 64, -42, -16], [0.12, 34, -34, 0], [0.28, -20, -34, 4], [0.42, -70, -52, 34], [0.56, -92, -98, 74], [0.72, -36, -100, 48], [0.86, 36, -80, 4], [0.95, 66, -54, -14]], one = (q, id, far) => { const [x, y, r] = cyc(K0, q), h = [id ? 6 : -6, -182], an = [x, y], dx = an[0] - h[0], dy = an[1] - h[1], d = Math.min(155, Math.hypot(dx, dy)), up = 79, b = Math.sqrt(Math.max(0, up * up - d * d / 4)); return leg(R, sk, "luz", h, [h[0] + dx / 2 + dy / d * b, h[1] + dy / 2 - dx / d * b], an, { v: "side", rot: r, size: 0.93, hem: 0.45, id, far, fore: 1 }); };
    const H = [[-118, -176], [-92, -146], [-58, -132], [-24, -138], [8, -146], [40, -142], [66, -152]].map(([x, y], i) => [x + 5 * Math.sin(2 * a - 0.8), y + 7 * Math.sin(2 * a - i * 0.7)]), K = skirt(R, c.dress, c.dot, { waist: WAIST, left: [[-62, -274], [-92, -226]], right: [[46, -262], [62, -205]], hem: H, inside: [[-80, -142], [-20, -122], [44, -134]], band: 0.85 });
    const s = Math.cos(a), near = armOf(R, sk, "luz", "R", { S: [-14, -362], ...sideArm(-14, -s), side: 1, pose: "fist", layer: "front" }, st.near), far = armOf(R, sk, "luz", "L", { S: [26, -360], ...sideArm(26, s), side: 1, pose: "fist", layer: "back" }, st.far);
    return pack(R, "luz", st, { legs: K.back + one(p + 0.5, 1, true) + one(p, 0), body: K.front + bodiceFront(R, { turn: 1 }) + belt(R), arms: [lay("far", far, puff(R, far, c, -1, { size: 0.92 })), lay("near", near, puff(R, near, c, -1))], head: [14, -438], extra: { yaw: 60, roll: -7 } });
  },
  // key-I8: at the table, forearms on the board (table 0 = y of the board under the neck, DU); lookUp 0..1: she straightens, the shoulders come up
  table(st, c) {
    const u = ease(st.lookUp ?? 0), ty = st.board ?? -218; return LUZ.bust({ ...st, sh: (st.sh ?? 0) + 0.7 * u, lean: (st.lean ?? 0) + lerp(3, -3, u) }, c, { yaw: -25, roll: 0, turn: -0.4, head: [lerp(-3, 1, u), -441], arms: { near: { S: [-40, -362], G: [lerp(-26, -34, u), ty], elbow: [-66, ty - 52], bend: 1, side: 1, pose: "rest", ang: 12, layer: "front", bendMax: 60 }, far: { S: [41, -362], G: [lerp(22, 30, u), ty], elbow: [68, ty - 52], bend: -1, side: -1, pose: "rest", ang: -12, layer: "front", bendMax: 60 } } });
  },
  // 35: over her shoulder, from behind; origin = base of the neck. The head's yaw (120 = we see her cheek) is the scene's
  overShoulder(st, c) { return LUZ.stand(st, c, { org: [0, -383], bodice: bodiceBack, turn: 0, yaw: 120, head: [4, -441], arms: { near: { S: [-40, -360], W: [-57, -232], bend: 1, l: [0.67, 0.63], side: -1, layer: "under" }, far: { S: [41, -360], W: [58, -232], bend: -1, l: [0.67, 0.63], side: 1, layer: "under" } } }); },
};
// key-I5 (23): from behind, one step up into the picture, one hand reaching to screen right (near: { grip }); phase = steps, walk 0..1
LUZ.back = (st, c) => {
  const p = st.phase ?? 0.1, sw = Math.sin(TAU * p / 2) * (st.walk ?? 1), up = (v) => 9 * Math.max(0, v) * (st.walk ?? 1), R = rig(st, [0, 0], [leanW(0, -170, 180, st.lean ?? 5), chestW(0, -340, 62, st), swayW(-270, 190, st, 0.8)], [4.9, st.tall ?? 4.9]); R.c = c; const sk = c.skin;
  const legs = leg(R, sk, "luz", [-18, -170], [-27 - 8 * sw, -96], [-36 - 16 * sw, -46 + 6 * sw - up(Math.cos(TAU * p / 2))], { v: "side", size: 0.95, hem: 0.55, id: 0, planted: true, pelvis: [0, -190] }) + leg(R, sk, "luz", [18, -170], [16 + 8 * sw, -92], [6 + 16 * sw, -34 - 5 * sw - up(-Math.cos(TAU * p / 2))], { v: "side", hem: 0.55, id: 1, planted: true, pelvis: [0, -190] });
  const K = skirt(R, c.dress, c.dot, { waist: WAIST, left: [[-58, -262], [-84, -215], [-108, -165]], hem: [[-122, -120], [-92, -104], [-58, -100], [-24, -106], [10, -120], [40, -130], [72, -126]], right: [[46, -262], [56, -215], [66, -165]], inside: [[-40, -98], [10, -98], [48, -112]], band: 0.88, folds: [[0.2], [0.38], [0.56, 0.01, 0.8], [0.72], [0.88, 0.01, 0.7]] });
  const near = armOf(R, sk, "luz", "R", { S: [40, -360], W: [92, -300], bend: 1, side: 1, pose: "relax", layer: "over" }, st.near), far = armOf(R, sk, "luz", "L", { S: [-40, -360], W: [-62, -236], bend: 1, side: -1, l: [0.67, 0.63], layer: "back" }, st.far);
  return pack(R, "luz", st, { legs: K.back + legs, body: K.front + bodiceBack(R) + belt(R), arms: [lay("far", far, puff(R, far, c, -1)), lay("near", near, puff(R, near, c, 1))], head: [4, -440], extra: { yaw: 150, roll: 5 } });
};
export function luzBody(pose, st) { const P = LUZ[pose]; if (!P) throw new Error(`luzBody: no pose "${pose}" (${Object.keys(LUZ).join(" ")})`); return P(st, cols(st, "luz")); }

// =====================================================================================================================================
// CONTACTS: both children in one call. Every helper returns { luz, nilo (bodies: at.headAt for the heads), svg(hL, hN) (everything in the right order), at }
// =====================================================================================================================================
const HV = { back: "", front: "" }, plain = (b, h) => h.back + b.back + b.front + h.front + b.hands;
const armPx = (b, n) => b.at.hands[n];
// a trial body: drawn only to read its points, so the limb gates must not see it
const quiet = (fn) => { const g = globalThis, a = [g.__ARMLOG, g.__HANDLOG, g.__LEGLOG]; g.__ARMLOG = g.__HANDLOG = g.__LEGLOG = null; const v = fn(); [g.__ARMLOG, g.__HANDLOG, g.__LEGLOG] = a; return v; };
// 15, 20 (key-I4): Luz (left) holds his hand; open 0..1 linear, ~40 f: his mitten opens (0-.4), stays a moment in hers, sinks to his side; hers stays out, empty
export function holdHands({ luz, nilo, open = 0, away = 150, at, luzPose = "stand", niloPose = "standSide" }) {
  const k = (luz.k + nilo.k) / 2, a0 = quiet(() => luzBody(luzPose, luz)), b0 = quiet(() => niloBody(niloPose, nilo)), SL = a0.at.T([40, -362]), SN = b0.at.T([-35, -330]), P = at ?? [lerp(SL[0], SN[0], 0.5), Math.max(SL[1], SN[1]) + 0.72 * k], o1 = ss(0.05, 0.42, open), o2 = ss(0.36, 1, open), rest = b0.at.T([-78, -214]);
  const N = niloBody(niloPose, { ...nilo, near: { pose: "held", to: "open", u: o1 * 0.999, grip: [lerp(P[0], rest[0], o2) - 0.1 * k * Math.sin(Math.PI * o2), lerp(P[1], rest[1], o2)], bend: 1, side: -1, fit: 1.03, l: [0.6, 0.56], ...nilo.near } });
  // hers stays where it was, empty, and drifts back and up until the two are `away` px apart
  const hN = armPx(N, "near"); const mk = (q) => luzBody(luzPose, { ...luz, far: { pose: "holdHand", to: "offer", u: ss(0.3, 0.75, open) * 0.999, grip: [P[0] - 0.55 * q, P[1] - 0.8 * q], bend: 1, side: 1, fit: 1.12, ...luz.far } }); let q = 0, g = 0; const gp = (b) => { const h = armPx(b, "far"); return Math.hypot(h.tip[0] - hN.tip[0], h.tip[1] - hN.tip[1]); };
  if (o2 > 0) { let lo = 0, hi = 2 * away; for (let i = 0; i < 9; i++) { q = (lo + hi) / 2; if (quiet(() => gp(mk(q))) < away * 1.05 * o2) lo = q; else hi = q; } q = hi; }
  const L = mk(q), hL = armPx(L, "far"); g = gp(L);
  return { luz: L, nilo: N, at: { meet: P, luzHand: hL.grip, niloHand: hN.grip, gap: g }, svg: (h1 = HV, h2 = HV) => plain(N, h2) + plain(L, h1) };
}
// 25, 26: her hands on his cheeks. luz faces right (pose walkBack), nilo faces left; the hands sit on HIS head, wherever he moves it. close 0..1 = they come up
export function holdFace({ luz, nilo, close = 1, luzPose = "walkBack", niloPose = "standSide" }) {
  const N = niloBody(niloPose, { ...nilo, near: { W: [-56, -222], l: [0.57, 0.53], ...nilo.near } }), H = N.at.headAt, k = H.k, u = ease(close), roll = (H.roll ?? 0) * D, q = ([x, y]) => [H.x + (x * Math.cos(roll) - y * Math.sin(roll)) * k, H.y + (x * Math.sin(roll) + y * Math.cos(roll)) * k], gN = q([-0.1, 0.47]), gF = q([-0.42, 0.24]), down = 0.7 * k * (1 - u);
  const L = luzBody(luzPose, { ...luz, near: { grip: [gN[0] - down * 0.3, gN[1] + down], pose: "cupChin", ang: lerp(18, -22, u), bend: 1, bendMax: 80, fit: 1.25, touch: { id: "nilo", at: gN }, ...luz.near }, far: { grip: [gF[0] - down * 0.3, gF[1] + down], pose: "cupChin", ang: lerp(4, -62, u), bend: 1, bendMax: 90, fit: 1.2, touch: { id: "nilo", at: gF }, ...luz.far } });
  const p = L.at.parts; return { luz: L, nilo: N, at: { cheekNear: gN, cheekFar: gF }, svg: (h1 = HV, h2 = HV) => h1.back + L.back + L.front + h1.front + p.far + plain(N, h2) + p.near };
}
// 24: she drags him by one arm with both hands, her whole weight; he leans the other way. pull 0..1; t gives the small jerks. at = where the hands meet
export function pullArm({ luz, nilo, pull = 1, at }) {
  const l0 = quiet(() => luzBody("pull", { ...luz, pull })), n0 = quiet(() => niloBody("lean", { ...nilo, pull })), a = l0.at.T([20, -340]), b = n0.at.T([-37, -328]), P = at ?? [lerp(a[0], b[0], lerp(0.56, 0.455, pull)), lerp(a[1], b[1], 0.6) + 0.06 * luz.k], q = [P[0] + 0.24 * luz.k, P[1] + 0.03 * luz.k];
  const N = niloBody("lean", { ...nilo, pull, near: { pose: "held", grip: P, bend: 1, side: -1, fit: 1.03, ...nilo.near } }), L = luzBody("pull", { ...luz, pull, near: { pose: "holdHand", grip: P, bend: 1, side: 1, fit: 1.05, ...luz.near }, far: { pose: "wristGrip", grip: q, bend: 1, side: 1, fit: 1.05, ...luz.far } }), p = L.at.parts;
  return { luz: L, nilo: N, at: { meet: P }, svg: (h1 = HV, h2 = HV) => h1.back + L.back + L.front + h1.front + plain(N, h2) + p.far + p.near };
}
// key-I7, 28-30: hand in hand at us. (x, y) = the ground between them, k = Luz's; phase = her cycles (0.62 s each); he makes four steps to her three
export function runPair({ phase = 0, x, y, k, gap = 2.45, t = 0, luz = {}, nilo = {}, kN = k * REL_N }) {
  const pN = phase * 4 / 3 + 0.18, sN = { x: x - gap * 0.52 * k, y: y - 0.12 * k + 0, k: kN, t, seed: 3, lean: 9, phase: pN, ...nilo }, sL = { x: x + gap * 0.48 * k, y, k, t, seed: 5, lean: 12, wind: -1, phase, ...luz };
  const n0 = quiet(() => niloBody("run", sN)), l0 = quiet(() => luzBody("run", sL)), a = n0.at.T([39, -320]), b = l0.at.T([-40, -360]), P = [lerp(a[0], b[0], 0.44) + 0.03 * k * Math.sin(TAU * phase), lerp(a[1], b[1], 0.35) + 0.36 * k + 0.05 * k * Math.sin(TAU * 2 * phase)];
  const N = niloBody("run", { ...sN, far: { pose: "held", grip: P, bend: 1, side: 1, fit: 1.04, elbow: undefined, l: [0.6, 0.56], ...nilo.far } }), L = luzBody("run", { ...sL, near: { pose: "holdHand", grip: P, bend: -1, side: -1, fit: 1.03, elbow: undefined, ...luz.near } });
  return { luz: L, nilo: N, at: { meet: P }, svg: (h1 = HV, h2 = HV) => plain(N, h2) + plain(L, h1) };
}
const REL_N = 0.94;
// 31: both children into a grown-up's arms. luz stands left of her (faces right), nilo right (faces left); around: { left: [x, y], right: [x, y] } = her two sides at the waist (their hands land there), u 0..1 = the last step + the squeeze
// draw: under (children's bodies + heads, over HER skirt), then the grown-up's arms, i.e. svg(..) before K2's hands
export function hugIn({ luz, nilo, around, u = 1, t = 0 }) {
  const e = ease(u), sq = 0.6 * Math.sin(TAU * t / 2.6) * e, sL = { ...luz, x: luz.x - (1 - e) * 0.8 * luz.k, lean: (luz.lean ?? 0) + lerp(2, 9, e) + sq, sh: 0.5 * e, t }, sN = { ...nilo, x: nilo.x + (1 - e) * 0.8 * nilo.k, lean: (nilo.lean ?? 0) - lerp(2, 9, e) - sq, sh: 0.5 * e, t }, R = around?.right ?? [luz.x + 0.9 * luz.k, luz.y - 2.7 * luz.k], Lf = around?.left ?? [nilo.x - 0.9 * nilo.k, nilo.y - 2.4 * nilo.k], z = (g, b) => [lerp(b[0], g[0], e), lerp(b[1], g[1], e)];
  const l0 = quiet(() => luzBody("stand", sL)), n0 = quiet(() => niloBody("standSide", sN)), a = l0.at.T([110, -330]), b = n0.at.T([-112, -300]);
  const L = luzBody("stand", { ...sL, near: { pose: "onShoulder", grip: z(R, a), bend: 1, side: 1, l: [0.78, 0.7], ...luz.near }, far: { pose: "onShoulder", grip: z([R[0] + 0.12 * luz.k, R[1] - 0.45 * luz.k], [a[0], a[1] - 0.3 * luz.k]), bend: 1, side: 1, layer: "back", ...luz.far } });
  const N = niloBody("standSide", { ...sN, near: { pose: "onShoulder", grip: z([Lf[0] - 0.1 * nilo.k, Lf[1] - 0.35 * nilo.k], [b[0], b[1] - 0.3 * nilo.k]), bend: -1, side: -1, layer: "back", ...nilo.near }, far: { pose: "onShoulder", grip: z(Lf, b), bend: -1, side: -1, layer: "front", ...nilo.far } });
  return { luz: L, nilo: N, at: { left: Lf, right: R }, svg: (h1 = HV, h2 = HV) => plain(L, h1) + plain(N, h2) };
}
// key-I5 (23, 24): both from behind, her arm across his back, her hand on his far shoulder; pull 0..1 = she already draws him away
export function backPair({ luz, nilo, pull = 0 }) {
  const u = ease(pull), sN = { ...nilo, lean: (nilo.lean ?? 5) - 8 * u }, N = niloBody("back", sN), G = N.at.T([26, -318]), L = luzBody("back", { ...luz, lean: (luz.lean ?? 5) - 9 * u, near: { pose: "onShoulder", grip: G, bend: 1, side: 1, fit: 1.08, ...luz.near } });
  return { luz: L, nilo: N, at: { hand: G }, svg: (h1 = HV, h2 = HV) => N.back + N.front + N.hands + h2.back + h2.front + plain(L, h1) };
}
