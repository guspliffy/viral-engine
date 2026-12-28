// Nell's last pictures, each beside its painting. TARGETS: tune the numbers until yours sits exactly where the painting has it. Points: BRIEF-6-LUNGE.md and BRIEF-7-WEDDING.md.
const night = { from: [900, -200], a: 1 }, F = [1080, 1919], bg = "#07060c";
const lunge = { x: 775, y: 790, k: 230, yaw: 0, pose: "lunge", jump: 1, handL: { at: [328, 1310], pose: "pull" }, handR: { at: [239, 1264], pose: "pull" }, head: { mode: "side", face: "tender", roll: 150, look: [180, 1050], talk: .3 }, light: { from: [620, 250], a: .4 } };
const slump = { x: 400, y: 1290, k: 255, yaw: 0, pose: "slump", crawl: 0, miss: 0, handR: null, head: { mode: "off" }, light: night };
export const LAST = {
  table: { ref: "ref/9-lunge.jpg", box: F, bg, o: lunge },
  slump: { ref: "ref/21-slump.jpg", box: F, bg, o: { ...slump, handL: { at: [720, 1330] }, crawl: 0 } },
};
const road = { x: 760, y: 1660, k: 240, yaw: -35, pose: "road", dress: "satin", wet: 1, handL: { at: [467, 1115], pose: "pull" }, handR: { at: [450, 1040], pose: "pull" }, head: { mode: "on", x: 650, y: 620, yaw: -20, roll: -48, face: "tender", look: [330, 930] }, ribbon: { none: true }, light: { from: [300, 380], a: .7 } };
const bust = { x: 540, y: 3560, k: 560, yaw: 0, pose: "stand", dress: "satin", wet: 1, handL: null, handR: null, head: { mode: "on", face: "tender", look: [540, 2200] }, ribbon: { none: true }, light: { from: [300, 380], a: .7 } };
const portrait = { x: 540, y: 620, k: 300, yaw: 0, pose: "portrait", handL: null, handR: null, head: { mode: "on", face: "alive", yaw: -10, roll: -6 }, light: { from: [300, 380], a: .5 } };
export const WEDDING = {
  road:  { ref: "ref/12-wedding.jpg", box: F, bg, o: road },
  bride: { ref: "ref/22-bride.jpg", box: [940, 746], bg, o: { ...bust, x: 470, y: 2876, k: 440, wet: 0 } },
  portrait: { ref: "ref/23-portrait.jpg", box: [1020, 792], bg: "#2c3243", o: { ...portrait, x: 560, y: 620, k: 517, head: { mode: "on", face: "alive", yaw: 0, roll: -13 } } },
  bouquet: { ref: "ref/24-bouquet.jpg", box: [828, 1290], bg: "#2c3243", o: { ...portrait, x: 425, y: 310, k: 245, head: { mode: "on", face: "alive", yaw: 0, roll: -13 } } },
};
const lean = (a) => ({ ...lunge, lean: a });
export const LAST_MOVES = [
  ["jump 0", { ...lunge, jump: 0 }], ["jump .35", { ...lunge, jump: .35 }], ["jump .7", { ...lunge, jump: .7 }], ["jump 1", lunge], ["she pulls, lean 5", lean(5)], ["lean 9", lean(9)],
  ...[0, .25, .5, .75, 1, 2].map((c) => ["crawl " + c, { ...slump, handL: { at: [690 + 15 * c, 1210 + 60 * c] }, crawl: c }]),
  ...[.35, .7, 1].map((m) => ["miss " + m, { ...slump, handL: { at: [720, 1330] }, crawl: 2, miss: m }]),
];
const cheek = { ...bust, handR: { pose: "cheek" } };
export const WEDDING_MOVES = [
  ["25 A holds the ribbon", { ...road, handL: { at: [600, 1080], pose: "pull" }, handR: { at: [430, 1060], pose: "pull" } }], ["25 A torn, looks at one piece", { ...road, handL: { at: [690, 1010], pose: "pull" }, handR: { at: [360, 1000], pose: "pull" }, head: { ...road.head, look: [690, 1010] } }],
  ["25 B pats it flat", { ...road, handL: { at: [480, 1190], pose: "open" } }], ["26 A holds her head straight", { ...road, handL: { pose: "cheek" }, head: { mode: "on", face: "tender", yaw: -20, roll: -8, look: [330, 930] } }],
  ["26 B from below, tender", { ...cheek, head: { ...bust.head, pitch: -12 } }], ["26 B pulls the scrap tight", { ...cheek, handL: { at: [640, 1010], pose: "pull" }, ribbon: { scrap: 1 }, head: { ...bust.head, pitch: -12, face: { from: "tender", to: "cry", mouth: 0, eyes: .5 } } }],
  ["10 the wedding photo", portrait], ["10 as small as in the film", { ...portrait, k: 165 }],
];
