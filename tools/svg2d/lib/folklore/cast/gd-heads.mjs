// Godfather Death: THE HEADS OF JAKOB, ANNA, THE BOY AND THE BABY. New people on the Unquiet Grave's pen. P1, 23 Dec 2026.
// ============================== USAGE ==============================
//   import { jakobHead, annaHead, boyHead, babyHead, blinkAt, headSkin } from "./folklore/cast/gd-heads.mjs";      GD.resetIds() + GD.mood() first, once per frame
//   const h = jakobHead({ x, y, k, yaw: 20, pitch: 0, roll: 0, expr: "tired", look: [lx, ly], talk: 0..1, blink: blinkAt(t, 2), t, seed })   -> { back, front, at }
//   draw: h.back, body.back, body.front (its neck), h.front, body.hands
//   x, y = head centre (px); k = px per hh (crown to chin). yaw + = faces screen right (0 front, 90 profile, 180 from behind). Every angle is drawn, both ways. pitch + = looks down, roll + = tips clockwise. In a profile pitch nods.
//   look -1..1 in SCREEN directions BEFORE roll (x right, y down of the upright head), added to the look of the expression. lookAt: [px, py] = a screen point they look at, whatever the roll (wins over look; best for lying heads and for the baby at Death's finger). blink, talk work on every expression.
//   expr: a name | { from, to, u } (a blend, always use it for a change) | { name, ...overrides } (fields: B0)
//     JAKOB_EXPR  calm tired fright dread (quiet terror: inner brows up, eyes wide, small open mouth, tight jaw) strain rigid (eyes to screen right; override lx) relief breathless noAnswer hope laughSilent sees (22B, first: he sees her) decide (22B: he lets go; { from: "sees", to: "decide", u } over 30-40 f) wonder happyTears
//                 freeze ({ from: "happyTears", to: "freeze", u } in 6 f: the smile does not move, the eyes do) tender brave asleep
//     ANNA_EXPR   calm still afraid breath wary plead pressed puzzled smile hearsIt no (+ shake 0..1 = one tiny head shake, 0 and 1 = rest, 30-40 f) wake fades ({ from: "wake", to: "fades", u }) listens asleep
//     BOY_EXPR    calm brave swallow ({ from: "brave", to: "swallow", u } up and back)      BABY_EXPR  calm laugh delight sleep
//   JAKOB: streak 0..1 = the white streak grows from the brow back over the crown (on his RIGHT side of the parting line, seen at every yaw > -50 and from behind). frost 0..1 = the hair and beard STAY BROWN: white brows, lashes, edge of the beard, tips, 3-4 streaks (one more comes with frost), needles.
//          melt: true while frost goes 1 -> 0 (25): the frost leaves from the brow back, drops run, the hair shines wet; warm cheeks come by themselves. wet 0..1 = wet hair without frost.
//          sweat 0..1 = drops on brow and temple (6, 14). beard: false = without.
//   ANNA:  rosy 0..1 (0 = ill: pale, violet under the eyes). frost 0..1 climbs neck .0-.2, chin .3, cheek .55, lashes .75, hairline 1; run the number back to clear it. The needles have their own fixed places: nothing pops.
//          plait: { side: "front" (over the shoulder, in `front`) | "back", shoulder: "right" | "left" (SCREEN side; name it for a whole shot), len: 1, lean: hh, dir: deg (SCREEN direction the plait runs, 90 = hangs down, 0 = lies to screen right on a pillow), bend: hh (sag of a lying plait), none: true }
//          hair: parting a little off the middle, combed back over temples and ears, loose strands on the forehead. For shot 1 (key-I1): plait: { side: "front", shoulder: "left", dir: 14, bend: .1, len: 1.15 } = it lies along the pillow.
//          pillow 0..1: she lies: soft waves lie on the pillow on both sides, on her side (roll) only the low one (in `back`), the lower cheek presses. pillowSide: 1 | -1 = the cheek (head's own right / left on screen before roll) that lies on the pillow (default: the lower one by roll).
//   tears 0..1: wells (0-.2), runs down the cheek (1 = jaw). tearSide "near" | "both". fill 0..1 = water in the eyes.  redEyes 0..1.
//   lit: { side: "left" | "right" (SCREEN side), col: GD.E.rimGold | rimCold } = a hand-cut light edge on hair and face.  past: (t) => ({ x, y, roll }) = the head earlier: loose hair and plait lag behind it.
//   view: "top" = from straight above: standing people = the crown (roll 0 = the face points DOWN the screen, + clockwise; pitch default 78); up: true = lying on the back, face up to us (then yaw / pitch / roll as usual, roll 180 = upside down).
//   headSkin(who, { rosy, frost, melt }) -> { f, s, l } = the exact skin of that head (flat, shadow, light): the NECK and chest take it, or a seam shows. Frost on the neck itself is the body's.
//   at = { crown, chin, mouth, eyeL, eyeR, earL, earR, cheekL, cheekR (L / R = the person's own side), neckTop, noseTip, lash, plaitTie, jawL, jawR } screen px
//   Weight at k 450: Jakob ~50 KB, Anna 40 (pillow + full frost 60), boy ~43, baby ~20. Under k 130 the small marks leave by themselves.
// ===================================================================
import * as GD from "../../legend-gd-look.mjs";
import { logHead } from "../../limbs.mjs";
import { blinkAt } from "./kun-heads.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = GD;
export { blinkAt };
const D2R = Math.PI / 180, R1 = (v) => Math.round(v * 10) / 10, sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const fillP = (d, c, op = 1) => op <= .01 ? "" : `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const line = (d, w, c = E.ink) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const oval = (cx, cy, rx, ry, rot = 0) => { const c = Math.cos(rot), s = Math.sin(rot); return Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [cx + x * c - y * s, cy + x * s + y * c]; }); };
// ---------- the pen: a soft closed or open curve through points (corners stay sharp) and a brush line that swells; written with relative steps (a third smaller) ----------
const num = (v) => { const a = Math.abs(v), t = a % 10, w = (a - t) / 10; return (v < 0 ? "-" : "") + (w || !t ? w : "") + (t ? "." + t : ""); }, join = (L) => { let o = ""; for (const v of L) { const q = num(v); o += (o && q[0] !== "-" ? " " : "") + q; } return o; };
export function curve(pts, corners = [], closed = true) {
  const N = pts.length, C = new Set(corners), at = (i) => pts[(i + N) % N], T = (v) => Math.round(v * 10); let X = T(pts[0][0]), Y = T(pts[0][1]), d = `M${join([X, Y])}`;
  const tan = (i, side) => {   // side -1 = arriving, +1 = leaving
    const open = !closed && (i === 0 || i === N - 1);
    if (C.has(i) || open) { const j = i + side, q = at(j), z = at(i), n2 = at(j + side), c = [(q[0] - z[0]) * side, (q[1] - z[1]) * side]; if (C.has((j + N) % N) || (!closed && (j <= 0 || j >= N - 1))) return c; const m = [(n2[0] - z[0]) / 2 * side, (n2[1] - z[1]) / 2 * side]; return [c[0] * 1.5 - m[0] * .5, c[1] * 1.5 - m[1] * .5]; }
    const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2]; };
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p = at(i), q = at(i + 1), L = Math.hypot(q[0] - p[0], q[1] - p[1]), cap = (v) => { const l = Math.hypot(v[0], v[1]) || 1, f = Math.min(1, L * 1.25 / l) / 3; return [v[0] * f, v[1] * f]; }, A = cap(tan(i, 1)), B = cap(tan((i + 1) % N, -1)), x = T(q[0]), y = T(q[1]);
    d += "c" + join([T(p[0] + A[0]) - X, T(p[1] + A[1]) - Y, T(q[0] - B[0]) - X, T(q[1] - B[1]) - Y, x - X, y - Y]); X = x; Y = y; }
  return d + (closed ? "Z" : "");
}
export function brush(pts, ws, col, op = 1) {
  if (Math.max(...ws) < .85) return "";   // thinner than a hair on the phone
  const N = pts.length, A = [], B = []; for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(.3, ws[i]) / 2; A.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); B.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
  return `<path d="${curve(A.concat(B.reverse()), [0, N - 1, N, 2 * N - 1])}" fill="${col}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
}
// ---------- numbers between typed drawings ----------
const mixDeep = (p, q, u) => Array.isArray(p) ? p.map((v, j) => mixDeep(v, q[j], u)) : lerp(p, q, u);
const keyed = (Y, T, a) => { let i = 0; while (i < Y.length - 2 && a > Y[i + 1]) i++; return mixDeep(T[i], T[i + 1], clamp((a - Y[i]) / (Y[i + 1] - Y[i]))); };
const sym = (a, N) => { const o = a.slice(); for (let i = a.length; i < N; i++) { const [x, y] = a[N - i]; o.push([-x, y]); } return o; };

// ---------- expressions. open = upper lid, low = lower lid pushed up, arc = where shut lids meet (+1 a happy bow, -1 a resting one), bi / bo / ba = brow inner / outer / arch lift (+ up), kn = brows drawn together,
//   mo = mouth open, ms = corners (+ smile, - down), mw = width, mr = roundness, mx = one-sided corner, puff = full cheeks, bl = blush, iris = size, lx / ly = its own look, wet = water line, red = tired rims, crow = lines at the eye, press = lips pressed ----------
export const B0 = { open: 1, low: 0, arc: -.35, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .1, mw: 1, mr: 0, mx: 0, puff: 0, bl: .25, iris: 1, lx: 0, ly: 0, wet: 0, red: 0, lash: 0, skew: 0, crow: 0, press: 0 };
export const JAKOB_EXPR = {
  calm: { open: .92, bi: .006 }, tired: { open: .76, low: .06, bi: .016, bo: -.014, ms: -.12, mw: .85, red: .5 }, fright: { open: 1.32, bi: .046, bo: .012, ba: .012, mo: .04, ms: -.35, mw: .78, mr: .45, iris: .78, bl: 0 },
  dread: { open: 1.32, low: .04, bi: .056, bo: -.018, kn: .01, ms: -.62, mw: .62, mo: .021, mr: .3, iris: .78, crow: .35, bl: 0 },
  strain: { open: .5, low: .26, bi: -.036, bo: -.008, kn: .022, ms: -.9, mw: 1.1, crow: 1, press: 1, bl: .7 }, rigid: { open: 1.12, bi: .028, bo: .002, ms: -.2, mw: .68, press: .6, iris: .84, lx: .95, bl: 0 }, relief: { open: 0, arc: -.5, bi: .034, bo: -.002, ms: .75, mw: 1, mo: .012, bl: .4 },
  breathless: { open: .98, bi: .034, bo: -.012, mo: .036, mr: .3, ms: -.25, mw: .8, iris: .9, red: .3 }, noAnswer: { open: .6, low: .06, bi: .04, bo: -.022, ms: -.55, mw: .72, ly: .75, lx: .1, red: .4 }, hope: { open: .88, low: .22, bi: .012, bo: .016, ba: .006, ms: 1.05, mx: .3, mw: 1.12, bl: .6 },
  laughSilent: { open: 0, arc: 1, bi: .02, bo: .01, mo: .046, ms: 1.35, mw: 1.3, crow: 1, bl: .8 }, sees: { open: 1.04, low: .06, bi: .05, bo: -.018, kn: .012, ms: -.5, mw: .72, mo: .01, wet: 1.3, red: .6, iris: .94, bl: .1 },
  decide: { open: .8, low: .14, bi: .02, bo: .002, ms: .55, mw: .86, wet: 1.3, red: .6, ly: .05, bl: .3 }, wonder: { open: 1.16, bi: .04, bo: .018, ba: .01, mo: .024, mr: .4, ms: .1, mw: .72, bl: .1 }, happyTears: { open: .62, low: .28, bi: .036, bo: .002, ms: 1.15, mw: 1.18, mo: .014, wet: 1.3, red: .5, crow: .7, bl: .7 },
  freeze: { open: 1.12, bi: .03, bo: 0, ms: 1.1, mw: 1.14, mo: .012, wet: 1.3, red: .5, iris: .82, bl: .1 }, tender: { open: .7, low: .16, bi: .03, bo: 0, ms: .7, mw: .92, wet: .8, red: .4, ly: .3, bl: .4 }, brave: { open: .96, bi: -.008, bo: .006, kn: .006, ms: .05, mw: .8, press: .6 }, asleep: { open: 0, arc: -.6, bi: .004, ms: .1, mw: .8, bl: 0 },
};
export const ANNA_EXPR = {
  calm: { open: .92 }, still: { open: 1.26, bi: .048, bo: .002, ba: .008, ms: -.3, mw: .7, mo: .017, mr: .4, iris: .8, ly: -.6, bl: 0 }, afraid: { open: 1.18, bi: .05, bo: -.01, ms: -.5, mw: .72, mo: .014, iris: .84, bl: .05 }, breath: { open: .1, arc: -.5, bi: .03, bo: 0, ms: .2, mw: .8, mo: .03, mr: .6, bl: .6 },
  wary: { open: 1.02, low: .06, bi: .022, bo: -.012, kn: .006, ms: -.4, mw: .68, press: .4, bl: .1 }, plead: { open: 1.04, low: .06, bi: .056, bo: -.022, ms: -.7, mw: .76, wet: 1.2, red: .4, bl: .2 }, pressed: { open: .84, low: .14, bi: .046, bo: -.024, ms: -.8, mw: .72, press: 1, wet: 1, red: .5 }, puzzled: { open: 1, bi: .014, bo: .006, skew: 1, ms: -.05, mw: .66, mx: .4 },
  smile: { open: .82, low: .2, bi: .014, bo: .004, ms: 1.05, mw: 1.12, bl: .8 }, hearsIt: { open: 1.2, bi: .036, bo: .008, ms: .25, mw: .84, mo: .008, iris: .84, bl: .1 }, no: { open: .82, low: .16, bi: .052, bo: -.012, ms: .5, mw: .82, wet: 1.4, red: .5, bl: .3 }, wake: { open: 0, arc: .35, bi: .014, bo: .002, ms: 1, mw: 1.1, bl: 1 },
  fades: { open: 1.12, bi: .036, bo: .002, ms: .8, mw: 1.04, mo: .006, iris: .82, wet: .8, bl: .5 }, listens: { open: .98, bi: .018, bo: -.004, ms: -.1, mw: .75, ly: -.2, lx: .4 }, asleep: { open: 0, arc: -.5, ms: .2, mw: .85, bl: .5 },
};
export const BOY_EXPR = { calm: {}, brave: { open: 1.02, bi: .012, bo: .002, kn: .004, ms: -.22, mw: .74, press: .7, bl: .5 }, swallow: { open: 1.12, bi: .034, bo: -.008, ms: -.5, mw: .58, press: 1, iris: .88, wet: .7, bl: .4 } };
export const BABY_EXPR = { calm: { open: .9, ms: .35, mw: .8, bl: .8 }, laugh: { open: .0, arc: 1, bi: .02, bo: .01, mo: .05, ms: 1.2, mw: 1.35, bl: 1, puff: 1 }, delight: { open: 1.08, low: .08, bi: .03, bo: .014, mo: .042, ms: 1.1, mw: 1.2, bl: 1, puff: .7 }, sleep: { open: 0, arc: -.7, ms: .15, mw: .7, bl: .9 } };
function expression(T, o, who) {
  const one = (q) => { if (q && typeof q === "object" && q.from !== undefined) return blend(q); const nm = typeof q === "string" ? q : q?.name ?? "calm"; if (!T[nm]) throw new Error(`gd-heads: ${who} has no expr "${nm}" (have ${Object.keys(T).join(", ")})`); return { ...B0, ...T[nm], ...(q && typeof q === "object" ? q : {}) }; };
  const blend = (e) => { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), r = {}; for (const q of Object.keys(a)) if (typeof a[q] === "number") r[q] = lerp(a[q], b[q] ?? a[q], u); return r; };
  return one(o.expr);
}

