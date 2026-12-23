// Santa Compana: the six faces UNDER the wet cloth (never skin): a head sculpted as a solid, the cloth shrunk onto it. A1, 23 Dec 2026. Scene writers use shroud.mjs.
//   head(o) -> ctx for pressInto(C, ctx): o = the face() options of shroud.mjs. Unit = k (crown to chin), x right, y down, z to us; centre between crown and chin.
import * as SC from "../../legend-sc-look.mjs";
import { logHead } from "../../limbs.mjs";
import { vn, smax, smin, sm } from "./shroud-cloth.mjs";
const { M, E, clamp, lerp, hash, mix } = SC, R1 = (v) => Math.round(v * 10) / 10;
//            w: width, cr: skull height, br: brow, no: nose length, nz: nose out, ho: hook, ck: cheekbone, hol: hollow cheek, jw: jaw width, jy: chin lower, cz: chin out, mw / mh: mouth, lip: lips sunk in, pit: own pitch, sc: size
const KINDS = [
  { w: 0.98, cr: 1.0, br: 1.1, no: 1.2, nz: 0.035, ho: 0.03, ck: 1.05, hol: 1.25, jw: 0.95, jy: -0.045, cz: 0.05, mw: 1.1, mh: 0.72, lip: 0.06, pit: 4, old: 1 },
  { w: 0.9, cr: 0.96, br: 1.0, no: 1.12, nz: 0.01, ho: 0, ck: 1.0, hol: 1.1, jw: 0.86, jy: 0.1, cz: 0, mw: 0.92, mh: 1.42, lip: 0, pit: 0, old: 0.4 },
  { w: 1.17, cr: 0.95, br: 0.85, no: 0.84, nz: -0.01, ho: 0, ck: 1.2, hol: 0.35, jw: 1.4, jy: -0.02, cz: -0.01, mw: 1.35, mh: 0.88, lip: 0, pit: -3, old: 0.5 },
  { w: 0.92, cr: 0.98, br: 1.25, no: 1.08, nz: 0.02, ho: 0.01, ck: 1.25, hol: 1.6, jw: 0.9, jy: 0.055, cz: 0.02, mw: 1.12, mh: 1.25, lip: 0, pit: -15, old: 0.8 },
  { w: 1.0, cr: 1.06, br: 1.45, no: 0.95, nz: 0, ho: 0, ck: 1.0, hol: 0.9, jw: 1.05, jy: 0.0, cz: 0, mw: 1.0, mh: 0.95, lip: 0, pit: 19, old: 0.6 },
  { w: 1.02, cr: 1.08, br: 0.7, no: 0.66, nz: -0.03, ho: 0, ck: 0.8, hol: 0.9, jw: 0.85, jy: -0.05, cz: -0.02, mw: 0.95, mh: 1.05, lip: 0, pit: -6, old: 0, sc: 0.68 },
];
const S = Math.sqrt, ell = (x, y, z, a, b, c) => { const px = x / a, py = y / b, pz = z / c, k0 = S(px * px + py * py + pz * pz), qx = px / a, qy = py / b, qz = pz / c, k1 = S(qx * qx + qy * qy + qz * qz); return k1 < 1e-6 ? -Math.min(a, b, c) : (k0 * (k0 - 1)) / k1; };
const cap = (x, y, z, ax, ay, az, bx, by, bz, r0, r1) => { const dx = bx - ax, dy = by - ay, dz = bz - az, px = x - ax, py = y - ay, pz = z - az; let h = (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz); h = h < 0 ? 0 : h > 1 ? 1 : h; const ex = px - dx * h, ey = py - dy * h, ez = pz - dz * h; return S(ex * ex + ey * ey + ez * ez) - r0 - (r1 - r0) * h; };

