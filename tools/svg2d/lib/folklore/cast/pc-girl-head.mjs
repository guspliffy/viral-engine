// Pesta, the plague child: THE GIRL'S HEAD (M1, 28 Dec 2026). Drawn beside design/ref/s1-girl + k1-door. Shot writers use LIB/legend-pc-girl.mjs, not this file.
// ============================== USAGE ==============================
//   girlHead({ x, y, k, yaw, pitch, roll, expr, talk, look: [x, y], jaw, bun, hairTone, hairDo, light: { at: [px, py], warm 0..1 }, rim 0..1 (cold edge light), t, red, flames, cut (y where the hair may stop), sway, hairLen })
//     -> { back (hair behind the body), front (skull, face, hair in front), at: { crown, chin, mouth, eyeL, eyeR, neck, nape, browR, cheekR } }     x, y = head centre, k = px crown to chin; yaw -180..180, + = to screen right
//     expr: "sweet" | "tilt" | "ask" | "wide" | "watch" | "still" | "kind" | { from, to, u }; hairDo "loose" | "braids"
//   eyeMacro({ x, y, w, flames, red, t }) -> svg (whole frame)     flake(x, y, r, rot, sx) -> svg     bow({ x, y, w, t, rot }) -> svg     plait(points, width, colours) -> svg
//   KIT for the body files: r1, sm, curve, poly, tube, blob, line, fill, clip, rowAt, grainFill, hairTones, frostBranch
// How it is built: a small 3-D head (rows of half width, front depth, profile, back depth); every feature is a point on that surface, so the head turns through all angles without a jump.
// ===================================================================
import * as PC from "../../legend-pc-look.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = PC, D2R = Math.PI / 180, { sin, cos, abs, max, min, sqrt, PI } = Math, TAU = PI * 2;
export const sm = (a, b, u) => { const q = clamp((u - a) / (b - a)); return q * q * (3 - 2 * q); };
export const r1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
const jn = (a) => a.map(r1).join(" ").replace(/ -/g, "-").replace(/(^|[ -])0\./g, "$1.");
export function curve(P, closed = true) {   // soft line through the points, relative, short
  const N = P.length; if (N < 3) return poly(P, false);
  const at = (i) => (closed ? P[(i + N) % N] : P[max(0, min(N - 1, i))]), T = (i) => { const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 6, (b[1] - a[1]) / 6]; };
  let X = r1(P[0][0]), Y = r1(P[0][1]), d = `M${jn([X, Y])}`; const E1 = closed ? N : N - 1;
  for (let i = 0; i < E1; i++) { const p = at(i + 1), a = T(i), b = T(i + 1), q = at(i), nx = r1(p[0] - X), ny = r1(p[1] - Y), c2 = [p[0] - b[0] - X, p[1] - b[1] - Y]; d += i ? `s${jn([...c2, nx, ny])}` : `c${jn([q[0] + a[0] - X, q[1] + a[1] - Y, ...c2, nx, ny])}`; X = r1(X + nx); Y = r1(Y + ny); }
  return d + (closed ? "z" : "");
}
export const poly = (P, closed = true) => { let X = r1(P[0][0]), Y = r1(P[0][1]); const v = []; let d = `M${jn([X, Y])}l`; for (const p of P.slice(1)) { const a = r1(p[0] - X), b = r1(p[1] - Y); v.push(a, b); X = r1(X + a); Y = r1(Y + b); } return d + jn(v) + (closed ? "z" : ""); };
const op = (o) => (o >= .995 ? "" : ` opacity="${Math.round(o * 100) / 100}"`);
export const fill = (d, c, o = 1) => (o <= .01 || !d ? "" : `<path d="${d}" fill="${c}"${op(o)}/>`);
export const line = (d, c, w, o = 1) => (o <= .01 || w < .15 || !d ? "" : `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${op(o)}/>`);
export const blob = (d, c, w, col = INK) => `<path d="${d}" fill="${c}" stroke="${col}" stroke-width="${r1(w)}" stroke-linejoin="round"/>`;
export const clip = (d, inner) => { const c = uid("c"); return inner ? `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${inner}</g>` : ""; };
export function tube(P, W, capA = .5, capB = .5) {   // outline of a line with a half width that changes: W(s) or numbers per point
  const N = P.length, L = [], R = [];
  for (let i = 0; i < N; i++) { const a = P[max(0, i - 1)], b = P[min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = typeof W === "function" ? W(i / (N - 1)) : W[i]; L.push([P[i][0] - dy / l * w, P[i][1] + dx / l * w]); R.push([P[i][0] + dy / l * w, P[i][1] - dx / l * w]); if (i === 0 && capA) L.unshift([P[0][0] - dx / l * w * capA * 1.6, P[0][1] - dy / l * w * capA * 1.6]); if (i === N - 1 && capB) L.push([P[i][0] + dx / l * w * capB * 1.6, P[i][1] + dy / l * w * capB * 1.6]); }
  return L.concat(R.reverse());
}
// swelling line: a filled sliver, thick in the middle
export const swell = (P, w, c, o = 1, a = .15, b = .15) => fill(curve(tube(P, (s) => w * .5 * lerp(s < .5 ? a : b, 1, sin(PI * clamp(s * .94 + .03)) ** .7), 0, 0)), c, o);
export function rowAt(R, y) { let i = 1; while (i < R.length - 1 && R[i][0] < y) i++; const a = R[i - 1], b = R[i], u = clamp((y - a[0]) / (b[0] - a[0])); return a.map((v, j) => lerp(v, b[j], u)); }
// paper grain that lies ON a shape: a small tile of seeded flecks
let GR = null;
export const grainDef = () => { const id = uid("g"); let a = "", b = ""; for (let i = 0; i < 260; i++) { const p = `M${r1(hash(i * 3.1 + 4) * 120)} ${r1(hash(i * 5.3 + 7) * 120)}h${r1(.3 + hash(i) * .9)}`; if (i % 5 < 3) a += p; else b += p; } GR = id; return `<pattern id="${id}" width="120" height="120" patternUnits="userSpaceOnUse"><path d="${a}" stroke="${INK}" stroke-width="1.4" opacity=".34"/><path d="${b}" stroke="#fff" stroke-width="1.4" opacity=".34"/></pattern>`; };
export const grainFill = (d, o = 1) => (GR ? fill(d, `url(#${GR})`, o) : "");
export const orient = (P) => (P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) < 0 ? [...P].reverse() : P);   // shapes that form one silhouette must turn the same way, else holes
export const RECT = "M-300-300h1700v2600h-1700z";   // inside a clip: the light and the grain fill everything, no second copy of the shape
export const grainOff = () => { GR = null; };

