// STILLNESS: things that run, stop dead in the air, and start again (the Dullahan's three frozen sounds; reusable). R1 (Opus 5.6), 22 Dec 2026.
// ============================== USAGE ==============================
//   import { still, stillState, rain, flames, pendulum } from "./folklore/stillness.mjs";        stops = [[tStop, tGo], ...] in board seconds, tGo may be Infinity
//   still(t, stops) -> the time a thing should use: it runs, slows to zero in 4 frames, holds, starts again in 4 frames (never jumps, never runs backwards).
//   stillState(t, stops) -> { t (= still()), frozen 0..1 (0 runs, 1 stands), tBoard (= t, goes on) }: SPREAD it into the drawers below. Everything drawn from .t freezes by itself.
//   rain({ ...stillState(tb, stops), box: [x0, y0, x1, y1], n, seed, near, tA, burst, tunnel, release, lamps, cols, a, layer }) -> svg      (put it inside your own clip; box = where drops may be, px)
//      runs: short falling beads with a soft streak; stands: big clean glass beads (near = biggest radius px, default 19 -> beads 12..38 px across) with one glint and one dark crescent; the streak shrinks into the bead in 4 f, no jump.
//      n 78 (three depths, evenly spread at still time tA: pass tA = still(tStop + 1, stops) of the hold people look at longest)     layer "far" | "mid" | "near" | undefined = all (draw people between the layers)
//      burst [{ x, y, r, t0 }]: discs along the path of something that moves; a standing bead inside one bursts at that disc's t0 into 4 small drops that fall (overlapping discs: the earliest wins)
//      tunnel [{ x, y, r }]: no standing bead in there (it is already gone)      release { x, y, t0, v = 900 px/s }: the standing rain falls again, first near (x, y), then outward
//      lamps [{ x, y, r, col, a = 1 }]: a light near beads: those inside r get its colour (one bead lit like a lamp: r 40)      cols { body, dark, rim, glint, line }
//   beadAt({ x, y, r, cols, lit }) -> one standing bead (the lone drop in the window).      beads(o) (same o as rain) -> [{ x, y, r, depth }] where they stand, for lights and sound cues
//   flames({ ...stillState, x, y, w, h, seed, cols: { out, mid, core, line, glint }, sparks = 9, wind = 0, low 0..1 }) -> svg      (x, y) = middle of the fire's foot; three hand-cut tones that lick; standing: same shape and light, glassy edges, the sparks hang
//      low 1 = embers only.     flamePulse(t, seed) -> -1..1, the fire's breath, for light pools: call it with the STILL time so the light stops too.
//      sparkAt(o, i) -> { x, y, r }: where spark i is now (Tom's finger).
//   pendulum({ ...stillState, x, y, len, r, amp = 13 (deg), period = 2, tA, side = -1, cols: { rod, bob, bobD, bobL, line }, lw }) -> { svg, x, y, ang }     tA = the still time of its hold: it then stands at its far side, never in the middle.
// All pure functions of their numbers; seeded, no random, no clock. rain 78 beads = 15-25 KB, flames 6 KB.
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), lerp = (a, b, u) => a + (b - a) * u, r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100;
const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, j = (i, a = 1) => (hash(i) * 2 - 1) * a, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, mod = (a, b) => ((a % b) + b) % b;
const mix = (a, b, u) => { const p = (h, i) => parseInt(h.slice(i, i + 2), 16); return "#" + [1, 3, 5].map((i) => Math.round(lerp(p(a, i), p(b, i), clamp(u))).toString(16).padStart(2, "0")).join(""); };
export const SLOW = 4 / 30;
export function still(t, stops = []) {
  let lost = 0;
  for (const [a, b = Infinity] of stops) { if (t <= a) break; const d = Math.min(SLOW, (b - a) / 2), e = t - a;
    lost += e < d ? e * e / (2 * d) : t < b ? e - d / 2 : (() => { const u = t - b; return (b - a) - d / 2 + (u < d ? u - u * u / (2 * d) : d / 2); })(); }
  return t - lost;
}
export function stillState(t, stops = []) { let f = 0; for (const [a, b = Infinity] of stops) if (t > a) f = t < b ? clamp((t - a) / SLOW) : Math.max(0, 1 - (t - b) / SLOW); return { t: still(t, stops), frozen: sm(f), tBoard: t }; }

