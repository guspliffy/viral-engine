// "The Yellow Weasel": shots 1 to 13. draw(shot, t, x) -> svg of one picture; x = the board's kit. Opus 5.6, 28 Dec 2026.
import * as YW from "./legend-yel-look.mjs";
import * as S from "./legend-yel-set.mjs";
import * as Z from "./folklore/cast/yel-weasel.mjs";
import * as P from "./folklore/cast/yel-people.mjs";
const { cam, K, sm, ss, lerp, clamp, hash, rect, glow, puff, breathing, fog, grp, brush, brushD, fillP, line, oval, curve, cv, mix, INK, Y, L, D2R, L2, shake, hit, R1 } = YW;
export const HAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
const sw = (t, a, p = 1.7, q = 0) => a * Math.sin(t * p + q);
// how far his jaw hangs: speaks between .3 and 1, never closes quite
export const speak = (x, id, t, lo = .34) => lerp(lo, 1, Z.jawAt((q) => x.talk(id, q), t));
// he behind the glass. o: hx, hy, k, yaw, pitch, roll, jaw, by (pit of the neck), bx, paw, hands: [[x, y, a], [x, y, a]], lift, hat, hatAt
export function atGlass(o, t) {
  const k = o.k ?? 205, h = Z.wHead({ x: o.hx, y: o.hy, k, yaw: o.yaw ?? 12, pitch: o.pitch ?? 2, roll: (o.roll ?? -13) + sw(t, .8, 1.1), jaw: o.jaw ?? .5, t, dark: o.dark ?? 1, under: .55, hat: o.hat, look: o.look }), bk = k * 1.12, b = Z.wTorso({ x: o.bx ?? o.hx + 210, y: (o.by ?? o.hy + 410) + sw(t, 3, 1.4), k: bk, head: h.neck, t }), H = o.hands ?? [[285, 1180, -104], [850, 1330, -96]];
  const el = o.el ?? [[H[0][0] + 115, H[0][1] + 215], [H[1][0] + 160, H[1][1] + 130]], a1 = Z.wArm({ S: b.sh.L, W: H[0].slice(0, 2), k: bk, el: el[0], a: H[0][2], flip: true, id: "L", sd: 1, lift: o.lift?.[0], paw: o.paw, pose: o.pose }), a2 = Z.wArm({ S: b.sh.R, W: H[1].slice(0, 2), k: bk, el: el[1], a: H[1][2], id: "R", sd: 2, lift: o.lift?.[1], paw: o.paw, pose: o.pose });
  return { body: b.svg, arms: a1.svg + a2.svg, head: h.svg, svg: b.svg + (o.headLast === false ? h.svg + a1.svg + a2.svg : a1.svg + a2.svg + h.svg), h, b, a1, a2 };
}
const back = (t, o = {}) => P.person({ who: "mei", x: 540 + sw(t, 3, 1.2), y: 1560 + sw(t, 4, 2.2), k: 150, yaw: 180 + (o.dy ?? 0), roll: o.roll ?? sw(t, 1, .8), t });
const paneFog = (t, a = 1) => fog(540, 1330, 250 + 60 * (.5 + .5 * Math.sin(t * 2.7)), a * (.45 + .4 * Math.sin(t * 2.7)), 3);
const night = (t, o = {}) => S.field({ t, moon: false, ...o });
const roomFace = (t) => S.clay(-300, -300, 1400, 2300, 14) + S.corn(150, 340, 9, t, 1.5) + S.garlic(960, 300, 8, t, 1.5) + (Y.lamp > .1 ? glow(540, 1900, 1100, "#ff9a3c", .5) : "");
// the coughing sleeve of Grandma, always the same movement: u 0..1
export function granCough(o, t, u) { const p = P.person({ ...o, who: "gran", t, roll: (o.roll ?? 0) + 5 * u + 3 * u * Math.sin(t * 38), pitch: (o.pitch ?? 0) + 10 * u, y: o.y + 14 * u, expr: "cough", expr2: o.expr, exprU: 1 - u, talk: Math.max(o.talk ?? 0, 0) }), m = p.at.mouth, S0 = o.side === "L" ? p.sh.L : p.sh.R, e = o.side === "L" ? -1 : 1, q = u * (1 - u), W = [lerp(S0[0] + e * .28 * o.k, m[0] + e * .5 * o.k, u) + e * .9 * q * o.k, lerp(S0[1] + 2.5 * o.k, m[1] + .34 * o.k, u)], el = [S0[0] + e * lerp(.5, .95, u) * o.k, S0[1] + lerp(1.3, .95, u) * o.k], a = P.arm({ who: "gran", S: S0, W, el, k: o.k, id: "c", hand: { pose: "fist", a: lerp(80, e > 0 ? 190 : -10, u) } }); return { ...p, arm: a.over }; }
const DRAW = {
  1: (t, x) => { const j = Math.max(speak(x, "L01", t, .5), 1 - sm(0, .16, t)), z = K([[0, 1.03], [2.4, 1.12]], x.s), w = atGlass({ hx: 470 + sw(t, 5), hy: 590 - 8 * x.s, jaw: j, roll: -13 + 2.5 * sm(.3, 1.6, x.s) }, t);
    return cam(540, lerp(900, 870, x.fu), z, S.pane({ t, view: night(t) + w.svg, on: paneFog(t) }) + back(t).svg); },
  2: (t, x) => {
    if (x.framing === "A") { const c = x.cue.creak2, p = 5 * Math.sin(t * 9) * (hit(t, c[0], .2) + hit(t, c[1], .2)), hv = (X, Y0, a, f, id, el) => Z.wArm({ S: [f ? X - 200 : X + 260, 2500], W: [X, Y0 + p], k: 330, el, a, flip: f, hs: 1.75, fat: .62, sleeve: false, sd: f ? 1 : 2, id });
      const w1 = hv(300, 1290, -98 + p * .15, true, "L", [330, 1980]), w2 = hv(800, 1450, -84 - p * .15, false, "R", [900, 2100]);
      return cam(540, 1180, K([[0, 1.08], [2.2, 1.22]], x.fs), night(t) + rect(-300, -300, 1700, 2500, "#050818", .35) + w1.svg + w2.svg + S.frost(0, 0, 1080, 1920, .7, t) + `<g style="mix-blend-mode:screen">${glow(540, 1950, 900, "#ff8a28", .42)}</g>`); }
    const k = 190, u = sm(.15, 1.0, x.fs), p = P.person({ who: "tailor", x: 540, y: 690, k, yaw: 6, pitch: 8 * u, roll: sw(t, 1.2, 1.3), expr: "sad", t, look: [0, .6 * u] }), W = [[352, lerp(1420, 1300, u)], [728, lerp(1420, 1300, u)]], q = 3 * Math.sin(t * 7) * u;
    const ar = (i, b) => P.arm({ who: "tailor", S: i ? p.sh.R : p.sh.L, W: [W[i][0], W[i][1] + (i ? q : -q)], k, bend: b, id: i ? "R" : "L", hand: false, cuff: false }).svg + P.sewn(W[i][0], W[i][1] + (i ? q : -q), i ? 116 : 64, k * 1.15, t);
    return cam(540, 1010, K([[0, 1.06], [1.8, 1.2]], x.fs), S.tailorDoor({ t }) + p.back + p.body + P.tapeM(p.X, k) + ar(0, 1) + ar(1, -1) + p.head + breathing(t, p.at.mouth[0], p.at.mouth[1], k * 1.1, .7, .9, 2.0, .6)); },
  3: (t, x) => meiGlass(t, x, { expr: "calm", expr2: "proud", exprU: sm(.2, .6, x.s), talk: x.talk("L03", t), z: [1, 1.07] }),
  4: (t, x) => {
    if (x.framing === "A") { const u = sm(.1, 1.3, x.s), w = atGlass({ k: lerp(205, 262, u), hx: lerp(470, 480, u), hy: lerp(590, 640, u), jaw: speak(x, "L04", t), roll: lerp(-11, -20, u), hands: [[265, 1215, -104], [860, 1330, -92]], by: lerp(1000, 1120, u), bx: lerp(680, 730, u) }, t); return cam(540, lerp(900, 850, u), 1.06, S.pane({ t, view: night(t) + w.svg, on: paneFog(t) }) + back(t).svg); }
    const lf = x.cue.taps4.map((c) => { const q = (t - c) / .15; return q > -1 && q < 0 ? Math.sin(Math.PI * (q + 1)) ** .7 : 0; }), k = 430, W = [330, 1640], lift = [lf[1], lf[2], lf[3], lf[4]], a = Z.wArm({ S: [-60, 2700], W, k: 300, el: [180, 2280], a: -86, hs: 2.3, fat: .7, sleeve: false, sd: 2, lift, id: "R" }); void k; let r = ""; x.cue.taps4.forEach((c, i) => { const q = t - c; if (i > 0 && q > 0 && q < .5) { const p = a.tip[i - 1]; r += `<circle cx="${R1(p[0])}" cy="${R1(p[1])}" r="${R1(40 + 190 * q)}" fill="none" stroke="#dce8ff" stroke-width="${R1(7 * (1 - q * 2))}" opacity="${R1(.7 * (1 - q * 2))}"/>`; } });
    const h = Z.wHead({ x: 640, y: 700, k: 330, yaw: -8, roll: -12, jaw: .4, t, dark: 1, under: .4, look: [-.5, .7] });
    return cam(540, 960, K([[0, 1.02], [1.2, 1.08]], x.fs), night(t) + rect(-300, -300, 1700, 2500, "#050818", .3) + h.svg + a.svg + r + S.frost(0, 0, 1080, 1920, .7, t) + `<g style="mix-blend-mode:screen">${glow(560, 1980, 900, "#ff8a28", .4)}</g>`); },
  5: (t, x) => {
    if (x.framing === "C") return meiGlass(t, x, { expr: "curious", expr2: "proud", exprU: sm(.1, .7, x.fs), z: [1.1, 1.18], hands: false, tilt: 5 });
    const B = x.framing === "B", o = B ? sm(0, .5, x.fs) : 0, bw = B ? sm(.25, 1.0, x.fs) : 0, k = 196, hx = 500, hy = lerp(620, 850, bw), w = atGlass({ k, hx, hy, yaw: 6, pitch: 34 * bw, roll: lerp(-8, 4, bw) + 3 * Math.sin(t * 1.4) * (1 - bw), jaw: .3, hands: [[300, 1200, -98], B ? [lerp(800, 730, o), lerp(1230, 1080, o), lerp(-90, -120, o)] : [800, 1230, -90]], paw: true, by: 1010 + 60 * bw, bx: 640, hat: !B, dark: 1 }, t);
    const ht = B ? Z.hat({ x: lerp(w.h.at(-.05, -.74, -.05)[0], 740, o), y: lerp(w.h.at(-.05, -.74, -.05)[1], 1010, o), k: k * .95, a: lerp(-17, 14, o) }) : "";
    return cam(540, 900, K([[0, 1.02], [3, 1.09]], x.fs), S.pane({ t, view: night(t, { moon: true, mx: 860, my: 270 }) + S.flakes(t, 70, .75, 3) + w.svg + ht + S.flakes(t, 34, .95, 9, 1.8), on: paneFog(t, .8) }) + back(t, { roll: 3 * bw }).svg); },
  6: (t, x) => {
    if (x.framing === "A") return meiGlass(t, x, { expr: "proud", expr2: "curious", exprU: sm(.6, 1.1, x.s), talk: x.talk("L06", t), z: [1.06, 1.12], tilt: -4 });
    const c = x.cue, bw = sm(c.bow6[0], c.bow6[1], t), g = clamp((t - c.gone6 + .1) / .3), w = g < 1 ? atGlass({ hx: 480, hy: lerp(600, 760, bw) + 1500 * g * g, by: lerp(1010, 1060, bw) + 1500 * g * g, bx: 680, pitch: 30 * bw, roll: -13 + 13 * bw, jaw: .3, hands: [[285, 1180 + 1500 * g * g, -104], [850, 1330 + 1500 * g * g, -96]] }, t) : null, pr = sm(.3, 1, g);
    return cam(540, 900, K([[0, 1.03], [1.6, 1.07]], x.fs), S.pane({ t, view: night(t + (g > 0 ? .5 * Math.sin(14 * (t - c.gone6)) * Math.exp(-2.5 * (t - c.gone6)) : 0)) + (w ? w.svg : ""), on: paneFog(t) + S.print(300, 1010, 270, .8 * pr) + S.print(860, 1150, 270, .8 * pr, true) }) + back(t).svg); },
  7: (t, x) => {
    if (x.framing === "A") { const c = x.cue.cough7, u = sm(c[0] - .16, c[0], t) * (1 - sm(c[1] + .1, c[1] + .42, t)), tk = x.talk("L07", t), g = granCough({ x: 385, y: 740, k: 205, yaw: 22, expr: "alarm", talk: tk }, t, u), pf = puff(g.at.mouth[0] + 40, g.at.mouth[1], 250, clamp((t - c[0]) / .9), 1, 1) + puff(g.at.mouth[0] + 30, g.at.mouth[1], 210, clamp((t - c[1]) / 1.0), 1, 1) + breathing(t, g.at.mouth[0] + 30, g.at.mouth[1], 190, 1, .8 * (1 - u), 1.9, .3);
      const m = P.person({ who: "mei", x: 905, y: 1110, k: 135, yaw: -152, t }), wall = S.wall({ t, win: [520, 330, 1000, 960], view: S.field({ t, low: 760, far: farHat(840, 790, 34, t) }), on: S.print(660, 640, 120, .9) + S.print(880, 720, 120, .9, true) });
      return cam(540, 960, K([[0, 1.02], [2.6, 1.1]], x.fs), wall + m.svg + g.svg + g.arm + pf); }
    return cam(560, 900, K([[0, 1.0], [2, 1.12]], x.fs), S.pane({ t, view: S.field({ t, gap: [380, 760], near: 0, far: farHat(600, 1220, 70, t) }), on: S.print(300, 900, 300) + S.print(820, 990, 300, 1, true) })); },
  8: (t, x) => { const m = P.person({ who: "mei", x: 400 + sw(t, 3), y: 960, k: 235, yaw: 14, pitch: -3, roll: 2 + sw(t, 1.2), expr: "curious", expr2: "proud", exprU: sm(.2, .9, x.s), talk: x.talk("L08", t), t, blink: undefined });
    return cam(560, 980, K([[0, 1.02], [3.2, 1.12]], x.s), S.wall({ t, bare: true, win: [400, 250, 1040, 1220], view: S.field({ t, low: 760, fence: false, near: 0, mid: S.fence(1130, t) , at: "", far: "", gap: [600, 1040] }) + hatMan(830, 960, 105, t) + `<g transform="translate(0 0)">${S.fence(1240, t)}</g>` }) + S.corn(180, 380, 9, t, 1.2) + m.svg + breathing(t, m.at.mouth[0] + 20, m.at.mouth[1], 210, 1, .9, 2.0)); },
  9: (t, x) => {
    if (x.framing === "A") { const u = sm(0, .25, x.s), k = 178, tp = hit(t, x.cue.tap9, .12), g = P.person({ who: "gran", x: 330 + 30 * u, y: 760, k, yaw: 36, pitch: 6, roll: 3 + sw(t, 1.5, 6), expr: "alarm", talk: x.talk("L09", t), t }), m = P.person({ who: "mei", x: 748 + 4 * Math.sin(t * 9) * u, y: 1030, k: 158, yaw: -34, pitch: -8, expr: "shock", expr2: "small", exprU: sm(.8, 2, x.s), t });
      const a = P.arm({ who: "gran", S: g.sh.L, W: [lerp(520, 596, u), 1430], k, bend: 1, id: "L", hand: { pose: "over", a: -8, S: .95 } }), b = P.arm({ who: "gran", S: g.sh.R, W: [lerp(760, 838, u), 1350], k, bend: 1, id: "R", hand: { pose: "over", a: 18, S: .95 } });
      return cam(540, 1000, K([[0, 1.03], [3.4, 1.1]], x.fs), S.wall({ t, bare: true, win: [300, 200, 1010, 1130], view: hatBig(650, 720 - 14 * tp, 330, t), on: tapHand(880, 960, t, tp) }) + g.back + g.body + g.head + m.back + m.body + m.head + a.over + b.over + breathing(t, g.at.mouth[0] + 20, g.at.mouth[1], 180, 1, .9, 1.4) + breathing(t, m.at.mouth[0] - 20, m.at.mouth[1], 140, -1, .9, 1.7, .5)); }
    // close: two old hands on the arms of a child
    return handsOnMei(t, x, K([[0, 1.0], [2.4, 1.1]], x.fs)); },
  10: (t, x) => { const mute = t > x.cue.cut10, fl = mute ? clamp(.5 + .5 * Math.sin((t - x.cue.cut10) * 17)) * clamp(1.2 - .3 * Math.sin((t - x.cue.cut10) * 5)) * (t < x.f1 - .1 ? 1 : 0) : x.talk("L10", t);
    if (x.framing === "A") { const u = mute ? sm(0, .5, t - x.cue.cut10) : 0, g = P.person({ who: "gran", x: 480, y: 830, k: 300, yaw: 24, pitch: 2, roll: sw(t, 1.2, 1.6), expr: "alarm", expr2: "shock", exprU: u, talk: fl, t }), m = P.person({ who: "mei", x: 1010, y: 1440, k: 235, yaw: 215, t });
      return cam(540, 960, K([[0, 1.0], [2.8, 1.09]], x.fs), S.wall({ t, bare: true, win: [380, 180, 1120, 1130], view: S.field({ t, low: 800 }) }) + g.svg + m.svg + (mute ? breathing(t, g.at.mouth[0] + 30, g.at.mouth[1], 230, 1, .9, 1.1) : breathing(t, g.at.mouth[0] + 30, g.at.mouth[1], 230, 1, .9, 1.8))); }
    if (x.framing === "B") return handsOnMei(t, x, 1.03, true);
    return cam(540, 900, K([[0, 1.0], [1, 1.06]], x.fs), S.pane({ t, view: S.field({ t, near: 1 }), on: S.print(300, 900, 300) + S.print(820, 990, 300, 1, true) })); },
  11: (t, x) => {
    if (x.framing === "A") { const u = sm(0, .45, x.fs), p = P.person({ who: "gran", x: 540, y: 760, k: 262, yaw: -12, pitch: 5, roll: sw(t, 1, 1.4), expr: "mute", expr2: "sad", exprU: sm(1.2, 2.4, x.fs), talk: x.fs < 1.6 ? .35 * (.5 + .5 * Math.sin(t * 13)) : 0, t }), a = P.arm({ who: "gran", S: p.sh.R, W: [lerp(860, 690, u), lerp(1600, 1300, u) + sw(t, 3, 5)], k: 262, el: [lerp(p.sh.R[0] + 90, p.sh.R[0] + 185, u), p.sh.R[1] + 330], id: "R", hand: { pose: "hold", a: 200, flip: true } });
      return cam(540, 1020, K([[0, 1.02], [3, 1.1]], x.fs), S.wall({ t, bare: true, win: [600, 120, 1200, 900], view: S.field({ t, low: 620 }) }) + S.corn(150, 380, 9, t, 1.3) + p.svg + a.over + breathing(t, p.at.mouth[0] - 20, p.at.mouth[1], 220, -1, .9, 1.7)); }
    // dusk: a hat goes past the window, humming
    const u = clamp(x.fu), m = P.person({ who: "mei", x: 330, y: 1060, k: 215, yaw: lerp(-20, 38, sm(.15, .7, x.fs)), pitch: -4, expr: "calm", expr2: "fear", exprU: sm(.4, 1.1, x.fs), t, light: -1 });
    return cam(540, 980, K([[0, 1.02], [2.4, 1.08]], x.fs), S.wall({ t, bare: true, win: [360, 230, 1030, 1160], view: S.field({ t, low: 760 }) + hatMan(lerp(1010, 640, u), 860 + 12 * Math.sin(t * 3.2), 215, t, 4 * Math.sin(t * 3.2)) }) + S.corn(150, 340, 8, t, 1.2) + m.svg + breathing(t, m.at.mouth[0] + 20, m.at.mouth[1], 190, 1, .9, 2.0)); },
  12: (t, x) => {
    const pat = sm(x.cue.pat12[0], x.cue.pat12[0] + .1, t) * Math.exp(-3 * (t - x.cue.pat12[0])), d = S.door({ t, wind: .5 }), jolt = 7 * pat * Math.sin(t * 60);
    if (x.framing === "A") { const g = P.person({ who: "gran", x: 770, y: 1185, k: 142, yaw: -140, t, roll: sw(t, .8) }), m = P.person({ who: "mei", x: 370, y: 1040 + sw(t, 2, 2), k: 138, yaw: 168, t }), W = [470, 1520], a = P.arm({ who: "gran", S: g.sh.L, W, k: 142, len: .75, bend: -1, id: "L", hand: { pose: "hold", a: 190 } }), ma = P.arm({ who: "mei", S: m.sh.R, W: [470, 1560], k: 138, bend: -1, id: "R" });
      return cam(540, 960, K([[0, 1.0], [2.8, 1.07]], x.fs), `<g transform="translate(${R1(jolt)} 0)">${d.svg}${d.bar}</g>` + S.lamp(985, 1800, 1.25, t) + m.back + m.body + ma.svg + m.head + stool(770, 1830) + g.back + g.body + g.head + a.over); }
    const g = P.person({ who: "gran", x: 735, y: 900, k: 200, yaw: -16, pitch: -3, roll: 2, expr: "mute", expr2: "fear", exprU: .5, t, under: .5 }), m = P.person({ who: "mei", x: 320, y: 830, k: 180, yaw: 18, pitch: -3, expr: "fear", t, under: .5, look: [.7 * sm(.1, .5, x.fs), .1] }), a = P.arm({ who: "gran", S: g.sh.L, W: [545, 1490], el: [640, 1590], k: 200, id: "L", hand: { pose: "hold", a: 200 } }), ma = P.arm({ who: "mei", S: m.sh.R, W: [505, 1570], el: [520, 1340], k: 180, id: "R" });
    return cam(540, 1000, K([[0, 1.03], [2.2, 1.1]], x.fs), roomFace(t) + g.back + g.body + g.head + m.back + m.body + ma.svg + m.head + a.over + breathing(t, m.at.mouth[0] + 10, m.at.mouth[1], 160, 1, .9, 1.5) + breathing(t, g.at.mouth[0] - 10, g.at.mouth[1], 170, -1, .8, 1.9, .7)); },
  13: (t, x) => {
    if (x.framing === "A") { const l = 40 * sm(x.cue.lift13[0], x.cue.lift13[1], t) + sw(t, 2, 9), gp = 8 + 78 * sm(x.cue.lift13[0], x.cue.lift13[1] + .2, t), f = sm(x.cue.fingers13, x.cue.fingers13 + .7, t), d = S.door({ t, gap: gp, wind: .6 });
      return cam(lerp(640, 720, x.fu), 1330, K([[0, 1.25], [3.4, 1.5]], x.fs), d.svg + grips(930 - gp, 1210, f, t) + S.barAt(d.by, 0, l) + S.lamp(400, 1800, 1.2, t)); }
    const c = x.cue.cough13, u = sm(c[0] - .16, c[0], t) * (1 - sm(c[1] + .1, c[1] + .5, t)), g = granCough({ x: 610, y: 850, k: 235, yaw: -14, expr: "mute", under: .5 }, t, u), m = P.person({ who: "mei", x: 175, y: 1130, k: 190, yaw: 30, expr: "fear", expr2: "think", exprU: sm(.6, 1.4, x.fs), t, under: .5 });
    return cam(540, 1000, K([[0, 1.03], [2, 1.1]], x.fs), roomFace(t) + g.svg + g.arm + m.svg + puff(g.at.mouth[0] - 40, g.at.mouth[1], 260, clamp((t - c[0]) / .9), -1, 1) + puff(g.at.mouth[0] - 30, g.at.mouth[1], 220, clamp((t - c[1]) / 1), -1, 1) + breathing(t, m.at.mouth[0] + 20, m.at.mouth[1], 170, 1, .9, 1.6)); },
};
// ---------- the hat, nearer every time
function farHat(x, y, k, t) { return brush([[x, y + 4 * k], [x + sw(t, .06 * k, 1.1), y + 1.6 * k], [x, y + .2 * k]], [1.5 * k, 1.9 * k, 1.0 * k], mix(Y.red, INK, .25)) + brush([[x - 1.75 * k, y + 2.1 * k], [x - .8 * k, y + 1.45 * k], [x + .8 * k, y + 1.45 * k], [x + 1.75 * k, y + 2.2 * k]], [.34 * k, .7 * k, .7 * k, .34 * k], mix(Y.red, INK, .25)) + brush([[x, y + 1.0 * k], [x, y]], [.9 * k, .8 * k], Y.furD) + Z.hat({ x, y, k, a: -6 + sw(t, 2, .9) }); }
function hatMan(x, y, k, t, a = 0) { const d = cv([[x - 1.0 * k, y + .9 * k], [x - .5 * k, y + .35 * k], [x + .5 * k, y + .35 * k], [x + 1.1 * k, y + .9 * k], [x + 1.4 * k, y + 5 * k], [x - 1.3 * k, y + 5 * k]], [4, 5]); return line(d, 9, INK) + fillP(d, Y.red) + YW.clipTo(d, brush([[x + .9 * k, y + .8 * k], [x + 1.1 * k, y + 5 * k]], [.7 * k, .9 * k], Y.redS, .85) + brush([[x, y + .5 * k], [x, y + 5 * k]], [.5 * k, .6 * k], Y.furD)) + oval(x, y + .25 * k, .62 * k, .52 * k, "#0c0608") + Z.hat({ x, y: y - .02 * k, k, a: a - 5 + sw(t, 1.4, .9) }); }
function hatBig(x, y, k, t) { return S.field({ t, low: 700, near: 0 }) + hatMan(x, y, k, t); }
function tapHand(x, y, t, u) { return Z.dead({ x: x + 40, y: y + 190, a: -112, S: 210, lift: [0, u, u, 0], sd: 2 }).svg; }
function stool(x, y) { return S.plank(x - 190, y - 40, x + 200, y + 8, 3) + S.plank(x - 150, y + 8, x - 104, y + 240, 4) + S.plank(x + 112, y + 8, x + 158, y + 240, 5); }
// pale fingers round the edge of the door: f 0..1
export function grips(x, y, f, t, o = {}) { if (f <= .02) return ""; let s = ""; const n = 4; for (let i = 0; i < n; i++) { const u = clamp(f * 1.6 - i * .16), l = lerp(0, 118 + 12 * Math.sin(i * 2), u) * (1 - (o.off ?? 0)), y0 = y + i * 58 + 3 * Math.sin(t * 3 + i); if (l < 4) continue; const P0 = [[x + 26, y0 - 6], [x - l * .45, y0 - 14], [x - l, y0 + 14 + 6 * Math.sin(t * 5 + i * 2)]], d = brushD(P0, [54, 52, 44]), e = P0[2]; s += line(d, 11, INK) + oval(e[0], e[1], 27, 27, INK) + fillP(d, Y.hand) + oval(e[0], e[1], 22, 22, Y.hand) + brush(P0.map((p) => [p[0], p[1] + 15]), [16, 16, 12], Y.handS, .7) + line(curve([[e[0] + l * .42, e[1] - 34], [e[0] + l * .38, e[1] - 20], [e[0] + l * .43, e[1] - 8]], [], false), 4, INK) + `<g transform="rotate(-14 ${R1(e[0] - 8)} ${R1(e[1] - 3)})">${oval(e[0] - 10, e[1] - 4, 17, 13, INK) + oval(e[0] - 10, e[1] - 4, 13.5, 9.5, "#8f7a4a")}</g>`; } return s; }
// Grandma's two hands on the two arms of the child: what touched her last
function handsOnMei(t, x, z, look) {
  const k = 330, m = P.person({ who: "mei", x: 560, y: look ? 700 : 660, k, yaw: -8, pitch: look ? 24 * sm(0, .4, x.fs) : 6, expr: "small", expr2: look ? "fear" : "small", exprU: 1, look: look ? [-.5, .9] : [-.4, .5], t }), sy = m.sh.L[1] + 130;
  const ma = P.arm({ who: "mei", S: m.sh.L, W: [m.sh.L[0] - 60, m.sh.L[1] + 900], k, bend: 1, id: "L", hand: false }), mb = P.arm({ who: "mei", S: m.sh.R, W: [m.sh.R[0] + 60, m.sh.R[1] + 900], k, bend: -1, id: "R", hand: false }), q = 3 * Math.sin(t * 11);
  const g = P.person({ who: "gran", x: 560, y: -960, k: 520, yaw: 0, t, body: { down: 7 } });
  const a = P.arm({ who: "gran", S: [-40, -60], el: [-30, sy + 40], W: [m.sh.L[0] - 92 + q, sy - 118], k: 330, id: "L", cap: false, hand: { pose: "over", a: 58, S: 1.02, flip: true } }), b = P.arm({ who: "gran", S: [1160, -60], el: [1150, sy + 50], W: [m.sh.R[0] + 92 - q, sy - 112], k: 330, id: "R", cap: false, hand: { pose: "over", a: 122, S: 1.02 } });
  return cam(560, look ? 1000 : 1040, z, S.wall({ t, bare: true, win: [260, -200, 860, 420], view: S.field({ t, low: 300 }) }) + g.back + g.body + m.back + m.body + ma.svg + mb.svg + a.over + b.over + m.head + breathing(t, m.at.mouth[0] - 20, m.at.mouth[1], 260, -1, .8, 1.7));
}
// Mei seen from outside, through the glass; his hand in front
export function meiGlass(t, x, o) {
  const m = P.person({ who: "mei", x: 560 + sw(t, 3), y: 880, k: 285, yaw: -10, pitch: -5, roll: (o.tilt ?? 0) + sw(t, 1.1), expr: o.expr, expr2: o.expr2, exprU: o.exprU, talk: o.talk ?? 0, t, under: .75, look: [-.35, -.35] });
  const fg = o.hands === false ? "" : Z.wArm({ S: [-260, 2300], W: [120, 1560], k: 260, el: [-60, 2080], a: -74, hs: 1.75, sleeve: false, sd: 1, id: "L" }).svg;
  return cam(550, 960, lerp(o.z[0], o.z[1], x.fu), roomFace(t) + m.svg + S.frost(-20, -20, 1100, 1940, 1, t) + fog(m.at.mouth[0] - 90, m.at.mouth[1] + 150, 190 + 60 * Math.sin(t * 2.7), .4 + .25 * Math.sin(t * 2.7), 4) + fg);
}
export function draw(n, t, x) { return DRAW[n](t, x); }
