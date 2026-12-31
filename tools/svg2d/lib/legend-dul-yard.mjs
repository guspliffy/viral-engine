// The Dullahan: OUTSIDE: the yard behind the open door (SILL), the night behind door and window (used by the cottage), and the ride away (YARD, key-I8). R1 (Opus 5.6), 22 Dec 2026.
// ============================== USAGE ==============================
//   import * as DY from "./legend-dul-yard.mjs";      per frame: DU.resetIds(); DU.mood("yard") FIRST.
//   const Y = DY.yard("YARD", t, o);      draw order:  Y.back -> Y.reflect(R) -> R.svg (the riders) -> Y.front -> Y.light -> DU.grade() DU.vignette() DU.grain()
//      const R = Y.mirror(ridersSvg);     R.svg = the riders (wrapped once), Y.reflect(R) = their copy on the wet stones (a <use>: costs nothing), broken by ripples. Riders stand on y = Y.at("ground").y
//      back   sky, clouds, moon, hill, cottage gable with one lit window, dry stone wall, wet flagstones + their mirror, the far beads      front  mid and near beads, splashes      light  moon haze + the window's glow
//   yard("SILL", t, o) is called by cottage("SILL"): the scene writer uses C.out / C.outFront there.
//   at(name) -> { x, y, k, s }: "ground" (middle of the frame, where the hooves stand) "moon" "window" "gable" "wall", or any [x, y, h] in cm.   cam   the camera.
//   o: rainT (stillState(t, stops) of folklore/stillness.mjs, or a number)     moon 0..1 how far it is out of the clouds (default 1)     over  camera override
//      tunnelAt { x, y, r }: from this point back to the left edge the beads are gone (the riders' size); burst [{ x, y, r, t0 }]: beads break there and fall; release { x, y, t0, v }: the rain comes back outward (all three as in stillness.rain)
//      lamps [{ x, y, r, col, a }]: his head: beads near it turn green, a pool lies on the wet stones      drift px: clouds      n how many beads (default 66 SILL, 104 YARD; YARD 0 = none, the scene draws them)      wallTo cm: how far the wall and the stones run (default -720; a panning camera needs more)
//   DY.nightBox(X, d, o)   the rainy night behind an opening (path d) for the cottage.     DY.kit(view, t, over)   the drawing tools both files share (not for scenes).
// Deterministic. YARD 90-130 KB, SILL's outside 60 KB.
import * as DU from "./legend-dul-look.mjs";
import * as DP from "./legend-dul-plan.mjs";
import { rain, beads } from "./folklore/stillness.mjs";
const { M, E, hash, mix, clamp, lerp } = DU;
export const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100, j = (s, a = 1) => (hash(s) * 2 - 1) * a, RAD = Math.PI / 180;
export const fill = (d, f, a = 1) => (d && a > 0.004 ? `<path d="${d}" fill="${f}"${a < 1 ? ` opacity="${r2(a)}"` : ""}/>` : "");
export const line = (d, c, w, a = 1) => (d && a > 0.004 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${r2(a)}"` : ""}/>` : "");
export const ink = (d, w, seed = 1, c = DU.INK) => { if (!d) return ""; const id = DU.uid("k"), da = Array.from({ length: 4 }, (_, i) => r1(w * (12 + 34 * hash(seed * 7 + i)))).join(" "); return `<g fill="none" stroke="${c}" stroke-linejoin="round" stroke-linecap="round"><path id="${id}" d="${d}" stroke-width="${r1(w)}"/><use href="#${id}" stroke-width="${r1(w * 0.55)}" stroke-dasharray="${da}" transform="translate(${r1(w * 0.28)},${r1(w * 0.22)})"/></g>`; };
export const clip = (d, inner, blend) => { if (!d || !inner) return ""; const id = DU.uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}>${inner}</g>`; };
export const glow = (x, y, r, col, a, { ry = r, mid = 0.45, blend = "screen" } = {}) => { if (a < 0.004) return ""; const id = DU.uid("g"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${r2(a)}"/><stop offset="${mid}" stop-color="${col}" stop-opacity="${r2(a * 0.42)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(r)}" ry="${r1(ry)}" fill="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}/>`; };
export const NP = (y) => (u, v) => [u, y, v], WP = (x) => (u, v) => [x, u, v], FP = (h) => (u, v) => [u, v, h];      // planes: (x, h) on y, (y, h) on x, (x, y) on h

