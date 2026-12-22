// The Red Envelope: THE PROPS: envelope, ring, lock of hair, oil lamp, rice bowl, paper house, little shoes, fire bowl, bundle of notes. C1 (Opus), 22 Dec 2026. Truth: key-I1b, key-I6, key-I8. Colours only from legend-re-look.mjs.
// ============================== USAGE ==============================
//   import * as RX from "./legend-re-props.mjs";      RE.resetIds(); RE.mood(...) first in every frame.
//   Every prop: RX.<name>({ x, y, k, ang = 0, ...own keys }) -> { svg, back, front, at }.  x, y = screen px of its ORIGIN; k = px per hh of the person who holds it (sizes below in hh); ang = degrees clockwise.
//     svg = all of it. back / front = the same in two layers where a hand or another thing goes between (else front = svg, back = ""). at = named screen points [x, y].
//   envelope({ open 0..1 (flap: 0 down over the front, 1 up), notes 0..1 (how far they peep out), ring: true, ringUp 0..1, hair: true, print: true })   0.62 x 0.84, ORIGIN = its middle. back = flap + inside + notes, front = front panel. at: mouth, gripL, gripR, bottom, flap, ring.
//   ring({ r (px! outer radius, min 35 when it matters) | k (then r = 0.095 hh), yaw 0 = face on .. 90 = edge on, turns freely to 360; dir = deg on screen its AXIS points to (0 = right, -90 = up: lies flat with yaw 65), roll (deg, where the carved flower sits, -90 = top), glint 0..1 (one gleam that runs across; null = none) })
//          back = the far half, front = the near half: a finger goes between them. ORIGIN = centre.
//   hairLock({ len = 0.95, swing (deg, the tip trails), t, thread: true, thick = 1 })   ORIGIN = the pinch point, 0.1 hh above the red thread; it hangs down. at: tie, tip.
//   oilLamp({ t, dip 0..1, out 0..1 (flame shrinks and goes; then smoke), wind -1..1, glow 0..1, tilt })   1.08 high, ORIGIN = foot on the table. at: flame, top, knob, grip (the hand closes round the brass neck), foot.     flame({ x, y, k, t, dip, lit, wind }) = the bare flame 0.3 high, ORIGIN = wick.   smoke({ x, y, k, t, u }) 
//   bowl({ rice: true, chop: false })  0.52 wide, ORIGIN = its foot.
//   paperHouse({ burn 0..1, t })  0.86 wide, 0.8 high, ORIGIN = middle of its base; burns from the lower right: paper goes, black edge, ember, tongues of flame, it leans and curls. at: roof, door.
//   shoes({ gap = 1 })  a pair, 0.42 wide, ORIGIN = middle of the soles. one: true = a single shoe.
//   fireBowl({ t, fire 0..1, sparks 0..1 })  clay, 1.15 wide, ORIGIN = middle of its foot. back = far rim + fire, front = near wall and rim: things that burn stand BETWEEN. at: fire, rimL, rimR.
//   notes({ n = 3 })  a tied bundle, 0.46 x 0.24, ORIGIN = middle.
//   peony, cloud, plum (blossom): the print motifs (x, y, r, col, gap).   Drawing tools shared with re-closeups / re-parents: path, sample, tubePts, taperLine, form, line, loc.
// Deterministic: seeds and t only.
import * as RE from "./legend-re-look.mjs";
import * as PA from "./folklore/cast/re-paper.mjs";
const { M, E, hash, mix, clamp, lerp } = RE;
export const D = Math.PI / 180, TAU = Math.PI * 2;
export const r1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const ss = (a, b, v) => ease((v - a) / (b - a));
export const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
export const mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// ---------------------------------------------------------------- tools
// a closed / open curve through hand-typed points; [x, y, 1] = a cut corner
export function path(P, closed = true) {
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1), q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]], l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}`; const g = (v) => { const q = String(r1(v)).replace(/^(-?)0\./, "$1."); return q[0] === "-" ? q : " " + q; };
  for (let i = 0; i < last; i++) {
    const a = at(i), b = at(i + 1), ex = r1(b[0]), ey = r1(b[1]);
    if (a[2] && b[2]) { d += "l" + (g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey; continue; }
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.35, t0 = tan(i, 1), t1 = tan(i + 1, -1);
    d += "c" + (g(a[0] + t0[0] * L - cx) + g(a[1] + t0[1] * L - cy) + g(b[0] - t1[0] * L - cx) + g(b[1] - t1[1] * L - cy) + g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey;
  }
  return d + (closed ? "Z" : "");
}
export function sample(P, st = 4) {
  const N = P.length, out = [], at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let q = 0; q < st; q++) { const u = q / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((z) => 0.5 * (2 * b[z] + (c[z] - a[z]) * u + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * u2 + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
// a soft tube round a centre line: w = [root, ..., tip] half widths or a function of s
export function tubePts(C, w, { tip = true, root = false } = {}) {
  const W = typeof w === "function" ? w : (s) => { const q = s * (w.length - 1), i = Math.min(w.length - 2, Math.floor(q)); return lerp(w[i], w[i + 1], ease(q - i)); };
  const N = C.length, L = [], R = []; let a = 0;
  for (let i = 0; i < N; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(N - 1, i + 1)]; a = Math.atan2(q[1] - p[1], q[0] - p[0]); const h = W(i / (N - 1)), s = Math.sin(a), c = Math.cos(a); L.push([C[i][0] + s * h, C[i][1] - c * h]); R.push([C[i][0] - s * h, C[i][1] + c * h]); }
  const cap = (p, an, h) => [-0.75, 0, 0.75].map((v) => [p[0] + Math.cos(an + v) * h * 0.97, p[1] + Math.sin(an + v) * h * 0.97]);
  const a0 = Math.atan2(C[1][1] - C[0][1], C[1][0] - C[0][0]) + Math.PI, fl = (p) => [p[0], p[1], 1];
  if (!tip) { L[N - 1] = fl(L[N - 1]); R[N - 1] = fl(R[N - 1]); } if (!root) { L[0] = fl(L[0]); R[0] = fl(R[0]); }
  return [...L, ...(tip ? cap(C[N - 1], a, W(1)) : []), ...R.reverse(), ...(root ? cap(C[0], a0, W(0)) : [])];
}
const area = (P) => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
export const line = (d, col, w, op) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${op != null && op < 1 ? ` opacity="${op}"` : ""}/>`;
export const fill = (d, f, op) => `<path d="${d}" fill="${f}"${op != null && op < 1 ? ` opacity="${r1(op * 10) / 10}"` : ""}/>`;
export function taperLine(P, w, { col = E.ink, a = 0.14, b = 0.3, op = 1, st = 3 } = {}) {
  const C = P.length > 2 ? sample(P, st) : [P[0], mid(P[0], P[1]), P[1]];
  return fill(path(tubePts(C, (s) => w / 2 * Math.max(0.14, Math.min(1, a > 0 ? 0.14 + s / a : 1, b > 0 ? 0.14 + (1 - s) / b : 1)), { tip: false })), col, op);
}
// THE painted form. parts = one point list, or several that melt into ONE silhouette (palm + fingers): one ink round all of them, flat fill, a hard-edged shadow side, what lies on it (clipped), a lamp rim.
//   o: w ink px (0 = none), shade colour, sh [dx, dy] px the lit shape is pushed off the shadow, inside: svg | (id) => svg, rim colour + rimd [dx, dy], cut: svg id of a clip for the whole
export function form(parts, col, o = {}) {
  const L = (typeof parts === "string" ? [parts] : Array.isArray(parts[0]?.[0]) ? parts : [parts]).map((p) => typeof p === "string" ? p : path(area(p) < 0 ? [...p].reverse() : p));
  const id = RE.uid("f"), w = o.w ?? 6, [sx, sy] = o.sh ?? [0, 0], u = (x, y, a) => `<use href="#${id}"${x || y ? ` x="${r1(x)}" y="${r1(y)}"` : ""} ${a}/>`;
  let s = `<defs><path id="${id}" d="${L.join("")}"/></defs>`;
  if (w > 0) { const st = `fill="none" stroke="${o.ink ?? E.ink}" stroke-width="${r1(w * 2)}" stroke-linejoin="round"`; s += u(0, 0, st) + (o.swell === 0 ? "" : u(w * 0.24, w * 0.26, st)); }
  const has = o.shade || o.inside || o.rim;
  if (!has) return s + u(0, 0, `fill="${col}"`);
  s += `<clipPath id="${id}c"><use href="#${id}"/></clipPath>` + u(0, 0, `fill="${o.shade ?? col}"`) + `<g clip-path="url(#${id}c)">`;
  if (o.shade) s += u(sx, sy, `fill="${col}"`);
  if (o.inside) s += typeof o.inside === "function" ? o.inside(id) : o.inside;
  if (o.rim) { const [rx, ry] = o.rimd ?? [-6, 4]; s += `<path fill-rule="evenodd" transform="translate(${r1(rx)} ${r1(ry)})" d="M-3000-3000H4000V4000H-3000Z${L.join("")}" fill="${o.rim}" opacity="${o.rimo ?? 0.85}"/>`; }
  return s + `</g>`;
}
// local units -> screen: P(list), p([x, y]), w(units)
export function loc({ x = 0, y = 0, k = 1, ang = 0, flip = false } = {}) {
  const c = Math.cos(ang * D) * k, s = Math.sin(ang * D) * k, m = flip ? -1 : 1;
  const p = ([u, v, z]) => { const a = u * m; return z ? [x + a * c - v * s, y + a * s + v * c, 1] : [x + a * c - v * s, y + a * s + v * c]; };
  const P = (L) => L.map(p), T = (L, closed = true) => path(P(L), closed);
  const ov = (cx, cy, rx, ry, n = 8, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * TAU; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  return { p, P, T, ov, k, ang, w: (u) => u * k, ink: Math.min(9, Math.max(3.2, 0.024 * k)) };
}
const C1 = (P) => P.map((p) => [p[0], p[1], 1]);
const whole = (back, front, at) => ({ svg: back + front, back, front, at });

// ---------------------------------------------------------------- print motifs
// the cut-gold peony of the keys: outer petals, inner petals, heart, two leaves; gap = the cloth colour that shows between the petals
export function peony(x, y, r, col = M.gold, gap = M.redD, { rot = 0, leaves = true } = {}) {
  const pet = (a, d, w, h) => { const c = Math.cos(a), s = Math.sin(a), q = (u, v) => [x + (c * u - s * v) * r, y + (s * u + c * v) * r * 0.86]; return path([q(d - h * 0.6, 0), q(d - h * 0.1, -w * 0.72), q(d + h * 0.36, -w * 0.62), q(d + h * 0.3, 0), q(d + h * 0.36, w * 0.62), q(d - h * 0.1, w * 0.72)]); };
  const g = `stroke="${gap}" stroke-width="${r1(Math.max(1, r * 0.055))}" stroke-linejoin="round"`; let s = "";
  if (leaves) for (const a of [2.55, 0.5, 1.6]) { const c = Math.cos(a), q = Math.sin(a); s += fill(path([[x + c * r * 0.6, y + q * r * 0.6, 1], [x + c * r * 1.05 - q * r * 0.2, y + q * r * 1.0 + c * r * 0.2], [x + c * r * 1.5, y + q * r * 1.32, 1], [x + c * r * 1.05 + q * r * 0.2, y + q * r * 1.0 - c * r * 0.2]]), col); }
  let a = ""; for (let i = 0; i < 7; i++) a += pet(rot + i / 7 * TAU, 0.66, 0.42, 0.62); s += `<path d="${a}" fill="${col}" ${g}/>`;
  a = ""; for (let i = 0; i < 5; i++) a += pet(rot + 0.4 + i / 5 * TAU, 0.34, 0.33, 0.5); s += `<path d="${a}" fill="${col}" ${g}/>`;
  return s + `<path d="${pet(rot - 1.5, 0.1, 0.2, 0.34)}${pet(rot + 0.6, 0.08, 0.16, 0.26)}" fill="${col}" ${g}/>`;
}
// a curled cloud: one thick gold brush line with two curls
export function cloud(x, y, r, col = M.gold, flip = 1) {
  const q = (L) => L.map(([u, v]) => [x + u * r * flip, y + v * r]);
  return line(path(q([[-1.5, 0.42], [-0.9, 0.5], [-0.2, 0.44], [0.7, 0.5], [1.5, 0.3]]), false), col, r * 0.2) + line(path(q([[-1.05, 0.44], [-1.15, 0.02], [-0.72, -0.22], [-0.42, 0.06], [-0.66, 0.22]]), false), col, r * 0.18) + line(path(q([[-0.45, 0.05], [-0.38, -0.5], [0.25, -0.66], [0.58, -0.2], [0.3, 0.12], [0.08, -0.08], [0.2, -0.24]]), false), col, r * 0.18) + line(path(q([[0.55, -0.15], [1.0, -0.3], [1.22, 0.05], [0.95, 0.22]]), false), col, r * 0.17);
}
// five-petal blossom
export function plum(x, y, r, col = M.bloPat, heart = M.bloC, rot = 0) {
  let d = ""; for (let i = 0; i < 5; i++) { const a = rot + i / 5 * TAU, c = Math.cos(a), s = Math.sin(a), q = (u, v) => [x + (c * u - s * v) * r, y + (s * u + c * v) * r]; d += path([q(0.05, 0), q(0.45, -0.36), q(0.92, -0.26), q(0.95, 0.24), q(0.48, 0.36)]); }
  return fill(d, col) + (heart ? `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 0.24)}" fill="${heart}"/>` : "");
}

// ---------------------------------------------------------------- ring: a real band in space (axis = dir + yaw), so spin, tilt and a finger through it are the same drawing
export function ring(o = {}) {
  const x = o.x ?? 0, y = o.y ?? 0, R = o.r ?? Math.max(o.min ?? 0, 0.095 * (o.k ?? 300)), ri = R * 0.74, b = R * (o.band ?? 0.4), A = (o.dir ?? 0) * D, Y = (o.yaw ?? 20) * D, w = o.w ?? Math.max(2.4, Math.min(8, R * 0.085));
  let sy = Math.sin(Y), cz = Math.cos(Y); if (cz < 0) { cz = -cz; sy = -sy; }          // the side that faces us
  const ax = [Math.cos(A) * sy, Math.sin(A) * sy], e1 = [-Math.sin(A), Math.cos(A)], e2 = [-Math.cos(A) * cz, -Math.sin(A) * cz], z2 = sy;   // e2 . z = sy
  const at = (th, r, h) => [x + r * (Math.cos(th) * e1[0] + Math.sin(th) * e2[0]) + h * ax[0], y + r * (Math.cos(th) * e1[1] + Math.sin(th) * e2[1]) + h * ax[1]];
  const N = 10, arc = (a0, a1, r, h) => Array.from({ length: N + 1 }, (_, i) => at(lerp(a0, a1, i / N), r, h)), cut = (L) => L.map((p, i) => i === 0 || i === L.length - 1 ? [p[0], p[1], 1] : p);
  const near = z2 >= 0 ? [0, Math.PI] : [Math.PI, TAU], far = z2 >= 0 ? [Math.PI, TAU] : [TAU, TAU + Math.PI], h = b / 2;
  const strip = (S, r) => path([...cut(arc(S[0], S[1], r, h)), ...cut(arc(S[1], S[0], r, -h))]), half = (S) => path([...cut(arc(S[0], S[1], R, h)), ...cut(arc(S[1], S[0], ri, h))]);
  const inkd = (d) => `<path d="${d}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${r1(w * 2)}" stroke-linejoin="round"/>`;
  const out = [strip(near, R), half(near)], bk = [strip(far, ri), half(far)];
  // carved flower on the band at `roll` (0 = e1 side). It rides on the outside; hidden when it is on the far side
  const th = ((o.roll ?? -90) - (o.dir ?? 0) - 90) * D, fl = at(th, R * 1.0, 0), vis = Math.sin(th) * z2, big = R * 0.3; let f = "";
  { const n1 = [fl[0] - x, fl[1] - y], l = Math.hypot(n1[0], n1[1]) || 1; let d = ""; const fa = Math.atan2(n1[1], n1[0]), sq = lerp(0.72, 1, clamp(Math.abs(vis)));
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, u = Math.cos(a) * big * 0.62 * sq, v = Math.sin(a) * big * 0.62, px = fl[0] + Math.cos(fa) * u - Math.sin(fa) * v, py = fl[1] + Math.sin(fa) * u + Math.cos(fa) * v; d += path(Array.from({ length: 6 }, (_, q) => [px + Math.cos(q / 6 * TAU) * big * 0.44, py + Math.sin(q / 6 * TAU) * big * 0.44])); }
    f = inkd(d) + fill(d, E.ring) + `<path d="${d}" fill="none" stroke="${E.ringD}" stroke-width="${r1(Math.max(1, w * 0.4))}"/><circle cx="${r1(fl[0])}" cy="${r1(fl[1])}" r="${r1(big * 0.3)}" fill="${E.ringL}" stroke="${E.ringD}" stroke-width="${r1(Math.max(1, w * 0.35))}"/>`; if (l < 0) f = ""; }
  const lite = (S, r, hh, ww, u0, u1, c, op) => line(path(arc(lerp(S[0], S[1], u0), lerp(S[0], S[1], u1), r, hh), false), c, ww, op);
  const m = clamp(Math.abs(cz) * 1.3), faceC = mix(E.ring, E.ringL, 0.28), inner = E.ringD;
  const bi = inkd(bk[0]) + inkd(bk[1]), fi = inkd(out[0]) + inkd(out[1]);
  let back = fill(bk[0], inner) + fill(bk[1], faceC) + lite(far, (R + ri) / 2, h, R * 0.07 * m, 0.55, 0.9, E.ringL, 0.9);
  let front = fill(out[0], E.ring) + (Math.abs(z2) > 0.12 ? lite(near, R, -h * 0.45, b * 0.3 * Math.abs(z2), 0.04, 0.96, E.ringD, 0.85) + lite(near, R, h * 0.35, b * 0.2 * Math.abs(z2), 0.2, 0.55, E.ringL, 0.95) : "") + fill(out[1], faceC) + lite(near, (R + ri) / 2, h, R * 0.07 * m, 0.12, 0.5, E.ringL, 0.9);
  let fb = ""; if (vis >= -0.02) front += f; else fb = f;
  if (o.glint != null && o.glint > 0 && o.glint < 1) { const g = o.glint, a = lerp(near[0] - 0.5, near[1] + 0.3, g), p = at(a, (R + ri) / 2, h), q = Math.sin(Math.PI * g) * R * 0.62, st = (r, r2) => path([0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const z = i * Math.PI / 4, rr = i % 2 ? r2 : i % 4 === 2 ? r * 0.72 : r; return [p[0] + Math.cos(z) * rr, p[1] + Math.sin(z) * rr, 1]; })); front += fill(st(q * 1.12, q * 0.2), E.ringL) + fill(st(q * 0.75, q * 0.12), E.glint); }
  return { svg: fb + bi + fi + back + front, back: fb + bi + back, front: fi + front, at: { c: [x, y], flower: fl, foot: [x, y + R] }, R };
}

