// Don't take the cross (Santa Compana): THE PROPS: the cross, the chalk, the wax and the house and field things (A5, 23 Dec 2026). Truth: key-I1-A-v2 (wood, wax), key-I5-v1 (old cross), DESIGN.md Props.
// ============================== USAGE ==============================
//   import * as PR from "./legend-sc-props.mjs";      SC.resetIds() and SC.mood() first. Every prop returns { svg, at }; screen px, ang deg clockwise. light 1 | -1 = from the right | left.
//   cross({ x, y (CENTRE of its height = the plan's anchor), h (px), ang (lean), near 0..1 (held straight at us as in frame 0: head bigger, foot smaller), wax 0..1 (old drops on the arms, key-I1), earth 0..1 (clods + 3 worms, they move with t), worn 0..1 (sixty years of hands: round, shiny), light, t, w (line) })
//        plain wood, never a figure. at { grip (where a fist sits: .28 h below the centre), top, foot, cross (the crossing), armL, armR, beam (half width of the beam at the grip, px), on(a, b) -> a point in cross units (a across, b along; -.5 head .. .5 foot) }.   A fist that fits: k = crossK(h) (sc-hands), ang 90 deg to the lean.
//   chalk({ x, y (CENTRE), k (px per hh), ang (0 = lies, tip right), dust 0..1, len })      thumb-long stump, ALWAYS this shape: one end broken, the tip rubbed slant.  at { tip, end }.   .27 k long
//   waxDrop({ x, y, r (half width, px), land 0..1 (0 = it touches, .25 it spreads, 1 set), scratched 0..1 (breaks off in flakes), light, sq + ang (seen turned on a sleeve) })      on screen it is ~2 r wide and 2.7 r high with its runs
//   waxFall({ x, y, r, v 0..1 (stretch) })      the drop in the air      ·      waxHang({ x, y (the burning tip), to: [x, y], r, u 0..1 })      2: a soft run with a bead (0-.35), then it falls to `to` (1 = gone: waxDrop / cuff land takes over)
//   bowl({ x, y (CENTRE OF THE RIM), r (half width of the rim), soup 0..1, swell 0..1 (a face goes in: the soup rises over the rim), rings 0..1, drips 0..1, who "boy" | "girl", t })      -> { back, front, svg, at: { soup, rimF } }: back -> the face -> front (the near wall and rim hide the chin)
//   spoon({ x, y (HANDLE where the hand holds it), w (length), ang (0 = the bowl to the right), soup 0..1 })  at { bowl }  ·  shovel({ x, y (middle of the BLADE), len, ang (0 = blade down), earth 0..1 })  at { grip1 (near the blade), grip2, end }
//   sack({ x, y (bottom centre), w })  at { neck }  ·  stick({ from (his hand), to (ground), w })  ·  bowlTower({ x, y (bottom centre), n (whole or part), r, t })  at { top }  ·  flourBoard({ c, rx, ry (the ring), ring 0..1 (drawn), prints [[x, y, r]], board true })  at { on(deg) }
//   clods({ at: [[x, y, r]], seed })   worm({ x, y, l, ang, t, w })      loose earth, a worm
// Pure functions of their arguments.
import * as SC from "./legend-sc-look.mjs";
import { rel, poly, sample, tube, f1, stroke, form, weave, wavy, ss } from "./folklore/cast/sc-hands.mjs";
const { M, E, clamp, lerp, mix, hash } = SC, D = Math.PI / 180;
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], cut = (P) => P.map((p) => [p[0], p[1], 1]);
const frame = (x, y, s, ang = 0) => { const c = Math.cos(ang * D), v = Math.sin(ang * D); return ([a, b, z]) => { const p = a * s, q = b * s, r = [x + p * c - q * v, y + p * v + q * c]; if (z) r.push(z); return r; }; };
const fl = (d, col, op = 1) => `<path d="${d}" fill="${col}"${op < 1 ? ` opacity="${op.toFixed(2)}"` : ""}/>`, ln = (d, w, col = E.ink, op = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op.toFixed(2)}"` : ""}/>`;
const blob = (x, y, rx, ry, N, seed, a = 0.3, ph = 0) => Array.from({ length: N }, (_, i) => { const z = i / N * 6.283 + ph, v = 1 - a / 2 + a * hash(seed + i * 3.7); return [x + Math.cos(z) * rx * v, y + Math.sin(z) * ry * v]; });

