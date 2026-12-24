// THE CLOWN of "We don't have a clown": something that wears a costume sewn from children's blankets. Designed + coded by Opus (director), 24 Dec 2026, from design/ref/clown-big-v2.jpg.
// ============================== USAGE ==============================
//   SHOTS USE THE READY POSES in ../../legend-cl-clown.mjs (one function per framing); this file is the body under them.      CL.resetIds() + CL.mood() first, once per frame
//   clown({ x, y, k (MASK centre, px per mask height), yaw, pitch, roll, eyes: "far" (black holes, one cold point) | "near" (wet eyes deep in the holes), look [x, y], crack 0..1 (the crooked second mouth), dark 0..1 (half of the face black, default .5),
//           bk (body scale, default k), body: { neck [x, y], hip [x, y], hump (+ = back bends to screen right), w, turn -1..1 }, L / R: { at [x, y] (wrist), ang (deg the glove points, 90 = down), pose: "hang" | "lay" | "reach" | "hold" | "pinch" | "fist", bend -1 | 1 (elbow left / right), from (shoulder), k, hk, flip },
//           legs: { L: { at [x, y] (sole), dir, bend, front, lift, k }, R } | null, cover: null | "hood" (Toby's blanket over head and shoulders), hoodLen, wind, needle: "hole" | "L" | "R" | null, lit -1 | 1 (lit side on the screen), rim, shade 0..1, lite: true (small figure, no pictures on the cloth), t })
//     -> { svg, cape legs body collar armL armR handL handR head hood, at: { crown chin eyeL eyeR nose mouth hole neckBase hip L { tip grip wrist elbow miss } R footL footR } }      Arms and legs keep their length: a target too far away stops softly (at.L.miss px).
//   covered(o)  the whole blanket on him      thrown(o)  the blanket in the air      cloth / blanketPiece  Toby's blanket anywhere      needle(o)  chest(o)  only his chest and the hole      inDoor(o)  he fills a door      glove shoe clownHead
//   THE RULE: while anybody (or the phone) looks at him every number stays the same, only t goes on (loose threads swing). He never blinks. Pure functions of their numbers.
// ===================================================================
import * as CL from "../../legend-cl-look.mjs";
const { M, E, INK, lerp, clamp, mix, uid } = CL;
const D2R = Math.PI / 180, f1 = (v) => Math.round(v * 10) / 10, P = (p) => `${f1(p[0])} ${f1(p[1])}`;
const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 3.1) * 43758.5453; return s - Math.floor(s); };
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export function curve(p, closed = false, ten = 1 / 6) {
  const N = p.length, g = (i) => (closed ? p[(i + N) % N] : p[clamp(i, 0, N - 1)]); let d = "M" + P(p[0]);
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); d += `C${P([b[0] + (c[0] - a[0]) * ten, b[1] + (c[1] - a[1]) * ten])} ${P([c[0] - (e[0] - b[0]) * ten, c[1] - (e[1] - b[1]) * ten])} ${P(c)}`; }
  return d + (closed ? "Z" : "");
}
const poly = (p) => "M" + p.map(P).join("L") + "Z", op = (a) => (a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : "");
const fill = (d, c, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="${c}"${op(a)}/>` : "");
const line = (d, w, c, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${op(a)}/>` : "");
const inked = (d, c, w) => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`;
const clip = (d, inner) => { const id = uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const LW = (k) => Math.max(3.5, k * 0.021);
// ---------------------------------------------------------------- a line through knots, evenly sampled
function spine(pts, N = 24) {
  const g = (i) => pts[clamp(i, 0, pts.length - 1)], R = [];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 10; j++) { const u = j / 10, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; R.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3))); }
  R.push(pts[pts.length - 1]); const S = [0]; for (let i = 1; i < R.length; i++) S.push(S[i - 1] + Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]));
  const L = S[S.length - 1] || 1, C = []; let j = 0;
  for (let i = 0; i <= N; i++) { const s = L * i / N; while (j < S.length - 2 && S[j + 1] < s) j++; const u = (s - S[j]) / ((S[j + 1] - S[j]) || 1); C.push([lerp(R[j][0], R[j + 1][0], u), lerp(R[j][1], R[j + 1][1], u)]); }
  const T = C.map((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
  return { L, pos: (u) => { const q = clamp(u, -0.2, 1.2) * N, i = clamp(Math.floor(q), 0, N - 1), v = q - i; return { c: [lerp(C[i][0], C[i + 1][0], v), lerp(C[i][1], C[i + 1][1], v)], t: [lerp(T[i][0], T[i + 1][0], clamp(v)), lerp(T[i][1], T[i + 1][1], clamp(v))] }; } };
}
const widths = (w, u) => { const q = clamp(u) * (w.length - 1), i = Math.min(w.length - 2, Math.floor(q)), v = q - i, s = v * v * (3 - 2 * v); return lerp(w[i], w[i + 1], s); };
// ---------------------------------------------------------------- the children's blankets: [cloth, figure colour, motif]
const CLOTH = { duck: ["duck", "duckF"], train: ["train", "trainF"], moon: ["moonP", "moonF"], rab: ["rab", "rabF"], knit: ["knit", "knitF"], check: ["check", "checkF"], teal: ["teal", "tealF"], sand: ["sand", "sandF"], plum: ["plum", "plumF"], bear: ["bear", "bearF"] };
const MOTIF = {   // size 1, drawn round 0 0
  duck: (a, b) => `<path d="M-.42 .02C-.3 .36 .3 .38 .38 .02C.4-.1 .3-.14 .18-.06C.2-.12 .22-.16 .2-.24C.17-.44-.12-.44-.14-.22L-.3-.16L-.14-.1C-.13 0-.2 .02-.42 .02Z" fill="${a}"/><circle cx="-.02" cy="-.26" r=".04" fill="${b}"/><path d="M0 .08Q.12 .22 .26 .08" fill="none" stroke="${b}" stroke-width=".05"/>`,
  train: (a, b) => `<path d="M-.42 .16V-.12H-.1V-.34H.22V-.12H.34V-.3H.44V.16Z" fill="${a}"/><path d="M-.03-.26H.14V-.12H-.03Z" fill="${b}"/><circle cx="-.24" cy=".2" r=".11" fill="${a}" stroke="${b}" stroke-width=".05"/><circle cx=".2" cy=".2" r=".11" fill="${a}" stroke="${b}" stroke-width=".05"/>`,
  moon: (a) => `<path d="M.1-.36C-.34-.3-.36 .3 .1 .36C-.1 .2-.12-.2 .1-.36Z" fill="${a}"/><circle cx=".32" cy="-.12" r=".05" fill="${a}"/>`,
  rab: (a, b) => `<path d="M-.2-.06C-.34-.5-.14-.62-.06-.16H.06C.14-.62 .34-.5 .2-.06C.34 .1 .26 .36 0 .36C-.26 .36-.34 .1-.2-.06Z" fill="${a}"/><circle cx="-.09" cy=".06" r=".035" fill="${b}"/><circle cx=".09" cy=".06" r=".035" fill="${b}"/><path d="M-.05 .17L.05 .17L0 .23Z" fill="${b}"/>`,
  plum: (a) => `<path d="M0-.3L.08-.09L.3-.08L.13 .06L.19 .28L0 .15L-.19 .28L-.13 .06L-.3-.08L-.08-.09Z" fill="${a}" opacity=".7"/>`,
  bear: (a, b) => `<circle cx="-.24" cy="-.24" r=".13" fill="${a}"/><circle cx=".24" cy="-.24" r=".13" fill="${a}"/><ellipse rx=".34" ry=".31" fill="${a}"/><ellipse cy=".1" rx=".15" ry=".12" fill="${b}" opacity=".45"/><circle cx="-.13" cy="-.06" r=".04" fill="${b}"/><path d="M.09-.1L.17-.02M.17-.1L.09-.02" stroke="${b}" stroke-width=".04"/><ellipse cy=".06" rx=".05" ry=".035" fill="${b}"/>`,
};
const motif = (kind, x, y, s, ang, a, b) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)}) scale(${f1(s)})">${MOTIF[kind](a, b)}</g>`;
// ---------------------------------------------------------------- a sewn tube: rows of patches along a spine. rows: [u0, u1, [v splits], [cloth names]]
function sewn(o) {
  const { pts, w, k, rows, seed = 1, lit = 1, rim = null, rimSide = -1, t = 0 } = o, S = spine(pts, o.N ?? 24), lumps = o.lumps ?? [];
  const W = (u, v) => { let q = widths(w, u) * (1 + 0.035 * Math.sin(u * 17 + seed * 2.3 + (v > 0 ? 1.7 : 0))); for (const [a, s, h, b] of lumps) if (Math.sign(v) === s) q += h * k * Math.exp(-(((u - a) / b) ** 2)); return q; };
  const at = (u, v) => { const { c, t: T } = S.pos(u), h = W(u, v) * v; return [c[0] + T[1] * h, c[1] - T[0] * h]; };
  const ang = (u) => { const { t: T } = S.pos(u); return Math.atan2(T[1], T[0]) / D2R - 90; };
  const sil = [], N = 16; for (let i = 0; i <= N; i++) sil.push(at(i / N, 1)); if (o.capB) { const { c, t: T } = S.pos(1), h = W(1, 1); sil.push([c[0] + T[0] * h * .5, c[1] + T[1] * h * .5]); } for (let i = N; i >= 0; i--) sil.push(at(i / N, -1)); if (o.capA) { const { c, t: T } = S.pos(0), h = W(0, 1); sil.push([c[0] - T[0] * h * .55, c[1] - T[1] * h * .55]); }
  const dS = curve(sil, true, 0.15), lw = LW(k), jit = (u, v, q) => at(u + 0.012 * Math.sin(v * 9 + q * 5 + seed), v);
  let base = "", seams = "", ticks = "";
  const seam = (a, b, n, q) => { const pp = Array.from({ length: n + 1 }, (_, i) => { const s = i / n; return jit(lerp(a[0], b[0], s), lerp(a[1], b[1], s), q); }); seams += curve(pp); const len = pp.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pp[i - 1][0], p[1] - pp[i - 1][1]) : 0), 0), m = Math.max(2, Math.round(len / (k * .085))); for (let i = 0; i < m; i++) { const s = (i + .5) / m * n, j = Math.min(n - 1, Math.floor(s)), r = s - j, c = [lerp(pp[j][0], pp[j + 1][0], r), lerp(pp[j][1], pp[j + 1][1], r)], dx = pp[j + 1][0] - pp[j][0], dy = pp[j + 1][1] - pp[j][1], l = Math.hypot(dx, dy) || 1, h = k * (.03 + .014 * rnd(seed + i, q)), sk = (rnd(seed + i, q + 9) - .5) * .6; const nx = -dy / l + dx / l * sk, ny = dx / l + dy / l * sk; ticks += `M${P([c[0] - nx * h, c[1] - ny * h])}L${P([c[0] + nx * h, c[1] + ny * h])}`; } };
  rows.forEach(([u0, u1, sp, names], r) => {
    const V = [-1.08, ...sp, 1.08];
    names.forEach((nm, i) => {
      const v0 = V[i], v1 = V[i + 1], q = r * 7 + i, [cb, cf] = CLOTH[nm], a = [], c0 = M[cb], n = 5; for (let j = 0; j <= n; j++) a.push(jit(u0, lerp(v0, v1, j / n), q)); for (let j = 1; j <= 3; j++) a.push(jit(lerp(u0, u1, j / 3), v1, q)); for (let j = 1; j <= n; j++) a.push(jit(u1, lerp(v1, v0, j / n), q)); for (let j = 1; j < 3; j++) a.push(jit(lerp(u1, u0, j / 3), v0, q));
      const d = poly(a); let inn = ""; const s = k * (o.motif ?? .2) * (nm === "bear" ? 1.7 : nm === "rab" ? 1.35 : 1), wd = widths(w, (u0 + u1) / 2), du = s * 1.12 / S.L, dv = s * 1.2 / Math.max(1, wd);
      const fc = mix(M[cf], c0, .16);
      if (o.lite) { } else if (MOTIF[nm]) { const nu = Math.max(1, Math.round((u1 - u0) / du)), nv = Math.max(1, Math.round((Math.min(1, v1) - Math.max(-1, v0)) / dv)); for (let iu = 0; iu < nu; iu++) for (let iv = 0; iv < nv; iv++) { const u = u0 + (iu + .5) * (u1 - u0) / nu, vA = Math.max(-1, v0), vB = Math.min(1, v1), v = vA + (iv + .5 + (iu % 2 ? .22 : -.12)) * (vB - vA) / nv, p = at(u, v); inn += motif(nm, p[0], p[1], s * (.86 + .2 * rnd(q, iu * 5 + iv)), ang(u) + (o.turn ?? 0) + (rnd(q + iv, iu) - .5) * 26, fc, mix(c0, INK, .45)); } }
      else if (nm === "check") { let g = ""; for (let v = -1; v < 1.01; v += .34) g += `M${P(at(u0, v))}L${P(at(u1, v))}`; for (let u = u0; u < u1; u += .19 * k * .9 / S.L * 1.2) g += `M${P(at(u, v0))}L${P(at(u, v1))}`; inn += line(g, k * .055, M.checkF, .4); }
      else if (nm === "knit") { let g = ""; const st = .05 * k / S.L; for (let u = u0; u < u1; u += st) for (let v = Math.max(-1, v0); v < Math.min(1, v1); v += .2) { const p = at(u, v), m = at(u + st * .7, v + .1), z = at(u, v + .2); g += `M${P(p)}L${P(m)}L${P(z)}`; } inn += line(g, k * .013, M.knitF, .6); }
      else if (nm === "teal") { let g = ""; for (let i2 = 0; i2 < 5; i2++) g += curve([at(u0, v0 + i2 * .3), at((u0 + u1) / 2, v0 + i2 * .3 + .16), at(u1, v0 + i2 * .3)]); inn += line(g, k * .018, M.tealF, .45); }
      else { let g = ""; for (let j = 0; j < 14; j++) { const p = at(lerp(u0, u1, rnd(q, j)), lerp(v0, v1, rnd(q, j + 40))); g += `M${P(p)}l${f1(k * .04)} ${f1(k * .02)}`; } inn += line(g, k * .014, M.sandF, .7); }
      // satin edge on some, dirt on all
      if (rnd(q, 77) > .62) inn += line(poly(a), k * .055, mix(M[cf], c0, .45), .8);
      base += fill(d, c0) + clip(d, inn);
      if (i) seam([u0, v0], [u1, v0], 3, q);
    });
    if (r) seam([u0, -1.02], [u0, 1.02], 7, r * 7 + 60);
  });
  const dirt = []; for (let j = 0; j < (o.dirt ?? 5); j++) { const u = rnd(seed, j + 3), v = -.8 + 1.6 * rnd(seed, j + 13), h = .08 + .12 * rnd(seed, j + 23), L2 = h * k / S.L * 1.4, Q = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.283, r = .7 + .5 * rnd(seed + j, i); return at(u + Math.cos(a) * L2 * r, v + Math.sin(a) * h * k / W(clamp(u), 1) * r); }); dirt.push(curve(Q, true)); }
  const sh = []; for (let i = 0; i <= 10; i++) sh.push(at(i / 10, -lit * (.16 + .16 * Math.sin(i * 1.55 + seed)))); for (let i = 10; i >= 0; i--) sh.push(at(i / 10, -lit * 1.15));
  const sh2 = []; for (let i = 0; i <= 10; i++) sh2.push(at(i / 10, -lit * (.62 + .12 * Math.sin(i * 2.1 + seed)))); for (let i = 10; i >= 0; i--) sh2.push(at(i / 10, -lit * 1.15));
  let folds = "", hi = ""; for (const [a, v0, b, v1] of o.folds ?? []) { folds += curve([at(a, v0), at((a + b) / 2 + .02, (v0 + v1) / 2), at(b, v1)]); hi += curve([at(a + .015, v0), at((a + b) / 2 + .04, (v0 + v1) / 2), at(b + .012, v1)]); }
  for (const u of o.creases ?? []) for (const s of [-1, 1]) folds += curve([at(u - .02, s * 1), at(u + .006, s * .62), at(u + .03, s * .28)]);
  const dark = mix(INK, M.hoodS, .12);
  let inner = base + fill(dirt.join(""), M.dirt, .3) + line(seams, k * .012, INK, .85) + line(ticks, k * .019, M.stitch) + fill(poly(sh), dark, .42) + fill(poly(sh2), dark, .42) + line(folds, k * .022, INK, .6) + line(hi, k * .013, M.maskL, .22);
  if (o.shade) inner += fill(dS, dark, o.shade);
  if (rim) { const run = [[]]; for (let i = 0; i <= 20; i++) { const p = at(i / 20, rimSide * .985), g = run[run.length - 1], z = g[g.length - 1], T = S.pos(i / 20).t; if (z && (p[0] - z[0]) * T[0] + (p[1] - z[1]) * T[1] <= k * .012) { if (g.length > 1) run.push([]); else g.pop(); continue; } g.push(p); } inner += line(run.filter((g) => g.length > 1).map((g) => curve(g)).join(""), Math.max(5, k * .034), rim, .9); }
  const thr = []; for (let j = 0; j < (o.threads ?? 3); j++) { const u = .12 + .8 * rnd(seed + j, 31), s = rnd(seed, j + 71) > .5 ? 1 : -1, a = at(u, s), l = k * (.1 + .13 * rnd(seed + j, 33)), sw = Math.sin(t * 1.7 + j * 2 + seed) * .25; thr.push(`M${P(a)}q${f1(s * l * .5)} ${f1(-l * .1)} ${f1(s * l * (.55 + sw * .4))} ${f1(l * .8)}`); }
  return { svg: `<path d="${dS}" fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"/>` + clip(dS, inner) + line(thr.join(""), k * .011, M.thread), at, S, d: dS, ang, W };
}
// ---------------------------------------------------------------- gloves: palm + three thick fingers + thumb, wrist at 0 0, fingers toward +x, size 1
const GLOVE = {
  hang: { palm: [[-.02, -.17], [.2, -.25], [.46, -.25], [.52, 0], [.46, .23], [.2, .24], [-.02, .16]], f: [[[.42, -.15], [.68, -.17], [.9, -.1]], [[.44, .01], [.74, .01], [1, .06]], [[.42, .15], [.66, .18], [.86, .22]]], th: [[.16, -.18], [.36, -.36], [.58, -.36]], grip: [.62, 0], tip: [1, .06] },
  lay: { palm: [[-.02, -.17], [.2, -.27], [.46, -.29], [.54, 0], [.46, .27], [.2, .25], [-.02, .16]], f: [[[.42, -.2], [.68, -.27], [.9, -.27]], [[.44, 0], [.74, 0], [1, .01]], [[.42, .18], [.68, .25], [.88, .27]]], th: [[.14, -.18], [.28, -.46], [.42, -.62]], grip: [.55, 0], tip: [1, 0] },
  reach: { palm: [[-.02, -.16], [.2, -.24], [.46, -.25], [.54, 0], [.46, .24], [.2, .23], [-.02, .15]], f: [[[.42, -.16], [.72, -.24], [.96, -.13]], [[.44, .01], [.8, -.03], [1.08, .06]], [[.42, .16], [.7, .2], [.94, .28]]], th: [[.14, -.16], [.36, -.4], [.6, -.42]], grip: [.8, 0], tip: [1.08, .06] },
  hold: { palm: [[-.02, -.17], [.2, -.26], [.46, -.27], [.5, 0], [.46, .26], [.2, .24], [-.02, .16]], f: [[[.42, -.17], [.62, -.18], [.72, -.17]], [[.44, 0], [.66, 0], [.78, 0]], [[.42, .16], [.62, .18], [.7, .18]]], th: [[.16, -.18], [.4, -.42], [.6, -.44]], grip: [.6, 0], tip: [.78, 0] },
  pinch: { palm: [[-.02, -.16], [.18, -.25], [.42, -.26], [.5, -.02], [.42, .24], [.18, .23], [-.02, .15]], f: [[[.4, .15], [.56, .2], [.52, .07]], [[.42, .04], [.62, .06], [.6, -.1]], [[.4, -.13], [.64, -.18], [.82, -.08]]], th: [[.16, -.17], [.42, -.36], [.74, -.2]], grip: [.82, -.13], tip: [.84, -.1] },
  fist: { palm: [[-.02, -.16], [.16, -.26], [.42, -.28], [.56, -.04], [.44, .26], [.18, .25], [-.02, .15]], f: [[[.4, -.15], [.6, -.13], [.52, -.04]], [[.42, .01], [.64, .03], [.55, .1]], [[.4, .15], [.58, .19], [.5, .22]]], th: [[.16, -.12], [.38, -.2], [.56, -.06]], grip: [.45, 0], tip: [.64, 0] },
};
export function glove(o) {
  const { x, y, ang = 90, k = 150, pose = "hang", lit = 1, rim = null } = o, G = GLOVE[pose] ?? GLOVE.hang, f = o.flip ? -1 : 1, a = ang * D2R, q = (p) => [x + (p[0] * Math.cos(a) - p[1] * f * Math.sin(a)) * k, y + (p[0] * Math.sin(a) + p[1] * f * Math.cos(a)) * k], lw = LW(k * 1.6);
  const fg = (F, w) => { const [b, m, z] = F, sd = (s) => [[b, w * 1.02], [m, w], [z, w * .92]].map(([p, h], i) => { const d = i === 0 ? [m[0] - b[0], m[1] - b[1]] : [z[0] - m[0], z[1] - m[1]], l = Math.hypot(...d) || 1; return [p[0] - d[1] / l * h * s, p[1] + d[0] / l * h * s]; }), d = [z[0] - m[0], z[1] - m[1]], l = Math.hypot(...d) || 1; return curve([...sd(-1), [z[0] + d[0] / l * w * 1.05, z[1] + d[1] / l * w * 1.05], ...sd(1).reverse()].map(q), true, .17); };
  const th = fg(G.th, .1), fs = G.f.map((F) => fg(F, .108)), pm = curve(G.palm.map(q), true), all = [pm, ...fs].join("");
  const cuffOut = curve([[-.2, -.2], [-.12, -.23], [.04, -.19], [.06, 0], [.04, .18], [-.12, .22], [-.2, .19], [-.17, 0]].map(q), true);
  const tone = (d, seed) => clip(d, `<path d="${d}" fill="${M.gloveS}"/><path d="${d}" fill="${M.glove}" transform="translate(${f1(lit * k * .055)} ${f1(-k * .045)})"/>` + fill(curve([[.5, .3], [.7, .05], [.95, -.1], [1.2, -.1], [1.2, .5]].map(q), true), M.dirt, .3) + fill(curve([[.05, -.3], [.18, -.1], [.36, -.16], [.42, -.45]].map(q), true), M.dirt, .2) + (rim ? line(d, k * .05, rim, .55) : ""));
  const S = (d) => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"/>`;
  let s = pose === "fist" || pose === "pinch" ? "" : S(th) + tone(th); s += S(all) + fs.map((d) => tone(d)).join("") + tone(pm);
  s += line(G.f.slice(0, 2).map((F, i) => { const b = [(F[0][0] + G.f[i + 1][0][0]) / 2 + .1, (F[0][1] + G.f[i + 1][0][1]) / 2], m = [(F[1][0] + G.f[i + 1][1][0]) / 2, (F[1][1] + G.f[i + 1][1][1]) / 2]; return `M${P(q(b))}L${P(q(m))}`; }).join(""), lw * .8, INK);
  if (pose === "fist" || pose === "pinch") s += S(th) + tone(th);
  s += S(cuffOut) + fill(cuffOut, M.gloveS) + fill(curve([[-.19, -.19 * lit * f], [-.12, -.2 * lit * f], [.03, -.17 * lit * f], [.04, .02], [-.16, .04]].map(q), true), M.glove) + line([-.1, 0, .1].map((v) => `M${P(q([-.16, v]))}L${P(q([.02, v * .85]))}`).join(""), lw * .5, M.gloveD, .8);
  return { svg: s, at: { grip: q(G.grip), tip: q(G.tip), palm: q([.4, 0]), wrist: q([-.18, 0]) } };
}
// ---------------------------------------------------------------- the needle
export function needle({ x, y, ang = 90, len = 200, w = null, thread = null }) {   // x y = the eye (thread end)
  const a = ang * D2R, c = Math.cos(a), s = Math.sin(a), h = (w ?? Math.max(4, len * .022)), q = (u, v) => [x + u * len * c - v * h * s, y + u * len * s + v * h * c];
  const d = curve([q(0, 0), q(.03, 1), q(.12, 1.05), q(.7, .7), q(1, 0), q(.7, -.7), q(.12, -1.05), q(.03, -1)], true, .12);
  return (thread ? line(curve(thread), Math.max(3, h * .8), M.thread) : "") + `<path d="${d}" fill="${E.steel}" stroke="${INK}" stroke-width="${f1(Math.max(2.5, h * .7))}" stroke-linejoin="round"/>` + line(`M${P(q(.15, -.35))}L${P(q(.8, -.2))}`, h * .5, E.steelL) + line(`M${P(q(.045, 0))}L${P(q(.09, 0))}`, h * .7, INK);
}
// ---------------------------------------------------------------- the head: papier-mache mask in a sewn hood. Everything lies on a 3-D egg, so it turns.
export function clownHead(o) {
  const { x, y, k, yaw = 0, pitch = 0, roll = 0, t = 0 } = o, lit = o.lit ?? 1, look = o.look ?? [0, 0], near = o.eyes === "near", rim = o.rim === undefined ? E.rim : o.rim, lw = LW(k), wet = o.crack ?? .5;
  const cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), cp = Math.cos(pitch * D2R), sp = Math.sin(pitch * D2R), cR = Math.cos(roll * D2R), sR = Math.sin(roll * D2R);
  const rot = (X, Y, Z) => { const x1 = X * cy + Z * sy, z1 = Z * cy - X * sy, y1 = Y * cp - z1 * sp, z2 = Y * sp + z1 * cp, u = x1 * k, v = -y1 * k; return [x + u * cR - v * sR, y + u * sR + v * cR, z2]; };
  const A = { x: .352, y: .5, z: .33 }, JAW = .56;
  const pr = (lon, lat, r = 1) => { const a = lon * D2R, b = lat * D2R, Y = Math.sin(b), jaw = Y < 0 ? 1 - JAW * Y * Y * Math.sqrt(-Y) : 1 - .04 * Y * Y; return rot(Math.cos(b) * Math.sin(a) * A.x * r * jaw, Y * A.y * r, Math.cos(b) * Math.cos(a) * A.z * r * (Y < 0 ? 1 - .1 * Y * Y : 1)); };
  // outline of the mask: its rim in 3-D (open plate), plus where the egg bulges past the rim when it turns
  const rimP = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 2 * Math.PI, la = Math.sin(a) * 88, lo = Math.cos(a) * 86; const b = la * D2R, Y = Math.sin(b), X = Math.cos(a) * (Y < 0 ? 1 - JAW * Y * Y * Math.sqrt(-Y) : 1 - .02 * Y * Y); void lo; return rot(X * A.x * 1.0, Y * A.y, .02 * A.z); });
  const hull = (ps) => { const s = ps.map((p) => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), half = (q) => { const h = []; for (const p of q) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...half(s), ...half(s.reverse())]; };
  const dome = []; for (let lo = -80; lo <= 80; lo += 16) for (let la = -80; la <= 80; la += 16) dome.push(pr(lo, la));
  const nose = [pr(0, 14, 1.02), pr(0, 4, 1.13), pr(0, -7, 1.27), pr(0, -13, 1.2), pr(0, -15, 1.04)], chin = pr(0, -62, 1.09), brow = pr(0, 24, 1.05);
  const hl = hull([...rimP, ...dome, chin, brow]), dM = curve(hl.filter((_, i) => hl.length < 40 || i % 2 === 0), true, 1 / 6);
  // hood
  const hc = (a, r = 1) => rot(Math.cos(a) * (Math.sin(a) > 0 ? .5 : .5 - .06 * Math.sin(a) ** 2) * r, Math.sin(a) * (Math.sin(a) > 0 ? .665 : .57) * r + .01, -.1), hd = Array.from({ length: 28 }, (_, i) => hc(i / 28 * 2 * Math.PI)), back = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 2 * Math.PI; return rot(Math.cos(a) * .42, Math.sin(a) * .57 + .04, -.38); }), hh = hull([...hd, ...back]), dH = curve(hh, true, 1 / 6);
  const hCl = fill(dH, M.hood) + `<path d="${curve(hh.map((p) => [x + (p[0] - x) * .97 - lit * k * .13, y + (p[1] - y) * .99 + k * .05]), true)}" fill="${M.hoodS}" opacity=".85"/>`;
  let hood = `<path d="${dH}" fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 2)}"/>` + clip(dH, hCl + line([[-.3, .48, -.14, .66], [.08, .53, .14, .66], [.33, .4, .48, .48], [-.4, .2, -.52, .3], [.4, .05, .52, .12], [-.4, -.1, -.5, -.02], [.36, -.26, .48, -.2]].map(([a, b, c, d]) => { const p = rot(a, b, .02), q = rot(c, d, -.12); return `M${P(p)}L${P(q)}`; }).join(""), k * .016, INK, .6) + (rim ? line(dH, k * .05, rim, .75) : "")) ;
  // seam over the skull
  const sk = Array.from({ length: 6 }, (_, i) => rot(-.03 + .012 * Math.sin(i * 2), (.53 + .024 * i), .0 - i * .05)); hood += line(curve(sk), k * .012, INK) + line(sk.slice(0, 5).map((p, i) => { const q = sk[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, h = k * .034; return `M${P([p[0] - dy / l * h, p[1] + dx / l * h])}L${P([p[0] + dy / l * h, p[1] - dx / l * h])}`; }).join(""), k * .017, INK);
  // the face, clipped to the mask
  const vis = (p) => p[2] > -.03, pl = (L) => L.map((p) => pr(...p)), side = (s) => pr(s * 25, 7)[2] > .02;
  let f = fill(dM, M.mask);
  f += `<path d="${curve(hl.map((p) => [x + (p[0] - x) * .93 + lit * k * .1, y + (p[1] - y) * .97 - k * .05]), true)}" fill="${M.mask}"/>`;
  const shd = curve([pr(-lit * 12, 88), pr(-lit * 34, 40), pr(-lit * 20, 22), pr(-lit * 42, 6), pr(-lit * 30, -14), pr(-lit * 13, -34), pr(-lit * 17, -60), pr(-lit * 4, -88), pr(-lit * 60, -80, 1.6), pr(-lit * 88, 0, 1.7), pr(-lit * 60, 70, 1.6)], true, .1);
  f += fill(shd, M.maskS, .95) + fill(curve([pr(-lit * 46, 62), pr(-lit * 52, 24), pr(-lit * 40, -12), pr(-lit * 34, -40), pr(-lit * 26, -66), pr(-lit * 80, -60, 1.6), pr(-lit * 88, 0, 1.7), pr(-lit * 70, 60, 1.6)], true, .1), M.maskD, .8);
  // clay under the paint: brow ridge, eye sockets, cheekbones, cheek hollows, upper lip, chin
  for (const q of [-1, 1]) f += fill(curve(pl([[q * 6, 24], [q * 22, 31], [q * 44, 25], [q * 52, 8], [q * 44, -8], [q * 26, -12], [q * 10, -4], [q * 7, 10]]), true), M.maskS, .85) + fill(curve(pl([[q * 50, -8], [q * 40, -14], [q * 24, -30], [q * 24, -48], [q * 36, -46], [q * 52, -26]]), true), M.maskD, q === lit ? .34 : .5) + fill(curve(pl([[q * 24, -13], [q * 40, -10], [q * 50, -2], [q * 46, -12], [q * 32, -19]]), true), M.maskL, q === lit ? .85 : .35) + fill(curve(pl([[q * 8, 30], [q * 24, 37], [q * 42, 32], [q * 26, 33]]), true), M.maskL, q === lit ? .8 : .35);
  f += fill(curve(pl([[lit * 8, 62], [lit * 34, 56], [lit * 40, 44], [lit * 16, 48]]), true), M.maskL, .6) + fill(curve(pl([[-13, -45], [0, -48], [13, -45], [8, -53], [-8, -53]]), true), M.maskD, .55) + fill(curve(pl([[lit * 2, -60], [lit * 14, -58], [lit * 12, -68], [lit * 3, -70]]), true), M.maskL, .6) + fill(curve(pl([[-3, -19], [3, -19], [2.4, -29], [-2.4, -29]]), true), M.maskS, .7);
  // stains, flaked paint, grime that has run out of the holes
  f += fill(curve(pl([[-12, 70], [10, 74], [24, 54], [4, 44], [-16, 50]]), true), M.dirt, .24) + fill(curve(pl([[14, -60], [32, -48], [26, -76], [6, -80]]), true), M.dirt, .4) + fill(curve(pl([[-52, -20], [-40, -30], [-30, -56], [-46, -60], [-66, -30]]), true), M.dirt, .35);
  for (const [lo, la, h] of [[-24, -6, 24], [-29, -5, 15], [21, -6, 18], [28, -5, 31], [32, -4, 12]]) f += fill(curve(pl([[lo - 1.6, la], [lo + 1.6, la], [lo + 1.2, la - h * .6], [lo + .3, la - h], [lo - .9, la - h * .6]]), true), M.maskD, .55);
  for (const [lo, la, r] of [[16, 62, 4], [40, -22, 3.4], [-18, 66, 3], [-14, -62, 3], [46, 34, 3.5], [6, 30, 2.4]]) { const fp = poly(Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.283, q = r * (.7 + .6 * rnd(lo, i)); return pr(lo + Math.cos(a) * q * 1.2, la + Math.sin(a) * q); })); f += fill(fp, mix(M.maskD, M.dirt, .4), .75) + line(fp, k * .006, M.maskL, .8); }
  // blue diamonds
  const eyeC = (s) => [s * 25.5, 7]; let eyes = "";
  for (const s of [-1, 1]) if (side(s)) {
    const [lo, la] = eyeC(s), dia = poly(pl([[lo + s * 1, la + 50], [lo + 7.5, la + 13], [lo + s * 1, la + 8], [lo - 7.5, la + 13]])) + poly(pl([[lo + s * 1, la - 38], [lo + 6, la - 13], [lo, la - 8], [lo - 6, la - 13]]));
    f += fill(dia, M.dia, .92) + line(dia, k * .007, M.diaS, .8) + line([[lo - 2, la + 34, lo + 3, la + 26], [lo - 4, la + 20, lo + 1, la + 17]].map(([a, b, c, d]) => `M${P(pr(a, b))}L${P(pr(c, d))}`).join(""), k * .012, M.mask, .8);
    // socket: a hard dark ring, then the hole
    const el = (rx, ry, dx = 0, dy = 0) => curve(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.2832; return pr(lo + dx + Math.cos(a) * rx * (1 + .06 * Math.sin(3 * a + s)), la + dy + Math.sin(a) * ry * (1 + .05 * Math.cos(2 * a))); }), true), H1 = el(18.5, 14.6), H0 = el(21, 17.2, 0, .3);
    let e = fill(H0, M.maskD) + line(el(18, 15), k * .012, M.maskL, .35) + fill(H1, E.hole); const c = pr(lo, la);
    if (near) {
      const L2 = [clamp(look[0], -1, 1) * k * .034, clamp(look[1], -1, 1) * k * .026], fs = Math.max(.55, Math.min(1, Math.abs(Math.cos((yaw + s * 25) * D2R)) + .12)), dr = s === lit ? 0 : k * .012, ex = c[0] + L2[0] * .25, ey = c[1] + k * .02 + dr * .4, r = k * .067, ix = c[0] + L2[0], iy = c[1] + L2[1] * .8 + k * .02 + dr * .5, ball = `<ellipse cx="${f1(ex)}" cy="${f1(ey)}" rx="${f1(r * 1.06 * fs)}" ry="${f1(r)}"`;
      let v = ""; for (let i = 0; i < 9; i++) { const a = [.1, .5, 1.0, 2.2, 2.7, 3.1, 3.6, 5.9, 6.2][i] + s * .1, r1 = r * (.5 + .22 * rnd(i, s + 4)), m = (r + r1) / 2, w = .16 * (rnd(i, 9) - .5); v += `M${P([ex + Math.cos(a) * r * 1.04 * fs, ey + Math.sin(a) * r])}Q${P([ex + Math.cos(a + w * 2) * m * fs, ey + Math.sin(a + w * 2) * m])} ${P([ex + Math.cos(a + w) * r1 * fs, ey + Math.sin(a + w) * r1])}`; }
      const eid = uid("e");
      e += clip(H1, `${ball} fill="${E.eye}"/><clipPath id="${eid}">${ball}/></clipPath><g clip-path="url(#${eid})">` + `${ball} fill="none" stroke="${E.eyeV}" stroke-width="${f1(k * .022)}" opacity=".3"/>` + line(v, k * .0042, E.eyeV, .8) + `<ellipse cx="${f1(ix)}" cy="${f1(iy)}" rx="${f1(k * .036 * fs)}" ry="${f1(k * .036)}" fill="${E.iris}" stroke="${INK}" stroke-width="${f1(k * .009)}"/><ellipse cx="${f1(ix)}" cy="${f1(iy + k * .012)}" rx="${f1(k * .028 * fs)}" ry="${f1(k * .02)}" fill="${E.eye}" opacity=".35"/><circle cx="${f1(ix)}" cy="${f1(iy)}" r="${f1(k * .0115)}" fill="${E.pupil}"/></g>` + fill(curve([pr(lo - 24, la + 20), pr(lo + 24, la + 20), pr(lo + 21, la + 1 + s * 3), pr(lo + 9, la + 2.2 + s * 1.6), pr(lo - 7, la + 2.2 - s * 1.6), pr(lo - 21, la + 1 - s * 3)], true), E.hole, .97) + line(curve([[ex - r * .8 * fs, ey + r * .62], [ex, ey + r * .97], [ex + r * .8 * fs, ey + r * .62]]), k * .008, E.glint, .7) + `<circle cx="${f1(ix + lit * k * .022)}" cy="${f1(iy - k * .012)}" r="${f1(k * .0095)}" fill="${E.glint}"/>`);
    } else { const g = [c[0] + look[0] * k * .05, c[1] + look[1] * k * .04]; e += `<circle cx="${f1(g[0])}" cy="${f1(g[1])}" r="${f1(Math.max(5, k * .032))}" fill="${E.rim}" opacity=".35"/><circle cx="${f1(g[0])}" cy="${f1(g[1])}" r="${f1(Math.max(3, k * .0165))}" fill="${E.tvL}"/>`; }
    eyes += e;
  }
  // smile: one thin, faded, closed line; painted, rubbed off in places
  const sml = Array.from({ length: 13 }, (_, i) => { const a = -33 + 66 * i / 12, q = a / 33; return pr(a, -36.5 + 8.5 * q * q * Math.abs(q) + (i === 5 ? .8 : 0)); }), seg = (a, b) => sml.slice(a, b + 1).filter(vis); let sm2 = ""; for (const [a, b, al] of [[0, 3, .7], [3, 5, .35], [5, 9, .8], [9, 10, .2], [10, 12, .55]]) { const g = seg(a, b); if (g.length > 1) sm2 += line(curve(g), k * .019, M.smile, al); }
  const g0 = seg(2, 10); if (g0.length > 1) sm2 += line(curve(g0.map((p) => [p[0], p[1] + k * .008])), k * .008, M.smileD, .85);
  // the crooked second mouth: the crack that stands open over the chin
  const cw = 1.2 + 4.2 * wet, ck = [[-9, -33, .5], [-6, -40, .9], [-10.5, -46, 1], [-5, -53, 1.25], [-8, -61, 1], [-1.5, -70, .8], [-3, -80, .3]], cL = ck.map(([a, b, h]) => pr(a - cw * h, b)), cRt = ck.map(([a, b, h]) => pr(a + cw * h * .8, b - 1)).reverse(), cd = poly([...cL, ...cRt]);
  sm2 += line(cd, k * .02, M.maskD, .8) + fill(cd, E.hole) + line(`M${cRt.slice(2, 6).map(P).join("L")}`, k * .007, E.tvL, .55 * wet);
  // cracks
  const cr = [[[4, 86], [1, 70], [8, 60], [3, 48], [10, 38]], [[8, 60], [22, 56], [30, 62]], [[-26, 40], [-14, 36], [-8, 26]], [[60, 30], [48, 24], [42, 12]], [[-62, 0], [-50, -10], [-44, -26], [-34, -32]], [[52, -20], [40, -28], [36, -46], [28, -54]], [[14, -8], [22, -16], [18, -26]], [[-4, -40], [10, -46], [16, -58]], [[-50, -10], [-56, -26]]];
  let cs = ""; for (const L of cr) { const p = pl(L).filter(vis); if (p.length > 1) cs += "M" + p.map(P).join("L"); }
  // broken piece at the temple
  const brk = pl([[-58, 40], [-50, 52], [-40, 50], [-32, 62], [-22, 52], [-27, 42], [-20, 36], [-32, 30], [-40, 35], [-50, 28]]), bv = brk.filter(vis).length > 5;
  // nose: modelled in clay, only a pale worn spot on it
  const nb = [pr(-9, -11, 1.05), pr(-4, -14, 1.12), pr(4, -14, 1.12), pr(9, -11, 1.05)], nS = -lit;
  const wg = (q) => curve([pr(q * 4, -8, 1.2), pr(q * 11, -9, 1.06), pr(q * 13, -15, 1.04), pr(q * 6, -18, 1.1)], false, .2);
  let ns = fill(curve([pr(nS * 1, 20, 1.03), pr(nS * 7, 14, 1.0), pr(nS * 7, 0, 1.03), pr(nS * 14, -10, 1.02), pr(nS * 13, -17, 1.03), pr(0, -18, 1.12), nose[3], nose[2], nose[1]], true, .12), M.maskS, 1) + fill(curve([pr(nS * 3, 10, 1.06), pr(nS * 7, -2, 1.05), pr(nS * 13, -12, 1.03), pr(nS * 6, -17, 1.1), nose[3]], true, .12), M.maskD, .8) + fill(curve([pr(-nS * 1, 20, 1.04), pr(-nS * 3, 6, 1.12), pr(-nS * 3, -6, 1.2), pr(nS * .5, -5, 1.25), pr(nS * .5, 8, 1.14)], true, .12), M.maskL, .85) + line(curve([pr(nS * 6, 14, 1.02), pr(nS * 6, 0, 1.05), pr(nS * 12, -8, 1.04)]), k * .008, M.maskD, .9) + line(wg(1) + wg(-1), k * .012, INK, .75) + line(curve([pr(-6, -17.5, 1.1), pr(0, -19, 1.2), pr(6, -17.5, 1.1)]), k * .012, INK, .8) + `<ellipse cx="${f1(nose[2][0] + lit * k * .004)}" cy="${f1(nose[2][1] + k * .004)}" rx="${f1(k * .04)}" ry="${f1(k * .034)}" fill="${M.maskL}"/>`; void nb;
  f += line(cs, k * .0095, M.crack, .9) + sm2 + ns + eyes;
  if (bv) f += fill(poly(brk), E.hole) + line(poly(brk), k * .02, M.maskL, .55) + line(poly(brk.map((p) => [p[0] + k * .004, p[1] + k * .004])), k * .008, INK);
  const nk = o.dark ?? .5; if (nk > 0) f += fill(curve([pr(-lit * 2, 88), pr(-lit * 8, 30), pr(-lit * 3, 0), pr(-lit * 8, -40), pr(-lit * 1, -88), pr(-lit * 60, -80, 1.7), pr(-lit * 88, 0, 1.8), pr(-lit * 60, 80, 1.7)], true, .1), INK, .62 * nk);
  if (rim) f += line(curve(hl.filter((_, i) => i % 2 === 0), true), k * .018, rim, .55);
  const noseOut = Math.abs(yaw) > 48 ? inked(curve([nose[0], nose[1], nose[2], nose[3], nose[4], pr(Math.sign(-yaw) * 20, -6, .9)], true, .12), M.mask, lw * 1.2) : "";
  // stitches that sew the mask to the hood
  const cx0 = hl.reduce((s, p) => s + p[0], 0) / hl.length, cy0 = hl.reduce((s, p) => s + p[1], 0) / hl.length; let st = ""; const nS2 = 36; for (let i = 0; i < nS2; i++) { const p = rimP[Math.floor(i * 40 / nS2)], dx = p[0] - cx0, dy = p[1] - cy0, l = Math.hypot(dx, dy) || 1; if (Math.sin(Math.floor(i * 40 / nS2) / 40 * 6.283) < -.9 || p[2] < -.12) continue; st += `M${P([p[0] - dx / l * k * .022, p[1] - dy / l * k * .012])}L${P([p[0] + dx / l * k * (.032 + .016 * rnd(i, 5)) + (rnd(i, 2) - .5) * k * .022, p[1] + dy / l * k * (.032 + .016 * rnd(i, 5))])}`; }
  const svg = hood + noseOut + `<path d="${dM}" fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 1.7)}"/>` + clip(dM, f) + (noseOut ? fill(curve([nose[1], nose[2], nose[3], pr(0, -8, 1)], true), M.mask) : "") + line(st, k * .0125, INK);
  return { svg, rot, at: { crown: rot(0, .63, -.1), chin: rot(0, -.52, .1), neck: rot(0, -.52, -.14), eyeL: pr(-25, 7), eyeR: pr(25, 7), nose: nose[2], mouth: pr(0, -36) }, dH, dM, hull: hh };
}
// ---------------------------------------------------------------- shoe: far too long, patched. x y = heel on the ground, dir = the way the toe points on the screen (-1 | 1), front 0..1 = turned to us
export function shoe({ x, y, k, dir = 1, front = .35, lift = 0, lit = 1, seed = 1, rim = null }) {
  const L = lerp(1.3, .72, front) * k, q = (u, v) => { const a = -lift * D2R * dir, X = u * L * dir, Y = -v * k; return [x + X * Math.cos(a) - Y * Math.sin(a), y + X * Math.sin(a) + Y * Math.cos(a)]; }, lw = LW(k);
  const d = curve([q(-.12, .02), q(-.14, .2), q(-.06, .4), q(.16, .42), q(.3, .3), q(.52, .25), q(.74, .3), q(.96, .24), q(1.05, .1), q(1, .01), q(.4, -.01)], true), sole = curve([q(-.14, .07), q(.3, .06), q(1.06, .08), q(1.02, -.03), q(.3, -.04), q(-.12, -.03)], true, .1);
  const toe = curve([q(.62, -.05), q(.58, .15), q(.64, .36), q(1.1, .4), q(1.2, 0)], true), mid = curve([q(.26, -.05), q(.24, .2), q(.32, .45), q(.6, .4), q(.58, .15), q(.62, -.05)], true);
  let t = ""; for (const [u, a] of [[.6, 0], [.25, 0]]) for (let i = 0; i < 4; i++) t += `M${P(q(u - .035, .06 + i * .075 + a))}L${P(q(u + .035, .075 + i * .075))}`;
  return `<path d="${d}${sole}" fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"/>` + clip(d, fill(d, M.shoe) + fill(mid, M.shoe2) + fill(toe, M.shoe) + fill(curve([q(-.2, -.1), q(-.2, .14), q(.3, .1), q(.8, .13), q(1.2, .05), q(1.2, -.1)], true), M.shoeS, .7) + line(curve([q(.68, .24), q(.82, .27), q(.95, .2)]), k * .03, M.shoeL, .8) + line(t, k * .018, M.stitch) + (rim ? line(d, k * .035, rim, .6) : "")) + fill(sole, M.shoeS) + line(curve([q(.14, .4), q(.24, .3), q(.12, .34), q(.3, .24)]), k * .02, M.lace);
}
// ---------------------------------------------------------------- limbs: two bones, fixed lengths; bend = which way the joint goes on the screen (-1 left, 1 right)
export const LEN = { ua: 1.45, fa: 1.45, th: 1.5, sh: 1.5, torso: 2.05 };
export function joint(a, b, l1, l2, bend) { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; const m = (l1 + l2) * .998; if (d > m) { b = [a[0] + dx / d * m, a[1] + dy / d * m]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = m; } const q = clamp((d * d + l1 * l1 - l2 * l2) / (2 * d), -l1, l1), h = Math.sqrt(Math.max(0, l1 * l1 - q * q)), nx = -dy / d, ny = dx / d, s = Math.abs(nx) > .12 ? Math.sign(nx) * bend : Math.sign(ny) * bend; return { mid: [a[0] + dx / d * q + nx * h * s, a[1] + dy / d * q + ny * h * s], end: b }; }
const ROWS = {
  torso: [[-.1, .3, [-.12], ["bear", "train"]], [.3, .62, [-.12], ["moon", "train"]], [.62, .84, [-.3, .3], ["moon", "check", "plum"]], [.84, 1.02, [0], ["train", "teal"]]],
  armL: [[-.14, .22, [], ["plum"]], [.22, .46, [.1], ["moon", "check"]], [.46, .72, [], ["sand"]], [.72, 1.02, [-.1], ["duck", "knit"]]],
  armR: [[-.14, .3, [], ["duck"]], [.3, .52, [.05], ["rab", "plum"]], [.52, .7, [], ["knit"]], [.7, 1.02, [-.05], ["moon", "bear"]]],
  legL: [[-.1, .24, [], ["train"]], [.24, .52, [], ["duck"]], [.52, .7, [.1], ["sand", "teal"]], [.7, 1.02, [], ["moon"]]],
  legR: [[-.1, .26, [], ["teal"]], [.26, .5, [-.1], ["check", "rab"]], [.5, .76, [], ["plum"]], [.76, 1.02, [], ["duck"]]],
};
const ruffle = (c, ang, w, k, col, colS, n = 7) => { const a = ang * D2R, q = (u, v) => [c[0] + (u * Math.cos(a) - v * Math.sin(a)), c[1] + (u * Math.sin(a) + v * Math.cos(a))], pp = [q(-k * .09, -w), q(-k * .11, 0), q(-k * .09, w)]; for (let i = 0; i <= n; i++) pp.push(q(k * (.06 + .055 * (i % 2)), w * 1.35 * (1 - 2 * i / n))); const d = curve(pp, true, .13); return inked(d, colS, LW(k) * 1.8) + clip(d, fill(d, col) + fill(poly([q(-k * .2, 0), q(k * .3, 0), q(k * .3, w * 2), q(-k * .2, w * 2)]), colS, .7) + line(Array.from({ length: n - 1 }, (_, i) => `M${P(q(-k * .06, w * (.8 - 1.6 * (i + .5) / (n - 1))))}L${P(q(k * .07, w * 1.2 * (.86 - 1.72 * (i + .5) / (n - 1))))}`).join(""), k * .012, INK, .6)); };
export function clown(o) {
  const { x, y, k, yaw = 0, t = 0 } = o, lit = o.lit ?? 1, rim = o.rim === undefined ? E.rim : o.rim, rs = o.rimSide ?? -lit, B = o.body ?? {}, bk = o.bk ?? k;
  const H = clownHead({ ...o, lit, rim }), nk = B.neck ?? [x + (B.dx ?? 0), y + k * .72], hip = B.hip ?? [nk[0], nk[1] + LEN.torso * bk], sw = (B.w ?? 1) * bk, tw = B.turn ?? 0;   // turn -1..1: chest turned left / right: near shoulder wider
  const dx = hip[0] - nk[0], dy = hip[1] - nk[1], L = Math.hypot(dx, dy) || 1, T = [dx / L, dy / L], Nn = [T[1], -T[0]], mid = [(nk[0] + hip[0]) / 2 + (B.hump ?? 0) * bk, (nk[1] + hip[1]) / 2];
  const tor = sewn({ pts: [[nk[0] - T[0] * bk * .04, nk[1] - T[1] * bk * .04], mid, hip], w: [.4, .7, .62, .52, .48, .54, .52].map((v) => v * sw * (1 - .12 * Math.abs(tw))), k: bk, rows: ROWS.torso, seed: 3, lit, rim, rimSide: rs, t, lumps: [[.28, -1, .08, .1], [.55, 1, .09, .08], [.74, -1, .05, .06]], folds: [[.2, -.75, .42, -.35], [.5, .85, .62, .3], [.66, -.9, .74, -.4], [.7, .2, .9, .05]], threads: 4, dirt: 7, shade: o.shade, motif: .21, lite: o.lite });
  // the hole over the heart (its place on the cloth never changes)
  const hu = .43, hv = .4 - tw * .12, hw = .235 * bk * (1 - .3 * Math.abs(tw)), hC = tor.at(hu, hv), hole = Array.from({ length: 15 }, (_, i) => { const a = i / 15 * 6.283, r = hw * (.86 + .3 * rnd(i, 4)); return [hC[0] + Math.cos(a) * r, hC[1] + Math.sin(a) * r * 1.12]; }), frill = Array.from({ length: 30 }, (_, i) => { const a = i / 30 * 6.283, r = hw * (1.18 + (i % 2 ? .24 : 0) * (.6 + rnd(i, 8))); return [hC[0] + Math.cos(a) * r, hC[1] + Math.sin(a) * r * 1.12]; });
  let holeS = fill(poly(frill), mix(M.train, INK, .45)) + fill(poly(hole), E.hole) + line(poly(hole), bk * .014, M.trainF, .6);
  const need = o.needle ?? "hole", sg = Math.sin(t * 1.5) * .05;
  if (need === "hole") { const a = [hC[0] - hw * .3, hC[1] - hw * .75], b = [hC[0] + hw * (.02 + sg), hC[1] + hw * 1.15]; holeS += line(curve([[hC[0] + hw * .4, hC[1] - hw * .7], [hC[0] + hw * .3, hC[1] + hw * .3], b]), bk * .013, mix(M.thread, M.gloveS, .25)) + needle({ x: b[0], y: b[1], ang: 90 + sg * 80, len: bk * .62, w: Math.max(4, bk * .018), thread: [a, [a[0] + hw * .05, hC[1]], b] }); }
  // rabbit ear out of a seam
  const ea = tor.at(.3, -.52), eS = Math.sin(t * 1.2) * 4, ear = o.lite ? "" : `<g transform="translate(${P(ea)}) rotate(${f1(12 + eS * .5)}) scale(${f1(bk)})"><path d="M-.05-.03C-.12 .1-.13 .26-.07 .34L.06 .33C.12 .22 .1 .06 .05-.03Z" fill="${M.sandF}" stroke="${INK}" stroke-width=".028"/><path d="M-.07 .33C-.1 .44 0 .5 .1 .44C.12 .4 .1 .36 .06 .32Z" fill="${M.sand}" stroke="${INK}" stroke-width=".028" stroke-linejoin="round"/><path d="M-.02 .06C-.05 .14-.05 .22-.02 .28" fill="none" stroke="${M.rab}" stroke-width=".035" stroke-linecap="round"/><path d="M-.07-.03L.07-.01M-.04-.07L-.03 .03M.03-.06L.03 .04" stroke="${INK}" stroke-width=".022"/></g>`;
  const shd = (s) => { const c = [nk[0] + T[0] * bk * .3, nk[1] + T[1] * bk * .3], r = sw * .5 * (1 + s * tw * -.25); return [c[0] + Nn[0] * r * s, c[1] + Nn[1] * r * s]; };
  const arm = (s, a) => {
    if (!a) return { svg: "", hand: "", at: null };
    const A = a.from ?? shd(s), ak = (a.k ?? 1) * bk, at0 = a.at ?? [A[0] + s * bk * .25, A[1] + (LEN.ua + LEN.fa) * ak * .97], J = joint(A, at0, LEN.ua * ak, LEN.fa * ak, a.bend ?? s), w1 = J.end, dir = Math.atan2(w1[1] - J.mid[1], w1[0] - J.mid[0]) / D2R, hk = (a.hk ?? 1) * ak * .78, cuf = [lerp(w1[0], J.mid[0], .2), lerp(w1[1], J.mid[1], .2)], ang = a.ang ?? dir;
    const sl = sewn({ pts: [A, [lerp(A[0], J.mid[0], .55), lerp(A[1], J.mid[1], .55)], J.mid, [lerp(J.mid[0], cuf[0], .5), lerp(J.mid[1], cuf[1], .5)], cuf], w: [.25, .27, .235, .25, .235, .17].map((v) => v * ak), k: ak, rows: s < 0 ? ROWS.armL : ROWS.armR, seed: 11 + s * 4, lit, rim, rimSide: Math.sin(dir * D2R) >= 0 ? rs : -rs, t, creases: [.44, .5], folds: [[.1, -.5, .26, .1], [.6, .6, .74, -.1]], threads: 3, dirt: 4, capA: true, shade: a.shade ?? o.shade, motif: .19, lite: o.lite });
    const bn = curve([[cuf[0], cuf[1]], [lerp(cuf[0], w1[0], .5), lerp(cuf[1], w1[1], .5)], [w1[0], w1[1]]]), bone = line(bn, ak * .17 + LW(ak) * 2, INK) + line(bn, ak * .17, M.boneS) + line(bn, ak * .09, M.bone);
    const G = glove({ x: w1[0], y: w1[1], ang, k: hk, pose: a.pose ?? "hang", flip: a.flip ?? s > 0, lit, rim: rim && a.rim !== false ? rim : null }); let nd = "";
    if (need === (s < 0 ? "L" : "R")) { const g = G.at.grip, na = a.needleAng ?? ang - 60 * (a.flip ?? s > 0 ? -1 : 1), nl = (a.needleLen ?? 1) * bk * .72, e = [g[0] - Math.cos(na * D2R) * nl * .28, g[1] - Math.sin(na * D2R) * nl * .28]; nd = needle({ x: e[0], y: e[1], ang: na, len: nl, w: Math.max(5, bk * .02), thread: [e, [e[0] - bk * .1, e[1] + bk * .22], [e[0] + bk * (.02 + sg), e[1] + bk * .5], [e[0] - bk * .04, e[1] + bk * .78]] }); }
    return { svg: bone + sl.svg + ruffle(cuf, dir, ak * .17, ak, M.check, M.checkF), hand: nd + G.svg, at: { ...G.at, elbow: J.mid, shoulder: A, miss: a.at ? Math.round(Math.hypot(at0[0] - w1[0], at0[1] - w1[1])) : 0 } };
  };
  const leg = (s, l) => { if (!l) return { svg: "", at: null }; const A = [hip[0] + Nn[0] * sw * .25 * s, hip[1] + Nn[1] * sw * .25 * s], lk = (l.k ?? 1) * bk, J = joint(A, [l.at[0], l.at[1] - lk * .34], LEN.th * lk, LEN.sh * lk, l.bend ?? s), an = J.end; const g = sewn({ pts: [[A[0], A[1] - lk * .1], [lerp(A[0], J.mid[0], .5), lerp(A[1], J.mid[1], .5)], J.mid, [lerp(J.mid[0], an[0], .55), lerp(J.mid[1], an[1], .55)], an], w: [.33, .32, .27, .28, .25, .2].map((v) => v * lk), k: lk, rows: s < 0 ? ROWS.legL : ROWS.legR, seed: 23 + s * 5, lit, rim, rimSide: rs, t, creases: [.47, .53], folds: [[.12, .6, .3, -.1], [.62, -.6, .78, .1]], threads: 3, dirt: 5, shade: l.shade ?? o.shade, motif: .2, lite: o.lite }), dr = Math.atan2(an[1] - J.mid[1], an[0] - J.mid[0]) / D2R; const sh = shoe({ x: an[0] - (l.dir ?? s) * lk * .02, y: an[1] + lk * .34, k: lk * .84, dir: l.dir ?? s, front: l.front ?? .35, lift: l.lift ?? 0, lit, rim }); return { svg: sh + g.svg + ruffle(an, dr, lk * .19, lk, M.train, mix(M.train, INK, .5)), at: { foot: [an[0], an[1] + lk * .34], knee: J.mid } }; };
  const aL = arm(-1, o.L), aR = arm(1, o.R), lL = leg(-1, o.legs?.L), lR = leg(1, o.legs?.R);
  // ragged grey collar: hangs from the chin over the shoulders
  const cN = H.at.neck, cW = sw * .62, cp0 = [], nC = 15; for (let i = 0; i <= nC; i++) { const a = Math.PI * (i / nC), r = 1 + (i % 2 ? .2 : 0) * (.5 + rnd(i, 6)), qx = Math.cos(a) * cW * r, qy = Math.sin(a) * bk * .4 * r; cp0.push([nk[0] + Nn[0] * -qx * -1 + T[0] * (qy + bk * .02), nk[1] + Nn[1] * qx + T[1] * (qy + bk * .02)]); }
  const e1 = cp0[0], e2 = cp0[nC], colD = curve([...cp0, [lerp(e2[0], cN[0] - .4 * k, .6), lerp(e2[1], cN[1] - k * .1, .7)], [cN[0], cN[1] - k * .3], [lerp(e1[0], cN[0] + .4 * k, .6), lerp(e1[1], cN[1] - k * .1, .7)]], true, .1);
  const cfold = [-.62, -.3, .05, .36, .66].map((v) => curve([[cN[0] + v * k * .5, cN[1] + k * .02], [nk[0] + Nn[0] * v * cW * .75 + T[0] * bk * .22, nk[1] + Nn[1] * v * cW * .75 + T[1] * bk * .22], [nk[0] + Nn[0] * v * cW * .8 + T[0] * bk * .33 * Math.sqrt(1 - v * v), nk[1] + Nn[1] * v * cW * .8 + T[1] * bk * .33 * Math.sqrt(1 - v * v)]])).join("");
  const coll = inked(colD, M.hoodS, LW(bk) * 2) + clip(colD, `<path d="${colD}" fill="${M.hood}" transform="translate(${f1(lit * bk * .16)} ${f1(-bk * .06)})"/>` + line(curve([[cN[0] - k * .4, cN[1] + k * .08], [cN[0], cN[1] + k * .24], [cN[0] + k * .4, cN[1] + k * .08]]), bk * .09, M.hoodS, .8) + line(cfold, bk * .02, INK, .55) + (rim ? line(colD, bk * .035, rim, .6) : ""));
  let cov = { back: "", front: "" }; if (o.cover === "hood") cov = starHood({ H, nk, hip, k, bk, sw, T, Nn, t, lit, rim, wind: o.wind ?? 0, len: o.hoodLen ?? 1.5 });
  const legs = lL.svg + lR.svg, body = tor.svg + holeS + ear;
  const S = { cape: cov.back, legs, body, armL: aL.svg, armR: aR.svg, handL: aL.hand, handR: aR.hand, collar: coll, head: H.svg, hood: cov.front };
  const far = o.farArm ?? null, order = [cov.back, far === "L" ? aL.svg + aL.hand : "", far === "R" ? aR.svg + aR.hand : "", legs, body, coll, far === "L" ? "" : aL.svg, far === "R" ? "" : aR.svg, H.svg, cov.front, far === "L" ? "" : aL.hand, far === "R" ? "" : aR.hand];
  return { ...S, svg: order.join(""), at: { ...H.at, hole: hC, neckBase: nk, hip, L: aL.at, R: aR.at, footL: lL.at, footR: lR.at } };
}

