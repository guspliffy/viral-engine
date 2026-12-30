// The Pied Piper (new film): pictures 15 to 20. Opus 5.6, 30 Dec 2026. Feet can't run on air. The feet that carry her can.
import * as PP from "./legend-pp-look.mjs";
import * as S from "./legend-pp-set.mjs";
import * as A from "./legend-pp-acts.mjs";
import * as H from "./folklore/cast/pp-him.mjs";
import * as PF from "./folklore/cast/pp-feet.mjs";
const { M, R, INK, lerp, clamp, mix, brush, ln, ss, B, L2, glow, shade, cam, rect, TAU, hit, shake, oval, poly, gradV, hash } = PP, { person, head, armTo, cloth, carry } = A;
export const HAS = [15, 16, 17, 18, 19, 20];
export const draw = (n, t, x) => ({ 15: (t, x) => (x.framing === "B" ? s15b(t, x) : s15a(t, x)), 16: s16, 17: s17, 18: (t, x) => (x.framing === "B" ? s18b(t, x) : s18a(t, x)), 19: (t, x) => (x.framing === "B" ? cam(s19(t, x), [560, 800], 1.45 + .07 * x.fu) : s19(t, x)), 20: s20 })[n](t, x);
const STEP = B * 2, walk = (t) => Math.abs(Math.sin(t * TAU / STEP / 2)), side = (t) => Math.sin(t * TAU / STEP / 2);   // her soft, even step: one per second, in his beat
// the front room at night: the door is where he waits
function hall(t, P, o = {}) {
  const zb = 3.6, q = (a, b) => P(a, b, zb), dx = o.doorX ?? -.9, H = 2.75; let s = S.plaster([q(-3, 0), q(3, 0), q(3, 4.4), q(-3, 4.4)], { seed: 31, n: 12, cracks: 5 }) + S.floorOf(P, { x0: -2.6, x1: 2.6, z0: .8, z1: zb, n: 13, seed: 15 }) + S.beam(q(-3, H), q(3, H), 80, { seed: 32 }) + S.beam(q(-3, .04), q(3, .04), 26, { seed: 38 }) + S.beam(q(dx + 1.02, 0), q(dx + 1.02, H), 60, { seed: 33 }) + S.beam(q(2.0, 0), q(2.0, H), 60, { seed: 34 });
  const a = q(dx - .52, 2.2), b = q(dx + .52, 0), w = b[0] - a[0]; s += rect(a[0] - 28, a[1] - 28, w + 56, b[1] - a[1] + 28, R.beamS, ` stroke="${INK}" stroke-width="7"`) + rect(a[0], a[1], w, b[1] - a[1], "#5fb0b8") + [0, 1, 2, 3].map((i) => S.beam([a[0] + w * (i + .5) / 4, a[1] + 6], [a[0] + w * (i + .5) / 4, b[1] - 10], w / 4 - 7, { seed: 35 + i, grain: 5 })).join("") + [.2, .8].map((v) => S.beam([a[0], lerp(a[1], b[1], v)], [b[0], lerp(a[1], b[1], v)], 34, { seed: 41 + v })).join("") + oval(b[0] - 34, lerp(a[1], b[1], .52), 17, 17, INK) + oval(b[0] - 34, lerp(a[1], b[1], .52), 12, 12, M.iron) + glow((a[0] + b[0]) / 2, b[1], w * 1.1, "#7fd0d8", .6, .35);
  return s + (o.more ?? "");
}
const lampOn = (t, x, y) => S.lantern(x, y, 150, t) + glow(x, y + 60, 900, "#ffb450", .42 + .03 * Math.sin(t * 9));
function s15a(t, x) {
  const u = clamp(x.fu), P = S.view({ cx: 600, hy: 760, s: 1080, eye: 1.6 }), run = ss(clamp(u * 1.12)), j = shake(t, 4), k = 196, lx = lerp(900, 372, run), ly = 960 - 22 * Math.abs(Math.sin(t * 13)), late = ss((u - .25) / .75), mx = lerp(1420, 806, late), z = lerp(1.0, 1.1, u);
  let s = hall(t, P, { doorX: -1.1 }) + S.candle(985, 900, 120, t) + S.beam([900, 912], [1140, 912], 30, { seed: 44 }) + glow(985, 800, 760, "#ffb450", .45 + .03 * Math.sin(t * 9));
  const M0 = person({ who: "ma", x: mx, y: 760 - 40 * Math.sin(Math.PI * late), k: 206, yaw: -58, headYaw: -62, bow: 30, pitch: -6, t, pose: "walk", step: .2 + 2.2 * late, stride: 1.25, expr: "panic", look: [-1, .3], plaitSide: [1], plaitLen: 1.2, hands: { L: { at: [mx - 236, 1040], z: 1.2, pose: "spread", aim: [-1, .1, .2], palm: "down" }, R: { at: [mx - 190, 1130], z: 1.0, pose: "spread", aim: [-1, .25, .2], palm: "down" } } });
  const L = person({ who: "le", x: lx + 96, y: ly, k, yaw: -46, headYaw: 40, lean: 26, bow: -8, t, expr: "gasp", look: [.8, -.1], roll: 14, tear: .4, feet: { mode: "none" }, hands: { L: { at: [lx + 262, ly + 170], z: 1.1, pose: "spread", aim: [1, -.3, .2], palm: "down" }, R: { at: [lx + 300, ly + 262], z: 1.2, pose: "spread", aim: [1, 0, .2], palm: "down" } } });
  // dust and scratches where the heels hammer
  const dust = Array.from({ length: 9 }, (_, i) => { const v = (t * 2.2 + i / 9) % 1; return oval(lx - 40 + 260 * v + 40 * hash(i), 1800 - 90 * v * hash(i * 3) - 10, 14 + 40 * v, 9 + 24 * v, "#d8b48c", .4 * (1 - v)); }).join("");
  // both legs run ahead of her, to the door: two whole feet, never one behind the other
  const run2 = [0, 1].map((i) => { const a = t * TAU * 2.6 + i * Math.PI, c = Math.cos(a), sn = Math.max(0, Math.sin(a)), ax = lx - 120 + 118 * c + i * 20, ay = 1716 - 120 * sn - i * 8; return PF.foot({ x: ax, y: ay, k: 176, toe: [-.9, .28 + .5 * sn - .2 * c, .4], sole: [.1 - .4 * sn, .85, -.3], side: i ? 1 : -1, child: true, dust: .8, curl: .3 * sn, knee: [lx - 96 + 34 * c + i * 16, 1510], kneeR: .2 }).svg; }).join("");
  s += M0.front + M0.hands + run2 + oval(lx - 110, 1806, 170, 26, "#140604", .5) + dust + L.svg + dust.slice(0, 0);
  return cam(s, [540, 1080], z, j[0] - 30 * run + 20, j[1]) + shade(.45, [540, 1060, 560, 1280], "#140604");
}
function s15b(t, x) {
  const up = PP.spring(x.fs, .05, .4, .1), P = S.view({ cx: 420, hy: 820, s: 1500, eye: 1.55 }), z = lerp(1.06, 1.0, ss(x.fu)), y = lerp(840, 612, Math.min(up, 1.05)), jl = 7 * Math.sin(t * TAU * 3);
  const c = carry({ x: 372 + jl * .4, y, k: 288, t, ma: { yaw: 26, headYaw: 34, pitch: -4, roll: 3, expr: { from: "panic", to: "laughs", u: ss((x.fs - .35) / .4) }, look: [.75, .25], talk: 0, feet: { mode: "none" } }, lena: { dx: 1.12, dy: 1.0, yaw: -14, roll: 5, pitch: 8, expr: x.fs < 1.2 ? "gasp" : "worry", look: [-.1, 1], kick: 1, arm: "neck", low: .45 } });
  return cam(hall(t, P, { doorX: -1.35 }) + lampOn(t, 930, 300) + c.svg, [540, 1010], z, jl, 0) + shade(.4, [540, 1000, 580, 1300], "#140604");
}
function s16(t, x) {
  const c = x.cue, stl = ss((t - c.still16[0]) / (c.still16[1] - c.still16[0])), joy = ss((t - c.joy16) / .35), P = S.view({ cx: 300, hy: 820, s: 1700, eye: 1.55 }), z = lerp(1.16, 1.0, ss((t - c.joy16 + .4) / .7)), yb = 9 * walk(t) * ss(x.s / 2), kk = 1 - stl;
  const q = carry({ x: 270, y: 610 - yb, k: 300, t: t, ma: { yaw: 30, headYaw: 40, pitch: 6, roll: 4, expr: { from: "relieved", to: "bliss", u: joy }, look: [.8, .5], feet: { mode: "none" } }, lena: { dx: 1.26, dy: 1.06, yaw: lerp(-6, -40, joy), pitch: lerp(20, -3, joy), roll: lerp(3, -5, joy), expr: { from: "hush", to: "laugh", u: joy }, look: [lerp(-.1, -.8, joy), lerp(1, -.1, joy)], talk: x.talk("L17", t), kick: kk * .9, swing: .05, arm: "neck", low: .62 } });
  return cam(hall(t, P, { doorX: -1.35 }) + lampOn(t, 980, 250) + q.svg, [560, lerp(1260, 1000, ss((t - c.joy16 + .4) / .7)) - (z - 1) * 0], z) + shade(.4, [560, 1000, 580, 1300], "#140604");
}
function s17(t, x) {
  const y = -16 * walk(t), sx = 6 * side(t), z = lerp(1.0, 1.06, x.fu), say = x.talk("L18", t), out = ss(x.s / x.d);
  // behind her the warm wall slides away, a door post passes: she is already walking
  let s = rect(-100, -100, 1300, 2200, R.wall) + S.plaster([[-600 + 900 * out, -200], [1500 + 900 * out, -200], [1500 + 900 * out, 2100], [-600 + 900 * out, 2100]], { seed: 71, n: 14, cracks: 3, k: 2 }) + S.beam([-340 + 760 * out, -60], [-340 + 760 * out, 2000], 190, { seed: 72 }) + rect(-1500 + 760 * out, -100, 1068, 2200, "#1d4a56") + S.beam([-520 + 760 * out, -60], [-520 + 760 * out, 2000], 60, { seed: 73 }) + rect(-100, -100, 1300, 2200, "#2a0e06", ` opacity=".38"`) + glow(900, 500, 900, "#ffb450", .5);
  const L = head({ who: "le", x: 800 + sx, y: 1034 + y, k: 400, yaw: -52, pitch: 6, roll: -20, expr: "bliss", look: [0, .5], blink: 1, t, plaitLen: .9 }), H = head({ who: "ma", x: 420 + sx, y: 832 + y, k: 470, yaw: 30, pitch: 8, roll: 8, expr: "love", look: [.7, .6], blink: 0, talk: say, tear: .85, t, plaitSide: [-1], plaitLen: 1 });
  s += H.back + L.back + cloth([[330 + sx, 940 + y], [510 + sx, 960 + y], [500, 1240 + y], [290, 1240 + y]], "skMa", 7, [[[480, 1000 + y], [470, 1100 + y], [470, 1220 + y], 34]]) + cloth([[600, 1330 + y], [760, 1250 + y], [930, 1260 + y], [1080, 1360 + y], [1190, 2050], [520, 2050]], "cream", 7, [[[700, 1300 + y], [680, 1500], [670, 1990], 34], [[930, 1290 + y], [990, 1500], [1010, 1990], 38]], [4, 5]) + cloth([[-160, 1480 + y], [60, 1270 + y], [250, 1180 + y], [420, 1150 + y], [590, 1190 + y], [700, 1330 + y], [740, 1600], [760, 2050], [-200, 2050]], "moss", 8, [[[200, 1220 + y], [120, 1500], [100, 1990], 44], [[400, 1190 + y], [390, 1500], [400, 1990], 50], [[580, 1230 + y], [640, 1500], [650, 1990], 40], [[300, 1210 + y], [260, 1500], [270, 1990], 24, 1]], [7, 8]) + A.heart(190, 1560 + y, 62, 4, -8);
  const a = armTo({ who: "le", a: [880, 1400 + y], b: [330, 1390 + y], k: 400, round: true, elbow: [660, 1560 + y], sleeve: 1, hand: { ang: 188, pose: "cover", view: "back", side: -1 } });
  s += L.front + H.front + a.svg;
  return cam(s, [530, 1010], z) + shade(.42, [520, 960, 540, 1250], "#1c0a04");
}
// ---------- the street
const stand = PF.stand, NIGHT = "#1b5058";
function street(t, o = {}) {
  const P = o.P ?? S.view({ cx: 540, hy: o.hy ?? 880, s: 900, eye: 1.7 }), u = o.go ?? 0; let s = gradV(-400, 1100, [[0, "#071c26"], [.7, "#174650"], [1, "#2c6a70"]]) + rect(-400, (o.hy ?? 880) + 20, 1880, 1600, "#173a42") + (o.hill ? S.hillOf(...o.hill) : "") + S.cobbles(P, { z0: .9, far: 10, x0: -5, x1: 5, move: u });
  return s;
}
const nb = (who, X, Y, k, yaw, t, ph, o = {}) => person({ who, x: X + 6 * side(t + ph), y: Y - .1 * k * walk(t + ph), k, yaw, t, expr: "sleepwalk", pose: "stand", roll: 4 * side(t + ph), feet: { mode: "dance", wild: .8, t: t + ph, yaw }, hands: { L: { p: [-.62, 2.0], z: .2, pose: "relax", aim: [-.1, 1, .1] }, R: { p: [.62, 2.0], z: .2, pose: "relax", aim: [.1, 1, .1] } }, lamp: { to: NIGHT, a: o.fog ?? .3 }, ...o.p });
function s18a(t, x) {
  const y = -18 * walk(t), sx = 7 * side(t), z = lerp(1.0, 1.08, ss(x.fu)), op = ss((t - x.cue.open18) / .3), again = ss((t - x.cue.open18 - .5) / .4), bk = t > x.cue.open18 + .35 && t < x.cue.open18 + .5 ? 1 : 0, g = x.fu * .8;
  let s = street(t, { hy: 900, go: g }) + S.house(110 - 60 * g, 1060, 105 * (1 + .1 * g), { seed: 21, lean: .3 }) + S.house(1010 + 60 * g, 1060, 105 * (1 + .1 * g), { seed: 22, lean: -.3 }) + S.fogBand(1000, 380, NIGHT, .85, t, 3);
  s += nb("n3", 120, 1130, 74, 32, t, .1, { fog: .6 }).svg + nb("nw", 992, 1110, 78, -32, t, .1, { fog: .6 }).svg + S.fogBand(1500, 460, NIGHT, .9, t, 5);
  const H = head({ who: "ma", x: 330 + sx, y: 800 + y, k: 470, yaw: 124, pitch: 6, roll: 5, expr: "bliss", blink: 0, t, plaitSide: [-1], plaitLen: 1.25 }), L = head({ who: "le", x: 742 + sx * .8, y: 940 + y, k: 408, yaw: lerp(-26, -3, op), pitch: lerp(8, 0, op), roll: lerp(-12, -3, op), expr: { from: "laugh", to: "horror", u: ss((t - x.cue.open18 - .2) / .5) }, look: [lerp(-.3, .05, op), lerp(.3, .05, again)], blink: bk, t, tear: .3 });
  { const q = L.at.neckTop, W = (w, c, dx = 0) => brush([[q[0] + dx, q[1] - 46], [752 + sx * .8 + dx, 1190 + y], [752 + dx, 1290 + y]], [w, w, w + 16], c); s += L.back + W(118, INK) + W(104, M.skLe) + W(48, M.skLeS, -20); }
  s += cloth([[250 + sx, 960 + y], [440 + sx, 950 + y], [450, 1220 + y], [210, 1230 + y]], "skMa", 7, [[[270, 1000 + y], [262, 1100 + y], [250, 1210 + y], 34]]) + cloth([[560, 1290 + y], [660, 1180 + y], [860, 1180 + y], [990, 1320 + y], [1060, 1560 + y], [1090, 2050], [560, 2050]], "cream", 7, [[[720, 1250 + y], [740, 1500], [720, 1990], 30], [[860, 1250 + y], [930, 1480], [950, 1990], 34]], [5, 6]) + cloth([[-220, 1560 + y], [-60, 1330 + y], [130, 1190 + y], [320, 1120 + y], [520, 1190 + y], [650, 1330 + y], [716, 1560 + y], [760, 1800 + y], [800, 2080], [-240, 2060]], "moss", 8, [[[60, 1300 + y], [-20, 1600], [0, 1990], 46], [[260, 1240 + y], [240, 1560], [300, 1990], 50], [[500, 1270 + y], [560, 1500], [600, 1820], 44], [[380, 1230 + y], [400, 1500], [450, 1980], 24, 1]], [0, 7, 8, 9]) + A.heart(480, 1690 + y, 66, 5, 8);
  s += L.front + H.back + H.front;
  const a1 = armTo({ who: "le", a: [900, 1420 + y], b: [470, 1420 + y], k: 408, round: true, elbow: [760, 1600 + y], sleeve: 1, patch: true, hand: { ang: 186, pose: op > .5 ? "grip" : "cover", view: "back", side: -1 } }); s += a1.svg;
  return cam(s, [540, 1010], z) + shade(.42, [560, 960, 560, 1250], "#021218") + glow(740, 930, 460, "#bfe8e4", .12);
}
function s18b(t, x) {
  const u = x.fu, n = (t - x.f0) / STEP * 2, st = Math.floor(n) + ss(clamp((n - Math.floor(n)) * 1.5)), far = 1 + st * .34, y = 22 * walk(t), sx = 14 * side(t), k = 250 / far, hy = 900, gy = hy + 520 / far, P = S.view({ cx: 540, hy, s: 900, eye: 1.7 });
  let s = gradV(-400, 1100, [[0, "#071c26"], [.7, "#174650"], [1, "#2c6a70"]]) + rect(-400, hy + 16, 1880, 1600, "#173a42") + S.cobbles(P, { z0: .9, far: 10, x0: -5, x1: 5, move: -st * .6 });
  // neighbours' houses slide past on both sides; ours stands at the end with its door open
  const rows = [3.2, 2.3, 1.6, 1.05, .62].map((d, i) => { const f = d * far / 1.0; return [f, i]; }).filter(([f]) => f > .5 && f < 9);
  s += S.fogBand(hy + 30, 160, NIGHT, .7, t, 2) + S.house(540, gy, k, { lit: [0, 1], open: true, inside: "#ffd98c", doorU: .5, seed: 11, w: 3 }) + glow(540, gy - k * .5, k * 2.1, "#ffcf7a", .6) + poly([[540 - k * .3, gy], [540 + k * .3, gy], [540 + k * .75, gy + k * 1.1], [540 - k * .75, gy + k * 1.1]], "#ffd98c", 0).replace("<path", `<path opacity=".34"`);
  for (const [f, i] of [...rows].sort((a, b) => b[0] - a[0])) { const kk = 430 / f, g2 = hy + 900 / f; s += S.house(540 - 1500 / f, g2, kk, { seed: 40 + i, lean: .3, w: 3.4 }) + S.house(540 + 1500 / f, g2, kk, { seed: 50 + i, lean: -.3, w: 3.4 }) + S.fogBand(g2, 120, NIGHT, .3, t, i + 5); }
  s = cam(s, [540 + sx, 960 + y], 1.04 + .0 * u);
  // Mama's shoulder and plait at the lower edge: we look over it
  const sh = cloth([[430, 2060], [520, 1800 - y], [660, 1690 - y], [830, 1640 - y], [1000, 1640 - y], [1180, 1700 - y], [1240, 2060]], "moss", 9, [[[700, 1720 - y], [650, 1860], [640, 2040], 40], [[880, 1680 - y], [870, 1850], [860, 2040], 46], [[1010, 1680 - y], [1040, 1850], [1040, 2040], 40]], [0, 6]), ph = cloth([[20, 2060], [70, 1880 - y], [180, 1810 - y], [330, 1800 - y], [440, 1870 - y], [560, 1840 - y], [640, 1880 - y], [560, 1960 - y], [460, 2060]], "cream", 9, [[[200, 1850 - y], [170, 1950], [160, 2050], 30], [[400, 1880 - y], [380, 1960], [360, 2050], 28]], [0, 8]);
  const h = PP.oval; void h; s += sh + ph + A.bodyHand({ x: 600, y: 1880 - y, k: 420, ang: -14, len: .47, pose: "grip", child: true, skin: A.skinOf("le"), side: 1, view: "back" }).under + A.bodyHand({ x: 600, y: 1880 - y, k: 420, ang: -14, len: .47, pose: "grip", child: true, skin: A.skinOf("le"), side: 1, view: "back" }).over;
  return s + shade(.45, [540, 1000, 520, 1280], "#021218");
}
// HIM, bent over everything
// all of him, as in the painting k22-last, mirrored: his head hangs over Lena (right), the long bent throat runs up to the left into the coat, one hand plays its holes
export function him(t, o = {}) {
  const f = o.fog, sw = 8 * Math.sin(t * TAU / B / 2), hx = 790 + (o.hx ?? 0) + sw, hy = 610 + (o.hy ?? 0), k = o.k ?? 250, FG = (c) => (f ? mix(c, f[0], f[1]) : c), lap = (L) => L.map(([x, y, r, c, z, d = .02]) => H.shirt(x, y, z, { rot: r + 2 * Math.sin(t * 1.4 + x), c, sy: .84, tw: .12, dk: d, fog: f })).join("");
  const pr = [0, 1, 2, 3].map((i) => (o.play ? Math.max(0, Math.sin(t * TAU / B * .5 + i * 1.9)) * o.play : 0)), hand = { x: 452 + sw * .4, y: 640, k: 212, ang: -64, bend: .5, side: -1, spread: 1.25 }, T = H.tips(hand);
  // the throat comes up out of the dark, breaks once and runs over his own fingertips to the head
  void T; const N = [[268, 424], [366, 388], [470, 378], [564, 394], [652, 462], [hx - 62, hy + 4]], th = H.broken([[372, 760], [352, 670], [312, 560]], N, 128, { play: o.play ?? 0, t, side: 0, fog: f, dn: 1, at: [.62, 1.22, 1.85, 2.5, 3.12, 3.7].map((v) => v / 5) }) + `<ellipse cx="372" cy="770" rx="170" ry="104" fill="${FG("#0a0f15")}"/>`;
  const a1 = H.arm([[120, 600], [70, 800], [150, 960], [330, 860], [hand.x, hand.y]], 215, { ...hand, press: pr }, { sleeve: .6, fog: f, shade: f ? 0 : .34, joint: .82, hang: .75, wide: 1.05 }), a2 = H.arm([[880, 640], [985, 830], [1010, 1010], [960, 1180]], 215, { k: 190, ang: 118, bend: .3, side: 1, spread: 1.15, view: "palm" }, { sleeve: .56, fog: f, shade: f ? 0 : .14, joint: .82, dn: -1, wide: 1.05 });
  // the opening he bends out of: black inside, shirts all round it
  const open = `<ellipse cx="400" cy="590" rx="215" ry="250" fill="${FG("#0a0f15")}"/>`;
  const body = H.coat({ x: 500 + sw * .5, y: 1420, w: 1000, h: 1300, t, fog: f, seed: 3, dk: .1, shade: (e) => .5 * ss((.35 - e) / 1.3), mid: a1.under + a2.svg + open, skip: (X, Y) => X > 215 && X < 640 && Y > 300 && Y < 760 });
  const over = lap([[96, 520, 20, 5, 290, .62], [196, 700, 8, 3, 270, .66], [640, 640, -10, 2, 290, .3], [900, 560, -24, 1, 300, .16]]);
  return (o.feet === false ? "" : H.small({ x: 500 + sw * .5, y: 1585, w: 900, k: 150, t: o.tf ?? t, fog: f })) + body + th + over + a1.fore + hd(H, hx, hy, k, t, o) + (f ? "" : glow(500, 1470, 760, "#2f7480", .6, .2));
}
const hd = (H, hx, hy, k, t, o) => H.phead({ x: hx, y: hy, k, dir: 1, roll: 16 + (o.roll ?? 0), look: o.look ?? [-.2, .7], jaw: o.jaw ?? .85, puff: o.puff ?? 0, t, fog: o.fog, pipe: { drop: 38, len: .8 }, dark: o.dark ?? 1 }).svg;
function s19(t, x) {
  const c = x.cue, f = ss((t - c.face19) / .35), y = -16 * walk(t), sx = 6 * side(t), z = lerp(1.0, 1.08, ss(x.s / x.d)), g = x.s * .24, k = 268;
  let s = street(t, { hy: 860, go: g }) + S.fogBand(880, 300, NIGHT, .9, t, 1) + `<g transform="translate(80 -105) scale(.86)">` + him(t, { fog: [NIGHT, .66], play: .6 }) + "</g>" + S.fogBand(1010, 420, NIGHT, .92, t, 3);
  const pass = (who, sd, ph) => { const v = ((x.s * .21 + ph) % 1), d = lerp(3.4, 1.0, v), kk = 200 / d, X = 540 + sd * 640 / d, gy = 860 + 1130 / d; return [d, nb(who, X, gy - 4.5 * kk, kk, -sd * 32, t, 0, { fog: lerp(.72, .22, v) }).svg]; };
  const PS = [["n3", -1, .1], ["nw", 1, .3], ["n4", -1, .62], ["nm", 1, .84]].map((q) => pass(...q)).sort((a, b) => b[0] - a[0]); s += PS.filter((q) => q[0] > 1.5).map((q) => q[1]).join("") + S.fogBand(1330, 260, NIGHT, .5, t, 8) + PS.filter((q) => q[0] <= 1.5).map((q) => q[1]).join("");
  const say = x.talk("L20", t), ma = x.talk("L21", t), sm = ss((t - x.at("L21") + .3) / .5), q = carry({ x: 380 + sx, y: 760 + y, k, t, ma: { yaw: 30, headYaw: lerp(20, 48, f), pitch: 5, roll: 3, expr: { from: "bliss", to: "love", u: sm }, look: [.8, .3], talk: ma, feet: { mode: "none" } }, lena: { dx: 1.3, dy: 1.02, yaw: -50, pitch: -2, roll: 2, expr: "begs", look: [-.9, -.3], talk: say, tear: .8, arm: f > .4 ? "face" : "neck", low: .2, kick: 0 } });
  s += q.svg + S.fogBand(1830, 260, NIGHT, .85, t, 12);
  return cam(s, [540, 1000], z) + shade(.42, [540, 940, 560, 1250], "#021218") + glow(560, 860, 520, "#bfe8e4", .12);
}
// a wet, muddy hem: soft, uneven, darkest at the edge. H = points along the hem, h = how high the mud has climbed
function mud(H, h, seed = 1) {
  const n = 30, at = (u) => { const q = u * (H.length - 1), i = Math.min(H.length - 2, Math.floor(q)), f = q - i, e = f * f * (3 - 2 * f); return [lerp(H[i][0], H[i + 1][0], f), lerp(H[i][1], H[i + 1][1], e)]; };
  return [[1, .26], [.68, .34], [.36, .5]].map(([a, op], l) => { const up = [], dn = []; for (let i = 0; i <= n; i++) { const u = .012 + .976 * i / n, p = at(u), v = h * a * (.5 + .34 * Math.sin(u * 17 + seed + l) * Math.sin(u * 7.3 + seed * 2) + .42 * hash(i * 3.7 + seed) ** 2), ed = Math.min(1, 6 * u * (1 - u) + .25); up.push([p[0] + (.5 - u) * v * .55, p[1] - 3 - v * ed]); dn.push([p[0], p[1] - 3]); } return `<path d="${PP.curve([...up, ...dn.reverse()], [0, n, n + 1, 2 * n + 1])}" fill="#4f3f2e" opacity="${op}"/>`; }).join("");
}
function s20(t, x) {
  const c = x.cue, lk = ss((t - x.t0 - .5) / 2.0), sk = ss((t - c.sink20) / 1.5), say = x.talk("L22", t), y = -9 * walk(t), sx = 5 * side(t), k = 148, G = 1640, X = 560;
  let s = street(t, { hy: 940, go: 0, hill: [960, 960, 560, 420, 1, { crack: .16, ink: 4 }] }) + S.house(20, 1130, 96, { seed: 21, lean: .3, lit: [1] }) + S.house(1090, 1130, 84, { seed: 22, lean: -.3 }) + S.fogBand(1090, 320, NIGHT, .85, t, 3);
  s += `<g transform="translate(-18 -230) scale(1.0)">` + him(t, { play: 1, hy: 20 * lk, look: [.6, 1], tf: t - (x.t1 - .12) + 1.5 * B }) + "</g>" + glow(540, 1740, 700, "#ffac3c", .62, .42);
  // HER FEET, his beat: one stands, the other flies; heel, ball, five toes, both always whole in the picture
  const pose = { L: [stand(-16, { tilt: 30 }), { toe: [-.5, .5, .62], sole: [.1, .7, -.6] }], R: [stand(20, { tilt: 30 }), { toe: [.8, -.42, .36], sole: [.42, .62, .66] }] }, FX = X + sx - 30, foot2 = (n, u, x0, y0, x1, y1, sd) => { const e = u, mixV = (a, b) => a.map((v, i) => lerp(v, b[i], e)), [a, b] = pose[n]; return PF.foot({ x: lerp(x0, x1, e), y: lerp(y0, y1, e), k: 236, toe: mixV(a.toe, b.toe), sole: mixV(a.sole, b.sole), side: sd, pin: "ankle", dust: .8, curl: .25 * (1 - e) - .3 * e, light: [-.3, -.9], knee: [FX + (n === "L" ? -58 : 66), 1420], kneeR: .17, spread: .3 * e }); };
  const ph = ((x.t1 - .12 - t) / (2 * B) % 1 + 1) % 1, fly = (p) => { const a = Math.max(0, Math.cos(p * TAU)); return a ** .7; }, uR = fly(ph), uL = fly(ph + .5), FL = foot2("L", uL, FX - 74, G + 6, FX - 84, G - 60, 1), FR = foot2("R", uR, FX + 84, G + 2, FX + 62, G - 44, -1), ft = { svg: (uL > uR ? FL.svg + FR.svg : FR.svg + FL.svg) };
  let splash = ""; { const land = ((ph * 2 + .5) % 1 + 1) % 1, on = Math.min(1, land * 1.6), left = ((ph + .25) % 1) < .5; void left; for (const sd of [-1, 1]) { const fx = sd < 0 ? FX - 118 : FX + 138, a = sd < 0 ? 1 - uL : 1 - uR; if (a < .4) continue; for (let i = 0; i < 7; i++) { const g = (-160 + 140 * i / 6) * Math.PI / 180, r0 = 62 + 60 * on + 26 * hash(i * 3 + sd), x1 = fx + Math.cos(g) * r0 * 1.25, y1 = G + 128 + Math.sin(g) * r0 * .8, al = (a - .4) / .6 * (1 - on * .55); splash += `<g opacity="${al.toFixed(2)}">` + brush([[x1, y1], [x1 - Math.cos(g) * 11, y1 - Math.sin(g) * 9], [x1 - Math.cos(g) * 26, y1 - Math.sin(g) * 20]], [8, 6, 1], "#cfe9ea") + "</g>"; } } }
  s += glow(X - 20, G + 118, 330, "#04080c", .8, .2) + glow(560, 1180, 620, "#06222a", .75, 1.1);
  const w = 24 * Math.sin(t * TAU / B / 2), W0 = X + sx - 40, Yw = 800 + y + 2.34 * k, hem = 1512 + y, over = splash + ft.svg + cloth([[W0 - 82, Yw], [W0 + 76, Yw], [W0 + 140, Yw + 130], [W0 + 236 + w, hem - 14], [W0 + 150 + w, hem + 26], [W0 + 50 + w * .6, hem + 2], [W0 - 70 + w, hem + 30], [W0 - 196 + w, hem - 8], [W0 - 120, Yw + 130]], "lin", 5, [[[W0 - 40, Yw + 10], [W0 - 80, Yw + 150], [W0 - 130 + w, hem], 26], [[W0, Yw + 10], [W0 - 10, Yw + 150], [W0 - 20 + w, hem + 10], 22], [[W0 + 34, Yw + 10], [W0 + 60, Yw + 150], [W0 + 90 + w, hem], 26], [[W0 + 56, Yw + 10], [W0 + 120, Yw + 150], [W0 + 180 + w, hem], 20], [[W0 - 20, Yw + 10], [W0 - 44, Yw + 150], [W0 - 74 + w, hem + 10], 13, 1], [[W0 + 20, Yw + 10], [W0 + 30, Yw + 150], [W0 + 44 + w, hem], 12, 1]], [0, 1, 3, 7]) + brush([[W0 - 78, Yw + 1], [W0, Yw + 1], [W0 + 72, Yw + 1]], [9, 9, 9], M.lin) + [-1.6, -1, -.5, .1, .6, 1.2, 1.7].map((u) => A.tap3([[W0 + 40 * u, Yw - 2], [W0 + 62 * u, Yw + 150], [W0 + 106 * u + 14 + w, hem - 16]], 5, mix(M.linS, INK, .45), .8)).join("") + mud([[W0 - 196 + w, hem - 8], [W0 - 70 + w, hem + 30], [W0 + 50 + w * .6, hem + 2], [W0 + 150 + w, hem + 26], [W0 + 236 + w, hem - 14]], 92, 5);
  const q = carry({ x: X + sx - 40, y: 800 + y, k, t, over, clipY: 1490 + y, ma: { yaw: 14, headYaw: 34, pitch: 14, roll: 6, expr: "love", look: [.7, .8], mud: .9, feet: { mode: "none" } }, lena: { dx: 1.02, dy: 1.0, hx: lerp(0, .3, lk), hy: .16 * lk, yaw: lerp(-46, 10, lk), pitch: lerp(0, 34, lk), roll: lerp(-2, 16, lk), expr: { from: "begs", to: "horror", u: ss((t - c.look20 + 1.4) / .8) }, look: [lerp(-.7, .1, lk), lerp(-.2, 1, lk)], talk: say, tear: .5, arm: "neck", low: .5 } });
  s += "";
  s += q.svg;
  // drops that fly up from the stones
  const z = lerp(lerp(1.0, 1.06, lk), 1.86, sk), cy = lerp(960, 1420, sk);
  return cam(s, [lerp(540, X, sk), cy], z) + shade(lerp(.32, .42, sk), [540, 980, 600, 1280], "#021218");
}
void mix; void ln; void brush; void L2; void hit;
