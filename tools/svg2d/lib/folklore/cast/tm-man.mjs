// The wife who never eats: THE HUSBAND (H1, 22 Dec 2026): head, simple hands, every pose of the film. Curves typed off key-I1 (beamLie), key-I2 (hearth), key-I6 (coin, kneelUp), key-I4 (tub).
// ============================== USAGE ==============================
//   import { man, manHead, manRoot, MAN_EXPR, MAN_POSES } from "./folklore/cast/tm-man.mjs";      every frame: TM.resetIds(); TM.mood(..) FIRST.
//   man(pose, st) -> { back, front, hands, parts, at }.   DRAW: back, front, the prop he holds, hands.   k = px per hh = HIS head, crown to chin. Next to him: wife k / 1.1, granny k * 0.95 / 1.1.
//   st (all optional but x, y, k):
//     x, y, k, t      the pose's own point (below), size, seconds (breath, blink, sway run by themselves)
//     flip            true = he faces screen LEFT.   rot = the whole figure turned, deg clockwise about x, y.   lean deg, + = the way he faces (kneeling, standing, walking poses)
//     head            { yaw, pitch, roll, expr | mix: { from, to, u }, look: [lx, ly] -1..1 (screen), talk 0..1, blink 0..1 (left out = by itself), dx, dy (hh) }: SCREEN sense: yaw + = right, roll + = clockwise. Left out = the pose's own.
//                     With flip and your own yaw: give a NEGATIVE yaw. Yaw is smooth 0..112; a turn to behind (> 112) is a cut.
//     handL / handR   [x, y] where the palm / pinch of the screen-left / screen-right hand goes.  near / far = the same arms by depth (near = screen left when he faces right): { to: [x, y], hand, ang (deg in his own frame: 0 = the way he faces, 90 = down), wr (bend at the wrist), bend 1 | -1, side 1 | -1 (thumb), cover (cuff: 1 = elbow, 1.2 normal, 0.8 pushed up), hide }
//                     hand = relax | flat | fist | cup | pinch | open.   at.miss.near / far = px a hand stayed short of its target
//     sweat 0..3, noseDrop 0..1 (grows and trembles; it FALLS from at.nose: set 0 and draw your own drop there), dark 0..1 (silhouette), light 1 | -1 (from screen right / left), rim colour | null, breath (0 = off), owner
//   POSES (x, y = ...; own options)
//     beamLie     x under his head, y = the beam's top edge. DRAW ORDER: back, beam, front, box at at.box, hands. sink 0..1 = head up and back, then down behind the beam (it is in `back` from .45 on). handR = pushFish; far: { E: [x, y] hh, a: deg } = the elbow lies on the beam there and only the forearm turns; handL = the near hand along the beam
//     wriggle     base of the neck, square to us, chest on the beam (its top edge at y + .5 k). hole: [x, y] = his back runs into the dark there, squirm 0..1, handL = the arm at the box
//     land        the lane under him. u 0..1 (about 1.7 s linear: contact .16, hand down .32, up .56, dusts .6-.85, stands 1), drop = hh he falls from
//     hearth      floor under his knees (key-I2), toe 0..1 = the toes of his foot lift. near = chopsticks (at.near), far = under the bowl (at.far = the bowl's foot)
//     foot        heel of the BIG foot. footK 2.5, body: [dx, dy] hh of the figure behind, toe 0..1 (big toe lifts), man: { st for the figure behind }. at.toe
//     armClose    base of the neck. push 0..1 (sleeve goes up the arm), press 0..1 (dent; the tip goes to at.fore.near(.62)). Use k 400+
//     bowBack     floor. bow 0..1, phase (steps back). hands under the bowl.     tiptoe, sell, run   floor. phase = cycles; run view "side" | "q" (3/4)
//                 PLANTED FEET: x = x0 + dir * manRoot(pose, phase) * k (bowBack is negative by itself; dir = -1 with flip; run "q" * .62). Run .55-.65 s a cycle
//     sell        phase = beats: 0 hangs the bunch (at.far, up), .36-.5 palm for the coin, .64-.7 pouch, .86 new bunch. near fist = the rope of the armful at at.back. steps 1 (walk cycles per beat), stride 1.2: he moves 2 * steps * stride hh per beat; walk = your own walked beats (he stops, the arm goes on)
//     overShoulder  base of the neck, dark back and head (dark .35)
//     rescue      floor. arms as if round a box; sprig: true = near fist holds it out (at.near)       leaf   floor. far hand hangs it (at.far), near hand pats at.pouch: pat 0..1
//     kneelBeam   as coin; near = the sprig, far on the wood.     hugBox   as coin; u 0..1; the box between front and hands at about [x + .85 k, y - .85 k]
//     fall        the middle of the chest, seen from above, he falls away on his back: draw front, box at at.box (about .55 k wide), hands (arms, knees and soles, nearest to us). Scale k down, turn with rot.      hang   the branch between his hands. pull 0..1 (legs up), swing deg (left out = by itself)
//     tub         x middle, y = the rim's front edge: draw the rim after hands. near = on the box, far = up. shake 0..1. key-I4 = flip: true
//     stretch     base of the neck; handL + handR, the arms get as long as they must      lieFlat   the ground under his chin, head left, body along the ground to the right (flip mirrors it); both forearms under the chin. shake 0..1
//     coin, kneelUp   floor under his knees (key-I6). near = in the heap at at.lap, far = the coin (at.far)       stand   floor
//   at: neck, head { x, y, k }, crown, nose, mouth, brow (wipe him here), eyeL, eyeR, handL, handR, near, far, wrist, dir (deg), fore.near(u) / far(u) (points on the forearm), waist, pouch, shoulder, back, lap, foot, root (px moved), miss
//   manHead({ x, y (centre), k, yaw, pitch, roll, expr, ... }) -> { back, front, at } = the head alone (NOSE, k 560: yaw 0, pitch 25).
//   EXPR: neutral held dread crossEyed relief crampSmile wantCry shock greedy torn panic eyesShut proud; or your own { bi, lid, mo ... } (MAN_EXPR shows the keys).
//   About 100-170 KB a figure, 55 KB the head alone (a frame stays under 700 KB: at most three of him). Gates: owner "man". Proof: node tm-people-proof.mjs faces | poses | granny | key | motion [outdir]
// ===================================================================
import * as TM from "../../legend-tm-look.mjs";
import { logArm, logHand, logLeg, logHead } from "../../limbs.mjs";
const { M, E, uid, clamp, lerp, hash, mix } = TM;
const D = Math.PI / 180, TAU = Math.PI * 2, f1 = (v) => Math.round(v * 10) / 10;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ss = (a, b, v) => ease((v - a) / (b - a));
const mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const rot2 = (p, deg) => { const c = Math.cos(deg * D), s = Math.sin(deg * D); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
export function blinkAt(t, seed = 1) {   // one blink per 3.4 s slot, 7 f long
  const S = 3.4, i = Math.floor(t / S); let v = 0;
  for (const j of [i - 1, i]) { const t0 = (j + 0.1 + 0.75 * hash(seed * 3.1 + j * 7.7)) * S, u = (t - t0) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? ease(u / 3) : 1 - ease((u - 3.6) / 4.4)); }
  return v;
}

// ===================================================================  THE KIT (the neighbour uses it too)
// curve through points; a point [x, y, 1] is a real corner
function path(P, closed = true) {
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1), q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]], l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  let d = `M${f1(P[0][0])} ${f1(P[0][1])}`;
  for (let i = 0; i < last; i++) { const a = at(i), b = at(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.34, t0 = tan(i, 1), t1 = tan(i + 1, -1); d += `C${f1(a[0] + t0[0] * L)} ${f1(a[1] + t0[1] * L)} ${f1(b[0] - t1[0] * L)} ${f1(b[1] - t1[1] * L)} ${f1(b[0])} ${f1(b[1])}`; }
  return d + (closed ? "Z" : "");
}
function sample(P, st = 5) {
  const N = P.length, out = [], at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < st; j++) { const u = j / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
const normals = (C) => C.map((_, i) => { const p = C[Math.max(0, i - 1)], q = C[Math.min(C.length - 1, i + 1)], a = Math.atan2(q[1] - p[1], q[0] - p[0]); return [Math.sin(a), -Math.cos(a), a]; });
// a tube along C, half width w(0..1); caps round (1) or cut with corners (0)
function tube(C, w, c0 = 1, c1 = 1) {
  const N = C.length, nn = normals(C), L = [], R = [];
  for (let i = 0; i < N; i++) { const h = w(i / (N - 1)), e = (i === 0 && !c0) || (i === N - 1 && !c1) ? [1] : []; L.push([C[i][0] + nn[i][0] * h, C[i][1] + nn[i][1] * h, ...e]); R.push([C[i][0] - nn[i][0] * h, C[i][1] - nn[i][1] * h, ...e]); }
  const cap = (p, an, h) => [-0.75, 0, 0.75].map((v) => [p[0] + Math.cos(an + v) * h * 0.92, p[1] + Math.sin(an + v) * h * 0.92]);
  return [...L, ...(c1 ? cap(C[N - 1], nn[N - 1][2], w(1)) : []), ...R.reverse(), ...(c0 ? cap(C[0], nn[0][2] + Math.PI, w(0)) : [])];
}
const table = (T) => (u) => { let i = 0; while (i < T.length - 2 && u > T[i + 1][0]) i++; const v = clamp((u - T[i][0]) / (T[i + 1][0] - T[i][0])); return T[i].slice(1).map((a, j) => lerp(a, T[i + 1][j + 1], v)); };
function palette(dark = 0) { const q = {}; for (const k of ["skin", "skinS", "skinL", "stubble", "hair", "hairS", "sheen", "jacket", "jacketD", "jacketL", "patchR", "patchY", "patchB", "pants", "pantsD", "rope", "ropeD", "greyhair", "greyhairD", "gkim", "gkimD", "gkimPat", "apron", "apronD", "collar", "lip", "tooth", "throat", "tongue", "blush"]) q[k] = dark ? mix(M[k], E.vig, dark) : M[k]; return q; }

// the frame of one figure: hh in its own frame (x = the way it faces, y down, 0,0 = the pose's own point) -> screen
function rig(st) {
  const k = st.k, f = st.flip ? -1 : 1, r = st.rot ?? 0, w = Math.max(3.5, 0.0245 * k);
  const T = (p) => { let q = [p[0] * k * f, p[1] * k]; if (r) q = rot2(q, r); return [st.x + q[0], st.y + q[1], ...(p[2] ? [1] : [])]; };
  const inv = (s) => { let q = [s[0] - st.x, s[1] - st.y]; if (r) q = rot2(q, -r); return [q[0] * f / k, q[1] / k]; };
  return { k, f, w, r, T, inv, P: (L) => L.map(T), lt: st.light ?? 1, C: palette(st.dark ?? 0), st, defs: "" };
}
const use = (id, a, x = 0, y = 0) => `<use href="#${id}"${x || y ? ` x="${f1(x)}" y="${f1(y)}"` : ""} ${a}/>`;
// one painted form: ink outside, dark side, fill, a lit rim, cloth grain, what lies on it (clipped)
function form(R, L, fill, o = {}) {
  const id = uid("f"), d = typeof L === "string" ? L : path(o.raw ? L : R.P(L), o.closed ?? true), w = o.w ?? R.w, q = (o.q ?? 0.05) * R.k, sh = o.shade ? mix(fill, o.shade, o.so ?? 0.75) : null;
  let s = `<defs><path id="${id}" d="${d}"/></defs>`;
  if (o.ink !== 0) s += use(id, `fill="none" stroke="${E.ink}" stroke-width="${f1(w * 1.75)}" stroke-linejoin="round"`) + use(id, `fill="none" stroke="${E.ink}" stroke-width="${f1(w * 1.5)}" stroke-linejoin="round"`, w * 0.22, w * 0.3);
  if (!sh && !o.inside && !o.lit && !o.tex) return s + use(id, `fill="${fill}"`);
  s += `<clipPath id="${id}c">${use(id, "")}</clipPath><g clip-path="url(#${id}c)">` + use(id, `fill="${sh ?? fill}"`) + (sh ? use(id, `fill="${fill}"`, q * R.lt, -q * 0.7) : "");
  if (o.lit) s += `<path d="${d}M-9999 -9999H9999V9999H-9999Z" fill-rule="evenodd" transform="translate(${f1(-0.02 * R.k * R.lt)} ${f1(0.03 * R.k)})" fill="${o.lit}" opacity="${o.lo ?? 0.55}"/>`;
  if (R.st.rim && o.self) { // the shape folds over itself (a bent knee): even-odd would light the fold, a mask does not
    const [x, y] = R.T([0, 0]), z = 12 * R.k, bx = `x="${f1(x - z)}" y="${f1(y - z)}" width="${f1(2 * z)}" height="${f1(2 * z)}"`; s += `<mask id="${id}m" maskUnits="userSpaceOnUse" ${bx}><rect ${bx} fill="#fff"/>${use(id, 'fill="#000"', -0.02 * R.k * R.lt, 0.014 * R.k)}</mask><rect ${bx} fill="${R.st.rim}" opacity="0.8" mask="url(#${id}m)"/>`;
  } else if (R.st.rim) s += `<path d="${d}M-9999 -9999H9999V9999H-9999Z" fill-rule="evenodd" transform="translate(${f1(-0.02 * R.k * R.lt)} ${f1(0.014 * R.k)})" fill="${R.st.rim}" opacity="0.8"/>`;
  if (o.tex) s += use(id, `fill="url(#${o.tex})"`);
  return s + (o.inside ?? "") + `</g>`;
}
const fillP = (R, L, c, op = 1) => `<path d="${path(R.P(L))}" fill="${c}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
// a brush line that thins at both ends (hh points)
function line(R, L, w = 0.6, c = E.ink, op = 1) { const C = sample(R.P(L), 3), W = R.w * w; return `<path d="${path(tube(C, (u) => W / 2 * Math.max(0.15, Math.min(1, 0.15 + u * 3.4, 0.15 + (1 - u) * 3.4)), 0, 0))}" fill="${c}"${op < 1 ? ` opacity="${op}"` : ""}/>`; }
const inkLine = (R, L, w = 1.35) => `<path d="${path(R.P(L), false)}" fill="none" stroke="${E.ink}" stroke-width="${f1(R.w * w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
// woven cloth: a tile of short threads lying in the cloth's own frame
function weave(R, c1, c2, at = [0, 0], ang = 0, seed = 1) {
  const id = uid("w"), z = f1(0.3 * R.k), p = R.T(at), w = Math.max(1, 0.0085 * R.k); let a = "", b = "";
  for (let i = 0; i < 26; i++) { const x = hash(seed + i * 3.3) * z, y = hash(seed * 2 + i * 5.1) * z, l = (0.012 + 0.03 * hash(i * 7.7)) * R.k, v = i % 3 ? [l, l * 0.12] : [l * 0.1, l]; const q = `M${f1(x)} ${f1(y)}l${f1(v[0])} ${f1(v[1])}`; if (i % 2) a += q; else b += q; }
  R.defs += `<pattern id="${id}" width="${z}" height="${z}" patternUnits="userSpaceOnUse" patternTransform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(ang * R.f + R.r)})"><path d="${a}" stroke="${c1}" stroke-width="${f1(w)}" opacity="0.4" fill="none"/><path d="${b}" stroke="${c2}" stroke-width="${f1(w)}" opacity="0.4" fill="none"/></pattern>`;
  return id;
}
// a sewn patch: at c (hh), size, turn deg
function patch(R, c, w, h, ang, col, seed = 1) {
  const j = (i) => (hash(seed * 7 + i) - 0.5) * 0.1, Q = [[-1, -1], [0, -1.05], [1, -1], [1.04, 0], [1, 1], [0, 1.03], [-1, 1], [-1.04, 0]].map(([x, y], i) => add(c, rot2([(x + j(i)) * w / 2, (y + j(i + 9)) * h / 2], ang)).concat(i % 2 ? [] : [1]));
  let fl = ""; for (let i = 0; i < 9; i++) { const p = add(c, rot2([(hash(seed + i) - 0.5) * w * 0.85, (hash(seed + i * 4.1) - 0.5) * h * 0.85], ang)), e = rot2([0.02 + 0.04 * hash(i), 0.008], ang); fl += line(R, [p, mid(p, add(p, e)), add(p, e)], 0.32, mix(col, i % 2 ? "#fff0c0" : E.ink, 0.35), 0.7); }
  let s = form(R, Q, col, { shade: mix(col, E.ink, 0.4), so: 0.5, q: 0.03, w: R.w * 0.55, inside: fl });
  const st = (a, b, n) => { for (let i = 0; i < n; i++) { const u = (i + 0.6) / (n + 0.2), p = mid(a, b, u), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), e = 0.036 + 0.012 * hash(seed + i * 3), q = [-dy / l * e, dx / l * e], v = (hash(seed * 3 + i) - 0.5) * 0.02; s += inkLine(R, [[p[0] - q[0] + v, p[1] - q[1]], [p[0] + q[0], p[1] + q[1] + v]], 0.5); } };
  const n1 = w > 0.3 ? 3 : 2, n2 = h > 0.3 ? 3 : 2; st(Q[0], Q[2], n1); st(Q[2], Q[4], n2); st(Q[4], Q[6], n1); st(Q[6], Q[0], n2); return s;
}
// a rope along hh points
function rope(R, L, w, o = {}) {
  const C = sample(L, 6), nn = normals(C); let s = form(R, tube(C, () => w / 2, o.c0 ?? 0, o.c1 ?? 0), R.C.rope, { shade: R.C.ropeD, q: w * 0.25, w: R.w * 0.8 }), len = 0;
  for (let i = 1; i < C.length; i++) { len += Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]); if (len > w * 0.72) { len = 0; const [x, y] = nn[i], a = nn[i][2], q = w * 0.36, e = w * 0.34; s += line(R, [[C[i][0] + x * q - Math.cos(a) * e, C[i][1] + y * q - Math.sin(a) * e], C[i], [C[i][0] - x * q + Math.cos(a) * e, C[i][1] - y * q + Math.sin(a) * e]], 0.42, mix(R.C.ropeD, E.ink, 0.45)); } }
  return s;
}
// the knot and its two swinging ends
function knot(R, p, sway = 0, len = 0.42, sc = 1) {
  const e = (dx, l) => rope(R, [p, [p[0] + dx * 0.55 + sway * 0.3, p[1] + l * 0.5], [p[0] + dx + sway, p[1] + l]], 0.085 * sc, { c1: 1 });
  return e(-0.1 * sc, len) + e(0.09 * sc, len * 0.92) + form(R, [[-0.1, -0.06], [0, -0.085], [0.1, -0.05], [0.105, 0.04], [0, 0.08], [-0.1, 0.05]].map((q) => [p[0] + q[0] * sc, p[1] + q[1] * sc]), R.C.rope, { shade: R.C.ropeD, q: 0.02, w: R.w * 0.8, inside: line(R, [[p[0] - 0.05, p[1] - 0.05], p, [p[0] + 0.05, p[1] + 0.05]], 0.4, R.C.ropeD) });
}

