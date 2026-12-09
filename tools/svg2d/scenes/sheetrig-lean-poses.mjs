// Base poses in the sheets' views (SHEET-RIG-PLAN, discrete views): the walk in profile and three-quarter (and their mirrors), drawn by the view node nearest the yaw, every limb in every view.
// Contact / down / passing / up: see BRISK below. Kit moves only (walk), no joint angles by eye.
// The panel beside each frame: the Talker sheet's walk (profile) and the umbrella walk of the movement sheet (three-quarter).
import { walk } from "../lib/kit/moves.mjs";
import { drawSheetFigure } from "../lib/kit/sheetrig.mjs";
const TALKER = { box: "300x290+190+515", src: "tools/svg2d/lib/crime/design/ref-C-talker-sheet.png" }, UMB = { box: "330x500+1130+210", src: "tools/svg2d/lib/crime/design/ref-C-movement-grips.png" };
// brisk = the sheets' walk (a long stride, arms swinging): the kit's quiet gait with the stride and swing tuned through walk's own `tune` (T 0.7: contact 0.35, down 0.39, passing 0.61, up 0.66, contact of the other foot 0.70)
const BRISK = { T: 0.7, step: 0.5, arm: [24, -24], elbow: 22, clear: 0.07, push: 25, land: 14, lean: 7, bob: 0.1 };
// the walk starts from a stand and ramps up over its first step: every key is taken in the third cycle (+ 2 T); the figure is kept at the frame's centre (the pelvis' world x, z shift is taken out)
const w = (id, t, yaw, crop, tune) => [id, { crop, label: `${id.replace("walk-", "")} t=${t}`, scene: (sheet, at, shadow) => {
  const T = (tune ?? {}).T ?? 0.8, p = walk(t + 2 * T, { gait: "quiet", view: yaw, tune }, sheet.prop), c = Math.cos(yaw * Math.PI / 180), s = Math.sin(yaw * Math.PI / 180), a = at({ owner: id, yaw });
  a.x -= (p.root[0] * c + p.root[2] * s) * a.k + (Math.abs(c) > 0.1 && Math.abs(s) > 0.1 ? Math.sign(s) * 0.5 * a.k : 0);   // 3/4: the far arm swings out to the front side, the figure sits left of centre
  return shadow + drawSheetFigure(sheet, p, a, undefined);
} }];
export const POSES = Object.fromEntries([
  w("walk-profile-quiet", 0.4, 90, TALKER),
  w("walk-profile-contact", 0.35, 90, TALKER, BRISK), w("walk-profile-down", 0.39, 90, TALKER, BRISK), w("walk-profile-passing", 0.61, 90, TALKER, BRISK), w("walk-profile-up", 0.66, 90, TALKER, BRISK), w("walk-profile-contact2", 0.7, 90, TALKER, BRISK),
  w("walk-3q-contact", 0.35, 40.2, UMB, BRISK), w("walk-3q-down", 0.39, 40.2, UMB, BRISK), w("walk-3q-passing", 0.61, 40.2, UMB, BRISK), w("walk-3q-up", 0.66, 40.2, UMB, BRISK),
  w("walk-profile-m-contact", 0.35, 270, null, BRISK), w("walk-3q-m-passing", 0.61, 319.8, null, BRISK),
]);
