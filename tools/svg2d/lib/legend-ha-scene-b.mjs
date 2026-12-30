// Hachishakusama, pictures 13 to 25. Opus 5.6, 30 Dec 2026. draw(shot, t, x): x = the kit of board.mjs.
import * as I from "./legend-ha-ink.mjs"; import * as TA from "./legend-ha-tall.mjs"; import * as SE from "./legend-ha-set.mjs"; import * as P from "./legend-ha-people.mjs"; import { mv, reach, veil, pulse, penArm } from "./legend-ha-stage.mjs"; import { room1, nearPost, lampUp, above, silh, pastGirl } from "./legend-ha-scene-a.mjs";
const { K, lerp, clamp, ss, sm, T, sp, pl, fill, line, br, shp, soft, clip, hash, hit, INK, mix, cam } = I;
const c = (h) => T(h, 2), p0 = (h) => T(h, 0);
export const NEWL = 1246;   // the new last line: exactly at Haru's hair with bent knees
// ---------- 13: the stairs from the side
const ST = { x0: 440, run: 190, y0: 1650, rise: 150 };
function sideStairs(t, dark) {
  let s = fill("M-400 -400H1600V2400H-400Z", c("#8a7c64")) + soft(fill("M-400 -400H1600V420H-400Z", c("#2c2a30"), .9) + fill(sp([[-200, 700], [500, 500], [900, 900], [300, 1500], [-200, 1500]]), c("#b69c72"), .6), 90) + SE.windowS(150, 470, 330, 400, t, { night: true, glass: mix("#f0a860", "#1c3e66", dark), n: 26 }) + SE.ceiling(40);
  s += SE.board([[-300, 1010], [-300, 1050], [560, 1050], [560, 1010]], { b: "#5a4630", seed: 13, n: 16 });
  const SX = (i) => ST.x0 + ST.run * (i - 1), SY = (i) => ST.y0 - ST.rise * i;   // step i starts at SX(i), its top is SY(i)
  // the rail on the wall
  s += [0, 2, 4].map((i) => SE.board([[SX(i) + 200, SY(i) - 640], [SX(i) + 226, SY(i) - 640], [SX(i) + 226, SY(i) + 20], [SX(i) + 200, SY(i) + 20]], { b: "#4f3b28", seed: 20 + i, n: 6 })).join("") + SE.board([[SX(-1), SY(-1) - 660], [SX(-1), SY(-1) - 616], [SX(7), SY(7) - 616], [SX(7), SY(7) - 660]], { b: "#7a5b3c", seed: 19, n: 10 });
  s += fill(pl([[SX(1), SY(0)], [SX(8), SY(7)], [SX(8), 2500], [SX(1) - 60, 2500], [SX(1) - 60, SY(0)]]), c("#1a1412"));
  for (let i = 7; i >= 1; i--) { const xa = SX(i), y = SY(i); s += SE.board([[xa, y + 30], [xa, y + ST.rise + 4], [xa + 26, y + ST.rise + 4], [xa + 26, y + 30]], { b: "#5f452d", k: "#2e2017", seed: 60 + i, n: 4 }) + SE.board([[xa - 26, y], [xa - 26, y + 34], [xa + ST.run + 8, y + 34], [xa + ST.run + 8, y]], { b: "#a07a50", l: "#c49a68", k: "#4b3623", seed: 90 + i, n: 10 }); }
  // the side board under the steps, running up like the stairs, and the boards of the cupboard under it
  s += SE.board([[SX(1) - 40, SY(0) + 60], [SX(1) - 40, SY(0) + 190], [SX(8), SY(7) + 190], [SX(8), SY(7) + 60]], { b: "#7d5d3c", l: "#a07a50", k: "#3a281a", seed: 77, n: 30, w: 7 });
  s += SE.board([[-400, SY(0)], [-400, SY(0) + 40], [SX(1) + 30, SY(0) + 40], [SX(1) + 30, SY(0)]], { b: "#94714a", l: "#b48c5e", seed: 90, n: 16 }) + fill(`M-400 ${SY(0) + 40}H${SX(1) - 60}V2500H-400Z`, c("#4a3826"));
  return s;
}
function s13(t, x) {
  const s = x.s, B = x.framing === "B", dark = ss(s / x.d), St = x.cue.steps13, a = pulse(t, St[B ? 2 : 0], .5), b = pulse(t, St[B ? 3 : 1], .5), pr = ss((t - St[B ? 2 : 0]) / .5) * .5 + ss((t - St[B ? 3 : 1]) / .5) * .5, br0 = Math.sin(t * 5) * 4, k = 186, gx = 306 + 14 * pr, gy = ST.y0;
  const G = P.gran({ x: gx, y: gy, k, dir: 1, t, up: .1 + .04 * Math.sin(t * 5), lit: 1, armN: { x: lerp(642, 690, pr) , y: 1350 - 70 * a, pose: "flat", ang: -84, bend: -1 }, armF: { x: lerp(690, 730, pr), y: 1346 - 70 * b, pose: "flat", ang: -84 }, head: { yaw: 58, pitch: -14 + br0 * .6, roll: -8, dy: br0 / 300, expr: B ? "g_effort" : { from: "g_effort", to: "g_kind", u: .2 }, look: [.8, -.8] } });
  const H = P.night({ x: 966, y: ST.y0 - 600, k: 168, t, view: .8, dir: -1, lean: -.2, bend: .35, lit: -1, head: { yaw: -62, pitch: 22, expr: "pull", look: [-.7, .8] }, armL: { x: 806 + 6 * Math.sin(t * 3), y: 822, pose: "flat", ang: 48 }, armR: { x: 790 + 6 * Math.sin(t * 3 + 1), y: 790, pose: "flat", ang: 58 } });
  const lx = 780, ly = 1306, all = sideStairs(t, dark) + H.all + SE.lantern(lx + 110, 1130, 50, 1, t) + G.all + SE.night({ t, k: .5 + .5 * dark, x: lx + 110, y: 1130, r: 1050, dark: .25 + .4 * dark }); void ly;
  return B ? mv(x, [600, 1290, 1.75, 1], [660, 1230, 1.95, -1.5], all) : mv(x, [470, 1290, 1.3, -2], [610, 1010, 1.04, 1], all);
}
const stick = (x, y, t) => { const a = Math.sin(t * 2) * 3; return line(`M${x + 130} ${y - 296}q-10 -34 -40 -24M${x + 130} ${y - 296}L${x + 150 + a} ${y - 40}`, 20, INK) + line(`M${x + 130} ${y - 296}q-10 -34 -40 -24M${x + 130} ${y - 296}L${x + 150 + a} ${y - 40}`, 10, c("#8a5f36")); };
// ---------- the closet from close by: paper door left, black gap with Grandma in it, frame right. her = head options | null, hands = her hand holds his
export function gapClose(t, o = {}) {
  const gl = o.gl ?? 330, gr = o.gr ?? 650, sh = (o.shake ?? 0) * Math.sin(t * 40) * 5, y = (o.hy ?? 1420) + sh; let s = fill("M-400 -400H1500V2400H-400Z", "#040609");
  if (o.her) { const G = P.HEADS({ who: "gran", x: (gl + gr) / 2 + (o.hx ?? 0), y: o.hyd ?? 800, k: o.hk ?? 640, t, yaw: 24, ...o.her }), F = ["#262e50", "#33406a", "#414d78", "#414d78", "#5c6a9a"].map(p0), sl = I.limb([[(gl + gr) / 2 - 20, 2500], [(gl + gr) / 2 - 20, 2000], [(gl + gr) / 2 - 30, 1480], [(gl + gr) / 2 + (o.hx ?? 0) - 10, 1180]], [[0, 300], [.6, 290], [1, 150]], { S: F, w: 8 }); s += clip(pl([[gl - 30, -400], [gr + 10, -400], [gr + 10, 2400], [gl - 30, 2400]]), G.back + sl.ink + sl.body + G.front + (o.inHand ?? "") + fill("M-400 -400H1500V2400H-400Z", "#050a16", o.dark ?? .16)); }
  s += SE.board([[gr, -400], [gr + 130, -400], [gr + 130, 2400], [gr, 2400]], { b: "#6b5136", seed: 25, n: 34, w: 8 }) + fill(`M${gr + 130} -400H1500V2400H${gr + 130}Z`, c("#55584a")) + SE.board([[gr + 300, -400], [gr + 560, -400], [gr + 560, 2400], [gr + 300, 2400]], { b: "#a98a5c", l: "#d0b07c", k: "#5e4527", seed: 42, n: 50, knots: 2, w: 8 }) + (o.lines ?? [1000, 1080, 1160, 1240]).map((v, i) => br([[gr + 314, v], [gr + 380, v - 4 + 6 * hash(i)], [gr + 480, v + 3]], 14, SE.red(), .95, .5)).join("");
  s += SE.paperDoor(gl - 860, -400, 860, 2900, { seed: 17, patch: false, handle: gl - 70, star: o.star === false ? null : [gl - 190, 1000, 60] });
  if (o.hands !== false) { const cx = o.cx ?? 700, blue = ["#1a2c4e", "#1f3760", "#2a4a78", "#33588e", "#4e7ab4"].map(p0), ind = ["#1c2340", "#262e50", "#36416a", "#414d78", "#5c6a9a"].map(p0), th = o.thumb ?? 0;
    const hs = I.limb([[1300, y - 520], [1010, y - 200], [cx + 150, y - 76]], [[0, 190], [.7, 150], [1, 128]], { S: blue, w: 9, cap: 0 }), gs = I.limb([[gl + 60, y + 520], [gl + 130, y + 260], [cx - 120, y + 110]], [[0, 190], [.7, 140], [1, 118]], { S: ind, w: 9, cap: 0 });
    const hm = P.mitt(cx + 128, y - 40, 74, 1.95, "hold", { owner: "haru.hand", w: 8, flip: true }), tb = I.limb([[cx - 66, y + 14], [cx - 14, y - 66], [cx + 62, y - 62 - 14 * th]], [[0, 34], [.6, 31], [1, 24]], { S: ["#8e5c46", "#b0785c", "#cf9a76", "#e6b48a", "#f8d8b0"].map(p0), w: 8 }), gm = P.mitt(cx - 122, y + 96, -118 - 5 * th, 2.75, "flat", { old: true, owner: "gran.hand", w: 8, flip: true });
    const cuffs = (l, col) => clip(l.D, br([l.at(.5, -.9), l.at(.55, 0), l.at(.5, .9)], 10, col, .7) + br([l.at(.8, -.9), l.at(.84, 0), l.at(.8, .9)], 9, col, .7)) + line(pl([l.at(1, 1), l.at(1, -1)], false), 9);
    s += gm.ink + gm.body + gs.ink + gs.body + cuffs(gs, ind[0]) + hm.ink + hm.body + hs.ink + hs.body + clip(hs.D, [.2, .45, .7, .9].map((v, i) => { const q = hs.at(v, i % 2 ? .4 : -.3); return SE.fish(q[0], q[1], 88, 2.5, p0("#d9e4ea")); }).join("")) + cuffs(hs, blue[0]) + tb.ink + tb.body; }
  return s + SE.night({ t, k: o.lampK ?? .8, x: 900, y: 2000, r: 1700, dark: .2 });
}
const EYE = { hyd: 860, hk: 760, hx: 60 };
function s14(t, x) {
  if (x.framing === "A") { const cl = lerp(.98, .34, ss((t - x.cue.slide14) / 1.0)), G = P.gran({ x: lerp(300, 262, ss(x.fs)), y: 1672, k: 150, dir: 1, t, up: .1, armF: null, armN: { x: 470, y: 1500, pose: "flat", ang: -80 }, head: { yaw: 40, expr: "g_fear", look: [.8, -.4] } });
    const inside = G.all + fill("M60 938H600V1690H60Z", "#060a14", lerp(.0, .3, ss(x.fs / 1.2))), A = SE.attic({ t, closet: cl, inside: clip("M60 938H600V1690H60Z", inside) }), H = P.night({ x: 742, y: 1764, k: 171, t, dir: -1, view: .3, head: { yaw: -48, pitch: 6, expr: "brave", look: [-.9, .2] }, armL: { x: 610, y: 1500, pose: "flat", ang: 70 } });
    return mv(x, [540, 1330, 1.5, 1], [530, 1370, 1.78, -1], A.back + H.all + A.lamp + SE.night({ t })); }
  const g = ss((t - x.cue.take14 + .35) / .35); if (x.framing === "C") { const q = pulse(t, x.f0 + .35, .5); return mv(x, [690, 1640, 1.7, 1], [700, 1640, 1.95, -1], gapClose(t, { ...EYE, her: { expr: "g_whisper", look: [.7, .4] }, cx: 700, thumb: q, hy: 1430 + 14 * q, shake: .4 })); } return mv(x, [600, 1040, 1.0, -2], [570, 1140, 1.18, 1], gapClose(t, { ...EYE, her: { expr: "g_whisper", look: [.7, .4] }, cx: 700, thumb: 0, hy: lerp(1560, 1430, g), shake: .15 }));
}
function s15(t, x) {
  const n = pulse(t, x.cue.nod15, .4) + .6 * pulse(t, x.cue.nod15 + .4, .3);
  if (x.framing === "A") { const H = P.night({ x: 600, y: 2560, k: 480, t, view: .1, dir: -1, head: { yaw: -26, pitch: 6 + 8 * ss((x.fs - 1.1) / .3), expr: { from: "dread", to: "brave", u: ss((x.fs - .6) / .5) }, look: [-.8, .5] }, armL: { x: 250, y: 1980, pose: "hold" } }); return mv(x, [560, 1130, 1.0, 2], [610, 980, 1.3, -1.5], fill("M-400 -400H1500V2400H-400Z", c("#3b4a49")) + nearPost(t, 780, 340, { lines: [1080, 1190, 1300, 1410, 1520, 1630], last: 800 }) + SE.paperDoor(-700, -300, 760, 2700, { seed: 17, patch: false, handle: 0 }) + fill("M60 -400H190V2400H60Z", "#040609") + SE.board([[190, -400], [262, -400], [262, 2400], [190, 2400]], { seed: 25, n: 20, w: 8 }) + H.all + lampUp(t, .8)); }
  return mv(x, [640, 1230, 1.24, -1], [650, 1260, 1.4, 1], gapClose(t, { ...EYE, her: { expr: "g_whisper", look: [.7, .4] }, thumb: .5 + .5 * Math.sin((t - x.cue.thumb15) * 6), hy: 1430 + 8 * n }));
}
// ---------- 16: the door
function s16(t, x) {
  const s = x.s, u = x.fu, po = Math.max(...x.cue.po16.map((q) => pulse(t, q, .34)));
  if (x.framing === "C") {   // Haru at the post: only his eyes go up, and up; the light turns blue; her shadow goes over him
    const w = ss(x.fs / 1.0), H = P.night({ x: 560, y: 2600, k: 500, t, view: .06, dir: -1, tremble: .3, head: { yaw: -10, pitch: -4 - 10 * w, expr: { from: "brave", to: "dread", u: ss(x.fs / .3) }, look: [-.35, lerp(.2, -1, w)] } }); return mv(x, [560, 1060, 1.1, -1], [560, 1010, 1.3, 1.5], nearPost(t, 740, 340, { lines: [1130, 1240, 1350, 1460, 1570, 1680], last: 840 }) + H.all + lampUp(t, .45) + `<g transform="translate(${I.R1(lerp(1500, -100, w))} 0)">${soft(fill(sp([[-200, -500], [260, -500], [420, 300], [330, 1000], [420, 2500], [-300, 2500], [-160, 900]]), "#02060e", .46), 40)}</g>`); }
  const b = x.framing === "B" ? ss((t - x.cue.under16) / 1.3) : 0, hL = ss((t - x.cue.hands16[0] + .3) / .3), hR = ss((t - x.cue.hands16[1] + .3) / .3), sw = Math.sin(t * 1.2) * 10, C1 = [[430 + sw, 200], [990 + sw, 200], [1000, 900], ...I.hem([950 + sw, 1500], [490 + sw, 1490], 6, 9, 54, sw), [440, 900]];
  const cl = TA.cloth(C1, { low: T("#9fb0c4", 1), stains: [[620, 900, 50, 90, .4], [840, 1200, 60, 60, .4]], folds: [[[[560, 260], [540, 800], [580, 1480]], 9], [[[720, 260], [740, 800], [700, 1520]], 9], [[[880, 260], [860, 900], [900, 1460]], 9], [[[640, 300], [650, 800], [630, 1400]], 7, "s"]] });
  const lg = (X, q) => { const L = TA.longLimb([[X, 1400], [X + 10, 1590], [X + q * 6, 1748]], [34, 26], { side: q }), F = TA.foot(X + q * 6, 1762, 1.05, q); return L.ink + F.ink + L.body + F.body; };
  const D = SE.doorway({ t, inside: "" }), body = soft(fill(sp([[520, 1762], [920, 1762], [900, 1800], [540, 1800]]), "#02060c", .6), 14) + lg(600, -1) + lg(830, 1) + clip("M440 330H980V1740H440Z", cl + fill(sp(C1), "#02060e", .28));   // her feet stand on the mats, in front of the sill
  const hand = (X, q, h) => { const w = [lerp(X - q * 120, X - q * 34, h), 760], H = reach([X - q * 104, 560], w, -82 * q, 1.0, ["hang", "grip", h], { t, side: q, flip: q > 0, owner: q > 0 ? "tall.R" : "tall.L", wave: .3, mid: [X - q * 128, 680] }); return clip(q < 0 ? "M100 300H1100V1000H100Z" : "M440 300H1300V1000H440Z", H.svg + TA.sleeve([[X - q * 84, 340], [X - q * 92, 440], [X - q * 102, 540]], [[0, 88], [.5, 78], [1, 60]], q, [X - q * 103, 556, 4 * q, 60], [[.2, .7, -.5, .2, 8], [.4, .9, .5, .1, 7]], 0)); };
  // the head comes in under the frame, then the shoulder, then far too much back
  let front = ""; if (b > 0) { const f = TA.face({ x: lerp(700, 676, b), y: lerp(150, 850, b), k: lerp(.7, 1.02, b), bow: .9 * (1 - sm(.55, 1, b)), roll: lerp(-14, 6, b), turn: -.2, look: [-.8, .6], po, t, warm: 0, strands: 8 }), n = TA.neck([[760, lerp(200, 330, b)], [880, lerp(220, 440, b)], [930, lerp(260, 640, b)], [880, lerp(280, 960, b)], [f.jaw[0] + 60, f.jaw[1] + 40], [f.jaw[0] - 30, f.jaw[1]]], 62, 46, { t, side: -1, knob: 1.02 }), h2 = lerp(312, 600, b), bk = TA.cloth([[470, 300], [960, 300], [968, lerp(306, 460, b)], [880, h2 - 20], [700, h2 + 10], [540, h2 - 30], [462, lerp(306, 440, b)]], { stains: [[640, 420, 50, 30]], folds: [[[[500, 360], [660, 420], [860, 380]], 8], [[[560, h2 - 60], [700, h2 - 30], [860, h2 - 70]], 8]], y0: 300, y1: 620 }); front = clip("M100 338H1100V1900H100Z", n.ink + n.body + bk + f.back + f.front); }
  const all = D.back + body + D.front + hand(440, -1, hL) + hand(984, 1, hR) + front + `<g>${SE.lantern(150, 1800, 78, .5, t)}</g>` + SE.night({ t, k: .5, x: 150, y: 1800, r: 1200, dark: .45 });
  return x.framing === "A" ? mv(x, [640, 1010, 1.06, 1.5], [660, 960, 1.2, -1], all) : mv(x, [660, 960, 1.2, -1], [640, 780, 1.44, 1.5], all, { ease: true });
}
// ---------- 17, 18
const night2 = { k: .6, dark: .42 };
function s17(t, x) {
  const s = x.s, f = ss(s / .75), jt = x.cue.joints17.reduce((a, q) => a + hit(t, q, .07), 0) * 5;
  if (x.framing === "A") return mv(x, [540, 965, 1.02, -.4], [560, 1000, 1.14, .4], room1(t, { set: { lampK: .55, closet: .3 }, night: night2, pdy: lerp(-300, -70, f), haru: { stretch: .4, tremble: .2, head: { expr: "dread", yaw: -20, pitch: -12, look: [-.5, -1], press: 0 } }, tall: { warm: .4, strands: 9, drop: lerp(-260, 0, f) + jt, head: { x: lerp(520, 415, f), y: lerp(360, 860, ss((s - .05) / .8)), roll: lerp(30, 0, f), turn: .3 }, aL: { y: lerp(1300, 1590, f), wave: 1.4 }, aR: { y: lerp(700, 942, f) + jt } } }));
  return mv(x, [540, 960, 1.04, 3], [520, 940, 1.2, -2], above(t, { x: 510, y: lerp(740, 800, x.fu), k: lerp(1.6, 1.8, x.fu), roll: lerp(-5, 8, ss(x.fu)), turn: -.1, nod: .3, look: [0, .8], strands: 9, warm: .4 }) + veil("#0a1a34", .16));
}
function s18(t, x) {
  const u = x.fu;
  if (x.framing === "A") { const H = P.night({ x: 580, y: 2560, k: 480, t, view: .06, dir: -1, tremble: .25, head: { yaw: -14, pitch: -5, expr: { from: "dread", to: "mask", u: ss(x.fs / .7) }, look: [-.3, -.8], blink: pulse(t, x.f0 + .8, .16) }, armL: { x: 330, y: 2010, pose: "fist" } }); return mv(x, [570, 1060, 1.06, 1], [580, 1030, 1.2, -1], nearPost(t, 780, 340, { lines: [1130, 1240, 1350, 1460, 1570, 1680], last: 850 }) + H.all + lampUp(t, .6)); }
  if (x.framing === "B") { const b = ss(x.fs / .9), H = P.night({ x: 540, y: 1560, k: 470, t, glow: 1, bend: b, tremble: 1.6 * b, head: { expr: "mask" }, armL: { x: 340, y: 1100, pose: "fist" }, armR: { x: 740, y: 1100, pose: "fist" } }); return mv(x, [540, 1330, 1.12, -1], [540, 1330, 1.36, 1], fill("M-400 -400H1500V1500H-400Z", c("#3b4a49")) + SE.board([[770, -400], [1060, -400], [1060, 1520], [770, 1520]], { b: "#a98a5c", l: "#d0b07c", k: "#5e4527", seed: 42, n: 60, knots: 3, w: 8 }) + SE.board([[60, -400], [150, -400], [150, 1520], [60, 1520]], { seed: 25, n: 20, w: 8 }) + fill("M-400 -400H60V1520H-400Z", "#040609") + SE.tatami([[-400, 1490], [1500, 1490], [1500, 2400], [-400, 2400]], 0) + H.all + SE.lantern(190, 1740, 150, .7, t) + SE.night({ t, k: .9, x: 190, y: 1740, r: 1300, dark: .3 })); }
  if (x.framing === "C") return mv(x, [530, 1120, 1.24, -1], [520, 1100, 1.4, 1], pastGirl(t, x.fs + .35, 1));   // just like she had
  // the pencil goes down past the last line, past yesterday, until it finds hair
  const [d0, d1] = [x.f0, x.cue.touch18], dn = ss((t - d0) / Math.max(.4, x.t1 - .3 - d0)), y = lerp(560, 1180, dn), H = P.night({ x: 600, y: 2640, k: 480, t, bend: 1, tremble: .8, view: .06, dir: -1, head: { yaw: -14, pitch: -6, expr: "mask", look: [.1, -1], press: sm(.85, 1, dn) } }), pen = penArm(t, 610, y - 40, 1.9); void d1;
  return mv(x, [580, 900, 1.06, 1.5], [590, 1060, 1.2, -1], nearPost(t, 720, 340, { lines: [860, 960, 1060, 1160, 1260, 1360, 1460, 1560], last: 640 }) + H.all + pen.svg + lampUp(t, .6));
}
// ---------- 19, 20: from the closet; her face lies on its side in front of his
function eye2eye(t, o) {
  const G = SE.gap({ t, lampK: .6, slide: o.slide ?? .1, lx: 420, ly: 1780 }), S = TA.side({ t, warm: .35, strands: 10, ...o.tall, head: { x: 640, y: 1165, k: .84, roll: 82, look: [-.3, 0], ...o.head } });
  const H = P.night({ x: 312, y: 1716, k: 190, t, bend: 1, tremble: .9, view: .5, dir: 1, ...o.haru, head: { yaw: 52, pitch: 0, look: [.9, 0], ...o.haru?.head } });
  return G.back + S.back + H.all + S.head + S.arm + (o.over ?? "") + G.lamp + SE.night({ t, k: .7, x: 420, y: 1780, dark: .4 }) + G.door;
}
function s19(t, x) {
  const r = ss((t - x.cue.turn19) / .9), h = ss((t - x.cue.hole19[0]) / .9);
  if (x.framing === "A") return mv(x, [540, 1000, 1.04, 0], [560, 1090, 1.3, 2], eye2eye(t, { head: { roll: lerp(8, 82, r), x: lerp(740, 742, r), y: lerp(980, 1165, r), k: .84 }, haru: { head: { expr: { from: "mask", to: "holdBreath", u: r } } } }), { ease: true });
  return mv(x, [600, 1160, 1.5, 2], [590, 1170, 1.7, -2], eye2eye(t, { head: { roll: 82 + 2 * Math.sin(t * 2), long: h, smile: 1 - h, x: lerp(742, 800, h) }, haru: { head: { expr: "dread", look: [.95, .05] } } }));
}
function s20(t, x) {
  if (x.framing === "A") { const sw = pulse(t, x.cue.swallow20, .3); return mv(x, [590, 1170, 1.7, -2], [540, 1195, 1.92, 1], eye2eye(t, { head: { long: 1 - .15 * ss(x.fs), smile: 0, roll: 82 + 2 * Math.sin(t * 2) * (1 - ss(x.fs)), x: 800 }, haru: { head: { expr: { from: "dread", to: "liar", u: ss((x.fs - .2) / .3) }, talk: x.talk("L24", t), look: [.95, lerp(0, -.3, ss(x.fs))], pitch: 3 * sw, dy: .02 * sw } } })); }
  const h = ss((t - x.cue.shut20) / .8); return mv(x, [560, 1150, 1.62, 1], [570, 1090, 1.4, -1], eye2eye(t, { head: { long: .85 * (1 - sm(0, .7, h)), po: 1 - sm(.7, .97, h), smile: lerp(-.1, .5, h), roll: lerp(82, 58, h), x: lerp(800, 742, h), y: lerp(1165, 1080, h) }, haru: { head: { expr: "liar", look: [.95, -.2] } } }));
}
// ---------- 21
function s21(t, x) {
  if (x.framing === "A") { const p = pulse(t, x.cue.press21, .5), r = ss((x.fs - .5) / .4); return mv(x, [660, 1330, 1.3, 2], [540, 1000, 1.12, -1.5], gapClose(t, { ...EYE, her: { expr: { from: "g_fear", to: "g_relief", u: r }, look: [.6, .3] }, thumb: p, hy: 1440 + 10 * p, shake: .5 * (1 - r), lampK: .5 })); }
  if (x.framing === "B") {   // low over the mats: two bare feet and wet white cloth go away from him to the door
    const st = x.cue.steps21, a = st.map((q) => ss((t - q + .34) / .34)), fx = [lerp(270, 640, a[0]) + 330 * a[2], lerp(520, 800, a[1])], lf = [pulse(t, st[0] - .34, .34) + pulse(t, st[2] - .34, .34), pulse(t, st[1] - .34, .34)], hip = (fx[0] + fx[1]) / 2 + 20;
    const leg = (X, l, q) => { const L2 = TA.longLimb([[hip + q * 24, 380], [hip + q * 24 + 80, 760], [X - 6, 1130 - 90 * l], [X, 1330 - 110 * l]], [56, 40], { J: [[.44, 1.45]], side: -1 }), F = TA.foot(X, 1352 - 110 * l, 1.7, 1, { lift: l }); return L2.ink + F.ink + L2.body + F.body; }, sw = 14 * Math.sin(t * 3);
    const H = P.night({ x: 40, y: 1590, k: 330, t, bend: 1, tremble: .8, view: .4, dir: 1, head: { yaw: 50, expr: "brave", look: [.9, -.2] } }), sk = TA.cloth([[hip - 300, -200], [hip + 320, -200], [hip + 330 + sw, 400], ...I.hem([hip + 300 + sw * 2, 800], [hip - 300 + sw * 2, 840], 7, 11, 70, sw), [hip - 320 + sw, 400]], { stains: [[hip - 120, 660, 70, 80, .5], [hip + 160, 500, 50, 80, .3]], folds: [[[[hip - 160, 0], [hip - 170, 400], [hip - 190, 800]], 11], [[[hip + 20, 0], [hip + 10, 420], [hip + 30, 800]], 11], [[[hip + 180, 0], [hip + 200, 420], [hip + 220, 780]], 11], [[[hip - 60, 200], [hip - 70, 500], [hip - 60, 780]], 8, "h"]], y0: -200, y1: 860 });
    const back = fill("M-400 -400H1600V1240H-400Z", c("#3b4a49")) + soft(fill("M-400 -400H1600V500H-400Z", c("#16202a"), .9), 80) + fill("M1010 -400H1330V1250H1010Z", "#030509") + SE.board([[930, -400], [1016, -400], [1016, 1250], [930, 1250]], { b: "#5a4630", seed: 33, n: 20, w: 8 }) + SE.board([[1320, -400], [1400, -400], [1400, 1250], [1320, 1250]], { b: "#5a4630", seed: 35, n: 20, w: 8 }) + SE.tatami([[-400, 1240], [1600, 1240], [1600, 2400], [-400, 2400]], 0) + SE.board([[-400, 1600], [-400, 1640], [1600, 1640], [1600, 1600]], { b: "#4a3d28", seed: 51, n: 8, w: 6 });
    return mv(x, [500, 1010, 1.06, 1.5], [660, 1040, 1.2, -1.5], back + soft(fill(sp([[fx[0] - 100, 1530], [fx[1] + 260, 1520], [hip + 500, 1640], [hip - 300, 1660]]), "#02060c", .6), 20) + leg(fx[1], lf[1], 1) + leg(fx[0], lf[0], -1) + sk + H.all + lampUp(t, .5, 100, 1900, 1500)); }
  const o = ss((t - x.f0 - .15) / .3); return mv(x, [600, 1040, 1.06, -2], [520, 880, 1.56, 2], gapClose(t, { ...EYE, gl: 300, her: { expr: { from: "g_relief", to: "g_fear", u: o }, look: [lerp(.2, 1, o), 0] }, hy: 1500, lampK: .45, shake: .3 * o }) + soft(fill(sp([[760, -400], [1500, -400], [1500, 2400], [960, 2400], [840, 1200]]), "#02060c", .6), 40));
}
// ---------- 22: the pencil
function s22(t, x) {
  const [a0, a1] = x.cue.scratch22, u = clamp((t - a0) / (a1 - a0)), B = x.framing === "B", [n0, n1] = x.cue.new22, dn = B ? ss((t - x.f0) / (n0 - x.f0)) : 0, nu = clamp((t - n0) / Math.max(.3, n1 - n0 - .25)), LY = 640, NY = 1560, zig = Math.sin(u * 9 * Math.PI) * 300;
  const tipx = B ? (nu > 0 ? lerp(300, 890, nu) : lerp(860, 300, dn)) : lerp(200, 860, clamp(u + .13 * Math.sin(u * 26))), py = B ? (nu > 0 ? NY + 20 : lerp(LY + 20, NY + 20, dn) + 10 * Math.sin(t * 9) * (1 - dn)) : LY + 24 + 58 * Math.sin(u * 44), S0 = 1.75, hd = penArm(t, tipx - 118 * S0, py, S0);
  const lines = [860, 990, 1120, 1250, 1380, 1700, 1830, 1960].map((y, i) => br([[200, y], [420, y - 6 + 9 * hash(i)], [660 + 60 * hash(i * 3), y + 4]], 24, SE.red(), .92, .5)).join(""), s = SE.postClose({}) + SE.dbl(180, 890, LY, .85, 1, 34) + SE.scratch(170, 900, LY + 30, B ? 1 : u, 24, 2.2) + lines + SE.dbl(180, 890, NY, 1, nu, 34) + hd.svg + SE.night({ t, k: .6, x: 540, y: 2300, r: 2000, dark: .4 });
  return B ? mv(x, [540, 760, 1.08, 2], [540, 1400, 1.22, -1.5], s, { ease: true, u: ss((t - x.f0) / (n0 - x.f0 + .2)) }) : mv(x, [530, 760, 1.12, -2], [550, 720, 1.3, 1], s);
}
function s23(t, x) {
  if (x.framing === "A") return mv(x, [500, 1150, 1.02, -2], [540, 860, 1.5, 2], gapClose(t, { gl: 190, gr: 800, hk: 700, hyd: 880, her: { yaw: 22, expr: { from: "g_fear", to: "g_far", u: ss((x.fs - .9) / .4) }, look: [.6, .9], pitch: 6 }, hands: false, lampK: .55, star: false }));
  const sb = Math.sin(t * 13) * .012 * ss((t - x.cue.sob23 + .4) / .3), m = P.mitt(600, 1400 + sb * 500, 172, 2.9, "flat", { old: true, owner: "gran.mouth", w: 9 }), F = ["#1c2340", "#262e50", "#36416a", "#414d78", "#5c6a9a"].map(p0), sl = I.limb([[430, 2200], [530, 1780], [598, 1430]], [[0, 190], [.7, 150], [1, 120]], { S: F, w: 9, cap: 0 }), h = ss(x.fs / .5);
  return mv(x, [540, 860, 1.5, 2], [530, 1060, 1.12, -1.5], gapClose(t, { gl: 190, gr: 800, hk: 700, hyd: 880 + sb * 700, her: { yaw: 20, expr: { from: "g_far", to: "g_cry", u: ss(x.fs / .45) }, look: [lerp(.6, .4, ss(x.fs / .4)), .8], pitch: 8, tears: clamp(x.fs * .8) }, inHand: `<g transform="translate(0 ${I.R1((1 - h) * 500)})">${m.ink + m.body + sl.ink + sl.body + line(pl([sl.at(1, 1), sl.at(1, -1)], false), 9)}</g>`, hands: false, lampK: .55, star: false }));
}
// ---------- 24, 25: the camera of picture 1
const eyeIn = (t, e) => { const G = P.HEADS({ who: "gran", x: 508, y: 1376, k: 176, yaw: -14, t, expr: "g_cry", tears: 1, look: [-.8, -.4], ...e }), F = ["#262e50", "#33406a", "#414d78", "#414d78", "#5c6a9a"].map(p0), sh = I.limb([[500, 1800], [505, 1600], [508, 1470]], [[0, 150], [.55, 140], [1, 60]], { S: F, w: 6 }), m = P.mitt(452, 1560, 168, .95, "hold", { old: true, owner: "gran.door", w: 5 }), sl = I.limb([[470, 1780], [462, 1640], [452, 1572]], [[0, 52], [1, 40]], { S: F, w: 6, cap: 0 }); return clip("M60 938H600V1690H60Z", G.back + sh.ink + sh.body + G.front + m.ink + m.body + sl.ink + sl.body); };
function s24(t, x) {
  const po = Math.max(...x.cue.po24.map((q) => pulse(t, q, .26))), u = x.fu, A = x.framing === "A", nd = Math.sin(t * 1.7);
  const R = room1(t, { set: { lampK: .5, closet: .56, last: NEWL, old: 1062, lines: 7, inside: eyeIn(t) }, night: { ...night2, dark: .38 }, pdx: 4, pdy: 86, haru: { bend: 1, tremble: .7, head: { expr: "brave", yaw: -30, pitch: -10, look: [-.6, -.8], press: 1 } }, tall: { warm: .3, strands: 12, head: { x: 326 + 8 * nd, y: 1240 + 6 * Math.sin(t * 1.1), k: .82, roll: lerp(-6, -12, ss(x.s / 3)), turn: .85, nod: .1, look: [1, .2], po }, aL: { x: 150, y: 1610, wave: .8 }, aR: { y: 1098, x: 744, wave: .5 } } });
  if (A) return mv(x, [540, 965, 1.02, .4], [530, 1010, 1.1, -.4], R);
  if (x.framing === "B") return mv(x, [440, 1290, 2.0, -1], [450, 1300, 2.3, 1.5], R);
  if (x.framing === "D") return mv(x, [716, 1200, 3.1, -1], [706, 1210, 3.6, 1], R);   // the new line, exactly at his hair
  return mv(x, [660, 1260, 2.1, 1.5], [690, 1230, 1.72, -1], R);
}
function s25(t, x) {
  const [r0, r1] = x.cue.rise25, rv = clamp((t - r0) / (r1 - r0)), n = 7, st = Math.floor(rv * n), up = rv >= 1 ? 1 : (st + ss((rv * n - st) / .62)) / n, sl = ss((t - x.cue.slide25) / .5), out = ss((t - x.cue.slide25 - .25) / .9), ps = ss((t - x.cue.push25) / .45), [m0, m1] = x.cue.smile25, sm1 = ss((t - m0) / (m1 - m0)), back = ss((t - m0 - .1) / .8), jt = rv > 0 && rv < 1 ? Math.sin(t * 40) * 1.4 : 0;
  const k = 186, gx = lerp(540, 682, out) + jt, A = SE.attic({ t, lampK: .55, closet: lerp(.56, 1, sl), last: NEWL, old: 1062, lines: 7 }), B = TA.arch({ t, warm: .35, strands: 12, head: { x: lerp(326, 306, ss(x.s / .9)) - 30 * back, y: lerp(1240, 1000, ss(x.s / 1.0)) - 12 * back, k: .84, roll: lerp(-12, 4, ss(x.s / 1.1)) - 5 * back, turn: .8, nod: 0, look: [1, lerp(.6, 0, up)], smile: lerp(1, -.75, sm1), brow: lerp(.35, 0, sm1), lid: lerp(.22, 0, sm1) }, aL: { x: 130, y: 1620, wave: .5 }, aR: { x: lerp(744, 960, ps), y: lerp(1098, 820, ps), pose: ["pencil", "hang", ps], wave: .8 } });
  const tk = x.talk("L30", t), G = P.gran({ x: gx, y: 1766, k, dir: -1, t, up, lit: -1, head: { yaw: lerp(-46, -74, up), pitch: lerp(-10, -1, up), expr: up < .25 ? { from: "g_cry", to: "g_effort", u: out } : rv < .95 ? "g_effort" : tk > .05 || t > x.at("L30") ? "g_say" : "g_stand", talk: tk, look: [-.9, lerp(-.8, 0, up)], tears: 0 }, armF: { x: gx - lerp(60, 96, up), y: lerp(1590, 1440, up), pose: "fist" }, armN: rv > .02 ? { x: gx + lerp(70, 4, up), y: lerp(1560, 1400, up), pose: "fist" } : { x: lerp(gx - 40, 830, ps), y: lerp(1500, 1530, ps), pose: "flat", ang: -40 } });
  const H = P.night({ x: lerp(700, 936, ps) + 10 * pulse(t, x.cue.push25, .5), y: 1764, k: 171, t, bend: .6 * (1 - ss((t - r0) / 1)), view: .4, dir: -1, head: { yaw: -46, pitch: lerp(0, -16, up), expr: up > .3 ? "awe" : "dread", look: [-.7, lerp(-.4, -1, up)] }, armL: ps > .6 ? { x: 822, y: 1512, pose: "hold", ang: 50 } : undefined, armR: ps > .6 ? { x: 838, y: 1560, pose: "hold", ang: 60 } : undefined });
  const pen = (() => { const q = t - x.cue.push25; if (q < 0) return TA.pencil(680, 1217, 1, 230); const f = clamp(q / .5), y = lerp(1217, 1850, f * f), X = lerp(680, 560, f) - 150 * ss((q - .5) / 1.2); return y > 1845 ? "§" + TA.pencil(X, 1850, 6 + 4 * Math.sin(q * 6) * Math.max(0, 1 - q), 200, { w: 22 }) : TA.pencil(X, y, 1 + 300 * f, 230); })();
  const all = A.back + B.back + (sl < 1 && out < .15 ? "" : "") + H.all + B.arm + (pen[0] === "§" ? "" : pen) + B.head + G.all + A.lamp + (pen[0] === "§" ? pen.slice(1) : "") + SE.night({ t, ...night2, dark: .38 });
  if (x.framing === "A") return mv(x, [540, 965, 1.02, .4], [540, 1090, 1.2, -.4], all, { ease: true });
  if (x.framing === "B") return mv(x, [520, 1330, 1.45, -1], [480, 1090, 1.62, 1], all, { u: ss((t - x.f0) / (r1 - x.f0)) });
  return mv(x, [480, 1090, 1.62, 1], [450, 1016, 1.9, 0], all, { ease: true });
}
const MAP = { 13: s13, 14: s14, 15: s15, 16: s16, 17: s17, 18: s18, 19: s19, 20: s20, 21: s21, 22: s22, 23: s23, 24: s24, 25: s25 };
export const HAS = Object.keys(MAP).map(Number);
export const draw = (n, t, x) => MAP[n](t, x);
