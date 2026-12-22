// Movement base: ONE SKELETON IN THE NEW LOOK (23 Dec 2026). A person is a 3-D skeleton (kit/skeleton.mjs) dressed in soft shapes; every angle is drawn from the same joints.
// ============================== USAGE ==============================
//   import { scene, reach, surf, camera } from "./folklore/base/figure.mjs";      people: base/people/*.mjs      moves: base/moves.mjs
//   st = { P: person, pose: kit pose, pos: [X, Y, Z] (hh, world), yaw (deg, + turns the face toward world +x), face: { expr, look, blink, talk }, headYaw (deg, added), t, hands: { L: { pose, to, u, aim, palm }, R } }
//   reach(st, "L" | "R", target [X, Y, Z] world, { pose, aim: [x, y, z] (way the fingers point), palm: [x, y, z] (way the palm looks), swing (deg: elbow 0 = hangs down, 90 = out to the side) })
//      = the hand's GRIP lands on the target, the arm keeps its length; what cannot be reached is written into st.miss
//   surf(st, h, phi, out)   a point on somebody's body: height h (hh at rest), phi deg round the body (0 front, 90 their left, 180 back), out = hh off the cloth   -> { p, n }
//   cam = camera({ x, y (px of world 0, 0, 0), k (px per hh), yaw, tilt (.12 = we look down a little) })
//   scene([st, ...], [solid, ...], cam) -> { svg, notes }     draws all of them; every arm is cut into pieces and each piece is laid in front of or behind every body, head and thing by its real depth
//      notes = what is wrong: { kind: THROUGH | LAYER, who, text, v }       (checks.mjs adds MISS, SLIDE, FLOOR, POP)
//   solid = { id, z(cam), svg(cam), rings | sign(p, cam) -> 1 in front | -1 behind | 0 not on it + inside(p) -> depth hh }: solids.mjs has table, pot, bowl
// ===================================================================
import { propOf, solve, add, sub, mul, dot, len, unit, Ry, mm, mv, lerp, clamp, D2R } from "../../kit/skeleton.mjs";
import { logArm, logHand, logLeg } from "../../limbs.mjs";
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
  const patch = (a, b, i0, i1, n = 8) => {
    const fa = typeof a === "function" ? a : () => a, fb = typeof b === "function" ? b : () => b, A = [], B = [];
    for (let j = 0; j <= n; j++) { const v = j / n, i = lerp(i0, i1, v), s = span(fa(v), fb(v), i); if (!s) continue; A.push(pt(s[0], i)); B.push(pt(s[1], i)); if (j === 0 || j === n) { const M = []; for (let q = 1; q < 6; q++) M.push(pt(lerp(s[0], s[1], q / 6), i)); if (j === 0) A.unshift(...M.reverse()); else B.push(...M.reverse()); } }
    return A.length > 1 && B.length > 1 ? poly([...A, ...B.reverse()]) : "";
  };
  const line = (L) => { const o = []; for (const [phi, i] of L) if (seen(phi, i) > 0.08) o.push(pt(phi, i)); return o.length > 1 ? o : null; };
  return { at, p3, pt, seen, span, patch, line, n: R.length - 1 };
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
  let dn = sub([0, -1, -0.35], mul(ax, dot([0, -1, -0.35], ax))); if (len(dn) < 1e-3) dn = [0, 0, -1]; dn = unit(dn); const side = cross(ax, dn), sg = Math.sign(dot(side, [sd, 0, 0])) || 1, w = (o.swing ?? 0) * D2R;
  const pole = add(add(shF, mul(ax, 0.5)), add(mul(dn, Math.cos(w) * 3), mul(side, sg * Math.sin(w) * 3)));
  st.pose = { ...st.pose, hands: { ...(st.pose.hands ?? {}), [S]: { at: f, elbow: pole } } }; touch(st);
  st.hands = { ...(st.hands ?? {}), [S]: { pose: o.pose ?? "relax", to: o.to, u: o.u, aim, palm, thumb: th, target, touching: o.touching !== false, side: o.side } };
  const miss = Math.hypot(...sub(solved(st).J["wrist" + S], wr)); st.miss = { ...(st.miss ?? {}), [S]: miss }; return st;
}
function armArt(st, S, cam) {
  const s = solved(st), { J } = s, k = cam.k, A = st.P.arm, h = st.hands?.[S] ?? HAND0, a3 = J["shoulder" + S], e3 = J["elbow" + S], w3 = J["wrist" + S], sh = cam.px(a3), el = cam.px(e3), wr = cam.px(w3), sd = sdOf(S);
  // the sleeve starts inside the shoulder line and turns down over the shoulder
  const nk = cam.px(add(J.chest, mv(s.Ru, [sd * 0.12, 0.02, 0]))), root = [(nk[0] - sh[0]) * 0.42, (nk[1] - sh[1]) * 0.42];
  const farArm = cam.z(a3) - cam.z(J.chest) < -0.2 * s.P.sw - 0.06, face = cam.rot(mv(s.Ru, [0, 0, 1])), slv = arm({ from: sh.slice(0, 2), to: wr.slice(0, 2), elbow: el.slice(0, 2), k, widths: A.widths, cloth: A.cloth(st), root: farArm ? [root[0] * 1.8, root[1] * 1.8 + 0.12 * k] : Math.hypot(...root) > 0.03 * k ? root : [0, -0.04 * k], face: Math.abs(face[0]) > 0.35 ? Math.sign(face[0]) : 0, inside: (q) => (A.inside ? A.inside({ ...q, S, st, k }) : ""), lt: cam.lt ?? 1, cuff: A.cuff });
  const fore = unit(sub(w3, e3)), aim = h.aim ?? unit(add(mul(fore, 0.8), [0, -0.2, 0])), ad = cam.dir(aim), fd = cam.dir(fore), al = Math.hypot(...ad), fdir = Math.hypot(...fd) > 0.12 ? Math.atan2(fd[1], fd[0]) / D2R : slv.dir;
  let ang = al > 0.12 ? Math.atan2(ad[1], ad[0]) / D2R : fdir; const th = h.thumb ?? mv(s.Ru, [-sd * 0.35, 0, 1]), t2 = cam.dir(th), u = [Math.cos(ang * D2R), Math.sin(ang * D2R)], v = t2[0] * u[1] - t2[1] * u[0], side = h.side ?? (Math.abs(v) > 0.06 ? Math.sign(v) : sd);
  const bend = ((ang - fdir + 540) % 360) - 180;
  const H = hand(h.pose, { x: slv.wrist[0], y: slv.wrist[1], ang: side > 0 ? ang : ang - 180, side, k, len: st.P.handLen * lerp(0.8, 1, clamp(al)), skin: st.P.skin(st), fdir, to: h.to, u: h.u, lt: cam.lt ?? 1, held: h.held?.(cam) ?? "" });
  const own = `${st.P.id}.${S}`, prof = Math.abs(face[0]) > 0.62, fl = Math.hypot(...cam.dir(sub(e3, a3))) / s.P.ua;
  logArm({ owner: own, shoulder: sh.slice(0, 2), elbow: el.slice(0, 2), wrist: wr.slice(0, 2), k: 1, headH: k, headW: 0.8 * k, handLen: st.P.handLen * k, sleeveW: 2 * A.widths[0] * k, cuff: slv.wrist, glove: slv.wrist, side: prof, midX: cam.px(J.chest)[0], fore: Math.min(fl, Math.hypot(...fd)) > 0.96 ? 1 : 0.9, holding: !!h.touching && !!h.target });
  logHand({ owner: own, wrist: H.at.wrist, tip: H.at.tip, grip: H.at.grip, pose: h.pose, headH: k, holds: h.holds, touch: h.touch, big: true });
  // centre line in 3-D: 0..1 shoulder - elbow, 1..2 forearm, 2..2.6 hand
  const line = []; for (let i = 0; i <= 10; i++) line.push({ v: i / 10, p: L3(a3, e3, i / 10) }); for (let i = 1; i <= 12; i++) line.push({ v: 1 + i / 12, p: L3(e3, w3, i / 12) }); for (let i = 1; i <= 5; i++) line.push({ v: 2 + i / 5, p: add(w3, mul(aim, st.P.handLen * i / 5)), hand: true });
  return { S, st, farArm, svg: H.svg + slv.svg, line, bend, at: H.at, z: cam.z(w3) };
}

