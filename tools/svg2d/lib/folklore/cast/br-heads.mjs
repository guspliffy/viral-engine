// The bowl of rings: THE HEADS. Caterina 42 and the bride 23 (one face function: the same woman), Matteo at every age (one face function, age is a number), the friar, the baker's son. P1, 27 Dec 2026.
// ============================== USAGE ==============================
//   import { head, BR_EXPR, blinkAt } from "./folklore/cast/br-heads.mjs";      per frame BR.resetIds(); BR.mood(..) first
//   head({ who, x, y, k, yaw, pitch, roll, expr, look, talk, blink, tear, t, seed, light, rim, past, ... }) -> { back, front, at }      draw: back, body, front
//   who: "caterina" | "bride" | "matteo" | "young" | "friar" | "baker"
//   x, y = head centre (px), k = px per head height (crown to chin). yaw + = faces screen right, -90..90 and 130..180 from behind. pitch + = looks down (-26..26). roll + = clockwise (loose hair keeps hanging down).
//   expr: a name | { from, to, u } (a blend: ALWAYS for a change) | { name, ...fields of B0 }.  Everybody may use every name; made for:
//     caterina run listen shock plead fierce tender tired dread tempted | bride kind | matteo happy refuse lost sees asleep sleepTalk pain | friar urgent despair resigned | baker bliss | young warm | all calm
//   look [x, y] SCREEN directions -1..1; talk 0..1 opens the mouth of every expression; blink 0..1; tear 0..1 (.3 stands in the eye, from .8 on drop after drop)
//   caterina: wet 0..1 (drops that run, hair stuck to the face), undone 0..1 (at home: plaits loosened)
//   bride: dark 0..1 = face black in shadow, only the smile; hairLen, veilLen = how far hair and veil fall, hh under the head centre (1.75, 2.4; 0 = none); veil: false, flowers: false
//   matteo: age 0..1 (BP.STATE.ageWhat; -0.x is not used, "young" is his 24); white 0..1 = the hair whitens lock by lock from the brow over the crown to the back, behind a stroking hand.     friar, baker: white 0..1
//   light: 1 | -1 = the light stands at screen right / left; rim: a colour = hard light edge on the side away from it;   past(t) -> { x, y, roll } = the head earlier (loose hair lags)
//   at = { crown, chin, mouth, eyeL, eyeR (screen left / right), nose, neckTop, ear, neckL, neckR, spot, scar, hair (the top lock under a stroking hand) } screen px
//   skinOf(who, age) -> { f, s, l } = the skin of neck and hands.     Weight: 45-80 KB
// ===================================================================
import * as BR from "../../legend-br-look.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = BR, D2R = Math.PI / 180, R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], wrap = (v) => ((v + 540) % 360 + 360) % 360 - 180;
// ---------- the pen ----------
export function curve(pts, corners = [], closed = true) {   // Catmull-Rom with real corners, relative steps
  const N = pts.length, C = new Set(corners), at = (i) => pts[(i + N) % N]; let cx = R1(pts[0][0]), cy = R1(pts[0][1]), d = `M${cx} ${cy}`; const f = (...v) => v.map(R1).map((q, i) => { const z = String(q).replace(/^(-?)0\./, "$1."); return (i && z[0] !== "-" ? " " : "") + z; }).join("");
  const tan = (i, side) => { const z = at(i), open = !closed && (i === 0 || i === N - 1); if (C.has(i) || open) { const q = at(i + side); return [(q[0] - z[0]) * side, (q[1] - z[1]) * side]; } const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2]; };
  for (let i = 0; i < (closed ? N : N - 1); i++) { const p = at(i), q = at(i + 1), a = tan(i, 1), b = tan((i + 1) % N, -1), L = Math.hypot(q[0] - p[0], q[1] - p[1]), cap = (v) => { const l = Math.hypot(v[0], v[1]) || 1, s = Math.min(1, L * 1.25 / l) / 3; return [v[0] * s, v[1] * s]; }, A = cap(a), B = cap(b), ex = R1(q[0]), ey = R1(q[1]); d += "c" + f(p[0] + A[0] - cx, p[1] + A[1] - cy, q[0] - B[0] - cx, q[1] - B[1] - cy, ex - cx, ey - cy); cx = ex; cy = ey; }
  return d + (closed ? "z" : "");
}
const op1 = (o) => (o < 1 ? ` opacity="${Math.round(o * 100) / 100}"` : "");
export const fillP = (d, c, op = 1) => (op <= .01 || !d ? "" : `<path d="${d}" fill="${c}"${op1(op)}/>`), oval = (x, y, rx, ry, c, op = 1) => (op <= .01 ? "" : `<ellipse cx="${R1(x)}" cy="${R1(y)}" rx="${R1(rx)}" ry="${R1(ry)}" fill="${c}"${op1(op)}/>`);
const nrm = (P, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
export const brushD = (P, ws) => { const N = P.length, A = [], B = []; for (let i = 0; i < N; i++) { const n = nrm(P, i), w = ws[i] / 2; A.push([P[i][0] + n[0] * w, P[i][1] + n[1] * w]); B.push([P[i][0] - n[0] * w, P[i][1] - n[1] * w]); } return curve([...A, ...B.reverse()], [0, N - 1, N, 2 * N - 1]); };
export const brush = (P, ws, col, op = 1) => (Math.max(...ws) < .4 ? "" : fillP(brushD(P, ws), col, op));
const thinD = (P, w) => brushD(P, P.map((_, i) => (i === 0 || i === P.length - 1 ? .1 : 1) * w)), thin = (P, w, col, op) => (w < .4 ? "" : fillP(thinD(P, w), col, op));
const clip = (d, inner) => { if (!inner) return ""; const id = uid("h"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
export const blinkAt = (t, seed = 0, every = 3.4) => { const u = ((t + hash(seed) * every) % every + every) % every; return u < .06 ? u / .06 : u < .1 ? 1 : u < .2 ? 1 - (u - .1) / .1 : 0; };

// ---------- key drawings, hh, origin = head centre, crown -.5, chin .5, at yaw 0, 40, 85, 130, 180 ----------
const YAWS = [0, 40, 85, 130, 180];
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])), G = (p, q) => (Array.isArray(p) ? p.map((v, j) => G(v, q[j])) : lerp(p, q, u)); return G(T[i], T[i + 1] ?? T[i]); };
// skin: 0 top far 1 forehead 2 brow 3 eye 4 cheekbone 5 under the nose 6 upper lip 7 mouth 8 lower lip 9 chin front 10 chin 11 jaw 12 jaw corner 13 before the ear 14 temple 15 top near
const face = (H) => H.concat([[-H[9][0], H[9][1]], [-H[7][0], H[7][1]], [-H[4][0], H[4][1]], [-H[2][0], H[2][1]], [-H[0][0], H[0][1]]]);
const backs = (w) => [[[.3, -.36], [.36, -.2], [.375, -.06], [.375, .04], [.385, .11], [.38, .19], [.365, .26], [.345, .32], [.31, .38], [.265, .44], [.2, .46], [.13, .42], [.1, .34], [.1, .2], [.14, 0], [.2, -.36]], [[.28, -.36], [.32, -.2], [.33, -.06], [.33, .04], [.33, .11], [.32, .19], [.31, .24], [.3, .27], [.29, .29], [.28, .3], [.27, .3], [.26, .29], [.25, .26], [.24, .2], [.24, 0], [.24, -.3]]].map((T) => T.map(([x, y]) => [x * w, y]));
const WOMAN = {
  skin: [face([[.2, -.42], [.286, -.26], [.312, -.1], [.309, .0], [.315, .085], [.303, .175], [.272, .262], [.224, .345], [.155, .425], [.08, .484], [0, .5]]),
    [[.27, -.38], [.342, -.26], [.352, -.12], [.333, -.015], [.352, .075], [.342, .165], [.322, .25], [.294, .325], [.26, .4], [.198, .47], [.108, .5], [-.022, .44], [-.13, .33], [-.198, .15], [-.19, -.06], [-.05, -.43]],
    [[.25, -.4], [.33, -.29], [.358, -.14], [.338, -.03], [.336, .08], [.338, .19], [.36, .252], [.338, .3], [.347, .35], [.33, .435], [.245, .496], [.11, .44], [.005, .34], [-.056, .17], [-.036, -.05], [.06, -.43]], ...backs(.94)],
  eyeN: [[-.154, -.012, .19, .112, 0], [.07, -.012, .175, .115, 0], [.226, -.012, .108, .108, 1], [.34, -.02, .04, .1, 1], [.34, -.02, .03, .1, 1]], eyeF: [[.154, -.012, .19, .112, 0], [.285, -.014, .11, .11, 0], [.35, -.012, .03, .1, 0], [.34, -.02, .03, .1, 1], [.34, -.02, .03, .1, 1]],
  nose: [[[-.03, -.1], [-.026, .05], [-.046, .165], [-.04, .2], [0, .214], [.04, .2], [.046, .165], [.026, .05], [.032, -.1]], [[.13, -.08], [.146, .06], [.158, .158], [.17, .202], [.226, .217], [.292, .203], [.312, .162], [.254, .045], [.21, -.1]], [[.318, -.02], [.312, .09], [.302, .158], [.314, .2], [.37, .213], [.436, .2], [.462, .152], [.418, .04], [.356, -.1]], Array(9).fill([.38, .1]), Array(9).fill([.33, .1])],
  mid: [0, .205, .33, .36, .3], mouth: [[0, .318, .104, .104], [.205, .318, .098, .068], [.326, .302, .086, .012], [.36, .3, .02, .01], [.3, .3, .02, .01]], lips: [.022, .034],
  ear: [[-.318, .03, .95], [-.205, .04, 1.05], [-.045, .035, 1.1], [.15, .04, 1.0], [.345, .04, .85]], earR: .085, browY: -.122, brow: { o: [-.122, .034], m: [-.036, -.024], i: [.086, .012], w: .034 }, irisR: .049, lash: .021, neckW: .115, RF: .335,
};
const MAN = {
  skin: [face([[.2, -.42], [.298, -.27], [.328, -.1], [.322, .0], [.33, .08], [.324, .17], [.304, .265], [.268, .35], [.2, .43], [.11, .488], [0, .505]]),
    [[.27, -.385], [.35, -.27], [.372, -.13], [.342, -.02], [.362, .07], [.352, .16], [.336, .25], [.32, .325], [.292, .405], [.232, .476], [.12, .508], [-.04, .455], [-.16, .35], [-.21, .16], [-.2, -.06], [-.05, -.43]],
    [[.25, -.41], [.33, -.3], [.374, -.145], [.344, -.045], [.34, .07], [.344, .175], [.365, .24], [.342, .295], [.352, .35], [.345, .445], [.25, .503], [.09, .455], [-.03, .36], [-.07, .17], [-.046, -.05], [.06, -.43]], ...backs(1)],
  eyeN: [[-.156, -.03, .172, .092, 0], [.066, -.03, .16, .094, 0], [.226, -.03, .098, .09, 1], [.34, -.03, .04, .09, 1], [.34, -.03, .03, .09, 1]], eyeF: [[.156, -.03, .172, .092, 0], [.29, -.032, .1, .09, 0], [.352, -.03, .03, .09, 0], [.34, -.03, .03, .09, 1], [.34, -.03, .03, .09, 1]],
  // crooked: the bridge was broken once, it steps to his left and comes back
  nose: [[[-.036, -.12], [-.02, .0], [-.066, .138], [-.056, .18], [-.006, .2], [.05, .184], [.058, .138], [.062, -.002], [.026, -.12]], [[.13, -.1], [.15, .03], [.142, .138], [.152, .184], [.218, .203], [.29, .19], [.318, .142], [.284, -.004], [.206, -.12]], [[.318, -.04], [.31, .07], [.292, .14], [.302, .184], [.366, .2], [.446, .188], [.474, .136], [.448, .0], [.366, -.115]], Array(9).fill([.38, .1]), Array(9).fill([.33, .1])],
  mid: [0, .21, .335, .36, .3], mouth: [[0, .312, .108, .108], [.21, .312, .1, .07], [.33, .296, .088, .012], [.36, .3, .02, .01], [.3, .3, .02, .01]], lips: [.017, .03],
  ear: [[-.336, .0, 1.05], [-.215, .01, 1.18], [-.05, .005, 1.22], [.15, .01, 1.1], [.36, .01, .95]], earR: .092, browY: -.112, brow: { o: [-.128, .022], m: [-.03, -.02], i: [.094, .008], w: .052 }, irisR: .045, lash: .019, neckW: .15, RF: .345,
};
const NW = [[0, 0, 0, .35, .85, 1, 1, 1, .5], [0, 0, 0, .45, .85, 1, 1, .95, .55], [0, 0, .5, .8, .95, 1, 1, 1, .9]];
// ---------- who they are
const spread = (A) => clamp(4 * A * (1 - A)), BASE_V = [[0, .0], [.3, .42], [.5, .62], [.75, .92], [1, 1]];
const tab = (T, v) => { let i = 0; while (i < T.length - 2 && v > T[i + 1][0]) i++; return lerp(T[i][1], T[i + 1][1], clamp((v - T[i][0]) / (T[i + 1][0] - T[i][0]))); };
const tone = (v) => { const a = [M.dark, M.darkS, M.darkL], b = [M.grey, M.greyS, M.greyL], c = [M.hoar, M.hoarS, M.hoarL], z = clamp(v), m = z < .5 ? a.map((q, i) => mix(q, b[i], z * 2)) : b.map((q, i) => mix(q, c[i], z * 2 - 1)); return { f: m[0], d: m[1], l: m[2] }; };
function cast(o) {
  const who = o.who ?? "caterina"; if (who === "caterina" || who === "bride") return { who, G: WOMAN, woman: true, old: who === "bride" ? 0 : .3, A: 0, ear: 1, sk: 0 };
  if (who === "matteo") { const A = clamp(o.age ?? 0); return { who, G: MAN, A, old: .22 + .78 * A, beard: 1, scar: 1, hollow: sm(.35, 1, A), sk: sm(.25, 1, A), ear: 1 + .18 * A, spots: sm(.5, .95, A), droop: .5 * A }; }
  if (who === "young") return { who, G: MAN, A: 0, old: 0, scar: 1, stubble: 1, hollow: 0, sk: 0, ear: .96, spots: 0 };
  if (who === "friar") return { who, G: MAN, A: .7, old: .72, hollow: .85, sk: .55, ear: 1.16, spots: .15, thinJaw: 1, straight: 1, wide: 1.16, droop: .1 };
  if (who === "baker") return { who, G: MAN, A: 1, old: 1.1, hollow: .8, sk: 1, ear: 1.42, spots: 1, gums: 1, straight: 1, droop: .45, big: 1 };
  throw new Error(`br-heads: no person "${who}" (caterina bride matteo young friar baker)`);
}
const tones = (sk) => ({ f: mix(mix(M.skin, M.skinL, .3), M.oldskin, sk), s: mix(M.skinS, M.oldskinS, sk), l: mix(M.skinL, M.oldskinL, sk) });
export const skinOf = (who, age = 0) => tones(cast({ who, age }).sk);
// ---------- expressions. open = upper lid, low = lower lid up, bi bo ba = brow inner / outer / arch up, kn = brows together, mo = mouth open, ms = smile, mw = width, mr = round, shut = lids closed, press = lips pressed, bl = blush, te = teeth, red = red rims, cheek = cheeks up, tr = trembles, hold = 1: hardly blinks ----------
export const B0 = { open: .9, low: 0, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .1, mw: .92, mr: 0, my: 0, shut: 0, press: 0, bl: .5, te: 0, tr: 0, iris: 1, tear: 0, cheek: 0, red: 0, hold: 0 };
export const BR_EXPR = {
  calm: {}, run: { open: 1.1, bi: .034, kn: .35, mo: .06, ms: -.1, mw: .84, mr: .35, te: .6, bl: 1 }, listen: { open: 1.12, low: -.03, bi: .022, bo: .008, mo: .014, ms: -.05, mw: .8, iris: .95, hold: .6 },
  shock: { open: 1.36, low: -.12, bi: .05, bo: .004, ba: .014, mo: .07, mr: .45, ms: -.2, mw: .84, iris: .8, bl: .2, hold: 1 }, plead: { open: 1.02, low: .06, bi: .07, bo: -.018, kn: .3, mo: .036, ms: -.3, mw: .86, te: .5, tear: .7, red: .4, bl: .7 },
  fierce: { open: .84, low: .2, bi: -.03, bo: .016, kn: 1, mo: .026, ms: -.35, mw: .94, te: 1, bl: .8 }, tender: { open: .74, low: .16, bi: .034, bo: -.01, ms: .5, mw: .96, tear: .3, red: .25, bl: .8, cheek: .15 },
  tired: { open: .62, low: .06, bi: .024, bo: -.018, ms: -.25, mw: .86, bl: .3 }, dread: { open: 1.26, low: -.06, bi: .056, bo: -.008, kn: .35, ms: -.45, mw: .8, press: .5, iris: .82, bl: .15, tr: .3, hold: .7 },
  tempted: { open: .94, low: .05, bi: .042, bo: -.006, mo: .02, ms: .16, mw: .86, mr: .2, tear: .32, red: .3, bl: .85, iris: 1.08, hold: .5 }, kind: { open: .86, low: .1, bi: .01, bo: .002, ms: .72, mw: 1.06, bl: 1, cheek: .2, hold: 1 },
  happy: { open: .84, low: .26, bi: .024, bo: .004, ba: .014, mo: .042, ms: 1, mw: 1.16, te: .9, bl: 1, cheek: .7 }, refuse: { open: .78, low: .18, bi: -.024, bo: .008, kn: .9, ms: -.5, mw: .84, press: .8, bl: .7 },
  lost: { open: .96, low: .02, bi: .034, bo: -.012, ms: -.02, mo: .014, mw: .8, iris: .94, bl: .3, hold: .5 }, sees: { open: 1.06, low: .06, bi: .064, bo: -.014, kn: .2, mo: .022, ms: -.08, mw: .84, tear: .55, red: .5, bl: .5, hold: .4 },
  asleep: { shut: 1, bi: .014, bo: -.01, ms: -.05, mw: .84, bl: .4 }, sleepTalk: { shut: 1, bi: .026, bo: -.008, mo: .026, ms: .1, mw: .8, mr: .2, bl: .4 }, pain: { open: .5, low: .4, shut: .45, bi: .03, bo: -.004, kn: 1, mo: .036, ms: -.55, mw: 1, te: 1, bl: .5 },
  urgent: { open: 1.22, low: -.05, bi: .05, bo: -.004, kn: .5, mo: .05, ms: -.25, mw: .86, te: .6, iris: .84, hold: .5 }, despair: { open: 1.16, low: .04, bi: .078, bo: -.024, kn: .4, mo: .055, ms: -.65, mw: .92, te: .5, tear: .75, red: .5, iris: .86, hold: .4 }, resigned: { open: .62, low: .1, bi: .05, bo: -.028, ms: -.35, mw: .84, press: .2, tear: .3, red: .3 },
  bliss: { open: .56, low: .42, bi: .026, bo: -.004, ba: .02, mo: .05, ms: 1.05, mw: 1.12, bl: 1, cheek: 1 }, warm: { open: .92, low: .0, bi: .004, bo: .004, ms: .85, mw: 1.08, bl: .7, hold: 1 },
};
const named = (n) => { if (!BR_EXPR[n]) throw new Error(`br-heads: no expr "${n}" (have ${Object.keys(BR_EXPR).join(", ")})`); return { ...B0, ...BR_EXPR[n] }; };
export const expression = (q) => { if (q == null) return named("calm"); if (typeof q === "string") return named(q); if (q.from !== undefined) { const a = expression(q.from), b = expression(q.to), o = {}; for (const z in B0) o[z] = lerp(a[z], b[z], clamp(q.u ?? 0)); return o; } return { ...named(q.name ?? "calm"), ...q }; };

