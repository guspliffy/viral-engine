// La Sayona: THE OUTSIDE: the road through the plains (seen from the car and from behind it), the field from above, the brake pedal. A4 (Opus 5.6), 22 Dec 2026. Numbers = legend-say-plan.mjs, colours = legend-say-look.mjs, kit = legend-say-props.mjs.
// ============================== USAGE ==============================
//   import * as SR from "./legend-say-road.mjs";     per frame: SY.resetIds(); SY.mood(...) FIRST; const R = SR.road("ROAD", t, { drive: 1 });
//   draw order: R.back -> reflection in R.glass.rear (sayGlass) -> R.glassTop -> the dress from R.at("dressFrom") -> R.front -> R.light -> SY.grade() SY.vignette() SY.grain()
//   drive: 0..1 = the car's speed, constant in the shot, OR keys [[t0, v0], [t1, v1], ...] when it changes (braking): the way travelled is then the true integral, nothing jumps or runs backwards.
// ROAD  (9)    low behind the car. o: drive, wind 0..1 (.6), push 0..1 (slow push towards the rear window, all parts together), lights 0..1 tail lights + beam in front, shake (SP.shake(t): the car only).
//              glass.rear = closed points of the rear window; at: "dressFrom" (the gap of her door, right side), "rear" (+ k: px per hh for a skull that fills it), "tailL" "tailR" "roof" "moon" "wheelR".
// ABOVE (19)   from above. u 0..1 = the car leaves the road and cuts its track; headlights 0..1; wind. The car stays near the middle, the field slides under it. at: "car" (+ ang), "track" (its start), "hood".
// PEDAL (19)   u 0..1 = the pedal sinks under his shoe like into water; ripples run in t. at: "pedal", "shoe".
//   SR.outside(V, t, o) = sky, moon, hills, road, grass alone (what the car's windows show): V = { horizon, moon, vx 540, E 1000 (px from horizon to the ground one unit away), half 1.85 (road half width, units), rise .3 }, o = { drive, dir 1 (looking ahead) | -1 (looking back), headlights, wind, box [x0, x1, y1], track (off the road: half width of the pale track in the grass instead of the road, .6 behind the car, .04 = untouched grass ahead) }.
//   SR.travel(t, drive) -> units travelled.   SR.moriche(x, y, h, seed, t) -> one palm.
// Deterministic: seeds and t only. ROAD ~90 KB, ABOVE ~80 KB, PEDAL ~15 KB.
import * as SY from "./legend-say-look.mjs";
import * as SP from "./legend-say-plan.mjs";
import * as SX from "./legend-say-props.mjs";
const { M, E, hash, mix, clamp, lerp } = SY;
const { r1, r2, D, jj, F, L, C, G, I, sp, rrPts, pathOf, bar, oval, soft } = SX;
const SPEED = 10, DZ = 1.15, FAR = 22;
export function travel(t, drive = 1) {
  if (!Array.isArray(drive)) return SPEED * drive * t;
  const K = drive; let d = SPEED * K[0][1] * Math.min(t, K[0][0]);
  for (let i = 0; i < K.length; i++) { const [a, v] = K[i], [b, w] = K[i + 1] ?? [1e9, v]; if (t <= a) break; const e = Math.min(t, b), ve = lerp(v, w, (e - a) / (b - a)); d += SPEED * (e - a) * (v + ve) / 2; }
  return d;
}
// ================================================================= sky
export function sky(V, t, o = {}) {
  const hz = V.horizon, id = SY.uid("s"), m = V.moon, y1 = o.box?.[2] ?? 1920; let s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M.night}"/><stop offset=".5" stop-color="${mix(M.night, M.night2, 0.14)}"/><stop offset=".82" stop-color="${mix(mix(M.night, M.night2, 0.5), M.cloud, 0.35)}"/><stop offset="1" stop-color="${mix(M.night2, mix(M.cloud, M.moth, 0.35), 0.5)}"/></linearGradient><rect x="-120" y="-120" width="1320" height="${r1(hz + 160)}" fill="url(#${id})"/>`;
  s += F(sp([[-120, hz * 0.45], [180, hz * 0.4], [430, hz * 0.52], [760, hz * 0.47], [1200, hz * 0.58], [1200, hz + 20], [-120, hz + 20]], true), M.night2, 0.12);
  let st = ""; for (let i = 0; i < 26; i++) { const x = 1080 * hash(i * 3.3 + 1), y = hz * 0.8 * hash(i * 5.7 + 2); if (Math.hypot(x - m.x, y - m.y) > m.r * 2.6) st += `M${r1(x)},${r1(y)}l1,.5`; }
  s += L(st, M.moonDisc, 3.4, 0.5);
  if (o.moon !== false) {
    s += [2.5, 1.95, 1.5].map((q, i) => F(oval(m.x, m.y, m.r * q, m.r * q * 0.98, 5 + i, 14), mix(M.night2, M.moonDisc, 0.34), [0.17, 0.2, 0.26][i])).join("");
    const d = oval(m.x, m.y, m.r, m.r * 0.99, 2, 12), c = (u, v, r, q) => F(oval(m.x + u * m.r, m.y + v * m.r, r * m.r, r * 0.86 * m.r, q, 7), mix(M.moonDisc, M.night2, 0.3), 0.42);
    s += F(d, M.moonDisc) + C(d, c(-0.42, -0.3, 0.2, 1) + c(0.3, -0.46, 0.13, 2) + c(0.16, 0.2, 0.26, 3) + c(-0.34, 0.46, 0.15, 4) + c(0.62, 0.34, 0.12, 5) + c(-0.7, 0.12, 0.1, 6) + F(sp([[m.x + m.r * 0.5, m.y - m.r * 1.1], [m.x + m.r * 0.8, m.y - m.r * 0.2], [m.x + m.r * 0.45, m.y + m.r * 0.7], [m.x - m.r * 0.3, m.y + m.r * 1.1], [m.x + m.r * 1.3, m.y + m.r * 1.2], [m.x + m.r * 1.3, m.y - m.r]], true), mix(M.moonDisc, M.night2, 0.45), 0.35));
  }
  // thin clouds: long tapered slivers, slowly drifting
  let c1 = "", c2 = "";
  for (let i = 0; i < 16; i++) { const y = hz * (0.12 + 0.8 * ((i * 0.618 + 0.1) % 1)), len = 120 + 260 * hash(i * 7 + 3), x = ((1080 + 700) * hash(i * 3 + 8) + (o.dir ?? 1) * t * (5 + 5 * hash(i))) % 1780 - 350, h = 8 + 10 * hash(i * 9); const d = `M${r1(x)},${r1(y)}q${r1(len * 0.3)},${r1(-h)} ${r1(len * 0.55)},${r1(-h * 0.5)}t${r1(len * 0.45)},${r1(-h * 0.1)}q${r1(-len * 0.2)},${r1(h * 0.9)} ${r1(-len * 0.45)},${r1(h * 0.7)}t${r1(-len * 0.55)},${r1(-h * 0.1)}Z`; if (i % 3) c1 += d; else c2 += d; }
  s += F(c1, mix(M.cloud, M.moth, 0.26), 0.95) + F(c2, mix(M.cloud, M.moth, 0.44), 0.9);
  const hill = (amp, off, sd) => { const p = []; for (let i = 0; i <= 12; i++) p.push([-90 + i * 105, hz - off - amp * (0.25 + 0.75 * hash(sd + i * 1.9)) * (1 - 0.55 * Math.exp(-(((i - 6) / 2) ** 2)))]); return sp([...p, [1200, hz + 30], [-120, hz + 30]], true, 0.8); };
  return s + F(hill(74, 20, 5), mix(M.hill, M.night2, 0.25)) + F(hill(44, 8, 11), mix(M.hill, M.night, 0.55));
}
// ================================================================= road + grass in perspective
export function outside(V, t, o = {}) {
  const hz = V.horizon, vx = V.vx ?? 540, En = V.E ?? 1000, off = o.track !== undefined, half = off ? o.track : V.half ?? 1.85, rise = V.rise ?? 0.42, dir = o.dir ?? 1, dist = travel(t, o.drive ?? 1), hl = clamp(o.headlights ?? 0.6) * (dir > 0 ? 1 : 0), wind = o.wind ?? 0.5, [x0, x1, y1] = o.box ?? [-40, 1120, 1960];
  let s = sky(V, t, o);
  const at = (X, z) => [vx + X * En / z, hz + En / z], zN = En / Math.max(30, y1 - hz), quad = (a, b, za, zb) => pathOf([at(a, za), at(b, za), at(b, zb), at(a, zb)]);
  s += F(`M-120,${r1(hz)}H1200V${r1(y1 + 40)}H-120Z`, mix(M.grassD, M.night, 0.25));
  if (off) s += F(quad(-half, half, 90, zN), mix(M.grass, M.grassL, 0.45)) + F(quad(-half * 0.82, -half * 0.36, 40, zN) + quad(half * 0.36, half * 0.82, 40, zN), mix(M.grassL, M.roadL, 0.35), 0.75);   // o.track: off the road, only the pale track she left
  else s += F(quad(-half, half, 90, zN), M.road) + F(quad(-half * 0.1, half, 90, zN), mix(M.road, M.night2, 0.35), 0.4) + F(quad(-half, -half + 0.07, 60, zN), M.roadL, 0.45) + F(quad(half - 0.07, half, 60, zN), M.roadL, 0.45);
  if (hl > 0) s += F(pathOf([at(-half * 0.95, 16), at(half * 0.95, 16), at(half * 1.05, zN), at(-half * 1.05, zN)]), mix(M.roadL, E.amberL, 0.35), 0.15 * hl) + F(pathOf([at(-half * 0.6, 11), at(half * 0.6, 11), at(half * 0.8, zN), at(-half * 0.8, zN)]), mix(M.roadL, E.amberL, 0.35), 0.15 * hl);
  // tar seams and stones: short strokes that run with the centre line
  let dash = "", tar = "";
  const P = 3.2, ph = ((dist * dir) % P + P) % P;
  for (let i = -1; i < 14; i++) { const za = i * P + P - ph, zb = za + 1.35; if (zb < zN) continue; dash += quad(-0.075, 0.075, Math.min(zb, 60), Math.max(za, zN * 0.98)); }
  for (let w = Math.floor((dir > 0 ? dist : -dist) / 0.9), i = 0; i < 16; i++) { const z = (w + i + 1) * 0.9 - (dir > 0 ? dist : -dist) + 0.4 * hash(w + i); if (z < zN || z > 14) continue; const X = jj((w + i) * 3.7, half * 0.85), q = at(X, z), l = (0.1 + 0.25 * hash(w + i * 3)) * En / z; tar += `M${r1(q[0])},${r1(q[1])}h${r1(l)}`; }
  if (!off) s += L(tar, mix(M.road, M.night, 0.5), 3, 0.55) + F(dash, mix(M.roadL, E.white, 0.25 + 0.3 * hl));
  // grass: rows across the plain, far to near; a row keeps its blades while it runs
  const sgn = dir > 0 ? 1 : -1, base = sgn > 0 ? dist : -dist, k0 = Math.floor(base / DZ), N = Math.ceil(FAR / DZ);
  s += F(`M-60,${r1(hz + 26)}` + Array.from({ length: 60 }, (_, i) => `L${-60 + i * 20.5},${r1(hz - 5 - (12 + 14 * hash(i * 3.1)) * (1 - 0.75 * Math.exp(-(((-60 + i * 20.5 - vx) / 90) ** 2))))}L${-50 + i * 20.5},${r1(hz + 4)}`).join("") + `V${r1(hz + 26)}Z`, mix(M.grassD, M.hill, 0.4));
  for (let i = N; i >= 1; i--) {
    const id = k0 + i, z = id * DZ - base, e = En / z; if (z < 1.2 || z > FAR) continue;
    const near = 1 - z / FAR, grow = clamp((FAR - z) / 2.5), yb = hz + e, H = e * (1 + rise) * grow; if (yb - H > y1 + 10) continue;
    const step = Math.max(0.19, z * 0.021), w = Math.max(3.4, e * 0.044); let a = "", b = "", g = "";
    for (const m of [-1, 1]) for (let q = 0; q < 60; q++) {
      const sd = id * 31.7 + q * 2.3 + m * 7.7, X = m * (half + 0.12 + (q + 0.7 * hash(sd)) * step), x = vx + X * e; if (x < x0 - e * 0.35 || x > x1 + e * 0.35) { if ((x - vx) * m > 0 && Math.abs(x - vx) > 700) break; continue; }
      const hh = Math.min(off ? 260 : 1e9, H * (q === 0 ? 0.55 : 0.68 + 0.42 * hash(sd + 1))), sway = wind * Math.sin(t * 1.7 + X * 0.9 + id * 0.55) * 0.13 + jj(sd + 2, 0.2) - m * 0.03, l = sway * hh;
      const d = `M${r1(x - w)},${r1(yb)}q${r1(l * 0.2)},${r1(-hh * 0.6)} ${r1(w + l)},${r1(-hh)}q${r1(-l * 0.55 + w * 0.5)},${r1(hh * 0.45)} ${r1(w - l)},${r1(hh)}Z`; const c = hash(sd + 3); if (c < 0.42) a += d; else if (c < 0.76) b += d; else g += d;
    }
    const lit = hl * Math.exp(-(((z - 6) / 4) ** 2)) * 0.3, T = (c) => mix(mix(c, M.hill, 0.3 * (1 - near)), E.amberL, lit * 0.5);
    if (z > zN && z < 16) { const q0 = half + 0.3, y2 = r1(Math.min(y1 + 40, hz + En / zN + 40)), e2 = y2 - hz; s += F([-1, 1].map((m) => `M${r1(vx + m * q0 * e)},${r1(yb - e * 0.03)}L${r1(vx + m * q0 * e2)},${y2}L${m < 0 ? -140 : 1220},${y2}V${r1(yb - e * 0.06)}Z`).join(""), T(mix(M.grassD, M.grass, 0.02 + 0.1 * near))); }
    s += F(a, T(mix(M.grassD, M.grass, 0.05 + 0.15 * near))) + F(b, T(mix(M.grass, M.grassL, 0.25))) + F(g, T(mix(M.grass, M.grassL, 0.6 + 0.4 * near)));
  }
  return s;
}
// a moriche palm: straight ringed trunk, a round head of fan leaves, a skirt of dead ones
export function moriche(x, y, h, seed = 1, t = 0, col = M.palm) {
  const w = h * 0.035, tx = x + h * jj(seed, 0.04), ty = y - h, tr = SY.taper([[x, y], [lerp(x, tx, 0.4) + w * 0.4, y - h * 0.4], [tx, ty]], w * 2, w * 1.3, w * 0.3, seed), lt = mix(col, M.night2, 0.5); let fr = "", hi = "", rg = "";
  for (let i = 0; i < 15; i++) { const a = (-205 + i * 16.5 + jj(seed + i, 6) + Math.sin(t * 1.1 + i) * 1.6) * D, R = h * (0.24 + 0.06 * hash(seed + i * 3)), c = Math.cos(a), n = Math.sin(a), cx = tx + c * R * 0.62, cy = ty + n * R * 0.6, tips = []; for (let q = -4; q <= 4; q++) { const b = a + q * 0.2, rr = R * (0.52 - 0.025 * q * q); tips.push([cx + Math.cos(b) * rr, cy + Math.sin(b) * rr + R * 0.05 * Math.abs(q)]); const b2 = a + (q + 0.5) * 0.2; if (q < 4) tips.push([cx + Math.cos(b2) * rr * 0.62, cy + Math.sin(b2) * rr * 0.62]); }
    const d = pathOf([[cx - c * R * 0.06, cy - n * R * 0.06], ...tips]); fr += L(`M${r1(tx)},${r1(ty)}L${r1(cx)},${r1(cy)}`, col, w * 0.35); if (i % 3 === 1 && n < 0.3) hi += d; else fr += F(d, col); }
  for (let i = 1; i < 9; i++) rg += `M${r1(lerp(x, tx, i / 9) - w * 0.7)},${r1(y - h * i / 9)}h${r1(w * 1.2)}`;
  return F(tr.replace(/\d+\.\d+/g, (v) => r1(+v)), col) + L(rg, lt, w * 0.2, 0.5) + F(sp([[tx - w * 1.3, ty - w], [tx + w * 1.3, ty - w], [tx + w * 2.1, ty + h * 0.12], [tx, ty + h * 0.09], [tx - w * 2, ty + h * 0.13]], true), mix(col, M.woodD, 0.3)) + fr + F(hi, lt, 0.85);
}
// ================================================================= the old car from behind (ROAD). local units: W = 100 wide, origin = middle of the bumper line, y down
function carBehind(x, y, w, t, o) {
  const k = w / 100, P = (u, v) => [x + u * k, y + v * k], S = (pts, closed = true, ten = 1) => sp(pts.map((p) => P(...p)), closed, ten), body = M.vinyl, bodyD = M.vinylD, bodyL = M.vinylL, cream = mix(M.piping, M.night2, 0.22), creamD = mix(M.piping, M.night, 0.5), lit = clamp(o.lights ?? 1), iw = 7.5;
  const out = S([[-49, 6], [-50, -6], [-48, -19], [-43, -26], [-30, -29], [0, -30], [32, -29], [46, -26], [52, -18], [54, -6], [53, 6], [48, 13], [0, 15], [-45, 13]]), roof = S([[-33, -26], [-31, -36], [-27, -47], [-22, -54], [-10, -57], [4, -57.5], [18, -56.5], [27, -53], [33, -45], [38, -34], [41, -26], [0, -23]]);
  const rear = rrPts(...P(2.2, -40.5), 50 * k, 19.5 * k, 6 * k, { bulge: 2.2 * k, taper: 0.09, seed: 3 }), rd = sp(rear, true);
  const side = S([[31, -46], [37, -34], [39.5, -28], [34.5, -28], [30.5, -38]]);
  let b = F(S([[-60, 26], [-40, 20], [0, 18], [44, 20], [62, 26], [40, 32], [0, 34], [-42, 32]]), mix(M.night, SY.INK, 0.5), 0.6);      // shadow
  const tyre = (cx, sw) => { const d = S([[cx - 7 * sw, 8], [cx + 7 * sw, 8], [cx + 7.4 * sw, 22], [cx + 5.6 * sw, 26.5], [cx - 5.6 * sw, 26.5], [cx - 7.2 * sw, 22]]); return F(d, SY.INK) + F(S([[cx - 4.4 * sw, 12], [cx - 1 * sw, 12], [cx - 1.4 * sw, 25], [cx - 4.6 * sw, 24]]), M.chromeD, 0.75) + L(pathOf([P(cx - 5, 17), P(cx + 5, 17.4)], false) + pathOf([P(cx - 5, 21), P(cx + 5, 21.3)], false), M.chromeD, 2.2, 0.6); };
  b += tyre(-37, 1) + tyre(42, 1.05);
  b += F(S([[-30, 12], [32, 12], [30, 20], [-28, 20]]), SY.INK) + F(roof, creamD) + C(roof, F(S([[-34, -26], [-31, -40], [-22, -55], [4, -60], [24, -57], [28, -48], [26, -24]]), cream) + F(S([[-20, -56], [2, -58.6], [20, -56.6], [16, -54.4], [0, -55.4], [-14, -54]]), mix(M.piping, E.white, 0.3), 0.9)) + I(roof, iw, 3);
  b += F(side, mix(M.night, M.night2, 0.35)) + L(side, SY.INK, 5);
  b += L(rd, SY.INK, 1.9 * k + 9) + L(rd, M.chrome, 1.9 * k) + F(rd, mix(M.night, SY.INK, 0.35)) + C(rd, F(S([[-30, -34], [-16, -37], [2, -35.5], [22, -37], [36, -34], [36, -20], [-30, -20]]), bodyD) + L(S([[-30, -34], [-16, -37], [2, -35.5], [22, -37], [36, -34]], false), M.piping, 0.7 * k, 0.8) + F(pathOf([P(-22, -52), P(-13, -52), P(-21, -28), P(-30, -28)]), M.sheenG, 0.2));
  // body: the boot lid, the round fins, cel light from the moon on the top edge
  b += F(out, bodyD) + C(out, F(S([[-52, 2], [-50, -20], [-40, -31], [0, -34], [44, -31], [50, -20], [49, 0], [30, 4], [0, 4.6], [-34, 4]]), body) + F(S([[-47, -20], [-40, -26.4], [-24, -28.6], [6, -29.4], [30, -28.4], [45, -25.4], [49, -20], [30, -25], [2, -25.8], [-26, -25]]), bodyL) + F(S([[-47, -19], [-43, -24], [-42, -12], [-45, 2], [-50, 4]]), mix(bodyL, E.moonRim, 0.35), 0.8) + F(S([[40, -28], [49, -24], [58, -8], [56, 14], [44, 14], [47, -2], [45, -18]]), M.vinylDD, 0.8) + F(S([[-20, -24], [-8, -26], [-12, -8], [-26, -8]]), bodyL, 0.4));
  b += L(S([[-31, -26], [-32, -16], [-30, -5], [0, -3.6], [32, -5], [34, -16], [33, -26]], false), M.vinylDD, 4) + L(S([[-29.4, -25], [-30.4, -16], [-28.6, -6.4]], false), bodyL, 2.4, 0.8);
  b += I(out, iw, 5);
  b += bar(S([[-28, -9.5], [0, -8.2], [30, -9.5]], false), 1.4 * k, 4, { ink: 5 }) + F(S([[-3, -13], [3, -13], [2.2, -9.6], [-2.2, -9.6]]), M.chrome) + L(S([[-3, -13], [3, -13], [2.2, -9.6], [-2.2, -9.6]]), SY.INK, 3.4);
  const plate = sp(rrPts(...P(1, 0.4), 21 * k, 8 * k, 1.1 * k, { seed: 5 }), true); b += F(plate, mix(M.piping, M.night2, 0.2)) + L(plate, SY.INK, 5) + F(oval(...P(-7.4, 0.4), 0.6 * k, 0.6 * k, 2, 6) + oval(...P(9.4, 0.4), 0.6 * k, 0.6 * k, 3, 6), M.chromeD) + L(pathOf([P(-5, 3), P(7, 3.1)], false), M.chromeD, 3, 0.6);
  let light = "";
  for (const [cx, rx, key] of [[-41, 5.2, "L"], [45.6, 5, "R"]]) { const c = P(cx, -9), d = oval(c[0], c[1], rx * k, 6.8 * k, cx + 60, 12), d2 = oval(c[0], c[1] - 0.4 * k, rx * 0.72 * k, 4.9 * k, cx + 70, 10), red = mix(M.chiliD, M.chili, lit); b += L(d, SY.INK, 10) + F(d, M.chrome) + F(sp([P(cx - rx * 0.9, -10), P(cx - rx * 0.5, -14.4), P(cx + rx * 0.4, -15), P(cx, -13.6), P(cx - rx * 0.6, -11)], true), M.chromeL) + F(d2, red) + L(d2, SY.INK, 4) + F(oval(c[0], c[1] - k, rx * 0.36 * k, 2.4 * k, cx + 80, 8), mix(red, E.amberL, 0.55 * lit), 0.9);
    light += soft(c[0], c[1], 24 * k, 17 * k, M.chili, 0.75 * lit, cx + 90) + soft(c[0], y + 29 * k, 17 * k, 6 * k, M.chili, 0.5 * lit, cx + 91); }
  b += bar(S([[-50, 8.4], [-46, 10.4], [0, 12], [48, 10.4], [54, 8]], false), 4.4 * k, 7) + [-19, 21].map((u) => { const d = S([[u - 1.7, 6.6], [u + 1.7, 6.6], [u + 1.9, 15.4], [u - 1.9, 15.4]]); return F(d, M.chrome) + L(d, SY.INK, 4.6) + L(pathOf([P(u - 0.7, 8), P(u - 0.8, 13)], false), M.chromeL, 3); }).join("");
  // her door on the right: its edge, the handle, the gap the dress hangs out of
  b += L(S([[43, -25], [48.4, -14], [50.6, 0], [50, 11]], false), SY.INK, 5) + bar(pathOf([P(46.6, -20.5), P(49.6, -18.2)], false), 1.1 * k, 3, { ink: 5 });
  b += F(oval(...P(-24, 19.4), 2 * k, 1.5 * k, 4, 8), M.chromeD) + L(oval(...P(-24, 19.4), 2 * k, 1.5 * k, 4, 8), SY.INK, 4);
  return { svg: b, rear, rd, light, P, k };
}
function viewRoad(V, t, o) {
  const c = V.car, u = clamp(o.push ?? 0), z = 1 + 0.3 * u, tr = SP.cam(z, [c.x + 14, c.y - 190], [70 * u, 40 * u]), S = o.shake ?? { x: 0, y: 0, r: 0 }, mv = ([x, y]) => { const px = c.x + 14, py = c.y - 190; return [px + 70 * u + (x + S.x - px) * z, py + 40 * u + (y + S.y - py) * z]; };
  const O = { horizon: V.horizon, moon: V.moon, vx: 505, E: 900, half: 1.05, rise: 0.12 }, wind = o.wind ?? 0.6, dist = travel(t, o.drive ?? 1);
  let b = outside(O, t, { drive: o.drive ?? 1, headlights: 0.35 * (o.lights ?? 1), wind });
  b += moriche(166, V.horizon + 14, 330, 4, t) + moriche(66, V.horizon + 26, 250, 9, t);
  // silver bands of wind over the plain, hand-cut, sliding
  let bd = ""; for (let i = 0; i < 6; i++) { const m = i % 2 ? 1 : -1, v = ((t * 0.16 + i * 0.37) % 1), y = V.horizon + 8 + 150 * (i / 6) ** 1.4, x = m > 0 ? lerp(560, 1150, v) : lerp(400, -160, v); bd += sp([[x - 120, y], [x - 20, y - 12], [x + 110, y - 3], [x + 30, y + 9]], true); }
  b += F(bd, M.grassL, 0.3);
  const car = carBehind(c.x, c.y + 60, c.w, t, o), sh = `translate(${r1(S.x)} ${r1(S.y)}) rotate(${r2((S.r ?? 0) * 0.5)} ${c.x} ${c.y + 200})`;
  const beam = clamp(o.lights ?? 1) > 0 ? F(pathOf([[505 - 26, V.horizon + 14], [505 + 30, V.horizon + 14], [c.x + 420, c.y + 70], [c.x - 390, c.y + 70]]), E.amberL, 0.16 * (o.lights ?? 1)) : "";
  // tall blades right at the camera, both lower corners
  let fg = ""; for (const [i, bx, n0] of [[0, -40, 11], [1, 1120, 13]]) for (const [col, q] of [[mix(M.grassD, M.night, 0.35), 0], [M.grassD, 1], [mix(M.grass, M.grassL, 0.25), 2]]) { let d = ""; for (let j = 0; j < n0; j++) { const sd = i * 50 + q * 17 + j * 3.1, x = bx + (i ? -1 : 1) * 250 * hash(sd) ** 1.3, h = 330 + 330 * hash(sd + 1) - Math.abs(x - bx) * 0.7, l = (jj(sd + 2, 0.2) + (i ? -0.1 : 0.1) + 0.1 * wind * Math.sin(t * 2.1 + j + i)) * h, w = 9 + 8 * hash(sd + 3); d += `M${r1(x - w)},1990q${r1(l * 0.15)},${r1(-h * 0.6)} ${r1(w + l)},${r1(-h)}q${r1(-l * 0.5 + w * 0.6)},${r1(h * 0.45)} ${r1(w - l)},${r1(h)}Z`; } fg += F(d, col); }
  const pt = { dressFrom: car.P(50.4, 3), rear: car.P(2.2, -40), tailL: car.P(-41, -9), tailR: car.P(45.6, -9), roof: car.P(2, -57), wheelR: car.P(42, 26), moon: [V.moon.x - S.x, V.moon.y - S.y] };
  return { back: G(tr, b + beam + G(sh, car.svg)), glass: { rear: car.rear.map(mv) }, glassTop: G(tr, G(sh, C(car.rd, F(pathOf([car.P(9, -53), car.P(13, -53), car.P(3, -27), car.P(-1, -27)]), M.sheenG, 0.24)) + L(car.rd, SY.INK, 5))), front: fg, light: G(tr, G(sh, car.light)),
    at: (nm) => { const p = pt[nm]; if (!p) throw new Error(`road ROAD: no at("${nm}") (have ${Object.keys(pt).join(", ")})`); const q = mv(p); return { x: r1(q[0]), y: r1(q[1]), k: r1(17.5 * car.k * z) }; } };
}
// ================================================================= from above
const PATHA = (u) => { const v = clamp(u), e = v * v * (1.5 - 0.5 * v); return [e * 1500, -v * 2300 + e * 260]; };
function viewAbove(V, t, o) {
  const u = clamp(o.u ?? 0.5), wind = o.wind ?? 0.6, [cx, cy] = PATHA(u), a = PATHA(Math.max(0, u - 0.01)), b = PATHA(Math.min(1, u + 0.01)), ang = Math.atan2(b[0] - a[0], -(b[1] - a[1])) / D, X = (x) => x - cx + V.car.x, Y = (y) => y - cy + V.car.y, hl = clamp(o.headlights ?? 0), w = V.car.w;
  let s = `<rect x="-120" y="-120" width="1320" height="2160" fill="${mix(M.grassD, M.grass, 0.3)}"/>`;
  // big tone bands of the field, then clumps on a fixed world grid (they never pop: a clump belongs to its cell)
  let tb = ""; for (let i = -1; i < 9; i++) { const wy = Math.floor((cy - 1100) / 420) * 420 + i * 420, y = Y(wy); if (y < -400 || y > 2300) continue; const id = Math.round(wy / 420); tb += sp([[-140, y + jj(id, 60)], [250, y - 60 + jj(id + 3, 50)], [640, y + jj(id + 5, 60)], [1220, y - 90], [1220, y + 90 + jj(id + 7, 40)], [700, y + 170], [260, y + 90], [-140, y + 180]], true); }
  s += F(tb, M.grassD, 0.5);
  const CW = 66, CH = 58, gx0 = Math.floor((cx - 640) / CW), gy0 = Math.floor((cy - 1010) / CH), cols = [mix(M.grassD, M.night, 0.3), M.grass, mix(M.grass, M.grassL, 0.5), M.grassL], pc = ["", "", "", ""];
  for (let j = 0; j < 36; j++) for (let i = 0; i < 20; i++) { const gx = gx0 + i, gy = gy0 + j, sd = gx * 12.9 + gy * 78.2, wx = (gx + 0.9 * hash(sd)) * CW, wy = (gy + 0.9 * hash(sd + 1)) * CH, x = X(wx), y = Y(wy); if (x < -50 || x > 1130 || y < -50 || y > 1970 || Math.abs(wx) < 178) continue;
    const c = hash(sd + 2), l = 26 + 26 * hash(sd + 3), lean = 0.5 + 0.3 * Math.sin(t * 1.4 + wx * 0.005 + wy * 0.003) * wind + jj(sd + 4, 0.35), dx = Math.sin(lean) * l, dy = -Math.cos(lean) * l; pc[c < 0.3 ? 0 : c < 0.7 ? 1 : c < 0.92 ? 2 : 3] += `M${r1(x)},${r1(y)}q${r1(dx * 0.2)},${r1(dy * 0.6)} ${r1(dx)},${r1(dy)}M${r1(x + 9)},${r1(y + 4)}q${r1(dx * 0.4)},${r1(dy * 0.4)} ${r1(dx * 1.3)},${r1(dy * 0.7)}M${r1(x - 9)},${r1(y + 3)}q0,${r1(dy * 0.4)} ${r1(dx * 0.5)},${r1(dy * 0.8)}`; }
  s += pc.map((d, i) => L(d, cols[i], [8, 6.5, 5.5, 4.5][i], i === 3 ? 0.85 : 1)).join("");
  // wind: pale sweeps that travel over the field
  let wd = ""; for (let i = 0; i < 5; i++) { const v = (t * 0.13 + i * 0.21) % 1, x = -350 + 1750 * v, y = 180 + i * 390 + 120 * Math.sin(i * 2.2) - 160 * v; wd += sp([[x - 240, y + 70], [x - 60, y - 10], [x + 190, y - 70], [x + 70, y + 34], [x - 90, y + 80]], true); } s += F(wd, M.grassL, 0.13 * (0.4 + wind));
  // the road (world x -170..170) with worn edges and its line
  const e0 = [], e1 = []; for (let i = 0; i <= 14; i++) { const wy = Math.floor((cy - 1100) / 160) * 160 + i * 160; e0.push([X(-165 + jj(wy, 9)), Y(wy)]); e1.push([X(165 + jj(wy + 5, 9)), Y(wy)]); }
  if (X(230) > 0) { const rd = sp([...e0, ...e1.slice().reverse()], true, 0.8); s += F(rd, M.road) + L(sp(e0) + sp(e1), mix(M.roadL, M.grassD, 0.4), 12, 0.7); let ds = ""; for (let i = 0; i < 12; i++) { const wy = Math.floor((cy - 1100) / 210) * 210 + i * 210; ds += pathOf([[X(-8), Y(wy)], [X(8), Y(wy)], [X(8), Y(wy + 110)], [X(-8), Y(wy + 110)]]); } s += F(ds, M.roadL); }
  // the track: pale, flattened, closing with its age; bent blades along both edges
  const N = 40, u0 = 0.16, L1 = [], R1 = [], L2 = [], R2 = []; let bl = "", bd = "", flat = "";
  if (u > u0) for (let i = 0; i <= N; i++) { const v = Math.min(u, u0 + i * 0.021), p = PATHA(v), q0 = PATHA(Math.max(0, v - 0.01)), q1 = PATHA(Math.min(1, v + 0.01)), l = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1, nx = -(q1[1] - q0[1]) / l, ny = (q1[0] - q0[0]) / l, age = clamp((u - v) / 0.75), idx = v < u ? i : 99, hw = w * 0.56 * (1 - 0.62 * age) * clamp((v - u0) * 14 + 0.2) + (v < u ? jj(idx, 5) : 0), x = X(p[0]), y = Y(p[1]);
    L1.push([x + nx * hw, y + ny * hw]); R1.push([x - nx * hw, y - ny * hw]); L2.push([x + nx * hw * 0.55, y + ny * hw * 0.55]); R2.push([x - nx * hw * 0.62, y - ny * hw * 0.62]); if (v >= u) break; }
  if (u > u0) { const tk = sp([...L1, ...R1.slice().reverse()], true, 0.8); s += L(tk, mix(M.grassD, M.night, 0.45), 26, 0.6) + F(tk, mix(M.grassL, M.roadL, 0.45)) + C(tk, L(sp(L2) + sp(R2), mix(M.grass, M.roadL, 0.25), w * 0.13, 0.85));
    const ST = 0.0085; for (let k = Math.ceil(u0 / ST); k * ST < u; k++) { const v = k * ST, p = PATHA(v), q1 = PATHA(Math.min(1, v + 0.01)), dx = q1[0] - p[0], dy = q1[1] - p[1], l = Math.hypot(dx, dy) || 1, tx = dx / l, ty = dy / l, age = clamp((u - v) / 0.75), hw = w * 0.56 * (1 - 0.62 * age) * clamp((v - u0) * 14 + 0.2); if (Y(p[1]) > 2050) continue;
      for (const m of [1, -1]) { const len = 40 + 34 * hash(k * 3 + m), out = lerp(0.95, -0.35, age * 1.1) + jj(k + m * 5, 0.25), bx = X(p[0]) - ty * m * hw, by = Y(p[1]) + tx * m * hw, ex = bx + (-ty * m * out + tx * -0.55) * len, ey = by + (tx * m * out + ty * -0.55) * len; const d = `M${r1(bx)},${r1(by)}Q${r1(bx - ty * m * out * len * 0.7)},${r1(by + tx * m * out * len * 0.7)} ${r1(ex)},${r1(ey)}`; if (k % 2) bl += d; else bd += d; }
      const q = jj(k * 7, 0.8) * hw; flat += `M${r1(X(p[0]) - ty * q)},${r1(Y(p[1]) + tx * q)}l${r1(-tx * 34)},${r1(-ty * 34)}`; }
    s += L(flat, M.grassL, 4, 0.7) + L(bd, mix(M.grassD, M.night, 0.2), 8) + L(bl, M.grassL, 6); }
  // the car from above, nose up, turned into its way
  const k = w / 100, S2 = (pts, c = true) => sp(pts.map((p) => [p[0] * k, p[1] * k]), c), sym = (h) => [...h, ...h.slice().reverse().filter((p) => p[0] > 0.01).map((p) => [-p[0], p[1]])], bo = S2(sym([[0, -112], [30, -109], [44, -98], [48, -70], [47, -20], [49, 40], [48, 78], [42, 100], [22, 108], [0, 109]])), cab = S2(sym([[0, -46], [28, -43], [37, -34], [38, 0], [36, 44], [28, 56], [0, 59]])), rf = S2(sym([[0, -24], [26, -22], [31, -14], [31, 26], [26, 36], [0, 38]]));
  let c = F(bo, mix(M.night, SY.INK, 0.4), 0.55).replace("<path", `<path transform="translate(${r1(20 * k)} ${r1(16 * k)})"`);
  if (hl > 0) c = F([[-1, 0], [1, 0]].map(([m]) => pathOf([[m * 37, -100], [m * 27, -104], [m * 4, -300], [m * 20, -330], [m * 56, -334], [m * 84, -306]].map(([a, b]) => [a * k, b * k]))).join(""), E.amberL, 0.34 * hl) + F(pathOf([[-38, -100], [38, -100], [118, -410], [70, -452], [0, -466], [-70, -452], [-118, -410]].map(([a, b]) => [a * k, b * k])), E.amberL, 0.17 * hl) + c;
  c += F(bo, M.vinylD) + C(bo, F(S2([[-60, -120], [20, -120], [30, -60], [26, 40], [16, 120], [-60, 120]]), M.vinyl) + F(S2([[-44, -96], [-34, -106], [-6, -109], [-20, -100], [-36, -84], [-40, -30], [-45, -30]]), mix(M.vinylL, E.moonRim, 0.4)) + L(S2([[0, -108], [1, -80], [0, -48]], false), M.vinylDD, 4) + L(S2([[-30, -104], [-31, -74], [-28, -48]], false) + S2([[30, -104], [31, -74], [28, -48]], false) + S2([[-32, 60], [-33, 84], [-28, 104]], false) + S2([[32, 60], [33, 84], [28, 104]], false), M.vinylDD, 3.4)) + I(bo, 6.5, 3);
  c += F(cab, mix(M.night, SY.INK, 0.25)) + C(cab, F(S2([[-40, -44], [-14, -48], [-26, -22], [-40, -18]]) + S2([[-34, 40], [-16, 38], [-22, 60], [-36, 58]]), M.sheenG, 0.5)) + L(cab, SY.INK, 5) + F(rf, mix(M.piping, M.night2, 0.5)) + F(S2([[-30, -16], [-22, -23], [14, -24], [6, 4], [-8, 36], [-24, 34], [-31, 24]]), mix(M.piping, M.night2, 0.2)) + L(rf, SY.INK, 5.5);
  c += bar(S2([[-40, -108], [0, -115], [40, -108]], false), 6 * k, 3, { ink: 6 }) + bar(S2([[-38, 108], [0, 113], [38, 108]], false), 6 * k, 5, { ink: 6 });
  for (const m of [-1, 1]) { const d = oval(m * 33 * k, -104 * k, 8 * k, 5 * k, m + 4, 8); c += F(d, mix(M.chromeD, E.amberL, hl)) + L(d, SY.INK, 4) + F(oval(m * 38 * k, 104 * k, 6 * k, 3.4 * k, m + 8, 7), mix(M.chiliD, M.chili, 0.4 + 0.6 * hl)); }
  s += G(`translate(${V.car.x} ${V.car.y}) rotate(${r2(ang)})`, c);
  // spray of torn blades at the nose once it is in the grass
  if (u > u0 + 0.03) { let sp2 = ""; for (let i = 0; i < 16; i++) { const v = (t * 2.4 + hash(i * 3)) % 1, m = i % 2 ? 1 : -1, q = ang * D, fx = m * (34 + 70 * v), fy = -96 + 60 * v + jj(i, 14), x = V.car.x + (fx * Math.cos(q) - fy * Math.sin(q)) * k, y = V.car.y + (fx * Math.sin(q) + fy * Math.cos(q)) * k, r = (hash(i) * 6 + v * 3); if (v < 0.92) sp2 += `M${r1(x)},${r1(y)}l${r1(Math.cos(r) * 22)},${r1(Math.sin(r) * 22)}`; } s += L(sp2, M.grassL, 5.5); }
  const pt = { car: [V.car.x, V.car.y], hood: [V.car.x + Math.sin(ang * D) * 80 * k, V.car.y - Math.cos(ang * D) * 80 * k], track: [X(PATHA(u0)[0]), Y(PATHA(u0)[1])] };
  return { back: s, glass: {}, glassTop: "", front: "", light: hl > 0 ? soft(pt.hood[0] + Math.sin(ang * D) * 200, pt.hood[1] - Math.cos(ang * D) * 200, 230, 230, E.amberL, 0.3 * hl) : "", at: (nm) => { const p = pt[nm]; if (!p) throw new Error(`road ABOVE: no at("${nm}")`); return { x: r1(p[0]), y: r1(p[1]), ang: r1(ang), k: w }; } };
}
// ================================================================= the brake pedal that sinks like into water
function viewPedal(V, t, o) {
  const u = clamp(o.u ?? 0.4), e = u * u * (3 - 2 * u), px = 545, wl = 1130, dy = lerp(-70, 210, e), py = wl - 60 + dy, wat = mix(M.night, SY.INK, 0.45), deep = mix(M.night2, M.night, 0.35);
  let s = `<rect x="-120" y="-120" width="1320" height="2160" fill="${mix(M.floor, SY.INK, 0.35)}"/>` + F("M-120,-120H1200V430L760,560L300,540L-120,640Z", M.dashD) + F("M-120,-120H1200V250L640,420L-120,470Z", M.dash, 0.8) + L("M-120,642L300,542L760,562L1200,432", M.piping, 9, 0.75) + L("M-120,642L300,542L760,562L1200,432", SY.INK, 4, 0.7);
  for (let i = 0; i < 7; i++) s += L(`M${120 + i * 150},${560 - i * 12}Q${130 + i * 140},840 ${60 + i * 165},${wl + 20}`, M.floor, 12, 0.7);      // ribs of the rubber mat running down into the dark
  s += F(sp([[-120, wl - 46], [200, wl - 62], [560, wl - 74], [900, wl - 60], [1200, wl - 48], [1200, 2060], [-120, 2060]], true, 0.6), wat);
  // still water: long flat reflections of the night
  let rf = ""; for (let i = 0; i < 16; i++) { const y = wl + 60 + i * 52 + jj(i, 14), l = 90 + 240 * hash(i * 3), x = 1080 * hash(i * 5 + 1) - l / 2 + Math.sin(t * 0.8 + i) * 14; rf += `M${r1(x)},${r1(y)}q${r1(l / 2)},${r1(-7 + 3 * Math.sin(t + i))} ${r1(l)},0q${r1(-l / 2)},9 ${r1(-l)},0Z`; } s += F(rf, deep, 0.7);
  const ringAt = (r, a, w, sd) => { const d = oval(px, wl + 24, r, r * 0.3, sd, 14); return L(d, SY.INK, w * 2.1, a * 0.7) + L(d, M.sheenG, w, a); };
  const act = clamp((u - 0.08) * 6);
  for (let i = 0; i < 5; i++) { const v = ((t * 0.55 + i / 5) % 1); s += ringAt(190 + 560 * v, act * Math.min(1, v * 6) * (1 - v) ** 1.1, 12 - 6 * v, 3 + i); }
  const plate = (y) => { const d = sp(rrPts(px, y, 330, 190, 34, { bulge: 5, taper: 0.06, seed: 4 }), true); let r = ""; for (let i = 0; i < 6; i++) r += `M${px - 128 + i * 50},${r1(y - 62)}l${r1(jj(i, 3))},124`; return `${L(`M${px + 40},${r1(y - 40)}C${px + 80},${r1(y - 260)} ${px + 40},${r1(y - 420)} ${px + 90},380`, SY.INK, 58)}${L(`M${px + 40},${r1(y - 40)}C${px + 80},${r1(y - 260)} ${px + 40},${r1(y - 420)} ${px + 90},380`, M.chromeD, 40)}${L(`M${px + 32},${r1(y - 40)}C${px + 72},${r1(y - 260)} ${px + 32},${r1(y - 420)} ${px + 82},380`, M.chrome, 14)}${F(d, mix(SY.INK, M.chromeD, 0.4))}${L(r, SY.INK, 15)}${L(r, M.chromeD, 5, 0.9)}${L(d, M.chrome, 17)}${I(d, 8, 5)}${L(`M${px - 140},${r1(y - 92)}Q${px - 40},${r1(y - 102)} ${px + 70},${r1(y - 98)}`, M.chromeL, 7, 0.9)}`; };
  // his shoe: worn brown leather, seen from above the ankle, toe on the pedal
  const sy = py - 40, sh = [[-150, -560], [-30, -600], [70, -560], [96, -420], [120, -300], [168, -190], [186, -80], [150, 20], [70, 66], [-20, 60], [-86, 14], [-112, -90], [-120, -210], [-146, -360]].map(([a, b]) => [px - 10 + a, sy + b]), sd = sp(sh, true), sole = sp(sh.map(([a, b], i) => [a + (i > 4 && i < 9 ? 10 : i > 8 ? -7 : 0), b + (i > 4 && i < 12 ? 22 : 0)]), true);
  const Q = (pts, c = false) => sp(pts.map(([a, b]) => [px - 10 + a, sy + b]), c), leather = M.wood, lace = [[-52, -250, 70, -262], [-46, -196, 82, -210], [-38, -142, 92, -156]];
  let shoe = F(sole, SY.INK) + L(sole, SY.INK, 8) + F(sd, M.woodD) + C(sd, F(Q([[-160, -560], [40, -620], [60, -420], [92, -290], [132, -180], [140, -90], [96, -10], [10, 20], [-80, -20], [-130, -200]], true), leather) + F(Q([[-90, -110], [-60, -30], [10, 2], [66, -14], [40, -34], [-20, -44], [-62, -100]], true), M.woodL) + L(Q([[-104, -96], [-30, -122], [60, -124], [172, -106]]), M.woodD, 7) + L(Q([[-104, -84], [-30, -110], [60, -112], [172, -94]]), M.woodL, 3, 0.8) + F(Q([[-66, -420], [66, -430], [104, -140], [30, -118], [-46, -130]], true), mix(M.woodD, SY.INK, 0.2)) + L(Q([[40, -90], [60, -70], [52, -40]]) + Q([[70, -96], [88, -72]]), M.woodD, 4, 0.8)) + I(sd, 9, 7);
  shoe += lace.map(([a, b, c, d]) => L(Q([[a, b], [(a + c) / 2, b + 16], [c, d]]), SY.INK, 19) + L(Q([[a, b], [(a + c) / 2, b + 16], [c, d]]), M.piping, 10)).join("");
  const cuff = Q([[-215, -1500], [-176, -640], [-168, -430], [-60, -392], [60, -400], [130, -440], [122, -640], [175, -1500]], true); shoe += F(cuff, M.dashD) + F(cuff, mix(M.shirtD, SY.INK, 0.35)) + C(cuff, F(Q([[-230, -1500], [-50, -1500], [-30, -700], [-60, -380], [-190, -400]], true), mix(M.shirtD, M.night2, 0.3)) + L(Q([[-172, -486], [-50, -446], [60, -452], [132, -492]]), SY.INK, 5, 0.7) + L(Q([[30, -1300], [44, -700], [10, -500]]), SY.INK, 6, 0.6)) + I(cuff, 9, 11);
  const whole = plate(py) + shoe, id = SY.uid("w"), id2 = SY.uid("w"), cut = `M-120,-900H1200V${wl + 20}Q${px + 330},${wl + 10} ${px + 250},${wl + 42}Q${px},${wl + 88} ${px - 250},${wl + 42}Q${px - 330},${wl + 10} -120,${wl + 20}Z`;
  s += `<clipPath id="${id}"><path d="${cut}"/></clipPath><clipPath id="${id2}"><path d="M-120,${wl - 20}H1200V2060H-120Z"/></clipPath><g clip-path="url(#${id2})"><g id="${id}g">${whole}</g>${F(`M-120,${wl - 20}H1200V2060H-120Z`, wat, 0.8)}</g><g clip-path="url(#${id})"><use href="#${id}g"/></g>`;
  const touch = clamp((py + 95 - wl) / 60); if (touch > 0) { const hw = lerp(120, 208, touch), d = `M${r1(px - hw)},${wl + 30}Q${px},${wl + 100} ${r1(px + hw)},${wl + 30}`; s += L(d, SY.INK, 15, touch) + L(d, M.sheenG, 8, touch) + L(`M${r1(px - hw * 0.8)},${wl + 62}Q${px - 20},${wl + 116} ${r1(px + hw * 0.5)},${wl + 76}`, M.chromeL, 4, touch * 0.8); }
  s += F(sp([[-120, 260], [60, 420], [40, 900], [-10, 1300], [-120, 1500]], true), SY.INK, 0.4);
  const pt = { pedal: [px, py], shoe: [px, sy - 200], water: [px, wl + 30] };
  return { back: s, glass: {}, glassTop: "", front: "", light: "", at: (nm) => { const p = pt[nm]; if (!p) throw new Error(`road PEDAL: no at("${nm}")`); return { x: r1(p[0]), y: r1(p[1]), k: 100 }; } };
}
export function road(view = "ROAD", t = 0, o = {}) { const V = SP.VIEWS[view], f = { ROAD: viewRoad, ABOVE: viewAbove, PEDAL: viewPedal }[view]; if (!f) throw new Error(`road: no view "${view}" (have ROAD, ABOVE, PEDAL)`); return f(V, t, o); }
