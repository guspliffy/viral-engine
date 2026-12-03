// Lake Bodom HK restyle, B3 tent sheet (builder, 3 Dec 2026): every tent state outside (DAWN) + interior (NIGHT canvas from inside, frame 0) + the collapse as a 12 fps strip.
// The page draws ONE still: t = index * 100 + local seconds. Index 0-11 = the sheet, 20.. = the collapse strip (local = (index - 20) / 12 s).
//   node tools/svg2d/render.mjs tools/svg2d/scenes/bodom-s3-tent-sheet.mjs out/bodom/sets3/tent/s.mp4 --stills 0.5,100.5,... --dir out/bodom/sets3/tent
import * as S from "../lib/crime-bodom-sets3.mjs";
import * as T from "../lib/bodom-s3-tent.mjs";
export const FPS = 30, DUR = 40, W = 1080, H = 1920;
const { LIGHT } = S;
const OUT = (name, t, C, Tg, f3, to, hull = true) => {
  S.resetIds(); T.resetTentIds();
  const K = S.mkCam(C, Tg, f3), Ls = S.lights(name, { lamp: 0 }), mat = LIGHT[name].mat, B = S.bin(K);
  let s = `<rect width="1080" height="1920" fill="${mat.grass.lit}"/>` + S.sky(K, name, t);
  s += S.litPlane(K, Ls, [[-120, 0, -9], [120, 0, -9], [120, 0, 160], [-120, 0, 160]], [0, 1, 0], mat.grass.lit, 11);
  if (hull && LIGHT[name].sun && name !== "NIGHT") { const v = []; for (const x of [-1.1, 1.1]) for (const [y, z] of [[1.45, 0], [0.35, 1.15], [0.35, -1.15], [0, 1.15], [0, -1.15]]) v.push([x, y, z]); s += S.castHull(K, name, v, { ground: mat.grass.lit }); }
  const r = T.tent(K, t, { light: name, ...to });
  B.add([0, 0.7, 0], r.svg, 0);
  s += B.out();
  return s + S.grade(K, name, { Ls: to.state === "LAMPLIT" ? S.lights(name, { lamp: 1 }) : Ls });
};
const CAM = [[2.9, 1.0, 3.5], [0, 0.65, 0.1], 1250], CAM2 = [[3.5, 1.5, 3.6], [0.3, 0.35, 0], 1150];
const SHEET = [
  (t) => OUT("DAWN", t, ...CAM, { state: "STANDING" }),                                                   // 0 STANDING
  (t) => OUT("NIGHT", t, ...CAM, { state: "LAMPLIT" }),                                                   // 1 LAMPLIT
  (t) => OUT("DAWN", t, ...CAM, { state: "STANDING", amp: 1 }),                                           // 2 SHAKE
  (t) => OUT("DAWN", t, ...CAM, { state: "STANDING", bulge: { p: 1, x: -0.4, z: 0.55 } }),                // 3 BULGE
  (t) => OUT("DAWN", t, [1.6, 0.9, 2.6], [-0.62, 0.8, 0.78], 1500, { state: "STANDING", slit: 0.6 }),     // 4 SLIT
  (t) => OUT("DAWN", t, ...CAM2, { u: 0.2 / 1.5 * 1.5 }),                                                 // 5 COLLAPSE u .2 (0.3 s)
  (t) => OUT("DAWN", t, ...CAM2, { u: 0.5 }),                                                             // 6 COLLAPSE u .5
  (t) => OUT("DAWN", t, ...CAM2, { u: 1 }),                                                               // 7 COLLAPSE u 1
  (t) => OUT("MORNING", t, [2.2, 1.9, 3.4], [0.2, 0.1, 0], 1100, { state: "FLAT" }, false),              // 8 FLAT
  (t) => { S.resetIds(); T.resetTentIds(); return T.tentInterior(S.mkCam([0.75, 0.85, -0.70], [-0.70, 0.50, 0.70], 1500), t, { light: "NIGHT", lantern: { on: true } }); },   // 9 interior NIGHT lamp on
  (t) => { S.resetIds(); T.resetTentIds(); return T.tentInterior(S.mkCam([0.75, 0.85, -0.70], [-0.70, 0.50, 0.70], 1500), t, { light: "DAWN", lantern: { on: false }, shadow: { pose: "bent", at: [-0.75, 1.55] }, blade: true, slit: t }); },   // 10 frame 0 DAWN (t = 0.9 for the hero)
  (t) => { S.resetIds(); T.resetTentIds(); return T.tentInterior(S.mkCam([0.75, 0.85, -0.70], [-0.70, 0.50, 0.70], 1500), t, { light: "NIGHT", lantern: { on: false } }); },       // 11 interior NIGHT lamp off
];
export function draw(t) {
  const i = Math.floor(t / 100 + 1e-6), lt = t - i * 100;
  const f = i >= 20 ? (tt) => { const T0 = (i - 20) / 12; return OUT("DAWN", T0, ...CAM2, { u: T0 / 1.5 }); } : SHEET[i];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${S.DEPTH_DEFS}</defs>${f(lt)}</svg>`;
}
export const probe = () => null;
