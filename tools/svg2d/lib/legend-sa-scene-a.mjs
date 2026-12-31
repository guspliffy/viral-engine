// The Satori, pictures 1 to 13: the window, the door, the rule, and it is between them. Opus 5.6, 31 Dec 2026. draw(n, t, x): t = board seconds, x = the kit of board.mjs (s since the shot's start, fs since the framing's).
import { INK, R1, R2, mix, lerp, clamp, hash, ss, T, sp, pl, fill, line, clip, br, shp, limb, soft, glow, shade } from "./legend-sa-ink.mjs";
import { hana, man, hand } from "./legend-sa-people.mjs"; import { satori, face, longArm, sHand, ear, earsAt, smoke } from "./legend-sa-satori.mjs"; import * as S from "./legend-sa-set.mjs"; import { mv, bg, wp, dark, ember, breath, pulse, go, thru, blinkAt, shake, tint } from "./legend-sa-stage.mjs";
export const HAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
// a room behind close people: out of focus, dark at the edges
export const back = (t, c, o = {}, q = {}) => bg(S.hut({ t, kettle: false, ...o }), c, { blur: q.blur ?? 5 }) + dark(q.x ?? 540, q.y ?? 900, q.r ?? 900, q.a ?? .5);
export const sweatOn = { sweat: 1 };
// ---------- 1: the couple by the fire, the window right behind his head
const W1 = { x0: 250, x1: 960, y0: 250, y1: 905 };
export const window1 = (t, up, inside) => { const { x0, x1, y0, y1 } = W1, w = x1 - x0, h = y1 - y0, a = lerp(.25, 1.2, up), hh = h * Math.cos(a), nar = 60 * Math.sin(a), wd = pl([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); let s = S.wall(-300, -300, 1400, 2200, 128, 31); s += soft(`<rect x="-300" y="-300" width="1700" height="420" fill="#050305" opacity=".7"/>`, 50) + clip(wd, S.outside(x0, y0, w, h, t, { ground: 1.05, firs: 4, n: 60, size: 1.5 }) + inside);
  const n = 5; let sh = ""; for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n; sh += S.plank([[lerp(x0, x1, u0), y0], [lerp(x0, x1, u1), y0], [lerp(x0 + nar, x1 - nar, u1), y0 + hh], [lerp(x0 + nar, x1 - nar, u0), y0 + hh]], { dir: "v", seed: 340 + i, n: 7, w: 8, gw: 7 }); } for (const v of [.2, .82]) sh += S.plank([[x0 + nar * v, y0 + hh * v - 22 * Math.cos(a)], [x1 - nar * v, y0 + hh * v - 22 * Math.cos(a)], [x1 - nar * v, y0 + hh * v + 22 * Math.cos(a)], [x0 + nar * v, y0 + hh * v + 22 * Math.cos(a)]], { seed: 350, n: 6, w: 7 });
  s += clip(wd, sh + soft(`<rect x="${x0}" y="${R1(y0 + hh)}" width="${w}" height="50" fill="#04060c" opacity="${R2(.7 * up)}"/>`, 14)); const f = 62; s += S.plank([[x0 - f, y0 - f], [x1 + f, y0 - f], [x1 + f, y0 + 4], [x0 - f, y0 + 4]], { seed: 361, n: 9, w: 9, gw: 7 }) + S.plank([[x0 - f, y0], [x0 + 4, y0], [x0 + 4, y1 + 10], [x0 - f, y1 + 10]], { seed: 362, n: 8, w: 9, gw: 7, dir: "v" }) + S.plank([[x1 - 4, y0], [x1 + f, y0], [x1 + f, y1 + 10], [x1 - 4, y1 + 10]], { seed: 363, n: 8, w: 9, gw: 7, dir: "v" });
  return { s, sill: S.plank([[x0 - f - 24, y1 - 6], [x1 + f + 24, y1 - 6], [x1 + f + 24, y1 + 66], [x0 - f - 24, y1 + 66]], { seed: 364, n: 9, w: 9, gw: 7 }) + S.snowCap([[x0 + 6, y1 - 4], [600, y1 - 2], [x1 - 6, y1 - 4]], 20, 4), hy: y0 + hh }; };
