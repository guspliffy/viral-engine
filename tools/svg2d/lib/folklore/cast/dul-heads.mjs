// The Dullahan film: THE THREE FACES and their hair (kateHead 10, tomHead 6, granHead 75). Hand-cut key drawings typed off key-I1 / I4 / I7, blended by yaw. K1, 22 Dec 2026.
// ============================== USAGE ==============================
//   import { kateHead, tomHead, granHead, blinkAt, KATE_EXPR, TOM_EXPR, GRAN_EXPR } from "./folklore/cast/dul-heads.mjs";   DU.resetIds(); DU.mood() FIRST in every frame
//   const h = kateHead({ x, y, k, yaw: 35, pitch: 0, roll: 0, expr: "calm", look: [lx, ly], talk: 0..1, blink: blinkAt(t, seed), t, seed, bodyYaw, past, hair: {}, light: {} })
//   -> { back, front, at }   draw: h.back, body.back, body.front (its neck), h.front, body.hands
//   x, y = head centre px; k = px per hh. GIVE k ALREADY TIMES THE PERSON'S SIZE (Kate 0.98, Tom 0.94, Grandma 1): crown to chin = k.
//   yaw + = faces screen right (0 front, 35 three-quarter, 85 profile, 180 back; minus = the other way; every angle between is drawn). pitch + looks down (-15..25). roll + tips clockwise.
//   look -1..1 in SCREEN directions (x right, y down). expr = a name | { from, to, u } (blend) | { name, ...fields } (fields: B0 below).
//     KATE  calm shock holdBreath uneasy fear hush stubborn lie guilt pleading understands terror relief smileFades listening dread
//     TOM   sleepy scared urgent tearful honest shocked relief realises (+ calm)
//     GRAN  calm warm firm hushFinger resolve tender proud order farewell
//   bodyYaw = the body's fixed yaw. ALWAYS give it when a head turns: under 100 the braid hangs over the shoulder in front, from 100 on down her back (over the body).
//   THE BRAID lies over the shoulder that is SCREEN LEFT from the front (near side when she faces right), as in key-I1, I4 and I7, for BOTH Kates, whatever the yaw. hair.swap: true = the other shoulder (only if a whole scene does it).
//   hair: { swap, len (1 = to the waist), lean deg (+ = hangs toward screen right), swing deg, wind 0..1 (blown toward windDir 1 | -1), drape: [x, y] px = a point of the shoulder / chest the braid runs over }
//   light: { from: 1 | -1 (screen right / left), a 0..1, cold 0..1 (0 fire, 1 his green), col (own colour), throb 0..1 (adds), below 0..1 (shot 36: his light climbs from the chin (0) over mouth (.4) and eyes (.8) to the hair (1)) }
//   mirror 0..1 = two small grinning heads stand in her eyes (shot 36). drop 0..1 = one tear runs down the near cheek.
//   past: (t) => ({ x, y, roll }) = the same head at an earlier time: braid / tufts lag behind it (leave out = only a slow sway)
//   at = { crown, chin, mouth, eyeL, eyeR (screen left / right), neckTop, nape, ear, braidRoot, braidTie, braidTip } px [x, y]
//   blinkAt(t, seed) -> 0..1, uneven seeded blinks.
//   KEY POSES  shot 1 / key-I1: kate yaw 85, expr "shock", look [.9, 0] | key-I4: kate yaw 38 "shock", tom yaw 35 "scared", light { from: 1, a: 1, cold: 1 } | shot 8: both Kates yaw 35, pitch -6, look [.3, -.1]
//     shot 30: gran bodyYaw 180, yaw 145 -> 60, "farewell" | shot 36: kate yaw 0 "dread", light { from: 1, a: .5, cold: 1, below: 0 -> 1 }, mirror 1
//   Tom's cowlick changes sides between yaw 0 and -20: turn through it, hold him at -20 or beyond (or at 0 and up).
//   weight: Kate about 25 KB, Tom 22 KB, Grandma 32 KB. A turn through 104-110 deg hides the eye: pass it in 3 f or less, or stop outside it.
// ===================================================================
import * as DU from "../../legend-dul-look.mjs";
import { logHead } from "../../limbs.mjs";
import { chain } from "../stock/life.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = DU;
const R1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---------- curves ----------
export function curve(pts, corners = [], closed = true) {   // Catmull-Rom with real corners
  const N = pts.length, C = new Set(corners), at = (i) => pts[(i + N) % N];
  let X = R1(pts[0][0]), Y = R1(pts[0][1]), d = `M${X},${Y}`; const rel = (x, y) => `${R1(x - X)},${R1(y - Y)}`;   // relative curves: a third lighter
  const tan = (i, side) => {
    const open = !closed && (i === 0 || i === N - 1);
    if (C.has(i) || open) { const j = i + side, q = at(j), z = at(i), n2 = at(j + side), c = [(q[0] - z[0]) * side, (q[1] - z[1]) * side]; if (C.has((j + N) % N) || (!closed && (j <= 0 || j >= N - 1))) return c; const m = [(n2[0] - z[0]) / 2 * side, (n2[1] - z[1]) / 2 * side]; return [c[0] * 1.5 - m[0] * .5, c[1] * 1.5 - m[1] * .5]; }
    const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2];
  };
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p = at(i), q = at(i + 1), j = (i + 1) % N, a = tan(i, 1), b = tan(j, -1), L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const cap = (v) => { const l = Math.hypot(v[0], v[1]) || 1, s = Math.min(1, L * 1.25 / l) / 3; return [v[0] * s, v[1] * s]; }, A = cap(a), B = cap(b);
    d += `c${rel(p[0] + A[0], p[1] + A[1])} ${rel(q[0] - B[0], q[1] - B[1])} ${rel(q[0], q[1])}`.replace(/([ ,])0\.|,-/g, (m, z) => (m === ",-" ? "-" : z + ".")).replace(/-0\./g, "-."); X = R1(q[0]); Y = R1(q[1]);
  }
  return d + (closed ? "Z" : "");
}
export function brush(pts, ws, col, op = 1) {   // a line whose width follows ws (px, one per point)
  const N = pts.length, A = [], B = [];
  for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(.3, ws[i]) / 2; A.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); B.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
  return `<path d="${curve(A.concat(B.reverse()), [0, N - 1, N, 2 * N - 1])}" fill="${col}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
}
const fillP = (d, c, op = 1) => op <= .01 ? "" : `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const line = (d, w, c = E.ink) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const inked = (d, c, w) => `<path d="${d}" fill="${c}" stroke="${E.ink}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`;
function blob(cx, cy, rx, ry, seed, amp = .1, N = 11) { return Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + (hash(seed + i * 3.7) * 2 - 1) * amp; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; }); }

