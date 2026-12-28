// The Demon Lover: SCENES B, shots 13-25 (the kiss, the ship, the wrong side of the window). Opus 5.6, 28 Dec 2026.
//   draw(shot, t, x) -> svg body. x = the board's kit: x.s seconds of the shot, x.framing, x.fs seconds of the framing, x.fu 0..1 of it, x.cue, x.talk(id, t).
import * as DL from "./legend-dl-look.mjs";
import * as ST from "./legend-dl-set.mjs";
import * as OUT from "./legend-dl-out.mjs";
import * as PR from "./legend-dl-props.mjs";
import { bigJames, hoof, shag, bez } from "./folklore/cast/dl-james.mjs";
import { seaEye } from "./folklore/cast/dl-heads.mjs";
const { M, R, S, Z, INK, K, lerp, clamp, sm, ss, spring, hit, shake, glow, shade, cam, rect, line, brush, fillP, mix, cv, form, clipTo, hash } = DL, { P, WINDOW, JAMES0, JANE_OUT, night, TABLE, LIGHT, pane, side, roomWide, knock, WATER, eyeGlow } = PR;
export const HAS = [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25];
const C = {}, SEA = { m: "#d8e8e0", to: "#1c3c5c", a: .08 };
const bedRoom = (t, o = {}) => { const b = ST.nedBed({ x: 620, y: 660, k: .74, pull: 10 }), n = P({ who: "ned", x: 620, y: 585, k: 240, yaw: -26, pitch: 14, t, expr: "horror", look: [-.5, .9], legs: false, ...o.ned }); return ST.plaster(-60, -60, 1140, 950, 19) + ST.ripples(t, .34, S.bright, [-20, 0, 1100, 900], 6) + OUT.floor(930, t) + b.back + n.svg + b.cover + (o.water ?? ""); };
C[13] = (t, x) => {
  const [k0, k1] = x.cue.kiss13;
  if (x.framing === "A") {
    const j = JAMES0(t, { look2: [.4, .7] }), T = P({ who: "tom", x: 640, y: 900 + 5 * Math.sin(t * 1.6), k: 260, yaw: 24, pitch: 26, roll: 10, bow: 10, pose: "sit", t, expr: { name: "calm", shut: 1, open: .1 }, hands: { L: { at: [560, 1395], z: 1.2, pose: "grip", aim: [.5, .7, .2], palm: "down" }, R: { at: [790, 1395], z: 1.2, pose: "grip", aim: [-.5, .7, .2], palm: "down" } } });
    const ax = (() => { const h = [[420, 1420], [640, 1440], [900, 1425]]; return brush(h, [34, 36, 34], INK) + brush(h, [22, 24, 22], R.woodL) + form(cv([[352, 1376], [436, 1384], [442, 1458], [420, 1500], [462, 1600], [380, 1640], [270, 1636], [196, 1580], [300, 1500], [346, 1452]], [0, 1, 2, 4, 7, 9]), R.ironL, R.iron, { w: 8, k: 160, ins: brush([[214, 1580], [280, 1618], [380, 1620], [446, 1592]], [3, 22, 22, 3], "#e4e8e4") + brush([[372, 1396], [420, 1400]], [4, 6], "#c8c4c0") }); })();
    const w = P({ who: "jane", x: lerp(960, 890, x.fu), y: 720, k: 235, yaw: 70, headYaw: lerp(-30, 60, sm(.5, .9, x.fu)), pose: "walk", step: x.fs * 1.2, t, expr: "torn", tear: .5 });
    return cam(roomWide(t, { out: j.svg, crack: 1, crack2: 1, wx: 300, wy: 620 }) + OUT.floor(1290, t) + w.svg + rect(505, 1430, 290, 300, R.woodD, ` stroke="${INK}" stroke-width="8"`) + T.front + ax + T.hands + ST.puddle(230, 1700, 420, 1, t, .2, 4) + glow(980, 1500, 800, "#ff9c40", .3) + night(.62, 560, 940, 1150), [560, 980], 1.1 + .05 * x.fu);
  }
  if (x.framing === "B") {
    const u = K(t, [[k0 - .3, 0], [k0, 1], [k0 + .25, .86], [k1 - .12, 1.02], [k1 + .2, .8]]), ch = sm(k0 + .2, k1 - .1, t), b = ST.nedBed({ x: 620, y: 1130, k: 1.15, pull: 10 }), n = P({ who: "ned", x: 700, y: 1010, k: 380, yaw: -46, roll: 8, t, expr: { name: "calm", shut: 1 - sm(k1 + .05, k1 + .3, t), open: .95 }, look: [-.6, -.3], legs: false });
    const w = P({ who: "jane", x: lerp(270, 368, u), y: lerp(820, lerp(905, 975, ch), u), k: 420, yaw: 72, pitch: lerp(10, 22, u), t, expr: { name: "love", shut: .9 * u, tear: .8 }, tear: .8, legs: false, hands: { R: { at: [560, 1300], z: 1, pose: "flat", aim: [.9, .1, .1], palm: "down" }, L: { free: true } } });
    return cam(ST.wall(t) + ST.ripples(t, .3) + b.back + n.svg + b.cover + w.svg + glow(980, 1500, 900, "#ff9c40", .42) + glow(0, 700, 700, S.bright, .2) + night(.5, 560, 960, 1150), [560, 1000], 1.12 + .06 * x.fu);
  }
  const b = ST.nedBed({ x: 700, y: 1130, k: 1.15, pull: 10 }), n = P({ who: "ned", x: 770, y: 980, k: 380, yaw: -34, t, expr: "torn", tear: .4, look: [-.75, -.2], legs: false }), w = P({ who: "jane", x: 300, y: 850, k: 500, yaw: 40, pitch: 8, t, expr: { name: "love", ms: .7, tear: .9 }, tear: .9, talk: x.talk("L20", t), look: [.6, .35], legs: false });
  return cam(ST.wall(t) + ST.ripples(t, .3) + b.back + n.svg + b.cover + w.svg + glow(980, 1500, 900, "#ff9c40", .42) + night(.5, 540, 900, 1150), [540, 960], 1.04 + .07 * x.fu);
};
C[14] = (t, x) => {
  const cu = x.cue;
  if (x.framing === "C") { const u = 1 - sm(cu.back14[0], cu.back14[1], t), pud = ST.puddle(lerp(-120, 520, u), 1500, lerp(260, 760, u), 1, t, .36, 3); return cam(bedRoom(t, { ned: { expr: { from: "bright", to: "torn", u: sm(.5, .9, 1 - u) }, look: [-.7, lerp(.1, .8, u)], pitch: lerp(0, 12, u) }, water: `<path d="${cv([[-60, 1330], [700, 1360], [1000, 1480], [820, 1640], [-60, 1700]])}" fill="#2c1a20" opacity=".4"/>` + pud + ST.boat(lerp(470, 800, u), 1440, 130, lerp(16, 0, u)) }) + glow(900, 1500, 800, "#ff9c40", .3) + night(.55, 580, 1000, 1200), [560, 1010], 1.1 + .05 * x.fu); }
  const op = sm(cu.open14[0], cu.open14[1], t), part = x.framing === "B" ? K(t, [[cu.part14[0], 0], [cu.part14[1], 1]]) : 0, d = OUT.door(t, { part });
  const jx = x.framing === "B" ? lerp(560, 790, ss(part)) : 560, j = P({ who: "james", x: jx, y: 640, k: 250, yaw: lerp(-8, -24, part), t, two: false, expr: "charm", look: [-.4, .4], flow: [.25, -.5], water: part > .5 ? { m: "#fff8ec", to: "#1c3c5c", a: .03 } : { m: "#c8e8d8", to: "#0e4a48", a: .28 * (1 - part) }, hands: { R: part > .04 ? { free: true } : { at: [lerp(740, 905, part), lerp(960, 560, part)], z: .6, pose: "spread", aim: [.2, -1, 0], palm: "us", view: "palm" }, L: part > .5 ? { at: [475, 1010], z: 1, pose: "flat", aim: [-1, -.25, .3], palm: "up", pole: [.4, 1, .2] } : { free: true } } });
  const w = P({ who: "jane", x: x.framing === "B" ? lerp(320, 262, part) : lerp(350, 320, x.fu), y: 800, k: 300, yaw: x.framing === "B" ? 138 : 160, t, expr: "frozen", hands: x.framing === "A" ? { R: { at: [lerp(850, 560, op), 1130], z: .8, pose: "relax", aim: [.6, -.6, 0], palm: "away", view: "back" }, L: { free: true } } : undefined });
  const leaf = 1 - op, shut = leaf > .02 ? form(cv([[lerp(900, 176, leaf), lerp(200, 250, leaf)], [930, 250], [930, 1580], [lerp(900, 176, leaf), lerp(1700, 1580, leaf)]], [0, 1, 2, 3]), R.wood, R.woodD, { w: 9, k: 300, ins: [.2, .4, .6, .8].map((q) => { const X = lerp(lerp(900, 176, leaf), 930, q); return brush([[X, 240], [X, 1590]], [5, 6], R.woodD); }).join("") }) : "";
  return cam(d.behind + clipTo("M176 250H930V1600H176Z", j.svg) + shut + d.frame + d.floor + w.svg + ST.ripples(t, .2, S.bright, [-20, 1590, 1100, 1900], 3) + glow(550, 900, 900, part > .3 ? "#f0e4a4" : S.bright, .22) + night(.55, 550, 900, 1200), [550, 960], 1.02 + .05 * x.fu);
};
// the empty ship: moon, rail, deck, masts
const ship = (t, o = {}) => { const d = OUT.deck(t, o), m = OUT.mast({ ...o.mast }); return { bg: OUT.sky(t, { moon: o.moon ?? [230, 330, 64], top: "#080c20" }) + OUT.cloud(780, 420, 620, .8) + OUT.cloud(180, 640, 420, .6) + OUT.storm(t, { horizon: o.horizon ?? 1010, power: o.power ?? .5, moonX: 240 }) + d.back, floor: d.floor, mast: m }; };
const silk = (t, x, y, w, h, i = 0) => { const b = 26 * Math.sin(t * 1.5 + i); return form(cv([[x, y], [x + w / 2, y + 10], [x + w, y], [x + w + 26 + b * .4, y + h * .6], [x + w - 8, y + h], [x + w / 2 + b, y + h - 60], [x + 8, y + h], [x + 22 + b * .5, y + h * .5]], [0, 2, 4, 6]), "#cfd0c8", "#7c8494", { w: 8, k: 300, ins: [.25, .5, .75].map((u) => brush([[x + w * u, y + 14], [x + w * u + b, y + h * .5], [x + w * u, y + h - 50]], [2, 16, 3], "#a0a6ae")).join("") }); };
C[15] = (t, x) => {
  const sh = ship(t, { power: .35 }), bob = 8 * Math.sin(t * 1.1);
  if (x.framing === "A") {
    const j = P({ who: "james", x: 750, y: 690, k: 290, yaw: -34, turn: 10, t, two: false, expr: "charm", look: [-.6, .15], flow: [.5, -.2] }), st = sm(0, x.cue.step15 - x.t0, x.s), w = P({ who: "jane", x: lerp(230, 320, st), y: 800, k: 270, yaw: 62, pose: "walk", step: .5 * st, t, expr: "wary", talk: x.talk("L22", t), look: [.7, -.25], tear: .2 });
    return cam(sh.bg + silk(t, 520, 60, 520, 560, 1) + sh.floor + sh.mast.low + j.svg + w.svg + glow(230, 330, 700, "#c8d8c0", .2) + night(.5, 520, 900, 1200), [530, 960 + bob], 1.05 + .06 * x.fu);
  }
  const [a, b] = x.cue.gone15, u = sm(a, b, t), dx = 200, dw = lerp(120, 0, u), dh = lerp(300, 250, u), dy = 900, tn = sm(.12, .5, x.fu), door = u < .98 ? glow(dx, dy, 520 * (1 - u), "#ffb04c", .85) + rect(dx - dw - 22, dy - dh - 22, dw * 2 + 44, dh * 2 + 30, R.woodD, ` stroke="${INK}" stroke-width="8"`) + rect(dx - dw, dy - dh, dw * 2, dh * 2, "#ffc068") + (dw > 40 ? rect(dx - dw * .5, dy + dh * .42, dw * 1.1, dh * .34, "#8c4038") : "") : "", w = P({ who: "jane", x: 560, y: 860, k: 460, yaw: lerp(-8, -58, tn), braidSide: 1, t, expr: { from: "wary", to: "horror", u: sm(.45, .75, x.fu) }, look: [lerp(.1, -.8, tn), 0], legs: false }), j = P({ who: "james", x: 880, y: 600, k: 400, yaw: -36, t, two: false, legs: false, expr: "charm", look: [-.6, .5], talk: x.talk("L23", t), flow: [.5, -.2] });
  return cam(OUT.sky(t, { moon: [860, 240, 50] }) + OUT.storm(t, { horizon: 960, power: .35 }) + door + OUT.storm(t, { horizon: 1180, power: .3 }) + j.svg + w.svg + night(.5, 540, 900, 1200), [540, 950 + bob], 1.02 + .05 * x.fu);
};
C[16] = (t, x) => {
  const cu = x.cue;
  if (x.framing === "A") { const w = P({ who: "jane", x: 540, y: 820, k: 640, yaw: 16, t, expr: { from: "wary", to: "turnsCold", u: ss(x.fs / .7) }, talk: x.talk("L24", t), look: [.35, -.35], legs: false }); return cam(OUT.sky(t, { moon: [210, 360, 60] }) + OUT.storm(t, { horizon: 1040, power: .5 }) + w.svg + night(.45, 540, 860, 1200), [540, 940], 1 + .08 * x.fu); }
  const sh = ship(t, { power: .6 });
  if (x.framing === "B") {   // under the coat: a hoof where a foot should be
    const h = cu.hoof16, u = ss((t - h + .5) / .5), sk = shake(t, 14 * hit(t, h, .3)), hx = lerp(560, 400, u), hy = 1420 - 150 * Math.sin(Math.PI * clamp(u)) * (1 - u) * 1.6, fl = 14 * Math.sin(t * 2.2);
    const coat = form(cv([[250, -60], [880, -60], [960, 700], [1010, 1130 + fl], [900, 1060], [820, 1190 - fl], [700, 1080], [600, 1180 + fl], [520, 1050], [400, 1140], [300, 1060], [180, 1120 - fl], [230, 600]], [0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11]), M.coat, M.coatS, { w: 10, k: 400, off: .05, ins: [[360, 300], [500, 460], [650, 620], [780, 800]].map(([a, b], i) => brush([[a, -40], [a + (b - a) * .3, 600], [b - 20, 1090]], [8, 34, 10], i % 2 ? M.coatL : M.coatS, i % 2 ? .5 : .95)).join("") });
    const leg = (X, Y) => shag(bez([[640, 640], [lerp(690, 610, u), 900], [X + 96, Y - 330], [X + 30, Y - 190], [X + 4, Y - 74]], 8), [118, 100, 66, 52, 92], t, 4, 1);
    const ring = t > h ? `<ellipse cx="${hx}" cy="1520" rx="${120 + 520 * (t - h)}" ry="${26 + 110 * (t - h)}" fill="none" stroke="#fff6d0" stroke-width="7" opacity="${clamp(.8 - 1.6 * (t - h)).toFixed(2)}"/>` : "";
    return cam(sh.bg + sh.floor + ring + `<ellipse cx="${hx + 10}" cy="1524" rx="190" ry="34" fill="#0c1020" opacity=".5"/>` + hoof(hx, hy, 170, -1) + leg(hx, hy) + coat + ST.puddle(720, 1700, 330, 1, t, .2, 6) + glow(200, 900, 900, "#c8d8c0", .2) + night(.55, 480, 1200, 1100), [500, 1150], 1.12 + .08 * x.fu, ...sk);
  }
  const [a, b] = cu.show16, u = sm(a, b, t), j = P({ who: "james", x: 540, y: 760, k: 520, yaw: lerp(4, -40, u), turn: lerp(0, 38, u), t, expr: "sure", talk: x.talk("L25", t), look: [-.7, .2], look2: [lerp(-.6, .2, u), .35], jaw2: .4 + .5 * u, two2: 1.3, flow: [.6, -.3], legs: false });
  return cam(sh.bg + silk(t, 640, 40, 520, 620, 2) + j.svg + eyeGlow(j.at.eye2 ?? [700, 700], .3 * u, 300) + glow(200, 340, 700, "#c8d8c0", .2) + night(.55, 580, 800, 1150), [560, 900], 1 + .1 * x.fu);
};
C[17] = (t, x) => {
  const cu = x.cue, rise = K(t, [[cu.rise17[0], .12], [cu.rise17[1], 1]]), grab = sm(cu.grab17[0], cu.grab17[1], t), sn = t < cu.snap17 ? 0 : clamp((t - cu.snap17) / .8) ** 1.6 + .02, cr = sm(cu.deck17 - .1, cu.deck17 + .7, t), hi = hit(t, cu.snap17, .5) + .7 * hit(t, cu.deck17, .5), sk = shake(t, 26 * hi);
  const sh = ship(t, { power: 1, crack: cr, mast: { snap: sn }, moon: [170, 240, 56] }), J = bigJames({ t, rise, grab, look2: [lerp(-.2, .2, rise), .9], jaw2: .5 + .9 * grab, talk: x.talk("L26", t) }), fall = sm(cu.deck17 + .1, cu.cut17, t);
  const w = P({ who: "jane", x: 430 + 40 * fall, y: 1560 + 260 * fall, k: 165, yaw: 162, t, pose: "kneel", low: .4, expr: "horror", roll: -8, hands: { L: { at: [300, 1560 + 200 * fall], z: .3, pose: "spread", aim: [-.3, -1, 0], palm: "away", view: "back" }, R: { free: true } } });
  const wy = lerp(2100, -160, fall ** 1.5), wave = fall > 0 ? clipTo(cv([[-80, wy + 60 * Math.sin(t * 5)], [200, wy - 70], [480, wy + 40], [760, wy - 90], [1160, wy + 30], [1160, 2700], [-80, 2700]], [0, 4, 5, 6]), OUT.deepSea(t, { weed: [] }) + Array.from({ length: 9 }, (_, i) => `<g transform="translate(${(1080 * hash(i * 7.1)).toFixed(0)} ${(wy + 260 + 1300 * hash(i * 3.3)).toFixed(0)}) rotate(${(hash(i) * 180 + t * 40).toFixed(1)})"><g transform="scale(${(.7 + 1.1 * hash(i * 9.1)).toFixed(2)})"><path d="M-150 -20L120 -24L104 -8L158 2L112 12L132 26L-118 24L-150 10L-128 2Z" fill="${i % 2 ? "#6a3c22" : "#7e4a28"}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="M-120 -6L70 -8M-90 11L40 10" stroke="#3c1f12" stroke-width="5" fill="none"/></g></g>`).join("")) + brush(Array.from({ length: 13 }, (_, i) => [-80 + i * 104, wy + 60 * Math.sin(i * 1.3 + t * 5)]), Array.from({ length: 13 }, (_, i) => 26 + 20 * Math.sin(i * 2 + t * 4)), S.foam, .9) : "";
  const flash = .5 * hit(t, cu.snap17, .25), zoom = x.framing === "A" ? lerp(1.3, 1.02, ss(x.fu)) : x.framing === "B" ? 1.24 + .1 * x.fu : 1.03, at = x.framing === "A" ? [540, lerp(1120, 960, ss(x.fu))] : x.framing === "B" ? [690, 660] : [540, 980 + 60 * fall];
  return cam(sh.bg + sh.floor + J.back + sh.mast.low + J.svg + sh.mast.high + J.front + OUT.splinters(948, 470, (t - cu.snap17) / 1.3, 22) + OUT.splinters(540, 1500, (t - cu.deck17) / 1.2, 26, 7) + w.svg + OUT.rain(t, .4) + rect(-200, -200, 1500, 2300, "#e8fff4", ` opacity="${flash.toFixed(2)}"`) + night(.4, 540, 800, 1250), at, zoom, ...sk, 7 * fall) + wave;
};
// the lit window seen from outside, in the black water
const home = (x, y, k, t, o = {}) => { const T = (u, v) => [x + u * k, y + v * k], r = (u0, v0, u1, v1, f, m = "") => rect(...T(u0, v0), (u1 - u0) * k, (v1 - v0) * k, f, m), w = Math.max(3, .02 * k), st = Array.from({ length: 26 }, (_, i) => { const u = lerp(-1.5, 1.3, hash(i * 1.7)), v = lerp(-1.6, 1.5, hash(i * 3.3)); return fillP(cv([[u, v], [u + .3, v - .03], [u + .33, v + .17], [u + .02, v + .19]].map(([a, b]) => T(a, b))), i % 2 ? "#2c4448" : "#16282e", .9); }).join("");
  return `<path d="${cv([[-1.7, -1.5], [-.4, -1.75], [1.2, -1.66], [1.72, -.8], [1.64, .8], [1.3, 1.6], [-.6, 1.72], [-1.62, 1.2]].map(([a, b]) => T(a, b)))}" fill="#1c3238" stroke="${INK}" stroke-width="${w * 2}"/>` + st + glow(x, y, 2.6 * k, "#ffb04c", .62) + r(-1.08, -1.12, 1.08, 1.12, R.woodD, ` stroke="${INK}" stroke-width="${w}"`) + r(-.96, -1.0, -.08, 1.0, "#ffc468") + r(.08, -1.0, .96, 1.0, "#ffc468") + (o.in ? clipTo(`M${T(-.96, -1).join(" ")}H${T(-.08, 0)[0]}V${T(0, 1)[1]}H${T(-.96, 0)[0]}ZM${T(.08, -1).join(" ")}H${T(.96, 0)[0]}V${T(0, 1)[1]}H${T(.08, 0)[0]}Z`, o.in) : "") + r(-.08, -1.06, .08, 1.06, R.woodD, ` stroke="${INK}" stroke-width="${w * .7}"`); };