function s1(t, x) {
  const c = x.cue, up = lerp(.74, 1.05, go(x.s, -.2, 1.0)), fa = go(x.s, .0, 1.1), tk = x.talk("L01", t), tm = x.talk("L02", t), see = go(x.s, 2.1, .4), w = window1(t, up, ""), th = Math.sin(x.s * 3.4) * 7;
  const F = satori({ x: lerp(640, 604, fa), y: lerp(650, 560, fa), k: 740, t, hump: [.1, .1], n: 90, wide: .8, tall: .6, armL: null, armR: null, ears: { aim: [840, 1500], u: go(x.s, 1.2, .7), from: [100, 900] }, face: { yaw: lerp(-14, 10, see), roll: -5, look: thru(x.s, [.5, [-.8, .7]], [1.3, [-.8, .7]], [1.65, [0, .15]], [2.25, [0, .15]], [2.5, [.7, .6]]), lid: .8, smile: lerp(.5, .85, go(x.s, 1.5, .8)), show: lerp(.06, .16, go(x.s, 1.5, .8)) } });
  // four long fingers push the shutter up from below
  const hy = w.hy, G = [0, 1, 2, 3].map((i) => { const X = 762 + i * 48, L = limb([[X + 14, hy - 92], [X + 8, hy - 40], [X + 2, hy + 6], [X - 4, hy + 40]], [[0, 22], [.35, 17], [.62, 20], [1, 13]], { S: ["#34333c", "#58575f", "#7f7e85", "#a3a1a5", "#c6c4c4"].map((h) => T(h, 1)), side: 1, w: 5, step: 7 }); return L.ink + L.body + br([L.at(.62, -.7), L.at(.64, 0), L.at(.62, .6)], 5, T("#34333c", 1), .8) + br([L.at(.3, -.7), L.at(.32, 0), L.at(.3, .6)], 5, T("#34333c", 1), .8) + shp([[X - 18, hy + 36], [X + 9, hy + 36], [X + 3, hy + 66], [X - 9, hy + 78]], T("#14141c", 1), 5); }).join("");
  const W = hana({ x: 268, y: 1010, k: 306, dir: .42, pose: "kneel", t, head: { yaw: lerp(18, 42, go(x.s, .05, .4)), pitch: lerp(14, -3, go(x.s, .0, .45)), roll: -3, look: thru(x.s, [0, [.4, .8]], [.35, [.75, -.1]]), expr: { from: "playful", to: "wife", u: go(x.s, 1.6, .5) }, talk: tk, blink: blinkAt(x.s, 1.25) }, armL: { x: 306, y: 1628, pose: "fist", ang: -62, elbow: [120, 1560] }, armR: { x: 492, y: 1668, pose: "hold", ang: 24, elbow: [560, 1510], hs: .95 } });
  const M = man({ x: 812, y: 960, k: 330, dir: -.42, pose: "cross", t, head: { yaw: -40, pitch: 5, roll: 4, look: [-.8, .15], expr: { from: "loves", to: "loves", u: 1 }, talk: tm, blink: blinkAt(x.s, 1.7) }, armL: { x: 610 + th * .5, y: 1690 + th * .4, pose: "rest", ang: 80, elbow: [640, 1530], flip: false }, armR: { x: 1010, y: 1712, pose: "rest", ang: 10, elbow: [1092, 1510] } });
  const lamp = S.lantern(1010, 1700, .8, t, { lit: 0, ang: 0, halo: 0 });
  const kn = S.knife(352, 1640, -100, 1.0), nut = S.chestnut(494, 1680, 38, 10, { cross: 1, L: 0 });
  const p = w.s.replace("</g>", "</g>"); void p; const room = window1(t, up, F.all);
  return mv(x, ...(x.framing === "B" ? [[600, 800, 1.42], [612, 770, 1.52]] : [[560, 1010, 1.06], [566, 975, 1.14]]), room.s + `<g>${G}</g>` + room.sill + dark(560, 900, 1050, .32) + lamp + M.back + M.body + W.back + W.body + W.armR + nut + kn + W.armL + W.top + M.armR + M.armL + M.top + S.hearth(560, 1985, 1.35, t, 1, {}) + S.bowl(196, 1868, 1.25) + ember(560, 1960, 900, .34, t));
  void c;
}
// the same window, closer: what stands behind it is given in picture px
const win2 = (t, c, inside) => { const w = window1(t, 1, ""), [a, b] = [wp(c, [W1.x0, W1.y0]), wp(c, [W1.x1, W1.y1])]; return bg(w.s, c) + clip(pl([[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]]), inside) + bg(w.sill, c) + dark(420, 900, 1000, .45); };
// ---------- 2: its lips almost touch his ear
function s2(t, x) {
  const tk = x.talk("L03", t), o = go(t, x.cue.open2, .3), un = go(x.s, 1.9, .8);
  if (x.framing === "A") {
    const F = satori({ x: 690, y: 560, k: 760, t, hump: [.5, .1], n: 80, armL: null, armR: null, ears: { aim: [200, 1100], from: [900, 900], u: go(x.s, -.1, .45) }, face: { yaw: -40, roll: 9, look: [-.9, .5], lid: .72, smile: .8, show: .1 + .1 * o, talk: tk } });
    const M = man({ x: 330, y: 1130, k: 640, dir: -.25, t, pose: false, head: { yaw: -26, pitch: 3, look: thru(x.s, [.7, [-.7, .1]], [1.3, [-.1, .1]]), expr: { from: "loves", to: { name: "loves", ms: .5, open: .95, hold: 1 }, u: un }, blink: blinkAt(x.s, .5) }, armL: { x: 60, y: 2300 }, armR: { x: 700, y: 2400 } });
    return mv(x, [540, 960, 1.0], [560, 930, 1.09], win2(t, [700, 620, 1.42], F.all) + M.all + ember(200, 1950, 1000, .32, t));
  }
  // closer: the tooth gap at his ear, his smile goes stiff
  const F = face({ x: 800, y: 330, k: 1180, yaw: -48, roll: 10, look: [-1, .7], lid: .75, smile: .85, show: .14, talk: tk, t }), M = man({ x: 210, y: 960, k: 980, dir: -.2, t, pose: false, head: { yaw: -16, look: thru(x.fs, [.2, [-.5, .1]], [.5, [.2, .1]], [1.1, [.9, -.1]]), expr: { from: { name: "loves", ms: .55, open: .9, hold: 1 }, to: "caught", u: go(x.fs, .5, .7) } }, armL: null, armR: null });
  return mv(x, [540, 900, 1.0], [520, 870, 1.08], win2(t, [760, 620, 1.75], F.svg) + M.all + ember(100, 1950, 1000, .3, t));
}
// ---------- 3: her knife stops; the face; then him
function s3(t, x) {
  const c = x.cue, a = go(t, c.see3 - .12, .14), h = go(t, c.him3, .28), tk = x.talk("L04", t), W = hana({ x: 540, y: 800, k: 560, dir: .2, pose: false, t, head: { yaw: lerp(lerp(14, 20, a), 44, h), pitch: lerp(lerp(12, -8, a), 1, h), look: h > 0 ? [lerp(.35, .85, h), lerp(-.9, .0, h)] : [lerp(.3, .35, a), lerp(.9, -.9, a)], expr: h > .3 ? { from: "sees", to: "doubt", u: (h - .3) / .7 } : { from: "playful", to: "sees", u: a }, talk: tk }, armL: { x: 330, y: 1500, pose: "fist", ang: -60, elbow: [110, 1640] }, armR: { x: 800, y: 1560, pose: "hold", ang: 44, elbow: [980, 1700] } });
  return mv(x, [540, 960, 1.0], [560, 930, 1.07], back(t, [900, 640, 1.7], {}, { blur: 7 }) + W.back + W.body + W.armL + W.armR + W.top + S.knife(392, 1490, -122, 1.9) + S.chestnut(752, 1490, 66, 10, { cross: 1, L: 0 }) + W.aHand + ember(540, 2000, 1000, .4, t));
}
// ---------- 4: he pulls his hand away as if it were hot; past his neck an arm, far too long, lifts the latch
function s4(t, x) {
  const c = x.cue, tk = x.talk("L05", t);
  if (x.framing === "A") {
    const o = go(t, c.off4, .22), rr = go(x.s, .5, 1.2), M = man({ x: 610, y: 700, k: 470, dir: -.3, pose: false, t, head: { yaw: lerp(-34, -14, go(x.s, .3, .4)), look: thru(x.s, [.35, [-.8, .2]], [.6, [.8, .1]]), expr: { from: "loves", to: "caught", u: o }, sweat: .6 }, armL: { x: lerp(150, 140, o), y: lerp(1500, 1180, o), pose: "flat", ang: lerp(60, 168, o), elbow: [lerp(290, 230, o), lerp(1420, 1570, o)] }, armR: { x: 960, y: 1900 } });
    const hn = hand(236, 1570, -52, 2.0, "hold", { S: ["skHaS"].length ? undefined : undefined }); void hn;
    const A = longArm([[1330, 420], [lerp(1180, 1010, rr), lerp(700, 900, rr)], [lerp(1080, 420, rr), lerp(900, 1085, rr)]], 620, { pose: "reach", side: -1, ang: lerp(70, 88, rr), t, fat: .9 });
    const F = face({ x: 960, y: 330, k: 560, yaw: -34, roll: 8, look: [-.8, .6], smile: .8, show: .12, talk: tk, t });
    return mv(x, [540, 960, 1.0], [560, 950, 1.07], back(t, [200, 560, 1.9], {}, { blur: 7 }) + F.svg + M.all + A.svg + ember(300, 2000, 1000, .34, t));
  }
  const l = go(t, c.latch4, .3), y = lerp(960, 780, l), D = pl([[-100, -100], [1180, -100], [1180, 2100], [-100, 2100]]); void D;
  const A = longArm([[1300, 200], [1010, 520], [620, y - 120]], 640, { pose: "careful", side: -1, ang: 24, t, fat: .95, curl: .15, flip: true });
  const bar = (dy) => S.plank([[120, 940 + dy], [760, 960 + dy * .1], [760, 1050 + dy * .1], [120, 1034 + dy]].map((p) => p), { seed: 77, n: 9, gw: 9, w: 12 });
  return mv(x, [540, 960, 1.02], [520, 950, 1.1], S.wall(-200, -200, 1300, 2200, 230, 61, { gw: 11, w: 12, n: 12 }) + soft(`<rect x="196" y="-200" width="16" height="2500" fill="${T("#7ea6d8", 1)}" opacity=".9"/>`, 5) + S.plank([[90, 860], [200, 860], [200, 1130], [90, 1130]], { seed: 78, dir: "v", n: 6, gw: 8, w: 12 }) + bar(-190 * l) + A.svg + S.snow(t, { n: 8, x0: 160, w: 90, y0: 0, h: 1900, size: 1.2 }) + dark(480, 940, 950, .6) + ember(900, 1950, 900, .3, t));
}
// ---------- the Satori squats in the doorway, knees above its ears
export const inDoor = (t, X, Y, k, o = {}) => satori({ x: X, y: Y, k, t, hump: [0, -.02], legs: "squat", armL: { x: X - 1.0 * k, y: Y + 2.0 * k, elbow: [X - 1.5 * k, Y + .8 * k] }, armR: { x: X + .9 * k, y: Y + 2.02 * k, elbow: [X + 1.46 * k, Y + .8 * k] }, ...o });
function s5(t, x) {
  if (x.framing === "A") {
    const u = go(t, x.cue.slam5, .16), z = pulse(t, x.cue.slam5 + .12, .25), up = go(x.s, .15, .5), cam = [760, 900, 1.12], P = wp(cam, [960, 720]);
    const room = bg(S.hut({ t, shut: 1, door: u, wood: false, tracks: 1, kettle: true, swing: 14 * Math.sin(x.s * 9) * Math.exp(-x.s) }), cam), F = inDoor(t, P[0] + 40, lerp(P[1] + 60, P[1] + 20, u), 218, { ears: { aim: [500, 1500], u: go(x.s, .3, .6) }, face: { look: [-.3, .8], smile: .8, show: .14, yaw: -8 }, lit: T("#ff8a3c", 1), litA: .25 });
    const M = man({ x: 640, y: lerp(1460, 1300, up), k: 330, back: true, dir: -.3, t, pose: false, head: { yaw: 152 }, armL: { x: 330, y: lerp(1920, 1700, up), pose: "flat", ang: 120, elbow: [400, 1960] } }), W = hana({ x: 300, y: lerp(1520, 1370, up), k: 300, back: true, dir: .3, t, pose: false, head: { yaw: 158 } });
    const [a, b] = shake(t, 14 * z); return mv(x, [540 + a, 960 + b, 1.0], [560, 930, 1.08], room + (u > .5 ? F.all : "") + S.snow(t, { n: 40, x0: 300, w: 900, y0: 300, h: 1300, size: 1.5, wind: -1.4, a: .8 * u }) + dark(620, 1000, 1000, .35) + W.all + M.all);
  }
  const tk = x.talk("L06", t), q = pulse(x.fs, .0, .25), M = man({ x: 640 - 10 * q, y: 560, k: 330, dir: .2, t, pose: false, head: { yaw: 26, roll: -4, look: [.8, .1], expr: "shouts", talk: tk, sweat: .5 }, armL: { x: 372, y: 1035, pose: "hold", ang: -8, elbow: [300, 1080], noFore: 1 }, armR: { x: 690, y: 1040, pose: "hold", ang: 14, elbow: [930, 1130], noFore: 1 } }), W = hana({ x: 520 - 14 * q, y: 800, k: 310, dir: .25, t, pose: false, head: { yaw: 34, look: [.9, .1], expr: "press", blink: 0 }, });
  // his hands hold her shoulders: they lie over her jacket
  return mv(x, [540, 960, 1.02], [540, 940, 1.08], back(t, [1500, 700, 1.3], {}, { blur: 3 }) + M.all + W.all + M.aHand + ember(760, 2000, 1000, .4, t), {});
}
// ---------- 6: only her pupils go to the axe
function s6(t, x) { const g = go(t, x.cue.eyes6, .12), W = hana({ x: 540, y: 880, k: 760, dir: .1, pose: false, t, head: { yaw: 8, look: [lerp(.15, -1, g), lerp(-.1, .55, g)], expr: "stare", sweat: .5 }, armL: null, armR: null }), tk = x.talk("L07", t); void tk; return mv(x, [540, 900, 1.0], [540, 880, 1.08], back(t, [1500, 660, 1.8], {}, { blur: 5 }) + W.all + ember(760, 1950, 1000, .42, t)); }
// ---------- 7: its hand lies on the axe already
function s7(t, x) {
  const u = go(t, x.cue.slide7, 1.4), X = lerp(430, 700, u), Y = lerp(1300, 1180, u), gl = `<ellipse cx="${R1(X)}" cy="${R1(Y + 230)}" rx="470" ry="40" fill="#080405" opacity=".5"/>`;
  const A = longArm([[1420, 250], [1120, 420], [X + 150, Y - 120]], 760, { pose: "grip", side: -1, ang: 34, t, fat: .92, flip: true }), F = satori({ x: 960, y: 250, k: 400, t, hump: [.3, -.1], armL: null, armR: null, legs: false, ears: { aim: [100, 400], u: 1 }, face: { yaw: -34, look: [-1, -.1], smile: .8, show: .16 } });
  return mv(x, [540, 960, 1.04], [560, 940, 1.1], bg(S.hut({ t, axe: false, kettle: false, shut: 1, door: 1, hearth: false }), [640, 1150, 1.75]) + dark(600, 1000, 1000, .45) + F.all + gl + S.axe(X - 330, Y + 190, -78, 3.0, { flip: true }) + A.svg + ember(100, 2000, 900, .4, t));
}
// ---------- 8: she does not blink; it moves its lips along with hers
export const wallHana = (t, o) => hana({ x: 540, y: 620, k: 330, dir: 0, t, pose: false, armL: { x: 210, y: 1190, pose: "flat", ang: 34, elbow: [250, 1040] }, armR: { x: 870, y: 1190, pose: "flat", ang: -34, elbow: [830, 1040] }, ...o });
function s8(t, x) {
  const tk = x.talk("L08", t);
  if (x.framing === "A") { const W = wallHana(t, { x: 560, y: 720, k: 380, head: { yaw: -16, look: [-.55, .1], expr: "press", talk: tk, sweat: .4 }, armL: { x: 196, y: 1120, pose: "flat", ang: 172, elbow: [262, 1440], flip: true }, armR: { x: 930, y: 1110, pose: "flat", ang: -172, elbow: [866, 1436], flip: false } }); return mv(x, [540, 960, 1.0], [540, 920, 1.08], bg(S.hut({ t, kettle: false }), [1700, 700, 1.25]) + dark(540, 900, 950, .4) + W.all + ember(200, 2000, 1000, .42, t)); }
  const F = satori({ x: 560, y: 760, k: 640, t, hump: [-.02, .02], n: 110, armL: null, armR: null, ears: { aim: [980, 900], from: [100, 900], u: go(x.fs, -.2, .5) }, face: { yaw: 14, roll: 4, look: [.7, 0], smile: .75, show: .12, talk: tk * .9, lid: .9 } });
  return mv(x, [540, 930, 1.0], [560, 900, 1.09], back(t, [1050, 640, 1.4], { door: 1, shut: 1 }, { blur: 6, a: .6 }) + F.all + ember(860, 1900, 900, .34, t));
}
// ---------- 9: sweat; he looks past it at the open door
function s9(t, x) {
  const tk = x.talk("L09", t);
  if (x.framing === "A") { const st = go(t, x.cue.step9, .4), M = man({ x: lerp(700, 760, st), y: 640, k: 420, dir: -.12, t, pose: false, head: { yaw: -20, look: thru(x.s, [.8, [-.5, .2]], [1.1, [-1, -.15]]), expr: "sweats", sweat: 1, blink: blinkAt(x.s, .6) }, armL: { x: lerp(330, 520, st), y: lerp(1210, 1680, st), pose: "rest", elbow: [lerp(430, 520, st), lerp(1400, 1250, st)], ang: lerp(60, 6, st) } }), W = hana({ x: 250, y: 860, k: 380, dir: -.1, t, pose: false, head: { yaw: -30, look: [-.8, 0], expr: "press" } }); return mv(x, [540, 960, 1.0], [580, 930, 1.08], back(t, [1600, 700, 1.4], {}, { blur: 4 }) + M.all + W.all + ember(100, 2000, 1000, .42, t)); }
  // what he sees: the way out, right behind its back
  const cam = [980, 830, 1.7], room = bg(S.hut({ t, door: 1, shut: 1, tracks: 1, kettle: false }), cam), F = inDoor(t, 250, 1010, 300, { legs: { L: [[100, 1355], [-100, 960], [0, 1600]], R: [[280, 1355], [484, 965 + 9 * Math.sin(t * 1.5)], [372, 1600]] }, hump: [-.2, -.05], ears: { aim: [900, 1300], u: 1 }, face: { yaw: 12, look: [.7, .4], smile: .85, show: .16, talk: tk } });
  return mv(x, [560, 960, 1.0], [680, 930, 1.16], room + S.snow(t, { n: 30, x0: 400, w: 700, y0: 200, h: 1300, size: 1.6, wind: -1.2, a: .8 }) + dark(700, 900, 900, .35) + F.all + ember(100, 2000, 900, .3, t));
}
// ---------- 10 + 11: they look at each other. behind them the door is empty
const pair = (t, a, b, o = {}) => ({ W: hana({ x: 268, y: 900, k: 440, dir: .5, t, pose: false, lean: -.1, head: { roll: -2, ...a } }), M: man({ x: 824, y: 800, k: 470, dir: -.5, t, pose: false, lean: .1, head: { roll: 2, sweat: .8, ...b } }), ...o });
function s10(t, x) {
  const u = go(t, x.cue.turn10, .5), tk = x.talk("L10", t), { W, M } = pair(t, { yaw: lerp(-24, 62, u), look: [lerp(-.8, .8, u), -.15], expr: { from: "press", to: "hurt", u }, talk: tk }, { yaw: lerp(-20, -58, go(x.s, .5, .4)), look: thru(x.s, [.35, [.6, .1]], [.75, [-.8, .15]]), expr: "sweats", blink: blinkAt(x.s, 1.2) }), cam = [1040, 800, .98], k0 = inDoor(t, 555, 985, 150, { ears: { aim: [300, 900], u: 1 }, face: { look: [0, .3], smile: .8, show: .12 } });
  return mv(x, [540, 960, 1.0], [540, 930, 1.05], bg(S.hut({ t, door: 1, shut: 1, tracks: 1, kettle: false, bed: false }), cam) + dark(540, 900, 900, .35) + (x.s < .9 ? k0.all : k0.all) + W.all + M.all + ember(540, 2050, 1000, .4, t));
}
function s11(t, x) {
  const { W, M } = pair(t, { yaw: 62, look: [.8, -.15], expr: { from: "hurt", to: "sees", u: go(x.s, 1.5, .5) } }, { yaw: -58, look: [-.8, .15], expr: "sweats" }), cam = [1040, 800, .98], dp = go(x.s, 1.5, .28), dy = lerp(700, 1218, dp ** 2);
  return mv(x, [540, 930, 1.05], [545, 920, 1.24], bg(S.hut({ t, door: 1, shut: 1, tracks: 1, kettle: false, bed: false }), cam) + S.snow(t, { n: 34, x0: 380, w: 380, y0: 560, h: 700, size: 1.1, wind: -1.0, a: .8 }) + dark(545, 900, 820, .5) + W.all + M.all + (x.s > 1.5 && dp < 1 ? shp([[196, dy - 34], [186, dy], [196, dy + 12], [206, dy]], T("#dfeefb", 1), 4) : dp >= 1 && x.s < 2.3 ? shp([[176, 1232], [196, 1224], [222, 1232], [200, 1240]], T("#dfeefb", 1), 3) : "") + ember(540, 2050, 1000, .34, t));
}
// ---------- 12 + 13: it is between them, its jaws close round her shoulder. her eyes; it stops
const bite = (t, x, o) => { const { gp, by, bx = 372, look, ex, hy, lookH, smile, show } = o, W = hana({ x: 610, y: 1010, k: 400, dir: .3, t, pose: false, head: { yaw: hy, look: lookH, expr: ex, roll: -2 } }), M = man({ x: 968, y: 880, k: 430, dir: -.6, t, pose: false, head: { yaw: -62, look: o.lookM ?? [-.8, .1], expr: "sweats", sweat: .7 } });
  const F = satori({ x: bx, y: by, k: 700, t, hump: [-.14, -.2], wide: 1.0, n: 130, armL: null, armR: { x: 800, y: 1830, elbow: [1000, 1000], pose: "floor", ang: -8 }, ears: { aim: [600, 1100], u: 1 }, face: { yaw: 22, roll: lerp(12, 5, 1 - gp), look, gape: gp, smile, show, lid: .8, inMouth: gp > .12 ? W.body + W.armL : null } });
  return { W, M, F, all: F.back + F.armL + F.armR + F.neck + F.ears + W.back + W.body + W.armR + W.armL + (gp > .12 ? F.face : "") + M.all + (gp > .12 ? W.scarf + W.face : W.top), late: gp <= .12 }; };
