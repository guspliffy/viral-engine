// Movement base: ONE SKELETON IN THE NEW LOOK (23 Dec 2026). A person is a 3-D skeleton (kit/skeleton.mjs) dressed in soft shapes; every angle is drawn from the same joints.
// ============================== USAGE ==============================
//   import { scene, reach, surf, camera } from "./folklore/base/figure.mjs";      people: base/people/*.mjs      moves: base/moves.mjs
//   st = { P: person, pose: kit pose, pos: [X, Y, Z] (hh, world), yaw (deg, + turns the face toward world +x), face: { expr, look, blink, talk }, headYaw (deg, added), t, hands: { L: { pose, to, u, aim, palm }, R } }
//   reach(st, "L" | "R", target [X, Y, Z] world, { pose, aim: [x, y, z] (way the fingers point), palm: [x, y, z] (way the palm looks), swing (deg: elbow 0 = hangs down, 90 = out to the side) })
//      pole: [out, up, front] instead of swing where the arm hangs nearly straight down
//      = the hand's GRIP lands on the target, the arm keeps its length; what cannot be reached is written into st.miss
//   surf(st, h, phi, out)   a point on somebody's body: height h (hh at rest), phi deg round the body (0 front, 90 their left, 180 back), out = hh off the cloth   -> { p, n }
//   cam = camera({ x, y (px of world 0, 0, 0), k (px per hh), yaw, tilt (.12 = we look down a little) })
//   scene([st, ...], [solid, ...], cam) -> { svg, notes }     draws all of them; every arm is cut into pieces and each piece is laid in front of or behind every body, head and thing by its real depth
//      notes = what is wrong: { kind: THROUGH | LAYER, who, text, v }       (checks.mjs adds MISS, SLIDE, FLOOR, POP)
//   solid = { id, z(cam), svg(cam), rings | sign(p, cam) -> 1 in front | -1 behind | 0 not on it + inside(p) -> depth hh }: solids.mjs has table, pot, bowl
// ===================================================================
import { propOf, solve, add, sub, mul, dot, len, unit, Ry, mm, mv, lerp, clamp, D2R } from "../../kit/skeleton.mjs";
import { logArm, logHand, logLeg } from "../../limbs.mjs";
import { softSleeve } from "./soft-sleeve.mjs";
import { INK, uid, resetIds, hand, arm, gripOf, lineW, taperLine, ink, path, mixc, f1 } from "./limbs.mjs";
export { resetIds, lerp, clamp };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const TAU = Math.PI * 2, L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), other = { L: "R", R: "L" }, sdOf = (S) => (S === "L" ? 1 : -1);

// ---------- camera
export function camera(o) {
  const M = Ry(o.yaw ?? 0), tilt = o.tilt ?? 0.12, k = o.k;
  const rot = (w) => mv(M, w), px = (w) => { const q = rot(w); return [o.x + q[0] * k, o.y - q[1] * k + q[2] * k * tilt, q[2]]; }, dir = (v) => { const q = rot(v); return [q[0], -q[1] + q[2] * tilt]; };
  return { ...o, tilt, yaw: o.yaw ?? 0, rot, px, dir, z: (w) => rot(w)[2] };
}

// ---------- the solved figure in the world
export function solved(st) {
  if (st._s && st._k === st.pose) return st._s;
  const P = propOf(st.P.prop), s = solve(st.pose, P), M = Ry(st.yaw ?? 0), W = (p) => add(mv(M, p), st.pos ?? [0, 0, 0]), J = {};
  for (const a in s.J) J[a] = W(s.J[a]);
  st._k = st.pose; return (st._s = { P, J, Rl: mm(M, s.T.Rl), Ru: mm(M, s.T.Ru), Rh: mm(M, s.T.Rh), M, short: s.short });
}
const touch = (st) => { st._s = null; };
const toFig = (st, w) => mv(Ry(-(st.yaw ?? 0)), sub(w, st.pos ?? [0, 0, 0]));

// ---------- rings: a body = ellipses strung on the spine. { c centre, a half width axis, b half depth axis } (world vectors)
function ringAt(s, r) {   // r = { h, w, d, off }
  const { P, J, Rl, Ru } = s, up = r.h - P.hip, low = up <= 0.7;
  const v = clamp((up - 0.45) / 0.5), Rm = low && v <= 0 ? Rl : !low && v >= 1 ? Ru : [0, 1, 2].map((i) => L3(Rl[i], Ru[i], v)), base = low ? add(J.pelvis, mv(Rl, [0, up, 0])) : add(J.waist, mv(Ru, [0, up - 0.7, 0]));
  const lift = low ? 0 : (J.chest[1] - add(J.waist, mv(Ru, [0, P.upper, 0]))[1]) * clamp((up - 0.7) / P.upper);
  return { h: r.h, c: add(add(base, mv(Rm, [0, 0, r.off ?? 0])), [0, lift, 0]), a: mv(Rm, [r.w, 0, 0]), b: mv(Rm, [0, 0, r.d]) };
}
const cat = (T, v) => { const n = T.length - 1, i = Math.min(n - 1, Math.floor(v * n)), u = v * n - i, g = (j) => T[clamp(j, 0, n)], o = {}; for (const q of ["h", "w", "d", "off"]) { const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)].map((r) => r[q] ?? 0); o[q] = 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3); } return o; };
export const smoothRings = (T, n) => Array.from({ length: n }, (_, i) => cat(T, i / (n - 1)));
export function torsoRings(st) { const s = solved(st); return st._t && st._tk === s ? st._t : (st._tk = s, st._t = st.P.rings.map((r) => ringAt(s, r))); }
export function surf(st, h, phi, out = 0) {
  const s = solved(st), T = st.P.rings; let i = 0; while (i < T.length - 2 && T[i + 1].h < h) i++;
  const u = clamp((h - T[i].h) / (T[i + 1].h - T[i].h)), r = {}; for (const q of ["w", "d", "off"]) r[q] = lerp(T[i][q] ?? 0, T[i + 1][q] ?? 0, u);
  const R = ringAt(s, { ...r, h }), f = phi * D2R, wl = len(R.a), dl = len(R.b), n = unit(add(mul(R.a, Math.sin(f) / (wl * wl)), mul(R.b, Math.cos(f) / (dl * dl))));
  return { p: add(add(R.c, add(mul(R.a, Math.sin(f)), mul(R.b, Math.cos(f)))), mul(n, out)), n };
}

// ---------- screen shapes
const N = 34;
const ell = (R, cam, m = N) => { const c = cam.px(R.c), a = cam.dir(R.a), b = cam.dir(R.b), k = cam.k; return Array.from({ length: m }, (_, i) => { const t = TAU * i / m, x = Math.cos(t), y = Math.sin(t); return [c[0] + (a[0] * x + b[0] * y) * k, c[1] + (a[1] * x + b[1] * y) * k]; }); };
const disc = (p, r, cam, m = 20) => { const c = cam.px(p); return Array.from({ length: m }, (_, i) => [c[0] + Math.cos(TAU * i / m) * r * cam.k, c[1] + Math.sin(TAU * i / m) * r * cam.k]); };
export function ellipsoid(c3, a3, b3, u3, cam, m = 24) {   // the outline of a solid egg with three half axes
  const c = cam.px(c3), V = [a3, b3, u3].map((v) => cam.dir(v)), xx = V.reduce((q, v) => q + v[0] * v[0], 0), xy = V.reduce((q, v) => q + v[0] * v[1], 0), yy = V.reduce((q, v) => q + v[1] * v[1], 0), l = Math.sqrt(xx) || 1e-6, g = xy / l, h = Math.sqrt(Math.max(1e-9, yy - g * g)), k = cam.k;
  return Array.from({ length: m }, (_, i) => { const t = TAU * i / m, p = Math.cos(t), q = Math.sin(t); return [c[0] + l * p * k, c[1] + (g * p + h * q) * k]; });
}
export function hull(P) {
  const S = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), h = (L) => { const o = []; for (const p of L) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(p); } o.pop(); return o; };
  return [...h(S), ...h(S.slice().reverse())];
}
const poly = (P) => "M" + P.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + "Z";
export const chainHulls = (E) => E.slice(1).map((e, i) => poly(hull([...E[i], ...e])));
// any number of overlapping shapes become ONE soft form: ink first, then the fills, a hand-cut shadow side, what lies on it (clipped)
export function blob(paths, c, cam, inside = "", o = {}) {
  const id = uid("b"), w = o.w ?? lineW(cam.k), q = (o.sh ?? 0.055) * cam.k, lt = cam.lt ?? 1, sw = w * 0.2;
  return `<clipPath id="${id}c">${paths.map((d) => `<path d="${d}"/>`).join("")}</clipPath><g id="${id}">${paths.map((d) => `<path d="${d}"/>`).join("")}</g>`.replace(`<g id="${id}">`, `<defs><g id="${id}">`) + `</defs><use href="#${id}" fill="${INK}" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/>` + (sw > 0.6 ? `<use href="#${id}" x="${f1(sw)}" y="${f1(sw)}" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" fill="${INK}"/>` : "")
    + `<use href="#${id}" fill="${mixc(c.f, c.d, o.so ?? 0.62)}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${f1(q * lt)}" y="${f1(-q * 0.6)}" fill="${c.f}"/>${inside}</g>`;
}

