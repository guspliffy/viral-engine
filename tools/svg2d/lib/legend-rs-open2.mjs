// Rumpelstiltskin, the new opening "Don't cry" (Jonny's pick, 1 Jan 2027, Opus 5.6), shots 101 to 104. draw(n, t, x) like the scene libs.
// The two openings he did not take: project files, videos/folklore-legend/rumpelstiltskin/opening-2/work/.
import { INK, lerp, pl, fill, line, clip, shp, limb, five, glow } from "./legend-rs-ink.mjs";
import * as P from "./legend-rs-people.mjs"; import * as M from "./legend-rs-man.mjs"; import * as S from "./legend-rs-set.mjs"; import { mv, bg, dark, tint, nest, stroke, pulse, go, thru, blinkAt } from "./legend-rs-stage.mjs";
export const HAS = [101, 102, 103, 104];
// the same hall, by moonlight: the wall goes blue, so that the straw and the skin stand out
const wall = (t, c = [520, 760, 1.5], blur = 4) => bg(S.hall({ t, wheel: false, lamp: 0 }), c, { blur }) + tint("#16305c", .42) + glow(160, 420, 900, "#6f9be0", .26);
const fl = (t, a) => glow(900, 1500, 1000, "#ffb050", a * (1 + .05 * Math.sin(t * 7)));