// ---- the head's rows: [y, half width, front depth, profile line, back depth], unit = head height, 0 = centre
const ROWS = [[-.5, .04, .04, .04, .06], [-.485, .13, .13, .13, .16], [-.45, .21, .2, .2, .26], [-.38, .287, .265, .27, .34], [-.28, .336, .305, .322, .4], [-.16, .357, .322, .342, .43], [-.05, .363, .318, .334, .43], [.03, .36, .306, .306, .41], [.1, .35, .298, .318, .38], [.17, .333, .288, .356, .33], [.215, .322, .28, .386, .28], [.25, .308, .272, .35, .24], [.28, .291, .265, .322, .2], [.31, .27, .255, .338, .17], [.335, .251, .246, .322, .14], [.36, .231, .236, .334, .11], [.39, .204, .222, .302, .08], [.43, .161, .196, .3, .05], [.465, .113, .16, .268, .03], [.488, .064, .1, .2, .01], [.5, .014, .05, .12, 0]];
const SHELL = { a: .452, h: .5, f: .365, b: .46 };
export function headView(o) {
  const { x, y, k } = o, c = cos(o.yaw * D2R), s = sin(o.yaw * D2R), cp = cos((o.pitch ?? 0) * D2R), sp = sin((o.pitch ?? 0) * D2R), cr = cos((o.roll ?? 0) * D2R), sr = sin((o.roll ?? 0) * D2R), J = o.jaw ?? 0;
  const V = { x, y, k, c, s, J };
  V.scr = (x1, yy, z1 = 0) => { const y2 = yy * cp - z1 * sp; return [x + k * (x1 * cr - y2 * sr), y + k * (x1 * sr + y2 * cr), z1 * cp + yy * sp]; };
  V.p = ([X, Y, Z]) => V.scr(X * c + Z * s, Y, -X * s + Z * c);
  V.yj = (yy) => yy + J * .5 * sm(.27, .46, yy);
  V.row = (yy) => { const r = rowAt(ROWS, yy); return J ? [r[0], r[1] * (1 - .14 * J * sm(.12, .3, yy) - .2 * J * sm(.3, .42, yy) - .2 * J * sm(.4, .47, yy)), r[2], r[3], r[4]] : r; };
  // a point on the face: fx, fy as seen from the front; it stops at the edge of the head
  V.f = (fx, fy, out = 0) => {
    const r = V.row(fy), a = r[1], zf = r[2], q = fx / a; let th = Math.asin(max(-1, min(1, q))), ex = abs(q) > 1 ? fx - Math.sign(fx) * a : 0;
    if (abs(s) > 1e-6) { const lim = Math.atan2(a * c, zf * abs(s)); if (s > 0 && th > lim) { th = lim; ex = 0; } if (s < 0 && th < -lim) { th = -lim; ex = 0; } } else if (c < 0) th = Math.sign(fx || 1) * PI / 2;
    const st = sin(th), ct = cos(th), zz = zf * ct + out * ct + max(-.02, r[3] - zf) * Math.exp(-((a * st / .07) ** 2)); return V.scr((a * st + ex + out * st) * c + zz * s, V.yj(fy), -(a * st + ex + out * st) * s + zz * c);
  };
  V.sees = (fx, fy) => { const r = V.row(fy), th = Math.asin(max(-1, min(1, fx / r[1]))); return sin(th) * -s * r[2] + cos(th) * c * r[1]; };   // > 0 = this part of the face looks at us
  V.outline = (grow = 0, open = 0) => {
    const ex = (r, sg) => { const ph = sg * s > 0, z = ph ? r[2] : r[4], notch = ph && open ? open * .06 * sm(.3, .33, r[0]) * sm(.4, .36, r[0]) : 0; return max(sqrt((r[1] * c) ** 2 + (z * s) ** 2), ph ? (r[3] - notch) * abs(s) : 0) + grow; };
    const L = [], R = []; for (const r0 of ROWS) { const r = V.row(r0[0]), z = c * r[2] * sm(.25, .5, r[0]); R.push(V.scr(ex(r, 1), V.yj(r[0]), z)); L.push(V.scr(-ex(r, -1), V.yj(r[0]), z)); }
    return R.concat(L.reverse());
  };
  return V;
}

// ---- what a face can be: numbers, so every change flows
const X0 = { w: .108, lift: .046, sag: 0, open: 0, lidU: 0, lidL: .14, brow: 0, browIn: 0, wide: 0, lip: 1, pup: 1 };
const EXPR = { sweet: X0, tilt: { ...X0, w: .076, lift: .02, open: .17, brow: .022, browIn: .012, lidL: .04 }, ask: { ...X0, w: .064, lift: .016, open: .3, brow: .016, browIn: .016, lidL: .02 }, watch: { ...X0, w: .074, lift: -.004, lidU: -.06, lidL: -.02, brow: .012, browIn: -.004, pup: .8 }, still: { ...X0, w: .118, lift: .052, lidU: -.05, lidL: .06, pup: .72 }, kind: { ...X0, w: .128, lift: .058, lidL: .3, brow: .026, browIn: .02 }, wide: { ...X0, w: .37, lift: .25, sag: .022, lidL: .24, lidU: -.07, brow: .02, wide: 1, pup: .7 } };
const exprOf = (e) => { if (e && typeof e === "object") { const a = exprOf(e.from ?? "sweet"), b = exprOf(e.to ?? "sweet"), u = clamp(e.u ?? 0), r = {}; for (const k of Object.keys(X0)) r[k] = lerp(a[k], b[k], u); return r; } const r = EXPR[e ?? "sweet"]; if (!r) throw new Error(`girlHead: no expr "${e}" (have ${Object.keys(EXPR).join(", ")})`); return r; };

