// THE GRIP of Nobody touches her neck: two hands round a head, ONE drawing for shots 1, 2, 25, 32, 33, and the SIMPLE HAND everything of Clara's uses. Opus, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as GR from "./legend-gb-grip.mjs";       GB.resetIds() + GB.mood() first, once per frame
//   const g = GR.grip({ x, y, k (the HEAD: centre px, px per head height, e.g. ...GP.HEAD), who: "husband" | "shirt" (his shirt sleeves) | "mother" (green) | "night" (mother in the nightgown) | "prisoner", from: "above" | "below",
//        hold: 1 | [L, R]  (1 = touches the head, 0 = let go: open, a hand's width away, still near), shake 0..1 + t (s): the hands tremble, slip: [f0, f1, f2] or { L: [...], R: [...] } 0..1 per finger (f0 = the one next to the thumb; it lifts off and slides),
//        tilt (deg, the hands turn with the head: same sign as Clara's tilt, + = crown to SCREEN LEFT), go: { L: { at: [x, y], u 0..1, ang, pose }, R: ... } (u 1 = that hand is somewhere else: the guest's hand, the bow), roots: { L: [x, y], R: [x, y] } (his shoulders, px), elbows: { L, R } and go.L.elbow (px, when you want to place them yourself), rootW .24 (half width at the shoulder), lights, only: "L" | "R" })
//     -> { back, front, svg, at: { L, R (the palms), wristL, wristR } }    ORDER: g.back, the head (and its hair), g.front.   back is always "": hands and whole sleeves lie in front, also over the coffin rim ("above": ALWAYS give roots, or the sleeves start in the air).
//   GR.slips(u 0..1, { hands: "R" | "L" | "RL", n 3 }) -> slip for grip(): one finger lets go, then the next (33: u = (t - t0) / 1.6; "RL" = the right hand first, the left one follows)
//   GR.guestHand({ at: [x, y] = GP guestHand (his palm), k (px per head, 205), u 0..1 comes in from the left frame edge, ang 0, pose "flat" | "open", skin: { b, s, l }, cuff: colour, lights }) -> { svg, at: { palm, tip, wrist } }      shot 1: the husband's hand goes to at.palm (grip go.L)
//     Shot 1: from "above", hold [1, 0] ... Shot 33: from "below", shake 1, slip rises finger by finger, then hold -> 0. Both at GP.HEAD: same places, same size, same shape.
//   GR.hand({ at: [x, y] (WRIST), ang (deg the fingers point: 0 right, 90 down, -90 up), k (px wrist to tip), pose, flip (-1 | 1: which side the thumb is; ang -90 + flip 1 = thumb at SCREEN RIGHT), slip, col: GR.skinOf("dead"), fore: [x, y] (the bare forearm comes from here: ONE silhouette with the hand), foreW, lights, owner, headH })
//     -> { svg, at: { tip, palm, thumb } }   pose = "flat" | "hold" (round a head) | "open" | "hang" | "fist" | "two" (two fingers out) | "pinch" | [poseA, poseB, 0..1] (between two: always blend, never switch)
//   GR.arm({ root, elbow, wrist, w: [px half widths at shoulder, elbow, cuff], end .9 (where the sleeve stops), sleeve: {b, s, l, d}, cuff: colour | null, torn: true, open: true (no line across the shoulder), lw, seed, lights }) -> svg     GR.elbowOf(root, wrist, a, b, side) = the elbow for two lengths
//   GR.bentArm({ ...as arm, patch: svg }) -> { upper, lower }      a sharply bent arm in front of a body: two pieces, one silhouette, forearm on top, a bow may lie between
//   GR.skinOf("dead" | "husband" | "mother")   GR.sleeveOf(who)
// Logs every arm and hand for armcheck / handcheck (owner = who + ".L" / ".R").
// ===================================================================
import { M, INK, lerp, clamp, sm, mix, form, D2R, add, lp, curve, fill, line, clip, rim, shape, union, taper, taperPts, spl, f1, rnd, LW, poly, wid, wrap, turnOne } from "./folklore/cast/clara-ink.mjs";
import { logArm, logHand } from "./limbs.mjs";
// len[3], spread, bend (curve of the lobes to the thumb side), thumb [x, y, angle, length], w
const POSE = {
  flat: { len: [.45, .5, .42], sp: 5, bend: 0, th: [.16, .17, 44, .42] }, hold: { len: [.46, .51, .44], sp: 8, bend: 9, th: [.15, .18, 40, .44] }, open: { len: [.45, .5, .43], sp: 9, bend: -3, th: [.14, .18, 62, .46] },
  hang: { len: [.4, .44, .37], sp: 3, bend: 7, th: [.17, .15, 24, .38] }, fist: { len: [.13, .16, .14], sp: 2, bend: 0, th: [.2, .2, 4, .3] }, two: { len: [.48, .52, .13], sp: 5, bend: 0, th: [.18, .16, 40, .34] }, pinch: { len: [.34, .3, .24], sp: 2, bend: 20, th: [.18, .17, 16, .42] },
};
const mixPose = (p) => { if (typeof p === "string") return POSE[p] ?? POSE.flat; const [a, b, u] = [mixPose(p[0]), mixPose(p[1]), clamp(p[2])]; return { len: a.len.map((v, i) => lerp(v, b.len[i], u)), sp: lerp(a.sp, b.sp, u), bend: lerp(a.bend, b.bend, u), th: a.th.map((v, i) => lerp(v, b.th[i], u)) }; };
export const skinOf = (w) => (w === "dead" ? { b: M.dead, s: M.deadS, l: M.deadL, d: M.deadD, tip: M.deadD } : { b: M.skin, s: M.skinS, l: M.skinL, d: M.skinS, tip: null });
export const sleeveOf = (w) => ({ husband: { b: M.coat, s: M.coatS, l: M.coatL, d: M.ink, cuff: M.white }, shirt: { b: M.white, s: M.linenS, l: M.linenL, d: M.coatL, cuff: M.white }, mother: { b: M.green, s: M.greenS, l: M.greenL, d: M.greenS, cuff: M.collar }, night: { b: M.night, s: M.nightS, l: M.nightL, d: M.nightS, cuff: M.nightL }, prisoner: { b: M.prison, s: M.prisonS, l: M.prisonL, d: M.prisonS, cuff: null }, clara: { b: M.gown, s: M.gownS, l: M.gownL, d: M.gownD, cuff: null } }[w]);
const rimsOf = (L, s) => (L ?? []).map((l) => ({ d: [-l.from[0] * s, -l.from[1] * s], col: l.col, a: (l.a ?? .8) * .8 }));