// ---------- the key drawings (hh; origin = head centre, crown -.5, chin .5) at yaw 0, 35, 85, 110, 145, 180 ----------
const YAWS = [0, 35, 85, 110, 145, 180];
const mir = (a) => a.map(([x, y]) => [-x, y]);
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const n = T.length - 1, u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); const L = (p, q) => Array.isArray(p) ? p.map((v, j) => L(v, q[j])) : lerp(p, q, u); return L(T[Math.min(i, n)], T[Math.min(i + 1, n)]); };
// skin: 0 parting* 1 forehead 2 far temple* 3 brow 4 eye 5 nose tip / cheekbone 6 nose base 7 upper lip 8 mouth 9 lower lip 10 chin front 11 chin 12 chin near 13 jaw 14 jaw angle 15 near edge* 16 17 18 near hairline
// cap:  0 crown 1-4 far side down 5 6 7 under the face 8 near low 9-13 near side up
const sym = (R) => [...R, ...R.slice(1, 11).reverse().slice(0, 7).map(([x, y]) => [-x, y])];   // 0..11 -> 12..18
const KATE = {
  skin: [
    [[0, -.315], [.14, -.24], [.298, -.075], [.343, .0], [.36, .075], [.36, .15], [.346, .225], [.326, .285], [.292, .345], [.238, .41], [.142, .472], [0, .492], [-.142, .472], [-.238, .41], [-.326, .285], [-.36, .12], [-.298, -.075], [-.21, -.18], [-.105, -.262]],
    [[.215, -.3], [.285, -.225], [.352, -.1], [.366, -.02], [.376, .06], [.375, .14], [.364, .21], [.348, .28], [.324, .34], [.292, .405], [.243, .467], [.145, .497], [.015, .48], [-.14, .404], [-.246, .292], [-.278, .172], [-.13, .055], [.005, -.075], [.125, -.17]],
    [[.262, -.3], [.342, -.235], [.405, -.115], [.418, -.045], [.44, .04], [.518, .118], [.472, .185], [.478, .25], [.452, .318], [.458, .372], [.428, .468], [.32, .5], [.2, .492], [.09, .452], [.015, .345], [-.055, .25], [.075, .145], [.158, .0], [.218, -.17]],
    [[.36, -.13], [.375, -.12], [.392, -.1], [.4, -.04], [.408, .03], [.445, .118], [.415, .18], [.418, .24], [.402, .3], [.4, .355], [.36, .45], [.265, .492], [.16, .475], [.06, .41], [.01, .29], [.045, .21], [.15, .11], [.25, .01], [.318, -.07]],
    [[.36, -.02], [.365, -.01], [.372, .0], [.376, .05], [.38, .1], [.384, .15], [.382, .21], [.376, .27], [.365, .32], [.345, .38], [.295, .455], [.215, .49], [.13, .47], [.07, .42], [.09, .32], [.17, .22], [.25, .13], [.3, .06], [.335, .01]],
    [[.32, .0], [.32, .0], [.325, .02], [.325, .06], [.325, .1], [.325, .14], [.325, .18], [.32, .22], [.31, .26], [.29, .3], [.27, .32], [.25, .33], [.22, .32], [.2, .3], [.2, .25], [.22, .2], [.25, .13], [.28, .07], [.3, .03]]],
  cap: [
    [[0, -.5], [.17, -.475], [.31, -.385], [.41, -.215], [.44, -.01], [.42, .19], [.31, .3], [0, .34], [-.31, .3], [-.42, .19], [-.44, -.01], [-.41, -.215], [-.31, -.385], [-.17, -.475]],
    [[-.02, -.5], [.13, -.478], [.265, -.4], [.36, -.265], [.402, -.105], [.32, .05], [.1, .3], [-.15, .4], [-.32, .345], [-.43, .245], [-.468, .07], [-.455, -.14], [-.375, -.33], [-.2, -.465]],
    [[.0, -.5], [.19, -.47], [.325, -.375], [.405, -.23], [.42, -.09], [.26, .0], [.1, .27], [-.06, .47], [-.27, .48], [-.425, .38], [-.51, .2], [-.53, -.03], [-.455, -.265], [-.22, -.455]],
    [[0, -.5], [.18, -.467], [.32, -.36], [.395, -.215], [.388, -.09], [.255, .015], [.07, .23], [-.03, .45], [-.2, .49], [-.38, .39], [-.48, .19], [-.5, -.05], [-.43, -.28], [-.22, -.46]],
    [[0, -.5], [.18, -.468], [.32, -.36], [.4, -.18], [.378, .0], [.295, .13], [.17, .3], [.06, .47], [-.08, .5], [-.26, .39], [-.4, .19], [-.45, -.04], [-.405, -.265], [-.21, -.46]],
    [[0, -.5], [.17, -.475], [.31, -.385], [.41, -.215], [.44, -.01], [.405, .17], [.25, .35], [.06, .5], [-.06, .5], [-.25, .35], [-.405, .17], [-.44, -.01], [-.41, -.215], [-.31, -.385]]],
  // eyes: upper lid outer -> inner corner (6), lower lid inner -> outer (3)
  eyeN: [
    [[-.302, .088], [-.265, .015], [-.2, -.03], [-.135, -.014], [-.09, .04], [-.078, .095], [-.115, .128], [-.185, .144], [-.256, .128]],
    [[-.062, .108], [-.004, .034], [.058, -.004], [.115, .01], [.152, .055], [.166, .106], [.11, .128], [.05, .136], [-.01, .126]],
    [[.194, .0], [.25, -.045], [.302, -.078], [.346, -.088], [.372, -.035], [.398, .07], [.345, .062], [.29, .04], [.235, .018]],
    [[.36, .0], [.37, -.04], [.385, -.07], [.395, -.07], [.4, -.04], [.405, .06], [.395, .05], [.385, .04], [.37, .02]]],
  eyeF: [mir([[-.302, .088], [-.265, .015], [-.2, -.03], [-.135, -.014], [-.09, .04], [-.078, .095], [-.115, .128], [-.185, .144], [-.256, .128]]),
    [[.396, .068], [.38, .0], [.347, -.036], [.308, -.02], [.274, .03], [.256, .088], [.286, .106], [.324, .108], [.364, .094]],
    [[.53, .02], [.52, -.04], [.5, -.07], [.475, -.055], [.455, -.01], [.445, .045], [.46, .055], [.48, .055], [.51, .04]]],
  nose: [[[-.034, .2], [-.013, .219], [.013, .219], [.034, .2]], [[.236, .105], [.246, .165], [.266, .222], [.228, .244]], [[.455, .168], [.462, .176], [.456, .186], [.444, .189]], [[.42, .14], [.42, .15], [.42, .17], [.42, .18]]],
  mouth: [[0, .348, .078, .078], [.213, .357, .076, .054], [.458, .318, .085, .02], [.42, .3, .02, 0]],
  browN: [[[-.298, -.052], [-.232, -.104], [-.142, -.11], [-.072, -.08]], [[-.052, -.042], [.018, -.09], [.1, -.102], [.166, -.078]], [[.232, -.096], [.278, -.128], [.328, -.142], [.374, -.126]]],
  browF: [mir([[-.298, -.052], [-.232, -.104], [-.142, -.11], [-.072, -.08]]), [[.372, -.082], [.345, -.112], [.3, -.115], [.254, -.088]], [[.46, -.1], [.45, -.12], [.44, -.12], [.43, -.1]]],
  cheekN: [[-.2, .205, 1], [.045, .205, 1], [.235, .19, .95], [.38, .19, .4]], cheekF: [[.2, .205, 1], [.33, .165, .5], [.46, .17, .1]],
  ear: [[-.36, .15, .01], [-.27, .18, .01], [-.05, .2, .01], [.12, .2, .01], [.27, .2, 1], [.33, .16, .9]], earR: .085,
  neck: [[0, .37], [-.04, .38], [.0, .38], [.0, .38], [-.01, .38], [0, .37]],
  rootN: [[-.37, .21], [-.345, .215], [-.15, .4], [-.12, .4], [-.05, .42], [0, .42]], rootF: [[.37, .21], [.2, .33], [.1, .42], [0, .42], [-.1, .42], [0, .42]], rootB: [[-.2, .4], [-.33, .36], [-.3, .4], [-.18, .42], [-.03, .43], [0, .43]],
  strands: [   // ink strands from the parting back to the braid: 5 points per view; [far, back-only] fade
    { k: [[[-.012, -.375], [-.14, -.292], [-.285, -.15], [-.378, .03], [-.4, .22]], [[.17, -.365], [.1, -.265], [-.09, -.17], [-.27, -.035], [-.372, .16]], [[.24, -.345], [.17, -.16], [.05, .03], [-.12, .18], [-.3, .38]], [[.345, -.2], [.22, -.05], [.08, .1], [-.07, .24], [-.17, .42]], [[.3, -.27], [.24, -.05], [.14, .12], [.04, .28], [-.02, .44]], [[.29, -.31], [.29, -.08], [.21, .12], [.1, .28], [.025, .44]]] },
    { k: [[[-.03, -.455], [-.2, -.39], [-.34, -.235], [-.422, -.03], [-.428, .17]], [[.065, -.42], [-.1, -.375], [-.26, -.26], [-.37, -.09], [-.41, .07]], [[.09, -.44], [.0, -.26], [-.13, -.05], [-.3, .13], [-.4, .34]], [[.2, -.42], [.1, -.2], [-.04, .01], [-.19, .19], [-.26, .4]], [[.15, -.44], [.1, -.2], [.04, .02], [-.02, .22], [-.05, .44]], [[.11, -.45], [.14, -.2], [.12, .02], [.07, .22], [.01, .44]]] },
    { k: [[[-.02, -.48], [-.1, -.465], [-.2, -.43], [-.3, -.35], [-.38, -.23]], [[-.04, -.475], [-.16, -.45], [-.29, -.36], [-.4, -.21], [-.445, -.02]], [[-.06, -.46], [-.19, -.34], [-.32, -.16], [-.43, .03], [-.47, .2]], [[.04, -.47], [-.08, -.3], [-.22, -.1], [-.34, .1], [-.38, .31]], [[.02, -.48], [-.06, -.25], [-.1, -.03], [-.1, .2], [-.08, .44]], [[-.11, -.45], [-.14, -.2], [-.12, .02], [-.07, .22], [-.01, .44]]] },
    { k: [[[-.32, -.02], [-.365, .06], [-.395, .13], [-.41, .2], [-.41, .26]], [[-.05, -.03], [-.17, .035], [-.285, .115], [-.36, .21], [-.39, .3]], [[.1, .08], [.01, .17], [-.1, .25], [-.2, .33], [-.27, .44]], [[.17, .1], [.08, .2], [.0, .29], [-.08, .37], [-.13, .45]], [[.35, .03], [.28, .16], [.18, .27], [.08, .36], [.0, .45]], [[.42, -.05], [.36, .14], [.24, .28], [.12, .37], [.04, .45]]] },
    { far: 1, k: [[[.012, -.375], [.14, -.292], [.285, -.15], [.378, .03], [.4, .22]], [[.24, -.345], [.288, -.3], [.332, -.225], [.362, -.155], [.38, -.09]], [[.275, -.365], [.325, -.325], [.365, -.26], [.392, -.19], [.405, -.12]]] },
    { far: 1, k: [[[.03, -.455], [.2, -.39], [.34, -.235], [.422, -.03], [.428, .17]], [[.17, -.42], [.255, -.365], [.32, -.28], [.37, -.18], [.392, -.1]], [[.2, -.44], [.285, -.39], [.35, -.31], [.395, -.22], [.41, -.12]]] },
    { back: 1, k: [[[-.3, -.3], [-.3, -.1], [-.3, .1], [-.3, .2], [-.3, .3]], [[-.3, -.3], [-.3, -.1], [-.3, .1], [-.3, .2], [-.3, .3]], [[-.3, -.38], [-.42, -.24], [-.47, -.04], [-.44, .16], [-.34, .36]], [[-.2, -.44], [-.36, -.28], [-.43, -.05], [-.38, .18], [-.25, .4]], [[-.16, -.45], [-.31, -.28], [-.36, -.06], [-.28, .18], [-.12, .43]], [[-.29, -.31], [-.29, -.08], [-.21, .12], [-.1, .28], [-.025, .44]]] },
  ],
  irisR: .054, lash: .03,
};
const GRAN = { ...KATE,
  skin: [
    [[0, -.345], [.14, -.265], [.285, -.11], [.33, -.02], [.342, .06], [.345, .135], [.318, .215], [.284, .285], [.262, .345], [.226, .41], [.14, .472], [0, .494], [-.14, .472], [-.226, .41], [-.284, .285], [-.345, .11], [-.285, -.11], [-.205, -.21], [-.105, -.29]],
    [[.2, -.335], [.272, -.255], [.338, -.125], [.355, -.035], [.36, .05], [.368, .13], [.338, .21], [.312, .28], [.302, .34], [.284, .405], [.243, .467], [.145, .499], [.02, .48], [-.12, .404], [-.222, .298], [-.268, .15], [-.14, .02], [-.01, -.105], [.11, -.205]],
    [[.245, -.335], [.33, -.262], [.4, -.14], [.414, -.06], [.42, .03], [.535, .165], [.458, .215], [.458, .265], [.426, .318], [.444, .368], [.444, .452], [.335, .502], [.2, .485], [.1, .44], [.02, .335], [-.045, .22], [.07, .115], [.145, -.035], [.202, -.205]],
    [[.355, -.15], [.37, -.14], [.388, -.12], [.396, -.05], [.4, .03], [.45, .15], [.405, .21], [.405, .26], [.385, .31], [.39, .36], [.365, .45], [.27, .492], [.16, .475], [.06, .41], [.01, .29], [.045, .2], [.15, .09], [.25, -.01], [.314, -.09]],
    [[.35, -.03], [.355, -.02], [.362, -.01], [.366, .04], [.372, .1], [.378, .15], [.366, .21], [.352, .27], [.344, .32], [.33, .38], [.29, .455], [.215, .488], [.13, .47], [.07, .42], [.09, .32], [.17, .22], [.25, .13], [.3, .05], [.33, .0]], KATE.skin[5]],
  cap: KATE.cap.map((v, i) => v.map(([x, y], j) => [x * (i === 1 && j < 5 ? .965 : .89), y * (y < 0 ? .94 : .94)])),
  strands: KATE.strands.map((r) => ({ ...r, k: r.k.map((v, i) => v.map(([x, y]) => [x * (i === 1 && x > .15 ? .96 : .89), y * (y < 0 ? .94 : .94)])) })),
  nose: [[[-.05, .222], [-.02, .244], [.02, .244], [.05, .222]], [[.226, .07], [.25, .16], [.284, .232], [.222, .258]], [[.456, .2], [.463, .21], [.455, .22], [.438, .224]], [[.42, .14], [.42, .15], [.42, .17], [.42, .18]]],
  mouth: [[0, .352, .094, .094], [.205, .36, .09, .062], [.436, .318, .085, .018], [.41, .3, .02, 0]],
  irisR: .046, lash: .026,
};
const TOM = {
  skin: [
    [[0, -.27], [.16, -.225], [.31, -.09], [.352, -.01], [.372, .07], [.38, .145], [.376, .22], [.36, .29], [.33, .35], [.28, .41], [.175, .466], [0, .488], [-.175, .466], [-.28, .41], [-.36, .29], [-.38, .12], [-.31, -.09], [-.235, -.175], [-.12, -.24]],
    [[.1, -.29], [.215, -.262], [.318, -.14], [.348, -.04], [.36, .05], [.37, .14], [.37, .22], [.36, .29], [.34, .36], [.305, .42], [.235, .47], [.11, .488], [-.03, .468], [-.14, .405], [-.235, .3], [-.265, .13], [-.21, -.03], [-.12, -.15], [-.01, -.235]],
    [[.25, -.28], [.33, -.225], [.388, -.115], [.4, -.04], [.408, .05], [.472, .135], [.43, .19], [.442, .25], [.42, .312], [.424, .36], [.392, .452], [.28, .488], [.15, .47], [.04, .415], [-.04, .3], [-.05, .12], [.03, -.03], [.11, -.14], [.18, -.22]],
    [[.355, -.13], [.37, -.12], [.385, -.1], [.392, -.04], [.4, .03], [.43, .13], [.405, .19], [.41, .24], [.395, .3], [.39, .355], [.35, .44], [.25, .48], [.15, .465], [.07, .41], [.04, .3], [.08, .18], [.16, .08], [.25, -.01], [.314, -.08]],
    [[.36, -.02], [.365, -.01], [.372, .0], [.38, .05], [.388, .1], [.394, .15], [.394, .21], [.39, .27], [.38, .32], [.355, .38], [.295, .445], [.215, .475], [.13, .46], [.07, .42], [.09, .32], [.17, .22], [.25, .13], [.3, .06], [.335, .01]], KATE.skin[5]],
  cap: [
    [[0, -.485], [.17, -.462], [.32, -.375], [.415, -.21], [.435, -.02], [.4, .12], [.3, .25], [0, .33], [-.3, .25], [-.4, .12], [-.435, -.02], [-.415, -.21], [-.32, -.375], [-.17, -.462]],
    [[-.04, -.485], [.12, -.46], [.265, -.375], [.352, -.24], [.375, -.08], [.3, .05], [.1, .25], [-.15, .4], [-.33, .37], [-.43, .22], [-.475, .02], [-.45, -.19], [-.36, -.36], [-.21, -.46]],
    [[-.02, -.485], [.17, -.46], [.31, -.365], [.39, -.22], [.392, -.08], [.24, .0], [.0, .22], [-.12, .39], [-.29, .4], [-.43, .28], [-.5, .08], [-.5, -.13], [-.415, -.33], [-.22, -.455]],
    [[0, -.485], [.18, -.455], [.32, -.35], [.395, -.21], [.385, -.08], [.255, .015], [.09, .2], [-.02, .37], [-.2, .42], [-.38, .32], [-.47, .13], [-.485, -.08], [-.42, -.29], [-.22, -.45]],
    [[0, -.485], [.18, -.455], [.32, -.35], [.4, -.18], [.378, .0], [.3, .13], [.18, .28], [.06, .41], [-.08, .43], [-.26, .36], [-.4, .18], [-.45, -.04], [-.405, -.265], [-.21, -.45]],
    [[0, -.485], [.17, -.462], [.32, -.375], [.415, -.21], [.44, -.01], [.4, .17], [.26, .35], [.08, .43], [-.08, .43], [-.26, .35], [-.4, .17], [-.44, -.01], [-.415, -.21], [-.32, -.375]]],
  eyeN: [
    [[-.29, .118], [-.258, .035], [-.2, -.012], [-.136, .0], [-.092, .05], [-.08, .108], [-.115, .14], [-.18, .158], [-.246, .148]],
    [[-.092, .142], [-.052, .055], [.008, .004], [.062, .012], [.098, .05], [.114, .098], [.06, .135], [.01, .152], [-.045, .154]],
    [[.19, .04], [.235, -.018], [.285, -.045], [.33, -.05], [.356, .0], [.378, .09], [.33, .09], [.28, .076], [.23, .058]],
    [[.36, .0], [.37, -.04], [.385, -.07], [.395, -.07], [.4, -.04], [.405, .06], [.395, .05], [.385, .04], [.37, .02]]],
  eyeF: [mir([[-.29, .118], [-.258, .035], [-.2, -.012], [-.136, .0], [-.092, .05], [-.08, .108], [-.115, .14], [-.18, .158], [-.246, .148]]),
    [[.378, .06], [.361, -.01], [.322, -.045], [.28, -.03], [.243, .02], [.224, .086], [.257, .102], [.298, .102], [.342, .088]],
    [[.53, .02], [.52, -.04], [.5, -.07], [.475, -.055], [.445, -.01], [.435, .045], [.45, .055], [.47, .055], [.5, .04]]],
  nose: [[[-.028, .205], [-.01, .221], [.01, .221], [.028, .205]], [[.194, .135], [.21, .165], [.232, .205], [.208, .226]], [[.416, .172], [.422, .18], [.416, .19], [.404, .193]], [[.42, .14], [.42, .15], [.42, .17], [.42, .18]]],
  mouth: [[0, .345, .068, .068], [.19, .345, .066, .05], [.425, .308, .075, .018], [.4, .3, .02, 0]],
  browN: [[[-.29, -.03], [-.23, -.074], [-.145, -.08], [-.08, -.056]], [[-.095, .0], [-.03, -.058], [.045, -.076], [.108, -.052]], [[.2, -.07], [.25, -.105], [.31, -.122], [.355, -.108]]],
  browF: [mir([[-.29, -.03], [-.23, -.074], [-.145, -.08], [-.08, -.056]]), [[.35, -.074], [.318, -.108], [.27, -.112], [.222, -.084]], [[.46, -.1], [.45, -.12], [.44, -.12], [.43, -.1]]],
  cheekN: [[-.23, .24, 1], [-.03, .245, 1], [.2, .22, .95], [.36, .2, .4]], cheekF: [[.23, .24, 1], [.31, .215, .5], [.44, .2, .1]],
  ear: [[-.4, .15, .85], [-.29, .19, 1.05], [-.05, .17, 1.15], [.1, .17, 1.1], [.27, .17, 1], [.43, .15, .85]], earF: [[.4, .15, .85], [.36, .15, .5], [.3, .15, .3], [-.3, .16, .3], [-.4, .16, .6], [-.43, .15, .85]], earR: .092,
  neck: [[0, .37], [-.04, .37], [.0, .37], [.0, .37], [-.01, .37], [0, .37]],
  strands: [
    { k: [[[-.06, -.4], [-.17, -.33], [-.28, -.22], [-.36, -.08], [-.385, .06]], [[.0, -.41], [-.12, -.34], [-.25, -.2], [-.33, -.03], [-.35, .15]], [[.1, -.4], [.02, -.27], [-.1, -.1], [-.2, .08], [-.24, .28]], [[.2, -.38], [.1, -.2], [-.02, .0], [-.1, .16], [-.14, .34]], [[.2, -.38], [.16, -.18], [.1, .02], [.05, .2], [.02, .38]], [[.2, -.38], [.24, -.16], [.21, .04], [.14, .22], [.07, .38]]] },
    { k: [[[-.02, -.46], [-.12, -.42], [-.24, -.36], [-.34, -.26], [-.4, -.14]], [[-.05, -.45], [-.17, -.41], [-.31, -.3], [-.41, -.13], [-.435, .05]], [[-.03, -.44], [-.14, -.32], [-.27, -.14], [-.37, .04], [-.4, .24]], [[.02, -.44], [-.07, -.26], [-.2, -.06], [-.28, .12], [-.29, .32]], [[.0, -.44], [-.05, -.22], [-.09, .0], [-.09, .2], [-.07, .39]], [[.0, -.43], [.02, -.2], [.0, .0], [-.02, .2], [.0, .39]]] },
    { far: 1, k: [[[.06, -.4], [.17, -.33], [.28, -.22], [.36, -.08], [.385, .06]], [[.12, -.4], [.21, -.35], [.28, -.27], [.33, -.18], [.35, -.1]], [[.2, -.42], [.28, -.36], [.34, -.28], [.37, -.2], [.385, -.12]]] },
    { back: 1, k: [[[-.3, -.3], [-.3, -.1], [-.3, .1], [-.3, .2], [-.3, .3]], [[-.3, -.3], [-.3, -.1], [-.3, .1], [-.3, .2], [-.3, .3]], [[-.3, -.36], [-.42, -.22], [-.46, -.04], [-.43, .12], [-.34, .28]], [[-.2, -.42], [-.34, -.26], [-.41, -.05], [-.36, .15], [-.25, .32]], [[-.16, -.43], [-.29, -.26], [-.33, -.06], [-.26, .16], [-.14, .36]], [[-.2, -.38], [-.24, -.16], [-.21, .04], [-.14, .22], [-.07, .38]]] },
  ],
  irisR: .054, lash: .03,
};