export function kit(view, t = 0, over = {}) {
  const cam = DP.camera(view, over), sAt = (P) => cam.F / Math.max(14, cam.depth(P));
  const seen = (q, m = 30) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, y] of q) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); } return b > -m && a < 1080 + m && d > -m && c < 1920 + m; };
  const str = (q, close = true) => { let px = r1(q[0][0]), py = r1(q[0][1]), d = `M${px},${py}l`; for (let i = 1; i < q.length; i++) { const nx = r1(q[i][0]), ny = r1(q[i][1]), dx = r1(nx - px), dy = r1(ny - py); d += (i > 1 && dx >= 0 ? " " : "") + dx + (dy < 0 ? "" : ",") + dy; px = nx; py = ny; } return d + (close ? "Z" : ""); };
  const pd = (P3) => { const q = cam.poly(P3); return q.length > 2 && seen(q) ? str(q) : ""; };
  const rc = (pl, u0, v0, u1, v1) => pd([pl(u0, v0), pl(u1, v0), pl(u1, v1), pl(u0, v1)]);
  const wob = (pts, seed, amp = 0.28, per = 15) => { const out = []; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = Math.max(1, Math.round(L / per)); for (let q = 0; q < k; q++) { const u = q / k, e = q ? j(seed * 13 + i * 17 + q, amp) : 0; out.push([lerp(a[0], b[0], u) - (b[1] - a[1]) / L * e, lerp(a[1], b[1], u) + (b[0] - a[0]) / L * e]); } }); return out; };
  const cut = (pl, u0, v0, u1, v1, seed = 1, amp, per) => pd(wob([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], seed, amp, per).map(([u, v]) => pl(u, v)));      // a hand-cut rectangle on a plane
  const free = (pl, pts, close = true, ten = 0.5) => { const P = pts.map(([u, v]) => pl(u, v)); if (P.some((p) => cam.depth(p) < 14)) return ""; const q = P.map((p) => { const o = cam.project(p); return [o.x, o.y]; }); return seen(q) ? DU.smoothPath(q, close, ten) : ""; };      // a soft closed shape on a plane
  const disc = (pl, u, v, r, rv = r, seed = 0, amp = 0.02, n = 14) => free(pl, Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, k = 1 + (seed ? j(seed + i, amp) : 0); return [u + Math.cos(a) * r * k, v + Math.sin(a) * rv * k]; }));
  const ld = (A, B) => { if (cam.depth(A) < 14 || cam.depth(B) < 14) return ""; const a = cam.project(A), b = cam.project(B); return seen([[a.x, a.y], [b.x, b.y]], 4) ? `M${r1(a.x)},${r1(a.y)}l${r1(b.x - a.x)},${r1(b.y - a.y)}` : ""; };
  const pr = (P) => { const q = cam.project(P); return [q.x, q.y]; }, iw = (P, cm = 0.62, lo = 3.2, hi = 8.5) => clamp(sAt(P) * cm, lo, hi);
  const X = { view, cam, t, sAt, pd, rc, cut, wob, free, disc, ld, pr, iw, seen, str, shiny: [] };
  // a squared body: only the faces we see. cols { t, n, s, w, e, b } or one hex
  X.box = (b, c, o = {}) => { const [x0, x1, y0, y1, h0, h1] = b, C = cam.C, col = typeof c === "string" ? { t: mix(c, "#ffffff", 0.1), n: c, s: c, e: mix(c, DU.INK, 0.22), w: mix(c, DU.INK, 0.22), b: mix(c, DU.INK, 0.45) } : c, sd = o.seed ?? Math.round(x0 * 3 + y0 + h1), am = o.amp ?? 0.2;
    const F = [["n", C[1] < y0, NP(y0), x0, h0, x1, h1], ["s", C[1] > y1, NP(y1), x0, h0, x1, h1], ["w", C[0] < x0, WP(x0), y0, h0, y1, h1], ["e", C[0] > x1, WP(x1), y0, h0, y1, h1], ["b", C[2] < h0, FP(h0), x0, y0, x1, y1], ["t", C[2] > h1, FP(h1), x0, y0, x1, y1]]; let s = "", all = "";
    F.forEach(([k, on, pl, a, b2, c2, d2], i) => { if (!on || o.skip?.includes(k)) return; const d = cut(pl, a, b2, c2, d2, sd + i * 5, am, 22); if (!d) return; s += fill(d, col[k]); all += d; if (o.grain && "nsew".includes(k)) s += line(X.grain(pl, a, b2, c2, d2, sd + i, o.grain), mix(col[k], DU.INK, 0.4), iw([(x0 + x1) / 2, (y0 + y1) / 2, h0], 0.2, 1.2, 3.4), 0.8); if (o.grain && k === "b") s += line(X.grain(pl, a, b2, c2, d2, sd + i, o.grain), mix(col[k], DU.INK, 0.4), 2.4, 0.8); });
    return all ? s + ink(all, o.ink ?? iw([(x0 + x1) / 2, cam.depth([(x0 + x1) / 2, y1, h0]) > 14 ? y1 : y0, (h0 + h1) / 2]), sd) : ""; };
  // hand-cut slits along the longer side: wood grain
  X.grain = (pl, u0, v0, u1, v1, seed, n = 5) => { const up = Math.abs(v1 - v0) > Math.abs(u1 - u0), L = up ? v1 - v0 : u1 - u0, B = up ? u1 - u0 : v1 - v0; let d = ""; for (let i = 0; i < n; i++) { const a = L * (0.04 + 0.7 * hash(seed + i * 3.1)), l = Math.min(L * 0.95 - a, 4 + Math.abs(L) * 0.2 * hash(seed + i * 5.3)), b = B * ((i + 0.5 + j(seed + i, 0.3)) / n); d += up ? ld(pl(u0 + b, v0 + a), pl(u0 + b + j(i + seed, 0.2), v0 + a + l)) : ld(pl(u0 + a, v0 + b), pl(u0 + a + l, v0 + b + j(i + seed, 0.2))); } return d; };
  // upright boards on a plane
  X.boards = (pl, u0, v0, u1, v1, n, col, seed = 1, o = {}) => { let s = "", all = "", g = "", hi = ""; const P = pl((u0 + u1) / 2, (v0 + v1) / 2), w = iw(P, 0.42, 2.4, 6) * (o.lw ?? 1), D = o.dark ?? mix(col, DU.INK, 0.42); for (let i = 0; i < n; i++) { const a = lerp(u0, u1, i / n), b = lerp(u0, u1, (i + 1) / n), d = cut(pl, a, v0, b, v1, seed + i * 7, 0.18, 26); if (!d) continue; s += fill(d, mix(col, i % 2 ? D : o.lit ?? "#ffffff", 0.05 + 0.11 * hash(seed + i))); all += d; g += X.grain(pl, a + (b - a) * 0.15, v0, b - (b - a) * 0.12, v1, seed + i * 11, o.g ?? 3); hi += ld(pl(a + (b - a) * 0.1, v0 + 2), pl(a + (b - a) * 0.1, v1 - 2)); } return s + line(hi, o.lit ?? mix(col, "#ffffff", 0.3), w * 0.55, 0.55) + line(g, D, w * 0.75, 0.85) + line(all, DU.INK, w); };
  // laid stones on a plane: rows of soft blocks, 3 tones, mortar = what is behind
  X.stones = (pl, u0, u1, v0, v1, o = {}) => { const { rh = 15, rw = 26, seed = 1, cols = [M.stone, mix(M.stone, M.stoneD, 0.35), mix(M.stone, M.stoneLit, 0.45)], hole = null, gap = 0.5, soft = 0.24, dark = M.stoneD, lit = M.stoneLit, marks = 1 } = o, T = cols.map(() => ""), rows = Math.max(1, Math.round((v1 - v0) / rh)); let all = "", hi = "", sl = "";
    for (let r = 0; r < rows; r++) { const a0 = lerp(v0, v1, r / rows), a1 = lerp(v0, v1, (r + 1) / rows); let u = u0 - rw * hash(seed + r * 3.7), q = 0; while (u < u1) { const w = rw * (0.65 + 0.8 * hash(seed + r * 11 + q * 1.7)), x0 = Math.max(u0, u) + gap, x1 = Math.min(u1, u + w) - gap, id = seed + r * 31 + q * 7; u += w; q++; if (x1 - x0 < 3) continue; const y0 = a0 + gap + (r ? j(id, rh * 0.05) : 0), y1 = a1 - gap + (r < rows - 1 ? j(id + 1, rh * 0.05) : 0); if (hole && hole((x0 + x1) / 2, (y0 + y1) / 2, x0, x1, y0, y1)) continue;
      const cx = Math.min((x1 - x0) * 0.4, (y1 - y0) * soft * 1.6), cy = (y1 - y0) * soft, k = (i) => 0.7 + 0.6 * hash(id + i); const P = [[x0 + cx * k(1), y0], [x1 - cx * k(2), y0], [x1, y0 + cy * k(3)], [x1, y1 - cy * k(4)], [x1 - cx * k(5), y1], [x0 + cx * k(6), y1], [x0, y1 - cy * k(7)], [x0, y0 + cy * k(8)]], d = pd(P.map(([a, b]) => pl(a, b))); if (!d) continue;
      T[Math.floor(hash(id + 9) * cols.length)] += d; all += d; if (hash(id + 4) > 0.3) hi += ld(pl(x0 + cx * 0.9, y1 - (y1 - y0) * 0.14), pl(lerp(x0, x1, 0.35 + 0.35 * hash(id + 3)), y1 - (y1 - y0) * 0.12)); if (marks && hash(id + 5) > 0.35) { const mx = lerp(x0, x1, 0.3 + 0.4 * hash(id + 6)), my = lerp(y0, y1, 0.3 + 0.3 * hash(id + 7)); sl += ld(pl(mx, my), pl(mx + 3 + 3 * hash(id), my + j(id, 0.4))) + (hash(id + 8) > 0.5 ? ld(pl(mx + 1.6, my - 1.9), pl(mx + 4, my - 1.8)) : ""); } } }
    const w = o.ink ?? iw(pl((u0 + u1) / 2, (v0 + v1) / 2), 0.45, 2.6, 7); return T.map((d, i) => fill(d, cols[i])).join("") + line(hi, lit, w * 0.8, o.hi ?? 0.6) + line(sl, dark, w * 0.6, 0.8) + line(all, o.line ?? DU.INK, w); };
  return X;
}
// ---------------------------------------------------------------- the night
export const rainOf = (r, t) => (r && typeof r === "object" ? { ...r } : { t: r ?? t, frozen: 0, tBoard: t });
export const dropCols = () => ({ body: mix(M.dropD, M.drop, 0.3), dark: mix(M.dropD, M.night, 0.55), rim: M.drop, glint: E.glint, line: M.night });
const bank = (y, amp, seed, y1 = 1920, n = 12) => { let d = `M-20,${r1(y1)}L-20,${r1(y)}`; for (let i = 0; i < n; i++) { const w = 1120 / n, x = -20 + i * w; d += `q${r1(w * 0.5)},${r1(-amp * (0.4 + 0.9 * hash(seed + i)))} ${r1(w)},${r1(i === n - 1 ? 0 : j(seed + i * 3, amp * 0.18))}`; } return d + `L1100,${r1(y1)}Z`; };
// rain clouds and a tree line behind an opening d; hz = screen y of the tops of the bushes
export function nightBox(X, d, o = {}) {
  if (!d) return ""; const { hz = 1000, box = [0, 0, 1080, 1920], seed = 3 } = o, H = box[3] - box[1], dr = Math.sin(X.t * 0.07) * 14;
  const cl = (y, w, h, x, a) => `<path transform="translate(${r1(dr)},0)" d="M${r1(x - w)},${r1(y)}q${r1(w * 0.3)},${r1(-h)} ${r1(w * 0.8)},${r1(-h * 0.5)}t${r1(w * 0.9)},${r1(h * 0.1)}q${r1(w * 0.2)},${r1(h * 0.5)} ${r1(-w * 0.4)},${r1(h * 0.55)}t${r1(-w * 1.3)},${r1(-h * 0.15)}Z" fill="${mix(M.night2, M.cloud, 0.4)}" opacity="${a}"/>`;
  const bush = bank(hz, H * 0.075, seed, box[3] + 40, 9), bush2 = bank(hz + H * 0.07, H * 0.05, seed + 40, box[3] + 40, 13);
  return clip(d, fill(d, M.night) + fill(bank(box[1] + H * 0.5, H * 0.05, seed + 9, box[3] + 40, 4), mix(M.night, M.night2, 0.45)) + fill(bank(box[1] + H * 0.68, H * 0.04, seed + 19, box[3] + 40, 5), M.night2) + cl(box[1] + H * 0.2, (box[2] - box[0]) * 0.34, H * 0.05, lerp(box[0], box[2], 0.7), 0.55) + cl(box[1] + H * 0.38, (box[2] - box[0]) * 0.3, H * 0.04, lerp(box[0], box[2], 0.28), 0.45) + fill(bush, mix(M.night, M.leafD, 0.35)) + fill(bush2, mix(M.night, DU.INK, 0.4)) + (o.inner ?? ""));
}
export function moonDisc(x, y, r, a = 1, bare = false) {
  const c = DU.smoothPath(Array.from({ length: 16 }, (_, i) => { const an = i / 16 * Math.PI * 2, q = r * (1 + j(i + 3, 0.012)); return [x + Math.cos(an) * q, y + Math.sin(an) * q]; })), cr = [[-0.42, -0.36, 0.17], [0.1, -0.52, 0.1], [0.46, 0.0, 0.2], [-0.16, 0.14, 0.12], [-0.5, 0.3, 0.1], [0.1, 0.58, 0.16], [0.5, -0.5, 0.07], [-0.02, -0.12, 0.06]].map(([u, v, q], i) => DU.smoothPath(Array.from({ length: 8 }, (_, k) => { const an = k / 8 * Math.PI * 2, z = r * q * (1 + j(i * 9 + k, 0.12)); return [x + u * r + Math.cos(an) * z, y + v * r + Math.sin(an) * z * 0.86]; }))).join("");
  return `<g opacity="${r2(a)}">${bare ? "" : glow(x, y, r * 2.5, M.moonDisc, 0.42, { mid: 0.5 })}${fill(c, M.moonDisc)}${fill(cr, mix(M.moonDisc, M.night2, 0.2))}${clip(c, `<path d="M${r1(x + r * 0.3)},${r1(y - r)}C${r1(x + r * 0.95)},${r1(y - r * 0.5)} ${r1(x + r * 0.95)},${r1(y + r * 0.6)} ${r1(x + r * 0.1)},${r1(y + r)}L${r1(x + r * 1.2)},${r1(y + r)}V${r1(y - r)}Z" fill="${mix(M.moonDisc, M.cloud, 0.35)}" opacity=".5"/>`)}</g>`;
}
const cloudBar = (x, y, w, h, c, a) => `<path d="M${r1(x - w)},${r1(y)}C${r1(x - w * 0.6)},${r1(y - h)} ${r1(x - w * 0.2)},${r1(y - h * 0.5)} ${r1(x)},${r1(y - h * 0.8)}C${r1(x + w * 0.3)},${r1(y - h * 1.2)} ${r1(x + w * 0.6)},${r1(y - h * 0.4)} ${r1(x + w)},${r1(y - h * 0.1)}C${r1(x + w * 0.5)},${r1(y + h * 0.35)} ${r1(x + w * 0.2)},${r1(y + h * 0.1)} ${r1(x)},${r1(y + h * 0.4)}C${r1(x - w * 0.4)},${r1(y + h * 0.2)} ${r1(x - w * 0.7)},${r1(y + h * 0.4)} ${r1(x - w)},${r1(y)}Z" fill="${c}"${a < 1 ? ` opacity="${r2(a)}"` : ""}/>`;
function sky(X, o, mx, my, mr, hz) {
  const m = clamp(o.moon ?? 1), dr = (o.drift ?? 0) + X.t * 3, c = mix(M.night2, M.cloud, 0.8), c2 = mix(M.cloud, M.moonDisc, 0.14);
  let s = `<rect width="1080" height="1920" fill="${M.night}"/>` + fill(bank(hz * 0.42, 70, 5, hz + 60, 4), mix(M.night, M.night2, 0.35)) + fill(bank(hz * 0.66, 60, 15, hz + 60, 5), mix(M.night, M.night2, 0.75)) + fill(bank(hz * 0.85, 50, 25, hz + 60, 4), mix(M.night2, M.cloud, 0.35));
  let st = ""; for (let i = 0; i < 26; i++) { const x = 1080 * hash(i + 7), y = hz * 0.8 * hash(i + 27); if (Math.hypot(x - mx, y - my) > mr * 1.5) st += `M${r1(x)},${r1(y - 3)}l1.6,3l-1.6,3l-1.6,-3Z`; } s += fill(st, M.moonDisc, 0.55 * m);
  s += moonDisc(mx, my, mr, 0.25 + 0.75 * m);
  // the clouds slide off its face as it comes out
  const off = (1 - m) * mr * 2.2; s += cloudBar(mx + mr * 0.9 + dr * 0.4 - off, my + mr * 0.42, mr * 1.7, mr * 0.2, c2, 0.95) + cloudBar(mx - mr * 1.5 + off * 0.8 + dr * 0.3, my - mr * 0.5, mr * 1.6, mr * 0.22, c, 0.95) + (m < 0.98 ? cloudBar(mx + m * mr * 3, my, mr * 1.8, mr * 0.95 * (1 - m) + 6, c, 0.95) : "");
  return s + cloudBar(200 + dr, hz * 0.2, 250, 24, c, 0.9) + cloudBar(880 + dr * 0.7, hz * 0.62, 300, 26, c, 0.9) + cloudBar(300 + dr * 0.8, hz * 0.52, 210, 18, c, 0.7);
}
// ---------------------------------------------------------------- the wet yard floor
function flags(X, x0, x1, y0, y1, o = {}) {
  const h = DP.ROOM.yard, base = X.pd([[x0, y0, h], [x1, y0, h], [x1, y1, h], [x0, y1, h]]); if (!base) return { svg: "", d: "" };
  const c = [mix(M.water, M.wallstD, 0.5), mix(M.water, M.wallstD, 0.72), mix(M.water, M.waterL, 0.16)];
  return { d: base, svg: fill(base, mix(M.water, DU.INK, 0.35)) + X.stones(FP(h), x0, x1, y0, y1, { rh: o.rh ?? 34, rw: o.rw ?? 62, seed: 5, cols: c, gap: 0.8, soft: 0.3, dark: mix(M.water, DU.INK, 0.4), lit: M.waterL, hi: 0.55, line: mix(M.water, DU.INK, 0.6), ink: o.ink }) };
}
function ripples(X, hz, y1, n, seed, col, a) { let d = ""; for (let i = 0; i < n; i++) { const u = hash(seed + i * 3), y = lerp(hz, y1, u * u * 0.9 + 0.05), w = (18 + 90 * hash(seed + i * 5)) * (0.4 + (y - hz) / 460), x = 1080 * hash(seed + i * 7) + Math.sin(X.t * 0.9 + i) * 6, h = 1.5 + (y - hz) * 0.008; d += `M${r1(x - w)},${r1(y)}q${r1(w)},${r1(-h * 2)} ${r1(2 * w)},0q${r1(-w)},${r1(h * 2)} ${r1(-2 * w)},0Z`; } return fill(d, col, a); }
const wallCols = () => [M.wallst, mix(M.wallst, M.wallstD, 0.4), mix(M.wallst, M.moonDisc, 0.14)];
function dryWall(X, y, x0, x1, h, seed) { const b = DP.ROOM.yard, d = X.pd(X.wob([[x0, b], [x1, b], [x1, b + h], [x0, b + h]], seed, 2.4, 26).map(([u, v]) => [u, y, v])); return fill(d, mix(M.wallstD, DU.INK, 0.55)) + X.stones(NP(y), x0, x1, b, b + h, { rh: 17, rw: 34, seed, cols: wallCols(), soft: 0.34, dark: M.wallstD, lit: mix(M.wallst, M.moonDisc, 0.45) }); }
const tuft = (x, y, h, n, seed, sway) => { let d = ""; for (let i = 0; i < n; i++) { const a = j(seed + i, 0.6), hh = h * (0.5 + 0.5 * hash(seed + i * 3)), bx = x + (i - n / 2) * h * 0.11, tx = bx + a * hh * 0.7 + sway * hh * 0.06; d += `M${r1(bx - h * 0.045)},${r1(y)}Q${r1(bx + a * hh * 0.1)},${r1(y - hh * 0.6)} ${r1(tx)},${r1(y - hh)}Q${r1(bx + a * hh * 0.2 + h * 0.05)},${r1(y - hh * 0.5)} ${r1(bx + h * 0.05)},${r1(y)}Z`; } return d; };

