// Character kit: look adapters. A look is { tube(axis, widths, fill, o) -> svg, shape(pts, fill, o) -> svg, line(pts, w, col, o) -> svg, ink, lw }.
// All of them take screen px. Same data, two drawing styles: the body never knows which one it gets.
import { tube as ocTube, shape as ocShape, ink as ocInk, smooth as ocSmooth, PAL as ocPAL, n } from "../oldcel.mjs";

const INK = "#1a1328";
const path = (d, closed) => "M" + d.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + (closed ? "Z" : "");

// legend: flat fill + INK stroke 2.2 px, smooth closed path (the legend.mjs limb style: outline from the axis normals, smoothed, one path)
const LW = 2.2;
const legend = {
  ink: INK, lw: LW,
  tube(axis, widths, fill) {
    if (!axis || axis.length < 2) return "";
    const d = ocSmooth(axis, false, 12), N = d.length, A = [], B = [];
    for (let i = 0; i < N; i++) {
      const a = d[Math.max(0, i - 1)], b = d[Math.min(N - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
      const x = (i / (N - 1)) * (widths.length - 1), k = Math.min(widths.length - 2, Math.floor(x)), hw = (widths[k] + (widths[k + 1] - widths[k]) * (x - k)) / 2;
      A.push([d[i][0] - ty * hw, d[i][1] + tx * hw]); B.push([d[i][0] + ty * hw, d[i][1] - tx * hw]);
      if (i === N - 1) A.push([d[i][0] + tx * hw * 0.8, d[i][1] + ty * hw * 0.8]);
    }
    const ring = ocSmooth(A.concat(B.reverse()), true, 10);
    return `<path d="${path(ring, true)}" fill="${fill}" stroke="${INK}" stroke-width="${LW}" stroke-linejoin="round"/>`;
  },
  shape(pts, fill, o = {}) {
    if (!pts || pts.length < 2) return "";
    if (o.line === false) return `<path d="${path(ocSmooth(pts, true, 10), true)}" fill="${fill}" stroke="none"/>`;   // fill only (the hip disc over a tube's flat end)
    return `<path d="${path(ocSmooth(pts, true, 10), true)}" fill="${fill}" stroke="${INK}" stroke-width="${LW}" stroke-linejoin="round"/>`;
  },
  line(pts, w = LW, col = INK) {
    if (!pts || pts.length < 2) return "";
    return `<path d="${path(pts, false)}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  },
};

// oldcel: oldcel.mjs tube, shape, ink (imported, not copied)
const oldcel = {
  ink: ocPAL.ink, lw: 3.6,
  tube: (axis, widths, fill, o = {}) => ocTube(axis, widths, fill, o),
  shape: (pts, fill, o = {}) => ocShape(pts, fill, o),
  line: (pts, w = 3, col = ocPAL.ink, o = {}) => ocInk(pts, { w, col, ...o }),
};

// clean ink (A2, 9 Dec 2026, DESIGN-TALKER): the oldcel fills with an even-width outline: wobble 0, pressure 0 (a closed outline has no width noise), open lines taper over 10 % of their length.
// Used by body.mjs when skin.cleanInk is set (oldcel only) and by mitten.mjs when its `clean` option is set. Ignores setInk (screen px).
export const CLEAN_TAPER = 0.10;
const toP = (d) => "M" + d.map((p) => `${n(p[0])},${n(p[1])}`).join("L");
// a closed outline of constant width w around the already smooth ring d (same two-sided offset as oldcel ink(), no noise)
export function cleanRing(d, w = 4.2, col = ocPAL.ink) {
  const N = d.length; if (N < 2) return "";
  const A = [], B = [], hw = Math.max(0.12, w / 2);
  for (let i = 0; i < N; i++) {
    const a = d[(i - 1 + N) % N], b = d[(i + 1) % N]; let tx = b[0] - a[0], ty = b[1] - a[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
    A.push([d[i][0] - ty * hw, d[i][1] + tx * hw]); B.push([d[i][0] + ty * hw, d[i][1] - tx * hw]);
  }
  return `<path d="${toP(A)}Z${toP(B.reverse())}Z" fill-rule="evenodd" fill="${col}"/>`;
}
// ink(pts, o) with no wobble, no pressure and a 0.10 end taper; a closed raw ring gets the constant-width outline
export function cleanInk(pts, o = {}) {
  if (o.closed && o.raw) return cleanRing(pts, o.w, o.col);
  return ocInk(pts, { ...o, wob: 0, press: 0, taper: CLEAN_TAPER });
}
export const cleanLine = (pts, w = 3, col = ocPAL.ink, o = {}) => cleanInk(pts, { w, col, ...o });
export function cleanShape(pts, fill, o = {}) {
  if (!pts || pts.length < 2) return "";
  const fillOnly = ocShape(pts, fill, { ...o, line: false });
  return o.line === false ? fillOnly : fillOnly + cleanRing(ocSmooth(pts, true), o.w ?? 4.2, o.col ?? ocPAL.ink);
}
export function cleanTube(axis, widths, fill, o = {}) {
  if (!axis || axis.length < 2) return "";
  const d = ocSmooth(axis, false, 12), N = d.length, A = [], B = [];
  for (let i = 0; i < N; i++) {
    const a = d[Math.max(0, i - 1)], b = d[Math.min(N - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
    const x = (i / (N - 1)) * (widths.length - 1), k = Math.min(widths.length - 2, Math.floor(x)), hw = (widths[k] + (widths[k + 1] - widths[k]) * (x - k)) / 2;
    A.push([d[i][0] - ty * hw, d[i][1] + tx * hw]); B.push([d[i][0] + ty * hw, d[i][1] - tx * hw]);
    if (i === N - 1) A.push([d[i][0] + tx * hw * 0.8, d[i][1] + ty * hw * 0.8]);
  }
  const ring = A.concat(B.reverse()), fillOnly = ocTube(axis, widths, fill, { ...o, line: false });
  return o.line === false ? fillOnly : fillOnly + cleanRing(ring, o.w ?? 3.6, o.col ?? ocPAL.ink);
}
export const cleanLook = (base) => ({ ...base, tube: cleanTube, shape: cleanShape, line: (pts, w = 3, col = ocPAL.ink, o = {}) => cleanLine(pts, w, col, o) });

export const LOOKS = { legend, oldcel };