// ===================================================================
export function head(o) {
  const c = cast(o), G = c.G, k = o.k ?? 300, t = o.t ?? 0, seed = o.seed ?? 1, X = expression(o.expr), talk = clamp(o.talk ?? 0), small = k < 150, big = k > 400, lt = (o.light ?? 1) >= 0 ? 1 : -1, rim = o.rim ?? null, dark = c.who === "bride" ? clamp(o.dark ?? 0) : 0;
  const sk0 = tones(c.sk), C = { ...sk0, lip: c.woman ? M.lip : mix(M.lip, sk0.s, .5), blush: M.blush, line: mix(sk0.s, INK, .55), white: M.white, whiteS: mix(sk0.s, M.white, .45), iris: M.iris, mouth: M.mouth };
  const yaw = wrap(o.yaw ?? 0), s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = clamp(o.pitch ?? 0, -30, 30), roll = (o.roll ?? 0) + (X.tr ? Math.sin(t * 43 + seed) * .3 * X.tr : 0), cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R) * .85, front = Math.max(0, Math.cos(a * D2R)), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R);
  const scr = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k], P = ([x, y], z = 0) => scr(x * s, y + sp * z), P3 = (Xx, Y, Z) => { const x = Xx * cy + Z * sy, z = -Xx * sy + Z * cy, p = scr(x, Y + sp * z); p.push(z); return p; };
  const zf = (y) => .36 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * front) + .04, Pf = (p) => P(p, zf(p[1])), K = (q) => keyed(G[q], a), lw = Math.max(3.5, .022 * k * lerp(1, .72, clamp((k - 350) / 400))), li = Math.max(1.5, .55 * lw), at = {};
  const lag = o.past ? clamp((o.past(t - .1).x - o.past(t).x) / k * .8, -.16, .16) + clamp(((o.past(t - .1).roll ?? 0) - (o.past(t).roll ?? 0)) * .012, -.1, .1) : (o.fly ?? 0), sway = Math.sin(t * 1.7 + seed) * .006;
  // the middle of the face, and a place on it: phi deg off the middle (+ = far side), y, b = how far it stands off
  const mx0 = keyed(G.mid, a), RF = G.RF, tap = (y) => (y < .2 ? 1 : lerp(1, .42, clamp((y - .2) / .32) ** 1.7)), FM = (phi, y, b = 0) => { const f = clamp(phi + a, -96, 96) * D2R, r = RF * tap(y); return [mx0 + r * (1 + b) * Math.sin(f) - r * Math.sin(a * D2R), y]; }, seenF = (phi) => Math.cos(clamp(phi + a, -180, 180) * D2R), LEFT = s;   // his / her own left side = + for faces toward us: phi * s
  // ---- skin ----
  const jaw = talk * .03 + X.mo * .36, mod = ([x, y], i) => { let X1 = x, Y1 = y; const low = sm(.05, .4, y), side = 1 - sm(20, 85, a) * .8; if (c.hollow) X1 -= Math.sign(x || 1) * .026 * c.hollow * Math.exp(-(((y - .2) / .11) ** 2)) * (a > 60 && i < 9 ? 0 : 1); if (c.thinJaw) X1 *= lerp(1, .9 + .1 * (1 - side), low); if (c.big) { Y1 = y > .22 ? .22 + (y - .22) * .86 : y; X1 *= lerp(1, .96, low); } if (c.woman && c.who === "caterina") X1 -= Math.sign(x || 1) * .006 * Math.exp(-(((y - .22) / .1) ** 2)); if (c.who === "young") X1 *= lerp(1, .985, low); return [X1, Y1]; };
  const sk = K("skin").map(mod); for (const [i, w] of [[7, .15], [8, a < 20 ? .4 : .5], [9, .95], [10, 1], [11, lerp(.95, .8, sm(0, 40, a))], [12, lerp(.2, .3, sm(0, 40, a))]]) sk[i][1] += jaw * w;
  const skz = [.34, .28, .16, .14, .13, .13, .14, .15, .16, .18, .22, .26, .2, .1, .02, .28], skP = sk.map((p, i) => P(p, skz[i] * (a > 100 ? .4 : 1))), skD = curve(skP, [0, 15]), showSkin = a < 146;
  // one form: ink round it, the shade, the light tone pushed toward the lamp, what lies on it
  const form = (d, f, sh, w = .05, inner = "", ow = lw) => { const id = uid("s"); return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${sh}"${ow ? ` stroke="${INK}" stroke-width="${R1(ow * 2)}" stroke-linejoin="round"` : ""}/><g clip-path="url(#${id}c)">${rim ? `<use href="#${id}" fill="${rim}"/><use href="#${id}" x="${R1(.022 * k * lt)}" y="${R1(-.006 * k)}" fill="${sh}"/>` : ""}<use href="#${id}" x="${R1(w * k * lt)}" y="${R1(-w * .45 * k)}" fill="${f}"/>${inner}</g>`; };
  // ---- ears ----
  const ear = (far) => {
    if (far && a > 26 && a < 140) return ""; const [e0, ey, es] = K("ear"), ex = far ? (a < 90 ? lerp(-e0, .36, sm(0, 40, a)) : -e0) : e0, r = G.earR * es * c.ear * (far ? 1 - .5 * sm(4, 26, a) * (a < 90 ? 1 : 0) : 1), q = (a > 100 ? -1 : 1) * (far ? 1 : -1), yy = ey + (c.ear - 1) * .05, Q = ([x, y]) => P([ex + q * x * r * .74, yy + y * r], -.05); if (!far) at.ear = P([ex, yy], -.05);
    const D = curve([[-.55, -.55], [0, -1.02], [.62, -.92], [1, -.3], [.8, .38], [.36, .9], [.1, 1.16], [-.3, 1.0], [-.6, .4]].map(Q)), warm = mix(C.f, C.blush, .22);
    return form(D, warm, mix(C.f, C.s, .75), .02, fillP(curve([[-.6, -.35], [0, -.66], [.52, -.54], [.6, 0], [.3, .42], [0, .6], [-.5, .7]].map(Q)), mix(C.s, C.blush, .25), .85) + (small ? "" : brush([[.6, -.4], [.16, -.62], [-.2, -.3], [.16, .02], [0, .44]].map(Q), [.2, 1, 1, .8, .1].map((v) => v * li * 1.1), C.line)));
  };
  // ---- the shell the hair lies on ----
  const h = { rx: c.woman ? .392 : .4, rz: .445, zc: -.05, yc: -.02, ry: .5 }, at3 = (th, y, out = 0) => { const q = (y < h.yc ? Math.sqrt(Math.max(0, 1 - ((h.yc - y) / h.ry) ** 2)) : 1 - .26 * ((y - h.yc) / .4) ** 2) + out, b = th * D2R; return P3(h.rx * q * Math.sin(b), y - (y < h.yc ? out * h.ry * ((h.yc - y) / h.ry) ** 2 : 0), h.zc + h.rz * q * Math.cos(b)); }, tR = Math.atan2(h.rx * cy, h.rz * sy) / D2R, up = h.yc - h.ry;
  const capOf = (hemF, d = 0) => { const side = (th) => { const y1 = hemF(th); return Array.from({ length: 7 }, (_, i) => at3(th, lerp(y1, up, Math.sin(i / 7 * Math.PI / 2)), d)); }, hl = []; for (let j = 0; j <= 18; j++) { const th = lerp(tR - 180, tR, j / 18); hl.push(at3(th, hemF(th), d)); } return curve([...hl, ...side(tR).slice(1), at3(0, up, d), ...side(tR - 180).slice(1).reverse()], [0, 18]); };
  const hemOf = (T) => (th) => tabS(T, Math.abs(wrap(th)));
  at.crown = at3(0, up); at.hair = at3(c.woman ? 0 : 20 * s, up + .02);
  const hang = (p0, p, u) => { const r = -(o.roll ?? 0) * D2R * .8 * u, dx = p[0] - p0[0], dy = p[1] - p0[1], co = Math.cos(r), n = Math.sin(r); return [p0[0] + dx * co - dy * n, p0[1] + dx * n + dy * co, p[2]]; };
  // one lock of hair: a band along points P, ink round it, one dark and one light line in it. ws = half widths px. returns { ink, art }
  const lock = (L, ws, col, q = {}) => {
    const N = L.length, A = [], B = []; for (let i = 0; i < N; i++) { const n = nrm(L, i); A.push([L[i][0] + n[0] * ws[i], L[i][1] + n[1] * ws[i]]); B.push([L[i][0] - n[0] * ws[i], L[i][1] - n[1] * ws[i]]); }
    const id = uid("l"), g = nrm(L, N >> 1)[0] * lt >= 0 ? 1 : -1, W = Math.max(...ws), off = (e, i0, i1) => L.slice(i0, i1).map((p, j) => { const n = nrm(L, j + i0); return [p[0] + n[0] * ws[j + i0] * e, p[1] + n[1] * ws[j + i0] * e]; });
    let ar = `<use href="#${id}" fill="${col.f}" stroke="${INK}" stroke-width="${R1(lw * (q.in ?? .62))}" stroke-linejoin="round"/>`; if (!small || W > 6) ar += fillP(thinD(off(-.5 * g, 0, N - 1), W * .62), col.d, .9) + (q.noL ? "" : fillP(thinD(off(.46 * g, 1, N - 1).length > 2 ? off(.46 * g, 1, N - 1) : off(.46 * g, 0, N), W * .3), col.l, .85)) + (big && !q.plain ? fillP(thinD(off(.05 * g, 0, N - 1), li * .5), mix(col.d, INK, .5)) : "");
    return { ink: `<path id="${id}" d="${curve([...A, ...B.reverse()], q.round ? [] : [N - 1, N])}"/>`, art: ar };
  };
  const pile = (L, ow = lw) => (L.length ? `<g fill="${INK}" stroke="${INK}" stroke-width="${R1(ow * 1.9)}" stroke-linejoin="round">${L.map((q) => q.ink).join("")}</g>${L.map((q) => q.art).join("")}` : "");
  const env = { o, c, C, k, t, seed, a, s, lt, lw, li, small, big, P, P3, Pf, FM, seenF, at3, h, up, tR, hang, lock, pile, form, capOf, hemOf, lag, sway, at, scr, X, talk, jaw, cy, sy, front, mx0, LEFT, clipSkin: skD, G, look: [(o.look?.[0] ?? 0) * s, o.look?.[1] ?? 0], blink: clamp(Math.max(o.blink ?? 0, X.shut)), rim };
  const H = c.woman ? sisterHair(env) : c.who === "friar" || c.who === "baker" ? fringe(env) : manHair(env);
  // ---- the face ----
  let f = "", over = "";
  if (showSkin) {
    const Ke = (key) => { const e = K(key).slice(); if (key === "eyeF") e[0] += .11 * sm(54, 78, a); if (c.wide) { e[2] *= 1.0; e[3] *= c.wide; } return e; }, mc = K("mouth"), nb = K("nose").map(([x, y], i) => { const g = c.big ? 1.12 : 1 + .05 * c.sk; let X1 = x, Y1 = y; if (c.straight && (i === 7 || i === 1)) { const u = .52, z = K("nose"); X1 = lerp(z[i === 7 ? 8 : 0][0], z[i === 7 ? 6 : 2][0], u) + (a > 60 && i === 7 ? .012 : 0); } if (i > 1 && i < 7) { Y1 = y + .016 * c.sk + (c.big ? .012 : 0); X1 = mx0 + (x - mx0) * g; } return [X1, Y1]; });
    if (c.big) { mc[1] = .3; } mc[1] += .01 * (c.woman ? 0 : 1);
    let ins = ""; const W2 = (T, w, op = 1, col = C.line) => thin(T.map(([p, y]) => Pf(FM(p, y))), li * w, col, op);
    // hard shade under the hair and down the side away from the lamp, then blush
    ins += H.shade ?? "";
    ins += fillP(curve([[-.5, -.4], [-.38, -.4], [-.335, -.15], [-.3, .02], [-.27, .17], [-.2, .31], [-.12, .42], [0, .6], [-.5, .6]].map(([x, y]) => (lt > 0 ? P([lerp(x, x * .52, sm(0, 85, a)) + (a > 20 ? -.0 : 0), y]) : P([mx0 + lerp(-x, -x * .42, sm(0, 85, a)) * (a > 20 ? .72 : 1), y])))), C.s, .55 * (s > 0 === true || lt ? 1 : 1));
    if (X.bl > 0) for (const g of [-1, 1]) if (seenF(g * 34) > .12) { const p = Pf(FM(g * 34, .1)); ins += oval(p[0], p[1], .07 * k * Math.max(.4, seenF(g * 34)), .048 * k, C.blush, (c.woman ? .42 : .3) * X.bl * (1 - .5 * c.sk)) ; }
    if (c.hollow > .02) for (const g of [-1, 1]) if (seenF(g * 48) > .1) ins += fillP(curve([[62, .02], [50, .1], [36, .2], [32, .3], [44, .32], [58, .22], [70, .1]].map(([p, y]) => Pf(FM(g * p, y)))), C.s, .6 * c.hollow);
    if (c.stubble) ins += stubble(env);
    ins += wrinkles(env, W2);
    // beauty spot, scar
    const [nN, nF] = [Ke("eyeN"), Ke("eyeF")]; let br = brow([nN[0], nN[1], nN[2]], -1, env) + (a < 76 ? brow([nF[0], nF[1], nF[2]], 1, env) : ""), eyes = eye(nN, -1, env) + (a < 72 ? eye(nF, 1, env) : "");
    if (c.woman) { const p = Pf(FM(LEFT * 31, .098)), v = seenF(LEFT * 31); at.spot = p; if (v > .06) { const r = .0135 * k; over += oval(p[0], p[1], Math.max(2, r * (.45 + .55 * v)), Math.max(2.4, r), M.spot); } }
    if (c.scar) { const q = -LEFT, v = seenF(q * 26); at.scar = Pf(FM(q * 26, -.14)); if (v > .05) { const L = [[17, -.31], [21, -.235], [24.5, -.155], [28, -.075], [31, .02], [33, .085]].map(([p, y]) => Pf(FM(q * p, y))), w = .026 * k * (.4 + .6 * v); over += brush(L, [.15, .9, 1.3, 1.25, .8, .1].map((z) => z * w * 1.5), mix(M.scarS, C.s, .3)) + brush(L, [.1, .8, 1.2, 1.15, .7, .05].map((z) => z * w), M.scar) + (small ? "" : [1, 2, 3].map((i) => { const m = L2(L[i], L[i + 1], .4); return thin([[m[0] - w * 1.15, m[1] - w * .12], m, [m[0] + w * 1.1, m[1] + w * .3]], li * .7, M.scarS, .8); }).join("")); } }
    const nz = nose(nb, env, yaw), mt = mouth(mc, env); at.nose = Pf(nb[4]); const bd = c.beard ? beard(env, mc, mt) : { under: "", over: "" };
    let tears = ""; const tv = o.tear ?? X.tear; if (tv > 0) for (const [e, sd] of [[nN, -1], [nF, 1]]) if (sd < 0 || a < 50) tears += tearOf(e, sd, clamp(tv - (sd > 0 ? .12 * sm(.3, .5, tv) * (1 - sm(.8, 1, tv)) : 0)), env);
    const sad = sm(112, 146, a), skl = H.skull ? `<path d="${H.skull}${skD}" fill="${INK}" stroke="${INK}" stroke-width="${R1(lw * 2)}" stroke-linejoin="round"/>` + form(H.skull, C.f, mix(C.f, C.s, .82), .05, "", 0) : "", all = skl + form(skD, C.f, mix(C.f, C.s, .82), .03, ins, H.skull ? 0 : lw) + clip(skD, eyes + (c.scar ? br : "")) ;
    f = `<g${op1(1 - sad)}>` + all + bd.under + clip(skD, mt.svg) + bd.over + nz + (c.scar ? "" : br) + clip(skD, over) + tears + `</g>`;
    if (a >= 146) f = "";
    if (dark > 0) { const nD = curve(nb.map(Pf), [0, 8]); f += fillP(skD, M.shade, dark) + (a > 30 ? fillP(nD, M.shade, dark) : "") + grin(env, mc, dark); at.mouth = Pf([mc[0], mc[1]]); }
    at.eyeL = Pf((s > 0 ? nN : nF).slice(0, 2)); at.eyeR = Pf((s > 0 ? nF : nN).slice(0, 2)); at.mouth ??= Pf([mc[0], mc[1]]);
  }
  at.chin = skP[10]; at.mouth ??= P([mx0, .3]); at.eyeL ??= P([0, 0]); at.eyeR ??= P([0, 0]); at.nose ??= at.mouth;
  const ncx = keyed([0, -.03, -.08, -.03, 0], a); at.neckTop = P([ncx, .42], -.02); at.neckL = scr(ncx * s - G.neckW, .56); at.neckR = scr(ncx * s + G.neckW, .56);
  logHead({ owner: o.owner ?? c.who, head: [o.x, o.y], rot: roll, headH: k, headW: .84 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([ncx, .84], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  let nape = ""; if (a > 100) { const q = sm(100, 125, a), w = G.neckW * 1.08 * q, x0 = -.02, D = [[x0 - w, -.05], [x0 - w, .25], [x0 - w * 1.02, .5], [x0 + w * 1.02, .5], [x0 + w, .25], [x0 + w, -.05]].map((p) => P(p, -.05)); nape = fillP(curve(D, [0, 2, 3, 5]), mix(C.f, C.s, .45)) + fillP(curve([[x0 - w, .1], [x0 + w, .1], [x0 + w, .26], [x0, .32], [x0 - w, .26]].map((p) => P(p, -.05)), [0, 1]), C.s) + [-1, 1].map((g) => brush([[x0 + g * w, .05], [x0 + g * w, .28], [x0 + g * w * 1.02, .5]].map((p) => P(p, -.05)), [1, 1, 1].map((v) => v * lw), INK)).join(""); }
  const drops = c.who === "caterina" && (o.wet ?? 0) > 0 ? wetness(env) : "", E2 = ear(true) + ear(false);
  const body = a > 112 ? (H.mid ?? "") + nape + f + E2 + H.front + (H.top ?? "") : (H.mid ?? "") + (c.woman ? E2 + f : f + E2) + H.front + (H.top ?? "");
  return { back: H.back ?? "", front: body + drops, at };
}
function tabS(T, f) { let i = 0; while (i < T.length - 2 && f > T[i + 1][0]) i++; const g = (j) => T[clamp(j, 0, T.length - 1)], [x0, y0] = g(i), [x1, y1] = g(i + 1), u = clamp((f - x0) / (x1 - x0)), m0 = i ? (y1 - g(i - 1)[1]) / (x1 - g(i - 1)[0]) * (x1 - x0) : (y1 - y0) * .5, m1 = (g(i + 2)[1] - y0) / ((g(i + 2)[0] - x0) || 1) * (x1 - x0), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * y0 + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * y1 + (u3 - u2) * m1; }
// ---------- the eye: a long almond, a heavy upper lid that runs out in a wing, a big dark iris
function eye([cx, cy, w, h, pr], side, env) {
  const { Pf, k, C, c, li, small, big, X, G, lt, look, blink } = env, B = blink, wm = c.woman, up = h * .56 * X.open * (1 - .12 * c.old * (wm ? .4 : 1)), lo = h * .44 * (1 - X.low), dr = .02 * (c.droop ?? 0), q = (u, v) => [cx + side * u * w, cy + v + (u > .1 ? dr * (u - .1) * 1.6 : 0)], tilt = wm ? -.014 : -.005, base = (u) => tilt * u;
  const U = [[-.5 + .05 * pr, .012], [-.36, -.62 - pr * .2], [-.1, -1.0], [.18, -.96], [.38, -.55], [.5, 0]], L = [[.5, 0], [.3, .62], [0, .98], [-.3, .74 + pr * .1], [-.5 + .05 * pr, .012]], dip = Math.max(h, .09), close = (u) => base(u) + dip * .3 * (1 - 4 * u * u);
  const Up = U.map(([u, v]) => q(u, lerp(base(u) + v * up, close(u), B))), Lo = L.map(([u, v]) => q(u, lerp(base(u) + v * lo, close(u), B * .92))); let s = "";
  const lid = U.slice().reverse().map(([u, v]) => q(u, base(u) + v * h * .56 * 1.18 - .012 * (1 - 4 * u * u) - .006)); s += fillP(curve(Up.concat(lid).map(Pf), [0, 5, 6, 11]), mix(C.f, C.s, wm ? .38 : .3), .9);   // the lid between lash and fold
  if (B < .97) {
    const D = curve(Up.concat(Lo.slice(1, -1)).map(Pf), [0, 5]), pink = mix(C.f, C.blush, .85); let i0 = fillP(D, mix(C.white, C.s, .06)) + (X.red > .02 ? fillP(curve(Lo.concat(L.slice().reverse().map(([u, v]) => q(u, base(u) + v * lo * .62))).map(Pf), [0, 4, 5, 9]), pink, .7 * X.red) : "") + fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => q(u, base(u) + v * up * .7))).map(Pf), [0, 5, 6, 11]), C.whiteS, .75);
    const ir = G.irisR * X.iris * (c.wide ? .96 : 1), ix = cx + look[0] * (w * .5 - ir * .55) * .9 + (pr > .5 ? .014 : 0), iy = cy - h * .06 + look[1] * h * .3, sq = lerp(1, .56, pr) * (side > 0 ? lerp(1, .82, sm(15, 50, env.a)) : 1), [x, y] = Pf([ix, iy]), r = ir * k;
    i0 += oval(x, y, r * sq, r * 1.03, INK) + oval(x, y + r * .06, r * .84 * sq, r * .86, mix(C.iris, INK, .35)) + oval(x, y + r * .34, r * .66 * sq, r * .52, C.iris) + (small ? "" : oval(x, y + r * .56, r * .42 * sq, r * .24, mix(C.iris, M.skinL, .3), .9)) + oval(x, y, r * .5 * sq, r * .52, E.pupil) + oval(x + r * .36 * lt * sq, y - r * .38, .3 * r * sq, .32 * r, E.glint) + (small ? "" : oval(x - r * .42 * lt * sq, y + r * .42, .13 * r, .13 * r, E.glint, .8)); s += clip(D, i0);
    if (pr < .5 && !small) { const p = Pf(q(-.455, .012)); s += oval(p[0], p[1], .011 * k, .008 * k, pink, 1 - B); }
    if (X.red > .02) s += thin(Lo.map(([x1, y1]) => Pf([x1, y1 + .008])), .016 * k * X.red, pink, .75);
  }
  if (!small) s += brush(Lo.map(Pf), [.3, .9, .8, .5, .2].map((v) => v * li * .8 * (B > .9 ? .1 : 1)), C.line);
  const W = G.lash * k * (1 + .1 * B), e5 = Up[5], wing = wm ? .62 : .54; s += brush([...Up.slice(0, 5), e5, q(wing, base(.5) - (wm ? .016 : -.004) + .03 * B)].map(Pf), [.14, .55, .95, 1.1, 1.1, .8, .08].map((v) => v * W), INK);
  if (wm && !small) for (const [i, du, dv] of big ? [[5, .15, -.004], [4, .13, -.02]] : [[5, .13, -.004]]) { const p = Up[i]; if (pr > .5 && i < 5) continue; s += brush([Pf(p), Pf([p[0] + side * du * w * .55, p[1] + (B > .5 ? .012 : dv * .6)]), Pf([p[0] + side * du * w, p[1] + (B > .5 ? .022 : dv * 1.5)])], [.7, .45, .06].map((v) => v * W * .7), INK); }
  if (!small) s += thin(lid.slice(1, 5).map(Pf), li * (.8 + .3 * c.old) * (1 - .5 * B), C.line, 1 - .6 * B);   // the fold over the lid
  if (c.old > .1 && !small) s += thin([[-.36, .74], [-.05, 1.36], [.32, 1.1]].map(([u, v]) => Pf(q(u, v * h * .5 + .012))), li * Math.min(1.1, .35 + c.old * .8), C.line, clamp(.35 + c.old)) + (c.old > .5 ? fillP(curve([[-.4, .55], [-.05, 1.0], [.34, .8], [.3, 1.2], [-.05, 1.55], [-.36, 1.05]].map(([u, v]) => Pf(q(u, v * h * .5 + .012))), [0, 2]), C.s, .55 * sm(.4, 1, c.old)) : "");
  return s;
}
function brow([cx, cy, w], side, env) {
  const { Pf, C, c, G, k, li, X, a, small, LEFT } = env, b = G.brow, f = w / G.eyeN[0][2] * lerp(1, .92, sm(20, 80, a)), lift = X.open > 1 ? (X.open - 1) * .07 : 0, A = c.who === "matteo" ? c.A : c.who === "young" ? 0 : c.woman ? 0 : .8, p = ([x, y], l, kn = 0) => Pf([cx - side * (x + kn * .026 * X.kn) * f, cy + G.browY - (c.wide ? .028 : 0) + y - l - lift - X.cheek * .004 + X.shut * .016]);
  const o = p(b.o, X.bo * 1.3 - .014 * A), m = p(b.m, X.ba + (X.bi + X.bo) * .4), i = p(b.i, X.bi * 1.3, 1), om = p([(b.o[0] + b.m[0]) / 2, (b.o[1] + b.m[1]) / 2 - .012], X.bo * .75 + X.ba * .7), mi = p([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .003], X.bi * .75 + X.ba * .6, .5), L = [o, om, m, mi, i], ww = b.w * k * (c.who === "baker" ? .55 : c.who === "friar" ? .62 : 1 - .15 * A), col = c.woman ? mix(M.darkS, INK, .35) : c.who === "friar" ? tone(.62) .d : c.who === "baker" ? tone(.95).d : mix(M.darkS, tone(.45 + A * .5).f, sm(.1, 1, A) * .85);
  let s = c.woman ? brush(L, [.08, .5, .85, 1, .55].map((v) => v * ww * (c.who === "bride" ? .82 : 1)), col) : brush(L, [.12, .7, 1, 1, .7].map((v) => v * ww + (A > .5 ? li : 0)), INK) + (A > .3 ? brush(L, [.05, .6, .9, .9, .6].map((v) => v * ww), col) : ""); if (small) return s;
  if (!c.woman) { let d = ""; for (let j = 0; j < 6; j++) { const u = .3 + j / 5 * 3.4, n = Math.min(3, Math.floor(u)), e = L2(L[n], L[n + 1], u - n), z = ww * (.6 + .3 * hash(j * 3.1)), dx = (i[0] - o[0]) * .04; d += brushD([[e[0], e[1] + z * .3], [e[0] + dx * .4, e[1] - z * .4], [e[0] - dx * 1.2, e[1] - z * .95]], [.9, .7, .1].map((v) => v * li)); } s += fillP(d, A > .3 ? mix(col, INK, .4) : INK); }
  void LEFT; if (X.kn > .2 && side < 0 && a < 60) s += [[-9, -.15, -7, -.09, .9], [8, -.16, 6, -.1, .7]].map(([p0, y0, p1, y1, z]) => thin([Pf(env.FM(p0, y0)), Pf(env.FM((p0 + p1) / 2 * .8, (y0 + y1) / 2)), Pf(env.FM(p1, y1))], li * z * X.kn, C.line)).join("");
  return s;
}
// the nose: one strong line from the brow down and round under the tip, always on the same side of the picture; no pop when the head turns through the front
function nose(p, env, yaw) {
  const { Pf, k, C, c, lw, small, lt, a, s, li } = env, P = p.map(Pf), D = curve(P, [0, 8]), rr = sm(-11, 3, yaw), far = s > 0 ? rr : 1 - rr, wt = keyed([...NW, NW[2], NW[2]], a), lite = 1 - sm(0, 26, a), wd = wt.map((v, i) => { const m = wt[8 - i]; return lerp(v, v * far + m * (1 - far), lite); });
  let q = clip(D, fillP(D, C.f, sm(12, 36, a)) + fillP(curve([L2(P[2], P[3], .2), P[3], P[4], P[5], P[6], L2(P[5], P[4], .35), L2(P[4], P[6], .3), L2(P[3], P[2], .3)], [0, 4]), C.s, .85) + (lt * s < 0 || a < 30 ? fillP(curve((far > .5 ? [P[8], P[7], P[6], P[5], L2(P[6], P[2], .3), L2(P[7], P[1], .32), L2(P[8], P[0], .35)] : [P[0], P[1], P[2], P[3], L2(P[2], P[6], .3), L2(P[1], P[7], .32), L2(P[0], P[8], .35)]), [0]), C.s, .5 * lite + .18) : "")) ;
  const tip = L2(P[6], P[2], .34); if (!small) q += thin([L2(P[7], P[1], .4), L2(L2(P[7], P[6], .55), L2(P[1], P[2], .55), .36), L2(P[6], P[2], .4)], .013 * k, C.l, .9) + oval(tip[0], tip[1], .012 * k, .009 * k, C.l, .8);
  if (!small) for (const [u, v] of [[.22, 1 - .5 * sm(30, 80, a)], [.78, 1 - sm(24, 50, a)]]) { const e = L2(P[3], P[5], u), z = .017 * k * v; if (z > 1) q += thin([[e[0] - z, e[1] + .012 * k + z * .3], [e[0], e[1] + .004 * k], [e[0] + z, e[1] + .012 * k + z * .3]], li * 1.5, mix(C.s, INK, .75)); }
  const N = 26, G3 = (u) => { const n = 8, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, g = (j) => P[clamp(j, 0, n)], [A, B, Q, W] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1].map((z) => .5 * (2 * B[z] + (Q[z] - A[z]) * f + (2 * A[z] - 5 * B[z] + 4 * Q[z] - W[z]) * f * f + (3 * B[z] - A[z] - 3 * Q[z] + W[z]) * f ** 3)); }, L = Array.from({ length: N + 1 }, (_, i) => G3(i / N)), W = L.map((_, i) => { const x = i / N * 8, j = Math.min(7, Math.floor(x)); return lerp(wd[j], wd[j + 1], x - j) * lw * .82 * (i === 0 || i === N ? .3 : 1); }); void c;
  let run = [], out = ""; const end = () => { if (run.length > 1) out += brushD(run.map((i) => L[i]), run.map((i) => W[i])); run = []; }; W.forEach((v, i) => { if (v > .06 * lw) run.push(i); else { if (run.length) run.push(i); end(); } }); end(); return q + fillP(out, INK);
}
function mouth([cx, cy, wn, wf], env) {
  const { Pf, k, C, c, X, talk, G, li, a, small, big } = env, prof = sm(58, 85, a), mo = X.mo * (1 - .4 * talk) + talk * .07, wide = X.mw * (1 - talk * .1), N = 13, mid = 6, share = .36 + .12 * X.mr, bow = X.ms * .034 * (1 - .3 * prof), W = (u) => (u < 0 ? wn : wf) * wide * (1 - X.mr * .3 * clamp(mo * 12)), y0 = cy + X.my + .008 * X.ms, [lu, ll] = G.lips.map((v) => v * (1 - .55 * X.press) * (1 - .1 * talk) * (1 - .55 * (c.gums ? 1 : c.sk * .8)) * (1 - .12 * clamp(X.ms)));
  const U = (i) => (i - mid) / mid, up = [], lo = []; for (let i = 0; i < N; i++) { const u = U(i), x = cx + u * W(u), b = y0 + bow * (1 - 2 * u * u), f = Math.max(0, 1 - u * u) ** .55; up.push([x, b - f * mo * share]); lo.push([x - prof * mo * .22 * f, b + f * mo * (1 - share)]); }
  const bump = (u, h2) => h2 * Math.max(0, 1 - Math.abs(u) ** 2.3), cup = (u) => 1 - .3 * Math.exp(-((u / .17) ** 2)), upL = up.map(([x, y], i) => [x + prof * .012 * (1 - U(i) ** 2), y - bump(U(i), lu) * cup(U(i))]), loL = lo.map(([x, y], i) => [x + prof * .008 * (1 - U(i) ** 2), y + bump(U(i), ll)]), fem = c.woman, upC = mix(C.lip, C.f, fem ? .06 : .35), loC = mix(mix(C.lip, C.blush, .5), C.f, fem ? .06 : .3), ring = (A, B) => curve([...A, ...B.slice().reverse()].map(Pf), [0, N - 1, N, 2 * N - 1]);
  let s = fillP(ring(upL, up), upC) + fillP(ring(lo, loL), loC); if (!small) s += thin([3, 5, 7, 9].map((i) => Pf([lo[i][0], lerp(lo[i][1], loL[i][1], .42)])), .009 * k, mix(loC, C.l, .65), .85) + thin([3, 5, 6, 7, 9].map((i) => Pf([loL[i][0], loL[i][1] + .014])), li * 1.0, C.line, .8);
  if (mo > .004) {
    const D = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), X.mr > .5 ? [] : [0, N - 1]); let i0 = ""; if (mo > .02) { const [x, y] = Pf([cx + (wf - wn) * .25 * wide - prof * .03, lo[mid][1] - mo * .02]); i0 += oval(x, y, (wn + wf) * .36 * wide * k, mo * .32 * k, mix(C.lip, C.blush, .4)); }
    const te = c.gums ? 0 : clamp(Math.max(X.te, talk * .7)) * clamp((mo - .004) / .016); if (te > .02) { const h = Math.min(.03, mo * .42) * te, A = up.map(([x, y]) => [x, y - .01]), B = up.map(([x, y], i) => [x, y + h * Math.max(0, 1 - U(i) ** 4)]); i0 += fillP(ring(A, B), mix(M.white, C.s, .1 + .25 * c.sk)) + (big ? thin(B.slice(2, 11).map(Pf), li * .5, C.whiteS) : ""); }
    if (c.gums && !small) i0 += fillP(ring(up, up.map(([x, y], i) => [x, y + .012 * (1 - U(i) ** 2)])), mix(C.lip, C.mouth, .3));
    s += fillP(D, mix(C.mouth, INK, .4)) + clip(D, i0) + `<path d="${D}" fill="none" stroke="${mix(INK, C.lip, .1)}" stroke-width="${R1(li * 1.15)}" stroke-linejoin="round"/>`;
  } else s += "";
  if (mo <= .02) s += brush(up.map(Pf), up.map((_, i) => (.3 + .7 * Math.sqrt(1 - U(i) ** 2)) * .0165 * k * (1 - sm(.004, .02, mo))), mix(INK, C.lip, .12));
  if (!small) for (const g of [-1, 1]) { const e = g < 0 ? up[0] : up[N - 1]; if (g > 0 && a > 45) continue; s += thin([[e[0] - g * .006, e[1] - .012 + .012 * X.ms], [e[0] + g * .012, e[1] + .001], [e[0] + g * .007, e[1] + .017 - .01 * X.ms]].map(Pf), li * (.9 + X.press * .6), C.line); }
  return { svg: s, c0: up[0], c1: up[N - 1], top: upL, low: loL, mo };
}
// the black face: only the smile, a thin pale crescent, wider than a mouth ought to be
function grin(env, [cx, cy, wn, wf], v) { const { Pf } = env, P = Array.from({ length: 9 }, (_, i) => { const u = i / 4 - 1, w = (u < 0 ? wn : wf) * 1.32; return [cx + u * w, cy + .052 * (1 - u * u) - .022, u]; }), D = curve([...P.map(([x, y]) => Pf([x, y - .006])), ...P.slice(1, -1).reverse().map(([x, y, u]) => Pf([x, y + .034 * (1 - u * u)]))], [0, 8]); return fillP(D, M.smile, v); }
// ---------- his beard: one mass with a hand-cut edge, over it single strands; the moustache on top
function beardTone(env, j) { const { c, t, o } = env; void t; const A = c.A, r = hash(j * 5.3 + 1) * 2 - 1; return clamp(tab([[0, .06], [.3, .5], [.5, .72], [.75, .95], [1, 1]], A) + r * .22 * (.25 + spread(A)) * (A >= 1 ? 0 : 1) + (o.white ? 0 : 0)); }
function beard(env, mc, mt) {
  const { c, k, a, s, FM, seenF, Pf, C, lw, li, small, big, jaw, X, form, lag, t } = env, A = c.A, len = .035 + .05 * A, thin1 = 1 - .22 * A, dj = (y) => jaw * sm(.3, .45, y), W = (phi, y, b) => { const p = FM(phi, y + dj(y), b); return [p[0] + lag * .3 * sm(.4, .6, y), p[1]]; };
  const near = -lerp(82, 88, sm(0, 40, a)), farP = lerp(82, 50, sm(0, 45, a)), base = tone(beardTone(env, 3) * .92), T = [];
  // the mass: from the temple down the cheek, round the mouth, up again; the lower edge is cut in tufts
  const inner = (g) => [[.93, .06], [.86, .15], [.7, .225], [.5, .238], [.26, .215]].map(([u, y]) => W(g < 0 ? near * u : farP * u, y + .045 * A * (1 - u) + .02 * A, .0));
  const out = []; for (let i = 0; i <= 22; i++) { const u = i / 22 * 2 - 1, ph = u < 0 ? -near * u : farP * u, yy = lerp(.52 + len, .02, Math.abs(u) ** (2.1 + .3 * A)), tuft = (i % 2 ? .016 : -.008) * (1 + A) * (Math.abs(u) > .93 ? .2 : 1); out.push(W(ph * (Math.abs(u) > .7 ? 1 : .94), yy + tuft, (.1 - .05 * A) * (1 - Math.abs(u) ** 3) + (i % 2 ? .035 : 0) * (1 - Math.abs(u) ** 5) + .035 * sm(25, 85, a) * (1 - Math.abs(u)))); }
  const inN = inner(-1), inF = inner(1), D = curve([...out, ...inF, ...inN.slice().reverse()].map(Pf), [0, 22]);
  const str = (P, w, col) => { T.push([col, thinD(P.map(Pf), w)]); }, NS = small ? 14 : big ? 46 : 32; for (let j = 0; j < NS; j++) { const u = ((j + .5 * hash(j * 1.7)) / NS) * 2 - 1, ph = (u < 0 ? -near : farP) * u * .94, v0 = hash(j * 3.9), y0 = lerp(lerp(.27, .43, v0), .08 + .1 * v0, Math.abs(u) ** 1.6) + .03 * A, y1 = Math.min(lerp(.5 + len, .1, Math.abs(u) ** 2.4), y0 + .13 + .08 * hash(j * 2.2)), wv = .8 * Math.sin(j * 2.1), v = tone(beardTone(env, j)), P = [0, .33, .67, 1].map((z) => W(ph * (1 - .1 * z * (Math.abs(u) < .4 ? 1 : 0)) + wv * Math.sin(z * 4) * 2.2, lerp(y0, y1, z), .05 * z)); if (seenF(ph) < .02) continue; str(P, (.012 + .01 * hash(j)) * k, j % 3 === 0 ? v.d : j % 3 === 1 ? v.l : mix(v.f, v.l, .4)); if (big && j % 2) str(P.map(([x, y]) => [x + .012, y]), li * .7, mix(v.d, INK, .5)); }
  const paint = () => { const m = new Map(); for (const [col, d] of T) m.set(col, (m.get(col) ?? "") + d); T.length = 0; return [...m].map(([col, d]) => `<path d="${d}" fill="${col}"/>`).join(""); };
  // bare skin round the mouth stays: the lips lie on the mass; hollow cheeks show through a thin old beard
  const mass = `<g${op1(1)}>` + form(D, base.f, base.d, .05, paint(), lw * .8) + `</g>`; void thin1; void C;
  // the moustache: two wings from under the nose over the corners of the mouth
  const [m0, m1] = [mt.c0, mt.c1], cx = mc[0], top = mt.top[6][1], nb = .218 + .012 * c.sk, bw = tone(beardTone(env, 1)), wing = (g) => { const e = g < 0 ? m0 : m1, w = Math.abs(e[0] - cx), sg = g; if (g > 0 && w < .02) return ""; const x = (u) => cx + sg * u * w, sag = .05 + .02 * A - .018 * X.ms, L = [[x(0) - sg * .004, nb], [x(.5), nb - .004], [x(1.0), nb + .028], [x(1.45), e[1] - .018 + sag * .3], [x(1.55), e[1] + sag], [x(1.28), e[1] + sag * .55], [x(1.02), e[1] - .002], [x(.62), top + .012 - .004 * X.ms], [x(.2), top - .004], [x(0) - sg * .004, top - .014]].map(([X1, Y1], i) => [X1, Y1 + .006 * Math.sin(i * 2 + g)]);
    for (let j = 0; j < (small ? 3 : big ? 9 : 6); j++) { const v = tone(beardTone(env, j + 60 + g)), z = (j + .5) / (big ? 9 : 6), q0 = [x(.08 + .5 * z), nb + .012 + .02 * hash(j)], q1 = [x(.45 + .6 * z), lerp(nb + .03, top, .5)], q2 = [x(.7 + .85 * z), lerp(top, e[1] + sag * .8, z)]; T.push([j % 3 === 0 ? v.d : j % 3 === 1 ? v.l : mix(v.f, v.l, .4), thinD([q0, q1, q2].map(Pf), (.011 + .007 * hash(j * 3)) * k)]); }
    return form(curve(L.map(Pf), [0, 4, 9]), bw.f, bw.d, .02, paint(), lw * .62); };
  void t; void s; return { under: mass + thin([Pf([cx - .03, mt.low[6][1] + .026]), Pf([cx, mt.low[6][1] + .034]), Pf([cx + .03 * (1 - sm(40, 85, a)), mt.low[6][1] + .026])], .02 * k, base.d), over: wing(1) + wing(-1) };
}
function stubble(env) {
  const { FM, seenF, Pf, C, k, small, a, jaw } = env; const col = mix(C.s, M.darkS, .5), pts = [[-84, .02], [-78, .16], [-58, .25], [-34, .27], [-14, .235], [14, .235], [34, .27], [58, .25], [78, .16], [84, .02], [88, .3], [60, .62], [0, .66], [-60, .62], [-88, .3]].map(([p, y]) => Pf(FM(p, y, .06)));
  let s = fillP(curve(pts, [0, 9]), mix(C.s, M.dark, .35), .3), d = ""; if (small) return s; for (let j = 0; j < 90; j++) { const ph = -80 + 160 * hash(j * 2.7), y = lerp(.27, .47, hash(j * 5.1)) - .17 * sm(35, 80, Math.abs(ph)), q = seenF(ph); if (q < .1 || (Math.abs(ph) < 20 && y < .37)) continue; const p = Pf(FM(ph, y + jaw * sm(.3, .45, y))); d += `M${R1(p[0])} ${R1(p[1])}l${R1(.003 * k * (ph < 0 ? -1 : 1))} ${R1(.011 * k)}`; } void a; return s + `<path d="${d}" stroke="${col}" stroke-width="${R1(Math.max(1.2, .0055 * k))}" stroke-linecap="round" opacity=".75"/>`;
}
function wrinkles(env, W) {
  const { c, X, a, k, FM, Pf, seenF, C, small, G } = env, v = c.old; if (small && v < .5) return ""; let s = ""; const up = clamp((X.bi + X.bo + X.ba) * 14), y0 = G === MAN ? -.29 : -.27;
  if (!c.woman) for (const [i, y] of [[0, 0], [1, .042], [2, .082]]) { const q = clamp(v * 1.15 - .12 * i + up * .35) * (i === 2 && c.who === "matteo" ? .7 : 1); if (q > .1) s += W([[-26 + 4 * i, y0 + y + .012], [-12, y0 + y - .004], [3, y0 + y + .004], [16, y0 + y - .006], [27 - 3 * i, y0 + y + .012]], .35 + .75 * q, .9 * clamp(q * 1.6)); }
  else if (v > 0) { const q = clamp(v * .8 + up * .5); s += W([[-15, y0 + .03], [0, y0 + .02], [15, y0 + .03]], .5 * q + .2, .5 * q); }
  for (const g of [-1, 1]) {
    if (seenF(g * 40) < .06) continue; const cf = clamp(v + X.cheek * .5), ey = G.eyeN[0][1];
    if (cf > .2) s += W([[g * 47, ey - .012], [g * 53, ey - .026], [g * 58, ey - .046]], .75 * cf + .2, cf) + W([[g * 47.5, ey + .012], [g * 54, ey + .014], [g * 60, ey + .006]], .75 * cf + .2, cf) + (cf > .5 ? W([[g * 46, ey + .034], [g * 52, ey + .05], [g * 58, ey + .054]], .7 * cf, cf) : "");
    const nl = clamp(v * .95 + X.cheek * .55 + (X.ms > .4 ? .25 * X.ms : 0)); if (nl > .12) s += W([[g * 12, .158], [g * 20, .205], [g * 27, .27], [g * 27, .335]], .5 + .75 * nl, clamp(nl * 1.4));   // from the nose to the corner of the mouth
    if (v > .6) s += W([[g * 40, .15], [g * 45, .22], [g * 42, .3]], .9 * v, .75 * sm(.55, 1, v)) + W([[g * 17, .37], [g * 20, .41], [g * 18, .45]], .8 * v, .7 * sm(.55, 1, v)) + W([[g * 52, .2], [g * 55, .26], [g * 51, .33]], .7 * v, .6 * sm(.6, 1, v));
  }
  if (c.who === "friar") s += W([[-5, -.17], [-6, -.13], [-4, -.1]], .8, .8) + W([[5, -.17], [6, -.13], [4, -.1]], .8, .8);
  if (c.gums) s += [-14, -8, -2, 5, 11].map((p) => W([[p, .235], [p * 1.05, .26]].concat([[p * 1.02, .275]]), .8, .8)).join("") + [-10, 0, 10].map((p) => W([[p, .345], [p, .36], [p * 1.1, .372]], .7, .7)).join("");
  if (c.spots > .02) { let d = ""; for (const [p, y, r] of [[-30, -.3, .02], [-22, -.36, .013], [14, -.33, .017], [36, -.27, .014], [44, .1, .016], [-52, .08, .02], [-46, .14, .012], [-10, -.4, .014], [52, -.18, .012]]) if (seenF(p) > .15) { const q = Pf(FM(p, y)); d += oval(q[0], q[1], r * k * (.4 + .6 * seenF(p)), r * k * .8, mix(C.s, M.wood, .35), .55 * c.spots); } s += d; }
  void a; return s;
}
function tearOf([cx, cy, w, h], side, v, env) {   // .3 stands in the eye, then it runs; from .8 on drop after drop, the wet way stays
  const { Pf, k, t, C } = env, wl = Math.min(1, v / .3), y0 = cy + h * .46, x0 = cx + side * w * .02, pool = brush([Pf([cx - side * w * .34, cy + h * .27]), Pf([x0, y0]), Pf([cx + side * w * .36, cy + h * .24])], [.004, .022, .004].map((z) => z * k * wl), E.tear, .95); if (v <= .3) return pool;
  const way = (z) => [cx + side * w * (.05 + .22 * Math.sin(z * 1.5) - .03 * Math.sin(z * 7)), lerp(y0, .42, z)], drop = (z, r) => (r < .002 ? "" : dropAt(Pf(way(z)), r * k, C)), u = clamp((v - .3) / .5), z1 = u * u * .4 + u * .6, trail = [0, .25, .5, .75, 1].map((z) => Pf(way(z * z1))), run = sm(.8, 1, v), ph = ((t * .5 + (side > 0 ? .45 : 0)) % 1 + 1) % 1;
  return pool + brush(trail, [.007, .011, .013, .013, .01].map((z) => z * k), E.tear, .8) + drop(z1, .021 * (1 - .35 * run) * sm(0, .15, u)) + (run > 0 ? drop(.04 + .94 * ph * ph, .02 * run * Math.min(1, ph * 6, (1 - ph) * 7)) : "");
}
export const dropAt = ([x, y], r, C = { s: E.wet }) => `<path d="${curve([[x, y - 2.6 * r], [x + .75 * r, y - .4 * r], [x + .8 * r, y + .6 * r], [x, y + 1.2 * r], [x - .8 * r, y + .6 * r], [x - .75 * r, y - .4 * r]], [0])}" fill="${E.tear}" stroke="${mix(C.s, INK, .55)}" stroke-width="${R1(Math.max(1, .32 * r))}"/>` + (r > 3 ? oval(x - r * .25, y + r * .1, r * .2, r * .4, E.wetL) : "");
function wetness(env) {   // soaked: drops hang in the hair and let go, one after the other; two run down the face
  const { o, k, t, scr, FM, Pf, a, seenF, C, small, s } = env, w = clamp(o.wet); let q = ""; const HANG = [[-.44, .02], [-.36, .34], [-.24, .5], [.3, .42], [.42, .12], [.12, .52], [-.5, -.18]]; HANG.forEach(([x, y], i) => { if (small && i > 3) return; const p = ((t * (.55 + .1 * hash(i)) + hash(i * 7.7)) % 1 + 1) % 1, grow = sm(0, .45, p), fall = Math.max(0, p - .5) / .5, r = .017 * k * w * grow * (fall > .8 ? (1 - fall) * 5 : 1), v = scr(x * s * (1 - .25 * Math.sin(a * D2R)), y); if (r > 1) q += dropAt([v[0], v[1] + fall * fall * .55 * k], r, C); });
  if (a < 100) for (const [ph, y0, sp, i] of [[-38, -.2, .33, 0], [22, -.25, .27, 1], [-12, -.28, .22, 2]]) { if (seenF(ph) < .15) continue; const p = ((t * sp + i * .37 + .2) % 1 + 1) % 1, L = [0, .33, .67, 1].map((z) => Pf(FM(ph + 6 * Math.sin((p - .14 * (1 - z)) * 9 + i), y0 + (p - .16 * (1 - z)) * .72))), v = Math.min(1, p * 6, (1 - p) * 6) * w; if (v > .05) q += thin(L, .012 * k * v, E.tear, .6) + dropAt(L[3], .014 * k * v, C); }
  return q;
}
// ===================================================================  HAIR
// points of a lock on the shell: from (lon th0, y0) by (dth, dy), lifting off from o0 to o1, with a wave
const onShell = (env, th0, y0, dth, dy, o0, o1, q = {}) => { const { at3, k, lag, t, hang } = env, N = q.n ?? 6, r0 = at3(th0, y0, o0); return Array.from({ length: N }, (_, i) => { const u = i / (N - 1), w = (q.amp ?? 0) * Math.sin((q.ph ?? 0) + u * 6.283 * (q.waves ?? 1)) * Math.min(1, u * 2.5), cu = q.curl ?? 0, y = y0 + dy * (u - cu * Math.max(0, u - .62) ** 2 * 5) + .006 * Math.sin(t * 1.5 + (q.ph ?? 0)) * u * u, p = at3(th0 + dth * u + w + cu * 26 * Math.max(0, u - .55) * Math.sign(dth || 1), y, lerp(o0, o1, Math.sin(u * 1.57))); p[0] += lag * u * u * k; return q.loose ? hang(r0, p, q.loose * u) : p; }); };
const PROF = [.5, .92, 1, .9, .62, .07], prof = (n, w, e = .07) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return w * lerp(.5, 1, sm(0, .3, u)) * (u > .45 ? lerp(1, e, ((u - .45) / .55) ** 1.7) : 1); });
const meanZ = (L) => L.reduce((s, p) => s + (p[2] ?? 0), 0) / L.length;
const bandD = (env, T0, T1, th0, th1, out = 0, n = 14) => { const A = [], B = []; for (let i = 0; i <= n; i++) { const th = lerp(th0, th1, i / n); A.push(env.at3(th, T0(th), out)); B.push(env.at3(th, T1(th), out)); } return curve([...A, ...B.reverse()], [0, n, n + 1, 2 * n + 1]); };

