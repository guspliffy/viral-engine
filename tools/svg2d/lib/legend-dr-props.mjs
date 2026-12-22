// The Deacon of Dark River: HAND PROPS (task S3). Every colour from DR.M / DR.E (call DR.mood() first); screen px, every function returns an svg string.
// ============================== USAGE ==============================
//   import * as PR from "./legend-dr-props.mjs";
//   PR.lamp(x, y, s, { t, level = 1, swing = 0 })          the SISTER'S HAND LAMP (tin frame, two horn windows, flame, ring on top).
//        ORIGIN (x, y) = the top of the ring = where a hand holds it (gripTarget goes here). s = body width px (plan: lamp.w); the whole lamp is 1.75 s tall,
//        hangs straight down from the origin. swing -1..1 = pendulum about the origin (+-14 deg, + = the lamp goes screen right); a tiny idle sway of its own.
//        level 0..1.2 = flame + horn glow (0 = one dull ember). A tight warm halo is part of it (screen blend); the big pool is lampLight().
//   PR.lampLight(x, y, r, level = 1, t = 0)                 screen-blend pool of warm light: 4 nested hand-cut flat shapes, r = outer radius px, soft falloff, flicker small. Draw it in the `over` layer.
//   PR.hat(x, y, s, { rot = 0, tilt = 12, spin = 0, front = false, t = 0, drip = 4, seed = 5 })   HIS flat black wide-brimmed hat (key-I1), WET: drops hang off the brim and fall (screen down, whatever rot is).
//        ORIGIN (x, y) = centre of the brim; s = brim width px (plan: hat.w). rot = roll in the picture plane, deg, + = clockwise. tilt = camera elevation over the brim plane in deg:
//        0 = edge on, 12 = key-I1 (a little from above), 90 = from straight above, negative = from below (underside + the empty crown). spin = deg ADDED to tilt = the hat TUMBLES
//        over (180 = upside down, crown below the brim); drive it with time in shot 6. front = worn, seen from the front at eye level: brim droops a little at both ends, tilt ~6.
//        Where a hand holds it: the brim edge (x - 0.5 s, y) on its left or right tip: at.tipL / at.tipR via PR.hatAt(x, y, s, opts) -> { tipL, tipR, crown, lowest }.
//   PR.hatAt(x, y, s, o)                                      screen px of the hat's tips, crown top and lowest brim point (same options as hat()).
//   PR.ropeEnd(x, y, s, { t, len = 260, swing = 0, knot = 1 })  the bell rope's HANGING END: ORIGIN (x, y) = its top (a hand closes round it just under it), s = rope thickness px (~24),
//        len = px down to the knot; swing -1..1 sways the lower end; the end is a fat knot with frayed hemp below it. Returns the svg; PR.ropeEndAt(x,y,s,o) -> { knot, tip }.
//   PR.breath(x, y, s, t, dir = 1)                           small breath clouds of the LIVING (he has none): ORIGIN = the mouth, s = size px (puff ~ 0.5 s), dir +1 drifts screen right, -1 left. Cycle 3.6 s: out, drift, fade.
//   PR.horseToy(x, y, s, { seed })                           the small carved wooden horse (Faxi) in profile, faces screen right; ORIGIN = the centre of its hooves line; s = its width px (~0.8 s tall).
//   PR.pegHat(x, y, s)                                       the empty wooden peg (his spare hat's) on a wall plate: ORIGIN = the peg's root.
// Ink: 0.02 s, clamped 3.5-8 px. Deterministic: hash seeds only, a pure function of (args, t).
import * as DR from "./legend-dr-look.mjs";
const { n, hash, mix, lerp, clamp, smoothPath, patches, dabs, lightBlobs } = DR;
const E = DR.E, M = DR.M;
const rad = Math.PI / 180, f = (v) => n(v);
const lw = (s, k = 0.02) => clamp(s * k, 3.5, 8);
// ink-edged path: fill + a swelling line (two strokes) on the same d
const shape = (d, fill, w, seed = 1, extra = "", ink = E.ink) => `<path d="${d}" fill="${fill}"/>${extra}${DR.ink(d, w, seed, 0.25, ink)}`;
const clipped = (id, d, fill, body, w, seed, ink = E.ink) => `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${body}</g>${DR.ink(d, w, seed, 0.25, ink)}`;
const ell = (cx, cy, rx, ry, N = 22, seed = 1, amp = 0, ph = 0) => Array.from({ length: N }, (_, i) => { const a = ph + i / N * Math.PI * 2, w = 1 + (hash(seed + i * 3.1) - 0.5) * amp; return [cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w]; });
function hull(P) {
  const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
const rotP = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
// a teardrop hanging from (cx, ty), length len, bulb half width w
function drop(cx, ty, len, w, sd, a = 1) {
  const d = `M${f(cx)},${f(ty)} Q${f(cx + w * 0.25)},${f(ty + len * 0.45)} ${f(cx + w)},${f(ty + len * 0.76)} Q${f(cx + w)},${f(ty + len)} ${f(cx)},${f(ty + len)} Q${f(cx - w)},${f(ty + len)} ${f(cx - w)},${f(ty + len * 0.76)} Q${f(cx - w * 0.25)},${f(ty + len * 0.45)} ${f(cx)},${f(ty)}Z`;
  const ic = mix(M.deep, E.ink, 0.5);
  return `<g opacity="${f(a)}"><path d="${d}" fill="${M.run}" stroke="${ic}" stroke-width="${f(Math.max(1.6, w * 0.34))}" stroke-linejoin="round"/><path d="M${f(cx - w * 0.42)},${f(ty + len * 0.66)} Q${f(cx - w * 0.38)},${f(ty + len * 0.88)} ${f(cx - w * 0.1)},${f(ty + len * 0.92)}" fill="none" stroke="${M.runL}" stroke-width="${f(Math.max(1.2, w * 0.3))}" stroke-linecap="round"/></g>`;
}

// ---------------------------------------------------------------- HAT
function hatGeom(x, y, s, o = {}) {
  const front = !!o.front, e = ((front ? 6 : o.tilt ?? 12) + (o.spin ?? 0)) * rad, rot = (o.rot ?? 0) * rad;
  const sn = Math.sin(e), cs = Math.cos(e), asn = Math.max(Math.abs(sn), 0.045), rx = s / 2, ry = rx * asn, th = 0.045 * s * Math.max(0.35, Math.abs(cs)), hc = 0.2 * s * (front ? 1.15 : 1), rc = 0.255 * s, rt = rc * 0.72;
  return { e, sn, cs, asn, rx, ry, th, hc, rc, rt, rot, front, x, y, s, up: sn >= 0 };
}
export function hatAt(x, y, s, o = {}) {
  const g = hatGeom(x, y, s, o), T = (p) => { const q = rotP(p, g.rot); return { x: x + q[0], y: y + q[1] }; };
  const pts = ell(0, 0, g.rx, g.ry, 24).map((p, i) => ({ ...T([p[0], p[1] + g.th * g.cs]), i }));
  const low = pts.reduce((a, b) => (b.y > a.y ? b : a));
  return { tipL: T([-g.rx, 0]), tipR: T([g.rx, 0]), crown: T([0, -g.cs * g.hc]), lowest: low };
}
export function hat(x, y, s, o = {}) {
  const g = hatGeom(x, y, s, o), t = o.t ?? 0, seed = o.seed ?? 5, w = lw(s, 0.017), { rx, ry, th, cs, sn, hc, rc, rt, asn } = g;
  const dr = g.front ? 0.06 * rx : 0, pid = DR.uid("ht");
  const brimPts = (dy, k = 1) => ell(0, dy, rx * k, ry * k, 24, seed, 0.022).map((p) => { const u = p[0] / rx; return [p[0], p[1] + dr * u * u * u * u * 0 + dr * (u * u) * (Math.abs(sn) < 0.2 ? 1 : 0.3)]; });
  const top = brimPts(0), low = brimPts(th * cs);
  const slabD = smoothPath(hull([...top, ...low]), true, 0.5), topD = smoothPath(top, true, 0.5);
  const base = M.black, dk = M.blackD, lt = M.blackL;
  const topFill = g.up ? base : mix(dk, base, 0.45);
  // brim: slab edge, then the face we see
  let brim = shape(slabD, dk, w, seed);
  brim += clipped(pid + "t", topD, topFill, patches([-rx, -ry, rx, ry], [lt, dk], seed + 3, 3, 0.28) + dabs([-rx * 0.8, -ry * 0.8, rx * 0.8, ry * 0.8], 7, seed + 9, [M.wetL], s * 0.07, 2.2, 0.5)
    + (g.up ? `<path d="${smoothPath(ell(0, 0, rx * 0.93, ry * 0.9, 24, seed + 5, 0.02), true, 0.5)}" fill="none" stroke="${lt}" stroke-width="${f(s * 0.032)}" opacity="0.85"/>` : `<path d="${smoothPath(ell(0, 0, rx * 0.5, ry * 0.46, 20, seed + 4, 0.02), true, 0.5)}" fill="none" stroke="${lt}" stroke-width="${f(s * 0.02)}" opacity="0.7"/>`), w, seed + 1);
  // crown = hull of the base and the top ellipse
  const topY = -cs * hc, cb = ell(0, 0, rc, rc * asn, 22, seed + 2, 0.02), ct = ell(0, topY, rt, rt * asn, 22, seed + 6, 0.03);
  const cm = ell(0, topY * 0.55, rc * 0.97, rc * 0.97 * asn, 22, seed + 8, 0.02), cs2 = ell(0, topY * 0.9, rt * 1.12, rt * 1.12 * asn, 22, seed + 9, 0.02), crD = smoothPath(hull([...cb, ...cm, ...cs2, ...ct]), true, 0.45);
  const bandD = smoothPath(hull([...ell(0, topY * 0.1, rc * 1.01, rc * asn * 1.01, 18), ...ell(0, topY * 0.34, rc * 0.99, rc * asn * 0.99, 18)]), true, 0.4);
  let crown = clipped(pid + "c", crD, base, patches([-rc, topY - rt * asn, rc, rc * asn], [lt, dk], seed + 12, 3, 0.3)
    + `<path d="M${f(rc * 0.25)},${f(Math.min(0, topY) - rc * asn)} L${f(rc)},${f(Math.max(0, topY) + rc * asn)} L${f(rc)},${f(Math.min(0, topY) - 9 * asn)} Z" fill="${dk}" opacity="0.55"/>` + `<path d="${bandD}" fill="${lt}" opacity="0.8"/>`, w, seed + 2);
  if (g.up) crown += `<path d="${smoothPath(ct, true, 0.5)}" fill="${mix(base, lt, 0.5)}"/><path d="${smoothPath(ell(0, topY, rt * 0.82, rt * asn * 0.78, 18, seed + 7, 0.04), true, 0.5)}" fill="${lt}" opacity="0.4"/>${DR.ink(smoothPath(ct, true, 0.5), w * 0.8, seed + 8, 0.25)}`;
  const hole = g.up ? "" : shape(smoothPath(ell(0, 0, rc * 0.96, rc * 0.96 * asn, 20, seed + 3, 0.03), true, 0.5), mix(E.ink, dk, 0.4), w * 0.8, seed + 4);
  const body = g.up ? brim + crown : crown + brim + hole;
  // drips fall in SCREEN space
  const tr = (p) => { const q = rotP(p, g.rot); return [g.x + q[0], g.y + q[1]]; }, pts = ell(0, th * cs, rx, ry, 24).map((p, i) => ({ p: tr(p), i }));
  const L = pts.reduce((a, b) => (b.p[1] > a.p[1] ? b : a)).i, idx = [L, (L + 4) % 24, (L + 20) % 24, (L + 9) % 24, (L + 15) % 24].slice(0, o.drip ?? 4);
  let dd = "";
  idx.forEach((id, j) => {
    const [px, py] = pts[id].p, per = 1.25 + 0.5 * hash(seed + j * 7), ph = (t / per + hash(seed + j * 13)) % 1, L0 = s * (0.09 + 0.05 * hash(seed + j)), wd = s * 0.016;
    if (ph < 0.55) { const u = ph / 0.55; dd += drop(px, py - 2, L0 * (0.25 + 0.75 * u * u), wd * (0.7 + 0.3 * u), seed + j); }
    else { const u = (ph - 0.55) / 0.45, fall = u * u * s * 0.55; dd += drop(px, py - 2, L0 * 0.28, wd * 0.6, seed + j) + drop(px, py + L0 * 0.4 + fall, L0 * (0.45 + 0.35 * u), wd * 0.8, seed + j + 3, 1 - u * u * 0.9); }
  });
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(o.rot ?? 0)})">${body}</g>${dd}`;
}

