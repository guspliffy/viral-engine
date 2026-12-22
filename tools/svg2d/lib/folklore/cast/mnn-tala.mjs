// Manananggal: TALA, the upper half: bodies, arms, hands, petals, and tala() = everything of her in the right order. D1, 22 Dec 2026. Truth: key-I1, key-I7, manananggal-sheet, DESIGN.md 0, 1, 5.
// ============================== USAGE ==============================
//   import { tala, talaBody, talaHand, talaHead, petals, wing, blinkAt } from "./folklore/cast/mnn-tala.mjs";      MN.resetIds(), MN.mood() first, once per frame
//   THE EASY WAY, one call:
//   const T = tala({ pose: "loom", x: 510, y: 640, k: 440, t, head: { yaw: 8, pitch: 18, expr: "hungry", hunger: .75, drool: .6, look: [0, .6], blink: blinkAt(t, 4) }, arms: { L: { to: [410, 1010] }, R: { to: [610, 1010] } }, wings: { state: "spread" } })
//     -> { back (wings, hair behind, body), front (head), hands (over props and over him), svg (all three), at }      x, y = HER HEAD'S CENTRE (closed mouth) in every pose = MP.VIEWS[..].heads.tala
//     draw: T.back, T.front, [the people she holds], T.hands.  wings: false = you draw them (blanket).  wings: { state, L: { wrist: [x, y], ... }, R: { ... }, ...anything wing() takes }
//   talaBody(pose, st) -> { back (far arm), front (body + neck + near arms), hands, at: { neck, headAt: { x, y, k, yaw, pitch, roll }, shoulderL, shoulderR, handL, handR (grip points), elbowL, elbowR, waist, wingL, wingR (roots for wing()), petalTip } }
//     st = { x, y, k, t, head: { yaw, pitch, roll } (the neck ends there), face 1 | -1 (side poses: which way she looks; default = sign of head.yaw), lean deg (the trunk turns about the neck), breath 1 (0 = held), light 1 | -1,
//            arms: { L, R } (screen sides; side poses: { near, far }; near = the arm on our side) = { to: [x, y] (screen px, where the hand's GRIP lands), pose (talaHand), ang deg, bend 1 | -1 (elbow side), size, none: true }; an arm left out = the pose's own,
//            lump 0..1 + lumpAt 0..1 (6: under the skin of the neck, 0 = jaw, 1 = collar pit), petals: { open 0..1, torn 0..1 }, petalsTorn, loose 0..1 (stand: 0 on her legs, 1 torn off, 0.55 hh higher) }
//   poses  loom (1, 2, 12, 22: low over him, both claws beside a throat; TFACE too) | fold (6, 7, 11: head first out of the leaves, body foreshortened above) | side (17, 26, 27) | hug (18) | pair (29, 30 = key-I7) |
//          float (19: from the front, one arm out) | stand (20) | low (23: on one forearm, the open hand far in front, big).   Turn with a cut, never on screen.
//   talaHand(pose, { x, y (wrist), k, ang (0 = fingers to screen right, 90 down), side 1 | -1 (-1 = thumb on the other side), size 1, to + u (on the way to another pose) }) -> { svg, at: { wrist, grip, tips: [thumb, 4 fingers], palm } }
//          open (spread claws) | hang (relaxed, from above) | wipe (a cheek) | flat (on a back) | palmUp (23) | fingertip (12: one finger touches) | held (29: round his hand).  handAt(pose, { grip: [x, y], ... }) = the grip lands there
//   petals(cx, cy, w, { k, ang 0 (tips point down), open 0..1, torn 0..1 (salt rim, ragged), t, h })  -> svg    the ring; D2 draws the legs' ring itself
// Cost at k 440 with head and wings: 200-235 KB (wings 50, head 45-60); wings false = 150. Pure functions: no state, no random, no clock.
import * as MN from "../../legend-mnn-look.mjs";
import { logArm, logHand } from "../../limbs.mjs";
import { path, sample, tubePts, f1 } from "./re-hands.mjs";
import { brush } from "./kun-heads.mjs";
import { talaHead, neckTopOf, TALA_EXPR, blinkAt } from "./mnn-tala-head.mjs";
import { wing, blanket, fallingWing, wristAt } from "./mnn-wings.mjs";
export { talaHead, TALA_EXPR, blinkAt, wing, blanket, fallingWing, wristAt };
const { M, E, hash, clamp, lerp, mix, uid } = MN, D = Math.PI / 180;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const F = (d, c, op = 1) => op <= .01 ? "" : `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`, S = (d, w, c = E.ink) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const LW = (k) => Math.max(3.5, .02 * k);
// one inked shape with what lies inside it
const shape = (d, c, inner, w) => { if (!inner) return `<path d="${d}" fill="${c}" stroke="${E.ink}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`; const id = uid("s"); return `<clipPath id="${id}"><path d="${d}"/></clipPath>${F(d, c)}<g clip-path="url(#${id})">${inner}</g>${S(d, w)}`; };