// ---------------------------------------------------------------- envelope
export function envelope(o = {}) {
  const L = loc(o), { P, p, k } = L, w = L.ink, u = clamp(o.open ?? 1), nt = clamp(o.notes ?? 0.6);
  const th = -Math.cos(Math.PI * u);                                  // -1 flap lies on the front .. +1 stands up behind
  const top = -0.40, fh = 0.34 * Math.abs(th) + 0.012, up = th > 0, s = up ? -1 : 1;
  const flap = P([[-0.3, top, 1], [0.3, top, 1], [0.235, top + s * fh * 0.55, 1], [0.1, top + s * fh * 0.96, 1], [-0.1, top + s * fh * 0.96, 1], [-0.235, top + s * fh * 0.55, 1]]);
  const edge = line(path(P([[-0.262, top + s * fh * 0.1, 1], [-0.205, top + s * fh * 0.5, 1], [-0.09, top + s * fh * 0.84, 1], [0.09, top + s * fh * 0.84, 1], [0.205, top + s * fh * 0.5, 1], [0.262, top + s * fh * 0.1, 1]]), false), M.gold, 0.022 * k);
  const flapS = form(flap, up ? M.redD : M.redL, { w, inside: (up ? fill(path(P([[-0.3, top, 1], [0.3, top, 1], [0.2, top - 0.1, 1], [-0.24, top - 0.07, 1]])), M.redDD) : fill(path(P([[0.02, top, 1], [0.3, top, 1], [0.24, top + 0.2, 1], [0.1, top + 0.33, 1]])), M.red)) + (fh > 0.08 ? edge : "") + (!up && fh > 0.2 ? `<circle cx="${r1(p([0, top + 0.24])[0])}" cy="${r1(p([0, top + 0.24])[1])}" r="${r1(0.036 * k)}" fill="${M.gold}" stroke="${M.goldD}" stroke-width="${r1(0.012 * k)}"/>` : "") });
  let back = up ? flapS : "";
  back += form(P([[-0.302, top - 0.004, 1], [0.302, top - 0.004, 1], [0.335, -0.33, 1], [0.33, 0.1, 1], [-0.31, 0.1, 1], [-0.315, -0.33, 1]]), M.redDD, { w });
  if (nt > 0) { // the notes: three plain pale-green and cream sheets, a border and a ring print, no digits
    const N = [[-0.13, 0.03, -5, "#b9c79a"], [0.09, 0.0, 6, "#d8cfa8"], [-0.02, 0.06, 1, "#a9bd92"]];
    for (const [i, [nx, ny, a, c0]] of N.entries()) { const c = mix(c0, M.paperS, 0.25), q = loc({ x: p([nx, -0.30 - 0.17 * nt + ny])[0], y: p([nx, -0.30 - 0.17 * nt + ny])[1], k, ang: (o.ang ?? 0) + a }), bw = 0.125;
      back += form(q.P([[-bw, 0, 1], [bw, 0.004, 1], [bw, 0.4, 1], [-bw, 0.4, 1]]), c, { w: w * 0.7, inside: line(path(q.P([[-bw + 0.025, 0.4, 1], [-bw + 0.025, 0.028, 1], [bw - 0.025, 0.03, 1], [bw - 0.025, 0.4, 1]]), false), mix(c, "#3f5a44", 0.6), 0.009 * k) + `<circle cx="${r1(q.p([0, 0.13])[0])}" cy="${r1(q.p([0, 0.13])[1])}" r="${r1(0.045 * k)}" fill="none" stroke="${mix(c, "#3f5a44", 0.6)}" stroke-width="${r1(0.012 * k)}"/>` + (i === 2 ? "" : fill(path(q.P([[bw * 0.4, 0, 1], [bw, 0, 1], [bw, 0.4, 1], [bw * 0.7, 0.4, 1]])), mix(c, E.ink, 0.25), 0.6)) }); } }
  const rp = p([0.12, -0.33 - 0.10 * (o.ringUp ?? 0.7)]);
  if (o.hair) back += hairLock({ x: p([-0.2, -0.43])[0], y: p([-0.2, -0.43])[1], k: k * 0.62, ang: (o.ang ?? 0) - 28, len: 0.5, t: o.t }).svg;
  if (o.ring) back += ring({ x: rp[0], y: rp[1], k, r: o.ringR, yaw: 24, dir: 20 + (o.ang ?? 0), glint: o.glint }).svg;
  // front panel: fat (sides bulge), its upper edge dips a little so we look in
  const F = P([[-0.312, -0.335, 1], [-0.12, -0.315], [0.12, -0.315], [0.332, -0.335, 1], [0.35, 0.0], [0.325, 0.42, 1], [0, 0.435], [-0.31, 0.42, 1], [-0.33, 0.0]]);
  const gold = line(path(P([[-0.262, 0.44, 1], [-0.272, -0.2, 1], [-0.17, -0.268, 1], [0.19, -0.268, 1], [0.285, -0.2, 1], [0.278, 0.44, 1]]), false), M.gold, 0.026 * k) + line(path(P([[-0.262, 0.372, 1], [0.28, 0.372, 1]]), false), M.gold, 0.026 * k);
  const pc = p([0.0, 0.075]);
  let front = form(F, M.red, { w, inside: fill(path(P([[0.36, -0.36, 1], [0.36, 0.45, 1], [-0.22, 0.45, 1], [0.1, 0.12, 1], [0.26, -0.18, 1]])), M.redD, 0.85) + fill(path(P([[-0.35, -0.36, 1], [-0.2, -0.36, 1], [-0.31, 0.3, 1], [-0.35, 0.3, 1]])), M.redL, 0.8) + gold + (o.print === false ? "" : peony(pc[0], pc[1], 0.155 * k, M.gold, M.redD, { rot: (o.ang ?? 0) * D })) });
  if (!up) front += flapS;
  return whole(back, front, { mouth: p([0, -0.34]), gripL: p([-0.31, 0.1]), gripR: p([0.34, 0.1]), bottom: p([0, 0.43]), flap: p([0, top + s * fh]), ring: rp });
}

