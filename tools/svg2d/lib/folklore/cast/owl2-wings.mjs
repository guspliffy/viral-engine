// La Lechuza's wings: the shut coat with two bumps, the wrapped coat, the gate, the walls of feathers (A2, 22 Dec 2026). USAGE follows in the header below.
import * as LZ from "../../legend-lz-look.mjs";
import { path, sample, taperLine } from "./kun-hands.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = LZ;
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : String(q).replace(/^(-?)0\./, "$1."); };
const f3 = (v) => { const q = Math.round(v * 1000) / 1000; return Object.is(q, -0) ? "0" : String(q).replace(/^(-?)0\./, "$1."); };
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const fill = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${f3(op)}"` : ""}/>`;
const j = (s, a = 1) => (hash(s) * 2 - 1) * a;

// ---------- the brush: a few seeded feather shapes per picture, stamped with <use>
const TONES = () => ({
  lit: { f: mix(M.feat, M.featL, 0.42), d: M.feat, e: M.featL, g: mix(M.gold, M.featL, 0.05), gd: M.goldD },
  mid: { f: M.feat, d: mix(M.feat, M.featD, 0.7), e: mix(M.feat, M.featL, 0.6), g: mix(M.gold, M.feat, 0.14), gd: M.goldD },
  dark: { f: mix(M.feat, M.featD, 0.55), d: M.featD, e: mix(M.feat, M.featD, 0.2), g: mix(M.goldD, M.feat, 0.3), gd: mix(M.goldD, M.featD, 0.6) },
  line: { f: mix(M.featD, M.feat, 0.22), d: M.featD, e: mix(M.featD, M.feat, 0.55), g: null, gd: null },
  down: { f: M.down, d: M.downD, e: mix(M.down, E.white, 0.25), g: null, gd: null },
});
const WC = { covert: 56, scale: 66, primary: 25 };
function art(kind, v, tone, w) {
  const C = TONES()[tone], st = (o, k = 1) => `fill="none" stroke="${E.ink}" stroke-width="${f1(w * k)}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ""}`;
  if (kind === "primary") {
    const out = ["M-4 0C-9 14-12 34-11.5 60L-8 64-11 68C-11 82-6 95-1 101 5 95 11 82 11.5 64 12 38 9 14 4 0Z", "M-4 0C-10 18-12 40-11 66-10 80-6 88-4 91L-2 87 0 100C7 94 11 80 11 60L8 55 11.5 50C11 32 8 14 4 0Z", "M-4 0C-9 20-12 44-11 72-9 86-3 97 2 102 8 92 12 74 11 52 11 32 8 14 4 0Z"][v % 3];
    const g = C.g ? [`M-11 62C-6 58-4 66 0 62 4 58 8 66 11 60 11 82 5 94-1 99-6 94-10 82-11 62ZM-11 40C-6 36-3 42 1 38L2 48C-3 52-8 46-11.5 52Z`, `M-11 50C-6 56-3 48-2 58L-1 80C-6 84-8 78-10.5 74ZM3 66C6 62 9 66 11 62 11 80 7 90 1 97 0 86 4 78 3 66ZM2 26C5 22 8 27 9.5 24L11 40C7 38 6 44 2 42Z`, `M-11 70C-5 64-2 74 3 68 6 64 9 70 11 66 10 84 6 95 2 100-4 96-9 86-11 70ZM-10 34C-7 30-4 36-2 32L-3 46C-6 50-9 44-11 48Z`][v % 3] : "";
    return `<path d="${out}" fill="${C.f}"/><path d="M-4 0C-9 14-10 26-10 36-6 30-3 44 0 36 3 28 6 38 9.6 30 9 16 7 8 4 0Z" fill="${C.d}"/>` + (g ? `<path d="${g}" fill="${C.g}"/><path d="M4 72C6 78 3 86 1 92 0 84 2 78 4 72ZM-6 70C-5 74-6 78-8 80Z" fill="${C.f}"/>` : "") + `<path d="M0 4C1 40 1 70 0 97" ${st(.75, .5)}/><path d="${out}" ${st(1)}/>`;
  }
  const sc = kind === "scale", x = sc ? 1.18 : 1, P = (d) => d.replace(/-?\d+(\.\d+)? -?\d+(\.\d+)?/g, (m) => { const [a, b] = m.split(" "); return f1(a * x) + " " + b; });
  const out = P(["M-8 0C-24 20 -31 50 -26 72C-22 91 -8 101 1 100C14 99 26 87 27 68C30 46 23 18 9 0Z", "M-8 0C-26 24 -30 52 -27 70C-24 86 -16 95 -8 96L-6 90L-2 101C14 99 27 88 28 66C29 44 22 18 9 0Z", "M-8 0C-22 18 -29 44 -27 66C-25 88 -10 99 0 101C12 98 22 92 25 80L20 77L27 72C29 48 24 20 9 0Z"][v % 3]);
  const g = C.g && !sc && v !== 4 ? P(["M-27 66C-22 60 -16 74 -10 68C-6 62 4 64 8 70C14 74 20 60 27 64C26 87 14 98 1 99C-9 99 -23 88 -27 66Z", "M-28 68C-20 74 -14 64 -6 72C0 78 8 66 14 70C19 72 23 64 28 62C27 86 16 97 -1 99L-5 88L-8 95C-16 93 -25 86 -28 68Z", "M-27 72C-20 66 -12 78 -4 72C2 68 10 76 18 70L26 72L20 77L24 81C20 91 10 97 0 99C-10 97 -24 90 -27 72Z"][v % 3]) : "";
  return `<path d="${out}" fill="${C.f}"/><path d="${P("M-8 0C-19 16 -25 30 -28 46C-20 40 -16 54 -9 46C-4 40 2 54 9 46C15 40 20 50 27 42C24 24 18 12 9 0Z")}" fill="${C.d}"/>`
    + (g ? `<path d="${g}" fill="${C.g}"/><path d="${P("M-5 80C-1 76 6 78 6 83C5 89 -4 89 -5 80Z")}" fill="${C.f}"/><path d="${P("M-4 56C0 52 6 54 5 60C3 65 -4 63 -4 56Z")}" fill="${C.g}"/>` : `<path d="${P("M-26 60C-24 84 -12 96 -2 97C-14 88 -20 76 -22 58Z")}" fill="${C.e}"/>`)
    + `<path d="M0 30C2 50 1 64 0 ${g ? 70 : 88}M-14 56C-10 62 -7 66 -4 72M15 52C11 58 8 62 5 68" ${st(.6, .45)}/><path d="${out}" ${st(1)}/>`;
}
export function brush(inkPx = 5) {
  const used = new Map();
  const get = (kind, v, tone, s) => { const q = Math.round(Math.log2(s) * 1.5), key = `${kind}|${v}|${tone}|${q}`; if (!used.has(key)) used.set(key, { id: uid("f"), kind, v, tone, w: inkPx / 2 ** (q / 1.5) }); return used.get(key).id; };
  return {
    // one feather from its root a to its tip b, w px wide
    put(kind, seed, tone, a, b, w) {
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, wc = WC[kind], sx = w / wc, sy = l / 100;
      const id = get(kind, Math.floor(hash(seed) * 3), tone, Math.sqrt(sx * sy) || 1);
      return `<use href="#${id}" transform="matrix(${f3(dy / l * sx)} ${f3(-dx / l * sx)} ${f3(dx / 100)} ${f3(dy / 100)} ${f1(a[0])} ${f1(a[1])})"/>`;
    },
    defs() { return `<defs>${[...used.values()].map((u) => `<g id="${u.id}">${art(u.kind, u.v, u.tone, u.w)}</g>`).join("")}</defs>`; },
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
      const a = S(u, v), b = S(clamp(u + du, -0.05, 1.05), v + L), a2 = S(Math.max(0, u - 0.5 / n), v), b2 = S(Math.min(1, u + 0.5 / n), v), wd = Math.hypot(a2[0] - b2[0], a2[1] - b2[1]);
      const c = S(Math.max(0, u - 0.5 / n), v + L * 0.7), d = S(Math.min(1, u + 0.5 / n), v + L * 0.7), w2 = Math.hypot(c[0] - d[0], c[1] - d[1]);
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
const WING = [[[-.82, -.84], [-.7, -.98], [-.52, -1.02], [-.36, -.8]], [[-1.13, -.2], [-.86, -.25], [-.55, -.3], [-.26, -.2]], [[-1.3, .6], [-.9, .62], [-.45, .68], [-.06, .74]], [[-1.27, 1.42], [-.86, 1.5], [-.4, 1.52], [.1, 1.48]], [[-1.02, 2.16], [-.74, 2.34], [-.34, 2.38], [.1, 2.24]]];
const OPEN = [[[-.82, -.84], [-.7, -.98], [-.52, -1.02], [-.36, -.8]], [[-1.2, -.2], [-1.02, -.25], [-.82, -.3], [-.5, -.2]], [[-1.42, .6], [-1.22, .62], [-1.0, .68], [-.74, .74]], [[-1.44, 1.42], [-1.24, 1.5], [-1.0, 1.52], [-.76, 1.48]], [[-1.3, 2.16], [-1.12, 2.34], [-.9, 2.38], [-.7, 2.24]]];
const ROWS = [{ v: .0, len: .15, n: 5 }, { v: .08, len: .15, n: 6 }, { v: .16, len: .15, n: 7 }, { v: .24, len: .16, n: 7 }, { v: .32, len: .16, n: 8 }, { v: .4, len: .17, n: 8 }, { v: .48, len: .18, n: 9 }, { v: .55, len: .34, n: 9, kind: "primary", wide: 1.35 }, { v: .62, len: .4, n: 9, kind: "primary", wide: 1.3, jit: .12 }];
export function coat(st = {}) {
  const { x = 570, y = 560, k = 370, t = 0, openL = 0, openR = 0, wind = 0.3 } = st, br = brush(Math.max(3.2, k * 0.0135)), P = (p) => [x + p[0] * k, y + p[1] * k];
  let back = "", front = "";
  for (const side of [1, -1]) {   // the screen-right wing lies under the left one
    const open = side < 0 ? 0 : openR, G = placeG(blendG(WING, OPEN, sm(0, 1, open)), x, y, k, -side), S = surf(G);
    front += fill(path(outline(S, 0.02, .93)), M.featD) + rowsOn(br, S, ROWS.map((r) => ({ ...r, tone: (u, v) => u > .8 ? "dark" : v < .5 && u < .5 ? "lit" : "mid" })), { seed: 3, t, wind, k }) + rimEdge(S, 0, .02, .9, k * .016, E.moonRim, 3, 7);
    front += bump(br, P([side * .473, 1.216]), k, -side, { size: 1, breath: 0, ...(side < 0 ? st.bumpL : st.bumpR) }, t, side < 0 ? 1 - openL * .4 : 1 - openR);
  }
  return { back, front: br.defs() + front, at: { bumpL: P([-.473, 1.216]), bumpR: P([.473, 1.216]), jointL: P([-.6, -1]), jointR: P([.6, -1]), slitL: P([-.5, 1.1]), slitR: P([-.3, 1.2]) } };
}
const HUMP = [[[-.12, -.3], [-.05, -.35], [.05, -.35], [.12, -.3]], [[-.3, -.12], [-.1, -.1], [.1, -.1], [.28, -.12]], [[-.33, .1], [-.12, .17], [.12, .17], [.32, .1]], [[-.24, .27], [-.1, .36], [.08, .36], [.22, .27]]];
function bump(br, [bx, by], k, sx, b, t, show = 1) {
  const s = b.size * show; if (s < .03) return "";
  const q = b.breath * .05, G = placeG(HUMP.map((r, a) => r.map((p) => [p[0] * s * (1 + q * 1.4), p[1] * s * (1 + q) - q * .6])), bx, by, k, sx), S = surf(G);
  const sh = outline(S, 0, 1).map((p) => [bx + (p[0] - bx) * 1.12, by + (p[1] - by) * 1.1 + k * .05]);
  return fill(path(sh), M.featD, .75) + fill(path(outline(S, 0, .95)), M.feat) + rowsOn(br, S, [{ v: 0, len: .34, n: 4 }, { v: .2, len: .34, n: 5 }, { v: .42, len: .34, n: 6 }, { v: .66, len: .34, n: 6, tone: "mid" }].map((r) => ({ tone: "lit", wide: 1.5, ...r })), { seed: 7, t, wind: 0, k });
}
export function wrapped(st = {}) { const { x = 590, y = 560, k = 330 } = st, c = coat({ ...st, x, y, k }); return c; }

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
