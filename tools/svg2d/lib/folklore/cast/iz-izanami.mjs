// Izanami: THE GODDESS (heads, hair, robe, poses). A2, 22 Dec 2026. izanami-sheet, key-I4, key-I6 + DESIGN.md are the truth. Tall, noble, still, grieving; never a monster, no rot, no wound.
// ============================== USAGE ==============================
//   import { izHead, izanami, izBlink, EXPR } from "./folklore/cast/iz-izanami.mjs";   per frame: IZ.resetIds(); IZ.mood(...) first.
//   const f = izanami(pose, st) -> { back, front, hands, at }     draw f.back, f.front, f.hands (what she holds or touches goes between front and hands)
//   st = { x, y, k, t, seed, light, breath: 0..1 (1), lean: hh, head: { all of izHead's numbers }, armR, armL: { to: [x, y] WRIST (or grip), hand: a pose name of iz-hands, ang, bend, to2 + u } | null, ...the pose's own numbers }
//   x, y = HEAD CENTRE for bust, sleeve, inGap, reachOut, slit, turnedAway;  = the FLOOR POINT for kneelBack, tall, walk, turnedAway { whole: true } (the head is then at.head).   k = px per hh everywhere.
//   HER RIGHT half is broken = SCREEN LEFT when she faces us. The red cord with its bow is on her RIGHT wrist, drawn by itself.
//   POSE         its own numbers (0..1)                                                                shot    a good start (1080 x 1920)
//   kneelBack    rise (0 kneels, 1 stands), laugh (hands at her face, shoulders shake)                  13      x 540, y 1500, k 170
//   turnedAway   veil (1 = sleeve before her face); armR.to = where her right WRIST is (behind her)     14A     x 800, y 640, k 330, armR: { to: [585, 1150], hand: "clasp" };   14B whole: true, x 620, y 1500, k 130
//   sleeve       sink (0 the sleeve covers nose and mouth, 1 it has sunk out of the picture)            16      x 560, y 860, k 620, head yaw 22 (the broken half is dark by itself)
//   bust         armR optional (key-I4: her hand comes up to the broken side: to [x - .40 k, y + 1.12 k], hand "cover", ang -75)   17, 18B   x 560, y 880, k 780 / 640
//   tall         stand (0 half height, 1 = 7.6 hh), open (arms, default stand), snakes 0..1, look: [x, y] or (i) => [x, y] (the eight turn to it, one by one), lift (hair under water, default stand)   19   x 560, y 1690, k 172
//   walk         phase (1 = one step; cues.stepsHer), snakes: 0..1 (1 = all lie round her, 0 = all have gone home, head first, into her sleeves)     24   x 540, y 1500, k 130..200 (seen from above, 5.2 hh tall on screen)
//   inGap        half a figure, only the lit half can be seen; clip it to the gap yourself              26      x 350, y 830, k 440, head yaw 20
//   reachOut     out (0 the hand is still in the black, 1 = at armR.to; also fine backwards), armR: { to, hand: "offer" }   27, 28B   x 215, y 700, k 380, armR.to [470, 1150]
//   slit         width (px; 0 = shut), h (px)                                                           29A     x, y = where the EYE is; k 900
//   izHead(o) -> { back, front, at, hole }   the head and its hair alone.  o = { x, y (centre), k (crown to chin), yaw, pitch, roll, expr, look: [lx, ly] -1..1, talk 0..1, blink 0..1 (left out = her own seeded blinks; 0 = none), t, seed, light,
//     broken 0..1 (default 1; 0 = whole and lovely on both sides, 1 = burst open, pieces hang in the air),  dark: "half" (the broken half lies in black),  tear 0..1 (one tear rolls from the lid to the chin),  wet 0..1,
//     snake: { wake 0..1, out 0..1 } (in the hole: 0, 0 asleep; wake opens its eyes; out: it comes out of the eye hole) | null,  hair: { len hh, lift 0..1, front: true },  past: (t) => ({ x, y, roll }) = the same head at an earlier time: the hair then lags }
//     yaw: -50..50 is a face; beyond 110 (to 250) she is seen from behind, 130..150 with a line of cheek and lashes (mirrored for minus). Nothing between 50 and 110: cut.
//   expr: calm joy plead smile hope fallen hurt noble tender ask left cold, or { name, ...overrides } or { from, to, u }.  smile -> fallen runs by itself in the right order over u: cheek, corner of the mouth, eye.
//   at = { head: { x, y, k }, crown, chin, mouth, eyeL, eyeR (HER left / right), eyeHole, ear, neck, shoulderL, shoulderR, wristL, wristR, gripL, gripR, foot, heads (the snakes) } screen px
//   light = { kind, from: [x, y], a }: the lit side of the face follows `from` (left out = from her lovely side).
// ===================================================================
import * as IZ from "../../legend-iz-look.mjs";
import * as HA from "./iz-hands.mjs";
import { logArm, logHand, logHead } from "../../limbs.mjs";
import { snake, eight, snakePath, path, sample, brush, ruler, ss, r1 } from "./iz-snake.mjs";
const { M, E, clamp, lerp, mix, hash, uid } = IZ, D2R = Math.PI / 180, TAU = Math.PI * 2;
const lw = (k) => clamp(.0175 * k, 3.5, 12), op2 = (v) => Math.round(v * 100) / 100;
const fillP = (d, c, o = 1) => `<path d="${d}" fill="${c}"${o < 1 ? ` opacity="${op2(o)}"` : ""}/>`;
const line = (d, w, c = E.ink, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"${o < 1 ? ` opacity="${op2(o)}"` : ""}/>`;
const inked = (d, c, w) => `<path d="${d}" fill="${c}" stroke="${E.ink}" stroke-width="${r1(w)}" stroke-linejoin="round"/>`;
const clip = (d, inner) => { if (!inner) return ""; const id = uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), a[2]];
const LL = (A, B, u) => A.map((p, i) => L2(p, B[i], u));
const mirX = (A) => A.map((p) => [-p[0], ...p.slice(1)]);

export const izBlink = (t, seed = 1) => { for (let i = 0, a = .9 + 2 * hash(seed, 1); i < 60; i++) { if (t < a - .1) return 0; if (t < a + .16) return t < a ? ss(a - .1, a, t) : 1 - ss(a + .03, a + .16, t); a += 2.1 + 2.6 * hash(seed + i, 7); } return 0; };

// ---------- expressions: uo upper lid, ll lower lid up, bi / bo brow inner / outer (+ = down), bx brows drawn together, mw mouth half width, cr corners up, cx one corner more (her left), op mouth open, ck cheek + laugh line, wet, cool, ly eyes down, gl a bigger light in the eye
const Z = { uo: .92, ll: .08, bi: 0, bo: 0, bx: 0, mw: .06, cr: .003, cx: 0, op: 0, ck: .25, wet: 0, cool: 0, ly: 0, gl: 0 };
export const EXPR = {
  calm: Z,
  joy: { ...Z, uo: .30, ll: .85, bi: -.026, bo: .004, mw: .088, cr: .03, op: .032, ck: 1, wet: 1 },
  plead: { ...Z, uo: 1, ll: .16, bi: -.032, bo: .010, bx: .006, mw: .054, cr: -.007, op: .008, ck: .1, wet: 1 },
  smile: { ...Z, uo: .86, ll: .4, bi: -.010, bo: -.002, mw: .078, cr: .020, cx: .005, ck: .9, wet: .3 },
  hope: { ...Z, uo: .97, ll: .22, bi: -.034, bo: .008, bx: .004, mw: .060, cr: .013, cx: 0, op: .003, ck: .42, wet: 1, gl: 1 },   // the last hope: small soft mouth, inner brow up, a light in the wet eye
  fallen: { ...Z, uo: .97, ll: 0, bi: -.016, bo: .010, mw: .055, cr: -.011, op: .005, ck: 0, wet: .6 },
  hurt: { ...Z, uo: .8, ll: .3, bi: -.034, bo: .014, bx: .012, mw: .058, cr: -.017, op: .012, ck: 0, wet: 1 },
  noble: { ...Z, uo: .68, ll: .04, bi: .008, bo: -.010, mw: .054, cr: -.003, ck: 0, cool: 1 },
  tender: { ...Z, uo: .82, ll: .3, bi: -.022, bo: .004, mw: .068, cr: .012, cx: .003, ck: .5, wet: 1 },
  ask: { ...Z, uo: 1, ll: .1, bi: -.028, bo: .004, mw: .058, cr: .003, op: .010, ck: .2, wet: .7 },
  left: { ...Z, uo: .74, ll: .12, bi: -.026, bo: .012, mw: .054, cr: -.010, ck: 0, wet: 1, ly: .35 },
  cold: { ...Z, uo: .62, ll: .06, bi: .014, bo: -.006, bx: .004, mw: .052, cr: -.008, ck: 0, cool: 1 },
};
const STAGE = { ck: [0, .45], ll: [0, .5], cr: [.28, .78], cx: [.25, .6], mw: [.28, .8], op: [.5, .9], uo: [.55, 1], bi: [.5, 1], bo: [.5, 1], bx: [.5, 1], wet: [.5, 1], gl: [.6, 1] };
export function exprOf(e) {
  if (!e) return Z; if (typeof e === "string") { if (!EXPR[e]) throw new Error(`izanami: no expr "${e}" (${Object.keys(EXPR).join(", ")})`); return EXPR[e]; }
  if (e.from) { const a = exprOf(e.from), b = exprOf(e.to), u = clamp(e.u ?? 1), st = /smile|joy|tender|hope/.test(e.from.name ?? e.from), o = {}; for (const q in Z) { const s = st ? STAGE[q] ?? [0, 1] : /mw|cr|cx|op/.test(q) ? [.15, 1] : [0, .85]; o[q] = lerp(a[q], b[q], ss(s[0], s[1], u)); } return o; }
  return { ...exprOf(e.name), ...e };
}

// ---------- a cloth or a fall of hair between two edges: at(u across 0..1, v along 0..1)
function mesh(Lp, Rp, sag = 0) {
  const a = ruler(sample(Lp, 6)), b = ruler(sample(Rp, 6)), wv = (p) => p;
  const at = (u, v) => { const p = a.at(v * a.total), q = b.at(v * b.total); return wv([lerp(p[0], q[0], u), lerp(p[1], q[1], u) + sag * v * v * (1 - (2 * u - 1) ** 2)]); };
  return { at, col: (u, v0 = 0, v1 = 1, n = 8) => Array.from({ length: n + 1 }, (_, i) => at(u, lerp(v0, v1, i / n))), row: (v, n = 10, u0 = 0, u1 = 1) => Array.from({ length: n + 1 }, (_, i) => at(lerp(u0, u1, i / n), v)) };
}

// ---------- hair: one fall = a mesh with split ends and broad sheen bands. warp(p, v) moves the tips
function fall(Lp, Rp, o) {   // o: k, seed, ends, sheens [[u, v0, v1, w hh]], warp, base, tipV (how deep the ends are cut), inkw
  const m = mesh(Lp, Rp), wp = o.warp ?? ((p) => p), P = (u, v) => wp(m.at(u, v), v), NV = 13, A = [], B = [], ends = o.ends ?? 5, S = o.seed ?? 1, cut = o.tipV ?? .16;
  for (let i = 0; i <= NV; i++) { const v = (i / NV) ** 1.7 * (1 - cut * .7); A.push(P(0, v)); B.push(P(1, v)); }
  const wt = Array.from({ length: ends }, (_, i) => .35 + hash(i, S + 6)), sm = wt.reduce((a, b) => a + b, 0), tips = []; let u0 = 0, pv = [0, 1 - cut * .7];   // locks of uneven width, each ends in a soft hook
  for (let i = 0; i < ends; i++) { const u1 = u0 + wt[i] / sm, cu = (u0 + u1 < 1 ? -1 : 1) * .32 * (u1 - u0), tp = [lerp(u0, u1, .5) + cu * 1.5, 1 - cut * .7 * hash(i, S + 2) ** 1.5], nx = i < ends - 1 ? [u1, 1 - cut * (.95 + .8 * hash(i, S + 3))] : [1, 1 - cut * .7], md = (a, b) => P(clamp(lerp(a[0], b[0], .45) - cu * .5, -.05, 1.05), lerp(a[1], b[1], .55)); tips.push(md(pv, tp), [...P(tp[0], tp[1]), 1], md(nx, tp)); if (i < ends - 1) tips.push([...P(...nx), 1]); pv = nx; u0 = u1; }
  const d = path([...A, ...tips, ...B.reverse()]);
  let s = inked(d, o.base ?? M.hair, o.inkw ?? lw(o.k)), inn = "";
  for (const [u, v0, v1, w, c] of o.sheens ?? []) { const pts = Array.from({ length: 7 }, (_, i) => P(clamp(u + .02 * Math.sin(i * 1.3 + S)), lerp(v0, v1, i / 6))); inn += brush(pts, [0, .55, .95, 1, .85, .5, 0].map((q) => q * w * o.k), c ?? M.sheen); }
  return { svg: s + clip(d, inn), d, P };
}
const sheenSet = (n, seed, w = .034, v0 = .02, v1 = .93) => Array.from({ length: n }, (_, i) => { const h = hash(i, seed), a = lerp(v0, .3, h * h); return [(i + .12 + .76 * hash(i, seed + 1)) / n, a, Math.min(v1, a + .3 + .6 * hash(i, seed + 2)), w * (.3 + 1.2 * hash(i, seed + 3) ** 1.6)]; });