// ---------- SIMPLE HANDS: one mitten + a thumb. Wrist 0,0; fingers +x; thumb -y. grip = where a held thing sits
const HAND = {
  relax: { p: [[-.03, -.09], [.1, -.125], [.24, -.145], [.37, -.125], [.46, -.06], [.475, .03], [.42, .095], [.28, .125], [.12, .115], [-.03, .09]], th: [[.03, -.05], [.09, -.15], [.18, -.225], [.27, -.245], [.31, -.205], [.275, -.15], [.2, -.085], [.1, -.01]], grip: [.27, .02], dent: [[.36, -.02], [.455, -.005]] },
  flat: { p: [[-.03, -.085], [.12, -.1], [.3, -.105], [.44, -.075], [.52, -.015], [.49, .05], [.32, .08], [.12, .1], [-.03, .09]], th: [[.05, .02], [.13, .1], [.23, .165], [.3, .165], [.3, .1], [.22, .05], [.14, -.01]], grip: [.3, .1], dent: [[.4, .0], [.5, .01]] },
  fist: { p: [[-.03, -.09], [.07, -.15], [.19, -.18], [.31, -.155], [.37, -.06], [.365, .055], [.29, .14], [.14, .15], [-.03, .09]], th: [[.05, -.1], [.14, -.125], [.25, -.095], [.32, -.02], [.3, .045], [.23, .045], [.15, -.01], [.05, -.03]], grip: [.2, 0], dent: [[.3, .07], [.36, .06]], over: 1 },
  cup: { p: [[-.03, -.09], [.1, -.085], [.24, -.055], [.38, -.09], [.47, -.165], [.525, -.15], [.525, -.04], [.42, .065], [.26, .115], [.1, .115], [-.03, .09]], th: [[.04, -.04], [.09, -.13], [.17, -.215], [.24, -.22], [.255, -.17], [.21, -.09], [.12, .0]], grip: [.29, -.07], dent: [[.36, .01], [.46, -.05]] },
  pinch: { p: [[-.03, -.09], [.1, -.135], [.24, -.16], [.37, -.165], [.455, -.14], [.455, -.085], [.39, -.045], [.37, .045], [.28, .125], [.13, .135], [-.03, .09]], th: [[.05, -.03], [.15, -.03], [.29, -.045], [.41, -.075], [.445, -.035], [.385, .02], [.24, .06], [.09, .06]], grip: [.45, -.085], dent: [[.27, .085], [.345, .055]], over: 1 },
  open: { p: [[-.03, -.09], [.12, -.125], [.28, -.14], [.43, -.12], [.54, -.05], [.545, .035], [.46, .095], [.3, .125], [.12, .12], [-.03, .09]], th: [[.02, -.05], [.06, -.16], [.13, -.27], [.205, -.325], [.255, -.295], [.235, -.2], [.18, -.1], [.1, -.01]], grip: [.3, 0], dent: [[.42, -.03], [.53, -.015]] },
};
function hand(R, C, W, ang, o = {}) {   // W wrist (hh), ang = the way the fingers point (own frame)
  const h = HAND[o.hand ?? "relax"], s = (o.side ?? 1), z = o.size ?? 1, F = (L) => L.map(([x, y, c]) => [...add(W, rot2([x * z, y * z * s], ang)), ...(c ? [1] : [])]);
  const p = path(R.P(F(h.p))), th = path(R.P(F(h.th))), id = uid("h"), st = (v, c) => `fill="none" stroke="${c}" stroke-width="${f1(v)}" stroke-linejoin="round"`;
  const stub = path(R.P(tube([add(W, rot2([-0.075 * z, 0], o.dir ?? ang)), W, add(W, rot2([0.1 * z, 0], ang))], () => 0.076 * z, 0, 0)));
  let v = `<defs><path id="${id}a" d="${p}"/><path id="${id}b" d="${th}"/></defs>` + ["a", "b"].map((q) => use(id + q, st(R.w * 1.75, E.ink)) + use(id + q, st(R.w * 1.5, E.ink), R.w * 0.22, R.w * 0.3)).join("");
  v += `<path d="${stub}" fill="${C.skin}"/><clipPath id="${id}c">${use(id + "a", "")}</clipPath><g clip-path="url(#${id}c)">` + use(id + "a", `fill="${mix(C.skin, C.skinS, 0.75)}"`) + use(id + "a", `fill="${C.skin}"`, 0.03 * R.k * R.lt, -0.028 * R.k) + `</g>`;
  v += (h.over ? use(id + "b", `fill="${C.skin}"`) + `<path d="${path(R.P(F(h.th)), false)}" fill="none" stroke="${mix(C.skinS, E.ink, 0.6)}" stroke-width="${f1(R.w * 0.6)}" stroke-linecap="round"/>` : use(id + "b", `fill="${C.skin}"`)) + `<path d="${stub}" fill="${C.skin}" opacity="0.7"/>`;
  const tl = h.th.at(-1); if (!h.over) v += line(R, F([tl, [tl[0] + 0.045, tl[1] + 0.02], [tl[0] + 0.1, tl[1] + 0.022]]), 0.45, mix(C.skinS, E.ink, 0.4), 0.85);
  v += line(R, F([h.dent[0], mid(...h.dent, 0.5), h.dent[1]]), 0.4, mix(C.skinS, E.ink, 0.25), 0.75);
  return { svg: v, grip: F([h.grip])[0], tip: F([[Math.max(...h.p.map((q) => q[0])), 0]])[0] };
}
const gripOff = (o) => { const h = HAND[o.hand ?? "relax"].grip, z = o.size ?? 1; return [h[0] * z, h[1] * z * (o.side ?? 1)]; };
function solve(S, W, l, bend, max = 1.06) {
  let dx = W[0] - S[0], dy = W[1] - S[1], d = Math.hypot(dx, dy) || 1e-6, L = l[0] + l[1], z = d > L * 0.995 ? Math.min(max, d / (L * 0.995)) : 1; const a0 = Math.atan2(dy, dx), l1 = l[0] * z, l2 = l[1] * z;
  if (d > (l1 + l2) * 0.999) { d = (l1 + l2) * 0.999; } d = Math.max(d, Math.abs(l1 - l2) + 0.05);
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)); return { E: [S[0] + Math.cos(a0 + bend * a) * l1, S[1] + Math.sin(a0 + bend * a) * l1], W: [S[0] + Math.cos(a0) * d, S[1] + Math.sin(a0) * d], z };
}
// ONE ARM: { S shoulder, W wrist | grip (hh), l: [upper, fore], bend 1 = the elbow low / behind for the way he faces, hand, ang | wr (bend at the wrist), side (thumb), cover (cuff: 1 = at the elbow, 1.22 = the key), w0 (sleeve half width), col: { f, d, l }, tex }
function arm(R, a) {
  let l = a.l ?? [1.02, 0.98]; const C = R.C, cov = a.cover ?? 1.2, col = a.col ?? { f: C.jacket, d: C.jacketD, l: C.jacketL }, w0 = a.w0 ?? 0.19; let g, dir = 0, ang = a.ang, W = a.W ?? a.grip; if (a.straight) { const t0 = a.W ?? a.grip, d = Math.hypot(t0[0] - a.S[0], t0[1] - a.S[1]) - (a.W ? 0 : .2), q = clamp(d * .515, a.straight, 1.9); l = [q, q]; }
  for (let i = 0; i < 4; i++) { g = solve(a.S, W, l, a.bend ?? 1, a.max); dir = Math.atan2(g.W[1] - g.E[1], g.W[0] - g.E[0]) / D; ang = a.ang ?? dir + (a.wr ?? 0); if (!a.grip) break; const o = rot2(gripOff(a), ang); W = [a.grip[0] - o[0], a.grip[1] - o[1]]; }
  g = solve(a.S, W, l, a.bend ?? 1, a.max); dir = Math.atan2(g.W[1] - g.E[1], g.W[0] - g.E[0]) / D; ang = a.ang ?? dir + (a.wr ?? 0);
  const S = a.S, El = g.E, Wr = g.W, r = 0.16, near1 = mid(El, S, r), near2 = mid(El, Wr, r), c = mid(mid(near1, near2), El, 0.55), z = a.size ?? 1;
  // forearm (bare from inside the sleeve)
  const Cf = cov >= 1 ? sample([c, near2, mid(El, Wr, 0.55), Wr], 4) : sample([mid(S, El, cov - 0.12), near1, c, near2, mid(El, Wr, 0.55), Wr], 4), fw = (u) => { const v = cov >= 1 ? u : clamp((u - 0.45) / 0.55); return z * (v < 0.3 ? lerp(0.118, 0.13, v / 0.3) : lerp(0.13, 0.085, ease((v - 0.3) / 0.7))) * (a.thin ?? 1); };
  let Cd = Cf; if (a.dent) Cd = Cf;
  const FT = tube(Cd, fw, 0, 0); if (a.dent) { const at = a.dent.at ?? 0.6, N = Cd.length; FT.forEach((p, i) => { if (i < N) { const v = Math.exp(-(((i / (N - 1)) - at) ** 2) / 0.004); const q = normals(Cd)[i]; const sg = q[1] < 0 ? 1 : 0; p[0] -= q[0] * v * a.dent.d * 0.1 * sg; p[1] -= q[1] * v * a.dent.d * 0.1 * sg; } }); }
  const fore = form(R, FT, C.skin, { shade: C.skinS, q: 0.035, inside: a.pit === 0 ? "" : line(R, [mid(El, Wr, 0.62), mid(El, Wr, 0.72), mid(El, Wr, 0.8)].map((p) => add(p, [0.0, 0.035])), 0.35, C.skinS, 0.6) });
  // sleeve: hangs from the arm, the open cuff droops
  const Cs = cov >= 1 ? sample([S, mid(S, El, 0.5), near1, c, near2, mid(El, Wr, Math.max(0.2, cov - 1 + 0.02))], 4) : sample([S, mid(S, El, cov * 0.5), mid(S, El, cov)], 6), N = Cs.length, dr = (a.droop ?? 0.13) * (a.w0 ? a.w0 / 0.19 : 1);
  const sw = table(a.sw ?? [[0, w0 * 0.98], [0.3, w0 * 1.0], [0.65, w0 * 1.1], [1, w0 * 1.12]]), ST = tube(Cs, (u) => sw(u)[0], 1, 0), nn = normals(Cs), sway = a.sway ?? 0;
  ST.forEach((p, i) => { const j = i < N ? i : i < 2 * N ? 2 * N - 1 - i : -1; if (j < 0) return; const v = j / (N - 1), low = i < N ? nn[j][1] > 0 : nn[j][1] < 0, m = ss(0.35, 1, v); if (low) { p[1] += dr * m * Math.abs(nn[j][1]) + 0.02 * m; p[0] += sway * m; } });
  const ca = ST[N - 1], cb = ST[N], out = [Math.cos(nn[N - 1][2]), Math.sin(nn[N - 1][2])], m1 = mid(ca, cb), lens = [ca, add(mid(ca, cb, 0.25), [out[0] * 0.055, out[1] * 0.055]), add(m1, [out[0] * 0.075, out[1] * 0.075]), add(mid(ca, cb, 0.75), [out[0] * 0.055, out[1] * 0.055]), cb].map((p, i) => (i % 4 ? p : [p[0], p[1], 1]));
  const fold = cov >= 1 ? line(R, [add(c, [-(c[0] - El[0]) * 0.2, 0]), mid(near1, S, 0.18), mid(near1, S, 0.5)].map((p) => add(p, rot2([0, 0.05 * (a.bend ?? 1)], dir))), 0.55, mix(col.d, E.ink, 0.45), 0.9) + line(R, [mid(near2, c, 0.6), mid(near2, Cs[N - 1], 0.4), Cs[N - 1]].map((p) => add(p, [0, 0.07])), 0.5, mix(col.d, E.ink, 0.4), 0.8) : line(R, [mid(ca, cb, 0.2), add(m1, [-out[0] * 0.09, -out[1] * 0.09]), mid(ca, cb, 0.85)], 0.5, mix(col.d, E.ink, 0.4), 0.8);
  const slv = form(R, ST, col.f, { shade: col.d, lit: col.l, q: 0.06, tex: a.tex, inside: fold + (a.inside ? a.inside({ Cs, nn, S, El, Wr }) : "") });
  // the root melts into the shoulder: no ink over the join
  const ui = Math.max(2, Math.round(N * (a.melt ?? 0.3))), rd = path(R.P(tube(Cs.slice(0, ui), (u) => w0 * lerp(1.13, 1.0, u), 1, 1))), root = a.root === 0 ? "" : (a.clip ? `<g clip-path="url(#${a.clip})">` : "") + `<path d="${rd}" fill="${col.f}"/>` + (a.tex ? `<path d="${rd}" fill="url(#${a.tex})"/>` : "") + (a.clip ? "</g>" : "");
  const h = hand(R, C, Wr, ang, { ...a, dir });
  const ow = a.owner; if (ow) { const px = (p) => R.T(p).slice(0, 2), k = R.k; logArm({ owner: ow, shoulder: px(S), elbow: px(El), wrist: px(Wr), k: 1, headH: k, headW: 0.62 * k, handLen: 0.48 * z * k, sleeveW: 0.4 * k, cuff: px(Wr), glove: px(Wr), side: a.logSide ?? true, holding: !!a.holds, fore: Math.min(1, (l[0] + l[1]) / 2), edge: a.edge }); logHand({ owner: ow, wrist: px(Wr), tip: px(h.tip), grip: px(h.grip), pose: { relax: "open", flat: "palm", fist: "grip", cup: "hold", pinch: "pinch", open: "open" }[a.hand ?? "relax"], k: 1, headH: k, holds: a.holds, touch: a.touch }); }
  const pch = (a.patches ?? []).map(([u, v, w, h, c, an = 0], i) => { const j = Math.round(u * (N - 1)); return patch(R, [Cs[j][0] + nn[j][0] * v * w0, Cs[j][1] + nn[j][1] * v * w0], w, h, nn[j][2] / D - 90 + an, c, i + 3); }).join("");
  return { sleeve: `<g>${form(R, lens, mix(col.d, E.ink, 0.35), { w: R.w })}${fore}${slv}${root}${pch}</g>`, hand: h.svg, wrist: Wr, elbow: El, grip: h.grip, tip: h.tip, dir, ang, miss: Math.hypot(Wr[0] - W[0], Wr[1] - W[1]), foreAt: (u) => mid(El, Wr, u) };
}
// a bare foot from the side: ankle A, pitch + = toes down
function foot(R, C, A, pitch = 0, o = {}) {
  const z = o.size ?? 1, F = (L) => L.map(([x, y, c]) => [...add(A, rot2([x * z, y * z], pitch)), ...(c ? [1] : [])]), sole = o.sole ?? 0;
  const P = [[-.1, -.14], [-.12, -.02], [-.175, .09], [-.16, .18], [-.06, .215], [.08, .195], [.2, .21], [.34, .218], [.46, .215], [.535, .17], [.52, .11], [.44, .07], [.3, .01], [.17, -.06], [.1, -.14]];
  return form(R, F(P), C.skin, { shade: C.skinS, q: 0.04, inside: line(R, F([[.42, .2], [.44, .15], [.42, .105]]), 0.55, mix(C.skinS, E.ink, 0.5)) + line(R, F([[.5, .2], [.515, .17], [.5, .135]]), 0.4, C.skinS) + line(R, F([[-.04, -.02], [.0, -.05], [.045, -.015]]), 0.45, C.skinS) }) + `<path d="${path(R.P(F([[-.09, -.2], [-.105, -.08], [0, -.03], [.11, -.08], [.09, -.2]])))}" fill="${C.skin}"/>`;
}
// ONE LEG: hip H, ankle A, short dark trousers over a thin calf. knee bends the way he faces (bend -1)
function leg(R, a) {
  const C = R.C, g = solve(a.H, a.A, a.l ?? [1.58, 1.52], a.bend ?? -1, 1.04), K = g.E, A = g.W, col = a.far ? mix(C.pants, C.pantsD, 0.7) : C.pants, n1 = mid(K, a.H, 0.16), n2 = mid(K, A, 0.16), c = mid(mid(n1, n2), K, 0.6), hem = a.hem ?? 0.52;
  const calf = form(R, tube(sample([mid(K, A, 0.3), mid(K, A, 0.55), mid(K, A, 0.8), A], 4), (u) => lerp(0.145, 0.088, ease(u * 1.1)), 0, 0), C.skin, { shade: C.skinS, q: 0.035 }), ft = foot(R, C, A, a.pitch ?? 0, { size: a.size });
  const Ct = sample([a.H, mid(a.H, K, 0.5), n1, c, n2, mid(K, A, hem)], 4), w0 = a.w0 ?? 0.34, tw = table([[0, w0], [0.35, w0 * 0.92], [0.62, 0.235], [1, 0.225]]);
  const tr = form(R, tube(Ct, (u) => tw(u)[0], 1, 0), col, { self: true, shade: C.pantsD, lit: R.st.rim ? null : mix(C.pants, C.jacketL, 0.4), lo: 0.35, tex: R.wp, inside: line(R, [add(c, [0.02, 0.06]), add(c, [-0.12, 0.0]), add(mid(n1, a.H, 0.25), [-0.1, 0.02])], 0.55, E.ink, 0.7) + line(R, [mid(K, A, 0.2), mid(K, A, hem * 0.8), mid(K, A, hem)].map((p) => add(p, [-0.05, 0])), 0.45, E.ink, 0.5) });
  if (a.owner) { const px = (p) => R.T(p).slice(0, 2), q = (v) => R.T(add(A, rot2(v, a.pitch ?? 0))).slice(0, 2); logLeg({ owner: a.owner, fig: a.owner.split(".")[0], hip: px(a.H), knee: px(K), ankle: px(A), heel: q([-0.15, 0.2]), toe: q([0.52, 0.2]), k: 1, headH: R.k, fwd: a.fwd ?? [R.f, 0], fore: a.fore ?? 1, planted: !!a.planted, pelvis: px(a.pelvis ?? a.H) }); }
  return ft + calf + tr;
}
// THE TRUNK: a jacket hung on a bending spine N (neck base) -> H (hip) -> tail. Q(u, v): u 0 neck .. 1 hem, v -1 back .. +1 front
const TW = { side: [[0, .15, .15], [.07, .28, .2], [.2, .42, .34], [.4, .4, .4], [.6, .34, .38], [.78, .33, .35], [1, .46, .46]], q: [[0, .2, .17], [.06, .4, .26], [.16, .58, .4], [.35, .56, .46], [.6, .46, .44], [.78, .42, .42], [1, .55, .54]], front: [[0, .18, .18], [.06, .4, .4], [.15, .62, .62], [.32, .6, .6], [.6, .48, .48], [.78, .44, .44], [1, .56, .56]] };
function trunk(view, N, H, o = {}) {
  const d = [H[0] - N[0], H[1] - N[1]], l = Math.hypot(...d), nx = [d[1] / l, -d[0] / l], b = o.bow ?? 0, tl = o.tail ?? [d[0] / l * 0.5, d[1] / l * 0.5], C = sample([N, add(mid(N, H, 0.33), [-nx[0] * b * 0.9, -nx[1] * b * 0.9]), add(mid(N, H, 0.68), [-nx[0] * b * 0.8, -nx[1] * b * 0.8]), H, add(H, tl)], 6);
  const L = [0]; for (let i = 1; i < C.length; i++) L.push(L[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1])); const tot = L[L.length - 1], nn = normals(C), z = o.z ?? 1, W = table(o.tw ?? TW[view === "back" ? "front" : view]);
  const at = (u) => { const s = clamp(u) * tot; let i = 0; while (i < L.length - 2 && s > L[i + 1]) i++; const v = (s - L[i]) / (L[i + 1] - L[i] || 1); return { p: mid(C[i], C[i + 1], v), n: mid(nn[i], nn[i + 1], v), a: nn[i][2] }; };
  const Q = (u, v) => { const c = at(u), w = W(u), s = v < 0 ? w[0] : w[1]; return [c.p[0] + c.n[0] * v * s * z, c.p[1] + c.n[1] * v * s * z]; };
  const U = [0, .06, .13, .22, .35, .5, .64, .78, .9, 1], pts = [...U.map((u) => (u === 1 ? [...Q(u, -1), 1] : Q(u, -1))), ...[-0.5, 0, 0.5].map((v) => { const p = Q(1, v), c = at(1); return [p[0] + Math.cos(c.a) * 0.05, p[1] + Math.sin(c.a) * 0.05]; }), ...[...U].reverse().map((u) => (u === 1 ? [...Q(u, 1), 1] : Q(u, 1)))];
  return { Q, pts, ub: (L[18] / tot) - 0.13 / tot * 1, dir: (u) => at(u).a / D - 90, tot, N, H };
}
const breath = (st) => (st.breath ?? 1) * Math.sin(TAU * (st.t ?? 0) / 3.2 + (st.seed ?? 1));
// ===================================================================  THE HEAD (hh, centre 0,0, crown -.5, chin .5), drawn at yaw 0, 38, 88 off the keys
const HY = [0, 38, 88];
const FACE = [
  [[-.1, -.485], [0, -.5], [.11, -.485], [.2, -.41], [.24, -.27], [.248, -.08], [.24, .07], [.205, .21], [.17, .33], [.11, .455], [0, .5], [-.11, .455], [-.17, .33], [-.205, .21], [-.24, .07], [-.248, -.1], [-.2, -.41]],
  [[-.15, -.478], [0, -.492], [.13, -.455], [.23, -.37], [.295, -.25], [.322, -.1], [.33, .04], [.325, .16], [.338, .28], [.318, .41], [.24, .488], [.12, .455], [0, .375], [-.1, .25], [-.16, .1], [-.16, -.15], [-.3, -.36]],
  [[-.2, -.465], [-.05, -.5], [.09, -.475], [.19, -.405], [.24, -.285], [.225, -.14], [.245, 0], [.258, .13], [.285, .27], [.295, .4], [.22, .488], [.1, .45], [-.02, .375], [-.1, .26], [-.13, .1], [-.15, -.15], [-.33, -.34]]];