// ---------- earth, worms
export function clods({ at, seed = 1, w = 5, lit = 1 }) {
  return { svg: at.map(([x, y, r], i) => { const P = blob(x, y, r * 1.12, r * 0.88, 7, seed + i * 11, 0.42), z = Math.min(w, r * 0.28); if (r < 13) return `<path d="${rel(P)}" fill="${M.earth}" stroke="${E.ink}" stroke-width="${f1(z * 1.8)}" stroke-linejoin="round"/>` + fl(rel(blob(x + r * 0.15 * lit, y - r * 0.35, r * 0.4, r * 0.22, 5, seed + i, 0.4)), M.earthL); return form(rel(P.map((p, j) => j % 2 ? [...p, 1] : p)), M.earth, mix(M.earth, E.ink, 0.42), z, { mv: [r * 0.14 * lit, -r * 0.24], inside: r > 9 ? fl(rel(blob(x + r * 0.2 * lit, y - r * 0.42, r * 0.42, r * 0.2, 6, seed + i, 0.5)), M.earthL) + (r > 16 ? fl(rel(blob(x - r * 0.4, y + r * 0.1, r * 0.14, r * 0.12, 5, i + 3)), M.earthL) : "") : "" }); }).join("") };
}
export function worm({ x, y, l = 60, ang = 0, t = 0, w = 8, seed = 0 }) {
  const T = frame(x, y, l, ang), pull = 1 + 0.14 * Math.sin(t * 3.1 + seed), P = Array.from({ length: 6 }, (_, i) => { const u = i / 5; return T([(u - 0.5) * pull, 0.17 * Math.sin(u * 6.2 + t * 2.3 + seed) * (0.5 + 0.5 * Math.sin(u * 3.14))]); }), C = sample(P, 3), hw = (u) => w * (0.62 + 0.38 * Math.sin(3.14 * clamp(0.1 + u * 0.8)));
  const id = SC.uid("w"), d = rel(tube(C, hw, { root: true })); let s = ln(d, w * 0.62) + fl(d, M.worm) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">` + stroke(P.map((p) => [p[0] + w * 0.1, p[1] + w * 0.62]), w * 0.9, { col: mix(M.worm, E.ink, 0.32), a: 0, b: 0 }) + stroke(P.slice(1, 4).map((p) => [p[0], p[1] - w * 0.4]), w * 0.3, { col: M.waxL, a: 0.4, b: 0.4, op: 0.8 });
  for (const i of [7, 8]) { const a = C[i], b = C[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1; s += stroke([[a[0] - dy / q * w, a[1] + dx / q * w], [a[0] + dy / q * w, a[1] - dx / q * w]], w * 0.34, { col: mix(M.worm, E.ink, 0.35), a: 0, b: 0 }); }
  return { svg: s + "</g>" };
}

// ---------- the wax: milky, thick, set in layers, with runs that end in a bead: a candle's drop, not milk and not an egg
export function waxDrop(o) {
  const { x, y, r } = o, land = clamp(o.land ?? 1), sc = clamp(o.scratched ?? 0), lt = o.light ?? 1, hit = ss(0, 0.22, land), set = ss(0.25, 1, land), z = r * lerp(0.62, 1, hit) * (1 + 0.16 * Math.sin(3.14 * clamp(land / 0.5)) * (land < 0.5 ? 1 : 0)), sq = o.sq ?? 1, a0 = (o.ang ?? 0) * D, w = Math.max(2.2, r * 0.095);
  const T = ([a, b]) => { const c = Math.cos(a0), v = Math.sin(a0), p = (a * c + b * v), q = (-a * v + b * c) * sq; return [x + (p * c - q * v) * z, y + (p * v + q * c) * z]; };
  const N = 12, crown = 0.2 * Math.sin(3.14 * clamp(land / 0.4)) * (land < 0.4 ? 1 : 0), R = Array.from({ length: N }, (_, i) => { const a = i / N * 6.283, v = 0.93 + 0.13 * hash(i * 3.3 + 2) - 0.05 * (i % 2) + crown * (i % 2 ? 1 : -0.6); return [Math.cos(a) * v, Math.sin(a) * v * (Math.sin(a) < 0 ? 0.62 : 0.72) + 0.02]; });
  // three runs of different length, each with a thick round end
  const run = (X0, len, h) => { const L = len * set; return tube(sample([[X0, 0.35], [X0 + 0.03, 0.7 + L * 0.5], [X0 - 0.01, 0.78 + L]], 4), (u) => h * (u < 0.55 ? 1.1 - 0.5 * u : lerp(0.82, 1.24, (u - 0.55) / 0.45))); };
  const parts = [R, run(0.24, 0.9, 0.19), run(-0.3, 0.06, 0.24), run(-0.72, 0.3, 0.13)], ccw = (P) => { let s = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; }); return s < 0 ? P.slice().reverse() : P; }, dOf = (f) => parts.map((P) => rel(ccw(P).map(f))).join("");
  const id = SC.uid("x"), use = `<use href="#${id}"/>`, sh = [r * 0.1 * lt, -r * 0.13], edge = mix(M.waxD, M.wax, 0.2), dark = mix(M.waxD, M.crossD, 0.32);
  let s = "", inside = `<use href="#${id}" fill="${edge}"/><use href="#${id}" x="${f1(sh[0])}" y="${f1(sh[1])}" fill="${M.wax}"/>`;
  inside += fl(rel(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283, v = 0.62 + 0.08 * hash(i * 4.1 + 7); return T([Math.cos(a) * v + 0.06 * lt, Math.sin(a) * v * 0.46 - 0.17]); })), mix(M.wax, M.waxL, 0.7));      // the thick middle
  // an older layer under the new one: its hard edge crosses the drop off centre
  inside += stroke([[-0.98, 0.1], [-0.55, 0.36], [-0.02, 0.33], [0.4, 0.52], [0.95, 0.24]].map(T), w * 0.85, { col: dark, a: 0.2, b: 0.35, op: 0.85 }) + stroke([[-0.86, 0.02], [-0.5, 0.25], [0, 0.22], [0.38, 0.4]].map(T), w * 0.7, { col: M.waxL, a: 0.3, b: 0.4 });
  inside += stroke([[0.2, 0.75], [0.21, 0.95 + 0.52 * set]].map(T), w * 0.8, { col: M.waxL, a: 0.3, b: 0.3 });
  const gl = 0.55 * lt; inside += fl(rel([[gl - 0.4, -0.38], [gl - 0.05, -0.42], [gl + 0.17, -0.26], [gl + 0.16, -0.15], [gl - 0.04, -0.29], [gl - 0.36, -0.29]].map(T)), M.waxL) + fl(rel(blob(0, 0, 0.055, 0.055, 6, 2, 0.1).map(([a, b]) => T([a + gl + 0.2, b - 0.1]))), M.waxL);
  s += `<defs><path id="${id}" d="${dOf(T)}"/></defs>`;
  const whole = `<g fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 1.9)}" stroke-linejoin="round">${use}<use href="#${id}" y="${f1(w * 0.5)}"/></g><clipPath id="${id}c">${use}</clipPath><g clip-path="url(#${id}c)">${inside}</g>`, cast = `<use href="#${id}" x="${f1(-r * 0.1 * lt)}" y="${f1(r * 0.17)}" fill="${E.ink}" opacity=".3"/>`;
  const spat = [[1.22, 0.42, 0.1], [-1.16, -0.52, 0.075], [1.06, 0.84, 0.06]].map(([a, b, q], i) => { const u = ss(0.1, 0.35, land), P = rel(blob(...T([lerp(0.6, a, u), lerp(0, b, u)]), q * r * u + 0.1, q * r * 0.85 * u + 0.1, 6, i * 5, 0.25)); return u > 0.05 ? ln(P, w * 1.5) + fl(P, M.wax) : ""; }).join("");
  if (sc <= 0) s += cast + spat + whole;
  else {      // the nail lifts it off from the right: a jagged edge runs through, flakes jump, a pale stain stays in the cloth
    s += `<use href="#${id}" fill="${M.waxD}" opacity=".32"/>`; const cx = lerp(1.25, -1.35, sc), J = Array.from({ length: 8 }, (_, i) => [cx + (i % 2 ? 0.13 : -0.1) + 0.1 * hash(i * 9.1), -1.3 + i * 0.52]);
    if (sc < 0.97) s += `<clipPath id="${id}j"><path d="${poly([T([-2, -1.4]), ...J.map(T), T([-2, 2.6])])}"/></clipPath><g clip-path="url(#${id}j)">${cast}${whole}${ln(poly(J.map(T), false), w * 2.6)}${ln(poly(J.map(([a, b]) => T([a - 0.1, b])), false), w * 1.5, M.waxL)}</g>`;
    for (let i = 0; i < 9; i++) { const b = (i + 0.5) / 9, u = (sc - b * 0.82) / 0.42; if (u <= 0 || u >= 1) continue; const q = T([1.1 - b * 2.1, -0.4 + 1.1 * hash(i * 5.7)]), v = r * (0.16 + 0.16 * hash(i * 2.9)), px = q[0] + (hash(i * 7.7) - 0.15) * r * 2.6 * u, py = q[1] - r * 1.7 * u + r * 5.4 * u * u, P = cut(blob(px, py, v * 1.25, v * 0.8, 5, i * 13, 0.5, u * 5 + i)); s += `<path d="${poly(P)}" fill="${i % 2 ? M.wax : M.waxL}" stroke="${E.ink}" stroke-width="${f1(w * 0.95)}" stroke-linejoin="round"/>`; }
  }
  return { svg: s, at: { c: [x, y] } };
}
// the drop that comes off a burning bone (2): u 0-.35 a soft run creeps from the tip and hangs in a bead, .35-1 the bead lets go and falls to `to`. No ink round it: milk-white wax with a soft shade side, so it never looks like a cartoon tear
export function waxHang({ x, y, to, r = 26, u = 0 }) {
  const g = ss(0, 0.33, u), f = clamp((u - 0.35) / 0.65), edge = mix(M.waxD, E.flameEdge, 0.18), len = r * 2.3 * g, off = f > 0 ? 1 - ss(0, 0.12, f) : 1, run = (L, b) => rel([[x - r * 0.42, y - r * 0.5], [x + r * 0.42, y - r * 0.5], [x + r * 0.26, y + L * 0.45], [x + r * b, y + L], [x, y + L + r * b * 1.15], [x - r * b, y + L], [x - r * 0.24, y + L * 0.45]]), two = (d, dx) => `<path d="${d}" fill="${edge}" stroke="${mix(edge, E.ink, 0.45)}" stroke-width="${f1(Math.max(2, r * 0.1))}"/><path d="${d}" fill="${M.wax}" transform="translate(${f1(-dx)} ${f1(-dx * 0.8)})" clip-path="none" opacity=".92"/>`;
  let s = two(run(len * lerp(0.5, 1, off), 0.24 + 0.4 * g * off), r * 0.07); if (f <= 0) return { svg: s + fl(rel(blob(x - r * 0.2, y + len, r * 0.14, r * 0.2, 6, 2)), M.waxL), at: { drop: [x, y + len] } };
  if (f < 1) { const q = [lerp(x, to[0], f), lerp(y + len, to[1], f * f)], e = 1 + 0.5 * f, d = rel([[q[0], q[1] - r * 1.05 * e], [q[0] + r * 0.5, q[1] - r * 0.4], [q[0] + r * 0.62, q[1] + r * 0.2], [q[0], q[1] + r * 0.72], [q[0] - r * 0.62, q[1] + r * 0.2], [q[0] - r * 0.5, q[1] - r * 0.4]]); s += two(d, r * 0.07) + fl(rel(blob(q[0] - r * 0.22, q[1] - r * 0.02, r * 0.13, r * 0.2, 6, 2)), M.waxL); return { svg: s, at: { drop: q } }; }
  return { svg: s, at: { drop: to } };
}
export function waxFall({ x, y, r, v = 0.6 }) {
  const e = 1 + v * 0.9, P = [[0, -1.5 * e, 1], [0.2, -0.8 * e], [0.66, -0.05], [0.72, 0.42], [0.4, 0.86], [0, 0.96], [-0.42, 0.84], [-0.72, 0.4], [-0.62, -0.08], [-0.18, -0.8 * e]].map(([a, b, z]) => z ? [x + a * r, y + b * r, 1] : [x + a * r, y + b * r]);
  return { svg: form(rel(P), M.wax, mix(M.waxD, M.wax, 0.15), Math.max(2.5, r * 0.11), { mv: [r * 0.12, -r * 0.14], inside: stroke([[x + 0.3 * r, y - 0.3 * r], [x + 0.42 * r, y + 0.1 * r], [x + 0.34 * r, y + 0.42 * r]], r * 0.2, { col: M.waxL, a: 0.3, b: 0.3 }) }) };
}

