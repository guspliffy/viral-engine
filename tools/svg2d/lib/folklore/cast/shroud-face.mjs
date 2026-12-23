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
  { w: 0.92, cr: 0.98, br: 1.25, no: 1.08, nz: 0.02, ho: 0.01, ck: 1.25, hol: 1.6, jw: 0.9, jy: 0.055, cz: 0.02, mw: 1.12, mh: 1.25, lip: 0, pit: -24, old: 0.8 },
  { w: 1.0, cr: 1.06, br: 1.45, no: 0.95, nz: 0, ho: 0, ck: 1.0, hol: 0.9, jw: 1.05, jy: 0.0, cz: 0, mw: 1.0, mh: 0.95, lip: 0, pit: 24, old: 0.6 },
  { w: 1.02, cr: 1.08, br: 0.7, no: 0.66, nz: -0.03, ho: 0, ck: 0.8, hol: 0.9, jw: 0.85, jy: -0.05, cz: -0.02, mw: 0.95, mh: 1.05, lip: 0, pit: -6, old: 0, sc: 0.68 },
];
const S = Math.sqrt, ell = (x, y, z, a, b, c) => { const px = x / a, py = y / b, pz = z / c, k0 = S(px * px + py * py + pz * pz), qx = px / a, qy = py / b, qz = pz / c, k1 = S(qx * qx + qy * qy + qz * qz); return k1 < 1e-6 ? -Math.min(a, b, c) : (k0 * (k0 - 1)) / k1; };
const cap = (x, y, z, ax, ay, az, bx, by, bz, r0, r1) => { const dx = bx - ax, dy = by - ay, dz = bz - az, px = x - ax, py = y - ay, pz = z - az; let h = (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz); h = h < 0 ? 0 : h > 1 ? 1 : h; const ex = px - dx * h, ey = py - dy * h, ez = pz - dz * h; return S(ex * ex + ey * ey + ez * ez) - r0 - (r1 - r0) * h; };

