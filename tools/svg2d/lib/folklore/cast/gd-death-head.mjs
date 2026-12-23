// Godfather Death: DEATH'S HEAD, the face in the wall, the candle stumps with sleeping faces, the coat close up (D1, 23 Dec 2026). A GRANDFATHER MADE OF OLD CANDLE WAX.
// ============================== USAGE ==============================
//   import * as DH from "./folklore/cast/gd-death-head.mjs";   after GD.resetIds() + GD.mood(..) of the frame. Everything screen px, points are [x, y].
//   deathHead({ x, y (head CENTRE), k (px, wax rim to chin at jaw 0), yaw, pitch, roll, jaw 0..1 (0 hangs loose and long as on the sheet, 1 torn to the chest), want 0..1 (eye flames small -> tall), look: [lx, ly] (-1..1, the flames slide in the holes),
//     talk 0..1 (threads tremble, throat flames rise), shade -1 | 1 (which SCREEN half lies in black; values between slide the light round), rim: "cold" | "gold", lit 0..1 (0 = black shape with an edge and flames), wind -1..1 (smoke bends to that side), t, seed })
//     -> { back, front, smoke, light, at: { eyeL, eyeR, nose, mouth, chin, crown, neckTop } } (L / R = his own side; + at.neckR = half the neck's width there, at.hinge)
//     order: smoke (behind him, or over the set) -> back -> [neck, body: neck ends INSIDE at.neckTop] -> front -> light. In profile the neck joins the back of the skull at neckTop.
//   wallFace({ x, y (head centre when he is out), k, yaw, pitch, roll, side: 0 the wall faces us (12, 14) | 1 / -1 the wall stands at the screen right / left, seen from the side (20), out 0..1, jaw, want, look, talk, shade, rim, lit, t, seed }) -> the same parts.
//     out: 0 wet cracks + a drop, .3 swelling with one eye hole, .5 the flame lights, .8 half a face, jaw last, 1 out to the ears. Draw it straight on the wall (front). Backwards = the same way back.
//   stump({ x, y (middle of the stump), k (px, height of the stump), face: "oldman" | "bride" | "soldier" | "woman" | "youth" | "granny" | "jakob", lit 0..1 (its flame), glow 0..1 (only the wick glows), t, seed, roll }) -> { back, front, smoke, light, at: { wick, face } }
//   wickRope(pts, w, seed, { col, sway, t, char }) -> svg    one burnt candle wick: twisted cord, frayed charred end. pts = [[x, y], ...] 3+ points, top first; w = thickness px.
//   wickLayer({ x0, x1, y, len, w, n, seed, t, wind, col }) -> svg    a row of hanging wicks (an overlapping layer of the coat). Lay rows from the bottom up.
//   coatClose({ t, smoke 0..1, reveal 0..1 }) -> svg of the whole picture of shot 28 (GP.VIEWS.COAT).
// HOW IT WORKS: the head is a real solid (wax forms melted into each other), sampled per frame and traced into flat hand-cut shapes: every angle is right by itself. ~0.3 s a frame at k 520. Pure function of its numbers.
import * as GD from "../../legend-gd-look.mjs";
import * as GP from "../../legend-gd-plan.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, lerp, clamp, mix } = GD, D2R = Math.PI / 180;
const ss = (a, b, v) => { const u = Math.min(1, Math.max(0, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
const h1 = (i) => { let x = Math.imul((i | 0) ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
const h3 = (x, y, z) => h1(Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791));
const noise = (x, y, z) => { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), f = (v) => v * v * (3 - 2 * v), u = f(x - a), v = f(y - b), w = f(z - c), L = (p, q, s) => p + (q - p) * s;
  return L(L(L(h3(a, b, c), h3(a + 1, b, c), u), L(h3(a, b + 1, c), h3(a + 1, b + 1, c), u), v), L(L(h3(a, b, c + 1), h3(a + 1, b, c + 1), u), L(h3(a, b + 1, c + 1), h3(a + 1, b + 1, c + 1), u), v), w) * 2 - 1; };
const r1 = (v) => { const s = (Math.round(v * 10) / 10).toString(); return s.startsWith("0.") ? s.slice(1) : s.startsWith("-0.") ? "-" + s.slice(2) : s; };

// ---------------------------------------------------------------- the solid (head space: x screen right at yaw 0, y down, z to the viewer; 1 = hh)
// kinds: 0 round cone a -> b (r1, r2), 1 ellipsoid (centre a, radii b), 2 the candle column with rim and bowl.  ph 0 body, 1 cut, 2 wax on top (strands, drips), 3 black inside.  g = chain (parts of a chain do not swell where they meet)
let GID = 0;
const P = (t, ph, g, k, a, b, ra, rb) => { const q = { t, ph, g, k, ax: a[0], ay: a[1], az: a[2], bx: b[0], by: b[1], bz: b[2], r1: ra, r2: rb, cx: 0, cy: 0, cz: 0, R: 0, dx: 0, dy: 0, dz: 0, il: 0 };
  if (t === 0) { q.dx = b[0] - a[0]; q.dy = b[1] - a[1]; q.dz = b[2] - a[2]; const l2 = q.dx ** 2 + q.dy ** 2 + q.dz ** 2; q.il = l2 > 1e-9 ? 1 / l2 : 0; q.cx = (a[0] + b[0]) / 2; q.cy = (a[1] + b[1]) / 2; q.cz = (a[2] + b[2]) / 2; q.R = Math.sqrt(l2) / 2 + Math.max(ra, rb); }
  else if (t === 1) { q.cx = a[0]; q.cy = a[1]; q.cz = a[2]; q.R = Math.max(b[0], b[1], b[2]); } else { q.cy = -.22; q.R = .45; }
  return q; };
const chain = (ph, k, pts, rs) => { const g = ++GID, o = []; for (let i = 0; i < pts.length - 1; i++) o.push(P(0, ph, g, k, pts[i], pts[i + 1], rs[i], rs[i + 1])); return o; };
const ell = (ph, k, c, r) => [P(1, ph, ++GID, k, c, r, 0, 0)];
// a bent strand through 3 points: 5 points on it
const bend = (a, m, b, N = 5) => Array.from({ length: N }, (_, i) => { const u = i / (N - 1), v = 1 - u; return [0, 1, 2].map((c) => { const q = 2 * m[c] - (a[c] + b[c]) / 2; return v * v * a[c] + 2 * u * v * q + u * u * b[c]; }); });
const radii = (a, m, b, N = 5) => Array.from({ length: N }, (_, i) => { const u = i / (N - 1); return u < .5 ? lerp(a, m, ss(0, .5, u)) : lerp(m, b, ss(.5, 1, u)); });
// the broken rim: height and thickness round the head (angle 0 = front, + = his left = screen right)
const RIMN = 256, RIMY = new Float64Array(RIMN + 1), RIMT = new Float64Array(RIMN + 1);
for (let i = 0; i <= RIMN; i++) { const a = i / RIMN * Math.PI * 2; const g = (c, w) => { let d = Math.abs(a - c); d = Math.min(d, 2 * Math.PI - d); return Math.exp(-((d / w) ** 2)); };
  RIMY[i] = -.478 + .009 * Math.sin(2 * a + .8) + .007 * Math.sin(5 * a + 2) + .034 * g(.62, .1) + .012 * g(.85, .1) + .02 * g(4.9, .16); RIMT[i] = .03 + .005 * Math.sin(3 * a + 1) + .003 * Math.sin(7 * a) - .01 * g(.62, .12); }
const rimAt = (T, x, z) => { let a = Math.atan2(x, z) / (2 * Math.PI); if (a < 0) a += 1; a *= RIMN; const i = a | 0; return T[i] + (T[i + 1 > RIMN ? 0 : i + 1] - T[i]) * (a - i); };
const colR = (y) => y < -.3 ? lerp(.196, .186, ss(-.48, -.3, y)) : y < -.08 ? lerp(.186, .182, ss(-.3, -.08, y)) : lerp(.182, .105, ss(-.08, .1, y));
const smin = (a, b, k) => { const h = k - Math.abs(a - b); return h > 0 ? Math.min(a, b) - h * h * .25 / k : a < b ? a : b; };
const smax = (a, b, k) => -smin(-a, -b, k);
function column(x, y, z) { const q = Math.sqrt(x * x + z * z * 1.04), top = rimAt(RIMY, x, z), th = rimAt(RIMT, x, z);
  let d = smax(q - colR(y), top - y, .02); d = smax(d, y - .075, .09);
  const e = Math.hypot(q - .19, y - top - .004) - th; d = smin(d, e, .025);
  const bx = x / .166, by = (y + .505) / .075, bz = z / .166, k0 = Math.sqrt(bx * bx + by * by + bz * bz), k1 = Math.sqrt((bx / .166) ** 2 + (by / .075) ** 2 + (bz / .166) ** 2);
  return smax(d, -(k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -.07), .02) * .92; }
const S = { uncut: 0, wax: 0, black: 0 };
function dist(L, n, x, y, z) { let d = 9, g = 0, gd = 9, gk = 0, gp = 0, bl = 9, un = 9, pend = false;
  for (let i = 0; i <= n; i++) { const q = i < n ? L[i] : null;
    if (pend && (!q || q.g !== g)) { if (gp === 0) d = smin(d, gd, gk); else if (gp === 1) { if (un > 8) un = d; d = smax(d, -gd, gk); } else if (gp === 2) { if (un > 8) un = d; d = smin(d, gd, gk); } else bl = smin(bl, gd, gk); pend = false; gd = 9; }
    if (!q) break;
    let e; if (q.t === 0) { const px = x - q.ax, py = y - q.ay, pz = z - q.az; let h = (px * q.dx + py * q.dy + pz * q.dz) * q.il; h = h < 0 ? 0 : h > 1 ? 1 : h; const ex = px - h * q.dx, ey = py - h * q.dy, ez = pz - h * q.dz; e = Math.sqrt(ex * ex + ey * ey + ez * ez) - q.r1 - (q.r2 - q.r1) * h; }
    else if (q.t === 1) { const ex = (x - q.ax) / q.bx, ey = (y - q.ay) / q.by, ez = (z - q.az) / q.bz, k0 = Math.sqrt(ex * ex + ey * ey + ez * ez), fx = ex / q.bx, fy = ey / q.by, fz = ez / q.bz, k1 = Math.sqrt(fx * fx + fy * fy + fz * fz); e = k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -Math.min(q.bx, q.by, q.bz); }
    else e = column(x, y, z);
    if (e < gd) gd = e; g = q.g; gk = q.k; gp = q.ph; pend = true; }
  S.uncut = un > 8 ? d : un; S.wax = d; S.black = bl; return d < bl ? d : bl; }

// ---------------------------------------------------------------- the grandfather's face (his sculpt)
const EYE = { R: { c: [-.096, -.088, .155], r: [.07, .078, .095] }, L: { c: [.097, -.18, .155], r: [.063, .069, .095] } };   // R = his right = screen left: a hand's width lower
const NOSE = { pts: [[0, -.19, .172], [.002, -.13, .2], [.008, -.07, .226], [.015, -.015, .25], [.02, .03, .252], [.021, .062, .25], [.022, .098, .249]], r: [.02, .021, .024, .033, .037, .018, .009] };
const BODY = (() => { const o = [P(2, 0, ++GID, .03, [0, 0, 0], [0, 0, 0], 0, 0)];
  const add = (...a) => o.push(...a.flat());
  for (const [s, e] of [[-1, EYE.R], [1, EYE.L]]) { const [ex, ey] = e.c;
    add(chain(0, .035, bend([s * .026, ey - .108, .176], [ex, ey - .104, .164], [s * .182, ey - .03, .07]), radii(.022, .03, .022)));   // the sad brow: high inside, sinks outward
    add(chain(0, .03, bend([s * .03, ey - .158, .17], [ex, ey - .16, .156], [s * .168, ey - .1, .08]), radii(.006, .013, .008)));         // the fold above it
    add(ell(0, .035, [ex * 1.02, ey + .098, .146], [.054, .024, .028]));                                                                  // the bag under the eye
    add(ell(0, .05, [s * .138, ey + .125 - (s > 0 ? 0 : .012), .098], [.05, .046, .062])); }                                              // cheekbone
  add(chain(0, .028, NOSE.pts.slice(0, 5), NOSE.r.slice(0, 5)));
  add(ell(0, .02, [-.026, .018, .216], [.024, .023, .03]), ell(0, .02, [.056, .014, .214], [.022, .022, .03]));
  add(ell(0, .05, [.004, .055, .125], [.1, .04, .08]));                                                                                  // long upper lip
  for (const s of [-1, 1]) o.push(...ell(1, .05, [s * .222, -.2, .0], [.036, .095, .085]));                                                // temples sunken
  for (const e of [EYE.R, EYE.L]) o.push(...ell(1, .026, e.c, e.r));
  o.push(...chain(2, .012, NOSE.pts.slice(4), NOSE.r.slice(4)));
  return o; })();
const cast0 = (L, y, a) => { const sx = Math.sin(a), sz = Math.cos(a); let r = .48; for (let i = 0; i < 60; i++) { const d = dist(L, L.length, sx * r, y, sz * r); if (d < .0008) break; r -= d * .8; if (r < .02) break; } return [sx * r, y, sz * r]; };
const onSkin = (a, y, up = 0) => { const p = cast0(BODY, y, a), l = Math.hypot(p[0], p[2]) || 1; return [p[0] + p[0] / l * up, y, p[2] + p[2] / l * up]; };
// strands: [side, top, middle, bottom, r top, mid, bottom, blend]; the bottoms ride on the jaw
const STR = [[-1, [-.082, .06, .15], [-.088, .23, .158], [-.052, .41, .14], .022, .0095, .017], [1, [.084, .045, .15], [.084, .22, .16], [.052, .41, .14], .021, .012, .018],
  [-1, [-.132, .03, .1], [-.122, .24, .092], [-.066, .43, .1], .03, .0125, .022], [1, [.132, -.01, .105], [.123, .21, .1], [.066, .43, .1], .03, .0105, .022],
  [-1, [-.158, .0, .0], [-.136, .22, -.012], [-.066, .44, .035], .04, .02, .03], [1, [.16, -.05, .0], [.14, .2, -.012], [.066, .44, .035], .04, .022, .03],
  [-1, [-.146, .05, .06], [-.128, .17, .055], [-.108, .3, .03], .016, .006, .008], [1, [.106, .04, .135], [.1, .16, .13], [.084, .3, .118], .014, .006, .009]];
// wax that ran down and set: [angle, y top, length, r]; H = hangs free from there (cheek, brow end)
const SET = [[-1.0, -.45, .13, .018], [-.5, -.45, .075, .016], [-.2, -.45, .125, .0195], [.36, -.44, .07, .016], [.92, -.44, .17, .019], [1.5, -.45, .09, .017], [-1.62, -.45, .19, .02], [-2.3, -.45, .11, .017], [2.1, -.45, .16, .018], [2.9, -.45, .1, .017]];
const setDrip = (a, y0, len, r, up = .2) => { const N = 4, pts = Array.from({ length: N }, (_, i) => onSkin(a + .02 * Math.sin(i * 2 + a * 9), y0 + len * i / (N - 1), r * up)); return { pts, rs: [r * .95, r * .7, r * .78, r * 1.18] }; };
const SETD = SET.map((s) => setDrip(...s));
// living wax: [angle, y0, run, r, period, phase]
const RUN = [[-.74, -.45, .2, .013, 7.3, .1], [.62, -.39, .13, .013, 9.1, .45], [-1.3, -.45, .24, .014, 8.2, .72], [1.2, -.45, .22, .013, 6.7, .3], [.1, -.45, .1, .012, 11, .62]];
const runDrip = ([a, y0, len, r, T, ph], t, seed) => { const u = ((t / T + ph + h1(seed * 31 + Math.round(a * 100))) % 1 + 1) % 1, grow = ss(0, .2, u), go = Math.pow(ss(.12, .7, u), 1.4), sink = 1 - ss(.72, 1, u), rr = r * grow * sink; if (rr < .0016) return null;
  const y1 = y0 + .012 + len * go, N = 4, pts = Array.from({ length: N }, (_, i) => onSkin(a, lerp(y0, y1, i / (N - 1)), rr * .25)); return { pts, rs: [rr * .8, rr * .62, rr * .72, rr * 1.2] }; };

function sculpt(o, g) { const j = clamp(o.jaw), tk = clamp(o.talk), t = o.t, sd = o.seed, dy = .2 * j + tk * .012 * (1 + Math.sin(t * 17)) , wide = 1 + .28 * j;
  // the loose jaw hangs half the way toward real down
  const sway = .006 * Math.sin(t * .9 + sd) + .004 * Math.sin(t * 1.7), gx = clamp(g[0], -.5, .5) * .3 + sway, gz = clamp(g[2], -.6, .8) * .3;
  const J = (p, f = 1) => { const u = ss(.03, .45, p[1]) * f; return [p[0] * lerp(1, wide, Math.sin(Math.min(1, u) * Math.PI) * .9 + u * .1) + gx * u * .45, p[1] + dy * u, p[2] + gz * u * .45]; };
  const L = [...BODY], lines = [], strands = [];
  STR.forEach(([s, a, m, b, ra, rm, rb], i) => { const thin = 1 - .32 * j, A = J(a), Mi = J(m), B = J(b), pts = bend(A, Mi, B, 6), rs = radii(ra, rm * thin, rb, 6); L.push(...chain(2, i > 5 ? .014 : .03, pts, rs)); strands.push({ pts, rs }); });
  const chin = J([0, .448, .1]);
  L.push(...ell(2, .03, chin, [.06, .046, .055]));
  L.push(...chain(2, .02, bend(J([-.052, .4, .138]), J([0, .43, .158]), J([.052, .4, .138]), 5), radii(.017, .014, .017)));
  // chin drips hang along real down
  const drips = []; [[-.034, .013, .075, .011, 8.3, .2], [.004, .03, .15, .0125, 6.1, .55], [.04, .008, .06, .01, 9.4, .8]].forEach(([dx, dz, len, r, T, ph], i) => { const u = ((t / T + ph + h1(sd * 17 + i)) % 1 + 1) % 1, ln = len * (.45 + .75 * ss(0, .8, u) - .75 * ss(.8, .86, u) * 1 + .0), a = [chin[0] + dx, chin[1] + .03, chin[2] + dz], bul = 1 + .5 * ss(.45, .8, u) * (1 - ss(.8, .84, u));
    const pts = [0, .4, .8, 1].map((v) => [a[0] + g[0] * ln * v, a[1] + g[1] * ln * v, a[2] + g[2] * ln * v]); L.push(...chain(2, .02, pts, [r * 1.25, r * .5, r * .62, r * .9 * bul])); drips.push({ a, end: pts[3], r, u, T, ln }); });
  const run = []; for (const s of SETD) { L.push(...chain(2, .009, s.pts, s.rs)); run.push(s); }
  for (const s of RUN) { const d = runDrip(s, t, sd); if (d) { L.push(...chain(2, .009, d.pts, d.rs)); run.push(d); } }
  L.push(...chain(3, .02, [J([0, .06, .055]), J([0, .16, .05]), J([0, .28, .05]), J([0, .415, .075])], [.09, .092 * wide, .078 * wide, .042]));
  return { L, J, chin, drips, run, strands }; }

// ---------------------------------------------------------------- sampling and tracing
const rot = (yaw, pitch) => { const cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), cp = Math.cos(pitch * D2R), sp = Math.sin(pitch * D2R);
  return { f: ([x, y, z]) => { const Y = y * cp + z * sp, Z = z * cp - y * sp; return [x * cy + Z * sy, Y, Z * cy - x * sy]; }, inv: ([X, Y, Zz]) => { const x = X * cy - Zz * sy, Z = X * sy + Zz * cy; return [x, Y * cp - Z * sp, Y * sp + Z * cp]; } }; };
const Z0 = .82, Z1 = -.62;
function sample(L, R, box, c, wall) { // box in hh (unrolled screen), c = cell in hh
  const nx = Math.max(4, Math.ceil((box[2] - box[0]) / c) + 1), ny = Math.max(4, Math.ceil((box[3] - box[1]) / c) + 1), T = 8, tx = Math.ceil(nx / T), ty = Math.ceil(ny / T);
  const B = L.map((q) => { const p = R.f([q.cx, q.cy, q.cz]); return { q, x: p[0], y: p[1], R: q.R + q.k + .012 }; }), tiles = [];
  for (let j = 0; j < ty; j++) for (let i = 0; i < tx; i++) { const x0 = box[0] + i * T * c - c, x1 = x0 + (T + 2) * c, y0 = box[1] + j * T * c - c, y1 = y0 + (T + 2) * c;
    tiles.push(B.filter((b) => { const dx = Math.max(x0 - b.x, 0, b.x - x1), dy = Math.max(y0 - b.y, 0, b.y - y1); return dx * dx + dy * dy < b.R * b.R; }).map((b) => b.q)); }
  const d3 = R.inv([0, 0, -1]), ax = R.inv([1, 0, 0]), ay = R.inv([0, 1, 0]), az = R.inv([0, 0, 1]), wn = wall ? wall.n : null;
  const full = (l, x, y, z) => { let d = dist(l, l.length, x, y, z); if (wn) { const w = x * wn[0] + y * wn[1] + z * wn[2] - wall.off; S.wallHead = d; d = smin(d, w, wall.k); } return d; };
  const H = { cls: 0, z: 0, x: 0, y: 0, hz: 0, l: null };
  const cast = (X, Y) => { const i = clamp(Math.floor((X - box[0]) / c / T), 0, tx - 1), j = clamp(Math.floor((Y - box[1]) / c / T), 0, ty - 1), l = tiles[j * tx + i]; H.cls = 0; H.l = l; if (!l.length) return 0;
    let px = X * ax[0] + Y * ay[0] + Z0 * az[0], py = X * ax[1] + Y * ay[1] + Z0 * az[1], pz = X * ax[2] + Y * ay[2] + Z0 * az[2], s = 0;
    for (let q = 0; q < 70; q++) { const d = full(l, px, py, pz); if (d < .0011) { H.z = Z0 - s; H.x = px; H.y = py; H.hz = pz;
        if (wn && S.wallHead > wall.k * wall.edge(px, py, pz)) return H.cls = 0;
        return H.cls = S.black < S.wax ? 2 : 1; } const e = Math.max(d * .88, .0008); s += e; if (s > Z0 - Z1) return 0; px += d3[0] * e; py += d3[1] * e; pz += d3[2] * e; } H.z = Z0 - s; H.x = px; H.y = py; H.hz = pz; return H.cls = 0; };
  const N = nx * ny, cls = new Uint8Array(N), z = new Float64Array(N).fill(-9), nxs = new Float64Array(N), nys = new Float64Array(N), nzs = new Float64Array(N), ao = new Float64Array(N), dep = new Float64Array(N), hp = new Float64Array(N * 3), e = .007;
  for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const q = j * nx + i, cl = cast(box[0] + i * c, box[1] + j * c); if (!cl) continue; cls[q] = cl; z[q] = H.z; const l = H.l, x = H.x, y = H.y, w = H.hz; hp[q * 3] = x; hp[q * 3 + 1] = y; hp[q * 3 + 2] = w; if (cl === 2) continue; dep[q] = Math.max(0, -S.uncut);
    const a = full(l, x + e, y - e, w - e), b = full(l, x - e, y - e, w + e), d = full(l, x - e, y + e, w - e), f = full(l, x + e, y + e, w + e); let u = a - b - d + f, v = -a - b + d + f, s = -a + b - d + f; const m = Math.hypot(u, v, s) || 1; u /= m; v /= m; s /= m;
    const n = R.f([u, v, s]); nxs[q] = n[0]; nys[q] = n[1]; nzs[q] = n[2]; ao[q] = clamp(full(l, x + u * .045, y + v * .045, w + s * .045) / .045); }
  return { nx, ny, c, box, cls, z, nxs, nys, nzs, ao, dep, hp, cast, H }; }
// marching squares -> closed loops; cross(i, j) = where between node i and node j (0..1)
function loops(G, ins, cross) { const { nx, ny, c, box } = G, nb = new Map(), pos = new Map();
  const add = (a, b) => { (nb.get(a) ?? nb.set(a, []).get(a)).push(b); (nb.get(b) ?? nb.set(b, []).get(b)).push(a); };
  const E1 = (i, j, hor) => { const id = (j * nx + i) * 2 + (hor ? 0 : 1); if (!pos.has(id)) { const a = j * nx + i, b = hor ? a + 1 : a + nx, u = clamp(ins(a) ? cross(a, b) : 1 - cross(b, a), .02, .98); pos.set(id, [box[0] + (i + (hor ? u : 0)) * c, box[1] + (j + (hor ? 0 : u)) * c]); } return id; };
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const q = j * nx + i, a = ins(q), b = ins(q + 1), d = ins(q + nx + 1), f = ins(q + nx), m = (a ? 1 : 0) | (b ? 2 : 0) | (d ? 4 : 0) | (f ? 8 : 0); if (!m || m === 15) continue;
    const t = () => E1(i, j, true), r = () => E1(i + 1, j, false), bo = () => E1(i, j + 1, true), l = () => E1(i, j, false);
    if (m === 1 || m === 14) add(l(), t()); else if (m === 2 || m === 13) add(t(), r()); else if (m === 4 || m === 11) add(r(), bo()); else if (m === 8 || m === 7) add(bo(), l()); else if (m === 3 || m === 12) add(l(), r()); else if (m === 6 || m === 9) add(t(), bo()); else if (m === 5) { add(l(), t()); add(r(), bo()); } else { add(t(), r()); add(bo(), l()); } }
  const out = [], seen = new Set(); for (const id of nb.keys()) { if (seen.has(id)) continue; const lp = []; let cur = id, prev = -1; while (cur !== undefined && !seen.has(cur)) { seen.add(cur); lp.push(pos.get(cur)); const n = nb.get(cur), nxt = n.find((v) => v !== prev && !seen.has(v)); prev = cur; cur = nxt; } if (lp.length > 3) out.push(lp); }
  return out; }