// ---------------------------------------------------------------- hand lamp
export function lampLight(x, y, r, level = 1, t = 0) {
  const fl = 1 + 0.035 * Math.sin(t * 9.3) + 0.025 * Math.sin(t * 5.1 + 1.3) + 0.02 * Math.sin(t * 15.7), R = r * Math.max(0.12, level) * (0.78 + 0.22 * Math.min(1, level)) * fl, a = clamp(level, 0, 1.2);
  return `<g style="mix-blend-mode:screen">` + lightBlobs(x, y, [R, R * 0.74, R * 0.5, R * 0.3], E.halo, [0.07 * a, 0.09 * a, 0.12 * a, 0.14 * a], 41) + lightBlobs(x, y, [R * 0.16], E.flame, [0.22 * a], 43) + `</g>`;
}
export function lamp(x, y, s, o = {}) {
  const t = o.t ?? 0, lev = clamp(o.level ?? 1, 0, 1.2), sw = (o.swing ?? 0) * 14 + 1.1 * Math.sin(t * 1.7) + 0.5 * Math.sin(t * 3.1 + 1), w = lw(s * 1.6, 0.02), id = DR.uid("lp");
  const tin = mix(M.ironL, M.silver, 0.55), tinD = M.iron, tinL = mix(M.silver, E.white, 0.3), hornA = M.win, hornD = M.clayD;
  const warm = clamp(lev, 0, 1), glow = mix(mix(hornD, M.clay, 0.3), hornA, warm), fx = 1 + 0.05 * Math.sin(t * 11.3) + 0.04 * Math.sin(t * 7.7 + 2), fl = Math.max(0.12, lev) * fx;
  const R = s * 0.5, y0 = s * 0.42, y1 = s * 0.78, y2 = s * 1.5, y3 = s * 1.74;
  let g = "";
  // ring
  const ringD = smoothPath(ell(0, s * 0.2, s * 0.17, s * 0.2, 16, 61, 0.03), true, 0.5);
  g += `<path d="${ringD}" fill="none" stroke="${E.ink}" stroke-width="${f(s * 0.085)}"/><path d="${ringD}" fill="none" stroke="${tin}" stroke-width="${f(s * 0.045)}"/><path d="M${f(-s * 0.1)},${f(s * 0.08)} Q${f(-s * 0.14)},${f(s * 0.18)} ${f(-s * 0.12)},${f(s * 0.3)}" fill="none" stroke="${tinL}" stroke-width="${f(s * 0.015)}" stroke-linecap="round"/>`;
  // cap: a tin cone with a chimney, vent slits
  const capD = smoothPath([[-s * 0.07, y0 - 2], [s * 0.07, y0 - 2], [s * 0.1, y0 + s * 0.1], [s * 0.34, y1 - s * 0.05], [s * 0.4, y1], [-s * 0.4, y1], [-s * 0.34, y1 - s * 0.05], [-s * 0.1, y0 + s * 0.1]], true, 0.18);
  g += clipped(id + "a", capD, tin, `<path d="M${f(s * 0.06)},${f(y0)} L${f(s * 0.44)},${f(y0)} L${f(s * 0.44)},${f(y1 + 4)} L${f(s * 0.1)},${f(y1 + 4)}Z" fill="${tinD}" opacity="0.45"/>`
    + `<path d="M${f(-s * 0.3)},${f(y1 - s * 0.05)} L${f(-s * 0.08)},${f(y0 + s * 0.1)}" stroke="${tinL}" stroke-width="${f(s * 0.03)}" stroke-linecap="round" opacity="0.8"/>` + [-0.12, 0.02, 0.16].map((u) => `<path d="M${f(s * u)},${f(y0 + s * 0.14)} L${f(s * u + s * 0.02)},${f(y0 + s * 0.22)}" stroke="${tinD}" stroke-width="${f(s * 0.03)}" stroke-linecap="round"/>`).join(""), w, 62);
  // body: frame behind, two horn windows (front wide, side narrow), tin posts
  const bodyD = smoothPath([[-R * 0.88, y1], [R * 0.88, y1], [R * 0.82, y2], [-R * 0.82, y2]], true, 0.12);
  g += shape(bodyD, tinD, w, 63);
  const wins = [[-R * 0.74, R * 0.34, 1], [R * 0.4, R * 0.74, 0.7]];
  wins.forEach(([xa, xb, br], j) => {
    const wd = smoothPath([[xa, y1 + s * 0.1], [(xa + xb) / 2, y1 + s * 0.045], [xb, y1 + s * 0.1], [xb, y2 - s * 0.05], [xa, y2 - s * 0.05]], true, 0.2);
    const hc = mix(glow, tinD, 0.12 + (1 - br) * 0.28);
    g += clipped(id + "w" + j, wd, hc, `<path d="${smoothPath(ell((xa + xb) / 2, (y1 + y2) / 2 + s * 0.08, (xb - xa) * 0.32, s * 0.26, 14, 64 + j, 0.1), true, 0.5)}" fill="${mix(hornA, E.flameCore, 0.4)}" opacity="${f(0.28 * warm)}"/>`
      + [0.28, 0.52, 0.76].map((u, k) => `<path d="M${f(xa)},${f(y1 + s * (0.1 + 0.46 * u))} Q${f((xa + xb) / 2)},${f(y1 + s * (0.04 + 0.5 * u))} ${f(xb)},${f(y1 + s * (0.12 + 0.46 * u))}" fill="none" stroke="${hornD}" stroke-width="${f(s * 0.014)}" opacity="${f(0.55 - 0.1 * k)}"/>`).join(""), w * 0.8, 65 + j);
  });
  // flame inside the front window
  const fxx = -R * 0.2, fyb = y2 - s * 0.14, fh = s * 0.3 * fl, sway = Math.sin(t * 8.1) * s * 0.025 * fl;
  g += `<path d="M${f(fxx)},${f(fyb)} Q${f(fxx - s * 0.1)},${f(fyb - fh * 0.5)} ${f(fxx + sway)},${f(fyb - fh)} Q${f(fxx + s * 0.1)},${f(fyb - fh * 0.5)} ${f(fxx)},${f(fyb)}Z" fill="${E.flame}" opacity="${f(0.55 + 0.4 * warm)}"/><path d="M${f(fxx)},${f(fyb)} Q${f(fxx - s * 0.045)},${f(fyb - fh * 0.3)} ${f(fxx + sway * 0.5)},${f(fyb - fh * 0.62)} Q${f(fxx + s * 0.045)},${f(fyb - fh * 0.3)} ${f(fxx)},${f(fyb)}Z" fill="${E.flameCore}" opacity="${f(0.6 + 0.4 * warm)}"/>`;
  // posts + rivets
  [-R * 0.88, R * 0.34 - 0.0, R * 0.88].forEach((px, j) => { g += `<path d="M${f(px)},${f(y1)} L${f(px * 0.94)},${f(y2)}" stroke="${E.ink}" stroke-width="${f(s * 0.1)}" stroke-linecap="round"/><path d="M${f(px)},${f(y1 + 3)} L${f(px * 0.94)},${f(y2 - 3)}" stroke="${tin}" stroke-width="${f(s * 0.055)}" stroke-linecap="round"/>`; });
  g += `<path d="M${f(-R * 0.85)},${f(y1 + 6)} L${f(-R * 0.82)},${f(y2 - 8)}" stroke="${tinL}" stroke-width="${f(s * 0.012)}" opacity="0.8"/>`;
  // base: a squat tin foot with the oil bulge
  const baseD = smoothPath([[-R * 0.78, y2], [R * 0.78, y2], [R * 0.9, y2 + s * 0.08], [R * 1.05, y3 - s * 0.03], [R * 1.0, y3], [-R * 1.0, y3], [-R * 1.05, y3 - s * 0.03], [-R * 0.9, y2 + s * 0.08]], true, 0.2);
  g += clipped(id + "b", baseD, tin, `<path d="M${f(R * 0.2)},${f(y2)} L${f(R * 1.1)},${f(y2)} L${f(R * 1.1)},${f(y3)} L${f(R * 0.3)},${f(y3)}Z" fill="${tinD}" opacity="0.45"/><path d="M${f(-R * 0.9)},${f(y2 + s * 0.09)} L${f(R * 0.9)},${f(y2 + s * 0.09)}" stroke="${tinD}" stroke-width="${f(s * 0.02)}"/>`, w, 66);
  const halo = `<g style="mix-blend-mode:screen">${lightBlobs(0, (y1 + y2) / 2, [s * 1.2, s * 0.9, s * 0.62], E.halo, [0.06 * lev, 0.09 * lev, 0.12 * lev], 71)}</g>`;
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(sw)})">${halo}${g}</g>`;
}

