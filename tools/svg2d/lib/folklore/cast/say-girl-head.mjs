// La Sayona: THE GIRL'S HEAD (A3). Internal part of say-girl.mjs: scenes import from say-girl.mjs only (its header is the usage).
// Hand-cut key drawings at yaw 0 / 32 / 58 / 85 / 130 / 180, typed off I4, I7 and I9 (derotated, in hh), blended by yaw.
import * as SY from "../../legend-say-look.mjs";
import { logHead } from "../../limbs.mjs";
import { chain } from "../stock/life.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = SY, D = Math.PI / 180;
export const R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---------- drawing tools (screen px); a point [x, y, 1] = a cut corner
export function curve(P, closed = true) {
  const N = P.length, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  const tan = (i, d) => { const p = at(i), a = at(i - 1), b = at(i + 1), q = p[2] ? (d > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]], l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  let cx = R1(P[0][0]), cy = R1(P[0][1]), d = `M${cx} ${cy}`; const g = (v) => { const q = String(R1(v)); return q[0] === "-" ? q : " " + q; };
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = at(i), b = at(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * .35, t0 = tan(i, 1), t1 = tan(i + 1, -1), ex = R1(b[0]), ey = R1(b[1]); d += "c" + (g(a[0] + t0[0] * L - cx) + g(a[1] + t0[1] * L - cy) + g(b[0] - t1[0] * L - cx) + g(b[1] - t1[1] * L - cy) + g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey; }
  return d + (closed ? "Z" : "");
}
export const fillP = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const line = (d, w, c = E.ink) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
// the ink: one stroke + the same one pushed to the lower right, so the line swells there
export const inkP = (d, w, c = E.ink) => { const i = uid("i"), o = R1(w * .2); return `<g fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"><path id="${i}" d="${d}"/><use href="#${i}" x="${o}" y="${o}"/></g>`; };
export function brush(P, ws, col = E.ink, op = 1) {
  const N = P.length, A = [], B = [];
  for (let i = 0; i < N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(.4, ws[i]) / 2, e = i === 0 || i === N - 1 ? 1 : 0; A.push([P[i][0] - dy / l * w, P[i][1] + dx / l * w, e]); B.push([P[i][0] + dy / l * w, P[i][1] - dx / l * w, e]); }
  return fillP(curve(A.concat(B.reverse())), col, op);
}
export const stroke = (P, w, col = E.ink, op = 1) => brush(P, P.map((_, i) => w * (.18 + .82 * Math.sin(Math.PI * clamp((i + .55) / P.length)))), col, op);   // thin - thick - thin
export function blob(cx, cy, rx, ry, seed, amp = .06, N = 10) { return Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + (hash(seed + i * 3.7) * 2 - 1) * amp; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; }); }
// a line of curls: from cusp to cusp each step bulges to the left of its way by h (px, or one per step)
export function scallop(P, h, close = false) {
  const N = P.length; let d = `M${R1(P[0][0])} ${R1(P[0][1])}`;
  for (let i = 0; i < (close ? N : N - 1); i++) { const a = P[i], b = P[(i + 1) % N], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, H = (Array.isArray(h) ? h[i] : h) * 1.35, nx = dy / l * H, ny = -dx / l * H, e = -.12; d += `C${R1(a[0] + dx * e + nx)} ${R1(a[1] + dy * e + ny)} ${R1(b[0] - dx * e + nx)} ${R1(b[1] - dy * e + ny)} ${R1(b[0])} ${R1(b[1])}`; }
  return d + (close ? "Z" : "");
}

