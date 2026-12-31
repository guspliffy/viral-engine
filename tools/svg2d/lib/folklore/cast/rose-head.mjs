// The Unquiet Grave: ROSE'S HEAD, the creature of the film. Wet grey clay, one perfect dark-red mouth, and what the tears leave of the rest. R1, 22 Dec 2026.
// ============================== USAGE ==============================
//   import { roseHead, ROSE_EXPR } from "./folklore/cast/rose-head.mjs";   UG.mood() first, UG.resetIds() once per frame
//   const h = roseHead({ x, y, k, yaw, pitch, roll, stage, expr, look, talk, t, seed, ... }) -> { back, front, at }    draw: h.back, body.back, body.front (its neck), h.front, body.hands
//   x, y = the middle of the skull half way from crown to chin (screen px), k = px per hh; yaw + faces screen right (0 front, 90 profile, 180 behind; every angle is drawn, a sweep is smooth); pitch + looks down; roll + tips clockwise
//   stage 1 | 2 | 3     1 beautiful and tender: heavy lids, thin closed mouth with only a breath of red | 2 no lids: round pale eyeball, pinpoint pupil, sunken | 3 = 2 with half: 1 (her LEFT half is a hollow)
//   cheek 0..1  the hole in her LEFT cheek opens (8 f: f / 8). temple 0..1 the second one (8-15). strand 0..1 a lock slides over the cheek hole. holeLit 0..1 light behind the holes. wet 0..1 = a dark wet ring stays
//   half 0..1   17: 0 -> .35 the crack runs from the hole up through the left eye in 3 jumps, the eye goes out, two flakes come loose; .35 -> 1 the half falls in; 1 = the hollow (default 1 at stage 3)
//   light 0..1  the cold point in the hollow (1; it flickers by itself; 0 = out). drips 0 | 1  water runs off her chin (default 1 at stage 3 with hanging hair)
//   expr        a name | { name, ...fields } | { from, to, u }
//     ROSE_EXPR   calm hurtSmile flinch lieSmile serious fading asleepSmile hungry listen betrayed monster sad tender
//   shut 0..1 or { L, R }   stage 1: lids. stage 2-3: smooth clay skin has closed over the eye (asleep); 1 -> 0 in 2 f = it snaps open. blink 0..1: stage 1 only (from stage 2 she never blinks: ignored)
//   look [lx, ly] -1..1 SCREEN directions. talk 0..1. hurt 0..1 (adds the flinch to any expr)
//   hair { mode: "hang" | "curtains" | "lie" | "sun" | "pillow" | "none", len, fan, wind, strand, open, deco }  (rose-hair.mjs; default hang; false = no hair at all). past: (t) => ({ x, y, yaw, roll }) -> the hair lags
//   rim 0..1 | { a, side, col }  cold light on the hair's edge. spots [[x, y, r]...] + spotKind "warm" | "moon" + spotA: light spots clipped to her face
//   at = { crown, chin, mouth, nose, eyeL, eyeR, cheekL, cheekR (cheekL = the hole), crack [points of the 17 crack], light (cold point), earL, earR, neckTop, face: path d of the face }   L / R = HER side
//   In profile the nose is .385 k in front of x, the lips .33 k (place a kiss by at.mouth). UP.VIEWS.SIDE.at.r lies exactly on key-I1 (measured: add nothing)
// ===================================================================
import * as UG from "../../legend-ug-look.mjs";
import { logHead } from "../../limbs.mjs";
import { hole, crack, flake, drip, roots, clayMarks, pathPen, brush, smooth, ss, spots as lightSpots } from "./rose-clay.mjs";
import { hair as roseHair } from "./rose-hair.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = UG;
const R1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180, J = (s) => hash(s) * 2 - 1;
const fp = (d, c, o = 1) => `<path d="${d}" fill="${c}"${o < 1 ? ` opacity="${Math.round(o * 100) / 100}"` : ""}/>`;
const ln = (d, w, c = E.ink, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"${o < 1 ? ` opacity="${Math.round(o * 100) / 100}"` : ""}/>`;
const polyD = (p, z = true) => "M" + p.map((q) => `${R1(q[0])},${R1(q[1])}`).join("L") + (z ? "Z" : "");
function curveT(p, T, closed = true) {   // Catmull-Rom, tension per point (1 round, 0 corner)
  const N = p.length, at = (i) => p[(i + N) % N], pen = pathPen(p[0]);
  for (let i = 0; i < (closed ? N : N - 1); i++) { const b = at(i), c = at(i + 1), L = Math.hypot(c[0] - b[0], c[1] - b[1]), tn = (j) => { const a = at(j - 1), e = at(j + 1), v = [(e[0] - a[0]) / 2, (e[1] - a[1]) / 2], l = Math.hypot(...v) || 1, m = Math.min(1, L * 1.15 / l) * (T[(j + N) % N] ?? 1) / 3; return [v[0] * m, v[1] * m]; }, A = tn(i), B = tn(i + 1); pen.c([b[0] + A[0], b[1] + A[1]], [c[0] - B[0], c[1] - B[1]], c); }
  return pen.d + (closed ? "Z" : "");
}

// ---------- the drawings (hh, facing right; origin = skull middle; 88 is measured off key-I1, 30 off the sheet's big panel) ----------
const YA = [0, 30, 58, 88, 118, 145, 172];
// 0 peak 1 far forehead 2 far temple 3 brow 4 bridge 5 nose tip 6 nose base 7 upper lip 8 mouth 9 lower lip 10 under the lip 11 chin front 12 chin 13 jaw 14 15 near cheek 16 near edge 17 near temple 18 near forehead
const SKIN = [
  [[0, -.41], [.17, -.33], [.295, -.16], [.322, -.04], [.327, .05], [.32, .13], [.303, .2], [.28, .262], [.246, .318], [.208, .37], [.16, .425], [.083, .482], [0, .498], [-.083, .482], [-.226, .345], [-.303, .2], [-.327, .05], [-.295, -.16], [-.17, -.33]],
  [[.17, -.395], [.275, -.29], [.342, -.155], [.348, -.055], [.334, .035], [.35, .115], [.342, .19], [.322, .255], [.3, .312], [.275, .365], [.245, .42], [.19, .48], [.115, .499], [.03, .475], [-.13, .355], [-.215, .225], [-.245, .06], [-.2, -.14], [-.03, -.32]],
  [[.25, -.375], [.315, -.28], [.355, -.155], [.358, -.055], [.329, .025], [.35, .115], [.352, .185], [.34, .25], [.324, .31], [.31, .362], [.285, .415], [.255, .472], [.19, .498], [.105, .47], [-.05, .365], [-.13, .24], [-.155, .07], [-.11, -.12], [.07, -.3]],
  [[.16, -.385], [.243, -.285], [.274, -.15], [.281, -.055], [.3, .008], [.378, .143], [.327, .21], [.322, .278], [.3, .314], [.297, .35], [.27, .392], [.241, .463], [.186, .498], [.07, .456], [-.055, .37], [-.145, .25], [-.155, .08], [-.07, -.1], [.045, -.25]],
  [[.22, -.32], [.27, -.25], [.292, -.15], [.306, -.055], [.302, .02], [.338, .125], [.32, .19], [.312, .26], [.296, .312], [.288, .355], [.262, .4], [.225, .452], [.165, .47], [.09, .43], [.02, .35], [-.02, .24], [0, .08], [.08, -.1], [.15, -.24]],
  [[.27, -.2], [.285, -.16], [.3, -.1], [.31, -.03], [.316, .04], [.32, .1], [.314, .17], [.302, .24], [.288, .29], [.272, .335], [.25, .37], [.22, .4], [.17, .42], [.13, .4], [.12, .33], [.13, .24], [.15, .1], [.19, -.04], [.23, -.14]],
  Array.from({ length: 19 }, (_, i) => [.2 + .02 * Math.cos(i / 19 * 6.28 - 1.5), .1 + .16 * Math.sin(i / 19 * 6.28 - 1.5)])];
const EYEN = [[-.168, .0, .205, 1], [-.035, .0, .2, 1], [.09, -.005, .18, 1], [.155, -.02, .155, 1], [.345, -.015, .12, 1], [.44, 0, .06, 0], [.44, 0, .02, 0]];
const EYEF = [[.168, .0, .205, 1], [.236, .0, .152, 1], [.31, .0, .074, 1], [.42, 0, .03, 0], [.36, 0, .02, 0], [.36, 0, .02, 0], [.36, 0, .02, 0]];
// stage 1 only: her living eye, 12 % smaller than the dead stare; at 88 the almond of key-I1, typed in hh round its middle [.115, -.018]: upper lid front -> outer corner, lower lid outer -> front
const EYE1 = .88, P1U = [[.08, .046], [.095, .004], [.093, -.036], [.045, -.043], [-.024, -.03], [-.09, -.006]], P1L = [[-.088, -.006], [-.062, .004], [-.02, .02], [.026, .036], [.056, .045], [.078, .044]], P1B = [[.126, -.142], [.072, -.152], [.008, -.142], [-.038, -.122], [-.072, -.096]];
const MID = [0, .155, .284, .325, .32, .31, .22];
const NOSE = [[[.022, .02], [.03, .1], [.036, .168], [-.012, .192]], [[.13, .02], [.168, .1], [.204, .168], [.15, .194]], [[.262, .025], [.302, .1], [.343, .163], [.292, .192]], [[.3, .02], [.35, .1], [.385, .16], [.325, .2]], [[.3, .02], [.33, .1], [.34, .16], [.32, .2]], [[.3, .02], [.33, .1], [.34, .16], [.32, .2]], [[.2, .1], [.2, .1], [.2, .1], [.2, .1]]];
const MOUTH = [[0, .315, .094, .094], [.128, .315, .096, .07], [.258, .315, .09, .05], [.314, .317, .076, .035], [.31, .31, .03, .02], [.3, .3, .02, .01], [.2, .2, .01, .01]];
//  the broken edge of the hollow, hairline -> jaw (from the big panel): when her left is the FAR side, and when it is the NEAR side
const HF = [
  [[.12, -.4], [.125, -.31], [.088, -.265], [.072, -.2], [.045, -.135], [.05, -.075], [.012, -.03], [.016, .03], [.036, .08], [.05, .13], [.062, .19], [.105, .232], [.135, .275], [.165, .298], [.19, .35], [.262, .362], [.35, .33]],
  [[.3, -.35], [.352, -.27], [.318, -.215], [.3, -.18], [.278, -.13], [.262, -.075], [.218, -.02], [.2, .03], [.208, .08], [.214, .13], [.212, .19], [.215, .235], [.226, .275], [.238, .305], [.246, .355], [.3, .372], [.4, .35]],
  [[.34, -.33], [.375, -.27], [.362, -.215], [.352, -.17], [.345, -.12], [.34, -.075], [.32, -.02], [.31, .03], [.32, .08], [.338, .12], [.342, .19], [.33, .235], [.326, .275], [.33, .305], [.325, .355], [.36, .37], [.42, .35]]];
const HN = [HF[0].map(([x, y]) => [-x, y]),
  [[.05, -.4], [.03, -.31], [.075, -.265], [.09, -.2], [.112, -.135], [.108, -.075], [.142, -.03], [.14, .03], [.122, .08], [.108, .13], [.098, .19], [.045, .232], [.02, .275], [-.01, .3], [-.045, .352], [-.12, .365], [-.24, .33]],
  [[.17, -.4], [.155, -.31], [.192, -.265], [.202, -.2], [.222, -.135], [.216, -.075], [.244, -.03], [.243, .03], [.232, .08], [.222, .13], [.212, .19], [.155, .232], [.135, .275], [.105, .3], [.06, .35], [-.02, .362], [-.18, .33]],
  [[.12, -.4], [.13, -.32], [.19, -.265], [.206, -.2], [.236, -.135], [.232, -.075], [.256, -.03], [.254, .03], [.268, .08], [.288, .13], [.278, .19], [.225, .232], [.2, .275], [.168, .305], [.11, .35], [.02, .36], [-.14, .33]],
  [[.2, -.36], [.22, -.31], [.24, -.265], [.25, -.2], [.262, -.135], [.26, -.075], [.27, -.03], [.27, .03], [.28, .08], [.285, .13], [.28, .19], [.26, .232], [.25, .275], [.23, .305], [.19, .35], [.1, .36], [-.05, .33]]];
const SPARKN = [[-.18, .03], [-.05, .03], [.075, .025], [.12, .02], [.2, .02], [.2, .02], [.2, .02]], SPARKF = [[.18, .03], [.3, .035], [.35, .035], [.35, .035], [.35, .035], [.35, .035], [.35, .035]];
const keyed = (T, a, YS = YA) => { const n = Math.min(T.length, YS.length); let i = 0; while (i < n - 2 && a > YS[i + 1]) i++; const u = clamp((a - YS[i]) / (YS[i + 1] - YS[i])), L = (p, q) => Array.isArray(p) ? p.map((v, j) => L(v, q[j])) : lerp(p, q, u); return L(T[i], T[i + 1]); };

// ---------- expressions: open upper lid, low lower lid up, bi / bo / ba brow inner / outer / arch (+ = up), ms smile, sk smile lopsided, mo open, mw width, press, tilt (deg added to roll), pup pupil size, sh = eyes shut ----------
const B0 = { open: 1, low: 0, bi: .012, bo: 0, ba: 0, ms: 0, sk: 0, mo: .012, mw: 1, press: 0, tilt: 0, pup: 1, sh: 0, lx: 0, ly: 0 };
export const ROSE_EXPR = {
  calm: {}, hurtSmile: { open: .98, low: .08, bi: .04, bo: -.016, ms: .55, mw: 1.04, mo: 0 }, flinch: { open: .5, low: .6, sh: 1, bi: .045, bo: -.034, ba: -.022, ms: -.5, mw: .92, mo: .02, press: .4 },
  lieSmile: { open: 1.12, bi: .03, bo: .004, ms: .95, mw: 1.14, mo: 0 }, serious: { open: 1.02, bi: -.008, bo: .004, ba: -.006, ms: -.12, mo: .008, mw: .98 }, fading: { open: .86, low: .06, bi: .034, bo: -.012, ms: .12, mo: .006 },
  asleepSmile: { sh: 1, ms: .6, mo: 0, bi: .008, mw: 1.03 }, hungry: { open: 1.1, bi: .016, bo: .01, ba: .008, ms: .0, mo: .034, mw: .97, pup: .85 }, listen: { open: 1.12, bi: .022, bo: .008, ms: .08, mo: .016, tilt: 16 },
  betrayed: { open: 1.04, bi: -.022, bo: .01, ba: -.008, ms: -.3, mo: 0, press: .5, pup: .8 }, monster: { open: 1.0, bi: -.036, bo: .014, ba: -.012, ms: -.12, sk: -1.0, mo: .058, mw: 1.14, pup: .72 },
  sad: { open: 1, low: .06, bi: .05, bo: -.018, ms: -.32, mo: .014 }, tender: { open: .98, low: .05, bi: .036, bo: -.006, ms: .34, mo: .014 },
};
function expression(e, dflt) {
  const one = (q) => { if (q == null) return { ...B0, ...ROSE_EXPR[dflt] }; if (typeof q === "string") { if (!ROSE_EXPR[q]) throw new Error(`rose-head: no expr "${q}" (have ${Object.keys(ROSE_EXPR).join(", ")})`); return { ...B0, ...ROSE_EXPR[q] }; } return { ...B0, ...(ROSE_EXPR[q.name ?? dflt] ?? {}), ...q }; };
  if (e && typeof e === "object" && e.from !== undefined) { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), o = {}; for (const q in B0) o[q] = lerp(a[q], b[q], u); return o; }
  return one(e);
}

