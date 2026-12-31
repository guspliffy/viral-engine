// After you: slice 1 (composer SA): shots 1-11, 13a-16, the street. The scenes live in LIB/legend-bt-scene-a.mjs.
import * as A from "../../../../tools/svg2d/lib/legend-bt-scene-a.mjs";
// Opening rule (no picture over 2.5 s in the first 10 s): shots 2 and 4 cut once to a close look at the same scene, on the word that needs it.
// from = first word of the close look, x / y = its centre in the full picture, z = its size (a slow push of 4 %).
const CLOSE = { 2: { line: "L02", word: 5, x: 545, y: 1230, z: 1.7 }, 4: { line: "L04", word: 4, x: 640, y: 1010, z: 1.75 } };
const near = (c, t, x, svg) => {
  const t0 = x.LINE[c.line].abs[c.word][1] - 0.04; if (t < t0) return svg;
  const z = c.z * (1 + 0.04 * Math.min(1, (t - t0) / (x.t1 - t0))), f = (v) => v.toFixed(2);
  return `<g transform="translate(${f(540 - c.x * z)} ${f(960 - c.y * z)}) scale(${z.toFixed(4)})">${svg}</g>`;
};
export const shots = A.shotIds.map((shot) => ({ shot, draw: (t, x) => (CLOSE[shot] ? near(CLOSE[shot], t, x, A.draw(shot, t, x)) : A.draw(shot, t, x)) }));
