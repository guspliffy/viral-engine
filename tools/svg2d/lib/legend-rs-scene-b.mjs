// Rumpelstiltskin, scenes 12 to 20: a year later, the nursery, the first night. Opus 5.6, 31 Dec 2026.
import { INK, R1, R2, mix, lerp, clamp, hash, ss, T, sp, pl, fill, line, clip, br, shp, limb, soft, five, glow, shade } from "./legend-rs-ink.mjs";
import * as P from "./legend-rs-people.mjs"; import * as M from "./legend-rs-man.mjs"; import * as S from "./legend-rs-set.mjs"; import { mv, bg, dark, tint, drops, pulse, go, thru, blinkAt, hug } from "./legend-rs-stage.mjs";
export const HAS = [12, 13, 14, 15, 16, 17, 18, 19, 20];
const sv = (q) => q.svg ?? q.ink + q.body, rope = (Q, W, seed) => sv(M.straw(Q, W, { seed }));
const nur = (t, c, o = {}, b) => bg(S.nursery({ t, bed: false, chests: false, ...o }), c, b ? { blur: b } : {});
// the baby in a cradle: (x, y) = the middle of the rim, s = the cradle's size
const lying = (x, y, s, o) => P.baby({ x: x - 98 * s, y: y - 34 * s, k: 86 * s, ang: 6, blanket: "white", len: 2.3, feet: false, ...o, head: { expr: "joyB", yaw: 14, roll: -34, ...o.head } });
function s12(t, x) {
  // she laughs over the cradle; the baby holds a finger that comes in from the right and is much too long
  const u = x.framing === "A" ? 0 : 1, tn = u ? go(t, x.cue.turn12 + .1, .4) : 0, C = [470, 1260, 1.75], tk = 6 * Math.sin(t * 6.5) * (1 - tn), rk = 1.6 * Math.sin(t * 2.4);
  const W = P.she({ x: 455, y: 590, k: 300, t, wear: "gown", dir: .15, lean: 0, head: { crown: true, yaw: lerp(-14, 40, tn), pitch: lerp(20, 12, tn), roll: lerp(-6, 3, tn), look: [lerp(-.3, .9, tn), lerp(.75, .55, tn)], expr: { from: "mama", to: "freeze", u: go(t, x.cue.turn12 + .45, .5) }, blink: blinkAt(x.s, .9) }, armL: { x: 250, y: 1190, pose: "rest" }, armR: { x: 470 + tk, y: 1190, pose: "point", ang: 40 + tk, hs: .9, bend: -1 } });
  const B = lying(...C, { t, k: 150, kick: 1, armR: [.95, .5], armL: [-.35, .85], head: { look: [.9, -.6], blink: blinkAt(x.s, 1.7) } }), H = B.at.handR, tip = [H[0] + 6, H[1] - 4], wx = [tip[0] + 236, tip[1] - 62], a = Math.atan2(tip[1] - wx[1], tip[0] - wx[0]) * 180 / Math.PI - 90;
  const F = rope([[1240, 900], [1010, 872 + 6 * Math.sin(t * 2)], [wx[0] + 60, wx[1] - 24], wx], [[0, 50], [.6, 40], [1, 27]], 4) + sv(M.wax(...wx, a, 1.5, { pose: "point", long: 2.15, flip: true })), hold = `<g>${clip(`M${R1(H[0] - 34)} ${R1(H[1] - 40)}h68v80h-68Z`, B.arms)}</g>`;
  const pic = nur(t, [820, 900, 1.1]) + dark(480, 860, 900, .35) + W.all + S.cradle(...C, "back", { rock: rk }) + B.svg + F + hold + S.cradle(...C, "front", { rock: rk });
  return u ? mv(x, [560, 1010, 1.22], [600, 1030, 1.42], pic, { u: ss(x.fu) }) : mv(x, [540, 960, 1.0], [530, 970, 1.05], pic, { u: ss(x.fu) });
}
function s13(t, x) {
  // his chin lies on the edge; one toe rocks the cradle
  const rk = 5 * Math.sin(t * 3.4), C = [400, 1370, 1.95], tk = x.talk("L11", t), sw = go(t, x.cue.word13 ?? x.at("L11") + 1, .4);
  const R = M.man({ x: 690 + 9 * Math.sin(t * 3.4), y: 930 + 10 * Math.sin(t * 3.4), k: 460, yaw: -28, pitch: 9, roll: -11 + 5 * Math.sin(t * 1.7), look: [lerp(-.8, -.15, sw), lerp(.75, .1, sw)], smile: .9, talk: tk, t, N: [850, 1210], mid: [960, 1360], H: [980, 1680], armL: null, armR: null });
  const hd = sv(M.wax(590, 1320 + 3 * Math.sin(t * 2.6), 52, 1.7, { pose: "flat", flip: true, wave: t })), ar = rope([[930, 1290], [840, 1450], [700, 1420], [590, 1320]], [[0, 52], [.5, 38], [1, 26]], 3);
  const B = lying(...C, { t, head: { expr: "joyB", look: [.9, -.7], blink: blinkAt(x.s, 1.3) } }), kn = [1000, 1580], an = [760 + rk * 7, 1770 + rk * 4], L = M.leg({ hip: [1010, 1700], knee: [1120, 1500], ankle: an, k: 440, dir: -1, foot: 18 + rk * 3, rag: 0 }); void kn;
  return mv(x, [540, 990, 1.0], [570, 970, 1.1], nur(t, [660, 900, 1.12]) + dark(560, 900, 950, .4) + S.cradle(...C, "back", { rock: rk }) + B.svg + R.faceBack + R.body + S.cradle(...C, "front", { rock: rk }) + ar + R.faceFront + hd + L.svg);
}
const tipped = (x, y, s, a, F, o) => `<g transform="translate(${R1(x)} ${R1(y)}) rotate(${R1(a)})">${S.chest(0, 0, s, { open: 1, full: F, ...o })}</g>`;
function s14(t, x) {
  // past two open, empty chests to the third: she tips it, the gold rolls to his feet
  const r = go(x.s, 0, .42), p = go(t, x.cue.pour14 - .22, .42), q = clamp((t - x.cue.pour14) / 1.2), tk = x.talk("L12", t), bob = 16 * Math.abs(Math.sin(x.s * 15)) * (1 - go(x.s, .36, .1)), px = lerp(60, 360, r);
  const W = P.she({ x: px, y: 700 + bob + 130 * p, k: 262, t, wear: "gown", dir: .45, lean: .1 * p, hem: 1 - r, head: { crown: true, yaw: 46, pitch: 8 * p, look: [.8, .5], expr: "begs2", talk: tk, blink: blinkAt(x.s, 1.25) }, armL: { x: lerp(px + 60, 476, p), y: lerp(1220, 1424, p), pose: "hold" }, armR: { x: lerp(px + 260, 626, p), y: lerp(1160, 1296, p), pose: "hold", bend: 1 } });
  const G = five("gold"), flow = Array.from({ length: 46 }, (_, i) => { const u = q * 1.5 - i / 60; if (u <= 0 || u > 1.2) return ""; const v = Math.min(1, u), a = 640 + 60 * hash(i) + (90 + 330 * hash(i * 3)) * v, b = 1420 + (320 + 60 * hash(i * 5)) * v ** 1.6, sp1 = Math.abs(Math.cos(t * 14 + i)); return `<ellipse cx="${R1(a)}" cy="${R1(b)}" rx="22" ry="${R1(8 + 13 * (v < 1 ? sp1 : .15))}" fill="${G[3 + i % 2]}" stroke="${INK}" stroke-width="5"/>`; }).join("");
  const legs = M.leg({ hip: [1150, 1180], knee: [980, 1330], ankle: [905, 1722], k: 300, dir: -1, foot: 0 }).svg + M.leg({ hip: [1190, 1220], knee: [1090, 1400], ankle: [1040, 1772], k: 300, dir: -1, foot: 0, seed: 14 }).svg;
  return mv(x, [500, 990, 1.0], [560, 1040, 1.1], bg(S.nursery({ t, bed: false, chests: false }), [1950, 930, 1.05]) + S.chest(150, 1330, 1.05, { open: 1, full: 0 }) + S.chest(880, 1300, 1.0, { open: 1, full: 0 }) + dark(520, 1000, 1100, .22) + W.back + S.coins(790, 1790, 620, 150 * q, 14, 1.5) + W.all + tipped(548 + 30 * p, 1610, 1.45, 50 * p, .9 - .5 * q) + W.armL + W.armR + flow + legs + (q > .75 ? S.coins(860, 1840, 520, 120 * q, 10, 1.6) : ""));
}
function s15(t, x) {
  // the gold is under his foot; he has his face in the baby's hair
  const sm = go(t, x.cue.smell15 - .25, .5), tk = x.talk("L13", t), u = go(x.s, 0, .7), C = [400, 1450, 2.0], br1 = 8 * Math.sin(t * 2.2) * sm, kk = go(x.s, .15, .5) * (1 - go(x.s, .7, .5));
  const B = lying(...C, { t, head: { expr: "curious", look: [.7, -.9], blink: blinkAt(x.s, 1.2) } }), hx = 226, hy = 1306;
  const R = M.man({ x: lerp(660, 452, sm), y: lerp(840, 1130, sm) + br1, k: 450, yaw: lerp(-6, -40, sm), pitch: lerp(6, 14, sm), roll: lerp(-6, -16, sm), look: [lerp(-.2, -.6, sm), lerp(.2, .7, sm)], lid: .78 * sm, smile: lerp(.7, .95, sm), talk: tk, t, N: [lerp(800, 760, sm), lerp(1140, 1230, sm)], mid: [910, 1280], H: [970, 1680], armL: null, armR: null }); void hx; void hy; void u;
  const W = P.she({ x: 150, y: 470, k: 170, t, wear: "gown", dir: .3, head: { crown: true, yaw: 38, look: [.7, .6], expr: "freeze", blink: blinkAt(x.s, 1.9) }, armL: { x: 130, y: 850, pose: "fist" }, armR: { x: 210, y: 840, pose: "fist" } });
  const L = M.leg({ hip: [1000, 1500], knee: [1010, 1500], ankle: [790 + 120 * kk, 1760 - 10 * kk], k: 420, dir: -1, foot: 4, rag: 0 });
  return mv(x, ...(x.framing === "B" ? [[430, 1240, 1.7], [420, 1270, 1.9]] : [[560, 960, 1.0], [530, 980, 1.08]]), nur(t, [1900, 900, 1.0]) + S.chest(520, 1230, .9, { open: 1 }) + dark(400, 900, 950, .4) + (x.framing === "B" ? "" : W.all) + S.cradle(...C, "back", {}) + B.svg + R.faceBack + R.body + S.cradle(...C, "front", {}) + rope([[840, 1230], [830, 1500], [700, 1500], [590, 1420]], [[0, 50], [.5, 38], [1, 26]], 3) + R.faceFront + sv(M.wax(590, 1420, 66, 1.6, { pose: "flat", flip: true })) + S.coins(700 + 120 * kk, 1850, 560, 120, 11, 1.7) + L.svg);
}
function s16(t, x) {
  const f = x.framing, tk = x.talk("L14", t);
  if (f === "A") { // he wipes the tear off, as the king did in 1
    const u = go(t, x.cue.wipe16 - .3, .45), d = go(t, x.cue.wipe16 + .15, .5), W = P.she({ x: 330, y: 700, k: 420, t, wear: "gown", dir: .3, head: { crown: true, yaw: 12, look: [.85, .15], expr: "cries", tear: lerp(.8, .35, d), blink: blinkAt(x.s, .75) }, armL: { x: 190, y: 1500, pose: "rest" }, armR: { x: 430, y: 1560, pose: "rest" } }), ck = [330 + .325 * 420, 700 + (.17 - .06 * d) * 420], F = M.face({ x: 836, y: 800, k: 410, yaw: -42, pitch: 6, roll: 9, look: [-.8, -.1], talk: tk, t }), c = M.coat([[930, 1060], [1000, 1260], [1010, 1800]], [[0, 140], [.25, 260], [1, 300]], { k: 420, t, open: { c: .2, to: .7 }, w: 8 }), w = [lerp(760, ck[0] + 150, u), lerp(1330, ck[1] + 92, u)], A = M.arm3({ sh: [850, 1180], x: w[0], y: w[1], k: 420, e1: [720, 1520], e2: [660, 1260], pose: "point", ang: 122, hs: 1.55, long: 1.25, ring: true, sleeve: .3, owner: "man.L" });
    return mv(x, [540, 960, 1.0], [500, 930, 1.09], nur(t, [900, 860, 1.2], {}, 4) + dark(540, 860, 950, .45) + W.all + F.back + c.svg + M.neck([930, 1080], F.at.neck, 420, { w: 7 }) + M.necklace([830, 1080], [1010, 1080], 420, .45) + F.front + A.svg); }
  if (f === "B") { // the wet finger
    const F = M.face({ x: 480, y: 800, k: 620, yaw: 14, pitch: 4, roll: -6, look: [.75, .25], talk: tk, smile: .8, t }), c = M.coat([[480, 1180], [480, 1400], [480, 1900]], [[0, 190], [.25, 370], [1, 420]], { k: 560, t, open: { c: 0, to: .8 }, w: 9 }), hx = 880, hy = 1180, A = M.arm3({ sh: [760, 1400], x: hx, y: hy, k: 560, e1: [1010, 1640], e2: [950, 1440], pose: "point", ang: 170, hs: 2.4, ring: true, sleeve: .2, owner: "man.R" }), tip = [hx - 45, hy - 292]; void tip;
    return mv(x, [540, 950, 1.0], [560, 940, 1.07], nur(t, [900, 860, 1.4], {}, 6) + dark(540, 860, 950, .5) + F.back + c.svg + M.neck([480, 1210], F.at.neck, 560, { w: 8 }) + M.necklace([330, 1190], [630, 1190], 560, .42) + F.front + A.svg + drops([[772, 968], [764, 1010 + 40 * x.fu]], 1.5) + glow(772, 968, 60, "#dff2ff", .5)); }
  const [a, b, c1] = x.cue.fing16.map((v) => 1 - go(t, v - .1, .16)), F = M.face({ x: 700, y: 760, k: 480, yaw: -12, pitch: 3, roll: 6, look: [-.3, .1], talk: tk, t }), c = M.coat([[720, 1060], [740, 1260], [740, 1800]], [[0, 150], [.25, 300], [1, 340]], { k: 460, t, open: { c: -.05, to: .8 }, w: 8 }), A = M.arm3({ sh: [900, 1240], x: 900, y: 1010, k: 460, e1: [1040, 1640], e2: [940, 1380], pose: "three", cf: [a, b, c1, 1], ang: 184, hs: 2.1, ring: true, sleeve: .25, flip: true, owner: "man.R" });
  const W = P.she({ x: 215, y: 660, k: 300, t, wear: "gown", dir: .2, head: { crown: true, yaw: 34, look: [.8, .2], expr: "cries", tear: .3, blink: blinkAt(x.fs, .6) }, armL: { x: 292, y: 1300, pose: "rest", ang: -70, bend: 1 }, armR: { x: 290, y: 1130, pose: "rest", ang: 78, elbow: [440, 1210] } }), B = P.baby({ x: 330, y: 960, k: 150, ang: 104, blanket: "white", t, head: { expr: "curious", yaw: 20, look: [.8, 0], roll: 8 }, armL: false, armR: false });
  return mv(x, [540, 960, 1.0], [560, 940, 1.07], nur(t, [960, 880, 1.2], {}, 3) + dark(540, 860, 950, .4) + hug(W, B, [262, 1140], 76) + F.back + c.svg + M.neck([720, 1080], F.at.neck, 460, { w: 7 }) + M.necklace([600, 1070], [840, 1070], 460, .45) + F.front + M.loosen(700, 740, 250, t, x.word("L14", 7), 5) + A.svg);
}
// ---------- the first night: she on the floor against the door, the cradle beside her, a stump of candle
const vigil = (t, o = {}) => { const C = [830, 1200, 1.45], W = P.she({ x: 300, y: 830, k: 214, t, wear: "night", sit: "floor", dir: .3, head: { yaw: 14, pitch: 9, roll: 6 + 2 * Math.sin(t * 1.1), look: [0, .5], expr: "sleepy", loose: .5, ...o.head }, armL: { x: 250, y: 1330, pose: "rest" }, armR: { x: 556, y: 990, pose: "hold", ang: -100, elbow: [470, 1130] } }); return { C, W, back: nur(t, [1490, 960, 1.12], { door: 0 }) + dark(400, 1150, 900, .42) + glow(150, 1420, 640, "#ff9a3a", .34), cr: S.cradle(...C, "back", { rock: o.rock }) + soft(fill(sp([[580, 1160], [700, 1120], [960, 1120], [1070, 1170], [1060, 1260], [590, 1260]]), "#030308", .96), 14), fr: S.cradle(...C, "front", { rock: o.rock }), cd: S.candle(110, 1560, 1.25, t, { len: .22, dish: 1 }) }; };
function s17(t, x) { const tk = x.talk("L15", t) * .7, V = vigil(t, { rock: 1.2 * Math.sin(t * 1.7), head: { talk: tk, blink: Math.max(blinkAt(x.s, 1.7), blinkAt(x.s, 2.6)) } }); return mv(x, [540, 1080, 1.0], [520, 1090, 1.1], V.back + V.cr + V.fr + V.W.all + V.cd); }
function s18(t, x) {
  const e = go(t, x.at("L16") + .35, .16), rk = 4.6 * Math.sin((t - x.cue.rock18) * 3.0) * go(x.s, .1, .4);
  if (x.framing === "A") { const V = vigil(t, { rock: rk, head: { expr: { from: "sleepy", to: "freeze", u: e }, look: [lerp(0, 1, e), lerp(.5, .35, e)], roll: 6, talk: 0 } }); return mv(x, [520, 1090, 1.1], [590, 1100, 1.24], V.back + V.cr + V.fr + V.W.all + V.cd); }
  const W = P.she({ x: 390, y: 800, k: 640, t, wear: "night", dir: .1, head: { yaw: 8, roll: 4, look: [1, .3], expr: "freeze", loose: 0, talk: 0 }, armL: { x: 100, y: 2000 }, armR: { x: 700, y: 2000 } });
  return mv(x, [540, 960, 1.0], [560, 950, 1.1], nur(t, [1500, 960, 1.9], { door: 0 }, 6) + dark(460, 860, 950, .5) + glow(60, 1500, 760, "#ff9a3a", .3) + W.all + soft(S.cradle(1210, 1640, 3.0, "back", { rock: rk }) + fill(sp([[680, 1560], [960, 1470], [1500, 1470], [1500, 1780], [700, 1780]]), "#030308", .96) + S.cradle(1210, 1640, 3.0, "front", { rock: rk }), 5));
}
// ---------- him, folded into the cradle. o: sm smile, talk, look, yaw, down 0..1 (the baby goes back to its pillow), sink px
const folded = (x, y, s, t, o = {}) => {
  const q = (a, b) => [x + a * s, y + b * s], dn = o.down ?? 0, si = (o.sink ?? 0), z = (a, b) => [x + a * s, y + (b + si) * s], k = 132 * s;
  const R = M.man({ x: z(-22, 0)[0], y: z(0, -158)[1], k, yaw: o.yaw ?? 14, pitch: o.pitch ?? 4, roll: o.roll ?? -5, look: o.look ?? [.6, 0], smile: o.smile ?? 1, talk: o.talk ?? 0, t, N: z(-14, -74), mid: z(-4, -30), H: z(0, 40), wid: .8, armL: null, armR: null });
  const lg = (g) => M.leg({ hip: z(g * 34, 46), knee: z(g > 0 ? 116 : -140, g > 0 ? -214 : -200), ankle: z(g > 0 ? 112 : -120, 44), k: k * .95, dir: g, seed: g > 0 ? 13 : 11, rag: .7 }).svg;
  const bx = lerp(34, -92, dn), by = lerp(-84, -24, dn), B = P.baby({ x: q(bx, 0)[0], y: q(0, by)[1] + 1.5 * s * Math.sin(t * 2.2) * (1 - dn), k: lerp(58, 74, dn) * s, ang: lerp(74, 6, dn), blanket: "white", len: 1.9, t, armL: false, armR: false, feet: false, head: { expr: "asleepB", yaw: lerp(-18, 10, dn), roll: lerp(-10, -20, dn) } });
  const hR = q(lerp(60, 10, dn), lerp(-38, 2, dn)), hL = q(-52, -26), up = si > 60;
  const aR = up ? "" : rope([z(52, -62), z(104, -20), z(96, 10), hR].map((p) => p), [[0, 17 * s], [.5, 13 * s], [1, 8.5 * s]], 7) + sv(M.wax(hR[0], hR[1], lerp(118, 96, dn), .62 * s, { pose: "flat", ring: true, flip: true, wave: t * .4 }));
  return { all: (o.far ?? "") + lg(-1) + lg(1) + R.faceBack + R.body + (o.over ? "" : R.faceFront) + B.svg + aR + (o.over ? R.faceFront : ""), R, B, hL };
};
const lightOf = (x, y, r) => glow(x, y, r, "#ffb04a", .55) + glow(x, y, r * .45, "#ffe0a0", .5);
function s19(t, x) {
  const A = x.framing === "A", u = go(x.s, .12, .5), tk = x.talk("L17", t), C = [430, 1290, 2.35], lk = thru(x.s, [.4, [.2, -.2]], [.8, [.75, -.55]], [2, [.75, -.5]], [2.4, [.5, -.3]]), F = folded(...C, t, { talk: tk, look: lk, smile: 1.05, yaw: 16, roll: lerp(-14, -5, u) });
  const cx = lerp(700, 716, u), cy = lerp(1010, 730, u), W = P.she({ x: 965, y: 560, k: 330, t, wear: "night", back: true, dir: -.2, turn: -.5, armL: { x: cx + 26, y: cy + 60, pose: "hold", ang: 80, elbow: [lerp(745, 690, u), lerp(1130, 960, u)] }, armR: { x: 1120, y: 1500 } });
  const pic = nur(t, [600, 860, 1.0], { bed: true }) + S.cradle(...C, "back", {}) + F.all + S.cradle(...C, "front", {}) + `<rect x="-600" y="-600" width="2300" height="3200" fill="#04040c" opacity="${R2(.86 * (1 - u))}"/>` + lightOf(cx, cy - 60, 620 * u + 120) + W.all + S.candle(cx, cy + 40, 1.5, t, { len: .8, dish: 1 }) + W.armL;
  return A ? mv(x, [560, 960, 1.0], [540, 980, 1.05], pic, { u: ss(x.fu) }) : mv(x, [420, 1010, 1.42], [410, 1000, 1.58], pic, { u: ss(x.fu) });
}
function s20(t, x) {
  const C = [400, 1330, 2.1], [c1, c2] = x.cue.close20;
  if (x.framing === "A") {
    // a name and a step, a name and a step; he shakes his head at each
    const a = go(t, c1 - .45, .35), b = go(t, c2 - .45, .35), nq = pulse(t, c1, .5) * Math.sin((t - c1) * 15) + pulse(t, c2, .5) * Math.sin((t - c2) * 15), k = 262 + 34 * a + 40 * b, wx = 900 - 40 * a - 50 * b, st = 14 * (pulse(t, c1 - .45, .35) + pulse(t, c2 - .45, .35)), tk = x.talk("L18", t), hx = wx - 1.2 * k, hy = 700 - 20 * a;
    const F = folded(...C, t, { yaw: 24 + 26 * nq, pitch: 2, roll: -4, look: [.8, -.3], smile: 1 }), W = P.she({ x: wx, y: 640 - st, k, t, wear: "night", dir: -.35, head: { yaw: -40, look: [-.8, .5], expr: "guess", loose: .5, talk: tk, blink: blinkAt(x.fs, .8) }, armL: { x: hx + 20, y: hy + 60 + st, pose: "hold", ang: 70, elbow: [wx - .75 * k, 1080] }, armR: { x: wx + .2 * k, y: 1290, pose: "fist" } });
    return mv(x, [540, 960, 1.0], [520, 980, 1.08], nur(t, [600, 860, 1.0], { bed: true }) + W.all + S.cradle(...C, "back", {}) + F.all + S.cradle(...C, "front", {}) + lightOf(hx, hy - 60, 560) + S.candle(hx, hy + 40, 1.35, t, { len: .74, dish: 1 }) + clip(`M${R1(hx - 60)} ${R1(hy + 8)}h190v130h-190Z`, W.armL));
  }
  const dn = go(x.fs, .15, .6), sk = go(t, x.voEnd("L19") - .35, .8), F = folded(...C, t, { yaw: lerp(14, 4, sk), look: [.4, lerp(.3, -.3, sk)], roll: -4, down: dn, talk: x.talk("L19", t), sink: 330 * sk, smile: 1.1 });
  return mv(x, [420, 1090, 1.16], [420, 1080, 1.28], nur(t, [600, 860, 1.0], { bed: true }) + `<g>` + (sk > 0 ? clip(pl([[-300, -300], [1400, -300], [1400, 1352], [-300, 1352]]), [-1, 1].map((g) => M.leg({ hip: [C[0] + g * 71, C[1] + 97 + 520 * sk], knee: [C[0] + (g > 0 ? 244 : -294), C[1] - (g > 0 ? 449 : 420) + 520 * sk], ankle: [C[0] + (g > 0 ? 235 : -252), C[1] + 92 + 520 * sk], k: 263, dir: g, seed: g > 0 ? 13 : 11, rag: .7 }).svg).join("") + M.man({ x: 354, y: 998 + 520 * sk, k: 277, yaw: lerp(14, 2, sk), pitch: 2, roll: -4, look: [.4, .1], smile: 1.1, talk: x.talk("L19", t), t, N: [370, 1175 + 520 * sk], mid: [390, 1260 + 520 * sk], H: [400, 1500 + 520 * sk], armL: null, armR: null }).all) : "") + `</g>` + S.cradle(...C, "back", {}) + (sk > 0 ? P.baby({ x: C[0] - 92 * 2.1, y: C[1] - 24 * 2.1, k: 74 * 2.1, ang: 6, blanket: "white", len: 1.9, t, armL: false, armR: false, feet: false, head: { expr: "asleepB", yaw: 10, roll: -20 } }).svg + (sk < .7 ? rope([[C[0] + 109, C[1] - 130 + 520 * sk], [C[0] + 218, C[1] - 42 + 520 * sk], [C[0] + 202, C[1] + 21 + 520 * sk], [C[0] + 21, C[1] + 4 + 520 * sk]], [[0, 36], [.5, 27], [1, 18]], 7) + sv(M.wax(C[0] + 21, C[1] + 4 + 520 * sk, 96, 1.3, { pose: "flat", ring: true, flip: true, wave: t * .4 })) : "") : F.all) + S.cradle(...C, "front", {}) + lightOf(900, 700, 600));
}
const D = { 12: s12, 13: s13, 14: s14, 15: s15, 16: s16, 17: s17, 18: s18, 19: s19, 20: s20 };
export const draw = (n, t, x) => D[n](t, x);
void mix; void clamp; void tint; void limb; void shp; void T;