// ---------------------------------------------------------------- Toby's star blanket. at(u, v) maps the cloth (0..1, 0..1) to the screen; stars, folds and edge follow it.
const STARP = (r) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; d += `${i ? "L" : "M"}${f1(Math.cos(a) * q * 100) / 100} ${f1(Math.sin(a) * q * 100) / 100}`; } return d + "Z"; };
const STAR0 = STARP(1);
export function cloth({ at, k = 200, nu = 5, nv = 7, folds = [], shades = [], lights = [], lit = 1, rim = null, skip = null, edge = true, seed = 1, N = 14, size = .13, shade = 0, wobble = 0 }) {
  const b = []; for (let i = 0; i <= N; i++) b.push(at(i / N, 0)); for (let i = 1; i <= N; i++) b.push(at(1, i / N)); for (let i = N - 1; i >= 0; i--) b.push(at(i / N, 1)); for (let i = N - 1; i > 0; i--) b.push(at(0, i / N));
  const d = curve(b, true, .15), lw = LW(k); let st = "";
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const u = (i + .5 + (j % 2 ? .25 : -.25)) / nu, v = (j + .5) / nv; if (skip?.(u, v)) continue; const c = at(u, v), e = .02, a = at(u + e, v), g = at(u, v + e), ux = [(a[0] - c[0]) / e / nu, (a[1] - c[1]) / e / nu], vy = [(g[0] - c[0]) / e / nv, (g[1] - c[1]) / e / nv], lu = Math.hypot(...ux) || 1, lv = Math.hypot(...vy) || 1, s = size * k * (.9 + .25 * rnd(seed + i, j)), mu = clamp(lu / (.36 * k), .3, 1.1) * s / lu, mv = clamp(lv / (.36 * k), .3, 1.1) * s / lv; st += `<path transform="matrix(${[ux[0] * mu, ux[1] * mu, vy[0] * mv, vy[1] * mv, c[0], c[1]].map(f1).join(" ")}) rotate(${f1((rnd(i, j) - .5) * 40)})" d="${STAR0}"/>`; }
  const strip = (F) => { const [u0, v0, u1, v1, w = .05] = F, n = 6, L = [], R = []; for (let i = 0; i <= n; i++) { const q = i / n, h = w * Math.sin(Math.PI * Math.min(1, .12 + q * .88)) * (.5 + .5 * q), u = lerp(u0, u1, q), v = lerp(v0, v1, q); L.push(at(u - h, v)); R.push(at(u + h, v)); } return curve([...L, ...R.reverse()], true, .15); };
  let inner = fill(d, M.star) + `<g fill="${M.starF}">${st}</g>` + fill(folds.map(strip).join(""), M.starD, .62) + fill(lights.map(strip).join(""), M.starL, .3) + shades.map(([pts, a]) => fill(curve(pts, true), M.starD, a)).join("");
  if (shade) inner += fill(d, INK, shade);
  if (edge) inner += line(curve(Array.from({ length: N + 1 }, (_, i) => at(i / N, .985))), k * .07, M.starS) + line(curve(Array.from({ length: N + 1 }, (_, i) => at(i / N, .965))), k * .012, M.starL, .7);
  if (rim) inner += line(d, k * .035, rim, .7);
  return { svg: `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"/>` + clip(d, inner), d };
}
// a piece between four corners [topL, topR, botR, botL], hanging by its top edge: sag (px), waves
export function blanketPiece({ corners, sag = 0, waves = 3, amp = .03, k = 260, t = 0, ...r }) { const [a, b, c, d] = corners, at = (u, v) => { const x0 = lerp(a[0], b[0], u), y0 = lerp(a[1], b[1], u), x1 = lerp(d[0], c[0], u), y1 = lerp(d[1], c[1], u), W = Math.hypot(b[0] - a[0], b[1] - a[1]); return [lerp(x0, x1, v) + Math.sin(v * 6 + u * 4 + t * 1.1) * W * amp * .5 * v, lerp(y0, y1, v) + sag * 4 * u * (1 - u) * (1 - v * .6) + Math.sin(u * waves * 6.283 + t * .9) * W * amp * (.25 + .75 * v)]; }; const F = []; for (let i = 0; i < waves * 2; i++) F.push([(i + .5) / waves / 2, .04 + .1 * (i % 2), (i + .5) / waves / 2 + (i % 2 ? .02 : -.03), .97, .028 + .012 * (i % 3)]); return { ...cloth({ at, k, folds: F, ...r }), at }; }
function starHood({ H, nk, k, bk, sw, T, Nn, t, lit, rim, wind, len }) {
  const h = (a, b, z = 0) => { const p = H.rot(a, b, z); return [p[0], p[1]]; }, b = (a, q) => [nk[0] + Nn[0] * a * sw + T[0] * q * bk + wind * q * q * bk * .3, nk[1] + Nn[1] * a * sw + T[1] * q * bk], sg = Math.sin(t * 1.1) * .015;
  const In = [b(-.52 + sg, len), b(-.46, len * .6), b(-.36, .3), h(-.42, -.42, -.02), h(-.45, -.1, 0), h(-.4, .28, .04), h(-.22, .47, .05), h(0, .52, .05), h(.22, .47, .05), h(.4, .28, .04), h(.45, -.1, 0), h(.42, -.42, -.02), b(.36, .3), b(.46, len * .6), b(.52 + sg, len)];
  const Ou = [b(-1.0 + sg, len * 1.06), b(-.98, len * .6), b(-.86, .16), h(-.68, -.44, -.3), h(-.6, -.04, -.25), h(-.54, .36, -.22), h(-.32, .66, -.2), h(0, .75, -.2), h(.32, .66, -.2), h(.54, .36, -.22), h(.6, -.04, -.25), h(.68, -.44, -.3), b(.86, .16), b(.98, len * .6), b(1.0 + sg, len * 1.06)];
  const sp = (K, u) => { const q = clamp(u) * (K.length - 1), i = Math.min(K.length - 2, Math.floor(q)), v = q - i, g = (j) => K[clamp(j, 0, K.length - 1)], [a, c, d, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1].map((z) => .5 * (2 * c[z] + (d[z] - a[z]) * v + (2 * a[z] - 5 * c[z] + 4 * d[z] - e[z]) * v * v + (3 * c[z] - a[z] - 3 * d[z] + e[z]) * v ** 3)); };
  const at = (u, v) => { const p = sp(In, u), q = sp(Ou, u); return [lerp(p[0], q[0], v), lerp(p[1], q[1], v)]; };
  const c = cloth({ at, k: bk, nu: 13, nv: 1, N: 30, lit, rim, edge: false, size: .15, folds: [[.04, .3, .16, .5, .018], [.1, .8, .24, .7, .016], [.96, .3, .84, .5, .018], [.9, .8, .76, .7, .016], [.3, .3, .44, .55, .02], [.7, .3, .56, .55, .02], [.5, .1, .5, .7, .012]] });
  const ed = curve(Array.from({ length: 31 }, (_, i) => at(i / 30, .05))), bot = [b(-1, len * 1.04), b(-.4, len * 1.1), b(.2, len * 1.05), b(1, len * 1.08), b(.9, .2), b(0, -.2), b(-.9, .2)];
  return { back: inked(curve(bot, true), M.starD, LW(bk) * 2), front: c.svg + line(ed, bk * .055, M.starS) + line(ed, bk * .012, M.starL, .8) };
}
// ---------------------------------------------------------------- he under the whole blanket (13-15, 33). Same numbers as clown(); hem [x, y] = middle of the lower edge
export function covered(o) {
  const { x, y, k, t = 0, suck = 0, tilt = 0, sway = 0 } = o, bk = o.bk ?? k, lit = o.lit ?? 1, rim = o.rim === undefined ? E.rim : o.rim, hem = o.hem ?? [x, y + 4.6 * bk], C = clown({ ...o, cover: null, needle: null }), tl = tilt * D2R;
  const L = hem[1] - y, prof = [[0, .43], [.05, .47], [.1, .5], [.14, .51], [.2, .52], [.25, .56], [.3, .78], [.36, .98], [.5, 1.02], [.75, 1.08], [1, 1.2]], top = -.7 * k, full = L - top;
  const half = (v) => { let i = 0; while (i < prof.length - 2 && prof[i + 1][0] < v) i++; const [a, p] = prof[i], [b, q] = prof[i + 1], u = clamp((v - a) / (b - a)); return lerp(p, q, u * u * (3 - 2 * u)); };
  const arms = o.lift ?? [];   // [{ s: -1 | 1, u: 0..1, at: [x, y] }] an arm that lifts under the cloth
  const at = (u, v) => { const w = half(v), hd = 1 - sm(.18, .34, v), s = u * 2 - 1, yy = top + v * full, bs = v > .3 ? bk : k; let X = s * w * bs + Math.sin(v * 5 + s * 3) * .03 * bs * v, Y = yy + (v < .16 ? (1 - Math.sqrt(Math.max(0, 1 - s * s * .985))) * .42 * k * (1 - v / .16) ** 1.5 : 0); if (v > .9) Y += (Math.sin(s * 9 + t * .8) * .05 + s * s * .06) * bk * (v - .9) * 10; const px = X * Math.cos(tl * hd) - (Y - .3 * k) * Math.sin(tl * hd) * hd, py = (hd > .01 ? X * Math.sin(tl * hd) + (Y - .3 * k) * Math.cos(tl * hd) + .3 * k : Y); const g = sm(.1, 1, v); let p = [x + lerp(px, X, 1 - hd) + (hem[0] - x) * g + sway * Math.sin(t * 2 - v * 3) * v * bk, y + py];
    for (const a of arms) { const c = [.5 + .47 * a.s, .5], e = Math.exp(-(((u - c[0]) / .3) ** 2) - (((v - c[1]) / .16) ** 2)) * a.u; p = [lerp(p[0], a.at[0], e), lerp(p[1], a.at[1], e)]; } return p; };
  const c0 = at(.5, .155), R = (a, b) => [c0[0] + (a * Math.cos(tl) - b * Math.sin(tl)) * k, c0[1] + (a * Math.sin(tl) + b * Math.cos(tl)) * k], my = .24, r = .05 + .1 * suck;
  const mouth = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283; return R(Math.cos(a) * (.13 + .03 * suck), my + Math.sin(a) * r); }), dent = (s) => Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283; return R(s * .19 + Math.cos(a) * .105, -.03 + Math.sin(a) * .1); });
  const S = cloth({ at, k: bk, nu: 5, nv: 11, N: 26, lit, rim, size: .155, seed: 4, shade: o.shade, shades: [[dent(-1), .5], [dent(1), .5], [[R(.02, .02), R(-lit * .06, .12), R(-lit * .1, .13), R(-lit * .03, -.02)], .5]], folds: [[.36, .27, .2, .98, .035], [.5, .3, .46, .98, .04], [.64, .27, .72, .98, .035], [.18, .4, .06, .97, .03], [.82, .4, .9, .97, .03], [.4, .24, .56, .34, .03], [.62, .23, .42, .3, .025]], lights: [[.28, .34, .13, .95, .025], [.56, .36, .6, .95, .025], [.44, .02, .4, .12, .05]] });
  const rad = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283 + .2, q = .17 + .02 * (i % 2), z = .24 + .05 * (i % 3); return `M${P(R(Math.cos(a) * q, my + Math.sin(a) * (r + .03)))}L${P(R(Math.cos(a) * z, my + Math.sin(a) * (r + .1)))}`; }).join("");
  const m = suck > .02 ? fill(curve(mouth, true), M.starD, .55 + .45 * suck) + fill(curve(mouth.map((p) => { const c = R(0, my + .01); return [lerp(c[0], p[0], .7), lerp(c[1], p[1], .66)]; }), true), INK, .75 * suck) + line(rad, k * .018, M.starD, .8 * suck) : "";
  const lid = uid("l"), lg = `<clipPath id="${lid}"><rect x="${f1(hem[0] - 1.05 * bk)}" y="${f1(hem[1] - .3 * bk)}" width="${f1(2.1 * bk)}" height="${f1(2 * bk)}"/></clipPath><g clip-path="url(#${lid})">${C.legs}</g>`;
  return { svg: lg + S.svg + clip(S.d, m), at: { crown: at(.5, 0), mouth: R(0, my), hemL: at(0, 1), hemR: at(1, 1), body: at }, d: S.d, map: at, legs: lg };
}
// the throw (13): u 0 = in her hands [hx, hy], .5 = open in the air, 1 = on him. to = covered(...).map
export function thrown({ u, from: [hx, hy], to, k = 260, t = 0, rim = E.rim }) {
  const a = clamp(u * 1.0), up = Math.sin(Math.PI * Math.min(1, a)) * k * .9; const at = (p, v) => { const q = clamp(a * 1.5 - .5 * v), e = q * q * (3 - 2 * q), b = to(p, v), h = [hx + (p - .5) * k * (1.1 + 2.2 * a), hy + v * k * (.9 + 1.2 * a) - .2 * k + Math.sin(p * 9 + a * 5) * k * .06]; return [lerp(h[0], b[0], e) + Math.sin(v * 7 + a * 6) * k * .08 * (1 - e), lerp(h[1], b[1], e) - up * (1 - e) * (1 - v * .5)]; };
  return { ...cloth({ at, k, nu: 5, nv: 11, N: 24, size: .155, seed: 4, rim, folds: [[.36, .1, .2, .98, .04], [.5, .1, .46, .98, .04], [.7, .1, .72, .98, .04]] }), at };
}