// ---------- the face. Units hh, origin = head centre, crown -.5, chin .507; drawn from the front, put on a slightly round face and turned
const C0 = [[0, -.47], [.15, -.43], [.24, -.32], [.268, -.18], [.273, -.05], [.27, .08], [.252, .2], [.212, .32], [.142, .43], [.064, .494], [0, .507]];
const CF = [[.09, -.47], [.2, -.42], [.268, -.31], [.29, -.17], [.28, -.045], [.29, .075], [.273, .19], [.245, .31], [.2, .42], [.15, .488], [.1, .507]];
const CN = [[-.09, -.47], [.08, -.44], [.2, -.33], [.25, -.18], [.257, -.05], [.252, .08], [.225, .2], [.165, .325], [.065, .435], [-.04, .494], [-.1, .507]];   // near side, mirrored
const SEAM = [[-.012, -.5], [-.012, -.40], [-.002, -.31], [-.016, -.22], [-.006, -.12], [-.02, -.04], [-.014, .05], [-.04, .12], [-.046, .175], [-.07, .2], [-.104, .245], [-.108, .295], [-.09, .345], [-.064, .39], [-.074, .45], [-.05, .53]];
const HOLE = [[-.06, -.20], [-.10, -.238], [-.132, -.205], [-.172, -.232], [-.21, -.18], [-.25, -.17], [-.226, -.09], [-.255, -.03], [-.37, -.01], [-.38, .15], [-.35, .29], [-.262, .305], [-.212, .268], [-.18, .33], [-.138, .285], [-.122, .215], [-.08, .178], [-.09, .11], [-.046, .055], [-.064, -.015], [-.036, -.07], [-.074, -.13]];
const TERM = [[.0, -.52], [-.004, -.40], [.0, -.28], [-.012, -.14], [-.018, -.05], [-.012, .04], [-.004, .12], [-.006, .165], [-.03, .198], [-.044, .25], [-.034, .29], [-.042, .34], [-.018, .40], [-.022, .46], [-.026, .56]];
//  the pieces: shape (hh, own centre), where it hangs, turn deg, home in the hole
const SH = [[[-.13, .03, 1], [-.07, -.09], [.05, -.13], [.15, -.115, 1], [.075, -.055], [.04, .015], [.045, .12, 1], [-.03, .055]], [[-.11, .09, 1], [-.04, -.05], [.12, -.1, 1], [.075, -.01], [.07, .09, 1], [-.02, .05]], [[-.075, .14, 1], [-.08, -.02], [.05, -.14, 1], [.045, -.05], [.09, -.01, 1], [-.0, .04]], [[-.05, -.12, 1], [.065, -.075, 1], [.05, .02], [.07, .13, 1], [-.03, .07], [-.065, -.02]]];
const PIECES = [[0, -.52, -.45, 0, -.2, -.12], [1, -.30, -.50, 6, -.12, -.16], [2, -.60, -.13, 0, -.24, -.02], [3, -.55, .15, 0, -.24, .1], [3, -.60, .47, 24, -.2, .2], [1, -.485, .78, 60, -.14, .24], [2, -.43, -.21, 26, -.16, .02], [3, -.36, .37, -40, -.18, .16]];