export function hand(o) {
  const { at: [x, y], ang = 90, k = 180, flip = 1, slip = [0, 0, 0] } = o, C = o.col ?? skinOf("dead"), q = mixPose(o.pose ?? "flat"), a = ang * D2R, c = Math.cos(a), s = Math.sin(a), lw = o.lw ?? Math.max(3.5, k * .03);
  const S = ([u, v]) => { const V = v * flip; return [x + (u * c - V * s) * k, y + (u * s + V * c) * k]; };   // u along the fingers, v towards the thumb
  const lobe = (b, an, len, w, bend) => { const p = [b]; let d = an; for (let i = 0; i < 4; i++) { p.push(add(p[i], [Math.cos(d * D2R), Math.sin(d * D2R)], len / 4)); d += bend / 2; } return p; };
  const ds = [], lobes = [];
  for (let i = 0; i < 3; i++) { const z = clamp(slip[i] ?? 0), v = [.155, 0, -.155][i], L = lobe([.36, v], (1 - i) * q.sp - z * (14 - i * 4), q.len[i] * (1 - z * .2), .1, q.bend * (1 - 1.4 * z)); lobes.push(L); }
  const cap = (L, w) => { const n = L.length - 1, e = Math.atan2(L[n][1] - L[n - 1][1], L[n][0] - L[n - 1][0]), side = taperPts(L, w), r = w[w.length - 1], tip = [-.9, 0, .9].map((g) => add(L[n], [Math.cos(e - g), Math.sin(e - g)], r * .95)); return curve(turnOne([...side.slice(0, n + 1), ...tip, ...side.slice(n + 1)].map(S)), true); };
  const T = lobe([q.th[0], q.th[1] * .75], q.th[2], q.th[3], .09, -q.th[2] * .32);
  const palm = curve(turnOne([[-.05, .13], [.1, .19], [.3, .255], [.46, .24], [.52, .0], [.46, -.24], [.28, -.245], [.08, -.17], [-.05, -.13], [-.09, 0]].map(S)), true);
  let fore = null;
  if (o.fore) { const W = o.foreW ?? k * .15, w0 = [x, y], f = o.fore, m = lp(f, w0, .5); fore = curve(turnOne(taperPts([f, m, w0, S([.12, 0])], [W * 1.12, W * 1.02, k * .128, k * .16])), true); }
  if (fore) ds.push(fore); ds.push(palm, cap(T, [.1, .1, .095, .085]), ...lobes.map((L) => cap(L, [.105, .108, .104, .094])));
  // one hard shadow on the side away from the thumb, a few light strokes
  const sh = curve([[-.2, -.02], [.1, -.08], [.36, -.07], [.6, -.1], [.98, -.12], [1, -.5], [.3, -.5], [-.2, -.4]].map(S), true), gap = [0, 1].map((i) => { const m = (j) => S([(lobes[i][j][0] + lobes[i + 1][j][0]) / 2, (lobes[i][j][1] + lobes[i + 1][j][1]) / 2]); return curve([m(1), m(2)]); }).join("");
  const inner = fill(sh, C.s) + (fore ? fill(taper([o.fore, S([-.02, -.11 ])], [k * .05, k * .05]), C.s) : "") + lobes.slice(0, 2).map((L) => { const p = L.map((r) => S([r[0], r[1] + .035])); return line(curve(p.slice(1, 4)), k * .02, C.l, .75); }).join("") + line(curve([[.12, .16], [.24, .19], [.36, .19]].map(S)), k * .022, C.l, .7) + (C.tip ? lobes.map((L) => { const n = L.length - 1, e = S(add(L[n], [.06, 0])); return `<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(k * .085)}" fill="${C.tip}" opacity=".55"/>`; }).join("") : "") + line(gap, lw * .5, INK, .75);
  const n4 = lobes[1][4], thT = T[T.length - 1], at = { tip: S(add(n4, [.08, 0])), palm: S([.3, 0]), thumb: S(thT) };
  if (o.owner) logHand({ owner: o.owner, wrist: [x, y], tip: at.tip, grip: at.palm, pose: typeof o.pose === "string" ? o.pose : "open", headH: o.headH ?? k * 1.55, ...(o.log ?? {}) });
  return { svg: wrap(union(ds, { col: C.b, w: lw * .72, inner, rim: rimsOf(o.lights, k * .032).sort((p, q) => q.a - p.a)[0] })), at, ds };
}
export function elbowOf(r, w, a, b, side = 1) { const dx = w[0] - r[0], dy = w[1] - r[1], L = Math.hypot(dx, dy) || 1, q = Math.max(L * 1.001, a + b) === a + b ? 1 : L * 1.001 / (a + b), A = a * q, B = b * q, p = clamp((A * A - B * B + L * L) / (2 * L * A), -1, 1) * A, h = Math.sqrt(Math.max(0, A * A - p * p)) * side; return [r[0] + dx / L * p - dy / L * h, r[1] + dy / L * p + dx / L * h]; }