// ---------------------------------------------------------------- rope end
function ropePath(s, o) {
  const len = o.len ?? 260, t = o.t ?? 0, sw = (o.swing ?? 0) * 0.22 + 0.02 * Math.sin(t * 1.3), bx = Math.sin(sw) * len;
  return [[0, 0], [bx * 0.12, len * 0.25], [bx * 0.4, len * 0.55], [bx * 0.75 + s * 0.2 * Math.sin(t * 2.1), len * 0.85], [bx, len]];
}
export function ropeEndAt(x, y, s, o = {}) { const P = ropePath(s, o); return { top: { x, y }, knot: { x: x + P[4][0], y: y + P[4][1] }, tip: { x: x + P[4][0], y: y + P[4][1] + s * 1.9 } }; }
export function ropeEnd(x, y, s, o = {}) {
  const P = ropePath(s, o), w = lw(s * 5, 0.02), id = DR.uid("rp"), seed = 81, tw = DR.taperPts(P.map((p) => [x + p[0], y + p[1]]), s * 0.92, s * 0.8, 0, seed), d = smoothPath(tw, true, 0.4);
  const center = smoothPath(P.map((p) => [x + p[0], y + p[1]]), false, 0.5), base = M.linenD, lt = M.linen, dk = M.woodD;
  let g = clipped(id, d, base, `<path d="${center}" fill="none" stroke="${lt}" stroke-width="${f(s * 0.35)}" transform="translate(${f(-s * 0.18)},0)" opacity="0.7"/>` + Array.from({ length: Math.round((o.len ?? 260) / (s * 0.42)) }, (_, i) => { const u = (i + 0.5) / Math.round((o.len ?? 260) / (s * 0.42)), q = P[Math.min(4, Math.floor(u * 4))], r = P[Math.min(4, Math.floor(u * 4) + 1)], k = u * 4 - Math.floor(u * 4), px = x + lerp(q[0], r[0], k), py = y + lerp(q[1], r[1], k); return `<path d="M${f(px - s * 0.5)},${f(py - s * 0.14)} L${f(px + s * 0.5)},${f(py + s * 0.2)}" stroke="${dk}" stroke-width="${f(s * 0.11)}" stroke-linecap="round" opacity="0.55"/>`; }).join(""), w, seed);
  const kx = x + P[4][0], ky = y + P[4][1], kr = s * 0.95;
  const kd = smoothPath([[kx - kr * 0.7, ky - kr * 0.2], [kx - kr * 0.3, ky - kr * 0.95], [kx + kr * 0.4, ky - kr * 0.9], [kx + kr * 0.85, ky - kr * 0.1], [kx + kr * 0.6, ky + kr * 0.8], [kx - kr * 0.1, ky + kr * 1.05], [kx - kr * 0.75, ky + kr * 0.6]], true, 0.5);
  g += clipped(id + "k", kd, base, `<path d="M${f(kx - kr * 0.6)},${f(ky - kr * 0.3)} Q${f(kx)},${f(ky - kr * 0.9)} ${f(kx + kr * 0.7)},${f(ky - kr * 0.1)}" fill="none" stroke="${lt}" stroke-width="${f(kr * 0.3)}" stroke-linecap="round" opacity="0.8"/><path d="M${f(kx - kr * 0.6)},${f(ky + kr * 0.2)} Q${f(kx)},${f(ky - kr * 0.3)} ${f(kx + kr * 0.8)},${f(ky + kr * 0.4)}" fill="none" stroke="${dk}" stroke-width="${f(kr * 0.2)}" opacity="0.5"/><path d="M${f(kx - kr * 0.3)},${f(ky + kr * 0.8)} Q${f(kx + kr * 0.2)},${f(ky + kr * 0.2)} ${f(kx + kr * 0.8)},${f(ky + kr * 0.5)}" fill="none" stroke="${dk}" stroke-width="${f(kr * 0.18)}" opacity="0.5"/>`, w, seed + 1);
  // frayed hemp under the knot
  for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 2.5, sx = kx + u * kr * 0.5, L = s * (1 + hash(seed + i) * 0.9), sg = Math.sin((o.t ?? 0) * 2.3 + i) * s * 0.08; g += `<path d="M${f(sx)},${f(ky + kr * 0.8)} Q${f(sx + u * s * 0.25 + sg)},${f(ky + kr * 0.8 + L * 0.5)} ${f(sx + u * s * 0.5 + sg * 2)},${f(ky + kr * 0.8 + L)}" fill="none" stroke="${E.ink}" stroke-width="${f(s * 0.2)}" stroke-linecap="round"/><path d="M${f(sx)},${f(ky + kr * 0.8)} Q${f(sx + u * s * 0.25 + sg)},${f(ky + kr * 0.8 + L * 0.5)} ${f(sx + u * s * 0.5 + sg * 2)},${f(ky + kr * 0.8 + L)}" fill="none" stroke="${i % 2 ? lt : base}" stroke-width="${f(s * 0.11)}" stroke-linecap="round"/>`; }
  return g;
}

