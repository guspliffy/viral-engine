// The Unquiet Grave: THE PROPS: lantern, onion, knife, candle, supper things, bolt (H1, 22 Dec 2026). Truth: key-I7, I3 (lantern), key-I6 (candle).
// ============================== USAGE ==============================
//   import * as PR from "./legend-ug-props.mjs";      UG.resetIds() and UG.mood() first. Every prop returns { glow, svg, at }: draw glow (a flat disc of light, "" when dark) first, then svg. Screen px; ang deg clockwise.
//   lantern({ x, y (CENTRE of the glass body = the plan's anchor), w (body width), lit 0..1, t, swing (deg, about the ring), halo (radius in w, default 1.05; 0 = none), smoke 0..1 (default: when out) })
//        at { ring (top of the ring: the hand's grip goes here), flame, foot }.  Whole height = 2 w: ring 0.92 w above the centre, foot 0.8 w below.
//   onion({ x, y (CENTRE of the bulb), w, rock (deg: it rolls on its belly, x moves with it), cut 0..1 (0 whole, .15 a wet slit, 1 the halves lie open), wet 0..1, seed })      at { top, foot (what it stands on = y + .44 w), left, right, faceL, faceR (middles of the cut faces) }
//   knife({ x, y (CENTRE), w (length), ang, flip 1 | -1 (1 = tip LEFT, handle right), glint 0..1 (place of the running glint; 0, 1 = none), wet })      at { handle (grip for a hand), tip, heel, edge (middle of the cutting edge) }
//   candle({ x, y (THE FLAME = the plan's anchor), h (flame tip to foot of the holder), lit 0..1, t, lean -1..1 (draught), halo (radius in h, default .28), smoke 0..1 })      at { flame, wick, foot, top }.  lit 0 = red wick point + thread of smoke
//   bowl({ x, y (bottom centre), w, steam 0..1, t })   plate(...)   bread({ x, y, w, slice: true })   jug({ x, y, w })   spoon({ x, y (handle end = the hand's grip), w (length), ang (0 = bowl of the spoon to the right) })
//   bolt({ x, y (centre), w, u 0..1 (0 open, 1 shut), side 1 | -1 (it shuts to the right | left) })      at { knob }
// Pure functions of their arguments.
import * as UG from "./legend-ug-look.mjs";
import { path, rel, poly, stroke, sample, f1, lineW } from "./folklore/cast/ug-hands.mjs";
const { M, E, clamp, lerp, mix, hash } = UG, D = Math.PI / 180;
const wave = (t, s = 0) => 0.5 * Math.sin(t * 7.3 + s) + 0.3 * Math.sin(t * 12.7 + s * 2.1) + 0.2 * Math.sin(t * 19.1 + s);
const frame = (x, y, s, ang = 0, mx = 1) => { const c = Math.cos(ang * D), v = Math.sin(ang * D); return ([a, b, z]) => { const p = a * s * mx, q = b * s, r = [x + p * c - q * v, y + p * v + q * c]; if (z) r.push(z); return r; }; };
const ln = (d, w, col = E.ink, op = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op.toFixed(2)}"` : ""}/>`;
const fl = (d, col, op = 1) => `<path d="${d}" fill="${col}"${op < 1 ? ` opacity="${op.toFixed(2)}"` : ""}/>`;
// a painted form: ink round it, base tone, one hard shadow (the same shape, moved), extra marks inside its outline
function form(d, f, s, w, { mv = [-0.06, -0.06], S = 100, inside = "", n = 0 } = {}) {
  const id = UG.uid("p"); return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${s}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${f1(mv[0] * S)}" y="${f1(mv[1] * S)}" fill="${f}"/>${inside}</g>`;
}
const smokeThread = ([x, y], h, t, a) => { if (a <= 0.02) return ""; const P = Array.from({ length: 8 }, (_, i) => { const v = i / 7; return [x + Math.sin(v * 6.5 - t * 2.1) * h * 0.075 * v + Math.sin(v * 3 + t * 0.7) * h * 0.05 * v, y - v * h]; }); return stroke(P, h * 0.05, { col: mix(M.haze, "#ffffff", 0.45), a: 0.25, b: 0.8, op: 0.6 * a }); };
const disc = ([x, y], r, a, t) => a <= 0.01 ? "" : `<g><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * (1 + 0.025 * wave(t)))}" fill="${E.halo}" opacity="${(0.36 * a).toFixed(3)}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.62 * (1 + 0.03 * wave(t, 2)))}" fill="${E.halo}" opacity="${(0.2 * a).toFixed(3)}"/></g>`;
const flameAt = (T, h, lit, t, lean = 0) => {       // T maps flame units: 0,0 = foot on the wick, 1 = full height up
  const g = Math.pow(lit, 0.7), k = 1 + 0.06 * wave(t), b = lean + 0.07 * wave(t * 0.8, 1), p = ([x, y]) => T([(x + b * y * y) * h * (0.55 + 0.45 * g), -y * h * g * k]);
  return ln(rel([[0, -0.02], [0.2, 0.08], [0.24, 0.3], [0.13, 0.62], [0, 1, 1], [-0.12, 0.62], [-0.23, 0.3], [-0.19, 0.08]].map(p)), Math.max(1.5, h * 0.03), mix(E.flame, E.halo, 0.8)) + fl(rel([[0, -0.02], [0.2, 0.08], [0.24, 0.3], [0.13, 0.62], [0, 1, 1], [-0.12, 0.62], [-0.23, 0.3], [-0.19, 0.08]].map(p)), E.flame) + fl(rel([[0, 0], [0.1, 0.09], [0.11, 0.24], [0, 0.5, 1], [-0.1, 0.24], [-0.1, 0.09]].map(p)), E.flameCore);
};

