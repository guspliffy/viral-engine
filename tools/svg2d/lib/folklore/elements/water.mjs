// Water that always moves: a sea from mirror-calm to storm, the near water that covers people, a beach with waves running up, rings and splashes. Shared options: README.md in this folder.
// Taken from: the Selkie's bay (marks that are born, slide and thin out, so there is no loop; the moon's road; near water), the Lusca (waterline to stand in), Dark River (foam = round heaps, never thin blades: those read as grass).
import { clamp, lerp, smooth, wrap, r1, r2, hash, jit, noise, wobble, TAU, state, there, scene, fill, line, curve, disc, sliver, glow, mix, uid } from "./core.mjs";

const coloursOf = (o) => { const S = scene(o), c = o.cols ?? {}; return { S, deep: c.deep ?? mix(S.dark, "#02030f", 0.35), body: c.body ?? S.tone(0.13), lit: c.lit ?? S.tone(0.36), pale: c.pale ?? S.tone(0.62), foam: c.foam ?? mix(S.light, "#ffffff", 0.35), foamD: c.foamD ?? S.tone(0.55), glint: c.glint ?? mix(S.light, "#ffffff", 0.45) }; };
const ROWS = 11;
// foam = one white mass of overlapping balls [x, y, r] with its shade underneath; the balls must overlap (a row of single balls reads as a pearl necklace)
const heaps = (list, C, a = 1) => { let s = "", b = "", h = ""; for (const [x, y, r] of list) { if (r < 1) continue; s += disc(x + r * 0.08, y + r * 0.5 + 1, r, r * 0.8); b += disc(x, y, r, r * 0.86); if (r > 9 && hash(Math.round(r * 97)) > 0.62) h += `M${r1(x - r * 0.5)},${r1(y + r * 0.34)}q${r1(r * 0.45)},${r1(r * 0.34)} ${r1(r * 0.95)},${r1(-r * 0.12)}`; } return fill(s, C.foamD, a) + fill(b, C.foam, a) + line(h, C.foamD, 2.4, 0.5 * a); };