const smooth = (p, closed, n = 1) => { for (let r = 0; r < n; r++) p = p.map((q, i) => { if (!closed && (i === 0 || i === p.length - 1)) return q; const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length]; return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4]; }); return p; };
function rdp(p, tol) { const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1; const st = [[0, p.length - 1]]; while (st.length) { const [a, b] = st.pop(); let m = 0, k = -1; const dx = p[b][0] - p[a][0], dy = p[b][1] - p[a][1], l = Math.hypot(dx, dy); for (let i = a + 1; i < b; i++) { const d = l > 1e-6 ? Math.abs((p[i][0] - p[a][0]) * dy - (p[i][1] - p[a][1]) * dx) / l : Math.hypot(p[i][0] - p[a][0], p[i][1] - p[a][1]); if (d > m) { m = d; k = i; } } if (m > tol) { keep[k] = 1; st.push([a, k], [k, b]); } } return p.filter((_, i) => keep[i]); }
const relPath = (p, closed) => { let x = Math.round(p[0][0] * 10), y = Math.round(p[0][1] * 10), s = `M${r1(x / 10)},${r1(y / 10)}l`, first = true; for (let i = 1; i < p.length; i++) { const X = Math.round(p[i][0] * 10), Y = Math.round(p[i][1] * 10); if (X === x && Y === y) continue; const a = r1((X - x) / 10), b = r1((Y - y) / 10); s += (first || a[0] === "-" ? "" : " ") + a + (b[0] === "-" ? "" : ",") + b; first = false; x = X; y = Y; } return first ? "" : s + (closed ? "Z" : ""); };
const area = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return Math.abs(a) / 2; };
// a stroke that swells in the middle and dies at its ends, as a filled shape
const brush = (p, w, a = .15, b = .15) => { if (p.length < 2) return ""; const N = p.length, l = [], r = []; let len = 0; const cum = [0]; for (let i = 1; i < N; i++) cum.push(len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); if (len < 1.2) return "";
  for (let i = 0; i < N; i++) { const A = p[Math.max(0, i - 1)], B = p[Math.min(N - 1, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], m = Math.hypot(dx, dy) || 1, u = cum[i] / len, ww = Math.max(.25, w / 2 * Math.min(1, a + (1 - a) * u / .35, b + (1 - b) * (1 - u) / .45)); l.push([p[i][0] - dy / m * ww, p[i][1] + dx / m * ww]); r.push([p[i][0] + dy / m * ww, p[i][1] - dx / m * ww]); }
  return relPath(l.concat(r.reverse()), true); };

// ---------------------------------------------------------------- drawing on his skin (head-space lines; only what the eye sees is drawn)
const skinLine = (pts, up = .002, N = 3) => { const o = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < N; j++) { const u = j / N; o.push(onSkin(lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u), up)); } o.push(onSkin(...pts[pts.length - 1], up)); return o; };
const curve = (P0, m) => { const o = [], n = P0.length; for (let a = 0; a < n - 1; a++) for (let i = 0; i < m; i++) { const f = i / m, p0 = P0[Math.max(0, a - 1)], p1 = P0[a], p2 = P0[a + 1], p3 = P0[Math.min(n - 1, a + 2)]; o.push(p1.map((_, c) => .5 * (2 * p1[c] + (p2[c] - p0[c]) * f + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * f * f + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * f * f * f))); } o.push(P0[n - 1]); return o; };
const rad = (x, y) => Math.asin(clamp(x / .19, -1, 1));
const FACE = (() => { const o = []; const L = (w, pts, c = "ink", d = 0, a = .15, b = .15) => o.push({ w, p: skinLine(a === .9 || pts.length < 3 ? pts : curve(pts, 4)), c, d, a, b });
  // cracks: jagged, branching; d = detail level that shows them (0 always, 1 from k 260, 2 from k 420, 3 from k 800)
  const cr = (w, pts, d = 0) => L(w, pts, "ink", d, .9, .1);
  cr(0.0075, [[.4, -.44], [.36, -.405], [.42, -.375], [.33, -.345], [.37, -.31], [.3, -.29]]); cr(0.0048, [[.36, -.405], [.24, -.41], [.19, -.385], [.08, -.39]]); cr(0.0048, [[.33, -.345], [.48, -.34], [.55, -.315], [.66, -.32]]); cr(0.0034, [[.42, -.375], [.55, -.39], [.62, -.38]], 1); cr(0.0034, [[.24, -.41], [.2, -.43]], 1); cr(0.0034, [[.48, -.34], [.52, -.3]], 1);
  cr(0.0061, [[-.62, -.37], [-.55, -.335], [-.6, -.3], [-.5, -.265], [-.53, -.235]]); cr(0.0041, [[-.55, -.335], [-.42, -.33], [-.36, -.305]]); cr(0.0041, [[-.6, -.3], [-.74, -.29], [-.8, -.265]], 1); cr(0.0027, [[-.5, -.265], [-.4, -.255]], 1);
  cr(0.0054, [[1.5, -.36], [1.42, -.32], [1.5, -.28], [1.4, -.24]]); cr(0.0034, [[1.42, -.32], [1.26, -.31]], 1); cr(0.0054, [[-1.5, -.24], [-1.58, -.2], [-1.48, -.16], [-1.55, -.12]]); cr(0.0034, [[-1.58, -.2], [-1.75, -.19]], 1); cr(0.0054, [[2.3, -.35], [2.2, -.27], [2.32, -.2], [2.22, -.1]]); cr(0.0054, [[-2.3, -.38], [-2.4, -.3], [-2.28, -.22], [-2.36, -.14]]);
  for (const s of [-1, 1]) { const e = s < 0 ? EYE.R : EYE.L, cx = rad(e.c[0]) * 1.02, cy = e.c[1];
    L(.009, [[s * .1, cy - .118], [cx * .7, cy - .128], [cx * 1.3, cy - .105], [cx * 1.95, cy - .052]], "ink", 0);            // brow fold
    L(.006, [[s * .12, cy - .165], [cx * .75, cy - .178], [cx * 1.35, cy - .155], [cx * 1.8, cy - .115]], "ink", 1);
    L(.009, [[s * .06, cy - .1], [s * .045, cy - .06], [s * .09, cy - .02]], "ink", 0);                                         // frown beside the nose root
    L(.009, [[cx * .5, cy + .078], [cx * .9, cy + .097], [cx * 1.35, cy + .088], [cx * 1.75, cy + .05]], "ink", 0);           // bags
    L(.007, [[cx * .55, cy + .1], [cx * .95, cy + .124], [cx * 1.4, cy + .112], [cx * 1.8, cy + .075]], "ink", 0);
    L(.005, [[cx * .8, cy + .15], [cx * 1.15, cy + .153], [cx * 1.45, cy + .138]], "ink", 2);
    for (let i = 0; i < 3; i++) L(.0036, [[cx * 2.0, cy - .008 + i * .02], [cx * 2.25, cy - .008 + i * .028], [cx * 2.5, cy + .004 + i * .038]], "ink", i % 2 ? 2 : 1);   // crow's feet
    L(.01, [[s * .24, .012], [s * .36, .034], [s * .43, .075]], "ink", 0, .1, .4); L(.0055, [[s * .8, cy + .15], [s * .86, cy + .19], [s * .84, cy + .23]], "ink", 1); }                     // cheek folds
  for (let i = 0; i < 3; i++) L(.005, [[-.3 + i * .03, -.375 + i * .022], [-.12, -.366 + i * .022], [.06 - i * .05, -.352 + i * .02]], "ink", 2);
  // hand hatching: short strokes down the wax
  for (let i = 0; i < 150; i++) { const a = (h1(i * 7 + 3) * 2 - 1) * 2.7, y = -.43 + .47 * h1(i * 7 + 4), l = .018 + .04 * h1(i * 7 + 5); L(.0032 + .002 * h1(i), [[a, y], [a + .02 * (h1(i + 9) - .5), Math.min(.06, y + l)]], i % 3 ? "S" : "D", i < 60 ? 1 : 2); }
  for (let i = 0; i < 46; i++) { const a = (i / 46 * 2 - 1) * Math.PI + .1 * h1(i), y = -.448 + .02 * h1(i + 50); L(.006 + .005 * h1(i + 77), [[a, y], [a + .01, y + .02 + .05 * h1(i + 31)]], "soot", 1, 1, 0); }
  return o; })();
