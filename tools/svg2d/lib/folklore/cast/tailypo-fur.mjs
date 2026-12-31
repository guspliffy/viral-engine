// The Tailypo: THE PAINTER'S KIT for its fur, bones, limbs and hands (A1, 23 Dec 2026). Truth: design/ref/creature-ref.jpg, key-I1, key-I9, key-I8.
// ============================== USAGE ==============================
//   import * as F from "./tailypo-fur.mjs";    every frame: TP.resetIds(); TP.mood(...) FIRST. Points are SCREEN px, k = px per hh of ITS head; fur lengths and line widths are in hh (they follow k).
//   A POINT = [x, y, f = fur length there in hh (0 = bare, .05 short, .12 shaggy), corner 0 | 1, dir (overrides o.dir on the stretch after it), n (clumps on that stretch)]
//   E = F.furEdge(points, o) -> { d (svg path), ink(i, j) (path of the outline from point i to point j only: leave a joint end open), P }   a CLOSED outline that breaks into spiky clumps lying along the flow.
//        o = { k, dir: 1 | -1 (the fur lies along the order of the points, or against it), n clumps per stretch (2; long stretches of a big shape 3-4), seed, open: true (not closed), out: 1 | -1 (which side is outside; found by itself when closed) }
//        The clumps hang on the points, not on the length: a shape that bends keeps its fur, nothing pops. Same point count + seed in every frame of a move.
//   F.form(E | d, o) -> svg       THE way to paint every part: flat black, what lies inside it (clipped), a thin light line along the edges that face the light, the ink.
//        o = { k, fill (M.fur), inner: svg | (id) => svg, rimC: w (ice-blue from the left / top; hh, 1 = the normal .02; 0 = none), rimW: w (orange from the right / below), dirC [-.8, -.6], dirW [.9, .3] (where that light comes FROM), ink: w (1 = the normal line; 0 none), inkD: path (only this part gets ink, for open joints), dash: 0 (the light line has no gaps) }
//   F.rim(points, side 1 | -1, col, w px, o { k, seed, gap .3, n })     a free thin broken light line along a curve (cheek, shoulder blade, one rib)
//   F.tufts(A, B, o)              clumps INSIDE a form: A, B = its two edges, both curves from the ROOT end to the TIP end ([[x, y], ...]); o = { k, n 14, seed, size .1 hh, q: [q0, q1] (from A = 0 to B = 1), s: [s0, s1], light .5 (share in the lighter tone), col, dark (the two tones) }
//   F.needle(x, y, ang, len px, k)       a pine needle pair caught in the fur (len .26 k; at most 2 on a whole figure, never on a limb)            F.bald(points, k, o { seed, hole })   a bare skin patch where bone pushes through, ragged edge
//   F.ribs(o)                     { top: curve, bot: curve (where the ribs start at the back and end at the belly, both from the CHEST end to the HIP end), n 9, k, bow .3 (they bulge toward the chest: share of their length, signed), rim: 1 | -1 | 0 (light on the chest / hip side), col (M.rimC), seed, s0, s1, light } black hollows between, a lighter bone, a broken light line
//   F.spine(points, o)            a row of bumps, each with a comb of stiff fur, along a curve from the NECK to the TAIL: { k, n 10, h .13 (height hh), side: 1 | -1 (which side of the walking direction they stand up), seed, rimC, rimW, lean .5, s0, s1, size [neck, middle, tail] }; the foot is open: draw it BEFORE the body's own form, or over it with sink .5
//   F.limb(S, [J1, J2, ..., end], [w0, w1, ..., wEnd] hh (HALF widths at S, each joint, the end), o) -> { svg, dir (deg, of the last piece: = hand ang), end, edges: { A, B }, P }     a long thin sinewy limb through ANY number of elbows, each with a high sharp bone
//        o = { k, seed, fur .015 (the bare stretches), clump .075 (fur length round shoulder, elbows, wrist), elbow 1 (how far the bone sticks out), knee: true (a round kneecap instead), root: "open" (default: no ink across S; its body goes over or under it) | "round", rimC, rimW, dirC, dirW (one unbroken light line per piece),
//              far: true (behind: darker, flat), bald: true (bare skin on the elbows), hairs 7 (single hairs per piece), owner: "it.L" (logs the arm), headH, leg: true, log: {...} }      no pine needles on limbs; no ink across the end: the hand's root has the same width and tone
//        first joint pieces are the muscles: a limb with 4 elbows: limb(S, [e1, e2, e3, e4, wrist], [.13, .1, .095, .09, .085, .07], {...})
//   F.hand(o) -> { svg, under, over, at: { wrist, tips [t, 1, 2, 3], palm, grip, dir } }     broad black palm, thumb + three lobes, one hooked bone claw on each. SIMPLE by order: no knuckles.
//        o = { x, y (WRIST), ang (deg, where the hand works toward; 0 = screen right, 90 = down), k, side: 1 | -1 (1 = the thumb is on the screen-UP side when ang = 0; -1 mirrored), pose, to, u (blend: pose -> to), grip 0..1 (closes the pose grip), spread 1, view: "back" (fur, default) | "palm" (bare pads) | "side", curl 0..1 (adds to every finger), f: { 1: {ang, curl, len}, ... } (single fingers, added), claw 1 (claw length), far, rimC, rimW, seed, owner, w (wrist half width hh .075) }
//        poses: rest (soft, open) flat (spread on wood, seen from above) hook (over an edge, fingers bent down) hang (loose) point (one finger) pinch (thumb + first claw meet at at.grip) grip (closed round a bar that crosses the hand at at.grip: `under` = the thumb, goes BEHIND the bar, `over` = palm and fingers in front) walk (standing on the claw tips)
//        F.handAt(o) with o.at = [x, y]: the same, but at.grip lands on that point (o.x, o.y are found)      armHand: limb first, then hand({ x: L.end[0], y: L.end[1], ang: L.dir + bend })
//   F.along(P, s) -> [x, y, ang] at share s of a curve; F.lerpP(A, B, u) two point lists blended; F.off(x, y, ang, a, b) = a along, b to the right of it
//   F.slim(svg) -> svg      the same picture, a third lighter: path data as relative steps (call it once on the finished figure)
//   F.tones() -> { base, shade, plane, hair } the four tones of the coat (limb, hand, head, busts)
// Colours: M.fur flat, M.furD hollows, M.furL planes. Pure functions, hash seeds only.
import * as TP from "../../legend-tp-look.mjs";
import { path, sample, taperLine, tubePts, f1 } from "./kun-hands.mjs";
import { logArm, logHand, logLeg } from "../../limbs.mjs";
import { sliver } from "./tailypo-tail.mjs";
const { M, E, hash, clamp, lerp, mix } = TP;
export const D = Math.PI / 180, INKW = 0.021, RIMW = 0.021;
export { path, sample, taperLine, tubePts, f1 };
export const tones = () => ({ base: mix(M.fur, M.furL, 0.5), shade: mix(M.fur, M.furD, 0.72), plane: mix(M.furL, M.skinBL, 0.16), hair: mix(M.furL, M.skinBL, 0.62) });   // the coat of a part: flat, its shadow side, its lit plane, single hairs
const h1 = (s, i) => hash(s * 3.17 + i * 1.31, 7.7);
export const lerpP = (A, B, u) => A.map((p, i) => p.map((v, j) => lerp(v, B[i][j] ?? v, u)));
export const off = (x, y, ang, a, b = 0) => { const c = Math.cos(ang * D), s = Math.sin(ang * D); return [x + c * a - s * b, y + s * a + c * b]; };
const ptS = (p) => f1(p[0]) + " " + f1(p[1]);
export const poly = (P, close = true) => "M" + P.map(ptS).join("L") + (close ? "Z" : "");
export const curve = (P, close = false) => path(P, close);
const st = (d, w, c, o = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
export const fillP = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
export const stroke = st;
const LEN = new WeakMap();
export function along(P, s) {
  let c = LEN.get(P);
  if (!c) { const C = P.length > 2 ? sample(P, 6) : P, L = [0]; for (let i = 1; i < C.length; i++) L.push(L[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1])); c = { C, L }; LEN.set(P, c); }
  const { C, L } = c, d = s * (L[L.length - 1] || 1); let i = 1; while (i < C.length - 1 && L[i] < d) i++;
  const a = C[i - 1], b = C[i], u = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1);
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0]) / D];
}