// ---------- marks on a ring body: phi deg (0 front, + = toward THEIR left), i = ring index (may be broken)
export function skinOfRings(R, cam) {   // R = world rings, ordered along the body
  const X = R.map((r) => { const wl = len(r.a) || 1, dl = len(r.b) || 1, az = cam.z(r.a) / wl / wl, bz = cam.z(r.b) / dl / dl; return { ...r, mid: Math.atan2(az, bz) / D2R }; });
  const at = (i) => { const j = clamp(Math.floor(i), 0, X.length - 2), u = clamp(i - j); return { c: L3(X[j].c, X[j + 1].c, u), a: L3(X[j].a, X[j + 1].a, u), b: L3(X[j].b, X[j + 1].b, u), mid: X[j].mid + (((X[j + 1].mid - X[j].mid + 540) % 360) - 180) * u }; };
  const p3 = (phi, i) => { const r = at(i), f = phi * D2R; return add(r.c, add(mul(r.a, Math.sin(f)), mul(r.b, Math.cos(f)))); };
  const seen = (phi, i) => Math.cos((phi - at(i).mid) * D2R), pt = (phi, i) => cam.px(p3(phi, i)).slice(0, 2);
  // the visible part of phi0..phi1 at ring i, or null
  const span = (a, b, i) => { const m = at(i).mid; if (b - a > 359) return [m - 90, m + 90]; for (const s of [0, 360, -360]) { const lo = Math.max(a, m - 90 + s), hi = Math.min(b, m + 90 + s); if (hi > lo + 0.5) return [lo, hi]; } return null; };
  // a patch between two angles from ring i0 to i1; angles may be functions of v 0..1
  const patch = (a, b, i0, i1, n = 8, min = 0) => {
    const fa = typeof a === "function" ? a : () => a, fb = typeof b === "function" ? b : () => b, A = [], B = [];
    for (let j = 0; j <= n; j++) { const v = j / n, i = lerp(i0, i1, v), s = span(fa(v), fb(v), i); if (!s || s[1] - s[0] < min) continue; A.push(pt(s[0], i)); B.push(pt(s[1], i)); if (j === 0 || j === n) { const M = []; for (let q = 1; q < 6; q++) M.push(pt(lerp(s[0], s[1], q / 6), i)); if (j === 0) A.unshift(...M.reverse()); else B.push(...M.reverse()); } }
    return A.length > 1 && B.length > 1 ? poly([...A, ...B.reverse()]) : "";
  };
  // the same patch as one form made of its rows: stays whole where the body folds (deep crouch, lap), where the outline of patch() would cross itself
  const strip = (a, b, i0, i1, n = 8, cut = false) => {   // cut = leave out the rows inside a fold (marks on the cloth; a form needs them)
    const fa = typeof a === "function" ? a : () => a, fb = typeof b === "function" ? b : () => b, E = [[]], e = 0.6;
    const folded = (f, i) => { const p = (z) => clamp(z, 0, X.length - 1), lo = p(i - e), hi = p(i + e), d = sub(p3(f, hi), p3(f, lo)), c = sub(at(hi).c, at(lo).c); return dot(d, c) < 0.35 * dot(c, c); };
    for (let j = 0; j <= n; j++) { const v = j / n, i = lerp(i0, i1, v), s = span(fa(v), fb(v), i); if (!s) continue; if (cut && folded((s[0] + s[1]) / 2, i)) { E.push([]); continue; } E.at(-1).push(Array.from({ length: 7 }, (_, q) => pt(lerp(s[0], s[1], q / 6), i))); }
    return E.map((q) => (q.length > 1 ? chainHulls(q).join("") : "")).join("");
  };
  const folded = (f, i, e = 0.6) => { const p = (z) => clamp(z, 0, X.length - 1), lo = p(i - e), hi = p(i + e), d = sub(p3(f, hi), p3(f, lo)), c = sub(at(hi).c, at(lo).c); return dot(d, c) < 0.35 * dot(c, c); };
  const line = (L, min = 0.08) => { const o = []; for (const [phi, i] of L) if (seen(phi, i) > min) o.push(pt(phi, i)); return o.length > 1 ? o : null; };
  return { at, p3, pt, seen, span, patch, strip, line, folded, n: R.length - 1 };
}
// checks of a cloth: long bars at fixed angles, cross bars at fixed heights
export function plaid(S, col, o = {}) {
  let a = "", b = ""; const nu = o.nu ?? 12, nv = o.nv ?? 9;
  for (let q = 0; q < nu; q++) { const f = -180 + 360 * (q + 0.25) / nu; a += S.patch(f, f + 180 / nu, 0, S.n, 9); }
  for (let q = 0; q < nv; q++) { const i = S.n * (q + 0.2) / nv; b += S.patch(-180, 180, i, i + S.n * 0.5 / nv, 1); }
  return `<path d="${a}" fill="${col}" opacity=".5"/><path d="${b}" fill="${col}" opacity=".5"/>`;
}
export function plaidArm(col, k) { return ({ C, H }) => {
  const n = C.length, at = (i, v) => { const j = Math.min(n - 2, Math.floor(i)), u = i - j, p = L3(C[j], C[j + 1], u), a = Math.atan2(C[j + 1][1] - C[j][1], C[j + 1][0] - C[j][0]), h = H(i / (n - 1)) * v; return [p[0] - Math.sin(a) * h, p[1] + Math.cos(a) * h]; };
  const S = [0]; for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1])); const T = S[n - 1], idx = (s) => { let j = 0; while (j < n - 2 && S[j + 1] < s) j++; return Math.min(n - 1.001, j + clamp((s - S[j]) / ((S[j + 1] - S[j]) || 1))); };
  let a = "", b = ""; for (const [u, v] of [[-0.78, -0.3], [0.18, 0.66]]) { const A = [], B = []; for (let i = 0; i < n - 1; i += 1) { A.push(at(i, u)); B.push(at(i, v)); } a += poly([...A, ...B.reverse()]); }
  const per = 0.2 * k; for (let s = T; s > 0; s -= per) { const i = idx(s), j = idx(Math.max(0, s - per * 0.5)); b += poly([at(i, -1.1), at(i, 0), at(i, 1.1), at(j, 1.1), at(j, 0), at(j, -1.1)]); }
  return `<path d="${a}" fill="${col}" opacity=".5"/><path d="${b}" fill="${col}" opacity=".5"/>`;
}; }

