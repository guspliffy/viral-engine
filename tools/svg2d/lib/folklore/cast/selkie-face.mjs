// The Selkie's skin: THE FACE (empty, worn, open jaw = the hood) and bigHand's little brother flipper(). W1, 22 Dec 2026. Usage: the header of selkie-skin.mjs.
// How it is made: a drawn front outline F(y), a drawn profile Zf / Zb(y) and a drawn snout M / Zm(y) give every horizontal slice of the head; the slices are turned (yaw, pitch, jaw round its hinge)
// and the outline is taken from them, so front, three-quarter, profile, hood and everything between are ONE head and nothing pops. All marks (holes, brow, scars, blotches) are typed in front-view
// coordinates (x right, y down, 1 = crown to chin, 0,0 = head centre) and lie ON that surface. Inks and cel tones are cut on top.
import * as SK from "../../legend-sk-look.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = SK;
const RAD = Math.PI / 180, TAU = Math.PI * 2;
export const r1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const P2 = (p) => `${r1(p[0])},${r1(p[1])}`;
export const poly = (p) => "M" + p.map(P2).join("L") + "Z";
// Catmull-Rom path, relative weight ten
// (relative and tight: a frame of the whole figure stays small)
const tight = (v) => { let s = ""; for (const x of v) { let q = (Math.round(x * 10) / 10).toFixed(1).replace(/\.0$/, "").replace(/^(-?)0\./, "$1."); if (q === "-0" || q === "-" || q === "") q = "0"; s += s && q[0] !== "-" ? " " + q : q; } return s; };
export function sm(p, closed = true, ten = 1) {
  const N = p.length, at = (i) => closed ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))]; let X = r1(p[0][0]), Y = r1(p[0][1]), d = `M${X},${Y}c`;
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2), q = ten / 6, s = tight([b[0] + (c[0] - a[0]) * q - X, b[1] + (c[1] - a[1]) * q - Y, c[0] - (e[0] - b[0]) * q - X, c[1] - (e[1] - b[1]) * q - Y, c[0] - X, c[1] - Y]); d += (i && s[0] !== "-" ? " " : "") + s; X = r1(X + r1(c[0] - X)); Y = r1(Y + r1(c[1] - Y)); }
  return d + (closed ? "Z" : "");
}
// a small round mark: quadratic through the middles, half the weight
export function bl(p) { const N = p.length, m = p.map((a, i) => [(a[0] + p[(i + 1) % N][0]) / 2, (a[1] + p[(i + 1) % N][1]) / 2]); let X = r1(m[N - 1][0]), Y = r1(m[N - 1][1]), d = `M${X},${Y}q`; for (let i = 0; i < N; i++) { const s = tight([p[i][0] - X, p[i][1] - Y, m[i][0] - X, m[i][1] - Y]); d += (i && s[0] !== "-" ? " " : "") + s; X = r1(X + r1(m[i][0] - X)); Y = r1(Y + r1(m[i][1] - Y)); } return d + "Z"; }
// a brush line: thin - thick - thin outline round points
export function brush(p, w, a = 0.15, b = 0.15, peak = 0.45) {
  const L = [], R = [], N = p.length; for (let i = 0; i < N; i++) { const q = p[Math.max(0, i - 1)], s = p[Math.min(N - 1, i + 1)], dx = s[0] - q[0], dy = s[1] - q[1], l = Math.hypot(dx, dy) || 1, u = i / (N - 1), h = w / 2 * (u < peak ? lerp(a, 1, Math.sin(u / peak * Math.PI / 2)) : lerp(b, 1, Math.cos((u - peak) / (1 - peak) * Math.PI / 2))); L.push([p[i][0] - dy / l * h, p[i][1] + dx / l * h]); R.push([p[i][0] + dy / l * h, p[i][1] - dx / l * h]); }
  return sm(L.concat(R.reverse()), true, 0.8);
}
export const path = (d, fill, a = 1, x = "") => `<path d="${d}" fill="${fill}"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}${x}/>`;
export const line = (d, col, w, a = 1, x = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}${x}/>`;
// a hanging water run with a bulb and one light point; g = the way down (unit vector)
export function drip(x, y, len, w, g = [0, 1], a = 0.85) {
  if (len < 3) return ""; const s = [g[1], -g[0]], q = (u, v) => [x + g[0] * len * u + s[0] * w * v, y + g[1] * len * u + s[1] * w * v], c = mix(M.wet, M.hideL, 0.25);
  return path(sm([q(0, .5), q(.25, .22), q(.6, .16), q(.84, .5), q(.96, .42), q(1.02, 0), q(.96, -.42), q(.84, -.5), q(.6, -.16), q(.25, -.22), q(0, -.5)]), c, a) + line(`M${P2(q(.84, -.18))}L${P2(q(.93, -.2))}`, "#ffffff", Math.max(1.2, w * .3));
}
export const blob = (c, rx, ry, seed, N = 7, rough = .22) => Array.from({ length: N }, (_, i) => { const a = i / N * TAU, r = 1 + (hash(seed + i * 3.1) - .5) * 2 * rough; return [c[0] + Math.cos(a) * rx * r, c[1] + Math.sin(a) * ry * r]; });

const tab = (t) => (y) => { const N = t.length; if (y <= t[0][0]) return t[0][1]; if (y >= t[N - 1][0]) return t[N - 1][1]; let i = 0; while (t[i + 1][0] < y) i++; const [a, va] = t[i], [b, vb] = t[i + 1], h = b - a, u = (y - a) / h, m0 = i ? (vb - t[i - 1][1]) / (b - t[i - 1][0]) : (vb - va) / h, m1 = i < N - 2 ? (t[i + 2][1] - va) / (t[i + 2][0] - a) : (vb - va) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * va + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * vb + (u3 - u2) * h * m1; };
// ---- the drawn outlines (units of k)
const F0 = tab([[-.5, .02], [-.485, .10], [-.45, .165], [-.38, .226], [-.28, .268], [-.2, .288], [-.12, .284], [-.03, .306], [.04, .322], [.11, .312], [.18, .28], [.25, .238], [.32, .19]]);     // half width from the front: pinched temples, wide cheekbones, narrow long jaw
const ZF = tab([[-.5, .02], [-.47, .11], [-.4, .195], [-.31, .275], [-.23, .345], [-.17, .345], [-.1, .285], [-.02, .288], [.08, .30], [.18, .28], [.32, .22]]);                                      // forehead, brow ridge, sunk eye
const ZB = tab([[-.5, .02], [-.47, .19], [-.4, .29], [-.28, .36], [-.1, .395], [.1, .37], [.32, .27]]);
const MW = tab([[-.17, .034], [-.1, .05], [-.03, .068], [.04, .098], [.1, .142], [.17, .186], [.23, .19], [.3, .15]]);
const ZM = tab([[-.17, .352], [-.1, .405], [-.03, .50], [.03, .60], [.065, .668], [.11, .695], [.17, .688], [.24, .65], [.3, .56]]);                                                               // long human nose bone into a blunt snout
const LIP = [[0, 0.238, 0.666], [0.045, 0.268, 0.657], [0.095, 0.288, 0.611], [0.135, 0.284, 0.522], [0.165, 0.27, 0.411], [0.195, 0.256, 0.289], [0.226, 0.245, 0.166], [0.252, 0.236, 0.039]];                                  // upper lip, middle -> corner
const RIM = [[0, 0.262, 0.627], [0.045, 0.275, 0.616], [0.09, 0.287, 0.572], [0.128, 0.284, 0.488], [0.158, 0.272, 0.388], [0.188, 0.26, 0.278], [0.22, 0.249, 0.155], [0.25, 0.24, 0.033]];                               // lower lip
const CHIN = [[0, 0.478, 0.477], [0.06, 0.488, 0.455], [0.108, 0.474, 0.366], [0.14, 0.445, 0.244], [0.17, 0.405, 0.111], [0.2, 0.35, -0.03], [0.225, 0.29, -0.13]], CHINF = [[0, 0.37, 0.605], [0.07, 0.38, 0.583], [0.12, 0.36, 0.477]];
const YM = tab([[-.5, -.5], [-.3, -.345], [-.088, -.158], [.03, -.012], [.12, .108], [.2, .2], [.6, .6]]);   // typed y -> face y: the eyes sit high, the middle of the face is long
const HINGE = [.13, -.03], Z0 = .25, PH = 26, spow = (v, p) => Math.sign(v) * Math.abs(v) ** p;
const lipYz = (z) => { if (z >= .666) return .238; for (let i = 1; i < LIP.length; i++) if (z >= LIP[i][2]) { const a = LIP[i - 1], b = LIP[i]; return lerp(b[1], a[1], (z - b[2]) / (a[2] - b[2])); } return lerp(.232, .31, clamp((.08 - z) / .22)); };
const ROWS = [-.5, -.485, -.462, -.43, -.39, -.345, -.3, -.255, -.215, -.18, -.145, -.11, -.075, -.04, -.005, .03, .065, .1, .135, .17, .205, .24, .27, .3], MROWS = ROWS.filter((y) => y >= -.15);
// outline of a cloud of lines, as radii round a centre
function polar(segs, c, N) {
  const R = new Float64Array(N), W = new Array(N).fill(null), st = TAU / N;
  for (const [a, b] of segs) {
    const ax = a[0] - c[0], ay = a[1] - c[1], bx = b[0] - c[0], by = b[1] - c[1]; let ta = Math.atan2(ay, ax), d = Math.atan2(by, bx) - ta; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; if (Math.abs(d) > 2.6) continue;
    const lo = Math.min(ta, ta + d), hi = Math.max(ta, ta + d);
    for (let i = Math.ceil(lo / st - 1e-9); i <= Math.floor(hi / st + 1e-9); i++) { const t = i * st, ux = Math.cos(t), uy = Math.sin(t), ex = bx - ax, ey = by - ay, den = ux * ey - uy * ex; let r = Math.abs(den) < 1e-9 ? Math.max(Math.hypot(ax, ay), Math.hypot(bx, by)) : (ax * ey - ay * ex) / den; const mx = Math.max(Math.hypot(ax, ay), Math.hypot(bx, by)); r = Math.min(r, mx); const j = ((i % N) + N) % N; if (r > R[j]) { R[j] = r; W[j] = a; } }
  }
  for (let i = 0; i < N; i++) if (!R[i]) { let p = 1, q = 1; while (!R[(i - p + N) % N] && p < N) p++; while (!R[(i + q) % N] && q < N) q++; R[i] = (R[(i - p + N) % N] * q + R[(i + q) % N] * p) / (p + q); }
  const S = R.map((r, i) => (R[(i + N - 1) % N] + 2.6 * r + R[(i + 1) % N]) / 4.6);
  return { pts: Array.from(S, (r, i) => [c[0] + Math.cos(i * st) * r, c[1] + Math.sin(i * st) * r]), win: W, R: S };
}
function hull(p) { const q = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = (l) => { const s = []; for (const v of l) { while (s.length > 1 && cr(s[s.length - 2], s[s.length - 1], v) <= 0) s.pop(); s.push(v); } s.pop(); return s; }; return h(q).concat(h(q.reverse())); }
function hullPolar(p, N) { const h = hull(p), c = [0, 1].map((i) => (Math.min(...h.map((v) => v[i])) + Math.max(...h.map((v) => v[i]))) / 2); return { ...polar(h.map((v, i) => [v, h[(i + 1) % h.length]]), c, N), c }; }

// one needle: base, tip, width, bend sideways
export function needle(b, t, w, bend, k, ink = 1) {
  const dx = t[0] - b[0], dy = t[1] - b[1], l = Math.hypot(dx, dy) || 1, s = [-dy / l, dx / l], q = (u, v) => [b[0] + dx * u + s[0] * (w * v + bend * l * u * u), b[1] + dy * u + s[1] * (w * v + bend * l * u * u)];
  const d = `M${P2(q(-.12, .55))}Q${P2(q(.5, .42))} ${P2(q(1, 0))}Q${P2(q(.5, -.42))} ${P2(q(-.12, -.55))}Z`;
  return line(d, INK, Math.max(1.6, .009 * k * ink)) + path(d, M.tooth) + path(`M${P2(q(-.12, .55))}Q${P2(q(.5, .42))} ${P2(q(1, 0))}Q${P2(q(.45, .1))} ${P2(q(-.12, .05))}Z`, M.toothS, .8) + (k > 300 ? line(`M${P2(q(.18, -.2))}L${P2(q(.5, -.14))}`, "#ffffff", Math.max(1, .004 * k), .9) : "");
}
// limpet: a ribbed cone seen from above (px)
export function limpet(x, y, r, a = 0, seed = 1) {
  const q = (an, rr) => [x + Math.cos(an + a) * rr * r, y + Math.sin(an + a) * rr * r * .84], o = Array.from({ length: 9 }, (_, i) => q(i / 9 * TAU, 1 + (hash(seed + i) - .5) * .2)); let s = path(sm(o.map((p) => [p[0] + r * .1, p[1] + r * .22])), M.hideD, .7) + line(sm(o), INK, Math.max(2, r * .22)) + path(sm(o), M.limpet);
  s += path(sm(o.map((p, i) => i > 0 && i < 5 ? p : [lerp(p[0], x, .65), lerp(p[1], y, .65)])), M.limpetD, .6); let d = ""; for (let i = 0; i < 9; i++) d += `M${P2(q(i / 9 * TAU + .3, .25))}L${P2(q(i / 9 * TAU + .3, .88))}`; return s + line(d, M.limpetD, Math.max(1.2, r * .09)) + path(bl(blob([x - r * .12, y - r * .12], r * .2, r * .17, seed)), mix(M.limpet, "#ffffff", .55));
}
// a hook scar along points (px)
export function scar(p, w) { return line(sm(p, false), M.hideD, w * 2.4, .75) + path(brush(p, w * 1.7), M.scar) + path(brush(p.map(([x, y]) => [x - w * .25, y - w * .35]), w * .6), mix(M.scar, "#ffffff", .55), .9); }

export const FACE = { jawAt: (j) => 78 * Math.pow(clamp(j), 1.2) };
export function skinFace(o) {
  const k = o.k ?? 380, yaw = clamp(o.yaw ?? 0, -100, 100), roll = o.roll ?? 0, worn = o.state === "worn" ? 1 : 0, sag = clamp(o.sag ?? (worn ? 0 : 1)), jaw = clamp(o.jaw ?? (worn ? 0 : .55)), eyes = clamp(o.eyes ?? (worn ? 1 : 0)), blink = clamp(o.blink ?? 0), look = o.look ?? [0, 0], sniff = clamp(o.sniff ?? 0), t = o.t ?? 0, seed = o.seed ?? 3, det = clamp((k - 480) / 260);
  const hood = ss(.5, 1, jaw), alpha = FACE.jawAt(jaw) * RAD, beta = 22 * hood * RAD, lift = -.14 * hood, wide = 1 + .34 * hood, pit = (o.pitch ?? 0) * RAD, cy = Math.cos(yaw * RAD), sy = Math.sin(yaw * RAD), as = Math.abs(sy), dir = sy >= 0 ? 1 : -1, cp = Math.cos(pit), sp = Math.sin(pit), rr = roll * RAD, G = [Math.sin(rr), Math.cos(rr)];   // G = down on the screen, in the head's own frame
  const lx = o.light ?? [-.55, -.84], Lg = [lx[0] * Math.cos(rr) + lx[1] * Math.sin(rr), -lx[0] * Math.sin(rr) + lx[1] * Math.cos(rr)];
  const lw = Math.max(3.5, .0195 * k), fin = Math.max(1.6, .0085 * k), slack = 1 - .055 * sag;
  // ---- 3D -> the head's own flat frame, px
  const view = (x, y, z) => { y += lift; const y2 = y * cp + z * sp, z2 = z * cp - y * sp; return [(x * cy + z2 * sy) * k, y2 * k, z2 * cy - x * sy]; };
  const rot = (y, z, a) => { const dy = y - HINGE[0], dz = z - HINGE[1], c = Math.cos(a), s = Math.sin(a); return [HINGE[0] + dy * c + dz * s, HINGE[1] + dz * c - dy * s]; };
  const U = (x, y, z) => { y = YM(y); const [a, b] = beta ? rot(y, z, -beta) : [y, z]; return view(x, a, b); };
  const crook = sag * .042, Ja = (x, y, z, al = alpha) => { y -= Math.max(0, y - .27) * (.3 + .25 * ss(.1, .5, z)) * ss(0, .45, jaw); const [a, b] = rot(y, z, al), low = clamp((y - .2) / .25 + z * .6); x += Math.sign(x) * .07 * hood * Math.sin(Math.PI * clamp(Math.abs(x) / .27)); return view(x * wide * slack + crook * low, a + .045 * hood + .018 * sag * low, b); };
  const F = (y) => F0(y) * slack * (1 + .13 * hood * ss(-.2, .2, y)) - sag * .012 * Math.exp(-(((y + .13) / .05) ** 2));
  const ringF = (y) => { const f = F(y), a = ZF(y), b = ZB(y); return Array.from({ length: PH }, (_, i) => { const p = i / PH * TAU, c = Math.cos(p), z = c * (c > 0 ? a : b); return [f * Math.sin(p), Math.min(y, lipYz(z)), z]; }); };
  const mw = (y) => MW(y) * (1 + .1 * sniff * ss(.05, .15, y)), ringM = (y) => { const m = mw(y), a = ZM(y) - Z0; return Array.from({ length: 17 }, (_, i) => { const p = (i / 16 - .5) * Math.PI, z = Z0 + a * spow(Math.cos(p), .72); return [m * spow(Math.sin(p), .8), Math.min(y, lipYz(z)), z]; }); };
  const net = (rings, loop) => { const S = [], q = rings.map((r) => r.map((v) => { const p = U(...v); p.v = v; return p; })); q.forEach((r, i) => r.forEach((p, j) => { if (loop || j < r.length - 1) S.push([p, r[(j + 1) % r.length]]); if (i) S.push([q[i - 1][j], p]); })); return [S, q]; };
  const [segF, meshF] = net(ROWS.map(ringF), true), [segM] = net(MROWS.map(ringM), false);
  const cc = U(0, -.05, .06), skull = polar(segF.concat(segM), cc, 88), mc = U(0, .1, .42), snout = polar(segM, mc, 40);
  // ---- a mark typed in front-view coordinates -> on the turned surface; past the horizon it stays on the edge
  const on = (x, y, part) => {
    const f = F(y), m = mw(y), inM = part === "m" || (part !== "f" && Math.abs(x) < m * .97 && y > -.17);
    if (inM && Math.abs(x) <= m) { const a = ZM(y) - Z0, q = Math.abs(x) / m, z = Z0 + a * Math.sqrt(Math.max(0, 1 - q ** 2.5)) ** (.72 / .5 * .7), nx = Math.sign(x) * q ** 1.5 / m, nz = Math.max(.02, (z - Z0) / a) ** 1.5 / a; if (nz * cy - nx * sy > -.05) return U(x, y, z); let b = null; for (const v of ringM(y)) { const p = U(...v); if (!b || p[0] * dir > b[0] * dir) b = p; } return b; }
    const q = clamp(x / (f || .01), -1, 1), z = ZF(y) * Math.sqrt(1 - q * q); if (z / ZF(y) ** 2 * cy - x / f ** 2 * sy > -.02) return U(x, y, z); let b = null; for (const v of ringF(y)) { const p = U(...v); if (!b || p[0] * dir > b[0] * dir) b = p; } return b;
  };
  const onA = (y, ph) => { const f = F(y), c = Math.cos(ph), z = c * (c > 0 ? ZF(y) : ZB(y)), s = Math.sin(ph); const p = U(f * s, y, z); p.face = c * cy - s * sy; return p; };     // by angle round the head: 0 = front, +-90 deg = ears
  const L = (pts, part) => pts.map(([x, y]) => on(x, y, part)), g2 = (p, a) => [p[0] + G[0] * a * k, p[1] + G[1] * a * k];
  const scr = ([x, y]) => [o.x + x * Math.cos(rr) - y * Math.sin(rr), o.y + x * Math.sin(rr) + y * Math.cos(rr)], wrap = (s) => s ? `<g transform="translate(${r1(o.x)} ${r1(o.y)}) rotate(${r1(roll)})">${s}</g>` : "";
  // ---- mouth: the two lips as curves on the head, screen-left corner ... middle ... screen-right corner
  const both = (T, f) => [...T].reverse().map(([x, y, z]) => f(-x, y, z)).concat(T.slice(1).map(([x, y, z]) => f(x, y, z))), curl = (z) => .03 * hood * ss(.3, .6, z);
  const upL = both(LIP, (x, y, z) => { const p = U(x * lerp(1, wide, ss(.45, .1, z)), y - curl(z), z - .04 * hood * ss(.3, .08, z)); const lag = sag * .016 * ss(.55, .3, z) * ss(.06, .25, z); return [p[0] + G[0] * lag * k, p[1] + G[1] * lag * k, p[2]]; });
  { const n0 = skull.pts.length, w = ss(0, .3, jaw); if (w > 0) for (let i = 0; i < n0; i++) { const a = i / n0 * TAU, ux = Math.cos(a), uy = Math.sin(a); let best = 0; for (let j = 0; j < upL.length - 1; j++) { const p = upL[j], q = upL[j + 1], ax = p[0] - cc[0], ay = p[1] - cc[1], ex = q[0] - p[0], ey = q[1] - p[1], den = ux * ey - uy * ex; if (Math.abs(den) < 1e-6) continue; const rr2 = (ax * ey - ay * ex) / den, v = (ax * uy - ay * ux) / den; if (rr2 > 0 && v >= 0 && v <= 1 && rr2 > best) best = rr2; } if (best && best < skull.R[i]) { const q = lerp(skull.R[i], best, w); skull.R[i] = q; skull.pts[i] = [cc[0] + ux * q, cc[1] + uy * q]; skull.win[i] = null; } } }
  const loL = both(RIM, (x, y, z) => Ja(x, y, z)), N = upL.length, mid = (N - 1) / 2;
  const walls = [0, 1].map((s) => { const id = Array.from({ length: 6 }, (_, i) => s ? N - 1 - i : i), a = id.map((i) => upL[i]), b = id.map((i) => loL[i]), c = a[0], e = [lerp((a[5][0] + b[5][0]) / 2, c[0], .5), lerp((a[5][1] + b[5][1]) / 2, c[1], .5)], arc = [1, 2, 3].map((i) => { const u = i / 4; return [lerp(lerp(a[5][0], e[0], u), lerp(e[0], b[5][0], u), u), lerp(lerp(a[5][1], e[1], u), lerp(e[1], b[5][1], u), u)]; }); return { a, b, d: poly([...a, ...arc, ...b.reverse()]), far: (a[0][2] + b[0][2]) / 2 }; });
  const hole = sm(upL, false) + "L" + sm(loL.slice().reverse(), false).slice(1) + "Z";
  // ---- the lower half: jaw, stretched cheeks
  const jp = both(RIM, Ja).concat(both(CHIN, Ja), both(CHINF, Ja)), jawP = hullPolar(jp, 56);
  const chk = []; meshF.forEach((r) => r.forEach((p) => { if (p.v[1] > -.06 && p.v[2] < .1) chk.push(hood ? U(p.v[0] * (1 + .3 * hood * ss(-.05, .22, p.v[1])), p.v[1], p.v[2]) : p); })); for (const T of [RIM, CHIN]) T.slice(T.length - (T === RIM ? 3 : 4)).forEach(([x, y, z]) => { { const e = 1 + .22 * hood; chk.push(Ja(x * e, y, z), Ja(-x * e, y, z)); } }); const cheek = hullPolar(chk, 56);
  const dS = sm(skull.pts), dJ = sm(jawP.pts), dC = sm(cheek.pts), dM = sm(snout.pts);
  // ---- cel tones of a shape: light crescent, middle, two hand-cut shades
  const cx = lerp(M.hide, M.hideL, .16), H0 = mix(M.hide, M.hideD, .14 + .12 * (1 - sag)), H1 = mix(M.hide, M.hideD, .5), big = 3 * k, box = `M${-big},${-big}H${big}V${big}H${-big}Z`, tf = (a) => ` transform="translate(${r1(Lg[0] * a * k)} ${r1(Lg[1] * a * k)})"`;
  const B2 = r1(big), box2 = `<path d="M-${B2},-${B2}H${B2}V${B2}H-${B2}Z"`;
  const tones = (ds, extra, a = 1) => {      // ds = [path, ink runs or null]; the shapes are written once and used again
    const id = uid("f") + "_", use = ds.map((_, i) => `<use href="#${id}${i}"/>`).join(""), out = (s, op, col) => `<mask id="${id}m${op * 100}" maskUnits="userSpaceOnUse" x="-${B2}" y="-${B2}" width="${2 * B2}" height="${2 * B2}">${box2} fill="#fff"/><g${tf(s)}>${use}</g></mask>${box2} fill="${col}" opacity="${op}" mask="url(#${id}m${op * 100})"/>`;
    return `<defs>${ds.map((d, i) => `<path id="${id}${i}" d="${d}"/>`).join("")}<clipPath id="${id}">${use}</clipPath></defs><g clip-path="url(#${id})">${box2} fill="${mix(M.hide, M.hideL, .62)}"/><g fill="${H0}"${tf(-.055 * a)}>${use}</g>${out(.13 * a, .5, H1)}${out(.06 * a, .62, M.hideD)}${extra}</g>`; };
  // ---- skin marks
  const blots = []; { let i = 0; const add = (y, ph, r, c, a) => { const p = onA(y, ph); if (p.face < -.12) return; const q = []; for (let j = 0; j < 6; j++) { const an = j / 6 * TAU, rr2 = r * 1.18 * (1 + (hash(i * 9 + j * 3.3 + seed) - .5) * .7); q.push(onA(clamp(y + Math.sin(an) * rr2 * 1.15, -.495, .3), ph + Math.cos(an) * rr2 / .3)); } blots.push(path(bl(q), c, a)); };
    for (; i < 118; i++) { const y = lerp(-.49, .22, hash(i * 1.7 + seed) ** 1.25), ph = (hash(i * 2.9 + seed + 5) - .5) * TAU, c = Math.cos(ph), x = F(y) * Math.sin(ph); if (c > 0 && Math.abs(x) < .3 && y > -.235 && y < .06) continue; if (c > 0 && Math.abs(x) < .2 && y >= .02) continue; add(y, ph, .008 + .036 * hash(i * 4.1 + 2) ** 2.2, i % 3 ? M.blotch : M.blotchD, .6 + .35 * hash(i)); } }
  const fur = (() => { let d = "", e = ""; const c = Math.round(26 + 50 * det); for (let i = 0; i < c; i++) { const y = lerp(-.47, .2, hash(i * 3.7 + 11)), ph = (hash(i * 5.3 + 7) - .5) * 5, a = onA(y, ph), b = onA(y + .012 + .016 * hash(i), ph * 1.045); if (a.face < .1 || (Math.abs(ph) < 1 && y > -.2 && y < .02)) continue; const s = `M${P2(a)}L${P2(b)}`; if (i % 3) d += s; else e += s; } return line(d, M.hideD, Math.max(1.1, .0036 * k), .5) + line(e, M.hideL, Math.max(1.1, .0036 * k), .75); })();
  // the holes: long human lids, outer corners low; the empty hide hangs out of shape
  const SOC = [[-.098, .008], [-.082, -.036], [-.045, -.064], [.005, -.07], [.052, -.05], [.085, -.012], [.1, .034], [.078, .064], [.03, .074], [-.025, .066], [-.07, .042]];     // from the inner corner over the top, x + = outwards
  const socket = (s, sc = 1, up = 0) => { const c = [.163, -.088]; return SOC.map(([x, y], i) => { const low = clamp((y + .07) / .14), sg = sag * (.01 + (.052 + .034 * (s < 0)) * low + .03 * (hash(i * 2.7 + s + 9) - .35)); const un = 1 + .1 * (1 - sag) + sag * (s < 0 ? .1 : -.04), p = on(s * (c[0] + x * sc * un), c[1] + y * sc * un * (1 + .1 * sag) - up, "f"); return g2(p, sg * Math.min(1, sc)); }); };
  const eyeOut = [], at = {};
  const eyeOf = (s) => {
    const rim = socket(s), c0 = on(s * .163, -.088, "f"), big1 = socket(s, 1.42, -.004), lip = socket(s, 1.17), cen = rim.reduce((a, p) => [a[0] + p[0] / 11, a[1] + p[1] / 11], [0, 0]), w = (Math.max(...rim.map((p) => p[0])) - Math.min(...rim.map((p) => p[0]))) / k, fx = clamp(w / .19, 0, 1.05), near = clamp(fx * 3); if (fx < .05) return "";
    at[s < 0 ? "eyeL" : "eyeR"] = scr(cen); at[s < 0 ? "holeL" : "holeR"] = sm(rim.map(scr));
    const id = uid("e"); let q = path(sm(socket(s, 1.75, -.02)), M.hideD, .34) + path(sm(big1), mix(M.hideD, M.blotchD, .3), .62) + path(sm(lip), mix(M.hideD, M.blotchD, .45)) + line(sm(lip.slice(6, 11), false), mix(M.hideL, M.wet, .35), Math.max(1.6, .008 * k), .85) + `<clipPath id="${id}"><path d="${sm(rim)}"/></clipPath>` + line(sm(rim), INK, lw * .8) + path(sm(rim), M.hole);
    q += `<g clip-path="url(#${id})">` + path(sm(rim.map((p, i) => i < 6 ? [lerp(p[0], cen[0], .22), lerp(p[1], cen[1], .25)] : [lerp(p[0], cen[0], .12), lerp(p[1], cen[1], .14)])), "#000000", .8);
    const beh = o.behind?.[s < 0 ? "L" : "R"]; if (beh) q += `<g transform="rotate(${r1(-roll)}) translate(${r1(-o.x)} ${r1(-o.y)})">${beh}</g>`;
    if (eyes > .01) {
      const op = clamp(eyes * (1 - blink)) * .8, lidC = mix(M.hole, mix(M.mskinS, M.hideD, .55), ss(.05, .8, eyes)), lidL = mix(M.hole, mix(M.mskin, M.hideD, .35), ss(.05, .8, eyes));
      const ce = [cen[0], cen[1] - .004 * k], ey = SOC.map((_, i) => [lerp(rim[i][0], ce[0], .24), lerp(rim[i][1], ce[1], .31)]), yb = Math.max(...ey.map((p) => p[1])), lo = yb - .03 * k, cut = ey.map((p) => p[1] < ce[1] + .012 * k ? [p[0], lerp(lo - Math.abs(p[0] - ce[0]) * .12, p[1], op)] : p);
      q += path(sm(ey), lidC, ss(0, .35, eyes)) + path(sm(ey.map((p, i) => i < 6 ? [lerp(p[0], ce[0], .1), p[1] + .028 * k] : [p[0], lerp(p[1], ce[1], .9)])), lidL, .55 * ss(.2, .9, eyes));
      if (op > .02) {
        const ie = uid("i"), R = .064 * k, ix = ce[0] + (look[0] * .026 * fx + (s * .004)) * k, iy = ce[1] + (look[1] * .018 + .004 + .034 * ss(.6, 0, op)) * k, rx = R * lerp(.62, 1, clamp(fx)), el = (x, y, a, b, c, op2 = 1) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b)}" fill="${c}"${op2 < 1 ? ` opacity="${op2}"` : ""}/>`;
        q += `<clipPath id="${ie}"><path d="${sm(cut)}"/></clipPath>` + line(sm(cut), INK, lw * .6) + `<g clip-path="url(#${ie})">` + path(sm(ey), mix(E.eyeWhite, M.mskinS, .42)) + el(ix, iy, rx * 1.08, R * 1.08, "#120a12") + el(ix, iy, rx, R, mix(E.iris, "#000000", .25)) + path(sm([[ix - rx * .82, iy + R * .2], [ix - rx * .5, iy + R * .72], [ix, iy + R * .88], [ix + rx * .5, iy + R * .72], [ix + rx * .82, iy + R * .2], [ix + rx * .45, iy + R * .42], [ix, iy + R * .52], [ix - rx * .45, iy + R * .42]]), mix(E.irisL, E.iris, .78), .85);
        if (det > .1) { let d = ""; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + .1, r0 = .56, r9 = .8 + .12 * hash(i + 4); d += `M${P2([ix + Math.cos(a) * rx * r0, iy + Math.sin(a) * R * r0])}L${P2([ix + Math.cos(a) * rx * r9, iy + Math.sin(a) * R * r9])}`; } q += line(d, mix(E.irisL, E.iris, .7), .0045 * k, .5 * det); }
        q += el(ix, iy, rx * .66, R * .66, "#050308") + path(sm(cut.map((p, i) => i < 6 ? p : [p[0], Math.min(...cut.map((v) => v[1])) + .03 * k])), "#0a0612", .5) + el(ix - rx * .34, iy - R * .36, rx * .16, R * .18, E.point) + el(ix + rx * .36, iy + R * .4, rx * .09, R * .09, E.point, .75) + `</g>` + line(sm(cut.slice(6, 11), false), M.wet, Math.max(1.4, .006 * k), .75 * op);
      } else q += line(sm([cut[0], cut[2], cut[4], cut[6]], false), INK, lw * .7, ss(.2, .9, eyes));
    }
    q += `</g>` + path(brush([10, 0, 1, 2, 3, 4, 5, 6].map((i) => { const p = lip[i], v = rim[i]; return [lerp(p[0], v[0], .5), lerp(p[1], v[1], .5) - .004 * k]; }), lw * 1.55, .2, .1), INK);
    const lit = (i, j) => sm(rim.slice(i, j).map((p) => [lerp(p[0], cen[0], .06), lerp(p[1], cen[1], .07)]), false); q += line(lit(6, 10), M.wet, Math.max(1.4, .005 * k), .5 * near);
    if (sag > .2) q += path(brush([lip[8], g2([lip[8][0] - s * .01 * k, lip[8][1]], .05), g2(lip[8], .11)], fin * 1.3), INK, .7 * sag) + path(brush([lip[7], g2([lip[7][0] + s * .012 * k * cy, lip[7][1]], .06)], fin * 1.2), INK, .6 * sag);
    return q;
  };
  // brow ridge, cheekbones, hollows: the person pressed in from inside
  const bones = (s) => {
    const m = (p, part = "f") => L(p.map(([x, y]) => [s * x, y]), part), wh = mix(M.hide, M.hideL, .8); let q = "";
    q += path(sm(m([[.29, .055], [.25, .085], [.2, .1], [.165, .15], [.175, .21], [.215, .235], [.25, .2], [.28, .14]])), M.hideD, .62) + path(sm(m([[.275, .075], [.235, .1], [.2, .13], [.2, .18], [.225, .2], [.25, .16]])), M.blotchD, .35);                      // hollow cheek
    q += path(sm(m([[.302, -.012], [.27, .005], [.215, .012], [.16, .012], [.13, .03], [.165, .05], [.215, .056], [.26, .045], [.295, .022]])), wh, .8) + path(sm(m([[.28, .004], [.235, .016], [.185, .02], [.2, .034], [.25, .028]])), mix(M.hideL, M.wet, .45), .85);        // cheekbone
    q += path(sm(m([[.04, -.128], [.075, -.17], [.135, -.212], [.2, -.226], [.255, -.2], [.28, -.15], [.232, -.176], [.165, -.178], [.105, -.152], [.066, -.118]])), wh, .85) + path(sm(m([[.08, -.162], [.135, -.198], [.195, -.21], [.24, -.188], [.185, -.192], [.13, -.178]])), mix(M.hideL, M.wet, .5), .8);  // brow ridge
    q += path(brush(m([[.03, -.118], [.062, -.17], [.125, -.222], [.2, -.244], [.262, -.216], [.29, -.155]]), fin * 2.1), INK, .85);
    q += path(sm(m([[.05, -.16], [.085, -.15], [.075, -.1], [.066, -.05], [.075, -.0], [.045, .02], [.05, -.06]])), M.hideD, .6);                                                                                                                                                 // beside the nose bone
    q += path(brush(m([[.105, .055], [.15, .078], [.185, .115], [.205, .165]]), fin * 1.35), INK, .75) + path(brush(m([[.27, .06], [.285, .1], [.27, .15]]), fin), INK, .5);
    q += path(brush(m([[.05, -.215], [.1, -.262], [.175, -.285], [.235, -.268]]), fin * (1 + .5 * sag)), INK, .55 + .25 * sag) + (sag > .3 ? path(brush(m([[.06, -.285], [.12, -.325], [.2, -.335]]), fin), INK, .55 * sag) : "");
    { const w = (p, a, b = fin) => path(brush(m(p), b), INK, a); q += w([[.262, -.075], [.29, -.09], [.302, -.115]], .6) + w([[.265, -.055], [.295, -.055], [.31, -.065]], .6) + w([[.262, -.035], [.292, -.022], [.308, -.015]], .5) + w([[.09, .025], [.14, .045], [.2, .042], [.24, .025]], .5) + w([[.115, .075], [.16, .105], [.18, .15]], .4) + w([[.24, .075], [.225, .12], [.232, .17]], .5) + w([[.255, .09], [.245, .13], [.25, .16]], .4);
      for (let i = 0; i < 6; i++) { const x = .1 + .026 * i; q += w([[x, .19 + .012 * i], [x + .006, .215 + .004 * i], [x + .004, .24]], .4, fin * .8); } }
    const ear = onA(-.03, s * 100 * RAD); if (ear.face > .05) { const e = (a, b) => onA(-.03 + a, s * 100 * RAD + b); q += path(sm([e(-.03, 0), e(-.012, .07), e(.018, .05), e(.026, -.03), e(0, -.06)]), INK, .9) + path(brush([e(-.04, -.12), e(-.055, .02), e(-.03, .14)], fin * 1.6), mix(M.hideL, M.wet, .3), .9); }
    return q;
  };
  // the big hand-cut shadow side, on the surface, so it turns with the head
  const core = () => { const s = -Math.sign(Lg[0] || -1), a = clamp(Math.abs(Lg[0]) * 1.7), m = (p) => path(sm(p.map(([y, d]) => onA(y, s * d * RAD))), mix(M.hideD, M.blotchD, .12), .5 * a);
    return m([[-.47, 20], [-.4, 42], [-.3, 38], [-.22, 52], [-.14, 60], [-.06, 50], [.02, 62], [.08, 44], [.16, 30], [.26, 34], [.3, 70], [.3, 110], [.1, 150], [-.1, 165], [-.3, 160], [-.45, 120]]) + m([[-.42, 70], [-.3, 64], [-.2, 78], [-.05, 84], [.04, 88], [.12, 64], [.22, 52], [.3, 74], [.3, 120], [.1, 160], [-.2, 170], [-.4, 130]]); };
  const muz = () => {
    let q = ""; const m = (p, part) => L(p, part), id = uid("s"); const wh = mix(M.hide, M.hideL, .72);
    q += `<clipPath id="${id}"><path d="${dM}"/></clipPath><g clip-path="url(#${id})">` + path(dM, mix(M.hide, M.hideL, .2), ss(.12, .4, as)) + path(sm(m([[-.17, .12], [-.1, .1], [0, .15], [.1, .1], [.17, .12], [.18, .2], [.1, .27], [0, .22], [-.1, .27], [-.18, .2]], "m")), wh, .75);
    q += path(sm(m([[-.022, -.165], [-.03, -.08], [-.036, 0], [-.046, .045], [0, .055], [.03, .04], [.02, -.02], [.012, -.1], [.012, -.165]], "m")), wh, .85) + path(sm(m([[-.012, -.14], [-.016, -.05], [-.018, .03], [0, .035], [.004, -.05], [0, -.14]], "m")), mix(M.hideL, M.wet, .5), .85);
    for (const s of [-1, 1]) q += path(sm(m([[s * .19, .16], [s * .15, .235], [s * .1, .262], [s * .045, .245], [s * .02, .215], [s * .05, .32], [s * .19, .32]], "m")), M.hideD, .5) + path(brush(m([[s * .06, .035], [s * .085, .07], [s * .12, .095]], "m"), fin), INK, .55);
    q += `</g>`;
    const edge = snout.pts.map((p, i) => [p, snout.pts[i]]).filter(([p]) => (p[0] - mc[0]) * dir > 0 && p[1] < on(dir * .1, .24, "m")[1] - .005 * k).map(([p]) => p).sort((a, b) => a[1] - b[1]); if (as > .1 && edge.length > 3) q += path(brush(edge, lw * .95, .1, .5, .7), INK, ss(.12, .35, as) * ss(1.0, .93, as * .985));
    for (const [y, a] of [[-.075, .5], [-.045, .6], [-.012, .55], [.015, .4]]) q += path(brush(m([[-.05 - y * .1, y + .012], [-.02, y - .004], [.004, y + .004], [.03, y - .006], [.055 + y * .1, y + .014]], "m"), fin * .9), INK, a);
    // nose: dark wet leather, two wide torn slits
    const fl = 1 + .32 * sniff; q += path(sm(m([[-.075 * fl, .06], [-.045, .036], [0, .03], [.045, .036], [.075 * fl, .06], [.07 * fl, .1], [.036, .128], [.012, .152], [-.012, .152], [-.036, .128], [-.07 * fl, .1]], "m")), M.nose) + path(sm(m([[-.045, .046], [0, .038], [.045, .046], [.02, .062], [-.02, .062]], "m")), mix(M.nose, M.wet, .5), .8);
    for (const s of [-1, 1]) q += path(sm(m([[s * .013, .118], [s * .02, .088], [s * .044, .068 - .006 * sniff], [s * .07 * fl, .07], [s * .078 * fl, .086], [s * .056 * fl, .096], [s * .036, .108 + .008 * sniff]], "m")), "#000000") + path(brush(m([[s * .02, .124], [s * .048, .108], [s * .078 * fl, .094]], "m"), fin * 1.2), mix(M.nose, M.wet, .6), .9);
    q += path(brush(m([[0, .15], [.003, .19], [0, .24]], "m"), lw * .7, .5, .3), INK);
    let d = ""; for (const s of [-1, 1]) for (let i = 0; i < 13; i++) { const p = on(s * (.062 + .026 * (i % 4) + .008 * hash(i)), .145 + .03 * Math.floor(i / 4) + .008 * hash(i + 5), "m"); d += `M${P2(p)}h.1`; } return q + line(d, M.blotchD, Math.max(2, .0105 * k), .85);
  };
  // ---- teeth: uneven needles, the upper row long
  const curve = (c, u) => { const q = u * (N - 1), i = Math.min(N - 2, Math.floor(q)), f = q - i; return [0, 1, 2].map((j) => lerp(c[i][j], c[i + 1][j], f)); };
  const lerpT = (T, u) => { const s = u < .5 ? -1 : 1, q = Math.abs(u - .5) * 2 * (T.length - 1), i = Math.min(T.length - 2, Math.floor(q)), f = q - i; return [s * lerp(T[i][0], T[i + 1][0], f), lerp(T[i][1], T[i + 1][1], f), lerp(T[i][2], T[i + 1][2], f)]; };
  const UT = [.13, .2, .27, .335, .4, .455, .53, .59, .655, .72, .79, .87], UL = [.045, .075, .062, .13, .085, .05, .058, .096, .142, .066, .082, .042], LT = [.17, .26, .35, .43, .555, .64, .73, .82], LL = [.045, .07, .1, .06, .066, .108, .062, .05], tips = { u: [], l: [] };
  const upT = [], loT = [], grow1 = ss(0, .4, jaw);
  UT.forEach((u, i) => { const [x, y, z] = lerpT(LIP, u), wd = lerp(1, wide, ss(.45, .1, z)), ln = lerp(.03 + .2 * UL[i] + .012 * hash(i * 3), UL[i], grow1) * (1 + .3 * hood), b = curve(upL, u), a0 = U(x * wd, y, z), a1 = U(x * wd * .97, y + ln, z - ln * .1), tip = [b[0] + a1[0] - a0[0] + G[0] * 0, b[1] + a1[1] - a0[1]]; tips.u.push(tip); upT.push({ far: as > .3 && x * dir > .02, s: needle([b[0], b[1] - .006 * k], tip, (.021 + .012 * (ln / .14)) * k * lerp(1, .82, as), (hash(i + 2) - .5) * .22, k) }); });
  const lg = ss(.06, .35, jaw), al2 = alpha * lerp(.42, .95, as); LT.forEach((u, i) => { const [x, y, z] = lerpT(RIM, u), ln = LL[i] * lg * (1 + .55 * hood), b = curve(loL, u), a0 = Ja(x, y, z, al2), a1 = Ja(x * .96, y - ln, z, al2), tip = [b[0] + a1[0] - a0[0], b[1] + a1[1] - a0[1]]; tips.l.push(tip); if (lg > .02) loT.push({ far: as > .3 && x * dir > .02, s: needle(b, tip, .027 * k * lerp(1, .85, as), (hash(i + 9) - .5) * .26, k) }); });
  // ---- put together
  const nk = o.neck === undefined ? 90 : o.neck, inkSkull = (() => { if (nk === null) return line(dS, INK, lw * 1.6); const runs = []; let run = []; const M0 = skull.pts.length; const na = (nk - roll) * RAD; const ok = (i) => { const a = i / M0 * TAU; let d = Math.abs(a - na) % TAU; if (d > Math.PI) d = TAU - d; const w = skull.win[i]?.v; return d > 48 * RAD && !(w && w[1] > .13 && w[2] < .07); }; let st = 0; while (st < M0 && ok(st)) st++; for (let j = 1; j <= M0; j++) { const i = (st + j) % M0; if (ok(i)) run.push(skull.pts[i]); else { if (run.length > 1) runs.push(run); run = []; } } if (run.length > 1) runs.push(run); return runs.map((r) => line(sm(r, false), INK, lw * 1.6)).join(""); })();
  const jawMarks = () => { let q = path(sm(both(CHIN, Ja).slice(2, 11).concat(both([[0, .43, .46], [.08, .42, .42], [.12, .39, .28]], Ja).reverse())), M.throat, .42); q += path(brush([Ja(-.1, .39, .45), Ja(-.04, .402, .5), Ja(.03, .398, .51), Ja(.09, .385, .46)], fin * 1.2), INK, .45); q += path(sm(both([[0, .3, .56], [.09, .315, .5], [.15, .3, .35], [.2, .28, .2]], Ja).concat(both([[0, .33, .555], [.1, .345, .46], [.17, .34, .3]], Ja).reverse())), M.hideD, .5);
    for (let i = 0; i < 9; i++) { const x = -.13 + .032 * i, a = Ja(x, .3 + .008 * hash(i), .5 - Math.abs(x) * 1.4), b = Ja(x * .97, .335 + .03 * hash(i + 2), .5 - Math.abs(x) * 1.4); q += path(brush([a, [(a[0] + b[0]) / 2 + .004 * k, (a[1] + b[1]) / 2], b], fin * 1.1, 1, .1, .2), INK, .5); }
    for (let i = 0; i < 20; i++) { const u = hash(i * 3 + 1), p = lerpT(CHIN, .1 + .8 * u), c = Ja(p[0], lerp(p[1], .33, .2 + .6 * hash(i + 3)), p[2]); q += path(bl(blob(c, (.007 + .012 * hash(i)) * k, (.007 + .012 * hash(i + 1)) * k, i)), M.blotch, .55); } return q; };
  const cheekMarks = () => { let q = ""; for (const s of [-1, 1]) { const w = walls[s < 0 ? 0 : 1], c = w.a[0]; const e = U(s * F(.2), .2, -.05); if (hood > .02 || jaw > .25) for (let i = 0; i < 3; i++) { const p = c, d = [e[0] - c[0], e[1] - c[1]], a = (i - 1) * .55, f = [d[0] * Math.cos(a) - d[1] * Math.sin(a), d[0] * Math.sin(a) + d[1] * Math.cos(a)]; q += path(brush([[p[0] + f[0] * .3, p[1] + f[1] * .3], [p[0] + f[0] * .8, p[1] + f[1] * .8 + .01 * k], [p[0] + f[0] * 1.3, p[1] + f[1] * 1.3 + .035 * k]], fin * 1.3), INK, .5 * ss(.2, .5, jaw)); } } return q; };
  const cheekInk = (() => { const n1 = cheek.pts.length, na = nk === null ? null : (nk - roll) * RAD, ok = (i) => { if (na === null) return true; let d = Math.abs(i / n1 * TAU - na) % TAU; if (d > Math.PI) d = TAU - d; return d > 50 * RAD; }; let st = 0; while (st < n1 && ok(st)) st++; if (st === n1) return line(dC, INK, lw * 1.6); const runs = []; let run = []; for (let j = 1; j <= n1; j++) { const i = (st + j) % n1; if (ok(i)) run.push(cheek.pts[i]); else { if (run.length > 1) runs.push(run); run = []; } } if (run.length > 1) runs.push(run); return runs.map((q) => line(sm(q, false), INK, lw * 1.6)).join(""); })();
  let back = cheekInk + line(dJ, INK, lw * 1.6) + tones([dC, dJ], jawMarks() + cheekMarks(), .8);
  // inside: throat, far cheek, gums, far teeth
  let inner = ""; if (jaw > .015) {
    const ic = uid("n"), far = walls.filter((w) => as < .5 || w.far <= Math.min(walls[0].far, walls[1].far) + 1e-6), gw = .034 * k * lerp(.6, 1, ss(.1, .6, jaw)), cd = [hole, ...far.map((w) => w.d)], gum2 = mix(M.gum, M.mouthD, .55);
    const th = [lerp(upL[0][0], upL[N - 1][0], .5), 0], ty = [Math.min(...upL.map((p) => p[1])), Math.max(...loL.map((p) => p[1]))], tc = [lerp(th[0], loL[mid][0], .25), lerp(ty[0], ty[1], .52)], hw = Math.max(.05 * k, Math.abs(upL[N - 1][0] - upL[0][0]) * .33);
    inner = `<clipPath id="${ic}">${cd.map((d) => `<path d="${d}"/>`).join("")}</clipPath>` + cd.map((d) => line(d, INK, lw * 1.1)).join("") + cd.map((d) => path(d, gum2)).join("") + `<g clip-path="url(#${ic})">` + path(bl(blob(tc, hw * 1.12, (ty[1] - ty[0]) * .47, 5, 11, .05)), mix(M.mouthD, M.gum, .22)) + path(bl(blob([tc[0], tc[1] + .01 * k], hw * .86, (ty[1] - ty[0]) * .38, 8, 11, .06)), M.mouthD) + path(bl(blob([tc[0], tc[1] + .015 * k], hw * .56, (ty[1] - ty[0]) * .28, 4, 9, .07)), "#0a0309");
    inner += line(sm(upL, false), M.gum, gw * 2.4) + line(sm(loL, false), M.gum, gw * 2.4) + line(sm(upL.map((p) => [p[0], p[1] + gw * .75]), false), mix(M.gum, M.wet, .35), gw * .16, .8, ` stroke-dasharray="${r1(gw * 1.6)} ${r1(gw * 1.1)} ${r1(gw * .6)} ${r1(gw * 1.7)}"`) + line(sm(loL.map((p) => [p[0], p[1] - gw * .7]), false), mix(M.gum, M.wet, .35), gw * .16, .8, ` stroke-dasharray="${r1(gw * 1.2)} ${r1(gw * 1.4)}"`);
    let ri = ""; for (let i = 2; i < N - 2; i++) { const a = upL[i]; ri += `M${P2(a)}L${P2([lerp(a[0], tc[0], .22), lerp(a[1], tc[1], .22)])}`; const b = loL[i]; if (i % 2) ri += `M${P2(b)}L${P2([lerp(b[0], tc[0], .2), lerp(b[1], tc[1], .2)])}`; } inner += line(ri, M.mouthD, fin * .9, .7) + `</g>` + upT.concat(loT).filter((q) => q.far).map((q) => q.s).join("");
  }
  // the near cheek skin, stretched between the lips: the corner is a round C, never a sharp wedge
  const web = [0, 1].map((s) => { const id = (i) => s ? N - 1 - i : i, a = upL[id(3)], b = loL[id(3)], c = upL[id(0)], v = s === (dir > 0 ? 0 : 1) ? 1 : ss(.55, .3, as), m2 = [lerp((a[0] + b[0]) / 2, c[0], .62), lerp((a[1] + b[1]) / 2, c[1], .62)], arc = [0, .2, .4, .6, .8, 1].map((u) => [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * m2[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * m2[1] + u * u * b[1]]); return { v, arc, d: (() => { const g = loL[id(0)], e = .04 * k * Math.min(1, jaw * 4), o2 = (p) => { const x = p[0] - (a[0] + b[0]) / 2, y = p[1] - (a[1] + b[1]) / 2, l = Math.hypot(x, y) || 1; return [p[0] + x / l * e, p[1] + y / l * e]; }; return poly([o2(c), upL[id(1)], upL[id(2)], ...arc, loL[id(2)], loL[id(1)], o2(g)]); })() }; });
  // in front: lower needles + lower lip, then the upper head with its needles
  let front = loT.filter((q) => !q.far).map((q) => q.s).join("");
  if (jaw > .03) {
    const w = .025 * k * ss(.03, .2, jaw), tc2 = [(upL[mid][0] + loL[mid][0]) / 2, (upL[mid][1] + loL[mid][1]) / 2], cL = mix(M.hide, M.hideD, .2), sideC = (i) => mix(M.hide, M.hideD, i === (Lg[0] < 0 ? 1 : 0) ? .55 : .25), nearI = dir > 0 ? 0 : 1, split = as > .3;
    const strip = (p) => { const q = p.map(([x, y]) => { const dx = tc2[0] - x, dy = tc2[1] - y, l = Math.hypot(dx, dy) || 1; return [x + dx / l * lw * .55, y + dy / l * lw * .55]; }); return line(sm(q, false), INK, w + lw * .75) + line(sm(p, false), cL, w) + line(sm(p.map((v) => [v[0] + Lg[0] * w * .22, v[1] + Lg[1] * w * .22]), false), mix(M.hideL, M.wet, .4), w * .3, .9, ` stroke-dasharray="${r1(w * 3)} ${r1(w * 1.3)} ${r1(w * 1.2)} ${r1(w * 2)}"`); };
    const half = (i) => { const cen = loL.slice(mid, mid + 1), rows = i ? loL.slice(mid + 1, N - 3) : loL.slice(3, mid).reverse(); return [...cen, ...rows, ...[...web[i].arc].reverse()]; };
    if (split) { inner += line(sm([...loL].slice(nearI ? 0 : mid, nearI ? mid + 1 : N), false), INK, w * .6 + lw * .5) + line(sm([...loL].slice(nearI ? 0 : mid, nearI ? mid + 1 : N), false), cL, w * .6); front += path(web[nearI].d, sideC(nearI)) + line(web[nearI].d, sideC(nearI), lw * .5) + strip(half(nearI)); }
    else { web.forEach((q, i) => { if (q.v > .02) front += path(q.d, sideC(i), q.v) + line(q.d, sideC(i), lw * .5, q.v); }); front += strip([...half(0).reverse(), ...half(1).slice(1)]); }
  }
  if (jaw > .12) { const f = ss(.1, .3, jaw) * lerp(1, .55, hood); [[1, 0], [3, 2], [8, 5], [9, 6]].forEach(([a, b], i) => { const p = tips.u[a], q = tips.l[b], sl = (.05 + .03 * hash(i)) * k; if (upT[a].far) return; const m2 = [(p[0] + q[0]) / 2 + G[0] * sl, (p[1] + q[1]) / 2 + G[1] * sl]; front += line(`M${P2(p)}Q${P2(m2)} ${P2(q)}`, M.wet, Math.max(1.3, .0052 * k), .62 * f) + path(bl(blob([lerp(p[0], q[0], .5) + G[0] * sl * .5, lerp(p[1], q[1], .5) + G[1] * sl * .5], .0065 * k, .0095 * k, i)), "#ffffff", .85 * f); }); }
  front += upT.filter((q) => !q.far).map((q) => q.s).join("") + inkSkull;
  // far-side marks first, the snout over them
  const nearS = dir > 0 ? -1 : 1, fold = [[[-.05, -.35], [-.01, -.3], [-.022, -.24], [-.008, -.19]], [[.045, -.37], [.03, -.31], [.036, -.25], [.02, -.2]]];
  let face = blots.join("") + fur; face += core() + bones(-nearS) + eyeOf(-nearS) + bones(nearS);
  face += path(sm(L([[-.035, -.2], [0, -.23], [.035, -.2], [.022, -.15], [0, -.13], [-.022, -.15]])), M.hideD, .5); for (const f of fold) face += path(brush(L(f), fin * 1.35), INK, .55 + .25 * sag);
  face += scar(L([[-.27, -.055], [-.24, -.0], [-.205, .035], [-.17, .05]].map(([x, y]) => [x - .0, y + .045]), "f"), .009 * k) + scar(L([[.06, -.43], [.1, -.385], [.11, -.33], [.095, -.27]], "f"), .008 * k);
  { const d = L([[.075, -.40], [.105, -.415]], "f"), e = L([[.085, -.355], [.13, -.36]], "f"); face += line(`M${P2(d[0])}L${P2(d[1])}M${P2(e[0])}L${P2(e[1])}`, M.scar, .006 * k); }
  { const mo = mix(M.weedL, M.hideL, .55), md = mix(M.weed, M.hideD, .5); for (let i = 0; i < 30; i++) { const c = i % 3, y = [-.06, -.4, .12][c] + (hash(i * 3.1) - .5) * .17, ph = [1.45, -.75, -1.25][c] + (hash(i * 5.9) - .5) * .5, p = onA(clamp(y, -.48, .22), ph), r = (.004 + .011 * hash(i * 2.2) ** 2) * k; if (p.face < .1) continue; face += path(bl(blob(p, r * 1.5, r * 1.5, i, 6)), md, .5) + path(bl(blob([p[0] - r * .2, p[1] - r * .2], r, r, i, 6)), mo, .7); } }
  if (o.dress !== 0) for (const [y, ph, r] of [[-.33, 1.1, .037], [-.385, .82, .024], [-.36, -1.75, .034]]) { const p = onA(y, ph); if (p.face > .12) face += limpet(p[0], p[1], r * k, ph, ph * 9); }
  const glint = (() => { let s = ""; const g = [[-.12, -.37, .06, .1], [-.17, -.33, .02, .05], [.2, -.33, -.03, .08], [.05, -.44, -.07, .01], [-.245, .0, .02, .05], [.25, .03, -.015, .05]]; g.forEach(([x, y, dx, dy], i) => { const a = on(x, y, "f"), b = on(x + dx * .5 - .008, y + dy * .5, "f"), c = on(x + dx, y + dy, "f"); s += path(brush([a, b, c], .013 * k, .3, .1), M.wet, .8); }); if (det > .05) { let d = ""; for (let i = 0; i < 46; i++) { const p = onA(lerp(-.46, .15, hash(i * 7.1)), (hash(i * 3.3 + 2) - .5) * 3); if (p.face > .15) d += `M${P2(p)}h${r1(.002 * k)}`; } s += line(d, M.wet, .0055 * k, .75 * det); } return s; })();
  front += tones([dS], face + muz() + eyeOf(nearS) + glint, 1);
  // the wet edge (broken) and the runs of water
  const inset = (p, a) => p.map(([x, y]) => { const dx = cc[0] - x, dy = cc[1] - y, l = Math.hypot(dx, dy) || 1; return [x + dx / l * a, y + dy / l * a]; }), top = skull.pts.map((p, i) => ({ p, i })).filter(({ p, i }) => { const nx = p[0] - cc[0], ny = p[1] - cc[1], l = Math.hypot(nx, ny); return (nx * Lg[0] + ny * Lg[1]) / l > -.05; }).map((v) => v.i), segs = []; let cur = []; const M1 = skull.pts.length; let s0 = top.find((i) => !top.includes((i + M1 - 1) % M1)) ?? 0; for (let j = 0; j < M1; j++) { const i = (s0 + j) % M1; if (!top.includes(i)) break; cur.push(skull.pts[i]); } segs.push(cur);
  const rw = clamp(.014 * k, 3, 8); front += segs.filter((s) => s.length > 2).map((s) => line(sm(inset(s, rw * .9), false), M.wet, rw, .92, ` stroke-dasharray="${[.2, .05, .11, .035, .3, .07, .06, .05].map((v) => r1(v * k)).join(" ")}"`)).join("");
  if (o.rim) { const c = o.rim, q = skull.pts.map((p, i) => i).filter((i) => (skull.pts[i][0] - cc[0]) * c.side > .12 * k && skull.pts[i][1] < cc[1] + .2 * k), p = q.map((i) => skull.pts[i]).sort((a, b) => a[1] - b[1]); if (p.length > 3) front += path(brush(inset(p, 4), 6, .2, .1), c.col, c.a ?? .8); }
  const wob = (i) => .75 + .25 * Math.sin(t * (.7 + .3 * hash(i)) + i * 2.1), soft = (f) => { const v = jawP.pts.map(f), mx = Math.max(...v); let w = 0, a = 0, b = 0; v.forEach((q, i) => { const e = Math.exp((q - mx) / (.012 * k)); w += e; a += e * jawP.pts[i][0]; b += e * jawP.pts[i][1]; }); return [a / w, b / w]; }, chinP = soft((p) => p[0] * G[0] + p[1] * G[1]), run = [];
  if (o.wet !== 0) { run.push([chinP, .16 * wob(1), .024], [soft((p) => -Math.hypot(p[0] - chinP[0] + .075 * k, p[1] - chinP[1] + .02 * k)), .085 * wob(2), .017]); }
  back += run.map(([p, l, w]) => drip(p[0] - G[0] * 3, p[1] - G[1] * 3, l * k, w * k, G)).join("");
  if (o.wet !== 0) for (const s of [-1, 1]) { const v = ss(-.45, .45, -s * sy), cq = on(s * .115, .27, "m"); if (v < .06) continue; front += drip(...on(s * .23, .1, "f"), .1 * k * wob(3 + s) * v, .013 * k, G, .8) + drip(cq[0], cq[1], .075 * k * wob(6 + s) * v, .015 * k, G) + (sag > .3 || eyes > .8 ? drip(...g2(on(s * .2, 0, "f"), -.01), .13 * k * wob(9 + s) * v, .012 * k, G, .8) : ""); }
  // whiskers: wire, uneven, beads of water; the lowest one of the near side carries the drop
  let wh = ""; const sway = (o.sway ?? 0); for (const s of [-nearS, nearS]) for (let i = 0; i < 7; i++) {
    const h = hash(i * 5 + s * 3 + 20), rx = .075 + .017 * (i % 4) + .01 * h, ry = .15 + .0135 * i, y = Math.min(ry, .245), m = mw(y), q = Math.min(.96, rx / m), z = Z0 + (ZM(y) - Z0) * Math.sqrt(1 - q ** 2.5), ln = (.26 + .24 * hash(i * 3 + s + 7)) * (1 + .1 * sniff) * (i === 6 ? 1.05 : 1), up = lerp(-.42, .62, i / 6) + (h - .5) * .16 - .25 * sniff * Math.abs(Math.sin(t * 19 + i)) * .5, r = U(s * rx, y, z), e = U(s * (rx + ln * .9), y + ln * up * .75, z + ln * (.22 + .45 * sniff)), w2 = Math.sin(t * 1.7 + i * 1.3 + s) * .008 + sway * .06, dr = ln * (.18 + .1 * h), eg = [e[0] + (G[0] * dr + G[1] * w2) * k, e[1] + (G[1] * dr - G[0] * w2) * k], c = [lerp(r[0], e[0], .55), lerp(r[1], e[1], .55)], qd = (u) => [0, 1].map((j) => (1 - u) ** 2 * r[j] + 2 * u * (1 - u) * c[j] + u * u * eg[j]);
    const hid = as > .35 && s === -nearS && r[2] < e[2] - .3; const pts = [0, .25, .5, .75, 1].map(qd), ww = Math.max(2.2, .0085 * k); wh += path(brush(pts, ww + Math.max(1.6, .005 * k), 1, .2, .05), INK, hid ? .3 : .55) + path(brush(pts, ww, 1, .12, .05), M.whisk);
    if (h > .35 || i === 6) { const b = qd(.55 + .3 * h); wh += path(bl(blob(g2(b, .006), .0085 * k, .012 * k, i)), M.wet) ; }
    if (s === (o.dropSide ?? nearS) && i === 6) { at.dropAt = scr(eg); const dq = clamp(o.drop ?? .15), R = (.007 + .021 * dq) * k; if (dq > 0) wh += path(sm([[0, -1.9], [.55, -.6], [.95, .3], [.6, 1], [0, 1.2], [-.6, 1], [-.95, .3], [-.55, -.6]].map(([a, b]) => [eg[0] + (G[1] * a + G[0] * (b + 1)) * R, eg[1] + (-G[0] * a + G[1] * (b + 1)) * R])), E.drop) + path(bl(blob([eg[0] + (G[0] * .9 - G[1] * .35) * R, eg[1] + (G[1] * .9 + G[0] * .35) * R], R * .24, R * .3, 3)), "#ffffff"); }
  }
  front += wh;
  // ---- numbers for the caller
  const na = ((nk ?? 90) - roll) * RAD, ni = ((Math.round(na / TAU * skull.pts.length) % skull.pts.length) + skull.pts.length) % skull.pts.length, nr = skull.R[ni]; at.neckTop = scr([cc[0] + Math.cos(na) * nr * .62, cc[1] + Math.sin(na) * nr * .62]); at.neck = { x: at.neckTop[0], y: at.neckTop[1], ang: nk ?? 90, w: .3 * k };
  at.crown = scr(skull.pts[Math.round(.75 * skull.pts.length)]); at.chin = scr(chinP); at.nose = scr(on(0, .09, "m")); at.mouth = scr([(upL[mid][0] + loL[mid][0]) / 2, (upL[mid][1] + loL[mid][1]) / 2]); at.ear = scr(onA(-.03, nearS * 100 * RAD)); at.eyeL ??= scr(on(-.163, -.088, "f")); at.eyeR ??= scr(on(.163, -.088, "f")); at.throat = scr(Ja(0, .4, .05));
  if (jaw > .02) { // the frame round Mom: her head stands between inner and front; from the side she looks out past the edge
    const hc = [0, 1].map((i) => lerp((upL[mid][i] + loL[mid][i]) / 2, (upL[0][i] + upL[N - 1][i] + loL[0][i] + loL[N - 1][i]) / 4, lerp(.32, .44, as))), out = sy * k * .9, ext = as > .2 ? poly([upL[mid], [upL[mid][0] + out, upL[mid][1] + .2 * k * as], [loL[mid][0] + out, loL[mid][1] + .1 * k], loL[mid], curve(loL, .5 - dir * -.25), curve(upL, .5 - dir * -.25)].map(scr)) : "";
    const topc = poly([upL[1], upL[mid - 2], upL[mid + 2], upL[N - 2]].flatMap((p, i) => [[p[0], p[1]]]).concat([[upL[N - 2][0], upL[N - 2][1] - .22 * k], [upL[1][0], upL[1][1] - .22 * k]]).map(scr)), holeS = poly(upL.concat(loL.slice().reverse()).map(scr)) + walls.map((w) => poly(w.a.concat(w.b).map(scr))).join("");
    const c = scr([hc[0], hc[1] + .02 * k * (1 - as)]); at.hood = { x: c[0], y: c[1], k: lerp(.635, .74, ss(.6, .97, as)) * k * lerp(.7, 1, hood), yaw, roll: roll + 24 * sy * hood, clip: holeS + ext + topc, hole: holeS };
  }
  if (o.owner !== null) logHead({ owner: o.owner ?? "selkie", head: [o.x, o.y], rot: roll, headH: k, headW: .65 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: [at.neckTop[0] + Math.cos((nk ?? 90) * RAD) * .4 * k, at.neckTop[1] + Math.sin((nk ?? 90) * RAD) * .4 * k], k: 1, view: as < .8 ? "front" : "side", hidden: true });
  return { back: wrap(back), inner: wrap(inner), front: wrap(front), at };
}
