// The Tailypo: HEAD and every BUST and CLOSE-UP (A1, 23 Dec 2026). Truth: design/ref/creature-ref.jpg (closed face), key-I1, key-I8. Kit: tailypo-fur.mjs. Whole bodies: tailypo-body.mjs (A2).
// ============================== USAGE ==============================
//   import * as IT from "./tailypo.mjs";    every frame: TP.resetIds(); TP.mood(...) FIRST. Screen px; k = px per hh (crown to chin, without ears).
//   IT.itHead(o) -> { svg, back (= the far ear), front, at: { eyes: [[x, y], [x, y]] (screen left, right), nose, mouth, chin, crown, jaw, neck (put the end of the neck here), nape (or here, at the back of the skull, when it hangs: draw the neck behind the head), neckW px, ears: [tipL, tipR] } }
//      o = { x, y (head centre), k, yaw (-180..180, + = faces screen right; 180 = the back of the head), pitch (-20..30, + = looks down), roll (deg, any, + = clockwise),
//            look: [x, y] -1..1 (pupils; 0, 0 = straight out of the face, + = screen right / down before roll),   the eyes have no lids: never blink them
//            talk 0..1 (the line opens a little: x.talk), gape 0..1 (jaw straight DOWN; 4b: .5, 22a: 1), smile 0..1 (23b ONLY), sniff 0..1 (slits open), tongue 0..1 (hangs) | [[x, y], ...] (screen points from the mouth outward: a long lick; it comes back as `tongue`, a layer of its own),
//            ears -1..1 (flat .. up; 0 = the sheet) | [l, r], earBend 0..1 (tips bent under a beam), light: { c: [dx, dy] towards the window, w: [dx, dy] towards the fire, ca, wa 0..1 },
//            dark 0..1 (1 = only eyes and thin ear lines are left: shot 29), glow 1 (light of the eyes on the bone round them), neckBase: [x, y] + owner (logs the head; A2 logs its own) }
//   IT.tip(t, seed) -> deg       its loss of balance: it leans 4-7 deg over half a second, catches itself 3 f too late, leans the other way. Add it to roll / rotate about the feet.
//   IT.it(pose, st, head) -> { back, front, hands, at, svg = back + front + hands }     draw: set, back, what stands between (headboard, bowl, child), front, more, hands. head = itHead's numbers (yaw, look, talk, ...); x, y, k from PL are the defaults of each pose.
//      POSES (st numbers; all have defaults from PL.VIEWS)      see POSE TABLE below the head.
import * as TP from "../../legend-tp-look.mjs";
import * as PL from "../../legend-tp-plan.mjs";
import * as F from "./tailypo-fur.mjs";
import { logHead, logArm, logHand, logLeg } from "../../limbs.mjs";
const { M, E, hash, clamp, lerp, mix } = TP, { D, f1, path, taperLine, tubePts, fillP, stroke, off } = F;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, ramp = (t, a, b) => ease((t - a) / (b - a)), h2 = (a, b) => hash(a * 2.71 + 0.3, b * 1.93 + 4.1);
export const LIGHT = { c: [-0.78, -0.62], w: [0.95, 0.3], ca: 1, wa: 0.85 };

// ---------- the skull: rows from crown to chin [y, half width, front, back]: flat face, high cheekbones, cheeks fallen in, narrow jaw. In profile: brow, bitten-off nose, lips, chin: NO muzzle
const ROWS = [[-0.422, 0.07, 0.05, -0.1], [-0.405, 0.18, 0.15, -0.24], [-0.36, 0.275, 0.258, -0.345], [-0.29, 0.318, 0.312, -0.41], [-0.2, 0.338, 0.336, -0.44], [-0.11, 0.358, 0.368, -0.45], [-0.03, 0.378, 0.326, -0.44], [0.045, 0.402, 0.33, -0.41], [0.095, 0.398, 0.352, -0.37], [0.145, 0.348, 0.368, -0.31], [0.19, 0.288, 0.335, -0.25], [0.25, 0.25, 0.33, -0.18], [0.32, 0.236, 0.35, -0.11], [0.335, 0.232, 0.348, -0.09], [0.38, 0.195, 0.334, -0.04], [0.43, 0.135, 0.34, 0.03], [0.475, 0.092, 0.32, 0.1], [0.5, 0.058, 0.28, 0.17]];
const SPLIT = 0.33;
// ear: levels [t, inner half width, outer half width, depth of the shell, corner on the outer edge]; the screen-right one is torn
const EARS = { "-1": [[0, 0.12, 0.09, 0.14], [0.1, 0.115, 0.155, 0.14], [0.22, 0.1, 0.19, 0.125], [0.33, 0.082, 0.192, 0.11], [0.41, 0.07, 0.172, 0.1, 1], [0.45, 0.065, 0.12, 0.095, 1], [0.52, 0.057, 0.15, 0.085, 1], [0.64, 0.043, 0.128, 0.065], [0.78, 0.028, 0.09, 0.04], [0.9, 0.013, 0.046, 0.018], [1, 0, 0.004, 0, 1]],
  1: [[0, 0.12, 0.09, 0.14], [0.1, 0.113, 0.15, 0.14], [0.21, 0.101, 0.182, 0.13, 1], [0.25, 0.092, 0.104, 0.12, 1], [0.34, 0.08, 0.122, 0.11, 1], [0.38, 0.074, 0.172, 0.104, 1], [0.47, 0.063, 0.166, 0.094, 1], [0.5, 0.058, 0.09, 0.09, 1], [0.58, 0.048, 0.1, 0.075, 1], [0.63, 0.043, 0.13, 0.07, 1], [0.79, 0.026, 0.086, 0.038], [1, 0, 0.004, 0, 1]] };
const hermite = (T) => { const n = T.length, m = T.map((r, i) => { const a = T[Math.max(0, i - 1)], b = T[Math.min(n - 1, i + 1)], d = (b[0] - a[0]) || 1; return r.map((v, j) => (b[j] - a[j]) / d); }); return (y) => { y = clamp(y, T[0][0], T[n - 1][0]); let i = 0; while (i < n - 2 && T[i + 1][0] < y) i++; const a = T[i], b = T[i + 1], h = b[0] - a[0] || 1, u = (y - a[0]) / h, u2 = u * u, u3 = u2 * u; return a.map((v, j) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * m[i][j] + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * h * m[i + 1][j]); }; };

