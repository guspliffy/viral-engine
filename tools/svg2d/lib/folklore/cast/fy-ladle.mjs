// The ladle (Funayurei): THE LADLES (designer H, 23 Dec 2026). Truth: cast-sheet (bottom row), key-I7-hole, key-I6. Good = always golden, old = always dark grey.
// ============================== USAGE ==============================
//   import { ladle, ladleAt, ring, pour, burst, CUP } from "./fy-ladle.mjs";      FY.resetIds() + FY.mood() first
//   ladle(kind, { x, y = the GRIP on the handle (screen px), k (px per hh), ang (deg: the way the handle runs from the grip TO THE CUP: 0 right, 90 down), side 1 | -1 (the cup opens to the upper side of the handle at ang 0 for 1),
//        tilt (deg, how far we look INTO the cup: 0 = from the side, 25-40 = three-quarter from above, 90 = straight into it; negative = from below; the open bottom shows from 45 up and from -45 down), lean (deg, the cup turned against the handle; default 12 = the cup leans back a little to the hand, as on the cast sheet), fill 0..1 (water, moves with t), t, seed, len (hh grip -> cup), wet 0..1 (gleam + drips), rim { side: -1 | 1, col, a } })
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
const cols = (kind) => kind.startsWith("old") ? { l: M.oldL, f: M.old, m: mix(M.old, M.oldD, 0.55), s: M.oldD, d: M.oldDD, raw: mix(M.oldL, M.old, 0.25), band: M.string, bandD: mix(M.string, M.oldDD, 0.55), bandL: mix(M.string, "#ffffff", 0.18) }
  : { l: M.cedarL, f: M.cedar, m: mix(M.cedar, M.cedarD, 0.5), s: M.cedarD, d: M.cedarDD, raw: M.cedarL, band: mix(M.cedarD, M.cedarDD, 0.3), bandD: M.cedarDD, bandL: mix(M.cedarD, M.cedarL, 0.35) };
