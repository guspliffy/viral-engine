// The Tailypo: HEAD and every BUST and CLOSE-UP (A1, 23 Dec 2026). Truth: design/ref/creature-ref.jpg (closed face), key-I1, key-I8. Kit: tailypo-fur.mjs. Whole bodies: tailypo-body.mjs (A2).
// ============================== USAGE ==============================
//   import * as IT from "./tailypo.mjs";    every frame: TP.resetIds(); TP.mood(...) FIRST. Screen px; k = px per hh (crown to chin, without ears).
//   IT.itHead(o) -> { svg, back (= the far ear), front, at: { eyes: [[x, y], [x, y]] (screen left, right), nose, mouth, chin, crown, jaw, neck (put the end of the neck here), neckW px, ears: [tipL, tipR] } }
//      o = { x, y (head centre), k, yaw (-180..180, + = faces screen right; 180 = the back of the head), pitch (-20..30, + = looks down), roll (deg, any, + = clockwise),
//            look: [x, y] -1..1 (pupils; 0, 0 = straight out of the face, + = screen right / down before roll),   the eyes have no lids: never blink them
//            talk 0..1 (the line opens a little: x.talk), gape 0..1 (jaw straight DOWN; 4b: .5, 22a: 1), smile 0..1 (23b ONLY), sniff 0..1 (slits open), tongue 0..1 (hangs) | [[x, y], ...] (screen points from the mouth outward: a long lick),
//            ears -1..1 (flat .. up; 0 = the sheet) | [l, r], earBend 0..1 (tips bent under a beam), light: { c: [dx, dy] towards the window, w: [dx, dy] towards the fire, ca, wa 0..1 },
//            dark 0..1 (1 = only eyes and thin ear lines are left: shot 29), glow 1 (light of the eyes on the bone round them), neckBase: [x, y] + owner (logs the head; A2 logs its own) }
//   IT.tip(t, seed) -> deg       its loss of balance: it leans 4-7 deg over half a second, catches itself 3 f too late, leans the other way. Add it to roll / rotate about the feet.
//   IT.it(pose, st, head) -> { back, front, hands, at, svg = back + front + hands }     draw: set, back, what stands between (headboard, bowl, child), front, more, hands. head = itHead's numbers (yaw, look, talk, ...); x, y, k from PL are the defaults of each pose.
//      POSES (st numbers; all have defaults from PL.VIEWS)      see POSE TABLE below the head.
import * as TP from "../../legend-tp-look.mjs";
import * as PL from "../../legend-tp-plan.mjs";
import * as F from "./tailypo-fur.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, hash, clamp, lerp, mix } = TP, { D, f1, path, taperLine, tubePts, fillP, stroke, off } = F;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, ramp = (t, a, b) => ease((t - a) / (b - a)), h2 = (a, b) => hash(a * 2.71 + 0.3, b * 1.93 + 4.1);
export const LIGHT = { c: [-0.78, -0.62], w: [0.95, 0.3], ca: 1, wa: 0.85 };

// ---------- the skull: rows from crown to chin [y, half width, front, back]: flat face, high cheekbones, cheeks fallen in, narrow jaw. In profile: brow, bitten-off nose, lips, chin: NO muzzle
const ROWS = [[-0.5, 0.03, 0.0, -0.1], [-0.47, 0.17, 0.16, -0.25], [-0.41, 0.268, 0.25, -0.35], [-0.31, 0.332, 0.312, -0.42], [-0.2, 0.362, 0.338, -0.45], [-0.11, 0.376, 0.368, -0.45], [-0.03, 0.374, 0.326, -0.44], [0.05, 0.38, 0.33, -0.41], [0.1, 0.374, 0.352, -0.37], [0.145, 0.342, 0.368, -0.31], [0.19, 0.283, 0.335, -0.25], [0.25, 0.246, 0.33, -0.18], [0.32, 0.236, 0.35, -0.11], [0.335, 0.235, 0.348, -0.09], [0.38, 0.222, 0.334, -0.04], [0.43, 0.186, 0.345, 0.03], [0.475, 0.135, 0.335, 0.1], [0.5, 0.07, 0.29, 0.17]];
const SPLIT = 0.33;
// ear: levels [t, inner half width, outer half width, depth of the shell, corner on the outer edge]; the screen-right one is torn
const EARS = { "-1": [[0, 0.17, 0.1, 0.14], [0.1, 0.13, 0.15, 0.14], [0.22, 0.1, 0.168, 0.125], [0.33, 0.082, 0.166, 0.11], [0.4, 0.07, 0.15, 0.1, 1], [0.44, 0.065, 0.112, 0.095, 1], [0.5, 0.057, 0.132, 0.085, 1], [0.62, 0.043, 0.112, 0.065], [0.76, 0.028, 0.078, 0.04], [0.9, 0.013, 0.034, 0.018], [1, 0, 0.004, 0, 1]],
  1: [[0, 0.17, 0.1, 0.14], [0.1, 0.13, 0.142, 0.14], [0.2, 0.103, 0.158, 0.13, 1], [0.24, 0.094, 0.094, 0.12, 1], [0.32, 0.083, 0.146, 0.11, 1], [0.43, 0.066, 0.142, 0.098, 1], [0.46, 0.06, 0.082, 0.09, 1], [0.54, 0.052, 0.086, 0.08, 1], [0.6, 0.045, 0.114, 0.07, 1], [0.76, 0.028, 0.074, 0.04], [1, 0, 0.004, 0, 1]] };