// ---------- the key drawings (hh; origin = head centre, crown -.5, chin .5; facing screen right)
const YAWS = [0, 32, 58, 85, 130, 180];
const K = {
  // 0 parting* 1 2 curls far 3 far temple* 4 temple 5 bridge 6 nose / cheek 7 8 9 lip, lower cheek 10 chin front 11 chin 12 13 jaw 14 under the ear* 15 sideburn* 16 17 curls near
  skin: [
    [[-.035, -.385], [.145, -.285], [.275, -.175], [.352, -.04], [.372, .05], [.378, .12], [.375, .19], [.36, .26], [.33, .325], [.298, .378], [.18, .464], [0, .497], [-.18, .464], [-.312, .355], [-.372, .2], [-.352, -.04], [-.28, -.175], [-.17, -.275]],
    [[.06, -.4], [.19, -.29], [.288, -.18], [.347, -.055], [.368, .035], [.374, .1], [.372, .17], [.36, .24], [.335, .31], [.295, .37], [.19, .455], [.04, .497], [-.125, .477], [-.27, .39], [-.375, .22], [-.365, .02], [-.305, -.12], [-.145, -.265]],
    [[.15, -.405], [.23, -.335], [.297, -.24], [.33, -.135], [.338, -.045], [.342, .025], [.385, .1], [.404, .19], [.4, .275], [.378, .35], [.3, .435], [.165, .485], [.01, .47], [-.12, .395], [-.21, .25], [-.205, -.01], [-.1, -.145], [.02, -.285]],
    [[.2, -.385], [.255, -.325], [.305, -.255], [.338, -.17], [.352, -.08], [.334, .025], [.415, .14], [.377, .188], [.39, .245], [.372, .31], [.335, .425], [.225, .485], [.1, .455], [.0, .37], [-.075, .23], [-.05, .01], [.05, -.13], [.1, -.29]],
    [[.235, -.335], [.28, -.27], [.318, -.205], [.342, -.13], [.348, -.055], [.345, .0], [.39, .075], [.412, .17], [.41, .265], [.385, .345], [.325, .43], [.23, .48], [.15, .475], [.1, .42], [.07, .3], [.13, .13], [.095, .0], [.165, -.17]],
    [[.4, -.2], [.41, -.17], [.42, -.13], [.43, -.08], [.435, -.02], [.435, .03], [.435, .08], [.43, .14], [.42, .19], [.41, .23], [.4, .26], [.39, .27], [.39, .26], [.4, .22], [.41, .15], [.42, .05], [.42, -.05], [.41, -.13]]],
  curls: [[.05, .05, .035, .0, .035, .05, .05], [.05, .05, .03, .02, .045, .055, .055], [.035, .035, .02, .035, .05, .055, .05], [.025, .025, .012, .035, .045, .045, .04], [.02, .02, .01, .03, .035, .04, .035], [0, 0, 0, 0, 0, 0, 0]],   // steps 0-1 1-2 2-3 | 14-15 15-16 16-17 17-0
  cap: [
    [[0, -.505], [.2, -.485], [.37, -.385], [.462, -.2], [.47, .02], [.41, .2], [0, .3], [-.41, .2], [-.47, .02], [-.462, -.2], [-.37, -.385], [-.2, -.485]],
    [[.04, -.505], [.2, -.47], [.335, -.37], [.41, -.2], [.41, .0], [.36, .16], [0, .3], [-.36, .27], [-.47, .11], [-.52, -.08], [-.46, -.29], [-.25, -.46]],
    [[.05, -.515], [.19, -.465], [.305, -.365], [.355, -.22], [.31, .0], [.2, .15], [0, .3], [-.3, .36], [-.51, .24], [-.59, .0], [-.53, -.28], [-.27, -.48]],
    [[.03, -.52], [.18, -.475], [.3, -.38], [.355, -.23], [.26, .0], [.1, .2], [-.1, .34], [-.33, .37], [-.53, .23], [-.605, -.02], [-.54, -.29], [-.28, -.485]],
    [[-.02, -.52], [.14, -.485], [.285, -.385], [.36, -.2], [.31, .05], [.15, .3], [-.06, .42], [-.3, .43], [-.52, .29], [-.62, .02], [-.56, -.27], [-.31, -.475]],
    [[0, -.51], [.2, -.485], [.38, -.375], [.485, -.17], [.49, .06], [.39, .29], [0, .4], [-.39, .29], [-.49, .06], [-.485, -.17], [-.38, -.375], [-.2, -.485]]],
  // cx cy w h, profile 0..1
  eyeN: [[-.187, .045, .258, .138, 0], [-.105, .048, .258, .139, 0], [.095, .018, .245, .14, .15], [.245, .03, .13, .145, 1], [.315, .0, .145, .155, .8], [.42, .0, .02, .1, 1]],
  eyeF: [[.187, .045, .258, .138, 0], [.225, .044, .218, .139, 0], [.348, .012, .105, .13, .3], [.41, .02, .02, .1, 1], [.43, .02, .01, .1, 1], [.43, .02, .01, .1, 1]],
  nose: [[[.0, .118], [.008, .158], [.02, .198], [-.024, .207]], [[.108, .1], [.12, .15], [.142, .195], [.09, .211]], [[.292, .05], [.318, .11], [.35, .165], [.315, .19]], [[.35, .12], [.37, .14], [.382, .172], [.355, .186]], [[.38, .1], [.39, .12], [.4, .14], [.39, .15]], [[.42, .1], [.42, .11], [.42, .12], [.42, .13]]],
  mouth: [[0, .335, .1, .1], [.095, .338, .098, .078], [.292, .318, .085, .05], [.352, .295, .072, .012], [.372, .29, .045, .02], [.42, .2, .01, .01]],
  ear: [[-.392, .15, .92], [-.415, .175, 1.02], [-.265, .2, 1.1], [-.115, .165, 1.1], [.04, .19, 1], [.3, .1, .8]],
  earF: [[.392, .15, .92], [.388, .14, .72], [.3, .14, .4], [.2, .14, .3], [.1, .14, .3], [-.3, .1, .8]],
  blN: [[-.235, .222], [-.175, .235], [.07, .215], [.205, .2], [.265, .16], [.42, .1]], blF: [[.235, .222], [.29, .222], [.37, .2], [.41, .2], [.42, .2], [.42, .1]],
  tieN: [[-.485, -.19], [-.52, -.17], [-.47, -.0], [-.32, .08], [-.1, .2], [.42, .13]], tieF: [[.485, -.19], [.437, -.2], [.17, -.12], [-.24, .04], [-.6, .15], [-.42, .13]],
  dirN: [168, 168, 142, 122, 100, 40], dirF: [12, 14, 60, 110, 125, 140],
  neck: [[0, .4], [-.05, .4], [-.08, .39], [-.1, .38], [-.05, .38], [0, .36]],
};
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); const L = (p, q) => Array.isArray(p) ? p.map((v, j) => L(v, q[j])) : lerp(p, q, u); return L(T[i], T[i + 1]); };

