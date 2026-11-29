// Design sheet v1 for "The buried school bus" (SomeOnesCrime ep 4, Opus set design, 29 Nov 2026): the sets, props + cast of
// tools/svg2d/lib/crime-bus.mjs at camera angles from SHOTS.md (+ the story-review update of 29 Nov: frame 0 = a beam on a
// seam, dirt trickling onto one upturned face; the wooden box over the lid; the evening-light send moment). One panel per
// second, labels only in the sheet margin (bus-sheet.py), never in the art:
//   node tools/svg2d/render.mjs storyboards/series/crime/bus/bus-sheet.mjs out/bus-sheet.mp4 --stills 0,1,2,... --dir out/bus-sheet
//   python3 storyboards/series/crime/bus/bus-sheet.py [sheet.jpg] [frame0.png]
import { DEPTH_DEFS, setInk, g } from "../../../../tools/svg2d/lib/oldcel.mjs";
import * as B from "../../../../tools/svg2d/lib/crime-bus.mjs";
export const W = 1080, H = 1920, FPS = 30;
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEPTH_DEFS}</defs>${body}</svg>`;
const cam = (c) => B.mkCam(c.C, c.T, c.f3);
const TC = B.TRUCK.cams;
const edCard = (pos, pose, mpp = 0.001, o = {}) => ({ pos: [pos[0], pos[1] + 800 * mpp, pos[2]], ay: -800, mpp, h: 0.2, bias: -0.1, build: (L) => B.ed({ pose, dk: L.dk * 0.7, li: L.li, ...o }) });
const boyCard = (pos, pose, mpp = 0.00105, o = {}) => ({ pos: [pos[0], pos[1] + 800 * mpp, pos[2]], ay: -800, mpp, h: 0.2, bias: -0.12, build: (L) => B.boy({ pose, dk: L.dk * 0.7, lit: 0.5, ...o }) });
export const PANELS = [
  // the hook frame (story review 29 Nov): the beam on a seam, fine dirt trickling onto one small upturned face
  ["S01 frame 0: a seam, dirt on a face", () => B.truck3(cam(TC.frame0), 0.6, { kids: "frame0", trickle: { x: -0.1, z: 3.32, to: 0.7 }, seep: 0.05, torchHand: false, lensHalo: false })],
  ["S03 the vent pipe + 2 fans, wires", () => B.truck3(cam(TC.fans), 5.2, { light: "fans", kids: "none" })],
  ["S09 the fan stops", () => B.truck3(cam(TC.still), 28.5, { light: "fans", kids: "none", fans: [0.5, 1.9], fanBlur: [0, 0.8], girl: { at: [0.42, 0.85, 2.4], lit: 0.7, look: [0.6, -0.1] } })],
  ["S10b calm: sleeping heads, the girl hums", () => B.truck3(cam(TC.calm), 37, { light: "calm", kids: "calm", girl: { at: [-0.2, 0.3, 4.55], lit: 0.8, look: [0.3, 0.3] }, seep: 0.08, dust: 0.3, torchHand: false })],
  ["S11 the post splits, the roof bows", () => B.truck3(cam(TC.split), 42, { light: "bowTurn", kids: "bowTurn", bow: 0.6, split: 0.85, seep: 0.8, torchHand: false })],
  ["S11-12 Ed lifts a mattress to the roof", () => B.truck3(cam(TC.lift), 43, { light: "ceiling", kids: "none", bow: 0.5, split: 0.6, cards: [edCard([0.05, 0.2, 4.7], "lift", 0.00096, { smile: 0 })] })],
  ["S13 Ed, lit from below", () => B.truck3(cam(TC.ed), 44, { light: "ed", kids: "none", bow: 0.45, ed: { at: [-0.45, 0.22, 3.15], lit: 1, look: [0.5, -0.8] }, torchHand: false })],
  ["S15 the tower, Ed boosts the boy", () => B.truck3(cam(TC.tower), 50, { light: "hatch", kids: "tower", tower: 0.5, lid: 0.7, bow: 0.45, cards: [edCard([0.02, 0.72, 1.2], "boost", 0.00098)], torchHand: false })],
  ["S16 the wooden box, he hits the boards", () => B.truck3(cam(TC.box), 55, { light: "hatch", kids: "none", tower: 1, lid: 1, bow: 0.45, cards: [boyCard([0.02, 1.26, 0.95], "box", 0.00105)], torchHand: false })],
  ["S17 the boards give, batteries fall", () => B.truck3(cam(TC.crash), 58, { light: "hatch", kids: "none", tower: 1, lid: 1, brk: 1, batts: [0.55, 0.32], dirt: 1, bow: 0.45, cards: [boyCard([0.02, 1.26, 0.95], "box", 0.00105)], torchHand: false })],
  ["S05 the bus on the dusty road", () => B.road3(cam(B.ROAD.cams.busSide), 10.5, { bus: { u: 0 } })],
  ["S05 the witness cat on a fence post", () => B.road3(cam(B.ROAD.cams.catPost), 12, { cat: true, bus: { u: 30 } })],
  ["S06 van across the road, 3 masks", () => B.road3(cam(B.ROAD.cams.pov), 14.5, { van: { x: 10, z: 0.2 }, masks: 3, haze: 1 })],
  ["S05 bus inside: seats, arms out, Ed in the mirror", () => B.busInt3(cam(B.BUSINT.cams.aisle), 11, {})],
  ["S05 end: Ed's mirror, a van blocks the road", () => B.busInt3(cam(B.BUSINT.cams.mirror), 13, { vanAhead: true })],
  ["S07 the van: painted windows, her hands in his", () => B.vanInt3(cam(B.VANINT.cams.back), 17, {})],
  ["S02 crane up through the soil", () => B.soil3(cam(B.SOIL.cams.mid), 3, {})],
  ["S02 the night quarry, the pipe", () => B.quarry3(cam(B.QUARRY.cams.pipe), 4, {})],
  ["S08 from above: box, batteries, dirt", () => B.hatchAbove3(cam(B.HATCHUP.cams.down), 25, { dirt: 0.4 })],
  ["S18 SEND: the evening ray, his hand", () => B.sendRay(61, {})],
  ["S20 last: he catches a small hand", () => B.climbOut3(cam(B.CLIMB.cams.low), 68, {})],
  ["S21 the phone off the hook", () => B.phone3(cam(B.PHONE.cams.push), 72, {})],
  ["Cast: Ed, the boy, the girl, kids, masks, the cat", () => B.castSheet()],
  ["Props: fans, batteries, box, phone, shovel", () => B.propSheet()],
];
export const DUR = PANELS.length;
export function draw(t) { const i = Math.min(PANELS.length - 1, Math.round(t)); setInk(1); return wrap(PANELS[i][1]()); }