// sea(t, { horizon, bottom, moon: x | null, flow, cols }) -> { svg, wl(x), row(g) }
//   power 0.05 a still lake at night, 0.3 a calm sea, 0.6 swell, 1 storm with white caps. The rows of swell are born at the horizon and roll towards us.
//   wind > 0 pushes the marks to the right; flow = a river's current in the same unit (use it with power 0.15 .. 0.3).
export function sea(t, o = {}) {
  const s = state(t, o, 0.35), C = coloursOf(o), hy = o.horizon ?? 760, yb = o.bottom ?? 1960, hh = yb - hy, p = s.p, push = s.wx * 60 + s.t * (o.flow ?? 0) * 260, yOf = (g) => hy + hh * Math.pow(g, 1.75);
  const amp = (g) => lerp(0.8, 128, Math.pow(g, 0.95)) * (0.04 + 0.96 * Math.pow(p, 1.7)) * (hh / 1200);
  const rowY = (g, sd) => { const lam = lerp(150, 1080, g), A = amp(g), w1 = lerp(2.1, 1.05, g); return (x) => { const a0 = ((x - push * g) / lam) * TAU + sd * 1.7 - s.t * w1, a = a0 + 0.55 * p * Math.cos(a0) + 0.5 * Math.sin(((x - push * g) / lam) * 1.9 + sd), b = ((x - push * g) / (lam * 0.41)) * TAU + sd * 2.9 + s.t * w1 * 1.3; return yOf(g) - A * (1.8 * Math.pow(0.5 + 0.5 * Math.sin(a), 1.8 + 0.9 * p) - 0.6 + 0.24 * Math.sin(b)); }; };
  const roll = s.t * 0.11, base = Math.floor(roll), list = []; for (let i = 0; i < ROWS; i++) { const g = (i + roll - base) / ROWS; list.push({ g, sd: (i - base) * 3.17 + s.seed * 19 }); }
  let out = `<rect x="-40" y="${r1(hy)}" width="1160" height="${r1(hh)}" fill="${mix(C.body, C.lit, 0.3)}"/>`;
  const mx = o.moon, marksOf = (r, y, near, tone) => {     // slivers of light and dark that ride on this row
    const m = Math.round(lerp(26, 15, r.g)), gap = near - yOf(r.g);
    for (let j = 0; j < m; j++) {
      const c = s.t / (2.6 + 1.4 * hash(j, r.sd)) + hash(j, r.sd + 1), n = Math.floor(c), u = c - n, e = Math.pow(Math.sin(Math.PI * u), 0.6), q = hash(j + n * 7.7, r.sd + 2), x = lerp(-90, 1170, q) + (u - 0.5) * (16 + 60 * r.g) * (1 + s.w * 2 + (o.flow ?? 0) * 5), L = lerp(26, 215, r.g) * (0.45 + hash(j + n, r.sd + 3)) * (0.6 + 0.4 * e), w = lerp(2, 13, r.g) * (0.55 + 0.7 * hash(j + n, r.sd + 4)) * e, k = hash(j + n, r.sd + 5);
      tone(k < 0.46 ? "dark" : k < 0.86 ? "lit" : "pale", sliver(x, y(x) + 4 + gap * (0.08 + 0.85 * hash(j + n, r.sd + 6)), L, k > 0.46 ? w * 0.75 : w * 1.15, L * 0.07 * jit(j + n, r.sd + 7)));
    }
    if (mx == null) return;
    for (let j = 0; j < (r.g > 0.35 ? 8 : 7); j++) { const tw = 0.5 + 0.5 * Math.sin(s.t * (1.6 + 1.8 * hash(j, r.sd + 8)) + j * 2.4 + r.sd), dx = jit(j, r.sd + 9), x = mx + dx * lerp(70, 210, r.g) * (0.45 + 0.75 * p + 0.3) + 8 * Math.sin(s.t * 1.2 + j), L = lerp(60, 200, r.g) * (0.45 + 0.6 * hash(j, r.sd + 10)) * (0.55 + 0.55 * tw) * (1.15 - 0.5 * Math.abs(dx)); tone("glint", sliver(x, y(x) + 3 + gap * ((j + 0.5) / 8), L, lerp(4, 17, r.g) * (0.4 + 0.65 * tw), L * 0.05)); }
  };
  for (const [i, r] of list.entries()) {
    const y = rowY(r.g, r.sd), step = lerp(60, 90, r.g), P = []; for (let x = -100; x <= 1190; x += step) P.push([x, y(x)]);
    const near = i + 1 < list.length ? yOf(list[i + 1].g) : yb + 60, A = amp(r.g), show = smooth(r.g / 0.07), col = mix(mix(C.body, C.lit, 0.34 * (1 - r.g)), C.deep, 0.62 * Math.pow(r.g, 0.8));
    let g = fill(`${curve(P)}L1190,${r1(yb + 60)}L-100,${r1(yb + 60)}Z`, col);
    if (A > 5) g += fill(curve(P) + "L" + P.slice().reverse().map(([x, v]) => `${r1(x)},${r1(v + A * (0.4 + 0.9 * clamp((yOf(r.g) + A * 0.5 - v) / (A * 1.6))))}`).join("L") + "Z", mix(col, C.lit, 0.6), 0.55);      // the lit face under the crest
    const T = {}; marksOf(r, y, near, (k, d) => { T[k] = (T[k] ?? "") + d; });
    g += fill(T.dark, mix(col, C.deep, 0.6), 0.85) + fill(T.lit, mix(col, C.lit, 0.75), 0.8) + fill(T.pale, C.pale, 0.75) + fill(T.glint, C.glint, 0.95);
    // white caps sit on the top of a crest, swell and fall apart
    if (p > 0.5 && r.g > 0.08) { const F = []; let lace = "", torn = "";
      for (let xi = -120; xi < 1220; xi += 14) { const vl = y(xi - 14), v = y(xi), vr = y(xi + 14); if (!(v < vl && v <= vr)) continue; const x = xi + (7 * (vl - vr)) / (vl - 2 * v + vr);            // a crest: the highest point between its neighbours, to a part of a px (else the foam would jump)
        const top = yOf(r.g) - v, k = there(0.4 + 0.55 * noise(x / 210 + s.t * 0.35, r.sd + 12), p) * smooth(top / (A * 0.9)); if (k < 0.08) continue;
        const R = clamp(A * 0.115, 1.6, 15) * (0.7 + 0.6 * noise(x / 90, r.sd)), wd = R * (8 + 5 * noise(x / 300, r.sd));
        for (let q = 0; q < 34; q++) { const u = q / 33, c = (u - 0.42) * 2, xx = x + c * wd * (0.6 + 0.4 * k), rr = R * k * Math.pow(Math.max(0, 1 - Math.abs(c) ** 1.6), 0.8) * (0.5 + 0.85 * hash(q, r.sd + 3)); if (rr < 0.46 * R * k) continue; F.push([xx, y(xx) + rr * 0.3, rr]); if (c > -0.35 && c < 0.45 && q % 2) F.push([xx + 1.1 * R, y(xx + R) + R * (0.5 + 0.5 * hash(q, r.sd + 8)), rr * 0.7]); }
        // what the crest loses: torn streaks that slide down its face, long ones near the top, short ones below
        for (let q = 0; q < 13; q++) { const v = (hash(q, r.sd + 22) + s.t * 0.22) % 1, L = wd * (0.75 - 0.5 * v) * (0.5 + 0.8 * hash(q, r.sd + 20)), xx = x + wd * (0.15 + (0.75 + 0.5 * v) * jit(q, r.sd + 21)), d = sliver(xx, y(xx) + A * (0.14 + 1.15 * v), L, 0.75 * R * k * (1.1 - v) * smooth(v / 0.12) + 0.5, L * 0.05 * jit(q, 2)); if (v < 0.5) torn += d; else lace += d; } }
      g += fill(lace, C.pale, 0.7) + fill(torn, C.foam, 0.85) + heaps(F, C); }
    out += show < 0.99 ? `<g opacity="${r2(show)}">${g}</g>` : g;
  }
  return { svg: `<g>${out}</g>`, wl: (x) => rowY(0.62, s.seed * 19)(x), at: { horizon: hy } };
}

