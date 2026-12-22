// La Lechuza's wings: the shut coat with two bumps, the wrapped coat, the gate, the walls of feathers (A2, 22 Dec 2026). USAGE follows in the header below.
import * as LZ from "../../legend-lz-look.mjs";
import { path, sample, taperLine } from "./kun-hands.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = LZ;
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : String(q).replace(/^(-?)0\./, "$1."); };
const f3 = (v) => { const q = Math.round(v * 1000) / 1000; return Object.is(q, -0) ? "0" : String(q).replace(/^(-?)0\./, "$1."); };
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const fill = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${f3(op)}"` : ""}/>`;
const j = (s, a = 1) => (hash(s) * 2 - 1) * a;

// ---------- the brush: a few seeded feather shapes per picture, stamped with <use>. Root 0,0, tip 0,100, WC wide.
const TONES = () => ({
  lit: { f: mix(M.feat, M.featL, 0.42), d: mix(M.feat, M.featL, 0.08), e: M.featL, g: mix(mix(M.gold, M.litD, 0.25), M.featGL, 0.14), gd: M.goldD },
  mid: { f: M.feat, d: mix(M.feat, M.featD, 0.55), e: mix(M.feat, M.featL, 0.4), g: mix(mix(M.gold, M.litD, 0.3), M.feat, 0.12), gd: M.goldD },
  dark: { f: mix(M.feat, M.featD, 0.5), d: M.featD, e: mix(M.feat, M.featD, 0.15), g: mix(M.goldD, M.feat, 0.25), gd: mix(M.goldD, M.featD, 0.6) },
  line: { f: mix(M.featD, M.feat, 0.15), d: mix(M.featD, E.ink, 0.35), e: mix(M.featD, M.feat, 0.5), g: null, gd: null },
  down: { f: M.down, d: M.downD, e: mix(M.down, E.white, 0.25), g: null, gd: null },
});
const WC = { covert: 36, primary: 21, tuft: 34, tuftR: 34, small: 44 };
const VAR = { covert: 5, primary: 4, tuft: 2, tuftR: 2, small: 3 };
const OUT = {
  covert: ["M-5 0C-14 14-18 38-17 60-16 77-8 90 1 101 9 91 17 77 17 58 18 36 14 14 6 0Z", "M-5 0C-15 16-18 40-18 62-17 74-13 82-9 88L-8 82-3 97 2 102C10 92 17 78 17 60 18 38 14 14 6 0Z", "M-5 0C-14 14-17 36-17 58-16 76-9 88-2 100 6 95 12 86 15 76L11 73 17 66C18 42 15 16 6 0Z"],
  small: ["M-8 0C-20 16-23 42-21 62-19 80-9 92 0 101 10 92 20 80 21 60 23 38 19 14 8 0Z", "M-8 0C-21 18-23 44-22 64-19 78-14 85-9 90L-7 84 1 101C11 91 20 78 21 58 22 36 18 14 8 0Z", "M-8 0C-20 14-23 40-21 60-19 78-10 90-1 101 7 95 14 88 18 78L14 75 21 66C23 42 19 16 8 0Z"],
  primary: ["M-4 0C-9 14-11 34-10.500 60L-7 65-10.300 69C-9 83-5 95 0 102 5 95 9 82 10 64 10.500 38 9 14 4 0Z", "M-4 0C-9 18-11 40-10 66-9 80-6 88-4 92L-2 85 1 102C6 94 10 80 10 60L6.500 54 10.200 49C10.500 30 8 14 4 0Z", "M-4 0C-9 20-11 44-10 72-8 86-3 97 2 103 7 92 10.500 74 10 52 10.500 32 8 14 4 0Z", "M-4 0C-9 16-11 40-10.300 62-10 70-9 78-7 84L-3 78-4 93 1 88 3 97C8 86 10.500 72 10 54L6 50 10.200 44C10 28 8 12 4 0Z"],
  tuft: ["M-9 0C-18 24-17 52-6 78L1 100C7 82 16 50 11 0Z", "M-9 0C-19 20-19 48-12 66L-8 64-1 100C8 78 15 48 11 0Z"],
};
const GOLD = {
  covert: ["M-17 62C-12 71-6 67 0 71 6 75 12 69 17 61 17 78 9 91 1 101-8 90-16 78-17 62Z", "M-18 66C-12 63-7 74 1 73 8 72 11 62 17 62 17 78 10 92 2 102L-3 97-8 82-9 88C-13 82-17 75-18 66Z", "M-17 63C-10 70-2 64 5 70 8 73 10 72 12 74L15 76C12 86 6 95-2 100-9 88-16 77-17 63Z"],
  primary: ["M-10.300 69C-6 60-3 68 1 63 5 58 7 65 10 60 10 80 5 95 0 102-5 95-9 83-10.300 69ZM-10.500 44C-6 40-3 47 0 42L1 52C-3 57-7 50-10.500 57Z", "M-10 52C-6 57-3 50-2 60L-1.500 84-4 92C-7 86-9 78-10 66ZM3 66C6 62 8 66 10 62 10 80 6 94 1 102 0 88 3 78 3 66ZM1.500 28C5 23 7 29 9 25L10.200 42C7 40 5 46 2 44Z", "M-10 72C-5 66-2 76 3 70 6 66 8 72 10 68 9 84 6 95 2 103-4 96-8 86-10 72ZM-9.500 34C-7 30-4 37-2 33L-3 48C-6 52-8 46-10.500 50Z", "M-9.500 76-7 84-3 78-4 93 1 88 3 97C8 86 10.500 72 10 62 5 66 2 60-1 68-4 74-7 70-9.500 76Z"],
};
function art(kind, v, tone, w) {
  const C = TONES()[tone], st = (o, q = 1, c = E.ink) => `fill="none" stroke="${c}" stroke-width="${f1(w * q)}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ""}`, base = OUT[kind === "tuftR" ? "tuft" : kind], out = base[v % base.length];
  if (kind === "tuft" || kind === "tuftR") return `<path d="${out}" fill="${C.f}"/><path d="M-4 20C-3 46 0 66 1 84M5 10C6 30 5 44 4 56" ${st(.5, .4)}/><path d="${out}" ${st(1, .85)}/>` + (kind === "tuftR" ? `<path d="M10 14C13 48 6 80 0 99" ${st(1, 1.15, E.moonRim)}/>` : "");
  if (kind === "primary") return `<path d="${out}" fill="${C.f}"/><path d="M-4 0C-9 14-10 26-10 38-6 32-3 46 0 38 3 30 6 40 9.600 32 9 16 7 8 4 0Z" fill="${C.d}"/><path d="M-10 36C-11 58-9 78-3 92-6 78-7.500 58-7 34Z" fill="${C.e}"/>`
    + (C.g ? `<path d="${GOLD.primary[v % 4]}" fill="${C.g}"/><path d="M4 72C6 77 4 85 2 90 1 83 2 77 4 72ZM-5 78C-3.500 81-4 85-5 87-7 85-6.500 81-5 78Z" fill="${C.f}"/>` : "") + `<path d="M0 6C1 40 1 70 0 96M-6 24C-7 40-7 50-6 58M5 44C6 56 5 66 4 74" ${st(.7, .42)}/><path d="${out}" ${st(1)}/>`;
  const sc = kind === "small", X = sc ? 1.25 : 1, gold = C.g && (sc ? v === 1 : v !== 4);
  return `<path d="${out}" fill="${C.f}"/><g${sc ? ' transform="scale(1.250 1)"' : ""}><path d="M-5 0C-14 14-16 28-17 42-12 36-9 48-4 40 0 34 4 46 9 39 12 35 15 44 17 38 16 22 12 10 6 0Z" fill="${C.d}"/><path d="M-17 44C-18 64-15 78-7 90-11 76-13 60-12.500 40Z" fill="${C.e}"/>`
    + (gold ? `<path d="${GOLD.covert[v % 3]}" fill="${C.g}"/><path d="M0 80C3 79 4 84 3 89 1 92-2 90-2 86-2 83-1 81 0 80Z" fill="${C.f}"/>` : "") + (v !== 3 && C.g && !sc ? `<path d="M${v % 2 ? -7 : 6} 47C${v % 2 ? -3 : 10} 47 ${v % 2 ? -3 : 10} 58 ${v % 2 ? -7 : 6} 58 ${v % 2 ? -11 : 2} 57 ${v % 2 ? -11 : 2} 48 ${v % 2 ? -7 : 6} 47Z" fill="${C.g}"/>` : "") + `</g>`
    + `<path d="M0 8C1 34 1 58 1 ${gold ? 76 : 92}M-9 30C-9 42-8 50-6 58M9 24C10 36 9 46 7 54" ${st(.7, .42)}/><path d="${out}" ${st(1)}/>`;
}
export function brush(inkPx = 5) {
  const used = new Map();
  const get = (kind, v, tone, s) => { const q = Math.round(Math.log2(s) * 1.5), key = `${kind}|${v}|${tone}|${q}`; if (!used.has(key)) used.set(key, { id: uid("f"), kind, v, tone, w: inkPx / 2 ** (q / 1.5) }); return used.get(key).id; };
  return {
    flip: 1,   // -1: mirrored feathers (the other wing)
    // one feather from its root a to its tip b, w px wide
    put(kind, seed, tone, a, b, w) {
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, sx = w / WC[kind] * this.flip, sy = l / 100;
      const id = get(kind, Math.floor(hash(seed) * VAR[kind]), tone, Math.sqrt(Math.abs(sx) * sy) || 1);
      return `<use href="#${id}" transform="matrix(${f3(dy / l * sx)} ${f3(-dx / l * sx)} ${f3(dx / 100)} ${f3(dy / 100)} ${f1(a[0])} ${f1(a[1])})"/>`;
    },
    defs() { return `<defs>${[...used.values()].map((u) => `<g id="${u.id}">${art(u.kind, u.v, u.tone, u.w).replace(/(\.\d)00/g, "$1").replace(/\.250/g, ".25")}</g>`).join("")}</defs>`; },
  };
}

