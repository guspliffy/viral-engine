// Rain, rain on a window, drips, snow and fog that always move. Options they all share (power, seed, wind, stops, scene, skip): README.md in this folder.
// Taken from: Dullahan (rain that can hang in the air), Doppelgaenger + Dark River (snow in three depths), Wendigo (blown snow), Unquiet Grave (ground mist).
import { beadAt } from "../stillness.mjs";
import { clamp, lerp, smooth, wrap, r1, r2, hash, jit, noise, wobble, TAU, state, there, scene, lampAt, free, fill, line, curve, disc, puffFill, clip, mix, uid } from "./core.mjs";

const W = 1080, H = 1920;
const boxOf = (o) => o.box ?? [0, 0, W, H];
const pickLayers = (L, layer) => L.filter((q) => layer == null || layer === q.id || (layer === "back" && q.id !== "near") || (layer === "front" && q.id === "near"));

// ================================================================ rain
const RAIN = [
  { id: "far", n: 210, v: 1250, len: 62, w: 1.9, a: 0.42 },
  { id: "mid", n: 104, v: 1750, len: 118, w: 3.1, a: 0.6 },
  { id: "near", n: 24, v: 2500, len: 215, w: 5, a: 0.62 },
];
// rain(t, { layer: "back" | "front" (behind / before the people; default both), ground: [y0, y1] = where it hits, box, len = streak length factor })
export function rain(t, o = {}) {
  const s = state(t, o, 0.6), S = scene(o), [x0, y0, x1, y1] = boxOf(o), bw = x1 - x0, bh = y1 - y0, area = Math.sqrt((bw * bh) / (W * H));
  let out = "";
  for (const [li, L] of RAIN.entries()) {
    if (!pickLayers([L], o.layer).length) continue;
    const slant = s.w * 0.5, pad = L.len * 1.6, span = bh + 2 * pad, wide = bw + 420, N = Math.max(3, Math.round(L.n * area * (o.dens ?? 1)));
    const ln = Math.hypot(1, slant), dx = slant / ln, dy = 1 / ln; let d = "", hang = ""; const lit = new Map();
    for (let i = 0; i < N; i++) {
      const id = s.seed * 53.7 + li * 1009 + i * 7.31, own = L.v * (0.88 + 0.24 * hash(id, 1)), yy = hash(id, 2) * span + own * s.t, turn = Math.floor(yy / span), y = y0 - pad + (yy - turn * span);
      const x = x0 - 210 + wrap(hash(id + turn * 3.7, 3) * wide + s.wx * 0.5 * L.v, wide);
      const sheet = 0.34 * (noise(x / 330 - s.wx * 1.3 + s.t * 0.9, s.seed + li) - 0.5);               // it comes in sheets, never as an even curtain
      const k = there((i + 0.5) / N + sheet * Math.min(1, s.p * 5), s.p) * (L.id === "far" ? 1 : free(o.skip, x, y)); if (k < 0.05) continue;
      const m = (0.7 + 0.6 * hash(id, 5)) * k, len = L.len * (o.len ?? 1) * m * (0.65 + 0.6 * s.p) * (1 - 0.94 * s.frozen), w = L.w * (0.8 + 0.4 * hash(id, 6)) * k;
      if (s.frozen > 0.05 && L.id !== "far") { const r = L.w * 3.1 * m * s.frozen; hang += beadAt({ x, y, r, cols: { body: S.tone(0.42), dark: S.tone(0.14), rim: S.tone(0.82) } }); }
      if (s.frozen > 0.95 && L.id !== "far") continue;
      const tx = x - dx * len, ty = y - dy * len, px = -dy * w * 0.5, py = dx * w * 0.5;
      const q = `M${r1(tx)},${r1(ty)}L${r1(x + px)},${r1(y + py)}Q${r1(x + dx * w)},${r1(y + dy * w)} ${r1(x - px)},${r1(y - py)}Z`, lamp = lampAt(S, x, y);
      if (lamp) lit.set(lamp.col, (lit.get(lamp.col) ?? "") + q); else d += q;
    }
    out += fill(d, S.tone(0.62 + 0.1 * li), L.a) + [...lit].map(([c, q]) => fill(q, mix(c, "#ffffff", 0.45), Math.min(1, L.a * 1.5))).join("") + hang;
  }
  return (o.ground && o.layer !== "front" ? splashes(t, o) : "") + out;
}
// the drops hitting the ground, small and dense far away, big and few near us
export function splashes(t, o = {}) {
  const s = state(t, o, 0.6), S = scene(o), [g0, g1] = o.ground, N = Math.round((o.hits ?? 74) * Math.sqrt((boxOf(o)[2] - boxOf(o)[0]) / W)), [x0, , x1] = boxOf(o); let ring = "", drop = "", ring2 = "";
  for (let i = 0; i < N; i++) {
    const id = s.seed * 31 + i * 5.17, life = 0.34 + 0.2 * hash(id, 1), c = s.t / life + hash(id, 2), n = Math.floor(c), u = c - n, k = there((i + 0.5) / N, s.p); if (k < 0.1) continue;
    const g = hash(id + n * 2.3, 4) ** 1.5, x = lerp(x0, x1, hash(id + n * 1.9, 3)), y = lerp(g0, g1, g), z = lerp(0.35, 1.15, g) * k, R = (5 + 25 * u) * z, a = 1 - u;
    if (a > 0.45) ring += disc(x, y, R, R * 0.3); else ring2 += disc(x, y, R, R * 0.3);
    if (u < 0.75) for (let q = -1; q <= 1; q++) { const vx = (q * 34 + 14 * jit(id + n, q)) * z, hgt = (22 + 20 * hash(id + n, q + 7)) * z, r = 2.7 * z * (1 - u * 0.7); drop += disc(x + vx * u, y - hgt * 4 * u * (0.8 - u) , r, r * 1.35); }
  }
  const c = S.tone(0.72); return line(ring, c, 2.2, 0.62) + line(ring2, c, 1.5, 0.3) + fill(drop, S.tone(0.86), 0.85);
}
// drips(t, { from: [[x, y], ...], floor, every }): drops that swell on an edge (roof, sleeve, icicle), fall and splash. floor = y where they land
export function drips(t, o = {}) {
  const s = state(t, o, 1), S = scene(o), floor = o.floor ?? H, k = o.k ?? 1; let d = "", gl = "", ring = "", up = "";
  (o.from ?? []).forEach(([x, y], i) => {
    if (there((i + 0.5) / o.from.length, s.p) < 0.5) return;
    const T = (o.every ?? 1.5) * (0.75 + 0.6 * hash(i, s.seed)), c = s.t / T + hash(i, s.seed + 3), u = (c - Math.floor(c)) * T, fallT = Math.sqrt((2 * Math.max(1, floor - y)) / 2600), grow = Math.max(0.15, T - fallT - 0.3), R = (5 + 2.5 * hash(i, 9)) * k;
    if (u < grow) { const g = smooth(u / grow), r = R * (0.35 + 0.65 * g); d += teardrop(x, y + r * (0.6 + 1.1 * g), r, 1 + 0.5 * g); gl += disc(x - r * 0.3, y + r * (0.6 + g), r * 0.22); }
    else if (u < grow + fallT) { const e = u - grow; d += teardrop(x, y + R * 1.7 + 1300 * e * e, R * 0.86, 1.5 + 2.6 * e); }
    else { const e = (u - grow - fallT) / 0.3; if (e < 1) { ring += disc(x, floor, (6 + 30 * e) * k, (2 + 8 * e) * k); for (const q of [-1, 0.2, 1.1]) up += disc(x + q * 26 * e * k, floor - 90 * e * (0.85 - e) * k * (1.3 - Math.abs(q) * 0.5), 2.6 * k * (1 - 0.7 * e)); } }
  });
  return fill(d, S.tone(0.6), 0.95) + fill(gl, "#ffffff", 0.9) + line(ring, S.tone(0.75), 2.2 * k, 0.6) + fill(up, S.tone(0.85), 0.9);
}
const teardrop = (x, y, r, st = 1) => `M${r1(x)},${r1(y - r * 1.5 * st)}C${r1(x + r * 0.3)},${r1(y - r * 0.8 * st)} ${r1(x + r)},${r1(y - r * 0.4)} ${r1(x + r)},${r1(y)}A${r1(r)},${r1(r)} 0 0 1 ${r1(x - r)},${r1(y)}C${r1(x - r)},${r1(y - r * 0.4)} ${r1(x - r * 0.3)},${r1(y - r * 0.8 * st)} ${r1(x)},${r1(y - r * 1.5 * st)}Z`;