export function head(o) {
  const kind = (((o.kind ?? 0) % 6) + 6) % 6, K = KINDS[kind], sd = (o.seed ?? 1) * 7.3 + kind * 31, j = (i, a) => (hash(sd + i * 3.7) * 2 - 1) * a, press = clamp(o.press ?? 1), suck = clamp(o.k < 130 ? Math.max(0.5, o.suck ?? 0) : o.suck ?? 0), blow = clamp(o.blow ?? 0), talk = clamp(o.talk ?? 0), sniff = clamp(o.sniff ?? 0), [lkx, lky] = o.look ?? [0, 0];
  const w = K.w * (1 + j(1, 0.05)), op = clamp(0.3 + 0.7 * Math.max(suck, talk * 0.8) - 0.16 * blow), jaw = 0.42 + K.jy + j(2, 0.02) + 0.15 * op * (0.6 + 0.4 * K.mh), my = 0.262 + 0.42 * K.jy + 0.05 * op + j(3, 0.008), mw = (o.k < 130 ? 0.13 : 0.104) * K.mw * (1 + j(4, 0.08)) * (0.9 + 0.12 * suck), mh = (0.05 + 0.115 * op) * K.mh, md = 0.06 + 0.28 * Math.max(suck, talk * 0.45, 0.12) * (1 - blow), ms = 0.045 + 0.045 * suck;
  const eyx = 0.118 * (0.75 + 0.25 * w), eyy = 0.002 + j(5, 0.008), ty = j(6, 0.022), el = lkx * 0.028, ely = lky * 0.02, sl = o.slide ?? 0, nr = 0.026, nt = 0.036 + 0.004 * K.nz, nl = 0.092 * K.no, twist = j(7, 0.05) + lkx * 0.03;
  const yaw = ((o.yaw ?? 0) * Math.PI) / 180, pit = (((o.pitch ?? 0) + K.pit * (o.ownPitch ?? 1)) * Math.PI) / 180, rol = ((o.roll ?? 0) * Math.PI) / 180, k = o.k * (K.sc ?? 1), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit), cr = Math.cos(rol), sr = Math.sin(rol);
  // object -> view: yaw about y (+z goes to +x), pitch about x (+z goes to +y)
  const toV = (x, y, z) => { const X = x * cy + z * sy, Z = -x * sy + z * cy; return [X, y * cp + Z * sp, -y * sp + Z * cp]; }, toO = (X, Y, Z) => { const y = Y * cp - Z * sp, zz = Y * sp + Z * cp; return [X * cy - zz * sy, y, X * sy + zz * cy]; };
  const f3 = 1 + 0.06 * (K.br - 1), bul = blow * 0.1;
  const sdf = (x0, y, z) => {
    const x = x0 - ty * (y + 0.1) - twist * 0.25 * Math.max(0, y), ax = S(x * x + 1.6e-4), r2 = x * x + y * y + z * z; if (r2 > 1.44) return S(r2) - 0.85;
    const jm = jaw - 0.44;
    let d = ell(ax, y + 0.15, z + 0.04, 0.245 * w, 0.335 * K.cr, 0.32);
    d = smin(d, ell(ax, y + 0.17, z - 0.1, 0.16 * w, 0.17, 0.185), 0.08);
    d = smin(d, ell(ax, y - 0.1, z - 0.05, 0.185 * w, 0.26, 0.215), 0.08);
    d = smin(d, cap(ax, y, z, 0.03, -0.066, 0.258 * f3, 0.138 * w, -0.05, 0.192, 0.031 * K.br, 0.022 * K.br), 0.055);
    d = smin(d, ell(ax, y - 0.2 - 0.5 * jm, z - 0.01, 0.17 * w * (0.65 + 0.35 * K.jw), 0.27 + 0.5 * jm, 0.2), 0.08);
    d = smin(d, ell(ax, y - my, z - 0.13 + K.lip, 0.112 * w, 0.12 + 0.6 * mh, 0.14), 0.07);
    d = smin(d, ell(ax - 0.135 * w, y - 0.082, z - 0.168, 0.062, 0.04 * K.ck, 0.062), 0.075);
    d = smin(d, cap(ax, y, z, 0.165 * w, 0.17, -0.03, 0.055 * K.jw, jaw - 0.04, 0.15 + K.cz, 0.034, 0.034), 0.085);
    d = smin(d, ell(ax, y - jaw + 0.012, z - 0.168 - K.cz, 0.06 * K.jw, 0.046, 0.052), 0.06);
    d = smax(d, -ell(ax - 0.188 * w, y - 0.205 - 0.3 * K.jy, z - 0.2, 0.034 * (0.5 + 0.6 * K.hol + 0.35 * suck), 0.105, 0.1), 0.1);
    d = smax(d, -ell(ax - 0.255 * w, y + 0.07, z - 0.19, 0.03, 0.08, 0.07), 0.1);
    // the shut eyes: a hollow, the ball of the eye flat in it. slide: one of them wanders (EAR)
    const ex = x - el * 1.4 - (x > 0 ? sl * 0.05 : 0), eax = S(ex * ex + 1.6e-4) - eyx, ey = y - eyy - ely - (x > 0 ? j(8, 0.012) + sl * 0.03 : 0);
    d = smax(d, -ell(eax, ey, z - 0.29, 0.074, 0.052, 0.108 + 0.014 * suck), 0.045);
    d = smin(d, ell(eax + 0.004, ey - 0.006, z - 0.156, 0.046, 0.03, 0.046), 0.02);
    // the nose
    const nx = x - el * 0.8 - twist * 0.5;
    d = smin(d, cap(nx, y, z, 0, -0.045, 0.232, 0, nl - 0.012, 0.305 + K.nz, nr, nt), 0.034); if (K.ho) d = smin(d, ell(nx, y - nl * 0.45, z - 0.285 - K.nz, 0.022, 0.03, 0.03 + K.ho), 0.03);
    d = smin(d, ell(S(nx * nx + 1e-5) - 0.034, y - nl - 0.004, z - 0.262, 0.023 * (1 - 0.3 * sniff), 0.021, 0.034), 0.02);
    if (sniff > 0.02) d = smax(d, -ell(S(nx * nx + 1e-5) - 0.03, y - nl - 0.024, z - 0.31, 0.022, 0.02, 0.05 * sniff + 0.01), 0.02);
    // the mouth: the cloth is drawn down the throat, or blown out over the lips
    if (blow > 0.02) d = smin(d, ell(x, y - my, z - 0.17, mw * 1.02, mh * 0.95 + 0.02, 0.045 + bul), 0.05);
    d = smax(d, -ell(x, y - my, z - 0.255, mw, mh, md), ms);
    return d;
  };
  // folds in the cloth on the face: rays into the mouth, tight lines over the skull, creases of age
  const nR = (k < 210 ? 7 : k < 460 ? 10 : 14) + Math.floor(hash(sd + 9) * 3), ph = hash(sd + 10) * 6, sx = o.t ?? 0, tw = hash(sd + 12) > 0.5 ? 1 : -1;
  const bump = (x, y, z) => { if (z < -0.2) return 0; let b = 0; const dx = x / mw, dy = (y - my) / mh, rho = S(dx * dx + dy * dy), a = Math.atan2(dy, dx);
    if (rho < 4) { const q = Math.abs(Math.sin(a * nR * 0.5 + ph + 0.9 * vn(a * 1.3 + 9, rho * 0.6, sd))), env = rho < 1 ? 0.5 + 0.5 * rho : Math.pow(1 - (rho - 1) / 3, 1.5), am = 0.25 + 1.1 * vn(a * 1.9 + 20, 4, sd + 2); b += (q - 0.6) * env * am * (0.009 + 0.024 * suck + 0.006 * blow); if (blow > 0.05 && rho < 1.3) b += blow * 0.011 * Math.sin(y * 64 - sx * 34 + x * 26) * (1.3 - rho); }
    // the skull: the cloth is pulled back over it in a few long tight lines
    const top = sm(-0.06, -0.24, y); if (top > 0) b += top * 0.085 * (Math.pow(Math.abs(Math.sin((x * tw + 0.22) * (9 + 3 * hash(sd + 14)) + y * 2.6 + 1.6 * vn(x * 3, y * 2, sd + 4))), 0.7) - 0.6) * (0.25 + 1.1 * vn(x * 4, y * 2.5, sd + 13));
    if (K.old > 0.2) { const fr = sm(-0.09, -0.13, y) * sm(-0.25, -0.17, y) * sm(0.2, 0.08, Math.abs(x)); b -= K.old * 0.006 * fr * Math.pow(Math.abs(Math.sin(y * 70 + 1.4 * Math.sin(x * 13 + sd))), 5); }
    const sideF = sm(0.13, 0.22, Math.abs(x)) * sm(-0.2, 0.0, z); if (sideF > 0) b += sideF * 0.03 * (Math.abs(Math.sin(Math.abs(x) * 19 + z * 15 + y * 6 + 2 * vn(x * 4, y * 3, sd + 6))) - 0.55); return b; };
  return { gap: (x, y, z) => ell(S(x * x + 1.6e-4), y - my, z - 0.255, mw, mh, md), o, kind, K, k, x: o.x, y: o.y, press, suck, blow, talk, sniff, my, mw, mh, md, jaw, eyx, eyy, nl, sd, hash: (i) => hash(sd + 100 + i), sdf, bump, toV, toO, cr, sr, yaw, pit, rol, w, el, ely };
}

