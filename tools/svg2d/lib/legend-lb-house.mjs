// Count the brothers (Lobizón): THE HOUSE from outside, the turquoise door. E (Opus 5.6), 24 Dec 2026. Numbers = legend-lb-plan.mjs, colours = legend-lb-look.mjs, target = design/ref/key-door.jpg.
// ============================== USAGE ==============================
//   import * as HS from "./legend-lb-house.mjs";   per frame: LB.resetIds(); LB.mood(...) FIRST; const H = HS.house("RUN", t, { ... });
//   DRAW ORDER   H.back -> who is in the room (or o.inside) -> H.mid -> Mama on the threshold, the boys -> H.front -> H.light -> LB.grade / vignette / grain.   ONE <g transform="${BP.cam(...)}"> round all of it; painted 60 px past the frame.
//   mid = the frame + the open or shut wing (it hides whoever is in the room). BARS: mid = bars + wall. UNDER: mid = the planks above the gap, so fingers go between back and mid.
//   MOOD         RUN OVER BOLTS night | SHUT mood("night","cold",shut), then cold | EAR cold | SIT UNDER WAIT morn | BARS dusk
//   VIEWS + OPTIONS (all smooth 0..1 unless it says px; pass seconds as t)
//     RUN    inside: svg (clipped by the opening, between beds and frame)   gold (1) doorlight on the ground
//     OVER   inside: svg   gold (1).  The wolf's hair and claws that lie over Mama are drawn after mid.
//     BOLTS  slide: [upper, lower] (0,0) 1 = pushed home to the LEFT (the free edge; the hinge and the room are at the RIGHT)   grip: at("bolt1") at("bolt2")
//     SHUT   shut (1) the wing's swing 0 open .. 1 shut, do the ease yourself (slow, then fast at the end)   line (1) the gold line under the door   jolt 0..1 one blow: 1 at the hit, back to 0 in ~6 f   feet: [[x, a], ..] shadows in the line (a 0..1)
//            onDoor: svg drawn ON the wood (multiply): the boys' shadows   dust 0..1 red dust on the sill jumps   inside: svg while it is still open
//     EAR    -        WAIT  sun (.7)      wood in front at the right: Nico = between back and mid (his ear lies under the edge of mid only if you want it: mid is "")
//     SIT    sun 0..1 pink light climbs up the wood        onDoor: svg
//     UNDER  glow (1) grey-pink daylight on the earth, dark room behind the gap   line 0..1 (0) a last gold in the gap
//     BARS   mateo: svg (head + arm, between pillow and blanket)   lamp (1)   Mama: between back and mid
//   at(name) -> [x, y]   RUN, OVER: beams (the wolf's back touches here) bed6 (top of the 6th bed) sill (Mama's feet) lamp bolt1 bolt2 edge (where her hand takes the wing)
//            SHUT, SIT: ring sill lineL lineR fistL fistR shoulder | BOLTS: bolt1 bolt2 | EAR, WAIT: wood | UNDER: gap | BARS: bed pillow
//   Also: planks / bolt / quadMap / KIT for legend-lb-room.mjs.
// NOTES: light on wood = overlay paths: never wrap mid / light in a group with opacity, filter or clip-path (they would turn grey). SHUT: the room stays gold while the mood turns cold. No keyhole, no lock, no writing. Deterministic (hash seeds, t).
import * as LB from "./legend-lb-look.mjs";
import * as BP from "./legend-lb-plan.mjs";
const { M, E, wob, hash, mix, lerp, clamp, uid } = LB;
const V = BP.VIEWS;
// ---------------------------------------------------------------- the kit: hand-cut shapes
LB.mood("night"); const GOLD = { ...M };      // the colours of the lamplit room: they stay while the yard outside turns cold (25b)
const lamplit = (draw) => { const keep = { ...M }; Object.assign(M, GOLD); const s = draw(); Object.assign(M, keep); return s; };
// the inked line: LB.ink with a finer swell, so that long straight edges don't look stitched
export const ink = (d, w, seed = 1, k = 6, col = E.ink) => LB.ink(d, w, seed, k, col).replace(/stroke-width="[^"]*" stroke-dasharray/, `stroke-width="${r1(w * 1.45)}" stroke-dasharray`);
const r1 = (v) => Math.round(v * 10) / 10;
const jt = (s, a = 1) => (hash(s) * 2 - 1) * a;
export const dOf = (pts, close = true) => "M" + pts.map((p) => `${r1(p.x ?? p[0])},${r1(p.y ?? p[1])}`).join("L") + (close ? "Z" : "");
export const cut = (pts, seed = 1, amp = 2, per = 90) => dOf(wob(pts, seed, amp, per));
export const soft = (pts, close = true, ten = 0.5) => LB.smoothPath(pts, close, ten);
export const fill = (d, c, a = 1, more = "") => `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${Math.round(a * 1000) / 1000}"` : ""}${more}/>`;
export const line = (d, c, w, a = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${r1(a * 10) / 10}"` : ""}/>`;
export const SCREEN = ` style="mix-blend-mode:screen"`, MULT = ` style="mix-blend-mode:multiply"`, OVERL = ` style="mix-blend-mode:overlay"`;      // OVERL = light on coloured wood or cloth: it brightens and keeps the hue
// a filled form with things painted inside it and the swelling ink round it
export function form(d, c, o = {}) {
  const id = o.inn ? uid("c") : null;
  return `${id ? `<clipPath id="${id}"><path d="${d}"/></clipPath>` : ""}<path d="${d}" fill="${c}"/>${id ? `<g clip-path="url(#${id})">${o.inn}</g>` : ""}${o.w === 0 ? "" : ink(d, o.w ?? 4.5, o.seed ?? 1, o.kd ?? 9)}`;
}
export const clipTo = (d, inn) => { const id = uid("k"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inn}</g>`; };
// light that lies only on one shape: the clip sits on each path itself (a clipped GROUP would cut the blend off from what is under it)
export const lightOn = (d, list) => { const id = uid("l"); return `<clipPath id="${id}"><path d="${d}"/></clipPath>` + list.map(([q, c, a, st]) => fill(q, c, a, ` clip-path="url(#${id})"${st ?? OVERL}`)).join(""); };
// projective map of the unit square (u right, v down) onto [tl, tr, br, bl]
export function quadMap([a, b, c, d]) {
  const dx1 = b[0] - c[0], dx2 = d[0] - c[0], sx = a[0] - b[0] + c[0] - d[0], dy1 = b[1] - c[1], dy2 = d[1] - c[1], sy = a[1] - b[1] + c[1] - d[1], den = dx1 * dy2 - dx2 * dy1 || 1e-6;
  const g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den;
  const A = b[0] - a[0] + g * b[0], B = d[0] - a[0] + h * d[0], D = b[1] - a[1] + g * b[1], F = d[1] - a[1] + h * d[1];
  return (u, v) => { const w = g * u + h * v + 1; return [(A * u + B * v + a[0]) / w, (D * u + F * v + a[1]) / w]; };
}
const q4 = (f, u0, v0, u1, v1) => [f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1)];
// a long tapering crack / grain stroke through points, as a filled sliver
export const sliver = (pts, w, c, a = 1, seed = 1) => fill(w > 7 ? LB.taper(pts, w * 0.3, w * 0.2, w, seed) : dOf(LB.taperPts(pts, w * 0.3, w * 0.2, w, seed)), c, a);
// seeded brush marks like LB.dabs, one path for each colour and width (light files)
export function strokes(list, a) { const g = {}; for (const [d, c, w] of list) { const k = c + "|" + Math.max(1, Math.round(w)); g[k] = (g[k] ?? "") + d; } return Object.entries(g).map(([k, d]) => line(d, k.split("|")[0], +k.split("|")[1], a)).join(""); }
export function dabs([x0, y0, x1, y1], count, seed, cols, len = 30, w = 6, a = 0.5) {
  return strokes(Array.from({ length: count }, (_, i) => { const L = len * (0.4 + hash(seed + i * 3 + 2)), an = jt(seed + i * 5, 0.3); return [`M${Math.round(lerp(x0, x1, hash(seed + i * 3)))},${Math.round(lerp(y0, y1, hash(seed + i * 3 + 1)))}l${r1(L * Math.cos(an))},${r1(L * Math.sin(an))}`, cols[i % cols.length], w * (0.5 + 0.5 * (i % 3) / 2)]; }), a);
}
export const crack = (x, y, len, ang, seed, w = 3) => {
  const go = (x0, y0, L, an, s, w0) => { const p = [[x0, y0]]; let a = an; const N = 5; for (let i = 1; i <= N; i++) { a = an + jt(s + i, 0.75); const q = p[i - 1]; p.push([q[0] + Math.cos(a) * L / N, q[1] + Math.sin(a) * L / N]); } return [p, LB.taperPts(p, w0, 0.4, 0, s)]; };
  const [p, m] = go(x, y, len, ang, seed, w), b1 = go(p[2][0], p[2][1], len * 0.42, ang + 0.9, seed + 31, w * 0.7)[1], b2 = go(p[3][0], p[3][1], len * 0.3, ang - 1, seed + 57, w * 0.6)[1];
  return fill(dOf(m) + dOf(b1) + dOf(b2), M.crack);
};
export const pebbles = (list, seed = 3) => list.map(([x, y, r], i) => { const p = Array.from({ length: 7 }, (_, j) => { const a = j / 7 * 6.283, q = 1 + jt(seed + i * 9 + j, 0.2); return [x + Math.cos(a) * r * q, y + Math.sin(a) * r * 0.55 * q]; }); return form(soft(p), M.earthD, { w: 2.6, seed: i, inn: fill(soft(p.map(([a, b]) => [a - r * 0.15, b - r * 0.28])), M.earthL) }); }).join("");
export const tuft = (x, y, h, seed, n = 9, wind = 0) => LB.blades(x - h * 0.45, x + h * 0.45, y, h, n, seed, [M.grassD, M.grass, M.grassD, M.grassL], wind);