const inkOf = (w) => (d, f) => `<path d="${d}" fill="${f}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" paint-order="stroke"/>`;
const fillP = (d, f, x = "") => d ? `<path d="${d}" fill="${f}"${x}/>` : "";
// splinter radius round a broken edge: long and short teeth, never a saw
const splinter = (i, seed) => i % 2 ? 1 : 0.95 - 0.2 * hash(i * 3.1 + seed) ** 2 - (i % 14 === 4 ? 0.07 : 0);
export function ladle(kind = "good", o = {}) {
  const k = o.k ?? 400, c = cols(kind), broken = /Broken$/.test(kind), old = kind.startsWith("old"), side = o.side ?? 1, a = (o.ang ?? 0) * D, x = o.x ?? 0, y = o.y ?? 0, tl = (o.tilt ?? 25) * D, w = o.lw ?? lineW(k), len = (o.len ?? CUP.len) * k, t = o.t ?? 0, seed = o.seed ?? 1, fine = k > 170, big = k > 520;
  const H = [Math.cos(a), Math.sin(a)], V = [H[1] * side, -H[0] * side], ln = -(o.lean ?? 12) * D * side, h = [H[0] * Math.cos(ln) - H[1] * Math.sin(ln), H[1] * Math.cos(ln) + H[0] * Math.sin(ln)], v = [h[1] * side, -h[0] * side];
  const ct = Math.cos(tl), st = Math.sin(tl), R = CUP.r * k, Rb = R * 0.95, thick = 0.036 * k, topH = CUP.h * k * 0.42, botH = -CUP.h * k * 0.58, C = [x + H[0] * (len + R), y + H[1] * (len + R)], INKP = inkOf(w);
  // P(g, s, r) = a point of the cup: g round the axis (0 = far from the hand, 90 = towards us, 180 = the handle's side), s along the axis, r radius
  const P = (g, s, r) => { const u = Math.cos(g * D) * r, m = s * ct - Math.sin(g * D) * r * st; return [C[0] + h[0] * u + v[0] * m, C[1] + h[1] * u + v[1] * m]; };
  const arc = (g0, g1, s, r, N = 10) => Array.from({ length: N + 1 }, (_, i) => { const g = lerp(g0, g1, i / N); return P(g, typeof s === "function" ? s(g) : s, r); }), el = (s, r, N = 26) => arc(0, 360 - 360 / N, s, r, N - 1);
  const cor = (Q, n1) => Q.map((p, i) => i === 0 || i === n1 - 1 || i === n1 || i === Q.length - 1 ? [p[0], p[1], 1] : p);
  const chip = old ? (g) => topH - 0.05 * k * Math.max(0, Math.sin(g * 6 * D + seed) * Math.sin(g * 5 * D + seed * 2)) ** 1.4 : topH;
  const rAt = (s) => lerp(Rb, R, clamp((s - botH) / (topH - botH)));
  // cel light on a stave: the light comes from up left, in front
  const LG = [-0.52, -0.5, 0.69], lum = (g, inn) => { const cx = Math.cos(g * D), sx = Math.sin(g * D), n3 = [h[0] * cx - v[0] * sx * st, h[1] * cx - v[1] * sx * st, sx * ct]; return (inn ? -1 : 1) * (n3[0] * LG[0] + n3[1] * LG[1] + n3[2] * LG[2]); };
  const tone = (L) => L > 0.8 ? c.l : L > 0.36 ? c.f : L > 0.02 ? c.m : c.s;
  // the handle: a long straight stick, out of the picture plane never; one end free, the other through the cup's wall
  const hb = CUP.hw * k, g0 = [x - H[0] * CUP.tail * k, y - H[1] * CUP.tail * k], hq = (u, s) => [g0[0] + H[0] * u + V[0] * s, g0[1] + H[1] * u + V[1] * s], hl = CUP.tail * k + len + R * 0.25, lu = V[1] < 0 || (V[1] === 0 && V[0] < 0) ? 1 : -1;
  const wv = old ? (u) => Math.sin(u / k * 7 + seed) * hb * 0.13 : () => 0, bar = (s0, s1, u0 = 0, u1 = hl) => [...[0, 0.33, 0.66, 1].map((q) => { const u = lerp(u0, u1, q); return hq(u, s1 * hb * (1 - 0.1 * u / hl) + wv(u)); }), ...[1, 0.66, 0.33, 0].map((q) => { const u = lerp(u0, u1, q); return hq(u, s0 * hb * (1 - 0.1 * u / hl) + wv(u)); })].map((p, i) => i % 4 === 0 || i % 4 === 3 ? [...p, 1] : p);
  let back = INKP(path(bar(-1, 1)), c.f) + fillP(path(bar(-1 * lu, -0.3 * lu)), c.s) + taperLine([hq(hl * 0.05, 0.5 * lu * hb), hq(hl * 0.42, 0.55 * lu * hb + wv(hl * 0.42)), hq(hl * 0.86, 0.45 * lu * hb)], hb * 0.4, { col: c.l, st: 1 });
  if (fine) for (let i = 0; i < 4; i++) { const u = hl * (0.08 + 0.2 * i + 0.09 * hash(i + seed)), z = (hash(i * 5 + seed) - 0.5) * 1.1 * hb; back += taperLine([hq(u, z), hq(u + hl * 0.07, z + hb * 0.12), hq(u + hl * 0.15, z)], w * 0.42, { col: old ? c.d : c.s, st: 1, a: 0.4, b: 0.5 }); }
  back += `<path d="${path(Array.from({ length: 8 }, (_, i) => { const g = i * 45 * D; return hq(Math.cos(g) * hb * 0.36, Math.sin(g) * hb); }))}" fill="${c.l}" stroke="${E.ink}" stroke-width="${f1(w * 0.8)}"/>`;
  // the peg end of the handle on the far side of the cup
  const pg = [C[0] + H[0] * R * 1.0, C[1] + H[1] * R * 1.0], pq = (u, s) => [pg[0] + H[0] * u + V[0] * s, pg[1] + H[1] * u + V[1] * s, 1]; back += INKP(path([pq(-R * 0.3, hb * 0.8), pq(0.05 * k, hb * 0.8), pq(0.05 * k, -hb * 0.8), pq(-R * 0.3, -hb * 0.8)]), c.m);
  const inS = st > 0.02, inB = st < -0.02, near = inB ? botH : topH, far = inB ? topH : botH + thick * 0.8, rn = rAt(near) - thick, rf = rAt(far) - thick * 1.15;
  const mouth = el(inB ? near : chip, rn), NS = 18;
  let hole = "", inner = "";
  if (inS || (inB && broken)) {
    if (broken && Math.abs(st) > 0.12) {   // what both openings share = what you see through
      const e1 = near * ct, e2 = far * ct, as = Math.abs(st), s0 = Math.max(e1 - rn * as, e2 - rf * as), s1 = Math.min(e1 + rn * as, e2 + rf * as);
      if (s1 - s0 > 3) { const m = (s0 + s1) / 2, N = 56, ray = (s, r, g) => { const cx = Math.cos(g), cy = Math.sin(g), A1 = (cx / r) ** 2 + (cy / (r * as)) ** 2, B1 = 2 * cy * (m - s) / (r * as) ** 2, C1 = ((m - s) / (r * as)) ** 2 - 1; return (-B1 + Math.sqrt(Math.max(0, B1 * B1 - 4 * A1 * C1))) / (2 * A1); };
        hole = poly(Array.from({ length: N }, (_, i) => { const g = i / N * Math.PI * 2, r = Math.min(ray(e1, rn, g), ray(e2, rf, g) * 0.94 * splinter(i, seed)), u = Math.cos(g) * r, z = m + Math.sin(g) * r; return [C[0] + h[0] * u + v[0] * z, C[1] + h[1] * u + v[1] * z]; })); }
    }
    const id = FY.uid("l"); let s = fillP(path(mouth), c.d);
    for (let i = 0; i < NS / 2; i++) { const g = 180 + i * 360 / NS, g1 = g + 360 / NS, L = lum(g + 10, true) - 0.3; s += fillP(poly([P(g, near, rn), P(g1 + 0.6, near, rn), P(g1 + 0.6, far, rf), P(g, far, rf)]), L > 0.25 ? c.m : L > -0.1 ? c.s : mix(c.s, c.d, 0.5)); if (fine) s += taperLine([P(g, near, rn), P(g, (near + far) / 2, (rn + rf) / 2), P(g, far, rf)], w * 0.4, { col: c.d, st: 1 }); }
    if (inS || broken) { s += `<path d="${path(el(far, rf))}" fill="${broken ? c.raw : mix(c.s, c.d, 0.25)}" stroke="${E.ink}" stroke-width="${f1(w * 0.7)}"/>`; if (!broken && fine) s += [-0.5, 0, 0.5].map((q) => taperLine([P(90 - 80 * (1 - Math.abs(q) * 0.3), far, rf * 0.0 + rf * 0.9).map((z, j) => z + h[j] * q * rf), P(270, far, rf * 0.8).map((z, j) => z + h[j] * q * rf)], w * 0.4, { col: c.d, st: 1 })).join(""); }
    const F = clamp(o.fill ?? 0);
    if (F > 0.02 && inS && !broken) { const lv = lerp(botH + thick, topH - 0.02 * k, 0.2 + F * 0.8), rr = rAt(lv) - thick, wq = (g, r) => P(g, lv + Math.sin(t * 4.1 + g * 0.05) * 0.008 * k, r); const wa = (g0, g1, r, W0, col) => taperLine(Array.from({ length: 6 }, (_, i) => wq(lerp(g0, g1, i / 5), r)), W0, { col, st: 1, a: 0.4, b: 0.4 }), z = Math.sin(t * 2.2) * 22;
      s += `<path d="${path(Array.from({ length: 26 }, (_, i) => wq(i * 360 / 26, rr * 1.03)))}" fill="${mix(M.sea, M.seaL, 0.35)}" stroke="${E.ink}" stroke-width="${f1(w * 0.5)}"/>` + fillP(path(Array.from({ length: 16 }, (_, i) => { const p = wq(i * 22.5, rr * (0.62 + 0.05 * Math.sin(i * 2.4 + t * 4))); return [p[0] - R * 0.1, p[1] - R * 0.05 * st]; })), mix(M.seaL, M.spray, 0.3)) + wa(200 + z, 318 + z, rr * 0.84, w * 1.5, M.sprayL) + wa(30 - z, 110 - z, rr * 0.76, w * 1.1, M.sprayL) + wa(150 + z * 1.6, 235 + z * 1.6, rr * 0.45, w, M.sprayL); }
    inner = `<clipPath id="${id}"><path clip-rule="evenodd" d="${path(mouth)}${hole}"/></clipPath><g clip-path="url(#${id})">${s}</g>`;
  }
  // the outer wall: 9 staves towards us
  const wallF = [...arc(0, 180, inB ? topH : chip, R, 12), ...arc(180, 0, botH, Rb, 12)], lip = inS ? path(el(chip, R)) : "", foot = inB ? path(el(botH, Rb)) : "";
  let front = ""; const outline = path(cor(wallF, 13));
  if (lip) back += `<path d="${lip}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 2)}"/>`; if (foot) back += `<path d="${foot}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 2)}"/>`;
  if (inS) back += inner;
  if (ct > 0.06) {
    front += INKP(outline, c.f);
    // splinters under the open bottom, seen from the side
    if (broken && !inB) { let d = ""; for (let i = 0; i < 7; i++) { const g = 18 + i * 24 + 8 * hash(i + seed), z = botH - 0.05 * k * (0.35 + hash(i * 7 + seed)); d += poly([P(g - 5, botH + 2, Rb), P(g + (hash(i) - 0.5) * 7, z, Rb), P(g + 5, botH + 2, Rb)]); } front = INKP(d, c.raw) + front; }
    const cid = FY.uid("l"); let s = "", run = []; const flush = () => { if (run.length) { const a0 = run[0].g, a1 = run[run.length - 1].g + 20, T0 = typeof chip === "function" ? chip : () => topH; s += fillP(poly([...arc(a0, a1, T0, R, run.length * 2), ...arc(a1, a0, botH, Rb, run.length * 2)]), run[0].c); } run = []; };
    for (let i = 0; i < 9; i++) { const g = i * 20, cc = tone(lum(g + 10, false) + (hash(i * 3 + seed) - 0.5) * 0.16); if (run.length && run[0].c !== cc) flush(); run.push({ g, c: cc }); } flush();
    for (let i = 1; i < 9; i++) s += taperLine([P(i * 20, topH, R), P(i * 20 + (old ? 2 : 0), 0, R), P(i * 20, botH, Rb)], w * (old ? 0.75 : 0.5), { col: c.d, st: 1, a: 0.05, b: 0.05 });
    if (fine) for (let i = 0; i < (big ? 14 : 8); i++) { const g = 12 + 158 * hash(i * 2.3 + seed), s1 = lerp(botH, topH, 0.12 + 0.6 * hash(i * 5.7 + seed)), l = 0.09 * k * (0.6 + hash(i + 9)); s += taperLine([P(g, s1, R), P(g + 1.5, s1 + l * 0.5, R), P(g, s1 + l, R)], w * 0.36, { col: old ? c.d : c.s, st: 1, a: 0.4, b: 0.4 }); }
    front += `<clipPath id="${cid}"><path d="${outline}"/></clipPath><g clip-path="url(#${cid})">${s}</g>`;
    const band = (f, hh, tw = 0, r = 1.025) => { const s0 = lerp(botH, topH, f), sf = (z) => (g) => s0 + z + tw * Math.cos(g * D) * k; return path(cor([...arc(-3, 183, sf(hh), rAt(s0) * r, 12), ...arc(183, -3, sf(-hh), rAt(s0) * r, 12)], 13)); };
    if (old) { for (const [f, tw] of [[0.3, 0.035], [0.37, -0.02], [0.68, -0.035], [0.6, 0.02]]) front += INKP(band(f, 0.0105 * k, tw), c.band); if (fine) front += [0.31, 0.67].map((f) => { const p = P(58, lerp(botH, topH, f), R * 1.03); return `<path d="${path(Array.from({ length: 7 }, (_, i) => [p[0] + Math.cos(i * 0.9) * 0.026 * k, p[1] + Math.sin(i * 0.9) * 0.02 * k]))}" fill="${c.bandL}" stroke="${E.ink}" stroke-width="${f1(w * 0.8)}"/>` + [[-0.02, 0.09], [0.035, 0.075]].map(([dx, dy], j) => taperLine([p, [p[0] + dx * k * 0.6, p[1] + dy * k * 0.5], [p[0] + (dx + Math.sin(t * 2.4 + j) * 0.008) * k, p[1] + dy * k]], 0.016 * k, { col: c.band, st: 1, a: 0 })).join(""); }).join("");
      front += taperLine([P(100, topH, R), P(104, topH * 0.5, R), P(97, topH * 0.1, R), P(103, botH * 0.4, R)], w * 1.5, { a: 0, b: 0.7 }); }
    else for (const f of [0.2, 0.8]) { front += INKP(band(f, 0.026 * k), c.band) + taperLine(arc(8, 172, lerp(botH, topH, f) + 0.012 * k, rAt(lerp(botH, topH, f)) * 1.03, 8), 0.012 * k, { col: c.bandL, st: 1, a: 0.3, b: 0.3 }); }
    const wet = o.wet ?? ((o.fill ?? 0) > 0 ? 1 : 0.4), gl = P(180, 0, R)[0] < P(0, 0, R)[0] ? 142 : 38;
    front += taperLine([P(gl, topH * 0.55, R * 1.01), P(gl, 0, R * 1.01), P(gl, botH * 0.55, R * 1.01)], 0.02 * k * (0.4 + 0.6 * wet), { col: old ? c.l : mix(c.l, "#ffffff", 0.35 * wet), st: 1, a: 0.5, b: 0.5 });
  }
  if (inS) { front += `<path fill-rule="evenodd" d="${lip}${path(mouth)}" fill="${c.f}"/>` + fillP(path([...arc(196, 330, chip, R * 0.995, 8), ...arc(330, 196, chip, R - thick * 0.45, 8)]), c.l) + fillP(path([...arc(8, 120, chip, R * 0.995, 8), ...arc(120, 8, chip, R - thick * 0.5, 8)]), c.m) + `<path d="${path(mouth)}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 0.75)}"/>`; }
  if (inB) { front += `<path fill-rule="evenodd" d="${foot}${broken ? path(mouth) : ""}" fill="${c.m}"/>`; if (broken) front += inner + `<path d="${path(mouth)}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 0.75)}"/>`; else front += fillP(path(el(botH, Rb - thick)), c.s) + (fine ? [-0.55, 0, 0.55].map((q) => taperLine([P(80, botH, Rb * 0.8), P(280, botH, Rb * 0.8)].map((p) => [p[0] + h[0] * q * Rb * 0.8, p[1] + h[1] * q * Rb * 0.8]), w * 0.5, { col: c.d, st: 1 })).join("") : "") + `<path d="${path(el(botH, Rb - thick))}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 0.6)}"/>`; }
  if (hole) { const e = `<path d="${hole}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 0.8)}" stroke-linejoin="round"/>`; if (inS) back += e; else front += e; }
  if ((o.fill ?? 0) > 0.8 && fine) for (let i = 0; i < 3; i++) { const z = (t * 0.8 + i * 0.37) % 1, g = [60, 105, 128][i], p = P(g, lerp(topH, botH, Math.min(1, z * 1.5)), R * 1.03), fall = Math.max(0, z - 0.667) * 3; front += drop(p[0], p[1] + fall * fall * k * 0.7, 0.02 * k * Math.min(1, z * 6), fall > 0.75 ? (1 - fall) * 4 : 1); }
  if (o.rim) { const g = (P(0, 0, R)[0] > P(180, 0, R)[0]) === (o.rim.side > 0) ? 4 : 176; front += taperLine([P(g, topH * 0.95, R * 0.985), P(g, 0, R * 0.985), P(g, botH * 0.9, R * 0.975)], clamp(0.016 * k, 3, 8), { col: o.rim.col, st: 1, op: o.rim.a ?? 1, a: 0.3, b: 0.3 }); }
  const e0 = P(180, topH, R), e1 = P(0, topH, R);
  return { back, front, svg: back + front, at: { cup: P(0, topH, 0), rim: [e0, e1], lip: e0[1] > e1[1] ? e0 : e1, bottom: P(0, botH, 0), grip: [x, y], end: g0, hole, ang: o.ang ?? 0 } };
}
export function ladleAt(kind, o) { const g = ladle(kind, { ...o, x: 0, y: 0 }).at.cup; return ladle(kind, { ...o, x: o.cup[0] - g[0], y: o.cup[1] - g[1] }); }
export function ring(o = {}) {
  const c = cols(o.kind ?? "good"), old = (o.kind ?? "good").startsWith("old"), x = o.x ?? 540, y = o.y ?? 990, r = o.r ?? 470, rI = o.rIn ?? 345, seed = o.seed ?? 1, t = o.t ?? 0, wet = o.wet ?? 1, w = Math.max(4, r * 0.021), L = o.light ?? [-0.6, -0.8];
  const pt = (g, rr) => [x + Math.cos(g * D) * rr, y + Math.sin(g * D) * rr], bump = (g, m) => 1 + m * (Math.sin(g * 0.071 + seed) + Math.sin(g * 0.163 + seed * 2)) / 2, cir = (rr, m = 0.006, N = 44) => Array.from({ length: N }, (_, i) => pt(i * 360 / N, rr * bump(i * 360 / N, m))), arc = (g0, g1, rr, N = 8) => Array.from({ length: N + 1 }, (_, i) => pt(lerp(g0, g1, i / N), rr * bump(lerp(g0, g1, i / N), 0.006)));
  const lum = (g) => Math.cos(g * D) * L[0] + Math.sin(g * D) * L[1], rL = r * 0.885, rB = lerp(rI, rL, 0.3), N = 96;
  const hole = poly(Array.from({ length: N }, (_, i) => pt(i * 360 / N + (hash(i + seed) - 0.5) * 2.4, rI * (i % 2 ? 1.035 : 1.02 - 0.05 * hash(i * 1.7 + seed) - (hash(i * 4.3 + seed) > 0.8 ? 0.1 : 0)))));
  const sect = (g0, g1, a, b, f, op) => fillP(path([...arc(g0, g1, a), ...arc(g1, g0, b)].map((p, i) => i === 0 || i === 8 || i === 9 || i === 17 ? [...p, 1] : p)), f, op ? ` opacity="${op}"` : "");
  let s = `<path fill-rule="evenodd" d="${path(cir(r))}${hole}" fill="${c.f}" stroke="${E.ink}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`;
  // the wall inside: 18 staves running away from us
  let wall = ""; for (let i = 0; i < 18; i++) { const g = i * 20 + 4, q = -lum(g + 10) + (hash(i * 3 + seed) - 0.5) * 0.3; wall += sect(g, g + 20.4, rL, rB * 0.99, q > 0.45 ? c.f : q > -0.15 ? c.m : q > -0.6 ? c.s : mix(c.s, c.d, 0.4)); }
  for (let i = 0; i < 18; i++) { const g = i * 20 + 4; wall += taperLine([pt(g, rL), pt(g + 0.4, (rL + rB) / 2), pt(g, rB)], w * 0.55, { col: c.d, st: 1, a: 0.05, b: 0.1 }); for (let j = 0; j < 3; j++) { const z = g + 4 + j * 5 + 2 * hash(i * 7 + j), r0 = lerp(rB, rL, 0.1 + 0.4 * hash(i + j * 5)); wall += taperLine([pt(z, r0), pt(z + 0.5, r0 + (rL - rB) * 0.25), pt(z, r0 + (rL - rB) * 0.45)], w * 0.3, { col: c.d, st: 1, op: 0.7, a: 0.4, b: 0.4 }); } }
  s += wall;
  // what is left of the bottom: fresh pale wood, splinters with a dark side
  s += `<path fill-rule="evenodd" d="${path(cir(rB))}${hole}" fill="${c.raw}" stroke="${E.ink}" stroke-width="${f1(w * 0.7)}" stroke-linejoin="round"/>` + fillP(path([...arc(150, 330, rB * 0.995, 12), ...arc(330, 150, lerp(rB, rI, 0.42), 12)]), c.m);
  for (let i = 0; i < 46; i++) { const g = i * 7.83 + 3 * hash(i + seed); s += taperLine([pt(g, rB * 0.99), pt(g + 1, lerp(rB, rI, 0.45)), pt(g + 0.4, lerp(rB, rI, 0.7 + 0.25 * hash(i * 3)))], w * (0.3 + 0.35 * hash(i * 5)), { col: i % 3 ? c.s : c.d, st: 1, a: 0.1, b: 0.6 }); }
  // the lip: grain arcs, tool marks, light side and dark side
  s += `<path fill-rule="evenodd" d="${path(cir(r * 0.99))}${path(cir(rL).reverse())}" fill="${c.f}"/>` + `<path d="${path(cir(rL))}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 0.75)}"/>` + sect(178, 285, r * 0.985, r * 0.945, c.l) + sect(8, 118, r * 0.985, r * 0.94, c.m) + sect(28, 96, r * 0.94, r * 0.905, c.m, 0.6);
  for (let i = 0; i < 34; i++) { const g = 360 * hash(i * 1.9 + seed), rr = lerp(rL, r, 0.15 + 0.7 * hash(i * 3.7 + seed)), l = 4 + 9 * hash(i * 5.1); s += taperLine(arc(g, g + l, rr, 3), w * 0.32, { col: c.s, st: 1, a: 0.4, b: 0.4 }); }
  for (let i = 0; i < 18; i++) s += taperLine([pt(i * 20 + 4, rL), pt(i * 20 + 4.4, r * 0.985)], w * 0.45, { col: c.d, st: 1, a: 0, b: 0 });
  if (old) for (const g of [62, 203, 318]) s += taperLine([pt(g, r * 0.99), pt(g + 2.4, r * 0.94), pt(g - 1, r * 0.9), pt(g + 1.5, rL * 0.95), pt(g, rB)], w * 1.1, { a: 0, b: 0.6 });
  else for (const g of [112, 247, 340]) s += sect(g, g + 5, r * 0.93, r * 0.9, c.s);
  if (wet) { const wl = mix(c.l, "#ffffff", old ? 0.35 : 0.6), z = Math.sin(t * 1.3) * 3; for (const [g, l, rr] of [[196, 40, 0.965], [243, 12, 0.955], [262, 18, 0.968], [20, 22, 0.955]]) s += taperLine(arc(g + z, g + l + z, r * rr, 6), r * 0.013, { col: wl, st: 1, a: 0.4, b: 0.4 });
    for (let i = 0; i < 4; i++) { const u = (t * 0.45 + i * 0.27 + seed * 0.1) % 1, g = [246, 268, 289, 304][i], p = pt(g, rI * 0.985), gr = Math.min(1, u * 2.2), f = Math.max(0, u - 0.6) / 0.4; s += drop(p[0], p[1] + r * 0.03 * gr + f * f * r * 1.55, r * 0.017 * gr, f > 0.85 ? (1 - f) / 0.15 : 1); } }
  return { hole, svg: s };
}
export function pour(t, o = {}) {
  const [a, b] = [o.from ?? [0, 0], o.to ?? [0, 400]], u = o.u ?? 1, w = o.w ?? 40, arc = o.arc ?? 0, seed = o.seed ?? 1, h1 = clamp(u), h0 = clamp(u - 1); if (h1 - h0 < 0.02) return "";
  const at = (v, off = 0) => { const z = Math.sin(v * 9 - t * 9 + seed) * w * 0.07 * v; return [lerp(a[0], b[0], v ** 0.8) + off * w * (0.35 + 0.9 * v) + z, lerp(a[1], b[1], v ** 1.5) - Math.sin(Math.PI * Math.sqrt(v)) * arc]; };
  const C = (off, v0, v1, N = 14) => Array.from({ length: N + 1 }, (_, i) => at(lerp(v0, v1, i / N), off)), edge = (s, q) => 1 + 0.2 * Math.sin(s * 13 - t * 17 + q) + 0.12 * Math.sin(s * 29 - t * 23 + q * 2), hw = (s) => { const v = lerp(h0, h1, s); return w * 0.5 * (1 - 0.35 * v) * edge(v, seed) * Math.min(1, 0.25 + (1 - s) * 5, h0 > 0 ? 0.2 + s * 4 : 1); };
  // the body thins and tears into three strands on its way down, then into drops
  const hb = (z) => { const v = lerp(h0, h1, z); return hw(z) * (1 - 0.55 * clamp((v - 0.45) / 0.5)); }, main = path(tubePts(C(0, h0, h1, 18), hb, { root: true })), f0 = mix(M.seaL, M.spray, 0.42), f1c = mix(M.seaL, M.spray, 0.78); let s = "", side = "";
  for (const [off, q, a0, a1] of [[-0.42, 2, 0.22, 1], [0.4, 5, 0.3, 0.92], [0.75, 8, 0.5, 0.86]]) { const v0 = Math.max(h0, a0), v1 = Math.min(h1, a1); if (v1 - v0 > 0.1) side += path(tubePts(C(off, v0, v1, 10), (z) => w * 0.12 * edge(lerp(v0, v1, z), q) * Math.min(1, 0.15 + z * 4, (1 - z) * 5 + 0.1), { root: true })); }
  s += `<g opacity=".93"><path d="${main}${side}" fill="${f0}" stroke="${E.ink}" stroke-width="${f1(Math.max(4, w * 0.11))}" stroke-linejoin="round" paint-order="stroke"/>` + fillP(path(tubePts(C(-0.13, h0, h1, 14).slice(0, 14), (z) => hb(z) * 0.5)), f1c) + "</g>";
  for (let i = 0; i < 8; i++) { const v = (i / 8 + t * 1.5 + hash(i + seed) * 0.1) % 1, v0 = Math.max(h0, v), v1 = Math.min(h1, v + 0.24); if (v1 - v0 > 0.05) s += taperLine(C([-0.24, -0.08, 0.16][i % 3] * (1 - v * 0.5), v0, v1, 4), w * 0.12, { col: M.sprayL, st: 1, a: 0.4, b: 0.4 }); }
  for (let i = 0; i < 14; i++) { const v = (hash(i * 3.3 + seed) + t * 1.7) % 1.12; if (v < h0 || v > h1 * 1.12 || v < 0.2) continue; const p = at(v, (i % 2 ? 1 : -1) * (0.45 + 0.75 * hash(i * 7 + seed))); s += drop(p[0], p[1], w * (0.05 + 0.07 * hash(i)), 1).replace(M.glint, i % 3 ? f1c : M.sprayL); }
  return s;
}
export function burst(u, o = {}) {
  if (u <= 0 || u >= 1) return ""; const k = o.k ?? 400, c = cols(o.kind ?? "old"), seed = o.seed ?? 1, a = (o.ang ?? 90) * D, R = CUP.r * k, w = lineW(k); let s = ""; const op = u > 0.85 ? ` opacity="${f1((1 - u) / 0.15)}"` : "", e = 1 - (1 - u) ** 1.6;
  const piece = (f, i, L, W, sp) => { const dir = a + f * 0.8 + (hash(i + seed) - 0.5) * 0.3, d = R * (0.1 + e * (2.6 + 2.2 * hash(i * 7 + seed)) * sp), g = 1.5 * k * u * u, rot = a + 1.57 + (f * 0.3 + u * (2.5 + 4.5 * hash(i * 3 + seed)) * (i % 2 ? 1 : -1)), p = [(o.x ?? 0) + Math.cos(a + 1.57) * f * R * 0.85 + Math.cos(dir) * d, (o.y ?? 0) + Math.sin(a + 1.57) * f * R * 0.85 + Math.sin(dir) * d + g], fl = 0.45 + 0.55 * Math.abs(Math.cos(u * 6 + i)); return (m, n) => [p[0] + Math.cos(rot) * m * L - Math.sin(rot) * n * W * fl, p[1] + Math.sin(rot) * m * L + Math.cos(rot) * n * W * fl]; };
  for (let i = 0; i < 6; i++) { const f = (i - 2.5) / 2.5, q = piece(f, i, R * (1.5 - Math.abs(f) * 0.7), R * 0.17, 1);
    s += `<path d="${poly([q(-0.5, -1), q(0.3, -1), q(0.42, -0.5), q(0.32, -0.2), q(0.58, 0.2), q(0.36, 0.5), q(0.46, 1), q(-0.42, 1), q(-0.36, 0.4), q(-0.56, 0.1)])}" fill="${i % 2 ? c.f : c.m}" stroke="${E.ink}" stroke-width="${f1(w * 1.7)}" paint-order="stroke" stroke-linejoin="round"/>` + fillP(poly([q(-0.46, -0.8), q(0.28, -0.8), q(0.3, -0.35), q(-0.4, -0.35)]), c.l) + taperLine([q(-0.3, 0.3), q(0, 0.4), q(0.28, 0.25)], w * 0.5, { col: c.d, st: 1 }); }
  for (let i = 0; i < 9; i++) { const q = piece((i - 4) / 3.4, i + 20, R * (0.22 + 0.2 * hash(i)), R * 0.05, 1.5); s += `<path d="${poly([q(-0.5, -1), q(0.6, 0), q(-0.4, 1)])}" fill="${c.raw}" stroke="${E.ink}" stroke-width="${f1(w)}" paint-order="stroke"/>`; }
  return op ? `<g${op}>${s}</g>` : s;
}
