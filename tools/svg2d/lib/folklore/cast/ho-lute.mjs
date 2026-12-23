// Hoichi: THE LUTE (A2, 23 Dec 2026). CONTRACT FIRST: the names are final, the drawing is a stand-in.
//   lute({ x, y (px, the middle of its length), len (px, tail to bent neck), ang (deg, where the neck points: 0 right, -90 up), squash (1 = seen flat from above, < 1 = foreshortened across), view: "boards" | "flat", t, seed,
//          strings: { broken 0 | 1, snap 0..1 (0 whole .. 1 broken and lying), tremble 0..1, pluck 0..1 }, hang (deg, the way down for the broken string; default 90), print 0..1 (black wet iron hand print in the wood), shadow 0..1 }) -> { svg, at: { tail, bridge, nut, peg, holeL, holeR, print, snap } }
import * as HO from "../../legend-ho-look.mjs";
export function lute(o = {}) {
  const { M, E, n } = HO, L = o.len ?? 600, a = (o.ang ?? -40) * Math.PI / 180, x = o.x ?? 540, y = o.y ?? 1600, P = (u, v) => [x + (u * Math.cos(a) - v * Math.sin(a) * (o.squash ?? 1)) * L, y + (u * Math.sin(a) + v * Math.cos(a) * (o.squash ?? 1)) * L];
  const d = [[-0.5, 0], [-0.44, 0.13], [-0.25, 0.19], [0, 0.1], [0.15, 0.03], [0.48, 0.025], [0.48, -0.025], [0.15, -0.03], [0, -0.1], [-0.25, -0.19], [-0.44, -0.13]].map(([u, v]) => P(u, v).map(n).join(" ")).join("L");
  return { svg: `<path d="M${d}Z" fill="${M.lute}" stroke="${E.ink}" stroke-width="${n(Math.max(3.5, 0.009 * L))}" stroke-linejoin="round"/>`, at: { tail: P(-0.5, 0), bridge: P(-0.38, 0), nut: P(0.36, 0), peg: P(0.45, 0), holeL: P(-0.12, 0.09), holeR: P(-0.12, -0.09), print: P(-0.2, 0.05), snap: P(-0.38, 0.03) } };
}