// ---- small things
export function flake(x, y, r, rot = 0, sx = 1, ax = 0) {   // crisp, six arms, two pairs of barbs; sx = seen from the side (along the axis ax deg)
  if (sx < .06) return ""; let d = "", h = ""; const P = (a, q) => { const X = cos(a) * q * r, Y = sin(a) * q * r, ca = cos(ax * D2R), sa = sin(ax * D2R), u = (X * ca + Y * sa) * sx, v = -X * sa + Y * ca; return [x + u * ca - v * sa, y + u * sa + v * ca]; };
  for (let i = 0; i < 6; i++) { const a = rot * D2R + i * PI / 3, p = P(a, 1), arm = (q, l) => { const b = P(a, q), c1 = [P(a, q)[0] + (P(a + .85, l)[0] - x), b[1] + (P(a + .85, l)[1] - y)], c2 = [b[0] + (P(a - .85, l)[0] - x), b[1] + (P(a - .85, l)[1] - y)]; return `M${jn(c1)}L${jn(b)}L${jn(c2)}`; }; d += `M${jn([x, y])}L${jn(p)}` + arm(.46, .3) + (r > 9 ? arm(.72, .27) : ""); }
  const w = max(1.6, r * .15); return line(d, M.waxD, w * 1.9, .55) + line(d, E.flake, w) + h;
}
export const drop = (x, y, r, o = 1) => (r < .8 ? "" : `<path d="M${jn([x, y - r * 2])}c${jn([r * .3, r * 1.1, r, r * 1.5, r, r * 2.2])}a${jn([r, r])} 0 0 1${jn([-2 * r, 0])}c0${jn([-r * .7, r * .7, -r * 1.1, r, -r * 2.2])}z" fill="${mix(M.wax, E.rimIce, .45)}" stroke="${INK}" stroke-width="${r1(max(1, r * .22))}"${op(o)}/><path d="M${jn([x - r * .35, y])}v${r1(r * .6)}" stroke="${E.glint}" stroke-width="${r1(max(1, r * .4))}" stroke-linecap="round"/>`);
export const hairTones = (tone = 0) => { const q = (a, b) => mix(a, b, tone); return { m: q(M.ash, M.wheat), l: q(M.ashL, M.wheatL), s: q(M.ashS, M.wheatS), d: q(M.ashD, M.wheatD) }; };
export function bow({ x, y, w, t = 0, rot = 0, col = [M.RED, M.redL, M.redS] }) {   // a ribbon bow, w = tip to tip
  const u = w / 100, R = (p) => { const c = cos(rot * D2R), s = sin(rot * D2R); return [x + u * (p[0] * c - p[1] * s), y + u * (p[0] * s + p[1] * c)]; }, sw = sin(t * 1.7 + x * .01) * 3, lw = max(1.4, 4.4 * u), f = (P) => curve(P.map(R)); let s = "";
  for (const g of [-1, 1]) { s += blob(poly([[2 * g, 4], [14 * g + sw, 34], [20 * g + sw * 1.6, 70], [31 * g + sw * 1.6, 60], [42 * g + sw * 1.6, 66], [30 * g + sw, 30], [10 * g, 2]].map(R)), col[0], lw) + line(poly([[11 * g, 12], [23 * g + sw, 38], [30 * g + sw * 1.6, 58]].map(R), false), col[2], lw * .8, .8); }
  for (const g of [-1, 1]) s += blob(f([[4 * g, -2], [22 * g, -21], [44 * g, -24], [50 * g, -4], [45 * g, 15], [24 * g, 11], [6 * g, 5]]), col[0], lw) + fill(f([[12 * g, -5], [28 * g, -10], [43 * g, -7], [44 * g, 8], [28 * g, 4]]), col[2], .7) + line(curve([[14 * g, -10], [27 * g, -18], [41 * g, -19]].map(R), false), col[1], lw * .8);
  return s + blob(f([[-9, -9], [0, -11], [9, -9], [10, 5], [0, 9], [-10, 5]]), col[0], lw) + line(curve([[-4, -5], [0, -7], [5, -5]].map(R), false), col[1], lw * .7);
}
export function plait(P, w, T, o = {}) {   // a braid along the points, w = half width; its strands lie over each other left and right
  const N = o.n ?? 9, at = (u) => { const q = clamp(u) * (P.length - 1), i = min(P.length - 2, Math.floor(q)), f = q - i; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; }; let s = "", lw = o.lw ?? max(1.5, w * .1);
  for (let i = N; i >= 0; i--) for (const g of i % 2 ? [-1, 1] : [1, -1]) {
    const u = (i + (g > 0 ? .5 : 0)) / (N + .5), a = at(u), b = at(u + 1.25 / N), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, W = w * (1 - .3 * u) * lerp(.86, 1.06, hash(i * 3 + g)), H1 = l * 1.05, q = (n0, m0) => [a[0] + ux * m0 * H1 - uy * n0 * W, a[1] + uy * m0 * H1 + ux * n0 * W];
    const c = mix(T.m, i % 3 ? T.l : T.s, .28); s += blob(curve([q(.72 * g, -.34), q(1.04 * g, .02), q(.88 * g, .42), q(.24 * g, .84), q(-.24 * g, .86), q(-.12 * g, .5), q(.2 * g, .02)]), c, lw) + fill(curve([q(.12 * g, .45), q(.5 * g, .36), q(.88 * g, .28), q(.75 * g, .5), q(.2 * g, .82), q(-.16 * g, .82)]), T.s, .62);
    if (w > 6) s += line(curve([q(.66 * g, -.16), q(.8 * g, .06), q(.6 * g, .28)], false), T.l, lw * .9) + line(curve([q(.34 * g, .02), q(.46 * g, .22), q(.12 * g, .62)], false), T.d, lw * .55, .8);
  }
  return s;
}
// frost branches: from a point along a direction, seeded
export function frostBranch(x, y, ang, len, seed, w, o = 1) {
  let a = "", b = ""; const st = (px, py, an, l, d, s) => { const n = 4; let X = px, Y = py, A = an, q = `M${jn([X, Y])}`; for (let i = 0; i < n; i++) { A += (hash(s + i * 3.7) - .5) * .7; const nx = X + cos(A) * l / n, ny = Y + sin(A) * l / n; q += `L${jn([nx, ny])}`; if (d < 2 && i < n - 1) st(nx, ny, A + (i % 2 ? .85 : -.85), l * (.42 - .06 * i), d + 1, s + i * 11 + 5); X = nx; Y = ny; } if (d) b += q; else a += q; };
  st(x, y, ang * D2R, len, 0, seed); return line(a, M.frost, w, o) + line(b, M.frost, w * .62, o);
}

// ---- hair: every rope is always the same one. phi = where it falls (0 = front, 180 = back), sg = side, q = where on the parting it starts
const ROPES = []; {
  const add = (sg, phi, i, thin) => { const s = 100 * i + (sg > 0 ? 7 : 3), q = clamp((phi - 58) / 122); ROPES.push({ sg, phi, s, q: clamp(q + (hash(s) - .5) * .05), w: thin ? .0065 + .004 * hash(s + 1) : .0165 + .011 * hash(s + 1), len: .75 + 1.6 * hash(s + 2) ** .75 + (phi > 90 ? .3 : 0), lift: thin ? .012 + .05 * hash(s + 3) : .014 * hash(s + 3), amp: thin ? .035 + .035 * hash(s + 4) : .018 + .034 * hash(s + 4), fr: 4.6 + 4.2 * hash(s + 5), ph: 6.3 * hash(s + 6), tone: hash(s + 8), wet: hash(s + 9), thin }); };
  for (const sg of [-1, 1]) { for (let i = 0; i < 14; i++) add(sg, 55 + i * 4 + 2 * hash(i + sg), i, false); for (let i = 0; i < 12; i++) add(sg, 112 + i * 6.05, 20 + i, false); for (let i = 0; i < 10; i++) add(sg, 60 + i * 9, 40 + i, true); }
}
const slerp = (a, b, u) => { const w = Math.acos(max(-1, min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))), s = sin(w) || 1, p = sin((1 - u) * w) / s, q = sin(u * w) / s; return a.map((v, i) => v * p + b[i] * q); };
const onShell = (d, g = 0) => [d[0] * (SHELL.a + g), -d[1] * (SHELL.h + g), d[2] * ((d[2] > 0 ? SHELL.f : SHELL.b) + g)];
const dirOf = (sg, phi, el = 0) => [sg * sin(phi * D2R) * cos(el * D2R), sin(el * D2R), cos(phi * D2R) * cos(el * D2R)];
const FLAKES = [{ sg: -1, phi: 66, y: -.2, r: .078, rot: 12 }, { sg: -1, phi: 73, y: .46, r: .058, rot: 4 }, { sg: 1, phi: 52, y: -.335, r: .064, rot: 24 }, { sg: 1, phi: 74, y: .015, r: .067, rot: 8 }, { sg: 1, phi: 68, y: .5, r: .056, rot: 16 }, { sg: -1, phi: 82, y: .14, r: .046, rot: 26 }];
export const HAIR_FLAKES = FLAKES;