// ---------- one head's geometry. Head space in hh: x = his own left, y down, z to the front; it turns about z = .04. "frame" = the same, mirrored so that he always faces right ----------
const shakeYaw = (u) => u <= 0 || u >= 1 ? 0 : 7 * Math.sin(u * Math.PI * 4) * sm(0, .12, u) * (1 - .45 * sm(.4, .9, u)) * (1 - sm(.88, 1, u));
function geo(o) {
  const crown = o.view === "top" && !o.up, k = o.k ?? 200; let yaw = (((((crown ? 0 : o.yaw ?? 0) + shakeYaw(o.shake ?? 0)) + 540) % 360) + 360) % 360 - 180; if (yaw === -180) yaw = 180;
  const pit = o.pitch ?? (crown ? 78 : 0), s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), ca = cy, sa = Math.abs(sy), roll = (o.roll ?? 0) + pit * sy, pitch = pit * cy, cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), cp = Math.cos(pitch * D2R), sp = Math.sin(pitch * D2R);
  const ox = o.x ?? 0, oy = o.y ?? 0, put = (x, y) => [ox + (x * cr - y * sr) * k, oy + (x * sr + y * cr) * k], P = ([x, y], z = 0) => put(x * s, y * cp + z * sp), z0 = ([x, , z]) => (z - .04) * cy - x * sy;
  const Q = (p) => put(p[0] * cy + (p[2] - .04) * sy, p[1] * cp + z0(p) * sp), Z = (p) => z0(p) * cp - p[1] * sp, R = ([x, y, z]) => Q([x * s, y, z]), X = ([x, , z]) => x * ca + (z - .04) * sa;   // X = frame x of a frame point
  return { k, yaw, s, a, roll, pitch, P, Q, Z, R, X, put, crown, small: k < 130, lw: clamp(.0215 * k, 2.8, 10.5), cy, sy, ca, sa, cr, sr };
}
function lagOf(o, k) {   // how far loose hair stays behind (px, screen): 4 f and 9 f ago, one small overshoot
  let x = 0, y = 0; const t = o.t ?? 0;
  if (o.past) { const q = o.past(t - .13), r = o.past(t - .3), f = (m) => [(m.x ?? o.x) + (m.roll ?? o.roll ?? 0) * D2R * .45 * k, m.y ?? o.y], a = f(o), b = f(q), c = f(r); x += (b[0] - a[0]) * .55 - (c[0] - b[0]) * .28; y += (b[1] - a[1]) * .45 - (c[1] - b[1]) * .2; }
  if (o.shake) x += (shakeYaw(o.shake - .1) - shakeYaw(o.shake)) * D2R * .3 * k;
  const m = .07 * k; return [clamp(x, -m, m), clamp(y, -m, m)];
}
function litRun(pts, o, k, w = .014) {   // the light edge: along the runs of an outline that face the light
  if (!o.lit) return ""; const sd = o.lit.side === "left" ? -1 : 1, col = o.lit.col ?? E.rimGold, N = pts.length; let run = [], r = ""; const flush = () => { if (run.length > 2) r += brush(run, run.map((_, i) => w * k * (i === 0 || i === run.length - 1 ? .08 : 1)), col, .9); run = []; };
  let ar = 0; for (let i = 0; i < N; i++) { const p = pts[i], q = pts[(i + 1) % N]; ar += p[0] * q[1] - q[0] * p[1]; } const sg = ar > 0 ? 1 : -1;
  for (let i = 1; i < N - 1; i++) { const a = pts[i - 1], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l * sg, ny = -dx / l * sg; if (nx * sd - ny * .45 > .35) run.push([pts[i][0] - nx * .022 * k, pts[i][1] - ny * .022 * k]); else flush(); } flush(); return r;
}

// ---------- the four people: skin outline by yaw (20 points, hh, facing right: 0 top, 1 forehead, 2 brow, 3 eye, 4 cheekbone, 5 under the nose, 6 upper lip, 7 mouth, 8 lower lip, 9 chin front, 10 chin, 11-19 near side up). The nose is its own shape ----------
const YK = [0, 35, 60, 90, 135, 180], SKZ = [.15, .2, .2, .18, .16, .14, .14, .14, .14, .14, .13, .1, .08, .06, .04, .02, 0, 0, .05, .1];
const BACKSKIN = sym([[0, -.2], [.1, -.18], [.18, -.1], [.2, -.03], [.21, .05], [.21, .12], [.2, .18], [.18, .22], [.15, .26], [.1, .3], [0, .33]], 20);
const JSKIN = [
  sym([[0, -.38], [.2, -.32], [.288, -.16], [.302, -.05], [.306, .05], [.303, .14], [.296, .22], [.278, .3], [.244, .38], [.15, .465], [0, .5]], 20),
  [[.04, -.37], [.22, -.31], [.303, -.16], [.3, -.05], [.312, .055], [.317, .135], [.307, .215], [.295, .29], [.272, .37], [.215, .455], [.09, .502], [-.04, .488], [-.13, .44], [-.2, .37], [-.24, .285], [-.257, .19], [-.257, .1], [-.245, 0], [-.215, -.14], [-.12, -.33]],
  [[.08, -.36], [.24, -.31], [.322, -.17], [.303, -.04], [.312, .065], [.318, .15], [.316, .225], [.306, .29], [.3, .36], [.265, .45], [.15, .503], [.04, .492], [-.05, .452], [-.125, .39], [-.175, .31], [-.2, .215], [-.205, .11], [-.19, 0], [-.15, -.14], [-.04, -.33]],
  [[.1, -.36], [.225, -.3], [.302, -.18], [.316, -.058], [.29, .03], [.314, .235], [.338, .285], [.312, .325], [.334, .362], [.338, .448], [.245, .507], [.13, .493], [.04, .45], [-.03, .385], [-.075, .31], [-.095, .21], [-.09, .1], [-.065, 0], [-.015, -.14], [.04, -.3]],
  [[.24, -.28], [.28, -.22], [.312, -.12], [.318, -.03], [.336, .06], [.342, .14], [.336, .21], [.322, .29], [.305, .37], [.255, .44], [.19, .452], [.15, .425], [.13, .38], [.12, .32], [.115, .25], [.115, .18], [.12, .1], [.13, 0], [.15, -.12], [.18, -.22]], BACKSKIN];
const ASKIN = [
  sym([[0, -.4], [.21, -.31], [.3, -.14], [.318, -.03], [.328, .06], [.328, .15], [.317, .235], [.288, .32], [.235, .4], [.135, .47], [0, .5]], 20),
  [[.04, -.4], [.24, -.32], [.328, -.15], [.328, -.045], [.342, .05], [.348, .14], [.338, .225], [.313, .305], [.272, .383], [.2, .456], [.09, .5], [-.03, .489], [-.13, .447], [-.205, .378], [-.25, .295], [-.27, .2], [-.27, .1], [-.255, 0], [-.225, -.14], [-.12, -.32]],
  [[.08, -.4], [.255, -.32], [.345, -.155], [.332, -.04], [.345, .06], [.356, .15], [.35, .23], [.334, .3], [.31, .372], [.25, .452], [.14, .5], [.025, .49], [-.065, .453], [-.14, .395], [-.19, .32], [-.215, .225], [-.218, .12], [-.2, 0], [-.16, -.14], [-.05, -.32]],
  [[.12, -.38], [.24, -.31], [.316, -.17], [.32, -.055], [.297, .035], [.32, .225], [.346, .272], [.322, .315], [.344, .352], [.312, .442], [.225, .497], [.12, .486], [.035, .447], [-.035, .39], [-.08, .315], [-.1, .21], [-.095, .1], [-.07, 0], [-.02, -.14], [.03, -.3]],
  [[.25, -.3], [.29, -.23], [.322, -.12], [.33, -.03], [.346, .06], [.352, .14], [.342, .21], [.32, .285], [.288, .355], [.235, .42], [.19, .432], [.16, .415], [.14, .375], [.13, .32], [.125, .25], [.125, .18], [.13, .1], [.14, 0], [.16, -.12], [.19, -.23]], BACKSKIN];
const BSKIN = [
  sym([[0, -.4], [.23, -.31], [.314, -.13], [.332, -.03], [.344, .06], [.344, .15], [.332, .235], [.3, .32], [.248, .395], [.15, .467], [0, .5]], 20),
  [[.04, -.4], [.25, -.32], [.338, -.14], [.342, -.04], [.355, .05], [.364, .145], [.355, .228], [.33, .308], [.286, .385], [.21, .456], [.09, .5], [-.035, .489], [-.137, .447], [-.215, .378], [-.262, .295], [-.28, .2], [-.277, .1], [-.263, 0], [-.233, -.14], [-.13, -.32]],
  [[.09, -.4], [.265, -.32], [.36, -.145], [.348, -.035], [.362, .065], [.374, .155], [.367, .232], [.348, .305], [.316, .377], [.25, .454], [.135, .5], [.02, .49], [-.07, .454], [-.145, .398], [-.195, .323], [-.22, .228], [-.223, .12], [-.207, 0], [-.165, -.14], [-.055, -.32]],
  [[.12, -.38], [.25, -.31], [.332, -.16], [.33, -.05], [.306, .035], [.326, .215], [.352, .265], [.33, .31], [.348, .348], [.314, .44], [.225, .496], [.12, .485], [.035, .447], [-.035, .39], [-.08, .315], [-.1, .21], [-.095, .1], [-.07, 0], [-.02, -.14], [.03, -.3]],
  [[.25, -.3], [.3, -.23], [.333, -.12], [.342, -.03], [.36, .06], [.367, .14], [.356, .21], [.333, .285], [.3, .355], [.245, .42], [.195, .435], [.165, .42], [.145, .38], [.135, .32], [.13, .25], [.13, .18], [.135, .1], [.145, 0], [.165, -.12], [.195, -.23]], BACKSKIN];
const NSKIN = [
  sym([[0, -.5], [.215, -.447], [.35, -.3], [.402, -.11], [.408, .04], [.41, .16], [.392, .26], [.336, .36], [.248, .438], [.13, .487], [0, .5]], 20),
  [[-.02, -.5], [.225, -.437], [.36, -.275], [.4, -.09], [.404, .04], [.41, .15], [.402, .25], [.366, .34], [.305, .41], [.215, .47], [.09, .5], [-.05, .49], [-.165, .45], [-.26, .385], [-.32, .3], [-.35, .19], [-.4, .05], [-.42, -.12], [-.38, -.3], [-.24, -.45]],
  [[-.04, -.5], [.22, -.44], [.36, -.27], [.36, -.09], [.365, .04], [.395, .15], [.392, .24], [.372, .315], [.332, .385], [.255, .455], [.14, .5], [0, .492], [-.12, .46], [-.22, .405], [-.31, .33], [-.39, .22], [-.45, .08], [-.48, -.09], [-.455, -.28], [-.3, -.44]],
  [[-.06, -.5], [.18, -.445], [.332, -.29], [.352, -.1], [.318, .045], [.335, .21], [.362, .265], [.34, .31], [.352, .35], [.3, .435], [.2, .492], [.08, .488], [-.03, .455], [-.13, .41], [-.25, .36], [-.38, .27], [-.49, .12], [-.535, -.07], [-.49, -.28], [-.32, -.44]],
  [[-.05, -.5], [.17, -.45], [.32, -.32], [.38, -.14], [.39, .04], [.4, .16], [.385, .25], [.345, .33], [.29, .39], [.2, .43], [.08, .43], [-.05, .425], [-.17, .395], [-.28, .345], [-.37, .27], [-.445, .17], [-.495, .03], [-.51, -.12], [-.46, -.3], [-.29, -.44]],
  sym([[0, -.5], [.22, -.445], [.35, -.29], [.4, -.1], [.41, .04], [.405, .15], [.36, .26], [.28, .33], [.2, .38], [.1, .4], [0, .41]], 20)];
const kv = (T, a) => keyed(T.map((q) => q[0]), T.map((q) => q.slice(1)), a);
const MEN = { near: [[0, 1], [35, .97], [60, .86], [90, .68], [108, .3], [120, 0], [180, 0]], far: [[0, 1], [35, .74], [60, .4], [76, 0], [180, 0]], bn: [[0, 1], [40, 1.02], [90, .76], [112, .3], [124, 0], [180, 0]], bf: [[0, 1], [35, .74], [60, .4], [80, 0], [180, 0]] };
const JAKOB = { who: "jakob", male: 1, skin: JSKIN, eye: [.143, .052, .27], eyeW: .186, eyeH: .108, iris: .0445, lash: .024, wing: 0, browW: .036, bw: .205, brow: [-.052, -.082, -.093, -.089, -.077], lipW: .0135, red: .3, mouth: [.345, .34, .097], beardOn: 1,
  nose: { b: [0, .0, .33], d: [0, .105, .382], t: [0, .212, .436], u: [0, .249, .362], w: [.05, .226, .328], n: .034 }, ear: [.312, .13, .0, .1], blush: [.2, .19] };
const ANNA = { who: "anna", male: 0, skin: ASKIN, eye: [.148, .068, .275], eyeW: .19, eyeH: .132, iris: .05, lash: .022, wing: .6, browW: .0235, bw: .175, brow: [-.09, -.113, -.119, -.113, -.1], lipW: .0125, red: 0, mouth: [.338, .325, .076],
  nInk: .72, nose: { b: [0, .06, .325], d: [0, .125, .358], t: [0, .196, .412], u: [0, .226, .35], w: [.034, .212, .335], n: .022 }, ear: [.325, .15, -.03, .086], blush: [.205, .2] };
const BOY = { who: "boy", male: 1, skin: BSKIN, eye: [.153, .074, .28], eyeW: .188, eyeH: .148, iris: .056, lash: .023, wing: 0, browW: .031, bw: .19, brow: [-.085, -.113, -.123, -.118, -.104], lipW: .0125, red: 0, mouth: [.338, .335, .07],
  nose: { b: [0, .075, .335], d: [0, .13, .362], t: [0, .194, .412], u: [0, .222, .355], w: [.034, .208, .34], n: .02 }, ear: [.338, .15, -.02, .096], blush: [.215, .215] };
const BABY = { who: "baby", male: 0, bald: 1, skin: NSKIN, eye: [.168, .1, .28], eyeW: .165, eyeH: .125, iris: .054, lash: .019, wing: 0, browW: .015, bw: .12, brow: [-.108, -.125, -.13, -.126, -.116], lipW: .0125, red: 0, mouth: [.318, .33, .066],
  nInk: .7, nose: { b: [0, .14, .338], d: [0, .17, .35], t: [0, .206, .388], u: [0, .228, .35], w: [.028, .216, .34], n: .016 }, ear: [.39, .14, -.08, .08], blush: [.235, .235] };

function colours(o, who) {
  const jak = who === "jakob", anna = who === "anna", fr = clamp(o.frost ?? 0), ro = clamp(o.rosy ?? 0), cold = jak ? 1.6 * fr : anna ? .55 * fr : 0, m = (a, b, f) => cold > 0 ? mix(a, b, Math.min(1, cold * f)) : a;
  const S = anna ? [mix(M.pale, M.skin, ro), mix(M.paleS, M.skinS, ro), mix(M.paleL, M.skinL, ro)] : [M.skin, M.skinS, M.skinL];
  const H = anna ? [M.ahair, M.ahairS, M.ahairL] : who === "baby" ? [mix(M.ahair, M.skinL, .25), M.ahairS, M.ahairL] : [M.jhair, M.jhairS, M.jhairL], wet = clamp(Math.max(o.wet ?? 0, o.melt ? sm(1, .7, fr) * (1 - sm(.22, 0, fr) * .55) : 0));
  return { fr, ro, wet, skin: m(S[0], E.frost, .3), skinS: m(S[1], E.frostD, .34), skinL: m(S[2], E.frostL, .3), lip: anna ? mix(mix(mix(M.lip, M.paleS, .55), M.lip, ro), E.frostD, .45 * fr) : jak ? mix(mix(M.lip, M.skinL, .34), E.frostD, .35 * fr) : M.lip, blush: M.blush, red: anna ? mix(mix(M.qplum, M.paleS, .3), M.red, ro) : mix(M.red, M.skinS, .25),
    white: M.white, iris: anna ? mix(M.irisA, M.paleS, .15) : who === "baby" ? mix(M.irisA, M.iris, .25) : M.iris, hair: H[0], hairS: mix(H[1], E.ink, wet * .25), hairL: H[2], brow: anna ? mix(M.ahairS, E.ink, .42) : who === "baby" ? mix(M.ahairS, M.skinS, .4) : mix(M.jhairS, E.ink, .5), ice: mix(E.frost, M.jhair, .06), iceS: mix(E.frostD, M.jhairS, .2) };
}