// ---------------------------------------------------------------- the wood of the door: f(u, v) with u 0 hinge .. 1 free edge, v 0 top .. 1 bottom
// px = screen px of one door height (detail and line weight follow it); o { side: "in" | "out", bars, u0, u1, v0, v1, mud, seed }
const PL = [0, 0.165, 0.325, 0.51, 0.675, 0.83, 1];
export function planks(f, px, o = {}) {
  const seed = (o.side === "in" ? 40 : 0) + (o.seed ?? 0), v0 = o.v0 ?? 0, v1 = o.v1 ?? 1, lw = clamp(px / 230, 2.2, 6), P = o.edges ?? PL, det = o.det ?? 1;
  let s = "";
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], w = b - a, k = seed + i * 13.7, tone = mix(M.door, hash(k) > 0.5 ? M.doorL : M.doorD, 0.1 + 0.2 * hash(k + 1)), d = cut(q4(f, a, v0, b, v1), k, lw * 0.35, 140);
    let g = fill(cut([f(b - w * 0.16, v0), f(b, v0), f(b, v1), f(b - w * (0.08 + 0.1 * hash(k + 4)), v1)], k + 2, lw * 0.6, 120), M.doorD, 0.75);
    g += fill(cut([f(a, v0), f(a + w * 0.09, v0), f(a + w * 0.05, v1), f(a, v1)], k + 3, lw * 0.5, 160), M.doorL, 0.55);
    for (let j = 0; j < Math.round(5 * det); j++) {      // grain: long slivers that wander round a knot
      const u = a + w * (0.16 + 0.66 * hash(k + j * 3.1)), s0 = lerp(v0, v1, hash(k + j * 5.3) * 0.7), s1 = Math.min(v1, s0 + (v1 - v0) * (0.14 + 0.3 * hash(k + j * 7.7)));
      g += sliver(Array.from({ length: 5 }, (_, q) => f(u + jt(k + j * 11 + q, w * 0.035), lerp(s0, s1, q / 4))), lw * (0.5 + 0.5 * hash(k + j)), j % 3 ? M.doorD : M.doorDD, 0.75, k + j);
    }
    if (hash(k + 8) > 0.35) { const u = a + w * 0.45, v = lerp(v0, v1, 0.15 + 0.7 * hash(k + 9)), ru = w * 0.13, rv = ru * 1.15; for (const q of [1, 0.5]) { const p = Array.from({ length: 8 }, (_, j) => { const an = j / 8 * 6.283, rr = q * (1 + jt(k + j, 0.16)); return f(u + Math.cos(an) * ru * rr, v + Math.sin(an) * rv * rr); }); g += q === 1 ? line(soft(p), M.doorDD, lw * 0.4, 0.8) : fill(soft(p), M.doorDD, 0.85); } }
    for (let j = 0; j < Math.round(3 * det); j++) {      // old paint: long lighter scuffs along the grain, and flakes gone down to the bare wood
      const u = a + w * (0.22 + 0.56 * hash(k + 50 + j)), v = lerp(v0, v1, j ? hash(k + 60 + j) : 0.86 + 0.1 * hash(k + 60)), bare = j === 1 && hash(k + 41) > 0.4, ru = w * (bare ? 0.09 : 0.05 + 0.07 * hash(k + 70 + j)), rv = ru * (bare ? 1.5 : 2.4), P = [];
      for (let q = 0; q < 14; q++) { const an = q / 14 * 6.283, rr = (q % 2 ? 0.8 : 1) * (1 + jt(k + j * 5 + q, 0.3)); P.push([u + Math.cos(an) * ru * rr, v + Math.sin(an) * rv * rr]); }
      if (bare) g += fill(dOf(P.map(([x, y]) => f(u + (x - u) * 1.22, v + (y - v) * 1.16))), M.doorL, 0.8) + fill(dOf(P.map(([x, y]) => f(x, y))), mix(M.beamD, M.doorDD, 0.3)) + fill(dOf(P.map(([x, y]) => f(lerp(u, x, 0.8) + ru * 0.12, lerp(v, y, 0.8) + rv * 0.1))), mix(M.beam, M.strawD, 0.4));
      else g += fill(dOf(P.map(([x, y]) => f(x, y))), M.doorL, 0.5);
    }
    s += form(d, tone, { inn: g, w: lw * 0.62, seed: k });
  }
  if (o.mud !== 0) {      // red earth that rain has thrown up
    const e = P[P.length - 1]; s += fill(soft([...Array.from({ length: 15 }, (_, i) => f(lerp(P[0], e, i / 14), 1 - (0.018 + 0.016 * hash(seed + i * 2.3)))), f(e, 1.01), f(P[0], 1.01)], true, 0.4), mix(M.earthDD, M.doorD, 0.4), 0.75); let q = "";
    for (let i = 0; i < 18; i++) { const u = lerp(P[0], e, hash(seed + i * 3.1)), h = 0.02 + 0.07 * hash(seed + i * 1.7) ** 2, r = 0.002 + 0.0025 * hash(seed + i); q += dOf([f(u - r, 1 - h), f(u, 1 - h - r * 0.9), f(u + r * 1.2, 1 - h), f(u, 1 - h + r)]); } s += fill(q, mix(M.earthDD, M.doorD, 0.4), 0.75);
  }
  for (const [b0, b1] of o.bars ?? [[0.115, 0.185], [0.815, 0.885]]) {
    if (b0 > v1 || b1 < v0) continue;
    const e0 = o.b0 ?? 0.05, e1 = o.b1 ?? 0.95, sh = q4(f, e0 - 0.004, b0 + 0.012, e1 + 0.012, b1 + 0.022);
    s += fill(cut(sh, seed + 5, lw * 0.6), M.doorDD, 0.8);
    let g = fill(cut(q4(f, e0, b0, e1, b0 + (b1 - b0) * 0.28), seed + 6, lw * 0.6, 60), M.doorL, 0.85) + fill(cut(q4(f, e0, b1 - (b1 - b0) * 0.24, e1, b1), seed + 7, lw * 0.6, 60), M.doorD, 0.9);
    for (let j = 0; j < 5; j++) { const u = lerp(e0, e1 - 0.3, hash(seed + b0 * 90 + j)), v = lerp(b0 + 0.02, b1 - 0.018, hash(seed + b0 * 70 + j * 3)); g += sliver([f(u, v), f(u + 0.1, v + jt(j, 0.004)), f(u + 0.26, v + jt(j + 4, 0.004))], lw * 0.7, M.doorD, 0.9, j); }
    s += form(cut(q4(f, e0, b0, e1, b1), seed + 8, lw * 0.5, 110), M.door, { inn: g, w: lw, seed: seed + 9 });
    for (let j = 0; j < 6; j++) { const u = (PL[j] + PL[j + 1]) / 2, v = (b0 + b1) / 2 + jt(j + b0 * 50, 0.009); if (u < e0 + 0.03 || u > e1 - 0.03) continue; s += nail(f(u, v), px * 0.0062); }
  }
  return s;
}
export const nail = ([x, y], r) => { const p = Array.from({ length: 7 }, (_, j) => { const a = j / 7 * 6.283 + 0.3, q = 1 + jt(x * 0.13 + j, 0.14); return [x + Math.cos(a) * r * q, y + Math.sin(a) * r * q]; }); return fill(soft(p), M.ironD) + fill(soft(p.map(([a, b]) => [lerp(x, a, 0.5) - r * 0.18, lerp(y, b, 0.5) - r * 0.25])), M.ironL); };
// one iron bolt: g(x, y) local px (length 420, x + = toward the free edge) -> screen; slide 0..1 = pushed home by 95 local px
export function bolt(g, o = {}) {
  const sl = (o.slide ?? 0) * 95, w = o.w ?? 7, sd = o.seed ?? 1, C = (pts, s, a = 1.5) => cut(pts.map(([x, y]) => g(x, y)), sd + s, a * (o.k ?? 1), 70), S = (pts) => soft(pts.map(([x, y]) => g(x, y)));
  const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  let s = fill(C([[-168, -38], [172, -40], [190, 66], [-160, 70]], 1), M.doorDD, 0.75);
  s += form(C([[-172, -44], [-150, -58], [150, -56], [170, -42], [172, 42], [152, 56], [-150, 58], [-170, 44]], 2), M.iron, { w, seed: sd, inn: fill(C(R(-180, -64, 180, -40), 3, 3), M.ironL, 0.5) + fill(C(R(-180, 34, 180, 70), 4, 3), M.ironD, 0.9) + (o.fine ? dabs([...g(-160, -40), ...g(160, 50)].map((v, i, a) => i < 2 ? Math.min(v, a[i + 2]) : Math.max(v, a[i - 2])), 26, sd, [M.ironD, M.ironL, M.wood], 16, 5, 0.5) : "") });
  for (const [x, y] of [[-146, -34], [146, -33], [-146, 35], [146, 34]]) s += nail(g(x, y), 9 * (o.k ?? 1));
  // the rod: worn bright where hands slide it
  const a = -208 + sl, b = 210 + sl;
  s += fill(C(R(a + 6, 14, b - 4, 36), 5), M.ironD, 0.8);
  s += form(S([[a, -14], [a + 8, -22], [a + 90, -23], [0 + sl, -22], [b - 40, -23], [b - 8, -20], [b, -8], [b + 1, 8], [b - 9, 20], [b - 60, 23], [sl, 22], [a + 60, 23], [a + 8, 21], [a, 12]]), M.iron, { w, seed: sd + 3, inn:
    fill(C(R(a - 5, 7, b + 5, 30), 6, 2), M.ironD) + fill(C([[a + 6, -15], [b - 10, -16], [b - 14, -7], [sl + 40, -5], [a + 12, -8]], 7, 2), M.ironL) + fill(C([[sl - 62, -19], [sl + 66, -18], [sl + 82, -6], [sl + 50, 5], [sl - 44, 6], [sl - 74, -5]], 8, 3), mix(M.ironL, "#ffffff", 0.35)) + fill(C(R(sl - 40, -14, sl + 38, -9), 9, 1.5), "#ffffff", 0.75) });
  // two staples over it
  for (const x of [-104, 104]) s += form(C([[x - 21, -50], [x + 19, -52], [x + 22, -20], [x + 23, 22], [x + 20, 51], [x - 20, 52], [x - 24, 20], [x - 23, -22]], 10 + x, 1.5), M.iron, { w, seed: sd + x, inn: fill(C([[x - 24, -56], [x - 7, -56], [x - 5, 56], [x - 24, 56]], 11 + x, 2), M.ironL, 0.75) + fill(C([[x + 9, -56], [x + 26, -56], [x + 26, 56], [x + 11, 56]], 12 + x, 2), M.ironD) }) + nail(g(x, -40), 6.5 * (o.k ?? 1)) + nail(g(x, 40), 6.5 * (o.k ?? 1));
  // the handle: a bent arm with a thick worn end
  const h = sl + 8;
  s += form(S([[h - 15, -18], [h + 14, -19], [h + 17, 10], [h + 14, 48], [h + 21, 70], [h + 24, 92], [h + 11, 109], [h - 9, 110], [h - 23, 95], [h - 21, 72], [h - 13, 50], [h - 17, 12]]), M.iron, { w, seed: sd + 5, inn: fill(S([[h - 11, -16], [h, -16], [h + 3, 40], [h + 6, 74], [h + 4, 96], [h - 9, 98], [h - 17, 88], [h - 11, 62], [h - 8, 44]]), mix(M.ironL, "#ffffff", 0.2)) });
  return s;
}
const loops = (x, ys, k, w) => ys.map((y, i) => form(soft([[x - 4 * k, y - 26 * k], [x + 9 * k, y - 28 * k], [x + 12 * k, y], [x + 9 * k, y + 28 * k], [x - 4 * k, y + 26 * k], [x - 17 * k, y + 20 * k], [x - 21 * k, y], [x - 17 * k, y - 21 * k]]), M.iron, { w, seed: i + 3, inn: fill(soft([[x - 13 * k, y - 12 * k], [x + 1 * k, y - 15 * k], [x + 2 * k, y + 14 * k], [x - 12 * k, y + 13 * k]]), M.ironD) })).join("");
// the ring handle on the outer side: a worn plate and a heavy ring
function ring(x, y, k, swing = 0) {
  const p = (r, a0, sq = 1) => Array.from({ length: 12 }, (_, j) => { const a = j / 12 * 6.283, q = 1 + jt(j + a0, 0.035); return [x + Math.cos(a) * r * q + swing * (Math.sin(a) + 1) * 4, y + 34 * k + Math.sin(a) * r * sq * q]; });
  const oD = soft(p(38 * k, 1)), iD = soft(p(25 * k, 5));
  return fill(soft(p(39 * k, 1).map(([a, b]) => [a + 7 * k, b + 8 * k])) + iD, M.doorDD, 0.7, ` fill-rule="evenodd"`) + form(cut([[x - 20 * k, y - 40 * k], [x + 20 * k, y - 42 * k], [x + 26 * k, y - 8 * k], [x + 16 * k, y + 22 * k], [x - 15 * k, y + 22 * k], [x - 26 * k, y - 8 * k]], 4, 1.5), M.iron, { w: 4 * k, inn: fill(cut([[x - 22 * k, y - 44 * k], [x - 4 * k, y - 44 * k], [x - 9 * k, y + 22 * k], [x - 28 * k, y]], 3, 2), M.ironL, 0.7) })
    + `<path d="${oD}${iD}" fill="${M.iron}" fill-rule="evenodd"/>` + fill(LB.taper(p(32 * k, 1).slice(5, 11), 3 * k, 3 * k, 8 * k, 2), M.ironL) + ink(oD, 4 * k, 3) + ink(iD, 3 * k, 4) + form(soft([[x - 9 * k, y - 10 * k], [x + 9 * k, y - 11 * k], [x + 11 * k, y + 6 * k], [x, y + 12 * k], [x - 11 * k, y + 5 * k]]), M.ironL, { w: 3 * k });
}
// ---------------------------------------------------------------- wall, roof, ground, sky
export function plaster(x0, y0, x1, y1, seed, o = {}) {      // inside a clip: tones and trowel marks
  const c = o.c ?? [M.wallL, M.wallD, M.wallL];
  return LB.patches([x0, y0, x1, y1], c, seed, o.n ?? 6, o.a ?? 0.1) + dabs([x0, y0, x1, y1], o.m ?? 34, seed + 3, c, 46, 7, 0.32);
}
function bricks(x, y, w, h, seed) {      // a place where the plaster has come off: mud bricks
  const p = Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.283, q = 1 + jt(seed + i, 0.24); return [x + Math.cos(a) * w * q, y + Math.sin(a) * h * q]; }), d = dOf(p); let g = "";
  const bh = 34, bw = 84; for (let r = -Math.ceil(h * 1.3 / bh); r <= h * 1.3 / bh; r++) for (let c = -Math.ceil(w * 1.3 / bw) - 1; c <= w * 1.3 / bw; c++) { const bx = x + c * bw + (r & 1 ? bw / 2 : 0), by = y + r * bh; g += fill(cut([[bx + 3, by + 3], [bx + bw - 3, by + 4], [bx + bw - 4, by + bh - 3], [bx + 4, by + bh - 4]], seed + r * 9 + c, 2, 40), hash(seed + r * 5 + c * 3) > 0.5 ? M.clay : mix(M.clay, M.clayD, 0.5)); }
  return fill(dOf(p.map(([a, b]) => [lerp(x, a, 1.07) + 3, lerp(y, b, 1.08) + 5])), M.wallL) + form(d, M.clayD, { inn: g + fill(dOf(p.map(([a, b]) => [a, b - h * 0.0])) + dOf(p.map(([a, b]) => [a + 9, b + 10])), M.clayD, 0.8, ` fill-rule="evenodd"`), w: 3, seed });
}
// the straw roof's edge: three laid courses, a ragged fringe, its shadow on the wall
function thatch(x0, x1, yT, yB, seed, k = 1) {
  const N = Math.round((x1 - x0) / (15 * k)), row = (yb, amp, s) => { const p = [[x1, yT], [x0, yT]]; for (let i = 0; i <= N; i++) { const x = lerp(x0, x1, i / N); p.push([x + jt(s + i, 4 * k), yb + jt(s + i * 1.7, amp) + (i % 2 ? amp * 0.8 : -amp * 0.5) + 6 * k * Math.sin(x / 130 + s)]); } return p; };
  const H = yB - yT; let s = "";
  const straws = (ya, yb, cnt, sd, cols) => { const q = []; for (let i = 0; i < cnt; i++) { const x = lerp(x0, x1, hash(sd + i * 1.9)), y = lerp(ya, yb, hash(sd + i * 2.7)), L = (26 + 46 * hash(sd + i)) * k; q.push([`M${Math.round(x)},${Math.round(y)}q${r1(jt(sd + i, 5) * k)},${r1(L / 2)} ${r1(jt(sd + i * 3, 9) * k)},${r1(L)}`, cols[i % cols.length], (2 + (i % 3) * 1.2) * k]); } return strokes(q, 0.9); };
  s += form(dOf(row(yB, 11 * k, seed)), M.thatchD, { w: 4.5 * k, seed, inn: straws(yB - 74 * k, yB - 14 * k, 56, seed + 1, [M.thatch, M.thatchD, M.ink]) });
  s += form(dOf(row(yB - 34 * k, 9 * k, seed + 5)), M.thatch, { w: 2.4 * k, seed, inn: straws(yT, yB - 60 * k, 84, seed + 2, [M.thatchL, M.thatchD, M.thatch, M.thatchL, M.thatchD]) });
  if (H > 130 * k) s += fill(dOf(row(yB - 118 * k, 8 * k, seed + 9)), M.thatchD, 0.45) + fill(dOf(row(yB - 130 * k, 8 * k, seed + 9)), M.thatch) + straws(yT, yB - 160 * k, 50, seed + 3, [M.thatchL, M.thatchD, M.thatchL]);
  return s;
}
const beamEnd = (x, y, w, h, seed, dx = 0) => {      // a round-cornered beam end under the straw, seen a little from below
  const face = cut([[x, y], [x + w, y + 1], [x + w - 1, y + h], [x + 1, y + h - 2]], seed, 2, 40), side = [[x + dx, y - 8], [x, y], [x + 1, y + h - 2], [x + dx, y + h - 12]];
  return fill(cut([[x + 10, y + h], [x + w + 14, y + h - 4], [x + w + 26, y + h + 42], [x + 26, y + h + 46]], seed, 3, 40), M.wallD, 0.8) + (dx ? form(cut(side, seed + 1, 1), M.beamD, { w: 3.4 }) : "") + form(face, M.beam, { w: 4, seed, inn: line(soft([[x + w * 0.3, y + h * 0.3], [x + w * 0.6, y + h * 0.25], [x + w * 0.72, y + h * 0.55], [x + w * 0.5, y + h * 0.75], [x + w * 0.28, y + h * 0.6]]), M.beamD, 2.6) + fill(cut([[x, y + h * 0.78], [x + w, y + h * 0.7], [x + w, y + h], [x, y + h]], seed + 2, 2), M.beamD) });
};
function wallFace(x0, x1, y0, y1, seed, o = {}) {
  const d = cut([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], seed, 3, 110); let g = plaster(x0, y0, x1, y1, seed);
  if (o.shade) g += fill(cut([[x0, y0], [x0 + o.shade, y0], [x0 + o.shade * 0.55, (y0 + y1) / 2], [x0 + o.shade * 0.8, y1], [x0, y1]], seed + 2, 14, 120), M.wallD, 0.55);
  g += fill(cut([[x0, y0], [x1, y0], ...Array.from({ length: 15 }, (_, i) => [lerp(x1, x0, i / 14), y0 + (o.eave ?? 70) + jt(seed + i, 12)])], seed + 3, 5, 60), M.wallD, 0.85);
  g += fill(cut([...Array.from({ length: 17 }, (_, i) => [lerp(x0, x1, i / 16), y1 - (o.base ?? 90) - 46 * hash(seed + i * 3)]), [x1, y1 + 9], [x0, y1 + 9]], seed + 4, 5, 50), mix(M.wallD, M.earth, 0.45), 0.85) + dabs([x0, y1 - 150, x1, y1], 34, seed + 7, [M.earth, M.wallD, M.earthD], 20, 6, 0.4);
  return form(d, M.wall, { inn: g + (o.inn ?? ""), w: o.w ?? 5, seed });
}
function ground(y, seed, o = {}) {
  const L = (yy, a, s) => Array.from({ length: 13 }, (_, i) => [-60 + i * 100, yy + jt(s + i, a)]);
  let s = fill(cut([[-60, y], [1140, y], [1140, 1990], [-60, 1990]], seed, 3, 120), M.earth) + fill(soft([...L(y + 60, 16, seed), [1200, 1990], [-120, 1990]]), mix(M.earth, M.earthD, 0.35)) + fill(soft([...L(y + 230, 26, seed + 9), [1200, 2100], [-120, 2100]]), M.earthD, 0.75);
  s += dabs([-40, y + 14, 1120, 1960], o.n ?? 44, seed + 1, [M.earthL, M.earthD, M.earthDD, M.earthL], 60, 6, 0.6);
  for (let i = 0; i < 9; i++) { const x = hash(seed + i * 3) * 1080, yy = y + 50 + (1880 - y) * hash(seed + i * 5); s += sliver([[x, yy], [x + 50, yy + jt(i, 7)], [x + 110 + 60 * hash(i), yy + jt(i + 5, 9)]], 4, M.earthDD, 0.8, i); }
  return s;
}
// the light of the open door lying on the ground
const carpet = (x0, x1, y, o) => { const a = o.a ?? 1, w = x1 - x0; return a <= 0.01 ? "" : fill(cut([[x0 - 10, y], [x1 + 8, y], [x1 + w * 0.5, 1990], [x0 - w * 0.62, 1990]], 21, 9, 90), M.lampG, 0.42 * a) + fill(cut([[x0 + 26, y], [x1 - 30, y], [x1 + w * 0.12, y + 420], [x0 - w * 0.2, y + 430]], 22, 10, 80), M.lampGL, 0.3 * a); };
function sky(yh, seed, o = {}) {
  let s = fill(`M-60,-60H1140V${yh + 90}H-60Z`, M.night) + fill(soft([[-90, yh * 0.42], [160, yh * 0.36], [420, yh * 0.44], [760, yh * 0.38], [1180, yh * 0.45], [1180, yh + 160], [-90, yh + 160]]), M.night2) + fill(soft([[-90, yh * 0.78], [200, yh * 0.72], [520, yh * 0.8], [900, yh * 0.73], [1180, yh * 0.79], [1180, yh + 160], [-90, yh + 160]]), M.violet);
  for (let i = 0; i < 26; i++) { const x = hash(seed + i * 3) * 1080, y = hash(seed + i * 7) * yh * 0.8, r = 1.6 + 2.6 * hash(seed + i); s += fill(`M${r1(x - r)},${r1(y)}L${r1(x)},${r1(y - r * 1.4)}L${r1(x + r)},${r1(y)}L${r1(x)},${r1(y + r * 1.4)}Z`, M.star, 0.9); }
  const far = [[-80, yh + 60]]; for (let i = 0; i < 22; i++) far.push([-60 + i * 56, yh - 26 - 44 * hash(seed + i * 2.2)]); far.push([1160, yh + 60]);
  return s + fill(soft(far), M.hillD);
}

