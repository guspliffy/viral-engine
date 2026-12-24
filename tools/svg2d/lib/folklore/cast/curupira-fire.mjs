// THE CURUPIRA, ITS HAIR: a long mane of real flame that burns the wrong way. Designed + coded by Opus (creative director), 24 Dec 2026, from creature-face-v2 / key-i1-v3.
// ============================== USAGE ==============================
//   import { mane, sparks, frame } from "./folklore/cast/curupira-fire.mjs";     CU.resetIds() + CU.mood() first, once per frame. head() of curupira-head.mjs already draws its mane: use mane() alone only without a face.
//   const m = mane({ x, y, h, yaw, pitch, roll, t, ... })  -> { back, front, svg, tips: [[x, y] ...] }     x, y, h, yaw, pitch, roll exactly as in head(). back = behind the skull, front = beside the cheeks + the thin curtain over the brow.
//      wind -1..1 (screen; + = the ends blow to the right)   calm 0..1 (1 = nearly still: 21, 22)   len 1 (length)   lick 1 (length of the licks)   lod 0..3 (left out = by h)   fire 0..1 (0 = burnt down to dark red; 1 = full)   curtain true | false   seed   flat: colour (one flat shape, no lines: a shadow)
//      It falls BEHIND the ear line: brow, cheek and jaw stay free at every yaw. Red outside, orange, yellow next to the face; thin dark red edge, never black.
//   flameBody(points, { w, h, t, seed, face, out, nl, ll })  -> { red, or, ye, ln }     one S-shaped body of flame along screen points (path data, no fill)
//   sparks({ from: [x, y], to: [x, y], t, n = 12, spread = 160, r = 6, seed })  -> svg      embers that rise out of the ground (from, +- spread) and are pulled into the hair (to). Loop of t.
//   LOOP = 2 s: every flame is a pure loop of t with this period (t and t + 2 give the same picture).
// HOW IT BURNS: locks stream DOWN from the parting like wet hair; the licks along them swing out, turn up at the tip like the crest of a wave, travel UP into the scalp and die there. It never stands up like a camp fire.
// ===================================================================
import * as CU from "../../legend-cu-look.mjs";
const { M, E, INK, lerp, clamp, mix } = CU;
export const LOOP = 2;
const D2R = Math.PI / 180, TAU = Math.PI * 2, f1 = (v) => Math.round(v * 10) / 10, P2 = (p) => `${f1(p[0])} ${f1(p[1])}`;
const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453; return s - Math.floor(s); };
const fr = (v) => v - Math.floor(v), sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
// the head's own space: x right, y down, z to the front, unit = h; (0, 0, 0) = on the axis of the head at the middle of the face
export function frame({ x, y, h, yaw = 0, pitch = 0, roll = 0, soft = 1 }) {
  const c = (d) => Math.cos(d * D2R), s = (d) => Math.sin(d * D2R), cy = c(yaw), sy = s(yaw), cp = c(pitch * soft), sp = s(pitch * soft), cr = c(roll * soft), sr = s(roll * soft), PZ = 0.08;
  const rot = ([a, b, d]) => { const X = a * cy + d * sy, Z = d * cy - a * sy, Y = b * cp + Z * sp, Z2 = Z * cp - b * sp; return [X * cr - Y * sr, X * sr + Y * cr, Z2]; };
  const o0 = rot([0, 0, PZ]), out = ([X, Y, Z]) => { const k = 1 / (1 - 0.2 * Z); return [x + h * (X - o0[0]) * k, y + h * (Y - o0[1]) * k, Z]; };
  return { rot, out, P: (a, b, d) => out(rot([a, b, d])), h, yaw, pitch, roll };
}
export const lodOf = (h) => (h >= 800 ? 3 : h >= 330 ? 2 : h >= 200 ? 1 : 0);
const rel = (a, b) => `${f1(b[0] - a[0])} ${f1(b[1] - a[1])}`, rd = (p) => [f1(p[0]), f1(p[1])];
export function smooth(p, ten = 1 / 6) { let c0 = rd(p[0]), d = "M" + P2(c0); const N = p.length - 1; for (let i = 0; i < N; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(N, i + 2)], c1 = rd(c), q = rel(c0, [c[0] - (e[0] - b[0]) * ten, c[1] - (e[1] - b[1]) * ten]) + " " + rel(c0, c1); d += i ? "s" + q : `c${rel(c0, [b[0] + (c[0] - a[0]) * ten, b[1] + (c[1] - a[1]) * ten])} ${q}`; c0 = c1; } return d.replace(/ -/g, "-"); }
export function line(p, close) { let c0 = rd(p[0]), d = "M" + P2(c0) + "l"; for (let i = 1; i < p.length; i++) { const c = rd(p[i]); d += (i > 1 ? " " : "") + rel(c0, c); c0 = c; } return d.replace(/ -/g, "-") + (close ? "z" : ""); }
const area = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a; };
// closed shape out of two smooth sides that meet in points; always the same winding, so many of them add up to one union
const leaf = (A, B) => { const all = [...A, ...B.slice().reverse()]; let a = A, b = B; if (area(all) < 0) { a = B; b = A; } return smooth(a) + "L" + smooth(b.slice().reverse()).slice(1) + "Z"; };