export const headSkin = (who, o = {}) => { const c = colours(o, who); return { f: c.skin, s: c.skinS, l: c.skinL }; };

// ---------- the face all four share ----------
function face(G, C, X, o, col, shadow) {
  const { k, a, s, P, R, lw, ca, sa } = G, at = {}, talk = clamp(o.talk ?? 0), mo = X.mo + talk * (C.bald ? .05 : .06), prof = sm(55, 88, a), sk = keyed(YK, C.skin, a).map((p) => [...p]), FZ = .27, ink = E.ink;
  const jd = mo * .42; [[8, .5], [9, .85], [10, 1], [11, .8], [12, .4], [13, .15]].forEach(([i, w]) => { sk[i][1] += jd * w; });
  const nz = sm(62, 80, a) * (1 - sm(100, 112, a)); sk[7][0] -= mo * .5 * nz; sk[7][1] += mo * .4 * nz;
  if (X.puff) { const w = .02 * X.puff; for (const i of [13, 14, 15]) sk[i][0] -= w; for (const i of [5, 6, 7]) sk[i][0] += w * (1 - nz); }
  const pil = clamp(o.pillow ?? 0), low = (o.pillowSide ?? (Math.sin(G.roll * D2R) <= 0 ? -1 : 1)) * s; if (pil) { const w = .024 * pil; if (low < 0) { sk[12][0] += w * .4; sk[13][0] += w; sk[14][0] += w * 1.1; sk[15][0] += w * .8; sk[11][1] += w * .3; } else { sk[4][0] -= w * .7; sk[5][0] -= w; sk[6][0] -= w * .9; sk[7][0] -= w * .4; } }
  const skP = sk.map((p, i) => P(p, SKZ[i])), d = curve(skP, []), id = uid("f"), n0 = C.bald ? sm(20, 60, a) : sm(4, 26, a); let inn = shadow ?? "", ft = "";
  const shw = C.bald ? .6 : 1; for (const [E1, sg, wd, op] of [[[18, 17, 16, 15, 14, 13, 12, 11], 1, lerp(.42, 1, sm(0, 26, a)), .5], [[2, 3, 4, 5, 6, 7, 8, 9], -1, .42, .5 * (1 - sm(4, 30, a))]]) if (op > .03) inn += fillP(curve(E1.map((i) => skP[i]).concat(E1.slice().reverse().map((i, j) => P([sk[i][0] + sg * [.03, .036, .046, .052, .05, .042, .032, .016][j] * wd * shw, sk[i][1] - [0, .02, .02, .015, .01, 0, 0, 0][j]], SKZ[i]))), [0, 7, 8, 15]), col.skinS, op);   // the sides turned from the light: hard-edged
  // where things sit
  const [ex, ey, ez] = C.eye, wn = kv(MEN.near, a)[0], wf = kv(MEN.far, a)[0], ww = C.eyeW, edge = lerp(sk[3][0], sk[4][0], .6), xe = (sd) => { const x = sd * ex * ca + (ez - .04) * sa, w = ww * (sd < 0 ? wn : wf); return sd > 0 ? Math.min(x, edge - w * .5 - .01) : x; };
  const near = [xe(-1), ey, ww * wn], far = [xe(1), ey, ww * wf], chn = [near[0] - .055 * (1 - prof * .6), C.blush[1]], chf = [Math.min(far[0] + .045, edge - .02), C.blush[1]];
  const wsc = (w) => clamp(w / .17, .25, 1), warm = o.melt ? 1 - col.fr : 1;
  for (const [c, w] of [[chn, 1 - sm(95, 112, a)], [chf, 1 - sm(30, 62, a)]]) { const v = w * (X.bl + (C.who === "anna" ? .3 * col.ro : 0) + (o.melt ? .5 * (1 - col.fr) : 0)) * (C.who === "anna" ? lerp(.45, 1, col.ro) : 1) * (1 - .8 * col.fr) * warm; if (v > .03) inn += fillP(curve(oval(...P(c, FZ), .092 * k * (c === chf ? 1 - .5 * sm(0, 50, a) : 1), .055 * k, G.roll * D2R)), col.blush, .32 * Math.min(1.3, v)); }
  if (C.who === "anna" && !G.small) for (const [x, y, r] of [[-.075, -.012, 1], [-.032, .012, 1.1], [.012, -.014, .9], [-.052, .036, .85], [.044, .014, .95]]) for (const sd of [-1, 1]) { const vis = sd < 0 ? 1 - sm(92, 104, a) : 1 - sm(20, 52, a); if (vis < .05) continue; const c = sd < 0 ? chn : chf, p = P([c[0] + (sd < 0 ? -x : x) * (sd > 0 ? 1 - .4 * sm(0, 50, a) : 1), c[1] - .045 + y], FZ); inn += fillP(curve(oval(...p, .0072 * r * k, .0062 * r * k)), mix(M.skinS, M.ahairS, .45), .75 * vis * (1 - .6 * col.fr)); }
  if (C.who === "anna" && col.fr > 0) inn += iceFace(G, o, col, sk);
  // the nose: a skin shape of its own, so it can stand out over the far cheek and the outline
  const N = C.nose, nv = a < 112 ? 1 : 0, mirX = s; let ns = ""; if (nv) {
    const lw = G.lw * (C.nInk ?? 1), w = N.w, W = R([-w[0], w[1], w[2]]), B = R(N.b), D = R(N.d), T = R(N.t), T2 = R([0, N.t[1] + .026, N.t[2] - .012]), U = R(N.u), i0 = R([-.045, N.b[1] + .03, N.b[2] - .05]), e = sm(5, 26, a), pw = lerp(.6, 1, sm(45, 78, a)), F = R([w[0], w[1], w[2]]);
    if (a > 20) ns += fillP(curve([B, D, T, T2, U, W, i0], [0, 5, 6]), col.skin);
    const lx = mirX, sh = (1 - sm(22, 48, lx > 0 ? a : a * .6)) * .55; if (sh > .04) ns += fillP(curve([R([lx * .012, N.b[1] + .05, N.d[2] - .035]), R([lx * N.n * .75, lerp(N.d[1], N.t[1], .5), N.d[2] - .01]), R([lx * w[0] * 1.02, w[1] - .012, w[2]]), R([lx * .012, N.u[1] - .003, N.u[2] + .012]), R([lx * .006, lerp(N.d[1], N.t[1], .6), N.t[2] - .012])], [0, 2, 3]), col.skinS, sh);
    if (N.n > .03 && a < 60) ns += fillP(curve(oval(...R([-lx * .006, N.t[1] - .012, N.t[2]]), .008 * k, .012 * k, G.roll * D2R)), col.skinL, .8);
    // under the nose
    const bs = [[-w[0] * .72, w[1] + .016, w[2] + .022], [-w[0] * .3, N.u[1] - .004, N.u[2] + .008], [w[0] * .12, N.u[1], N.u[2] + .008], [w[0] * .72, w[1] + .016, w[2] + .022]].map(R), f0 = 1 - sm(16, 44, a);
    ns += brush(bs, [.2, .75, .8, lerp(.1, .4, f0)].map((v) => v * lw * .72), ink) + brush([R([-w[0] * .72, w[1] + .017, w[2] + .02]), R([-w[0] * 1.1, w[1] + .004, w[2] - .012]), R([-w[0] * 1.02, w[1] - .03, w[2] - .01])], [.3, .62, .1].map((v) => v * lw * .85), ink) + (f0 > .05 ? brush([R([w[0] * .72, w[1] + .017, w[2] + .02]), R([w[0] * 1.1, w[1] + .004, w[2] - .012]), R([w[0] * 1.02, w[1] - .03, w[2] - .01])], [.3, .62, .1].map((v) => v * lw * .85 * f0), ink) : "");
    if (e > .04) ns += brush([R([0, lerp(N.b[1], N.d[1], .2), lerp(N.b[2], N.d[2], .2)]), D, R([0, lerp(N.d[1], N.t[1], .62), lerp(N.d[2], N.t[2], .55)]), T, T2, U], [lerp(.05, .7, prof), lerp(.55, 1, prof), .9, 1, .9, .35].map((v) => v * lw * pw * e), ink);
  }
  // eyes, brows
  const eyes = [[near, -1, C.bw * kv(MEN.bn, a)[0]], [far, 1, C.bw * kv(MEN.bf, a)[0]]].map(([c, sd, bw]) => ({ c, sd, bw, on: c[2] > .045, pt: (u, v) => P([c[0] + sd * u * c[2], c[1] + v], FZ) }));
  for (const e of eyes) if (e.on) ft += eye(G, C, X, e, o, col, wsc(e.c[2]), at);
  const mx = a > 60 ? lerp(X3(G, C.mouth), sk[7][0], prof) : X3(G, C.mouth), mw = C.mouth[2], m = [mx, C.mouth[0], mw * kv([[0, 1], [35, 1.02], [60, .95], [90, 1.2], [108, .3], [114, 0], [180, 0]], a)[0], mw * kv([[0, 1], [35, .66], [60, .36], [84, 0], [180, 0]], a)[0]], mth = a < 112 ? mouth(G, C, X, { m }, mo, talk, col) : "";
  if (nz > .1 && !C.beardOn) { const c7 = P([sk[7][0] - .05, sk[7][1]], .2), li = .5 * nz; inn += fillP(curve([P([lerp(sk[5][0], sk[6][0], .45), lerp(sk[5][1], sk[6][1], .55)], .12), P([sk[6][0] + .04, sk[6][1]], .12), P([sk[7][0] + .03, sk[7][1]], .12), c7], [0, 1, 2, 3]), col.lip, li) + fillP(curve([P([sk[7][0] + .03, sk[7][1]], .12), P([sk[8][0] + .04, sk[8][1]], .12), P([lerp(sk[8][0], sk[9][0], .3), lerp(sk[8][1], sk[9][1], .3)], .12), P([sk[8][0] - .035, sk[8][1] + .004], .2), c7], [0, 1, 2, 4]), col.lip, li * 1.15); }
  const bd = C.beardOn && o.beard !== false ? beard(G, C, o, col, sk, mo, m) : null;
  let svg = `<clipPath id="${id}"><path d="${d}"/></clipPath>` + (bd?.under ?? "") + fillP(d, col.skin) + `<g clip-path="url(#${id})">${inn}${bd?.fill ?? ""}${ft}${a > 75 ? mth : ""}</g>`;
  const wd = skP.map((_, i) => lw * (C.bald ? 1 : i <= 10 ? 1 : i < 14 ? 1.05 : i === 14 ? lerp(1, .85, n0) : lerp(.9, i === 15 ? .35 : 0, n0))); svg += C.bald ? line(d, lw) : brush(skP.slice(1), wd.slice(1), ink);
  svg += (bd?.edge ?? "") + (a <= 75 ? mth : "") + ns;
  for (const e of eyes) if (e.bw > .04) svg += brow(G, C, X, e, o, col);
  if ((o.sweat ?? 0) > .05 && !G.small) for (const [i, x, y, q] of [[0, -.09, -.17, 0], [1, .07, -.2, .37], [2, -.2, .15, .7]]) { const v = ((o.t ?? 0) * .22 + q) % 1, r = .016 * k * clamp(o.sweat) * sm(0, .15, v) * (1 - sm(.85, 1, v)); if (r < 1 || a > 95) continue; const p = P([near[0] + .07 + x * (i === 1 ? 1.2 : 1), y + .07 * v], FZ); svg += fillP(curve([[p[0], p[1] - r * 2], [p[0] + r, p[1] + r * .2], [p[0], p[1] + r * 1.1], [p[0] - r, p[1] + r * .2]], [0]), E.tear) + line(curve([[p[0], p[1] - r * 2], [p[0] + r, p[1] + r * .2], [p[0], p[1] + r * 1.1], [p[0] - r, p[1] + r * .2]], [0]), Math.max(1.2, .006 * k), mix(col.skinS, ink, .3)); }
  if ((o.tears ?? 0) > 0) for (const e of eyes) if (e.on && (e.sd < 0 || o.tearSide === "both")) svg += tear(G, C, e, o.tears * (e.sd < 0 ? 1 : .82), o, col);
  at.mouth = P([m[0], m[1]], FZ); const side = (n, f) => s > 0 ? [f, n] : [n, f];
  [at.eyeL, at.eyeR] = side(P(near, FZ), P([X3(G, [0, 0, .27]) + ex * ca, ey], FZ)); [at.cheekL, at.cheekR] = side(P(chn, FZ), P(chf, .2)); [at.jawL, at.jawR] = side(skP[13], skP[8]); at.chin = skP[10]; at.noseTip = R(N.t);
  return { svg, skP, sk, at };
}
const X3 = (G, m) => (m[1] - .04) * G.sa;
function eye(G, C, X, e, o, col, sq, at) {
  const { k, a, s } = G, { pt, sd } = e, h = C.eyeH * (1 - .14 * sm(50, 90, a)), op = X.open, up = h * .56 * op, lo = h * .44 * (1 - X.low) * clamp(op * 3), B = clamp(o.blink ?? 0), shut = Math.max(B, 1 - clamp(op / .22)), tom = C.male, ice = C.who === "jakob" ? col.fr : C.who === "anna" ? sm(.62, .85, col.fr) : 0;
  const base = (u) => (tom ? .009 : 0) * -u * 1.6 * (1 - sm(50, 90, a) * 1.6), bow = lerp(X.arc, -.35, B * clamp(op / .22)), meet = (u) => base(u) + (bow > 0 ? .006 : .022) - bow * .1 * .4 * (1 - 4 * u * u);
  const U = tom ? [[-.5, .02], [-.42, -.72], [-.14, -1], [.16, -.82], [.36, -.42], [.5, .04]] : [[-.5, .1], [-.4, -.68], [-.1, -1.02], [.2, -.94], [.42, -.5], [.5, .06]], L = tom ? [[.5, .04], [.28, .66], [-.02, 1], [-.32, .82], [-.5, .02]] : [[.5, .06], [.34, .74], [.02, 1.04], [-.32, .8], [-.5, .1]];
  const Up = U.map(([u, v]) => pt(u, lerp(base(u) + v * up, meet(u), shut))), Lo = L.map(([u, v]) => pt(u, lerp(base(u) + v * lo, meet(u) + .001, shut))); let r = "";
  if (sd < 0) at.lash = Lo[2];
  const ill = C.who === "anna" ? .85 * (1 - col.ro) : 0, red = clamp((o.redEyes ?? C.red) * .9 + ill + X.red * .4) * (1 - .5 * col.fr); if (red > .03) {   // tired rims: one hard crescent under the lid, a thin darker line in it
    const V = L.map(([u, v]) => [u, lerp(base(u) + v * lo, meet(u), shut)]), D1 = V.map(([u, v]) => pt(u * 1.1, v)), D2 = V.slice().reverse().map(([u, v]) => pt(u * 1.12, v + (.045 + .018 * red) * (1 - 3.2 * u * u) + .004)); r += fillP(curve([...D1, ...D2], [0, 4, 5, 9]), col.red, .16 + .34 * red) + (G.small ? "" : brush([1, 2, 3].map((i) => pt(V[i][0], V[i][1] + .034)), [.002, .007, .002].map((v) => v * k), mix(col.red, E.ink, .3), .3 + .4 * red)); }
  if (shut < .96) {
    const D = curve([...Up, ...Lo.slice(1, -1)], [0, 5]), id = uid("e"), ir = C.iris * X.iris, w = e.c[2], fw = (tom ? .42 : .3) * sm(16, 50, a);
    const lx = clamp(((o.look?.[0] ?? 0) + X.lx * (o.look ? .4 : 1)) * s * sd + (sd < 0 ? -fw : fw * .6), -1, 1), ly = clamp((o.look?.[1] ?? 0) + X.ly * (o.look ? .4 : 1), -1, 1);
    const ic = pt(lx * (.5 - ir * .75 * sq / w), -h * .02 + ly * h * .3 + (op < 1 ? (1 - op) * h * .16 : 0)), sqi = lerp(1, sq, .75) * (1 - .22 * sm(30, 60, a)), rx = ir * k * sqi, ry = ir * k * 1.08, rot = G.roll * D2R;
    r += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, col.white) + `<g clip-path="url(#${id})">`
      + fillP(curve(oval(...ic, rx + .006 * k, ry + .006 * k, rot)), mix(col.iris, E.ink, .62)) + fillP(curve(oval(...ic, rx, ry, rot)), col.iris) + (G.small ? "" : fillP(curve(oval(ic[0] - G.sr * ry * .42, ic[1] + G.cr * ry * .42, rx * .62, ry * .4, rot)), mix(col.iris, M.white, .32), .8)) + fillP(curve(oval(...ic, rx * .5, ry * .52, rot)), E.ink)
      + fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => pt(u, lerp(base(u) + v * up * .74, meet(u), shut)))), [0, 5, 6, 11]), col.skinS, .55)
      + fillP(curve(oval(ic[0] + rx * .36, ic[1] - ry * .4, (tom ? .0105 : .014) * k, (tom ? .0125 : .016) * k)), E.glint);
    const fillW = clamp(o.fill ?? (X.wet > .9 ? .35 : 0)); if (fillW > .02) { const y1 = lo - fillW * .055, wv = (u) => .004 * Math.sin(u * 9 + (o.t ?? 0) * 3); r += fillP(curve([[-.6, y1 + .01], [-.3, y1 + wv(-.3)], [0, y1 + .004 + wv(0)], [.3, y1 + wv(.3)], [.6, y1 + .01], [.6, lo + .05], [-.6, lo + .05]].map(([u, v]) => pt(u, base(u) + v)), [0, 4, 5, 6]), E.tear, .72) + brush([-.36, -.1, .16, .36].map((u) => pt(u, base(u) + y1 + .003 + wv(u))), [.001, .007, .006, .001].map((v) => v * k), E.glint); }
    r += `</g>` + brush(Lo, [.004, .009, .01, .008, .003].map((v) => v * k), mix(E.ink, col.skinS, .12));
    if (X.wet > .1) r += brush([Lo[1], Lo[2], Lo[3]].map(([x, y]) => [x, y - .006 * k]), [.001, .009, .001].map((v) => v * k * Math.min(1.2, X.wet)), E.glint, .9);
  }
  const W = C.lash * k * lerp(1, .86, shut), wg = C.wing, y5 = lerp(base(.5) + U[5][1] * up, meet(.5), shut), lid = [...Up.slice(0, 5), pt(.5, y5), pt(.5 + .1 * wg, y5 - .02 * wg)];
  r += brush(lid, (shut > .5 ? [1.0, 1.2, 1.1, .95, .7, .45, .08] : [.55, 1, 1.12, 1, .85, .6, .08]).map((v) => v * W), E.ink);
  if (op > .45 && shut < .6 && !G.small) r += brush(U.slice(1, 5).map(([u, v]) => pt(u * .94, base(u) + v * up - .028)), [.001, .007, .007, .001].map((v) => v * k * (1 - shut)), mix(col.skinS, E.ink, .3));
  if (C.wing && !G.small) for (const [u, dx, dy] of [[.36, .1, -.022], [.47, .12, -.006]]) { const j = u > .4 ? 5 : 4, p0 = lid[j], w = [.011, .008, .001].map((v) => v * k); const q = [(pt(u + dx, 0)[0] - pt(u, 0)[0]), (pt(u + dx, 0)[1] - pt(u, 0)[1])], dn = shut > .5 ? .024 : dy, z = [pt(0, dn)[0] - pt(0, 0)[0], pt(0, dn)[1] - pt(0, 0)[1]]; r += brush([p0, [p0[0] + q[0] * .55 + z[0] * .4, p0[1] + q[1] * .55 + z[1] * .4], [p0[0] + q[0] + z[0], p0[1] + q[1] + z[1]]], w, E.ink); }   // two lashes at the outer corner
  if (ice > .05) { r += brush(lid.slice(1, 6).map(([x, y]) => [x + G.sr * .009 * k, y - G.cr * .009 * k]), [.2, .8, .9, .8, .2].map((v) => v * .011 * k * ice), E.frostL); for (const [j, u, dx, l] of [[1, -.4, -.05, .03], [2, -.1, -.01, .038], [3, .2, .06, .04], [4, .42, .12, .036], [5, .5, .16, .026]]) { const p = lid[j], a1 = pt(u, 0), b1 = pt(u + dx, shut > .5 ? l * .9 : -l), g = ice; r += brush([p, [p[0] + (b1[0] - a1[0]) * g, p[1] + (b1[1] - a1[1]) * g]], [.012 * k * g, .1], E.frostL); } }   // white lashes
  if (X.crow > .1) for (const q of [-.018, .02]) r += brush([pt(.56, .012 + q * .3), pt(.66, .008 + q * 1.1), pt(.74, q * 1.9)], [.003, .0075, .001].map((v) => v * k * X.crow), mix(col.skinS, E.ink, .4));
  return r;
}
function brow(G, C, X, e, o, col) {
  const { k } = G, B = clamp(o.blink ?? 0), up = (X.open > 1 ? (X.open - 1) * .06 : 0) - B * .006, sk = X.skew * (e.sd * G.s < 0 ? -.006 : .026), pf = 1 - .35 * sm(36, 80, G.a), bi = X.bi * pf, bo = X.bo * pf, sad = Math.max(0, bi - bo) * .16, D = [bo, bo * .75 + X.ba * .6 - sad * .3, X.ba + (bi + bo) * .5 - sad * .6, bi * .75 + X.ba * .5 - sad * .4, bi], U = [.54, .27, 0, -.27, -.5];
  const p = U.map((u, i) => G.P([e.c[0] + e.sd * (u * e.bw - X.kn * i / 4), e.c[1] + C.brow[i] - D[i] - up - sk * (i < 4 ? 1 : .5)], .27)), W = [.1, .72, 1, .98, .4].map((v) => v * C.browW * k * (e.sd > 0 ? sm(.03, .1, e.bw) : 1)); let r = brush(p, W, col.brow);
  const ice = C.who === "jakob" ? sm(.1, .7, col.fr) : C.who === "anna" ? sm(.7, .95, col.fr) : 0; if (ice > .04) { r += brush(p.map(([x, y]) => [x + G.sr * .006 * k, y - G.cr * .006 * k]), W.map((v) => v * .8 * ice), E.frost); for (let i = 0; i < 4; i++) { const q = p[i], n = p[i + 1], m = [(q[0] + n[0]) / 2, (q[1] + n[1]) / 2], l = (.022 + .018 * hash(i + 3)) * k * ice, t = (i - 1.5) * .3 * -e.sd * G.s + G.roll * D2R; r += brush([m, [m[0] + Math.sin(t) * l * 1.3, m[1] - Math.cos(t) * l * 1.3]], [.012 * k * ice, .1], E.frostL); } }
  return r;
}
function mouth(G, C, X, f, mo, talk, col) {
  const { k, lw, P } = G, [cx, cy, hn, hf] = f.m, wd = X.mw * lerp(1, .82, talk * (1 - X.mr)) * lerp(1, .78, X.mr * clamp(mo * 14)), F = ([u, y]) => P([cx + u * (u < 0 ? hn : hf) * wd, y], .28), N = 9, up = [], lo = [], ink = mix(E.ink, col.lip, .14);
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, arc = 1 - u * u, y = cy + X.ms * .02 * (arc * 1.5 - 1) * (1 - X.mx * u * G.s), b = Math.sqrt(arc); up.push([u, y - mo * b * lerp(.42, .55, X.mr) * (X.ms > .6 ? .35 : 1)]); lo.push([u, y + mo * b * (X.ms > .6 ? 1.25 : .95)]); }
  const Pu = up.map(F), Pl = lo.map(F), { cr, sr } = G; let r = "";
  const lipT = (C.beardOn ? .031 : .021) * (1 - .45 * X.press) * k, lp = Pl.slice(2, 7); if (G.a < 66) { r += fillP(curve([...lp, ...lp.slice(1, -1).reverse().map(([x, y], i) => { const q = lipT * (1 - ((i - 1) / 2) ** 2 * .35); return [x - sr * q, y + cr * q]; })], [0, 4]), col.lip, C.beardOn ? 1 : .6);
    if (C.who === "anna") { const uq = Pu.slice(1, 8); r += fillP(curve([...uq, ...uq.slice(1, -1).reverse().map(([x, y], i) => { const q = -.0165 * k * (1 - .4 * X.press) * [.45, .95, .72, .95, .45][i]; return [x - sr * q, y + cr * q]; })], [0, 6]), col.lip, .55); } }
  if (mo > .004) {
    const D = curve([...Pu, ...Pl.slice(1, -1).reverse()], [0, N - 1]), id = uid("m"), tg = F([-.15, cy + mo * (X.ms > .6 ? 1.35 : 1.05)]);
    r += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, mix(E.ink, M.lip, .16)) + (mo > .026 ? `<g clip-path="url(#${id})">${fillP(curve(oval(...tg, Math.max(.02, (hn + hf) * wd * .42) * k, mo * .55 * k, G.roll * D2R)), mix(M.lip, M.red, .3), sm(.026, .04, mo))}</g>` : "") + line(D, Math.max(2, lw * .55), E.ink);
  } else r += brush(Pu, [.25, .65, .9, 1, 1, 1, .9, .65, .25].map((v) => v * C.lipW * k * (C.beardOn ? 1.4 : 1)), ink);
  if (X.ms > .5) for (const i of [0, N - 1]) { if (i && G.a > 42) continue; const d = i ? 1 : -1, c = up[i], q = .016; r += brush([[c[0] - d * .03, c[1] + .008], [c[0] + d * .1, c[1] - .004], [c[0] + d * .12, c[1] - q]].map(F), [.002, .009, .001].map((v) => v * k * sm(.5, 1, X.ms)), ink); }
  return r;
}
function tear(G, C, e, u, o, col) {
  if (u <= .02) return ""; const { k, P, a } = G, X0 = e.c[0] - e.sd * .1 * e.c[2], y0 = e.c[1] + C.eyeH * .38 + .022, run = sm(.15, 1, u), prof = sm(36, 80, a) * (e.sd < 0 ? 1 : 0);
  const path = (v) => P([X0 + e.sd * lerp(.02, -.02, prof) * Math.sin(v * 2.6) + .03 * prof * v - e.sd * .012 * v, y0 + v * (C.beardOn ? .15 : .24)], .27), r = .026 * k * sm(0, .25, u), p = path(run), edge = mix(col.skinS, E.ink, .25), tl = mix(E.tear, E.glint, .6); let s = "";
  if (run > .05) { const T = [0, .33, .66, 1].map((q) => path(run * q)); s += brush(T, [.012, .017, .02, .03].map((v) => v * k + Math.max(1.5, .008 * k)), edge, .7) + brush(T, [.012, .017, .02, .03].map((v) => v * k), E.tear); }
  return s + `<path d="${curve([[p[0], p[1] - r * 2], [p[0] + r * .95, p[1] + r * .15], [p[0], p[1] + r * 1.15], [p[0] - r * .95, p[1] + r * .15]], [0])}" fill="${E.tear}" stroke="${edge}" stroke-width="${R1(Math.max(1.2, .009 * k))}"/>` + brush([[p[0] - r * .45, p[1] - r * .3], [p[0] - r * .5, p[1] + r * .3], [p[0] - r * .1, p[1] + r * .75]], [.1, r * .34, .1], tl);
}
function ears(G, C, col) {   // both ears, each at its own place on the skull; from behind only the shell
  const { k, lw, a } = G, [ex, ey, ez, ry] = C.ear; const P2 = { 1: "", "-1": "" }, at = {};
  for (const sd of [1, -1]) { let r = "";
    const c = [ex * G.ca * sd + (ez - .04) * G.sa, ey], dep = G.Z([sd * ex * G.s, ey, ez]), rx = sd < 0 ? kv([[0, .05], [35, .068], [90, .08], [135, .06], [180, .048]], a)[0] : a < 90 ? kv([[0, .05], [14, .02], [90, 0]], a)[0] : kv([[90, 0], [160, .02], [180, .048]], a)[0]; at[sd] = G.P(c, ez);
    if (sd > 0 && rx < .022) continue; const out = a < 90 ? sd : sd, q = (u, v) => G.P([c[0] + (sd < 0 ? u : -u) * rx * (a > 110 ? 1 : 1), c[1] + v * ry], ez - .04), O = [[.72, -.72], [.2, -1.02], [-.5, -.86], [-.98, -.25], [-.92, .35], [-.5, .85], [.1, 1.05], [.62, .92]].map((p) => q(...p)); void dep; void out;
    r += fillP(curve([...O, q(.9, .1)], []), mix(col.skin, col.skinS, sd > 0 ? .25 : .1)) + line(curve(O, [], false), lw * .9);
    if (rx > .035 && a < 125 && !G.small) r += fillP(curve([[-.05, -.5], [.45, -.5], [.6, 0], [.1, .5]].map((p) => q(-p[0] * .9, p[1])), []), col.skinS, .6) + brush([[-.05, -.52], [.32, -.6], [.52, -.3], [.42, .02], [.12, .28], [.02, .58]].map((p) => q(-p[0], p[1])), [.003, .011, .0125, .011, .008, .002].map((v) => v * k), E.ink);
    else if (a >= 125) r += brush([[-.45, -.6], [-.6, 0], [-.35, .55]].map((p) => q(...p)), [.002, .009, .002].map((v) => v * k), mix(col.skinS, E.ink, .5));
    P2[sd] = r; }
  return { svg: P2[1] + P2[-1], farSvg: P2[1], nearSvg: P2[-1], near: at[-1], far: at[1] };
}
function finish(o, C, G, back, front, at) {
  const { k, a } = G; if (!G.crown && a > 100 && at.mouth) { const h = {}, u = sm(100, 150, a); hiddenAt(G, C, h); for (const n of Object.keys(h)) if (at[n]) at[n] = [lerp(at[n][0], h[n][0], u), lerp(at[n][1], h[n][1], u)]; } at.neckTop = G.P([lerp(0, -.1, sm(0, 45, a)) * (1 - sm(100, 180, a)), .4], -.02);
  logHead({ owner: o.owner ?? C.who, head: [o.x, o.y], rot: G.roll, headH: k, headW: .85 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: [at.neckTop[0] - Math.sin(G.roll * D2R * .5) * .4 * k, at.neckTop[1] + Math.cos(G.roll * D2R * .5) * .4 * k], k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  const r = {}; for (const n of ["crown", "chin", "mouth", "eyeL", "eyeR", "earL", "earR", "cheekL", "cheekR", "jawL", "jawR", "neckTop", "lash", "noseTip", "plaitTie"]) r[n] = at[n]; return { back, front, at: r };
}

// ---------- JAKOB'S BEARD: one shape from ear to ear, jagged with hair tips, cut by the skin's outline; small tufts break the outline below ----------
function beard(G, C, o, col, sk, mo, m) {
  const { k, P, R, Z, s, lw, a } = G, bc = mix(col.hair, col.hairL, .16), bs = mix(col.hairS, col.hair, .15), fr = o.melt ? sm(.15, .9, col.fr) : col.fr, edgeX = sk[5][0] + .06;
  const T = [[-.312, .02, .03], [-.302, .1, .07], [-.284, .17, .13], [-.25, .222, .2], [-.196, .262, .262], [-.135, .27, .305], [-.082, .268, .338], [-.04, .262, .356], [0, .272, .362]], all = [...T, ...T.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z])], N = all.length;
  const F = (p) => { const z = G.Z([p[0] * s, p[1], p[2]]), X = G.X(p), f = p[0] > 0 ? sm(.1, -.06, z) : 0; return P([lerp(X, Math.max(edgeX, X), f), p[1]], p[2] - .04); }, tips = [], up = [];
  all.forEach((p, i) => { up.push(F(p)); if (i < N - 1 && i !== 7 && i !== 8) { if (![1, 3, 4, 5, 10, 11, 12, 14].includes(i)) return; const q = all[i + 1], u = i < 8 ? .5 : .5, l = .012 + .02 * hash(i * 3.1); tips.push(up.length); up.push(F([lerp(p[0], q[0], u), lerp(p[1], q[1], u) - l, lerp(p[2], q[2], u)])); up.push(F([lerp(p[0], q[0], i < 8 ? .72 : .28), lerp(p[1], q[1], i < 8 ? .72 : .28) + .002, lerp(p[2], q[2], .6)])); } });
  const bot = [[.7, .15], [.6, .75], [-.6, .75], [-.75, .15]].map((p) => P(p, .1)), n = up.length, xs = m[0];
  let fill = fillP(curve([...up, ...bot], [0, ...tips, n - 1, n, n + 1, n + 2, n + 3]), bc);
  // the dark side of it, and the hollow under the lip
  for (const [sg, op] of [[1, lerp(.45, .75, sm(0, 26, a))], [-1, .45 * (1 - sm(4, 30, a))]]) if (op > .03) fill += fillP(curve([[-.4, sg > 0 ? .06 : .21], [-.272, sg > 0 ? .17 : .225], [-.225, .285], [-.165, .345], [-.07, .425], [.0, .455], [.0, .58], [-.4, .56]].map(([x, y]) => P([sg * (sg > 0 ? (x + .3) * lerp(1, .9, sm(0, 60, a)) - .01 + sk[14][0] + (x > -.01 ? .1 * sm(0, 26, a) : 0) : x + .02), y], .08)), [0, 6, 7]), bs, op);
  const dy = mo * .9; fill += fillP(curve([[-.055, .385], [0, .378], [.055, .385], [.03, .41], [0, .418], [-.03, .41]].map(([x, y]) => P([xs + x * lerp(1, .5, sm(40, 80, a)) * (a > 70 ? 1.2 : 1), y + dy], .26)), [0, 2]), bs, .9);
  // hair strokes, combed down to the chin
  if (!G.small) for (const [x, y, dx, dyy, w, c] of [[-.24, .26, .02, .075, .011, 1], [-.2, .31, .03, .07, .013, 0], [-.15, .33, .02, .075, .012, 1], [-.12, .4, .03, .055, .012, 0], [-.05, .435, .012, .04, .012, 1], [.05, .435, -.012, .04, .012, 0], [.12, .4, -.03, .055, .012, 1], [.15, .33, -.02, .075, .012, 0], [.21, .3, -.03, .07, .012, 0], [-.105, .283, -.03, .03, .012, 0], [.105, .283, .03, .03, .012, 0]]) {
    const q = (u) => { const X = x + dx * u, z = .355 - Math.abs(X) * .62 - Math.max(0, y - .35) * .3; return [X, y + dyy * u + dy * (y > .34 ? .6 : 0), z]; }, v = a < 1 ? 1 : sm(-.02, .06, G.Z([q(.5)[0] * s, y, q(.5)[2]])); if (v < .1) continue; fill += brush([0, .5, 1].map((u) => R(q(u))), [.002, w, .001].map((z) => z * k * v), c ? col.hairL : bs, .95); }
  // frost climbs from the tips
  if (fr > .03) { const L = []; for (let i = 0; i <= 14; i++) { const x = -.42 + i * .06; L.push(P([x, .55 - fr * (.075 + .62 * x * x + (i % 2 ? .05 : 0) + .02 * hash(i))], .1)); } fill += fillP(curve([...L, P([.5, .8], .1), P([-.5, .8], .1)], L.map((_, i) => i).concat(15, 16)), E.frost, .88); for (const [x, y] of [[-.2, .36], [-.12, .41], [-.03, .43], [.09, .41], [.18, .36]]) { const z = .35 - Math.abs(x) * .6; if (G.Z([x * s, y, z]) < .02) continue; fill += brush([R([x, y + .03, z]), R([x * .97, y - .03, z])], [.013 * k * fr, .5], E.frostL); } }
  // tufts over the outline of jaw and chin
  let under = "", edge = ""; const J = [13, 12, 11, 10, 9, 8]; J.forEach((i, j) => { if (a > 60 && i === 8) return; for (const v of [[.3], [.1, .7], [.55], [.15, .72], [.5], [.4]][j]) { const p = [lerp(sk[i][0], sk[i - 1][0], v), lerp(sk[i][1], sk[i - 1][1], v)], q = sk[i - 1], dx = q[0] - sk[i][0], d2 = q[1] - sk[i][1], l = Math.hypot(dx, d2) || 1, nx = -d2 / l, ny = dx / l, L = .014 + .018 * hash(j * 2.7 + v * 5), b = .034 + .014 * hash(j + v * 3), tp = [p[0] + nx * -L * -1 + (0 - p[0]) * .04, p[1] + Math.abs(ny) * L + .006], O = [[p[0] - dx / l * b, p[1] - d2 / l * b], tp, [p[0] + dx / l * b, p[1] + d2 / l * b]].map((z) => P(z, .1)), c = [(O[0][0] + O[2][0]) / 2, (O[0][1] + O[2][1]) / 2], In = [c[0] + (c[0] - O[1][0]) * .9, c[1] + (c[1] - O[1][1]) * .9], tc = fr > .1 ? mix(bc, E.frost, fr * .9) : bc;
    under += line(curve(O, [1], false), lw * 1.8); edge += fillP(curve([O[0], O[1], O[2], In], [0, 1, 2]), tc); } });
  return { fill, under, edge: edge };
}