const mouthOf = (p) => p.at.mouth ?? p.at.face?.mouth ?? null;
const bubblesFrom = (m, t, o) => ST.breath(m, t, o);
C[18] = (t, x) => {
  const fall = x.s, open = (o) => P({ who: "jane", t, float: 1, expr: "scream", flow: [.1, -1], water: { m: "#fff8e8", to: "#0e4a48", a: .06 }, ...o });
  if (x.framing === "A") {
    const u = x.fu, w = open({ x: 470, y: 620 + 60 * u, k: 270, yaw: lerp(-30, 24, sm(.45, .8, u)), roll: -16 + 10 * u, look: [lerp(-.3, .8, sm(.4, .7, u)), .5 * u], hands: { L: { at: [190, 560 + 40 * Math.sin(t * 2)], z: .4, pose: "spread", aim: [-.6, -1, 0], palm: "us", view: "palm" }, R: { at: [800, 700 + 40 * Math.sin(t * 2 + 1)], z: .4, pose: "spread", aim: [.8, -.6, 0], palm: "us", view: "palm" } } });
    const pl = Array.from({ length: 9 }, (_, i) => { const y = -200 + 1400 * hash(i * 3.3) - fall * 260 * (.6 + hash(i)), X = 1080 * hash(i * 7.1); return `<g transform="translate(${X.toFixed(0)} ${y.toFixed(0)}) rotate(${(hash(i) * 180 + t * 30).toFixed(1)})"><g transform="scale(${(.5 + .6 * hash(i * 9.1)).toFixed(2)})"><path d="M-150 -20L120 -24L104 -8L158 2L112 12L132 26L-118 24L-150 10L-128 2Z" fill="${i % 2 ? "#6a3c22" : "#7e4a28"}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="M-120 -6L70 -8M-90 11L40 10" stroke="#3c1f12" stroke-width="5" fill="none"/></g></g>`; }).join("");
    return cam(OUT.deepSea(t, { hull: [560, 130 - 240 * fall, 1.25, -14 - 8 * fall] }) + home(890, lerp(2080, 1500, ss(u)), 210, t) + pl + w.svg + ST.breath([455, 690 + 60 * u], t, { from: x.t0 - .6, every: .09, rise: 560, size: 34, life: 1.6, seed: 4, side: 150 }) + night(.4, 520, 760, 1300), [540, 960], 1.02, 0, -30 * u);
  }
  const u = ss(x.fu), k = lerp(300, 470, u), T = P({ who: "tom", x: 640, y: 720, k: 190 * k / 380, yaw: -20, t, expr: "horror", legs: false }), dark = DL.tinted({ m: "#ffe2b8", to: "#8c4a1c", a: .12 }, () => P({ who: "tom", x: 780, y: lerp(840, 800, u), k: k * .6, yaw: -30, t, expr: "horror", legs: false }).svg); void T;
  const w = open({ x: lerp(330, 380, u), y: lerp(1330, 1160, u), k: lerp(330, 400, u), yaw: 150, headYaw: 140, flow: [-.6, .5], hands: { R: { at: [lerp(620, 700, u), lerp(1250, 1000, u)], z: .8, pose: "spread", aim: [.3, -1, 0], palm: "away", view: "back" }, L: { free: true } } });
  return cam(OUT.deepSea(t, { weed: [[.03, 1.02, 500, 1]] }) + home(600, lerp(860, 840, u), k, t, { in: dark }) + w.svg + ST.breath([lerp(420, 470, u), lerp(1360, 1190, u)], t, { from: x.t0, every: .08, rise: 620, size: 34, life: 1.5, seed: 8 }) + night(.4, 600, 860, 1200), [560, 960], 1.02 + .06 * u);
};
// inside: Tom stands where she stood. Ned holds on to him
const TOM_IN = (t, o = {}) => P({ who: "tom", x: 150, y: 850, k: 385, yaw: 86, t, expr: "horror", legs: false, hands: { R: { at: [560, 1235], z: .5, pose: "grip", aim: [1, -.35, .1], palm: "away", view: "back" }, L: { free: true } }, ...o });
const mouthAt = (p, dflt) => (Array.isArray(p.at?.mouth) ? p.at.mouth : dflt);
const last = (t, o = {}) => WINDOW(t, { crack: 1, crack2: 1, end: true, ...o.w, out: o.out, over: o.over });
C[19] = (t, x) => {
  const kn = knock(t, x.cue.knock19), sh = shake(t, 7 * kn.hit), w = JANE_OUT(t, { kn, talk: x.talk("L28", t), expr: { name: "scream", mo: .05 } }), m = mouthAt(w, [735, 665]), bb = ST.breath(m, t, { from: x.t0 - 1, every: x.talk("L28", t) > .05 ? .1 : .1, rise: 480, size: 26, life: 1.3, seed: 3, side: 165, dx: 20 });
  if (x.framing === "A") return cam(last(t, { out: w.svg + bb, over: kn.rings([905, 800]) }) + TOM_IN(t, { y: 850 - 5 * kn.hit }).svg + TABLE(t) + night() + LIGHT(t), [540 + 26 * x.fu, 960 - 60 * x.fu], 1 + .07 * x.fu, ...sh);
  return cam(last(t, { out: w.svg + bb }) + night(.5, 740, 640, 900), [740, 690], lerp(1.75, 2.0, x.fu));
};
C[20] = (t, x) => {
  if (x.framing === "A") { const w = JANE_OUT(t, { expr: "torn", look: [-.6, .6] }), tw = .16 * sm(.4, 1.1, x.fs) + .02 * Math.sin(t * 24); return cam(last(t, { out: w.svg + ST.breath(mouthAt(w, [735, 665]), t, { from: 0, every: .16, rise: 460, size: 24, life: 1.3, seed: 6, side: 165, dx: 20 }), w: { tremble: 1.6, turn: tw } }) + TOM_IN(t, { x: 130 }).svg + night(.55, 620, 1000, 950) + glow(860, 1700, 700, "#ff9c40", .3), [640, 940], lerp(1.45, 1.62, x.fu)); }
  const pud = ST.puddle(520, 1500, 780, 1, t, .37, 3); return cam(bedRoom(t, { ned: { y: 575, expr: "torn", tear: .5, look: [-.8, -.1], pitch: 0, yaw: -36 }, water: pud + ST.ripples(t, .4, S.foam, [40, 1350, 1000, 1680], 4) + ST.boat(790, 1430 + 6 * Math.sin(t * 2.2), 130, 6 * Math.sin(t * 2)) }) + glow(80, 800, 900, S.bright, .3) + night(.55, 580, 960, 1200), [560, 1010], 1.1 + .07 * x.fu);
};
C[21] = (t, x) => {
  if (x.framing === "A") { const T = P({ who: "tom", x: 540, y: 810, k: 640, yaw: -12, t, shake: .5, expr: { name: "horror", ms: -.5 }, talk: x.talk("L30", t), look: [-.3, -.1], legs: false }); return cam(ST.wall(t) + ST.ripples(t, .42) + T.svg + glow(0, 700, 800, S.bright, .3) + glow(1000, 1600, 800, "#ff9c40", .34) + night(.5, 540, 850, 1150), [540, 940], 1 + .06 * x.fu); }
  const w = P({ who: "jane", x: 560, y: 760, k: 900, yaw: -14, t, float: 1, expr: { name: "scream", mo: .11 + .03 * Math.sin(t * 5), mr: .6 }, look: [-.3, .3], flow: [.6, -.6], legs: false, water: { m: "#fff8e8", to: "#0e4a48", a: .07 } }), m = mouthAt(w, [540, 1040]);
  return cam(pane(t, w.svg + ST.breath(m, t, { from: 0, every: .13, rise: 640, size: 58, life: 1.5, seed: 9, side: 430, dx: 60 }), { x0: -40, x1: 1120, y1: 1980 }) + night(.4, 540, 960, 1150), [540, 980], 1.02 + .1 * x.fu);
};
const NED_IN = (t, o = {}) => P({ who: "ned", x: 400, y: 1130, k: 300, yaw: 120, t, expr: "torn", tear: .8, legs: false, ...o });
C[22] = (t, x) => {
  if (x.framing === "A") {   // he looks at the tub, then at her
    const u = sm(.9, 1.4, x.fs), T = P({ who: "tom", x: 640, y: 700, k: 430, yaw: lerp(-40, -14, u), pitch: lerp(16, 0, u), t, expr: { from: "turnsCold", to: "horror", u }, talk: x.talk("L32", t), look: [lerp(-.7, -.1, u), lerp(.8, -.1, u)], legs: false }), tb = ST.tub(t, { y: 1010, under: ST.openEye(540, 1500, 330, t, .7 * sm(.5, 1.1, x.fs), [.5, -1]) });
    return cam(ST.wall(t) + ST.ripples(t, .36) + T.svg + `<g transform="translate(-130 900) scale(.8)">${rect(-60, 1000, 0, 0, "none")}${`<g transform="translate(0 -560)">${tb.back}${tb.front}${ST.boat(760, 1010, 120, 3)}${ST.breath([540, 1000], t, { from: 0, every: .5, rise: 40, size: 20, life: .8 })}</g>`}</g>` + glow(0, 700, 800, S.bright, .28) + glow(1040, 1500, 800, "#ff9c40", .34) + night(.55, 560, 900, 1200), [540, 960], 1.02 + .05 * x.fu);
  }
  const pl = x.cue.pull22, u = sm(pl, pl + .3, t), sk = 8 * Math.sin(t * 13) * u, w = JANE_OUT(t, { talk: .5 + .5 * Math.sin(t * 9) });
  const n = NED_IN(t, { x: lerp(385, 420, u) + sk * .5, y: 1215, yaw: 96, expr: "scream", hands: { R: { at: [lerp(500, 640, u), 1190 + sk * .4], z: .9, pose: "grip", aim: [1, -.2, 0], palm: "down" }, L: { at: [lerp(480, 600, u), 1230], z: .9, pose: "grip", aim: [1, -.2, 0], palm: "down" } } }), T = P({ who: "tom", x: 95, y: 800, k: 400, yaw: 86, pitch: 10, t, expr: "broken", tear: .8, legs: false });
  const arm = P({ who: "tom", x: 95, y: 800, k: 400, yaw: 86, pitch: 10, t, expr: "broken", tear: .8, legs: false, hands: { R: { at: [430 + sk * .4, 1420], z: 1.1, pose: "flat", aim: [.9, .1, .3], palm: "down" }, L: { free: true } } });
  return cam(last(t, { out: w.svg + ST.breath(mouthAt(w, [735, 665]), t, { from: 0, every: .13, rise: 460, size: 26, life: 1.3, seed: 6, side: 165, dx: 20 }), w: { turn: .3 * u + .03 * Math.sin(t * 13) * u, tremble: 1.5 } }) + T.front + n.svg + arm.hands + night(.55, 560, 900, 1050) + glow(900, 1700, 700, "#ff9c40", .34), [520, 1010], 1.22 + .06 * x.fu);
};
C[23] = (t, x) => {
  const F = x.cue.fist23, B = x.cue.bub23, kn = knock(t, F, .22), sh = shake(t, 6 * kn.hit), tired = sm(x.t0, x.t1, t), w = JANE_OUT(t, { kn, expr: { from: "scream", to: "drowned", u: tired }, talk: 0, look: [-.5, lerp(.4, .6, tired)], hands: { R: { at: [905 + 30 * kn.push, 880], z: .9, pose: "fist", aim: [.0, -1, .1], palm: "away", view: "palm", scale: 1.1, pole: [1, 1, .2] }, L: { free: true } } });
  const m = mouthAt(w, [735, 665]), one = (tb, dx, r, i) => { const d = t - tb; return d < 0 ? "" : ST.bubble(m[0] + dx + 165 * (1 - Math.exp(-d * 6)) + 18 * Math.sin(d * 4 + i), m[1] - 210 * d - 40 * d * d, r * Math.min(1, .3 + d * 5)); };
  const bub = one(B[0], -30, 26, 0) + one(B[0] + .12, 26, 32, 1) + one(B[0] + .26, -6, 22, 2) + one(B[1], -20, 28, 3) + one(B[1] + .18, 22, 24, 4) + one(B[2], 0, 34, 5);
  const c = x.framing === "A" ? [[640, 760], 1.38 + .06 * x.fu] : [[700, 640], 1.85 + .16 * x.fu];
  return cam(last(t, { out: w.svg + bub, over: kn.rings([900, 800]) }) + (x.framing === "A" ? TOM_IN(t, { x: 90, hands: { R: { free: true }, L: { free: true } } }).svg : "") + night(.55, 700, 680, 950) + glow(860, 1700, 700, "#ff9c40", .24), c[0], c[1], ...sh);
};
const still = (o = {}) => ({ expr: "drowned", look: [-.45, .55], roll: 8, ...o });
C[24] = (t, x) => {
  if (x.framing === "A") { const w = JANE_OUT(x.t0 + x.s * .35, still()), K24 = x.cue.knock24 ?? [], kn = knock(t, K24);   // a knock while she floats still: nobody moved a hand
    return cam(last(t, { out: w.svg, over: K24.map((k) => ST.rings([905, 800], (t - k) / .8, 1.5) + ST.rings([905, 800], (t - k - .05) / .8, 1.4)).join("") }) + night(.6, 700, 620, 900), [752, 600], 2.7 + .25 * x.fu, ...shake(t, 5 * kn.hit)); }
  const w = P({ who: "jane", x: 262, y: 800, k: 500, yaw: 80, t: x.t0 + x.s * .35, float: 1, ...still({ look: [.6, .1], roll: 0 }), flow: [-.8, -.5], legs: false, water: { m: "#fff8e8", to: "#0e4a48", a: .1 }, hands: { R: { at: [470, 1290], z: .5, pose: "flat", aim: [.15, -1, 0], palm: "us", view: "palm" }, L: { free: true } } });
  const T = P({ who: "tom", x: 800, y: 830, k: 500, yaw: -86, pitch: 16, t, expr: { name: "broken", shut: 1 }, tear: 1, legs: false, hands: { L: { at: [612, 1290], z: .5, pose: "flat", aim: [-.15, -1, 0], palm: "away", view: "back" }, R: { free: true } } });
  return cam(side(t, { left: w.svg, right: T.svg, crack: 1 }) + glow(960, 1500, 900, "#ff9c40", .36) + night(.5, 540, 850, 1200), [540, 920], 1.03 + .05 * x.fu);
};
C[25] = (t, x) => {   // nothing moves. The three knocks come all the same
  const kn = knock(t, x.cue.knock25), T0 = x.t0, w = JANE_OUT(T0 + x.s * .2, still()), sh = shake(t, 5 * kn.hit), fl = 1 - .35 * kn.hit;
  const T = P({ who: "tom", x: 160, y: 1010, k: 350, yaw: 150, headYaw: lerp(150, 100, sm(x.cue.knock25[0] + .1, x.cue.knock25[0] + .5, t)), pitch: 12, t, expr: "horror", legs: false }), n = P({ who: "ned", x: 350, y: 1390, k: 250, yaw: 170, headYaw: lerp(170, 130, sm(x.cue.knock25[1], x.cue.knock25[1] + .4, t)), t, legs: false });
  return cam(last(t, { out: w.svg, over: x.cue.knock25.map((k) => ST.rings([905, 800], (t - k) / .8, 1.5) + ST.rings([905, 800], (t - k - .05) / .8, 1.4)).join("") }) + T.svg + n.svg + TABLE(t, fl) + night(.6, 700, 760, 1050) + `<g opacity=".55">${LIGHT(t, fl)}</g>`, [540 + 26 * .5, 960 - 30], 1.02 + .05 * x.u, ...sh);
};
export const draw = (n, t, x) => C[n](t, x);
void seaEye; void mix; void spring; void line; void Z; void mouthOf; void bubblesFrom; void WATER; void shade;