// ---------- a surface: G[row][col] = [x, y]; u across (0..1), v along the feathers (0 root .. 1 tip). Smooth in both.
const cr = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
const at4 = (n, s) => { const i = Math.min(n - 2, Math.max(0, Math.floor(s * (n - 1)))); return [i, s * (n - 1) - i]; };
const line = (P, s) => { const N = P.length, [i, u] = at4(N, s), q = (k) => k < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : k >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[k], a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2); return [cr(a[0], b[0], c[0], d[0], u), cr(a[1], b[1], c[1], d[1], u)]; };
export const surf = (G) => (u, v) => line(G.map((r) => line(r, u)), v);
export const blendG = (A, B, u) => A.map((r, a) => r.map((p, b) => [lerp(p[0], B[a][b][0], u), lerp(p[1], B[a][b][1], u)]));
export const placeG = (G, x, y, k, sx = 1) => G.map((r) => r.map((p) => [x + p[0] * k * sx, y + p[1] * k]));
// rows of feathers on a surface, the last row first. rows: [{ v, len, n, kind, tone: name | (u, v) => name, wide, jit, u0, u1, skip }]
export function rowsOn(br, S, rows, o = {}) {
  const { seed = 1, t = 0, wind = 0.3, k = 300 } = o; let s = "";
  [...rows].reverse().forEach((r, ri) => {
    const n = r.n, u0 = r.u0 ?? 0, u1 = r.u1 ?? 1, sd = seed * 97 + (rows.length - ri) * 13.7;
    for (let q = 0; q < n; q++) {
      const i = (o.dir ?? 1) > 0 ? n - 1 - q : q, hs = sd + i * 3.1, off = ri % 2 ? 0.5 : 0, u = clamp(lerp(u0, u1, (i + 0.25 + off * 0.5 + j(hs, 0.13)) / n));
      if (r.skip && hash(hs + 5) < r.skip) continue;
      const v = r.v + j(hs + 1, 0.012), L = r.len * (1 + j(hs + 2, r.jit ?? 0.1)), du = j(hs + 3, 0.02);
      const a = S(u, v), b = S(clamp(u + du, -0.05, 1.05), v + L), a2 = S(u - 0.5 / n, v), b2 = S(u + 0.5 / n, v), wd = Math.hypot(a2[0] - b2[0], a2[1] - b2[1]);
      const c = S(u - 0.5 / n, v + L * 0.7), d = S(u + 0.5 / n, v + L * 0.7), w2 = Math.hypot(c[0] - d[0], c[1] - d[1]);
      if (wind && hash(hs + 7) < 0.3) { const g = Math.sin(t * (5 + 4 * hash(hs)) + hs) * wind * 0.035 * k; b[0] += g; b[1] += g * 0.3; }
      if (o.puff) { const e = o.puff(u, v + L); if (e) { b[0] += e[0]; b[1] += e[1]; } }
      s += br.put(r.kind ?? "covert", hs, typeof r.tone === "function" ? r.tone(u, v + L * 0.6, hs) : r.tone ?? "mid", a, b, Math.max(wd, w2) * (r.wide ?? 1.5));
    }
  });
  return s;
}
export const edgePts = (S, u, a = 0, b = 1, n = 12) => Array.from({ length: n + 1 }, (_, i) => S(u, lerp(a, b, i / n)));
export const outline = (S, v0 = 0, v1 = 1) => [...edgePts(S, 0, v0, v1), ...Array.from({ length: 9 }, (_, i) => S((i + 1) / 10, v1)), ...edgePts(S, 1, v0, v1).reverse(), ...Array.from({ length: 9 }, (_, i) => S(1 - (i + 1) / 10, v0))];
// the moon rim along an edge of a surface: broken, hand-cut, only on the silhouette
export function rimEdge(S, u, a, b, w, col = E.moonRim, seed = 1, n = 5) { let s = ""; for (let i = 0; i < n; i++) { const p = lerp(a, b, (i + 0.06 + 0.1 * hash(seed + i)) / n), q = lerp(a, b, (i + 0.94 - 0.14 * hash(seed + i + 9)) / n); s += taperLine(edgePts(S, u, p, q, 4), w, { col }); } return s; }