// ---------- which side of a body a point lies on
function ringSolid(id, st, R, cam, o = {}) {
  const Q = R.map((r) => ({ ...r, s: cam.px(r.c), z: cam.z(r.c), ha: cam.dir(r.a), hb: cam.dir(r.b), wl: len(r.a), dl: len(r.b) }));
  const near = (p2) => { let b = null, bd = 1e9; for (const q of Q) { const dx = (p2[0] - q.s[0]) / cam.k, dy = (p2[1] - q.s[1]) / cam.k, d = Math.hypot(dx, dy); if (d < bd) { bd = d; b = q; } } return b; };
  const sign = (p, bias = 0, pad = 0.12) => { const s = cam.px(p); let best = null, bd = 1e9; for (const q of Q) { const dy = Math.abs(s[1] - q.s[1]) / cam.k, dx = Math.abs(s[0] - q.s[0]) / cam.k, w = Math.hypot(q.ha[0], q.hb[0]) + pad, h = Math.max(o.gap ?? 0.14, Math.hypot(q.ha[1], q.hb[1])) ; const d = Math.max(dx / w, dy / h); if (d < bd) { bd = d; best = q; } } if (bd > 1) return 0; return cam.z(p) >= zAt(p) - bias ? 1 : -1; };
  // depth of the body's middle at that height of the real body, not of the picture
  const ringBy = (p) => { let b = Q[0], bd = 1e9; for (const q of Q) { const n = unit(cross(q.b, q.a)), d = Math.abs(dot(sub(p, q.c), n)); if (d < bd) { bd = d; b = q; } } return b; };
  const zAt = (p) => ringBy(p).z;
  const inside = (p) => { let v = 0; for (const q of Q) { const d = sub(p, q.c), n = unit(cross(q.b, q.a)); if (Math.abs(dot(d, n)) > (o.gap ?? 0.14)) continue; const x = dot(d, q.a) / q.wl / q.wl, z = dot(d, q.b) / q.dl / q.dl, r = Math.hypot(x, z); if (r < 1) v = Math.max(v, (1 - r) * Math.min(q.wl, q.dl)); } return v; };
  return { id, st, sign, inside, near, z: Q.reduce((a, q) => a + q.z, 0) / Q.length };
}
function headRings(st) { const s = solved(st), r = 0.5 * (st.P.headSize ?? 1); return [-0.7, -0.35, 0, 0.35, 0.7].map((v) => { const w = Math.sqrt(1 - v * v) * r; return { c: add(s.J.head, mv(s.Rh, [0, v * r, 0])), a: mv(s.Rh, [w * 0.82, 0, 0]), b: mv(s.Rh, [0, 0, w * 0.9]) }; }); }