// ---------- hands and arms
const HAND0 = { pose: "relax" };
export function reach(st, S, target, o = {}) {
  const s = solved(st), P = s.P, sd = sdOf(S), hl = st.P.handLen, sh = s.J["shoulder" + S];
  const aim = unit(o.aim ?? unit(sub(target, sh))), g = gripOf(o.pose ?? "relax", o), palm = o.palm ? unit(o.palm) : null;
  let th = palm ? mul(cross(palm, aim), sd) : [0, 1, 0]; if (len(th) < 1e-3) th = [0, 1, 0]; th = unit(th);
  const wr = add(add(target, mul(aim, -g[0] * hl)), mul(th, g[1] * hl)), f = toFig(st, wr), shF = toFig(st, sh), ax = unit(sub(f, shF));
  // the elbow swings round the line shoulder - wrist: 0 = as gravity has it (down, a little back), + = away from the body
  // o.pole = [out, up, front] names the way the elbow points instead: use it where the arm hangs almost straight down and gravity cannot decide
  const way = (q) => { if (q.pole) { const v = [sd * q.pole[0], q.pole[1], q.pole[2]], p = sub(v, mul(ax, dot(v, ax))); return len(p) < 1e-3 ? [0, 0, -1] : unit(p); } let dn = sub([0, -1, -0.35], mul(ax, dot([0, -1, -0.35], ax))); if (len(dn) < 1e-3) dn = [0, 0, -1]; dn = unit(dn); const side = cross(ax, dn), sg = clamp(dot(side, [sd, 0, 0]) / 0.3, -1, 1), w = (q.swing ?? 0) * D2R; return add(mul(dn, Math.cos(w)), mul(side, sg * Math.sin(w))); };
  const pole = add(add(shF, mul(ax, 0.5)), mul(o.mix ? unit(L3(way(o.mix[0]), way(o.mix[1]), o.mix[2])) : way(o), 3));
  st.pose = { ...st.pose, hands: { ...(st.pose.hands ?? {}), [S]: { at: f, elbow: pole } } }; touch(st);
  st.hands = { ...(st.hands ?? {}), [S]: { pose: o.pose ?? "relax", to: o.to, u: o.u, aim, palm, thumb: th, target, touching: o.touching !== false, side: o.side } };
  const miss = Math.hypot(...sub(solved(st).J["wrist" + S], wr)); st.miss = { ...(st.miss ?? {}), [S]: miss }; return st;
}
// a hand that wants to go further than its arm is long stops where the arm ends (soft = part of the full length it may use)
export function within(st, S, r, soft = 0.985) {
  const s = solved(st), sd = sdOf(S), hl = st.P.handLen, g = gripOf(r.pose ?? "relax", r), aim = unit(r.aim), th = r.palm ? unit(mul(cross(unit(r.palm), aim), sd)) : [0, 1, 0], wr = add(add(r.p, mul(aim, -g[0] * hl)), mul(th, g[1] * hl)), d = sub(wr, s.J["shoulder" + S]), l = len(d), m = (s.P.ua + s.P.fa) * soft;
  const k = 0.88 * m, q = l > k ? k + (m - k) * Math.tanh((l - k) / (m - k)) : l;   // softly, so the elbow does not snap
  return q < l ? { ...r, p: add(r.p, mul(d, q / l - 1)) } : r;
}
// a forearm that points at us or away from us, or lies folded on the upper arm: two soft pieces, the nearer one on top, so nothing crumples at the elbow
function foldedSleeve(q) {
  if (q.A.soft) { const { k, cam, a3, e3, w3, sh, el, wr, A, st, S, root, face, toward } = q, c = A.cloth(st), hp = unit(sub(w3, e3)), O = { A, st, S, k, cam, sh, el, root, face, behind: q.behind };   // the soft sleeve: soft-sleeve.mjs
    return softSleeve({ k, sh, el, wr, widths: A.widths, cloth: c, lt: cam.lt ?? 1, under: !toward, handTop: false, overSleeve: overSleeve(O), upper: (o) => arm({ k, cloth: c, root, face, inside: (z) => (A.inside ? A.inside({ ...z, S, st, k, upper: true }) : ""), lt: cam.lt ?? 1, behind: q.behind, ...o }), foreInside: A.foreInside ? (z) => A.foreInside({ ...z, S, st }) : null }); }
  const { k, cam, a3, e3, w3, sh, el, wr, A, st, S, root, face, toward } = q, w = lineW(k), c = A.cloth(st), ws = A.widths, rE = (ws[1] + ws[2]) / 2, ins = (z) => (A.inside ? A.inside({ ...z, S, st, k, upper: true }) : "");
  const u2 = [el[0] - sh[0], el[1] - sh[1]], ul = Math.hypot(...u2) || 1, u = [u2[0] / ul, u2[1] / ul], f2 = [wr[0] - el[0], wr[1] - el[1]], fl = Math.hypot(...f2) || 1, f = [f2[0] / fl, f2[1] / fl];
  const U = arm({ from: sh, to: el, elbow: [(sh[0] + el[0]) / 2, (sh[1] + el[1]) / 2], k, widths: [ws[0], lerp(ws[0], ws[1], 0.6), rE, rE], cloth: c, root, face, inside: ins, lt: cam.lt ?? 1, cuff: 0, behind: q.behind }); U.svg += overSleeve(q);
  const m = 7, C = Array.from({ length: m }, (_, i) => [lerp(el[0], wr[0], i / (m - 1)), lerp(el[1], wr[1], i / (m - 1))]), H = (s) => lerp(rE, ws[3], s) * k - w / 2, E = C.map((p, i) => Array.from({ length: 24 }, (_, j) => [p[0] + Math.cos(TAU * j / 24) * H(i / (m - 1)), p[1] + Math.sin(TAU * j / 24) * H(i / (m - 1))]));
  const fore = (lw) => blob(chainHulls([E[0], E[3], E[6]]), c, cam, A.foreInside ? A.foreInside({ C: [[el[0] - f[0] * rE * k, el[1] - f[1] * rE * k], ...C], H, S, st, k }) : "", { sh: 0.05, w: lw });
  // the cuff: a real ring round the wrist
  const ax = unit(sub(w3, e3)), x = unit(len(cross(ax, [0, 1, 0])) > 0.1 ? cross(ax, [0, 1, 0]) : [1, 0, 0]), y = unit(cross(ax, x)), ring = (v, r) => Array.from({ length: 25 }, (_, i) => { const t = TAU * i / 24, p = add(add(w3, mul(ax, v)), add(mul(x, Math.cos(t) * r), mul(y, Math.sin(t) * r))); return cam.px(p); });
  const zc = cam.z(add(w3, mul(ax, -(A.cuff ?? 0.075)))), line = A.weld ? "" : (() => { const R = ring(-(A.cuff ?? 0.075), ws[3] * 1.02), i0 = R.findIndex((p, i) => p[2] >= zc && R[(i + 23) % 24][2] < zc), o = []; for (let i = 0; i < 13; i++) { const p = R[(Math.max(0, i0) + i) % 24]; if (p[2] >= zc - 0.01) o.push(p.slice(0, 2)); } return o.length > 2 ? taperLine(o, w * 0.62, { a: 0, b: 0, col: mixc(c.d, INK, 0.6) }) : ""; })();
  if (toward) {
    // one form: both inked first, then filled; the forearm's own two edges start softly past the elbow
    const D3 = chainHulls([E[0], E[3], E[6]]).join(""), nf = [-f[1], f[0]], edge = (q) => taperLine([0.34, 0.6, 0.85, 1].map((v) => { const h = (H(v) + w / 2) * q; return [lerp(el[0], wr[0], v) + nf[0] * h, lerp(el[1], wr[1], v) + nf[1] * h]; }), w, { a: 0.5, b: 0 });
    const long = fl > 0.3 * k, mouth = poly(ring(0, ws[3] * 0.96)), hole = (t) => (A.weld ? "" : t);   // a bare arm has no cuff
    return { svg: `<path d="${D3}" fill="${INK}" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/>${U.svg}${fore(0.01)}${long ? edge(1) + edge(-1) : ""}` + hole(`<path d="${mouth}" fill="${mixc(c.d, INK, 0.45)}" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`) + line, U: U.svg, F: fore(w) + hole(`<path d="${mouth}" fill="${mixc(c.d, INK, 0.45)}" stroke="${INK}" stroke-width="${f1(w)}"/>`) + line, handTop: true, wrist: wr, dir: Math.atan2(f[1], f[0]) / D2R };
  }
  const id = uid("e"), r = rE * k - w / 2, arc = Array.from({ length: 7 }, (_, i) => { const t = Math.atan2(f[1], f[0]) + ((A.weld ? 0.72 : 1.35) - i / 6 * (A.weld ? 0.5 : 0.95)) * (Math.sign(u[0] * f[1] - u[1] * f[0]) || 1); return [el[0] + Math.cos(t) * r, el[1] + Math.sin(t) * r]; });
  const bow = `<clipPath id="${id}"><circle cx="${f1(el[0])}" cy="${f1(el[1])}" r="${f1(r)}"/>${A.weld && f[0] * u[0] + f[1] * u[1] > 0 ? [0.4, 0.8, 1.15].map((v) => `<circle cx="${f1(el[0] + f[0] * r * v)}" cy="${f1(el[1] + f[1] * r * v)}" r="${f1(r)}"/>`).join("") : ""}</clipPath><g clip-path="url(#${id})">${fore(0.01)}</g>` + taperLine(arc, w * (A.weld ? 0.7 : 0.85), { a: A.weld ? 0.4 : 0, b: 0.6 });
  return { svg: fore(w) + line + U.svg + bow, U: U.svg + (A.weld ? bow : ""), F: fore(w) + line, handTop: false, wrist: wr, dir: Math.atan2(f[1], f[0]) / D2R };
}
// a second, wider piece of cloth over the upper arm: a short sleeve, the end of a shawl. person.arm.over = { to: 0..1 of the upper arm, widths: [4 half widths], cloth(st), cuff, inside(q), hem(q) -> svg, q = { P(v) point on the hem, dir, k } }
function overSleeve(q) {
  const O = q.A.over; if (!O) return ""; const { sh, el, k, cam, st, S } = q, to = [lerp(sh[0], el[0], O.to), lerp(sh[1], el[1], O.to)], c = O.cloth(st);
  const r = arm({ from: sh, to, elbow: [(sh[0] + to[0]) / 2, (sh[1] + to[1]) / 2], k, widths: O.widths, cloth: c, root: q.root, face: q.face, behind: q.behind, lt: cam.lt ?? 1, cuff: O.cuff ?? 0, inside: (z) => (O.inside ? O.inside({ ...z, S, st, k, short: true }) : "") }), a = r.dir * D2R;
  return (O.hem ? O.hem({ k, dir: a, S, st, P: (v, d = 0) => [to[0] - Math.sin(a) * v * O.widths[3] * k + Math.cos(a) * d * k, to[1] + Math.cos(a) * v * O.widths[3] * k + Math.sin(a) * d * k] }) : "") + r.svg;
}
function armArt(st, S, cam) {
  const s = solved(st), { J } = s, k = cam.k, A = st.P.arm, h = st.hands?.[S] ?? HAND0, a3 = J["shoulder" + S], e3 = J["elbow" + S], w3 = J["wrist" + S], sh = cam.px(a3), el = cam.px(e3), wr = cam.px(w3), sd = sdOf(S);
  // the sleeve starts inside the shoulder line and turns down over the shoulder
  const nk = cam.px(add(J.chest, mv(s.Ru, [sd * 0.12, 0.02, 0]))), root = [(nk[0] - sh[0]) * 0.42, (nk[1] - sh[1]) * 0.42];
  const zs = cam.z(a3) - cam.z(J.chest), farArm = zs < -0.2 * s.P.sw - 0.06 || (st.hands?.[S]?.back && cam.z(mv(s.Ru, [0, 0, 1])) > 0.2) || (zs < -0.05 && cam.z(e3) - cam.z(J.chest) < -0.4), face = cam.rot(mv(s.Ru, [0, 0, 1])), rootV = farArm ? [root[0] * 1.8, root[1] * 1.8 + 0.12 * k] : Math.hypot(...root) > 0.03 * k ? root : [0, -0.04 * k], faceV = Math.abs(face[0]) > 0.35 && face[2] > -0.45 ? Math.sign(face[0]) : 0;
  const u2 = [el[0] - sh[0], el[1] - sh[1]], f2 = [wr[0] - el[0], wr[1] - el[1]], fs = Math.hypot(...f2) / k / s.P.fa, bd = Math.acos(clamp((u2[0] * f2[0] + u2[1] * f2[1]) / ((Math.hypot(...u2) * Math.hypot(...f2)) || 1), -1, 1)) / D2R, fold = fs < 0.55 || bd > 84;
  const folded = () => foldedSleeve({ k, cam, a3, e3, w3, sh: sh.slice(0, 2), el: el.slice(0, 2), wr: wr.slice(0, 2), A, st, S, root: rootV, face: faceV, behind: farArm, toward: cam.z(w3) >= cam.z(a3) }), slv = fold ? folded() : arm({ from: A.over ? [0, 1].map((q) => lerp(sh[q], el[q], 0.3)) : sh.slice(0, 2), to: wr.slice(0, 2), elbow: el.slice(0, 2), k, widths: A.widths, cloth: A.cloth(st), root: A.over ? null : rootV, face: faceV, behind: farArm, inside: (q) => (A.inside ? A.inside({ ...q, S, st, k }) : ""), lt: cam.lt ?? 1, cuff: A.cuff }); if (!fold && A.over) slv.svg += overSleeve({ A, st, S, k, cam, sh: sh.slice(0, 2), el: el.slice(0, 2), root: rootV, face: faceV, behind: farArm });
  const fore = unit(sub(w3, e3)), aim = h.aim ?? unit(add(mul(fore, 0.8), [0, -0.2, 0])), ad = cam.dir(aim), fd = cam.dir(fore), al = Math.hypot(...ad), fdir = Math.hypot(...fd) > 0.12 ? Math.atan2(fd[1], fd[0]) / D2R : slv.dir;
  let ang = al > 0.12 ? Math.atan2(ad[1], ad[0]) / D2R : fdir; const th = h.thumb ?? mv(s.Ru, [-sd * 0.35, 0, 1]), t2 = cam.dir(th), u = [Math.cos(ang * D2R), Math.sin(ang * D2R)], v = t2[0] * u[1] - t2[1] * u[0], side = h.side ?? (Math.abs(v) > 0.06 ? Math.sign(v) : sd);
  const bend = ((ang - fdir + 540) % 360) - 180;
  const curl = clamp((0.62 - al) / 0.5), hTo = h.to ?? (curl > 0 ? "fist" : undefined), hU = h.to ? h.u : curl;   // fingers that point at us or away from us are seen short: the hand rounds
  const handOf = (noStub) => { const q = hand(h.pose, { noStub, x: slv.wrist[0], y: slv.wrist[1], ang: side > 0 ? ang : ang - 180, side, k, len: st.P.handLen * lerp(0.84, 1, clamp(al)), skin: st.P.skin(st), fdir, to: hTo, u: hU, lt: cam.lt ?? 1, held: h.held?.(cam) ?? "" }); if (h.art !== undefined) q.svg = h.art; return q; }, H = handOf(false);   // art: this hand is drawn by the caller (screen svg), it still sits under the cuff
  // bare arms (P.arm.weld): skin goes on into the hand, no ink ring at the wrist
  const weld = A.weld ? (() => { const w = slv.wrist, g = [Math.cos(fdir * D2R), Math.sin(fdir * D2R)], h2 = [Math.cos(ang * D2R), Math.sin(ang * D2R)], f = (v) => v.toFixed(1), q = (v, a) => `${f(w[0] + v[0] * a * k)} ${f(w[1] + v[1] * a * k)}`; return `<path d="M${q(g, -0.07)}L${q(g, 0)}L${q(h2, 0.05)}" stroke="${st.P.skin(st).f}" stroke-width="${f(Math.max(1, 2 * Math.min(A.widths[3] * k - lineW(k) / 2, 0.16 * st.P.handLen * k) - 1))}" stroke-linejoin="round" fill="none"/>`; })() : "", HT = A.weld ? handOf(true) : H;   // a hand that lies over its bare forearm brings no stub of its own: the stub's end was a dark ring
  // a bare arm (person.arm.bare): skin runs on from forearm to hand, no ring of ink at the wrist
  if (A.bare) { const sk = st.P.skin(st), a = fdir * D2R, n = [-Math.sin(a), Math.cos(a)], h = A.widths[3] * k - lineW(k) * 0.62, q = (u, v) => `${f1(slv.wrist[0] + Math.cos(a) * u * k + n[0] * v * h)} ${f1(slv.wrist[1] + Math.sin(a) * u * k + n[1] * v * h)}`, d = `<path d="M${q(-0.2, -1)}L${q(0.05, -1)}L${q(0.05, 1)}L${q(-0.2, 1)}Z" fill="${sk.f}"/>`; if (slv.handTop) H.svg += d; else { slv.svg += d; if (slv.F) slv.F += d; } }
  const own = `${st.P.id}.${S}`, prof = Math.abs(face[0]) > 0.62, fl = Math.hypot(...cam.dir(sub(e3, a3))) / s.P.ua;
  logArm({ owner: own, shoulder: sh.slice(0, 2), elbow: el.slice(0, 2), wrist: wr.slice(0, 2), k: 1, headH: k, headW: 0.8 * k, handLen: st.P.handLen * k, sleeveW: 2 * A.widths[0] * k, cuff: slv.wrist, glove: slv.wrist, side: prof, midX: cam.px(J.chest)[0], fore: Math.min(fl, Math.hypot(...fd)) > 0.96 ? 1 : 0.9, holding: !!h.touching && !!h.target, real: [Math.hypot(...sub(e3, a3)), Math.hypot(...sub(w3, e3))] });
  logHand({ owner: own, wrist: H.at.wrist, tip: H.at.tip, grip: H.at.grip, pose: h.pose, headH: k, holds: h.holds, touch: h.touch, big: true });
  const cutU = !fold && bd > 50 ? folded() : null, two = fold ? slv : cutU;   // the same arm in two whole pieces, for when it has to change sides at the elbow
  // centre line in 3-D: 0..1 shoulder - elbow, 1..2 forearm, 2..2.6 hand
  const line = []; for (let i = 0; i <= 10; i++) line.push({ v: i / 10, p: L3(a3, e3, i / 10) }); for (let i = 1; i <= 12; i++) line.push({ v: 1 + i / 12, p: L3(e3, w3, i / 12) }); for (let i = 1; i <= 5; i++) line.push({ v: 2 + i / 5, p: add(w3, mul(aim, st.P.handLen * i / 5)), hand: true });
  return { S, st, farArm, svg: (slv.handTop ? slv.svg + HT.svg : H.svg + slv.svg) + weld, H: slv.handTop ? HT.svg : H.svg, N: slv.svg + weld, U: slv.U ?? cutU?.U, F: two && (two.handTop ? two.F + HT.svg : H.svg + two.F) + weld, line, bend, at: H.at, z: cam.z(w3) };
}

