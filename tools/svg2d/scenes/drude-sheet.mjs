// Legend "The Drude" design sheet: one still per design (t = index + 0.5), no sound, no story.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/drude-sheet.mjs out/drude/sheet.mp4 --stills 0.5,1.5,... --dir out/drude/sheet
import * as L from "../lib/legend.mjs";
import * as DR from "../lib/legend-drude.mjs";
export const W = 1080, H = 1920, FPS = 30, DUR = 30;
const svg = (b, vig = 0.8) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DR.defs()}${b}${DR.vignette(vig)}${DR.grade()}</svg>`;
const bg = (c) => `<rect width="${W}" height="${H}" fill="${c}"/>`;
const shots = [
  (t) => DR.chest(t, { strand: 0.2, push: 0 }).svg,
  (t) => DR.chest(t, { strand: 1, push: 1 }).svg,
  (t) => DR.face(t, { eyes: 1, strand: 1, tear: 0.6 }).svg,
  (t) => DR.face(t, { eyes: 0, shadow: 0.7 }).svg,
  (t) => DR.face(t, { eyes: 1, whisper: 1, hairOn: 0.6, look: 0, lookY: -1 }).svg,
  (t) => DR.eyesAbove(t, { near: 0.6 }).svg,
  (t) => bg("#cfd6c8") + DR.anni(300, 1500, 6, { pillow: 1, dir: 1, mouth: "smile" }).svg + DR.anni(780, 1500, 6, { brush: 1, dir: 1, mouth: "flat", look: 0.6, lookY: -0.6 }).svg,
  (t) => bg("#cfd6c8") + DR.anni(300, 1500, 6, { gown: 1, dir: 1, worry: 1 }).svg + DR.anni(780, 1500, 6, { dir: -1, talk: 0.6 }).svg,
  (t) => bg("#e8dcc8") + DR.oma(300, 1600, 5.6, { dir: 1, stern: 0.8, talk: 0.5 }).svg + DR.oma(780, 1600, 5.6, { dir: -1, cup: 1, smile: 1 }).svg,
  (t) => bg("#e8dcc8") + DR.brandl(300, 1650, 5.4, { dir: 1, cake: 1, smile: 1, t }).svg + DR.brandl(780, 1650, 5.4, { dir: -1, hair: "loose", cake: 1, pale: 1, stare: 1, t }).svg,
  (t) => bg("#e8dcc8") + `<g transform="translate(540,900) scale(28)">${DR.brandlHead({ smile: 1 })}</g>`,
  (t) => bg("#e8dcc8") + `<g transform="translate(540,900) scale(28)">${DR.brandlHead({ hair: "loose", pale: 1, stare: 1, t })}</g>`,
  (t) => bg("#e8dcc8") + `<g transform="translate(540,900) scale(28)">${DR.omaHead({ stern: 0.8, talk: 0.4 })}</g>`,
  (t) => bg("#cfd6c8") + `<g transform="translate(540,900) scale(28)">${DR.anniHead({ mouth: "smile" })}</g>`,
  (t) => DR.bedroom(t, { night: 0, boxes: 1 }).svg,
  (t) => DR.bedroom(t, { night: 1, anni: { eyes: 1, shock: 1 }, paint: 1 }).svg,
  (t) => DR.bedroom(t, { night: 1, cam: DR.ROOM.cam.bed, anni: { eyes: 1, shock: 1 }, paint: 1 }).svg,
  (t) => DR.door(t, { paint: 0.55, brush: 1 }).svg,
  (t) => DR.door(t, { night: 1, paint: 1, smoke: 0.8, click: 1 }).svg,
  (t) => DR.farmhouse(t, { anni: { pillow: 1, mouth: "smile", look: 0.4, lookY: -0.8 }, oma: { dir: 1, smile: 1, reach: 0.6 } }).svg,
  (t) => DR.gate(t, { brandl: { smile: 1 }, anni: { mouth: "smile" } }).svg,
  (t) => DR.kitchen(t, { oma: { stern: 0.8, talk: 0.4 }, anni: { worry: 1, mouth: "worry" } }).svg,
  (t) => DR.frontDoor(t, { knock: 1 }).svg,
  (t) => DR.frontDoor(t, { open: 1, brandl: { hair: "loose", pale: 0.8, stare: 1 } }).svg,
  (t) => DR.modern(t, { view: "ceiling" }).svg,
  (t) => DR.modern(t, { view: "door", dawn: 0.7, feet: 1 }).svg,
  (t) => DR.door(t, { paint: 1, look: 0.5 }).svg,
];
export function draw(t) { L.resetIds(); DR.resetIds(); const i = Math.min(shots.length - 1, Math.floor(t)); return svg(shots[i](t), i >= 6 && i < 14 ? 0 : 0.8); }