// ---------- legs and feet
export function legRings(st, S) {
  const { J, P, Rl } = solved(st), L = st.P.leg, sd = sdOf(S), ax = unit(mv(Rl, [1, 0, 0])), seg = (a, b, u) => L3(a, b, u);
  const top = add(J.pelvis, mv(Rl, [sd * L.top.w * 0.5, L.top.h - P.hip, 0])), hip = J["hip" + S], kn = J["knee" + S], an = J["ankle" + S];
  const pts = [[top, L.top.w * 0.52, L.top.d], [seg(top, hip, 0.6), L.top.w * 0.54, L.top.d * 1.06], [hip, L.r[0] * 1.02, L.r[0] * 1.16], [seg(hip, kn, 0.5), lerp(L.r[0], L.r[1], 0.45), lerp(L.r[0], L.r[1], 0.4) * 1.08], [kn, L.r[1], L.r[1] * 1.05], [seg(kn, an, 0.5), lerp(L.r[1], L.r[2], 0.5), lerp(L.r[1], L.r[2], 0.5)], [seg(kn, an, L.hem ?? 0.94), L.r[2], L.r[2] * 1.05]];
  { const o = [], n = pts.length, g = (j) => pts[clamp(j, 0, n - 1)], cr = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3); for (let i = 0; i < n - 1; i++) for (const u of i > 1 ? [0, 0.33, 0.66] : [0, 0.5]) { const [A, B, C, E] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; o.push([[0, 1, 2].map((q) => cr(A[0][q], B[0][q], C[0][q], E[0][q], u)), cr(A[1], B[1], C[1], E[1], u), cr(A[2], B[2], C[2], E[2], u)]); } o.push(pts[n - 1]); pts.length = 0; pts.push(...o); }
  return pts.map(([c, w, d], i) => { const a = pts[Math.max(0, i - 1)][0], b = pts[Math.min(pts.length - 1, i + 1)][0], t = unit(sub(b, a)); let f = cross(t, ax); f = len(f) < 1e-3 ? mv(Rl, [0, 0, 1]) : unit(f); const x = unit(cross(f, t)); return { c, a: mul(x, w), b: mul(f, d) }; });
}
export function footSvg(st, S, cam) {
  const { J } = solved(st), F = st.P.foot, he = J["heel" + S], ba = J["ball" + S], to = J["toe" + S], an = J["ankle" + S], up = (p, v) => add(p, [0, v, 0]), f = unit(sub(ba, he)), x = unit(cross([0, 1, 0], f));
  const flat = (p, w, h) => ellipsoid(up(p, h), mul(x, w), mul(f, w), [0, h, 0], cam);
  const E = [flat(add(he, mul(f, F.w * 0.9)), F.w * 0.9, F.h * 0.5), flat(add(ba, mul(f, -F.w * 0.2)), F.w * 1.06, F.h * 0.44), flat(add(to, mul(f, -F.w * 0.95)), F.w * 0.98, F.h * 0.4)], shaft = [disc(add(an, mul(f, -0.01)), F.ankle, cam), disc(L3(an, J["knee" + S], F.up), F.shaft, cam)];
  const c = F.col(st), sh = [...chainHulls(E), poly(hull([...E[0], ...shaft[0]])), poly(hull([...E[1].map((p, i) => L3(p, E[0][i], 0.45)), ...shaft[0]])), ...chainHulls(shaft)];
  let ins = ""; if (F.sole) { const L = [E[0], E[1], E[2]].map((e) => e.map((p) => [p[0], p[1]])); ins = `<path d="${chainHulls(L).join("")}" fill="${F.sole}" transform="translate(0 ${f1(F.h * 0.72 * cam.k)})"/>`; }
  let s = blob(sh, c, cam, ins, { sh: 0.035 });
  if (F.toes) { const t2 = cam.dir(f), side = Math.abs(t2[0]) > 0.5; if (cam.z(f) > -0.5) for (const j of side ? [0.2, 0.55] : [-0.5, 0, 0.5]) { const e = side ? add(to, mul(f, -F.w * (0.1 + j * 0.9))) : add(to, mul(x, j * F.w * 1.1)), p = cam.px(up(e, F.h * 0.3)), q = cam.px(add(up(e, F.h * 0.62), mul(f, -F.w * 0.55))); s += taperLine([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 1], q].map((v) => v.slice(0, 2)), lineW(cam.k) * 0.5, { a: 0, b: 0.6 }); } }
  const fw = cam.dir(mv(solved(st).M, [0, 0, 1])); logLeg({ owner: `${st.P.id}.${S}`, fig: st.P.id, hip: cam.px(J["hip" + S]).slice(0, 2), knee: cam.px(J["knee" + S]).slice(0, 2), ankle: cam.px(an).slice(0, 2), heel: cam.px(he).slice(0, 2), toe: cam.px(to).slice(0, 2), k: 1, headH: cam.k, fwd: [fw[0], 0], fore: 0.9, creature: true, planted: he[1] < 0.03 });
  return s;
}