// ---------------------------------------------------------------- lock of hair
export function hairLock(o = {}) {
  const L = loc(o), { p, k } = L, w = Math.max(3, L.ink * 0.8), len = o.len ?? 0.95, sw = o.swing ?? 0, br = Math.sin(TAU * (o.t ?? 0) / 3.1) * 1.6, tk = o.thick ?? 1;
  // centre line: hangs, bends more toward the tip
  const c = []; let a = 90 + (o.lean ?? 0), q = [0, -0.02]; const n = 9; for (let i = 0; i <= n; i++) { c.push(q); a += (-(sw * 0.24) + br * 0.3 + (i > 5 ? 2.5 : -1.2)) * 1; q = [q[0] + Math.cos(a * D) * len / n, q[1] + Math.sin(a * D) * len / n]; }
  const wd = (s) => tk * (s < 0.1 ? lerp(0.052, 0.036, s / 0.1) : s < 0.4 ? lerp(0.036, 0.085, ease((s - 0.1) / 0.3)) : lerp(0.085, 0.012, ((s - 0.4) / 0.6) ** 1.35));
  const nor = (i) => { const a0 = c[Math.max(0, i - 1)], b = c[Math.min(n, i + 1)], l = Math.hypot(b[0] - a0[0], b[1] - a0[1]); return [-(b[1] - a0[1]) / l, (b[0] - a0[0]) / l]; };
  const off = (f, i0, i1) => c.slice(i0, i1 + 1).map((z, j) => { const i = i0 + j, m = nor(i), h = wd(i / n) * f; return p([z[0] + m[0] * h, z[1] + m[1] * h]); });
  const stray = (i0, f, d) => { const b = off(f, i0, n - 1), m = nor(n), t = p([c[n][0] + m[0] * d + m[1] * Math.abs(d) * -0.4, c[n][1] + m[1] * d + m[0] * Math.abs(d) * 0.4]); return tubePts(sample([...b, t], 2), (s) => k * lerp(0.022, 0.003, s) * tk); };
  let s = form([tubePts(c.map(p), (z) => wd(z) * k), stray(5, 0.75, 0.05), stray(5, -0.75, -0.055)], M.hair, { w, inside: taperLine(off(0.42, 2, 7), 0.026 * k * tk, { col: M.sheen, b: 0.6 }) + taperLine(off(-0.12, 3, 8), 0.014 * k * tk, { col: M.sheen, b: 0.6 }) + taperLine(off(-0.62, 2, 5), 0.014 * k * tk, { col: M.sheen, b: 0.6 }) });
  const T = c[1], m = nor(1), tw = 0.05 * tk, at = (h, dy) => p([T[0] + m[0] * h + m[1] * dy, T[1] + m[1] * h - m[0] * dy]);
  if (o.thread !== false) { const tail = (d, dx) => sample([at(-tw, 0.0), at(-tw - 0.05 - dx, -0.05), at(-tw - 0.045 - dx * 2 + sw * 0.002, -0.05 - d)], 3);
    for (const [d, dx] of [[0.15, 0.0], [0.1, 0.03]]) s += line(path(tail(d, dx), false), E.ink, 0.034 * k) + line(path(tail(d, dx), false), M.red, 0.018 * k);
    s += form([at(-tw, 0.034), at(0, 0.026), at(tw, 0.034), at(tw * 1.12, 0), at(tw, -0.034), at(0, -0.042), at(-tw, -0.034), at(-tw * 1.12, 0)], M.red, { w: w * 0.7, inside: [0.012, -0.012].map((d) => line(path([at(-tw * 1.2, d + 0.004), at(0, d - 0.006), at(tw * 1.2, d + 0.004)], false), M.redD, 0.008 * k)).join("") }); }
  return whole("", s, { tie: at(0, 0), tip: p(c[n]) });
}