// ------------------------------------------------------------ 101 to 104: he sits behind her in the straw, cheek to cheek, and is kind
const MF = (o) => M.face({ lit: [-.5, -.7], ...o });
// her in front on the left, him behind on the right, straw round them both. q: what moves
function pair(t, x, q) {
  const ns = nest({ cx: 700, cy: 1150, rx: 360, ry: 430, top: 560, seed: 14, shut: 1, k: 1.15, n: 1500 }, t), n = { hole: ns.front + S.rustle(560, 1120, 680, 7, 23, t, { k: 1.2, w: 9 }), live: "" }, G = { x: 372, y: 900, k: 520, ...q.g };
  const W = P.she({ ...G, t, dir: .2, head: { yaw: 14, pitch: 4, roll: 7, look: [0, 0], expr: "cries", tear: .8, ...q.head }, armL: { x: 150, y: 2060, elbow: [70, 1660] }, armR: { x: 590, y: 2060, elbow: [668, 1660] } });
  const F = MF({ x: 800, y: 700, k: 660, yaw: -30, pitch: 8, roll: 13, t, ...q.face }), c = M.coat([[880, 1080], [980, 1330], [1010, 1990]], [[0, 190], [.25, 340], [1, 420]], { k: 560, t, open: { c: -.2, to: .7 }, w: 9, side: -1 });
  return { n, W, F, c, body: c.svg + M.neck([860, 1130], F.at.neck, 560, { w: 9 }) + M.necklace([720, 1120], [960, 1120], 560, .42) };
}
const armTo = (p, pose, ang, o = {}) => M.arm3({ sh: [1010, 1330], x: p[0], y: p[1], k: 560, e1: [1010, 1800], e2: [800, 1640], pose, ang, hs: 2.25, ring: true, sleeve: .32, owner: "man.R", w: 9, ...o });
function s101(t, x) {
  // the first picture: one long wax finger takes the tear off her cheek
  const u = go(x.s, .25, .75), q = pair(t, x, { head: { look: [lerp(-.1, .6, go(x.s, .75, .25)), lerp(.1, -.1, u)], blink: blinkAt(x.s, .62), tear: lerp(.9, .35, u) }, face: { look: [-.75, .35], talk: x.talk("Q01", t), smile: .9, roll: 13 + 3 * u } });
  const A = armTo([lerp(640, 655, u), lerp(1215, 1262, u)], "point", lerp(150, 146, u));
  return mv(x, [560, 900, 1.06], [550, 900, 1.16], wall(t, [520, 760, 1.5]) + fl(t, .3) + q.n.hole + q.F.back + q.body + q.F.front + q.W.all + A.svg + q.n.live);
}
function s102(t, x) {
  // the king speaks outside the door: he lays the finger on HER lips, both listen
  const A0 = x.framing === "B", u = go(x.fs, .0, .28);
  if (A0) { const q = pair(t, x, { head: { look: [-.85, -.25], yaw: 2, roll: 5, expr: "cries", tear: .3 }, face: { look: [-.95, -.1], smile: .55, roll: 10, pitch: 4 } }), m = q.W.at.mouth ?? [q.W.at.chin[0], q.W.at.chin[1] - .205 * 520], A = armTo([lerp(700, m[0] + 226, u), lerp(1300, m[1] + 62, u)], "point", lerp(150, 119, u)); return mv(x, [500, 930, 1.18], [480, 930, 1.3], wall(t) + fl(t, .2) + q.n.hole + q.F.back + q.body + q.F.front + q.W.all + A.svg + q.n.live); }
  return hatch(t, x);
}
// the king looks in through the small barred window of the door; she sits in front of it from behind, and a wax hand lies on her shoulder
function hatch(t, x) {
  const tk = x.talk("L01", t), h = [[250, 430], [830, 430], [830, 1010], [250, 1010]], d = pl(h), K = P.king({ x: 540, y: 700, k: 430, t, dir: 0, legs: false, head: { yaw: 6, pitch: 12, roll: 5, look: [.05, .75], expr: "gentle", talk: tk, blink: blinkAt(x.s, .95) }, armL: null, armR: null });
  const I = ["#14161c", "#2c3038", "#474d58", "#6a7280", "#98a2b2"], bar = (v) => { const L = limb([[v, 420], [v, 1020]], [[0, 15], [1, 15]], { S: I, w: 7, side: 1 }); return L.ink + L.body; };
  const door = `<rect x="-300" y="-300" width="1700" height="2500" fill="#241d22"/>` + Array.from({ length: 8 }, (_, i) => S.board([[-180 + i * 190, -200], [10 + i * 190, -200], [10 + i * 190, 2100], [-180 + i * 190, 2100]], { seed: 40 + i, n: 9, w: 9 })).join("") + tint("#16305c", .46);
  const in_ = clip(d, `<rect x="200" y="380" width="700" height="700" fill="#e79a3e"/>` + glow(540, 560, 620, "#ffe0a0", .8) + K.all), fr = line(d, 64, INK) + line(d, 46, I[2]) + line(d, 10, I[3]) + [[250, 430], [830, 430], [830, 1010], [250, 1010]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="13" fill="${I[4]}" stroke="${INK}" stroke-width="6"/>`).join("");
  const G = P.backHead({ x: 400, y: 1450, k: 480, t, roll: -3 }), sh = shp([[-60, 2200, 1], [-20, 1830], [200, 1730], [400, 1710], [600, 1730], [800, 1830], [860, 2200, 1]], five("linen")[3], 15), u = go(x.fs, .15, .5), H = M.straw([[1130, 1480], [980, 1530], [lerp(900, 770, u), lerp(1560, 1640, u)]], [[0, 64], [.6, 46], [1, 38]], { seed: 9 }), W = M.wax(lerp(900, 770, u), lerp(1560, 1640, u), 62, 2.4, { pose: "spread", wave: t, ring: true });
  return mv(x, [540, 980, 1.0], [540, 950, 1.1], door + in_ + [310, 425, 655, 770].map(bar).join("") + fr + glow(540, 1250, 620, "#ffb050", .28) + sh + G + H.ink + H.body + W.svg);
}
function s103(t, x) { const tk = x.talk("Q03", t), q = pair(t, x, { g: { x: 400 }, head: { yaw: 34, pitch: -6, roll: 2 + 3 * Math.sin(t * 5), look: [.8, -.45], expr: "cries", talk: tk, tear: .7 }, face: { look: [-.8, .3], smile: .75, yaw: -38, roll: 6 } }); return mv(x, [560, 880, 1.16], [580, 870, 1.24], wall(t) + fl(t, .3) + q.n.hole + q.F.back + q.body + q.F.front + q.W.all + q.n.live); }
function s104(t, x) { return big(t, x, x.talk("Q04", t), lerp(.9, 1.2, go(x.s, .5, .3))); }
function big(t, x, talk, smile, look = [-.1, .1]) {
  const F = MF({ x: 540, y: 840, k: 1000, yaw: lerp(-10, 0, x.fu), pitch: 3, roll: 5 + 4 * x.fu, look, smile, talk, t, lit: [.2, -.8] }), c = M.coat([[540, 1480], [540, 1700], [540, 2050]], [[0, 300], [.3, 560], [1, 620]], { k: 900, t, open: { c: 0, to: .9 }, w: 12, seams: 0 });
  return mv(x, [540, 940, 1.0], [540, 930, 1.12], wall(t, [900, 760, 1.6], 7) + fl(t, .25) + F.back + c.svg + M.neck([540, 1600], F.at.neck, 900, { w: 12 }) + M.necklace([350, 1540], [730, 1540], 850, .4) + F.front);
}

const F = { 101: s101, 102: s102, 103: s103, 104: s104 };
export const draw = (n, t, x) => F[n](t, x);