export function head(o) {
  const kind = (((o.kind ?? 0) % 6) + 6) % 6, K = KINDS[kind], sd = (o.seed ?? 1) * 7.3 + kind * 31, j = (i, a) => (hash(sd + i * 3.7) * 2 - 1) * a, press = clamp(o.press ?? 1), suck = clamp(o.suck ?? 0), blow = clamp(o.blow ?? 0), talk = clamp(o.talk ?? 0), sniff = clamp(o.sniff ?? 0), [lkx, lky] = o.look ?? [0, 0];
  const w = K.w * (1 + j(1, 0.05)), op = clamp(0.28 + 0.72 * Math.max(suck, talk * 0.75) - 0.12 * blow), jaw = 0.425 + K.jy + j(2, 0.02) + 0.125 * op * (0.7 + 0.3 * K.mh), my = 0.262 + 0.35 * K.jy + 0.045 * op + j(3, 0.008), mw = 0.09 * K.mw * (1 + j(4, 0.08)) * (0.92 + 0.14 * suck), mh = (0.052 + 0.1 * op) * K.mh, md = 0.055 + 0.42 * Math.max(suck, talk * 0.3) * (1 - blow), ms = 0.045 + 0.05 * suck;
  const eyx = 0.118 * (0.75 + 0.25 * w), eyy = 0.002 + j(5, 0.008), ty = j(6, 0.022), el = lkx * 0.028, ely = lky * 0.02, sl = o.slide ?? 0, nr = 0.026, nt = 0.036 + 0.004 * K.nz, nl = 0.092 * K.no, twist = j(7, 0.05) + lkx * 0.03;
  const yaw = ((o.yaw ?? 0) * Math.PI) / 180, pit = (((o.pitch ?? 0) + K.pit * (o.ownPitch ?? 1)) * Math.PI) / 180, rol = ((o.roll ?? 0) * Math.PI) / 180, k = o.k * (K.sc ?? 1), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit), cr = Math.cos(rol), sr = Math.sin(rol);
  // object -> view: yaw about y (+z goes to +x), pitch about x (+z goes to +y)
  const toV = (x, y, z) => { const X = x * cy + z * sy, Z = -x * sy + z * cy; return [X, y * cp + Z * sp, -y * sp + Z * cp]; }, toO = (X, Y, Z) => { const y = Y * cp - Z * sp, zz = Y * sp + Z * cp; return [X * cy - zz * sy, y, X * sy + zz * cy]; };
  const f3 = 1 + 0.06 * (K.br - 1), bul = blow * 0.1;
  const sdf = (x0, y, z) => {
    const x = x0 - ty * (y + 0.1) - twist * 0.25 * Math.max(0, y), ax = S(x * x + 1.6e-4), r2 = x * x + y * y + z * z; if (r2 > 1.44) return S(r2) - 0.85;
    let d = ell(ax, y + 0.165, z + 0.05, 0.265 * w, 0.335 * K.cr, 0.335);
    d = smin(d, cap(ax, y, z, 0.03, -0.072, 0.243 * f3, 0.165 * w, -0.06, 0.165, 0.036 * K.br, 0.03 * K.br), 0.06);
    d = smin(d, ell(ax, y - 0.15, z - 0.09, 0.145 * w, 0.19, 0.17 - K.lip * 0.5), 0.07);
    d = smin(d, cap(ax, y, z, 0.115 * w, 0.09, 0.2, 0.235 * w, 0.03, 0.02, 0.036 * K.ck, 0.034), 0.05);
    d = smin(d, ell(ax, y - my - 0.02, z - 0.06, 0.14 * w, 0.2 + 0.5 * (jaw - 0.44), 0.13), 0.06);
    d = smin(d, cap(ax, y, z, 0.2 * w, 0.13, -0.03, 0.07 * K.jw, jaw - 0.035, 0.155 + K.cz, 0.034, 0.036), 0.055);
    d = smin(d, ell(ax, y - jaw + 0.01, z - 0.18 - K.cz, 0.066 * K.jw, 0.05, 0.05), 0.05);
    d = smax(d, -ell(ax - 0.205 * w, y - 0.2 - 0.3 * K.jy, z - 0.2, 0.05 * (0.5 + 0.6 * K.hol + 0.3 * suck), 0.115, 0.1), 0.09);
    d = smax(d, -ell(ax - 0.235 * w, y + 0.1, z - 0.2, 0.035, 0.08, 0.09), 0.07);
    // the shut eyes: a hollow, the ball of the eye flat in it. slide: one of them wanders (EAR)
    const ex = x - el * 1.4 - (x > 0 ? sl * 0.05 : 0), eax = S(ex * ex + 1.6e-4) - eyx, ey = y - eyy - ely - (x > 0 ? j(8, 0.012) + sl * 0.03 : 0);
    d = smax(d, -ell(eax, ey, z - 0.275, 0.074, 0.052, 0.088 + 0.012 * suck), 0.05);
    d = smin(d, ell(eax + 0.004, ey - 0.006, z - 0.165, 0.05, 0.034, 0.05), 0.022);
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
  const nR = 17 + Math.floor(hash(sd + 9) * 5), ph = hash(sd + 10) * 6, sx = o.t ?? 0;
  const bump = (x, y, z) => { if (z < -0.12) return 0; let b = 0; const dx = x / mw, dy = (y - my) / mh, rho = S(dx * dx + dy * dy), a = Math.atan2(dy, dx); if (rho < 4.2) { const q = Math.abs(Math.sin(a * nR * 0.5 + ph + 1.4 * vn(a * 1.7 + 9, rho * 0.8, sd))), env = rho < 1 ? 0.45 + 0.55 * rho : Math.pow(1 - (rho - 1) / 3.2, 1.7), am = 0.35 + 0.9 * vn(a * 2.3 + 20, 4, sd + 2); b += (q - 0.62) * env * am * (0.012 + 0.026 * suck + 0.008 * blow); if (blow > 0.05 && rho < 1.3) b += blow * 0.012 * Math.sin(y * 70 - sx * 34 + x * 30) * (1.3 - rho); }
    const top = sm(-0.02, -0.2, y); if (top > 0) b += top * 0.007 * (Math.abs(Math.sin(x * 17 + y * 9 * (hash(sd + 12) > 0.5 ? 1 : -1) + 3 * vn(x * 5, y * 4, sd + 4))) - 0.5) * (0.4 + vn(x * 6, y * 6, sd + 13));
    if (K.old > 0.2) { const fr = sm(-0.09, -0.13, y) * sm(-0.24, -0.17, y) * sm(0.2, 0.1, Math.abs(x)); b -= K.old * 0.007 * fr * Math.pow(Math.abs(Math.sin(y * 88 + 1.2 * Math.sin(x * 14 + sd))), 6); }
    const sideF = sm(0.16, 0.24, Math.abs(x)); if (sideF > 0) b += sideF * 0.012 * (Math.abs(Math.sin(Math.abs(x) * 38 + z * 22 + y * 5 + 2.4 * vn(x * 4, y * 3, sd + 6))) - 0.55); return b; };
  return { o, kind, K, k, x: o.x, y: o.y, press, suck, blow, talk, sniff, my, mw, mh, md, jaw, eyx, eyy, nl, sd, hash: (i) => hash(sd + 100 + i), sdf, bump, toV, toO, cr, sr, yaw, pit, rol, w, el, ely };
}