// ---------------------------------------------------------------- the scalp (unit h, head space)
const DOME = (th, a, k = 1.05) => { const s = Math.sin(th * D2R), c = Math.cos(a * D2R); return [Math.sin(a * D2R) * s * .235 * k, -.345 - Math.cos(th * D2R) * .245 * k, c * s * (c > 0 ? .215 : .245) * k]; };
const ON = (x, y, k = 1.05) => { const q = clamp((y + .345) / .245, -1, 0), r2 = 1 - q * q - (x / .243) ** 2; return [x, y - (k - 1) * .2, Math.sqrt(Math.max(0, r2)) * .215 * k + .012]; };
// a body of flame along a spine of screen points: big S, thick belly, pointed end that curls out. face = where the face is seen from it (-1 .. 1 along its normal): there it burns yellow. out = side of its licks
export function flameBody(pts, o) {
  const { w, h, t = 0, seed: id = 0, face = 1, out = -1, nl = 3, ll = .15, am = 1, lod = 2, thin = 0, tones = 3 } = o, w1 = TAU / LOOP, ph = rnd(id, 9) * TAU, N = pts.length;
  const at = (u) => { const g = clamp(u) * (N - 1), i = Math.min(N - 2, Math.floor(g)), k = g - i, A = pts[i], B = pts[i + 1], a = pts[Math.max(0, i - 1)], c = pts[Math.min(N - 1, i + 2)]; const q = (z) => .5 * (2 * A[z] + (B[z] - a[z]) * k + (2 * a[z] - 5 * A[z] + 4 * B[z] - c[z]) * k * k + (3 * A[z] - a[z] - 3 * B[z] + c[z]) * k ** 3), d = (z) => .5 * (B[z] - a[z] + 2 * (2 * a[z] - 5 * A[z] + 4 * B[z] - c[z]) * k + 3 * (3 * A[z] - a[z] - 3 * B[z] + c[z]) * k * k), dx = d(0), dy = d(1), L = Math.hypot(dx, dy) || 1; return { p: [q(0), q(1)], d: [dx / L, dy / L], nn: [-dy / L, dx / L] }; };
  const W = (u) => w * (thin ? Math.sin(Math.PI * clamp(u * .8 + .2)) ** .8 * (1 + .14 * Math.sin(u * 9 + w1 * t + ph)) : (.34 + .66 * sm(0, .4, u)) * (1 - sm(.5, 1, u) ** 1.7) * (1 + .13 * am * Math.sin(u * 8 + w1 * t + ph)));
  const sway = (u) => h * am * (thin ? .008 : .024) * sm(.15, .7, u) * (Math.sin(u * 7.5 + w1 * t + ph) + .35 * Math.sin(u * 13 + 2 * w1 * t + ph * 2)), P = (u, c) => { const z = at(u), s = sway(u) + c; return [z.p[0] + z.nn[0] * s, z.p[1] + z.nn[1] * s]; };
  const band = (ua, ub, k, e, q0, nt) => { const A = [], B = [], m = thin ? 6 : lod > 1 ? 9 : 6; for (let i = 0; i <= m; i++) { const v = i / m, u = lerp(ua, ub, v), wv = W(u) * k * (ua > 0 || ub < 1 ? Math.sin(Math.PI * clamp(v * .97 + .015)) ** .55 : 1), r = (thin ? .05 : .2) * am * Math.sin(u * 15 + 2 * w1 * t + ph + q0), c = e * W(u); A.push(P(u, c + wv * (1 + r))); B.push(P(u, c - wv * (1 - r))); }
    let d = leaf(A, B);
    // a lick leaves the body downward, swings out and turns up at its tip like the crest of a wave; it travels UP into the scalp and dies there
    for (let j = 0; j < nt; j++) { const u = fr((j + .6 * rnd(id, j + 20)) / nt - t / LOOP), env = Math.sin(Math.PI * clamp(u * .94 + .03)) ** .75 * sm(o.u0 ?? .1, (o.u0 ?? .1) + .2, u) * (1 - .5 * (1 - am)); if (env < .05) continue;
      const sg = rnd(id, j + 40) < .78 ? out : -out, big = lerp(.7, 1.45, rnd(id, j + 60)) * (sg === out ? 1 : .55), kk = q0 === 0 ? 1 : q0 === 1 ? .72 : .46, uu = .06 + .86 * u, L = ll * h * env * big, z = at(uu), KK = kk, f0 = Math.atan2(z.d[1], z.d[0]), M_ = lod > 2 ? 6 : lod > 1 ? 5 : 4, turn = 1.25 + .8 * rnd(id, j + 90) + .2 * Math.sin(w1 * t + j * 2 + ph), A2 = [], B2 = []; let q = P(uu, sg * W(uu) * (q0 ? .3 : .42)); q = [q[0] - z.d[0] * L * .4, q[1] - z.d[1] * L * .4];
      for (let i = 0; i <= M_; i++) { const v = i / M_ * KK, an = f0 + sg * (.05 + turn * sm(.05, .8, v)) - sg * .75 * sm(.62, 1, v), wd = L * .17 * (kk < 1 ? kk * .86 : 1) * Math.sin(Math.PI * clamp(.04 + .96 * (i / M_) ** .8)) ** .8 * 1.1, n = [-Math.sin(an), Math.cos(an)]; A2.push([q[0] + n[0] * wd, q[1] + n[1] * wd]); B2.push([q[0] - n[0] * wd, q[1] - n[1] * wd]); q = [q[0] + Math.cos(an) * L * 1.35 * kk / M_, q[1] + Math.sin(an) * L * 1.35 * kk / M_]; }
      d += leaf(A2, B2); }
    return d; };
  const nt = lod > 0 ? nl : Math.min(1, nl), red = band(0, 1, 1, 0, 0, nt), or = tones > 1 ? band(thin ? .03 : 0, thin ? .9 : .95, thin ? .62 : .64, face * (thin ? .1 : .24), 1, nt) : "", ye = tones > 2 ? band(thin ? .06 : .05, thin ? .72 : .84, (thin ? .3 : .3) * (o.yk ?? 1), face * (thin ? .22 : .42), 2, thin ? 0 : nt) : "";
  let ln = ""; if (!thin && lod > 2) for (let j = 0; j < 2; j++) { const a = .16 + .3 * rnd(id, j + 70), b = a + .3 + .22 * rnd(id, j + 75), e = (rnd(id, j + 80) - .5) * 1.25, A = [], B = []; for (let i = 0; i <= 6; i++) { const u = lerp(a, b, i / 6), k = h * .0028 * Math.sin(Math.PI * clamp(i / 6 * .94 + .03)); A.push(P(u, e * W(u) + k)); B.push(P(u, e * W(u) - k)); } ln += leaf(A, B); }
  return { red, or, ye, ln, tip: P(1, 0) };
}
// [azimuth, where it ends (y, .5 = jaw tip), how far it swings out, half width, start on the parting, licks]
const FALL = [[104, .12, .1, .06, .06, 2], [112, .44, .19, .084, .02, 4], [128, .6, .2, .1, -.02, 4], [146, .42, .12, .1, -.08, 3], [164, .66, .08, .1, -.13, 3]];
export function mane(o) {
  const { h, t = 0, wind = 0, calm = 0, len = 1, fire = 1, curtain = true, seed = 3 } = o, lod = o.lod ?? lodOf(h), F = frame(o), G = frame({ ...o, soft: .45 }), am = 1 - .75 * calm;
  const cR = mix("#3a0f10", E.flameR, fire), cO = mix("#5c1810", E.flameO, fire), cY = mix("#8a3014", E.flameY, fire), cD = mix(mix(E.emberD, INK, .45), INK, .5 * (1 - fire)), lw = Math.max(1, h * .0042), tips = [], mid = F.P(0, 0, .1), items = [];
  const add = (pts3, w, id, op) => { const pts = pts3.map(F.out), z = pts3.reduce((s, p) => s + p[2], 0) / pts3.length, m = pts[Math.floor(pts.length * .6)], a = pts[Math.floor(pts.length * .6) - 1], L = Math.hypot(m[0] - a[0], m[1] - a[1]) || 1, nn = [-(m[1] - a[1]) / L, (m[0] - a[0]) / L], face = clamp((nn[0] * (mid[0] - m[0]) + nn[1] * (mid[1] - m[1])) / (h * .12), -1, 1), b = flameBody(pts, { w: w * h, h, t, seed: id, face, out: op.out ?? -Math.sign(face || 1), nl: op.nl, ll: .235 * (op.lk ?? 1) * (o.lick ?? 1), am, lod, thin: op.thin, u0: op.u0, yk: clamp(1.35 - Math.hypot(mid[0] - m[0], mid[1] - m[1]) / (h * .42), .3, 1) }); tips.push(b.tip); items.push({ ...b, z, kind: op.kind }); };
  // the falls: from the parting over the skull, down BEHIND the ear line, out and away at the jaw
  for (const sd of [-1, 1]) (lod ? FALL : FALL.slice(1)).forEach(([a0, end, out, w, zs, nl], i) => {
    const id = i * 2 + (sd > 0) + seed, a = sd * (a0 + 4 * (rnd(id, 4) - .5)), sa = Math.sin(a * D2R), ca = Math.cos(a * D2R), top = [[sd * .006, -.6, zs], DOME(38, a, 1.09), DOME(74, a, 1.1), [sa * .262, -.24, ca * .262]].map(F.rot), Y1 = lerp(-.24, end * lerp(.92, 1.08, rnd(id, 5)), len), p = top.slice(); let q = top[3], u0 = [sa * .262, -.24, ca * .262];
    for (let k = 1; k <= 6; k++) { const u = k / 6, s = .262 + out * (.85 * u ** 1.6 + .35 * sm(.72, 1, u)) + .042 * Math.sin(u * 6.6 + 1 + id * 1.7) * sm(0, .3, u), v = [Math.sign(sa) * (Math.abs(sa) * .262 + (s - .262)), lerp(-.24, Y1, u) - .05 * sm(.8, 1, u), ca * .262 - .03 * u], g1 = G.rot(v), g0 = G.rot(u0); u0 = v; q = [q[0] + g1[0] - g0[0] + wind * .05 * u, q[1] + g1[1] - g0[1], q[2] + g1[2] - g0[2]]; p.push(q); }
    add(p, w * (lod ? 1 : 1.2), id, { kind: 1, nl: lod > 1 ? nl : 2, u0: .16, out: -sd }); });
  // the cap: from the middle parting over the edge of the forehead to the temple; it ends there
  for (const sd of [-1, 1]) { const L = [[[[.0, -.535], [.05, -.6], [.125, -.588], [.195, -.51], [.24, -.4], [.252, -.28], [.268, -.18], [.31, -.12]], .05, 1], [[[.0, -.53], [.045, -.568], [.108, -.545], [.165, -.468], [.203, -.375], [.222, -.285], [.236, -.2]], .034, 1]];
    L.unshift([sd < 0 ? [[0, -.55], [.07, -.605], [.16, -.575], [.225, -.48], [.262, -.38], [.31, -.3], [.375, -.29]] : [[0, -.55], [.075, -.61], [.165, -.565], [.222, -.45], [.25, -.33], [.29, -.22], [.355, -.19]], .046, 1]);
    if (curtain) L.push([sd < 0 ? [[.004, -.525], [.04, -.545], [.078, -.505], [.088, -.43], [.078, -.36], [.082, -.315]] : [[.004, -.525], [.045, -.55], [.092, -.5], [.108, -.42], [.128, -.35], [.124, -.305]], .0145, 2]); if (curtain && lod > 0) L.push([sd < 0 ? [[.02, -.54], [.07, -.548], [.12, -.49], [.146, -.42], [.172, -.36]] : [[.02, -.54], [.066, -.54], [.115, -.48], [.15, -.43], [.182, -.35]], .012, 2]);
    L.forEach(([P, w, kind], i) => add(P.map(([x, y]) => F.rot(ON(x * sd, y, i > 1 ? 1.05 : 1.09))), w, 40 + i * 2 + (sd > 0), { kind: kind + 1, nl: i > 1 ? 0 : 2, u0: .34, lk: .7, out: -sd, thin: i > 1 ? 1 : 0 })); }
  // torn-off flames beside the hair: they fly up and are pulled back in
  let off = "", offO = ""; if (lod > 0) for (let i = 0; i < 6; i++) { const u = fr(rnd(i, 12) + i / 6 - t / LOOP), sd = i % 2 ? 1 : -1, L = h * .036 * Math.sin(Math.PI * u) ** .7 * lerp(.7, 1.3, rnd(i, 14)), g = G.rot([sd * (.3 + .13 * Math.sin(Math.PI * u) + .06 * u), lerp(-.5, .4, u), -.12]), c = F.out(g), lean = sd * (.5 - .8 * u), Q = (a, b) => [c[0] + (Math.sin(lean) * a + Math.cos(lean) * b) * L, c[1] + (-Math.cos(lean) * a + Math.sin(lean) * b) * L]; if (L < h * .009) continue; off += leaf([Q(-1.2, .1), Q(-.3, .5), Q(.6, .22), Q(1.6, .35 * sd)], [Q(-1.2, .1), Q(-.4, -.42), Q(.5, -.3), Q(1.6, .35 * sd)]); offO += leaf([Q(-.8, .1), Q(-.2, .25), Q(.8, .1)], [Q(-.8, .1), Q(-.2, -.2), Q(.8, .1)]); }
  const J = (L, k) => L.map((v) => v[k]).join("");
  if (o.flat) { const d = `<path d="${J(items.filter((v) => v.kind < 3), "red") + off}" fill="${o.flat}"/>`; return { back: d, front: "", svg: d, tips }; }
  const pt = (d, c, extra = "") => (d ? `<path d="${d}" fill="${c}"${extra}/>` : ""), st = (w) => ` stroke="${cD}" stroke-width="${f1(w)}" stroke-linejoin="round" paint-order="stroke"`, fl = (L, k = 2) => (L.length > 1 && lod > 0 && k === 2 ? L.sort((a, b) => a.z - b.z).map((v) => fl([v], 1.4)).join("") : L.length ? pt(J(L, "red"), cR, st(lw * k)) + pt(J(L, "or"), cO) + pt(J(L, "ye"), cY) + pt(J(L, "ln"), cD, ' opacity=".8"') : "");
  const B = items.filter((v) => v.z < 0), S = items.filter((v) => v.z >= 0), S1 = S.filter((v) => v.kind === 1), S2 = S.filter((v) => v.kind === 2), S3 = S.filter((v) => v.kind === 3);
  const back = pt(J(items.filter((v) => v.kind < 3), "red"), cR, st(lw * 2.4)) + pt(off, cR, st(lw * 1.6)) + pt(offO, cO) + fl(B), front = fl(S1) + fl(S2, 1.2) + S3.map((v) => fl([v], 2)).join("");
  return { back, front, svg: back + front, tips };
}
export function sparks({ from, to, t = 0, n = 12, spread = 160, r = 6, seed = 1 }) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const u = fr(rnd(i, seed) + t / LOOP), e = u * u * (3 - 2 * u), x0 = from[0] + (rnd(i, seed + 1) * 2 - 1) * spread, y0 = from[1] + (rnd(i, seed + 2) - .5) * spread * .2, x1 = to[0] + (rnd(i, seed + 3) - .5) * spread * .6, y1 = to[1] + (rnd(i, seed + 4) - .5) * spread * .5;
    const at = (v) => [lerp(x0, x1, v * v) + Math.sin(v * 9 + i) * spread * .1 * (1 - v), lerp(y0, y1, v)], a = at(e), b = at(Math.max(0, e - .012 - .02 * u)), k = r * lerp(.5, 1.25, rnd(i, seed + 5)) * Math.min(1, u * 8) * Math.min(1, (1 - u) * 7); if (k < .4) continue;
    const d = Math.atan2(a[1] - b[1], a[0] - b[0]), q = (l, w) => [a[0] + Math.cos(d) * l * k - Math.sin(d) * w * k, a[1] + Math.sin(d) * l * k + Math.cos(d) * w * k];
    s += `<path d="M${P2(q(1.9, 0))}L${P2(q(-.2, .75))}L${P2(q(-2.3, 0))}L${P2(q(-.3, -.8))}Z" fill="${i % 3 ? E.ember : E.flameO}"/>` + (i % 2 ? `<path d="M${P2(q(1, 0))}L${P2(q(-.1, .34))}L${P2(q(-1.2, 0))}L${P2(q(-.1, -.34))}Z" fill="${E.emberCore}"/>` : "");
  }
  return s;
}