// ---------- Caterina and the bride: one parting in the middle, combed down to both sides. She: a plait round the head and a coil at the nape, first grey, loose strands. The bride: long open waves, flowers, veil
const HEM_W = [[0, -.35], [10, -.335], [24, -.275], [38, -.185], [50, -.08], [60, .0], [70, .05], [84, .075], [100, .13], [130, .24], [160, .31], [180, .33]];
function sisterHair(env) {
  const { o, c, C, k, t, seed, a, lt, lw, li, small, big, P3, at3, h, up, tR, hang, lock, pile, form, capOf, hemOf, lag, sway, FM, Pf } = env, bride = c.who === "bride", dk = bride ? env.o.dark ?? 0 : 0, hem = hemOf(HEM_W), col = { f: M.dark, d: M.darkS, l: M.darkL }, colB = { f: mix(M.dark, M.darkS, .45), d: mix(M.darkS, INK, .25), l: mix(M.dark, M.darkL, .55) }, wet = clamp(o.wet ?? 0), und = clamp(o.undone ?? 0); void dk;
  const G0 = [M.greyL, M.grey], out = { back: "", mid: "", front: "", top: "" };
  // the far half of the shell, behind the face
  const bkD = (() => { const L = Array.from({ length: 9 }, (_, i) => { const th = tR + 180 * i / 8; return at3(th, hem(th)); }), sd = (th) => Array.from({ length: 6 }, (_, i) => at3(th, lerp(hem(th), up, Math.sin(i / 6 * 1.57)))).slice(1); return curve([...L, ...sd(tR - 180), at3(0, up), ...sd(tR).reverse()], [0, 8]); })();
  out.mid += form(bkD, colB.d, mix(colB.d, INK, .3), .04);
  // strands combed from the parting: g = side, q 0 front .. 1 back
  const comb = (g, q, u) => { const be = lerp(58, -66, q) * D2R, A = [g * .015, -Math.cos(be), Math.sin(be)], le = lerp(82, 180, q ** .5) * D2R, ye = hem(le / D2R) + .01, dy = (ye - h.yc) / (ye < h.yc ? h.ry : .4), r = Math.sqrt(Math.max(.05, 1 - dy * dy)), B = [g * Math.sin(le) * r, dy, Math.cos(le) * r], w = Math.acos(clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)), i = Math.sin((1 - u) * w) / Math.sin(w), j = Math.sin(u * w) / Math.sin(w), v = A.map((x, z) => x * i + B[z] * j); return at3(Math.atan2(v[0], v[2]) / D2R, v[1] < 0 ? h.yc + h.ry * v[1] : h.yc + .4 * v[1], .012 * Math.sin(u * 3)); };
  const capD = capOf(hem); out.front += form(capD, mix(col.f, col.d, .35), col.d, .05);
  const NB = small ? 5 : 8, bands = []; for (const g of [-1, 1]) for (let j = NB - 1; j >= 0; j--) { const q = j / (NB - 1) * .96 + .01, L = [0, .2, .4, .6, .8, 1].map((u) => comb(g, q, u)); if (meanZ(L.slice(1, 5)) < .03) continue; const w = (.052 + .01 * hash(j + g)) * k * (small ? 1.4 : 1); bands.push(lock(L, [.3, .75, 1, 1, .85, .5].map((v) => v * w), { f: mix(col.f, j % 2 ? col.d : col.l, j % 2 ? .22 : .12), d: col.d, l: col.l }, { round: true, in: .5 })); }
  out.front += clip(capD, bands.map((q) => `<defs>${q.ink}</defs>` + q.art).join(""));
  let g1 = ""; for (const g of [-1, 1]) for (let j = 0; j < (small ? 3 : 7); j++) { const q = [.05, .15, .28, .1, .42, .6, .8][j] + .02 * g, u0 = [.12, .2, .1, .45, .25, .2, .3][j], L = [0, .33, .67, 1].map((v) => comb(g, q, lerp(u0, u0 + .5, v))); if (meanZ(L) < .06) continue; const gy = !bride && j < 5; g1 += thin(L, (gy ? .015 : .01) * k, gy ? G0[j % 2] : mix(col.l, C.l, .12), gy ? .95 : .8); } out.front += g1;
  const hl = Array.from({ length: 15 }, (_, i) => { const th = clamp(lerp(-72, 72, i / 14), tR - 180, tR); return at3(th, hem(th)); }); if (a < 105) out.front += brush(hl, hl.map((p) => lw * .9 * clamp((p[2] + .05) * 8)), INK);
  // the parting
  const pt = [[0, -.35], [0, -.46], [0, up + .004], [180, -.49]].map(([th, y]) => at3(th, y)).filter((q) => q[2] > -.05); if (pt.length > 2 && !small) out.front += thin(pt, .011 * k, mix(C.s, M.darkS, .45));
  env.shadeHem = hem; out.shade = a < 100 ? fillP(curve([...Array.from({ length: 11 }, (_, i) => { const th = clamp(lerp(-80, 80, i / 10), tR - 180, tR); return at3(th, hem(th) + .035, -.02); }), ...Array.from({ length: 11 }, (_, i) => at3(clamp(lerp(80, -80, i / 10), tR - 180, tR), -.4))], [0, 10, 11, 21]), C.s, .8) : "";
  // a loose strand that hangs: [lon, y, length, sideways, wave, width, colour 0 dark 1 grey]
  const wisp = ([lon, y0, len, side, wv, w0, gr], i) => { if (small && i % 2) return; const p0 = at3(lon, y0, .01), N = 7, g = Math.sign(lon) || 1, st = 1 - .5 * wet, L = Array.from({ length: N }, (_, j) => { const u = j / (N - 1), y = y0 + len * u, b = Math.min(1, u * 2), r = at3(lon + 4 * b * g, Math.min(y, .16), .02 * b); const free = Math.max(0, y - .16), x = r[0] + (g * side * u + wv * st * Math.sin(u * 7 + i * 1.7) * Math.min(1, u * 2) + lag * 1.8 * u * u + sway * 3 * u * u) * k * (1 - .4 * Math.abs(Math.sin(env.a * D2R))) * 1; return hang(p0, [x, r[1] + free * k, r[2]], u); }), ws = [.1, .8, 1, .9, .8, .5, .06].map((v) => v * w0 * k), cc = gr ? { f: M.greyL, l: M.hoar } : { f: M.dark, l: M.darkL }, s = brush(L, ws.map((v, j) => v + lw * (j === 0 || j === N - 1 ? .2 : .8)), INK) + brush(L, ws, cc.f) + (small ? "" : thin(L.slice(1, 6).map(([x, y]) => [x + lt * w0 * k * .2, y]), w0 * k * .3, cc.l)); return L[2][2] < -.04 ? ["mid", s] : ["top", s]; };
  if (!bride) {
    // the plait round the head
    const S = [], N = small ? 20 : 30, ctr = [0, -.2, -.235], A1 = .435 + .012 * und, A2 = [0, -.315, .215], ring = (f, w) => { const r = f * D2R, sag = und * .03 * (1 - Math.cos(r)); return [ctr[0] + A1 * Math.sin(r) * (1 + w), ctr[1] + A2[1] * Math.cos(r) * (1 + w) + sag, ctr[2] + A2[2] * Math.cos(r) * (1 + w)]; };
    const seg = (p, q, dir, W, z, i, fr) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < .012 * k) return ""; const an = Math.atan2(q[1] - p[1], q[0] - p[0]), T = (m, v) => [(p[0] + q[0]) / 2 + Math.cos(an) * v * l - Math.sin(an) * m * W, (p[1] + q[1]) / 2 + Math.sin(an) * v * l + Math.cos(an) * m * W], D = curve([T(-z * .7, -.95), T(z * .1, -1.0), T(z * .78, -.62), T(z * 1.06, .05), T(z * .86, .66), T(z * .3, 1.12), T(-z * .3, 1.0), T(-z * .3, .4), T(-z * .6, -.2)]), id = uid("p"), cc = fr ? col : colB, gr = i % 7 === 2 || i % 11 === 5; void dir; return `<path id="${id}" d="${D}" fill="${cc.f}" stroke="${INK}" stroke-width="${R1(lw * 1.1)}" stroke-linejoin="round"/>` + fillP(curve([T(z * .84, .5), T(z * .3, 1.0), T(-z * .22, .9), T(z * .3, .45)], [0]), cc.d, .95) + (small ? "" : thin([T(-z * .2, -.78), T(z * .5, -.42), T(z * .74, .14)], W * .2, gr ? M.greyL : cc.l) + thin([T(-z * .42, -.5), T(z * .18, -.1), T(z * .42, .5)], li * .55, mix(cc.d, INK, .5))); };
    for (let i = 0; i < N; i++) { const f0 = i / N * 360 - 180, f1 = f0 + 360 / N, m = ring((f0 + f1) / 2, 0), n0 = [m[0], m[1] + .02, m[2] + .05], p = P3(...ring(f0, 0)), q = P3(...ring(f1, 0)), mid = P3(...m), front = (-n0[0] * env.sy + n0[2] * env.cy) > -.16 + (Math.abs(f0 + 6) > 70 ? .1 : 0); S.push({ z: mid[2], front, s: seg(p, q, 1, .074 * k * (1 + .06 * und), i % 2 ? 1 : -1, i, front) }); }
    S.sort((x, y) => x.z - y.z); out.mid = S.filter((q) => !q.front).map((q) => q.s).join("") + out.mid; out.top += S.filter((q) => q.front).map((q) => q.s).join("");
    // the coil at the nape
    const cz = [0, .1, -.44], cp = P3(...cz), r = .155 * k, sq = lerp(.86, 1, Math.abs(env.cy)), bun = form(curve(Array.from({ length: 10 }, (_, i) => { const g = i / 10 * 6.283; return [cp[0] + Math.cos(g) * r * sq * (1 + .04 * Math.sin(i * 2.4)), cp[1] + Math.sin(g) * r * (1 + .03 * Math.cos(i * 1.7))]; })), col.f, col.d, .04, (() => { let d = ""; for (let i = 0; i < (small ? 5 : 9); i++) { const g = i / 9 * 6.283 + .3, e = (m, r1) => [cp[0] + Math.cos(g + m) * r * sq * r1, cp[1] + Math.sin(g + m) * r * r1]; d += thin([e(0, 1.05), e(.35, .72), e(.95, .42)], lw * .6, INK) + thin([e(.2, .95), e(.55, .7), e(1.0, .5)], .014 * k, i % 4 === 1 ? M.greyL : col.l, .9); } return d + oval(cp[0], cp[1], r * .34 * sq, r * .3, col.d) + thin([[cp[0] - r * .28, cp[1]], [cp[0], cp[1] - r * .24], [cp[0] + r * .26, cp[1] + r * .06]], lw * .6, INK); })());
    if (a > 95) out.top = out.top.replace(/$/, "") + bun; else out.mid = bun + out.mid;
    const W0 = [[-46, -.1, .62, .02, .022, .02, 1], [48, -.08, .66, .03, .02, .02, 0], [-62, .0, .62, .05, .03, .02, 0], [64, .02, .56, .07, .026, .02, 1], [-74, .04, .44, .1, .03, .013, 0], [78, .05, .5, .1, .03, .013, 0], [150, .28, .3, .05, .03, .012, 0], [-150, .28, .3, .05, .03, .012, 1], [-24, -.24, .3, .05, .02, .01, 0], ...(und > .3 ? [[-54, -.06, .95, .04, .03, .024, 0], [56, -.04, .9, .06, .03, .022, 1], [-88, .08, .75, .05, .03, .03, 0]] : [])];
    W0.forEach((w, i) => { const r2 = wisp(w, i); if (r2) out[r2[0]] = r2[0] === "mid" ? r2[1] + out.mid : out.top + r2[1]; });
  } else {
    const len = o.hairLen ?? 1.75, vl = o.veil === false ? 0 : o.veilLen ?? 2.4;
    const wave = (lon, w0, o0, i, fwd = 0) => { const N = 9, g = Math.sign(wrap(lon)) || 1, y0 = -.12, L = Array.from({ length: N }, (_, j) => { const u = j / (N - 1), y = y0 + (len - y0) * u * (1 - .06 * hash(i)), b = lon * D2R, fr = sm(.25, .8, y), r = at3(lon, Math.min(y, .2), o0 + .05 * Math.sin(Math.min(1, u * 3) * 1.57)), X1 = g * (.12 + .16 * Math.abs(Math.sin(b))) * fr, Z1 = fwd * fr, dx = X1 * env.cy + Z1 * env.sy, wv = (.034 * Math.sin(u * 13 + i * 2.1) * Math.min(1, u * 3) + lag * 1.5 * u * u + sway * 3 * u * u); return hang(at3(lon, y0), [r[0] + (dx + wv) * k, r[1] + Math.max(0, y - .2) * k, r[2] + Z1], u * .8); }); return [L, Array.from({ length: N }, (_, j) => w0 * k * [.5, .9, 1, 1, .98, .95, .85, .6, .1][j])]; };
    const B = [], F = []; [180, 158, -158, 136, -136, 114, -114, 95, -95].forEach((lon, i) => { const [L, w] = wave(lon, .085, .02, i, -.12); B.push(lock(L, w, colB)); });
    [[82, .066, .05, 11, .02], [-82, .066, .05, 12, .02], [66, .056, .04, 13, .16], [-66, .056, .04, 14, .16]].forEach(([lon, w0, o0, i, fwd]) => { const [L, w] = wave(lon, w0, o0, i, fwd); (L[1][2] + L[2][2] < -.12 ? B : F).push(lock(L, w, col)); });
    const locksB = pile(B), locksF = pile(F); if (a > 100) out.top += locksB; else out.back += locksB; out.top += locksF;
    [[-52, -.08, .7, .03, .026, .014, 0], [53, -.06, .62, .03, .024, .014, 0]].forEach((w, i) => { const r2 = wisp(w, i * 2); if (r2) out[r2[0]] += r2[1]; });
    if (vl > 0) {
      const sec = (y) => { const T = [[-.55, .16, .1], [-.42, .36, .22], [-.15, .47, .3], [.3, .57, .34], [.9, .72, .38], [1.6, .84, .42], [2.6, .95, .48], [6, 1.25, .6]]; return [tab(T.map((q) => [q[0], q[1]]), y), tab(T.map((q) => [q[0], q[2]]), y)]; }, z0 = (y) => -.12 - .2 * sm(-.5, .5, y), VP = (f, y) => { const [rx, rz] = sec(y), b = f * D2R, u = clamp((y + .55) / (vl + .55)), wv = .018 * Math.sin(f * .19 + y * 2.3 + t * .9 + seed) * u; const p = P3(rx * Math.sin(b) + wv, y, z0(y) - rz * Math.cos(b)); p[0] += (lag * 1.2 + sway) * u * u * k; return hang(P3(0, -.5, -.1), p, u * .9); };
      const ys = [-.55, -.46, -.3, -.05, .3, .8, 1.4, 2.0, 3, 4, 5].filter((y) => y < vl - .15).concat([vl]), ed = Math.atan2(sec(.5)[1] * env.sy, sec(.5)[0] * env.cy) / D2R, sideL = (f) => ys.map((y) => VP(f, y)), e0 = 90 - ed, e1 = -90 - ed, bot = Array.from({ length: 11 }, (_, i) => { const p = VP(lerp(e0, e1, (i + .5) / 11), vl); p[1] += (i % 2 ? .02 : -.015) * k; return p; }), D = curve([...sideL(e0), ...bot, ...sideL(e1).reverse()], [ys.length - 1, ys.length + 11]);
      const id = uid("v"); let folds = ""; for (let i = 1; i < 9; i++) { const f = lerp(e0, e1, i / 9 + .03 * Math.sin(i * 2)), L = ys.filter((_, j) => j > 0).map((y) => VP(f + 3 * Math.sin(y * 2 + i), y)); folds += thin(L, (i % 3 === 1 ? .045 : .02) * k, i % 2 ? M.veilL : mix(M.veil, M.brideS, .45), i % 2 ? .6 : .55); }
      const veil = `<defs><path id="${id}" d="${D}"/></defs><use href="#${id}" fill="${M.veil}" opacity="${a > 100 ? .74 : .66}"/>${clip(D, folds)}<use href="#${id}" fill="none" stroke="${INK}" stroke-width="${R1(lw * .8)}" stroke-linejoin="round"/>`;
      if (a > 100) out.top += veil; else { out.back = veil + out.back; const E0 = [], E1 = []; for (let i = 0; i <= 12; i++) { const f = lerp(-88, 88, i / 12); const X1 = Math.sin(f * D2R), Y1 = -Math.cos(f * D2R); E0.push(P3(h.rx * 1.02 * X1, h.yc + h.ry * 1.02 * Y1, -.16)); E1.push(P3(h.rx * 1.12 * X1, h.yc + h.ry * 1.09 * Y1, -.22)); } out.top = fillP(curve([...E0, ...E1.slice().reverse()], [0, 12, 13, 25]), M.veil, .92) + brush(E0, E0.map(() => lw * .55), INK) + brush(E1, E1.map(() => lw * .9), INK) + out.top; }
    }
    if (o.flowers !== false) for (const [lon, y, r] of [[-38, -.37, .062], [-64, -.24, .066], [-80, -.04, .058], [-73, .2, .062], [-70, .52, .055], [38, -.38, .066], [62, -.25, .06], [80, -.06, .066], [74, .16, .056], [71, .44, .062], [0, -.6, 0], [150, -.2, .06], [-140, -.1, .06]]) if (r) out.top += flower(env, lon, y, r);
  }
  return out;
}
function flower(env, lon, y, r0) {   // five round petals, a gold middle
  const { at3, k, small, lw, sway, lag } = env, fr = sm(.2, .6, y), p = at3(lon, Math.min(y, .2), .05), nz = (p[2] + .05) / .42; if (nz < -.12) return ""; const x = p[0] + ((Math.sign(lon) * .1 * env.cy + .1 * env.sy) * fr + (lag + sway) * fr) * k, Y = p[1] + Math.max(0, y - .2) * k, r = r0 * k, sq = clamp(.55 + .5 * nz, .5, 1), a0 = lon * .05; let d = ""; for (let i = 0; i < 5; i++) { const g = a0 + i / 5 * 6.283, e = (m, q) => [x + Math.cos(g + m) * r * q * sq, Y + Math.sin(g + m) * r * q]; d += curve([e(0, .1), e(-.5, .62), e(-.36, 1.02), e(0, .94), e(.36, 1.02), e(.5, .62)], [0]); }
  const id = uid("f"); return `<path id="${id}" d="${d}" fill="${M.flower}" stroke="${INK}" stroke-width="${R1(lw * .75)}" stroke-linejoin="round"/>` + (small ? "" : fillP(d, M.flower) + Array.from({ length: 5 }, (_, i) => { const g = a0 + i / 5 * 6.283; return thin([[x + Math.cos(g) * r * .3 * sq, Y + Math.sin(g) * r * .3], [x + Math.cos(g) * r * .5 * sq, Y + Math.sin(g) * r * .5], [x + Math.cos(g) * r * .75 * sq, Y + Math.sin(g) * r * .75]], r * .09, M.brideS, .7); }).join("")) + `<circle cx="${R1(x)}" cy="${R1(Y)}" r="${R1(r * .27)}" fill="${M.brideG}" stroke="${INK}" stroke-width="${R1(lw * .4)}"/>`;
}

