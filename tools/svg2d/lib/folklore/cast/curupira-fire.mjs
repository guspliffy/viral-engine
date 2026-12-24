// THE CURUPIRA, ITS HAIR: a long mane of real flame that burns the wrong way. Designed + coded by Opus (creative director), 24 Dec 2026, from creature-face-v2 / key-i1-v3.
// ============================== USAGE ==============================
//   import { mane, sparks, frame } from "./folklore/cast/curupira-fire.mjs";     CU.resetIds() + CU.mood() first, once per frame. head() of curupira-head.mjs already draws its mane: use mane() alone only without a face.
//   const m = mane({ x, y, h, yaw, pitch, roll, t, ... })  -> { back, front, svg, tips: [[x, y] ...] }     x, y, h, yaw, pitch, roll exactly as in head(). back = behind the skull, front = beside the cheeks + the thin curtain over the brow.
//      wind -1..1 (screen; + = the ends blow to the right)   calm 0..1 (1 = nearly still: 21, 22)   len 1 (length)   lick 1 (length of the licks)   lod 0..3 (left out = by h)   fire 0..1 (0 = burnt down to dark red; 1 = full)   curtain true | false   seed   flat: colour (one flat shape, no lines: a shadow)
//   sparks({ from: [x, y], to: [x, y], t, n = 12, spread = 160, r = 6, seed })  -> svg      embers that rise out of the ground (from, +- spread) and are pulled into the hair (to). Loop of t.
//   LOOP = 2 s: every flame is a pure loop of t with this period (t and t + 2 give the same picture).
// HOW IT BURNS: locks stream DOWN from the parting like wet hair; the licks along them travel UP, into the scalp, and die there. It never stands up like a camp fire.
// ===================================================================
import * as CU from "../../legend-cu-look.mjs";
const { M, E, INK, lerp, clamp, mix } = CU;
export const LOOP = 2;
const D2R = Math.PI / 180, TAU = Math.PI * 2, f1 = (v) => Math.round(v * 10) / 10, P2 = (p) => `${f1(p[0])} ${f1(p[1])}`;
const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453; return s - Math.floor(s); };
const fr = (v) => v - Math.floor(v), sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
// the head's own space: x right, y down, z to the front, unit = h; (0, 0, 0) = on the axis of the head at the middle of the face
export function frame({ x, y, h, yaw = 0, pitch = 0, roll = 0, soft = 1 }) {
  const c = (d) => Math.cos(d * D2R), s = (d) => Math.sin(d * D2R), cy = c(yaw), sy = s(yaw), cp = c(pitch * soft), sp = s(pitch * soft), cr = c(roll * soft), sr = s(roll * soft), PZ = 0.08;
  const rot = ([a, b, d]) => { const X = a * cy + d * sy, Z = d * cy - a * sy, Y = b * cp + Z * sp, Z2 = Z * cp - b * sp; return [X * cr - Y * sr, X * sr + Y * cr, Z2]; };
  const o0 = rot([0, 0, PZ]), out = ([X, Y, Z]) => { const k = 1 / (1 - 0.2 * Z); return [x + h * (X - o0[0]) * k, y + h * (Y - o0[1]) * k, Z]; };
  return { rot, out, P: (a, b, d) => out(rot([a, b, d])), h, yaw, pitch, roll };
}
export const lodOf = (h) => (h >= 800 ? 3 : h >= 330 ? 2 : h >= 200 ? 1 : 0);
const rel = (a, b) => `${f1(b[0] - a[0])} ${f1(b[1] - a[1])}`, rd = (p) => [f1(p[0]), f1(p[1])];
export function smooth(p, ten = 1 / 6) { let c0 = rd(p[0]), d = "M" + P2(c0); const N = p.length - 1; for (let i = 0; i < N; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(N, i + 2)], c1 = rd(c), q = rel(c0, [c[0] - (e[0] - b[0]) * ten, c[1] - (e[1] - b[1]) * ten]) + " " + rel(c0, c1); d += i ? "s" + q : `c${rel(c0, [b[0] + (c[0] - a[0]) * ten, b[1] + (c[1] - a[1]) * ten])} ${q}`; c0 = c1; } return d.replace(/ -/g, "-"); }
export function line(p, close) { let c0 = rd(p[0]), d = "M" + P2(c0) + "l"; for (let i = 1; i < p.length; i++) { const c = rd(p[i]); d += (i > 1 ? " " : "") + rel(c0, c); c0 = c; } return d.replace(/ -/g, "-") + (close ? "z" : ""); }
const area = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a; };
// closed shape out of two smooth sides that meet in points; always the same winding, so many of them add up to one union
const leaf = (A, B) => { const all = [...A, ...B.slice().reverse()]; let a = A, b = B; if (area(all) < 0) { a = B; b = A; } return smooth(a) + "L" + smooth(b.slice().reverse()).slice(1) + "Z"; };

