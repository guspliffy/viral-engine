// Manananggal: TALA'S HEAD (the monster's face, hair, wreath). D1, 22 Dec 2026. Truth: the three faces of manananggal-sheet + key-I1, DESIGN.md 0, 1, 5.
// ============================== USAGE ==============================
//   import { talaHead, TALA_EXPR, blinkAt } from "./folklore/cast/mnn-tala-head.mjs";      (mnn-tala.mjs exports the same)   MN.resetIds(), MN.mood() first
//   const h = talaHead({ x, y, k, yaw: 12, pitch: 10, roll: 0, expr: "tender", hunger: 0, look: [lx, ly], talk, blink: blinkAt(t, 4), t, seed })   -> { back, front, at }
//   draw: wings, h.back, body.back, body.front (its neck), h.front, body.hands.   x, y = head centre (closed mouth), k = px crown to chin, yaw -90..90 (+ = screen right), pitch -25..30 (+ = down), roll + = clockwise
//   expr     tender | hungry | listening (11) | happy (17) | closed (18, eyes shut) | hurt (22) | tears (24-26) | scream (20, brings hunger .8) | love (27, 29) | calm (23) ; a name, { from, to, u } or { name, ...fields }
//   hunger   0..1 = ONE mouth: 0 closed lips, a lovely young face; .05-.3 the seam opens into a GRIN from ear to ear, both rows of teeth, the jaw still shut (.3-.42 = the sheet's middle face); from .42 the jaw goes down; .75 the first picture; 1 the jaw on the chest. Any speed, never pops.
//            Good pace: 0 -> .36 in 8-10 f, HOLD the grin 6-10 f (nobody else has this picture), then on to .6-1 in 8-12 f.
//   throat   0..1 (26, with hunger 1, yaw within 15): 0-.45 something black and wet comes up and turns, .5-.75 one gold eye opens, then it looks at us (throatLook: [x, y] -1..1)
//   drool    0..1 (only with hunger > .3).  tears 0..1 = the way down the cheek.  veins 0..1 (default .6 + hunger)
//   lump     is drawn by the body (st.lump), it lies under the skin of the neck
//   light    1 | -1 = the side the light comes from (default 1 = screen right), the other half of the face lies in shadow.  under: 0..1 lamp from below (default .6)
//   hair     { strings: 0 = no single strings behind (27, a clean profile), len 1 (strings about 2.2 hh), mass 1 (0 = no hair behind the neck), front 1 (0 = no strings in front of the shoulders), wind: -1..1 }     past: (t) => ({ x, y }) = the head's own path; the hair trails it 5-8 f
//   wreath   true (false = none).   rim { side: -1 | 1, col, a }.   at = { crown, chin (moves with the jaw), mouth, eyeL, eyeR (screen left / right), ear, neckTop, nape, throat }
// Cost at k 440: 40-55 KB. Pure function of its numbers.
import * as MN from "../../legend-mnn-look.mjs";
import { logHead } from "../../limbs.mjs";
import { curve, brush, blinkAt } from "./kun-heads.mjs";
import { follow } from "../stock/life.mjs";
export { blinkAt };
const { M, E, lerp, clamp, hash, mix, uid } = MN, D = Math.PI / 180, R1 = (v) => Math.round(v * 10) / 10;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const fill = (d, c, op = 1) => op <= .01 ? "" : `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const line = (d, w, c = E.ink, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"${x}/>`;
const both = (d, c, w) => `<path d="${d}" fill="${c}" stroke="${E.ink}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`;
const l2 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const at1 = (L, q) => { const m = L.length - 1, v = clamp(q) * m, i = Math.min(m - 1, Math.floor(v)), u = v - i, g = (j) => L[clamp(j, 0, m)]; return L[0].map((_, c) => { const a = g(i - 1)[c], b = g(i)[c], d = g(i + 1)[c], e = g(i + 2)[c]; return .5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u * u * u); }); };

// ---------- outlines (hh, origin = head centre), + yaw; 0 top, 1-9 far side down (4 nose tip, 5 nose base, 6 upper lip, 7 mouth, 8 lower lip in profile), 10 chin, 11-19 near side up
const YAWS = [0, 35, 60, 90];
const sym = (a, N) => { const o = a.slice(); for (let i = a.length; i < N; i++) { const [x, y] = a[N - i]; o.push([-x, y]); } return o; };
const SKIN = [
  sym([[0, -.4], [.21, -.31], [.284, -.13], [.294, -.03], [.302, .06], [.296, .14], [.262, .225], [.212, .305], [.152, .385], [.07, .47], [0, .5]], 20),
  [[.02, -.4], [.22, -.32], [.306, -.14], [.31, -.04], [.32, .05], [.314, .13], [.29, .22], [.26, .3], [.222, .385], [.162, .465], [.105, .498], [.028, .452], [-.06, .38], [-.14, .303], [-.205, .225], [-.245, .15], [-.262, .08], [-.26, 0], [-.235, -.14], [-.14, -.32]],
  [[.08, -.4], [.24, -.31], [.312, -.14], [.303, -.04], [.318, .06], [.324, .15], [.31, .22], [.294, .295], [.27, .37], [.222, .46], [.165, .5], [.085, .458], [.0, .39], [-.062, .318], [-.11, .24], [-.14, .16], [-.15, .08], [-.14, 0], [-.1, -.14], [-.02, -.32]],
  [[.1, -.38], [.235, -.29], [.298, -.13], [.284, -.02], [.392, .232], [.336, .272], [.35, .315], [.327, .352], [.336, .39], [.3, .465], [.232, .5], [.14, .46], [.05, .4], [-.02, .326], [-.072, .25], [-.095, .17], [-.095, .1], [-.07, 0], [-.02, -.14], [.03, -.3]]];
const SKZ = [.15, .14, .1, .08, .07, .07, .07, .08, .09, .1, .11, .1, .08, .06, .04, .02, 0, 0, .05, .1];
// the hair over the skull, 14 points: 0 crown, 1-5 far side down, 6 far low, 7 under, 8 near low, 9-13 near side up
const CAP = [
  sym([[0, -.5], [.16, -.487], [.3, -.41], [.385, -.27], [.418, -.08], [.415, .12], [.385, .36], [0, .42]], 14),
  [[.03, -.507], [.18, -.475], [.305, -.375], [.372, -.225], [.388, -.05], [.38, .13], [.33, .32], [0, .4], [-.4, .42], [-.47, .22], [-.5, .02], [-.5, -.17], [-.41, -.36], [-.21, -.478]],
  [[.04, -.507], [.19, -.475], [.31, -.39], [.374, -.26], [.372, -.11], [.33, .05], [.25, .2], [0, .38], [-.38, .43], [-.49, .25], [-.53, .04], [-.525, -.16], [-.435, -.355], [-.22, -.478]],
  [[.05, -.505], [.2, -.477], [.31, -.405], [.362, -.31], [.345, -.2], [.26, -.08], [.15, .04], [0, .32], [-.32, .43], [-.48, .28], [-.545, .06], [-.54, -.15], [-.445, -.355], [-.23, -.475]]];