// ---------- hands (hh; wrist 0,0, fingers to the right, thumb up). T thumb, A..D fingers: four points root .. tip; cv = which way the claw hooks (+1 clockwise)
const PALM = [[-.03, -.066], [.08, -.088], [.18, -.112], [.255, -.1], [.285, -.02], [.27, .07], [.19, .115], [.08, .092], [-.03, .064]];
const HP = {
  open: { T: [[.07, -.05], [.14, -.2], [.28, -.31], [.43, -.29]], A: [[.2, -.075], [.38, -.17], [.56, -.21], [.71, -.14]], B: [[.25, -.02], [.45, -.03], [.63, .0], [.76, .09]], C: [[.235, .04], [.4, .1], [.54, .19], [.61, .32]], D: [[.18, .08], [.28, .19], [.37, .31], [.38, .45]], cv: [1, 1, 1, 1, 1], grip: [.5, .1] },
  hang: { T: [[.07, -.05], [.16, -.14], [.28, -.17], [.37, -.15]], A: [[.21, -.07], [.41, -.115], [.58, -.11], [.7, -.07]], B: [[.25, -.025], [.47, -.045], [.65, -.03], [.78, .01]], C: [[.24, .03], [.45, .035], [.61, .055], [.73, .09]], D: [[.19, .075], [.35, .11], [.48, .14], [.57, .18]], cv: [1, 1, 1, 1, 1], grip: [.6, 0], arm: 0 },
  wipe: { T: [[.07, -.05], [.15, -.17], [.26, -.23], [.36, -.23]], A: [[.21, -.07], [.39, -.13], [.55, -.13], [.68, -.08]], B: [[.25, -.025], [.46, -.04], [.62, -.005], [.73, .06]], C: [[.24, .03], [.43, .05], [.57, .1], [.65, .18]], D: [[.19, .075], [.33, .13], [.43, .2], [.48, .29]], cv: [1, 1, 1, 1, 1], grip: [.42, -.02] },
  flat: { T: [[.07, -.05], [.15, -.18], [.24, -.26], [.34, -.3]], A: [[.21, -.07], [.4, -.16], [.55, -.2], [.68, -.21]], B: [[.25, -.025], [.47, -.065], [.64, -.07], [.78, -.055]], C: [[.24, .03], [.45, .05], [.61, .085], [.74, .13]], D: [[.19, .075], [.35, .15], [.47, .22], [.57, .3]], cv: [1, 1, 1, 1, 1], grip: [.34, 0] },
  palmUp: { T: [[.07, -.05], [.13, -.2], [.22, -.31], [.32, -.38]], A: [[.21, -.07], [.4, -.15], [.55, -.2], [.68, -.28]], B: [[.25, -.025], [.47, -.055], [.65, -.07], [.79, -.11]], C: [[.24, .03], [.46, .05], [.63, .07], [.76, .07]], D: [[.19, .075], [.36, .14], [.49, .2], [.6, .23]], cv: [-1, -.9, -.7, -.45, -.3], grip: [.24, 0], up: 1 },
  fingertip: { T: [[.07, -.05], [.17, -.13], [.28, -.12], [.35, -.05]], A: [[.21, -.07], [.41, -.12], [.59, -.11], [.74, -.05]], B: [[.24, -.025], [.39, -.03], [.48, .05], [.45, .15]], C: [[.23, .03], [.35, .045], [.42, .115], [.38, .2]], D: [[.18, .075], [.27, .11], [.31, .175], [.27, .245]], cv: [1, 1, 1, 1, 1], grip: [.86, .03] },
  held: { T: [[.07, -.05], [.16, -.14], [.27, -.16], [.36, -.12]], A: [[.2, -.065], [.36, -.1], [.46, -.05], [.5, .05]], B: [[.23, -.02], [.38, -.035], [.47, .025], [.5, .12]], C: [[.22, .03], [.36, .035], [.44, .09], [.45, .18]], D: [[.17, .075], [.28, .1], [.35, .15], [.36, .235]], cv: [1, 1, 1, 1, 1], grip: [.36, .06] },
};
export const HANDS = Object.keys(HP);
const FN = ["T", "A", "B", "C", "D"], HW = { T: [.045, .025], A: [.042, .022], B: [.043, .022], C: [.041, .022], D: [.038, .02] };
function handPose(n, to, u = 0) {
  const a = HP[n]; if (!a) throw new Error(`tala: no hand "${n}" (have ${HANDS.join(", ")})`); if (!to || u <= 0) return a; const b = HP[to]; if (!b) throw new Error(`tala: no hand "${to}"`);
  const r = { grip: l2(a.grip, b.grip, u), cv: a.cv.map((v, i) => lerp(v, b.cv[i], u)), up: lerp(a.up ?? 0, b.up ?? 0, u) }; for (const f of FN) r[f] = a[f].map((p, i) => l2(p, b[f][i], u)); return r;
}
export function talaHand(name, o = {}) {
  const P = handPose(name, o.to, clamp(o.u ?? 0)), k = o.k ?? 300, z = k * (o.size ?? 1), side = o.side ?? 1, an = (o.ang ?? 0) * D, w = o.w ?? LW(k) * Math.min(1.3, Math.sqrt(o.size ?? 1)), T = ([x, y]) => { const X = x * z, Y = y * z * side; return [(o.x ?? 0) + X * Math.cos(an) - Y * Math.sin(an), (o.y ?? 0) + X * Math.sin(an) + Y * Math.cos(an)]; };
  const life = (f, i) => 1.6 * Math.sin((o.t ?? 0) * 1.3 + i * 1.7) * D, sk = o.skin ?? { f: M.tskin, s: M.tskinS, l: M.tskinL }, C = {}, W = {}, tube = {};
  FN.forEach((f, i) => { const r = P[f][0], a = life(f, i), q = P[f].map((p) => { const x = p[0] - r[0], y = p[1] - r[1]; return T([r[0] + x * Math.cos(a) - y * Math.sin(a), r[1] + x * Math.sin(a) + y * Math.cos(a)]); }); C[f] = sample(q, 4); const [w0, w1] = HW[f]; W[f] = (u) => lerp(w0, w1, u) * z * (1 + .09 * Math.exp(-(((u - .36) / .07) ** 2)) + .07 * Math.exp(-(((u - .68) / .06) ** 2))); tube[f] = tubePts(C[f], W[f]); });
  const palm = path((side > 0 ? PALM : PALM.slice().reverse()).map(T)), all = [palm, ...FN.map((f) => path(tube[f]))].join(""), st = o.stub, id = uid("h");
  let s = `<path d="${all}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 1.3)}" stroke-linejoin="round"/>`;
  if (st) s += S(path(st.L, false) + path(st.R, false), w * 1.3).replace(/linecap="round"/, 'linecap="butt"') + F(path([...st.L, ...st.R.slice().reverse()]), sk.f) + st.shade;
  let q = ""; const dn = side > 0 ? 1 : 0;
  // the shadow side of every finger, the hollow of the hand
  FN.forEach((f) => { const n = C[f].length, e = dn ? tube[f].slice(n + 3).reverse() : tube[f].slice(0, n), a = f === "T" ? 2 : 4; q += F(path([[...e[a], 1], ...e.slice(a + 1), ...C[f].slice(a + 2).reverse().map((p, i) => l2(p, e[n - 1 - i], .12 + .16 * hash(i, 4)))]), sk.s, .85); });
  const up = P.up ?? 0; q += F(path([[.0, .03], [.1, .04], [.2, .05], [.27, .03], [.3, .13], [.1, .14], [-.05, .1]].map(T)), sk.s, .85 * (1 - up)) + F(path([[.02, .045], [.09, .02], [.15, .04], [.2, .1], [.26, .06], [.27, .14], [.1, .14], [-.03, .09]].map(T)), sk.s, .8 * up) + brush([[.1, -.085], [.135, -.03], [.12, .03]].map(T), [.002 * z, .013 * z, .003 * z], sk.s, up) + F(path([[.03, -.05], [.1, -.075], [.19, -.085], [.13, -.055], [.07, -.03]].map(T)), sk.l, .55);
  if (!up) for (const [a, b, c] of [[[.0, -.02], [.09, -.03], [.2, -.07]], [[.04, .0], [.13, .0], [.22, .025]]]) q += brush([a, b, c].map(T), [.009 * z, .008 * z, .002 * z], M.vein, .75);
  s += `<clipPath id="${id}"><path d="${all}"/></clipPath>${F(all, sk.f)}<g clip-path="url(#${id})">${q}</g>`;
  // a cut between fingers that lie together
  for (const [a, b] of [["A", "B"], ["B", "C"], ["C", "D"]]) { const p = l2(C[a][0], C[b][0], .5), e = l2(C[a][4], C[b][4], .5); if (Math.hypot(C[a][6][0] - C[b][6][0], C[a][6][1] - C[b][6][1]) < (W[a](.5) + W[b](.5)) * 1.15) s += brush([l2(p, e, .3), l2(p, e, .65), e], [.002 * z, .008 * z, .012 * z], E.ink); }
  // claws: long, black, one hook each
  const tips = []; let cl = "", hi = "";
  FN.forEach((f, i) => { const c = C[f], n = c.length - 1, a0 = Math.atan2(c[n][1] - c[n - 2][1], c[n][0] - c[n - 2][0]), L = (f === "T" ? .15 : .19) * z, cv = P.cv[i] * side, pts = [[c[n][0] - Math.cos(a0) * .022 * z, c[n][1] - Math.sin(a0) * .022 * z]]; for (let j = 0; j < 5; j++) { const a = a0 + cv * (-.12 + .34 * j); pts.push([pts[j][0] + Math.cos(a) * L / 5, pts[j][1] + Math.sin(a) * L / 5]); } const h = W[f](1) * .9, tp = tubePts(pts, (u) => h * (1 - u) ** .72 + .4); cl += path(tp.map((p, j) => j === 0 ? [...p, 1] : j === pts.length + 1 ? [...p, 1] : p)); const e = cv > 0 ? 0 : 1; hi += path(pts.slice(1, 5).map((p, j) => { const q2 = tp[e ? tp.length - 2 - j : j + 1]; return l2(p, q2, .45); }), false); tips.push(pts[5]); });
  s += `<path d="${cl}" fill="${E.claw}" stroke="${E.ink}" stroke-width="${f1(w * .9)}" stroke-linejoin="round"/>` + S(hi, .012 * z, E.clawL);
  const at = { wrist: [o.x ?? 0, o.y ?? 0], grip: T(P.grip), tips, palm: T([.17, 0]) };
  if (o.owner) logHand({ owner: o.owner, wrist: at.wrist, tip: C.B[C.B.length - 1], grip: at.grip, pose: name, headH: k, big: true, holds: o.holds, touch: o.touch, reach: o.reach, cover: o.cover, arm: o.arm });
  return { svg: s, at };
}
const gripVec = (name, o) => { const g = handPose(name, o.to, clamp(o.u ?? 0)).grip, z = (o.k ?? 300) * (o.size ?? 1), a = (o.ang ?? 0) * D, Y = g[1] * (o.side ?? 1); return [(g[0] * Math.cos(a) - Y * Math.sin(a)) * z, (g[0] * Math.sin(a) + Y * Math.cos(a)) * z]; };
export function handAt(name, o) { const v = gripVec(name, o); return talaHand(name, { ...o, x: o.grip[0] - v[0], y: o.grip[1] - v[1] }); }

