// Manananggal: THE EDGE, a ring of dark wet leathery petals, closed like a mouth (D2, 22 Dec 2026). Truth: design/ref/manananggal-sheet.jpg (legs; the bud under her blouse).
// ============================== USAGE ==============================
//   import { petals } from "./mnn-petals.mjs";        MN.resetIds() + MN.mood(..) first in every frame
//   const p = petals({ x, y (middle of the ring's BASE: where the waistband / the torso ends), w (px, base width; Tala's legs 1.05 hh, a bud under a torso 0.75..0.9 hh), tilt deg (+ = clockwise),
//       edge "ring" (stands on top of legs, points up) | "bud" (hangs under a torso, points down; its tip = at.tip),  view "side" | "above" (looks down INTO the ring: the RIM shots), elev: deg (overrides view: 10 side, 40 above),
//       open 0..1 (0 shut like a mouth, 1 = wide, the dark inside shows), search 0..1 (single petals lift and feel about), t (s: they always breathe), clench 0..1 (they pull shut hard: flinch),
//       salt 0..1 (white grains on the rims), shrivel 0..1 (dry, curled, ashy), light -1 | 1 (lamp side, default -1 = left), seed })
//   -> { back, front, at: { rim: [x, y] middle of the opening (salt goes in here), rimW, tip, left, right (ends of the ring) } }
//   DRAW ORDER   back -> what goes INTO the ring or grows out of it (salt, smoke, the other half sinking on) -> front.  Skirt / torso BEFORE both: the petals' fat ends lie over the cloth.
//   MATEO'S SPLIT   his waist parts: petals({ edge: "bud" }) under the upper half + petals({ edge: "ring" }) on the trousers, same x and w; grow them with `grow` 0..1 (they push out of the line, no pop).
//   Tools for D2's other files: ink(d, w), line(P, w) a thin-ended brush line, shape(d, fill, w, inner) filled + clipped + inked with one path, f1, T2 (rotate + move points), ease, ss. Weight: 21 KB a ring, 13 KB a bud.
// Pure functions of (t, numbers).
import * as MN from "../../legend-mnn-look.mjs";
import { path, poly, sample, tubePts, f1 } from "./re-hands.mjs";
const { M, E, clamp, lerp, hash, mix } = MN, D = Math.PI / 180, TAU = Math.PI * 2;
export { path, poly, sample, tubePts, f1 };
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const ss = (a, b, v) => ease((v - a) / (b - a));
// swelling ink line (two slightly shifted strokes)
export function ink(d, w, { col = E.ink, swell = 0.2, fill = "none" } = {}) {
  const a = `stroke="${col}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"`;
  if (!swell || w < 4) return `<path d="${d}" fill="${fill}" ${a}/>`;
  const id = MN.uid("i"), o = f1(w * swell); return `<path id="${id}" d="${d}" fill="${fill}" ${a}/><use href="#${id}" x="${o}" y="${o}"/>`;
}
// tapered brush line through points: a lens, thin at both ends (a / b = 0: that end stays blunt)
export function line(P, w, { col = E.ink, a = 1, b = 1, op = 1 } = {}) {
  const N = P.length, n = (i) => { const p = P[Math.max(0, i - 1)], q = P[Math.min(N - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l * w / 2, (q[0] - p[0]) / l * w / 2]; };
  const A = [], B = [], C = N === 2 ? [P[0], [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2], P[1]] : P; if (N === 2) P = C; const m = P.length;
  for (let i = 0; i < m; i++) { if ((i === 0 && a) || (i === m - 1 && b)) { if (i === 0) A.push([P[0][0], P[0][1], 1]); else A.push([P[i][0], P[i][1], 1]); continue; } const q = n(i); A.push([P[i][0] + q[0], P[i][1] + q[1]]); B.unshift([P[i][0] - q[0], P[i][1] - q[1]]); }
  return `<path d="${path([...A, ...B])}" fill="${col}"${op < 1 ? ` opacity="${f1(op * 100) / 100}"` : ""}/>`;
}
// a filled, inked shape whose outline is written ONCE: d, fill, w (ink), inner = marks clipped to it
export function shape(d, fill, w, inner = "", { col = E.ink, swell = 0.2, inkOn = true } = {}) {
  const c = MN.uid("c"), a = c + "a", o = f1(w * swell), u = (x) => `<use href="#${a}" fill="none"${x}/>`;
  return `<clipPath id="${c}"><path id="${a}" d="${d}"/></clipPath><use href="#${a}" fill="${fill}"/>` + (inner ? `<g clip-path="url(#${c})">${inner}</g>` : "") + (inkOn && w ? `<g stroke="${col}" stroke-width="${f1(w)}" stroke-linejoin="round">${u("")}${w >= 5 ? u(` x="${o}" y="${o}"`) : ""}</g>` : "");
}
export const T2 = (x, y, ang = 0, s = 1, f = 1) => { const c = Math.cos(ang * D), q = Math.sin(ang * D); return (p) => { const a = p[0] * s * f, b = p[1] * s; return [x + a * c - b * q, y + a * q + b * c, ...(p[2] ? [1] : [])]; }; };

const PROF = [[0, 0.7], [0.15, 0.95], [0.34, 1], [0.56, 0.8], [0.77, 0.36]];
export function petals(o = {}) {
  const { x = 540, y = 960, w = 300, tilt = 0, edge = "ring", view = "side", open = 0, search = 0, t = 0, clench = 0, salt = 0, shrivel = 0, light = -1, seed = 7, grow = 1 } = o;
  const bud = edge === "bud", el = (o.elev ?? (view === "above" ? 40 : 10)) * D, sE = Math.sin(el), cE = Math.cos(el), up = bud ? 1 : -1, S = T2(x, y, tilt);
  const abv = clamp((el / D - 10) / 28), dry = ease(shrivel), g = Math.max(0.02, ease(grow)), lw = Math.max(3, 0.019 * w);
  const base = mix(M.petal, M.ashD, dry * 0.75), dark = mix(M.petalD, M.ashD, dry * 0.45), lit = mix(M.petalL, M.ash, dry * 0.8), wet = mix(M.petalL, "#f3dcec", 0.5 * (1 - dry));
  // rows: [count, radius, height, half width, phase, how far it leans to the middle]
  const ROWS = bud ? [[8, 0.43, 0.46, 0.185, 0.5, 0.42], [6, 0.35, 0.68, 0.215, 0, 0.86]] : [[9, 0.43, lerp(0.335, 0.34, abv), 0.185, 0.5, lerp(0.1, 0.62, abv)], [8, 0.34, lerp(0.41, 0.34, abv), 0.16, 0, lerp(0.42, 0.95, abv)]];
  const L = [];
  ROWS.forEach(([N, R0, H0, W0, ph, lean], row) => {
    for (let i = 0; i < N; i++) {
      const h1 = hash(seed + row * 31 + i * 3.7), h2 = hash(seed + row * 17 + i * 5.3), th = (i + ph) / N * TAU + Math.PI / 2 + (h1 - 0.5) * 0.12;
      const live = search * Math.max(0, Math.sin(t * (1.0 + 0.5 * h1) + h2 * TAU)), op = clamp(open + 0.035 * Math.sin(t * 1.8 + th * 0.5) + live * 0.38 - clench * 0.25, -0.15, 1.05);
      const cl = lean * (1 - op) + 0.22 * clench * (row ? 1 : 1.6) + dry * 0.35, H = H0 * w * (bud && row ? 0.72 + 0.36 * Math.max(0, Math.sin(th)) ** 3 : 1) * (0.92 + 0.16 * h2) * g * (1 - 0.2 * Math.max(0, op)) * (1 - 0.32 * dry), R = R0 * w * (bud ? 1 : lerp(0.96, 1, g));
      const cs = Math.cos(th), sn = Math.sin(th), f = Math.abs(sn), sway = (search * 0.2 * Math.sin(t * (1.5 + h2) + h1 * TAU) + 0.02 * Math.sin(t * 1.3 + h1 * 9) + dry * 0.3 * (h1 - 0.5)) * w * 0.5;
      const C = [];
      for (let j = 0; j <= 10; j++) { const s = j / 10, r = R * (1 + 0.16 * Math.sin(Math.PI * Math.min(1, s * 1.25)) * (1 - dry) - cl * s * s + (op > 0 ? op * 0.52 * s ** 1.6 : 0)), h = H * (s - 0.10 * op * s * s);
        C.push([r * cs + sway * s * s * (f > 0.3 ? 1 : 0.3), up * h * cE + r * sn * sE]); }
      const wd = W0 * w * (bud && row ? 0.8 + 0.25 * f : 1) * lerp(0.56, 1, f) * (1 - 0.3 * dry) * lerp(0.75, 1, g);
      L.push({ C, wd, z: sn + (sn > 0 ? -row : row) * 0.001, row, front: sn > 0.02, sn, cs, h1, h2, op });
    }
  });
  const at = (C, s) => { const q = clamp(s) * 10, i = Math.min(9, Math.floor(q)), u = q - i; return [lerp(C[i][0], C[i + 1][0], u), lerp(C[i][1], C[i + 1][1], u)]; };
  const nor = (C, s) => { const a = at(C, Math.max(0, s - 0.12)), b = at(C, Math.min(1, s + 0.12)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const side = (C, s, q) => { const p = at(C, s), n = nor(C, s); return [p[0] + n[0] * q, p[1] + n[1] * q]; };
  const draw = (q) => {
    const { C, wd, h1, h2 } = q, sg = nor(C, 0.4)[0] > 0 ? 1 : -1, W = (s) => { for (let i = 1; i < PROF.length; i++) if (s <= PROF[i][0]) return wd * lerp(PROF[i - 1][1], PROF[i][1], (s - PROF[i - 1][0]) / (PROF[i][0] - PROF[i - 1][0])); return wd * 0.05; };
    const Lp = PROF.map(([s, v]) => side(C, s, -sg * wd * v)), Rp = PROF.map(([s, v]) => side(C, s, sg * wd * v)), tip = [...at(C, 1), 1], b0 = side(C, 0, 0), bn = [b0[0] - (C[1][0] - C[0][0]) * 0.55, b0[1] - (C[1][1] - C[0][1]) * 0.55];
    const d = path([bn, ...Lp, tip, ...Rp.slice().reverse()].map(S)), far = !q.front && !bud, fl = far ? mix(base, dark, 0.7) : q.row ? mix(base, dark, 0.3) : base;
    const lt = light < 0 ? -1 : 1, e = (s, v) => side(C, s, sg * lt * wd * v);   // v < 0 = away from the lamp
    let s = `<path d="${path([e(-0.02, -0.15), e(0.2, -0.42), e(0.5, -0.38), e(0.8, -0.1), [...at(C, 1), 1], e(0.8, -1.2), e(0.4, -1.5), e(0, -1.4)].map(S))}" fill="${dark}"/>`;
    if (!far) {
      s += line([e(0.12, 0.62), e(0.35, 0.72), e(0.62, 0.45)].map(S), wd * 0.24, { col: lit });
      s += line([e(0.2, 0.18), e(0.45, 0.24), e(0.74, 0.1)].map(S), wd * 0.13, { col: lit });
      s += line([e(0.1, -0.55), e(0.36, -0.62), e(0.6, -0.42)].map(S), wd * 0.12, { col: base }) + line([e(0.45, 0), e(0.7, 0.02), e(0.94, 0)].map(S), wd * 0.12, { col: lit });
      if (dry < 0.7 && h1 > 0.25) s += line([e(0.28, 0.66), e(0.42 + 0.1 * h2, 0.62)].map(S), wd * 0.12, { col: wet, op: 0.9 * (1 - dry) });
      if (dry > 0.2) s += line([e(0.1, 0), e(0.4, 0.2), e(0.6, -0.1), e(0.85, 0.05)].map(S), lw * 0.5, { op: dry });
    } else s += line([e(0.3, 0.3), e(0.55, 0.32), e(0.8, 0.1)].map(S), wd * 0.12, { col: base });
    s = shape(d, fl, lw, s);
    if (salt > 0) for (let j = 0; j < 9; j++) { const a = hash(seed + h1 * 90 + j * 2.9), c = hash(seed + h2 * 70 + j * 4.1); if (a * 0.92 + 0.04 > salt) continue;
      const sP = 0.5 + 0.5 * c, p = S(side(C, sP, (j % 2 ? 1 : -1) * W(sP) * (0.75 + 0.3 * a))), r = w * (0.008 + 0.009 * hash(j * 7 + h1 * 50)); s += `<path d="${poly([[p[0] - r, p[1] - r * 0.4], [p[0] + r * 0.2, p[1] - r], [p[0] + r, p[1] + r * 0.2], [p[0] - r * 0.3, p[1] + r]])}" fill="${j % 3 ? M.salt : M.saltS}"/>`; }
    return s;
  };
  const bk = L.filter((q) => !q.front && (!bud || q.sn > -0.4)).sort((a, b) => a.z - b.z), fr = L.filter((q) => q.front).sort((a, b) => (b.row - a.row) || (Math.abs(b.cs) - Math.abs(a.cs)));
  // the dark inside
  const rr = w * (0.36 + 0.08 * open), hy = up * w * 0.16 * g * cE, E0 = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU; return S([rr * Math.cos(a), hy + rr * Math.sin(a) * Math.max(0.12, sE)]); });
  const pit = bud ? "" : `<path d="${path(E0)}" fill="${mix(M.throat, M.ashD, dry * 0.4)}"/>` + (open > 0.15 && dry < 0.6 ? line([S([-rr * 0.5, hy + rr * sE * 0.25]), S([-rr * 0.1, hy + rr * sE * 0.42]), S([rr * 0.35, hy + rr * sE * 0.3])], w * 0.018, { col: lit, op: ease((open - 0.15) * 2) }) : "");
  return { back: pit + bk.map(draw).join(""), front: fr.map(draw).join(""), at: { rim: S([0, up * w * 0.36 * cE * g]), rimW: rr * 2, tip: S([0, up * w * (bud ? 0.84 : 0.42) * cE * g]), left: S([-0.5 * w, 0]), right: S([0.5 * w, 0]) } };
}