// ---------- THE CROSS. Units: 1 = its height, 0,0 = its middle. Two hand-hewn chestnut beams, the arm lies in front, rope at the crossing, one nail.
const HB = 0.058, CY = -0.17, AX = 0.31, AH = 0.053;      // half width of the post, height of the arm, half length of the arm, half thickness
export function cross(o) {
  const { x, y, h } = o, near = clamp(o.near ?? 0), worn = clamp(o.worn ?? 0), ea = clamp(o.earth ?? 0), wax = clamp(o.wax ?? 0), lt = o.light ?? 1, t = o.t ?? 0, w = o.w ?? clamp(h * 0.0125, 2.4, 8.5), c = Math.cos((o.ang ?? 0) * D), v = Math.sin((o.ang ?? 0) * D), big = h > 330;
  const per = (b) => 1 + near * (-0.62 * b), T = ([a, b, z]) => { const p = a * per(b) * h, q = (b * (1 - 0.1 * near) - near * 0.28 * b * b * (b < 0 ? 1 : 0.35)) * h, r = [x + p * c - q * v, y + p * v + q * c]; if (z) r.push(z); return r; };
  const dep = 0.03 * (1 + near * 0.9) * h, eb = [dep * 0.95 * lt, -dep * 0.62], f = mix(M.cross, M.crossL, 0.1 * worn), s0 = M.crossD, lit = M.crossL, rnd = lerp(0.006, 0.024, worn), grain = mix(M.crossD, M.cross, 0.25);
  // a hewn beam: an uneven edge, corners cut (new) or round (worn)
  const beam = (x0, y0, x1, y1, seed) => { const P = [], am = lerp(0.0042, 0.0022, worn), side = (ax, ay, bx, by, n, s) => { const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L; P.push([ax + ux * rnd, ay + uy * rnd]); for (let i = 1; i < n; i++) { const u = i / n, e = (hash(s + i * 4.3) - 0.5) * 2 * am; P.push([lerp(ax, bx, u) - uy * e, lerp(ay, by, u) + ux * e]); } P.push([bx - ux * rnd, by - uy * rnd]); };
    const lng = y1 - y0 > x1 - x0; side(x0, y0, x1, y0, lng ? 1 : 6, seed); side(x1, y0, x1, y1, lng ? 8 : 1, seed + 20); side(x1, y1, x0, y1, lng ? 1 : 6, seed + 40); side(x0, y1, x0, y0, lng ? 8 : 1, seed + 60); return P; };
  const draw = (P, seed, inner) => {      // back plate shifted by the depth, the joining sides, then the front
    const S = P.map(T), Bk = S.map((p) => [p[0] + eb[0], p[1] + eb[1]]), id = SC.uid("b"), dF = rel(S), n = S.length; let sides = "", all = dF + rel(Bk);
    for (let i = 0; i < n; i++) { const a = S[i], b = S[(i + 1) % n], nx = b[1] - a[1], ny = -(b[0] - a[0]), q = poly([a, b, [b[0] + eb[0], b[1] + eb[1]], [a[0] + eb[0], a[1] + eb[1]]]); if (nx * eb[0] + ny * eb[1] <= 0) continue; all += q; sides += `<path d="${q}" fill="${ny < -Math.abs(nx) * 0.4 ? mix(M.cross, M.crossL, 0.62) : s0}"/>`; }
    return `<path d="${all}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/>${fl(rel(Bk), s0)}<g stroke-width="1.2">${sides.replace(/fill="(#\w+)"/g, 'fill="$1" stroke="$1"')}</g><clipPath id="${id}"><path d="${dF}"/></clipPath>${fl(dF, f)}<g clip-path="url(#${id})">${inner}</g>${ln(dF, w * 0.62)}`;
  };
  const G = (pts, z, col = grain, op = 1) => stroke(pts.map(T), w * z, { col, a: 0.35, b: 0.45, op });
  const chip = (a, b, r, turn = 0) => { const q = (u, z) => { const k = u * 1.0472 * 2 + turn; return T([a + Math.cos(k) * r * z, b + Math.sin(k) * r * 1.5 * z]); }; return `<path d="${poly([q(0, 1), q(1, 1), q(2, 0.8)])}" fill="${s0}"/><path d="${poly([q(0, 1), q(0.5, 0.42), q(1, 1)])}" fill="${lit}"/>`; };
  const hb = HB, L = -lt;      // L = the shadow side
  // the post
  let ps = `<path d="${rel([[hb * 0.42 * L, -0.55], [hb * 0.5 * L, -0.3], [hb * 0.36 * L, 0], [hb * 0.52 * L, 0.3], [hb * 0.42 * L, 0.55], [hb * 1.6 * L, 0.55], [hb * 1.6 * L, -0.55]].map(T))}" fill="${mix(s0, M.cross, 0.35)}"/>`;
  ps += G([[-0.02, -0.49], [-0.026, -0.36], [-0.016, -0.25]], 0.55) + G([[0.022, -0.47], [0.018, -0.4], [0.024, -0.3]], 0.45) + G([[-0.03, 0.0], [-0.02, 0.17], [-0.032, 0.42]], 0.6) + G([[0.012, -0.05], [0.022, 0.12], [0.01, 0.27]], 0.5) + (big ? G([[0.034, 0.1], [0.03, 0.27], [0.036, 0.46]], 0.42) + G([[-0.004, 0.24], [-0.012, 0.36], [-0.002, 0.49]], 0.5) + G([[0.004, 0.12], [-0.004, 0.16], [0.003, 0.2]], 0.5, lit) + G([[0.002, -0.44], [0.0, -0.39]], 0.45, lit) : "");
  if (big) ps += G([[-0.012, 0.1], [0.004, 0.075], [0.014, 0.1], [0.002, 0.13], [-0.012, 0.1]], 0.5) + G([[-0.002, 0.095], [0.004, 0.105]], 0.8, s0);      // a knot
  ps += G([[hb * 0.86 * lt, -0.46], [hb * 0.84 * lt, -0.3]], 0.8, lit) + G([[hb * 0.86 * lt, -0.08], [hb * 0.84 * lt, 0.12], [hb * 0.88 * lt, 0.44]], 0.8 + worn * 0.7, lit);
  if (worn < 0.75) ps += [[hb * 0.98, 0.05, 0.02, 2.2], [-hb, 0.2, 0.024, -0.9], [hb, 0.36, 0.018, 2], [-hb, -0.4, 0.018, -1], [-hb, 0.44, 0.02, -0.8]].slice(0, big ? 5 : 3).map((q) => chip(...q)).join("");
  if (worn > 0.05) ps += `<path d="${rel([[-0.03, 0.17], [0.02, 0.15], [0.034, 0.28], [0.022, 0.42], [-0.028, 0.4], [-0.036, 0.28]].map(T))}" fill="${lit}" opacity="${f1(0.55 * worn * 10) / 10}"/>` + G([[0.016 * lt, 0.17], [0.024 * lt, 0.28], [0.014 * lt, 0.38]], 1.5 * worn, mix(lit, M.waxL, 0.45));      // where the hands held it
  // the arm
  const ay = CY; let as = `<path d="${rel([[-0.4, ay + 0.024], [-0.15, ay + 0.03], [0.1, ay + 0.022], [0.4, ay + 0.03], [0.4, ay + 0.1], [-0.4, ay + 0.1]].map(T))}" fill="${mix(s0, M.cross, 0.35)}"/>`;
  as += G([[-0.3, ay - 0.02], [-0.2, ay - 0.012], [-0.09, ay - 0.02]], 0.55) + G([[-0.27, ay + 0.014], [-0.17, ay + 0.02], [-0.1, ay + 0.012]], 0.5) + G([[0.09, ay - 0.012], [0.19, ay - 0.022], [0.3, ay - 0.014]], 0.55) + G([[0.12, ay + 0.016], [0.22, ay + 0.01], [0.29, ay + 0.02]], 0.5) + G([[-0.29, ay - AH * 0.82], [-0.12, ay - AH * 0.8]], 0.8 + worn * 0.5, lit) + G([[0.1, ay - AH * 0.8], [0.29, ay - AH * 0.83]], 0.8 + worn * 0.5, lit);
  if (worn < 0.75) as += chip(-0.21, ay - AH, 0.02, 0.6) + chip(0.23, ay + AH, 0.021, 3.6) + (big ? chip(0.14, ay - AH, 0.014, 0.7) + chip(-0.13, ay + AH, 0.016, 3.7) : "");
  let s = draw(beam(-hb, -0.5, hb, 0.5, 3), 3, ps);
  s += fl(rel([[-hb * 1.05, ay + AH], [hb * 1.05, ay + AH], [hb * 1.0, ay + AH + 0.035], [-hb, ay + AH + 0.028]].map(T)), E.ink, 0.35) + draw(beam(-AX, ay - AH, AX, ay + AH, 77), 77, as);
  // rope: two times crosswise round the crossing, a knot with a short end
  const rp = (a, b, th, i) => { const A = T(a), B = T(b), dx = B[0] - A[0], dy = B[1] - A[1], q = Math.hypot(dx, dy) || 1, r = th * h * per(CY), mid = [(A[0] + B[0]) / 2 - dy / q * r * 0.4, (A[1] + B[1]) / 2 + dx / q * r * 0.4], C = sample([A, mid, B], 4), d = rel(tube(C, () => r)), m = Math.round(q / (r * 1.5)); let z = ln(d, w * 1.5) + fl(d, i % 2 ? M.rope : mix(M.rope, M.ropeD, 0.35)); let tk = ""; for (let j = 1; j < m; j++) { const p = l2(A, B, j / m), ex = dx / q * r, ey = dy / q * r; tk += `M${f1(p[0] - ex * 0.5 + ey * 0.8)} ${f1(p[1] - ey * 0.5 - ex * 0.8)}Q${f1(p[0] + ex * 0.25)} ${f1(p[1] + ey * 0.25)} ${f1(p[0] + ex * 0.5 - ey * 0.8)} ${f1(p[1] + ey * 0.5 + ex * 0.8)}`; } z += ln(tk, Math.max(1.4, w * 0.36), M.ropeD); return z; };
  const rx = hb + 0.004, ry = AH + 0.006, th = 0.0105; s += rp([-rx - 0.012, ay + ry - 0.008], [rx - 0.012, ay - ry - 0.004], th, 0) + rp([-rx + 0.012, ay + ry + 0.006], [rx + 0.014, ay - ry + 0.01], th, 1) + rp([-rx - 0.012, ay - ry + 0.008], [rx - 0.012, ay + ry + 0.002], th, 0) + rp([-rx + 0.012, ay - ry - 0.004], [rx + 0.014, ay + ry - 0.01], th, 1);
  if (big) { const e = T([rx - 0.01, ay + ry + 0.006]), g = h * per(CY); s += stroke([e, [e[0] + 0.012 * g, e[1] + 0.03 * g], [e[0] + 0.002 * g, e[1] + 0.06 * g]], w * 2.4, { a: 0.02, b: 0.1 }) + stroke([e, [e[0] + 0.012 * g, e[1] + 0.03 * g], [e[0] + 0.002 * g, e[1] + 0.056 * g]], w * 1.2, { col: M.rope, a: 0.02, b: 0.1 }); }
  // the nail
  { const p = T([0.0, ay + AH + 0.03 + 0.012]), r = Math.max(2.6, 0.0115 * h * per(ay)); s += fl(poly([[p[0] - r, p[1] - r * 0.7], [p[0] + r * 0.8, p[1] - r], [p[0] + r, p[1] + r * 0.7], [p[0] - r * 0.7, p[1] + r]]), M.iron ?? E.ink).replace("/>", ` stroke="${E.ink}" stroke-width="${f1(w * 0.8)}" stroke-linejoin="round"/>`) + (big ? stroke([[p[0] - r * 0.5, p[1] - r * 0.35], [p[0] + r * 0.4, p[1] - r * 0.5]], w * 0.5, { col: M.linenL, a: 0, b: 0.3 }) : ""); }
  // old wax: thick cakes on the arms that ran over the front
  if (wax > 0) for (const [a, sz, lens, sd] of [[-0.13, 1, [0.075, 0.16, 0.05], 3], [0.165, 0.92, [0.06, 0.045, 0.13], 9]]) {
    const z = sz * wax, e = ay - AH, W2 = 0.075 * z, top = [[a - W2, e + 0.004], [a - W2 * 0.7, e - 0.022 * z], [a - W2 * 0.1, e - 0.03 * z], [a + W2 * 0.6, e - 0.02 * z], [a + W2, e + 0.002]], U = [];
    lens.forEach((l, i) => { const cx = a + W2 * (0.64 - 0.64 * i), hwd = W2 * (0.2 + 0.05 * hash(sd + i)); U.push([cx + hwd, e + 0.018], [cx + hwd * 0.8, e + l * z * 0.7], [cx + hwd * 1.02, e + l * z * 0.92], [cx, e + l * z * 1.06], [cx - hwd * 1.02, e + l * z * 0.92], [cx - hwd * 0.8, e + l * z * 0.7], [cx - hwd, e + 0.018]); if (i < 2) U.push([cx - W2 * 0.32, e + 0.02 + 0.012 * z]); });
    const S = [...top, ...U].map(T).map((p) => [p[0] + eb[0] * 0.3, p[1] + eb[1] * 0.3]), rr = 0.012 * h; s += fl(rel(S.map((p) => [p[0] - rr * 0.8 * lt, p[1] + rr * 0.9])), E.ink, 0.4) + form(rel(S), M.wax, mix(M.waxD, M.wax, 0.15), w * 0.85, { mv: [rr * 0.45 * lt, -rr * 0.5], inside: G([[a - W2 * 0.6, e + 0.012], [a, e + 0.02], [a + W2 * 0.7, e + 0.008]], 0.55, M.waxD) + G([[a - W2 * 0.4, e - 0.012 * z], [a + W2 * 0.3, e - 0.014 * z]], 0.9, M.waxL) + G([[a + W2 * (lt > 0 ? -0.55 : -0.72), e + 0.03], [a + W2 * (lt > 0 ? -0.55 : -0.72), e + lens[2] * 0.75]], 0.6, M.waxL) });
  }
  // earth of the field
  if (ea > 0) { const K = [[-0.045, -0.36, 0.034], [0.03, -0.44, 0.026], [-0.25, ay - 0.03, 0.04], [-0.29, ay + 0.035, 0.028], [0.2, ay + 0.03, 0.036], [0.27, ay - 0.035, 0.03], [0.11, ay - 0.045, 0.024], [0.045, 0.02, 0.036], [-0.05, 0.11, 0.032], [0.03, 0.24, 0.026], [-0.045, 0.34, 0.038], [0.03, 0.42, 0.044], [-0.02, 0.475, 0.036], [-0.1, ay + 0.05, 0.026]].filter((_, i) => hash(i * 7.3) < ea * 1.15);
    s += clods({ at: K.map(([a, b, r]) => [...T([a, b]), r * h * per(b)]), seed: 5, w: w * 0.8, lit: lt }).svg + clods({ at: K.map(([a, b, r], i) => [...T([a + 0.04 * (i % 2 ? 1 : -1), b + r * 1.1]), r * h * 0.26]), seed: 31, w: w * 0.6, lit: lt }).svg;
    if (ea > 0.35 && big) [[-0.17, ay - 0.045, 12, 0], [0.05, 0.13, 70, 2.2], [0.145, ay + 0.055, -24, 4.1]].forEach(([a, b, an, sd]) => { const p = T([a, b]); s += worm({ x: p[0], y: p[1], l: 0.105 * h, ang: an + (o.ang ?? 0), t, w: 0.0125 * h, seed: sd }).svg; }); }
  return { svg: s, at: { grip: T([0, 0.28]), top: T([0, -0.5]), foot: T([0, 0.5]), cross: T([0, ay]), armL: T([-AX, ay]), armR: T([AX, ay]), beam: HB * per(0.28) * h, on: (a, b) => T([a, b]) } };
}