// ---------- one arm: thin, too long, a sharp elbow, veins; forearm and hand are one outline
function arm(o) {
  const { k, from, l, bend, side = 1, t = 0, lt = 1, g = [1, 1] } = o, pose = o.pose ?? "open", size = o.size ?? 1; let to = o.to, ang = o.ang, El, Wr, dir = 0;
  for (let it = 0; it < 6; it++) {   // the hand's angle hangs on the forearm, the forearm on the hand
    const v = gripVec(pose, { k, size, side, ang: ang ?? dir + (o.flex ?? 0), to: o.toPose, u: o.u }), W0 = o.wrist ?? [to[0] - v[0], to[1] - v[1]], dx = W0[0] - from[0], dy = W0[1] - from[1], d0 = Math.hypot(dx, dy) || 1, A = l[0] * k, B = l[1] * k, d = clamp(d0, Math.abs(A - B) * 1.02 + 2, (A + B) * .995);
    Wr = [from[0] + dx / d0 * d, from[1] + dy / d0 * d]; const c = clamp((A * A + d * d - B * B) / (2 * A * d), -1, 1), a = Math.atan2(dy, dx) + bend * Math.acos(c); El = [from[0] + Math.cos(a) * A, from[1] + Math.sin(a) * A]; dir = Math.atan2(Wr[1] - El[1], Wr[0] - El[0]) / D;
  }
  ang = ang ?? dir + (o.flex ?? 0);
  const ea = l2(from, El, .8), eb = l2(El, Wr, .2), C = sample([from, l2(from, El, .45), ea, l2(El, l2(ea, eb, .5), .34), eb, l2(El, Wr, .58), Wr], 4), n = C.length, w = (u) => { const q = u * 24, W = [.12, .1, .082, .1, .092, .07, .058], i = Math.min(5, Math.floor(q / 4)); return lerp(W[i], W[i + 1], sm(0, 1, q / 4 - i)) * k * lerp(g[0], g[1], u); };
  const TB = tubePts(C, w, { tip: false }), L = TB.slice(0, n), R = TB.slice(n).reverse(), dn = (L[n >> 1][1] + L[n - 2][1]) > (R[n >> 1][1] + R[n - 2][1]) ? L : R, lw = LW(k), d = path([...L, ...R.slice().reverse()]);
  const strip = (a, b) => F(path([...dn.slice(a, b), ...C.slice(a, b).map((p, i) => l2(p, dn[a + i], .1 + .28 * hash(a + i, 6))).reverse()]), M.tskinS, .9), on = (u, v) => { const q = clamp(u) * (n - 1), i = Math.min(n - 2, Math.floor(q)), a = l2(L[i], L[i + 1], q - i), b = l2(R[i], R[i + 1], q - i); return l2(a, b, v); };
  let q = strip(0, n); const VV = [[1, [.2, .3], [.3, .5], [.4, .42], [.5, .55], [.6, .4], [.72, .52], [.86, .45], [.99, .5]], [.8, [.6, .4], [.66, .24], [.74, .2]], [.8, [.72, .52], [.79, .72], [.88, .74]], [.7, [.3, .5], [.35, .72], [.43, .78]], [.7, [.4, .42], [.45, .22], [.52, .18]]];
  for (const [z, ...V] of VV) q += brush(V.map(([u, v]) => on(u, v)), V.map((_, i) => lerp(.014, .004, i / (V.length - 1)) * 1.35 * z * k * lerp(g[0], g[1], V[0][0])), mix(M.vein, E.ink, .18), .95);
  q += brush([on(.44, .2), on(.5, .1), on(.56, .22)], [.002, .012, .002].map((v) => v * k), M.tskinL, .7);
  const cut = n - 4, stub = { L: L.slice(cut), R: R.slice(cut), shade: strip(cut, n) }, h = talaHand(pose, { x: Wr[0], y: Wr[1], k, ang, side, size, to: o.toPose, u: o.u, t, stub, owner: o.owner, holds: o.holds, touch: o.touch, reach: o.reach, cover: o.cover });
  if (o.owner) logArm({ owner: o.owner, shoulder: from, elbow: El, wrist: Wr, k: 1, headH: k * .9, headW: .7 * k, handLen: .75 * k * size, sleeveW: .24 * k, cuff: Wr, glove: Wr, side: true, holding: !!o.holds, deep: true, fore: l[1] / l[0] });
  return { arm: `<path d="${d}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(lw * 1.3)}" stroke-linejoin="round"/>` + uidClip(d, M.tskin, q), hand: h.svg, at: h.at, elbow: El, wrist: Wr, dir, up: Math.atan2(El[1] - from[1], El[0] - from[0]) / D, miss: Math.hypot(h.at.grip[0] - (to?.[0] ?? h.at.grip[0]), h.at.grip[1] - (to?.[1] ?? h.at.grip[1])) };
}

// ---------- the puffed sleeve, in the upper arm's own frame (x along the arm, y across): bell, lining, torn hem, ochre print
const SLV = [[-.17, -.1], [-.225, .0], [-.17, .125], [.02, .185], [.22, .235], [.385, .285, 1], [.4, .23], [.425, .16, 1], [.41, .12], [.45, .06, 1], [.425, -.02], [.44, -.1, 1], [.4, -.16], [.35, -.265, 1], [.2, -.215], [.02, -.16]];
const LINING = [[.33, .24], [.385, .285, 1], [.47, .2], [.515, .06], [.5, -.09], [.43, -.21], [.35, -.265, 1], [.33, -.1]];
function sleeve(from, dir, k, { flip = 1, z = 1, t = 0, dark = 0, light = 1 } = {}) {
  const a = (dir + (((90 - dir + 540) % 360) - 180) * .22) * D, sw = .012 * Math.sin(t * 1.3 + flip), T = ([x, y, c]) => { const X = x * k * z, Y = (y + sw * Math.max(0, x)) * flip * k * z, p = [from[0] + X * Math.cos(a) - Y * Math.sin(a), from[1] + X * Math.sin(a) + Y * Math.cos(a)]; return c ? [...p, 1] : p; }, P = (L, c = true) => path(L.map(T), c), lw = LW(k), cl = mix(M.tblouse, M.tblouseS, dark), cs = mix(M.tblouseS, E.ink, dark * .3);
  let q = "", m = "";
  for (const [b, r, s] of [[-1.25, .15, .8], [-.62, .2, 1], [0, .25, 1.15], [.62, .2, 1], [1.25, .15, .8]]) { const p = (d, e) => [.262 - Math.cos(b) * d - Math.sin(b) * e, Math.sin(b) * d + Math.cos(b) * e]; m += P([[...p(.055, 0), 1], p(r * .55, .027 * s), [...p(r, 0), 1], p(r * .55, -.027 * s)]); }
  for (const y of [-.17, -.115, -.06, 0, .06, .115, .17]) m += P([[.365, y - .012], [.385, y], [.365, y + .012], [.35, y]]);
  const band = (x, w) => { const L = [-.27, -.18, -.09, 0, .09, .18, .27].map((y) => [x + .02 - y * y * .5, y]); return path([...L.map(T), ...L.map(([x2, y]) => T([x2 + w, y])).reverse()]); }; m += band(.297, .026) + band(.332, .009);
  q += F(P([[-.25, .02], [-.05, .075], [.12, .1], [.2, .16], [.32, .13], [.45, .17], [.42, .34], [0, .3]].map(([x, y]) => [x, light > 0 ? y : -y])), cs, .75) + F(m, M.temb, dark ? .6 : .95);
  q += F(P([[.36, -.3], [.33, -.19], [.385, -.13], [.36, -.03], [.4, .05], [.37, .14], [.4, .3], [.5, .3], [.5, -.3]]), cs, .8) + S(P([[-.12, -.03], [.03, -.06], [.13, -.06]], false) + P([[-.13, .03], [.0, .05]], false), lw * .5, mix(cs, E.ink, .4));
  return { back: shape(P(LINING), mix(cs, E.ink, .42), "", lw), front: shape(P(SLV), cl, q, lw) };
}