function hair(V, o, Tn, lit) {
  const { k, x, y } = V, t = o.t ?? 0, braids = o.hairDo === "braids", lod = k < 150 ? 0 : k < 460 ? 1 : 2, LEN = o.hairLen ?? 1, back = [], front = [], lwO = max(2.4, .0125 * k), lwI = max(.9, .0056 * k), sway = o.sway ?? 0, SC = lod > 1 ? [0, .22, .48, .76, 1] : [0, .3, .66, 1], ns = SC.length;
  const nape = [V.p([-.215, .37, -.17]), V.p([.215, .37, -.17])];
  for (const R of ROPES) {
    if (lod === 0 && (R.thin || R.s % 200 > 99 && R.phi > 60)) continue;
    if (braids && R.thin && R.phi > 100) continue; const pl = braids && !R.thin, lk = braids ? .42 : 1;
    const near = -R.sg * V.s, ph = pl && R.phi < 112 ? lerp(R.phi, 112, .5) : R.phi + 17 * near * (near > 0 ? 1 : 0) * sm(100, 55, R.phi), qa = (R.phi < 92 ? lerp(47, 92, (R.phi - 55) / 37) : lerp(92, 126, (R.phi - 92) / 86)) + 5 * (hash(R.s) - .5), root = [R.sg * .012, sin(qa * D2R), cos(qa * D2R)], end = dirOf(R.sg, ph), P = [], zE = -end[0] * V.s + end[2] * V.c, away = pl ? sm(-.05, -.6, V.c) * sm(.05, -.05, zE) : 0, g = R.lift - .045 * sm(-.05, -.5, zE) - .12 * away; if (away > .97) continue;
    for (const u of SC) P.push(V.p(onShell(slerp(root, end, u), g + .012 * sin(u * PI))));
    const an = P[SC.length - 1], z = an[2], side = (an[0] - x) / k; let tip = null;
    if (pl) { const G3 = [R.sg * lerp(.215, .09, sm(125, 180, R.phi)), .4, -.18], G0 = V.p(G3), ear = V.p([R.sg * .388, .13 + .07 * hash(R.s), .01]), qv = sm(-.13, .03, G0[2]), G = [lerp(ear[0], G0[0], qv), lerp(ear[1], G0[1], qv)]; const m = V.p([lerp(end[0] * SHELL.a, G3[0], .45) * 1.05, lerp(.06, .22, qv), lerp(end[2] * (end[2] > 0 ? SHELL.f : SHELL.b), G3[2], .45) * 1.06]); P.push(m, [G[0] + (hash(R.s) - .5) * .06 * k, G[1], G[2]]); }
    else {
      const L = min(R.len * LEN * lk, max(.4, ((o.cut ?? 2060) - an[1]) / k)), n = max(3, Math.ceil(L / (lod > 1 ? .29 : .47))); for (let i = 1; i <= n; i++) { const u = i / n, h = u * L, wv = (sin(h * R.fr + R.ph) - sin(R.ph)) * R.amp * min(1, h * 2.5) + sin(t * (.8 + .5 * R.tone) + R.ph + h * 1.4) * .012 * h + sway * h * h * .3; P.push([an[0] + k * (side * (-.16 * sin(min(1, h / .55) * PI) * (abs(side) > .2 ? 1 : 0) + .1 * h) + wv), an[1] + k * h, z]); }
      tip = P[P.length - 1];
    }
    const N = P.length, W = P.map((_, i) => { const u = i / (N - 1); return k * R.w * (1 - .7 * away) * (pl ? lerp(1.75, 1.1, sm(.25, .7, u)) : lerp(.42, 1.08, sm(0, .16, u)) * (1 - .75 * sm(.62, 1, u))); });
    if (z < 0 && V.c < -.8 && !braids) continue; (z >= 0 ? front : back).push({ R, P, W, z, side, tip });
  }
  const tone = (q) => { const dark = sm(-.05, -.24, q.z); const R = q.R, ds = q.side / .39, w = lit ? clamp((ds * lit.dx + .08) * 1.15) * lit.warm : 0, cold = lit ? clamp(-ds * lit.dx) : .3; let c = R.tone < .3 ? mix(Tn.m, Tn.l, .7) : R.tone < .55 ? Tn.m : R.tone < .8 ? mix(Tn.m, Tn.s, .45) : mix(Tn.m, Tn.s, .9); c = mix(c, E.rimIce, .1 * cold); if (dark) c = mix(c, mix(Tn.d, INK, .42), dark * .92); return [mix(c, mix(E.rimFire, E.flameL, .45), w * .62 * (1 - dark * .85)), w, cold, dark]; };
  const paint = (L, dark) => {
    if (!L.length) return ""; L.sort((a, b) => a.z - b.z);
    const under = L.filter((q) => !q.R.thin).map((q) => { const keep = (_, i) => (dark ? i < ns || i % 2 === 0 || i === q.P.length - 1 : i < ns + (q.R.phi > 98 ? 6 : 3)); return [q, q.P.filter(keep), q.W.map((w, i) => (!dark && i < 3 && q.R.phi > 62 ? 1.35 : 1) * w * (q.R.phi < 62 ? 1 : i < ns ? (dark ? 1.15 : 1.35) : dark ? 1.3 : q.R.phi > 98 ? lerp(2.3, 1.2, clamp((i - ns) / 5)) : i < ns + 1 ? 1.1 : lerp(.7, .2, clamp((i - ns) / 2))) + .002 * k).filter(keep)]; }).map(([q, P1, W1]) => curve(tube(P1, W1, .4, .8))).join(""), id = uid("h"); let s = `<path id="${id}" d="${under}" fill="${dark ? mix(Tn.d, INK, .42) : mix(Tn.d, Tn.s, .3)}" stroke="${INK}" stroke-width="${r1(lwO * 1.9)}" stroke-linejoin="round" paint-order="stroke"/><g stroke="${mix(INK, Tn.d, .22)}" stroke-width="${r1(lwI)}" stroke-linejoin="round" stroke-linecap="round">`;
    L.forEach((q) => {
      const [c, w, cold, dk] = tone(q), { P, W, R } = q; if (lod < 2 && dk > .99 && Math.floor(R.s / 100) % 2) return; const d = curve(tube(P, W, .3, 1)); s += `<path d="${d}" fill="${c}"/>`; const ln = (d2, col, w2, o2) => (o2 < .04 ? "" : `<path d="${d2}" fill="none" stroke="${col}" stroke-width="${r1(w2)}"${op(o2)}/>`);
      if (lod && !R.thin && dk < .98) { const off = (f, a, b) => curve(P.slice(a, b).map((p, i, A) => { const n0 = A[max(0, i - 1)], n1 = A[min(A.length - 1, i + 1)], dx = n1[0] - n0[0], dy = n1[1] - n0[1], l = Math.hypot(dx, dy) || 1, g = W[a + i] * f; return [p[0] - dy / l * g, p[1] + dx / l * g]; }), false), sd = lit && lit.dx > 0 ? -1 : 1;
        s += ln(off(.38 * sd, 1, P.length), mix(Tn.l, w > .1 ? E.flameL : E.rimIce, w > .1 ? .5 * w : .3 * cold), R.w * k * .5, .9 * (1 - dk)); if (lod > 1 && R.tone > .45) s += ln(off(-.4 * sd, 0, P.length - 1), mix(Tn.s, Tn.d, .5), R.w * k * .42, .7 * (1 - dk)); }
      if (q.tip && R.wet > .42 && lod && q.z > -.05) s += drip(q, t, k);
    });
    return s + `</g>`;
  };
  return { back: paint(back, true), front: paint(front, false), nape };
}
// water: a bead runs down a rope, hangs, falls. Every rope has its own time; size goes from and to 0, so nothing pops.
function drip(q, t, k) {
  const R = q.R, per = 3.1 + 2.6 * R.tone, u = ((t / per + R.ph) % 1 + 1) % 1, P = q.P, N = P.length, r = k * (.012 + .007 * R.wet), at = (f) => { const v = f * (N - 1), i = min(N - 2, Math.floor(v)), e = v - i; return [lerp(P[i][0], P[i + 1][0], e), lerp(P[i][1], P[i + 1][1], e)]; };
  if (u < .5) { const p = at(lerp(.5, 1, (u / .5) ** 1.6)); return drop(p[0], p[1], r * .8 * sm(0, .12, u)); }
  const p = q.tip; if (u < .8) return drop(p[0], p[1] + r * 1.4 * sm(.5, .8, u), r * lerp(.8, 1.15, sm(.5, .8, u)));
  const f = (u - .8) * per; return drop(p[0], p[1] + r * 1.4 + k * f * f * 2.6, r * 1.15 * (1 - sm(.7, 1, (u - .8) / .2)));
}