const Z0 = 0.52, Z1 = -0.46;
// press the head into the cloth from behind. lift: how far it stands out (k); z: depth of its middle (default: the cloth where it is); warp: screen x -> head x (a wall that squashes it)
export function pressInto(C, h, { lift = 0.1, z, slope = 1.5, r = 0.09, grow = 0.02, sr = 0.12, warp, reach = 1 } = {}) {
  const { k, x: hx, y: hy, cr, sr: srr, press } = h; if (press < 0.01) { h.z0 = -1e4; return h; }
  const z0 = (z ?? C.at(hx, hy)[0]) + (lift - 0.62 * (1 - press)) * k, R = (0.74 * reach + (h.jaw > 0.6 ? 0.05 : 0)) * k, zr = r * k, { sdf, bump, toO } = h, cz = Math.cos(h.pit), dir = toO(0, 0, -1), own = (h.idx = (C.nh = (C.nh ?? 0) + 1)); h.z0 = z0;
  C.box(warp ? C.x0 : hx - R, hy - R, warp ? C.x1 : hx + R, hy + R, (x, y, o) => {
    let ux = ((warp ? warp(x) : x) - hx) / k, uy = (y - hy) / k; if (ux * ux + uy * uy > (R / k) ** 2) return; const lx = ux * cr + uy * srr, ly = -ux * srr + uy * cr, p = toO(lx, ly, Z0); let q = 0, md = 9, mq = 0, hit = false;
    for (let i = 0; i < 40; i++) { const d = sdf(p[0] + dir[0] * q, p[1] + dir[1] * q, p[2] + dir[2] * q); if (d < 0.0016) { hit = true; break; } if (d < md) { md = d; mq = q; } q += d * (i < 24 ? 0.92 : 1.3); if (q > Z0 - Z1) break; }
    if (hit) { const X = p[0] + dir[0] * q, Y = p[1] + dir[1] * q, Zz = p[2] + dir[2] * q, zf = z0 + (Z0 - q + bump(X, Y, Zz)) * k; if (zf > C.z[o]) { C.own[o] = own; const e = (X / h.mw) ** 2 + ((Y - h.my) / h.mh) ** 2; C.pit[o] = e < 1.25 && Zz > -0.4 ? (0.175 - h.K.lip * 0.3 - Zz) * 8 - 0.55 * Math.max(0, bump(X, Y, Zz)) * 60 : -9; } C.z[o] = smax(C.z[o], zf, zr); C.s[o] = smax(C.s[o], (grow - 0.6 * (1 - press)) * k, sr * k); }
    else { const zf = z0 + (Z0 - mq - md * slope - md * md * 3) * k; if (zf > C.z[o] - zr) { if (zf > C.z[o]) C.pit[o] = -9; C.z[o] = smax(C.z[o], zf, zr); } C.s[o] = smax(C.s[o], (grow - 0.6 * (1 - press) - md) * k, sr * k); }
  });
  C.deco.push({ under: true, svg: (c, P) => stains(c, h, P) }, { svg: (c, P) => marks(c, h, P) });
  if (h.o.owner !== null) { const V = (x, y, z) => scr(h, h.toV(x, y, z)); logHead({ owner: h.o.owner ?? "dead", head: [hx, hy], rot: h.o.roll ?? 0, headH: k, headW: 0.6 * k, jaw: V(0, 0.3, -0.05), neckTop: V(0, 0.2, -0.05), neckBase: V(0, 0.55, -0.1), hidden: true, creature: true }); }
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
  if (h.hash(80) < 0.27 || h.o.patch) { const s = h.hash(81) < 0.5 ? -1 : 1, cx = s * h.eyx + h.el, cy = h.eyy - 0.005, a = 0.088, b = 0.062, Q = [[-a, -b], [a * 0.9, -b * 1.15], [a * 1.06, b], [-a * 0.92, b * 1.2]], L = []; Q.forEach((q, i) => { const n = Q[(i + 1) % 4]; for (let u = 0; u < 5; u++) { const p = on(C, h, cx + lerp(q[0], n[0], u / 5), cy + lerp(q[1], n[1], u / 5)); if (p && p[2]) L.push([p[0], p[1]]); } }); if (L.length > 16) g += `<path d="${poly(L)}Z" fill="${mix(M.patch, P.s, 0.2)}" opacity=".62"/>` + stitches([...L, L[0], L[1]], h.k, h.sd); }
  return g; }