const HBACK = [
  [[-.16, -.46], [-.24, -.36], [-.275, -.2], [-.27, -.04], [-.24, .06], [0, .05], [.24, .06], [.27, -.04], [.275, -.2], [.24, -.36], [.16, -.46]],
  [[-.3, -.385], [-.4, -.26], [-.46, -.06], [-.445, .12], [-.34, .28], [-.2, .32], [-.08, .2], [-.08, 0], [-.1, -.15], [-.12, -.28], [-.2, -.4]],
  [[-.36, -.375], [-.47, -.24], [-.515, -.02], [-.475, .14], [-.37, .27], [-.24, .3], [-.12, .2], [-.09, 0], [-.1, -.15], [-.14, -.28], [-.24, -.4]]];
const HSIDE = [
  [[-.13, -.474, 1], [-.175, -.4], [-.15, -.325, 1], [-.2, -.26], [-.222, -.16], [-.236, -.02, 1], [-.262, -.02], [-.276, -.09], [-.277, -.21], [-.232, -.385]],
  [[-.325, -.345, 1], [-.19, -.325], [-.13, -.29, 1], [-.128, -.2], [-.165, -.12], [-.135, .015, 1], [-.21, .07], [-.4, .06], [-.45, -.1], [-.41, -.25]],
  [[-.365, -.355, 1], [-.23, -.33], [-.165, -.29, 1], [-.15, -.2], [-.185, -.12], [-.15, .015, 1], [-.21, .07], [-.42, .06], [-.5, -.08], [-.46, -.24]]];
const NOSE = [
  [[.032, -.075], [.03, .03], [.048, .13], [.03, .2], [-.012, .218], [-.055, .19]],
  [[.215, -.085], [.262, .02], [.318, .105], [.335, .152], [.312, .176], [.255, .165]],
  [[.215, -.135], [.3, .01], [.39, .115], [.41, .16], [.372, .19], [.255, .185]]];
