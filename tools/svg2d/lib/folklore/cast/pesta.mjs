// PESTA: HANDS, ARMS and every BUST and CLOSE-UP (A1, 24 Dec 2026). Head: pesta-face.mjs. Book: pesta-book.mjs. Whole bodies: pesta-body.mjs (A2). Truth: design/ref/pesta-face-v2.jpg, pesta-big-v2.jpg.
// ============================== USAGE ==============================
//   import * as HER from "./pesta.mjs";      every frame: PE.resetIds(); PE.mood(...) FIRST. Screen px; k = px per hh of HER head. (also gives herHead, roll, breath, nod, dustIn, pourOut of pesta-face.mjs and book, bookShut)
//   HER.herHand(o) -> { svg (= back + front), back (what lies BEHIND a held pole), front (what lies over it), at: { wrist, tip (longest finger), tips: [thumb, 1, 2, 3], grip (where a held thing sits), dir } }
//      o = { x, y (WRIST) | at: [x, y] (instead: at.grip lands there, for grip / pinch; at.tip for point), ang (deg: where the hand reaches; 0 = screen right, 90 = down, 180 = left), k, side 1 | -1 (1 = thumb on the screen-UP side when ang = 0), pose, to, u (blend pose -> to), close 0..1 (poses open, feel, hook: the fingers close; on nothing: shot 10, 16, 33), spread 1, t (tiny life), owner ("her.L"), light: { cold: [dx, dy], warm: [dx, dy] } (where they come from), dark 0..1, split: true (a book or a cloth between: back = palm + fingers, front = the thumb) }
//      poses: open (long, spread, slightly bent), flat (lies on something, seen from above), point (one long finger), pinch, feel (hanging, searching), hook (over an edge), hold (under a book, thumb on top), grip (a fist round a pole: give pole: deg = direction of the pole; the arm may come from any side: ang)
//   HER.herArm(from, to, o) -> { svg, dir (deg at the wrist: give it to the hand), elbow, end }     bone-thin, straight like a stick, elbow barely bent. o = { k, bend .05 (elbow out, share of the length, sign = side), elbow .46 (where along the arm it sits), w 1, sleeve .3 (share of the arm in the shawl's rag; 0 = none), rag: [dx, dy] (wind in hh), owner "her.L", light, dark, seed }
//   HER.armHand(from, to, o) -> { back, front, svg, at }     arm + hand in one (to = WRIST, or o.at): o = both option lists; hand options win; o.wristBend deg
//   HER.hunch(o) -> { svg, at: { shoulders: [l, r], neck } }     the back above her head seen from the front: black shawl, spine bumps, ragged edge. o = { x, y (where the neck comes out), k, w 1, t, wind }
//   HER.neckPiece(from, to, o)      the long bony neck (vertebrae) for the busts. A2 has its own for the bodies.
//   HER.her(pose, st, head) -> { back, front, hands, dust, at, svg = back + front + hands + dust }     draw: set back, back, front, table / book stand, hands, dust. head = extra herHead numbers (eyeL, eyeR, talk, spots, light ...); x, y, k, yaw, pitch default to PL.VIEWS; st.t always.
//      POSE        VIEW      st (0..1 unless said)
//      faceIn      FACE_IN   u (0 below the beam, small and dark .. 1 in place, huge), suck, talk
//      read        BOOK      lean (0 the broom hand holds the pole at broomAt .. .5 it opens .. 1 it is gone from the pole), broomAt [x, y], pole (deg of the broom, -68), shut, turn, book: { x, y, w }          `hands` = book + holding hand + fist round the broom. With your broom between, don't draw hands: back, front, table, at.holdBook, at.fist.back, BROOM, at.fist.front
//      finger      PAGE      u (down the page), lift (0 on the paper .. 1 off it), tip: [x, y] (instead of u), tap 0..1, from: [x, y] (where the arm enters), k (515)       only `hands`; the book is drawn by you: book({ ...PL.VIEWS.PAGE.book })
//      eyeRoll     EYE_ROLL  away (0 both eyes read .. 1 the screen-left eye stands on the table's edge), scan (seconds of reading; default t)
//      air         AIR       reach (0 off frame .. 1 where the handle was), close                        only `hands`
//      bag         BAG       open, blow (default open)      `dust` = the pour, draw it over table and floor
//      eye         EYE       down (0 above the frame .. 1 close), x, y (the eye, 500, 560), k (1900: bigger than the view's 1250, the EYE fills the upper half), roll (0 looks straight at the girl .. 1 rolls away to the upper right, the head follows late), slit
import * as PE from "../../legend-pe-look.mjs";
import * as PL from "../../legend-pe-plan.mjs";
import { logArm, logHand } from "../../limbs.mjs";
import { setLod, herHead, roll, breath, nod, dustIn, pourOut, K, inkW, path, poly, taper, fill, line, band, f1, D } from "./pesta-face.mjs";
import { book, bookShut } from "./pesta-book.mjs";
export { herHead, roll, breath, nod, dustIn, pourOut, book, bookShut, K };
const { M, E, clamp, lerp, mix } = PE, { ease, ramp, h2, jj, sample, inked } = K;
const lerpT = (A, B, u) => A.map((v, i) => Array.isArray(v) ? lerpT(v, B[i], u) : lerp(v, B[i], u)), dirOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D;
const LIGHT = { cold: [0.2, -1], warm: [-0.5, 0.85] };