// ---------- SHORT HAIR (Jakob, the boy): locks that lie on the skull, so it turns through every yaw and shows from above ----------
const HB = { x: .388, y: .43, z: .425, cy: -.072, cz: -.05 };   // the hair ball
const onBall = (x, f, up = 0) => { const q = clamp(x / HB.x, -1, 1), r = Math.sqrt(1 - q * q), a = f * D2R; return [x * (1 + up * .3), HB.cy - HB.y * r * Math.sin(a) * (1 + up), HB.cz + HB.z * r * Math.cos(a) * (1 + up)]; };   // f 0 = forehead, 90 = crown, 180 = back
const SCAP = [
  sym([[0, -.505], [.15, -.49], [.27, -.425], [.355, -.3], [.375, -.14], [.352, .02], [.3, .13], [0, .2]], 14),
  [[.03, -.507], [.17, -.485], [.285, -.405], [.35, -.29], [.345, -.13], [.3, .02], [.2, .13], [0, .27], [-.2, .29], [-.36, .2], [-.43, .03], [-.435, -.16], [-.35, -.35], [-.17, -.475]],
  [[.02, -.507], [.17, -.48], [.28, -.4], [.33, -.3], [.31, -.16], [.24, -.02], [.14, .1], [-.02, .28], [-.22, .32], [-.38, .22], [-.485, .04], [-.495, -.15], [-.4, -.35], [-.2, -.475]],
  [[-.02, -.507], [.13, -.485], [.235, -.42], [.285, -.33], [.25, -.2], [.16, -.06], [.06, .08], [-.06, .29], [-.23, .33], [-.4, .23], [-.515, .04], [-.525, -.15], [-.43, -.35], [-.23, -.475]],
  [[-.03, -.505], [.14, -.485], [.28, -.4], [.365, -.27], [.385, -.1], [.35, .06], [.26, .19], [.06, .31], [-.16, .325], [-.34, .23], [-.455, .05], [-.475, -.14], [-.4, -.34], [-.21, -.475]],
  sym([[0, -.505], [.16, -.485], [.295, -.405], [.38, -.265], [.4, -.09], [.375, .08], [.27, .22], [0, .29]], 14)];
