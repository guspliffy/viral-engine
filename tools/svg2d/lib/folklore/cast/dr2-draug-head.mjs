// Wake the dead: THE DROWNED MAN's head: a wet bundle of kelp with a crust of mussels where a face should be (D1, Opus, 24 Dec 2026).
// ============================== USAGE: see dr2-draug.mjs (draugHead is exported there too) ==============================
import * as DR from "../../legend-dr2-look.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, clamp, lerp, mix, hash } = DR;
export const D = Math.PI / 180;
// ------------------------------------------------------------------ small drawing tools (shared by the three files)
export const f1 = (v) => Math.round(v * 10) / 10;
export const P = (p) => `${f1(p[0])},${f1(p[1])}`;
export const sm = (a, b, x) => { const u = clamp((x - a) / (b - a || 1e-9)); return u * u * (3 - 2 * u); };
export const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s];
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const dirOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D;
export const pol = (o, deg, r) => [o[0] + Math.cos(deg * D) * r, o[1] + Math.sin(deg * D) * r];
export const poly = (pts, z = true) => "M" + pts.map(P).join("L") + (z ? "Z" : "");
export const soft = (pts, z = true) => {   // smooth through the middles: short and always clean
  const N = pts.length; if (N < 3) return poly(pts, z);
  if (z) { const m = (i) => l2(pts[i % N], pts[(i + 1) % N], .5); let d = "M" + P(m(N - 1)); for (let i = 0; i < N; i++) d += "Q" + P(pts[i]) + " " + P(m(i)); return d + "Z"; }
  let d = "M" + P(pts[0]); for (let i = 1; i < N - 1; i++) d += "Q" + P(pts[i]) + " " + P(i === N - 2 ? pts[N - 1] : l2(pts[i], pts[i + 1], .5)); return d;
};
export const cat = (pts, z = true, ten = .5) => {   // through the points
  const N = pts.length; if (N < 3) return poly(pts, z); const Q = (i) => z ? pts[(i + N) % N] : pts[clamp(i, 0, N - 1)]; let d = "M" + P(pts[0]);
  for (let i = 0; i < (z ? N : N - 1); i++) { const a = Q(i - 1), b = Q(i), c = Q(i + 1), e = Q(i + 2), s = ten / 3 * 1; d += `C${P([b[0] + (c[0] - a[0]) * s, b[1] + (c[1] - a[1]) * s])} ${P([c[0] - (e[0] - b[0]) * s, c[1] - (e[1] - b[1]) * s])} ${P(c)}`; } return d + (z ? "Z" : "");
};
export const fill = (d, c, op = 1) => op <= .01 || !d ? "" : `<path d="${d}" fill="${c}"${op < .995 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const line = (d, c, w, op = 1, x = "") => op <= .01 || !d ? "" : `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${op < .995 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}${x}/>`;
export const both = (d, c, w, ink = E.ink) => `<path d="${d}" fill="${c}" stroke="${ink}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`;
export const tube = (pts, wf) => {   // outline of a limb: wf(u, i) = half width -> { L, R } side lists
  const N = pts.length, L = [], R = []; for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = wf(i / (N - 1), i); L.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); R.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); } return { L, R };
};
export const bez = (a, b, c, u) => l2(l2(a, b, u), l2(b, c, u), u);
export const SIL = { on: false, list: [] };                       // shadowOf(): every big part leaves its outline here
export const sil = (d) => { if (SIL.on && d) SIL.list.push(d); return d; };
// one soft round sea-light gradient per call
export const glowDef = (id, c = E.sea) => `<radialGradient id="${id}"><stop offset="0" stop-color="${E.seaCore}" stop-opacity=".95"/><stop offset=".18" stop-color="${c}" stop-opacity=".6"/><stop offset=".5" stop-color="${E.seaM}" stop-opacity=".2"/><stop offset="1" stop-color="${E.seaD}" stop-opacity="0"/></radialGradient>`;
export const haloDef = (id) => `<radialGradient id="${id}"><stop offset="0" stop-color="${E.sea}" stop-opacity=".5"/><stop offset=".45" stop-color="${E.seaM}" stop-opacity=".22"/><stop offset="1" stop-color="${E.seaD}" stop-opacity="0"/></radialGradient>`;