// ---------- the hand. Units hh; u = along the hand, v = to the right of it (thumb side = -v). lobe: [u, v (root), a1, l1, a2, l2, half width root, tip]
const HAND = {
  open:  { p: [0.27, 0.088, 0.098], f: [[0.24, -0.06, -15, 0.2, -5, 0.2, 0.04, 0.027], [0.265, 0.004, 1, 0.225, 9, 0.215, 0.041, 0.027], [0.235, 0.064, 17, 0.185, 27, 0.18, 0.039, 0.026]], th: [0.085, -0.06, -58, 0.135, -28, 0.13, 0.045, 0.03] },
  flat:  { p: [0.27, 0.094, 0.106], f: [[0.24, -0.064, -11, 0.2, -8, 0.19, 0.041, 0.029], [0.265, 0.004, 1, 0.225, 2, 0.2, 0.042, 0.029], [0.235, 0.068, 12, 0.185, 13, 0.17, 0.04, 0.028]], th: [0.085, -0.062, -50, 0.14, -34, 0.12, 0.046, 0.031] },
  point: { p: [0.26, 0.086, 0.094], f: [[0.24, -0.05, -3, 0.23, 2, 0.26, 0.041, 0.024], [0.235, 0.014, 4, 0.12, 60, 0.05, 0.046, 0.036], [0.21, 0.066, 12, 0.095, 70, 0.045, 0.043, 0.034]], th: [0.09, -0.056, -34, 0.13, 12, 0.11, 0.045, 0.03] },
  pinch: { p: [0.26, 0.086, 0.094], f: [[0.24, -0.05, -8, 0.17, -46, 0.15, 0.041, 0.026], [0.25, 0.012, 2, 0.18, -34, 0.14, 0.041, 0.028], [0.22, 0.064, 10, 0.15, -20, 0.12, 0.04, 0.028]], th: [0.09, -0.056, -48, 0.14, -4, 0.14, 0.045, 0.028] },
  feel:  { p: [0.26, 0.082, 0.09], f: [[0.24, -0.052, -10, 0.19, 16, 0.18, 0.039, 0.026], [0.255, 0.006, 0, 0.21, 24, 0.19, 0.04, 0.026], [0.23, 0.058, 9, 0.18, 36, 0.16, 0.038, 0.025]], th: [0.09, -0.055, -36, 0.13, -6, 0.12, 0.044, 0.029] },
  hook:  { p: [0.24, 0.088, 0.1], f: [[0.22, -0.062, -6, 0.13, 0, 0.12, 0.042, 0.03], [0.235, 0.004, 0, 0.14, 2, 0.13, 0.043, 0.03], [0.215, 0.066, 6, 0.12, 6, 0.11, 0.041, 0.029]], th: [0.085, -0.06, -56, 0.12, -20, 0.1, 0.045, 0.031] },
  hold:  { p: [0.25, 0.09, 0.1], f: [[0.22, -0.06, -8, 0.13, -14, 0.1, 0.042, 0.031], [0.235, 0.004, 0, 0.14, 0, 0.11, 0.043, 0.031], [0.215, 0.066, 8, 0.12, 12, 0.1, 0.041, 0.03]], th: [0.1, -0.06, -34, 0.13, -16, 0.13, 0.046, 0.032] },
  // closed on nothing: the fingers have rolled into the palm
  fist:  { p: [0.24, 0.09, 0.098], f: [[0.205, -0.05, -18, 0.115, -150, 0.12, 0.045, 0.037], [0.215, 0.012, -10, 0.125, -158, 0.13, 0.046, 0.038], [0.195, 0.066, -4, 0.11, -162, 0.12, 0.044, 0.036]], th: [0.095, -0.056, -44, 0.12, 24, 0.13, 0.046, 0.032] },
};
const waxT = (dark) => { const q = (c) => mix(c, "#0f0c16", dark * 0.75); return { b: q(M.wax), l: q(mix(M.wax, M.waxL, 0.6)), s1: q(mix(M.wax, M.waxD, 0.5)), s2: q(mix(M.waxD, M.fold, 0.15)), tip: q(mix(M.spot, M.fold, 0.25)), tip2: q(mix(M.wax, M.spot, 0.5)) }; };
// one long soft lobe: tube + shade on the side away from the cold light + blue-black end
function lobe(P, w0, w1, W, T, L, rimSide, s0 = 0.3, nail = 1) {
  const wf = (u) => lerp(w0, w1, Math.pow(u, 0.85)) * (1 + 0.06 * Math.sin(u * 7)), S = sample(P, 4), n = S.length;
  const nrm = (i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(n - 1, i + 1)], X = b[0] - a[0], Y = b[1] - a[1], l = Math.hypot(X, Y) || 1; return [-Y / l, X / l]; }, cap = (a, b) => { const [nx, ny] = nrm(n - 1), q = wf(1), E1 = S[n - 1]; return [0.2, 0.4, 0.6, 0.8].map((u) => { const c = lerp(a, b, u), f = Math.sqrt(Math.max(0, 1 - c * c)) * 1.15; return [E1[0] + (nx * c + ny * f) * q, E1[1] + (ny * c - nx * f) * q]; }); };
  const cut = (q0, a, b, cp = 0, sk = 0) => { const A = [], B = []; for (let i = Math.floor(q0 * (n - 1)); i < n; i++) { const q = wf(i / (n - 1)), N = nrm(i); if (i >= Math.floor(q0 * (n - 1)) + sk) A.push([S[i][0] + N[0] * q * a, S[i][1] + N[1] * q * a]); B.push([S[i][0] + N[0] * q * b, S[i][1] + N[1] * q * b]); } return path([...A, ...(cp ? cap(a, b) : []), ...B.reverse()], true, 0.9); }, d = cut(0, 1, -1, 1);
  const mid = S[Math.floor(n / 2)], nx = S[Math.min(n - 1, Math.floor(n / 2) + 1)], N = [-(nx[1] - mid[1]), nx[0] - mid[0]], sh = N[0] * L.cold[0] + N[1] * L.cold[1] > 0 ? -1 : 1;
  const paint = inked(d, W, T.b, E.ink) + fill(cut(s0 * 0.5, sh * 1, sh * 0.18), T.s1) + fill(cut(s0, sh * 1, sh * 0.58), T.s2) + fill(cut(0.25, -sh * 0.66, -sh * 0.34), T.l, 0.85) + (nail > 0.02 ? fill(cut(0.58, 1, -1, 1, 2), T.tip2, 0.8 * nail) + fill(cut(0.74, 1, -1, 1, 1), T.tip, nail) + fill(cut(0.8, -sh * 0.6, -sh * 0.3), mix(T.tip, M.rimC, 0.4), 0.85 * nail) : "");
  return { ink: "", paint, d, tip: S[n - 1], S, w: wf };
}
export function herHand(o) {
  const { k, side = 1, t = 0, spread = 1, dark = 0 } = o, L = { ...LIGHT, ...o.light }, T = waxT(dark), W = inkW(k) * 0.82, ang = o.ang ?? 90, pose = o.pose ?? "open", ca = Math.cos(ang * D), sa = Math.sin(ang * D);
  if (pose === "grip" && !(o.to && o.u > 0.5)) return fist(o, L, T, W);
  const po = pose === "grip" ? "fist" : pose; let H = HAND[po]; if (!H) throw new Error(`herHand: no pose "${pose}" (have ${Object.keys(HAND).join(", ")}, grip)`);
  H = [H.p, H.f, H.th]; if (o.to && HAND[o.to]) { const G = HAND[o.to]; H = lerpT(H, [G.p, G.f, G.th], ease(o.u ?? 0)); } const cl = clamp(o.close ?? 0); if (cl > 0) { const G = HAND.fist; H = lerpT(H, [G.p, G.f, G.th], cl); }
  const Lg = o.long ?? (pose === "hook" || pose === "hold" ? 1 : lerp(1.2, 1, cl)), [pm, ff, th] = H, sd = side, pt = (x0, y0) => (u, v) => [x0 + (u * ca - v * sd * sa) * k, y0 + (u * sa + v * sd * ca) * k];
  const bones = ([u, v, a1, m1, a2, m2], i) => { const l1 = m1 * (i < 0 ? 1 : Lg), l2 = m2 * (i < 0 ? 1.05 : Lg), life = i < 0 ? 0 : 2.2 * Math.sin(t * 1.9 + i * 1.4), A = (a1 * (i < 0 ? 1 : spread) + life) * D, B = (a2 * (Math.abs(a2) < 90 && i >= 0 ? spread : 1) + life * 1.8) * D, m = [u + Math.cos(A) * l1, v + Math.sin(A) * l1], e = [m[0] + Math.cos(B) * l2, m[1] + Math.sin(B) * l2]; return [[u - Math.cos(A) * 0.05, v - Math.sin(A) * 0.05], [u + Math.cos(A) * l1 * 0.5, v + Math.sin(A) * l1 * 0.5], [lerp(m[0], (u + e[0]) / 2, 0.12), lerp(m[1], (v + e[1]) / 2, 0.12)], [lerp(m[0], e[0], 0.55), lerp(m[1], e[1], 0.55)], e]; };
  const FB = ff.map((q, i) => bones(q, i)), TB = bones(th, -1), gripL = pose === "pinch" ? [lerp(FB[0][4][0], TB[4][0], 0.5), lerp(FB[0][4][1], TB[4][1], 0.5)] : pose === "hold" ? [0.3, 0] : [0.33, -0.06];
  let x = o.x, y = o.y; if (o.at) { const g = pose === "point" ? FB[0][4] : gripL, q = pt(0, 0)(...g); x = o.at[0] - q[0]; y = o.at[1] - q[1]; }
  const q = pt(x, y), pl = [q(-0.05, -0.043), q(0.04, -0.056), q(0.12, -pm[1]), q(pm[0] * 0.8, -pm[2] * 0.98), q(pm[0], -pm[2] * 0.6), q(pm[0] * 1.04, 0.02), q(pm[0] * 0.92, pm[2] * 0.86), q(0.12, pm[1] * 0.95), q(0.03, 0.054), q(-0.05, 0.043)], pd = path(pl, true);
  const lob = (P, w0, w1, nl) => lobe(P.map((p) => q(...p)), w0 * k, w1 * k, W, T, L, 1, 0.3, nl), nails = (i) => { const f = (z) => z === "fist" ? 0 : z === "point" && i > 0 ? 0 : 1; return lerp(lerp(f(po), o.to ? f(o.to) : f(po), ease(o.u ?? 0)), 0, ramp(cl, 0.55, 0.95)); }, F = FB.map((P, i) => lob(P, ff[i][6], ff[i][7] * 0.9, nails(i))), TH = lob(TB, th[6], th[7]);
  // which side of the palm is in shadow
  const vv = [-sa * sd, ca * sd], sh = vv[0] * L.cold[0] + vv[1] * L.cold[1] > 0 ? -1 : 1;
  const inside = [q(-0.06, -0.034), q(0.05, -0.045), q(0.13, -pm[1] * 0.86), q(pm[0] * 0.86, -pm[2] * 0.84), q(pm[0] * 0.98, 0.0), q(pm[0] * 0.86, pm[2] * 0.76), q(0.12, pm[1] * 0.8), q(0.03, 0.042), q(-0.06, 0.034)];
  const shade = fill(path([q(-0.05, sh * 0.042), q(0.04, sh * 0.05), q(0.12, sh * pm[1] * 0.93), q(pm[0] * 0.86, sh * pm[2] * 0.82), q(pm[0] * 0.8, sh * pm[2] * 0.25), q(0.13, sh * 0.022), q(-0.05, sh * 0.012)], true), T.s1) + fill(path([q(-0.05, sh * 0.042), q(0.04, sh * 0.05), q(0.12, sh * pm[1] * 0.9), q(pm[0] * 0.78, sh * pm[2] * 0.8), q(0.12, sh * pm[1] * 0.55), q(0, sh * 0.026)], true), T.s2, 0.85) + taper([q(0.05, -sh * 0.022), q(0.13, -sh * 0.045), q(pm[0] * 0.85, -sh * 0.05)], 0.022 * k, T.l, 0.85);
  const tr = [th[0], th[1]], tu = fill(path([q(tr[0] - 0.035, tr[1] + 0.075), q(tr[0] - 0.055, tr[1] + 0.008), q(tr[0] - 0.02, tr[1] - 0.022), q(tr[0] + 0.055, tr[1] - 0.05), q(tr[0] + 0.095, tr[1] - 0.02), q(tr[0] + 0.075, tr[1] + 0.045), q(tr[0] + 0.03, tr[1] + 0.09)], true), T.b);
  const ro = cl > 0.5 ? [2, 1, 0] : [2, 1, 0], body = line(pd, W * 2, E.ink) + fill(pd, T.b), thOver = cl > 0.45 || pose === "hold", ts = TH.ink + TH.paint;
  let s = (thOver ? "" : ts) + body + ro.map((i) => F[i].ink + F[i].paint).join("") + (cl > 0.6 ? "" : fill(path(inside, true), T.b)) + (cl > 0.6 ? "" : shade) + (thOver ? ts + tu : "");
  if (cl > 0.6) s = (thOver ? "" : ts) + body + shade + ro.map((i) => F[i].ink + F[i].paint).join("") + (thOver ? ts + tu : "");
  let under = ""; if (o.split) { under = body + ro.map((i) => F[i].paint).join("") + shade; s = ts + tu; }   // a book between: fingers behind it, thumb on it
  // rim light on the outer edge
  if (!o.split) { const E1 = [q(-0.03, -sh * 0.045), q(0.05, -sh * 0.056), q(0.13, -sh * pm[1] * 0.95), q(pm[0] * 0.85, -sh * pm[2] * 0.92)]; s += taper(E1, 0.013 * k, M.rimC, 0.8 * (1 - dark) * (1 - ramp(cl, 0.3, 0.6)) * (thOver && cl === 0 ? 0 : 1)) + taper([q(-0.03, sh * 0.04), q(0.05, sh * 0.049), q(0.13, sh * pm[1] * 0.88), q(pm[0] * 0.8, sh * pm[2] * 0.85)], 0.011 * k, M.rimW, 0.75); }
  if (o.joined && !o.split) { const jn = (a, b) => path([q(-0.1, a * 0.038), q(-0.03, a * 0.039), q(0.05, a * 0.046), q(0.05, b * 0.046), q(-0.03, b * 0.039), q(-0.1, b * 0.038)], true); s += fill(jn(1, -1), T.b) + fill(jn(sh, sh * 0.1), T.s1) + fill(jn(sh, sh * 0.6), T.s2) + taper([q(-0.1, -sh * 0.018), q(0, -sh * 0.02), q(0.09, -sh * 0.032)], 0.02 * k, T.l, 0.85); }
  const tips = [TH.tip, ...F.map((f) => f.tip)], tip = F[pose === "point" || o.to === "point" ? 0 : 1].tip, wr = q(0, 0), gr = q(...gripL);
  if (o.owner) logHand({ owner: o.owner, wrist: wr, tip, grip: gr, pose, headH: k, big: true, arm: true });
  return { svg: under + s, back: under, front: s, at: { wrist: wr, tip, tips, grip: gr, dir: ang, k } };
}
// a fist round a pole: the palm lies behind it, three short lobes and the thumb come round in front
function fist(o, L, T, W) {
  const { k, ang = 90 } = o, pole = o.pole ?? ang, A = [Math.cos(ang * D), Math.sin(ang * D)], a = (Math.cos((ang - pole) * D) >= 0 ? pole : pole + 180) * D, U = [Math.cos(a), Math.sin(a)], cr = -(A[0] * -U[1] + A[1] * U[0]), sd = Math.abs(cr) > 0.35 ? Math.sign(cr) : (o.side ?? 1), V = [-U[1] * sd, U[0] * sd];   // V = from the fingertips to the knuckles; the arm always comes from there
  const hx = 0.17 * k, ox = 0.075 * (1 - Math.min(1, Math.abs(cr))) * k, rel = [-A[0] * hx + V[0] * ox, -A[1] * hx + V[1] * ox]; let c = o.at ?? [o.x - rel[0], o.y - rel[1]]; const wr = [c[0] + rel[0], c[1] + rel[1]], q = (u, v) => [c[0] + (U[0] * u + V[0] * v) * k, c[1] + (U[1] * u + V[1] * v) * k];
  const pd = path([q(-0.13, 0.02), q(-0.12, 0.095), q(-0.05, 0.128), q(0.05, 0.13), q(0.13, 0.1), q(0.15, 0.02), q(0.12, -0.06), q(0, -0.085), q(-0.1, -0.06)], true), kn = q(-0.02, 0.055), wp = (o1, w0, w1) => { const n = [-(kn[1] - wr[1]), kn[0] - wr[0]], l = Math.hypot(...n) || 1, m = [n[0] / l, n[1] / l], N0 = [-A[1], A[0]], sg = N0[0] * m[0] + N0[1] * m[1] < 0 ? -1 : 1, b0 = [wr[0] - A[0] * 0.09 * k, wr[1] - A[1] * 0.09 * k]; return path([[b0[0] + N0[0] * sg * w0[0] * k, b0[1] + N0[1] * sg * w0[0] * k], [wr[0] + N0[0] * sg * w0[0] * k, wr[1] + N0[1] * sg * w0[0] * k], [kn[0] + m[0] * w1[0] * k, kn[1] + m[1] * w1[0] * k], [kn[0] + m[0] * w1[1] * k, kn[1] + m[1] * w1[1] * k], [wr[0] + N0[0] * sg * w0[1] * k, wr[1] + N0[1] * sg * w0[1] * k], [b0[0] + N0[0] * sg * w0[1] * k, b0[1] + N0[1] * sg * w0[1] * k]], true); }, tube = wp(0, [0.043, -0.043], [0.062, -0.062]);
  const back = line(pd, W * 2, E.ink) + line(tube, W * 2, E.ink) + fill(pd, T.b) + fill(tube, T.b) + fill(path([q(-0.1, -0.06), q(0, -0.08), q(0.12, -0.055), q(0.1, 0), q(-0.1, 0)], true), T.s1);
  const F = [[-0.062, 0.112, -0.09], [0.018, 0.12, -0.104], [0.095, 0.105, -0.084]].map(([u, v0, v1]) => lobe([q(u - 0.008, v0), q(u, 0.05), q(u + 0.004, -0.02), q(u - 0.004, v1)], 0.047 * k, 0.041 * k, W, T, L, 1, 0.1)), TH = lobe([q(-0.125, 0.085), q(-0.12, 0.02), q(-0.098, -0.05), q(-0.045, -0.1)], 0.044 * k, 0.034 * k, W, T, L, 1, 0.1);
  const cov = path([q(-0.128, 0.05), q(-0.115, 0.095), q(-0.05, 0.126), q(0.05, 0.128), q(0.122, 0.1), q(0.1, 0.074), q(0, 0.066), q(-0.09, 0.05)], true);
  const front = [2, 1, 0].map((i) => F[i].ink + F[i].paint).join("") + TH.ink + TH.paint + `<g>` + fill(cov, T.b) + fill(tube, T.b) + fill(wp(0, [0.043, 0.012], [0.055, 0.02]), T.s1) + fill(wp(0, [-0.02, -0.032], [-0.02, -0.036]), T.l, 0.8) + fill(path([q(-0.06, 0.124), q(0.05, 0.127), q(0.12, 0.1), q(0.05, 0.098), q(-0.05, 0.095)], true), T.s1) + `</g>` + taper([q(-0.1, 0.106), q(-0.05, 0.127), q(0.05, 0.13), q(0.125, 0.102)], 0.012 * k, M.rimW, 0.6);
  const tip = q(0.13, 0); if (o.owner) logHand({ owner: o.owner, wrist: wr, tip, grip: c, pose: "hold", headH: k, big: true, arm: true, holds: "pole" });
  return { svg: back + front, back, front, at: { wrist: wr, tip, tips: [TH.tip, ...F.map((f) => f.tip)], grip: c, dir: ang, k } };
}