// ---------- the ring of petals: wet, leathery, shut like a mouth; they breathe and search
export function petals(cx, cy, w, { k, ang = 0, open = 0, torn = 0, t = 0, h = .62, seed = 1 } = {}) {
  const kk = k ?? w / .85, a0 = ang * D, lw = LW(kk) * .9, R = (x, y) => [cx + x * Math.cos(a0) - y * Math.sin(a0), cy + x * Math.sin(a0) + y * Math.cos(a0)]; let s = "", salt = "";
  const L = [[-.36, .8, .3, -9, 0], [.0, .84, .3, 0, 0], [.36, .8, .3, 9, 0], [-.45, .84, .36, -12, 1], [.45, .82, .36, 12, 1], [-.25, .98, .42, -8, 2], [.26, .96, .42, 9, 2], [.0, 1.1, .44, 0, 3]];
  if (open > .02) s += F(path([[-.46, .0], [-.4, .3], [0, .42], [.4, .3], [.46, 0]].map(([x, y]) => R(x * w, y * h * kk))), E.black);
  L.forEach(([x, len, wd, tilt, lay], i) => {
    const srch = 1.8 * Math.sin(t * 1.9 + i * 2.1 + seed) + 1.1 * Math.sin(t * 3.1 + i * 4.3), br = 1 + .02 * Math.sin(t * 1.7 + i), an = (tilt * (1 - .5 * open) + srch * (1 + 2 * open) - Math.sign(x || .001) * open * (26 + 20 * Math.abs(x)) * (x === 0 ? .35 : 1)) * D, Ln = len * h * kk * br * (1 - .1 * open), W2 = wd * w * .62, rg = torn * .1;
    const T = (u, v) => { const X = v * W2, Y = u * Ln, bx = x * w; return R(bx + X * Math.cos(an) - Y * Math.sin(an), X * Math.sin(an) + Y * Math.cos(an) - .04 * kk); }, tip = .03 * Math.sin(t * 2.3 + i * 1.3);
    const O = [[-.05, -.72], [.22, -1.0], [.5, -.92], [.76, -.5], [1.02, tip * 3, 1], [.76, .52], [.5, .94], [.22, 1.0], [-.05, .72]].map(([u, v, c], j) => { const p = T(u - (torn && j % 2 ? rg * hash(i, j) : 0), v * (torn && j % 2 ? 1 - torn * .22 * hash(j, i) : 1)); return c || (torn > .5 && j % 3 === 1) ? [...p, 1] : p; });
    const base = lay === 0 ? M.petalD : lay === 1 ? mix(M.petal, M.petalD, .5) : M.petal, dk = lay ? M.petalD : mix(M.petalD, E.ink, .4); let q = F(path([[-.05, -.8], [.3, -.62], [.6, -.52], [.95, -.05], [1.05, 0], [.8, -.7], [.4, -1.2], [0, -1.1]].map(([u, v]) => T(u, v * (x > 0 ? -1 : 1)))), dk, .9);
    if (lay) { for (const v of [-.62, -.3, .06, .4, .7]) q += brush([T(.12, v * .8), T(.42, v), T(.72, v * .6), T(.92, v * .12)], [.002, .008, .007, .001].map((r) => r * kk), M.petalL, .85); q += F(path([[.16, .3], [.36, .48], [.62, .34], [.4, .3]].map(([u, v]) => T(u, v * (x > 0 ? -1 : 1) * -1))), mix(M.petalL, M.tskinL, .28), .75); }
    s += shape(path(O), mix(base, M.ash, torn * .25), q, lw);
    if (torn > .02 && lay) { const e = O.slice(2, 7).map((p, j) => [p[0] + (hash(i, j) - .5) * .02 * kk, p[1]]); salt += brush(e, e.map((_, j) => (j === 0 || j === 4 ? .1 : hash(j, i + 2) < .4 ? .16 : .5 + .6 * hash(j, i)) * .036 * kk * torn), M.salt); for (let j = 0; j < 5; j++) { const p = T(.25 + .65 * hash(i, j + 3), (hash(i, j + 9) - .5) * 1.7), r = (.006 + .006 * hash(j, i)) * kk * torn; salt += F(path([[p[0] - r, p[1], 1], [p[0], p[1] - r, 1], [p[0] + r, p[1] + r * .3, 1], [p[0], p[1] + r, 1]]), M.salt); } }
  });
  return s + salt;
}

// ---------- the trunks (hh, origin = the head's centre). T(p) = where a typed point lands
const PRINT = (T, k, L, off, w, drops = true) => {   // two ochre lines under a neckline + drops
  const A = L.map(([x, y]) => [x, y + off]); let d = brush(A.map((p) => T(p)), A.map(() => w * k), M.temb) + brush(A.map(([x, y]) => T([x, y + .034])), A.map(() => w * .45 * k), M.temb); if (drops) d += F(A.slice(1, -1).map(([x, y]) => path([[x, y + .055, 1], [x + .015, y + .09], [x, y + .125, 1], [x - .015, y + .09]].map((p) => p[2] ? [...T(p), 1] : T(p)))).join(""), M.temb); return d; };
