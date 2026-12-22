// Teke Teke: TEKE TEKE herself, the HALF BODY (her and Hana), the blue sheet, shoes, dots, frost hand, grip, frame 0. A1, 22 Dec 2026. Truth: design/ref/monster-sheet-v2 + DESIGN.md 1, 2, 7.
// ============================== USAGE ==============================
//   import * as TH2 from "./folklore/cast/tt-half.mjs";      TT.resetIds() + TT.mood() first, once per frame. Screen px everywhere, k = px per hh (crown to chin). Pure functions of (t, numbers).
// --- TEKE TEKE, whole (head, neck, body, sheet, shoes in the right order)
//   const T = teke(pose, st, head)  -> { svg, back, neck, head: { back, front, at }, front, hands, at }      svg = everything. In layers: T.back, T.head.back, T.front, T.neck, T.head.front, T.hands (legs or props between them = your choice)
//     pose  prop (side view, faces dir) | prop34 (toward us, the trunk runs back to the right) | front (FACE_T: head-on, one huge claw) | crawl (side) | sill | table | sillSide
//     st    { x, y, k, t, + everything of halfBody below, shoes: true | { ...shoes() } }        head = { yaw, roll, pitch, addRoll, look: [lx, ly], talk, jaw, hairLen, dx, dy (hh), neckBow, past }; left out = the pose's own
//     FACE_T: teke("front", { x: 560, y: 900 + 1.22 * 560, k: 560, t, tap: [...] }, { yaw: 0, roll: .., look: [0, .2], hairLen: .85 })
//   frame0(t) -> { under, over, at }     shot 1: set back + mid, both girls' head.back, under, girls' bodies, scarf, heads, hands, over, set front + light. Claws shut 0.62-0.80, second hand reaches 1.72-2.0, far elbow taps on 0.2. Numbers: TP.VIEWS.LOW
//   tekeHead({ x, y (head centre), k, yaw -95..95, pitch, roll (any), tilt, look: [lx, ly] screen, talk 0..1, jaw 0..1, t, past: (t) => ({ x, y, roll }), hairLen 1, floor (px: longer hair lies there), light -1 | 1 }) -> { back, front, at: { crown, chin, mouth, eyeL (ice), eyeR (milk), neckTop } }
//     the ice eye is HER right eye (screen left when she faces us, the one you see at yaw +90), the milky one her left (yaw -90). The grin never moves: talk = throat, two hairs, icicles; jaw = shot 25, once. No blink, no expr on purpose.
//   click(t, seed, deg) = her small wrong snaps: add it to roll. She never sways and never breathes.
// --- THE HALF BODY for both
//   const b = halfBody("teke" | "hana", pose, st)  -> { back, front, hands, at }
//     st    x, y = the ground / sill / table top point midway between the elbows (pose side: the belt's middle). dir 1 | -1. stage 1 | 2 | 3 (Hana: 1 living, 2 grey, bare elbows, black tips, 3 shoulders up, short claws). lean deg or (t) => deg (runs down the trunk as a chain), breath -1..1 (Hana, not after shot 9)
//           tap: [t, ...] = one elbow comes up and LANDS on that time (tapArm "near" | "far"); the knock of 12, 22, 30 = tap: [k1, k2, k3, k4]
//           near, far = one arm changed: { sh, el, wr: [x, y] in hh from x, y (mirrored by dir), hand: "plant flat open grip gripOpen fist" | false (no hand: you draw grip()), ang deg, side, size, big, pawTo + pawU }      near = drawn last (screen left in front views)
//           to: "pose" + blend 0..1 (between two poses of the SAME view); headYaw headPitch headRoll, headK; sheet: false | { state, to: [x, y], floor, ...sheet() }; frost: false, shadow: false
//     Hana's poses  sill (10, 14: bust + elbows, draw the wall over everything below the sill between front and hands) | sillSide (11, 12: dir -1; hang the sheet yourself, below) | table (22-30: chin on both fists) | prop, prop34, front, crawl (stage 3) | climb (31) | side (32, x y = TP.VIEWS.WALL.belt)
//     DRAW Hana: b.back, head.back, b.front, neckOf(b.at.neckRoot, head.at.neckTop, k, { who: "hana", stage }), scarf (neck: b.at.neck), head.front, b.hands      head = hanaHead({ ...b.at.headAt, stage, expr, look, t })
//     at = { headAt: { x, y, k, yaw, pitch, roll }, neck (for scarf()), neckRoot, shoulderL/R, elbowL/R, wristL/R, handL/R (L = near), belt, beltAng, beltW, sheet, x (crawl: where she is now), clipY }
//     crawl   plants: [t, ...] rel. to your t (even = near elbow, odd = far; every plant = one "teke"), step hh per plant (1.15 / .8). x = where the first near elbow lands; she moves by herself: at.x. Heavy: 0.4-0.6 s apart; hunting: 7 a second, silhouettes only. crawlAt(t, plants) = the numbers
//     climb   u 0..1 (elbow, elbow, chest .45, belt .7, sheet), edge = y of the FAR table edge, forward hh she comes nearer, rise 1..0 how deep head + shoulders start behind the edge (1 = hidden). While she is behind the table: above(svg, b.at.clipY) round head, neck and scarf
//     side    far arm round Mika lies in b.back (Mika after it). Ankle: near: { hand: false, wr } + grip({ ...ankle }, { who: "hana", stage: 3, wrist: b.at.wristL }); order in tt-half-proof.mjs VIEW.wall
// --- THE SHEET. Never a skirt, never a leg: straight edges, eyelets, squares, bare floor
//   sheet(state, st) -> { svg, at: { end, corner, eyelets } }      st.from = the belt's middle [x, y], k, w (half width hh), t
//     "hang"   floor (y), sway deg or (t) => deg, free .4 (hh between its torn end and the floor: nothing under her), corner -1 | 1 (which side hangs lower), edge 0..1 (seen from its thin side), behind: "<svg>" (what shows through, screen px). CUT: from: [belt.x + 22, belt.y - 6], w: .27, corner: 1
//     "flat"   to: [x, y] far end, floor (y where it reaches the ground), fold (x), wide / wide2 (half depth px), snow 0..1
//     "slide"  from = the slit, gap (half width px), u 0..1, len hh, side -1 | 1 (12, 19, 28: 6 px a frame at most; run u backwards for 28)
//     "drag"   over: [x, y] on the edge (one hard fold), to: the end
//   shoes({ from: [x, y] nearest, to, k (px of one shoe), k2, n, hana: true (her boot first, from shot 19 on), dark, side, jolt deg, t }) -> svg      shoe(kind, { x, y, k, ang, own }) one alone
//   dots({ path: [[x, y], ...], u 0..1, k, k2, kind: "snow" | "wet", dry 0..1 }) -> svg      EMPTY: OUT.trail
// --- HANDS AND FROST
//   grip({ x, y, k, ang } = the ankle, { who, open: 0..1 | [thumb, a, b, c], wrist: [x, y] | from: "left" | "right", k, stage }) -> { under, over, at }      draw under, the leg, frostHand, over. open runs lobe by lobe
//   frostHand({ x, y, k, ang, u 0..1 (6 f), melt 0..1, r (half the leg's width in hh, .125) }) -> svg      paw(pose, { x, y (wrist), k, ang, side, who, stage }) one hand
// --- DARK AND GLASS
//   eyesInDark({ x, y, k, u, grin 0..1, look, yaw, roll }) -> svg (21, 25)      glassShape("teke" | "hana", { x, y (foot), k, u 0..1 rises, near 0..1, t }) -> svg: goes into TH.home(view, t, { glass })
// Files: tt-ink (tools), tt-teke (head), tt-paw (hands), tt-sheet, this one; proof + gate board: tt-half-proof.mjs.
// ===================================================================
import * as TT from "../../legend-tt-look.mjs";
import * as TP from "../../legend-tt-plan.mjs";
import { logArm } from "../../limbs.mjs";
import { chain, follow } from "../stock/life.mjs";
import { D, f1, l2, sm, jit, dist, path, poly, tube, sample, line, fill, lw, solid, needles, torn, tuft, icicle, crackPts } from "./tt-ink.mjs";
import { tekeHead, eyesInDark } from "./tt-teke.mjs";
import { sheet, shoes, shoe, dots, eyelet, ropeAlong } from "./tt-sheet.mjs";
import { paw, grip, frostHand, PAWS, skinOf } from "./tt-paw.mjs";
export { crackPts } from "./tt-ink.mjs";
export { tekeHead, eyesInDark, sheet, shoes, shoe, dots, eyelet, ropeAlong, paw, grip, frostHand, PAWS };
const { M, E, hash, lerp, clamp, mix } = TT;

