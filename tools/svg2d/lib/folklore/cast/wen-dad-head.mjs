// The Wendigo film: DAD'S FACE in every size (g 0..3), hand-cut key drawings typed off design/ref/dad-sheet.jpg + key-I1 / I3 / I6 / I7, blended by yaw. Agent A, 22 Dec 2026.
// ============================== USAGE ==============================
//   import { dadHead, windowEye, eyesInDark, blinkAt, DAD_EXPR } from "./folklore/cast/wen-dad-head.mjs";   WL.resetIds(); WL.mood(..) first
//   const h = dadHead({ x, y, k, yaw: 35, pitch: 0, roll: 0, g: 1, expr: "smile", look: [lx, ly], talk: 0..1, blink: 0..1, t, seed, light: 1 | -1, rim: 0..1, past, detail, warm, open, glow })
//   -> { back, front, at }   draw: h.back, body.back, body.front, h.front, body.hands      at = { crown, chin, mouth, eyeL, eyeR (screen left / right), neckTop, throat, ear } screen px [x, y]
//   x, y = head centre; k = px per hh (crown to chin at g 0; the starved face is longer: chin +6 % at g 2, +10 % at g 3). yaw + = faces screen right, minus = mirrored; every angle is drawn (0 front, 35, 85 profile, 180 back)
//   pitch + = looks down (-20 = the giant from below .. 30); roll + = tips clockwise, any angle (70 = his cheek on the floor). look = SCREEN directions -1..1 also when he is rolled.
//   g      0 warm brown, healthy | 1 ash, hollow cheeks, a little frost | 2 longer, ice ring in the brown iris, frost clumps | 3 a wide ring of ice round a warm brown iris (bigger, touches both lids), lids a third down: kind, never staring; snow in the hair. Every value between is drawn.
//   expr   a name | { from, to, u } | { name, ...overrides } (fields: B0 below)
//          smile (his resting face) humming waiting pleased tooThin mouthOpen turnAway human childOpen dazed loving understands forcedSmile smileDies grief controlledFear blank
//          smileDies: { name: "smileDies", u: 0..1 } brows 0-.4, eyes down .3-.7, mouth .6-1; u 1 = "grief". Eyes go to `look` first, then down; give mark: [lx, ly] for where they end (default [0, .8])
//   talk   works on every expr (the smile stays); open 0..1 = the mouth, beats the expr (mouthOpen / childOpen: open 1 = the cave). Leave talk 0 when open > .3
//   warm   0..1 the ice ring melts back to brown (26A at 83.8). glow 0..1 = golden steam light on the lower face (25, 26); glowDir [x, y] = where the pot is (default [far side, 1])
//   detail 0..1 (default: 0 under k 380, 1 over k 620) lid folds, stubble, grain, frost on the lashes, moustache strands
//   past   (t) => ({ x, y, roll }): the same head earlier; the loose locks then lag behind (leave out = a slow sway)
//   windowEye({ x, y (window CENTRE), w, h, lid: 0..1, look, smile: 0..1, t, dark })   shot 21, clipped to w x h: draw it instead of the view, then the window's bars. lid 0 = shut, 1 = relaxed open; dark 1 = pure black window
//          (default: dark follows the lid: 1 shut .. .1 open). Shot: lid 0 -> 1 over 10 f, blink = lid 1 -> 0 -> 1 in 9 f; on L22 smile 0 -> 1
//   eyesInDark({ x, y (between the eyes), w (outer corner to outer corner), look, blink, t })   shot 15B
//   blinkAt(t, seed) -> 0..1 uneven seeded blinks (his are slow: 10 f)
//   cost with rim: g 0 21 KB, g 1 30, g 2-3 36 (k 200); at k 620 27 / 37 / 43; the worst case (g 3, open mouth, glow, detail 1) 47 KB
//   KEYS  I1: yaw -32, roll -38, pitch 8, g 1 | I3: yaw -14, roll -28, g 2 | I6: yaw -34, roll -18, pitch 8, g 3, mouthOpen | I7: yaw 34, roll 8, g 0
// ===================================================================
import * as WL from "../../legend-wen-look.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = WL;
const R1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---------- curves (the kun-heads kit): Catmull-Rom with real corners, brush = a line that swells ----------
function curve(pts, corners = [], closed = true, ten = 1) {
  const N = pts.length, C = new Set(corners), at = (i) => pts[(i + N) % N];
  let d = `M${R1(pts[0][0])},${R1(pts[0][1])}`;
  const tan = (i, side) => {
    const open = !closed && (i === 0 || i === N - 1);
    if (C.has(i) || open) { const j = i + side, q = at(j), z = at(i), n2 = at(j + side), c = [(q[0] - z[0]) * side, (q[1] - z[1]) * side]; if (C.has((j + N) % N) || (!closed && (j <= 0 || j >= N - 1))) return c; const m = [(n2[0] - z[0]) / 2 * side, (n2[1] - z[1]) / 2 * side]; return [c[0] * 1.5 - m[0] * .5, c[1] * 1.5 - m[1] * .5]; }
    const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2];
  };
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p = at(i), q = at(i + 1), j = (i + 1) % N, a = tan(i, 1), b = tan(j, -1), L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const cap = (v) => { const l = Math.hypot(v[0], v[1]) || 1, s = Math.min(1, L * 1.25 / l) * ten / 3; return [v[0] * s, v[1] * s]; }, A = cap(a), B = cap(b);
    const X0 = R1(p[0]), Y0 = R1(p[1]); d += `c${R1(p[0] + A[0] - X0)} ${R1(p[1] + A[1] - Y0)} ${R1(q[0] - B[0] - X0)} ${R1(q[1] - B[1] - Y0)} ${R1(R1(q[0]) - X0)} ${R1(R1(q[1]) - Y0)}`.replace(/ -/g, "-");
  }
  return d + (closed ? "Z" : "");
}
function brush(pts, ws, col, op = 1) {
  const N = pts.length, A = [], B = [];
  for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(.3, ws[i]) / 2; A.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); B.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
  return fillP(curve(A.concat(B.reverse()), [0, N - 1, N, 2 * N - 1]), col, op);
}
const fillP = (d, c, op = 1) => op <= .01 ? "" : `<path d="${d}" fill="${c}"${op < .995 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const line = (d, w, c = E.ink, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"${op < .995 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const dots = (ps, w, c, op = 1) => ps.length ? line(ps.map(([x, y], i) => i ? `m${R1(R1(x) - R1(ps[i - 1][0]))} ${R1(R1(y) - R1(ps[i - 1][1]))}h0`.replace(/ -/, "-") : `M${R1(x)} ${R1(y)}h0`).join(""), w, c, op) : "";
const disc = ([x, y], r, sq = 1, rot = 0) => { const a = [], cr = Math.cos(rot), sr = Math.sin(rot); for (let i = 0; i < 8; i++) { const t = i / 8 * Math.PI * 2, u = Math.cos(t) * r * sq, v = Math.sin(t) * r; a.push([x + u * cr - v * sr, y + u * sr + v * cr]); } return curve(a); };
const along = (pts, u) => { const f = clamp(u) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)); return pts[i].map((v, j) => lerp(v, pts[i + 1][j], f - i)); };
// frost / snow: a scalloped clump along a spine. n lobes is fixed per clump, so nothing pops when it turns or grows
function frost(pts, ws, n, k, seed, o = {}) {
  const up = [], lo = [], sh = []; let big = 0;
  for (let i = 0; i <= n; i++) {
    const u = clamp((i + (i && i < n ? (hash(seed + i * 5.1) - .5) * .85 : 0)) / n), p = along(pts, u), a = along(pts, u - .04), b = along(pts, u + .04), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = along(ws.map((v) => [v]), u)[0]; big = Math.max(big, w);
    const f = (j) => .24 + .46 * hash(seed + i * 3.3 + j); up.push([p[0] + dy / l * w * f(1), p[1] - dx / l * w * f(1)]); lo.push([p[0] - dy / l * w * f(2), p[1] + dx / l * w * f(2)]); if (i % 3 === 1 && w > .02 * k) sh.push([p, w]);
  }
  if (big < .006 * k) return "";
  const ring = up.concat(lo.reverse()), ar = ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), sw = ar > 0 ? 1 : 0;
  const path = (dx, dy) => { let d = `M${R1(ring[0][0] + dx)},${R1(ring[0][1] + dy)}`; for (let i = 1; i <= ring.length; i++) { const p = ring[i % ring.length], q = ring[i - 1], r = Math.max(.5, Math.hypot(p[0] - q[0], p[1] - q[1]) * .58); const e = r > 6 ? Math.ceil(r) : R1(r); d += `a${e} ${e} 0 0 ${sw} ${R1(R1(p[0]) - R1(q[0]))} ${R1(R1(p[1]) - R1(q[1]))}`.replace(/ -/g, "-"); } return d + "Z"; };
  const dn = o.drop ?? .006 * k;
  const id = uid("f"); let s = `<defs><path id="${id}" d="${path(0, 0)}"/></defs><use href="#${id}" y="${R1(dn)}" fill="${o.under ?? M.frostD}"/><use href="#${id}" fill="${M.frost}"/>`;
  s += dots(up.filter((_, i) => hash(seed + i * 7.7) > .45).map((p, i) => [p[0] + (hash(seed + i * 2.9) - .5) * .012 * k, p[1] + (hash(seed + i * 6.3) - .5) * .014 * k]), Math.min(big * .42, .017 * k), M.frost);   // small crumbs break the row of lobes
  if (sh.length) s += line(sh.map(([p, w], i) => { const r = w * (.16 + .08 * hash(seed + i)), x = p[0] + (hash(seed + i * 9.1) - .5) * w * .3, y = p[1] + (hash(seed + i * 4.1) - .4) * w * .3; return `M${R1(x - r)},${R1(y - r * .2)}A${R1(r)} ${R1(r)} 0 0 0 ${R1(x + r)},${R1(y - r * .3)}`; }).join(""), Math.max(1, .005 * k), M.frostD, .34);
  return s;
}

// ---------- the key drawings (hh; origin = head centre, crown -.5, chin .5) at yaw 0, 35, 85, 130, 180, facing screen right ----------
const YAWS = [0, 35, 85, 130, 180];
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); const L = (p, q) => Array.isArray(p) ? p.map((v, j) => L(v, q[j])) : lerp(p, q, u); return L(T[i], T[i + 1]); };
const D = {
  // 0 far temple* 1 brow 2 bridge / socket 3 nose tip / cheekbone 4 nose base 5 upper lip 6 mouth 7 lower lip 8 chin front 9 chin 10-12 near jaw 13 near edge 14 near temple*
  face: [
    [[.283, -.1], [.297, -.03], [.299, .05], [.29, .13], [.272, .2], [.248, .257], [.224, .316], [.195, .37], [.13, .453], [0, .5], [-.13, .453], [-.224, .316], [-.286, .15], [-.299, .02], [-.283, -.1]],
    [[.3, -.13], [.316, -.05], [.303, .03], [.32, .105], [.302, .18], [.278, .25], [.25, .312], [.227, .376], [.175, .457], [.075, .503], [-.045, .472], [-.152, .374], [-.215, .23], [-.24, .08], [-.205, -.07]],
    [[.305, -.24], [.333, -.105], [.312, -.02], [.43, .172], [.35, .204], [.352, .252], [.326, .3], [.34, .338], [.322, .445], [.245, .497], [.13, .462], [.03, .392], [-.045, .275], [-.025, .1], [-.005, -.07]],
    [[.37, -.13], [.385, -.05], [.38, .03], [.395, .1], [.385, .17], [.375, .24], [.355, .3], [.335, .36], [.31, .42], [.26, .455], [.21, .42], [.19, .34], [.19, .24], [.2, .1], [.24, -.05]],
    [[.35, -.12], [.355, -.03], [.355, .05], [.355, .13], [.35, .2], [.345, .25], [.335, .3], [.325, .33], [.31, .36], [.3, .37], [.29, .36], [.28, .33], [.28, .25], [.29, .1], [.3, -.04]]],
  // the hairline between the temples: 0 near .. 3 far. R = he turns to screen right (the parting peak lies far), L = to screen left (the peak lies near)
  lineR: [[[-.225, -.205], [-.09, -.318], [.13, -.338], [.226, -.235]], [[-.13, -.19], [.03, -.3], [.225, -.318], [.283, -.22]], [[.05, -.17], [.13, -.27], [.24, -.345], [.29, -.3]], [[.27, -.13], [.3, -.2], [.33, -.23], [.36, -.18]], [[.31, -.13], [.32, -.18], [.33, -.19], [.34, -.17]]],
  lineL: [[[-.226, -.235], [-.13, -.338], [.09, -.318], [.225, -.205]], [[-.13, -.215], [.03, -.338], [.2, -.3], [.275, -.215]], [[.05, -.17], [.13, -.27], [.24, -.345], [.29, -.3]], [[.27, -.13], [.3, -.2], [.33, -.23], [.36, -.18]], [[.31, -.13], [.32, -.18], [.33, -.19], [.34, -.17]]],
  cap: [
    [[0, -.5], [.17, -.478], [.31, -.385], [.382, -.22], [.374, -.05], [.32, .08], [0, .2], [-.32, .08], [-.374, -.05], [-.382, -.22], [-.31, -.385], [-.17, -.478]],
    [[0, -.505], [.17, -.465], [.295, -.37], [.355, -.225], [.33, -.07], [.2, .1], [0, .22], [-.25, .245], [-.385, .13], [-.446, -.07], [-.415, -.28], [-.25, -.448]],
    [[-.02, -.505], [.16, -.478], [.29, -.4], [.35, -.29], [.3, -.12], [.15, .05], [.02, .2], [-.2, .27], [-.375, .19], [-.485, -.01], [-.468, -.25], [-.265, -.448]],
    [[0, -.505], [.17, -.475], [.31, -.38], [.4, -.2], [.39, 0], [.3, .2], [.1, .33], [-.15, .35], [-.36, .25], [-.455, 0], [-.435, -.25], [-.23, -.455]],
    [[0, -.5], [.17, -.478], [.31, -.385], [.382, -.22], [.376, -.03], [.29, .21], [0, .34], [-.29, .21], [-.376, -.03], [-.382, -.22], [-.31, -.385], [-.17, -.478]]],
  // eyes: cx, cy, width, height, outer lift, profile 0..1
  eyeN: [[-.146, -.012, .2, .076, .006, 0], [-.012, -.004, .196, .078, .006, 0], [.232, -.006, .11, .08, 0, 1], [.38, 0, .05, .07, 0, 1], [.38, 0, .03, .07, 0, 1]],
  eyeF: [[.152, -.012, .2, .076, .006, 0], [.226, -.004, .14, .075, .006, 0], [.34, 0, .04, .07, 0, 0], [.38, 0, .02, .07, 0, 0], [.38, 0, .02, .07, 0, 0]],
  nose: [[[.022, -.012], [.036, .08], [.046, .172], [-.014, .184]], [[.128, -.012], [.158, .085], [.2, .184], [.142, .206]], [[.3, 0], [.35, .09], [.4, .17], [.35, .2]], [[.38, .1], [.38, .14], [.38, .18], [.38, .2]], [[.38, .1], [.38, .14], [.38, .18], [.38, .2]]],
  must: [[0, .246, .158, .158], [.142, .256, .172, .102], [.345, .232, .168, .008], [.375, .24, .04, .0], [.37, .24, .01, 0]],
  mouth: [[0, .31, .1, .1], [.138, .32, .108, .07], [.327, .3, .1, .004], [.36, .3, .02, 0], [.36, .3, .01, 0]],
  ear: [[-.312, .115, .8], [-.262, .125, 1.06], [-.062, .11, 1.12], [.19, .11, 1.05], [.36, .1, .7]],
  earF: [[.312, .115, .8], [.19, .115, .45], [.2, .1, .3], [-.3, .11, .5], [-.36, .1, .7]],
  wedgeN: [[[-.292, .145], [-.168, .186], [-.178, .315]], [[-.232, .1], [-.118, .19], [-.15, .33]], [[-.018, .12], [.12, .2], [.085, .355]], [[.2, .1], [.27, .2], [.25, .33]], [[.2, .1], [.27, .2], [.25, .33]]],
  wedgeF: [[[.292, .145], [.168, .186], [.178, .315]], [[.322, .12], [.268, .19], [.262, .292]], [[.34, .12], [.33, .2], [.32, .28]], [[.34, .12], [.33, .2], [.32, .28]], [[.34, .12], [.33, .2], [.32, .28]]],
  neck: [[0, .36], [-.05, .37], [-.08, .36], [-.03, .35], [0, .36]],
  brow: [[-.12, -.066], [-.066, -.112], [-.008, -.132], [.046, -.131], [.092, -.125], [.105, -.116]], browW: [.006, .03, .04, .043, .036, .014], irisR: .051,
};
const FZ = [.16, .15, .14, .14, .14, .15, .16, .19, .24, .27, .22, .12, .02, 0, .06];
// the skull under the hair (front coordinates, his left = +x): rings from his right ear (180) over the crown (90) to his left (0), swept back towards the ears
const skull = (th, z0, r = 1) => { const s = Math.sin(th * D2R), dz = clamp((z0 + .06 - .2 * (1 - Math.max(0, s))) / .445, -.98, .98), f = Math.sqrt(1 - dz * dz); return { p: [.374 * r * f * Math.cos(th * D2R), -.08 - .415 * r * f * s, -.06 + .445 * r * dz], n: [f * Math.cos(th * D2R), -f * s, dz] }; };
// [from, to, depth, width, g it starts at]; depth < -.05 = the back of the head (only there when it faces us)
const RINGS = [[174, 140, .06, .046, .35], [134, 112, .04, .036, .4], [160, 120, .21, .042, .7], [84, 50, .13, .05, .45], [138, 112, .275, .03, 1.3], [50, 26, .18, .036, .75], [112, 88, -.01, .042, 1.0], [36, 6, .05, .036, 1.2], [104, 88, .2, .03, 1.6], [178, 158, .2, .03, 1.1], [72, 46, -.04, .04, 1.7], [30, 4, -.09, .046, .95], [150, 176, -.08, .04, 1.3],
  [150, 112, -.16, .046, 1.0], [176, 140, -.2, .042, 1.2], [96, 56, -.18, .046, 1.1], [52, 14, -.18, .044, 1.2], [124, 84, -.31, .046, 1.3], [164, 128, -.36, .042, 1.4], [70, 30, -.33, .044, 1.4], [142, 96, -.45, .042, 1.6], [84, 40, -.46, .042, 1.6]];
const SHEEN = [[172, 112, .02, .016], [166, 104, .16, .013], [150, 100, .27, .01], [84, 30, .2, .012], [78, 14, .04, .016], [160, 100, -.2, .016], [84, 20, -.2, .014], [150, 40, -.38, .014]];
// loose locks over the forehead (front coordinates): root a, root b, belly, tip
const LOCKS = [[[.12, -.37], [.0, -.385], [.052, -.29], [-.016, -.238]], [[.02, -.37], [-.11, -.35], [-.06, -.277], [-.17, -.21]], [[-.1, -.34], [-.2, -.27], [-.175, -.236], [-.245, -.15]], [[-.2, -.27], [-.265, -.18], [-.25, -.15], [-.276, -.07]]];
const TUFTS = [[.35, .05, .5], [1.25, .035, .4], [2.3, .035, .45], [3.5, .04, .4], [11.55, .055, -.55], [10.7, .04, -.45], [9.75, .045, -.5], [8.75, .05, -.45], [8.1, .035, -.4]];   // [place on the cap edge, how far out, how far along]

// ---------- expressions. open = upper lid, low = lower lid pushed up, bi / bo / ba = brow inner / outer / arch lift (+ up), kn = knit, mo = mouth open (1 = cave), ms = smile, mw = width, mr = round, tilt = outer eye corner sinks, lx / ly look added ----------
export const B0 = { open: .9, low: .1, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .9, mw: 1, mr: 0, press: 0, wet: 0, iris: 1, tilt: 0, lx: 0, ly: 0, crease: 0, hum: 0, skew: 0 };
export const DAD_EXPR = {
  smile: { open: .88, low: .15, bi: .006 }, humming: { open: .68, low: .22, ms: .72, mw: .9, hum: 1 }, waiting: { open: .94, low: .06, ms: .92 }, pleased: { open: .74, low: .42, bi: .01, bo: .008, ba: .006, ms: 1.25, mw: 1.1 },
  tooThin: { open: .74, low: .1, bi: .036, bo: -.012, ms: .42, mw: .86, tilt: .008, crease: .5 }, mouthOpen: { open: .92, low: .05, bi: .024, bo: -.002, ms: .1, mo: 1, mr: .8 },
  turnAway: { open: .3, low: .5, bi: .04, bo: -.036, ba: -.012, kn: .002, ms: -.7, mw: .82, press: 1, tilt: .01, crease: .7 }, human: { open: 1.06, low: .06, bi: .052, bo: -.012, ms: .34, mw: .84, wet: 1, crease: .8 },
  childOpen: { open: 0, low: 0, bi: .034, bo: .008, ba: .004, ms: .2, mo: .72, mr: .7, crease: .3 }, dazed: { open: .58, low: .04, bi: .016, bo: .012, ms: .12, mo: .1, mw: .72, mr: .5, iris: 1.05, skew: .6 },
  loving: { open: .72, low: .3, bi: .026, bo: -.002, ms: 1.08, mw: 1.02, crease: .15 }, understands: { open: 1.14, low: -.05, bi: .046, bo: -.004, ms: -.05, mo: .07, mw: .76, mr: .4, wet: .5, iris: .92, crease: .7 },
  forcedSmile: { open: .84, low: .04, bi: .046, bo: -.02, ms: .95, mw: 1.04, press: .6, wet: .6, tilt: .012, crease: .7 }, grief: { open: .62, low: -.05, bi: .05, bo: -.05, ba: -.01, kn: -.014, ms: -.85, mw: .76, tilt: .05, wet: .5, crease: 1 },
  controlledFear: { open: 1.16, low: .02, bi: .036, bo: -.004, ba: -.006, kn: .01, ms: .02, mw: .74, press: 1, iris: .88, crease: .55 }, blank: { open: .86, low: .04, ms: 0, mw: .85 },
};
function expression(e, mark) {
  const one = (q) => {
    if (q == null) q = "smile"; const nm = typeof q === "string" ? q : q.name ?? "smile";
    if (nm === "smileDies") { const u = typeof q === "string" ? 1 : clamp(q.u ?? 1), a = { ...B0, ...DAD_EXPR.smile }, b = { ...B0, ...DAD_EXPR.grief }, w = { bi: sm(0, .4, u), bo: sm(.05, .45, u), crease: sm(.1, .5, u), open: sm(.3, .7, u), low: sm(.15, .6, u), tilt: sm(.2, .7, u), kn: sm(0, .4, u), ba: sm(0, .4, u), wet: sm(.5, 1, u), ms: sm(.6, 1, u), mw: sm(.6, 1, u) }, r = {}; for (const f in B0) r[f] = lerp(a[f], b[f], w[f] ?? sm(.3, .7, u)); r.eyesTo = sm(.3, .7, u); return r; }
    if (!DAD_EXPR[nm]) throw new Error(`wen-dad-head: no expr "${nm}" (have ${Object.keys(DAD_EXPR).join(", ")}, smileDies)`);
    return { ...B0, ...DAD_EXPR[nm], ...(typeof q === "object" ? q : {}) };
  };
  if (e && typeof e === "object" && e.from !== undefined) { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), r = {}; for (const f of new Set([...Object.keys(a), ...Object.keys(b)])) if (typeof (a[f] ?? b[f]) === "number") r[f] = lerp(a[f] ?? 0, b[f] ?? 0, u); return r; }
  return one(e);
}
export function blinkAt(t, seed = 1) {
  const S = 3.9, i = Math.floor(t / S); let v = 0;
  for (const j of [i - 1, i]) { const t0 = (j + .1 + .72 * hash(seed * 3.1 + j * 7.7)) * S, u = (t - t0) * 30; if (u > 0 && u < 11) v = Math.max(v, u < 4 ? sm(0, 4, u) : 1 - sm(5, 11, u)); }
  return v;
}
// the iris, in px: brown -> a ring of ice -> ice with one brown dot
function iris(c, r, g, warm, o = {}) {
  const sq = o.sq ?? 1, rot = o.rot ?? 0, rw = (g < 2 ? lerp(0, .17, sm(.3, 2, g)) : lerp(.17, .36, sm(2, 2.85, g))) * (1 - warm), brown = mix(E.iris, M.d0, .2);
  let s = fillP(disc(c, r, sq, rot), E.ink);
  if (rw > .01) s += fillP(disc(c, r * .87, sq, rot), mix(E.iceRing, E.iceHeart, .3));
  if (rw < .99) s += fillP(disc(c, r * .87 * (1 - rw), sq, rot), brown) + fillP(disc([c[0], c[1] + r * .26 * (1 - rw)], r * .5 * (1 - rw), sq, rot), mix(brown, M.d0L, .22));
  if (o.detail > .3 && r > 14) { let d = ""; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + hash(i) * .3, p = r * (.5 + .1 * hash(i + 3)) * (1 - rw * .7), q = r * (.72 + .1 * hash(i + 7)) * (1 - rw * .75); d += `M${R1(c[0] + Math.cos(a) * p * sq)},${R1(c[1] + Math.sin(a) * p)}L${R1(c[0] + Math.cos(a) * q * sq)},${R1(c[1] + Math.sin(a) * q)}`; } s += line(d, r * .045, mix(brown, E.ink, .45), .8); }
  s += fillP(disc(c, r * lerp(.44, .27, sm(2, 2.85, g)), sq, rot), E.pupil);
  return s + fillP(disc([c[0] - r * .3 * sq, c[1] - r * .36], r * .2 * (o.glint ?? 1), sq, rot), E.glint);
}

export function dadHead(o) {
  const k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, g = clamp(o.g ?? 0, 0, 3), X = expression(o.expr), warm = clamp(o.warm ?? 0), dt = o.detail ?? sm(380, 620, k), talk = clamp(o.talk ?? 0), light = o.light ?? 1, rim = o.rim ?? 0;
  let yaw = (((o.yaw ?? 35) + 540) % 360) - 180; if (yaw === -180) yaw = 180; const s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), roll = o.roll ?? 0, pitch = o.pitch ?? 0;
  const cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R), front = Math.cos(a * D2R), cy0 = Math.cos(yaw * D2R), sy0 = Math.sin(yaw * D2R), side0 = sm(0, 16, a);
  const scr = (xx, yy) => [o.x + (xx * cr - yy * sr) * k, o.y + (xx * sr + yy * cr) * k];
  const P = ([x, y], z = 0) => scr(x * s, y + sp * z * .85);                                                     // key drawing -> screen
  const Q = ([x, y, z]) => scr(x * cy0 + z * sy0, y + sp * (z * cy0 - x * sy0) * .85);                          // front coordinates in 3D -> screen
  const facing = (n) => -n[0] * sy0 + n[2] * cy0 * (1 - Math.abs(sp) * .2) + n[1] * -sp * .5;
  const mo = clamp(o.open ?? X.mo) , moA = Math.max(mo, talk * .29 * (1 - mo)), long = .03 * Math.min(g, 2) + .04 * clamp(g - 2), thin = .022 * Math.min(g, 2.5), jaw = moA * .105;
  const lg = ([x, y]) => [y > .05 ? x * (1 - thin * sm(.05, .32, y)) : x, y > 0 ? y * (1 + long * 1.12) : y];   // the starved face: longer and narrower below the eyes
  const zf = (x, y) => .33 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * Math.max(0, front)) + .04;
  const Pf = (p) => { const q = lg(p); return P(q, zf(q[0], q[1])); };
  const K = (n) => keyed(D[n], a), lw = Math.min(16, Math.max(3.5, .025 * k)), kl = k * Math.min(1, 760 / k) ** .75, at = {};   // kl = the scale of inner lines (they stop growing in a giant close-up)
  const [skin, skinS, skinL] = M.dskin(g), ink = E.ink, hol = mix(skinS, M.hollow, clamp(g));
  // ---- contour ----
  const fc = K("face").map((p) => [...p]);
  if (a > 35 && a < 85) { const w = (a - 35) / 50, v = w ** 2.1; for (let i = 1; i < 9; i++) fc[i] = D.face[1][i].map((q, m) => lerp(q, D.face[2][i][m], m ? w : i === 3 || i === 5 || i === 7 ? v : lerp(v, w, .35))); }
  for (const [i, w] of [[6, .25], [7, .75], [8, 1], [9, 1], [10, .92], [11, .5], [12, .1]]) { fc[i][1] += jaw * w; if (a < 60) fc[i][0] *= 1 - .05 * mo * w; }
  if (g > 0) for (const [i, d] of [[3, .006], [5, -.008], [6, -.01], [11, -.008]]) fc[i][0] += (i > 9 ? -1 : 1) * d * Math.min(1.4, g) * (a < 60 ? 1 : .3);   // cheekbones stand out
  const hl = keyed(s > 0 ? D.lineR : D.lineL, a), sk = [...fc.map(lg), ...hl], skP = sk.map((p, i) => P(p, i < 15 ? FZ[i] * (a > 100 ? .4 : 1) : [.18, .28, .3, .2][i - 15])), peakI = s > 0 ? 17 : 16;
  const skD = curve(skP, a > 60 && a < 110 ? [0, 4, 14] : [0, 14, ...(a < 60 ? [peakI] : [])]), showSkin = a < 146;
  // ---- hair cap ----
  const capL = K("cap"), cap = capL.map((p, i) => P(p, i > 3 && i < 9 ? -.12 : .02)), capD = curve(cap), litN = light * s < 0;   // litN = the lamp stands on the near side
  let sway = Math.sin(t * 1.3 + seed) * .004; if (o.past) { const q = o.past(t - .1); sway += clamp((q.x - o.x) / k * .5 * 1 + (roll - (q.roll ?? roll)) * -.004, -.05, .05); }
  const hc = mix(M.hair, ink, .55); let hair = "";
  for (const [i, [u, out, al]] of TUFTS.entries()) { const e = (v, m, z = 0) => { const w = (v + 12) % 12, j = Math.floor(w), q = capL[j], q2 = capL[(j + 1) % 12], y = lerp(q[1], q2[1], w - j); return P([lerp(q[0], q2[0], w - j) * m + z, (y + .08) * m - .08], lerp(w > 3 && w < 9 ? -.12 : .02, w > 2 && w < 8 ? -.12 : .02, w - j)); }, m = 1 + out * 2.4; hair += fillP(curve([e(u - al * .55, .93), e(u + al * .1, 1.028), e(u + al, m, sway * (1 + i % 3)), e(u + al * .62, 1.0), e(u + al * .5, .93)], [0, 2, 4]), hc); }
  hair += fillP(capD, hc) + line(capD, lw * .95);
  const ring = (R, n, wv, vz = [-.34, .12]) => { const pts = [], ws = []; for (let i = 0; i <= n; i++) { const q = skull(lerp(R[0], R[1], i / n), R[2], R[4]); pts.push(Q(q.p)); ws.push(wv(i / n) * sm(...vz, facing(q.n))); } return [pts, ws]; };
  for (const [i, [t0, t1, z, w]] of SHEEN.entries()) { const [p, ws] = ring([t0, t1, z, 0, .95], 4, (u) => w * k * Math.sin(Math.PI * clamp(u * .94 + .03)) ** .7); if (Math.max(...ws) > .004 * k) hair += brush(p, ws, M.sheen, i % 2 ? .4 : .6); }
  if (g > .3) {
    const f = [], f2 = []; for (let i = 0; i < 46; i++) { if (i / 46 > g / 2.2) break; const q = skull(180 * hash(i * 3.7 + 1), lerp(-.45, .3, hash(i * 5.9 + 2)), .97); if (facing(q.n) > .1) (i % 4 ? f : f2).push(Q(q.p)); }
    hair += dots(f, Math.max(1.2, .006 * k), M.frost, .8) + dots(f2, Math.max(1.6, .013 * k), M.frost, .95);
    RINGS.forEach(([t0, t1, z, w, g0], i) => { const grow = sm(g0 - .25, g0 + .75, g) * lerp(.75, 1.35, sm(1, 3, g)); if (grow < .1) return; const mid = lerp(t0, t1, .5), h = lerp(.55, 1, grow), [p, ws] = ring([lerp(mid, t0, h), lerp(mid, t1, h), z, 0, 1.0 + .02 * grow], 9, (u) => w * grow * k * (.1 + .9 * Math.sin(Math.PI * clamp(u ** .8)) ** .8), z < -.05 ? [.08, .4] : [-.34, .12]); hair += frost(p, ws, Math.max(8, Math.round(Math.abs(t1 - t0) / 3.3)), k, i * 13.7 + 3); });
    if (g > 1.3) { const q = []; for (let i = 0; i < 12; i++) { const z = skull(16 + 150 * hash(i * 7.3 + 5), lerp(-.3, .1, hash(i * 2.9)), 1.07 + .05 * hash(i * 4.3)); if (Math.abs(facing(z.n)) < .55) q.push(Q(z.p)); } hair += dots(q, .019 * k * sm(1.3, 2.4, g), M.frost); }
  }
  // ---- ears ----
  const ear = (key, far) => {
    const [ex0, ey0, es] = K(key); if (far && a > 32 && a < 150) return ""; const [ex, ey] = lg([ex0, ey0]), r = .112, d = far ? 1 : -1, q = a > 100 ? -d : d;
    const f = (pts) => pts.map(([x, y]) => P([ex - q * -x * r * .8 * es * 1, ey + y * r * (.94 + .06 * es)], -.05)); if (!far) at.ear = P([ex, ey], -.05);
    const E1 = curve(f([[-.4, -.8], [.1, -1.02], [.62, -.86], [.88, -.3], [.74, .35], [.36, .88], [-.15, 1.06], [-.5, .7]]));
    return fillP(E1, skin) + fillP(curve(f([[.0, -.5], [.52, -.42], [.5, .2], [.12, .55], [.2, .05]])), skinS, .65) + line(E1, lw * .9) + (dt > .2 && a > 14 ? brush(f([[.02, -.66], [.5, -.6], [.6, -.1], [.42, .3]]), [.002, .008, .008, .002].map((v) => v * kl), ink, dt * .8) : "");
  };
  const ears = ear("ear", false) + ear("earF", true);
  // ---- face: flat skin, hand-cut shadow and light shapes ----
  let under = "", f = "", fe = "", un = ""; const id = uid("d"), eyeAt = {};
  if (pitch < -2 && a < 120) { const j = [6, 7, 8, 9, 10, 11, 12], U = [...j.map((i) => P(sk[i], FZ[i] - .02)), ...j.slice().reverse().map((i) => P([sk[i][0] * .86 - .02, sk[i][1] - .01], -.12 - .1 * (i > 7 && i < 11 ? 1 : 0)))], d = curve(U, [0, 6, 7, 13]); under = fillP(d, skinS) + line(d, lw * .9); }
  if (showSkin) {
    const full = (e) => [...lg(e), ...e.slice(2)], eN = full(K("eyeN")), eF = full(K("eyeF")), z = (i) => i < 15 ? FZ[i] : .2;
    f += `<clipPath id="${id}"><path d="${skD}"/></clipPath>` + fillP(skD, skin) + `<g clip-path="url(#${id})">`;
    const band = (idx, w, dir, op, col) => { const A = idx.map((i) => P(sk[i], z(i))), B = idx.map((i, j) => P([sk[i][0] + dir * w[j], sk[i][1] - (i === 9 ? .02 : .004)], z(i))).reverse(); return fillP(curve(A.concat(B), [0, idx.length - 1, idx.length, idx.length * 2 - 1]), col, op); };
    // light side first, then the shadow side with its step under the cheekbone
    const near = [14, 13, 12, 11, 10, 9], far = [0, 2, 3, 5, 7, 8, 9], wn = [.06, .042, .046, .078, .05, .004], wf = [.02, .03, .024, .046, .046, .03, .004], big = 1 + .3 * clamp(g);
    f += litN ? band(near, [.05, .05, .045, .03, .02, .004], 1, .75 * (.4 + .6 * side0), skinL) + band(far, wf.map((v) => v * big), -1, .72, skinS) : band(near, wn.map((v) => v * big), 1, .72, skinS) + band(far, [.03, .034, .036, .03, .02, .014, .004], -1, .8, skinL);
    f += fillP(curve([14, 15, 16, 17, 18, 0].map((i) => skP[i]).concat([0, 18, 17, 16, 15, 14].map((i, j) => P([sk[i][0] + [-.012, -.02, -.01, 0, .03, .03][j], sk[i][1] + [.03, .05, .052, .046, .05, .05][j]], z(i)))), [0, 3, 5, 6, 8, 11]), skinS, .6);   // under the hair
    const fh = K("nose"), lx = litN ? -1 : 1, fhX = lerp(eN[0], fh[0][0], .55) + lx * .045 * front;
    f += fillP(curve([[fhX - .1 * front, -.2], [fhX + .02, -.232], [fhX + .12 * front, -.2], [fhX + .05, -.183]].map(([x, y]) => P([x, y], .28)), [0, 2]), skinL, .4 * (1 - sm(70, 95, a)) * (1 - sm(.4, 1.4, g)));
    // sockets, bags
    for (const [e, sd, vis] of [[eN, -1, 1 - sm(95, 118, a)], [eF, 1, 1 - sm(40, 58, a)]]) { if (vis < .02) continue; const [cx, cy, w, h] = e, c = (u, v) => Pf([cx + sd * u * w, cy + v + X.tilt * u]);
      f += fillP(curve([c(-.62, -.01), c(-.5, -.075), c(-.1, -.084), c(.42, -.062), c(.62, -.005), c(.3, -.03), c(-.2, -.036)], [0, 4]), hol, vis * lerp(.12, .55, clamp(g / 2)));
      f += fillP(curve([c(-.5, .012), c(-.2, .034), c(.2, .036), c(.56, .008), c(.36, .052), c(.04, .07), c(-.32, .054)], [0, 3]), hol, vis * lerp(.12, .85, clamp(g / 1.6))); 
      if (g > .8) f += brush([c(-.4, .052), c(-.05, .082), c(.36, .064)], [.002, .006, .002].map((v) => v * kl), hol, .8 * sm(.8, 1.6, g)); }
    // hollow cheeks: a cut wedge each side
    for (const [key, vis] of [["wedgeN", 1 - sm(100, 120, a)], ["wedgeF", 1 - sm(38, 60, a)]]) { const v = sm(.15, 1, g) * vis; if (v < .02) continue; const [A, B, C] = K(key).map(([x, y]) => [x, y + jaw * .3]), m = (p, q, u, dx, dy) => [lerp(p[0], q[0], u) + dx, lerp(p[1], q[1], u) + dy], sg = key === "wedgeN" ? 1 : -1, W = lerp(.55, 1, sm(.3, 1.6, g)), cc = [lerp(A[0], C[0], .4), lerp(A[1], C[1], .5)], sh = (p) => Pf([lerp(cc[0], p[0], W), lerp(cc[1], p[1], W)]);
      f += fillP(curve([A, m(A, B, .5, 0, .008), B, m(B, C, .5, sg * -.012, 0), C, m(C, A, .5, sg * .028, 0)].map(sh), [0, 2, 4]), M.hollow, v * lerp(.8, .95, clamp(g / 3))); }
    // grain and stubble
    const gr = (n, s0, x0, x1, y0, y1) => Array.from({ length: n }, (_, i) => Pf([lerp(x0, x1, hash(s0 + i * 3.17)), lerp(y0, y1, hash(s0 + i * 4.73))]));
    f += dots(gr(Math.round(14 + 36 * dt), 1, -.28, .36, -.3, .46), Math.max(1.2, .005 * kl), skinS, .4) + dots(gr(Math.round(10 + 26 * dt), 77, -.28, .36, -.3, .42), Math.max(1.2, .0045 * kl), skinL, .45);
    if (dt > .1) { const mx = K("mouth"), q = []; for (let i = 0; i < 84; i++) { const u = hash(i * 2.3 + 9) * 2 - 1, v = hash(i * 6.1 + 4); if (hash(i * 8.8) > 1 - u * u * .5) continue; q.push(Pf([mx[0] + u * (u < 0 ? .2 : .13), lerp(.3 + .06 * (1 - u * u) - .1 * u * u, .48 - .1 * u * u, v) + jaw * .8])); } f += dots(q, .0052 * kl, mix(skinS, ink, .45), .5 * dt); }
    // the pot's golden steam light (key-I6)
    if (o.glow > 0) { const gd = o.glowDir ?? [s, 1.1], l = Math.hypot(...gd) || 1, c = [o.x + gd[0] / l * .5 * k, o.y + gd[1] / l * .5 * k], gi = uid("g"); f += `<radialGradient id="${gi}" gradientUnits="userSpaceOnUse" cx="${R1(c[0])}" cy="${R1(c[1])}" r="${R1(.66 * k)}"><stop offset=".12" stop-color="${mix(M.steam, M.steamL, .35)}" stop-opacity=".95"/><stop offset=".45" stop-color="${M.steam}" stop-opacity=".66"/><stop offset=".72" stop-color="${M.steam}" stop-opacity=".18"/><stop offset="1" stop-color="${M.steam}" stop-opacity="0"/></radialGradient>` + fillP(skD, `url(#${gi})`, clamp(o.glow)); }
    f += `</g>`;
    // ---- features ----
    const lk = o.look ?? [0, 0], mk = o.mark ?? [0, .8], L0 = X.eyesTo ? [lerp(lk[0], mk[0], X.eyesTo), lerp(lk[1], mk[1], X.eyesTo)] : lk, look = [(L0[0] * cr + L0[1] * sr) * s + X.lx, -L0[0] * sr + L0[1] * cr + X.ly];
    for (const [key, sd, vis] of [["eyeN", -1, 1 - sm(108, 122, a)], ["eyeF", 1, 1 - sm(50, 61, a)]]) { const e = K(key); eyeAt[key] = Pf(e); if (vis > .02) { const q = eye(e, sd, X, { Pf, k, kl, blink: clamp(o.blink ?? 0), look, g, warm, skin, skinS, hol, dt, s, roll }); if (key === "eyeN" && a < 95 || a < 16) un += q; else fe += q; } }
    fe += nose(K, Pf, k, kl, a, yaw, s, skinS, g);
    const ms = mouth(K("mouth"), X, moA, talk, { Pf, k, kl, lw, a, skinS, dt, g });
    fe = `<g clip-path="url(#${id})">${fe}${a < 62 ? ms : ""}</g>` + un + (a < 62 ? "" : ms);
    fe += moustache(K("must"), X, moA, { Pf, k, a, g, dt, seed });
    for (const [key, sd, vis] of [["eyeN", -1, a < 104], ["eyeF", 1, a < 54]]) if (vis) fe += brow(K(key), sd, X, { Pf, k, g, dt, seed, blink: clamp(o.blink ?? 0), light: light * s });
    // worry lines on the forehead (sheet, face 3)
    const wr = Math.max(X.crease, 0) * sm(.012, .04, X.bi); if (wr > .05 && a < 75) { const cx = lerp(K("eyeN")[0], K("eyeF")[0], .5), wd = Math.max(.3, front); fe += brush([[-.075, -.186], [-.02, -.205], [.035, -.203], [.08, -.186]].map(([x, y]) => Pf([cx + x * wd, y - X.bi * .3])), [.002, .009, .009, .002].map((v) => v * kl * wr), hol) + brush([[-.045, -.158], [0, -.167], [.045, -.156]].map(([x, y]) => Pf([cx + x * wd, y - X.bi * .3])), [.002, .006, .002].map((v) => v * kl * wr), hol); }
    if (rim > 0) { const ix = (litN ? [14, 13, 12, 11, 10] : [0, 1, 2, 3, 5, 7, 8]), dr = litN ? .02 : -.02; fe += `<g clip-path="url(#${id})">${brush(ix.map((i) => P([sk[i][0] + dr, sk[i][1] - .004], z(i))), ix.map((_, j) => .017 * kl * Math.sin(Math.PI * (j + .6) / ix.length)), M.rim, rim)}</g>`; }
  }
  if (rim > 0) { const ci = litN ? [9, 10, 11, 0] : [3, 2, 1, 0], c = capL; hair += brush(ci.map((i) => P([c[i][0] * .955, c[i][1] * .955], .02)), [.003, .013, .013, .002].map((v) => v * kl), M.rim, rim * .8); }
  // ---- locks over the forehead, sideburns ----
  let lo = "";
  if (a < 118) {
    const z3 = (x) => .335 * Math.sqrt(Math.max(0, 1 - (x / .31) ** 2)) - .01;
    LOCKS.forEach(([A, B, C, T], i) => { const nz = -T[0] / .3 * sy0 + Math.sqrt(1 - Math.min(1, (T[0] / .3) ** 2)) * cy0, v = sm(-.25, .25, nz); if (v < .03) return; const p3 = ([x, y], w = 0) => Q([x + w, y, z3(x)]), T2 = [lerp((A[0] + B[0]) / 2, T[0], v), lerp((A[1] + B[1]) / 2, T[1], v)], C2 = [lerp((A[0] + B[0]) / 2, C[0], v), lerp((A[1] + B[1]) / 2, C[1], v)], sw = sway * (1 + i * .2);
      lo += fillP(curve([p3(A), p3(C2, sw * .4), p3(T2, sw), p3([lerp(B[0], T2[0], .5) - .012, lerp(B[1], T2[1], .42)], sw * .4), p3(B), p3([(A[0] + B[0]) / 2, Math.min(A[1], B[1]) - .03])], [0, 2, 4]), hc); });
    const burn = (i, d, v) => { if (v < .05) return ""; const [x, y] = sk[i]; return fillP(curve([[x + d * .05, y - .1], [x + d * .034, y - .02], [x - d * .006, y + .105 * v], [x - d * .02, y + .01], [x - d * .05, y - .1]].map((p) => P(p, .04)), [0, 2, 4]), hc); };
    lo += burn(14, 1, 1 - sm(95, 116, a)) + burn(0, -1, 1 - sm(8, 30, a));
  }
  const NT = lg(K("neck")), m = K("mouth");
  Object.assign(at, { crown: P(capL[0], .02), chin: skP[9], mouth: Pf([m[0], m[1] + jaw * .5]), neckTop: P(NT, -.05) });
  const eN = eyeAt.eyeN ?? P([0, 0]), eF = eyeAt.eyeF ?? P([0, 0]); at.eyeL = s > 0 ? eN : eF; at.eyeR = s > 0 ? eF : eN;
  const hum = X.hum * .006 * k * Math.sin(t * 5.2 * 2 * Math.PI) + talk * .008 * k; at.throat = P([NT[0], NT[1] + .2], -.05); at.throat[1] += hum;
  logHead({ owner: o.owner ?? "dad", head: [o.x, o.y], rot: roll, headH: k, headW: .77 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([NT[0], NT[1] + .4], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  return { back: "", front: (a > 100 ? under + (showSkin ? f + line(skD, lw * (1 - .75 * sm(134, 146, a))) + fe : "") + hair + ears : hair + under + ears + f + line(skD, lw) + fe) + lo, at };
}

function eye(e, sd, X, q) {
  const [cx, cy, w, h, tl, pr] = e, { Pf, k, kl, g, dt } = q, B = Math.max(q.blink, 1 - sm(0, .2, X.open)), G3 = sm(2, 2.9, g), lid = clamp(X.open * (1 - .24 * G3) - Math.max(-.6, q.look[1]) * .24 * Math.min(1, X.open), .05, 1.3), up = h * .6 * lid, lo = h * .42 * (1 - X.low);
  const c = (u, v) => [cx + sd * u * w, cy + v], base = (u) => (X.tilt - tl) * u * 1.4 + .004 * (.5 - u), close = (u) => base(u) + lo * .7 * (1 - 4 * u * u) + .004;
  const U = [[-.5, .06], [-.34, -.62], [-.08, -.98], [.18, -.9], [.36, -.5], [.5, 0]], Lw = [[.5, 0], [.3, .58], [.02, .96], [-.28, .8], [-.5, .06]];
  const Up = U.map(([u, v]) => c(u, lerp(base(u) + v * up, close(u), B))), Lo = Lw.map(([u, v]) => c(u, lerp(base(u) + v * lo, close(u), B * .85))), pts = Up.concat(Lo.slice(1, -1)).map(Pf), d = curve(pts, [0, 5]); let s = "";
  // the lid over the eye: a skin fold with its own soft line
  const fold = U.map(([u, v]) => c(u * 1.04, base(u) + v * (up * .4 + h * .36) - .014 - .008 * (1 - Math.abs(u) * 1.6)));
  s += fillP(curve([...fold, ...Up.slice().reverse()].map(Pf), [0, 5, 6, 11]), mix(q.skin, q.skinS, .5), .35 + .4 * clamp(g)) + brush(fold.slice(1).map(Pf), [.002, .007, .008, .007, .002].map((v) => v * kl), mix(q.hol, E.ink, .55), .5 + .5 * dt);
  if (B < .97) {
    const id = uid("e"); s += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, g > .5 ? mix(E.eyeW, M.frost, .25 * clamp(g / 3)) : E.eyeW) + `<g clip-path="url(#${id})">` + fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => c(u, base(u) + v * up * .55))).map(Pf), [0, 5, 6, 11]), q.hol, .42);
    const ir = D.irisR * X.iris * (1 + .42 * G3), sq = lerp(1, .56, pr) * (w < .17 && !pr ? .9 : 1), ix = cx + q.look[0] * (w * .5 - ir * .62) * .78 + (X.skew ? sd * .006 * X.skew : 0), iy = cy + base(0) - h * .06 + clamp(q.look[1], -1, 1) * h * .26 + (1 - Math.min(1, lid)) * h * .16;
    s += iris(Pf([ix, iy]), ir * k, g, q.warm, { sq, rot: q.roll * D2R, detail: dt, sd: q.s });
    if (X.wet > 0) s += brush(Lo.slice(0).map(([x, y]) => Pf([x, y - .006])), [.001, .009, .012, .01, .001].map((v) => v * k * X.wet), E.glint, .8);
    s += `</g>`;
  }
  s += brush(Lo.map(Pf), [.005, .008, .0085, .007, .004].map((v) => v * kl), E.ink) + brush([...Up, c(.56, Up[5][1] - cy - .003)].map(Pf), [.006, .015, .019, .021, .019, .012, .002].map((v) => v * kl), E.ink);
  if (X.low > .25 && B < .5) s += brush([c(.5, .034), c(.2, .05), c(-.2, .046)].map(Pf), [.002, .007, .002].map((v) => v * kl), mix(q.hol, E.ink, .35), (X.low - .25) * 3);
  if (dt > .3) { const cf = [[.6, -.01, .68, -.024], [.61, .01, .7, .012], [.59, .03, .67, .046]].map(([u, v, u2, v2]) => [Pf(c(u, v + X.tilt * .5)), Pf(c((u + u2) / 2, (v + v2) / 2 + .004 + X.tilt * .5)), Pf(c(u2, v2 + X.tilt * .5))]); if (pr < .5 && w > .16) for (const z of cf) s += brush(z, [.002, .0055, .001].map((v) => v * kl), mix(q.skinS, E.ink, .12), dt * (.3 + .6 * clamp(X.ms))); }
  if (g > 1.2 && dt > .55 && B < .6) { const v = sm(1.2, 2.2, g) * sm(.55, .9, dt); for (let i = 0; i < 6; i++) { const u = lerp(.16, .5, i / 5), p = along(Up, (u + .5) * .98), l = (.008 + .006 * hash(i * 3.3)) * v, dx = sd * lerp(.35, .9, i / 5); s += brush([[p[0], p[1] - .004], [p[0] + dx * l * .6, p[1] - .004 - l * .55], [p[0] + dx * l * 1.3, p[1] - .004 - l * .8]].map(Pf), [.0085, .007, .002].map((z) => z * kl), M.frost); } }   // frost on the lashes
  return s;
}
function brow(e, sd, X, q) {
  const { Pf, k, g, seed } = q, [cx, cy, w] = e, f = w / .2, bd = q.blink * .008 + (X.open > 1 ? -(X.open - 1) * .04 : 0), lift = [X.bo, X.bo * .75 + X.ba * .5 + X.bi * .08, (X.bi + X.bo) / 2 + X.ba, X.bi * .72 + X.bo * .1 + X.ba * .5, X.bi, X.bi], sk = X.skew * sd * .008;
  const pts = D.brow.map(([x, y], i) => Pf([cx - sd * -x * -1 * f - sd * (i > 3 ? X.kn : i === 3 ? X.kn * .5 : 0), cy + y - lift[i] + bd + sk])), W = D.browW.map((v) => v * k * lerp(1, f, .4));
  let s = brush(pts, W, E.ink);
  if (q.dt > .2) s += line([.3, .42, .54, .66, .78, .9].map((u, i) => { const p = along(pts, u), z = along(pts, u - .1), y = (hash(i * 3 + 1) - .5) * .02 * k; return `M${R1(p[0])},${R1(p[1] + y)}L${R1(lerp(p[0], z[0], .8))},${R1(lerp(p[1], z[1], .8) + y * .8)}`; }).join(""), .005 * k * Math.min(1, 700 / k), M.sheen, q.dt * .9);
  const fg = sm(.35, 1.9, g); if (fg > .05) { const U = [.06, .2, .35, .5, .65, .8, .97].map((u) => along(pts, u)), wd = [.35, .8, 1, 1, 1, .95, .6]; const nrm = Pf([cx, cy - .01]), o0 = Pf([cx, cy]), nx = (nrm[0] - o0[0]), ny = (nrm[1] - o0[1]); s += frost(U.map((p) => [p[0] + nx * 1.25, p[1] + ny * 1.25]), wd.map((v, i) => v * .036 * k * fg * (fg < .8 ? .8 + .5 * hash(i * 7 + 4) : 1)), 16, k, 31 + sd * 7, { drop: .006 * k }); }
  return s;
}
function nose(K, Pf, k, kl, a, yaw, s, skinS, g) {
  let p = K("nose"); if (yaw < 0 && a < 18) { const u = sm(0, 1, a / 18), m = p.map(([x, y]) => [-x, y]); p = p.map((v, i) => [lerp(m[i][0], v[0], u), v[1]]); }   // the kick changes side while he turns through the front
  const op = 1 - sm(58, 76, a), col = mix(skinS, E.ink, .86), dir = Math.sign(p[3][0] - p[2][0]) || -1;
  if (op <= .02) return a < 104 ? brush([[.385, .196], [.366, .178], [.352, .196]].map(Pf), [.004, .011, .004].map((v) => v * kl), col) : "";
  const tip = p[2], w = Math.abs(p[3][0] - tip[0]);
  return fillP(curve([p[0], [lerp(p[1][0], tip[0], .3), p[1][1] + .02], [tip[0], tip[1] + .008], [p[3][0], p[3][1] + .002], [p[3][0] - (p[3][0] - tip[0]) * .2, p[3][1] - .03], [p[1][0] + dir * w * .42, p[1][1] + .02]].map(Pf), [0, 2, 3]), skinS, op * .7) + brush([p[0], p[1], [lerp(p[1][0], tip[0], .75), lerp(p[1][1], tip[1], .72)], [tip[0] + dir * -.001, tip[1] - .004], [lerp(tip[0], p[3][0], .3), lerp(tip[1], p[3][1], .8) + .005], p[3]].map(Pf), [.004, .012, .016, .017, .015, .004].map((v) => v * kl), col, op);
}
function mouth(m, X, mo, talk, q) {
  const { Pf, k, kl, lw, a, skinS, dt, g } = q, [cx, cy0, wn, wf] = m, wide = X.mw * (1 - talk * .14) * (1 - .1 * mo * X.mr), bow = X.ms * .021 * (1 - .75 * mo), H = mo * .165, cy = cy0 + mo * .012, N = 11, up = [], lo = [];
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + (u < 0 ? u * wn : u * wf) * wide, arc = 1 - u * u, y = cy + bow * (arc * 2 - 1); up.push([x, y - Math.sqrt(arc) * mo * .02]); lo.push([lerp(x, cx, .12 * mo * Math.sign(arc)) + (a > 60 ? -.03 * mo * arc : 0), y + H * (1 - Math.abs(u) ** 2.5) ** .72]); }
  const col = mix(skinS, E.ink, .88); let s = "";
  // crease from the nose past the corner of the smile, and the shade under the lower lip
  const cr = clamp(X.ms) * .8 + .15 * clamp(g); if (cr > .1) for (const [d, wd] of [[-1, wn], [1, wf]]) if (wd > .06) { const x = cx + d * wd * wide; s += brush([[cx + d * wd * .86, .19], [x + d * .05, .245], [x + d * .058, .305], [x + d * .035, .35]].map(Pf), [.001, .007, .009, .002].map((v) => v * kl), mix(skinS, E.ink, .18), cr * (.55 + .45 * dt)); }
  const ly = Math.max(...lo.map((p) => p[1])); s += fillP(curve([[cx - wn * .55, ly + .03], [cx, ly + .038], [cx + wf * .55, ly + .03], [cx, ly + .056]].map(Pf), [0, 2]), skinS, .8);
  if (mo > .015) {
    const d = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), mo < .5 && X.mr < .5 ? [0, N - 1] : []), id = uid("m");
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, E.mouthIn) + `<g clip-path="url(#${id})">` + fillP(curve([[cx - wn, cy - .03], [cx + wf, cy - .03], [cx + wf * .9, cy + H * .42], [cx + wf * .1, cy + H * .56], [cx - wn * .8, cy + H * .5]].map(Pf), [0, 1]), E.pupil, .85) + (mo > .1 ? fillP(curve([[cx - wn * .72, ly + .03], [cx - wn * .55, ly - H * .24], [cx - wn * .1, ly - H * .33], [cx + wf * .4, ly - H * .24], [cx + wf * .7, ly + .03]].map(Pf)), E.tongue, .85) + brush([[cx - wn * .1, ly - H * .26], [cx, ly - H * .1], [cx + .004, ly]].map(Pf), [.002, .008, .004].map((v) => v * kl), E.mouthIn, .7) : "") + `</g>` + line(d, lw * lerp(.5, .8, mo));
  }
  if (mo < .12) s += brush(up.map(Pf), [.2, .6, .85, 1, 1, 1, 1, 1, .85, .6, .2].map((v) => v * .0165 * kl * (1 + .12 * X.press) * (1 - mo * 4)), col);
  if (mo < .4 && X.ms > .3) for (const [i, d, wd] of [[0, -1, wn], [N - 1, 1, wf]]) if (wd > .04) s += brush([[up[i][0] - d * .01, up[i][1] + .009], [up[i][0] + d * .004, up[i][1] - .001], [up[i][0] + d * .008, up[i][1] - .013]].map(Pf), [.003, .0085, .002].map((v) => v * kl), col);
  return s;
}
function moustache([cx, cy0, wn, wf], X, mo, q) {
  if (q.a > 112) return ""; const { Pf, k, g, dt } = q, cy = cy0 - .008 * mo, sm0 = clamp(X.ms, -1, 1.2), tip = .044 - sm0 * .012 + mo * .016, gap = q.a < 60 ? .007 : 0; let s = "", F = [];
  for (const [d, w0] of [[1, wf], [-1, wn]]) {   // two halves with a small parting; the lower edge is cut into hair tips
    if (w0 < .02) continue; const w = w0 * (1 + .03 * sm0), T = (u, v) => [cx + d * (gap + u * w), cy + v], top = [[.0, -.018], [.14, -.031], [.4, -.031], [.68, -.013], [.88, .014]], n = 5, low = [];
    for (let i = 0; i < n; i++) { const u = lerp(.86, .1, i / (n - 1)), y = lerp(tip * .86, .021, sm(.95, .4, u)); low.push([u + .02 - .05 * hash(i + 2), y + .003 + .004 * hash(i * 3)], [u - .055, y - .003]); }
    const pts = [...top, [1, tip], ...low, [0, .015]]; s += fillP(curve(pts.map(([u, v]) => Pf(T(u, v))), [0, 5, ...low.map((_, i) => 6 + i).filter((i) => i % 2 === 0), pts.length - 1]), E.ink);
    if (dt > .15) s += line([.14, .26, .38, .5, .62, .74].map((u, i) => { const A = Pf(T(u, -.02 + u * u * .03)), B = Pf(T(u + .07, -.002 + u * u * .03)), C = Pf(T(u + .1, .013 + u * u * .03)); return `M${R1(A[0])},${R1(A[1])}Q${R1(B[0])},${R1(B[1])} ${R1(C[0])},${R1(C[1])}`; }).join(""), .0048 * k * Math.min(1, 700 / k), M.sheen, dt * .9);
    F.push([d, T]);
  }
  const fg = sm(.45, 1.9, g); if (fg > .05) { const side = (d, T) => [[.93, .008], [.72, -.015], [.46, -.029], [.2, -.029], [.02, -.021]].map(([u, v]) => Pf(T(u, v))), A = F.find((z) => z[0] < 0), B = F.find((z) => z[0] > 0), pts = [...(A ? side(...A) : []), ...(B ? side(...B).reverse().slice(1) : [])], N = pts.length; s += frost(pts, pts.map((_, i) => .037 * k * fg * (i === 0 || i === N - 1 && B ? .4 : 1) * (fg < .8 && hash(i * 3.1 + 2) > .35 + fg * .8 ? .3 : 1)), B ? 26 : 15, k, 57, { drop: .007 * k }); }
  return s;
}