// ---------- the fur outline
export function furEdge(P, o = {}) {
  const { k = 300, dir = 1, n = 2, seed = 1, open = false } = o, N = P.length, last = open ? N - 1 : N, at = (i) => P[open ? clamp(i, 0, N - 1) : (i + N) % N];
  let out = o.out;
  if (!out) { let A = 0; for (let i = 0; i < N; i++) { const a = P[i], b = P[(i + 1) % N]; A += a[0] * b[1] - b[0] * a[1]; } out = A > 0 ? 1 : -1; }
  const tan = (i, d) => { const p = at(i), a = at(i - 1), b = at(i + 1), q = p[3] ? (d > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]], l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  const segs = [];
  for (let i = 0; i < last; i++) {
    const a = at(i), b = at(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]), t0 = tan(i, 1), t1 = tan(i + 1, -1), H = L * 1.02;
    const C = [a, [a[0] + t0[0] * H / 3, a[1] + t0[1] * H / 3], [b[0] - t1[0] * H / 3, b[1] - t1[1] * H / 3], b];
    const at3 = (u) => { const v = 1 - u, q = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u]; return [0, 1].map((j) => q[0] * C[0][j] + q[1] * C[1][j] + q[2] * C[2][j] + q[3] * C[3][j]); };
    const d3 = (u) => { const v = 1 - u; return [0, 1].map((j) => 3 * v * v * (C[1][j] - C[0][j]) + 6 * v * u * (C[2][j] - C[1][j]) + 3 * u * u * (C[3][j] - C[2][j])); };
    const smooth = (u0, u1) => { const p0 = at3(u0), p1 = at3(u1), g0 = d3(u0), g1 = d3(u1), w = (u1 - u0) / 3; return `C${ptS([p0[0] + g0[0] * w, p0[1] + g0[1] * w])} ${ptS([p1[0] - g1[0] * w, p1[1] - g1[1] * w])} ${ptS(p1)}`; };
    const fa = a[2] || 0, fb = b[2] || 0, dd = a[4] || dir, m = a[5] ?? n; let s = "";
    if (Math.max(fa, fb) < 0.008 || L < 0.5) s = smooth(0, 1);
    else for (let c = 0; c < m; c++) {
      const r = h1(seed + i * 17, c), r2 = h1(seed + i * 17, c + 40), r3 = h1(seed + i * 17, c + 80), u0 = c / m, u1 = (c + 1) / m, len = lerp(fa, fb, (u0 + u1) / 2) * (0.35 + r * r * 1.3) * k;
      if (r2 < 0.3 || len < 0.6) { s += smooth(u0, u1); continue; }
      const gap = 0.12 + 0.35 * r3, w = u1 - u0, ua = u0 + w * gap * (dd > 0 ? 0.4 : 0.6), ub = u1 - w * gap * (dd > 0 ? 0.6 : 0.4), two = r3 > 0.35 ? 2 : 1;
      s += smooth(u0, ua);
      const spikes = two === 2 ? (dd > 0 ? [[ua, lerp(ua, ub, 0.58), 1], [lerp(ua, ub, 0.58), ub, 0.62]] : [[ua, lerp(ua, ub, 0.42), 0.62], [lerp(ua, ub, 0.42), ub, 1]]) : [[ua, ub, 1]];
      for (const [q0, q1, sc] of spikes) {
        const p0 = at3(q0), p1 = at3(q1), g = d3((q0 + q1) / 2), gl = Math.hypot(g[0], g[1]) || 1, tx = g[0] / gl * dd, ty = g[1] / gl * dd, nx = g[1] / gl * out, ny = -g[0] / gl * out, l = len * sc, base = dd > 0 ? p1 : p0;
        const T = [base[0] + tx * l * 0.72 + nx * l * 0.72, base[1] + ty * l * 0.72 + ny * l * 0.72];
        const cA = (p, b) => { const mx = (p[0] + T[0]) / 2, my = (p[1] + T[1]) / 2; return [mx + nx * l * b, my + ny * l * b]; };
        s += dd > 0 ? `Q${ptS(cA(p0, 0.16))} ${ptS(T)}Q${ptS(cA(p1, -0.12))} ${ptS(p1)}` : `Q${ptS(cA(p0, -0.12))} ${ptS(T)}Q${ptS(cA(p1, 0.16))} ${ptS(p1)}`;
      }
      s += smooth(ub, u1);
    }
    segs.push(s);
  }
  return { d: "M" + ptS(P[0]) + segs.join("") + (open ? "" : "Z"), P, ink: (i, j) => { let s = "M" + ptS(at(i)); for (let q = i; q < (j <= i ? j + N : j); q++) s += segs[q % segs.length]; return s; } };
}