// ------------------------------------------------------------------ the crust: 56 mussels on the bumps of a skull that is not there
const G = (dx, dy, sx, sy) => Math.exp(-(dx * dx / (sx * sx) + dy * dy / (sy * sy)));
const hollow = (lo, la) => Math.max(G(Math.abs(lo) - 23, la + 9, 11, 10), G(lo, la - 29, 25, 7.5));
const bump = (lo, la) => 1 + .06 * G(lo, la + 28, 44, 10) - .2 * G(Math.abs(lo) - 23, la + 9, 11, 10) - .16 * G(lo, la - 29, 25, 7.5) + .06 * G(Math.abs(lo) - 40, la - 8, 15, 12) + .08 * G(lo, la - 7, 6, 14) + .06 * G(lo, la - 50, 17, 10);
const RX = .35, RY = .47, RZ = .36, FLA = 58, FLO = 64;
const SHELLS = (() => {
  const L = [], put = (R, Ls, near) => { let best = null, bs = -1e9;
    for (let c = 0; c < 150; c++) { const s = L.length * 200 + c, lo = (hash(s + .3) * 2 - 1) * FLO, la = (hash(s + 7.7) * 2 - 1) * FLA; if ((lo / FLO) ** 2 + (la / FLA) ** 2 > 1) continue;
      const x = lo * D * RX * Math.cos(la * D * .7), y = la * D * RY; let q = 9; for (const o of L) q = Math.min(q, Math.hypot(o.px - x, o.py - y) - (o.R + R) * .8); q = Math.min(q, .03) + near(lo, la) * .03 + hash(s + 3) * .004; if (q > bs) { bs = q; best = { lo, la, px: x, py: y, R, L: Ls }; } }
    L.push(best); };
  for (let i = 0; i < 15; i++) put(.082, .215 + .03 * hash(i + 40), (a, b) => 1 - 2.4 * hollow(a, b));
  for (let i = 0; i < 20; i++) put(.058, .152 + .03 * hash(i + 70), (a, b) => .6 - 1.2 * hollow(a, b));
  for (let i = 0; i < 21; i++) put(.036, .098 + .026 * hash(i + 90), () => 0);
  return L.map((s, i) => {
    const eye = G(Math.abs(s.lo) - 23, s.la + 9, 19, 17), mouth = G(s.lo, s.la - 29, 32, 15), cx = Math.sign(s.lo) * 23, j = (hash(i * 3.1) * 2 - 1);
    let a = 78 + s.lo * .55 + j * 42; if (eye > .3) a = Math.atan2(s.la + 9, s.lo - cx) / D + 90 + j * 14; if (mouth > .4 && mouth > eye) a = (s.la > 29 ? 90 : -90) + 180 + j * 11 - s.lo * .25;
    return { ...s, i, a, eye, mouth, hol: hollow(s.lo, s.la), tone: hash(i * 5.7), d: Math.hypot(s.px, s.py) / .5, j: hash(i * 9.1) };
  }).sort((a, b) => (b.hol - a.hol) * 2 + (b.L - a.L) * 5);
})();
export const SHELL_N = SHELLS.length;
const TICK = (() => { let b = 0, s = 9; SHELLS.forEach((q, n) => { const d = Math.hypot(q.lo - 30, q.la - 10) - q.L * 60; if (d < s) { s = d; b = n; } }); return b; })();   // the one shell that opens beside her cheek / twitches

const UP = [[-1, .04], [-.72, .5], [-.2, .86], [.3, 1], [.76, .84], [1.02, .36]], LO = [[1.04, .1], [.92, -.42], [.42, -.68], [-.2, -.62], [-.7, -.36], [-1, .04]];
const LIP = [[-1, .04], [-.55, -.04], [0, -.02], [.52, .06], [1.03, .22]], GAPE = [0, .5, .94, .98, .52];
// one mussel seen into its gape. c centre, A half length vector (hinge -> broad end), B half width vector (towards the upper valve), q 0..1 open
export function mussel(c, A, B, q, o = {}) {
  const T = (a, b) => [c[0] + A[0] * a + B[0] * b, c[1] + A[1] * a + B[1] * b], C = o.C ?? ((k) => M[k]), g = o.lit ?? 0, w = o.w ?? 2, lod = o.lod ?? 0, sz = Math.hypot(...A);
  const base = mix(mix(C("shell"), C("shellD"), .15 + .6 * (o.tone ?? .4)), C("shellDD"), o.deep ?? 0), dk = mix(base, C("shellDD"), .6), hi = mix(base, C("shellL"), .62);
  const lift = (a) => { const u = clamp((a + 1) / 2); return u ** .7; };
  const upO = UP.map(([a, b]) => T(a - q * .06 * lift(a), b * (1 - .12 * q) + q * .62 * lift(a))), loO = LO.map(([a, b]) => T(a, b * (1 + .06 * q) - q * .3 * lift(a)));
  const lu = LIP.map(([a, b], i) => T(a - (i === 4 ? .06 * q : 0), b + q * .66 * GAPE[i])), ll = LIP.map(([a, b], i) => T(a, b - q * .5 * GAPE[i]));
  const sil0 = cat([...upO, ...loO.slice(0, -1)], true, .5), loD = cat(ll, false) + "L" + loO.map(P).join("L") + "Z", upD = "M" + P(upO[0]) + cat(upO, false).slice(P(upO[0]).length + 1) + "L" + [...lu].reverse().map(P).join("L") + "Z";
  let s = `<path d="${sil0}" fill="${dk}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/>`, light = "";
  // the lower valve
  if (lod < 2) { const lowIn = cat(loO.map((p) => l2(p, T(-.1, -.12), .16)), false); s += line(lowIn, base, sz * .16, .9); }
  if (q > .02) {
    const inside = cat([...lu, ...[...ll].reverse().slice(0, -1)], true, .45); s += fill(inside, mix(C("shellDD"), E.seaD, .3 * q));
    if (lod < 2) {
      // the pearly inside of the upper valve, then the wet flesh with its frilled edge
      s += fill("M" + [...lu.map(P), ...LIP.map(([a, b], i) => P(T(a, b + q * (.66 - .24) * GAPE[i]))).reverse()].join("L") + "Z", mix(C("lipS"), C("shellV"), .45), .8);
      const fr = [], n = lod ? 7 : 12; for (let i = 0; i <= n; i++) { const u = i / n, a = lerp(-.66, .84, u), e = Math.sin(Math.PI * clamp(u * .92 + .06)), v = (i % 2 ? .4 : .31) * e * q; fr.push(T(a, .05 + v)); } for (let i = n; i >= 0; i--) { const u = i / n, a = lerp(-.66, .84, u), e = Math.sin(Math.PI * clamp(u * .92 + .06)); fr.push(T(a, .02 - (i % 2 ? .47 : .38) * e * q)); }
      s += both(soft(fr), C("flesh"), w * .8, C("fleshD"));
      s += fill(soft([T(-.5, -.04), T(-.1, -.3 * q), T(.4, -.34 * q), T(.74, -.08), T(.4, -.16 * q), T(0, -.12 * q)]), C("fleshD"), .75);
      s += line(cat([T(-.42, .1 * q), T(0, .24 * q), T(.42, .25 * q)], false), C("fleshL"), Math.max(1, w * .9));
    } else s += fill(cat([T(-.6, .03), T(0, .3 * q), T(.6, .28 * q), T(.8, .08), T(.5, -.34 * q), T(-.1, -.34 * q)]), C("flesh"));
    // ONE spark, deep in the flesh, turned to whoever made the sound
    const lk = o.look ?? [0, 0], r = Math.min(Math.hypot(...B) * .3, sz * .2) * sm(.3, .9, q), b2 = [T(.22, 0)[0] + lk[0] * sz * .2, T(.22, 0)[1] + lk[1] * sz * .14];
    if (r > .4) { s += (lod < 2 ? `<circle cx="${f1(b2[0])}" cy="${f1(b2[1])}" r="${f1(r * 1.75)}" fill="${E.seaD}"/>` : "") + `<circle cx="${f1(b2[0])}" cy="${f1(b2[1])}" r="${f1(r * 1.2)}" fill="${E.sea}"/><circle cx="${f1(b2[0] - r * .1)}" cy="${f1(b2[1] - r * .1)}" r="${f1(r * .62)}" fill="${E.seaCore}"/>`;
      if (o.gid) light += `<circle cx="${f1(b2[0])}" cy="${f1(b2[1])}" r="${f1(r * 6)}" fill="url(#${o.gid})"${q < .98 ? ` opacity="${f1(q * 10) / 10}"` : ""}/>`; }
    o.spark?.push([b2[0], b2[1], q]);
  }
  // the upper valve over it: growth rings from the hinge, violet sheen, wet highlight, pale lip
  s += `<path d="${upD}" fill="${base}" stroke="${E.ink}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`;
  if (lod < 2) {
    const h = upO[0], sc = (p, f) => l2(h, p, f); let rg = ""; for (const f of lod ? [.7] : [.42, .62, .8, .91]) rg += cat(upO.slice(1).map((p, i) => sc(l2(p, lu[Math.min(4, i)], .06), f)), false);
    s += line(rg, dk, w * .75, .95);
    if (lod < 1) { s += fill(cat([sc(upO[1], .8), sc(upO[2], .86), sc(upO[3], .84), sc(upO[4], .7), sc(upO[3], .62), sc(upO[2], .6)]), C("shellV"), .6); let r2 = ""; for (const f of [.55, .78]) r2 += cat(loO.slice(0, -1).map((p) => l2(loO[5], p, f)), false); s += line(r2, dk, w * .7, .9); }
    s += line(cat([sc(upO[2], .9), sc(upO[3], .92), sc(upO[4], .9)], false), hi, w * 1.1, .95);
  }
  const lip = mix(C("lipS"), E.sea, .55 * g);
  s += line(cat(lu, false), lip, w * (q > .02 ? .95 : 1.05), q > .02 ? 1 : .8); if (q > .02) s += line(cat(ll, false), mix(C("lipS"), E.sea, .3 * g + .2), w * .95);
  if (g > .05) s += line(cat(loO.slice(1, 5), false), E.seaM, w * 1.1, .85 * g);
  return { svg: s, light };
}