// ---------- the lantern (key-I7: seen on its corner: roof with holes, two panes with crossed wires, ring)
const LU = ([x, y]) => [(x - 153) / 226, (y - 345) / 226];      // typed in px of the key crop
export function lantern(o) {
  const { x, y, w } = o, t = o.t ?? 0, lit = clamp(o.lit ?? 1), pv = [x, y - 0.92 * w], sw = (o.swing ?? 0), T0 = frame(0, 0, w), c = Math.cos(sw * D), v = Math.sin(sw * D);
  const T = (p) => { const q = T0(LU(p)), a = q[0], b = q[1] + 0.92 * w, r = [pv[0] + a * c - b * v, pv[1] + a * v + b * c]; if (p[2]) r.push(1); return r; }, L = clamp(w * 0.036, 2.2, 9), fk = lit * (1 + 0.09 * wave(t));
  const ir = mix(M.iron, M.ironL, 0.12), irL = mix(M.iron, lit > 0.05 ? E.brassD : M.ironL, 0.5), P = (...a) => poly(a.map(T));
  const g1 = mix(M.glass, mix(E.flame, E.flameCore, 0.25), clamp(fk * 0.95)), g2 = mix(M.glass2, mix(E.flame, E.halo, 0.35), clamp(fk * 0.9)); let s = "";
  // ring behind the cap
  const rc = T([161, 108]), r = 0.235 * w; s += `<circle cx="${f1(rc[0])}" cy="${f1(rc[1])}" r="${f1(r)}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 0.055 + L * 2)}"/><circle cx="${f1(rc[0])}" cy="${f1(rc[1])}" r="${f1(r)}" fill="none" stroke="${irL}" stroke-width="${f1(w * 0.055)}"/>`;
  // body + panes
  s += `<path d="${P([42, 220], [262, 220], [254, 465], [160, 515], [36, 452])}" fill="${ir}" stroke="${E.ink}" stroke-width="${f1(L * 2)}" stroke-linejoin="round"/>`;
  const p1 = [[64, 262], [145, 313], [145, 486], [64, 432]], p2 = [[174, 313], [243, 262], [236, 425], [174, 486]];
  s += fl(P(...p1), g1) + fl(P(...p2), g2);
  if (lit > 0.03) { const id = UG.uid("p"), F = T([122, 432]); s += `<clipPath id="${id}"><path d="${P(...p1)}${P(...p2)}"/></clipPath><g clip-path="url(#${id})"><circle cx="${f1(F[0])}" cy="${f1(F[1] - w * 0.12)}" r="${f1(w * 0.27)}" fill="${E.flameCore}" opacity="${(0.55 * fk).toFixed(2)}"/>${flameAt((p) => [F[0] + p[0], F[1] + p[1]], w * 0.36, lit, t)}</g>`; }
  else s += fl(P([72, 280], [100, 298], [76, 350]), M.ironL, 0.35) + fl(P([232, 280], [214, 294], [230, 340]), M.ironL, 0.25);
  const wire = mix(ir, E.brassD, lit * 0.5); for (const q of [p1, p2]) s += ln(poly([T(q[0]), T(q[2])], false) + poly([T(q[1]), T(q[3])], false), w * 0.02, wire) + ln(P(...q), L * 0.8);
  // foot
  s += `<path d="${P([30, 418], [160, 490], [260, 428], [260, 466], [160, 527], [30, 456])}" fill="${ir}" stroke="${E.ink}" stroke-width="${f1(L * 1.7)}" stroke-linejoin="round"/>` + fl(P([30, 418], [160, 490], [160, 527], [30, 456]), irL) + ln(poly([T([160, 490]), T([160, 527])], false), L * 0.8);
  // roof
  s += `<path d="${P([28, 214], [128, 150], [194, 150], [277, 214], [163, 302])}" fill="${ir}" stroke="${E.ink}" stroke-width="${f1(L * 2)}" stroke-linejoin="round"/>` + fl(P([28, 214], [128, 150], [160, 150], [163, 302]), irL) + ln(poly([T([160, 172]), T([163, 300])], false), L * 0.7);
  for (const [a, b, z] of [[84, 215, 1], [106, 229, 1], [132, 245, 1], [192, 244, 0], [224, 217, 0]]) { const q = T([a, b]); s += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(w * 0.03)}" fill="${lit > 0.05 ? mix(E.ink, E.halo, 0.75 * clamp(fk)) : E.ink}" stroke="${E.ink}" stroke-width="${f1(L * 0.55)}"/>`; }
  s += `<path d="${P([124, 134], [198, 134], [192, 178], [160, 190], [130, 178])}" fill="${irL}" stroke="${E.ink}" stroke-width="${f1(L * 1.7)}" stroke-linejoin="round"/>` + ln(poly([T([127, 158]), T([160, 168]), T([195, 158])], false), L * 0.7) + ln(poly([T([40, 212]), T([126, 157])], false), L * 0.55, lit > 0.05 ? E.brass : M.ironL, 0.85);
  const fm = T([122, 390]), sm = (o.smoke ?? (1 - lit)); if (sm > 0.02) s += smokeThread(T([160, 128]), w * 1.1, t, sm);
  return { glow: disc(fm, w * (o.halo ?? 1.05), (o.halo === 0 ? 0 : lit), t), svg: s, at: { ring: T([161, 55]), flame: fm, foot: T([160, 520]) } };
}