// ---------------------------------------------------------------- rain
export const DROPS = { body: "#4f7fd0", dark: "#26407e", rim: "#a8d0fa", glint: "#ffffff", line: "#121640" };
const LAY = [{ id: "far", share: 0.42, r: [0.32, 0.46], v: 1150, a: 0.62 }, { id: "mid", share: 0.36, r: [0.52, 0.72], v: 1500, a: 0.88 }, { id: "near", share: 0.22, r: [0.8, 1.02], v: 1950, a: 1 }];
function place(o) {      // every drop now: { x, y, r, f (1 = stands), depth, i, alive, burst }
  const { t = 0, frozen = 0, tBoard = t, box = [0, 0, 1080, 1920], n = 78, seed = 1, near = 19, tA = 1.0167 } = o, [x0, y0, x1, y1] = box, W = x1 - x0, H = y1 - y0, out = [];
  const pad = 60, span = H + 2 * pad, put = [], pick = (id, rad) => { let best = null, bd = -Infinity; for (let c = 0; c < 14; c++) { const x = x0 + W * hash(id + c * 0.37 + 0.11), y = span * hash(id * 1.3 + c * 0.53 + 7.7); let d = 1e9; for (const q of put) { const dx = q[0] - x, dy = Math.min(Math.abs(q[1] - y), span - Math.abs(q[1] - y)); d = Math.min(d, Math.hypot(dx, dy * 0.85) - (q[2] + rad) * 1.6); } if (d > bd) { bd = d; best = [x, y, rad]; } } put.push(best); return best; };
  [...LAY.entries()].reverse().forEach(([li, L]) => {
    const m = Math.max(1, Math.round(n * L.share));
    for (let i = 0; i < m; i++) { const id = seed * 97 + li * 1009 + i * 7, rad = near * lerp(L.r[0], L.r[1], hash(id + 2)), [x, yA] = pick(id, rad);
      let td = t, f = frozen; const yS = y0 - pad + mod(yA + L.v * (t - tA), span);
      if (o.release && frozen > 0.99) { const q = o.release, tr = q.t0 + Math.hypot(x - q.x, yS - q.y) / (q.v ?? 900) + 0.12 * hash(id + 3), e = tBoard - tr; if (e > 0) { f = 1 - sm(e / SLOW); td = t + (e < SLOW ? e * e / (2 * SLOW) : e - SLOW / 2); } }
      const yy = mod(yA + L.v * (td - tA), span), y = y0 - pad + yy, wrapped = td > t && yA + L.v * (td - tA) >= Math.floor((yA + L.v * (t - tA)) / span) * span + span;
      let alive = true, bt = null; if (f > 0.5 || (td > t && !wrapped)) { for (const q of o.tunnel ?? []) if (Math.hypot(x - q.x, yS - q.y) < q.r) alive = false; for (const q of o.burst ?? []) if (tBoard >= q.t0 && Math.hypot(x - q.x, yS - q.y) < q.r) bt = Math.min(bt ?? Infinity, q.t0); }
      out.push({ x, y: bt !== null ? yS : y, r: rad, f, depth: L.id, a: L.a, i: id, alive, bt, li }); } });
  return out;
}
export const beads = (o) => place(o).filter((d) => d.alive && d.bt === null).map(({ x, y, r, depth }) => ({ x, y, r, depth }));
const drop = (x, y, r, f, L) => {     // f 1 = bead with a small neck, 0 = a slim falling bead with its streak as neck; the round end stays at (x, y)
  const w = r * lerp(0.5, 1, f), up = lerp(L, r * 1.72, f), b = r * lerp(1.15, 1, f), nk = w * lerp(0.1, 0.13, f);
  return `M${r1(x - nk)},${r1(y - up)}q${r1(nk)},${r1(-nk * 1.2)} ${r1(2 * nk)},0C${r1(x + nk * 1.3)},${r1(y - lerp(up * 0.5, r * 1.16, f))} ${r1(x + w)},${r1(y - r * 0.85)} ${r1(x + w)},${r1(y)}C${r1(x + w)},${r1(y + b * 0.56)} ${r1(x + w * 0.56)},${r1(y + b)} ${r1(x)},${r1(y + b)}C${r1(x - w * 0.56)},${r1(y + b)} ${r1(x - w)},${r1(y + b * 0.56)} ${r1(x - w)},${r1(y)}C${r1(x - w)},${r1(y - r * 0.85)} ${r1(x - nk * 1.3)},${r1(y - lerp(up * 0.5, r * 1.16, f))} ${r1(x - nk)},${r1(y - up)}Z`;
};
const parts = (x, y, r, f) => ({     // the dark crescent (upper right), the light caught in the belly (lower left), the one glint
  dark: `M${r1(x + r * 0.08)},${r1(y - r * 0.86)}C${r1(x + r * 0.62)},${r1(y - r * 0.72)} ${r1(x + r * 0.96)},${r1(y - r * 0.2)} ${r1(x + r * 0.72)},${r1(y + r * 0.44)}C${r1(x + r * 0.62)},${r1(y - r * 0.12)} ${r1(x + r * 0.46)},${r1(y - r * 0.5)} ${r1(x + r * 0.08)},${r1(y - r * 0.86)}Z`,
  rim: `M${r1(x - r * 0.74)},${r1(y + r * 0.12)}C${r1(x - r * 0.62)},${r1(y + r * 0.66)} ${r1(x - r * 0.1)},${r1(y + r * 0.92)} ${r1(x + r * 0.42)},${r1(y + r * 0.7)}C${r1(x + r * 0.02)},${r1(y + r * 0.62)} ${r1(x - r * 0.42)},${r1(y + r * 0.44)} ${r1(x - r * 0.74)},${r1(y + r * 0.12)}Z`,
  glint: `M${r1(x - r * 0.52)},${r1(y - r * 0.12)}C${r1(x - r * 0.56)},${r1(y - r * 0.5)} ${r1(x - r * 0.3)},${r1(y - r * 0.66)} ${r1(x - r * 0.14)},${r1(y - r * 0.56)}C${r1(x - r * 0.06)},${r1(y - r * 0.42)} ${r1(x - r * 0.28)},${r1(y - r * 0.06)} ${r1(x - r * 0.52)},${r1(y - r * 0.12)}Z`, f });