//  hairline (his left half; the other is its mirror): sideburn, temple, corner, middle
const JLINE = [[.306, .12, .04], [.318, .02, .07], [.31, -.07, .13], [.286, -.14, .2], [.228, -.232, .25], [.13, -.27, .295], [.05, -.252, .315]], BLINE = [[.33, .05, .04], [.33, -.03, .08], [.318, -.1, .14], [.288, -.165, .2], [.22, -.22, .26], [.12, -.245, .3], [.04, -.25, .315]];
//  rows of locks: [x at the root, x at the tip, from, to (deg over the top), width, lift]
const ROWS = [];
for (const [r, f0, f1, X, w, up] of [[4, 178, 238, [-.25, -.1, .06, .2], .15, .01], [3, 134, 212, [-.29, -.15, .01, .15, .28], .16, .015], [2, 102, 178, [-.31, -.2, -.06, .08, .19, .31], .15, .022], [1, 72, 128, [-.31, -.21, -.1, .02, .14, .25, .33], .14, .03], [0, 33, 92, [-.29, -.2, -.1, .01, .12, .22, .3], .135, .06]]) X.forEach((x, i) => ROWS.push({ r, x0: x, x1: x * .92 + (r < 2 ? .045 : .015) + .03 * (hash(r * 7 + i) - .5), f0: f0 + 12 * (hash(r * 3.1 + i * 1.7) - .5) + (r === 0 ? Math.abs(x) * 24 : 0), f1: f1 + (r > 1 ? 40 : 22) * (hash(r * 5.3 + i * 2.3) - .5), w: w * (.85 + .3 * hash(i * 4.1 + r)), up, id: r * 10 + i }));
//  the sides sweep back over the ear: [lon, lat] degrees, his left; mirrored
const SIDES = [[[58, 24], [84, 25], [112, 14], [136, 2], .12], [[62, 8], [86, 11], [112, 0], [138, -14], .12], [[104, -6], [122, -14], [138, -26], [150, -38], .1], [[66, -4], [82, 0], [100, -6], [116, -20], .085]];
const lonLat = ([lo, la], q = 1) => { const c = Math.cos(la * D2R); return [Math.sin(lo * D2R) * c * HB.x * q, HB.cy - Math.sin(la * D2R) * HB.y * q, Math.cos(lo * D2R) * c * HB.z * q + HB.cz]; };
const along = (A, u) => { const n = A.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), v = x - i, h = (j, t) => { const g = (m) => Array.isArray(A[0]) ? A[clamp(m, 0, n)][t] : A[clamp(m, 0, n)], p0 = g(j - 1), p1 = g(j), p2 = g(j + 1), p3 = g(j + 2); return .5 * (2 * p1 + (p2 - p0) * v + (2 * p0 - 5 * p1 + 4 * p2 - p3) * v * v + (3 * p1 - p0 - 3 * p2 + p3) * v ** 3); }; return Array.isArray(A[0]) ? A[0].map((_, t) => h(i, t)) : h(i); };
function tapered(G, pts, w, lagp, sh = [.62, .98, 1, .72, 0], rg = [0, 1]) {   // a lock along points of the skull -> { L, R, q, v, vis }; only the part that faces us is drawn, so it slides over the edge of the head and never pops
  const M0 = 16, dep = Array.from({ length: M0 + 1 }, (_, i) => G.Z(along(pts, i / M0)) + .035), N = 5; let a0 = 0, a1 = 1, m = 0, vis = 0; dep.forEach((d) => { vis += sm(0, .16, d) / (M0 + 1); });
  let i0 = dep.findIndex((d) => d > 0); if (i0 < 0) return { vis: 0 }; if (i0 > 0) a0 = (i0 - dep[i0] / (dep[i0] - dep[i0 - 1])) / M0; let i1 = i0; while (i1 < M0 && dep[i1 + 1] > 0) i1++; if (i1 < M0) a1 = (i1 + dep[i1] / (dep[i1] - dep[i1 + 1])) / M0; void m;
  const U = Array.from({ length: N }, (_, i) => lerp(a0, a1, i / (N - 1))), P3 = U.map((u) => along(pts, u)), v = P3.map((p) => sm(-.035, .1, G.Z(p))), q = P3.map((p, i) => { const z = G.Q(p), f = lerp(rg[0], rg[1], U[i]) ** 2; return [z[0] + lagp[0] * f, z[1] + lagp[1] * f]; }), L = [], R = [];
  for (let i = 0; i < N; i++) { const p = q[Math.max(0, i - 1)], n = q[Math.min(N - 1, i + 1)], dx = n[0] - p[0], dy = n[1] - p[1], l = Math.hypot(dx, dy) || 1, h = w * G.k * .5 * Math.max(0, along(sh, U[i])) * v[i] * Math.min(1, l / (.04 * G.k)); L.push([q[i][0] - dy / l * h, q[i][1] + dx / l * h]); R.push([q[i][0] + dy / l * h, q[i][1] - dx / l * h]); }
  return { q, L, R, v, vis };
}
function lockSvg(G, T, c, cs, cl, o = {}) {
  const { k, lw } = G, N = T.L.length, out = [...T.L, ...T.R.slice(0, -1).reverse()]; let r = o.only === "ink" ? "" : fillP(curve(out, [0, N - 1, 2 * N - 2]), c);
  if ((!G.small || o.big) && o.only !== "ink") r += fillP(curve([...T.R, ...T.q.slice(1, -1).reverse().map((p, i) => { const j = N - 2 - i; return [lerp(p[0], T.R[j][0], .1), lerp(p[1], T.R[j][1], .1)]; })], [0, N - 1]), cs, o.shade ?? .8);
  if (cl && !G.small && o.only !== "ink") r += brush(T.q.slice(0, 4).map((p, i) => [lerp(p[0], T.L[i][0], .5), lerp(p[1], T.L[i][1], .5)]), [.1, .02 * k * T.v[1], .017 * k * T.v[2], .1], cl, .9);
  if (o.only === "fill") return r; const w = T.v.map((v, i) => lw * (o.thin ?? 1) * [.28, .6, .68, .58, .3][i] * sm(.25, .8, v)), run = (P) => { let i0 = 0, i1 = N - 1; while (i0 < i1 && w[i0] < .1 * lw) i0++; while (i1 > i0 && w[i1] < .1 * lw && w[i1 - 1] < .12 * lw) i1--; return i1 - i0 < 1 ? "" : brush(P.slice(i0, i1 + 1), w.slice(i0, i1 + 1), E.ink); }; return r + run(T.L) + run(T.R);
}
//  Jakob: long locks. id, points on the skull, width, order (1 = nape, 0 = brow), white 0 none | 1 streak | 2 only under frost. Front ones run from the brow to the whorl on the crown, back ones from the whorl to the neck
const WH = [.02, 114], JLOCKS = [];
for (const [i, lo, mid, end, la] of [[0, 92, 118, 112, -20], [8, 268, 240, 247, -20], [1, 116, 128, 130, -40], [7, 244, 229, 230, -40], [2, 140, 143, 145, -52], [6, 220, 215, 214, -52], [3, 160, 160, 162, -57], [5, 202, 200, 198, -57], [4, 182, 180, 180, -60]]) JLOCKS.push({ pts: [onBall(WH[0] + .05 * Math.sin(lo * D2R), WH[1] + 5 * Math.cos(lo * D2R + Math.PI)), lonLat([lerp(180, lo, .72) + 9, 58]), lonLat([mid + 8, 32], 1.02), lonLat([lerp(mid, end, .6) + 4, -4], 1.02), lonLat([end, la], .99)], w: .215, f: .98 - i * .001 - (i === 5 ? .1 : 0), sh: [.3, .82, 1, .86, .02], white: i === 5 ? 1 : 0, back: 1, id: i });
for (const m of [-1, 1]) JLOCKS.push({ pts: [[45, 33], [74, 43], [106, 37], [134, 14], [154, -18]].map(([a, b]) => { const v = lonLat([a, b], 1.01); return [v[0] * m, v[1], v[2]]; }), w: .175, f: .6, sh: [.55, .95, 1, .8, .02], white: 0, id: 20 + m });
[-.29, -.2, -.1, .01, .12, .22, .3].forEach((x, i) => { const f0 = 33 + 12 * (hash(i * 1.7) - .5) + Math.abs(x) * 24; JLOCKS.push({ pts: [0, .3, .56, .8, 1].map((u) => onBall(lerp(x, WH[0] + (x - WH[0]) * .3, u ** 1.5), lerp(f0, WH[1] + 2, u), .06 * Math.sin(Math.PI * Math.min(1, u * 1.1 + .1)))), w: .135 * (.85 + .3 * hash(i * 4.1)) * 1.06, f: (i === 1 || i === 2 ? 0 : .02 + .002 * i), sh: [.66, 1, 1, .74, .05], white: i === 1 || i === 2 ? 1 : i === 4 ? 2 : 0, id: 10 + i }); });
const partOf = (G, K, ua, ub, lg, nib = [1, 1, 1, .62, .02], k = 1) => tapered(G, [0, .25, .5, .75, 1].map((v) => along(K.pts, lerp(ua, ub, v))), K.w * k, lg, [0, .25, .5, .75, 1].map((v, i) => along(K.sh, lerp(ua, ub, v)) * nib[i]), [ua, ub]);   // a piece of a lock, ending in a point
function longLock(G, K, o, col, lg, st) {   // brown lock + white from its root (streak) + frost on its tip; the ink lies over all of it
  const { k } = G, T = tapered(G, K.pts, K.w, lg, K.sh); if (T.vis < .07) return ""; const W = [E.frost, mix(E.frostD, E.frost, .3), E.frostL], B = [col.hair, col.hairS, col.hairL], tone = (u) => W.map((c, i) => mix(B[i], c, u)), op = { big: 1, shade: K.back ? .7 : .8, only: "fill" }; let r = lockSvg(G, T, col.hair, col.hairS, K.back && K.id % 3 ? null : col.hairL, op);
  const put = (ua, ub, u, nib, k) => { if (ub - ua < .05) return; const P = partOf(G, K, ua, ub, lg, nib, k); if (P.vis > .05) r += lockSvg(G, P, ...tone(u), op); };
  const e = K.white === 1 ? st : K.white === 2 ? sm(.35, 1, o.melt ? col.fr * .9 : col.fr) * .8 : 0;
  if (e > .02) { const E1 = e * (K.back ? .74 : 1.12), g = sm(0, .2, e); for (const [q, u, kw] of [[0, .36, 1], [.09, .7, .86], [.18, 1, .7]]) put(K.back ? 0 : q * .22, Math.min(1, E1 - q * (E1 > 1 ? .3 : 1)), u * g, [K.back ? 1 : .3, K.back ? 1 : .92, 1, lerp(.6, 1, sm(.95, 1.1, E1)), lerp(.02, 1, sm(1, 1.12, E1))], K.back ? kw : lerp(kw, .84 - (1 - kw) * .3, sm(.95, 1.1, E1)) * (K.id === 11 ? .62 : K.id === 14 ? .52 : 1)); if (!K.back && !G.small && K.id === 12) { const P = partOf(G, K, .04, Math.min(1, E1), lg, [.3, .92, 1, .8, .1], 1); if (P.vis > .05) r += brush(P.q.slice(0, 4).map((p, i) => [lerp(p[0], P.R[i][0], .28), lerp(p[1], P.R[i][1], .28)]), [.1, .013 * k * P.v[1], .011 * k * P.v[2], .1], col.hair, g); } }
  const f = K.back || K.id > 15 ? iceOf(o, col, K.f) : 0; if (f > .02) { const b = 1 - .3 * f; put(b, 1, .5 * f, [.15, .8, 1, 1, 1]); put(b + .1 * f, 1, f, [.1, .7, 1, 1, 1]); }
  return r + lockSvg(G, T, "", "", null, { only: "ink", thin: K.back ? .52 : K.f < .1 ? .9 : .6 });
}
const iceOf = (o, col, f) => clamp(col.fr * 3.2 - 2.2 * (o.melt ? 1 - f : f));   // frost on a lock at f 0 (brow) .. 1 (nape); melting starts at the brow
function shortHair(G, o, col, C, seed) {
  const { k, a, s, lw, P, Q, Z } = G, lag = lagOf(o, k), t = o.t ?? 0, br = Math.sin(t * 1.7 + seed) * .004 * k, lg = [lag[0] * .8 + br, lag[1] * .8], boy = C.who === "boy", LN = boy ? BLINE : JLINE, ic = (f) => { const u = iceOf(o, col, f) * (boy ? 1 : .14); return u <= .01 ? [col.hair, col.hairS, col.hairL] : [mix(col.hair, col.ice, u), mix(col.hairS, col.iceS, u), mix(col.hairL, E.frostL, u)]; };
  // the cap: skull outline with the ends of locks cut into it
  let cap; if (G.crown) { const c = Q([0, HB.cy, HB.cz]), sp = Math.sin(G.pitch * D2R), cp = Math.cos(G.pitch * D2R), ry = Math.hypot(HB.y * cp, HB.z * sp); cap = Array.from({ length: 14 }, (_, i) => { const w = -Math.PI / 2 + i / 14 * Math.PI * 2, x = Math.cos(w) * HB.x * k, y = Math.sin(w) * ry * k; return [c[0] + x * G.cr - y * G.sr, c[1] + x * G.sr + y * G.cr]; }); } else cap = keyed(YK, SCAP, a).map((p, i) => P(p, i > 3 && i < 11 ? -.1 : -.05));
  const cc = cap.reduce((q, p) => [q[0] + p[0] / 14, q[1] + p[1] / 14], [0, 0]), cut = [], tips = []; cap.forEach((p, i) => { const n = cap[(i + 1) % 14], h = hash(i * 3.7 + (boy ? 9 : 2)); cut.push(p); if (!(G.crown ? i % 2 : [9, 10, 11, 12, 13].includes(i)) || h < .22) return; const am = G.crown ? 1 : sm(3, 26, a);
    const u = .35 + .3 * h, m = [lerp(p[0], n[0], u), lerp(p[1], n[1], u)], dx = m[0] - cc[0], dy = m[1] - cc[1], l = Math.hypot(dx, dy) || 1, tx = (n[0] - p[0]), ty = (n[1] - p[1]), j = (.014 + .02 * hash(i * 5.1)) * k * am, back1 = [p[0] - n[0], p[1] - n[1]], bl = Math.hypot(...back1) || 1;   // a tip that points back, away from the brow
    cut.push([m[0] - dx / l * .004 * k, m[1] - dy / l * .004 * k]); tips.push(cut.length); cut.push([lerp(p[0], n[0], u) + dx / l * j + back1[0] / bl * .035 * am * k + lg[0] * .5, lerp(p[1], n[1], u) + dy / l * j + back1[1] / bl * .035 * am * k + lg[1] * .5]); void tx; void ty; cut.push([lerp(p[0], n[0], u + .16) + dx / l * .012 * k * am, lerp(p[1], n[1], u + .16) + dy / l * .012 * k * am]); });
  const D = curve(cut, tips), hc = ic(.55); let back = `<path d="${D}" fill="${hc[0]}" stroke="${E.ink}" stroke-width="${R1(lw * 2)}" stroke-linejoin="round"/>` + fillP(D, hc[0]);
  if (C.who === "jakob" && col.fr > .05) back = needles(G, cut, cc, sm(.25, 1, col.fr), seed) + back;
  if (!G.crown) { let tf = ""; for (const [w, ...p] of [[.09, [-.27, -.34, .08], [-.2, -.44, .06], [-.11, -.492, .02], [-.02, -.508, -.04]], [.09, [-.09, -.44, .1], [.01, -.488, .08], [.11, -.498, .02], [.2, -.468, -.05]], [.08, [.1, -.42, .1], [.2, -.447, .06], [.285, -.415, .0], [.345, -.35, -.05]]]) { const q = p.map((v, i) => { const z = Q(v); return [z[0] + lg[0] * i * .2, z[1]]; }), W4 = [1, .85, .5, .03].map((v) => v * w * k * (boy ? .8 : 1)); tf += brush(q, W4.map((v, i) => v + lw * (i === 3 ? 1 : 1.5)), E.ink) + brush(q, W4, hc[0]); } back = tf + back; }
  // the hair in front of the skin: from the hairline up
  const edge = keyed(YK, C.skin, a)[2][0] + .035, onHead = (p) => { const z = z0of(G, p), v = Q(p), far = p[0] * s > 0 ? sm(.17, 0, z) : a > 90 ? sm(0, -.12, z) : 0; if (far <= 0 || G.crown) return v; const y0 = Math.min(p[1], lerp(.06, -.26, sm(14, 50, a))), T = P([Math.max(edge - .03 - Math.max(0, -.2 - y0) * .55, .1), y0], .05); return [lerp(v[0], T[0], far), lerp(v[1], T[1], far)]; };
  const full = [...LN, [0, boy ? -.25 : -.245, .32], ...LN.slice().reverse().map(([x, y, z]) => [-x, y, z])], top = [[-.35, -.14, -.06], [-.29, -.33, 0], [-.15, -.43, .07], [0, -.45, .1], [.15, -.43, .07], [.29, -.33, 0], [.35, -.14, -.06]], n = full.length; let front = "", shade = "";
  const show = a < 150; let lp = [];
  if (show) { lp = full.map(onHead); const all = [...lp, ...top.map((p) => G.crown ? Q(p) : onHead(p))], co = [0, n - 1]; shade = fillP(curve(all.map(([x, y], i) => i < n ? [x - G.sr * .034 * k, y + G.cr * .034 * k] : [x, y]), co), col.skinS, .55); const fc = ic(.05); front += fillP(curve(all, co), fc[0]) + hairInk(G, full, lp, lw * .72); }
  // the locks, nape first, brow last
  const L = []; const add = (pts, w, f, row, big) => { const T = tapered(G, pts, w, lg); if (T.vis > (row === 9 ? .34 : .12)) L.push([f, lockSvg(G, T, ...ic(f), { big, thin: row > 1 && row < 9 ? [0, 0, .8, .6, .55][row] : 1, shade: row > 1 && row < 9 ? .62 : .8 })]); };
  if (boy) for (const q of ROWS) { if (G.small && (q.id % 2 && q.r !== 0)) continue; const pts = [0, .3, .56, .8, 1].map((u) => onBall(lerp(q.x0, q.x1, u), lerp(q.f0, q.f1, u), q.up * (boy ? .35 : 1) * Math.sin(Math.PI * Math.min(1, u * 1.15 + .08)))); add(pts, q.w, clamp((q.f0 - 33) / 190), q.r, q.r === 0); }
  const st = boy ? 0 : clamp(o.streak ?? 0) * (o.melt ? sm(0, .3, col.fr) : 1) * (o.melt && col.fr <= 0 ? 0 : 1); if (!boy) for (const K of JLOCKS) L.push([K.f, longLock(G, K, o, col, lg, st)]);
  for (const S of SIDES) for (const m of [-1, 1]) add([S[0], [lerp(S[0][0], S[1][0], .7), lerp(S[0][1], S[1][1], .7)], S[1], S[2], S[3]].map((p) => { const v = lonLat(p, 1.0); return [v[0] * m, v[1], v[2]]; }), S[4], .45, 9, false);
  L.sort((x, y) => y[0] - x[0]); front += L.map((q) => q[1]).join("") + litRun(cap, o, k, .013);
  if (boy && show) for (const [w, ...p] of [[.12, [.16, -.42, .1], [.03, -.36, .29], [-.1, -.24, .35], [-.19, -.145, .315]], [.13, [.1, -.44, .06], [-.06, -.4, .25], [-.2, -.27, .28], [-.285, -.1, .225]], [.105, [.1, -.44, .1], [.13, -.36, .29], [.17, -.24, .32], [.215, -.14, .28]], [.09, [.05, -.44, .12], [.06, -.35, .3], [.05, -.25, .355], [.02, -.165, .35]]]) { const P5 = [p[0], p[1].map((v, i) => lerp(p[0][i], v, .85)), p[1].map((v, i) => lerp(v, p[2][i], .45)), p[2], p[3]], T = tapered(G, P5, w, [lag[0] * 1.4 + br * 2, lag[1]]); if (T.vis > .2 && (p[3][0] * s < 0 || a < 62)) front += lockSvg(G, T, col.hair, col.hairS, col.hairL, { big: 1 }); }
  if (boy && !G.crown) { const w = [[-.03, -.47, -.18], [-.05, -.56, -.2], [-.1, -.585, -.2]].map((p, i) => { const v = Q(p); return [v[0] + lg[0] * i * .6, v[1]]; }); back = brush(w, [.05, .042, .014].map((v) => v * k), E.ink) + brush(w, [.03, .024, .003].map((v) => v * k), col.hair) + back; }
  if (col.wet > .05 && !G.small) for (const [x, f0, f1] of [[-.24, 44, 66], [-.13, 40, 70], [.02, 42, 74], [.15, 44, 68], [-.27, 96, 118], [.1, 96, 122], [-.08, 104, 126]]) { const p = [0, .5, 1].map((u) => onBall(x, lerp(f0, f1, u), .07)), v = p.map((q) => sm(0, .12, Z(q))); front += brush(p.map(Q), [.1, .015 * k * v[1] * col.wet, .1], E.glint, .85); }
  return { back, front, shade, lp };
}
const z0of = (G, [x, , z]) => (z - .04) * G.cy - x * G.sy;
function hairInk(G, L3, lp, w) { const v = L3.map((p) => p[0] * G.s > 0 ? sm(.0, .14, z0of(G, p)) : G.a > 90 ? sm(-.12, 0, z0of(G, p)) : 1); let i0 = 0, i1 = lp.length - 1; while (i0 < i1 && v[i0 + 1] < .05) i0++; while (i1 > i0 && v[i1 - 1] < .05) i1--; return i1 - i0 < 2 ? "" : brush(lp.slice(i0, i1 + 1), v.slice(i0, i1 + 1).map((q) => q * w), E.ink); }
function needles(G, pts, c, u, seed) {   // ice needles that stand off an outline
  const { k } = G, N = pts.length; let d = "", d2 = ""; for (let i = 0; i < N; i++) { const h = hash(seed + i * 2.9), p = pts[i], dx = p[0] - c[0], dy = p[1] - c[1], l = Math.hypot(dx, dy) || 1, t = (h - .5) * .9, ux = dx / l * Math.cos(t) - dy / l * Math.sin(t), uy = dx / l * Math.sin(t) + dy / l * Math.cos(t), L = (.045 + .05 * hash(seed + i * 5.3)) * k * u, w = .009 * k * Math.min(1, u * 1.5), sx = p[0] - dx / l * .02 * k, sy = p[1] - dy / l * .02 * k, q = (z) => `M${R1(sx - uy * w * z)} ${R1(sy + ux * w * z)}L${R1(sx + ux * (L + .02 * k * z))} ${R1(sy + uy * (L + .02 * k * z))}L${R1(sx + uy * w * z)} ${R1(sy - ux * w * z)}Z`; d += q(1.9); d2 += q(1); }
  return u < .04 ? "" : `<path d="${d}" fill="${mix(E.frostD, E.ink, .45)}"/><path d="${d2}" fill="${E.frostL}"/>`;
}
function drips(G, o, col, pts) {   // water that runs off while the frost melts
  if (!(o.melt && col.fr < .97)) return ""; const { k } = G, t = o.t ?? 0, g = sm(1, .8, col.fr) * sm(-.35, .12, col.fr); let r = ""; pts.forEach((p, i) => { const v = (t * .8 + hash(i * 3.3)) % 1, z = .021 * k * g * sm(0, .25, v) * (1 - sm(.86, 1, v)); if (z < 1) return; const y = p[1] + sm(.25, 1, v) * .17 * k, D = curve([[p[0], y - z * 2.3], [p[0] + z * .85, y + z * .1], [p[0], y + z], [p[0] - z * .85, y + z * .1]], [0]); r += `<path d="${D}" fill="${E.tear}" stroke="${mix(col.skinS, E.ink, .35)}" stroke-width="${R1(Math.max(1.2, .007 * k))}"/>` + brush([[p[0] - z * .35, y - z * .3], [p[0] - z * .3, y + z * .5]], [z * .3, .1], E.glint); }); return r;
}