export function izHead(o) {
  const { x, y, k, t = 0, seed = 1 } = o, yaw0 = (((o.yaw ?? 0) + 540) % 360) - 180, behind = Math.abs(yaw0) > 80, yaw = clamp(yaw0, -50, 50), yu = yaw / 45, pit = (o.pitch ?? 0) * D2R, roll = (o.roll ?? 0) * D2R, cr = Math.cos(roll), sr = Math.sin(roll), w = lw(k);
  const T = ([a, b]) => [x + (a * cr - b * sr) * k, y + (a * sr + b * cr) * k], TT = (A) => A.map((p) => (p[2] ? [...T(p), 1] : T(p)));
  const A = yaw * .42 * D2R, PR = (p, z = 0) => { const pc = clamp(p[0], -.295, .295), th = Math.asin(pc / .3), xx = p[0] - pc + .3 * Math.sin(th + A) + z * Math.sin(yaw * D2R), dep = .26 * Math.cos(th + A) + z; return [xx, p[1] * (1 - .12 * Math.abs(Math.sin(pit))) + dep * Math.sin(pit) * .62, p[2]]; };
  const F = (A2, z = 0) => TT(A2.map((p) => PR(p, z))), D = (A2, closed = true, z = 0) => path(F(A2, z), closed), Fp = (p, z) => T(PR(p, z));
  const drop = Math.sin(pit) * .05;
  // hair falls straight down whatever the head does; the tips lag
  const hr = o.hair ?? {}, len = hr.len ?? 2.7, lift = clamp(hr.lift ?? 0), past = o.past, warp = (side, ph = 0) => (p, v) => {   // p in screen px
    let dx = 0, dy = 0; if (past) { const q = past(t - .26 * v), n = past(t); dx = (q.x - n.x) * v ** .6; dy = (q.y - n.y) * v * .5; }
    const v2 = v * v, sw = Math.sin(t * .9 + ph + v * 2.4 + seed); dx += k * v2 * (.02 + .10 * lift) * sw * Math.min(1.6, len / 2.7); dx += k * lift * v2 * side * (.32 * len) * (.8 + .2 * Math.sin(ph * 3)); dy -= k * lift * v2 * len * (.30 + .06 * Math.sin(t * .7 + ph * 2));
    return [p[0] + dx, p[1] + dy];
  };
  // hair point: the top turns with the head, below the chin it hangs plumb
  const Hh = (p) => { const u = ss(.1, .8, p[1]), a = T(p), b = [x + (p[0] - .35 * sr * 1) * k, y + p[1] * k]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), p[2]]; };
  const at = { head: { x, y, k }, crown: T([0, -.5]), chin: Fp([0, .507]), mouth: Fp([0, .29]), eyeL: Fp([.135, .012]), eyeR: Fp([-.135, .012]), eyeHole: Fp([-.16, .03]), ear: T([-.27 * (yaw < 0 ? -1 : 1), .06]), neck: [x - .1 * sr * k, y + .56 * k] };
  logHead({ owner: "izanami", head: [x, y], rot: o.roll ?? 0, headH: k, headW: .78 * k, jaw: [x, y + .38 * k], neckTop: [x, y + .38 * k], neckBase: [x, y + .74 * k], k: 1, view: behind ? "back" : "front", hidden: true });

  if (behind) {   // ---- from behind: the fall of hair, a line of cheek and lashes
    const m = yaw0 < 0 ? -1 : 1, a = Math.abs(yaw0), c = 1 - ss(138, 166, a), X = (A2) => A2.map(([px, py, q]) => T([px * m, py + drop, q].slice(0, 2)).concat(q ? [1] : [])), e = exprOf(o.expr), up = -.012 * e.ck;
    let s = "";
    if (c > .02) {
      const sk = [[.12, -.3], [.245, -.27], [.276, -.16], [.266, -.06], [.284, .06 + up], [.272, .19], [.236, .31], [.15, .4], [.02, .44], [0, 0]].map(([px, py]) => [px - .09 * (1 - c), py]), d = path(X(sk));
      s += inked(d, M.wskin, w) + clip(d, fillP(path(X([[.0, .45], [.25, .34], [.2, .24], [.17, .1], [.19, -.1], [.1, -.3], [0, 0]])), M.wskinS, .6) + fillP(path(X([[.235, .06], [.285, .05], [.285, .16], [.24, .17]])), M.blush, .3 + .25 * e.ck));
      const q = [.272 - .09 * (1 - c), -.012]; s += [[0, 0, .034, -.018], [-.006, -.012, .026, -.032], [-.004, .01, .03, .0]].map(([a0, b0, a1, b1]) => brush(X([[q[0] + a0 - .02, q[1] + b0 + .004], [q[0] + a0 + a1 * .5, q[1] + b0 + b1 * .35], [q[0] + a0 + a1, q[1] + b0 + b1]]), [.016 * k, .011 * k, 1], E.ink)).join("");
      if (e.ck > .4) s += line(path(X([[.222, .035], [.24, .05], [.262, .046]].map(([px, py]) => [px - .09 * (1 - c), py])), false), w * .4, M.wskinS);
      if (o.tear > 0) { const u = o.tear, p = X([[lerp(.262, .24, u) - .09 * (1 - c), lerp(.03, .3, u)]])[0]; s += tearDrop(p, .026 * k); }
    }
    const R = [[.0, -.5], [.17, -.46], [lerp(.33, .262, c), lerp(-.36, -.35, c)], [lerp(.385, .235, c), -.12], [lerp(.40, .20, c), .1], [lerp(.42, .235, c), .4], [.46, .8], [.54, 1.4], [.62, 2.1], [.66, len]], Lf = [[0, -.5], [-.18, -.47], [-.33, -.36], [-.39, -.12], [-.41, .1], [-.43, .4], [-.48, .8], [-.56, 1.4], [-.64, 2.1], [-.68, len]];
    const W = hr.wide ?? ((yy) => 1), fit = (A2) => A2.map(([px, py]) => { const yy = py <= .8 ? py : lerp(.8, len, (py - .8) / (len - .8)); return Hh([px * m * (yy > .8 ? W(yy) : 1), py > .8 ? py * (len / A2[A2.length - 1][1]) : py]); });
    const f = fall(m > 0 ? fit(Lf) : fit(R), m > 0 ? fit(R) : fit(Lf), { k, seed: seed + 3, ends: hr.ends ?? 9, tipV: hr.tipV ?? .1, sheens: sheenSet(9, seed + 9, .075 * (hr.sheen ?? 1), .04).map((q) => [q[0], q[1] + .03, q[2], q[3]]), warp: warp(m * .25, 1), inkw: w });
    return { back: "", front: s + f.svg, at: { ...at, eyeL: X([[.26, 0]])[0].slice(0, 2), mouth: X([[.2, .28]])[0].slice(0, 2) }, hole: null };
  }

  const e = exprOf(o.expr), talk = clamp(o.talk ?? 0), bl = clamp(o.blink ?? izBlink(t, seed)), lk = o.look ?? [0, 0], half = o.dark === "half", br = half ? 0 : clamp(o.broken ?? 1), wet = clamp(o.wet ?? e.wet);
  const u = clamp(Math.abs(yu), 0, 1.12), right = yaw >= 0 ? LL(C0, CF, u) : LL(C0, CN, u), left = yaw >= 0 ? LL(C0, CN, u) : LL(C0, CF, u), adj = ([px, py]) => [px, py + drop * ss(-.4, .5, py) * (py > .3 ? 1.6 : 1)];
  if (br > 0) left.forEach((p, i) => { left[i] = [p[0] + br * [0, 0, 0, .012, .042, .062, .062, .03, 0, 0, 0][i], p[1]]; });   // burst open at the cheek: the night goes on out to the hair
  const face = path(TT([...right.map(adj), ...mirX(left).reverse().slice(1, -1).map(adj)])), Rin = right.map(adj), Lin = mirX(left).map(adj);
  const lit = o.light?.from ? Math.sign(o.light.from[0] - x) || 1 : 1, flame = o.light?.kind === "flame", BL = mix(M.wskin, M.blush, .75), warmth = 1 - .7 * e.cool;
  // ---- skin and its two tones
  const skin = (sideLit) => {
    let s = "", S = -sideLit;   // S = the shaded side
    const edge = S > 0 ? Rin : Lin, sh = edge.slice(2, 9).map(([px, py], i) => [px - S * [.02, .034, .04, .036, .04, .05, .03][i], py]);
    s += fillP(path(TT([...edge.slice(1, 11).map(([px, py]) => [px + S * .06, py]), ...sh.reverse()])), M.wskinS, .55);
    s += fillP(D([[-.3, -.5], [.3, -.5], [.29, -.1], [.262, -.12], [.232, -.235], [.13, -.325], [0, -.365], [-.13, -.325], [-.232, -.235], [-.262, -.12], [-.29, -.1]]), M.wskinS, .6);   // the hair's shade on the forehead
    s += fillP(D(flame ? [[-.1, .44], [-.02, .41], [.09, .425], [.17, .35], [.215, .24], [.24, .3], [.12, .47], [0, .5]] : [[.03, .43], [.08, .415], [.14, .36], [.12, .44], [.05, .475]]), M.wskinL, flame ? .5 : .4);
    s += fillP(D([[.06, .115], [.115, .092], [.19, .085], [.235, .06], [.24, .1], [.19, .145], [.11, .15]]), M.wskinL, .3) + (br ? "" : fillP(D([[-.06, .115], [-.115, .092], [-.19, .085], [-.235, .06], [-.24, .1], [-.19, .145], [-.11, .15]]), M.wskinL, .3));
    for (const q of br ? [1] : [1, -1]) s += fillP(D([[.095 * q, .15], [.15 * q, .112], [.215 * q, .118], [.235 * q, .165], [.2 * q, .215], [.13 * q, .212]]), BL, (.13 + .16 * e.ck) * warmth) + fillP(D([[.125 * q, .155], [.165 * q, .135], [.21 * q, .145], [.205 * q, .185], [.15 * q, .19]]), BL, (.10 + .17 * e.ck) * warmth);
    return s;
  };
  // ---- one eye. q = +1 her left
  const eye = (q) => {
    const c = [.136 * q, .012 - .004 * e.ck], uo = e.uo * (1 - bl * .98), G = ([a, b]) => [c[0] + a * q, c[1] + b], low = [[-.083, .017, 1], [-.05, .029], [-.002, .036], [.05, .024], [.09, -.012, 1]], ll = low.map(([a, b, z], i) => [a, b - e.ll * [0, .014, .022, .014, 0][i], z]);
    const top = [[-.083, .017, 1], [-.052, -.022], [-.004, -.047], [.05, -.039], [.09, -.012, 1]].map(([a, b, z], i) => [a, lerp(ll[i][1] - .001 + (uo < .4 ? [0, -.006, -.010, -.006, 0][i] : 0), b, clamp(uo)) - Math.max(0, uo - 1) * .01, z]), dn = clamp((lk[1] > 0 ? lk[1] : 0) + e.ly);
    const tp = top.map(([a, b, z], i) => [a, b + dn * [0, .010, .014, .010, 0][i], z]), shape = D([...tp.map(G).map((p, i) => [...p, tp[i][2]]), ...ll.slice(1, -1).reverse().map(G)]);
    const ix = lk[0] * .032 * q, iy = -.004 + (lk[1] + e.ly) * .017, I = (rx, ry, dx = 0, dy = 0) => D(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU; return G([ix + dx + rx * Math.cos(a) * (1 + .02 * Math.sin(a * 3 + 1)), iy + dy + ry * Math.sin(a)]); }));
    let s = "";
    if (uo > .06) {
      const inn = fillP(D([[-.1, -.06], [.1, -.06], [.1, .0], [.05, -.022], [0, -.028], [-.05, -.008], [-.1, .02]].map(G)), mix(M.wskinS, E.ink, .12), .42)
        + fillP(I(.0445, .047), E.ink) + fillP(I(.039, .0415), E.iris) + fillP(D([[-.034, .004], [-.02, .014], [0, .018], [.02, .014], [.034, .004], [.024, .03], [0, .04], [-.024, .03]].map(([a, b]) => G([a + ix, b + iy]))), mix(E.iris, flame ? E.flame : M.wskin, .42), .75) + fillP(I(.020, .0215), E.pupil)
        + fillP(I(.0115 + .0055 * e.gl, .013 + .006 * e.gl, -.015 * q + (flame ? .004 : 0), -.017), E.glint) + fillP(I(.0055, .006, .017 * q, .019), E.glint, .85) + (wet > .1 ? brush(F(ll.map(([a, b]) => G([a * .86, b - .005]))), [0, .009, .012, .010, 0].map((v) => v * k * wet), E.tear, .9) : "");
      s += `<path d="${shape}" fill="${mix(E.white, M.wskin, .16)}"/>` + clip(shape, inn);
      s += brush(F(ll.slice(1).map(G)), [0, .35, .5, .3].map((v) => v * w), mix(M.wskinS, E.ink, .45));
    }
    // the upper lid: one swelling stroke with a wing, three lashes
    const lid = tp.map(G).map((p) => p.slice(0, 2)), wing = G([.112, lerp(tp[4][1] + .008, tp[4][1] - .020, clamp(uo * 1.3))]);
    s += brush(F([...lid, wing]), [.3, .9, 1.25, 1.5, 1.6, .2].map((v) => v * Math.max(2.6, .0165 * k)), E.ink);
    for (const [i, a0, b0, a1, b1] of [[0, .062, -.030, .094, -.052], [1, .040, -.040, .062, -.068], [2, .080, -.018, .118, -.036]]) { const cl = clamp(uo * 1.2), y0 = lerp(ll[3][1], b0 + dn * .01, cl), y1 = lerp(ll[3][1] + .026, b1 + dn * .012, cl); s += brush(F([G([a0, y0]), G([(a0 + a1) / 2 + .003, (y0 + y1) / 2 + .003]), G([a1, y1])]), [.011 * k, .007 * k, .6], E.ink); }
    // fold, soft lid shade, the smile's crease under the eye
    const fo = [[-.06, -.030], [-.03, -.058], [.012, -.072], [.06, -.062], [.1, -.040]].map(([a, b]) => [a, b + (1 - clamp(uo)) * .018 + dn * .006]);
    s += brush(F(fo.map(G)), [0, .42, .55, .5, 0].map((v) => v * w), mix(M.wskinS, E.ink, .38));
    if (e.ck > .3 || e.ll > .25) s += brush(F([[-.05, .056], [-.005, .064], [.05, .052], [.078, .036]].map(G)), [0, .3, .3, 0].map((v) => v * w), M.wskinS, clamp(Math.max(e.ck, e.ll) * 1.1));
    // brow: straight, fine, a little uneven between the two
    const dy = (q > 0 ? 0 : .004), Bp = [[.050 - e.bx, -.112 + e.bi], [.095, -.130 + e.bi * .45 + e.bo * .3], [.155, -.133 + e.bo * .7], [.226, -.105 + e.bo]].map(([a, b]) => [a * q, b + dy - .006 * (e.uo > .95 ? 1 : 0)]);
    return s + brush(F(Bp), [.011, .021, .017, .002].map((v) => v * k), mix(M.hair, M.wskinS, .06));
  };
  // ---- nose and mouth
  const nose = () => fillP(D([[.018, -.09], [.034, -.06], [.022, .02], [.03, .1], [.05, .155], [.036, .182], [.012, .186], [.02, .13], [.008, .02]].map(([a, b]) => [a * -(lit), b]), true, .02), M.wskinS, half ? 0 : .5)
    + brush(F([[-.040, .160], [-.046, .178], [-.030, .188]], .02), [0, .7, 0].map((v) => v * w), mix(E.ink, M.wskinS, .25)) + brush(F([[.043, .157], [.049, .176], [.034, .187]], .02), [0, .75, 0].map((v) => v * w), mix(E.ink, M.wskinS, .2)) + brush(F([[-.016, .192], [.002, .199], [.02, .191]], .03), [0, .55, 0].map((v) => v * w), mix(E.ink, M.wskinS, .3))
    + fillP(D([[-.012, .135], [.004, .125], [.014, .14], [.006, .16], [-.008, .156]], true, .03), M.wskinL, .8);
  const mouth = () => {
    const mw = e.mw * (1 - .1 * talk), op = Math.max(e.op, 0) + talk * .034, my = .292, cL = my - e.cr, cR = my - e.cr - e.cx, up = [[-mw, cL, 1], [-mw * .62, my - .012 - op * .3], [-.016, my - .023 - op * .35], [0, my - .017 - op * .35, 1], [.017, my - .024 - op * .35], [mw * .62, my - .013 - op * .3], [mw, cR, 1]], md = [[-mw * .5, my - .001 - e.cr * .15], [-.012, my + .0035], [0, my + .001], [.012, my + .0035], [mw * .5, my - .001 - e.cr * .15]];
    const lo = [[mw * .66, my + .015 + op * .75 - e.cr * .4], [.022, my + .031 + op * 1.0], [-.02, my + .031 + op * 1.0], [-mw * .66, my + .015 + op * .75 - e.cr * .4]], lipD = mix(M.lip, E.ink, .3); let s = "";
    s += fillP(D([...up, ...lo]), M.lip) + fillP(D([...up, ...[...md].reverse()]), lipD, .55);
    if (op > .004) { const g = D([[-mw * .86, cL + .002, 1], ...md.map(([a, b]) => [a, b - op * .34]), [mw * .86, cR + .002, 1], [mw * .5, my + .003 + op * .62], [0, my + .006 + op * .82], [-mw * .5, my + .003 + op * .62]]); s += fillP(g, M.throat) + (op > .016 ? clip(g, fillP(D([[-mw * .6, my - .03], [mw * .6, my - .03], [mw * .55, my - op * .2 + .002], [0, my - op * .16 + .006], [-mw * .55, my - op * .2 + .002]]), M.tooth, .95)) : ""); }
    else s += brush(F([[-mw, cL], ...md, [mw, cR]]), [.3, .6, .7, .5, .7, .6, .3].map((v) => v * w * .85), mix(E.ink, M.lip, .15));
    s += fillP(D([[.0, my + .017 + op * .9], [.02, my + .014 + op * .86], [.026, my + .02 + op * .9], [.008, my + .024 + op * .92]]), mix(M.lip, M.wskinL, .55), .8);
    s += fillP(D([[-.03, my + .044 + op], [0, my + .040 + op], [.032, my + .043 + op], [.016, my + .058 + op], [-.014, my + .058 + op]]), M.wskinS, .5);
    for (const q of [-1, 1]) if (e.ck > 9) s += brush(F([[(mw + .024) * q, my - .052], [(mw + .038) * q, my - .024], [(mw + .031) * q, my + .006]]), [0, (q > 0 ? .62 : .42) * w, 0], mix(M.wskinS, E.ink, .2), clamp(e.ck));   // the laugh line, deeper on her left
      else s += brush(F([[(mw + .004) * q, (q > 0 ? cR : cL) - .003], [(mw + .012) * q, (q > 0 ? cR : cL) + .007]]), [.5 * w, 0], M.wskinS, .9);
    return s;
  };
  let s = inked(face, M.wskin, w), inn = skin(lit) + (br || half ? "" : eye(-1)) + eye(1) + nose() + mouth();
  // ---- the shell half
  let over = "", snk = { back: "", front: "" }; const hole = D(HOLE.map((p) => [p[0], p[1], 1]));
  if (br > 0) {
    const jit = (i) => talk * .004 * Math.sin(t * 41 + i * 2.1), sd = D([...SEAM.map((p) => [...p, 1]), [-.45, .56, 1], [-.45, -.52, 1]]), shC = mix(M.shell, E.white, .4), wh = mix(M.shell, E.white, .8);
    let g = fillP(sd, shC) + fillP(D([[-.3, -.5], [0, -.5], [0, -.36], [-.06, -.335], [-.14, -.30], [-.2, -.24], [-.235, -.14], [-.25, -.02], [-.3, 0]]), M.shellD, .55) + fillP(D([[-.05, .1, 1], [-.02, -.02, 1], [-.03, .08, 1], [-.06, .165, 1], [-.1, .215, 1], [-.095, .185, 1]]), M.shellD, .6) + fillP(D([[-.22, .34], [-.15, .37], [-.08, .43], [-.07, .52], [-.2, .5]]), M.shellD, .6) + fillP(D([[-.16, -.275], [-.10, -.31], [-.04, -.32], [-.05, -.27], [-.11, -.262]]), wh, .9);
    const cr1 = [[[-.10, -.238], [-.085, -.285], [-.115, -.315], [-.10, -.37], [-.12, -.44]], [[-.085, -.285], [-.052, -.30], [-.04, -.335]], [[-.172, -.232], [-.19, -.27], [-.175, -.30], [-.205, -.34]], [[-.036, -.07], [-.022, -.085], [-.008, -.08]], [[-.074, -.13], [-.05, -.15], [-.052, -.18], [-.018, -.2]], [[-.046, .055], [-.03, .075], [-.034, .10]], [[-.18, .33], [-.165, .365], [-.18, .40]], [[-.165, .365], [-.13, .385], [-.115, .43], [-.13, .47]], [[-.122, .215], [-.105, .235]], [[-.226, -.09], [-.25, -.10], [-.27, -.09]]];
    for (const [i, c] of cr1.entries()) g += brush(F(c.map((p) => [...p])), c.map((_, j) => w * (.62 - .5 * j / (c.length - 1)) * (i % 3 ? .8 : 1)), E.ink);
    g += brush(F(SEAM.map((p) => [p[0] - .006, p[1] + .004])), SEAM.map(() => w * .5), wh) + line(path(F(SEAM.map((p) => [...p, 1])), false), w * .55);
    // the hole: cut edge with a lit thickness, night, stars, the snake
    const cx = -.17, cy = .035, H2 = HOLE.map(([a, b]) => { const f = br; return [lerp(cx, a, f * 1.06), lerp(cy, b, f * 1.32), 1]; }), dh = D(H2), nt = D(H2.map(([a, b]) => [a + (a > -.2 ? -.017 : .004), b + (b < .05 ? .019 : -.010), 1]));
    g += inked(dh, wh, w * .9) + clip(dh, fillP(D(H2.map(([a, b]) => [a + .006, b - .012, 1])), M.shellD, .55));
    let ng = fillP(nt, M.void); const deep = mix(M.void, E.snakeDeep, .26), deep2 = mix(M.void, E.snakeDeep, .5);
    ng += clip(nt, fillP(D([[-.34, -.06], [-.24, -.12], [-.14, -.10], [-.08, -.02], [-.12, .02], [-.2, -.03], [-.27, .04], [-.33, .16]]), deep) + fillP(D([[-.32, .3], [-.27, .16], [-.18, .15], [-.1, .2], [-.13, .24], [-.2, .21], [-.25, .27]]), deep) + fillP(D([[-.28, .02], [-.21, -.05], [-.13, -.04], [-.17, -.015], [-.23, .02], [-.265, .08]]), deep2, .55)
      + Array.from({ length: 13 }, (_, i) => { const px = -.345 + .27 * ((i * .618 + .1) % 1), py = -.17 + .44 * (i + .5) / 13, z = (.0055 + .0075 * hash(i, 41) ** 2) * (.8 + .2 * Math.sin(t * (1.1 + hash(i, 5)) + i * 2)); return `<path d="M${[[0, -2.4], [.5, -.5], [2, 0], [.5, .5], [0, 2.4], [-.5, .5], [-2, 0], [-.5, -.5]].map(([a, b]) => Fp([px + a * z, py + b * z]).map(r1).join(",")).join("L")}Z" fill="${E.snakeCore}" opacity="${op2(.55 + .4 * hash(i, 43))}"/>`; }).join(""));
    if (o.snake !== null) {
      const sn = o.snake ?? {}, br2 = 1 + .045 * (1 - clamp(sn.wake ?? 0)) * Math.sin(t * 1.9), sp = Array.from({ length: 23 }, (_, i) => { const q = i / 22, a = 1.15 + q * (TAU * 2 - .1), rx = lerp(.108, .088, q), ry = lerp(.070, .058, q) * br2, tl = .22 * Math.sin(a * .5 + .6), X1 = rx * Math.cos(a), Y1 = ry * Math.sin(a); return [-.172 + .012 * Math.sin(a * .5 + 2) + X1 * Math.cos(tl) - Y1 * Math.sin(tl), .195 - .150 * q * br2 + X1 * Math.sin(tl) + Y1 * Math.cos(tl)]; }), way = [...sp, [-.150, .108], [-.250, .122], [-.335, .082], [-.41, .06], [-.485, .125], [-.44, .235], [-.30, .30], [-.235, .395], [-.31, .50], [-.385, .60]];
      const pt = way.map((p, i) => (i < 25 ? Fp(p) : T(p))), rl = ruler(sample(pt, 7)), s0 = ruler(sample(pt.slice(0, 24), 7)).total, s1 = ruler(sample(pt.slice(0, 26), 7)).total, sH = lerp(s0, rl.total, ss(0, 1, clamp(sn.out ?? 0)));
      snk = snake({ smooth: true, headK: 1.32 - .28 * ss(0, .5, clamp(sn.out ?? 0)), path: pt, at: sH, len: s0 * .98 + (rl.total - s0) * .62, tail: true, wAt: (q) => k * lerp(.056, .080, ss(s0 / rl.total * .9, 1, q)), w: k * .078, seg: .036 * k, amp: .12, wake: clamp(sn.wake ?? 0), eyes: clamp(sn.wake ?? 0), look: sn.look, t, seed: seed + 2, split: s1 / rl.total });
      ng += clip(nt, snk.back); at.snake = snk.at.head;
    }
    g += ng + line(nt, w * .45, mix(E.ink, M.void, .5));
    inn += clip(sd, g);
    // the pieces in the air: turn slowly, shake a little when she speaks
    over = PIECES.map(([si, px, py, r0, hx, hy], i) => {
      const b = ss(0, 1, br), a = (r0 * b + 7 * Math.sin(t * .42 + i * 1.9 + seed) + talk * 2.2 * Math.sin(t * 33 + i)) * D2R, tw = .86 + .14 * Math.cos(t * .5 + i * 2.3), c = [lerp(hx, px, b) + .008 * Math.sin(t * .55 + i) + jit(i), lerp(hy, py, b) + .012 * Math.sin(t * .47 + i * 1.7) + jit(i + 9)], z = (i === 6 || i === 7 ? .62 : i === 5 ? .72 : .92) * lerp(.6, 1, b);
      const Q = ([p, q, cc], ox = 0, oy = 0) => [...T([c[0] + (p * tw * Math.cos(a) - q * Math.sin(a)) * z + ox, c[1] + (p * tw * Math.sin(a) + q * Math.cos(a)) * z + oy]), ...(cc ? [1] : [])], sh = SH[si], th = .013;
      const f = path(sh.map((p) => Q(p))), bk = path(sh.map((p) => Q(p, th * (1 + .4 * Math.sin(t * .5 + i)), th * 1.1)));
      return inked(bk, M.shellD, w * .85) + inked(f, mix(M.shell, E.white, .4), w * .7) + clip(f, fillP(path(sh.map((p) => Q([p[0] + .06, p[1] + .045]))), M.shellD, .4)) + brush([Q([-.02, -.05]), Q([.0, -.01]), Q([-.012, .02])], [0, w * .38, 0], mix(M.shellD, E.ink, .35)) + line(path(sh.slice(0, 4).map((p) => Q(p, .004, .005)), false), w * .32, mix(M.shell, E.white, .6));
    }).join("");
  }
  if (o.tear > 0) {   // one tear: a wet track, then the drop
    const q = clamp(o.tear), tr = [[.150, .046], [.158, .12], [.152, .21], [.122, .31], [.098, .40], [.085, .47], [.08, .56]], rl = ruler(sample(F(tr), 5)), p = rl.at(q * rl.total), pts = Array.from({ length: 6 }, (_, i) => rl.at(q * rl.total * i / 5).slice(0, 2));
    inn += brush(pts, [.3, 1, 1.1, 1.1, 1, .8].map((v) => v * .010 * k), E.tear, .55); over += q > .82 ? tearDrop(p, .034 * k) : ""; if (q <= .82) inn += tearDrop(p, .034 * k * (.6 + .4 * ss(0, .15, q)));
  }
  if (half) { const d = D([...TERM, [-.299, .6], [-.299, -.55]]), soft = D([...TERM.map(([a, b], i) => [a + .012 + .016 * Math.sin(i * .9 + .6) ** 2, b]), [-.299, .6], [-.299, -.55]]); inn += fillP(soft, mix(M.wskinS, M.gapDark, .35), .75) + fillP(d, M.gapDark) + fillP(face, "none"); }
  s += clip(face, inn) + line(face, w);
  if (half) s += clip(D([...TERM.map(([a, b]) => [a - .004, b]), [-.299, .6], [-.299, -.55]]), line(face, w * 1.6, mix(M.gapDark, M.sheen, .3)));
  // ---- hair: two front falls from the middle parting, the mass behind
  const near = yu, inn2 = (E2, S) => [[PR([0, -.5])[0] * .8, -.5], ...[[.0, -.385], [.10, -.352], [.185, -.268], [.236, -.16]].map(([a, b]) => PR([a * S, b])).map((p) => [p[0], p[1]]), ...E2.slice(4, 7).map(([a, b]) => [a - S * .010, b]), [E2[7][0] * .4 + S * .272 * .6, .36], [S * (.292 + .02 * near * S), .6], [S * .335, .92], [S * .40, 1.35], [S * .455, 1.9], [S * .5, 2.7]], out2 = (S) => { const z = -near * S * .045; return [[PR([0, -.5])[0] * .8, -.503], [S * (.10 + z * .3), -.498], [S * (.225 + z), -.445], [S * (.315 + z), -.34], [S * (.365 + z), -.18], [S * (.395 + z), .02], [S * (.43 + z), .22], [S * (.475 + z), .42], [S * (.53 + z * .5), .68], [S * .585, 1.0], [S * .635, 1.4], [S * .69, 1.95], [S * .735, 2.7]]; };
  const ext = (A2) => A2.map(([a, b], i) => (b > 1.1 ? Hh([a * (1 + .1 * Math.max(0, len - 2.7) * (b - 1.1) / 1.6), lerp(1.1, len, (b - 1.1) / 1.6)]) : Hh([a, b])));
  let hf = "";
  if (hr.front !== false) for (const S of [-1, 1]) {
    const dk = half && S < 0, a = ext(inn2(S > 0 ? Rin : Lin, S)), b = ext(out2(S)), sh = sheenSet(5, seed + 20 + S, .038, .05).map((q) => [q[0], q[1], q[2], q[3], dk ? mix(M.hair, M.gapDark, .4) : undefined]);
    if (!dk) sh.push([.93, .03, .5, .03], [.12, .10, .62, .02]);
    const f = fall(S > 0 ? a : b, S > 0 ? b : a, { k, seed: seed + S, ends: 4, tipV: .12, sheens: S > 0 ? sh : sh.map((q) => [1 - q[0], ...q.slice(1)]), warp: warp(S * .8, S), base: dk ? M.gapDark : M.hair, inkw: w }); hf += f.svg;
    if (o.light?.kind === "blue" || o.light?.kind === "day") { if (S === -lit || o.light.kind === "day" && S === lit) hf += dk ? "" : line(path(b.slice(1, 11).map((p) => [p[0] - S * w * .9, p[1] + w * .3]), false), w * .38, o.light.kind === "day" ? E.rimDay : E.rimBlue, .8); }
  }
  // loose strands: one across her left temple, two at the parting
  hf += brush([Hh(PR([.04, -.385])), Hh(PR([.12, -.30])), Hh(PR([.205, -.17])), Hh([Rin[4][0] - .022, -.03]), Hh([Rin[5][0] - .03 + .006 * Math.sin(t * 1.3), .12]), Hh([Rin[6][0] - .018 + .01 * Math.sin(t * 1.3 - .5), .235])], [.4, .7, .8, .7, .55, .1].map((v) => v * w * .8), M.hair);
  if (!half) hf += brush([Hh(PR([-.03, -.385])), Hh(PR([-.11, -.31])), Hh([Lin[3][0] + .035, -.17]), Hh([Lin[4][0] + .016, -.04])], [.3, .6, .6, 0].map((v) => v * w * .7), M.hair);
  const bw = [[.17, -.44], [.40, -.05], [.50, .45], [.66, .95], [.80, 1.5], [.92, 2.1], [1.0, 2.7]], bl2 = bw.map(([a, b]) => Hh([-(a + .03 * yu), b > 1.1 ? lerp(1.1, len * 1.02, (b - 1.1) / 1.6) : b])), brr = bw.map(([a, b]) => Hh([a - .03 * yu, b > 1.1 ? lerp(1.1, len * 1.02, (b - 1.1) / 1.6) : b])), wd = 1 + .16 * Math.max(0, len - 2.7), widen = (A2) => A2.map((p, i) => [x + (p[0] - x) * lerp(1, wd, i / 6), p[1]]);
  const hb = fall(widen(bl2), widen(brr), { k, seed: seed + 7, ends: 8, tipV: .2, base: mix(M.hair, M.hairS, .6), sheens: [[.04, .12, .8, .04], [.1, .3, .95, .03], [.16, .45, .9, .025], [.85, .4, .92, .025], [.91, .28, .9, .035], [.965, .1, .78, .04]].map((q) => [...q, mix(M.sheen, M.hair, half && q[0] < .5 ? .9 : .25)]), warp: (p, v) => { const S = clamp((p[0] - x) / (k * .8), -1, 1); return warp(S, p[0] / k * 1.4)(p, v); }, inkw: w });
  return { back: hb.svg, front: s + hf + snk.front + over, at, hole: br > 0 ? hole : null };
}
function tearDrop([a, b], r) { return `<path d="M${r1(a)},${r1(b - r * 1.7)}C${r1(a + r * .25)},${r1(b - r * .7)} ${r1(a + r * .85)},${r1(b - r * .2)} ${r1(a + r * .8)},${r1(b + r * .35)}C${r1(a + r * .7)},${r1(b + r * 1.05)} ${r1(a - r * .7)},${r1(b + r * 1.05)} ${r1(a - r * .8)},${r1(b + r * .35)}C${r1(a - r * .85)},${r1(b - r * .2)} ${r1(a - r * .25)},${r1(b - r * .7)} ${r1(a)},${r1(b - r * 1.7)}Z" fill="${E.tear}" stroke="${mix(M.wskinS, E.snakeDeep, .4)}" stroke-width="${r1(Math.max(1.6, r * .16))}"/><path d="M${r1(a - r * .35)},${r1(b + r * .1)}C${r1(a - r * .45)},${r1(b + r * .45)} ${r1(a - r * .2)},${r1(b + r * .7)} ${r1(a)},${r1(b + r * .7)}" fill="none" stroke="${E.glint}" stroke-width="${r1(r * .26)}" stroke-linecap="round"/>`; }