export function roseHead(o) {
  const k = o.k ?? 300, t = o.t ?? 0, seed = o.seed ?? 1, stage = o.stage ?? 1, old = stage >= 2, half = clamp(o.half ?? (stage >= 3 ? 1 : 0)), X = expression(o.expr, stage >= 3 ? "tender" : "calm");
  if (o.hurt) { const f = ROSE_EXPR.flinch; for (const q of ["bi", "bo", "ba", "ms"]) X[q] = lerp(X[q], f[q], o.hurt); X.sh = Math.max(X.sh, o.hurt); }
  let yaw = ((((o.yaw ?? 0) + 540) % 360) + 360) % 360 - 180; if (yaw === -180) yaw = 180; const s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = o.pitch ?? 0, roll = (o.roll ?? 0) + X.tilt * (o.tiltSide ?? 1), small = k < 230, tiny = k < 130;
  const cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R), fr = Math.max(0, Math.cos(a * D2R));
  const zf = (x, y) => .34 * Math.sqrt(Math.max(.05, 1 - (y / .72) ** 2)) * (.3 + .7 * fr) + .03;
  const S = ([x, y], z) => { const yy = y + sp * (z ?? zf(x, y)) * .9, xx = x * s; return [o.x + (xx * cr - yy * sr) * k, o.y + (xx * sr + yy * cr) * k]; };
  const K = (T) => keyed(T, a), lw = clamp(.0185 * k, 3, 9), li = lw * .55;
  const badNear = s < 0, stg = old ? 1 : 0;
  // ---------- face outline ----------
  const sk = K(SKIN).map((p) => [...p]), jd = (o.talk ?? 0) * .02 + Math.max(0, X.mo) * .32, hol = old ? 1 : 0;
  { const w = [0, 0, 0, 0, 0, 0, 0, 0, .1, .5, .85, 1, 1, .9, .3]; w.forEach((v, i) => { sk[i][1] += jd * v; }); }
  if (hol) { const e = sm(110, 80, a); sk[14][0] += .022 * e; sk[15][0] += .012 * e; if (a < 75) { sk[7][0] -= .016 * (1 - a / 75); sk[8][0] -= .02 * (1 - a / 75); sk[9][0] -= .014 * (1 - a / 75); } }   // sunken: the cheeks fall in
  const skz = [.34, .28, .14, .13, .13, .13, .13, .14, .15, .17, .19, .22, .26, .2, .1, 0, 0, .08, .18].map((v) => v * (.35 + .65 * fr)), skP = sk.map((p, i) => S(p, skz[i]));
  const prof = sm(62, 88, a) * (1 - sm(110, 140, a)), T = sk.map((_, i) => ({ 0: .5, 4: lerp(1, .55, prof), 5: lerp(1, .28, prof), 6: lerp(1, .35, prof), 7: lerp(1, .75, prof), 8: lerp(1, .1, prof), 9: lerp(1, .8, prof), 10: 1 }[i] ?? 1)), faceD = curveT(skP, T), show = a < 168, cid = uid("rf");
  // front chart -> this yaw: X her left +, typed on the front drawing; rides on the eyes, the nose line and the outline
  const eN = K(EYEN), eF = K(EYEF), mid = K(MID), edge = (idx, y) => { for (let i = 0; i < idx.length - 1; i++) { const p = sk[idx[i]], q = sk[idx[i + 1]]; if (y <= q[1] || i === idx.length - 2) return lerp(p[0], q[0], clamp((y - p[1]) / (q[1] - p[1] || 1))); } };
  const F0 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], N0 = [18, 17, 16, 15, 14, 13], half0 = (y) => { const T0 = SKIN[0]; for (let i = 1; i < 11; i++) if (y <= T0[i + 1][1] || i === 10) return lerp(T0[i][0], T0[i + 1][0], clamp((y - T0[i][1]) / (T0[i + 1][1] - T0[i][1]))); };
  const W = ([X0, y]) => { const c = badNear ? -X0 : X0, h = half0(y), kx = [-h, -.168 * Math.min(1, h / .3), 0, .168 * Math.min(1, h / .3), h], en = edge(N0, y), ef = edge(F0, y), far = Math.min(eF[0], ef - .01), vx = [en, lerp(en, eN[0], .98), mid, Math.max(mid, far), Math.max(mid, ef)]; let i = 0; while (i < 3 && c > kx[i + 1]) i++; const u = (c - kx[i]) / (kx[i + 1] - kx[i] || 1); return [lerp(vx[i], vx[i + 1], u), y]; };
  const C = (p) => S(W(p)), at = {};
  const sideVis = (her) => (her > 0) === badNear ? 1 : 1 - sm(44, 62, a);   // how much of her left (+1) / right (-1) side is turned to us
  const su = ss(0, 1, o.strand ?? 0), strandPts = (o.strand ?? 0) > 0 && a < 128 ? [S([keyed([0, .1, .15, .1, .1, .1, .1], a), -.4]), ...[[.262, -.27], [.292, -.12], [.268, .03], [.222, .165], [.222, .32]].map(([x, y], i) => { const q = W([Math.min(x, half0(y) * (i < 3 ? 1.02 : 1)), y]); return S([q[0] + (badNear ? -1 : 1) * ((1 - su) * .16 * (i / 4) + [.03, .04, .025, .004, 0][i]), y]); })] : null;
  const H = o.hair === false ? null : { mode: "hang", ...(o.hair ?? {}) }, HR = H ? roseHair(H.mode, { x: o.x, y: o.y, k, yaw, roll, pitch, t, seed, stage, past: o.past, rim: o.rim, strand: o.strand ?? 0, strandPts, gapL: half >= 1 ? 1 : ss(.35, 1, half), ...H }) : { back: "", cap: "", front: "", strand: "", rim: "", at: {} };
  let f = "", loose = "", over = "";
  if (show) {
    const lay = (p, col, op = 1) => fp(smooth(p.map((q) => S(q))), col, op);
    f += `<clipPath id="${cid}"><path d="${faceD}"/></clipPath>` + fp(faceD, M.clay) + `<g clip-path="url(#${cid})">`;
    // ---- tone: one hard shadow along the far or near side, under the hair, under the lip
    const near = [17, 16, 15, 14, 13, 12].map((i) => sk[i]), inn = near.slice().reverse().map(([x, y], j) => [x + [.02, .055, .075, .06, .045, .03][j] * (1 + .3 * J(seed + j)), y - [.03, .045, .03, .0, 0, 0][j]]);
    f += fp(curveT(near.concat(inn).map((q) => S(q)), [0, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0]), M.clayS, .85);
    const top = [16, 17, 18, 0, 1, 2, 3].map((i) => sk[i]), low = [3, 2, 1, 0, 18, 17, 16].map((i, j) => [sk[i][0] + [-.012, -.02, -.012, 0, .02, .035, .03][j], sk[i][1] + [0, .03, .065, .075, .065, .03, 0][j]]);
    f += fp(curveT(top.concat(low).map((q) => S(q)), [0, 1, 1, .4, 1, 1, 0, 0, 1, 1, .4, 1, 1, 0]), M.clayS, .7);
    if (old) for (const her of [1, -1]) { const v = sideVis(her); if (v > .05) f += fp(smooth([[.335, .1], [.3, .13], [.225, .17], [.15, .245], [.128, .325], [.165, .335], [.2, .3], [.25, .27], [.32, .27]].map(([x, y]) => C([x * her, y]))), M.clayS, .9 * v) + fp(smooth([[.335, -.02], [.3, -.09], [.285, -.17], [.24, -.21], [.25, -.12], [.29, -.03]].map(([x, y]) => C([x * her, y]))), M.clayS, .7 * v); }
    if (!small) { const xs = skP.map((q) => q[0]), ys = skP.map((q) => q[1]); f += clayMarks({ box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], k, seed: seed + 3, n: k > 400 ? 34 : 18 }); }
    if (a < 100 && !tiny) f += brush([[.0, -.27], [.045, -.2], [.05, -.12]].map((q) => S([mid + (q[0] - .02) * (1 - prof), q[1]])), [.002, .012, .002].map((v) => v * k), M.clayL, .8) + brush([[-.235, .15], [-.2, .12], [-.14, .112]].map(([x, y]) => C([x * (badNear ? -1 : 1) * s * (badNear ? -1 : 1), y])), [.002, .012, .002].map((v) => v * k), M.clayL, .85);
    // ---- nose, mouth
    f += nose(K(NOSE), S, k, a, prof, small, half >= .9 && !badNear ? .35 : 1);
    f += mouth(K(MOUTH), X, o.talk ?? 0, S, k, a, lw, small, old ? 0 : 1);
    // ---- eyes
    const ink2 = [];
    for (const [e, sd] of [[eN, -1], [eF, 1]]) {
      if (e[3] < .02) continue; const herL = (sd < 0) === badNear, sh0 = typeof o.shut === "object" ? (herL ? o.shut.L : o.shut.R) ?? 0 : o.shut ?? 0, out = herL && half > 0 ? ss(.4, .85, half / .35) : 0;
      if (herL && half >= 1) { at.eyeL = S(e); continue; }
      const z = eye(e, sd, X, { S, k, lw, old, shut: clamp(Math.max(sh0, X.sh, old ? 0 : o.blink ?? 0)), look: [(o.look?.[0] ?? 0), (o.look?.[1] ?? 0)], cr, sr, s, out, small, t, prof }); f += `<g${e[3] < 1 ? ` opacity="${R1(e[3])}"` : ""}>${z}</g>`; at[herL ? "eyeL" : "eyeR"] = S(e);
      f += brow(e, sd, X, S, k, small, old, prof);
    }
    // ---- cracks
    const cl = [];   // [points, w, branch, from stage]
    if (!tiny) { cl.push([[[.1, -.4], [.085, -.33], [.1, -.275]], .009, 1]); if (!small) cl.push([[[-.29, .1], [-.245, .16], [-.25, .22]], .0055, 1]);
      if (old) cl.push([[[-.33, .19], [-.27, .165], [-.215, .11]], .0085, 0], [[-.262, .165], [-.25, .23], [-.262, .3]].length ? [[[-.255, .16], [-.24, .22], [-.25, .29]], .0085, 1] : 0, [[[-.12, -.39], [-.155, -.3], [-.13, -.235]], .008, 1], [[[.06, .49], [.05, .43], [.075, .385]], .0055, 0]); }
    for (const [p, w, b] of cl) { const v = sideVis(Math.sign(p[1][0])); if (v > .3) f += crack(p.map(C), { k, w, branch: b, seed: Math.round(p[0][0] * 100 + 60), lit: small ? 0 : 1 }); }
    // ---- her holes
    const sqN = lerp(.95, .5, Math.abs(Math.sin((a - (badNear ? 62 : -30)) * D2R)) ** 2), lit = o.holeLit ?? 0, vL = sideVis(1);
    if ((o.cheek ?? 0) > 0 && half < 1 && vL > .15) { const c = C([.215, .165]); f += hole(...c, .036 * k, { k, u: o.cheek, squash: Math.min(1, sqN * 1.05), ang: roll, lit, seed: 11, wet: o.wet }); }
    if ((o.temple ?? 0) > 0 && half < 1 && vL > .15) f += hole(...C([.262, -.135]), .021 * k, { k, u: o.temple, squash: sqN * .8, ang: roll + 14 * s, lit, seed: 17 });
    f += `</g>` + ln(faceD, lw * (1 - .4 * sm(130, 160, a)));
    // ---- 17: the crack, then the hollow
    const cp = [[.207, .13], [.19, .075], [.172, 0], [.15, -.1], [.175, -.2], [.13, -.31], [.13, -.4]].map(C); at.crack = cp;
    if (half > 0 && half < 1 && vL > .1) {
      const u = half / .35; f += `<g clip-path="url(#${cid})">` + crack(cp, { k, u: clamp(u / .8), w: .034, branch: 3, seed: 21, jumps: 3 }) + `</g>`;
      const gap = (P0, v) => { if (v <= 0) return ""; const c = P0.reduce((q, z) => [q[0] + z[0] / P0.length, q[1] + z[1] / P0.length], [0, 0]), d = P0.map((z) => C([lerp(c[0], z[0], v), lerp(c[1], z[1], v)])); return fp(polyD(d), M.hole) + ln(polyD(d.map(([x, y]) => [x + k * .004, y + k * .005])), Math.max(1, li * .6), M.clayL, .9) + ln(polyD(d), li); };
      const v1 = ss(.62, .72, u), v2 = ss(.8, .9, u);
      if (half <= .4) { f += gap([[.2, -.13], [.262, -.17], [.292, -.085], [.24, -.055]], v1) + gap([[.235, .06], [.292, .045], [.298, .115], [.25, .125]], v2);
        if (v1 > 0) loose += flake({ from: C([.25, -.13]), len: .13 * k, size: .1 * k, k, seed: 3, t, u: ss(.7, 1, u) }); if (v2 > 0) loose += flake({ from: C([.27, .07]), len: .2 * k, size: .088 * k, k, seed: 8, t, u: ss(.86, 1, u) }); }
    }
    if (half > .4 || half >= 1) f += hollow(ss(.35, 1, half));
    if (o.spots && a < 100) over += lightSpots(o.spots, { [o.spotKind ?? "warm"]: 1, moon: o.spotKind === "moon", a: o.spotA ?? 1, t, clip: faceD });
  }
  function hollow(v) {
    const b0 = badNear ? keyed(HN, a) : keyed(HF, a).map(([x, y], i) => [x - .032 * sm(2, 20, a) * (1 - sm(38, 58, a)) * Math.sin(Math.PI * clamp(i / 11)), y]), c = badNear ? K(SPARKN) : K(SPARKF), vis = badNear ? 1 - sm(128, 150, a) : 1 - sm(60, 74, a); if (vis <= .02) return "";
    const G = ([x, y]) => [lerp(c[0], x, v), lerp(c[1], y, v)], b = b0.map((q, i) => G([q[0], q[1] + (i > 12 ? jd * .4 : 0)])), out = (badNear ? [14, 15, 16, 17, 18, 0] : [8, 7, 6, 5, 4, 3, 2, 1, 0]).map((i) => { const [x, y] = sk[i], e = badNear ? -.03 : .024 + .06 * sm(4, 22, a) * (1 - sm(40, 58, a)); return G([x + e, y]); });
    const bp = b.map((q) => S(q, .12 * (.35 + .65 * fr))), op = out.map((q, i) => S(q, .08)), d = polyD(bp) .slice(0, -1) + "L" + op.map((q) => `${R1(q[0])},${R1(q[1])}`).join("L") + "Z", id = uid("ho"); let z = "";
    z += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fp(d, M.hole) + `<g clip-path="url(#${id})">`;
    // the inside of the mask: the back shell, a little lighter, and old root threads
    const sd = badNear ? -1 : 1, q0 = c; z += fp(smooth([[.0, -.34], [.09, -.2], [.12, -.02], [.09, .16], [.02, .3], [.16, .34], [.26, .1], [.22, -.22]].map(([x, y]) => S([q0[0] + sd * x, y], .02))), mix(M.hole, M.clayD, .3));
    if (!small) z += ln([[[-.05, -.3], [-.01, -.16], [-.06, -.02], [-.02, .12]], [[.07, -.32], [.05, -.1], [.09, .1], [.05, .3]]].map((p) => smooth(p.map(([x, y]) => S([q0[0] + sd * x, y], .02)), false)).join(""), Math.max(1.2, .0055 * k), mix(M.hole, E.rootLight, .28));
    // the wall's thickness: a cut clay edge on the hollow side
    const th = .02 * k, mv = bp.map((q, i) => { const p = bp[Math.max(0, i - 1)], n = bp[Math.min(bp.length - 1, i + 1)], dx = n[0] - p[0], dy = n[1] - p[1], l = Math.hypot(dx, dy) || 1, g = badNear ? s : s; const nx = dy / l, ny = -dx / l, dir = (nx * (S([c[0], q0[1]])[0] - q[0]) + ny * (S([c[0], q0[1]])[1] - q[1])) > 0 ? 1 : -1; return [q[0] + nx * dir * th * (.55 + .6 * hash(i * 3.3)), q[1] + ny * dir * th * (.55 + .6 * hash(i * 3.3))]; });
    z += fp(polyD(bp.concat(mv.slice().reverse())), M.clayD) + ln(polyD(mv, false), Math.max(1, li * .5), mix(M.clayD, M.clayS, .6)) + `</g>`;
    z += ln(polyD(bp, false), lw * .8) + ln(polyD(bp.map(([x, y], i) => [x - (S([c[0], 0])[0] > x ? 1 : -1) * lw * .75, y]).slice(1, 13), false), Math.max(1, li * .7), M.clayL, .9);
    // the cold point: small, hard, it flickers
    const L = (o.light ?? 1) * v, p = S(c, -.02), fl = .82 + .12 * Math.sin(t * 7.3) + .1 * Math.sin(t * 17.1 + 1) - (hash(Math.floor(t * 9) + seed) > .9 ? .35 : 0), r = Math.max(1.6, .0125 * k) * (.75 + .3 * fl); at.light = p;
    if (L > .02) z += `<g style="mix-blend-mode:screen"><circle cx="${R1(p[0])}" cy="${R1(p[1])}" r="${R1(r * 4.2)}" fill="${E.coldLight}" opacity="${R1(.1 * L * fl * 10) / 10}"/><circle cx="${R1(p[0])}" cy="${R1(p[1])}" r="${R1(r * 2.1)}" fill="${E.coldLight}" opacity="${Math.round(.3 * L * fl * 100) / 100}"/></g><circle cx="${R1(p[0])}" cy="${R1(p[1])}" r="${R1(r * L)}" fill="${E.tearL}"/>`;
    // loose pieces on their roots, from the top of the break
    if (v > .9) { const gx = clamp(s * sr), grow = badNear ? 1 : 1 - sm(24, 58, a), B = (i, u) => { const q = b[i], e = edge(badNear ? N0 : F0, q[1]); return S([lerp(q[0], e, u), q[1]], .1); }, FL = tiny ? [[2, .5, .3, .13, 4]] : [[2, .78, .34, .13, 4], [3, 1.06, .5, .16, 12], [6, .13, .05, .11, 7], [13, .9, .3, .14, 9]].slice(0, small ? 2 : 4);   // gx: her face hangs forward; the roots stay short so nothing swings over the mouth
      if (grow > .03) FL.forEach(([i, u, l, z0, sd2]) => { const q = { from: B(i, u), len: l * k * (1 - .7 * gx) * grow, size: Math.max(1, z0 * k * (small ? 1.1 : 1) * grow), k, seed: sd2, ang: J(sd2 + 2) * 40, amp: .05 }; loose += flake({ ...q, t }); });   // nothing hangs in front of the cold point or the mouth
      if (!small && grow > .03) loose += roots(B(2, .4), { len: .24 * k * grow, ang: 94, k, seed: 6, t, w: .011, branch: 2 }); }
    return vis < 1 ? `<g opacity="${R1(vis)}">${z}</g>` : z;
  }
  // one thin wet lock across the good temple; water that runs off her
  const dr = o.drips ?? (stage >= 3 && H && (H.mode === "hang" || H.mode === "curtains") ? 1 : 0); let wetS = "";
  if (old && !small && H && (H.mode === "hang" || H.mode === "curtains") && a < 62 && Math.abs(roll) < 40) { const p = [[.0, -.41], [-.12, -.31], [-.235, -.2], [-.315, -.05], [-.318, .1]].map(W); { const e = p[p.length - 1][0]; p.push([e + .055, .23], [e + .03, .36], [e + .06, .5], [e + .02, .66]); for (let i = 0; i < p.length; i++) p[i] = S(p[i], i > 5 ? .02 : undefined); } wetS += ln(smooth(p, false), k * .03) + brush(p, [.004, .014, .019, .017, .017, .016, .014, .01, .002].map((v) => v * k), M.rhair); }
  if (dr > 0 && show && a < 94 && k >= 160) [[12, -.02, 2.9, .3], [13, 0, 3.7, .2], [10, 0, 4.3, .24]].forEach(([i, dx, T0, l], n) => { if (i === 10 && half > .5 && !badNear) return; const p = S([sk[i][0] + dx, sk[i][1] - .004]), u = (t / T0 + n * .37 + .1) % 1; wetS += drip(p, { k: k * 1.25, u, len: l * k }); });
  const ear = (n) => S(n ? [lerp(sk[16][0], -.05, .3), .06] : [Math.min(.36, sk[4][0] + .02), .06], 0);
  Object.assign(at, { crown: S([-.05 * Math.sin(a * D2R), -.5], .0), chin: skP[12], mouth: S(K(MOUTH)), nose: skP[5], neckTop: S(keyed([[0, .4], [-.03, .4], [-.06, .385], [-.09, .37], [-.04, .37], [0, .37], [0, .37]], a), .0), cheekL: C([.215, .165]), cheekR: C([-.215, .165]), earL: ear(badNear), earR: ear(!badNear), face: faceD });
  at.eyeL ??= C([.168, 0]); at.eyeR ??= C([-.168, 0]); at.light ??= S(badNear ? K(SPARKN) : K(SPARKF));
  logHead({ owner: o.owner ?? "rose", creature: true, head: [o.x, o.y], rot: roll, headH: k, headW: .92 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: S([0, .75], 0), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  return { back: HR.back, front: HR.cap + f + (a < 100 ? "" : loose) + HR.front + (a < 100 ? loose : "") + HR.strand + wetS + over + HR.rim, at };
}
function sm(a, b, v) { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }

function nose(p, S, k, a, prof, small, side = 1) {
  const w = sm(3, 18, a) * (1 - prof) * side, c = (u, v) => [lerp(p[3][0], p[2][0], u), v]; let s = "";
  // the shadow under the tip, the nostril, then the line down the far side
  s += fp(smooth([[p[3][0] - .012, p[3][1] - .012], [lerp(p[3][0], p[2][0], .5), p[2][1] - .006], [p[2][0], p[2][1] + .006], [lerp(p[3][0], p[2][0], .6), p[3][1] + .012], [p[3][0] - .004, p[3][1] + .01]].map((q) => S(q))), M.clayS, 1 - prof * .7);
  s += brush([[p[3][0] - .01, p[3][1] - .008], [p[3][0] + .008, p[3][1] + .001], [p[3][0] + .024, p[3][1] - .003]].map((q) => S(q)), [.004, .013, .004].map((v) => v * k), E.ink);
  if (1 - w > .02 && prof < .5) s += `<g opacity="${R1(1 - w)}">` + brush([[p[2][0] + .006, p[3][1] - .006], [p[2][0] - .01, p[3][1] + .001], [p[2][0] - .022, p[3][1] - .003]].map((q) => S(q)), [.004, .011, .004].map((v) => v * k), E.ink) + `</g>`;
  if (w > .02) s += `<g opacity="${R1(w)}">` + brush([p[0], p[1], p[2], [lerp(p[2][0], p[3][0], .4), lerp(p[2][1], p[3][1], .8)]].map((q) => S(q)), [.002, .008, .0125, .004].map((v) => v * k), E.ink) + `</g>`;
  if (!small) s += brush([[p[1][0] - .03, p[1][1] - .05], [p[1][0] - .022, p[1][1] + .03], [p[2][0] - .034, p[2][1] - .02]].map((q) => S(q)), [.002, .009, .003].map((v) => v * k), M.clayL, .9 - .5 * prof);
  return s;
}
// her mouth: the one warm thing. Same shape at every stage; no teeth
function mouth(m0, X, talk, S, k, a, lw, small, soft = 0) {   // soft (stage 1): a thin closed line, the lips only a breath of her red
  const pf0 = sm(66, 88, a), m = soft ? [m0[0], m0[1], m0[2] * lerp(.86, 1.22, pf0), m0[3] * lerp(.86, 1, pf0)] : m0, col = soft ? mix(M.mouth, M.clay, lerp(.42, .66, pf0)) : M.mouth, colU = soft ? mix(M.mouth, M.clayS, lerp(.45, .72, pf0)) : mix(M.mouth, M.mouthD, .5), [cx, cy0, wn, wf] = m, op = Math.max(0, X.mo * (soft ? .5 : 1) + talk * .042), wd = X.mw * (1 - talk * .08) , cy = cy0, pf = sm(66, 88, a), hu = lerp(.041, .034, pf) * (1 - .35 * X.press) * (soft ? lerp(.68, .3, pf) : 1), hl = lerp(.049, .042, pf) * (1 - .3 * X.press) * (soft ? .8 : 1);
  const x = (u) => cx + (u < 0 ? u * wn : u * wf) * wd, ms1 = X.ms * (soft ? lerp(.8, .1, pf0) : 1), cor = (u) => -(ms1 + X.sk * u) * .03 * Math.abs(u) ** 1.6 + ms1 * .008;   // smile: corners up
  const top = [[-1, 0], [-.6, -.52], [-.24, -1], [0, -.8], [.24, -1], [.6, -.52], [1, 0]].map(([u, v]) => [x(u), cy + cor(u) + v * hu - op * .36 * (1 - u * u)]), inU = [[-1, 0], [-.55, .05], [-.2, -.02], [0, .1], [.2, -.02], [.55, .05], [1, 0]].map(([u, v]) => [x(u), cy + cor(u) + v * hu - op * .36 * (1 - u * u)]), inL = [[1, 0], [.55, .05], [.2, 0], [0, .1], [-.2, 0], [-.55, .05], [-1, 0]].map(([u, v]) => [x(u), cy + cor(u) + v * hu + op * .64 * (1 - u * u)]), bot = [[1, 0], [.62, .62], [.25, 1], [0, 1.04], [-.25, 1], [-.62, .62], [-1, 0]].map(([u, v]) => [x(u), cy + cor(u) + v * hl + op * .64 * (1 - u * u)]);
  const P = (q) => q.map((z) => S(z)), D = curveT(P(top.concat(bot.slice(1, -1))), [0, 1, .8, .6, .8, 1, 0, 1, 1, 1, 1, 1]), id = uid("rm"); let s = "";
  s += fp(smooth([[-.5, 1.25], [0, 1.45], [.5, 1.25], [.28, 1.8], [-.28, 1.8]].map(([u, v]) => S([x(u), cy + op * .64 + v * hl]))), M.clayS, .9);   // the shade under the lip
  s += (soft ? "" : ln(D, Math.max(2, lw * .62))) + `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fp(D, col) + `<g clip-path="url(#${id})">` + fp(curveT(P(top.map(([q, y]) => [q, y - .02]).concat(inL.map(([q, y]) => [q, y - op * .5]))), [0, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 0]), colU);
  s += brush(P([[x(-.42), cy + op * .64 + hl * .5 + cor(.4)], [x(-.1), cy + op * .64 + hl * .56], [x(.24), cy + op * .64 + hl * .5]]), [.003, .013, .003].map((v) => v * k), mix(col, M.clayL, .3), .8) + `</g>`;
  if (op > .006) { const d = curveT(P(inU.concat(inL.slice(1, -1))), [0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1]); s += fp(d, M.hole) + ln(d, Math.max(1.4, lw * .3)); } else s += brush(P(inU), [.002, .008, .0085, .0075, .0085, .008, .002].map((v, i) => (soft ? lerp(v, [.004, .009, .0125, .0125, .012, .01, .008][i], pf0) : v) * k), E.ink);
  const c0 = top[0]; s += brush(P([[c0[0] + .012, c0[1] + .001], [c0[0] - .004, c0[1]], [c0[0] - .011, c0[1] - .012 * clamp(ms1, -1, 1)]]), [.006, .008, .001].map((v) => v * k), E.ink);
  if (a < 60) { const c1 = top[6]; s += brush(P([[c1[0] - .01, c1[1] + .001], [c1[0] + .003, c1[1]], [c1[0] + .009, c1[1] - .012 * clamp(X.ms, -1, 1)]]), [.006, .008, .001].map((v) => v * k * (1 - pf)), E.ink); }
  return s;
}
function brow([cx, cy, w], sd, X0, S, k, small, old, prof = 0) {
  const X = { ...X0, bi: X0.bi * 1.55, bo: X0.bo * 1.5, ba: X0.ba * 1.3 };
  const f = w / .205, pf = old || sd > 0 ? 0 : prof, b = (x, y) => { const i = [-.075, -.03, .03, .085, .128].indexOf(x), z = P1B[i], base = [-.128, -.148, -.158, -.138, -.098][i]; return S([cx + lerp(sd * x * f, z[0], pf), cy + lerp(y, z[1] + (y - base) * .5 + .02 * (i < 2 ? .6 : 0), pf)]); }, up = Math.max(0, X.open - 1) * .06 + (old ? .012 : 0), th = small ? 1.35 : 1;
  return brush([b(-.075, -.128 - X.bi - up), b(-.03, -.148 - X.bi * .7 - X.ba * .6 - up), b(.03, -.158 - X.ba - (X.bi + X.bo) * .3 - up), b(.085, -.138 - X.bo * .8 - X.ba * .5 - up), b(.128, -.098 - X.bo - up)], [.012, .0205, .019, .013, .003].map((v) => v * k * th * (old ? .85 : 1)), old ? E.ink : mix(M.rhairD, E.ink, .5));
}
function eye([cx, cy, w0], sd, X, q) {
  const { S, k, old, shut, out, small } = q, w = w0 * (old ? 1.1 : EYE1), c = (u, v) => [cx + sd * u * w, cy + v], sq = clamp(w / .205, .2, 1), id = uid("re"); let s = "";
  const sleepy = old ? 1 : 0, up0 = old ? .089 : .064, lo0 = old ? .07 : .049, tl = old ? .034 : .022, op = clamp(1 - shut);
  const base = (u) => .012 - tl * (u + .5) , up = up0 * X.open, lo = lo0 * (1 - .7 * X.low), mt = (u) => base(u) + .03 * (1 - 4 * u * u);   // mt = where it closes
  const pf = q.prof * (old ? .75 : 1), bl2 = (A, B) => A.map((p, i) => [lerp(p[0], B[i][0], pf), lerp(p[1], B[i][1], pf)]);   // front almond -> the wedge of key-I1's profile eye
  const U = bl2(old ? [[-.5, .12], [-.38, -.5], [-.14, -.97], [.12, -.98], [.35, -.62], [.5, 0]] : [[-.5, .05], [-.4, -.5], [-.18, -.93], [.08, -1], [.33, -.7], [.5, 0]], [[-.44, .56], [-.52, -.72], [-.24, -1], [.08, -.78], [.32, -.42], [.5, -.12]]), L = bl2([[.5, 0], [.36, .6], [.08, 1], [-.22, .88], [-.42, .45], [-.5, old ? .12 : .05]], [[.5, -.12], [.28, .4], [.04, .8], [-.2, 1.02], [-.36, 1.0], [-.44, .82]]);
  let Up = U.map(([u, v]) => c(u, lerp(mt(u), base(u) + v * up, op))), Lo = L.map(([u, v]) => c(u, lerp(mt(u), base(u) + v * lo, op)));
  if (!old && q.prof > 0 && sd < 0) { const shutY = (x) => lerp(.05, -.004, clamp((.078 - x) / .166)) + .012 * Math.sin(Math.PI * clamp((.078 - x) / .166)), T = (P0, g) => P0.map(([x, y]) => [cx + x, cy + lerp(shutY(x), lerp(shutY(x), y, g), op)]), A = T(P1U, X.open), B = T(P1L, 1 - .6 * X.low), z = (p, r) => p.map((v, i) => [lerp(v[0], r[i][0], q.prof), lerp(v[1], r[i][1], q.prof)]); Up = z(Up, A); Lo = z(Lo, B); }
  const D = curveT(Up.concat(Lo.slice(1, -1)).map((p) => S(p)), [.25, 1, 1, 1, 1, .2, 1, 1, 1, 1]);
  // the socket
  if (old) {
    const ring = (e, y) => [[-.56, .02], [-.42, -.6], [-.1, -1.06], [.22, -.98], [.5, -.45], [.58, .1], [.42, .8], [.08, 1.18], [-.28, 1.0], [-.5, .5]].map(([u, v]) => S(c(u * e, base(u) + (v < 0 ? v * up0 : v * lo0) * e + y)));
    s += fp(smooth(ring(1.24, .012)), M.clayS) + fp(smooth(ring(1.1, .01)), mix(M.clayS, M.clayD, .85));
    if (shut > .02) { s += `<g opacity="${R1(sm(.0, .8, shut))}">` + fp(smooth(ring(1.02, .0)), M.clay) + fp(smooth([[-.45, .3], [-.1, .75], [.3, .7], [.52, .05], [.42, .9], [.05, 1.22], [-.35, .9]].map(([u, v]) => S(c(u, base(u) + v * lo0)))), M.clayS) + brush([[-.24, -.5], [.02, -.72], [.26, -.55]].map(([u, v]) => S(c(u, v * up0))), [.004, .018, .004].map((v) => v * k), M.clayL) + `</g>`;
      if (shut > .6) s += brush([[-.36, .035], [-.1, .05], [.16, .046], [.38, .012]].map(([u, v]) => S(c(u, v))), [.001, .0055, .0055, .001].map((v) => v * k), M.clayD, .8); }   // only a seam in the clay where the eye was
  } else {
    s += fp(smooth([[-.5, .3], [-.2, .95], [.2, 1.05], [.55, .1], [.46, 1.0], [.1, 1.62], [-.32, 1.35]].map(([u, v]) => S(c(u, base(u) + v * lo0 * lerp(1, .72, q.prof))))), M.clayS, lerp(.75, .4, q.prof));
    s += brush(U.slice(1).map(([u, v], i) => { const g = c(u * 1.02, base(u) + v * up * lerp(1, .55, shut) - .03), pz = P1U[i + 1], pr1 = sd < 0 ? q.prof : 0; return S([lerp(g[0], cx + pz[0] - .012, pr1), lerp(g[1], cy + pz[1] - .036, pr1)]); }), [.002, .007, .009, .008, .002].map((v) => v * k), mix(M.clayS, M.clayD, .55));
  }
  if (op > .04) {
    const [lx0, ly0] = q.look, lx = (lx0 * q.cr + ly0 * q.sr) * q.s + X.lx, ly = -lx0 * q.sr + ly0 * q.cr + X.ly;   // screen look -> the head's own frame
    s += `<clipPath id="${id}"><path d="${D}"/></clipPath>`;
    if (old) {
      const el = (u, v, rx, ry, col, o = 1) => { const p = S(c(u, v)); return `<ellipse cx="${R1(p[0])}" cy="${R1(p[1])}" rx="${R1(rx * k)}" ry="${R1(ry * k)}" transform="rotate(${R1(Math.atan2(q.sr, q.cr) / D2R)} ${R1(p[0])} ${R1(p[1])})" fill="${col}"${o < 1 ? ` opacity="${Math.round(o * 100) / 100}"` : ""}/>`; }, live = 1 - out;
      s += fp(D, E.ink) + `<g clip-path="url(#${id})">`;
      const yb = .008 - tl * .5, rx = w * .46, ry = .087; s += el(.0, yb, rx, ry, mix(mix(E.eyeSick, M.clayD, .42), M.hole, out)) + el(.02, yb - .003, rx * .84, ry * .84, mix(E.eyeSick, M.hole, out * .97)) + el(-.1, yb - .012, rx * .5, ry * .46, mix(mix(E.eyeSick, E.glint, .35), M.hole, out), .8);
      const px = lx * .24, py = yb - .004 + ly * .032, r = .0138 * X.pup; if (live > .02) s += el(px, py, r * 1.75 * lerp(.6, 1, sq), r * 1.75, mix(E.eyeSick, M.clayD, .45), .75 * live) + el(px, py, r * lerp(.6, 1, sq), r, E.pupil, live) + (small ? "" : el(px - .16 * q.s * sd * 1, py - .03, .009 * sq, .011, E.glint, live)); if (out > .3) s += el(px, py, .012 * (1 - .55 * out), .012 * (1 - .55 * out), E.coldLight, 1);
      s += `</g>`;
    } else {
      s += fp(D, mix(M.white, M.clayL, .3)) + `<g clip-path="url(#${id})">` + fp(curveT(Up.concat(Up.slice().reverse().map(([x, y]) => [x, y + .02])).map((p) => S(p)), [0, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0]), M.clayS, .8);
      const el = (u, v, r, col, o = 1, e = 1) => { const p = S([cx + u * w, cy + v]); return `<ellipse cx="${R1(p[0])}" cy="${R1(p[1])}" rx="${R1(r * k * lerp(.5, 1, sq) * e)}" ry="${R1(r * k)}" transform="rotate(${R1(Math.atan2(q.sr, q.cr) / D2R)} ${R1(p[0])} ${R1(p[1])})" fill="${col}"${o < 1 ? ` opacity="${o}"` : ""}/>`; }, ix = clamp(lx, -1, 1) * lerp(.25, .46, q.prof), iy = -.008 + clamp(ly, -1, 1) * lerp(.026, .012, q.prof), ir = lerp(.0475, .041, q.prof), ic = mix(M.needle, M.clayS, .42);
      s += el(ix, iy, ir, E.ink) + el(ix, iy + .002, ir * .84, ic) + el(ix, iy - .016, ir * .7, mix(ic, E.ink, .55)) + el(ix, iy + .024, ir * .42, mix(ic, M.clayL, .45), .8, 1.3) + el(ix, iy, ir * .4 * X.pup, E.pupil) + el(ix - .07, iy - .02, .0115, E.glint) + (small ? "" : el(ix + .06, iy + .022, .0055, E.glint, .8)) + `</g>`;
    }
  }
  if (!(old && shut > .6)) {   // the rims
    s += brush(Lo.map((p) => S(p)), [.012, .008, .0075, .007, .006, .004].map((v) => v * k * (old ? 1.25 : 1)), E.ink);
    const e = Up[5], La = old ? [...Up, [e[0] + sd * .01, e[1] - .012]] : [...Up.slice(0, 5), [e[0] - sd * .002, e[1] - .006], [e[0] + sd * .02 * sq, e[1] - .02]];
    s += brush(La.map((p) => S(p)), (old ? [.012, .018, .023, .024, .021, .016, .003] : [.007, .024, .033, .035, .033, .024, .002]).map((v) => v * k * (small ? 1.15 : 1)), E.ink);
  }
  return s;
}
