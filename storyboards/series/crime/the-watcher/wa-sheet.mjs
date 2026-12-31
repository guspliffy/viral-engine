// Design sheet v3 (after Sol round 1; v2 after the Fable review) for The Watcher (SomeOnesCrime ep 2, Opus set design, 29 Nov 2026): the sets + props of
// tools/svg2d/lib/crime-watcher.mjs at camera angles from SHOTS.md, cast in place (far / from behind only). One panel per
// second; the same render path as the Hinterkaifeck sheet:
//   node tools/svg2d/render.mjs storyboards/series/crime/the-watcher/wa-sheet.mjs out/wa-sheet.mp4 --stills 0,1,2,... --dir out/wa-sheet
// then the old-cel finish per still + the contact sheet: python3 storyboards/series/crime/the-watcher/wa-sheet.py
import { DEPTH_DEFS, setInk, g } from "../../../../tools/svg2d/lib/oldcel.mjs";
import * as WA from "../../../../tools/svg2d/lib/crime-watcher.mjs";
export const W = 1080, H = 1920, FPS = 30, DUR = 27;
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEPTH_DEFS}</defs>${body}</svg>`;
const cam = (c) => WA.mkCam(c.C, c.T, c.f3);
const S = WA.WST.cams, PI = Math.PI;
export const PANELS = [
  // 0 S1 FRAME 0: from the dark porch opposite, the glove writes on the envelope under the streetlamp; the house soft behind
  ["S01 frame 0: the porch opposite", () => WA.watcherPOV(cam(S.frame0), 0.5, { write: 0.55 })],
  // S01 between lines: the wrist lifted, swinging back (the pen plan), the cloth-covered side table
  ["S01 line return (lift)", () => WA.watcherPOV(cam(S.frame0), 0.6, { write: 0.38 })],
  // S25 angrier: the nib presses, the paper splits, the blot soaks out of the tear
  ["S25 press, tear, blot", () => WA.watcherPOV(WA.mkCam([1.61, 1.26, -11.27], [0.78, 0.15, -1.5], 1025), 25, { write: 1, seed: 8820, press: 1, tear: 0.9, blot: 0.7 })],
  // 1 S5 summer day: the sale sign, Derek + Maria small from behind, his arm around her
  ["S05 the house, day, sale sign", () => WA.street3(cam(S.houseDay), 5, { day: true, sign: true, extra: [{ pos: [0.9, 0.16, 6.0], build: () => WA.derek({ back: true, armAround: true }) }, { pos: [0.15, 0.16, 6.05], build: () => WA.maria({ back: true }) }] })],
  // 2 S4 night orbit: dozens of dark windows, the curtain opposite falling back, the cat on the porch roof
  ["S04 orbit end: curtain, cat", () => WA.street3(cam(S.orbitEnd), 4, { curtain: 0.6, cat: "porchRoofOpp", nbLit: 0.06 })],
  // 3 S3 front bedroom at night: the street through the pair, the letter in the moon shaft
  ["S03 front bedroom, night", () => WA.bedroom3w(cam(WA.BED.cams.out), 3, {})],
  // S03/S11: through the left window, the empty rocking chair on the porch opposite still rocks
  ["S03/S11 the empty chair rocks", () => WA.bedroom3w(cam(WA.BED.cams.chair), 3.2, { rock: 0.14 })],
  // 4 S6 front hall: the kids run up the stairs, sun through the front door
  ["S06 front hall + stairs, day", () => WA.hall3(cam(WA.HALL3.cams.glide), 6, {})],
  // 5 S7 renovation: low along the kerb, van, ladders, paint cans, two workers, the mailbox
  ["S07 renovation, kerb", () => WA.street3(cam(S.kerb), 7, { day: true, reno: true, sign: true, extra: [{ pos: [3.6, 0.16, 7.6], build: () => WA.worker(0, { back: true }) }, { pos: [7.2, 0.0, 3.3], build: () => WA.worker(1, { back: false }) }] })],
  ["S07 end: the mailbox", () => WA.street3(cam(S.kerbEnd), 7.5, { day: true, reno: true, sign: true })],
  ["S08 inside the mailbox", () => WA.street3(cam(S.inBox), 8, { day: true, reno: true, sign: true, mailboxOpen: 1, mailEnv: true })],
  // 6 S10 the wall cutaway: studs, lath, the dark cavity, an old nail, dust
  ["S10 wall cutaway", () => WA.wallCut3(cam(WA.WALLCUT.cams.hole), 10, {})],
  ["S10 the nail, raking light", () => WA.wallCut3(WA.mkCam([-0.1, 1.35, -0.25], [-0.33, 1.38, 0.06], 1100), 10.5, { rake: 0.5 })],
  // 7 S12 kitchen, night: Derek on the phone from behind, police red/blue across ceiling + cabinets
  ["S12 kitchen, police lights", () => WA.kitchen3(cam(WA.KITCHEN.cams.derek), 12.3, { police: 1, derek: true })],
  // 8 S13 kids' room, dusk, very low: the ball rolls to the window
  ["S13 kids' room, dusk", () => WA.kidsRoom3(cam(WA.KIDS.cams.low), 13, { ball: 0.85 })],
  // 9 S16 the basement stairs from the top, the bulb swinging
  ["S16 basement stairs", () => WA.basement3(cam(WA.BASE.cams.top), 16, {})],
  ["S16 basement, looking back up", () => WA.basement3(cam(WA.BASE.cams.up), 16.5, {})],
  ["S17 the SUV leaves, kids in back", () => WA.street3(WA.mkCam([-6.6, 0.8, 13.2], [-7.15, 1.0, 4], 950), 17, { day: true, sign: true, suv: { pos: [-7.15, 0.165, 7.6], yaw: -PI / 2 }, kidsInCar: true })],
  // 10 S14 the Woods' years: autumn, the older car in the drive, two far figures with boxes on the porch
  ["S14 the Woods' years, autumn", () => WA.street3(cam(S.drive), 14, { day: true, era: "woods", extra: [{ pos: [-3.6, 0.76, 11.6], build: () => WA.woodsMan({}) }, { pos: [-1.9, 0.76, 11.8], build: () => WA.woodsWoman({}) }] })],
  // 11 S19 the Woods' kitchen: the envelope in the same scribble hand by the coffee mug
  ["S19 Woods' kitchen, envelope", () => WA.woodsKitchen3(cam(WA.WOODSK.cams.table), 19, { summer: true })],
  // 12 S20 the pedal bin, the letter going in
  ["S20 Woods' kitchen, pedal bin", () => WA.woodsKitchen3(cam(WA.WOODSK.cams.bin), 20, { lid: 0.85, letterIn: 0.3, envelope: false })],
  // 13 S22-23 the lab: blue gloves swab the envelope flap, DNA bands on the light box
  ["S22 lab: pin + swab, box dark", () => WA.lab3(cam(WA.LAB.cams.tray), 22, { hands: 1, handsFrom: "bottom", swab: 0.6, box: 0 })],
  ["S23 lab: the DNA bands", () => WA.lab3(cam(WA.LAB.cams.box), 22.5, { box: 1 })],
  ["S23 rooftops along the row", () => WA.street3(cam(S.rooftopsRow), 23, { nbLit: 0.35, soft: 0, roofline: true })],
  // 14 S27 the police archive, a file box slides in among hundreds
  ["S27 police archive", () => WA.archive3(cam(WA.ARCHIVE.cams.lateral), 27, { slide: 0.3 })],
  // 15 S28 the payoff: the two upstairs windows lit, curtains closed
  ["S28 push end: the pair lit", () => WA.street3(cam(S.litEnd), 28, { lit: true, sign: true })],
  // 16 props + cast (far / from behind only)
  ["props + cast", () => propsSheet()],
];
function propsSheet() {
  const at = (svg, x, y, s, r = 0) => g(svg, { x, y, sx: s, sy: s, r });
  let s = `<rect width="1080" height="1920" fill="#d9cfb8"/>`;
  s += at(WA.envelope({ write: 0.7, seed: 8800 }), 300, 230, 0.7) + at(WA.envelope({ side: "back", seed: 8810 }), 790, 230, 0.6) + at(WA.letterSheet({ seed: 8900 }), 250, 690, 0.62) + at(WA.glovePen({ light: 1, shadow: false }), 450, 600, 0.52) + at(WA.kidsBall({ spin: 0.6 }), 890, 1400, 0.7);
  s += `<g transform="translate(640 1300) scale(0.28)">${g(WA.derekHand({ grip: "back" }), { x: 270, y: 60 })}${WA.letterSheet({ seed: 8901 })}${g(WA.derekHand({ grip: "front" }), { x: 270, y: 60 })}</g>` + at(WA.gloveReach({ grasp: 1, branch: true, bend: 0.8, light: 0.4 }), 150, 1330, 0.3) + at(WA.envelope({ write: 1, seed: 8820, press: 1, tear: 1, blot: 0.8 }), 860, 1160, 0.36);
  s += at(WA.cordlessPhone({}), 620, 1010, 0.6) + at(WA.mug({ steam: 1 }), 780, 1000, 0.6) + at(WA.paintCan({ col: "#7f9e8e", lid: 1 }), 930, 1010, 0.7) + at(WA.saleSign({}), 260, 1000, 0.4) + at(WA.labHand({}), 990, 1060, 0.26, -20);
  const row = [WA.derek({ back: true }), WA.maria({ back: true }), WA.kid(0, { back: true }), WA.kid(1, { back: true }), WA.kid(2, { back: true }), WA.worker(0, { back: true }), WA.worker(1, { back: true }), WA.officer({}), WA.woodsMan({ box: false }), WA.woodsWoman({ box: false })];
  row.forEach((p, i) => { s += at(p, 70 + i * 104, 1820, 0.36); });
  s += at(WA.catCameo({ t: 1, night: false }), 420, 1400, 0.24);
  return s;
}
export function draw(t) { const i = Math.min(PANELS.length - 1, Math.round(t)); setInk(1); return wrap(PANELS[i][1]()); }
