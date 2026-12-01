// Legend "Strigoi" design sheet: one still per design (t = index + 0.5), story v2 order, then the cast lineups. No sound.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/strigoi-sheet.mjs out/legend-strigoi/sheet.mp4 --stills 0.5,1.5,...,34.5 --dir out/legend-strigoi/sheet/
import * as L from "../lib/legend.mjs";
import * as ST from "../lib/legend-strigoi.mjs";
export const W = 1080, H = 1920, FPS = 30, DUR = 35;
const svg = (b, vig = 0.8) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${ST.defs()}${b}${ST.vignette(vig)}${ST.grade()}</svg>`;
const bg = (c, c2 = c) => `<linearGradient id="lbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${c2}"/></linearGradient><rect width="${W}" height="${H}" fill="url(#lbg)"/>`;
const floorLine = (y, c = "#00000022") => `<ellipse cx="540" cy="${y}" rx="560" ry="18" fill="${c}"/>`;
const head = (x, y, k, inner) => `<g transform="translate(${x},${y}) scale(${k})">${inner}</g>`;
const shots = [
  // --- L01-L03 the threshold (frame 0, push in with the eye turning, the nail stops the rolling grains)
  (t) => ST.threshold(t, {}).svg,
  (t) => ST.threshold(t, { push: 1, eyeTurn: 1 }).svg,
  (t) => ST.threshold(t, { macro: 1 }).svg,
  // --- L04-L06 the calm: the warm memory, her clean short nails, the bowl at the empty chair (split kernel)
  (t) => ST.frontRoom(t, { cam: "bench", memory: 1, ioana: "bed", ioanaBed: { expr: "relief" }, bunica: { x: 730, dir: -1, reach: [-40, -74], count: 1, look: -0.6, lookY: 0.5 } }).svg,
  (t) => ST.memoryHand(t, {}).svg,
  (t) => ST.bowlClose(t, {}).svg,
  // --- L07 Grandpa pours millet on the outside step at dusk; the sack leaks a trail
  (t) => ST.porch(t, {}).svg,
  // --- L08-L09 midnight: Ioana's eyes open; the front room; Grandpa asleep in the chair by the door, bare ankle at the gap
  (t) => ST.ioanaClose(t, { mode: "wake", eyes: 1 }).svg,
  (t) => ST.frontRoom(t, { cam: "wide", ioana: "bed", ioanaBed: { expr: "awake" }, bunicu: {} }).svg,
  (t) => ST.frontRoom(t, { cam: "chair", bunicu: {} }).svg,
  // --- L10-L11 the keyhole from behind, the keyhole POV, Ioana slides the bolt open
  (t) => ST.doorClose(t, { ioana: "peek", scratches: 1 }).svg,
  (t) => ST.keyholePOV(t, {}).svg,
  (t) => ST.doorClose(t, { ioana: "bolt", bolt: 1 }).svg,
  // --- L12-L15 the nail lifts; fingertips under the door brush the ankle (it greys); the pinch, the hand freezes and counts
  (t) => ST.threshold(t, { lift: 1, push: 0.5 }).svg,
  (t) => ST.underDoor(t, { slide: 1, brush: 1, grey: 0.6 }).svg,
  (t) => ST.underDoor(t, { slide: 1, pinch: 1, freeze: 1, grey: 1 }).svg,
  // --- L16-L17 THE EYE in the keyhole; Ioana's held breath
  (t) => ST.eyeKeyhole(t, {}).svg,
  (t) => ST.ioanaClose(t, { mode: "breath" }).svg,
  // --- L18-L19 the empty sack, Grandpa grey, the latch rattling; the bolt open, the door swings in
  (t) => ST.sackClose(t, {}).svg,
  (t) => ST.frontRoom(t, { cam: "door", bunicu: { pale: 1 }, door: 0.45, bolt: 1, fg: ST.ioana(1560, 1990, 6.6, { pose: "back", dir: 1, night: 0.8, t }).svg }).svg,
  // --- L20-L22 her hand closes on Ioana's wrist; the bowl thrown; on her knees clawing at the grains
  (t) => ST.doorway(t, {}).svg,
  (t) => ST.grainsAir(t, {}).svg,
  (t) => ST.clawing(t, {}).svg,
  // --- L23-L24 slam + bolt; dawn: the nail scrapes back out under the bolted door; Grandpa breathes, the rooster
  (t) => ST.doorClose(t, { ioana: "bolt", bolt: 0, scratches: 1 }).svg,
  (t) => ST.underDoor(t, { dawn: 1, retreat: 0.4 }).svg,
  (t) => ST.frontRoom(t, { cam: "wide", dawn: 1, floorGrains: 1, bowl: 0, bunicu: { pale: 0, breath: 1 }, ioana: { pose: "stand", dir: -1, expr: "relief", x: 1300 } }).svg,
  // --- L25-L26 the graveyard at dawn; a spade lifts the lid; hands turn her face down; the last shot (the split kernel)
  (t) => ST.graveyard(t, {}).svg,
  (t) => ST.graveyard(t, { view: "lid", lift: 0.7 }).svg,
  (t) => ST.coffinTurn(t, { turn: 0 }).svg,
  (t) => ST.coffinTurn(t, { turn: 1 }).svg,
  (t) => ST.coffinHand(t, {}).svg,
  // --- LINEUPS: Ioana; Grandma alive = Grandma strigoi (one face); Grandma's bodies; Grandpa's states
  (t) => bg("#d9d2c2", "#bfb6a2") + floorLine(980) + floorLine(1860) +
    ST.ioana(200, 960, 4.4, { expr: "calm", t }).svg + ST.ioana(540, 960, 4.4, { day: 1, expr: "scared", arms: "mouth", t }).svg + ST.ioana(880, 960, 4.4, { expr: "awake", arms: "bowl", t }).svg +
    ST.ioana(200, 1840, 4.4, { pose: "kneel", arms: "pinch", expr: "shock", t }).svg + ST.ioana(560, 1840, 4.4, { arms: "throw", expr: "shock", look: 1, t }).svg + ST.ioana(900, 1840, 4.4, { pose: "back", arms: "key", t }).svg,
  (t) => bg("#d9d2c2", "#9aa0b0") + head(285, 470, 13.5, ST.bunicaHead({ dead: 0, smile: 0.9, t })) + head(795, 470, 13.5, ST.bunicaHead({ dead: 1, t })) +
    head(285, 1110, 13.5, ST.bunicaHead({ dead: 0, count: 1, look: 0.4, lookY: 0.6, t })) + head(795, 1110, 13.5, ST.bunicaHead({ dead: 1, look: 0.9, lookY: 0.2, t })) +
    head(285, 1640, 11, ST.bunicaProfile({ dead: 0, lookY: 0.2, t })) + head(795, 1640, 11, ST.bunicaProfile({ dead: 1, count: 0.6, t })),
  (t) => bg("#c9c6c6", "#8a90a4") + floorLine(940) + floorLine(1860) +
    ST.bunica(220, 930, 4.2, { pose: "stand", t, smile: 1 }).svg + ST.strigoi(560, 930, 4.2, { pose: "stand", dir: -1, night: 0.2, t }).svg + ST.strigoi(870, 930, 4.2, { pose: "back", night: 0.2, t }).svg +
    ST.strigoi(260, 1850, 4.2, { pose: "crouch", dir: 1, night: 0.2, t }).svg + ST.strigoi(760, 1850, 4.2, { pose: "kneel", night: 0.2, t }).svg,
  (t) => bg("#d9d2c2", "#bfb6a2") + floorLine(980) + floorLine(1860) +
    ST.bunicu(170, 970, 3.9, { pose: "stand", talk: 0.5, t }).svg + ST.bunicu(480, 970, 3.9, { pose: "stand", stern: 1, finger: 1, t }).svg + ST.bunicu(880, 970, 3.9, { pose: "pour", dir: -1, t }).svg +
    [0, 0.4, 1].map((p, i) => head(190 + i * 330, 1300, 10.5, ST.bunicuHead({ sleep: 1, pale: p, t }))).join("") +
    head(360, 1700, 10.5, ST.bunicuHead({ sleep: 1, pale: 0, breath: 1, t })) + head(720, 1700, 10.5, ST.bunicuHead({ hat: 0, talk: 0.4, t })),
];
export function draw(t) { L.resetIds(); ST.resetIds(); const i = Math.min(shots.length - 1, Math.floor(t)); return svg(shots[i](t), i >= 31 ? 0 : 0.8); }
