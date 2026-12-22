// The Kuntilanak film: THE LIVING SHADOW, the danger of the first 12 s. One flat shape on the lamp-lit wall; never Mama's pose. K1, 21 Dec 2026.
// ============================== USAGE ==============================
//   import { kunShadow, kidShadow } from "./folklore/cast/kun-shadow.mjs";      draw it after the wall, before the people; it returns one svg string
//   kunShadow(pose, { x, y (foot point, px), h (px, foot to crown), dir: 1 | -1 (bends and reaches screen right | left), reach: [x, y] (where the longest fingertip IS), t, seed })
//   poses  stand    bent over, hair hanging, the long hand out (key-I1, frame 0)
//          fingers  the same; u 0..1 = the four fingers and the thumb spread (shot 1)
//          close    u 0..1 = the fingers close round the girl's own shadow: kid: { x, y (her neck), k (her px per hh) } draws it in the same layer (shot 3)
//          slide    only an arm and a hand creeping along a wall: x, y = where the arm comes in, reach = the front fingertip, h = the size (the hand is .2 h); the fingers walk by themselves (shot 10)
//          sit      u 0..1 (give it 30 f) = folds down into a normal seated woman's shadow (shot 13)
//          walk     phase 0..1 per step = upright, gliding, one hand ahead when reach is given (shot 16)
//          stride   phase as walk = key-I5: tall, leaning ahead of them, the long arm out, hair streaming (shot 16)
//          small    the girl's size (h = her height), standing, two loose strands where her plaits were (shot 33); a hand only when reach is given
//   optional: spread 0..1 (any pose with a hand), alpha (.9), hang 0..1 (hair length), noHand: true
//   kidShadow({ x, y, k, t, dir }) = the girl's own soft shadow alone (head, two plaits, shoulders); x, y = her neck
//   The hair always sways slowly; the edge breathes with the flame. Weight: 6-9 KB.
// ===================================================================
import * as KU from "../../legend-kun-look.mjs";
import { curve as cv } from "./kun-heads.mjs";
const { E, lerp, clamp, hash, uid } = KU, INK = KU.mix(E.shadow, "#2a1c78", .38);   // more violet than the wall's gold can turn brown
// every outline turns the same way, so overlaps never cancel to holes
const curve = (P, c = []) => { let A = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; A += p[0] * q[1] - q[0] * p[1]; }); return A > 0 ? cv(P, c) : cv(P.slice().reverse(), c.map((i) => P.length - 1 - i)); };
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, D2R = Math.PI / 180, mixP = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
// spine nodes foot -> neck [x, y, width], head [x, y, rx, ry], shoulder; all in h, y up is minus, facing + x
const POSE = {
  bent: { s: [[-.05, .0, .27], [-.075, -.2, .21], [-.09, -.4, .165], [-.06, -.57, .175], [.015, -.71, .165], [.1, -.80, .13], [.19, -.862, .095], [.27, -.868, .1]], head: [.305, -.85, .068, .092], sh: [.07, -.665] },
  sit: { s: [[.05, .0, .5], [.05, -.08, .46], [.0, -.165, .27], [-.03, -.24, .175], [-.025, -.335, .2], [.0, -.385, .13], [.012, -.42, .085], [.018, -.5, .1]], head: [.022, -.5, .068, .08], sh: [.03, -.33] },
  walk: { s: [[-.05, .0, .25], [-.05, -.2, .2], [-.045, -.4, .15], [-.03, -.57, .15], [.0, -.7, .175], [.03, -.775, .12], [.05, -.83, .1], [.07, -.89, .12]], head: [.075, -.895, .068, .085], sh: [.03, -.69] },
  small: { s: [[-.02, .0, .3], [-.025, -.2, .25], [-.03, -.36, .2], [-.02, -.48, .19], [.0, -.57, .235], [.02, -.645, .16], [.03, -.7, .13], [.04, -.82, .2]], head: [.045, -.84, .125, .135], sh: [.05, -.56] },
};
const blend = (A, B, u) => ({ s: A.s.map((p, i) => mixP(p, B.s[i], u)), head: mixP(A.head, B.head, u), sh: mixP(A.sh, B.sh, u) });
function cat(P, sub = 3) { const o = [], g = (i) => P[clamp(i, 0, P.length - 1)]; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < sub; j++) { const u = j / sub, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; o.push(b.map((_, m) => .5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u * u * u))); } o.push(P[P.length - 1]); return o; }
// a ribbon along [x, y, width] px points with a trembling edge
function rib(P, seed, amp, t = 0, flat = 0) {   // flat: the first nodes lie flat on the floor
  const N = P.length, A = [], B = []; for (let i = 0; i < N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], dx0 = b[0] - a[0], dy0 = b[1] - a[1], l0 = Math.hypot(dx0, dy0) || 1, fl = flat ? 1 - sm(flat * .5, flat, i) : 0, dx = lerp(dx0 / l0, 0, fl), dy = lerp(dy0 / l0, -1, fl), l = Math.hypot(dx, dy) || 1, w = Math.max(.8, P[i][2] / 2), j = (q) => (hash(seed + i * 3.1 + q) * 2 - 1) * amp * Math.min(1, w / 8) + Math.sin(t * 1.7 + i * 1.3 + q) * amp * .3 * Math.min(1, w / 8);
    A.push([P[i][0] - dy / l * (w + j(0)), P[i][1] + dx / l * (w + j(0))]); B.push([P[i][0] + dy / l * (w + j(9)), P[i][1] - dx / l * (w + j(9))]); }
  return curve(A.concat(B.reverse()), [0, N - 1, N, 2 * N - 1]);
}
const string = (x, y, len, w, ph, t, S, lean = 0, seed = 1) => { const P = []; for (let i = 0; i <= 5; i++) { const u = i / 5; P.push([x + (Math.sin(t * 2.09 - u * 1.9 + ph) * .022 * u + lean * u * u + Math.sin(u * 5 + ph * 3) * .006 * u) * S, y + len * u * S, Math.max(.8, w * S * [.45, 1, .85, .55, .28, .03][i])]); } return rib(P, seed, 1.5); };
// the hand in px round a wrist at 0,0: palm + four long jointed fingers + thumb; a = where the hand points (deg), s = its length px. Returns { d, tip }
function hand(a, s, spread, curl, t, seed, dir, walk = 0) {
  const d = [], R = (an, l) => [Math.cos(an * D2R) * l * s, Math.sin(an * D2R) * l * s], add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  let tip = [0, 0], tips = [];
  d.push(rib([[...R(a + 180, .16), .1 * s], [0, 0, .105 * s], [...R(a + 4 * dir, .14), .16 * s], [...R(a + 6 * dir, .27), .17 * s], [...R(a + 6 * dir, .33), .1 * s]], seed, 1.2));
  for (let i = 0; i < 4; i++) {
    const q = i - 1.2, ln = [.98, 1.02, .92, .78][i], lift = walk ? Math.max(0, Math.sin(t * 5 - i * 1.25)) * 16 * walk : Math.sin(t * 1.3 + i * 1.1) * 2.4, a0 = a + dir * (q * lerp(9, 24, spread) - 8 * spread - lift), k0 = R(a + dir * (q * 17 + 4), .27), c1 = lerp(16, 24, curl), j1 = add(k0, R(a0 - dir * 10, .3 * ln)), j2 = add(j1, R(a0 + dir * c1, .27 * ln)), j3 = add(j2, R(a0 + dir * (c1 + lerp(26, 44, curl) + lift * .6), .24 * ln));
    const mid = (p, r, w) => [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2, w * s];
    d.push(rib([[...k0, .07 * s], mid(k0, j1, .05), [...j1, .06 * s], mid(j1, j2, .044), [...j2, .05 * s], mid(j2, j3, .032), [...j3, .004 * s]], seed + i * 7, .8)); tips.push(j3);
  }
  tip = tips.reduce((m, p) => (Math.hypot(...p) > Math.hypot(...m) ? p : m));
  const b0 = R(a + dir * 26, .08), t1 = add(b0, R(a + dir * lerp(46, 74, spread), .21)), t2 = add(t1, R(a + dir * lerp(34, 40, spread), .2));
  d.push(rib([[...b0, .08 * s], [...t1, .056 * s], [(t1[0] + t2[0]) / 2, (t1[1] + t2[1]) / 2, .038 * s], [...t2, .004 * s]], seed + 40, .8));
  return { d, tip };
}
const shift = (d, x, y) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, a, b) => `${Math.round((+a + x) * 10) / 10},${Math.round((+b + y) * 10) / 10}`);
const wrap = (ds, inner, alpha) => { const D = ds.join(""); return `<g opacity="${alpha}"><path d="${D}" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round" opacity=".26"/><path d="${D}" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${inner}</g>`; };
function kidShape({ x, y, k, t = 0, dir = 1, seed = 5 }) {
  const w = Math.sin(t * 1.9) * .012, P = (a, b) => [x + a * dir * k, y + b * k], hd = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.283; return P(.03 + Math.cos(a) * .49, -.52 + Math.sin(a) * .5); }), pl = (sx) => rib([.05, .2, .32, .45, .56, .72].map((v, i) => [...P(sx + w * i, -.18 + v), [.14, .17, .15, .16, .09, .02][i] * k]), seed + sx, 2);
  return [curve(hd), rib([[...P(0, -.15), .26 * k], [...P(0, .06), .28 * k], [...P(-.02, .2), .75 * k], [...P(-.03, .42), 1.0 * k], [...P(-.04, .95), 1.05 * k]], seed, 3), pl(-.4), pl(.42)];
}
export const kidShadow = (o) => wrap(kidShape(o), "", o.alpha ?? .55);