// nearWater(t, { y, body: [[x, half width], ...], moon, depth }) -> { svg, wl(x) }     drawn AFTER people who stand in the water: see-through at its edge, dark below, with rings round every body
export function nearWater(t, o = {}) {
  const s = state(t, o, 0.3), C = coloursOf(o), y0 = o.y ?? 1400, A = lerp(3, 22, s.p), wl = (x) => y0 + A * Math.sin(x * 0.0085 + s.t * 1.25 - s.wx) + A * 0.55 * Math.sin(x * 0.019 - s.t * 1.9 + 2) - 0, id = uid("nw"), P = Array.from({ length: 15 }, (_, i) => [-80 + i * 90, wl(-80 + i * 90)]), top = curve(P), T = ["", "", ""], yb = 1960, hh = yb - y0;
  let out = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(y0 - A)}" x2="0" y2="${r1(y0 + (o.depth ?? 260))}"><stop offset="0" stop-color="${C.lit}" stop-opacity=".45"/><stop offset=".3" stop-color="${C.body}" stop-opacity=".8"/><stop offset=".7" stop-color="${mix(C.body, C.deep, 0.5)}" stop-opacity=".96"/><stop offset="1" stop-color="${C.deep}"/></linearGradient>` + fill(`${top}L1180,${yb + 40}L-80,${yb + 40}Z`, `url(#${id})`);
  for (let i = 0; i < 64; i++) { const c = s.t / 3.4 + hash(i, s.seed), n = Math.floor(c), u = c - n, g = 0.03 + 0.97 * hash(i + n * 3.3, 1), e = Math.pow(Math.sin(Math.PI * u), 0.6), x = lerp(-80, 1160, hash(i + n * 5.1, 2)) + (u - 0.5) * 60 * (1 + 2 * s.w), L = lerp(90, 300, g) * (0.4 + hash(i + n, 3)), k = hash(i + n, 4); T[k < 0.46 ? 0 : k < 0.82 ? 1 : 2] += sliver(x, wl(x) + 14 + (hh - 14) * g, L, lerp(6, 22, g) * (0.4 + 0.6 * hash(i + n, 5)) * e * (k < 0.46 ? 1.1 : 0.6), L * 0.06 * jit(i + n, 6)); }
  out += fill(T[0], C.deep, 0.62) + fill(T[1], C.lit, 0.6) + fill(T[2], C.pale, 0.75);
  if (o.moon != null) { let g = ""; for (let i = 0; i < 16; i++) { const tw = 0.5 + 0.5 * Math.sin(s.t * (1.4 + hash(i, 7)) + i * 2.1), L = (60 + 8 * i) * (0.5 + hash(i, 8)) * (0.5 + 0.7 * tw); g += sliver(o.moon + 90 * jit(i, 9), y0 + 16 + hh * Math.pow((i + 0.5) / 16, 1.2), L, (6 + i * 0.8) * (0.5 + 0.6 * tw), L * 0.05); } out += fill(g, C.glint, 0.85); }
  let ringD = ""; for (const [x, hw] of o.body ?? []) for (let i = 0; i < 3; i++) { const u = wrap(s.t / 2.4 + i / 3, 1), R = hw * (1.02 + 0.9 * u), a = Math.PI * 0.08 + 0.2 * u, dy = R * 0.2; ringD += `M${r1(x - R * Math.cos(a))},${r1(wl(x - R) + 3)}Q${r1(x)},${r1(wl(x) + dy * 1.9)} ${r1(x + R * Math.cos(a))},${r1(wl(x + R) + 3)}`; }
  return { svg: `<g>${out}${line(top, mix(C.lit, C.pale, 0.4), 3.4, 0.85)}${line(ringD, C.pale, 3, 0.6)}</g>`, wl };
}

