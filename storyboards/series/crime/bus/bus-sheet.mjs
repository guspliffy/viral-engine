// Design sheet v2 for "The buried school bus" (SomeOnesCrime ep 4, Opus set design, 29 Nov 2026): the sets, props + cast of
// tools/svg2d/lib/crime-bus.mjs at the shots of story v3 (videos/old-cartoon/crime-ep04/story-v3.md, SHOTS.md), after the
// creative director's review round 2 (design/fable-review.md, fixes 1-15). Labels = story-v3 shot numbers. The humming girl
// and the phone are cut; v1 stays on the mount as design-sheet.jpg / frame0.png. One panel per second, labels only in the
// sheet margin (bus-sheet.py), never in the art:
//   node tools/svg2d/render.mjs storyboards/series/crime/bus/bus-sheet.mjs out/bus-sheet.mp4 --stills 0,1,2,... --dir out/bus-sheet
//   python3 storyboards/series/crime/bus/bus-sheet.py [sheet.jpg] [frame0.png]
import { DEPTH_DEFS, setInk } from "../../../../tools/svg2d/lib/oldcel.mjs";
import * as B from "../../../../tools/svg2d/lib/crime-bus.mjs";
export const W = 1080, H = 1920, FPS = 30;
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEPTH_DEFS}</defs>${body}</svg>`;
const cam = (c) => B.mkCam(c.C, c.T, c.f3);
const edCard = (pos, pose, mpp = 0.001, o = {}) => ({ pos: [pos[0], pos[1] + 800 * mpp, pos[2]], ay: -800, mpp, h: 0.2, bias: -0.1, build: (L) => B.ed({ pose, dk: L.dk * 0.7, li: L.li, ...o }) });
const cardF = (pos, mpp, build, o = {}) => ({ pos: [pos[0], pos[1] + 800 * mpp, pos[2]], ay: -800, mpp, h: 0.2, bias: -0.1, build, ...o });
export const PANELS = [
  ["01 frame 0: a seam, dirt on one upturned face", () => B.frame0Shot(0.6, {})],
  ["02 the vent fan, the kids turned to its sound", () => B.fanShot(4, { run: 1 })],
  ["03 the fan stutters (close, warm pool)", () => B.fanShot(6.5, { close: true, run: 0.4 })],
  ["04 calm 1: the bus aisle, laughing, arms out", () => B.busInt3(cam(B.BUSINT.cams.aisle), 11, {})],
  ["04 end: Ed's mirror, the van ahead", () => B.busInt3(cam(B.BUSINT.cams.mirror), 13, { vanAhead: true })],
  ["04 the bus on the dusty road", () => B.road3(cam(B.ROAD.cams.busSide), 10.5, { bus: { u: 0 } })],
  ["04 the witness cat on a fence post", () => B.road3(cam(B.ROAD.cams.catPost), 12, { cat: true, bus: { u: 30 } })],
  ["05 the van across the road, 3 masks", () => B.road3(cam(B.ROAD.cams.pov), 14.5, { van: { x: 10, z: 0.2 }, masks: 3, haze: 1 })],
  ["05 a mask at Ed's door glass, gun low", () => B.doorShot(16, {})],
  ["06 the van: her small hands in his", () => B.vanInt3(cam(B.VANINT.cams.back), 20, {})],
  ["07 doors open: her hands pulled from his", () => B.vanInt3(cam(B.VANINT.cams.back), 25.5, { apart: true })],
  ["08 the ladder down into the beam", () => B.ladderShot(28.5, { slide: 0 })],
  ["09 the ladder goes up", () => B.ladderShot(31.8, { slide: 1 })],
  ["10 four hands on the cold lid, from below", () => B.lidShot(35, { push: 1 })],
  ["11 calm 2: rest, eyes closed, torch on floor", () => B.truck3(cam(B.BOOST.calm), 39, { lights: [B.lamp([0.05, 0.08, 4.75], { dir: [-0.05, 0.08, -1], ang: 0.5, k: 2.0, R: 1.6, spill: 0.12 }), B.lamp([-0.3, 1.2, 4.2], { k: 0.5, R: 1.2 })], kids: [{ pos: [-0.9, 0.3, 5.5], face: true, eyes: "closed", tilt: 26, seed: 1, arms: "lap" }, { pos: [-0.6, 0.3, 5.58], face: true, eyes: "closed", tilt: 6, seed: 3 }, { pos: [0.5, 0.3, 5.2], face: true, eyes: "closed", tilt: -6, seed: 9 }, { pos: [0.78, 0.3, 5.15], face: true, eyes: "closed", tilt: -28, seed: 12, arms: "hug" }, { pos: [-0.85, 0.3, 3.6], face: true, eyes: "half", tilt: 20, seed: 7 }, { pos: [-0.55, 0.3, 3.66], face: true, eyes: "closed", tilt: 5, seed: 5 }, { pos: [0.85, 0.3, 4.2], face: true, eyes: "closed", tilt: -14, seed: 14 }, { pos: [0.5, 0.3, 3.0], face: true, eyes: "half", seed: 11 }], seep: 0.05, dust: 0.25, torchHand: false, floorBeam: { at: [0.05, 0, 4.85] },
    props: [["jug", [-0.3, 0, 3.9], 0.45]], cards: [cardF([-0.55, -0.5, 4.5], 0.00098, (L) => B.edSitArt(L)), { pos: [0.08, 0.02, 4.9], mpp: 0.00055, build: (L) => B.floorTorch(L), bias: -0.05 }, { pos: [-0.25, 0.02, 4.4], mpp: 0.0008, build: (L) => B.cerealSide({ dk: L.dk }) }, { pos: [0.55, 0.02, 5.3], mpp: 0.0006, build: () => B.shoeCard({}) }, { pos: [0.66, 0.02, 5.25], mpp: 0.0006, build: () => B.shoeCard({ k: 1 }) }] })],
  ["12 the fan stops", () => B.fanShot(43, { close: true, run: 0 })],
  ["13 the turn: roof buckles, the post kinks", () => B.truck3(cam(B.TRUCK.cams.split), 45, { light: "bowTurn", kids: "bowTurn", bow: 0.65, split: 0.85, seep: 0.8, torchHand: false })],
  ["14 Ed, lit from below", () => B.edUnderShot(47.5, {})],
  ["14 Ed lifts a mattress to the roof", () => B.truck3(cam(B.TRUCK.cams.lift), 48, { lights: [B.lamp([0.4, 0.3, 2.7], { dir: [-0.3, 1.4, 0.8], ang: 0.5, k: 2.6, R: 1.6, spill: 0.08 }), B.lamp([0.2, 0.9, 3.2], { k: 0.4, R: 0.9 })], kids: "none", bow: 0.5, split: 0.6, cards: [edCard([-0.1, 0.2, 3.62], "lift", 0.00096, { smile: 0 })] })],
  ["15 the batteries crash past the kids", () => { const K = cam(B.BOOST.crash); return B.truck3(K, 54, { lights: [B.lamp([0.3, 0.9, 1.6], { dir: [-0.2, 1.2, -0.8], ang: 0.5, k: 2.4, R: 1.8, spill: 0.08 }), B.lamp([-0.2, 0.6, 2.2], { k: 0.5, R: 1 })], kids: "none", stack: B.STACK, lid: 1, brk: 1, dirt: 1, bow: 0.45, batts: [1, 1], battsAt: [{ c: [0.15, 1.3, 0.8], yaw: 0.6, roll: 0.5, fall: true }, { c: [0.25, 0.11, 0.95], yaw: 0.3, roll: 0.0, land: true }], cards: [{ pos: [0.6, 0, 2.9], mpp: 0.00098, build: (L) => B.shieldArt(L), bias: -0.1 }], torchHand: false }); }],
  ["16 Ed boosts Mike into the hatch", () => { const K = cam(B.BOOST.cam); return B.truck3(K, 58, { lights: [B.lamp([-0.65, 0.06, 2.1], { dir: [0.5, 1.6, -0.9], ang: 0.5, k: 2.6, R: 1.8, spill: 0.08 }), B.lamp([0.3, 0.8, 1.8], { k: 0.4, R: 1 })], kids: "none", stack: B.STACK, dent: [-0.3, 1.7], lid: 0, vent: false, bow: 0.45, cards: [B.boostCard(K)], torchHand: false }); }],
  ["16-17 the wooden box: his fist hits wood", () => B.boxShot(59, { hit: 1 })],
  ["18 SEND: the evening ray, his hand", () => B.sendRay(64, {})],
  ["19 the empty evening quarry, ground level", () => B.quarryEmpty(67.5, {})],
  ["21 PAYOFF: he catches a small hand", () => B.climbOut3(cam(B.CLIMB.cams.low), 72, { pull: 0.5 })],
  ["set: the night quarry, the vent pipe", () => B.quarry3(cam(B.QUARRY.cams.pipe), 30, {})],
  ["set: crane down through the soil", () => B.soil3(cam(B.SOIL.cams.mid), 33, {})],
  ["set: from above: the box, batteries, dirt", () => B.hatchAbove3(cam(B.HATCHUP.cams.down), 33, { dirt: 0.4 })],
  ["Cast: Ed, Mike, the girl, 8 kids, faces, masks, cat", () => B.castSheet()],
  ["Props: fans, batteries, box, ladder, loaf, jar", () => B.propSheet()],
];
export const DUR = PANELS.length;
export function draw(t) { const i = Math.min(PANELS.length - 1, Math.round(t)); setInk(1); return wrap(PANELS[i][1]()); }