// ---------- Matteo: thick wavy hair, swept back; with age it turns grey lock by lock, gets long and thin, the crown goes bald. Young: a mop of curls
const SKULL = [[0, -.33], [30, -.32], [45, -.29], [56, -.2], [66, -.1], [80, .02], [100, .12], [140, .26], [180, .32]];
function manHair(env) {
  const { o, c, C, k, a, lt, lw, small, big, at3, tR, up, capOf, hemOf, lock, pile, seed } = env, yg = c.who === "young", A = c.A, wh = clamp(o.white ?? 0), out = { back: "", mid: "", front: "", skull: capOf(hemOf(SKULL)) }, F = [], B = []; void seed; void lt; void C; void up;
  const vOf = (j, lon, y) => { const r = hash(j * 7.3 + 3) * 2 - 1, tmp = .1 * sm(40, 90, Math.abs(wrap(lon))), v = yg ? 0 : clamp(tab(BASE_V, A) + r * .34 * spread(A) + tmp * spread(A)); const ord = clamp(.5 * (Math.abs(wrap(lon)) / 150) + .5 * clamp((y + .5) / .6)); return yg ? 0 : lerp(v, 1, sm(ord - .14, ord + .1, wh * 1.24 - .12) * (wh > 0 ? 1 : 0)); };
  const add2 = (j, lon, y, dth, dy, o0, o1, w, q = {}) => { const life = yg ? 1 : 1 - sm((q.die ?? 9) - .14, (q.die ?? 9) + .12, A); if (life < .04) return; const n = q.n ?? 6, L = onShell(env, lon, y, dth, dy, o0, o1, { ph: j * 2.4, ...q, n }), z = meanZ(L.slice(1)), w2 = w * k * life * (small ? 1.12 : 1), v = tone(vOf(j, lon, y)), ho = hash(j * 1.3), cc = { f: mix(v.f, ho > .5 ? v.l : v.d, .22 * Math.abs(ho - .5) * 2), d: v.d, l: v.l }; (z < (q.zf ?? -.02) ? B : F).push(lock(L, prof(n, w2, q.curl ? .3 : .07), cc, { in: .55 })); };
  // the ground the locks grow from: at the sides it stays, on the crown it goes
  const g0 = tone(clamp(tab(BASE_V, A) - .12 + .3 * wh)), hem = hemOf(yg ? [[0, -.3], [20, -.31], [36, -.27], [50, -.17], [60, -.05], [72, .03], [90, .06], [110, .14], [140, .26], [180, .33]] : [[0, -.315], [20, -.325], [34, -.3], [48, -.2], [60, -.06], [72, .02], [90, .05], [110, .14], [140, .26], [180, .33]]);
  const crown = yg ? 1 : 1 - sm(.55, .95, A), cap = capOf(hem), sides = [[62, tR], [tR - 180, -62]].filter(([p, q]) => q - p > 6).map(([p, q]) => bandD(env, (th) => lerp(-.2, -.3, sm(60, 180, Math.abs(wrap(th)))), hem, p, q)).join("");
  if (crown > .02) out.front += `<g${op1(crown)}>` + `<path d="${cap}" fill="${g0.d}" stroke="${INK}" stroke-width="${R1(lw * 1.2)}" stroke-linejoin="round"/>` + "</g>"; if (crown < 1) out.front += (sides ? fillP(sides, g0.d, .9 * (1 - crown)) : "") + thin([at3(-18, -.43), at3(-6, -.47), at3(12, -.47)], .02 * k, C.l, .8 * (1 - crown));
  out.shade = a < 100 && crown > .02 ? fillP(curve([...Array.from({ length: 11 }, (_, i) => { const th = clamp(lerp(-78, 78, i / 10), tR - 180, tR); return at3(th, hem(th) + .035 + .012 * (i % 2), -.02); }), ...Array.from({ length: 11 }, (_, i) => at3(clamp(lerp(78, -78, i / 10), tR - 180, tR), -.4))], [0, 10, 11, 21]), C.s, .75 * crown) : "";
  const L1 = 1 + .5 * A, W1 = 1 - .34 * A, amp = (yg ? 9 : 5) + 6 * A; let j = 0;
  if (yg) {
    for (let lon = 74; lon <= 286; lon += 15) add2(j++, lon, .0, (hash(j) - .5) * 16, .27, .03, .13, .062, { amp, waves: .9, curl: .5 });
    for (let lon = 62; lon <= 298; lon += 16) add2(j++, lon, -.2, (hash(j) - .5) * 20, .24, .05, .17, .066, { amp, waves: .9, curl: .5 });
    for (let lon = 44; lon <= 316; lon += 19) add2(j++, lon, -.38, (hash(j) - .5) * 24, .24, .06, .17, .07, { amp, waves: .8, curl: .45 });
    for (const [lon, dth, dy] of [[150, 20, .16], [200, -20, .16], [105, -26, .15], [255, 26, .15], [52, 30, .16], [-60, -26, .15], [28, 30, .17], [-34, -26, .17], [10, 34, .18], [-10, -34, .18], [14, -30, .22], [40, -26, .19]]) add2(j++, lon, -.475, dth, dy, .06, .15, .07, { amp: 7, waves: .8, curl: .5 });
  } else {
    // three rows like tiles: nape and ears first, crown last
    for (let lon = 70; lon <= 290; lon += 16) add2(j++, lon, -.04, (hash(j) - .5) * 14, .29 * L1, .02, .1 + .12 * A, .056 * W1, { amp, waves: .9 + .4 * A, loose: .5 * A });
    for (let lon = 60; lon <= 300; lon += 17) add2(j++, lon, -.24, (hash(j) - .5) * 18 + 7 * Math.sign(wrap(lon)), .27 * L1, .03, .12 + .14 * A, .06 * W1, { amp, waves: .8 + .5 * A, loose: .5 * A, die: Math.abs(wrap(lon)) > 100 && j % 3 === 0 ? .85 : 9 });
    for (const [lon, dth, dy, die] of [[165, 14, .24, .62], [205, -14, .24, .68], [125, 8, .24, .74], [235, -8, .24, .8], [92, 12, .23, .9], [268, -12, .23, .94], [64, 20, .2, 9], [-62, -22, .2, 9], [44, 30, .16, .84], [-40, -32, .16, .9], [26, 36, .14, .7], [-18, -40, .15, .76], [16, 26, .12, .58], [8, -34, .13, .6]]) add2(j++, lon, -.475 + .02 * (Math.abs(lon) < 50 ? 1 : 0), dth, dy * (1 + .3 * A), .035, .1 + .05 * A, .066 * W1, { amp: 4 + 5 * A, waves: .7 + .4 * A, die });
    // the last long wisps over the bald crown
    if (A > .4) for (const [lon, dth, dy, w] of [[-30, -44, .2, .016], [24, 52, .24, .018], [70, 40, .3, .02], [-8, -58, .16, .013]]) add2(j++, lon, -.47, dth, dy, .03, .16, w * sm(.4, .75, A), { amp: 7, waves: 1.1 });
  }
  if (big && !yg) { for (let i = 0; i < 8; i++) { const lon = [-150, -110, -84, -66, 66, 84, 110, 150][i]; add2(j++, lon, -.1, (hash(i) - .5) * 20, .42 * L1, .05, .16 + .1 * A, .014, { amp: 8, waves: 1.2, loose: .6 }); } }
  out.mid = pile(B); out.front += pile(F); return out;
}
// ---------- the friar: a shaven crown and a fringe round it. The baker's son: ninety, bald, a few last strands
function fringe(env) {
  const { o, c, C, k, small, at3, tR, capOf, hemOf, lock, pile } = env, old = c.who === "baker", wh = clamp(o.white ?? 0), out = { back: "", mid: "", front: "", skull: capOf(hemOf(SKULL)), shade: "" }, F = [], B = []; let j = 0;
  const vOf = (lon) => { const u = Math.abs(wrap(lon)) / 180, r = hash(j * 3.1); return old ? lerp(r > .45 ? .12 + .3 * r : .92, 1, sm(u * .6, u * .6 + .3, wh * 1.0)) : lerp(.5 + .22 * r, 1, sm(r * .5, r * .5 + .4, wh)); };
  const top = (th) => lerp(-.08, -.2, sm(62, 170, Math.abs(wrap(th)))), hem = hemOf([[0, .0], [60, .0], [72, .03], [90, .07], [110, .15], [140, .26], [180, .33]]), g0 = tone(old ? .7 + .3 * wh : lerp(.45, .95, wh));
  for (const [p, q] of [[64, tR], [tR - 180, -64]]) if (q - p > 6) out.front += fillP(bandD(env, top, hem, p, q), old ? mix(C.s, g0.d, .3) : g0.d, old ? .6 : .95);
  const put = (lon, y, dth, dy, o1, w, q = {}) => { const L = onShell(env, lon, y, dth, dy, .015, o1, { ph: j * 2.4, amp: old ? 8 : 5, waves: .9, ...q }), v = tone(vOf(lon)); (meanZ(L.slice(1)) < -.02 ? B : F).push(lock(L, prof(6, w * k * (small ? 1.2 : 1)), v, { in: .55 })); j++; };
  if (!old) { for (let lon = 74; lon <= 286; lon += 13) put(lon, .04, (hash(j) - .5) * 14, .2, .1, .046); for (let lon = 66; lon <= 294; lon += 13) put(lon, -.13, (hash(j) - .5) * 14 + 5 * Math.sign(wrap(lon)), .22, .11, .048); }
  else { for (let lon = 78; lon <= 282; lon += 17) put(lon, -.02, (hash(j) - .5) * 18, .27, .16, .024, { loose: .5 }); for (const [lon, dth] of [[-34, -46], [20, 52], [64, 30], [-70, -26]]) put(lon, -.45, dth, .24, .14, .017, { amp: 9 }); }
  out.front += thin([at3(-22, -.4), at3(-10, -.46), at3(8, -.47)], .024 * k, C.l, .9);
  out.mid = pile(B); out.front += pile(F); return out;
}