function s12(t, x) {
  const u = ss(clamp(x.s / 1.8)), a = go(x.s, .1, 1.0), z = ss(clamp((x.s - 1.0) / .8)), B = bite(t, x, { gp: lerp(lerp(.2, 1, a), .72, z), bx: lerp(300, 372, a), by: lerp(lerp(560, 740, a), 822, z), look: [.5, .9], ex: "hurt", hy: 58, lookH: [.8, -.1], smile: .4, show: .3 });
  return mv(x, [560, 980, 1.0], [530, 1040, 1.12], back(t, [560, 700, 1.05], { door: 1, shut: 1, kettle: false }, { blur: 3, a: .6 }) + B.all + ember(980, 1950, 900, .4, t));
}
function s13(t, x) {
  const c = x.cue, e = go(t, c.stop13 - .2, .1), h = go(t, c.stop13, .22), cl = go(t, c.shut13, .7), W2 = { gp: lerp(.72, 0, cl), bx: lerp(372, 300, cl), by: lerp(822, 610, cl), look: thru(x.s, [.3, [.5, .9]], [.5, [.9, .5]]), ex: { from: "hurt", to: "sees", u: e }, hy: lerp(58, -30, h), lookH: [lerp(.8, -.95, e), lerp(-.1, -.7, e)], smile: lerp(.4, .95, cl), show: lerp(.3, .18, cl) }, B = bite(t, x, W2);
  return mv(x, [530, 1040, 1.12], [510, 930, 1.04], back(t, [560, 700, 1.05], { door: 1, shut: 1, kettle: false }, { blur: 3, a: .6 }) + (B.late ? B.F.back + B.F.armL + B.F.armR + B.F.front + B.W.back + B.W.body + B.W.armR + B.W.armL + B.M.all + B.W.scarf + B.W.face : B.all) + ember(980, 1950, 900, .4, t), { u: ss(x.fu) });
}
const DRAW = { 1: s1, 2: s2, 3: s3, 4: s4, 5: s5, 6: s6, 7: s7, 8: s8, 9: s9, 10: s10, 11: s11, 12: s12, 13: s13 };
export const draw = (n, t, x) => DRAW[n](t, x);
void INK; void mix; void hash; void sp; void line; void fill; void br; void glow; void shade; void sHand; void ear; void earsAt; void smoke; void breath; void tint;