// ---------- POSES, hh from the anchor (0,0 = the ground / edge / table top midway between the elbows). Faces screen right / us. n = near arm (drawn over the trunk), f = far arm: [shoulder, elbow, wrist], hand [pose, ang, side]
// spine: neck base -> belt; w: half widths there; ba = the belt's way across (deg, 0 = the spine's own normal)
const T_ = {
  prop: { n: [[-.28, -1.98], [-.2, 0], [.92, -.1]], nh: ["plant", 4, 1], f: [[.12, -2.08], [.62, -.06], [1.56, -.2]], fh: ["plant", 6, 1], spine: [[.12, -1.62], [-.35, -1.78], [-.98, -1.72], [-1.6, -1.16], [-2.02, -.46]], w: [.34, .44, .4, .2, .23], head: [.78, -1.24], hy: 62, hr: 8, view: "side", sheet: [-4.1, -.02] },
  prop34: { n: [[-.72, -2.04], [-1.16, 0], [-.55, -.02]], nh: ["plant", 6, 1], f: [[.6, -2.14], [.98, -.1], [1.42, .02]], fh: ["plant", 14, 1], spine: [[.02, -1.66], [.3, -2.02], [.94, -1.92], [1.46, -1.28], [1.78, -.5]], w: [.5, .56, .46, .26, .26], head: [-.02, -1.16], hy: -6, hr: 14, view: "three", sheet: [3.4, -.1] },
  front: { big: 1.45, n: [[-.78, -2.0], [-1.06, 0], [-.64, .0]], nh: ["plant", 8, 1], f: [[.8, -2.06], [1.04, -.06], [1.36, .05]], fh: ["plant", 12, 1], spine: [[0, -1.72], [.04, -2.06], [.1, -2.2], [.14, -1.9], [.16, -1.3]], w: [.62, .6, .42, .24, .2], head: [0, -1.22], hy: 0, hr: 0, view: "front", sheet: null },
  sill: { n: [[-.56, -1.3], [-.66, 0], [.02, -.06]], nh: ["flat", 2, 1], f: [[.56, -1.36], [.68, -.0], [.12, -.05]], fh: ["flat", 178, -1], spine: [[0, -1.36], [0, -.98], [0, -.6], [0, -.2], [0, .18]], w: [.44, .5, .44, .36, .34], head: [0, -1.9], hy: 0, hr: 0, view: "up", sheet: null },
  table: { n: [[-.6, -1.2], [-.84, 0], [-.4, -.5]], nh: ["flat", -40, 1], f: [[.6, -1.26], [.86, 0], [.44, -.5]], fh: ["flat", 220, -1], spine: [[0, -1.3], [0, -.92], [0, -.56], [0, -.2], [0, .12]], w: [.44, .5, .44, .36, .34], head: [0, -1.4], hy: 0, hr: 0, view: "up", sheet: null },
  sillSide: { n: [[-.3, -1.02], [.02, 0], [.74, -.1]], nh: ["flat", 4, 1], f: [[-.12, -1.08], [.22, -.02], [.9, -.14]], fh: ["flat", 4, 1], spine: [[-.26, -1.16], [-.34, -.82], [-.44, -.5], [-.52, -.16], [-.56, .16]], w: [.26, .35, .31, .27, .28], head: [-.02, -1.68], hy: 88, hr: 0, view: "side", sheet: null },
};
const H_ = {
  prop: { n: [[-.12, -1.42], [-.18, 0], [.62, -.09]], nh: ["flat", 4, 1], f: [[.16, -1.46], [.42, -.05], [1.12, -.16]], fh: ["flat", 4, 1], spine: [[.1, -1.36], [-.3, -1.36], [-.8, -1.2], [-1.24, -.8], [-1.56, -.34]], w: [.3, .38, .36, .29, .29], head: [.52, -1.5], hy: 55, hr: 0, view: "side", sheet: [-3.4, -.02] },
  prop34: { n: [[-.6, -1.46], [-1.04, 0], [-.52, -.06]], nh: ["plant", 4, 1], f: [[.52, -1.52], [1.02, -.02], [.56, -.06]], fh: ["plant", 176, -1], spine: [[0, -1.2], [.36, -1.24], [.82, -1.06], [1.22, -.74], [1.52, -.4]], w: [.46, .5, .44, .36, .34], head: [-.06, -1.42], hy: -6, hr: 8, view: "three", sheet: [3.4, -.06] },
  front: { big: 1.4, n: [[-.64, -1.4], [-.9, 0], [-.52, .02]], nh: ["plant", 8, 1], f: [[.66, -1.46], [.9, -.04], [.52, -.04]], fh: ["plant", 174, -1], spine: [[0, -1.2], [.04, -1.36], [.08, -1.42], [.12, -1.2], [.14, -.8]], w: [.52, .5, .42, .32, .3], head: [0, -1.12], hy: 0, hr: 0, view: "front", sheet: null },
  sill: { n: [[-.37, -.38], [-.58, -.02], [-.02, -.08]], nh: ["flat", 2, 1], f: [[.37, -.4], [.58, -.03], [.06, -.08]], fh: ["flat", 178, -1], spine: [[0, -.62], [0, -.38], [0, -.12], [0, .18], [0, .5]], w: [.17, .45, .44, .38, .36], head: [0, -1.04], hy: 0, hr: 0, view: "up", sheet: null },
  table: { n: [[-.37, -.36], [-.66, 0], [-.27, -.3]], nh: ["fist", -34, 1], f: [[.37, -.38], [.66, 0], [.27, -.31]], fh: ["fist", 214, -1], spine: [[0, -.56], [0, -.34], [0, -.1], [0, .18], [0, .5]], w: [.17, .45, .44, .38, .36], head: [0, -.98], hy: 0, hr: 0, view: "up", sheet: null },
  sillSide: { n: [[-.34, -.78], [.02, 0], [.62, -.08]], nh: ["flat", 4, 1], f: [[-.2, -.82], [.2, -.02], [.78, -.12]], fh: ["flat", 4, 1], spine: [[-.32, -.86], [-.42, -.58], [-.5, -.34], [-.56, -.12], [-.6, .06]], w: [.24, .34, .32, .28, .28], head: [-.06, -1.27], hy: 88, hr: 0, view: "side", sheet: null },
  side: { farBack: true, n: [[-.7, -1.86], [-1.16, -.62], [-1.62, .44]], nh: ["flat", 112, 1], f: [[.06, -1.96], [-.62, -1.42], [-1.72, -1.62]], fh: ["flat", 188, -1], spine: [[-.34, -2.06], [-.2, -1.6], [-.06, -1.1], [.0, -.52], [0, 0]], w: [.32, .47, .44, .37, .35], head: [-.47, -2.75], hy: -30, hr: 0, view: "three", sheet: [1.5, .62] },
};
export const POSES = { teke: T_, hana: H_ };
const clonePose = (P) => ({ ...P, n: P.n.map((p) => [...p]), f: P.f.map((p) => [...p]), spine: P.spine.map((p) => [...p]), w: [...P.w], head: [...P.head] });
const lerpPose = (A, B, u) => { const b = (a, c) => a.map((p, i) => l2(p, c[i], u)); return { ...(u < .5 ? A : B), n: b(A.n, B.n), f: b(A.f, B.f), spine: b(A.spine, B.spine), w: A.w.map((v, i) => lerp(v, B.w[i], u)), head: l2(A.head, B.head, u), hy: lerp(A.hy, B.hy, u), hr: lerp(A.hr, B.hr, u), nh: [u < .5 ? A.nh[0] : B.nh[0], lerp(A.nh[1], B.nh[1], u), A.nh[2]], fh: [u < .5 ? A.fh[0] : B.fh[0], lerp(A.fh[1], B.fh[1], u), A.fh[2]] }; };
// her small wrong movements: she is still, then a joint snaps 2 degrees and is still again (never a sway, never a breath)
export const click = (t, seed = 1, amp = 1) => { let v = 0; const T = 1.15; for (let i = Math.floor(t / T) - 1; i <= Math.floor(t / T); i++) { const t0 = (i + .3 + .6 * hash(i * 3.3 + seed)) * T, a = jit(i * 7.1 + seed, amp), b = jit((i - 1) * 7.1 + seed, amp); if (t >= t0) v = lerp(b, a, sm((t - t0) / .07)); } return v; };
// one elbow comes up and lands ON the time (a plant): u of the lift, 1 = up
const tapLift = (t, taps) => { let v = 0; for (const q of taps ?? []) { const d = t - q; if (d > -.16 && d <= 0) v = Math.max(v, Math.sin(Math.PI * clamp((d + .16) / .16) ** 1.4)); } return v; };
const tapHit = (t, taps) => { let v = 0; for (const q of taps ?? []) { const d = t - q; if (d >= 0 && d < .2) v = Math.max(v, 1 - d / .2); } return v; };

// ---------- the CRAWL: plants = times; even ones the near elbow, odd ones the far one. An elbow stands still on its dot from its plant until it is lifted
export function crawlAt(t, plants, { step = 1.05, start = 0 } = {}) {
  const N = plants.length, X = (i) => start + i * step, last = (() => { let i = -1; while (i + 1 < N && plants[i + 1] <= t) i++; return i; })();
  const gap = (i) => i + 1 < N ? Math.max(.06, plants[i + 1] - plants[i]) : i >= 1 ? plants[i] - plants[i - 1] : .5;
  const limb = (par) => { let i = last; while (i >= 0 && ((i % 2) + 2) % 2 !== par) i--; const nx = i + 2, x0 = i >= 0 ? X(i) : X(par - 2); if (nx >= N && !(i < 0 && par < N)) return { x: x0, lift: 0, i }; const n = i < 0 ? par : nx, t1 = plants[n], g = n > 0 ? t1 - plants[n - 1] : .4, u = clamp((t - (t1 - g * .86)) / (g * .86)); return { x: lerp(x0, X(n), sm(u)), lift: Math.sin(Math.PI * clamp(u) ** 1.25), i, u }; };
  // the trunk swings past the standing elbow: a pull right after the plant, slow just before the next
  const i = Math.max(last, -1), g = gap(Math.max(0, i)), u = i < 0 ? 0 : clamp((t - plants[i]) / g), e = i + 1 < N ? lerp(u, 1 - (1 - u) ** 2, .55) : 1 - (1 - clamp(u)) ** 2; const body = X(i < 0 ? -1 : i - 1) + step * (i < 0 ? 1 : i + 1 < N ? e : e * .5) + (i < 0 ? -step : 0);
  return { near: limb(0), far: limb(1), body, i: last, hit: last >= 0 ? Math.max(0, 1 - (t - plants[last]) / .16) : 0, u };
}