// ---------- expressions. open upper lid, low lower lid up, bi / bo / ba brow inner / outer / arch (+ up), kn brows together, ms corners up, mo mouth open, mr round, mw width, my down, press, bl blush, iris size, lx / ly look added, tear, wet
export const B0 = { open: 1, low: 0, bi: 0, bo: 0, ba: 0, kn: 0, ms: .15, mo: 0, mr: 0, mw: .8, my: 0, press: 0, bl: 1, iris: 1, lx: 0, ly: 0, tear: 0, wet: 0 };
export const EXPR = {
  calm: {},
  hush: { open: 1.16, low: -.05, bi: .03, bo: .006, ms: -.1, mw: .42, press: 1, iris: .95 },
  wide: { open: 1.34, low: -.16, bi: .052, bo: .02, ba: .012, mo: .034, mr: 1, mw: .4, ms: 0, iris: .8, bl: .7 },
  knows: { open: .84, low: .1, bi: .03, bo: -.024, ms: -.2, mw: .62, ly: .34, iris: 1.05, wet: .5, bl: .9 },
  uneasy: { open: .98, bi: .06, bo: -.04, ba: -.004, ms: -.6, mw: .66 },
  tearful: { open: .97, low: .16, bi: .068, bo: -.042, ba: -.004, ms: -.85, mw: .68, my: .004, wet: 1, iris: 1.06, bl: 1.15 },
  shout: { open: 1.24, low: -.05, bi: .03, bo: .01, mo: .17, mr: .35, mw: 1.12, ms: -.1, my: -.012, iris: .88 },
  brave: { open: 1.0, low: .04, bi: -.05, bo: .012, ba: -.004, kn: .02, mo: .12, mr: .1, mw: .95, ms: -.4, my: -.01 },
  hope: { open: 1.12, bi: .036, bo: .01, ms: .3, mo: .02, mr: .5, mw: .56 },
  relief: { open: .62, low: .24, bi: .036, bo: -.012, ms: .75, mw: .95, wet: .6, bl: 1.15 },
  love: { open: .8, low: .22, bi: .022, bo: -.002, ms: .9, mw: 1.05, bl: 1.2 },
  ask: { open: 1.08, bi: .044, bo: -.006, ms: -.12, mo: .03, mr: .7, mw: .5 },
  no: { open: 1.1, low: .04, bi: .05, bo: -.022, ms: -.35, mw: .36, press: 1, wet: .5 },
};
export function expression(e, def = "calm") {
  const one = (q) => { if (q == null) return { ...B0, ...EXPR[def] }; if (typeof q === "string") { if (!EXPR[q]) throw new Error(`say-girl: no expr "${q}" (have ${Object.keys(EXPR).join(", ")})`); return { ...B0, ...EXPR[q] }; } if (q.from !== undefined) return mixE(q); const { name, ...r } = q; return { ...B0, ...EXPR[name ?? def], ...r }; };
  const mixE = (q) => { const a = one(q.from), b = one(q.to), u = clamp(q.u ?? 0), o = {}; for (const f of Object.keys(B0)) o[f] = lerp(a[f], b[f], u); return o; };
  return one(e);
}
// uneven seeded blinks, 7 f each
export function blinkAt(t, seed = 1) { const S = 3.3, i = Math.floor(t / S); let v = 0; for (const j of [i - 1, i]) { const u = (t - (j + .1 + .75 * hash(seed * 3.1 + j * 7.7)) * S) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? sm(0, 3, u) : 1 - sm(3.6, 8, u)); } return v; }