// ---------- which side of a body a point lies on
function ringSolid(id, st, R, cam, o = {}) {
  const Q = R.map((r) => ({ ...r, s: cam.px(r.c), z: cam.z(r.c), ha: cam.dir(r.a), hb: cam.dir(r.b), wl: len(r.a), dl: len(r.b) }));
  const near = (p2) => { let b = null, bd = 1e9; for (const q of Q) { const dx = (p2[0] - q.s[0]) / cam.k, dy = (p2[1] - q.s[1]) / cam.k, d = Math.hypot(dx, dy); if (d < bd) { bd = d; b = q; } } return b; };
  const sign = (p, bias = 0, pad = 0.12, far = false) => { const s = cam.px(p); let best = null, bd = 1e9, veil = false; for (const q of Q) { const dy = Math.abs(s[1] - q.s[1]) / cam.k, dx = Math.abs(s[0] - q.s[0]) / cam.k, w = Math.hypot(q.ha[0], q.hb[0]) + pad, h = Math.max(o.gap ?? 0.14, Math.hypot(q.ha[1], q.hb[1])) ; const d = Math.max(dx / w, dy / h); if (o.veil && d < 0.8 && q.z - cam.z(p) > (far ? o.veil * 0.5 : o.veil)) veil = true; if (d < bd) { bd = d; best = q; } } if (bd > 1) return 0; return !veil && cam.z(p) >= (o.veil && far ? Math.max(zAt(p), best.z) : zAt(p)) - bias ? 1 : -1; };   // veil: a bent leg may hide a point with another part than the one beside it (the seat hides what is in front of the shins)
  // depth of the body's middle at that height of the real body, not of the picture
  const ringBy = (p) => { let b = Q[0], bd = 1e9; for (const q of Q) { const n = unit(cross(q.b, q.a)), d = Math.abs(dot(sub(p, q.c), n)); if (d < bd) { bd = d; b = q; } } return b; };
  const zAt = (p) => ringBy(p).z;
  const inside = (p) => { let v = 0; for (const q of Q) { const d = sub(p, q.c), n = unit(cross(q.b, q.a)); if (Math.abs(dot(d, n)) > (o.gap ?? 0.14)) continue; const x = dot(d, q.a) / q.wl / q.wl, z = dot(d, q.b) / q.dl / q.dl, r = Math.hypot(x, z); if (r < 1) v = Math.max(v, (1 - r) * Math.min(q.wl, q.dl)); } return v; };
  return { id, st, sign, inside, near, depth: (p) => cam.z(p) - zAt(p), rim: (p) => { const s = cam.px(p), c = cam.px(ringBy(p).c), q = ringBy(p); return Math.abs(s[0] - c[0]) / cam.k / Math.hypot(q.ha[0], q.hb[0]); }, z: Q.reduce((a, q) => a + q.z, 0) / Q.length };
}
// how deep a point lies in somebody's legs or skirt (hh, 0 = outside)
export const inLower = (st, p) => { const cam = camera({ x: 0, y: 0, k: 100 }); return Math.max(0, ...st.P.lowerSets(st).map((R) => ringSolid("lower", st, R, cam, { gap: 0.2 }).inside(p))); };
function headRings(st) { const s = solved(st), r = 0.5 * (st.P.headSize ?? 1); return [-0.7, -0.35, 0, 0.35, 0.7].map((v) => { const w = Math.sqrt(1 - v * v) * r; return { c: add(s.J.head, mv(s.Rh, [0, v * r, 0])), a: mv(s.Rh, [w * 0.82, 0, 0]), b: mv(s.Rh, [0, 0, w * 0.9]) }; }); }