export function kunShadow(pose, o = {}) {
  const { x, y, h = 900 } = o, t = o.t ?? 0, dir = o.dir ?? 1, seed = o.seed ?? 3, u = clamp(o.u ?? 1), alpha = o.alpha ?? .9, ds = [], X = (p) => [x + p[0] * dir * h, y + p[1] * h];
  if (pose === "slide") {
    const s = .2 * h, a = Math.atan2(o.reach[1] - y, o.reach[0] - x) / D2R, hd = hand(a, s, o.spread ?? .55, .3, t, seed, dir, 1), W = [o.reach[0] - hd.tip[0], o.reach[1] - hd.tip[1]], L = Math.hypot(W[0] - x, W[1] - y), sag = .07 * L * dir, nx = -Math.sin(a * D2R), ny = Math.cos(a * D2R);
    ds.push(rib(cat([[x, y, .11 * h], [lerp(x, W[0], .3) + nx * sag * .6, lerp(y, W[1], .3) + ny * sag * .6, .085 * h], [lerp(x, W[0], .58) + nx * sag, lerp(y, W[1], .58) + ny * sag, .062 * h], [lerp(x, W[0], .82) + nx * sag * .4, lerp(y, W[1], .82) + ny * sag * .4, .042 * h], [...W, .026 * h]]), seed, 3, t), ...hd.d.map((d) => shift(d, ...W)));
    for (let i = 0; i < 4; i++) { const v = .12 + i * .15; ds.push(string(lerp(x, W[0], v) + nx * sag * Math.sin(v * 3), lerp(y, W[1], v) + ny * sag * Math.sin(v * 3), .12 + .12 * hash(seed + i), .014, i * 1.4, t, h, 0, i)); }
    return wrap(ds, "", alpha);
  }
  if (!["stand", "fingers", "close", "sit", "walk", "small", "stride"].includes(pose)) throw new Error(`kunShadow: no pose "${pose}" (stand fingers close slide sit walk small)`);
  const sit = pose === "sit" ? u : 0, dn = sm(0, 1, sit), ph = (o.phase ?? 0) * Math.PI * 2, br = Math.sin(t * 1.7) * .004, small = pose === "small";
  const Q = pose === "walk" ? { ...POSE.walk, s: POSE.walk.s.map((p, i) => [p[0] + Math.sin(ph - i * .5) * .012 * (i / 3), p[1] - Math.abs(Math.sin(ph / 2)) * .012 * Math.min(1, i / 2), p[2]]), head: POSE.walk.head.map((v, i) => v + (i === 0 ? Math.sin(ph - 3) * .024 : i === 1 ? -Math.abs(Math.sin(ph / 2)) * .012 : 0)) } : small ? POSE.small : pose === "stride" ? ((B) => ({ ...B, s: B.s.map((p, i) => [p[0] - .03 * (1 - i / 7) + Math.sin(ph - i * .5) * .01 * (i / 3), p[1] - Math.abs(Math.sin(ph / 2)) * .014 * Math.min(1, i / 2), p[2] * [1, .95, .84, .74, .7, .7, .72, .8][i]]), head: B.head.map((v, i) => v + (i === 0 ? Math.sin(ph - 3) * .02 : i === 1 ? -Math.abs(Math.sin(ph / 2)) * .014 : 0)) }))(blend(POSE.bent, POSE.walk, .36)) : blend(POSE.bent, POSE.sit, dn);
  const S = Q.s.map(([a, b, w], i) => [a + Math.sin(t * .9) * .004 * i, b - br * i, w]), hx = Q.head[0] + Math.sin(t * .9) * .03 * .9, hy = Q.head[1] - br * 7, [, , rx, ry] = Q.head;
  ds.push(rib(cat(S, 4).map(([a, b, w]) => [...X([a, b]), w * h]), seed, 2, t, 14));
  const HB = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283; return X([hx + Math.cos(a) * rx * (1 - .1 * Math.sin(a) + (hash(seed + i) - .5) * .05), hy + Math.sin(a) * ry]); }); ds.push(curve(HB));
  // the hair: strings from the face side of the hanging head, thin ones off the back and the shoulder
  const hang = o.hang ?? 1;
  if (small) for (const [sx, ph2] of [[-.92, .4], [.9, 1.7]]) ds.push(string(...X([hx + sx * rx, hy + ry * .15]), .4 * hang, .05, ph2, t, h, sx * .03 * dir, 11 + sx));
  else {
    const w0 = pose === "walk" ? .5 : pose === "stride" ? 1 : 1, n = 13;
    for (let i = 0; i < n; i++) { const v = i / (n - 1), a = hx + lerp(-1.15, .97, v) * rx, b = hy + ry * (.25 + .5 * Math.sin(v * 3)), L = lerp((.12 + .1 * hash(seed + i * 2.3) + [.2, .06, .24, .1, .18, .03, .15, .05, .2, .08, .03, .12, .05][i]) * hang * w0, i < 2 ? .2 : 0, dn); if (L > .02) ds.push(string(...X([a, b]), L, (.019 - .007 * hash(seed + i)) * (1 - .4 * dn), i * .8, t, h, (.02 * v - .01) * dir, seed + i)); }
    const bk = cat(S); for (let i = 0; i < 5; i++) { const p = bk[6 + i * 2], L = (.26 + .2 * hash(seed + i * 5.1)) * (1 - dn) * hang; if (L > .02) ds.push(string(...X([p[0] - p[2] * (i > 2 ? .3 : .45), p[1]]), L, .016, i * 1.3 + 2, t, h, -.05 * dir, seed + 30 + i)); }
    if (pose === "stride") for (let i = 0; i < 6; i++) { const p = bk[7 + i * 2], L = .3 + .16 * hash(seed + i * 4.7), P = []; for (let j = 0; j <= 7; j++) { const v = j / 7, wv = Math.sin(v * 5.6 + i * 1.4 - t * 1.6) * .02 * v; P.push([...X([p[0] - p[2] * .3 - L * (.72 * Math.sin(v * 1.5)) + wv * 2.2, p[1] + L * (1.0 * v * v + .02 * v) - (j === 7 ? .02 : 0) + wv]), h * [.05, .038, .03, .026, .022, .017, .01, .001][j]]); } ds.push(rib(P, seed + 90 + i, 1.5)); }   // long strands stream back
    if (pose !== "walk" && dn < 1) for (let i = 0; i < 3; i++) ds.push(string(...X([Q.sh[0] - .035 + i * .024, Q.sh[1] - .01]), (.24 + .16 * hash(seed + i * 1.9)) * (1 - dn) * hang, .017, i * 1.1, t, h, 0, seed + 50 + i));
    if (dn > 0) ds.push(string(...X([hx - rx * .75, hy]), .3 * dn, .07 * dn, .3, t, h, -.02 * dir, 77));   // the calm fall of a seated woman's hair
  }
  // the arm: shoulder -> elbow -> wrist, the hand ends exactly on `reach`
  const has = !o.noHand && (o.reach || !(pose === "walk" || small));
  if (has && dn < .98) {
    const tgt0 = o.reach ?? X([.39, -.54]), rest = X([.12, -.09]), tgt = [lerp(tgt0[0], rest[0], dn), lerp(tgt0[1], rest[1], dn)], sh = X(Q.sh), s = (small ? .2 : .185) * h * (1 - .55 * dn), aim = Math.atan2(tgt[1] - sh[1], tgt[0] - sh[0]) / D2R, spread = o.spread ?? (pose === "fingers" ? u : pose === "close" ? 1 - .75 * u : .6), curl = pose === "close" ? u * 1.5 : .3;
    const hd = hand(aim + dir * lerp(-2, 26, dn), s, spread * (1 - dn), curl, t, seed, dir), W = [tgt[0] - hd.tip[0], tgt[1] - hd.tip[1]], L = Math.hypot(W[0] - sh[0], W[1] - sh[1]), nx = -(W[1] - sh[1]) / (L || 1) * dir, ny = (W[0] - sh[0]) / (L || 1) * dir, sg = Math.min(.05 * h, L * .16);
    ds.push(rib(cat([[sh[0] - dir * .03 * h, sh[1], .085 * h], [lerp(sh[0], W[0], .35) + nx * sg * .3, lerp(sh[1], W[1], .35) + ny * sg * .3, .05 * h], [lerp(sh[0], W[0], .62) - nx * sg * .35, lerp(sh[1], W[1], .62) - ny * sg * .35, .036 * h], [...W, .028 * h]]), seed + 3, 1.5, t), ...hd.d.map((d) => shift(d, ...W)));
  }
  const kid = pose === "close" && o.kid ? kidShadow({ t, dir, ...o.kid }) : "";   // hers is lighter, so the fingers show on it
  // two or three darker strands inside the flat shape
  const c = cat(S), dark = [[-.28, 5], [.05, 7], [.26, 4]].map(([q, i0], j) => rib(c.slice(i0, i0 + 9).map(([a, b, w], i) => [...X([a + q * w, b]), Math.sin(Math.PI * (i + .5) / 9) * .02 * h]), seed + 70 + j, 1.5));
  return kid + wrap(ds, `<path d="${dark.join("")}" fill="${E.ink}" opacity=".4"/>`, alpha);
}