// ---------- the chalk
export function chalk(o) {
  const k = o.k ?? 300, l = o.len ?? 0.27, T = frame(o.x, o.y, k, o.ang ?? 0), h = 0.036, w = Math.max(2.2, k * 0.011), P = [[-l / 2 + 0.008, -h * 0.9, 1], [l * 0.1, -h], [l * 0.4, -h * 0.92], [l / 2, -h * 0.1], [l / 2 - 0.012, h * 0.55], [l * 0.36, h * 0.95], [-l * 0.1, h], [-l / 2, h * 0.86, 1], [-l / 2 + 0.018, h * 0.3, 1], [-l / 2 - 0.006, -h * 0.2, 1]].map(T);
  let s = ""; if ((o.dust ?? 0) > 0) for (let i = 0; i < 14; i++) { const p = T([(hash(i * 3.3) - 0.5) * l * 1.7, h * 1.15 + 0.03 * hash(i * 5.9)]), r = k * (0.004 + 0.007 * hash(i * 2.7)) * o.dust; s += fl(rel(blob(p[0], p[1], r * 1.6, r, 5, i)), M.chalk, 0.9); }
  s += form(rel(P), M.chalk, M.chalkD, w, { mv: [0, -k * h * 0.55], inside: fl(rel([[l * 0.38, -h], [l * 0.5, -h * 0.1], [l * 0.36, h]].map(T)), M.chalkD, 0.7) + stroke([[-l * 0.36, -h * 0.35], [-l * 0.05, -h * 0.45], [l * 0.2, -h * 0.3]].map(T), w * 0.45, { col: M.chalkD, a: 0.4, b: 0.4 }) + fl(rel(blob(...T([-l * 0.2, h * 0.2]), k * 0.007, k * 0.006, 5, 4)), M.chalkD) });
  return { svg: s, at: { tip: T([l / 2, 0]), end: T([-l / 2, 0]) } };
}

