// The Jersey Devil (legend/jersey-devil DESIGN.md sections 1, 2, 4, 5; Fable 11 Dec 2026): a lean dark winged thing, 9.6 hh upright, with a long
// horse-skull head under hide, two banded goat horns, ember eyes, bat wings, goat legs on cloven hooves, a forked tail and short arms with THREE
// claws + a thumb. One coded creature: a 3D skeleton (fixed bone lengths) drawn from any yaw, its own skin. Self-contained svg strings,
// deterministic (hashes; no Math.random, no clock). USAGE HEADER: see the block above "MOVES" at the end of this comment.
//
//   import * as J from ".../folklore/cast/jersey-devil.mjs";
//   const s = J.rearScream(t, { at, face: [x, y] });             // every move: (t seconds from the move's start, options) -> s
//   const D = J.draw(s, at);                                      // at = { x, y, k, yaw?, s? }  -> { back, front, svg, layers, pts, box }
//   svg += set + D.back + people + D.front;                       // people and set parts go BETWEEN D.back and D.front
//
// UNITS: hh = one head height of the stock cast; k = px per hh. JD holds his sizes: poll 9.6 upright (horn tips 10.0), indoors he never stands
//   upright (ceiling 8.8): J.stand = poll 7.9, rearScream = poll 8.4 with the horn tips on the beams (8.8). Shoulder 7.2, hip 4.9, stifle 3.8,
//   hock 2.1, fetlock 0.5; thigh 1.2 / shin 1.9 / cannon 1.7; neck 1.6; head 1.9 x 0.75; upper arm 0.9 + forearm 0.9 + hand 0.75; wing 6.4 each.
// ORIGIN: at = { x, y } = the FLOOR POINT UNDER HIS HIPS at the move's start (crouch / dropIn: the hearth floor point under his hips; curlInLap:
//   the floor point he starts from, the lap point is an option), k, yaw (deg: 0 = faces the lens, +90 = faces screen right, -90 = left, 180 = back
//   to the lens; 3/4 = +-35..55, back-3/4 = +-125..145; a move's own yaw is s.yaw, at.yaw overrides), s (uniform scale, 1 = full size; moves fill s.s).
//   s.walk = hh he has travelled along his facing since the move began: draw adds it on screen (x += walk * k * sin(yaw)); a builder on a plan
//   set moves `at` himself and passes at.walk = false.
// LAYERS: D.back = far wing, tail, far leg, far arm, trunk, near leg, mane, neck, head, near arm; D.front = the near wing (front views: both
//   wings sit in D.back). D.layers = { farWing, tail, farLeg, farArm, trunk, nearLeg, mane, neck, head, nearArm, nearWing } for any other split.
import { logArm, logLeg, logHand, logHead } from "../../limbs.mjs";

export const JD = { H: 9.6, horn: 10.0, indoor: 8.4, shoulder: 7.2, hip: 4.9, trunk: 2.38, thigh: 1.2, shin: 1.9, cannon: 1.7, fet: 0.5, neck: 1.6, head: 1.9, headD: 0.75,
  ua: 0.9, fa: 0.9, hand: 0.75, sw: 0.5, hipZ: 0.28, tail: 4.5, wing: { hum: 1.6, rad: 2.2, f: [2.6, 3.2, 3.0, 2.4], hook: 0.25 }, eyeW: 0.2, eyeH: 0.09, tooth: 0.065 };
export const COL = { hide: "#3a2f45", shade: "#2a2133", dark: "#1a1422", mane: "#4a3b52", fleck: "#ff9a4a", horn: "#8a7a6a", band: "#5e5248", eye: "#ffb04a", eyeC: "#fff0c0",
  hoof: "#121018", shine: "#b9b4c8", mem: "#4b3a52", memS: "#33263b", tooth: "#d9d0c0", mouth: "#2a1424", wet: "#dfe9f5", fire: "#f2a93b", cold: "#9fb0e6", shadow: "#1a1422" };

