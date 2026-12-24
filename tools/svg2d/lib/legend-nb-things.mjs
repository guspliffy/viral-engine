// Was it like this? (Noppera-bo): THE THINGS that move through the film: round paper lantern, the glass wind chime (THE sign of the creatures), the old man's lamp; + the set painter's marks (used by legend-nb-water / -stall). W, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as TH from "./legend-nb-things.mjs";   NB.mood(...) first; every colour comes from M. All return { svg, light, at }: svg in the picture order you need, light (screen blend) on top of the set's light. No wall clock: pass t.
//   TH.lantern({ x, y, r, hold, swing, lit, float, turn, t })   his round paper lantern.
//        x, y = CENTRE of the ball at rest, r = half its width (NP.VIEWS[..].lantern goes straight in); or hold: [x, y] = the closed hand (top of the handle): then x, y are not needed.
//        swing degrees about the hand (+ = the ball goes to screen left, like svg rotate). lit 0..1 (0 = dead, grey paper). float: true = lies tilted in the water with its waterline and shards of its own reflection; turn = degrees it has turned (ribs walk round it).
//        at = { hold: [x, y] (the fist closes HERE), c: [x, y] }.  Draw it, then the hand over at.hold.
//   TH.chime({ x, y, r, t, ...TH.ringing(t, hits, wind), lit, tilt, cord })   a hand-blown glass bell with a red fish painted on it, a glass clapper, a long paper strip.
//        x, y = the HANG POINT; centre of the bell = y + 2.2 r, end of the strip = y + 7 r. The sets give at.chime = { x, y, r } ready to spread: TH.chime({ ...set.at.chime, t, ... }).
//        r 40 .. 110 = the size of the bell; tilt = degrees the whole thing is lifted (14: 80 -> 0 while the hand sets it upright). lit 0 moon .. 1 lamp. cord: false = no cord above the bell (a hand holds it: at.top).
//        at = { hang, top (knot on the bell: fingers go here), c (centre of the glass), slip (end of the strip) }
//   TH.ringing(t, hits = [[t0, strength 0..1]], wind = 0.3)   -> { swing, clap, slip, turn, ring }: a hit starts a dying swing, clapper and paper follow later. The ONE way the chime moves. hits [] = only wind.
//   TH.lampHeld({ x, y, r, lit, hold, swing, t })   the old man's small square paper lamp with a carrying bow; at.hold = where his fist closes (r 80: 150 px above the centre).
//   TH.flick(t, seed)   0.9 .. 1.05, one breath of a flame (use it for everything a lamp lights).
//   Rule: lanterns, lamps and chimes are NEVER drawn inside a set. The set gives at.lantern / at.lamp / at.chime, the shot draws them.
//   TH.halo(x, y, rx, ry, colour, a)   a light that melts to nothing (screen).
// SET PAINTER: P(pts, closed, ten, f) smooth integer path | L(pts, closed) straight | tap(pts, w0, w1, swell) tapered stroke outline | cut(d, fill, w, { in, seed, col }) shape + clipped inside + uneven ink | plank(x0, y0, x1, y1, w, o) | boards(x0, y0, x1, y1, n, cols, seed) | hat(...) hatching d | line(d, col, w, a) | fill(d, col, a) | tuft(...) | noise(x, s)
import * as NB from "./legend-nb-look.mjs";
const { M, E, hash, lerp, clamp, mix } = NB;
export const TAU = Math.PI * 2, r0 = Math.round, r1 = (v) => Math.round(v * 10) / 10, sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
export const noise = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i * 1.31 + s * 7.7), hash((i + 1) * 1.31 + s * 7.7), u); };
const X = (p) => p.x ?? p[0], Y = (p) => p.y ?? p[1];
// smooth closed / open path, relative numbers rounded to 1 / f px (no drift)
export function P(pts, closed = true, ten = 0.5, f = 1) {
  const N = pts.length, g = (v) => Math.round(v * f) / f, at = (i) => closed ? pts[(i + N * 2) % N] : pts[clamp(i, 0, N - 1)];
  let cx = g(X(pts[0])), cy = g(Y(pts[0])), d = `M${cx} ${cy}c`; const R = (x, y) => `${g(g(x) - cx)} ${g(g(y) - cy)}`;
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2);
    d += `${i ? " " : ""}${R(X(b) + (X(c) - X(a)) * ten / 3, Y(b) + (Y(c) - Y(a)) * ten / 3)} ${R(X(c) - (X(e) - X(b)) * ten / 3, Y(c) - (Y(e) - Y(b)) * ten / 3)} ${R(X(c), Y(c))}`; cx = g(X(c)); cy = g(Y(c)); }
  return (d + (closed ? "z" : "")).replace(/ -/g, "-");
}
export const L = (pts, closed = true, f = 1) => { const g = (v) => Math.round(v * f) / f; return ("M" + pts.map((p) => `${g(X(p))} ${g(Y(p))}`).join("L") + (closed ? "z" : "")).replace(/ -/g, "-"); };
export const tap = (pts, w0, w1, swell = 0, seed = 1, f = 1) => P(NB.taperPts(pts, w0, w1, swell, seed), true, 0.5, f);
export const fill = (d, col, a = 1, x = "") => d ? `<path d="${d}" fill="${col}"${a < 1 ? ` opacity="${r1(a * 10) / 10}"` : ""}${x}/>` : "";
export const line = (d, col, w = 3, a = 1, x = "") => d ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${r1(a * 10) / 10}"` : ""}${x}/>` : "";
// inked shape: flat fill, clipped inside, one dark line that swells and thins
export function cut(d, col, w = 5, o = {}) {
  const id = NB.uid("t"), sd = o.seed ?? d.length, k = o.k ?? 1.32; let s = `<g fill="${col}"><path id="${id}" d="${d}"/></g>`;
  if (o.in) s += `<clipPath id="${id}c"><use href="#${id}"/></clipPath><g clip-path="url(#${id}c)">${o.in}</g>`;
  if (w) { const da = Array.from({ length: 6 }, (_, i) => r0(Math.max(16, w * 5) + hash(sd * 3.1 + i) * 90)).join(" "); s += `<g fill="none" stroke="${o.col ?? E.ink}" stroke-linejoin="round" stroke-linecap="round"><use href="#${id}" stroke-width="${r1(w)}"/><use href="#${id}" stroke-width="${r1(w * k)}" stroke-dasharray="${da}"/></g>`; }
  return s;
}
// hatching: n strokes from (x, y) stepping (dx, dy), each (lx, ly) long, uneven
export function hat(x, y, dx, dy, lx, ly, nn, seed = 1) { let d = ""; for (let i = 0; i < nn; i++) { const k = 0.55 + 0.6 * hash(seed + i * 2.1), q = jit(seed + i, 0.25); d += `M${r0(x + dx * (i + q))} ${r0(y + dy * (i + q))}l${r0(lx * k)} ${r0(ly * k)}`; } return d; }
// a wooden beam from (x0, y0) to (x1, y1), w thick: chipped edges, shade side, light edge, grain that flows round one knot. o { c: [base, light, dark], ink, side (1 = the light edge is the left / upper one of the way), seed, g (grain lines), end: [e0, e1] slant of the ends in px, split: 0..1 splintered end }
export function plank(x0, y0, x1, y1, w, o = {}) {
  const c = o.c ?? [M.wood, M.woodL, M.woodD], sd = o.seed ?? r0(x0 * 0.7 + y0 * 0.3 + w), len = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / len, uy = (y1 - y0) / len, h = w / 2, m = clamp(r0(len / 150), 1, 7), e = o.end ?? [0, 0];
  const at = (u, v) => [x0 + ux * u - uy * v, y0 + uy * u + ux * v], up = [], lo = []; for (let i = 0; i <= m; i++) { const j = i === 0 || i === m ? 0 : 1; up.push(at(len * (i + 0.3 * j * jit(sd + i)) / m + (i === m ? e[1] : i ? 0 : e[0]), -h + jit(sd + i * 3, w * 0.05 * (1 + j)))); lo.push(at(len * (i + 0.3 * j * jit(sd + i + 9)) / m, h + jit(sd + i * 5, w * 0.05 * (1 + j)))); }
  if (o.split) { const q = []; for (let i = 1; i < 5; i++) q.push(at(len + (i % 2 ? -1 : 0.7) * w * o.split * (0.5 + hash(sd + i)), -h + w * i / 5)); lo.push(...q.reverse()); }
  const side = o.side ?? 1, kn = len * (0.3 + 0.4 * hash(sd + 4)), G = o.g ?? clamp(r0(w / 14), 2, 6); let gr = "";
  for (let i = 0; i < G; i++) { const v = -h + w * (i + 0.7) / (G + 0.4), a = len * 0.1 * hash(sd + i * 7), b = len * (0.6 + 0.4 * hash(sd + i * 9)), bow = (v >= 0 ? 1 : -1) * w * 0.12 * (1 - Math.abs(v) / h); gr += P([at(a, v), at(lerp(a, kn, 0.7), v + jit(sd + i, w * 0.03)), at(kn, v + bow), at(lerp(kn, b, 0.4), v + jit(sd + i + 2, w * 0.03)), at(b, v)], false); }
  const sh = L([at(-9, side * h * 0.42), at(len * 0.35, side * h * 0.55), at(len * 0.7, side * h * 0.34), at(len + 40, side * h * 0.5), at(len + 40, side * h * 1.4), at(-40, side * h * 1.4)]), li = L([at(-9, -side * h * 1.3), at(len + 40, -side * h * 1.3), at(len + 40, -side * h * 0.8), at(len * 0.6, -side * h * 0.66), at(len * 0.25, -side * h * 0.82), at(-9, -side * h * 0.7)]);
  return cut(L([...up, ...lo.reverse()]), c[0], o.ink ?? clamp(w * 0.11, 2.4, 6), { seed: sd, col: o.col, in: fill(sh, c[2]) + fill(li, c[1], o.la ?? 0.75) + line(gr, c[2], clamp(w / 26, 1.2, 3.2), 0.8) });
}
// a wall of upright boards: seams, grain, a lighter board here and there. cols [base, light, dark]
export function boards(x0, y0, x1, y1, nn, cols, seed = 1, o = {}) {
  let li = "", da = "", seam = "", gr = "", kn = ""; const w = (x1 - x0) / nn, h = y1 - y0;
  for (let i = 0; i < nn; i++) { const x = x0 + i * w + (i ? jit(seed + i, w * 0.1) : 0), x2 = x + w, q = hash(seed + i * 5); if (q > 0.6) li += L([[x, y0], [x2, y0], [x2 - w * 0.2, y1], [x + w * 0.1, y1]]); else if (q < 0.3) da += L([[x, y0], [x2, y0], [x2, y1], [x, y1]]); if (i) seam += `M${r0(x)} ${r0(y0)}l${r0(jit(seed + i * 2, 4))} ${r0(h)}`;
    for (let j = 0; j < 2; j++) { const a = y0 + h * hash(seed + i * 3 + j * 11) * 0.6, xx = x + w * (0.3 + 0.35 * j); gr += P([[xx, a], [xx + jit(seed + i + j, w * 0.12), a + h * 0.14], [xx + jit(seed + i * 2 + j, w * 0.1), a + h * 0.3]], false); }
    if (hash(seed + i * 8) > 0.72) { const kx = x + w * 0.5, ky = y0 + h * hash(seed + i * 4); kn += `M${r0(kx)} ${r0(ky - 9)}q${r0(w * 0.12)} 9 0 18q${r0(-w * 0.12)}-9 0-18z`; } }
  return `<path d="${L([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])}" fill="${cols[0]}"/>` + fill(li, cols[1], o.la ?? 0.32) + fill(da, cols[2], 0.4) + line(gr, cols[2], 2, 0.8) + fill(kn, cols[2]) + line(seam, o.seam ?? E.ink, o.sw ?? 3.4);
}
// grass / reeds: nb blades from a root line, they lean with the wind; -> [dark d, light d]
export function tuft(x, y, w, h, nb, seed, t = 0, wind = 0.2, lean = 0) {
  let a = "", b = ""; for (let i = 0; i < nb; i++) { const u = nb > 1 ? i / (nb - 1) : 0.5, bx = x + (u - 0.5) * w + jit(seed + i, w * 0.06), hh = h * (0.5 + 0.55 * hash(seed + i * 2.3)) * (1 - 0.35 * Math.abs(u - 0.5)), sway = (Math.sin(t * 1.3 + seed + i * 0.7) * 0.05 + wind * 0.16 + noise(t * 0.5 + i * 0.1, seed) * wind * 0.2) * hh, dx = (u - 0.5) * hh * 0.9 + jit(seed + i * 4, hh * 0.14) + lean * hh + sway, ww = clamp(hh * 0.045, 2.5, 9);
    const d = `M${r0(bx - ww)} ${r0(y)}q${r0(dx * 0.25)} ${r0(-hh * 0.62)} ${r0(dx + ww)} ${r0(-hh)}q${r0(-dx * 0.55)} ${r0(hh * 0.42)} ${r0(-dx + ww)} ${r0(hh)}z`; if (hash(seed + i * 6) > 0.68) b += d; else a += d; }
  return [a.replace(/ -/g, "-"), b.replace(/ -/g, "-")];
}
// a soft light: one ellipse that melts to nothing (screen). Never a ring with an edge
export const halo = (x, y, rx, ry, col, a, x2 = "") => { if (a < 0.01) return ""; const id = NB.uid("h"), k = (v) => Math.round(v * 1000) / 1000; return `<radialGradient id="${id}">${[[0, 1], [0.22, 0.72], [0.5, 0.3], [0.76, 0.08], [1, 0]].map(([o, m]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${k(a * m)}"/>`).join("")}</radialGradient><ellipse cx="${r0(x)}" cy="${r0(y)}" rx="${r0(rx)}" ry="${r0(ry)}" fill="url(#${id})"${x2 || ` style="mix-blend-mode:screen"`}/>`; };
export const flick = (t, s = 1) => 0.9 + 0.1 * noise(t * 7.3, s) + 0.05 * noise(t * 17, s + 3);
const rot = (px, py, cx, cy, a) => { const q = a * Math.PI / 180, c = Math.cos(q), s = Math.sin(q); return [cx + (px - cx) * c - (py - cy) * s, cy + (px - cx) * s + (py - cy) * c]; };
const HOT = E.coalRim;                                                          // the glow is a saturated orange, small and hand-cut: a pale one turns grey on the blue night
const grey = (c, d, u) => mix(d, c, clamp(u));
// ============================================================ the lantern
const BALL = [[-0.46, -0.9], [-0.76, -0.68], [-0.96, -0.3], [-1.01, 0.08], [-0.92, 0.46], [-0.7, 0.76], [-0.4, 0.93], [0.02, 0.96], [0.44, 0.92], [0.72, 0.73], [0.94, 0.42], [1.02, 0.03], [0.95, -0.34], [0.74, -0.7], [0.46, -0.9], [0, -0.96]];
export function lantern(o = {}) {
  const r = o.r ?? 150, t = o.t ?? 0, lit = clamp(o.lit ?? 1), fl = o.float, HT = 1.62; let [x, y] = o.hold ? [o.hold[0], o.hold[1] + HT * r] : [o.x ?? 880, o.y ?? 1530];
  const k = flick(t, 4), dead = mix(M.robeD, M.paperD, 0.22), deadL = mix(M.robe, M.paper, 0.2), deadD = mix(M.water, M.paperD, 0.3), S = (p) => p.map(([a, b]) => [a * r, b * r]), D = (p, c = true) => P(S(p), c, 0.5, 10);
  const c0 = grey(M.paper, dead, lit), cL = grey(M.paperL, deadL, lit), cD = grey(M.paperD, deadD, lit), rib = grey(mix(M.paperD, M.woodD, 0.35), mix(M.woodD, deadD, 0.35), lit);
  let ribs = "", ver = ""; for (let i = 0; i < 9; i++) { const v = -0.74 + i * 0.2, h = Math.sqrt(1 - Math.min(0.98, (v / 1.0) ** 2)) * 1.02, b = 0.05 + 0.1 * (v + 0.2); ribs += `M${r1(-h * r)} ${r1((v - b * 0.35) * r)}q${r1(h * r * (0.96 + jit(i, 0.06)))} ${r1(b * 2.2 * r + jit(i + 5, r * 0.02))} ${r1(2 * h * r)} ${r1(jit(i + 2, r * 0.015))}`; }
  for (let i = 0; i < 6; i++) { const a = ((i / 6 * 360 + 12 + (o.turn ?? 0)) % 360 + 360) % 360; if (a > 180) continue; const q = -Math.cos(a * Math.PI / 180); ver += P(S([[q * 0.44, -0.9], [q * 0.86, -0.5], [q, 0.05], [q * 0.84, 0.55], [q * 0.42, 0.94]]), false, 0.5, 10); }
  const inside = fill(D([[-0.72, -0.98], [-0.84, -0.4], [-0.86, 0.15], [-0.66, 0.6], [-0.2, 0.8], [0.34, 0.78], [0.78, 0.5], [0.98, 0], [1.2, -0.9], [0, -1.2]]), c0) + fill(D([[-0.5, -0.62], [-0.66, -0.1], [-0.6, 0.36], [-0.28, 0.66], [0.2, 0.64], [0.56, 0.38], [0.66, -0.1], [0.46, -0.6], [0, -0.76]]), mix(c0, cL, 0.6)) + (lit > 0.03 ? fill(D([[-0.26, -0.3], [-0.38, 0.1], [-0.24, 0.46], [0.1, 0.52], [0.32, 0.26], [0.3, -0.16], [0.06, -0.42]]), cL, lit) + fill(D([[-0.1, -0.12], [-0.17, 0.14], [-0.06, 0.34], [0.12, 0.28], [0.15, 0.04], [0.04, -0.2 - 0.06 * k]]), "#ffffff", 0.85 * lit) : fill(D([[0.2, 0.42], [0.5, 0.3], [0.62, 0.6], [0.3, 0.86], [-0.1, 0.8]]), deadD, 0.6)) + line(ribs, rib, r * 0.018, 0.85) + line(ver, rib, r * 0.022, 0.8) + line(hat(-0.93 * r, 0.1 * r, 0.035 * r, 0.13 * r, 0.16 * r, 0.05 * r, 6, 3), rib, r * 0.018, 0.7);
  const w = clamp(r * 0.055, 2.6, 8), lac = mix(E.ink, M.frameD, 0.35), lacL = mix(lac, lit ? M.paperD : M.waterL, 0.45);
  const top = cut(D([[-0.52, -1.12], [-0.53, -0.9], [-0.3, -0.8], [0, -0.77], [0.3, -0.8], [0.53, -0.9], [0.52, -1.12], [0.3, -1.03], [0, -1], [-0.3, -1.03]]), lac, w * 0.6) + cut(D([[-0.52, -1.12], [-0.3, -1.03], [0, -1], [0.3, -1.03], [0.52, -1.12], [0.32, -1.2], [0, -1.23], [-0.32, -1.2]]), grey(M.paperL, deadD, lit), w * 0.8) + line(D([[-0.45, -0.97], [-0.2, -0.89], [0.12, -0.88]], false), lacL, r * 0.03);
  const bot = cut(D([[-0.43, 0.88], [-0.41, 1.06], [-0.2, 1.12], [0.05, 1.13], [0.3, 1.11], [0.42, 1.04], [0.43, 0.88], [0, 0.97]]), lac, w * 0.6) + line(D([[-0.32, 1.0], [-0.05, 1.05], [0.15, 1.04]], false), lacL, r * 0.025);
  const bow = D([[-0.5, -1.06], [-0.52, -1.3], [-0.36, -1.52], [0, -HT], [0.36, -1.52], [0.52, -1.3], [0.5, -1.06]], false), handle = line(bow, E.ink, r * 0.115) + line(bow, lac, r * 0.055) + line(D([[-0.45, -1.28], [-0.32, -1.46], [-0.04, -1.57]], false), lacL, r * 0.02);
  const ball = cut(D(BALL), cD, w, { in: inside, seed: 5 });
  if (fl) {                                                                     // it lies in the water: tilted, the lower third gone, a dark waterline, shards of its light paper below
    const id = NB.uid("fl"), wy = 0.52 * r, tl = 17 + Math.sin(t * 0.9) * 3 + (o.swing ?? 0), bob = Math.sin(t * 1.1) * r * 0.03; let sh = "";
    for (let i = 0; i < 9; i++) { const yy = wy + r * (0.12 + i * 0.13), ww = r * (0.95 - i * 0.075) * (0.75 + 0.35 * Math.sin(t * 1.6 + i * 1.9)), xx = Math.sin(t * 1.2 + i * 2.3) * r * 0.13, hh = r * 0.055; sh += `M${r0(xx - ww)} ${r0(yy)}q${r0(ww * 0.6)} ${r0(-hh * 1.6)} ${r0(ww * 1.1)} ${r0(-hh * 0.4)}q${r0(ww * 0.5)} ${r0(-hh)} ${r0(ww * 0.9)} ${r0(hh * 0.3)}q${r0(-ww * 0.8)} ${r0(hh * 2.4)} ${r0(-2 * ww)} ${r0(hh * 0.1)}z`; }
    const wl = (dx, dy, q) => P([[-1.02 * r * q, wy + dy], [-0.5 * r * q, wy + r * 0.1 * q + dy], [0.05 * r + dx, wy + r * 0.13 * q + dy], [0.6 * r * q, wy + r * 0.09 * q + dy], [1.04 * r * q, wy - r * 0.02 + dy]], false, 0.5, 10);
    const svg = `<g transform="translate(${r1(x)} ${r1(y)})">${fill(sh.replace(/ -/g, "-"), mix(M.water, dead, lit > 0.03 ? 0.85 : 0.5), 0.8)}<clipPath id="${id}"><path d="M${r0(-2 * r)} ${r0(-3 * r)}H${r0(2 * r)}V${r0(wy)}L${r0(r * 0.6)} ${r0(wy + r * 0.09)}L${r0(r * 0.05)} ${r0(wy + r * 0.13)}L${r0(-r * 0.5)} ${r0(wy + r * 0.1)}L${r0(-r * 1.02)} ${r0(wy)}H${r0(-2 * r)}z"/></clipPath><g clip-path="url(#${id})"><g transform="translate(0 ${r1(bob)}) rotate(${r1(tl)})">${ball}${handle}${top}</g></g>${line(wl(0, 0, 1), E.ink, w)}${line(wl(0, r * 0.07, 1.07), M.waterL, w * 0.45, 0.85)}</g>`;
    return { svg, light: "", at: { hold: [x + r * 0.45, y - HT * 0.9 * r], c: [x, y], water: y + wy } };
  }
  const sw = o.swing ?? 0, hold = [x, y - HT * r], c = rot(x, y, hold[0], hold[1], sw);
  return { svg: `<g transform="${sw ? `rotate(${r1(sw)} ${r1(hold[0])} ${r1(hold[1])}) ` : ""}translate(${r1(x)} ${r1(y)})">${bot}${ball}${handle}${top}</g>`, light: lit > 0.03 ? halo(c[0], c[1], r * 2.3 * k, r * 2.2 * k, HOT, 0.42 * lit) : "", at: { hold, c } };
}
// ============================================================ the chime
export function ringing(t, hits = [], wind = 0.3) {
  let sw = Math.sin(t * 1.7) * 2.2 * wind * 2 + noise(t * 0.6, 5) * 5 * wind, cl = Math.sin(t * 1.7 - 0.5) * 3 * wind, sl = Math.sin(t * 1.45 - 0.9) * 9 * wind + 6 * wind, ring = 0;
  for (const [t0, a = 1] of hits) { const q = t - t0; if (q <= 0) continue; const env = (dl, f) => { const v = q - dl; return v <= 0 ? 0 : Math.sin(v * f) * Math.exp(-v * 1.15) * Math.min(1, v * 7); }; sw += env(0, 6.2) * 19 * a; cl += -env(0.05, 6.2) * 12 * a; sl += -env(0.14, 5.1) * 30 * a; ring = Math.max(ring, a * Math.min(1, q * 14) * Math.exp(-q * 1.7)); }
  return { swing: sw, clap: cl, slip: sl, turn: t * (26 + 50 * wind) + sl * 2.2, ring };
}
const BELL = [[-0.6, 0.79], [-0.86, 0.5], [-1.0, 0.1], [-0.93, -0.36], [-0.66, -0.74], [-0.28, -0.95], [0.04, -0.99], [0.36, -0.93], [0.72, -0.68], [0.97, -0.28], [1.0, 0.16], [0.84, 0.55], [0.57, 0.8]];
export function chime(o = {}) {
  const r = o.r ?? 60, x = o.x ?? 540, y = o.y ?? 500, lit = clamp(o.lit ?? 0.5), sw = o.swing ?? 0, cl = o.clap ?? -sw * 0.4, sl = o.slip ?? -sw * 0.8, turn = (o.turn ?? 40) * Math.PI / 180, ring = clamp(o.ring ?? 0), S = (p) => p.map(([a, b]) => [a * r, b * r]), D = (p, c = true) => P(S(p), c, 0.5, 10), w = clamp(r * 0.075, 2.8, 7);
  const g = mix(M.glass, M.night2, 0.42), gD = mix(M.glass, M.night, 0.62), hi = mix(M.glassL, M.litL, lit * 0.35), warm = mix(M.waterL, M.lit, lit), red = M.cord, redL = mix(M.cord, M.coalL, 0.45);
  // the glass: dark hollow seen through it, a thick pale edge, one hard window light, a warm low reflection, small air bubbles
  const fish = `<g transform="translate(${r1(0.06 * r)} ${r1(0.02 * r)}) rotate(-16)">` + fill(D([[0.5, -0.06], [0.36, -0.26], [0.08, -0.31], [-0.2, -0.16], [-0.38, -0.04], [-0.62, -0.32], [-0.82, -0.3], [-0.7, -0.04], [-0.86, 0.26], [-0.6, 0.28], [-0.36, 0.06], [-0.12, 0.18], [0.16, 0.22], [0.4, 0.12]]), red) + fill(D([[0.4, -0.08], [0.26, -0.2], [0.02, -0.21], [-0.16, -0.08], [0.08, -0.05]]), redL) + line(D([[-0.42, 0], [-0.62, -0.12], [-0.76, -0.22]], false) + D([[-0.44, 0.04], [-0.62, 0.12], [-0.76, 0.2]], false), redL, r * 0.045) + fill(D([[0.12, 0.2], [0, 0.42], [0.22, 0.34], [0.26, 0.2]]), red) + "</g>";
  const bell = `<g opacity="0.62">${fill(D(BELL), g)}</g>` + fill(D([[-0.58, 0.7], [-0.72, 0.4], [-0.82, 0], [-0.7, -0.4], [-0.44, -0.68], [-0.6, -0.76], [-0.9, -0.4], [-0.98, 0.1], [-0.84, 0.52]]), gD, 0.75) + fish +
    fill(D([[0.78, -0.42], [0.88, -0.1], [0.86, 0.24], [0.68, 0.58], [0.5, 0.72], [0.56, 0.78], [0.84, 0.54], [0.98, 0.16], [0.95, -0.26]]), M.glass, 0.95) + fill(D([[-0.42, 0.62], [0, 0.7], [0.42, 0.6], [0.3, 0.42], [0, 0.5], [-0.3, 0.44]]), warm, 0.45) +
    fill(D([[-0.62, -0.5], [-0.34, -0.78], [-0.12, -0.84], [-0.2, -0.6], [-0.46, -0.36], [-0.66, -0.12], [-0.72, -0.28]]), hi) + fill(D([[-0.68, 0.02], [-0.6, -0.04], [-0.6, 0.16], [-0.68, 0.18]]), hi) + fill(D([[0.44, -0.52], [0.54, -0.5], [0.52, -0.4], [0.43, -0.42]]) + D([[0.6, 0.3], [0.67, 0.31], [0.66, 0.38], [0.59, 0.37]]), hi, 0.9);
  const outline = cut(D(BELL), "none", w, { seed: 3, k: 1.35 }) + line(D(BELL.slice(1, 6), false), M.glassL, w * 0.4, 0.8, ` transform="translate(${r1(w * 0.85)} ${r1(w * 0.5)})"`);
  const rimP = [[-0.6, 0.79], [-0.3, 0.87], [0, 0.9], [0.3, 0.87], [0.57, 0.8], [0.3, 0.72], [0, 0.69], [-0.3, 0.72]], rim = cut(D(rimP), gD, w * 0.8, { col: E.ink }) + line(D([[-0.52, 0.8], [-0.2, 0.86], [0.14, 0.87], [0.5, 0.8]], false), M.glassL, w * 0.55);
  // glass clapper on the red thread, then the paper
  const tw = Math.cos(turn), q = Math.abs(tw) < 0.16 ? 0.16 * Math.sign(tw || 1) : tw, back = tw < 0, sp = [], sq = [], cols = back ? mix(M.slip, M.bowlD, 0.28) : M.slip, wd = 0.32;
  for (let i = 0; i <= 5; i++) { const u = i / 5, b = Math.sin(u * 2.6 + turn * 0.8) * 0.16 * u + Math.sin(turn + u * 2) * 0.05, qq = q * (1 - 0.25 * u * Math.sin(turn * 1.3)); sp.push([b - wd * qq, u * 2.75 + (i === 5 ? 0.12 : 0)]); sq.push([b + wd * qq, u * 2.75]); }
  const mid = (i, f) => [lerp(sp[i][0], sq[i][0], f), sp[i][1]], paper = `<g transform="translate(0 ${r1(1.72 * r)}) rotate(${r1(-(sl))})">${line(`M0 ${r1(-0.72 * r)}V${r1(0.35 * r)}`, red, r * 0.05)}<g transform="translate(0 ${r1(0.35 * r)})">${cut(L(S([...sp, ...sq.reverse()]), true, 10), cols, w * 0.8, { seed: 8, in: fill(D([mid(1, 0.55), mid(2, 0.62), mid(3, 0.5), mid(4, 0.66), mid(5, 0.6), [2, 3.4], [2, 0]]), mix(cols, M.night2, 0.28), 0.8) + fill(L(S([[-2, 2.02], [2, 2.1], [2, 2.3], [-2, 2.22]]), true, 10), M.printL, 0.85) + fill(L(S([[-2, 2.4], [2, 2.44], [2, 2.5], [-2, 2.48]]), true, 10), M.printL, 0.7) })}</g></g>`;
  const clapper = `<g transform="translate(0 ${r1(0.1 * r)}) rotate(${r1(-cl)})">${line(`M0 0V${r1(0.72 * r)}`, red, r * 0.05)}${cut(D([[-0.1, 0.62], [-0.14, 0.82], [-0.13, 1.14], [0, 1.24], [0.13, 1.14], [0.14, 0.82], [0.1, 0.62], [0, 0.56]]), mix(M.glass, "#ffffff", 0.25), w * 0.65)}${line(`M${r1(-0.05 * r)} ${r1(0.78 * r)}V${r1(1.02 * r)}`, "#ffffff", r * 0.045)}${paper.replace("translate(0 " + r1(1.72 * r) + ")", `translate(0 ${r1(1.2 * r)})`)}</g>`;
  const star = (a, b, s, v) => { const z = s * v; return z < 0.02 ? "" : fill(L(S([[a, b - z], [a + z * 0.14, b - z * 0.14], [a + z, b], [a + z * 0.14, b + z * 0.14], [a, b + z], [a - z * 0.14, b + z * 0.14], [a - z, b], [a - z * 0.14, b - z * 0.14]]), true, 10), "#ffffff", 0.95); }, tt = o.t ?? 0, tk = (s) => clamp(ring * 1.2 * (0.55 + 0.45 * Math.sin(tt * 19 + s)));
  const knot = cut(D([[-0.15, -1.02], [-0.2, -1.16], [-0.08, -1.3], [0.1, -1.29], [0.2, -1.15], [0.14, -1.01], [0, -0.96]]), red, w * 0.7) + line(D([[-0.08, -1.18], [0.06, -1.2]], false), redL, r * 0.05);
  const cord = o.cord === false ? "" : line(`M0 ${r1(-2.2 * r)}V${r1(-1.2 * r)}`, E.ink, r * 0.11) + line(`M0 ${r1(-2.2 * r)}V${r1(-1.2 * r)}`, red, r * 0.06), tl = (o.tilt ?? 0) + sw;
  const p = (b) => rot(x, y + (b + 2.2) * r, x, y, tl);
  return { svg: `<g transform="rotate(${r1(tl)} ${r1(x)} ${r1(y)}) translate(${r1(x)} ${r1(y + 2.2 * r)})">${cord}${rim}${clapper}${bell}${outline}${line(D([[-0.52, 0.8], [-0.2, 0.86], [0.14, 0.87], [0.5, 0.8]], false), M.glassL, w * 0.5)}${knot}${star(-0.42, -0.6, 0.62, tk(0))}${star(0.74, 0.3, 0.42, tk(2))}${star(0.1, 0.86, 0.36, tk(4))}</g>`, light: "", at: { hang: [x, y], top: p(-1.15), c: p(0), slip: p(4.7) } };
}
// ============================================================ the old man's lamp
export function lampHeld(o = {}) {
  const r = o.r ?? 80, HT = 1.88, t = o.t ?? 0, lit = clamp(o.lit ?? 1), k = flick(t, 9), [x, y] = o.hold ? [o.hold[0], o.hold[1] + HT * r] : [o.x ?? 540, o.y ?? 1140], S = (p) => p.map(([a, b]) => [a * r, b * r]), D = (p, c = true) => P(S(p), c, 0.5, 10), G = (p) => L(S(p), true, 10), w = clamp(r * 0.075, 3, 6), sw = o.swing ?? 0;
  const dead = mix(M.paperRD, M.night2, 0.35), c0 = grey(M.lampP, dead, lit), cL = grey(M.lampPL, mix(dead, M.paperRL, 0.3), lit), cD = grey(M.litD, mix(dead, M.night, 0.4), lit), wd = [M.wood, M.woodL, M.woodDD];
  const front = cut(G([[-0.8, -0.98], [0.46, -1.0], [0.52, 0.92], [-0.9, 0.9]]), c0, w * 0.7, { in: fill(D([[-0.62, -0.6], [-0.7, 0.2], [-0.5, 0.74], [0.02, 0.8], [0.32, 0.4], [0.26, -0.4], [-0.1, -0.78]]), mix(c0, cL, 0.65)) + (lit > 0.03 ? fill(D([[-0.36, 0.5], [-0.44, 0.1], [-0.24, -0.34 - 0.1 * k], [-0.02, 0.06], [-0.04, 0.48], [-0.2, 0.62]]), cL, lit) + fill(D([[-0.28, 0.5], [-0.3, 0.2], [-0.2, -0.08 - 0.12 * k], [-0.1, 0.18], [-0.12, 0.48]]), "#ffffff", 0.9 * lit) : "") }), sideP = cut(G([[0.46, -1.0], [0.92, -0.86], [0.98, 0.78], [0.52, 0.92]]), cD, w * 0.7, { in: fill(G([[0.46, -0.5], [0.72, -0.3], [0.7, 0.5], [0.5, 0.7]]), c0, 0.6) });
  const st = (a, b, c, d, q) => plank(a * r, b * r, c * r, d * r, q * r, { c: wd, ink: w * 0.8, g: 1 }), bow = D([[-0.66, -1.0], [-0.6, -1.5], [-0.3, -1.8], [0.1, -HT], [0.5, -1.74], [0.72, -1.42], [0.74, -0.92]], false);
  const svg = `<g transform="${sw ? `rotate(${r1(sw)} ${r1(x + 0.1 * r)} ${r1(y - HT * r)}) ` : ""}translate(${r1(x)} ${r1(y)})">${front}${sideP}${st(0.94, -0.95, 1.0, 0.95, 0.12)}${st(-0.82, -1.08, -0.92, 1.12, 0.15)}${st(0.47, -1.08, 0.53, 1.14, 0.15)}${st(-0.92, -0.98, 0.56, -1.0, 0.16)}${st(0.46, -1.0, 1.0, -0.85, 0.13)}${st(-0.88, -0.08, 0.5, -0.06, 0.06)}${st(-1.0, 0.92, 0.6, 0.95, 0.19)}${st(0.52, 0.95, 1.05, 0.8, 0.16)}${line(bow, E.ink, r * 0.15)}${line(bow, M.woodL, r * 0.07)}</g>`, hold = [x + 0.1 * r, y - HT * r], c = rot(x, y, hold[0], hold[1], sw);
  return { svg, light: lit > 0.03 ? halo(c[0], c[1], r * 3.6 * k, r * 3.4 * k, HOT, 0.42 * lit) : "", at: { hold, c } };
}