// ------------------------------------------------------------------ the kelp
const EX = .455, EY = .53, EZ = .43, CZ = -.07;
const LEAVES = (() => {
  const L = [], h = (i, s) => hash(i * 7.31 + s * 13.7);
  for (let i = 0; i < 20; i++) { const lon = 58 + (244 / 19) * i; L.push({ lon: lon + (h(i, 1) - .5) * 9, th: 6 + 16 * h(i, 2), len: 1.16 + .5 * h(i, 3), w: .115 + .05 * h(i, 4), seed: i + 1, lod: i % 2 ? 1 : 2 }); }
  for (let i = 0; i < 14; i++) { const lon = -52 + 8 * i; L.push({ lon: lon + (h(i, 5) - .5) * 4, th: 4 + 15 * h(i, 6), len: 1.14 + .42 * h(i, 7) + (i % 3 === 0 ? .14 : 0), w: .1 + .045 * h(i, 8), seed: 40 + i, cur: true, lod: i % 2 ? 1 : 2, bl: i % 4 === 1 }); }
  for (let i = 0; i < 13; i++) { const lon = i * 27.7 + 11; L.push({ lon, th: 3 + 10 * h(i, 9), len: 1.25 + .6 * h(i, 10), w: .02 + .012 * h(i, 11), seed: 70 + i, cur: lon < 54 || lon > 306, lod: 1, str: true }); }
  for (let i = 0; i < 7; i++) { const lon = -66 + 22 * i + 8 * h(i, 12); L.push({ lon, th: 2, len: .62 + .28 * h(i, 13), w: .052, seed: 90 + i, cur: Math.abs(lon) < 54, lod: 1, stalk: true }); }
  return L.map((l) => ({ ...l, lon: ((l.lon + 180) % 360 + 360) % 360 - 180 }));
})();
const rot = (o) => { const y = (o.yaw ?? 0) * D, p = (o.pitch ?? 0) * D, r = (o.roll ?? 0) * D, cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(r), sr = Math.sin(r);
  const f = (v) => { const x1 = v[0] * cy + v[2] * sy, z1 = -v[0] * sy + v[2] * cy, y2 = v[1] * cp + z1 * sp, z2 = -v[1] * sp + z1 * cp; return [x1 * cr - y2 * sr, x1 * sr + y2 * cr, z2]; };
  const inv = (v) => { const x1 = v[0] * cr + v[1] * sr, y1 = -v[0] * sr + v[1] * cr, y2 = y1 * cp - v[2] * sp, z2 = y1 * sp + v[2] * cp; return [x1 * cy - z2 * sy, y2, x1 * sy + z2 * cy]; }; return { f, inv }; };
