// Where the head stands in each picture. You may tune the numbers so that yours sits exactly where the painting has it.
// box = size of the painting. The four target views are measured; the others are only looked at.
export const TARGETS = {
  upright:  { ref: "ref/1-upright.jpg",      box: [1200, 1440], bg: "#050716", o: { x: 606, y: 472, k: 717, yaw: 8,  roll: -9.5,   look: [0, 0],  ribbon: "bow",   hair: "hang" } },
  sideways: { ref: "ref/2-sideways.jpg",     box: [1230, 1830], bg: "#07060c", o: { x: 604, y: 620, k: 876, yaw: 2,  roll: -49, talk: .18, light: { from: [1, .57], a: 1 },  look: [0, 0],  ribbon: "none",  hair: "hang" } },
  down:     { ref: "ref/3-upside-down.jpg",  box: [1095, 1725], bg: "#050716", o: { x: 543, y: 630, k: 637, yaw: -1, pitch: -6, roll: 188, talk: .67,  look: [0, 0],  ribbon: "hang",  hair: "hang" } },
  floor:    { ref: "ref/4-on-the-floor.jpg", box: [1510, 840],  bg: "#0a0714", o: { x: 546, y: 329, k: 470, yaw: 1, roll: -67, talk: .1,  look: [0, 0],  ribbon: "floor", hair: "floor", ground: 480 } },
};
// The turn sheet: every one of these happens in the film.
const at = (o) => ({ x: 540, y: 600, k: 560, yaw: 0, pitch: 0, roll: 0, look: [0, 0], ribbon: "bow", hair: "hang", ...o });
export const SHEET = {
  "front": at({}), "left 35": at({ yaw: -35 }), "right 35": at({ yaw: 35 }), "side 80": at({ yaw: 80 }), "from behind": at({ yaw: 180 }),
  "roll 60": at({ roll: 60, ribbon: "none" }), "roll -120": at({ roll: -120, ribbon: "none" }), "talking": at({ talk: .7 }), "looks left": at({ look: [-1, 0] }), "looks up right": at({ look: [.8, -.8] }),
  "nods down": at({ pitch: 22 }), "small in the room": at({ k: 190 }),
};
// One second of swing at 12 pictures: the body has stopped, the head swings out on its ribbon.
const path = (t) => { const a = 26 * Math.exp(-1.6 * t) * Math.cos(6.4 * t), r = a * Math.PI / 180; return { x: 540 - Math.sin(r) * 620, y: 60 + Math.cos(r) * 620, roll: 180 + a }; };
export const SWING = Array.from({ length: 12 }, (_, i) => ({ k: 480, yaw: 0, pitch: 0, look: [0, 0], ribbon: "hang", hair: "hang", t: i / 12, ...path(i / 12), past: path }));