// ---------- expressions ----------
// open upper lid | low lower lid pushed up | bi bo ba brow inner / outer / arch lift (+ up) | kn brows drawn together | mo mouth open | ms smile | mw width | mr round | my down | press lips | bl blush | tear | iris size | lx ly look added | pit pitch added | skew brow tilt
export const B0 = { open: 1, low: 0, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .3, mw: 1, mr: 0, my: 0, press: 0, bl: .45, tear: 0, iris: 1, lx: 0, ly: 0, pit: 0, skew: 0 };
export const KATE_EXPR = {
  calm: {}, shock: { open: 1.2, low: -.1, bi: .042, bo: .012, ba: .006, mo: .066, mr: .9, mw: .72, ms: 0, iris: .88, bl: .3 },
  holdBreath: { open: 1.14, low: -.05, bi: .034, bo: -.004, ms: -.05, mw: .56, press: 1, iris: .9, bl: .7 }, uneasy: { open: 1.04, bi: .034, bo: -.018, ms: -.2, mw: .74, iris: .96 },
  fear: { open: 1.2, low: -.1, bi: .056, bo: -.016, mo: .036, mr: .5, mw: .74, ms: -.3, iris: .82, bl: .2 }, hush: { open: 1.24, low: -.1, bi: .046, bo: .006, ms: 0, mw: .6, press: 1, iris: .86, bl: .5 },
  stubborn: { open: .88, low: .12, bi: -.03, bo: .012, ba: -.006, kn: .014, ms: -.2, mw: .72, press: .8, bl: .6 }, lie: { open: .96, low: .06, bi: -.012, bo: .012, ms: -.04, mw: .74, press: .3, bl: .8, pit: -9 },
  guilt: { open: .62, low: .06, bi: .042, bo: -.022, ms: -.4, mw: .66, press: .5, ly: .75, pit: 9, bl: .8 }, pleading: { open: 1.1, low: .02, bi: .064, bo: -.026, ms: -.3, mw: .74, mo: .012, tear: 1, bl: .9 },
  understands: { open: 1.12, low: -.04, bi: .05, bo: .004, ms: -.1, mw: .56, mo: .022, mr: .8, tear: .5, bl: .4 }, terror: { open: 1.32, low: -.2, bi: .066, bo: -.01, mo: .085, mr: .55, mw: .94, ms: -.4, iris: .7, bl: .1 },
  relief: { open: .74, low: .22, bi: .036, bo: -.01, ms: .85, mw: 1.08, tear: .5, bl: .9 }, smileFades: { open: .98, low: .04, bi: .022, bo: -.006, ms: .22, mw: .84, bl: .6 },
  listening: { open: 1.12, low: -.04, bi: .018, bo: .014, ms: -.06, mw: .7, mo: .008, iris: .94, bl: .3 }, dread: { open: 1.16, low: -.08, bi: .046, bo: .0, mo: .034, mr: .8, mw: .66, ms: -.1, iris: 1, bl: .16 },
};
export const TOM_EXPR = {
  calm: {}, sleepy: { open: .5, low: .1, bi: .018, bo: .0, ms: 0, mw: .74, bl: .8 }, scared: { open: 1.14, low: -.06, bi: .05, bo: -.014, mo: .05, mr: .9, mw: .72, ms: 0, iris: .88, bl: .4 },
  urgent: { open: 1.02, low: .06, bi: .03, bo: -.01, kn: .012, mo: .05, mr: .2, mw: .96, ms: -.2, bl: .7 }, tearful: { open: .98, low: .12, bi: .066, bo: -.03, ms: -.62, mw: .8, mo: .01, tear: 1, bl: 1 },
  honest: { open: 1.04, bi: .034, bo: -.012, ms: -.1, mw: .72, bl: .6 }, shocked: { open: 1.2, low: -.08, bi: .034, bo: .016, ba: .01, mo: .05, mr: 1, mw: .62, ms: 0, iris: .84, bl: .3 },
  relief: { open: .8, low: .22, bi: .03, bo: -.006, ms: .95, mw: 1.15, tear: .5, bl: 1 }, realises: { open: 1.1, low: -.02, bi: .046, bo: .0, mo: .022, mr: .8, mw: .6, ms: -.1, iris: .92, bl: .4 },
};
export const GRAN_EXPR = {
  calm: { open: .74, low: .1, ms: .2 }, warm: { open: .74, low: .22, bi: .01, ms: .85, mw: 1.1, bl: .7 }, firm: { open: .82, low: .1, bi: -.016, bo: .004, kn: .008, ms: -.1, mw: .94, press: .6 },
  hushFinger: { open: .98, low: .02, bi: .01, bo: .014, ms: -.05, mw: .56, press: .4, mr: .5 }, resolve: { open: .84, low: .14, bi: -.022, bo: .004, kn: .01, ms: .1, mw: .96, press: .8 },
  tender: { open: .74, low: .2, bi: .036, bo: -.012, ms: .8, mw: 1.04, tear: 1, bl: .7 }, proud: { open: .78, low: .1, bi: .0, bo: .014, ms: .34, mw: 1, press: .4, pit: -8 },
  order: { open: .84, low: .16, bi: -.044, bo: .012, ba: -.008, kn: .022, ms: -.4, mw: 1, press: .3, bl: .25 }, farewell: { open: .76, low: .2, bi: .026, bo: -.004, ms: .95, mw: 1.08, tear: .5, bl: .6 },
};
function expression(T, e, def = "calm") {
  const one = (q) => { if (q == null) return { ...B0, ...T[def] }; if (typeof q === "string") { if (!T[q]) throw new Error(`dul-heads: no expr "${q}" (have ${Object.keys(T).join(", ")})`); return { ...B0, ...T[q] }; } if (q.from !== undefined) { const a = one(q.from), b = one(q.to), u = clamp(q.u ?? 0), o = {}; for (const z of Object.keys(B0)) o[z] = lerp(a[z], b[z], u); return o; } return { ...one(q.name), ...q }; };
  return one(e);
}
export function blinkAt(t, seed = 1) {   // one blink per slot of 3.2 s, 7 f long
  const S = 3.2, i = Math.floor(t / S); let v = 0;
  for (const j of [i - 1, i]) { const t0 = (j + .1 + .75 * hash(seed * 3.1 + j * 7.7)) * S, u = (t - t0) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? sm(0, 3, u) : 1 - sm(3.6, 8, u)); }
  return v;
}