export function itHead(o) {
  const { x, y, k, yaw: yw = 0, pitch = 0, roll = 0, look = [0, 0], talk = 0, smile = 0, sniff = 0, glow = 1, dark = 0, seed = 7 } = o, gape = clamp(o.gape ?? 0), L = { ...LIGHT, ...o.light };
  const yaw = ((yw + 540) % 360) - 180, cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), cp = Math.cos(pitch * D), sp = Math.sin(pitch * D), cr = Math.cos(roll * D), sr = Math.sin(roll * D);
  const J = gape * 0.56 + clamp(talk) * 0.05 * (1 - gape), FL = mix(M.furL, M.skinBL, 0.3), base = mix(M.fur, M.furL, 0.78), lite = mix(M.furL, M.skinBL, 0.85), hollow = M.furD, soft = mix(M.fur, M.furL, 0.2);
  const at = { eyes: [] };
  const rot3 = ([a, b, c]) => { const X = a * cy + c * sy, Z = -a * sy + c * cy; return [X, b * cp + Z * sp, Z * cp - b * sp]; };
  const scr = (X, Y) => [x + (X * cr - Y * sr) * k, y + (X * sr + Y * cr) * k], P3 = (p) => { const q = rot3(p); return scr(q[0], q[1]); };
  // the jaw is one piece that drops; the cheeks are drawn thin between
  const row = hermite(ROWS.map(([b, w, f, bk]) => b > SPLIT ? [b + J, w * (1 - gape * (0.13 + 1.35 * (b - 0.33))), f - 0.05 * gape, bk - 0.02 * gape] : [b, b > 0.15 ? w * (1 - 0.1 * gape * ramp(b, 0.15, 0.3)) : w, f, bk])), ym = (b) => b > SPLIT ? b + J : b < -0.2 ? -0.2 + (b + 0.2) * 0.72 : b;   // the marks of the brow lie closer: a low, flat skull
  const S3 = (phi, b, out = 0) => { const [, w, zf, zb] = row(b), zc = lerp(-0.03, (zf + zb) / 2, ramp(b, 0.1, 0.4)), s = Math.sin(phi * D), c = Math.cos(phi * D), p = c > 0 ? 0.74 : 0.92, X = w * Math.sign(s) * Math.pow(Math.abs(s), p), Z = c > 0 ? zc + (zf - zc) * Math.pow(c, p) : zc - (zc - zb) * Math.pow(-c, p); return [X + out * s, b, Z + out * c]; };
  const phiOf = (a, b) => { const w = row(b)[1], q = Math.abs(a) / Math.max(0.02, w); return Math.sign(a) * (q <= 1 ? Math.asin(Math.pow(q, 1 / 0.74)) / D : 90 + (q - 1) * w * 130); };
  const norm = (v) => ((v + 540) % 360) - 180;
  // a mark on the face: points [across, down] in hh as seen from the front; raw = the jaw drop is already in them. What turns away folds flat against the edge
  const put = (P, raw, out = 0) => { const Q = P.map(([a, b]) => { const bb = raw ? b : ym(b); return [phiOf(a, bb), bb]; }), m = Q.reduce((s, q) => s + q[0], 0) / Q.length, rc = norm(m + yaw), Z = Q.map(([f, b]) => { const r = rc + f - m; return [r, S3(clamp(r, -91, 91) - yaw, b, out)]; }); return { R: Z.map((z) => z[0]), P: Z.map((z, i) => { const s = P3(z[1]); return P[i][2] ? [...s, 1] : s; }), rc, on: Z.some((z) => Math.abs(z[0]) < 89) }; };
  const patch = (P, col, op = 1, raw = false) => { const z = put(P, raw); return z.on ? fillP(path(z.P), col, op) : ""; };
  const line = (P, w, col, op = 1, raw = false, e = {}) => { const z = put(P, raw), Q = z.P.filter((_, i) => Math.abs(z.R[i]) < 88); return Q.length > 1 ? taperLine(Q.map((p) => [p[0], p[1]]), Math.max(0.9, w * k), { col, op, a: 0.3, b: 0.45, ...e }) : ""; };
  const both = (f) => f(-1) + f(1), mir = (P, s) => P.map((p) => [p[0] * s, ...p.slice(1)]);
  const lightOf = (P) => { const v = [P[0] - x, P[1] - y], l = Math.hypot(...v) || 1; return [clamp((v[0] * L.c[0] + v[1] * L.c[1]) / l * 1.4) * L.ca, clamp((v[0] * L.w[0] + v[1] * L.w[1]) / l * 1.4) * L.wa]; };
  const lit = (P, w, a = 1, raw = false) => { const z = put(P, raw), m = z.P[Math.floor(P.length / 2)], [c, h] = lightOf(m); return (c > 0.08 ? line(P, w, M.rimC, +(c * a).toFixed(2), raw) : "") + (h > 0.08 ? line(P, w, M.rimW, +(h * a).toFixed(2), raw) : ""); };

  // ---- silhouette: every row's own edge, pushed out to the envelope of the whole skull
  const RB = [-0.416, -0.388, -0.325, -0.23, -0.13, -0.05, 0.02, 0.075, 0.115, 0.15, 0.19, 0.245, 0.315, 0.345, 0.395, 0.445, 0.482, 0.5].map((b) => b > SPLIT ? b + J : b), NP = 36, ring = [];
  for (const b of RB) { const r = []; for (let i = 0; i < NP; i++) { const q = rot3(S3(i * 360 / NP - yaw, b)); r.push([q[0], q[1]]); } ring.push(r); }
  const seg = []; ring.forEach((r, i) => { for (let j = 0; j < NP; j++) { seg.push([r[j], r[(j + 1) % NP]]); if (i) seg.push([ring[i - 1][j], r[j]]); } });
  const O0 = [0, 0.02], env = (p) => { const dx = p[0] - O0[0], dy = p[1] - O0[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; let best = l; for (const [a, b] of seg) { const ax = a[0] - O0[0], ay = a[1] - O0[1], ex = b[0] - a[0], ey = b[1] - a[1], c = ux * ey - uy * ex; if (Math.abs(c) < 1e-9) continue; const s = (ax * ey - ay * ex) / c, v = (ax * uy - ay * ux) / c; if (v >= -1e-6 && v <= 1 + 1e-6 && s > best) best = s; } return [O0[0] + ux * best, O0[1] + uy * best]; };
  const backness = ramp(Math.abs(yaw), 95, 150), FUR = [0.05, 0.05, 0.04, 0.02, 0.018, 0.015, 0.03, 0.075, 0.085, 0.05, 0.02, 0, 0, 0, 0, 0, 0, 0], NAPE = [0.05, 0.08, 0.08, 0.07, 0.07, 0.08, 0.09, 0.12, 0.12, 0.12, 0.12, 0.1, 0.1, 0.08, 0.08, 0.06, 0.04, 0];
  const sideP = (sd) => RB.map((b, i) => { let e = null; for (const q of ring[i]) if (!e || q[0] * sd > e[0] * sd) e = q; const p = env(e), fl = Math.abs(norm(sd * 90 - yaw)), face = ramp(fl, 34, 78), bk = ramp(fl, 100, 150); return [...scr(p[0], p[1]), lerp(FUR[i] * face, NAPE[i], Math.max(bk, backness)), 0, sd > 0 ? 1 : -1]; });
  const top = env([0, -0.01]), R1 = sideP(1), L1 = sideP(-1).reverse(); L1[L1.length - 1][4] = -1;
  const tp = (a) => { const e = env([a * 0.026, -0.01]);   // a short ray: it ends ON the skull, never above it
    return scr(e[0], e[1]); }, outline = [[...scr(top[0], top[1]), 0.05, 0, 1], [...tp(0.09), 0.05, 0, 1], ...R1, ...L1.map((p, i) => [p[0], p[1], p[2], 0, -1]), [...tp(-0.09), 0.05, 0, -1]]; outline[R1.length + 1][4] = -1;
  const sil = F.furEdge(outline, { k, seed: 5, n: 2 });

  // ---- ears
  const eIn = Array.isArray(o.ears) ? o.ears : [o.ears ?? 0, o.ears ?? 0], tips = [];
  const ear = (s) => {
    const e = eIn[s < 0 ? 0 : 1] || 0, T = EARS[s], LEN = 0.73, bk = e < 0 ? -e * 66 : 0, sl = (e < 0 ? 16 - e * 28 : 16 - e * 9) * (s < 0 ? 1 : 0.94), beta = 27 + (e < 0 ? -e * 22 : 0), bend = (o.earBend ?? 0);
    const ax = [s * Math.sin(sl * D), -Math.cos(sl * D) * Math.cos((bk + 7) * D), -Math.sin((bk + 7) * D)], wd = [s * Math.cos(beta * D), 0.3 * Math.cos(beta * D), -Math.sin(beta * D)], n0 = [s * Math.sin(beta * D), -0.05, Math.cos(beta * D)], B = [s * 0.298, -0.285, -0.07];
    const at = (t, a, d) => { const bb = Math.max(0, t - 0.45) ** 2 * bend * 1.5; return [0, 1, 2].map((i) => B[i] + ax[i] * LEN * (t - bb * 0.6) + wd[i] * (a + bb * 0.8) - n0[i] * d + (i === 1 ? a * (a < 0 ? 0.62 : 0.5) * Math.max(0, 1 - t * 1.25) ** 2 : 0)); };
    const a0 = P3(at(0, 0, 0)), a1 = P3(at(1, 0, 0)), al = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) || 1, lx = -(a1[1] - a0[1]) / al, ly = (a1[0] - a0[0]) / al, lat = (p) => p[0] * lx + p[1] * ly, face = rot3(n0)[2];
    tips[s < 0 ? 0 : 1] = a1;
    const lv = T.map(([t, wi, wo, dp, c]) => { const I = P3(at(t, -wi, 0)), O = P3(at(t, wo, 0)), R = P3(at(t, -wi * 0.2, dp)), q = [I, O, R].sort((a, b) => lat(a) - lat(b)); return { t, lo: q[0], hi: q[2], c: c ? 1 : 0, I, O }; });
    const fu = (t, p, l) => t > 0.97 ? 0.02 : (Math.hypot(p[0] - l.I[0], p[1] - l.I[1]) < Math.hypot(p[0] - l.O[0], p[1] - l.O[1]) ? 0.05 * clamp(1 - t * 1.9) + 0.006 : t < 0.16 ? 0.045 : 0);
    const up = lv.map((l) => [...l.lo, fu(l.t, l.lo, l), l.lo === l.O ? l.c : 0, 1]), dn = [...lv].reverse().slice(1).map((l) => [...l.hi, fu(l.t, l.hi, l), l.hi === l.O ? l.c : 0, -1]); up[up.length - 1][4] = -1; up[up.length - 1][3] = 1;
    const eo = F.furEdge([...up, ...dn], { k, seed: 21 + s, n: 1 }); let inn = "";
    if (face > 0.03) {
      const In = T.map(([t, wi, wo]) => P3(at(t, lerp(-wi, wo, 0.36), 0))), Ou = T.map(([t, wi, wo, , c]) => [...P3(at(t * 0.985, wo - 0.012 * (1 - t), 0)), c ? 1 : 0]), md = (q) => T.map(([t, wi, wo]) => P3(at(t, lerp(-wi, wo, q), 0)));
      inn += fillP(path([...In.slice(0, -1), ...Ou.reverse()]), M.ear) + fillP(path([...In.slice(0, -1), ...md(0.56).slice(0, -1).reverse().map((p, i) => off(p[0], p[1], i * 90, 0.008 * k))]), M.earD);
      for (const [q, t0, t1] of [[0.74, 0.16, 0.6], [0.83, 0.3, 0.52], [0.6, 0.4, 0.86]]) inn += taperLine([0, 0.33, 0.66, 1].map((u) => { const t = lerp(t0, t1, u), wv = 0.02 * Math.sin(u * 3); return P3(at(t, lerp(-0.1 * (1 - t), 0.16 * (1 - t), q) + wv, 0)); }), 0.012 * k, { col: q < 0.7 ? M.skinBL : M.earD, a: 0.3, b: 0.4 });
      let cl = ""; cl = path([[-0.04, -0.09], [0.08, -0.09], [0.12, -0.07], [0.14, 0.02], [0.11, 0.1], [0.07, 0.17], [-0.06, 0.16]].map(([t, a]) => P3(at(t, a, 0)))); for (let i = 0; i < 10; i++) { const u = i / 9, p = P3(at(0.06 + 0.05 * h2(i, 3) - 0.03 * u, lerp(-0.06, 0.15, u), 0)), q = P3(at(0.24 + 0.24 * h2(i, 5) * (1 - u * 0.6) + 0.06 * (1 - u) - 0.07 * u, lerp(-0.035, 0.165, u) + 0.015, 0)), g = Math.atan2(q[1] - p[1], q[0] - p[0]) / D, w = 0.021 * k, a = off(p[0], p[1], g, 0, -w), b = off(p[0], p[1], g, 0, w); cl += `M${f1(a[0])} ${f1(a[1])}Q${f1((p[0] + q[0]) / 2 + w * 0.5)} ${f1((p[1] + q[1]) / 2)} ${f1(q[0])} ${f1(q[1])}L${f1(b[0])} ${f1(b[1])}Z`; }
      inn += fillP(cl, hollow); let fz = path([[-0.05, -0.15], [0.03, -0.13], [0.045, -0.02], [0.035, 0.08], [0.02, 0.15], [-0.04, 0.14]].map(([t, a]) => P3(at(t, a, 0))));
      for (let i = 0; i < 8; i++) { const u = i / 7, p = P3(at(0.0, lerp(-0.11, 0.15, u), 0)), q = P3(at(0.1 + 0.075 * h2(i, 8), lerp(-0.1, 0.17, u), 0)), g = Math.atan2(q[1] - p[1], q[0] - p[0]) / D, a = off(p[0], p[1], g, 0, -0.026 * k), b = off(p[0], p[1], g, 0, 0.026 * k); fz += `M${f1(a[0])} ${f1(a[1])}L${f1(q[0])} ${f1(q[1])}L${f1(b[0])} ${f1(b[1])}Z`; } inn += fillP(fz, base);
    } else inn += F.tufts(lv.map((l) => l.lo), lv.map((l) => l.hi), { k, n: 9, seed: 40 + s, size: 0.08, light: 0.7, s: [0.1, 0.7] });
    // no light line where the root of the ear lies on the skull
    const inS = (q) => { let c = false; for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) { const a = outline[i], b = outline[j]; if ((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }; const sI = lat(lv[3].I) > lat(lv[3].O) ? 1 : -1, eg = (t) => { let i = 0; while (i < lv.length - 2 && lv[i + 1].t < t) i++; const a = lv[i], b = lv[i + 1], v = (t - a.t) / (b.t - a.t), A = sI > 0 ? a.hi : a.lo, C = sI > 0 ? b.hi : b.lo; return [lerp(A[0], C[0], v), lerp(A[1], C[1], v)]; };
    let tc = 0.1; for (let t = 0.1; t < 0.6; t += 0.01) { if (!inS(eg(t))) break; tc = t; }
    const ux = (a1[0] - a0[0]) / al, uy = (a1[1] - a0[1]) / al, sq = (p, a, b) => [p[0] + ux * a * k + lx * sI * b * k, p[1] + uy * a * k + ly * sI * b * k], cE = eg(tc), c0 = eg(0), rootP = [sq(c0, -0.15, 0.2), sq(cE, 0.015, 0.2), sq(cE, -0.03, -0.045), sq(c0, 0.03, -0.045), P3(at(0.035, 0.22, 0)), P3(at(-0.05, 0.22, 0))];
    const zb = rot3(B)[2], inner = () => { const p = P3(at(0.45, 0, 0)), q = P3(at(0.45, -0.1, 0.02)), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, m = clamp(l / (0.05 * k)), v = [(q[0] - p[0]) / l * 0.75 * m + L.c[0] * 0.45, (q[1] - p[1]) / l * 0.75 * m + L.c[1] * 0.5], n = Math.hypot(...v) || 1; return [v[0] / n, v[1] / n]; };
    return { z: zb, d: eo.d, svg: F.form(eo, { k, fill: base, inner: inn, rimC: L.ca * 1.25, rimW: L.wa * (s > 0 ? 0.8 : 0.3), dirC: inner(s), dirW: L.w, dash: 0, rootP, inkD: eo.ink(1, up.length + dn.length - 1), ink: 0.75 }), lv };
  };
  const EL = [ear(-1), ear(1)], far = EL.filter((e) => e.z < -0.17), near = EL.filter((e) => e.z >= -0.17);

  // ---- the face
  let s = "";
  if (Math.abs(yaw) < 128) {
    // big planes: forehead, the plate of the cheekbones, chin; the sides fall away into shadow
    s += both((q) => patch(mir([[0.285, -0.27, 1], [0.312, -0.25], [0.318, -0.2, 1], [0.335, -0.175], [0.326, -0.125, 1], [0.345, -0.1], [0.345, -0.05, 1], [0.375, -0.075], [0.4, -0.04, 1], [0.41, -0.09], [0.43, -0.11, 1], [0.405, -0.15], [0.41, -0.2, 1], [0.38, -0.21], [0.365, -0.26, 1], [0.335, -0.245]], q), soft));
    s += patch([[-0.17, -0.33], [-0.06, -0.37], [0.07, -0.365], [0.18, -0.32], [0.215, -0.23], [0.13, -0.19], [0.05, -0.215], [0, -0.17], [-0.05, -0.215], [-0.14, -0.185], [-0.22, -0.23]], FL);
    s += both((q) => patch(mir([[0.13, 0.13], [0.2, 0.125], [0.28, 0.085], [0.35, 0.02], [0.372, 0.03], [0.345, 0.095], [0.27, 0.145], [0.19, 0.185], [0.13, 0.19]], q), FL));
    s += both((q) => patch(mir([[0.385, 0.09], [0.335, 0.135], [0.27, 0.172], [0.2, 0.2, 1], [0.232, 0.222], [0.196, 0.252, 1], [0.228, 0.266], [0.206, 0.296, 1], [0.236, 0.325], [0.24, 0.37, 1], [0.255, 0.345], [0.275, 0.355, 1], [0.29, 0.315], [0.325, 0.31, 1], [0.33, 0.265], [0.375, 0.25, 1], [0.36, 0.205], [0.4, 0.17, 1], [0.372, 0.14]], q), hollow));
    s += patch([[-0.05, -0.07], [0.0, -0.1], [0.05, -0.07], [0.03, 0.03], [0.035, 0.08], [0.012, 0.15], [0, 0.16], [-0.012, 0.15], [-0.035, 0.08], [-0.03, 0.03]], mix(base, FL, 0.4));
    // sockets: deep, ragged, with the skin in folds under them
    const EX = 0.2, EY = -0.045;
    s += both((q) => patch(mir([0, 28, 60, 90, 122, 152, 180, 208, 238, 270, 300, 332].map((a, i) => { const r = [0.136, 0.137, 0.14, 0.146, 0.15, 0.146, 0.138, 0.132, 0.128, 0.126, 0.13, 0.134][i]; return [EX + Math.cos(a * D) * r, EY + Math.sin(a * D) * r]; }), q), hollow));
    s += both((q) => [0, 1, 2, 3].map((i) => { const a = 46 + i * 34, r0 = 0.14, r1 = 0.17 + 0.035 * h2(i, 9 + q); return line(mir([[EX + Math.cos(a * D) * r0, EY + Math.sin(a * D) * r0], [EX + Math.cos((a + 9) * D) * r1, EY + Math.sin((a + 9) * D) * r1], [EX + Math.cos((a + 20) * D) * (r1 + 0.012), EY + Math.sin((a + 20) * D) * (r1 + 0.012)]], q), 0.013, hollow); }).join(""));
    // brows: a ridge of bone, a frown that never goes away
    s += both((q) => patch(mir([[0.05, -0.115], [0.11, -0.185], [0.2, -0.205], [0.29, -0.175], [0.335, -0.115], [0.3, -0.15], [0.2, -0.178], [0.11, -0.155]], q), lite) + line(mir([[0.022, -0.09], [0.045, -0.135], [0.09, -0.18], [0.13, -0.225]], q), 0.02, hollow) + line(mir([[0.012, -0.17], [0.03, -0.205], [0.028, -0.25]], q), 0.012, hollow) + line(mir([[0.09, -0.245], [0.16, -0.262], [0.22, -0.25]], q), 0.01, hollow, 0.8) + lit(mir([[0.1, -0.198], [0.17, -0.217], [0.25, -0.2], [0.3, -0.168]], q), 0.017, 0.75));
    // veins at the temple, a scar over the brow, one on the cheek
    s += both((q) => line(mir([[0.35, -0.2], [0.315, -0.22], [0.3, -0.27], [0.255, -0.29], [0.24, -0.33]], q), 0.011, M.skinBL) + line(mir([[0.3, -0.27], [0.32, -0.3], [0.31, -0.34]], q), 0.009, M.skinBL) + line(mir([[0.315, -0.22], [0.27, -0.225], [0.25, -0.24]], q), 0.008, M.skinBL));
    const scar = (P) => line(P, 0.017, hollow) + line(P.map(([a, b]) => [a + 0.012, b + 0.004]), 0.008, lite) + [0.25, 0.5, 0.75].map((u) => { const a = P[0], b = P[P.length - 1], m = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; return line([[m[0] - 0.024, m[1] - 0.008], [m[0] + 0.024, m[1] + 0.006]], 0.009, hollow); }).join("");
    s += scar([[0.115, -0.33], [0.13, -0.28], [0.12, -0.235], [0.15, -0.2]]) + scar([[-0.27, 0.075], [-0.23, 0.12], [-0.215, 0.17]]);
    // nose: two slits in the bone, nothing else
    const w = 0.35 * sniff; s += both((q) => patch(mir([[0.05, 0.062, 1], [0.071 + 0.045 * w, 0.1], [0.08 + 0.07 * w, 0.135 + 0.02 * w], [0.05, 0.156 + 0.03 * w], [0.02 - 0.02 * w, 0.176 + 0.03 * w, 1], [0.034 - 0.02 * w, 0.112]], q), E.pin) + line(mir([[0.05, 0.048], [0.082 + 0.045 * w, 0.095], [0.093 + 0.07 * w, 0.138 + 0.02 * w], [0.07 + 0.06 * w, 0.158 + 0.03 * w]], q), 0.011, lite));
    s += line([[-0.055, 0.0], [-0.03, 0.012], [0, 0.004], [0.03, 0.012], [0.055, 0.0]], 0.01, hollow, 0.8) + line([[-0.045, 0.026], [0, 0.034], [0.045, 0.026]], 0.008, hollow, 0.8);
    // cheeks: skin over bone, dry folds down to the jaw
    s += both((q) => line(mir([[0.335, 0.05], [0.29, 0.115], [0.215, 0.165], [0.165, 0.2]], q), 0.012, hollow) + [0, 1, 2, 3].map((i) => line(mir([[0.3 - i * 0.03, 0.12 + i * 0.016], [0.27 - i * 0.025, 0.17 + i * 0.022], [0.235 - i * 0.018, 0.215 + i * 0.03]], q), 0.014, i % 2 ? FL : base)).join("") + lit(mir([[0.362, 0.005], [0.335, 0.07], [0.27, 0.12], [0.2, 0.15]], q), 0.02, 0.85) + lit(mir([[0.212, 0.352], [0.182, 0.388], [0.132, 0.428], [0.088, 0.46]], q), 0.014, 0.7 * clamp(1 - gape * 2.5)));
    s += eyes(EX, EY) + mouth();
    s += both((q) => [0, 1, 2, 3, 4].map((i) => line(mir([[0.35 - 0.008 * i, 0.0 + i * 0.024], [0.375, 0.03 + i * 0.024], [0.42, 0.075 + i * 0.022]], q), 0.022, i % 2 ? hollow : FL)).join(""));
  }
  function eyes(EX, EY) {
    let r = "";
    for (const q of [-1, 1]) {
      const rel = norm(phiOf(q * EX, EY) + yaw), fx = Math.pow(Math.max(0, Math.cos(Math.min(90, Math.abs(rel) * 0.92) * D)), 0.6); if (Math.abs(rel) > 97 || fx < 0.05) continue;
      const c = rot3(S3(clamp(rel, -91, 91) - yaw, EY, -0.012)), R = 0.097, P = (u, v) => scr(c[0] + u * fx * R, c[1] + v * R), ringP = (m, ox = 0, oy = 0, sd = 1) => path([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const a = i * 36 * D, w = m * (1 + 0.022 * Math.sin(i * 2.4 + sd + q)); return P(ox + Math.cos(a) * w, oy + Math.sin(a) * w); })), id = TP.uid("e");
      const px = clamp(look[0], -1.2, 1.2) * 0.5 + Math.sin(rel * D) * 0.12, py = clamp(look[1], -1.2, 1.2) * 0.5 + sp * 0.2, d0 = ringP(1);
      if (glow) r += [[1.33, 0.16], [1.19, 0.3]].map(([m, a]) => `<path d="${ringP(m, 0, 0.05)}" fill="none" stroke="${E.eyeD}" stroke-width="${f1(0.0095 * k)}" stroke-linecap="round" stroke-dasharray="${f1(0.02 * k)} ${f1(0.03 * k)} ${f1((0.26 + 0.03 * q) * k)} ${f1(9 * k)}" opacity="${(a * glow).toFixed(2)}"/>`).join("");
      r += `<clipPath id="${id}"><path d="${d0}"/></clipPath>` + fillP(d0, E.eye) + `<g clip-path="url(#${id})">` + fillP(ringP(0.9, 0.05, 0.16), E.eyeL, 0.4) + fillP(ringP(0.82, 0.02, 0.08), E.eye) + fillP(ringP(1.3, 0, 0) + ringP(1.05, 0.03, 0.15), E.eyeD).replace("<path", `<path fill-rule="evenodd"`) + "</g>" + stroke(d0, Math.max(2, 0.02 * k), E.ink);
      r += fillP(path([0, 60, 120, 180, 240, 300].map((a) => P(px + Math.cos(a * D) * 0.17 / Math.max(0.5, fx) * fx, py + Math.sin(a * D) * 0.175))), E.pin);
      at.eyes.push(scr(c[0], c[1]));
    }
    return r;
  }
  function mouth() {
    const hw = 0.226 + 0.1 * smile - 0.012 * gape, e = 2.6 + 6 * gape, g = gape, U = [-1, -0.975, -0.9, -0.78, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.78, 0.9, 0.975, 1];
    const yL = (u) => 0.324 + 0.01 * u * u - smile * 0.262 * Math.pow(Math.abs(u), 2.3) + smile * 0.022, up = U.map((u) => [hw * u, yL(u) - (0.045 * g + 0.006 * talk) * (1 - u * u)]), lo = U.map((u) => { const q = 1 - Math.pow(Math.abs(u), e); return [hw * u * (1 - 0.3 * g * q), yL(u) + J * 0.985 * q]; });
    let r = ""; const open = J > 0.004;
    // the skin round it: thin wet lips like a seam
    r += line(up.map(([a, b]) => [a * 1.0, b - 0.017]), 0.01, lite, 0.7, true);
    if (open) {
      const hole = put([...up, ...[...lo].slice(1, -1).reverse()], true).P, id = TP.uid("m"), d = path(hole); let t = "";
      const gu = 0.05 * g + 0.012 * talk; t += fillP(d, M.mouthIn);
      if (g > 0.05) { const jb = 0.33 + J; t += patch([[-0.1, jb + 0.02], [-0.085, jb - 0.12 * g], [-0.04, jb - 0.2 * g], [0.0, jb - 0.185 * g], [0.045, jb - 0.2 * g], [0.085, jb - 0.12 * g], [0.1, jb + 0.02]], mix(M.mouthIn, M.gum, 0.55), 1, true) + line([[0, jb], [0.006, jb - 0.08 * g], [0, jb - 0.17 * g]], 0.012, M.mouthIn, 1, true); }
      t += patch([...up.map(([a, b]) => [a * 1.05, b - 0.03]), ...[...up].reverse().map(([a, b], i) => [a, b + gu * (0.75 + 0.5 * h2(i, 2))])], M.gum, 1, true) + patch([...lo.map(([a, b]) => [a * 1.05, b + 0.03]), ...[...lo].reverse().map(([a, b], i) => [a * 0.97, b - gu * (0.75 + 0.5 * h2(i, 6))])], M.gum, 1, true);
      const tooth = (u, L0, dir, wid, lean) => { const b = dir > 0 ? [hw * u, yL(u) - 0.045 * g * (1 - u * u) + gu * 0.55] : [hw * u * (1 - 0.3 * g), yL(u) + J * (1 - Math.pow(Math.abs(u), e)) - gu * 0.55], tp = [b[0] + lean, b[1] + dir * L0], m = [b[0] + lean * 0.2, b[1] + dir * L0 * 0.5], z = put([[b[0] - wid, b[1] - dir * 0.012], [m[0] - wid * 0.62, m[1]], [tp[0], tp[1], 1], [m[0] + wid * 0.62, m[1]], [b[0] + wid, b[1] - dir * 0.012]], true, -0.01), z2 = put([[b[0] + wid * 0.25, b[1]], [m[0] + wid * 0.15, m[1]], [tp[0], tp[1], 1], [m[0] + wid * 0.6, m[1]], [b[0] + wid * 0.95, b[1]]], true, -0.01); if (!z.on || Math.abs(z.rc) > 84) return ""; const dd = path(z.P); return stroke(dd, 0.016 * k, E.ink) + fillP(dd, M.tooth) + fillP(path(z2.P), M.toothD); };
      const TU = [[-0.86, 0.5], [-0.68, 0.95], [-0.5, 0.55], [-0.31, 1.15], [-0.12, 0.5], [0.07, 0.72], [0.27, 1.3], [0.45, 0.5], [0.63, 0.85], [0.82, 0.55]], TD = [[-0.7, 0.7], [-0.47, 1.1], [-0.22, 0.55], [0.03, 0.8], [0.27, 0.5], [0.5, 1.2], [0.72, 0.65]], sc = 0.15 * g + 0.03 * Math.min(1, talk * 1.6) * (1 - g);
      t += TD.map(([u, l], i) => tooth(u, l * sc * 0.86, -1, 0.0125 + 0.006 * g, (h2(i, 11) - 0.5) * 0.03 * g)).join("") + TU.map(([u, l], i) => tooth(u, l * sc, 1, 0.013 + 0.0075 * g, (h2(i, 12) - 0.5) * 0.035 * g)).join("");
      // strings of spit, thinner in the middle
      if (g > 0.12) for (const [u, v, bow, w0] of [[-0.31, -0.42, 0.018, 1], [0.27, 0.36, -0.02, 1.25], [0.63, 0.55, 0.012, 0.7]]) { const a = [hw * u, yL(u) + sc * 0.95], b = [hw * v * 0.7, yL(v) + J - sc * 0.7], z = put([0, 0.25, 0.5, 0.75, 1].map((q) => [lerp(a[0], b[0], q) + bow * Math.sin(q * 3.14), lerp(a[1], b[1], q)]), true, -0.01); if (z.on) t += fillP(path(tubePts(z.P, (q) => k * w0 * (0.0022 + 0.007 * Math.pow(Math.abs(q - 0.55) * 1.8, 2)), { tip: false })), E.tear, 0.62); }
      r += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${t}</g>` + stroke(d, Math.max(2.2, (0.017 + 0.006 * g) * k), E.ink);
      // the cheeks: threads of skin that still hold the jaw
      if (g > 0.08) r += both((q) => [[0.94, 0.17, 0.62, 0.02], [0.985, 0.05, 0.42, 0.028]].map(([u, y0, y1, w0]) => { const z = put([0, 0.3, 0.65, 1].map((v) => [q * hw * (lerp(u, u - 0.12 * g, v) - 0.05 * Math.sin(v * 3.1)), 0.325 + J * lerp(y0 * 0.2, y1, v)]), true); if (!z.on) return ""; const dd = path(tubePts(z.P, (v) => k * w0 * (0.32 + 1.1 * Math.pow(Math.abs(v - 0.5) * 2, 2)) * (0.5 + 0.5 * g), { tip: false })); return stroke(dd, 0.012 * k, E.ink) + fillP(dd, M.skinB); }).join(""));
      r += line(lo.map(([a, b]) => [a * 0.93, b + 0.02]), 0.012, lite, 0.8, true);
    } else {
      const z = put(up, true), Q = z.P.filter((_, i) => Math.abs(z.R[i]) < 89); if (Q.length > 1) r += taperLine(Q.map((p) => [p[0], p[1]]), Math.max(2.4, 0.021 * k), { col: E.pin, a: 0.1, b: 0.1 });
    }
    if (!open && smile > 0.02) r += line(up.map(([a, b]) => [a, b + 0.018]), 0.013, lite, +Math.min(1, smile * 3).toFixed(2), true, { a: 0.1, b: 0.1 });
    // stitches of skin across the seam: they stretch when it opens, gone when it gapes
    const hold = 1 - ramp(g, 0.06, 0.3); if (hold > 0.02) for (const [i, u] of [-0.92, -0.74, -0.55, -0.33, -0.13, 0.1, 0.31, 0.5, 0.72, 0.9].entries()) { const y0 = yL(u), q = J * (1 - Math.pow(Math.abs(u), e)), l = (0.02 + 0.022 * h2(i, 21)) * hold, n = (h2(i, 22) - 0.5) * 0.022; r += line([[hw * u - n, y0 - l], [hw * u, y0 + q * 0.4], [hw * u + n, y0 + q + l * 0.9]], 0.0135, open ? M.skinB : E.pin, 1, true, { a: 0.35, b: 0.35 }); if (!open) r += line([[hw * u - n + 0.012, y0 - l * 0.8], [hw * u + 0.012, y0 - 0.008]], 0.007, lite, 0.9, true); }
    // smile: folds the cheeks had never made before
    if (smile > 0.02) r += both((q) => line([[0.2, 0.17], [0.27, 0.13], [0.325, 0.07]].map(([a, b]) => [q * a, b]), 0.016 * smile, hollow) + line([[0.25, 0.3], [0.3, 0.235], [0.335, 0.16]].map(([a, b]) => [q * a, b]), 0.016 * smile, base) + line([[0.225, 0.3], [0.285, 0.23], [0.33, 0.14]].map(([a, b]) => [q * a, b]), 0.012 * smile, lite));
    r += line([[-0.05, 0.398], [0, 0.405], [0.052, 0.397]], 0.014, hollow);
    return r;
  }
  function tongueS() {
    const T = o.tongue; if (!T) return ""; const m = P3(S3(clamp(norm(yaw), -91, 91) - yaw, 0.335 + J * 0.6, 0)); let C;
    if (Array.isArray(T)) C = [m, ...T]; else { const l = T * 0.62, dirn = [Math.sin(yaw * D) * 0.3, 1]; C = [0, 0.3, 0.6, 0.85, 1].map((u) => [m[0] + (dirn[0] * l * u + 0.05 * Math.sin(u * 4) * T) * k * cr - (l * u) * k * sr * 0.4, m[1] + l * u * k]); }
    const d = path(tubePts(F.sample(C, 4), (u) => k * (0.062 - 0.012 * u - 0.03 * Math.pow(u, 5)), { tip: true })), c = mix(M.gum, M.furD, 0.35); let cr2 = ""; for (let i = 1; i < 9; i++) { const a = F.along(C, i / 9.5), w = 0.034 * k; const p = off(a[0], a[1], a[2] + 90, -w), q = off(a[0], a[1], a[2] + 90, w * (0.2 + 0.7 * h2(i, 31))); cr2 += taperLine([p, off(a[0], a[1], a[2], 0.012 * k), q], 0.009 * k, { col: M.mouthIn }); }
    return fillP(d, c) + fillP(path(tubePts(F.sample(C, 4).map((p, i, A) => { const n = A[Math.min(A.length - 1, i + 1)], b = A[Math.max(0, i - 1)], g = Math.atan2(n[1] - b[1], n[0] - b[0]) / D; return off(p[0], p[1], g, 0, 0.024 * k); }), (u) => k * 0.015 * Math.sin(Math.PI * clamp(0.1 + u * 0.8)), { tip: false })), M.ear, 0.85) + taperLine(F.sample(C, 4).slice(0, -4), 0.012 * k, { col: M.mouthIn }) + cr2 + stroke(d, Math.max(2.2, 0.02 * k), E.ink);
  }
  // ---- the back of the head: fur in rows, the seam of the skull, the first bones of the neck
  let bk = "";
  if (Math.abs(yaw) > 62) {
    const col = (f, y0, y1) => [0, 0.25, 0.5, 0.75, 1].map((u) => { const r = clamp(norm(f + yaw), -91, 91); return P3(S3(r - yaw, lerp(y0, y1, u))); });
    const a = yaw > 0 ? [-168, -96] : [96, 168]; bk += fillP(path([...col(a[0], -0.33, 0.3), ...col(a[1], -0.2, 0.3).reverse()]), soft);
    bk += F.tufts(col(yaw > 0 ? -178 : 100, -0.36, 0.3), col(yaw > 0 ? -100 : 178, -0.34, 0.3), { k, n: 20, seed: 61, size: 0.13, light: 0.66 }) + (Math.abs(yaw) > 100 ? F.tufts(col(yaw > 0 ? 100 : -178, -0.36, 0.3), col(yaw > 0 ? 178 : -100, -0.34, 0.3), { k, n: 20, seed: 63, size: 0.13, light: 0.6 }) : "");
    const mid = [-0.35, -0.28, -0.2, -0.1, 0, 0.1, 0.2, 0.3].map((b) => [norm(180 + yaw), b]).filter((p) => Math.abs(p[0]) < 86).map((p) => P3(S3(p[0] - yaw, p[1], 0.005)));
    if (mid.length > 3) { bk += taperLine(mid, 0.03 * k, { col: hollow }) + mid.slice(1).map((p, i) => { const g = 90 + roll, w = 0.034 * k, a1 = off(p[0], p[1], g, -w * 0.5, -w), b1 = off(p[0], p[1], g, -w * 0.5, w), t = off(p[0], p[1], g + (i % 2 ? 9 : -7), w * 3.6); return fillP(`M${f1(a1[0])} ${f1(a1[1])}Q${f1(p[0])} ${f1(p[1])} ${f1(t[0])} ${f1(t[1])}Q${f1(p[0] + w * 0.6)} ${f1(p[1])} ${f1(b1[0])} ${f1(b1[1])}Z`, i % 2 ? M.furL : M.fur); }).join(""); }
  }
  let back, front;
  if (dark >= 1) {   // under the bed: black in black; only the eyes and a few thin lines along the ears
    const tl = (P, a, b, w) => taperLine([0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => F.along(P, lerp(a, b, u)).slice(0, 2)), w * k, { col: M.rimC, a: 0.25, b: 0.5 }), poly2 = (P, a, b) => { const n = P.length - 1; return stroke("M" + P.slice(Math.round(a * n), Math.round(b * n) + 1).map((p) => f1(p[0]) + " " + f1(p[1])).join("L"), 0.0105 * k, M.rimC); };
    back = ""; front = fillP(sil.d, M.gap) + EL.map((e, i) => { const lo = e.lv.map((l) => l.I), hi = e.lv.map((l) => l.O), b = lo[0]; return fillP(e.d, M.gap) + tl(lo, 0.12, 0.62, 0.022) + tl(lo, 0.66, 0.99, 0.016) + poly2(hi, 0.18, 0.5) + poly2(hi, 0.6, 1) + [0, 1, 2].map((j) => { const q = off(b[0], b[1], (i ? -60 : -120) + j * 22, 0.05 * k * j), r = off(q[0], q[1], (i ? 118 : 62) + j * 9, (0.1 + 0.03 * j) * k); return taperLine([q, off(...[(q[0] + r[0]) / 2, (q[1] + r[1]) / 2], 0, 0.008 * k), r], 0.013 * k, { col: M.rimC }); }).join(""); }).join("") + eyes(0.2, -0.045);
  } else {
    front = F.form(sil, { k, fill: base, inner: bk + s, rimC: L.ca, rimW: L.wa * 0.7, dirC: L.c, dirW: L.w, dash: 0, ink: 0.8 }) + near.map((e) => e.svg).join("") + (Array.isArray(o.tongue) ? "" : tongueS()); back = far.map((e) => e.svg).join("");
    if (dark > 0) front += fillP(sil.d, M.gap, +dark.toFixed(2)) + near.map((e) => fillP(e.d, M.gap, +dark.toFixed(2))).join("") + eyes(0.2, -0.045);
  }
  at.nose = P3(S3(clamp(norm(yaw), -91, 91) - yaw, 0.14)); at.mouth = P3(S3(clamp(norm(yaw), -91, 91) - yaw, 0.33 + J / 2)); at.chin = P3(S3(clamp(norm(yaw), -91, 91) - yaw, 0.49 + J)); at.crown = scr(top[0], top[1]); at.ears = tips; at.neck = P3([0, 0.16, -0.2]); at.nape = P3([0, -0.05, -0.42]); at.jaw = at.neck; at.neckW = 0.17 * k;
  if (o.neckBase) logHead({ owner: o.owner ?? "it", head: [x, y], jaw: at.jaw, neckTop: at.neck, neckBase: o.neckBase, headH: k, rot: roll, hidden: true });
  back = F.slim(back); front = F.slim(front);
  return { back, front, svg: back + front, at, tongue: tongueS() };
}
export function tip(t, seed = 1) { const P = 1.35, q = t / P + hash(seed, 3.3), i = Math.floor(q), f = q - i, amp = (j) => (j % 2 ? -1 : 1) * (4 + 3 * hash(seed + j, 1.7)), a = amp(i - 1), b = amp(i), u = clamp(f / 0.42), lean = u * u * (3 - 2 * u); const c = ramp(f, 0.52, 0.595), wob = f > 0.595 ? Math.exp(-(f - 0.595) * 16) * Math.sin((f - 0.595) * 46) * 0.22 : 0; const rest = 0.25; return lerp(a * rest, b * 1.08, lean) * (1 - c) + b * (rest + wob) * c; }

// ============================== POSE TABLE ==============================
//   Every pose: st = { t, light, + these }. Screen px; the numbers in ( ) are the defaults = PL.VIEWS of its shot. Its hands log as it.L / it.R. `hands` is always the topmost layer.
//   "behind"   BED, frame 0   st.handL (hooked over the headboard) st.handR (on the quilt) st.jolt px (the stump's thump: the back jolts, the head stays) st.slide px (the hugged forearm moves toward her)      back = back, knees, left arm, head | headboard | front = left hand | pillow, Ada, quilt | hands = the right arm (her own arm goes over it)
//   "arm"      ADA 2, ARM 3a  st.view "ADA" | "ARM", or st.from, elbow, to, w (px, whole width); slide px      front = the forearm; at.elbow = the bone her hand stops on, at.along(s) -> [x, y, ang] of the upper edge
//   "two" 4a   "face" 4b, 14b, 23b (st.view "MOUTH" | "RIM" | "SMILE")   "behindPa" 10a      back = shoulders + head      st.bend px (4a: it comes nearer)
//   "caught"   5a             st.grip [x, y] (where the fist holds the haft), st.reach 0..1 (the arm shoots in), st.shake px      back = body, head, thumb | haft | front = fist, arm
//   "hangOver" 7              st.drop 0..1 (1 = down)      back = arm, neck, head
//   "bend"     9a, 20a, 20b   st.view "DEAL" | "TAKE" | "SMELL", st.drop 0..1 (9a: the head comes down); TAKE: st.take [x, y], st.lift 0..1; SMELL: st.close 0..1 (claw after claw round his chest), st.chest [x, y]      back = body, head | Pa | hands = the claws
//   "flank"    10b            st.x0      front = the black flank at the right edge
//   "pointClaw" 9b            st.at [x, y] (tip of the claw), st.k, st.ang (-150), st.tap 0..1      front
//   "fingers"  13b            st.u 0..1 (finger after finger comes down round her hand), st.lift 0..1 (one claw lifts her finger), st.away 0..1 (the hand turns away), st.at [x, y] (the middle of her hand)      hands
//   "walkHand" 13c            st.x, st.y (its claw tips on the table), st.phase (steps, 1 = one step), st.grab 0..1 (closes on the bowl)      back = arm | bowl | front = hand
//   "elbows"   13a            st.u 0..1 (comes out of the gap, joint after joint), st.gap, st.to [x, y] (wrist at the end), st.reach 0..1 (fingers open)      front; at.tip
//   "lick"     14a            st.u 0..1 (once round the inside of the bowl), st.bowl { x, y, w }      back = shoulders, head | bowl | front = tongue | front rim | hands = both claws on the bowl
//   "crack"    16a            st.u 0..1 (0 = the eyes one above the other, 1 = upright), st.crack { x, w }, st.y0, st.y1 (its height), st.knock 0..1      back = what the crack shows | door leaf | front = the claws round its edge
//   "headTurn" 21c            st.u 0..1 (180 deg in three clicks; or give head.yaw)      back = body, front = head
//   "under"    29             st.u 0..1 (the claw comes up, then finger after finger), st.open 0..1 (the eyes catch light; before that they are not there), st.hold [x, y] (the middle of the tail, on the wood of the rail)      back = the head in the black, thumb | tail | hands = the arm in the black, fist: three lobes across the tail
const V = PL.VIEWS, POSES = {};
const lightOfSt = (st) => ({ ...LIGHT, ...st.light });
const cols = () => { const t = F.tones(); return { FL: t.plane, base: t.base, lite: t.hair, dk: t.shade }; };
const rimsOf = (L) => ({ rimC: L.ca, rimW: L.wa, dirC: L.c, dirW: L.w, dash: 0 });
const mass = (P, L, o) => { const e = F.furEdge(P, { k: o.k, seed: o.seed ?? 3, n: o.n ?? 2 }); return F.form(e, { ...rimsOf(L), fill: o.fill ?? cols().base, ink: 0.85, ...o, inkD: o.open ? e.ink(...o.open) : o.inkD }); };
const pl = (P, c, a = 1) => fillP(path(P), c, a);
const headAt = (v, st, hd, o = {}) => { const d = { x: v.x, y: v.y, k: v.k, yaw: v.yaw ?? 0, pitch: v.pitch ?? 0, roll: v.roll ?? 0, ...o, ...hd }; for (const q of ["x", "y", "k"]) if (st[q] != null) d[q] = st[q]; d.light = lightOfSt(st); return d; };
const arm = (S, J, W, h, L, o = {}) => {   // limb over the back of the hand; the hand turns with the forearm
  const k = o.k, l = F.limb(S, J, W, { k, ...rimsOf(L), seed: o.seed ?? 11, owner: o.owner, n: o.n ?? 2, bald: o.bald, hairs: o.hairs, knee: o.knee, far: o.far, elbow: o.elbow ?? 1, ink: 0.85 });
  const H = h ? F.hand({ x: l.end[0], y: l.end[1], ang: l.dir + (h.bend ?? 0), k: k * (h.scale ?? 1), ...rimsOf(L), owner: o.owner, ink: 0.85, ...h, w: W[W.length - 1] * k / (h.k ?? k * (h.scale ?? 1)), ...(h.ang != null ? { ang: h.ang } : {}) }) : { svg: "", under: "", over: "", at: {} };
  return { limb: l, hand: H, svg: H.svg + l.svg, front: H.over + l.svg, under: H.under };
};
// a hand in the front layer whose arm is in the back layer: the last piece of the same arm goes over the root of the hand
const cuffed = (A, k) => { const id = TP.uid("a"), c = TP.uid("c"), w = A.limb.end, d = A.limb.dir, q = [[-0.42, -0.3], [0.2, -0.3], [0.2, 0.3], [-0.42, 0.3]].map(([a, b]) => off(w[0], w[1], d, a * k, b * k)); return { back: `<g id="${id}">${A.limb.svg}</g>`, front: (o) => (o ?? A.hand.svg) + `<clipPath id="${c}"><path d="${F.poly(q)}"/></clipPath><g clip-path="url(#${c})"><g opacity=".999"><use href="#${id}"/></g></g>` }; };
// wrist that puts the grip of a hand on a point
const wristFor = (at, o) => { const l = globalThis.__HANDLOG; globalThis.__HANDLOG = null; const z = F.hand({ ...o, x: 0, y: 0 }); globalThis.__HANDLOG = l; const q = o.by != null ? z.at.tips[o.by] : z.at.grip; return [at[0] - q[0], at[1] - q[1]]; };
const neckS = (base, mid, h, L, k, w = [0.24, 0.17, 0.145], o = {}) => {
  const N = h.at.neck, C = mid ? [base, ...(Array.isArray(mid[0]) ? mid : [mid]), N] : [base, F.lerpP([base], [N], 0.5)[0], N], s = F.sample(C, 4), tw = (d) => s.map((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], g = Math.atan2(b[1] - a[1], b[0] - a[0]) / D, u = i / (s.length - 1), ww = lerp(w[0], w[w.length - 1], u) - 0.05 * Math.sin(u * Math.PI); return off(p[0], p[1], g, 0, d * ww * k); }), { FL } = cols();
  const A = tw(-1), B = tw(1), step = (P) => P.filter((_, i) => i % 2 === 0), P = [...step(A).map((p) => [...p, 0.045, 0, -1]), ...step(B).reverse().map((p) => [...p, 0.045, 0, 1])], n = step(A).length;
  const inner = (o.dark === false ? "" : fillP(path([...tw(0.15), ...tw(1.3).reverse()]), M.furD)) + [-0.55, -0.15, 0.4].map((q, i) => fillP(path(tubePts(tw(q), (u) => 0.03 * k * Math.sin(Math.PI * clamp(0.05 + 0.9 * u)), { tip: false })), i === 2 ? M.furL : FL)).join("") + F.tufts(A, B, { k, n: 10, seed: 71, size: 0.1, light: 0.7 });
  const e = F.furEdge(P, { k, seed: 73, n: 2 });
  return (o.spine ? F.spine(o.spine < 0 ? A : B, { k, n: o.nSpine ?? 6, h: 0.12, side: o.spine < 0 ? -1 : 1, rimC: L.ca, rimW: 0 }) : "") + F.form(e, { k, ...rimsOf(L), fill: cols().base, inner, ink: 0.85, inkD: e.ink(0, n - 1) + e.ink(n, 2 * n - 1) });
};
// shoulders and high back seen from the front, behind a big head (4a, 4b, 14a, 14b, 23b, 10a)
const hunch = (h, L, o = {}) => {
  const { x, y, k } = h, { up = 0, wide = 1, seed = 5 } = o, p = (a, b, ...r) => [x + a * wide * k, y + (b - up) * k, ...r], { FL, base } = cols();
  const top = [p(-0.95, 0.02), p(-0.6, -0.36), p(-0.25, -0.6), p(0.12, -0.68), p(0.5, -0.5), p(0.92, -0.12)];
  const P = [p(-1.3, 4.6, 0), p(-1.36, 3.2, 0.05, 0, -1), p(-1.42, 2.1, 0.06, 0, -1), p(-1.62, 1.3, 0.09, 0, -1), p(-1.6, 0.66, 0.1, 0, -1), p(-1.3, 0.2, 0.12, 0, -1), p(-0.95, 0.0, 0.07, 0, -1), p(-0.6, -0.34, 0.05, 0, -1), p(-0.25, -0.58, 0.05, 0, -1), p(0.12, -0.66, 0.05, 0, 1), p(0.5, -0.48, 0.05), p(0.92, -0.1, 0.07), p(1.26, 0.12, 0.12), p(1.56, 0.6, 0.1), p(1.6, 1.25, 0.09), p(1.4, 2.1, 0.06), p(1.34, 3.2, 0.05), p(1.28, 4.6, 0)];
  const rag = (s) => [p(s * 0.98, 0.34, 1), p(s * 0.88, 0.5), p(s * 1.06, 0.72, 1), p(s * 0.92, 0.84), p(s * 1.14, 1.12, 1), p(s * 0.98, 1.26), p(s * 1.16, 1.6, 1), p(s * 0.96, 1.8), p(s * 1.06, 2.2, 1), p(s * 0.92, 2.5), p(s * 0.96, 4.6)];
  const blade = (s) => pl([p(s * 1.36, 0.36), p(s * 1.05, 0.12), p(s * 0.78, 0.04), p(s * 0.86, 0.3), p(s * 1.1, 0.62), p(s * 1.34, 0.72)], FL) ;
  const blk = pl([p(-0.7, -0.2), p(0, -0.45), p(0.7, -0.15), ...rag(1), ...rag(-1).reverse()], M.furD);
  const bones = (s) => F.ribs({ top: [p(s * 0.86, 0.95), p(s * 0.98, 1.6), p(s * 0.92, 2.3)], bot: [p(s * 0.14, 1.12), p(s * 0.16, 1.75), p(s * 0.2, 2.45)], n: 7, k, bow: 0.2 * s, rim: 1, col: mix(s * L.w[0] > 0 ? M.rimW : M.rimC, M.furD, 0.35), seed: seed + s, light: M.fur }) + [0.35, 0.62, 0.95, 1.4].map((v, i) => pl([p(s * (1.42 - i * 0.01), v), p(s * 1.3, v + 0.2), p(s * 1.26, v + 0.5), p(s * 1.38, v + 0.3)], i % 2 ? FL : cols().dk)).join("");
  return F.spine(top, { k, n: o.nSpine ?? 9, h: 0.12, lean: 0.35, side: -1, seed, rimC: L.ca, rimW: L.wa * 0.5 }) + mass(P, L, { k, seed, n: 3, open: [1, P.length - 2], inner: blk + bones(-1) + bones(1) + blade(-1) + blade(1) + F.tufts([p(-1.6, 1.4), p(-1.45, 0.6), p(-0.9, 0.1)], [p(-1.0, 1.4), p(-0.9, 0.7), p(-0.6, 0.0)], { k, n: 12, seed: 81, size: 0.13, light: 0.6 }) + F.tufts([p(1.6, 1.4), p(1.45, 0.6), p(0.9, 0.1)], [p(1.0, 1.4), p(0.9, 0.7), p(0.6, 0.0)], { k, n: 12, seed: 83, size: 0.13, light: 0.6 }) + F.needle(...p(-1.1, 0.42), -50, 0.26 * k, k) + F.needle(...p(1.22, 0.5), -120, 0.26 * k, k) });
};

// ---- frame 0: it crouches behind the headboard and leans over her
POSES.behind = (st, hd) => {
  const v = V.BED, o = headAt(v.heads.it, st, hd), { x, y, k } = o, L = o.light, { FL, base } = cols(), h = itHead({ ...o, neckBase: [x + 0.25 * k, y + 0.3 * k] }), j = st.jolt ?? 0;
  const K = (a, b, ...r) => [x + (a * 1.42857 - 609) / 350 * k + j * 0.4, y + (b * 1.42857 - 629) / 350 * k - j, ...r];   // key-I1's own pixels
  const hL = st.handL ?? [v.itHandL.x, v.itHandL.y], hR = st.handR ?? [v.itHandR.x, v.itHandR.y], sl = st.slide ?? 0;
  const spineC = [K(368, 278), K(420, 238), K(478, 214), K(530, 212), K(578, 244), K(612, 300), K(632, 370), K(642, 450)];
  const back = mass([K(330, 660), K(348, 520, 0, 0, -1), K(318, 420, 0.03, 0, -1), K(306, 335, 0.05, 0, -1), K(332, 288, 0.06, 0, -1), K(370, 268, 0.05, 0, -1), K(420, 236, 0.03), K(478, 212, 0.03), K(530, 210, 0.03), K(580, 243, 0.03), K(616, 302, 0.03), K(638, 372, 0.03), K(650, 452, 0.03), K(652, 540, 0.03), K(660, 660)], L, { k, seed: 3, n: 3, open: [1, 13],
    inner: pl([K(388, 326), K(450, 282), K(525, 280), K(552, 350), K(600, 660), K(330, 660), K(352, 420)], M.furD) + pl([K(362, 296), K(430, 256), K(505, 234), K(552, 250), K(572, 300), K(560, 322), K(500, 286), K(420, 310), K(366, 340)], FL)
      + F.tufts([K(384, 296), K(470, 240), K(556, 250)], [K(400, 330), K(480, 286), K(552, 316)], { k, n: 13, seed: 12, size: 0.13, light: 0.75, col: cols().lite, dark: cols().dk }) + F.needle(...K(404, 262), -104, 0.26 * k, k) + F.needle(...K(596, 272), -34, 0.26 * k, k) });
  const sp = F.spine(spineC, { k, n: 8, h: 0.12, side: -1, seed: 6, rimC: L.ca, rimW: L.wa * 0.4, s0: 0.08, s1: 0.8, size: [0.5, 1.15, 0.6] });
  // a folded leg seen from the front: thigh and shin lie on each other under one round kneecap
  const fold = (P, crease, hip, kn, an, sd, seed) => { logLeg({ owner: `it.${sd}`, k, headH: 1, creature: true, deep: true, side: true, hip: hip.map((q) => q / k), knee: kn.map((q) => q / k), ankle: an.map((q) => q / k), heel: an.map((q) => q / k), toe: [an[0] / k, an[1] / k + 0.3], fwd: [0, 0] });
    return mass(P, L, { k, seed, n: 2, open: [1, P.length - 2], inner: pl(crease, cols().dk) + pl(F.lerpP(P.slice(2, 7), P.slice(2, 7).map(() => kn), 0.34).concat(F.lerpP(P.slice(2, 7), P.slice(2, 7).map(() => kn), 0.6).reverse()), FL) + F.tufts(P.slice(1, 5).map((q) => q.slice(0, 2)), P.slice(6, 10).reverse().map((q) => q.slice(0, 2)), { k, n: 7, seed: seed + 2, size: 0.09, light: 1, col: cols().lite, dark: cols().dk, q: [0.2, 0.8] }) }); };
  const knees = fold([K(318, 670), K(300, 580, 0.03, 0, -1), K(284, 528, 0.02, 0, -1), K(279, 494, 0.05, 0, -1), K(292, 476, 0.05, 0, -1), K(316, 474, 0.02), K(348, 494, 0.02), K(382, 532, 0.02), K(410, 580, 0.02), K(440, 670)], [K(316, 500), K(336, 540), K(352, 590), K(366, 670), K(336, 670), K(330, 600)], K(452, 640), K(300, 494), K(332, 690), "L", 14)
    + fold([K(630, 670), K(634, 570, 0.02, 0, -1), K(652, 500, 0.02, 0, -1), K(676, 442, 0.02, 0, -1), K(700, 416, 0.05, 0, -1), K(726, 412, 0.06), K(738, 430, 0.05), K(730, 474, 0.03), K(710, 540, 0.03), K(692, 600, 0.02), K(686, 670)], [K(712, 440), K(690, 500), K(672, 570), K(660, 670), K(676, 670), K(686, 590)], K(590, 640), K(712, 434), K(668, 680), "R", 24);
  // the starved flank between her arm and the hearth: seven bones over black, each from the spine round the side to the breast
  let flank = pl([K(556, 256), K(596, 280), K(614, 316), K(632, 376), K(643, 450), K(645, 530), K(640, 660), K(500, 660), K(492, 420), K(530, 330)], M.furD), warm = "";
  for (let i = 0; i < 7; i++) { const u = i / 6, ey = 304 + 33 * i, ex = 607 + 38 * Math.pow(u, 0.55), C = F.sample([K(554 + 4 * i, ey - 40 + 2 * i), K(lerp(554 + 4 * i, ex, 0.66), ey - 26), K(ex, ey + 6), K(ex - 22, ey + 40), K(lerp(ex, 498, 0.62), ey + 72), K(498 + 3 * i, ey + 92)], 4), nC = C.length - 1;
    flank += fillP(path(tubePts(C, (q) => 0.0175 * k * (0.35 + 0.65 * Math.sin(Math.PI * clamp(0.1 + q * 0.84))), { tip: true })), M.furL); const R = C.slice(Math.round(nC * 0.2), Math.round(nC * 0.54)).map((p) => [p[0] + 0.009 * k, p[1] - 0.004 * k]); warm += fillP(path(tubePts(R, (q) => 0.0062 * k * Math.sin(Math.PI * clamp(0.04 + q * 0.92)), { tip: false })), L.wa > 0.3 ? M.rimW : M.rimC); }
  flank += warm;
  // left arm: shoulder, the elbow stands up high in front of the blue door, down onto the board
  const eL = st.elbowL ?? [x + (v.itElbowL.x - 609) / 350 * k, y + (v.itElbowL.y - 629) / 350 * k - j], hoL = { pose: "hook", side: 1, k: 1.12 * k, ang: 97 }, wL = [hL[0] + 0.02 * k, hL[1] - 0.24 * k], AL = arm(K(428, 360), [eL, wL], [0.15, 0.092, 0.075], { ...hoL, side: -1, spread: 1.15, f: { T: { ang: -34 }, 3: { ang: 15 } } }, L, { k, seed: 9, owner: "it.L" }), CL = cuffed(AL, k);
  // right arm: over the board, elbow out, the hand lies on the quilt: this is what she hugs
  const S = K(574, 372), eR = [x + (v.itElbowR.x - 609) / 350 * k - sl * 0.4, y + (v.itElbowR.y - 629) / 350 * k], hoR = { pose: "flat", side: 1, k: 1.18 * k, ang: 116 }, wR = [hR[0] + 0.2 * k - sl, hR[1] - 0.36 * k], AR = arm(S, [eR, wR], [0.17, 0.1, 0.075], hoR, L, { k, seed: 27, owner: "it.R", hairs: 10 });
  // the shoulder flows into the arm: same tone, ink only on its outer edge
  const sP = [K(552, 440, 0), K(538, 384, 0.05, 0, -1), K(550, 340, 0.05, 0, -1), K(576, 322, 0.05), K(604, 340, 0.05), K(618, 392, 0.04), K(622, 446, 0), K(612, 490, 0), K(584, 500, 0)], sE = F.furEdge(sP, { k, seed: 33, n: 2 });
  const shoulder = F.form(sE, { k, rimC: 0, rimW: 0, fill: base, ink: 0.85, inkD: sE.ink(4, 6), inner: pl([K(540, 380), K(556, 392), K(566, 430), K(580, 500), K(540, 500)], cols().dk) + pl([K(574, 344), K(590, 350), K(604, 384), K(610, 440), K(600, 420), K(590, 376)], FL) + F.tufts([K(556, 380), K(580, 336), K(606, 372)], [K(568, 450), K(586, 450), K(606, 450)], { k, n: 7, seed: 35, size: 0.1, light: 1, col: cols().lite, dark: cols().dk }) }) + F.rim([K(548, 356), K(562, 333), K(588, 328)], 1, M.rimC, 0.016 * k, { k, n: 1, gap: 0 });
  return { back: sp + back + knees + flank + CL.back + neckS(K(500, 420), null, h, { ...L, wa: 0, ca: 0 }, k, [0.24, 0.17]) + h.svg, front: CL.front(), hands: AR.svg + shoulder, at: { ...h.at, handL: AL.hand.at, handR: AR.hand.at, elbowL: eL, elbowR: eR, forearm: [eR, wR] } };
};

// ---- the forearm, close
POSES.arm = (st) => {
  const v = V[st.view ?? (st.elbow ? "ARM" : "ADA")].arm, L = lightOfSt(st), from = st.from ?? v.from, to0 = st.to ?? v.to, el = st.elbow ?? v.elbow, w = st.w ?? v.w, k = st.k ?? w / 0.2, sl = st.slide ?? 0, g = Math.atan2(to0[1] - from[1], to0[0] - from[0]), d = [Math.cos(g) * sl, Math.sin(g) * sl], T = (p) => [p[0] + d[0], p[1] + d[1]];
  const J = el ? [T(el), T(to0)] : [T(F.off(...F.lerpP([from], [to0], 0.5)[0], g / D, 0, 0.05 * k)), T(to0)], A = F.limb(T(from), J, el ? [0.11, 0.088, 0.1] : [0.115, 0.1, 0.085], { k, ...rimsOf(L), seed: 45, elbow: el ? 0.85 : 0, bald: !!el, hairs: 16, owner: "it.R", ink: 0.6, fur: 0.03, clump: 0.085 });
  let hr = ""; for (let i = 0; i < 46; i++) { const p = F.along(A.edges.A, 0.03 + 0.94 * h2(i, 1)), q = F.along(A.edges.B, 0.03 + 0.94 * h2(i, 1)), u = 0.1 + 0.8 * h2(i, 2), c = [lerp(p[0], q[0], u), lerp(p[1], q[1], u)], a = p[2] + (h2(i, 3) - 0.5) * 24, l = (0.05 + 0.06 * h2(i, 4)) * k; hr += taperLine([c, off(...c, a, l * 0.5, 0.004 * k), off(...c, a + 6, l)], 0.0055 * k, { col: i % 3 ? cols().lite : i % 2 ? M.rimC : M.skinBL, op: i % 3 ? 0.9 : 0.55 }); }
  const hand = !el && st.hand !== false ? F.hand({ x: A.end[0], y: A.end[1], ang: A.dir + 6, k, pose: "flat", side: 1, ...rimsOf(L), owner: "it.R", w: 0.085 }) : { svg: "" };
  return { front: hand.svg + A.svg + hr, at: { elbow: A.elbows[0], from: T(from), to: T(to0), along: (s) => F.along(A.edges.A, s), dir: A.dir } };
};

// ---- faces
const faceBust = (vh, st, hd, o = {}) => { const q = headAt(vh, st, hd, o.head), k = q.k; q.y += o.dy ?? 0; const h = itHead({ ...q, neckBase: [q.x, q.y + 0.5 * k] }); return { q, h, L: q.light }; };
POSES.two = (st, hd) => { const b = st.bend ?? 0, { q, h, L } = faceBust(V.TWO.heads.it, st, hd, { dy: b }); return { back: hunch({ ...q, y: q.y - b * 0.6 }, L, { up: 0.12, ribs: false }) + h.svg, at: h.at }; };
POSES.face = (st, hd) => { const { q, h, L } = faceBust(V[st.view ?? "MOUTH"].heads.it, st, hd); return { back: hunch(q, L, { up: 0.05, ribs: false }) + h.svg, at: h.at }; };
POSES.behindPa = (st, hd) => { const L0 = { ...LIGHT, ca: 0.55, wa: 0.4, ...st.light }, { q, h, L } = faceBust(V.PAMOUTH.heads.it, { ...st, light: L0 }, hd); return { back: hunch(q, L, { ribs: false }) + h.svg, at: h.at }; };

// ---- 5a: the arm is simply there
POSES.caught = (st, hd) => {
  const v = V.CATCH, o = headAt(v.heads.it, st, hd), { x, y, k } = o, L = o.light, { FL } = cols(), p = (a, b, ...r) => [x + a * k, y + b * k, ...r], h = itHead({ ...o, neckBase: p(0.75, 0.42) }), sh = st.shake ?? 0, u = ease(st.reach ?? 1), g0 = st.grip ?? [v.grip.x, v.grip.y], G = [lerp(g0[0] + 1.5 * k, g0[0], u) + sh, lerp(g0[1] - 2.2 * k, g0[1], u) + sh * 0.6];
  const ho = { pose: "grip", grip: st.fist ?? 1, k: 1.12 * k, ang: st.ang ?? 122, side: -1, ...rimsOf(L) }, W = wristFor(G, ho), S = p(1.7, 0.7), E = [lerp(p(1.5, -1.5)[0], p(1.22, -0.92)[0], u), lerp(p(1.5, -1.5)[1], p(1.22, -0.92)[1], u)], A = arm(S, [E, W], [0.19, 0.11, 0.084], ho, L, { k, seed: 17, owner: "it.L" });
  const top = [p(0.34, 0.0), p(0.62, -0.38), p(1.0, -0.6), p(1.5, -0.66), p(1.9, -0.6)];
  const body = F.spine(top, { k, n: 8, h: 0.18, side: -1, rimC: L.ca, rimW: 0 }) + mass([p(0.3, 0.05, 0.05), p(0.62, -0.36, 0.05), p(1.0, -0.58, 0.05), p(1.5, -0.64, 0.05), p(2.0, -0.6), p(2.0, 2.4), p(1.3, 2.3, 0.05, 0, 1), p(0.98, 1.6, 0.07, 0, 1), p(0.78, 1.0, 0.09, 0, 1), p(0.5, 0.6, 0.06, 0, 1)], L, { k, seed: 5, n: 3, open: [5, 13],
    inner: pl([p(0.5, 0.1), p(0.9, -0.3), p(1.5, -0.4), p(1.6, 0.0), p(1.0, 0.3), p(0.7, 0.6)], FL) + pl([p(0.6, 0.5), p(1.1, 0.3), p(2, 0.4), p(2, 2.4), p(1.2, 2.4), p(0.9, 1.4)], M.furD) + F.ribs({ top: [p(1.5, 0.3), p(1.65, 1.1), p(1.6, 2.1)], bot: [p(0.86, 0.8), p(1.08, 1.4), p(1.28, 2.1)], n: 6, k, bow: 0.2, rim: 1, col: M.rimC }) + F.tufts([p(0.4, 0.05), p(0.9, -0.46), p(1.6, -0.55)], [p(0.7, 0.6), p(1.0, 0.1), p(1.6, 0.0)], { k, n: 14, seed: 19, size: 0.14, light: 0.65 }) });
  return { back: body + neckS(p(0.85, 0.5), null, h, L, k, [0.34, 0.19]) + h.svg + A.under, front: A.front, at: { ...h.at, fist: G, elbow: E, wrist: W } };
};

// ---- 7: it hangs down over her, the head on its side
POSES.hangOver = (st, hd) => {
  const v = V.OVER.heads.it, u = ease(st.drop ?? 1), o = headAt(v, st, hd); o.y -= (1 - u) * 1.9 * o.k; const { x, y, k } = o, L = o.light, X = v.x, Y = v.y, p = (a, b, ...r) => [X + a * k, Y + b * k, ...r], { FL } = cols(), base = p(0.86, -1.3), h = itHead({ ...o, neckBase: base }), n = h.at.nape, hn = { at: { neck: n } }, mid = [[lerp(base[0], n[0], 0.3) + 0.12 * k * u, lerp(base[1], n[1], 0.4)], [lerp(base[0], n[0], 0.72) + 0.12 * k * u, lerp(base[1], n[1], 0.78)]];
  const A = arm(p(-1.05, -1.2), [p(-1.3, 0.2), p(-1.12, 1.72)], [0.17, 0.095, 0.072], { pose: "hang", side: 1, ang: 84 }, L, { k, seed: 57, owner: "it.L" });
  const B = arm(p(0.5, -1.35), [p(1.02, -0.72), p(0.86, -1.5)], [0.17, 0.095, 0.072], null, L, { k, seed: 59, owner: "it.R" });
  const body = mass([p(-1.75, -1.6), p(-1.45, -1.02, 0.1, 0, -1), p(-1.0, -0.84, 0.12, 0, -1), p(-0.62, -0.86, 0.1), p(-0.1, -0.86, 0.09), p(0.42, -0.92, 0.1), p(0.8, -1.2, 0.05), p(0.9, -1.6)], L, { k, seed: 61, n: 3, open: [0, 7], inner: pl([p(-1.4, -1.3), p(-1.0, -0.98), p(-0.4, -0.96), p(0.3, -1.0), p(0.7, -1.4)], M.furD) + pl([p(-1.35, -1.25), p(-1.05, -1.02), p(-0.85, -1.0), p(-0.95, -1.3)], FL) + F.tufts([p(-1.4, -1.35), p(-0.5, -1.3), p(0.6, -1.35)], [p(-1.2, -0.95), p(-0.5, -0.92), p(0.5, -1.0)], { k, n: 13, seed: 63, size: 0.14, light: 0.6 }) });
  return { back: B.limb.svg + A.svg + body + neckS(base, mid, hn, L, k, [0.27, 0.17], { spine: -1, nSpine: 7 }) + h.svg, at: { ...h.at, handL: A.hand.at } };
};

// ---- 9a, 20a, 20b: it bends down to Pa from the right
POSES.bend = (st, hd) => {
  const vn = st.view ?? "DEAL", v = V[vn].heads.it, u = ease(st.drop ?? 1), o = headAt(v, st, hd); o.y -= (1 - u) * 1.7 * o.k; o.x += (1 - u) * 0.5 * o.k; const { k } = o, L = o.light, X = v.x + (1 - u) * 0.3 * k, Y = v.y - (1 - u) * 0.9 * k, p = (a, b, ...r) => [X + a * k, Y + b * k, ...r], { FL } = cols(), h = itHead({ ...o, neckBase: p(0.8, 0.35) });
  const top = [p(0.2, -0.06), p(0.4, -0.42), p(0.7, -0.72), p(1.05, -0.92), p(1.5, -1.05)];
  const body = F.spine(top, { k, n: 9, h: 0.17, side: -1, rimC: L.ca, rimW: 0 }) + mass([p(0.16, 0.0, 0.05), p(0.4, -0.4, 0.05), p(0.7, -0.7, 0.05), p(1.05, -0.9, 0.05), p(1.6, -1.05), p(1.7, 3.0), p(0.72, 3.0, 0.04, 0, 1), p(0.66, 2.1, 0.06, 0, 1), p(0.6, 1.4, 0.08, 0, 1), p(0.5, 0.86, 0.1, 0, 1), p(0.32, 0.45, 0.07, 0, 1)], L, { k, seed: 65, n: 3, open: [6, 14],
    inner: pl([p(0.3, 0.05), p(0.6, -0.42), p(1.05, -0.68), p(1.4, -0.6), p(1.2, -0.1), p(0.8, 0.25), p(0.5, 0.4)], FL) + pl([p(0.5, 0.5), p(0.9, 0.3), p(1.7, 0.2), p(1.7, 3), p(0.9, 3), p(0.78, 1.6)], M.furD) + F.ribs({ top: [p(1.25, 0.75), p(1.35, 1.6), p(1.3, 2.7)], bot: [p(0.64, 1.1), p(0.72, 1.8), p(0.78, 2.7)], n: 7, k, bow: 0.22, rim: 1, col: M.rimC }) + F.tufts([p(0.25, 0.1), p(0.6, -0.55), p(1.2, -0.85)], [p(0.5, 0.6), p(0.85, 0.1), p(1.25, -0.2)], { k, n: 18, seed: 67, size: 0.13, light: 0.7 }) + F.needle(...p(0.72, -0.2), -60, 0.26 * k, k) });
  let hands = "", front = "", back = body + neckS(p(0.72, 0.36), null, h, L, k, [0.33, 0.18]), at = { ...h.at };
  if (vn === "TAKE") { const T = st.take ?? [V.TAKE.axe.x + 0.1 * k, V.TAKE.axe.y - 0.25 * k], lf = ease(st.lift ?? 0), G = [T[0] + lf * 0.66 * k, T[1] - lf * 0.28 * k], ho = { pose: "pinch", k: 1.15 * k, ang: 158 - lf * 34, side: 1, ...rimsOf(L) }, W = wristFor(G, ho), A = arm(p(0.95, 0.75), [p(1.02 - lf * 0.05, 0.35 - lf * 0.5), W], [0.2, 0.11, 0.08], ho, L, { k, seed: 69, owner: "it.L" }); hands = A.svg; at.grip = G; at.hand = A.hand.at; }
  else if (vn === "SMELL") {
    const C = st.chest ?? [V.SMELL.heads.pa.x + 20, V.SMELL.claws.y], cl = clamp(st.close ?? 1), fi = (i) => { const q = 1 - ease(clamp(cl * 3.2 - i)); return { ang: -34 * q, curl: -26 * q, len: 0.02 }; };
    const A = arm(p(1.0, 1.0), [p(0.72, 0.62), [C[0] + 0.62 * k, C[1] - 0.1 * k]], [0.2, 0.12, 0.09], { pose: "hook", k: 1.2 * k, ang: 172, side: 1, f: { 1: fi(0), 2: fi(1), 3: fi(2) } }, L, { k, seed: 77, owner: "it.L" });
    const B = F.hand({ x: C[0] - 0.95 * k, y: C[1] + 0.26 * k, k: 1.15 * k, ang: -4, pose: "hook", side: -1, log: { cover: "Pa's body and the frame edge" }, f: { 1: fi(0.4), 2: fi(1.4), 3: fi(2.2) }, ...rimsOf(L), owner: "it.R", ink: 0.85 }); hands = B.svg + A.svg; at.hand = A.hand.at;
  } else { const A = arm(p(1.05, 0.9), [p(0.62, 1.5), p(0.92, 3.1)], [0.2, 0.12, 0.09], null, L, { k, seed: 79, owner: "it.L" }); back = body + A.svg + neckS(p(0.72, 0.36), null, h, L, k, [0.33, 0.18]); }
  return { back: back + h.svg, front, hands, at };
};

// ---- 10b: past its black flank
POSES.flank = (st) => {
  const x0 = st.x0 ?? V.LAP.flank.x0, k = st.k ?? 900, L = lightOfSt(st), { FL } = cols(), br = Math.sin((st.t ?? 0) * 1.9) * 5, X = (a) => x0 + a + br;
  return { front: mass([[X(250), -60, 0], [X(90), 160, 0.05, 0, -1], [X(20), 480, 0.045, 0, -1], [X(0), 820, 0.03, 0, -1], [X(50), 1120, 0.035, 0, -1], [X(170), 1340, 0.05, 0, -1], [X(230), 1560, 0.06, 0, -1], [X(180), 1990, 0], [1250, 1990, 0], [1250, -60, 0]], L, { k: k * 0.55, seed: 85, n: 4, open: [0, 7], inner: pl([[X(120), 260], [X(60), 560], [X(50), 860], [X(120), 1090], [1200, 1000], [1200, 100]], FL) + pl([[X(170), 1180], [X(280), 1400], [X(300), 1960], [1200, 1960], [1200, 1100]], M.furD) + F.ribs({ top: [[1160, 90], [1190, 600], [1150, 1130]], bot: [[X(110), 300], [X(40), 760], [X(140), 1240]], n: 8, k: k * 0.6, bow: 0.3, rim: 1, col: L.wa > 0.4 ? M.rimW : M.rimC, seed: 87, light: M.furL }) + F.tufts([[X(120), 120], [X(40), 700], [X(200), 1500]], [[X(320), 120], [X(260), 700], [X(330), 1700]], { k: k * 0.6, n: 26, seed: 89, size: 0.13, light: 0.7 }) + F.needle(X(150), 620, -70, 130, 500) }), at: { x: x0 } };
};

// ---- 9b: the claw that points
POSES.pointClaw = (st) => {
  const c = V.POINT.claw, k = st.k ?? c.k * 1.4, L = lightOfSt(st), tp = ease(st.tap ?? 0), ang = (st.ang ?? -152) + tp * 5, tip0 = st.at ?? [c.x - 0.52 * k, c.y - 0.26 * k], ho = { pose: "point", side: -1, ang, k, by: 1 }, W = wristFor([tip0[0] - tp * 0.03 * k, tip0[1] + tp * 0.05 * k], ho), E = [W[0] + 0.62 * k, W[1] + 0.98 * k];
  const A = arm([E[0] + 0.5 * k, E[1] + 0.6 * k], [E, W], [0.15, 0.1, 0.078], ho, L, { k, seed: 91, owner: "it.R", n: 3 }); return { front: A.svg, at: { tip: A.hand.at.tips[1], ...A.hand.at } };
};

// ---- 13b: tick, tick, tick, round her fingers
POSES.fingers = (st) => {
  const v = V.FINGERS, k = st.k ?? v.claw.k, L = { ...lightOfSt(st) }, at = st.at ?? [v.hand.x, v.hand.y], u = clamp(st.u ?? 1), aw = ease(st.away ?? 0), li = ease(st.lift ?? 0), dn = (i) => ease(clamp(u * 4 - i)), up = (i) => { const q = 1 - dn(i); return { ang: -10 * q, curl: 34 * q, len: -0.05 * q }; }, ang = -62 + (1 - ease(u * 1.6)) * 14 - aw * 46;
  const f = { T: { ang: -8 - 30 * (1 - dn(3)), curl: 14 + 26 * (1 - dn(3)) }, 1: up(0), 2: { ...up(1), ang: up(1).ang - li * 5, curl: up(1).curl + li * 9, len: up(1).len - li * 0.012 }, 3: { ...up(2), ang: up(2).ang + 17 } }, off0 = (1 - ease(u * 1.6)) * 0.34 * k + aw * 0.55 * k, W = [at[0] - 0.36 * k - off0 * 0.55, at[1] + 0.6 * k + off0];
  const A = arm([v.claw.from[0] - 0.35 * k - off0 * 0.3, v.claw.from[1] + 0.55 * k + off0], [[v.claw.from[0] - 0.02 * k - off0 * 0.5, v.claw.from[1] + 0.16 * k + off0], W], [0.11, 0.1, 0.082], { pose: "hook", spread: 1.45, side: 1, ang, f }, L, { k, seed: 93, owner: "it.L", n: 3, elbow: 0.2 });
  return { hands: A.svg, at: { ...A.hand.at } };
};

// ---- 13c: it walks on its claws
POSES.walkHand = (st) => {
  const b = V.BOWL2, k = st.k ?? 430, L = lightOfSt(st), X = st.x ?? b.bowl.x + 60, Y = st.y ?? b.table.y - 20, ph = (st.phase ?? 0) * Math.PI * 2, g = ease(st.grab ?? 0), stp = (i) => { const s = Math.sin(ph + i * 2.1) * (1 - g); return { ang: s * 9, curl: Math.max(0, Math.cos(ph + i * 2.1)) * 26 * (1 - g), len: -Math.max(0, Math.cos(ph + i * 2.1)) * 0.035 * (1 - g) }; }, bob = Math.abs(Math.sin(ph * 1.5)) * 0.03 * k * (1 - g);
  const hp = { pose: "walk", to: "grip", u: g * 0.55, split: false, spread: 1.35 + g * 0.5, side: 1, ang: 104 - g * 8 }, lg = globalThis.__HANDLOG; globalThis.__HANDLOG = null; const z0 = F.hand({ ...hp, x: 0, y: 0, k }); globalThis.__HANDLOG = lg;
  const W = [X - z0.at.tips[2][0], Y - Math.max(...z0.at.tips.map((q) => q[1])) - bob], E = [X + 0.98 * k, W[1] - 0.72 * k + bob * 0.5], A = arm([X + 1.35 * k, Y + 0.9 * k], [E, W], [0.13, 0.1, 0.075], { ...hp, f: { T: stp(0), 1: stp(1), 2: stp(2), 3: stp(3) } }, L, { k, seed: 95, owner: "it.R" });
  const c = cuffed(A, k); return { back: c.back, front: c.front(), at: { ...A.hand.at, elbow: E } };
};

// ---- 13a: elbow after elbow after elbow
POSES.elbows = (st) => {
  const v = V.ELBOWS, G = st.gap ?? v.gap, k = st.k ?? 330, L = lightOfSt(st), u = clamp(st.u ?? 1), S = [G.x, G.y], to = st.to ?? [v.hand.x - 26, v.hand.y - 0.86 * k], end = [S, [G.x - 215, G.y - 450], [G.x - 70, G.y - 185], [G.x + 75, G.y - 770], [to[0] + 16, to[1] - 400], to], N = end.length - 1;
  const len = [], th = []; for (let i = 0; i < N; i++) { len.push(Math.hypot(end[i + 1][0] - end[i][0], end[i + 1][1] - end[i][1])); th.push(Math.atan2(end[i + 1][1] - end[i][1], end[i + 1][0] - end[i][0]) / D); }
  const HL = 0.66 * k, tot = len.reduce((a, b) => a + b, 0) + HL, s = u * tot, above = (j) => len.slice(j).reduce((a, b) => a + b, 0) + HL;   // everything from piece j to the claws
  // a piece comes straight up out of the hole; once it is out it folds over, and the next one follows
  const angs = len.map((l, j) => { if (j === 0) return lerp(-150, th[0], ease(clamp((s - above(0) + len[0]) / len[0]))); const q = ease(clamp((s - above(j) + len[j] * 0.35) / (len[j - 1] * 0.95 + len[j] * 0.35))), a0 = -92 + (j % 2 ? 9 : -9); let d = th[j] - a0; if (d > 180) d -= 360; if (d < -180) d += 360; return a0 + d * q; });
  // what folds down lies on the boards until the next elbow lifts it: nothing dips under the floor again
  const lay = (a, py, l) => { const m = clamp((S[1] + 6 - py) / l, -1, 1); return Math.sin(a * D) > m ? (Math.cos(a * D) >= 0 ? Math.asin(m) / D : 180 - Math.asin(m) / D) : a; };
  // walk from the hole: how deep the first joints still are
  let depth = Math.max(0, tot - s), first = 0; while (first < N && depth >= len[first]) { depth -= len[first]; first++; }
  const pts = new Array(N + 1); if (first < N) { pts[first] = [S[0] - Math.cos(angs[first] * D) * depth, S[1] - Math.sin(angs[first] * D) * depth]; for (let j = first; j < N; j++) { if (j > first) angs[j] = lay(angs[j], pts[j][1], len[j] + (j === N - 1 ? HL : 0)); pts[j + 1] = off(pts[j][0], pts[j][1], angs[j], len[j]); } } else { pts[N] = [S[0], S[1] + depth]; }
  for (let j = Math.min(first, N) - 1; j >= 0; j--) pts[j] = [pts[j + 1][0] + (j % 2 ? 6 : -6), pts[j + 1][1] + len[j]];
  const dir = angs[N - 1], hq = first < N ? ease(clamp((s - above(N - 1)) / (len[N - 2] || 1))) : 0, id = TP.uid("g"), gy = G.y + (G.h ?? 120) * 0.3, gx = (G.w ?? 500) / 2;
  const A = arm(pts[0], pts.slice(1), [0.125, 0.108, 0.1, 0.094, 0.086, 0.07], { pose: "rest", to: "hang", u: hq, spread: 1 + 0.5 * (st.reach ?? 0), side: -1, ang: dir + 10 * hq }, L, { k, seed: 97, owner: "it.R" });
  return { front: `<clipPath id="${id}"><path d="M-300 -500H1400V2400H${f1(G.x + gx)}V${f1(G.y)}Q${f1(G.x + gx * 0.7)} ${f1(gy)} ${f1(G.x)} ${f1(gy)}Q${f1(G.x - gx * 0.7)} ${f1(gy)} ${f1(G.x - gx)} ${f1(G.y)}V2400H-300Z"/></clipPath><g clip-path="url(#${id})">${A.svg}</g>`, at: { ...A.hand.at, tip: A.hand.at.tips?.[2], joints: pts } };
};

// ---- 14a: once round the inside of the bowl
POSES.lick = (st, hd) => {
  const v = V.LICK, b = st.bowl ?? v.bowl, a = (st.u ?? 0.3) * 360 + 150, rx = b.w * 0.33, ry = b.w * 0.1, T = [b.x + Math.cos(a * D) * rx, b.y + Math.sin(a * D) * ry], T2 = [b.x + Math.cos((a - 38) * D) * rx * 0.94, b.y + Math.sin((a - 38) * D) * ry * 0.94], { q, h, L } = faceBust(v.heads.it, st, { talk: 1, ears: -0.35, ...hd }), m = h.at.mouth, k = q.k;
  const tg = itHead({ ...q, neckBase: null, ears: 0, tongue: [[lerp(m[0], T2[0], 0.3), m[1] + 0.16 * k], [lerp(m[0], T2[0], 0.75), lerp(m[1], T2[1], 0.78)], T2, T] }).tongue;
  const hn = (s) => arm([b.x + s * (b.w * 0.5 + 0.95 * k), b.y - 0.25 * k], [[b.x + s * (b.w * 0.5 + 0.62 * k), b.y - 0.72 * k], [b.x + s * (b.w * 0.5 + 0.17 * k), b.y - 0.02 * k]], [0.13, 0.1, 0.075], { pose: "hook", side: s > 0 ? 1 : -1, ang: s > 0 ? 128 : 52, k: 0.95 * k, spread: 0.85 }, L, { k, seed: 99 + s, owner: s > 0 ? "it.R" : "it.L" }).svg;
  return { back: hunch(q, L, { up: 0.1, ribs: false }) + h.svg, front: tg, hands: hn(-1) + hn(1), at: { ...h.at, tongue: T } };
};

// ---- 16a: what a crack in the door shows
POSES.crack = (st, hd) => {
  const v = V.CRACK, c = st.crack ?? v.crack, [e0, e1] = v.eyes, u = ease(st.u ?? 0), k = st.k ?? (e1[1] - e0[1]) / 0.4, roll = 90 * (1 - u), L = { ...LIGHT, ca: 1, wa: 0, ...st.light };
  // the lower eye is the pivot: the upper one tips over it
  const ex = 0.2 * k, ey = -0.045 * k, rr = roll * D, y1 = e1[1], hx = c.x - (ex * Math.cos(rr) - ey * Math.sin(rr)), hy = y1 - (ex * Math.sin(rr) + ey * Math.cos(rr)), o = { x: hx, y: hy, k, yaw: 0, roll, light: L, ...hd };
  const h = itHead({ ...o, neckBase: [hx, hy + 0.3 * k] }), id = TP.uid("k"), id2 = TP.uid("k"), y00 = st.y0 ?? -50, y01 = st.y1 ?? 1990, kn = ease(st.knock ?? 0), kk = 0.62 * k, H = F.hand({ x: c.x - 0.33 * kk, y: v.knock.y, k: kk, ang: 6 - kn * 9, pose: "hook", side: 1, ...rimsOf(L), owner: "it.R", log: { cover: "the door leaf" }, curl: 0.05 + kn * 0.12, ink: 0.85 });
  return { back: `<clipPath id="${id}"><path d="M${f1(c.x - c.w / 2)} ${y00}H${f1(c.x + c.w / 2)}V${y01}H${f1(c.x - c.w / 2)}Z"/></clipPath><g clip-path="url(#${id})">${h.svg}</g>`, front: `<clipPath id="${id2}"><path d="M${f1(c.x - c.w * 0.45)} -99H2000V2400H${f1(c.x - c.w * 0.45)}Z"/></clipPath><g clip-path="url(#${id2})">${H.svg}</g>`, at: { ...h.at, knock: H.at.tips[2] } };
};

// ---- 21c: much too far
export const clicks = (u) => { u = clamp(u); const n = 3, q = Math.min(n - 1e-6, u * n), i = Math.floor(q), f = q - i, m = ramp(f, 0.12, 0.62), over = f > 0.62 ? Math.exp(-(f - 0.62) * 22) * Math.sin((f - 0.62) * 50) * 0.03 : 0, W = [0, 0.27, 0.6, 1]; return u >= 1 ? 1 : lerp(W[i], W[i + 1], m) + over; };
POSES.headTurn = (st, hd) => {
  const c = clicks(st.u ?? 0), q = headAt(V.HEAD.heads.it, st, { ...hd, yaw: hd.yaw ?? 180 * (1 - c) }), { x, y, k } = q, L = q.light, { FL } = cols(), p = (a, b, ...r) => [x + a * k, y + b * k, ...r], h = itHead({ ...q, neckBase: p(0, 0.75) }), tw = 1 - Math.abs(((q.yaw + 540) % 360) - 180) / 180;
  const A = [0, 1].map((i) => { const s = i ? 1 : -1; return arm(p(s * 0.62, 0.92), [p(s * 1.02, 0.3), p(s * 0.82, 2.4)], [0.2, 0.115, 0.09], null, L, { k, seed: 103 + i, owner: i ? "it.R" : "it.L", elbow: 1.2 }).svg; });
  const col = [p(0, 0.52), p(0.015, 0.95), p(-0.02, 1.45), p(0.0, 2.2)], half = (s) => pl([p(s * 0.2, 0.78, 1), p(s * 0.44, 0.76), p(s * 0.76, 0.86, 1), p(s * 0.62, 1.12), p(s * 0.38, 1.52, 1), p(s * 0.29, 1.2)], FL) + pl([p(s * 0.76, 0.88, 1), p(s * 0.82, 1.2), p(s * 0.7, 1.55, 1), p(s * 0.62, 1.42), p(s * 0.42, 1.62, 1), p(s * 0.4, 1.5), p(s * 0.62, 1.12)], M.furD) + pl([p(s * 0.2, 0.8, 1), p(s * 0.27, 1.2), p(s * 0.36, 1.54, 1), p(s * 0.22, 1.36), p(s * 0.15, 1.05)], M.furD) + F.rim([p(s * 0.22, 0.84), p(s * 0.295, 1.18), p(s * 0.375, 1.48)], s, s > 0 && L.wa > 0.3 ? M.rimW : M.rimC, 0.018 * k, { k, seed: 5 + s }) + F.rim([p(s * 0.26, 0.8), p(s * 0.48, 0.79), p(s * 0.72, 0.87)], s, M.rimC, 0.014 * k, { k, seed: 15 + s }) + F.ribs({ top: [p(s * 0.07, 1.45), p(s * 0.07, 1.9), p(s * 0.06, 2.35)], bot: [p(s * 0.7, 1.7), p(s * 0.6, 2.0), p(s * 0.48, 2.5)], n: 5, k, bow: 0.18 * -s, rim: 1, col: s > 0 && L.wa > 0.3 ? M.rimW : M.rimC, seed: 7 + s, light: FL }) + F.tufts([p(s * 0.12, 0.66), p(s * 0.34, 0.7), p(s * 0.8, 0.9)], [p(s * 0.24, 0.96), p(s * 0.44, 1.1), p(s * 0.68, 1.06)], { k, n: 12, seed: 9 + s, size: 0.1, light: 0.75, col: cols().lite, dark: cols().dk });
  let bump = ""; for (let i = 0; i < 9; i++) { const a = F.along(col, 0.1 + i * 0.1), w = (0.085 - 0.002 * i) * k, C = [a[0], a[1]], P = [[C[0] - w, C[1] + w * 0.3], [C[0] - w * 0.5, C[1] - w * 0.5], [C[0], C[1] - w * 0.72], [C[0] + w * 0.5, C[1] - w * 0.5], [C[0] + w, C[1] + w * 0.3], [C[0] + w * 0.4, C[1] + w * 0.5], [C[0] + w * 0.1, C[1] + w * 1.7, 1], [C[0] - w * 0.4, C[1] + w * 0.5]]; bump += pl(P.map(([a1, b1]) => [a1 + w * 0.12, b1 + w * 0.35]), M.furD) + pl(P, FL) + F.rim([[C[0] - w * 0.85, C[1]], [C[0] - w * 0.4, C[1] - w * 0.52], [C[0] + w * 0.2, C[1] - w * 0.6]], 1, M.rimC, 0.017 * k, { k, n: 1, gap: 0.05 }) }
  const back = mass([p(-0.2, 0.3, 0), p(-0.3, 0.56, 0.05, 0, -1), p(-0.6, 0.68, 0.09, 0, -1), p(-0.86, 0.86, 0.1, 0, 1), p(-0.88, 1.25, 0.07), p(-0.74, 1.8, 0.05), p(-0.56, 2.6, 0), p(0.56, 2.6, 0), p(0.74, 1.8, 0.05, 0, -1), p(0.88, 1.25, 0.07, 0, -1), p(0.86, 0.86, 0.1, 0, 1), p(0.6, 0.68, 0.09), p(0.3, 0.56, 0.05), p(0.2, 0.3, 0)], L, { k, seed: 111, n: 3, open: [1, 12], inner: half(-1) + half(1) + bump });
  // the skin of the neck winds up like a wrung cloth
  const nk = [p(-0.17, 0.1, 0), p(-0.18, 0.42, 0.04), p(-0.3, 0.72, 0.09), p(-0.1, 0.8, 0.1), p(0.1, 0.8, 0.1), p(0.3, 0.72, 0.09, 0, -1), p(0.18, 0.42, 0.04, 0, -1), p(0.17, 0.1, 0)], folds = [0, 1, 2, 3, 4].map((i) => { const yy = 0.4 + i * 0.075, d = 0.2 * tw; return taperLine([p(-0.22, yy + d), p(-0.05, yy + d * 0.35), p(0.08, yy - d * 0.3), p(0.22, yy - d)], 0.022 * k, { col: i % 2 ? M.furD : FL, a: 0.3, b: 0.3 }); }).join("");
  return { back: A[0] + A[1] + back + mass(nk, L, { k, seed: 113, inkD: "M0 0", rimC: 0, rimW: 0, inner: folds, fill: cols().base }), front: h.svg, at: h.at };
};

// ---- 29: it was there all the time
POSES.under = (st, hd) => {
  const v = V.UNDER, hold = st.hold ?? [v.claw.x, v.claw.y], u = clamp(st.u ?? 1), k = v.claw.k, op = clamp(st.open ?? 1), L = { ...LIGHT, ca: 0.8, wa: 0, ...st.light }, o = { x: v.heads.it.x, y: v.heads.it.y, k: v.heads.it.k, yaw: 4, roll: -8, dark: 1, ears: -0.12, glow: 0.5, ...hd, light: L }; for (const q of ["x", "y", "k"]) if (st[q] != null) o[q] = st[q];
  const h = itHead({ ...o, neckBase: [o.x, o.y + 0.4 * o.k] }), rise = ease(clamp(u / 0.45)), G = [hold[0] + (1 - rise) * 0.2 * k, hold[1] + (1 - rise) * 1.9 * k], P = (a, b, ...r) => [G[0] + a, G[1] + b, ...r], shut = (i) => ease(clamp((u - 0.42) / 0.58 * 3.6 - i * 0.8)), T = F.tones();
  const rm = { rimC: L.ca, rimW: 0, dirC: L.c, dirW: L.w, dash: 0 }, iw = Math.max(2.2, 0.018 * k);
  // three lobes come over the tail from the right, one after the other, 45 px apart; one hooked claw on each
  const lobe = (B, A0, A1, q, len, w) => { let p = B, a; const C = [p]; for (let i = 0; i < 4; i++) { a = lerp(A0[i], A1[i], q); p = off(p[0], p[1], a, len / 4); C.push(p); } const cA = lerp(A0[4], A1[4], q), Z = [off(p[0], p[1], cA, -10)]; for (let i = 0; i < 4; i++) Z.push(off(Z[i][0], Z[i][1], cA - i * 11, 25)); const O = tubePts(F.sample(Z, 2), (s) => 12 * Math.pow(1 - s, 0.72) + 0.6, { tip: false }), cd = path(O);
    const sh = tubePts(F.sample(C, 3).map((c, i, A) => { const n = A[Math.min(A.length - 1, i + 1)], m = A[Math.max(0, i - 1)], g = Math.atan2(n[1] - m[1], n[0] - m[0]) / D; return off(c[0], c[1], g, 0, -w * 0.62); }), () => w * 0.46, { tip: true });
    const e = F.furEdge(tubePts(F.sample(C, 3), (s) => w * (1.06 - 0.16 * s + 0.07 * Math.sin(s * Math.PI)), { tip: true }).map((c) => [c[0], c[1], 0]), { k });
    return { tip: Z[4], svg: fillP(cd, M.claw) + fillP(path(tubePts(Z.slice(1).map((c) => [c[0] + 2, c[1] + 4]), (s) => 4 * (1 - s), { tip: false })), M.toothD) + stroke(cd, iw * 0.8, E.ink) + F.form(e, { k, fill: T.base, ...rm, ink: 0.85, inner: fillP(path(sh), T.shade) }) }; };
  const op0 = [262, 254, 246, 238, 226], cl0 = [202, 188, 174, 160, 152], F3 = [[112, -44, 0], [118, 1, 1], [104, 46, 2]].map(([a, b, i]) => lobe(P(a, b), op0.map((q) => q + 5 * i), cl0.map((q) => q - 4 * i), shut(i), [176, 188, 168][i], 22));
  const thumb = lobe(P(86, 92), [236, 230, 222, 214, 206], [186, 192, 200, 206, 200], shut(1.4), 150, 22);
  // the back of the hand: one shape, thin at the wrist, broad where the lobes begin; the root is open
  const pe = F.furEdge([P(84, 214, 0, 0, -1), P(76, 158, 0.03, 0, -1), P(70, 104, 0, 0, -1), P(78, 40, 0, 0, -1), P(84, -30, 0, 0, -1), P(104, -72, 0), P(134, -66, 0), P(156, -26, 0.02), P(162, 36, 0.02), P(154, 104, 0.05), P(142, 160, 0.05), P(138, 214, 0)], { k, seed: 31, n: 2 });
  const palm = F.form(pe, { k, fill: T.base, ...rm, ink: 0.85, inkD: pe.ink(0, 11), inner: pl([P(96, -50), P(112, -20), P(108, 30), P(114, 80), P(100, 214), P(60, 214), P(60, -50)], T.shade) + /* the wrist sinks back into the black */  pl([P(128, -46), P(142, -20), P(146, 40), P(136, 110), P(130, 60), P(132, 0)], T.plane) + pl([P(60, 220), P(66, 150, 1), P(82, 184), P(90, 126, 1), P(104, 176), P(116, 112, 1), P(124, 168), P(144, 104, 1), P(152, 220)], M.gap) });
  // the arm stays black in the black: two unbroken thin lines, the elbow is a sharp corner, the upper arm runs out to the left and is gone
  const lc = mix(M.skinBL, mix(M.clawL, M.rimC, 0.5), 0.3), eO = P(110, 540), eI = P(48, 446), arm0 = path([P(84, 206), P(80, 300), P(62, 390), eI, P(-60, 452), P(-300, 430), P(-300, 600), P(-60, 566), P(60, 560), eO, P(118, 470), P(140, 380), P(150, 290), P(138, 206)]);
  const ln = (Q, a, b) => taperLine(F.sample(Q, 5), 4.6, { col: lc, a, b }), lines = ln([P(84, 208), P(82, 296), P(66, 380), [eI[0] + 6, eI[1] - 4]], 0.08, 0.1) + ln([[eI[0] + 6, eI[1] - 2], P(-40, 452), P(-150, 446), P(-300, 420)], 0.04, 0.85) + ln([P(138, 208), P(151, 290), P(142, 380), P(120, 470), P(116, 520)], 0.08, 0.1) + ln([P(100, 542), P(20, 552), P(-120, 560), P(-300, 530)], 0.04, 0.85)
    + ln([P(116, 516), P(126, 528), P(112, 530), P(118, 548), P(98, 541)], 0.1, 0.1) + ln([P(146, 352), P(154, 340), P(146, 330)], 0.2, 0.2) + ln([P(70, 402), P(56, 418), P(64, 424)], 0.2, 0.2);
  logArm({ owner: "it.R", k, headH: 1, creature: true, deep: true, side: true, shoulder: P(-300, 510).map((q) => q / k), elbow: P(80, 500).map((q) => q / k), wrist: P(111, 206).map((q) => q / k), handLen: 0.6, sleeveW: 0.3, cuff: P(111, 206).map((q) => q / k), glove: P(111, 206).map((q) => q / k) });
  logHand({ owner: "it.R", wrist: P(111, 206).map((q) => q / k), tip: F3[1].tip.map((q) => q / k), grip: G.map((q) => q / k), pose: "grip", k, headH: 1, big: true });
  const be = v.bedEdge, id = TP.uid("u"), eyesIn = op <= 0 ? "" : `<clipPath id="${id}"><path d="M-200 ${f1(lerp(be.yL, be.yR, -200 / 1080))}L1300 ${f1(lerp(be.yL, be.yR, 1300 / 1080))}V2300H-200Z"/></clipPath><g clip-path="url(#${id})"${op < 1 ? ` opacity="${op.toFixed(2)}"` : ""}>${h.svg}</g>`;
  return { back: eyesIn + thumb.svg, hands: fillP(arm0, M.gap) + lines + F3[2].svg + F3[1].svg + F3[0].svg + palm, at: { ...h.at, hold: G, elbow: P(80, 500), wrist: P(111, 206), tips: [thumb.tip, ...F3.map((q) => q.tip)] } };
};

export function it(pose, st = {}, head = {}) { const f = POSES[pose]; if (!f) throw new Error(`tailypo it: no pose "${pose}" (have ${Object.keys(POSES).join(", ")})`); const r = { back: "", front: "", hands: "", ...f({ t: 0, ...st }, head) }, g = (s, n) => s ? `<g data-part="it-${n}">${s}</g>` : ""; for (const q of ["back", "front", "hands"]) r[q] = g(F.slim(r[q]), q); r.svg = r.back + r.front + r.hands; return r; }