// ---------------------------------------------------------------- the room behind the door: G { vx, vy, xL, xR, yC, yF, D, m, L } in px of the door plane, z in metres
const pr = (G, X, Y, z) => { const s = G.D / (G.D + z); return [G.vx + (X - G.vx) * s, G.vy + (Y - G.vy) * s]; };
const FE = 0.68, BZ = (n) => 0.95 + (n - 1) * 0.92, BD = 0.7;
function farBed(G, n, lw) {
  const z0 = BZ(n), z1 = z0 + BD, p = (X, Y, z) => pr(G, X, Y, z), s = G.D / (G.D + z0), m = G.m, x0 = G.xL + 14, x1 = G.xL + G.L, yT = G.yF - 0.52 * m, B = M["b" + n], Bd = M["b" + n + "d"], w = Math.max(1.6, lw * s);
  const post = (X, h, z, k = 1) => line(dOf([p(X, G.yF, z), p(X, G.yF - h * m, z)], false), mix(M.bedI, M.bedIL, 0.18), 0.056 * m * s * k) + line(dOf([p(X - 5, G.yF - 0.05 * m, z), p(X - 5, G.yF - h * m, z)], false), M.bedIL, 0.016 * m * s);
  const grid = (X, h, u0) => { let q = ""; for (let i = 1; i < 4; i++) { const z = lerp(z0, z1, i / 4); q += line(dOf([p(X, G.yF - u0 * m, z), p(X, G.yF - (h - 0.03) * m, z)], false), M.bedI, 0.024 * m * s); } q += line(soft([p(X, G.yF - h * m, z0), p(X, G.yF - (h + 0.05) * m, (z0 + z1) / 2), p(X, G.yF - h * m, z1)], false), M.bedI, 0.05 * m * s) + line(dOf([p(X, G.yF - u0 * m, z0), p(X, G.yF - u0 * m, z1)], false), M.bedI, 0.034 * m * s); return q; };
  let q = fill(cut([p(x0, G.yF, z0 - 0.05), p(x1 + 30, G.yF, z0 - 0.05), p(x1 + 44, G.yF, z1), p(x0, G.yF, z1)], n, 2), M.floorD, 0.85);
  q += post(x0, 1.05, z1) + grid(x0, 1.05, 0.5) + post(x1, FE, z1, 0.8);
  const bx = lerp(x0, x1, 0.3), hang = 0.27 * m;
  q += form(cut([p(x0, yT, z0), p(x1 - 8, yT, z0), p(x1 - 8, yT + 0.16 * m, z0), p(x0, yT + 0.16 * m, z0)], n + 1, 1.5), M.sheetD, { w, seed: n });
  const top = [p(x0, yT, z1), p(x1 - 8, yT, z1), p(x1 - 8, yT, z0), p(x0, yT, z0)];
  q += form(cut(top, n + 2, 1.5), M.sheet, { w, seed: n });
  q += form(soft([p(x0 + 14, yT - 0.05 * m, z1), p(x0 + 0.2 * G.L, yT - 0.12 * m, z1 - 0.1), p(x0 + 0.27 * G.L, yT - 0.08 * m, (z0 + z1) / 2), p(x0 + 0.24 * G.L, yT - 0.02 * m, z0 + 0.05), p(x0 + 12, yT - 0.05 * m, z0 + 0.04), p(x0 + 4, yT - 0.12 * m, (z0 + z1) / 2)]), M.pillow, { w, seed: n + 3, inn: fill(cut([p(x0, yT - 0.03 * m, z0 + 0.2), p(x0 + 0.3 * G.L, yT - 0.03 * m, z0 + 0.2), p(x0 + 0.3 * G.L, yT + 9, z0), p(x0, yT + 9, z0)], n, 2), M.pillowD) });
  const bump = (X, a) => yT - a * m, bl = [p(bx, yT, z1), p(lerp(bx, x1, 0.45), bump(0, 0.05), z1), p(x1, yT, z1), p(x1 + 3, yT, z0), p(x1 + 1, yT + hang * 0.94, z0 - 0.02), p(lerp(bx, x1, 0.6), yT + hang * 1.05, z0 - 0.02), p(bx + 4, yT + hang, z0 - 0.02), p(bx, yT, z0)];
  let st = fill(cut([p(bx - 20, yT, z0), p(x1 + 20, yT, z0), p(x1 + 20, yT + hang * 1.2, z0), p(bx - 20, yT + hang * 1.2, z0)], n + 5, 1.5), Bd);
  for (let i = 0; i < 6; i++) { const a = lerp(bx, x1, 0.06 + i * 0.16), b = a + G.L * (i % 2 ? 0.02 : 0.05); st += fill(dOf([p(a, yT, z1), p(b, yT, z1), p(b, yT, z0), p(a, yT, z0)]), i % 3 === 1 ? Bd : M.stripe, 0.85) + fill(dOf([p(a, yT, z0), p(b, yT, z0), p(b, yT + hang * 1.2, z0), p(a, yT + hang * 1.2, z0)]), i % 3 === 1 ? M.bedI : mix(M.stripe, Bd, 0.55), 0.85); }
  q += form(cut(bl, n + 6, 1.5), B, { w, seed: n + 4, inn: st });
  q += post(x0, 1.05, z0) + post(x1, FE, z0, 0.85) + grid(x1, FE, 0.34);
  return q;
}
function room(G, t, o = {}) {
  const p = (X, Y, z) => pr(G, X, Y, z), zB = 7.9, { xL, xR, yC, yF, m } = G, lw = G.lw ?? 5, fl = 1 + 0.03 * Math.sin(t * 7.1) + 0.02 * Math.sin(t * 11.7);
  let s = fill("M-60,-60H1140V1990H-60Z", M.rwall);
  // the floor, boards running to the window, the long wall at the left, the end wall
  s += fill(dOf([p(xL, yF, -0.4), p(xR, yF, -0.4), p(xR, yF, zB), p(xL, yF, zB)]), M.floor);
  for (let i = 0; i < 12; i++) { const X = lerp(xL, xR, (i + 0.5) / 12); s += line(dOf([p(X, yF, -0.3), p(X, yF, zB)], false), M.floorD, lw * 0.5, 0.9); if (i % 2) s += fill(dOf([p(X, yF, 0), p(X + (xR - xL) / 12, yF, 0), p(X + (xR - xL) / 12, yF, zB), p(X, yF, zB)]), M.floorL, 0.22); }
  s += fill(cut([p(lerp(xL, xR, 0.55), yF, 0.2), p(xR - 20, yF, 0.4), p(lerp(xL, xR, 0.8), yF, 5.6), p(lerp(xL, xR, 0.62), yF, 5.4)], 5, 6, 60), M.floorL, 0.75);
  const lw0 = [p(xL, yC, -0.4), p(xL, yC, zB), p(xL, yF, zB), p(xL, yF, -0.4)], rw = [p(xR, yC, -0.4), p(xR, yC, zB), p(xR, yF, zB), p(xR, yF, -0.4)];
  s += fill(dOf(lw0), mix(M.rwall, M.rwallD, 0.35)) + fill(dOf(rw), M.rwallD) + form(cut([p(xL, yC, zB), p(xR, yC, zB), p(xR, yF, zB), p(xL, yF, zB)], 3, 1), M.rwallL, { w: lw * 0.6 });
  // the lamp's light on the plaster, cut in two steps
  s += fill(cut([p(xL, lerp(yC, yF, 0.12), 1.4), p(xL, lerp(yC, yF, 0.05), 3.6), p(xL, lerp(yC, yF, 0.1), 7.2), p(xL, lerp(yC, yF, 0.62), 7.4), p(xL, lerp(yC, yF, 0.72), 3.2), p(xL, lerp(yC, yF, 0.55), 1.5)], 7, 9, 50), M.rwall) + fill(cut([p(xL, lerp(yC, yF, 0.2), 2.6), p(xL, lerp(yC, yF, 0.16), 6.8), p(xL, lerp(yC, yF, 0.52), 7), p(xL, lerp(yC, yF, 0.56), 2.9)], 8, 8, 40), M.rwallL);
  // the end window: night behind its bars
  const wx0 = lerp(xL, xR, 0.52), wx1 = lerp(xL, xR, 0.8), wy0 = lerp(yC, yF, 0.2), wy1 = lerp(yC, yF, 0.55), a = p(wx0, wy0, zB), b = p(wx1, wy1, zB);
  s += form(cut([a, [b[0], a[1]], b, [a[0], b[1]]], 9, 1), E.vig, { w: lw * 0.8, inn: fill(cut([[a[0], a[1]], [b[0], a[1]], [b[0], lerp(a[1], b[1], 0.72)], [a[0], lerp(a[1], b[1], 0.66)]], 8, 1), M.night2) }) + [0.25, 0.5, 0.75].map((u) => line(dOf([[lerp(a[0], b[0], u), a[1]], [lerp(a[0], b[0], u), b[1]]], false), M.ironD, lw * 0.7)).join("");
  // hats over the beds are too small to read here: pegs only as marks. Ceiling: laid cane between heavy beams that step down into the room
  s += fill(dOf([p(xL, yC, -0.4), p(xR, yC, -0.4), p(xR, yC, zB), p(xL, yC, zB)]), mix(M.beamD, M.lampG, 0.3));
  for (let i = 0; i < 16; i++) { const X = lerp(xL, xR, (i + 0.5) / 16); s += line(dOf([p(X, yC, -0.3), p(X, yC, zB)], false), mix(M.beam, M.lampG, 0.55), lw * 1.3, 0.8); }
  for (let i = 7; i >= 0; i--) {
    const z = 0.95 + i * 0.95, h = 0.12 * m, k = G.D / (G.D + z), f0 = p(xL, yC, z), f1 = p(xR, yC, z), g0 = p(xL, yC + h, z), g1 = p(xR, yC + h, z), u0 = p(xL, yC + h, z + 0.16), u1 = p(xR, yC + h, z + 0.16);
    s += fill(cut([g0, g1, u1, u0], i + 60, 1.5, 60), M.lampG, 0.8);
    s += form(cut([f0, f1, g1, g0], i + 61, 2.4 * k, 60), mix(M.beam, M.lampG, 0.32), { w: lw * k * 1.1, seed: i, inn: fill(cut([[g0[0], g0[1] - 13 * k], [g1[0], g1[1] - 9 * k], [g1[0], g1[1] + 4], [g0[0], g0[1] + 4]], i + 70, 2, 40), mix(M.beam, M.lampGL, 0.45)) + dabs([Math.min(f0[0], 500), f0[1] + 4, f1[0], g1[1] - 14 * k], 8, i + 5, [M.beamD], 70 * k, 4 * k, 0.9) });
  }
  for (let n = 7; n >= 1; n--) s += farBed(G, n, lw) + (n === 6 && o.bed6 ? o.bed6 : "");
  // the oil lamp hangs from the second beam
  const L0 = p(G.lx, yC + 0.1 * m, 2.0), sc = G.D / (G.D + 2) * m / 430, sw = Math.sin(t * 1.3) * 3 * sc, lx = L0[0] + sw, ly = L0[1] + 92 * sc;
  s += fill(cut(Array.from({ length: 14 }, (_, i) => { const an = i / 14 * 6.283, q = 1 + jt(i + 3, 0.1); return [lx + Math.cos(an) * 118 * sc * q * fl, ly + 14 * sc + Math.sin(an) * 122 * sc * q * fl]; }), 5, 3, 40), M.lampGL, 0.3) + line(dOf([L0, [lx, ly - 34 * sc]], false), M.ironD, 3 * sc);
  s += form(soft([[lx - 15 * sc, ly - 22 * sc], [lx, ly - 40 * sc], [lx + 15 * sc, ly - 22 * sc]]), M.brass, { w: 3 * sc }) + form(soft([[lx - 13 * sc, ly - 20 * sc], [lx + 13 * sc, ly - 20 * sc], [lx + 19 * sc, ly + 12 * sc], [lx + 11 * sc, ly + 32 * sc], [lx - 11 * sc, ly + 32 * sc], [lx - 19 * sc, ly + 12 * sc]]), M.glass, { w: 3 * sc, inn: fill(soft([[lx - 7 * sc, ly + 26 * sc], [lx - 8 * sc, ly + 8 * sc], [lx + sw, ly - 12 * sc * fl], [lx + 8 * sc, ly + 8 * sc], [lx + 7 * sc, ly + 26 * sc]]), M.glassL) }) + form(cut([[lx - 17 * sc, ly + 30 * sc], [lx + 17 * sc, ly + 30 * sc], [lx + 13 * sc, ly + 50 * sc], [lx - 13 * sc, ly + 50 * sc]], 2, 1), M.brass, { w: 3 * sc });
  return s;
}
const GR = { vx: 715, vy: 815, xL: 110, xR: 1010, yC: 385, yF: 1330, D: 3, m: 430, L: 420, lx: 800, lw: 5 };
const GO = { vx: 655, vy: 1120, xL: -340, xR: 1290, yC: 235, yF: 2320, D: 3, m: 980, L: 800, lx: 1010, lw: 8 };
// how thick the wall is: the reveal between the frame and the room
function reveal(G, D, z = 0.42) {
  const p = (x, y) => pr(G, x, y, z), a = [D.x0, D.y0], b = [D.x1, D.y0], c = [D.x1, D.y1], d = [D.x0, D.y1], A = p(...a), B = p(...b), C = p(...c), Q = p(...d), w = G.lw * 0.75;
  return form(cut([a, d, Q, A], 1, 1.5), mix(M.rwallD, M.wallDD, 0.3), { w }) + form(cut([b, c, C, B], 2, 1.5), M.rwall, { w, inn: fill(cut([lerpP(b, B, 0.55), B, C, lerpP(c, C, 0.5)], 6, 4, 60), M.rwallL) + dabs([B[0], B[1], b[0], c[1]], 14, 8, [M.rwallD, M.rwallL], 14, 5, 0.6) }) + form(cut([a, b, B, A], 3, 1.5), M.beamD, { w }) + form(cut([d, c, C, Q], 4, 1.5), M.floorL, { w, inn: fill(cut([lerpP(d, c, 0.5), c, C, lerpP(Q, C, 0.42)], 9, 4), mix(M.floorL, M.lampGL, 0.35)) });
}
const lerpP = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const inner = (G, D, z = 0.42) => { const A = pr(G, D.x0, D.y0, z), C = pr(G, D.x1, D.y1, z); return `M${r1(A[0])},${r1(A[1])}H${r1(C[0])}V${r1(C[1])}H${r1(A[0])}Z`; };
// the turquoise frame round the opening: fw = width of the posts
function frame(D, fw, lw, o = {}) {
  const { x0, x1, y0, y1 } = D, post = (a, b, s, lit) => { let g = fill(cut([[lit ? a : b - fw * 0.32, y0], [lit ? a + fw * 0.3 : b, y0], [lit ? a + fw * 0.24 : b, y1], [lit ? a : b - fw * 0.26, y1]], s, 2, 90), M.doorL, 0.7) + fill(cut([[lit ? b - fw * 0.3 : a, y0], [lit ? b : a + fw * 0.3, y0], [lit ? b : a + fw * 0.24, y1], [lit ? b - fw * 0.2 : a, y1]], s + 1, 2, 90), M.doorD, 0.9); for (let j = 0; j < 9; j++) { const y = lerp(y0, y1 - 160, hash(s + j * 3)), x = lerp(a + 6, b - 6, hash(s + j)); g += sliver([[x, y], [x + jt(j, 3), y + 60], [x + jt(j + 3, 3), y + 130 + 60 * hash(j)]], lw * 0.7, M.doorDD, 0.7, j); } return form(cut([[a, y0 - 6], [b, y0 - 6], [b, y1], [a, y1]], s, 1.8, 130), M.door, { w: lw, seed: s, inn: g + fill(cut([[a, y1 - 60], [b, y1 - 74], [b, y1], [a, y1]], s, 4, 30), M.earthD, 0.5) }); };
  let s = post(x0 - fw, x0, 11, false) + post(x1, x1 + fw, 12, true);
  const ov = fw * 0.55, h = fw * 1.05; s += fill(cut([[x0 - fw - ov + 8, y0], [x1 + fw + ov + 10, y0], [x1 + fw + ov + 12, y0 + fw * 0.4], [x0 - fw - ov + 12, y0 + fw * 0.34]], 14, 3), M.wallDD, 0.45);
  let g = fill(cut([[x0 - 200, y0 - h], [x1 + 200, y0 - h], [x1 + 200, y0 - h * 0.7], [x0 - 200, y0 - h * 0.74]], 15, 2, 90), M.doorL, 0.8) + fill(cut([[x0 - 200, y0 - h * 0.26], [x1 + 200, y0 - h * 0.2], [x1 + 200, y0 + 5], [x0 - 200, y0 + 5]], 16, 2, 90), M.doorD, 0.9); for (let j = 0; j < 7; j++) { const x = lerp(x0 - fw, x1 - 120, hash(j * 3.3)), y = y0 - h * (0.3 + 0.4 * hash(j)); g += sliver([[x, y], [x + 70, y + jt(j, 3)], [x + 150, y + jt(j + 4, 3)]], lw * 0.7, M.doorDD, 0.8, j); }
  return s + form(cut([[x0 - fw - ov, y0 - h], [x1 + fw + ov, y0 - h - 2], [x1 + fw + ov - 2, y0], [x0 - fw - ov + 2, y0 + 1]], 17, 2, 120), M.door, { w: lw, seed: 5, inn: g });
}
// the stone before the door
const step = (x0, x1, y0, y1, y2, lw = 5) => { const top = [[x0 + 14, y0], [x1 - 16, y0], [x1 + 8, y1], [x0 - 10, y1]]; return fill(cut([[x0 - 14, y2 - 6], [x1 + 14, y2 - 8], [x1 + 50, y2 + 26], [x0 + 6, y2 + 24]], 3, 4), M.earthDD, 0.75) + form(cut([[x0 - 10, y1], [x1 + 8, y1], [x1 + 4, y2], [x0 - 6, y2]], 2, 3, 70), M.stoneD, { w: lw, inn: dabs([x0, y1, x1, y2], 16, 4, [M.stone, M.earthD], 50, 6, 0.6) }) + form(cut(top, 1, 3, 70), M.stone, { w: lw, inn: fill(cut([[x0, y0], [x1, y0], [x1, y0 + (y1 - y0) * 0.35], [x0, y0 + (y1 - y0) * 0.4]], 6, 3, 60), M.stoneD, 0.6) + dabs([x0, y0, x1, y1], 20, 9, [mix(M.stone, M.wallL, 0.4), M.stoneD, M.earth], 40, 5, 0.7) }) + crack(lerp(x0, x1, 0.68), y0 + 3, (y2 - y0) * 0.9, 1.4, 5, 3); };