const N3 = (v) => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// a leaf lies on the bundle, leaves it where the bundle turns under, then hangs by its own weight; everything below follows later (chain)
function drape(l, R, o, N) {
  const lo = l.lon2 * D, th = l.th * D, g = R.inv([0, 1, 0]), pts = [], ds = l.len * (o.len ?? 1) / N; let p = [EX * Math.sin(th) * Math.sin(lo), -EY * Math.cos(th), EZ * Math.sin(th) * Math.cos(lo)], on = true, h = 0;
  const m0 = [Math.sin(lo), 0, Math.cos(lo)], gap = 1 + .05 * (hash(l.seed) - .3);
  for (let i = 0; i <= N; i++) {
    const n = N3([p[0] / EX ** 2, p[1] / EY ** 2, p[2] / EZ ** 2]), q = R.f([p[0] * gap, p[1] * gap, p[2] * gap + CZ]), nz = R.f(n)[2];
    const sw = (typeof o.sway === "function" ? o.sway(h * .28) : o.sway ?? 0) * .3 * h ** 1.2 + .022 * h * Math.sin((o.t ?? 0) * 1.25 - h * 2.4 + l.seed * 1.7);
    pts.push([q[0] + sw + (o.fan ?? 0) * h * Math.sign(q[0]) * Math.min(1, Math.abs(q[0]) * 3), q[1], q[2], on ? nz : lerp(nz, 1, Math.min(1, h * 3)), h]);
    if (on && dot(g, n) > .1 && i > 2) on = false;
    if (on) { let me = [m0[0], 0, m0[2]]; const k = dot(me, n); me = N3([me[0] - n[0] * k, me[1] - n[1] * k, me[2] - n[2] * k]); if (p[1] > 0) me = N3([-n[0] * n[1] * .01, 1, 0].map((v, j) => v - n[j] * dot([0, 1, 0], n)));
      const gt = [g[0] - n[0] * dot(g, n), g[1] - n[1] * dot(g, n), g[2] - n[2] * dot(g, n)], gl = Math.hypot(...gt), gu = N3(gt), w = sm(0, .55, i / N) * clamp(gl * 1.6) * clamp(.55 + dot(me, gu)), d = N3([lerp(me[0], gu[0], w), lerp(me[1], gu[1], w), lerp(me[2], gu[2], w)]);
      p = [p[0] + d[0] * ds, p[1] + d[1] * ds, p[2] + d[2] * ds]; const s = Math.hypot(p[0] / EX, p[1] / EY, p[2] / EZ); p = [p[0] / s, p[1] / s, p[2] / s];
    } else { p = [p[0] + g[0] * ds, p[1] + g[1] * ds, p[2] + g[2] * ds]; h += ds; }
  }
  return pts;
}
// one strap leaf along screen points [x, y, z, facing, h]: wavy edges, dark half, midrib, ripples, wet light, torn end
export function kelpLeaf(S, w, o) {
  const { C, seed, k, lw, lod = 0, lift = .5 } = o, N = S.length - 1, L = [], R = [], ph = seed * 2.1; const mid = S.map((p) => [p[0], p[1]]);
  for (let i = 0; i <= N; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, u = i / N, face = lerp(.45, 1, clamp(Math.abs(S[i][3] ?? 1))), env = Math.min(1, .32 + u * 4.2) * (u > .8 ? lerp(1, .3, (u - .8) / .2) : 1) * face, wv = o.str ? 0 : .17;
    const a1 = w * k * env * (.5 + wv * Math.sin(ph + i * 2.15)), a2 = w * k * env * (.5 + wv * Math.sin(ph * 1.7 + 2 + i * 2.3)); L.push([S[i][0] + dy / l * a1, S[i][1] - dx / l * a1]); R.push([S[i][0] - dy / l * a2, S[i][1] + dx / l * a2]); }
  const end = S[N], pv = S[N - 1], ex = end[0] - pv[0], ey = end[1] - pv[1], tip = [end[0] + ex * .9, end[1] + ey * .9], notch = [end[0] - ex * .5, end[1] - ey * .5];
  const E0 = o.str ? [tip] : [l2(L[N], tip, .7), tip, notch, l2(R[N], tip, .45)], d = soft([...L, ...E0, ...[...R].reverse()]); sil(d);
  const base = mix(C(o.stalk ? "stalk" : "kelp"), C("kelpDD"), clamp(.62 - lift * .7)), dk = mix(base, C("kelpDD"), .58), hi = mix(base, C(o.stalk ? "stalkL" : "kelpL"), clamp(.35 + lift * .5));
  let s = both(d, base, lw * (o.str ? .8 : 1.15));
  if (o.str) return s + line(soft(mid.slice(1), false), hi, lw * .5, .8);
  const side = o.side ?? 1, X = side > 0 ? R : L; s += fill(soft([...mid.slice(1), ...X.slice(1).reverse()]), dk, .92);
  if (o.stalk) { s += line(soft((side > 0 ? L : R).map((p, i) => l2(p, mid[i], .4)).slice(1), false), hi, lw * .8, .9); let r = ""; for (let i = 3; i < N - 1; i += 3) r += "M" + P(L[i]) + "Q" + P(add(mid[i], [ex * .5, ey * .5])) + " " + P(R[i]); return s + line(r, E.ink, lw * .4, .7); }
  if (lod < 2) { s += line(soft(mid.slice(0, N), false), mix(hi, base, .2), lw * .62);
    if (lod < 1) { let r = "", g = ""; for (let i = 2; i < N; i++) { const j = hash(seed * 11 + i); if (j > .3) r += "M" + P(l2(mid[i], L[i], .18)) + "Q" + P(l2(mid[Math.min(N, i + 1)], L[i], .5)) + " " + P(l2(mid[i], L[i], .85)); if (j < .62) r += "M" + P(l2(mid[i], R[i], .2)) + "Q" + P(l2(mid[Math.min(N, i + 1)], R[i], .5)) + " " + P(l2(mid[i], R[i], .8));
        if (hash(seed * 5 + i * 3) > .72 && i < N - 2) { const q = side > 0 ? L : R; g += "M" + P(l2(q[i], mid[i], .28)) + "L" + P(l2(q[i + 1], mid[i + 1], .28)); } }
      s += line(r, dk === base ? E.ink : mix(dk, E.ink, .3), lw * .42, .85) + line(g, C("rimDL"), lw * .75, .7);
      const hN = Math.floor(5 + hash(seed * 3) * (N - 8)), hp = l2(mid[hN], (side > 0 ? L : R)[hN], .5); if (hash(seed * 17) > .45) s += `<ellipse cx="${f1(hp[0])}" cy="${f1(hp[1])}" rx="${f1(w * k * .07)}" ry="${f1(w * k * .13)}" fill="${E.ink}"/>`; } }
  if (o.bl) for (const i of [5, 8, 11, 14]) if (i < N) for (const q of [L, R]) { const c = l2(mid[i], q[i], .62), r = w * k * (.2 + .06 * hash(seed + i)); s += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(r * .8)}" ry="${f1(r)}" fill="${C("stalk")}" stroke="${E.ink}" stroke-width="${f1(lw * .6)}"/>` + (lod < 2 ? `<path d="M${f1(c[0] - r * .35)},${f1(c[1] - r * .3)}l${f1(r * .1)},${f1(-r * .25)}" stroke="${C("rimDL")}" stroke-width="${f1(lw * .7)}" stroke-linecap="round"/>` : ""); }
  if (o.rim) s += line(soft((o.rim > 0 ? L : R).slice(1, N - 1), false), C("rimD"), lw * .7, .9);
  return s;
}
// the root knot on the crown: a gripping hold of short thick roots with round stalk stumps
function rootKnot(R, X, k, C, lw, lod) {
  const c = R.f([0, -EY * .98, CZ]), T = (v) => { const q = R.f([v[0], v[1], v[2] + CZ]); return [X[0] + q[0] * k, X[1] + q[1] * k, q[2]]; }; let s = ""; const items = [];
  const n = lod ? 7 : 12; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI + hash(i) * .4, r = .16 + .1 * hash(i + 4), b = hash(i * 3 + 2) * .5 - .25, pts = []; for (let j = 0; j <= 5; j++) { const u = j / 5, q = r * u ** .85, an = a + b * u * 1.6; pts.push(T([Math.sin(an) * q * 1.15, -EY * (1.075 - .55 * q * q * 4) - .055 * Math.sin(Math.PI * (1 - u) * .5) * (1 - u), Math.cos(an) * q * 1.05])); } const z = pts[3][2]; items.push({ z, pts, i }); }
  items.sort((a, b) => a.z - b.z);
  for (const { pts, i } of items) { const w0 = (.05 + .014 * hash(i + 8)) * k, t = tube(pts, (u) => w0 * .5 * (1.05 - .62 * u + .14 * Math.sin(u * 9 + i))), d = soft([...t.L, [pts[5][0] * 1.5 - pts[4][0] * .5, pts[5][1] * 1.5 - pts[4][1] * .5], ...t.R.reverse()]); sil(d); s += both(d, i % 3 ? C("stalkD") : C("stalk"), lw) + (lod < 2 ? line(soft(t.L.map((p, j) => l2(p, pts[j], .5)), false), C("stalkL"), lw * .6, .75) : ""); }
  return { svg: s, z: c[2] };
}

