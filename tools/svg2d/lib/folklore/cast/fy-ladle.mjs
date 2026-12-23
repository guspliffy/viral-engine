// The ladle (Funayurei): THE LADLES (designer H, 23 Dec 2026). Truth: cast-sheet (bottom row), key-I7-hole, key-I6. Good = always golden, old = always dark grey.
// ============================== USAGE ==============================
//   import { ladle, ladleAt, ring, pour, burst, CUP } from "./fy-ladle.mjs";      FY.resetIds() + FY.mood() first
//   ladle(kind, { x, y = the GRIP on the handle (screen px), k (px per hh), ang (deg: the way the handle runs from the grip TO THE CUP: 0 right, 90 down), side 1 | -1 (the cup opens to the upper side of the handle at ang 0 for 1),
//        tilt (deg, how far we look INTO the cup: 0 = from the side, 25-40 = three-quarter from above, 90 = straight into it; negative = from below), lean (deg, the cup turned against the handle), fill 0..1 (water, moves with t), t, seed, len (hh grip -> cup) })
//     kind "good" | "old" | "goodBroken" | "oldBroken" (no bottom: what is behind the ladle is SEEN through it)
//     -> { back, front, svg, at: { cup (middle of the opening), rim [left, right] (the two lip points in screen), lip (the lower one: water leaves here), bottom, grip, end (free end of the handle), hole (svg path d of what is open, "" if nothing), ang } }
//        back = handle + inside of the cup + water; front = the outer wall and the near lip (something INSIDE the cup goes between them).
//        In a hand: h.under + l.svg + h.over with h = hand("grip", ...) and the ladle's x, y = h.at.grip.
//   ladleAt(kind, { cup: [x, y], ... })    the same, the middle of the opening lands there
//   ring({ kind "good" | "old", x, y, r, rIn, seed, t, wet 0..1, light [x, y] }) -> { svg, hole }     the big look STRAIGHT THROUGH (HOLE view): draw the face first, then ring().svg over it; hole = path d to clip the face with
//   pour(t, { from: [x, y], to: [x, y], u (0..1 the head of the water travels from -> to; 1..2 the tail leaves), w (px, width at the lip), arc (px the stream rises above the straight line), seed }) -> svg    golden in "lamp", ice in "sea"
//   burst(u, { x, y, k, ang (the way they fly), seed, kind }) -> svg      u 0..1: the bottom flies out in six staves + splinters (0 nothing, about 0.7 s long)
import * as FY from "../../legend-fy-look.mjs";
import { path, poly, sample, tubePts, taperLine, lineW, f1, l2, ease, drop } from "./fy-hands.mjs";
const { M, E, hash, clamp, lerp, mix } = FY, D = Math.PI / 180;
export const CUP = { r: 0.25, h: 0.4, len: 0.92, tail: 0.3, hw: 0.042 };
const cols = (kind) => kind.startsWith("old") ? { f: M.old, s: M.oldD, l: M.oldL, d: M.oldDD, band: M.string, bandD: mix(M.string, M.oldDD, 0.5), bandL: mix(M.string, M.oldL, 0.6) } : { f: M.cedar, s: M.cedarD, l: M.cedarL, d: M.cedarDD, band: mix(M.cedarD, M.cedarDD, 0.35), bandD: M.cedarDD, bandL: mix(M.cedarD, M.cedarL, 0.4) };
export function ladle(kind = "good", o = {}) {
  const k = o.k ?? 400, c = cols(kind), broken = /Broken$/.test(kind), old = kind.startsWith("old"), side = o.side ?? 1, a = (o.ang ?? 0) * D, x = o.x ?? 0, y = o.y ?? 0, tl = (o.tilt ?? 25) * D, w = o.lw ?? lineW(k), len = (o.len ?? CUP.len) * k, t = o.t ?? 0;
  const H = [Math.cos(a), Math.sin(a)], V = [H[1] * side, -H[0] * side];   // V = the way the cup opens (screen, at tilt 0)
  const ln = (o.lean ?? 0) * D * side, h = [H[0] * Math.cos(ln) - H[1] * Math.sin(ln), H[1] * Math.cos(ln) + H[0] * Math.sin(ln)], v = [h[1] * side, -h[0] * side];
  const ct = Math.cos(tl), st = Math.sin(tl), R = CUP.r * k, Hh = CUP.h * k * ct, C = [x + H[0] * (len + R), y + H[1] * (len + R)], up = 0.36, near = 1 - 0.1 * Math.abs(st);
  const q = (u, s) => [C[0] + h[0] * u + v[0] * s, C[1] + h[1] * u + v[1] * s];
  const topS = Hh * up, botS = -Hh * (1 - up), rt = st >= 0 ? R : R * near, rb = (st >= 0 ? R * near : R) * 0.97;
  const el = (s, r, a0 = 0, a1 = 360, N = 24, j = null) => Array.from({ length: N + (a1 - a0 < 360 ? 1 : 0) }, (_, i) => { const g = (a0 + (a1 - a0) * i / N) * D, rr = r * (j ? j(i) : 1); return q(Math.cos(g) * rr, s - Math.sin(g) * rr * st); });
  const thick = 0.034 * k, bar = (u0, u1, hw = CUP.hw * k) => { const P = [q(u0, 0), q(u1, 0)], n = v; return [[P[0][0] + n[0] * hw, P[0][1] + n[1] * hw, 1], [P[1][0] + n[0] * hw * 0.94, P[1][1] + n[1] * hw * 0.94, 1], [P[1][0] - n[0] * hw * 0.94, P[1][1] - n[1] * hw * 0.94, 1], [P[0][0] - n[0] * hw, P[0][1] - n[1] * hw, 1]]; };
  const inkP = (d, f) => `<path d="${d}" fill="${f}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" paint-order="stroke"/>`;
  const hb = CUP.hw * k, g0 = [x - H[0] * CUP.tail * k, y - H[1] * CUP.tail * k], n = V, hq = (u, s) => [g0[0] + H[0] * u + n[0] * s, g0[1] + H[1] * u + n[1] * s], hl = CUP.tail * k + len + R * 0.4;
  let back = inkP(path([[...hq(0, hb), 1], [...hq(hl, hb * 0.9), 1], [...hq(hl, -hb * 0.9), 1], [...hq(0, -hb), 1]]), c.s) + `<path d="${poly([hq(0, hb), hq(hl, hb * 0.9), hq(hl, -hb * 0.25), hq(0, -hb * 0.25)])}" fill="${c.f}"/>` + taperLine([hq(hl * 0.03, hb * 0.5), hq(hl * 0.4, hb * 0.55), hq(hl * 0.85, hb * 0.5)], hb * 0.36, { col: c.l, st: 1 });
  const seeIn = st > 0.02, seeUp = st < -0.02, T0 = el(topS, rt), Tin = el(topS, rt - thick), B0 = el(botS, rb), Bin = el(botS, rb - thick * 1.2);
  // the open bottom, seen through the opening: the part both ellipses share, with splinters
  let hole = "";
  if (broken && Math.abs(st) > 0.12) {
    const nr = st > 0 ? [topS, rt - thick] : [botS, rb - thick], fr = st > 0 ? [botS, rb - thick * 1.5] : [topS, rt - thick * 1.5], s0 = Math.max(nr[0] - nr[1] * Math.abs(st), fr[0] - fr[1] * Math.abs(st)), s1 = Math.min(nr[0] + nr[1] * Math.abs(st), fr[0] + fr[1] * Math.abs(st));
    if (s1 - s0 > 3) { const m = (s0 + s1) / 2, ray = ([s, r], g) => { const cx = Math.cos(g), cy = Math.sin(g), A1 = (cx / r) ** 2 + (cy / (r * st)) ** 2, B1 = 2 * cy * (m - s) / (r * st) ** 2, C1 = ((m - s) / (r * st)) ** 2 - 1; return (-B1 + Math.sqrt(Math.max(0, B1 * B1 - 4 * A1 * C1))) / (2 * A1); };
      hole = poly(Array.from({ length: 44 }, (_, i) => { const g = i / 44 * Math.PI * 2, e = ray(nr, g), f = ray(fr, g) * (i % 2 ? 1 : 0.86 + 0.1 * hash(i * 3.1 + (o.seed ?? 1))), r = Math.min(e, f); return q(Math.cos(g) * r, m + Math.sin(g) * r); })); }
  }
  const id = hole ? FY.uid("l") : "", clip = hole ? `<clipPath id="${id}"><path clip-rule="evenodd" d="M-4000 -4000H8000V8000H-4000Z${hole}"/></clipPath>` : "", wrapH = (s) => hole ? `<g clip-path="url(#${id})">${s}</g>` : s;
  const wall = path([...el(topS, rt, 180, 360, 10), ...el(botS, rb, 0, -180, 10)].map((p, i) => i === 0 || i === 10 || i === 11 || i === 21 ? [...p, 1] : p));
  const S0 = seeUp ? el(topS, rt, 0, 180, 10) : [];
  const body = () => {
    const outl = seeUp ? path([...el(topS, rt, 0, 180, 10), ...el(botS, rb, 180, 360, 10)].map((p, i) => i === 0 || i === 10 || i === 11 || i === 21 ? [...p, 1] : p)) : path([...el(topS, rt, 180, 360, 10), ...el(botS, rb, 360, 180, 10)].map((p, i) => i === 0 || i === 10 || i === 11 || i === 21 ? [...p, 1] : p));
    let s = inkP(outl, c.s); const col = (g, top, rr) => { const cs = Math.cos(g * D), sn = Math.sin(g * D); return q(cs * rr, top + sn * rr * -Math.abs(st) * (seeUp ? -1 : 1)); };
    s += `<path d="${poly([...[200, 230, 260, 285, 300].map((g) => q(Math.cos(g * D) * rt, topS - Math.abs(Math.sin(g * D)) * rt * st)), ...[300, 285, 260, 230, 200].map((g) => q(Math.cos(g * D) * rb, botS - Math.abs(Math.sin(g * D)) * rb * st))])}" fill="${c.f}"/>`;
    for (const g of [205, 228, 250, 272, 294, 316, 338]) s += taperLine([q(Math.cos(g * D) * rt, topS - Math.abs(Math.sin(g * D)) * rt * st), q(Math.cos(g * D) * (rt + rb) / 2, (topS + botS) / 2 - Math.abs(Math.sin(g * D)) * rt * st), q(Math.cos(g * D) * rb, botS - Math.abs(Math.sin(g * D)) * rb * st)], w * 0.5, { col: c.d, st: 1 });
    for (const f of [0.26, 0.74]) { const ss = lerp(topS, botS, f), rr = lerp(rt, rb, f) * 1.015; s += `<path d="${path(el(ss, rr, 180, 360, 8).map((p) => p), false)}" fill="none" stroke="${E.ink}" stroke-width="${f1(0.05 * k * Math.max(0.35, ct) + w)}"/><path d="${path(el(ss, rr, 180, 360, 8), false)}" fill="none" stroke="${c.band}" stroke-width="${f1(0.05 * k * Math.max(0.35, ct))}"/>`; }
    return s;
  };
  if (seeIn) {
    back += wrapH(inkP(path(T0), c.s) + `<path d="${path(Tin)}" fill="${c.d}"/>` + (broken ? "" : `<path d="${path(el(botS, rb - thick).map((p) => p))}" fill="${c.s}" opacity="0.0"/>`));
  }
  const F = clamp(o.fill ?? 0); let water = "";
  if (F > 0.02 && seeIn && !broken) { const lv = lerp(botS, topS, 0.25 + F * 0.68), rr = (rt - thick) * 0.97, cid = FY.uid("l"); water = `<clipPath id="${cid}"><path d="${path(Tin)}"/></clipPath><g clip-path="url(#${cid})"><path d="${path(el(lv, rr, 0, 360, 24, (i) => 1 + 0.02 * Math.sin(i * 1.7 + t * 5)))}" fill="${mix(M.sea, M.spray, 0.45)}"/>${taperLine(el(lv, rr * 0.72, 20, 150, 6), w, { col: M.sprayL, st: 1 })}${taperLine(el(lv, rr * 0.5, 200 + Math.sin(t * 2) * 20, 300, 5), w * 0.8, { col: M.sprayL, st: 1 })}</g>`; }
  back += water;
  let front = wrapH(ct > 0.08 ? body() : "");
  if (seeIn) front += wrapH(`<path fill-rule="evenodd" d="${path(T0)}${path(Tin)}" fill="${c.f}"/><path d="${path(Tin)}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 0.6)}"/>`);
  if (seeUp) front += wrapH(inkP(path(B0), c.s) + `<path d="${path(Bin)}" fill="${broken ? c.d : c.f}"/>`);
  if (hole) front += `<path d="${hole}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 0.8)}" stroke-linejoin="round"/>`;
  const e0 = q(-rt, topS), e1 = q(rt, topS);
  return { back, front, svg: back + front, at: { cup: q(0, topS), rim: [e0, e1], lip: e0[1] > e1[1] ? e0 : e1, bottom: q(0, botS), grip: [x, y], end: g0, hole, ang: o.ang ?? 0 } };
}
export function ladleAt(kind, o) { const g = ladle(kind, { ...o, x: 0, y: 0 }).at.cup; return ladle(kind, { ...o, x: o.cup[0] - g[0], y: o.cup[1] - g[1] }); }
export function ring(o = {}) {
  const c = cols(o.kind ?? "good"), x = o.x ?? 540, y = o.y ?? 990, r = o.r ?? 470, rI = o.rIn ?? 345, seed = o.seed ?? 1, w = 10, cir = (rr, N = 40, j = () => 1) => Array.from({ length: N }, (_, i) => { const g = i / N * Math.PI * 2; return [x + Math.cos(g) * rr * j(i), y + Math.sin(g) * rr * j(i)]; });
  const hole = poly(cir(rI, 84, (i) => i % 2 ? 1.03 : 0.93 + 0.08 * hash(i * 1.7 + seed)));
  return { hole, svg: `<path fill-rule="evenodd" d="${path(cir(r))}${hole}" fill="${c.f}" stroke="${E.ink}" stroke-width="${w}" stroke-linejoin="round"/><path fill-rule="evenodd" d="${path(cir(r * 0.86))}${hole}" fill="${c.s}"/>` };
}
export function pour(t, o = {}) {
  const [a, b] = [o.from ?? [0, 0], o.to ?? [0, 400]], u = o.u ?? 1, w = o.w ?? 40, arc = o.arc ?? 0, h1 = clamp(u), h0 = clamp(u - 1); if (h1 - h0 < 0.02) return "";
  const at = (v) => [lerp(a[0], b[0], v ** 0.7), lerp(a[1], b[1], v ** 1.6) - Math.sin(Math.PI * Math.sqrt(v)) * arc], C = Array.from({ length: 11 }, (_, i) => at(lerp(h0, h1, i / 10))), hw = (s) => w * 0.5 * (1 - 0.55 * s) * (1 + 0.14 * Math.sin(s * 11 - t * 16));
  return `<path d="${path(tubePts(C, hw))}" fill="${M.spray}" opacity="0.92"/>` + [-0.4, 0.3].map((f, i) => taperLine(C.map((p, j) => [p[0] + f * hw(j / 10), p[1]]), w * 0.16, { col: M.sprayL, st: 1 })).join("");
}
export function burst(u, o = {}) {
  if (u <= 0 || u >= 1) return ""; const k = o.k ?? 400, c = cols(o.kind ?? "old"), seed = o.seed ?? 1, a = (o.ang ?? 90) * D, R = CUP.r * k; let s = "";
  for (let i = 0; i < 6; i++) { const f = (i - 2.5) / 2.5, dir = a + f * 0.75 + (hash(i + seed) - 0.5) * 0.3, d = R * (0.2 + u * (3.4 + 2 * hash(i * 7 + seed))), g = 1.7 * k * u * u, rot = f * 0.4 + u * (3 + 5 * hash(i * 3 + seed)) * (i % 2 ? 1 : -1) + a, p = [(o.x ?? 0) + Math.cos(a + 1.57) * f * R * 0.8 + Math.cos(dir) * d, (o.y ?? 0) + Math.sin(a + 1.57) * f * R * 0.8 + Math.sin(dir) * d + g], L = R * (1.3 - Math.abs(f) * 0.5), W = R * 0.16, q = (m, n) => [p[0] + Math.cos(rot) * m * L - Math.sin(rot) * n * W, p[1] + Math.sin(rot) * m * L + Math.cos(rot) * n * W];
    s += `<path d="${poly([q(-0.5, -1), q(0.3, -1), q(0.5, -0.4), q(0.36, 0), q(0.52, 0.6), q(0.3, 1), q(-0.4, 1), q(-0.55, 0.2)])}" fill="${c.f}" stroke="${E.ink}" stroke-width="${f1(lineW(k) * 1.6)}" paint-order="stroke" stroke-linejoin="round" opacity="${u > 0.85 ? f1((1 - u) / 0.15 * 10) / 10 : 1}"/>`; }
  return s;
}