// one baby's breath: about 1.1 s, quick in, slow out; hold = seconds without breath are the caller's (pass 0)
export const babyBreath = (t) => { const u = ((t / 1.1) % 1 + 1) % 1; return u < 0.4 ? sm(0, 0.4, u) : 1 - sm(0.4, 0.95, u); };

// ---------- 1. the coat
// one shut wing (screen left; the right one is its mirror), hh from the head centre. Columns: outer edge .. front edge. Rows: joint .. tips
const WING = [[[-.86, -.8], [-.74, -.98], [-.56, -1.03], [-.4, -.86]], [[-1.13, -.2], [-.86, -.25], [-.55, -.3], [-.24, -.2]], [[-1.29, .6], [-.9, .62], [-.45, .68], [-.09, .74]], [[-1.27, 1.42], [-.86, 1.5], [-.4, 1.52], [.1, 1.48]], [[-1.02, 2.12], [-.74, 2.32], [-.34, 2.36], [.08, 2.2]]];
const OPEN = [[[-.86, -.8], [-.74, -.98], [-.56, -1.03], [-.4, -.86]], [[-1.2, -.2], [-1.02, -.25], [-.82, -.3], [-.5, -.2]], [[-1.42, .6], [-1.22, .62], [-1.0, .68], [-.74, .74]], [[-1.44, 1.42], [-1.24, 1.5], [-1.0, 1.52], [-.76, 1.48]], [[-1.3, 2.12], [-1.12, 2.32], [-.9, 2.36], [-.7, 2.2]]];
const WRAP = [[[-.74, -.55], [-.64, -.72], [-.48, -.76], [-.36, -.6]], [[-1.0, -.02], [-.8, -.05], [-.58, -.08], [-.36, -.1]], [[-1.1, .62], [-.8, .68], [-.42, .72], [-.02, .56]], [[-1.0, 1.24], [-.66, 1.36], [-.2, 1.38], [.3, 1.18]], [[-.72, 1.72], [-.42, 1.84], [-.04, 1.86], [.36, 1.7]]];
const ROWS = [{ v: .06, len: .19, n: 5, kind: "small" }, { v: .12, len: .24, n: 6 }, { v: .19, len: .3, n: 7 }, { v: .29, len: .32, n: 7 }, { v: .4, len: .34, n: 8 }, { v: .5, len: .36, n: 8, kind: "primary", wide: 1.5, jit: .1 }, { v: .58, len: .42, n: 9, kind: "primary", wide: 1.4, jit: .08 }];
const tuftEdge = (br, S, a, b, n, k, seed, tone = "mid", side = 0) => { let s = ""; for (let i = n - 1; i >= 0; i--) { const v = lerp(a, b, (i + .5) / n), e = side ? 1 : 0, g = side ? -1 : 1, p = S(e + g * .05, v), q = S(e - g * (.012 + .02 * hash(seed + i)), v + (b - a) / n * (1.7 + .6 * hash(seed + i + 40))); s += br.put(side ? "tuft" : "tuftR", seed + i, tone, p, q, k * .1); } return s; };
// a hole that hands (or a foot) open in the feathers: dark, soft down round its inside; the feathers lie aside, tips away from it.
// back = the hole + the feathers beside and under it, front = the ones that hang over it from above
export function slit(br, [cx, cy], rx, ry, ang, u, o = {}) {
  const { len = ry * .9, seed = 1, tone = () => "mid", n = 15, over = 4 } = o, R = ang * Math.PI / 180, q = sm(0, 1, u); if (q < .02) return { back: "", front: "" };
  const at = (a, m = 1) => { const x = Math.cos(a) * rx * q * m, y = Math.sin(a) * ry * m * (.55 + .45 * q); return [cx + x * Math.cos(R) - y * Math.sin(R), cy + x * Math.sin(R) + y * Math.cos(R)]; };
  const ring = (m, am, sd) => Array.from({ length: 16 }, (_, i) => at(i / 16 * Math.PI * 2, m * (1 + j(sd + i, am)))); let back = "", front = "";
  const F = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i + .5 + j(seed + i, .2)) / n * Math.PI * 2; F.push(a); }
  F.sort((a, b) => Math.sin(a) - Math.sin(b));
  for (const [i, a] of F.entries()) { const p = at(a, .96), z = at(a, 1.3), d = [z[0] - cx, z[1] - cy], l = Math.hypot(...d) || 1, up = Math.sin(a) < -.55, w = up ? .1 : .55, dx = d[0] / l * w, dy = up ? .1 : d[1] / l * w + (1 - w) * .8, m = Math.hypot(dx, dy) || 1, L = len * (.8 + .35 * hash(seed + i * 3)); if (up) continue; back += br.put("covert", seed + i * 1.7, tone(a), p, [p[0] + dx / m * L, p[1] + dy / m * L], len * .42); }
  back = fill(path(ring(1.16, .05, seed + 60)), mix(M.featD, E.ink, .35)) + back + fill(path(ring(1, .06, seed + 20)), M.downD) + fill(path(ring(.88, .1, seed + 30)), mix(M.featD, E.ink, .3)) + fill(path(ring(.68, .1, seed + 50)), E.ink);
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, p = at(a + j(seed + i, .1), 1.02), z = at(a + j(seed + i + 9, .16), .7 + .12 * hash(seed + i)); back += br.put("tuft", seed + i, "down", p, z, len * .2); }
  for (let i = 0; i < over; i++) { const a = -Math.PI / 2 + lerp(-.75, .75, over > 1 ? i / (over - 1) : .5), p = at(a, 1.25), z = at(a * .9 - .16, .35); front += br.put("covert", seed + 70 + i, tone(a), p, [lerp(p[0], z[0], .8) + (i - (over - 1) / 2) * len * .1, p[1] + len * (.72 + .2 * hash(seed + i))], len * .42); }
  return { back, front };
}
const bald = (S, u, v, w, h, k, seed) => { const c = S(u, v), e = S(u, v + h), f = S(u + w, v), dx = f[0] - c[0], L = [[0, 0], [.35, -.14], [.75, -.06], [1, .16], [.86, .5], [.9, .82], [.72, .62], [.6, 1.05], [.44, .66], [.26, .86], [.22, .5], [.05, .4]].map((p, i) => [c[0] + dx * p[0] + (e[0] - c[0]) * p[1], c[1] + (e[1] - c[1]) * p[1] + j(seed + i, .012) * k, i > 3 && i < 11 ? 1 : 0]);
  const d = path(L); return fill(d, M.down) + fill(path([L[0], L[1], [lerp(L[1][0], L[2][0], .4), L[1][1] + .06 * k], [lerp(L[0][0], L[8][0], .7), L[8][1]], L[10], L[11]]), M.downD, .8) + `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${f1(k * .013)}" stroke-linejoin="round"/>` + [.35, .62].map((q) => taperLine([[c[0] + dx * q, c[1] + (e[1] - c[1]) * .1], [c[0] + dx * (q + .04), c[1] + (e[1] - c[1]) * .5]], k * .008, { col: M.downD })).join(""); };