/** the whole head. See USAGE in dr2-draug.mjs */
export function draugHead(o = {}) {
  const { x = 540, y = 800, k = 400 } = o, t = o.t ?? 0, lod = o.lod ?? (k < 115 ? 2 : k < 200 ? 1 : 0), dkA = clamp(o.dark ?? 0), memo = {}, C = (q) => memo[q] ??= dkA > 0 ? mix(M[q], M.hideDD, dkA * .72) : M[q];
  const R = rot(o), lw = clamp(.0125 * k, 1.4, 8), X = [x, y], S3 = (v) => { const q = R.f(v); return [x + q[0] * k, y + q[1] * k, q[2]]; }, part = clamp(o.part ?? 0), snap = clamp(o.snap ?? 0), glow = clamp(o.glow ?? 0), seed = o.seed ?? 1;
  const gid = DR.uid("g"), hid = DR.uid("h"); let back = "", front = "", light = "", lit = 0; const sparks = [], twSh = [];
  const facing = R.f([0, 0, 1])[2];
  // ---- leaves
  const N = lod === 2 ? 10 : lod === 1 ? 14 : 19, all = [];
  for (const l0 of LEAVES) { if (lod === 2 && l0.lod === 1 && !l0.stalk) continue; if (lod === 2 && l0.str) continue; const l = { ...l0, lon: l0.lon + (hash(l0.seed + seed * 31) - .5) * 9, len: l0.len * lerp(.88, 1.14, hash(l0.seed * 3 + seed * 17)) }; const a = Math.abs(l.lon), sg = l.lon < 0 ? -1 : 1, e = part * part * (3 - 2 * part);
    l.lon2 = l.cur ? sg * lerp(a, Math.max(a, 57 + a * .45), clamp(e * 1.15 - .0025 * a * (1 - e))) : l.lon; if (l.stalk && l.cur) l.len *= lerp(1, .8, e);
    const pts = drape(l, R, { ...o, t, len: (o.hang ?? 1) }, N).map((p) => [x + p[0] * k, y + p[1] * k, p[2], p[3], p[4]]), z = (pts[Math.floor(N * .45)][2] + pts[Math.floor(N * .7)][2]) / 2 + (l.str ? .03 : 0) + (l.stalk ? .05 : 0); all.push({ l, pts, z }); }
  all.sort((a, b) => a.z - b.z);
  const one = ({ l, pts, z }) => { const ex = (pts[N][0] - x) / k; return kelpLeaf(pts, l.w * (lod === 2 ? 1.6 : 1), { C, seed: l.seed + seed * 100, k, lw, lod: z < -.12 && lod < 1 ? 1 : lod, lift: clamp(.42 + z * .9 + .28 * (hash(l.seed * 9) - .5)), side: ex > 0 ? 1 : -1, str: l.str, stalk: l.stalk, bl: l.bl && lod < 2, rim: Math.abs(ex) > .3 && !l.stalk ? (ex < 0 ? -1 : 1) : 0 }); };
  const knot = rootKnot(R, X, k, C, lw, lod);
  // ---- the dark inside
  const core = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * Math.PI, s = Math.sin(a), c = Math.cos(a); core.push([x + c * k * .44 + R.f([0, 0, CZ])[0] * k, y + (s > 0 ? s * .62 : s * .5) * k + R.f([0, 0, CZ])[1] * k]); }
  const coreD = soft(core); sil(coreD);
  if (knot.z < 0) back += knot.svg;
  const cut = all.filter((a) => a.z < 0), fore = all.filter((a) => a.z >= 0); back += cut.map(one).join("") + fill(coreD, C("kelpDD"));
  // ---- the crust
  const opF = o.open ?? 0, near = o.hit ? SHELLS.map((s) => { const q = S3(crustAt(s)); return dist(q, o.hit) / k; }) : null, one1 = o.one ?? 0; let sum = 0;
  const qs = SHELLS.map((s, n) => { let q = 0; if (typeof opF === "function") q = clamp(opF(n, s)); else if (opF > 0) { const u = clamp((opF * 1.75 - s.d * .75) ), v = u < 1 ? u * u * (3 - 2 * u) + .16 * Math.sin(Math.PI * u) : 1; q = v; }
    if (n === TICK && one1) q = Math.max(q, clamp(one1)); if (n === TICK && o.twitch) q = Math.max(q, clamp(o.twitch) * .2);
    if (q > .6 && !o.still) q -= .1 * Math.max(0, Math.sin(t * (1.3 + s.j) + s.j * 40)) ** 6 + .035 * (1 + Math.sin(t * 2.3 + s.i * 1.9)); if (snap > 0) { const d = near ? near[n] : s.d; q *= 1 - sm(0, .3, snap * 1.3 - d * .55); } sum += q; return q; });
  lit = sum / SHELLS.length;
  const lookAt = o.look ? (p) => { const a = o.look[0] - p[0], b = o.look[1] - p[1], l = Math.hypot(a, b) || 1, f = Math.min(1, l / (k * .5)); return [a / l * f, b / l * f]; } : () => [0, .3];
  if (facing > -.35 && (part > .02 || facing < .98 || o.forceCrust) || lit > 0) {
    const bed = []; for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * Math.PI; const lo = Math.cos(a) * (FLO + 4), la = Math.sin(a) * (FLA + 3); bed.push(S3(crustAt({ lo, la }, .93))); }
    let c = fill(soft(bed), mix(C("shellDD"), E.seaD, .45 * lit));
    if (lod < 2) { let th = ""; for (let i = 0; i < (lod ? 14 : 34); i++) { const a = (hash(i * 3.3) * 2 - 1) * 50, b = (hash(i * 5.9) * 2 - 1) * 46, p = S3(crustAt({ lo: a, la: b }, 1.0)), q = S3(crustAt({ lo: a + (hash(i) - .5) * 26, la: b + 9 + 9 * hash(i + 2) }, 1.02)); th += "M" + P(p) + "Q" + P([p[0], q[1]]) + " " + P(q); } c += line(th, C("stalkD"), lw * .5, .9); }
    SHELLS.forEach((s, n) => {
      if (lod === 2 && s.L < .125 && n % 3) return; const p = crustAt(s), q = R.f(p), nr = N3([p[0] / RX ** 2, p[1] / RY ** 2, p[2] / RZ ** 2]), nz = R.f(nr)[2]; if (nz < -.08) return;
      const eL = N3(cross([0, 1, 0], nr)), eA = cross(nr, eL), lk = lookAt([x + q[0] * k, y + q[1] * k]), tilt = (lk[0] * Math.cos(s.a * D) * 0 + lk[0] * 9 - lk[1] * 5) * qs[n], a = (s.a + tilt + (n === TICK ? (o.twitch ?? 0) * 14 : 0)) * D, u3 = [0, 1, 2].map((i) => eL[i] * Math.cos(a) + eA[i] * Math.sin(a)); let v3 = cross(nr, u3); if (n % 2 ? false : Math.sin(a) * 0 + Math.cos(a) > 0) v3 = v3.map((v) => -v);
      const A3 = R.f([0, 1, 2].map((i) => u3[i] * .97 + nr[i] * .24)), B3 = R.f(v3), Ls = s.L * .56; let A = [A3[0] * Ls * k, A3[1] * Ls * k], B = [B3[0], B3[1]]; const al = Math.hypot(...A), bl = Math.hypot(...B), W = s.L * .32 * k, perp = al > 1 ? [-A[1] / al, A[0] / al] : [1, 0], sg = perp[0] * B[0] + perp[1] * B[1] < 0 ? -1 : 1; if (al < Ls * k * .55) A = A.map((v) => v / (al || 1) * Ls * k * .55); const m = clamp(bl, .5, 1); B = [lerp(perp[0] * sg, B[0] / (bl || 1), .75) * W * m, lerp(perp[1] * sg, B[1] / (bl || 1), .75) * W * m];
      const g = clamp(lit * .8 + (one1 && n !== TICK ? one1 * .9 * Math.exp(-((s.lo - SHELLS[TICK].lo) ** 2 + (s.la - SHELLS[TICK].la) ** 2) / 260) : 0)), r = mussel([x + q[0] * k, y + q[1] * k], A, B, qs[n], { C, tone: s.tone, deep: clamp(s.hol * .55 + (1 - nz) * .35), w: clamp(lw * (.42 + s.L * 1.6), .7, 5), lod, lit: g, look: lk, gid: lod < 2 ? gid : null, spark: sparks });
      c += r.svg; light += r.light; if (n === TICK) twSh.push(x + q[0] * k, y + q[1] * k);
    });
    if (lod < 1) for (let i = 0; i < 9; i++) { const p = crustAt({ lo: (hash(i * 7.7) * 2 - 1) * 56, la: (hash(i * 4.1 + 3) * 2 - 1) * 50 }, 1.06), q = R.f(p); if (q[2] < .05) continue; const r = (.012 + .008 * hash(i)) * k, c0 = [x + q[0] * k, y + q[1] * k]; c += `<path d="${poly([[c0[0] - r * 1.2, c0[1] + r], [c0[0] - r * .5, c0[1] - r * .8], [c0[0] + r * .5, c0[1] - r * .8], [c0[0] + r * 1.2, c0[1] + r]])}" fill="${C("dskin")}" stroke="${E.ink}" stroke-width="${f1(lw * .4)}"/><circle cx="${f1(c0[0])}" cy="${f1(c0[1] - r * .55)}" r="${f1(r * .3)}" fill="${E.ink}"/>`; }
    if (o.hot) c += porridge(o.hot, S3, k, lw, seed);
    back += c;
  }
  if (snap > 0 && snap < 1) { let q = ""; SHELLS.forEach((s, n) => { if (n % 3) return; const d = near ? near[n] : s.d, u = clamp((snap * 1.3 - d * .55 - .12) / .5); if (u <= 0 || u >= 1) return; const p = S3(crustAt(s)), a = Math.atan2(p[1] - y - .1 * k, p[0] - x) + (s.j - .5) * .7; for (let j = 0; j < 3; j++) { const v = (.35 + .16 * j) * k * u, b = a + (j - 1) * .16, w = [p[0] + Math.cos(b) * v, p[1] + Math.sin(b) * v + .55 * k * u * u * .6]; q += "M" + P(w) + "L" + P([w[0] - Math.cos(b) * k * .055 * (1 - u * .5), w[1] - Math.sin(b) * k * .055 * (1 - u) + 1]); } }); light += line(q, M.foam, Math.max(1.5, lw * .9), .85); }
  // ---- the curtain in front
  const fs = fore.map(one).join(""); front += fs; if (knot.z >= 0) front += knot.svg;
  // light of the open shells on the inner edges of the curtain
  if (lit > .05 && lod < 2) { let q = ""; for (const { l, pts, z } of fore) { if (l.str || l.stalk) continue; const sg = pts[N][0] > x ? -1 : 1, a = pts.slice(Math.floor(N * .34), Math.floor(N * .92)); if (Math.abs(pts[Math.floor(N * .6)][0] - x) > .62 * k) continue; q += soft(a.map((p) => [p[0] + sg * l.w * k * .38, p[1]]), false); } front += line(q, E.sea, lw * .7, .55 * lit) ; }
  // sea light: short runs along the leaves where something moves
  if (glow > .02) { let q = "", dt = ""; for (const { l, pts, z } of all) { if (z < -.1 || l.lod === 2 && lod < 2 && l.seed % 3 === 0) continue; for (let j = 0; j < 2; j++) { const h0 = hash(l.seed * 3 + j * 9 + seed), u = ((t * (.55 + .3 * h0) + h0 * 7) % 1), i = Math.floor(lerp(2, N - 3, u)), a = Math.sin(Math.PI * u); if (a < .25) continue; q += soft(pts.slice(i, i + 4).map((p) => [p[0] + (h0 - .5) * l.w * k * .7, p[1]]), false); const e = pts[Math.min(N, i + 3)]; if (lod < 2) dt += `<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(.05 * k)}" fill="url(#${gid})"/>`; } } light += line(q, E.seaM, lw * 1.9, .55 * glow) + line(q, E.seaCore, lw * .7, .95 * glow) + (dt ? `<g opacity="${f1(glow * 10) / 10}">${dt}</g>` : ""); }
  // drops
  const dr = clamp(o.drip ?? .5); if (dr > 0 && lod < 2) { let q = "", w = ""; all.filter((a) => a.z > -.1 && !a.l.stalk).forEach(({ l, pts }, i) => { const h0 = hash(l.seed * 13 + seed); if (h0 > dr) return; const u = (t * (.7 + .5 * h0) + h0 * 11) % 1, p = pts[N], r = k * .012; if (u < .55) { const s = u / .55; q += drop([p[0], p[1] + k * .03 + r * s], r * (.4 + .6 * s)); } else { const s = (u - .55) / .45; q += drop([p[0], p[1] + k * .03 + s * s * k * 1.1], r); } }); front += q ? `<path d="${q}" fill="${C("waterL")}" stroke="${E.ink}" stroke-width="${f1(lw * .35)}"/>` : ""; }
  if (lit > .02) { light = `<ellipse cx="${f1(S3([0, 0, .3])[0])}" cy="${f1(S3([0, 0, .3])[1])}" rx="${f1(k * .86)}" ry="${f1(k * .95)}" fill="url(#${hid})" opacity="${f1(Math.min(1, lit * 1.05) * 100) / 100}"/>` + light; }
  if (one1 > 0 && twSh.length) light += `<circle cx="${f1(twSh[0])}" cy="${f1(twSh[1])}" r="${f1(k * .3)}" fill="url(#${hid})" opacity="${f1(one1 * 10) / 10}"/>`;
  if (o.hot && lod < 2) light += steam(x, y - k * .1, k, t, clamp(o.hot * 1.5));
  const defs = glowDef(gid) + haloDef(hid), cc = S3([0, 0, RZ]);
  logHead({ owner: o.owner ?? "draug", head: [x, y], rot: o.roll ?? 0, headH: k, headW: k * .92, jaw: [x, y + k * .45], neckTop: [x, y + k * .4], neckBase: [x, y + k * .52], k: 1, view: Math.abs(o.yaw ?? 0) > 140 ? "back" : Math.abs(o.yaw ?? 0) > 60 ? "side" : "front", hidden: true });
  return { back: defs + back, front, light, at: { face: [cc[0], cc[1]], crown: S3([0, -EY, CZ]).slice(0, 2), collar: S3([0, .48, CZ]).slice(0, 2), one: twSh.length ? twSh.slice(0, 2) : S3(crustAt(SHELLS[TICK])).slice(0, 2), sparks, lit } };
}
const crustAt = (s, f = 1) => { const r = bump(s.lo, s.la) * f, a = s.lo * D, b = s.la * D; return [RX * r * Math.sin(a) * Math.cos(b * .85), RY * r * Math.sin(b) * .98, RZ * r * Math.cos(a) * Math.cos(b * .8) - .015]; };
export const drop = (p, r) => `M${f1(p[0])},${f1(p[1] - r * 2.2)}Q${f1(p[0] + r * 1.1)},${f1(p[1] - r * .2)} ${f1(p[0] + r)},${f1(p[1] + r * .4)}Q${f1(p[0])},${f1(p[1] + r * 1.8)} ${f1(p[0] - r)},${f1(p[1] + r * .4)}Q${f1(p[0] - r * 1.1)},${f1(p[1] - r * .2)} ${f1(p[0])},${f1(p[1] - r * 2.2)}Z`;
function porridge(u, S3, k, lw, seed) {   // hot porridge: a splash on the brow that runs down between the shells
  const e = 1 - (1 - clamp(u)) ** 2, run = [-.22, -.13, -.05, .04, .12, .21, .28], top = [], bot = []; run.forEach((a, i) => { const L = (.12 + .42 * hash(i * 3 + seed)) * e; top.push([a, -.2 - .06 * Math.cos(a * 6) - .02 * hash(i)]); bot.push([a - .035, -.14 + L * .35], [a - .018, -.14 + L], [a + .006, -.12 + L * 1.05], [a + .028, -.14 + L * .92], [a + .04, -.14 + L * .32]); });
  const pr = (q) => S3([q[0] * lerp(.3, 1, e), q[1], RZ * Math.sqrt(Math.max(.05, 1 - (q[0] / .42) ** 2 - (q[1] / .6) ** 2)) + .03]), d = soft([...top.map(pr), ...bot.reverse().map(pr)]);
  let s = both(d, M.porr, lw * .9) + line(soft(top.map(([a, b]) => pr([a, b + .035])), false), M.white, lw * 1.1, .8); let q = ""; for (let i = 0; i < 9; i++) { const c = pr([(hash(i * 5) - .5) * .5, -.16 + .5 * hash(i * 9) * e]), r = k * (.008 + .014 * hash(i)); q += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(r * 1.3)}" ry="${f1(r)}" fill="${M.porr}" stroke="${E.ink}" stroke-width="${f1(lw * .4)}"/>`; }
  return s + q + line(soft(bot.filter((_, i) => i % 5 === 2).map(pr).slice(0, 5), false), M.porrD, lw * .6, .5);
}
export function steam(x, y, k, t, a) { let s = ""; for (let i = 0; i < 5; i++) { const u = (t * .55 + i / 5) % 1, p = []; for (let j = 0; j <= 6; j++) { const v = j / 6; p.push([x + (i - 2) * k * .15 + Math.sin(v * 5 + i * 2 + t * 1.6) * k * .06 * (.5 + v), y - (u * .7 + v * .42) * k]); } s += line(soft(p, false), M.snowL, k * .035 * (1 - .4 * u), .5 * a * Math.sin(Math.PI * u)); } return s; }
/** the light his face throws on somebody: lay it over her (screen), clipped by the caller. o { x, y (where it falls), r px, from: [x, y] (his face), a 0..1 } */
export function spill(o = {}) {
  const { x = 540, y = 960, r = 200, a = 1 } = o, id = DR.uid("sp"), an = Math.atan2(y - (o.from?.[1] ?? y - 1), x - (o.from?.[0] ?? x)) , c = [x - Math.cos(an) * r * .35, y - Math.sin(an) * r * .35];
  return a <= .01 ? "" : `<radialGradient id="${id}"><stop offset="0" stop-color="${E.sea}" stop-opacity=".75"/><stop offset=".5" stop-color="${E.seaM}" stop-opacity=".42"/><stop offset="1" stop-color="${E.seaM}" stop-opacity="0"/></radialGradient><ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(r)}" ry="${f1(r)}" fill="url(#${id})" opacity="${f1(a * 100) / 100}" style="mix-blend-mode:screen"/>`;
}