// ---------- a painted part
export function form(e, o = {}) {
  const { k = 300, fill = M.fur, rimC = 1, rimW = 0, dirC = [-0.8, -0.6], dirW = [0.92, 0.2], ink = 1 } = o, d = e.d ?? e, id = TP.uid("p"), c = TP.uid("c"), q = INKW * k * 0.5;
  const inner = typeof o.inner === "function" ? o.inner(id) : o.inner || "", use = (x, y, a) => `<use href="#${id}" x="${f1(x)}" y="${f1(y)}" ${a}/>`;
  let s = `<clipPath id="${c}"><path id="${id}" d="${d}"/></clipPath><g clip-path="url(#${c})">`;
  const wc = rimC ? (RIMW * rimC * k + q) : 0, ww = rimW ? (RIMW * rimW * k + q) : 0, dash = (w, seedA) => `fill="none" stroke="${fill}" stroke-width="${f1(w * 2.3)}" stroke-dasharray="${[0.1, 0.8, 0.05, 0.55, 0.2, 1.1, 0.04, 0.7].map((v) => f1(v * k)).join(" ")}" stroke-dashoffset="${f1(seedA * k)}"`;
  if (ww && wc) {   // warm along the right / lower edges, cold along the left / upper ones
    const c2 = TP.uid("c"); s = `<clipPath id="${c2}"><use href="#${id}" x="${f1(-dirW[0] * ww)}" y="${f1(-dirW[1] * ww)}"/></clipPath>` + s;
    s += use(0, 0, `fill="${M.rimW}"`) + `<g clip-path="url(#${c2})">` + use(0, 0, `fill="${M.rimC}"`) + use(-dirC[0] * wc, -dirC[1] * wc, `fill="${fill}"`) + `</g>` + (o.dash === 0 ? "" : use(0, 0, dash(Math.max(ww, wc), 0.13)));
  } else if (ww || wc) { const w = ww || wc, dd = ww ? dirW : dirC; s += use(0, 0, `fill="${ww ? M.rimW : M.rimC}"`) + use(-dd[0] * w, -dd[1] * w, `fill="${fill}"`) + (o.dash === 0 ? "" : use(0, 0, dash(w, 0.4))); }
  else s += use(0, 0, `fill="${fill}"`);
  s += inner + (o.rootP ? fillP(poly(o.rootP), fill) : "") + (o.capP ? fillP(poly(o.capP), fill) : "") + "</g>";
  if (ink) { const w = Math.max(2.2, INKW * k * ink); s += o.inkD ? st(o.inkD, w, E.ink) : use(0, 0, `fill="none" stroke="${E.ink}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"`); }
  return s;
}