// ===================================================================  THE ROBE: patterns with love, each mark one <use>
function marks() {   // ids per figure and frame
  const c = uid("cm"), l = uid("lf"), g = uid("dm");
  const defs = `<defs><g id="${c}">${HA.comma(0, 0, 50, 0, M.robePat)}</g><path id="${l}" d="M0,0C2,-26 16,-52 44,-66C50,-36 32,-8 0,0ZM0,0C-2,-26 -16,-52 -44,-66C-50,-36 -32,-8 0,0Z" fill="${M.robePat}"/><path id="${g}" d="M0,-50L34,0L0,50L-34,0ZM0,-24L15,0L0,24L-15,0Z" fill="${M.robePat}" fill-rule="evenodd"/></defs>`;
  let cnt = 0; const row = (P, step, size, id, turn = 0, ph = .5) => { const rl = ruler(P); let s = ""; const n = Math.floor(rl.total / step); for (let i = 0; i < n; i++) { const p = rl.at((i + ph) * rl.total / n), a = Math.atan2(p[3], p[2]) / D2R + turn; s += `<use href="#${id}" transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${Math.round(a)}) scale(${Math.round(size / 50 * 1000) / 1000})"/>`; } return s; };
  return { defs, commas: (P, step, size, turn = 90) => row(P, step, size, c, turn), leaves: (P, step, size, w) => line(path(P, false), w, M.robePat) + row(P, step, size, l, 90, .18 + .5 * (cnt++ % 2)), diamonds: (P, step, size) => row(P, step, size, g, 90), dots: (P, step, r, col = M.robeGold) => `<path d="${path(P, false)}" fill="none" stroke="${col}" stroke-width="${r1(r * 2)}" stroke-linecap="round" stroke-dasharray="0 ${r1(step)}"/>` };
}
// a wide sleeve that hangs from a stretched arm: S shoulder, L elbow, W wrist (px). Lining behind the hand, cloth over it
function sleeve(m, { S, L, W, k, hang, sway = 0, wide = .8, seed = 1, sprig = true }) {
  const w = lw(k), dx = W[0] - L[0], dy = W[1] - L[1], l = Math.hypot(dx, dy) || 1, d = [dx / l, dy / l], out = Math.abs(dx) > .12 * k ? Math.sign(dx) : Math.sign(W[0] - S[0]) || 1, nrm = d[0] * out > 0 ? [d[1] * out, -d[0] * out] : [-out * .9, -.2], c = [lerp(L[0], W[0], .8), lerp(L[1], W[1], .8)];
  const a = [c[0] + nrm[0] * .15 * k, c[1] + nrm[1] * .15 * k], b = [a[0] + (sway - out * .05) * k, a[1] + hang * k], mid = [lerp(a[0], b[0], .5) + out * .075 * k + sway * .3 * k, lerp(a[1], b[1], .5)];
  const edge = [a, [lerp(a[0], mid[0], .55) + out * .02 * k, lerp(a[1], b[1], .22)], mid, [lerp(mid[0], b[0], .6) + out * .03 * k, lerp(a[1], b[1], .8)], b], inB = [b[0] - out * wide * k, b[1] - .10 * hang * k];
  if (d[1] < -.6) {   // the forearm points up: the cuff has slid toward the elbow, the cloth hangs in front of it
    const o = Math.sign(L[0] - (S[0] + st0(S, L)) || -1), C = [lerp(L[0], W[0], .60), lerp(L[1], W[1], .60)], A1 = [C[0] + o * .17 * k, C[1] + .05 * k], B1 = [C[0] - o * .18 * k, C[1] - .02 * k], h = hang * k, Y = L[1] + h * .78, bi = [B1[0] - o * .20 * k + sway * k, Y], bo = [L[0] + o * .34 * k + sway * k, Y - .1 * k];
    const eg = [B1, [B1[0] - o * .05 * k, lerp(B1[1], Y, .3)], [B1[0] - o * .13 * k, lerp(B1[1], Y, .65)], bi], P = [[...A1, 1], [C[0], C[1] + .07 * k], [...B1, 1], ...eg.slice(1, 3), [bi[0] + o * .03 * k, bi[1] - .03 * k], [bi[0] + o * .2 * k, bi[1] + .05 * k], [lerp(bi[0], bo[0], .7), Y + .02 * k], bo, [L[0] + o * .30 * k, lerp(L[1], Y, .4)], [L[0] + o * .24 * k, L[1] - .15 * k]], cl = path(P), of = (q) => eg.map(([a, b], i) => [a + o * q * k, b + (i ? 0 : .1 * k) - (i === 3 ? .06 * k : 0)]);
    const inn = fillP(path([[A1[0], A1[1] + .1 * k], [L[0] + o * .08 * k, L[1] + .1 * k], [L[0] + o * .12 * k, Y], [L[0] + o * .6 * k, Y], [L[0] + o * .5 * k, A1[1]]]), M.robeD, .55) + line(path(of(.035), false), w * .35, M.robePat) + m.dots(of(.075), .085 * k, .013 * k) + line(path(of(.12), false), w * .35, M.robePat) + m.commas(of(.225), .215 * k, .068 * k, 0) + line(path(of(.33), false), w * .35, M.robePat) + brush([[L[0], L[1] - .1 * k], [L[0] + o * .04 * k, L[1] + .3 * k], [L[0], L[1] + .7 * k]], [0, w * .6, 0], E.ink);
    return { d: cl, lining: inked(path([A1, [C[0], C[1] - .09 * k], B1, [C[0], C[1] + .1 * k]]), M.robeD, w * .9), cloth: inked(cl, M.robe, w) + clip(cl, inn) + line(cl, w), cuff: C, cuffLow: bi, out: o };
  }
  const Lt = [L[0] + nrm[0] * .19 * k, L[1] + nrm[1] * .17 * k], St = [S[0] - out * .06 * k, S[1] - .17 * k], up = [lerp(S[0], L[0], .5) + out * .06 * k, lerp(S[1], L[1], .5) - .19 * k], pit = [lerp(S[0], L[0], .25) - out * .22 * k, Math.max(S[1], lerp(S[1], L[1], .5)) + .42 * k], mb = [lerp(inB[0], pit[0], .45) + out * .04 * k, lerp(inB[1], pit[1], .5)];
  const P = [[...St, 1], up, Lt, [...a, 1], ...edge.slice(1, 4), [b[0] - out * .03 * k, b[1] - .05 * k], [b[0] - out * .16 * k, b[1] + .03 * k], [lerp(b[0], inB[0], .55), b[1] + .02 * k], [inB[0] + out * .06 * k, inB[1] + .02 * k], inB, mb, [...pit, 1]], cl = path(P);
  const off = (q) => edge.map(([px, py]) => [px - out * q * k, py]), Lf = (q) => off(q).map((p, i) => [p[0], p[1] - (i === 4 ? .08 * k : 0)]);
  const ld = path([[...a, 1], [a[0] - out * .3 * k, a[1] + .02 * k], [b[0] - out * .34 * k, b[1] - .12 * k], [b[0] - out * .05 * k, b[1] - .02 * k], ...edge.slice(1, 4).reverse().map(([px, py]) => [px + out * .055 * k, py])]), lining = inked(ld, M.robeD, w * .9);
  let inn = fillP(path([mb, [lerp(mb[0], b[0], .35), mb[1]], [lerp(inB[0], b[0], .4), inB[1] + .3 * k], [inB[0] - out * .3 * k, inB[1] + .2 * k], [pit[0] - out * .3 * k, pit[1]]]), M.robeD, .55) + fillP(path([L, [L[0] + out * .10 * k, L[1] + hang * .3 * k], [L[0] - out * .02 * k, L[1] + hang * .62 * k], [L[0] - out * .12 * k, L[1] + hang * .3 * k]]), M.robeD, .45) + fillP(path([St, up, Lt, a, [a[0] - out * .1 * k, a[1] + .09 * k], [Lt[0], Lt[1] + .1 * k], [up[0], up[1] + .11 * k]]), M.robeL, .8);
  inn += line(path(off(.035), false), w * .35, M.robePat) + m.dots(Lf(.075), .085 * k, .013 * k) + line(path(off(.12), false), w * .35, M.robePat) + m.commas(Lf(.225), .215 * k, .068 * k, 90 - (out > 0 ? 90 : 90)) + line(path(off(.33), false), w * .35, M.robePat) + m.dots(Lf(.375), .085 * k, .013 * k) + (sprig && wide > .55 ? m.leaves(Lf(.53).slice(0, 5).reverse(), .19 * k, .085 * k, w * .3) : "");
  inn += brush([[L[0] - out * .04 * k, L[1] + .06 * k], [L[0] + out * .03 * k, L[1] + hang * .25 * k], [L[0] - out * .02 * k, L[1] + hang * .5 * k]], [0, w * .6, 0], E.ink) + brush([[pit[0] + out * .14 * k, pit[1] - .12 * k], [L[0] - out * .22 * k, L[1] + hang * .2 * k], [L[0] - out * .26 * k, L[1] + hang * .42 * k]], [0, w * .55, 0], E.ink);
  return { d: cl, ld, lining, cloth: inked(cl, M.robe, w) + clip(cl, inn) + line(cl, w), cuff: [lerp(a[0], b[0], .3), lerp(a[1], b[1], .3)], cuffLow: [b[0] - out * .06 * k, lerp(a[1], b[1], .82)], out };
}
const st0 = (S, L) => (L[0] === S[0] ? 1 : 0), ARM = { L: 1, R: -1 }, cl2 = (a) => a.sil;
function armOf(m, st, S, { shoulder, to, hand = "relax", bend, hang, sway = 0, wide, seed, o = {} }) {   // her arm S with its big sleeve; all px
  const k = st.k, a = HA.limb(hand, { from: shoulder, to, k, size: "woman", sleeve: "bare", cord: S === "R", bend: bend ?? (S === "R" ? 1 : -1), side: o.side ?? 1, light: st.light, ...o }), el = a.at.elbow ?? [lerp(shoulder[0], to[0], .5), lerp(shoulder[1], to[1], .5) + .3 * k], W = a.at.wrist ?? to;
  const len = Math.hypot(el[0] - shoulder[0], el[1] - shoulder[1]) + Math.hypot(W[0] - el[0], W[1] - el[1]);   // forearm and hand are ONE silhouette (iz-hands), the sleeve lies over the arm: no cuff gap can exist, so cuff = glove = the wrist
  logArm({ owner: `izanami.${S}`, shoulder, elbow: el, wrist: W, k: 1, headH: k, headW: .78 * k, handLen: .55 * k, sleeveW: .3 * k, cuff: W, glove: W, side: true, fore: o.l ? len / (1.78 * k) : 1 });
  logHand({ owner: `izanami.${S}`, wrist: a.at.wrist, tip: a.at.tip, grip: a.at.grip, pose: hand, headH: k, holds: o.holds, touch: o.touch, reach: o.reach, cover: o.cover });
  const s = sleeve(m, { S: shoulder, L: el, W, k, hang, sway, wide, seed });
  return { svg: s.lining + a.svg + s.cloth, sil: [cl2(a), s.ld, s.d].filter(Boolean), a, s, wrist: W, grip: a.at.grip ?? W };
}