// ---------- the head ----------
const HAIR = { kate: () => [M.hairK, M.hairKD, M.hairKL], tom: () => [M.hairT, M.hairTD, M.hairTL], gran: () => [M.hairG, M.hairGD, M.hairGL] };
const SKZ = [.36, .3, .16, .14, .13, .13, .13, .14, .15, .17, .22, .26, .2, .1, .0, 0, .08, .18, .27];
function head(o, C, who, T) {
  const k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, X = expression(T, o.expr), old = who === "gran", H = o.hair ?? {};
  let yaw = (((o.yaw ?? 35) + 540) % 360) - 180; if (yaw === -180) yaw = 180; const s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = (o.pitch ?? 0) + X.pit, roll = o.roll ?? 0;
  const cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R), front = Math.cos(a * D2R);
  const P = ([x, y], z = 0) => { const yy = y + sp * z * .85, xx = x * s; return [o.x + (xx * cr - yy * sr) * k, o.y + (xx * sr + yy * cr) * k]; };
  const zf = (y) => .36 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * Math.max(0, front)) + .04, Pf = (p) => P(p, zf(p[1]));
  const K = (n2) => keyed(C[n2], a), lw = Math.max(3.5, .027 * k), li = lw * .55, at = {}, [hc, hd, hl] = HAIR[who](), talk = clamp(o.talk ?? 0), blink = clamp(o.blink ?? 0);
  if (old) X.open *= lerp(.84, 1, sm(4, 34, a));
  const line1 = old ? mix(hd, E.ink, .5) : E.ink;
  // light
  const G = o.light, la = G ? clamp((G.a ?? .9) + (G.throb ?? 0) * .6, 0, 1.4) : 0, cold = clamp(G?.cold ?? 0), lc = G?.col ?? mix(mix(M.skinL, E.rim, .3), E.coldRim, cold), dl = ((G?.from ?? 1) >= 0 ? 1 : -1) * s;   // dl 1 = the lit side is the far side
  const wl = G ? .6 + .4 * Math.min(1, la) + .35 * (G.throb ?? 0) : 0;
  // ---- face outline ----
  const sk = K("skin").map((p) => [...p]);
  if (a > 35 && a < 85) { const w = (a - 35) / 50, v = w ** 1.7; for (const i of [5, 6, 7, 9]) sk[i][0] = lerp(C.skin[1][i][0], C.skin[2][i][0], v); }
  { const jd = talk * .016 + X.mo * .2; for (const [i, w] of [[9, .4], [10, .9], [11, 1], [12, .8], [13, .3]]) sk[i][1] += jd * w; }
  const skP = sk.map((p, i) => P(p, SKZ[i] * (a > 100 ? .4 : 1))), skD = curve(skP, [0, 2, 15]), skL = curve(skP, [0, 2, 15]), id = uid("h"), showSkin = a < 158, over = a >= 110;   // over = the hair lies over the face's edge
  // ---- hair cap ----
  const nearB = (s > 0) !== !!H.swap && !(H.back ?? Math.abs((((o.bodyYaw ?? yaw) + 540) % 360) - 180) >= 100), lift = who !== "tom" && nearB ? sm(0, 18, a) * (1 - sm(42, 78, a)) : 0, UP = { 5: [.3, .08], 6: [.1, .16], 7: [-.17, .235], 8: [-.345, .292], 9: [-.43, .2] };
  const cap = K("cap").map((p, i) => UP[i] ? [lerp(p[0], UP[i][0] * (old ? .93 : 1), lift), lerp(p[1], UP[i][1], lift)] : p), capP = cap.map((p, i) => P(p, i > 4 && i < 9 ? -.1 : .02)), capD = curve(capP, a > 25 && a < 128 ? [4] : []), cid = uid("c");
  let hair = `<clipPath id="${cid}"><path d="${capD}"/></clipPath>` + fillP(capD, hc) + `<g clip-path="url(#${cid})">`;
  const st = C.strands.map((r, i) => { const f = r.far ? (i === 4 ? 1 - sm(12, 32, a) : 1 - sm(42, 78, a)) : r.back ? sm(88, 122, a) : 1; return { f, far: r.far, p: f > .02 ? keyed(r.k, a) : null }; }), between = (i, j, u) => st[i].p && st[j].p ? st[i].p.map((p, m) => [lerp(p[0], st[j].p[m][0], u), lerp(p[1], st[j].p[m][1], u)]) : null;
  const B = (pts, w, c, op = 1, f = 1) => pts && f > .06 ? brush(pts.map((p) => P(p, .1)), w.map((v) => v * k * f), c, op) : "", s0 = sm(0, 16, a);   // s0: near and far side differ only away from the front, so nothing jumps when the face crosses it
  if (who !== "tom") {
    const h1 = mix(hc, hl, old ? 1 : .55);
    hair += B(between(0, 1, .56), [.004, .07, .1, .085, .02], hd, old ? .4 : lerp(.62, .72, s0), lerp(.5, 1, s0)) + B(between(1, 2, .6), [.004, .045, .07, .055, .012], hd, old ? .3 : .6, s0) + B(between(0, 3, .7), [.004, .035, .055, .04, .008], hd, old ? .3 : .55, s0);
    hair += B(between(0, 1, .08), [.004, .026, .036, .024, .004], h1, .85, s0) + B(between(1, 2, .16), [.004, .022, .03, .02, .004], h1, .8, s0);
    hair += B(between(4, 5, .6), [.004, .04, .05, .034, .004], hd, old ? .34 : .62, st[4].f) + B(between(6, 2, .45), [.004, .06, .085, .07, .015], hd, old ? .32 : .6, st[6].f) + B(between(6, 2, .1), [.004, .02, .028, .02, .004], h1, .8, st[6].f);
  } else {
    hair += B(between(0, 1, .5), [.004, .06, .09, .07, .01], hd, .42, lerp(.4, 1, s0)) + B(between(0, 1, -.35), [.003, .02, .03, .022, .003], hl, .8, s0) + B(between(0, 1, 1.25), [.003, .02, .026, .016, .003], hl, .6, s0) + B(st[2].p, [.004, .03, .036, .02, .003], hd, .4, st[2].f) + B(st[3].p, [.004, .04, .06, .05, .01], hd, .4, st[3].f);
  }
  if (G && la > .02) { const E1 = dl > 0 ? [0, 1, 2, 3, 4, 5] : [0, 13, 12, 11, 10, 9, 8], e = E1.map((i) => cap[i]), inn = e.map(([x, y], j) => { const w = [.0, .05, .06, .066, .055, .05, .02][j] * wl * (dl > 0 ? 1 : 1.15) * (1 + .3 * (hash(seed + j * 3.3) - .5)), l = Math.hypot(x, y) || 1; return [x - x / l * w, y - y / l * w]; }); hair += fillP(curve([...e.map(([x, y]) => P([x * 1.1, y * 1.1], .02)), ...inn.reverse().map((p) => P(p, .02))], [0, E1.length - 1, E1.length, 2 * E1.length - 1]), mix(hl, lc, who === "gran" ? .65 : .45), Math.min(.95, la)); }
  // the parting
  if (who !== "tom") { const cw = keyed([[.0, -.49], [.09, -.485], [.13, -.485], [.12, -.48], [.02, -.49], [0, -.49]], a); const pe = a < 110 ? sk[0] : keyed([[0, 0], [0, 0], [.262, -.3], [.36, -.13], [.02, -.1], [.0, .2]], a); hair += brush([P(cw, .02), P([lerp(cw[0], pe[0], .6) + .012, lerp(cw[1], pe[1], .45)], .2), P(pe, .3)], [.006, .017, .02].map((v) => v * k), line1); }
  hair += `</g>` + line(capD, lw);
  st.forEach((r, i) => { if (!r.p) return; hair += B(r.p, old ? [.004, .011, .013, .01, .003] : [.007, .02, .023, .017, .004], line1, 1, r.f * (who === "tom" ? (i === 1 ? s0 : 1) : (i === 2 ? .8 * s0 : i === 3 ? sm(4, 25, a) : 1))); });
  // ---- ears ----
  const ear = (key, far) => {
    if (!C[key]) return ""; const [ex, ey, es] = K(key); if (far && a > 20 && a < 150) return ""; if (!far) at.ear = P([ex, ey], -.06); if (es < .3) return "";
    const r = C.earR * es, d = far ? 1 : -1, q = a > 98 ? -d : d, S = (l) => l.map(([x, y]) => P([ex - q * x * r * .92, ey + y * r], -.06)), D = curve(S([[.45, -.7], [-.1, -1.0], [-.75, -.8], [-1, -.15], [-.85, .5], [-.35, .98], [.25, .95], [.6, .45]]));
    return inked(D, M.skin, lw * .95) + brush(S([[.1, -.5], [-.45, -.45], [-.55, .05], [-.2, .3]]), [.004, .012, .012, .004].map((v) => v * k), mix(M.skinS, E.ink, .5));
  };
  // ---- face ----
  let f = "", fe = "", un = "";
  const eyes = [["eyeN", -1, "browN"], ["eyeF", 1, "browF"]], eyeAt = {}, inkS = mix(M.skinS, E.ink, .42), m = K("mouth"), nz = K("nose");
  if (showSkin) {
    f = `<clipPath id="${id}"><path d="${skD}"/></clipPath>` + fillP(skD, M.skin) + `<g clip-path="url(#${id})">`;
    const side = (d, ws, grow = 1) => {   // a hand-cut band along one side of the face
      const I = d > 0 ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : [0, 18, 17, 16, 15, 14, 13, 12, 11], e = I.map((i) => sk[i]), mx = .5 * (Math.max(...sk.map((p) => p[0])) + Math.min(...sk.map((p) => p[0])));
      const inn = e.map(([x, y], j) => { const u = j / (I.length - 1), w = ws * grow * (d > 0 ? lerp(1, .55, sm(20, 80, a)) : lerp(1, 1.45, sm(5, 40, a))) * (.55 + .75 * Math.sin(Math.PI * clamp(u * .82 + .12))) * (1 + .22 * (hash(seed * 2 + j * 1.7 + d) - .5)); const X2 = a > 40 && d > 0 && I[j] >= 5 && I[j] <= 9 ? lerp(x, .415, sm(40, 85, a) * .8) : x; return [I[j] === 11 ? x - d * .05 : X2 - d * w, I[j] === 11 ? y - .02 : I[j] === 0 ? y + .01 : y - (u > .75 ? ws * .35 : 0)]; });
      return curve([...e.map(([x, y]) => P([x + (x - mx) * .15 + d * .02, y + (y > .4 ? .03 : 0)], SKZ[5])), ...inn.reverse().map((p) => P(p, SKZ[5]))], [0, I.length - 1, I.length, 2 * I.length - 1]);
    };
    const hn = [15, 16, 17, 18, 0, 1, 2]; f += fillP(curve([...hn.map((i) => P(sk[i], SKZ[i])), ...hn.slice().reverse().map((i, j) => P([sk[i][0] + [-.015, .0, .012, .03, .035, .035, .03][j], sk[i][1] + [.01, .035, .05, .04, .038, .035, .02][j]], SKZ[i]))], [0, 4, 6, 7, 9, 13]), mix(M.skin, M.skinS, .6), .7);   // the hair's shadow
    f += fillP(side(-dl, .062), mix(M.skin, M.skinS, .55), .75);
    if (G && la > .02) f += fillP(side(dl, .125, wl), mix(M.skin, lc, .4), .5 * Math.min(1, la)) + fillP(side(dl, .072, wl), mix(lc, M.skinL, .1), Math.min(1, la));
    for (const [c, f0] of [["cheekN", 1], ["cheekF", .9]]) if (a < 104 && !(c === "cheekF" && a > 60)) { const [cx, cy, wx] = K(c); for (const [z, op] of [[1.3, .2], [.95, .28]]) f += fillP(curve(blob(...Pf([cx, cy + .02]), .078 * z * k * f0 * wx, .06 * z * k, seed + 3 + z * 7, .06)), M.blush, X.bl * op * (old ? .7 : 1.15)); }
    if (old) f += hollowCheeks(K, sk, m, Pf, k, a);
    if (G?.below > .01) f += fromBelow(G.below, sk, K, m, nz, P, Pf, k, a, seed, lc);
    if (who !== "tom" && a < 104) f += freckles(K, Pf, k, a, old);
    f += `</g>`;
    for (const [key, sd, bk] of eyes) {
      const e = K(key), vis = key === "eyeN" ? a < 104 : a < 60; eyeAt[key] = Pf([(e[0][0] + e[5][0]) / 2, (e[2][1] + e[7][1]) / 2]); if (!vis) continue;
      const z = eye(e, sd, C, X, { Pf, k, blink, s, old, a, seed, look: [((o.look?.[0] ?? 0) + X.lx) * s, (o.look?.[1] ?? 0) + X.ly], mirror: o.mirror ?? 0, lc, t }); if (key === "eyeN" && a < 60 || a < 14) un += z; else fe += z;
      const bz = brow(K(bk), sd, X, Pf, k, old ? mix(hd, E.ink, .22) : mix(hd, E.ink, who === "tom" ? .1 : .22), old, blink); if (key === "eyeN") un += bz; else fe += bz;
    }
    if (old) f += `<g clip-path="url(#${id})">${wrinkles(K, sk, m, nz, X, Pf, k, a, inkS, talk)}</g>`;
    fe += noseArt(nz, Pf, k, a, old, inkS) + mouth(m, X, talk, Pf, k, old, lw, a, t, seed);
    { const cx = lerp(sk[11][0], sk[10][0], .05) + (a < 85 ? .012 * sm(0, 35, a) : -.03), cy = sk[11][1] - .058, v = 1 - sm(62, 84, a); if (v > .05 && who !== "tom") fe += brush([[cx + .002, cy - .022], [cx - .004, cy - .002], [cx + .003, cy + .016]].map(Pf), [.003, .011, .003].map((q) => q * k * v), mix(M.skinS, E.ink, .16)) + brush([[cx - .03, cy - .044], [cx, cy - .036], [cx + .03, cy - .045]].map(Pf), [.002, .006, .002].map((q) => q * k * v), mix(M.skin, M.skinS, .6)); }   // the dimple in the chin, the same for both Kates
    if ((o.drop ?? 0) > .01) { const e = K("eyeN"), d = o.drop, x0 = lerp(e[7][0], e[8][0], .4), y0 = e[7][1] + .015, y1 = y0 + d * .26, q = Pf([x0 - .012 * d, y1]), q0 = Pf([x0, y0]); fe += brush([q0, [(q[0] + q0[0]) / 2 + .006 * k, (q[1] + q0[1]) / 2], q], [.004, .009, .012].map((v) => v * k), E.glint, .5) + inked(curve([[q[0], q[1] - .03 * k], [q[0] + .015 * k, q[1] + .004 * k], [q[0], q[1] + .018 * k], [q[0] - .015 * k, q[1] + .004 * k]], [0]), mix(M.dropD, E.glint, .7), lw * .3); }
    fe = `<g clip-path="url(#${id})">${fe}</g>` + un;
  }
  Object.assign(at, { crown: P([cap[0][0], cap[0][1]], .02), chin: skP[11], mouth: Pf(m), nape: P(K("rootB" in C ? "rootB" : "neck"), -.1), neckTop: P(K("neck"), -.05) });
  at.eyeL = eyeAt[s > 0 ? "eyeN" : "eyeF"] ?? P([0, 0]); at.eyeR = eyeAt[s > 0 ? "eyeF" : "eyeN"] ?? P([0, 0]);
  const NT = K("neck");
  logHead({ owner: o.owner ?? who, head: [o.x, o.y], rot: roll, headH: k, headW: .92 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([NT[0], NT[1] + .38], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  const face = showSkin ? f + line(skL, lw) + fe : "", ctx = { P, k, t, seed, a, s, yaw, roll, at, lw, li, sk, cap, K, hc, hd, hl, H, past: o.past, bodyYaw: o.bodyYaw ?? yaw, lit: G ? { la, dl: dl * s, c: mix(hl, lc, .6) } : null, x: o.x, y: o.y, front };
  const e1 = ear("ear"), e2 = ear("earF", true), body = over ? e2 + face + (who === "kate" || old ? e1 : "") + hair + (who === "tom" ? e1 : "") : hair + e2 + e1 + face;
  return { body, ctx, at };
}
// ---------- features ----------
function freckles(K, Pf, k, a, old) {   // typed off key-I4: a loose cloud over each cheek and a few over the nose
  const S = [[-.09, .0], [-.045, -.022], [.006, -.016], [.056, -.022], [.1, -.036], [-.042, .03], [-.006, .018], [.038, .014], [.086, .006], [.014, .05]], op = old ? .5 : .92; let s = "";
  const dot = (p, r, j) => { s += fillP(curve(blob(...Pf(p), r * k, r * .92 * k, j * 3.1, .14, 7)), M.freck, op); };
  for (const [c, d] of [["cheekN", 1], ["cheekF", -1]]) { if (c === "cheekF" && a > 58) continue; const [cx, cy, w] = K(c); S.forEach(([x, y], j) => { if (w < .7 && j % 2) return; dot([cx + x * d * w, cy - .008 + y], .0062 + .0035 * hash(j * 2.7 + 1), j); }); }
  const nx = keyed([[0, .145], [.262, .15], [.43, .11], [.4, .1]], a); if (a < 60) [[-.036, .008], [.0, -.014], [.034, .01]].forEach(([x, y], j) => dot([nx[0] + x * (1 - a / 90), nx[1] + y], .0062, j + 20));
  return s;
}
const lidY = (e, x) => { const [x0, y0] = e[0], [x1, y1] = e[5]; return lerp(y0, y1, clamp((x - x0) / ((x1 - x0) || 1e-6))); };
function eye(e, side, C, X, q) {
  const { Pf, k, old, a, s } = q, w = Math.abs(e[5][0] - e[0][0]), B = q.blink, cx = (e[0][0] + e[5][0]) / 2, topY = Math.min(...e.slice(0, 6).map((p) => p[1])), botY = Math.max(...e.map((p) => p[1])), u = (x) => clamp((x - e[0][0]) / ((e[5][0] - e[0][0]) || 1e-6));
  const close = (x) => lidY(e, x) + .03 * 4 * u(x) * (1 - u(x)), up = (p) => { const l = lidY(e, p[0]); return [p[0], lerp(l + (p[1] - l) * X.open, close(p[0]), B)]; }, lo = (p) => { const l = lidY(e, p[0]); return [p[0], lerp(l + (p[1] - l) * (1 - X.low * 1.3), close(p[0]), B * .8)]; };
  const Up = e.slice(0, 6).map(up), Lo = e.slice(6).map(lo), pts = [...Up, ...Lo].map(Pf), D = curve(pts, [0, 5]), id = uid("e"); let r = "";
  if (old) { const cre = e.slice(0, 6).map(([x, y], i) => { const l = lidY(e, x); return [x + (i === 0 ? side * .012 : 0), lerp(l, l + (y - l) * 1.14, .96) - .012 + B * .008]; }); r += fillP(curve([...cre, ...Up.slice().reverse()].map(Pf), [0, 5, 6, 11]), M.skinS, .55) + brush(cre.map(Pf), [.004, .01, .012, .011, .008, .003].map((v) => v * k), mix(M.skinS, E.ink, .45)); }
  if (B < .96) {
    r += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, mix(M.dial, E.glint, .62)) + `<g clip-path="url(#${id})">` + fillP(curve([...Up, ...Up.slice().reverse().map(([x, y]) => [x, y + .024])].map(Pf), [0, 5, 6, 11]), mix(M.skinS, M.dial, .45), .6);
    const ir = C.irisR * X.iris, pr = sm(45, 85, a), far = side > 0 ? sm(8, 35, a) : 0, sq = 1 - .3 * pr - .14 * far, my = lerp(topY, botY, .47), ix = cx + pr * w * .1 + (q.look[0] * (w * .5 - ir * .62)) * .92, iy = my + q.look[1] * (botY - topY) * .26, bl = (x, y, rx, ry, sd) => curve(blob(...Pf([x, y]), rx * k, ry * k, sd, .02, 12));
    r += fillP(bl(ix, iy, ir * sq, ir * 1.1, 3), E.ink) + fillP(curve([[ix - ir * .74 * sq, iy + ir * .16], [ix, iy + ir * .42], [ix + ir * .74 * sq, iy + ir * .16], [ix + ir * .5 * sq, iy + ir * .72], [ix, iy + ir * .92], [ix - ir * .5 * sq, iy + ir * .72]].map(Pf), [0, 2]), mix(E.iris, M.hairKL, .22), .95) + fillP(bl(ix, iy + ir * .05, ir * .42 * sq, ir * .5, 7), E.pupil);
    if (q.mirror > .02) r += `<g opacity="${R1(q.mirror)}">${grinMini(Pf([ix, iy]), ir * k * .92)}</g>`; else r += fillP(bl(ix - ir * .34 * s, iy - ir * .42, ir * .25, ir * .27, 2), E.glint);
    if (X.tear > .02) { const hh = .026 * X.tear, W2 = [e[5], ...e.slice(6), e[0]].map((p, i) => i && i < 4 ? lo(p) : p); r += fillP(curve([...W2, ...W2.slice().reverse().map(([x, y], i) => [x, y - hh * (i && i < 4 ? 1 : .1)])].map(Pf), [0, 4, 5, 9]), mix(M.drop, E.glint, .72), .85) + fillP(bl(ix + ir * .4 * s, iy + ir * .62, ir * .2, ir * .16, 4), E.glint, X.tear); }
    r += `</g>`;
  }
  r += brush([Up[5], ...Lo, Up[0]].map(Pf), [.012, .016, .017, .016, .012].map((v) => v * k), E.ink);
  const tip = [Up[0][0] + (Up[0][0] - Up[1][0]) * .22, Up[0][1] + .001]; r += brush([tip, ...Up].map(Pf), [.12, .8, 1, 1.08, 1, .8, .5].map((v) => v * C.lash * k), E.ink);
  return r;
}
// a tiny grinning head (his reflection)
function grinMini([x, y], r) { const T = (l) => l.map(([a, b]) => [x + a * r, y + b * r]); return fillP(curve(T([[0, -1.05], [.34, -.72], [.62, -.24], [.36, .42], [.06, 1.0], [-.06, 1.0], [-.36, .42], [-.62, -.24], [-.34, -.72]])), E.coldRim) + fillP(curve(blob(x - .25 * r, y - .32 * r, .19 * r, .2 * r, 2, .05, 7)), E.pupil) + fillP(curve(blob(x + .25 * r, y - .3 * r, .14 * r, .15 * r, 3, .05, 7)), E.pupil) + fillP(curve(T([[-.5, -.08], [-.2, .16], [.2, .16], [.5, -.08], [.26, .46], [0, .74], [-.26, .46]]), [0, 3, 5]), E.pupil) + brush(T([[-.34, .1], [-.1, .32], [.1, .32], [.34, .1]]), [.03, .13, .13, .03].map((v) => v * r), E.coldRim); }
function brow(b, side, X, Pf, k, col, old, B) {
  const up = X.open > 1 ? (X.open - 1) * .07 : 0, L = [X.bo, X.bo * .6 + X.bi * .25 + X.ba, X.bo * .15 + X.bi * .7 + X.ba, X.bi];
  return brush(b.map(([x, y], i) => Pf([x - side * X.kn * (i / 3), y - L[i] - up + B * .012 + X.skew * side * .02])), (old ? [.005, .015, .017, .011] : [.006, .02, .024, .014]).map((v) => v * k), col);
}
function noseArt(p, Pf, k, a, old, ink) {
  const f0 = 1 - sm(2, 26, a), op = 1 - sm(66, 80, a); let s = "";
  s += brush(p.map(Pf), [lerp(.006, .004, f0), .015, .019, .008].map((v) => v * k * (.5 + .5 * op)), op < .5 ? ink : E.ink, 1);
  if (old && a < 62) { const u = sm(0, 30, a), w = [[lerp(-.062, .178, u), lerp(.2, .212, u)], [lerp(-.074, .165, u), lerp(.226, .235, u)], [lerp(-.056, .18, u), lerp(.248, .256, u)]]; s += brush(w.map(Pf), [.003, .01, .004].map((v) => v * k), ink); if (a < 26) s += brush(w.map(([x, y]) => Pf([lerp(-x, .31, sm(0, 35, a)), y])), [.003, .01, .004].map((v) => v * k * (1 - sm(12, 26, a))), ink); s += brush([[lerp(-.022, .2, u), .06], [lerp(-.026, .198, u), .12], [lerp(-.034, .188, u), .17]].map(Pf), [.002, .009, .002].map((v) => v * k), ink, .7); }
  return s;
}
// his light from below (shot 36): it climbs over the planes that look down: chin and jaw, under the cheeks, over the lip, the lids under the brows
function fromBelow(u, sk, K, m, nz, P, Pf, k, a, seed, lc) {
  const y0 = lerp(.56, -.36, clamp(u)), on = (y) => sm(y0 - .05, y0 + .06, y), soft = mix(M.skin, lc, .34), hard = mix(M.skin, lc, .82), S = (pts, y, c = [], col = hard, op = 1) => fillP(curve(pts.map(Pf), c), col, op * on(y));
  const e = Array.from({ length: 9 }, (_, i) => P([lerp(-.6, .6, i / 8), y0 + .035 * Math.sin(i * 1.9 + 1) + (hash(seed + i) - .5) * .03 - .1 * Math.sin(Math.PI * i / 8)], .2)); let s = fillP(curve([...e, P([.9, 1.2]), P([-.9, 1.2])], [0, 8, 9, 10]), soft, .85);
  const J = [6, 7, 8, 9, 10, 11, 12, 13, 14], w = [.012, .05, .075, .085, .08, .062, .085, .09, .03], mx = sk[11][0], jaw = J.map((i) => sk[i]), inn = jaw.map(([x, y], j) => { const dx = mx - x, dy = .1 - y, l = Math.hypot(dx, dy) || 1; return [x + dx / l * w[j], y + dy / l * w[j]]; });
  s += S([...jaw.map(([x, y]) => [mx + (x - mx) * 1.08, y + .02]), ...inn.reverse()], .43, [0, 8, 9, 17]);
  for (const [c, d] of [["cheekN", -1], ["cheekF", 1]]) { if (d > 0 && a > 58) continue; const [cx, cy, z] = K(c); s += S([[cx + d * .1 * z, cy + .02], [cx + d * .02, cy + .055], [cx - d * .085 * z, cy + .03], [cx - d * .05 * z, cy + .085], [cx + d * .03 * z, cy + .105], [cx + d * .1 * z, cy + .07]], cy + .06, [0, 2]); }
  s += S([[m[0] - .05, m[1] - .075], [m[0], m[1] - .092], [m[0] + .05, m[1] - .075], [m[0] + .034, m[1] - .05], [m[0], m[1] - .058], [m[0] - .034, m[1] - .05]], m[1] - .07, [0, 2]);
  s += S([[nz[0][0] - .004, nz[2][1] - .014], [nz[1][0], nz[1][1] - .045], [nz[2][0], nz[2][1] - .045], [nz[3][0] + .004, nz[3][1] - .014], [(nz[0][0] + nz[3][0]) / 2, nz[2][1] + .004]], .17, [0, 3]);
  for (const [n2, d] of [["browN", 1], ["browF", -1]]) { if (d < 0 && a > 50) continue; const b = K(n2), q = K(d > 0 ? "eyeN" : "eyeF"); s += S([b[0], b[1], b[2], b[3], [lerp(b[3][0], q[4][0], .5), lerp(b[3][1], q[4][1], .4)], [q[3][0], lerp(b[2][1], q[3][1], .55)], [q[2][0], lerp(b[1][1], q[2][1], .5)], [q[1][0], lerp(b[0][1], q[1][1], .55)]].map(([x, y]) => [x, y + .012]), -.04, [0, 3]); }
  return s;
}
function hollowCheeks(K, sk, m, Pf, k, a) {
  const [cx, cy] = K("cheekN"), [fx, fy, fw] = K("cheekF"), e = sk[15]; let s = "";
  s += fillP(curve([[lerp(cx, e[0], .72), cy + .015], [lerp(cx, m[0], .08), cy + .085], [lerp(cx, m[0], .32), cy + .15], [lerp(cx, m[0], .12), cy + .19], [lerp(cx, e[0], .45), cy + .13]].map(Pf), [0]), mix(M.skin, M.skinS, .6), .7);
  if (a < 58) s += fillP(curve([[fx + .13 * fw, fy + .03], [fx + .02 * fw, fy + .095], [fx - .05 * fw, fy + .155], [fx + .02 * fw, fy + .19], [fx + .13 * fw, fy + .13]].map(Pf), [0]), mix(M.skin, M.skinS, .6), .7);
  return s;
}
function wrinkles(K, sk, m, nz, X, Pf, k, a, ink, talk) {
  const L = (pts, w, op = 1) => brush(pts.map(Pf), [.2, 1, .8, .15].slice(0, pts.length).map((v) => v * w * k), ink, op); let s = "";
  const eN = K("eyeN"), eF = K("eyeF"), sml = Math.max(0, X.ms) * .02, u = sm(0, 35, a), pr = sm(40, 85, a), mw = m[2] * X.mw, mf = m[3] * X.mw;
  // nose to mouth, and down to the jaw
  const nx = lerp(lerp(-.078, .15, u), .4, pr), ny = lerp(lerp(.215, .228, u), .2, pr); s += L([[nx, ny], [nx - .045 - sml, lerp(ny, m[1], .45)], [m[0] - mw - .035 - sml, m[1] - .015], [m[0] - mw - .028, m[1] + .05]], .015) + L([[m[0] - mw - .012, m[1] + .03], [m[0] - mw - .018, m[1] + .065], [m[0] - mw - .004, m[1] + .095]], .01);
  if (a < 58) { const fx = lerp(.078, .318, u), z = 1 - .6 * u; s += L([[fx, ny - .002], [fx + .045 * z, lerp(ny, m[1], .45)], [m[0] + mf + .035 * z, m[1] - .015], [m[0] + mf + .026 * z, m[1] + .05]], .014 * (1 - .3 * u)); }
  // under the eyes, crow's feet
  for (const [e, d] of a < 58 ? [[eN, -1], [eF, 1]] : [[eN, -1]]) { const o = e[0], z = d > 0 ? 1 - .6 * u : 1 - .3 * pr, dn = .03; s += L([[e[6][0], e[6][1] + dn * .8], [e[7][0], e[7][1] + dn + .008], [e[8][0], e[8][1] + dn + .002]], .012); for (const [dy, l, y0] of [[-.034, .056, -.014], [.004, .066, .004], [.04, .05, .02]]) s += L([[o[0] + d * .022, o[1] + y0], [o[0] + d * (.022 + l * .5 * z), o[1] + y0 + dy * .35], [o[0] + d * (.022 + l * z), o[1] + y0 + dy]], .011); }
  // forehead
  const bx = lerp(lerp(0, .185, u), .33, pr), W = lerp(lerp(.135, .115, u), .05, pr), lift = -(X.bi + X.bo) * .3; for (const [y, w, q] of [[-.175, .8, .2], [-.215, .56, .6]]) s += L([[bx - W * w, y + .014 + lift], [bx - W * w * .3, y - .004 + lift], [bx + W * w * .4, y + .002 + lift], [bx + W * w * .9, y + .012 + lift]], .01, .85);
  if (X.kn > .004) { const gx = lerp(0, .215, u); for (const d of [-1, 1]) s += L([[gx + d * .02, -.1], [gx + d * .014, -.07], [gx + d * .02, -.045]], .013 * Math.min(1, X.kn * 70) * (1 - pr)); }
  // small lines over the thin lips
  if (a < 60) for (const x of [-.45, .5]) s += L([[m[0] + x * mw * .8, m[1] - .05], [m[0] + x * mw * .74, m[1] - .036], [m[0] + x * mw * .72, m[1] - .024]], .007, .7);
  return s;
}
function mouth(m, X, talk, Pf, k, old, lw, a, t, seed) {
  const [cx, cy, wn, wf] = m, wob = Math.sin(t * 13 + seed * 2.3), wide = X.mw * (1 + X.ms * .06) * (1 - talk * (.1 + .12 * wob) * (1 - X.mr)), mo = X.mo + talk * (old ? .04 : .046), bow = X.ms * .034, N = 9, up = [], lo = [];
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + (u < 0 ? u * wn : u * wf) * wide, arc = 1 - u * u, y = cy + X.my + bow * (arc * 2 - 1) * (bow > 0 ? 1 : .85), op = Math.sqrt(Math.max(0, arc)) * mo, tl = u * .1 * mo * (a > 10 ? 1 : 0); up.push([x, y - op * (.42 + .18 * X.mr) - tl]); lo.push([x, y + op * (.72 - .06 * X.mr) - tl]); }
  const dark = mix(E.ink, M.lip, .16); let s = "";
  if ((!old || mo > .02) && a < 62) { const z = Math.max(lo[4][1], cy + X.my) + .034; s += brush([[cx - wn * wide * .42, z - .004], [cx, z + .001], [cx + wf * wide * .42, z - .004]].map(Pf), [.002, .008, .002].map((v) => v * k), mix(M.skin, M.skinS, .75)); }
  if (mo > .004) {
    const D = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), X.mr > .5 ? [] : [0, N - 1]), id = uid("m"); s += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, mix(E.ink, M.lip, .2));
    if (mo > .018) { s += `<g clip-path="url(#${id})">${fillP(curve(blob(...Pf([cx - wn * .1, cy + X.my + mo * .82]), wn * wide * .72 * k, mo * .5 * k, 4, .06)), mix(M.lip, M.blush, .25))}`; if (mo > .034 && X.mr < .8 && a < 70) s += fillP(curve([...up.slice(1, 8), ...up.slice(1, 8).reverse().map(([x, y]) => [x, y + mo * .2])].map(Pf), [0, 6, 7, 13]), mix(M.dial, E.glint, .3)); s += `</g>`; }
    s += line(D, lw * .72, E.ink);
  } else s += brush(up.map(Pf), [.2, .6, .9, 1, 1, 1, .9, .6, .2].map((v) => v * (old ? .015 : .019) * k * (1 - .1 * X.press)), dark);
  if (X.ms > .3 && mo < .03) for (const [i, d, w] of [[0, -1, wn], [N - 1, 1, wf]]) if (w > .03) { const c = up[i]; s += brush([[c[0] + d * .002, c[1] - .012], [c[0] + d * .009, c[1] - .002], [c[0] + d * .007, c[1] + .008]].map(Pf), [.002, .011, .002].map((v) => v * k), dark); }
  if (X.press > .5 && mo < .01) for (const [i, d, w] of [[0, -1, wn], [N - 1, 1, wf]]) if (w > .03) { const c = up[i]; s += brush([[c[0] + d * .012, c[1] - .014], [c[0] + d * .018, c[1]], [c[0] + d * .012, c[1] + .014]].map(Pf), [.002, .009, .002].map((v) => v * k), M.skinS); }
  return s;
}