const TOP = [[.36, -.12, -.06], [.31, -.3, 0], [.16, -.425, .1], [0, -.45, .13], [-.16, -.425, .1], [-.31, -.3, 0], [-.36, -.12, -.06]];
const HL = [[-.295, .19, -.05, 1], [-.282, .09, .03], [-.258, -.005, .13], [-.19, -.12, .235], [-.1, -.225, .3], [.0, -.33, .335, 1], [.1, -.225, .3], [.19, -.12, .235], [.258, -.005, .13], [.282, .09, .03], [.295, .19, -.05, 1]], LINE = [...HL, ...TOP];
// the mouth's one line, from the middle to the ear [x, y, z]; the lips' corner is at q .2
const SEAM = [[0, .352, .352], [.068, .352, .325], [.128, .33, .265], [.192, .276, .19], [.242, .2, .1], [.27, .125, .01]];
// eye, screen-right one [x, y] on the face: 0 inner corner*, 1-3 under, 4 outer corner*, 5-7 over
const EYE = [[.05, .13], [.1, .139], [.162, .119], [.217, .072], [.264, .016], [.212, .002], [.152, .01], [.095, .05]];
const SHEEN = [[.05, [-10, 74], [-40, 62], [-68, 42], [-84, 18]], [.03, [-20, 56], [-46, 46], [-66, 28], [-78, 6]], [.05, [10, 74], [40, 62], [68, 42], [84, 18]], [.03, [20, 56], [46, 46], [66, 28], [78, 6]], [.045, [-110, 66], [-128, 44], [-134, 18], [-136, -4]], [.045, [110, 66], [128, 44], [134, 18], [136, -4]], [.03, [-96, 40], [-104, 20], [-108, -2]], [.03, [96, 40], [104, 20], [108, -2]]];
// wreath: [lon, kind, size, turn]; f flower, w wilted flower, l leaf
const WREATH = [[-172, "l", 1, 190], [-150, "w", .8, 20], [-128, "l", 1, 200], [-108, "f", .8, 10], [-94, "l", 1.25, 118], [-82, "l", 1.1, 96], [-66, "f", .92, 12], [-55, "l", .95, 205], [-44, "f", 1.12, 50], [-24, "f", 1.02, 5], [-10, "l", 1, 20], [6, "l", .85, 176], [24, "w", 1.1, -12], [39, "f", 1.0, 30], [54, "w", 1.05, 24], [66, "l", 1, 60], [82, "l", 1.25, 78], [100, "f", .8, 15], [122, "l", 1, 340], [146, "w", .8, 0], [168, "l", 1, 350]];

// ---------- expressions: open = upper lid, low = lower lid up, bi / bo / ba = brow inner / outer / arch (+ up), ms = corners of the lips (+ up), arc = how shut lids lie (+ happy), kn = knit, wet = tears' shine, h = hunger it brings, tk = talk size
const B0 = { open: .92, low: 0, bi: 0, bo: 0, ba: 0, kn: 0, ms: 0, arc: -.4, wet: 0, h: 0, lx: 0, ly: 0, lip: 1 };
export const TALA_EXPR = {
  calm: { ly: 0 }, tender: { open: .68, low: .14, bi: .044, bo: -.016, ms: .7, ly: .25 }, hungry: { open: 1.12, bi: -.014, bo: .022, ba: .01, ms: .4 }, listening: { open: 1.06, bi: .012, bo: .004, ms: -.35, lip: .85 },
  happy: { open: .78, low: .24, arc: 1, bi: .034, bo: .0, ms: 1, wet: 1 }, closed: { open: 0, arc: -.5, bi: .02, bo: -.012, ms: .3 }, hurt: { open: .86, low: .12, bi: .05, bo: -.024, ms: -.75, wet: 1, lip: .9 },
  tears: { open: .8, low: .16, bi: .046, bo: -.018, ms: -.25, wet: 1 }, scream: { open: 1.18, bi: .028, bo: -.022, kn: .02, h: .8, wet: .6 }, love: { open: .5, low: .2, arc: .4, bi: .056, bo: -.024, ms: 1.1, wet: .5 },
};
function expression(e) {
  const one = (q) => { if (q && typeof q === "object" && q.from !== undefined) return expression(q); const nm = typeof q === "string" ? q : q?.name ?? "calm"; if (!TALA_EXPR[nm]) throw new Error(`tala: no expr "${nm}" (have ${Object.keys(TALA_EXPR).join(", ")})`); return { ...B0, ...TALA_EXPR[nm], ...(q && typeof q === "object" ? q : {}) }; };
  if (e && typeof e === "object" && e.from !== undefined) { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), o = {}; for (const q of Object.keys(B0)) o[q] = lerp(a[q], b[q], u); return o; }
  return one(e);
}
const keyed = (T, a) => { let i = 0; while (i < 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); return T[i].map((p, j) => [lerp(p[0], T[i + 1][j][0], u), lerp(p[1], T[i + 1][j][1], u)]); };
const surf = (x, y) => .33 * Math.sqrt(Math.max(.05, 1 - (x / .345) ** 2)) * (1 - .26 * ((y - .05) / .5) ** 2);
// where the neck goes in (the bodies end their neck here): the same numbers as talaHead().at.neckTop
export const neckTopOf = (o) => { const G = geo(o); return G.P([lerp(0, -.08, sm(0, 90, G.a)), .36], -.02); };
export function geo(o) {
  const k = o.k ?? 300, yaw = clamp(o.yaw ?? 0, -90, 90), s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), roll = o.roll ?? 0, pitch = o.pitch ?? 0, cr = Math.cos(roll * D), sr = Math.sin(roll * D), cp = Math.cos(pitch * D), sp = Math.sin(pitch * D), cy = Math.cos(yaw * D), sy = Math.sin(yaw * D);
  const put = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k], Z = ([x, , z]) => (z - .04) * cy - x * sy;
  return { k, yaw, s, a, roll, pitch, cy, sy, put, Z, P: ([x, y], z = 0) => put(x * s, y * cp + z * sp), Q: (p) => put(p[0] * cy + (p[2] - .04) * sy, p[1] * cp + Z(p) * sp), F: ([x, y], up = 0) => { const p = [x, y, surf(x, y) + up]; return put(x * cy + (p[2] - .04) * sy, y * cp + Z(p) * sp); }, FZ: ([x, y]) => Z([x, y, surf(x, y)]) };
}