const holesOf = (T, L, k) => L.map(([x, y, a, b]) => shape(path([[x - a, y, 1], [x - a * .3, y - b * .8], [x + a * .4, y - b, 1], [x + a, y + b * .1], [x + a * .3, y + b, 1], [x - a * .6, y + b * .6]].map((p) => p[2] ? [...T(p), 1] : T(p))), mix(M.tskinS, E.ink, .25), "", LW(k) * .6)).join("");
const P_ = (T, L, c = true) => path(L.map((p) => p[2] ? [...T(p), 1] : T(p)), c);
function neckOf(base, top, k, st, half = .15, fw = .19) {
  const C = sample([base, [lerp(base[0], top[0], .45) + (st.neckBow ?? 0) * k, lerp(base[1], top[1], .5)], top], 4), n = C.length, w = (u) => lerp(fw, half, sm(0, .5, u)) * k * .92 + .006 * k * Math.sin(u * 9), tb = tubePts(C, w, { tip: false }), A = tb.slice(0, n), B = tb.slice(n).reverse(), on = (u, v) => { const q = clamp(u) * (n - 1), i = Math.min(n - 2, Math.floor(q)); return l2(l2(A[i], A[i + 1], q - i), l2(B[i], B[i + 1], q - i), v); };
  let q = F(path([on(1, 0), on(1, 1), on(.62, .98), on(.7, .7), on(.55, .5), on(.68, .24), on(.6, .0)]), M.tskinS, .95) + F(path([on(0, 0), on(.3, .05), on(.55, .0), on(.55, .16), on(.3, .24), on(0, .3)].map((p) => p)), M.tskinS, .7);
  for (const [a, b, c] of [[[0, .42], [.4, .3], [.9, .2]], [[0, .6], [.4, .68], [.9, .82]], [[.1, .5], [.45, .5], [.75, .52]]]) q += brush([on(...a), on(...b), on(...c)], [.004, .014, .003].map((v) => v * k), mix(M.tskinS, E.ink, .35));
  for (const V of [[[.02, .8], [.25, .74], [.42, .86], [.7, .78]], [[.25, .74], [.4, .62], [.56, .6]], [[.05, .22], [.3, .14], [.5, .22], [.8, .12]]]) q += brush(V.map(([u, v]) => on(u, v)), V.map((_, i) => lerp(.014, .003, i / (V.length - 1)) * k), M.vein, .9);
  const lp = clamp(st.lump ?? 0); if (lp > .01) {   // a small shape that moves under the skin
    const u = 1 - clamp(st.lumpAt ?? .5), c = on(u, .5 + .16 * Math.sin((st.t ?? 0) * 3)), r = .105 * k * lp, wob = .1 * Math.sin((st.t ?? 0) * 11), B2 = (f, X = 0, Y = 0) => [[-1, .1], [-.7, -.65], [0, -.92 - wob], [.72, -.6], [1, .12], [.62, .72], [0, .9 + wob], [-.66, .7]].map(([x, y]) => [c[0] + (x * f + X) * r, c[1] + (y * f + Y) * r * 1.12]);
    q += F(path(B2(1.16, .06, .16)), mix(M.tskinS, E.ink, .3), .85) + F(path(B2(1)), M.tskin) + F(path([[-.8, -.1], [-.4, -.7], [.2, -.8], [.5, -.5], [0, -.42], [-.5, .05]].map(([x, y]) => [c[0] + x * r, c[1] + y * r])), M.tskinL) + brush([[-.95, .3], [-.5, .86], [.2, .98], [.85, .5]].map(([x, y]) => [c[0] + x * r, c[1] + y * r * 1.12]), [.003, .014, .015, .003].map((v) => v * k), mix(M.tskinS, E.ink, .6)) + brush([[-.3, -.9], [-.05, -.2], [.3, .3], [.25, .9]].map(([x, y]) => [c[0] + x * r, c[1] + y * r]), [.004, .01, .008, .003].map((v) => v * k), M.vein); }
  const lw = LW(k), ed = `${path(A, false)}${path(B, false)}`; return `${uidClip(path([...A, ...B.slice().reverse()]), M.tskin, q)}${S(ed, lw)}`;
}
const uidClip = (d, c, inner) => { const id = uid("n"); return `<clipPath id="${id}"><path d="${d}"/></clipPath>${F(d, c)}<g clip-path="url(#${id})">${inner}</g>`; };
const knobs = (T, L, k, r0) => L.map(([x, y, r = 1], i) => { const c = T([x, y]), r2 = r0 * r * k; return shape(path([[-1, .1], [-.55, -.75], [.35, -.85], [1, -.05], [.6, .75], [-.4, .8]].map(([a, b]) => [c[0] + a * r2, c[1] + b * r2 * .8])), M.tskin, F(path([[-1, .3], [0, .1], [1.1, .1], [.6, 1], [-.6, 1]].map(([a, b]) => [c[0] + a * r2, c[1] + b * r2 * .8])), M.tskinS), LW(k) * .7) + brush([[-.5, -.35], [0, -.5], [.45, -.35]].map(([a, b]) => [c[0] + a * r2, c[1] + b * r2]), [.002, .011, .002].map((v) => v * k), M.tskinL); }).join("");