const F = (d, c, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${r2(a)}"` : ""}/>` : "");
export function rain(o = {}) {
  const C = { ...DROPS, ...(o.cols ?? {}) }, all = place(o), A = o.a ?? 1, tb = o.tBoard ?? o.t ?? 0; let s = "";
  LAY.forEach((L, li) => { if (o.layer && o.layer !== L.id) return;
    let body = "", dark = "", rim = "", gl = "", lit = "", sp = "", spR = "", f0 = 1, any = false;
    for (const d of all) { if (d.li !== li || !d.alive) continue;
      if (d.bt !== null) { const e = tb - d.bt, u = e / 0.55; if (u >= 0 && u < 1) { for (let q = 0; q < 4; q++) { const an = -Math.PI * (0.12 + 0.25 * q + 0.06 * hash(d.i + q)), v = d.r * (9 + 6 * hash(d.i + q * 3)), px = d.x + Math.cos(an) * v * e * 1.5, py = d.y + Math.sin(an) * v * e * 1.7 + 1500 * e * e, rr = d.r * (0.3 + 0.14 * hash(d.i + q * 5)) * (1 - 0.6 * u); sp += drop(px, py, rr, 0.8, rr * 3); } if (e < 0.1) { const R = d.r * (1.1 + e * 14); spR += `M${r1(d.x - R)},${r1(d.y)}q${r1(R * 0.2)},${r1(-R * 0.8)} ${r1(R)},${r1(-R)}M${r1(d.x + R)},${r1(d.y + R * 0.1)}q${r1(-R * 0.2)},${r1(R * 0.8)} ${r1(-R * 0.9)},${r1(R * 0.9)}`; } } continue; }
      if (d.y < (o.box?.[1] ?? 0) - 45 || d.y > (o.box?.[3] ?? 1920) + 60) continue; any = true; f0 = Math.min(f0, d.f);
      const D = drop(d.x, d.y, d.r, d.f, 34 + d.r * 5.2), P = parts(d.x, d.y, d.r * lerp(0.5, 1, d.f), d.f); body += D;
      if (d.f > 0.25) { dark += P.dark; rim += P.rim; } gl += P.glint; const tw = 0.5 + 0.5 * Math.sin(tb * 1.1 + d.i); if (d.f > 0.9 && tw > 0.86 && d.r > 10) { const g = d.r * 1.1 * (tw - 0.86) / 0.14, gx = d.x - d.r * 0.32, gy = d.y - d.r * 0.36; gl += `M${r1(gx)},${r1(gy - g)}L${r1(gx + g * 0.14)},${r1(gy)}L${r1(gx)},${r1(gy + g)}L${r1(gx - g * 0.14)},${r1(gy)}Z`; }
      for (const q of o.lamps ?? []) { const e = 1 - Math.hypot(d.x - q.x, d.y - q.y) / q.r; if (e > 0) lit += F(D, q.col, clamp(e * 1.5) * 0.7 * (q.a ?? 1)) + F(P.rim, "#ffffff", clamp(e * 1.6) * 0.7 * (q.a ?? 1)); } }
    if (any) s += `<g opacity="${r2(L.a * A)}"><path d="${body}" fill="${mix(C.rim, C.body, 0.35 + 0.65 * f0)}" stroke="${C.rim}" stroke-width="${r1(lerp(0.8, near(o) * 0.085, f0) * (0.6 + 0.2 * li))}" opacity="${r2(lerp(0.72, 1, f0))}"/>${F(dark, C.dark, 0.9 * f0)}${F(rim, C.rim, 0.95 * f0)}${lit}${F(gl, C.glint, lerp(0.35, 1, f0))}</g>`;
    if (sp) s += `<g opacity="${r2(L.a * A)}"><path d="${sp}" fill="${C.rim}"/><path d="${spR}" fill="none" stroke="${C.glint}" stroke-width="${r1(1.5 + li)}" stroke-linecap="round"/></g>`; });
  return s;
}
const near = (o) => o.near ?? 19;
export function beadAt({ x, y, r = 20, cols = {}, lit = null }) { const C = { ...DROPS, ...cols }, P = parts(x, y, r, 1); return `<path d="${drop(x, y, r, 1, 0)}" fill="${lit ? mix(C.body, lit, 0.7) : C.body}" stroke="${C.rim}" stroke-width="${r1(r * 0.09)}"/>${F(P.dark, C.dark, lit ? 0.4 : 0.9)}${F(P.rim, lit ? "#ffffff" : C.rim, 0.95)}${F(P.glint, C.glint)}`; }

// ---------------------------------------------------------------- fire
export const FIRE = { out: "#e85a1e", mid: "#ff9a2c", core: "#ffcf6a", line: "#5a1a20", glint: "#fff6d8" };
export const flamePulse = (t, s = 1) => Math.sin(t * 6.1 + s) * 0.5 + Math.sin(t * 9.7 + s * 2.3) * 0.3 + Math.sin(t * 15.3 + s * 0.7) * 0.2;
const flank = (P) => { let d = ""; for (let i = 0; i + 1 < P.length; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)], q = 0.19; d += `C${r1(p1[0] + (p2[0] - p0[0]) * q)},${r1(p1[1] + (p2[1] - p0[1]) * q)} ${r1(p2[0] - (p3[0] - p1[0]) * q)},${r1(p2[1] - (p3[1] - p1[1]) * q)} ${r1(p2[0])},${r1(p2[1])}`; } return d; };
function tongues(x, y, w, h, t, N, seed, wind) {   // one silhouette of N tongues on a common foot -> { d, e (left flanks), tips }: every tongue has a belly to one side and a tip that curls to the other
  const bs = Array.from({ length: N }, (_, i) => { const u = (i + 0.5 + j(seed + i * 3, 0.14)) / N, c = 1 - Math.abs(u - 0.5) * 1.3, p = seed * 1.7 + i * 2.4, sd = (i + Math.floor(seed)) % 2 ? 1 : -1; return { u, h: h * (0.4 + 0.6 * c) * (0.86 + 0.2 * hash(seed + i * 7)) * (1 + 0.12 * Math.sin(t * 7.3 + p) + 0.06 * Math.sin(t * 12.1 + p * 1.9)), b: sd * (0.62 + 0.3 * hash(seed + i * 5)) + 0.4 * Math.sin(t * 4.3 + p * 1.3) + wind * 1.4, sw: Math.sin(t * 6.4 + p) }; });
  const X = (u) => x - w / 2 + u * w, tw = w / N, val = (i) => { const a = bs[i - 1], b = bs[i], q = 0.4 + 0.1 * Math.sin(t * 5.7 + i * 1.9 + seed); return [X((a.u + b.u) / 2) + tw * 0.07 * Math.sin(t * 5 + i), y - Math.min(a.h, b.h) * q]; };
  let p = [X(0), y - h * 0.09], d = `M${r1(X(0.08))},${r1(y)}Q${r1(X(-0.02))},${r1(y - h * 0.005)} ${r1(p[0])},${r1(p[1])}`, e = ""; const tips = [];
  bs.forEach((b, i) => { const q = i < N - 1 ? val(i + 1) : [X(1), y - h * 0.09], tip = [X(b.u) + b.b * tw * 0.5, y - b.h], mx = (p[0] + q[0]) / 2, B = (v, sg) => { const y0 = lerp(p[1], q[1], sg < 0 ? 0 : 1), hw = Math.abs(q[0] - p[0]) * 0.5 * (1.08 - v) ** 0.72 * (1 + 0.16 * Math.sin(Math.PI * v)); return [lerp(mx, tip[0], v * v) - b.b * tw * (0.3 + 0.07 * b.sw) * Math.sin(Math.PI * v) + sg * hw * (v > 0.7 ? 0.8 : 1), lerp(y0, tip[1], v)]; };
    const L = flank([p, B(0.3, -1), B(0.62, -1), B(0.86, -0.7), tip]); e += `M${r1(p[0])},${r1(p[1])}${L}`; d += L + flank([tip, B(0.84, 0.7), B(0.6, 1), B(0.28, 1), q]); tips.push([tip[0], tip[1], tw]); p = q; });
  return { d: d + `Q${r1(X(1.02))},${r1(y - h * 0.005)} ${r1(X(0.92))},${r1(y)}Z`, e, tips };
}
export function sparkAt(o, i) { const { t = 0, x = 0, y = 0, w = 300, h = 400, seed = 1, wind = 0 } = o, id = seed * 31 + i * 13, T = 1.5 + 1.3 * hash(id), u = mod(t / T + hash(id + 1), 1); return { x: x + j(id + 2, 0.38) * w + Math.sin(u * 7 + id) * w * 0.07 + wind * w * 0.3 * u, y: y - h * (0.56 + 0.74 * u), r: w * (0.010 + 0.010 * hash(id + 3)) * Math.min(1, u * 8, (1 - u) * 3 + 0.15), u }; }
export function flames(o = {}) {
  const { t = 0, frozen = 0, tBoard = t, x = 540, y = 1500, w = 300, h = 400, seed = 1, wind = 0, low = 0, sparks = 9 } = o, C = { ...FIRE, ...(o.cols ?? {}) }, H = h * (1 - 0.86 * low), lw = clamp(w * 0.011, 2, 6); let s = "";
  const A = tongues(x, y, w, H, t, 5, seed, wind), B = tongues(x + w * 0.01, y, w * 0.8, H * 0.74, t + 0.21, 4, seed + 11, wind), K = tongues(x - w * 0.01, y, w * 0.56, H * 0.46, t + 0.37, 3, seed + 23, wind);
  // a lick that tears off the top and thins out
  let lick = ""; if (low < 0.5) for (let i = 0; i < 2; i++) { const u = mod(t * 0.95 + i * 0.5 + hash(seed + i), 1), [tx, ty, tw] = A.tips[1 + i * 2] ?? A.tips[0], L = tw * 0.62 * Math.sin(Math.PI * u) , px = tx + tw * 0.18 * Math.sin(u * 5 + i * 2), py = ty - tw * 0.06 - L * 0.12 - u * h * 0.2; if (L > 3) lick += `M${r1(px)},${r1(py - L)}C${r1(px + L * 0.08)},${r1(py - L * 0.5)} ${r1(px + L * 0.42)},${r1(py - L * 0.3)} ${r1(px + L * 0.2)},${r1(py)}C${r1(px)},${r1(py + L * 0.18)} ${r1(px - L * 0.34)},${r1(py - L * 0.2)} ${r1(px)},${r1(py - L)}Z`; }
  s += `<path d="${A.d}${lick}" fill="${C.out}" stroke="${C.line}" stroke-width="${r1(lw)}" stroke-linejoin="round"/>` + F(B.d, C.mid) + F(K.d, C.core);
  if (frozen > 0.01) { const G = (d, dx, wd, a) => `<path d="${d}" transform="translate(${r1(dx)},${r1(lw * 1.6)})" fill="none" stroke="${C.glint}" stroke-width="${r1(wd)}" stroke-linecap="round" stroke-dasharray="${r1(H * 0.34)} ${r1(H * 0.05)} ${r1(H * 0.1)} ${r1(H * 0.31)}" opacity="${r2(a * frozen)}"/>`; s += G(A.e, lw * 2.2, lw * 1.15, 0.92) + G(B.e, lw * 1.8, lw * 0.9, 0.8);
    let g = ""; A.tips.forEach(([tx, ty, tw], i) => { const tw2 = 0.6 + 0.4 * Math.sin(tBoard * 1.3 + i * 2.1), R = tw * 0.2 * tw2, gx = tx + tw * 0.02, gy = ty + tw * 0.1; if (i % 2) g += `M${r1(gx)},${r1(gy - R)}L${r1(gx + R * 0.16)},${r1(gy - R * 0.16)}L${r1(gx + R)},${r1(gy)}L${r1(gx + R * 0.16)},${r1(gy + R * 0.16)}L${r1(gx)},${r1(gy + R)}L${r1(gx - R * 0.16)},${r1(gy + R * 0.16)}L${r1(gx - R)},${r1(gy)}L${r1(gx - R * 0.16)},${r1(gy - R * 0.16)}Z`; }); s += F(g, C.glint, frozen); }
  let sp = "", spg = ""; for (let i = 0; i < sparks; i++) { const q = sparkAt({ ...o, h: h }, i); if (q.r < 1) continue; const r = q.r * (1 + 0.5 * frozen); sp += `M${r1(q.x)},${r1(q.y - r * 1.5)}L${r1(q.x + r)},${r1(q.y)}L${r1(q.x)},${r1(q.y + r * 1.5)}L${r1(q.x - r)},${r1(q.y)}Z`; if (frozen > 0.3) spg += `M${r1(q.x - r * 0.35)},${r1(q.y - r * 0.5)}l${r1(r * 0.5)},${r1(-r * 0.35)}l${r1(-r * 0.12)},${r1(r * 0.8)}Z`; }
  return s + F(sp, C.core) + F(spg, "#ffffff", frozen);
}
// ---------------------------------------------------------------- pendulum
export function pendulum(o = {}) {
  const { t = 0, x = 0, y = 0, len = 200, r = len * 0.17, amp = 13, period = 2, tA = 0, side = -1 } = o, C = { rod: "#c88c34", bob: "#e0a040", bobD: "#8c5a2c", bobL: "#ffe6a0", line: "#1a1226", ...(o.cols ?? {}) }, a = side * -1 * amp * Math.cos(2 * Math.PI * (t - tA) / period) * Math.PI / 180, bx = x + Math.sin(-a) * len, by = y + Math.cos(a) * len, lw = o.lw ?? Math.max(2, r * 0.14);
  const deg = r2(a * 180 / Math.PI), svg = `<g transform="translate(${r1(x)},${r1(y)}) rotate(${deg})"><path d="M0,0V${r1(len - r * 0.9)}" stroke="${C.line}" stroke-width="${r1(r * 0.34 + lw * 1.6)}" stroke-linecap="round"/><path d="M0,0V${r1(len - r * 0.9)}" stroke="${C.rod}" stroke-width="${r1(r * 0.34)}" stroke-linecap="round"/><ellipse cy="${r1(len)}" rx="${r1(r)}" ry="${r1(r * 1.03)}" fill="${C.bob}" stroke="${C.line}" stroke-width="${r1(lw * 1.3)}"/><path d="M${r1(r * 0.2)},${r1(len - r * 0.9)}C${r1(r * 1.1)},${r1(len - r * 0.7)} ${r1(r * 1.1)},${r1(len + r * 0.7)} ${r1(-r * 0.3)},${r1(len + r * 0.88)}C${r1(r * 0.5)},${r1(len + r * 0.4)} ${r1(r * 0.62)},${r1(len - r * 0.3)} ${r1(r * 0.2)},${r1(len - r * 0.9)}Z" fill="${C.bobD}"/><path d="M${r1(-r * 0.62)},${r1(len + r * 0.1)}C${r1(-r * 0.66)},${r1(len - r * 0.4)} ${r1(-r * 0.3)},${r1(len - r * 0.66)} ${r1(-r * 0.05)},${r1(len - r * 0.62)}" fill="none" stroke="${C.bobL}" stroke-width="${r1(r * 0.17)}" stroke-linecap="round"/></g>`;
  return { svg, x: bx, y: by, ang: deg };
}