// shore(t, { y, reach, sand, period }) -> { svg, edge(x) }     the beach in front: every wave rises at y, breaks, runs `reach` px up the sand towards us and slides back. Draw it over the sea's lower part.
export function shore(t, o = {}) {
  const s = state(t, o, 0.5), C = coloursOf(o), y0 = o.y ?? 1500, reach = (o.reach ?? 210) * (0.55 + 0.6 * s.p), T = o.period ?? 5.2, sand = o.sand ?? mix(C.S.dark, "#c9a27c", 0.34), wet = mix(sand, C.deep, 0.42), X = Array.from({ length: 16 }, (_, i) => -90 + i * 84);
  const run = (u) => (u < 0 ? 0 : u < 0.34 ? 1 - Math.pow(1 - u / 0.34, 2.2) : 1 - smooth((u - 0.34) / 0.66)), c0 = s.t / T, n0 = Math.floor(c0);
  const lobes = (x, n) => 0.72 + 0.28 * Math.sin(x * 0.0052 + n * 2.1) + 0.13 * Math.sin(x * 0.0147 + n * 4.4) + 0.05 * Math.sin(x * 0.034 + n), shoreY = (x) => y0 + 12 * Math.sin(x * 0.006 + 1);
  const edgeOf = (n) => { const u = (c0 - n) / 1.25; return (x) => shoreY(x) + reach * run(u) * lobes(x, n + s.seed * 5); };
  const W3 = [n0 - 1, n0], tide = (x) => Math.max(...W3.map((n) => edgeOf(n)(x)));
  // the sand, darker where the last wave has been (it dries slowly)
  let out = fill(`${curve(X.map((x) => [x, shoreY(x) - 26]))}L1180,1990L-90,1990Z`, sand), d = "";
  for (let i = 0; i < 90; i++) { const x = lerp(-20, 1100, hash(i, 71)), y = lerp(y0 + 20, 1950, hash(i, 72)); d += sliver(x, y, 14 + 46 * hash(i, 73), 3 + 3 * hash(i, 74), 2); } out += fill(d, mix(sand, C.S.dark, 0.3), 0.5);
  for (const n of [n0 - 2, n0 - 1, n0]) { const u = (c0 - n) / 1.25, mark = u < 0.34 ? run(u) : 1, dry = clamp(1 - (u - 0.34) / 1.6); if (dry > 0.02) out += fill(`${curve(X.map((x) => [x, shoreY(x) - 26]))}L${X.slice().reverse().map((x) => [x, shoreY(x) + reach * mark * lobes(x, n + s.seed * 5) + 9]).reduce((q, p, i, l) => (i ? q : curve(l).slice(1)), "")}Z`, wet, 0.7 * dry); }
  let front = ""; const born = (n) => smooth((c0 - n) / 0.17);     // a new sheet comes up out of the breaking wave, never from one frame to the next
  for (const n of W3) {
    const u = (c0 - n) / 1.25; if (u >= 1) continue; const e = edgeOf(n), back = smooth((u - 0.34) / 0.6), a = (1 - 0.55 * back) * born(n), P = X.map((x) => [x, e(x)]);
    const id = uid("sh"), end = Math.max(...P.map((q) => q[1])); front += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(y0 - 190)}" x2="0" y2="${r1(Math.max(end, y0 + 20))}"><stop offset="0" stop-color="${C.body}" stop-opacity="0"/><stop offset=".45" stop-color="${mix(C.body, C.lit, 0.25)}" stop-opacity=".9"/><stop offset="1" stop-color="${C.lit}" stop-opacity=".62"/></linearGradient>` + fill(`M-90,${r1(y0 - 190)}H1180L${curve(P.slice().reverse()).slice(1)}Z`, `url(#${id})`, a);
    // what the foam leaves behind on the sheet: broken lines that follow the edge, closer together near it
    let net = ""; for (const [q, v] of [0.86, 0.68, 0.45, 0.2].entries()) for (let x = -60, i = 0; x < 1140; i++) { const L = 60 + 170 * hash(i, n * 9 + q), Y = (xx) => lerp(y0 - 30, e(xx), v) + 9 * wobble(xx / 60, n + q) - 4; if (hash(i, n * 9 + q + 40) > 0.3) { const m = 5, up = [], lo = []; for (let z = 0; z <= m; z++) { const xx = x + (L * z) / m, w = (7 - 1.2 * q) * Math.sin(Math.PI * (0.05 + 0.9 * z / m)) * (0.6 + 0.8 * hash(z + i * 6, n + q)); up.push([xx, Y(xx) - w]); lo.push([xx, Y(xx) + w]); } net += curve([...up, ...lo.reverse()], true); } x += L + 20 + 50 * hash(i, n + q + 20); } front += fill(net, C.foam, 0.6 * a * smooth(u / 0.25));
    // the step along the edge must not depend on time, or the foam slides sideways
    const F = []; for (let x = -70, i = 0; x < 1150; i++) { const thick = 0.3 + 1.05 * noise(x / 150, n + 55), r0 = lerp(8, 23, hash(i, n + 50) ** 1.6) * thick, r = r0 * (0.6 + 0.6 * s.p) * (1 - 0.45 * back) * lerp(0.55, 1, smooth(u / 0.08)); F.push([x, e(x) - r * 0.35, r]); if (hash(i, n + 51) > 0.3 && thick > 0.6) F.push([x + r * 0.5, e(x) - r * (0.8 + 0.5 * noise(x / 90, n)), r * 0.75]); x += Math.max(4, r0 * 0.5); } front += heaps(F, C, a);
  }
  // the wave that comes next: it rises behind the shore line, curls and breaks into the sheet above
  for (const n of [n0 + 1, n0]) { const u = clamp((c0 - n + 1 - 0.42) / 0.58), over = Math.max(0, c0 - n), gone = born(n), H = 105 * (0.45 + 0.75 * s.p) * smooth(u / 0.75) * (1 - 0.75 * smooth((u - 0.8 + over) / 0.37)), yw = lerp(y0 - 175, y0 - 8, 0.35 * u + 0.65 * u * u) + 0.55 * reach * run(over / 1.25); if (u > 0.01 && H > 2 && gone < 0.99) { const crest = (x) => yw - H * (0.62 + 0.38 * Math.sin(x * 0.0061 + n * 1.9 + s.t * 0.3)) + 4 * Math.sin(x * 0.03 + s.t * 3), P = X.map((x) => [x, crest(x)]), a = smooth(u / 0.18);
    let wv = fill(`${curve(P)}L${curve(X.slice().reverse().map((x) => [x, yw + 16 + (shoreY(x) - y0) + 7 * Math.sin(x * 0.02 + s.t)])).slice(1)}Z`, mix(C.body, C.deep, 0.25), a) + fill(`${curve(P)}L${P.slice().reverse().map(([x, y]) => `${r1(x)},${r1(lerp(y, yw, 0.42))}`).join("L")}Z`, C.lit, 0.75 * a), st = ""; for (let i = 0; i < 26; i++) { const x = lerp(-60, 1140, hash(i, n + 60)), y = crest(x); st += `M${r1(x)},${r1(lerp(y, yw, 0.2))}q${r1(10 * jit(i, n))},${r1((yw - y) * 0.3)} ${r1(4 * jit(i, n))},${r1((yw - y) * (0.35 + 0.4 * hash(i, n + 61)))}`; } wv += line(st, C.pale, 3, 0.45 * a);
    const k = smooth((u - 0.45) / 0.4), F = []; if (k > 0.02) for (let x = -70, i = 0; x < 1150; i++) { const on = clamp((k * 1.4 - noise(x / 260, n + 5)) / 0.3), r0 = lerp(8, 25, hash(i, n + 62) ** 1.4) * (0.4 + 0.9 * noise(x / 130, n + 66)), r = r0 * on * (0.6 + 0.6 * s.p); if (r > 1.5) { F.push([x, crest(x) + r * 0.2, r]); if (hash(i, n + 63) > 0.4) F.push([x + 6, crest(x) + r * 1.35, r * 0.7]); } x += Math.max(4, r0 * 0.5); } wv += heaps(F, C); front = (gone > 0 ? `<g opacity="${r2(1 - gone)}">${wv}</g>` : wv) + front; } }
  return { svg: `<g>${out}${front}</g>`, edge: tide };
}

