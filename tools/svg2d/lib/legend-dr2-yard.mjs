// Wake the dead: THE CHURCHYARD BY THE SEA (shots 1, 3, 16-23, 27-31). S1 (Opus 5.6), 24 Dec 2026. The one real place of DP.YARD, drawn from the world for any camera near DP.CAM ROW WALL LONGROW CHURCH END PIT GROUND.
// ============================== USAGE ==============================
//   import * as Y from "./legend-dr2-yard.mjs";   per frame: DR.resetIds(); DR.mood("sea") FIRST; const cam = DP.cam("ROW", { dz: .3 }), S = Y.yard(cam, t, o);
//   DRAW ORDER   S.back -> [whoever is still BEHIND the wall: climbing drowned] -> S.mid -> [everybody in the yard] -> S.front -> S.light -> grade, vignette, grain (board).
//                back = sky, hills, sea, beach | mid = the wall, the snow, church, birches, graves, crosses | front = crosses nearer than cam.near metres (ROW, WALL: they stand before the people) + near snowflakes | light = moon / sea / morning light (screen blend)
//                Hands and claws that lie ON the wall go after mid. A hole in the ground covers feet: draw the figure (cut with a clipPath of Y.above(cam, i, u) while it is still partly under the snow), then Y.lip(cam, i, u) over it.
//   o (all optional)
//     graves   0 (closed snow mounds, default) | 0..1 | (i) => 0..1 per grave i = 1..12: snow cracks (.0-.3), breaks and tilts, earth, black gap (1 = a whole open grave)
//     lids     true | (i) => true / false: the dark lid lies on grave i (27-31). bare: (i) => true = no snow mound under it yet
//     pit      0..1   the thirteenth grave in the free place (default 0 = smooth snow). hammer: false hides the hammer on its edge
//     kelpOn 0..1 kelp scraps + broken boards (default 1 in "morn", else 0) | waterOver 0..1 black sheet over the wall and into the yard (1 = 4.5 m; let it run up and back) | snow 0..1 falling snow (default .5 at night, 0 in the morning) | seaGlow 0..1 the drowned's light behind the wall (16, 17, 19)
//     near     m      overrides cam.near (crosses nearer than this go to front); cam.cut = crosses nearer than this are left out (ROW 2.2 m: cross 11 would fill the lens; keep dz within +-0.7).   skip: faceBoxes for the flakes.   mist 0..1 breath of mist on the sea (morning 1)
//     skipFree true   leaves the hollow frame of the free place away (plain snow)
//   S.at(name) -> { x, y, m, Z } on the screen; m = px per metre there.   S.at([x, y, z]) = any world point.   S.at("?") lists the names.
//     cross1..12 (foot) crossTop1..12 crossArm1..12 (the middle) | grave1..12 (middle of the grave; .q = its four corners head-left, foot-left, foot-right, head-right) | lid1..12 (middle of the lying lid, top side; .q, .rot degrees)
//     free (.q) pit (.q) hammer heap | wall (top of the wall at the middle of the picture) wallL wallR (top at the picture's edges) wallFoot | screen (.q = TL TR BR BL of the calm part of the white wall for the shadows: clip to it) | lean13 (where the yellow lid leans at the wall, foot) | bell door moon sea
//   Y.wallTop(cam, x) -> the point on the wall's snow at world x.   Y.lip(cam, i, u) the near snow edge of grave i (over a figure that rises).   Y.above(cam, i, u) -> path d of the space above that edge.   Y.crack(cam, x, z, r = .16, u) a small break in the snow anywhere (after mid): the fingers at his boots.   Y.pitLip(cam) the same for the thirteenth.   Y.shadowUnder(cam, x, z, w) contact shadow (w in metres).
//   Y.printsAt(cam, [[x, z, dir]]) footprints in the snow (after mid).
//   LIGHT for the people: night / sea: cold moon rim from BEHIND in ROW, WALL (the moon stands over the sea), from the right in LONGROW, CHURCH; morn: soft pink from the sea side.
// Deterministic (hash seeds + t). No clock.
import * as DR from "./legend-dr2-look.mjs";
import * as DP from "./legend-dr2-plan.mjs";
import { lidOnGrave } from "./folklore/cast/dr2-lids.mjs";
import { snow as snowFx } from "./folklore/elements/weather.mjs";
const { M, E, hash, mix, clamp, lerp, uid } = DR;
const G = DP.YARD, PI = Math.PI, RAD = PI / 180;
const r1 = (v) => Math.round(v * 10) / 10, r0 = Math.round, ss = (u, a = 0, b = 1) => { u = clamp((u - a) / (b - a)); return u * u * (3 - 2 * u); };
const jj = (s, a = 1) => (hash(s) * 2 - 1) * a;
const lum = (h) => { const p = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return (0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2]) / 255; };
const dayOf = () => clamp((lum(M.sky) - 0.25) / 0.38);
// ---------------------------------------------------------------- marks
const op = (a) => (a < 0.995 ? ` opacity="${Math.round(a * 100) / 100}"` : "");
const F = (d, c, a = 1) => (d && d[0] === "M" && a > 0.01 ? `<path d="${d}" fill="${c}"${op(a)}/>` : "");
const L = (d, c, w, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}"${op(a)}/>` : "");
const FS = (d, c, w, k = E.ink) => (d ? `<path d="${d}" fill="${c}" stroke="${k}" stroke-width="${r1(w)}"/>` : "");
const RND = (s) => (s ? `<g stroke-linejoin="round" stroke-linecap="round">${s}</g>` : "");   // every returned layer carries the round line ends once
const nm = (v) => { const q = Math.round(v * 10) / 10, a = String(q === 0 ? 0 : q); return a.startsWith("0.") ? a.slice(1) : a.startsWith("-0.") ? "-" + a.slice(2) : a; };
const jn = (a) => { let o = ""; for (const v of a) { const q = nm(v); o += o && q[0] !== "-" ? " " + q : q; } return o; };
const poly = (p, close = true) => { if (p.length < 2) return ""; let x = r1(p[0][0]), y = r1(p[0][1]), d = `M${x} ${y}l`, f = true; for (let i = 1; i < p.length; i++) { const a = r1(p[i][0]), b = r1(p[i][1]); if (p.length > 4 && Math.abs(a - x) + Math.abs(b - y) < 1.3) continue; const v = jn([a - x, b - y]); d += f || v[0] === "-" ? v : " " + v; f = false; x = a; y = b; } return d + (close ? "z" : ""); };
const cur = (p, close = true, ten = 0.5) => {
  const N = p.length; if (N < 3) return poly(p, close); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
  if (x1 < -80 || x0 > 1160 || y0 > 2000 || y1 < -80) return ""; const mx = Math.max(x1 - x0, y1 - y0); if (mx < 26) return poly(mx < 13 && N > 6 ? p.filter((_, i) => i % 2 === 0) : p, close);   // small things need no curves
  const Q = (i) => (close ? p[(i + N) % N] : p[clamp(i, 0, N - 1)]); let px = r1(p[0][0]), py = r1(p[0][1]), d = `M${px} ${py}c`, f = true;
  for (let i = 0; i < (close ? N : N - 1); i++) { const a = Q(i - 1), b = Q(i), c = Q(i + 1), g = Q(i + 2), x = r1(c[0]), y = r1(c[1]), v = jn([b[0] + (c[0] - a[0]) * ten / 3 - px, b[1] + (c[1] - a[1]) * ten / 3 - py, c[0] - (g[0] - b[0]) * ten / 3 - px, c[1] - (g[1] - b[1]) * ten / 3 - py, x - px, y - py]); d += f || v[0] === "-" ? v : " " + v; f = false; px = x; py = y; }
  return d + (close ? "z" : "");
};
// a second curve glued to the end of a first one (both open)
const join = (a, b) => poly(a.concat(b));
const oval = (x, y, rx, ry, seed = 0, N = 9, j = 0.12) => Array.from({ length: N }, (_, i) => { const a = (i / N) * PI * 2, k = 1 + jj(seed + i * 1.7, j); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; });
const twice = (d, shade, col, dy) => { if (!d) return ""; const id = uid("tw"); return `<defs><path id="${id}" d="${d}"/></defs><use href="#${id}" y="${r1(dy)}" fill="${shade}"/><use href="#${id}" fill="${col}"/>`; };   // a shape and its lower edge in shade: written once
const clipTo = (d, body) => { if (!d || !body) return ""; const id = uid("y"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${body}</g>`; };
const tap = (p, w0, w1, sw = 0, seed = 1) => cur(DR.taperPts(p, w0, w1, sw, seed), true, 0.4);
const sliver = (x, y, l, h) => `M${r1(x - l / 2)},${r1(y)}q${r1(l / 2)},${r1(-h)} ${r1(l)},0q${r1(-l / 2)},${r1(h * 0.8)} ${r1(-l)},0z`;
// ---------------------------------------------------------------- the camera as a drawing hand
function cutHalf(p, val) { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], va = val(a), vb = val(b); if (va >= 0) o.push(a); if ((va >= 0) !== (vb >= 0)) { const u = va / (va - vb); o.push(a.map((v, j) => lerp(v, b[j], u))); } } return o; }
const BX = [-260, -300, 1340, 2220];
function eye(cam) {
  const c = { ...cam, cx: cam.cx ?? 540 }, s = Math.sin(c.head * RAD), k = Math.cos(c.head * RAD), NEAR = 0.28;
  const Zof = (p) => (p[0] - c.x) * s + (p[2] - c.z) * k;
  const P = (x, y, z) => { const q = DP.at(c, x, y, z); return [q.x, q.y, q.m, q.Z]; };
  // world polygon -> screen points, cut at the lens and at a box round the picture; [] = not in the picture
  const face = (pts) => {
    let p = pts; if (p.some((q) => Zof(q) < NEAR)) p = cutHalf(p, (q) => Zof(q) - NEAR); if (p.length < 3) return [];
    p = p.map((q) => P(...q)); const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    if (Math.max(...xs) < -60 || Math.min(...xs) > 1140 || Math.max(...ys) < -60 || Math.min(...ys) > 1980) return [];
    if (Math.min(...xs) < BX[0]) p = cutHalf(p, (q) => q[0] - BX[0]); if (Math.max(...xs) > BX[2]) p = cutHalf(p, (q) => BX[2] - q[0]);
    if (Math.min(...ys) < BX[1]) p = cutHalf(p, (q) => q[1] - BX[1]); if (Math.max(...ys) > BX[3]) p = cutHalf(p, (q) => BX[3] - q[1]); return p.length < 3 ? [] : p;
  };
  const line = (pts) => { const p = pts.filter((q) => Zof(q) >= NEAR).map((q) => P(...q)); return p.length < 2 || p.every((q) => q[0] < -60) || p.every((q) => q[0] > 1140) || p.every((q) => q[1] > 1980) || p.every((q) => q[1] < -60) ? [] : p; };
  // panorama: azimuth (degrees, 0 = sea) and elevation -> screen; null = behind us
  const pan = (az, el) => { const r = ((az - c.head + 540) % 360) - 180; if (Math.abs(r) > 80) return null; return [c.cx + c.f * Math.tan(r * RAD), c.hy - c.f * Math.tan(el * RAD) / Math.cos(r * RAD)]; };
  const half = Math.atan(620 / c.f) / RAD, seen = (az, w = 0) => Math.abs(((az - c.head + 540) % 360) - 180) < half + w;
  const xy = (x, y, z) => { const q = P(x, y, z); return q[3] < NEAR ? null : q; };
  const inside = (x, z, r = 1) => { const q = P(x, 0, z); return q[3] > -r && (q[3] < 1 ? true : q[0] > -60 - r * q[2] && q[0] < 1140 + r * q[2]) && q[1] < 1980 + r * q[2]; };
  return { c, P, face, line, pan, seen, half, xy, inside, Zof, fp: (pts, close) => poly(face(pts), close), fc: (pts, ten) => { const p = face(pts); return p.length ? cur(p, true, ten) : ""; }, dist: (x, z) => Zof([x, 0, z]) };
}
const lw = (m, k = 1) => clamp(m * 0.0085, 1.3, 6.5) * k;
const flat = (x, z, rx, rz, seed, N = 10, j = 0.14, y = 0) => oval(x, z, rx, rz, seed, N, j).map(([a, b]) => [a, y, b]);
export function shadowUnder(cam, x, z, w = 0.5, a = 0.42) { const e = eye(cam); return F(e.fc(flat(x, z, w * 0.62, w * 0.42, x + z, 10, 0.06)), mix(M.snowD, E.ink, 0.45), a); }
// ================================================================= sky, hills, sea, beach (a panorama: it turns with the camera, it doesn't slide)
const MOON = { az: -2.2, el: 11.5, r: 1.35 };
const CLOUDS = Array.from({ length: 46 }, (_, i) => ({ az: -178 + i * 5.3 + jj(i * 3.1, 3), el: 3.5 + 22 * hash(i * 5.7 + 1) ** 1.2, w: 6 + 11 * hash(i * 2.3 + 2), h: 0.7 + 1.5 * hash(i * 4.1), s: i * 17 + 3, dk: hash(i * 9.1) > 0.55 }));
CLOUDS.push({ az: -4.6, el: 10.3, w: 9, h: 1.0, s: 901, dk: true }, { az: 1.6, el: 13.2, w: 8, h: 0.8, s: 933, dk: false }, { az: 2.5, el: 7.2, w: 13, h: 1.1, s: 955, dk: true });
// fjord mountains: [azimuth, elevation, half width], far row; lower where the open sea is
const PEAKS = [[-176, 6, 9], [-163, 8.5, 10], [-149, 6.5, 9], [-137, 9, 10], [-124, 7, 9], [-113, 9.6, 9], [-104, 6.4, 7], [-95, 8.4, 8], [-86, 6, 7], [-77, 7.8, 8], [-67, 5.4, 7], [-58, 7, 8], [-48, 5.8, 7], [-39, 6.8, 7], [-31, 4.6, 6], [-25, 6, 5.5], [-19, 4.1, 4.6], [-14.5, 4.9, 4], [-10, 2.7, 3.6], [-6.4, 1.8, 3], [6.5, 2.1, 3.4], [11, 3.7, 4], [16, 5.2, 4.8], [22, 4.2, 5], [29, 6.4, 6], [38, 5.2, 7], [49, 7, 8], [62, 5.6, 9]];
const NEARH = Array.from({ length: 90 }, (_, i) => { const az = -180 + i * 2.75, sea = clamp(Math.abs(az - 1) / 26); return [az, (0.35 + 1.5 * hash(i * 3.3) * sea + 1.6 * sea * (0.5 + 0.5 * Math.sin(i * 0.7))) * (0.15 + 0.85 * sea)]; });
function skyBand(e, t, o) {
  const { c, pan, seen, half } = e, day = dayOf(), y0 = c.hy - c.f * Math.tan(30 * RAD), y1 = c.hy + 6; let s = "";
  const gid = uid("sky"); s += `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${r0(y0)}" x2="0" y2="${r0(y1)}"><stop offset="0" stop-color="${mix(M.sky, E.ink, 0.12 * (1 - day))}"/><stop offset=".5" stop-color="${M.sky}"/><stop offset=".8" stop-color="${mix(M.sky, M.sky2, 0.6)}"/><stop offset="1" stop-color="${M.sky2}"/></linearGradient><rect x="-140" y="-140" width="1360" height="${r0(c.hy + 160)}" fill="url(#${gid})"/>`;
  const col = (el0, amp, sd, step = 1.6) => { const p = []; for (let a = Math.floor((c.head - half - 3) / step) * step; a <= c.head + half + 3; a += step) { const q = pan(a, el0 + amp * Math.sin(a * 0.21 + sd) + jj(Math.round(a / step) * 1.9 + sd, amp * 0.5)); if (q) p.push(q); } return p; };
  // hand-cut bands of colour
  for (const [el, a, i] of [[17, 0.16, 1], [11, 0.2, 2], [6, 0.26, 3], [3, 0.3, 4]]) { const p = col(el, 0.5, i * 2.1); if (p.length > 2) s += F(cur(p, false) + `L1300,${r0(c.hy + 20)}L-220,${r0(c.hy + 20)}Z`, mix(M.sky2, M.cloudC, 0.2 * (4 - i) * 0.6), a); }
  // stars
  if (day < 0.8) { let a = "", b = ""; for (let i = 0; i < 330; i++) { const az = -180 + 250 * hash(i * 2.7), el = 3 + 27 * hash(i * 3.9 + 4); if (!seen(az, 1)) continue; const [x, y] = pan(az, el), r = (1.1 + 2.4 * hash(i * 7.7) ** 3) * (0.75 + 0.25 * Math.sin(t * 1.7 + i)); const d = `M${r1(x - r)},${r1(y)}l${r1(r)},${r1(-r * 1.3)} ${r1(r)},${r1(r * 1.3)} ${r1(-r)},${r1(r * 1.3)}z`; if (i % 4) a += d; else b += d; } s += F(a, M.star, 0.5 * (1 - day)) + F(b, M.star, 0.95 * (1 - day)); }
  // the northern light: pale curtains of upright strokes that fade upwards
  if (day < 0.95) for (const [az0, az1, el0, hh, sd] of [[-62, -24, 10, 9, 1], [-34, 9, 13.5, 9, 2], [-4, 40, 10.5, 8, 3], [-170, -90, 12, 10, 4]]) {
    if (az1 < c.head - half - 2 || az0 > c.head + half + 2) continue; const lo = [], hi = []; let rays = "", ra2 = "";
    for (let a = az0; a <= az1 + 0.01; a += 1) { const u = (a - az0) / (az1 - az0), fold = 1.8 * Math.sin(a * 0.19 + sd * 2 + t * 0.12) + 0.8 * Math.sin(a * 0.47 - t * 0.17), env = Math.sin(PI * u) ** 0.6, p = pan(a, el0 + fold), q = pan(a, el0 + fold + hh * env); if (!p || !seen(a, 2)) continue; lo.push(p); hi.unshift(q); const lowAt = (b) => pan(b, el0 + 1.8 * Math.sin(b * 0.19 + sd * 2 + t * 0.12) + 0.8 * Math.sin(b * 0.47 - t * 0.17)), k = 0.5 + 0.5 * Math.sin(a * 2.4 + sd + t * 0.2) * Math.sin(a * 0.9 + 1), da = 0.3 + 0.35 * k, pl0 = lowAt(a - da) ?? p, pr = lowAt(a + da) ?? p, tp = lerp(p[1], q[1], 0.55 + 0.45 * k), w = (pr[0] - pl0[0]) / 2, d = `M${r1(pl0[0])},${r1(pl0[1])}L${r1(q[0] - w * 0.6)},${r1(tp + w)}L${r1(q[0])},${r1(tp)}L${r1(q[0] + w * 0.6)},${r1(tp + w)}L${r1(pr[0])},${r1(pr[1])}z`; if (k > 0.55) ra2 += d; else rays += d; }
    if (lo.length > 2) { const id = uid("au"), ys = lo.map((q) => q[1]), yb = Math.max(...ys), yt = Math.min(...hi.map((q) => q[1])), cl = mix(M.aurora, M.sky2, 0.18); s += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${r0(yb)}" x2="0" y2="${r0(yt)}"><stop offset="0" stop-color="${cl}" stop-opacity=".75"/><stop offset=".45" stop-color="${cl}" stop-opacity=".4"/><stop offset="1" stop-color="${cl}" stop-opacity="0"/></linearGradient><g style="mix-blend-mode:screen"${op((1 - day) * 0.72)}>` + F(cur(lo, false) + "L" + poly(hi, false).slice(1) + "Z", `url(#${id})`, 0.5) + F(rays, `url(#${id})`, 0.35) + F(ra2, `url(#${id})`, 0.8) + L(cur(lo, false), mix(cl, "#ffffff", 0.3), c.f * 0.0016, 0.4) + "</g>"; }
  }
  // the moon behind the clouds
  if (day < 0.9 && seen(MOON.az, 6)) { const [x, y] = pan(MOON.az, MOON.el), R = c.f * Math.tan(MOON.r * RAD); s += `<g${op(1 - day)}>` + DR.lightBlobs(x, y, [R * 4.6, R * 3, R * 1.8], M.moonC, [0.05, 0.09, 0.16], 5) + F(cur(oval(x, y, R, R, 4, 14, 0.02)), M.moonC) + F(cur(oval(x + R * 0.25, y - R * 0.2, R * 0.28, R * 0.2, 8)) + cur(oval(x - R * 0.35, y + R * 0.3, R * 0.2, R * 0.15, 9)), M.cloudC, 0.28) + "</g>"; }
  for (const k of CLOUDS) {
    const az = k.az + t * 0.03; if (!seen(az, k.w)) continue; const dM = Math.hypot(az - MOON.az, k.el - MOON.el), lit = clamp(1 - dM / 17), N = 9, top = [], bot = [];
    for (let i = 0; i <= N; i++) { const u = i / N, a = az + (u - 0.5) * 2 * k.w * 0.5 * 1.6, env = Math.sin(PI * clamp(u, 0.02, 0.98)) ** 0.7; const p = pan(a, k.el + k.h * env * (0.55 + 0.7 * hash(k.s + i))), q = pan(a, k.el - k.h * env * (0.22 + 0.22 * hash(k.s + i + 20))); if (!p) break; top.push(p); bot.unshift(q); }
    if (top.length <= N) continue; const base = k.dk ? M.cloudD : M.cloudC, up = top.map(([x, y], i) => [x, y + (bot[N - i][1] - y) * 0.42]);
    s += F(cur(top.concat(bot)), base, day > 0.5 ? 0.62 : 0.9) + F(cur(top.concat(up.slice().reverse())), mix(M.cloudC, day > 0.5 ? "#ffffff" : M.moonC, day > 0.5 ? 0.35 : 0.08 + 0.34 * lit), 0.55) + L(cur(top.slice(1, N), false), day > 0.5 ? mix(M.sky2, "#ffffff", 0.55) : M.moonC, c.f * 0.0016, 0.18 + 0.62 * lit);
  }
  return s;
}
function hills(e) {
  const { c, pan, seen } = e, day = dayOf(), low = c.hy + 14; let s = `<rect x="-140" y="${r1(c.hy - 1)}" width="1360" height="${r0(2100 - c.hy)}" fill="${mix(M.snowS, M.hill, 0.35)}"/>`;
  const far = mix(M.hill, M.sky2, day > 0.5 ? 0.42 : 0.3), farD = mix(M.hillD, M.sky2, day > 0.5 ? 0.34 : 0.18), sn = mix(M.snow, M.sky2, day > 0.5 ? 0.3 : 0.36), snD = mix(M.snowS, M.sky2, 0.28);
  const order = PEAKS.map((p, i) => [...p, i]).filter((p) => seen(p[0], p[2])).sort((a, b) => b[1] - a[1]);
  for (const [az, el, w, i] of order) {
    const L1 = [[-1, 0], [-0.8, 0.13], [-0.62, 0.3], [-0.47, 0.42], [-0.35, 0.66], [-0.2, 0.74], [-0.08, 0.95], [0, 1]], R1 = [[0.1, 0.86], [0.19, 0.82], [0.33, 0.55], [0.5, 0.47], [0.64, 0.24], [0.82, 0.15], [1, 0]];
    const q = (u, v, j) => pan(az + u * w, Math.max(0, el * (v + (v > 0 && v < 1 ? jj(i * 31 + j, 0.05) : 0)))), l = L1.map((p, j) => q(...p, j)), r = R1.map((p, j) => q(...p, j + 20)); if ([...l, ...r].some((p) => !p)) continue;
    const top = l[7], d = poly([...l, ...r, [r[6][0], low], [l[0][0], low]]);
    // the side in the shade of the moon, snow fields running down between the rocks
    const ridge = [top, q(0.05, 0.72, 40), q(-0.04, 0.52, 41), q(0.09, 0.3, 42), q(0.02, 0.1, 43)], shade = poly([...ridge, [ridge[4][0], low], [r[6][0], low], ...r.slice().reverse()]);
    let field = "", fieldD = ""; for (let j = 0; j < 7; j++) { const sd = i * 13 + j * 3.7, left = j % 2 === 0, u = (left ? -1 : 1) * (0.05 + 0.1 * j + 0.05 * hash(sd)), v0 = 1 - Math.abs(u) * 1.12 - 0.04, v1 = v0 - 0.2 - 0.2 * hash(sd + 1); if (v0 < 0.1) continue; const A = q(u, v0, 60 + j), B = q(u + (left ? -0.07 : 0.08), v0 - 0.09, 61), C = q(u + (left ? -0.05 : 0.03), v1, 62), D = q(u + 0.02, (v0 + v1) / 2, 63), g = poly([A, B, C, D]); if (left) field += g; else fieldD += g; }
    const cap = poly([l[4], l[5], l[6], top, r[0], r[1], r[2], q(0.2, 0.6, 50), q(0.12, 0.72, 51), q(0.03, 0.58, 52), q(-0.07, 0.72, 53), q(-0.18, 0.55, 54)]);
    s += F(d, far) + F(shade, farD) + F(cap, sn, 0.92) + F(poly([top, r[0], r[1], r[2], q(0.2, 0.6, 50), q(0.12, 0.72, 51), ridge[1]]), snD) + F(field, sn, 0.8) + F(fieldD, snD, 0.8) + L(poly([...l, ...r], false), mix(M.hillD, E.ink, 0.35), c.f * 0.0013, 0.75);
  }
  // the near shore: low dark land with birch scrub, snow on its back
  const nh = NEARH.filter(([a]) => seen(a, 4)).map(([a, v]) => [a, v, pan(a, v)]).filter((q) => q[2]);
  if (nh.length > 2) { const p = nh.map((q) => q[2]), cl = mix(M.hillD, E.ink, day > 0.5 ? 0.05 : 0.22), d = cur(p, false); let scr = ""; for (const [a, v] of nh) for (let j = 0; j < 5; j++) { const aa = a + j * 0.55, hh = hash(a * 3 + j * 1.3); if (Math.abs(aa - 1) < 14 || hh < 0.35) continue; const b = pan(aa, v * 0.75 - 0.1), q = pan(aa, v * 0.75 + 0.35 + 0.75 * hh); if (b && q) { const w = c.f * 0.0045 * (0.6 + hh); scr += `M${r1(b[0] - w)},${r1(b[1])}Q${r1(q[0] - w)},${r1(q[1])} ${r1(q[0])},${r1(q[1])}Q${r1(q[0] + w * 0.9)},${r1(q[1] + 3)} ${r1(b[0] + w)},${r1(b[1])}z`; } }
    s += F(scr, mix(cl, E.ink, 0.2)) + F(d + `L${r1(p[p.length - 1][0])},${r0(low)}L${r1(p[0][0])},${r0(low)}Z`, mix(M.snowS, M.hill, 0.5)) + F(cur(nh.map(([a, v], i) => pan(a, v * (0.35 + 0.3 * hash(i * 1.9)))), false) + `L${r1(p[p.length - 1][0])},${r0(low)}L${r1(p[0][0])},${r0(low)}Z`, cl, 0.9) + L(d, M.snowL, c.f * 0.0014, 0.55); }
  return s;
}
// the black sea over the wall, the beach in front of it
function water(e, t, o) {
  const { c, face, pan, seen, half } = e, day = dayOf(), LV = -0.75, gl = clamp(o.seaGlow ?? 0); let s = "";
  const sea = face([[-900, LV, 27], [900, LV, 27], [900, LV, 1400], [-900, LV, 1400]]);
  if (sea.length) {
    const d = poly(sea); let dk = "", li = "", pa = "", road = "", bl = "";
    const down = Math.atan((c.h - LV) / Math.max(1, 27 - c.z)) / RAD;
    for (let j = 0; j < 9; j++) { const g = ((j + t * 0.05) % 9) / 9, el = -0.12 - (Math.min(9, down + 1) - 0.12) * g ** 1.7, st = 1.1 + 2.4 * g, k = c.f / 1500; for (let a = Math.floor((c.head - half) / st - 1) * st; a < c.head + half + st; a += st) { const sd = Math.round(a / st) * 7.1 + j * 3.3, q = pan(a + jj(sd, st * 0.4) + 0.25 * Math.sin(t * 0.7 + sd), el * (1 + 0.1 * jj(sd + 2))); if (!q) continue; const len = (26 + 120 * g) * k * (0.6 + 0.7 * hash(sd + 1)), h = (1.6 + 11 * g) * k * (0.7 + 0.3 * Math.sin(t * 1.3 + sd)), x = hash(sd + 3), v = sliver(q[0], q[1], len, h); if (x < 0.42) dk += v; else if (x < 0.8) li += v; else pa += v; if (x > 0.55) bl += v; } }
    if (seen(MOON.az, 5)) for (let j = 0; j < 26; j++) { const g = (j / 26) ** 1.5, q = pan(MOON.az + jj(j * 3.7, 0.5 + 2.4 * g), -0.1 - Math.min(9, down + 1) * g); road += sliver(q[0], q[1], c.f * (0.012 + 0.03 * g) * (0.7 + 0.4 * Math.sin(t * 1.9 + j * 2)), c.f * (0.0015 + 0.004 * g)); }
    s += clipTo(d, F(d, mix(M.water, M.sky2, day > 0.5 ? 0.42 : 0.06)) + F(dk, mix(M.waterD, M.sky2, day > 0.5 ? 0.25 : 0), 0.85) + F(li, mix(M.waterL, M.water, 0.35), 0.75) + F(pa, day > 0.5 ? mix(M.sky2, "#ffffff", 0.4) : M.waterL, 0.8) + F(road, day > 0.5 ? mix(M.sky2, "#ffffff", 0.5) : M.moonC, day > 0.5 ? 0.6 : 0.85) + (gl > 0.02 ? F(d, E.seaD, 0.5 * gl) + F(bl, E.seaM, 0.75 * gl) + F(pa, E.sea, 0.8 * gl) : "")) + L(poly(sea.slice(0, 2), false), M.foam, 2, 0);
  }
  // breath of mist on the water in the morning
  const mist = o.mist ?? day; if (mist > 0.05 && sea.length) { let m = ""; for (let j = 0; j < 26; j++) { const a = -88 + j * 7 + (t * (0.16 + 0.1 * hash(j)) + jj(j * 2.2, 3)), q = seen(a, 9) && pan(a, 0.1 + 0.5 * hash(j * 1.7)); if (q) m += cur(oval(q[0], q[1], c.f * 0.1 * (0.6 + hash(j)), c.f * 0.011 * (0.6 + 0.7 * hash(j + 5)), j, 10, 0.1)); } s += F(m, mix(M.snowL, M.sky2, 0.25), 0.55 * mist); }
  // beach: snow, a wet black edge, the last line of foam
  const surf = (z, a, sd) => { const p = []; for (let x = -44; x <= 44; x += 0.8) p.push([x, LV + 0.02, z + a * Math.sin(x * 0.7 + sd + t * 0.5) + 0.35 * Math.sin(x * 1.9 + sd)]); return p; };
  const beach = face([[-900, 0, 20.2], [900, 0, 20.2], [900, LV, 27.4], [-900, LV, 27.4]]);
  if (beach.length) { const d = poly(beach), e1 = surf(26.6 + 0.4 * Math.sin(t * 2.6), 0.4, 1); s += clipTo(d, F(d, mix(M.snowS, M.snow, 0.35)) + F(poly(face([[-900, LV, 26.6], ...e1, [900, LV, 26.6], [900, LV, 30], [-900, LV, 30]])), M.waterD) + (gl > 0.02 ? F(d, E.seaM, 0.4 * gl) : "") + L(poly(e.line(e1), false), gl > 0.2 ? mix(M.foam, E.sea, gl) : M.foam, 4, 0.9)); }
  return s;
}
// ================================================================= the snow of the yard
const inRect = (x, z, [x0, x1], [z0, z1], g = 0) => x > x0 - g && x < x1 + g && z > z0 - g && z < z1 + g;
const FZ = [G.free.z - G.free.w / 2, G.free.z + G.free.w / 2];
const offGraves = (x, z, g = 0.1) => !(x > G.graveX[0] - g && x < G.graveX[1] + g && z > -0.6 && z < 18.1) && !inRect(x, z, G.free.x, FZ, 0.28);
const DRIFTS = Array.from({ length: 620 }, (_, i) => ({ x: -15 + 32 * hash(i * 3.17 + 0.4), z: -9 + 29 * hash(i * 5.31 + 1.2), r: 0.35 + 1.5 * hash(i * 2.9) ** 2, s: i * 3.7, k: hash(i * 7.3) }));
// old footprints: gate -> along the feet of the graves -> to the church door; nobody ever walked to the end of the row
const TRACKS = [{ a: [4.6, -3], b: [1.95, 1.5], n: 9 }, { a: [1.95, 1.5], b: [2.05, 13.6], n: 21 }, { a: [2.05, 13.6], b: [-2.6, 15.3], n: 9 }, { a: [2.0, 2.4], b: [-5, 0.6], n: 12 }];
const PRINTS = TRACKS.flatMap((T, j) => { const dx = T.b[0] - T.a[0], dz = T.b[1] - T.a[1], l = Math.hypot(dx, dz); return Array.from({ length: T.n }, (_, i) => { const u = (i + 0.3) / T.n, sd = i % 2 ? 1 : -1; return [T.a[0] + dx * u - (dz / l) * 0.13 * sd + jj(i * 3 + j, 0.05), T.a[1] + dz * u + (dx / l) * 0.13 * sd + jj(i * 5 + j, 0.05), Math.atan2(dx, dz) / RAD + sd * 7]; }); });
function printsD(e, list) { let a = "", b = ""; for (const [x, z, dir] of list) { if (!e.inside(x, z, 0.3)) continue; const s = Math.sin(dir * RAD), k = Math.cos(dir * RAD), f = (u, v, y = 0) => [x + v * s + u * k, y, z + v * k - u * s], sole = [[0, 0.15], [0.055, 0.1], [0.045, 0.0], [0.04, -0.09], [0, -0.14], [-0.045, -0.09], [-0.045, 0], [-0.06, 0.09]]; a += e.fc(sole.map(([u, v]) => f(u * 1.05, v))); b += e.fc(sole.map(([u, v]) => f(u * 1.5, v * 1.22 + 0.01))); } return [a, b]; }
export function printsAt(cam, list) { const e = eye(cam), [a, b] = printsD(e, list); return F(b, M.snowL, 0.8) + F(a, M.print); }
function ground(e, t, o) {
  const { c, face, fc, inside } = e, day = dayOf(), z1 = G.wall.z + 0.1; let s = "";
  const all = face([[-900, 0, -900], [900, 0, -900], [900, 0, z1], [-900, 0, z1]]), yard = poly(all); if (!all.length) return "";
  const base = mix(M.snow, M.snowS, 0.34 - 0.14 * day), sh = mix(M.snow, M.snowS, 0.72), dp = mix(M.snowS, M.snowD, 0.35), hi = mix(M.snow, M.snowL, 0.55);
  let A = "", B = "", C = "", D = "", R = "";
  // far away the land runs flat to the hills
  for (let j = 0; j < 40; j++) { const x = -16 - 34 * hash(j * 2.7), z = -34 + 60 * hash(j * 4.1); A += fc(flat(x, Math.min(z, 19), 2 + 5 * hash(j), 0.9, j, 9)); }
  for (const d of DRIFTS) {
    const m = c.f / Math.max(0.3, e.dist(d.x, d.z)); if (!inside(d.x, d.z, d.r * 1.5) || !offGraves(d.x, d.z, d.r * 0.55)) continue; const den = clamp((m * d.r / 125 - hash(d.s * 1.7) * 0.85 + 0.05) / 0.2); if (den < 0.08) continue;
    const rz = d.r * den * (0.34 + 0.22 * d.k), nP = m * d.r * den < 260 ? 7 : 9, body = flat(d.x, d.z, d.r * den, rz, d.s, nP, 0.16);
    if (d.k < 0.5) A += fc(body); else if (d.k < 0.66) B += fc(body); else { C += fc(body); D += fc(flat(d.x + 0.06, d.z - rz * 0.62, d.r * den * 0.92, rz * 0.42, d.s + 5, nP, 0.12)); }
    if (d.k > 0.3 && den > 0.6) { const p = e.line(Array.from({ length: 7 }, (_, i) => { const u = i / 6 - 0.5; return [d.x + u * d.r * 1.7, 0.01, d.z + rz * (0.9 - 1.5 * u * u) + jj(d.s + i, 0.03)]; })); if (p.length > 2) R += tap(p, 0.5, 0.5, m * 0.014, d.s); }
  }
  s += F(yard, base) + clipTo(yard, F(A, sh, 0.55) + F(B, dp, 0.42) + F(C, hi, 0.85) + F(D, sh, 0.8) + F(R, M.snowL, 0.9));
  tally("g-drift", A + B + C + D + R);
  // ripples the wind has cut, and glitter
  let w = "", g = ""; for (let i = 0; i < 900; i++) { const x = -8 + 16 * hash(i * 1.37 + 9), z = -5 + 25 * hash(i * 2.91 + 3), m = c.f / Math.max(0.3, e.dist(x, z)); const den = clamp(m / 330 - hash(i * 4.3) * 0.9 + 0.12, 0, 0.3) / 0.3; if (den < 0.05 || !inside(x, z, 0.4) || !offGraves(x, z, 0.12)) continue; if (i % 3) { const l = (0.16 + 0.3 * hash(i)) * den, p = e.line([[x - l, 0, z], [x - l * 0.3, 0, z + 0.03], [x + l * 0.4, 0, z + 0.015], [x + l, 0, z - 0.03]]); if (p.length > 2) w += cur(p, false); } else { const q = e.xy(x, 0, z); if (q) { const r = den * clamp(m * 0.006, 1.2, 4) * (0.5 + 0.7 * Math.abs(Math.sin(t * 1.1 + i))); g += `M${r1(q[0] - r)},${r1(q[1])}l${r1(r)},${r1(-r)} ${r1(r)},${r1(r)} ${r1(-r)},${r1(r)}z`; } } }
  s += L(w, dp, 2, 0.5) + F(g, "#ffffff", 0.8);
  const [a, b] = printsD(e, PRINTS); tally("g-print", a + b); tally("g-rip", w + g); s += F(b, hi) + F(a, mix(M.print, M.snowD, 0.4));
  // the wall's own shade and the drift at its foot
  s += F(fc([[-14, 0, 20.25], [14, 0, 20.25], [14, 0, 19.9], [6, 0, 19.72], [2, 0, 19.86], [-3, 0, 19.74], [-9, 0, 19.88], [-14, 0, 19.75]]), dp, 0.6);
  return s;
}
// ---------------------------------------------------------------- one grave, closed: a low long hump; u > 0: it breaks
const GX = G.graveX, GL = GX[1] - GX[0], GMX = (GX[0] + GX[1]) / 2;
const rr = (x0, x1, z0, z1, y, k = 0.24) => { const a = (x1 - x0) * k * 0.5, b = (z1 - z0) * k; return [[x0, y, z0 + b], [x0 + a * 0.4, y, z0 + b * 0.35], [x0 + a, y, z0], [(x0 + x1) / 2, y, z0 - 0.02], [x1 - a, y, z0], [x1 - a * 0.4, y, z0 + b * 0.35], [x1, y, z0 + b], [x1, y, z1 - b], [x1 - a * 0.4, y, z1 - b * 0.35], [x1 - a, y, z1], [(x0 + x1) / 2, y, z1 + 0.02], [x0 + a, y, z1], [x0 + a * 0.4, y, z1 - b * 0.35], [x0, y, z1 - b]]; };
function mound(e, i, low = 0) {
  const z = G.graveZ(i), h = (0.15 + 0.06 * hash(i * 3.3)) * (1 - low), w = G.graveW / 2, sd = i * 11; if (!e.inside(0.2, z, 1.2)) return "";
  const m = e.c.f / Math.max(0.4, e.dist(0.2, z)), J = (p, a) => p.map((q, j) => [q[0] + jj(sd + j * 1.3, a), q[1], q[2] + jj(sd + j * 2.1, a)]);
  const foot = e.fc(J(rr(GX[0] - 0.08, GX[1] + 0.1, z - w - 0.08, z + w + 0.08, 0), 0.04)), side = e.fc(J(rr(GX[0] - 0.02, GX[1] + 0.03, z - w * 0.97, z + w * 0.97, h * 0.45), 0.03)), top = e.fc(J(rr(GX[0] + 0.1, GX[1] - 0.12, z - w * 0.68, z + w * 0.72, h), 0.03)), lit = e.fc(J(rr(GX[0] + 0.16, GX[1] - 0.3, z - w * 0.05, z + w * 0.7, h * 1.03), 0.04));
  // a few stones that hold the hump
  let st = "", sl = ""; for (let j = 0; j < 9; j++) { if (hash(sd + j * 2.7) < 0.35) continue; const u = j / 8, q = e.xy(lerp(GX[0] + 0.05, GX[1], u), 0.02, z - w - 0.06 + jj(sd + j, 0.03)); if (!q) continue; const r = q[2] * (0.045 + 0.035 * hash(sd + j * 5)); st += cur(oval(q[0], q[1], r * 1.25, r * 0.85, sd + j, 7)); sl += cur(oval(q[0], q[1] - r * 0.6, r * 1.05, r * 0.5, sd + j + 3, 7)); }
  return F(foot, mix(M.snowS, M.snowD, 0.45)) + F(side, mix(M.snowS, M.snow, 0.2)) + F(top, mix(M.snow, M.snowL, 0.25)) + F(lit, M.snowL, 0.9) + FS(st, mix(M.stoneD, M.stone, 0.35), lw(m, 0.5)) + F(sl, mix(M.snow, M.snowL, 0.4));
}
const ringPts = (z, k, sd, j0, y = 0, N = 18) => Array.from({ length: N }, (_, i) => { const a = i / N * 2 * PI, cx = Math.cos(a), cz = Math.sin(a), sq = 1 / Math.max(Math.abs(cx) ** 1.0, Math.abs(cz) ** 1.0) ** 0.75, r = 1 + jj(sd + i * 2.3, j0); return [GMX + cx * sq * GL / 2 * k * r, y, z + cz * sq * G.graveW / 2 * (0.25 + 0.75 * k) * r]; });
function broken(e, i, u, t) {
  const z = G.graveZ(i), sd = i * 17, q0 = e.xy(GMX, 0, z); if (!e.inside(GMX, z, 1.6)) return ""; const m = q0 ? q0[2] : 300, w = lw(m, 0.8), g = ss(u, 0.22, 0.95), k = 0.16 + 0.8 * g; let s = mound(e, i, ss(u, 0.2, 0.7));
  // cracks
  let cr = ""; for (let j = 0; j < 9; j++) { const a = j / 9 * 2 * PI + jj(sd + j, 0.3), l = ss(u, 0, 0.3) * (0.55 + 0.6 * hash(sd + j * 3)), p = []; for (let n = 0; n <= 5; n++) { const v = n / 5 * l; p.push([GMX + Math.cos(a) * v * GL * 0.62 + (n ? jj(sd + j * 7 + n, 0.07) : 0), 0.12 * (1 - v * 0.8) * (1 - g), z + Math.sin(a) * v * G.graveW * 0.85 + (n ? jj(sd + j * 5 + n, 0.05) : 0)]); } const q = e.line(p); if (q.length > 2) cr += tap(q, m * 0.035, m * 0.004, 0, sd + j); }
  s += F(cr, M.pit, 0.95);
  if (g > 0.01) {
    const earth = e.fc(ringPts(z, k * 1.2 + 0.06, sd, 0.1, 0.02), 0.35), earthT = e.fc(ringPts(z + 0.02, k * 1.1 + 0.03, sd + 4, 0.09, 0.06), 0.35), hole = e.fc(ringPts(z, k * 0.93, sd + 9, 0.06, 0.03), 0.25), wall = e.fc(ringPts(z + 0.0, k * 0.93, sd + 9, 0.06, -0.16), 0.25);
    s += F(earth, M.earthD) + F(earthT, M.earth) + (hole ? F(hole, M.earthD) + clipTo(hole, F(hole, mix(M.earth, M.earthD, 0.45)) + F(wall, M.pit)) + L(hole, E.ink, w) : "");
  }
  // slabs of snow crust, tipped up all round
  let list = []; for (let j = 0; j < 17; j++) { if (hash(sd + j * 9.3) < 0.24) continue; const a = j / 17 * 2 * PI + jj(sd + j * 1.9, 0.3), kk = k * 1.12 + 0.16 * hash(sd + j * 4.4) * g, cx = GMX + Math.cos(a) * GL / 2 * kk * 1.05, cz = z + Math.sin(a) * G.graveW / 2 * (0.3 + 0.8 * kk) * 1.12; list.push([cx, cz, a, j]); }
  list.sort((a, b) => e.dist(b[0], b[1]) - e.dist(a[0], a[1]));
  for (const [cx, cz, a, j] of list) { const up = ss(u, 0.1 + 0.03 * (j % 5), 0.5 + 0.05 * (j % 7)); if (up < 0.04) continue; const l = (0.09 + 0.24 * hash(sd + j * 6.1) ** 1.6) * (0.6 + 0.4 * up), ox = Math.cos(a), oz = Math.sin(a), tl = up * (0.7 + 0.6 * hash(sd + j * 8)), hgt = l * Math.sin(tl) * 1.2, th = 0.055, P3 = (r, s0, y) => [cx + ox * r - oz * s0, y, cz + oz * r + ox * s0], w0 = l * (0.6 + 0.7 * hash(j + sd)), r2 = (n) => 0.75 + 0.5 * hash(sd + j * 5 + n), out = [[-0.5, -0.85 * r2(1)], [-0.62 * r2(2), 0.05], [-0.5, 0.75 * r2(3)], [0.2, 1.05 * r2(4)], [0.62 * r2(5), 0.55], [0.5 * r2(6), -0.3], [0.45, -0.95 * r2(7)]], hy = (r) => hgt * clamp(0.5 - r * 0.95);
    const f = out.map(([r, q]) => P3(r * l, q * w0, hy(r) + th)), und = out.map(([r, q]) => P3(r * l, q * w0, hy(r)));
    const A = e.face(f), B = e.face(und); if (!A.length || !B.length) continue; s += FS(poly(B), mix(M.earthD, M.snowD, 0.3), w * 0.8) + FS(poly(A), M.snowL, w * 0.7) + (A.length === 7 ? F(poly([A[0], A[1], A[2], ...[2, 1, 0].map((n) => [lerp(A[n][0], (A[4][0] + A[5][0]) / 2, 0.28 + 0.1 * n), lerp(A[n][1], (A[4][1] + A[5][1]) / 2, 0.28 + 0.1 * n)])]), mix(M.snowS, M.snow, 0.3)) : ""); }
  // clods
  let cl = "", ch = ""; for (let j = 0; j < 26; j++) { const a = hash(sd + j * 3.3) * 2 * PI, v = ss(u, 0.15 + 0.3 * hash(j), 0.75 + 0.2 * hash(j + 1)), r = k * 1.05 + (0.35 + 0.5 * hash(sd + j)) * v, fly = Math.sin(PI * v) * 0.35 * hash(sd + j * 9), q = v > 0.02 && e.xy(GMX + Math.cos(a) * GL / 2 * r, 0.03 + fly, z + Math.sin(a) * G.graveW / 2 * r * 1.25); if (!q) continue; const R = q[2] * (0.018 + 0.04 * hash(sd + j * 7) ** 2); cl += cur(oval(q[0], q[1], R * 1.2, R, sd + j, 6, 0.2)); ch += cur(oval(q[0] - R * 0.3, q[1] - R * 0.35, R * 0.55, R * 0.35, sd + j, 5, 0.2)); }
  return s + FS(cl, M.earth, w * 0.5) + F(ch, M.earthL);
}
function lipGeo(e, i, u) {
  const z = G.graveZ(i), sd = i * 17, g = ss(u, 0.22, 0.95); if (g < 0.02 || !e.inside(GMX, z, 1.6)) return null; const k = 0.16 + 0.8 * g, a = ringPts(z, k * 0.93, sd + 9, 0.06, 0.03, 18), b = ringPts(z, k * 1.24 + 0.06, sd + 2, 0.08, 0, 18), D = (p) => e.dist(p[0], p[2]), mid = e.dist(GMX, z), idx = a.map((p, j) => j).filter((j) => D(a[j]) < mid); if (idx.length < 3) return null;
  let st = idx.find((j) => !idx.includes((j + 17) % 18)); const run = Array.from({ length: idx.length }, (_, j) => (st + j) % 18), A = run.map((j) => e.xy(...a[j])), B = run.map((j) => e.xy(...b[j])); if ([...A, ...B].some((q) => !q)) return null; const m = A[A.length >> 1][2], N = A.length - 1, W = lw(m, 0.8);
  const up = A.map((q, j) => [q[0], q[1] - m * (0.035 + 0.07 * hash(sd + j * 3)) * (j && j < N ? 1 : 0.2)]), lo = up.map((q, j) => [lerp(q[0], B[j][0], 0.55), lerp(q[1], B[j][1], 0.55) + m * 0.01 * jj(j)]);
  return { up, lo, W };
}
export function lip(cam, i, u = 1) {   // the near edge of a broken grave: earth + snow crust, over a figure that stands in it
  const q = lipGeo(eye(cam), i, u); if (!q) return ""; const { up, lo, W } = q;
  return RND(F(cur(up.concat(lo.slice().reverse()), true, 0.3), M.earth) + F(cur(lo.map((q, j) => [lerp(up[j][0], q[0], 0.45), lerp(up[j][1], q[1], 0.45)]).concat(lo.slice().reverse()), true, 0.3), M.snowL) + F(cur(lo.map((q, j) => [lerp(up[j][0], q[0], 0.75), lerp(up[j][1], q[1], 0.75)]).concat(lo.slice().reverse()), true, 0.3), M.snowS) + L(cur(up, false, 0.3), E.ink, W));
}
// the space above that edge as a path: put it in a clipPath round a figure that is still partly under the snow
export function above(cam, i, u = 1) { const q = lipGeo(eye(cam), i, u); if (!q) return "M-200 -400h1500v2700h-1500z"; const a = q.up, b = a[a.length - 1], l = a[0][0] < b[0] ? a : a.slice().reverse(), z = l[l.length - 1]; return poly([[-400, -600], [1500, -600], [1500, z[1]], ...l.slice().reverse(), [-400, l[0][1]]]); }
// a small break in the snow anywhere: a hand comes up here. r = its radius in metres, u 0..1
export function crack(cam, x, z, r = 0.16, u = 1) {
  const e = eye(cam), q0 = e.xy(x, 0, z); if (!q0 || u < 0.02 || !e.inside(x, z, r * 2)) return ""; const m = q0[2], w = lw(m, 0.75), sd = x * 7 + z * 3, g = ss(u, 0.25, 1); let cr = "", s = "", cl = "";
  for (let j = 0; j < 7; j++) { const a = j / 7 * 2 * PI + jj(sd + j, 0.35), l = r * (1.5 + 1.1 * hash(sd + j * 3)) * ss(u, 0, 0.45), p = [0, 0.35, 0.7, 1].map((v, n) => [x + Math.cos(a + (n ? jj(sd + j * 5 + n, 0.22) : 0)) * l * v, 0.01, z + Math.sin(a + (n ? jj(sd + j * 4 + n, 0.22) : 0)) * l * v]), k = e.line(p); if (k.length > 2) cr += tap(k, m * 0.022, m * 0.003, 0, j); }
  if (g > 0.02) { const R = r * g; s += F(e.fc(flat(x, z, R * 1.5, R * 1.3, sd, 12, 0.16)), M.earthD) + F(e.fc(flat(x + 0.01, z + 0.02, R * 1.28, R * 1.05, sd + 3, 12, 0.14)), M.earth) + FS(e.fc(flat(x, z, R, R * 0.8, sd + 6, 10, 0.12)), PITC(), w); }
  const sl = Array.from({ length: 8 }, (_, j) => [j / 8 * 2 * PI + jj(sd + j * 2, 0.25), j]).sort((a, b) => e.dist(x + Math.cos(b[0]) * r, z + Math.sin(b[0]) * r) - e.dist(x + Math.cos(a[0]) * r, z + Math.sin(a[0]) * r));
  for (const [a, j] of sl) { const up = ss(u, 0.15 + 0.05 * (j % 4), 0.6 + 0.08 * (j % 5)); if (up < 0.05 || hash(sd + j * 6) < 0.18) continue; const l = r * (0.35 + 0.5 * hash(sd + j * 3)), ox = Math.cos(a), oz = Math.sin(a), c0 = r * g * 1.25 + l * 0.4, h = l * 0.9 * up, P3 = (v, q, y) => [x + ox * (c0 + v * l) - oz * q * l, y, z + oz * (c0 + v * l) + ox * q * l], o = [[-0.5, -0.7, 1], [-0.55, 0.1, 1.1], [-0.4, 0.75, 0.9], [0.5, 0.6, 0.1], [0.6, -0.5, 0.1]]; s += FS(e.fp(o.map(([v, q, y]) => P3(v, q, y * h))), mix(M.earthD, M.snowD, 0.35), w) + FS(e.fp(o.map(([v, q, y]) => P3(v, q, y * h + 0.03))), M.snowL, w); }
  for (let j = 0; j < 9; j++) { const a = hash(sd + j * 3) * 2 * PI, v = ss(u, 0.2, 0.9), d = r * (0.9 + 1.5 * hash(sd + j) * v), q = v > 0.05 && e.xy(x + Math.cos(a) * d, 0.02 + 0.2 * Math.sin(PI * v) * hash(j), z + Math.sin(a) * d); if (q) { const R = m * (0.008 + 0.014 * hash(sd + j * 7)); cl += cur(oval(q[0], q[1], R * 1.2, R, j, 6, 0.2)); } }
  return RND(F(cr, PITC(), 0.95) + s + FS(cl, M.earth, w * 0.6));
}
// ================================================================= the free place, the thirteenth grave
const FX = G.free.x;
function freePlace(e) {
  const m = e.xy(0.15, 0, G.free.z)?.[2] ?? 200; if (!e.inside(0.15, G.free.z, 1.4)) return "";
  const J = (p, a, s) => p.map((q, j) => [q[0] + jj(s + j * 1.3, a), q[1], q[2] + jj(s + j * 2.1, a)]), g = 0.11;
  const out = e.fc(J(rr(FX[0] - g * 2.4, FX[1] + g * 2.4, FZ[0] - g * 2, FZ[1] + g * 1.8, 0, 0.34), 0.03, 8)), rim = e.fc(J(rr(FX[0] - g, FX[1] + g, FZ[0] - g, FZ[1] + g, 0.045, 0.28), 0.025, 3)), hole = e.fc(J(rr(FX[0], FX[1], FZ[0], FZ[1], 0.03, 0.2), 0.012, 5)), floor = e.fc(J(rr(FX[0] + 0.03, FX[1] - 0.03, FZ[0] - 0.06, FZ[1] - 0.09, -0.02, 0.2), 0.012, 6));
  return F(out, mix(M.snowS, M.snow, 0.32), 0.85) + F(rim, mix(M.snow, M.snowL, 0.45)) + clipTo(hole, F(hole, mix(M.snowS, M.snowD, 0.22)) + F(floor, mix(M.snowS, M.snow, 0.5))) + L(hole, mix(M.snowS, M.snowD, 0.75), clamp(m * 0.006, 1.2, 3.4), 0.7);
}
const PITC = () => mix(M.pit, E.ink, 0.72);
function pit(e, u, o) {
  if (u < 0.02 || !e.inside(0.15, G.free.z, 1.6)) return ""; const q0 = e.xy(0.15, 0, G.free.z), m = q0 ? q0[2] : 700, w = lw(m, 1.15), x0 = lerp(0.15, FX[0], u), x1 = lerp(0.15, FX[1], u), z0 = lerp(G.free.z, FZ[0], u), z1 = lerp(G.free.z, FZ[1], u), { c, face, fp } = e; let s = o.hammer !== false && u > 0.6 ? hammerShade(e) : "";
  // clean snow round it, stamped flat by nobody; the crust stands up a finger's width with a sharp edge
  const g = 0.1; s += F(e.fc(rr(x0 - g * 2.6, x1 + g * 2.4, z0 - g * 2, z1 + g * 2, 0, 0.3)), mix(M.snowS, M.snow, 0.7), 0.55) + F(e.fc(rr(x0 - g * 0.5, x1 + g * 0.5, z0 - g * 0.5, z1 + g * 0.5, 0.03, 0.08)), M.snowL);
  const open = fp([[x0, 0.03, z0], [x1, 0.03, z0], [x1, 0.03, z1], [x0, 0.03, z1]]); if (!open) return s;
  // the four sides of the hole: only those that look at us
  const side = (a, b, ok, sd) => { if (!ok) return ""; const at = (v, y) => [lerp(a[0], b[0], v), y, lerp(a[1], b[1], v)], band = (ya, yb, am, sd2) => { const N = 9, p = Array.from({ length: N + 1 }, (_, i) => at(i / N, ya)), r = Array.from({ length: N + 1 }, (_, i) => at(1 - i / N, yb + jj(sd2 + i * 1.7, am))); return fp(p.concat(r)); };
    let b0 = F(band(0.03, -2, 0, 1), PITC()) + F(band(0.03, -0.29, 0.04, sd), mix(M.earthD, PITC(), 0.62)) + F(band(0.03, -0.2, 0.03, sd + 1), mix(M.earthD, PITC(), 0.2)) + F(band(0.03, -0.135, 0.02, sd + 2), mix(M.earth, M.earthD, 0.45)) + F(band(0.03, -0.05, 0.01, sd + 3), M.snowS) + L(poly(e.line([at(0, -0.05), at(0.25, -0.056), at(0.5, -0.046), at(0.75, -0.055), at(1, -0.05)]), false), E.ink, w * 0.45, 0.8);
    let st = "", ro = ""; for (let i = 0; i < 10; i++) { const v = 0.06 + 0.88 * hash(sd + i * 3.1), y = -0.095 - 0.09 * hash(sd + i * 4.7), q = e.xy(...at(v, y)); if (!q) continue; const r = q[2] * (0.012 + 0.022 * hash(sd + i)); if (i % 3) st += cur(oval(q[0], q[1], r * 1.3, r, sd + i, 6)); else { const p = [at(v, y), at(v + 0.03, y - 0.05), at(v + 0.015, y - 0.1), at(v + 0.05, y - 0.16)].map((k) => e.xy(...k)); if (p.every(Boolean)) ro += tap(p, q[2] * 0.014, q[2] * 0.003); } } return b0 + F(st, M.earthL, 0.6) + F(ro, M.earthL, 0.55); };
  s += clipTo(open, F(open, PITC()) + [[side([x0, z0], [x0, z1], c.x > x0, 11), Math.abs(c.x - x0)], [side([x1, z0], [x1, z1], c.x < x1, 23), Math.abs(c.x - x1)], [side([x0, z1], [x1, z1], c.z < z1, 37), Math.abs(c.z - z1)], [side([x0, z0], [x1, z0], c.z > z0, 41), Math.abs(c.z - z0)]].sort((a, b) => b[1] - a[1]).map((k) => k[0]).join(""));
  s += L(open, E.ink, w * 1.15);
  // a small neat heap of earth between the grave and the wall
  const hz = 19.82, hq = e.xy(0.2, 0, hz); if (hq && u > 0.3) { const k = ss(u, 0.3, 1), ex = [[-0.66, 0], [-0.54, 0.07], [-0.46, 0.15], [-0.32, 0.19], [-0.23, 0.29], [-0.06, 0.32], [0.05, 0.37], [0.19, 0.32], [0.3, 0.3], [0.41, 0.19], [0.54, 0.16], [0.62, 0.06], [0.74, 0]], NX = ex.length - 1, T = (y, j) => jj(j * 2.7, 0.012) + y * k; const dx = Math.abs(Math.cos(c.head * RAD)) , pr = (a, y, d) => e.xy(0.2 + a * 0.8 * dx + d * (1 - dx), y, hz + (dx < 0.7 ? a * 0.42 * (c.x > 0.2 ? 1 : -1) : d)), up = ex.map(([a, y], j) => pr(a, T(y, j), 0)), lo = ex.map(([a], j) => pr(a * 1.02, -0.02, dx > 0.7 ? -0.16 : 0.3 * Math.sin(PI * j / NX) * (c.x > 0.2 ? 1 : -1))).reverse(); if ([...up, ...lo].every(Boolean)) { const d = cur(up.concat(lo), true, 0.35), M0 = hq[2], id = up.map(([x, y], j) => [x + (hq[0] - x) * 0.1, y + M0 * (0.1 + 0.05 * hash(j * 3.3)) * Math.sin(PI * j / NX)]); let cl = "", c2 = ""; for (let j = 0; j < 34; j++) { const a = -0.55 + 1.15 * hash(j * 3.1), y = 0.27 * (1 - Math.abs(a - 0.03) / 0.64) * (0.1 + 0.9 * hash(j * 1.7)), q = pr(a, y * k, -0.05), R = M0 * 0.012 * (0.5 + 1.1 * hash(j)); if (!q) continue; if (j % 3) cl += cur(oval(q[0], q[1], R * 1.3, R, j, 6, 0.2)); else c2 += cur(oval(q[0], q[1], R * 1.8, R * 1.2, j, 6, 0.2)); } s += F(e.fc(flat(0.2, hz, 0.7, 0.3, 5)), mix(M.snowS, M.snowD, 0.4), 0.7) + FS(d, M.earthD, w * 0.8) + F(cur(up.concat(id.reverse()), true, 0.35), M.earth) + F(c2, M.earthD) + F(cl, M.earthL, 0.7) + L(cur(up, false, 0.35), E.ink, w * 0.8); } }
  if (o.hammer !== false && u > 0.6) s += hammerLying(e);
  return s;
}
const HAM = { x: 0.72, z: 18.7, a: 118 };   // it lies on the snow on the near edge, the head at the grave
const hamT = (u, v, y = 0.03) => { const s = Math.sin(HAM.a * RAD), k = Math.cos(HAM.a * RAD); return [HAM.x + u * k - v * s, y, HAM.z + u * s + v * k]; };
const hammerShade = (e) => (e.inside(HAM.x, HAM.z, 0.6) ? F(e.fc([[-0.48, -0.06], [-0.1, -0.07], [-0.03, -0.18], [0.12, -0.18], [0.14, 0.16], [0, 0.2], [-0.06, 0.09], [-0.48, 0.07]].map(([u, v]) => hamT(u, v + 0.02, 0)), 0.3), mix(M.snowD, E.ink, 0.35), 0.6) : "");
function hammerLying(e) {
  const T = hamT, q = e.xy(HAM.x, 0, HAM.z); if (!q || !e.inside(HAM.x, HAM.z, 0.6)) return ""; const w = lw(q[2], 0.95), bx = (u0, u1, v0, v1, h, c0, c1, c2) => { const a = [T(u0, v0, h), T(u1, v0, h), T(u1, v1, h), T(u0, v1, h)]; let d = ""; const f = [[u0, v0, u1, v0], [u1, v0, u1, v1], [u1, v1, u0, v1], [u0, v1, u0, v0]].map(([a0, b0, a1, b1]) => ({ p: [T(a0, b0, h), T(a1, b1, h), T(a1, b1, 0), T(a0, b0, 0)], z: e.Zof(T((a0 + a1) / 2, (b0 + b1) / 2)) })).sort((m, n) => n.z - m.z).slice(2); for (const g of f) d += FS(e.fp(g.p), c1, w); return d + FS(e.fp(a), c0, w) + F(e.fp([T(u0, v0 + (v1 - v0) * 0.55, h), T(u1, v0 + (v1 - v0) * 0.55, h), T(u1, v1, h), T(u0, v1, h)]), c2, 0.7); };
  return bx(-0.44, 0.03, -0.022, 0.024, 0.05, M.haft, mix(M.haft, E.ink, 0.45), mix(M.haft, M.snowL, 0.3)) + bx(0.0, 0.085, -0.13, 0.12, 0.085, M.hammer, mix(M.hammer, E.ink, 0.5), M.hammerL);
}
export function pitLip(cam) { const e = eye(cam), a = e.line([[FX[1], 0.03, FZ[0]], [FX[1], 0.03, FZ[1]], [FX[1] + 0.1, 0, FZ[1] + 0.05], [FX[1] + 0.1, 0, FZ[0] - 0.05]]); return a.length < 4 ? "" : F(poly(a), M.snowL) + L(poly(a.slice(0, 2), false), E.ink, lw(a[0][2])); }
// ================================================================= the dark lids, lying on their graves
const LIDX = [-0.93, 1.32];
const hexa = (i, y, g = 0) => { const z = G.graveZ(i) + jj(i * 5.1, 0.025), l = LIDX[1] - LIDX[0], a = jj(i * 3.7, 1.6) * RAD, w = DP.WHO.lid.w / 2; return [[0, -0.19], [0.28, -w], [1, -0.17], [1, 0.17], [0.28, w], [0, 0.19]].map(([u, v]) => { const x = u * l + (u < 0.5 ? -g : g), vv = v + Math.sign(v) * g; return [LIDX[0] + x - vv * Math.sin(a), y, z + vv + x * Math.sin(a)]; }); };
function lyingLid(e, i, cam) {
  { const z = G.graveZ(i), q = e.xy(0.2, 0.2, z); if (!q || q[2] > 150) return e.inside(0.3, z, 1.4) ? F(e.fp(hexa(i, 0.03, 0.09)), mix(M.snowD, E.ink, 0.35), 0.75) + lidOnGrave(cam, i).all : ""; }   // near: the cast's own lid (the same planks as in their hands); far off a lighter one of the same size
  const z = G.graveZ(i); if (!e.inside(0.3, z, 1.4)) return ""; const q0 = e.xy(0.3, 0.2, z), m = q0 ? q0[2] : 600, w = lw(m, 1), y1 = 0.2, y0 = 0.135, top = hexa(i, y1), bot = hexa(i, y0), z0 = z, sd = i * 23, pl = (u, v, y = y1 + 0.002) => { const a = jj(i * 3.7, 1.6) * RAD, x = u * (LIDX[1] - LIDX[0]); return [LIDX[0] + x - v * Math.sin(a), y, z0 + jj(i * 5.1, 0.025) + v + x * Math.sin(a)]; };
  let s = F(e.fp(hexa(i, 0.03, 0.09)), mix(M.snowD, E.ink, 0.35), 0.75), sides = "";
  const ctr = [0.3, z]; top.forEach((a, j) => { const b = top[(j + 1) % 6], A = bot[j], B = bot[(j + 1) % 6], nx = (a[0] + b[0]) / 2 - ctr[0], nz = (a[2] + b[2]) / 2 - ctr[1]; if ((e.c.x - (a[0] + b[0]) / 2) * nx * 0.4 + (e.c.z - (a[2] + b[2]) / 2) * nz * 2.2 > 0) sides += FS(e.fp([a, b, B, A]), M.lidDD, w * 0.9); });
  const td = e.fp(top); if (!td) return s + sides; let g = "", hl = "", kn = "";
  for (const v of [-0.17, 0.0, 0.18]) g += poly(e.line([pl(0.01, v), pl(0.3, v + 0.006), pl(0.6, v - 0.004), pl(0.99, v * 0.9)]), false);
  for (let j = 0; j < (m < 130 ? 6 : 17); j++) { const u = 0.04 + 0.8 * hash(sd + j * 3.1), v = -0.32 + 0.64 * hash(sd + j * 5.3), l = 0.06 + 0.16 * hash(sd + j), p = e.line([pl(u, v), pl(u + l * 0.5, v + jj(j, 0.012)), pl(u + l, v)]); if (p.length > 2) (j % 3 ? (hl += tap(p, m * 0.002, m * 0.002, m * 0.007, j)) : (kn += tap(p, m * 0.002, m * 0.002, m * 0.01, j))); }
  const cx = (a, b, c1, d) => e.fp([pl(a, c1), pl(b, c1), pl(b, d), pl(a, d)]), cross = cx(0.2, 0.74, -0.03, 0.03) + cx(0.335, 0.385, -0.17, 0.17), crossL = cx(0.2, 0.74, 0.016, 0.034) + cx(0.335, 0.385, 0.155, 0.172);
  // a line of snow the wind has left along the far edge and one drift in a corner
  const sn = e.fc([pl(0.02, 0.17), pl(0.29, 0.34), pl(0.62, 0.265), pl(0.97, 0.17), pl(0.9, 0.12), pl(0.6, 0.2 + 0.03 * hash(sd)), pl(0.28, 0.24), pl(0.1, 0.13)]), sn2 = e.fc([pl(0.9, -0.17), pl(0.99, -0.16), pl(0.99, 0.02), pl(0.95, -0.03)]);
  s += sides + F(td, M.lid) + clipTo(td, F(e.fp([pl(0, -0.4), pl(1, -0.4), pl(1, -0.1), pl(0.28, -0.17), pl(0, -0.05)]), M.lidD, 0.55) + F(kn, M.lidDD, 0.6) + F(hl, M.lidL, 0.7) + L(g, M.lidDD, w * 0.7) + F(cross, M.lidDD) + F(crossL, M.lidL, 0.55) + F(sn, M.snowL) + F(sn2, M.snow)) + L(td, E.ink, w);
  let nl = ""; for (const [u, v] of [[0.05, 0.1], [0.05, -0.1], [0.27, -0.29], [0.27, 0.29], [0.95, 0.1], [0.95, -0.1]]) { const q = e.xy(...pl(u, v)); if (q) nl += cur(oval(q[0], q[1], m * 0.011, m * 0.007, u * 9, 6)); } return s + F(nl, M.lidDD);
}
// ================================================================= the twelve crosses: grey wood, each with its little roof, each its own
const YAWN = 50;   // they look towards the gate and the grave: seen three-quarter from every camera
const CR = Array.from({ length: 12 }, (_, j) => { const i = j + 1, h = (a) => hash(i * 7.7 + a * 3.1); return { i, x: G.rowX + (h(1) - 0.5) * 0.1, z: G.graveZ(i) + (h(2) - 0.5) * 0.08, h: G.cross.h * [1.02, 0.9, 1.1, 0.86, 1.0, 1.08, 0.82, 1.0, 1.12, 0.92, 0.96, 1.06][j], lean: [-3, 5, -1.5, -7, 2.5, 1, 8, -4, 1.5, -2.5, 5, -3.5][j], yaw: YAWN + jj(i * 3.3, 9), carve: j % 6, wreath: [3, 7, 11].includes(i), lamp: [2, 6, 12].includes(i), cap: 0.5 + 0.7 * h(4), arm: 0.36 + 0.06 * h(5), broken: i === 4 ? 1 : 0, patch: i === 8, bird: i === 9, end: j % 3, tone: h(8) }; });
function cross(e, C, t) {
  const { c } = e; if (!e.inside(C.x, C.z, 1.1)) return ""; const q0 = e.xy(C.x, 0.8, C.z); if (!q0 || q0[3] < 0.55) return "";
  const m = q0[2], w = lw(m, 1.05), n = [Math.sin(C.yaw * RAD), -Math.cos(C.yaw * RAD)], a = [-n[1], n[0]], le = C.lean * RAD, cl = Math.cos(le), sl = Math.sin(le), H0 = C.h, T = 0.05, far = q0[3] > 9, fine = far ? 0 : ss(m, 90, 200), sd = C.i * 31;   // farther than 9 m: no grain, no carving, half the snow points
  const W3 = (u, y, d) => { const uu = u * cl + y * sl, yy = y * cl - u * sl; return [C.x + a[0] * uu + n[0] * d, yy, C.z + a[1] * uu + n[1] * d]; }, Q = (u, y, d) => e.xy(...W3(u, y, d)) ?? q0;
  const rx = c.x - C.x, rz = c.z - C.z, cu0 = rx * a[0] + rz * a[1], cd = rx * n[0] + rz * n[1], sg = cd >= 0 ? 1 : -1, cu = cu0 * cl - (c.h) * sl, cy = c.h * cl + cu0 * sl;
  const wood = mix(mix(M.crossW, M.stone, 0.3 + 0.2 * C.tone), M.crossD, 0.12 * C.tone), dark = mix(M.crossD, E.ink, 0.1), rim = mix(M.crossL, M.moonC, 0.45 * (1 - dayOf()));
  // a board: front polygon in (u, y), thickness T; its lit and shaded sides
  const slab = (pts, Th, col, o = {}) => { let s = "", area = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }); const sgn = area > 0 ? 1 : -1; let side = "", sideL = "";
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], nu = (q[1] - p[1]) * sgn, ny = -(q[0] - p[0]) * sgn; if ((cu - (p[0] + q[0]) / 2) * nu + (cy - (p[1] + q[1]) / 2) * ny <= 0) return; const d = poly([Q(...p, Th * sg), Q(...q, Th * sg), Q(...q, -Th * sg), Q(...p, -Th * sg)]); if (ny / Math.hypot(nu, ny) > 0.4) sideL += d; else side += d; });
    s += FS(side, dark, w) + FS(sideL, mix(col, rim, 0.45), w); const f = poly(pts.map((p) => Q(...p, Th * sg))); return s + FS(f, col, w) + (o.in ? clipTo(f, o.in) : ""); };
  const fr = (u, y) => Q(u, y, T * sg * 1.02), ln = (p) => poly(p.map(([u, y]) => fr(u, y)), false), grain = (u0, u1, y0, y1, nn, s0, vert) => { let d = ""; for (let i = 0; i < nn; i++) { const v = (i + 0.5) / nn + jj(s0 + i, 0.12), b = 0.06 + 0.25 * hash(s0 + i * 3), g = 0.55 + 0.42 * hash(s0 + i * 5); d += vert ? ln([[lerp(u0, u1, v), lerp(y0, y1, b)], [lerp(u0, u1, v + 0.05), lerp(y0, y1, (b + g) / 2)], [lerp(u0, u1, v), lerp(y0, y1, g)]]) : ln([[lerp(u0, u1, b), lerp(y0, y1, v)], [lerp(u0, u1, g), lerp(y0, y1, v + 0.06)]]); } return d; };
  const pw = 0.064, ay = H0 * 0.6, ah = 0.058, ar = C.arm, ends = [[[ar, -ah], [ar + 0.04, 0], [ar, ah]], [[ar, -ah], [ar + 0.02, -ah * 1.5], [ar + 0.055, 0], [ar + 0.02, ah * 1.5], [ar, ah]], [[ar + 0.02, -ah], [ar + 0.02, ah]]][C.end];
  let s = "";
  const shadeIn = (u0, u1, y0, y1) => F(poly([fr(u0, y0), fr(u1, y0), fr(u1, y1), fr(u0, y1)]), M.crossD, 0.5);
  s += slab([[-pw * 1.05, -0.02], [pw * 1.05, -0.02], [pw, H0], [-pw, H0]], T, wood, { in: shadeIn(pw * 0.25 * sg, pw * 1.2 * sg, -0.1, H0) + L(grain(-pw, pw, 0, H0 * 0.62, 5, sd, true), dark, w * 0.5, fine * 0.8) + F(poly([fr(-pw, H0), fr(pw, H0), fr(pw, H0 * 0.72), fr(0, H0 * 0.79), fr(-pw, H0 * 0.74)]), dark, 0.6) + L(ln([[-pw * 0.72 * sg, 0], [-pw * 0.7 * sg, H0 * 0.55]]), rim, w * 0.8, 0.8) });
  s += slab([[-ar, ay + ah], ...ends.map(([u, y]) => [-u, ay - y]), [-ar, ay - ah], [ar, ay - ah], ...ends.map(([u, y]) => [u, ay + y]), [ar, ay + ah]].filter((p, i, A) => !i || Math.hypot(p[0] - A[i - 1][0], p[1] - A[i - 1][1]) > 0.001), T * 1.25, mix(wood, M.crossL, 0.1), { in: shadeIn(-0.5, 0.5, ay - ah * 1.6, ay - ah * 0.25) + L(grain(-ar, ar, ay - ah, ay + ah, 3, sd + 9, false), dark, w * 0.5, fine * 0.8) });
  // the carving where the boards meet
  const O = (u, y, r, N = 12) => cur(Array.from({ length: N }, (_, i) => fr(u + Math.cos(i / N * 2 * PI) * r, y + Math.sin(i / N * 2 * PI) * r))); let cv = "", cf = "";
  if (C.carve === 0) { cv = O(0, ay, 0.05) + O(0, ay, 0.028); for (const v of [-0.2, 0.2]) cv += O(v, ay, 0.028, 8); } else if (C.carve === 1) { cv = ln([[-0.3, ay], [-0.24, ay + 0.03], [-0.18, ay - 0.03], [-0.12, ay + 0.03], [-0.06, ay - 0.03], [0, ay + 0.03], [0.06, ay - 0.03], [0.12, ay + 0.03], [0.18, ay - 0.03], [0.24, ay + 0.03], [0.3, ay]]); } else if (C.carve === 2) { for (let j = 0; j < 6; j++) { const b = j / 6 * 2 * PI; cf += cur([[0, 0], [0.3, 0.16], [0.62, 0], [0.3, -0.16]].map(([p, q]) => fr((p * Math.cos(b) - q * Math.sin(b)) * 0.09, ay + (p * Math.sin(b) + q * Math.cos(b)) * 0.09)), true, 0.8); } cv = O(0, ay, 0.06); } else if (C.carve === 3) { for (const v of [-1, 1]) { cv += ln([[0, ay], [v * 0.1, ay + 0.02], [v * 0.2, ay - 0.01], [v * 0.31, ay + 0.015]]); for (const p of [0.09, 0.17, 0.25]) cf += cur([fr(v * p, ay), fr(v * (p + 0.025), ay + 0.035), fr(v * (p + 0.06), ay + 0.032), fr(v * (p + 0.035), ay + 0.004)]); } } else if (C.carve === 4) { for (let j = -5; j <= 5; j++) if (j) cf += poly([fr(j * 0.055 - 0.018, ay + ah), fr(j * 0.055 + 0.018, ay + ah), fr(j * 0.055, ay + 0.012)]); cv = poly([fr(0, ay + 0.045), fr(0.04, ay), fr(0, ay - 0.045), fr(-0.04, ay)]); } else { cv = ln([[-0.05, ay - 0.09], [-0.045, ay + 0.02], [0, ay + 0.06], [0.045, ay + 0.02], [0.05, ay - 0.09]]) + O(0, ay - 0.01, 0.02, 8); cf = O(-0.22, ay, 0.02, 7) + O(0.22, ay, 0.02, 7); }
  if (C.patch) { cv += ln([[-0.05, H0 * 0.32], [0.05, H0 * 0.36]]) + ln([[-0.05, H0 * 0.3], [0.05, H0 * 0.34]]) + ln([[-0.05, H0 * 0.28], [0.05, H0 * 0.32]]); }
  s += L(cv, dark, clamp(m * 0.011, 1.2, 5), far ? ss(m, 90, 200) * (C.carve === 1 ? 1 : 0) : fine) + F(cf, dark, fine) + L(cv, rim, clamp(m * 0.004, 0.6, 2), 0.0);
  // iron wreath with dead leaves, a lantern without a light
  if (C.wreath) { const cu1 = 0, cy1 = ay - 0.02, R = 0.17, ir = mix(M.barrelD, M.earth, 0.35), P0 = (b, r, d = 1.6) => Q(cu1 + Math.cos(b) * r, cy1 + Math.sin(b) * r, T * sg * d), N = 16, ring = cur(Array.from({ length: N }, (_, i) => P0(i / N * 2 * PI, R * (1 + jj(sd + i, 0.05))))); let lf = "", lf2 = ""; const nl = far ? 9 : 17; for (let i = 0; i < nl; i++) { const b = i / nl * 2 * PI, k = (far ? 0.07 : 0.045) + 0.02 * hash(sd + i), sw = i % 2 ? 1 : -1, d = cur([P0(b, R), P0(b + 0.2, R + sw * k * 0.8), P0(b + 0.42, R + sw * k * 1.5), P0(b + 0.24, R + sw * k * 0.2)]); if (i % 3) lf += d; else lf2 += d; } s += L(ring, E.ink, m * 0.034) + L(ring, ir, m * 0.019) + FS(lf, mix(ir, M.crossD, 0.4), w * 0.5) + FS(lf2, mix(ir, M.barrelL, 0.25), w * 0.5) + F(cur([P0(PI * 0.2, R * 1.12), P0(PI * 0.35, R * 1.2), P0(PI * 0.5, R * 1.26), P0(PI * 0.65, R * 1.2), P0(PI * 0.8, R * 1.1), P0(PI * 0.62, R * 1.0), P0(PI * 0.38, R * 1.0)]), M.snowL); }
  if (C.lamp) { const v = -1, u0 = v * (ar - 0.05), y0 = ay - ah - 0.02, sw = 0.02 * Math.sin(t * 1.2 + sd), b = (u, y) => Q(u0 + u + sw * (0.3 - y) * 2, y0 - y, T * sg * 1.6), ir = mix(M.stoneD, E.ink, 0.35); s += L(poly([b(0, -0.03), b(0, 0.05)], false), E.ink, w * 0.9) + FS(poly([b(-0.045, 0.09), b(0, 0.04), b(0.045, 0.09)]), ir, w * 0.8) + FS(poly([b(-0.04, 0.09), b(0.04, 0.09), b(0.034, 0.22), b(-0.034, 0.22)]), mix(M.winC, E.ink, 0.25), w * 0.8) + L(poly([b(0, 0.09), b(0, 0.22)], false) + poly([b(-0.037, 0.15), b(0.037, 0.15)], false), ir, w * 0.7) + F(poly([b(-0.03, 0.1), b(-0.015, 0.1), b(-0.022, 0.19), b(-0.028, 0.19)]), M.stoneL, 0.6) + FS(poly([b(-0.048, 0.22), b(0.048, 0.22), b(0.044, 0.245), b(-0.044, 0.245)]), ir, w * 0.8) + F(cur([b(-0.05, 0.088), b(-0.025, 0.045), b(0.005, 0.02), b(0.03, 0.05), b(0.05, 0.09), b(0, 0.075)]), M.snowL); }
  // the little roof: two boards from the peak down over the head of the cross, thick snow lying on them
  const px = H0 + 0.07, re = 0.345, ry = H0 * 0.79, th = 0.04, RT = 0.125, order = cu > 0 ? [-1, 1] : [1, -1];
  for (const v of order) { const br = C.broken && v === 1 ? 0.5 : 1, x1 = v * re * br, y1 = lerp(px, ry, br), nu = v * (px - ry), ny = re, l = Math.hypot(nu, ny), ou = nu / l * th, oy = ny / l * th;
    s += slab([[0, px], [x1, y1], [x1 + ou * (br < 1 ? 0.2 : 1), y1 + oy * (br < 1 ? 1.3 : 1)], [0, px + th * 1.35]], RT, mix(wood, M.crossD, 0.3)); const fq = (u, y) => Q(u, y, RT * sg * 1.01); s += L(poly([fq(x1 * 0.12, lerp(px, y1, 0.12) + 0.012), fq(x1 * 0.9, lerp(px, y1, 0.9) + 0.012)], false), rim, w * 0.7, 0.55 * fine); }
  { const uL = -re, uR = C.broken ? re * 0.42 : re, N = 14, tk = 0.055 + 0.05 * C.cap, sy = (u) => px + th * 1.3 - Math.abs(u) / re * (px - ry), prof = (u) => { const k = (u - uL) / (uR - uL), b = Math.sin(PI * clamp(0.06 + 0.88 * k)) ** 0.35; return tk * b * (1 + 0.28 * Math.exp(-((u / 0.09) ** 2)) + jj(sd + Math.round(k * N) * 3, 0.1)); }, us = Array.from({ length: N + 1 }, (_, i) => lerp(uL - 0.012, uR + 0.012, i / N)).filter((_, i) => (m > 170 && !far) || i % 2 === 0), F0 = RT * sg * 1.05, B0 = -RT * sg * 0.95;
    const lo = us.map((u, i) => Q(u, sy(u) - 0.012 - 0.024 * hash(sd + i * 3), F0)), fu = us.map((u) => Q(u, sy(u) + prof(u) * 0.72, F0 * 0.92)), mi2 = us.map((u) => Q(u, sy(u) + prof(u), 0)), bk = us.map((u) => Q(u, sy(u) + prof(u) * 0.75, B0)), hang = fu.map((p, i) => [lerp(lo[i][0], p[0], 0.45), lerp(lo[i][1], p[1], 0.45)]);
    const all = us.map((_, i) => [bk[i], mi2[i], fu[i]].reduce((a, b) => (b[1] < a[1] ? b : a)));   // the outline: whatever stands highest
    s += FS(join(all, lo.slice().reverse()), M.snow, w * 0.9) + F(join(all.map((p) => [p[0], p[1] + w * 0.4]), fu.slice().reverse()), M.snowL) + F(join(hang, lo.slice().reverse()), M.snowS) + L(cur(lo, false, 0.4), E.ink, w * 0.75); }
  if (C.bird) { const b = (u, y) => Q(u * 0.8, px + 0.17 + y * 0.8, 0), d = cur([b(-0.13, 0.04), b(-0.05, 0.06), b(0.03, 0.12), b(0.07, 0.16), b(0.11, 0.13), b(0.15, 0.115), b(0.1, 0.09), b(0.07, 0.02), b(0, -0.01), b(-0.06, 0.01)], true, 0.6); s += FS(d, wood, w * 0.9) + F(cur([b(-0.06, 0.06), b(0.02, 0.11), b(0.06, 0.155), b(0.08, 0.15), b(0.03, 0.08), b(-0.02, 0.05)]), M.snowL); }
  // snow on the arms and at the foot
  for (const v of [-1, 1]) { const A = [0.24, 0.42, 0.62, 0.82, 1.0], top = A.map((k, i) => Q(v * ar * k, ay + ah + [0.004, 0.026, 0.034, 0.03, 0.006][i] * (0.7 + C.cap * 0.6), T * sg * 0.6)), bot = A.map((k, i) => Q(v * ar * k, ay + ah - [0.004, 0.012, 0.007, 0.016, 0.004][i], T * sg * 1.27)), bkk = A.map((k, i) => Q(v * ar * k, ay + ah + [0.004, 0.024, 0.03, 0.026, 0.006][i], -T * sg * 1.2)), up = top.map((p, i) => (bkk[i][1] < p[1] ? bkk[i] : p)); s += F(cur(up.concat(bot.reverse()), true, 0.4), M.snowL) + L(cur(up, false), E.ink, w * 0.55, 0.9); }
  const b0 = e.xy(C.x, 0, C.z); if (b0) { const r = b0[2] * 0.17, p = [[-1.15, 0.3], [-0.72, 0.02], [-0.4, -0.42], [0, -0.55], [0.38, -0.34], [0.75, 0.05], [1.2, 0.32]].map(([u, y], i) => [b0[0] + u * r, b0[1] + (y + jj(sd + i, 0.08)) * r]), q = [[0.5, 0.46], [-0.4, 0.48]].map(([u, y]) => [b0[0] + u * r, b0[1] + y * r]); s += F(cur(p.concat(q), true, 0.45), M.snow) + F(cur([p[0], [b0[0] - r * 0.4, b0[1] + r * 0.16], [b0[0] + r * 0.3, b0[1] + r * 0.05], [b0[0] + r * 0.62, b0[1] - r * 0.05], p[6], ...q], true, 0.45), M.snowS) + L(cur(p.slice(1, 5), false), E.ink, w * 0.5, 0.6); }
  return s;
}
// the long soft shadow of a cross on the snow (the moon and the morning stand over the sea)
function crossShade(e, C) { if (!e.inside(C.x + 0.5, C.z - 0.8, 1.8)) return ""; const a = [Math.cos(C.yaw * RAD), Math.sin(C.yaw * RAD)], S = (u, y) => [C.x + a[0] * u * 0.95 + y * 0.52, 0.02, C.z + a[1] * u * 0.95 - y * 1.05], p = 0.075, ar = C.arm + 0.03, ay = C.h * 0.6; return e.fp([S(-p, 0), S(-p, ay - 0.06), S(-ar, ay - 0.06), S(-ar, ay + 0.06), S(-p, ay + 0.06), S(-p, C.h), S(p, C.h), S(p, ay + 0.06), S(ar, ay + 0.06), S(ar, ay - 0.06), S(p, ay - 0.06), S(p, 0)]); }
// ================================================================= the dry stone wall
const WZ = G.wall.z, WT = G.wall.t, WH = G.wall.h, [WX0, WX1] = G.wall.x;
const STONES = (() => { const L0 = [], rows = [[0, 0.29], [0.29, 0.54], [0.54, 0.78], [0.78, 1.0]]; rows.forEach(([a, b], r) => { let x = WX0 - 0.3 * hash(r); for (let i = 0; x < WX1; i++) { const w = (0.62 - r * 0.07) * (0.62 + 0.75 * hash(r * 91 + i * 3.7)); L0.push({ x0: x, x1: x + w, y0: a + jj(r * 13 + i, 0.02), y1: b + jj(r * 17 + i, 0.025), s: r * 100 + i, r }); x += w; } }); return L0; })();
const topY = (x) => WH + 0.05 + 0.05 * Math.sin(x * 1.7) + 0.04 * Math.sin(x * 4.3 + 1);
function xRange(e, z, step) { const v = []; for (let n = 0; WX0 + n * step <= WX1 + 0.001; n++) { const x = WX0 + n * step; const q = e.xy(x, 0.6, z); if (q && n % (q[2] < 45 ? 4 : q[2] < 105 ? 2 : 1) === 0 && q[0] > -90 - step * q[2] && q[0] < 1170 + step * q[2]) v.push(x); } return v; }
export const wallTop = (cam, x) => { const e = eye(cam), q = e.xy(x, topY(x) + 0.06, WZ + WT / 2) ?? [540, 0, 1, 0]; return { x: q[0], y: q[1], m: q[2], Z: q[3] }; };
function wall(e, t, o) {
  const xs = xRange(e, WZ, 0.22); if (xs.length < 2) return ""; const mid = e.xy(xs[xs.length >> 1], 0.5, WZ), front = e.c.z < WZ, Z = front ? WZ : WZ + WT, wet = clamp(o.waterOver ?? 0); let s = "";
  const face = e.fp([...xs.map((x) => [x, topY(x), Z]), ...xs.slice().reverse().map((x) => [x, -0.02, Z])]); if (!face) return "";
  s += F(face, mix(M.stoneD, E.ink, 0.6)); const T = ["", "", "", ""], lit = [], sh = [], mk = []; let a = "", b = "", d = "";
  for (const q of STONES) { if (q.x1 < xs[0] - 0.2 || q.x0 > xs[xs.length - 1] + 0.2) continue; const g = 0.014, c0 = e.xy((q.x0 + q.x1) / 2, 0.5, Z); if (!c0) continue; const m = c0[2], w = q.x1 - q.x0, h = q.y1 - q.y0, y1 = q.r === 3 ? topY((q.x0 + q.x1) / 2) - 0.02 : q.y1, J = (n, k) => jj(q.s * 3.3 + n, k);
    const P0 = [[q.x0 + g + 0.05 + J(1, 0.03), q.y0 + g], [q.x0 + w * 0.5, q.y0 + g + J(2, 0.012)], [q.x1 - g - 0.05 + J(3, 0.03), q.y0 + g], [q.x1 - g, q.y0 + h * 0.3 + J(4, 0.04)], [q.x1 - g - 0.01, y1 - h * 0.28], [q.x1 - g - 0.06 + J(5, 0.03), y1 - g], [q.x0 + w * 0.45, y1 - g + J(6, 0.012)], [q.x0 + g + 0.05 + J(7, 0.03), y1 - g], [q.x0 + g, y1 - h * 0.3], [q.x0 + g, q.y0 + h * 0.35 + J(8, 0.04)]];
    const S = P0.map(([x, y]) => e.xy(x, y, Z)); if (S.some((k) => !k)) continue; const cv = m > 150 ? (p) => cur(p, true, 0.42) : (p) => poly(p), far = m < 70 ? [1, 3, 4, 6, 8, 9].map((k) => S[k]) : S; T[Math.floor(hash(q.s * 1.9) * 4)] += cv(m < 150 ? far : S);
    if (m > 100) { const U = (u, v) => e.xy(q.x0 + g + (w - 2 * g) * u, q.y0 + g + (y1 - q.y0 - 2 * g) * v, Z); a += cv([U(0.06, 0.3), U(0.1, 0.05), U(0.5, 0.04), U(0.9, 0.05), U(0.95, 0.4), U(0.7, 0.24), U(0.3, 0.27)]); { const h0 = U(0.12, 0.8), h1 = U(0.5, 0.93), h2 = U(0.85, 0.82), h3 = U(0.5, 0.82); b += `M${r1(h0[0])} ${r1(h0[1])}Q${r1(h1[0])} ${r1(h1[1])} ${r1(h2[0])} ${r1(h2[1])}Q${r1(h3[0])} ${r1(h3[1])} ${r1(h0[0])} ${r1(h0[1])}z`; } if (hash(q.s * 5) > 0.5) { const u = 0.2 + 0.5 * hash(q.s), v = 0.45 + 0.25 * hash(q.s + 1); d += poly([U(u, v), U(u + 0.12, v - 0.08), U(u + 0.2, v + 0.02)], false); } if (hash(q.s * 7) > 0.6) { const u = 0.15 + 0.6 * hash(q.s + 4), v = 0.4 + 0.3 * hash(q.s + 6), k = U(u, v); d += `M${r1(k[0])},${r1(k[1])}h${r1(m * 0.012)}`; } } }
  const cols = [M.stone, mix(M.stone, M.stoneL, 0.3), mix(M.stone, M.stoneD, 0.4), mix(M.stone, M.crossW, 0.3)], m = mid[2], w = lw(m, 0.95);
  s += T.map((k, i) => FS(k, wet > 0.02 ? mix(cols[i], M.waterD, 0.35 * wet) : cols[i], w * 0.75)).join("") + F(a, M.stoneD, 0.7) + F(b, M.stoneL, 0.8) + L(d, M.stoneD, w * 0.55);
  // snow in the joints, then the thick snow on top with its hanging edge and a few icicles
  let j = "", ic = ""; for (const q of STONES) { if (q.r === 0 || hash(q.s * 11) < 0.42) continue; const p = [[q.x0 + 0.05, q.y0 + 0.01], [(q.x0 + q.x1) / 2, q.y0 + 0.045 * hash(q.s)], [q.x1 - 0.05, q.y0 + 0.01], [(q.x0 + q.x1) / 2, q.y0 - 0.012]].map(([x, y]) => e.xy(x, y, Z)); if (p.every(Boolean) && p[0][0] < 1160 && p[2][0] > -80) j += cur(p); }
  const lipY = (x) => topY(x) - 0.03 - 0.055 * (0.5 + 0.5 * Math.sin(x * 5.1 + Math.sin(x * 2.3) * 2)) - 0.03 * hash(Math.round(x * 4.5)), up = (x) => topY(x) + 0.085 + 0.03 * Math.sin(x * 2.9 + 0.5), sn = e.c.z < WZ ? 1 : -1, zf = front ? WZ - 0.04 : WZ + WT + 0.04, zb = front ? WZ + WT + 0.03 : WZ - 0.03;
  const LQ = xs.map((x) => e.xy(x, lipY(x), zf)), EQ = xs.map((x) => e.xy(x, up(x) - 0.03, zf)), BQ = xs.map((x) => e.xy(x, up(x), zb)), MQ = xs.map((x) => e.xy(x, up(x) + 0.03, (zf + zb) / 2)), ok = xs.map((_, i) => LQ[i] && EQ[i] && BQ[i] && MQ[i]), pick = (A) => A.filter((_, i) => ok[i]);
  const lo = pick(LQ), ed = pick(EQ), bk = pick(BQ), mi = pick(MQ), sky = bk.map((p, i) => (mi[i][1] < p[1] ? mi[i] : p));
  if (lo.length > 2) { xs.forEach((x, i) => { if (!ok[i] || hash(Math.round(x * 7.3) * 1.7) < 0.72) return; const p = LQ[i], l = p[2] * (0.06 + 0.14 * hash(x * 3)), v = p[2] * 0.012; ic += `M${r1(p[0] - v)},${r1(p[1] - 2)}L${r1(p[0] + v * 0.2)},${r1(p[1] + l)}L${r1(p[0] + v)},${r1(p[1] - 2)}z`; });
    s += F(j, M.snow) + FS(ic, mix(M.snowL, M.waterL, 0.3), w * 0.4) + F(poly(sky, false) + "L" + poly(lo.slice().reverse(), false).slice(1) + "Z", mix(M.snow, M.snowL, 0.6)) + F(cur(ed.map((p, i) => [p[0], lerp(p[1], lo[i][1], 0.38)]), false) + "L" + cur(lo.slice().reverse(), false).slice(1).replace("c", "c") + "Z", M.snowS) + L(cur(lo, false), E.ink, w * 0.8) + L(poly(sky, false), E.ink, w) + L(poly(sky.map((p, i) => [p[0], p[1] + p[2] * 0.02]), false), dayOf() > 0.5 ? "#ffffff" : M.moonC, w * 0.8, 0.8); }
  return s;
}
// the black sheet of sea that pours over the wall, runs up into the yard and back
function waterOver(e, t, u, gl) {
  if (u < 0.02) return ""; const xs = xRange(e, WZ, 0.22); if (xs.length < 3) return ""; const reach = (x) => 4.5 * u * (0.62 + 0.2 * Math.sin(x * 1.3 + 0.6) + 0.12 * Math.sin(x * 3.1 + t * 0.9) + 0.08 * Math.sin(x * 6.7 - t * 1.7)), zAt = (x, k) => WZ - reach(x) * k; let s = "";
  const vis = (q) => q && q[0] > -200 && q[0] < 1280 && q[1] < 2300, xa = []; for (let n = Math.round(WX0 / 0.22); n <= WX1 / 0.22; n++) { const x = n * 0.22, q = e.xy(x, 0, WZ); if ((vis(q) || vis(e.xy(x, 0, zAt(x, 1))) || vis(e.xy(x, 0, zAt(x, 0.5)))) && (!q || q[2] > 60 || n % 3 === 0)) xa.push(x); } const edge = xa.map((x) => [x, 0.02, zAt(x, 1)]), xA = xa[0], xZ = xa[xa.length - 1], sheet = e.face([...edge, [xZ, 0.02, WZ], [xA, 0.02, WZ]]); const dk = mix(M.waterD, E.ink, 0.45), li = mix(M.waterL, M.water, 0.3), q = e.xy(xs[xs.length >> 1], 0.5, WZ), m = q[2], w = lw(m), g = clamp(gl);
  if (sheet.length) { const d = poly(sheet), ep = edge.map((p) => { const q = e.xy(...p); return q && [...q, p[0]]; }).filter(vis); let gA = "", gB = "", bub = "";
    // the shine on it: flat torn slivers that run with the water
    xa.forEach((x) => { for (let j = 0; j < 7; j++) { const id = Math.round(x * 50) + j * 131, k = (j + hash(id) + t * 0.35) / 7 % 1, p = e.xy(x + jj(id * 1.3, 0.2), 0.02, zAt(x, 0.06 + 0.88 * k)), h = hash(id * 2.1); if (!p || (p[2] < 90 && j % 2)) continue; const l = p[2] * (0.12 + 0.42 * h) * Math.sin(PI * clamp(k + 0.04)), v = sliver(p[0], p[1], l, p[2] * (0.008 + 0.02 * hash(id * 3))); if (h > 0.72) gA += v; else if (h > 0.2) gB += v; } });
    ep.forEach((p, i) => { for (let j = 0; j < 2; j++) { const id = Math.round(p[4] * 50) + j * 7, r = p[2] * (0.014 + 0.036 * hash(id) ** 1.5), x = p[0] + jj(id * 3, p[2] * 0.12), y = p[1] + jj(id * 2, r * 0.4); bub += cur(oval(x, y, r * 1.9, r * 0.62, id, 7)); } });
    s += F(poly(e.face([...edge.map(([x, y, z]) => [x, y, z - 0.14]), [xZ, 0.02, WZ], [xA, 0.02, WZ]])), mix(M.snowD, M.waterD, 0.35), 0.75) + F(d, dk) + F(gB, mix(li, dk, 0.4), 0.9) + F(gA, g ? mix(li, E.sea, g * 0.75) : li, 0.95) + L(cur(ep, false), M.foam, w * 1.3) + twice(bub, mix(M.foam, M.water, 0.5), M.foam, m * 0.011); }
  // over the stones: one curved body with tears in it, streaks running down, foam that rolls over the edge and boils at the foot
  const k0 = ss(u, 0.02, 0.4), tear = (x) => { const v = 0.55 * Math.sin(x * 2.1 + 1) + 0.3 * Math.sin(x * 5.3 + 0.4) + 0.25 * Math.sin(x * 9.7), a = clamp((v + 1.35 * k0 - 0.12) / 0.35); return a; }, X2 = []; xs.forEach((x, i) => { X2.push(x); if (i < xs.length - 1 && e.xy(x, 0.5, WZ)?.[2] > 150) X2.push((x + xs[i + 1]) / 2); });
  const runs = []; let run = []; for (const x of X2) { if (tear(x) > 0.05) run.push(x); else { if (run.length > 1) runs.push(run); run = []; } } if (run.length > 1) runs.push(run);
  const bul = (y) => 0.1 + 0.13 * Math.sin(PI * clamp(1 - y)), pt3 = (x, y) => e.xy(x, y, WZ - bul(y)); let body = "", lit = "", st = "", st2 = "", fo = "", foot = "";
  for (const R of runs) { const top = R.map((x) => e.xy(x, topY(x) + 0.13, WZ + 0.28)), brow = R.map((x) => pt3(x, topY(x) + 0.05 + 0.02 * Math.sin(x * 9 + t * 5))), low = R.map((x) => { const y = 1 - tear(x); return pt3(x, y < 0.12 ? -0.02 : y * 0.95 + 0.05 * Math.sin(x * 21 + t * 3)); }); if ([...top, ...brow, ...low].some((q2) => !q2)) continue;
    body += poly([...top, ...low.slice().reverse()]); lit += poly([...brow.map((p) => [p[0], p[1] + p[2] * 0.03]), ...brow.map((p, i) => [p[0], lerp(p[1], low[i][1], 0.26 + 0.12 * Math.sin(R[i] * 7 + t * 2))]).reverse()]);
    brow.forEach((p, i) => { const r = p[2] * (0.04 + 0.03 * hash(Math.round(R[i] * 9) * 1.3) + 0.01 * Math.sin(t * 5 + R[i] * 8)); const id = Math.round(R[i] * 9); fo += cur(oval(p[0], p[1] - r * 0.1, r * 2.1, r, id, 7)); }); }
  const wd = (m0, k) => m0 * (0.012 + 0.03 * k ** 2);
  X2.forEach((x, i) => { const a = tear(x); if (a < 0.2) return; const m0 = e.xy(x, 0.5, WZ)?.[2] ?? 0; if (m0 < 60 && Math.round(x * 100) % 4) return; for (let j = 0; j < 2; j++) { const id = Math.round(x * 50) + j * 7, xx = x + j * 0.055 + jj(id, 0.03), h2 = hash(id * 1.3), ph = (t * (1.3 + 0.8 * hash(id)) + h2) % 1, yT = topY(x), len = 0.22 + 0.4 * hash(id * 3), y0 = lerp(yT + len * 0.6, -0.1, ph), yb = 1 - a, p = [0, 0.34, 0.7, 1].map((v) => pt3(xx + 0.02 * Math.sin(y0 * 6 + v * 3 + id), clamp(y0 - v * len, yb, yT))); if (p.some((q2) => !q2) || p[3][1] - p[0][1] < m0 * 0.05) continue; const d = tap(p, wd(m0, h2) * 0.4, wd(m0, h2) * 0.25, wd(m0, h2) * 1.7, id); if (h2 > 0.62) st += d; else st2 += d; }
    if (a > 0.85) for (let j = 0; j < 2; j++) { const id = Math.round(x * 50) * 3 + j, y = 0.02 + 0.14 * hash(id) * Math.abs(Math.sin(t * (3 + 2 * hash(id * 3)) + id)), p = e.xy(x + jj(id, 0.1), y, WZ - 0.3 - 0.12 * hash(id * 5)), r = m0 * (0.03 + 0.05 * hash(id * 7)); if (!p) continue; foot += cur(oval(p[0], p[1], r * 1.7, r * 0.85, id, 7)); } });
  const lc = g ? mix(li, E.seaM, 0.6 * g) : li, fc2 = g ? mix(M.foam, E.sea, 0.22 * g) : M.foam;
  return s + F(body, dk, 0.95) + F(lit, mix(dk, lc, 0.5), 0.9) + F(st2, lc, 0.95) + F(st, fc2, 0.85) + twice(fo, mix(fc2, M.water, 0.5), fc2, m * 0.03) + twice(foot, mix(fc2, M.water, 0.55), fc2, m * 0.022);
}
// ================================================================= the small white wooden church
const CH = G.church, TW = G.tower, WINZ = [3.8, 7.5, 11.2], WIN = { w: 0.86, y0: 1.35, y1: 3.0 };
const SCREEN = [[CH.x, 3.85, 8.1], [CH.x, 3.85, 10.6], [CH.x, 0.5, 10.6], [CH.x, 0.5, 8.1]];
function church(e, t) {
  const { c, fp, xy, line } = e, xb = CH.x - CH.w, xr = CH.x - CH.w / 2, [z0, z1] = CH.z, day = dayOf(); const all = [[CH.x, 0, z0], [CH.x, 0, z1], [TW.x[1], TW.h, TW.z[1]], [TW.x[0], 0, TW.z[1]], [-8.2, TW.spire, 14.6], [xb, 2, z0]].map((p) => e.xy(...p)).filter(Boolean); if (!all.length || all.every((q) => q[0] < -80) || all.every((q) => q[0] > 1160)) return "";
  const mm = e.xy(CH.x, 2, clamp(c.z, z0, z1))?.[2] ?? 120, w = lw(mm, 1), wl = mix(M.chw, M.chwS, 0.14), shd = mix(M.chwS, M.chwD, 0.25), rf = mix(M.roof, M.tar, 0.35), pl = (p, close) => poly(line(p), close);
  // shingles on a roof face: P(u along, v up) -> world
  const shingles = (P0, nu, nv, sd, snowV) => { let ro = "", ti = "", li = "", sn = []; for (let j = 1; j < nv; j++) ro += pl(Array.from({ length: 7 }, (_, i) => P0(i / 6, j / nv + jj(sd + j * 5 + i, 0.004))), false); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = hash(sd + j * 37 + i * 3.1), u = (i + 0.5 * (j % 2) + 0.2 * k) / nu; if (k < 0.5) ti += pl([P0(u, j / nv), P0(u, (j + 0.9) / nv)], false); if (k > 0.86) li += fp([P0(u, j / nv), P0(u + 0.9 / nu, j / nv), P0(u + 0.9 / nu, (j + 0.92) / nv), P0(u, (j + 0.92) / nv)]); } return F(li, mix(rf, M.roofL, 0.5), 0.7) + L(ro, M.roofD, w * 0.55) + L(ti, M.roofD, w * 0.42, 0.85); };
  const boards = (P0, n, sd) => { let a = "", b = "", v = ""; for (let j = 1; j < n; j++) { const y = j / n; a += pl([P0(0, y), P0(1, y)], false); if (j % 2) b += pl([P0(0.02 + 0.3 * hash(sd + j), y - 0.012), P0(0.35 + 0.6 * hash(sd + j * 3), y - 0.012)], false); for (let i = 0; i < 3; i++) { const u = hash(sd + j * 7 + i * 3); v += pl([P0(u, y), P0(u, y + 1 / n)], false); } } return L(a, M.chwS, w * 0.6, 0.85) + L(b, M.chwL, w * 0.6, 0.9) + L(v, M.chwS, w * 0.5, 0.8); };
  const nave = () => {
    let s = ""; const ov = 0.22, ey = CH.eaves, ry = CH.ridge, slope = (ry - ey) / (CH.w / 2), xe = CH.x + ov, ye = ey - ov * slope;
    // gable end that looks at us
    for (const [z, vis, sg] of [[z0, c.z < z0, -1], [z1, c.z > z1, 1]]) if (vis) { const G0 = [[CH.x, 0, z], [CH.x, ey, z], [xr, ry, z], [xb, ey, z], [xb, 0, z]], d = fp(G0); if (!d) continue; let ln = ""; for (let i = 1; i < 26; i++) { const x = lerp(xb, CH.x, i / 26), y = ey + slope * (CH.w / 2 - Math.abs(x - xr)); ln += pl([[x, 0.4, z], [x, y, z]], false); }
      const W2 = (x, y) => [x, y, z + 0.03 * sg]; s += FS(d, shd, w) + L(ln, M.chwD, w * 0.6, 0.6) + F(fp([[xb, 0, z], [CH.x, 0, z], [CH.x, 0.42, z], [xb, 0.42, z]]), M.stoneD) + L(pl([[xb, 0.42, z], [CH.x, 0.42, z]], false), E.ink, w * 0.7);
      if (sg < 0) { const dr = [[xr - 0.75, 0.35], [xr - 0.75, 2.3], [xr, 2.75], [xr + 0.75, 2.3], [xr + 0.75, 0.35]]; s += FS(fp(dr.map(([x, y]) => W2(xr + (x - xr) * 1.18, y * 1.04))), M.chw, w * 0.9) + FS(fp(dr.map(([x, y]) => W2(x, y))), M.crossD, w * 0.9) + L(pl([W2(xr, 0.35), W2(xr, 2.74)], false) + pl([W2(xr - 0.38, 0.5), W2(xr - 0.38, 2.4)], false) + pl([W2(xr + 0.38, 0.5), W2(xr + 0.38, 2.4)], false), E.ink, w * 0.6) + FS(fp([W2(xr - 1.1, 0), W2(xr + 1.1, 0), W2(xr + 1.0, 0.34), W2(xr - 1.0, 0.34)]), M.snow, w * 0.8);
        const o0 = xy(xr, 4.75, z); if (o0) { const R = o0[2] * 0.42; s += FS(cur(oval(o0[0], o0[1], R * 1.2 * Math.abs(Math.cos(c.head * RAD)), R * 1.2, 1, 12, 0)), M.chw, w * 0.9) + FS(cur(oval(o0[0], o0[1], R * 0.85 * Math.abs(Math.cos(c.head * RAD)), R * 0.85, 1, 12, 0)), M.winC, w * 0.8); } } }
    // the long white wall
    if (c.x > CH.x) { const P0 = (u, v) => [CH.x, lerp(0.42, ey, v), lerp(z0, z1, u)], d = fp([P0(0, 0), P0(1, 0), P0(1, 1), P0(0, 1)]); if (d) {
      s += F(d, wl) + clipTo(d, F(fp([P0(0, 1), P0(1, 1), P0(1, 0.9), P0(0, 0.9)]), shd, 0.85) + F([0.12, 0.43, 0.71, 0.93].map((u, i) => fp([P0(u - 0.05, 0.9), P0(u + 0.04, 0.9), P0(u + 0.02 + jj(i, 0.02), 0.35 + 0.3 * hash(i)), P0(u - 0.03, 0.42 + 0.25 * hash(i + 4))])).join(""), M.chwS, 0.16) + boards(P0, 18, 5));
      // corner boards, foot of stones, drifted snow
      for (const u of [0, 1]) s += FS(fp([P0(u ? 0.982 : 0, -0.02), P0(u ? 1 : 0.018, -0.02), P0(u ? 1 : 0.018, 1), P0(u ? 0.982 : 0, 1)]), M.chwL, w * 0.7);
      s += FS(fp([[CH.x, 0, z0], [CH.x, 0, z1], [CH.x, 0.42, z1], [CH.x, 0.42, z0]]), M.stoneD, w * 0.8); let st = ""; for (let i = 0; i < 26; i++) { const a = lerp(z0, z1, i / 26), b = lerp(z0, z1, (i + 0.93) / 26), p = [[a, 0.05], [b, 0.03], [b, 0.37], [a + 0.03, 0.39]].map(([z, y]) => xy(CH.x, y, z)); if (p.every(Boolean) && p[0][0] > -200 && p[0][0] < 1280) st += cur(p, true, 0.3); } s += F(st, mix(M.stone, M.stoneD, 0.35));
      // three windows with pointed heads
      for (const [i, zc] of WINZ.entries()) { const h = WIN.w / 2, A = (g, y) => [[zc - h - g, WIN.y0 - g], [zc + h + g, WIN.y0 - g], [zc + h + g, WIN.y1 - 0.42 + g * 0.6], [zc + h * 0.62 + g * 0.8, WIN.y1 - 0.12 + g], [zc, WIN.y1 + 0.1 + g * 1.5], [zc - h * 0.62 - g * 0.8, WIN.y1 - 0.12 + g], [zc - h - g, WIN.y1 - 0.42 + g * 0.6]].map(([z, yy]) => [CH.x + 0.01, yy, z]), out = fp(A(0.15)), inn = fp(A(0)); if (!out) continue; const V = (z, y) => [CH.x + 0.01, y, z];
        s += FS(out, M.chwL, w * 0.85) + FS(inn, M.winC, w * 0.8) + clipTo(inn, F(fp([V(zc - h, WIN.y1 + 0.2), V(zc + h, WIN.y1 + 0.2), V(zc + h, 2.2), V(zc - h, 2.7)]), mix(M.winC, M.sky2, 0.42), 0.7) + F(fp([V(zc - h * 0.8, 1.4), V(zc - h * 0.4, 1.4), V(zc + h * 0.5, 2.9), V(zc + h * 0.1, 2.9)]), mix(M.winC, M.sky2, 0.6), 0.5)) + L(pl([V(zc, WIN.y0), V(zc, WIN.y1 + 0.1)], false) + pl([V(zc - h, 1.86), V(zc + h, 1.86)], false) + pl([V(zc - h, 2.4), V(zc + h, 2.4)], false) + pl([V(zc, WIN.y1 - 0.45), V(zc - h * 0.6, WIN.y1 - 0.12)], false) + pl([V(zc, WIN.y1 - 0.45), V(zc + h * 0.6, WIN.y1 - 0.12)], false), E.ink, w * 1.9) + L(pl([V(zc, WIN.y0), V(zc, WIN.y1 + 0.1)], false) + pl([V(zc - h, 1.86), V(zc + h, 1.86)], false) + pl([V(zc - h, 2.4), V(zc + h, 2.4)], false) + pl([V(zc, WIN.y1 - 0.45), V(zc - h * 0.6, WIN.y1 - 0.12)], false) + pl([V(zc, WIN.y1 - 0.45), V(zc + h * 0.6, WIN.y1 - 0.12)], false), M.chw, w * 1.0);
        const X = CH.x + 0.12, sl = [[-0.68, 1.13], [-0.66, 1.25], [-0.4, 1.36], [0, 1.4], [0.4, 1.35], [0.66, 1.25], [0.68, 1.13], [0.3, 1.1], [-0.3, 1.12]].map(([z, y]) => xy(X, y, zc + z)); if (sl.every(Boolean)) s += FS(fp([[X, 1.02, zc - 0.66], [X, 1.02, zc + 0.66], [X, 1.17, zc + 0.66], [X, 1.17, zc - 0.66]]), M.chw, w * 0.8) + F(cur(sl, true, 0.4), M.snowL) + F(cur(sl.slice(6).concat(sl.slice(0, 2)), true, 0.3), M.snowS, 0.9) + L(cur(sl.slice(0, 7), false), E.ink, w * 0.6);
      }
      // roof side that looks at us, with the snow that has slid down to the eaves
      const R0 = (u, v) => [lerp(xe, xr, v), lerp(ye, ry, v), lerp(z0 - 0.25, z1 + 0.15, u)], rd = fp([R0(0, 0), R0(1, 0), R0(1, 1), R0(0, 1)]);
      if (rd) { const wave = (v0, a, sd, n = 22) => Array.from({ length: n + 1 }, (_, i) => R0(i / n, v0 + a * Math.sin(i * 0.9 + sd) + jj(sd + i * 1.7, a * 0.8))), top = [...wave(0.6, 0.06, 3), R0(1, 1.0), R0(0, 1.0)], low = [...wave(0.27, 0.05, 8), R0(1, 0), R0(0, 0)], topS = [...wave(0.6, 0.06, 3), ...wave(0.655, 0.06, 3).reverse()], lowS = [...wave(0.02, 0.0, 8), ...wave(0.075, 0.012, 9).reverse()];
        s += FS(rd, rf, w) + clipTo(rd, shingles(R0, 46, 17, 7) + F(fp(top), mix(M.snow, M.snowL, 0.3)) + F(fp(topS), M.snowS) + F(fp(low), M.snow) + F(fp(lowS), M.snowS) + L(poly(line(wave(0.6, 0.06, 3)), false) + poly(line(wave(0.27, 0.05, 8)), false), E.ink, w * 0.7)) + L(pl([R0(0, 1), R0(1, 1)], false), E.ink, w * 1.1);
        // the snow's hanging lip and icicles on the eaves
        const lp = Array.from({ length: 45 }, (_, i) => { const u = i / 44, p = R0(u, 0); return xy(p[0], p[1] - 0.1 - 0.07 * hash(i * 3.1), p[2]); }), up = Array.from({ length: 45 }, (_, i) => { const p = R0(i / 44, 0.0); return xy(p[0], p[1] + 0.12, p[2]); }); if ([...lp, ...up].every(Boolean)) { let ic = ""; lp.forEach((p, i) => { if (hash(i * 7.7) < 0.45) return; const l = p[2] * (0.1 + 0.3 * hash(i * 2.3) ** 2), v = p[2] * 0.022; ic += `M${r1(p[0] - v)},${r1(p[1] - 3)}L${r1(p[0])},${r1(p[1] + l)}L${r1(p[0] + v)},${r1(p[1] - 3)}z`; }); s += FS(ic, mix(M.snowL, M.waterL, 0.25), w * 0.45) + F(poly(up.concat(lp.slice().reverse())), M.snowL) + F(poly(lp.map((p) => [p[0], p[1] - p[2] * 0.06]).concat(lp.slice().reverse())), M.snowS) + L(cur(lp, false, 0.4), E.ink, w * 0.85); } } } }
    // bargeboards on the gable that looks at us
    for (const [z, vis] of [[z0 - 0.25, c.z < z0], [z1 + 0.15, c.z > z1]]) if (vis) for (const v of [-1, 1]) { const e0 = [xr + v * (CH.w / 2 + ov), ye, z], r0 = [xr, ry, z]; s += FS(fp([e0, r0, [r0[0], r0[1] - 0.3, z], [e0[0], e0[1] - 0.24, z]]), M.chwL, w * 0.8) + FS(fp([[e0[0] + v * 0.05, e0[1] - 0.03, z], [r0[0], r0[1] + 0.02, z], [r0[0], r0[1] + 0.2, z], [e0[0] + v * 0.05, e0[1] + 0.15, z]]), M.snowL, w * 0.7); }
    return s;
  };
  const tower = () => {
    const [x0, x1] = TW.x, [a0, a1] = TW.z, H = TW.h, xc = (x0 + x1) / 2, zc = (a0 + a1) / 2; let s = "";
    const wallF = (P0, col, sd) => { const d = fp([P0(0, 0), P0(1, 0), P0(1, 1), P0(0, 1)]); if (!d) return ""; let ln = ""; for (let i = 1; i < 14; i++) ln += pl([P0(i / 14, 0), P0(i / 14, 1)], false); const Y = (y) => y / H, sp = (u0, u1, y0, y1) => [P0(u0, Y(y0)), P0(u1, Y(y0)), P0(u1, Y(y1)), P0(u0, Y(y1))];
      let o = FS(d, col, w) + L(ln, sd === 1 ? M.chwS : M.chwD, w * 0.55, 0.75) + F(fp(sp(0, 1, 0, 0.42)), M.stoneD) + FS(fp(sp(0, 0.05, 0.42, H)), M.chwL, w * 0.6) + FS(fp(sp(0.95, 1, 0.42, H)), M.chwL, w * 0.6) + FS(fp(sp(-0.02, 1.02, 5.25, 5.5)), M.chwL, w * 0.7) + F(fp(sp(-0.02, 1.02, 5.5, 5.62)), M.snowL);
      // the opening with the bell
      const op0 = [[0.24, 5.85], [0.76, 5.85], [0.76, 6.85], [0.66, 7.2], [0.5, 7.4], [0.34, 7.2], [0.24, 6.85]], big = op0.map(([u, y]) => P0(0.5 + (u - 0.5) * 1.24, Y(6.6 + (y - 6.6) * 1.16))), hole = op0.map(([u, y]) => P0(u, Y(y))); o += FS(fp(big), M.chwL, w * 0.8) + FS(fp(hole), mix(M.winC, E.ink, 0.35), w * 0.8);
      const q = xy(...P0(0.5, Y(7.05))), q2 = xy(...P0(0.6, Y(7.05))); if (q && q2) { const k = q[2], f = Math.max(0.25, Math.abs(q2[0] - q[0]) / (k * 0.32)), sw = 0.03 * Math.sin(t * 1.1), B = (u, y) => [q[0] + (u + sw * y) * k * f, q[1] + y * k], bell = [[-0.07, 0.03], [0.07, 0.03], [0.15, 0.13], [0.19, 0.42], [0.29, 0.6], [0.29, 0.66], [-0.29, 0.66], [-0.29, 0.6], [-0.19, 0.42], [-0.15, 0.13]].map((p) => B(...p)); o += clipTo(fp(hole), L(poly([P0(0.24, Y(7.0)), P0(0.76, Y(7.0))].map((p) => xy(...p) ?? q), false), M.crossD, k * 0.09) + FS(cur(bell, true, 0.35), mix(M.barrel, M.hammer, 0.35), w * 0.8) + F(cur([B(-0.14, 0.14), B(-0.08, 0.13), B(-0.12, 0.42), B(-0.19, 0.58), B(-0.24, 0.58), B(-0.17, 0.4)], true, 0.4), mix(M.barrelL, M.hammerL, 0.4)) + FS(cur(oval(B(0, 0.7)[0], B(0, 0.7)[1], k * 0.055 * f, k * 0.055, 3, 8, 0)), E.ink, 1)); }
      // small round window below
      const r = xy(...P0(0.5, Y(3.5))); if (r) o += FS(cur(Array.from({ length: 12 }, (_, i) => xy(...P0(0.5 + 0.13 * Math.cos(i * PI / 6), Y(3.5 + 0.42 * Math.sin(i * PI / 6)))) ?? r)), M.chwL, w * 0.8) + FS(cur(Array.from({ length: 12 }, (_, i) => xy(...P0(0.5 + 0.085 * Math.cos(i * PI / 6), Y(3.5 + 0.28 * Math.sin(i * PI / 6)))) ?? r)), M.winC, w * 0.8); return o; };
    if (c.z < a0) s += wallF((u, v) => [lerp(x0, x1, u), v * H, a0], shd, 2); if (c.z > a1) s += wallF((u, v) => [lerp(x1, x0, u), v * H, a1], mix(wl, shd, 0.35), 2); if (c.x > x1) s += wallF((u, v) => [x1, v * H, lerp(a0, a1, u)], wl, 1);
    // the pointed roof: a flared foot, then steep to the vane
    const g = 0.32, y0 = H - 0.12, y1 = H + 0.95, k1 = 0.74, ring = (y, k) => [[xc - (TW.x[1] - xc + g) * k, y, zc - (a1 - zc + g) * k], [xc + (TW.x[1] - xc + g) * k, y, zc - (a1 - zc + g) * k], [xc + (TW.x[1] - xc + g) * k, y, zc + (a1 - zc + g) * k], [xc - (TW.x[1] - xc + g) * k, y, zc + (a1 - zc + g) * k]], A = ring(y0, 1), B = ring(y1, k1), ap = [xc, TW.spire, zc];
    for (const [i, vis, dk] of [[0, c.z < a0, 1], [2, c.z > a1, 0.6], [1, c.x > x1, 0]]) { if (!vis) continue; const j = (i + 1) % 4, col = mix(rf, M.roofD, 0.55 * dk), P0 = (u, v) => { const l = (p, q) => p.map((k, n) => lerp(k, q[n], u)), lo = l(A[i], A[j]), md = l(B[i], B[j]), vb = 0.17; return v < vb ? lo.map((k, n) => lerp(k, md[n], v / vb)) : md.map((k, n) => lerp(k, ap[n], (v - vb) / (1 - vb))); }, d = fp([A[i], A[j], B[j], ap, B[i]]); if (!d) continue; let rows = "", ti = ""; for (let v = 1; v < 24; v++) { rows += pl([P0(0, v / 24), P0(0.5, v / 24 - 0.004), P0(1, v / 24)], false); for (let u = 1; u < 9; u++) if (hash(v * 9 + u * 3 + i) > 0.45) { const uu = (u + (v % 2) * 0.5) / 9; ti += pl([P0(uu, v / 24), P0(uu, (v + 0.9) / 24)], false); } }
      const sn = [P0(0, 0), P0(1, 0), P0(1, 0.13), P0(0.8, 0.1), P0(0.6, 0.155), P0(0.42, 0.11), P0(0.22, 0.17), P0(0, 0.12)], s2 = dk ? [P0(0, 0.4), P0(0.2, 0.42), P0(0.3, 0.56), P0(0.16, 0.7), P0(0, 0.78)] : [P0(1, 0.3), P0(0.76, 0.34), P0(0.62, 0.47), P0(0.78, 0.6), P0(0.7, 0.74), P0(1, 0.86)];
      s += FS(d, col, w) + clipTo(d, L(rows, M.roofD, w * 0.55) + L(ti, M.roofD, w * 0.4, 0.8) + FS(fp(sn), M.snow, w * 0.6) + F(fp([P0(0, 0), P0(1, 0), P0(1, 0.035), P0(0, 0.03)]), M.snowS) + F(fp(s2), mix(M.snow, M.snowS, 0.3), 0.85)) + L(d, E.ink, w); }
    // knob and vane
    const v0 = xy(xc, TW.spire - 0.1, zc); if (v0) { const k = v0[2], [X, Yy] = v0, tn = Math.cos(0.5 + 0.35 * Math.sin(t * 0.5) + 0.1 * Math.sin(t * 1.7)); s += L(`M${r1(X)},${r1(Yy)}V${r1(Yy - k * 1.15)}`, E.ink, w * 1.6) + FS(cur(oval(X, Yy - k * 0.14, k * 0.13, k * 0.13, 1, 10, 0)), mix(M.barrel, M.hammerL, 0.3), w * 0.8); const V = (u, y) => [X + u * k * tn, Yy - k * y]; s += FS(cur([V(-0.62, 0.78), V(-0.3, 0.66), V(0.1, 0.62), V(0.42, 0.72), V(0.62, 0.6), V(0.58, 0.8), V(0.66, 1.0), V(0.42, 0.87), V(0.1, 0.96), V(-0.3, 0.92)], true, 0.4), mix(M.barrelL, M.hammer, 0.4), w * 0.8); }
    return s;
  };
  const first = c.z < TW.z[0]; let s = F(e.fc([[CH.x, 0, z0 - 0.4], [CH.x + 0.75, 0, z0 + 1], [CH.x + 0.55, 0, 6], [CH.x + 0.9, 0, 9], [CH.x + 0.6, 0, z1], [CH.x, 0, z1 + 0.5], [CH.x - 1, 0, z1], [CH.x - 1, 0, z0]], 0.4), mix(M.snowS, M.snowD, 0.35), 0.8);
  s += first ? tower() + nave() : nave() + tower();
  // snow blown up against the long wall
  if (c.x > CH.x) { const N = 30, up = Array.from({ length: N + 1 }, (_, i) => xy(CH.x + 0.05, 0.16 + 0.2 * hash(i * 3.3) * (0.5 + 0.5 * Math.sin(i * 0.8)) + 0.14 * (0.5 + 0.5 * Math.sin(i * 0.55)), lerp(z0 - 0.3, z1 + 0.3, i / N))), lo = Array.from({ length: N + 1 }, (_, i) => xy(CH.x + 0.5, 0, lerp(z0 - 0.5, z1 + 0.5, i / N))); if ([...up, ...lo].every(Boolean)) s += F(cur(up, false) + "L" + poly(lo.slice().reverse(), false).slice(1) + "Z", M.snow) + F(poly(up.map((p, i) => [lerp(p[0], lo[i][0], 0.55), lerp(p[1], lo[i][1], 0.55)]).concat(lo.slice().reverse())), M.snowS, 0.8) + L(cur(up, false), E.ink, w * 0.7); }
  return s;
}
// ================================================================= two crooked birches, white bark with black scars, hoar frost in the twigs
const BIRCH = [{ x: -4.8, z: 16.3, h: 6.4, s: 3, l: 0.55 }, { x: -3.95, z: 17.2, h: 5.0, s: 8, l: -0.5 }];
function birch(e, B, t) {
  if (!e.inside(B.x, B.z, 2.6)) return ""; const q0 = e.xy(B.x, 0, B.z); if (!q0 || q0[3] < 1.2) return ""; const m = q0[2], w = lw(m, 0.95), sw = 0.02 * Math.sin(t * 0.8 + B.s), R = e.c, S = (u, y) => [q0[0] + (u + sw * y * 0.3) * m, q0[1] - y * m]; let s = "", br = "", tw = "", fr = "";
  const trunk = Array.from({ length: 9 }, (_, i) => { const v = i / 8; return [B.l * Math.sin(v * 2.6) * 1.15 + 0.16 * Math.sin(v * 9 + B.s), v * B.h]; }), at = (v) => { const p = clamp(v) * 8, i = Math.min(7, Math.floor(p)); return [lerp(trunk[i][0], trunk[i + 1][0], p - i), lerp(trunk[i][1], trunk[i + 1][1], p - i)]; };
  const far = q0[3] > 9, nt = far ? 4 : 7; for (let j = 0; j < 15; j++) { const v = 0.3 + 0.68 * j / 15, [u, y] = at(v), sd = j % 2 ? 1 : -1, l = (1.75 - 1.1 * v) * (0.7 + 0.5 * hash(B.s + j)), p = [[u, y], [u + sd * l * 0.35, y + l * 0.38], [u + sd * l * 0.75, y + l * 0.5], [u + sd * l * 1.1, y + l * 0.25 - 0.1 * j / 15]]; br += tap(p.map((k) => S(...k)), m * 0.055 * (1.15 - v), m * 0.012, 0, j);
    for (let i = 0; i < nt; i++) { const f = 0.35 + 0.65 * i / (nt - 1), a = p[Math.min(2, Math.floor(f * 3))], b = p[Math.min(3, Math.floor(f * 3) + 1)], g = f * 3 - Math.floor(f * 3), X = lerp(a[0], b[0], g), Y0 = lerp(a[1], b[1], g), dl = 0.35 + 0.5 * hash(B.s * 7 + j * 5 + i), dx = sd * 0.12 + jj(B.s + j * 3 + i, 0.16), k = [S(X, Y0), S(X + dx * 0.7, Y0 - dl * 0.4), S(X + dx, Y0 - dl)]; tw += poly(k, false); if ((i + j) % 2) fr += poly([S(X + dx * 0.35, Y0 - dl * 0.14), S(X + dx * 0.74, Y0 - dl * 0.5)], false); } }
  const bark = mix(M.chw, M.chwS, 0.3), T = trunk.map((p) => S(...p)), d = tap(T, m * 0.32, m * 0.05, m * 0.02, B.s); s += L(tw, mix(M.crossD, E.ink, 0.3), clamp(m * 0.012, 0.9, 3), 0.95) + F(br, mix(M.crossD, E.ink, 0.3)) + L(fr, M.snowL, clamp(m * 0.014, 1, 3.4), 0.7) + FS(d, bark, w);
  let sc = ""; const nb = far ? 15 : 26; for (let j = 0; j < nb; j++) { const v = 0.02 + 0.93 * j / nb, [u, y] = at(v), wd = 0.15 * (1 - v * 0.8), sd = hash(B.s + j * 3) > 0.5 ? 1 : -1, l = wd * (0.7 + 0.9 * hash(B.s + j)); sc += poly([S(u + sd * wd, y + 0.03), S(u + sd * (wd - l), y), S(u + sd * wd, y - 0.045)]); } s += clipTo(d, F(tap(T.map((p) => [p[0] - m * 0.09, p[1]]), m * 0.17, m * 0.03, 0, 2), M.chwD, 0.55) + F(sc, mix(M.crossD, E.ink, 0.5)) + L(poly(T.map((p) => [p[0] + m * 0.11 * (1 - (q0[1] - p[1]) / m / B.h), p[1]]), false), M.chwL, w * 1.2));
  return s + F(cur([[q0[0] - m * 0.5, q0[1] + m * 0.06], [q0[0] - m * 0.24, q0[1] - m * 0.14], [q0[0], q0[1] - m * 0.2], [q0[0] + m * 0.25, q0[1] - m * 0.11], [q0[0] + m * 0.5, q0[1] + m * 0.06], [q0[0], q0[1] + m * 0.11]]), M.snow) + F(cur([[q0[0] - m * 0.5, q0[1] + m * 0.06], [q0[0], q0[1] - m * 0.02], [q0[0] + m * 0.5, q0[1] + m * 0.06], [q0[0], q0[1] + m * 0.11]]), M.snowS);
}
// ================================================================= the morning after: kelp, broken boards
const KELP = Array.from({ length: 26 }, (_, i) => ({ x: [2.6, -2.2, 1.7, 3.4, -1.9, 2.3][i % 6] + jj(i * 3.7, 0.7), z: 19.4 - 1.9 * (i / 26) ** 1.4 * 9 * 0.6 + jj(i * 5.1, 0.4), a: hash(i * 7.1) * 360, k: 0.6 + 0.7 * hash(i * 2.9), s: i * 13, b: i % 5 === 2 })).filter((k) => k.z < 19.95 && !inRect(k.x, k.z, [-1.2, 1.5], FZ, 0.5) && !(k.x > -1.1 && k.x < 1.45));
function kelp(e, K, u) {
  if (!e.inside(K.x, K.z, 0.9)) return ""; const s = Math.sin(K.a * RAD), k = Math.cos(K.a * RAD), T = (a, b, y = 0.02) => [K.x + (a * k - b * s) * K.k * u, y, K.z + (a * s + b * k) * K.k * u], q = e.xy(K.x, 0, K.z); if (!q || q[3] < 1.5) return ""; const m = q[2], w = lw(m, 0.7); let o = "";
  if (K.b) { const h = 0.035, a = [T(-0.62, -0.09, h), T(0.5, -0.1, h), T(0.62, -0.03, h), T(0.48, 0.02, h), T(0.58, 0.09, h), T(-0.6, 0.09, h)], b = a.map((p) => [p[0], 0, p[2]]); return F(e.fc([T(-0.7, -0.15, 0), T(0.6, -0.16, 0), T(0.6, 0.14, 0), T(-0.7, 0.14, 0)]), mix(M.snowS, M.snowD, 0.5), 0.8) + FS(e.fp(b), M.lidDD, w) + FS(e.fp(a), M.lid, w) + L(poly(e.line([T(-0.55, 0.03, h), T(0.1, 0.02, h), T(0.4, 0.05, h)]), false) + poly(e.line([T(-0.5, -0.05, h), T(0.3, -0.05, h)]), false), M.lidDD, w * 0.7) + F(e.fc([T(-0.6, 0.05, h), T(-0.3, 0.02, h), T(-0.1, 0.07, h), T(-0.4, 0.09, h)]), M.snowL); }
  let sh = "", d = "", dl = "", hl = ""; for (let j = 0; j < (m < 150 ? 3 : 5); j++) { const b0 = jj(K.s + j, 0.25), l = 0.5 + 0.5 * hash(K.s + j * 3), P = Array.from({ length: 7 }, (_, i) => { const v = i / 6; return [-0.45 + v * l * 1.5, b0 + 0.16 * Math.sin(v * 5 + K.s + j) + jj(j * 7 + K.s, 0.3) * v]; }), W = (v) => 0.05 * Math.sin(PI * clamp(0.1 + v * 0.88)) * (1 + 0.35 * Math.sin(v * 23 + j)), A = P.map(([a, b], i) => T(a, b - W(i / 6))), B = P.map(([a, b], i) => T(a, b + W(i / 6))).reverse(), c = e.fc([...A, ...B], 0.6); if (!c) continue; sh += e.fc([...A, ...B].map(([a, , b]) => [a + 0.02, 0, b - 0.05])); if (j % 2) d += c; else dl += c; const mid = e.line(P.map(([a, b]) => T(a, b))); if (mid.length > 2 && m > 110) hl += tap(mid, 1, 1, m * 0.012, j); }
  return F(sh, mix(M.snowS, M.snowD, 0.6), 0.8) + FS(d, M.kelpD, w * 0.8) + FS(dl, M.kelp, w * 0.8) + F(hl, M.kelpL, 0.9);
}
// kelp that hangs over the wall
function wallKelp(e, u, t) { let s = ""; for (let i = 0; i < 7; i++) { const x = [-3.4, -1.75, 0.55, 2.1, 3.7, 5.6, -5.5][i], q = e.xy(x, topY(x) + 0.1, WZ - 0.06); if (!q || q[0] < -90 || q[0] > 1170 || e.c.z > WZ) continue; const m = q[2], w = lw(m, 0.7), f = Math.max(0.35, Math.abs(Math.cos(e.c.head * RAD))); for (let j = 0; j < 4; j++) { const l = m * (0.3 + 0.5 * hash(i * 9 + j)) * u, x0 = q[0] + (j - 1.5) * m * 0.085 * f, p = Array.from({ length: 6 }, (_, n) => { const v = n / 5; return [x0 + Math.sin(v * 4 + i + j) * m * 0.03 + v * jj(i + j * 3, m * 0.07), q[1] - m * 0.07 * (1 - v) + l * v]; }); const d = tap(p, m * 0.05, m * 0.02, m * 0.05, i * 5 + j); s += FS(d, j % 2 ? M.kelp : M.kelpD, w * 0.8) + F(tap(p.slice(1, 5).map(([a, b]) => [a - m * 0.012, b]), 1, 1, m * 0.014, j), M.kelpL, 0.85); } } return s; }
// ================================================================= THE YARD
const tally = (k, v) => { const P = globalThis.__P; if (P) P[k] = (P[k] ?? 0) + v.length; return v; };   // size log of the proof tool only
export function yard(cam, t = 0, o = {}) {
  const e = eye(cam), day = dayOf(), near = o.near ?? cam.near ?? 0, gr = (i) => clamp(typeof o.graves === "function" ? o.graves(i) : o.graves ?? 0), ld = (i) => (typeof o.lids === "function" ? !!o.lids(i) : !!o.lids), bare = (i) => (o.bare ? !!o.bare(i) : false), pu = clamp(o.pit ?? 0), ku = clamp(o.kelpOn ?? day), wu = clamp(o.waterOver ?? 0), gl = clamp(o.seaGlow ?? 0), sn = o.snow ?? 0.5 * (1 - day);
  const back = tally("sky", skyBand(e, t, o)) + tally("hills", hills(e)) + (gl > 0.02 ? seaHalo(e, gl, 0.9) : "") + tally("water", water(e, t, o));
  let mid = tally("ground", ground(e, t, o)) + tally("wall", wall(e, t, o)) + (ku > 0.05 ? tally("wallKelp", wallKelp(e, ku, t)) : "") + (o.skipFree || pu >= 0.98 ? "" : freePlace(e)) + tally("over", waterOver(e, t, wu, gl));
  if (pu > 0) mid += tally("pit", pit(e, pu, o));
  mid += tally("church", church(e, t));
  // graves, then everything that stands, from far to near
  const gi = CR.map((C) => C.i).sort((a, b) => e.dist(0.2, G.graveZ(b)) - e.dist(0.2, G.graveZ(a))), list = [], open = (i) => i >= 1 && gr(i) > 0.02;
  for (const i of gi) mid += tally("graves", gr(i) > 0.02 ? broken(e, i, gr(i), t) : (bare(i) ? "" : mound(e, i, ld(i) ? 0.45 : 0)) + (ld(i) ? lyingLid(e, i, cam) : ""));
  mid += F(CR.filter((C) => !open(C.i) && !open(C.i - 1)).map((C) => crossShade(e, C)).join(""), mix(M.snowS, M.snowD, 0.5), 0.42 - 0.1 * day);
  if (ku > 0.05) for (const K of KELP) mid += tally("kelp", kelp(e, K, ku));
  for (const C of CR) { const Z = e.dist(C.x, C.z), v = cam.cut ? ss(Z, cam.cut, cam.cut + 0.35) : 1; if (v > 0.02) list.push([Z, () => { const g = tally("crosses", cross(e, C, t)); return v < 0.99 && g ? `<g opacity="${r1(v * 10) / 10}">${g}</g>` : g; }]); } for (const B of BIRCH) list.push([e.dist(B.x, B.z), () => tally("birch", birch(e, B, t))]);
  list.sort((a, b) => b[0] - a[0]); let front = ""; for (const [Z, f] of list) if (Z < near) front += f(); else mid += f();
  const sc = { dark: M.sky, light: M.snowL, mid: M.snowS };
  if (sn > 0.02) { const so = { power: sn, seed: 5, wind: o.wind ?? 0.18, scene: sc, skip: o.skip, dens: 0.8 }; mid += tally("snow", snowFx(t, { ...so, layer: "back" })); front += snowFx(t, { ...so, layer: "front" }); }
  return { back: RND(back), mid: RND(mid), front: RND(front), light: light(e, t, day, gl), at: (n) => spot(e, n) };
}
function seaHalo(e, g, a) { const p = e.pan(e.c.head > -60 ? clamp(e.c.head, -14, 14) : -30, -1); if (!p) return ""; const id = uid("gl"), r = e.c.f * 0.62; return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${r0(p[0])}" cy="${r0(p[1])}" r="${r0(r)}" gradientTransform="translate(0 ${r0(p[1] * 0.45)}) scale(1 .55)"><stop offset="0" stop-color="${E.sea}" stop-opacity="${r1(a * g * 0.85)}"/><stop offset=".45" stop-color="${E.seaM}" stop-opacity="${Math.round(a * g * 45) / 100}"/><stop offset="1" stop-color="${E.seaD}" stop-opacity="0"/></radialGradient><rect x="-140" y="-140" width="1360" height="2200" fill="url(#${id})" style="mix-blend-mode:screen"/>`; }
function light(e, t, day, gl) {
  let s = ""; if (gl > 0.02) s += `<g opacity=".34">${seaHalo(e, gl, 0.8)}</g>`;
  if (day > 0.1) { const p = e.pan(clamp(-14, e.c.head - 40, e.c.head + 40), 1), id = uid("mo"); if (p) s += `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${r0(p[0])}" cy="${r0(p[1])}" r="${r0(e.c.f * 0.6)}"><stop offset="0" stop-color="#ffb0a0" stop-opacity="${r1(day * 0.3)}"/><stop offset="1" stop-color="#ffb0a0" stop-opacity="0"/></radialGradient><rect x="-140" y="-140" width="1360" height="2200" fill="url(#${id})" style="mix-blend-mode:screen"/>`; }
  return s;
}
// ================================================================= named places
const NAMES = "cross1..12 crossTop1..12 crossArm1..12 grave1..12 lid1..12 free pit hammer heap wall wallL wallR wallFoot screen lean13 bell door moon sea";
function spot(e, name) {
  const o = (p, x = {}) => { const [a, y, z] = p, q = DP.at(e.c, a, y, z); return { x: q.x, y: q.y, m: q.m, Z: q.Z, ...x }; }, qd = (p) => p.map((k) => { const q = o(k); return [q.x, q.y]; });
  if (Array.isArray(name)) return o(name); const m = /^(crossTop|crossArm|cross|grave|lid)(\d+)$/.exec(name);
  if (m && +m[2] >= 1 && +m[2] <= 12) { const i = +m[2], C = CR[i - 1], z = G.graveZ(i), w = G.graveW / 2, le = C.lean * RAD, a = [Math.cos(C.yaw * RAD), Math.sin(C.yaw * RAD)], up = (y) => [C.x + a[0] * y * Math.sin(le), y * Math.cos(le), C.z + a[1] * y * Math.sin(le)];
    if (m[1] === "cross") return o([C.x, 0, C.z]); if (m[1] === "crossTop") return o(up(C.h + 0.15)); if (m[1] === "crossArm") return o(up(C.h * 0.6)); if (m[1] === "grave") return o([GMX, 0, z], { q: qd([[GX[0], 0, z - w], [GX[1], 0, z - w], [GX[1], 0, z + w], [GX[0], 0, z + w]]) });
    const h = hexa(i, 0.2), q = qd(h), A = o([LIDX[0], 0.2, z]), B = o([LIDX[1], 0.2, z]); return o([0.3, 0.2, z], { q, rot: Math.atan2(B.y - A.y, B.x - A.x) / RAD }); }
  const row = (px) => { let b = null; for (let x = WX0; x <= WX1; x += 0.1) { const q = DP.at(e.c, x, topY(x) + 0.08, WZ + 0.1); if (q.Z > 0.3 && (!b || Math.abs(q.x - px) < Math.abs(b.x - px))) b = { ...q, wx: x }; } return b; };
  switch (name) {
    case "free": case "pit": return o([0.15, 0, G.free.z], { q: qd([[FX[0], 0, FZ[0]], [FX[1], 0, FZ[0]], [FX[1], 0, FZ[1]], [FX[0], 0, FZ[1]]]) });
    case "hammer": return o([HAM.x, 0.05, HAM.z]); case "heap": return o([0.2, 0.3, 19.82]); case "wall": return row(540); case "wallL": return row(0); case "wallR": return row(1080); case "wallFoot": { const r = row(540); return o([r.wx, 0, WZ]); }
    case "screen": { const q = qd(SCREEN), sw = q[0][0] > q[1][0]; return o([CH.x, 2.2, 9.35], { q: sw ? [q[1], q[0], q[3], q[2]] : q }); }
    case "lean13": return o([2.15, 0, WZ - 0.28]); case "bell": return o([TW.x[1], 6.6, 14.6]); case "door": return o([CH.x - CH.w / 2, 0, CH.z[0]]);
    case "moon": { const p = e.pan(MOON.az, MOON.el); return p ? { x: p[0], y: p[1], m: 1, Z: 1e4 } : null; } case "sea": { const p = e.pan(e.c.head, -0.5); return { x: p[0], y: p[1], m: 1, Z: 1e4 }; }
  }
  throw new Error(`draug yard: no place "${name}" (have: ${NAMES}, or [x, y, z])`);
}