// ---- neck, collar, necklace (hh from the head centre)
function neckAndCollar(m, B, k, yu, e = {}) {
  const w = lw(k), s = yu * .05, N = [[-.128 + s * 1.6, .34], [-.122 + s, .5], [-.14 + s * .5, .64], [-.24, .76], [-.1, 1.02], [0, 1.16], [.1, 1.02], [.24, .76], [.14 + s * .5, .64], [.122 + s, .5], [.128 + s * 1.6, .34]], d = path(B(N));
  const nk = inked(d, M.wskin, w) + clip(d, fillP(path(B([[-.2, .3], [.24, .3], [.2, .52], [.09 + s, .62], [-.02 + s, .60], [-.12, .52]])), M.wskinS, .85) + brush(B([[-.03, .98], [-.085, .86], [-.17, .79]]), [0, w * .5, 0], M.wskinS) + brush(B([[.03, .98], [.09, .86], [.18, .79]]), [0, w * .5, 0], M.wskinS));
  const band = (S, y1, x1) => { const A = B([[S * .155, .63], [S * .125, .80], [S * .045, 1.0], [x1, y1]]), C = B([[S * .275, .66], [S * .245, .84], [S * .165, 1.05], [x1 + S * .13, y1 + .05]]), dd = path([...A.map((p, i) => [...p.slice(0, 2), i === 0 || i === 3 ? 1 : 0]), ...C.reverse().map((p, i) => [...p.slice(0, 2), i === 0 || i === 3 ? 1 : 0])]); const mid = B([[S * .215, .66], [S * .185, .82], [S * .105, 1.03], [x1 + S * .066, y1 + .03]]); return inked(dd, M.robeL, w * .8) + m.dots(mid, .075 * k, .013 * k) + line(path(A.map((p) => p.slice(0, 2)), false), w * 1.15, M.robePat, .0); };
  const inner = fillP(path(B([[-.17, .64], [-.12, .80], [-.04, .99], [0, 1.1], [.04, .99], [.12, .80], [.17, .64], [.21, .7], [.1, 1.05], [0, 1.25], [-.1, 1.05], [-.21, .7]])), M.rsash);
  const nkl = sample(B([[-.265, .76], [-.23, .94], [-.13, 1.12], [0, 1.185], [.13, 1.12], [.23, .94], [.265, .76]]), 6), rl = ruler(nkl); let bd = line(path(nkl.filter((_, i) => i % 3 === 0), false), w * .5, M.robeGold);
  for (let i = 0; i < 15; i++) { const p = rl.at(rl.total * (i + .5) / 15), rr = .019 * k; bd += `<ellipse cx="${r1(p[0])}" cy="${r1(p[1])}" rx="${r1(rr)}" ry="${r1(rr * .88)}" fill="${M.robeGold}" stroke="${E.ink}" stroke-width="${r1(w * .3)}"/>`; }
  for (let i = 0; i < 7; i++) { const p = rl.at(rl.total * (i + .5) / 7), z = (.052 + .016 * (1 - Math.abs(i - 3) / 3)) * k, cx = p[0] + p[3] * -z * .2, cy = p[1] + z * 1.05; bd += HA.comma(cx, cy, z, i < 3 ? 20 : -10, M.bead, { ink: w * .55 }) + `<path d="M${r1(cx - z * .5)},${r1(cy - z * .15)}Q${r1(cx - z * .42)},${r1(cy - z * .6)} ${r1(cx)},${r1(cy - z * .62)}" fill="none" stroke="${M.beadL}" stroke-width="${r1(z * .16)}" stroke-linecap="round"/><ellipse cx="${r1(cx + z * .05)}" cy="${r1(cy - z * .1)}" rx="${r1(z * .15)}" ry="${r1(z * .15)}" fill="${M.robeGold}"/>`; }
  return { sil: [d, path(B([[-.30, .62], [.1, .62], [.1, 1.7], [-.24, 1.68], [-.20, 1.2]]))], neck: nk + inner, collar: band(-1, 1.30, .06) + band(1, 1.95, -.31), beads: bd };
}
function belt(B, k, y, hw, tail, sway = 0) {
  const w = lw(k), d = path(B([[-hw, y - .085, 1], [0, y - .06], [hw, y - .085, 1], [hw + .015, y + .075, 1], [0, y + .1], [-hw - .015, y + .075, 1]])), tl = (x0, x1, l, s) => path(B([[x0, y + .02, 1], [x0 - .01 + s * .5, y + l * .5], [x0 - .02 + s, y + l, 1], [x1 + .02 + s, y + l + .03, 1], [x1 + .01 + s * .5, y + l * .5], [x1, y + .02, 1]]));
  let s = ""; if (tail) { const a = tl(-.02, .12, tail, sway), b = tl(-.09, .045, tail * .78, sway * .6 - .02); s += inked(a, M.rsashD, w * .8) + inked(b, M.rsash, w * .8) + brush(B([[-.02, y + .2], [-.025 + sway * .3, y + tail * .4], [-.03 + sway * .5, y + tail * .7]]), [0, w * .6, 0], M.rsashD); }
  s += inked(d, M.rsash, w * .9) + clip(d, fillP(path(B([[-hw, y + .02], [0, y + .045], [hw, y + .02], [hw, y + .12], [-hw, y + .12]])), M.rsashD, .6)) + (tail ? inked(path(B([[-.075, y - .075], [.02, y - .09], [.095, y - .06], [.085, y + .075], [0, y + .1], [-.085, y + .07]])), M.rsash, w * .8) : ""); return s;
}
// the half that lies in black: the same silhouettes again, dark
const darkBody = (B, sil, term) => sil.map((d) => clip(path(B([...term, [-6, term[term.length - 1][1]], [-6, .2]].map((p) => [...p, 1]))), `<path d="${d}" fill="${M.gapDark}" stroke="${M.gapDark}" stroke-width="3"/>`)).join("");

