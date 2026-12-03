// Lake Bodom HK restyle, B7 rooms sheet (builder, 3 Dec 2026; spec DESIGN-SETS-HK.md section 4 S6 S7 S8, section 7 rows 23, 24, 27, 28, section 8 B7).
// Every shot at its first, mid and last frame (24: also the last room frame 0.85 and the flash hero 1.4; 27: also the shutter shut 2.6; 28: also the hero 2.2). One still = item index * 100 + local second.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/bodom-s3-rooms-sheet.mjs out/bodom/sets3/rooms/s.mp4 --stills <SHEET_TIMES> --dir out/bodom/sets3/rooms
//   node qa/contact.mjs out/bodom/sets3/rooms/s-*.png --out out/bodom/sets3/rooms/rooms-sheet.png
import * as S from "../lib/crime-bodom-sets3.mjs";
import * as R from "../lib/bodom-s3-rooms.mjs";
export const FPS = 30, DUR = 30, W = 1080, H = 1920;
export const ITEMS = [[23, 0], [23, 1.3], [23, 2.6], [24, 0], [24, 0.85], [24, 1.4], [24, 2.8], [27, 0], [27, 1.4], [27, 2.6], [27, 2.8], [28, 0], [28, 1.4], [28, 2.2], [28, 2.8]];
export const SHEET_TIMES = ITEMS.map(([, lt], i) => (i * 100 + lt).toFixed(2)).join(",");
export const draw = (t) => {
  const i = Math.min(ITEMS.length - 1, Math.floor(t / 100 + 1e-6)), [id, lt] = ITEMS[i], lt2 = t - i * 100;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${S.DEPTH_DEFS}</defs>${R.shot(id, Math.abs(lt2 - lt) < 0.02 ? lt : lt2)}</svg>`;
};
export const probe = () => null;