// ---------- the braid ----------
function motion(c) {   // degrees the hanging hair is pushed aside by the head's own movement, at any time
  if (!c.past) return () => 0; const memo = new Map();
  return (t) => { const q = Math.round(t * 1e4); if (!memo.has(q)) { const a = c.past(t - .05), b = c.past(t); memo.set(q, clamp((b.x - a.x) / .05 / c.k * 13 + ((b.roll ?? 0) - (a.roll ?? 0)) / .05 * .1, -34, 34)); } return memo.get(q); };
}
function braid(c, thin) {
  const { k, t, a, s, P, H, lw, seed } = c, by = Math.abs((((c.bodyYaw + 540) % 360) - 180)), down = H.back ?? by >= 100, near = (s > 0) !== !!H.swap, W = (thin ? .064 : .122) * k, len = (thin ? .8 : .86) * (H.len ?? 1) * k;
  const root = P(keyed(down ? KATE.rootB : near ? KATE.rootN : KATE.rootF, a), -.08), n = 9, mv = motion(c), wind = clamp(H.wind ?? 0), wd = H.windDir ?? 1, sd = down ? 0 : (H.swap ? -1 : 1);   // sd 1 = hangs screen left of the middle
  const ch = chain(t, { root: () => root, aim: () => 90 - (H.lean ?? 0) - (H.swing ?? 0) - wind * wd * 62, bend: (q) => mv(q), len: Array(n).fill(len / n), wave: { amp: 1.7 + wind * 7, hz: .333 + wind * .9, phase: seed * .7 }, late: .035, damp: .42 });
  let sp = [root]; let [x, y] = root; const inn = near ? lerp(-6, -26, sm(30, 85, a)) * (s > 0 ? 1 : -1) : 6 * s;
  for (let i = 0; i < n; i++) { const u = i / (n - 1), an = (ch[i].ang + (down ? 0 : inn * (1 - sm(0, .55, u)) + sd * 5 * Math.sin(u * 3.4 + .4))) * D2R; x += Math.cos(an) * len / n; y += Math.sin(an) * len / n; sp.push([x, y]); }
  if (H.drape) { const q = sp[3], dx = H.drape[0] - q[0], dy = (H.drape[1] - q[1]) * .5; sp = sp.map((p, i) => { const w = sm(0, 3, i); return [p[0] + dx * w, p[1] + dy * w]; }); }
  const at = (u) => { const i = clamp(u, 0, 1) * n, j = Math.min(n - 1, Math.floor(i)), f = i - j, A = sp[j], B = sp[j + 1]; const A0 = sp[Math.max(0, j - 1)], B1 = sp[Math.min(n, j + 2)], ta = Math.atan2(B[1] - A0[1], B[0] - A0[0]), tb = Math.atan2(B1[1] - A[1], B1[0] - A[0]); return { x: lerp(A[0], B[0], f), y: lerp(A[1], B[1], f), an: lerp(ta, tb, f) }; };
  const T = (o, w, h) => (m, v) => [o.x + Math.cos(o.an) * v * h - Math.sin(o.an) * m * w, o.y + Math.sin(o.an) * v * h + Math.cos(o.an) * m * w];
  let g = ""; const li = lw * (thin ? .7 : .92), sh = c.lit ? c.lit.c : c.hl, N = thin ? 9 : 6, step = 1 / (N + .35), Hh = len * step;
  // tail and tie first, the plaits come down over them
  const e = at(1), wv = Math.sin(t * 2.1 + seed) * .03, tl = (thin ? .34 : .44) * k, Q = T({ ...e, an: e.an }, W, tl), tail = [Q(.42, -.02), Q(.72, .2), Q(.8 + wv, .48), Q(.42 + wv * 3, .78), Q(.05 + wv * 5, 1.02), Q(-.28 + wv * 3, .74), Q(-.74 + wv, .46), Q(-.7, .2), Q(-.42, -.02)];
  g += inked(curve(tail, [0, 4, 8]), c.hc, li) + brush([Q(-.36, .1), Q(-.46 + wv, .4), Q(-.12 + wv * 3, .76)], [.01, .4, .02].map((v) => v * W), c.hd, thin ? .6 : .85) + brush([Q(.26, .1), Q(.42 + wv, .38), Q(.26 + wv * 3, .66)], [.01, .22, .02].map((v) => v * W), sh, .9) + brush([Q(.0, .12), Q(.0 + wv, .4), Q(.1 + wv * 3, .68)], [.3, 1, .2].map((v) => v * li * .6), E.ink);
  const tone = thin ? .5 : .7;
  for (let j = N - 1; j >= 0; j--) {   // lobes, left and right in turn, the upper one over the lower one
    const u = (j + .55) * step, o = at(u), z = (j % 2 ? 1 : -1), w = W * (1 - .16 * u), L = T(o, w, Hh);
    const lobe = [L(-z * .78, -.82), L(-z * .1, -1.0), L(z * .66, -.74), L(z * 1.08, -.1), L(z * 1.0, .48), L(z * .58, 1.02), L(-z * .02, 1.26), L(-z * .4, 1.12), L(-z * .34, .62), L(-z * .5, .1), L(-z * .8, -.3)];
    g += inked(curve(lobe), c.hc, li);
    g += fillP(curve([L(z * .86, .4), L(z * .5, .96), L(-z * .02, 1.17), L(-z * .34, 1.06), L(-z * .28, .6), L(-z * .34, .16), L(z * .2, .56)], [0]), c.hd, tone);
    g += brush([L(-z * .1, -.72), L(z * .5, -.5), L(z * .82, -.06), L(z * .78, .34)], [.02, .17, .2, .02].map((v) => v * W), c.lit && (c.lit.dl > 0) !== (z < 0) ? sh : mix(c.hc, c.hl, thin ? 1 : .6), .9);
    g += brush([L(-z * .5, -.52), L(z * .08, -.2), L(z * .4, .34)], [.1, .85, .1].map((v) => v * li * .62), thin ? mix(c.hd, E.ink, .5) : E.ink);
  }
  { const o = at(1), R = T(o, W, W), tie = [R(-.7, -.34), R(0, -.42), R(.7, -.34), R(.78, .3), R(0, .38), R(-.78, .3)]; g += inked(curve(tie, [0, 2, 3, 5]), M.brass, li) + brush([R(-.5, .16), R(0, .22), R(.52, .16)], [.04, .2, .04].map((v) => v * W), M.brassD, .9) + brush([R(-.45, -.16), R(-.05, -.22), R(.3, -.18)], [.04, .14, .04].map((v) => v * W), M.ember, .9); }
  Object.assign(c.at, { braidRoot: root, braidTie: [e.x, e.y], braidTip: Q(.05 + wv * 5, 1.02) });
  return { g, back: !down && !near && by > 62 };
}
export function kateHead(o) { const h = head(o, KATE, "kate", KATE_EXPR); if (o.hair?.none) return { back: "", front: h.body, at: h.at }; const b = braid(h.ctx, false); return { back: b.back ? b.g : "", front: (b.back ? "" : b.g) + h.body, at: h.at }; }
export function granHead(o) { const h = head(o, GRAN, "gran", GRAN_EXPR); if (o.hair?.none) return { back: "", front: h.body, at: h.at }; const b = braid(h.ctx, true); return { back: b.back ? b.g : "", front: (b.back ? "" : b.g) + h.body, at: h.at }; }

