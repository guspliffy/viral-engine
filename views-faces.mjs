// Nell's faces, each beside its painting. TARGETS: tune the numbers until yours sits where the painting has it. The first three are drawn by nell() (head on her neck, with hands), the others by nellHead().
const bg = "#050512", up = { yaw: 0, pose: "stand", handL: null, handR: null };
const floor = { yaw: -4, roll: -48, hair: "floor", ribbon: "floor", ground: 670, look: [0, 0] };
export const TARGETS = {
  plead:  { ref: "ref/face-plead.jpg",  box: [1024, 1140], bg, body: true, o: { ...up, x: 525, y: 3430, k: 530, handL: { at: [612, 880], pose: "clasp" }, handR: { at: [468, 880], pose: "clasp" }, head: { mode: "on", face: "plead", look: [525, 200] } } },
  cry:    { ref: "ref/face-cry.jpg",    box: [1060, 1140], bg, body: true, o: { ...up, x: 660, y: 3440, k: 530, handR: { at: [400, 560], pose: "cheek" }, head: { mode: "on", face: "cry", roll: -38, look: [650, 300], tear: { eye: "L", run: .55 } } } },
  side:   { ref: "ref/face-side.jpg",   box: [1012, 1140], bg, body: true, o: { ...up, x: 460, y: 3480, k: 550, yaw: -88, head: { mode: "on", face: "tender", yaw: -90, look: [-600, 300] } } },
  afraid: { ref: "ref/face-afraid.jpg", box: [1004, 740], bg, o: { ...floor, x: 426, y: 380, k: 500, face: "fear", talk: .45 } },
  tired:  { ref: "ref/face-tired.jpg",  box: [1000, 740], bg, o: { ...floor, x: 420, y: 390, k: 500, face: "tired", look: [.4, .1] } },
  dead:   { ref: "ref/face-dead.jpg",   box: [1050, 740], bg, o: { ...floor, x: 420, y: 390, k: 500, face: "dead" } },
};
const on = (head, more = {}) => ["body", { x: 540, y: 4150, k: 640, ...up, ...more, head: { mode: "on", look: [540, 900], ...head } }];
const low = (o) => ["head", { ...floor, x: 500, y: 700, k: 640, ground: 1080, ...o }];
const mix = (from, to, mouth, eyes) => ({ from, to, mouth, eyes });
export const MOVES = [
  ["smile", ...on({ face: "tender" })], ["mouth goes out", ...on({ face: mix("tender", "plead", .6, 0) })], ["then the eyes", ...on({ face: mix("tender", "plead", 1, .5) })], ["pleads", ...on({ face: "plead", talk: .5 })],
  ["tilt 0, fear", ...on({ face: "fear" })], ["tilt 19", ...on({ face: "fear", roll: -19 })], ["tilt 38, tear starts", ...on({ face: "cry", roll: -38, tear: { eye: "L", run: .15 } })], ["tear over the nose", ...on({ face: "cry", roll: -38, tear: { eye: "L", run: .9 } })],
  ["hair over the face", ...low({ face: "fear", hairOver: .94 })], ["slides aside", ...low({ face: "fear", hairOver: .55 })], ["eyes find him", ...low({ face: "fear", hairOver: .2, look: [.9, -.6] })], ["talks", ...low({ face: "fear", hairOver: .2, talk: .8, look: [.9, -.6] })],
  ["tired", ...low({ face: "tired" })], ["lids sink", ...low({ face: "tired", lids: .55 })], ["closed", ...low({ face: "tired", lids: 1 })], ["dead", ...low({ face: "dead" })],
];
