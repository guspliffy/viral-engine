// Frau Perchta board kit: constants + helpers shared by pe.mjs and the shot modules (shots-a/b/c/d.mjs). No imports of the shot files (no cycles).
//   import { K } from "./pe-kit.mjs";   or the named exports below.
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as S from "../../../../tools/svg2d/lib/legend-perchta-sets.mjs";    // sets, props, LIGHT, CAM
import * as P from "../../../../tools/svg2d/lib/legend-perchta.mjs";         // leni, sepp, mama
import * as PH from "../../../../tools/svg2d/lib/legend-perchta-hag.mjs";    // perchta, stamps, knife/chain/needle/straw
export { L, S, P, PH };
export const { lerp, clamp, ease, n, hash, INK } = L;
export const W = 1080, H = 1920, FPS = 30;
export const E = (v) => ease(clamp(v));                     // ease inOut on a raw 0..1 value (clamps)
export const ramp = (u, a, b) => clamp((u - a) / (b - a));  // 0 before a, 1 after b (linear)
export const seg = (u, a, b) => E((u - a) / (b - a));       // eased 0..1 between a and b
export const pulse = (u, a, b) => clamp(1 - Math.abs(u - (a + b) / 2) / ((b - a) / 2));   // triangle 0->1->0 over a..b
export const breath = (t, period = 1.4, amp = 1) => Math.sin(t / period * Math.PI * 2) * 0.5 * amp + 0.5 * amp;   // 0..amp, one cycle per period
// blink: 4-frame (0.13 s) blink at each time in `times`; returns 0..1 (1 = shut)
export const blinkAt = (u, times) => Math.max(0, ...times.map((b) => 1 - Math.abs(u - b - 0.065) / 0.065));
// camera: scale k about (cx, cy) then pan; wraps svg. Faces (px) of a shot are the shot's own business: use camFace() to move them with the same camera.
export const cam = (k, cx, cy, svg, dx = 0, dy = 0) => `<g transform="translate(${n(dx)},${n(dy)}) translate(${cx},${cy}) scale(${Math.round(k * 10000) / 10000}) translate(${-cx},${-cy})">${svg}</g>`;
export const camFace = (k, cx, cy, f, dx = 0, dy = 0) => ({ x: cx + (f.x - cx) * k + dx, y: cy + (f.y - cy) * k + dy, r: f.r * k });
export const pushK = (u, dur, from, to) => lerp(from, to, clamp(u / dur));   // linear push (spec: "linear")
export const lum = (svg) => svg;   // placeholder (luminance is measured on PNGs, see pe-still.mjs LUM=1)
// the finishing layers every night frame gets (vignette + grain from the sets lib)
export const fin = (svg, vig = 0.34) => svg + S.vignette(vig) + S.grade();
// what a shot returns: a string of svg (drawn inside the 1080x1920 page), OR { svg, faces:[{x,y,r}] } (faces keep captions off them)
export const out = (svg, faces = []) => ({ svg, faces });
// grey stand-in frame for a shot nobody has built yet
export function standin(x, label) {
  const g = 90 + Math.round(60 * (x.k ?? 0));
  return out(`<rect width="${W}" height="${H}" fill="rgb(${g},${g},${g + 12})"/><text x="540" y="1000" font-family="Inter,sans-serif" font-weight="900" font-size="220" fill="#ddd" text-anchor="middle">${label ?? "SHOT " + x.id}</text><text x="540" y="1100" font-family="Inter,sans-serif" font-weight="900" font-size="48" fill="#bbb" text-anchor="middle">${x.at.toFixed(2)}-${x.end.toFixed(2)}  u ${x.u.toFixed(2)}</text>`);
}
// ---- bed poses: the quilt over a lying figure (the sets lib has no person-quilt; this is the people sheet's stand-in, shared). Draw order: r.pillow, r.svg, quiltOver(r,...), r.over.
//   quiltOver(r, "leni"|"sepp", k (px per cm used for the rig), bottomY (px, where the quilt ends below the frame))
const QCOL = { leni: ["#3a4aa8", "#b8b0e0"], sepp: ["#2f8a9a", "#8fd0d8"] };
let QID = 0;
export function quiltOver(r, who, k, bottomY = 2200) {
  const q = r.quilt, Ed = r.quiltEdge, id = `pq${QID++}`, [c1, c2] = QCOL[who], cell = 9 * k;
  let pts, out = `<pattern id="${id}" width="${cell * 2}" height="${cell * 2}" patternUnits="userSpaceOnUse"><rect width="${cell * 2}" height="${cell * 2}" fill="${c2}"/><rect width="${cell}" height="${cell}" fill="${c1}"/><rect x="${cell}" y="${cell}" width="${cell}" height="${cell}" fill="${c1}"/></pattern>`;
  if (who === "leni" || !(q.mound && q.mound.length > 6)) { const top = Ed.slice(1); pts = [...top, [top[top.length - 1][0], bottomY], [top[0][0], bottomY]]; } else pts = [...q.mound, ...Ed.slice(0).reverse()];
  const d = "M" + pts.map((p) => p.join(",")).join(" L") + " Z";
  out += `<path d="${d}" fill="url(#${id})" stroke="#15111d" stroke-width="3" stroke-linejoin="round"/><path d="${d}" fill="#0b0716" opacity="0.18"/>`;
  if (q.bandPts) { const bd = "M" + q.bandPts.map((p) => p.join(",")).join(" L"); out += `<path d="${bd}" fill="none" stroke="#15111d" stroke-width="${+q.bandWidth + 6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${bd}" fill="none" stroke="${q.lining}" stroke-width="${q.bandWidth}" stroke-linecap="round" stroke-linejoin="round"/>`; }
  return out;
}
// r.over = the hands + the neat braid; the braid arcs across the face (known design note). handsOnly(over) keeps only the hand groups (drops the braid).
export function handsOnly(over) {
  if (!over) return ""; const a = over.indexOf(">") + 1, b = over.lastIndexOf("</g>"), inner = over.slice(a, b), kept = []; let i = 0;
  while (i < inner.length) {
    if (inner.startsWith("<g", i)) { let d = 0, j = i; for (;;) { const o = inner.indexOf("<g", j + 1), c = inner.indexOf("</g>", j + 1); if (o !== -1 && o < c) { d++; j = o; } else { if (d === 0) { j = c + 4; break; } d--; j = c; } } kept.push(inner.slice(i, j)); i = j; }
    else if (inner.startsWith("<", i)) i = inner.indexOf(">", i) + 1; else i++;
  }
  return over.slice(0, a) + kept.join("") + "</g>";
}