// ---------- the bowls. y = middle of the rim; the rim is an ellipse .3 high: we look down into it
const RY = 0.29;
export function bowl(o) {
  const { x, y, r } = o, t = o.t ?? 0, so = clamp(o.soup ?? 0.8), sw = clamp(o.swell ?? 0), rg = clamp(o.rings ?? 0), dr = clamp(o.drips ?? 0), girl = o.who === "girl", w = clamp(r * 0.034, 2.6, 10), hB = (o.h ?? 0.62) * r, f = girl ? mix(M.clayL, M.clay, 0.45) : M.clay, s0 = girl ? mix(M.clayD, M.clay, 0.35) : M.clayD, th = 0.075;
  const el = (q, dy = 0, a0 = 0, a1 = 6.283, N = 20, am = 0.008, sd = 1) => Array.from({ length: N + (a1 - a0 > 6 ? 0 : 1) }, (_, i) => { const a = lerp(a0, a1, i / N), v = q * (1 + am * (hash(sd + i * 3.1) - 0.5) * 2); return [x + Math.cos(a) * r * v, y + dy + Math.sin(a) * r * RY * v]; });
  const sy = lerp(0.2, 0.045, so) * r - sw * 0.05 * r, sq = lerp(0.72, 0.9, so) + 0.03 * sw, soup = el(sq, sy, 0, 6.283, 20, 0.01 + 0.03 * sw * (1 - rg), 7);
  let back = form(rel(el(1)), f, s0, w, { mv: [0, 0] }) + ln(rel(el(1 - th, r * 0.012)), w * 0.55, s0), id = SC.uid("o"); back += `<clipPath id="${id}"><path d="${rel(el(1 - th, r * 0.012))}"/></clipPath><g clip-path="url(#${id})">${fl(rel(el(1, 0)), mix(s0, E.ink, 0.35))}`;
  if (so > 0.03) { back += fl(rel(soup), M.soup) + ln(rel(soup), w * 0.8, mix(M.soup, E.ink, 0.62)) + stroke(el(sq * 0.93, sy, 3.5, 5.6, 10), w * 1.1, { col: M.soupL, a: 0.3, b: 0.4 }) + [[-0.42, 0.06, 0.05], [0.3, -0.08, 0.07], [0.05, 0.13, 0.04], [-0.12, -0.12, 0.05], [0.52, 0.06, 0.035]].map(([a, b, z], i) => { const px = x + a * r + Math.sin(t * 0.9 + i) * r * 0.012, py = y + sy + b * r; return i % 2 ? fl(rel(blob(px, py, z * r, z * r * 0.42, 7, i * 5, 0.3)), i === 1 ? M.onion : M.leafLit) + ln(rel(blob(px, py, z * r, z * r * 0.42, 7, i * 5, 0.3)), w * 0.4) : ln(rel(blob(px, py, z * r * 0.9, z * r * 0.4, 8, i, 0.1)), w * 0.5, M.soupL); }).join("");
    if (rg > 0) for (const q of [0.34, 0.56, 0.78]) { const v = q + 0.18 * ((rg * 2) % 1); if (v < sq) back += ln(rel(el(v, sy, 0, 6.283, 18, 0.02, 3)), w * 0.6, M.soupL, 1 - v * 0.7); } }
  back += "</g>";
  // the near wall: from the rim's middle down; the front half of the rim lies on top
  const fr = el(1, 0, 0, 3.1416, 12), foot = [[x - r * 0.9, y + hB * 0.36], [x - r * 0.62, y + hB * 0.82], [x - r * 0.42, y + hB * 1.02], [x, y + hB * 1.09], [x + r * 0.42, y + hB * 1.02], [x + r * 0.62, y + hB * 0.82], [x + r * 0.9, y + hB * 0.36]], wall = rel([...fr.map((p, i) => i === 0 || i === 12 ? [...p, 1] : p), ...foot]);
  const band = (dy, h2) => [...el(0.97, dy, 0.02, 3.12, 10, 0.006, 5), ...el(0.93, dy + h2, 0.02, 3.12, 10, 0.006, 9).reverse()], sg = 0.05 * r;
  let ins = fl(rel([[x - r * 1.1, y], [x - r * 0.5, y + hB * 0.3], [x - r * 0.1, y + hB * 0.75], [x + r * 0.6, y + hB * 0.86], [x + r * 1.2, y + hB * 0.6], [x + r * 1.1, y + hB * 1.4], [x - r * 1.2, y + hB * 1.4]]), s0);
  ins += girl ? Array.from({ length: 7 }, (_, i) => { const a = 0.35 + i * 0.41, p = [x + Math.cos(a) * r * 0.93, y + Math.sin(a) * r * RY + hB * 0.36]; return stroke([[p[0] - sg, p[1] - sg], [p[0] + sg, p[1] + sg]], w * 0.9, { col: M.linenC, a: 0, b: 0 }) + stroke([[p[0] + sg, p[1] - sg], [p[0] - sg, p[1] + sg]], w * 0.9, { col: M.linenC, a: 0, b: 0 }); }).join("") : fl(rel(band(hB * 0.27, hB * 0.13)), M.linenC, 0.9) + ln(rel(el(0.95, hB * 0.5, 0.05, 3.1, 10, 0.01, 4), false), w * 0.5, M.linenC, 0.7);
  ins += stroke([[x + r * 0.62, y + hB * 0.42], [x + r * 0.55, y + hB * 0.62], [x + r * 0.4, y + hB * 0.78]], w * 1.2, { col: M.clayL, a: 0.3, b: 0.5 }) + ln(poly([[x - r * 0.3, y + r * RY * 0.95], [x - r * 0.27, y + hB * 0.62], [x - r * 0.33, y + hB * 0.72]], false), w * 0.5, mix(s0, E.ink, 0.4));
  let front = form(wall, f, s0, w, { mv: [0, 0], inside: ins }), lip = [...el(1, 0, 0, 3.1416, 12), ...el(1 - th, r * 0.012, 0, 3.1416, 12).reverse()];
  front += `<path d="${rel(lip.map((p, i) => [0, 12, 13, 25].includes(i) ? [...p, 1] : p))}" fill="${mix(f, M.clayL, 0.55)}" stroke="${E.ink}" stroke-width="${f1(w * 0.7)}" stroke-linejoin="round"/>` + stroke(el(1 - th * 0.45, r * 0.006, 0.5, 1.5, 8), w * 0.6, { col: M.clayL, a: 0.3, b: 0.4 });
  // the soup rises over the near rim and runs down the wall
  if (sw > 0.02 || dr > 0.02) { const top = el(lerp(0.9, 1.0, sw), sy * (1 - sw) - 0.02 * r * sw, 0.12, 3.02, 14, 0.02, 11), run = Math.max(sw * 0.8, dr), dn = []; for (let i = 14; i >= 0; i--) { const a = lerp(0.12, 3.02, i / 14), L = i % 3 === 1 ? hB * (0.2 + 0.62 * hash(i * 4.7)) * run : 0.035 * r * sw; dn.push([x + Math.cos(a) * r * 1.0, y + Math.sin(a) * r * RY + L + 0.012 * r]); }
    if (sw > 0.02) { const d = rel([...top, ...dn]); front += `<g opacity="${Math.min(1, sw * 5).toFixed(2)}">` + form(d, M.soup, mix(M.soup, E.ink, 0.3), w * 0.7, { mv: [0, -r * 0.02], inside: stroke(top.slice(2, 8).map((p) => [p[0], p[1] + r * 0.03]), w * 0.9, { col: M.soupL, a: 0.3, b: 0.4 }) }) + "</g>"; }
    else for (const [a, l] of [[0.9, 0.5], [1.9, 0.75], [2.5, 0.35]]) { const p = [x + Math.cos(a) * r, y + Math.sin(a) * r * RY], L = hB * l * dr, P = [[p[0], p[1] - r * 0.01], [p[0] + 1, p[1] + L * 0.5], [p[0], p[1] + L]], C = sample(P, 4), hw = (u) => r * lerp(0.02, 0.03, u); front += ln(rel(tube(C, hw)), w * 0.8) + fl(rel(tube(C, hw)), M.soup); } }
  return { back, front, svg: back + front, at: { soup: [x, y + sy], rimF: [x, y + r * RY], foot: [x, y + hB * 1.08] } };
}
export function bowlTower(o) {
  const { x, y, r } = o, n = o.n ?? 6, st = 0.27 * r, t = o.t ?? 0; let s = "", top = y; for (let i = 0; i < Math.ceil(n); i++) { const u = clamp(n - i), wob = Math.sin(t * 2.6 + 0.5) * i * i * 0.0025 * r, dx = (hash(i * 3.9 + 1) - 0.5) * 0.16 * r + wob, yy = y - 0.62 * r * 1.08 - i * st - (1 - u) * r * 0.8, b = bowl({ x: x + dx, y: yy, r: r * (0.98 - 0.05 * hash(i * 5.1)), soup: i === Math.ceil(n) - 1 ? 0.12 : 0, who: i % 3 === 1 ? "girl" : "boy", t }); s += b.svg; top = yy - 0.29 * r; } return { svg: s, at: { top: [x, top] } };
}