// ---------- the onion
const OR = [[0.03, -0.7], [0.055, -0.58], [0.1, -0.47], [0.25, -0.375], [0.43, -0.22], [0.5, -0.02], [0.455, 0.2], [0.31, 0.36], [0.12, 0.435]];      // right half of the bulb, neck to foot
const OLT = [[-0.03, -0.69], [-0.045, -0.58], [-0.085, -0.47], [-0.24, -0.38], [-0.425, -0.225], [-0.5, -0.02], [-0.46, 0.2], [-0.32, 0.36], [-0.12, 0.435]];
const bulb = (sx = 1, q = 1, dy = 0) => [...OR.map(([a, b]) => [a * sx * q, b * q + dy]), ...OLT.slice().reverse().map(([a, b]) => [a * sx * q, b * q + dy])];
export function onion(o) {
  const { x, y, w } = o, rock = o.rock ?? 0, cut = clamp(o.cut ?? 0), L = clamp(w * 0.028, 2.2, 9), foot = y + 0.44 * w, X = x + rock * D * w * 0.44, wet = clamp(o.wet ?? cut); let s = "";
  const R0 = (T) => { let r = ""; for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.05, l = 0.07 + 0.05 * hash(i * 3.3 + 1); r += stroke([[a * 0.8, 0.42], [a * 1.5, 0.45 + l * 0.4], [a * 2.6, 0.43 + l * 0.55]].map(T), w * 0.022, { col: i % 2 ? E.onionD : M.rootD, a: 0, b: 0.8 }); } return r; };
  const shoot = (T) => fl(rel([[-0.025, -0.62], [-0.05, -0.74], [-0.1, -0.86, 1], [-0.005, -0.76], [0.03, -0.92, 1], [0.045, -0.75], [0.02, -0.62]].map(T)), E.ink) + ln(rel([[-0.02, -0.63], [-0.045, -0.74], [-0.1, -0.86, 1], [-0.005, -0.76], [0.03, -0.92, 1], [0.045, -0.75], [0.02, -0.63]].map(T)), L * 1.6) + fl(rel([[-0.02, -0.6], [-0.045, -0.74], [-0.1, -0.86, 1], [-0.005, -0.76], [0.03, -0.92, 1], [0.045, -0.75], [0.02, -0.6]].map(T)), E.leaf) + stroke([[0.022, -0.66], [0.03, -0.76], [0.028, -0.88]].map(T), w * 0.02, { col: E.leafD });
  // meridians of the dry skin: from the neck round the belly to the foot
  const merid = (T, from, to) => { let r = ""; for (const [m, a, b, c, th] of [[-0.8, 0.12, 0.8, E.onionD, 1], [-0.52, 0.0, 0.93, E.onionD, 1.1], [-0.2, 0.1, 0.72, E.onionD, 0.8], [0.12, 0, 0.95, E.onionD, 1.1], [0.42, 0.06, 0.85, E.onionD, 0.9], [0.7, 0.15, 0.92, E.onionD, 1.1], [-0.66, 0.22, 0.55, E.onionL, 1.5], [-0.36, 0.2, 0.62, E.onionL, 1.9], [0.27, 0.24, 0.5, E.onionL, 1.2]]) { if (m < from || m > to) continue; const P = OR.map(([u, v]) => [u * m, v]), S2 = sample(P, 3), i0 = Math.round(a * (S2.length - 1)), i1 = Math.round(b * (S2.length - 1)); r += stroke([S2[i0], S2[Math.round(lerp(i0, i1, 0.33))], S2[Math.round(lerp(i0, i1, 0.66))], S2[i1]].map(T), w * 0.017 * th, { col: c, a: 0.4, b: 0.5 }); } return r; };
  if (cut <= 0.02) {
    const T = frame(X, foot, w, rock), U = ([a, b, z]) => T([a, b - 0.44, z]);
    s += shoot(U) + R0(U) + form(rel(bulb().map(U)), E.onion, mix(E.onion, E.onionD, 0.75), L, { S: w, mv: [-0.09, -0.055], inside: merid(U, -1, 1) + fl(rel([[-0.02, -0.6], [0.1, -0.45], [0.2, -0.385], [0.09, -0.37], [0.03, -0.31, 1], [-0.03, -0.38], [-0.13, -0.36], [-0.07, -0.47]].map(U)), E.onionD, 0.55) + stroke([[-0.33, -0.2], [-0.385, -0.05], [-0.36, 0.1]].map(U), w * 0.055, { col: "#fff0c8", a: 0.5, b: 0.6 }) });
    return { glow: "", svg: s, at: { top: U([0, -0.68]), foot: [X, foot], left: U([-0.5, 0]), right: U([0.5, 0]), faceL: U([-0.2, 0]), faceR: U([0.2, 0]) } };
  }
  // the two halves: each turns its cut face to us (a half ball: the skin keeps its radius on the far side, the face opens like a door) and tips outward
  const e = cut * cut * (3 - 2 * cut), face = {}, half = (sd) => {
    const op = Math.sin((sd < 0 ? 52 : 45) * D * e), tilt = sd * (sd < 0 ? 24 : 33) * e, cx = X + sd * w * (0.02 + 0.4 * e), T = frame(cx, foot + w * 0.02 * e, w, rock * (1 - e) + tilt), V = ([a, b, z]) => T([a, b - 0.44, z]);
    const side = sd > 0 ? OR : OLT, back = rel([[0, -0.7], ...side, [0, 0.44]].map((p, i, A) => V([p[0], p[1], i === 0 || i === A.length - 1 ? 1 : 0]))), fc = (q) => rel(bulb(op, q, 0.02 * (1 - q)).map(V)); let r = "";
    r += form(back, E.onion, mix(E.onion, E.onionD, 0.75), L, { S: w, mv: [-0.07, -0.05], inside: merid(V, sd > 0 ? 0 : -1, sd > 0 ? 1 : 0) });
    if (op > 0.03) {
      r += fl(fc(1), E.onionIn) + ln(fc(1), L * 1.9) + fl(fc(1), E.onionD) + fl(fc(0.965), E.onionIn);
      const id = UG.uid("p"); r += `<clipPath id="${id}"><path d="${fc(0.965)}"/></clipPath><g clip-path="url(#${id})">${fl(fc(1).replace("M", "M"), mix(E.onionIn, E.milk, 0.65))}`;
      const mv = frame(0, 0, w, 0)([-0.03, -0.045]); r += `<g transform="translate(${f1(mv[0])} ${f1(mv[1])})">${fl(fc(0.97), E.onionIn)}</g>`;
      for (const [q, c, th] of [[0.8, "#b7bf8e", 0.022], [0.62, "#c6cb9c", 0.018], [0.44, "#b7bf8e", 0.018], [0.26, "#a9b67c", 0.016]]) r += ln(fc(q), w * th * lerp(0.4, 1, op), c);
      r += fl(fc(0.13), E.leaf, 0.85) + "</g>";
      if (wet > 0.05) { for (const [a, b, z] of [[-0.24, -0.1, 0.05], [0.18, 0.14, 0.04], [-0.05, 0.27, 0.035], [0.23, -0.18, 0.028]]) { const p = V([a * op, b]); r += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(w * z * wet * op)}" ry="${f1(w * z * 1.15 * wet)}" fill="${E.tear}" stroke="${mix(E.ink, E.tear, 0.35)}" stroke-width="${f1(L * 0.45)}"/><circle cx="${f1(p[0] - w * z * 0.3)}" cy="${f1(p[1] - w * z * 0.4)}" r="${f1(w * z * 0.28 * wet)}" fill="${E.tearL}"/>`; } r += stroke([[-0.36 * op, -0.12], [-0.4 * op, 0.03], [-0.33 * op, 0.19]].map(V), w * 0.035, { col: "#ffffff", a: 0.5, b: 0.5, op: wet }); }
    }
    face[sd] = V([0.05, 0]); return (e < 0.4 ? shoot2(V, sd) : "") + R0(([a, b]) => V([a * 0.4 + sd * 0.05, b])) + r;
  };
  const shoot2 = (V, sd) => fl(rel([[0, -0.62, 1], [sd * 0.03, -0.76], [sd * 0.06, -0.88, 1], [sd * 0.05, -0.74], [sd * 0.04, -0.62]].map(V)), E.leafD);
  const a = half(-1), b = half(1); s += a + b;
  if (cut < 0.3) s += stroke([[X, foot - 1.12 * w], [X + w * 0.008, foot - 0.6 * w], [X, foot - 0.02 * w]], w * 0.035, { col: E.ink, a: 0.2, b: 0.3 });
  return { glow: "", svg: s, at: { top: [X, foot - 1.12 * w], foot: [X, foot], left: [X - w * 0.9, foot - w * 0.4], right: [X + w * 0.9, foot - w * 0.4], faceL: face[-1], faceR: face[1] } };
}