// ---- one eye. sg = which side of HER face as seen from the front (-1 = screen left)
const EY = { x: .203, y: .058, w: .137 };
function eye(V, sg, X, o) {
  const { k, f } = { k: V.k, f: V.f }, up = 1 - X.lidU, lo = 1 - X.lidL, F = (u, v, out = 0) => f(sg * (EY.x + u), EY.y + v, out), big = k > 230;
  if (V.sees(sg * (EY.x - .1), EY.y) < .015 && V.sees(sg * (EY.x + .1), EY.y) < .015) return { base: "", top: "" };
  const top = [[-.137, .034], [-.1, -.014], [-.045, -.058 * up], [.012, -.078 * up], [.07, -.066 * up], [.112, -.034], [.137, .004]], bot = [[.108, .04], [.062, .062 * lo], [.004, .07 * lo], [-.056, .06 * lo], [-.1, .046]], out = curve([...top, ...bot].map(([u, v]) => F(u, v)));
  const lx = clamp(o.look[0], -1, 1), ly = clamp(o.look[1], -1, 1), ix = sg * lx * .05 - .004, iy = ly * .034 - .002, IR = .0705, ring = (r, dx = 0, dy = 0, n = 12) => curve(Array.from({ length: n }, (_, i) => F(ix + dx + cos(i / n * TAU) * r, iy + dy + sin(i / n * TAU) * r))), C = F(ix, iy);
  let inn = fill(out, mix(M.waxL, M.ashL, .4)) + fill(curve([[-.14, -.03], [-.06, -.085], [.03, -.1], [.12, -.06], [.15, 0], [.07, -.022], [0, -.034], [-.07, -.018]].map(([u, v]) => F(u, v))), M.waxS, .75);
  inn += fill(ring(IR), M.irisR) + fill(ring(IR - .0115), mix(M.iris, M.waxD, .22)) + fill(ring(IR * .74, 0, .006), M.iris) + fill(ring(IR * .52, 0, .008), M.irisL, .38);
  if (big) { let a = "", b = ""; const n = k > 400 ? 30 : 16; for (let i = 0; i < n; i++) { const g = i / n * TAU + hash(i + 3) * .1, r0 = IR * (.34 + .12 * hash(i)), r2 = IR * (.6 + .2 * hash(i * 3)), d = `M${jn(F(ix + cos(g) * r0, iy + sin(g) * r0))}L${jn(F(ix + cos(g) * r2, iy + sin(g) * r2))}`; if (i % 2) a += d; else b += d; } inn += line(a, M.irisL, .0042 * k, .85) + line(b, mix(M.iris, M.irisR, .5), .0034 * k, .6); }
  const fl = o.flames ?? 0; if (fl > .01) inn += clip(ring(IR - .01), flameIn(F, ix, iy, IR, fl, o.t ?? 0, k));
  inn += fill(ring(IR, 0, 0) + "", M.irisR, 0) + fill(curve([[-.14, -.05], [-.05, -.1], [.05, -.11], [.13, -.07], [.13, -.03], [.06, -.05 * up], [.01, -.055 * up], [-.05, -.036 * up]].map(([u, v]) => F(u, v))), M.irisR, .5);
  const red = clamp(o.red ?? 0), pr = lerp(.0155 * X.pup, .04, red); inn += fill(ring(pr), E.pupil);
  if (red > .02) inn += pupilBow(C, pr * k * 1.62 * red, V, sg);
  const g1 = F(ix - sg * 0 - .03, iy + .026); inn += `<circle cx="${r1(g1[0])}" cy="${r1(g1[1])}" r="${r1(.0065 * k)}" fill="${E.glint}" opacity=".85"/>`;
  let s = clip(out, inn);
  // the thick black ring of lid and lashes
  const lid = [...top.map(([u, v]) => F(u, v)), F(.176, -.03, .012), ...[[.128, -.046], [.08, -.094 * up], [.018, -.106 * up], [-.045, -.078 * up], [-.1, -.026], [-.142, .034]].map(([u, v]) => F(u, v))];
  let topS = fill(curve(lid), M.lash) + swell([[.15, -.01], [.112, .043], [.062, .066 * lo], [.004, .074 * lo], [-.056, .064 * lo], [-.1, .05], [-.14, .036]].map(([u, v]) => F(u, v)), .0165 * k, M.lash, 1, .9, .5);
  const LA = [[.165, -.026, .034, -.028], [.146, -.044, .046, -.044], [.12, -.062, .04, -.053], [.092, -.082, .031, -.057], [.06, -.094, .021, -.055], [.026, -.1, .01, -.05], [-.01, -.094, .002, -.042]], LL = [[.126, .032, .034, .024], [.098, .05, .026, .034], [.066, .064 * lo, .016, .034], [.034, .072 * lo, .008, .028]];
  let d = ""; for (const [u, v, a, b] of LA) { const p = F(u, v * (v < -.05 ? up : 1)), m = F(u + a * .62, v + b * .42, .03), e = F(u + a, v + b, .062); d += curve(tube([p, m, e], [.0085 * k, .0055 * k, .0012 * k], 0, 0)); } for (const [u, v, a, b] of LL) d += curve(tube([F(u, v), F(u + a * .5, v + b * .62, .012), F(u + a, v + b, .024)], [.005 * k, .0035 * k, .001 * k], 0, 0));
  topS += fill(d, M.lash);
  // crease over the lid, brow
  topS += swell([[-.09, -.05], [-.03, -.106], [.04, -.132], [.1, -.112]].map(([u, v]) => F(u, v * (1 + .2 * (up - 1)))), .0085 * k, mix(M.waxD, INK, .35), .85, .1, .3);
  const by = -.196 - X.brow, bi = X.browIn; topS += swell([[-.112, by + .004 - bi], [-.05, by - .01 - bi * .5], [.02, by - .012], [.082, by + .008], [.13, by + .046]].map(([u, v]) => F(u, v)), .0135 * k, mix(M.browG, INK, .55), 1, .7, .1);
  return { base: s, top: topS, C };
}
function flameIn(F, ix, iy, R, u, t, k) { let s = ""; for (const [dx, h, w, c] of [[-.026, .07, .02, 0], [.03, .064, .019, 1.3], [.002, .1, .028, 2.4]]) { const fl = 1 + .13 * sin(t * 9 + c * 4) + .07 * sin(t * 14.3 + c), H = h * u * fl, b = iy + R * .98, L = (g, col) => fill(curve([[ix + dx - w * g, b], [ix + dx - w * g * .8, b - H * .35 * g], [ix + dx + sin(t * 7 + c) * .006, b - H * g * 1.12], [ix + dx + w * g * .85, b - H * .38 * g], [ix + dx + w * g, b]].map(([a, v]) => F(a, v))), col); s += L(1.25, E.flameO) + L(.85, E.flame) + L(.45, E.flameL); } return s; }
function pupilBow(C, w) { const u = w / 100, q = (P) => P.map(([a, b]) => [C[0] + a * u, C[1] + b * u]); let s = ""; for (const g of [-1, 1]) s += fill(curve(q([[3 * g, 0], [22 * g, -22], [46 * g, -20], [46 * g, 14], [22 * g, 12]])), E_RED()) + fill(poly(q([[2 * g, 4], [14 * g, 46], [24 * g, 38], [32 * g, 42], [12 * g, 2]])), E_RED()); return s + `<circle cx="${r1(C[0])}" cy="${r1(C[1])}" r="${r1(max(1, 9 * u))}" fill="${M.redL}"/>`; }
const E_RED = () => M.RED;
const LASHF = [{ u: .19, v: -.066, out: .05, r: .046, rot: 10 }, { u: .15, v: -.118, out: .06, r: .031, rot: 32 }, { u: .098, v: -.146, out: .05, r: .025, rot: 0 }];   // all three on the lashes of her right eye (screen left): the one we see in 1, 11, 15, 17, 22, 34