// rainGlass(t, { rect: [x0, y0, x1, y1] | path, outside: false }): water running down a window pane. Draw it after what is seen outside and before the window bars.
export function rainGlass(t, o = {}) {
  const s = state(t, o, 0.6), S = scene(o), [x0, y0, x1, y1] = o.rect ?? [0, 0, W, H], w = x1 - x0, h = y1 - y0, k = o.k ?? clamp(w / 420, 0.55, 1.5), N = Math.round(lerp(8, 17, clamp(w / 700))); let trail = "", head = "", gl = "", bead = "";
  for (let i = 0; i < N; i++) {
    const kk = there((i + 0.5) / N, 0.25 + 0.8 * s.p); if (kk < 0.1) continue;
    const id = s.seed * 17 + i * 3.71, T = lerp(5.2, 2.4, s.p > 0.75 ? 0.6 : 0.3) * (0.8 + 0.7 * hash(id, 1)), c = s.t / T + hash(id, 2), n = Math.floor(c), u = c - n, x = x0 + w * hash(id + n * 1.7, 3), r = (4.2 + 3.4 * hash(id + n, 4)) * k * kk;
    const run = (v) => { v = clamp(v); const j = v * 3.3, q = Math.floor(j); return (q + smooth((j - q) * 1.5)) / 3.3; };           // it sticks, then runs
    const y = y0 - 30 + (h + 90) * run(u), px = (yy) => x + 13 * k * wobble(yy / (95 * k), id + n), L = Math.min(190 * k * (0.5 + hash(id, 6)), y - y0 + 30), P = Array.from({ length: 6 }, (_, j) => { const yy = y - L * (1 - j / 5); return [px(yy), yy]; });
    trail += curve(P); head += teardrop(px(y), y, r, 1.2); gl += disc(px(y) - r * 0.3, y - r * 0.1, r * 0.26);
    for (let j = 1; j < 5; j++) { const yy = y - L - 34 * k * j * (0.7 + hash(id + n, j)); if (yy > y0) bead += disc(px(yy) + 2 * jit(id, j), yy, (1.5 + 1.8 * hash(id + n, j + 9)) * k); }
  }
  for (let i = 0; i < 46; i++) { const c = s.t / (4 + 5 * hash(i, 2)) + hash(i, s.seed), n = Math.floor(c), u = c - n, q = smooth(u / 0.1) * smooth((1 - u) / 0.12); if (there(hash(i, 5), 0.3 + 0.7 * s.p) > 0.5) bead += disc(x0 + w * hash(i + n * 3.1, s.seed + 1), y0 + h * hash(i + n * 2.7, s.seed + 2), (1.4 + 3.2 * hash(i, 8) ** 2) * k * q); }
  const L = S.lamps[0], c1 = S.tone(0.7), c2 = L ? mix(L.col, "#ffffff", 0.3) : S.light;
  const body = (o.outside ? rain(t, { ...o, box: [x0, y0, x1, y1], len: 0.7, layer: null, ground: null }) : "") + line(trail, c1, 4.6 * k, 0.3) + fill(bead, c1, 0.62) + fill(head, S.tone(0.6), 0.95) + fill(gl, mix(c2, "#ffffff", 0.5), 0.95);
  return clip(o.path ?? `M${x0},${y0}H${x1}V${y1}H${x0}Z`, body);
}