// one lock: [azimuth, length, half width, kind, seed]   kind 0 = back, 1 = side, 2 = curtain
function locks(lod, seed, curtain) {
  const L = [], nb = [7, 9, 10, 12][lod];
  for (let i = 0; i < nb; i++) { const a = lerp(94, 266, (i + 0.5 * rnd(i, seed)) / (nb - 0.5)); L.push([a, lerp(1.0, 1.42, rnd(i, seed + 1)), lerp(0.085, 0.125, rnd(i, seed + 2)) * 12 / nb, 0, i]); }
  const side = [[90, 1.02, .07], [108, 1.3, .09], [80, .74, .036], [124, 1.12, .08]].slice(0, [2, 3, 4, 4][lod]);
  side.forEach(([a, l, w], i) => { L.push([a, l * lerp(.92, 1.06, rnd(i, seed + 4)), w, 1, 40 + i]); L.push([-a - 3, l * lerp(.86, 1.1, rnd(i, seed + 5)), w * 1.06, 1, 50 + i]); });
  if (curtain) { const cur = [[-58, .6, .036], [52, .52, .034], [36, .35, .026], [-38, .3, .022], [68, .74, .036], [-72, .8, .036], [-14, .17, .013], [20, .24, .014]].slice(0, [4, 5, 7, 8][lod]); cur.forEach(([a, l, w], i) => L.push([a, l, w, 2, 60 + i])); }
  return L;
}
export function mane(o) {
  const { h, t = 0, wind = 0, calm = 0, len = 1, fire = 1, curtain = true, seed = 3 } = o, lod = o.lod ?? lodOf(h), F = frame(o), G = frame({ ...o, soft: .45 });
  const w1 = TAU / LOOP, am = 1 - .75 * calm, cR = mix("#3a0f10", E.flameR, fire), cO = mix("#5c1810", E.flameO, fire), cY = mix("#8a3014", E.flameY, fire), cD = mix(cR, INK, .5), lw = Math.max(1.8, h * .008), tips = [];
  const items = locks(lod, seed, curtain).filter(([a, , , k]) => !o.flat || (k !== 2 && Math.cos((a + 0) * D2R) < -.12)).map(([a, l, w, kind, id]) => {
    const s = Math.sin(a * D2R), c = Math.cos(a * D2R), ph = rnd(id, 9) * TAU, sd = s < 0 ? -1 : 1, back = 1 - (c + 1) / 2;
    // over the skull (turns with the head)
    const R = (q, y) => [s * .232 * q, y, c * (c > 0 ? .215 : .245) * q], top = kind === 2 ? 1.02 : 1.05;
    const p = [[sd * .008, -.572 - .012 * (kind < 2), lerp(.12, -.16, back)], [...R(.5 * top, -.612 + (kind === 2 ? .03 : 0))], [...R(.92 * top, -.535 + (kind === 2 ? .03 : 0))], [...R(1.1 * top, -.4)]].map(F.rot);
    // free fall: half of the head's tilt, half gravity
    const fall = Math.max(.12, l * len - .3), seg = 7, cut = kind === 2 ? clamp((l * len + .12) / (fall + .42), .3, 1) : 1; let q = p[3], u0 = [...R(1.1 * top, -.4)];
    if (fall > 0) for (let i = 1; i <= seg; i++) {
      const u = i / seg, yy = -.4 + fall * u, fl = kind === 2 ? 1.08 + .16 * u * u + .04 * Math.sin(u * 6 + ph) : 1.07 + .06 * Math.sin(u * 3) + (kind ? .13 : .2) * u * (.6 + .8 * rnd(id, 4)) + .05 * Math.sin(u * 7 + ph), v = R(fl * top, yy), a3 = G.rot(v), b3 = G.rot(u0); u0 = v;
      q = [q[0] + a3[0] - b3[0] + wind * .05 * u, q[1] + a3[1] - b3[1], q[2] + a3[2] - b3[2]]; p.push(q);
    }
    if (cut < 1) { const m = p.length - 1, o2 = p.slice(); for (let i = 1; i <= m; i++) { const g = i / m * cut * m, k = Math.min(m - 1, Math.floor(g)); p[i] = [0, 1, 2].map((q2) => lerp(o2[k][q2], o2[k + 1][q2], g - k)); } }
    const n = p.length - 1, pts = p.map((v, i) => { const u = i / n, sway = am * (kind === 2 ? .011 : .032) * u * (Math.sin(u * 8 + w1 * t + ph) + .4 * Math.sin(u * 14 + 2 * w1 * t + ph * 2)); return F.out([v[0] + sway, v[1] + sway * .3, v[2]]); });
    const N = pts.length, at = (u) => { const g = clamp(u) * (N - 1), i = Math.min(N - 2, Math.floor(g)), k = g - i, A = pts[i], B = pts[i + 1]; let dx = B[0] - A[0], dy = B[1] - A[1]; if (i < N - 2) { dx = lerp(dx, pts[i + 2][0] - A[0], k * .5); dy = lerp(dy, pts[i + 2][1] - A[1], k * .5); } const L = Math.hypot(dx, dy) || 1; return { p: [lerp(A[0], B[0], k), lerp(A[1], B[1], k)], d: [dx / L, dy / L], nn: [-dy / L, dx / L] }; };
    const turned = (kind === 2 ? .45 : .62) * sm(.25, .95, Math.cos((a + (o.yaw ?? 0)) * D2R)), W = (u) => w * h * (1 - turned * sm(.2, .5, u)) * (kind === 2 ? sm(-.15, .3, u) * (1 - u) ** .75 * (1 + .25 * Math.sin(u * 11 + ph + w1 * t)) : (.3 + .7 * sm(0, .38, u)) * (1 - sm(.5, 1, u) ** 1.3));
    const mz = pts.reduce((z, v) => z + v[2], 0) / N; tips.push(pts[N - 1].slice(0, 2));
    // band of a tone: from u0 to u1, scale k, shifted by e; plus tongues that travel to the root
    const band = (ua, ub, k, e, nt, ls, q0) => {
      const A = [], B = [], m = lod > 2 ? 10 : lod > 1 ? 7 : 5; for (let i = 0; i <= m; i++) { const v = i / m, u = lerp(ua, ub, v), z = at(u), wv = W(u) * k * (ua > 0 || ub < 1 ? Math.pow(Math.sin(Math.PI * clamp(v * .98 + .01)), .6) : 1), r = .16 * am * Math.sin(u * 17 + 2 * w1 * t + ph + q0), c0 = e * W(u); A.push([z.p[0] + z.nn[0] * (c0 + wv * (1 + r)), z.p[1] + z.nn[1] * (c0 + wv * (1 + r))]); B.push([z.p[0] + z.nn[0] * (c0 - wv * (1 - r)), z.p[1] + z.nn[1] * (c0 - wv * (1 - r))]); }
      let d = leaf(A, B);
      for (let j = 0; j < nt; j++) {   // a lick: leaves the lock, its tip streams down and out; it travels up into the scalp and dies there
        const u = fr((j + .8 * rnd(id, j + 20)) / nt - t / LOOP), env = Math.sin(Math.PI * u) ** .8 * sm(0, .12, u) * (1 - .55 * calm); if (env < .06) continue;
        const uu = .05 + .85 * u, sg = rnd(id, j + 40) < (sd > 0 ? .28 : .72) ? 1 : -1, z = at(uu), wv = W(uu), L = ls * h * env * lerp(.8, 1.5, rnd(id, j + 60)), out = .5 + .14 * Math.sin(w1 * t + j * 2 + ph), cu = .1 * Math.sin(2 * w1 * t + j + ph), hk = .15 + .75 * rnd(id, j + 95), full = k > .8 ? 1 : k > .5 ? .8 : .56, fat = (.2 + .1 * rnd(id, j + 90)) * (k > .8 ? 1 : k > .5 ? .56 : .24);
        const A = [], B = [], m = lod > 2 ? 5 : 4; for (let i = 0; i <= m; i++) { const v = i / m * full, al = -.42 + 1.75 * v - hk * v ** 3, ac = out * 1.3 * v ** 1.7 + cu * v * v - .04, wd = fat * Math.sin(Math.PI * Math.min(1, .3 + .7 * i / m)) ** .85, da = 1.75 - 3 * hk * v * v, dc = out * 2.2 * v ** .7 + cu * 2 * v, dl = Math.hypot(da, dc) || 1, ta = da / dl, tc = dc / dl, q = (g) => { const a = al - tc * g, c = ac + ta * g; return [z.p[0] + z.d[0] * a * L + z.nn[0] * sg * (wv * .5 + c * L), z.p[1] + z.d[1] * a * L + z.nn[1] * sg * (wv * .5 + c * L)]; }; A.push(q(wd)); B.push(q(-wd)); }
        d += leaf(A, B);
      }
      return d;
    };
    const nl = [1, 2, kind ? 2 : 3, kind ? 3 : 4][lod], ll = (kind === 0 ? .2 : .16) * (o.lick ?? 1), red = band(0, 1, 1, 0, kind === 2 ? 0 : nl, ll, 0), or = band(0, kind === 2 ? 1 : .94, kind === 2 ? .66 : .62, 0, kind === 2 ? 0 : nl, ll, 1);
    let ye = kind === 2 ? band(.03, .8, .3, .1, 0, 0, 2) : band(.1, .82, .26, (rnd(id, 7) - .5) * .4, [0, 1, 1, 3][lod], ll, 2), hair = "";
    if (lod > 1 && kind !== 2) for (let j = 0; j < lod - 2; j++) hair += lod < 3 ? "" : band(.06 + .1 * rnd(id, j + 70), .7 + .25 * rnd(id, j + 75), .055, (rnd(id, j + 80) - .5) * 1.3, 0, 0, 3 + j);
    let off = "", offO = "";
    if (kind === 1 && lod > 0) for (let j = 0; j < 2; j++) {   // torn-off flames beside the hair: they fly UP and are pulled back in
      const u = fr(rnd(id, j + 12) + j * .5 - t / LOOP), z = at(.05 + .85 * u), env = Math.sin(Math.PI * u) ** .7, L = h * .034 * env * lerp(.7, 1.3, rnd(id, j + 14)), sg = sd > 0 ? -1 : 1, g = (h * .05 + W(u) * 1.6) * (.25 + .75 * Math.sin(Math.PI * Math.min(1, u + .15))), c = [z.p[0] + z.nn[0] * sg * g, z.p[1] + z.nn[1] * sg * g], Q = (a2, b2) => [c[0] + z.d[0] * a2 * L + z.nn[0] * sg * b2 * L, c[1] + z.d[1] * a2 * L + z.nn[1] * sg * b2 * L]; if (L < h * .008) continue;
      off += leaf([Q(-1.1, .15), Q(-.2, .5), Q(.6, .28), Q(1.5, .5)], [Q(-1.1, .15), Q(-.3, -.32), Q(.5, -.3), Q(1.5, .5)]); offO += leaf([Q(-.8, .12), Q(-.1, .26), Q(.9, .24)], [Q(-.8, .12), Q(-.1, -.14), Q(.9, .24)]);
    }
    return { off, offO, mz, kind, red, or, ye, hair, id };
  });
  if (o.flat) return { back: `<path d="${items.map((v) => v.red + v.off).join("")}" fill="${o.flat}"/>`, front: "", svg: `<path d="${items.map((v) => v.red + v.off).join("")}" fill="${o.flat}"/>`, tips };
  const pt = (d, c, extra = "") => (d ? `<path d="${d}" fill="${c}"${extra}/>` : ""), st = (c, w) => ` stroke="${c}" stroke-width="${f1(w)}" stroke-linejoin="round" paint-order="stroke"`, J = (L, k) => L.map((v) => v[k]).join("");
  const B = items.filter((v) => v.kind !== 2 && v.mz < 0).sort((a, b) => a.mz - b.mz), S = items.filter((v) => v.kind !== 2 && v.mz >= 0).sort((a, b) => a.mz - b.mz), C = items.filter((v) => v.kind === 2 && v.mz > -.03).sort((a, b) => a.mz - b.mz);
  const back = (S.length ? pt(J(S, "red"), INK, st(INK, lw * 2)) : "") + pt(J(S.concat(B), "off"), cR, st(INK, lw * 1.4)) + pt(J(S.concat(B), "offO"), cO) + pt(J(B, "red"), cR, st(INK, lw * 2)) + pt(J(B, "or"), cO) + pt(J(B, "ye"), cY) + pt(J(B, "hair"), cR);
  const each = (L, k) => L.map((v) => pt(v.red, cR, st(cD, lw * k)) + pt(v.or, cO) + pt(v.ye, cY) + pt(v.hair, cR)).join("");
  const front = each(S, .7) + each(C, 1);
  return { back, front, svg: back + front, tips };
}
export function sparks({ from, to, t = 0, n = 12, spread = 160, r = 6, seed = 1 }) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const u = fr(rnd(i, seed) + t / LOOP), e = u * u * (3 - 2 * u), x0 = from[0] + (rnd(i, seed + 1) * 2 - 1) * spread, y0 = from[1] + (rnd(i, seed + 2) - .5) * spread * .2, x1 = to[0] + (rnd(i, seed + 3) - .5) * spread * .6, y1 = to[1] + (rnd(i, seed + 4) - .5) * spread * .5;
    const at = (v) => [lerp(x0, x1, v * v) + Math.sin(v * 9 + i) * spread * .1 * (1 - v), lerp(y0, y1, v)], a = at(e), b = at(Math.max(0, e - .012 - .02 * u)), k = r * lerp(.5, 1.25, rnd(i, seed + 5)) * Math.min(1, u * 8) * Math.min(1, (1 - u) * 7); if (k < .4) continue;
    const d = Math.atan2(a[1] - b[1], a[0] - b[0]), q = (l, w) => [a[0] + Math.cos(d) * l * k - Math.sin(d) * w * k, a[1] + Math.sin(d) * l * k + Math.cos(d) * w * k];
    s += `<path d="M${P2(q(1.9, 0))}L${P2(q(-.2, .75))}L${P2(q(-2.3, 0))}L${P2(q(-.3, -.8))}Z" fill="${i % 3 ? E.ember : E.flameO}"/>` + (i % 2 ? `<path d="M${P2(q(1, 0))}L${P2(q(-.1, .34))}L${P2(q(-1.2, 0))}L${P2(q(-.1, -.34))}Z" fill="${E.emberCore}"/>` : "");
  }
  return s;
}