export function girlHead(o0) {
  const o = { yaw: 0, pitch: 0, roll: 0, jaw: 0, talk: 0, look: [0, 0], hairTone: 0, hairDo: "loose", light: null, rim: 1, t: 0, ...o0 }, { k, x, y } = o, X = { ...exprOf(o.expr) }, J = clamp(o.jaw); X.open = X.open + o.talk * (.62 - X.open * .45); X.w = lerp(X.w, .1, J); X.lift = lerp(X.lift, .008, J); X.sag = lerp(X.sag, 0, J); X.wide *= 1 - J; X.lidU -= .1 * J; X.brow += .03 * J;
  const opn = max(X.open, J), V = headView(o), F = V.f, Tn = hairTones(o.hairTone), lit = o.light ? { dx: Math.sign(o.light.at[0] - x) * min(1, abs(o.light.at[0] - x) / (.6 * k)), dy: o.light.at[1] - y, warm: o.light.warm ?? 1 } : null, lw = max(2.6, .0135 * k), lod = k < 150 ? 0 : k < 280 ? 1 : 2, H = hair(V, o, Tn, lit);
  const ol = V.outline(0, min(1, opn * 1.3)), sd = curve(ol), id = uid("s"), fx = V.c > -.5;
  const Pt = (a) => a.map(([u, v]) => F(u, v)), sun = o.hairTone * sm(-.2, -.7, V.c), wx = mix(mix(M.wax, M.ash, .62), M.skin, .85 * sun), C0 = V.scr(0, 0), T0 = V.scr(0, -.5), B0 = V.scr(0, V.yj(.5));
  let s = `<clipPath id="${id}"><path d="${sd}"/></clipPath>`, gs = uid("l"), g2 = "";
  s += `<linearGradient id="${gs}" gradientUnits="userSpaceOnUse" x1="${r1(T0[0])}" y1="${r1(T0[1])}" x2="${r1(B0[0])}" y2="${r1(B0[1])}"><stop offset=".12" stop-color="${mix(wx, M.waxL, .55)}"/><stop offset=".45" stop-color="${mix(wx, M.waxL, .3)}"/><stop offset=".76" stop-color="${mix(wx, M.waxS, .12)}"/><stop offset="1" stop-color="${mix(wx, M.waxS, .6 * (1 - sun))}"/></linearGradient>`;
  let a = `<path d="${RECT}" fill="url(#${gs})"/>`;
  if (fx) {
    const sh = lit ? -Math.sign(lit.dx || 1) : 1, soft = (cx, cy, rx, ry, col, o1, rot = 0) => { const q = uid("r"); return `<radialGradient id="${q}"><stop offset=".25" stop-color="${col}" stop-opacity="${o1}"/><stop offset=".7" stop-color="${col}" stop-opacity="${r1(o1 * 50) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse rx="${r1(rx)}" ry="${r1(ry)}" transform="translate(${jn([cx, cy])}) rotate(${r1(rot)})" fill="url(#${q})"/>`; };
    // the side away from the light: one hard shadow that runs from temple over cheek to chin
    a += fill(curve(Pt([[.4 * sh, -.34], [.265 * sh, -.2], [.3 * sh, -.02], [.255 * sh, .15], [.17 * sh, .26], [.115 * sh, .35], [.03 * sh, .42], [-.03 * sh, .5], [.2 * sh, .5], [.4 * sh, .2]])), M.waxS, .5);
    a += fill(curve(Pt([[-.3, -.3], [-.2, -.29], [-.06, -.395], [0, -.35], [.07, -.395], [.2, -.29], [.3, -.28], [.36, -.05], [.4, -.4], [0, -.52], [-.4, -.4], [-.36, -.02]])), M.waxS, .8);   // hair's shadow on the brow
    for (const g of [-1, 1]) { const v = V.sees(g * EY.x, EY.y); if (v < .02) continue; const c = F(g * (EY.x + .006), EY.y + .035), fs = min(1, v / .33); a += soft(c[0], c[1], .235 * k * max(.3, fs), .215 * k, mix(M.waxD, M.ashD, .5), .7, o.roll) + soft(...F(g * (EY.x - .035), EY.y + .075).slice(0, 2), .165 * k * max(.3, fs), .125 * k, mix(M.hollow, M.waxD, .7), .75, o.roll - g * 14);
      if (lod > 1) a += swell(Pt([[g * .1, .15], [g * .17, .178], [g * .25, .162]]), .006 * k, M.waxD, .8) + swell(Pt([[g * .13, .178], [g * .19, .2], [g * .24, .19]]), .004 * k, M.waxD, .55); }
    if (J > .01) for (const g of [-1, 1]) a += fill(curve(Pt([[g * .24, .12], [g * .27, .2], [g * .2, .33], [g * .15, .44], [g * .135, .36], [g * .16, .25]])), M.waxD, .75 * J) + swell(Pt([[g * .2, .15], [g * .205, .25], [g * .165, .34], [g * .13, .43]]), .009 * k, mix(M.waxD, INK, .5), .9 * J);
    // nose: a tip, one side in shadow, two small holes
    const nz = (u, v, h) => { const p = V.p([u, v, .29 + h]); return p; }, ns = V.s >= 0 ? 1 : -1, side = min(1, abs(V.s) * 1.6);
    if (V.c > .05) { a += fill(curve([nz(0, .07, .02), nz(.03 * sh, .16, .03), nz(.045 * sh, .215, .025), nz(.02 * sh, .25, .035), nz(0, .235, .1), nz(-.004 * sh, .17, .07)]), M.waxS, .4);
      a += fill(curve([nz(-.028, .243, .045), nz(-.012, .234, .055), nz(-.008, .246, .055), nz(-.02, .254, .045)]), INK, .9) + fill(curve([nz(.028, .243, .045), nz(.012, .234, .055), nz(.008, .246, .055), nz(.02, .254, .045)]), INK, .9) + swell([nz(.012 * ns, .1, .035), nz(0, .17, .068), nz(0, .213, .1), nz(-.014 * ns, .243, .065)], .0085 * k, mix(M.waxD, INK, .45), .9 * side, .1, .7) + line(poly([nz(-.012 * sh, .19, .08), nz(-.01 * sh, .204, .085)], false), M.waxL, .009 * k, .6); }
  }
  // edges: a thin warm rim to the fire, a thin cold one away from it
  const B = `M${r1(x - 3 * k)} ${r1(y - 3 * k)}h${r1(6 * k)}v${r1(6 * k)}h${r1(-6 * k)}z`, off = (dx, dy) => curve(ol.map((p) => [p[0] + dx * k, p[1] + dy * k])), rim = (dx, dy, c, q) => (q > .02 ? `<path fill-rule="evenodd" d="${B}${off(dx, dy)}" fill="${c}"${op(q)}/>` : "");
  if (lit) { const D = -Math.sign(lit.dx || 1); if (lit.warm > .02) { const q = uid("w"), e = C0[0] - D * .36 * k; a += `<linearGradient id="${q}" gradientUnits="userSpaceOnUse" x1="${r1(e)}" y1="${r1(C0[1] + .3 * k)}" x2="${r1(e + D * .34 * k)}" y2="${r1(C0[1] + .14 * k)}"><stop offset="0" stop-color="${E.rimFire}" stop-opacity="${r1(5.6 * lit.warm * abs(lit.dx)) / 10}"/><stop offset=".45" stop-color="${E.rimFire}" stop-opacity="${r1(2.4 * lit.warm * abs(lit.dx)) / 10}"/><stop offset="1" stop-color="${E.rimFire}" stop-opacity="0"/></linearGradient><path d="${RECT}" fill="url(#${q})"/>` + rim(D * .013, -.007, mix(E.rimFire, E.flameL, .35), .85 * lit.warm * abs(lit.dx)); } a += rim(-D * .012, -.007, E.rimIce, .6 * o.rim); } else a += rim(.016, -.01, E.rimIce, .6 * o.rim);
  let bun = ""; if (fx) { const mo = mouth(V, X, J, o, k, lod, sd); a += mo.s; bun = mo.bun; }
  a += grainFill(RECT, .8);
  s += `<g clip-path="url(#${id})">${a}</g>` + line(sd, INK, lw) + bun;
  let eyes = "", lash = "", ec = []; if (fx) for (const g of [-1, 1]) { const e = eye(V, g, X, o); eyes += e.base ? clip(curve(V.outline(.004)), e.base) : ""; lash += e.top; ec.push(e.C ?? F(g * EY.x, EY.y)); }
  s += eyes;
  // flakes: fixed places; on the far side they are gone, at the edge they are seen from the side
  let fl = "", flb = ""; const rot = o.roll, Fk = (R) => { const el = R.y < 0 ? Math.asin(min(1, -R.y / SHELL.h)) / D2R : 0, p = V.p(onShell(dirOf(R.sg, R.phi, el), .03)), z = p[2] / .3, h = max(0, R.y), sd2 = (p[0] - x) / k; if (R.y > 0) { if (o.hairDo === "braids") return; p[0] += k * sd2 * (-.16 * sin(min(1, h / .55) * PI) + .1 * h) + k * sin((o.t ?? 0) * .9 + R.phi) * .008 * h; p[1] += k * h; } const sx = sqrt(clamp(z * 1.15)); fl += flake(p[0], p[1], R.r * k, R.rot + rot, sx, rot); };
  FLAKES.forEach(Fk); let lf = ""; if (fx) { const v = V.sees(-(EY.x + .11), EY.y); if (v > .01) for (const q of LASHF) { const p = F(-(EY.x + q.u), EY.y + q.v, q.out); lf += flake(p[0], p[1], q.r * k, q.rot + rot, sqrt(clamp(v / .16)), rot); } }
  // two fine wet hairs that fall over the brow, from the parting
  let ear = ""; if (o.hairDo === "braids" && V.c > -.6) for (const g of [-1, 1]) { const e0 = V.p([g * .355, .1, -.03]), vis = g * -V.s, wd = .085 * clamp(.62 + vis * 2.6); if (wd < .012) continue; const q = (a, b) => { const p = V.scr((e0[0] - x) / k * 0, 0); return [e0[0] + g * a * wd * k * (V.s * g > 0 ? 1 : 1), e0[1] + b * k]; }, sdg = abs(V.s) > .45 ? -Math.sign(V.s) * g : 1, d = curve([q(-.5 * sdg, -.06), q(.3 * sdg, -.085), q(1 * sdg, -.055), q(.95 * sdg, .01), q(.4 * sdg, .07), q(-.3 * sdg, .06)]); ear += blob(d, mix(wx, M.waxS, .25), lw * .9) + swell([q(.7 * sdg, -.05), q(.35 * sdg, -.055), q(.25 * sdg, 0), q(.4 * sdg, .035)], .008 * k, M.waxD, .9); }
  let str = ""; if (fx && V.c > -.1 && o.hairDo === "loose") for (const [P, w] of [[[[-.004, -.4], [-.05, -.31], [-.125, -.17], [-.142, -.03], [-.128, .04]], .0095], [[[.004, -.4], [.06, -.32], [.14, -.21], [.178, -.1], [.186, -.055]], .008]]) { const Q = P.map(([u, v], i) => F(u + (i > 2 ? sin(o.t * 1.1 + u * 20) * .004 * (i - 2) : 0), v, .022)), W = Q.map((_, i) => w * k * (1 - .75 * (i / (Q.length - 1)) ** 2)); str += `<path d="${curve(tube(Q, W, .3, .8))}" fill="${Tn.l}" stroke="${INK}" stroke-width="${r1(max(.9, .005 * k))}"/>`; }
  const crown = V.scr(0, -.5), chin = V.scr(0, V.yj(.5), .1), mouthP = F(0, .34);
  return { back: H.back, front: s + (o.neckIn ?? "") + ear + str + H.front + lash + fl + lf, V, H, Tn, at: { crown, chin, mouth: mouthP, eyeL: ec[0] ?? null, eyeR: ec[1] ?? null, neck: V.p([0, .3, -.06]), nape: H.nape, cheekL: F(-.2, .24), cheekR: F(.2, .24) } };
}
function mouth(V, X, J, o, k, lod, sd) {
  const F = V.f, mc = .338, w = X.w, op1 = clamp(X.open), hO = op1 * .085, up = (q) => mc + X.sag - X.lift * abs(q) ** 1.9 - (J * .046 + op1 * .012) * (1 - q * q), n = 8, Q = Array.from({ length: n * 2 + 1 }, (_, i) => i / n - 1), wd = X.wide; let s = "";
  if (hO < .004 && J < .01) {
    const P = Q.map((q) => F(q * w, up(q)));
    s += fill(curve([...Q.map((q) => F(q * w * .86, up(q * .86) + .002)), ...[...Q].reverse().map((q) => F(q * w * .8, up(q * .8) + .03 * (1 - q * q) * X.lip + .002))]), mix(M.lipG, M.waxS, .25), .8 * (1 - .4 * wd));
    s += swell(P, lerp(.0135, .019, wd) * k, mix(M.mawG, INK, .5), 1, lerp(.35, .6, wd), lerp(.35, .6, wd));
    for (const g of [-1, 1]) s += swell([F(g * w * .985 - g * .003, up(1) - .008), F(g * (w + .004), up(1)), F(g * w * .99, up(1) + .01)], .006 * k, INK, .85);
    if (lod > 1) s += line(curve([-.4, 0, .4].map((q) => F(q * w, up(q) + .037)), false), M.waxL, .006 * k, .6);
    if (wd > .02) for (const g of [-1, 1]) for (const [a, b, c] of [[.86, -.03, .55], [.7, -.034, .4], [.56, .044, .3]]) s += swell([F(g * w * (a - .06), up(a - .06) + b * 1.1), F(g * w * a, up(a) + b * 1.3), F(g * w * (a + .06), up(a + .06) + b * .9)], .007 * k, mix(M.waxD, INK, .4), wd * c * 1.6);
    return { s, bun: "" };
  }
  // open: a hole. Talking it is small; the jaw makes it one tall black hole.
  const lo = (q) => lerp(up(q) + hO * (1 - q * q) ** .62, .458 - .075 * abs(q) ** 2.4 - .02, J), wo = lerp(w, .112, J), sh = J * .02, R1 = Q.map((q) => F(q * wo, up(q))), R2 = [...Q].reverse().slice(1, -1).map((q) => F(q * wo * (1 - .22 * J * (1 - abs(q)) ** .5), lo(q) + (J > 0 ? 0 : 0))), hole = curve([...R1, ...R2]);
  const mid = F(0, lerp(up(0), lo(0), .5)), tp = F(0, up(0)), bt = F(0, lo(0));
  s += line(hole, mix(M.lipG, INK, .1), (.02 + .012 * J) * k) + fill(hole, M.mawG) + line(hole, INK, .0075 * k);
  if (J > .02 && lod) s += fill(curve([F(-.1, lo(.8)), F(-.06, lo(.5) - .02), F(0, lo(0) - .034), F(.06, lo(.5) - .02), F(.1, lo(.8)), F(.05, lo(.4)), F(0, lo(0)), F(-.05, lo(.4))]), M.lipG, .28 * J) + line(curve([-.7, -.3, .2, .6].map((q) => F(q * wo, lo(q) + .018)), false), M.waxL, .006 * k, .5);
  let bun = ""; if (o.bun != null && o.bun < .46 && o.bun >= 0) {   // it goes in whole: behind the near lip, in front of the far one
    const u = clamp(o.bun / .45), r = .155 * k * (1 - .22 * u), c0 = F(0, .35, .2), cx = lerp(c0[0], mid[0], sm(0, .34, u)) - V.s * .26 * k * sm(.22, .56, u), cy = lerp(lerp(tp[1], bt[1], .45), bt[1] + r * 1.1, sm(.42, 1, u)), b = bunAt(cx, cy, r, u), i1 = uid("c"), i2 = uid("c"), h = V.s < 0 ? -1 : 1, inS = curve(V.outline(-.05, 1)); bun = clip(hole, b) + (u < .75 && abs(V.s) > .15 ? `<clipPath id="${i1}"><path d="M${r1(mid[0])}-300h${1500 * h}v2600h${-1500 * h}z"/></clipPath><clipPath id="${i2}"><path clip-rule="evenodd" d="${RECT}${inS}"/></clipPath><g clip-path="url(#${i1})"><g clip-path="url(#${i2})">${b}</g></g>` : ""); }
  return { s, bun };
}
function bunAt(x, y, r, u) { const d = curve(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU, q = 1 + .05 * (hash(i + 4) - .5); return [x + cos(a) * r * q, y + sin(a) * r * .9 * q]; })), dk = sm(.25, 1, u); return blob(d, mix(M.bun, M.mawG, dk), r * .07) + clip(d, fill(curve([[x - r, y + r * .1], [x - r * .2, y + r * .5], [x + r, y + r * .15], [x + r, y + r * 1.1], [x - r, y + r * 1.1]]), mix(M.bunS, M.mawG, dk), .8) + line(curve([[x - r * .6, y - r * .35], [x - r * .1, y - r * .66], [x + r * .4, y - r * .5]], false), mix(M.bunL, M.mawG, dk), r * .16)); }