// ---------- spoon, shovel, sack, stick
export function spoon(o) {
  const l = o.w, T = frame(o.x, o.y, l, o.ang ?? 0), w = Math.max(2.4, l * 0.017), d = rel([[-0.3, -0.024], [-0.32, 0], [-0.3, 0.026], [0.1, 0.02], [0.42, 0.018], [0.48, 0.07], [0.58, 0.105], [0.7, 0.06], [0.73, 0], [0.7, -0.05], [0.58, -0.085], [0.48, -0.05], [0.42, -0.012], [0.1, -0.016]].map(T));
  let s = form(d, M.wood, M.woodD, w, { mv: [0, -l * 0.014], inside: fl(rel([[0.48, 0], [0.54, -0.055], [0.64, -0.045], [0.69, 0.002], [0.62, 0.03], [0.53, 0.03]].map(T)), M.woodD) + ((o.soup ?? 0) > 0.1 ? fl(rel([[0.49, 0], [0.55, -0.045], [0.63, -0.04], [0.68, 0.0], [0.61, 0.018], [0.53, 0.018]].map(T)), M.soup) + stroke([[0.54, -0.026], [0.6, -0.034], [0.64, -0.02]].map(T), w * 0.8, { col: M.soupL }) : "") + stroke([[-0.24, -0.008], [0, -0.004], [0.3, -0.004]].map(T), w * 0.5, { col: M.woodLit }) });
  return { svg: s, at: { bowl: T([0.6, 0]) } };
}
export function shovel(o) {
  const l = o.len, T = frame(o.x, o.y, l, o.ang ?? 0), w = clamp(l * 0.0105, 2.6, 8), ea = clamp(o.earth ?? 0), H = tube(sample([[0, -0.1], [0.006, -0.45], [-0.002, -0.84]].map(T), 5), (u) => l * (0.017 + 0.003 * Math.sin(u * 9)), { tip: false });
  let s = form(rel(H), M.wood, M.woodD, w, { mv: [l * 0.005, -l * 0.005], inside: stroke([[0.003, -0.2], [0.008, -0.45], [0.0, -0.7]].map(T), w * 0.5, { col: M.woodD }) });
  s += form(rel([[-0.075, -0.865], [0, -0.855], [0.078, -0.868], [0.082, -0.835], [0.03, -0.815], [-0.032, -0.813], [-0.08, -0.832]].map(T)), M.wood, M.woodD, w, { mv: [0, -l * 0.007] });
  const B = [[-0.1, -0.11, 1], [-0.03, -0.115], [-0.022, -0.19, 1], [0.022, -0.19, 1], [0.03, -0.115], [0.1, -0.11, 1], [0.105, 0.02], [0.07, 0.11], [0, 0.155], [-0.072, 0.108], [-0.106, 0.02]]; const ir = mix(M.iron, M.stoneLit, 0.25);
  s += form(rel(B.map(T)), ir, mix(M.iron, E.ink, 0.35), w, { mv: [l * 0.008, -l * 0.008], inside: stroke([[0, -0.11], [0.002, -0.02], [0, 0.06]].map(T), w * 0.8, { col: mix(M.iron, E.ink, 0.5) }) + stroke([[-0.084, -0.08], [-0.088, 0.02], [-0.055, 0.1]].map(T), w * 0.7, { col: M.linenL, op: 0.7 }) + stroke([[0.03, 0.02], [0.06, 0.05]].map(T), w * 0.5, { col: M.stoneLit }) + (ea ? fl(rel([[-0.2, lerp(0.16, 0.03, ea)], [-0.05, lerp(0.17, 0.0, ea)], [0.05, lerp(0.17, 0.05, ea)], [0.2, lerp(0.16, 0.01, ea)], [0.2, 0.3], [-0.2, 0.3]].map(T)), M.earth) : "") });
  if (ea > 0.3) s += clods({ at: [[-0.05, 0.05, 0.03], [0.03, 0.075, 0.034], [0.07, 0.03, 0.02]].map(([a, b, r]) => [...T([a, b]), r * l * ea]), seed: 8, w: w * 0.8 }).svg;
  return { svg: s, at: { grip1: T([0, -0.36]), grip2: T([0, -0.72]), end: T([0, -0.85]), tip: T([0, 0.155]) } };
}
export function sack(o) {
  const { x, y, w: W0 } = o, T = frame(x, y, W0, o.ang ?? 0), w = clamp(W0 * 0.026, 2.6, 8), c = mix(M.rope, M.apronD, 0.45), cs = mix(M.ropeD, M.apronD, 0.2), wv = weave(M.ropeD, W0 * 0.045, 0.45, 20);
  const s = form(rel([[-0.1, -1.0], [-0.17, -1.16, 1], [-0.05, -1.1], [0.03, -1.19, 1], [0.1, -1.1], [0.18, -1.13, 1], [0.1, -0.98], [0.3, -0.84], [0.48, -0.5], [0.5, -0.14], [0.4, 0, 1], [0.1, 0.012], [-0.38, 0, 1], [-0.5, -0.16], [-0.46, -0.52], [-0.3, -0.84]].map(T)), c, cs, w, { mv: [W0 * 0.07, -W0 * 0.05], inside: `<rect x="${f1(x - W0)}" y="${f1(y - W0 * 1.4)}" width="${f1(W0 * 2)}" height="${f1(W0 * 1.6)}" fill="${wv.fill}"/>` + [[[-0.05, -0.94], [-0.2, -0.76], [-0.28, -0.5]], [[0.02, -0.94], [0.04, -0.74], [-0.02, -0.56]], [[0.07, -0.94], [0.2, -0.78], [0.26, -0.6]], [[-0.42, -0.1], [-0.2, -0.16], [-0.05, -0.08]]].map((L) => stroke(L.map(T), w * 0.8, { col: mix(cs, E.ink, 0.4), a: 0.1, b: 0.7 })).join("") + `<path d="${rel(cut([[0.08, -0.46], [0.32, -0.5], [0.34, -0.22], [0.1, -0.2]].map(T)))}" fill="${M.vest}" stroke="${M.vestD}" stroke-width="${f1(w * 0.6)}"/>` + [[0.08, -0.38], [0.09, -0.28], [0.16, -0.475], [0.25, -0.49], [0.33, -0.4], [0.34, -0.3], [0.17, -0.205], [0.27, -0.215]].map(([a, b], i) => stroke([T(i < 2 || (i > 3 && i < 6) ? [a - 0.03, b] : [a, b - 0.03]), T(i < 2 || (i > 3 && i < 6) ? [a + 0.03, b] : [a, b + 0.03])], w * 0.55, { a: 0, b: 0.2 })).join("") });
  return { svg: wv.defs + s + stroke([[-0.13, -1.0], [0, -0.965], [0.13, -0.985]].map(T), w * 2.6, { a: 0, b: 0 }) + stroke([[-0.12, -1.0], [0, -0.967], [0.12, -0.985]].map(T), w * 1.3, { col: M.rope, a: 0, b: 0 }) + stroke([[0.1, -0.985], [0.17, -0.9], [0.14, -0.82]].map(T), w * 1.1, { col: M.rope, a: 0, b: 0.2 }), at: { neck: T([0, -1.02]) } };
}
export function stick(o) {
  const [a, b] = [o.from, o.to], w0 = o.w ?? 18, w = clamp(w0 * 0.24, 2.4, 7), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, q = (u, v) => [a[0] + dx * u + nx * v * w0, a[1] + dy * u + ny * v * w0], h = -(o.side ?? 1);
  const C = sample([q(-0.0, h * 3.8), q(-0.055, h * 3.3), q(-0.075, h * 1.6), q(-0.04, 0.1), q(0.12, 0), q(0.4, 0.25), q(0.7, -0.2), q(1, 0)], 4), hw = (u) => w0 / 2 * (1.18 - 0.4 * u + 0.1 * Math.sin(u * 23));
  return { svg: form(rel(tube(C, hw, { root: true })), M.wood, M.woodD, w, { mv: [w0 * 0.16, -w0 * 0.08], inside: [[0.2, 0.02], [0.45, 0.2], [0.72, -0.2]].map(([u, v]) => stroke([q(u, v - 0.3), q(u + 0.02, v), q(u, v + 0.3)], w * 0.7, { col: M.woodD })).join("") + stroke([q(0.05, 0.1), q(0.3, 0.2), q(0.5, 0.2)], w * 0.6, { col: M.woodLit }) }), at: { grip: a, foot: b } };
}