// ---------- what they share when nobody sees the face ----------
function aim(G, C, o, X) {   // lookAt: a screen point -> look
  if (!o.lookAt) return o; const [ex, ey, ez] = C.eye, a = G.Q([ex, ey, ez]), b = G.Q([-ex, ey, ez]), dx = o.lookAt[0] - (a[0] + b[0]) / 2, dy = o.lookAt[1] - (a[1] + b[1]) / 2, l = Math.max(Math.hypot(dx, dy), G.k * .8); X.lx = X.ly = 0; return { ...o, look: [(dx * G.cr + dy * G.sr) / l, (-dx * G.sr + dy * G.cr) / l] };
}
function hiddenAt(G, C, at) { const { Q, P } = G, [ex, ey, ez] = C.eye; Object.assign(at, { mouth: Q([0, C.mouth[0], C.mouth[1]]), chin: P([0, .497], .1), noseTip: Q(C.nose.t), eyeL: Q([ex, ey, ez]), eyeR: Q([-ex, ey, ez]), cheekL: Q([.2, .2, .2]), cheekR: Q([-.2, .2, .2]), jawL: Q([.24, .38, .05]), jawR: Q([-.24, .38, .05]), lash: Q([-ex, ey + .06, ez]) }); }
function crownFace(G, C, col, o) {   // from straight above: forehead, brows and the nose stand out from under the hair
  const { k, R, lw } = G, F = [[-.29, -.05, .1], [-.27, -.04, .2], [-.18, -.04, .29], [0, -.04, .335], [.18, -.04, .29], [.27, -.04, .2], [.29, -.05, .1], [.2, -.1, -.1], [-.2, -.1, -.1]].map(R), D = curve(F, []), N = C.nose;
  const ns = [[-.035, N.d[1], N.d[2] - .04], [-N.w[0], N.t[1], N.t[2] - .05], [-.018, N.t[1], N.t[2] + .012], [.018, N.t[1], N.t[2] + .012], [N.w[0], N.t[1], N.t[2] - .05], [.035, N.d[1], N.d[2] - .04]].map(R), nd = curve(ns, [0, 5]); let r = "";
  for (const sd of [-1, 1]) { const q = [[.31, .1, .05], [.37, .1, .02], [.385, .1, -.05], [.34, .1, -.08], [.28, .1, -.05]].map(([x, y, z]) => R([x * sd, y, z])), d = curve(q, []); r += fillP(d, col.skin) + line(d, lw * .9); }
  if (C.beardOn) { const q = curve([[-.17, .4, .2], [-.13, .42, .3], [0, .42, .335], [.13, .42, .3], [.17, .4, .2]].map(R), []); r += line(q, lw * 1.8) + fillP(q, mix(col.hair, col.hairL, .16)); }
  r += line(nd, lw * 1.6) + `<path d="${D}" fill="${col.skin}" stroke="${E.ink}" stroke-width="${R1(lw)}"/>` + fillP(nd, col.skin); for (const sd of [-1, 1]) r += brush([[.235, -.05, .245], [.15, -.06, .31], [.05, -.06, .33]].map(([x, y, z]) => R([x * sd, y, z])), [.2, 1, .5].map((v) => v * C.browW * k * .8), col.brow);
  return r;
}
function build(C, T, o) {   // Jakob and the boy
  const G = geo(o), X = expression(T, o, C.who); o = aim(G, C, o, X); const col = colours(o, C.who), seed = o.seed ?? 1, at = {}, { a, s, lw } = G, E0 = ears(G, C, col), H = shortHair(G, o, col, C, seed); let f = "";
  [at.earL, at.earR] = s > 0 ? [E0.far, E0.near] : [E0.near, E0.far]; at.crown = G.P([lerp(-.0, -.1, sm(40, 90, a)), -.5], -.05);
  if (G.crown) { hiddenAt(G, C, at); return finish(o, C, G, "", crownFace(G, C, col, o) + H.back + H.front, at); }
  if (a < 170) { const F = face(G, C, X, o, col, a < 150 ? H.shade : ""); Object.assign(at, F.at); f = a < 140 ? H.back + E0.farSvg + F.svg + litRun(F.skP, o, G.k, .011) + H.front + E0.nearSvg : F.svg + E0.farSvg + H.back + H.front + E0.nearSvg; } else { hiddenAt(G, C, at); f = E0.svg + H.back + H.front; }
  if (C.who === "jakob") f += drips(G, o, col, [[-.26, -.12, .24], [-.1, -.2, .33], [.09, -.21, .33], [.25, -.12, .24], [-.18, .42, .22], [.06, .47, .3], [-.31, .06, .05]].filter((p) => G.Z(p) > 0).map(G.Q));
  return finish(o, C, G, "", f, at);
}
export const jakobHead = (o) => build(JAKOB, JAKOB_EXPR, o);
export const boyHead = (o) => build(BOY, BOY_EXPR, o);