const PORES = Array.from({ length: 260 }, (_, i) => ({ p: onSkin((h1(i * 5 + 900) * 2 - 1) * 1.5, -.42 + .48 * h1(i * 5 + 901), .001), r: .0016 + .0026 * h1(i * 5 + 902) ** 2 }));
// wicks: foot in the bowl, three bends, thickness
const WICKS = [[-.105, .035, -.03, .13, .0125], [-.052, -.045, .012, .125, .011], [.012, .055, -.02, .15, .0145], [.066, -.06, .02, .13, .0115], [.112, .03, .035, .115, .0125], [.02, -.115, -.015, .1, .0105]].map(([x, z, lean, h, w], i) => ({ w, p: [[x, -.436, z], [x + lean * .1 + .01 * (i % 2 ? 1 : -1), -.47, z], [x + lean * .5 - .012 * (i % 2 ? 1 : -1), -.436 - h * .55, z + .004], [x + lean, -.436 - h * .85, z], [x + lean * 1.4 + .012 * (i % 3 - 1), -.436 - h, z - .003]] }));

const flameShape = (x, y, w, h, up, lean = 0) => { const sx = -up[1], sy = up[0], p = (a, b) => [x + sx * a * w + up[0] * b * h + sx * lean * b * b * w, y + sy * a * w + up[1] * b * h + sy * lean * b * b * w], q = [p(0, 0), p(.62, .03), p(.62, .42), p(.2, .62), p(.05, 1), p(-.05, .72), p(-.66, .5), p(-.6, .03)], f = (v) => r1(v[0]) + "," + r1(v[1]); return `M${f(q[0])}C${f(q[1])} ${f(q[2])} ${f(p(.3, .6))}C${f(q[3])} ${f(p(.06, .85))} ${f(q[4])}C${f(p(-.02, .84))} ${f(p(-.22, .72))} ${f(p(-.34, .56))}C${f(q[6])} ${f(q[7])} ${f(q[0])}Z`; };
const flick = (t, s) => .5 + .26 * Math.sin(t * 7.3 + s * 2.1) + .16 * Math.sin(t * 12.7 + s * 4.7) + .08 * Math.sin(t * 21 + s);