// ---------- small maths ----------
const D2R = Math.PI / 180, PI2 = Math.PI * 2;
const n = (v) => +v.toFixed(1);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
const ss = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
export const ramp = (t, a, b) => ss((t - a) / (b - a));          // 0 before a, 1 after b (seconds or frames, smooth)
const F = (f) => f / 30;                                          // frames (30 fps) -> seconds
const hash = (i, salt = 0) => { const x = Math.sin(i * 127.1 + salt * 311.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const add = (a, b) => a.map((v, i) => v + b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), mul = (a, s) => a.map((v) => v * s);
const dot = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0), len = (a) => Math.hypot(...a), unit = (a) => { const l = len(a) || 1; return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const mixc = (a, b, u) => { const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join(""); };
const pt = (p) => n(p[0]) + "," + n(p[1]);
// keys [[t, a, b, ...], ...] -> f(t) -> [a, b, ...] (Catmull-Rom through the keys, clamped at the ends)
function spline(keys) {
  const m = keys.length, w = keys[0].length;
  return (t) => {
    if (t <= keys[0][0]) return keys[0].slice(1);
    if (t >= keys[m - 1][0]) return keys[m - 1].slice(1);
    let i = 0; while (keys[i + 1][0] < t) i++;
    const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(m - 1, i + 2)], h = k2[0] - k1[0], u = (t - k1[0]) / h, out = [];
    for (let j = 1; j < w; j++) {
      const m1 = (k2[j] - k0[j]) / ((k2[0] - k0[0]) || 1) * h, m2 = (k3[j] - k1[j]) / ((k3[0] - k1[0]) || 1) * h, u2 = u * u, u3 = u2 * u;
      out.push((2 * u3 - 3 * u2 + 1) * k1[j] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * k2[j] + (u3 - u2) * m2);
    }
    return out;
  };
}
function hull(P) {
  P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  lo.pop(); up.pop(); return lo.concat(up);
}
const poly = (H) => H.length < 3 ? "" : "M" + H.map(pt).join("L") + "Z";
// a section = { c: [x, y] screen centre, pts: [[x, y], ...] screen samples }; a skin = the union of the hulls of neighbouring sections (one path, nonzero fill)
const disc = (c, r, m = 10) => { const pts = []; for (let i = 0; i < m; i++) { const a = i / m * PI2; pts.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); } return { c, pts, r }; };
function skin(secs, o = {}) {
  const g = o.grow ?? 0, sc = o.scale ?? 1, sh = o.shift ?? [0, 0], px = o.px ?? [0, 0];
  const mod = secs.map((S) => {
    const r = S.r ?? S.pts.reduce((a, p) => a + Math.hypot(p[0] - S.c[0], p[1] - S.c[1]), 0) / S.pts.length;
    return S.pts.map((p) => { const dx = p[0] - S.c[0], dy = p[1] - S.c[1], l = Math.hypot(dx, dy) || 1; return [S.c[0] + dx * sc + dx / l * g + sh[0] * r + px[0], S.c[1] + dy * sc + dy / l * g + sh[1] * r + px[1]]; });
  });
  if (mod.length === 1) return poly(hull(mod[0]));
  let d = ""; for (let i = 0; i + 1 < mod.length; i++) d += poly(hull(mod[i].concat(mod[i + 1])));
  return d;
}
const path = (d, fill, extra = "") => d ? `<path d="${d}" fill="${fill}"${extra}/>` : "";
const line = (d, col, w, extra = "") => d ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${extra}/>` : "";

// ---------- the skeleton (figure space: X forward, Y up, Z his left; view-free) ----------
const TRUNK = spline([[-0.13, 0.15, 0.2, 0], [-0.05, 0.32, 0.36, 0], [0.05, 0.4, 0.42, 0], [0.3, 0.31, 0.36, -0.02], [0.55, 0.35, 0.42, 0.04], [0.8, 0.45, 0.52, 0.1], [1.0, 0.42, 0.52, 0.08], [1.12, 0.37, 0.4, 0.03], [1.22, 0.33, 0.3, 0]]);
const NECK = spline([[0, 0.4, 0.31, 0.06], [0.3, 0.31, 0.24, 0.02], [0.65, 0.24, 0.19, 0], [1, 0.21, 0.17, 0]]);
const SKULL = spline([[-0.2, 0.1, 0.07, 0.08], [-0.12, 0.1, 0.19, 0.18], [0.02, 0.08, 0.27, 0.24], [0.25, 0.05, 0.31, 0.27], [0.5, 0.03, 0.29, 0.25], [0.85, 0, 0.235, 0.2], [1.2, -0.01, 0.195, 0.165], [1.48, -0.01, 0.185, 0.16], [1.62, -0.015, 0.16, 0.15], [1.7, -0.02, 0.08, 0.09]]);
const JAW = spline([[0.12, -0.15, 0.2, 0.2], [0.42, -0.22, 0.2, 0.19], [0.8, -0.2, 0.115, 0.14], [1.2, -0.185, 0.075, 0.11], [1.5, -0.185, 0.07, 0.1], [1.6, -0.18, 0.045, 0.075]]);
const JAWPIV = [0.45, -0.15], MOUTH0 = 0.8, MUZ = 1.7;      // jaw hinge, mouth corner (0.9 from the tip), muzzle tip, all on the head axis (x from the atlas)
// leg: bends from the fold value u: 0 straight, 1 = the standing limit (stifle 70 forward, hock 63 back), 2 = folded under (stifle 150, hock 160: the crouch / the lap only)
const legBend = (u) => u <= 1 ? [70 * u, 63 * u] : [70 + 80 * (u - 1), 63 + 97 * (u - 1)];
function legChain(u) {   // local: x forward, y DOWN, thigh straight down
  const [s, h] = legBend(u), a1 = -s * D2R, a2 = (-s + h) * D2R;
  const st = [0, JD.thigh], hk = [st[0] + Math.sin(a1) * JD.shin, st[1] + Math.cos(a1) * JD.shin], ft = [hk[0] + Math.sin(a2) * JD.cannon, hk[1] + Math.cos(a2) * JD.cannon];
  return { st, hk, ft, s, h };
}
// hip + fetlock [X, Y] -> stifle, hock (fixed bone lengths; the stifle always bends forward, the hock back; fold: true opens the folded range)
export function solveLeg(hip, fet, fold = false) {
  const V = [fet[0] - hip[0], -(fet[1] - hip[1])], d = Math.hypot(...V), uMax = fold ? 2 : 1;
  let lo = 0.04, hi = uMax; const dist = (u) => Math.hypot(...legChain(u).ft);
  let u, short = false;
  if (d >= dist(lo)) { u = lo; short = d > dist(lo) + 0.02; } else if (d <= dist(hi)) { u = hi; short = d < dist(hi) - 0.02; }
  else { for (let i = 0; i < 22; i++) { u = (lo + hi) / 2; if (dist(u) > d) lo = u; else hi = u; } }
  const C = legChain(u), rot = Math.atan2(V[0], V[1]) - Math.atan2(C.ft[0], C.ft[1]), c = Math.cos(rot), s = Math.sin(rot);
  const W = (p) => [hip[0] + p[0] * c + p[1] * s, hip[1] - (-p[0] * s + p[1] * c)];
  return { hip, st: W(C.st), hk: W(C.hk), ft: W(C.ft), stifle: C.s, hock: C.h, u, short };
}
function rig(p = {}) {
  const hip = p.hip ?? [0, JD.hip], lean = p.lean ?? 15, arch = p.arch ?? 0, L = JD.trunk;
  const thA = (s) => (lean + arch * (clamp(s, 0, 1) - 0.5)) * D2R;
  const tr = (s) => {
    let x = hip[0], y = hip[1]; const N = Math.max(1, Math.ceil(Math.abs(s) / 0.05)), h = s / N;
    for (let i = 0; i < N; i++) { const a = thA((i + 0.5) * h); x += Math.sin(a) * h * L; y += Math.cos(a) * h * L; }
    const a = thA(s); return { p: [x, y], a: [Math.sin(a), Math.cos(a)], nd: [-Math.cos(a), Math.sin(a)] };
  };
  // neck: 1.6 long, from the withers; angle from vertical (forward +) runs from `neck` at the base to `neck + curl` at the atlas
  const nb = tr(1.17), a0 = p.neck ?? 8, cu = p.curl ?? 42, NN = 10, neck = [];
  let q = [nb.p[0] + nb.nd[0] * 0.04, nb.p[1] + nb.nd[1] * 0.04];
  for (let i = 0; i <= NN; i++) {
    const u = i / NN, a = (a0 + cu * Math.pow(u, 1.3)) * D2R;
    neck.push({ p: q, a: [Math.sin(a), Math.cos(a)], nd: [-Math.cos(a), Math.sin(a)], u });
    const am = (a0 + cu * Math.pow((i + 0.5) / NN, 1.3)) * D2R; q = [q[0] + Math.sin(am) * JD.neck / NN, q[1] + Math.cos(am) * JD.neck / NN];
  }
  const atlas = neck[NN].p;
  // head frame: ax = poll -> muzzle, dv = dorsal, lt = his left
  const pi = (p.pitch ?? 55) * D2R, ro = (p.roll ?? 0) * D2R, hy = (p.headYaw ?? 0) * D2R;
  const rY = (v) => [v[0] * Math.cos(hy) - v[2] * Math.sin(hy), v[1], v[0] * Math.sin(hy) + v[2] * Math.cos(hy)];
  const ax0 = [Math.cos(pi), -Math.sin(pi), 0], dv0 = [Math.sin(pi), Math.cos(pi), 0], lt0 = [0, 0, 1];
  const ax = rY(ax0), dv = rY(add(mul(dv0, Math.cos(ro)), mul(lt0, Math.sin(ro)))), lt = rY(add(mul(dv0, -Math.sin(ro)), mul(lt0, Math.cos(ro))));
  const A3 = [atlas[0], atlas[1], 0], hl = (x, y, z = 0) => [A3[0] + ax[0] * x + dv[0] * y + lt[0] * z, A3[1] + ax[1] * x + dv[1] * y + lt[1] * z, A3[2] + ax[2] * x + dv[2] * y + lt[2] * z];
  // legs
  const legs = {};
  for (const S of ["L", "R"]) {
    const sp = p["hoof" + S] ?? {}, g = sp.at ?? [S === "L" ? -0.08 : 0.3, 0], ang = (sp.ang ?? 0) * D2R;
    const fet = [g[0] + (-0.13 * Math.cos(ang) + 0.5 * Math.sin(ang)), g[1] + (0.13 * Math.sin(ang) + 0.5 * Math.cos(ang))];
    const hj = add(tr(0).p, mul(tr(0).nd, -0.04)), sol = solveLeg(hj, fet, !!(sp.fold ?? p.fold));
    // out of reach: the hoof follows the leg, never the other way round
    const off = sub(sol.ft, fet);
    legs[S] = { ...sol, g: add(g, off), ang: sp.ang ?? 0, planted: sp.plant ?? ((sp.at ? g[1] : 0) < 0.03 && !sol.short), z: (S === "L" ? 1 : -1) * JD.hipZ };
  }
  return { hip, tr, neck, atlas, hl, ax, dv, lt, legs, lean, arch };
}

// ---------- hands: palm + THREE claws (0.50 / 0.56 / 0.50, each one smooth curve) + a thumb (0.30); no knuckles, no nails ----------
export const HANDS = {
  tuck: { fan: 6, curl: [48, 52, 50], thumb: 28, thumbCurl: 30, len: [1, 1, 1] },      // rest: the hand hangs at the chest, claws curled
  spread: { fan: 30, curl: [10, 8, 12], thumb: 62, thumbCurl: 12, len: [1, 1, 1] },    // scream / reach: claws fanned 30 deg
  tick: { fan: 10, curl: [4, 58, 60], thumb: 22, thumbCurl: 35, len: [1, 0.9, 0.86] }, // one claw out straight (taps the glass), the others curled away
};
const handPose = (h) => typeof h === "string" ? HANDS[h] ?? HANDS.tuck : Array.isArray(h) ? blendHand(handPose(h[0]), handPose(h[1]), h[2]) : h ?? HANDS.tuck;
const blendHand = (a, b, u) => ({ fan: lerp(a.fan, b.fan, u), curl: a.curl.map((v, i) => lerp(v, b.curl[i], u)), thumb: lerp(a.thumb, b.thumb, u), thumbCurl: lerp(a.thumbCurl, b.thumbCurl, u), len: a.len.map((v, i) => lerp(v, b.len[i], u)) });
function clawD(b, ang, L, w0, curl, c) {   // one smooth tapered curve: base b, start angle, length, base half-width, total bend (rad, to the c side)
  const N = 7, Lp = [], Rp = []; let q = b;
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = ang + c * curl * u, w = w0 * Math.pow(1 - u, 0.85), nx = -Math.sin(a), ny = Math.cos(a);
    Lp.push([q[0] + nx * w, q[1] + ny * w]); Rp.unshift([q[0] - nx * w, q[1] - ny * w]);
    if (i < N) { const am = ang + c * curl * (u + 0.5 / N); q = [q[0] + Math.cos(am) * L / N, q[1] + Math.sin(am) * L / N]; }
  }
  return { d: "M" + Lp.concat(Rp.slice(1)).map(pt).join("L") + "Z", tip: q };
}
// w = wrist px, dir = rad on screen the hand points, k px per hh, c = +-1 the side the claws curl to. -> { svg, tip, tips, thumb, grip }
export function handSvg(w, dir, k, pose, c = 1, col = COL.hide, edge = COL.dark, sc = 1) {
  const P = handPose(pose), e1 = [Math.cos(dir), Math.sin(dir)], e2 = [-Math.sin(dir) * c, Math.cos(dir) * c], K = k * sc;
  const at = (a, b) => [w[0] + (e1[0] * a + e2[0] * b) * K, w[1] + (e1[1] * a + e2[1] * b) * K];
  const palm = [disc(at(0.03, 0), 0.062 * K), disc(at(0.17, 0), 0.1 * K, 12)], lens = [0.5, 0.56, 0.5];
  let claws = "", tips = [];
  for (let i = 0; i < 3; i++) {
    const C = clawD(at(0.2, (i - 1) * 0.07), dir + c * ((i - 1) * P.fan * D2R + 0.04), lens[i] * P.len[i] * K, 0.04 * K, P.curl[i] * D2R, c);
    claws += C.d; tips.push(C.tip);
  }
  const T = clawD(at(0.06, -0.05), dir - c * P.thumb * D2R, 0.3 * K, 0.036 * K, P.thumbCurl * D2R, c);
  const body = skin(palm) + claws + T.d;
  const svg = (edge ? line(body, edge, 0.035 * K) : "") + path(body, col);
  return { svg, tip: tips[1], tips, thumb: T.tip, grip: at(0.3, 0.12), palm: at(0.17, 0) };
}

// ---------- hoof: cloven (split 0.04 wide, 0.2 deep), 0.34 x 0.30 ----------
function hoofSvg(g, f, ang, k, col, shine, far) {   // g = sole centre px, f = facing on screen (-1 .. 1), ang = deg toe down
  const af = Math.abs(f), sg = f >= 0 ? 1 : -1, a = lerp(0.15, 0.16, af), b = lerp(0.15, 0.19, af), h = 0.3, r = ang * D2R * sg, c = Math.cos(r), s = Math.sin(r);
  const at = (x, y) => [g[0] + (x * sg * c + y * s * 1) * k, g[1] + (x * sg * s - y * c) * k];
  const xc = 0.085 * af, body = "M" + [at(-a, 0), at(b, 0), at(b - 0.02 - 0.09 * af, h), at(-a + 0.04, h * 0.92)].map(pt).join("L") + "Z";
  const cleft = "M" + [at(xc - 0.022, 0), at(xc + 0.022, 0), at(xc - 0.02 * af, 0.2)].map(pt).join("L") + "Z";
  let o = path(body, col) + path(cleft, far ? COL.shade : COL.dark === col ? COL.shade : "#2c2838");
  if (shine) o += line("M" + pt(at(b - 0.05, 0.07)) + "L" + pt(at(b - 0.05 - 0.07 * af, 0.23)), shine, 0.022 * k, ' opacity="0.55"');
  return { svg: o, heel: at(-a, 0), toe: at(b, 0), top: at(-0.02, h) };
}

// ---------- every-frame life (DESIGN 1): breath 75 f, an ear flick every 40-90 f, tail wave 50 f, a wing finger every 60-110 f, eye centre on a 5 f hash ----------
function beat(t, lo, hi, salt) {   // irregular events: gaps of lo..hi frames; -> { i, age (s since event i began) }
  let t0 = 0, i = 0; for (; i < 400; i++) { const gap = F(lo + (hi - lo) * hash(i, salt)); if (t0 + gap > t) break; t0 += gap; }
  return { i, age: t - t0 };
}
export function life(t = 0, o = {}) {
  const bp = o.breathT ?? 2.5, breath = 0.5 - 0.5 * Math.cos(PI2 * t / bp);
  const e = beat(t, 40, 90, 1), ear = e.i > 0 && e.age < F(6) ? { side: hash(e.i, 2) < 0.5 ? "L" : "R", a: 12 * Math.sin(Math.PI * e.age / F(6)) } : null;
  const w = beat(t, 60, 110, 3), finger = w.i > 0 && w.age < F(8) ? { i: Math.floor(hash(w.i, 4) * 4), side: hash(w.i, 5) < 0.5 ? "L" : "R", a: 4 * Math.sin(Math.PI * w.age / F(8)) } : null;
  const f = beat(t, 55, 95, 6), fork = f.i > 0 && f.age < F(8) ? 15 * Math.sin(Math.PI * f.age / F(8)) : 0;
  return { breath, ear, finger, fork, tail: PI2 * t / F(50), eye: 1 + 0.08 * (2 * hash(Math.floor(t * 6), 7) - 1) };
}

// ---------- face states ----------
export const EYES = {
  glare: { lid: 1, tilt: 12, c: 0.05, dim: 0, wet: 0 },   // rest: flat heavy upper lid, outer corner up 12 deg
  soft: { lid: 0.75, tilt: 0, c: 0.04, dim: 0, wet: 0 },  // lid 25 % down, corner level
  wet: { lid: 0.75, tilt: 0, c: 0.04, dim: 0.2, wet: 1 }, // soft + a pale lower-lid arc
  half: { lid: 0.45, tilt: 4, c: 0.04, dim: 0.1, wet: 0 },
  shut: { lid: 0, tilt: 2, c: 0, dim: 0, wet: 0 },
};
const eyeOf = (e) => typeof e === "string" ? EYES[e === "sil" ? "glare" : e] ?? EYES.glare : Array.isArray(e) ? (() => { const a = eyeOf(e[0]), b = eyeOf(e[1]), o = {}; for (const key of ["lid", "tilt", "c", "dim", "wet"]) o[key] = lerp(a[key], b[key], e[2]); o.look = lerp(a.look ?? 0, b.look ?? 0, e[2]); return o; })() : { ...EYES.glare, ...(e ?? {}) };
export const MOUTHS = { shut: { jaw: 0, teeth: 0, corner: 0 }, scream: { jaw: 40, teeth: 1, corner: 0 }, cry: { jaw: 14, teeth: 0, corner: 1 } };
const mouthOf = (m) => typeof m === "string" ? MOUTHS[m] ?? MOUTHS.shut : Array.isArray(m) ? (() => { const a = mouthOf(m[0]), b = mouthOf(m[1]), o = {}; for (const key of ["jaw", "teeth", "corner"]) o[key] = lerp(a[key], b[key], m[2]); return o; })() : { ...MOUTHS.shut, ...(m ?? {}) };
export const EARS = { rest: [-0.45, 0.4, 0.8], back: [-0.96, 0.02, 0.26], fwd: [0.25, 0.72, 0.62], down: [-0.3, -0.3, 0.9], low: [0.3, 0.2, 0.93] };
const earOf = (e) => typeof e === "string" ? EARS[e] ?? EARS.rest : Array.isArray(e) && typeof e[0] !== "number" ? (() => { const a = earOf(e[0]), b = earOf(e[1]); return a.map((v, i) => lerp(v, b[i], e[2])); })() : e ?? EARS.rest;

// ---------- wings: by fan keys only (fold 0 .. spread 1, overshoot to 1.08) ----------
const WFOLD = { hum: -70, rad: 95, f: [-72, -82, -92, -102], phi: 30 }, WSPREAD = { hum: 40, rad: 18, f: [12, -14, -44, -80], phi: 8 };
function wingPts(W) {   // wing plane: p out from the root, q up
  const u = W.fan ?? 0, L = JD.wing, lift = W.lift ?? 0, bt = W.beat ?? 0, A = (a, b) => lerp(a, b, u) * D2R;
  const ah = A(WFOLD.hum, WSPREAD.hum) + (lift - 35 * bt) * D2R, ar = A(WFOLD.rad, WSPREAD.rad) + (lift * 0.6 - 25 * bt) * D2R;
  const el = [Math.cos(ah) * L.hum, Math.sin(ah) * L.hum], wr = [el[0] + Math.cos(ar) * L.rad, el[1] + Math.sin(ar) * L.rad];
  const tips = L.f.map((l, i) => { const a = A(WFOLD.f[i], WSPREAD.f[i]) + ((W.flex?.[i] ?? 0) - 30 * bt * (0.4 + 0.2 * i) + lift * 0.3 * u) * D2R; return [wr[0] + Math.cos(a) * l, wr[1] + Math.sin(a) * l]; });
  return { el, wr, tips, flank: [0.1 + 0.05 * u, -2.0 - 0.1 * u], phi: W.sweep ?? lerp(WFOLD.phi, WSPREAD.phi, ss(u)) };
}

// ---------- draw ----------
const SGN = { L: 1, R: -1 };
const rimOf = (r) => !r ? null : typeof r === "string" ? { col: COL[r] ?? r, side: r === "cold" ? -1 : 1 } : { side: 1, ...r, col: COL[r.col] ?? r.col ?? COL.fire };
export function draw(s = {}, at0 = {}, o = {}) {
  const at = { x: 0, y: 0, k: 100, ...(s.at ?? {}), ...at0 }, pose = s.pose ?? {}, st = { ...(s.st ?? {}), ...(o.st ?? {}) }, owner = o.owner ?? "devil";
  const yawD = ((((at.yaw ?? s.yaw ?? 90) + 180) % 360) + 360) % 360 - 180, yaw = yawD * D2R, sy = Math.sin(yaw), cy = Math.cos(yaw);
  const k = at.k * (at.s ?? s.s ?? 1), ox = at.x + (at.walk === false ? 0 : (s.walk ?? 0) * at.k * sy), oy = at.y;
  const P2 = (v) => [ox + k * (v[0] * sy + v[2] * cy), oy - k * v[1]], S2 = (p, z = 0) => P2([p[0], p[1], z]), cam = [cy, 0, -sy];
  const R = rig(pose), Lf = st.still ? { breath: 0, ear: null, finger: null, fork: 0, tail: 0, eye: 1 } : life(s.t ?? 0, st);
  const sil = st.sil ? (st.sil === true ? COL.dark : st.sil) : null, rim = sil ? null : rimOf(st.rim);
  const nearS = Math.abs(sy) < 0.05 ? "L" : sy > 0 ? "R" : "L", farS = nearS === "L" ? "R" : "L";
  const view = cy < -0.35 ? "back" : Math.abs(sy) < 0.35 ? "front" : "side", detail = !sil && k >= 28;
  const ring = (C, U, V, m = 12) => { const pts = []; for (let i = 0; i < m; i++) { const a = i / m * PI2, c = Math.cos(a), sn = Math.sin(a); pts.push(P2([C[0] + U[0] * c + V[0] * sn, C[1] + U[1] * c + V[1] * sn, C[2] + U[2] * c + V[2] * sn])); } return { c: P2(C), pts }; };
  const ringS = (c, u, rz, z = 0) => ring([c[0], c[1], z], [u[0], u[1], 0], [0, 0, rz]);
  const ls = rim?.side ?? 1, rimW = 0.035 * k, edgeW = Math.max(1, 0.022 * k);
  // one body part from its sections: [dark edge] + [rim] + base + [under shade]
  function part(secs, col, e = {}) {
    if (sil) return path(skin(secs), sil);
    const base = e.far ? mixc(COL[col], COL.dark, 0.42) : COL[col];
    let out = e.edge ? path(skin(secs, { grow: edgeW }), COL.dark) : "";
    if (rim && !e.noRim) out += path(skin(secs), e.far ? mixc(rim.col, base, 0.5) : rim.col) + path(skin(secs, { grow: -rimW / 2, px: [-ls * rimW / 2, rimW * 0.25] }), base);
    else out += path(skin(secs), base);
    if (e.shade && !e.far) out += path(skin(secs, { scale: 0.7, shift: [-ls * 0.14, 0.26] }), mixc(COL[col], COL.shade, e.shade));
    return out;
  }
  const pts = {}, Lr = {};

  // ---- trunk
  const br = 1 + 0.025 * Lf.breath, trunkSecs = [], surf = (sv, phi) => { const [ry, rz, off] = TRUNK(sv), T = R.tr(sv), c = Math.cos(phi), sn = Math.sin(phi); return { p: [T.p[0] - T.nd[0] * (off + ry * c), T.p[1] - T.nd[1] * (off + ry * c), rz * sn], nrm: unit([-T.nd[0] * c / ry, -T.nd[1] * c / ry, sn / rz]) }; };
  for (let i = 0; i <= 18; i++) { const sv = -0.13 + i * (1.35 / 18), [ry, rz, off] = TRUNK(sv), T = R.tr(sv), b = lerp(1, br, ramp(sv, 0.4, 0.8)); trunkSecs.push(ringS([T.p[0] - T.nd[0] * off * b, T.p[1] - T.nd[1] * off * b], mul(T.nd, ry * b), rz * b)); }
  Lr.trunk = part(trunkSecs, "hide", { shade: 0.75 });
  if (detail && k >= 60 && view !== "back") {   // chest + belly chevrons: 6 rows, 0.12 wide
    let d = "";
    for (let r = 0; r < 6; r++) for (const a0 of [-54, -18, 18, 54]) {
      const sv = 0.96 - r * 0.108, phi = (a0 + (r % 2 ? 18 : 0)) * D2R, [, rz] = TRUNK(sv), dl = 0.06 / rz, c = surf(sv - 0.02, phi);
      if (dot(c.nrm, cam) < 0.25) continue;
      d += "M" + pt(P2(surf(sv + 0.022, phi - dl).p)) + "L" + pt(P2(c.p)) + "L" + pt(P2(surf(sv + 0.022, phi + dl).p));
    }
    Lr.trunk += line(d, COL.shade, 0.024 * k, ' opacity="0.9"');
  }
  pts.hip = S2(R.hip); pts.chest = S2(R.tr(0.8).p); pts.shoulder = S2(R.tr(1).p);

  // ---- legs (goat: stifle forward, hock back)
  function leg(S) {
    const G = R.legs[S], z = G.z, far = S !== nearS && view !== "front", ps = (p) => P2([p[0], p[1], z]);
    const td = unit(sub(G.st, G.hip)), tn = [-td[1], td[0]];
    const secs = [[-0.12, 0.2, 0.15], [0.05, 0.27, 0.17], [0.4, 0.23, 0.15], [0.75, 0.15, 0.115], [1, 0.115, 0.1]].map(([u, ry, rz]) => ringS(add(G.hip, mul(sub(G.st, G.hip), u)), mul(tn, ry), rz, z));
    const sd = unit(sub(G.hk, G.st)), knob = add(G.hk, mul(sd, 0.11));
    const hf = hoofSvg(ps(G.g), view === "back" ? -sy : sy, G.ang, k, sil ?? COL.hoof, detail ? COL.shine : null, far);
    const chain = [[disc(ps(G.st), 0.108 * k), disc(ps(G.hk), 0.074 * k), disc(ps(knob), 0.045 * k)], [disc(ps(G.hk), 0.072 * k), disc(ps(G.ft), 0.062 * k)], [disc(ps(G.ft), 0.072 * k), disc(hf.top, 0.062 * k)]];
    const d = (gr) => skin(secs, gr) + chain.map((c) => skin(c, gr)).join("");
    let out;
    if (sil) out = path(d(), sil);
    else {
      const base = far ? mixc(COL.hide, COL.dark, 0.42) : COL.hide;
      out = (far ? "" : path(d({ grow: edgeW }), COL.dark)) + (rim ? path(d(), far ? mixc(rim.col, base, 0.5) : rim.col) + path(d({ grow: -rimW / 2, px: [-ls * rimW / 2, 0] }), base) : path(d(), base));
      if (detail && k >= 50) {   // fur ticks behind the hock and the fetlock
        const bk = view === "back" ? 1 : -1, tick = (p, a) => { const q = ps(p); return "M" + pt([q[0] + bk * sy * 0.05 * k, q[1] - 0.06 * k]) + "L" + pt([q[0] + bk * sy * (0.05 + 0.1 * a) * k, q[1] + 0.1 * k]) + "L" + pt([q[0] + bk * sy * 0.02 * k, q[1] + 0.07 * k]) + "Z"; };
        out += path(tick(knob, 1) + tick(G.ft, 1.2), base);
      }
    }
    out += hf.svg;
    if (!o.silent) logLeg({ owner: `${owner}.${S}`, fig: owner, kind: "goatLeg", hip: ps(G.hip), knee: ps(G.st), ankle: ps(G.hk), fetlock: ps(G.ft), heel: hf.heel, toe: hf.toe, k: 1, headH: k, fwd: [+sy.toFixed(3), 0],
      fore: Math.abs(sy) < 0.97 ? +Math.max(0.2, Math.abs(sy)).toFixed(3) : 1, planted: G.planted, pelvis: S2(R.hip), creature: true, stifle: +G.stifle.toFixed(1), hock: +G.hock.toFixed(1), folded: G.u > 1 });
    pts["hoof" + S] = ps(G.g); pts["fet" + S] = ps(G.ft); pts["hock" + S] = ps(G.hk); pts["stifle" + S] = ps(G.st);
    return out;
  }

  // ---- arms: shoulder -> elbow -> wrist (0.9 + 0.9, fixed), hand = palm + 3 claws + thumb
  function arm(S) {
    const sg = SGN[S], T = R.tr(0.97), sock = [T.p[0] - T.nd[0] * 0.1, T.p[1] - T.nd[1] * 0.1, sg * JD.sw], sp = pose["arm" + S] ?? {}, far = S !== nearS && view !== "front";
    const hp = handPose(sp.hand ?? "tuck"), name = typeof sp.hand === "string" ? sp.hand : sp.name ?? (Array.isArray(sp.hand) ? (sp.hand[2] < 0.5 ? sp.hand[0] : sp.hand[1]) : "tuck");
    const unproj = (q) => { const Y = (oy - q[1]) / k, h = (q[0] - ox) / k; if (Math.abs(sy) >= 0.5) { const Z = sock[2] + sg * (sp.out ?? 0.05); return [(h - Z * cy) / sy, Y, Z]; } const X = sock[0] + (sp.fwd ?? 0.6); return [X, Y, (h - X * sy) / (Math.abs(cy) < 0.2 ? 0.2 : cy)]; };
    let W = sp.hh ?? (sp.wrist ? unproj(sp.wrist) : sp.tip ? null : (() => { const q = sp.o ?? [0.04, -0.5, 0.52]; return [sock[0] - T.nd[0] * q[2] + T.a[0] * q[1], sock[1] - T.nd[1] * q[2] + T.a[1] * q[1], sock[2] + sg * q[0]]; })());
    const sock2 = P2(sock), handSc = far ? 0.92 : 1;
    const curlSide = (dir) => { const gx = view === "front" ? Math.sign(S2(R.tr(1).p)[0] - sock2[0]) * 0.6 : -Math.sign(sy) * (view === "back" ? -0.6 : 0.6), c = sp.curl ?? (-Math.sin(dir) * gx + Math.cos(dir) >= 0 ? 1 : -1); return c; };
    if (sp.tip) {   // the claw tip ON a screen point: the wrist sits one hand behind it along the arm
      const dir0 = (sp.dir != null ? sp.dir * D2R : Math.atan2(sp.tip[1] - sock2[1], sp.tip[0] - sock2[0])), c0 = curlSide(dir0), H0 = handSvg([0, 0], dir0, k, hp, c0, "#000", null, handSc), tp = name === "tick" ? H0.tips[0] : H0.tip;
      W = unproj([sp.tip[0] - tp[0], sp.tip[1] - tp[1]]);
    }
    let dv = sub(W, sock), d = len(dv); const maxD = (JD.ua + JD.fa) * 0.96, short = d > maxD + 0.02;
    if (d > maxD) { W = add(sock, mul(dv, maxD / d)); d = maxD; } else if (d < 0.35) { W = add(sock, mul(d < 1e-6 ? [0, -1, 0] : dv, 0.35 / (d || 1))); d = 0.35; }
    const dr = unit(sub(W, sock)), pole = sp.pole ?? [T.nd[0] * 0.8 - T.a[0] * 0.6, T.nd[1] * 0.8 - T.a[1] * 0.6, sg * 0.35], pp = sub(pole, mul(dr, dot(pole, dr))), el = add(add(sock, mul(dr, d / 2)), mul(unit(pp), Math.sqrt(Math.max(0, JD.ua * JD.ua - d * d / 4))));
    const el2 = P2(el), w2 = P2(W), fd = unit(sub(w2, el2).concat([0])).slice(0, 2), fdA = Math.atan2(fd[1], fd[0]);
    // the hand points along the forearm; `tuck` lets it hang (never more than 60 deg off the forearm)
    let dir = sp.dir != null ? sp.dir * D2R : name === "tuck" ? Math.atan2(fd[1] * 0.5 + 0.8, fd[0] * 0.5) : fdA, dd = Math.atan2(Math.sin(dir - fdA), Math.cos(dir - fdA));
    dir = fdA + clamp(dd, -60 * D2R, 60 * D2R);
    const c = curlSide(dir), base = sil ?? (far ? mixc(COL.hide, COL.dark, 0.42) : COL.hide), H = handSvg(w2, dir, k, hp, c, base, sil ? null : COL.dark, handSc);
    const secs = [disc(sock2, 0.088 * k), disc(el2, 0.064 * k), disc(w2, 0.05 * k)];
    let out = sil ? path(skin(secs), sil) : (far ? "" : path(skin(secs, { grow: edgeW }), COL.dark)) + (rim ? path(skin(secs), far ? mixc(rim.col, base, 0.5) : rim.col) + path(skin(secs, { grow: -rimW / 2, px: [-ls * rimW / 2, 0] }), base) : path(skin(secs), base));
    out += H.svg;
    if (!o.silent) {
      logArm({ owner: `${owner}.${S}`, shoulder: sock2, elbow: el2, wrist: w2, k: 1, headH: k, headW: 0.62 * k, handLen: JD.hand * k * handSc, sleeveW: 0.18 * k, cuff: w2, glove: w2, midX: S2(R.tr(0.9).p)[0], side: view !== "front" && view !== "back" || Math.abs(sy) >= 0.3,
        creature: true, fore: +Math.min(1, (Math.hypot(el2[0] - sock2[0], el2[1] - sock2[1]) + Math.hypot(w2[0] - el2[0], w2[1] - el2[1])) / (1.8 * k)).toFixed(3) > 0.97 ? 1 : +((Math.hypot(el2[0] - sock2[0], el2[1] - sock2[1]) + Math.hypot(w2[0] - el2[0], w2[1] - el2[1])) / (1.8 * k)).toFixed(3), holding: !!sp.holds });
      logHand({ owner: `${owner}.${S}`, wrist: w2, tip: name === "tick" ? H.tips[0] : H.tip, grip: H.grip, pose: name, headH: k, big: true, holds: sp.holds, reach: sp.reach, touch: sp.touch });
    }
    pts["hand" + S] = { wrist: w2, elbow: el2, tip: name === "tick" ? H.tips[0] : H.tip, tips: H.tips, thumb: H.thumb, short, dir: dir / D2R };
    return out;
  }

  // ---- wings (fan keys; the wing plane turns broadside to the lens as it spreads: wing.turn 0 = true to the body .. 1)
  function wing(S) {
    const sg = SGN[S], W = { ...(pose.wing ?? {}), ...(pose["wing" + S] ?? {}) }, far = S !== nearS;
    if (Lf.finger && Lf.finger.side === S) { W.flex = [...(W.flex ?? [0, 0, 0, 0])]; W.flex[Lf.finger.i] = (W.flex[Lf.finger.i] ?? 0) + Lf.finger.a; }
    W.lift = (W.lift ?? 0) + 1.1 * Lf.breath;
    const G = wingPts(W), u = ss(W.fan ?? 0), bs = cy >= -1e-9 ? 0 : yawD >= 0 ? 180 : -180, turn = W.turn ?? 0.8 * u;
    const psi = (bs + (yawD - bs) * (1 - turn)) * D2R, phi = G.phi * D2R, fx = -Math.sin(phi) * Math.sin(psi) + sg * Math.cos(phi) * Math.cos(psi);
    const T = R.tr(0.9), r2 = P2([T.p[0] + T.nd[0] * 0.3, T.p[1] + T.nd[1] * 0.3, sg * 0.22]), tau = (W.tilt ?? (R.lean - 15) * (1 - 0.7 * u)) * D2R * sy, ct = Math.cos(tau), sn = Math.sin(tau);
    const w2 = (p) => { const dx = k * fx * p[0], dy = -k * p[1]; return [r2[0] + dx * ct - dy * sn, r2[1] + dx * sn + dy * ct]; };
    const el = w2(G.el), wr = w2(G.wr), tips = G.tips.map(w2), fl = w2(G.flank), col = sil ?? (far ? COL.memS : COL.mem);
    const edge = (a, b, tears) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.25 * k) return "L" + pt(b);
      let nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; const m0 = mix2(a, b, 0.5); if ((wr[0] - m0[0]) * nx + (wr[1] - m0[1]) * ny < 0) { nx = -nx; ny = -ny; }
      const dp = Math.min(0.24 * k, L / 5 * 0.55); let d = "";
      for (let j = 0; j < 5; j++) {
        const p1 = mix2(a, b, (j + 1) / 5), m = mix2(a, b, (j + 0.5) / 5); d += "Q" + pt([m[0] + nx * dp, m[1] + ny * dp]) + " " + pt(p1);
        if (tears?.[j] && j < 4) { const tl = tears[j] * k * Math.min(1, L / (2.2 * k)), p2 = mix2(a, b, (j + 1.16) / 5); d += "L" + pt([p1[0] + nx * tl + (b[0] - a[0]) / L * 0.05 * k, p1[1] + ny * tl + (b[1] - a[1]) / L * 0.05 * k]) + "L" + pt(p2); }
      }
      return d;
    };
    const TEAR = sg > 0 ? [{ 1: 0.3 }, { 3: 0.4 }, null, { 2: 0.22 }] : [{ 2: 0.36 }, null, { 1: 0.3 }, { 3: 0.2 }];
    let mem = "M" + pt(wr) + "L" + pt(tips[0]) + edge(tips[0], tips[1], TEAR[0]) + "ZM" + pt(wr) + "L" + pt(tips[1]) + edge(tips[1], tips[2], TEAR[1]) + "ZM" + pt(wr) + "L" + pt(tips[2]) + edge(tips[2], tips[3], TEAR[2]) + "Z";
    mem += "M" + pt(r2) + "L" + pt(el) + "L" + pt(wr) + "L" + pt(tips[3]) + edge(tips[3], fl, TEAR[3]) + "ZM" + pt(r2) + "Q" + pt(mix2(mix2(r2, wr, 0.5), el, 0.55)) + " " + pt(wr) + "L" + pt(el) + "Z";
    let out = path(mem, col), bones = "";
    const bone = (a, b, ra, rb, bow = 0) => { const m = mix2(a, b, 0.5), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return skin([disc(a, ra * k, 8), disc([m[0] - (b[1] - a[1]) / L * bow * k, m[1] + (b[0] - a[0]) / L * bow * k], (ra + rb) / 2 * k, 8), disc(b, rb * k, 6)]); };
    tips.forEach((tp, i) => { bones += bone(wr, tp, 0.036, 0.012, 0.05 * u * Math.sign(fx || 1) * (i < 2 ? -1 : 1)); });
    bones += bone(r2, el, 0.055, 0.045) + bone(el, wr, 0.045, 0.04) + skin([disc(wr, 0.052 * k, 8)]);
    const ra = Math.atan2(wr[1] - el[1], wr[0] - el[0]), hook = clawD(wr, ra - Math.sign(fx || 1) * 1.1, JD.wing.hook * k, 0.034 * k, 0.9, Math.sign(fx || 1));
    if (sil) out += path(bones + hook.d, sil);
    else {
      if (detail && k >= 40) {   // 3 branch veins a panel
        let v = ""; const hems = [[tips[0], tips[1]], [tips[1], tips[2]], [tips[2], tips[3]], [tips[3], fl]];
        hems.forEach(([a, b], i) => { for (let j = 0; j < 3; j++) { const f0 = 0.34 + 0.2 * j, p0 = mix2(wr, a, f0), p1 = mix2(p0, mix2(a, b, 0.3 + 0.22 * j), 0.62), c = mix2(p0, mix2(wr, b, f0 + 0.1), 0.35); v += "M" + pt(p0) + "Q" + pt(c) + " " + pt(p1); } });
        out += line(v, far ? COL.dark : COL.shade, 0.02 * k, ` opacity="${n(0.35 + 0.5 * u)}"`);
      }
      const bc = far ? COL.dark : COL.shade;
      out += path(bones + hook.d, bc) + (rim ? line("M" + pt(r2) + "L" + pt(el) + "L" + pt(wr) + "L" + pt(tips[0]), rim.col, 0.02 * k, ' opacity="0.8"') : far ? "" : line("M" + pt(el) + "L" + pt(wr) + "L" + pt(tips[0]), mixc(COL.mane, "#8a7a9a", 0.4), 0.014 * k, ' opacity="0.7"'));
    }
    if (o.keepOut?.length && !far) { const id = (o.id ?? "jd") + "ko" + S; out = `<clipPath id="${id}"><path clip-rule="evenodd" d="M-9999,-9999H19999V19999H-9999Z${o.keepOut.map((c) => poly(disc([c.x ?? c[0], c.y ?? c[1]], c.r ?? 0.6 * at.k, 16).pts)).join("")}"/></clipPath><g clip-path="url(#${id})">${out}</g>`; }
    pts["wing" + S] = { root: r2, elbow: el, wrist: wr, tips, hem: tips.reduce((a, p) => Math.max(a, p[1]), -1e9) };
    return out;
  }

  // ---- tail: 4.5 long, forked (two bare prongs 0.22, 0.2 apart)
  function tail() {
    const T = R.tr(-0.1), b = add(T.p, mul(T.nd, 0.2)), tl = pose.tail ?? {}, N = 18, wv = tl.wave ?? 1; let P = [S2(b)];
    if (tl.to) {   // the fork root ON a screen point: one smooth curve of the tail's length (short when the point is out of reach)
      const p0 = P[0], Lk = JD.tail * k * 0.97; let p3 = tl.to; const ch = Math.hypot(p3[0] - p0[0], p3[1] - p0[1]); if (ch > Lk) p3 = mix2(p0, p3, Lk / ch);
      const cl = Math.hypot(p3[0] - p0[0], p3[1] - p0[1]) || 1, nx = -(p3[1] - p0[1]) / cl * (tl.bow ?? 1), ny = (p3[0] - p0[0]) / cl * (tl.bow ?? 1);
      const curve = (bg) => { const c1 = [p0[0] + (p3[0] - p0[0]) * 0.3 + nx * bg, p0[1] + (p3[1] - p0[1]) * 0.3 + ny * bg + bg * 0.3], c2 = [p0[0] + (p3[0] - p0[0]) * 0.75 + nx * bg, p0[1] + (p3[1] - p0[1]) * 0.75 + ny * bg + bg * 0.3], out = []; for (let i = 0; i <= N; i++) { const u = i / N, v = 1 - u; out.push([v * v * v * p0[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * p3[1]]); } return out; };
      const lenOf = (Q) => Q.reduce((a, p, i) => i ? a + Math.hypot(p[0] - Q[i - 1][0], p[1] - Q[i - 1][1]) : 0, 0);
      let lo = 0, hi = 4 * k; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (lenOf(curve(m)) < Lk) lo = m; else hi = m; }
      P = curve(lo);
    } else {
      let q = [b[0], b[1], 0];
      for (let i = 1; i <= N; i++) { const u = (i - 0.5) / N, th = (75 - (tl.lift ?? 0) - 135 * (tl.curl ?? 1) * ss((u - 0.3) / 0.7) + 6 * wv * Math.sin(Lf.tail - u * 5) * u) * D2R; q = [q[0] - Math.cos(th) * JD.tail / N, q[1] - Math.sin(th) * JD.tail / N, (tl.side ?? 0) * Math.sin(u * Math.PI / 2)]; P.push(P2(q)); }
    }
    const secs = P.map((p, i) => disc(p, lerp(0.052, 0.02, i / N) * k, 8)), e = P[N], e0 = P[N - 2], ea = Math.atan2(e[1] - e0[1], e[0] - e0[0]), tw = (Lf.fork + (tl.twitch ?? 0)) * D2R;
    const pr = [-1, 1].map((sg) => { const a = ea + sg * 27 * D2R + tw * (sg > 0 ? 1 : 0.4), tip = [e[0] + Math.cos(a) * 0.22 * k, e[1] + Math.sin(a) * 0.22 * k]; return { tip, d: skin([disc(e, 0.02 * k, 6), disc(mix2(e, tip, 0.55), 0.016 * k, 6), disc(tip, 0.006 * k, 5)]) }; });
    const d = (g) => skin(secs, g) + (g ? "" : pr[0].d + pr[1].d), base = sil ?? COL.hide;
    pts.fork = e; pts.forkTips = [pr[0].tip, pr[1].tip]; pts.tailBase = P[0];
    return (sil ? "" : path(d({ grow: edgeW * 0.8 }), COL.dark)) + path(d(), base) + (rim && detail ? line("M" + P.filter((_, i) => i % 3 === 0).map(pt).join("L"), rim.col, 0.016 * k, ' opacity="0.6"') : "");
  }

  // ---- neck + mane
  const neckSecs = R.neck.map((N) => { const [ry, rz, off] = NECK(N.u); return ringS([N.p[0] - N.nd[0] * off, N.p[1] - N.nd[1] * off], mul(N.nd, ry), rz); });
  Lr.neck = part(neckSecs, "hide", { shade: 0.6, edge: view !== "back" });
  {
    const lag = st.lag ?? [0, 0]; let m = "", fl = "";
    for (let i = 10; i >= 0; i--) {
      const alt = i % 2 ? 1 : -1, w = (0.22 + 0.12 * hash(i, 11)) * 1.25, ln = w * 1.75;
      let b3, d3;
      if (i === 0) { b3 = R.hl(-0.14, 0.2, 0); d3 = unit(add(mul(R.ax, -0.8), mul(R.dv, 0.45))); }
      else { const N = R.neck[Math.round((1 - (i - 1) / 9) * 10)], [ry, rz] = NECK(N.u); b3 = [N.p[0] + N.nd[0] * ry * 0.8, N.p[1] + N.nd[1] * ry * 0.8, alt * rz * 0.75]; d3 = unit([N.nd[0] * 0.75 - N.a[0] * 0.65, N.nd[1] * 0.75 - N.a[1] * 0.65, alt * 0.5]); }
      const b = P2(b3), t0 = P2(add(b3, mul(d3, ln))), tp = [t0[0] + lag[0] * k * (0.35 + 0.06 * i), t0[1] + lag[1] * k * (0.35 + 0.06 * i) + 0.02 * k * Lf.breath];
      const L = Math.hypot(tp[0] - b[0], tp[1] - b[1]) || 1, px = -(tp[1] - b[1]) / L * w * k, py = (tp[0] - b[0]) / L * w * k, q = (f, sd) => [b[0] + (tp[0] - b[0]) * f + px * sd, b[1] + (tp[1] - b[1]) * f + py * sd];
      m += path("M" + pt(q(0, -0.5)) + "Q" + pt(q(0.5, -0.8)) + " " + pt(tp) + "Q" + pt(q(0.55, 0.6)) + " " + pt(q(0, 0.5)) + "Z", sil ?? (i % 2 ? COL.mane : mixc(COL.mane, COL.shade, 0.45)));
      if (st.flecks && !sil && i % 2 === 1 && k >= 40) { const c = q(0.55, -0.05), r = 0.035 * k * (0.8 + 0.4 * hash(Math.floor((s.t ?? 0) * 7) + i, 12)); fl += path("M" + pt([c[0], c[1] - r * 1.5]) + "L" + pt([c[0] + r, c[1]]) + "L" + pt([c[0], c[1] + r * 1.5]) + "L" + pt([c[0] - r, c[1]]) + "Z", COL.fleck); }
    }
    Lr.mane = m + fl;
  }

  // ---- head: skull + jaw (lofts), mouth, teeth, eyes, nostril, horns, ears
  const M = mouthOf(st.mouth), jawA = (M.jaw + (pose.jaw ?? 0)) * D2R, E = eyeOf(st.eye), earV = earOf(st.ears);
  const hl = R.hl, jl = (x, y) => { const dx = x - JAWPIV[0], dy = y - JAWPIV[1], c = Math.cos(jawA), sn = Math.sin(jawA); return [JAWPIV[0] + dx * c + dy * sn, JAWPIV[1] - dx * sn + dy * c]; };
  const jUp = add(mul(R.ax, Math.sin(jawA)), mul(R.dv, Math.cos(jawA)));
  const skullSecs = [], jawSecs = [];
  for (let i = 0; i <= 14; i++) { const x = -0.2 + i * (1.9 / 14), [yc, ry, rz] = SKULL(x); skullSecs.push(ring(hl(x, yc), mul(R.dv, ry), mul(R.lt, rz))); }
  for (let i = 0; i <= 9; i++) { const x = 0.12 + i * (1.48 / 9), [yc, ry, rz] = JAW(x), q = jl(x, yc); jawSecs.push(ring(hl(q[0], q[1]), mul(jUp, ry), mul(R.lt, rz))); }
  const sideVis = (sg) => dot(mul(R.lt, sg), cam);
  function eye(sg) {
    const A = hl(0.42, 0.165, sg * 0.235), vis = dot(unit(add(mul(R.dv, 0.42), mul(R.lt, sg * 0.9))), cam);
    if (vis < -0.3 || (sil && !st.silEyes)) return "";
    const c = P2(A), tl = E.tilt * D2R, e3 = unit(add(add(mul(R.ax, -Math.cos(tl)), mul(R.dv, Math.sin(tl))), mul(R.lt, sg * 0.75))), q = P2(add(A, e3)), pl = Math.hypot(q[0] - c[0], q[1] - c[1]) / k;
    const uu = [(q[0] - c[0]) / (pl * k || 1), (q[1] - c[1]) / (pl * k || 1)], dq = P2(add(A, R.dv)); let vv = [-uu[1], uu[0]]; if ((dq[0] - c[0]) * vv[0] + (dq[1] - c[1]) * vv[1] < 0) vv = [-vv[0], -vv[1]];
    const Lh = JD.eyeW * k * (vis > 0.35 ? 1 : clamp(pl * 1.2, 0.5, 1)) * (st.eyeScale ?? 1), hu = lerp(-0.12, 0.06, E.lid) * k, hlo = 0.12 * k;
    const at2 = (a, b) => [c[0] + uu[0] * a + vv[0] * b, c[1] + uu[1] * a + vv[1] * b], I = at2(-Lh / 2, 0), O = at2(Lh / 2, 0), lower = "Q" + pt(at2(0.04 * Lh, -hlo)) + " " + pt(I);
    if (E.lid < 0.08) return line("M" + pt(O) + "Q" + pt(at2(0.04 * Lh, -hlo * 0.55)) + " " + pt(I), COL.dark, 0.022 * k);
    const d = "M" + pt(I) + "Q" + pt(at2(-0.05 * Lh, hu)) + " " + pt(O) + lower + "Z", ember = mixc(COL.eye, COL.hide, E.dim * 0.5);
    let out = line(d, COL.dark, 0.03 * k) + path(d, ember);
    const open = (hu + hlo) / 2, cr = Math.min(E.c / 2 * k * Lf.eye * (1 - E.dim), open * 0.42);
    if (cr > 0.4) { const cc = at2((E.look ?? 0) * k * (sg * cy >= 0 ? 1 : 1), (hu - hlo) / 4); out += `<circle cx="${n(cc[0])}" cy="${n(cc[1])}" r="${cr.toFixed(2)}" fill="${COL.eyeC}"/>`; }
    if (E.wet > 0.05) out += line("M" + pt(at2(Lh * 0.42, -hlo * 0.16)) + "Q" + pt(at2(0.04 * Lh, -hlo * 1.12)) + " " + pt(at2(-Lh * 0.42, -hlo * 0.12)), COL.wet, 0.03 * k, ` opacity="${n(E.wet)}"`);
    if (sg === SGN[nearS] || !pts.eye) pts.eye = c; pts["eye" + (sg > 0 ? "L" : "R")] = c;
    return out;
  }
  function horn(sg) {
    let q = hl(0.0, 0.3, sg * 0.13), d = unit(add(add(mul(R.ax, -0.35), mul(R.dv, 0.9)), mul(R.lt, sg * 0.18))); const C = [P2(q)], bend = add(add(mul(R.ax, -0.24), mul(R.lt, sg * 0.1)), mul(R.dv, -0.08));
    for (let i = 0; i < 6; i++) { q = add(q, mul(d, 0.1)); d = unit(add(d, bend)); C.push(P2(q)); }
    const secs = C.map((p, i) => disc(p, lerp(0.07, 0.012, i / 6) * k, 8)); let out = sil ? path(skin(secs), sil) : path(skin(secs, { grow: edgeW * 0.8 }), COL.dark) + path(skin(secs), COL.horn), b = "";
    for (let i = 1; i <= 5; i++) { const p = mix2(C[i - 1], C[i], 0.6), a = Math.atan2(C[i][1] - C[i - 1][1], C[i][0] - C[i - 1][0]) + Math.PI / 2, r = lerp(0.07, 0.012, (i - 0.4) / 6) * k; b += "M" + pt([p[0] - Math.cos(a) * r, p[1] - Math.sin(a) * r]) + "L" + pt([p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r]); }
    if (sil) { if (st.silEyes) out += line("M" + C.map(pt).join("L"), COL.horn, 0.02 * k, ' opacity="0.75"'); } else if (k >= 30) out += line(b, COL.band, 0.03 * k);
    (pts.hornTips ??= []).push(C[6]); return out;
  }
  function ear(sg, S) {
    let v = earV; const fk = Lf.ear && Lf.ear.side === S ? Lf.ear.a * D2R : 0;
    const d3 = unit(add(add(mul(R.ax, v[0] - fk * 0.6), mul(R.dv, v[1] + fk)), mul(R.lt, sg * v[2]))), b3 = hl(0.1, 0.17, sg * 0.21), b = P2(b3), t0 = P2(add(b3, mul(d3, 0.7)));
    let L = Math.hypot(t0[0] - b[0], t0[1] - b[1]); const tp = L < 0.3 * k ? [b[0] + (L > 1 ? (t0[0] - b[0]) / L : sg * cy) * 0.3 * k, b[1] + (L > 1 ? (t0[1] - b[1]) / L : -0.5) * 0.3 * k] : t0; L = Math.max(L, 0.3 * k);
    const px = -(tp[1] - b[1]) / L * 0.115 * k, py = (tp[0] - b[0]) / L * 0.115 * k, q = (f, sd) => [b[0] + (tp[0] - b[0]) * f + px * sd, b[1] + (tp[1] - b[1]) * f + py * sd];
    const d = "M" + pt(q(0, -0.6)) + "Q" + pt(q(0.4, -1.5)) + " " + pt(tp) + "Q" + pt(q(0.45, 1.5)) + " " + pt(q(0, 0.6)) + "Z";
    (pts.earTips ??= []).push(tp);
    return sil ? path(d, sil) : line(d, COL.dark, edgeW * 1.4) + path(d, COL.hide) + path("M" + pt(q(0.12, -0.2)) + "Q" + pt(q(0.45, -0.7)) + " " + pt(q(0.82, 0)) + "Q" + pt(q(0.45, 0.6)) + " " + pt(q(0.12, 0.2)) + "Z", COL.shade);
  }
  {
    const nS = SGN[nearS], fS = -nS; let h = "";
    h += ear(fS, farS) + horn(fS);
    if (jawA > 0.05) {   // open mouth: the dark inside, then ONE upper row of 14 teeth
      const q = []; for (let i = 0; i <= 6; i++) { const x = lerp(MOUTH0 - 0.22, 1.58, i / 6), [yc, ry, rz] = SKULL(x), [jc, jr] = JAW(Math.min(x, 1.6)), lo = jl(x, jc + jr * 0.6), z = rz * 0.8; q.push({ pts: [P2(hl(x, yc - ry * 0.8, z)), P2(hl(x, yc - ry * 0.8, -z)), P2(hl(lo[0], lo[1], z)), P2(hl(lo[0], lo[1], -z))], c: [0, 0], r: 1 }); }
      h += path(skin(q), sil ?? COL.mouth);
    }
    const jawSvg = part(jawSecs, "hide", { edge: true, shade: 0.5, noRim: true });
    let teeth = "";
    if (jawA > 0.05 && M.teeth > 0.3 && !sil) for (const sg of [fS, nS]) {
      if (sideVis(sg) < -0.25) continue;
      for (let i = 0; i < 14; i++) { const x0 = lerp(MOUTH0 + 0.02, 1.62, i / 14), x1 = lerp(MOUTH0 + 0.02, 1.62, (i + 1) / 14), xm = (x0 + x1) / 2, e = (x) => { const [yc, ry, rz] = SKULL(x); return [yc - ry * 0.93, rz * 0.82]; }, a = e(x0), b = e(x1), m = e(xm), hgt = JD.tooth * (i > 10 ? 1.25 : 1) * M.teeth;
        teeth += "M" + pt(P2(hl(x0, a[0], sg * a[1]))) + "L" + pt(P2(hl(xm, m[0] - hgt, sg * m[1]))) + "L" + pt(P2(hl(x1, b[0], sg * b[1]))) + "Z"; }
    }
    h += jawSvg + path(teeth, COL.tooth) + part(skullSecs, "hide", { edge: true, shade: 0.55 });
    if (detail) for (const sg of [fS, nS]) {
      const sv = sideVis(sg); if (sv < 0.05 && !(view !== "side" && sv > -0.35)) continue;
      // mouth line (lipless, 0.9 from the tip) and the nostril comma (flares 30 % on the breath / wide in a scream)
      const cx = M.corner * 0.07, y0 = (x) => { const [yc, ry] = SKULL(x); return yc - ry * 0.86; }, zz = (x) => SKULL(x)[2] * 0.86 * sg;
      if (jawA < 0.06) h += line("M" + pt(P2(hl(MOUTH0 - cx, y0(MOUTH0) - cx * 1.2 + 0.02, zz(MOUTH0)))) + "Q" + pt(P2(hl(1.25, y0(1.25) + 0.035, zz(1.25)))) + " " + pt(P2(hl(1.66, y0(1.62) + 0.03, zz(1.66) * 0.8))), COL.dark, 0.022 * k);
      else if (M.corner > 0.3) h += line("M" + pt(P2(hl(MOUTH0 + 0.02, y0(MOUTH0), zz(MOUTH0)))) + "L" + pt(P2(hl(MOUTH0 - 0.09 * M.corner, y0(MOUTH0) - 0.12 * M.corner, zz(MOUTH0)))), COL.dark, 0.024 * k);
      const fl = 1 + 0.3 * Lf.breath + (M.teeth > 0.5 ? 0.5 : 0), nz = (a, b) => P2(hl(1.57 + a * fl, 0.03 + b * fl, zz(1.5) * 0.92));
      h += line("M" + pt(nz(-0.035, 0.045)) + "Q" + pt(nz(0.05, 0.04)) + " " + pt(nz(0.035, -0.02)) + "Q" + pt(nz(0, -0.05)) + " " + pt(nz(-0.02, -0.01)), COL.dark, 0.028 * k);
    }
    h += eye(fS) + eye(nS);
    if (st.drop != null && !sil) { const u = clamp(st.drop, 0, 1), p = P2(hl(0.5 + 0.5 * u, 0.02 - 0.1 * u, SGN[nearS] * SKULL(0.5 + 0.5 * u)[2] * 0.9)); h += `<ellipse cx="${n(p[0])}" cy="${n(p[1])}" rx="${n(0.022 * k)}" ry="${n(0.034 * k)}" fill="${COL.wet}" opacity="0.9"/>`; }
    h += horn(nS) + ear(nS, nearS);
    Lr.head = h;
  }
  pts.muzzle = P2(hl(MUZ, -0.03)); pts.nose = P2(hl(1.62, 0.1)); pts.poll = P2(hl(-0.12, 0.3)); pts.atlas = S2(R.atlas); pts.chin = P2(hl(...jl(1.55, -0.24))); pts.brow = P2(hl(0.6, 0.3)); pts.headC = P2(hl(0.75, -0.05));
  pts.mouth = P2(hl(1.3, -0.25)); pts.headDir = (() => { const a = P2(hl(0, 0)), b = P2(hl(1, 0)); return Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R; })();

  Lr.farLeg = leg(farS); Lr.nearLeg = leg(nearS); Lr.farArm = arm(farS); Lr.nearArm = arm(nearS); Lr.tail = tail(); Lr.farWing = wing(farS); Lr.nearWing = wing(nearS);
  const hide = new Set(o.hide ?? s.hide ?? []), g = (name) => hide.has(name) ? "" : Lr[name];
  let back, front;
  if (view === "back") { back = ["farArm", "nearArm", "head", "neck", "farLeg", "trunk", "nearLeg", "mane", "tail", "farWing"].map(g).join(""); front = g("nearWing"); }
  else if (view === "front") { back = ["farWing", "nearWing", "tail", "trunk", "farLeg", "nearLeg", "mane", "neck", "farArm", "nearArm", "head"].map(g).join(""); front = ""; }
  else { back = ["farWing", "tail", "farLeg", "farArm", "trunk", "nearLeg", "mane", "neck", "head", "nearArm"].map(g).join(""); front = g("nearWing"); }
  if (!o.silent && !hide.has("head")) {
    const up = unit(add(mul(R.dv, Math.cos(35 * D2R)), mul(R.ax, -Math.sin(35 * D2R)))), a = P2(hl(0, 0)), b = P2(add(hl(0, 0), up));
    logHead({ owner, head: pts.headC, rot: +(Math.atan2(b[0] - a[0], -(b[1] - a[1])) / D2R).toFixed(1), headH: JD.head * k, headW: JD.headD * k, jaw: pts.atlas, neckTop: pts.atlas, neckBase: S2(R.neck[0].p), k: 1, view: view === "back" ? "back" : view === "front" ? "front" : "side", hidden: true });
  }
  const wrap = (x) => x ? `<g class="jersey-devil">${x}</g>` : "";
  return { back: wrap(back), front: wrap(front), svg: wrap(back + front), layers: Lr, pts, k, yaw: yawD, near: nearS, view, origin: [ox, oy] };
}
// where a named point (D.pts key: "muzzle", "poll", "hoofL", "fork", "eye", ...) lands for state s at `at`, without logging; and the `at` that puts it ON a screen point
export const pointAt = (s, at, name = "muzzle") => { const p = draw(s, at, { silent: true }).pts[name]; return p?.tip ?? p; };
export const atFor = (s, at, name, target) => { const p = pointAt(s, at, name); return { ...at, x: (at.x ?? 0) + target[0] - p[0], y: (at.y ?? 0) + target[1] - p[1] }; };