// ---------- shot 21: his eye fills the window ----------
export function windowEye(o) {
  const { x, y, w, h } = o, lid = clamp(o.lid ?? 1), smile = clamp(o.smile ?? 0), look = o.look ?? [0, 0], dk = clamp(o.dark ?? lerp(1, .1, sm(0, .7, lid))), id = uid("w"), id2 = uid("w"), u0 = w / 560, br = Math.sin((o.t ?? 0) * 1.7) * 2 * u0;
  const night = mix(E.ink, "#000000", .45), [b, sh, li] = M.dskin(3), tone = (c, m = 1) => mix(c, night, clamp(dk * .95 * m + (1 - m) * dk * .8)), ik = mix(E.ink, night, dk), S = (px, py) => [x + px * w, y + br + py * w];
  let s = `<clipPath id="${id}"><rect x="${R1(x - w / 2)}" y="${R1(y - h / 2)}" width="${R1(w)}" height="${R1(h)}"/></clipPath><g clip-path="url(#${id})"><rect x="${R1(x - w / 2)}" y="${R1(y - h / 2)}" width="${R1(w)}" height="${R1(h)}" fill="${tone(b)}"/>`;
  const lift = smile * .075, U = [[-.46, .035], [-.3, -.1], [-.08, -.165], [.14, -.155], [.32, -.085], [.47, .03]], L = [[.47, .03], [.28, .125 - lift], [.03, .165 - lift * 1.5], [-.24, .13 - lift], [-.46, .035]];
  const meet = (px) => .035 + .1 * (1 - (px / .47) ** 2), Up = U.map(([a, c]) => [a, lerp(meet(a), c, lid)]), Lo = L.map(([a, c]) => [a, lerp(meet(a), c, .3 + .7 * lid)]), P2 = (A) => A.map(([a, c]) => S(a, c));
  const sh2 = (pts, col, op, cor) => fillP(curve(P2(pts), cor), col, op);
  // big hand-cut planes: brow ridge, socket, cheek; then the folds
  s += sh2([[-.7, -.7], [.7, -.7], [.7, -.3], [.3, -.36], [-.05, -.4], [-.4, -.32], [-.7, -.2]], tone(sh), .9, [0, 1, 2, 6]) + sh2([[-.56, .06], [-.34, -.17], [-.06, -.27], [.18, -.25], [.4, -.14], [.58, .06], [.34, -.03], [0, -.1], [-.32, -.02]], tone(sh), .95, [0, 5]) + sh2([[-.5, .1], [-.2, .2 - lift], [.08, .23 - lift], [.52, .09], [.36, .26], [.04, .335], [-.3, .26]], tone(mix(sh, M.hollow, .5)), .9, [0, 3]) + sh2([[-.5, .42], [-.1, .36], [.3, .38], [.6, .3], [.6, .7], [-.6, .7]], tone(li), .55, [0, 3, 4, 5]);
  const fold = (pts, wd, op = 1) => brush(P2(pts), pts.map((_, i) => wd * u0 * Math.sin(Math.PI * (i + .35) / (pts.length - .3))), mix(tone(M.hollow), ik, .55), op);
  s += fold([[-.52, -.02], [-.34, lerp(-.08, -.2, lid)], [-.08, lerp(-.15, -.285, lid)], [.16, lerp(-.14, -.268, lid)], [.36, lerp(-.05, -.165, lid)], [.53, .0]], 13) + fold([[-.4, -.27], [-.12, -.355], [.16, -.345], [.42, -.25]], 8, .8) + fold([[-.4, .17], [-.16, .262 - lift], [.12, .272 - lift], [.4, .17]], 9 + 6 * smile) + fold([[-.3, .3], [-.02, .365], [.28, .315]], 7, .8) + fold([[.5, .07], [.56, .1], [.62, .16]], 9) + fold([[.51, .02], [.58, .02], [.64, .035]], 8);
  // lid
  const lidD = [[-.48, .035], ...Up.slice(1, 5), [.49, .03], [.34, lerp(-.03, -.14, lid)], [.15, lerp(-.11, -.24, lid)], [-.08, lerp(-.12, -.255, lid)], [-.32, lerp(-.05, -.17, lid)]]; s += sh2(lidD, tone(mix(b, sh, .35)), 1, [0, 5]);
  if (lid > .03) {
    const d = curve(P2(Up.concat(Lo.slice(1, -1))), [0, 5]), ew = mix(E.eyeW, M.frost, .5), c = S(look[0] * .1, .0 + look[1] * .035), r = .205 * w; s += `<clipPath id="${id2}"><path d="${d}"/></clipPath>` + fillP(d, mix(ew, night, dk * .5)) + `<g clip-path="url(#${id2})">` + iris(c, r, 3, clamp(o.warm ?? 0), { detail: 1, glint: .8, sd: 1 });
    let st = ""; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + hash(i * 2.1) * .16, p = r * .62, q2 = r * (.72 + .1 * hash(i * 3.3)); st += `M${R1(c[0] + Math.cos(a) * p)},${R1(c[1] + Math.sin(a) * p)}L${R1(c[0] + Math.cos(a) * q2)},${R1(c[1] + Math.sin(a) * q2)}`; } s += line(st, 3 * u0, E.iceHeartL, .8);
    // the red gap of the stove, small, in the pupil
    s += `<path d="M${R1(c[0] + r * .02)},${R1(c[1] - r * .16)}l${R1(r * .2)},${R1(-r * .02)}l${R1(-r * .01)},${R1(r * .3)}l${R1(-r * .19)},${R1(r * .01)}Z" fill="${E.ember}"/><path d="M${R1(c[0] + r * .07)},${R1(c[1] - r * .11)}h${R1(r * .07)}v${R1(r * .18)}h${R1(-r * .07)}Z" fill="${E.emberL}"/>`;
    s += fillP(curve(P2(Up.concat(Up.slice().reverse().map(([a, c2]) => [a, c2 + .07 * (1 - (a / .48) ** 2)]))), [0, 5, 6, 11]), M.hollow, .55) + `</g>`;
  }
  s += brush(P2(Lo), [3, 8, 9, 8, 3].map((v) => v * u0), ik) + brush(P2([...Up, [.53, .018]]), [6, 13, 16, 16, 15, 11, 2].map((v) => v * u0), ik);
  // frosted lashes: soft short brush strokes with snow on them
  const show = 1 - dk * .75, fr = mix(M.frost, night, dk * .97); for (let i = 0; i < 11; i++) { const p = along(Up, .1 + i * .087), a = lerp(-2.25, -.62, i / 10) + (hash(i * 3.1) - .5) * .2, sgn = lerp(1, -1, sm(.1, .5, lid)), l = (.05 + .018 * hash(i * 5.7)) * (.7 + .3 * lid), q2 = [p[0] + Math.cos(a) * l, p[1] - sgn * Math.sin(a) * l * 1], m = [(p[0] + q2[0]) / 2 + .004, (p[1] + q2[1]) / 2 - sgn * -.006]; s += brush(P2([p, m, q2]), [11, 9, 2].map((v) => v * u0), ik) + brush(P2([along([p, q2], .3), m, along([p, q2], 1.02)]), [5, 9, 5].map((v) => v * u0 * (.8 + .4 * hash(i))), fr); }
  if (show > .2) { const F2 = (pts, wd, n, sd) => `<g opacity="${R1(clamp((1 - dk) * 1.6) * 10) / 10}">` + frost(P2(pts), pts.map((_, i) => wd * u0 * (.5 + .5 * Math.sin(Math.PI * (i + .5) / pts.length))), n, w * .9, sd) + `</g>`; s += F2([[-.62, -.36], [-.36, -.49], [-.05, -.545], [.28, -.51], [.6, -.4]], 74, 15, 11); }
  return s + `</g>`;
}
// ---------- shot 15B: two open eyes in blackness ----------
export function eyesInDark(o) {
  const { x, y, w } = o, look = o.look ?? [0, 0], B = clamp(o.blink ?? 0), ew = w * .3, id0 = E.ink; let s = "";
  for (const d of [-1, 1]) {
    const c = (u, v) => [x + d * (w * .5 - ew * .5 + u * ew), y + v * ew], U = [[-.5, .05], [-.32, -.115], [-.06, -.19], [.18, -.175], [.36, -.095], [.5, .02]], L = [[.5, .02], [.28, .13], [.02, .185], [-.28, .15], [-.5, .05]], m = (u) => .04 + .1 * (1 - 4 * u * u), Up = U.map(([u, v]) => c(u, lerp(v, m(u), B))), Lo = L.map(([u, v]) => c(u, lerp(v, m(u), B * .85))), dd = curve(Up.concat(Lo.slice(1, -1)), [0, 5]), id = uid("k");
    const [sb] = M.dskin(2), dim = (z) => mix(z, id0, .8);
    s += fillP(curve([c(-.6, .08), c(-.36, -.28), c(-.02, -.4), c(.3, -.33), c(.62, .02), c(.3, .27), c(0, .33), c(-.36, .26)], [0, 4]), dim(sb), .75) + brush([c(-.5, -.12), c(-.24, -.315), c(.06, -.355), c(.36, -.24), c(.55, -.04)], [1, 4, 5, 4, 1].map((v) => v * ew / 170), id0);
    if (B < .97) { const p = [x + d * (w * .5 - ew * .5) + look[0] * ew * .2, y - ew * .03 + look[1] * ew * .07], r = ew * .235; s += `<clipPath id="${id}"><path d="${dd}"/></clipPath>` + fillP(dd, mix(E.eyeW, id0, .5)) + `<g clip-path="url(#${id})">` + fillP(disc(p, r * 1.12), id0) + fillP(disc(p, r), E.iceRing) + fillP(disc(p, r * .8), mix(E.iceHeart, id0, .25)) + fillP(disc(p, r * .66), mix(E.iris, M.d0, .16)) + fillP(disc(p, r * .4), E.pupil) + fillP(disc([p[0] - r * .3, p[1] - r * .35], r * .15), E.glint) + fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => c(u, lerp(v * .45, m(u), B)))), [0, 5, 6, 11]), id0, .55) + `</g>`; }
    s += brush(Up, [2, 7, 9, 9, 8, 3].map((v) => v * ew / 170), id0) + (B > .5 ? brush(Lo, [1, 4, 4, 4, 1].map((v) => v * ew / 170), mix(sb, id0, .5)) : "");
  }
  return s;
}