// ---------- the flour with the ring drawn in it (seen from above)
export function flourBoard(o = {}) {
  const [cx, cy] = o.c ?? [540, 1080], rx = o.rx ?? 300, ry = o.ry ?? 230, u = clamp(o.ring ?? 1), w = clamp(rx * 0.024, 3, 8), T = ([a, b, z]) => z ? [cx + a * rx, cy + b * ry, 1] : [cx + a * rx, cy + b * ry]; let s = "";
  if (o.board !== false) { const B = [[-1.95, -2.2, 1], [1.9, -2.28, 1], [2.02, 2.3, 1], [-2.05, 2.24, 1]].map(T); s += fl(rel(B.map(([a, b]) => [a - 14, b + 30, 1])), E.ink, 0.3) + form(rel(B), M.wood, M.woodD, w, { mv: [6, -12], inside: [-1.42, -0.62, 0.35, 1.18].map((b, i) => stroke([[-2, b], [-0.6, b + 0.05 * (i % 2 ? 1 : -1)], [0.8, b - 0.03], [2, b + 0.04]].map(T), w * (i % 2 ? 0.6 : 0.9), { col: M.woodD, a: 0.1, b: 0.2 })).join("") + [[-1.6, 1.6], [1.55, -1.75], [1.7, 1.2]].map(([a, b]) => stroke([[a - 0.2, b], [a, b - 0.05], [a + 0.2, b + 0.02]].map(T), w * 0.7, { col: M.woodLit })).join("") }); }
  const F = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283, v = 1.5 + 0.22 * hash(i * 3.7) + (i % 5 === 0 ? 0.12 : 0); return T([Math.cos(a) * v, Math.sin(a) * v * 1.08]); }); const fD = mix(M.flour, M.woodD, 0.32), fM = mix(M.flour, M.woodD, 0.14);
  s += form(rel(F), M.flour, fD, w * 0.55, { mv: [4, -12], inside: [[-1.05, -1.1, 0.3, 0.09], [1.1, 1.05, 0.34, 0.08], [0.95, -1.15, 0.2, 0.07], [-1.15, 0.9, 0.26, 0.08], [0.1, -0.25, 0.3, 0.06], [-0.35, 0.4, 0.22, 0.05]].map(([a, b, c, d], i) => fl(rel(blob(...T([a, b]), c * rx, d * ry, 9, i * 4, 0.35)), fM)).join("") });
  for (let i = 0; i < 26; i++) { const a = hash(i * 1.9) * 6.283, v = 1.72 + 0.4 * hash(i * 4.1), p = T([Math.cos(a) * v, Math.sin(a) * v * 1.05]), r = 3 + 6 * hash(i * 6.7); s += fl(rel(blob(p[0], p[1], r * 1.3, r, 6, i)), M.flour); }
  // the ring: a finger's furrow down to the wood, a small wall of flour on both sides
  const N = 40, end = u * 6.283, a0 = -1.9, pt = (q, i, am = 0.012) => { const a = a0 + end * i / N, v = q + am * Math.sin(i * 1.7) * (u >= 1 ? Math.sin(3.14 * i / N) : 1); return [cx + Math.cos(a) * rx * v, cy + Math.sin(a) * ry * v]; };
  if (u > 0.01) { const mk = (q) => Array.from({ length: N + 1 }, (_, i) => pt(q, i)); s += ln(rel(mk(1), false), rx * 0.21, fD) + ln(rel(mk(1), false).replace(/^M/, "M"), rx * 0.165, M.flour) + ln(rel(mk(1), false), rx * 0.105, mix(M.woodD, E.ink, 0.25)) + ln(rel(mk(1.012), false), rx * 0.07, M.wood) + Array.from({ length: 13 }, (_, i) => { const p = pt(1 + 0.03 * (i % 2 ? 1 : -1), 1.5 + i * 3); return fl(rel(blob(p[0], p[1], rx * 0.018, rx * 0.012, 5, i * 2)), M.flour); }).join(""); }
  for (const [px, py, r] of o.prints ?? []) s += fl(rel(blob(px, py + r * 0.1, r * 1.12, r * 0.72, 9, px, 0.08)), fD) + fl(rel(blob(px, py, r * 0.86, r * 0.52, 9, py, 0.08)), mix(M.woodD, M.flour, 0.35));
  return { svg: s, at: { on: (deg) => [cx + Math.cos(deg * D) * rx, cy + Math.sin(deg * D) * ry] } };
}