function loomTrunk(T, k, st) {
  const lw = LW(k), skin = [[-.66, -.42], [-.45, -.62], [-.2, -.5], [.1, -.5], [.34, -.62], [.58, -.45], [.45, -.05], [.16, .22], [-.1, .34], [-.5, .3], [-.62, 0]];
  let q = F(P_(T, [[-.2, -.5], [.6, -.6], [.5, .3], [.0, .4], [-.18, .22], [-.14, 0], [-.3, -.2]]), M.tskinS, .85);
  for (const V of [[[-.52, -.1], [-.36, -.02], [-.2, .02]], [[-.54, .0], [-.37, .08], [-.2, .11]], [[-.53, .09], [-.38, .16], [-.22, .19]]]) q += brush(V.map(T), [.003, .02, .004].map((v) => v * k), M.tskinS) + brush(V.map(([x, y]) => T([x, y - .025])), [.002, .01, .002].map((v) => v * k), M.tskinL, .8);
  q += brush([[-.6, -.3], [-.46, -.2], [-.3, -.17]].map(T), [.004, .018, .004].map((v) => v * k), mix(M.tskinS, E.ink, .4)) + brush([[.52, -.3], [.4, -.18], [.2, -.14]].map(T), [.004, .018, .004].map((v) => v * k), mix(M.tskinS, E.ink, .4)) + brush([[-.5, -.4], [-.42, -.28], [-.46, -.14], [-.38, -.02]].map(T), [.012, .009, .009, .003].map((v) => v * k), M.vein);
  const HEM = [[-.63, -.12], [-.53, .04], [-.4, .13], [-.2, .18], [.0, .17], [.2, .06], [.42, -.12], [.56, -.1, 1], [.5, .13], [.46, .3, 1], [.38, .2], [.32, .33, 1], [.26, .25], [.16, .42, 1], [.09, .3], [.02, .37, 1], [-.06, .3], [-.13, .28], [-.215, .455, 1], [-.265, .33], [-.33, .36], [-.39, .5, 1], [-.44, .345], [-.505, .37], [-.55, .4, 1], [-.575, .24], [-.655, .3, 1], [-.67, .08]];
  let c = F(P_(T, [[-.12, .1], [.6, -.2], [.55, .4], [-.1, .55], [-.04, .35], [-.16, .28]]), M.tblouseS, .8) + F(P_(T, [[-.7, .3], [-.6, .2], [-.5, .3], [-.4, .27], [-.3, .3], [-.2, .24], [0, .3], [0, .6], [-.7, .6]]), M.tblouseS, .55) + PRINT(T, k, [[-.58, -.02], [-.49, .09], [-.38, .16], [-.2, .21], [.0, .2], [.2, .09]], .035, .02) + S(P_(T, [[-.53, .2], [-.56, .3]], false) + P_(T, [[-.36, .3], [-.38, .42]], false), lw * .5, mix(M.tblouseS, E.ink, .4));
  return { petal: petals(...T([-.3, .17]), .66 * k, { k, t: st.t, h: .5, ...st.petals }), body: shape(P_(T, skin), M.tskin, q, lw) + shape(P_(T, HEM), M.tblouse, c, lw) + holesOf(T, [[-.46, .27, .035, .055], [-.24, .3, .026, .06], [.12, .26, .03, .05]], k) };
}
function sideTrunk(T, k, st) {   // key-I7: she looks right; spine and ribs on the left
  const lw = LW(k), sk = [[-.36, .1], [-.62, .06], [-.86, .16], [-1.03, .33], [-1.1, .52], [-1.13, .74], [-1.12, .98], [-1.12, 1.2], [-1.1, 1.5], [-.7, 1.56], [-.5, 1.2], [-.34, .86], [-.22, .55], [-.2, .3]];
  let q = F(P_(T, [[-.55, .1], [-.68, .35], [-.74, .6], [-.8, .9], [-.95, 1.2], [-1.0, 1.6], [-.3, 1.6], [-.1, .3]]), M.tskinS, .8), RB = "";
  for (let i = 0; i < 7; i++) { const y = .4 + i * .125, x = -1.09 - .02 * Math.sin(i * .8), V = [[x + .09, y - .02], [x + .24, y + .045], [x + .4, y + .13], [x + .5, y + .23]]; RB += brush(V.map(T), [.004, .03, .024, .004].map((v) => v * k), M.tskinS) + brush(V.map(([a, b]) => T([a + .01, b - .035])), [.002, .015, .012, .002].map((v) => v * k), M.tskinL) + brush(V.map(([a, b]) => T([a - .004, b + .012])), [.002, .008, .006, .001].map((v) => v * k), mix(M.tskinS, E.ink, .5)); }
  q += RB + brush([[-.86, .22], [-.76, .34], [-.72, .5], [-.62, .6]].map(T), [.014, .01, .008, .003].map((v) => v * k), M.vein) + brush([[-.76, .34], [-.63, .36], [-.55, .32]].map(T), [.01, .008, .003].map((v) => v * k), M.vein) + brush([[-.9, .25], [-.74, .29], [-.6, .24]].map(T), [.003, .018, .003].map((v) => v * k), mix(M.tskinS, E.ink, .3));
  const bl = [[-.3, .24], [-.18, .5], [-.3, .86], [-.42, 1.18], [-.5, 1.42], [-.47, 1.62, 1], [-.56, 1.48], [-.63, 1.52], [-.7, 1.71, 1], [-.75, 1.5], [-.83, 1.42], [-.93, 1.62, 1], [-.96, 1.44], [-1.05, 1.42], [-1.2, 1.56, 1], [-1.13, 1.34], [-1.1, 1.22], [-.9, 1.16], [-.74, 1.04], [-.64, .86], [-.58, .6], [-.55, .34]];
  const c = F(P_(T, [[-.16, .4], [-.4, .7], [-.5, 1.0], [-.62, 1.2], [-.6, 1.8], [-.2, 1.7]]), M.tblouseS, .75) + F(P_(T, [[-1.2, 1.36], [-1.0, 1.34], [-.85, 1.36], [-.7, 1.42], [-.55, 1.38], [-.5, 1.8], [-1.2, 1.8]]), M.tblouseS, .55) + PRINT(T, k, [[-1.06, 1.24], [-.9, 1.2], [-.74, 1.08], [-.64, .9]], .03, .017, false) + S(P_(T, [[-.52, .8], [-.62, 1.05], [-.68, 1.3]], false) + P_(T, [[-.4, .9], [-.52, 1.2]], false), lw * .5, mix(M.tblouseS, E.ink, .4));
  return { petal: petals(...T([-.83, 1.42]), .78 * k, { k, t: st.t, ang: st.trunkRot * .6, ...st.petals }), body: knobs(T, [[-.9, .17, .8], [-1.045, .31, .95], [-1.13, .48, 1.05], [-1.165, .66, 1.1], [-1.17, .84, 1.05], [-1.16, 1.01, 1], [-1.15, 1.17, .9]], k, .085) + shape(P_(T, sk), M.tskin, q, lw) + shape(P_(T, bl), M.tblouse, c, lw) + holesOf(T, [[-.62, 1.34, .03, .06], [-.88, 1.33, .03, .05]], k) };
}
function frontTrunk(T, k, st) {
  const lw = LW(k), sk = [[-.17, .55], [-.34, .5], [-.56, .42], [-.66, .55], [-.5, .95], [-.4, 1.3], [-.36, 1.7], [.36, 1.7], [.4, 1.3], [.5, .95], [.66, .55], [.56, .42], [.34, .5], [.17, .55]], lt = st.light ?? 1;
  let q = F(P_(T, [[-.02, .7], [-.1, 1.0], [-.04, 1.3], [-.1, 1.8], [-.7, 1.8], [-.7, .4], [-.45, .5], [-.3, .74]].map(([x, y]) => [x * lt, y])), M.tskinS, .8);
  for (const s of [-1, 1]) { q += brush([[.03, .84], [.16, .77], [.34, .72], [.52, .56]].map(([x, y]) => T([x * s, y])), [.006, .022, .02, .004].map((v) => v * k), mix(M.tskinS, E.ink, .35)) + brush([[.05, .8], [.18, .735], [.36, .68]].map(([x, y]) => T([x * s, y])), [.003, .015, .003].map((v) => v * k), M.tskinL); for (let i = 0; i < 4; i++) q += brush([[.05, .93 + i * .065], [.17, .9 + i * .07], [.31, .92 + i * .08]].map(([x, y]) => T([x * s, y])), [.002, .015, .003].map((v) => v * k), M.tskinS); }
  q += brush([[0, .86], [.01, 1.0], [0, 1.15]].map(T), [.012, .014, .004].map((v) => v * k), M.tskinS) + brush([[.3, .6], [.24, .74], [.3, .86], [.24, .98]].map(T), [.014, .01, .009, .003].map((v) => v * k), M.vein) + brush([[-.28, .64], [-.3, .8], [-.2, .9]].map(T), [.012, .01, .003].map((v) => v * k), M.vein);
  const bl = [[-.62, .5], [-.46, .62], [-.34, .86], [-.18, 1.02], [0, 1.07], [.18, 1.02], [.34, .86], [.46, .62], [.62, .5], [.58, .85], [.47, 1.2], [.43, 1.5], [.52, 1.86, 1], [.4, 1.7], [.34, 1.68], [.27, 1.95, 1], [.19, 1.73], [.11, 1.72], [.03, 2.02, 1], [-.05, 1.75], [-.14, 1.68], [-.2, 1.9, 1], [-.28, 1.7], [-.36, 1.7], [-.47, 1.9, 1], [-.43, 1.5], [-.47, 1.2], [-.58, .85]];
  const c = F(P_(T, [[-.06, 1.05], [-.14, 1.3], [-.04, 1.5], [-.12, 2.1], [-.7, 2.1], [-.7, .5], [-.5, .7], [-.4, .95]].map(([x, y]) => [x * lt, y])), M.tblouseS, .7) + F(P_(T, [[-.6, 1.6], [-.4, 1.54], [-.25, 1.62], [-.1, 1.56], [.1, 1.63], [.3, 1.55], [.6, 1.62], [.6, 2.1], [-.6, 2.1]]), M.tblouseS, .55) + PRINT(T, k, [[-.45, .7], [-.34, .9], [-.18, 1.06], [0, 1.11], [.18, 1.06], [.34, .9], [.45, .7]], .03, .02) + S(P_(T, [[-.32, 1.1], [-.28, 1.4], [-.33, 1.62]], false) + P_(T, [[.3, 1.12], [.25, 1.36], [.29, 1.6]], false) + P_(T, [[.05, 1.3], [.02, 1.6]], false), lw * .5, mix(M.tblouseS, E.ink, .4));
  return { petal: petals(...T([0, 1.7]), .84 * k, { k, t: st.t, h: .74, ...st.petals }), body: shape(P_(T, sk), M.tskin, q, lw) + shape(P_(T, bl), M.tblouse, c, lw) + holesOf(T, [[-.26, 1.5, .04, .08], [.16, 1.44, .035, .07], [.33, 1.62, .03, .05], [-.05, 1.6, .028, .05]], k) };
}
const holesDirt = (T, k, s) => S(P_(T, [[-.4, -.9], [-.3, -.84]].map(([x, y]) => [x * s, y]), false) + P_(T, [[-.5, -.6], [-.38, -.55]].map(([x, y]) => [x * s, y]), false), LW(k) * .5, mix(M.tblouseS, E.ink, .4));
function domeTrunk(T, k, st, low) {   // the body behind the head, foreshortened: the back with its spine, petals at the far end
  const lw = LW(k), sk = [[-.62, -.12], [-.6, -.42], [-.46, -.66], [-.36, -.95], [-.27, -1.25], [.27, -1.25], [.36, -.95], [.46, -.66], [.6, -.42], [.62, -.12], [.3, .3], [-.3, .3]];
  let q = F(P_(T, [[-.7, .3], [-.5, -.2], [-.4, -.5], [-.24, -.7], [-.3, -1.0], [-.14, -1.3], [-.6, -1.4]]), M.tskinS, .85) + F(P_(T, [[-.7, -.1], [-.3, -.28], [0, -.33], [.3, -.28], [.7, -.1], [.6, .4], [-.6, .4]]), M.tskinS, .8);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const y = -.52 - i * .12, z = 1 - i * .08, V = [[.07, y], [.2 * z, y + .035], [.33 * z, y + .11], [.42 * z, y + .2]]; q += brush(V.map(([a, b]) => T([a * s, b])), [.004, .024, .018, .003].map((v) => v * k * z), mix(M.tskinS, E.ink, .12)) + brush(V.map(([a, b]) => T([a * s, b - .028])), [.002, .012, .009, .001].map((v) => v * k * z), M.tskinL, .85); }
  for (const s of [-1, 1]) q += brush([[.16, -.38], [.3, -.5], [.44, -.5], [.52, -.36]].map(([a, b]) => T([a * s, b])), [.003, .02, .018, .003].map((v) => v * k), mix(M.tskinS, E.ink, .4));
  const L = [[-.66, .02], [-.66, -.42], [-.52, -.7], [-.42, -1.0], [-.36, -1.2], [-.2, -1.2], [-.09, -1.0, 1], [-.2, -.98], [-.23, -.9], [-.12, -.74, 1], [-.27, -.72], [-.31, -.62], [-.2, -.44, 1], [-.36, -.42], [-.39, -.32], [-.27, -.14, 1], [-.42, .1]], c = (s) => F(P_(T, [[-.66, .0], [-.5, -.4], [-.42, -.65], [-.33, -.9], [-.3, -1.3], [-.6, -1.3], [-.8, -.2]].map(([x, y]) => [x * s, y])), M.tblouseS, s < 0 ? .5 : .8) + PRINT(T, k, [[-.34, -1.05], [-.41, -.8], [-.5, -.55], [-.54, -.32]].map(([x, y]) => [x * s, y]), 0, .016, false) + holesDirt(T, k, s);
  return { petal: low ? "" : petals(...T([0, -1.06]), .7 * k, { k: k * .85, ang: 180, t: st.t, h: .62, ...st.petals }), petalLow: low ? petals(...T([0, -1.08]), .56 * k, { k: k * .72, ang: 180, t: st.t, h: .5, ...st.petals }) : "", body: shape(P_(T, sk), M.tskin, q, lw) + knobs(T, [[0, -1.16, .6], [0, -1.05, .7], [0, -.93, .82], [0, -.8, .92], [0, -.66, 1], [0, -.51, 1.1]], k, .06) + [1, -1].map((s) => shape(P_(T, L.map(([x, y, z]) => [x * s, y, z])), M.tblouse, c(s), lw)).join("") };
}