//          near eye x y rx ry | far eye | mouth x y half width | near ear x y | brow lift
const FEAT = [[-.112, -.035, .078, .083, .112, -.035, .078, .083, 0, .335, .085, -.275, .05], [.062, -.035, .08, .078, .252, -.06, .056, .074, .215, .305, .098, -.185, .135], [.13, -.055, .052, .076, .24, -.06, .004, .07, .235, .315, .06, -.2, .12]];
const keyed = (T, a) => { let i = a > HY[1] ? 1 : 0; const u = clamp((a - HY[i]) / (HY[i + 1] - HY[i])), L = (p, q) => Array.isArray(p) ? p.map((v, j) => (Array.isArray(v) ? L(v, q[j]) : j === 2 && p.length === 3 && v === 1 ? 1 : lerp(v, q[j], u))) : lerp(p, q, u); return L(T[i], T[i + 1]); };
// bi / bo = inner / outer brow up, by = both; lid / low = lids; er = eye size; cross; ex ey = where the eyes go by themselves; mw width, mo open, mc corners up, mt clenched teeth, puff cheeks, press, wr forehead, wet tears, tw = lopsided mouth
export const MAN_EXPR = {
  neutral: { bi: .35, bo: 0, by: 0, lid: .06, low: 0, er: 1, cross: 0, ex: 0, ey: 0, mw: .8, mo: 0, mc: .05, mt: 0, puff: 0, press: 0, wr: .3, wet: 0, tw: 0 },
  held: { bi: 1, bo: -.1, by: .35, er: 1.1, mw: .5, mc: -.25, puff: 1, press: 1, wr: 1, lid: 0 },
  dread: { bi: 1.1, bo: -.15, by: .3, er: 1.12, mw: .62, mo: .5, mc: -.75, wr: 1, lid: 0, ey: .35 },
  crossEyed: { bi: 1.1, bo: .1, by: .35, er: 1.12, cross: 1, mw: .5, mc: -.35, press: .7, puff: .35, wr: 1, lid: 0 },
  relief: { bi: .7, bo: -.1, by: .1, lid: .66, low: .12, mw: .75, mo: .2, mc: .5, wr: .2 },
  crampSmile: { bi: 1.1, bo: -.2, by: .1, lid: .2, low: .14, er: 1, mw: 1.08, mo: .4, mc: .85, mt: 1, wr: 1, tw: .25 },
  wantCry: { bi: 1.35, bo: -.5, by: .1, lid: .12, low: .22, er: 1.05, mw: .85, mo: .07, mc: -.9, wr: 1, wet: 1 },
  shock: { bi: .6, bo: .5, by: .65, er: 1.28, mw: .6, mo: .95, mc: -.35, wr: 1, lid: 0 },
  greedy: { bi: -.1, bo: .25, by: .15, lid: .2, low: .3, er: 1.05, mw: 1.15, mo: .22, mc: 1.15, mt: .85, wr: 0 },
  torn: { bi: 1.2, bo: -.35, by: 0, lid: .05, low: .28, er: 1.05, mw: .95, mo: .42, mc: -.8, mt: 1, wr: 1, tw: -.4 },
  panic: { bi: 1, bo: .15, by: .5, er: 1.22, mw: .8, mo: 1.15, mc: -.3, wr: 1, lid: 0 },
  eyesShut: { bi: .9, bo: -.1, by: 0, lid: 1, low: .1, mw: .65, mo: 0, mc: -.3, press: .4, wr: .5 },
  proud: { bi: -.35, bo: .3, by: .3, lid: .42, low: .12, mw: .95, mo: 0, mc: 1, wr: 0, tw: .3 },
};
const exOf = (T, e) => ({ ...T.neutral, ...(typeof e === "string" ? T[e] ?? (() => { throw new Error(`no expr "${e}" (have ${Object.keys(T).join(", ")})`); })() : e ?? {}) });
export function expression(T, o) { if (!o.mix) return exOf(T, o.expr ?? "neutral"); const a = exOf(T, o.mix.from), b = exOf(T, o.mix.to), u = ease(o.mix.u), q = {}; for (const k in T.neutral) q[k] = lerp(a[k], b[k], u); return q; }
// one eye: white, iris, lids. side -1 | 1 = towards which way the nose is from this eye
function eye(R, C, e) {
  const { x, y, rx, ry, X, look, toNose } = e, w = R.w, lid = clamp(Math.max(X.lid, e.blink)), N = 14, cl = lid > .93;
  const top = lerp(-ry * 1.0, ry * .62, lid), bot = lerp(ry, ry * .3, X.low), sl = (X.bi - .2) * .1 * toNose, P = [];
  for (let i = 0; i < N; i++) { const a = i / N * TAU, px = Math.cos(a), py = Math.sin(a) * ry; const ty = top - px * sl * rx * 4 * lid + px * px * ry * .16 * lid * 2, by = bot + px * px * ry * -.12 * X.low; P.push([x + px * rx, y + (py < 0 ? Math.max(py, Math.min(ty, by - .002)) : Math.min(py, by))]); }
  if (cl) { const m = y + ry * .5; return line(R, [[x - rx, m - ry * .22], [x - rx * .5, m + ry * .06], [x, m + ry * .14], [x + rx * .5, m + ry * .06], [x + rx, m - ry * .22]], .95) + line(R, [[x - rx * .6, m + ry * .5], [x, m + ry * .62], [x + rx * .6, m + ry * .5]], .35, C.skinS, .8); }
  const ir = .034 * (e.er2 ?? 1), lx = clamp(look[0] + X.ex + X.cross * toNose * .95, -1, 1), ly = clamp(look[1] + X.ey + X.cross * .8, -1, 1), cx = x + lx * Math.max(0, rx - ir * .9) * .95, cy = y + ly * (ry - ir * .9) * .95, sq = clamp(rx / .07, .3, 1);
  const el = (cx, cy, a, b, c) => { const p = R.T([cx, cy]); return `<path d="${path([0, 1, 2, 3, 4, 5, 6].map((i) => { const q = i / 7 * TAU + .3, j = 1 + (i % 2 ? .04 : -.03); return R.T([cx + Math.cos(q) * a * j, cy + Math.sin(q) * b * j]); }))}" fill="${c}"/>`; };
  let s = form(R, P, E.white, { shade: mix(E.white, C.skinS, .35), q: .022, w: w * .78, inside: el(cx, cy, ir * sq * 1.12, ir * 1.12, E.ink) + el(cx, cy, ir * sq, ir, mix(E.iris, "#8a4a28", .35)) + el(cx, cy + ir * .05, ir * .58 * sq, ir * .6, E.pupil) + el(cx - ir * .3, cy - ir * .38, ir * .26, ir * .26, E.glint) + (X.wet ? el(x - toNose * rx * .3, y + ry * .86, rx * .8, ry * .2 * X.wet, mix(E.white, "#bfe0ff", .6)) : "") });
  const i0 = P.filter((p) => p[1] <= y + (lid > .5 ? ry * .5 : .001)).sort((a, b) => a[0] - b[0]); if (i0.length > 2) s += line(R, i0, .9 + .3 * lid);
  if (lid > .1) s += line(R, [[x - rx * 1.02, y - ry * .35], [x - rx * .5, y - ry * .95], [x, y - ry * 1.08], [x + rx * .5, y - ry * .95], [x + rx * 1.02, y - ry * .35]], .4, mix(C.skinS, E.ink, .3), .9);
  s += line(R, [[x - rx * .75, y + ry * 1.28], [x, y + ry * 1.5], [x + rx * .75, y + ry * 1.3]], .4, mix(C.skinS, E.ink, .15), .85);
  return s;
}
function browLine(R, x, y, rx, ry, X, toNose, col = E.ink, th = 1) {
  const u = X.by * .055, i = [x + toNose * rx * .78, y - ry * 1.32 - X.bi * .062 - u], o = [x - toNose * rx * 1.22, y - ry * 1.12 - X.bo * .05 - u], m = [x - toNose * rx * .28, y - ry * 1.55 - (X.bi * .4 + X.bo * .5) * .05 - u];
  return fillP(R, tube(sample([i, mid(i, m, .5), m, mid(m, o, .55), o], 3), (v) => th * (v < .55 ? lerp(.009, .024, ease(v / .55)) : lerp(.024, .004, ease((v - .55) / .45))), 0, 0), col);
}
function mouthShape(R, C, m) {   // x y half width hw, X
  const { x, y, hw, X, talk } = m, h = .16 * Math.max(X.mo * (X.mt > .5 ? 1 : 1 - talk * .3), talk * .55), c = X.mc * .042, t = X.tw * .02, r = m.rim ?? 1;
  const L = [x - hw, y - c - t], Rr = [x + hw * r, y - c + t], up = [[x - hw * .55, y - c * .1 - h * .42 - t * .5], [x + hw * .05 * r, y + c * .35 - h * .52], [x + hw * .6 * r, y - c * .1 - h * .42 + t * .5]], lo = [[x + hw * .62 * r, y + c * .5 + h * .4 + t * .4], [x + hw * .05 * r, y + c * .75 + h * .55], [x - hw * .58, y + c * .5 + h * .4 - t * .4]];
  if (h < .012) { const g = mid(up[1], lo[1]); let s = line(R, [L, mid(up[0], lo[2]), g, mid(up[2], lo[0]), Rr], .95); if (X.press) s += line(R, [[x - hw * .7, y + .032], [x, y + .04], [x + hw * .7 * r, y + .032]], .4, mix(C.skinS, E.ink, .2), X.press) + line(R, [[x - hw * .7, y - .03], [x, y - .036], [x + hw * .7 * r, y - .03]], .35, mix(C.skinS, E.ink, .2), X.press); return s + line(R, [[L[0] - .012, L[1] - .014], L, [L[0] - .004, L[1] + .018]], .4, mix(C.skinS, E.ink, .3)) + line(R, [[x - hw * .3, y + .055], [x, y + .062], [x + hw * .3, y + .055]], .4, C.skinS); }
  const P = [[...L, 1], ...up, [...Rr, 1], ...lo], mt = X.mt, th = mt > .5 ? 1.2 : .3; let ins = "";
  const band = (a, b) => [L, ...up, Rr].map((p) => [p[0], p[1] - .02]).concat([Rr, ...up.slice().reverse(), L].map((p, i) => { const q = [Rr, ...lo, L][i]; return [lerp(p[0], q[0], b), lerp(p[1], q[1], b) + (b < 1 ? .004 : .02)]; }));
  if (mt > .02) { ins += fillP(R, band(0, th), C.tooth); for (let i = 1; i < 7; i++) { const v = i / 7, X0 = lerp(L[0], Rr[0], v), bow = Math.sin(v * Math.PI); ins += line(R, [[X0, y - c - h * .6 * bow - .01], [X0 + .002, y + c * bow * .6], [X0, y + h * .7 * bow + c + .01]], .32, mix(C.tooth, E.ink, .6)); } ins += line(R, [L, mid(up[0], lo[2]), mid(up[1], lo[1]), mid(up[2], lo[0]), Rr], .45, mix(C.tooth, E.ink, .7)); }
  else { ins += fillP(R, [[x - hw * .8, y + h * .5 + c * .5], [x - hw * .3, y + h * .1 + c * .5], [x + hw * .3 * r, y + h * .08 + c * .5], [x + hw * .8 * r, y + h * .5 + c * .5], [x, y + h * 1.1]], C.tongue); if (h > .05) ins += fillP(R, band(0, .16), C.tooth); }
  return form(R, P, C.throat, { w: R.w * .8, inside: ins }) + line(R, [[x - hw * .4, y + c + h * .62 + .025], [x, y + c + h * .68 + .032], [x + hw * .4 * r, y + c + h * .62 + .025]], .4, mix(C.skinS, E.ink, .15), .8);
}
function drop(R, x, y, z, op = 1) {   // a hanging drop, its top at x, y
  const L = [[0, 0, 1], [.015, .05], [.034, .1], [.026, .138], [0, .15], [-.026, .138], [-.034, .1], [-.015, .05]].map((p) => [x + p[0] * z, y + p[1] * z, ...(p[2] ? [1] : [])]);
  return `<g opacity="${f1(op * 10) / 10}">` + form(R, L, M.sweat, { shade: mix(M.sweat, "#7fa8d8", .5), so: 1, q: .012 * z, w: R.w * .55, inside: line(R, [[x - .014 * z, y + .07 * z], [x - .018 * z, y + .095 * z], [x - .01 * z, y + .115 * z]], .4, E.glint) }) + `</g>`;
}
function bun(R, C, x, y, s, t, back = 0) {   // the SMALL folded topknot
  const j = Math.sin(TAU * t / 2.6) * .01, F = (L) => L.map((p) => [x + (p[0] + j * p[1] * -8) * s, y + p[1], ...(p[2] ? [1] : [])]);
  const sh = (L) => line(R, F(L), .5, C.sheen);
  return form(R, F([[-.02, .0], [-.1, .02], [-.19, .055, 1], [-.165, .09], [-.2, .125, 1], [-.12, .115], [-.03, .085]]), C.hair, { inside: sh([[-.05, .05], [-.11, .06], [-.16, .08]]) }) + form(R, F([[-.03, .07], [-.075, .01], [-.085, -.06], [-.045, -.125], [.03, -.135], [.085, -.085], [.08, -.01], [.05, .07]]), C.hair, { inside: sh([[-.04, .0], [-.045, -.05], [-.01, -.1]]) + sh([[.01, .02], [.02, -.04], [.045, -.08]]) }) + form(R, F([[-.055, .055], [.055, .045], [.065, .09], [-.05, .1]]), mix(C.collar, C.hair, .45), { w: R.w * .6 });
}
/** manHead(o): see the usage header */
export function manHead(o) {
  const yaw = clamp(((o.yaw ?? 0) + 540) % 360 - 180, -180, 180), dir = yaw < 0 ? -1 : 1, a = Math.abs(yaw), t = o.t ?? 0, sp = Math.sin((o.pitch ?? 0) * D), roll = (o.roll ?? 0) + (o.still ? 0 : .7 * Math.sin(TAU * t / 5.3 + (o.seed ?? 1)));
  const R = rig({ x: o.x, y: o.y, k: o.k, flip: dir < 0, rot: roll, light: o.light, rim: o.rim, dark: o.dark, t }), C = R.C, X = expression(MAN_EXPR, o), look = [(o.look?.[0] ?? 0) * dir, o.look?.[1] ?? 0], talk = clamp(o.talk ?? 0), bl = o.blink ?? blinkAt(t, o.seed ?? 1);
  logHead({ owner: o.owner ?? "man", head: [o.x, o.y], rot: roll, headH: o.k, headW: .62 * o.k, jaw: R.T([-.06, .3]).slice(0, 2), neckTop: R.T([-.06, .3]).slice(0, 2), neckBase: R.T([-.06, .6]).slice(0, 2), k: 1, view: a < 60 ? "front" : a < 115 ? "side" : "back", hidden: true });
  const scr = (p) => { const q = R.T(p); return { x: q[0], y: q[1] }; };
  const ear = (x, y, s, far) => { const F = (L) => L.map((p) => [x + p[0] * s, y + p[1]]); return form(R, F([[.045, -.09], [-.01, -.125], [-.07, -.105], [-.095, -.04], [-.08, .035], [-.035, .1], [.02, .115], [.06, .07], [.06, 0]]), far ? mix(C.skin, C.skinS, .5) : C.skin, { shade: C.skinS, q: .03, inside: line(R, F([[.02, -.065], [-.03, -.075], [-.055, -.03], [-.035, .02], [-.005, .045]]), .5, mix(C.skinS, E.ink, .35)) + line(R, F([[-.02, -.02], [.01, -.005], [.0, .03]]), .4, mix(C.skinS, E.ink, .3)) }); };
  if (a > 112) {   // ---------- from behind
    const s = Math.sin(a * D), F = (L, q = 0) => L.map((p) => [p[0] + q * s, p[1], ...(p[2] ? [1] : [])]);
    let v = form(R, F([[.0, -.3], [.2, -.3], [.262, -.1], [.265, .1], [.25, .24], [.215, .4], [.12, .46], [0, .4], [-.1, .2]], .1 * s), C.skin, { shade: C.skinS });
    v += ear(-.285 + .06 * s, .04 + .03 * s, 1 - .3 * s, 1);
    v += form(R, F([[0, -.5], [.19, -.44], [.285, -.27], [.3, -.03], [.25, .17], [.155, .31], [0, .345], [-.155, .31], [-.25, .17], [-.3, -.03], [-.285, -.27], [-.19, -.44]], -.09), C.hair, { shade: C.hairS, inside: [-.17, -.06, .07, .18].map((x) => line(R, F([[x * 1.25, .22], [x * 1.15, .02], [x * .6, -.17]], -.09), .6, C.sheen, .8)).join("") });
    v += form(R, F([[0, -.503], [.14, -.468], [.205, -.38], [.17, -.29], [.06, -.245], [-.06, -.245], [-.17, -.29], [-.205, -.38], [-.14, -.468]], -.0), C.skin, { shade: C.skinS, w: R.w * .8 }) + bun(R, C, -.03 * s, -.29, 1, t, 1);
    v += `<g transform="translate(${f1((.2 * s) * R.k * dir * 0)} 0)">${s > .25 ? ear(.17, .07, 1.0) : ear(.285, .04, -1)}</g>`;
    return { back: "", front: v, at: { crown: scr([0, -.5]), nose: scr([.3 * s, .12]), mouth: scr([.25 * s, .3]), neck: scr([0, .33]), brow: scr([0, -.3]), eyeL: scr([-.1, -.04]), eyeR: scr([.1, -.04]) } };
  }
  const F = keyed(FACE, a), HB = keyed(HBACK, a), HS = keyed(HSIDE, a), NS = keyed(NOSE, a), q = keyed(FEAT, a), fr = clamp(1 - a / 38), er = X.er;
  // pitch: the features slide, the jaw narrows (looking down) or the brow does
  const dn = (y) => y + sp * (y < -.2 ? .1 : y < .1 ? .16 : .2 * (1 - clamp((y - .33) / .2) * .8)), PF = F.map(([x, y], i) => { const low = clamp((y - .05) / .45), pf = X.puff * (i === 7 || i === 13 ? .055 : i === 8 || i === 12 ? .04 : 0); return [x * (1 - Math.max(0, sp) * .28 * low) + (i <= 9 ? 1 : -1) * pf * (a > 30 && i > 9 ? .7 : 1), y + (y > .3 ? 0 : 0)]; });
  const S = (P, z = .1) => P.map((p) => [p[0], p[1] + sp * z * clamp((p[1] + .5) * 4), ...(p[2] ? [1] : [])]);
  let back = "", v = "";
  const bx = a < 38 ? lerp(-.02, -.29, a / 38) : lerp(-.29, -.33, (a - 38) / 50), by = a < 38 ? lerp(-.51, -.455, ease(a / 38)) : -.45;
  back += bun(R, C, bx, by, 1, t);
  back += form(R, S(HB), C.hair, { shade: C.hairS, inside: [0, 1, 2].map((i) => line(R, [[lerp(-.2, -.36 + i * .06, clamp(a / 38)), -.24], [lerp(-.27, -.42 + i * .07, clamp(a / 38)), -.06], [lerp(-.26, -.35 + i * .06, clamp(a / 38)), .14]], .7, C.sheen, .85)).join("") });
  const ey = -sp * .2; if (a < 24) v += ear(lerp(.28, .2, a / 24), .045 + ey, -1);
  // the face
  const P7 = PF[7], P13 = PF[13], mk = E.ink, soft = mix(C.skinS, E.ink, .22); let ins = "";
  ins += fillP(R, [[-.24, -.5], [-.05, -.42], [.02, -.3], [-.05, -.18], [-.2, -.05], [-.26, .1], [-.4, .1], [-.4, -.5]], C.skinS, .22);
  if (X.puff < .9) { const h = 1 - X.puff, x0 = q[0] - q[2] * .35, y0 = dn(q[1]) + .15; ins += `<g opacity="${f1(h * 10) / 10}">` + fillP(R, [[x0 - .1, y0 - .02], [x0 + .0, y0 + .03], [x0 + .05, y0 + .12], [x0 + .04, y0 + .2], [x0 - .01, y0 + .17], [x0 - .06, y0 + .09]], C.skinS, .55) + line(R, [[x0 - .085, y0 - .015], [x0 - .02, y0 + .02], [x0 + .035, y0 + .085]], .5, soft) + (a < 25 ? fillP(R, [[.23, y0 - .02], [.13, y0 + .03], [.09, y0 + .12], [.1, y0 + .2], [.16, y0 + .16], [.21, y0 + .08]], C.skinS, .45 * fr) + line(R, [[.2, y0 - .015], [.135, y0 + .02], [.085, y0 + .085]], .5, soft, fr) : "") + `</g>`; }
  else ins += fillP(R, [[P13[0] + .03, .17], [P13[0] + .1, .15], [P13[0] + .13, .21], [P13[0] + .07, .26]], C.skinL, .35);
  // under the chin and the lip
  ins += fillP(R, [[q[8] - .16, .46], [q[8] - .05, .435], [q[8] + .06, .44], [q[8] + .16, .47], [q[8] + .1, .6], [q[8] - .14, .6]], C.skinS, .4);
  // stubble
  const my = Math.min(.425, dn(q[9])); let stb = ""; for (let i = 0; i < 34; i++) { const g = hash(i * 3.7 + 2), r = .55 + .75 * hash(i * 1.9 + 5), an = lerp(-.25, 3.4, g), x = q[8] + Math.cos(an) * .145 * r * (a > 30 && Math.cos(an) > 0 ? .75 : 1), y = my + .015 + Math.sin(an) * .115 * r; stb += line(R, [[x, y], [x + .004, y + .007], [x + .006, y + .015]], .42, mix(C.stubble, E.ink, .45), .85); }
  for (let i = 0; i < 10; i++) { const u = i / 9, x = q[8] + lerp(-.1, .09, u), y = my - .062 - X.mo * .06 - .02 * hash(i); stb += line(R, [[x, y], [x + .003, y + .013]].concat([[x + .004, y + .016]]), .38, mix(C.stubble, E.ink, .45), .75); }
  ins += stb;
  if (X.wr > .05) { const wx = lerp(0, .13, clamp(a / 38)) + (a > 38 ? (a - 38) / 50 * .02 : 0), wy = dn(-.24) - X.by * .03; ins += `<g opacity="${f1(Math.min(1, X.wr) * 10) / 10}">` + line(R, [[wx - .075, wy], [wx - .03, wy - .022], [wx + .02, wy - .008], [wx + .075, wy - .02]], .42, soft) + line(R, [[wx - .05, wy - .045], [wx, wy - .062], [wx + .055, wy - .055]], .38, soft) + line(R, [[wx - .018, wy + .045], [wx - .01, wy + .075], [wx - .016, wy + .1]], .4, soft) + line(R, [[wx + .03, wy + .045], [wx + .026, wy + .075], [wx + .034, wy + .1]], .4, soft) + `</g>`; }
  v += form(R, PF, C.skin, { shade: C.skinS, lit: C.skinL, lo: .5, q: .045, inside: ins });
  // side hair over the skin
  const hs = (L, m = 1) => { const P = S(L.map((p) => [p[0] * m, ...p.slice(1)])); return form(R, P, C.hair, { shade: C.hairS, inside: line(R, [mid(P[0], P[9], .5), mid(P[4], P[8], .55), mid(P[5], P[7], .6)], .7, C.sheen, .8) }); };
  if (a < 34) { const u = a / 34, Fr = HSIDE[0].map((p, i) => { const e = PF[i < 5 ? 4 : 5], tx = [.27, .285, .29, .3, .318, .325, .335, .335, .325, .29][i]; return [lerp(-p[0], tx, ease(u)), p[1], ...(p[2] ? [1] : [])]; }); v += form(R, S(Fr), C.hair, { shade: C.hairS }); }
  v += hs(HS) + ear(q[11], q[12] + ey, 1);
  // eyes, brows, nose, mouth
  const e1 = { x: q[0], y: dn(q[1]), rx: q[2] * er, ry: q[3] * er, toNose: 1 }, e2 = { x: q[4], y: dn(q[5]), rx: q[6] * lerp(1, er, .6), ry: q[7] * er, toNose: a > 60 ? 1 : -1 };
  if (a > 30) { const lim = .31; if (e2.x + e2.rx > lim) e2.rx = Math.max(.004, lim - e2.x); }
  if (e2.rx > .02) v += eye(R, C, { ...e2, X, look, blink: bl }) + browLine(R, e2.x, e2.y, Math.max(.03, e2.rx), e2.ry, X, -1);
  v += eye(R, C, { ...e1, X, look, blink: bl }) + browLine(R, e1.x, e1.y, e1.rx, e1.ry, X, 1);
  const n0 = NS.map((p) => [p[0], dn(p[1])]);
  v += fillP(R, [...n0, [n0[0][0] - .05, n0[0][1] + .1]].map((p, i) => p), C.skin) + fillP(R, [n0[5], n0[4], n0[3], [lerp(n0[3][0], n0[2][0], .5) - .02, n0[3][1] - .035], [n0[4][0] - .01, n0[4][1] - .03]], C.skinS, .6) + line(R, n0, .85, mix(C.skinS, E.ink, .8));
  if (fr > 0) v += line(R, [[-.048, dn(.0)], [-.04, dn(.08)], [-.062, dn(.155)], [-.05, dn(.19)]], .55, mix(C.skinS, E.ink, .55), fr);
  v += line(R, [[n0[5][0] - .012, n0[5][1] - .045], [n0[5][0] - .032, n0[5][1] - .015], [n0[5][0] - .008, n0[5][1] + .008]], .5, mix(C.skinS, E.ink, .5));
  v += mouthShape(R, C, { x: q[8], y: my, hw: q[10] * X.mw, X, talk, rim: a > 60 ? .7 : 1 });
  // sweat
  const sw = o.sweat ?? 0, SP = [[-.06, -.3], [-.105, -.2], [.1, -.33]]; for (let i = 0; i < 3; i++) { const g = clamp(sw - i); if (g > .02) { const u = ((t / (3.4 + i) + i * .37) % 1), fx = lerp(SP[i][0], SP[i][0] + .1, clamp(a / 38)); v += drop(R, fx, SP[i][1] + sp * .1 + u * .1 * (o.sweatRun ?? 1), .46 * g, Math.min(1, Math.sin(u * Math.PI) * 4)); } }
  const nt = [lerp(n0[4][0], n0[3][0], .6), Math.max(n0[4][1], n0[3][1]) + .004], nd = o.noseDrop ?? 0; let dropS = "";
  if (nd > .01) { const p = R.T(nt), G = rig({ x: p[0], y: p[1], k: o.k, rot: 5 * Math.sin(t * 17) * nd * nd, light: o.light, t }); dropS = drop(G, 0, -.012, .28 + .5 * nd); }
  return { back, front: v + dropS, at: { crown: scr([0, -.5]), nose: scr(nt), mouth: scr([q[8], my]), neck: scr([-.1 * clamp(a / 38), .33]), brow: scr([.05, -.27]), eyeL: scr([q[0], e1.y]), eyeR: scr([q[4], e2.y]) } };
}
// ===================================================================  THE BODY
const walkFoot = (p, s, lift = .32, back = false) => { p = ((p % 1) + 1) % 1; if (p < .5) return { x: lerp(s / 2, -s / 2, p * 2) * (back ? -1 : 1), y: 0, pitch: back ? 0 : 26 * ss(.36, .5, p), planted: true }; const u = (p - .5) * 2, e = ease(u); return { x: lerp(-s / 2, s / 2, e) * (back ? -1 : 1), y: -lift * Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 1.2, pitch: back ? 18 * Math.sin(Math.PI * u) : u < .75 ? lerp(26, 8, u / .75) : lerp(8, 0, (u - .75) * 4), planted: false }; };
export const STRIDE = { walk: 1.1, tiptoe: .85, bowBack: .7, sell: 1.2, run: 6.9 };   // walk poses move 2 * stride hh per cycle, the run 6.9 hh per cycle
export const manRoot = (pose, phase) => (pose === "run" ? STRIDE.run * phase : pose === "sell" ? 2 * STRIDE.sell * sellWalk(phase) : (pose === "bowBack" ? -2 : 2) * (STRIDE[pose] ?? STRIDE.walk) * phase);
const sellWalk = (p) => p - .85 * Math.sin(TAU * p) / TAU;
const RUN = [[0, 1.12, -.215, -8], [.18, -.12, -.215, 0], [.36, -1.36, -.46, 42], [.46, -1.72, -1.12, 72], [.58, -1.12, -1.72, 78], [.7, .12, -1.5, 48], [.82, 1.18, -1.02, 14], [.93, 1.32, -.48, -12], [1, 1.12, -.215, -8]];
function runFoot(p) { p = ((p % 1) + 1) % 1; if (p < .36) { const u = p / .36; return [lerp(1.12, -1.36, u), -.215 - .245 * ss(.6, 1, u), lerp(-8, 0, Math.min(1, u * 4)) + 42 * ss(.55, 1, u), 1]; } let i = 2; while (i < RUN.length - 2 && p > RUN[i + 1][0]) i++; const a = RUN[i], b = RUN[i + 1], pr = RUN[i - 1], nx = RUN[i + 2] ?? [1.18, -.12, -.215, 0], u = (p - a[0]) / (b[0] - a[0]), h = b[0] - a[0]; return [1, 2, 3].map((q) => { const m0 = (b[q] - pr[q]) / (b[0] - pr[0]) * h, m1 = (nx[q] - a[q]) / (nx[0] - a[0]) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[q] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[q] + (u3 - u2) * m1; }).concat(0); }
const armA = (S, up, flex, l) => { const E = [S[0] + Math.sin(up * D) * l[0], S[1] + Math.cos(up * D) * l[0]]; return [E[0] + Math.sin((up + flex) * D) * l[1], E[1] + Math.cos((up + flex) * D) * l[1]]; };
const keysAt = (K, u) => { let i = 0; while (i < K.length - 2 && u > K[i + 1].u) i++; const a = K[i], b = K[i + 1], v = ease((u - a.u) / (b.u - a.u)), q = {}; for (const k in a) q[k] = Array.isArray(a[k]) ? a[k].map((x, j) => lerp(x, b[k][j], v)) : lerp(a[k], b[k], v); return q; };
const KP = (ox, oy, U) => (L) => L.map((p) => [(p[0] - ox) / U, (p[1] - oy) / U, ...(p[2] ? [1] : [])]);