// ================================================================ snow
const SNOW = [
  { id: "far", n: 400, v: 46, r: [1.7, 3], wx: 210, sway: 7, a: 0.62 },
  { id: "mid", n: 200, v: 92, r: [3, 5.4], wx: 380, sway: 15, a: 0.88 },
  { id: "near", n: 42, v: 178, r: [6, 12], wx: 640, sway: 26, a: 0.95 },
];
// snow(t, { layer: "back" | "front", ground: [y0, y1] = snow that blows along the ground once the wind is up, box })     power 0.2 a few flakes, 0.6 it snows, 1 + wind 0.8 a blizzard
export function snow(t, o = {}) {
  const s = state(t, o, 0.5), S = scene(o), [x0, y0, x1, y1] = boxOf(o), bw = x1 - x0, bh = y1 - y0, area = (bw * bh) / (W * H), aw = Math.abs(s.w), white = mix(S.light, "#ffffff", 0.6); let out = "";
  for (const [li, L] of SNOW.entries()) {
    if (!pickLayers([L], o.layer).length) continue;
    const pad = 40, span = bh + 2 * pad, wide = bw + 2 * pad, N = Math.max(4, Math.round(L.n * (o.dens ?? 1) * (area < 0.6 ? area * 1.6 : area))), small = ["", "", ""], lit = new Map(); let halo = "", core = "";
    for (let i = 0; i < N; i++) {
      const id = s.seed * 41.3 + li * 1007 + i * 5.93, fall = L.v * (0.72 + 0.56 * hash(id, 1)) * (1 + 0.5 * Math.min(1, aw)), yy = hash(id, 2) * span + L.v * (0.72 + 0.56 * hash(id, 1)) * s.t, n = Math.floor(yy / span), y = y0 - pad + yy - n * span, ph = hash(id, 4) * TAU, f1 = 0.7 + 0.8 * hash(id, 5);
      const x = x0 - pad + wrap(hash(id + n * 3.3, 3) * wide + s.wx * L.wx * (0.75 + 0.5 * hash(id, 6)) + L.sway * (Math.sin(s.t * f1 + ph) + 0.4 * Math.sin(s.t * f1 * 2.3 + ph * 2)), wide), yq = y + 7 * li * Math.sin(s.t * f1 * 1.7 + ph);
      const k = there(hash(id, 7) * 0.5 + (0.5 * (i + 0.5)) / N, s.p) * (li ? free(o.skip, x, yq) : 1) * smooth(Math.min(x - x0 + pad, x1 + pad - x) / 30); if (k < 0.05) continue;
      const r = lerp(L.r[0], L.r[1], hash(id, 8) ** 1.4) * k, vx = s.w * L.wx * (1 - s.frozen), st = clamp((Math.hypot(vx, fall) - 190) / 520) * r * 5, a = Math.atan2(fall, vx), ex = Math.cos(a) * st, ey = Math.sin(a) * st, lamp = L.id === "near" ? null : lampAt(S, x, yq);          // the near flakes are close to us, no lamp of the scene reaches them
      const dab = `M${r1(x - ex)},${r1(yq - ey)}L${r1(x + 0.1)},${r1(yq)}`;
      if (lamp) { const q = `${lamp.col}|${Math.round(r * 2)}`; lit.set(q, (lit.get(q) ?? "") + dab); }
      else if (L.id !== "near") small[Math.min(2, Math.floor((3 * (r - 0.5)) / L.r[1]))] += dab;
      else { const p = Array.from({ length: 6 }, (_, j) => { const b = (j / 6) * TAU + ph + s.t * 0.5 * jit(id, 9), q = r * (0.82 + 0.34 * hash(id, j + 20)), c = Math.cos(b) * q, d = Math.sin(b) * q, along = c * Math.cos(a) + d * Math.sin(a), e = st / (r * 5 + 0.01); return [x + c + Math.cos(a) * along * e * 1.6, yq + d + Math.sin(a) * along * e * 1.6]; }); halo += curve(p, true); core += curve(p.map(([a, b]) => [lerp(a, x - r * 0.1, 0.2), lerp(b, yq - r * 0.22, 0.2)]), true); }
    }
    small.forEach((d, j) => { out += line(d, li ? white : S.tone(0.86), (L.r[1] * 2 * (j + 0.9)) / 3, L.a); });
    out += fill(halo, S.tone(0.72), 0.95) + fill(core, white, 0.95);
    for (const [q, d] of lit) { const [c, w] = q.split("|"); out += line(d, mix(c, "#ffffff", 0.55), +w, 1); }
  }
  return (o.ground && o.layer !== "front" ? groundBlow(s, S, o, white, aw) : "") + out;
}
// long veils of loose snow that slide over the ground: they start at wind 0.3
function groundBlow(s, S, o, white, aw) {
  const g = smooth((aw - 0.25) / 0.5) * (0.4 + 0.6 * s.p); if (g < 0.02) return ""; const [g0, g1] = o.ground, D = ["", ""], dir = Math.sign(s.w) || 1;
  for (let i = 0; i < 22; i++) { const q = hash(i, s.seed + 60) ** 1.3, L = lerp(170, 560, q) * (0.6 + 0.6 * hash(i, 61)), wide = W + 2 * L, x = -L + wrap(hash(i, 62) * wide + s.wx * lerp(420, 1050, q), wide), y = lerp(g0, g1, q) + 7 * Math.sin(s.t * 2 + i), h = lerp(3, 13, q) * g * (0.5 + 0.8 * hash(i, 63)); D[i % 2] += `M${r1(x - (dir * L) / 2)},${r1(y)}q${r1(dir * L * 0.4)},${r1(-h * 1.6)} ${r1(dir * L)},${r1(-h * 0.2)}q${r1(-dir * L * 0.45)},${r1(h * 1.5)} ${r1(-dir * L)},${r1(h * 0.2)}Z`; }
  return fill(D[0], S.light, 0.3 * g) + fill(D[1], white, 0.42 * g);
}