// ---------------------------------------------------------------- the wing in space: hinge at D.x0, angle th (0 shut .. ~2 rad wide open to the left), camera e px before the door
function swing(D, th, e, vx, vy) {
  const w = D.x1 - D.x0, z = w * Math.sin(th), X = D.x0 + w * Math.cos(th), k = e / (e - z), P = (x, y) => [vx + (x - vx) * k, vy + (y - vy) * k];
  return [[D.x0, D.y0], P(X, D.y0), P(X, D.y1), [D.x0, D.y1]];
}
// draws the wing on 4 corners [hinge top, free top, free bottom, hinge bottom]; free edge left of the hinge = we see the INNER side
function wing(Q, px, o = {}) {
  const inn = Q[1][0] < Q[0][0], f = quadMap(Q), lw = clamp(px / 190, 3, 7), wd = Math.abs(Q[1][0] - Q[0][0]), th = o.thick ?? 0;
  if (wd < 5) return form(dOf([Q[0], [Q[0][0] + 14, Q[1][1]], [Q[0][0] + 14, Q[2][1]], Q[3]]), M.doorD, { w: lw });
  let s = "";
  if (th) { const [a, b] = [Q[1], Q[2]], d = inn ? -th : th; s += form(cut([a, [a[0] + d, a[1] + 7], [b[0] + d, b[1] - 9], b], 3, 1.5), inn ? M.doorDD : M.doorD, { w: lw, inn: fill(cut([[a[0] + d, a[1]], [a[0] + d * 0.6, a[1]], [b[0] + d * 0.7, b[1]], [b[0] + d, b[1]]], 4, 2, 80), M.moonD, 0.25) }); }
  s += planks(f, px, { side: inn ? "in" : "out", det: wd < 120 ? 0.5 : 1 });
  if (inn) {
    if (o.warm !== 0) s += lightOn(dOf(Q), [[cut([f(0, 0.02), f(0.34, 0.12), f(0.62, 0.42), f(0.5, 0.74), f(0.3, 1), f(0, 1)], 31, 9, 70), mix(M.lampGL, M.doorL, 0.5), 0.5 * (o.warm ?? 1), OVERL], [cut([f(0, 0.1), f(0.13, 0.2), f(0.2, 0.55), f(0.1, 0.9), f(0, 0.95)], 32, 7, 70), mix(M.lampGL, M.doorL, 0.3), 0.5 * (o.warm ?? 1), OVERL]]);
    for (const v of [0.4, 0.575]) s += bolt((x, y) => f((o.bu ?? 0.63) + x / 420 * 0.6, v + y / 420 * 0.285), { w: lw * 0.6, k: px / 1500, seed: v * 10 });
  }
  return s + ink(dOf(Q), lw, 3, 2);
}
const pts = (o) => (n) => { if (!o[n]) throw new Error(`lb house: no point "${n}" (have ${Object.keys(o).join(", ")})`); return o[n]; };

