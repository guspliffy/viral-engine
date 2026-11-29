// Design sheet v3 for Hinterkaifeck draft 2 (Opus set design, 29 Nov 2026): the solid 3D interiors of
// tools/svg2d/lib/crime-hk-rooms.mjs at camera angles from SHOTS-v2.md, cast in place. One panel per second:
//   node tools/svg2d/render.mjs storyboards/series/crime/hinterkaifeck/hk-sheet-v3.mjs out/hk-v3.mp4 --stills 0,1,2,... --dir out/hk-v3
// then the contact sheet: python3 storyboards/series/crime/hinterkaifeck/hk-sheet-v3.py (see the bottom of this file).
import { DEPTH_DEFS, setInk } from "../../../../tools/svg2d/lib/oldcel.mjs";
import * as K from "../../../../tools/svg2d/lib/crime-hk.mjs";
import * as R from "../../../../tools/svg2d/lib/crime-hk-rooms.mjs";
export const W = 1080, H = 1920, FPS = 30, DUR = 17;
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEPTH_DEFS}</defs>${body}</svg>`;
const cam = (c) => R.mkCam(c.C, c.T, c.f3);
const B = R.BEDROOM;
export const PANELS = [
  // 0 shot 1, frame ~1 s: low at the foot of the bed looking up the bed to the ceiling; the boards sag, dust streams
  ["bedroom3 shot 1", () => R.bedroom3(cam(B.cams.shot1), 1.0, { bend: [{ x: 0.15, z: 2.65, amt: 0.09 }, { x: -0.5, z: 1.45, amt: 0.04 }], dust: 1, grip: 1 })],
  // 2 shot 31: the narrator's bedroom today
  ["bedroom3 modern, shot 31", () => R.bedroom3(cam(B.cams.modern), 0.6, { modern: true, dust: 0.6 })],
  // 3 shot 6: child height across the table, the hanging lamp lights the family
  ["stube3 shot 6", () => R.stube3(cam(R.STUBE.cams.shot6), 3.0, {})],
  // 4 shot 7 end: tilt up to the ceiling, the dust thread into the soup
  ["stube3 shot 7", () => R.stube3(cam(R.STUBE.cams.shot7up), 4.0, { dust: 1 })],
  // 5 shot 21: day, through the window into the dark kitchen, the oven door open
  ["stube3 shot 21", () => R.stube3(cam(R.STUBE.cams.window), 5.0, { ovenOpen: 1, lamp: 0, day: 1, family: false })],
  // 6 shot 10: past the key board (an empty hook swinging), the hall to the shed door
  ["hallway3 shot 10", () => R.hallway3(cam(R.HALL.cams.keys), 6.0, { swing: 14 })],
  // 7 shot 10 end: the broken padlock with fresh splinters
  ["hallway3 shot 10 end", () => R.hallway3(cam(R.HALL.cams.door), 7.0, { swing: 8 })],
  // 8 shot 17: from behind the hay, the door opens, a lantern in the snow, Viktoria steps in (silhouette)
  ["barn3 shot 17", () => R.barn3(cam(R.BARN.cams.hay), 8.0, { door: 0.75, lantern: [0.45, 1.0, 9.6], fgHay: [[1.35, 0.5, 0.3]], extra: [{ pos: [-0.45, 0, 9.7], mpp: 0.0021, build: () => K.viktoria({ arms: ["down", "lantern"], sh: true, e: { look: [0, 0.2] } }), k: 0.6 }] })],
  // 9 shot 22: past the mechanic's hands at the motor, daylight from the door, tools
  ["shed3 shot 22", () => R.shed3(cam(R.SHED.cams.door), 9.0, { mechanic: { pos: [1.15, 0, -0.35], flip: -1 } })],
  // 10 shot 23: crane up behind him to the loft edge, straw hanging into the dark
  ["shed3 shot 23", () => R.shed3(cam(R.SHED.cams.crane), 10.0, { mechanic: { back: true, arms: ["reach", "hold"] } })],
  // 11 shot 2: the attic, from deep in the hay looking at the hatch: Andreas's lamp rises through it
  ["loft3 attic shot 2", () => R.loft3(cam(R.LOFT.cams.hide), 11.0, { hatch: true, hollows: 1, fgStraw: 1, lamp: { pos: [0.85, 0.45, 0.0], k: 1.3, card: false }, riser: { pos: [0.85, -0.95, 0.05], build: () => K.andreas({ arms: ["down", "lampUp"], e: { look: [0.3, -0.4], lit: 1 } }) } })],
  // 12 shot 26: the loft over the shed, gliding low over the straw, the hollows, the gendarme's lamp ahead
  ["loft3 shot 26", () => R.loft3(cam(R.LOFT.cams.glide), 12.0, { hollows: 1, lamp: { pos: [0.6, 1.25, 6.4], k: 1.3 }, extra: [{ pos: [0.75, 0, 6.6], mpp: 0.0021, build: () => K.gendarme({ arms: ["down", "lampUp"], back: true }) }] })],
  // 13 shots 4 / 16 / 27: through the tile gap down onto the yard
  ["tile gap view", () => R.tileGapView(13.0, { push: 0.3, extra: [{ pos: [0.5, 0, -8], mpp: 0.0024, build: () => K.franziska({ back: true, walk: 0.3 }) }] })],
  // 14 shot 29: demolition, the stair-ceiling boards prised off, the wrapped handle in the cavity
  ["stairs3 shot 29", () => R.stairs3(cam(R.STAIRS.cams.push), 14.0, { open: 1 })],
  // 15 shot 28: the police wall of faces, lamp-lit
  ["policeWall3 shot 28", () => R.policeWall3(cam(R.POLICE.cams.wide), 15.0, {})],
  // 16 cast v3
  ["cast v3", () => castSheet()],
];
function castSheet() {
  const row = (items, y, sx) => items.map(([f, x]) => K.g2(f, x, y, sx)).join("");
  return `<rect width="1080" height="1920" fill="${K.HK.plaster}"/>` + row([[K.andreas({ arms: ["down", "lantern"], e: { look: [0.3, -0.4] } }), 150], [K.wife({ e: { mouth: "line" } }), 410], [K.viktoria({ arms: ["hold", "hold"] }), 640], [K.mechanic({}), 900]], 900, 0.58)
    + row([[K.newMaid({ e: { mouth: "line" } }), 170], [K.franziska({ arms: ["reach", "down"] }), 420], [K.gendarme({}), 680], [K.girl({}), 870], [K.josef({}), 1000]], 1560, 0.55)
    + K.g2(K.inBed(K.andreasHead({ look: [0, -1], lid: 0.05, brow: -0.7, mouth: "tight", noHat: true, nightcap: true })), 200, 1760, 0.75) + K.g2(K.inBed(K.wifeHead({ look: [-0.3, -1], lid: 0.05, mouth: "o" })), 460, 1760, 0.75) + K.g2(K.inBed(K.sleeperHead({ look: [0, -1], lid: 0.1 })), 700, 1760, 0.75) + K.g2(K.quiltGrip({ k: 1 }), 940, 1800, 0.4);
}
export function draw(t) { const i = Math.min(PANELS.length - 1, Math.round(t)); setInk(1); return wrap(PANELS[i][1]()); }