// ---------- parts
const across = (C, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
// the map of the trunk: s 0 (neck) .. 1 (belt), d -1 .. 1 across (d > 0 = the back in a side view, screen right in a front view)
function trunkMap(P, k, S, sg) {
  const C = sample(P.spine, 5), W = sample(P.w.map((v, i) => [v, i]), 5).map((p) => p[0]), N = C.length - 1, up = P.view === "up" || P.view === "front";
  const n = C.map((_, i) => { const v = across(C, i); return up ? [Math.abs(v[0]) > .3 ? Math.abs(v[0]) : 1, v[0] < 0 ? -v[1] : v[1]] : v; });
  if (P.view === "front") for (let i = 0; i <= N; i++) n[i] = [1, 0];
  const flip = up ? 1 : P.spine[4][0] < P.spine[0][0] ? -1 : 1;            // side view: the back is up
  const at = (s, d) => { const q = clamp(s) * N, i = Math.min(N - 1, Math.floor(q)), u = q - i, c = l2(C[i], C[i + 1], u), v = l2(n[i], n[i + 1], u), w = lerp(W[i], W[i + 1], u), e = (s < 0 ? s : s > 1 ? s - 1 : 0) * 2.2, t = [C[Math.min(N, i + 1)][0] - C[Math.max(0, i - 1)][0], C[Math.min(N, i + 1)][1] - C[Math.max(0, i - 1)][1]], l = Math.hypot(...t) || 1; return S([c[0] + v[0] * w * d * flip * (up ? 1 : -1) * -1 + t[0] / l * e, c[1] + v[1] * w * d * flip * (up ? 1 : -1) * -1 + t[1] / l * e]); };
  return at;
}
export function armOf(o) {      // { sh, el, wr } screen px; who, stage, k, lift, coat colours; -> { upper, fore, sleeve }
  const { sh, el, wr, k, who, stage, dark = 0, side = 1 } = o, teke = who === "teke", K = skinOf(who, stage), w = lw(k), dk = (c) => dark ? mix(c, E.ink, dark) : c, thin = teke ? 1 : stage >= 3 ? 1.0 : 1.12;
  const U = sample([sh, l2(sh, el, .5).map((v, i) => v + o.bow * [-(el[1] - sh[1]), el[0] - sh[0]][i] / (dist(sh, el) || 1)), el], 6), F = sample([el, l2(el, wr, .5).map((v, i) => v + (i ? -.02 * k : 0)), wr], 5);
  const uw = teke ? (s) => k * (.075 + .085 * Math.exp(-((s / .11) ** 2)) + .035 * Math.exp(-(((1 - s) / .1) ** 2)) + .012 * Math.sin(s * Math.PI)) : (s) => k * thin * ((o.upv ? .1 : .115) + (o.upv ? .03 : .05) * Math.exp(-((s / .16) ** 2)) + .02 * Math.exp(-(((1 - s) / .12) ** 2)) - (stage >= 2 ? .03 * s : 0));
  const fw = teke ? (s) => k * (.062 + .05 * Math.exp(-((s / .13) ** 2)) + .03 * Math.sin(Math.PI * clamp(s * 1.4)) * .8 + .022 * Math.exp(-(((1 - s) / .12) ** 2))) * (o.near ? lerp(1, o.near, s) : 1) : (s) => k * (.085 + .03 * Math.exp(-((s / .2) ** 2)) - .012 * s) * (stage >= 3 ? .88 : 1) * (o.near ? lerp(1, o.near, s) : 1);
  const skinIn = (C, wd) => { const n = (i) => across(C, i), off = (q) => C.map((p, i) => { const v = n(i); return [p[0] - v[0] * q * side, p[1] - v[1] * q * side]; }), m = C.length - 1;
    let s = line(off(wd * .62), wd * 1.0, dk(K.s), { a: .02, b: .02, st: 1 }) + line(off(-wd * .62), wd * .3, dk(K.l), { a: .3, b: .3, st: 1, op: .8 });
    if (teke) { s += line(off(wd * .1).slice(2, m - 1), w * .75, dk(M.tskinD), { a: .4, b: .4, st: 1 }) + line(off(-wd * .3).slice(3, m - 3), w * .4, dk(M.tskinD), { a: .5, b: .5, st: 1, op: .8 }); let c = ""; for (let i = 0; i < 4; i++) { const p = C[Math.round((.18 + .2 * i) * m)]; for (const L of crackPts(p[0], p[1] - wd * .4, 60 + jit(i, 70), wd * 2, i * 9 + 3)) c += poly(L, false); } s += `<path d="${c}" fill="none" stroke="${dk(M.frost)}" stroke-width="${f1(w * .3)}" stroke-linecap="round" opacity=".8"/>`; }
    return s; };
  // forearm first, then the upper arm over it, one outline round both: the elbow is a hard corner
  const pk = (() => { const l = dist(sh, el), ax = [(el[0] - sh[0]) / l, (el[1] - sh[1]) / l], nn = [ax[1] * side, -ax[0] * side]; return [[.115, .0], [.105, -.09], [.045, -.185], [-.02, -.2], [-.085, -.12], [-.12, .0]].map(([a, b]) => [sh[0] + nn[0] * a * k + ax[0] * b * k, sh[1] + nn[1] * a * k + ax[1] * b * k]); })();
  const du = teke ? path(((T) => { const n = U.length; return dist(T[0], pk[0]) > dist(T[0], pk[5]) ? [...T.slice(1, -1), ...pk] : [...T.slice(1, -1), ...pk.reverse()]; })(tube(U, uw, { tip: true, root: false }))) : path(tube(U.slice(-5), (s) => uw(.62 + .38 * s) * .9, { tip: true, root: false })), df = path(tube(F, fw, { tip: false, root: true })), a1 = Math.atan2(el[1] - sh[1], el[0] - sh[0]), a2 = Math.atan2(el[1] - wr[1], el[0] - wr[0]), bx = Math.cos(a1) + Math.cos(a2), by = Math.sin(a1) + Math.sin(a2), bl = Math.hypot(bx, by) || 1, nx = bx / bl, ny = by / bl;
  const pnt = [el[0] + nx * k * (teke ? .17 : .1), el[1] + ny * k * (teke ? .13 : .07)];
  const elb = path([[el[0] - ny * k * .1, el[1] + nx * k * .1], [pnt[0] - ny * k * .035, pnt[1] + nx * k * .035], [pnt[0] + ny * k * .035, pnt[1] - nx * k * .035], [el[0] + ny * k * .1, el[1] - nx * k * .1], [el[0] - nx * k * .08, el[1] - ny * k * .08]]);
  const bone = teke || stage >= 2, worn = bone ? fill(path([[pnt[0] - ny * k * .09 - nx * k * .05, pnt[1] + nx * k * .09 - ny * k * .05], [pnt[0], pnt[1] + 2], [pnt[0] + ny * k * .09 - nx * k * .05, pnt[1] - nx * k * .09 - ny * k * .05], [el[0] + nx * k * .01, el[1] + ny * k * .01]]), dk(teke ? M.bone : mix(K.l, M.bone, .5))) + line([[pnt[0] - ny * k * .06 - nx * k * .07, pnt[1] + nx * k * .06 - ny * k * .07], [pnt[0] - nx * k * .09, pnt[1] - ny * k * .09], [pnt[0] + ny * k * .06 - nx * k * .07, pnt[1] - nx * k * .06 - ny * k * .07]], w * .5, dk(K.s), { st: 1 }) : "";
  const rim = o.rim === undefined ? (teke || stage >= 3 ? E.rimIce : null) : o.rim, rr = { w, rim, ry: -.9, rw: .55 };
  const skinArm = solid([{ d: df, f: dk(K.f), in: skinIn(F, k * .1) }, { d: elb, f: dk(K.f), in: worn }, { d: du, f: dk(K.f), in: skinIn(U, k * .1) + (teke ? fill(path([pk[2], pk[3], l2(pk[3], pk[4], .6), l2(sh, pk[3], .45), l2(sh, pk[1], .4)]), dk(K.l), .75) + line([l2(pk[1], pk[2], .6), l2(sh, pk[2], .35), l2(sh, pk[4], .5)], w * .6, dk(M.tskinD), { st: 2 }) : "") }], rr);
  let sleeve = "";
  if (teke) {            // a stiff torn stub from the shoulder down
    const V = sample(U, 2), m = V.length - 1, i0 = Math.round(m * .055), i1 = Math.round(m * (o.stub ?? .4)) - i0, L = [], R = []; for (let i = 0; i <= i1; i++) { const j = i + i0, v = across(V, j), h = uw(j / m) * 1.12 + k * (.015 + .1 * (i / i1) ** 1.3); L.push([V[j][0] + v[0] * h, V[j][1] + v[1] * h]); R.push([V[j][0] - v[0] * h, V[j][1] - v[1] * h]); }
    const e = torn(L[i1], R[i1], 4, .2 * k * (L[i1][0] > R[i1][0] ? -1 : 1) * ((L[i1][0] - R[i1][0]) * (el[1] - sh[1]) > 0 ? -1 : 1), o.seed ?? 3).slice(1, -1), ax = [(el[0] - sh[0]) / dist(sh, el), (el[1] - sh[1]) / dist(sh, el)], top = [.82, .6, .4, .2].map((q, i) => { const p = l2(R[0], L[0], q), h = [-.02, .09, .0, .07][i] * k; return [p[0] + ax[0] * h, p[1] + ax[1] * h, 1]; }).reverse();
    const mm = (q, s) => { const i = clamp(Math.round(s * i1), 0, i1); return l2(L[i], R[i], q); };
    sleeve = solid([{ d: path([...L, ...e, ...R.reverse(), ...top]), f: dk(M.tcoat), in: (R.reverse(), fill(path([mm(.55, 0), mm(.62, .5), mm(.5, 1.0), mm(1.4, 1.1), mm(1.4, -.2)].map((p) => p)), dk(M.tcoatD), .9)) + line([mm(.2, .1), mm(.26, .55), mm(.18, .95)], w * .7, dk(M.tcoatL), { st: 2 }) + line([mm(.42, .25), mm(.36, .7), mm(.44, 1)], w * .6, dk(M.tcoatD), { st: 2 }) + coatOrn(mm, w, dk) }], rr) + ices(e, k, 5 + (o.seed ?? 3));
  } else {
    const m = U.length - 1, cut = stage >= 2 ? .86 : 1, i1 = Math.round(m * cut), C = U.slice(0, i1 + 1), sw = (s) => uw(s * cut) * 1.0 + k * (.025 + .015 * s), foreCut = stage >= 2 ? 0 : .72, parts = [];
    const cIn = (Q, wd) => { const n = Q.map((_, i) => across(Q, i)); return line(Q.map((p, i) => [p[0] - n[i][0] * wd * .7 * side, p[1] - n[i][1] * wd * .7 * side]), wd * 1.15, dk(M.coatD), { a: .02, b: .02, st: 1 }) + line(Q.map((p, i) => [p[0] + n[i][0] * wd * .7 * side, p[1] + n[i][1] * wd * .7 * side]), w * .8, dk(M.coatL), { a: .3, b: .3, st: 1 }) + (Q.length > 4 ? [.55, .74].map((s, j) => { const i = Math.round(s * (Q.length - 1)); return line([[Q[i][0] - n[i][0] * wd, Q[i][1] - n[i][1] * wd], [Q[i][0], Q[i][1] + wd * (.3 - .5 * j)], [Q[i][0] + n[i][0] * wd * .4, Q[i][1] + n[i][1] * wd * .4]], w * .7, dk(M.coatD), { st: 2 }); }).join("") : ""); };
    if (foreCut) { const G = F.slice(0, Math.round((F.length - 1) * foreCut) + 1); parts.push({ d: path(tube(G, (s) => fw(s * foreCut) + k * .035, { tip: false, root: true })), f: dk(M.coat), in: cIn(G, k * .13) + line([G[G.length - 1], G[G.length - 2]].map((p, i) => p), k * .5, dk(M.coatD), { a: 0, b: 0, st: 1, op: .0 }) }); const e = G[G.length - 1], v = across(G, G.length - 1), cu = [[e[0] + v[0] * k * .13, e[1] + v[1] * k * .13], [e[0] - v[0] * k * .13, e[1] - v[1] * k * .13]]; parts[0].in += line(cu.map((p) => l2(p, G[G.length - 3].map((q, i) => q + (p[i] - e[i])), .5)), w * .7, dk(M.coatD), { a: 0, b: 0, st: 1 }); parts.push({ d: elb, f: dk(M.coat), in: fill(elb, dk(M.coatD), .5) }); }
    const T = tube(C, sw, { tip: !cut || cut === 1, root: true }); let d;
    if (cut < 1) { const L = [], R = []; C.forEach((p, i) => { const v = across(C, i), h = sw(i / (C.length - 1)); L.push([p[0] + v[0] * h, p[1] + v[1] * h]); R.push([p[0] - v[0] * h, p[1] - v[1] * h]); }); const e = []; for (let j = 1; j < 7; j++) { const p = l2(L[L.length - 1], R[R.length - 1], j / 7); const l = dist(sh, el), q = (j % 2 ? .07 : -.02) * k; e.push([p[0] + (el[0] - sh[0]) / l * q, p[1] + (el[1] - sh[1]) / l * q, 1]); } d = path([[...l2(L[0], sh, .1), 0], ...L, ...e, ...R.reverse(), [sh[0] - (el[0] - sh[0]) / dist(sh, el) * k * .15, sh[1] - (el[1] - sh[1]) / dist(sh, el) * k * .15]]); } else d = path(T);
    parts.push({ d, f: dk(M.coat), in: cIn(C, k * .17) }); sleeve = solid(parts, { ...rr, rim: rim ?? null }) + (stage >= 3 ? needles(C.slice(0, 6).map((p) => [p[0], p[1] - k * .13]), k, 4, { n: 9, len: .05 }) + ices([C[C.length - 1]], k, 3) : "");
  }
  logArm({ owner: o.owner, shoulder: sh, elbow: el, wrist: wr, headH: k, headW: k * .8, sleeveW: k * .3, glove: wr, fore: .8, creature: true, under: dark > 0 });
  return { skinArm, sleeve, ice: bone ? needles([[pnt[0] - .09 * k, pnt[1] + .02 * k], [pnt[0] + .09 * k, pnt[1] + .02 * k]], k, o.seed ?? 1, { n: 7, len: .1 }) : "", pnt };
}
const coatOrn = (mm, w, dk) => { const c = mix(M.rope, M.tcoat, .45), s = (P) => line(P.map(([q, s]) => mm(q, s)), w * .45, dk(c), { st: 2, op: .9 }); return s([[.05, .8], [.3, .72], [.55, .82], [.8, .74]]) + s([[.2, .62], [.32, .5], [.42, .6], [.32, .66]]); };   // what is left of a woven border
const ices = (P, k, seed) => { let d = ""; P.forEach((p, i) => { if (hash(seed + i * 3) > .45) d += icicle(p[0], p[1], k * (.08 + .13 * hash(seed + i)), k * .01); }); return d ? fill(d, M.frostL, .92) : ""; };

// ---------- THE HALF BODY
export function halfBody(who, pose, st) {
  const teke = who === "teke", stage = teke ? 3 : st.stage ?? 1, k = st.k, t = st.t ?? 0, sg = st.dir ?? 1, tab = POSES[who], w = lw(k), DRK = .32;
  const alias = { crawl: "prop", climb: "prop34" }; let P = tab[alias[pose] ?? pose]; if (!P) throw new Error(`tt-half: no pose "${pose}" for ${who} (have ${[...Object.keys(tab), "crawl", "climb"].join(", ")})`);
  P = clonePose(P); if (st.to) P = clonePose(lerpPose(P, tab[st.to], sm(st.blend ?? 0)));
  let ox = 0, cr = null, headDip = 0, yaw = 0;
  // Hana's shoulders rise with the stage
  if (!teke && P.view !== "up" && P.view !== "side") for (const a of [P.n, P.f]) a[0][1] -= .3 * clamp(stage - 2, 0, 1);
  if (!teke && P.view === "up") for (const a of [P.n, P.f]) { a[0][1] -= .1 * clamp(stage - 1, 0, 2); }
  const taps = st.tap, nl = tapLift(t, taps), hit = tapHit(t, taps);
  if (pose === "crawl") {
    cr = crawlAt(t, st.plants ?? [0, .5, 1, 1.5, 2], { step: st.step ?? (teke ? 1.15 : .8) }); ox = cr.body; const half = teke ? .42 : .3, rel = (l) => l.x - cr.body, reach = P.n[2][0] - P.n[1][0];
    for (const [a, l, back] of [[P.n, cr.near, 0], [P.f, cr.far, .04]]) { a[1] = [rel(l) + half * .4, -l.lift * (teke ? .62 : .34) - back]; const tuck = l.lift; a[2] = [a[1][0] + reach * (1 - .28 * tuck), a[1][1] - .1 - .1 * tuck]; a[3] = tuck; }
    const heave = .1 * Math.sin(Math.PI * clamp(cr.u)) - .07 * cr.hit; for (const p of P.spine.slice(0, 3)) p[1] -= heave; for (const a of [P.n, P.f]) { a[0][1] -= heave; } P.n[0][0] += clamp(P.n[1][0], -.5, .5) * .32; P.f[0][0] += clamp(P.f[1][0], -.5, .5) * .32; P.n[0][1] += .1 * clamp(P.n[1][0] - .2, -.6, .6); headDip = heave * .7 - .05 * cr.hit; P.head[1] -= headDip;
  } else if (taps) { const a = st.tapArm === "far" ? P.f : P.n; a[1][1] -= .3 * nl; a[1][0] += .05 * nl; a[2][1] -= .16 * nl; a[0][1] += -.06 * nl + .03 * hit; }
  if (st.near) Object.assign(P, { n: P.n.map((p, i) => st.near[["sh", "el", "wr"][i]] ?? p), nh: st.near.hand ? [st.near.hand, st.near.ang ?? P.nh[1], st.near.side ?? P.nh[2]] : P.nh });
  if (st.far) Object.assign(P, { f: P.f.map((p, i) => st.far[["sh", "el", "wr"][i]] ?? p), fh: st.far.hand ? [st.far.hand, st.far.ang ?? P.fh[1], st.far.side ?? P.fh[2]] : P.fh });
  // lean + breath run down the trunk as a chain: the neck first, the belt last; she clicks, Hana breathes only as long as she lives (stage < 1.5 and breath given)
  const lean = (s) => (typeof st.lean === "function" ? st.lean(s) : st.lean ?? 0) + (teke ? click(s, st.seed ?? 1, 1.1) : 0), ch = chain(t, { root: () => [0, 0], aim: lean, len: [1, 1, 1, 1], hz: teke ? 3 : 1.7, late: .04 }), br = (st.breath ?? 0) * .015;
  const base = P.view === "up" ? P.spine[4] : P.n[1].map((v, i) => (v + P.f[1][i]) / 2), rot = (p, a) => { const c = Math.cos(a * D), s = Math.sin(a * D), x = p[0] - base[0], y = p[1] - base[1]; return [base[0] + x * c - y * s, base[1] + x * s + y * c]; };
  if (st.spine) P.spine = st.spine.map((p) => [...p]); if (st.w) P.w = st.w;
  P.spine = P.spine.map((p, i) => { const q = rot(p, ch[i].ang * [1, .8, .5, .2, 0][i]); return [q[0], q[1] - br * (3 - i) * .4]; }); for (const a of [P.n, P.f]) { const q = rot(a[0], ch[0].ang); a[0] = [q[0], q[1] - br]; } P.head = rot(P.head, ch[0].ang * 1.15);
  // climb: she comes up over the edge: elbow, chest, belt, sheet
  let cu = null, clipY = null; if (pose === "climb") { cu = clamp(st.u ?? 1); const rise = (1 - sm(cu / .45)) * (st.rise ?? 1), fwd = sm((cu - .4) / .6); for (const p of [...P.spine, P.head, P.n[0], P.f[0]]) p[1] += rise * 1.25; P.n[1][1] += (1 - sm(cu / .24)) * 1.1; P.n[2][1] += (1 - sm(cu / .22)) * .8; P.f[1][1] += (1 - sm((cu - .14) / .24)) * 1.1; P.f[2][1] += (1 - sm((cu - .1) / .22)) * .8; ox = 0; }
  const X = st.x + ox * k * sg, Y = st.y + (cu !== null ? sm((cu - .4) / .6) * (st.forward ?? .5) * k : 0), S = (p) => [X + p[0] * k * sg, Y + p[1] * k], A3 = (a) => a.slice(0, 3).map(S);
  const at0 = trunkMap(P, k, S, sg), B = [], F = [], HN = [];
  const armN = A3(P.n), armF = A3(P.f), own = st.owner ?? who, ang = (h) => (sg > 0 ? h[1] : 180 - h[1]), hs = (h) => h[2] * sg;
  const mk = (a, h, nm, dark, near) => { const kk = near.lift ?? 0, big = near.big ?? (nm === "near" ? P.big ?? 1 : 1), A = armOf({ upv: P.view === "up", sh: a[0], el: a[1], wr: a[2], k, who, stage, dark, side: sg * (nm === "far" && P.view !== "side" ? -1 : 1), bow: (near.bow ?? (teke ? .06 : .02)) * k * sg * (nm === "far" && P.view !== "side" ? -1 : 1), near: big, owner: `${own}.${nm}`, seed: nm === "far" ? 11 : 3, rim: dark ? null : st.rimArm, stub: P.view === "side" ? .36 : .4 }); const H = near.hand === false ? { svg: "", at: { wrist: a[2], tip: a[2], palm: a[2], claw: a[2], grip: a[2] } } : paw(h[0], { x: a[2][0], y: a[2][1], k, ang: ang(h) + (near.wrist ?? 0), side: hs(h), who, stage, size: big, owner: `${own}.${nm}`, rim: dark ? false : undefined, ...(near.pawTo ? { to: near.pawTo, u: near.pawU } : {}), log: near.log, under: near.under }); return { A, H: { ...H, svg: dark ? H.svg : H.svg } }; };
  const nearO = { ...(st.near ?? {}), lift: P.n[3], wrist: (P.n[3] ?? 0) * 34 * sg + (st.near?.wrist ?? 0) }, farO = { ...(st.far ?? {}), lift: P.f[3], wrist: (P.f[3] ?? 0) * 34 * sg + (st.far?.wrist ?? 0) };
  // arms: false = the trunk alone (the table scene draws its own arms, legend-tt-table.mjs)
  const bare = (a) => ({ A: { skinArm: "", sleeve: "", ice: "", pnt: a[1] }, H: { svg: "", at: { wrist: a[2], tip: a[2], palm: a[2], claw: a[2], grip: a[2] } } });
  const N = st.arms === false ? bare(armN) : mk(armN, P.nh, "near", 0, nearO), FA = st.arms === false ? bare(armF) : mk(armF, P.fh, "far", P.view === "side" ? DRK : 0, farO);
  // ---- the trunk. d > 0 back
  const trunk = P.view === "front" ? frontHump(S, k, w, teke, stage, armN[0], armF[0]) : teke ? tekeTrunk(at0, k, w, P.view, S, P) : hanaTrunk(at0, k, w, P.view, stage, st);
  const bA = at0(1, -1), bB = at0(1, 1), belt = l2(bA, bB, .5), bw = dist(bA, bB) / 2, bang = Math.atan2(bB[1] - bA[1], bB[0] - bA[0]) / D;
  // ---- the sheet starts UNDER the belt
  let shE = "", shAt = null; const so = st.sheet; if (so !== false && (so || P.sheet)) { const o = so ?? {}, state = o.state ?? "flat", to = o.to ?? (P.sheet ? S(P.sheet) : [belt[0] + sg * k, belt[1]]); const r = sheet(state, { from: l2(belt, at0(.9, 0), .3), k, w: bw / k * .95, to, floor: o.floor ?? Y + (P.view === "side" ? .0 : .0) * k, dir: to[0] >= belt[0] ? 1 : -1, across: [Math.cos(bang * D), Math.sin(bang * D)], wide: (P.view === "side" ? .22 : .36) * k, wide2: (P.view === "side" ? .4 : .5) * k, fold: belt[0] + (to[0] >= belt[0] ? 1 : -1) * (P.view === "side" ? .34 : .3) * k, skew: P.view === "side" ? 1.2 : .9, t, ...o, to }); shE = r.svg; shAt = r.at; }
  const nk0 = P.view === "side" ? at0(.0, .1) : at0(.02, 0), shadow = st.shadow === false ? "" : [N.A.pnt, FA.A.pnt].map((p, i) => { const l = i ? P.f[3] ?? 0 : P.n[3] ?? 0; return P.view === "up" ? "" : fill(path([0, 1, 2, 3, 4, 5].map((j) => { const a = j * 60 * D; return [p[0] + Math.cos(a) * k * .3 * (1 - .3 * l), (i ? Y - .04 * k : Y) + .02 * k + Math.sin(a) * k * .05]; })), E.ink, .4 * (1 - .5 * l)); }).join("");
  const frost = (teke || stage >= 3) && st.frost !== false && P.view !== "up" ? [N.A.pnt, FA.A.pnt].map((p, i) => (i ? P.f[3] : P.n[3]) > .05 ? "" : tuft(p[0] - .06 * k, p[1] + .05 * k, k, i * 7 + 2, .9) + tuft(p[0] + .12 * k, p[1] + .06 * k, k, i * 5 + 9, .6)) : ["", ""];
  const farPart = FA.A.skinArm + FA.A.sleeve, farIsBack = P.view === "side" || P.farBack;
  B.push(shadow, shE); if (farIsBack) B.push(farPart, FA.H.svg, FA.A.ice, frost[1]);
  F.push(trunk.svg); if (!farIsBack) F.push(farPart, FA.A.ice);
  const headAt = { x: S(P.head)[0], y: S(P.head)[1], k: k * (st.headK ?? 1), yaw: (P.hy + (st.headYaw ?? 0)) * sg, pitch: st.headPitch ?? 0, roll: (P.hr + (st.headRoll ?? 0)) * sg };
  let sv = F.join(""), bk = B.join(""), hn = "", nearPart = N.A.skinArm + N.A.sleeve + N.A.ice + frost[0];
  if (!farIsBack) hn += FA.H.svg + frost[1]; hn += nearPart + N.H.svg;
  if (P.view === "side" && !st.nearOver) { sv += ""; }
  if (cu !== null) { const id = TT.uid("cl"), e = st.edge ?? st.y, cp = (s, y1) => { const i2 = TT.uid("cl"); return `<clipPath id="${i2}"><rect x="-400" y="-900" width="1900" height="${f1(y1 + 900)}"/></clipPath><g clip-path="url(#${i2})">${s}</g>`; }; if (cu < .4) clipY = e; if (cu < .98) { const y1 = lerp(e, e + .9 * k, sm((cu - .5) / .4)); bk = cp(bk, y1); sv = cp(trunk.svg, y1) + (farIsBack ? "" : cp(farPart + FA.A.ice, e + 2 + .9 * k * sm((cu - .24) / .1))); hn = (farIsBack ? "" : cp(FA.H.svg + (cu > .37 ? frost[1] : ""), e + 2 + .9 * k * sm((cu - .24) / .1))) + cp(N.A.skinArm + N.A.sleeve + N.A.ice + (cu > .23 ? frost[0] : "") + N.H.svg, e + 2 + .9 * k * sm((cu - .1) / .1)); } }
  return { back: bk, front: sv, hands: hn, at: { neckRoot: nk0, neck: (() => { const a = headAt.roll * D, q = [headAt.x - Math.sin(a) * .6 * headAt.k, headAt.y + Math.cos(a) * .6 * headAt.k], p = l2(q, nk0, P.view === "up" ? .3 : .55); return { x: p[0], y: p[1], k, ang: P.view === "side" ? 28 * sg : headAt.roll * .5, yaw: headAt.yaw }; })(), headAt, shoulderL: armN[0], shoulderR: armF[0], elbowL: N.A.pnt, elbowR: FA.A.pnt, wristL: armN[2], wristR: armF[2], handL: N.H.at.tip, handR: FA.H.at.tip, near: N.H.at, far: FA.H.at, belt, beltAng: bang, beltW: bw, clipY, sheet: shAt, x: X, crawl: cr } };
}
// her trunk: frozen skin tight over the ribs, the wine coat torn open over the flank, the belt and nothing after it
function tekeTrunk(T, k, w, view, S, P) {
  const side = view === "side" || view === "three", up = view === "up", N = 16, bump = (s, d) => { if (!side || s < .06 || s > .9) return d; const v = Math.abs(((s * 13) % 1) - .5) * 2; return d + .26 * (1 - v) ** 2.6 * (1 - .4 * s); };
  const back = [], belly = []; for (let i = 0; i <= 52; i++) { const s = i / 52; back.push(T(s, bump(s, 1))); } for (let i = N; i >= 0; i--) belly.push(T(i / N, -1 + (side ? .22 * Math.sin(clamp((i / N - .45) / .5) * Math.PI) : 0)));
  const skinD = path([...back, ...belly], true); let r = "";
  r += fill(path([T(-.05, -1.3), T(.3, -.35), T(.6, -.2), T(1.05, -.1), T(1.05, -1.4), T(.5, -1.5)]), M.tskinS, .95) + fill(path([T(0, .2), T(.3, .3), T(.6, .35), T(1, .3), T(1, -.2), T(.6, -.1), T(.3, -.1)]), mix(M.tskin, M.tskinS, .5), .8);
  if (side) {
    for (let i = 0; i < 9; i++) { const s = .13 + i * .064, b = s + .055, e = -.72 + .05 * Math.abs(i - 4), H = [T(s - .012, .8), T(s + .01, .35), T(b, -.15), T(b + .03, e)], U = [T(s + .02, .8), T(s + .044, .33), T(b + .034, -.16), T(b + .055, e)];
      r += line(U, k * .062, M.tskinD, { a: .15, b: .35, st: 2 }) + line(H, k * .034, i % 2 ? M.tskinL : mix(M.tskinL, M.tskin, .35), { a: .15, b: .45, st: 2 }); }
    for (let i = 1; i < 12; i++) { const s = (i + .5) / 13; if (s > .88) break; r += line([T(s - .022, .98), T(s, .74), T(s + .026, .96)], w * .8, M.tskinD, { st: 2 }) + fill(path([[...T((Math.round(s * 13 - .5) + .5) / 13, 1.2), 1], T(s + .014, .96), T(s, .86), T(s - .016, .96)]), M.tskinL, .8); }
    r += line([T(.72, .6), T(.8, .1), T(.86, -.5)], w * .8, M.tskinD) + line([T(.66, .3), T(.76, -.1), T(.8, -.6)], w * .6, M.tskinD);
  } else {
    for (let i = 0; i < 6; i++) for (const q of [-1, 1]) { const s = .16 + i * .085; r += line([T(s + .03, q * .1), T(s, q * .45), T(s + .05, q * .92)], k * .055, M.tskinD, { a: .2, b: .3, st: 2 }) + line([T(s + .005, q * .1), T(s - .025, q * .45), T(s + .02, q * .92)], k * .03, M.tskinL, { a: .2, b: .4, st: 2 }); }
    r += line([T(.05, 0), T(.4, .02), T(.7, 0)], w * 1.1, M.tskinD);
  }
  let c = ""; for (const [s, d, a, l, z] of [[.3, .5, 60, .3, 5], [.5, .1, 20, .3, 9], [.7, .4, 100, .24, 14]]) { const p = T(s, d); for (const L of crackPts(p[0], p[1], a, l * k, z)) c += poly(L, false); } r += `<path d="${c}" fill="none" stroke="${M.frost}" stroke-width="${f1(w * .36)}" opacity=".8"/>`;
  let svg = solid([{ d: skinD, f: M.tskin, in: r }], { w, rim: E.rimIce, ry: -.95, rw: .6 });
  // the coat: a yoke over the chest, a panel round the waist; jagged where it tore; it ends in one straight line under the belt
  const J = (s0, d0, s1, d1, n, amp, z) => { const o = []; for (let i = 0; i <= n * 2; i++) { const u = i / (n * 2), a = i % 2 ? amp * (.55 + .6 * hash(z + i)) : -amp * .25 * hash(z + i * 2); o.push([...T(lerp(s0, s1, u) + a, lerp(d0, d1, u) + jit(z + i * 5, .05)), 1]); } return o; };
  const cin = (s0, s1, z) => { let q = fill(path([T(s0 - .1, -.25), T((s0 + s1) / 2, -.4), T(s1 + .05, -.2), T(s1 + .05, -1.6), T(s0 - .1, -1.6)]), M.tcoatD, .92); for (let i = 0; i < 4; i++) { const d = -.7 + i * .48; q += line([T(s0, d), T((s0 + s1) / 2, d - .1 + jit(z + i, .12)), T(s1, d + .04)], w * .8, M.tcoatD) + line([T(s0 + .02, d + .16), T((s0 + s1) / 2, d + .08), T(s1 - .03, d + .2)], w * .5, M.tcoatL, { op: .9 }); } return q; };
  const yoke = { d: path([T(-.05, -1.02), T(.06, -1.08), T(.16, -1.1), ...(up ? J(.62, -1.05, .5, 1.05, 6, .06, 3) : J(.36, -1.06, .15, 1.16, 5, .075, 3)), T(.05, 1.12), T(-.05, .9)]), f: M.tcoat, in: cin(.0, .32, 2) + line([T(.02, -.98), T(.14, -.5), T(.12, .0)], w * .6, mix(M.rope, M.tcoat, .5)) + line([T(.08, -1.02), T(.2, -.5), T(.17, .0)], w * .45, mix(M.rope, M.tcoat, .5)) };
  const w0 = up ? .7 : .7, waist = { d: path([...J(w0 + .1, -1.06, w0, 1.1, 5, -.085, 13), T(.88, 1.1), [...T(1.0, 1.06), 1], [...T(1.0, -1.06), 1], T(.88, -1.08)]), f: M.tcoat, in: cin(.72, 1, 7) };
  const jag = J(.36, -1.06, .15, 1.16, 5, .075, 3);
  svg += solid([yoke], { w, rim: E.rimIce, ry: -.9, rw: .4 }) + (side ? ices(jag.slice(0, 6), k, 21) : "") + solid([waist], { w, rim: E.rimIce, ry: -.9, rw: .4 });
  svg += beltOf(T, k, w, side ? -.25 : .1, true);
  return { svg };
}
// head-on: the trunk runs away behind her; what shows over the head is the arched back between the shoulders
function frontHump(S, k, w, teke, stage, A, B) {
  const q = teke ? 1 : .68, y0 = teke ? 0 : -.08, H = (P) => P.map(([x, y, c]) => [...S([x * (teke ? 1 : .84), y * q + y0]), ...(c ? [1] : [])]);
  const crest = teke ? [[-.82, -1.7], [-.66, -2.08], [-.44, -2.36], [-.2, -2.56], [-.12, -2.66, 1], [-.03, -2.6], [.05, -2.72, 1], [.14, -2.6], [.22, -2.66, 1], [.3, -2.54], [.5, -2.38], [.7, -2.1], [.84, -1.72]] : [[-.8, -1.74], [-.6, -2.0], [-.3, -2.18], [0, -2.24], [.34, -2.18], [.62, -2.02], [.82, -1.76]];
  const d = path(H([...crest, [.62, -1.2], [.2, -.9], [-.2, -.9], [-.62, -1.2]])); let r = "";
  if (teke) {
    r += fill(path(H([[-1, -2.2], [-.5, -2.1], [-.2, -1.95], [.3, -1.95], [.6, -2.1], [1, -2.2], [1, -.8], [-1, -.8]])), M.tskinS, .9) + fill(path(H([[-.8, -1.8], [0, -1.7], [.8, -1.8], [.8, -.7], [-.8, -.7]])), M.tskinD, .9);
    for (let i = 0; i < 5; i++) for (const g of [-1, 1]) { const y = -2.52 + i * .13, X = .3 + i * .1; r += line(H([[.04 + g * .05, y + .05], [.04 + g * X * .6, y + .08 + i * .015], [.04 + g * X, y + .3]]), k * .06, M.tskinD, { a: .15, b: .3 }) + line(H([[.04 + g * .05, y], [.04 + g * X * .6, y + .02 + i * .015], [.04 + g * X, y + .24]]), k * .034, i % 2 ? M.tskinL : mix(M.tskinL, M.tskin, .4), { a: .15, b: .4 }); }
    for (let i = 0; i < 5; i++) r += fill(path(H([[-.02, -2.54 + i * .13], [.05, -2.62 + i * .13], [.11, -2.54 + i * .13], [.05, -2.49 + i * .13]])), M.tskinL, .9);
    let s = solid([{ d, f: M.tskin, in: r }], { w, rim: E.rimIce, ry: -.95, rw: .6 });
    for (const g of [-1, 1]) { const C = [[g * .9, -2.0], [g * .74, -2.2, 1], [g * .56, -2.06], [g * .52, -2.16, 1], [g * .42, -1.86, 1], [g * .36, -1.96, 1], [g * .3, -1.6, 1], [g * .24, -1.66, 1], [g * .2, -1.1], [g * .7, -1.0], [g * .95, -1.5]]; s += solid([{ d: path(H(C)), f: M.tcoat, in: fill(path(H([[g * .2, -1.75], [g * .5, -1.7], [g * .7, -1.85], [g * 1, -1.7], [g * 1, -.9], [g * .2, -.9]])), M.tcoatD) + line(H([[g * .8, -2.05], [g * .62, -1.8], [g * .56, -1.4]]), w * .8, M.tcoatL) + line(H([[g * .5, -2.0], [g * .44, -1.7], [g * .4, -1.4]]), w * .6, M.tcoatD) }], { w, rim: E.rimIce, ry: -.9, rw: .4 }); }
    return { svg: s };
  }
  r += fill(path(H([[-1, -2.0], [-.3, -1.85], [.3, -1.85], [1, -2.0], [1, -.8], [-1, -.8]])), M.coatD, .95) + line(H([[0, -2.3], [.02, -2.0], [0, -1.6]]), w * .8, M.coatD) + line(H([[.05, -2.2], [.07, -2.0], [.05, -1.7]]), w * .5, M.coatL);
  return { svg: solid([{ d, f: M.coat, in: r }], { w, rim: stage >= 3 ? E.rimIce : null, ry: -.9, rw: .5 }) };
}
function beltOf(T, k, w, bd, old) {
  const q = (a) => T(a[0], a[1]), h = .042, s0 = .925;
  let s = solid([{ d: path([[...q([s0 - h, -1.1]), 1], q([s0 - h + .012, 0]), [...q([s0 - h, 1.13]), 1], [...q([s0 + h, 1.13]), 1], q([s0 + h + .012, 0]), [...q([s0 + h, -1.1]), 1]]), f: M.belt, in: fill(path([q([s0 + .012, -1.2]), q([s0 + .024, 0]), q([s0 + .012, 1.2]), q([s0 + .1, 1.2]), q([s0 + .1, -1.2])]), M.beltD) + line([q([s0 - .022, -1]), q([s0 - .01, 0]), q([s0 - .022, 1])], w * .5, mix(M.belt, "#ffffff", .25), { a: 0, b: 0 }) }], { w: w * .9, rim: old ? E.rimIce : null, ry: -.7, rw: .2 });
  const b = [[s0 - h - .02, bd - .24], [s0 - h - .02, bd + .24], [s0 + h + .03, bd + .24], [s0 + h + .03, bd - .24]].map(q), c = l2(b[0], b[2], .5);
  s += `<path d="${poly(b)}" fill="none" stroke="${E.ink}" stroke-width="${f1(k * .042 + w * 1.4)}" stroke-linejoin="round"/><path d="${poly(b)}" fill="none" stroke="${M.buckle}" stroke-width="${f1(k * .042)}" stroke-linejoin="round"/>` + line([l2(b[0], b[3], .5), l2(c, l2(b[1], b[2], .5), .8)], w * 1.2, M.buckle, { a: 0, st: 1 });
  return s;
}
// Hana: the same school coat as the living girl, buttoned, straight; it ends at the belt
function hanaTrunk(T, k, w, view, stage, st) {
  const side = view === "side" || view === "three", N = 10, A = [], Z = []; for (let i = 0; i <= N; i++) { const s = i / N; A.push(T(s * 1.0, 1)); Z.push(T(1 - s, -1)); }
  let r = fill(path([T(-.1, -1.3), T(.1, -.55), T(.4, -.42), T(.75, -.5), T(1.05, -.42), T(1.05, -1.5), T(.4, -1.5)]), M.coatD, .95) + line([T(.05, .82), T(.4, .84), T(.85, .82)], w * .8, M.coatL, { st: 2 });
  if (view === "up") r = fill(path([T(-.1, .95), T(.2, .55), T(.5, .5), T(1.05, .5), T(1.05, 1.4), T(-.1, 1.4)]), M.coatD, .95) + line([T(.05, -.84), T(.4, -.86), T(.85, -.84)], w * .8, M.coatL, { st: 2 });
  const fd = side ? -.32 : .06, c0 = st.closure ?? fd;
  r += line([T(.0, c0), T(.45, c0 + .05), T(1, c0 + .02)], w * .9, E.ink, { a: 0, b: 0 }) + line([T(.0, c0 + .06), T(.45, c0 + .11), T(1, c0 + .08)], w * .5, M.coatL, { a: .1, b: .1 });
  for (const s of [.2, .44, .68]) for (const d of [c0 - .24, c0 + .3]) { const p = T(s, d); r += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(k * .036)}" ry="${f1(k * .038)}" fill="${M.button}" stroke="${E.ink}" stroke-width="${f1(w * .55)}"/>`; }
  for (const [s, d, e] of [[.62, .9, .3], [.72, -.9, -.4], [.8, .85, .4]]) r += line([T(s, d), T(s + .05, (d + e) / 2), T(s + .03, e)], w * .7, M.coatD, { st: 2 });
  let s = solid([{ d: path([[...T(-.02, .62)], ...A, ...Z, [...T(-.02, -.62)]].map((p, i, q) => i === N + 1 || i === N + 2 ? [...p, 1] : p)), f: M.coat, in: r }], { w, rim: stage >= 3 ? E.rimIce : null, ry: -.9, rw: .5 });
  s += beltOf(T, k, w, c0 + (side ? .1 : .0), stage >= 3); if (stage >= 3 && side) s += needles([T(.1, 1), T(.4, 1), T(.8, 1)], k, 3, { n: 14, len: .05 });
  return { svg: s };
}
// the neck: too long, two cords, it twists; the throat moves when she speaks
export function neckOf(from, to, k, { who = "teke", stage = 3, talk = 0, t = 0, bow = 0, w: wd = .13 } = {}) {
  const K = skinOf(who, stage), w = lw(k), q = talk * Math.sin(t * 36) * 2.4, m = [lerp(from[0], to[0], .5) + bow * k, lerp(from[1], to[1], .5) + Math.abs(bow) * .3 * k], C = sample([from, m, to], 5), off = (d) => C.map((p, i) => { const v = across(C, i); return [p[0] + v[0] * d * k, p[1] + v[1] * d * k]; });
  return solid([{ d: path(tube(C, (s) => k * (wd + .05 * (1 - s) ** 2 + .02 * s), { root: true })), f: K.f, in: line(off(-.09), k * .12, K.s, { a: 0, b: 0, st: 1 }) + (who === "teke" ? line(off(.045), w * .8, M.tskinD, { st: 1 }) + line(off(-.03).map((p, i) => [p[0] + (i > 3 && i < 8 ? q : 0), p[1]]), w * .9, M.tskinD, { st: 1 }) + line(off(.085), w * .5, K.l, { st: 1 }) + [2, 4, 6].map((i) => line([off(.13)[i], off(.0)[i + 1], off(-.12)[i]], w * .4, M.tskinD, { op: .8, st: 1 })).join("") : "") }], { w, rim: who === "teke" ? E.rimIce : null, ry: -.7, rw: .3 });
}
// TEKE TEKE WHOLE: head, neck, body, sheet, shoes in the right order. h = head options (yaw, roll, look, talk, jaw ...) on top of the pose
export function teke(pose, st = {}, h = {}) {
  const b = halfBody("teke", pose, st), a = b.at.headAt, head = tekeHead({ x: a.x + (h.dx ?? 0) * a.k, y: a.y + (h.dy ?? 0) * a.k, k: a.k, t: st.t ?? 0, floor: st.y + .02 * st.k, neckBase: b.at.neckRoot, ...h, yaw: h.yaw ?? a.yaw, roll: h.roll ?? a.roll + (h.addRoll ?? 0), pitch: h.pitch ?? a.pitch }), nk = neckOf(b.at.neckRoot, head.at.neckTop, st.k, { talk: h.talk, t: st.t, bow: h.neckBow ?? 0 });
  let rope = ""; if (st.shoes) { const e = b.at.sheet?.eyelets ?? [[b.at.belt[0], b.at.belt[1]]]; rope = shoes({ k: st.k * .52, k2: st.k * .24, from: e[1] ?? e[0], to: [e[3]?.[0] + 1.2 * st.k * Math.sign(e[3]?.[0] - e[0][0]), e[3]?.[1] - .2 * st.k], ...(st.shoes === true ? {} : st.shoes) }); }
  return { back: b.back + rope, front: b.front, neck: nk, head, hands: b.hands, svg: b.back + rope + head.back + b.front + nk + head.front + b.hands, at: { ...b.at, head: head.at } };
}
// everything of a svg that is above y (climb: head, plaits and scarf while at.clipY is a number: they are still behind the table)
export const above = (svg, y) => { if (y === null || y === undefined) return svg; const i = TT.uid("cl"); return `<clipPath id="${i}"><rect x="-400" y="-900" width="1900" height="${f1(y + 900)}"/></clipPath><g clip-path="url(#${i})">${svg}</g>`; };
// ---------- behind milky glass: one soft flat shape with cut edges. x, y = the middle of its foot line at the glass, u 0..1 rises, near 0..1 comes closer (bigger, darker, harder edge)
export function glassShape(who, { x, y, k, u = 1, t = 0, near = 0, scarf = who === "hana", lean = 0, op = 1 }) {
  if (u <= 0) return ""; const T = who === "teke", z = k * (1 + .22 * near), id = TT.uid("gl"), e = sm(u), top = T ? 1.72 : 1.42, dy = (1 - e) * (top + .5) * z, L = lean + (T ? click(t, 5, 1.4) : 1.2 * Math.sin(t * 1.3)), S = (p, g = 0) => { const s = 1 + g * .05, a = L * D, X = p[0] * s, Y = (p[1] + .8) * s - .8; return [x + (X * Math.cos(a) - Y * Math.sin(a)) * z, y + dy + (X * Math.sin(a) + Y * Math.cos(a)) * z]; };
  const O = T ? [[-1.2, .02], [-1.24, -.08], [-1.06, -.8], [-.95, -1.5], [-.9, -1.74, 1], [-.77, -1.8], [-.66, -1.62], [-.52, -1.32], [-.4, -1.2], [-.31, -1.32], [-.2, -1.48], [.02, -1.53], [.22, -1.46], [.32, -1.3], [.42, -1.18], [.55, -1.34], [.68, -1.68], [.8, -1.86, 1], [.92, -1.78], [.98, -1.5], [1.1, -.8], [1.27, -.08], [1.22, .02], [1.02, .02], [.88, -.7], [.77, -1.16], [.6, -.92], [.46, -.55], [.42, -.3, 1], [-.4, -.24, 1], [-.44, -.55], [-.58, -.94], [-.75, -1.16], [-.85, -.7], [-.99, .02]] : [[-.74, .02], [-.78, -.12], [-.66, -.6], [-.56, -.9], [-.4, -.98], [-.24, -.94], [-.32, -1.1], [-.3, -1.32], [-.14, -1.42], [.1, -1.42], [.28, -1.32], [.32, -1.1], [.24, -.94], [.42, -.98], [.58, -.9], [.68, -.58], [.8, -.12], [.76, .02], [.5, .02], [.44, -.34], [.38, -.1], [.36, .02], [-.34, .02], [-.36, -.12], [-.42, -.36], [-.5, .02]];
  const dk = mix(M.sheetDD, E.ink, .2 + .5 * near), body = (g, f, o) => fill(path(O.map((p) => p[2] ? [...S(p, g), 1] : S(p, g))), f, o), blue = [[-.38, .06], [-.36, -.46], [.38, -.5], [.42, .06]].map((p) => S(p)), bl2 = [[-.5, .06], [-.42, -.4], [.44, -.44], [.54, .06]].map((p) => S(p));
  let s = body(2.2, mix(M.sheetD, M.sky2, .3), .3) + body(1, mix(M.sheetDD, M.sheetD, .4), .55) + fill(poly(bl2), M.sheetD, .5) + fill(poly(blue), M.sheet, .85) + body(0, dk, .9) + fill(poly([[-.35, .06], [-.33, -.2], [.36, -.24], [.38, .06]].map((p) => S(p))), M.sheet, .8) + line([S([-.33, -.2]), S([.36, -.24])], z * .02, M.sheetL, { a: 0, b: 0, op: .6 });
  if (scarf) s += fill(path([[-.34, -1.0], [0, -.9], [.34, -1.0], [.38, -.84], [.02, -.72], [-.38, -.84]].map((p) => S(p))), M.scarfD, .95) + fill(path([[-.28, -.96], [0, -.87], [.28, -.96], [.3, -.88], [0, -.79], [-.3, -.88]].map((p) => S(p))), M.scarf, .9) + fill(poly([[.06, -.78], [.22, -.8], [.24, -.42], [.08, -.4]].map((p) => S(p))), M.scarfD, .9);
  if (T && near > .5) { const g = (near - .5) * 2; s += fill(path([0, 1, 2, 3, 4, 5].map((i) => S([-.13 + Math.cos(i * 60 * D) * .06, -1.14 + Math.sin(i * 60 * D) * .06]))), E.irisTT, .55 * g) + fill(path([0, 1, 2, 3, 4, 5].map((i) => S([.12 + Math.cos(i * 60 * D) * .06, -1.12 + Math.sin(i * 60 * D) * .06]))), E.milk, .45 * g); }
  return `<clipPath id="${id}"><rect x="${f1(x - 2 * z)}" y="${f1(y - 3 * z)}" width="${f1(4 * z)}" height="${f1(3 * z + 2)}"/></clipPath><g clip-path="url(#${id})"${op < 1 ? ` opacity="${op}"` : ""}>${s}</g>`;
}
// ---------- FRAME 0 (shot 1) = her part of TP.VIEWS.LOW. Draw: set, under, the girls, over. She stands in front of both; Mika's leg on the left passes through her claws
export function frame0(t = 0, o = {}) {
  const V = TP.VIEWS.LOW, k = V.heads.teke.k, H0 = V.heads.teke, an = V.ankle, x = 540, y = V.floorY + 40, hh = (p) => [(p.x - x) / k, (p.y - y) / k];
  const shut = sm((t - .62) / .18), slam = t > .8 ? Math.exp(-(t - .8) * 9) * Math.sin((t - .8) * 40) : 0, reach = sm((t - 1.72) / .28), tw = click(t, 4, 2.2);
  const lobes = [.0, .12, .24, .06].map((d) => clamp(1 - sm((t - .58 - d * .5) / .16)) * .62), wr0 = { x: an.x - 92 - (1 - shut) * 14, y: an.y + 26 - (1 - shut) * 8 }, g = grip({ x: an.x, y: an.y, k: 300 }, { who: "teke", k: k * .92, open: lobes, wrist: [wr0.x, wr0.y], free: true, ang: -13 + 2 * slam, owner: "teke.near" });
  const fw = { x: lerp(V.openHand.x + 26, V.openHand.x, reach), y: lerp(V.openHand.y + 34, V.openHand.y, reach) + 3 * Math.sin(t * 1.7) * reach };
  const st = { x, y, k, t, seed: 4, tap: [.2], tapArm: "far", lean: (s) => 1.2 * sm((s - .55) / .3) - 1.6 * sm((s - 1.7) / .35), near: { sh: hh(V.shoulders[0]), el: hh(V.elbowNear), wr: hh(wr0), hand: false, big: 1 }, far: { sh: hh(V.shoulders[1]), el: hh(V.elbowFar), wr: hh(fw), hand: "gripOpen", ang: 193 + 6 * (1 - reach) + tw * .8, side: -1, size: .82, pawTo: "open", pawU: 1 - .55 * reach },
    headK: 1.1, sheet: { to: [V.sheetTo.x, V.sheetTo.y], floor: V.sheetTo.y - 26, fold: V.belt.x - 26, wide: 78, wide2: 62, skew: 1.1, snow: 1 }, spine: [[.08, -1.62], [.42, -2.02], [.92, -1.98], [1.24, -1.5], [(V.belt.x - x) / k, (V.belt.y - y) / k]], w: [.42, .46, .42, .27, .25] };
  // the grab: her whole head snaps up and round to Mika in 4 frames and is dead still again; then, on the second hand, the same snap to Hana. t = 0 is untouched
  const s1 = (s) => sm((s - .78) / .13), s2 = (s) => sm((s - 1.76) / .13), R0 = (s) => H0.roll + 5 * sm(s / .7) + 25 * s1(s) - 30 * s2(s), hx = -48 * s1(t) + 66 * s2(t), hy = -58 * s1(t) + 22 * s2(t);
  const roll = R0(t) + tw * (1 - s1(t)), look = [lerp(-.75, .35, sm((t - 1.72) / .12)), -.8];
  const b = halfBody("teke", "prop34", st), hd = tekeHead({ x: H0.x + hx + 6 * slam, y: H0.y + hy, k: k * (1.1 + .19 * s1(t)), yaw: H0.yaw - 10 * s1(t) + 20 * s2(t), pitch: H0.pitch, roll, look, t, neckBase: b.at.neckRoot, hairLen: .74, floor: y, past: (s) => ({ x: H0.x - 44 * s1(s) + 62 * s2(s), y: H0.y, roll: R0(s) }) });
  const nk = neckOf(b.at.neckRoot, hd.at.neckTop, k, { t, bow: .1 }), row = shoes({ from: V.shoes.from, to: V.shoes.to, k: V.shoes.k, k2: V.shoes.k2, n: 6, dark: .72, side: -1 });
  return { back: "", under: g.under, over: b.back + row + hd.back + b.front + nk + hd.front + b.hands + g.over, at: { ...b.at, head: hd.at, grip: g.at } };
}