function skirt(m, B, k, Lp, Rp, { sag = .2, cols = [.09, .19, .29, .39, .61, .71, .81, .91], panel = true, v0 = .1, step = .3, folds = true, bands = true }) {
  const w = lw(k), ms = mesh(B(Lp), B(Rp), sag * k), hem = ms.row(1, 14), d = path([...ms.col(0, 0, 1, 7).map((p, i) => (i === 0 || i === 7 ? [...p, 1] : p)), ...hem.slice(1, -1), ...ms.col(1, 0, 1, 7).reverse().map((p, i) => (i === 0 || i === 7 ? [...p, 1] : p))]);
  let s = fillP(path([...ms.col(0, 0, 1, 5), ...ms.col(.16, 0, 1, 5).reverse()]), M.robeD, .5) + fillP(path([...ms.col(.5, .15, 1, 5), ...ms.col(.64, .15, 1, 5).reverse()]), M.robeL, .6) + fillP(path([...ms.col(.93, 0, 1, 5), ...ms.col(1, 0, 1, 5).reverse()]), M.robeD, .35);
  if (panel) { const p = path([...ms.col(.445, .32, 1, 5), ...ms.col(.555, .32, 1, 5).reverse()]); s += inked(p, mix(M.robe, M.robeGold, .42), w * .55) + m.diamonds(ms.col(.5, .36, .985, 6), .34 * k, .1 * k); }
  for (const u of cols) s += m.leaves(ms.col(u, v0, bands ? .80 : .95, 6).reverse(), step * k, .092 * k, w * .3);
  for (const [i, u] of cols.slice(0, -1).entries()) { const c = (u + cols[i + 1]) / 2; if (cols[i + 1] - u < .15) s += line(path(ms.col(c, .12, .985, 6), false), w * .38, M.robePat); }
  if (bands) { const r = (v) => ms.row(v, 14); s += fillP(path([...r(.835), ...r(1).reverse()]), M.robeL, .55) + line(path(r(.835), false), w * .4, M.robeGold) + m.dots(r(.86), .1 * k, .015 * k) + line(path(r(.885), false), w * .4, M.robePat) + m.commas(r(.93), .27 * k, .085 * k, 0) + line(path(r(.972), false), w * .45, M.robePat); }
  if (folds) for (const [u, a, b] of [[.24, .05, .5], [.36, .3, .98], [.68, .06, .55], [.78, .4, .99], [.12, .45, .99]]) s += brush(ms.col(u, a, b, 5), [0, .5, .8, .8, .5, 0].map((q) => q * w), E.ink);
  return { svg: inked(d, M.robe, w) + clip(d, s) + line(d, w), d, ms };
}