// ---------- legs and feet
export function legRings(st, S) {
  const { J, P, Rl } = solved(st), L = st.P.leg, sd = sdOf(S), ax = unit(mv(Rl, [1, 0, 0])), seg = (a, b, u) => L3(a, b, u);
  const top = add(J.pelvis, mv(Rl, [sd * L.top.w * 0.5, L.top.h - P.hip, 0])), hip = J["hip" + S], kn = J["knee" + S], an = J["ankle" + S];
  const pts = [[top, L.top.w * 0.52, L.top.d], [seg(top, hip, 0.6), L.top.w * 0.54, L.top.d * 1.06], [hip, L.r[0] * 1.02, L.r[0] * 1.16], [seg(hip, kn, 0.5), lerp(L.r[0], L.r[1], 0.45), lerp(L.r[0], L.r[1], 0.4) * 1.08], [kn, L.r[1], L.r[1] * 1.05], [seg(kn, an, 0.5), lerp(L.r[1], L.r[2], 0.5), lerp(L.r[1], L.r[2], 0.5)], [seg(kn, an, L.hem ?? 0.94), L.r[2], L.r[2] * 1.05]];
  { const o = [], n = pts.length, g = (j) => pts[clamp(j, 0, n - 1)], cr = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3); for (let i = 0; i < n - 1; i++) for (const u of [0, 0.2, 0.4, 0.6, 0.8]) { const [A, B, C, E] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; o.push([[0, 1, 2].map((q) => cr(A[0][q], B[0][q], C[0][q], E[0][q], u)), cr(A[1], B[1], C[1], E[1], u), cr(A[2], B[2], C[2], E[2], u)]); } o.push(pts[n - 1]); pts.length = 0; pts.push(...o); }
  return pts.map(([c, w, d], i) => { const a = pts[Math.max(0, i - 1)][0], b = pts[Math.min(pts.length - 1, i + 1)][0], t = unit(sub(b, a)); let f = cross(t, ax); f = len(f) < 1e-3 ? mv(Rl, [0, 0, 1]) : unit(f); const x = unit(cross(f, t)); return { c, a: mul(x, w), b: mul(f, d) }; });
}
export function footSvg(st, S, cam) {   // F.none = no foot at all (the shot draws it big itself); F.lobes = bare toes as four round lobes of their own (F.lobeC(st) -> { f, d })
  if (st.P.foot.none) return "";
  const { J } = solved(st), F = st.P.foot, he = J["heel" + S], ba = J["ball" + S], to = J["toe" + S], an = J["ankle" + S], up = (p, v) => add(p, [0, v, 0]), f = unit(sub(ba, he)), x = unit(cross([0, 1, 0], f));
  const flat = (p, w, h) => ellipsoid(up(p, h), mul(x, w), mul(f, w), [0, h, 0], cam);
  const E = [flat(add(he, mul(f, F.w * 0.9)), F.w * 0.9, F.h * 0.5), flat(add(ba, mul(f, -F.w * 0.2)), F.w * 1.06, F.h * 0.44), flat(add(to, mul(f, -F.w * 0.95)), F.w * 0.98, F.h * 0.4)], shaft = [disc(add(an, mul(f, -0.01)), F.ankle, cam), disc(L3(an, J["knee" + S], F.up), F.shaft, cam)];
  const c = F.col(st), sh = [...chainHulls(E), poly(hull([...E[0], ...shaft[0]])), poly(hull([...E[1].map((p, i) => L3(p, E[0][i], 0.45)), ...shaft[0]])), ...chainHulls(shaft)];
  let ins = ""; if (F.sole) { const L = [E[0], E[1], E[2]].map((e) => e.map((p) => [p[0], p[1]])); ins = `<path d="${chainHulls(L).join("")}" fill="${F.sole}" transform="translate(0 ${f1(F.h * 0.72 * cam.k)})"/>`; }
  if (F.marks) ins += F.marks({ st, S, cam, at: (u, v) => add(L3(an, J["knee" + S], u * F.up), mul(x, v * F.shaft)), sole: (u, v) => add(L3(an, to, u), add(mul(x, v * F.w), [0, F.h * 0.5, 0])), k: cam.k });   // a sock's pattern
  let s = blob(sh, c, cam, ins, { sh: 0.035 });
  if (F.lobes) { let lob = ""; const near = cam.z(x) >= 0 ? 1 : -1, big = -sdOf(S), lc = F.lobeC?.(st) ?? c, T = [0, 1, 2, 3].map((j) => { const v = 0.8 - j * 0.53, r = F.w * [0.43, 0.35, 0.33, 0.3][j]; return { v: v * big, r, p: up(add(add(to, mul(x, v * big * F.w)), mul(f, F.w * (0.02 - 0.24 * j))), r * 0.95) }; }).sort((a, b) => near * (a.v - b.v)); for (const q of T) lob += blob([poly(ellipsoid(q.p, mul(x, q.r), mul(f, q.r * 1.5), [0, q.r * 0.95, 0], cam, 18))], lc, cam, "", { sh: 0.02, w: lineW(cam.k) * 0.72 }); s = cam.z(f) < -0.25 ? lob + s : s + lob; }
  if (F.toes && !F.lobes) { const t2 = cam.dir(f), side = Math.abs(t2[0]) > 0.5; if (cam.z(f) > -0.5) for (const j of side ? [0.2, 0.55] : [-0.5, 0, 0.5]) { const e = side ? add(to, mul(f, -F.w * (0.1 + j * 0.9))) : add(to, mul(x, j * F.w * 1.1)), p = cam.px(up(e, F.h * 0.3)), q = cam.px(add(up(e, F.h * 0.62), mul(f, -F.w * 0.55))); s += taperLine([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 1], q].map((v) => v.slice(0, 2)), lineW(cam.k) * 0.5, { a: 0, b: 0.6 }); } }
  const fw = cam.dir(mv(solved(st).M, [0, 0, 1])); logLeg({ owner: `${st.P.id}.${S}`, fig: st.P.id, hip: cam.px(J["hip" + S]).slice(0, 2), knee: cam.px(J["knee" + S]).slice(0, 2), ankle: cam.px(an).slice(0, 2), heel: cam.px(he).slice(0, 2), toe: cam.px(to).slice(0, 2), k: 1, headH: cam.k, fwd: [fw[0], 0], fore: 0.9, creature: true, planted: he[1] < 0.03 });
  return s;
}

