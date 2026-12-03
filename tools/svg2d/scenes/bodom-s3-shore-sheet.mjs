// Lake Bodom HK restyle, B2 shore sheet (builder, 3 Dec 2026; spec DESIGN-SETS-HK.md section 4 S2, section 7 cameras, section 8 B2).
// The empty shore (ground, bank, water, far shore, birches, pines, reeds, mist) in GOLD / NIGHT / DAWN / MORNING from the cameras of shots 2, 8 (at 4.5 s = "8b", the gold lake opens), 12 and 17.
// One still = shot index * 4 + state index, x 100, + the local second. Shot 12 is drawn UNROTATED (the 30 degree spit rotation belongs to B6).
//   node tools/svg2d/render.mjs tools/svg2d/scenes/bodom-s3-shore-sheet.mjs out/bodom/sets3/shore/s.mp4 --stills <list> --dir out/bodom/sets3/shore   (list = SHEET_TIMES below)
import * as S from "../lib/crime-bodom-sets3.mjs";
import { shore } from "../lib/bodom-s3-shore.mjs";
export const FPS = 30, DUR = 30, W = 1080, H = 1920;
const STATES = ["GOLD", "NIGHT", "DAWN", "MORNING"];
const SHOTS = [
  { id: "2", at: 0.6, farBlur: true, keys: [{ at: 0, C: [1.6, 0.30, 3.85], T: [-0.3, 0.80, 1.0], f3: 1100 }, { at: 1.4, C: [0.7, 0.45, 3.55], T: [-0.5, 0.85, 1.0], f3: 1250 }] },
  { id: "8b", at: 4.5, keys: [{ at: 0, C: [-9.2, 1.35, -3.6], T: [-7.0, 1.25, -1.2], f3: 1000 }, { at: 2.6, C: [-8.4, 1.5, -2.6], T: [-6.0, 1.2, 1.0], f3: 1050 }, { at: 5.4, C: [-7.6, 2.4, -1.4], T: [-3.0, 0.6, 12], f3: 1000 }] },
  { id: "12", at: 1.5, keys: [{ at: 0, C: [-0.6, 1.4, 100], T: [0, 1.1, 0], f3: 6800 }, { at: 2.0, C: [0.0, 1.45, 100], T: [0, 1.1, 0], f3: 7000 }] },
  { id: "17", at: 1.1, keys: [{ at: 0, C: [2.2, 1.2, -8.8], T: [0, 0.75, 0.3], f3: 1600 }, { at: 2.2, C: [1.6, 1.3, -7.8], T: [0, 0.75, 0.3], f3: 1600 }] },
];
export const SHEET_TIMES = SHOTS.flatMap((s, i) => STATES.map((_, j) => ((i * 4 + j) * 100 + s.at).toFixed(2))).join(",");
export const draw = (t) => {
  const idx = Math.min(15, Math.floor(t / 100 + 1e-6)), lt = t - idx * 100, sh = SHOTS[Math.floor(idx / 4)], name = STATES[idx % 4];
  S.resetIds();
  const K = S.camKeys(sh.keys, 1, lt, { sway: sh.id === "17" ? 2 : 1 });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${S.DEPTH_DEFS}</defs>${shore(K, lt, { light: name, farBlur: !!sh.farBlur })}</svg>`;
};
export const probe = () => null;