// rings(t, [{ x, y, t0, k, n, every }]) -> svg     circles running out from a touch, a drop, a tug. every = again each e seconds.
export function rings(t, list, o = {}) {
  const C = coloursOf(o); let d1 = "", d2 = ""; for (const q of list) { let e = t - (q.t0 ?? 0); if (e < 0) continue; if (q.every) e = wrap(e, q.every); for (let i = 0; i < (q.n ?? 3); i++) { const u = (e - i * 0.28) / (q.life ?? 1.7); if (u <= 0 || u >= 1) continue; const R = (q.k ?? 90) * (0.12 + 0.95 * Math.pow(u, 0.7)); if (u < 0.45) d1 += disc(q.x, q.y, R, R * (q.sq ?? 0.28)); else d2 += disc(q.x, q.y, R, R * (q.sq ?? 0.28)); } }
  return line(d1, C.pale, 4, 0.85) + line(d2, C.lit, 3, 0.6);
}
// splash(t, { x, y, t0, k }) -> svg     something heavy goes in: a crown of round drops and a collar of foam, 1.1 s
export function splash(t, o = {}) {
  const C = coloursOf(o), e = t - (o.t0 ?? 0), k = o.k ?? 100, sd = o.seed ?? 1; if (e < 0 || e > 1.9) return ""; const { x = 540, y = 1400 } = o; let D = [], F = [];
  for (let i = 0; i < 26; i++) { const vx = jit(i, sd) * 2.5 * k, vy = (2.6 + 3.6 * hash(i, sd + 1)) * k * (1.15 - Math.abs(vx) / (4 * k)), py = y - vy * e + 5.6 * k * e * e, r = k * (0.05 + 0.1 * hash(i, sd + 2) ** 2) * (1 - 0.3 * e); if (py < y + 4) D.push([x + vx * e, py, r]); }
  const w = smooth(e / 0.25), fade = 1 - smooth((e - 0.5) / 1.3); for (let i = 0; i < 17; i++) { const v = i / 16 - 0.5, R = k * 0.17 * (0.5 + 0.8 * hash(i, sd + 3)) * w * fade; F.push([x + v * 2 * k * (0.5 + 0.9 * w), y - R * 0.35 + 0.16 * k * Math.cos(v * 3), R]); }
  return rings(t, [{ x, y, t0: (o.t0 ?? 0) + 0.12, k: k * 2.6, n: 3 }], o) + heaps(F, C) + heaps(D, C);
}