// ---------- the painter
export function layersOf(st, cam) {   // the person without arms: lower, torso, head, each with its solid
  const L = st.P.draw(st, cam), T = torsoRings(st), out = [];
  if (L.headBack) out.push({ id: `${st.P.id}.hairBack`, svg: L.headBack, own: st });
  if (st.covered) L.lowerRings = L.lowerSets = L.lower = undefined;   // the legs lie under a blanket
  out.push({ id: `${st.P.id}.lower`, svg: L.lower ?? "", own: st, solid: L.lowerRings?.length ? ringSolid(`${st.P.id}.lower`, st, L.lowerRings, cam, { gap: 0.2, veil: 0.5 }) : null, multi: L.lowerSets?.map((r) => ringSolid(`${st.P.id}.lower`, st, r, cam, { gap: 0.2, veil: 0.5 })) });
  const torso = { id: `${st.P.id}.torso`, svg: L.torso, own: st, solid: ringSolid(`${st.P.id}.torso`, st, T, cam) };
  if (L.lowerOver) out.splice(out.length - 1, 0, torso); else out.push(torso);
  if (L.hairMid) out.push({ id: `${st.P.id}.hairMid`, svg: L.hairMid, own: st, mid: true });   // hair down the back, seen from the side: over the body, under the nearer arm
  out.push({ id: `${st.P.id}.head`, svg: L.headFront, own: st, solid: ringSolid(`${st.P.id}.head`, st, headRings(st), cam, { gap: 0.1 }), over: L.over });
  return out;
}
export function scene(people, all0 = [], cam) {
  const solids = all0.filter((q) => !q.by), carried = all0.filter((q) => q.by), last = {};   // by: "id.S" = held in that hand: it lies directly under the hand, wherever the hand goes
  const notes = [], zP = (st) => cam.z(solved(st).J.chest), items = [];
  // somebody who sits on a bed or a bench (st.on = its seat) lies over it; seen from behind, what hangs down in front of it is hidden by it
  const on = (st) => { const q = st.on, z = (cam.z(solved(st).J.chest) + cam.z(solved(st).J.pelvis)) / 2 + (st.zBias ?? 0), sq = q && solids.find((o) => o.id === q.id); if (sq && q.flat) return [{ z: Math.max(z, sq.z(cam) + 1e-3), L: () => layersOf(st, cam) }]; if (!sq) return [{ z, L: () => layersOf(st, cam) }]; const zs = sq.z(cam); if (cam.z(q.front) >= 0) return [{ z: Math.max(z, zs + 1e-3), L: () => layersOf(st, cam) }];
    const L = layersOf(st, cam), i = L.findIndex((l) => l.id.endsWith(".lower")), pe = solved(st).J.pelvis, back = add([pe[0], q.y, pe[2]], mul(q.front, -0.36)), d = dot(sub(q.edge, back), q.front), A = cam.px(back), B0 = cam.px(add(back, mul(q.front, d))), B = [B0[0], lerp(A[1], B0[1], clamp(Math.abs(B0[0] - A[0]) / cam.k / 0.6))], [p, r] = A[0] < B[0] ? [A, B] : [B, A], id = uid("s"), far = 60 * cam.k, hw = (0.8 * st.P.prop.hw + 0.26) * cam.k;
    if (dot(sub(pe, q.edge), q.front) > 0.1) return [{ z: zs - 1e-3, L: () => L }];   // still on the feet in front of it
    const whole = { id: `${st.P.id}.behind`, svg: L[i].svg }; L[i] = { ...L[i], svg: `<clipPath id="${id}"><path d="M${f1(p[0] - far)} ${f1(p[1])}L${f1(p[0])} ${f1(p[1])}L${f1(r[0])} ${f1(r[1])}L${f1(r[0] + far)} ${f1(r[1])}V${f1(A[1] - far)}H${f1(p[0] - far)}Z"/></clipPath><g clip-path="url(#${id})">${L[i].svg}</g>` + taperLine([[p[0] - hw, p[1]], p, r, [r[0] + hw, r[1]]].filter((v, q, V) => !q || Math.hypot(v[0] - V[q - 1][0], v[1] - V[q - 1][1]) > 1).map((v) => v.slice(0, 2)), lineW(cam.k), { a: 0.05, b: 0.05 }) };
    return [{ z: zs - 1e-3, L: () => [whole] }, { z: Math.max(z, zs + 1e-3), L: () => L }]; };
  const groups = [...people.flatMap(on), ...solids.map((q) => ({ z: Math.max(q.z(cam), ...solids.filter((o) => o.id === q.above).map((o) => o.z(cam) + 1e-3 + 1e-5 * (q.z(cam) + 50))), L: () => [{ id: q.id, long: q.long, svg: q.svg(cam), solid: q.rings ? ringSolid(q.id, null, q.rings, cam, { gap: q.gap ?? 0.1 }) : { id: q.id, sign: (p) => q.sign(p, cam), inside: q.inside } }] }))].sort((a, b) => a.z - b.z);
  for (const g of groups) items.push(...g.L().map((q) => ({ ...q, gz: g.z })));
  const slots = items.map(() => []); slots.push([]);
  const signOf = (it, p, bias, far) => { if (it.multi) { let s = 0; for (const m of it.multi) { const v = m.sign(p, bias, undefined, far); if (v) s = s === 1 || v === 1 ? 1 : v; } return s; } return it.solid ? it.solid.sign(p, bias, undefined, far) : 0; }, insOf = (it, p) => (it.multi ? Math.max(...it.multi.map((m) => m.inside(p))) : it.solid?.inside(p) ?? 0);
  const arms = []; for (const st of people) for (const S of ["L", "R"]) {
    if (st.hide?.[S]) continue;
    const A = armArt(st, S, cam), own = items.findIndex((it) => it.id === `${st.P.id}.torso`), n = A.line.length, slot = Array(n).fill(null), hold = st.hands?.[S]?.ignore ?? [];
    const farSide = A.farArm, midHair = items.findIndex((it) => it.mid && it.own === st);
    // an arm passes a body either in front or behind: where the picture of one pass would change sides in the middle of the body, the deeper part decides
    const pass = new Map(); items.forEach((it, j) => {
      const L = it.multi ?? (it.solid ? [it.solid] : []); if (it.own === st || !L.length || !L[0].depth) return;
      const F = A.line.map((q) => signOf(it, q.p, 0)); let a = 0;
      while (a < n) { if (!F[a] || F[a] === 2) { a++; continue; } let b = a; while (b < n && F[b]) b++;
        const dz = (i) => L.reduce((m, o) => { const d = o.depth(A.line[i].p); return Math.abs(d) < Math.abs(m) ? d : m; }, 9), one = (x, y) => { let sum = 0; for (let i = x; i < y; i++) sum += dz(i); for (let i = x; i < y; i++) F[i] = Math.sign(sum) || 1; };
        let cut = -1, far = 0.8; for (let i = a + 2; i < b - 1; i++) { const v = Math.min(...L.map((o) => o.rim(A.line[i].p))); if (v > far) { far = v; cut = i; } }   // round the edge of the body: there it may change sides
        if (cut > 0) { one(a, cut); one(cut, b); if (F[a] === F[b - 1]) cut = -1; } else one(a, b);
        if (cut > 0 || F[a] < 0) for (let i = a; i < b; i++) if (Math.min(...L.map((o) => o.rim(A.line[i].p))) > 0.86) F[i] = 0;   // on the very edge both are right: the neighbours decide
        if (cut < 0 && F[a] > 0 && it.own) for (const d of [-1, 1]) for (let i = d < 0 ? a - 1 : b, c = 0; c < 4 && F[i] === 0 && A.line[i].v > 0.6 && L.some((o) => o.sign(A.line[i].p, 0, 0.32)); i += d, c++) F[i] = 2;   // an arm in front of somebody stays in front until its whole width has left the body
        a = b; }
      pass.set(j, F.map((q) => Math.min(q, 1)));
    });
    const mineAt = Array(n).fill(null), foreign = Array(n).fill(false);   // what the own body asks for, and where somebody else has a say
    A.line.forEach((q, i) => {
      let lo = -1, hi = items.length, any = false, braid = 1e9;
      items.forEach((it, j) => {
        if (!it.solid && !it.multi) return; const mine = it.own === st; if (mine && q.v > 1.7 && st.hands?.[S]?.top) return;   // top: this hand lies on top of its own body
        if (mine && (it.id.endsWith(".torso")) && q.v < 0.45) { const f = farSide ? -1 : 1; any = true; (mineAt[i] ??= []).push([f, 0.1]); if (f > 0) lo = Math.max(lo, j); else hi = Math.min(hi, j); return; }
        if (mine && it.id.endsWith(".head") && q.v < (st.P.braid ? 0.8 : 0.45)) { braid = j; return; }   // her braid and collar lie over her own sleeve
        const deep = mine && q.v < 0.6 ? 0 : insOf(it, q.p), tol = q.hand ? (it.own ? 0.12 : 0.16) : mine ? 0.12 : 0.07; if (deep > tol && !hold.includes(it.id)) notes.push({ kind: "THROUGH", who: `${st.P.id}.${S}`, text: `${q.hand ? "hand" : q.v > 1 ? "forearm" : "upper arm"} ${deep.toFixed(2)} hh inside ${it.id}`, v: deep });
        const f = pass.get(j)?.[i] ?? signOf(it, q.p, mine && !farSide ? 0.24 : 0, mine && farSide); if (f < 0 && mine && !farSide && !it.multi && it.solid && it.solid.sign(q.p, 0.24, q.hand ? 0.12 : -0.1) === 0) return; if (!f) return; any = true; if (f > 0) lo = Math.max(lo, j); else hi = Math.min(hi, j);
        if (!mine || /\.head$/.test(it.id)) foreign[i] = true; else (mineAt[i] ??= []).push([f, Math.min(...(it.multi ?? [it.solid]).map((o) => (1.02 - Math.min(1, o.rim(q.p))) * Math.min(1, Math.abs(o.depth(q.p)) / 0.3)))]);
      });
      if (braid > lo && braid < hi) { hi = braid; any = true; } if (!any) return;
      if (midHair >= 0 && !farSide && lo < midHair && midHair < hi && lo >= own) lo = midHair;
      if (lo >= hi && items[lo].own && items[lo].own === items[hi].own && /\.(lower|torso)$/.test(items[hi].id) && /\.(lower|torso)$/.test(items[lo].id)) hi = Math.min(items.length, ...[...items.keys()].filter((j) => j > lo && (pass.get(j)?.[i] ?? 0) < 0));   // at the belt the part that lies on top decides
      if (lo >= hi && items[lo].long && items[hi].own === st && /\.(lower|torso)$/.test(items[hi].id) && (q.v < 1.8 || Math.min(...(items[hi].multi ?? [items[hi].solid]).map((o) => o.rim(q.p))) > 0.8)) { slot[i] = q.v < 1.8 ? [hi, hi] : [lo + 1, lo + 1]; return; }   // the far hand on a long handle that slants past the body: the sleeve goes behind the body, the hand closes round the wood
      if (lo >= hi) { notes.push({ kind: "LAYER", who: `${st.P.id}.${S}`, text: `at ${q.v.toFixed(2)} in front of ${items[lo].id} but behind ${items[hi].id}`, v: 1 }); slot[i] = [lo + 1, lo + 1]; } else slot[i] = [lo + 1, hi];
    });
    // as few pieces as possible: neighbours share one place in the pile as long as all of them allow it; inside the allowed range the depth decides
    // an arm that hangs beside its own body stays whole: at the edge of the body both sides look right, a cut in the middle of the arm never does
    if (!foreign.some(Boolean)) { const J = [...items.keys()].filter((j) => items[j].own === st && (/\.(lower|torso)$/.test(items[j].id) || (items[j].mid && !farSide))), cost = (s) => mineAt.reduce((m, L) => m + (L ?? []).reduce((a, [f, c]) => a + (f === s ? 0 : c), 0), 0), F = cost(1), B = cost(-1);
        const e = A.line.findIndex((q) => q.v >= 1), w = A.line.findIndex((q) => q.hand), hangs = w > 0 && A.line[e].p[1] - A.line[w - 1].p[1] > 0.6 * len(sub(A.line[e].p, A.line[w - 1].p));
        const most = hangs ? 1.2 : 0.15, front = farSide ? B >= most : F < most || F <= B, v = front ? Math.max(...J) + 1 : Math.min(...J); if (Math.min(F, B) < most) for (let i = 0; i < n; i++) slot[i] = [v, v]; }
    const range = slot.slice(); for (let a = 0; a < n;) {
      let lo = 0, hi = items.length, b = a; while (b < n) { const q = slot[b]; if (q) { const x = Math.max(lo, q[0]), y = Math.min(hi, q[1]); if (x > y) break; lo = x; hi = y; } b++; }
      if (A.U && b < n) { let g = b; while (g > a + 1 && !slot[g - 1]) g--; const e = A.line.findIndex((q) => q.v >= 1); b = clamp(e, g, b); }   // free room between the two places: a folded arm changes at the elbow
      const zm = A.line.slice(a, b).reduce((m, q) => m + cam.z(q.p), 0) / (b - a); let v = lo; while (v < hi && items[v].gz <= zm) v++; if (lo === 0 && hi === items.length) v = own + 1;
      for (let i = a; i < b; i++) slot[i] = v; a = b;
    }
    arms.push({ st, S, A, own, n, slot, range, px: A.line.map((q) => cam.px(q.p)) });
  }
  // arms that cross other arms: inside what the bodies allow, each piece takes the place (and the cut) where nearer arms lie on top of farther ones
  for (const a of arms) a.near = a.px.map((p) => arms.filter((b) => b !== a).map((b) => { let m = 0.32 * cam.k, j = -1; b.px.forEach((q, i) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < m) { m = d; j = i; } }); return j < 0 || Math.abs(p[2] - b.px[j][2]) < 0.04 ? null : { b, j, up: p[2] > b.px[j][2] }; }).filter(Boolean));
  for (let turn = 0; turn < 2; turn++) for (const a of arms) {
    const { slot, range, n, A } = a, top = items.length, def = slot.slice(), cuts = def.flatMap((v, i) => (i && v !== def[i - 1] ? [i] : [])); if (cuts.length > 1 || (!cuts.length && a.near.every((q) => !q.length))) continue;
    const cost = (i, v) => { const r = range[i]; if (r && (v < r[0] || v > r[1])) return 1e6; let c = 0.03 * Math.abs(v - def[i]); for (const o of a.near[i]) { const w = o.b.slot[o.j]; if (v !== w && v > w !== o.up) c += 1; } return c; };
    const sum = Array.from({ length: top + 1 }, (_, v) => { const o = [0]; for (let i = 0; i < n; i++) o.push(o[i] + cost(i, v)); return o; }), best = (x, y) => { let bv = 0, bc = 1e18; sum.forEach((o, v) => { const c = o[y] - o[x]; if (c < bc - 1e-9) { bc = c; bv = v; } }); return [bc, bv]; };
    const e = A.line.findIndex((q) => q.v >= 1), whole = best(0, n); let win = cuts.length ? [1e18] : [whole[0] - 1.5, n, whole[1], whole[1]];   // cutting an arm that could stay whole costs a little
    for (let c = 2; c < n - 1; c++) { const [c0, v0] = best(0, c), [c1, v1] = best(c, n), t = c0 + c1 + (A.U ? 0.15 * Math.abs(c - e) : 0.01 * Math.abs(c - (cuts[0] ?? e))); if (t < win[0]) win = [t, c, v0, v1]; }
    slot.fill(win[2], 0, win[1]); slot.fill(win[3], win[1]);
  }
  const pieces = [], cloth = solids.find((q) => q.lies);   // a blanket: what lies under it is not drawn at all
  for (const { st, S, A, n, slot } of arms) {
    if (cloth) { let dip = false; A.line.forEach((q, i) => { if (cloth.sign(q.p, cam) < 0) { slot[i] = -1; dip = true; } else if (dip && !q.hand) slot[i] = -1; else if (i && !q.hand && st.hands?.[S]?.top) slot[i] = slot[i - 1]; }); }   // an arm that has gone under it comes out again only as a hand that holds the edge, never as a piece of sleeve
    // short flickers join their neighbours
    const runs = []; slot.forEach((v, i) => { const r = runs[runs.length - 1]; if (r && r.v === v) r.b = i; else runs.push({ v, a: i, b: i }); });
    for (let r = 0; r < runs.length; r++) if (runs.length > 1 && runs[r].b - runs[r].a < 2) { const p = runs[r - 1] ?? runs[r + 1]; if (runs[r - 1]) runs[r - 1].b = runs[r].b; else runs[r + 1].a = runs[r].a; runs.splice(r--, 1); void p; }
    for (let r = 1; r < runs.length; r++) if (runs[r].v === runs[r - 1].v) { runs[r - 1].b = runs[r].b; runs.splice(r--, 1); }
    if (A.U && runs.length === 2 && runs[0].v > runs[1].v && A.line[runs[1].a].v > 1.05 && items.slice(runs[1].v, runs[0].v).every((q) => q.own === st)) {   // seen from behind, a forearm that goes round to the front of the body: beside the body both places look right, so it changes at the elbow and nothing of it shows on the back
      const e = A.line.findIndex((q) => q.v >= 1), L = items.filter((q) => q.own === st && q.id.endsWith(".torso")).flatMap((q) => q.multi ?? [q.solid]); if (A.line.slice(e, runs[1].a).every((q) => L.every((o) => o.rim(q.p) > 0.95))) { runs[0].b = e - 1; runs[1].a = e; } }
    pieces.push({ who: `${st.P.id}.${S}`, runs: runs.map((r) => ({ in: items[r.v - 1]?.id ?? null, under: items[r.v]?.id ?? null, from: A.line[r.a].v, to: A.line[r.b].v })) });
    if (runs.length === 1 && runs[0].v < 0) continue;
    if (runs.length === 1) slots[runs[0].v].push({ z: A.z, svg: A.svg, L: A.line.map((q) => cam.px(q.p)), who: `${st.P.id}.${S}`, P: A.line });
    else if (A.U && runs.length === 2 && runs.every((r) => r.v >= 0) && A.line[runs[1].a].v > 0.55 && A.line[runs[1].a].v < 1.5) {   // a folded arm changes sides at the elbow: upper arm and forearm are laid down whole
      [A.U, A.F].forEach((svg, i) => { const L = A.line.filter((q) => (i ? q.v >= 1 : q.v <= 1)); slots[runs[i].v].push({ L: L.map((q) => cam.px(q.p)), who: `${st.P.id}.${S}`, P: L, z: cam.z(L[L.length >> 1].p), svg }); });
    } else {
      const id = uid("a"), W = 0.26 * cam.k, px = A.line.map((q) => cam.px(q.p)); slots[Math.min(...runs.map((r) => r.v).filter((v) => v >= 0))].unshift({ z: -99, svg: `<defs><g id="${id}">${A.svg}</g><g id="${id}h">${A.H}</g><g id="${id}n">${A.N}</g>${A.U ? `<g id="${id}u">${A.U}</g><g id="${id}f">${A.F}</g>` : ""}</defs>` }); const part = (r) => (st.hands?.[S]?.top && A.line[r.a].v > 1.9 ? "h" : !A.U ? "" : A.line[r.a].v >= 1 ? "f" : A.line[r.b].v <= 1 ? "u" : A.line[r.b].v < 1.95 ? "n" : "");   // a bent arm: the hand's piece must not show the upper arm that lies under it
      for (const [ri, r] of runs.entries()) { if (r.v < 0) continue; const e0 = r.a === 0, e1 = r.b === n - 1, top = (q) => q && q.v < r.v && r.b - r.a > 2, i0 = Math.max(0, r.a - (top(runs[ri - 1]) ? 0 : 1)), pts = px.slice(i0, Math.min(n, r.b + (top(runs[ri + 1]) ? 1 : 2))), sh = []; for (let i = 1; i < pts.length; i++) { const w = r.a + i > 22 ? W * 1.5 : W; const u = [pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]], l = Math.hypot(...u) || 1, nx = -u[1] / l * w, ny = u[0] / l * w; sh.push(poly([[pts[i - 1][0] + nx, pts[i - 1][1] + ny], [pts[i][0] + nx, pts[i][1] + ny], [pts[i][0] - nx, pts[i][1] - ny], [pts[i - 1][0] - nx, pts[i - 1][1] - ny]])); const dE = (p) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), rr = Math.min(w, e1 || runs[ri + 1]?.v > r.v ? 1e9 : dE(pts[pts.length - 1]), e0 || runs[ri - 1]?.v > r.v ? 1e9 : dE(pts[0])); if (i < pts.length - 1 || e1 || runs[ri + 1]?.v > r.v) sh.push(poly(Array.from({ length: 14 }, (_, q) => [pts[i][0] + Math.cos(TAU * q / 14) * rr, pts[i][1] + Math.sin(TAU * q / 14) * rr]))); }
        if (e1) { const a = A.at.wrist, b = A.at.tip; for (let i = 0; i <= 4; i++) sh.push(poly(Array.from({ length: 14 }, (_, q) => [lerp(a[0], b[0], i / 4) + Math.cos(TAU * q / 14) * W, lerp(a[1], b[1], i / 4) + Math.sin(TAU * q / 14) * W]))); }
        if (runs[ri - 1]?.v > r.v) sh.push(poly(Array.from({ length: 14 }, (_, q) => [pts[0][0] + Math.cos(TAU * q / 14) * W, pts[0][1] + Math.sin(TAU * q / 14) * W])));   // the lower piece reaches under the upper one: no gap on the outside of a bend
        if (e0) sh.push(poly(Array.from({ length: 14 }, (_, q) => [pts[0][0] + Math.cos(TAU * q / 14) * W * 1.3, pts[0][1] + Math.sin(TAU * q / 14) * W * 1.3])));
        const c = uid("a"), bent = part(r) === "n" && A.line[r.a].v < 0.7, use = (c, sh, q) => `<clipPath id="${c}">${sh.map((d) => `<path d="${d}"/>`).join("")}</clipPath><g clip-path="url(#${c})"><use href="#${id}${q}"/></g>`;   // the upper arm and the first bit of a folded forearm: the rest of the forearm and the hand lie behind the body and must not show through beside the upper arm
        const vs = (i) => A.line[Math.min(n - 1, i0 + i)].v, round = (i) => poly(Array.from({ length: 14 }, (_, q) => [pts[i][0] + Math.cos(TAU * q / 14) * W, pts[i][1] + Math.sin(TAU * q / 14) * W])), low = bent ? pts.flatMap((_, i) => (vs(i) >= 0.86 && i < pts.length - 1 ? [round(i)] : [])) : [];
        slots[r.v].push({ L: px.slice(r.a, r.b + 1), who: `${st.P.id}.${S}`, P: A.line.slice(r.a, r.b + 1), z: cam.z(A.line[Math.round((r.a + r.b) / 2)].p), svg: bent ? use(c, sh, "u") + use(uid("a"), low, "n") : use(c, sh, part(r)) }); }
    }
  }
  for (const q of slots.flatMap((L, v) => L.map((e) => ({ e, v })))) if (q.e.P?.at(-1).hand) last[q.e.who] = q;
  for (const c of carried) { const h = last[c.by], svg = c.svg(cam); if (!h) continue; slots[h.v].push({ z: h.e.z - 1e-3, svg, who: c.by, P: [], under: h.e, L: c.ends.flatMap(([a, b]) => [0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => cam.px(L3(a, b, u)))) }); }
  const all = slots.flat().filter((q) => q.L); for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j]; if (a.who === b.who) continue; let m = 9, t = 0; for (const p of a.P) for (const q of b.P) { if ((p.hand && q.v > 1.3) || (q.hand && p.v > 1.3) || (p.v > 1.6 && q.v > 1.6)) continue;   // hands and wrists may touch
      const d = len(sub(p.p, q.p)); if (d < m) { m = d; t = p.v; } } if (m < 0.17) notes.push({ kind: "THROUGH", who: a.who, text: `arm at ${t.toFixed(1)} runs into ${b.who}`, v: 0.3 - m }); }
  let svg = ""; // two arms that cross: the one that is nearer AT THE CROSSING lies on top
  const over = (a, b) => { if (a.under === b) return -1; if (b.under === a) return 1; if (!a.L || !b.L) return a.z - b.z; let m = 0.34 * cam.k, d = a.z - b.z; for (const p of a.L) for (const q of b.L) { const v = Math.hypot(p[0] - q[0], p[1] - q[1]); if (v < m) { m = v; d = p[2] - q[2]; } } return d; };
  const put = (L) => { const R = L.slice().sort((a, b) => a.z - b.z), o = []; while (R.length) { let i = R.findIndex((a) => R.every((b) => b === a || over(a, b) <= 0)); if (i < 0) i = 0; o.push(R.splice(i, 1)[0]); } return o.map((q) => q.svg).join(""); };
  items.forEach((it, j) => { svg += put(slots[j]) + it.svg; }); svg += put(slots[items.length]) + items.map((it) => it.over ?? "").join("");
  void zP; return { svg, notes, pieces };   // pieces: into how many parts each arm was cut and between which layers they lie
}