// ---------- the kitchen knife
export function knife(o) {
  const { x, y, w } = o, T = frame(x, y, w, o.ang ?? 0, o.flip ?? 1), L = clamp(w * 0.017, 2, 8), g = clamp(o.glint ?? 0);
  const blade = [[-0.5, 0.012, 1], [-0.36, -0.05], [-0.12, -0.064], [0.14, -0.062, 1], [0.14, 0.066, 1], [0.08, 0.072], [-0.16, 0.062], [-0.36, 0.044]], id = UG.uid("p"), bd = rel(blade.map(T));
  let s = `<clipPath id="${id}"><path d="${bd}"/></clipPath>` + ln(bd, L * 2) + fl(bd, E.steel) + `<g clip-path="url(#${id})">` + fl(rel([[-0.52, 0.02], [-0.3, 0.016], [0, 0.03], [0.16, 0.03], [0.16, 0.1], [-0.5, 0.1]].map(T)), E.steelL) + fl(rel([[-0.4, -0.06], [-0.1, -0.056], [0.16, -0.05], [0.16, -0.08], [-0.4, -0.08]].map(T)), mix(E.steel, E.ink, 0.35));
  for (const [a, b, l] of [[-0.02, -0.012, 0.07], [-0.24, -0.02, 0.05], [0.07, 0.002, 0.04]]) s += stroke([[a, b], [a + l * 0.5, b + 0.004], [a + l, b - 0.002]].map(T), w * 0.007, { col: mix(E.steel, E.ink, 0.4) });      // worn
  if (g > 0.01 && g < 0.99) { const c = lerp(0.2, -0.6, g); s += fl(poly([[c, -0.1], [c + 0.075, -0.1], [c + 0.03, 0.1], [c - 0.045, 0.1]].map(T)), E.glint, 0.95); }
  s += "</g>" + ln(poly([T([0.14, -0.062]), T([0.14, 0.066])], false), L);
  s += form(rel([[0.135, -0.048, 1], [0.26, -0.046], [0.38, -0.05], [0.47, -0.058], [0.505, -0.018], [0.5, 0.05], [0.455, 0.074], [0.38, 0.048], [0.26, 0.05], [0.135, 0.05, 1]].map(T)), M.tableL, M.table, L, { S: w, mv: [-0.004, -0.026], inside: stroke([[0.2, -0.018], [0.31, -0.012], [0.44, -0.026]].map(T), w * 0.007, { col: M.tableD }) + stroke([[0.17, 0.018], [0.27, 0.022], [0.36, 0.016]].map(T), w * 0.007, { col: M.tableD }) });
  for (const a of [0.2, 0.36]) { const p = T([a, 0.002]); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(w * 0.014)}" fill="${E.brass}" stroke="${E.ink}" stroke-width="${f1(L * 0.6)}"/>`; }
  if (g > 0.3 && g < 0.85) { const q = 1 - Math.abs(g - 0.575) / 0.275, p = T([lerp(0.2, -0.6, g) + 0.02, -0.05]), r = w * 0.085 * q, z = r * 0.14; s += `<path d="M${f1(p[0])} ${f1(p[1] - r)}L${f1(p[0] + z)} ${f1(p[1] - z)}L${f1(p[0] + r)} ${f1(p[1])}L${f1(p[0] + z)} ${f1(p[1] + z)}L${f1(p[0])} ${f1(p[1] + r)}L${f1(p[0] - z)} ${f1(p[1] + z)}L${f1(p[0] - r)} ${f1(p[1])}L${f1(p[0] - z)} ${f1(p[1] - z)}Z" fill="${E.glint}"/>`; }
  return { glow: "", svg: s, at: { handle: T([0.33, 0]), tip: T([-0.5, 0.012]), heel: T([0.13, 0.066]), edge: T([-0.14, 0.064]) } };
}