// what was the second bump: a scaly foot, shut round nothing. Bigger than a baby, black talons curled in
function emptyClaw([cx, cy], k, u, sx = 1) {
  const P = (L) => L.map((p) => [cx + p[0] * k * sx, cy + (p[1] + (1 - u) * -.25) * k]); let s = "";
  const toe = (C, w, talon, wd) => { const T = P(C), c1 = mix(M.legD, M.featD, .25), pts = sample(T, 5), N = pts.length; const tb = (a, b, o = 0) => path([...pts.map((p, i) => { const q = pts[Math.min(N - 1, i + 1)], r = pts[Math.max(0, i - 1)], an = Math.atan2(q[1] - r[1], q[0] - r[0]), h = lerp(a, b, i / (N - 1)) * k * (1 + .12 * Math.sin(i / (N - 1) * 9)); return [p[0] + Math.sin(an) * h, p[1] - Math.cos(an) * h]; }), ...pts.map((p, i) => { const q = pts[Math.min(N - 1, i + 1)], r = pts[Math.max(0, i - 1)], an = Math.atan2(q[1] - r[1], q[0] - r[0]), h = lerp(a, b, i / (N - 1)) * k * (o ? .1 : 1); return [p[0] - Math.sin(an) * h, p[1] + Math.cos(an) * h]; }).reverse()]);
    s += `<path d="${tb(w, wd)}" fill="${c1}" stroke="${E.ink}" stroke-width="${f1(k * .022)}" stroke-linejoin="round"/>` + fill(tb(w * .8, wd * .8, 1), M.leg, .6);
    for (let i = 3; i < N - 1; i += 3) { const p = pts[i], q = pts[i + 1], an = Math.atan2(q[1] - p[1], q[0] - p[0]), h = w * k * .85; s += taperLine([[p[0] + Math.sin(an) * h, p[1] - Math.cos(an) * h], [p[0] + Math.cos(an) * h * .4, p[1] + Math.sin(an) * h * .4], [p[0] - Math.sin(an) * h, p[1] + Math.cos(an) * h]], k * .012); }
    const d = path(P(talon)); s += `<path d="${d}" fill="${M.claw}" stroke="${E.ink}" stroke-width="${f1(k * .018)}" stroke-linejoin="round"/>` + taperLine(P([talon[0], talon[1], talon[2]].map((p) => [p[0] * .97 + .012, p[1] + .02])), k * .022, { col: M.clawL }); };
  toe([[.02, -.95], [.05, -.55], [.02, -.18]], .075, [[0, 0], [.01, .01], [.01, 0.02]], .1);
  toe([[.05, -.16], [.27, -.12], [.35, .08]], .07, [[.29, .06], [.42, .1], [.38, .3], [.16, .46, 1], [.27, .26]], .055);
  toe([[-.02, -.16], [-.24, -.1], [-.3, .1]], .07, [[-.36, .1], [-.24, .08], [-.2, .28], [-.0, .42, 1], [-.28, .36]], .055);
  toe([[0, -.16], [-.07, .0], [-.09, .16]], .075, [[-.16, .16], [-.02, .16], [.0, .36], [.13, .5, 1], [-.1, .46]], .058);
  toe([[.05, -.16], [.13, -.02], [.14, .13]], .07, [[.08, .13], [.21, .13], [.19, .33], [.04, .45, 1], [.1, .3]], .055);
  return s;
}
const SHADE = { lit: "mid", mid: "dark", dark: "line", line: "line" };
// both wings round her, from any pair of grids. st as in the header; o: { A (shut), B (open), hump, night 0 | 1 }
function shutWings(st, o) {
  const { x, y, k, t = 0, openL = 0, openR = 0, wind = 0.3 } = st, br = brush(Math.max(3.4, k * 0.0145)), P = (p) => [x + p[0] * k, y + p[1] * k];
  let front = ""; const at = {}, tn = (n) => o.night ? SHADE[n] : n;
  for (const side of [1, -1]) {   // the screen-right wing lies under the left one
    br.flip = -side; const nm = side < 0 ? "L" : "R";
    const open = side < 0 ? openL * .55 : openR, e = open < 1 ? sm(0, 1, open) : 1, G = placeG(blendG(o.A, o.B, e), x, y, k, -side), S = surf(G), od = path(outline(S, 0, .9)), S0 = surf(placeG(o.A, x, y, k, -side)), bc = S(...o.hump), b0 = P([side * o.at[0], o.at[1]]), h0 = S0(...o.hump), hc = [bc[0] + b0[0] - h0[0], bc[1] + b0[1] - h0[1]];
    if (e > .02) { // behind the open wing: her inside, only dark
      front += fill(path(outline(S0, .3, .86)), mix(M.featD, E.ink, .62)) + rowsOn(br, S0, [{ v: .3, len: .3, n: 5 }, { v: .5, len: .5, n: 6, kind: "primary", wide: 1.5 }].map((r) => ({ tone: "line", ...r })), { seed: 21, t, wind, k });
      if (side > 0) front += fill(path([[.0, .5], [.3, .38], [.72, .6], [.84, 1.1], [.74, 1.66], [.4, 1.86], [.08, 1.66], [-.04, 1.0]].map(P)), mix(M.featD, E.ink, .75)) + emptyClaw(P([side * o.at[0] - .03, o.at[1] + .02]), k * 1.08, sm(.1, .8, openR), side);
    }
    front += `<path d="${od}" fill="${tn("mid") === "dark" ? M.featD : mix(M.feat, M.featD, .4)}" stroke="${E.ink}" stroke-width="${f1(k * .024)}" stroke-linejoin="round"/>`
      + rowsOn(br, S, ROWS.map((r) => ({ ...r, wide: r.wide ?? 1.7, jit: r.jit ?? .16, tone: (u, v, h) => tn(u > .84 || (v < .36 && u > .62) ? "line" : u > .62 ? "dark" : u < .44 && hash(h + 3) < .45 ? "lit" : "mid") })), { seed: 3, t, wind, k })
      + (o.night ? "" : bald(S, .3, .4, .15, .13, k, 2) + bald(S, .62, .66, .12, .12, k, 8)) + tuftEdge(br, S, .02, .8, 21, k, 5, tn("mid"));
    const b = { size: 1, breath: 0, stir: 0, ...(side < 0 ? st.bumpL : st.bumpR) }, z = b.size * (side < 0 ? 1 : 1 - sm(.1, .6, openR));
    front += bump(br, hc, k * o.hs, -side, { ...b, size: z }, t, tn);
    if (side < 0 && openL > 0) { const q = slit(br, hc, k * .2, k * .36, 8, openL, { len: k * .3, seed: 31, tone: () => tn("mid") }); front += q.back + q.front; }
    at["bump" + nm] = hc; at["joint" + nm] = S(.5, 0); at["edge" + nm] = [.3, .5, .7, .9].map((v) => S(1, v));
  }
  at.slitL = [at.bumpL[0] - k * .06, at.bumpL[1] - k * .02]; at.slitR = [at.bumpL[0] + k * .08, at.bumpL[1] + k * .1];
  return { back: "", front: br.defs() + front, at };
}
export const coat = (st = {}) => shutWings({ x: 570, y: 560, k: 370, ...st }, { A: WING, B: OPEN, hump: [.6, .66], at: [.473, 1.216], hs: 1.12, night: 0 });
export const wrapped = (st = {}) => shutWings({ x: 590, y: 560, k: 330, ...st }, { A: WRAP, B: WRAP, hump: [.5, .62], at: [.4, 1.02], hs: .82, night: 1 });
// the hump of a curled baby: feathers run over it like meridians from its top, round the sides, tips under it
const HUMP = [[[-.1, -.33], [-.04, -.38], [.03, -.38], [.09, -.33]], [[-.29, -.16], [-.1, -.19], [.08, -.19], [.27, -.16]], [[-.35, .08], [-.13, .11], [.12, .11], [.33, .08]], [[-.27, .29], [-.1, .38], [.1, .38], [.25, .28]]];
function bump(br, [bx, by], k, sx, b, t, tn) {
  const s = b.size; if (s < .04) return "";
  // breath: the whole hump lifts toward us and up; stir: a knee or an elbow pushes against the feathers from inside and wanders
  const q = b.breath, W = (p, r, c) => { let X = p[0] * (1 + .055 * q), Y = p[1] * (1 + .05 * q) - .035 * q; if (b.stir) { const kx = -.2 + .3 * Math.sin(b.stir * 5.2), ky = .16 - .3 * b.stir, d = Math.hypot(p[0] - kx, p[1] - ky), g = Math.exp(-d * d / .025) * Math.sin(Math.PI * clamp(b.stir)) * .12; X += (p[0] - 0) * g * 2.2 + (kx < 0 ? -g : g) * .5; Y += g * .6 * (p[1] - 0); } return [X * s, Y * s]; };
  const S = surf(placeG(HUMP.map((r, a) => r.map((p, c) => W(p, a, c))), bx, by, k, sx));
  const sh = outline(S, 0, 1).map((p) => [bx + (p[0] - bx) * 1.13, by + (p[1] - by) * 1.06 + k * .055]);
  return fill(path(sh), mix(M.featD, E.ink, .5), .72) + `<path d="${path(outline(S, 0, .86))}" fill="${mix(M.feat, M.featD, .5)}" stroke="${E.ink}" stroke-width="${f1(k * .026)}"/>`
    + rowsOn(br, S, [{ v: -.03, len: .56, n: 5 }, { v: .16, len: .66, n: 6 }, { v: .4, len: .58, n: 7 }].map((r, i) => ({ tone: (u) => tn(i === 2 || u > .82 ? "mid" : "lit"), wide: 1.5, jit: .07, ...r })), { seed: 7, t, wind: 0, k });
}