function render(o, wall) {
  const k = o.k, R = rot(o.yaw, o.pitch), cr = Math.cos(o.roll * D2R), sr = Math.sin(o.roll * D2R), g = R.inv([sr, cr, 0]), up = [0, -1], det = k < 260 ? 0 : k < 420 ? 1 : k < 800 ? 2 : 3;
  const scr = ([x, y]) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k], pj = (p) => scr(R.f(p));
  const Sc = sculpt(o, g), L = Sc.L;
  // the box he fills, cut to the picture
  let b = [9, 9, -9, -9]; for (const q of L) { const p = R.f([q.cx, q.cy, q.cz]), r = q.R + .02; b = [Math.min(b[0], p[0] - r), Math.min(b[1], p[1] - r), Math.max(b[2], p[0] + r), Math.max(b[3], p[1] + r)]; }
  b = [Math.max(b[0], -.48), Math.max(b[1], -.72), Math.min(b[2], .56), Math.min(b[3], 1.1)]; if (b[0] < -.47) b[0] = -.47;
  const [fw, fh] = o.frame ?? [GD.W, GD.H], un = (X, Y) => { const u = (X - o.x) / k, v = (Y - o.y) / k; return [u * cr + v * sr, -u * sr + v * cr]; }, cs = [un(-95, -95), un(fw + 95, -95), un(-95, fh + 95), un(fw + 95, fh + 95)];
  b = [Math.max(b[0], Math.min(...cs.map((c) => c[0]))), Math.max(b[1], Math.min(...cs.map((c) => c[1]))), Math.min(b[2], Math.max(...cs.map((c) => c[0]))), Math.min(b[3], Math.max(...cs.map((c) => c[1])))];
  const cell = clamp(k / 130, 1.7, 6) / k, at = {};
  for (const [n, p] of [["eyeL", [EYE.L.c[0], EYE.L.c[1], .1]], ["eyeR", [EYE.R.c[0], EYE.R.c[1], .1]], ["nose", NOSE.pts[4]], ["mouth", Sc.J([0, .22, .13])], ["chin", [Sc.chin[0], Sc.chin[1] + .045, Sc.chin[2]]], ["crown", [0, -.48, 0]], ["neckTop", [0, -.1, -.1]], ["hinge", [0, .02, -.05]]]) at[n] = pj(p); at.neckR = .13 * k;
  if (b[2] - b[0] < cell * 4 || b[3] - b[1] < cell * 4) return { back: "", front: "", smoke: "", light: "", at };
  b = [Math.floor(b[0] / cell) * cell, Math.floor(b[1] / cell) * cell, b[2], b[3]];   // the net is nailed to him, not to the picture: nothing crawls
  const G = sample(L, R, b, cell, wall ? wall(R) : null), { nx, ny, cls, z } = G, X = (q) => b[0] + (q % nx) * cell, Y = (q) => b[1] + Math.floor(q / nx) * cell;
  const bis = (pred) => (a, c) => { let u0 = 0, u1 = 1; const xa = X(a), ya = Y(a), xb = X(c), yb = Y(c); for (let i = 0; i < 5; i++) { const u = (u0 + u1) / 2; if (pred(G.cast(lerp(xa, xb, u), lerp(ya, yb, u)))) u0 = u; else u1 = u; } return (u0 + u1) / 2; };
  const minA = 5, toPath = (lp, sm = 1, tol = .32, mA = minA) => lp.map((p) => smooth(p, true, sm).map(scr)).filter((p) => area(p) > mA).map((p) => { let m = 0; for (let i = 1; i < p.length; i++) if (p[i][1] < p[m][1]) m = i; p = p.slice(m).concat(p.slice(0, m)); p.push(p[0]); return relPath(rdp(p, tol), true); }).join("");
  const dSil = toPath(loops(G, (q) => cls[q] > 0, bis((c) => c > 0))), waxL = loops(G, (q) => cls[q] === 1, bis((c) => c === 1)), dWax = toPath(waxL);
  // light: a hard key from the open side, the other half black
  const waxBig = waxL.reduce((a, c) => area(c) > area(a) ? c : a, waxL[0] ?? []), sh = o.shade, kl = [-sh * .86, -.4, .36], ln = Math.hypot(...kl), Lx0 = kl[0] / ln, Ly0 = kl[1] / ln, Lz = kl[2] / ln, Lx = Lx0 * cr + Ly0 * sr, Ly = -Lx0 * sr + Ly0 * cr, rx0 = sh * .96, ry0 = -.18;
  const N = nx * ny, V = new Float64Array(N).fill(NaN), Q = new Float64Array(N).fill(NaN), D = new Float64Array(N).fill(-1), dim = (1 - clamp(o.lit)) * 1.1;
  for (let q = 0; q < N; q++) if (cls[q] === 1) { const x = G.hp[q * 3], y = G.hp[q * 3 + 1], w = G.hp[q * 3 + 2], a = Math.atan2(x, w), nl = G.nxs[q] * Lx + G.nys[q] * Ly + G.nzs[q] * Lz, st = noise(a * 15, y * 5, 3) * .07 + noise(x * 7, y * 7, w * 7) * .05;
    V[q] = nl - (1 - G.ao[q]) * .45 - clamp(G.dep[q] * 14, 0, 1.6) + st - dim; Q[q] = nl * .75 + G.nzs[q] * .3 + st * .5 - (1 - G.ao[q]) * .7 - G.dep[q] * 20 - dim; D[q] = G.dep[q]; if (y < -.415 && x * x + w * w < .034) V[q] += .3; }
  const spread = (F) => { for (let r = 0; r < 2; r++) { const o2 = []; for (let q = nx; q < N - nx; q++) if (Number.isNaN(F[q])) { let s = 0, m = 0; for (const e of [q - 1, q + 1, q - nx, q + nx]) if (!Number.isNaN(F[e])) { s += F[e]; m++; } if (m) o2.push([q, s / m]); } for (const [q, v] of o2) F[q] = v; } }; const blur = (F, n) => { for (let r = 0; r < n; r++) { const c0 = F.slice(); for (let q = nx + 1; q < N - nx - 1; q++) if (!Number.isNaN(c0[q])) { let a = c0[q] * 2, m = 2; for (const e of [q - 1, q + 1, q - nx, q + nx]) if (!Number.isNaN(c0[e]) && Math.abs(z[e] - z[q]) < .03) { a += c0[e]; m++; } F[q] = a / m; } } };
  blur(V, 2); blur(Q, 2); spread(V); spread(Q);
  const band = (F, lv, sgn, sm = 2, mA = 24) => toPath(loops(G, (q) => (F[q] - lv) * sgn > 0, (a, c) => Number.isNaN(F[c]) ? .5 : (F[a] - lv) / (F[a] - F[c])), sm, .4, mA);
  // the thin edge of light on the black side: along every outline that turns to it
  const edge = (() => { let d = ""; const rw = clamp(.0058 * k, 1.5, 7) * 2; for (const lp0 of waxL) { const lp = smooth(lp0, true, 2).map(scr); if (area(lp) < 60) continue; let sg = 0; for (let i = 0; i < lp.length; i++) { const a = lp[i], c = lp[(i + 1) % lp.length]; sg += a[0] * c[1] - c[0] * a[1]; } const n = lp.length, hole = waxL.length > 1 && lp0 !== waxBig, dr = (sg > 0 ? 1 : -1) * (hole ? -1 : 1);
      const w = lp.map((_, _i) => { const i = _i, a = lp[(i + n - 3) % n], c = lp[(i + 3) % n], dx = c[0] - a[0], dy = c[1] - a[1], m = Math.hypot(dx, dy) || 1; return ss(.12, .8, (dy * rx0 - dx * ry0) / m * dr) * rw * (hole ? .45 : 1) * (.72 + .4 * Math.sin(lp[_i][1] / k * 17 + lp[_i][0] / k * 9)); });
      const s0 = w.findIndex((v) => v <= .3); if (s0 < 0) continue; let run = []; const flush = () => { if (run.length > 3) { const l = [], r = []; run.forEach(([p, ww], i) => { const a = run[Math.max(0, i - 1)][0], c = run[Math.min(run.length - 1, i + 1)][0], dx = c[0] - a[0], dy = c[1] - a[1], m = Math.hypot(dx, dy) || 1; l.push([p[0] - dy / m * ww, p[1] + dx / m * ww]); r.push([p[0] + dy / m * ww, p[1] - dx / m * ww]); }); d += relPath(rdp(l, .4).concat(rdp(r.reverse(), .4)), true); } run = []; };
      for (let i = 1; i <= n; i++) { const q = (s0 + i) % n; if (w[q] > .3) run.push([lp[q], w[q]]); else flush(); } flush(); } return d; })();
  // where one form stands in front of another: an ink line
  const occ = () => { const pos = new Map(), nb = new Map(), thr = .02, E1 = (a, c) => { if (cls[a] !== 1 || cls[c] !== 1 || Math.abs(z[a] - z[c]) < thr) return null; const id = a * 2 + (c === a + 1 ? 0 : 1); if (pos.has(id)) return pos.get(id) && id; let u0 = 0, u1 = 1, z0 = z[a], z1 = z[c]; const xa = X(a), ya = Y(a), xb = X(c), yb = Y(c); for (let i = 0; i < 5; i++) { const u = (u0 + u1) / 2; if (!G.cast(lerp(xa, xb, u), lerp(ya, yb, u))) break; const zz = G.H.z; if (Math.abs(zz - z0) > Math.abs(zz - z1)) { u1 = u; z1 = zz; } else { u0 = u; z0 = zz; } if (Math.abs(z0 - z1) < thr * .7) { pos.set(id, null); return null; } } const u = (u0 + u1) / 2; pos.set(id, [lerp(xa, xb, u), lerp(ya, yb, u)]); return id; };
    const add = (a, c) => { (nb.get(a) ?? nb.set(a, []).get(a)).push(c); (nb.get(c) ?? nb.set(c, []).get(c)).push(a); };
    for (let j = 1; j < ny - 2; j++) for (let i = 1; i < nx - 2; i++) { const q = j * nx + i, e = [E1(q, q + 1), E1(q + 1, q + 1 + nx), E1(q + nx, q + nx + 1), E1(q, q + nx)].filter((v) => v !== null); if (e.length === 2) add(e[0], e[1]); else if (e.length >= 3) { add(e[0], e[1]); add(e[1], e[2]); } }
    const seen = new Set(), out = [], walk = (s) => { const l = []; let cur = s, prev = -1; while (cur !== undefined && !seen.has(cur)) { seen.add(cur); l.push(pos.get(cur)); const nn = nb.get(cur).find((v) => v !== prev && !seen.has(v)); prev = cur; cur = nn; } return l; };
    for (const [id, n] of nb) if (n.length === 1 && !seen.has(id)) out.push(walk(id)); for (const id of nb.keys()) if (!seen.has(id)) out.push(walk(id)); return out.filter((l) => l.length > 3); };
  // visible pieces of a line on his skin
  const zAt = (x, y) => { const i = Math.round((x - b[0]) / cell), j = Math.round((y - b[1]) / cell); if (i < 0 || j < 0 || i >= nx || j >= ny) return -9; const q = j * nx + i; return cls[q] ? z[q] : -9; };
  const seenPieces = (pts, tol = .012, off = 9) => { const o2 = []; let cur = []; for (const p of pts) { const s = R.f(p), zz = zAt(s[0], s[1]); if (zz > -8 && s[2] > zz - tol && s[2] < zz + off) cur.push(s); else { if (cur.length > 1) o2.push(cur); cur = []; } } if (cur.length > 1) o2.push(cur); return o2; };
  const wpx = (w) => Math.max(1.1, w * k), INKW = clamp(.0115 * k, 3.2, 9), acc = { ink: "", S: "", D: "", soot: "" };
  for (const l of FACE) if (l.d <= det) for (const s of seenPieces(l.p)) acc[l.c] += brush(s.map(scr), wpx(l.w) * (det === 0 ? 1.25 : 1), l.a, l.b);
  // the outline of a drip or strand as the eye sees it: a long U
  const vd = R.inv([0, 0, 1]), cross = (a, c) => [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]];
  const uLine = ({ pts, rs }, from = .35, w = .008) => { const l = [], r = [], n = pts.length; let last = null; const M2 = 3; for (let i = 0; i < (n - 1) * M2 + 1; i++) { const u = i / ((n - 1) * M2); if (u < from) continue; const a = Math.min(n - 2, Math.floor(i / M2)), f = i / M2 - a, p = [0, 1, 2].map((c) => lerp(pts[a][c], pts[a + 1][c], f)), rr = lerp(rs[a], rs[a + 1], f), T = [0, 1, 2].map((c) => pts[a + 1][c] - pts[a][c]), s = cross(T, vd), m = Math.hypot(...s) || 1; const q = s.map((v) => v / m * rr); l.push(p.map((v, c) => v + q[c])); r.push(p.map((v, c) => v - q[c])); last = { p, q, T, rr }; }
    if (!last) return; const tm = Math.hypot(...last.T) || 1, cap = []; for (let i = 1; i < 6; i++) { const a = i / 6 * Math.PI; cap.push(last.p.map((v, c) => v + last.q[c] * Math.cos(a) + last.T[c] / tm * last.rr * Math.sin(a))); } for (const s of seenPieces(l.concat(cap, r.reverse()), .034, .03)) acc.ink += brush(s.map(scr), wpx(w), .25, .25); };
  for (const d of Sc.run) if (d.rs[3] > .004) uLine(d);
  uLine({ pts: NOSE.pts.slice(2), rs: NOSE.r.slice(2) }, .22, .009);
  let occD = ""; for (const l of occ()) occD += brush(smooth(l, false, 2).map(scr), INKW * .62, .35, .35);
  for (const s of Sc.strands) for (const f of det ? [-.45, .3] : [.1]) { const l = s.pts.map((p, i) => { const T = [0, 1, 2].map((c) => s.pts[Math.min(5, i + 1)][c] - s.pts[Math.max(0, i - 1)][c]), q = cross(T, vd), m = Math.hypot(...q) || 1; return p.map((v, c) => v + q[c] / m * s.rs[i] * f + vd[c] * s.rs[i] * .95); }), fine = []; for (let i = 0; i < 5; i++) for (let u = 0; u < 3; u++) fine.push(l[i].map((v, c) => lerp(v, l[i + 1][c], u / 3))); for (const q of seenPieces(fine.slice(1), .03, .03)) acc.S += brush(q.map(scr), wpx(.0055), .1, .1); }
  // colours
  const ca = GD.uid("w"), cb = GD.uid("w"), wax = M.wax, black = mix(M.waxH, M.coatD, .35), rimC = o.rim === "gold" ? E.rimGold : E.rimCold, F = (d, c, op = 1) => d ? `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${op}"` : ""}/>` : "";
  let s = `<path d="${dSil}" fill="${M.throat}" stroke="${E.ink}" stroke-width="${r1(INKW * 2)}" stroke-linejoin="round"/>`;
  const T = [], fl = (p3, w, h, sd, lean = 0) => { const p = pj(p3), f = flick(o.t, sd), H2 = h * (.82 + .36 * f) * k, W2 = w * k * (.95 + .1 * f); return { p, d: flameShape(p[0], p[1], W2, H2, up, lean + .5 * (f - .5) + o.wind * .5), c: flameShape(p[0], p[1] - H2 * .06, W2 * .5, H2 * .58, up, lean * .6 + .4 * (f - .5)), h: flameShape(p[0], p[1] + H2 * .16, W2 * 2.1, H2 * 1.42, up, lean + .5 * (f - .5)) }; };
  // throat: rings going down, small flames
  const J = Sc.J, ring = (y, w, z2, d) => brush(Array.from({ length: 9 }, (_, i) => { const a = lerp(-1.25, 1.25, i / 8); return pj(J([Math.sin(a) * w, y + .03 * Math.cos(a), z2])); }), wpx(.007), .1, .1);
  s += F([[.15, .062], [.2, .07], [.255, .068], [.31, .06], [.355, .048], [.39, .036]].map(([y, w]) => ring(y, w * (1 + .25 * o.jaw), .1)).join(""), mix(M.throat, E.emberHalo, .26));
  const rise = 1 + .9 * o.talk + .3 * o.jaw, TF = [[-.045, .175, .024], [-.018, .15, .026], [.012, .146, .022], [.042, .168, .027], [.02, .215, .019], [-.03, .245, .018], [-.042, .315, .026], [.038, .3, .024], [-.026, .365, .021], [.03, .355, .024], [.004, .33, .017]].map(([x, y, h], i) => fl(J([x * (1 + .3 * o.jaw), y, .09]), .0088 * (1 + .1 * o.talk), h * .92 * rise * (det ? 1 : 1.25), i * 1.7 + 3));
  s += F(TF.map((f) => f.h).join(""), E.emberHalo, .34) + F(TF.map((f) => f.d).join(""), E.ember) + F(TF.map((f) => f.c).join(""), E.emberCore);
  // wax
  const dHole = toPath(loops(G, (q) => D[q] > .022, (a, c) => (D[a] - .022) / (D[a] - Math.max(-.02, D[c]))), 1);
  s += `<path d="${dWax}" fill="${wax}" stroke="${E.ink}" stroke-width="${r1(INKW * 1.25)}" stroke-linejoin="round" fill-rule="evenodd"/><clipPath id="${ca}"><path d="${dWax}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${ca})">`;
  s += F(band(V, .27, -1), mix(wax, M.waxS, .75)) + F(band(V, .05, -1), mix(M.waxS, M.waxD, .6)) + F(acc.S, M.waxS, .8) + F(band(Q, .74, 1), M.waxL) + F(acc.D, M.waxD, .75) + F(acc.soot, mix(M.waxD, E.ink, .45), .6) + F(band(V, -.12, -1), black) + F(edge, rimC) + `</g>`;
  if (det > 1) { let a = "", c = ""; for (const p of PORES) { const u = R.f(p.p), zz = zAt(u[0], u[1]); if (Math.abs(u[2] - zz) > .012) continue; const q = scr(u), r = p.r * k; a += `M${r1(q[0] - r)},${r1(q[1])}q${r1(r)},${r1(-r * .9)} ${r1(r * 2)},0q${r1(-r)},${r1(r * .8)} ${r1(-r * 2)},0Z`; } s += F(a, M.waxD, .55); }
  // the black holes and the cold flame deep inside
  if (dHole) { s += F(dHole, M.throat); const sp0 = Math.max(0, Math.sin(o.pitch * D2R)), fade = wall ? o.eyes : [1, 1]; let hal = "", bod = "", cor = "", wk = ""; [EYE.L, EYE.R].forEach((e, i) => { if (fade[i] <= .01) return; const w = clamp(o.want), hh = lerp(.05, .115, w) * fade[i], ww = lerp(.021, .03, w) * Math.sqrt(fade[i]), p = [e.c[0] * .96 + o.look[0] * .026, e.c[1] + .022 + .02 * w + o.look[1] * .024 + .035 * sp0, .085 + .1 * sp0], f = fl(p, ww, hh, i * 5 + 1, -o.look[0] * .5); hal += f.h; bod += f.d; cor += f.c; if (det > 2) wk += brush([[f.p[0] + .003 * k, f.p[1] + .03 * k], [f.p[0] - .002 * k, f.p[1] + .014 * k], [f.p[0], f.p[1] - .006 * k]], .007 * k, 1, .6); });
    s += `<clipPath id="${cb}"><path d="${dHole}"/></clipPath><g clip-path="url(#${cb})">` + F(hal, E.emberHalo, .42) + F(wk, mix(E.emberHalo, E.ink, .6)) + F(bod, E.ember) + F(cor, E.emberCore) + `</g>`; }
  s += F(occD + acc.ink, E.ink);
  // threads of wax across the mouth
  const st = Sc.strands, on = (i, u) => { const a = u * 5, q = Math.min(4, a | 0); return st[i].pts[q].map((v, c) => lerp(v, st[i].pts[q + 1][c], a - q)); };
  let thA = "", thB = ""; [[0, .1, 1, .62, .012, .004], [1, .3, 0, .86, .01, .0032], [0, .42, 1, .5, .05, .0032]].forEach(([a, u, c, v, sag, w], i) => { const A = on(a, u), B = on(c, v), pts = Array.from({ length: 9 }, (_, m) => { const q = m / 8, tr = Math.sin(o.t * (19 + i * 3) + m * 1.3 + i) * .0035 * (o.talk + .08) * Math.sin(q * Math.PI); return [0, 1, 2].map((d) => lerp(A[d], B[d], q) + (g[d] * sag * (1 - .5 * o.jaw)) * 4 * q * (1 - q) + (d === 1 ? tr : 0) + (d === 2 ? .012 : 0)); }).map((p) => R.f(p)).filter((p) => { const zz = zAt(p[0], p[1]); return zz > -8 && p[2] > zz - .03; }).map(scr); if (pts.length < 3) return; thA += brush(pts, wpx(w) + INKW * .45, .8, .8); thB += brush(pts, Math.max(1.4, wpx(w)), 1, 1); });
  s += F(thA, E.ink) + F(thB, mix(M.wax, M.waxS, .4));
  // burnt wicks, blue embers; smoke
  let wi = "", wl = "", em = "", smoke = "", light = ""; if (!wall) { WICKS.forEach((wk0, i) => { const f0 = wk0.p[0], wk = { w: wk0.w, p: wk0.p.map((p, q) => { const h = f0[1] - p[1], v = .14 * q; return [lerp(p[0], p[0] - g[0] * h, v * 1.2), f0[1] - h * lerp(1, g[1], v), lerp(p[2], p[2] - g[2] * h, v * 1.6)]; }) }, cv = []; for (let a = 0; a < 4; a++) for (let u = 0; u < 4; u++) { const p0 = wk.p[Math.max(0, a - 1)], p1 = wk.p[a], p2 = wk.p[a + 1], p3 = wk.p[Math.min(4, a + 2)], f = u / 4; cv.push([0, 1, 2].map((c) => .5 * (2 * p1[c] + (p2[c] - p0[c]) * f + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * f * f + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * f * f * f))); } cv.push(wk.p[4]);
      const vis = cv.map((p) => R.f(p)).filter((p) => { const zz = zAt(p[0], p[1]); return p[2] > zz - .012; }).map(scr); if (vis.length < 3) return; wi += brush(vis, wk.w * k + INKW * .5, 1, .55); const li = vis.map((p) => [p[0] - .22 * wk.w * k, p[1]]); wl += brush(li, wk.w * k * .28, 1, .3);
      const tip = vis[vis.length - 1], f = flick(o.t, i * 3.3 + 20), big = i === 2 ? 1.9 : 1; em += flameShape(tip[0], tip[1] + .006 * k, .011 * k * (big > 1 ? 1.3 : 1), .034 * k * big * (.7 + .5 * f), up, o.wind + f - .5); smoke += plume(tip, k, o.t, i + o.seed * 7, o.wind, i === 2 ? 1.25 : .85); });
    s = F(wi, E.ink) .replace("<path", "<path") && s + F(wi, mix(M.wick, E.ink, .55)) + F(wl, M.wickL, .8) + F(em, E.ember); }
  // a drop that lets go of the chin
  for (const d of Sc.drips) if (d.u > .8) { const ti = (d.u - .8) * d.T, e = pj(d.end), a0 = pj([d.a[0] + g[0] * d.ln * 1.1, d.a[1] + g[1] * d.ln * 1.1, d.a[2]]), y = a0[1] + .04 * k + 2600 * ti * ti * .5, r = d.r * k * 1.05; if (y < o.y + 2.2 * k && ti < 1) s += `<path d="M${r1(a0[0])},${r1(y - r * 2.4)}q${r1(r * .3)},${r1(r * 1.1)} ${r1(r)},${r1(r * 1.9)}a${r1(r)},${r1(r)} 0 1 1 ${r1(-2 * r)},0q${r1(r * .7)},${r1(-r * .8)} ${r1(r)},${r1(-r * 1.9)}Z" fill="${wax}" stroke="${E.ink}" stroke-width="${r1(INKW * .7)}"/>`; }
  if (!o.quiet) logHead({ owner: "death", head: [o.x, o.y], rot: o.roll, headH: k, headW: .42 * k, jaw: at.chin, neckTop: at.neckTop, neckBase: at.neckTop, k: 1, view: Math.abs(o.yaw) > 60 ? "side" : "front", hidden: true, creature: true });
  return { back: "", front: `<g>${s}</g>`, smoke, light, at };
}
// smoke: always up, bends with the wind. Ribbons leave the wicks, curl, widen and lie over each other in three greys (hand-cut, no blur)
function plume([x, y], k, t, sd, wind, big) { const N = 26, H = .95 * k * big, ph = h1(sd * 13) * 6.28, out = [];
  const mid = (u, j) => { const a = (.006 + .1 * Math.pow(u, 1.15)) * k; return [x + wind * .55 * k * Math.pow(u, 1.6) + a * Math.sin(u * 8.2 - t * 1.7 + ph) + a * .42 * Math.sin(u * 15 - t * 2.9 + ph * 1.7 + j), y - u * H]; };
  [[1, .032, .34, 0], [.94, .02, .4, .5], [.84, .007, .5, .9]].forEach(([len, w0, op, j], q) => { const l = [], r = []; for (let i = 0; i <= N; i++) { const u = i / N * len, p = mid(u, j), n = mid(u + .01, j), dx = n[0] - p[0], dy = n[1] - p[1], m = Math.hypot(dx, dy) || 1, f = i / N, w = k * big * w0 * (.12 + 1.25 * Math.sin(Math.pow(f, .8) * Math.PI) ** .8) * (1 + .38 * Math.sin(u * 11 - t * 2.1 + ph * 2 + q)), sx = q ? w0 * .25 * k * Math.sin(u * 9 + ph) : 0; l.push([p[0] - dy / m * w + sx, p[1] + dx / m * w]); r.push([p[0] + dy / m * w + sx, p[1] - dx / m * w]); }
    out.push(`<path d="${relPath(smooth(l.concat(r.reverse()), true, 1), true)}" fill="${[mix(E.smoke, E.ink, .45), mix(E.smoke, E.ink, .2), E.smoke][q]}" opacity="${op}"/>`); });
  return out.join(""); }

const DEF = { x: 540, y: 900, k: 520, yaw: 0, pitch: 0, roll: 0, jaw: 0, want: 0, look: [0, 0], talk: 0, shade: 1, rim: "gold", lit: 1, wind: 0, t: 0, seed: 1 };
export const deathHead = (o) => render({ ...DEF, ...o });
export function wallFace(o) { const q = { ...DEF, side: 0, out: 1, ...o }; const u = clamp(q.out); return render({ ...q, eyes: [ss(.38, .52, u), ss(.6, .8, u)] }, (R) => { const n = R.inv(q.side ? [-q.side * .97, 0, .24] : [0, 0, 1]), l = Math.hypot(...n); return { n: n.map((v) => v / l), off: lerp(.34, 0, u), k: .06, edge: () => .6 }; }); }

// ---------------------------------------------------------------- wicks, stumps, coat (rough)
export const wickRope = (pts, w, seed = 1, o = {}) => `<path d="${GD.smoothPath(pts, false)}" fill="none" stroke="${E.ink}" stroke-width="${r1(w + 6)}" stroke-linecap="round"/><path d="${GD.smoothPath(pts, false)}" fill="none" stroke="${o.col ?? M.wick}" stroke-width="${r1(w)}" stroke-linecap="round"/>`;
export const wickLayer = ({ x0 = 0, x1 = 1080, y = 0, len = 300, w = 30, n = 12, seed = 1, t = 0, wind = 0, col } = {}) => { let s = ""; for (let i = 0; i < n; i++) { const x = lerp(x0, x1, (i + .5) / n), l = len * (.75 + .5 * h1(seed * 31 + i)); s += wickRope([[x, y], [x + 6, y + l * .5], [x + wind * 30, y + l]], w, seed + i, { col }); } return s; };
export const stump = (o) => ({ back: "", front: `<rect x="${o.x - .3 * o.k}" y="${o.y - .5 * o.k}" width="${.6 * o.k}" height="${o.k}" rx="${.1 * o.k}" fill="${M.stump}" stroke="${E.ink}" stroke-width="5"/>`, smoke: "", light: "", at: { wick: [o.x, o.y - .55 * o.k], face: [o.x, o.y] } });
export const coatClose = () => `<rect width="1080" height="1920" fill="${M.coat}"/>`;