// ================================================================ fog
// fog(t, { y, h, layer: "back" | "front", clear: [{ x, y, rx, ry }] })     banks of mist round the height y (their middle), h thick; drifting, breathing, never a flat veil.
//   power 0.2 a breath on the ground, 0.6 knee-deep banks, 1 the place drowns. back = far banks (behind the people), front = the low near ones. clear = holes that follow a face or a figure.
export function fog(t, o = {}) {
  const s = state(t, { ...o, wind: o.wind ?? 0.3 }, 0.55), S = scene(o), y = o.y ?? 1480, h = o.h ?? 380, col = o.col ?? S.tone(0.66), lampCol = S.lamps[0]?.col; let out = "";
  if (s.p <= 0.01) return ""; const N = 6;
  for (let i = 0; i < N; i++) {
    const q = i / (N - 1), front = i >= 4; if ((o.layer === "back" && front) || (o.layer === "front" && !front)) continue;
    const rise = smooth((s.p - 0.1 * (1 - q)) / 0.7), yb = y + lerp(-0.4, 0.55, q) * h, hh = h * lerp(0.2, 0.36, q) * (0.4 + 0.75 * rise), sd = s.seed * 7.7 + i * 13.1, go = s.wx * lerp(36, 130, q) + s.t * lerp(3, 9, q) * (i % 2 ? 1 : -1), a = lerp(0.42, 0.6, q) * smooth(s.p / 0.45) * (1 + 0.45 * smooth((s.p - 0.55) / 0.45));
    // the body of the bank: long soft puffs, big ones and small ones, each at its own pace, thicker where they meet
    const g = puffFill(col, a); out += g.def; for (let j = 0; j < 8; j++) { const big = hash(sd, j) ** 1.5, rx = lerp(320, 640, big), wide = W + 2 * rx, x = -rx + wrap(hash(sd, j + 9) * wide + go * (0.8 + 0.6 * hash(sd, j + 18)), wide), ry = hh * lerp(0.4, 0.95, hash(sd, j + 27)) * (1 + 0.1 * Math.sin(s.t * 0.55 + j * 2 + i)); out += `<ellipse cx="${r1(x)}" cy="${r1(yb + hh * 0.75 * jit(sd, j + 36) + 9 * Math.sin(s.t * 0.42 + j * 1.7))}" rx="${r1(rx)}" ry="${r1(ry)}" fill="${g.url}"/>`; }
    // one hand-cut veil in it, so it belongs to the drawn world: a long torn band that comes and goes
    for (let j = 0; j < 2; j++) { const L = lerp(420, 900, hash(sd, j + 50)), wide = W + 2 * L, x = -L + wrap(hash(sd, j + 52) * wide + go * 1.3, wide), yv = yb + hh * (0.5 * jit(sd, j + 54)), th = hh * (0.13 + 0.14 * hash(sd, j + 56)), P = [], Q = []; for (let m = 0; m <= 8; m++) { const v = m / 8, e = Math.sin(Math.PI * v) ** 0.7, xx = x + (v - 0.5) * L, yy = yv + hh * 0.16 * wobble(xx / 260 - s.t * 0.12, sd + j); P.push([xx, yy - th * e * (0.6 + 0.5 * noise(xx / 90 + s.t * 0.2, sd))]); Q.push([xx, yy + th * e * 0.6]); } out += fill(curve([...P, ...Q.reverse().slice(1, -1)], true), S.tone(0.8), 0.3 * a * (0.7 + 0.3 * Math.sin(s.t * 0.6 + j * 3 + i))); }
  }
  for (const l of lampCol ? S.lamps : []) { const g = puffFill(l.col, 0.42 * smooth(s.p / 0.5) * (l.k ?? 1)); if (o.layer !== "front") out += `${g.def}<ellipse cx="${r1(l.x)}" cy="${r1(l.y)}" rx="${r1(l.r * 0.95)}" ry="${r1(l.r * 0.8)}" fill="${g.url}" style="mix-blend-mode:screen"/>`; }
  if (!o.clear?.length) return `<g>${out}</g>`;
  const m = uid("fm"), g = puffFill("#000", 1); return `<mask id="${m}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">${g.def}<rect width="${W}" height="${H}" fill="#fff"/>${o.clear.map((c) => `<ellipse cx="${r1(c.x)}" cy="${r1(c.y)}" rx="${r1(c.rx * 1.6)}" ry="${r1(c.ry * 1.6)}" fill="${g.url}"/>`.repeat(2)).join("")}</mask><g mask="url(#${m})">${out}</g>`;
}