// ---------- ANNA'S HAIR: smooth, parted, in soft waves back to one thick plait ----------
const ACAP = [
  sym([[0, -.5], [.155, -.475], [.28, -.395], [.365, -.255], [.392, -.08], [.385, .08], [.33, .24], [0, .32]], 14),
  [[.03, -.505], [.18, -.47], [.305, -.375], [.372, -.23], [.375, -.07], [.345, .08], [.25, .2], [0, .32], [-.29, .345], [-.43, .23], [-.51, .04], [-.515, -.15], [-.42, -.355], [-.21, -.478]],
  [[.04, -.505], [.2, -.473], [.32, -.385], [.385, -.26], [.38, -.11], [.31, .04], [.21, .16], [0, .33], [-.31, .365], [-.47, .25], [-.575, .04], [-.58, -.15], [-.475, -.355], [-.235, -.478]],
  [[.04, -.505], [.19, -.477], [.3, -.405], [.352, -.31], [.335, -.2], [.26, -.08], [.16, .03], [0, .29], [-.26, .375], [-.45, .26], [-.58, .06], [-.585, -.14], [-.475, -.355], [-.235, -.475]],
  [[0, -.505], [.17, -.48], [.31, -.39], [.398, -.25], [.418, -.07], [.395, .08], [.3, .22], [.05, .37], [-.22, .38], [-.405, .27], [-.52, .08], [-.53, -.12], [-.435, -.33], [-.215, -.475]],
  sym([[0, -.5], [.16, -.487], [.305, -.405], [.4, -.26], [.428, -.07], [.415, .1], [.3, .27], [0, .37]], 14)];
const APART = -.05, ATOP = [[-.36, -.12, -.06], [-.3, -.3, 0], [-.16, -.425, .08], [0, -.45, .1], [.16, -.425, .08], [.3, -.3, 0], [.36, -.12, -.06]];
const ALINE = [[.322, .15, -.03], [.316, .05, .06], [.306, -.04, .14], [.276, -.13, .215], [.2, -.215, .28], [.08, -.285, .32], [APART, -.335, .325, 1], [-.13, -.28, .315], [-.225, -.2, .265], [-.282, -.115, .205], [-.308, -.035, .135], [-.316, .05, .06], [-.322, .15, -.03]];
//  combed locks: from the parting (deg over the top, 42 = hairline) over the temple and the ear to the nape. [width, f on the parting, [lon, lat] deg of his left side ... (his right = the mirror)], back ones first
const AB = [.378, .41, .445], aTop = (x, f, q = 1) => { const c = Math.sqrt(1 - (x / AB[0]) ** 2); return [x, -.06 - AB[1] * c * Math.sin(f * D2R) * q, AB[2] * c * Math.cos(f * D2R) * q - .05]; };
const aSide = ([lo, la], m, q = 1) => { const c = Math.cos(la * D2R) * q; return [m * Math.sin(lo * D2R) * c * AB[0], -.06 - Math.sin(la * D2R) * AB[1] * q, Math.cos(lo * D2R) * c * AB[2] - .05]; };
const ACOMB = [[.2, 126, [160, 52], [166, 24], [171, -4], [176, -30]], [.21, 108, [118, 56], [138, 30], [152, 2], [165, -26]], [.2, 90, [80, 56], [110, 34], [134, 6], [154, -24]], [.19, 72, [54, 50], [86, 28], [114, 2], [140, -24]], [.165, 55, [34, 41], [62, 20], [92, -3], [122, -24]]];
//  loose, a little damp: beside the face, over the forehead, on the crown. [width, 5 points]
const ALOOSE = [[.044, [.262, -.19, .22], [.318, -.06, .19], [.322, .1, .17], [.345, .24, .13], [.318, .37, .14]], [.044, [-.262, -.19, .22], [-.32, -.06, .19], [-.322, .1, .17], [-.342, .24, .13], [-.312, .38, .14]],
  [.02, [-.06, -.335, .32], [-.13, -.29, .325], [-.185, -.225, .305], [-.21, -.15, .285], [-.2, -.085, .28]], [.016, [-.12, -.3, .315], [-.2, -.235, .285], [-.25, -.15, .255], [-.27, -.06, .23], [-.29, .02, .21]], [.018, [-.02, -.33, .325], [.06, -.3, .325], [.13, -.24, .315], [.175, -.17, .295], [.17, -.1, .29]]];