function neckAndHead(R, st, N, hd, o = {}) {
  const h = { yaw: (hd.yaw ?? 38) * R.f, pitch: hd.pitch ?? 0, roll: (hd.roll ?? 0) * R.f + R.r, expr: hd.expr ?? "neutral", look: [(hd.look?.[0] ?? 0) * R.f, hd.look?.[1] ?? 0], ...(st.head ?? {}) }, n = R.T(N), br = breath(st) * .008, a = Math.min(1, Math.abs(h.yaw) / 38) * Math.sign(h.yaw || 1);
  if (st.head?.roll !== undefined) h.roll = st.head.roll + R.r;
  const back = Math.abs(h.yaw) > 112, hx = back ? .02 * a : .1 * a, off = rot2([(hx + (st.head?.dx ?? 0)) * R.k, ((hd.up ?? -.45) + br + (st.head?.dy ?? 0)) * R.k], h.roll * (hd.pivot ?? .75)), c = [n[0] + off[0] + (hd.off?.[0] ?? 0) * R.k * R.f, n[1] + off[1] + (hd.off?.[1] ?? 0) * R.k];
  const H = manHead({ ...h, x: c[0], y: c[1], k: R.k, t: st.t ?? 0, seed: st.seed ?? 1, light: st.light, rim: st.rim, dark: st.dark, owner: st.owner ?? "man", sweat: st.sweat ?? st.head?.sweat ?? hd.sweat, noseDrop: st.noseDrop ?? st.head?.noseDrop });
  const jaw = add(c, rot2([-.1 * a * R.k, .27 * R.k], h.roll)), Cn = sample([[n[0] - .02 * R.k * R.f, n[1] + .16 * R.k], mid(n, jaw, .45), jaw], 4), s = R.C.skin;
  const neck = o.noNeck ? "" : form(R, tube(Cn, (u) => lerp(.17, .145, u) * R.k, 0, 0), s, { raw: true, shade: R.C.skinS, q: .04, inside: `<path d="${path([[jaw[0] - .3 * R.k, jaw[1] - .1 * R.k], [jaw[0] + .3 * R.k, jaw[1] - .1 * R.k], [jaw[0] + .22 * R.k, jaw[1] + .1 * R.k], [jaw[0] - .02 * R.k, jaw[1] + .19 * R.k], [jaw[0] - .24 * R.k, jaw[1] + .1 * R.k]])}" fill="${R.C.skinS}" opacity="0.8"/>` });
  return { H, neck, c, h };
}
// the V of the chest and the two lapels, lying on a trunk
function collar(R, T, view) {
  const C = R.C, { Q } = T, ub = T.ub, cb = mix(C.jacket, C.jacketL, .45), band = (L, w = .08) => form(R, tube(sample(L, 4), () => w, 0, 0), cb, { shade: C.jacketD, q: .025, w: R.w * .8 });
  if (view === "back") return band([Q(0, -1.15), add(Q(.02, 0), [0, .03]), Q(0, 1.15)], .075);
  const V = view === "front" ? [Q(-0, -1), Q(0, 0), Q(0, 1), Q(.16, .5), Q(.36, 0), Q(.16, -.5)] : view === "side" ? [Q(0, -.2), Q(0, 1), Q(.12, .98), Q(.26, .82), Q(.1, .3)] : [Q(0, -.6), Q(0, 1), Q(.13, .86), Q(.35, .42), Q(.16, -.1)];
  const sk = fillP(R, V, C.skin) + fillP(R, [V[0], V[1], mid(V[1], V[4], .45), mid(V[0], V[4], .5)], C.skinS, .7);
  if (view === "front") return sk + band([Q(0, 1.05), Q(.12, .62), Q(.3, .1), Q(.44, -.2), Q(ub - .02, -.45)]) + band([Q(0, -1.05), Q(.12, -.62), Q(.3, -.1), Q(.44, .2), Q(ub - .02, .45)]);
  if (view === "side") return sk + band([Q(0, .1), Q(.08, .55), Q(.24, .8), Q(.42, .78), Q(ub - .02, .72)], .07);
  return sk + band([Q(0, 1.02), Q(.1, .96), Q(.24, .74), Q(.4, .4), Q(.52, .2)]) + band([Q(-.01, -.85), Q(.09, -.32), Q(.24, .16), Q(.42, .44), Q(ub - .02, .5)]);
}
function beltOn(R, T, view, st) {
  const { Q } = T, u = T.ub, sw = (st.sway ?? 0) + .035 * Math.sin(TAU * (st.t ?? 0) / 2.9), r = (d) => rope(R, [Q(u + d, -1.03), add(Q(u + d, -.5), [0, .02]), add(Q(u + d, .1), [0, .035]), add(Q(u + d, .6), [0, .02]), Q(u + d, 1.03)], .08);
  return r(-.018) + r(.02) + (view === "back" ? "" : knot(R, Q(u + .005, view === "front" ? .1 : view === "side" ? .62 : .42), sw, .45));
}
function trunkSvg(R, T, view, st, o = {}) {
  const C = R.C, { Q } = T, ub = T.ub, dk = mix(C.jacketD, E.ink, .45), fold = (L, w = .55) => line(R, L.map((p) => Q(...p)), w, dk, .85), P = o.patches ?? (view === "back" ? [[.35, .35, .36, .4, 8, "patchY"], [.93, -.4, .3, .22, -6, "patchR"]] : [[.92, -.35, .3, .26, 6, "patchY"]]);
  const lines = (view === "back" ? fold([[.12, 0], [.3, .03], [.5, -.02]]) : fold([[.22, -.62], [.34, -.46], [.45, -.42]])) + fold([[ub - .03, -.7], [ub - .14, -.55], [ub - .2, -.3]]) + fold([[ub - .03, .75], [ub - .12, .68], [ub - .2, .5]]) + fold([[ub + .05, -.6], [.9, -.72], [1.02, -.75]]) + fold([[ub + .05, .15], [.92, .2], [1.03, .3]]);
  return form(R, T.pts, C.jacket, { shade: C.jacketD, lit: C.jacketL, tex: R.tex, q: .08, inside: fillP(R, [Q(ub, -1.1), Q(ub, 1.1), Q(ub + .07, 1.1), Q(ub + .05, 0), Q(ub + .07, -1.1)], C.jacketD, .55) + lines }) + P.map(([u, v, w, h, an, c], i) => patch(R, Q(u, v), w, h, T.dir(u) + an, C[c], i + 11)).join("");
}
// everything of one figure in order. g: { view, N, H, bow, tail, tw, z, S (own shoulders), legs, near, far, head, body(R, warp) (typed body instead of trunk), top }
function build(R, st, g) {
  const C = R.C; R.tex = weave(R, C.jacketL, C.jacketD, g.N, 0, 3); R.wp = weave(R, mix(C.pants, C.jacketL, .5), C.pantsD, g.H ?? [0, 0], 0, 5);
  const v = g.view ?? "q", b = breath(st), T = g.body ? null : trunk(v, [g.N[0], g.N[1] - .012 * b], g.H, { bow: g.bow, tail: g.tail, tw: g.tw, z: (g.z ?? 1) * (1 + .012 * b) }), sho = { near: g.S?.near ?? (v === "side" ? T.Q(.17, -.1) : v === "q" ? T.Q(.17, -.52) : T.Q(.165, -.68)), far: g.S?.far ?? (v === "side" ? T.Q(.17, .05) : v === "q" ? T.Q(.18, .5) : T.Q(.165, .68)) }, sym = v === "front" || v === "back";
  g.clip = uid("t"); const A = {}; for (const n of ["near", "far"]) {
    const d = g[n]; if (!d || st[n]?.hide) continue; const o = { ...d, ...(st[n] ?? {}) }, scr = st[n]?.to ?? ((n === "near") === (R.f > 0) ? st.handL : st.handR); if (scr) { o.grip = R.inv(scr); delete o.W; if (st[n]?.ang === undefined && !d.keepAng) delete o.ang; }
    const Sd = o.S ?? sho[n]; A[n] = arm(R, { bend: sym && n === "far" ? -1 : 1, side: sym && n === "far" ? -1 : 1, tex: R.tex, owner: `${st.owner ?? "man"}.${(n === "near") === (R.f > 0) ? "L" : "R"}`, patches: n === "near" ? [[.24, 0, .33, .34, C.patchY, 4], [.76, .12, .3, .3, C.patchR, -5]] : [[.72, .1, .26, .24, C.patchR, 6]], max: 1.12, clip: g.clip, ...o, S: [Sd[0], Sd[1] - .02 * b] });
  }
  const { H, neck, c, h } = neckAndHead(R, st, g.N, g.head ?? {}, { noNeck: g.noNeck });
  const legs = (g.legs ?? []).map((l, i) => leg(R, { ...l, far: i === 0 && v !== "front", owner: `${st.owner ?? "man"}.${(i === 1) === (R.f > 0) ? "L" : "R"}`, pelvis: g.H })).join("");
  const body = g.body ? g.body(R, C) : { svg: trunkSvg(R, T, v, st, g), collar: collar(R, T, v), belt: g.noBelt ? "" : beltOn(R, T, v, st) }, near = A.near?.sleeve ?? "", far = A.far?.sleeve ?? "", farBack = !sym && !g.farFront && g.top !== "near", sideBack = Math.abs(h.yaw) > 112;
  const parts = { legs, trunk: body.svg + (body.belt ?? ""), neck: neck + (body.collar ?? ""), head: H.back + H.front, nearArm: near, farArm: far, nearHand: A.near?.hand ?? "", farHand: A.far?.hand ?? "" };
  const cp = body.outline ?? T?.pts; if (cp) R.defs += `<clipPath id="${g.clip}"><path d="${path(R.P(cp))}"/></clipPath>`;
  const front = `<defs>${R.defs}</defs>` + (body.under ?? "") + (g.legsOver ? "" : legs) + body.svg + (g.beltOver ? "" : body.belt ?? "") + (g.legsOver ? legs : "") + (farBack || g.top === true ? "" : far) + (sideBack ? "" : H.back) + neck + (body.collar ?? "") + (g.top ? "" : near) + (body.over ?? "") + H.front;
  const P2 = (p) => { const q = R.T(p); return [q[0], q[1]]; }, nh = A.near && P2(A.near.grip), fh = A.far && P2(A.far.grip), fl = R.f < 0, Qs = T ? (u, vv) => P2(T.Q(u, vv)) : null;
  return { back: farBack && g.top !== true ? far : "", front, hands: (g.top === true ? far + (A.far?.hand ?? "") + near : (A.far?.hand ?? "") + (g.top ? near : "")) + (A.near?.hand ?? ""), parts,
    at: { ...H.at, neck: P2(g.N), head: { x: c[0], y: c[1], k: R.k, yaw: h.yaw, roll: h.roll }, handL: fl ? fh : nh, handR: fl ? nh : fh, near: nh, far: fh, wrist: { near: A.near && P2(A.near.wrist), far: A.far && P2(A.far.wrist) }, dir: { near: A.near?.ang, far: A.far?.ang }, fore: { near: A.near && ((u) => P2(A.near.foreAt(u))), far: A.far && ((u) => P2(A.far.foreAt(u))) }, miss: { near: (A.near?.miss ?? 0) * R.k, far: (A.far?.miss ?? 0) * R.k }, waist: T ? Qs(T.ub, .5) : P2(g.waist ?? [0, 0]), pouch: T ? Qs(T.ub + .05, .75) : P2(g.waist ?? [0, 0]), shoulder: { near: P2(sho.near), far: P2(sho.far) }, back: T ? Qs(.35, -.95) : P2(g.N), lap: P2(g.lap ?? g.H ?? [0, 0]), foot: P2(g.foot ?? [0, 0]) } };
}
const warpLean = (hip, h, deg) => (p) => { const a = deg * ss(0, 1, (hip[1] - p[1]) / h); if (!a) return p; const q = rot2([p[0] - hip[0], p[1] - hip[1]], a); return [q[0] + hip[0], q[1] + hip[1], ...(p[2] ? [1] : [])]; };

