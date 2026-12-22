// La Lechuza (new version): drawing kit shared by lz-nico.mjs, lz-gma.mjs and legend-lz-props.mjs (task C, 22 Dec 2026). INTERNAL: scenes never import this file.
// Points are hh (head height) round a head centre, x right, y down; a point [x, y, 1] is a cut corner. Pure functions, no state.
import * as LZ from "../../legend-lz-look.mjs";
import { path, sample, tubePts, tube, ink, shape, taperLine, lw, f1 } from "./lz-hands.mjs";
export { path, sample, tubePts, tube, ink, shape, taperLine, lw, f1 };
const { M, E, clamp, lerp, mix, hash } = LZ;
export const D = Math.PI / 180, TAU = Math.PI * 2;
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const ease = (u) => sm(0, 1, u);
export const L2 = (a, b, u) => Array.isArray(a) ? a.map((v, i) => L2(v, b[i], u)) : typeof a === "number" && typeof b === "number" ? lerp(a, b, u) : a;
export const rot = (p, c, deg) => { const a = deg * D, x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a), ...p.slice(2)]; };
export const fillP = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const line = (d, w, c = E.ink, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const clipTo = (d, s) => { if (!s) return ""; const id = LZ.uid("k"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
// the rim: a hand-cut sliver along one side of a form, 4 px clear of the ink
export const rimOf = (d, rim, w) => { if (!rim || !rim.side) return ""; const dx = -(rim.side) * (w * 0.5 + (rim.w ?? 4)), dy = rim.dy ?? 2, id = LZ.uid("r"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><mask id="${id}m" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="6000" height="6000"><rect x="-2000" y="-2000" width="6000" height="6000" fill="#fff"/><path d="${d}" fill="#000" transform="translate(${f1(dx)} ${f1(dy)})"/></mask><g clip-path="url(#${id})"><path d="${d}" fill="${rim.col ?? E.rim}" opacity="${rim.a ?? 0.9}" mask="url(#${id}m)"/></g>`; };
// screen mapping of one head: centre, k, mirror by the sign of the yaw, roll (clockwise on screen)
export const headT = (o, sg, roll) => { const ca = Math.cos(roll * D), sa = Math.sin(roll * D), k = o.k; return (p) => { const x = p[0] * k * sg, y = p[1] * k; return [o.x + x * ca - y * sa, o.y + x * sa + y * ca, ...p.slice(2)]; }; };
export const keyAt = (Y, yaw) => { let i = 0; while (i < Y.length - 2 && yaw > Y[i + 1]) i++; const u = clamp((yaw - Y[i]) / (Y[i + 1] - Y[i])); return (A) => L2(A[i], A[i + 1], u); };
export const exprOf = (T, B, e, who) => {
  if (!e) return { ...B }; if (typeof e === "string") { if (!T[e]) throw new Error(`${who}: no expr "${e}" (have ${Object.keys(T).join(", ")})`); return { ...B, ...T[e] }; }
  if (e.from !== undefined) { const a = exprOf(T, B, e.from, who), b = exprOf(T, B, e.to, who), r = {}; for (const q of Object.keys(B)) r[q] = lerp(a[q], b[q], clamp(e.u ?? 0)); return r; }
  const { name, ...x } = e; return { ...exprOf(T, B, name, who), ...x };
};
export function blinkAt(t, seed = 1) { for (let i = 0, at = 0.6 + hash(seed * 7.1) * 1.8; i < 60 && at < t + 0.3; i++) { const d = t - at; if (d > -0.07 && d < 0.17) return d < 0 ? 1 + d / 0.07 : d < 0.04 ? 1 : 1 - (d - 0.04) / 0.13; at += 1.9 + hash(seed * 3.3 + i * 5.7) * 3.4; } return 0; }
// a brushed fold inside cloth: thin at both ends, fuller in the middle
export const fold = (P, w, col, op = 1) => `<path d="${path(tubePts(sample(P, 4), (s) => Math.max(0.4, w / 2 * Math.pow(Math.sin(Math.PI * clamp(0.04 + s * 0.92)), 0.8)), { tip: false }))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
export const lag = (o, d = 0.15) => { if (!o.past) return { roll: 0, x: 0, y: 0 }; const p = o.past((o.t ?? 0) - d); return { roll: (p.roll ?? 0) - (o.roll ?? 0) + ((p.yaw ?? o.yaw ?? 0) - (o.yaw ?? 0)) * 0.4, x: ((p.x ?? o.x) - o.x) / o.k, y: ((p.y ?? o.y) - o.y) / o.k }; };
// ================= THE CORD (used by Grandma and by legend-lz-props.mjs, which documents it)
const along = (C) => { const S = [0]; for (let i = 1; i < C.length; i++) S.push(S[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1])); const T = S[S.length - 1] || 1; return { T, at: (s) => { const d = clamp(s, 0, T); let i = 0; while (i < C.length - 2 && S[i + 1] < d) i++; const u = (d - S[i]) / (S[i + 1] - S[i] || 1), a = C[i], b = C[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), (b[0] - a[0]) / l, (b[1] - a[1]) / l]; } }; };
export const alongLine = along;
export function rope(P, w, o = {}) {   // P screen points, w thickness px: two-tone tube with the twist
  const C = o.raw ? P : sample(P, 6), A = along(C), lwx = o.lw ?? Math.max(2.6, w * .2), h = w / 2, d = path(tubePts(C, () => h, { root: true, tip: true })), n = Math.max(1, Math.round(A.T / (w * (o.pitch ?? 1.15)))); let tw = "";
  for (let i = 0; i < n; i++) { const s = (i + .5) / n * A.T, a = A.at(s - w * .32), b = A.at(s + w * .32), p = [a[0] - a[3] * h * -.92, a[1] + a[2] * h * -.92], q = [b[0] - b[3] * h * .92, b[1] + b[2] * h * .92]; tw += `M${f1(p[0])} ${f1(p[1])}Q${f1((p[0] + q[0]) / 2 + (b[2]) * h * .3)} ${f1((p[1] + q[1]) / 2 + b[3] * h * .3)} ${f1(q[0])} ${f1(q[1])}`; }
  const f = o.col ?? M.cord, s = o.colD ?? M.cordD, id = LZ.uid("q");
  return `<path d="${d}" fill="${s}" stroke="${E.ink}" stroke-width="${f1(lwx * 2)}" stroke-linejoin="round"/><path d="${d}" fill="${s}"/><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${f}" clip-path="url(#${id})" transform="translate(${f1(-w * .2)} ${f1(-w * .12)})"/><path d="${tw}" fill="none" stroke="${mix(s, E.ink, .45)}" stroke-width="${f1(Math.max(1.4, lwx * .6))}" stroke-linecap="round"/>`;
}
export function knotAt(x, y, deg, r, seed = 0, o = {}) {   // one fat knot: three wraps of the same cord
  const g = clamp(o.open ?? 0), R = r * (1 - .35 * g), T = (p) => { const q = rot([p[0] * R * 1.04, p[1] * R], [0, 0], deg); return [x + q[0], y + q[1], ...p.slice(2)]; }, w = o.lw ?? Math.max(2.6, r * .13), f = M.cord, s = M.cordD, m = hash(seed * 3.7) > .5 ? 1 : -1, P = [[-1, -.1], [-.82, -.72], [-.2, -1.02], [.5, -.92], [.98, -.4], [1.02, .25], [.66, .84], [0, 1.03], [-.66, .85], [-.98, .4]].map((p, i) => [p[0] * (1 + .07 * (hash(seed + i * 3) - .5)), p[1] * m]);
  const L = (q, ww = 1) => taperLine(q.map((p) => T([p[0], p[1] * m])), w * ww, { col: E.ink, a: .06, b: .1 }), l = (q) => line(path(q.map((p) => T([p[0], p[1] * m])), false), w * .4, mix(s, E.ink, .4));
  return shape(P.map(T), s, fillP(path(P.map((p) => { const q = T(p); return [q[0] - r * .2, q[1] - r * .17]; })), f) + L([[-1, -.2], [-.4, -.36], [.25, -.1], [.62, .46], [.6, 1]]) + L([[-.72, -.8], [0, -.5], [.6, -.36], [1.05, -.1]], .9) + L([[-.95, .5], [-.4, .3], [.1, .5], [.3, 1]], .9) + (r > 26 ? l([[-.6, -.02], [-.1, .1], [.2, .5]]) + l([[-.2, -.78], [.3, -.66], [.8, -.5]]) + l([[-.7, .6], [-.4, .56], [-.1, .76]]) : ""), w * 1.15);
}
export function cord(o = {}) {
  const k = o.k ?? 200, w = o.w ?? .1 * k, t = o.t ?? 0, sh = o.shake ?? 0; let P = o.path;
  if (!P) { const [a, b] = [o.from, o.to], sg = (o.sag ?? .15) * Math.hypot(b[0] - a[0], b[1] - a[1]); P = [a, [lerp(a[0], b[0], .25), lerp(a[1], b[1], .25) + sg * .75], [lerp(a[0], b[0], .5), lerp(a[1], b[1], .5) + sg], [lerp(a[0], b[0], .75), lerp(a[1], b[1], .75) + sg * .75], b]; }
  let C = sample(P, 6); if (sh) { const n = C.length; C = C.map((p, i) => { const v = Math.sin(Math.PI * i / (n - 1)), a = C[Math.max(0, i - 1)], b = C[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = sh * v * Math.sin(t * 95 + i * .9); return [p[0] - (b[1] - a[1]) / l * h, p[1] + (b[0] - a[0]) / l * h]; }); }
  const A = along(C), N = o.knots ?? 0, lo = clamp(o.loose ?? 0), s0 = (o.pad ?? .06) * A.T, s1 = A.T - s0, r = o.r ?? .118 * k, un = clamp((lo - .5) / .5), ks = []; let svg = "";
  if (un < .98) svg += rope(C, w * (1 - un * .35), { raw: true, lw: o.lw });
  if (un > .02) for (let i = 0; i < 5; i++) {   // threads: the strands part, sag and fall
    const f = (i - 2) / 2, g = un * un, Q = Array.from({ length: 6 }, (_, j) => { const v = j / 5, p = A.at(v * A.T), e = Math.sin(Math.PI * v); return [p[0] + f * w * (.2 + un * 1.5) * e + k * (.05 + .05 * Math.abs(f)) * un * Math.sin(j * 2.1 + i * 3.7 + t * 3) * (.3 + e), p[1] + g * k * (.18 + .3 * hash(i * 5.1)) * e + g * k * (o.fall ?? .5) * (.4 + hash(i + 8)) * (lo >= 1 ? 1 : 1)]; }), S2 = sample(Q, 4), tw = Math.max(2.4, w * .2);
    svg += `<path d="${path(S2, false)}" fill="none" stroke="${E.ink}" stroke-width="${f1(tw + Math.max(3, k * .018))}" stroke-linecap="round" opacity="${f1(un * 10) / 10}"/><path d="${path(S2, false)}" fill="none" stroke="${i % 2 ? M.cord : M.cordD}" stroke-width="${f1(tw)}" stroke-linecap="round" opacity="${f1(clamp(un * 3) * 10) / 10}"/>`;
  }
  for (let i = 0; i < N; i++) { const u = N === 1 ? (o.at1 ?? .5) : i / (N - 1), op = clamp((lo * 2.4 - i / Math.max(1, N) * 1) / .22), sl = (o.slip && (o.slipKnot ?? N - 1) === i ? o.slip * .25 * k : 0), p = A.at((o.pos ? o.pos[i] * A.T : lerp(s0, s1, u)) + sl); ks.push([p[0], p[1]]); if (op < .97) svg += knotAt(p[0], p[1], Math.atan2(p[3], p[2]) / D, r * (1 - op * .72), i + 1, { open: op, lw: o.lw }); }
  const e0 = A.at(0), e1 = A.at(A.T); return { svg, at: { from: e0.slice(0, 2), to: e1.slice(0, 2), knots: ks, mid: A.at(A.T / 2).slice(0, 2) }, along: A };
}
// the same outline used two to four times (ink, fill, clip, light) is written once: about a third lighter, the same picture
export function lean(s) {
  if (!s || s.length < 400) return s; const n = new Map(), re = /<path((?: id="[^"]*")?) d="([^"]{70,})"([^>]*)\/>/g; let m; while ((m = re.exec(s))) n.set(m[2], (n.get(m[2]) ?? 0) + 1);
  const id = new Map(); let defs = ""; for (const [d, c] of n) if (c > 1) { const i = LZ.uid("d"); id.set(d, i); defs += `<path id="${i}" d="${d}"/>`; }
  return defs ? `<defs>${defs}</defs>` + s.replace(re, (a, i, d, r) => id.has(d) ? `<use${i} href="#${id.get(d)}"${r}/>` : a) : s;
}