// ---------- the painter
export function layersOf(st, cam) {   // the person without arms: lower, torso, head, each with its solid
  const L = st.P.draw(st, cam), T = torsoRings(st), out = [];
  if (L.headBack) out.push({ id: `${st.P.id}.hairBack`, svg: L.headBack, own: st });
  out.push({ id: `${st.P.id}.lower`, svg: L.lower, own: st, solid: L.lowerRings?.length ? ringSolid(`${st.P.id}.lower`, st, L.lowerRings, cam, { gap: 0.2 }) : null, multi: L.lowerSets?.map((r) => ringSolid(`${st.P.id}.lower`, st, r, cam, { gap: 0.2 })) });
  const torso = { id: `${st.P.id}.torso`, svg: L.torso, own: st, solid: ringSolid(`${st.P.id}.torso`, st, T, cam) };
  if (L.lowerOver) out.splice(out.length - 1, 0, torso); else out.push(torso);
  out.push({ id: `${st.P.id}.head`, svg: L.headFront, own: st, solid: ringSolid(`${st.P.id}.head`, st, headRings(st), cam, { gap: 0.1 }), over: L.over });
  return out;
}
export function scene(people, solids = [], cam) {
  const notes = [], zP = (st) => cam.z(solved(st).J.chest), items = [];
  const groups = [...people.map((st) => ({ z: (cam.z(solved(st).J.chest) + cam.z(solved(st).J.pelvis)) / 2 + (st.zBias ?? 0), L: () => layersOf(st, cam) })), ...solids.map((q) => ({ z: q.z(cam), L: () => [{ id: q.id, svg: q.svg(cam), solid: q.rings ? ringSolid(q.id, null, q.rings, cam, { gap: q.gap ?? 0.1 }) : { id: q.id, sign: (p) => q.sign(p, cam), inside: q.inside } }] }))].sort((a, b) => a.z - b.z);
  for (const g of groups) items.push(...g.L());
  const slots = items.map(() => []); slots.push([]);
  const signOf = (it, p, bias) => { if (it.multi) { let s = 0; for (const m of it.multi) { const v = m.sign(p, bias); if (v) s = s === 1 || v === 1 ? 1 : v; } return s; } return it.solid ? it.solid.sign(p, bias) : 0; }, insOf = (it, p) => (it.multi ? Math.max(...it.multi.map((m) => m.inside(p))) : it.solid?.inside(p) ?? 0);
  for (const st of people) for (const S of ["L", "R"]) {
    if (st.hide?.[S]) continue;
    const A = armArt(st, S, cam), own = items.findIndex((it) => it.id === `${st.P.id}.torso`), n = A.line.length, slot = Array(n).fill(null), hold = st.hands?.[S]?.ignore ?? [];
    const farSide = A.farArm;
    A.line.forEach((q, i) => {
      let lo = -1, hi = items.length, any = false;
      items.forEach((it, j) => {
        if (!it.solid && !it.multi) return; const mine = it.own === st;
        if (mine && (it.id.endsWith(".torso")) && q.v < 0.45) { const f = farSide ? -1 : 1; any = true; if (f > 0) lo = Math.max(lo, j); else hi = Math.min(hi, j); return; }
        const deep = mine && q.v < 0.6 ? 0 : insOf(it, q.p), tol = q.hand ? 0.1 : mine ? 0.12 : 0.07; if (deep > tol && !hold.includes(it.id)) notes.push({ kind: "THROUGH", who: `${st.P.id}.${S}`, text: `${q.hand ? "hand" : q.v > 1 ? "forearm" : "upper arm"} ${deep.toFixed(2)} hh inside ${it.id}`, v: deep });
        const f = signOf(it, q.p, mine && !farSide ? 0.24 : 0); if (f < 0 && mine && !farSide && !it.multi && it.solid && it.solid.sign(q.p, 0.24, -0.1) === 0) return; if (!f) return; any = true; if (f > 0) lo = Math.max(lo, j); else hi = Math.min(hi, j);
      });
      if (!any) return;
      if (lo >= hi) { notes.push({ kind: "LAYER", who: `${st.P.id}.${S}`, text: `at ${q.v.toFixed(2)} in front of ${items[lo].id} but behind ${items[hi].id}`, v: 1 }); slot[i] = lo + 1; } else slot[i] = lo >= 0 ? lo + 1 : hi;
    });
    for (let i = 0; i < n; i++) if (slot[i] === null) { let a = i, b = i; while (a >= 0 && slot[a] === null) a--; while (b < n && slot[b] === null) b++; const u = a < 0 ? b : b >= n ? a : i - a <= b - i ? a : b; slot[i] = -1 - (slot[u] ?? own + 1); } for (let i = 0; i < n; i++) if (slot[i] < 0) slot[i] = -1 - slot[i];
    // short flickers join their neighbours
    const runs = []; slot.forEach((v, i) => { const r = runs[runs.length - 1]; if (r && r.v === v) r.b = i; else runs.push({ v, a: i, b: i }); });
    for (let r = 0; r < runs.length; r++) if (runs.length > 1 && runs[r].b - runs[r].a < 2) { const p = runs[r - 1] ?? runs[r + 1]; if (runs[r - 1]) runs[r - 1].b = runs[r].b; else runs[r + 1].a = runs[r].a; runs.splice(r--, 1); void p; }
    for (let r = 1; r < runs.length; r++) if (runs[r].v === runs[r - 1].v) { runs[r - 1].b = runs[r].b; runs.splice(r--, 1); }
    if (runs.length === 1) slots[runs[0].v].push({ z: A.z, svg: A.svg });
    else {
      const id = uid("a"), W = 0.26 * cam.k, px = A.line.map((q) => cam.px(q.p)); slots[Math.min(...runs.map((r) => r.v))].unshift({ z: -99, svg: `<defs><g id="${id}">${A.svg}</g></defs>` });
      for (const r of runs) { const e0 = r.a === 0, e1 = r.b === n - 1, pts = px.slice(Math.max(0, r.a - 1), Math.min(n, r.b + 2)), sh = []; for (let i = 1; i < pts.length; i++) { const w = r.a + i > 22 ? W * 1.5 : W; const u = [pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]], l = Math.hypot(...u) || 1, nx = -u[1] / l * w, ny = u[0] / l * w; sh.push(poly([[pts[i - 1][0] + nx, pts[i - 1][1] + ny], [pts[i][0] + nx, pts[i][1] + ny], [pts[i][0] - nx, pts[i][1] - ny], [pts[i - 1][0] - nx, pts[i - 1][1] - ny]])); if (i < pts.length - 1 || e1) sh.push(poly(Array.from({ length: 14 }, (_, q) => [pts[i][0] + Math.cos(TAU * q / 14) * w, pts[i][1] + Math.sin(TAU * q / 14) * w]))); }
        if (e0) sh.push(poly(Array.from({ length: 14 }, (_, q) => [pts[0][0] + Math.cos(TAU * q / 14) * W * 1.3, pts[0][1] + Math.sin(TAU * q / 14) * W * 1.3])));
        const c = uid("a"); slots[r.v].push({ z: cam.z(A.line[Math.round((r.a + r.b) / 2)].p), svg: `<clipPath id="${c}">${sh.map((d) => `<path d="${d}"/>`).join("")}</clipPath><g clip-path="url(#${c})"><use href="#${id}"/></g>` }); }
    }
  }
  let svg = ""; const put = (L) => L.sort((a, b) => a.z - b.z).map((q) => q.svg).join("");
  items.forEach((it, j) => { svg += put(slots[j]) + it.svg; }); svg += put(slots[items.length]) + items.map((it) => it.over ?? "").join("");
  void zP; return { svg, notes };
}