// ---------------------------------------------------------------- lamp, flame, smoke
export function flame(o = {}) {
  const k = o.k ?? 300, t = o.t ?? 0, lit = clamp(o.lit ?? 1), dip = clamp(o.dip ?? 0); if (lit <= 0.02) return whole("", "", { tip: [o.x, o.y] });
  const h = (0.29 + 0.014 * Math.sin(t * 7.1) + 0.009 * Math.sin(t * 17.3 + 1)) * lit * (1 - 0.5 * dip), b = 0.066 * (1 + 0.04 * Math.sin(t * 9.7)) * (0.55 + 0.45 * lit) * (1 + 0.15 * dip), wd = (o.wind ?? 0) * 0.12 + 0.012 * Math.sin(t * 5.3) + 0.006 * Math.sin(t * 13.1);
  const L = loc({ ...o, ang: 0 }), F = (q, dy) => L.P([[0, -h * q + dy, 1], [wd * -0.2 + b * 0.5 * q, -h * 0.55 * q + dy], [b * q, -h * 0.24 * q + dy], [b * 0.6 * q, -0.002 + dy], [0, 0.012 + dy], [-b * 0.6 * q, -0.002 + dy], [-b * q, -h * 0.24 * q + dy], [-b * 0.42 * q + wd * 0.2, -h * 0.55 * q + dy]].map(([x, y, c]) => { const u = clamp(-y / 0.3), z = [x + wd * u * u * 2, y]; return c ? [...z, 1] : z; }));
  return whole("", fill(path(F(1, 0)), E.flame) + fill(path(F(0.7, -0.004)), mix(E.flame, E.flameCore, 0.6)) + fill(path(F(0.44, -0.006)), "#fffdf0"), { tip: L.p([wd, -h]), mid: L.p([0, -h * 0.45]) });
}
export function smoke(o = {}) {
  const u = clamp(o.u ?? 0.5), t = o.t ?? 0, L = loc({ ...o, ang: 0 }), H = lerp(0.25, 1.15, ease(u * 1.3)), a = Math.min(1, u * 6) * (1 - ss(0.72, 1, u)); if (a <= 0.01) return whole("", "", {});
  const C = Array.from({ length: 9 }, (_, i) => { const s = i / 8; return [Math.sin(s * 6.2 - t * 1.9) * 0.12 * s ** 0.8 + s * 0.06, -H * s - 0.02 - u * 0.12]; });
  return whole("", fill(path(tubePts(L.P(C), (s) => L.k * (0.008 + 0.028 * Math.sin(Math.PI * Math.min(1, s * 1.05)) ** 0.8 + 0.004), { root: true })), E.smoke, 0.5 * a), {});
}
export function oilLamp(o = {}) {
  const L = loc({ ...o, ang: (o.ang ?? 0) + (o.tilt ?? 0) }), { P, p, k } = L, w = L.ink, out = clamp(o.out ?? 0), lit = 1 - ss(0, 0.35, out), dip = clamp(o.dip ?? 0), t = o.t ?? 0, B = E.brass, Bd = E.brassD, Bl = E.brassL, gl = (o.glow ?? 1) * lit * (1 - 0.35 * dip) * (1 + 0.03 * Math.sin(t * 7.1));
  const at = { flame: p([0, -0.60]), top: p([0, -1.07]), knob: p([-0.2, -0.445]), grip: p([0, -0.2]), foot: [o.x ?? 0, o.y ?? 0] };
  let back = "";
  if (gl > 0.02) { const id = RE.uid("g"), R = 1.0 * k; back = `<radialGradient id="${id}"><stop offset="0" stop-color="${E.flame}" stop-opacity="${r1(gl * 8) / 10}"/><stop offset=".35" stop-color="${E.halo}" stop-opacity="${Math.round(gl * 42) / 100}"/><stop offset="1" stop-color="${E.halo}" stop-opacity="0"/></radialGradient><circle cx="${r1(at.flame[0])}" cy="${r1(at.flame[1])}" r="${r1(R)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; }
  // glass: tall chimney with a belly
  const G = P([[-0.095, -1.06, 1], [-0.088, -0.93], [-0.135, -0.80], [-0.17, -0.69], [-0.15, -0.575], [-0.095, -0.5, 1], [0.095, -0.5, 1], [0.15, -0.575], [0.17, -0.69], [0.135, -0.80], [0.088, -0.93], [0.095, -1.06, 1]]);
  const gd = path(G); let s = "";
  s += fill(gd, lit > 0 ? mix(E.halo, E.glass, 0.45) : mix(M.night2, M.wallD, 0.4), lit > 0 ? 0.28 + 0.34 * gl : 0.35);
  s += form(P([[-0.03, -0.5, 1], [-0.028, -0.6, 1], [0.028, -0.6, 1], [0.03, -0.5, 1]]), Bd, { w: w * 0.6 });
  const f = p([0, -0.6]); s += flame({ x: f[0], y: f[1], k: k * 1.0, t, dip, lit, wind: (o.wind ?? 0) }).svg;
  s += line(path(P([[-0.125, -0.79], [-0.147, -0.69], [-0.125, -0.58]]), false), "#fff4d8", 0.022 * k, 0.75) + line(path(P([[-0.062, -1.02], [-0.06, -0.93]]), false), "#fff4d8", 0.018 * k, 0.7) + line(path(P([[0.142, -0.72], [0.14, -0.64]]), false), "#fff4d8", 0.014 * k, 0.55);
  s += line(gd, E.ink, w) + form(L.P(L.ov(0, -1.06, 0.1, 0.022, 10)), mix(E.glass, M.wallD, 0.45), { w: w * 0.75 });
  // brass: collar with the wheel, neck, round tank, foot
  const tone = (x0, x1, y0, y1, c, op) => fill(path(P([[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]])), c, op), shine = tone(-0.3, -0.07, -0.6, 0.05, mix(B, Bd, 0.55)) + tone(0.1, 0.3, -0.6, 0.05, Bd) + tone(-0.045, 0.012, -0.6, 0.05, Bl, 0.8);
  s += form(P([[-0.1, -0.445, 1], [-0.235, -0.448, 1], [-0.235, -0.462, 1], [-0.1, -0.462, 1]]), Bd, { w: w * 0.7 }) + form(P([[-0.21, -0.42, 1], [-0.262, -0.41, 1], [-0.283, -0.455, 1], [-0.262, -0.5, 1], [-0.21, -0.49, 1]]), B, { w: w * 0.8, shade: Bd, sh: [-0.02 * k, -0.015 * k] });
  s += form(P([[-0.09, -0.50, 1], [0.09, -0.50, 1], [0.085, -0.34, 1], [-0.085, -0.34, 1]]), B, { w, inside: shine }) + form(P([[-0.135, -0.525], [-0.13, -0.545], [0, -0.55], [0.13, -0.545], [0.135, -0.525], [0.125, -0.497], [0, -0.492], [-0.125, -0.497]]), B, { w: w * 0.9, inside: shine });
  s += form(P([[-0.09, -0.36, 1], [0.09, -0.36, 1], [0.17, -0.315], [0.225, -0.22], [0.232, -0.1], [0.215, -0.045, 1], [-0.215, -0.045, 1], [-0.232, -0.1], [-0.225, -0.22], [-0.17, -0.315]]), B, { w, inside: shine + line(path(P([[-0.24, -0.255], [0, -0.24], [0.24, -0.255]]), false), Bd, 0.012 * k) });
  s += form(P([[-0.21, -0.055, 1], [0.21, -0.055, 1], [0.25, 0, 1], [0, 0.012], [-0.25, 0, 1]]), B, { w, inside: shine });
  if (out > 0.25) { const q = at.top; s += smoke({ x: q[0], y: q[1], k, t, u: (out - 0.25) / 0.75 }).svg; }
  return whole(back, s, at);
}

// ---------------------------------------------------------------- bowl of rice
export function bowl(o = {}) {
  const L = loc(o), { P, p, k } = L, w = L.ink; let s = "";
  if (o.rice !== false) { const bump = []; for (let i = 0; i <= 11; i++) { const a = Math.PI * (1 - i / 11), r = 1 + (i % 2 ? 0.055 : -0.03) + jit(i + 3, 0.02); bump.push([Math.cos(a) * 0.175 * r, -0.268 - Math.sin(a) * 0.115 * r]); } let g = ""; for (let i = 0; i < 26; i++) { const a = p([jit(i * 3 + 1, 0.15), -0.36 + hash(i * 5 + 2) * 0.1]), an = jit(i + 9, 1.4); g += `M${r1(a[0])} ${r1(a[1])}l${r1(Math.cos(an) * 0.022 * k)} ${r1(Math.sin(an) * 0.022 * k)}`; }
    s += form(P(L.ov(0, -0.282, 0.262, 0.05, 12)), mix(M.bowl, E.ink, 0.35), { w }) + form(P([...bump, [0.2, -0.23], [0, -0.21], [-0.2, -0.23]]), M.rice, { w: w * 0.7, shade: mix(M.rice, M.crateD, 0.3), sh: [-0.02 * k, -0.02 * k], inside: line(g, mix(M.rice, M.crateD, 0.38), 0.009 * k) }); }
  else s += form(P(L.ov(0, -0.282, 0.262, 0.05, 12)), mix(M.bowl, E.ink, 0.2), { w });
  s += form(P([[-0.115, -0.05, 1], [0.115, -0.05, 1], [0.12, 0, 1], [0, 0.01], [-0.12, 0, 1]]), M.bowl, { w, inside: fill(path(P([[0.02, -0.06, 1], [0.2, -0.06, 1], [0.2, 0.05, 1], [0.03, 0.05, 1]])), mix(M.bowl, E.ink, 0.28)) });
  let arcs = ""; for (let i = -2; i <= 2; i++) { const cx = i * 0.125, sq = 1 - Math.abs(i) * 0.08; arcs += line(path(P([[cx - 0.066 * sq, -0.055], [cx - 0.045 * sq, -0.135], [cx, -0.165], [cx + 0.045 * sq, -0.135], [cx + 0.066 * sq, -0.055]]), false), M.bowl, 0.015 * k); const c = p([cx, -0.075]); arcs += plum(c[0], c[1] - 0.006 * k, 0.034 * k, M.gold, null, -Math.PI / 2); }
  s += form(P([[-0.265, -0.282, 1], [0, -0.232], [0.265, -0.282, 1], [0.245, -0.17], [0.16, -0.055], [0.1, -0.035, 1], [-0.1, -0.035, 1], [-0.16, -0.055], [-0.245, -0.17]]), M.bowlPat, { w, inside: arcs + fill(path(P([[0.13, -0.3, 1], [0.3, -0.3, 1], [0.3, 0, 1], [-0.02, 0, 1], [0.12, -0.1]])), E.ink, 0.2) + line(path(P([[-0.265, -0.272], [0, -0.222], [0.265, -0.272]]), false), M.bowl, 0.03 * k) });
  if (o.chop) s += form(P([[-0.4, -0.262, 1], [0.34, -0.33, 1], [0.34, -0.314, 1], [-0.4, -0.24, 1]]), M.tableLit, { w: w * 0.6 });
  return whole("", s, { rim: p([0, -0.28]), l: p([-0.25, -0.2]), r: p([0.25, -0.2]) });
}

// ---------------------------------------------------------------- paper house. burn: a jagged front eats up from the lower right
export function paperHouse(o = {}) {
  const u = clamp(o.burn ?? 0), t = o.t ?? 0, L = loc({ ...o, ang: (o.ang ?? 0) - u * 5 }), k = L.k, w = L.ink, lean = u * u * 0.16, curl = (p) => { const h = clamp(-p[1] / 0.8); return [p[0] - lean * h * h, p[1] + lean * 0.3 * h, ...(p[2] ? [1] : [])]; }, P = (Q) => L.P(Q.map(curl)), p = (q) => L.p(curl(q)), poly = (Q) => P(C1(Q));
  let s = "";
  const wall = poly([[-0.33, 0], [-0.33, -0.36], [0.33, -0.36], [0.33, 0]]);
  let win = ""; for (const x of [-0.235, 0.235]) { win += form(poly([[x - 0.058, -0.285], [x + 0.058, -0.285], [x + 0.058, -0.15], [x - 0.058, -0.15]]), M.paperL, { w: w * 0.6 }) + line(path(poly([[x, -0.285], [x, -0.15]]), false) + path(poly([[x - 0.058, -0.217], [x + 0.058, -0.217]]), false), M.red, 0.012 * k); }
  s += form(wall, M.paper, { w, inside: fill(path(poly([[0.12, -0.4], [0.4, -0.4], [0.4, 0], [0.2, 0]])), M.paperS) + line(path(poly([[-0.14, -0.36], [-0.15, 0]]), false) + path(poly([[0.14, -0.36], [0.15, 0]]), false), M.crease, 0.007 * k) + win });
  s += form(poly([[-0.095, 0], [-0.095, -0.27], [0.095, -0.27], [0.095, 0]]), M.red, { w: w * 0.8, inside: line(path(poly([[0, -0.27], [0, 0]]), false), M.redDD, 0.012 * k) + line(path(poly([[-0.07, 0.02], [-0.07, -0.245], [0.07, -0.245], [0.07, 0.02]]), false), M.gold, 0.014 * k) });
  for (const x of [-0.31, 0.31]) s += form(poly([[x - 0.026, 0], [x - 0.026, -0.36], [x + 0.026, -0.36], [x + 0.026, 0]]), M.redD, { w: w * 0.7 });
  s += form(poly([[-0.4, 0.045], [-0.38, -0.01], [0.38, -0.01], [0.4, 0.045]]), M.gold, { w: w * 0.8, shade: M.goldD, sh: [-0.02 * k, -0.02 * k] });
  const roof = P([[-0.47, -0.405, 1], [-0.4, -0.36], [-0.32, -0.335, 1], [0.32, -0.335, 1], [0.4, -0.36], [0.47, -0.405, 1], [0.33, -0.5], [0.24, -0.655, 1], [-0.24, -0.655, 1], [-0.33, -0.5]]);
  let tiles = ""; for (let i = -4; i <= 4; i++) tiles += line(path(P([[i * 0.055, -0.65], [i * 0.066, -0.5], [i * 0.082, -0.33]]), false), M.redD, 0.012 * k);
  s += form(roof, M.red, { w, inside: tiles + fill(path(P([[0.14, -0.7, 1], [0.5, -0.7, 1], [0.5, -0.3, 1], [0.24, -0.3, 1]])), M.redD, 0.5) + line(path(P([[-0.47, -0.392], [-0.4, -0.352], [-0.32, -0.35], [0.32, -0.35], [0.4, -0.352], [0.47, -0.392]]), false), M.gold, 0.026 * k) });
  s += form(P([[-0.31, -0.7, 1], [-0.25, -0.645, 1], [0.25, -0.645, 1], [0.31, -0.7, 1], [0.24, -0.688], [0, -0.692], [-0.24, -0.688]]), M.gold, { w: w * 0.8 }) + form(P([[0, -0.76], [0.04, -0.72], [0, -0.685], [-0.04, -0.72]]), M.gold, { w: w * 0.7 });
  if (u > 0.004) { // the ONE burning edge of the film (re-paper): a front from the lower right to the upper left
    const n = 9, d = lerp(0.62, -0.6, u), F = Array.from({ length: n }, (_, i) => { const v = lerp(-0.95, 0.95, i / (n - 1)), e = d + jit(i * 7 + 3, 0.035) + 0.05 * Math.sin(v * 5 + u * 5); return L.p([e * 0.82 + v * 0.57, -0.36 + e * 0.57 - v * 0.82]); });
    s = PA.burnAway({ svg: s, line: F, side: L.p([-2, -1.8]), t, k: k * 0.8, seed: 5, flames: 0.9, sparks: 5 });
  }
  return whole("", s, { roof: p([0, -0.72]), door: p([0, -0.14]) });
}

// ---------------------------------------------------------------- small red paper shoes
export function shoes(o = {}) {
  const L = loc(o), w = L.ink * 0.85, k = L.k, one = (dx, dy, sc) => { const Q = (A) => L.P(A.map(([x, y, c]) => c ? [dx + x * sc, dy + y * sc, 1] : [dx + x * sc, dy + y * sc]));
    let s = form(Q([[-0.165, -0.135], [-0.08, -0.155], [0.02, -0.12], [0.03, -0.1], [-0.07, -0.085], [-0.16, -0.1]]), M.redDD, { w });
    s += form(Q([[-0.17, -0.14, 1], [-0.185, -0.06], [-0.175, -0.01, 1], [0.12, -0.01, 1], [0.185, -0.03], [0.2, -0.085], [0.17, -0.11], [0.1, -0.095], [0.035, -0.115, 1], [-0.05, -0.075], [-0.13, -0.09]]), M.red, { w, shade: M.redD, sh: [-0.01 * k, -0.03 * k], inside: line(path(Q([[-0.17, -0.128], [-0.05, -0.062], [0.045, -0.104]]), false), M.gold, 0.016 * k) });
    const c = Q([[0.115, -0.062]])[0]; s += plum(c[0], c[1], 0.034 * k * sc, M.gold, M.redD) + form(Q([[-0.18, -0.018, 1], [0.13, -0.018, 1], [0.185, -0.03], [0.17, 0.004], [0.12, 0.012, 1], [-0.18, 0.012, 1]]), M.paperL, { w: w * 0.8 }); return s; };
  const g = o.gap ?? 1; return whole("", o.one ? one(0, 0, 1) : one(0.05 * g, -0.055 * g, 0.94) + one(-0.045 * g, 0.012, 1), { hold: L.p([-0.12, -0.11]) });
}

// ---------------------------------------------------------------- clay fire bowl
export function fireBowl(o = {}) {
  const L = loc(o), { P, p, k } = L, w = L.ink, t = o.t ?? 0, f = clamp(o.fire ?? 1), c = mix(M.post, "#b4643c", 0.55), cd = mix(c, E.ink, 0.45), cl = mix(c, E.halo, 0.45 * f + 0.1);
  let b = form(P(L.ov(0, -0.36, 0.575, 0.105, 14)), cl, { w }) + form(P(L.ov(0, -0.355, 0.5, 0.078, 14)), mix(E.char, "#6a1f16", 0.4 * f), { w: w * 0.6 });
  let em = ""; for (let i = 0; i < 15; i++) { const a = [jit(i * 3 + 1, 0.42), -0.35 + jit(i * 5 + 2, 0.045)], q = 0.035 + 0.03 * hash(i * 9), g = clamp(f * (0.55 + 0.45 * Math.sin(t * (1.5 + hash(i)) + i * 2))); em += form(P([[a[0] - q, a[1], 1], [a[0] - q * 0.3, a[1] - q * 0.8, 1], [a[0] + q * 0.8, a[1] - q * 0.5, 1], [a[0] + q, a[1] + q * 0.4, 1], [a[0], a[1] + q * 0.6, 1]]), mix(E.char, i % 3 ? "#e8622a" : E.ember, g), { w: Math.max(1.5, w * 0.35), swell: 0 }); }
  if (f > 0.02) { const id = RE.uid("g"), q = p([0, -0.62]); b += `<radialGradient id="${id}"><stop offset="0" stop-color="${E.halo}" stop-opacity="${r1(f * 5) / 10}"/><stop offset="1" stop-color="${E.halo}" stop-opacity="0"/></radialGradient><circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${r1(0.95 * k)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`;
    for (const [i, x] of [-0.36, 0.34, -0.2, 0.18, -0.02].entries()) { const h = f * (1.15 + 0.75 * hash(i + 4)) * (0.88 + 0.16 * Math.sin(t * (5 + i) + i * 2.1)), a = p([x, -0.33 + (i > 1 ? 0.025 : 0)]); const fl = (z, c1) => { const T = loc({ x: a[0], y: a[1], k: k * z }), s1 = Math.sin(t * 4.3 + i * 1.7) * 0.05, s2 = Math.sin(t * 6.1 + i) * 0.04; return fill(path(T.P([[s1 * 1.6 - x * 0.12, -0.42 * h, 1], [0.05 + s1, -0.27 * h], [0.1, -0.2 * h], [0.085 + s2, -0.08 * h], [0.05, 0], [-0.05, 0], [-0.1, -0.09 * h], [-0.07 + s2, -0.2 * h], [-0.02 + s1, -0.3 * h]])), c1); }; b += fl(1.3, "#e8622a") + fl(1, E.flame) + fl(0.55, E.flameCore); } }
  b += em;
  let sp = ""; const S = clamp(o.sparks ?? f); if (S > 0) for (let i = 0; i < 14; i++) { const life = 1.3 + hash(i) * 0.9, v = ((t + hash(i * 3) * 5) / life) % 1; if (hash(i * 11) > S) continue; const a = p([jit(i * 7, 0.34) * (1 - 0.3 * v) + Math.sin(v * 7 + i) * 0.09, -0.45 - v * 1.7]); sp += `<circle cx="${r1(a[0])}" cy="${r1(a[1])}" r="${r1(k * (0.017 - 0.012 * v))}" fill="${v < 0.5 ? E.emberCore : E.ember}"/>`; }
  let fr = form(P([[-0.575, -0.365, 1], [-0.42, -0.29], [0, -0.258], [0.42, -0.29], [0.575, -0.365, 1], [0.56, -0.26], [0.42, -0.09], [0.24, -0.035, 1], [-0.24, -0.035, 1], [-0.42, -0.09], [-0.56, -0.26]]), c, { w, shade: cd, sh: [-0.05 * k, -0.035 * k], inside: line(path(P([[-0.56, -0.235], [0, -0.14], [0.56, -0.235]]), false), cd, 0.018 * k) + [-0.4, -0.2, 0, 0.2, 0.4].map((x) => { const q = p([x, -0.11 - 0.03 * Math.abs(x)]); return line(path(P([[x - 0.05, -0.1 - x * x * 0.3], [x, -0.075 - x * x * 0.3], [x + 0.05, -0.1 - x * x * 0.3]]), false), cl, 0.014 * k, 0.8) + (q ? "" : ""); }).join("") });
  fr += form(P([[-0.585, -0.375], [-0.5, -0.3], [0, -0.245], [0.5, -0.3], [0.585, -0.375], [0.51, -0.335], [0, -0.288], [-0.51, -0.335]]), cl, { w: w * 0.8 }) + form(P([[-0.25, -0.05, 1], [0.25, -0.05, 1], [0.28, 0, 1], [0, 0.015], [-0.28, 0, 1]]), cd, { w });
  return whole(b, fr + sp, { fire: p([0, -0.6]), rimL: p([-0.55, -0.36]), rimR: p([0.55, -0.36]), mouth: p([0, -0.35]) });
}

// ---------------------------------------------------------------- bundle of old notes
export function notes(o = {}) {
  const L = loc(o), { P, p, k } = L, w = L.ink * 0.8, c = mix("#b4c496", M.paperS, 0.3), d = mix(c, "#33513f", 0.65); let s = "";
  s += form(P([[-0.23, 0.03, 1], [0.23, 0.05, 1], [0.235, 0.13, 1], [-0.225, 0.125, 1]]), mix(c, E.ink, 0.3), { w, inside: [0.06, 0.08, 0.1].map((y) => line(path(P([[-0.24, y - 0.005], [0.24, y + 0.012]]), false), M.paperL, 0.008 * k)).join("") });
  s += form(P([[-0.21, -0.13, 1], [0.25, -0.1, 1], [0.23, 0.06, 1], [-0.23, 0.04, 1]]), c, { w, inside: line(path(P([[-0.18, -0.1, 1], [0.215, -0.075, 1], [0.2, 0.03, 1], [-0.2, 0.012, 1]])), d, 0.01 * k) + `<circle cx="${r1(p([0.1, -0.03])[0])}" cy="${r1(p([0.1, -0.03])[1])}" r="${r1(0.038 * k)}" fill="none" stroke="${d}" stroke-width="${r1(0.012 * k)}"/>` + line(path(P([[-0.15, -0.055], [-0.1, -0.075], [-0.06, -0.04], [-0.02, -0.06]]), false), d, 0.01 * k) });
  s += form(P([[-0.03, -0.122, 1], [0.03, -0.118, 1], [0.022, 0.132, 1], [-0.035, 0.13, 1]]), M.paperL, { w: w * 0.7 });
  return whole("", s, { l: p([-0.22, 0]), r: p([0.23, 0]) });
}
