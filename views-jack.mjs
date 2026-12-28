// Where Jack is in each picture. The numbers beside the paintings are yours to tune until yours sits exactly where the painting has it.
const night = { from: [900, 100], a: 1 }, day = { from: [-600, -500], a: .5 };
const asleep = { yaw: 35, pitch: -15, expr: "asleep", mode: "tv" }, awake = { yaw: 6, pitch: 2, expr: "warm", mode: "morning" };
const chair = { x: 560, y: 1800, k: 440, yaw: 14, pose: "chair", wear: "shirt", handL: { at: [887, 1790], pose: "limp" }, handR: { at: [387, 1860], pose: "limp" }, slump: 1, breath: .3, tie: { knot: [433, 1313], pull: 0, left: [306, 1298], right: [602, 1287], on: true }, light: night, head: asleep };
export const NELL = { x: 895, y: 1850, k: 335, yaw: -12, pose: "kneelPull", handL: { at: [602, 1287], pose: "pull" }, handR: { at: [306, 1298], pose: "pull" }, head: { mode: "side", x: 564, y: 817, yaw: 2, roll: -49, look: [540, 960], talk: .18 }, light: { from: [900, -200], a: 1 } };
export const TARGETS = {
  chair: { ref: "ref/1-chair.jpg",    box: [1080, 1919], bg: "#0d0709", nell: NELL, seat: true, o: chair },
  stand: { ref: "ref/2-standing.jpg", box: [600, 1840],  bg: "#2c3242", o: { x: 300, y: 702, k: 195, yaw: 4, pose: "stand", wear: "shirt", handL: { at: [430, 975], pose: "limp" }, handR: { at: [158, 800], pose: "limp" }, tie: { knot: null, pull: 0, on: true }, light: day, head: awake } },
  suit:  { ref: "ref/3-suit.jpg",     box: [600, 1840],  bg: "#2c3242", o: { x: 300, y: 702, k: 195, yaw: 4, pose: "stand", wear: "suit", handL: { at: [452, 980], pose: "limp" }, handR: { at: [148, 790], pose: "limp" }, tie: { on: false }, light: day, head: awake } },
};
const base = { x: 540, y: 900, k: 200, yaw: 0, pose: "stand", wear: "shirt", handL: null, handR: null, tie: { knot: null, pull: 0, on: true }, light: night, head: { expr: "warm", mode: "tv" } };
export const TURN = [...Array.from({ length: 8 }, (_, i) => ["stand " + i * 45, { ...base, yaw: i * 45 }]), ["suit 0", { ...base, wear: "suit", tie: { on: false } }], ["suit 140", { ...base, wear: "suit", tie: { on: false }, yaw: 140 }], ["chair 0", { ...base, y: 1150, pose: "chair" }], ["chair -50", { ...base, y: 1150, pose: "chair", yaw: -50 }]];
const R = (name, L, Rr, more = {}) => [name, { ...base, handL: L && { at: L, pose: "open" }, handR: Rr && { at: Rr, pose: "open" }, ...more }];
export const REACH = [R("up", [700, 200], [380, 200]), R("out", [960, 640], [120, 640]), R("at the knot", [570, 500], [515, 505], { handL: { at: [570, 505], pose: "grip" }, handR: { at: [515, 510], pose: "grip" } }), R("holding his own wrists", [470, 760], [610, 760]), R("low", [660, 1180], [420, 1180]), R("to the left, turned", [180, 700], [200, 620], { yaw: -70 })];
// Two pulls on the tie, one second each: her fists (tie.left, tie.right) rise 26 px, his hands stay on the chair.
const pull = (t) => { const p = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, c = ((t % 1) + 1) % 1, a = t < 0 ? 0 : c < .4 ? p(c / .4) : 1 - p((c - .4) / .6); return { ...chair, tie: { ...chair.tie, knot: [433, 1313 - 26 * a], pull: a, left: [306, 1298 - 26 * a], right: [602, 1287 - 26 * a] }, breath: .5 + .5 * Math.sin(t * 1.6), t }; };
export const PULL = Array.from({ length: 12 }, (_, i) => { const t = i / 6; return ["t " + t.toFixed(2), { ...pull(t), past: (s) => pull(t - s) }]; });