// ---------- poses: trunk, neck base, shoulders, wing roots, the arms' own places (hh from the head's centre; side poses looking right)
const POSE = {
  loom: { hair: { mass: .5 }, trunk: loomTrunk, neck: [-.12, -.02], piv: [-.1, -.1], sh: { L: [-.52, -.38], R: [.47, -.36] }, wing: { L: [-.42, -.52], R: [.4, -.5] }, l: [.74, .74], arms: { L: { to: [-.6, 1.12], bend: 1, pose: "open", side: 1, flex: 4 }, R: { to: [.6, 1.12], bend: -1, pose: "open", side: -1, flex: -4 } }, slv: 1.06, neckW: [.15, .22] },
  fold: { trunk: domeTrunk, neck: [0, -.12], piv: [0, -.6], sh: { L: [-.56, -.24], R: [.56, -.24] }, wing: { L: [-.36, -.8], R: [.36, -.8] }, l: [.84, 1.08], arms: { L: { to: [-.8, 1.56], bend: 1, pose: "hang", side: 1, flex: 6 }, R: { to: [.8, 1.56], bend: -1, pose: "hang", side: -1, flex: -6 } }, slv: .95, neckW: [.15, .2] },
  low: { trunk: domeTrunk, low: true, neck: [0, .0], piv: [0, -.3], sh: { L: [-.56, -.1], R: [.56, -.1] }, wing: { L: [-.36, -.62], R: [.36, -.62] }, l: [.92, 1.2], arms: { L: { to: [.0, 1.72], bend: 1, pose: "palmUp", side: -1, size: 1.9, ang: 82, g: [.9, 1.75] }, R: { to: [1.0, 1.3], bend: -1, pose: "flat", side: -1, ang: 150, l: [.86, .74] } }, slv: .95, neckW: [.15, .2] },
  float: { trunk: frontTrunk, neck: [0, .74], piv: [0, .6], sh: { L: [-.56, .52], R: [.56, .52] }, wing: { L: [-.4, .62], R: [.4, .62] }, l: [.95, 1.3], arms: { L: { to: [-1.78, 1.2], bend: -1, pose: "wipe", side: 1, flex: 0, l: [.86, 1.0] }, R: { to: [1.0, 2.55], bend: -1, pose: "hang", side: -1, flex: -6 } }, slv: 1.05, neckW: [.145, .19] },
  stand: { trunk: frontTrunk, neck: [0, .74], piv: [0, 1.6], sh: { L: [-.56, .52], R: [.56, .52] }, wing: { L: [-.4, .62], R: [.4, .62] }, l: [.86, 1.02], arms: { L: { to: [-1.5, -.2], bend: -1, pose: "open", side: 1, flex: -10 }, R: { to: [1.56, -.12], bend: 1, pose: "open", side: -1, flex: 10 } }, slv: 1.05, neckW: [.145, .19] },
  side: { hair: { mass: .62 }, trunk: sideTrunk, prof: true, neck: [-.36, .36], piv: [-.4, .4], sh: { near: [-.55, .3], far: [-.3, .32] }, wing: { near: [-.92, .42], far: [-.78, .34] }, l: [1.2, 1.38], arms: { near: { to: [1.0, .3], bend: 1, pose: "wipe", side: 1, flex: -10 }, far: { to: [1.16, .8], bend: 1, pose: "wipe", side: 1, flex: -10 } }, slv: 1.05, neckW: [.15, .2] },
  hug: { hair: { mass: .62 }, trunk: sideTrunk, prof: true, lean: -10, neck: [-.36, .36], piv: [-.4, .4], sh: { near: [-.55, .3], far: [-.3, .32] }, wing: { near: [-.92, .42], far: [-.78, .34] }, l: [1.2, 1.38], arms: { near: { to: [1.18, .92], bend: 1, pose: "flat", side: -1, flex: 8 }, far: { to: [1.2, 1.5], bend: 1, pose: "flat", side: -1, flex: 6 } }, slv: 1.05, neckW: [.15, .2] },
  pair: { hair: { mass: .62 }, trunk: sideTrunk, prof: true, neck: [-.36, .36], piv: [-.4, .4], sh: { near: [-.55, .3], far: [-.3, .32] }, wing: { near: [-.92, .42], far: [-.78, .34] }, l: [1.24, 1.2], arms: { near: { to: [.52, 1.02], bend: 1, pose: "held", side: 1, flex: -8 }, far: { to: [.98, 1.5], bend: 1, pose: "hang", side: 1, flex: 0, l: [.95, 1.05] } }, slv: 1.05, neckW: [.15, .2] },
};
export const POSES = Object.keys(POSE);
export function talaBody(pose, st = {}) {
  const P = POSE[pose]; if (!P) throw new Error(`tala: no pose "${pose}" (have ${POSES.join(", ")})`);
  const k = st.k ?? 300, t = st.t ?? 0, hd = st.head ?? {}, face = P.prof ? st.face ?? ((hd.yaw ?? 60) < 0 ? -1 : 1) : 1, br = (st.breath ?? 1) * Math.sin(t * 2 * Math.PI / 3.6 - .6), rise = pose === "stand" ? .55 * sm(0, 1, st.loose ?? 0) * k : 0, X0 = st.x ?? 0, Y0 = (st.y ?? 0) - rise + br * .008 * k, rot = ((st.lean ?? 0) + (P.lean ?? 0) + .7 * Math.sin(t * .8)) * D, cr = Math.cos(rot), sr = Math.sin(rot), [px, py] = P.piv;
  const T = ([x, y0]) => { const y = P.low && y0 < -.1 ? -.1 + (y0 + .1) * .5 : y0, w = 1 + .011 * br * sm(1.7, .5, Math.abs(y - .6)), a = x * w - px, b = y - py; return [X0 + (px + a * cr - b * sr) * face * k, Y0 + (py + a * sr + b * cr) * k]; };
  const s2 = { ...st, t, trunkRot: face * ((st.lean ?? 0) + (P.lean ?? 0)), petals: { torn: st.petalsTorn ?? 0, ...(st.petals ?? {}) } }, tr = P.trunk(T, k, s2, P.low), headAt = { x: X0, y: Y0, k, yaw: hd.yaw ?? (P.prof ? 70 * face : 0), pitch: hd.pitch ?? 0, roll: hd.roll ?? 0 }, nTop = neckTopOf(headAt), nb = T(P.neck), lw = LW(k);
  const names = P.prof ? ["far", "near"] : ["L", "R"], A = {}, SL = {}, sh = {};
  for (const n of names) {
    const d = P.arms[n], u = st.arms?.[n] ?? {}, c = { ...d, ...u }; const f = [P.sh[n][0], P.sh[n][1] - .012 * br]; sh[n] = T(f); if (u.none) { SL[n] = null; continue; }
    const flip = face, to = u.to ?? T([d.to[0] + .012 * Math.sin(t * 1.1 + (n === "R" || n === "near" ? 1 : 0)), d.to[1] + .014 * Math.sin(t * .9)]), userAng = u.ang, ang = userAng ?? (d.ang === undefined || u.pose || u.to && d.flex !== undefined ? undefined : face > 0 ? d.ang : 180 - d.ang);
    A[n] = arm({ k, t, from: sh[n], to, l: u.l ?? d.l ?? P.l, bend: (u.bend ?? d.bend * flip), pose: c.pose, side: (u.side ?? d.side * flip), flex: (u.flex ?? (d.flex ?? 0) * flip), ang, size: c.size, g: c.g, toPose: u.toPose, u: u.u, owner: `tala.${n}`, holds: u.holds, touch: u.touch, reach: u.reach, cover: u.cover });
    SL[n] = sleeve(sh[n], A[n].up, k, { flip: (n === "L" ? 1 : n === "R" ? -1 : -face), z: P.slv, t, dark: n === "far" ? .45 : 0, light: n === "R" || face < 0 ? 1 : -1 });
  }
  const at = { neck: nb, headAt, waist: T(P.trunk === sideTrunk ? [-.83, 1.42] : P.trunk === frontTrunk ? [0, 1.7] : P.trunk === loomTrunk ? [-.3, .17] : [0, -1.12]) }; let near = "", far = "", hands = "";
  const armSvg = (n) => A[n] ? SL[n].back + A[n].arm + SL[n].front : "";
  if (P.prof) { far = armSvg("far"); near = armSvg("near"); hands = (A.far?.hand ?? "") + (A.near?.hand ?? ""); at.shoulderNear = sh.near; at.shoulderFar = sh.far; const [l, r] = face > 0 ? ["near", "far"] : ["far", "near"]; at.shoulderL = sh[l]; at.shoulderR = sh[r]; at.handNear = A.near?.at.grip; at.handFar = A.far?.at.grip; at.handL = A[l]?.at.grip; at.handR = A[r]?.at.grip; at.elbowNear = A.near?.elbow; at.elbowFar = A.far?.elbow; at.wingNear = T(P.wing.near); at.wingFar = T(P.wing.far); }
  else { near = armSvg("L") + armSvg("R"); hands = (A.L?.hand ?? "") + (A.R?.hand ?? ""); at.shoulderL = sh.L; at.shoulderR = sh.R; at.handL = A.L?.at.grip; at.handR = A.R?.at.grip; at.elbowL = A.L?.elbow; at.elbowR = A.R?.elbow; at.wingL = T(P.wing.L); at.wingR = T(P.wing.R); }
  at.tips = Object.fromEntries(names.map((n) => [n, A[n]?.at.tips])); at.miss = Object.fromEntries(names.map((n) => [n, Math.round(A[n]?.miss ?? 0)]));
  const neck = neckOf(nb, nTop, k, s2, ...P.neckW), dome = P.trunk === domeTrunk;
  // draw order: what lies furthest first
  const front = dome ? tr.petalLow + tr.body + tr.petal + neck + near : P.trunk === loomTrunk ? tr.petal + tr.body + neck + near : P.prof ? tr.petal + tr.body + neck + near : tr.petal + tr.body + neck + near;
  return { back: far, front, hands, at };
}

