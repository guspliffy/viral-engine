// Izanami: THE LIGHT of the land of the dead: his one flame, the blue we see by, the crack of day. A4 (Opus 5.6), 22 Dec 2026. Colours = legend-iz-look.mjs.
// ============================== USAGE ==============================
//   import * as IL from "./legend-iz-light.mjs";      after IZ.mood(...)
//   FLAME shots:  const P = IP.poolAt("HALL"), L = IL.pool({ ...P, t, dying });
//     order:  under().back -> L.floor -> under().mid -> people -> under().front -> L.dark -> L.screen -> IZ.grade() IZ.vignette() IZ.grain()
//     pool({ x, y, r, a = 1, t, squash = 0.9, dying = 0, dust = 1 }) -> { floor, screen, dark, r, k }
//        x, y = the flame on screen; r = the pool's radius in px.  dying 0..1 = the tooth burns down: the pool goes from 100 % to 55 % of r, redder, the dark comes closer. Give r unshrunk and move only `dying`.
//        a 0..1 = the flame itself (0 -> 1 in the 4 frames it catches or dies; 0 = all three layers empty).   floor = warm light lying on rock and ground, UNDER the people;  screen = warm air + dust OVER everything;
//        dark = violet dark outside the pool, never black.   r (out) = the radius now, flicker included: put eyes and teeth at its rim.   k = the flicker factor 0.96..1.04, for the flame drawing.
//     flick(t, seed) -> 0.96..1.04, the same flicker alone (slow, no strobe).
//   BLUE shots:   IL.blue({ faces: [[x, y, r], ...], a = 1, t }) -> { back, screen }     back = pale patch of rock light behind every head so dark hair reads (after under().back, before people; r = about 0.6 k);
//                 screen = a thin cool air over everything + a few floating dust grains (after under().front).
//   dayFan({ from: [x, y], to: [[x0, y0], [x1, y1]], a = 1, t, w = 30 }) -> svg   the soft fan of daylight falling from a crack (from, half width w) down to the line `to`; over the steps, under the people. SLOPE already has its own.
//   air(t, { y = 1560, a = 1, warm = 0 }) -> svg   mist lying low on the floor + dust; before or after the people.
// Gradients are light only. Pure functions of (t, numbers). Under 12 KB per frame.
import * as IZ from "./legend-iz-look.mjs";
import { motes, mist as mist0 } from "./folklore/finish.mjs";
const { M, E, hash, mix, clamp, lerp, uid } = IZ;
const mist = (t, o) => { const g = mist0(t, o), old = g.match(/id="([^"]+)"/)[1], id = uid("m"); return g.replaceAll(`"${old}"`, `"${id}"`).replaceAll(`#${old})`, `#${id})`); };      // finish.mjs counts its ids over the whole run; here they start again every frame
const R = (v) => Math.round(v * 10) / 10, O = (v) => Math.round(v * 1000) / 1000, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const FULL = `x="-80" y="-80" width="1240" height="2080"`;
const stops = (col, f, N = 9) => Array.from({ length: N }, (_, i) => { const u = i / (N - 1); return `<stop offset="${O(u)}" stop-color="${typeof col === "function" ? col(u) : col}" stop-opacity="${O(f(u))}"/>`; }).join("");
export const flick = (t, seed = 0) => 1 + 0.016 * Math.sin(t * 5.1 + seed) + 0.012 * Math.sin(t * 8.7 + 1.3 + seed) + 0.01 * Math.sin(t * 13.3 + 0.7 + seed);
// a hand-cut round shape that breathes a little
function blob(x, y, rx, ry, seed, t, N = 15, rough = 0.055) {
  const p = Array.from({ length: N }, (_, i) => { const an = (i + (hash(seed + i) - 0.5) * 0.5) / N * Math.PI * 2, q = 1 + (hash(seed + 40 + i) * 2 - 1) * rough + 0.012 * Math.sin(t * 2.1 + i * 2.4 + seed); return [x + Math.cos(an) * rx * q, y + Math.sin(an) * ry * q]; });
  const m = p.map((a, i) => { const b = p[(i + 1) % N]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; });
  return `M${R(m[N - 1][0])},${R(m[N - 1][1])}` + p.map((a, i) => `Q${R(a[0])},${R(a[1])} ${R(m[i][0])},${R(m[i][1])}`).join("") + "Z";
}
export function pool({ x = 540, y = 1300, r = 560, a = 1, t = 0, squash = 0.9, dying = 0, dust = 1, seed = 3 } = {}) {
  if (a <= 0) return { floor: "", screen: "", dark: "", r: 0, k: 1 };
  const k = 1 + (flick(t, seed) - 1) * (1 + 0.35 * dying), rr = r * lerp(1, 0.55, clamp(dying)) * k, hot = mix(E.halo, E.flameEdge, 0.55 * dying), warm = mix(E.flame, E.flameEdge, 0.3 + 0.35 * dying);
  const g1 = uid("l"), g2 = uid("l"), g3 = uid("l"), g4 = uid("l"), tf = (q) => `gradientUnits="userSpaceOnUse" cx="${R(x)}" cy="${R(y / q)}" gradientTransform="scale(1 ${q})"`;
  const ring = (q, s, al) => `<path d="${blob(x, y, rr * q, rr * q * squash, seed + s, t)}" fill="url(#${g1})" opacity="${O(al * a)}"/>`;
  const floor = `<radialGradient id="${g1}" ${tf(squash)} r="${R(rr * 1.12)}">${stops(warm, (u) => 0.95 * (1 - sm(u)) + 0.05 * (1 - u))}</radialGradient><g style="mix-blend-mode:screen"><rect ${FULL} fill="url(#${g1})" opacity="${O(0.44 * a)}"/>${ring(0.92, 1, 0.1)}${ring(0.66, 11, 0.12)}${ring(0.4, 23, 0.14)}</g>`;
  const R2 = Math.max(900, rr * 2.3), deep = mix(M.rockDD, M.rock, 0.45), e0 = rr * 0.72 / R2;
  const dark = `<radialGradient id="${g2}" ${tf(1.12)} r="${R(R2)}">${stops(deep, (u) => (0.62 + 0.14 * dying) * a * sm((u - e0) / (1 - e0) * 1.35))}</radialGradient><rect ${FULL} fill="url(#${g2})" style="mix-blend-mode:multiply"/>`;
  const screen = `<radialGradient id="${g3}" ${tf(1)} r="${R(rr * 1.35)}">${stops(hot, (u) => 0.3 * a * (1 - sm(u)) ** 1.4)}</radialGradient><radialGradient id="${g4}" ${tf(1)} r="${R(rr * 0.34)}">${stops((u) => mix(E.flameCore, E.halo, Math.min(1, u * 1.6)), (u) => 0.42 * a * (1 - sm(u)) ** 1.6)}</radialGradient><g style="mix-blend-mode:screen"><rect ${FULL} fill="url(#${g3})"/><rect x="${R(x - rr * 0.36)}" y="${R(y - rr * 0.36)}" width="${R(rr * 0.72)}" height="${R(rr * 0.72)}" fill="url(#${g4})"/></g>`
    + (dust ? motes(t, { box: [x - rr, y - rr * 1.1, x + rr, y + rr * 0.7], n: 20, a: 0.55 * a * dust, seed: 7 }) : "");
  return { floor, screen, dark, r: rr, k };
}
export function blue({ faces = [], a = 1, t = 0, dust = 1 } = {}) {
  if (a <= 0) return { back: "", screen: "" };
  const id = uid("b"), pale = mix(M.rockLit, M.slabLit, 0.6);
  let back = `<radialGradient id="${id}">${stops(pale, (u) => (1 - sm(u)) ** 1.15)}</radialGradient>`;
  faces.forEach(([x, y, r], i) => {
    back += `<g opacity="${O(0.7 * a)}"><path d="${blob(x, y, r * 1.7, r * 1.8, 5 + i * 9, t, 13, 0.05)}" fill="url(#${id})"/></g>`;
    let d = ""; for (let q = 0; q < 5; q++) { const an = -2.7 + 0.62 * q + 0.25 * hash(q + i * 7), rr = r * (1.28 + 0.2 * hash(q * 3 + i)), w = 0.13 + 0.16 * hash(q * 5 + i); d += `M${R(x + Math.cos(an - w) * rr)},${R(y + Math.sin(an - w) * rr)}Q${R(x + Math.cos(an) * rr * 1.03)},${R(y + Math.sin(an) * rr * 1.03)} ${R(x + Math.cos(an + w) * rr)},${R(y + Math.sin(an + w) * rr)}`; }
    back += `<path d="${d}" fill="none" stroke="${E.rimBlue}" stroke-width="3.2" stroke-linecap="round" opacity="${O(0.34 * a)}"/>`;
  });
  const g = uid("b"), screen = `<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">${stops(M.rockLit, (u) => 0.05 * a * (0.55 + 0.45 * u), 4)}</linearGradient><rect ${FULL} fill="url(#${g})" style="mix-blend-mode:screen"/>` + (dust ? motes(t, { n: 14, col: M.star, a: 0.4 * a * dust, seed: 4 }) : "");
  return { back, screen };
}
export function dayFan({ from = [760, 420], to = [[60, 1700], [820, 1700]], a = 1, t = 0, w = 30 } = {}) {
  if (a <= 0) return "";
  const g = uid("d"), [x, y] = from, mid = [(to[0][0] + to[1][0]) / 2, (to[0][1] + to[1][1]) / 2];
  let s = `<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${R(x)}" y1="${R(y)}" x2="${R(mid[0])}" y2="${R(mid[1])}">${stops(E.rimDay, (u) => 0.95 * (1 - u) ** 1.5)}</linearGradient>`;
  [[1.16, 0.16], [0.86, 0.17], [0.5, 0.2]].forEach(([q, al], i) => {
    const br = 1 + 0.02 * Math.sin(t * 0.7 + i * 2), p = (e, u) => [lerp(x + (e ? w : -w) * q, lerp(mid[0], to[e][0], q * br), u), lerp(y, lerp(mid[1], to[e][1], q), u)], j = (n) => (hash(n + i * 9) - 0.5) * 26, L = [0, 0.34, 0.67, 1].map((u, m) => { const c = p(0, u); return [c[0] + j(m) * u, c[1]]; }), Q = [1, 0.7, 0.36, 0].map((u, m) => { const c = p(1, u); return [c[0] + j(m + 5) * u, c[1]]; });
    s += `<path d="M${[...L, ...Q].map((c) => `${R(c[0])},${R(c[1])}`).join("L")}Z" fill="url(#${g})" opacity="${O(al * a)}"/>`;
  });
  return `<g style="mix-blend-mode:screen">${s}</g>` + motes(t, { box: [Math.min(to[0][0], x - 100), y, Math.max(to[1][0], x + 60), mid[1]], n: 18, col: E.rimDay, a: 0.6 * a, seed: 11 });
}
export const air = (t, { y = 1560, a = 1, warm = 0, seed = 2 } = {}) => (a <= 0 ? "" : mist(t, { y, h: 230, n: 5, a: 0.2 * a, seed, wind: 20, col: mix(M.rockLit, E.halo, 0.55 * warm) }));
