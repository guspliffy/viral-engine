// THE CURUPIRA, ITS HEAD: a burnt wooden face with a jaw that hangs far too long. Designed + coded by Opus (creative director), 24 Dec 2026, from creature-face-v2 / key-i1-v3.
// ============================== USAGE ==============================
//   import { head, inLeaves, hairOnly, hairShadow, faceFull } from "./folklore/cast/curupira-head.mjs";     CU.resetIds() + CU.mood() first, once per frame
//   const H = head({ x, y, h, yaw, pitch, roll, t, ... })  -> { back, front, svg, at: { eyeL, eyeR, mouth, jawTip, crown, neck, brow } }     DRAW ORDER: H.back, (the body), H.front
//      x, y   middle of the face; h = px from the hairline (where the parting is) to the jaw tip at jaw .85. The hair stands .1 h higher and is .8 h wide. CP.VIEWS[..].people.it = [x, y, h]
//      yaw -90..90 (+ = looks to screen right)   pitch (+ = looks down)   roll (+ = tips clockwise)   t seconds (breath, flames; loops of 2 s and 4 s)
//      jaw 0..1 (.85 = how it always hangs; 0 = half open, it never shuts; 1 only in the scare; change it slowly, never with a voice)   throat 0..1 (ember in the throat: 1 while a copied voice speaks, it flickers by itself; the mouth stays still)
//      look [x, y] -1..1 (the two cold points move in their holes)   cracks 0..1 (1)   dim 0..1 (the wood sinks into the dark; eyes, cracks, throat stay)   fire 0..1 (1; 0 = the hair burnt down)
//      lit { from: [x, y] screen px, a: 0..1 } = his pale lantern on the wood, from below or the side   rim 0..1 (1; its own fire on the edges)   wind, calm, len, lick, hair: false (no mane)   lod 0..3 (left out = by h: 200, 330, 800 px; a push that crosses one of these passes a fixed lod, or the detail pops)
//      at: eyeL / eyeR = SCREEN left / right eye (null when turned away), neck = where the neck enters the skull (lay the end of the body's neck here, about .2 h wide), brow, crown (top of the skull)
//   faceFull({ t, u 0..1, throat, lit, x, y, h, ... })  -> svg      shot 12C at CP.VIEWS.FACE (its numbers are the defaults): the richest picture. u = the slow push of the jaw (.85 -> 1) and the head coming nearer
//   inLeaves({ x, y, k, open 0..1, throat, t, look })  -> svg       states 0 and 1 (4B, 6B), draw it INTO the black hole between the leaves; k = px like h of head(). open 0 = only two points, 1 = teeth and ember too. The face itself never shows
//   hairOnly({ x, y, h, t, near 0..1, yaw, roll })  -> svg          state 5 (13): in the dark only the burning mane and two points; near 0 = far off and small (.4 h, dark red), 1 = h
//   hairShadow({ x, y, h, t, yaw, roll, col, a })  -> svg           flat shadow of head + mane with moving edges (21B); yaw 72 by itself, so that the hanging jaw and the teeth show
//   The mouth never grins, never moves with a voice. No light blobs: put its orange light on the set yourself.
// ===================================================================
import * as CU from "../../legend-cu-look.mjs";
import * as CP from "../../legend-cu-plan.mjs";
import { mane, sparks, frame, lodOf, smooth, line } from "./curupira-fire.mjs";
const { M, E, INK, lerp, clamp, mix, uid } = CU;
const D2R = Math.PI / 180, TAU = Math.PI * 2, f1 = (v) => Math.round(v * 10) / 10, P2 = (p) => `${f1(p[0])} ${f1(p[1])}`;
const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453; return s - Math.floor(s); };
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const poly = (p) => line(p, true);
const fill = (d, c, a = 1) => (d ? `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
const inked = (d, c, w, col = INK) => `<path d="${d}" fill="${c}" stroke="${col}" stroke-width="${f1(w)}" stroke-linejoin="round" paint-order="stroke"/>`;
const clip = (d, inner) => { if (!inner) return ""; const id = uid("h"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const area = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };
// tapered stroke through points: thick in the middle (or at the start), pointed at the ends
function stroke(p, w, mode = 0) {
  if (p.length < 2) return ""; const A = [], B = [], N = p.length - 1;
  p.forEach((c, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / N, k = w / 2 * (mode === 1 ? 1 - u : Math.sin(Math.PI * clamp(u * .9 + .05)) ** .7) * (mode === 2 ? 1.05 : 1), nx = -(b[1] - a[1]) / l * k, ny = (b[0] - a[0]) / l * k; A.push([c[0] + nx, c[1] + ny]); B.unshift([c[0] - nx, c[1] - ny]); });
  return mode === 2 ? smooth(A) + "L" + smooth(B).slice(1) + "z" : poly([...A, ...B]);
}

// ---------------------------------------------------------------- the skull as a surface: half width, front, back at every height (unit = h)
const ROW = [[-.6, .03, .02, .03], [-.57, .1, .09, .12], [-.52, .15, .145, .18], [-.42, .195, .19, .225], [-.32, .21, .222, .235], [-.27, .214, .24, .235], [-.2, .222, .185, .22], [-.13, .232, .2, .19], [-.06, .205, .222, .12], [-.015, .165, .25, .06], [.04, .138, .245, .0]];
const row = (y) => { let i = 0; while (i < ROW.length - 2 && ROW[i + 1][0] < y) i++; const A = ROW[i], B = ROW[i + 1], u = clamp((y - A[0]) / (B[0] - A[0])); return [1, 2, 3].map((k) => lerp(A[k], B[k], u)); };
const EX = 2 / 2.35, sp = (v) => Math.sign(v) * Math.abs(v) ** EX;
const azOf = (x, y) => { const q = clamp(x / row(Math.max(y, -.5))[0], -1, 1); return Math.sign(q) * Math.asin(Math.abs(q) ** (1 / EX)) / D2R; };
const skull = (a, y, r = 1) => { const [w, f, b] = row(y), s = sp(Math.sin(a * D2R)), c = sp(Math.cos(a * D2R)); return [w * s * r, y, (c > 0 ? f : b) * c * r]; };

export function head(o) {
  const { h, yaw = 0, t = 0, jaw = .85, throat = .25, look = [0, 0], cracks = 1, dim = 0, rim = 1, lit = null, fire = 1, glass = 1 } = o, lod = o.lod ?? lodOf(h), F = frame(o), S = h / 440;
  const lw = Math.max(2, h * .0105), lwi = lw * .5, breath = .5 + .5 * Math.sin(TAU * t / 4), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R);
  // light: from above in front (moon), or from his lantern
  let LV = [-.42, -.6, .68], la = 0; const mid = F.P(0, 0, .1);
  if (lit) { const dx = lit.from[0] - mid[0], dy = lit.from[1] - mid[1], l = Math.hypot(dx, dy) || 1; la = clamp(lit.a ?? 1); LV = [lerp(LV[0], dx / l * .85, la), lerp(LV[1], dy / l * .85, la), lerp(LV[2], .5, la)]; }
  const dk = (c) => mix(c, "#07070b", dim * .94), ash = mix(M.barkL, M.ash, .5), lamp = (c, k) => mix(c, E.lampPool, la * k);
  const RAMP = [M.barkD, M.barkS, mix(M.bark, M.ash, .06), mix(mix(M.bark, M.barkL, .6), M.ash, .12), mix(M.barkL, M.ash, .4), mix(M.barkL, M.ash, .85)].map((c, i) => dk(lamp(c, [0, .02, .06, .12, .2, .3][i]))), HI = dk(lamp(mix(M.ash, "#b0a398", .35), .5)), RIM = dk(mix(M.barkR, E.flameO, .35)), GAP = dk(M.barkD);
  // what of the surface can be seen: azimuth range per height
  const seen = new Map(), range = (y) => { const k = Math.round(y * 100); if (seen.has(k)) return seen.get(k); let A = 0, B = 0, a0 = 9, b0 = -9; for (let i = -92; i <= 92; i += 4) { const a = -yaw + i, p = skull(a, k / 100), X = p[0] * cy + p[2] * sy; if (X > b0) { b0 = X; B = a; } if (X < a0) { a0 = X; A = a; } } const r = [A, B]; seen.set(k, r); return r; };
  const vis = (a, y) => { const [A, B] = range(y); return clamp(a, A, B); };
  // a point of the face: [x, y] as seen from the front, or { a, y } = azimuth on the side. r = how far it stands off the skull
  const onA = (a, y, r = 1) => F.P(...skull(vis(a, y), y, r)), on = (q, r = 1) => (Array.isArray(q) ? onA(azOf(q[0], q[1]), q[1], r) : onA(q.a, q.y, r));
  const sides = (P) => P.map((q) => (Array.isArray(q) ? { a: azOf(q[0], q[1]), y: q[1], x: q[0] } : q));
  // charred edge: long straight pieces with small bites
  const rough = (P, seed, amp = .006, per = .045) => { const Q = [], L = sides(P); L.forEach((p, i) => { const q = L[(i + 1) % L.length], len = Math.hypot((q.a - p.a) * .0036, q.y - p.y), n = Math.max(1, Math.round(len / per / [2.4, 2, 1.35, 1][lod])); for (let j = 0; j < n; j++) { const u = j ? (j + (rnd(seed + i, j) - .5) * .6) / n : 0, b = j ? (rnd(seed + i * 3, j + 9) - .62) * 2 * amp : 0; const dx = (q.a - p.a) * .0036, dy = q.y - p.y, l = len || 1; Q.push({ a: lerp(p.a, q.a, u) - dy / l * b / .0036, y: lerp(p.y, q.y, u) + dx / l * b }); } }); return Q; };
  const RD = F.rot([0, 0, 1]);
  const shade = (a, y) => { const e = 4, p = skull(a - e, y), q = skull(a + e, y), u = skull(a, y - .03), v = skull(a, y + .03), T = [q[0] - p[0], 0, q[2] - p[2]], V = [v[0] - u[0], v[1] - u[1], v[2] - u[2]]; let nn = [T[1] * V[2] - T[2] * V[1], T[2] * V[0] - T[0] * V[2], T[0] * V[1] - T[1] * V[0]]; const l = Math.hypot(...nn) || 1; nn = F.rot(nn.map((c) => c / l)); if (nn[2] < 0) nn = nn.map((c) => -c); return (nn[0] * LV[0] + nn[1] * LV[1] + nn[2] * LV[2]) / Math.hypot(...LV); };
  // many thin marks: real tapered shapes close up, plain lines from further away (a third of the size)
  const tk = (p, w) => (lod > 2 ? stroke(p, w) : line(p)), ink2 = (d, c, w) => (lod > 2 ? fill(d, c) : d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w * .8)}"/>` : "");
  // one charred plate
  function slab(scr, tone, seed, op = {}) {
    const A = Math.abs(area(scr)); if (A < 3 * S * S) return "";
    const d = poly(scr), c = scr.reduce((s, p) => [s[0] + p[0] / scr.length, s[1] + p[1] / scr.length], [0, 0]), q = clamp(tone, 0, 4.4), i = Math.floor(q), base = mix(RAMP[i], RAMP[Math.min(5, i + 1)], q - i), low = mix(RAMP[Math.max(0, i - 1)], RAMP[i], .35), hi = mix(base, RAMP[Math.min(5, i + 1)], .8);
    const size = Math.sqrt(A), ll = Math.hypot(LV[0], LV[1]) || 1, sx = -LV[0] / ll, sy2 = -LV[1] / ll, off = Math.min(size * .2, h * .03);
    let inn = "";
    if (lod > 0) { // hard shadow shape on the side away from the light
      const lt = scr.map((p, j) => { const m = off * (.55 + .9 * rnd(seed, j)), out = (p[0] - c[0]) * sx + (p[1] - c[1]) * sy2 > 0 ? 1 : -.4; return [p[0] - sx * m * out, p[1] - sy2 * m * out]; });
      inn += fill(poly(lt), base);
    }
    if (op.grain) inn += op.grain(base, low, hi);
    if (lod > 0) { // light on the edges that look to the light, its own fire on the outer edges
      let L = "", R = ""; const N = scr.length, sg = area(scr) > 0 ? 1 : -1, w = lwi * (lod > 1 ? 1 : 1.3), nr = scr.map((p, k) => { const e = scr[(k + 1) % N], l = Math.hypot(e[0] - p[0], e[1] - p[1]) || 1; return [(e[1] - p[1]) / l * sg, -(e[0] - p[0]) / l * sg]; });
      const runs = (ok, max, k0, wd) => { let D = "", run = []; const st = Math.max(0, nr.findIndex((n, k) => !ok(n, k))); const end = () => { if (run.length > 1) { const len = run.reduce((a, p, k) => a + (k ? Math.hypot(p[0] - run[k - 1][0], p[1] - run[k - 1][1]) : 0), 0); if (len > h * .02) D += stroke(run, wd); } run = []; }; for (let q = 0; q <= N; q++) { const k = (st + q) % N, n = nr[k]; if (q < N && ok(n, k) && run.length <= max) { const e = scr[(k + 1) % N], p = scr[k]; if (!run.length) run.push([p[0] - n[0] * k0, p[1] - n[1] * k0]); run.push([e[0] - n[0] * k0, e[1] - n[1] * k0]); } else end(); } return D; };
      L = runs((n, k) => n[0] * -sx + n[1] * -sy2 > .3 && rnd(seed, k + 30) > .12, 5, w * 1.5, w * 1.7);
      if (rim > 0) R = runs((n, k) => { const s2 = Math.sign(scr[k][0] - mid[0]); return n[0] * s2 > .2 && Math.abs(scr[k][0] - mid[0]) > h * .1; }, 8, w * 1.5, w * (lod > 1 ? 1.7 : 2.3) * rim);
      inn += fill(L, HI, .8) + fill(R, RIM);
      if (lod > 2 && cracks > 0 && rnd(seed, 91) < .55) { const k0 = Math.floor(rnd(seed, 92) * N), g = clamp(.5 + .5 * Math.sin(TAU * t / 4 + seed * 2.3)) * cracks, q = Array.from({ length: 4 }, (_, k) => { const p = scr[(k0 + k) % N], n = nr[(k0 + k) % N]; return [p[0] - n[0] * w * .8, p[1] - n[1] * w * .8]; }); inn += fill(stroke(q, w * 2.2), mix(E.emberD, E.ember, g)) + fill(stroke(q.slice(1, 3).concat([[lerp(q[2][0], q[3][0], .5), lerp(q[2][1], q[3][1], .5)]]), w * .9 * g), E.emberCore); }
    }
    if (!inn) return inked(d, base, op.lw ?? lw); const id = uid("s"); return inked(d, low, op.lw ?? lw).replace("<path", `<path id="${id}"`) + `<clipPath id="${id}c"><use href="#${id}"/></clipPath><g clip-path="url(#${id}c)">${inn}</g>`;
  }
  // grain lines along a direction, in face coordinates
  const grainOf = (P, seed, op) => (base, low, hi) => {
    if (lod < 1) return ""; const L = sides(P), a0 = Math.min(...L.map((p) => p.a)), a1 = Math.max(...L.map((p) => p.a)), y0 = Math.min(...L.map((p) => p.y)), y1 = Math.max(...L.map((p) => p.y)), dir = op.dir ?? 90, W = (a1 - a0) * .0036, H = y1 - y0, dx = Math.cos(dir * D2R), dy = Math.sin(dir * D2R), span = Math.abs(W * dy) + Math.abs(H * dx), leng = Math.abs(W * dx) + Math.abs(H * dy), n = Math.max(1, Math.round(span / [0, .05, .036, .0125][lod])); let D = "", G = "";
    for (let j = 0; j < n; j++) { const v = ((j + .2 + .6 * rnd(seed, j)) / n - .5) * span, u0 = -.55 + .5 * rnd(seed, j + 7), u1 = u0 + .35 + .5 * rnd(seed, j + 8), m = lod > 2 ? 6 : 3, pts = []; for (let i = 0; i <= m; i++) { const u = lerp(u0, u1, i / m) * leng, w = v + (op.bow ?? 0) * (u / leng) ** 2 * span + .005 * Math.sin(u * 38 + seed + v * 12); pts.push(onA((a0 + a1) / 2 + (u * dx - w * dy) / .0036, (y0 + y1) / 2 + u * dy + w * dx, op.r ?? 1)); } if (j % 3 === 1) G += tk(pts, lwi * .75); else D += tk(pts, lwi * (j % 3 ? 1 : 1.7)); }
    let K = "";
    if (lod > 1) { const m = Math.round(W * H / [1, 1, .0013, .00034][lod]); for (let j = 0; j < m; j++) { const a = lerp(a0, a1, .06 + .88 * rnd(seed, j + 200)), y = lerp(y0, y1, .06 + .88 * rnd(seed, j + 230)), l = .004 + .007 * rnd(seed, j + 260); K += tk([onA(a + dy * l / .0036, y - dx * l, op.r ?? 1), onA(a, y + .0015, op.r ?? 1), onA(a - dy * l / .0036, y + dx * l, op.r ?? 1)], lwi * (.7 + rnd(seed, j + 290))); } }
    return ink2(D, mix(low, GAP, .6), lwi * 1.2) + ink2(G, hi, lwi * .75) + ink2(K, mix(low, GAP, .75), lwi * 1.1);
  };
  const plate = (P, seed, op = {}) => { const Q = rough(P, seed, op.amp ?? .006), L = sides(P), r = op.r ?? 1.02, scr = Q.map((q) => onA(q.a, q.y, r)), ca = L.reduce((s, p) => s + p.a, 0) / L.length, cY = L.reduce((s, p) => s + p.y, 0) / L.length, [A, B] = range(cY); if (ca < A - 16 || ca > B + 16) { if (L.every((p) => p.a < A) || L.every((p) => p.a > B)) return ""; } return slab(scr, 1.55 + 2.4 * shade(vis(ca, cY), cY) + (op.t ?? 0) + (rnd(seed, 77) - .5) * .5, seed, { grain: grainOf(P, seed, op) }); };
  // a crack with ember in it: it breathes, never all of them together
  const crack = (P, seed, w = 1, op = {}) => { const L = sides(P), Q = []; for (let i = 0; i < L.length - 1; i++) { const n = 2; for (let j = 0; j < n; j++) { const u = j / n; Q.push(onA(lerp(L[i].a, L[i + 1].a, u) + (j ? (rnd(seed, i) - .5) * 4 : 0), lerp(L[i].y, L[i + 1].y, u), op.r ?? 1.02)); } } Q.push(onA(L[L.length - 1].a, L[L.length - 1].y, op.r ?? 1.02)); return ember(Q, seed, w); };
  const ember = (Q, seed, w = 1) => { const span = Math.max(...Q.map((p) => p[0])) - Math.min(...Q.map((p) => p[0])) + Math.max(...Q.map((p) => p[1])) - Math.min(...Q.map((p) => p[1])); if (span < h * .012) return ""; if (cracks < .02) return fill(stroke(Q, lw * w * 1.6), INK); const g = cracks * (.55 + .45 * Math.sin(TAU * t / 4 + seed * 1.7)), k = lw * w; return fill(stroke(Q, k * 2.3, 0), INK) + fill(stroke(Q, k * 1.35, 0), mix(E.emberD, E.ember, .35 + .65 * g)) + (lod > 0 && g > .12 ? fill(stroke(Q.slice(0, Math.max(3, Math.ceil(Q.length * .8))), k * .62 * (.4 + .6 * g), 0), mix(E.ember, E.emberCore, g)) : ""); };
  // free splinter: base on the skull, stands off
  const splinter = (q, ax, ay, len, w, seed, hot = 0) => { const p = Array.isArray(q) ? { a: azOf(q[0], q[1]), y: q[1] } : q, [A, B] = range(p.y); if (p.a < A - 6 || p.a > B + 6) return ""; const a = onA(p.a - w / .0072, p.y, 1), b = onA(p.a + w / .0072, p.y + w * .4, 1), s0 = skull(p.a, p.y, 1), tip = F.P(s0[0] + ax * len, s0[1] + ay * len, s0[2] * (1 + len * .8)), m = [lerp((a[0] + b[0]) / 2, tip[0], .55) + (rnd(seed, 1) - .5) * w * h * .8, lerp((a[1] + b[1]) / 2, tip[1], .55)]; const g = hot ? Math.max(0, Math.sin(TAU * t / 4 + seed)) * cracks : 0; return inked(poly([a, [m[0] - w * h * .22, m[1]], tip, [m[0] + w * h * .22, m[1]], b]), RAMP[3], lw * .8) + fill(poly([a, [m[0] - w * h * .2, m[1]], tip, m]), RAMP[4]) + (g > .05 ? fill(poly([m, tip, [m[0] + w * h * .2, m[1]]]), mix(RAMP[3], E.ember, g)) : ""); };

  // ---------------- skull base (dark gaps between the plates)
  const C0 = F.P(0, -.3, 0), rays = 64, rad = new Array(rays).fill(0), mesh = []; for (let y = -.6; y <= -.03; y += .038) { const r = []; for (let a = -180; a < 180; a += 12) r.push(F.P(...skull(a, y, 1.0))); mesh.push(r); }
  mesh.forEach((r) => r.forEach((p, i) => { const q = r[(i + 1) % r.length]; for (let k = 0; k <= 3; k++) { const X = lerp(p[0], q[0], k / 4) - C0[0], Y = lerp(p[1], q[1], k / 4) - C0[1], g = Math.floor(((Math.atan2(Y, X) / TAU) + 1) % 1 * rays) % rays; rad[g] = Math.max(rad[g], Math.hypot(X, Y)); } }));
  for (let i = 0; i < rays; i++) if (!rad[i]) rad[i] = (rad[(i + rays - 1) % rays] + rad[(i + 1) % rays]) / 2;
  const base = rad.map((r, i) => { const a = (i + .5) / rays * TAU, q = r * (1 + (rnd(i, 5) - .6) * .02); return [C0[0] + Math.cos(a) * q, C0[1] + Math.sin(a) * q]; });

  // ---------------- jaw: hangs, sways, a little crooked
  const sway = 1 + .014 * Math.sin(TAU * t / 4 + 1), jy = (lerp(.28, .425, jaw / .85) - .385) * 1 * sway, tilt = .05 + .012 * Math.sin(TAU * t / 4), JP = (b, y, r = 1) => { const s = Math.sin(b * D2R), c = Math.cos(b * D2R), w = lerp(.152, .09, clamp((y - .3) / .2)) * r, X = w * s, Y = y + jy + X * tilt, Z = .005 + (.19 - .04 * clamp(jaw)) * c * r; return F.P(X, Y, Z); };
  const jawVis = (b) => { const v = -yaw; return clamp(b, v - 95, v + 95); };
  // ---------------- mouth: a black sock between the boards
  const sockRow = (v) => { const y = lerp(-.02, .41 + jy, v), w = lerp(.138, .112, v), R = []; for (let a = -90; a <= 90; a += 30) R.push(F.P(w * Math.sin(a * D2R), y + w * Math.sin(a * D2R) * tilt * v, lerp(.075, .08, v) - Math.cos(a * D2R) * .13 * (1 - .8 * sm(.55, 1, v)))); return R; };
  const sr = [], sl = []; for (let i = 0; i <= 8; i++) { const R = sockRow(i / 8); let a = R[0], b = R[0]; for (const p of R) { if (p[0] < a[0]) a = p; if (p[0] > b[0]) b = p; } sl.push(a); sr.unshift(b); }
  const sock = [...sl, ...sr], sockD = poly(sock);
  const flick = throat * (.72 + .28 * Math.sin(TAU * t * 3.5 + 1) * Math.sin(TAU * t * 2 + 2)), TH = F.P(.004, .27 + jy * .6, -.05);
  let mouth = fill(sockD, E.hole), thr = "";
  if (lod > 0 && glass > .02) { // ribs of the throat, lit from below by the ember
    for (let i = 0; i < 5; i++) { const y = .03 + i * .055 + jy * .3, w = .1 - i * .008, R = []; for (let a = -75; a <= 75; a += 25) R.push(F.P(w * Math.sin(a * D2R), y + .022 * Math.cos(a * D2R) * (1 + i * .4), .03 - Math.cos(a * D2R) * .1)); thr += fill(stroke(R, h * .012, 2), mix(E.hole, mix(M.barkS, E.emberD, .75 * flick), (.35 + .1 * i + .35 * flick * i / 4) * glass)); }
    const id = uid("t"), R = h * (.07 + .11 * flick); thr += `<radialGradient id="${id}"><stop offset="0" stop-color="${E.ember}" stop-opacity="${((.35 + .6 * flick) * glass).toFixed(2)}"/><stop offset=".45" stop-color="${E.emberD}" stop-opacity="${((.2 + .4 * flick) * glass).toFixed(2)}"/><stop offset="1" stop-color="${E.emberD}" stop-opacity="0"/></radialGradient><ellipse cx="${f1(TH[0])}" cy="${f1(TH[1])}" rx="${f1(R * .8)}" ry="${f1(R)}" fill="url(#${id})"/>`;
  }
  const lump = (dx, dy, r, c, sd) => fill(poly(Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU, q = r * h * (.7 + .6 * rnd(sd, i)); return [TH[0] + dx * h + Math.cos(a) * q, TH[1] + dy * h + Math.sin(a) * q * .8]; })), c);
  if (glass > .02) thr += lump(0, 0, .03 * glass, mix(E.emberD, E.ember, flick), 1) + lump(.028, .012, .017, mix(E.emberD, E.flameO, flick), 2) + lump(-.024, .014, .014, E.emberD, 3) + lump(.002, .004, .014 * (.5 + flick), mix(E.ember, E.emberCore, flick), 4);
  mouth += clip(sockD, thr);

  if (o.blank) { // only a dark shape with two points (or a flat shadow)
    const c = o.blank === true ? "#07070b" : o.blank, jw = [[-92, .3], [-60, .4], [-40, .47], [-10, .5], [20, .495], [50, .46], [70, .4], [92, .3]].map(([b, y]) => JP(clamp(b, -yaw - 95, -yaw + 95), y, 1.05)), bd = [-1, 1].flatMap((s) => [.075, .005].map((z) => poly([[-.2, -.18], [-.21, .05], [-.175, .22 + jy * .5], [-.13, .42 + jy], [.03, .42 + jy], [.03, -.18]].map(([X, Y]) => F.P(X * s, Y, z))))),
      spk = o.blank === true ? "" : [[-60, .1], [-35, .06], [-12, .14], [14, .08], [38, .12], [62, .06]].map(([b, l], i) => { const e = (k) => [.146 * Math.sin((b + k) * D2R), 0, .07 + .178 * Math.cos((b + k) * D2R)], [px, py, pz] = e(0), q = -.055 * Math.abs(b / 90) ** 2 + .4; return poly([F.P(...e(-15)), F.P(px, py + l, pz), F.P(...e(15))]) + poly([JP(b - 14, q, .95), JP(b + 5, q - l * 1.1, 1), JP(b + 18, q, .95)]); }).join(""), mn = o.hair === false ? { back: "", front: "" } : mane({ ...o, lod, fire, flat: o.blank === true ? undefined : c });
    const dot = (cx, cy2, r) => { const a = azOf(cx, cy2), [A, B] = range(cy2); if (o.eyes === false || a < A - 4 || a > B + 4) return null; const p = onA(a, cy2, .93), id = uid("e"), R = Math.max(1.6, h * r); return { at: [p[0], p[1]], s: `<radialGradient id="${id}"><stop offset="0" stop-color="${E.ember}" stop-opacity=".55"/><stop offset="1" stop-color="${E.emberD}" stop-opacity="0"/></radialGradient><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(R * 4.2)}" fill="url(#${id})"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(R)}" fill="${E.point}"/>` }; }, d1 = dot(-.108, -.216, .0072), d2 = dot(.112, -.19, .0086);
    const front = [poly(base), sockD, poly(jw), ...bd, spk].map((d) => fill(d, c)).join("") + mn.front + (d1?.s ?? "") + (d2?.s ?? ""); return { back: mn.back, front, svg: mn.back + front, at: { eyeL: d1?.at ?? null, eyeR: d2?.at ?? null, mouth: F.P(0, .2, .1).slice(0, 2), jawTip: JP(0, .5).slice(0, 2), crown: F.P(0, -.6, 0).slice(0, 2), neck: F.P(0, .02, -.13).slice(0, 2), brow: F.P(0, -.3, .22).slice(0, 2) } };
  }
  // ---------------- teeth: wet green glass
  const tooth = (b0, b1, tip, seed, broke = 0) => {
    const w = Math.hypot(b1[0] - b0[0], b1[1] - b0[1]), c = [(b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2], len = Math.hypot(tip[0] - c[0], tip[1] - c[1]) || 1, ax = [(tip[0] - c[0]) / len, (tip[1] - c[1]) / len], nx = [-ax[1], ax[0]], hw = Math.max(w * .6, len * .135), bow = (rnd(seed, 1) - .5) * len * .16, Q = (u, v) => [c[0] + ax[0] * len * u + nx[0] * (v * hw + bow * Math.sin(u * 2.6)), c[1] + ax[1] * len * u + nx[1] * (v * hw + bow * Math.sin(u * 2.6))];
    const A = broke ? [Q(-.08, -1), Q(.3, -1.02), Q(.62, -.66), Q(.7, -.2), Q(.55, .1), Q(.78, .5), Q(.3, .98), Q(-.08, 1)] : [Q(-.08, -1), Q(.2, -1.08), Q(.55, -.68), Q(.85, -.24), Q(1, 0), Q(.85, .22), Q(.55, .7), Q(.2, 1.06), Q(-.08, 1)];
    const d = broke ? poly(A) : smooth(A.slice(0, 5)) + smooth(A.slice(4)).replace("M", "L") + "Z", gk = (c, k) => mix(E.hole, c, k * glass), dT = gk(E.toothD, .75 - dim * .3), dB = gk(E.tooth, 1 - dim * .3);
    let inn = fill(poly([Q(-.1, -.15), Q(.45, -.12), Q(.95, -.05), Q(1, -1), Q(-.1, -1.4)]), dT);
    if (lod > 0) inn += fill(poly([Q(.02, .38), Q(.5, .3), Q(.82, .12), Q(.6, .52), Q(.1, .86)]), gk(mix(E.tooth, E.toothL, .5), 1)) + fill(poly([Q(-.1, -2), Q(-.1, 2), Q(.12, 1.3), Q(.06, 0), Q(.16, -1.3)]), gk(E.toothD, .5));
    if (lod > 2) inn += fill(stroke([Q(.2, -.55), Q(.5, -.42), Q(.78, -.2)], hw * .16), gk(E.tooth, 1));
    const gl = broke ? "" : fill(poly([Q(.2, .42), Q(.36, .56), Q(.52, .36), Q(.36, .3)]), gk(E.glint, 1));
    return inked(d, dB, lw * .85) + clip(d, inn + gl);
  };
  // upper: [angle on the arch, width, length, lean, broken]
  const UP = [[-74, .026, .055, -.01], [-56, .03, .085, .008], [-39, .034, .135, -.012], [-23, .026, .05, .006, 1], [-8, .032, .1, .012], [8, .036, .165, -.008], [25, .028, .07, .014], [41, .032, .12, -.02], [58, .027, .045, .004, 1], [74, .028, .09, .012]];
  const LO = [[-82, .026, .05, -.01], [-62, .03, .1, -.02], [-42, .028, .06, .006, 1], [-24, .034, .13, -.012], [-6, .026, .055, .01], [11, .032, .1, .016], [30, .036, .145, .006], [50, .026, .05, .0, 1], [66, .03, .115, .024], [84, .024, .05, .01]];
  const arch = (b) => [.146 * Math.sin(b * D2R), -.012, .07 + .178 * Math.cos(b * D2R)], upper = UP.map(([b, w, l, e, br], i) => { const q = (d) => { const p = arch(b + d / .16 / 2 / D2R); return F.P(...p); }, c = arch(b); return { z: F.P(...c)[2], s: tooth(q(-w), q(w), F.P(c[0] * .97 + e, c[1] + l, c[2] - .012 - l * .12), 10 + i, br) }; });
  const lower = LO.map(([b, w, l, e, br], i) => { const b0 = JP(b - w / .13 / 2 / D2R, .392 - .055 * Math.abs(b / 90) ** 2, .93), b1 = JP(b + w / .13 / 2 / D2R, .392 - .055 * Math.abs(b / 90) ** 2, .93), c = JP(b, .392 - .055 * Math.abs(b / 90) ** 2, .93), T = JP(b, .392 - .055 * Math.abs(b / 90) ** 2 - l, .98), ex = F.rot([e, 0, .01]); return { z: c[2], s: tooth(b0, b1, [T[0] + ex[0] * h, T[1] + ex[1] * h], 30 + i, br) }; });
  const byZ = (L) => L.sort((a, b) => a.z - b.z).map((v) => v.s).join("");
  // jaw plates
  const jplate = (B, seed, tn = 0) => { const Q = []; B.forEach((p, i) => { const q = B[(i + 1) % B.length], n = lod > 1 ? 3 : 2; for (let j = 0; j < n; j++) { const u = j / n; Q.push(JP(jawVis(lerp(p[0], q[0], u) + (j ? (rnd(seed, i * 4 + j) - .5) * 5 : 0)), lerp(p[1], q[1], u) + (j ? (rnd(seed, i * 4 + j + 50) - .5) * .008 : 0), 1.04)); } }); const cb = B.reduce((s, p) => s + p[0], 0) / B.length, a = cb * D2R, nn = F.rot([Math.sin(a), .1, Math.cos(a)]), z = JP(cb, .42)[2], g = (nn[0] * LV[0] + nn[1] * LV[1] + nn[2] * LV[2]) / Math.hypot(...LV); if (nn[2] < -.35) return { z, s: "" };
    const gr = (bs, lo, hi) => { let D = "", G = ""; const b0 = Math.min(...B.map((p) => p[0])), b1 = Math.max(...B.map((p) => p[0])), n = Math.round((b1 - b0) / [99, 14, 7, 4][lod]); for (let j = 0; j < n; j++) { const b = lerp(b0, b1, (j + .5) / n), y0 = .33 + .1 * rnd(seed, j), p = [0, .33, .66, 1].map((u) => JP(b + 3 * Math.sin(u * 5 + j), y0 + u * .1, 1.04)); if (j % 3 === 1) G += tk(p, lwi * .7); else D += tk(p, lwi * 1.2); } return ink2(D, mix(lo, GAP, .6), lwi * 1.2) + ink2(G, hi, lwi * .7); };
    return { z, s: slab(Q, 1.5 + 2.2 * g + tn, seed, { grain: gr }) }; };
  const jawP = [jplate([[-96, .3], [-62, .335], [-52, .36], [-46, .455], [-70, .44], [-98, .38]], 71), jplate([[96, .285], [60, .34], [50, .365], [44, .47], [72, .43], [98, .37]], 72), jplate([[-58, .365], [-30, .388], [-4, .382], [-9, .42], [2, .455], [-8, .5], [-24, .51], [-36, .475], [-54, .455]], 73, .1), jplate([[-1, .385], [24, .392], [54, .36], [52, .44], [38, .462], [30, .5], [12, .485], [5, .455], [-5, .42]], 74, .35)];
  const jawBack = fill(poly([-90, -60, -30, 0, 30, 60, 90].map((b) => JP(b, .36, .9)).concat([90, 60, 30, 0, -30, -60, -90].map((b) => JP(b, .43, .8)))), E.hole);
  // ---------------- boards and fibres that hold the jaw
  const board = (pts, wf, ws, seed, tn, stub) => { const p3 = pts.map(([x, y, z]) => F.P(x, y, z)), hw = (wf * Math.abs(cy) + ws * Math.abs(sy)) * h, N = 8, C = []; for (let i = 0; i <= N; i++) { const g = i / N * (p3.length - 1), k = Math.min(p3.length - 2, Math.floor(g)), u = g - k, a = p3[Math.max(0, k - 1)], b = p3[k], c = p3[k + 1], d = p3[Math.min(p3.length - 1, k + 2)]; C.push([0, 1].map((q) => .5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3))); }
    const L = [], R = []; C.forEach((c, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], w = hw * (stub ? 1 - .35 * i / N : 1 - .12 * Math.sin(Math.PI * i / N)) * (1 + (rnd(seed, i) - .5) * .5); L.push([c[0] + n[0] * w, c[1] + n[1] * w]); R.push([c[0] - n[0] * w * (1 + (rnd(seed, i + 20) - .5) * .5), c[1] - n[1] * w]); });
    const e = C[N], d = [(e[0] - C[N - 1][0]) * 1.2, (e[1] - C[N - 1][1]) * 1.2], endS = stub ? [[lerp(L[N][0], e[0], .3) + d[0] * .9, lerp(L[N][1], e[1], .3) + d[1] * .9], [lerp(L[N][0], e[0], .7), lerp(L[N][1], e[1], .7) - d[1] * .3], [e[0] + d[0] * 1.9, e[1] + d[1] * 1.9], [lerp(R[N][0], e[0], .5), lerp(R[N][1], e[1], .5) - d[1] * .2], [R[N][0] + d[0] * 1.1, R[N][1] + d[1] * 1.1]] : [];
    const scr = [...L, ...endS, ...R.reverse()], gr = (bs, lo, hi) => { let D = "", G = ""; const n = [0, 2, 4, 7][lod]; for (let j = 0; j < n; j++) { const v = (j + .5) / n * 2 - 1, i0 = Math.floor(rnd(seed, j) * 3), q = C.slice(i0, i0 + 5 + Math.floor(rnd(seed, j + 5) * 2)).map((c, i) => [c[0] + v * hw * .85 + Math.sin(i * 1.3 + j) * hw * .1, c[1]]); if (j % 3 === 1) G += tk(q, lwi * .8); else D += tk(q, lwi * 1.4); } return ink2(D, mix(lo, GAP, .6), lwi * 1.4) + ink2(G, hi, lwi * .8); };
    return { z: p3.reduce((s, p) => s + p[2], 0) / p3.length, s: slab(scr, tn, seed, { grain: gr }), C }; };
  const jEnd = (x) => [x, .35 + jy + x * tilt, .045];
  const bL = board([[-.2, -.085, .07], [-.205, .06, .07], [-.166, .22 + jy * .5, .06], [-.13, .39 + jy, .05]], .02, .032, 81, 2.4), bL2 = board([[-.196, -.09, .02], [-.2, .05, .012], [-.178, .17 + jy * .4, .01], [-.15, .27 + jy * .8, .01]], .018, .026, 84, 1.7, 1), bL3 = board([[-.128, .43 + jy, .012], [-.14, .36 + jy, .01], [-.15, .3 + jy, .012]], .015, .024, 85, 1.5, 1);
  const bR = board([[.205, -.085, .07], [.214, .02, .072], [.196, .13 + jy * .2, .062]], .022, .036, 82, 2.2, 1), bR2 = board([[.134, .4 + jy, .05], [.152, .33 + jy, .055], [.172, .25 + jy, .06]], .018, .034, 83, 1.9, 1), bR3 = board([[.198, -.09, .02], [.2, .06, .012], [.168, .2 + jy * .5, .012], [.128, .4 + jy, .012]], .014, .022, 86, 1.4);
  const strand = (A, B, sag, w, seed, brk) => { const a = F.P(...A), b = F.P(...B), n = lod > 1 ? 7 : 4, Q = [], m = brk ? brk : 1; for (let i = 0; i <= n; i++) { const u = i / n * m, sw = Math.sin(TAU * t / 4 + seed) * .004 * h; Q.push([lerp(a[0], b[0], u) + (Math.sin(u * 7 + seed * 2) * .008 + sag * Math.sin(Math.PI * u)) * h + sw * Math.sin(Math.PI * u) + (brk ? sag * 1.6 * u * u * h : 0), lerp(a[1], b[1], u) + (brk ? .02 * u * h : 0)]); } const W = w * h; return { z: (a[2] + b[2]) / 2, s: fill(stroke(Q, W + lw * 1.1, brk ? 1 : lod > 2 ? 2 : 0), INK) + fill(stroke(Q, W, brk ? 1 : lod > 2 ? 2 : 0), RAMP[3]) + (lod > 1 ? fill(stroke(Q.map((p) => [p[0] - W * .2, p[1]]), W * .3), HI, .8) : "") + (brk && cracks ? fill(stroke(Q.slice(-3), W * .5, 0), mix(E.emberD, E.ember, .5 + .5 * Math.sin(TAU * t / 4 + seed * 2))) : "") }; };
  const FI = [strand([-.15, -.02, .1], [-.112, .345 + jy, .08], .012, .013, 1), strand([-.13, 0, .13], [-.1, .36 + jy, .1], -.012, .007, 2), strand([.17, -.03, .1], [.118, .34 + jy, .08], .018, .012, 3), strand([.19, -.02, .07], [.13, .33 + jy, .05], -.02, .009, 4), strand([.145, 0, .13], [.1, .365 + jy, .1], .004, .006, 5), strand([.12, .01, .16], [.1, .36 + jy, .1], .02, .009, 6, .42), strand([-.17, 0, .08], [-.12, .3 + jy, .06], -.03, .008, 7, .5), strand([.2, 0, .03], [.14, .3 + jy, .0], .0, .014, 8), strand([-.19, 0, .02], [-.13, .3 + jy, .0], .01, .014, 9)].slice(0, [4, 6, 9, 9][lod]);
  const inside = [bL2, bL3, bR3, bL, bR, bR2, ...FI], midZ = F.P(0, .2, .02)[2], farB = byZ(inside.filter((v) => v.z < midZ && Math.abs(yaw) > 12)), nearB = byZ(inside.filter((v) => !(v.z < midZ && Math.abs(yaw) > 12)));

  // ---------------- eyes: two knot-holes, not a pair
  const hole = (cx, cy2, rx, ry, seed, n = 13) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, k = .84 + .3 * rnd(seed, i); return [cx + Math.cos(a) * rx * k, cy2 + Math.sin(a) * ry * k]; });
  const eyeL = [-.108, -.222], eyeR = [.112, -.196], HL = hole(eyeL[0], eyeL[1], .05, .058, 3), HR = [...hole(eyeR[0], eyeR[1], .072, .084, 8)];
  const eye = (H0, c, seed, big) => {
    const a = azOf(c[0], c[1]), [A, B] = range(c[1]); if (a < A - 4 || a > B + 4) return { s: "", at: null };
    const scr = H0.map((q) => on(q, 1.0)), d = poly(scr), ar = Math.abs(area(scr)); if (ar < 2) return { s: "", at: null };
    let rings = ""; if (lod > 0) for (let r = 0; r < [0, 1, 2, 4][lod]; r++) for (let j = 0; j < 3; j++) { const i0 = Math.floor(rnd(seed + r, j) * 13), n = 3 + Math.floor(rnd(seed + r, j + 4) * 4), g = 1.2 + r * .17, Q = []; for (let i = 0; i <= n; i++) { const p = H0[(i0 + i) % H0.length]; Q.push(on([c[0] + (p[0] - c[0]) * g, c[1] + (p[1] - c[1]) * g], 1.025)); } rings += tk(Q, lwi * (r ? 1.2 : 1.8)); }
    const s0 = skull(a, c[1]), dp = F.P(s0[0] * .62, s0[1] + .012, s0[2] * .5), ct = scr.reduce((s, p) => [s[0] + p[0] / scr.length, s[1] + p[1] / scr.length], [0, 0]), sx = [dp[0] - F.P(...s0)[0], dp[1] - F.P(...s0)[1]];
    const deep = scr.map((p, i) => [lerp(p[0], ct[0], .07 + .1 * rnd(seed, i + 40)) + sx[0] * .3, lerp(p[1], ct[1], .07 + .1 * rnd(seed, i + 41)) + sx[1] * .3 + h * .004]);
    const ex = Math.max(...scr.map((p) => p[0])) - Math.min(...scr.map((p) => p[0])), ey = Math.max(...scr.map((p) => p[1])) - Math.min(...scr.map((p) => p[1])), q = [ct[0] + clamp(sx[0] * .45 + look[0] * h * .02, -ex * .26, ex * .26), ct[1] + clamp(h * .006 + look[1] * h * .018, -ey * .25, ey * .25)], r = Math.max(1.7, h * (big ? .0078 : .0066));
    const wall = fill(d, RAMP[2]) + (lod > 1 ? fill(scr.filter((_, i) => i % 2 === 0).map((p, i) => stroke([p, [lerp(p[0], ct[0], .3), lerp(p[1], ct[1], .3)]], lwi * 2, 1)).join(""), RAMP[0]) : "") + inked(poly(deep), E.hole, lwi);
    const id = uid("e"), halo = `<radialGradient id="${id}"><stop offset="0" stop-color="${E.ember}" stop-opacity=".55"/><stop offset="1" stop-color="${E.emberD}" stop-opacity="0"/></radialGradient><circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(r * 4.2)}" fill="url(#${id})"/>`;
    const nib = big && lod > 0 ? fill([2, 5, 8, 9, 11].map((i, j) => { const p = scr[i], q2 = scr[(i + 1) % scr.length], m = [lerp(p[0], q2[0], .5), lerp(p[1], q2[1], .5)], k = .34 + .2 * rnd(j, 3); return poly([p, [lerp(m[0], ct[0], k) + (rnd(j, 4) - .5) * h * .02, lerp(m[1], ct[1], k)], [lerp(p[0], q2[0], .45), lerp(p[1], q2[1], .45)]]); }).join(""), RAMP[2]) : "";
    return { rings: ink2(rings, GAP, lwi * 1.6), s: `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 1.8)}" stroke-linejoin="round"/>` + clip(d, wall + halo + nib) + `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(r)}" fill="${E.point}"/>`, at: [q[0], q[1]] };
  };
  const eL = eye(HL, eyeL, 21, 0), eR = eye(HR, eyeR, 22, 1);

  // ---------------- the plates
  const A = (a, y) => ({ a, y });
  let sk = inked(poly(base), GAP, lw * 1.2);
  sk += plate([A(-178, -.5), A(-120, -.5), A(-118, -.25), A(-150, -.1), A(-178, -.12)], 1, { t: -.6 }) + plate([A(178, -.5), A(120, -.5), A(118, -.25), A(150, -.1), A(178, -.12)], 2, { t: -.6 });
  sk += plate([A(-116, -.52), A(-78, -.53), A(-76, -.36), A(-90, -.3), A(-114, -.3)], 3) + plate([A(116, -.52), A(80, -.53), A(74, -.38), A(88, -.31), A(114, -.29)], 4);
  sk += plate([A(-114, -.27), A(-84, -.28), A(-80, -.2), A(-90, -.08), A(-112, -.06), A(-122, -.14)], 5, { dir: 70 }) + plate([A(114, -.26), A(86, -.29), A(80, -.2), A(92, -.09), A(110, -.07), A(122, -.15)], 6, { dir: 110 });
  sk += plate([[-.205, -.5], [-.15, -.57], [-.125, -.55], [-.118, -.4], [-.128, -.345], [-.165, -.335], [-.2, -.36]], 7, { r: 1.01 });
  sk += plate([[-.112, -.57], [-.06, -.6], [-.04, -.56], [-.047, -.42], [-.055, -.345], [-.08, -.33], [-.11, -.35]], 8, { r: 1.03, t: .3 });
  sk += plate([[-.034, -.6], [.03, -.59], [.036, -.5], [.026, -.39], [.01, -.31], [-.015, -.335], [-.04, -.36]], 9, { r: 1.01, t: -.2 });
  sk += plate([[.045, -.6], [.11, -.57], [.12, -.47], [.1, -.36], [.07, -.345], [.04, -.38]], 10, { r: 1.035, t: .3 });
  sk += plate([[.13, -.56], [.19, -.5], [.205, -.4], [.198, -.345], [.15, -.35], [.115, -.375]], 11);
  sk += plate([[-.222, -.25], [-.185, -.2], [-.16, -.165], [-.11, -.15], [-.06, -.165], [-.042, -.12], [-.06, -.065], [-.1, -.04], [-.15, -.045], [-.205, -.085], [-.23, -.14]], 12, { dir: 25, bow: .3, r: 1.02 });
  sk += plate([[.05, -.115], [.09, -.095], [.15, -.1], [.19, -.14], [.222, -.22], [.232, -.13], [.21, -.075], [.17, -.045], [.12, -.065], [.06, -.06]], 13, { dir: -25, bow: .3, r: 1.03 });
  sk += plate([[-.022, -.28], [.018, -.285], [.03, -.23], [.028, -.15], [.02, -.09], [.008, -.055], [-.002, -.078], [-.014, -.042], [-.026, -.09], [-.034, -.15], [-.038, -.22]], 14, { r: 1.03, t: .35 });
  const ST = [[-.152, -.113, -.06, .02, .3], [-.109, -.072, -.05, .05, .7], [-.068, -.034, -.068, .012, .4], [-.03, .008, -.048, .04, .25], [.012, .05, -.062, .008, .6], [.054, .1, -.07, .056, .35], [.104, .143, -.052, .014, .6]];
  const max = ST.map(([a, b, c0, d0, k], i) => [a, b, c0 - .04 - .02 * (i % 2), d0 - .026, k]).map(([a, b, c, d, k], i) => plate([[a, c + .008], [lerp(a, b, .5), c - .006], [b, c + .004], [b - .002, lerp(c, d, .6)], [lerp(a, b, k) + .008, d - .006], [lerp(a, b, k), d], [lerp(a, b, k) - .01, d - .014], [a + .002, lerp(c, d, .55)]], 100 + i, { r: 1.02 + .025 * rnd(i, 3), amp: .003, t: rnd(i, 8) * .9 - .9 })).join("") + plate([A(58, -.07), A(82, -.085), A(112, -.09), A(104, -.045), A(80, -.02), A(62, .012), A(48, .0)], 110, { dir: 20 }) + plate([A(-58, -.065), A(-82, -.085), A(-112, -.09), A(-106, -.04), A(-84, -.03), A(-66, .005), A(-50, -.01)], 111, { dir: -20 });
  // nose: two thin slits
  const slit = (P, w) => fill(stroke(P.map((q) => on(q, 1.035)), w * h, 0), INK);
  const nose = slit([[-.034, -.13], [-.036, -.1], [-.028, -.068]], .015) + slit([[.03, -.125], [.031, -.1], [.022, -.075]], .011);
  // the big eye has torn on, down through the cheek
  const rift = (() => { const P = [[.098, -.12], [.112, -.085], [.106, -.055], [.12, -.03], [.112, .005], [.135, .02], [.142, -.02], [.134, -.05], [.146, -.08], [.136, -.13]], s2 = P.map((q) => on(q, 1.045)); if (Math.abs(area(s2)) < 4) return ""; const w = lwi * 2; let f = ""; [[-.09, .3], [-.045, .8], [-.012, .4]].forEach(([y, k], i) => { f += fill(stroke([on([.098, y], 1.045), on([.122, y + .012 * (i % 2 ? -1 : 1)], 1.02), on([.148, y + .01], 1.045)], w * 1.5), RAMP[3]); }); return inked(poly(s2), E.hole, lw) + fill(cracks < .02 ? "" : stroke([on([.12, -.06], 1.0), on([.122, -.03], 1.0), on([.126, .0], 1.0)], w * 2.2), mix(E.emberD, E.ember, .4 * cracks * (.5 + .5 * breath))) + f; })();
  const brows = plate([[-.228, -.3], [-.18, -.345], [-.1, -.34], [-.045, -.315], [-.02, -.275], [-.032, -.252], [-.07, -.272], [-.12, -.285], [-.17, -.262], [-.214, -.215]], 17, { dir: 8, bow: .5, r: 1.075, t: .45, amp: .008 }) + plate([[.02, -.285], [.045, -.328], [.1, -.35], [.14, -.338], [.13, -.288], [.085, -.277], [.036, -.248]], 18, { dir: -8, r: 1.07, t: .5, amp: .008 }) + plate([[.145, -.35], [.2, -.33], [.232, -.265], [.226, -.2], [.198, -.245], [.152, -.285]], 19, { dir: 35, r: 1.085, t: .2, amp: .008 });
  const spl = splinter([-.21, -.33], -.8, -.6, .08, .05, 3, 1) + splinter([.2, -.36], .7, -.8, .1, .055, 4) + splinter([-.228, -.12], -.7, .8, .07, .05, 5) + splinter([.225, -.1], .8, .6, .1, .055, 6, 1);
  let ck = crack([[-.13, -.52], [-.12, -.43], [-.128, -.36], [-.112, -.32], [-.118, -.288]], 1, 1.1, { r: 1.05 }) + crack([[.115, -.49], [.108, -.42], [.13, -.37], [.142, -.33], [.137, -.29]], 2, 1.2, { r: 1.07 }) + crack([[.16, -.105], [.176, -.08], [.168, -.055], [.18, -.03]], 3, 1) + crack([[-.18, -.15], [-.165, -.115], [-.175, -.085], [-.16, -.055]], 4, .9);
  if (lod > 0) ck += crack([[.176, -.08], [.195, -.085], [.205, -.1]], 5, .7) + crack([[-.04, -.4], [-.05, -.37], [-.045, -.34]], 6, .6) + crack([A(-96, -.44), A(-90, -.38), A(-95, -.33), A(-88, -.28)], 7, 1) + crack([A(98, -.46), A(92, -.4), A(97, -.34), A(90, -.27)], 8, 1) + crack([A(-100, -.2), A(-96, -.15), A(-102, -.1)], 9, .8) + crack([A(100, -.2), A(95, -.14), A(101, -.1)], 10, .8);
  const jc = (B, seed, w) => ember(B.map(([b, y]) => JP(jawVis(b), y, 1.05)), seed, w);
  const jck = jc([[-2, .4], [-7, .425], [3, .45], [-3, .48]], 11, 1) + (lod > 0 ? jc([[-60, .37], [-54, .4], [-58, .44]], 12, .8) + jc([[56, .38], [50, .41], [56, .45]], 13, .8) : "");
  // ---------------- order
  const stump = [[-.075, -.08], [.075, -.08], [-.03, -.13], [.045, -.12], [0, -.07], [-.05, -.05], [.055, -.045]].slice(0, [3, 5, 7, 7][lod]).map(([X, Z], i) => ({ z: F.P(X, 0, Z)[2], s: board([[X * 1.25, -.1, Z], [X, .1, Z], [X * .85 + .01 * (i % 2), .26, Z], [X * 1.05, .34 + .04 * rnd(i, 2), Z - .01]], .032, .034, 90 + i, 1.1 + .7 * rnd(i, 4), 1).s })).sort((a, b) => a.z - b.z).map((v) => v.s).join("");
  const mn = o.hair === false ? { back: "", front: "" } : mane({ ...o, lod, fire: fire * (1 - dim * .0), yaw });
  const smoke = lod > 0 && dim < .9 ? (() => { const Q = []; for (let i = 0; i <= 10; i++) { const u = i / 10; Q.push([TH[0] + (Math.sin(u * 7 + TAU * t / 4) * .02 + Math.sin(u * 13 + TAU * t / 2) * .006 - .03 * u) * h * u, TH[1] - h * (.02 + .24 * u)]); } return clip(sockD, fill(stroke(Q, h * .007, 2), E.smoke, .3)); })() : "";
  const front = farB + mouth + smoke + jawBack + byZ(upper.filter((v) => v.z < .02)) + byZ(lower) + byZ(jawP) + jck + nearB + byZ(upper.filter((v) => v.z >= .02)) + sk + max + (eL.rings ?? "") + (eR.rings ?? "") + eL.s + rift + eR.s + nose + spl + brows + ck + mn.front;
  const back = mn.back + stump, xy = (p) => p.slice(0, 2);
  return { back, front, svg: back + front, at: { eyeL: eL.at, eyeR: eR.at, mouth: xy(F.P(0, .2 + jy * .5, .1)), jawTip: xy(JP(0, .5)), crown: xy(F.P(0, -.6, 0)), neck: xy(F.P(0, .02, -.13)), brow: xy(F.P(0, -.3, .22)) } };
}
export function faceFull(o = {}) {
  const [x, y, h] = CP.VIEWS.FACE.people.it, u = o.u ?? 0, t = o.t ?? 0, H = head({ x, y, h, lick: .72, ...o, lod: 3, jaw: o.jaw ?? lerp(.85, 1, sm(0, 1, u)) }), X = o.x ?? x, Y = o.y ?? y, K = o.h ?? h; let f = "", g = "";
  // flakes of ash sink past it and are drawn in to the jaw; sparks go up into the hair
  for (let i = 0; i < 16; i++) { const v = (rnd(i, 61) + t / 4) % 1, sd = i % 2 ? 1 : -1, c = [X + sd * K * (.44 - .2 * v * v) + Math.sin(v * 7 + i) * K * .03, Y + K * (.62 - 1.0 * v)], r = K * .009 * lerp(.5, 1.3, rnd(i, 62)) * Math.sin(Math.PI * v) ** .5, a = v * 9 + i; if (r > 1) { const q = (A, B) => [c[0] + Math.cos(a) * A * r - Math.sin(a) * B * r, c[1] + Math.sin(a) * A * r * .7 + Math.cos(a) * B * r]; f += poly([q(-1.2, 0), q(-.3, -.7), q(.9, -.5), q(1.2, .3), q(0, .6)]); g += poly([q(-1, -.1), q(-.3, -.6), q(.7, -.45), q(-.1, 0)]); } }
  return H.back + sparks({ from: [X, Y + K * .75], to: [X, Y - K * .35], t, n: 18, spread: K * .5, r: K * .006, seed: 5 }) + H.front + fill(f, mix(M.barkS, M.ash, .4)) + fill(g, mix(M.ash, "#c8beb4", .35));
}
export function inLeaves(o) { const q = clamp(o.open ?? 0), h = o.k ?? o.h; return head({ ...o, h, hair: false, dim: .985, cracks: 0, rim: 0, glass: sm(0, 1, q) ** 1.5, throat: (o.throat ?? .3) * q }).front; }
export function hairOnly(o) { const n = clamp(o.near ?? 1), k = lerp(.4, 1, n); return head({ ...o, h: o.h * k, blank: true, fire: lerp(.62, 1, sm(0, .6, n)) }).svg; }
export function hairShadow(o) { const c = o.col ?? M.dark, H = head({ yaw: 72, len: .9, ...o, blank: c, eyes: false }); return `<g${o.a !== undefined && o.a < 1 ? ` opacity="${o.a}"` : ""}>${H.svg}</g>`; }
