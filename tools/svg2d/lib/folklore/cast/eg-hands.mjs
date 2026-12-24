import * as EG from "../../legend-eg-look.mjs";
const TAU = Math.PI * 2;
const nse = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return EG.lerp(EG.hash(i * 1.71 + s * 13.3), EG.hash((i + 1) * 1.71 + s * 13.3), u); };
export function tremble(t, a = 1) { const e = 0.45 + 0.55 * nse(t * 1.6, 3), ph = TAU * 6.5 * t + 0.9 * Math.sin(t * 2.1); return { r: a * e * (6.4 * Math.sin(ph) + 1.9 * Math.sin(ph * 2 + 0.7)), n: a * e * 2.4 * Math.sin(ph + 1.3), e: a * e, ph }; }