// ---------- Tom's hair: tufts out of the crown, a fringe over the forehead ----------
export function tomHead(o) {
  const h = head(o, TOM, "tom", TOM_EXPR), c = h.ctx, { P, k, t, a, sk, cap, hc, hd, hl, lw, lit, s } = c, mv = motion(c), lag = mv(t - .1) * .5 + mv(t - .2) * .3;
  const tuft = (r0, r1, dir, len, bend, sd, z = .05, ink = lw, cut = 0) => {   // r0, r1 = the root's two ends (inside the hair), dir deg (0 right, 90 down) in head space
    const sway = (Math.sin(t * 2 + sd * 1.7) * 2.2 - lag * (dir < 0 ? 1 : .5) * s), an = (dir + sway) * D2R, m = [(r0[0] + r1[0]) / 2, (r0[1] + r1[1]) / 2], ux = Math.cos(an), uy = Math.sin(an), tip = [m[0] + ux * len - uy * bend * len, m[1] + uy * len + ux * bend * len];
    const m0 = [lerp(r0[0], tip[0], .5) - ux * 0 + -uy * -bend * len * .55, lerp(r0[1], tip[1], .5) + ux * -bend * len * .55], m1 = [lerp(r1[0], tip[0], .45) + uy * bend * len * .3, lerp(r1[1], tip[1], .45) - ux * bend * len * .3];
    const pts = [r0, m0, tip, m1, r1].map((p) => P(p, z)), L2 = lit && (lit.dl > 0) === ((tip[0] - m[0]) * s > 0);
    return fillP(curve(pts, [0, 2, 4]), hc) + brush([lerpP(r0, r1, .5), lerpP(m0, m1, .42), lerpP(m0, tip, .55)].map((p) => P(p, z)), [.004, .02, .003].map((v) => v * k), L2 ? lit.c : hl, .85) + brush([lerpP(r0, r1, .78), lerpP(m0, m1, .8), lerpP(m1, tip, .6)].map((p) => P(p, z)), [.004, .018, .003].map((v) => v * k), hd, .5) + brush([lerpP(pts[0], pts[1], cut), pts[1], pts[2]], [.12, .9, .9].map((v) => v * ink), E.ink) + brush([pts[2], pts[3], lerpP(pts[4], pts[3], cut)], [.9, .85, .12].map((v) => v * ink), E.ink);
  };
  const lerpP = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];
  const capAt = (q) => { const i = Math.floor(q), f = q - i, A = cap[((i % 14) + 14) % 14], B = cap[(((i + 1) % 14) + 14) % 14]; return [lerp(A[0], B[0], f), lerp(A[1], B[1], f)]; };
  const out = (q, w, len, lean, bend, sd) => { const A = capAt(q - w), B = capAt(q + w), m = capAt(q), i = (p) => [p[0] * .86, p[1] * .86]; return tuft(i(A), i(B), Math.atan2(m[1], m[0]) / D2R + lean, len, bend, sd); };
  // crown and back: [place on the outline, half width, length, lean, bend]; the cowlick is the two at the crown
  const xm = s < 0 ? 1 - sm(0, 20, a) : 0, dip = 1 - 2.2 * xm * (1 - xm), blend = (L, mirQ) => xm ? L.map((v, i) => { const m = L[L.length - 1 - i], q = mirQ(m); return v.map((x, j) => j === 5 ? x : lerp(x, q[j], xm)); }) : L;
  const cr = blend([[-1.1, .7, .13, 40, .5, 2], [-.3, .5, .25, 30, .55, 3], [.75, .6, .24, 48, .5, 4], [1.9, .55, .21, 56, .42, 5], [3.0, .5, .17, 52, .3, 6]], (m) => [-m[0], m[1], m[2], -m[3], -m[4], 0]);
  let back = "", crown = "", fringe = "";
  for (const [q, w, l, le, b, sd] of cr) crown += out(q, w, l * dip, le, b, sd);
  for (const [q, w, l, le, b, sd] of [[8.75, .5, .17, -34, -.35, 9], [7.85, .42, .13, -8, -.25, 10]]) back += out(q, w, l, le, b, sd);
  // fringe: along the hairline 16 17 18 0 1 2; it goes away as the face does
  const HL = [15, 16, 17, 18, 0, 1, 2].map((i) => sk[i]), hAt = (q) => { const i = Math.min(5, Math.floor(q)); return lerpP(HL[i], HL[i + 1], q - i); }, ff = 1 - sm(80, 108, a);
  if (ff > .03) {
    const FR = [[.5, .5, 88, .2, .1, 20], [1.7, 1.0, 100, .2, .24, 21], [3.4, 1.1, 78, .215, .2, 22], [5.1, .8, 52, .14, -.2, 26]].map(([q, w, dir, l, b, sd]) => { const A = hAt(Math.max(0, q - w)), B = hAt(Math.min(6, q + w)); return [A[0] * .97, A[1] - .035, B[0] * .97, B[1] - .035, dir, l, b, sd]; });
    const FB = xm ? FR.map((v, i) => { const m = FR[3 - i], q = [-m[2], m[3], -m[0], m[1], 180 - m[4], m[5], -m[6]]; return v.map((x, j) => j === 7 ? x : lerp(x, q[j], xm)); }) : FR;
    for (const i of [0, 3, 1, 2]) { const [ax, ay, bx, by, dir, l, b, sd] = FB[i]; fringe += tuft([ax, ay], [bx, by], dir, (l + .035) * ff, b, sd, .24, lw * .8, .42); }
  }
    return { back: "", front: back + h.body + crown + fringe, at: h.at };
}