export function izanami(pose, st) {
  const { x, y, k, t = 0, seed = 1 } = st, w = lw(k), h0 = st.head ?? {}, br = (st.breath ?? 1) * .009 * Math.sin(t * TAU / 3.6 + seed), m = marks(), li = st.light ?? h0.light, base = { t, seed, light: li, ...h0, k };
  const mk = (ox, oy, lean = 0, H = 7) => (A) => A.map((p) => [ox + (p[0] + lean * Math.max(0, 1 - p[1] / H)) * k, oy + (p[1] + (p[1] > .55 && p[1] < 2.2 ? br : 0)) * k, ...(p[2] ? [1] : [])]);
  const pts = (B, o) => { const r = {}; for (const q in o) r[q] = B([o[q]])[0].slice(0, 2); return r; };

  if (pose === "slit") {
    const W = Math.max(0, st.width ?? 90) / 2, H = (st.h ?? .62 * k) / 2, HX = x - .136 * k - .02 * k, h = izHead({ yaw: 6, expr: "cold", ...base, dark: h0.dark ?? null, broken: 0, x: HX, y: y - .012 * k }); if (W < .5) return { back: "", front: "", hands: "", at: h.at };
    const P = [[0, -H, 1], [W * .8, -H * .55, 1], [W * .72, -H * .3, 1], [W, -H * .05, 1], [W * .86, H * .3, 1], [W * .55, H * .62, 1], [0, H, 1], [-W * .62, H * .6, 1], [-W * .92, H * .22, 1], [-W * .8, -H * .1, 1], [-W, -H * .36, 1], [-W * .5, -H * .7, 1]].map((p) => [x + p[0], y + p[1], 1]), d = path(P);
    return { back: "", front: fillP(d, M.gapDark) + clip(d, h.back + h.front + fillP(path([[x - W, y - H], [x + W, y - H], [x + W, y - H * .68], [x, y - H * .60], [x - W, y - H * .66]]), M.gapDark) + fillP(path([[x - W, y + H], [x + W, y + H], [x + W, y + H * .62], [x, y + H * .68], [x - W, y + H * .60]]), M.gapDark)), hands: "", at: { ...h.at, eyeL: [x, y] } };
  }

  if (["bust", "sleeve", "inGap", "reachOut"].includes(pose)) {
    const B = mk(x, y, st.lean ?? 0, 9), dark = pose === "bust" ? h0.dark : "half", yaw = h0.yaw ?? (pose === "bust" ? 0 : 22), defE = { bust: "calm", sleeve: "plead", inGap: "tender", reachOut: "ask" }[pose];
    const h = izHead({ expr: defE, ...base, yaw, dark, x: x + (st.lean ?? 0) * k, y }), yu = clamp(yaw / 45, -1, 1), nc = neckAndCollar(m, B, k, yu);
    // torso: sloping shoulders, straight cloth, belt; the arms hang inside the wide sleeves
    const To = [[-.16, .66, 1], [-.34, .765], [-.54, .87], [-.68, 1.03], [-.74, 1.35], [-.60, 1.7], [-.42, 2.02], [-.40, 2.12, 1], [.40, 2.12, 1], [.42, 2.02], [.60, 1.7], [.74, 1.35], [.68, 1.03], [.54, .87], [.34, .765], [.16, .66, 1]], td = path(B(To));
    let s = "", tin = fillP(path(B([[-.75, .9], [-.5, 1.0], [-.42, 1.4], [-.34, 2.1], [-.8, 2.1]])), M.robeD, .6) + fillP(path(B([[.75, 1.1], [.56, 1.2], [.44, 1.6], [.38, 2.1], [.8, 2.1]])), M.robeD, .5) + m.leaves(B([[.30, 2.0], [.33, 1.6], [.36, 1.2], [.37, .92]]), .19 * k, .075 * k, w * .3) + m.leaves(B([[-.30, 2.0], [-.33, 1.6], [-.36, 1.2], [-.37, .92]]), .19 * k, .075 * k, w * .3) + brush(B([[.14, 1.35], [.17, 1.65], [.13, 1.98]]), [0, w * .55, 0], E.ink) + brush(B([[-.24, 1.45], [-.22, 1.7], [-.27, 1.99]]), [0, w * .55, 0], E.ink);
    const sk = skirt(m, B, k, [[-.40, 2.1], [-.52, 2.7], [-.75, 3.5], [-1.0, 4.4]], [[.40, 2.1], [.52, 2.7], [.75, 3.5], [1.0, 4.4]], { bands: false, cols: [.14, .3, .7, .86], sag: .05, v0: .05 });
    const skOn = st.skirt !== false && y + 2.1 * k < 2000;
    // sleeves that hang at her sides
    const side = (S, dx = 0) => { const P = [[S * .50, .86, 1], [S * .69, 1.02], [S * .80, 1.4], [S * (.92 + dx), 2.0], [S * (1.06 + dx), 2.7], [S * (1.12 + dx), 3.35], [S * (.98 + dx), 3.46], [S * (.6 + dx), 3.42], [S * .46, 3.3], [S * .44, 2.5], [S * .47, 1.7], [S * .5, 1.2]], d = path(B(P)), ed = (q) => B([[S * (.80 - q * .7), 1.5], [S * (.92 + dx - q), 2.0], [S * (1.06 + dx - q), 2.7], [S * (1.10 + dx - q), 3.3]]); return { d, svg: inked(d, M.robe, w) + clip(d, fillP(path(B([[S * .42, 1.1], [S * .58, 1.3], [S * .6, 2.2], [S * .56, 3.5], [S * .3, 3.5]])), M.robeD, .6) + m.dots(ed(.06), .085 * k, .013 * k) + line(path(ed(.1), false), w * .35, M.robePat) + m.commas(ed(.2), .215 * k, .066 * k, 0) + line(path(ed(.3), false), w * .35, M.robePat) + m.dots(ed(.345), .085 * k, .013 * k)) + line(d, w) }; };
    const sides = [], sil = [td, ...nc.sil]; let hands = "", at = {};
    const armR = st.armR ?? null, armL = st.armL ?? null, wantR = armR || pose === "reachOut", wantL = armL || pose === "sleeve";
    const sL = side(1), sR = side(-1); if (!wantL) { sides.push(sL.svg); } if (!wantR) { sides.push(sR.svg); sil.push(sR.d); }
    s += (skOn ? sk.svg : "") + sides.join("") + inked(td, M.robe, w) + clip(td, tin) + line(td, w) + nc.neck + nc.collar + belt(B, k, 2.05, .415, pose === "bust" || pose === "inGap" || pose === "reachOut" ? 1.7 : 0, .02 * Math.sin(t * .9)) + nc.beads;
    if (dark === "half") s += darkBody(B, skOn ? [...sil, sk.d] : sil, [[.0, .2], [.0, .5], [.05, .66], [.02, .9], [.05, 1.2], [-.03, 1.6], [.02, 2.0], [-.04, 2.6], [-.02, 4.6]]);
    if (pose === "sleeve") {   // her left arm lifts the wide sleeve before her face; it sinks
      const u = ss(0, 1, st.sink ?? 0), dy = lerp(0, 1.9, u), dx = lerp(0, .16, u), q = .014 * Math.sin(t * 1.1), P = [[-.50, .60], [-.42, .30], [-.22, .135], [.04, .105], [.30, .17], [.52, .33], [.72, .62], [.92, 1.1], [1.08, 1.7], [1.0, 2.6], [.4, 2.95], [-.3, 2.9], [-.58, 2.3], [-.62, 1.4], [-.58, .9]].map(([a, b], i) => [a + dx, b + dy + q + (i < 6 ? .02 * Math.sin(t * 1.4 + i) : 0)]), d = path(B(P)), ed = (o) => B([[-.50 + o * .95, .74 + o * .25], [-.40 + o * .85, .36 + o * .62], [-.2 + o * .5, .165 + o * .95], [.04, .13 + o], [.30 - o * .5, .195 + o * .95], [.52 - o * .8, .36 + o * .75], [.70 - o * .9, .64 + o * .5], [.88 - o, 1.12 + o * .3], [1.0 - o, 1.75], [.94 - o, 2.5]].map(([a, b]) => [a + dx, b + dy + q]));
      const col = (a, b) => B([[a, 2.85], [a * .97, 2.0], [a * .9 + .01, 1.3], [b, .52 + .5 * a * a]].map(([p, r]) => [p + dx, r + dy + q]));
      hands += inked(d, M.robe, w) + clip(d, fillP(path(B([[-.7, .5], [-.45, .55], [-.36, 1.2], [-.38, 2.2], [-.3, 3], [-.8, 3]].map(([a, b]) => [a + dx, b + dy]))), M.robeD, .65) + fillP(path(B([[.62, .7], [.8, 1.2], [.86, 2.2], [.7, 3], [1.2, 3], [1.2, 1]].map(([a, b]) => [a + dx, b + dy]))), M.robeD, .4) + fillP(path(ed(.0).slice(1, 7).concat(ed(.05).slice(1, 7).reverse())), M.robeL)
        + line(path(ed(.05), false), w * .4, M.robePat) + m.dots(ed(.1), .085 * k, .014 * k) + line(path(ed(.15), false), w * .4, M.robePat) + m.commas(ed(.255), .22 * k, .07 * k, 0) + line(path(ed(.36), false), w * .4, M.robePat) + m.leaves(col(-.22, -.16), .2 * k, .085 * k, w * .3) + m.leaves(col(.10, .08), .2 * k, .085 * k, w * .3) + m.leaves(col(.42, .32), .2 * k, .085 * k, w * .3) + brush(B([[.62, .62], [.5, 1.0], [.56, 1.5]].map(([a, b]) => [a + dx, b + dy])), [0, w * .7, 0], E.ink) + brush(B([[-.3, .62], [-.26, 1.1], [-.34, 1.7]].map(([a, b]) => [a + dx, b + dy])), [0, w * .7, 0], E.ink)) + line(d, w);
      hands += HA.hand("fist", { x: B([[.40 + dx, .25 + dy + q]])[0][0], y: B([[.40 + dx, .25 + dy + q]])[0][1], ang: 196, side: 1, k, size: "woman", cord: false, stub: .1, light: li }).svg;
      hands += darkBody(B, [d], [[-.26, -.2], [-.24, .4], [-.18, .8], [-.22, 1.4], [-.14, 2], [-.2, 5]]);
      at = { wristL: B([[.2 + dx, .5 + dy]])[0].slice(0, 2) };
    }
    if (wantR) {
      const u = pose === "reachOut" ? clamp(st.out ?? 1) : 1, to = armR?.to ?? [x + .72 * k, y + 1.2 * k], from = [x - .36 * k, y + 1.5 * k], sh = B([[pose === "reachOut" ? -.40 : -.60, 1.06]])[0].slice(0, 2), W = pose === "reachOut" ? [lerp(from[0], to[0], u), lerp(from[1], to[1], u) + Math.sin(u * Math.PI) * -.10 * k] : to, far = Math.max(.72, Math.hypot(W[0] - sh[0], W[1] - sh[1]) / k), short = pose === "reachOut" ? { l: [Math.min(.94, far * .54), Math.min(.84, far * .52)] } : {};   // it comes toward us out of the gap: foreshortened, nearly straight
      const { to: _a, hand, ...rest } = armR ?? {}, a = armOf(m, st, "R", { shoulder: sh, to: W, hand: hand ?? (pose === "reachOut" ? "offer" : "relax"), bend: rest.bend ?? (pose === "reachOut" ? 1 : 1), hang: pose === "reachOut" ? 1.55 : 1.9, sway: (pose === "reachOut" ? -.05 * Math.sin(u * Math.PI) : 0) + .012 * Math.sin(t * 1.2), wide: pose === "reachOut" ? .72 : .78, seed, o: { ...short, ...rest } });
      hands += a.svg; at = { ...at, wristR: a.wrist, gripR: a.grip };
      if (pose === "reachOut") hands += darkBody(B, a.sil, [[.04, .2], [.03, .9], [.08, 1.2], [.0, 1.6], [.06, 2.0], [-.02, 2.6], [.02, 4.6]]);
      if (false) hands += fillP(path([[x - 3 * k, y + .5 * k, 1], [sh[0] + .06 * k, y + .6 * k, 1], [sh[0] + .22 * k, sh[1] + .3 * k], [sh[0] + .10 * k, sh[1] + .9 * k], [sh[0] + .2 * k, sh[1] + 1.7 * k], [sh[0] + .1 * k, sh[1] + 3.4 * k, 1], [x - 3 * k, sh[1] + 3.4 * k, 1]]), M.gapDark, 0);
    }
    if (armL) { const { to, hand, ...rest } = armL, a = armOf(m, st, "L", { shoulder: B([[.60, 1.06]])[0].slice(0, 2), to, hand, hang: 1.9, seed: seed + 1, o: rest }); hands += a.svg; at = { ...at, wristL: a.wrist, gripL: a.grip }; }
    return { back: m.defs + h.back, front: s + h.front, hands, at: { ...pts(B, { shoulderL: [.6, 1.0], shoulderR: [-.6, 1.0], wristL: [.9, 2.8], wristR: [-.9, 2.8], gripL: [.9, 2.9], gripR: [-.9, 2.9], foot: [0, 7.1] }), ...h.at, ...at }, hole: h.hole };
  }

  if (pose === "turnedAway") {
    const whole = !!st.whole, H = 7.1, ox = x, oy = whole ? y - H * k : y, B = mk(ox, oy, st.lean ?? 0, H), veil = ss(0, 1, st.veil ?? 1);
    const h = izHead({ yaw: 140, ...base, x: ox + (st.lean ?? 0) * k, y: oy, hair: { ends: 7, len: whole ? 5.6 : 4.6, wide: (q) => 1 - .1 * ss(1, 3, q), ...(h0.hair ?? {}) } });
    let s = "", back = m.defs;
    if (whole) { const sk = skirt(m, B, k, [[-.44, 1.95], [-.72, 3.0], [-1.25, 4.6], [-1.75, 5.9], [-2.5, 6.85]], [[.40, 1.95], [.56, 3.0], [.84, 4.6], [1.05, 5.9], [1.3, 6.95]], { panel: false, cols: [.1, .24, .38, .52, .66, .8, .92], sag: .16 }); s += sk.svg; }
    // the sleeve before her face: beyond the head, her left arm holds it up
    const vy = lerp(.75, 0, veil), vP = [[.12, .9], [.12, .20], [.30, .02], [.52, -.07], [.74, -.10, 1], [.80, .25], [.83, .75], [.90, 1.35], [.93, 1.92], [.80, 2.12], [.5, 2.0], [.2, 1.5]].map(([a, b, c], i) => [a, b + vy * (i < 9 ? 1 : .4) + .008 * Math.sin(t * 1.3 + i * .6), c]), vd = path(B(vP)), ve = (o) => B([[.74, -.08], [.80, .25], [.83, .75], [.90, 1.35], [.93, 1.96]].map(([a, b], i) => [a - o, b + vy + (i ? 0 : o * .15)]));
    back += inked(vd, M.robe, w) + clip(vd, fillP(path(B([[.05, .9], [.3, .2], [.5, .2], [.5, 1.2], [.5, 2.6], [.1, 2.6]])), M.robeD, .6) + line(path(ve(.045), false), w * .4, M.robePat) + m.dots(ve(.085), .085 * k, .014 * k) + line(path(ve(.13), false), w * .4, M.robePat) + m.commas(ve(.235), .21 * k, .066 * k, 0) + line(path(ve(.33), false), w * .4, M.robePat) + brush(B([[.36, .06], [.40, .55], [.36, 1.1]].map(([a, b]) => [a, b + vy])), [0, w * .7, 0], E.ink) + brush(B([[.46, .02], [.50, .4], [.49, .75]].map(([a, b]) => [a, b + vy])), [0, w * .5, 0], E.ink)) + line(vd, w);
    // her back, three-quarter
    const P = [[-.12, .52, 1], [-.30, .74], [-.52, .88], [-.68, 1.08], [-.72, 1.5], [-.58, 2.0], [-.56, 2.6], [-.68, 4.4, 1], [.72, 4.4, 1], [.56, 2.6], [.52, 2.0], [.62, 1.5], [.66, 1.15], [.56, .92], [.34, .74], [.16, .50, 1]], up = whole ? P.map(([a, b, c]) => (b > 1.9 ? [a * .78, 1.98 + (b > 3 ? .08 : 0), c] : [a, b, c])) : P, d = path(B(up)), nd = path(B([[-.10, .3], [.13, .3], [.15, .55], [.26, .72], [-.24, .74], [-.12, .55]]));
    s += inked(nd, M.wskin, w) + clip(nd, fillP(path(B([[-.2, .3], [.05, .3], [.04, .8], [-.3, .8]])), M.wskinS, .7)) + inked(d, M.robe, w) + clip(d, fillP(path(B([[-.8, .8], [-.5, 1.0], [-.45, 2], [-.5, 3.4], [-.8, 3.4]])), M.robeD, .6) + m.leaves(B([[.50, 3.3], [.42, 2.4], [.46, 1.5], [.44, .95]]), .2 * k, .08 * k, w * .3) + m.leaves(B([[-.52, 3.3], [-.46, 2.4], [-.52, 1.5], [-.44, 1.0]]), .2 * k, .08 * k, w * .3)) + line(d, w);
    if (whole) s += belt(B, k, 1.98, .44, 0); else s += belt(B, k, 2.05, .53, 0);
    const col = path(B([[-.15, .60, 1], [0, .66], [.19, .58, 1], [.27, .70, 1], [.02, .80], [-.22, .72, 1]])); s += inked(col, M.robeL, w * .8);
    // her right arm: near us, stretched back past her hair
    const { to, hand, ...rest } = st.armR ?? {}, sh = B([[.46, 1.10]])[0].slice(0, 2), W = to ?? [ox - .66 * k, oy + 1.62 * k], a = armOf(m, st, "R", { shoulder: sh, to: W, hand: hand ?? "clasp", bend: -1, hang: 1.45, sway: .012 * Math.sin(t * 1.2), wide: .66, seed, o: { side: -1, ...rest } });
    return { back, front: s + h.front, hands: a.svg, at: { ...pts(B, { shoulderL: [-.6, 1], wristL: [.6, .1 + vy], gripL: [.6, 0 + vy], foot: [0, 7.1] }), ...h.at, shoulderR: sh, wristR: a.wrist, gripR: a.grip } };
  }

  if (pose === "kneelBack") {
    const u = clamp(st.rise ?? 0), e = ss(0, 1, u), la = clamp(st.laugh ?? 0), H = lerp(3.55, 7.1, e), shk = la * (.022 * Math.sin(t * 27) * (.6 + .4 * Math.sin(t * 4.1)) + .012 * Math.sin(t * 9)), ox = x, oy = y - H * k + shk * k * .5, B0 = mk(ox, oy, (st.lean ?? 0) + .03 * Math.sin(u * Math.PI), H), B = (A) => B0(A.map((p) => (p[1] > .6 && p[1] < 2 ? [p[0], p[1] - Math.abs(shk) * 1.2, p[2]] : p)));
    const h = izHead({ yaw: 180, expr: "joy", ...base, x: ox + ((st.lean ?? 0) + .03 * Math.sin(u * Math.PI)) * k, y: oy, hair: { len: H - lerp(.42, .5, e), ends: 9, tipV: lerp(.3, .14, e), wide: (q) => lerp(1 + 1.15 * ss(2.0, 3.3, q), 1 + .35 * ss(3, 6.6, q), e), ...(h0.hair ?? {}) } });
    const sk = skirt(m, B0, k, LL([[-.46, 1.75], [-.80, 2.2], [-1.35, 2.7], [-1.95, 3.1], [-2.75, 3.38]], [[-.42, 1.95], [-.62, 3.0], [-.98, 4.6], [-1.4, 5.9], [-1.95, 6.92]], e), LL([[.46, 1.75], [.80, 2.2], [1.35, 2.7], [1.95, 3.1], [2.75, 3.38]], [[.42, 1.95], [.62, 3.0], [.98, 4.6], [1.4, 5.9], [1.95, 6.92]], e), { panel: false, sag: lerp(.34, .2, e), cols: [.07, .17, .27, .38, .62, .73, .83, .93], step: .28, v0: .12 });
    const To = [[-.14, .6, 1], [-.34, .75], [-.54, .87], [-.66, 1.1], [-.58, 1.6], [-.46, 1.95, 1], [.46, 1.95, 1], [.58, 1.6], [.66, 1.1], [.54, .87], [.34, .75], [.14, .6, 1]], td = path(B(To));
    const sl = (S) => {   // the elbows stand out while the hands are at her face
      const a = la * (1 - .3 * e), D0 = [[.44, .84, 1], [.66, 1.0], [.84, 1.4], [1.0, 1.9], [1.16, 2.5], [1.22, 2.95], [.98, 3.1], [.62, 3.02], [.5, 2.5], [.48, 1.6]], D1 = [[.42, .82, 1], [.68, .84], [.96, 1.02], [1.12, 1.26], [1.16, 1.8], [1.12, 2.5], [.92, 2.72], [.66, 2.62], [.54, 2.1], [.46, 1.4]], P = LL(D0, D1, a).map(([p, q, c]) => [p * S, q + (q > 1.5 ? .25 * e : 0), c]), d = path(B(P)), ed = (o) => B(P.slice(2, 6).map(([p, q]) => [p - S * o, q + (o > .1 ? .05 : 0)]));
      return inked(d, M.robe, w) + clip(d, fillP(path(B([[S * .4, 1.0], [S * .62, 1.3], [S * .7, 2.0], [S * .72, 3.2], [S * .3, 3.2]])), M.robeD, .6) + line(path(ed(.05), false), w * .35, M.robePat) + m.dots(ed(.09), .085 * k, .014 * k) + m.commas(ed(.2), .21 * k, .062 * k, 0) + line(path(ed(.3), false), w * .35, M.robePat)) + line(d, w);
    };
    const s = sk.svg + sl(-1) + sl(1) + inked(td, M.robe, w) + clip(td, fillP(path(B([[-.7, .9], [-.46, 1.0], [-.4, 2], [-.7, 2]])), M.robeD, .5) + fillP(path(B([[.7, 1.1], [.5, 1.2], [.42, 2], [.7, 2]])), M.robeD, .4)) + line(td, w);
    return { back: m.defs, front: s + h.front, hands: "", at: { ...pts(B, { shoulderL: [-.55, 1], shoulderR: [.55, 1], wristL: [-.2, .4], wristR: [.2, .4], gripL: [-.2, .3], gripR: [.2, .3] }), ...h.at, foot: [x, y] } };
  }

  if (pose === "tall" || pose === "walk") {
    const walk = pose === "walk", e = walk ? 1 : ss(0, 1, st.stand ?? 1), opn = walk ? 0 : clamp(st.open ?? e), H = walk ? 5.0 : lerp(3.7, 7.1, e), ph = st.phase ?? 0, stp = Math.sin(ph * Math.PI), bob = walk ? -.03 * Math.abs(Math.sin(ph * Math.PI)) : 0, swy = walk ? .035 * stp : 0, ox = x, oy = y - (H + bob) * k, B = mk(ox, oy, (st.lean ?? 0) + swy, H);
    const lift = st.lift ?? h0.hair?.lift ?? (walk ? 0 : .55 * e), hx = ox + ((st.lean ?? 0) + swy) * k;
    const h = izHead({ yaw: 0, pitch: walk ? 4 : 0, expr: walk ? "cold" : "noble", ...base, x: hx, y: oy, hair: { len: walk ? 3.9 : lerp(3.0, 4.6, e), ...(h0.hair ?? {}), lift } }), yu = clamp((h0.yaw ?? 0) / 45, -1, 1), nc = neckAndCollar(m, B, k, yu);
    const kL = walk ? [[-.38, 1.72], [-.60, 2.4], [-.90, 3.3], [-1.12, 4.1], [-1.42, 4.84]] : LL([[-.42, 1.95], [-.9, 2.35], [-1.6, 2.8], [-2.1, 3.15], [-2.6, 3.52]], [[-.36, 1.95], [-.55, 2.9], [-.92, 4.4], [-1.4, 5.8], [-2.02, 6.95]], e), kR = mirX(kL), kn = walk ? .1 * stp : 0, sk = skirt(m, B, k, kL.map(([a, b], i) => [a + kn * i / 4 * (i === 4 ? 1.5 : 1), b - (walk && i === 4 ? .05 * Math.max(0, stp) : 0)]), kR.map(([a, b], i) => [a + kn * i / 4 * (i === 4 ? 1.5 : 1), b - (walk && i === 4 ? .05 * Math.max(0, -stp) : 0)]), { sag: walk ? .20 : .16, step: walk ? .26 : .3 });
    const To = [[-.16, .66, 1], [-.34, .765], [-.54, .87], [-.66, 1.03], [-.60, 1.45], [-.42, 1.98, 1], [.42, 1.98, 1], [.60, 1.45], [.66, 1.03], [.54, .87], [.34, .765], [.16, .66, 1]].map(([a, b, c]) => [a, walk && b > 1.2 ? b * .885 : b, c]), td = path(B(To)), by = walk ? 1.72 : 1.98;
    let s = "", back = "", hands = "";
    if (walk) {   // the train lies up the steps behind her, wider than she is
      const tr = [[-.6, 3.1, 1], [-1.05, 3.45], [-1.6, 3.78], [-2.05, 4.02], [-2.12, 4.28], [-1.75, 4.55], [0, 4.7], [1.6, 4.62], [2.25, 4.36], [2.5, 4.05], [1.9, 3.72], [1.1, 3.4], [.6, 3.1, 1]].map(([a, b, c], i) => [a - swy * 2 + .03 * Math.sin(ph * Math.PI - .8 + i), b, c]), d = path(B(tr)), ed = (o) => B(tr.slice(1, 12).map(([a, b]) => [a * (1 - o * .32), lerp(b, 4.15, o * .85)]));
      back += inked(d, mix(M.robe, M.robeD, .3), w) + clip(d, fillP(path(B([[-.9, 3.0], [-1.25, 3.9], [-1.6, 4.9], [1.6, 4.9], [1.25, 3.9], [.9, 3.0]])), M.robeD, .75) + line(path(ed(.10), false), w * .4, M.robeGold) + m.commas(ed(.28), .25 * k, .062 * k, 180) + line(path(ed(.46), false), w * .4, M.robePat)) + line(d, w);
    }
    s += sk.svg + inked(td, M.robe, w) + clip(td, fillP(path(B([[-.7, .9], [-.48, 1.0], [-.36, 2], [-.7, 2]])), M.robeD, .5) + fillP(path(B([[.7, 1.1], [.5, 1.2], [.38, 2], [.7, 2]])), M.robeD, .4) + brush(B([[.12, 1.3], [.15, 1.5], [.10, 1.7]]), [0, w * .5, 0], E.ink)) + line(td, w) + nc.neck + nc.collar + belt(B, k, by, .42, walk ? 1.9 : lerp(1.0, 2.9, e), (walk ? .06 * Math.sin(ph * Math.PI - .7) : .02 * Math.sin(t * .8))) + nc.beads;
    const arms = {}, tips = {};
    for (const S of ["R", "L"]) {
      const q = ARM[S], given = st[`arm${S}`], { to, hand, ...rest } = given ?? {}, shp = [q * .56, 1.03], Wd = walk ? [q * .98, 2.18] : L2([q * .92, 2.32], [q * 1.66, 1.72 + .015 * Math.sin(t * 1.1 + q)], opn), sh = B([shp])[0].slice(0, 2), W = to ?? B([Wd])[0].slice(0, 2);
      const a = armOf(m, st, S, { shoulder: sh, to: W, hand: hand ?? (walk ? "relax" : "open"), bend: q < 0 ? -1 : 1, hang: walk ? 1.75 : lerp(1.05, 2.9, Math.min(e, .4 + opn * .6)), sway: walk ? -.05 * Math.sin(ph * Math.PI - .9) : q * .05 * lift * Math.sin(t * .8 + q), wide: walk ? .62 : lerp(.5, .82, opn), seed: seed + q, o: { side: q, ...rest } });
      hands += a.svg; arms[S] = a; tips[`wrist${S}`] = a.wrist; tips[`grip${S}`] = a.grip; tips[`shoulder${S}`] = sh;
    }
    const sn = clamp(st.snakes ?? 0), at = { ...h.at, ...tips, foot: [x, y] }; let sb = "", sf = "", sh8 = "";
    if (walk && st.snakes !== undefined && sn > 0) {   // home: head first into the sleeves, one after the other
      const paths = Array.from({ length: 8 }, (_, i) => { const q = [-1, 1, 1, -1, 1, -1, 1, 1][i], a = arms[q < 0 ? "R" : "L"].s, c = i % 3 === 2 ? a.cuffLow : a.cuff, g = [[3.3, 4.5], [3.5, 3.9], [2.6, 5.5], [2.5, 5.45], [3.6, 4.9], [3.7, 5.2], [1.9, 5.9], [3.0, 3.4]][i], P0 = [[q * (g[0] + 1.6), g[1] + .22], [q * g[0], g[1]], [q * (g[0] * .72 + .30), g[1] + .06], [q * (g[0] * .38 + .85), g[1] - .16 - .1 * (g[1] - 4)]];   // flat over the ground first, then up into the sleeve
        return { path: [...B(P0), [c[0] + q * .22 * k, lerp(c[1], y - .9 * k, .45)], c], len: (1.5 + .7 * hash(i, 3)) * k, into: true, size: .7 + .5 * hash(i, 5) }; });
      const E8 = eight({ paths, w: .12 * k, amp: .42, t, seed, wake: 1, out: (i) => { const u = clamp((1 - sn) * 1.55 - .55 * hash(i, 9)); return lerp(.30 + .14 * hash(i, 21), 1, ss(0, 1, u)); } }); sf = E8.back + E8.front; at.heads = E8.at.heads;
    } else if (!walk && sn > 0) {
      const p8 = [[-1, "h", -1.02, -.62, .8], [-1, "c", -1.95, .10, 1.05], [-1, "c", -2.55, 1.15, 1.2], [-1, "l", -2.45, 2.75, 1], [1, "h", 1.10, -.50, .85], [1, "c", 1.90, .28, 1.15], [1, "c", 2.60, 1.35, 1], [1, "l", 2.35, 3.0, 1.1]];
      const E8 = p8.map(([q, src, a, b, size], i) => { const s2 = arms[q < 0 ? "R" : "L"].s, from = src === "h" ? B([[q * .62, 1.5]])[0] : src === "c" ? [s2.cuff[0] - q * (.05 + .2 * (i % 2)) * k, s2.cuff[1] + (i % 2) * .5 * k] : s2.cuffLow, to = B([[a * lerp(.8, 1, e), b]])[0], u = clamp(sn * 1.5 - .5 * hash(i, 13)); return { h: src === "h", s: snake({ path: snakePath.rise(from.slice(0, 2), to.slice(0, 2), { bow: .26 + .12 * hash(i, 2), seed: i * 3 + 1 }), out: ss(0, 1, u), w: .25 * k * size, wake: 1, look: typeof st.look === "function" ? st.look(i) : st.look, t: t + i, seed: seed + i * 1.7 }) }; });
      for (const q of E8) { if (q.h) sh8 += q.s.back + q.s.front; else sf += q.s.back + q.s.front; } at.heads = E8.map((q) => q.s.at.head);
    }
    if (!walk) {   // the long hair streams out behind the sleeves and lifts as if under water
      const SR = [[1.05, 3.4, 1.5], [1.55, 4.4, 1.9], [2.0, 5.3, 2.15], [2.5, 5.9, 2.45], [1.3, 6.2, 1.35]];
      for (const q of [-1, 1]) for (const [i, [bx, by, tx]] of SR.entries()) { const g = (v, a = 1) => { const px = lerp(.42, bx * lerp(.72, 1, e), ss(0, .75, v)) + (tx - bx) * v * v + lift * .75 * v * v * (1 + .25 * i / 4), py = Math.min(H - .25, lerp(.9, by, v) * lerp(.55, 1, e)) - lift * v ** 2.2 * (1.0 + .35 * i), wv = (.05 + .16 * lift) * v * Math.sin(t * .85 - v * 4.4 + i * 1.7 + q); return [q * px + wv, py + wv * .35 * a, 0].slice(0, 2); }, pt = B(Array.from({ length: 9 }, (_, j) => g(j / 8))), ws = [.3, .44, .50, .48, .42, .34, .25, .14, .01].map((v) => v * k * (1 - .1 * i));
        sb += brush(pt, ws.map((v) => v + w * 1.7), E.ink) + brush(pt, ws, M.hair) + brush(pt.map(([a, b], j) => [a + q * ws[j] * .2, b]).slice(1), ws.slice(1).map((v, j) => (j ? v * .24 : 0)), M.sheen) + brush(pt.map(([a, b], j) => [a - q * ws[j] * .22, b]).slice(2, 8), ws.slice(2, 8).map((v, j) => (j && j < 5 ? v * .13 : 0)), M.sheen); }
    }
    return { back: m.defs + (walk ? back + h.back : h.back) + sb + sh8, front: s + h.front, hands: sf + hands, at };   // the lightnings come out from behind the sleeve's edge
  }
  throw new Error(`izanami: no pose "${pose}" (kneelBack turnedAway sleeve bust tall walk inGap reachOut slit)`);
}
