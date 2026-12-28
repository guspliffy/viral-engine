// Nell's next poses, each beside its painting. TARGETS: tune the numbers until yours sits exactly where the painting has it. The measured points are in BRIEF-4-POSES.md.
const night = { from: [900, -200], a: 1 }, F = [1080, 1919], bg = "#07060c";
export const TARGETS = {
  walk:   { ref: "ref/15-hallway.jpg",       box: F, bg, o: { x: 529, y: 1307, k: 162, yaw: 4, pose: "walk", step: 0, handL: null, handR: null, head: { mode: "side", behind: true, yaw: 19, roll: 177, look: [560, 1500] }, ribbon: { drop: 2.1 }, light: night } },
  bend:   { ref: "ref/10-bending.jpg",       box: F, bg, o: { x: 652, y: 1560, k: 350, yaw: 0, pose: "bend", bend: 1, handL: { at: [547, 1453], pose: "pull" }, handR: { at: [360, 1453], pose: "pull" }, head: { mode: "side", yaw: 24, roll: 158, look: [330, 870], talk: .2 }, ribbon: { drop: .46 }, light: night } },
  hug:    { ref: "ref/16-hug-upright.jpg",   box: F, bg, o: { x: 640, y: 1940, k: 300, yaw: 8, pose: "hug", handL: { at: [599, 1227], pose: "grip", dir: 200 }, handR: { at: [320, 1234], pose: "grip", dir: 150 }, head: { mode: "off" }, light: night } },
  behind: { ref: "ref/17-two-hands.jpg",     box: F, bg, o: { x: 490, y: 1500, k: 190, yaw: 0, pose: "hug", handL: { at: [580, 896], pose: "pull" }, handR: { at: [429, 896], pose: "pull" }, head: { mode: "off" }, light: night } },
  lift:   { ref: "ref/13-from-behind.jpg",   box: F, bg, o: { x: 537, y: 1687, k: 205, yaw: 180, pose: "stand", handL: { at: [480, 360], pose: "cup" }, handR: { at: [667, 380], pose: "cup" }, head: { mode: "held", x: 580, y: 307, yaw: 180, roll: 0 }, light: { from: [650, 300], a: 1 } } },
};
const p = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
// She walks towards us: 8 pictures, one full stride (1.2 s). Ground point and size grow evenly, a planted foot must not slide.
const walk = (t) => ({ x: 540, y: 1300 + 190 * t, k: 170 + 26 * t, yaw: 4, pose: "walk", step: t / 1.2, handL: null, handR: null, head: { mode: "side", behind: true, look: [540, 1500] }, ribbon: { drop: 2.1 }, light: night, t });
// She bends over him in 1 s: upright behind the chair, then the back arches over and both hands arrive at his tie.
const bend = (t) => { const a = p(t / .9), go = (from, to) => [from[0] + (to[0] - from[0]) * a, from[1] + (to[1] - from[1]) * a]; return { x: 652, y: 1560, k: 270, yaw: 0, pose: "bend", bend: a, handL: { at: go([830, 900], [600, 1330]), pose: a > .8 ? "pull" : "open" }, handR: { at: go([470, 900], [450, 1330]), pose: a > .8 ? "pull" : "open" }, head: { mode: "side", look: [400, 900] }, ribbon: { drop: .5 }, light: night, t }; };
// His head is thrown about: both arms hold on while the grip points move.
const hug = (t) => { const s = Math.sin(t * 7), o = TARGETS.hug.o; return { ...o, handL: { ...o.handL, at: [599 + 45 * s, 1227 - 30 * s] }, handR: { ...o.handR, at: [320 + 45 * s, 1234 + 25 * s] }, t }; };
const run = (name, f, ts) => ts.map((t) => [`${name} ${t.toFixed(2)}`, { ...f(t), past: (s) => f(t - s) }]);
export const MOVES = [...run("walk", walk, [0, .15, .3, .45, .6, .75, .9, 1.05]), ...run("bend", bend, [0, .3, .55, 1]), ...run("hug", hug, [0, .22, .45, .67])];
