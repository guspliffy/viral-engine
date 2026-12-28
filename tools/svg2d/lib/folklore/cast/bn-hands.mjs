// The bride without a ring finger: THE ONE HAND of this film, every size, every person. H1 (creative director, Opus 5.6), 27 Dec 2026. Beside design/ref/key-first-corrected + key-wax.
// Five simple round lobes and a palm, bent in 3-D and laid flat: so every pose, side and turn is the same hand, and any two poses blend without a jump. No nails, knuckles, creases.
// ============================== USAGE ==============================
//   import { bodyHand, drawHand, rigHand, handSkin, HAND_POSES } from "./folklore/cast/bn-hands.mjs";      after BN.resetIds(); BN.mood(..)
//   bodyHand({ x, y (WRIST px), ang, side 1 | -1, k (px per head height), len (hand length in hh, .5), pose, to, u, skin { f, s, l }, fdir (forearm direction), gap, glove, view, .. })  or bodyHand(pose, {..}) = the contract of base/limbs.mjs hand():
//        -> { svg, under, over, at: { wrist, tip, thumb, grip, tips [index, middle, ring, little, thumb], palm } }        side 1 = points right at ang 0, thumb up; -1 = points left, thumb up. Put what she holds between under and over.
//        poses: rest relax flat palm spread stroke cover chest fist hold grip pinch button point pointUp hush chin onBar bless   (HAND_POSES); blend with to + u
//        view "back" (default: we see the back of the hand) | "palm". It decides which way the fingers bend: from "palm" they close over the palm, toward us.   turn = extra roll in degrees (90 = the little finger's edge to us, -90 = the thumb's edge), pitch = fingertips toward us (+)
//        gap: true = THE BRIDE'S LEFT HAND: thumb, index, middle, a gap with the short healed stump, little finger. ONLY for her left hand (and the monster's).
//        glove: true = cream glove. gap + glove = her left glove: the ring finger of the glove is empty, hangs flat and swings (swing = degrees). wax: true = the wax finger in the gap (waxTone 0..1: .5 = only a shade off, .9 (default) = paler and yellower than her skin, 1 = plain wax).
//        child: true = short and round. old 0..1 = thin fingers, spots. fan = extra spread in degrees per finger. noStub: no bit of forearm under the cuff. lt 1 | -1 = the light from the right | left. open: true = her fingers always stay in the under layer (only the thumb lies over a thing).
//        bony: true = a narrow wrist, hook 0..1 = spread fingers bend back down like claws, taper (the monster).   nails: length (palm widths) = her true hand, long black nails.   hole: colour = a dark wedge in the gap (where the ground behind is too light to show it).
//        Readable fingers from a palm of 24 px (k about 95); below that the lines between the fingers go, the outline stays.
//   drawHand({ x, y (PALM MIDDLE), k (PALM WIDTH), ang (where the fingers point), hand "L" | "R", view, ... same }) -> { svg, under, over, at, F, T, sil }       for macros (legend-bn-hands.mjs)
//        F[i] = finger i (0 index .. 3 little, 4 thumb): at(s) -> [x, y] on its middle line (s 0 root .. 1 tip), dir(s) deg, r px.   T(u, v, n) = a point of the hand: u along the fingers, v to the thumb, n out of the palm, palm widths.
//        hooks: mid(h) svg in the palm under bent fingers | pre [i](h) / post [i](h) svg just before / after finger i (a ring: far half, near half) | c [4], p [4], a [4] = bend, second bend, spread in degrees added per finger | L [5] finger lengths x, thick = finger thickness x | th = thumb points | skins [5] = own colour per finger
//   handSkin(who, age) -> { f, s, l }: bride (a shade paler than everybody) luca oldluca pia oldpia friar grandson beast glove wax
// ===================================================================
import * as BN from "../../legend-bn-look.mjs";
import { skinOf } from "./br-heads.mjs";
const { M, INK, lerp, clamp, hash, mix, uid } = BN, D = Math.PI / 180, S = Math.sin, C = Math.cos;
export const ss = (a, b, v) => { const q = clamp((v - a) / (b - a)); return q * q * (3 - 2 * q); };
const N1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; }, J = (...v) => v.map(N1).join(" ").replace(/ -/g, "-").replace(/(^|[ -])0\./g, "$1.");
export function handSkin(who = "bride", age = 0) {
  if (who === "bride") return { f: mix(M.skin, "#fff0dc", .34), s: mix(M.skinS, M.skin, .22), l: mix(M.skinL, "#fffaf0", .5) };
  if (who === "luca") { const a = clamp(age), o = { f: mix(M.oldskin, M.skin, .12), s: M.oldskinS, l: M.oldskinL }; return { f: mix(M.skin, o.f, a), s: mix(M.skinS, o.s, a), l: mix(M.skinL, o.l, a) }; }
  if (who === "oldluca") return handSkin("luca", 1); if (who === "oldpia") return { f: mix(M.oldskin, M.skin, .3), s: M.oldskinS, l: M.oldskinL };
  if (who === "pia") return { f: mix(M.skin, M.skinL, .18), s: M.skinS, l: M.skinL }; if (who === "grandson") return { f: M.skin, s: M.skinS, l: M.skinL };
  if (who === "friar") return { f: mix(M.oldskin, M.skin, .55), s: mix(M.oldskinS, M.skinS, .5), l: M.oldskinL };
  if (who === "beast") return { f: mix(M.hide, M.hideL, .25), s: M.hideS, l: M.hideL }; if (who === "glove") return { f: M.glove, s: M.gloveS, l: M.gloveL }; if (who === "wax") { const b = handSkin("bride"), a = age === 0 ? 1 : age; return { f: mix(b.f, M.waxf, a), s: mix(b.s, M.waxfS, a), l: mix(b.l, M.waxfL, a) }; }
  return skinOf(who, age);
}
// ---- poses: c first bend (root), p second bend, a spread to the thumb side; th = middle and tip of the thumb [u, v, n]
const PO = {}, po = (name, c, p, a, t1, t2, grip = [.45, 0, .1]) => { PO[name] = { c, p, a, th: [t1, t2], grip }; };
po("flat", [3, 3, 3, 4], [4, 4, 4, 5], [5, 1.5, -2.5, -7], [.03, .6, .1], [.33, .8, .12]);
po("spread", [2, 2, 2, 2], [4, 4, 4, 4], [15, 4, -8, -22], [-.06, .66, .06], [.12, 1.02, .06]);
po("stroke", [4, 3, 3, 4], [8, 8, 8, 8], [17, -1, -10, -27], [-.04, .66, .06], [.16, 1.0, .06]);
po("relax", [10, 14, 18, 22], [14, 18, 22, 24], [5, 1, -3, -8], [.04, .56, .16], [.36, .7, .22]);
po("rest", [26, 30, 34, 38], [22, 26, 30, 34], [4, 1, -2, -6], [.06, .5, .22], [.38, .58, .32]);
po("cover", [8, 8, 9, 10], [8, 8, 8, 8], [3, 1, -1.5, -4], [.06, .54, .12], [.4, .64, .16]);
po("fist", [80, 82, 84, 86], [100, 100, 100, 98], [2, 0, -1, -3], [.02, .44, .36], [.2, .1, .52], [.2, 0, .3]);
po("hold", [48, 52, 56, 60], [62, 64, 66, 68], [3, 1, -1, -4], [.02, .48, .34], [.32, .3, .56], [.3, .05, .34]);
po("grip", [36, 40, 44, 50], [52, 56, 60, 62], [4, 1, -2, -6], [0, .54, .28], [.28, .5, .5], [.34, .05, .36]);
po("pinch", [50, 36, 34, 34], [44, 42, 40, 38], [-1, 0, -5, -13], [.02, .44, .38], [.36, .36, .58], [.46, .34, .6]);
po("point", [0, 84, 86, 88], [2, 100, 100, 98], [1, 0, -1, -3], [.02, .4, .34], [.22, .04, .5], [1.2, .36, 0]);
po("hush", [2, 74, 80, 84], [3, 96, 98, 98], [1, 0, -2, -4], [-.02, .42, .32], [.24, .16, .5], [1.2, .36, 0]);
po("chin", [34, 40, 46, 52], [44, 48, 52, 54], [3, 1, -2, -5], [.06, .56, .16], [.4, .66, .24], [.6, .2, .3]);
po("bless", [2, 2, 78, 84], [4, 4, 96, 96], [3, -2, -1, -3], [-.02, .42, .3], [.2, .1, .46]);
po("onBar", [34, 36, 38, 40], [30, 30, 32, 34], [5, 1, -3, -8], [.06, .5, .24], [.38, .6, .34]);
for (const [a, b] of [["palm", "flat"], ["chest", "cover"], ["button", "pinch"], ["pointUp", "point"], ["onBarT", "onBar"], ["push", "flat"], ["open", "spread"]]) PO[a] = PO[b];
export const HAND_POSES = Object.keys(PO);
const VV = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
export function poseOf(name = "relax", to = null, u = 0) { const a = typeof name === "object" ? { ...PO.relax, ...name } : PO[name]; if (!a) throw new Error(`bn-hands: no pose "${name}" (have ${HAND_POSES.join(", ")})`); u = clamp(u); if (!to || !u) return a; const b = typeof to === "object" ? { ...PO.relax, ...to } : PO[to]; if (!b) throw new Error(`bn-hands: no pose "${to}"`); return { c: VV(a.c, b.c, u), p: VV(a.p, b.p, u), a: VV(a.a, b.a, u), th: a.th.map((q, i) => VV(q, b.th[i], u)), grip: VV(a.grip, b.grip, u) }; }
// ---- shapes: a chain of round lobes (capsules, all turned the same way: any fold stays one clean area), a soft hull
const slim = (P, R) => { const n = P.length, tol = Math.max(.4, Math.max(...R) * .022), A = [P[0]], B = [R[0]]; let a = 0; for (let i = 1; i < n - 1; i++) { let ok = true; const q = P[i + 1], l = Math.hypot(q[0] - P[a][0], q[1] - P[a][1]) || 1; for (let j = a + 1; j <= i && ok; j++) { const x = P[j][0] - P[a][0], y = P[j][1] - P[a][1], t = (x * (q[0] - P[a][0]) + y * (q[1] - P[a][1])) / l / l; if (t < 0 || t > 1 || Math.abs(x * (q[1] - P[a][1]) - y * (q[0] - P[a][0])) / l > tol || Math.abs(lerp(R[a], R[i + 1], t) - R[j]) > tol) ok = false; } if (!ok) { a = i; A.push(P[i]); B.push(R[i]); } } A.push(P[n - 1]); B.push(R[n - 1]); return [A, B]; };
export function chain(P, R) {
  [P, R] = slim(P, R); let d = ""; const n = P.length, circ = (p, r) => `M${J(p[0] - r, p[1])}a${J(r, r)} 0 1 1 ${J(2 * r, 0)}a${J(r, r)} 0 1 1 ${J(-2 * r, 0)}z`;
  for (let i = 0; i < n - 1; i++) { const p = P[i], q = P[i + 1], r = R[i], t = R[i + 1]; if (r < .2 && t < .2) continue; const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y); if (l <= Math.abs(r - t) + .4) { d += r > t ? circ(p, r) : circ(q, t); continue; }
    const a = Math.atan2(y, x), b = Math.acos((r - t) / l), e = (c, m, g) => [c[0] + C(g) * m, c[1] + S(g) * m], A = e(p, r, a + b), B = e(p, r, a - b), E1 = e(q, t, a - b), F = e(q, t, a + b);
    d += `M${J(...A)}A${J(r, r)} 0 ${b < Math.PI / 2 ? 1 : 0} 1 ${J(...B)}L${J(...E1)}A${J(t, t)} 0 ${b > Math.PI / 2 ? 1 : 0} 1 ${J(...F)}z`; }
  return d;
}
export function hull(P, R, m = 16) {
  const Q = []; P.forEach((p, i) => { for (let j = 0; j < m; j++) { const g = (j + .5) / m * 2 * Math.PI; Q.push([p[0] + C(g) * R[i], p[1] + S(g) * R[i]]); } }); Q.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (L) => { const H = []; for (const p of L) { while (H.length > 1 && cr(H[H.length - 2], H[H.length - 1], p) <= 0) H.pop(); H.push(p); } H.pop(); return H; }, H = [...half(Q), ...half([...Q].reverse())], n = H.length, mid = (i) => [(H[i % n][0] + H[(i + 1) % n][0]) / 2, (H[i % n][1] + H[(i + 1) % n][1]) / 2];
  let d = `M${J(...mid(n - 1))}`; for (let i = 0; i < n; i++) d += `Q${J(...H[i], ...mid(i))}`; return d + "z";
}
export const area2 = (d, c, o = 1) => (!d || o < .01 ? "" : `<path d="${d}" fill="${c}"${o < .995 ? ` opacity="${Math.round(o * 100) / 100}"` : ""}/>`);
export const stroke = (P, w, c, o = 1) => { if (P.length < 2 || w < .3 || o < .01) return ""; let d = `M${J(...P[0])}`; if (P.length === 2) d += `L${J(...P[1])}`; else { for (let i = 1; i < P.length - 1; i++) { const e = i === P.length - 2 ? P[i + 1] : [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2]; d += `Q${J(...P[i], ...e)}`; } } return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${N1(w)}" stroke-linecap="round"${o < .995 ? ` opacity="${Math.round(o * 100) / 100}"` : ""}/>`; };
export const lineOf = (k) => clamp(1.5 + .031 * k, 2, 10.5);
const BASE = [[.36, .355], [.42, .125], [.395, -.118], [.29, -.345]], LEN = [.8, .89, .82, .64], RAD = [.116, .12, .115, .1];
// ---- the bones: everything the drawing and the macros ask of the hand
export function rigHand(o) {
  const { x = 0, y = 0, k = 100 } = o, a = (o.ang ?? 0) * D, pt = (o.pitch ?? 0) * D, L = (o.hand ?? "L") === "L" ? 1 : -1, tn = ((o.view === "palm" ? 180 : 0) + (o.turn ?? 0)) * D * L, old = o.old ?? 0, ch = o.child ? 1 : 0, P = poseOf(o.pose ?? "relax", o.to, o.u);
  const U = [C(a) * C(pt), S(a) * C(pt), S(pt)], V0 = [-S(a) * L, C(a) * L, 0], N0 = [C(a) * S(pt), S(a) * S(pt), -C(pt)], cT = C(tn), sT = S(tn) * L, V = V0.map((v, i) => v * cT + N0[i] * sT), N = N0.map((v, i) => v * cT - V0[i] * sT);
  const T3 = (u, v, n = 0) => [0, 1, 2].map((i) => (i < 2 ? (i ? y : x) : 0) + k * (u * U[i] + v * V[i] + n * N[i])), T = (u, v, n = 0) => T3(u, v, n).slice(0, 2);
  const m = o.m ?? (k < 34 ? 6 : k < 90 ? 8 : k < 170 ? 11 : 14), glove = o.glove ? .014 : 0, F = [];
  for (let i = 0; i < 4; i++) {
    const c = (P.c[i] + (o.c?.[i] ?? 0)) * D, p = (P.p[i] + (o.p?.[i] ?? 0)) * D, ab = (P.a[i] + (o.a?.[i] ?? 0) + (o.fan ?? 0) * (1.35 - i)) * D * C(Math.min(c, 1.4)), cut = i === 2 && o.gap && !o.wax && !o.full, l = LEN[i] * (1 - .14 * ch) * (o.L?.[i] ?? 1) * (o.lenAll ?? 1), pl = cut ? .15 : l, r0 = RAD[i] * (1 + .1 * ch - .1 * old) * (o.thick ?? 1) + glove; let u = BASE[i][0], v = BASE[i][1] * (1 - .05 * old), n = 0; const Q = [T3(u - .1, v * .92, 0)], R = [r0 * k];
    for (let j = 0; j <= m; j++) { const s = j / m; if (j) { const h = (j - .5) / m, g = cut ? 0 : c * ss(-.06, .14, h) + p * ss(.32, .52, h) + p * .72 * ss(.6, .8, h), d = pl / m, ah = ab * (1 + (o.hook ?? 0) * lerp(.55, -1.5, h)); u += d * C(g) * C(ah); v += d * C(g) * S(ah); n += d * S(g); } Q.push(T3(u, v, n)); R.push(k * r0 * (cut ? lerp(1, .9, s) : (1 - (o.taper ?? .13) * s) * (1 + old * .07 * (Math.exp(-(((s - .45) / .1) ** 2)))))); }
    F.push(mk(i, Q, R, l));
  }
  const t0 = [-.32, .24, .03], [t1, t2] = P.th.map((q, i) => (o.th?.[i] ? q.map((v, j) => v + o.th[i][j]) : q)), TL = (o.L?.[4] ?? 1) * (1 - .1 * ch), tp = [t0, t1, t1.map((v, i) => v + (t2[i] - v) * TL)], tq = (s) => { const w = 1 - s; return tp[0].map((v, i) => w * w * v + 2 * w * s * (2 * tp[1][i] - (tp[0][i] + tp[2][i]) / 2) + s * s * tp[2][i]); }, TQ = [], TR = [];
  for (let j = 0; j <= m; j++) { const s = j / m; TQ.push(T3(...tq(s))); TR.push(k * (lerp(.165, .112 * (1 - ((o.taper ?? .13) - .13)), ss(0, .75, s)) * (1 + .06 * ch - .1 * old) + glove)); } F.push(mk(4, TQ, TR, .95));
  function mk(i, Q, R, l) { const n = Q.length - 1, off = i < 4 ? 1 : 0, at = (s, q = 0) => { const f = clamp(s) * (n - off) + off, j = Math.min(n - 1, Math.floor(f)), w = f - j, A = Q[j], B = Q[j + 1], r = lerp(R[j], R[j + 1], w), g = Math.atan2(B[1] - A[1], B[0] - A[0]); return [lerp(A[0], B[0], w) - S(g) * r * q, lerp(A[1], B[1], w) + C(g) * r * q]; }; return { i, Q, R, l, at, r: (s) => R[Math.round(clamp(s) * n)], z: (s) => Q[Math.round(clamp(s) * n)][2] / k, dir: (s) => { const A = at(Math.max(0, s - .06)), B = at(Math.min(1, s + .06)); return Math.atan2(B[1] - A[1], B[0] - A[0]) / D; } }; }
  const w = 1 - .08 * old, pc = [...(o.bony ? [[-.66, .07, 0, .13], [-.66, -.07, 0, .13], [-.3, .2, .04, .17], [-.28, -.2, .02, .17]] : [[-.6, .15, 0, .165], [-.6, -.15, 0, .165], [-.36, .24, .04, .2], [-.34, -.25, .02, .2]]), [0, -.34, .01, .15], [.33, .355 * w, 0, .13], [.4, .12, 0, .13], [.375, -.12, 0, .13], [.27, -.34 * w, 0, .125]].map((q) => [T(q[0], q[1], q[2]), (q[3] + glove) * k]);
  if (o.pcAdd) pc.push(...o.pcAdd); if (o.cuff) pc.push([T(-.95, .12), .3 * k], [T(-.95, -.12), .3 * k]); const wa = tq(.52), wc = tq(.3), web = [[T(...wc), .1 * k], [T(...wa), .07 * k], [T(.16, .32, .02), .11 * k], [T(-.1, .22, .03), .14 * k]];
  return { F, T, T3, U, V, N, k, x, y, pc, web, grip: T(...P.grip), wrist: T(-.62, 0), P, facing: N[2] };
}
// ---- the picture
export function drawHand(o) {
  const h = rigHand(o), { k, F, T } = h, gl = !!o.glove, sk = o.skin ?? handSkin(gl ? "glove" : "bride"), lw = o.lw ?? lineOf(k), lt = o.lt ?? 1, small = k < 24, big = k > 95, de = [lt * .042 * k, -.05 * k], shr = .055 * k, wax = o.wax ? handSkin("wax", o.waxTone ?? .9) : null, old = o.old ?? 0;
  const empty = gl && o.gap && !o.wax && !o.full, drop = o.drop ?? null, skins = [0, 1, 2, 3, 4].map((i) => o.skins?.[i] ?? (i === 2 && wax && !gl ? wax : sk)), has = (i) => i !== drop && !(i === 2 && empty);
  const pd = hull(h.pc.map((q) => q[0]), h.pc.map((q) => q[1])), wd = hull(h.web.map((q) => q[0]), h.web.map((q) => q[1]), 12), pl = hull(h.pc.map(([p]) => [p[0] + de[0], p[1] + de[1]]), h.pc.map((q) => q[1] - shr)), wl = hull(h.web.map(([p]) => [p[0] + de[0] * .7, p[1] + de[1] * .7]), h.web.map((q) => Math.max(1, q[1] - shr * .7)), 12);
  const D0 = F.map((f, i) => (has(i) ? chain(f.Q, f.R) : "")), fd = (o.fdir ?? o.ang ?? 0) * D, wr = h.wrist, stub = o.noStub ? "" : chain([-(o.stubLen ?? .62), -.3, 0, .16].map((v) => [wr[0] + C(fd) * v * k, wr[1] + S(fd) * v * k]), [.33, .325, .315, .3].map((v) => v * k)), stubL = o.noStub ? "" : chain([-(o.stubLen ?? .62), -.3, 0, .2].map((v) => [wr[0] + C(fd) * v * k + de[0], wr[1] + S(fd) * v * k + de[1]]), [.33, .325, .315, .3].map((v) => v * k - shr));
  const ID = new Map(), ref = (d) => { let i = ID.get(d); if (!i) ID.set(d, i = uid("b")); return i; }, use = (d, c) => `<use href="#${ref(d)}" fill="${c}"/>`, inkd = (d, w = lw) => (d ? `<use href="#${ref(d)}" fill="${INK}" stroke="${INK}" stroke-width="${N1(2 * w)}" stroke-linejoin="round"/>` : ""), sil = [stub, pd, wd, ...D0].filter(Boolean);
  // how far a finger is bent away behind the palm (0 = it grows out of it without a line, 1 = the palm's edge cuts it off)
  const beh = F.map((f, i) => (i === 4 ? ss(.36, .6, -(f.z(1) + 0)) : ss(.72, .97, (f.z(0) - f.z(.5)) / (.42 * f.l)))), zf = F.map((f, i) => (f.z(.55) + f.z(1)) / 2 + (o.zAdd?.[i] ?? 0) + (i === 4 ? .02 : i * -.012)), ord = [0, 1, 2, 3, 4].sort((a, b) => zf[a] - zf[b]), back = ord.filter((i) => beh[i] > .001), front = ord.filter((i) => beh[i] <= .001);
  const lum = (f, i, c, from = 0) => { const n = f.Q.length, P = f.Q.map((q, j) => { const e = ss(0, .3, j / (n - 1)); return [q[0] + de[0] * e * .8, q[1] + de[1] * e * .8]; }), R = f.R.map((r, j) => r - shr * .8 * ss(0, .3, j / (n - 1))); return area2(chain(P.slice(from), R.slice(from)), c.f); };
  const fing = (i, ramp = true) => { if (!has(i)) return ""; const f = F[i], c = skins[i], n = f.Q.length, a0 = i === 4 ? .28 : .14, R2 = f.R.map((r, j) => r + (ramp ? lw * ss(a0, a0 + .24, j / (n - 1)) - 2 * (1 - ss(a0, a0 + .12, j / (n - 1))) : lw)), stumpy = i === 2 && o.gap && !o.wax && !o.full;
    let s = o.pre?.[i]?.(h) ?? ""; s += (small && ramp ? "" : area2(stumpy ? "" : chain(f.Q, R2), INK)) + (ramp ? area2(chain(f.Q, f.R.map((r, j) => r - 1.2 * (1 - ss(a0, a0 + .12, j / (n - 1))))), c.s) : use(D0[i], c.s)) + lum(f, i, c);
    if (stumpy) { const q = n - 1; s += area2(chain(f.Q.slice(q - 2).map((p) => [p[0], p[1]]), f.R.slice(q - 2).map((r, j) => r * [.5, .9, .98][j])), mix(M.stump, c.f, o.nails ? .72 : .12)) + (k > 60 ? stroke([f.at(.85, -.5), f.at(1.0, -.1), f.at(.9, .45)], .03 * k, o.nails ? c.s : M.stumpS, .75) + stroke([f.at(.7, -.45), f.at(.8, 0), f.at(.72, .3)].map((p) => [p[0] + de[0] * .4, p[1] + de[1] * .4]), .035 * k, o.nails ? c.l : M.stumpL, .7) : ""); }
    else if (big && !gl) s += stroke([.34, .55, .78].map((v) => { const p = f.at(v); return [p[0] + de[0] * 1.1, p[1] + de[1] * 1.1]; }), .032 * k, c.l, i === 2 && wax ? 0 : .8);
    if (i === 2 && wax && !gl) { const q = Math.max(2, Math.round(.14 * (n - 2)) + 2); s += area2(chain(f.Q.slice(0, q), f.R.slice(0, q).map((r) => r - 1)), sk.f) + waxArt(f, k, c, o); }
    if (o.nails && !stumpy) s += nail(f, k, lw, o.nails);
    return s + (o.post?.[i]?.(h) ?? ""); };
  let under = "", over = "";
  if (o.hole && (o.gap || o.holeAt !== undefined)) { const A = F[1], B = F[3]; under += area2(hull([A.at(.02), A.at(.4), A.at(.62), B.at(.62), B.at(.4), B.at(.02)], [.6, .5, .2, .2, .5, .6].map((v) => v * .1 * k)), o.hole, o.holeA ?? 1); }
  under += [stub, pd, wd].map((d) => inkd(d)).join("") + D0.map((d) => inkd(d)).join("") + (lw > 3 && !small ? `<g transform="translate(${N1(-lt * lw * .22)} ${N1(lw * .34)})">${[pd, ...D0].map((d) => inkd(d, lw * .92)).join("")}</g>` : "");
  under += area2(stub, sk.s) + area2(stubL, sk.f) + back.map((i) => fing(i, false)).join("") + (back.length ? inkd(pd, lw * .8) : "") + (o.noStub ? "" : area2(stub, sk.s) + area2(stubL, sk.f)) + use(wd, sk.s) + use(pd, sk.s) + area2(wl, sk.f) + area2(pl, sk.f) + (o.noStub ? "" : area2(chain([-.3, 0, .16].map((v) => [wr[0] + C(fd) * v * k + de[0], wr[1] + S(fd) * v * k + de[1]]).concat([T(-.3, 0)].map((p) => [p[0] + de[0], p[1] + de[1]])), [.325, .315, .3, .34].map((v) => v * k - shr)), sk.f));
  // one soft shape for the ball of the thumb, one light on the back
  if (k > 60) { if (h.facing > .3) under += stroke([T(-.46, .02), T(-.24, -.06), T(0, 0), T(.14, .13)], .034 * k, mix(sk.s, sk.f, .4), .8); else if (h.facing < -.3) under += stroke([T(-.38, -.02), T(-.05, .06), T(.24, .1)].map((p) => [p[0] + de[0], p[1] + de[1]]), .05 * k, sk.l, .55); }
  if (gl && k > 34 && h.facing < .3) under += [.24, 0, -.23].map((v) => stroke([T(.26, v), T(.02, v * .72), T(-.2, v * .5)], .02 * k, mix(sk.s, INK, .25), .8)).join("");
  if (old > .05 && k > 40) under += [[-.25, .12, .05], [.02, -.16, .055], [.2, .16, .04], [-.12, -.28, .035], [.27, -.28, .034], [-.42, -.1, .04]].map(([u, v, r], i) => { const p = T(u, v), R = r * k * ss(i * .1, i * .1 + .4, old); return R < .8 ? "" : `<circle cx="${N1(p[0])}" cy="${N1(p[1])}" r="${N1(R)}" fill="${mix(sk.s, INK, .12)}" opacity=".6"/>`; }).join("");
  under += o.mid?.(h) ?? "";
  // shadows of fingers bent over the palm
  const cast = [0, 1, 2, 3, 4].filter((i) => has(i) && F[i].z(.6) - (i < 4 ? F[i].z(0) : 0) > .16); if (cast.length && k > 30 && o.cast !== false) { const id = uid("h"); under += `<clipPath id="${id}"><path d="${pd}"/><path d="${wd}"/></clipPath><g clip-path="url(#${id})" opacity="${N1(.75)}">` + cast.map((i) => { const f = F[i], e = Math.min(.12, .22 * (F[i].z(.7) - F[i].z(0))); return area2(chain(f.Q.map((q) => [q[0] - lt * e * k, q[1] + e * k]), f.R), sk.s); }).join("") + "</g>"; }
  // a finger that only begins to bend away: its root melts back into the palm
  for (const i of back) if (beh[i] < .999 && has(i)) { const f = F[i], b = 1 - beh[i], q = Math.ceil(f.Q.length * .42); under += area2(chain(f.Q.slice(0, q), f.R.slice(0, q).map((r) => (r - lw * .2) * Math.sqrt(b))), skins[i].f); }
  const lift = (i) => i === 4 || (!o.open && h.facing > .2 && F[i].z(.7) - F[i].z(0) > .22);
  for (const i of front) if (lift(i)) over += fing(i); else under += fing(i);
  if (empty) over += limp(h, sk, lw, k, o, lt);
  const tips = F.map((f) => f.at(1)), at = { wrist: h.wrist, palm: [h.x, h.y], tip: tips[["point", "pointUp", "hush"].includes(o.pose) ? 0 : 1], thumb: tips[4], grip: h.grip, tips, stump: F[2].at(o.gap && !o.wax ? 1 : .08) };
  under = `<defs>${[...ID].map(([d, i]) => `<path id="${i}" d="${d}"/>`).join("")}</defs>` + under;
  return { svg: under + over, under, over, at, F, T, sil, h, lw, sk };
}
// what she really has: long black nails (the monster, the hand that burns)
function nail(f, k, lw, z) { const g = f.dir(1) * D, r = f.r(1), a = f.at(1), q = (u, v) => [a[0] + C(g) * u - S(g) * v, a[1] + S(g) * u + C(g) * v], l = z * k, sg = f.i === 4 ? -1 : 1, P = [q(-r * 1.5, -r * .5), q(-r * .2, -r * 1.12), q(l * .55, -r * .62 + sg * r * .3), q(l, sg * r * .9), q(l * .5, r * .62 + sg * r * .42), q(-r * .2, r * 1.12), q(-r * 1.5, r * .5), q(-r * 1.0, 0)], d = `M${J(...P[0])}Q${J(...P[1], ...P[2])}L${J(...P[3])}L${J(...P[4])}Q${J(...P[5], ...P[6])}Q${J(...P[7], ...P[0])}z`; return `<path d="${d}" fill="${M.tip}" stroke="${INK}" stroke-width="${N1(lw * .9)}" stroke-linejoin="round"/>` + stroke([q(-r * .5, -r * .5), q(l * .35, -r * .42), q(l * .75, sg * r * .35)], .022 * k, BN.E.rim, .75); }
// the wax finger: one long shine, a fine seam at its root. Quiet: seen only by who knows it
function waxArt(f, k, c, o) { const a = o.waxShow ?? 1; return k < 40 ? "" : stroke([.3, .55, .84].map((s) => f.at(s, -.42 * (o.lt ?? 1))), .075 * k, mix(c.f, c.l, .75), .9 * a) + stroke([f.at(.13, -.94), f.at(.175, 0), f.at(.13, .94)], Math.max(1.4, .024 * k), mix(c.s, INK, .42), .95 * a) + stroke([f.at(.165, -.8), f.at(.21, 0), f.at(.165, .7)], .016 * k, c.l, .8 * a); }
// the empty finger of her glove: flat, soft, it falls to the ground side and swings
function limp(h, sk, lw, k, o, lt) {
  const f = h.F[2], d0 = f.dir(.1) * D, sw = (o.swing ?? 0) * D, down = Math.PI / 2 + sw, side = Math.sign((h.F[3].at(0)[0] - h.F[1].at(0)[0]) * C(d0 + Math.PI / 2) + (h.F[3].at(0)[1] - h.F[1].at(0)[1]) * S(d0 + Math.PI / 2)) || 1; let e = ((down - d0) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; if (Math.abs(e) > 2.5 && Math.sign(e) !== side) e -= Math.sign(e) * 2 * Math.PI; e *= o.hang ?? 1;
  const n = 11, P = [f.at(0)], L = .86 * k; let p = P[0]; const R = [.112 * k]; for (let j = 1; j <= n; j++) { const s = (j - .5) / n, g = d0 + e * ss(.12, .52, s) + sw * .6 * ss(.4, 1, s); p = [p[0] + C(g) * L / n, p[1] + S(g) * L / n]; P.push(p); R.push(k * (lerp(.104, .078, ss(.1, .4, s)) + .012 * ss(.7, 1, s))); }
  const at = (s, q) => { const i = Math.min(n - 1, Math.floor(s * n)), A = P[i], B = P[i + 1], w = s * n - i, g = Math.atan2(B[1] - A[1], B[0] - A[0]), r = R[i]; return [lerp(A[0], B[0], w) - S(g) * r * q, lerp(A[1], B[1], w) + C(g) * r * q]; };
  return area2(chain(P.map((q) => [q[0] - lt * .05 * k, q[1] + .05 * k]), R), mix(sk.s, INK, .35), .5) + area2(chain(P, R.map((r, j) => r + lw * ss(.08, .3, j / n) - (j ? 0 : .5))), INK) + area2(chain(P, R), mix(sk.s, sk.f, .3)) + area2(chain(P.map((q) => [q[0] + lt * .02 * k, q[1] - .015 * k]), R.map((r, j) => r * lerp(1, .74, ss(0, .25, j / n)))), mix(sk.f, sk.s, .12)) + (k > 34 ? stroke([.3, .55, .88].map((s) => at(s, .1)), .022 * k, mix(sk.s, INK, .3), .85) + stroke([at(.3, -.9), at(.36, -.1), at(.33, .5)], .02 * k, mix(sk.s, INK, .3), .8) : "");
}
// ---- the hand of a posed person: the contract of base/limbs.mjs hand()
export function bodyHand(pose, o) {
  if (typeof pose === "object") { o = pose; pose = o.pose ?? "relax"; } const side = o.side ?? 1, len = (o.len ?? .5) * (o.k ?? 200) * (o.scale ?? 1), k = len / 1.98, ang = (o.ang ?? 0) + (side < 0 ? 180 : 0), a = ang * D, view = o.view ?? "back", hand = (view === "palm") === (side > 0) ? "L" : "R", ad = C((o.pitch ?? 0) * D);
  const r = drawHand({ ...o, pose, x: (o.x ?? 0) + C(a) * .62 * k * ad, y: (o.y ?? 0) + S(a) * .62 * k * ad, k, ang, hand, view, fdir: o.fdir ?? ang, lw: o.w ?? o.lw ?? Math.max(2.4, Math.min(.026 * (o.k ?? 200), lineOf(k) * 1.15)), skin: o.glove ? o.gloveSkin : o.skin, old: o.old });
  const held = typeof o.held === "function" ? o.held(r.at.grip, k) : o.held ?? ""; return { svg: r.under + held + r.over, under: r.under, over: r.over, at: { ...r.at, wrist: [o.x ?? 0, o.y ?? 0] }, F: r.F, T: r.T, k };
}
export const natural = (name, o = {}) => ((o.side ?? 1) > 0 ? 0 : 180);