// ---------- marks
export function rim(P, side = 1, col = M.rimC, w = 5, o = {}) {
  const { seed = 3, gap = 0.3, n = 3 } = o; let s = "";
  for (let i = 0; i < n; i++) { const a = (i + gap * h1(seed, i)) / n, b = (i + 1 - gap * h1(seed, i + 9)) / n; s += path(tubePts([0, 0.35, 0.7, 1].map((u) => { const [x, y, g] = along(P, lerp(a, b, u)); return off(x, y, g, 0, side * w * 0.3); }), (u) => Math.max(0.25, w / 2 * Math.sin(Math.PI * clamp(0.08 + u * 0.86))), { tip: false })); }
  return fillP(s, col);
}
// one clump of 2-3 curved spikes lying along ang
const clump = (x, y, ang, l, r) => { let s = ""; const ptS = l > 14 ? (p) => Math.round(p[0]) + " " + Math.round(p[1]) : (p) => f1(p[0]) + " " + f1(p[1]); const m = r > 0.55 ? 3 : 2; for (let i = 0; i < m; i++) { const a = ang + (i - (m - 1) / 2) * 17 + (r - 0.5) * 12, L = l * (1 - Math.abs(i - 1) * 0.28 - 0.1 * r), w = l * 0.085, p = off(x, y, ang, i === 1 ? 0 : l * 0.08, (i - (m - 1) / 2) * l * 0.16), q0 = off(p[0], p[1], a, 0, -w), q1 = off(p[0], p[1], a, 0, w), t = off(p[0], p[1], a + 8, L), c0 = off(p[0], p[1], a, L * 0.5, -w * 1.5), c1 = off(p[0], p[1], a, L * 0.5, w * 0.7); s += `M${ptS(q0)}Q${ptS(c0)} ${ptS(t)}Q${ptS(c1)} ${ptS(q1)}Z`; } return s; };
export function tufts(A, B, o = {}) {
  const { k = 300, n = 14, seed = 5, size = 0.1, q = [0.12, 0.88], s: S = [0.06, 0.94], light = 0.5, col, dark } = o; let a = "", b = "";
  for (let i = 0; i < n; i++) {
    const u = lerp(S[0], S[1], (i + 0.2 + 0.6 * h1(seed, i)) / n), v = lerp(q[0], q[1], (i * 0.618 + h1(seed, i + 30) * 0.25) % 1), p = along(A, u), r = along(B, u), x = lerp(p[0], r[0], v), y = lerp(p[1], r[1], v), g = Math.atan2(lerp(Math.sin(p[2] * D), Math.sin(r[2] * D), v), lerp(Math.cos(p[2] * D), Math.cos(r[2] * D), v)) / D;
    const c = clump(x, y, g + (h1(seed, i + 60) - 0.5) * 22, size * k * (0.6 + 0.7 * h1(seed, i + 90)), h1(seed, i + 120)); if (h1(seed, i + 150) < light) a += c; else b += c;
  }
  return (b ? fillP(b, dark ?? M.furD) : "") + (a ? fillP(a, col ?? M.furL) : "");
}
export const needleCol = () => mix(M.needle, M.skinB, 0.46);
export function needle(x, y, ang, len, k = 300) { const p = off(x, y, ang, len), q = off(x, y, ang + 12, len * 0.86), w = Math.max(1.4, 0.012 * k), d = `M${ptS(p)}L${f1(x)} ${f1(y)}L${ptS(q)}`; return st(d, w * 1.9, E.ink) + st(d, w, needleCol()); }
export function bald(P, k = 300, o = {}) {
  const { seed = 4 } = o, R = furEdge(P.map((p) => [p[0], p[1], 0.035]), { k, seed, n: 2 });
  const C = P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]), in1 = P.map((p) => [lerp(C[0], p[0], 0.62) - 0.02 * k, lerp(C[1], p[1], 0.62) - 0.02 * k]);
  return fillP(R.d, M.skinB) + fillP(path(in1), M.skinBL, 0.75) + st(R.d, Math.max(1, 0.007 * k), M.furD);
}
export function ribs(o) {
  const { top, bot, n = 9, k = 300, bow = 0.3, rim: rs = 1, col = M.rimC, seed = 2, s0 = 0.02, s1 = 0.98, light = M.furL } = o; let hol = "", bone = "", lin = "";
  for (let i = 0; i < n; i++) {
    const s = lerp(s0, s1, (i + 0.5) / n), a = along(top, s), b0 = along(bot, clamp(s + (h1(seed, i) - 0.5) * 0.03)), L = Math.hypot(b0[0] - a[0], b0[1] - a[1]), sh = 1 - 0.22 * h1(seed, i + 20), b = [lerp(a[0], b0[0], sh), lerp(a[1], b0[1], sh)];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) / D, sg = Math.sign(Math.sin((a[2] - ang) * D)) || 1, pitch = along(top, Math.min(1, s + 0.5 / n)), pm = along(top, Math.max(0, s - 0.5 / n)), gapW = Math.hypot(pitch[0] - pm[0], pitch[1] - pm[1]);
    // sg: which way (right of the rib's own direction) the hip lies; the bow goes to the chest
    const mid = (u, dx) => { const p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], f = Math.sin(Math.PI * Math.pow(u, 0.8)); return off(p[0], p[1], ang, 0, (-bow * L * f * 0.5 + dx * gapW) * sg); };
    const U = [0, 0.22, 0.48, 0.74, 1], cH = U.map((u) => mid(u, 0.42)), cB = U.map((u) => mid(u, 0)), cL = U.map((u) => mid(0.05 + u * 0.8, rs >= 0 ? -0.17 : 0.17));
    hol += path(tubePts(cH, (u) => gapW * (0.05 + 0.27 * Math.sin(Math.PI * Math.min(1, u * 0.93 + 0.06))), { tip: false }));
    bone += path(tubePts(cB, (u) => gapW * (0.05 + 0.13 * Math.sin(Math.PI * clamp(u * 0.9 + 0.06))), { tip: false }));
    if (rs) { const g = h1(seed, i + 50) * 0.25; lin += path(tubePts([0.1 + g, 0.35 + g * 0.6, 0.55 + g * 0.5, 0.75].map((u) => { const q = clamp(u) * 4, j = Math.min(3, Math.floor(q)); return [lerp(cL[j][0], cL[j + 1][0], q - j), lerp(cL[j][1], cL[j + 1][1], q - j)]; }), (u) => Math.max(0.4, 0.009 * k * Math.sin(Math.PI * (0.06 + u * 0.88))), { tip: false })); }
  }
  return fillP(bone, light) + fillP(hol, M.furD) + (rs ? fillP(lin, col) : "");
}
export function spine(P, o = {}) {
  const { k = 300, n = 10, h = 0.13, side = -1, seed = 6, rimC = 1, rimW = 0, lean = 0.5, s0 = 0, s1 = 1, sink = 0.35 } = o, Q = []; let inn = "";
  const O = (s, a, b) => { const [x, y, g] = along(P, s); return off(x, y, g, a, b * side); };
  Q.push([...O(s0, 0, -h * sink * k), 0]);
  const Z = o.size ?? [0.62, 1, 0.62];   // how high at the neck, in the middle, at the tail
  for (let i = 0; i < n; i++) {   // a thorn: a long bowed front, a hollow back, the point leans toward the tail
    const w = (s1 - s0) / n, s = s0 + i * w, v = (i + 0.5) / n, z = v < 0.5 ? lerp(Z[0], Z[1], Math.sin(v * Math.PI)) : lerp(Z[2], Z[1], Math.sin(v * Math.PI)), H = h * k * (0.86 + 0.28 * h1(seed, i)) * z;
    Q.push([...O(s + 0.06 * w, 0, H * 0.06), 0], [...O(s + 0.36 * w, 0, H * 0.62), 0], [...O(s + (0.62 + lean * 0.34) * w, 0, H), 0, 1], [...O(s + 0.78 * w, 0, H * 0.4), 0], [...O(s + 0.97 * w, 0, H * 0.08), 0]);
    for (const [a, b] of [[0.3, 0.24], [0.46, 0.4]]) { const p = O(s + a * w, 0, H * b * 0.5), t = O(s + (a + 0.22) * w, 0, H * (b + 0.32)); inn += sliver(p[0], p[1], t[0] - p[0], t[1] - p[1], Math.max(1.6, 0.016 * k), 0.08); }
  }
  Q.push([...O(s1, 0, -h * sink * k), 0]);
  const e = furEdge(Q, { k, seed, n: 1, out: side });
  return form(e, { k, rimC, rimW, inkD: e.ink(1, Q.length - 2), ink: 0.9, inner: fillP(inn, M.furL) });
}