// ---------- 2. the gate
export function gate(u = 1, { up = 0, t = 0 } = {}) {
  const br = brush(8); let s = "";
  for (const side of [-1, 1]) {
    const off = (1 - sm(0, 1, u)) * 900, dy = -sm(0, 1, up) * 2600, G = [0, .33, .66, 1].map((v) => [0, .33, .66, 1].map((w) => { const X = -260 + v * 940, Y = -300 + w * 2150 + v * 260; return [540 + side * (540 - X + off * (1 + .3 * v)), Y + dy * (1 + .2 * v)]; })), S = surf(G);
    s += fill(path(outline(S, 0, .9)), M.featD) + rowsOn(br, S, [{ v: 0, len: .3, n: 7 }, { v: .2, len: .3, n: 7 }, { v: .4, len: .75, n: 9, kind: "primary", tone: "mid", wide: 1.5 }], { seed: 5, t, k: 700 });
  }
  return br.defs() + s;
}

// ---------- 4. walls
export function featherWall(view, st = {}) {
  const { t = 0 } = st, br = brush(view === "FEATH" ? 9 : 6), R = { LEFTW: [560, 560, 1200, 2100], RIGHTW: [-140, -100, 560, 2100], FEATH: [-100, -160, 1180, 2060] }[view], big = view === "FEATH";
  const G = [0, .33, .66, 1].map((v) => [0, .33, .66, 1].map((u) => [lerp(R[0], R[2], u), lerp(R[1], R[3], v)])), S = surf(G), N = big ? 7 : 11;
  const back = fill(path(outline(S)), M.featD) + rowsOn(br, S, Array.from({ length: N }, (_, i) => ({ v: i / N - .04, len: 1.7 / N, n: big ? 6 : 6, tone: "mid" })), { seed: 11, t, wind: 0 });
  return { back: br.defs() + back, front: "", at: { slitL: [380, 1180], slitR: [430, 1330], hole: [540, 1000], bump: { LEFTW: [760, 1240], RIGHTW: [330, 1150], FEATH: [540, 960] }[view] } };
}