// ---------- hair ----------
function lags(o, k) {   // how far the hair is behind the head, px: near the root, in the middle, at the tips
  const w = (o.hair?.wind ?? 0) * k, t = o.t ?? 0, br = (h, p) => Math.sin(t * h + p) * .012 * k;
  if (!o.past) return [[0, 0], [br(1.1, 0) + w * .12, 0], [br(1.1, -.9) * 2 + w * .4, 0]];
  const now = o.past(t), g = (q) => { const v = o.past(q); return [v.x, v.y ?? 0]; }, a = follow(g, t, { hz: 1.7, damp: .5 }), b = follow((q) => g(q - .06), t, { hz: 1.15, damp: .42 }), c = (d) => [clamp(d[0] - now.x, -.7 * k, .7 * k), clamp(d[1] - (now.y ?? 0), -.35 * k, .25 * k)], A = c(a), B = c(b);
  return [[0, 0], [A[0] * .7 + br(1.1, 0) + w * .12, A[1] * .5], [B[0] + br(1.1, -.9) * 2 + w * .4, B[1] * .7]];
}
// a wet string: hangs from `r` straight down in the picture, thin, uneven, a little curl at the end
function string(r, len, k, seed, w, L, col = M.thair, lean = 0) {
  const n = 7, P = [], W = [], j = (i) => hash(seed * 3.7, i) - .5; for (let i = 0; i <= n; i++) { const u = i / n, m = u < .5 ? l2(L[0], L[1], u * 2) : l2(L[1], L[2], u * 2 - 1); P.push([r[0] + m[0] + (Math.sin(i * 1.25 + seed * 2.1) * .035 + j(i) * .05) * k * Math.min(1, u * 2) + lean * k * Math.sin(u * 1.8), r[1] + (u * len + 0) * k + m[1] * u]); W.push(w * k * (i === 0 ? .08 : 1 - .82 * u ** 1.4) * (1 + j(i + 9) * .45)); }
  return brush(P, W, col);
}
function backHair(G, o, L, cap) {
  const { k, s, P } = G, h = o.hair ?? {}, mass = h.mass ?? 1, len = h.len ?? 1; let b = ""; if (mass <= 0) return b;
  const l = P(cap[9], -.1), r = P(cap[5], -.1), lo = Math.min(l[0], r[0]), hi = Math.max(l[0], r[0]), ty = (l[1] + r[1]) / 2, w = hi - lo, D1 = 1.02 * mass * Math.min(1, len * 1.2), N = 9, B = [];
  const strN = h.strings === 0 ? 0 : 11; for (let i = 0; i < strN; i++) { const u = (i + .5 * hash(i, 3)) / (strN - .5); b += string([lerp(lo + .04 * k, hi - .04 * k, u), ty + .35 * k], (1.15 + .95 * hash(i, 8)) * len, k, i + 2, .034 + .022 * hash(i, 5), L, i % 3 ? M.thairS : M.thair); }
  for (let i = 0; i <= N; i++) { const u = i / N, c = i % 2, y = (c ? .8 + .5 * hash(i, 21) : .5 + .34 * hash(i, 22)) * D1, m = L[c ? 2 : 1], q = .7; B.push([lerp(hi - .02 * k, lo + .02 * k, u) + m[0] * (c ? .7 : .6) + (u - .5) * -.06 * k, ty + (y + .1) * k + m[1] * q]); }
  const top = P(cap[0], -.1), pts = [[lo, ty], [lerp(lo, top[0], .5), lerp(ty, top[1], .7)], [lerp(hi, top[0], .5), lerp(ty, top[1], .7)], [hi, ty], [hi + .015 * k + L[1][0] * .3, ty + .42 * D1 * k], ...B, [lo - .015 * k + L[1][0] * .3, ty + .42 * D1 * k]];
  const d = curve(pts, B.map((_, i) => i + 5)), id = uid("b"); let sh = "";
  for (let i = 0; i < 6; i++) { const u = (i + .6) / 6.4, x = lerp(lo, hi, u); sh += brush([[x, ty + .1 * k], [x + L[1][0] * .4 + (hash(i, 4) - .5) * .06 * k, ty + .42 * k], [x + L[2][0] * .5 + (hash(i, 6) - .5) * .1 * k, ty + (.66 + .2 * hash(i, 7)) * k * D1]], [.004 * k, .02 * k, .003 * k], M.tsheen, .8); }
  return b + `<clipPath id="${id}"><path d="${d}"/></clipPath>` + both(d, M.thairS, G.lw) + `<g clip-path="url(#${id})">${sh}</g>`;
}
function wreath(G, o) {
  const { k, Q, Z, roll } = G, lw = Math.max(2.4, .011 * k), pos = (lo) => { const q = lo * D, y = -.405 + .15 * Math.sin(q) ** 2 + (Math.abs(lo) > 90 ? .1 * (1 - Math.sin(q) ** 2) : 0); return [.4 * Math.sin(q), y, .37 * Math.cos(q)]; };
  let vine = "", lv = "", fl = "", run = []; const V = []; for (let l = -180; l <= 180; l += 12) { const p = pos(l); if (Z(p) > -.02) run.push(Q(p)); else if (run.length) { V.push(run); run = []; } } if (run.length) V.push(run);
  for (const r of V) if (r.length > 2) vine += line(curve(r, [], false), .024 * k + lw) .replace("/>", "/>") + line(curve(r, [], false), .02 * k, M.wleafD);
  WREATH.forEach(([lo, kind, size, turn], i) => {
    const p = pos(lo), z = Z(p); if (z < -.03) return; const c = Q(p), edge = sm(-.03, .1, z), wd = .5 + .5 * sm(-.03, .22, z), side = lo * D - G.yaw * D, tl = Math.sin(side), an = (roll + tl * 24) * D, T = (x, y) => { const X = x * wd * size * k, Y = y * size * k; return [c[0] + X * Math.cos(an) - Y * Math.sin(an), c[1] + X * Math.sin(an) + Y * Math.cos(an)]; };
    if (kind === "l") {   // a dry leaf, curled tip, hanging at the sides
      const r0 = (Math.abs(lo) > 60 && Math.abs(lo) < 100 ? 90 + tl * -28 : turn) * D, L = (x, y) => T(x * Math.cos(r0) - y * Math.sin(r0), x * Math.sin(r0) + y * Math.cos(r0));
      lv += both(curve([[-.01, 0], [.045, -.036], [.11, -.034], [.185, .012 + .02 * hash(i, 1)], [.11, .036], [.05, .034]].map((q) => L(...q)), [0, 3]), i % 3 ? M.wleaf : M.wleafD, lw) + brush([L(.0, 0), L(.08, .002), L(.16, .01)], [lw * .7, lw * .8, lw * .2], M.wleafD);
      if (i % 2) lv += fill(curve([[.09, .004], [.13, .004], [.178, .013], [.12, .03]].map((q) => L(...q)), [2]), M.wreathS, .8);
      return;
    }
    const wilt = kind === "w", pet = []; let d = "", rot = "", vein = "";
    for (let j = 0; j < 5; j++) {
      const a0 = wilt ? (30 + j * 30 + turn * .4) * D : (turn + j * 72 + (hash(i, j) - .5) * 14) * D, r = (wilt ? .135 : .104) * (1 - .28 * hash(i * 3, j)), wv = wilt ? .36 : .6, q = (rr, da) => T(Math.cos(a0 + da) * rr, Math.sin(a0 + da) * rr * (wilt ? 1 : .94) - (wilt ? .03 : 0));
      const L = [q(.004, 0), q(r * .5, -wv), q(r * .93, -wv * .7), q(r * (hash(i, j + 4) > .5 ? .86 : 1.03), 0), q(r * .97, wv * .64), q(r * .55, wv)]; pet.push(L); d += curve(L, [0]);
      if (hash(i, j + 11) > .3) rot += curve([q(r * .72, -wv * .7), q(r * .98, -wv * .5), q(r * 1.0, .1), q(r * .84, wv * .3), q(r * .78, -.05)], []);
      vein += `M${q(r * .2, 0).map(R1).join(" ")}L${q(r * .62, .04).map(R1).join(" ")}`;
    }
    fl += both(d, wilt ? mix(M.wreath, M.wreathS, .5) : M.wreath, lw) + fill(rot, wilt ? mix(M.wreathS, E.ink, .25) : M.wreathS, .85) + line(vein, lw * .55, M.wreathS) + (wilt ? "" : fill(curve([0, 1, 2, 3, 4].map((j) => T(Math.cos(j * 1.26) * .019, Math.sin(j * 1.26) * .018))), mix(M.wleafD, E.ink, .3)));
  });
  return vine + lv + fl;
}