// ---------------------------------------------------------------- the views
const VW = {
  RUN(t, o) {
    const v = V.RUN, D = v.door, G = GR, gold = o.gold ?? 1, W0 = v.wing, Q = [[D.x0 - 2, D.y0 - 4], [W0.x0, W0.y0], [W0.x0, W0.y1], [D.x0 - 2, D.y1 + 4]], cx = 262;
    let back = sky(1010, 4) + ground(1240, 7);
    // the yard at the left: dark brush, a fence
    back += fill(soft([[-80, 1290], [-70, 1130], [0, 1085], [60, 1110], [110, 1070], [190, 1100], [300, 1180], [300, 1290]]), M.grassDD) + fill(soft([[-80, 1330], [-60, 1210], [20, 1180], [90, 1215], [170, 1190], [300, 1270], [300, 1340]]), M.grassD) + [20, 104].map((x, i) => form(cut([[x, 1085 + i * 8], [x + 22, 1080 + i * 8], [x + 24, 1290], [x - 2, 1292]], i, 2, 50), M.postD, { w: 3.5 })).join("") + line("M-60,1130Q60,1142 270,1128M-60,1190Q70,1204 270,1190", M.postD, 4);
    back += wallFace(cx, 1140, 190, 1372, 3, { shade: 90, eave: 116, inn: crack(1010, 560, 330, 1.75, 4, 4) + crack(905, 330, 120, 1.1, 14, 3) + crack(330, 300, 150, 1.9, 9, 3) + bricks(1035, 1180, 78, 60, 5) + crack(950, 1130, 150, -1.2, 24, 3) });
    back += [300, 470, 640, 812, 985].map((x, i) => beamEnd(x, 218, 62, 56, i + 2, 22)).join("") + thatch(cx - 74, 1160, -70, 214, 8);
    back += clipTo(inner(G, D), room(G, t, o) + (o.inside ?? "")) + reveal(G, D);
    back += carpet(D.x0, D.x1, 1400, { a: gold });
    const mid = step(D.x0 - 60, D.x1 + 66, D.y1 - 2, 1388, 1428) + frame(D, 36, 5) + loops(D.x1 + 3, [832, 984], 0.62, 3) + fill(cut([[W0.x0 + 10, W0.y1 + 4], [D.x0, 1400], [D.x0 + 10, 1440], [W0.x0 + 40, 1470]], 5, 6), M.earthDD, 0.7) + wing(Q, 900, { thick: 17 });
    const front = pebbles([[905, 1500, 17], [70, 1560, 13], [600, 1880, 15]]) + tuft(1010, 1420, 100, 5, 11) + tuft(60, 1480, 60, 15, 8) + tuft(985, 1800, 80, 25, 9);
    const f = quadMap(Q);
    return { back, mid, front, light: "", pt: { beams: [520, pr(G, 0, G.yC + 0.12 * G.m, 0.95)[1]], bed6: pr(G, G.xL + G.L * 0.62, G.yF - 0.52 * G.m, BZ(6) + 0.3), sill: [640, 1378], lamp: pr(G, G.lx, G.yC + 0.3 * G.m, 2), bolt1: f(0.63, 0.4), bolt2: f(0.63, 0.575), edge: f(0.96, 0.46) } };
  },
  OVER(t, o) {
    const v = V.OVER, D = { ...v.door, y1: 2320 }, G = GO, gold = o.gold ?? 1, Q = [[D.x0 - 4, D.y0 - 8], [-290, -40], [-290, 2700], [D.x0 - 4, 2330]], f = quadMap(Q);
    let back = fill("M-60,-60H1140V1990H-60Z", M.wall) + wallFace(-80, 1180, -80, 2000, 3, { eave: 20, base: -200, w: 0, inn: crack(1052, 700, 420, 1.62, 4, 6) + crack(1020, 60, 200, 1.5, 14, 5) });
    back += clipTo(inner(G, D), room(G, t, o) + (o.inside ?? "")) + reveal(G, D);
    const mid = frame(D, 66, 8) + loops(D.x1 + 5, [1000, 1420], 1.25, 6) + wing(Q, 2100, { bu: 0.52 });
    return { back, mid, front: "", light: "", pt: { beams: [420, pr(G, 0, G.yC + 0.12 * G.m, 0.95)[1]], bed6: pr(G, G.xL + G.L * 0.62, G.yF - 0.52 * G.m, BZ(6) + 0.3), sill: [690, 2320], lamp: pr(G, G.lx, G.yC + 0.3 * G.m, 2), bolt1: f(0.52, 0.4), bolt2: f(0.52, 0.575), edge: [96, 1180] } };
  },
  BOLTS(t, o) {
    const B = V.BOLTS.bolts, sl = o.slide ?? [0, 0], f = quadMap([[1010, -240], [-250, -290], [-250, 2380], [1010, 2320]]);
    let back = fill("M-60,-60H1140V1990H-60Z", mix(M.rwall, M.rwallD, 0.4)) + fill(cut([[1010, -60], [1140, -60], [1140, 1990], [1030, 1990]], 4, 4), M.rwall) + planks(f, 2400, { side: "in", bars: [[0.13, 0.2], [0.79, 0.86]], det: 1.6, mud: 0 });
    back += lightOn(cut([[-60, -60], [1012, -60], [1012, 1990], [-60, 1990]], 1, 0), [[cut([[1020, -60], [760, 120], [600, 640], [560, 1130], [690, 1640], [900, 1990], [1020, 1990]], 33, 16, 110), mix(M.lampGL, M.doorL, 0.5), 0.55, OVERL], [cut([[1020, 300], [880, 520], [810, 1000], [880, 1420], [1020, 1660]], 34, 14, 90), mix(M.lampGL, M.doorL, 0.3), 0.45, OVERL], [cut([[-60, -60], [170, -60], [90, 700], [150, 1400], [60, 1990], [-60, 1990]], 35, 14, 110), M.doorDD, 0.45]]);
    back += form(cut([[1008, -60], [1036, -60], [1038, 1990], [1010, 1990]], 7, 2), M.doorDD, { w: 7 });
    back += B.map((b, i) => bolt((x, y) => [b.x - x * 1.08, b.y + y * 1.42], { slide: sl[i], seed: 3 + i * 7, w: 7, fine: 1 })).join("");
    return { back, mid: "", front: "", light: "", pt: { bolt1: [B[0].x - 8 - sl[0] * 95, B[0].y + 128], bolt2: [B[1].x - 8 - sl[1] * 95, B[1].y + 128] } };
  },
  SHUT(t, o) { return front("SHUT", t, o); },
  SIT(t, o) { return front("SIT", t, { shut: 1, line: 0, ...o }); },
  EAR(t, o) { return along("EAR", t, o); },
  WAIT(t, o) { return along("WAIT", t, { sun: 0.7, ...o }); },
  UNDER(t, o) {
    const v = V.UNDER, y1 = v.door.y1, g1 = v.gap.y1, glow = o.glow ?? 1, f = quadMap([[-420, -1480], [1500, -1480], [1500, y1], [-420, y1]]);
    let back = fill("M-60,1200H1140V1990H-60Z", E.vig) + fill(cut([[-60, 1392], [1140, 1388], [1140, 1460], [-60, 1460]], 2, 4, 60), mix(M.floorD, E.vig, 0.62)) + ((o.line ?? 0) > 0 ? fill("M-60,1330H1140V1450H-60Z", M.lampGL, 0.8 * o.line) : "") + ground(g1 - 6, 11, { n: 40 });
    back += fill(cut([[-60, g1 - 6], [1140, g1 - 8], [1140, g1 + 22], ...Array.from({ length: 12 }, (_, i) => [1080 - i * 104, g1 + 26 + 18 * hash(i * 3)]), [-60, g1 + 26]], 3, 4, 50), M.earthDD, 0.85) + fill(cut([[-60, g1 + 90], [320, g1 + 60], [760, g1 + 74], [1140, g1 + 50], [1140, 1800], [600, 1700], [-60, 1790]], 5, 14, 90), M.earthL, 0.55 * glow) + fill(cut([[80, g1 + 130], [520, g1 + 100], [960, g1 + 118], [860, g1 + 240], [300, g1 + 260]], 6, 12, 80), E.morn, 0.3 * glow);
    back += pebbles([[180, 1560, 26], [860, 1520, 18], [930, 1690, 34], [330, 1760, 20], [640, 1500, 12]]);
    let mid = fill("M-60,-60H1140V1300H-60Z", M.doorD) + planks(f, 2810, { edges: [0.04, 0.205, 0.365, 0.51, 0.655, 0.81, 0.97], v0: 0.49, bars: [[0.655, 0.725]], b0: -0.1, b1: 1.1, det: 1.6 });
    mid += form(cut([[-70, y1 - 26], [1150, y1 - 30], [1150, y1 + 2], [-70, y1 + 4]], 8, 5, 40), M.doorDD, { w: 7, inn: dabs([-60, y1 - 26, 1140, y1], 30, 6, [M.earthD, M.doorD, M.wood], 30, 6, 0.8) });
    mid += fill(cut([[-60, 700], [300, 560], [760, 420], [1140, 250], [1140, 1290], [-60, 1296]], 9, 14, 100), E.morn, 0.7 * glow, OVERL);
    return { back, mid, front: tuft(1010, 1500, 90, 6, 9) + tuft(40, 1880, 150, 16, 12), light: "", pt: { gap: [v.fingers.x, g1] } };
  },
  BARS(t, o) { return bars(t, o); },
};
// the door from outside, whole (SHUT, SIT)
function front(view, t, o) {
  const v = V[view], D = v.door, shut = clamp(o.shut ?? 1), jolt = o.jolt ?? 0, ln = o.line ?? 1, ys = v.sill, open = 1 - shut, big = view === "SIT", w = D.x1 - D.x0, yg = v.ground;
  const G = { vx: D.x0 + w * 0.67, vy: lerp(D.y0, D.y1, 0.42), xL: D.x0 - w * 0.58, xR: D.x1 + w * 0.42, yC: D.y0 - 84, yF: D.y1 + 8, D: 3, m: w / 0.98, L: w * 1.12, lx: D.x1 - 30, lw: 5 };
  let back = ground(yg - 24, 17) + wallFace(-80, 1160, 100, yg - 4, 6, { eave: 104, base: 110, inn: crack(D.x0 - 140, 520, 330, 1.35, 4, 4) + crack(D.x1 + 130, 900, 300, 1.8, 14, 4) + bricks(big ? 70 : 110, 1290, 92, 66, 8) + crack(D.x1 + 160, 330, 130, 1, 34, 3) });
  back += [40, 235, 430, 625, 820, 1010].map((x, i) => beamEnd(x, big ? 116 : 146, 62, 50, i + 2, (540 - x) * 0.05)).join("") + thatch(-90, 1170, -70, big ? 122 : 152, 18);
  const goldA = Math.max(open > 0.001 ? 1 : 0, 0);
  if (goldA) back += lamplit(() => clipTo(inner(G, D), room(G, t, o) + (o.inside ?? "")) + reveal(G, D)); else back += fill(dOf([[D.x0, D.y0], [D.x1, D.y0], [D.x1, D.y1 + 30], [D.x0, D.y1 + 30]]), E.vig);
  // the stone, the line of light under the door (and who walks through it)
  let mid = step(D.x0 - 74, D.x1 + 70, D.y1, ys + 20, yg + 12);
  if (goldA) { const Q = swing(D, open * 1.92, w * 3, G.vx, G.vy), fx = Math.min(D.x1 - 6, Math.max(D.x0, Q[1][0] < D.x0 ? D.x0 : Q[1][0])); if (fx < D.x1 - 8) mid += carpet(fx, D.x1, ys + 14, { a: clamp(open * 5) }); }
  if (ln > 0.004) {
    const y = D.y1 + 3, h = 21, a = clamp(ln * 1.4), sq = 0.35 + 0.65 * ln;
    mid += fill(cut([[D.x0 - 16, y + h], [D.x1 + 18, y + h], [D.x1 + 52, y + h + 60 * sq], [D.x0 - 46, y + h + 62 * sq]], 5, 5, 60), M.lampG, 0.55 * a) + fill(cut([[D.x0, y + h - 2], [D.x1, y + h - 2], [D.x1 + 16, y + h + 24 * sq], [D.x0 - 12, y + h + 25 * sq]], 6, 4, 50), M.lampGL, 0.5 * a);
    mid += fill(dOf([[D.x0, y - 4], [D.x1, y - 4], [D.x1, y + h], [D.x0, y + h]]), M.ironD) + fill(cut([[D.x0 + 2, y + h * (1 - sq) * 0.5], [D.x1 - 2, y + h * (1 - sq) * 0.5], [D.x1 - 1, y + h * (1 + sq) * 0.5], [D.x0 + 1, y + h * (1 + sq) * 0.5]], 7, 1.6, 60), M.lampGL, a) + fill(cut([[D.x0 + 30, y + h * 0.36], [D.x1 - 34, y + h * 0.34], [D.x1 - 30, y + h * 0.62], [D.x0 + 26, y + h * 0.64]], 8, 1.5, 60), M.glassL, a * ln);
    for (const [x, q] of o.feet ?? []) mid += fill(cut([[x - 48, y - 4], [x + 46, y - 4], [x + 50, y + h], [x + 74, y + h + 58 * sq], [x - 30, y + h + 60 * sq], [x - 50, y + h]], 9 + x, 3, 40), M.earthDD, 0.92 * q);
  } else mid += fill(dOf([[D.x0, D.y1 - 1], [D.x1, D.y1 - 1], [D.x1, D.y1 + 24], [D.x0, D.y1 + 24]]), M.ironD);
  mid += frame(D, 42, 5.5);
  const jx = jolt * 3.2, jy = -jolt * 1.4, Q = swing(D, open * 1.92, w * 3, G.vx, G.vy), pxH = D.y1 - D.y0;
  let wg = wing(Q, pxH, { thick: open > 0.01 ? 16 * clamp(open * 6) : 0, warm: clamp(open * 3) });
  const rg = shut > 0.999 ? ring(D.x0 + w * 0.885, lerp(D.y0, D.y1, 0.52), w / 500, jolt) : "", sunny = o.sun !== undefined;      // in the sun the ring comes after the pink light: iron stays iron, no red beside the ribbon
  if (rg) wg += sunny ? "" : rg;
  else if (Q[1][0] > D.x0 + 60) { const f = quadMap(Q), p = f(0.885, 0.52); wg += ring(p[0], p[1], w / 500 * clamp((Q[1][0] - D.x0) / w, 0.3, 1)); }
  if (shut > 0.999) wg = fill(dOf([[D.x0, D.y0], [D.x1, D.y0], [D.x1, D.y0 + 24], [D.x0, D.y0 + 18]]), M.doorDD, 0) + wg + fill(cut([[D.x0, D.y0], [D.x1, D.y0], [D.x1, D.y0 + 30], [D.x0 + 26, D.y0 + 26], [D.x0 + 18, D.y1], [D.x0, D.y1]], 12, 3, 90), M.doorDD, 0.6);
  if (o.onDoor) wg += `<g${MULT}>${clipTo(dOf(Q), o.onDoor)}</g>`;
  if (o.sun !== undefined) { const u = clamp(o.sun), y = lerp(D.y1, D.y0 - 60, u); wg += lightOn(dOf(Q), [[cut([[D.x0 - 20, y + 70], [D.x0 + w * 0.3, y + 20], [D.x0 + w * 0.66, y + 34], [D.x1 + 20, y - 40], [D.x1 + 20, D.y1 + 20], [D.x0 - 20, D.y1 + 20]], 41, 9, 70), E.morn, 0.75 * clamp(u * 5), OVERL], [cut([[D.x0 + w * 0.2, y + 190], [D.x1 + 20, y + 60], [D.x1 + 20, D.y1 + 20], [D.x0 + w * 0.1, D.y1 + 20]], 42, 9, 70), E.morn, 0.45 * clamp(u * 5 - 0.6), OVERL]]) + rg; }
  mid += jolt ? `<g transform="translate(${r1(jx)} ${r1(jy)})">${wg}</g>` : wg;
  if (jolt) for (let i = 0; i < 12; i++) { const x = lerp(D.x0, D.x1, hash(i * 3.1)); mid += line(`M${r1(x)},${r1(D.y0 + 6 + (1 - jolt) * 60 * hash(i))}l${r1(jt(i, 6))},${r1(14 + 16 * hash(i * 7))}`, M.wallL, 3, jolt * 0.8); }
  let fr = pebbles([[120, yg + 110, 18], [930, yg + 190, 22], [560, 1880, 15]]) + tuft(70, yg + 30, 90, 5, 11) + tuft(1000, yg + 26, 110, 35, 12);
  if (o.sun !== undefined) back += lightOn("M-60,200H1140V1990H-60Z", [[cut([[-60, 1990], [1140, 1990], [1140, lerp(1500, 420, o.sun)], [700, lerp(1560, 760, o.sun)], [-60, lerp(1620, 1010, o.sun)]], 43, 16, 100), E.morn, 0.4, OVERL]]);
  const du = o.dust ?? 0; if (du > 0 && du < 1) for (let i = 0; i < 22; i++) { const x = lerp(D.x0 - 30, D.x1 + 40, hash(i * 2.3)), h = 26 + 90 * hash(i * 5), y = ys + 14 - h * Math.sin(Math.PI * Math.min(1, du * (0.8 + 0.5 * hash(i)))), r = (5 + 10 * hash(i * 7)) * (0.6 + du); fr += fill(soft(Array.from({ length: 6 }, (_, j) => [x + jt(i, 60) * du + Math.cos(j * 1.047) * r * (1 + jt(i + j, 0.25)), y + Math.sin(j * 1.047) * r * 0.75])), i % 3 ? M.earthL : M.earth, 0.75 * (1 - du)); }
  return { back, mid, front: fr, light: "", pt: { ring: [D.x0 + w * 0.885, lerp(D.y0, D.y1, 0.52) + 30], sill: [540, ys + 6], lineL: [D.x0, D.y1 + 13], lineR: [D.x1, D.y1 + 13], fistL: [D.x0 + w * 0.2, D.y0 + pxH * 0.5], fistR: [D.x0 + w * 0.42, D.y0 + pxH * 0.47], shoulder: [D.x0 + w * 0.78, D.y0 + pxH * 0.5] } };
}
// along the wood, close (EAR, WAIT): the door stands at the right and runs away from us to the left
function along(view, t, o) {
  const x0 = V[view].wood.x0, wait = view === "WAIT", f = quadMap(wait ? [[x0 + 74, -330], [1700, -1500], [1560, 2700], [x0 - 26, 2150]] : [[x0 + 6, -420], [1520, -1300], [1520, 3100], [x0 - 10, 2350]]);
  const yh = wait ? 1330 : 1240; let back = sky(yh, wait ? 9 : 14) + ground(yh + 40, 13, { n: 34 });
  if (!wait) back += fill(soft([[-90, 1300], [-60, 1060], [80, 980], [240, 1030], [380, 1000], [560, 1080], [760, 1290], [760, 1340]]), M.grassDD) + fill(soft([[-90, 1360], [0, 1190], [190, 1170], [420, 1220], [760, 1330]]), M.grassD, 0.9);
  else back += fill(soft([[-90, 700], [60, 660], [260, 690], [480, 650], [700, 690], [700, 724], [420, 716], [180, 738], [-90, 730]]), M.cloud, 0.75) + fill(soft([[-90, 900], [140, 872], [380, 902], [380, 924], [60, 932]]), M.cloud, 0.6) + [130, 350].map((x, i) => palm(x, yh + 12, 200 + i * 60, i, t)).join("");
  // the frame's post at the far side, then the planks, growing toward us
  back += form(cut([[x0 - 62, -60], [x0 + (wait ? 64 : 4), -60], [x0 - (wait ? 14 : 6), 1990], [x0 - (wait ? 104 : 70), 1990]], 6, 3, 110), M.doorD, { w: 7, seed: 4, inn: fill(cut([[x0 - 70, -60], [x0 - 34, -60], [x0 - 70, 1990], [x0 - 110, 1990]], 7, 4, 90), M.door) + dabs([x0 - 100, 0, x0 + 40, 1920], 16, 7, [M.doorDD, M.doorL], 12, 7, 0.6) });
  back += planks(f, 2500, { edges: [0, 0.1, 0.215, 0.345, 0.5, 0.67, 0.86, 1], bars: [], det: 1.9, mud: 0, seed: wait ? 70 : 0 });
  if (o.sun !== undefined) back += lightOn(dOf([f(0, 0), f(1, 0), f(1, 1), f(0, 1)]), [[cut([[x0 - 60, lerp(1700, 500, o.sun)], [1140, lerp(1500, 120, o.sun)], [1140, 1990], [x0 - 60, 1990]], 44, 14, 90), E.morn, 0.75, OVERL], [cut([[x0 + 60, lerp(1800, 860, o.sun)], [1140, lerp(1600, 480, o.sun)], [1140, 1990], [x0 + 40, 1990]], 45, 14, 90), E.morn, 0.4, OVERL]]);
  else back += clipTo(dOf([f(0, 0), f(1, 0), f(1, 1), f(0, 1)]), fill(cut([[x0 - 40, -60], [820, -60], [760, 700], [830, 1300], [780, 1990], [x0 - 40, 1990]], 46, 16, 110), M.doorDD, 0.42));
  return { back, mid: "", front: "", light: "", pt: { wood: [x0 + 30, V[view].heads.nico.y] } };
}
export const palm = (x, y, h, i, t = 0) => { const sw = Math.sin(t * 0.8 + i) * 5, tx = x + h * 0.08 + sw; let s = fill(LB.taper([[x, y], [x + h * 0.02, y - h * 0.5], [tx, y - h]], h * 0.05, h * 0.035, 0, 3), M.palm); for (let j = 0; j < 9; j++) { const a = -Math.PI * (0.02 + 0.96 * j / 8) , L = h * (0.3 + 0.08 * hash(i + j)); s += fill(LB.taper([[tx, y - h], [tx + Math.cos(a) * L * 0.6, y - h + Math.sin(a) * L * 0.6], [tx + Math.cos(a) * L + sw, y - h + Math.sin(a) * L * 0.6 + L * 0.35]], h * 0.03, 1, h * 0.05, j), j % 2 ? M.palm : M.palmD); } return s; };
function bars(t, o) {
  const w = V.BARS.window, { x0, x1, y0, y1 } = w, lamp = o.lamp ?? 1, hm = V.BARS.heads.mateo, fl = 1 + 0.02 * Math.sin(t * 6.3) + 0.015 * Math.sin(t * 10.1), ix0 = x0 + 46, ix1 = x1 - 46, iy0 = y0 + 40, iy1 = y1 - 58;
  // the room: end of the row, seen from the window: heads of the beds at the right
  let r = fill("M100,500H1000V1500H100Z", mix(M.rwall, M.rwallD, 0.25 + 0.5 * (1 - lamp))) + fill(cut([[180, 560], [900, 560], [900, 640], [180, 668]], 2, 3), M.beamD) + fill(cut([[180, 650], [900, 636], [900, 680], [180, 700]], 4, 3, 60), M.beam);
  r += fill(cut(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283, q = 1 + jt(i + 8, 0.07); return [560 + Math.cos(a) * 330 * q * fl, 860 + Math.sin(a) * 260 * q * fl]; }), 5, 5, 60), M.rwallL, 0.7 * lamp) + fill(cut(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283, q = 1 + jt(i + 28, 0.08); return [592 + Math.cos(a) * 170 * q * fl, 800 + Math.sin(a) * 140 * q * fl]; }), 6, 4, 60), M.lampGL, 0.55 * lamp);
  for (let i = 0; i < 4; i++) {      // the row runs away from us: beds 2..5, heads to the wall at the right
    const n = 2 + i, q = [0.5, 0.6, 0.73, 0.88][i], y = [968, 1002, 1048, 1108][i], xr = lerp(700, 838, (q - 0.4) / 0.6), xl = xr - 560 * q, h = 74 * q, B = M["b" + n], Bd = M["b" + n + "d"];
    r += line(`M${r1(xr)},${r1(y - 150 * q)}V${y + 90}M${r1(xr - 66 * q)},${r1(y - 170 * q)}V${y}M${r1(xr)},${r1(y - 150 * q)}Q${r1(xr - 30 * q)},${r1(y - 186 * q)} ${r1(xr - 66 * q)},${r1(y - 170 * q)}M${r1(xr - 34 * q)},${r1(y - 170 * q)}V${y}`, M.bedI, 9 * q) + line(`M${r1(xl - 6)},${r1(y - 70 * q)}V${y + 90}`, M.bedI, 9 * q);
    r += form(cut([[xl + 40 * q, y - 26 * q], [xr - 8, y - 26 * q], [xr, y + h], [xl, y + h]], i, 2), M.sheet, { w: 3.5 }) + form(soft([[xr - 150 * q, y], [xr - 130 * q, y - 44 * q], [xr - 60 * q, y - 54 * q], [xr - 10 * q, y - 34 * q], [xr - 6 * q, y + 8 * q], [xr - 80 * q, y + 14 * q]]), M.pillow, { w: 3.5 });
    r += form(soft([[xl - 6 * q, y - 14 * q], [xl + 60 * q, y - 34 * q], [xr - 260 * q, y - 38 * q], [xr - 176 * q, y - 26 * q], [xr - 168 * q, y + 20 * q], [xr - 172 * q, y + h + 8], [xl - 4 * q, y + h + 10]], true, 0.35), B, { w: 3.8, inn: fill(cut([[xl - 20, y + 6], [xr, y + 4], [xr, y + 140], [xl - 20, y + 140]], i, 2), Bd, 0.85) + [0.12, 0.3, 0.42, 0.66, 0.8].map((u, j) => fill(cut([[lerp(xl, xr - 170 * q, u) + 14, y - 60], [lerp(xl, xr - 170 * q, u) + (j % 2 ? 36 : 28) * q + 14, y - 60], [lerp(xl, xr - 170 * q, u) + (j % 2 ? 24 : 16) * q, y + 140], [lerp(xl, xr - 170 * q, u), y + 140]], j, 1.5), M.stripe, 0.75)).join("") });
  }
  r += fill(cut([[180, 1176], [900, 1170], [900, 1500], [180, 1500]], 9, 3), M.floorD);
  // the oil lamp on the wall shelf
  const lx = 590, ly = 800; r += form(cut([[lx - 62, ly + 58], [lx + 62, ly + 56], [lx + 60, ly + 72], [lx - 60, ly + 74]], 4, 1.5), M.beam, { w: 3.5 }) + form(soft([[lx - 22, ly + 58], [lx - 30, ly + 36], [lx - 12, ly + 24], [lx + 12, ly + 24], [lx + 30, ly + 36], [lx + 22, ly + 58]]), M.brass, { w: 4 }) + form(soft([[lx - 14, ly + 24], [lx - 23, ly - 8], [lx - 11, ly - 34], [lx - 9, ly - 66], [lx + 9, ly - 66], [lx + 11, ly - 34], [lx + 23, ly - 8], [lx + 14, ly + 24]]), M.glass, { w: 3.5, inn: fill(soft([[lx - 8, ly + 18], [lx - 9, ly], [lx + 1, ly - 30 * fl], [lx + 9, ly], [lx + 8, ly + 18]]), M.glassL) });
  // the sixth bed: iron head end at the right, pillow, Mateo (o.mateo), sheet edge and blanket over him
  const by = hm.y + 74, B = M.b6, Bd = M.b6d;
  r += line(`M838,${by - 214}V1440M700,${by - 236}Q770,${by - 262} 838,${by - 214}M700,${by - 236}V${by}`, M.bedI, 15) + line(`M735,${by - 240}V${by}M770,${by - 242}V${by}M804,${by - 234}V${by}`, M.bedI, 6) + line(`M833,${by - 206}V1400`, M.bedIL, 4);
  r += form(cut([[190, by + 40], [860, by + 24], [860, by + 110], [190, by + 120]], 5, 3), M.sheet, { w: 5, inn: fill(cut([[190, by + 86], [860, by + 70], [860, by + 130], [190, by + 130]], 6, 4), M.sheetD) });
  r += form(soft([[640, by + 6], [672, by - 60], [742, by - 84], [812, by - 70], [840, by - 10], [822, by + 44], [728, by + 52], [656, by + 44]]), M.pillow, { w: 5, inn: fill(soft([[640, by + 20], [730, by + 26], [830, by - 4], [860, by + 60], [640, by + 70]]), M.pillowD) }) + (o.mateo ?? "");
  let st = fill(cut([[170, by + 74], [720, by + 66], [720, by + 300], [170, by + 300]], 7, 5, 60), Bd); [0.08, 0.17, 0.33, 0.42, 0.58, 0.67, 0.83].forEach((u, i) => { const x = lerp(200, 690, u), q = i % 2 ? 10 : 20; st += fill(soft([[x + 20, by - 60], [x + 20 + q, by - 60], [x + 4 + q, by + 66], [x + q, by + 300], [x, by + 300], [x + 4, by + 66]]), i % 3 === 2 ? M.b3 : M.stripe, 0.8); });
  r += form(soft([[160, by - 14], [300, by - 34], [440, by - 42], [560, by - 26], [648, by - 4], [690, by + 26], [702, by + 80], [694, by + 250], [420, by + 262], [160, by + 254]]), B, { w: 5, inn: st });
  const back = clipTo(dOf([[x0 - 4, y0 - 4], [x1 + 4, y0 - 4], [x1 + 4, y1 + 4], [x0 - 4, y1 + 4]]), r);
  // mid: the thick wall round it, the reveal, the bars, their shadow
  const hole = `M${x0},${y0}H${x1}V${y1}H${x0}Z`;
  let wl = LB.patches([-60, 0, 1140, 1900], [M.wallL, M.wallD, M.wallL], 5, 7, 0.1) + dabs([-60, 100, 1140, 1900], 60, 6, [M.wallL, M.wallD, M.wallL], 50, 8, 0.32) + fill(cut([[-60, -60], [1140, -60], [1140, 300], [700, 330], [380, 300], [-60, 340]], 4, 9, 80), M.wallD, 0.85) + crack(x1 + 60, y0 - 40, 360, 1.3, 4, 5) + crack(x0 - 30, y1 + 40, 300, 1.9, 14, 5) + bricks(120, 1690, 120, 84, 8);
  wl += fill(cut([[x0 - 60, y1 + 96], [x1 + 60, y1 + 96], [x1 + 200, 1990], [x0 - 220, 1990]], 9, 10, 90), M.lampG, 0.3 * lamp);
  let mid = `<path d="M-60,-60H1140V1990H-60Z${hole}" fill="${M.wall}" fill-rule="evenodd"/>`; { const id = uid("w"); mid += `<clipPath id="${id}"><path clip-rule="evenodd" d="M-60,-60H1140V1990H-60Z${hole}"/></clipPath><g clip-path="url(#${id})">${wl}</g>`; }
  mid += form(cut([[x0, y0], [ix0, iy0], [ix0, iy1], [x0, y1]], 1, 2), M.wallL, { w: 5, inn: fill(cut([[x0 + 24, y0], [ix0, y0], [ix0, y1], [x0 + 18, y1]], 2, 4, 70), M.lampGL, 0.6 * lamp) }) + form(cut([[x1, y0], [ix1, iy0], [ix1, iy1], [x1, y1]], 3, 2), M.wallD, { w: 5, inn: fill(cut([[x1 - 22, y0], [ix1, y0], [ix1, y1], [x1 - 16, y1]], 4, 4, 70), M.lampGL, 0.45 * lamp) }) + form(cut([[x0, y0], [x1, y0], [ix1, iy0], [ix0, iy0]], 5, 2), M.wallDD, { w: 5 }) + form(cut([[ix0, iy1], [ix1, iy1], [x1, y1], [x0, y1]], 6, 2), M.wallL, { w: 5, inn: fill(cut([[ix0, iy1 - 4], [ix1, iy1 - 4], [x1 - 14, y1], [x0 + 14, y1]], 7, 3), M.lampGL, 0.65 * lamp) });
  const xs = [324, 499, 664, 822], sh = (x) => x + (x - lx) * 0.16;
  for (const x of xs) mid += fill(cut([[x - 9, iy1], [x + 9, iy1], [sh(x) + 12, y1], [sh(x) - 12, y1]], x, 1.5), M.wallDD, 0.8 * lamp) + fill(cut([[sh(x) - 14 + (x - lx) * 0.1, y1 + 100], [sh(x) + 14 + (x - lx) * 0.1, y1 + 100], [sh(x) + 24 + (x - lx) * 0.46, 1990], [sh(x) - 24 + (x - lx) * 0.46, 1990]], x + 1, 4, 90), M.wallDD, 0.34 * lamp);
  const rod = (x, y0, y1, k) => form(cut([[x - 11, y0], [x + 11, y0], [x + 10.5, y1], [x - 10.5, y1]], x, 1.4, 90), M.iron, { w: 4.5, seed: k, inn: fill(cut([[x - 12, y0], [x - 4, y0], [x - 5, y1], [x - 12, y1]], k, 1.5, 80), M.ironL, 0.7) + fill(cut([[x + 4, y0], [x + 12, y0], [x + 12, y1], [x + 5, y1]], k + 3, 1.5, 80), M.lampG, 0.45 * lamp) });
  mid += xs.map((x, i) => rod(x, iy0 - 18, iy1 + 30, i)).join("");
  for (const y of [768, 1304]) mid += form(cut([[ix0 - 18, y - 11], [ix1 + 18, y - 12], [ix1 + 18, y + 11], [ix0 - 18, y + 12]], y, 1.6, 90), M.iron, { w: 4.5, inn: fill(cut([[ix0 - 18, y - 13], [ix1 + 18, y - 13], [ix1 + 18, y - 4], [ix0 - 18, y - 5]], y + 1, 1.5), M.ironL, 0.6) }) + xs.map((x) => nail([x, y], 8)).join("");
  mid += form(cut([[x0 - 34, y1 - 4], [x1 + 36, y1 - 6], [x1 + 44, y1 + 34], [x0 - 42, y1 + 36]], 8, 3, 70), M.stone, { w: 6, inn: fill(cut([[x0, y1 - 6], [x1, y1 - 6], [x1 + 14, y1 + 34], [x0 - 14, y1 + 34]], 9, 3), M.lampGL, 0.5 * lamp) + dabs([x0 - 40, y1, x1 + 40, y1 + 34], 14, 3, [M.stoneD], 40, 5, 0.7) }) + form(cut([[x0 - 42, y1 + 34], [x1 + 44, y1 + 32], [x1 + 36, y1 + 92], [x0 - 34, y1 + 94]], 10, 3, 70), M.stoneD, { w: 6 });
  mid += form(cut([[x0 - 60, y0 - 62], [x1 + 62, y0 - 66], [x1 + 58, y0 + 2], [x0 - 56, y0 + 4]], 11, 3, 80), M.beam, { w: 6, inn: fill(cut([[x0 - 60, y0 - 22], [x1 + 60, y0 - 16], [x1 + 60, y0 + 6], [x0 - 60, y0 + 6]], 12, 3, 60), M.beamD) + dabs([x0 - 40, y0 - 56, x1, y0 - 24], 12, 5, [M.beamD], 90, 4, 0.9) });
  mid += thatch(-90, 1170, -70, 210, 28, 1.2);
  return { back, mid, front: "", light: "", pt: { bed: [420, by - 30], pillow: [hm.x, by - 40], lamp: [lx, ly] } };
}
export const VIEWS = Object.keys(VW);
export function house(view, t = 0, o = {}) {
  const f = VW[view]; if (!f) throw new Error(`lb house: no view "${view}" (have ${VIEWS.join(", ")})`);
  const r = f(t, o); return { back: LB.compact(r.back, { id: uid("h") }), mid: LB.compact(r.mid, { id: uid("h") }), front: r.front && LB.compact(r.front, { id: uid("h") }), light: r.light, at: pts(r.pt) };
}