const Z0 = 0.52, Z1 = -0.46;
// press the head into the cloth from behind. lift: how far it stands out (k); z: depth of its middle (default: the cloth where it is); slope: how steep the cloth falls away from it (a tent, not a hood); warp: screen x -> head x (a wall that squashes it)
export function pressInto(C, h, { lift = 0.1, z, slope = 2.3, r = 0.07, grow = 0.05, sr = 0.2, warp, reach = 1, drape = 1, ink = 0, flat = h.o.flat ?? 0 } = {}) {
  const { k, x: hx, y: hy, cr, sr: srr, press } = h; if (press < 0.01) { h.z0 = -1e4; return h; }
  const c = C.c, z0 = (z ?? C.at(hx, hy)[0]) + (lift - 0.62 * (1 - press)) * k, zr = r * k, { sdf, bump, toO } = h, dir = toO(0, 0, -1), own = (h.idx = (C.nh = (C.nh ?? 0) + 1)); h.z0 = z0;
  const RX = 1.05 * k * (0.6 + 0.4 * reach), i0 = Math.max(0, Math.floor(((warp ? C.x0 : hx - RX) - C.x0) / c)), i1 = Math.min(C.nx - 1, Math.ceil(((warp ? C.x1 : hx + RX) - C.x0) / c)), j0 = Math.max(0, Math.floor((hy - RX - C.y0) / c)), j1 = Math.min(C.ny - 1, Math.ceil((hy + RX * 1.1 - C.y0) / c)), w = i1 - i0 + 1, n = j1 - j0 + 1; if (w < 2 || n < 2) return h;
  const H = new Float32Array(w * n).fill(-9), T = new Float32Array(w * n).fill(-9), D = new Float32Array(w * n).fill(9), PT = new Float32Array(w * n).fill(-9), R = 0.78 + Math.max(0, h.jaw - 0.6);
  for (let j = 0; j < n; j++) for (let i = 0; i < w; i++) { const x = C.x0 + (i + i0) * c, y = C.y0 + (j + j0) * c, o = j * w + i, ux = ((warp ? warp(x) : x) - hx) / k, uy = (y - hy) / k; if (ux * ux + uy * uy > R * R) continue; const lx = ux * cr + uy * srr, ly = -ux * srr + uy * cr, p = toO(lx, ly, Z0); let q = 0, hole = false;
    for (let s = 0; s < 44; s++) { const X = p[0] + dir[0] * q, Y = p[1] + dir[1] * q, Zz = p[2] + dir[2] * q, d = sdf(X, Y, Zz); if (d < 0.002) { const b = bump(X, Y, Zz), g = h.gap(X, Y, Zz); H[o] = Z0 - q + b; T[o] = H[o]; D[o] = 0; if (g < 0.014 && Zz < 0.23) PT[o] = (0.165 - h.K.lip * 0.8 - 0.02 * h.blow - Zz) * 8 - 5 * b; break; } if (!hole && Zz < 0.17 && h.gap(X, Y, Zz) < -0.01) hole = true; q += d * 0.94; if (q > 1) break; } if (hole && D[o] > 0) { H[o] = T[o] = -0.12; D[o] = 0; PT[o] = 1; } }
  // the cloth leaves the head as a tent: a cone run over the grid from every point of the head
  const u = c / k, NB = [[-1, 0, 1], [0, -1, 1], [-1, -1, 1.414], [1, -1, 1.414], [-2, -1, 2.236], [2, -1, 2.236], [-1, -2, 2.236], [1, -2, 2.236]];
  for (const sgn of [1, -1]) for (let jj = 0; jj < n; jj++) { const j = sgn > 0 ? jj : n - 1 - jj; for (let ii = 0; ii < w; ii++) { const i = sgn > 0 ? ii : w - 1 - ii, o = j * w + i; for (const [di, dj, L] of NB) { const a = i + di * sgn, b = j + dj * sgn; if (a < 0 || b < 0 || a >= w || b >= n) continue; const q = b * w + a, v = T[q] - L * u * slope; if (v > T[o]) T[o] = v; const dd = D[q] + L * u; if (dd < D[o]) D[o] = dd; } } }
  const pp = 0.62 * (1 - press), f1 = 3.5 + 1.5 * h.hash(33), f2 = h.hash(34) * 6, reachD = 0.75 * reach;
  for (let j = 0; j < n; j++) for (let i = 0; i < w; i++) { const l = j * w + i, md = D[l]; if (md > 1.1 || (T[l] < -8)) continue; const o = (j + j0) * C.nx + i + i0, x = C.x0 + (i + i0) * c, y = C.y0 + (j + j0) * c, ux = ((warp ? warp(x) : x) - hx) / k, uy = (y - hy) / k; let v;
    if (md === 0) { v = PT[l] > -9 ? H[l] : smax(H[l], T[l], 0.012); C.ks[o] = Math.min(k / 300, 1.05); if (flat > 0 && PT[l] < -8) { const lv = 0.36 - 0.13 * flat, a = v; v = smin(v, lv, 0.05); C.wet[o] = Math.max(C.wet[o], clamp((a - lv + 0.012) / 0.05) * 0.9 * flat * press); } }
    else { const an = Math.atan2(uy, ux), dn = 0.55 + (0.45 * uy) / (Math.hypot(ux, uy) + 0.01); C.ks[o] = lerp(C.ks[o], ink || Math.min(0.45, (k / 300) * 0.65), sm(0.42, 0, md)); v = T[l] + (slope - 0.75) * Math.max(0, md - 0.07 - 0.05 * (1 - dn)) - 0.35 * md * md * (1.6 - dn);
      if (drape) v += drape * 0.1 * sm(0, 0.12, md) * sm(reachD, 0.2, md) * (0.35 + dn) * (Math.pow(Math.abs(Math.sin(an * f1 + f2 + 1.5 * vn(an * 1.4 + 9, md * 4, h.sd))), 0.8) - 0.6) * (0.2 + 1.3 * vn(an * 2 + 30, 2, h.sd + 8)); }
    const zf = z0 + v * k; if (PT[l] > 0 && press > 0.6) { C.z[o] = Math.min(C.z[o], zf); C.pit[o] = PT[l]; C.own[o] = own; C.s[o] = smax(C.s[o], grow * k, sr * k); continue; } if (zf > C.z[o]) { C.own[o] = md === 0 ? own : 0; C.pit[o] = PT[l]; } C.z[o] = smax(C.z[o], zf, zr); C.s[o] = smax(C.s[o], (grow - pp - md) * k, sr * k); }
  C.deco.push({ under: true, svg: (c, P) => stains(c, h, P) }, { svg: (c, P) => marks(c, h, P) });
  if (h.o.owner !== null && press > 0.5) { const V = (x, y, z) => scr(h, h.toV(x, y, z)); logHead({ owner: h.o.owner ?? "dead", head: [hx, hy], rot: h.o.roll ?? 0, headH: k, headW: 0.6 * k, jaw: V(0, 0.3, -0.05), neckTop: V(0, 0.2, -0.05), neckBase: V(0, 0.55, -0.1), hidden: true, creature: true }); }
  return h;
}
const scr = (h, v) => [h.x + (v[0] * h.cr - v[1] * h.sr) * h.k, h.y + (v[0] * h.sr + v[1] * h.cr) * h.k, v[2]];
// a point ON the cloth over the face: (x, y) as seen from the front of the head -> [sx, sy, visible]
export function on(C, h, x, y) { let z = 0.5; for (let i = 0; i < 30; i++) { const d = h.sdf(x, y, z); if (d < 0.003) break; z -= d; if (z < -0.35) return null; } const p = scr(h, h.toV(x, y, z + 0.004)), g = C.at(p[0], p[1]); let sx = p[0]; if (h.unwarp) sx = h.unwarp(sx); return [sx, p[1], h.z0 + p[2] * h.k > (h.unwarp ? -1e9 : g[0] - 0.05 * h.k) && (!h.unwarp || Math.abs(p[2]) < 9)]; }
const run = (C, h, pts) => { const out = []; for (const [x, y] of pts) { const p = on(C, h, x, y); if (p && p[2]) out.push([p[0], p[1]]); else if (out.length > 1) break; else out.length = 0; } return out; };
const seg = (a, b, n, w = 0) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, s = Math.sin(Math.PI * u) * w; return [lerp(a[0], b[0], u) - (b[1] - a[1]) * s, lerp(a[1], b[1], u) + (b[0] - a[0]) * s]; });
const poly = (p) => "M" + p.map((q) => `${R1(q[0])} ${R1(q[1])}`).join("L");
// crooked stitches along a line of screen points
export function stitches(p, k, seed = 1, sz = 0.034) { if (p.length < 3) return ""; let a = poly(p), b = "", d = 0; for (let i = 1; i < p.length; i++) { const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], l = Math.hypot(dx, dy); d += l; if (d < k * 0.04 || !l) continue; d = 0; const g = 0.75 + 0.6 * hash(seed + i * 1.7), an = (hash(seed + i * 2.9) - 0.5) * 0.9, c = Math.cos(an), s = Math.sin(an), nx = (-dy / l) * c - (dx / l) * s, ny = (dx / l) * c - (dy / l) * s, q = k * sz * g; b += `M${R1(p[i][0] - nx * q)} ${R1(p[i][1] - ny * q)}L${R1(p[i][0] + nx * q)} ${R1(p[i][1] + ny * q)}`; } return `<path d="${a}" fill="none" stroke="${M.shroudD}" stroke-width="${R1(Math.max(1.5, k * 0.009))}" opacity=".9"/><path d="${b}" fill="none" stroke="${E.ink}" stroke-width="${R1(Math.max(1.8, k * 0.0105))}" stroke-linecap="round"/>`; }
const quiet = (h) => h.press < 0.45 || h.k < 85;
function stains(C, h, P) { if (quiet(h)) return ""; let g = ""; const n = h.k > 250 ? 5 : 3; for (let i = 0; i < n; i++) { const cx = (h.hash(i) - 0.5) * 0.42, cy = -0.34 + 0.72 * h.hash(i + 20), r = 0.03 + 0.055 * h.hash(i + 40), L = []; for (let a = 0; a < 11; a++) { const q = (a / 11) * 6.283, rr = r * (0.6 + 0.7 * h.hash(i * 13 + a + 60)), p = on(C, h, cx + Math.cos(q) * rr, cy + Math.sin(q) * rr * 1.5); if (p && p[2]) L.push([p[0], p[1]]); } if (L.length > 8) g += `<path d="${poly(L)}Z" fill="${P.stain}" opacity="${i % 2 ? 0.3 : 0.42}"/>`; }
  // a patch sewn over (one face in four): across an eye
  if (h.o.patch ?? h.hash(80) < 0.27) { const s = h.hash(81) < 0.5 ? -1 : 1, cx = s * h.eyx + h.el, cy = h.eyy - 0.005, a = 0.088, b = 0.062, Q = [[-a, -b], [a * 0.9, -b * 1.15], [a * 1.06, b], [-a * 0.92, b * 1.2]], L = []; Q.forEach((q, i) => { const n = Q[(i + 1) % 4]; for (let u = 0; u < 5; u++) { const p = on(C, h, cx + lerp(q[0], n[0], u / 5), cy + lerp(q[1], n[1], u / 5)); if (p && p[2]) L.push([p[0], p[1]]); } }); if (L.length > 16) g += `<path d="${poly(L)}Z" fill="${mix(M.patch, P.s, 0.2)}" opacity=".62"/>` + stitches([...L, L[0], L[1]], h.k, h.sd); }
  const a = R1(clamp((h.press - 0.45) / 0.3)); return a < 1 ? `<g opacity="${a}">${g}</g>` : g; }