const hermite = (T) => { const n = T.length, m = T.map((r, i) => { const a = T[Math.max(0, i - 1)], b = T[Math.min(n - 1, i + 1)], d = (b[0] - a[0]) || 1; return r.map((v, j) => (b[j] - a[j]) / d); }); return (y) => { y = clamp(y, T[0][0], T[n - 1][0]); let i = 0; while (i < n - 2 && T[i + 1][0] < y) i++; const a = T[i], b = T[i + 1], h = b[0] - a[0] || 1, u = (y - a[0]) / h, u2 = u * u, u3 = u2 * u; return a.map((v, j) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * m[i][j] + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * h * m[i + 1][j]); }; };

export function itHead(o) {
  const { x, y, k, yaw: yw = 0, pitch = 0, roll = 0, look = [0, 0], talk = 0, smile = 0, sniff = 0, glow = 1, dark = 0, seed = 7 } = o, gape = clamp(o.gape ?? 0), L = { ...LIGHT, ...o.light };
  const yaw = ((yw + 540) % 360) - 180, cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), cp = Math.cos(pitch * D), sp = Math.sin(pitch * D), cr = Math.cos(roll * D), sr = Math.sin(roll * D);
  const J = gape * 0.56 + clamp(talk) * 0.05 * (1 - gape), base = mix(M.fur, M.furL, 0.5), lite = mix(M.furL, M.skinBL, 0.45), hollow = M.furD, soft = mix(M.fur, M.furD, 0.45);
  const at = { eyes: [] };
  const rot3 = ([a, b, c]) => { const X = a * cy + c * sy, Z = -a * sy + c * cy; return [X, b * cp + Z * sp, Z * cp - b * sp]; };
  const scr = (X, Y) => [x + (X * cr - Y * sr) * k, y + (X * sr + Y * cr) * k], P3 = (p) => { const q = rot3(p); return scr(q[0], q[1]); };
  // the jaw is one piece that drops; the cheeks are drawn thin between
  const row = hermite(ROWS.map(([b, w, f, bk]) => b > SPLIT ? [b + J, w * (1 - 0.2 * gape), f - 0.05 * gape, bk - 0.02 * gape] : [b, b > 0.15 ? w * (1 - 0.1 * gape * ramp(b, 0.15, 0.3)) : w, f, bk])), ym = (b) => b > SPLIT ? b + J : b;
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
  const RB = [-0.485, -0.43, -0.35, -0.24, -0.13, -0.05, 0.02, 0.075, 0.115, 0.15, 0.19, 0.245, 0.315, 0.345, 0.395, 0.445, 0.482, 0.5].map((b) => b > SPLIT ? b + J : b), NP = 36, ring = [];
  for (const b of RB) { const r = []; for (let i = 0; i < NP; i++) { const q = rot3(S3(i * 360 / NP - yaw, b)); r.push([q[0], q[1]]); } ring.push(r); }
  const seg = []; ring.forEach((r, i) => { for (let j = 0; j < NP; j++) { seg.push([r[j], r[(j + 1) % NP]]); if (i) seg.push([ring[i - 1][j], r[j]]); } });
  const O0 = [0, 0.02], env = (p) => { const dx = p[0] - O0[0], dy = p[1] - O0[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; let best = l; for (const [a, b] of seg) { const ax = a[0] - O0[0], ay = a[1] - O0[1], ex = b[0] - a[0], ey = b[1] - a[1], c = ux * ey - uy * ex; if (Math.abs(c) < 1e-9) continue; const s = (ax * ey - ay * ex) / c, v = (ax * uy - ay * ux) / c; if (v >= -1e-6 && v <= 1 + 1e-6 && s > best) best = s; } return [O0[0] + ux * best, O0[1] + uy * best]; };
  const backness = ramp(Math.abs(yaw), 95, 150), FUR = [0.05, 0.075, 0.05, 0.02, 0.018, 0.015, 0.05, 0.1, 0.105, 0.05, 0.02, 0, 0, 0, 0.012, 0.03, 0.02, 0], NAPE = [0.05, 0.08, 0.08, 0.07, 0.07, 0.08, 0.09, 0.12, 0.12, 0.12, 0.12, 0.1, 0.1, 0.08, 0.08, 0.06, 0.04, 0];
  const sideP = (sd) => RB.map((b, i) => { let e = null; for (const q of ring[i]) if (!e || q[0] * sd > e[0] * sd) e = q; const p = env(e), fl = Math.abs(norm(sd * 90 - yaw)), face = ramp(fl, 34, 78), bk = ramp(fl, 100, 150); return [...scr(p[0], p[1]), lerp(FUR[i] * face, NAPE[i], Math.max(bk, backness)), 0, sd > 0 ? 1 : -1]; });
  const top = env([0, -0.6]), R1 = sideP(1), L1 = sideP(-1).reverse(); L1[L1.length - 1][4] = -1;
  const outline = [[...scr(top[0], top[1]), 0.06, 0, 1], ...R1, ...L1.map((p, i) => [p[0], p[1], p[2], 0, -1])]; outline[R1.length][4] = -1;
  const sil = F.furEdge(outline, { k, seed: 5, n: 2 });

  // ---- ears
  const eIn = Array.isArray(o.ears) ? o.ears : [o.ears ?? 0, o.ears ?? 0], tips = [];
  const ear = (s) => {
    const e = eIn[s < 0 ? 0 : 1] || 0, T = EARS[s], LEN = 0.7, bk = e < 0 ? -e * 66 : 0, sl = (e < 0 ? 18 - e * 26 : 18 - e * 9) * (s < 0 ? 1 : 0.94), beta = 34 + (e < 0 ? -e * 22 : 0), bend = (o.earBend ?? 0);
    const ax = [s * Math.sin(sl * D), -Math.cos(sl * D) * Math.cos((bk + 7) * D), -Math.sin((bk + 7) * D)], wd = [s * Math.cos(beta * D), 0.3 * Math.cos(beta * D), -Math.sin(beta * D)], n0 = [s * Math.sin(beta * D), -0.05, Math.cos(beta * D)], B = [s * 0.262, -0.285, -0.07];
    const at = (t, a, d) => { const bb = Math.max(0, t - 0.45) ** 2 * bend * 1.5; return [0, 1, 2].map((i) => B[i] + ax[i] * LEN * (t - bb * 0.6) + wd[i] * (a + bb * 0.8) - n0[i] * d); };
    const a0 = P3(at(0, 0, 0)), a1 = P3(at(1, 0, 0)), al = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) || 1, lx = -(a1[1] - a0[1]) / al, ly = (a1[0] - a0[0]) / al, lat = (p) => p[0] * lx + p[1] * ly, face = rot3(n0)[2];
    tips[s < 0 ? 0 : 1] = a1;
    const lv = T.map(([t, wi, wo, dp, c]) => { const I = P3(at(t, -wi, 0)), O = P3(at(t, wo, 0)), R = P3(at(t, -wi * 0.2, dp)), q = [I, O, R].sort((a, b) => lat(a) - lat(b)); return { t, lo: q[0], hi: q[2], c: c ? 1 : 0, I, O }; });
    const fu = (t, p, l) => t > 0.97 ? 0.02 : (Math.hypot(p[0] - l.I[0], p[1] - l.I[1]) < Math.hypot(p[0] - l.O[0], p[1] - l.O[1]) ? 0.055 * (1 - t * 0.7) : t < 0.16 ? 0.09 : 0);
    const up = lv.map((l) => [...l.lo, fu(l.t, l.lo, l), l.lo === l.O ? l.c : 0, 1]), dn = [...lv].reverse().slice(1).map((l) => [...l.hi, fu(l.t, l.hi, l), l.hi === l.O ? l.c : 0, -1]); up[up.length - 1][4] = -1; up[up.length - 1][3] = 1;
    const eo = F.furEdge([...up, ...dn], { k, seed: 21 + s, n: 1 }); let inn = "";
    if (face > 0.03) {
      const In = T.map(([t, wi, wo]) => P3(at(t, lerp(-wi, wo, 0.36), 0))), Ou = T.map(([t, wi, wo, , c]) => [...P3(at(t * 0.985, wo - 0.012 * (1 - t), 0)), c ? 1 : 0]), md = (q) => T.map(([t, wi, wo]) => P3(at(t, lerp(-wi, wo, q), 0)));
      inn += fillP(path([...In.slice(0, -1), ...Ou.reverse()]), M.ear) + fillP(path([...In.slice(0, -1), ...md(0.66).slice(0, -1).reverse().map((p, i) => off(p[0], p[1], i * 90, 0.008 * k))]), M.earD);
      for (const [q, t0, t1] of [[0.74, 0.16, 0.6], [0.83, 0.3, 0.52], [0.6, 0.4, 0.86]]) inn += taperLine([0, 0.33, 0.66, 1].map((u) => { const t = lerp(t0, t1, u), wv = 0.02 * Math.sin(u * 3); return P3(at(t, lerp(-0.1 * (1 - t), 0.16 * (1 - t), q) + wv, 0)); }), 0.012 * k, { col: q < 0.7 ? M.skinBL : M.earD, a: 0.3, b: 0.4 });
      let cl = ""; for (let i = 0; i < 9; i++) { const u = i / 8, p = P3(at(0.02 + 0.05 * h2(i, 3), lerp(-0.07, 0.13, u), 0)), q = P3(at(0.2 + 0.2 * h2(i, 5) * (1 - u * 0.4) + 0.05 * (1 - u), lerp(-0.04, 0.14, u) + 0.02, 0)), g = Math.atan2(q[1] - p[1], q[0] - p[0]) / D, w = 0.022 * k, a = off(p[0], p[1], g, 0, -w), b = off(p[0], p[1], g, 0, w); cl += `M${f1(a[0])} ${f1(a[1])}Q${f1((p[0] + q[0]) / 2 + w * 0.5)} ${f1((p[1] + q[1]) / 2)} ${f1(q[0])} ${f1(q[1])}L${f1(b[0])} ${f1(b[1])}Z`; }
      inn += fillP(cl, hollow);
    } else inn += F.tufts(lv.map((l) => l.lo), lv.map((l) => l.hi), { k, n: 9, seed: 40 + s, size: 0.08, light: 0.7, s: [0.1, 0.7] });
    const zb = rot3(B)[2];
    return { z: zb, svg: F.form(eo, { k, fill: base, inner: inn, rimC: L.ca * 1.15, rimW: L.wa * 0.75, dirC: L.c, dirW: L.w, inkD: eo.ink(0, up.length + dn.length - 1), ink: 0.95 }), lv };
  };
  const EL = [ear(-1), ear(1)], far = EL.filter((e) => e.z < -0.17), near = EL.filter((e) => e.z >= -0.17);

  // ---- the face
  let s = "";
  if (Math.abs(yaw) < 128) {
    // big planes: forehead, the plate of the cheekbones, chin; the sides fall away into shadow
    s += both((q) => patch(mir([[0.23, -0.36], [0.3, -0.26], [0.33, -0.16], [0.315, -0.07], [0.35, 0.0], [0.42, 0.03], [0.46, -0.1], [0.44, -0.24], [0.36, -0.36]], q), soft));
    s += patch([[-0.17, -0.33], [-0.06, -0.37], [0.07, -0.365], [0.18, -0.32], [0.215, -0.23], [0.13, -0.19], [0.05, -0.215], [0, -0.17], [-0.05, -0.215], [-0.14, -0.185], [-0.22, -0.23]], M.furL);
    s += both((q) => patch(mir([[0.13, 0.13], [0.2, 0.125], [0.28, 0.085], [0.35, 0.02], [0.372, 0.03], [0.345, 0.095], [0.27, 0.145], [0.19, 0.185], [0.13, 0.19]], q), M.furL));
    s += both((q) => patch(mir([[0.375, 0.09], [0.32, 0.135], [0.235, 0.175], [0.175, 0.21, 1], [0.195, 0.235], [0.168, 0.262, 1], [0.198, 0.275], [0.186, 0.302, 1], [0.225, 0.335], [0.245, 0.37], [0.3, 0.34], [0.38, 0.22]], q), hollow));
    s += patch([[-0.05, -0.07], [0.0, -0.1], [0.05, -0.07], [0.05, 0.03], [0.085, 0.1], [0.1, 0.17], [0.05, 0.205], [0, 0.19], [-0.05, 0.205], [-0.1, 0.17], [-0.085, 0.1], [-0.05, 0.03]], mix(base, M.furL, 0.55));
    s += patch([[-0.11, 0.43], [-0.12, 0.375], [-0.06, 0.395], [0.06, 0.395], [0.12, 0.375], [0.11, 0.43], [0.06, 0.475], [-0.05, 0.48]], M.furL);
    // sockets: deep, ragged, with the skin in folds under them
    const EX = 0.2, EY = -0.03;
    s += both((q) => patch(mir([0, 28, 60, 90, 122, 152, 180, 208, 238, 270, 300, 332].map((a, i) => { const r = [0.142, 0.14, 0.142, 0.15, 0.152, 0.15, 0.142, 0.138, 0.136, 0.134, 0.138, 0.142][i]; return [EX + Math.cos(a * D) * r, EY + Math.sin(a * D) * r]; }), q), hollow));
    s += both((q) => [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const a = 38 + i * 17, r0 = 0.14, r1 = 0.17 + 0.035 * h2(i, 9 + q); return line(mir([[EX + Math.cos(a * D) * r0, EY + Math.sin(a * D) * r0], [EX + Math.cos((a + 9) * D) * r1, EY + Math.sin((a + 9) * D) * r1], [EX + Math.cos((a + 20) * D) * (r1 + 0.012), EY + Math.sin((a + 20) * D) * (r1 + 0.012)]], q), 0.013, hollow); }).join(""));
    // brows: a ridge of bone, a frown that never goes away
    s += both((q) => patch(mir([[0.05, -0.115], [0.11, -0.185], [0.2, -0.205], [0.29, -0.175], [0.335, -0.115], [0.3, -0.15], [0.2, -0.178], [0.11, -0.155]], q), lite) + line(mir([[0.022, -0.09], [0.045, -0.135], [0.09, -0.18], [0.13, -0.225]], q), 0.02, hollow) + line(mir([[0.012, -0.17], [0.03, -0.205], [0.028, -0.25]], q), 0.012, hollow) + line(mir([[0.09, -0.245], [0.16, -0.262], [0.22, -0.25]], q), 0.01, hollow, 0.8) + lit(mir([[0.1, -0.198], [0.17, -0.217], [0.25, -0.2], [0.3, -0.168]], q), 0.017, 0.75));
    // veins at the temple, a scar over the brow, one on the cheek
    s += both((q) => line(mir([[0.35, -0.2], [0.315, -0.22], [0.3, -0.27], [0.255, -0.29], [0.24, -0.33]], q), 0.011, M.skinBL) + line(mir([[0.3, -0.27], [0.32, -0.3], [0.31, -0.34]], q), 0.009, M.skinBL) + line(mir([[0.315, -0.22], [0.27, -0.225], [0.25, -0.24]], q), 0.008, M.skinBL));
    const scar = (P) => line(P, 0.017, hollow) + line(P.map(([a, b]) => [a + 0.012, b + 0.004]), 0.008, lite) + [0.25, 0.5, 0.75].map((u) => { const a = P[0], b = P[P.length - 1], m = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; return line([[m[0] - 0.024, m[1] - 0.008], [m[0] + 0.024, m[1] + 0.006]], 0.009, hollow); }).join("");
    s += scar([[0.115, -0.33], [0.13, -0.28], [0.12, -0.235], [0.15, -0.2]]) + scar([[-0.27, 0.075], [-0.23, 0.12], [-0.215, 0.17]]);
    // nose: two slits in the bone, nothing else
    const w = 0.35 * sniff; s += both((q) => patch(mir([[0.046, 0.056], [0.078 + 0.03 * w, 0.1], [0.092 + 0.05 * w, 0.142], [0.062, 0.178], [0.022 - 0.02 * w, 0.186], [0.026, 0.12]], q), lite) + patch(mir([[0.045, 0.072, 1], [0.066 + 0.045 * w, 0.112], [0.077 + 0.07 * w, 0.143 + 0.02 * w], [0.05, 0.166 + 0.03 * w], [0.022 - 0.025 * w, 0.18 + 0.03 * w, 1], [0.034 - 0.02 * w, 0.125]], q), E.pin) + line(mir([[0.05, 0.05], [0.085 + 0.03 * w, 0.1], [0.098 + 0.05 * w, 0.145]], q), 0.012, hollow));
    s += line([[-0.055, 0.0], [-0.03, 0.012], [0, 0.004], [0.03, 0.012], [0.055, 0.0]], 0.01, hollow, 0.8) + line([[-0.045, 0.026], [0, 0.034], [0.045, 0.026]], 0.008, hollow, 0.8);
    // cheeks: skin over bone, dry folds down to the jaw
    s += both((q) => line(mir([[0.105, 0.19], [0.135, 0.235], [0.14, 0.285]], q), 0.012, hollow) + line(mir([[0.335, 0.05], [0.29, 0.115], [0.215, 0.165], [0.165, 0.2]], q), 0.012, hollow) + [0, 1, 2, 3].map((i) => line(mir([[0.3 - i * 0.03, 0.12 + i * 0.016], [0.27 - i * 0.025, 0.17 + i * 0.022], [0.235 - i * 0.018, 0.215 + i * 0.03]], q), 0.014, i % 2 ? M.furL : base)).join("") + lit(mir([[0.362, 0.005], [0.335, 0.07], [0.27, 0.12], [0.2, 0.15]], q), 0.02, 0.85) + lit(mir([[0.235, 0.24], [0.212, 0.3], [0.2, 0.36], [0.17, 0.42]], q), 0.014, 0.7));
    s += eyes(EX, EY) + mouth();
    s += both((q) => [0, 1, 2, 3, 4].map((i) => line(mir([[0.35 - 0.008 * i, 0.0 + i * 0.024], [0.375, 0.03 + i * 0.024], [0.42, 0.075 + i * 0.022]], q), 0.022, i % 2 ? hollow : M.furL)).join(""));
  }
  function eyes(EX, EY) {
    let r = "";
    for (const q of [-1, 1]) {
      const rel = norm(phiOf(q * EX, EY) + yaw), fx = Math.pow(Math.max(0, Math.cos(Math.min(90, Math.abs(rel) * 0.92) * D)), 0.6); if (Math.abs(rel) > 97 || fx < 0.05) continue;
      const c = rot3(S3(clamp(rel, -91, 91) - yaw, EY, -0.012)), R = 0.101, P = (u, v) => scr(c[0] + u * fx * R, c[1] + v * R), ringP = (m, ox = 0, oy = 0, sd = 1) => path([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const a = i * 36 * D, w = m * (1 + 0.022 * Math.sin(i * 2.4 + sd + q)); return P(ox + Math.cos(a) * w, oy + Math.sin(a) * w); })), id = TP.uid("e");
      const px = clamp(look[0], -1.2, 1.2) * 0.5 + Math.sin(rel * D) * 0.12, py = clamp(look[1], -1.2, 1.2) * 0.5 + sp * 0.2, d0 = ringP(1);
      if (glow) r += [[1.26, 0.25], [1.13, 0.5]].map(([m, a]) => `<path d="${ringP(m, 0, 0.05)}" fill="none" stroke="${E.eyeD}" stroke-width="${f1(0.014 * k)}" stroke-dasharray="${f1(0.16 * k)} ${f1(0.05 * k)} ${f1(0.3 * k)} ${f1(0.11 * k)}" stroke-dashoffset="${f1((0.2 + q * 0.1) * k)}" opacity="${(a * glow).toFixed(2)}"/>`).join("");
      r += `<clipPath id="${id}"><path d="${d0}"/></clipPath>` + fillP(d0, E.eye) + `<g clip-path="url(#${id})">` + fillP(ringP(0.9, 0.05, 0.16), E.eyeL, 0.4) + fillP(ringP(0.82, 0.02, 0.08), E.eye) + fillP(ringP(1.3, 0, 0) + ringP(1.05, 0.03, 0.15), E.eyeD).replace("<path", `<path fill-rule="evenodd"`) + "</g>" + stroke(d0, Math.max(2, 0.02 * k), E.ink);
      r += fillP(path([0, 60, 120, 180, 240, 300].map((a) => P(px + Math.cos(a * D) * 0.17 / Math.max(0.5, fx) * fx, py + Math.sin(a * D) * 0.175))), E.pin) + fillP(path([0, 72, 144, 216, 288].map((a) => P(px - 0.34 + Math.cos(a * D) * 0.1, py * 0.6 - 0.4 + Math.sin(a * D) * 0.085))), E.glint);
      at.eyes.push(scr(c[0], c[1]));
    }
    return r;
  }
  function mouth() {
    const hw = 0.208 + 0.115 * smile, e = 2.6 + 6 * gape, g = gape, U = [-1, -0.975, -0.9, -0.78, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.78, 0.9, 0.975, 1];
    const yL = (u) => 0.324 + 0.01 * u * u - smile * 0.205 * Math.pow(Math.abs(u), 2.8) + smile * 0.012, up = U.map((u) => [hw * u, yL(u) - (0.045 * g + 0.006 * talk) * (1 - u * u)]), lo = U.map((u) => { const q = 1 - Math.pow(Math.abs(u), e); return [hw * u * (1 - 0.3 * g * q), yL(u) + J * 0.985 * q]; });
    let r = ""; const open = J > 0.004;
    // the skin round it: thin wet lips like a seam
    r += line(up.map(([a, b]) => [a * 1.0, b - 0.017]), 0.01, lite, 0.7, true);
    if (open) {
      const hole = put([...up, ...[...lo].slice(1, -1).reverse()], true).P, id = TP.uid("m"), d = path(hole); let t = "";
      const gu = 0.05 * g + 0.012 * talk; t += fillP(d, M.mouthIn);
      if (g > 0.05) { const jb = 0.33 + J; t += patch([[-0.1, jb + 0.02], [-0.085, jb - 0.12 * g], [-0.04, jb - 0.2 * g], [0.0, jb - 0.185 * g], [0.045, jb - 0.2 * g], [0.085, jb - 0.12 * g], [0.1, jb + 0.02]], mix(M.mouthIn, M.gum, 0.55), 1, true) + line([[0, jb], [0.006, jb - 0.08 * g], [0, jb - 0.17 * g]], 0.012, M.mouthIn, 1, true); }
      t += patch([...up.map(([a, b]) => [a * 1.05, b - 0.03]), ...[...up].reverse().map(([a, b], i) => [a, b + gu * (0.75 + 0.5 * h2(i, 2))])], M.gum, 1, true) + patch([...lo.map(([a, b]) => [a * 1.05, b + 0.03]), ...[...lo].reverse().map(([a, b], i) => [a * 0.97, b - gu * (0.75 + 0.5 * h2(i, 6))])], M.gum, 1, true);
      const tooth = (u, L0, dir, wid, lean) => { const b = dir > 0 ? [hw * u, yL(u) - 0.045 * g * (1 - u * u) + gu * 0.55] : [hw * u * (1 - 0.3 * g), yL(u) + J * (1 - Math.pow(Math.abs(u), e)) - gu * 0.55], tp = [b[0] + lean, b[1] + dir * L0], m = [b[0] + lean * 0.2, b[1] + dir * L0 * 0.5], z = put([[b[0] - wid, b[1] - dir * 0.012], [m[0] - wid * 0.62, m[1]], [tp[0], tp[1], 1], [m[0] + wid * 0.62, m[1]], [b[0] + wid, b[1] - dir * 0.012]], true, -0.01), z2 = put([[b[0] + wid * 0.25, b[1]], [m[0] + wid * 0.15, m[1]], [tp[0], tp[1], 1], [m[0] + wid * 0.6, m[1]], [b[0] + wid * 0.95, b[1]]], true, -0.01); if (!z.on || Math.abs(z.rc) > 84) return ""; const dd = path(z.P); return stroke(dd, 0.016 * k, E.ink) + fillP(dd, M.tooth) + fillP(path(z2.P), M.toothD); };
      const TU = [[-0.86, 0.5], [-0.68, 0.95], [-0.5, 0.55], [-0.31, 1.15], [-0.12, 0.5], [0.07, 0.72], [0.27, 1.3], [0.45, 0.5], [0.63, 0.85], [0.82, 0.55]], TD = [[-0.7, 0.7], [-0.47, 1.1], [-0.22, 0.55], [0.03, 0.8], [0.27, 0.5], [0.5, 1.2], [0.72, 0.65]], sc = 0.125 * g + 0.03 * Math.min(1, talk * 1.6) * (1 - g);
      t += TD.map(([u, l], i) => tooth(u, l * sc * 0.86, -1, 0.0125 + 0.006 * g, (h2(i, 11) - 0.5) * 0.03 * g)).join("") + TU.map(([u, l], i) => tooth(u, l * sc, 1, 0.013 + 0.0075 * g, (h2(i, 12) - 0.5) * 0.035 * g)).join("");
      // strings of spit, thinner in the middle
      if (g > 0.12) for (const [u, v, bow, w0] of [[-0.31, -0.42, 0.018, 1], [0.27, 0.36, -0.02, 1.25], [0.63, 0.55, 0.012, 0.7]]) { const a = [hw * u, yL(u) + sc * 0.95], b = [hw * v * 0.7, yL(v) + J - sc * 0.7], z = put([0, 0.25, 0.5, 0.75, 1].map((q) => [lerp(a[0], b[0], q) + bow * Math.sin(q * 3.14), lerp(a[1], b[1], q)]), true, -0.01); if (z.on) t += fillP(path(tubePts(z.P, (q) => k * w0 * (0.0022 + 0.007 * Math.pow(Math.abs(q - 0.55) * 1.8, 2)), { tip: false })), E.tear, 0.62); }
      r += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${t}</g>` + stroke(d, Math.max(2.2, (0.017 + 0.006 * g) * k), E.ink);
      // the cheeks: threads of skin that still hold the jaw
      if (g > 0.08) r += both((q) => [[0.94, 0.17, 0.62, 0.02], [0.985, 0.05, 0.42, 0.028]].map(([u, y0, y1, w0]) => { const z = put([0, 0.3, 0.65, 1].map((v) => [q * hw * (lerp(u, u - 0.12 * g, v) - 0.05 * Math.sin(v * 3.1)), 0.325 + J * lerp(y0 * 0.2, y1, v)]), true); if (!z.on) return ""; const dd = path(tubePts(z.P, (v) => k * w0 * (0.32 + 1.1 * Math.pow(Math.abs(v - 0.5) * 2, 2)) * (0.5 + 0.5 * g), { tip: false })); return stroke(dd, 0.012 * k, E.ink) + fillP(dd, M.skinB); }).join(""));
      r += line(lo.map(([a, b]) => [a * 0.93, b + 0.02]), 0.012, lite, 0.8, true);
    } else {
      const z = put(up, true), Q = z.P.filter((_, i) => Math.abs(z.R[i]) < 89); if (Q.length > 1) r += taperLine(Q.map((p) => [p[0], p[1]]), Math.max(2.4, 0.021 * k), { col: E.pin, a: 0.1, b: 0.1 });
      r += line(up.slice(3, 9).map(([a, b]) => [a, b + 0.016]), 0.009, lite, 0.9, true) + line(up.slice(9, 13).map(([a, b]) => [a, b + 0.016]), 0.008, lite, 0.6, true);
    }
    // stitches of skin across the seam: they stretch when it opens, gone when it gapes
    const hold = 1 - ramp(g, 0.06, 0.3); if (hold > 0.02) for (const [i, u] of [-0.92, -0.74, -0.55, -0.33, -0.13, 0.1, 0.31, 0.5, 0.72, 0.9].entries()) { const y0 = yL(u), q = J * (1 - Math.pow(Math.abs(u), e)), l = (0.02 + 0.022 * h2(i, 21)) * hold, n = (h2(i, 22) - 0.5) * 0.022; r += line([[hw * u - n, y0 - l], [hw * u, y0 + q * 0.4], [hw * u + n, y0 + q + l * 0.9]], 0.0135, open ? M.skinB : E.pin, 1, true, { a: 0.35, b: 0.35 }); if (!open) r += line([[hw * u - n + 0.012, y0 - l * 0.8], [hw * u + 0.012, y0 - 0.008]], 0.007, lite, 0.9, true); }
    // smile: folds the cheeks had never made before
    if (smile > 0.02) r += both((q) => line([[0.2, 0.17], [0.27, 0.13], [0.325, 0.07]].map(([a, b]) => [q * a, b]), 0.016 * smile, hollow) + line([[0.25, 0.3], [0.3, 0.235], [0.335, 0.16]].map(([a, b]) => [q * a, b]), 0.016 * smile, base) + line([[0.225, 0.3], [0.285, 0.23], [0.33, 0.14]].map(([a, b]) => [q * a, b]), 0.012 * smile, lite));
    r += [0, 1, 2, 3, 4].map((i) => line([[-0.045 + i * 0.02, 0.392 + 0.004 * i], [-0.03 + i * 0.02, 0.408]], 0.01, hollow)).join("") + line([[-0.07, 0.386], [0, 0.394], [0.075, 0.384]], 0.013, hollow);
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
    const a = yaw > 0 ? [-168, -96] : [96, 168]; bk += fillP(path([...col(a[0], -0.4, 0.3), ...col(a[1], -0.2, 0.3).reverse()]), soft);
    bk += F.tufts(col(yaw > 0 ? -178 : 100, -0.44, 0.3), col(yaw > 0 ? -100 : 178, -0.4, 0.3), { k, n: 20, seed: 61, size: 0.13, light: 0.66 }) + (Math.abs(yaw) > 100 ? F.tufts(col(yaw > 0 ? 100 : -178, -0.44, 0.3), col(yaw > 0 ? 178 : -100, -0.4, 0.3), { k, n: 20, seed: 63, size: 0.13, light: 0.6 }) : "");
    const sm = put([[0, 0]], true); void sm; const mid = [-0.4, -0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3].map((b) => [norm(180 + yaw), b]).filter((p) => Math.abs(p[0]) < 86).map((p) => P3(S3(p[0] - yaw, p[1], 0.005)));
    if (mid.length > 3) { bk += taperLine(mid, 0.03 * k, { col: hollow }) + mid.slice(1).map((p, i) => { const g = 90 + roll, w = 0.05 * k, a1 = off(p[0], p[1], g, -w * 0.5, -w), b1 = off(p[0], p[1], g, -w * 0.5, w), t = off(p[0], p[1], g, w * 2.1); return fillP(`M${f1(a1[0])} ${f1(a1[1])}Q${f1(p[0])} ${f1(p[1])} ${f1(t[0])} ${f1(t[1])}Q${f1(p[0] + w * 0.6)} ${f1(p[1])} ${f1(b1[0])} ${f1(b1[1])}Z`, i % 2 ? M.furL : M.fur); }).join(""); }
  }
  const head = F.form(sil, { k, fill: base, inner: bk + s, rimC: L.ca, rimW: L.wa, dirC: L.c, dirW: L.w });
  const back = far.map((e) => e.svg).join(""), front = head + near.map((e) => e.svg).join("") + tongueS();
  at.nose = P3(S3(clamp(norm(yaw), -91, 91) - yaw, 0.14)); at.mouth = P3(S3(clamp(norm(yaw), -91, 91) - yaw, 0.33 + J / 2)); at.chin = P3(S3(clamp(norm(yaw), -91, 91) - yaw, 0.49 + J)); at.crown = scr(top[0], top[1]); at.ears = tips; at.neck = P3([0, 0.16, -0.2]); at.jaw = at.neck; at.neckW = 0.17 * k;
  if (o.neckBase) logHead({ owner: o.owner ?? "it", head: [x, y], jaw: at.jaw, neckTop: at.neck, neckBase: o.neckBase, headH: k, rot: roll, hidden: true });
  return { back, front, svg: back + front, at };
}
export function tip(t, seed = 1) { const P = 1.35, q = t / P + hash(seed, 3.3), i = Math.floor(q), f = q - i, amp = (j) => (j % 2 ? -1 : 1) * (4 + 3 * hash(seed + j, 1.7)), a = amp(i - 1), b = amp(i), u = clamp(f / 0.42), lean = u * u * (3 - 2 * u); const c = ramp(f, 0.52, 0.595), wob = f > 0.595 ? Math.exp(-(f - 0.595) * 16) * Math.sin((f - 0.595) * 46) * 0.22 : 0; const rest = 0.25; return lerp(a * rest, b * 1.08, lean) * (1 - c) + b * (rest + wob) * c; }

// ============================== POSES ==============================
const POSES = {};
export function it(pose, st = {}, head = {}) { const f = POSES[pose]; if (!f) throw new Error(`tailypo it: no pose "${pose}" (have ${Object.keys(POSES).join(", ")})`); const r = { back: "", front: "", hands: "", ...f({ t: 0, ...st }, head) }; r.svg = r.back + r.front + r.hands; return r; }