// ---------- the head ----------
export function talaHead(o) {
  const G = geo(o), { k, a, s, yaw, P, Q, Z, F, FZ, sy, cy } = G, X = expression(o.expr), h = clamp(Math.max(o.hunger ?? 0, X.h)), talk = clamp(o.talk ?? 0), blink = clamp(o.blink ?? 0), t = o.t ?? 0, lt = o.light ?? 1, under = o.under ?? .6, lw = G.lw = Math.max(3.5, .02 * k), at = {}, HR = o.hair ?? {};
  const skin = M.tskin, skS = M.tskinS, skL = M.tskinL, L = lags(o, k), cap = keyed(CAP, a), pr = sm(45, 85, a);
  // huge = the third face of the sheet, only over hunger .74 and only near the front (26)
  const pr0 = 1 - sm(25, 50, a);
  // the jaw and the mouth, every number a smooth function of hunger
  // two steps: .06-.32 the GRIN (the lips part along the whole seam, the jaw stays shut), from .42 the jaw goes down
  const grin = sm(.06, .32, h), wide = sm(.42, .95, h), huge = sm(.74, 1, h) * pr0, drop = .058 * talk * (1 - h) + .088 * grin + (.55 + .06 * huge) * clamp((h - .42) / .58) ** 1.3 + .05 * talk * h, lift = .012 * talk * (1 - h) + .016 * grin + .19 * sm(.45, 1, h), cn = lerp(.2 - .035 * talk + .012 * X.ms, .8 - .1 * wide + .16 * huge, sm(.03, .3, h)), jaw = Math.max(0, drop - .076 * grin - .02 * talk * (1 - h)), nup = -.115 * sm(.45, 1, h) - .05 * huge, eup = -.05 * sm(.35, 1, h) - .05 * huge, gape = 1 + .1 * sm(.2, .8, h);
  const seamP = (q) => { const p = at1(SEAM, q); p[1] -= X.ms * .016 * (1 - h) * sm(.05, .22, q) * (1 - sm(.3, .7, q)); return p; };
  const sk = keyed(SKIN, a), JW = [0, 0, 0, 0, 0, 0, .1, .4, .76, .96, 1, .95, .74, .42, .14, 0, 0, 0, 0, 0], BK = .3;
  sk.forEach((p, i) => { const w0 = JW[i], w = i >= 6 && i <= 8 ? lerp(w0, [0, .5, 1][i - 6], pr) : w0; let d = jaw * w; if (i === 8) d = lerp(d, drop * .92, pr); p[1] += d; p[0] -= BK * jaw * w * Math.abs(sy); if (i === 6) p[1] -= lift * .85 * pr; if (i === 4 || i === 5) p[1] += nup * pr * (i === 4 ? .8 : 1); if (i === 4) p[0] -= .035 * pr * sm(.5, 1, h);
    if (i >= 7 && i <= 13 && i !== 10) p[0] += Math.sign(10 - i) * ([.05, .07, .06, 0, .06, .07, .05][i - 7] + [.03, .075, .06, 0, .06, .075, .03][i - 7] * huge) * wide * (1 - pr); });
  if (pr > 0) { const nk = pr * sm(.04, .3, h) * .72; sk[7][0] = lerp(sk[7][0], .13, nk); sk[7][1] = lerp(sk[7][1], (sk[6][1] + sk[8][1]) / 2, pr); }
  const skP = sk.map((p, i) => P(p, SKZ[i])), dSkin = curve(skP, pr > .5 && h > .1 ? [4, 6, 8] : pr > .5 ? [4] : []), id = uid("f");
  const edgeX = Math.max(sk[4][0], sk[5][0], sk[6][0]) + .05, seen = (p, y) => { const v = Q(p), z = Z(p), far = p[0] * s > 0 ? sm(.06, -.03, z) : 0; if (far <= 0) return v; const T = P([edgeX, p[1]], .03); return [lerp(v[0], T[0], far), lerp(v[1], T[1], far)]; };
  let b = backHair(G, o, L, cap), f = "";
  // hair ball behind the face
  b += both(curve(cap.map((p, i) => P(p, i > 3 && i < 11 ? -.1 : -.05)), [6, 8]), M.thairS, lw); cap[7][1] = .08;
  const capP = cap.map((p, i) => P(p, i > 3 && i < 11 ? -.1 : -.05)), dCap = curve(capP, [6, 8]); f += both(dCap, M.thair, lw * 1.05);
  // ears
  const ear = (side) => { const c = [side * .305, .115, -.075], z = Z(c), w = .6 + .4 * Math.abs(sy), q0 = Q(c), out = side === -s ? -s : s, p = (u, v) => { const x = u * out * w * .105 * k, y = v * .118 * k, r = G.roll * D; return [q0[0] + x * Math.cos(r) - y * Math.sin(r), q0[1] + x * Math.sin(r) + y * Math.cos(r)]; };
    return both(curve([[-.5, -.6], [.05, -1.05], [.72, -1.12], [.98, -.4], [.8, .35], [.4, .98], [-.05, 1.1], [-.5, .75]].map(([u, v]) => p(u, v)), [2]), side === lt ? skin : mix(skin, skS, .6), lw * .9) + fill(curve([[.0, -.55], [.5, -.7], [.66, -.25], [.4, .3], [.08, .4], [.2, -.1]].map(([u, v]) => p(u, v)), []), skS) + brush([[.05, -.6], [.5, -.72], [.68, -.25], [.4, .3], [.1, .42]].map(([u, v]) => p(u, v)), [.003, .008, .01, .008, .002].map((v) => v * k), mix(skS, E.ink, .6)); };
  if (a < 34) f += ear(s); f += ear(-s); at.ear = Q([-s * .305, .115, -.075]);
  // ---- skin and its shadows
  f += `<clipPath id="${id}"><path d="${dSkin}"/></clipPath>` + fill(dSkin, skin); let inn = "";
  const poly3 = (L3, sd = 1, cor = []) => curve(L3.map(([x, y]) => { const p = [x * sd, y, surf(x, y)]; return seen(p); }), cor);
  const shy = (y) => y + jaw * sm(.3, .5, y);   // skin below the mouth goes down with the jaw
  // the shadow half: hand-cut from the hairline over the cheekbone into the hollow and down the jaw
  inn += fill(poly3([[.36, -.4], [.12, -.36], [.16, -.2], [.225, -.08], [.27, .03], [.262, .13], [.2, .2], [.205, .25], [.13, shy(.3)], [.145, shy(.38)], [.06, shy(.44)], [.05, shy(.56)], [.4, shy(.6)], [.5, .1]], -lt, [2, 6, 8]), skS, .66);
  // the hollow under the cheekbone of the lit side, the socket shadows, the light from below
  inn += fill(poly3([[.31, .15], [.24, .2], [.165, .25], [.118, shy(.335)], [.175, shy(.31)], [.235, .27]], lt, [0, 3]), skS, .5 + .3 * h);
  if (under > 0) inn += fill(poly3([[.262, .1], [.2, .155], [.13, .19], [.075, .2], [.12, .225], [.19, .205], [.26, .15]], lt, [0, 3]), skL, .75 * under + .2) + fill(poly3([[.02, shy(.425)], [.085, shy(.4)], [.13, shy(.385)], [.105, shy(.44)], [.03, shy(.48)]], lt, [0, 2]), skL, .8 * under) + fill(poly3([[.02, -.09], [.055, -.07], [.1, -.13], [.09, -.2], [.05, -.19]], lt, [1]), skL, .4);
  // hair's shadow on the forehead
  const onHead = (p) => { const z = Z(p), v = Q(p), far = p[0] * s > 0 ? sm(.17, .0, z) : 0; if (far <= 0) return v; const y0 = Math.min(p[1], lerp(.0, -.17, sm(45, 88, a))), T = P([Math.max(sk[2][0] + .045 - Math.max(0, -.2 - y0) * .55, .1), y0], .05); return [lerp(v[0], T[0], far), lerp(v[1], T[1], far)]; };
  const hl = LINE.map(onHead), hc = [0, 5, 10]; inn += fill(curve([...hl.slice(0, 11).map(([x, y]) => [x, y + .04 * k]), ...hl.slice(11)], hc), skS, .7);
  // ---- eyes
  let eyes = "", brows = "", tears = ""; const open = X.open * gape * (1 - blink), ang = .5 + .5 * clamp(open);
  for (const sd of [-1, 1]) {
    const vis = sm(-.12, .02, FZ([sd * .15, .07])); at[sd < 0 ? "eyeL" : "eyeR"] = F([sd * .155, .07 + eup]); if (vis <= .02) continue;
    const lo = [0, 1, 2, 3, 4], mid = (x) => { const u = (x - .05) / .214; return lerp(.13, .016, u) + X.arc * -.045 * Math.sin(u * Math.PI) * 1 + .012; };   // where shut lids meet
    const pt = (i) => { const [x, y] = EYE[i]; if (i === 0 || i === 4) return [x, y + (i === 4 ? -.012 * h : .008 * h)]; const top = i > 4, m = lerp(.13, .016, (x - .05) / .214); if (top) { const shut = lerp(mid(x), y, clamp(open)); return [x, shut - (open > 1 ? (open - 1) * .13 : 0)]; } return [x, lerp(mid(x), lerp(y, m + .02, X.low), clamp(open * 1.6))]; };
    const W3 = ([x, y]) => { const p = [sd * x, y + eup, surf(x, y)]; return seen(p); }, pts = EYE.map((_, i) => W3(pt(i))), c = W3([.158, .072]);
    // violet hollow, deeper with hunger
    const hol = [[.03, .125], [.075, .2], [.16, .195], [.24, .13], [.292, .03], [.262, -.035], [.17, -.045], [.075, .0], [.04, .06]].map((q) => W3(q)); inn += fill(curve(hol, [0, 4]), M.lidT, .5 + .22 * h) + fill(curve([[.05, .13], [.09, .172], [.16, .162], [.225, .105], [.262, .02], [.2, .09], [.13, .128]].map(W3), [0, 4]), M.lidT, .75);
    const ey = curve(pts, [0, 4]), lid = [4, 5, 6, 7, 0].map((i) => pts[i]);
    if (open > .03) {
      const ci = uid("e"), lk = [clamp((o.look?.[0] ?? 0) + X.lx, -1, 1), clamp((o.look?.[1] ?? 0) + X.ly, -1, 1)], g = W3([.15 + lk[0] * sd * .042, .076 + lk[1] * .026]), r = Math.max(1.8, .0098 * k);
      eyes += fill(ey, E.black) + `<clipPath id="${ci}"><path d="${ey}"/></clipPath><g clip-path="url(#${ci})">${fill(curve([[.085, .125], [.15, .112], [.215, .058], [.205, .082], [.15, .13], [.1, .14]].map(W3), [0, 2]), mix(E.black, M.lidT, .55))}${fill(curve([[g[0], g[1] - r * 1.35], [g[0] + r, g[1] - r * .1], [g[0] + r * .15, g[1] + r * 1.2], [g[0] - r * .9, g[1] + r * .2]]), E.gold, sm(.12, .4, open))}</g>`;
      if (X.wet > 0) eyes += brush([1, 2, 3].map((i) => pts[i]), [.002, .009, .002].map((v) => v * k), mix(M.tskinL, E.tear, .6), .8 * X.wet);
    } else eyes += fill(curve([...lid, ...[1, 2, 3].map((i) => W3([EYE[i][0], EYE[i][1] - .02]))], [0, 4]), mix(skin, M.lidT, .35), 0);
    eyes += brush([...lid.slice(0, 1).map((q) => { const u = W3([.264 + .045 * (1 - .6 * pr), .016 - .018 * open]); return u; }), ...lid], [.003, .02, .026, .024, .018, .006].map((v) => v * k), E.ink) + brush([0, 1, 2, 3, 4].map((i) => pts[i]), [.004, .008, .008, .007, .01].map((v) => v * k), E.ink);
    if (open < .3) for (const u of [.25, .5, .75]) { const i = u * 4, q = l2(lid[Math.floor(4 - i)], lid[Math.min(4, Math.floor(4 - i) + 0)], .5); eyes += brush([q, [q[0] + sd * .012 * k * cy, q[1] + .034 * k]], [.009 * k, .002 * k], E.ink, 1 - open * 3); }
    // brows: thin, high, sharp
    const bv = sm(-.1, .03, FZ([sd * .14, -.06])); if (bv > .02) brows += brush([[.278, -.03 + -X.bo], [.232, -.082 - X.bo - X.ba * .5], [.17, -.096 - X.ba], [.105, -.07 - X.bi * .6 - X.ba * .4], [.05 - X.kn, -.018 - X.bi]].map(([x, y]) => W3([x, y - .02 * h])), [.003, .015, .021, .018, .005].map((v) => v * k), M.thairS);
    // tears: over the edge, down the cheek to the jaw
    if ((o.tears ?? 0) > 0) { const u = clamp(o.tears * (sd === s ? .86 : 1)), pth = [[.1, .15], [.108, .2], [.122, .27], [.128, .34], [.112, .41]].map(([x, y], i) => [x + [.05, .09, .098, .082, .05][i] * grin, y]).map(([x, y], i) => [x + [.06, .06, .062, .08, .1][i] * huge, y]), q = (v) => { const i = Math.min(3, Math.floor(v * 4)), p = l2(pth[i], pth[i + 1], v * 4 - i); return W3([p[0], shy(p[1]) - eup]); }, end = q(u), tr = [0, .33, .66, 1].map((v) => q(v * u)), r = .02 * k * sm(0, .15, u); tears += brush(tr, [.008, .011, .009, .012].map((v) => v * k), mix(skL, E.tear, .55), .85) + fill(curve([[end[0], end[1] - r * 1.8], [end[0] + r * .85, end[1]], [end[0], end[1] + r], [end[0] - r * .85, end[1]]], [0]), E.tear) + line(curve([[end[0] - r * .85, end[1] - r * .2], [end[0] - r * .3, end[1] + r * .95], [end[0] + r * .7, end[1] + r * .5]], [], false), Math.max(1.4, .005 * k), M.lidT); }
  }
  // ---- veins: temples, under the eyes; with hunger they run on to the seam
  const vn = clamp(o.veins ?? (.6 + .4 * h)), VN = [[1, [.285, .0], [.262, .07], [.268, .125], [.23, .18], [.236, .235]], [1, [.262, .1], [.225, .145], [.19, .16]], [.8, [.236, .2], [.2, .235], [.196, .28]], [.9, [.215, -.12], [.2, -.17], [.215, -.215]], [.9, [.2, -.17], [.165, -.195], [.15, -.25]]];
  for (const sd of [-1, 1]) for (const [w, ...V] of VN) { const vis = sm(-.08, .04, FZ([sd * V[0][0] * .8, V[0][1]])); if (vis > .05) { const n = V.length, p = V.map(([x, y]) => seen([sd * x, y, surf(x, y)])); inn += brush(p, p.map((_, i) => lerp(.013, .003, i / (n - 1)) * w * k * vn), M.vein, .85 * vis); } }
  // ---- nose: a ridge, a hook, two slits; the gaping mouth pushes it up and flat
  const nz = 1 - .55 * sm(.5, 1, h), N3 = (x, y, z) => Q([x, y + nup * sm(.05, .25, y), .33 + (z - .33) * nz]), nf = 1 - pr;
  if (a < 80) { const e = -s * .014 * (1 - sm(5, 30, a)); inn += fill(curve([N3(e, .07, .335), N3(e, .18, .37), N3(0, .25, .405), N3(-lt * .034, .274, .345), N3(-lt * .034, .2, .33), N3(-lt * .03, .1, .31)], [2]), skS, .75 * nf); eyes += brush([N3(e, .1, .338), N3(e, .17, .362), N3(e * .5, .235, .398), N3(0, .262, .392), N3(s * -.012, .274, .365)], [.003, .009, .011, .014, .003].map((v) => v * k), E.ink, 1); }
  for (const sd of [-1, 1]) if (Z([sd * .024, .27, .36]) > .1 || (sd === -s && a > 50)) eyes += brush([N3(sd * .012, .278, .36), N3(sd * .027, .27, .35), N3(sd * .036, .254, .335)], [.003, .012 + .008 * h, .003].map((v) => v * k), E.ink);
  // ---- the mouth
  const n = 8, S1 = [], S2 = [], up = [], dn = [], sgn = []; const shape = (q) => 1 - Math.abs(q) ** 1.7, low = (q) => (1 - Math.abs(q) ** (2.3 - .5 * wide)) ** .92;
  for (let i = -n; i <= n; i++) { const q = i / n, p = seamP(Math.abs(q) * cn), x = p[0] * Math.sign(q), u3 = [x * (1 - .0 * h), p[1] - lift * shape(q) - (h < .2 ? .004 * Math.cos(q * 9) * (1 - h * 5) : 0) * shape(q) + huge * (.05 * Math.exp(-(((Math.abs(q) - .74) / .17) ** 2)) - .05 * Math.max(0, 1 - (q / .62) ** 2)), p[2]], d3 = [x * (1 - .16 * h * low(q) * (1 - .9 * huge)), p[1] + drop * low(q), p[2] - BK * drop * low(q)]; S1.push(u3); S2.push(d3); up.push(seen(u3)); dn.push(seen(d3)); sgn.push(q); }
  const lipC = mix(M.gum, skin, .3 * (1 - h)), tk = (q, z) => (z ? .032 : .022) * (1 - Math.abs(q) ** 2.4) * X.lip * lerp(1, .55, h) + .012 * sm(.06, .3, h), off = (A, dir) => A.map((p, i) => seen([p[0], p[1] + dir * tk(sgn[i], dir > 0), p[2]]));
  let mth = ""; const ring = curve([...off(S1, -1), ...off(S2, 1).reverse()], [0, 2 * n, 2 * n + 1, 4 * n + 1]), hole = curve([...up, ...dn.slice().reverse()], [0, 2 * n, 2 * n + 1, 4 * n + 1]), sg = sm(.02, .42, h);
  // the seam: from the corner of the lips to the ear, a dark slit with raw edges
  if (sg > 0) for (const sd of [-1, 1]) { if (sd === s && a > 55) continue; const A = [0, .2, .4, .6, .8, 1].map((v) => { const p = seamP(lerp(cn, 1, v * sg)); p[1] += Math.sin(v * 23 + sd) * .004; return seen([p[0] * sd, p[1], p[2]]); }), w = [1, .8, .62, .46, .3, .08].map((v) => v * (.012 + .03 * sm(.1, .6, h)) * k); mth += brush(A, w.map((v) => v + .016 * k), mix(M.gum, skS, .35)) + brush(A, w, M.throat); 
    for (const v of [.3, .55, .8]) { const c = at1(A, v), r = (.03 + .02 * hash(v * 10, sd + 2)) * k * sg; mth += brush([[c[0] - r * .2 * sd, c[1] - r], c, [c[0] + r * .25 * sd, c[1] + r * .9]], [.002 * k, .009 * k, .002 * k], mix(skS, E.ink, .4), .9); } }
  mth += fill(ring, lipC);
  const oh = drop + lift; let teeth = "", dr = "";
  if (oh > .006) {
    const mi = uid("m"); mth += `<clipPath id="${mi}"><path d="${hole}"/></clipPath>` + fill(hole, M.throat); let q = "";
    // the walls of the mouth: raw folds that run down into the dark
    const cen = (u, v) => { const j = clamp((u + 1) / 2) * 2 * n, i = Math.min(2 * n - 1, Math.floor(j)), A = l2(S1[i], S1[i + 1], j - i), B = l2(S2[i], S2[i + 1], j - i), p = l2(A, B, v); return Q([p[0], p[1], p[2] - .1 * Math.sin(v * Math.PI)]); }, deep = sm(.2, .7, h);
    q += fill(curve([...[-1, -.6, -.2, .2, .6, 1].map((u) => cen(u, 0)), ...[.72, .4, .0, -.4, -.72].map((u, i) => cen(u, .2 + .06 * Math.sin(i * 2.2)))], [0, 5]), M.gum, .95) + fill(curve([...[-1, -.6, -.2, .2, .6, 1].map((u) => cen(u, 1)), ...[.62, .3, 0, -.3, -.62].map((u, i) => cen(u, .74 + .05 * Math.sin(i * 2.6)))], [0, 5]), M.gum, .95);
    if (deep > .02) { for (const sd of [-1, 1]) q += fill(curve([cen(sd * 1, .5), cen(sd * .72, .16), cen(sd * .5, .3), cen(sd * .43, .55), cen(sd * .3, .8), cen(sd * .55, .96)], [0, 3]), M.gumD, .95 * deep) + fill(curve([cen(sd * .95, .4), cen(sd * .74, .3), cen(sd * .62, .5), cen(sd * .5, .76), cen(sd * .66, .8), cen(sd * .84, .55)], [2]), M.gum, .8 * deep); for (const v of [.3, .42, .56, .7]) q += brush([cen(-.55, v), cen(-.25, v + .055), cen(0, v + .075), cen(.25, v + .055), cen(.55, v)], [.002, .011, .014, .011, .002].map((w) => w * k), M.gumD, deep * (1 - .15 * v)); }
    // in the throat: black, wet, turning; one gold eye
    const th = clamp(o.throat ?? 0); at.throat = cen(0, .56);
    if (th > 0) {
      const y = lerp(1.05, .56, sm(0, .42, th)), c = cen(0, y), R = .152 * k * (.8 + .2 * sm(0, .5, th)) * (1 + .02 * Math.sin(t * 5)), turn = (1 - sm(.1, .62, th)) * 3.4 + .1 * Math.sin(t * 1.7), bl = (r, sx = 1, sd = 3) => Array.from({ length: 11 }, (_, i) => { const v = i / 11 * 2 * Math.PI, rr = r * (1 + .07 * Math.sin(v * 3 + turn * 2 + sd) + .04 * Math.sin(v * 5 - turn)); return [c[0] + Math.cos(v) * rr * .94 * sx, c[1] + Math.sin(v) * rr * 1.04]; });
      q += fill(curve(bl(R * 1.16)), M.gumD) + fill(curve(bl(R)), "#060309");
      for (let i = 0; i < 5; i++) { const lon = turn + i * 1.1 - 2.2, x = Math.sin(lon), z = Math.cos(lon); if (z > .1) q += brush([-.8, -.35, .15, .62].map((v) => [c[0] + x * Math.sqrt(1 - v * v * .8) * R * .84 + v * .1 * R, c[1] + v * R * .92]), [.002, .013 * z, .01 * z, .002].map((w) => w * k), mix("#060309", M.tsheen, .75)); }
      q += fill(curve([[-.5, -.62], [-.24, -.78], [-.12, -.7], [-.36, -.52]].map(([x, y2]) => [c[0] + x * R, c[1] + y2 * R]), [0, 2]), mix(M.tskinL, E.white, .4), .9) + fill(curve([[.5, .55], [.62, .36], [.6, .54]].map(([x, y2]) => [c[0] + x * R, c[1] + y2 * R]), [0, 1]), M.tskinS, .8);
      const op = sm(.5, .74, th) * (1 - blinkAt(t, 9) * .9), lk = o.throatLook ?? [0, 0]; if (sm(.46, .52, th) > 0) { const ew = .56 * R, eh = .36 * R * op, ei = uid("t"), ed = curve([[-1, .08], [-.45, -.8], [.1, -1], [.62, -.62], [1, -.06], [.5, .75], [0, .95], [-.55, .66]].map(([x, y2]) => [c[0] + x * ew, c[1] + y2 * eh + (Math.abs(x) < .9 ? 0 : 0)]), [0, 4]), px = c[0] + lk[0] * ew * .3, py = c[1] + lk[1] * eh * .25;
        q += line(ed, .035 * k * sm(.46, .56, th), "#2c1220") + `<clipPath id="${ei}"><path d="${ed}"/></clipPath><g clip-path="url(#${ei})">${fill(ed, E.goldD)}${fill(curve([0, 1, 2, 3, 4, 5, 6].map((i) => [px + Math.cos(i * .9) * ew * .66, py + Math.sin(i * .9) * ew * .56])), E.gold)}${fill(curve([[px, py - ew * .52], [px + ew * .13, py], [px, py + ew * .52], [px - ew * .13, py]], [0, 2]), "#060309")}${fill(curve([[px - ew * .4, py - eh * .55], [px - ew * .22, py - eh * .62], [px - ew * .28, py - eh * .3]]), E.white)}</g>` + line(ed, .009 * k, "#060309"); }
    }
    mth += `<g clip-path="url(#${mi})">${q}</g>`;
    // needle teeth, two rows that cross like thorns: thin, uneven, some long, none straight
    const row = (A, dir, cnt, sd0) => { let d = "", sh = ""; for (let i = 0; i < cnt; i++) { const u = -0.95 + 1.9 * (i + .5 + (hash(i, sd0) - .5) * .35) / cnt, j = (u + 1) * n, m = Math.min(2 * n - 1, Math.floor(j)), p = l2(A[m], A[m + 1], j - m); if (hash(i, sd0 + 2) < .07) continue; const z = Z(p); if (z < .03 && p[0] * s > 0) continue; const B = l2(dir > 0 ? S2[m] : S1[m], dir > 0 ? S2[m + 1] : S1[m + 1], j - m), gap = Math.abs(B[1] - p[1]), big = hash(i, sd0 + 5), fang = dir > 0 && (Math.abs(Math.abs(u) - .44) < 1 / cnt) ? 1.5 : 1, ln = Math.min((.056 + .06 * big * big) * fang * (.8 + .5 * h) * (1 - .6 * sm(.7, 1, Math.abs(u))), gap * .7), w = (.0115 + .005 * hash(i, sd0 + 7)) * (fang > 1 ? 1.25 : 1) * sm(0, .05, gap), tl = (hash(i, sd0 + 3) - .5) * .026 - u * .02, r0 = [p[0], p[1] - dir * .012, p[2]], c = seen(r0), e = seen([p[0] + tl, p[1] + dir * ln, p[2] + .01]), ww = w * k * (.6 + .4 * sm(-.02, .15, z)), bow = tl * .5 * k; if (ln < .008 || Math.hypot(e[0] - c[0], e[1] - c[1]) > 1.5 * ln * k) continue; d += curve([[c[0] - ww, c[1]], [lerp(c[0], e[0], .5) - ww * .62 - bow * .3, lerp(c[1], e[1], .5)], e, [lerp(c[0], e[0], .5) + ww * .55 - bow * .3, lerp(c[1], e[1], .5)], [c[0] + ww, c[1]]], [0, 2, 4]); sh += curve([[c[0] - ww, c[1]], [lerp(c[0], e[0], .32), lerp(c[1], e[1], .32)], [c[0] + ww, c[1]]], [0, 1, 2]); } return [d, sh]; };
    const show = sm(.02, .07, oh) * sm(.015, .07, h), [d2, s2] = row(S2, -1, 16, 41), [d1, s1] = row(S1, 1, 17, 17), tl = Math.max(1.4, .007 * k);
    teeth = [[d2, s2, mix(E.tooth, E.toothS, .4)], [d1, s1, E.tooth]].map(([d, sh, c]) => d ? `<path d="${d}" fill="${c}" stroke="${E.ink}" stroke-width="${R1(tl)}" stroke-linejoin="round" paint-order="stroke"/>` + fill(sh, E.toothS) : "").join("");
    teeth += [[up, S1], [dn, S2]].map(([A0, S0]) => { const ix = S0.map((p, i) => i).filter((i) => !(S0[i][0] * s > 0 && Z(S0[i]) < .035)), A = ix.map((i) => A0[i]); return ix.length < 3 ? "" : brush(A, ix.map((i) => (.004 + .017 * (1 - Math.abs(sgn[i]) ** 3) * sm(.1, .4, h)) * k), M.gum); }).join("");
    // the third face of the sheet: small even teeth all the way down both sides of the open jaw (they grow with huge)
    if (huge > .02) { let d = ""; for (const sd of [-1, 1]) for (let i = 0; i < 11; i++) { const q = lerp(.5, .985, i / 10), j = (sd * q + 1) * n, m = Math.min(2 * n - 1, Math.floor(j)), p = l2(S2[m], S2[m + 1], j - m), e = l2(S2[m], S2[m + 1], clamp(j - m + .1, 0, 1)), dx = e[0] - p[0], dy = e[1] - p[1], g = Math.hypot(dx, dy) || 1, ln = (.036 + .014 * hash(i, 71 + sd)) * huge, hw = .012; const A = seen([p[0] - dx / g * hw + sd * .008, p[1] - dy / g * hw, p[2]]), B = seen([p[0] + dx / g * hw + sd * .008, p[1] + dy / g * hw, p[2]]), T = seen([p[0] - sd * ln, p[1] - .3 * ln, p[2]]); d += `M${R1(A[0])} ${R1(A[1])}L${R1(T[0])} ${R1(T[1])}L${R1(B[0])} ${R1(B[1])}Z`; }
      teeth = `<path d="${d}" fill="${E.tooth}" stroke="${E.ink}" stroke-width="${R1(tl)}" stroke-linejoin="round"/>` + teeth; }
    if (h < .35) teeth = `<g clip-path="url(#${mi})"${show < 1 ? ` opacity="${R1(show * 10) / 10}"` : ""}>${teeth}</g>`;
    const wd = (o.drool ?? 0) * sm(.3, .5, h); if (wd > 0) { const sl = mix(M.tskinL, E.white, .35), st = (A, B, w) => brush([A, [(A[0] + B[0]) / 2 + .01 * k, lerp(A[1], B[1], .5)], B], [w * 1.4 * k, w * .5 * k, w * 1.2 * k], sl, .8); dr += st(l2(up[4], up[5], .5), l2(dn[5], dn[6], .5), .008) + st(up[11], dn[10], .006); const c = seen([S2[n + 1][0], S2[n + 1][1] + .02, S2[n + 1][2]]), ln = (.12 + .34 * wd + .03 * Math.sin(t * 1.4)) * k, sw = Math.sin(t * 1.9) * .02 * k + L[1][0] * .4; dr += brush([c, [c[0] + sw * .3, c[1] + ln * .5], [c[0] + sw, c[1] + ln]], [.026 * k, .009 * k, .014 * k], sl, .92) + fill(curve([[c[0] + sw, c[1] + ln - .03 * k], [c[0] + sw + .015 * k, c[1] + ln + .012 * k], [c[0] + sw, c[1] + ln + .03 * k], [c[0] + sw - .015 * k, c[1] + ln + .012 * k]], [0]), sl) + brush([[c[0] + sw - .005 * k, c[1] + ln - .01 * k], [c[0] + sw - .006 * k, c[1] + ln + .014 * k]], [.004 * k, .006 * k], E.white); }
    // skin that tears tight round the open mouth
    if (h > .5) for (const sd of [-1, 1]) for (const [A, B, C] of [[[.21, .2], [.2, .27], [.175, shy(.36)]], [[.13, shy(.42)], [.11, shy(.45)], [.07, shy(.47)]], [[.08, .24], [.115, .26], [.15, .245]]]) { const p = [A, B, C].map(([x, y]) => [sd * x, y, surf(x, Math.min(.5, y)) - (y > .6 ? BK * jaw : 0)]); if (Z(p[1]) > 0) inn += brush(p.map((q2) => seen(q2)), [.002, .011, .002].map((v) => v * k), mix(skS, E.ink, .35), sm(.5, .75, h)); }
  } else mth += "";
  // the line where the lips meet: ink, alive until the mouth really opens
  const la = 1 - sm(.004, .03, oh); if (la > 0) mth += brush(up, up.map((_, i) => (i === 0 || i === 2 * n ? .004 : .013 - .005 * Math.abs(sgn[i])) * k), E.ink, la);
  if (oh > .004) mth += line(hole, Math.max(1.6, .009 * k), E.ink);
  at.mouth = [(up[n][0] + dn[n][0]) / 2, (up[n][1] + dn[n][1]) / 2]; at.chin = skP[10]; at.crown = P(cap[0]); at.neckTop = neckTopOf(o); at.nape = P([lerp(0, -.3, sm(0, 90, a)), .3], -.1);
  f += `<g clip-path="url(#${id})">${inn}${eyes}${mth}</g>` + teeth + dr + `<g clip-path="url(#${id})">${tears}</g>`;
  const rw = skP.map((_, i) => lw * (i < 10 ? .95 : i < 15 ? 1.1 : i === 15 ? .7 : .3)); f += brush(skP.slice(1), rw.slice(1), E.ink) + brows;
  if (o.rim) { const q = o.rim, far = q.side === s, A = (far ? [2, 3, 4, 5, 6, 7, 8, 9] : [15, 14, 13, 12, 11]).filter((i) => !(pr > .5 && h > .1 && i > 5 && i < 9)).map((i) => l2(skP[i], P([0, .1]), .035)); f += brush(A, A.map((_, i) => (i === 0 || i === A.length - 1 ? .3 : 1) * Math.max(3, .0125 * k)), q.col, q.a ?? .9); }
  // ---- the hair over the forehead, wet strings on the skin
  let fr = fill(curve(hl, hc), M.thair) + line(curve(hl.slice(0, 11), hc, false), lw * .75);
  const FL = [[.034, [0, -.32, .34], [.07, -.2, .36], [.15, -.09, .33], [.205, -.03, .27]], [.022, [.02, -.3, .34], [.035, -.17, .37], [.09, -.06, .36]], [.03, [-.01, -.32, .34], [-.085, -.18, .35], [-.17, -.1, .31], [-.235, .03, .22]], [.02, [-.1, -.21, .31], [-.15, -.03, .32], [-.205, .16, .26], [-.19, .38, .2]], [.02, [.13, -.2, .3], [.215, .0, .24], [.23, .2, .2], [.2, .47, .16]]];
  for (const [w, ...q] of FL) { if (Z(q[1]) < .02 && q[1][0] * s > 0) continue; const p = q.map(onHead); const e = p.length - 1; p[e] = [p[e][0] + L[1][0] * .3, p[e][1]]; fr += brush(p, p.map((_, i) => (i === 0 ? 1.1 : i === e ? .12 : .8 - .12 * i) * w * k), M.thair); }
  let sh = ""; for (const [w, ...q] of [...SHEEN, ...SHEEN.map(([w, ...q]) => [w * .5, ...q.map(([lo, la2], i) => [lo * 1.0 + (lo > 0 ? -9 : 9), la2 - 7])]), ...SHEEN.slice(0, 4).map(([w, ...q]) => [w * .45, ...q.map(([lo, la2]) => [lo * .82, la2 + 5])])]) { const p = q.map(([lo, la2]) => { const c = Math.cos(la2 * D); return [Math.sin(lo * D) * c * .375, -.055 - Math.sin(la2 * D) * .41, Math.cos(lo * D) * c * .44 - .02]; }), v = p.map((r) => sm(-.02, .14, Z(r))); if (v.filter((r) => r > .15).length < 3) continue; sh += brush(p.map((r) => Q(r)), p.map((_, i) => (i === 0 || i === p.length - 1 ? .12 : 1) * w * .62 * k * v[i]), M.tsheen); }
  f += fr + sh;
  if (o.rim) { const A = (o.rim.side === s ? [1, 2, 3, 4] : [13, 12, 11, 10, 9]).map((i) => l2(capP[i], P([0, 0]), .03)); f += brush(A, A.map((_, i) => (i === 0 || i === A.length - 1 ? .2 : 1) * Math.max(3, .0125 * k)), o.rim.col, (o.rim.a ?? .9) * .8); }
  // strings that hang from the temples in front of the shoulders
  const fs = HR.front ?? 1, len = HR.len ?? 1; if (fs > 0) for (const sd of [-1, 1]) [[.3, -.12, .06, .34, 1.7, .05], [.345, -.05, -.02, .6, 2.1, .042], [.37, .02, -.1, .75, 1.45, .036], [.285, -.02, .1, .2, 1.05, .024]].forEach(([x, y, z, r, l, w], i) => { const p = [sd * x, y, z], zz = Z(p); if (zz < -.22 || (sd === s && a > 62 && i % 3 === 0)) return; const c = sd === s && zz < .06 ? onHead(p) : Q(p); f += string(c, l * len * fs, k, 30 + i * 5 + sd * 2, w, L, i === 1 ? M.thairS : M.thair, sd * (i ? .05 : .035) * (1 - pr * .6)); });
  if (o.wreath !== false) f += wreath(G, o);
  logHead({ owner: o.owner ?? "tala", head: [o.x, o.y], rot: G.roll, headH: k, headW: .8 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: [at.neckTop[0], at.neckTop[1] + .5 * k], k: 1, view: a < 60 ? "front" : "side", hidden: true });
  return { back: b, front: f, at };
}
