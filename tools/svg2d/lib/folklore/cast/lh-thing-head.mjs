// Which one is your dog? (the licked hand): THE THING, part 1: the drawing kit, its head and the long wet tongue. M1, 26 Dec 2026.
// ============================== USAGE ==============================
//   Shots call LIB/legend-lh-thing.mjs only. This file: the pen (K), the 3/4 head of shots 25, 27 (headWhole), the big head of 26 (headMuzzle), tongueRibbon.
//   headWhole({ x, y, k, roll, turn, pitch, become, jaw, talk, lick, look, light, blink, tongueOut, t }) -> { back (far ear, braid is the body's), front, at: { mouth, eyeDog, eyeGirl, neck, jaw, W } }
//   headMuzzle({ x, y, k, roll, become, jaw, talk, vis, look, light, breath, blink, t })  -> { svg, at }
//   tongueRibbon({ path: [[x, y] ...], w, t, tip, C }) -> svg
//   All art is written in "rest" units: headWhole and the body = the pixels of design/ref/p7.jpg (756 wide), so the picture can be laid beside it. k 440 = scale 1.4286.
// ===================================================================
import * as LH from "../../legend-lh-look.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = LH;
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const rot = (p, c, a) => { const s = Math.sin(a), q = Math.cos(a), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * q - y * s, c[1] + x * s + y * q, p[2]]; };
export const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const R1 = (v) => Math.round(v * 10) / 10, f1 = (v) => { const s = String(R1(v)); return s.startsWith("0.") ? s.slice(1) : s.startsWith("-0.") ? "-" + s.slice(2) : s; };
const join = (a) => a.map(f1).reduce((s, v, i) => s + (i && v[0] !== "-" ? " " : "") + v, "");
// points [x, y, corner?] -> path d: Catmull-Rom between smooth points, sharp at corner points (relative cubics, one decimal)
export function dOf(pts, closed = true, ten = 1) {
  const N = pts.length; if (N < 2) return ""; const g = (i) => closed ? pts[(i + N) % N] : pts[clamp(i, 0, N - 1)];
  let cx = R1(pts[0][0]), cy = R1(pts[0][1]), d = `M${f1(cx)} ${f1(cy)}`; const last = closed ? N : N - 1;
  for (let i = 0; i < last; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2), a = p1[2] ? 0 : ten / 6, b = p2[2] ? 0 : ten / 6, x = R1(p2[0]), y = R1(p2[1]);
    if (!a && !b) d += "l" + join([x - cx, y - cy]);
    else d += "c" + join([p1[0] + (p2[0] - p0[0]) * a - cx, p1[1] + (p2[1] - p0[1]) * a - cy, p2[0] - (p3[0] - p1[0]) * b - cx, p2[1] - (p3[1] - p1[1]) * b - cy, x - cx, y - cy]);
    cx = x; cy = y;
  }
  return d + (closed ? "z" : "");
}
// a smooth curve through points, resampled to n + 1 points
export function curve(pts, m = 12) {
  const N = pts.length, out = []; for (let j = 0; j <= m; j++) { const s = j / m * (N - 1), i = Math.min(N - 2, Math.floor(s)), u = s - i, p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(N - 1, i + 2)], h = (a, b, c, d) => .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); out.push([h(p0[0], p1[0], p2[0], p3[0]), h(p0[1], p1[1], p2[1], p3[1])]); }
  return out;
}
export const alongP = (pts, u) => { let L = 0; const l = pts.slice(1).map((p, i) => { const v = Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]); L += v; return v; }); let s = clamp(u) * L; for (let i = 0; i < l.length; i++) { if (s <= l[i] || i === l.length - 1) return L2(pts[i], pts[i + 1], l[i] ? s / l[i] : 0); s -= l[i]; } return pts[0]; };
const nrm = (P, i, closed) => { const N = P.length, a = closed ? P[(i + N - 1) % N] : P[Math.max(0, i - 1)], b = closed ? P[(i + 1) % N] : P[Math.min(N - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; };
const inPoly = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const SC = new Map();
// n seeded points inside a polygon (rest units); pure, so it may be remembered
export function scatter(poly, m, seed) {
  const key = seed + ":" + m + ":" + poly.length + ":" + poly[0] + poly[poly.length >> 1]; if (SC.has(key)) return SC.get(key);
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), out = [];
  for (let i = 0; out.length < m && i < m * 9; i++) { const p = [lerp(x0, x1, hash(seed + i * 1.37)), lerp(y0, y1, hash(seed * 1.7 + i * 2.11 + 5))]; if (inPoly(p, poly)) out.push(p); }
  SC.set(key, out); return out;
}
// ragged fur edge: along the curve hang wet clumps of uneven size. dir = deg or (p, u) => deg the hair falls to, or lay = deg it stands off the curve (left side of its direction = outside)
export function tufts(pts, o = {}) {
  const { step = 9, len = 9, dir = null, lay = 32, seed = 1, wet = .5, from = 0, to = 1 } = o, L = pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0), C = curve(pts, Math.max(12, Math.round(L / 4))), out = [], q = (l) => alongP(C, l / L);
  let l = 0, i = 0; while (l < L - step * .4) {
    const st = Math.min(L - l, step * (.5 + 1.25 * hash(seed + i * 2.3))), a = q(l), c = q(l + st), u = l / L, r = hash(seed + i * 3.7), big = hash(seed + i * 1.9) < wet, w = Math.min(1.5, st / step), ln = len * w * (big ? .7 + .9 * r : .25 + .35 * r);
    const an = (dir === null ? Math.atan2(c[1] - a[1], c[0] - a[0]) * 180 / Math.PI - lay : typeof dir === "function" ? dir(a, u) : dir) * Math.PI / 180 + (hash(seed + i * 5.1) - .5) * .45, dx = Math.cos(an), dy = Math.sin(an), tip = [(a[0] + c[0]) / 2 + dx * ln, (a[1] + c[1]) / 2 + dy * ln], sd = Math.sign((c[0] - a[0]) * dy - (c[1] - a[1]) * dx) || 1, nx = dy * sd, ny = -dx * sd, bu = Math.min(ln, st) * .16;
    out.push([a[0], a[1], 1]); if (u >= from && u <= to && r > .1) out.push([lerp(a[0], tip[0], .5) + nx * bu, lerp(a[1], tip[1], .5) + ny * bu], [tip[0], tip[1], 1], [lerp(c[0], tip[0], .4) + nx * bu * .7, lerp(c[1], tip[1], .4) + ny * bu * .7]); else out.push([(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]);
    l += st; i++;
  }
  const e = pts[pts.length - 1]; out.push([e[0], e[1], 1]); return out;
}
// THE PEN. W maps rest -> screen, s = px per rest unit. Every method takes rest points and gives svg.
export function pen(W, s = 1) {
  const P = (pts) => pts.map((p) => { const q = W(p); return p[2] ? [q[0], q[1], 1] : q; });
  const brush = (pts, w0, w1, mid = 0, seed = 1) => { const Q = P(pts.length < 3 ? [pts[0], L2(pts[0], pts[1], .5), pts[1]] : pts), N = Q.length, A = [], B = []; Q.forEach((p, i) => { const u = i / (N - 1), h = Math.max(.12, (lerp(w0, w1, u) + mid * Math.sin(Math.PI * u) * (.75 + .5 * hash(seed + i))) * s / 2), [a, b] = nrm(Q, i); A.push([p[0] + a * h, p[1] + b * h, p[2]]); B.unshift([p[0] - a * h, p[1] - b * h, p[2]]); }); return dOf([...A, ...B]); };
  const K = {
    P, s,
    d: (pts, closed = true) => dOf(P(pts), closed),
    fill: (pts, col, op) => `<path d="${dOf(P(pts))}" fill="${col}"${op ? ` opacity="${op}"` : ""}/>`,
    // a painted form: tone + everything of inner stays inside
    form: (pts, col, inner = "") => { const a = uid("p"), b = uid("c"); return `<path id="${a}" d="${dOf(P(pts))}" fill="${col}"/><clipPath id="${b}"><use href="#${a}"/></clipPath><g clip-path="url(#${b})">${inner}</g>`; },
    clip: (pts, inner) => { const b = uid("c"); return `<clipPath id="${b}"><path d="${dOf(P(pts))}"/></clipPath><g clip-path="url(#${b})">${inner}</g>`; },
    // one tapered stroke; many strokes [pts, w0, w1, mid] in one path
    stroke: (pts, col, w0 = 1, w1 = .3, mid = 0, op) => `<path d="${brush(pts, w0, w1, mid)}" fill="${col}"${op ? ` opacity="${op}"` : ""}/>`,
    many: (list, col, op) => list.length ? `<path d="${list.map(([p, a, b, m]) => brush(p, a, b ?? .3, m ?? 0)).join("")}" fill="${col}"${op ? ` opacity="${op}"` : ""}/>` : "",
    // the ink outline: swells and thins with the hand, heavier on the lower / right side (the side away from the lamp's height)
    ink: (pts, w = 3, o = {}) => { const { closed = true, seed = 1, col = M.ink } = o, Q = P(pts), N = Q.length, A = [], B = []; let l = 0; Q.forEach((p, i) => { if (i) l += Math.hypot(p[0] - Q[i - 1][0], p[1] - Q[i - 1][1]); const [a, b] = nrm(Q, i, closed), v = l / (46 * Math.max(.6, s)), j = Math.floor(v), e = lerp(hash(seed + j), hash(seed + j + 1), v - j), u = i / (N - 1), end = closed ? 1 : Math.min(1, .18 + Math.min(u, 1 - u) * 6), h = w * s * (.42 + .55 * e) * end * (p[2] ? .7 : 1) / 1.35; A.push([p[0] + a * h, p[1] + b * h, p[2]]); B.unshift([p[0] - a * h, p[1] - b * h, p[2]]); });
      return closed ? `<path fill-rule="evenodd" d="${dOf(A)}${dOf(B)}" fill="${col}"/>` : `<path d="${dOf([...A, ...B])}" fill="${col}"/>`; },
    // fur strokes inside a polygon. flow: (p) => deg
    fur: (poly, m, seed, flow, len, w, col, op) => { let d = ""; for (const p of scatter(poly, m, seed)) { const h = hash(p[0] * 1.3 + p[1]), an = (flow(p) + (h - .5) * 26) * Math.PI / 180, l = len * (.5 + h), c = (hash(p[1] * 2.1 + p[0]) - .5) * l * .3, a = W(p), q = W([p[0] + Math.cos(an) * l * .5 - Math.sin(an) * c, p[1] + Math.sin(an) * l * .5 + Math.cos(an) * c]), e = W([p[0] + Math.cos(an) * l, p[1] + Math.sin(an) * l]), ww = w * s * (.6 + .7 * h), [nx, ny] = nrm([a, e], 0), ax = R1(a[0]), ay = R1(a[1]);
      d += `M${f1(ax)} ${f1(ay)}q` + join([q[0] - nx * ww - ax, q[1] - ny * ww - ay, e[0] - ax, e[1] - ay]) + "q" + join([q[0] + nx * ww - e[0], q[1] + ny * ww - e[1], ax - e[0], ay - e[1]]); } return `<path d="${d}" fill="${col}"${op ? ` opacity="${op}"` : ""}/>`; },
    // locks: bigger wet clumps lying on the coat, dark under light
    locks: (poly, m, seed, flow, len, w, cd, cl, op = .8) => { const A = [], B = []; for (const p of scatter(poly, m, seed)) { const h = hash(p[0] * 2.3 + p[1]), an = (flow(p) + (h - .5) * 30) * Math.PI / 180, l = len * (.45 + 1.1 * h), bd = (hash(p[1] * 1.1) - .5) * l * .35, q = (u, v) => [p[0] + Math.cos(an) * l * u - Math.sin(an) * v, p[1] + Math.sin(an) * l * u + Math.cos(an) * v], P3 = [q(0, 0), q(.4, bd * .8), q(.75, bd), q(1, bd * .4)]; A.push([P3.map(([a, b]) => [a + w * .35, b + w * .55]), w * .7, .2, w * .5]); B.push([P3, w * .5, .2, w * .55]); } return K.many(A, cd, op) + K.many(B, cl, op); },
    // the light edge inside a form: the band between an edge and the same edge moved by (dx, dy)
    rim: (pts, dx, dy, col, op) => `<path d="${dOf(P([...pts, ...[...pts].reverse().map((p) => [p[0] + dx, p[1] + dy, p[2]])]))}" fill="${col}"${op ? ` opacity="${op}"` : ""}/>`,
    // grain: small dry dabs
    dabs: (poly, m, seed, col, w = .9, op = .5) => `<path d="${scatter(poly, m, seed).map((p) => { const a = W(p), h = hash(p[0] + p[1] * 3); return `M${f1(a[0])} ${f1(a[1])}l` + join([(h - .4) * 3 * s, (hash(p[1]) - .5) * 1.6 * s]); }).join("")}" stroke="${col}" stroke-width="${f1(w * s)}" stroke-linecap="round" fill="none" opacity="${op}"/>`,
    dot: (p, r, col, op) => { const q = W(p); return `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(r * s)}" fill="${col}"${op ? ` opacity="${op}"` : ""}/>`; },
    oval: (p, rx, ry, a, col, op) => K.fill(Array.from({ length: 10 }, (_, i) => { const q = i / 10 * 2 * Math.PI; return rot([p[0] + Math.cos(q) * rx, p[1] + Math.sin(q) * ry], p, a * Math.PI / 180); }), col, op),
    // a hanging thread of spit with a drop at its end: u 0..1 how far it has run
    spit: (p, l, w = 2, bend = 0, lit = 1) => { const a = [p, [p[0] + bend * .5, p[1] + l * .45], [p[0] + bend, p[1] + l * .85]], e = [p[0] + bend, p[1] + l]; return `<path d="${brush(a, w * 1.7, w * .55)}" fill="${E.wet}" opacity=".8"/>` + K.fill([[e[0], e[1] - w * 4, 1], [e[0] + w * 1.15, e[1]], [e[0], e[1] + w * 1.4], [e[0] - w * 1.15, e[1]]], E.wet, .9) + (lit ? `<path d="${brush([[p[0] - w * .3, p[1]], [p[0] - w * .3 + bend * .5, p[1] + l * .4], [p[0] - w * .2 + bend, p[1] + l * .8]], w * .7, w * .3)}" fill="${E.wetL}"/>` + K.dot([e[0] - w * .35, e[1]], w * .4, E.wetL) : ""); },
    // wet shine that has run together: a crooked light patch with a drip
    slime: (p, l, w = 5, a = 90) => { const q = (x, y) => rot([p[0] + x, p[1] + y], p, (a - 90) * Math.PI / 180); return K.fill([q(-w, 0), q(-w * .3, -w * .5), q(w * .9, -w * .2), q(w * .7, l * .3), q(w * .25, l * .4), q(w * .3, l * .8), q(0, l), q(-w * .35, l * .75), q(-w * .1, l * .35), q(-w * .8, l * .3)], E.wet, .5) + K.stroke([q(-w * .7, w * .2), q(-w * .1, -w * .1), q(w * .5, w * .1)], E.wetL, .6, .4, 1.2, .9) + K.stroke([q(0, l * .45), q(0, l * .9)], E.wetL, .5, 1, .3, .9); },
  };
  return K;
}
// flow field from guides [x, y, deg]
export const flowOf = (G) => (p) => { let x = 0, y = 0; for (const g of G) { const d = 1 / ((p[0] - g[0]) ** 2 + (p[1] - g[1]) ** 2 + 60); x += Math.cos(g[2] * Math.PI / 180) * d; y += Math.sin(g[2] * Math.PI / 180) * d; } return Math.atan2(y, x) * 180 / Math.PI; };
// its colours now: dark 0..1 = sunk into the black
export function cols(dark = 0) { const q = (c) => dark > 0 ? mix(c, E.black, dark) : c, C = {}; for (const k of ["wfur", "wfurS", "wfurL", "wfurD", "hide", "hideS", "hideL", "rawS", "skin", "skinS", "skinL", "blush", "freck", "lip", "mouth", "white", "iris", "lash", "hair", "hairS", "hairL", "pyj", "pyjS", "pyjL", "cloud", "cloudS", "plast", "plastS", "plastL", "collar", "collarS", "collarL", "brass", "brassL", "brassD", "nose", "noseL", "gum", "gumL", "tongue", "tongueS", "tongueL", "tooth", "toothS", "dogEye", "claw", "patch", "patchS", "patchL"]) C[k] = q(M[k]);
  C.skinP = mix(C.skin, C.hideL, .2); C.skinPS = mix(C.skinS, C.hideS, .4); C.rim = q(E.rim); C.warm = q(E.rimWarm); C.ear = mix(C.wfur, C.patch, .45); C.earS = mix(C.wfurS, C.patchS, .5); C.dark = dark; return C; }

// ---- shared parts -------------------------------------------------------------------------------------------------
// a tooth: base a -> b, tip c, bent
const tooth = (K, a, b, c, C, bend = .12, g = C.toothS) => { const m = L2(a, b, .5), px = [-(c[1] - m[1]), c[0] - m[0]], q = (p, u, v) => [lerp(p[0], c[0], u) + px[0] * v, lerp(p[1], c[1], u) + px[1] * v], o = [[a[0], a[1], 1], q(a, .45, bend + .03), [c[0], c[1], 1], q(b, .5, bend - .03), [b[0], b[1], 1]];
  return K.form(o, C.tooth, K.fill([[b[0], b[1], 1], q(b, .5, bend - .06), [c[0], c[1], 1], q(L2(a, b, .55), .5, bend), L2(a, b, .6)], g, .75) + K.fill([a, b, L2(b, c, .22), L2(a, c, .16)], mix(C.toothS, C.gum, .45), .8)) + K.ink(o, 1.5, { seed: a[0] }); };
// HER mouth, small and pale, in any place. vis: { open 0..1, wide -1..1, round 0..1 }; r = half its width in rest units. The upper teeth have the gap.
export function herMouth(K, c, r, C, { open = 0, wide = 0, round = 0, a = 0 } = {}) {
  const w = r * (1 + .16 * wide - .36 * round), h = r * (.05 + .62 * open), up = r * (.30 + .10 * round), lo = r * (.40 + .12 * round), R = (x, y) => rot([c[0] + x, c[1] + y], c, a * Math.PI / 180), I = K.s * r > 40;
  const inTop = [R(-w * .86, 0), R(-w * .45, -h * .42 - r * .02), R(0, -h * .40), R(w * .45, -h * .42 - r * .02), R(w * .86, 0)], inBot = [R(w * .5, h * .5), R(0, h * .66 + r * .015), R(-w * .5, h * .5)];
  const top = [R(-w, r * .01), R(-w * .55, -h * .42 - up * .62), R(-w * .17, -h * .42 - up), R(0, -h * .42 - up * .78), R(w * .17, -h * .42 - up), R(w * .55, -h * .42 - up * .62), R(w, r * .01)], bot = [R(w * .62, h * .55 + lo * .62), R(0, h * .66 + lo), R(-w * .62, h * .55 + lo * .62)];
  const lip = mix(C.lip, C.hideL, .5), lipS = mix(C.lip, C.hideS, .6);
  let s = K.form([...top, ...bot], lip, K.fill([...inTop, R(w, r * .1), R(w, -h - up * 1.4), R(-w, -h - up * 1.4)], lipS, .55) + (I ? K.many([-.62, -.4, -.2, .08, .3, .52].map((x, i) => [[R(w * x, h * .6 + lo * .2), R(w * x * .96, h * .62 + lo * .72)], r * .022, r * .008]), lipS, .8) + K.many([[-.3, .16], [.12, .34]].map(([x, y]) => [[R(w * x, h * .64 + lo * .42), R(w * y, h * .66 + lo * .42)], r * .05, r * .02, r * .03]), mix(C.hideL, C.white, .5), .9) : ""));
  if (open > .03) s += K.form([...inTop, ...inBot], mix(C.mouth, E.black, .5), (open > .2 ? K.fill([R(-w * .5, h * .7), R(-w * .3, h * .22), R(0, h * .14), R(w * .3, h * .22), R(w * .5, h * .7)], mix(C.tongue, C.mouth, .35)) : "") + (open > .08 ? [[-.62, -.36, .8], [-.35, -.045, 1], [.045, .35, 1], [.36, .62, .8]].map(([x0, x1, q]) => { const y0 = -h * .46 - r * .04, y1 = y0 + r * .2 * q; return K.fill([[...R(w * x0, y0), 1], [...R(w * x0 * .97, y1 * .9 + y0 * .1), 0], [...R(w * (x0 + x1) / 2, y1)], [...R(w * x1 * .97, y1 * .9 + y0 * .1)], [...R(w * x1, y0), 1]], C.white); }).join("") : ""));
  s += K.ink([...inTop, ...inBot], r * (open > .03 ? .05 : .035), { seed: 3, col: mix(C.mouth, E.black, .55) });
  if (open <= .03) s += K.stroke([R(-w * .98, 0), R(-w * .4, -r * .01), R(0, r * .025), R(w * .4, -r * .01), R(w * .98, 0)], mix(C.mouth, E.black, .5), r * .05, r * .05, r * .03);
  return s + K.ink([...top, ...bot], r * .04, { seed: 9, col: mix(C.rawS, E.black, .35) });
}
// an eye that looks at us. kind "dog" | "girl"; r = half the width of the opening; look -1..1 screen; lid 0..1 shut
export function eye(K, c, r, C, kind, { look = [0, 0], lid = 0, a = 0, big = false, lit = 1 } = {}) {
  const dog = kind === "dog", R = (x, y) => rot([c[0] + x * r, c[1] + y * r], c, a * Math.PI / 180), o = 1 - lid, up = dog ? 1 : .98, dn = dog ? .92 : .84;
  const A = [R(-1, .06), R(-.74, lerp(dn * .55, -up * .7, o)), R(-.06, lerp(dn * .8, -up, o)), R(.62, lerp(dn * .66, -up * .78, o)), R(1.02, dog ? .02 : -.02), R(.7, dn * .74), R(0, dn), R(-.7, dn * .74)], i = [c[0] + look[0] * r * .3, c[1] + look[1] * r * .2], ir = r * (dog ? .8 : .56), pr = ir * (dog ? .62 : .36);
  let g = K.fill([R(-1.4, -1.4), R(1.4, -1.4), R(1.2, -.28), R(0, -.52), R(-1.2, -.2)], C.hideS, dog ? .7 : .55);   // the lid's shadow over the ball
  const it = (n, f) => Array.from({ length: n }, (_, j) => f(j, (j + .5 * hash(j)) / n * 2 * Math.PI)), pol = (q, x) => [i[0] + Math.cos(q) * x, i[1] + Math.sin(q) * x * 1.02];
  const base = dog ? C.dogEye : C.iris;
  g += K.oval(i, ir * 1.02, ir * 1.04, 0, mix(base, E.black, .62)) + K.oval([i[0], i[1] + ir * .06], ir * .9, ir * .9, 0, base) + K.clip(it(12, (j, q) => pol(q, ir * .9)), K.fill([pol(3.5, ir * 1.2), pol(4.1, ir * 1.25), pol(4.7, ir * 1.2), pol(5.4, ir * 1.25), pol(6, ir * 1.1), pol(5.2, ir * .35), pol(4.2, ir * .35)], mix(base, E.black, .6), .8))
    + K.many(it(big ? 26 : 11, (j, q) => [[pol(q, pr * 1.1), pol(q + .06, ir * (.66 + .22 * hash(j * 3)))], ir * .07, ir * .02]), mix(base, dog ? C.wfurL : C.white, .5), .75) + K.many(it(big ? 14 : 6, (j, q) => [[pol(q + .2, ir * .9), pol(q + .22, ir * .6)], ir * .08, ir * .02]), mix(base, E.black, .7), .8)
    + K.fill([pol(.5, ir * .8), pol(1.1, ir * .86), pol(1.8, ir * .84), pol(2.4, ir * .74), pol(1.8, ir * .58), pol(1.1, ir * .6)], mix(base, dog ? "#ffb050" : C.white, .4), .55) + K.oval(i, pr, pr * 1.05, 0, E.pupil);
  if (big && !dog) g += K.many([[[R(-1, .1), R(-.8, .16), R(-.64, .06)], r * .02, r * .006], [[R(-.94, .3), R(-.76, .3), R(-.6, .4)], r * .018, r * .005], [[R(1, .04), R(.82, .12), R(.66, .06)], r * .02, r * .006]], mix(C.hideS, C.blush, .4), .7);
  g += lit ? K.fill([[i[0] - ir * .5, i[1] - ir * .52], [i[0] - ir * .2, i[1] - ir * .62], [i[0] - ir * .08, i[1] - ir * .36], [i[0] - ir * .36, i[1] - ir * .24]], E.glint) + K.oval([i[0] + ir * .4, i[1] + ir * .46], ir * .1, ir * .07, 20, E.glint, .8) : "";
  return K.form(A, dog ? mix(C.white, C.toothS, .75) : mix(C.white, C.hideL, .3), g) + K.stroke([R(-1.12, .16), ...A.slice(1, 4), R(1.12, .06)], M.ink, r * .1, r * .08, r * .13) + K.stroke([R(1, .06), A[5], A[6], A[7], R(-1.04, .12)], mix(C.rawS, M.ink, .55), r * .05, r * .05, r * .05) + K.stroke([R(.82, .36), R(.4, .78 * dn / .8), R(-.2, dn * 1.04), R(-.7, .56)], mix(C.hideL, E.wetL, .5), r * .02, r * .02, r * .07, .85);
}
// the long wet tongue: a ribbon along a path, broad and flat, a groove down the middle, spit on both edges
export function tongueRibbon({ path, w = 60, t = 0, C = cols(), tip = 1, root = 1, seed = 1, wave = 1, drip = 1 }) {
  const K = pen((p) => p, 1), m = Math.max(8, Math.min(26, Math.round(path.length * 3))), c = curve(path, m), N = c.length, wd = c.map((_, i) => { const u = i / (N - 1); return w * .5 * lerp(root * .8, 1, sm(0, .25, u)) * (u > .72 ? Math.sqrt(Math.max(0, 1 - ((u - .72) / .28) ** 2 * (tip ? .97 : 0))) : 1) * (1 + wave * .05 * Math.sin(u * 11 - t * 5)); }), at = (i, v) => { const [a, b] = nrm(c, i); return [c[i][0] + a * wd[i] * v, c[i][1] + b * wd[i] * v]; }, ix = c.map((_, i) => i);
  const side = (v) => ix.map((i) => at(i, v)), out = [...side(1), ...side(-1).reverse()];
  let g = K.fill([...side(-.28), ...side(-1.3).reverse()], C.tongueS, .75) + K.fill([...side(-.72), ...side(-1.3).reverse()], mix(C.tongueS, C.gum, .5), .6);
  g += K.stroke(ix.slice(0, -2).map((i) => at(i, .02 + .08 * Math.sin(i * .9))), mix(C.tongueS, C.gum, .45), w * .04, w * .02, w * .045);
  g += K.many(ix.slice(1, -2).flatMap((i) => [.34, .62].map((v, j) => [[at(i, v + .06 * Math.sin(i * 2.3)), at(Math.min(N - 1, i + 1), v - .05 + .06 * Math.sin(i * 1.7 + 1))], w * .02, w * .02, w * .05 * hash(i * 3 + j)])), C.tongueL, .55);
  g += K.many([[.2, .46], [.52, .7], [.78, .95]].map(([a, b], j) => [ix.filter((i) => i / (N - 1) >= a && i / (N - 1) <= b).map((i) => at(i, .74 - .04 * j)), w * .03, w * .02, w * .07]).filter((q) => q[0].length > 1), E.wetL, .92);
  g += `<path d="${ix.slice(1, -1).flatMap((i) => [-.5, -.15, .2, .5].map((v, j) => { const p = at(i, v + .2 * (hash(i * 7 + j) - .5)); return `M${f1(p[0])} ${f1(p[1])}h.1`; })).join("")}" stroke="${C.tongueS}" stroke-width="${f1(w * .035)}" stroke-linecap="round" opacity=".6"/>`;
  let s = K.form(out, C.tongue, g) + K.ink(out, Math.max(2.4, w * .075), { seed });
  if (drip) s += [[.45, .9], [.8, .55]].map(([u, l], j) => { const i = Math.round(u * (N - 1)), a = at(i, 1), b = at(i, -1), p = a[1] > b[1] ? a : b, q = (t * .45 + j * .5) % 1; return K.spit([p[0], p[1] - 2], w * l * (.35 + .65 * sm(0, .8, q)), w * .045, 0); }).join("");
  return s;
}
const nose = (K, C, o = {}) => { const N = [[272, 613], [282, 606], [300, 603.5], [320, 603.5], [332, 608], [338, 618], [337, 630], [330, 641], [319, 650], [308, 658], [300, 657], [286, 650], [275, 640], [270, 626]]; return K.form(N, mix(C.nose, C.noseL, .25), K.fill([[268, 630], [290, 627], [304, 633], [320, 626], [340, 622], [340, 660], [268, 660]], mix(C.nose, E.black, .5), .9) + K.fill([[277, 612], [290, 607], [315, 606], [331, 611], [333, 617], [318, 615], [303, 618], [288, 616], [280, 620]], C.noseL, .8) + K.stroke([[281, 617], [295, 612.5], [312, 612.5], [325, 615]], E.wetL, 1, 1, 3, .95) + K.fill([[283, 630], [289, 634], [290, 642], [284, 645], [278, 640], [276, 633]], E.black) + K.fill([[309, 627], [318, 628], [322, 635], [318, 643], [309, 643], [304, 636]], E.black) + K.fill([[320, 632], [329, 629], [336, 622], [334, 632], [325, 639]], E.black, .85) + K.many([[[[303, 620], [302, 636], [304, 655]], 1.2, 2.4], [[[279, 634], [285, 629], [291, 634]], .8, .6, 1]], C.noseL, .6) + K.dabs([[275, 612], [334, 610], [334, 640], [305, 652], [276, 636]], 34, 5, C.noseL, 1.1, .45)) + K.ink(N, 3.2, { seed: 4 }); };

// ---- the 3/4 head of 25 and 27 (traced beside p7) ------------------------------------------------------------------
const DEP = [[300, 625, 170], [365, 610, 115], [320, 690, 140], [370, 768, 95], [295, 535, 55], [417, 534, 62], [360, 450, 55], [400, 398, 5], [232, 470, -25], [540, 480, -45], [513, 567, -25], [462, 660, 5], [500, 520, -20], [430, 720, 40], [560, 700, -90]];
const depth = (p) => { let a = 0, b = 0; for (const d of DEP) { const w = 1 / ((p[0] - d[0]) ** 2 + (p[1] - d[1]) ** 2 + 120); a += w * d[2]; b += w; } return a / b; };
const SKULL = [[262, 500], [267, 470], [282, 442], [300, 424], [320, 417], [345, 410], [372, 402], [402, 397], [428, 396], [450, 403], [474, 411], [494, 426], [505, 450], [510, 480], [514, 520], [512, 560], [506, 600], [500, 630], [492, 655], [478, 682], [462, 704], [450, 706], [440, 660], [420, 640], [380, 650], [330, 645], [292, 612], [280, 600], [272, 588], [264, 574], [262, 540]];
const HFLOW = flowOf([[300, 430, 200], [360, 420, 250], [420, 402, 270], [470, 415, 300], [280, 480, 150], [340, 470, 262], [395, 470, 275], [330, 520, 255], [355, 560, 230], [275, 560, 110], [300, 590, 160], [400, 560, 340], [450, 580, 30], [380, 620, 170], [320, 640, 180], [500, 600, 80], [470, 660, 100], [440, 740, 110]]);
const FOREH = [[272, 500], [290, 445], [330, 420], [400, 402], [440, 402], [470, 420], [430, 440], [385, 470], [372, 520], [390, 550], [350, 560], [318, 520], [290, 505]];
export function headWhole(o = {}) {
  const { x = 640, y = 760, k = 440, roll = 0, turn = 0, pitch = 0, become = .45, jaw = 1, talk = 0, vis = null, look = [0, 0], light = 1, dark = 0, blink = [0, 0], tongueOut = null, hair: hairIn = null, seed = 1, t = 0, breath = 0, lite = false, collar = true } = o;
  const S = k / 440 * 1.42857, b = become, C = cols(clamp(dark + (1 - light) * .9)), ta = turn * Math.PI / 180, pa = pitch * Math.PI / 180, ra = roll * Math.PI / 180, mz = sm(.6, 1.02, b), ja = (1 - jaw) * 36 * Math.PI / 180, HNG = [458, 632];
  const W0 = (p) => { let q = p[3] ? rot(p, HNG, ja * p[3]) : p, z = depth(p); if (mz > 0) { const g = sm(50, 150, z) * mz * .42; q = [lerp(q[0], 400, g), lerp(q[1], 600, g * .8)]; z *= 1 - g; }
    let X = 410 + (q[0] - 410) * Math.cos(ta) - z * Math.sin(ta), Y = 560 + (q[1] - 560) * Math.cos(pa) + z * Math.sin(pa); return [X, Y]; };
  const W = (p) => { const q = rot(W0(p), [448, 560], ra); return [x + (q[0] - 448) * S, y + (q[1] - 532) * S]; };
  const K = pen(W, S), J = pen((p) => W([p[0], p[1], 0, 1]), S), hu = hairIn ?? sm(.36, .86, b), sk = lerp(.42, 1, sm(.22, .72, b)), eg = [417, 534], ed = [295, 535];
  const inkD = mix(C.wfurD, M.ink, .4), dk = mix(C.wfurS, E.black, .25);
  // ---- far ear (HIS RIGHT: the notch)
  const es = 1 - .35 * sm(.7, 1, b), Ke = pen((p) => { const q = L2([288, 438], p, es); return W([q[0], q[1], p[2]]); }, S), e1t = tufts([[222, 452], [240, 441], [262, 429], [281, 417], [297, 417]], { step: 8, len: 11, lay: 24, seed: 3, wet: .6 }).reverse(), ear1 = [[299, 421], ...e1t, [218, 468, 1], [236, 473], [241, 478, 1], [221, 488, 1], [215, 507], [203, 522, 1], [214, 527], [230, 521], [239, 505], [247, 489], [253, 480], [262, 500], [274, 490], [286, 466], [300, 444]];
  let back = Ke.form(ear1, C.ear, Ke.fill([[292, 428], [272, 434], [254, 450], [246, 474], [258, 492], [274, 486], [290, 460]], mix(C.hideS, E.black, .55)) + Ke.fill([[276, 440], [262, 452], [256, 470], [262, 482], [272, 474], [282, 456]], mix(C.hideS, C.earS, .4), .8) + Ke.fill([[226, 488], [246, 470], [254, 480], [236, 512], [212, 530], [206, 520]], C.earS, .7) + Ke.many([[[[246, 446], [236, 462], [240, 470]], 2, .6], [[[229, 492], [226, 506], [216, 518]], 2.4, .6], [[[258, 436], [244, 448], [232, 455]], 2, .5]], C.wfurL, .7) + Ke.fur(ear1, lite ? 14 : 34, 3, () => 115, 13, 1, inkD, .6) + Ke.rim(e1t, 1.5, 4.5, C.rim) + Ke.many([[[[252, 484], [262, 474], [258, 460]], 1.4, .5], [[[260, 492], [270, 478], [266, 462]], 1.4, .5], [[[272, 484], [279, 468], [276, 452]], 1.4, .5]], M.ink, .8)) + Ke.ink(ear1, 3.4, { seed: 11 });
  // ---- skull
  const crown = tufts([[300, 424], [322, 416], [345, 409], [372, 401], [402, 396], [428, 395], [452, 402], [476, 411]], { step: 10, len: 15, lay: 30, seed: 5, wet: .6 }), jowl = tufts([[262, 520], [262, 545], [265, 572], [274, 592], [283, 604]], { step: 10, len: 15, dir: 112, seed: 8, wet: .7 }).reverse();
  const skull = [...crown, ...SKULL.slice(11, 26), ...jowl, [262, 500], [267, 470], [282, 442]];
  const skin = [[383, 440], [398, 433], [418, 438], [442, 458], [464, 488], [476, 520], [486, 555], [500, 590], [500, 620], [492, 655], [476, 690], [450, 706], [440, 660], [430, 625], [414, 592], [396, 574], [378, 558], [366, 540], [361, 515], [364, 492], [369, 470], [373, 452]].map((p, i) => { const q = L2(eg, p, sk); return [q[0] + (hash(i * 3.3) - .5) * 9, q[1] + (hash(i * 5.7) - .5) * 9]; });
  let g = K.fill([[330, 545], [360, 548], [395, 560], [420, 590], [450, 600], [470, 640], [460, 700], [400, 650], [330, 640], [290, 600]], mix(C.wfur, C.hide, .75)) + K.fill([[300, 440], [340, 425], [390, 420], [372, 450], [358, 500], [345, 545], [322, 560], [318, 520], [306, 500], [285, 505], [276, 490]], C.wfurL, .5) + K.fill([[258, 545], [275, 560], [292, 565], [300, 580], [286, 612], [255, 600]], C.wfurS, .8);
  // the dog's eye pit
  g += K.fill([[270, 520], [283, 508], [300, 506], [318, 513], [325, 530], [322, 552], [306, 566], [288, 566], [274, 552]], mix(C.wfurD, C.rawS, .4), .85) + K.fill([[268, 506], [286, 492], [310, 494], [327, 508], [332, 528], [322, 520], [300, 506], [282, 510]], C.wfurL, .65);
  g += K.fur(FOREH, lite ? 60 : 150, 21, HFLOW, 12, .75, inkD, .7) + K.fur(FOREH, lite ? 40 : 90, 22, HFLOW, 14, 1, C.wfurL, .7) + K.fur([[262, 505], [285, 570], [320, 575], [300, 610], [262, 580]], 34, 23, HFLOW, 11, .9, inkD, .75);
  // her half: skin
  let q = K.fill([[366, 440], [398, 430], [430, 445], [470, 490], [476, 512], [440, 500], [420, 494], [385, 498], [362, 512]], C.skinPS, .34) + K.fill([[374, 512], [392, 508], [420, 507], [446, 514], [460, 534], [454, 560], [430, 570], [402, 566], [384, 552], [372, 535]], mix(C.hideS, C.rawS, .5), .72) + K.fill([[380, 525], [392, 516], [388, 545], [402, 560], [386, 552], [376, 540]], C.rawS, .8) + K.fill([[468, 500], [490, 545], [506, 600], [496, 650], [478, 690], [470, 660], [476, 620], [470, 580], [474, 540]], C.skinPS, .8);
  q += K.fill([[428, 578], [450, 566], [470, 576], [472, 596], [450, 604], [432, 596]], mix(C.blush, C.hide, .5), .5) + `<path d="${[[431, 571], [437, 581], [444, 566], [448, 577], [455, 571], [452, 586], [460, 580], [466, 569], [463, 590], [440, 591], [470, 583], [446, 596], [457, 562], [474, 572], [434, 560]].map((p) => { const v = W(p); return `M${f1(v[0])} ${f1(v[1])}h.1`; }).join("")}" stroke="${mix(C.freck, C.skinPS, .2)}" stroke-width="${f1(3 * S)}" stroke-linecap="round" fill="none" opacity="${R1(sm(.3, .6, b))}"/>`;
  q += K.many([[[[390, 452], [399, 456], [396, 466], [402, 470]], 1, .5], [[[398, 482], [406, 478], [410, 484]], 1, .4], [[[378, 470], [384, 478], [381, 486]], 1, .4], [[[452, 486], [460, 498], [463, 512]], 1.1, .4]], C.hideS, .7) + K.dabs(skin, lite ? 20 : 60, 9, C.skinPS, 1.1, .5);
  const bd = [...skin.slice(14), ...skin.slice(0, 2)], furIn = (w, l, col, sd) => K.many(bd.slice(1).flatMap((p, i) => [0, 1, 2, 3].filter((j) => hash(sd + i * 7 + j) > .3).map((j) => { const a = L2(bd[i], p, (j + hash(sd + j + i)) / 4), h = hash(sd + i * 5 + j * 3), an = (HFLOW(a) + 95 + (h - .5) * 60) * Math.PI / 180, m2 = l * (.4 + h); return [[[a[0] - Math.cos(an) * 6, a[1] - Math.sin(an) * 6], [a[0] + Math.cos(an) * m2 * .5 + 1, a[1] + Math.sin(an) * m2 * .5 - 1], [a[0] + Math.cos(an + .3) * m2, a[1] + Math.sin(an + .3) * m2]], w * (.6 + h), .2, w * .4]; })), col);
  g += K.form(skin, C.skinP, q) + K.stroke(bd, C.skinPS, 2, 2, 3, .6) + furIn(3, 13, C.wfurS, 1) + furIn(2.4, 11, C.wfur, 4) + furIn(1.1, 9, inkD, 9);
  // folds of the snarl
  const wr = [[[312, 574], [324, 560], [342, 551], [361, 554], [377, 567]], [[318, 590], [336, 573], [357, 567], [380, 575], [401, 590], [421, 594]], [[336, 600], [352, 588], [372, 584], [392, 592], [407, 604], [424, 602]], [[348, 544], [371, 551], [392, 565], [414, 579], [440, 588]], [[394, 552], [414, 566], [441, 573]], [[424, 610], [437, 601], [453, 605], [467, 621], [475, 646], [471, 672]], [[440, 606], [455, 620], [464, 645], [464, 672], [456, 698]], [[482, 604], [479, 630], [483, 652], [476, 676]], [[450, 596], [466, 604], [476, 618]], [[322, 545], [330, 556], [344, 562]], [[300, 583], [312, 588], [322, 600]]];
  g += K.many(wr.map((p) => [p.map((v) => [v[0] + 1, v[1] + 4]), 2, 1, 4]), C.hideL, .75) + K.many(wr.map((p) => [p.map((v) => [v[0], v[1] - 2]), 1, 1, 6]), mix(C.hideS, C.rawS, .4), .55) + K.many(wr.map((p) => [p, .6, .5, 2.4]), M.ink);
  // light from below: the skull above the brows lies in the shadow
  const shEdge = tufts([[268, 500], [282, 478], [303, 462], [330, 458], [352, 470], [370, 482], [396, 484], [430, 482], [458, 490], [482, 512], [500, 548], [512, 590]], { step: 15, len: 26, dir: (p) => HFLOW(p) + 180, seed: 77, wet: .7 });
  g += K.fill([[520, 600], [530, 400], [400, 370], [280, 400], [250, 480], [255, 520], ...shEdge], mix(C.wfurD, "#1c2450", .45), .42);
  g += K.rim(crown, -1, 5.5, C.rim) + K.locks(FOREH, lite ? 8 : 26, 61, (p) => HFLOW(p), 20, 2.6, mix(C.wfurS, M.ink, .3), mix(C.wfur, C.wfurL, .35), .7);
  let s = K.form(skull, C.wfur, g) + K.ink(skull, 3.8, { seed: 2 });
  // eyes
  const tw = Math.sin(t * 5.1) * .03;
  s += eye(K, ed, 19, C, "dog", { look, lid: blink[0], a: -6, lit: 1 }) + K.many([[[[272, 540], [276, 553], [290, 563], [306, 562]], .8, .6, 1.6], [[[276, 512], [290, 502], [308, 504], [320, 514]], 1, .6, 1.8]], M.ink, .9);
  s += eye(K, eg, 24, C, "girl", { look, lid: clamp(blink[1] + tw * .5), a: 2 }) + K.many([[[[392, 552], [404, 561], [424, 562], [444, 552]], .5, .5, 1.6], [[[388, 546], [396, 560], [414, 568]], .5, .4, 1.2], [[[393, 519], [405, 510], [424, 508], [442, 517]], .6, .5, 1.6], [[[374, 528], [381, 520], [386, 516]], .8, .4, .8]], mix(M.ink, C.rawS, .25), .95);
  const br = [[362, 506], [376, 501], [396, 502], [416, 497], [434, 499], [449, 512, 1], [434, 507], [416, 505], [396, 510], [378, 509]]; s += K.fill(br, mix(C.hairS, M.ink, .55)) + K.many([0, 1, 2, 3, 4, 5, 6].map((i) => [[[368 + i * 11, 508 - (i % 3)], [374 + i * 11, 501], [381 + i * 11, 497 + i % 2]], 1.4, .3]), mix(C.hairS, M.ink, .4)) + K.many([[[[366, 498], [372, 506], [370, 516]], 1, .5, 1], [[[374, 493], [380, 500]], 1, .4, .6]], M.ink);
  // ---- lower jaw (hangs from the hinge) and what is inside
  const jawO = [[462, 640, 0, .3], [470, 668, 0, .6], [466, 694, 0, .9], [452, 720, 0, 1], [444, 742, 0, 1], [432, 764, 0, 1], [418, 780, 0, 1], [402, 788, 0, 1], [380, 788, 0, 1], [360, 781, 0, 1], [346, 770, 0, 1], [338, 754, 0, 1], [346, 742, 0, 1], [352, 720, 0, 1], [372, 700, 0, .8], [420, 640, 0, .2]];
  const maw = [[362, 672], [384, 660], [399, 643], [409, 625], [421, 612], [434, 609], [446, 620, 0, .1], [456, 644, 0, .4], [458, 670, 0, .7], [452, 696, 0, 1], [445, 716, 0, 1], [437, 738, 0, 1], [427, 756, 0, 1], [412, 772, 0, 1], [392, 779, 0, 1], [370, 777, 0, 1], [352, 767, 0, 1], [345, 754, 0, 1], [350, 736, 0, 1], [350, 712, 0, .8], [354, 690, 0, .4]];
  s += K.form(jawO, mix(C.hide, C.skinP, sm(.4, .9, b)), K.fill([[470, 660, 0, .6], [462, 700, 0, 1], [444, 750, 0, 1], [420, 785, 0, 1], [380, 792, 0, 1], [350, 780, 0, 1], [360, 770, 0, 1], [404, 774, 0, 1], [432, 744, 0, 1], [450, 700, 0, 1]], C.hideS, .6) + J.many([[[[461, 680], [452, 712], [438, 744], [424, 766]], 1, .6, 1.4], [[[468, 672], [460, 706], [448, 732]], 1, .5, 1], [[[356, 778], [376, 784], [396, 784]], .8, .5, .8]], M.ink, .8)) + K.ink(jawO.slice(1, 13), 3.6, { closed: false, seed: 31 }) + J.many([0, 1, 2, 3, 4, 5].map((i) => [[[452 - i * 6, 724 + i * 11], [456 - i * 6, 732 + i * 11], [454 - i * 7, 741 + i * 11 + 7 * hash(i)]], 2.6, .3]), C.wfurS);
  const gumC = mix(C.gum, C.gumL, .35);
  let m = K.fill([[404, 640], [424, 620], [440, 626, 0, .1], [446, 660, 0, .5], [436, 700, 0, .8], [410, 690, 0, .5], [398, 664, 0, .1]], mix(C.mouth, E.black, .72)) + J.many([[[[448, 690], [440, 722], [424, 752], [404, 770]], 7, 5, 4], [[[352, 716], [352, 740], [356, 762], [376, 772]], 5, 4, 3]], gumC) + J.many([[[[446, 694], [438, 722], [422, 750], [404, 765]], .8, .8, 1.2], [[[355, 722], [355, 742], [362, 760], [378, 767]], .6, .6, 1]], C.gumL, .9);
  if (b > .25 && !tongueOut) m += K.fill([[404, 632], [418, 622], [434, 624], [442, 640], [436, 660], [420, 666], [406, 656]], mix(C.skinP, E.black, .5)) + herMouth(K, [423, 645], 11.5, cols(clamp(C.dark + .12)), { open: talk * .9, wide: .1, a: -8 });
  // the dog's own tongue, slack, to the side
  const tg = [[402, 672, 0, .4], [386, 684, 0, .7], [374, 704, 0, 1], [364, 728, 0, 1], [367, 742, 0, 1], [382, 747, 0, 1], [398, 739, 0, 1], [410, 716, 0, 1], [424, 688, 0, .8], [430, 672, 0, .6], [418, 664, 0, .4]];
  if (!tongueOut) m += K.form(tg, C.tongue, K.fill([[432, 668, 0, .5], [414, 706, 0, .9], [402, 744, 0, 1], [386, 750, 0, 1], [398, 712, 0, 1], [408, 684, 0, .7]], C.tongueS, .8) + K.stroke([[408, 672, 0, .5], [394, 700, 0, 1], [380, 738, 0, 1]], C.tongueS, 1, 1.4, 1) + J.many([[[[386, 694], [376, 714], [370, 730]], 1, 1, 2], [[[380, 740], [389, 740]], 1, .6, 1.4]], E.wetL, .9)) + K.ink(tg, 2, { seed: 6 });
  s += K.form(maw, mix(C.gum, E.black, .7), m) + K.ink(maw, 2.6, { seed: 13 });
  const jt = (a, b2, c, d) => tooth(J, a, b2, c, C, d);
  s += [[[441, 694], [447, 678], [428, 676], .1], [[436, 712], [443, 697], [421, 695], .1], [[428, 730], [436, 714], [413, 713], .1], [[420, 745], [428, 731], [407, 731], .08], [[353, 726], [351, 713], [361, 712], -.1], [[354, 744], [351, 730], [364, 727], -.1]].map((a) => jt(...a)).join("");
  s += [[356, 763], [364, 768], [373, 771], [382, 771], [391, 768]].map(([a, c], i) => J.form([[a, c + 5, 1], [a - .6, c - 1], [a + 3.5, c - 4.5], [a + 7.6, c - 1], [a + 8, c + 5, 1]], C.tooth, J.fill([[a + 5, c - 5], [a + 9, c], [a + 9, c + 6], [a + 5, c + 6]], C.toothS, .7)) + J.ink([[a, c + 5], [a - .6, c - 1], [a + 3.5, c - 4.5], [a + 7.6, c - 1], [a + 8, c + 5]], 1.1, { closed: false, seed: i })).join("");
  s += jt([349, 760], [366, 754], [341, 724], -.1) + jt([384, 762], [403, 760], [389, 718], .1);
  s += J.stroke([[348, 764], [366, 776], [390, 778], [410, 770]], gumC, 3, 3, 3) + J.stroke([[352, 765], [368, 773], [388, 775]], E.wetL, .5, .5, 1, .7);
  // a tongue that has come out lies over the lower teeth
  if (tongueOut) s += tongueOut(W([414, 668, 0, .4]), W([384, 744, 0, .9]), C);
  // ---- upper lip: gum, teeth, muzzle, nose
  s += K.fill([[282, 670], [300, 668], [345, 666], [380, 655], [398, 640], [408, 626], [424, 612], [432, 612], [420, 628], [408, 646], [392, 664], [370, 679], [346, 684], [310, 685], [288, 682]], gumC) + K.many([[[[290, 679], [318, 681], [346, 679]], .8, .8, 1.3], [[[372, 675], [392, 660], [408, 642]], .8, .5, 1]], C.gumL);
  const ut = (a, b2, c, d) => tooth(K, a, b2, c, C, d);
  s += [[[416, 624], [426, 614], [424, 632], .05], [[402, 642], [413, 628], [413, 652], .06], [[388, 658], [399, 645], [398, 668], .06], [[374, 667], [385, 659], [383, 677], .05]].map((a) => ut(...a)).join("");
  s += [300, 308.5, 317, 325.5, 334].map((a, i) => { const y0 = 679, h = 13 + 5 * hash(i * 3), P = [[a, y0, 1], [a - .3, y0 + h * .6], [a + 4, y0 + h], [a + 8.2, y0 + h * .6], [a + 8.4, y0, 1]]; return K.form(P, C.tooth, K.fill([[a + 5.4, y0], [a + 6, y0 + h], [a + 10, y0 + h], [a + 10, y0]], C.toothS, .75)) + K.ink(P, 1.3, { seed: a }); }).join("");
  s += ut([284, 676], [299, 680], [299, 717], -.1) + ut([350, 676], [367, 670], [373, 712], -.1);
  const up = [[318, 556], [305, 570], [290, 584], [277, 598], [267, 612], [261, 628], [260, 645], [265, 660], [274, 669], [286, 677], [302, 674], [330, 677], [353, 673], [373, 665], [391, 652], [401, 641], [409, 628], [417, 617], [427, 608], [424, 596], [400, 582], [372, 572], [345, 560]];
  let u = K.fill([[255, 640], [272, 655], [300, 664], [340, 664], [372, 652], [398, 630], [420, 606], [430, 610], [400, 650], [360, 680], [290, 684], [258, 665]], C.hideS, .7) + K.fill([[345, 612], [370, 604], [395, 606], [404, 616], [388, 634], [362, 646], [344, 640]], C.hideL, .55) + K.fill([[300, 560], [320, 552], [330, 566], [312, 584], [300, 600], [272, 610], [264, 625], [272, 598]], C.wfurS, .6);
  u += K.many(wr.slice(0, 4).map((p) => [p.map((v) => [v[0] + 1, v[1] + 4]), 2, 1, 4]), C.hideL, .75) + K.many(wr.slice(0, 4).map((p) => [p.map((v) => [v[0], v[1] - 2]), 1, 1, 6]), mix(C.hideS, C.rawS, .4), .55) + K.many(wr.slice(0, 4).map((p) => [p, .6, .5, 2.4]), M.ink);
  u += K.fur([[300, 575], [340, 562], [350, 590], [330, 600], [300, 602], [280, 604]], 44, 41, () => 250, 10, .8, inkD, .8) + K.fur([[264, 640], [285, 655], [345, 655], [390, 630], [390, 650], [340, 672], [280, 672]], 40, 42, (p) => p[0] < 300 ? 110 : 60, 8, .7, inkD, .6);
  u += `<path d="${[[352, 628], [361, 634], [372, 631], [356, 641], [367, 644], [379, 640], [349, 649], [374, 620], [384, 626], [363, 622], [268, 640], [272, 650], [280, 657]].map((p) => { const v = W(p); return `M${f1(v[0])} ${f1(v[1])}h.1`; }).join("")}" stroke="${M.ink}" stroke-width="${f1(2.6 * S)}" stroke-linecap="round"/>`;
  s += K.form(up, mix(C.wfur, C.hide, .62), u) + K.ink(up.slice(0, 19), 3.4, { closed: false, seed: 17 }) + K.stroke([[304, 657], [304, 664], [303, 673]], M.ink, 1.6, 2.4, 1) + K.stroke([[284, 678], [310, 677], [338, 680], [360, 674], [384, 661], [402, 643]], E.wetL, .6, .5, 1.1, .7) + nose(K, C);
  s += K.many([[[[356, 641], [372, 660], [386, 684]], 1.1, .3], [[[374, 634], [396, 650], [410, 676]], 1.1, .3], [[[368, 646], [380, 664], [383, 690]], 1, .3], [[[272, 640], [250, 634], [228, 646]], 1, .3], [[[270, 648], [248, 650], [234, 672]], 1, .3], [[[276, 656], [262, 668], [258, 690]], 1, .3], [[[268, 634], [246, 622], [230, 624]], .9, .3]], mix(C.hideL, E.wetL, .6), .9);
  // skin that hangs in strings over the corner of the mouth
  s += K.many([[[[446, 606], [454, 630], [452, 660], [447, 684]], 4, 2.4, 1], [[[456, 612], [466, 640], [462, 676], [455, 700]], 5, 4, 2]], C.hide) + K.many([[[[443, 607], [451, 630], [449, 660], [445, 685]], .7, .6, 1.1], [[[460, 612], [470, 640], [467, 674], [459, 702]], .8, .7, 1.4]], M.ink) + K.many([[[[448, 612], [455, 632], [453, 656]], .5, .4, 1.1]], C.hideL);
  // spit
  s += J.spit([357, 782], 24 + 8 * Math.sin(t * 1.7), 2.2, 1) + J.spit([394, 786], 12 + 5 * Math.sin(t * 2.3 + 1), 1.8) + J.spit([407, 782], 40 + 10 * Math.sin(t * 1.3 + 2), 2.4, -1) + (tongueOut ? "" : K.many([[[[359, 688], [357, 708], [355, 734, 0, .9]], 1, 1, -.4], [[[392, 664], [396, 692], [392, 724, 0, 1]], 1, 1, -.4]], E.wetL, .85));
  // ---- her hair out of the dog's skull
  if (hu > .02) {
    const hc = C.hair, hf = (p) => p.map((v) => { const g = L2([452, 405], v, .35 + .65 * hu); return [g[0], g[1], v[2]]; });
    const H = hf([[372, 428], [384, 412], [408, 401], [436, 399], [462, 408], [480, 430], [494, 462], [506, 500], [514, 535], [518, 562], [506, 572], [494, 552], [482, 520], [470, 488], [452, 462], [430, 442], [408, 432], [390, 431], [376, 440, 1]]);
    s += K.form(H, hc, K.fill(hf([[430, 398], [470, 405], [500, 460], [520, 540], [510, 575], [494, 530], [478, 480], [456, 440], [436, 420]]), C.hairS, .8) + K.many([[[392, 418], [420, 418], [446, 436], [468, 468]], [[400, 412], [432, 414], [460, 438], [482, 484]], [[386, 426], [408, 424], [432, 436]]].map((p) => [hf(p), 1.4, .8, 4]), C.hairL, .85) + K.many([[[380, 426], [410, 412], [444, 424], [472, 460], [492, 520]], [[392, 414], [428, 406], [458, 422], [482, 464], [502, 530]], [[384, 432], [412, 426], [440, 444], [462, 474]], [[460, 412], [482, 446], [498, 494], [512, 548]]].map((p) => [hf(p), .8, .5, 1.6]), M.ink, .85)) + K.ink(H, 2.6, { seed: 51 });
    const st = [[[[404, 428], [413, 446], [412, 468], [404, 492]], 5, 0], [[[420, 432], [428, 456], [440, 478], [456, 508]], 5, 0], [[[428, 438], [440, 466], [462, 482], [474, 512]], 4, .3], [[[474, 474], [466, 506], [472, 536], [484, 562]], 5, .2], [[[484, 500], [492, 540], [488, 580], [494, 622]], 5, .5], [[[386, 432], [378, 446], [380, 462], [374, 474]], 3, .2]].filter((v) => hu > v[2]);
    s += K.many(st.map(([p, w]) => [hf(p), w + 1.8, .9, 1.4]), M.ink) + K.many(st.map(([p, w]) => [hf(p), w, .4, .4]), hc) + K.many(st.map(([p, w]) => [hf(p).slice(0, 3), w * .3, .3, .4]), C.hairL);
    const eu = sm(.55, .8, b); if (eu > .02) { const Kh = pen((p) => W(L2([504, 575], p, eu)), S), er = [[499, 552], [508, 541], [521, 539], [532, 548], [532, 566], [524, 586], [513, 601], [502, 604], [498, 590], [500, 570]]; s += Kh.form(er, C.skinP, Kh.fill([[506, 556], [516, 549], [525, 555], [522, 572], [513, 588], [506, 592], [508, 572]], C.skinPS) + Kh.fill([[511, 562], [518, 558], [518, 570], [511, 582], [508, 574]], mix(C.skinPS, E.black, .55)) + Kh.many([[[[505, 552], [517, 544], [527, 551], [526, 568]], .6, .6, 1]], C.skinL)) + Kh.ink(er, 2.4, { seed: 8 }); }
  }
  // ---- near ear, the patch's brown still in it
  const e2 = [[470, 411], [486, 405], [506, 410], [526, 421], [549, 432], [564, 445], [575, 463], [577, 482], [572, 506], [564, 530], [562, 556, 1], [546, 551], [530, 534], [515, 511], [508, 486], [502, 458], [490, 440], [476, 428]], Kn = pen((p) => { const q = L2([484, 420], p, 1 - .45 * sm(.66, 1, b)); return W(rot([q[0], q[1], p[2]], [484, 420], -Math.sin(t * 2.1) * .015 * (1 - dark))); }, S);
  s += Kn.fill([[474, 424], [494, 430], [508, 452], [512, 488], [500, 470], [484, 448]], E.black, .85);
  const eo = [...tufts([[470, 411], [486, 404], [506, 409], [526, 420], [549, 431], [566, 446], [576, 466]], { step: 11, len: 16, lay: 24, seed: 14, wet: .6 }), ...e2.slice(7)];
  s += Kn.form(eo, C.ear, Kn.rim(eo.slice(0, -10), -2, 5, C.rim) + Kn.fill([[515, 420], [560, 440], [580, 480], [565, 560], [544, 552], [556, 510], [556, 470], [536, 442]], C.earS, .75) + Kn.fill([[480, 414], [505, 416], [524, 432], [534, 460], [528, 488], [516, 462], [502, 436], [482, 424]], mix(C.wfurL, C.ear, .4), .55) + Kn.fur(e2, lite ? 26 : 74, 15, (p) => 45 + (p[0] - 480) * .5, 13, .8, inkD, .7) + Kn.fur(e2, lite ? 12 : 34, 16, (p) => 45 + (p[0] - 480) * .5, 14, .9, C.wfurL, .6) + Kn.many([[[[509, 484], [517, 510], [532, 532], [548, 548]], 1.2, .8, 1.6]], C.hideL, .8)) + Kn.ink(eo, 3.6, { seed: 12 });
  s += K.slime([349, 470], 20, 3.4, 98) + K.slime([452, 646], 16, 2.4, 86);
  return { back, front: s, W, C, at: { mouth: W([420, 645]), eyeDog: W(ed), eyeGirl: W(eg), neck: W([500, 620]), jaw: W([384, 780, 0, 1]), tongueRoot: W([414, 668, 0, .4]) } };
}
