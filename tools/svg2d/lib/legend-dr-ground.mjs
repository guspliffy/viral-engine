// The Deacon of Dark River: THE GROUND: wind-shaped snow, one sheet of river ice, turf wall. Designer L1, 22 Dec 2026. Typed from key-I8 (long drifts), key-I4 (lit tongues), key-I1 (plates, gold glints).
// ============================== USAGE ==============================
//   The scene writers do not need this file: the sets (legend-dr-ride / -yard / -grave) call it. DR.mood() first, ids by DR.uid().
//   SNOW   snowField(y0, { y1 1990, seed, rows 6, night 0..1 (0 = key I4 lilac, 1 = key I8 deep), dir 1|-1|0 (wind; 0 = mixed), scal 0..1 (soft bumps on the crests), tilt, k (size), t, spark, x0, x1 })
//          driftEl(xc, yc, w, h, seed, { tone, dir, scal, tilt, ink })   ONE drift: hollow behind, lit crest with a pointed tail and a finger, shade under it.   tones(night) -> { base, lit, hollow, shade, heap }
//          twigs(x, y, h, seed, { bend, t, snow })  frozen grass / twigs with snow tips     sparkles([x0,y0,x1,y1], count, seed, t)     tracks([[x, y], ...], seed, { k, tone })  boot prints along a path
//          snowBank(shift, yH, { seed, sc, tile })  the scrolling river bank (snow only), snow tongues over the ice at its foot
//   ICE    iceSheet({ y0, y1 1980, cam px, v0 = share of the near speed at y0, t, seed, glintX, k, calm })  one dark sheet seen from the side: patches, branching cracks, snow tongues, streaks, all in ONE plane (cam = px the near edge has moved left)
//          riverIce({ vp, F, R, T, dir, vz, seed, t, glintX, zr })  the same ice running to a vanishing point (caller clips it)     plate(cx, cy, w, h, th, seed)  one big angular plate (key-I1 bottom)
//          nearPlates(shift, y, seed)  the broken front edge     goldGlint(x, y, w, h, seed, t)
//   TURF   turfWall([x0, y0, x1, y1], seed)  klambra: slanted sods in herringbone courses, frost, grass     turfFringe(x0, x1, y, len, seed)  hanging grass of the roof edge
import * as DR from "./legend-dr-look.mjs";
const { M, E, hash, lerp, clamp, mix, n, smoothPath, uid } = DR;
const J = (s, a = 1) => (hash(s) * 2 - 1) * a, wrap = (x, p) => ((x % p) + p) % p, PI = Math.PI;
const open = (pts, k = 0.5) => smoothPath(pts, false, k);
const lens = (top, bot, k = 0.5) => open(top, k) + open(bot, k).replace(/^M/, "L") + "Z";
const pc = (pts) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + "Z";
const pl = (pts) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L");
const F_ = (d, c, a = 1) => `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${n(a)}"` : ""}/>`;
const S_ = (d, c, w, a = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${n(a)}"` : ""}/>`;
const vgrad = (id, y0, y1, st) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(y0)}" x2="0" y2="${n(y1)}">${st.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
// ================= SNOW =================
export const tones = (night = 0) => ({ base: mix(mix(M.snowS, M.snow, 0.12), mix(M.snowS, M.snowD, 0.85), night), lit: mix(mix(M.snow, M.snowL, 0.12), mix(M.snowS, M.snow, 0.3), night), hollow: mix(mix(M.snowS, M.snowD, 0.6), mix(M.snowD, M.sky2, 0.5), night), shade: mix(mix(M.snowS, M.snowD, 0.22), mix(M.snowD, M.snowS, 0.06), night), heap: M.snowL });
export function driftEl(xc, yc, w, h, seed, o = {}) {
  const { tone = tones(0), dir = 1, scal = 0.5, tilt = 0, ink = 0, th = h * 0.95, a = 1 } = o, pk = 0.68 + 0.3 * hash(seed + 1), bumps = 2 + Math.floor(hash(seed + 2) * 2.6), ph = hash(seed + 3) * 0.6;
  const X = (q) => xc + dir * (q - 0.5) * w, base = (q) => yc + tilt * (q - 0.5) * w * dir;
  const crest = (q) => { const H = q <= 0 || q >= 1 ? 0 : Math.sin(PI * Math.pow(q, pk)) ** 1.25; return base(q) - h * H * (1 + scal * 0.42 * (Math.abs(Math.sin(PI * (q * bumps + ph))) - 0.5)); };
  const N = scal > 0.2 ? 13 : 8, top = Array.from({ length: N + 1 }, (_, i) => [X(i / N), crest(i / N)]);
  const p = (q, d) => [X(q), crest(q) + th * d];
  let s = "";
  // the deep hollow behind the crest (lee side), a long lens that ends in a point
  const q0 = 0.42 + 0.1 * hash(seed + 5), hb = [1, 0.86, 0.72, 0.58, q0].map((q) => [X(q), crest(q) + 2]);
  s += F_(lens([[X(q0), crest(q0) + 2], [X(q0 + 0.2), crest(q0) + h * (0.02 + tilt)], [X(0.95), base(0.95) - h * 0.6], [X(1.18 + 0.1 * hash(seed + 6)), base(1.2) - h * 0.05]], hb), tone.hollow, a * 0.9);
  // the shade under the lit part
  s += F_(lens([p(0.16, 0.4), p(0.4, 0.7), p(0.7, 0.8), p(0.98, 0.9)], [p(0.8, 1.35), p(0.5, 1.6), p(0.28, 1.2), p(0.16, 0.4)]), tone.shade, a * 0.75);
  // the lit crest: follows the wind edge, runs out in a tail, one finger points down the wind
  const f1 = 0.66 + 0.16 * hash(seed + 7), d1 = 0.75 + 0.5 * hash(seed + 8), nq = f1 - 0.17;
  const low1 = [top[N], p(0.86, 0.1), p(0.72, 0.24), p(nq, 0.4)], low2 = [p(nq, 0.4), p(f1, d1)], low3 = [p(f1, d1), p(0.5, 0.92), p(0.32, 0.8), p(0.17, 0.42), top[0]];
  s += F_(open(top) + open(low1).replace(/^M/, "L") + `L${n(low2[1][0])},${n(low2[1][1])}` + open(low3).replace(/^M/, "L") + "Z", tone.lit, a);
  // a second small tongue of light lower down
  if (hash(seed + 9) > 0.35) { const u = 0.12 + 0.3 * hash(seed + 10), v = u + 0.3; s += F_(lens([p(u, 1.25), p((u + v) / 2, 1.12), p(v, 1.42)], [p((u + v) / 2 + 0.03, 1.44), p(u, 1.25)]), tone.lit, a * 0.8); }
  if (ink) s += S_(open(top.slice(2, N - 1)), E.ink, ink, 0.42 * a);
  return s;
}
export function sparkles([x0, y0, x1, y1], count, seed, t = 0) {
  let d = "", s = ""; for (let i = 0; i < count; i++) { const x = lerp(x0, x1, hash(seed + i * 3.1)), y = lerp(y0, y1, hash(seed + i * 5.3)), r = 1.4 + 2 * hash(seed + i * 7.7), tw = Math.sin(t * (1.6 + 2 * hash(seed + i)) + i * 2.4);
    if (i % 6 === 0 && tw > 0) { const R = r * (1.6 + 2.2 * tw); s += `M${n(x)},${n(y - R)}L${n(x + R * 0.22)},${n(y - R * 0.22)}L${n(x + R)},${n(y)}L${n(x + R * 0.22)},${n(y + R * 0.22)}L${n(x)},${n(y + R)}L${n(x - R * 0.22)},${n(y + R * 0.22)}L${n(x - R)},${n(y)}L${n(x - R * 0.22)},${n(y - R * 0.22)}Z`; } else if (tw > -0.7) d += `M${n(x)},${n(y)}h.1`; }
  return S_(d, M.snowL, 3.6, 0.7) + (s ? F_(s, E.white, 0.95) : "");
}
export function snowField(y0, o = {}) {
  const { y1 = 1990, seed = 21, rows = 6, night = 0, dir = 0, scal = 0.55, tilt = 0, k = 1, t = 0, spark = 1, x0 = -90, x1 = 1170 } = o, T = tones(night), far = tones(Math.min(1, night + 0.42)), gid = uid("sf"), W = x1 - x0;
  // the body: one long horizon line, not a row of clouds
  const top = Array.from({ length: 11 }, (_, i) => { const q = i / 10; return [lerp(x0, x1, q), y0 + tilt * (q - 0.5) * W + 13 * Math.sin(q * 7 + seed) + 7 * Math.sin(q * 15 + seed * 2.1)]; });
  let s = `<defs>${vgrad(gid, y0, y1, [[0, far.base], [0.3, mix(far.base, T.base, 0.6)], [1, T.base]])}</defs>` + F_(open(top) + `L${x1},${y1 + 110}L${x0},${y1 + 110}Z`, `url(#${gid})`);
  s += F_(lens(top, top.slice().reverse().map((p, i) => [p[0], p[1] + 7 + 13 * hash(seed + i * 3)])), mix(far.lit, T.lit, 0.3), 0.85) + S_(open(top), M.snowD, 2.4, 0.5);
  for (let r = 0; r < rows; r++) {
    const q = (r + 0.75) / (rows + 0.3), v = Math.pow(q, 1.3), yy = lerp(y0, y1, v), z = lerp(0.42, 1.35, Math.pow(v, 0.8)) * k, cnt = Math.max(2, Math.round(2.4 / z)), tn = { base: 0, lit: mix(far.lit, T.lit, clamp(q * 1.6)), hollow: mix(far.hollow, T.hollow, clamp(q * 1.5)), shade: mix(far.shade, T.shade, clamp(q * 1.5)) };
    for (let i = 0; i < cnt; i++) { const hs = seed * 3.7 + r * 41 + i * 13, w = lerp(620, 1050, hash(hs)) * z, x = x0 + W * (i + 0.15 + 0.7 * hash(hs + 1) + (r % 2) * 0.4 - 0.2) / cnt, hh = lerp(34, 66, hash(hs + 2)) * z;
      s += driftEl(x, yy + J(hs + 3, 26 * z) + tilt * (x - 540), w, hh, hs, { tone: tn, dir: dir || (hash(hs + 4) > 0.42 ? 1 : -1), scal, tilt: tilt * (dir || 1) + J(hs + 5, 0.035), ink: hash(hs + 6) > 0.78 ? 2 + z : 0 }); }
  }
  return s + (spark ? sparkles([x0 + 40, y0 + 40, x1 - 40, y1 - 20], Math.round((y1 - y0) / 26 * spark), seed + 5, t) : "");
}
export function twigs(x, y, h, seed, o = {}) {
  const { bend = 0.55, t = 0, snow = 1, N = 6 } = o; let d = "", tips = "", col = mix(M.birch, M.sky2, 0.45);
  for (let i = 0; i < N; i++) { const q = i / (N - 1), hh = h * (0.45 + 0.55 * hash(seed + i * 3)), sw = Math.sin(t * 2.6 + i * 0.9 + seed) * 0.05, b = bend * (0.55 + 0.7 * hash(seed + i * 5)) + sw, bx = x + (q - 0.5) * h * 0.5 + J(seed + i, 5), pts = [[bx, y + J(seed + i, 4)], [bx + b * hh * 0.12, y - hh * 0.5], [bx + b * hh * 0.45, y - hh * 0.84], [bx + b * hh, y - hh]], w = Math.max(3, h * 0.042);
    d += DR.taper(pts, w, w * 0.42, 0, seed + i); const [ex, ey] = pts[3], [ax, ay] = pts[2], L = Math.hypot(ex - ax, ey - ay) || 1, ux = (ex - ax) / L, uy = (ey - ay) / L, r = h * 0.045 * (0.7 + 0.6 * hash(seed + i * 9)), l = r * 3.4;
    if (snow) tips += lens([[ex - ux * l * 0.6, ey - uy * l * 0.6], [ex - uy * -r * 0.9 , ey - ux * r * 1.25], [ex + ux * l * 0.5, ey + uy * l * 0.5]], [[ex + uy * -r * 0.3, ey + ux * r * 0.5], [ex - ux * l * 0.6, ey - uy * l * 0.6]]); }
  return F_(d, col) + F_(tips, mix(M.snow, M.snowL, 0.35)) + F_(lens([[x - h * 0.42, y + 4], [x - h * 0.1, y - h * 0.06], [x + h * 0.44, y + 5]], [[x + h * 0.05, y + h * 0.07], [x - h * 0.42, y + 4]]), M.snow, 0.8);
}
export function tracks(path, seed, o = {}) {   // boot prints: a dark dent with a lit lower lip, left / right of the path, smaller far away (k at [first, last])
  const { k = [1, 1], tone = tones(0), gap = 62 } = o; let s = "", acc = 0, i = 0; const Ltot = path.slice(1).reduce((a, p, j) => a + Math.hypot(p[0] - path[j][0], p[1] - path[j][1]), 0);
  for (let j = 1; j < path.length; j++) { const [ax, ay] = path[j - 1], [bx, by] = path[j], L = Math.hypot(bx - ax, by - ay); let u = 0; while (u < L) { const q = (acc + u) / Ltot, z = lerp(k[0], k[1], q), x = lerp(ax, bx, u / L), y = lerp(ay, by, u / L), sd = i % 2 ? 1 : -1, nx = -(by - ay) / L, ny = (bx - ax) / L, px = x + nx * sd * 17 * z + J(seed + i, 4 * z), py = y + ny * sd * 11 * z, dx = (bx - ax) / L * 15 * z, dy = (by - ay) / L * 13 * z, r = 9 * z;
      s += F_(lens([[px - dx - r * 0.6, py - dy], [px - r * 1.1, py - r * 0.6], [px + dx + r * 0.2, py + dy - r * 0.6], [px + dx + r, py + dy + r * 0.2]], [[px + r * 1.05, py + r * 0.8], [px - dx, py - dy + r * 0.8], [px - dx - r * 0.6, py - dy]]), tone.lit) + F_(lens([[px - dx - r * 0.6, py - dy - 2], [px - r, py - r * 0.9], [px + dx, py + dy - r * 0.9], [px + dx + r * 0.9, py + dy - 1]], [[px + r * 0.8, py + r * 0.35], [px - dx, py - dy + r * 0.4], [px - dx - r * 0.6, py - dy - 2]]), tone.hollow);
      u += gap * z; i++; } acc += L; }
  return s;
}
// the scrolling river bank: one long bank whose crest and shore are waves of whole periods (nothing pops), lit crests, blown tongues on the ice
export function snowBank(shift, yH, o = {}) {
  const { seed = 3, sc = 1, tile = 2400 } = o, off = wrap(shift, tile), T = tones(0.25), w = (x, a) => a.reduce((s, [k, A], i) => s + A * Math.sin((x + off) / tile * 2 * PI * k + seed * (i + 1)), 0);
  const X = []; for (let x = -100; x <= 1180; x += 40) X.push(x); const top = X.map((x) => [x, yH - 16 * sc + w(x, [[3, 9 * sc], [7, 6 * sc], [13, 3 * sc]])]), sh = X.map((x) => [x, yH + 34 * sc + w(x, [[4, 6 * sc], [9, 4 * sc], [17, 2.4 * sc]])]);
  let s = F_(lens(top, sh.slice().reverse().map((p) => [p[0], p[1] + 9 * sc])), M.water, 0.55) + F_(lens(top, sh.slice().reverse()), T.base) + F_(lens(top, top.slice().reverse().map((p) => [p[0], p[1] + 10 * sc + w(p[0], [[5, 5 * sc], [11, 3 * sc]])])), T.lit) + S_(open(sh), mix(M.iceL, M.snowL, 0.5), 2.6, 0.7);
  for (let c = -1; c <= 1; c++) for (let i = 0; i < 9; i++) { const hs = seed * 7 + i * 11, x = (i + hash(hs)) * tile / 9 + c * tile - off, ww = (300 + 260 * hash(hs + 1)) * Math.min(1.2, sc); if (x + ww < -100 || x - ww > 1180) continue; s += driftEl(x, yH + 8 * sc + J(hs + 2, 5 * sc), ww, 20 * sc, hs, { tone: T, dir: -1, scal: 0.2 }); }
  return s;
}
// ================= ICE =================
export function goldGlint(x, y, w, h, seed, t = 0) {   // key-I1: a zigzag of gold slivers cut from one piece
  const N = 4, R = [], L = [], fl = 0.88 + 0.12 * Math.sin(t * 5 + seed * 3); for (let i = 0; i <= N; i++) { const yy = y + (i / N - 0.5) * h, ww = w * (0.35 + 0.3 * hash(seed + i)) * fl, o = (i % 2 ? 1 : -1) * w * 0.12 + w * 0.045 * Math.sin(t * (4 + 2 * hash(seed + i)) + i * 2 + seed); R.push([x + o + ww, yy - h * 0.05], [x + o + ww * 0.42, yy + h * 0.1]); L.push([x + o - ww, yy + h * 0.03], [x + o - ww * 0.5, yy + h * 0.13]); }
  return F_(pc([...R, ...L.reverse()]), mix(M.moon, E.flame, 0.3), 0.92);
}
const iceGrad = (y0, y1) => [[0, mix(M.ice, M.water, 0.42)], [0.12, mix(M.iceD, M.water, 0.2)], [0.5, mix(M.iceD, M.water, 0.5)], [1, mix(M.iceD, M.water, 0.62)]];
// crack in a local plane: trunk + forks, as a list of { pts, w } with pts [along, across]
function crackShape(seed, len, wide, forks = 5) {
  const N = 11, tr = []; let a = 0; for (let i = 0; i <= N; i++) { a += J(seed + i * 3.3, wide * 0.42); a *= 0.86; tr.push([(i / N - 0.5) * len + J(seed + i, len * 0.03), a]); } const out = [{ pts: tr, w: 1 }];
  for (let f = 0; f < forks; f++) { const i = 1 + Math.floor(hash(seed + f * 7.1) * (N - 3)), sd = f % 2 ? 1 : -1, L = len * (0.1 + 0.14 * hash(seed + f * 5)), b = [tr[i]]; let [bx, by] = tr[i]; for (let k = 1; k <= 4; k++) { bx += L / 4 * (0.7 + 0.6 * hash(seed + f * 9 + k)); by += sd * wide * (0.2 + 0.24 * hash(seed + f * 11 + k)); b.push([bx, by]); } out.push({ pts: b, w: 0.62 });
    if (hash(seed + f * 13) > 0.4) out.push({ pts: [b[2], [b[2][0] + L * 0.3, b[2][1] - sd * wide * 0.12], [b[2][0] + L * 0.62, b[2][1] + sd * wide * 0.05]], w: 0.4 }); }
  return out;
}
export function iceSheet(o) {
  const { y0, y1 = 1980, cam = 0, v0 = 0.17, t = 0, seed = 1, glintX = null, k = 1, calm = 0 } = o, d0 = (y1 - y0) * v0 / (1 - v0), yh = y0 - d0, FF = y1 - yh, zOf = (y) => FF / Math.max(8, y - yh), gid = uid("is"), cid = uid("ic");
  let s = `<defs>${vgrad(gid, y0, y1, iceGrad())}</defs><clipPath id="${cid}"><rect x="-70" y="${n(y0 - 4)}" width="1220" height="${n(y1 - y0 + 70)}"/></clipPath><g clip-path="url(#${cid})"><rect x="-70" y="${n(y0 - 4)}" width="1220" height="${n(y1 - y0 + 70)}" fill="url(#${gid})"/>`;
  // one thing on the plane: screen row yc, half length hw (near px), rows it covers; gives (dx, dy) -> screen, wraps only out of sight
  const at = (yc, hw, dy, h, sp = 1) => { const zf = zOf(yc - dy), P = 1220 * zf + 2 * hw, X = wrap(h * P - cam * sp, P) - P / 2, zc = zOf(yc); if (Math.abs(X) > 620 * zf + hw) return null; return (dx, ddy) => [540 + (X + dx) / zOf(yc + ddy), yc + ddy, zc]; };
  const row = (i, N, q) => lerp(y0 + 12, y1 - 6, Math.pow((i + hash(q)) / N, 1.25)), vis = (p) => p.some((v) => v[0] > -80) && p.some((v) => v[0] < 1160);
  for (let i = 0; i < 15; i++) { const q = seed * 9 + i * 17, yc = row(i, 15, q), u = (yc - y0) / (y1 - y0), hy = (9 + 46 * u) * k, hw = 420 + 520 * hash(q + 1), f = at(yc, hw, hy, hash(q + 2)); if (!f) continue;   // scoured patches: long, angular, pale
    const pts = [[-1, 0.1], [-0.62, -0.5], [-0.2, -0.72], [0.1, -0.46], [0.42, -0.8], [1, -0.15], [0.55, 0.12], [0.7, 0.5], [0.12, 0.42], [-0.18, 0.85], [-0.55, 0.4]].map(([a, b], j) => f(a * hw * (1 + J(q + j, 0.1)), b * hy * (1 + J(q + j * 3, 0.2)))); if (!vis(pts)) continue;
    s += F_(pc(pts), mix(M.ice, M.iceD, 0.25), 0.6) + F_(pc([[-0.7, 0], [-0.2, -0.42], [0.3, -0.4], [0.62, -0.2], [0.1, 0.02], [-0.25, 0.36]].map(([a, b]) => f(a * hw, b * hy))), mix(M.ice, M.iceL, 0.32), 0.55); }
  if (glintX !== null) for (let i = 0; i < 9; i++) { const q = seed + i * 7, u = Math.pow((i + 0.3 + 0.5 * hash(q)) / 9, 1.35), y = lerp(y0 + 26, y0 + (y1 - y0) * 0.72, u), big = i % 3 !== 1, x = glintX + J(q + 1, 20 + 70 * u), w = (big ? 50 + 150 * u : 22 + 46 * u) * (0.75 + 0.5 * hash(q + 2)); s += goldGlint(x, y, w, (big ? 13 + 50 * u : 7 + 14 * u), q, t); if (big) s += goldGlint(x + (i % 2 ? 1 : -1) * (w * 1.25 + 14), y + 5 + 16 * u, w * 0.3, 5 + 9 * u, q + 3, t); }
  const NC = Math.round(15 * (1 - calm * 0.5)); for (let i = 0; i < NC; i++) { const q = seed * 13 + i * 23, yc = row(i, NC, q), u = (yc - y0) / (y1 - y0), st = i % 2, hy = (14 + 92 * u) * k, len = st ? 520 + 420 * hash(q + 1) : 1500 + 1100 * hash(q + 1), f = at(yc, len / 2, hy * 1.6, hash(q + 2)); if (!f || (st && u > 0.8)) continue; let d1 = "", d2 = "";   // long branching cracks: a dark cut with a pale lip
    for (const c of crackShape(q, len, hy, 5)) { const p = c.pts.map(([a, b]) => f(a, b)); if (!vis(p)) continue; if (c.w === 1) d1 += pl(p); else d2 += pl(p); }
    const w = (1.4 + 4 * u) * k; if (d1) s += `<g transform="translate(0,${n(w)})">${S_(d1, M.deepD, w * 1.2, 0.8)}</g>` + S_(d1, mix(M.iceL, M.runL, 0.25), w, 0.85); if (d2) s += S_(d2, M.iceL, w * 0.6, 0.75); }
  for (let i = 0; i < 12; i++) { const q = seed * 19 + i * 29, yc = row(i, 12, q), u = (yc - y0) / (y1 - y0), hw = 330 + 520 * hash(q + 1), hy = (3 + 13 * u) * k, f = at(yc, hw, hy, hash(q + 2), 1.22); if (!f) continue; const p = [[-1, 0.4], [-0.3, -0.7], [0.4, -1], [1, 0.1]].map(([a, b]) => f(a * hw, b * hy)); if (!vis(p)) continue;   // snow blown across: thin tongues
    s += F_(lens(p, [[0.3, 0.5], [-0.2, 0.2], [-1, 0.4]].map(([a, b]) => f(a * hw, b * hy))), mix(M.snowS, M.snow, 0.4), 0.72); if (i % 3 === 0) s += F_(lens([[-0.8, 2.4], [0, 1.5], [0.5, 1.9]].map(([a, b]) => f(a * hw, b * hy)), [[0, 2.3], [-0.8, 2.4]].map(([a, b]) => f(a * hw, b * hy))), mix(M.snowS, M.snow, 0.4), 0.5); }
  let g = "", g2 = ""; for (let i = 0; i < 40; i++) { const q = seed * 31 + i * 7, yc = row(i, 40, q), hw = 60 + 190 * hash(q + 1), f = at(yc, hw, 1, hash(q + 2), 1); if (!f) continue; const a = f(-hw, 0), b = f(hw, 0); if (b[0] < -70 || a[0] > 1150) continue; if (i % 2) g += pl([a, b]); else g2 += pl([a, b]); }   // streaks: speed
  return s + S_(g, E.moonRim, 3.2 * k, 0.42) + S_(g2, M.waterL, 4 * k, 0.6) + `</g>`;
}
export function riverIce(o) {
  const { vp, F, R, T, dir = -1, vz = 0.75, seed = 1, t = 0, glintX = null, zr = 13 } = o, px = (X, z) => vp[0] + X * F / Math.max(0.45, z), py = (z) => vp[1] + F / Math.max(0.45, z), Z = (h, dz) => 0.45 - dz + wrap(h * (zr + dz) - dir * vz * T, zr + dz), fade = (z) => clamp((13.2 - z) / 4), A = [];
  for (let i = 0; i < 16; i++) { const q = seed * 9 + i * 17, dz = 0.45 + 0.75 * hash(q), z = Z((i + hash(q + 1)) / 16, dz), X = J(q + 2, R * 0.75), w = R * (0.3 + 0.35 * hash(q + 3)), zz = (b) => z + b * dz * clamp(z * 0.55, 0.35, 1.6), sk = J(q + 4, 0.35), pp = (L) => pc(L.map(([a, b], k) => [px(X + (a * (1 + J(q + k * 3, 0.12)) + b * sk) * w, zz(b)), py(zz(b))]));   // scoured patches: broad and low
    A.push([z, F_(pp([[-1, 0.3], [-0.5, 0.08], [-0.1, 0.16], [0.25, 0], [0.62, 0.2], [1, 0.34], [0.55, 0.55], [0.7, 0.8], [0.1, 0.74], [-0.25, 1], [-0.6, 0.7]]), mix(M.ice, M.iceD, 0.35), 0.42 * fade(z)) + F_(pp([[-0.7, 0.36], [-0.15, 0.28], [0.3, 0.16], [0.6, 0.36], [0.15, 0.5], [-0.2, 0.72]]), mix(M.ice, M.iceL, 0.3), 0.3 * fade(z))]); }
  if (glintX !== null) for (let i = 0; i < 8; i++) { const zz = 0.75 * Math.pow(1.42, i), u = clamp(1 - (zz - 0.75) / 9), x0 = lerp(vp[0], glintX, clamp(1.05 / zz)), lim = R * F / zz * 0.7, x = vp[0] + clamp(x0 - vp[0], -lim, lim); A.push([99, goldGlint(x + J(seed + i, 14 * u), py(zz), (150 * u + 14) / Math.pow(zz, 0.5), (40 * u + 5) / Math.pow(zz, 0.75), seed + i * 5, t)]); }
  for (let i = 0; i < 11; i++) { const q = seed * 13 + i * 23, dz = 3 + 2.4 * hash(q), z = Z((i + hash(q + 1)) / 11, dz), X = J(q + 2, R * 0.8); let d1 = "", d2 = ""; for (const c of crackShape(q, dz, R * 0.3, 4)) { const p = c.pts.map(([a, b]) => [px(X + b, z + a + dz / 2), py(z + a + dz / 2)]); if (c.w === 1) d1 += pl(p); else d2 += pl(p); } const w = clamp(5.5 / Math.max(0.8, z + 0.6), 1.5, 5); A.push([50 + z, `<g opacity="${n(Math.max(0.15, fade(z)))}"><g transform="translate(${n(w * 0.8)},0)">${S_(d1, M.deepD, w * 1.2, 0.75)}</g>${S_(d1, mix(M.iceL, M.runL, 0.25), w, 0.85)}${S_(d2, M.iceL, w * 0.6, 0.75)}</g>`]); }
  for (let i = 0; i < 12; i++) { const q = seed * 19 + i * 29, sg = i % 2 ? 1 : -1, dz = 0.35, z = Z((i + hash(q)) / 12, dz) + 0.2, L = R * (0.3 + 0.5 * hash(q + 1)), zz = Math.max(0.5, z), sk = 0.35 * zz * J(q + 3, 0.6), P = (a, b) => [px(sg * (R * 1.1 - a * L), zz * (1 + b * 0.055) + a * sk), py(zz * (1 + b * 0.055) + a * sk)]; A.push([80 + z, F_(lens([P(0, -0.9), P(0.3, -0.35), P(0.65, 0), P(1, -0.1)], [P(0.6, 0.35), P(0.25, 0.5), P(0, 1)]), mix(M.snowS, M.snow, 0.35), 0.75 * fade(z))]); }
  for (let i = 0; i < 16; i++) { const q = seed * 31 + i * 7, dz = 0.7 + 1.3 * hash(q), z = Z((i + hash(q + 1)) / 16, dz), X = J(q + 2, R * 0.9); A.push([90 + z, S_(pl([[px(X, z), py(z)], [px(X, z + dz), py(z + dz)]]), i % 2 ? E.moonRim : M.waterL, clamp(4.5 / Math.max(0.8, z), 1.2, 4.5), 0.5 * fade(z))]); }
  return A.sort((a, b) => a[0] - b[0]).map((v) => v[1]).join("");
}
export function plate(cx, cy, w, h, th, seed, o = {}) {   // key-I1 bottom: a big angular plate with a thick broken front, pale cut edges, a few cracks
  const j = (i, a) => J(seed + i * 3.7, a), T = [[-0.5, 0.05], [-0.36, -0.42], [-0.02, -0.5], [0.3, -0.44], [0.5, -0.1], [0.4, 0.34], [0.05, 0.5], [-0.34, 0.42]].map(([a, b], i) => [cx + a * w + j(i, w * 0.035), cy + b * h + j(i + 20, h * 0.07)]);
  const low = [T[4], T[5], T[6], T[7], T[0]], dn = low.map(([a, b], i) => [a + j(i + 40, 6), b + th * (i === 0 || i === 4 ? 0.55 : 0.9 + 0.25 * hash(seed + i))]), lw = o.lw ?? 4.6, edge = mix(M.iceL, M.runL, 0.3);
  let s = F_(pc([...low, ...dn.slice().reverse()]), mix(M.iceD, M.water, 0.45));
  for (let i = 0; i < 4; i++) s += F_(pc([low[i], low[i + 1], dn[i + 1], dn[i]]), [M.water, mix(M.iceD, M.water, 0.35), mix(M.iceD, M.ice, 0.18), mix(M.iceD, M.water, 0.5)][i], 0.85);
  s += F_(pc(T), mix(M.ice, M.iceD, 0.3)); const c1 = [lerp(T[2][0], T[6][0], 0.42) + j(9, w * 0.07), lerp(T[2][1], T[6][1], 0.45)];
  s += F_(pc([T[1], T[2], c1, T[0]]), mix(M.ice, M.iceL, 0.22), 0.75) + F_(pc([c1, T[4], T[5], T[6]]), M.iceD, 0.35);
  s += S_(pc([...low, ...dn.slice().reverse()]) + low.slice(1, 4).map((p, i) => pl([p, dn[i + 1]])).join(""), E.ink, lw * 1.7, 0.85) + S_(low.slice(1, 4).map((p, i) => pl([p, [lerp(p[0], dn[i + 1][0], 0.85), lerp(p[1], dn[i + 1][1], 0.85)]])).join(""), edge, lw * 0.7, 0.8);
  s += S_(pc(T), edge, lw, 0.95) + S_(pl([T[2], [c1[0] + w * 0.03, c1[1] - h * 0.2], c1, T[6]]) + pl([c1, [c1[0] + w * 0.16, c1[1] + h * 0.02], [c1[0] + w * 0.27, c1[1] - h * 0.12]]) + pl([[c1[0] - w * 0.02, c1[1] + h * 0.18], [c1[0] - w * 0.15, c1[1] + h * 0.14], [c1[0] - w * 0.24, c1[1] + h * 0.26]]), edge, lw * 0.6, 0.8);
  return s + F_(lens([[T[1][0] + w * 0.05, T[1][1] + h * 0.1], [cx - w * 0.12, cy - h * 0.36], [cx + w * 0.12, cy - h * 0.37]], [[cx - w * 0.1, cy - h * 0.25], [T[1][0] + w * 0.05, T[1][1] + h * 0.1]]), M.snowL, 0.5);
}
export function nearPlates(shift, y, seed = 4) {   // the broken front edge of the sheet: black water with a cut rim, big plates in it (all at the near speed)
  const P = 2700, off = wrap(shift, P); let s = "", rim = [];
  for (let i = -2; i < 40; i++) { const k = wrap(i, 30), x = i * 90 - off; for (const c of [0, P]) { const xx = x + c; if (i >= 0 && i < 30 && xx > -170 && xx < 1250) rim.push([xx + J(seed + k * 3, 30), y - 62 + J(seed + k * 7, 13) + (k % 3 ? 0 : 12)]); } }
  rim.sort((a, b) => a[0] - b[0]); s += F_(pl(rim) + `L1250,2000L-170,2000Z`, mix(M.water, M.deepD, 0.5)) + `<g transform="translate(0,5)">${S_(pl(rim), E.ink, 9, 0.8)}</g>` + S_(pl(rim), mix(M.iceL, M.runL, 0.3), 4.4, 0.9);
  for (const [cx, w, dy, h] of [[200, 660, 4, 82], [930, 780, 22, 100], [1700, 600, -4, 78], [2330, 560, 24, 92]]) for (const c of [-P, 0, P]) { const x = cx + c - off; if (x + w / 2 < -90 || x - w / 2 > 1170) continue; s += plate(x, y + dy, w, h, 74, seed + cx); }
  for (let i = 0; i < 6; i++) { const x = wrap(hash(seed + i) * P - off, P) - 200; if (x < 1150) s += S_(`M${n(x)},${n(y - 34 + 30 * hash(seed + i * 3))}h${n(90 + 150 * hash(seed + i * 5))}`, M.waterL, 4, 0.7); }
  return s;
}
// ================= TURF =================
export function turfWall([x0, y0, x1, y1], seed = 7) {
  const g1 = mix(mix(M.turf, M.weedD, 0.5), M.earth, 0.12), g2 = mix(M.turf, M.herb, 0.4), g3 = mix(M.weedD, M.earthL, 0.45), dk = mix(M.turfD, M.earthD, 0.5), fr = mix(M.turf, M.snow, 0.62), CH = 74, ST = 13, SP = 44, TW = SP * 14, rows = 6, TH = rows * (CH + ST), id = uid("tw"); let c = `<rect width="${TW}" height="${TH}" fill="${dk}"/>`;
  for (let r = 0; r < rows; r++) { const y = r * (CH + ST), sl = (r % 2 ? -1 : 1) * 50; let grass = "";
    for (let k = -2; k < 16; k++) { const kk = wrap(k, 14), q = seed + r * 31 + kk * 7, x = k * SP + J(q, 3), g = 3, col = [g1, g2, g1, g3, mix(g1, dk, 0.35)][Math.floor(hash(q + 1) * 5)], tp = (u, v) => [x + u * (SP - g) + sl * (1 - v), y + v * CH + 1 + (u > 0.2 && u < 0.8 ? J(q + u * 9 + v, 3) : 0)];
      c += F_(smoothPath([tp(0, 0.05), tp(0.5, 0), tp(1, 0.05), tp(1, 0.5), tp(1, 0.95), tp(0.5, 1), tp(0, 0.95), tp(0, 0.5)], true, 0.3), col);
      const e = sl > 0 ? 0 : 1, e2 = sl > 0 ? 0.2 : 0.8; c += F_(lens([tp(e, 0.08), tp(e, 0.5), tp(e, 0.9)], [tp(e2, 0.55), tp(e, 0.08)]), fr, 0.35 + 0.45 * hash(q + 3));   // frost on the upper edge of the slant
      c += S_(pl([tp(0.55, 0.15), tp(0.6, 0.75)]) + pl([tp(0.3, 0.4), tp(0.35, 0.85)]), dk, 2, 0.5); }
    c += `<rect y="${y + CH + 1}" width="${TW}" height="${ST - 1}" fill="${mix(g3, dk, 0.4)}"/>`;
    for (let i = 0; i < 46; i++) { const q = seed + r * 77 + i, x = i * TW / 46 + J(q, 4); grass += `M${n(x)},${n(y + CH + 2)}q${n(J(q + 1, 3))},${n(7 + 6 * hash(q + 2))} ${n(J(q + 3, 7))},${n(13 + 13 * hash(q + 4))}`; }
    c += S_(grass, mix(g2, M.snow, 0.18), 2.6, 0.85) + S_(`M0,${y + CH + 2}` + Array.from({ length: 14 }, (_, i) => `q${SP / 2},${n(J(seed + r + i, 5))} ${SP},0`).join(""), fr, 3, 0.7); }
  let s = `<defs><pattern id="${id}" width="${TW}" height="${TH}" x="${x0}" y="${y0}" patternUnits="userSpaceOnUse">${c}</pattern></defs><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="url(#${id})"/>`;
  for (let i = 0; i < 10; i++) { const q = seed + i * 13, cy = y0 + (CH + ST) * (1 + Math.floor(hash(q) * ((y1 - y0) / (CH + ST) - 1))) - ST + 2, w = 110 + 170 * hash(q + 1), x = lerp(x0, x1 - w, hash(q + 2)); s += F_(lens([[x, cy], [x + w * 0.3, cy - 9 - 7 * hash(q + 3)], [x + w * 0.7, cy - 8], [x + w, cy + 1]], [[x + w * 0.6, cy + 6], [x + w * 0.3, cy + 4], [x, cy]]), mix(M.snow, M.snowL, 0.3), 0.9); }   // snow caught on the ledges
  for (let i = 0; i < 8; i++) { const q = seed + 200 + i * 9, x = lerp(x0, x1, hash(q)), y = lerp(y0, y1, hash(q + 1)), rx = 120 + 150 * hash(q + 2), ry = 60 + 90 * hash(q + 3); s += F_(smoothPath(Array.from({ length: 9 }, (_, k) => { const a = k / 9 * 2 * PI, r = 1 + J(q + k, 0.25); return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]; }), true, 0.5), i % 2 ? dk : g3, 0.22); }
  return s;
}
export function turfFringe(x0, x1, y, len, seed) {
  const cs = [mix(M.turfD, M.earthD, 0.4), mix(M.weedD, M.turf, 0.5), mix(M.herb, M.turf, 0.5), mix(M.turf, M.snow, 0.45)], ds = ["", "", "", ""], N = Math.round((x1 - x0) / 7); for (let i = 0; i < N; i++) { const q = seed + i * 3, x = x0 + i * 7 + J(q, 5), l = len * (0.45 + 0.6 * hash(q + 1)) * (0.8 + 0.3 * Math.sin(x * 0.012 + seed)); ds[i % 11 === 0 ? 3 : i % 3] += `M${n(x)},${n(y + J(q + 2, 8))}q${n(J(q + 3, 7))},${n(l * 0.55)} ${n(J(q + 4, 16))},${n(l)}`; }
  return ds.map((d, i) => S_(d, cs[i], [8, 6, 4.4, 3][i])).join("");
}
