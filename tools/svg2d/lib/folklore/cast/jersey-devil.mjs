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