// ---------- the arm: a stick of wax and bone
export function herArm(from, to, o = {}) {
  const { k, bend = 0.05, elbow: at = 0.46, w = 1, sleeve = 0.3, rag = [0, 0], dark = 0, seed = 3, t = 0 } = o, L = { ...LIGHT, ...o.light }, T = waxT(dark), W = inkW(k) * 0.9, dx = to[0] - from[0], dy = to[1] - from[1], len = Math.hypot(dx, dy) || 1, N = [-dy / len, dx / len], el = [from[0] + dx * at + N[0] * bend * len, from[1] + dy * at + N[1] * bend * len], dir = dirOf(el, to);
  const mid = (a, b, u, q) => [lerp(a[0], b[0], u) + N[0] * q * k, lerp(a[1], b[1], u) + N[1] * q * k], sg = Math.sign(bend) || 1, P = [from, mid(from, el, 0.35, 0.008 * sg), mid(from, el, 0.75, 0.004 * sg), el, mid(el, to, 0.25, 0.004 * sg), mid(el, to, 0.62, 0.006 * sg), [to[0] + Math.cos(dir * D) * 0.02 * k, to[1] + Math.sin(dir * D) * 0.02 * k]];
  const S = sample(P, 5), n = S.length, wf = (u) => { const e = Math.exp(-(((u - at) / 0.045) ** 2)); return w * k * (u < at ? lerp(0.078, 0.05, ramp(u, 0, at * 0.85)) : lerp(0.05, 0.043, (u - at) / (1 - at)) + 0.012 * Math.sin(Math.PI * clamp((u - at) / 0.5))) + w * k * 0.02 * e; }, z = band(S, wf), d = path(z.all.filter((_, i) => i % 2 === 0 || i === 2 * n - 1 || i === n - 1), true);
  const sh = N[0] * L.cold[0] + N[1] * L.cold[1] > 0 ? -1 : 1, strip = (a, b, u0 = 0, u1 = 1) => { const A = [], B = []; S.forEach((p, i) => { const u = i / (n - 1); if (u < u0 || u > u1) return; const c = S[Math.max(0, i - 1)], e = S[Math.min(n - 1, i + 1)], X = e[0] - c[0], Y = e[1] - c[1], l = Math.hypot(X, Y) || 1, q = wf(u); A.push([p[0] - Y / l * q * a, p[1] + X / l * q * a]); B.push([p[0] - Y / l * q * (b + 0.12 * jj(i, seed)), p[1] + X / l * q * (b + 0.12 * jj(i, seed))]); }); return poly([...A, ...B.reverse()]); };
  let s = inked(d, W, T.b, E.ink) + fill(strip(sh, sh * 0.1), T.s1) + fill(strip(sh, sh * 0.55), T.s2) + fill(strip(-sh * 0.7, -sh * 0.42, 0.05, 0.42), T.l, 0.8) + fill(strip(-sh * 0.66, -sh * 0.4, 0.52, 0.95), T.l, 0.8);
  // two sinews and the bone of the elbow, spots
  const off = (u, q) => { const i = Math.min(n - 2, Math.floor(u * (n - 1))), a = S[i], b = S[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] - (b[1] - a[1]) / l * q * wf(u), a[1] + (b[0] - a[0]) / l * q * wf(u)]; };
  s += taper([off(at + 0.06, 0.1), off(at + 0.2, 0.25 * sh), off(0.8, 0.05), off(0.96, 0.2 * sh)], W * 0.8, T.s2) + taper([off(at - 0.24, 0.3 * sh), off(at - 0.12, 0), off(at - 0.03, 0.2 * sh)], W * 0.75, T.s2) + taper([off(at - 0.03, -0.45), off(at + 0.006, 0.0), off(at - 0.02, 0.5)], W * 0.8, E.ink, 0.85) + taper([off(at + 0.045, -0.4), off(at + 0.03, 0.05), off(at + 0.05, 0.4)], W * 0.6, T.s2);
  for (const [u, v, r] of [[0.6, -0.2, 0.02], [0.66, 0.25, 0.012], [0.86, -0.1, 0.022], [0.36, 0.1, 0.018]]) { const p = off(u, v); s += fill(path(Array.from({ length: 7 }, (_, j) => [p[0] + Math.cos(j * 51 * D) * r * k * (1 + jj(j, u * 90, 0.3)), p[1] + Math.sin(j * 51 * D) * r * k * (1 + jj(j, u * 50, 0.3))]), true), mix(T.s1, M.spot, 0.5), 0.75); }
  s += fill(strip(-sh * 1, -sh * 0.8, 0.02, 0.98), M.rimC, 0.8 * (1 - dark)) + fill(strip(sh * 1, sh * 0.82, 0.1, 0.98), M.rimW, 0.65 * (1 - dark));
  if (sleeve > 0) { const u1 = sleeve, A = [], B = [], m = 7; for (let j = 0; j <= m; j++) { const u = u1 * j / m; A.push(off(u, 1.5 - 0.1 * j / m)); B.push(off(u, -1.5 + 0.1 * j / m)); } const E2 = [], fr = 8; for (let j = 0; j <= fr; j++) { const v = 1.4 - 2.8 * j / fr, u = u1 + (j % 2 ? 0.02 + 0.05 * h2(j, seed) : -0.035 - 0.02 * h2(j, seed)), p = off(Math.max(0.01, u), v), sw = j % 2 ? 0.012 * Math.sin(t * 2 + j) : 0; E2.push([p[0] + (rag[0] * (j % 2) * 0.6 + sw) * k, p[1] + (rag[1] * (j % 2) * 0.6 + (j % 2 ? 0.04 : 0)) * k, 1]); } const q = path([...A, ...E2, ...B.reverse()], true); s += line(q, W * 1.8, E.ink) + fill(q, mix(M.shawl, "#0f0c16", dark * 0.5)) + fill(path([off(0.01, -sh * 1.3), off(u1 * 0.5, -sh * 1.25), off(u1 * 0.95, -sh * 1.1), off(u1 * 0.8, -sh * 0.55), off(u1 * 0.4, -sh * 0.7)], true), M.shawlL, 0.75) + taper([off(0.02, 0.3), off(u1 * 0.5, 0.1), off(u1 * 0.96, 0.5 * sh)], W, M.shawlD) + taper([off(0.01, -sh * 1.42), off(u1 * 0.5, -sh * 1.4), off(u1 * 0.92, -sh * 1.32)], 0.014 * k, M.rimC, 0.85); }
  if (o.owner) logArm({ owner: o.owner, shoulder: from, elbow: el, wrist: to, headH: k, headW: k * 0.9, handLen: 0.6 * k, creature: true, holding: o.holding, edge: o.edge ?? [from].some(([a, b]) => a < 0 || a > 1080 || b < 0 || b > 1920) });
  return { svg: s, dir, elbow: el, end: to };
}
export function armHand(from, to, o = {}) {
  const k = o.k, dummy = (ang) => o.at ? herHand({ ...o, owner: undefined, ang }).at.wrist : to; let ang = o.ang, wr = to;
  if (ang === undefined) { ang = dirOf(from, o.at ?? to) + (o.wristBend ?? 0); for (let i = 0; i < 2; i++) { wr = dummy(ang); ang = herArm(from, wr, { ...o, owner: undefined }).dir + (o.wristBend ?? 0); } } wr = dummy(ang);
  const a = herArm(from, wr, o), h = herHand({ joined: true, ...o, ...(o.at ? {} : { x: wr[0], y: wr[1] }), ang });
  return { back: a.svg + h.back, front: h.front, svg: a.svg + h.svg, at: { ...h.at, elbow: a.elbow, armDir: a.dir } };
}