// ---- 17B: her eye fills the picture
export function eyeMacro({ x = 540, y = 960, w = 560, flames = 1, red = 0, t = 0, light = 1 } = {}) {
  const k = w / .274, sg = -1, V = headView({ x: x + EY.x * k * .985, y: y - EY.y * k, k, yaw: 0, pitch: 0, roll: 0, jaw: 0 }), X = { ...EXPR.still, lidU: -.02, lidL: .1 }, F = (u, v, out = 0) => V.f(sg * (EY.x + u), EY.y + v, out);
  let s = `<rect x="-120" y="-120" width="1320" height="2160" fill="${mix(M.wax, M.waxL, .15)}"/>`; const P = (a) => a.map(([dx, dy]) => [x + dx * w, y + dy * w]);
  const g = uid("r"); s += `<radialGradient id="${g}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y + .1 * w}" r="${r1(w * 1.05)}"><stop offset=".3" stop-color="${mix(M.waxD, INK, .15)}"/><stop offset=".62" stop-color="${M.waxD}" stop-opacity=".7"/><stop offset="1" stop-color="${M.waxD}" stop-opacity="0"/></radialGradient><rect x="-120" y="-120" width="1320" height="2160" fill="url(#${g})"/>`;
  s += fill(curve(P([[.55, -2], [.62, -.9], [.7, -.3], [.9, .1], [.8, .7], [.95, 1.2], [.9, 2], [2, 2], [2, -2]])), M.waxS, .55);
  if (light > .02) { const q = uid("w"); s += `<linearGradient id="${q}" x1="0" y1="1" x2=".75" y2=".25"><stop offset="0" stop-color="${E.rimFire}" stop-opacity="${r1(6 * light) / 10}"/><stop offset=".6" stop-color="${E.rimFire}" stop-opacity="0"/></linearGradient><rect x="-120" y="-120" width="1320" height="2160" fill="url(#${q})"/>`; }
  for (const [a, b, c, o1] of [[.32, .5, .012, .8], [.42, .62, .009, .6], [.53, .7, .007, .45]]) s += swell(P([[-.42, a - .06], [-.1, a + .06], [.25, a + .02], [.46, a - .12]]), c * w * 1.6, mix(M.waxD, INK, .4), o1);
  let pores = ""; for (let i = 0; i < 90; i++) { const px = hash(i * 3.3) * 1080, py = hash(i * 7.1 + 1) * 1920; if (Math.hypot(px - x, (py - y) * 1.4) > w * .62) pores += `M${jn([px, py])}h${r1(2 + 3 * hash(i))}`; } s += line(pores, M.waxD, 3, .4);
  for (const [a, b, sd] of [[-150, 40, 3], [1010, 160, 9]]) s += frostBranch(a, y + b + 420, a < 0 ? -30 : -140, 330, sd, 4, .5);
  const e = eye(V, sg, X, { look: [0, 0], flames, red, t }); s += e.base + e.top;
  // more iris: a wreath of fine lines and the wet edge
  const c = e.C, R = .0705 * k; let a1 = "", a2 = ""; for (let i = 0; i < 64; i++) { const an = i / 64 * TAU + hash(i) * .05, up = sin(an) < -.55; if (up) continue; const q = R * (.7 + .1 * hash(i * 3)), q2 = R * (.81 - .03 * hash(i)); const d = `M${jn([c[0] + cos(an) * q, c[1] + sin(an) * q])}L${jn([c[0] + cos(an) * q2, c[1] + sin(an) * q2])}`; if (i % 2) a1 += d; else a2 += d; } if (flames < .5) s += line(a1, M.irisL, 3, .7) + line(a2, M.irisR, 3, .55);
  s += line(curve([[.09, .052], [.05, .06], [0, .062], [-.05, .053]].map(([u, v]) => F(u, v)), false), M.waxL, 5, .8);
  let lf = ""; for (const q of LASHF) { const p = F(q.u, q.v, q.out * .4); lf += flake(p[0], p[1], q.r * k, q.rot, 1); }
  // two wet ropes at the edge
  const Tn = hairTones(0); for (const [px, wd, sd] of [[60, 26, 1], [128, 15, 2], [-6, 30, 3], [1046, 20, 4]]) { const Q = [-140, 260, 700, 1150, 1600, 2060].map((py, i) => [px + sin(i * 1.3 + sd) * 16 + sin(t * .9 + sd + i * .5) * 3, py]); s += blob(curve(tube(Q, () => wd, 0, 0)), mix(Tn.m, sd % 2 ? Tn.s : Tn.l, .4), 7) + line(curve(Q.map((p) => [p[0] - wd * .4, p[1]]), false), Tn.l, wd * .3, .9) + line(curve(Q.map((p) => [p[0] + wd * .4, p[1]]), false), Tn.d, wd * .26, .7); }
  return s + lf + grainFill("M-120-120h1320v2160h-1320z", .9);
}
