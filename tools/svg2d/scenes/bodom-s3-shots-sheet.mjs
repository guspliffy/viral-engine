// Lake Bodom HK restyle, B9 shots sheet (builder, 3 Dec 2026; spec DESIGN-SETS-HK.md section 7 + 8 B9): every shot of this chunk (4 5 9 10 13 14 15 16 17 19 20 22 + 23 24 26 27 with the fixed cameras)
// at its first, mid and last frame (camera travel visible); 24 also at 0.85 (last room frame) and 1.4 (the flash). One still = item index * 100 + local second.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/bodom-s3-shots-sheet.mjs out/bodom/sets3/shots/s.mp4 --stills <SHEET_TIMES> --dir out/bodom/sets3/shots
//   node qa/contact.mjs out/bodom/sets3/shots/s-*.png --cols 6 --out out/bodom/sets3/shots/shots-sheet.png          (the sheet, 3 stills per shot in a row)
//   node qa/contact.mjs out/bodom/sets3/shots/s-*.png --cols 8 --width 360 --out out/bodom/sets3/shots/shots-phone.png   (phone: 360 x 640 tiles)
import * as S from "../lib/crime-bodom-sets3.mjs";
import * as X from "../lib/bodom-s3-shots.mjs";
export const FPS = 30, DUR = 30, W = 1080, H = 1920;
const L = 1 / 30;
export const ITEMS = [];
for (const id of X.IDS) {
  const d = X.DUR[id], ts = id === 24 ? [0, 0.85, 1.4, d - L] : [0, d / 2, d - L];
  for (const t of ts) ITEMS.push([id, +t.toFixed(3)]);
}
export const SHEET_TIMES = ITEMS.map(([, lt], i) => (i * 100 + lt).toFixed(3)).join(",");
export const draw = (t) => {
  const i = Math.min(ITEMS.length - 1, Math.round(t / 100)), [id, lt] = ITEMS[i];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${S.DEPTH_DEFS}</defs>${X.shotFrame(id, lt)}</svg>`;
};
export const probe = () => null;