// ---------------------------------------------------------------- breath
export function breath(x, y, s, t, dir = 1) {
  const cyc = 3.6, c = ((t % cyc) + cyc) % cyc / cyc, ci = Math.floor(t / cyc);
  let g = "";
  for (let i = 0; i < 4; i++) {
    const life = 0.5, u = (c - 0.04 - i * 0.07) / life;
    if (u < 0 || u > 1) continue;
    const sd = 91 + i * 5 + ci * 17, grow = 1 - (1 - Math.min(1, u * 1.6)) ** 2, r = s * (0.22 + 0.42 * grow) * (0.85 + 0.3 * hash(sd)), a = 0.62 * Math.sin(Math.PI * Math.min(1, u * 0.5 + 0.18 + u * 0.3)) * (1 - u * u * 0.6) ;
    const px = x + dir * (s * 0.2 + s * 1.5 * u * (0.8 + 0.4 * hash(sd + 1))), py = y - s * 0.15 * u * 2 + Math.sin(u * 3 + i) * s * 0.05 + (hash(sd + 2) - 0.5) * s * 0.18;
    const pts = Array.from({ length: 9 }, (_, j) => { const an = j / 9 * Math.PI * 2, rr = r * (0.82 + 0.3 * hash(sd + j * 3 + 5)); return [px + Math.cos(an) * rr * 1.15, py + Math.sin(an) * rr * 0.9]; });
    const d = smoothPath(pts, true, 0.5), edge = mix(E.breath, M.skyLow, 0.45);
    g += `<path d="${d}" fill="${E.breath}" opacity="${f(Math.max(0, a) * 0.8)}"/><path d="${d}" fill="none" stroke="${edge}" stroke-width="${f(Math.max(1.4, s * 0.03))}" opacity="${f(Math.max(0, a) * 0.5)}"/>`;
  }
  return g;
}