export function yard(view = "YARD", t = 0, o = {}) {
  const X = kit(view, t, o.over ?? {}), { cam } = X, R = rainOf(o.rainT, t), hz = cam.v.cy, lamps = o.lamps ?? [], cols = dropCols(), sway = Math.sin(t * 1.3) * (1 - 0.7 * R.frozen);
  let tunnel = o.tunnel ?? []; if (o.tunnelAt) { const q = o.tunnelAt; tunnel = tunnel.slice(); for (let x = q.x; x > -q.r; x -= q.r * 0.7) tunnel.push({ x, y: q.y, r: q.r }); }
  const rn = { ...R, near: view === "SILL" ? 18 : 22, n: o.n ?? (view === "SILL" ? 66 : 104), seed: 9, cols, burst: o.burst, tunnel, release: o.release, lamps, tA: o.tA };
  const pool = lamps.map((q) => glow(q.x, o.ground ?? X.pr([0, -200, DP.ROOM.yard])[1] + 60, q.r * 1.5, q.col ?? E.glow, 0.5 * (q.a ?? 1), { ry: q.r * 0.34 })).join("");
  if (view === "SILL") {
    const mx = 352, my = 452, box = [150, 180, 930, 1830], wallY = -430, F = flags(X, -260, 700, -430, -26, { rh: 40, rw: 58 });
    let s = sky(X, o, mx, my, 78, hz) + fill(bank(hz - 6, 90, 61, 1400, 5), mix(M.night, M.leafD, 0.5)) + fill(bank(hz + 60, 40, 71, 1400, 8), mix(M.night, M.leafD, 0.25)) + F.svg + dryWall(X, wallY, -260, 226, 74, 33) + dryWall(X, wallY, 330, 700, 74, 43);
    s += fill(tuft(230, X.pr([0, wallY, -17])[1] + 6, 60, 9, 3, sway) + tuft(790, X.pr([0, wallY, -17])[1] + 8, 66, 9, 13, sway), mix(M.leaf, M.night, 0.3));
    // the moon lies on the wet stones
    let m = ""; for (let i = 0; i < 9; i++) { const y = hz + 300 + i * 46, w = 74 - i * 4 + 16 * hash(i + 2); m += `M${r1(mx + 40 - w + Math.sin(t * 0.9 + i) * 6)},${r1(y)}q${r1(w)},-11 ${r1(2 * w)},0q${r1(-w)},11 ${r1(-2 * w)},0Z`; } s += clip(F.d, fill(m, M.moonDisc, 0.42 * (o.moon ?? 1)) + ripples(X, hz + 260, 1800, 22, 7, M.waterL, 0.45)) + pool;
    s += X.box([DP.DOOR.x0 - 14, DP.DOOR.x1 + 14, -50, -10, -30, -15], { t: mix(M.wallst, M.moonDisc, 0.12), n: M.wallstD, s: mix(M.wallstD, M.wallst, 0.4), e: M.wallstD, w: M.wallstD, b: M.wallstD }, { amp: 0.6 });
    return { back: s + rain({ ...rn, box, layer: "far" }), front: rain({ ...rn, box, layer: "mid" }) + rain({ ...rn, box, layer: "near" }), light: glow(mx, my, 420, M.moonDisc, 0.18 * (o.moon ?? 1)), X, cam, beads: () => beads({ ...rn, box }) };
  }
  // -------- YARD, key-I8
  const mx = 755, my = 262, mr = 132, box = [-10, -10, 1090, 1920], gy = X.pr([0, -200, DP.ROOM.yard])[1], b = DP.ROOM.yard, RM = DP.ROOM;
  let s = sky(X, o, mx, my, mr, hz) + fill(`M430,${r1(hz + 40)}C600,${r1(hz - 90)} 760,${r1(hz - 170)} 900,${r1(hz - 186)}S1060,${r1(hz - 200)} 1100,${r1(hz - 178)}V${r1(hz + 60)}Z`, mix(M.night, M.leafD, 0.42)) + fill(bank(hz - 20, 52, 81, hz + 90, 7), mix(M.night, M.leafD, 0.22));
  // the ruined arch on the hill
  s += fill(`M880,${r1(hz - 178)}v-58l12,-10 10,4 9,-9 12,6v32q12,-22 26,-3v-26l10,-7 11,8v70Z`, mix(M.night, M.leafD, 0.34)) + fill(`M922,${r1(hz - 176)}v-26q10,-20 22,-2v30Z`, mix(M.night2, M.cloud, 0.3));
  // the cottage: gable end near us, thatch, chimney, one lit window
  const wx = 40, W = DP.WINDOW, N0 = NP(0), G = WP(wx); let hs = "";
  const wn = X.cut(N0, wx, b, 440, RM.eave, 3, 0.8, 40), gab = X.pd([[wx, 0, b], [wx, 250, b], [wx, 250, RM.eave], [wx, 125, RM.ridge - 6], [wx, 0, RM.eave]]);
  hs += fill(gab, mix(M.lime, M.night2, 0.62)) + fill(wn, mix(M.lime, M.cloud, 0.42)) + clip(wn, fill(X.free(N0, [[36, -20], [70, -20], [60, 60], [74, 130], [58, 235], [36, 240]]), mix(M.lime, M.night2, 0.6), 0.8) + X.stones(N0, wx, 64, b, 210, { rh: 24, rw: 20, seed: 8, cols: [mix(M.wallst, M.lime, 0.2), M.wallst], hole: (u, v) => hash(u + v) > 0.62, marks: 0, hi: 0 })) + ink(gab + wn, 5, 5);
  const wd = X.rc(N0, W.x0 - 14, W.h0 - 30, W.x1 + 4, W.h1), wq = X.pr([(W.x0 + W.x1) / 2 - 5, 0, 168]), bars = X.ld(N0(161.5, W.h0 - 30), N0(161.5, W.h1)) + X.ld(N0(W.x0 - 14, 161), N0(W.x1 + 4, 161));
  hs += X.box([W.x1 + 4, W.x1 + 24, -4, 0, W.h0 - 32, W.h1 + 2], mix(M.door, M.night2, 0.25), { grain: 2 }) + X.box([W.x0 - 34, W.x0 - 14, -4, 0, W.h0 - 32, W.h1 + 2], mix(M.door, M.night2, 0.25), { grain: 2 }) + fill(wd, E.flame) + clip(wd, fill(X.disc(N0, 156, 150, 17, 24, 4, 0.05), E.flameCore, 0.8)) + line(bars, M.beamD, 6) + ink(wd, 6, 9) + X.box([W.x0 - 17, W.x1 + 7, -6, 0, W.h0 - 35, W.h0 - 30], mix(M.lime, M.night2, 0.4));
  const roof = X.pd(X.wob([[wx - 12, -14], [440, -14], [440, 125], [wx - 12, 125]], 9, 2, 30).map(([u, v]) => [u, v, 228 + (v + 14) * 0.73])), Rf = (u, v) => [u, v, 228 + (v + 14) * 0.73]; let st = "", st2 = "", sc = "";
  for (let i = 0; i < 90; i++) { const u = wx - 10 + 290 * hash(i + 3), v = -10 + 122 * hash(i + 53), q = X.ld(Rf(u, v), Rf(u + j(i, 1.4), v + 14 + 12 * hash(i + 9))); if (i % 2) st += q; else st2 += q; } for (let u = wx - 12; u < 330; u += 15) sc += X.ld(Rf(u, 104), Rf(u + 7.5, 116)) + X.ld(Rf(u + 7.5, 116), Rf(u + 15, 104));
  const rp = X.pr([64, 125, 326]); hs += X.box([66, 112, 104, 146, 300, 372], { n: mix(M.wallst, M.night2, 0.15), w: M.wallstD, t: M.wallst, s: M.wallstD, e: M.wallstD, b: M.wallstD }, { grain: 2 }) + [72, 94].map((x) => X.box([x, x + 11, 118, 130, 380, 398], mix("#a8503e", M.night2, 0.35), { ink: 4 })).join("") + X.box([62, 116, 100, 150, 372, 380], { n: M.wallst, w: M.wallstD, t: M.wallst, s: M.wallstD, e: M.wallstD, b: M.wallstD });
  hs += fill(roof, mix(M.thatch, M.night2, 0.4)) + clip(roof, fill(X.pd([Rf(wx - 14, 60), Rf(440, 60), Rf(440, 126), Rf(wx - 14, 126)]), mix(M.thatch, M.moonDisc, 0.18), 0.4) + line(st, mix(M.thatchD, M.night, 0.2), 4, 0.9) + line(st2, mix(M.thatch, M.moonDisc, 0.3), 3, 0.7) + line(sc, mix(M.thatchD, M.night, 0.1), 5)) + ink(roof, 6.5, 12);
  let ev = ""; for (let u = wx - 11; u < 330; u += 4) ev += X.ld([u, -14, 229], [u + j(u, 1), -14.5, 219 + 4 * hash(u)]); hs += line(ev, mix(M.thatchD, M.thatch, 0.4), 6); void rp;
  const wl = dryWall(X, 40, o.wallTo ?? -720, 34, 92, 23), F = flags(X, o.wallTo ?? -720, 560, -860, 0, { rh: 46, rw: 90 }), hid = DU.uid("h"), base = X.pr([0, 0, b])[1];
  s += `<g id="${hid}">${wl}${hs}</g>` + fill(`M-10,${r1(base - 6)}H1090V1930H-10Z`, mix(M.water, M.night, 0.35)) + F.svg;
  // everything upright lies on the wet stones once more
  let mb = ""; for (let i = 0; i < 9; i++) { const y = 1688 + i * 27, w = mr * Math.sqrt(Math.max(0.06, 1 - ((i - 4) / 4.7) ** 2)) * (0.9 + 0.2 * hash(i + 4)), cx = mx + 70 + Math.sin(t * 0.8 + i * 1.7) * 9, th = i % 3 === 1 ? 13 : 17; mb += `M${r1(cx - w)},${r1(y)}q${r1(w)},${-th} ${r1(2 * w)},0q${r1(-w)},${th} ${r1(-2 * w)},0Z`; }
  const gd = `M-10,${r1(base)}H1090V1930H-10Z`;
  s += clip(gd, `<use href="#${hid}" transform="translate(0,${r1(2 * base)}) scale(1,-1)" opacity=".42"/>` + `<rect x="-10" y="${r1(base)}" width="1100" height="700" fill="${M.water}" opacity=".34"/>` + fill(mb, M.moonDisc, 0.62 * (0.2 + 0.8 * (o.moon ?? 1))) + glow(wq[0], 2 * base - wq[1], 190, E.flame, 0.4) + ripples(X, base + 10, 1920, 34, 17, M.waterL, 0.42) + ripples(X, base + 20, 1920, 16, 57, mix(M.water, M.night, 0.5), 0.6)) + pool;
  if (o.n !== 0) s += rain({ ...rn, box: [-10, -10, 1090, base], layer: "far" });
  const tf = fill(tuft(60, 1935, 200, 13, 3, sway) + tuft(1030, 1938, 180, 12, 23, sway), mix(M.leafD, M.night, 0.35)) + fill(tuft(10, 1935, 150, 9, 43, sway) + tuft(960, 1938, 110, 8, 63, sway), mix(M.leaf, M.night, 0.3));
  const names = { ground: null, moon: null, window: [161, 0, 168], gable: [40, 0, 100], wall: [-100, 40, 75] };
  const at = (nm) => { if (nm === "ground") return { x: 540, y: gy, s: X.sAt([0, -200, 0]), k: X.sAt([0, -200, 0]) * DP.HH }; if (nm === "moon") return { x: mx, y: my, r: mr }; const q = cam.project(Array.isArray(nm) ? nm : names[nm]); return { x: q.x, y: q.y, s: q.s, k: q.s * DP.HH }; };
  const mirror = (svg) => { const id = DU.uid("m"); return { id, svg: `<g id="${id}">${svg}</g>` }; };
  const reflect = (R0, yM = gy + 4) => `<g opacity=".62">${clip(`M-10,${r1(yM)}H1090V1930H-10Z`, `<use href="#${R0.id}" transform="translate(0,${r1(2 * yM)}) scale(1,-1)"/>`)}</g>` + clip(gd, ripples(X, yM + 6, 1920, 26, 97, mix(M.water, M.waterL, 0.25), 0.8));
  return { back: s, mirror, reflect, front: (o.n === 0 ? "" : rain({ ...rn, box, layer: "mid" }) + rain({ ...rn, box, layer: "near" })) + tf, light: glow(mx, my, 620, M.moonDisc, 0.16 * (o.moon ?? 1)) + glow(wq[0], wq[1], 230, E.flame, 0.42), at, cam, X, beads: () => beads({ ...rn, box }) };
}
