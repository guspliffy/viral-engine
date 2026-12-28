// Where Nell stands in each picture. TARGETS: tune the numbers until yours sits exactly where the painting has it. In the sheets you may move a hand point to where your proportions need it (under the chin means under the chin), but not to make it easier.
const night = { from: [900, -200], a: 1 };
export const TARGETS = {
  pull:  { ref: "ref/5-kneeling-pull.jpg", box: [1080, 1919], bg: "#07060c", o: { x: 965, y: 1822, k: 335, yaw: -12, pose: "kneelPull", handL: { at: [602, 1287], pose: "pull" }, handR: { behind: true, at: [306, 1298], pose: "pull" }, head: { mode: "side", x: 564, y: 817, yaw: 2, roll: -49, look: [540, 960], talk: .18 }, light: night } },
  stand: { ref: "ref/6-standing.jpg",      box: [560, 1480],  bg: "#050716", o: { x: 282, y: 1458, k: 249, yaw: 0, pose: "stand", handL: { at: [273, 633], pose: "limp" }, handR: { at: [295, 652], pose: "limp" }, head: { mode: "off" } } },
  kneel: { ref: "ref/7-kneeling.jpg",      box: [840, 900],   bg: "#050716", o: { x: 310, y: 868, k: 256, yaw: 65, pose: "kneelPull", handL: { at: [780, 80], pose: "open" }, handR: { at: [790, 215], pose: "open" }, head: { mode: "off" } } },
};
const base = { x: 540, y: 1500, k: 215, yaw: 0, pose: "stand", handL: null, handR: null, head: { mode: "off" }, light: night };
export const TURN = [...Array.from({ length: 8 }, (_, i) => ["stand " + i * 45, { ...base, yaw: i * 45 }]), ...[0, 60, 150, 270].map((yaw) => ["kneel " + yaw, { ...base, yaw, pose: "kneelPull" }])];
const R = (name, L, Rr, more = {}) => [name, { ...base, handL: L && { at: L, pose: "open" }, handR: Rr && { at: Rr, pose: "open" }, ...more }];
export const REACH = [R("up", [700, 300], [380, 300]), R("out", [960, 700], [120, 700]), R("in front", [570, 760], [510, 760]), R("crossed", [430, 800], [650, 800]), R("own neck", [585, 420], [495, 420]), R("low", [640, 1150], [440, 1150]), R("to the left, turned", [180, 760], [200, 700], { yaw: -70 }), R("too far: she leans", [1040, 900], [1020, 820], { yaw: 70 })];
// Two pulls, one second each. The chair and his tie are at the hands: hands move only as far as the knot is pulled.
const pull = (t) => { const p = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, c = ((t % 1) + 1) % 1, a = t < 0 ? 0 : c < .4 ? p(c / .4) : 1 - p((c - .4) / .6), o = TARGETS.pull.o; return { ...o, lean: 9 * a, handL: { ...o.handL, at: [602, 1287 - 26 * a] }, handR: { ...o.handR, at: [306, 1298 - 26 * a] }, head: { mode: "side", look: [540, 960] }, t }; };
export const PULL = Array.from({ length: 12 }, (_, i) => { const t = i / 6; return ["t " + t.toFixed(2), { ...pull(t), past: (s) => pull(t - s) }]; });
const talk = { ...base, y: 1820, k: 270, yaw: -8, handR: { at: [525, 416], pose: "cup" }, head: { mode: "on", look: [420, 1500], talk: .4 } };
export const SHADOW = [["head on, hand under her chin", talk], ["close", { ...talk, y: 3600, k: 560, handR: { at: [510, 690], pose: "cup" } }], ["head hangs", { ...talk, head: { mode: "side" }, handR: null }], ["head on, from behind", { ...talk, yaw: 180, handR: null, head: { mode: "on" } }]];