// clown-big-v2: he fills a door [x0, lintel, x1, floor]. behind = body (clipped to the opening), front = the glove on the lintel + the reaching arm
export function inDoor(o) {
  const { door: [x0, y0, x1, y1], x, y, k, reach } = o, bk = o.bk ?? k * .82, cxd = (x0 + x1) / 2, nk = [x + k * .14, y + k * .66], hip = [cxd - k * .05, nk[1] + bk * 1.42], fy = y1 - 8, lk = clamp((fy - hip[1]) / (bk * 2.75), .5, 1);
  const c = clown({ yaw: -4, pitch: 12, roll: 11, ...o, bk, farArm: null, body: { neck: nk, hip, hump: .22, turn: -.1, w: 1.15, ...(o.body ?? {}) },
    L: { from: [x - k * .4, y + k * .92], at: [x0 + k * .34, y0 + k * .34], k: .78, ang: -84, pose: "hold", bend: -1, hk: 1.2, ...(o.L ?? {}) }, R: reach ? { at: reach.at, ang: 100, pose: "reach", bend: 1, hk: 1.15, ...reach } : { ...(o.R ?? {}) },
    legs: { L: { at: [cxd - k * .62, fy], dir: -1, bend: -1, front: .55, k: lk }, R: { at: [cxd + k * .62, fy], dir: 1, bend: 1, front: .55, k: lk }, ...(o.legs ?? {}) } });
  const id = uid("d");
  return { ...c, behind: `<clipPath id="${id}"><path d="M${x0} ${y0 - 4}H${x1}V${y1 + 60}H${x0}Z"/></clipPath><g clip-path="url(#${id})">${c.cape + c.legs + c.body + c.armL + (reach ? "" : c.armR) + c.collar + (reach ? c.armR : "") + c.head + c.hood}</g>`, front: c.handL + (reach ? c.handR : ""), handBehind: reach ? "" : c.handR };
}
// only his chest, very near: the hole of the heart at hole [x, y], r px wide
export function chest({ hole: [x, y], r = 190, t = 0, lit = -1, needle: nd = "hole", rim = null }) { const bk = r / .235, neck = [x - bk * .56, y - bk * .92], c = clown({ x: neck[0], y: neck[1] - bk * .72, k: bk, t, lit, rim, needle: nd, body: { neck, hip: [neck[0], neck[1] + bk * 2.05], w: 2.3 }, dark: 0 }); return { svg: c.body, at: c.at }; }