// ---------- the hump above and behind the head: shawl over the bent back, seen from the front
export function hunch(o) {
  const { x, y, k, w = 1, t = 0, wind = [0, 0] } = o, W = inkW(k), q = (a, b) => [x + a * w * k, y + b * k], br = 0.006 * Math.sin(t * 2.1);
  const T = [[-0.86, 0.34], [-0.8, 0.02], [-0.66, -0.2], [-0.42, -0.34 + br], [-0.2, -0.43 + br], [0, -0.455 + br], [0.22, -0.425 + br], [0.44, -0.33 + br], [0.67, -0.19], [0.82, 0.04], [0.87, 0.36]].map((p) => q(...p)), fr = []; for (let i = 0; i <= 22; i++) { const u = i / 22, a = lerp(0.9, -0.9, u), dn = 0.62 + 0.22 * Math.sin(Math.PI * u) + (i % 2 ? 0.09 + 0.06 * h2(i, 5) : 0) + 0.012 * Math.sin(t * 1.8 + i); fr.push([...q(a + wind[0] * (i % 2) * 0.3 + jj(i, 6, 0.02), dn + wind[1] * (i % 2) * 0.4), 1]); }
  const d = path([...T, ...fr], true), id = PE.uid("u"); let s = `<clipPath id="${id}"><path d="${d}"/></clipPath>` + inked(d, W, M.shawl, E.ink) + `<g clip-path="url(#${id})">`;
  for (let i = 0; i < 9; i++) { const a = -0.78 + i * 0.195, b = jj(i, 12, 0.03); s += fill(path([q(a * 0.75, -0.42), q(a * 0.92 + b, -0.1), q(a + b, 0.3), q(a * 0.96, 0.8), q(a * 0.96 + 0.07, 0.8), q(a + 0.09 + b, 0.3), q(a * 0.92 + 0.06, -0.1)], true), i % 2 ? M.shawlL : M.shawlD, i % 2 ? 0.55 : 0.9) + taper([q(a * 0.75, -0.4), q(a * 0.92 + b, -0.1), q(a + b, 0.3), q(a * 0.96, 0.75)], W * 0.8, M.shawlD); }
  // the spine pushes through the cloth
  for (let i = 0; i < 5; i++) { const u = i / 4, a = 0.016 * Math.sin(i * 2), b0 = -0.4 + br + u * 0.44, r = 0.07 + 0.02 * u, B = [[-r * 1.25 / w, b0 + r * 0.55], [-r * 0.75 / w, b0 - r * 0.35], [0, b0 - r * 0.72], [r * 0.8 / w, b0 - r * 0.32], [r * 1.25 / w, b0 + r * 0.55]].map(([p, z]) => q(p + a, z)); s += fill(path([...B, q(a, b0 + r * 0.35)], true), M.shawlL) + fill(path([q(a, b0 - r * 0.45), B[3], B[4], q(a + 0.02, b0 + r * 0.42)], true), M.shawlD, 0.8) + taper(B, W * 1.1, E.ink) + taper(B.slice(0, 4).map((p) => [p[0], p[1] + W * 0.9]), 0.011 * k, M.rimC, 0.85) + taper([B[0], q(a - r * 2.4 / w, b0 + r * 1.3), q(a - r * 3.6 / w, b0 + r * 2.6)], W * 0.8, M.shawlD) + taper([B[4], q(a + r * 2.4 / w, b0 + r * 1.3), q(a + r * 3.6 / w, b0 + r * 2.6)], W * 0.8, M.shawlD); }
  s += `</g>`;
  s += taper(T.slice(1, 5).map((p) => [p[0], p[1] + W]), 0.022 * k, M.rimC, 0.95) + taper(T.slice(6, 10).map((p) => [p[0], p[1] + W]), 0.022 * k, M.rimC, 0.95);
  return { svg: s, at: { shoulders: [q(-0.76, 0.12), q(0.77, 0.14)], neck: [x, y] } };
}
export function neckPiece(from, to, o = {}) {
  const { k, w0 = 0.2, w1 = 0.17 } = o, W = inkW(k), T = waxT(o.dark ?? 0.35), S = sample([from, [lerp(from[0], to[0], 0.5) + (o.bow ?? 0) * k, lerp(from[1], to[1], 0.5)], to], 6), z = band(S, (u) => lerp(w0, w1, u) * k), d = poly(z.all); let s = line(d, W * 2, E.ink) + fill(d, T.b) + fill(poly([...z.A, ...band(S, (u) => lerp(w0, w1, u) * k * 0.45).A.reverse()]), T.s2);
  S.forEach((p, i) => { if (!i || i === S.length - 1) return; const r = 0.07 * k; const b = path([[p[0] - r, p[1] + r * 0.5], [p[0] - r * 0.5, p[1] - r * 0.6], [p[0] + r * 0.4, p[1] - r * 0.6], [p[0] + r, p[1] + r * 0.5], [p[0], p[1] + r * 0.8]], true); s += fill(b, T.l) + line(b, W * 0.7, E.ink) + taper([z.A[i], [p[0] + 0.06 * k, p[1] + 0.03 * k]], W * 0.6, T.s2) + taper([z.B[i], [p[0] - 0.06 * k, p[1] + 0.03 * k]], W * 0.6, T.s2); });
  return s;
}