function marks(C, h, P) { if (quiet(h)) return ""; const k = h.k, big = k > 200, a = clamp((h.press - 0.45) / 0.3); let ink = "", soft = "", wet = "", g = "";
  // the shut lids: one heavy crease each, a thin one above and a bag below: shut, not a hole
  for (const s of [-1, 1]) { const ex = s * h.eyx + h.el * 1.4, ey = h.eyy + h.ely + 0.016, q = 0.056; const lid = run(C, h, seg([ex - q, ey - 0.006], [ex + q, ey + 0.002 * s], 10, 0.2)); if (lid.length > 4) ink += SC.taper(lid, k * 0.004, k * 0.004, k * 0.013, h.sd + s); if (big) { const up = run(C, h, seg([ex - q * 0.95, ey - 0.03], [ex + q * 0.95, ey - 0.028], 8, -0.22)), bag = run(C, h, seg([ex - q * 0.8, ey + 0.026], [ex + q * 0.9, ey + 0.026], 8, 0.24)); if (up.length > 4) soft += SC.taper(up, k * 0.002, k * 0.002, k * 0.006, h.sd + 3); if (bag.length > 4) soft += SC.taper(bag, k * 0.002, k * 0.002, k * 0.006, h.sd + 4); } }
  // under the nose, from the nose to the corners of the mouth
  for (const s of [-1, 1]) { const n = run(C, h, seg([s * 0.012 + h.el, h.nl + 0.02], [s * 0.036 + h.el, h.nl + 0.012], 4, 0.3 * s)); if (n.length > 3) ink += SC.taper(n, k * 0.005, k * 0.004, k * 0.012, 3); if (big) { const f = run(C, h, seg([s * 0.062 + h.el, h.nl - 0.01], [s * (h.mw + 0.045), h.my + 0.02], 10, -0.16 * s)); if (f.length > 5) soft += SC.taper(f, k * 0.003, k * 0.002, k * 0.008, 5); } }
  g += `<path d="${ink}" fill="${E.ink}"/>` + (soft ? `<path d="${soft}" fill="${M.shroudD}"/>` : "");
  // seams: across the skull, down a cheek, or straight across the mouth
  const v = h.hash(90), S1 = v < 0.4 ? seg([-0.2, -0.27], [0.16, -0.2], 26, 0.16 * (h.hash(91) - 0.5) + 0.1) : v < 0.7 ? seg([0.05, -0.42], [0.2, -0.02], 24, -0.1) : seg([-0.22, -0.12], [0.02, -0.4], 26, 0.12), s1 = run(C, h, S1); if (s1.length > 6) g += stitches(s1, k, h.sd);
  if (h.hash(92) < 0.5) { const m = h.hash(93) < 0.5 ? 1 : -1, s2 = run(C, h, seg([m * 0.2, 0.05], [m * 0.1, h.jaw - 0.02], 22, 0.12 * m)); if (s2.length > 6) g += stitches(s2, k, h.sd + 5); }
  // water: it runs from the brow and hangs at the chin
  if (big) { for (let i = 0; i < 4; i++) { const x = (h.hash(i + 110) - 0.5) * 0.36, y0 = -0.32 + 0.22 * h.hash(i + 120), ln = 0.09 + 0.16 * h.hash(i + 130), p = run(C, h, Array.from({ length: 9 }, (_, q) => [x + 0.008 * Math.sin(q + i), y0 + (ln * q) / 8])); if (p.length > 6) { const e = p[p.length - 1], r = k * 0.0085; wet += SC.taper(p, k * 0.002, k * 0.006, 0, 2) + `M${R1(e[0] - r)} ${R1(e[1])}a${R1(r)} ${R1(r * 1.35)} 0 1 0 ${R1(2 * r)} 0a${R1(r)} ${R1(r * 1.35)} 0 1 0 ${R1(-2 * r)} 0Z`; } } g += `<path d="${wet}" fill="${P.w}" opacity=".85"/>`; }
  const t = h.o.t ?? 0, ch = on(C, h, 0, h.jaw + 0.02); if (big && ch) { const u = (t * 0.55 + h.hash(140)) % 1, r = k * 0.013 * Math.min(1, u * 1.6), y = ch[1] + r + (u > 0.8 ? ((u - 0.8) * 1.8) ** 2 * k * 3.4 : 0); if (u < 0.97) g += `<path d="M${R1(ch[0])} ${R1(y - r * 2.4)}Q${R1(ch[0] + r * 1.1)} ${R1(y - r * 0.4)} ${R1(ch[0] + r)} ${R1(y + r * 0.2)}A${R1(r)} ${R1(r)} 0 0 1 ${R1(ch[0] - r)} ${R1(y + r * 0.2)}Q${R1(ch[0] - r * 1.1)} ${R1(y - r * 0.4)} ${R1(ch[0])} ${R1(y - r * 2.4)}Z" fill="${P.w}" stroke="${E.ink}" stroke-width="${R1(k * 0.004)}"/>`; }
  return a < 1 ? `<g opacity="${R1(a)}">${g}</g>` : g; }
export const faceAt = (h) => { const V = (x, y, z) => scr(h, h.toV(x, y, z)).slice(0, 2); return { head: [h.x, h.y, h.k], mouth: V(0, h.my, 0.2), eyeL: V(h.eyx, h.eyy, 0.2), eyeR: V(-h.eyx, h.eyy, 0.2), nose: V(0, h.nl, 0.34), chin: V(0, h.jaw + 0.04, 0.18), r: 0.36 * h.k }; };