// ---------- the candle (key-I6), typed in px of the key crop round the flame (498, 130), 460 px high
export function candle(o) {
  const { x, y, h } = o, t = o.t ?? 0, lit = clamp(o.lit ?? 1), q = h / 460, T = ([a, b, z]) => { const r = [x + (a - 498) * q, y + (b - 130) * q]; if (z) r.push(1); return r; }, L = clamp(h * 0.0125, 2, 8), P = (...a) => rel(a.map(T)); let s = "";
  const br = lit > 0.05 ? E.brass : mix(E.brass, M.night, 0.45), brD = lit > 0.05 ? E.brassD : mix(E.brassD, M.night, 0.4), brL = lit > 0.05 ? E.brassL : mix(E.brassL, M.night, 0.4), wx = lit > 0.05 ? E.wax : mix(E.wax, M.night2, 0.5), wxD = lit > 0.05 ? E.waxD : mix(E.waxD, M.night, 0.45);
  const c = T([624, 390]); s += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(33 * q)}" fill="none" stroke="${E.ink}" stroke-width="${f1(17 * q + L * 2)}"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(33 * q)}" fill="none" stroke="${br}" stroke-width="${f1(17 * q)}"/><path d="M${f1(c[0] - 26 * q)} ${f1(c[1] - 22 * q)}A${f1(33 * q)} ${f1(33 * q)} 0 0 1 ${f1(c[0] + 14 * q)} ${f1(c[1] - 30 * q)}" fill="none" stroke="${brL}" stroke-width="${f1(5 * q)}" stroke-linecap="round"/>`;
  s += form(P([424, 452, 1], [421, 474], [411, 496, 1], [495, 504], [582, 496, 1], [568, 474], [564, 452, 1]), br, brD, L, { S: h, mv: [-0.03, -0.012] });
  s += form(P([370, 412], [382, 436], [430, 455], [492, 460], [556, 455], [604, 436], [616, 412], [580, 398], [492, 392], [404, 398]), br, brD, L, { S: h, mv: [-0.012, -0.022] }) + fl(P([392, 414], [430, 425], [492, 430], [556, 425], [594, 414], [560, 405], [492, 401], [424, 405]), brD) + stroke([[384, 428], [430, 445], [500, 450]].map(T), 6 * q, { col: brL });
  const melt = 0.5 + 0.5 * Math.sin(t * 0.9), dl = 326 + 4 * melt;
  s += form(P([452, 424, 1], [453, 330], [451, 322], [446, dl], [434, dl - 1], [430, 318], [437, 290], [441, 255], [440, 236], [456, 224], [498, 219], [534, 224], [543, 236], [540, 262], [541, 340], [543, 424, 1], [498, 431]), wx, wxD, L, { S: h, mv: [-0.035, 0], inside: stroke([[474, 236], [476, 270], [488, 292], [494, 278]].map(T), 7 * q, { col: wxD }) + stroke([[498, 250], [496, 330], [504, 356], [514, 340], [512, 316]].map(T), 8 * q, { col: wxD }) + stroke([[459, 250], [462, 320], [462, 400]].map(T), 6 * q, { col: "#fffbe8" }) });
  s += fl(P([452, 233], [498, 225], [534, 232], [500, 241]), lit > 0.05 ? mix(wx, E.flame, 0.35) : wxD);
  const wk = T([498, 190]); s += ln(poly([T([498, 230]), T([499, 210]), wk], false), 8 * q);
  if (lit > 0.02) s += flameAt(([a, b]) => [wk[0] + a, wk[1] + 3 * q + b], 150 * q, lit, t, o.lean ?? 0);
  else s += `<circle cx="${f1(wk[0])}" cy="${f1(wk[1])}" r="${f1(6.5 * q)}" fill="#ff6a2c"/><circle cx="${f1(wk[0] - 1.5 * q)}" cy="${f1(wk[1] - 1.5 * q)}" r="${f1(2.8 * q)}" fill="${E.flameCore}"/>`;
  s += smokeThread([wk[0], wk[1] - 6 * q], h * 0.62, t, o.smoke ?? clamp(1 - lit * 4));
  return { glow: disc(T([498, 135]), h * (o.halo ?? 0.28), o.halo === 0 ? 0 : lit, t), svg: s, at: { flame: T([498, 130]), wick: wk, foot: T([495, 504]), top: T([498, 225]) } };
}

// ---------- supper things
export function bowl(o) {
  const { x, y, w } = o, T = frame(x, y, w), L = clamp(w * 0.022, 2, 7), R = (...a) => rel(a.map(T));
  let s = form(R([-0.5, -0.36], [-0.44, -0.18], [-0.28, -0.05], [-0.2, 0, 1], [0.2, 0, 1], [0.28, -0.05], [0.44, -0.18], [0.5, -0.36], [0.3, -0.3], [-0.3, -0.3]), M.plate, M.plateD, L, { S: w, mv: [-0.07, -0.03], inside: ln(R([-0.47, -0.24], [-0.2, -0.15], [0.2, -0.15], [0.47, -0.24]).replace("Z", ""), w * 0.022, M.jugPat) });
  s += form(R([-0.5, -0.36], [-0.32, -0.42], [0, -0.445], [0.32, -0.42], [0.5, -0.36], [0.32, -0.295], [0, -0.275], [-0.32, -0.295]), M.plate, M.plateD, L, { S: w, mv: [0, 0.02] }) + fl(R([-0.43, -0.355], [-0.26, -0.395], [0, -0.405], [0.26, -0.395], [0.43, -0.355], [0.26, -0.315], [0, -0.3], [-0.26, -0.315]), M.soup) + stroke([[-0.3, -0.36], [-0.1, -0.38], [0.12, -0.38]].map(T), w * 0.018, { col: E.brassL });
  for (const [a, b] of [[-0.12, -0.345], [0.14, -0.35], [0.24, -0.37]]) { const p = T([a, b]); s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(w * 0.045)}" ry="${f1(w * 0.02)}" fill="${E.leaf}"/>`; }
  if (o.steam) for (const a of [-0.14, 0.12]) s += smokeThread(T([a, -0.42]), w * 0.55, (o.t ?? 0) + a * 9, o.steam * 0.6);
  return { glow: "", svg: s, at: { rim: T([0, -0.4]) } };
}
export function plate(o) {
  const { x, y, w } = o, T = frame(x, y, w), L = clamp(w * 0.02, 2, 7), R = (...a) => rel(a.map(T));
  return { glow: "", at: { top: T([0, -0.1]) }, svg: form(R([-0.5, -0.1], [-0.32, -0.165], [0, -0.185], [0.32, -0.165], [0.5, -0.1], [0.34, -0.015], [0, 0], [-0.34, -0.015]), M.plate, M.plateD, L, { S: w, mv: [-0.01, -0.035], inside: ln(R([-0.34, -0.1], [0, -0.145], [0.34, -0.1], [0, -0.055]), w * 0.012, M.jugPat) }) };
}
export function bread(o) {
  const { x, y, w } = o, T = frame(x, y, w, o.ang ?? 0), L = clamp(w * 0.022, 2, 7), R = (...a) => rel(a.map(T)), cr = mix(M.bread, E.wax, 0.7);
  if (o.slice) return { glow: "", at: { grip: T([0, -0.05]) }, svg: form(R([-0.4, 0, 1], [-0.42, -0.36], [-0.5, -0.54], [-0.3, -0.74], [0, -0.78], [0.3, -0.74], [0.5, -0.54], [0.42, -0.36], [0.4, 0, 1]), M.bread, mix(M.bread, M.tableD, 0.5), L * 1.4, { S: w, mv: [-0.03, -0.03], inside: fl(R([-0.32, -0.07], [-0.34, -0.36], [-0.41, -0.53], [-0.25, -0.67], [0, -0.7], [0.25, -0.67], [0.41, -0.53], [0.34, -0.36], [0.32, -0.07]), cr) + [[-0.15, -0.5], [0.12, -0.34], [0.2, -0.56], [-0.1, -0.2]].map((p) => { const q = T(p); return `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${f1(w * 0.035)}" ry="${f1(w * 0.02)}" fill="${M.bread}" opacity=".6"/>`; }).join("") }) };
  return { glow: "", at: { top: T([0, -0.42]) }, svg: form(R([-0.48, -0.03], [-0.5, -0.2], [-0.36, -0.36], [-0.1, -0.43], [0.2, -0.42], [0.42, -0.32], [0.5, -0.16], [0.46, -0.02], [0, 0.01]), M.bread, mix(M.bread, M.tableD, 0.5), L, { S: w, mv: [-0.03, -0.07], inside: [-0.24, 0, 0.24].map((a) => stroke([[a - 0.06, -0.37], [a + 0.02, -0.29], [a + 0.05, -0.17]].map(T), w * 0.055, { col: cr })).join("") + [-0.15, 0.09, 0.33].map((a) => stroke([[a - 0.05, -0.36], [a + 0.02, -0.28], [a + 0.04, -0.2]].map(T), w * 0.016, { col: M.tableD })).join("") }) };
}
export function jug(o) {
  const { x, y, w } = o, T = frame(x, y, w), L = clamp(w * 0.028, 2, 7), R = (...a) => rel(a.map(T)), h = [[0.3, -1.02], [0.6, -1.08], [0.68, -0.8], [0.52, -0.52], [0.36, -0.46]].map(T);
  let s = ln(path(h, false), w * 0.1 + L * 2) + ln(path(h, false), w * 0.1, M.jug);
  s += form(R([-0.3, 0, 1], [-0.46, -0.24], [-0.48, -0.5], [-0.32, -0.82], [-0.3, -1.06], [-0.42, -1.2, 1], [0, -1.15], [0.33, -1.2, 1], [0.3, -1.02], [0.33, -0.82], [0.48, -0.5], [0.46, -0.24], [0.3, 0, 1]), M.jug, mix(M.jug, M.jugPat, 0.35), L, { S: w, mv: [-0.1, -0.03], inside: ln(rel([[-0.5, -0.66], [0, -0.6], [0.5, -0.66]].map(T), false), w * 0.03, M.jugPat) + ln(rel([[-0.5, -0.2], [0, -0.13], [0.5, -0.2]].map(T), false), w * 0.03, M.jugPat) + [-0.3, -0.1, 0.1, 0.3].map((a, i) => fl(R([a, -0.52, 1], [a + 0.07, -0.4], [a, -0.26, 1], [a - 0.07, -0.4]), i % 2 ? M.qgold : M.jugPat)).join("") });
  return { glow: "", svg: s + fl(R([-0.36, -1.18], [0, -1.12], [0.28, -1.18], [0, -1.2]), mix(M.jug, E.ink, 0.6)), at: { grip: T([0.62, -0.8]), lip: T([-0.42, -1.2]) } };
}
export function spoon(o) {
  const T = frame(o.x, o.y, o.w, o.ang ?? 0), L = clamp(o.w * 0.022, 1.8, 6), R = (...a) => rel(a.map(T));
  return { glow: "", at: { bowl: T([0.87, 0]) }, svg: form(R([0, -0.03], [0.3, -0.022], [0.68, -0.026], [0.78, -0.085], [0.9, -0.09], [1, 0], [0.9, 0.09], [0.78, 0.085], [0.68, 0.026], [0.3, 0.022], [0, 0.03]), M.tableL, M.table, L, { S: o.w, mv: [-0.005, -0.02], inside: fl(R([0.79, -0.05], [0.9, -0.055], [0.96, 0], [0.9, 0.055], [0.79, 0.05]), M.tableD, 0.6) }) };
}