export function annaHead(o) {
  const C = ANNA, G = geo(o), X = expression(ANNA_EXPR, o, "anna"); o = aim(G, C, o, X); const { k, a, s, lw, P, Q, Z } = G, col = colours(o, "anna"), lag = lagOf(o, k), t = o.t ?? 0, seed = o.seed ?? 1, br = Math.sin(t * 1.6 + seed) * .006 * k, at = {}, both = (p, co, c, w) => `<path d="${curve(p, co)}" fill="${c}" stroke="${E.ink}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`;
  let capP; if (G.crown) { const c = Q([0, -.06, -.06]); capP = Array.from({ length: 14 }, (_, i) => { const w = -Math.PI / 2 + i / 14 * Math.PI * 2, x = Math.cos(w) * .39 * k, y = Math.sin(w) * .45 * k; return [c[0] + x * G.cr - y * G.sr, c[1] + x * G.sr + y * G.cr]; }); } else capP = keyed(YK, ACAP, a).map((p, i) => P(p, i > 3 && i < 11 ? -.1 : -.05));
  let hb = both(capP, [], col.hair, lw * 2) + fillP(curve(capP, []), col.hair) + "", back = "";
  const pil = clamp(o.pillow ?? 0), E0 = ears(G, C, col), F0 = { svg: "" }; [at.earL, at.earR] = s > 0 ? [E0.far, E0.near] : [E0.near, E0.far]; at.crown = P([lerp(0, -.08, sm(40, 90, a)), -.5], -.05);
  if (!G.small && !G.crown) for (const [i, ...L] of [[1, [-.1, -.45, -.12], [-.17, -.515, -.13], [-.25, -.52, -.12]], [4, [.32, -.28, -.2], [.4, -.27, -.2], [.44, -.2, -.18]]]) { const p = L.map((q, j) => { const v = Q(q); return [v[0] + (lag[0] + br * 1.5 + Math.sin(t * 2.1 + i) * .005 * k) * j * .6, v[1] + lag[1] * j * .4]; }); hb = brush(p, [.026, .022, .01].map((v) => v * k), E.ink) + brush(p, [.011, .008, .002].map((v) => v * k), col.hair) + hb; }
  if (pil > .02) back += spread(G, o, col, pil);
  let front = "", shd = "";
  const wave = (L, w, j, c = col.hair) => { const T = tapered(G, L, w, w < .06 ? [lag[0] * 1.2 + br * (1 + j), lag[1]] : [0, 0], [.2, .8, 1, .8, .1]); return T.vis > .2 ? lockSvg(G, T, c, col.hairS, k > 200 ? col.hairL : null, { big: 1 }) : ""; };
  if (G.crown) { hiddenAt(G, C, at); hb = crownFace(G, C, col, o) + hb; }
  else if (a < 150) {
    const edge = keyed(YK, ASKIN, a)[2][0] + .035, onHead = (p) => { const z = z0of(G, p), v = Q(p), far = p[0] * s > 0 ? sm(.17, 0, z) : a > 90 ? sm(0, -.12, z) : 0; if (far <= 0) return v; const y0 = Math.min(p[1], lerp(.06, -.17, sm(30, 88, a))), T = P([Math.max(edge - Math.max(0, -.2 - y0) * .55, .1), y0], .05); return [lerp(v[0], T[0], far), lerp(v[1], T[1], far)]; };
    const lp = [...ALINE, ...ATOP].map(onHead), n = ALINE.length, co = [0, 6, n - 1]; shd = fillP(curve(lp.map(([x, y], i) => i < n ? [x - G.sr * .036 * k, y + G.cr * .036 * k] : [x, y]), co), col.skinS, .55);
    front += fillP(curve(lp, co), col.hair) + line(curve(lp.slice(0, n), co, false), lw * .62);
    const F = face(G, C, X, o, col, shd); Object.assign(at, F.at); F0.svg = F.svg + litRun(F.skP, o, k, .011);
  } else { hiddenAt(G, C, at); hb = E0.svg + hb; }
  let sh = ""; for (const [w, f, ...L] of ACOMB) for (const m of [-1, 1]) {   // the comb
    const pts = [aTop(APART + m * .006, f), aSide([lerp(m * 8, L[0][0], .52), lerp(Math.min(f, 180 - f), L[0][1], .52)], m), ...L.map((p) => aSide(p, m))], g = sm(-.07, .05, Z(pts[2])), T = g < .1 ? { vis: 0 } : tapered(G, pts, w * g, [0, 0], [.34, .8, 1, .82, .3]); if (T.vis < .1) continue; sh += lockSvg(G, T, col.hair, col.hairS, col.hairL, { big: 1, thin: .62, shade: .55 }); }
  { const q = [42, 56, 72, 90, 108, 126].map((f) => aTop(APART, f, 1.005)), v = q.map((p) => sm(0, .12, Z(p))); if (v[0] + v[2] + v[5] > .1) { const z = q.map(Q); sh += brush(z, [.03, .024, .019, .015, .011, .002].map((w, i) => w * k * v[i]), mix(col.skinS, col.hairS, .45)) + brush(z, [.013, .011, .009, .008, .006, .001].map((w, i) => w * k * v[i]), mix(E.ink, col.hairS, .25)); } }
  let loose = ""; if (a < 128 && !G.crown) ALOOSE.forEach(([w, ...L], i) => { const fa = (L[3][0] * s > 0 ? sm(50, 30, a) : 1) * sm(112, 92, a); if (i > 1 && G.small || fa < .12) return; w *= fa; if (i < 2) { loose += wave(L, w, i); return; } const q = L.map((p, j) => { const z = Q(p); return [z[0] + (lag[0] * .5 + br * .4) * (j / 4) ** 2, z[1]]; }), v = L.map((p) => sm(.0, .08, Z(p))), W = [.7, 1, .9, .6, .06].map((z, j) => z * w * k * v[j]); loose += brush(q, W.map((z, j) => z + lw * (j === 4 ? .2 : .75) * v[j]), E.ink) + brush(q, W, col.hair) + brush(q.slice(0, 4), [.1, .3, .3, .05].map((z, j) => z * W[j]), col.hairL); });
  const ice = sm(.8, 1, col.fr); if (ice > .03 && a < 110 && !G.crown) for (let i = 1; i < 12; i++) { const p = ALINE[i], v = sm(0, .1, Z(p)); if (v < .3) continue; for (const j of [0, 1]) { const q = Q([p[0] * .99, p[1] - .01, p[2]]), t1 = (hash(i * 3.3 + j) - .5) * 1.2 + (p[0] > 0 ? -.5 : .5), l = (.05 + .04 * hash(i * 1.7 + j * 9)) * k * ice, d = [G.cr * Math.sin(t1) - G.sr * Math.cos(t1), G.sr * Math.sin(t1) + G.cr * Math.cos(t1)]; loose += brush([q, [q[0] + d[0] * l * (j ? 1 : -1.1), q[1] + d[1] * l * (j ? 1 : -1.1)]], [.011 * k, .3], j ? E.frostL : E.frost); } }
  const B = plait(o, G, col, lag), over = a > 100 || G.crown; if (B) at.plaitTie = B.tie; const pb = B ? B.svg : "", side = B?.side;
  return finish(o, C, G, back + (side === "back" && !over ? pb : ""), (side === "front" ? pb : "") + hb + (a < 150 && !G.crown ? E0.farSvg : "") + F0.svg + (a < 150 && !G.crown ? E0.nearSvg : "") + front + sh + loose + (G.crown ? "" : litRun(capP, o, k, .014)) + (side === "back" && over ? pb : ""), at);
}
//  on a pillow: loose hair lies in soft waves that hug the head and open at the ends, to both sides; on her side (roll) only on the low one. [width, points in head space of the low side], outer ones first; they share one outline
const ASPREAD = [[.026, [.3, -.3], [.47, -.13], [.55, .06], [.57, .2], [.64, .27], [.73, .23]], [.17, [.18, -.39], [.375, -.27], [.47, -.05], [.505, .15], [.575, .32], [.71, .385]], [.17, [.22, -.15], [.375, .02], [.44, .22], [.475, .39], [.545, .52], [.67, .56]], [.024, [.26, .1], [.4, .3], [.46, .47], [.53, .61], [.61, .66], [.7, .62]], [.16, [.18, .02], [.3, .2], [.35, .38], [.365, .54], [.41, .67], [.51, .75]]];
function spread(G, o, col, u) {
  const { P, k, lw } = G, low = (o.pillowSide ?? (Math.sin(G.roll * D2R) <= 0 ? -1 : 1)) * G.s, tl = Math.abs(Math.sin(G.roll * D2R)), hi = o.view === "top" ? 1 : sm(.94, .5, tl) * (1 - .12 * sm(0, .2, tl)); let r = "";
  for (const [m, g1] of [[-low, hi], [low, 1]]) { const g = g1 * (m > 0 ? sm(62, 26, G.a) : 1); if (g < .05) continue; const g2 = u * g; let ik = "", fl = "";
    for (const [w, ...L] of ASPREAD) { const N = 9, C = Array.from({ length: N }, (_, i) => { const [x, y] = along(L, i / (N - 1)); return P([m * lerp(Math.min(x, .32), x, g2), y * lerp(.8, 1, g2)], -.2); }), S = C.map((_, i) => w * k * Math.min(1, g2 * 1.3) * along([.72, 1, .96, .62, .0], i / (N - 1)));
      const off = (e) => C.map((p, i) => { const n = C[Math.min(N - 1, i + 1)], b = C[Math.max(0, i - 1)], dx = n[0] - b[0], dy = n[1] - b[1], l = Math.hypot(dx, dy) || 1; return [p[0] - dy / l * S[i] * e * m, p[1] + dx / l * S[i] * e * m]; }), pick = (A, ii) => ii.map((i) => A[i]), big = w > .1;
      ik += brush(C, S.map((z, i) => z + lw * (i === N - 1 ? .3 : 1.7)), E.ink); fl += (big ? brush(pick(off(-.5), [2, 4, 6, 7, 8]), [.1, .5, .62, .55, .1].map((z) => z * lw), E.ink) : "") + brush(C, S, col.hair);
      if (big) fl += brush(pick(off(.3), [0, 2, 4, 6, 8]), [.6, .4, .38, .24, .01].map((z) => z * w * k * g2), col.hairS, .8) + brush(pick(off(-.2), [2, 3, 5, 7]), [.002, .021, .018, .002].map((z) => z * k), col.hairL) + (G.small ? "" : brush(pick(off(.08), [3, 5, 6, 8]), [.001, .008, .008, .001].map((z) => z * k), mix(E.ink, col.hairS, .25))); }
    r += ik + fl; }
  return r;
}
function plait(o, G, col, lag) {   // one thick plait: soft lobes that lock into each other, a small ribbon, an open tuft
  const B = o.plait ?? {}; if (B.none) return null; const { k, a, s, P, Q, lw } = G, t = o.t ?? 0, seed = o.seed ?? 1, side = B.side ?? (a > 110 ? "back" : "front"), len = B.len ?? 1, sh = (B.shoulder ?? (s < 0 ? "right" : "left")) === "right" ? 1 : -1, near = sh === -s, lying = B.dir !== undefined, dr = (B.dir ?? 90) * D2R, dx = Math.cos(dr), dy = Math.sin(dr), bend = B.bend ?? (lying ? .1 : 0);
  const root = B.root ?? (side === "back" ? (a > 100 ? Q([0, .24, -.34]) : Q([-.1 * s, .3, -.28])) : P([near ? lerp(-.3, -.36, sm(10, 60, a)) : lerp(.3, .18, sm(0, 40, a)), lerp(.22, .28, sm(10, 60, a))], -.1)), J = 17, LL = 1.25 * len * k, c = [];
  for (let i = 0; i < J; i++) { const u = i / (J - 1), sw = lying ? 0 : sh * .08 * Math.sin(u * 2.2) * (side === "front" ? 1 : .3) + (B.lean ?? 0) * u * u + Math.sin(t * 1.55 - u * 1.5 + seed) * .01 * u, bd = bend * Math.sin(u * Math.PI) - (lying ? .04 * Math.sin(u * 6) : 0); c.push([root[0] + u * LL * dx - dy * bd * k + sw * k + lag[0] * (lying ? .4 : 1.7) * u ** 1.2, root[1] + u * LL * dy + dx * bd * k + lag[1] * u * (lying ? .3 : 1)]); }
  const at = (u) => { const q = clamp(u) * (J - 1), i = Math.min(J - 2, Math.floor(q)), v = q - i, p = c[i], n = c[i + 1], l = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1; return { p: [lerp(p[0], n[0], v), lerp(p[1], n[1], v)], d: [(n[0] - p[0]) / l, (n[1] - p[1]) / l] }; }, loc = (u, x, y) => { const q = at(u); return [q.p[0] - q.d[1] * x + q.d[0] * y, q.p[1] + q.d[0] * x + q.d[1] * y]; };
  const N = G.small ? 4 : 7, tie = .74, W = (u) => (.112 - .04 * u) * k * (.82 + .18 * sm(0, .12, u)), w0 = W(tie); let r = ""; const both = (p, co, c1, w) => `<path d="${curve(p, co)}" fill="${c1}" stroke="${E.ink}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`;
  r += both([[-.5, 0], [-1.05, .08], [-1.0, .16], [-.55, .22], [-.1, .27], [.05, .2], [.32, .245], [.85, .15], [.95, .08], [.5, 0]].map(([x, y]) => loc(tie + y, x * w0, 0)), [0, 4, 5, 6, 9], col.hair, lw * .85) + brush([[-.3, .05], [-.45, .11], [-.2, .2]].map(([x, y]) => loc(tie + y, x * w0, 0)), [.002, .02, .002].map((v) => v * k), col.hairL) + brush([[.12, .04], [.2, .1], [.08, .18]].map(([x, y]) => loc(tie + y, x * w0, 0)), [.002, .011, .002].map((v) => v * k), E.ink);
  for (let i = N - 1; i >= 0; i--) {
    const u0 = i / N * tie, L = tie / N * 1.75 * LL, q = i % 2 ? 1 : -1, w = W(u0) * (1 + .08 * hash(seed + i * 3.3)), g = (A) => A.map(([x, y]) => loc(u0, x * w * q, y * L));
    r += both(g([[-.7, -.25], [.1, -.42], [.88, -.1], [1.08, .38], [.72, .92], [-.05, 1.12], [-.62, .8], [-.92, .28]]), [5], col.hair, lw * .85) + fillP(curve(g([[-.62, .76], [-.05, 1.07], [.62, .9], [.1, .84], [-.35, .5], [-.85, .26]]), [1, 5]), col.hairS) + brush(g([[.25, -.05], [.66, .24], [.6, .62]]), [.003, .024, .003].map((v) => v * k), col.hairL) + (k > 230 ? brush(g([[-.1, -.1], [.32, .25], [.3, .74]]), [.002, .009, .002].map((v) => v * k), mix(col.hairS, E.ink, .5)) : "");
  }
  if (!G.small) for (const [u, x, dx1, dy1] of [[.12, 1.0, .5, .1], [.4, -1.0, -.55, .11], [.58, .95, .5, .12]]) r += brush([loc(u, x * W(u) * .9, 0), loc(u + dy1 * .5, (x + dx1 * .7) * W(u), 0), loc(u + dy1, (x + dx1) * W(u), 0)], [.018, .015, .004].map((v) => v * k), E.ink) + brush([loc(u, x * W(u) * .8, 0), loc(u + dy1 * .5, (x + dx1 * .68) * W(u), 0), loc(u + dy1 * .94, (x + dx1 * .96) * W(u), 0)], [.009, .006, .002].map((v) => v * k), col.hair);
  const rb = mix(M.qred, M.paleS, .2); r += both([[-.7, -.02], [.7, -.02], [.76, .026], [-.76, .026]].map(([x, y]) => loc(tie + y, x * w0, 0)), [0, 1, 2, 3], rb, lw * .75) + brush([[-.4, -.004], [0, .002], [.4, -.004]].map(([x, y]) => loc(tie + y, x * w0, 0)), [.002, .008, .002].map((v) => v * k), mix(rb, M.white, .35));
  return { svg: r, side, tie: at(tie).p };
}
// ---------- FROST ON ANNA'S FACE: a cold edge of needles climbs from the neck; ferns of ice open behind it ----------
const FERNS = [[-.2, .43, -28, .17, .12], [.06, .47, 14, .13, .2], [-.27, .3, -8, .2, .28], [.24, .34, 16, .17, .34], [-.12, .4, 24, .13, .36], [-.29, .16, 14, .2, .46], [.29, .2, -14, .18, .5], [-.16, .25, 30, .12, .56], [.17, .26, -26, .12, .6], [-.3, 0, 20, .16, .68], [.3, .02, -20, .15, .72], [-.22, -.18, 34, .15, .82], [.2, -.2, -34, .14, .86], [0, -.29, 6, .11, .92]];
function iceFace(G, o, col, sk) {
  const { k, a, P } = G, u = col.fr, xo = X3(G, [0, .3]) * .75; let r = "";
  const g0 = sm(-.25, .78, u) * sm(0, .06, u), level = (x, off) => lerp(.55, lerp(.4, -.06, clamp((Math.abs(x) - .05) / .27) ** 1.2), g0) + off * g0, area = (off, c, op) => { const L = [], n = 22; for (let i = 0; i <= n; i++) { const x = -.44 + i * .88 / n, h = hash(i * 2.3 + off * 40), y = level(x, off) + (i % 2 ? -.05 - .035 * h : .014 * h) * sm(0, .2, u); L.push(P([x + xo * (1 - clamp(Math.abs(x) / .44)) + (h - .5) * .014, y], .15)); } return fillP(curve([...L, P([.6, .8], .1), P([-.6, .8], .1)], L.map((_, i) => i).concat(n + 1, n + 2)), c, op); };
  r += area(0, mix(E.frost, E.frostD, .3), .5) + area(.09, E.frost, .6) + area(.19, E.frostL, .6);
  const g1 = sm(.74, 1, u); if (g1 > .02) { const L = [], n = 20; for (let i = 0; i <= n; i++) { const x = -.42 + i * .84 / n, h = hash(i * 3.7); L.push(P([x + xo * (1 - clamp(Math.abs(x) / .42)), -.42 + (.13 + .5 * x * x + (i % 2 ? .05 + .05 * h : 0)) * g1], .2)); } r += fillP(curve([...L, P([.6, -.8], .1), P([-.6, -.8], .1)], L.map((_, i) => i).concat(n + 1, n + 2)), E.frost, .7); }
  let D = ""; const spike = (A, B, w) => { const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, ox = -dy / l * w / 2, oy = dx / l * w / 2; D += `M${R1(A[0] + ox)} ${R1(A[1] + oy)}L${R1(B[0])} ${R1(B[1])}L${R1(A[0] - ox)} ${R1(A[1] - oy)}Z`; };
  for (const [x, y, an, len, at] of FERNS) { const g = sm(at, at + .2, u); if (g < .03) continue; const X = x * lerp(1, G.ca, .55) + xo * (1 - Math.abs(x) / .4), d = an * D2R, p = (v, w) => P([X + Math.sin(d) * v + Math.cos(d) * w, y - Math.cos(d) * v + Math.sin(d) * w], .2), l = len * g; spike(p(0, 0), p(l, 0), .014 * k); if (!G.small) for (const [v, bb] of [[.22, .062], [.42, .052], [.62, .038], [.8, .022]]) for (const m of [-1, 1]) spike(p(l * v, 0), p(l * v + bb * .75 * g, m * bb * g), .01 * k); }
  if (D) r += `<path d="${D}" fill="${E.frostL}"/>`;
  if (a > 130) return ""; void sk; return r;
}

// ---------- THE BABY ----------
export function babyHead(o) {
  const C = BABY, G = geo(o), X = expression(BABY_EXPR, o, "baby"); o = aim(G, C, o, X); const { k, a, s, lw, Q, P } = G, col = colours(o, "baby"), t = o.t ?? 0, lag = lagOf(o, k), at = {}, E0 = ears(G, C, col); let f = "";
  [at.earL, at.earR] = s > 0 ? [E0.far, E0.near] : [E0.near, E0.far]; at.crown = P([0, -.5]);
  let tuft = ""; for (const [w, ...L] of [[.11, [.1, -.47, -.12], [.04, -.505, .02], [-.05, -.49, .14], [-.12, -.42, .23], [-.15, -.35, .27]], [.1, [.12, -.465, -.1], [.11, -.5, .04], [.06, -.475, .17], [0, -.41, .26], [-.04, -.335, .31]], [.1, [.13, -.46, -.12], [.17, -.475, .02], [.16, -.445, .13], [.12, -.385, .22], [.09, -.32, .275]], [.09, [.09, -.47, -.12], [-.03, -.495, -.04], [-.14, -.465, .05], [-.21, -.4, .11], [-.25, -.325, .14]]]) { const T = tapered(G, L, w, [lag[0] * .6 + Math.sin(t * 1.8 + w * 90) * .003 * k, lag[1] * .5], [.5, 1, .9, .55, 0]); if (T.vis > .1) tuft += lockSvg(G, T, col.hair, mix(col.hairS, col.hair, .45), col.hairL, { big: 1, thin: .62, shade: .6 }); }
  { const q = [[.08, -.47, -.1], [.05, -.54, -.09], [-.02, -.565, -.06], [-.075, -.545, -.04]].map((p, j) => { const v = Q(p); return [v[0] + (lag[0] + Math.sin(t * 2) * .004 * k) * j * .4, v[1]]; }); tuft = brush(q, [.055, .045, .034, .014].map((v) => v * k), E.ink) + brush(q, [.034, .026, .017, .003].map((v) => v * k), col.hair) + tuft; }
  const top = fillP(curve([[-.27, -.35, .05], [-.12, -.31, .25], [0, -.35, .29], [.12, -.31, .25], [.27, -.35, .05], [.12, -.46, -.05], [-.12, -.46, -.05]].map(Q), [2]), mix(col.hair, col.skin, .35), .55);
  if (G.crown || a >= 150) { hiddenAt(G, C, at); const d = G.crown ? curve(oval(...Q([0, -.05, -.08]), .4 * k, .45 * k, G.roll * D2R), []) : curve(keyed(YK, NSKIN, a).map((p) => P(p)), []); f = E0.svg + `<path d="${d}" fill="${col.skin}" stroke="${E.ink}" stroke-width="${R1(lw)}"/>` + top + tuft; return finish(o, C, G, "", f, at); }
  const F = face(G, C, X, o, col, top); Object.assign(at, F.at); f = E0.svg + F.svg + litRun(F.skP, o, k, .011) + tuft; return finish(o, C, G, "", f, at);
}