// ---------- the two kneeling bodies, typed off key-I2 (A: bowl) and key-I6 (B: coins)
function kneelA(st) {
  const K = KP(150, 1312, 205), W = warpLean([-.2, -1.05], 1.6, st.lean ?? 0), k = (L) => K(L).map(W), k1 = (x, y) => k([[x, y]])[0], b = breath(st) * .012, ch = (L) => k(L).map((p) => [p[0] * (1 + b * .4), p[1] - b * clamp((-1 - p[1]) * 1.2), ...(p[2] ? [1] : [])]);
  const body = (R, C) => {
    const thF = form(R, K([[215, 1130], [262, 1140], [305, 1165], [333, 1205], [336, 1238], [318, 1262], [292, 1272], [250, 1262], [200, 1200]]), mix(C.pants, C.pantsD, .55), { shade: C.pantsD, tex: R.wp, lit: mix(C.pants, C.jacketL, .4), lo: .3 });
    const sh = form(R, K([[85, 1290], [140, 1284], [210, 1290], [285, 1282], [292, 1300], [270, 1312], [180, 1314], [95, 1313]]), C.skin, { shade: C.skinS });
    const th = form(R, K([[92, 1235], [140, 1205], [195, 1180], [245, 1174], [288, 1188], [308, 1222], [306, 1262], [286, 1292], [250, 1301], [195, 1290], [140, 1278], [100, 1268]]), C.pants, { shade: C.pantsD, tex: R.wp, lit: mix(C.pants, C.jacketL, .4), lo: .4, inside: line(R, K([[170, 1240], [215, 1236], [262, 1243]]), .7) + line(R, K([[232, 1296], [262, 1284], [280, 1260]]), .6) });
    const ft = form(R, K([[118, 1254], [98, 1243], [78, 1238], [60, 1241], [48, 1258], [36, 1282 - 3 * (st.toe ?? 0)], [20 - 3 * (st.toe ?? 0), 1296 - 11 * (st.toe ?? 0)], [13 - 2 * (st.toe ?? 0), 1312 - 17 * (st.toe ?? 0)], [23, 1327 - 9 * (st.toe ?? 0)], [44, 1332], [72, 1333], [86, 1324], [86, 1304], [94, 1284], [110, 1268]]), C.skin, { shade: C.skinS, inside: line(R, K([[62, 1331], [61, 1318], [66, 1309]]), .6, mix(C.skinS, E.ink, .4)) + line(R, K([[41, 1330], [40, 1319], [44, 1311]]), .45, C.skinS) });
    const jk = ch([[152, 848], [118, 856], [78, 872], [48, 912], [26, 965], [10, 1015], [8, 1045], [18, 1068], [24, 1100], [14, 1140], [6, 1172, 1], [18, 1200], [38, 1228], [66, 1240], [96, 1236, 1], [140, 1206], [200, 1182], [264, 1173, 1], [240, 1146], [205, 1130], [180, 1112], [178, 1088], [198, 1045], [216, 995], [224, 945], [218, 905], [200, 868], [176, 850]]), dk = mix(C.jacketD, E.ink, .45);
    const cb = mix(C.jacket, C.jacketL, .45), sw = .03 * Math.sin(TAU * (st.t ?? 0) / 2.9);
    return { outline: jk, under: thF + sh + th + ft, svg: form(R, jk, C.jacket, { shade: C.jacketD, lit: C.jacketL, tex: R.tex, q: .08, inside: fillP(R, ch([[20, 1100], [175, 1108], [190, 1130], [100, 1140], [15, 1128]]), C.jacketD, .5) + line(R, ch([[142, 905], [136, 950], [142, 1000]]), .6, dk) + line(R, ch([[60, 1150], [45, 1185], [50, 1225]]), .5, dk) }) + patch(R, k1(136, 1165), .3, .28, -24, C.patchY, 21),
      collar: fillP(R, ch([[172, 855], [215, 850], [222, 890], [200, 920], [186, 960], [176, 900]]), C.skin) + fillP(R, ch([[180, 850], [220, 850], [205, 880], [185, 905]]), C.skinS, .7) + form(R, tube(sample(ch([[222, 884], [216, 925], [196, 965], [184, 1000]]), 4), () => .06, 0, 0), cb, { shade: C.jacketD, w: R.w * .8, q: .02 }) + form(R, tube(sample(ch([[160, 846], [168, 885], [176, 945], [174, 1010], [168, 1085]]), 4), () => .078, 0, 0), cb, { shade: C.jacketD, w: R.w * .8, q: .025 }),
      belt: rope(R, ch([[20, 1090], [70, 1108], [130, 1110], [178, 1094]]), .08) + rope(R, ch([[22, 1106], [72, 1124], [132, 1126], [182, 1108]]), .08) + knot(R, k1(66, 1118), sw - .04, .5) };
  };
  const pt = (x, y) => ch([[x, y]])[0]; return { body, view: "q", N: pt(188, 862), S: { near: pt(98, 912), far: pt(196, 935) }, H: K([[100, 1130]])[0], waist: K([[150, 1110]])[0], lap: K([[230, 1165]])[0], foot: K([[45, 1330]])[0], pt };
}
function kneelB(st) {
  const K = KP(300, 1445, 215), W = warpLean([-.2, -.9], 1.3, st.lean ?? 0), b = breath(st) * .012, ch = (L) => K(L).map(W).map((p) => [p[0], p[1] - b * clamp((-.9 - p[1]) * 1.2), ...(p[2] ? [1] : [])]), k1 = (x, y) => ch([[x, y]])[0];
  const body = (R, C) => {
    const thF = form(R, K([[262, 1265], [320, 1256], [365, 1262], [410, 1282], [448, 1310], [470, 1350], [470, 1388], [450, 1412], [410, 1424], [360, 1420], [300, 1390]]), C.pants, { shade: C.pantsD, tex: R.wp, lit: mix(C.pants, C.jacketL, .4), lo: .4, inside: line(R, K([[458, 1345], [425, 1356], [398, 1380]]), .6) });
    const low = form(R, K([[196, 1345], [250, 1338], [310, 1348], [355, 1366], [380, 1392], [380, 1422], [358, 1445], [310, 1455], [250, 1458], [222, 1452], [212, 1436], [214, 1408], [190, 1385]]), mix(C.pants, C.pantsD, .3), { shade: C.pantsD, tex: R.wp, lit: mix(C.pants, C.jacketL, .4), lo: .35, inside: line(R, K([[222, 1402], [265, 1408], [312, 1400]]), .7) + line(R, K([[262, 1412], [290, 1424], [312, 1430]]), .5) });
    const ft = form(R, K([[222, 1405], [196, 1392], [180, 1374], [164, 1368], [150, 1384], [132, 1406], [112, 1426], [104, 1440], [114, 1449], [138, 1442], [168, 1434], [200, 1434], [218, 1440]]), C.skin, { shade: C.skinS, inside: line(R, K([[128, 1441], [138, 1431], [142, 1424]]), .55, mix(C.skinS, E.ink, .4)) });
    const jk = ch([[298, 1044], [274, 1056], [243, 1088], [216, 1128], [192, 1175], [172, 1215], [160, 1258], [162, 1292], [150, 1335], [154, 1362, 1], [190, 1362], [240, 1350], [290, 1336], [322, 1322, 1], [340, 1290], [362, 1262], [366, 1215], [396, 1165], [410, 1125], [396, 1095], [372, 1068], [346, 1046]]), dk = mix(C.jacketD, E.ink, .45), cb = mix(C.jacket, C.jacketL, .45);
    return { outline: jk, under: thF + ft + low, svg: form(R, jk, C.jacket, { shade: C.jacketD, lit: C.jacketL, tex: R.tex, q: .08, inside: fillP(R, ch([[270, 1265], [362, 1252], [362, 1280], [300, 1290], [268, 1285]]), C.jacketD, .5) + line(R, ch([[300, 1122], [292, 1160], [298, 1195]]), .6, dk) + line(R, ch([[392, 1130], [376, 1160], [360, 1185]]), .5, dk) }),
      collar: fillP(R, ch([[300, 1050], [360, 1050], [372, 1080], [345, 1150], [325, 1170], [318, 1100]]), C.skin) + fillP(R, ch([[308, 1048], [362, 1050], [345, 1085], [322, 1090]]), C.skinS, .7) + form(R, tube(sample(ch([[296, 1046], [324, 1082], [342, 1130], [352, 1180], [352, 1235]]), 4), () => .062, 0, 0), cb, { shade: C.jacketD, w: R.w * .8, q: .02 }) + form(R, tube(sample(ch([[368, 1064], [374, 1105], [350, 1160], [314, 1205], [282, 1248]]), 4), () => .075, 0, 0), cb, { shade: C.jacketD, w: R.w * .8, q: .025 }),
      belt: rope(R, ch([[272, 1258], [310, 1262], [364, 1246]]), .085) + rope(R, ch([[272, 1272], [312, 1276], [364, 1260]]), .085) + knot(R, k1(326, 1264), .03 * Math.sin(TAU * (st.t ?? 0) / 2.9), .24, .95) };
  };
  return { body, view: "q", N: k1(330, 1062), S: { near: k1(228, 1122), far: k1(388, 1120) }, H: K([[250, 1300]])[0], waist: k1(320, 1260), lap: K([[380, 1310]])[0], foot: K([[120, 1445]])[0], k1 };
}
// ---------- lying on the beam, typed off key-I1. x = under his head, y = the beam's top edge
function beamLie(R, st) {
  const K = KP(503, 315, 236.5), C = R.C, t = st.t ?? 0, b = breath(st), sk = clamp(st.sink ?? 0), up = ease(sk / .45), dn = ease((sk - .45) / .55), W = (p) => { const v = Math.exp(-((p[0] + .75) ** 2 + (p[1] + .35) ** 2) / .7); return [p[0] + .0 * v, p[1] - .022 * b * v, ...(p[2] ? [1] : [])]; }, k = (L) => K(L).map(W);
  R.tex = weave(R, C.jacketL, C.jacketD, [0, 0], 8, 3); R.wp = weave(R, mix(C.pants, C.jacketL, .5), C.pantsD, [0, 0], 8, 5); const dk = mix(C.jacketD, E.ink, .45), tw = Math.sin(TAU * t / 3.7) * (st.toes ?? 1) * 3;
  const ftp = (L, px, py, a) => { const q = K([[px, py]])[0]; return K(L).map((p) => { const r = add(q, rot2([p[0] - q[0], p[1] - q[1]], a)); return [r[0], r[1], ...(p[2] ? [1] : [])]; }); };
  let s = form(R, ftp([[125, 296], [100, 280], [82, 277], [62, 290], [44, 306], [26, 315], [20, 325], [36, 331], [62, 327], [88, 321], [122, 328]], 115, 305, -tw * .6), mix(C.skin, C.skinS, .3), { shade: C.skinS });
  s += form(R, ftp([[172, 252], [150, 247], [130, 243], [117, 229], [102, 222], [86, 229], [70, 247], [46, 262], [27, 284], [18, 297], [22, 308], [36, 311], [55, 301], [72, 286], [90, 276], [108, 278], [128, 291], [160, 285]], 145, 262, tw), C.skin, { shade: C.skinS, inside: line(R, K([[94, 252], [101, 245], [110, 248]]), .5, C.skinS) + line(R, K([[24, 299], [33, 297], [40, 291]]), .5, mix(C.skinS, E.ink, .4)) });
  s += form(R, k([[116, 312], [122, 285], [140, 262], [165, 222], [200, 200], [262, 215], [262, 348], [190, 349], [140, 346], [120, 332]]), C.pants, { shade: C.pantsD, tex: R.wp, lit: mix(C.pants, C.jacketL, .5), lo: .5, inside: line(R, k([[150, 314], [172, 292], [196, 280]]), .6) + line(R, k([[158, 252], [178, 240], [198, 238]]), .5) });
  const jk = k([[183, 344, 1], [187, 296], [194, 240], [207, 198, 1], [262, 187], [312, 190], [370, 199], [424, 214], [468, 236], [506, 262], [560, 250], [600, 262], [604, 330], [560, 366], [470, 372], [400, 360], [300, 346], [235, 338], [205, 346]]), clip = uid("t"); R.defs += `<clipPath id="${clip}"><path d="${path(R.P(jk))}"/></clipPath>`;
  s += form(R, jk, C.jacket, { shade: C.jacketD, lit: C.jacketL, tex: R.tex, q: .07, inside: fillP(R, k([[280, 180], [312, 200], [285, 260], [282, 350], [262, 345], [262, 270]]), C.jacketD, .5) + line(R, k([[322, 212], [350, 208], [398, 220]]), .4, dk, .6) });
  const bl = (dx) => rope(R, k([[304 + dx, 187], [286 + dx, 222], [276 + dx, 262], [270 + dx, 302]]), .068);
  s += bl(0) + bl(15) + patch(R, K([[226, 242]])[0], .26, .27, 9, C.patchY, 5) + knot(R, K([[258, 306]])[0], .02 * Math.sin(TAU * t / 2.9), .26, .85);
  // the far arm: round the box, or out to a target
  const farT = (R.f > 0 ? st.handR : st.handL) ?? st.far?.to, fS = K([[588, 287]])[0], fO = { S: fS, l: [.76, .5], bend: -1, side: -1, w0: .2, cover: 1.12, hand: "relax", size: 1, tex: R.tex, owner: `man.${R.f > 0 ? "R" : "L"}`, melt: .3, clip, droop: .1, patches: [], logSide: true, ...(st.far ?? {}) };
  const folded = () => { // the elbow lies on the beam, only the forearm turns round it: upper sleeve, forearm, hand, then its own short sleeve over the elbow
    const q = st.far, n = q.fore ?? .42, dv = rot2([1, 0], q.a ?? 180), at = (u) => add(q.E, [dv[0] * n * u, dv[1] * n * u]), w = at(1), ha = (q.a ?? 180) + (q.wr ?? 0), S0 = [fS[0] - .06, fS[1] + .02], um = add(mid(S0, q.E, .5), [.02, -.05]), own = `man.${R.f > 0 ? "R" : "L"}`, dk2 = mix(C.jacketD, E.ink, .45);
    const up = tube(sample([S0, um, q.E], 5), (u) => lerp(.23, .185, u), 1, 1), root = tube(sample([add(S0, [-.1, .0]), S0, mid(S0, um, .7)], 5), (u) => lerp(.17, .2, u), 1, 0), hd = hand(R, C, w, ha, { hand: "relax", size: 1, side: -1, dir: q.a ?? 180, ...q });
    const fs = form(R, tube(sample([at(.12), at(.6), w], 4), (u) => lerp(.115, .092, u), 0, 0), C.skin, { shade: C.skinS }), sl = tube(sample([at(-.1), at(.25), at(.56)], 5), (u) => lerp(.165, .15, u), 1, 0), nn = [-dv[1], dv[0]];
    const svg = form(R, up, C.jacket, { shade: C.jacketD, lit: C.jacketL, tex: R.tex, q: .07 }) + `<path d="${path(R.P(root))}" fill="${C.jacket}"/>` + fs + hd.svg + form(R, sl, C.jacket, { shade: C.jacketD, lit: C.jacketL, tex: R.tex, q: .06, inside: line(R, [add(at(.1), [nn[0] * .1, nn[1] * .1]), at(.2), add(at(.16), [-nn[0] * .08, -nn[1] * .08])], .6, dk2) + line(R, [add(at(.49), [nn[0] * .14, nn[1] * .14]), at(.515), add(at(.49), [-nn[0] * .14, -nn[1] * .14])], .55, dk2) });
    const L2 = (p) => R.T(p).slice(0, 2); logArm({ owner: own, shoulder: L2(fS), elbow: L2(q.E), wrist: L2(w), k: 1, headH: R.k, headW: .62 * R.k, handLen: .5 * R.k, sleeveW: .4 * R.k, cuff: L2(w), glove: L2(w), side: true, fore: .6 }); logHand({ owner: own, wrist: L2(w), tip: L2(hd.tip), grip: L2(hd.grip), pose: "open", k: 1, headH: R.k });
    return { sleeve: svg, hand: "", grip: hd.grip, wrist: w, miss: 0, ang: ha };
  };
  const far = st.far?.E ? folded() : arm(R, farT ? { ...fO, grip: R.inv(farT), ...((d) => ({ l: [d * .53, d * .53], bend: st.far?.bend ?? (R.inv(farT)[1] < fS[1] + .25 ? 1 : -1) }))(Math.max(.8, Math.hypot(...add(R.inv(farT), [-fS[0], -fS[1]])) - .2)), max: 1.1 } : { ...fO, W: K([[694, 352]])[0], ang: 172 });
  // the near arm: its own sleeve lies folded on the beam, the hand hangs over the edge
  const El = K([[318, 338]])[0], nT = (R.f > 0 ? st.handL : st.handR) ?? st.near?.to, nh = { hand: "relax", size: .96, side: 1, ang: 68, ...(st.near ?? {}) }; let Wn = K([[364, 354]])[0]; if (nT) { const o = rot2([.27, 0], nh.ang), g = R.inv(nT); Wn = [g[0] - o[0], g[1] - o[1]]; const d = [Wn[0] - El[0], Wn[1] - El[1]], l = Math.hypot(...d), m = Math.min(l, .72); Wn = [El[0] + d[0] / l * m, El[1] + d[1] / l * m]; }
  const nfo = form(R, tube(sample([El, mid(El, Wn, .5), Wn], 4), (u) => lerp(.13, .098, u), 1, 0), C.skin, { shade: C.skinS }), nHand = hand(R, C, Wn, nh.ang, { ...nh, dir: Math.atan2(Wn[1] - El[1], Wn[0] - El[0]) / D });
  const slv = form(R, k([[404, 232], [366, 240], [326, 260], [294, 282], [273, 302], [270, 330], [282, 360], [306, 387, 1], [322, 366], [342, 350], [372, 344], [405, 352], [440, 366], [474, 352], [482, 310], [470, 262], [440, 238]]), C.jacket, { shade: C.jacketD, lit: C.jacketL, tex: R.tex, q: .07, inside: line(R, k([[296, 341], [312, 330], [345, 330], [376, 336]]), .75, E.ink) + line(R, k([[424, 272], [427, 298], [412, 322]]), .5, dk) }) + `<path d="${path(R.P(k([[404, 226], [372, 234], [392, 262], [450, 300], [476, 330], [500, 300], [480, 248], [440, 226]])))}" fill="${C.jacket}"/><path d="${path(R.P(k([[404, 226], [372, 234], [392, 262], [450, 300], [476, 330], [500, 300], [480, 248], [440, 226]])))}" fill="url(#${R.tex})"/>` + line(R, k([[286, 288], [326, 262], [366, 244], [408, 234]]), .95, E.ink) + patch(R, K([[354, 297]])[0], .27, .27, 38, C.patchR, 8);
  const logs = (p) => R.T(p).slice(0, 2); logArm({ owner: `man.${R.f > 0 ? "L" : "R"}`, shoulder: logs(K([[440, 262]])[0]), elbow: logs(El), wrist: logs(Wn), k: 1, headH: R.k, headW: .62 * R.k, handLen: .5 * R.k, sleeveW: .4 * R.k, cuff: logs(Wn), glove: logs(Wn), side: true, fore: .6 }); logHand({ owner: `man.${R.f > 0 ? "L" : "R"}`, wrist: logs(Wn), tip: logs(nHand.tip), grip: logs(nHand.grip), pose: "open", k: 1, headH: R.k });
  // the head hangs over the edge; sink: up and back, then down behind the beam
  const hs = { ...st, head: { yaw: 0, pitch: 25, expr: "dread", ...(st.head ?? {}) } }; const N0 = [0, -.42 - .96 * up + 1.0 * dn], { H, neck, c, h } = neckAndHead(R, hs, N0, { up: .52 + .06 * up, off: [0, 0], pivot: .2 }, {});
  const headS = H.back + H.front, rise = up > .02 ? form(R, tube(sample([[.02, -.2], [0, N0[1] + .75 * .9]], 3), () => .15, 1, 1), C.skin, { shade: C.skinS }) : "";
  const P2 = (p) => R.T(p).slice(0, 2), nG = P2(nHand.grip), fG = P2(far.grip), fl = R.f < 0;
  return { back: sk > .45 ? headS : "", front: `<defs>${R.defs}</defs>` + s + far.sleeve + nfo + slv + (sk > .45 ? "" : rise + headS), hands: far.hand + nHand.svg, parts: { body: s, head: headS, farArm: far.sleeve, farHand: far.hand, nearArm: nfo + slv, nearHand: nHand.svg },
    at: { ...H.at, neck: P2(N0), head: { x: c[0], y: c[1], k: R.k, yaw: h.yaw, roll: h.roll }, handL: fl ? fG : nG, handR: fl ? nG : fG, near: nG, far: fG, box: P2(K([[676, 292]])[0]), waist: P2(K([[285, 280]])[0]), foot: P2(K([[60, 290]])[0]), shoulder: { near: P2(K([[440, 262]])[0]), far: P2(fS) }, miss: { near: 0, far: far.miss * R.k } } };
}
function lieFlat(R, st) {   // on his belly from the side: head at 0, body along the ground to +x
  const C = R.C, b = breath(st) * .018, P2 = (p) => R.T(p).slice(0, 2), dk = mix(C.jacketD, E.ink, .45), sh = (st.shake ?? .5) * .008 * Math.sin((st.t ?? 0) * 43); R.tex = weave(R, C.jacketL, C.jacketD, [0, 0], 4, 3); R.wp = weave(R, mix(C.pants, C.jacketL, .5), C.pantsD, [0, 0], 0, 5);
  const jk = [[-.12, -.06], [-.2, -.42], [.02, -.78], [.4, -.98 - b], [.85, -1.0 - b], [1.4, -.9 - b], [1.9, -.84 - b * .5], [2.3, -.9], [2.56, -.84, 1], [2.63, -.42], [2.58, -.03, 1], [1.9, 0], [1.0, .015], [.3, .02]], clip = uid("t"); R.defs += `<clipPath id="${clip}"><path d="${path(R.P(jk))}"/></clipPath>`;
  const ft = (x, y, p) => foot(R, C, [x, y], p), body = ft(5.28, -.26, 62) + form(R, [[2.3, -.8], [2.75, -.93], [3.1, -.84], [3.6, -.62], [4.4, -.5], [5.05, -.46, 1], [5.1, -.14, 1], [4.2, -.1], [2.6, -.1]], mix(C.pants, C.pantsD, .6), { shade: C.pantsD, tex: R.wp }) + ft(5.12, -.2, 70) + form(R, [[2.3, -.7], [2.8, -.76], [3.4, -.5], [4.2, -.38], [4.9, -.36, 1], [4.94, -.02, 1], [4.0, .0], [2.4, .0]], C.pants, { shade: C.pantsD, tex: R.wp, lit: mix(C.pants, C.jacketL, .5) });
  const jac = form(R, jk, C.jacket, { shade: C.jacketD, lit: C.jacketL, tex: R.tex, q: .09, inside: line(R, [[1.86, -.5], [1.6, -.42], [1.36, -.44]], .6, dk) + line(R, [[1.88, -.24], [1.56, -.16], [1.24, -.2]], .6, dk) + line(R, [[.98, -.86], [1.12, -.66], [1.1, -.42]], .6, dk) + line(R, [[2.14, -.6], [2.36, -.44], [2.5, -.2]], .5, dk) }) + patch(R, [1.42, -.62], .34, .32, 8, C.patchY, 4) + rope(R, [[1.96, -.86], [2.0, -.45], [1.97, 0]], .08) + rope(R, [[2.05, -.87], [2.09, -.45], [2.06, 0]], .08) + knot(R, [2.0, -.36], .03 * Math.sin(TAU * (st.t ?? 0) / 2.9), .3, .95);
  const F = (o) => arm(R, { tex: R.tex, clip, w0: .2, cover: 1.2, droop: .06, logSide: true, ...o }), fA = F({ S: [.12, -.4], W: [-.4, -.17], l: [.42, .66], bend: -1, hand: "relax", ang: 174, side: -1, patches: [], owner: `man.${R.f > 0 ? "L" : "R"}`, ...(st.far ?? {}) }), nA = F({ S: [.52, -.52], W: [-.1, -.075], l: [.5, .72], bend: -1, hand: "relax", ang: 180, side: -1, patches: [[.36, 0, .28, .28, C.patchR, 6]], melt: .34, owner: `man.${R.f > 0 ? "R" : "L"}`, ...(st.near ?? {}) });
  const h = { yaw: -14 * R.f, pitch: -10, roll: -9 * R.f, expr: "dread", look: [.1 * R.f, -.75], ...(st.head ?? {}) }, c = R.T([-.13 + sh + (h.dx ?? 0), -.6 - b * .4 + (h.dy ?? 0)]), H = manHead({ ...h, x: c[0], y: c[1], k: R.k, t: st.t ?? 0, light: st.light, rim: st.rim, dark: st.dark, sweat: st.sweat, noseDrop: st.noseDrop }), hS = H.back + H.front, cb = form(R, tube(sample([[-.2, -.5], [.1, -.32], [.3, -.42], [.36, -.7]], 4), () => .085, 0, 0), mix(C.jacket, C.jacketL, .45), { shade: C.jacketD, w: R.w * .8 }), n = P2(nA.grip), f = P2(fA.grip);
  return { back: "", front: `<defs>${R.defs}</defs>` + fA.sleeve + body + jac + cb + fA.hand + nA.sleeve + nA.hand + hS, hands: "", parts: { body: body + jac, head: hS, nearArm: nA.sleeve + nA.hand, farArm: fA.sleeve + fA.hand }, at: { ...H.at, neck: P2([.1, -.4]), head: { x: c[0], y: c[1], k: R.k }, handL: R.f > 0 ? n : f, handR: R.f > 0 ? f : n, near: n, far: f, waist: P2([2, -.5]), back: P2([1.2, -.95]), foot: P2([5.2, 0]) } };
}
// 24: from above, falling away on his back: soles and knees big near us, the face small beyond. box on the chest at at.box
function fallAway(R, st) {
  const C = R.C, t = st.t ?? 0, P2 = (p) => R.T(p).slice(0, 2), wv = (i) => .05 * Math.sin(TAU * t / .42 + i * 2.1); R.tex = weave(R, C.jacketL, C.jacketD, [0, 0], 0, 3); R.wp = weave(R, mix(C.pants, C.jacketL, .5), C.pantsD, [0, 0], 0, 5);
  const jk = [[-.44, -.62], [-.18, -.74], [0, -.7], [.18, -.74], [.44, -.62], [.6, -.3], [.64, .1], [.56, .5], [0, .6], [-.56, .5], [-.64, .1], [-.6, -.3]], clip = uid("t"), cb = mix(C.jacket, C.jacketL, .45); R.defs += `<clipPath id="${clip}"><path d="${path(R.P(jk))}"/></clipPath>`;
  const flap = [-1, 1].map((q) => form(R, [[q * .42, -.35], [q * .74, -.3 + wv(q)], [q * .92, .0 + wv(q + 1), 1], [q * .7, .2], [q * .45, .3]], C.jacketD, { shade: mix(C.jacketD, E.ink, .4) })).join("");
  const body = flap + form(R, jk, C.jacket, { shade: C.jacketD, lit: C.jacketL, tex: R.tex, q: .07 }) + fillP(R, [[-.17, -.72], [.17, -.72], [.02, -.22]], C.skin) + fillP(R, [[-.17, -.72], [.17, -.72], [.08, -.52], [-.08, -.52]], C.skinS, .75) + form(R, tube(sample([[.22, -.74], [.08, -.36], [-.1, .1]], 4), () => .06, 0, 0), cb, { shade: C.jacketD, w: R.w * .8 }) + form(R, tube(sample([[-.22, -.74], [-.06, -.34], [.14, .1]], 4), () => .06, 0, 0), cb, { shade: C.jacketD, w: R.w * .8 });
  const h = { yaw: 7 * R.f, pitch: -8, roll: -7 * R.f, expr: "shock", look: [0, -.2], ...(st.head ?? {}) }, hz = st.headK ?? .7, c = R.T([.01 + (h.dx ?? 0), -1.06 + (h.dy ?? 0)]), H = manHead({ ...h, roll: h.roll + R.r, x: c[0], y: c[1], k: R.k * hz, t, light: st.light, rim: st.rim, dark: st.dark, sweat: st.sweat });
  const A = (q, o, u) => arm(R, { S: [q * .45, -.36], bend: -q, side: q, l: [.5, .56], w0: .17, size: .82, droop: .08, cover: 1.15, tex: R.tex, clip, patches: [], melt: .3, logSide: true, owner: `man.${(q < 0) === (R.f > 0) ? "L" : "R"}`, ...o, ...(u ?? {}) }), a1 = A(1, { W: [.2, -.2], ang: 186 }, st.far), a2 = A(-1, { W: [-.18, .06], ang: -8 }, st.near);
  const leg1 = (q, z, dy, i) => {   // hip -> knee -> the sole, coming at us
    const K = [q * (.62 + wv(i) * .6), .32 + dy * .4], S = [q * .74 + wv(i), 1.0 + dy], a = q * 13 + wv(i + 1) * 90, F = (L) => L.map(([x, y, e]) => [...add(S, rot2([x * z * -q, y * z], a)), ...(e ? [1] : [])]), cr = mix(C.skinS, E.ink, .3);
    const tr = form(R, tube(sample([[q * .2, .5], [q * .42, .36], K, mid(K, S, .42)], 5), (u) => lerp(.23, .34, ease(u * 1.3)) * z, 1, 0), C.pants, { shade: C.pantsD, tex: R.wp, lit: mix(C.pants, C.jacketL, .5), lo: .5, q: .07, inside: line(R, [[K[0] - q * .16, K[1] + .16], [K[0], K[1] + .08], [K[0] + q * .18, K[1] + .15]], .8, E.ink, .8) }), calf = form(R, tube(sample([mid(K, S, .25), mid(K, S, .6), S], 4), () => .19 * z, 0, 0), mix(C.skin, C.skinS, .6), { shade: C.skinS });
    const sole = form(R, F([[-.13, .46], [.02, .52], [.16, .44], [.2, .24], [.17, .04], [.23, -.16], [.27, -.32], [.21, -.42], [.06, -.47], [-.035, -.44], [-.06, -.4, 1], [-.1, -.51], [-.2, -.53], [-.27, -.44], [-.25, -.26], [-.19, -.06], [-.17, .22]]), C.skin, { shade: C.skinS, q: .05, inside: fillP(R, F([[.02, .2], [.14, .12], [.13, -.08], [-.02, -.1], [-.08, .04]]), C.skinS, .5) + fillP(R, F([[-.08, .4], [.04, .43], [.1, .33], [.0, .27], [-.09, .31]]), C.skinL, .55) + fillP(R, F([[-.14, -.2], [.12, -.2], [.18, -.3], [0, -.34], [-.18, -.31]]), C.skinL, .5) + line(R, F([[-.2, -.34], [-.06, -.36], [.1, -.35], [.22, -.31]]), .6, cr, .8) + line(R, F([[-.1, .1], [-.04, .0], [.06, -.06]]), .55, cr, .7) });
    const px = (p) => P2(p); logLeg({ owner: `man.${(q < 0) === (R.f > 0) ? "L" : "R"}`, fig: "man", hip: px([q * .2, .5]), knee: px(K), ankle: px(S), heel: px(F([[0, .5]])[0]), toe: px(F([[0, -.5]])[0]), k: 1, headH: R.k, fwd: [0, 0], fore: .4, planted: false, pelvis: px([0, .5]) });
    return tr + calf + sole; };
  const legs = leg1(1, 1.0, -.04, 0) + leg1(-1, 1.14, .1, 1), n = P2(a2.grip), f = P2(a1.grip);
  return { back: "", front: `<defs>${R.defs}</defs>` + H.back + form(R, tube(sample([[0, -.5], [0, -.7], R.inv([c[0], c[1] + .2 * R.k * hz])], 3), () => .125, 0, 0), C.skin, { shade: C.skinS }) + H.front + body, hands: a1.sleeve + a2.sleeve + a1.hand + a2.hand + legs, parts: { head: H.back + H.front, body, legs }, at: { ...H.at, neck: P2([0, -.66]), head: { x: c[0], y: c[1], k: R.k * hz }, box: P2([0, -.06]), handL: R.f > 0 ? n : f, handR: R.f > 0 ? f : n, near: n, far: f, waist: P2([0, .4]), foot: P2([0, 1.1]) } };
}
function bigFoot(R, st) {   // 11B: his bare foot big at the front, himself above it
  const C = R.C, z = st.footK ?? 2.5, F = (L) => L.map(([x, y, c]) => [x * z, y * z, ...(c ? [1] : [])]), w = (st.toe ?? 0), tz = Math.sin(TAU * (st.t ?? 0) / 4) * .008;
  const m = man("hearth", { ...st, ...(st.man ?? {}), x: R.T([(st.body?.[0] ?? 1.3), 0])[0], y: R.T([0, (st.body?.[1] ?? -.85)])[1], front: undefined });
  const G = rig({ ...st }); G.w = R.w * 1.25; G.wp = weave(G, mix(C.pants, C.jacketL, .5), C.pantsD, [0, 0], 0, 9);
  const calf = form(G, F([[-.42, -.82], [-.2, -.75], [.02, -.62], [.04, -.4], [.0, -.2], [-.18, -.12], [-.32, -.22], [-.44, -.42], [-.62, -.6]]), C.skin, { shade: C.skinS, q: .09 }), pant = form(G, F([[-1.0, -1.15], [-.3, -1.12], [.12, -.98], [.16, -.76], [.08, -.58, 1], [-.12, -.62], [-.38, -.56], [-.62, -.44, 1], [-.95, -.6]]), C.pants, { shade: C.pantsD, tex: G.wp, lit: mix(C.pants, C.jacketL, .5), q: .1, inside: line(G, F([[-.3, -1], [-.24, -.8], [-.3, -.62]]), .9) + line(G, F([[.0, -.95], [.02, -.8], [-.02, -.66]]), .7) });
  const up = w * -.05 + tz, ft = form(G, F([[-.34, -.34], [-.38, -.18], [-.42, -.06], [-.38, .02], [-.22, .035], [.0, .02], [.2, .035], [.42, .04], [.6, .03 + up * .4], [.68, -.02 + up], [.65, -.1 + up], [.55, -.13 + up * .8], [.42, -.15], [.26, -.22], [.1, -.32], [.03, -.44]]), C.skin, { shade: C.skinS, lit: C.skinL, q: .08, inside: line(G, F([[.5, .035], [.525, -.04], [.5, -.1]]), 1, mix(C.skinS, E.ink, .5)) + line(G, F([[.42, .035], [.435, -.02], [.42, -.06]]), .7, mix(C.skinS, E.ink, .2)) + line(G, F([[-.16, -.2], [-.1, -.25], [-.03, -.21]]), .7, C.skinS) + line(G, F([[.6, -.085 + up], [.635, -.075 + up], [.64, -.045 + up]]), .6, C.skinS) }) + `<path d="${path(G.P(F([[-.32, -.42], [-.3, -.26], [-.12, -.2], [.0, -.3], [.0, -.44]])))}" fill="${C.skin}"/>`;
  const P2 = (p) => R.T(p).slice(0, 2); return { back: m.back, front: m.front, hands: m.hands + `<defs>${G.defs}</defs>` + calf + pant + ft, parts: { man: m, foot: calf + pant + ft }, at: { ...m.at, toe: P2([.66 * z, (-.03 + up) * z]), foot: P2([.1 * z, 0]) } };
}
/** man(pose, st): see the usage header */
export const MAN_POSES = ["beamLie", "wriggle", "land", "hearth", "foot", "armClose", "bowBack", "overShoulder", "run", "rescue", "tiptoe", "kneelBeam", "hugBox", "fall", "tub", "stretch", "hang", "lieFlat", "sell", "leaf", "coin", "kneelUp", "stand"];
export function man(pose, st0) {
  const st = { t: 0, ...st0 }, R = rig(st), t = st.t, L = st.lean ?? 0, U = clamp(st.u ?? 1), ph = st.phase ?? 0;
  const up = (H, a, l = 1.9) => add(H, rot2([0, -l], a)), an = (x, y = 0, pitch = 0, o = {}) => ({ A: [x, -.215 + y], pitch, planted: y === 0, ...o }), HL = [1.65, 1.6];
  const legs = (H, far, near) => [far, near].map((f, i) => ({ l: HL, ...f, H: add(H, [i ? -.08 : .12, .02]) })), hangW = (N, s, d = 0) => [N[0] + s, N[1] + 2.27 + d];
  if (pose === "beamLie") return beamLie(R, st);
  if (pose === "lieFlat") return lieFlat(R, st);
  if (pose === "foot") return bigFoot(R, st);
  if (pose === "fall") return fallAway(R, st);
  if (pose === "hearth") { const K = kneelA({ ...st, lean: L + 9 }), p = K.pt; return build(R, st, { ...K, near: { W: p(232, 968), l: [.84, .96], hand: "pinch", ang: -28, size: .92, cover: 1.24, w0: .215, droop: .2 }, far: { W: p(262, 1040), l: [.6, .5], hand: "cup", ang: -8, size: .95, cover: 1.15, w0: .17, droop: .26 }, head: { yaw: 38, expr: "crampSmile", roll: 3, up: -.3, off: [.2, .05] } }); }
  if (pose === "coin" || pose === "kneelUp" || pose === "kneelBeam" || pose === "hugBox") {
    const K = kneelB({ ...st, lean: L + (pose === "hugBox" ? 8 + 14 * ease(U) : pose === "kneelUp" ? 5 : 11) }), p = K.k1, up6 = pose === "kneelUp";
    if (pose === "hugBox") { const e = ease(U); return build(R, st, { ...K, top: "near", near: { W: [lerp(.7, .84, e), lerp(-1.0, -.82, e)], l: [.92, .92], hand: "relax", ang: 12, side: -1 }, far: { W: [lerp(1.35, .98, e), lerp(-1.1, -.98, e)], l: [.86, .86], hand: "relax", ang: lerp(20, 48, e), side: 1 }, head: { yaw: 38, roll: 10 * e, up: -.3, off: [.16, .04], expr: "relief" } }); }
    if (pose === "kneelBeam") return build(R, st, { ...K, near: { W: p(395, 1262), l: [.86, .92], hand: "pinch", ang: -10 }, far: { W: p(505, 1262), l: [.8, .86], hand: "flat", ang: 25 }, head: { yaw: 38, roll: 7, up: -.3, off: [.18, .04], expr: "torn", look: [.4, .5] } });
    return build(R, st, { ...K, near: { W: K.lap && [.33, -.56], l: [.86, .92], hand: "relax", ang: 14, side: -1, size: 1.02, cover: 1.1, w0: .22 }, far: { W: up6 ? p(508, 990) : p(492, 1212), l: [.68, .98], hand: "pinch", ang: up6 ? -68 : -48, size: .95, cover: 1.14, w0: .185, droop: .3 }, head: up6 ? { yaw: 38, roll: -28, pitch: -14, expr: "dread", look: [.1, -.85], up: -.37, off: [.12, .03] } : { yaw: 38, roll: 9, up: -.3, off: [.17, .04], expr: "greedy", look: [.3, .6] } });
  }
  if (pose === "stand" || pose === "rescue" || pose === "leaf") {
    const hu = pose === "stand" ? 0 : 1, H = [-.06 * hu, -3.4], N = up(H, 3 + 9 * hu + L, 1.9 - .06 * hu), g = { N, H, bow: .04 + .15 * hu, legs: legs(H, an(.48), an(-.3)), head: { yaw: 38, expr: "neutral" }, near: { W: hangW(N, -.5), hand: "relax", wr: -8 }, far: { W: hangW(N, .62, -.05), hand: "relax", wr: -8 } };
    if (pose === "rescue") { const br = .02 * Math.sin(TAU * t / 1.1) * (st.pant ?? 1); Object.assign(g, { near: st.sprig ? { W: [1.3, -4.45 + br], hand: "fist", ang: -58, holds: "sprig" } : { W: [.62, -3.72 + br], hand: "cup", ang: -6 }, far: st.sprig ? { W: [1.0, -3.85], hand: "relax", ang: -30 } : { W: [1.06, -4.02 + br], hand: "relax", ang: 58, side: 1 }, farFront: false, head: { yaw: 38, roll: 4, up: -.3, off: [.17, .05], expr: st.sprig ? "held" : "relief" } }); }
    if (pose === "leaf") Object.assign(g, { far: { W: [1.22, -5.9], hand: "pinch", ang: -58 }, near: { W: [.34, -3.62], hand: "relax", ang: 24 + 10 * Math.sin(TAU * t / .5) * (st.pat ?? 0), side: -1 }, head: { yaw: 38, roll: -4, up: -.33, off: [.14, .04], expr: "proud" } });
    return build(R, st, g);
  }
  if (pose === "land") {
    const F = st.drop ?? 3, K = [{ u: 0, H: [-.05, -3.35], N: [.12, -5.15], a: [-.05, -.62], b: [.42, -.82], n: [-.75, -5.75], f: [1.15, -5.9], r: -4, p: 32 }, { u: .16, H: [-.15, -2.95], N: [.3, -4.65], a: [-.3, -.215], b: [.5, -.215], n: [-.8, -5.0], f: [1.35, -5.0], r: 4, p: 0 }, { u: .32, H: [-.62, -1.35], N: [.42, -2.78], a: [-.3, -.27], b: [.5, -.27], n: [.86, -.5], f: [1.5, -1.55], r: 12, p: 13 }, { u: .56, H: [-.36, -3.1], N: [.62, -4.55], a: [-.3, -.215], b: [.5, -.215], n: [.42, -2.55], f: [.95, -2.6], r: 14, p: 0 }, { u: .64, H: [-.36, -3.12], N: [.64, -4.55], a: [-.3, -.215], b: [.5, -.215], n: [.28, -2.3], f: [1.0, -2.65], r: 16, p: 0 }, { u: .72, H: [-.36, -3.1], N: [.64, -4.53], a: [-.3, -.215], b: [.5, -.215], n: [.46, -2.62], f: [.86, -2.3], r: 16, p: 0 }, { u: .8, H: [-.34, -3.12], N: [.6, -4.58], a: [-.3, -.215], b: [.5, -.215], n: [.28, -2.32], f: [1.0, -2.65], r: 14, p: 0 }, { u: 1, H: [0, -3.38], N: [.08, -5.28], a: [-.3, -.215], b: [.5, -.215], n: [-.42, -3.02], f: [.7, -3.06], r: 0, p: 0 }], q = keysAt(K, U), fy = U < .16 ? -F * (1 - (U / .16) ** 2) : 0, down = U > .24 && U < .4, S2 = { ...st, y: st.y + fy * st.k };
    return build(rig(S2), S2, { N: q.N, H: q.H, bow: .12 * ss(.16, .32, U) * (1 - ss(.8, 1, U)), legs: [{ l: HL, H: add(q.H, [.12, .02]), A: q.b, pitch: q.p, planted: U >= .16 }, { l: HL, H: add(q.H, [-.08, .02]), A: q.a, pitch: q.p, planted: U >= .16 }], near: { W: q.n, hand: down ? "flat" : "relax", ang: down ? 28 : undefined }, far: { W: q.f, hand: "relax" }, head: { yaw: 38, roll: q.r, expr: U < .45 ? "shock" : "relief" } });
  }
  if (pose === "bowBack") {
    const e = ease(st.bow ?? 1), H = [lerp(0, -.5, e), -3.32 + .05 * Math.abs(Math.sin(ph * TAU))], N = up(H, lerp(4, 56, e) + L), a = walkFoot(ph, STRIDE.bowBack, .2, true), b2 = walkFoot(ph + .5, STRIDE.bowBack, .2, true), bw = [N[0] + lerp(.55, .62, e), N[1] + lerp(1.0, .95, e)];
    return build(R, st, { N, H, bow: .16 * e, tail: [lerp(0, -.12, e), .5], legs: legs(H, an(b2.x + .05, b2.y, b2.pitch), an(a.x - .15, a.y, a.pitch)), near: { W: bw, hand: "cup", ang: -12 }, far: { W: add(bw, [.15, -.1]), hand: "cup", ang: -6 }, farFront: false, head: { yaw: 38, roll: lerp(0, 16, e), expr: "crampSmile", look: [.4, -.3 * e], off: [.1 * e, .06 * e] } });
  }
  if (pose === "tiptoe" || pose === "sell") {
    const sl = pose === "sell", s = sl ? st.stride ?? STRIDE.sell : STRIDE.tiptoe, w = sl ? (st.walk ?? sellWalk(ph)) * (st.steps ?? 1) : ph, a = walkFoot(w + .25, s, sl ? .3 : .5), b2 = walkFoot(w + .75, s, sl ? .3 : .5), bob = Math.cos(w * TAU * 2) * .05, H = [sl ? -.05 : -.2, (sl ? -3.3 : -3.02) + bob], N = up(H, (sl ? 9 : 24) + L), tip = (f) => (sl ? f.pitch : Math.max(24, f.pitch + 14)), ty = (f) => f.y - (sl ? .12 * Math.sin(Math.max(0, f.pitch) * D) : .16);
    const g = { N, H, bow: sl ? .04 : .12, legs: legs(H, an(b2.x, ty(b2), tip(b2), { planted: b2.planted || Math.abs(b2.y) < .004 }), an(a.x, ty(a), tip(a), { planted: a.planted || Math.abs(a.y) < .004 })), head: { yaw: 38, roll: sl ? 0 : 4, expr: sl ? "greedy" : "held", look: [.5, 0] }, near: { W: add(N, [1.2, .75]), hand: "fist", ang: -42, holds: "sprig" }, far: { W: add(N, [1.05, 1.25]), hand: "relax", ang: -18 } };
    if (sl) { const u = ((ph % 1) + 1) % 1, K = [{ u: 0, w: [1.18, -.85], a: -50 }, { u: .16, w: [1.18, -.83], a: -50 }, { u: .36, w: [1.32, .62], a: -6 }, { u: .5, w: [1.3, .68], a: -6 }, { u: .64, w: [.8, 1.42], a: 96 }, { u: .7, w: [.8, 1.46], a: 98 }, { u: .86, w: [.75, -.3], a: -120 }, { u: 1, w: [1.18, -.85], a: -50 }], q = keysAt(K, u); Object.assign(g, { far: { W: add(N, q.w), ang: q.a, hand: u < .24 || u > .8 ? "pinch" : u < .56 ? "cup" : "relax" }, near: { W: add(N, [.3, .82]), hand: "fist", ang: -78, holds: "rope" } }); }
    const r = build(R, st, g); r.at.root = manRoot(pose, ph) * R.k; return r;
  }
  if (pose === "run") {
    const q = st.view === "q", z = q ? .62 : 1, f = (p) => { const [x, y, pi, pl] = runFoot(p); return { l: HL, A: [x * z, y + (q ? .1 * x : 0)], pitch: pi * (q ? .8 : 1), planted: !!pl, fore: q ? .75 : 1 }; }, H = [0, -3.08 + .13 * Math.cos(2 * TAU * (ph - .14))], N = up(H, (q ? 14 : 20) + L), l = [1.0, .95], sw = (p) => -54 * Math.cos(TAU * p) + 4, T0 = trunk(q ? "q" : "side", N, H), Sn = q ? T0.Q(.17, -.52) : T0.Q(.17, -.1), Sf = q ? T0.Q(.18, .5) : T0.Q(.17, .05), fl = (p) => 92 + 16 * Math.cos(TAU * p + Math.PI);
    const r = build(R, st, { view: q ? "q" : "side", N, H, bow: .05, tail: [-.16 - .05 * Math.sin(2 * TAU * ph), .46], S: { near: Sn, far: Sf }, legs: [{ ...f(ph + .5), H: add(H, [.08, .02]) }, { ...f(ph), H: add(H, [-.05, .02]) }], near: { W: armA(Sn, sw(ph), fl(ph), l), l, hand: "relax", wr: 6 }, far: { W: armA(Sf, sw(ph + .5), fl(ph + .5), l), l, hand: "relax", wr: 6 }, head: { yaw: q ? 38 : 66, roll: 4, expr: "panic", off: [.06, .02] }, sway: -.12 }); r.at.root = manRoot("run", ph) * R.k; return r;
  }
  if (pose === "hang") {
    const S2 = { ...st, rot: (st.rot ?? 0) + (st.swing ?? 6 * Math.sin(TAU * t / 1.7)) }, pl = ease(st.pull ?? 1), H = [-.12, 3.78], N = [.0, 1.95], kick = .1 * Math.sin(TAU * t / .9);
    return build(rig(S2), S2, { N, H, legs: legs(H, { A: [lerp(.15, .72, pl) + kick, lerp(6.7, 5.0, pl)], pitch: 34 }, { A: [lerp(-.1, .28, pl) - kick, lerp(6.8, 5.15, pl)], pitch: 40 }), near: { grip: [-.6, .0], hand: "fist", ang: -84, bend: -1, l: [1.0, .98], max: 1.2, w0: .2, holds: "branch", droop: .05 }, far: { grip: [.72, .02], hand: "fist", ang: -96, l: [1.0, .98], max: 1.2, holds: "branch", droop: .05 }, head: { yaw: 38, roll: -8, expr: "shock", look: [-.2, .7] } });
  }
  if (pose === "tub") { const j = (st.shake ?? 0) * .014 * Math.sin(t * 47), H = [.3 + j, 1.15], N = [-.02 + j * 1.6, -.76]; return build(R, st, { N, H, bow: .12, noBelt: true, near: { W: [.44, -.2], hand: "relax", ang: -16, side: -1, l: [.8, .8] }, far: { W: [1.12, -1.92], hand: "open", straight: .8, droop: .2 }, head: { yaw: 38, roll: -9, pitch: -8, up: -.35, off: [.08, .03], expr: "dread", look: [.3, -.8] } }); }
  if (pose === "stretch") { const N = [0, 0], H = [.05, 1.9]; return build(R, st, { view: "front", N, H, noBelt: false, near: { grip: [-1.25, -1.7], hand: "fist", straight: .45, max: 1.7, bend: 1, droop: .1, holds: "branch" }, far: { grip: [1.3, 1.45], hand: "flat", straight: .45, max: 1.7, bend: -1, side: -1, holds: "box" }, top: true, head: { yaw: 14, expr: "torn", look: [.5, .5] } }); }
  if (pose === "armClose") return build(R, st, { N: [.1, .02], H: [-.32, 2], bow: .2, near: { W: [1.68, .52], l: [.92, 1.12], hand: "relax", ang: 6 + 2 * Math.sin(TAU * t / 3), side: 1, cover: lerp(1.2, .82, st.push ?? 1), thin: .82, dent: st.press ? { at: .62, d: st.press } : null, patches: [[.35, 0, .33, .34, C0(R).patchY, 4]], droop: .06 }, far: { W: [.75, 1.75], hand: "relax" }, top: "nearOnly", head: { yaw: 38, roll: 10, expr: "crampSmile", look: [.1, .9], up: -.3, off: [.17, .04] } });
  if (pose === "overShoulder") return build(R, { dark: .35, ...st }, { view: "back", N: [0, 0], H: [0, 2], near: { W: [-.8, 2.26], hand: "relax" }, far: { W: [.8, 2.26], hand: "relax" }, head: { yaw: 150, up: -.52 } });
  if (pose === "wriggle") {   // square to us, chest on the beam; hips and legs are in the hole behind him
    const ho = st.hole ? R.inv(st.hole) : [.62, -.42], w = Math.sin(TAU * t / .5) * (st.squirm ?? .5) * .035, N = [w * .5, .02];
    const bodyF = (Rr, C) => {
      const jk = [[-.74, .6], [-.86, .3], [-.78, -.02], [-.5, -.25], [-.2, -.33], [.2, -.34], [.52, -.25], [.8, -.02], [.88, .3], [.76, .6], [.4, .68], [-.4, .68]].map((p) => [p[0] + w * .6, p[1]]), hv = [ho[0] - .1, ho[1] + .1], l = Math.hypot(...hv) || 1, e = [.1 + hv[0] * Math.min(1, 1.05 / l), -.1 + hv[1] * Math.min(1, 1.05 / l)], id = uid("d"), p0 = Rr.T([.1, -.1]), p1 = Rr.T(e), cb = mix(C.jacket, C.jacketL, .45);
      const rear = tube(sample([[.0, .05], [.1 + (e[0] - .1) * .5 + w, -.06 + (e[1] + .1) * .5], e], 5), (u) => lerp(.56, .34, u), 1, 1); Rr.defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(p0[0])}" y1="${f1(p0[1])}" x2="${f1(p1[0])}" y2="${f1(p1[1])}"><stop offset=".3" stop-color="${E.vig}" stop-opacity="0"/><stop offset="1" stop-color="${E.vig}" stop-opacity=".92"/></linearGradient>`;
      return { outline: jk, svg: form(Rr, rear, C.jacket, { shade: C.jacketD, tex: Rr.tex, inside: `<path d="${path(Rr.P(rear))}" fill="url(#${id})"/>` }) + form(Rr, jk, C.jacket, { shade: C.jacketD, lit: C.jacketL, tex: Rr.tex, q: .08, inside: line(Rr, [[-.46, .2], [-.4, .4], [-.46, .62]], .6, mix(C.jacketD, E.ink, .4)) + line(Rr, [[.5, .2], [.42, .4], [.46, .62]], .6, mix(C.jacketD, E.ink, .4)) }), collar: fillP(Rr, [[-.2, -.1], [.2, -.1], [.02, .56]], C.skin) + fillP(Rr, [[-.2, -.1], [.2, -.1], [.1, .36], [-.08, .36]], C.skinS, .75) + form(Rr, tube(sample([[.3, -.2], [.2, .18], [-.04, .64]], 4), () => .075, 0, 0), cb, { shade: C.jacketD, w: Rr.w * .8 }) + form(Rr, tube(sample([[-.3, -.2], [-.18, .18], [.08, .64]], 4), () => .075, 0, 0), cb, { shade: C.jacketD, w: Rr.w * .8 }) };
    };
    return build(R, st, { view: "front", body: bodyF, S: { near: [-.58, .14], far: [.6, .12] }, N, H: ho, noNeck: true, near: { grip: [-1.62, .62], hand: "open", straight: .3, max: 1.4, w0: .2, melt: .4, patches: [[.66, 0, .27, .27, R.C.patchR, 6]] }, far: { W: [.56, .6], hand: "flat", ang: 186, l: [.5, .5], side: -1, w0: .2, melt: .34, droop: .05, patches: [[.35, 0, .27, .27, R.C.patchY, 6]] }, head: { yaw: -12, pitch: 14, roll: -6, expr: "wantCry", look: [-.7, .6], up: -.2 } });
  }
  throw new Error(`man: no pose "${pose}" (have ${MAN_POSES.join(", ")})`);
}
const C0 = (R) => R.C;
export const kit = { path, sample, tube, normals, table, palette, rig, form, fillP, line, inkLine, weave, patch, rope, knot, hand, HAND, solve, arm, foot, leg, trunk, breath, eye, browLine, mouthShape, drop, exOf, rot2, add, mid, ss, use, f1 };