// torn hem: three or four uneven rags; the folds of a sleeve: three meet in the inner elbow, two hang under the forearm
const RAG = [[.8, .3], [.62, -.12], [.3, .62], [.12, .04], [-.22, .26], [-.42, -.16], [-.72, .5]], rags = (at, u, w, seed) => RAG.map(([v, a], i) => add(at(1, v), u, w * a * (.7 + .6 * rnd(seed, i))));
export function arm(o) {
  const { root, elbow, wrist, w, end = .9, sleeve: C, seed = 1 } = o, lw = o.lw ?? 6, e = lp(elbow, wrist, end), m1 = lp(root, elbow, .5), m2 = lp(elbow, e, .5);
  // a rounded elbow: the bend is drawn in, never a corner
  const nd = lp(lp(root, elbow, .82), lp(elbow, e, .18), .5), el = lp(elbow, nd, .45), pts = [root, m1, el, m2, e], W = [w[0], lerp(w[0], w[1], .55), w[1], lerp(w[1], w[2], .5), w[2]];
  const n = 16, sp = spl(pts), cs = Array.from({ length: n + 1 }, (_, i) => sp(i / n)), N = cs.map((p, i) => { const a = cs[Math.max(0, i - 1)], b = cs[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const raw = N.map((q, i) => { const a = N[Math.max(0, i - 1)], b = N[Math.min(n, i + 1)], tr = a[0] * b[1] - a[1] * b[0], len = Math.hypot(cs[Math.min(n, i + 1)][0] - cs[Math.max(0, i - 1)][0], cs[Math.min(n, i + 1)][1] - cs[Math.max(0, i - 1)][1]); return tr / (len || 1); }), kap = raw.map((_, i) => [-2, -1, 0, 1, 2].reduce((m, j) => { const z = raw[clamp(i + j, 0, n)]; return Math.abs(z) > Math.abs(m) ? z : m; }, 0));
  const at = (u, v) => { const z = clamp(u) * n, i = Math.min(n - 1, Math.floor(z)), f = z - i, c = lp(cs[i], cs[i + 1], f), q = lp(N[i], N[i + 1], f), kp = lerp(kap[i], kap[i + 1], f); let ww = wid(W, u); if (v * kp > 0) ww = Math.min(ww, .8 / Math.abs(kp)); return add(c, q, ww * v); }, us = Array.from({ length: 11 }, (_, i) => i / 10), T = [(cs[n][0] - cs[n - 1][0]), (cs[n][1] - cs[n - 1][1])], tl = Math.hypot(...T) || 1;
  const hem = o.torn ? rags(at, [T[0] / tl, T[1] / tl], w[2], seed) : [add(at(1, .5), [T[0] / tl, T[1] / tl], w[2] * .1), add(at(1, -.5), [T[0] / tl, T[1] / tl], w[2] * .1)];
  const wr = (u, sd) => 1 + .035 * Math.sin(u * 17 + seed * 2 + sd), side = (v) => us.map((u) => at(u, v * wr(u, v))), A = side(1), B = side(-1).reverse(), root0 = [at(0, .9), at(-.001, 0)];
  void root0; const d = curve(A, false, .15) + (o.torn ? "L" + hem.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") : `Q${f1(hem[0][0])} ${f1(hem[0][1])} ${f1(at(1, 0)[0] + T[0] / tl * w[2] * .12)} ${f1(at(1, 0)[1] + T[1] / tl * w[2] * .12)}Q${f1(hem[1][0])} ${f1(hem[1][1])} ${f1(B[0][0])} ${f1(B[0][1])}`) + curve(B, false, .15).replace("M", "L") + `Q${f1(root[0] - (cs[1][0] - cs[0][0]) * 1.4)} ${f1(root[1] - (cs[1][1] - cs[0][1]) * 1.4)} ${f1(A[0][0])} ${f1(A[0][1])}Z`;
  const ss = o.shade ?? -1, shade = curve([...us.map((u) => at(u, ss * lerp(o.open ? 1.4 : .2 + .16 * Math.sin(seed), .2 + .16 * Math.sin(u * 14 + seed), sm(0, .3, u)))), ...us.map((u) => at(u, ss * 1.5)).reverse()], true);
  const iv = clamp((kap[n / 2] ?? 0) * w[1] * 3, -1, 1), dn = clamp(lp(N[11], N[12], .5)[1] * 2, -1, 1), F = [[.5, iv, .33, -.35], [.51, iv, .5, -iv * .55], [.52, iv, .7, .3], [.62, dn, .8, dn * .25], [.74, dn, .93, dn * .4]].map(([a, v, b, v2], i) => { const p = [at(a, v), at((a + b) / 2, lerp(v, v2, .6)), at(b, v2)]; return fill(taper(p, [w[1] * .02, w[1] * .13, w[1] * .02]), C.s) + line(curve(p), lw * .45, C.d); }).join("");
  const hi = line(curve([.08, .2, .34].map((u) => at(u, -ss * .62))) + curve([.62, .74, .86].map((u) => at(u, -ss * .6))), w[1] * .1, C.l, .8);
  const inner = fill(shade, C.s) + F + hi + (o.extra?.(at) ?? ""), Fm = form(d), R = rimsOf(o.lights, w[1] * .16).sort((p, q) => q.a - p.a)[0], tr = R ? `transform="translate(${f1(R.d[0])} ${f1(R.d[1])})"` : "";
  // open: no ink across the shoulder, the sleeve grows out of the gown
  const edge = o.open ? line(curve(A.slice(1), false, .15) + (o.torn ? "L" + hem.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") : poly([A[A.length - 1], ...hem], false).replace("M", "L")) + curve(B.slice(0, -1), false, .15).replace("M", "L"), lw * 1.1) : Fm.ink(lw, seed);
  let s = Fm.defs + (R ? Fm.fill(mix(C.b, R.col, clamp(R.a))) + Fm.clip(`<use href="#${Fm.id}" ${tr} fill="${C.b}"/><g ${tr}>${inner}</g>`) : Fm.fill(C.b) + Fm.clip(inner)) + edge, cuff = "";
  if (o.cuff) { const q = [[.97, 1.12], [1.0, 1.14], [1.06, .0], [1.0, -1.14], [.97, -1.12]], b = add(at(1, 0), [T[0] / tl, T[1] / tl], w[2] * .5), p = [at(.97, 1.06), add(at(1, 1.05), T, w[2] * .42 / tl), add(b, T, w[2] * .1 / tl), add(at(1, -1.05), T, w[2] * .42 / tl), at(.97, -1.06)]; void q; cuff = shape(curve(p, true, .1), { col: o.cuff, w: lw * .85, seed: seed + 3, inner: "" }); s = cuff + s; }
  if (o.owner) logArm({ owner: o.owner, shoulder: root, elbow, wrist, headH: o.headH, sleeveW: w[0] * 2, cuff: e, ...(o.log ?? {}) });
  return wrap(s);
}

// a sharply bent arm in front of a body: upper arm and forearm are two pieces with ONE silhouette, the forearm lies on top; patch = svg that melts the shoulder into the gown
export function bentArm(o) {
  const { root, elbow, wrist, w, end = .85, sleeve: C, seed = 1, shade: ss = 1, patch = "" } = o, lw = o.lw ?? 6, e = lp(elbow, wrist, end), dir = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const seg = (a, b, wa, wb, torn) => { const u = dir(a, b), n = [-u[1], u[0]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (q, v) => { const W = lerp(wa, wb, clamp(q)) * (1 + .03 * Math.sin(q * 11 + seed)); return [a[0] + u[0] * L * q + n[0] * W * v, a[1] + u[1] * L * q + n[1] * W * v]; }, cap = (c, r, sg) => [.9, .45, 0, -.45, -.9].map((g) => [c[0] + u[0] * Math.cos(g * 1.35) * r * sg + n[0] * Math.sin(g * 1.35) * r, c[1] + u[1] * Math.cos(g * 1.35) * r * sg + n[1] * Math.sin(g * 1.35) * r]);
    const far = torn ? rags(at, u, wb, seed) : cap(b, wb, 1), qs = [.04, .3, .55, .8, torn ? 1 : .96], pts = turnOne([...qs.map((q) => at(q, 1)), ...far, ...qs.map((q) => at(q, -1)).reverse(), ...cap(a, wa, -1).reverse()]); return { d: curve(pts, true, .13), at, u, n, far, qs }; };
  const U = seg(root, elbow, w[0], w[1], false), V = seg(elbow, e, w[1], w[2], o.torn !== false), ink2 = (d) => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"/>`, R = rimsOf(o.lights, w[1] * .16).sort((p, q) => q.a - p.a)[0];
  const dot = (a, b) => clamp((a[0] * b[0] + a[1] * b[1]) * 2, -1, 1), iU = dot(U.n, V.u), iV = -dot(V.n, U.u), dV = clamp(V.n[1] * 2, -1, 1), FU = [[.97, iU, .62, -iU * .4], [.93, iU, .74, iU * .1]], FV = [[.03, iV, .36, -iV * .35], [.06, iV, .3, iV * .35], [.42, dV, .72, dV * .15], [.62, dV, .9, dV * .3]];
  const tone = (P, sg) => fill(P.d, R ? mix(C.b, R.col, clamp(R.a)) : C.b) + clip(P.d, (R ? `<path transform="translate(${f1(R.d[0])} ${f1(R.d[1])})" d="${P.d}" fill="${C.b}"/>` : "") + fill(curve([P.at(-.2, sg * .3), P.at(.3, sg * .16), P.at(.7, sg * .36), P.at(1.2, sg * .2), P.at(1.2, sg * 1.5), P.at(-.2, sg * 1.5)], true), C.s) + (P === U ? FU : FV).map(([a, v, b, v2]) => { const p = [P.at(a, v), P.at((a + b) / 2, lerp(v, v2, .6)), P.at(b, v2)]; return fill(taper(p, [w[1] * .02, w[1] * .12, w[1] * .02]), C.s) + line(curve(p), lw * .45, C.d); }).join("") + line(curve([P.at(.25, -sg * .6), P.at(.5, -sg * .62), P.at(.75, -sg * .58)]), w[1] * .09, C.l, .8) + (P === V ? o.extra?.(P.at) ?? "" : ""));
  const lines = curve([.16, .4, .7, 1].map((q) => V.at(q, 1))) + poly([V.at(1, 1), ...V.far, V.at(1, -1)], false).replace("M", "L") + curve([1, .7, .4, .16].map((q) => V.at(q, -1))).replace("M", "L");
  if (o.owner) logArm({ owner: o.owner, shoulder: root, elbow, wrist, headH: o.headH, sleeveW: w[0] * 2, cuff: e, ...(o.log ?? {}) });
  return { upper: wrap(ink2(U.d) + ink2(V.d) + tone(U, ss) + patch), lower: wrap(tone(V, ss) + line(lines, lw * 1.05)) };   // draw both, one after the other; a bow may lie between them
}

export const slips = (u, { hands = "RL", n = 3 } = {}) => { const o = { L: [0, 0, 0], R: [0, 0, 0] }, N = hands.length * n, st = 1 / (N + .6); [...hands].forEach((h, j) => { for (let i = 0; i < n; i++) { const a = (j * n + i) * st; o[h][i] = sm(a, a + st * 1.25, u); } }); return o; };
// a guest at the coffin: only a dark sleeve and a simple hand
export function guestHand(o = {}) {
  const k = o.k ?? 205, [px, py] = o.at ?? [70, 860], u = sm(0, 1, o.u ?? 1), ang = o.ang ?? 0, kh = k * .68, x = px - (1 - u) * (px + kh * 1.2), a = ang * D2R, w = [x - Math.cos(a) * kh * .3, py - Math.sin(a) * kh * .3], root = [w[0] - k * 1.9, w[1] + k * .42], el = [w[0] - k * .95, w[1] + k * .3], C = { b: M.coat, s: M.coatS, l: M.coatL, d: M.ink }, sk = skinOf("husband"), lw = LW(k);
  const H = hand({ at: w, ang, k: kh, pose: o.pose ?? "flat", flip: o.flip ?? -1, col: { ...sk, b: mix(sk.b, sk.s, .55), s: mix(sk.s, M.coat, .3), ...(o.skin ?? {}) }, fore: lp(el, w, .6), foreW: k * .1, lw: lw * 1.05, lights: o.lights, owner: "guest.R", headH: k, log: { touch: undefined } }), A = arm({ root, elbow: el, wrist: w, w: [k * .22, k * .19, k * .15], end: .84, sleeve: C, cuff: o.cuff, lw, seed: 6, shade: 1, lights: o.lights, owner: "guest.R", headH: k, log: { edge: true } });
  return { svg: H.svg + A, at: { palm: H.at.palm, tip: H.at.tip, wrist: w } };
}

export function grip(o = {}) {
  const { x = 540, y = 1010, k = 330, who = "husband", from = "above", shake = 0, t = 0 } = o, up = from === "below" ? 1 : -1, hold = Array.isArray(o.hold) ? o.hold : [o.hold ?? 1, o.hold ?? 1], C = sleeveOf(who), sk = skinOf(who === "mother" || who === "night" ? "mother" : "husband"), ta = -(o.tilt ?? 0) * D2R, lw = LW(k);
  const at = {}, out = { back: "", front: "" };
  for (const [i, S] of [[0, "L"], [1, "R"]]) {
    if (o.only && o.only !== S) continue;
    const sd = i ? 1 : -1, h = clamp(hold[i]), off = 1 - sm(0, 1, h), sl = (Array.isArray(o.slip) ? o.slip : o.slip?.[S]) ?? [0, 0, 0], tr = shake * k * .012, sx = tr * (Math.sin(t * 61 + i * 2) + .6 * Math.sin(t * 97 + i)), sy = tr * (.7 * Math.sin(t * 71 + 1 + i));
    const rot = (p) => [x + (p[0] * Math.cos(ta) - p[1] * Math.sin(ta)) * k + sx, y + (p[0] * Math.sin(ta) + p[1] * Math.cos(ta)) * k + sy];
    let w = rot([sd * (.63 + .2 * off), .06 + up * (.36 + .04 * off)]), an = (up > 0 ? -90 : 90) + sd * up * -1 * (15 - 10 * off) + ta / D2R, pose = ["open", "hold", h]; const G = o.go?.[S], gu = G ? sm(0, 1, G.u ?? 1) : 0;
    if (G) { w = lp(w, G.at, gu); an = lerp(an, G.ang ?? an, gu); pose = [pose, G.pose ?? "flat", gu]; }
    const root = o.roots?.[S] ?? (up > 0 ? [x + sd * k * 1.12, y + k * 3.1] : [x + (sd < 0 ? -1.08 : -.12) * k, y - k * (sd < 0 ? .95 : 1.02)]), far = Math.hypot(w[0] - root[0], w[1] - root[1]), l2 = up > 0 ? k * 1.36 : k * .6, e0 = o.elbows?.[S] ?? elbowOf(root, w, l2, l2, up > 0 ? sd : (sd < 0 ? 1 : -1)), el = G?.elbow ? lp(e0, G.elbow, gu) : e0; void far;
    const owner = `${o.owner ?? who}.${S}`, kh = k * .68, cufP = lp(el, w, .8);
    const H = hand({ at: w, ang: an, k: kh, pose, flip: (up > 0 ? -sd : sd), slip: sl, col: sk, fore: lp(el, w, .62), foreW: k * .1, lw: lw * 1.05, lights: o.lights, owner, headH: k, log: { touch: { id: o.touch ?? "clara", at: [x, y] } } });
    const A = arm({ root, elbow: el, wrist: w, w: [k * (o.rootW ?? .24), k * .2, k * .145], end: .8, sleeve: C, cuff: C.cuff, open: !!o.roots, lw, seed: 3 + i, shade: sd * up, lights: o.lights, owner, headH: k, log: { edge: !o.roots } });
    void cufP; at[S] = H.at.palm; at["wrist" + S] = w; at["tip" + S] = H.at.tip;
    if (up > 0) out.front += H.svg + A; else out.front += H.svg + A;
  }
  return { ...out, svg: out.back + out.front, at };
}