// ---------- all of her
export function tala(o) {
  const { pose = "loom", t = 0, k = 300 } = o, hd = { expr: "calm", ...(o.head ?? {}) }, B = talaBody(pose, { ...o, head: hd }), H = talaHead({ ...B.at.headAt, light: o.light ?? 1, t, past: o.past, ...hd, hair: { ...(POSE[pose].hair ?? {}), ...(hd.hair ?? {}) } }), P = POSE[pose]; let wb = "", wf = "", at = { ...B.at, head: H.at };
  if (o.wings !== false) {
    const W = o.wings ?? {}, def = { loom: "spread", fold: "hang", low: "fold", float: "beat", stand: "spread", side: "spread", hug: "fold", pair: "spread" }[pose], mk = (n, side, x) => { const r = B.at["wing" + n], w = wing({ root: r, k, side, state: def, t, attach: [r[0] + side * .05 * k, r[1] + (P.trunk === domeTrunk ? .2 : .95) * k], ...x, ...W, L: undefined, R: undefined, near: undefined, far: undefined, ...(W[n[0].toUpperCase() + n.slice(1)] ?? W[n.toLowerCase()] ?? {}) }); at["wrist" + n] = w.at.wrist; at.lift = w.lift; return w; };
    if (P.prof) { const f = B.at.headAt.yaw < 0 ? -1 : 1, a = mk("Far", -f, { view: "side", far: true, seed: 3, wrist: [B.at.wingFar[0] + f * .3 * k, B.at.wingFar[1] - 1.2 * k] }), b = mk("Near", -f, { view: "side", wrist: [B.at.wingNear[0] - f * .05 * k, B.at.wingNear[1] - 1.18 * k] }); wb = a.svg + b.svg; }
    else { const a = mk("L", -1, {}), b = mk("R", 1, {}); wb = a.back + b.back; wf = a.front + b.front; }
  }
  const back = wb + H.back + B.back + B.front + (P.prof ? "" : ""), front = wf + H.front;
  return { back, front, hands: B.hands, svg: back + front + B.hands, at };
}