export function girlHead(o = {}) {
  const k = o.k ?? 240, t = o.t ?? 0, seed = o.seed ?? 3, X = expression(o.expr), roll = o.roll ?? 0, pitch = o.pitch ?? 0;
  if (o.tear !== undefined) X.tear = o.tear;
  let yaw = (((o.yaw ?? 12) % 360) + 540) % 360 - 180; const s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), cr = Math.cos(roll * D), sr = Math.sin(roll * D), sp = Math.sin(pitch * D), front = Math.cos(a * D);
  const P = ([x, y], z = 0) => { const yy = y + sp * z * .9, xx = x * s; return [o.x + (xx * cr - yy * sr) * k, o.y + (xx * sr + yy * cr) * k]; };
  const zf = ([x, y]) => .4 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.4 + .6 * Math.max(0, front)) + .03, Pf = (p) => P(p, zf(p));
  const g = (n) => keyed(K[n], a), lw = Math.max(3.5, .0225 * k), li = Math.max(2, lw * .6), at = {};
  // ---- bunches: a cloud of curls on a spring at its tie ----
  const past = o.past ?? null;
  const bunch = (near) => {
    const key = near ? "N" : "F", tie = g("tie" + key), dir = g("dir" + key), R = P(tie, -.05), wob = near ? 0 : 1.7;
    const rest = (rl, yy) => { const aa = Math.abs(yy), d = keyed(K["dir" + key], aa); const w = (s > 0 ? d : 180 - d) + rl; return w; };   // half head-fixed, a third gravity
    const aim = (q) => { if (!past) return rest(roll, yaw); const p = past(q), p0 = past(q - 1 / 30), kx = ((p.x - p0.x) / k * 30) + (((p.yaw ?? yaw) - (p0.yaw ?? yaw)) * D * 30) * .42 * (tie[0] * 0 + front + .35) - (((p.roll ?? roll) - (p0.roll ?? roll)) * D * 30) * .25, vy = (p.y - p0.y) / k * 30; return rest(p.roll ?? roll, p.yaw ?? yaw) + clamp(kx * 26, -46, 46) - clamp(vy * 8, -16, 16) * (near ? s : -s); };
    const c = chain(t, { root: () => R, aim, bend: (q) => (90 - rest(past ? past(q).roll ?? roll : roll, past ? past(q).yaw ?? yaw : yaw)) * .8, len: [.2 * k, .28 * k], hz: 2.1, damp: .34, late: .06, wave: { amp: 1.6, hz: .3, phase: seed + wob } });
    const A = c[0].ang * D, B = c[1].ang * D, ax = [Math.cos(A), Math.sin(A)], bx = [Math.cos(B), Math.sin(B)], side = near ? -s : s;
    const Q = (u, v) => { const w = clamp((u + .06) / .5), ux = lerp(ax[0], bx[0], w), uy = lerp(ax[1], bx[1], w), l = Math.hypot(ux, uy) || 1, X0 = ux / l, Y0 = uy / l; return [R[0] + (ux * u - Y0 * v * -side) * k, R[1] + (uy * u + X0 * v * -side) * k]; };
    const C = [[-.02, .06], [-.055, .17], [.045, .26], [.17, .275], [.31, .25], [.43, .165], [.49, .035], [.45, -.095], [.35, -.18], [.21, -.2], [.08, -.17], [-.0, -.07]].map(([u, v], i) => Q(u * (1 + .05 * (hash(seed + i) - .5)), v)), D2 = scallop(side > 0 ? C : C, side > 0 ? .055 * k : -.055 * k, true);
    let q = fillP(D2, M.hair) + inkP(D2, lw * .8, M.hairS);
    for (const [L, w] of [[[[.05, .15], [.13, .19], [.2, .15], [.29, .17], [.37, .11]], .03], [[[.08, .02], [.17, .06], [.25, .01], [.34, .04], [.42, -.02]], .034], [[[.1, -.1], [.18, -.07], [.25, -.12], [.32, -.09]], .024]]) q += stroke(L.map(([u, v]) => Q(u, v)), w * k, M.sheen);
    // the tie: a fat yellow crescent round the bunch's neck
    const T = [[-.035, .125], [.008, .075], [.022, 0], [.008, -.07], [-.03, -.115]].map(([u, v]) => Q(u, v)), tw = [.02, .052, .062, .052, .02].map((v) => v * k);
    const tieS = brush(T, tw.map((v) => v + lw * 1.5), E.ink) + brush(T, tw, M.tie) + brush(T.slice(1, 4).map(([x, y]) => [x + .014 * k * -Math.sign(ax[0] || 1) * 0, y + .012 * k]), [.004, .018, .004].map((v) => v * k), mix(M.tie, M.pajD, .8));
    return { hair: q, tie: tieS };
  };
  const bN = bunch(true), bF = bunch(false);
  // ---- cap with wavy strands from the parting to the ties ----
  const cap = g("cap").map((p, i) => P(p, i > 3 && i < 9 ? -.16 : -.04)), capD = curve(cap), cid = uid("c");
  let hair = `<clipPath id="${cid}"><path d="${capD}"/></clipPath>` + fillP(capD, M.hair) + `<g clip-path="url(#${cid})">`;
  const cy = Math.cos(a * D), sy = Math.sin(a * D), proj = ([x, y, z]) => ({ p: [x * cy + z * sy, y], d: z * cy - x * sy });
  for (const sd of [-1, 1]) {
    const e = [sd * .47, lerp(-.16, .12, sm(40, 130, a)), -.12];
    [[50, .036, .1], [12, .05, 1.2], [-28, .038, 2.6], [-64, .052, .4], [-104, .042, 1.9]].forEach(([th, w, ph], i) => {
      const b = [sd * .05, -.5 * Math.cos(th * D * .98), .5 * Math.sin(th * D) - .06], L = [], W = [];
      for (let j = 0; j <= 10; j++) {
        const u = .1 + j / 10 * .8, v = [0, 1, 2].map((m) => lerp(b[m], e[m], u)), l = Math.hypot(v[0], v[1], v[2] + .06) || 1, r = .485; let q = [v[0] / l * r * 1.0, v[1] / l * r * 1.03, (v[2] + .06) / l * r * 1.04 - .06];
        const z = proj(q); L.push(P(z.p, .02)); W.push(w * k * clamp(z.d * 5 + .25) * Math.sin(Math.PI * clamp((j + .8) / 11.4)));
      }
      const Lw = L.map((p, j) => { const a0 = L[Math.max(0, j - 1)], b0 = L[Math.min(10, j + 1)], l = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1, w2 = Math.sin(j * 1.5 + ph + sd) * .03 * k * clamp(l / (.12 * k)); return [p[0] - (b0[1] - a0[1]) / l * w2, p[1] + (b0[0] - a0[0]) / l * w2]; }), i0 = W.findIndex((v) => v > .009 * k); let i1 = 10; while (i1 > 0 && W[i1] <= .009 * k) i1--;
      if (i0 >= 0 && i1 - i0 > 1) hair += brush(Lw.slice(i0, i1 + 1), W.slice(i0, i1 + 1).map((v, j, A) => j === 0 || j === A.length - 1 ? .004 * k : v), M.sheen);
    });
  }
  hair += `</g>` + inkP(capD, lw, M.hairS);
  // ---- skin ----
  const sk = g("skin").map((p) => [...p]), jaw = (o.talk ?? 0) * .014 + X.mo * .14; for (const [i, w] of [[9, .5], [10, .95], [11, 1], [12, .8], [13, .35]]) sk[i][1] += jaw * w;
  const zs = [.34, .32, .24, .16, .14, .13, .15, .17, .18, .2, .25, .28, .22, .12, .02, .06, .18, .28], S = sk.map((p, i) => P(p, zs[i] * (a > 100 ? .55 : 1))), cu = g("curls").map((v) => v * k * s);
  const contour = S.slice(3, 15), body = curve([[...contour[0], 1], ...contour.slice(1, -1), [...contour[11], 1]], false);
  const hl = scallop([S[14], S[15], S[16], S[17], S[0]], cu.slice(3).map((v) => v)), hl2 = scallop([S[0], S[1], S[2], S[3]], cu.slice(0, 3)), strip = (d) => d.replace(/^M[^C]*/, "");
  const skD = body + strip(hl) + strip(hl2) + "Z", id = uid("f"), show = a < 172;
  // ---- ears ----
  const ear = (key, far) => {
    if (far ? a > 30 : a > 138) return ""; const [ex, ey, es] = g(key), r = .108 * es * (far ? 1 - sm(8, 30, a) * .7 : 1), d = far ? -1 : 1;
    const L = [[.55, -.8], [-.05, -1.02], [-.72, -.8], [-.95, -.1], [-.72, .62], [-.1, 1.05], [.6, .95]].map(([x, y]) => P([ex + d * x * r * .92, ey + y * r * 1.05], -.05)), Dd = curve(L); if (!far) at.ear = P([ex, ey], -.05);
    return fillP(Dd, M.skin) + stroke([[.05, -.5], [-.42, -.3], [-.4, .25], [-.05, .4]].map(([x, y]) => P([ex + d * x * r * .92, ey + y * r], -.05)), .02 * k, mix(M.skinS, E.ink, .15)) + inkP(Dd, lw * .9);
  };
  const ears = ear("earF", true) + ear("ear", false); at.ear ??= P(g("ear").slice(0, 2), -.05);
  // ---- face ----
  let f = "";
  if (show) {
    f += `<clipPath id="${id}"><path d="${skD}"/></clipPath>` + fillP(skD, M.skin) + `<g clip-path="url(#${id})">`;
    // shadow side: under the curls and along the near jaw, both hand-cut
    const hs = [S[14], S[15], S[16], S[17], S[0], S[1], S[2], S[3]], dn = ([x, y], q) => { const m = q * k; return [x + sr * -m, y + cr * m]; };
    f += fillP(curve([...hs, ...hs.map((p, i) => dn(p, [.0, .025, .034, .038, .032, .034, .026, .0][i])).reverse()]), M.skinS, .3);
    const j = [11, 12, 13, 14].map((i) => sk[i]), w0 = .55 + .45 * sm(0, 25, a); f += fillP(curve([...j.map((p) => P(p, .1)), ...[...j].reverse().map(([x, y], i) => P([x + [.1, .105, .085, .0][i] * w0, y - [.0, .05, .055, .0][i] * w0], .1))]), M.skinS, .42);
    for (const [n, z] of [["blN", 1], ["blF", 1]]) { const p = g(n), sq = n === "blF" ? lerp(1, .45, sm(0, 60, a)) : lerp(1, .82, sm(60, 100, a)), [x, y] = Pf(p); f += fillP(curve(blob(0, 0, .083 * k * sq, .08 * k, seed + 4, .04, 9).map(([u, v]) => [x + u * cr - v * sr, y + u * sr + v * cr])), M.blush, .5 * Math.min(1.25, X.bl)); }
    for (let i = 0; i < 9; i++) { const q = Pf([lerp(sk[14][0], sk[7][0], hash(seed + i * 3.1)), hash(seed + i * 4.7) * .62 - .16]); f += `<circle cx="${R1(q[0])}" cy="${R1(q[1])}" r="${R1(.0032 * k * (1 + hash(i)))}" fill="${i % 3 ? M.skinS : M.skinL}" opacity=".35"/>`; }
    f += `</g>`;
  }
  const eyeAt = {}; let fe = "";
  if (show) {
    for (const [n, side] of [["eyeN", -1], ["eyeF", 1]]) { const e = g(n); eyeAt[n] = Pf(e); if (n === "eyeN" ? a < 158 : a < 74) fe += eye(e, side, X, { Pf, k, blink: clamp(o.blink ?? 0), look: [clamp((o.look?.[0] ?? 0) * s + X.lx, -1, 1), clamp((o.look?.[1] ?? 0) + X.ly, -1, 1)], s, a }); }
    if (a < 108) fe += nose(g("nose"), Pf, k, yaw, a);
    fe += mouth(g("mouth"), X, clamp(o.talk ?? 0), Pf, k, lw, a);
    fe = `<g clip-path="url(#${id})">${fe}</g>`;
    for (const [n, side] of [["eyeN", -1], ["eyeF", 1]]) if (n === "eyeN" ? a < 150 : a < 62) fe += brow(g(n), side, X, Pf, k, clamp(o.blink ?? 0), a);
    if (X.tear > .02 && a < 135) fe += tear(g("eyeN"), X.tear, Pf, k, a, lw);
  }
  // little curls that never stay in the ties
  let bits = ""; const lk = (p, q, w) => stroke(p.map((z) => P(z, .1)), w * k, M.hair) , n3 = sk[15], f3 = sk[3], sway = .012 * Math.sin(t * 1.9 + seed);
  if (a < 118) bits += lk([[n3[0] - .035, n3[1] - .05], [n3[0] + .02, n3[1] + .01], [n3[0] - .0 + sway, n3[1] + .075], [n3[0] + .042 + sway, n3[1] + .125], [n3[0] + .02 + sway * 2, n3[1] + .16]], 0, .034);
  if (a < 40) bits += lk([[f3[0] + .035, f3[1] - .05], [f3[0] - .018, f3[1] + .005], [f3[0] - .002 + sway, f3[1] + .06], [f3[0] - .034 + sway, f3[1] + .1]], 0, .028);
  if (o.rim && a < 172) { const L = (o.rim.side ?? 1) * s > 0 ? [3, 4, 5, 6, 7, 8, 9, 10] : [14, 13, 12, 11]; bits += `<g clip-path="url(#${id})">${stroke(L.map((i) => S[i]), Math.max(8, .034 * k), o.rim.col ?? E.rim, o.rim.a ?? .9)}</g>` + (show ? inkP(body, lw) : ""); }
  const face = show ? f + inkP(body, lw * (1 - .5 * sm(150, 172, a))) + line(hl, li, M.hairS) + line(hl2, li, M.hairS) + fe + bits : "";
  const nearUp = a > 40 && a < 180, NT = g("neck");
  const front_ = bF.hair + bF.tie + hair + (nearUp ? "" : bN.hair) + ears + face + (nearUp ? bN.hair : "") + bN.tie;
  Object.assign(at, { crown: P(g("cap")[0]), chin: S[11], mouth: Pf(g("mouth")), neckTop: P(NT, -.05), cheek: Pf(g("blN")), tieL: s > 0 ? P(g("tieN")) : P(g("tieF")), tieR: s > 0 ? P(g("tieF")) : P(g("tieN")) });
  at.eyeL = s > 0 ? eyeAt.eyeN : eyeAt.eyeF; at.eyeR = s > 0 ? eyeAt.eyeF : eyeAt.eyeN; at.eyeL ??= at.crown; at.eyeR ??= at.crown;
  logHead({ owner: o.owner ?? "girl", head: [o.x, o.y], rot: roll, headH: k, headW: .95 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([NT[0], NT[1] + .36], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  return { back: "", front: front_, at };
}
function eye(e, side, X, q) {
  const [cx, cy, w, h, pr] = e, { Pf, k } = q, B = q.blink, up = h * .56 * X.open + h * .05, lo = h * .42 * (1 - X.low);
  // u -.5 inner corner .. .5 outer; almond: the outer corner sits higher and runs into a small lash wing
  const base = (u) => -.05 * w * u * (1 - pr), c = (u, v) => [cx + side * u * w, cy + v];
  const U = pr > .5 ? [[-.5, -.35], [-.38, -.82], [-.1, -1], [.18, -.82], [.38, -.4], [.5, 0]] : [[-.5, 0], [-.35, -.6], [-.1, -.97], [.17, -.98], [.38, -.6], [.5, -.06]], L = pr > .5 ? [[.5, 0], [.3, .55], [0, .95], [-.3, .92], [-.48, .5], [-.5, -.35]] : [[.5, -.06], [.32, .55], [.06, .96], [-.24, .86], [-.42, .4], [-.5, 0]];
  const shut = (u) => base(u) + lo * .55 * (1 - 3.6 * u * u), Up = U.map(([u, v]) => c(u, lerp(base(u) + v * up, shut(u), B))), Lo = L.map(([u, v]) => c(u, lerp(base(u) + (v < 0 ? v * up : v * lo), shut(u), B)));
  const pts = [...Up, ...Lo.slice(1, -1)].map(Pf); pts[0][2] = 1; pts[5][2] = 1; const D0 = curve(pts), id = uid("e"); let s = "";
  if (B < .96) {
    s += `<clipPath id="${id}"><path d="${D0}"/></clipPath>` + fillP(D0, E.white) + `<g clip-path="url(#${id})">`;
    const ir = .07 * X.iris, sq = lerp(1, .62, pr), ix = cx + q.look[0] * (w * .5 - ir * .62 * sq) * .9, iy = cy - h * .06 + q.look[1] * h * .3;
    const el = (x, y, rx, ry, sd, col) => { const p = Pf([x, y]); return fillP(curve(blob(p[0], p[1], rx * k, ry * k, sd, .02, 10)), col); };
    s += el(ix, iy, ir * sq * 1.0, ir * 1.1, 3, E.ink) + el(ix, iy + ir * .3, ir * .72 * sq, ir * .62, 5, E.iris);
    s += el(ix, iy - ir * .05, ir * .56 * sq, ir * .62, 7, E.ink);
    s += fillP(curve([...Up.map(Pf), ...[...Up].reverse().map(([x, y]) => Pf([x, y + h * .13]))]), mix(M.skinS, E.white, .25), .6);   // the lid's shade
    // light: one cut notch on the side she looks to, one small dot
    const lx = ix + ir * .42 * sq * (q.look[0] >= 0 ? 1 : -1), ly = iy - ir * .38; s += fillP(curve([[lx - ir * .3, ly + ir * .02], [lx + ir * .1, ly - ir * .34], [lx + ir * .34, ly + ir * .22]].map(([x, y]) => [...Pf([x, y]), 1])), E.white) + el(ix - (lx - ix) * .8, iy + ir * .5, ir * .13, ir * .13, 2, E.white);
    if (X.wet > .05) s += stroke(Lo.slice(1, 5).map(([x, y]) => Pf([x, y - h * .055])), .026 * k * X.wet, E.tear, .95);
    s += `</g>`;
  }
  s += stroke(Lo.map(Pf), .0125 * k);
  const e5 = Up[5], wing = pr > .5 ? [] : [c(.55, e5[1] - cy - .01), c(.585, e5[1] - cy - .02)];
  s += brush([...Up, ...wing].map(Pf), (pr > .5 ? [.014, .032, .036, .034, .026, .012] : [.01, .024, .032, .035, .032, .025, .014, .003]).map((v) => v * k));
  return s;
}
function brow(e, side, X, Pf, k, B, a) {
  const [cx, cy, w, h] = e, f = w / .262, p = (x, y, l) => Pf([cx + side * x * f, cy + y - l - Math.max(0, X.open - 1) * .05 + B * .012]), kn = X.kn;
  const L = [p(.135, -.112, X.bo), p(.06, -.146, X.bo * .6 + X.bi * .2 + X.ba), p(-.03, -.146, X.bi * .6 + X.bo * .2 + X.ba), p(-.115 - kn, -.122, X.bi)];
  return brush(L, [.006, .024, .029, .012].map((v) => v * k));
}
function nose(p0, Pf, k, yaw, a) {
  let p = p0; if (a < 12) { const v = a / 12, z = keyed(K.nose, 12); p = z.map(([x, y], i) => [lerp(i === 3 ? 0 : i === 2 ? .012 : 0, x, .3 + .7 * v) , y]); }
  return stroke(p.map(Pf), .019 * k * (1 - .4 * sm(70, 85, a)), mix(M.skinS, E.ink, .75));
}
function mouth(m, X, talk, Pf, k, lw, a) {
  // talk makes three shapes: small (.15..), open, round
  const [cx, cy, wn, wf] = m, rd = clamp(X.mr + sm(.55, .95, talk) * .5 * (1 - sm(.0, .12, X.mo))), mo = Math.max(X.mo * (1 - .35 * talk), 0) + talk * (.062 + .4 * X.mo), wide = X.mw * (1 - talk * .22 * (1 - X.mo * 3)), N = 9, up = [], lo = [], bow = X.ms * .042;
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + (u < 0 ? u * wn : u * wf) * wide, arc = 1 - u * u, y = cy + X.my + bow * (arc * 2 - 1), o = Math.pow(Math.max(0, arc), lerp(.62, .5, rd)) * mo; up.push([x, y - o * (.36 + .16 * rd)]); lo.push([x, y + o * (.64 - .1 * rd)]); }
  if (mo > .008) {
    const L = [...up, ...lo.slice(1, -1).reverse()].map(Pf); if (rd < .6) { L[0][2] = 1; L[N - 1][2] = 1; } const d = curve(L), id = uid("m"); let s = `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, mix(M.lip, E.ink, .72));
    if (mo > .03) { const c = Pf([cx, cy + X.my + mo * .72]); s += `<g clip-path="url(#${id})">` + fillP(curve(blob(c[0], c[1], (wn + wf) * .42 * wide * k, mo * .42 * k, 4, .05)), M.lip) + (mo > .09 ? fillP(curve([...up.map(Pf), ...[...up].reverse().map(([x, y]) => Pf([x, y + .028]))]), E.white, 1) : "") + `</g>`; }
    return s + line(d, lw * .72);
  }
  const th = .024 * k * (1 - .15 * X.press); let s = brush(up.map(Pf), [.25, .62, .85, 1, 1, 1, .85, .62, .25].map((v) => v * th), mix(M.lip, E.ink, .6));
  if (X.press > .3) s += stroke([[-.55, .03], [0, .042], [.55, .03]].map(([u, v]) => Pf([cx + u * (u < 0 ? wn : wf) * wide, cy + X.my + v])), .011 * k, M.skinS, .9);
  return s;
}
// one tear: it wells at the lid, lets go and runs over the round cheek
function tear(e, u, Pf, k, a, lw) {
  const [cx, cy, w, h] = e, q = sm(.2, 1, u), g = sm(0, .25, u), path = [[-.12 * w, h * .42], [-.2 * w, h * .85], [-.24 * w, h * 1.5], [-.2 * w, h * 2.2], [-.1 * w, h * 2.75]].map(([x, y]) => [cx + x, cy + y]);
  const pos = (v) => { const i = Math.min(3, Math.floor(v * 4)), r = v * 4 - i; return [lerp(path[i][0], path[i + 1][0], r), lerp(path[i][1], path[i + 1][1], r)]; }, p = pos(q), r = .036 * g; let s = "";
  if (q > .06) s += brush([0, .33, .66, 1].map((v) => Pf(pos(v * q))), [.008, .014, .017, .02].map((v) => v * k), E.tear, .55);
  const T = [[0, -1.9], [.55, -.6], [.95, .25], [.55, 1], [0, 1.15], [-.55, 1], [-.95, .25], [-.55, -.6]].map(([x, y], i) => [...Pf([p[0] + x * r, p[1] + y * r]), ...(i ? [] : [1])]), d = curve(T);
  return s + fillP(d, E.tear) + fillP(curve([[-.45, -.1], [-.1, -.75], [-.1, .35]].map(([x, y]) => Pf([p[0] + x * r, p[1] + y * r]))), "#ffffff") + line(d, Math.max(1.5, lw * .38));
}