// a face too small for lids and folds: two dents and the open mouth, that is all one sees from far
function tiny(C, h) { if (h.press < 0.5 || h.k < 18) return ""; const nz = on(C, h, h.el, h.nl), k = h.k, V = (x, y) => scr(h, h.toV(x, y, 0.2)); if (!nz || !nz[2]) return ""; let g = "", e = ""; const m = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * 6.283, q = 1.05 + 0.35 * h.hash(i + 300); return V(Math.cos(a) * h.mw * q, h.my + Math.sin(a) * h.mh * q).slice(0, 2); }), lo = on(C, h, 0, h.my + h.mh * 1.25); g = `<path d="${SC.smoothPath(m, true)}" fill="${M.pit}"/>`; for (const s of [-1, 1]) { const L = [[-0.062, 0], [0, 0.026], [0.062, 0.002]].map(([x, y]) => V(s * h.eyx + h.el + x, h.eyy + 0.008 + y).slice(0, 2)); e += SC.taper(L, k * 0.012, k * 0.008, k * 0.026, 2); } return (Math.abs(h.yaw) < 0.9 && lo && lo[2] ? g : "") + `<path d="${e}" fill="${E.ink}"/>`; }
function marks(C, h, P) { if (h.k < 85) return tiny(C, h); if (quiet(h)) return ""; const k = h.k, big = k > 200, a = clamp((h.press - 0.45) / 0.3); let ink = "", soft = "", wet = "", g = "";
  // the shut lids: one heavy crease each, a thin one above and a bag below: shut, not a hole
  for (const s of [-1, 1]) { const ex = s * h.eyx + h.el * 1.4, ey = h.eyy + h.ely + 0.016, q = 0.056; const lid = run(C, h, seg([ex - q, ey - 0.006], [ex + q, ey + 0.002 * s], 10, 0.2)); if (lid.length > 4) ink += SC.taper(lid, k * 0.004, k * 0.004, k * 0.013, h.sd + s); if (big) { const up = run(C, h, seg([ex - q * 0.95, ey - 0.03], [ex + q * 0.95, ey - 0.028], 8, -0.22)), bag = run(C, h, seg([ex - q * 0.8, ey + 0.026], [ex + q * 0.9, ey + 0.026], 8, 0.24)); if (up.length > 4) soft += SC.taper(up, k * 0.002, k * 0.002, k * 0.006, h.sd + 3); if (bag.length > 4) soft += SC.taper(bag, k * 0.002, k * 0.002, k * 0.006, h.sd + 4); } }
  // under the nose, from the nose to the corners of the mouth
  for (const s of [-1, 1]) { const n = run(C, h, seg([s * 0.012 + h.el, h.nl + 0.02], [s * 0.036 + h.el, h.nl + 0.012], 4, 0.3 * s)); if (n.length > 3) ink += SC.taper(n, k * 0.005, k * 0.004, k * 0.012, 3); if (big) { const f = run(C, h, seg([s * 0.062 + h.el, h.nl - 0.01], [s * (h.mw + 0.045), h.my + 0.02], 10, -0.16 * s)); if (f.length > 5) soft += SC.taper(f, k * 0.003, k * 0.002, k * 0.008, 5); } }
  g += `<path d="${ink}" fill="${E.ink}"/>` + (soft ? `<path d="${soft}" fill="${M.shroudD}"/>` : "");
  // the cloth runs into the throat like water into a drain: long folds from the cheeks over the lip, pale at the lip, a point in the dark
  if (k > 105 && h.md > 0.1) { let pale = "", dark = ""; const n = big ? 6 : 4, dp = clamp((h.md - 0.1) / 0.2), at = (X, q) => { const yy = S(Math.max(0, 1 - (X / h.mw) ** 2)); return scr(h, h.toV(X, h.my + q * yy * h.mh, 0.2 - 0.16 * (1 - Math.abs(q)))); };
    for (const up of [-1, 1]) for (let i = 0; i < n; i++) { if (h.hash(i + up * 7 + 230) < 0.25) continue; const X = ((i + 0.2 + 0.6 * h.hash(i + up * 9 + 200)) / n - 0.5) * 1.7 * h.mw, ln = 0.25 + 0.75 * h.hash(i + up * 5 + 250), a = at(X, up * 1.02), m = at(X * 0.93, up * (1 - ln * 0.45)), e = at(X * 0.8, up * (1 - ln * 0.95)); if (Math.abs(h.yaw) < 0.95) pale += SC.taper([a, m, e].map((p) => [p[0], p[1]]), k * 0.022 * (0.3 + 0.9 * h.hash(i + up + 280)), 0, 0, 2); }
    for (let i = 0; i < (big ? 9 : 5); i++) { const an = lerp(-0.35, Math.PI + 0.35, (i + 0.8 * h.hash(i + 210)) / (big ? 9 : 5)), out = 1.5 + 0.9 * h.hash(i + 220), a = run(C, h, Array.from({ length: 7 }, (_, q) => { const r = lerp(out, 1.06, q / 6), b = an + 0.25 * (h.hash(i + 260) - 0.5) * (r - 1); return [Math.cos(b) * h.mw * r, h.my + Math.sin(b) * h.mh * r]; })); if (a.length > 4) dark += SC.taper(a, 0, k * 0.01 * (0.4 + 0.8 * h.hash(i)), k * 0.003, 2); }
    g += `<path d="${dark}" fill="${E.ink}" opacity="${R1(clamp(dp * 3))}"/><path d="${pale}" fill="${M.shroudD}" opacity="${R1(0.9 * dp)}"/>`; }
  // seams: across the skull, down a cheek, or straight across the mouth
  const v = h.hash(90), S1 = v < 0.4 ? seg([-0.2, -0.27], [0.16, -0.2], 26, 0.16 * (h.hash(91) - 0.5) + 0.1) : v < 0.7 ? seg([0.05, -0.42], [0.2, -0.02], 24, -0.1) : seg([-0.22, -0.12], [0.02, -0.4], 26, 0.12), s1 = run(C, h, S1); if (s1.length > 6) g += stitches(s1, k, h.sd);
  if (h.hash(92) < 0.5) { const m = h.hash(93) < 0.5 ? 1 : -1, s2 = run(C, h, seg([m * 0.2, 0.05], [m * 0.1, h.jaw - 0.02], 22, 0.12 * m)); if (s2.length > 6) g += stitches(s2, k, h.sd + 5); }
  // water: it runs from the brow and hangs at the chin
  if (big) { for (let i = 0; i < 4; i++) { const x = (h.hash(i + 110) - 0.5) * 0.36, y0 = -0.32 + 0.22 * h.hash(i + 120), ln = 0.09 + 0.16 * h.hash(i + 130), p = run(C, h, Array.from({ length: 9 }, (_, q) => [x + 0.008 * Math.sin(q + i), y0 + (ln * q) / 8])); if (p.length > 6) { const e = p[p.length - 1], r = k * 0.0085; wet += SC.taper(p, k * 0.002, k * 0.006, 0, 2) + `M${R1(e[0] - r)} ${R1(e[1])}a${R1(r)} ${R1(r * 1.35)} 0 1 0 ${R1(2 * r)} 0a${R1(r)} ${R1(r * 1.35)} 0 1 0 ${R1(-2 * r)} 0Z`; } } g += `<path d="${wet}" fill="${P.w}" opacity=".85"/>`; }
  const t = h.o.t ?? 0, ch = on(C, h, 0, h.jaw + 0.02); if (big && ch) { const u = (t * 0.55 + h.hash(140)) % 1, r = k * 0.013 * Math.min(1, u * 1.6), y = ch[1] + r + (u > 0.8 ? ((u - 0.8) * 1.8) ** 2 * k * 3.4 : 0); if (u < 0.97) g += `<path d="M${R1(ch[0])} ${R1(y - r * 2.4)}Q${R1(ch[0] + r * 1.1)} ${R1(y - r * 0.4)} ${R1(ch[0] + r)} ${R1(y + r * 0.2)}A${R1(r)} ${R1(r)} 0 0 1 ${R1(ch[0] - r)} ${R1(y + r * 0.2)}Q${R1(ch[0] - r * 1.1)} ${R1(y - r * 0.4)} ${R1(ch[0])} ${R1(y - r * 2.4)}Z" fill="${P.w}" stroke="${E.ink}" stroke-width="${R1(k * 0.004)}"/>`; }
  return a < 1 ? `<g opacity="${R1(a)}">${g}</g>` : g; }
export const faceAt = (h) => { const V = (x, y, z) => scr(h, h.toV(x, y, z)).slice(0, 2); return { head: [h.x, h.y, h.k], mouth: V(0, h.my, 0.2), eyeL: V(h.eyx, h.eyy, 0.2), eyeR: V(-h.eyx, h.eyy, 0.2), nose: V(0, h.nl, 0.34), chin: V(0, h.jaw + 0.04, 0.18), r: 0.36 * h.k }; };