// ---------- a long thin limb through any number of elbows
// one sinewy line from joint to joint; clumps of fur ONLY round the shoulder, the elbows and the wrist; the light is one unbroken line per piece; no ink where the hand begins
export function limb(S, J, W, o = {}) {
  const { k = 300, seed = 11, fur = 0.015, clump: tuft = 0.075, elbow = 1, root = "open", rimC = 1, rimW = 0, far = false, knee = false, dirC = [-0.8, -0.6], dirW = [0.92, 0.2] } = o, TN = tones(), C = [S, ...J], N = C.length, A = [], B = [], iw = Math.max(2.2, INKW * k * (o.ink ?? 1));
  const g = []; for (let i = 0; i < N - 1; i++) g.push(Math.atan2(C[i + 1][1] - C[i][1], C[i + 1][0] - C[i][0]) / D);
  const w = (i) => W[Math.min(i, W.length - 1)] * k, el = [], cut = [[0, 0]], turn = (i) => i < 0 || i > N - 3 ? 0 : ((g[i + 1] - g[i] + 540) % 360) - 180;
  const put = (L, p, f, c = 0, n = 2) => L.push([p[0], p[1], f, c, n]);
  for (let i = 0; i < N - 1; i++) {
    const a = C[i], b = C[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w0 = w(i), w1 = w(i + 1), near = clamp(0.25 * k / L, 0.14, 0.3), am = clamp((turn(i) || turn(i - 1)) / 12, -1, 1), last = i === N - 2;
    if (i === 0) { put(A, off(a[0], a[1], g[0], 0, -w0), tuft * 0.6); put(B, off(a[0], a[1], g[0], 0, w0), tuft * 0.6); }
    // the muscle sits near the upper joint, below it the limb is bone and sinew
    [[near, 1.13], [0.42, 1.08], [0.63, 0.93], [1 - near, 0.87]].forEach(([u, m], j) => { const c = off(a[0], a[1], g[i], L * u), ww = lerp(w0, w1, u) * (last && j === 3 ? 0.95 : m), f = j === 0 ? fur : j === 3 ? lerp(fur, tuft, last ? 0.3 : 0.5) : fur; put(A, off(c[0], c[1], g[i], 0, -ww * (1 + 0.09 * am)), f); put(B, off(c[0], c[1], g[i], 0, ww * (1 - 0.09 * am)), f); });
    if (!last) {   // an elbow: the bone stands out on the outer side, the inner side folds
      const t = turn(i), h = t / 2, bis = g[i] + h, c = Math.max(0.42, Math.cos(h * D)), sn = Math.abs(Math.sin(h * D)), out = (1 / Math.max(0.62, c)) * w1 * (knee ? 0.94 : 1) + elbow * sn * (knee ? 0.02 : 0.075) * k, inn = Math.min(1.45, 1 / c) * w1 * (1 - 0.25 * sn);
      const q = clamp(Math.abs(t) / 12), oA = lerp(w1, t > 0 ? out : inn, q), oB = lerp(w1, t > 0 ? inn : out, q), tip = knee ? 0 : sn * 0.07 * k * elbow, pA = off(b[0], b[1], bis, 0, -oA), pB = off(b[0], b[1], bis, 0, oB), hard = sn > 0.34 && !knee ? 1 : 0, ft = knee ? 0.02 : tuft;
      const push = (LL, p, sd, outer) => { if (outer) { put(LL, off(p[0], p[1], g[i], -w1 * (0.6 + 0.3 * sn), sd * (knee ? -0.1 * w1 : 0)), ft); put(LL, off(p[0], p[1], g[i], tip * 0.55), ft * 1.15, hard); put(LL, off(p[0], p[1], g[i + 1], w1 * (0.65 + 0.3 * sn), sd * (knee ? -0.1 * w1 : 0)), ft); } else { put(LL, off(p[0], p[1], g[i], -w1 * 0.5 * (1 - sn)), 0); put(LL, p, 0, hard || (knee && sn > 0.34) ? 1 : 0); put(LL, off(p[0], p[1], g[i + 1], w1 * 0.5 * (1 - sn)), 0); } };
      push(A, pA, -1, t > 0); push(B, pB, 1, t <= 0); cut.push([A.length - 2, B.length - 2]); el.push({ p: t > 0 ? pA : pB, c: b, bis, am: sn, s: t > 0 ? -1 : 1, i });
    } else { put(A, off(b[0], b[1], g[i], 0, -w1), 0); put(B, off(b[0], b[1], g[i], 0, w1), 0); cut.push([A.length - 1, B.length - 1]); }
  }
  const nA = A.length, last = g[N - 2], endP = off(...C[N - 1], last, w(N - 1) * 0.5);
  const rootP = root === "round" ? [off(...S, g[0], -w(0) * 0.8, w(0) * 0.6), off(...S, g[0], -w(0) * 0.8, -w(0) * 0.6)].map((p) => [...p, tuft, 0]) : [];
  // the direction field belongs to the stretch AFTER a point: on the way back the fur lies against the order
  const P = [...A.map((p) => [p[0], p[1], p[2], p[3], 1, p[4]]), [...endP, 0, 0, 1], ...[...B].reverse().map((p) => [p[0], p[1], p[2], p[3], -1, p[4]]), ...rootP], e = furEdge(P, { k, seed, n: 2 }), EA = A.map((p) => [p[0], p[1]]), EB = B.map((p) => [p[0], p[1]]);
  let inn = "";
  const inP = (i, u, v) => { const a = C[i], b = C[i + 1], ww = lerp(w(i), w(i + 1), u); return off(lerp(a[0], b[0], u), lerp(a[1], b[1], u), g[i], 0, v * ww); };
  if (!far) {
    const hl = o.hairs ?? 7;
    let dk = "", li = "", H = "", Hd = "";
    for (let i = 0; i < N - 1; i++) {
      const end = i === N - 2 ? 0.8 : 0.99, nb = off(0, 0, g[i], 0, 1), ql = (nb[0] * dirC[0] + nb[1] * dirC[1]) / (Math.hypot(...dirC) || 1), sd = ql >= 0 ? 1 : -1, sm = clamp(Math.abs(ql) * 3);   // hollow side: a hand-cut dark plane that ends before the wrist; on the lit side one long muscle
      const U = [0.0, 0.16, 0.34, 0.52, 0.7, 0.86, 1].map((u) => lerp(i ? 0 : 0.06, end, u)), Q = [0.75, 0.3, 0.12, 0.26, 0.2, 0.46, 1.05].map((v, j) => v + (h1(seed + i, j + 7) - 0.5) * 0.16 + (1 - sm) * 0.95);
      dk += path([...U.map((u, j) => inP(i, u, -sd * Q[j])), ...[...U].reverse().map((u) => inP(i, u, -sd * 1.5))]);
      li += path(tubePts([0.1, 0.28, 0.46, 0.62].map((u, j) => inP(i, u, sd * [0.42, 0.5, 0.44, 0.34][j])), (u) => (w(i) + w(i + 1)) * 0.115 * sm * Math.sin(Math.PI * (0.06 + u * 0.88)), { tip: false })) + path(tubePts([0.58, 0.72, 0.86].map((u, j) => inP(i, u, sd * [0.02, 0.14, 0.3][j])), (u) => (w(i) + w(i + 1)) * 0.06 * sm * Math.sin(Math.PI * (0.06 + u * 0.88)), { tip: false }));
      for (let j = 0; j < hl; j++) { const u = 0.06 + 0.88 * ((j * 0.618 + h1(seed, i + 3)) % 1), v = 1.5 * (h1(seed * 3 + j, 5 + i) - 0.5), p = inP(i, u, v), l = k * (0.06 + 0.08 * h1(seed + j, 9 + i)), a = g[i] - v * 14 + (h1(seed + j, 2) - 0.5) * 8, m = sliver(p[0], p[1], Math.cos(a * D) * l, Math.sin(a * D) * l, Math.max(1.4, 0.011 * k), 0.06); if (j % 3) H += m; else Hd += m; }
    }
    inn += fillP(dk, TN.shade) + fillP(li, TN.plane) + fillP(Hd, M.furD) + fillP(H, TN.hair);
    for (const x of el) if (x.am > 0.2 && !knee) {   // skin drawn tight over the bone
      const q = off(...x.p, x.bis + 90 * x.s, -0.062 * k), r = 0.04 * k * Math.min(1, x.am * 1.8) * Math.min(1.3, W[Math.min(W.length - 1, x.i + 1)] / 0.08), P0 = [0, 60, 115, 180, 240, 300].map((a, j) => off(q[0], q[1], x.bis + a, r * [1.5, 1.05, 0.8, 1.35, 0.85, 1][j] * (0.9 + 0.3 * h1(seed, j + x.i))));
      inn += o.bald === true ? bald(P0, k, { seed: seed + x.i }) : fillP(path(P0), TN.plane); }
  }
  // the light: one line per piece and side, thin at both ends
  const line = (E0, j, sg) => { let s = ""; for (let i = 0; i < N - 1; i++) { const nx = off(0, 0, g[i], 0, sg); for (const [dir, col, am] of [[dirC, M.rimC, rimC], [dirW, M.rimW, rimW]]) { const l = Math.hypot(...dir) || 1, q = (nx[0] * dir[0] + nx[1] * dir[1]) / l, ww = Math.min(9, 0.018 * k) * am * clamp((q - 0.1) * 2.4) * (far ? 0.7 : 1) * (dir === dirW ? 0.62 : 1); if (ww < 0.5) continue; const a = cut[i][j], b = cut[i + 1][j], R = E0.slice(a, b + 1).map((p) => [p[0] - nx[0] * (iw * 0.5 + ww * 0.5), p[1] - nx[1] * (iw * 0.5 + ww * 0.5)]); s += fillP(path(tubePts(sample(R, 3), (u) => Math.max(0.3, ww * 0.5 * Math.pow(Math.sin(Math.PI * clamp(0.02 + 0.96 * u)), 0.8)), { tip: false })), col); } } return s; };
  inn += line(EA, 0, -1) + line(EB, 1, 1);
  const open = e.ink(0, nA - 1) + e.ink(nA + 1, nA + B.length);
  const s = form(e, { k, rimC: 0, rimW: 0, fill: o.fill ?? (far ? M.fur : TN.base), inner: inn, inkD: root === "round" ? e.ink(nA + 1, nA - 1) : open, ink: o.ink ?? 1 });
  if (o.owner) { const mid = C[Math.max(1, Math.floor((N - 1) / 2))], u = (p) => [p[0] / k, p[1] / k], q = { owner: o.owner, k, headH: o.headH ?? 1, creature: true, deep: true, side: true, ...(o.log ?? {}) }; if (o.leg) logLeg({ ...q, hip: u(S), knee: u(C[1]), ankle: u(C[N - 1]), heel: u(C[N - 1]), toe: u(off(...C[N - 1], last, 0.3 * k)), fwd: [0, 0] }); else logArm({ ...q, shoulder: u(N > 3 ? C[N - 3] : S), elbow: u(N > 2 ? C[N - 2] : [lerp(S[0], C[1][0], 0.5), lerp(S[1], C[1][1], 0.5)]), wrist: u(C[N - 1]), handLen: 0.6, sleeveW: 2 * W[0], cuff: u(C[N - 1]), glove: u(C[N - 1]) }); }
  return { svg: s, dir: last, end: C[N - 1], edges: { A: EA, B: EB }, P, elbows: el.map((x) => x.p) };
}

// ---------- hands. Units hh, wrist 0,0, the hand works toward +x; thumb on the -y side (screen up).
// finger: [base x, base y, ang (deg, + = away from the thumb), curl (deg per joint, + = bends toward the side `hook`), len, width]; claw = its own angle on top
const base = { T: [0.1, -0.12, -62, 26, 0.19, 0.056], 1: [0.265, -0.115, -17, 6, 0.185, 0.057], 2: [0.29, 0.0, 0, 3, 0.205, 0.059], 3: [0.255, 0.11, 19, -5, 0.175, 0.055], pw: 1, pl: 1, claw: 16, hook: 1, cl: 1, grip: [0.36, 0] };
const mk = (o) => { const r = { ...base, ...o }; for (const f of ["T", 1, 2, 3]) r[f] = base[f].map((v, i) => o[f]?.[i] ?? v); return r; };
const _ = undefined;
export const HANDS = {
  rest: mk({}),
  flat: mk({ T: [_, _, -74, 22, 0.21], 1: [_, _, -27, 8, 0.205], 2: [_, _, 0, 0, 0.225], 3: [_, _, 28, -8, 0.195], claw: 9 }),
  hook: mk({ T: [_, _, -48, 34, 0.17], 1: [_, _, -15, 10, 0.2], 2: [_, _, 1, 4, 0.215], 3: [_, _, 17, -4, 0.19], claw: 20, pl: 0.92, cl: 1.05 }),
  hang: mk({ T: [_, _, -26, 20, 0.19], 1: [_, _, -9, 7, 0.2], 2: [_, _, 2, 6, 0.22], 3: [_, _, 13, 3, 0.19], claw: 18, pw: 0.9 }),
  point: mk({ T: [0.12, -0.11, -36, 30, 0.17], 1: [0.27, -0.085, -3, 3, 0.29, 0.056], 2: [0.27, 0.015, 30, 34, 0.15], 3: [0.235, 0.1, 44, 34, 0.135], claw: 14, cl: 1.12, grip: [0.8, -0.05] }),
  pinch: mk({ T: [0.12, -0.1, -34, 16, 0.24, 0.054], 1: [0.27, -0.02, -14, -13, 0.21, 0.056], 2: [0.27, 0.055, 14, 12, 0.19], 3: [0.225, 0.115, 34, 12, 0.165], claw: 15, cl: 0.85, grip: [0.6, -0.17] }),
  grip: mk({ T: [0.14, -0.13, -20, 20, 0.26, 0.056], 1: [0.24, -0.11, 0, 9, 0.17], 2: [0.255, 0.0, 6, 9, 0.18], 3: [0.235, 0.105, 13, 9, 0.16], claw: 34, pl: 0.88, cl: 0.78, grip: [0.36, 0.0] }),
  walk: mk({ T: [_, _, -50, 46, 0.19], 1: [_, _, -20, 22, 0.21], 2: [_, _, 0, 14, 0.22], 3: [_, _, 20, 6, 0.19], claw: 34, pl: 0.85, cl: 1.1 }),
};
const blendH = (a, b, u) => { const r = {}; for (const q in a) r[q] = Array.isArray(a[q]) ? a[q].map((v, i) => lerp(v, b[q][i], u)) : lerp(a[q], b[q], u); return r; };
export function hand(o) {
  const { x, y, ang = 0, k = 300, side = 1, pose = "rest", spread = 1, view = "back", curl = 0, far = false, rimC = 1, rimW = 0, seed = 31, claw = 1, w: ww = 0.075, f: FX = {} } = o;
  let H = HANDS[pose]; if (!H) throw new Error(`tailypo hand: no pose "${pose}" (have ${Object.keys(HANDS).join(", ")})`);
  if (o.to) H = blendH(H, HANDS[o.to], clamp(o.u ?? 0)); if (pose === "grip" && o.grip != null) H = blendH(HANDS.rest, H, clamp(o.grip));
  const split = (pose === "grip" || o.to === "grip") && o.split !== false, ca = Math.cos(ang * D), sa = Math.sin(ang * D), pw = H.pw * (view === "side" ? 0.72 : 1), pl = H.pl;
  const T = (p) => { const a = p[0] * k, b = p[1] * k * side; return [x + a * ca - b * sa, y + a * sa + b * ca]; }, TP2 = (P) => P.map((p) => [...T(p), ...p.slice(2)]);
  const fin = (f) => {   // centre line of a lobe + its claw
    const [bx, by, a0, cu, len, w] = H[f], q = FX[f] || {}, A = a0 * (f === "T" ? 1 : spread) + (q.ang || 0), cu2 = (cu + (q.curl || 0) + curl * 42) * (f === "T" ? 1 : 1), L = len + (q.len || 0), C = [[bx * pl, by * pw]]; let a = A;
    for (let i = 0; i < 3; i++) { C.push(off(...C[i], a, L / 3)); a += cu2 / 1.6; }
    const e = C[3], cl = 0.23 * H.cl * claw * (f === "T" ? 0.84 : 1), sg = cu2 >= 0 ? 1 : -1, c0 = a - cu2 / 1.6 + H.claw * 0.25 * sg, K = [off(...e, c0, -0.03)]; let c = c0; for (let i = 0; i < 4; i++) { K.push(off(...K[i], c, cl / 3.6)); c += H.claw * sg * 0.95; }
    return { C, w, K, cl, sg };
  };
  const Fs = { T: fin("T"), 1: fin(1), 2: fin(2), 3: fin(3) };
  const clawS = (q) => { const wd = 0.034, O = tubePts(sample(q.K, 2), (u) => wd * Math.pow(1 - u, 0.72) + 0.0015, { tip: false }), d = path(TP2(O).map((p, i) => i === Math.floor(O.length / 2) || i === Math.floor(O.length / 2) - 1 ? [p[0], p[1], 1] : p)), sh = path(TP2(tubePts(sample(q.K, 2).map((p, i, C) => { const n = C[Math.min(i + 1, C.length - 1)], m = C[Math.max(0, i - 1)], g = Math.atan2(n[1] - m[1], n[0] - m[0]) / D; return off(...p, g, 0, q.sg * wd * 0.42 * (1 - i / C.length)); }), (u) => wd * 0.36 * (1 - u), { tip: false }))), li = path(TP2(tubePts(q.K.slice(0, 4).map((p) => off(...p, 0, 0, -q.sg * wd * 0.35)), (u) => wd * 0.2 * (1 - u), { tip: false }))); return fillP(d, far ? M.toothD : M.claw) + fillP(sh, M.toothD) + (far ? "" : fillP(li, M.clawL)) + st(d, Math.max(1.6, INKW * k * 0.62), E.ink); };
  // a lobe's two sides, root to tip, soft round end
  const lobe = (q) => { const O = tubePts(sample(q.C, 2), (u) => q.w * (1.04 - 0.1 * u + 0.1 * Math.sin(Math.PI * u) - 0.16 * Math.pow(u, 4)), { tip: true }); return O; };
  const web = (a, b, t) => { const p = lerpP([Fs[a].C[0]], [Fs[b].C[0]], 0.5)[0]; return [p[0] + t, p[1]]; };
  const Lw = -ww, Rw = ww, thumb = lobe(Fs.T), l1 = lobe(Fs[1]), l2 = lobe(Fs[2]), l3 = lobe(Fs[3]), cut = (L, a = 1) => L.slice(a, L.length - a);
  const furW = 0.02, start = [[-0.1, Lw, 0], [0.0, Lw * 1.02, furW]], endP = [[0.15 * pl, 0.17 * pw, 0], [0.06, lerp(ww, 0.17 * pw, 0.45), furW * 1.5], [0, Rw * 1.03, furW], [-0.1, Rw, 0]];
  const mark = (L) => L.map((p) => [p[0], p[1], 0]);
  const withT = [...start, [0.05, -0.115 * pw, 0], ...mark(cut(thumb, 2)), [0.185 * pl, -0.155 * pw, 0], ...mark(cut(l1)), [...web(1, 2, 0.055), 0], ...mark(cut(l2)), [...web(2, 3, 0.052), 0], ...mark(cut(l3)), [0.2 * pl, 0.16 * pw, 0], ...endP];
  const noT = [...start, [0.06, -0.125 * pw, 0], [0.15 * pl, -0.165 * pw, 0], ...mark(cut(l1)), [...web(1, 2, 0.055), 0], ...mark(cut(l2)), [...web(2, 3, 0.052), 0], ...mark(cut(l3)), [0.2 * pl, 0.16 * pw, 0], ...endP];
  const ordered = (L) => (side > 0 ? L : L), body = ordered(split ? noT : withT), eB = furEdge(TP2(body), { k, seed, dir: 1, n: 1 }), nB = body.length;
  // inside: dark hollows between the lobes, a plane along each lobe, fur on the back or bare pads in the palm
  const inn = () => {
    let s = ""; const TN = tones(), dk = (P) => fillP(path(TP2(P)), TN.shade), lt = (P, c = TN.plane) => fillP(path(TP2(P)), c);
    s += dk([[-0.02, 0.066], [0.09, 0.045 * pw], [0.19 * pl, 0.07 * pw], [0.27 * pl, 0.05 * pw], [0.24 * pl, 0.13 * pw], [0.27 * pl, 0.2 * pw], [0.1, 0.24 * pw], [0.02, 0.12]]);
    for (const f of split ? [1, 2, 3] : ["T", 1, 2, 3]) { const q = Fs[f], C = q.C, g = (p, i) => { const n = C[Math.min(3, i + 1)], m = C[Math.max(0, i - 1)]; return Math.atan2(n[1] - m[1], n[0] - m[0]) / D; }; s += dk(tubePts(C.map((p, i) => off(...p, g(p, i), 0, q.w * 0.72)), () => q.w * 0.42, { tip: true })) + lt(tubePts(C.map((p, i) => off(...p, g(p, i), 0, -q.w * 0.22)), (u) => q.w * 0.26 * Math.sin(Math.PI * (0.14 + u * 0.72)), { tip: false })); }
    if (view === "palm") s += lt([[0.05, -0.06], [0.14 * pl, -0.1 * pw], [0.23 * pl, -0.07 * pw], [0.245 * pl, 0.02], [0.2 * pl, 0.09 * pw], [0.09, 0.08 * pw], [0.03, 0.02]], M.skinB) + lt([[0.09, -0.05], [0.16 * pl, -0.075 * pw], [0.2 * pl, -0.04 * pw], [0.17 * pl, 0.01], [0.1, 0.0]], M.skinBL) + st(path(TP2([[0.06, 0.05], [0.12, 0.0], [0.2 * pl, 0.01]]), false), 0.01 * k, M.furD) + [1, 2, 3].map((f) => { const q = Fs[f].C[3], p = lerpP([Fs[f].C[2]], [q], 0.4)[0]; return lt([0, 72, 144, 216, 288].map((a) => off(...p, a, 0.03)), M.skinB); }).join("");
    else s += lt([[0.02, -0.05], [0.1, -0.085 * pw], [0.19 * pl, -0.085 * pw], [0.24 * pl, -0.03 * pw], [0.17 * pl, -0.02], [0.08, -0.02]]) + fillP([0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = -0.03 + 0.19 * h1(seed, i + 2) * pl, b = (h1(seed, i + 12) - 0.6) * 0.17 * pw, l = 0.05 + 0.05 * h1(seed, i + 22), p = T([a, b]), q = T([a + l, b + b * l * 2.4]); return sliver(p[0], p[1], q[0] - p[0], q[1] - p[1], Math.max(1.4, 0.011 * k), 0.06); }).join(""), TN.hair);
    return s;
  };
  const cs = (L) => L.map((f) => clawS(Fs[f])).join(""), F2 = (e, I, open) => form(e, { k, fill: o.fill ?? (far ? M.fur : tones().base), rimC: rimC * 0.62, rimW: rimW * 0.5, dirC: o.dirC, dirW: o.dirW, dash: o.dash, ink: o.ink ?? 1, inner: I, inkD: open, rootP: open ? TP2([[-0.2, -0.2], [-0.055, -0.2], [-0.045, 0.2], [-0.2, 0.2]]) : null });
  let under = "", over = "";
  if (split) { const tb = [...lobe(Fs.T)], e = furEdge(TP2([[0.02, -0.02, 0], [0.04, -0.1 * pw, 0], ...mark(cut(tb, 2)), [0.2 * pl, -0.1, 0], [0.2 * pl, 0.0, 0]]), { k, n: 1 }); under = cs(["T"]) + F2(e, "", undefined); over = cs([1, 2, 3]) + F2(eB, inn(), eB.ink(0, nB - 1)); }
  else over = cs(["T", 1, 2, 3]) + F2(eB, inn(), eB.ink(0, nB - 1));
  const at = { wrist: [x, y], tips: ["T", 1, 2, 3].map((f) => T(Fs[f].K[4])), palm: T([0.17, 0]), grip: pose === "pinch" ? T(lerpP([Fs.T.K[4]], [Fs[1].K[4]], 0.5)[0]) : T(H.grip), dir: ang };
  if (o.owner) logHand({ owner: o.owner, wrist: [x / k, y / k], tip: at.tips[2].map((v) => v / k), grip: at.grip.map((v) => v / k), pose: o.to ? (o.u > 0.5 ? o.to : pose) : pose, k, headH: 1, big: true, ...(o.log ?? {}) });
  return { svg: under + over, under, over, at };
}
export function handAt(o) { const l = globalThis.__HANDLOG; globalThis.__HANDLOG = null; const u = TP.uid("n"), z = hand({ ...o, x: 0, y: 0 }); globalThis.__HANDLOG = l; const p = o.by === "palm" ? z.at.palm : o.by != null && o.by !== "grip" ? z.at.tips[o.by] : z.at.grip; return hand({ ...o, x: o.at[0] - p[0], y: o.at[1] - p[1] }); }
// absolute M L Q C H V Z -> relative steps of a tenth px; the pen's rounded place is carried on, so nothing drifts
export function slim(svg) {
  const t = (v) => { const a = v < 0 ? -v : v, s = (a / 10 | 0) + (a % 10 ? "." + a % 10 : ""); return (v < 0 ? "-" : "") + (a < 10 && a ? s.slice(1) : s); };
  return svg.replace(/ d="([MLQCHVZ\d\s.,eE-]+)"/g, (m, d) => {
    if (d.length < 60) return m; let x = 0, y = 0, sx = 0, sy = 0, s = "";
    for (const c of d.match(/[MLQCHVZ][^MLQCHVZ]*/g)) {
      const k = c[0]; if (k === "Z") { s += "z"; x = sx; y = sy; continue; }
      const v = (c.slice(1).match(/-?[\d.]+(?:e-?\d+)?/gi) || []).map((q) => Math.round(q * 10)); let u = "";
      const add = (n) => { const w = t(n); u += (u && w[0] !== "-" ? " " : "") + w; };
      if (k === "H") { add(v[0] - x); x = v[0]; } else if (k === "V") { add(v[0] - y); y = v[0]; }
      else { const step = k === "C" ? 6 : k === "Q" ? 4 : 2; for (let i = 0; i + step <= v.length; i += step) { for (let j = 0; j < step; j += 2) { add(v[i + j] - x); add(v[i + j + 1] - y); } x = v[i + step - 2]; y = v[i + step - 1]; if (k === "M" && i === 0) { sx = x; sy = y; } } }
      s += (s ? k.toLowerCase() : "m") + u;
    }
    return ` d="${s}"`;
  });
}