// ---------- every bust and close-up, in the numbers of its view
const V = PL.VIEWS;
const POSES = {
  faceIn(st, hd) {
    const v = V.FACE_IN.heads.her, { t, u = 1 } = st, e = ease(u), k = lerp(0.52, 1, e) * (st.k ?? v.k), x = lerp(st.x ?? v.x, st.x ?? v.x, e) + 14 * Math.sin(e * 3), y = lerp(1010, st.y ?? v.y, e) - 40 * Math.sin(Math.PI * e), H = herHead({ yaw: v.yaw, pitch: lerp(20, v.pitch, e), roll: 5 * (1 - e) + 1.2 * Math.sin(t * 0.8), t, k, x, y, suck: st.suck, talk: st.talk, light: { side: -1, dark: lerp(1, 0.9, e), warm: 0.4 + 0.5 * e, ...hd.light }, ...hd, ...(hd.light ? { light: { dark: 0.9, warm: 0.9, ...hd.light } } : {}) });
    const hk = lerp(0.62, 0.8, e) * 860, hu = hunch({ x: 540, y: lerp(620, 560, e), k: hk, w: 0.72, t }), sh = hu.at.shoulders, a1 = herArm(sh[0], [sh[0][0] - 190, 1760], { k: hk, bend: 0.14, sleeve: 0.34, t, owner: "her.R" }), a2 = herArm(sh[1], [sh[1][0] + 190, 1760], { k: hk, bend: -0.14, sleeve: 0.34, t, owner: "her.L" });
    return { back: a1.svg + a2.svg + hu.svg + H.back, front: H.front, hands: "", dust: H.dust, at: { ...H.at, shoulders: sh } };
  },
  read(st, hd) {
    const v = V.BOOK.heads.her, b = { ...V.BOOK.book, ...st.book }, { t, lean = 0 } = st, k = st.k ?? v.k, x = st.x ?? v.x, y = (st.y ?? v.y) + 4 * Math.sin(t * 1.1), H = herHead({ yaw: v.yaw, pitch: v.pitch, x, y, k, t, eyeL: [-0.75, 0.75], eyeR: [-0.55, 0.8], hair: 0.55, light: { side: -1, dark: 0.85, warm: 0.9 }, ...hd });
    const hu = hunch({ x: x + 60, y: y - 40, k: k * 0.95, w: 1.05, t }), sh = [[x - 300, y + 120], [x + 400, y + 130]], bk = book({ x: b.x, y: b.y, w: b.w, tilt: 0.42, ang: -7, thick: 0.09, rows: 6, t, shut: st.shut, turn: st.turn }), hold = bk.at.hold, pole = st.pole ?? -68;
    const lh = armHand(sh[0], null, { k: k * 0.92, at: bk.at.page(-1, 0.86, 0.6), ang: 50, pose: "hold", split: true, side: 1, bend: 0.42, elbow: 0.47, sleeve: 0.4, t, owner: "her.L", holding: "book" });
    const at = st.broomAt ?? [lerp(590, 880, 0.55), lerp(1660, 330, 0.55)], op = ramp(lean, 0.45, 0.62), aw = ramp(lean, 0.55, 1), from = sh[1]; let fs;
    if (op < 0.5) { fs = armHand(from, null, { k: k * 0.92, at, ang: 128, pose: "grip", pole, side: -1, bend: -0.12, sleeve: 0.42, t, owner: "her.R", holding: "broom" }); }
    else fs = armHand(from, [at[0] + 40 + 190 * aw, at[1] - 60 + 10 * aw], { k: k * 0.92, pose: "fist", to: "feel", u: ramp(lean, 0.5, 0.75), side: -1, bend: -0.12, sleeve: 0.42, t, owner: "her.R", wristBend: lerp(0, 14, aw) });
    return { back: hu.svg + H.back, front: H.front, hands: lh.back + bk.back + lh.front + bk.front + fs.svg, dust: H.dust, at: { ...H.at, fist: fs, book: bk.at, holdBook: lh.back + bk.back + lh.front + bk.front } };
  },
  finger(st) {
    const f = V.PAGE.finger, { t, u = 0, lift = 0, tap = 0 } = st, k = st.k ?? 515, tp = st.tip ?? [lerp(f.from[0], f.to[0], clamp(u)), lerp(f.from[1], f.to[1], clamp(u))], up = lift * 0.16 * k + Math.abs(Math.sin(tap * Math.PI * 2)) * 0.05 * k, at = [tp[0] + up * 0.35, tp[1] - up], from = st.from ?? [1260, tp[1] * 0.45 + 1010], h = armHand(from, null, { k, at, pose: "point", side: 1, bend: 0.05, sleeve: 0.34, t, owner: "her.R", ang: st.ang ?? 180 + 24 + 6 * clamp(u), edge: true, light: { cold: [0, -1], warm: [-0.4, 0.9] } });
    const sh = fill(path([[tp[0] - 0.02 * k, tp[1] + 0.02 * k], [tp[0] + 0.2 * k, tp[1] + 0.05 * k + up * 0.4], [tp[0] + 0.5 * k, tp[1] + 0.24 * k + up * 0.4], [tp[0] + 0.62 * k, tp[1] + 0.42 * k], [tp[0] + 0.4 * k, tp[1] + 0.3 * k], [tp[0] + 0.15 * k, tp[1] + 0.1 * k]], true), E.ink, 0.35);
    return { back: "", front: "", hands: sh + h.svg, dust: "", at: { ...h.at, tip: at } };
  },
  eyeRoll(st, hd) {
    const v = V.EYE_ROLL.heads.her, { t, away = 0 } = st, sc = st.scan ?? t, u = (sc * 0.62) % 1, rx = u < 0.82 ? lerp(-0.5, 0.35, Math.floor(u / 0.82 * 5) / 4) : lerp(0.35, -0.5, ease((u - 0.82) / 0.18)), rd = [rx, 0.74 + 0.02 * Math.sin(sc * 9)], a = ease(away), aw = [lerp(rd[0], -0.62, a) - 0.25 * Math.sin(Math.PI * a), lerp(rd[1], 0.98, a) - 0.2 * Math.sin(Math.PI * a)];
    const H = herHead({ x: st.x ?? v.x, y: st.y ?? v.y, k: st.k ?? v.k, yaw: v.yaw, pitch: v.pitch, roll: st.roll ?? -2, t, eyeL: aw, eyeR: rd, slit: [lerp(0.45, 0.2, a), 0.45], lid: [lerp(0.2, 0.04, a), 0.24], suck: lerp(breath(t), 0.15, a), hair: 0.9, eyeScale: 1.18, light: { side: -1, dark: 0.85, warm: 1, cold: 0.8 }, ...hd });
    return { back: H.back, front: H.front, hands: "", dust: a > 0.6 ? "" : H.dust, at: H.at };
  },
  air(st) {
    const h = V.AIR.hand, { t, reach = 1, close = 0 } = st, e = ease(reach), k = st.k ?? h.k, p = [lerp(h.from[0], h.to[0], e), lerp(h.from[1], h.to[1], e) - 60 * Math.sin(Math.PI * e)], dr = 146, gr = [p[0] + 0.33 * k * 0.55, p[1] - 0.33 * k * 0.36], from = st.from ?? [1330, 260 + 60 * e], a = armHand(from, gr, { k, pose: "feel", to: "open", u: ramp(reach, 0.4, 0.9), close, side: st.side ?? 1, bend: 0.05, sleeve: 0.36, t, owner: "her.L", ang: dr + 4 * Math.sin(t * 1.3) * (1 - close), edge: true });
    return { back: "", front: "", hands: a.svg, dust: "", at: a.at };
  },
  bag(st, hd) {
    const v = V.BAG.heads.her, { t, open = 1 } = st, bl = st.blow ?? open, e = ease(bl), k = (st.k ?? v.k) * lerp(0.94, 1, e), x = st.x ?? v.x, y = (st.y ?? v.y) - 30 * e, H = herHead({ x, y, k, yaw: v.yaw, pitch: lerp(8, -4, e), roll: 2 * Math.sin(t * 9) * open * (1 - open), t, open, wind: [0.12 * Math.sin(t * 11) * e, -0.62 * e], hair: 0.9, slit: lerp(0.4, 0.08, e), lid: 0, light: { side: -1, dark: lerp(0.8, 0.55, e), warm: 0.7 }, ...hd });
    const hu = hunch({ x, y: y - 110, k: k * 0.8, w: 0.86, t: t * 3, wind: [0.2 * Math.sin(t * 13), -0.5 * e] }), sh = hu.at.shoulders, arm = (i, sd) => { const f = [x + sd * 0.36 * k, y - 0.1 * k], w0 = [x + sd * 0.72 * k, y + 0.5 * k], w1 = [x + sd * (0.5 + 0.012 * Math.sin(t * 9 + i)) * k, y - 0.44 * k], to = [lerp(w0[0], w1[0], e) + sd * 0.16 * Math.sin(Math.PI * e) * k, lerp(w0[1], w1[1], e)]; return armHand(f, to, { k: k * 0.62, pose: "feel", to: "open", u: e, spread: lerp(1, 1.35, e), side: -sd, bend: sd * 0.14, sleeve: 0.52, rag: [sd * 0.2 * e, -0.5 * e], t, owner: sd < 0 ? "her.R" : "her.L" }).svg; };
    return { back: arm(0, -1) + arm(1, 1) + hu.svg + H.back, front: H.front, hands: "", dust: H.pour || H.dust, at: { ...H.at, shoulders: sh } };
  },
  eye(st, hd) {
    const { t, down = 1, roll: rr = 0 } = st, e = ease(down), a = ease(rr), late = ramp(rr, 0.35, 1), k = st.k ?? 1900, ex = st.x ?? 500, ey = (st.y ?? 560) - 1250 * (1 - e) - 90 * late, x = ex + 0.36 * k + 60 * late, y = ey + 0.17 * k;
    const H = herHead({ x, y, k, yaw: lerp(2, 9, late), pitch: 6, roll: -5 + 3 * late, t, eyeL: [lerp(-0.12, 0.92, a), lerp(0.62, -0.75, a)], eyeR: [0.1, 0.5], slit: lerp(0.5, 0.07, ramp(down, 0.75, 1)) + 0.4 * a, lid: 0.03, eyeScale: [1.45, 1], suck: 0.25 * (1 - e), hair: 0.6, light: { side: -1, dark: 0.9, warm: 1, cold: 1 }, ...hd });
    return { back: H.back, front: H.front, hands: "", dust: "", at: H.at };
  },
};
export const HER_POSES = Object.keys(POSES);
export function her(pose, st = {}, head = {}) { setLod(false); const hv = { faceIn: "FACE_IN", read: "BOOK", eyeRoll: "EYE_ROLL", bag: "BAG", eye: "EYE" }[pose]; if (hv && !head.neckBase) head = { ...head, owner: "her", neckAbove: 0.28 };
  const f = POSES[pose]; if (!f) throw new Error(`her: no pose "${pose}" (have ${HER_POSES.join(", ")})`); let r = f({ t: 0, ...st }, head); const z = (q) => K.slim(q, 1); r = { ...r, back: z(r.back), front: z(r.front), hands: z(r.hands), dust: z(r.dust) }; return { ...r, svg: r.back + r.front + r.hands + r.dust }; }
