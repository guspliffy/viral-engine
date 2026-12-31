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

export const LOOKS = { legend, oldcel };