// ---------------------------------------------------------------- the carved horse (Faxi) and the empty peg
export function horseToy(x, y, s, o = {}) {
  const sd = o.seed ?? 3, w = lw(s * 1.7, 0.02), id = DR.uid("hz"), u = s / 100, W_ = M.woodL, Wm = M.clay, Wd = M.clayD;
  const P = (a) => a.map(([px, py]) => [x + px * u, y + py * u]);
  const body = P([[-44, -50], [-22, -54], [8, -53], [26, -58], [36, -78], [43, -97], [50, -106], [55, -98], [64, -99], [79, -84], [86, -73], [80, -65], [68, -69], [58, -62], [52, -50], [46, -38], [42, -26], [43, -6], [44, 0], [29, 0], [29, -22], [18, -25], [-2, -24], [-14, -24], [-26, -22], [-27, -4], [-26, 0], [-42, 0], [-42, -22], [-49, -34]]);
  const far = [[[17, -30], [27, -30], [26, -2], [27, 0], [14, 0], [16, -4]], [[-25, -30], [-14, -30], [-15, -2], [-14, 0], [-28, 0], [-26, -4]]].map((q) => smoothPath(P(q), true, 0.25));
  let g = far.map((d) => `<path d="${d}" fill="${Wd}"/>${DR.ink(d, w, sd + 4, 0.25)}`).join("");
  g += clipped(id, smoothPath(body, true, 0.35), Wm, patches([x - 45 * u, y - 95 * u, x + 75 * u, y], [W_, Wd], sd, 4, 0.4)
    + `<path d="M${f(x - 30 * u)},${f(y - 38 * u)} Q${f(x)},${f(y - 30 * u)} ${f(x + 30 * u)},${f(y - 40 * u)}" fill="none" stroke="${Wd}" stroke-width="${f(1.6 * u)}" opacity="0.8"/>`
    + Array.from({ length: 5 }, (_, i) => `<path d="M${f(x + (-26 + i * 11) * u)},${f(y - 46 * u)} l${f(4 * u)},${f(-5 * u)} l${f(4 * u)},${f(5 * u)}" fill="none" stroke="${Wd}" stroke-width="${f(1.5 * u)}" stroke-linecap="round" opacity="0.85"/>`).join("")
    + `<path d="M${f(x + 48 * u)},${f(y - 100 * u)} Q${f(x + 34 * u)},${f(y - 84 * u)} ${f(x + 24 * u)},${f(y - 58 * u)}" fill="none" stroke="${Wd}" stroke-width="${f(3.2 * u)}" stroke-linecap="round"/>` + dabs([x - 40 * u, y - 90 * u, x + 70 * u, y - 4 * u], 8, sd + 5, [Wd], 10 * u, 1.6 * u, 0.4), w, sd);
  g += `<circle cx="${f(x + 66 * u)}" cy="${f(y - 88 * u)}" r="${f(2.8 * u)}" fill="${E.ink}"/>`;
  // tail: a carved fan of three cuts
  g += `<path d="M${f(x - 44 * u)},${f(y - 48 * u)} Q${f(x - 62 * u)},${f(y - 44 * u)} ${f(x - 62 * u)},${f(y - 18 * u)}" fill="none" stroke="${E.ink}" stroke-width="${f(w * 1.7)}" stroke-linecap="round"/><path d="M${f(x - 44 * u)},${f(y - 48 * u)} Q${f(x - 62 * u)},${f(y - 44 * u)} ${f(x - 62 * u)},${f(y - 18 * u)}" fill="none" stroke="${Wd}" stroke-width="${f(w * 0.9)}" stroke-linecap="round"/>`;
  return g;
}
export function pegHat(x, y, s) {
  const w = lw(s * 1.5, 0.02), id = DR.uid("pg"), plate = DR.taperPts([[x - s * 0.26, y + s * 0.02], [x + s * 0.26, y - s * 0.02]], s * 0.34, s * 0.34, 0, 5);
  let g = clipped(id, smoothPath(plate, true, 0.25), M.wood, patches([x - s * 0.3, y - s * 0.2, x + s * 0.3, y + s * 0.2], [M.woodL, M.woodD], 7, 3, 0.4), w, 5);
  const peg = smoothPath([[x - s * 0.07, y], [x + s * 0.07, y], [x + s * 0.08, y - s * 0.4], [x + s * 0.12, y - s * 0.56], [x - s * 0.04, y - s * 0.6], [x - s * 0.08, y - s * 0.4]], true, 0.3);
  return g.replace(/$/, "") + clipped(id + "p", peg, M.woodL, `<path d="M${f(x + s * 0.06)},${f(y - s * 0.1)} L${f(x + s * 0.08)},${f(y - s * 0.5)}" stroke="${M.woodD}" stroke-width="${f(s * 0.04)}" opacity="0.7"/>`, w, 6);
}