// ---------- the bolt
export function bolt(o) {
  const { x, y, w } = o, u = clamp(o.u ?? 0), T = frame(x, y, w, 0, o.side ?? 1), L = clamp(w * 0.016, 2, 7), P = (...a) => poly(a.map(T)), dx = lerp(-0.22, 0.02, u), ir = mix(M.iron, M.ironL, 0.35), box = (a, b, c, d, f = ir) => `<path d="${P([a, b], [c, b], [c, d], [a, d])}" fill="${f}" stroke="${E.ink}" stroke-width="${f1(L * 2)}" stroke-linejoin="round"/>`; let s = "";
  s += box(-0.44, -0.11, 0.2, 0.11, mix(M.iron, M.ironL, 0.12)) + box(0.36, -0.11, 0.5, 0.11, mix(M.iron, M.ironL, 0.12));
  s += form(rel([[-0.3 + dx, -0.045, 1], [0.38 + dx, -0.045, 1], [0.42 + dx, 0], [0.38 + dx, 0.045, 1], [-0.3 + dx, 0.045, 1]].map(T)), mix(M.ironL, E.steel, 0.35), ir, L, { S: w, mv: [0, -0.035] });
  s += form(rel([[-0.13 + dx, -0.03, 1], [-0.07 + dx, -0.03, 1], [-0.065 + dx, 0.1], [-0.05 + dx, 0.15], [-0.1 + dx, 0.19], [-0.15 + dx, 0.15], [-0.135 + dx, 0.1]].map(T)), mix(M.ironL, E.steel, 0.2), ir, L, { S: w, mv: [-0.015, -0.01] });
  for (const a of [-0.36, 0.1, 0.4]) s += box(a, -0.075, a + 0.06, 0.075, ir) + stroke([[a + 0.018, -0.06], [a + 0.016, 0], [a + 0.018, 0.05]].map(T), w * 0.01, { col: M.ironL });
  for (const [a, b] of [[-0.41, -0.085], [-0.41, 0.085], [0.17, -0.085], [0.17, 0.085], [0.48, -0.085], [0.48, 0.085]]) { const p = T([a, b]); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(w * 0.011)}" fill="${M.ironL}"/>`; }
  return { glow: "", svg: s, at: { knob: T([-0.1 + dx, 0.15]) } };
}
