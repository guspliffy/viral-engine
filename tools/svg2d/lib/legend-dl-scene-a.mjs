// The Demon Lover: SCENES A, shots 1-12 (the window, the lie, the test). Opus 5.6, 28 Dec 2026.
//   draw(shot, t, x) -> svg body. x = the board's kit: x.s seconds of the shot, x.framing, x.fs seconds of the framing, x.fu 0..1 of it, x.cue, x.talk(id, t).
import * as DL from "./legend-dl-look.mjs";
import * as ST from "./legend-dl-set.mjs";
import * as OUT from "./legend-dl-out.mjs";
import * as PR from "./legend-dl-props.mjs";
import { faceTwo, seaEye } from "./folklore/cast/dl-heads.mjs";
import { drawHand } from "./folklore/cast/bn-hands.mjs";
import { floor } from "./legend-dl-out.mjs";
const { M, R, S, Z, INK, K, lerp, clamp, sm, ss, spring, hit, shake, glow, shade, cam, rect, line, brush, fillP, mix, cv, form, clipTo, hash } = DL, { P, WINDOW, JAMES0, JANE0, night, TABLE, LIGHT, pane, side, roomWide, knock, palmHand, WATER, eyeGlow } = PR;
export const HAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const C = {}, skin = () => ({ f: M.skin, s: M.skinS, l: M.skinL });
C[1] = (t, x) => {
  const kn = knock(t, x.cue.knock1), sh = shake(t, 7 * kn.hit);
  if (x.framing === "A") {
    const j = JAMES0(t, { kn, look2: [-.35, .15] }), a = JANE0(t, { y: 900 - 6 * kn.hit });
    return cam(WINDOW(t, { out: j.svg, over: kn.rings([905, 800]) }) + a.svg + TABLE(t) + night() + LIGHT(t), [540 + 26 * x.fu, 960 - 60 * x.fu], 1 + .07 * x.fu, ...sh);
  }
  const u = sm(x.cue.look1, x.cue.look1 + .3, t), j = JAMES0(t, { kn, look2: [lerp(-.6, .1, u), lerp(.3, .35, u)], jaw2: lerp(.6, 1.15, u), place2: { x: 748, y: 520, k: 400, ang: lerp(-14, -2, u) } });
  return cam(WINDOW(t, { out: j.svg, over: kn.rings([905, 800]) }) + eyeGlow([748, 440], .25 * u) + JANE0(t).svg + TABLE(t) + night(.5, 740, 620, 900) + LIGHT(t), [738, 720], lerp(1.72, 1.95, x.fu));
};
C[2] = (t, x) => {
  if (x.framing === "A") {
    const j = P({ who: "james", x: 520, y: 760 + 6 * Math.sin(t * .8), k: 600, yaw: 6, pitch: 3, t, two: false, expr: "boyish", talk: x.talk("L02", t), look: [-.1, .25], flow: [.15, -.5], legs: false, water: WATER, hands: { R: { at: [860, 1330], z: 1, pose: "spread", aim: [.05, -1, .05], palm: "us", view: "palm", pole: [1, 1, .2] } } });
    return cam(pane(t, j.svg, { y1: 1980 }) + glow(260, 1500, 760, "#ff9c40", .34) + night(.5, 540, 860, 1300) + ST.ripples(t, .1), [540, 900], 1 + .06 * x.fu);
  }
  const [a, b] = x.cue.latch2, tu = .3 * spring(t, a, b - a, .1), d = clamp((t - x.cue.drop2) / 1.1), k = 3.1, lx = 430, ly = 930, an = tu * 62 * Math.PI / 180, hp = [lx + 250 * Math.cos(an) + 40, ly + 250 * Math.sin(an) - 44];
  const H = drawHand({ x: hp[0], y: hp[1] + 26, k: 210, ang: 176 + tu * 40, hand: "R", view: "back", pose: "grip", skin: skin() }), sl = brush([[hp[0] + 120, hp[1] + 60], [hp[0] + 330, hp[1] + 250], [hp[0] + 620, hp[1] + 640]], [190, 300, 380], INK) + brush([[hp[0] + 120, hp[1] + 60], [hp[0] + 330, hp[1] + 250], [hp[0] + 620, hp[1] + 640]], [174, 284, 364], M.gown) + brush([[hp[0] + 190, hp[1] + 160], [hp[0] + 360, hp[1] + 330], [hp[0] + 560, hp[1] + 620]], [2, 26, 6], M.gownS);
  let s = ST.sea([-60, -60, 1140, 1980], t, { weed: [[.1, 1.02, 900, 1], [.94, 1.0, 1100, 4]], weedW: 26 }) + line("M206 -60V1990M654 -60V1990", 16) + ST.beam(214, -80, 646, 2000, { seed: 11, n: 6, w: 9 }) + ST.latch(lx, ly, tu, k);
  if (d > 0) { const y = lerp(ly + 60, 1990, ss(d) ** 1.2); s += brush([[lx + 30, ly + 70], [lx + 40, lerp(ly + 70, y, .5)], [lx + 34, y]], [4, 20, 26], S.light, .9) + brush([[lx + 26, ly + 80], [lx + 34, lerp(ly + 70, y, .5)], [lx + 28, y - 20]], [1, 6, 5], S.foam, .8) + form(cv([[lx + 34, y - 54], [lx + 62, y + 6], [lx + 34, y + 36], [lx + 6, y + 6]], [0]), S.bright, S.mid, { w: 6, k: 90 }); }
  return cam(s + `<g>${sl}${H.svg}</g>` + glow(900, 1700, 1000, "#ff9c40", .36) + night(.55, 560, 940, 1200), [540, 960], 1.02 + .06 * x.fu);
};
// Ned's bed from its foot, the green window light on him
const nedIn = (t, o = {}) => { const b = ST.nedBed({ y: o.by ?? 1010, k: o.bk ?? 1.12, pull: o.pull ?? 30 }), n = P({ who: "ned", x: 540, y: 900, k: 350, yaw: -14, t, expr: "frozen", legs: false, ...o.ned }); return ST.wall(t) + ST.ripples(t, .3) + b.back + n.svg + b.cover + (o.hands ?? ""); };
C[3] = (t, x) => {
  if (x.framing === "A") { const u = ss(x.s / .7); return cam(nedIn(t, { ned: { y: lerp(985, 900, u), roll: lerp(12, 0, u), expr: { from: "calm", to: "frozen", u }, blink: x.s < .3 ? 1 - x.s / .3 : 0, talk: x.talk("L03", t), look: [-.5, -.1] } }) + ST.boat(850, 1240, 120, -6) + glow(60, 700, 900, S.bright, .3) + night(.66, 500, 900, 1050), [540, 960], 1.12 + .06 * x.fu); }
  const u = sm(x.cue.eye3, x.cue.eye3 + .35, t), v = ss(x.fs / 1.0), j = JAMES0(t, { place2: { x: lerp(700, 760, v), y: 520, k: 400, ang: lerp(-50, -6, v) }, look2: [lerp(-.9, .0, u), lerp(-.2, .8, u)], jaw2: .5 + .5 * u, expr: "charm" });
  const n = P({ who: "ned", x: 560, y: 1500, k: 430, yaw: 172, t, legs: false, talk: 0 });
  return cam(WINDOW(t, { out: j.svg }) + JANE0(t, { x: 130 }).svg + eyeGlow([752, 440], .3 * u, 300) + night(.62, 720, 620, 950), [640, 830], 1.3 + .1 * x.fu) + shade(.5, [540, 700, 500, 1500], "#0c0814") + n.svg;
};
C[4] = (t, x) => {
  const g = sm(x.cue.climb4[0] - .3, x.cue.climb4[1], t);
  if (x.framing === "A") return cam(OUT.sky(t) + OUT.cloud(820, 260, 520, .7) + OUT.hill(t, { grow: Math.max(.12, g) }) + OUT.rain(t, .16, 30), [540, 1000 - 60 * x.fu], 1.02 + .05 * x.fu);
  const [mx, my] = [OUT.HILL.man[0] - 16, OUT.HILL.man[1] + 40], m = P({ who: "james", x: mx, y: my - 30, k: 46, yaw: 40, two: false, t, legs: true, flow: [-.4, -.5], water: { m: "#7cc8a8", to: "#0c4c44", a: .3 } });
  return cam(OUT.sky(t) + OUT.hill(t, { grow: 1, inside: m.svg }) + OUT.rain(t, .16, 30), [640, 480 + 30 * x.fu], 1.9 + .22 * x.fu);
};
C[5] = (t, x) => {
  if (x.framing === "A") {
    const [a, b] = x.cue.turn5, u = sm(a, b, t), j = P({ who: "james", x: 800, y: 560, k: 350, yaw: lerp(-78, -34, u), turn: lerp(66, 24, u), t, expr: { from: "charm", to: "hurt", u }, talk: x.talk("L05", t), look: [-.7, .4], look2: [-.4 - .5 * u, .6], flow: [.2, -.5], legs: false, water: WATER, hands: { R: { at: [960, 1010], z: .9, pose: "spread", aim: [.06, -1, .05], palm: "us", view: "palm", pole: [1, 1, .2] }, L: { free: true } } });
    const w = P({ who: "jane", x: 250, y: 880, k: 385, yaw: lerp(-28, 62, sm(b - .1, b + .5, t)), turn: 0, t, expr: { from: "frozen", to: "torn", u: sm(b, b + .5, t) }, look: [lerp(-.5, .7, u), lerp(.5, -.2, u)], legs: false, hands: { R: { at: [575, 1235], z: .7, pose: "grip", aim: [.9, -.4, .1], palm: "away", view: "back" }, L: { free: true } } });
    return cam(WINDOW(t, { out: j.svg }) + w.svg + night(.6, 600, 800, 1200) + glow(860, 1700, 900, "#ff9c40", .3), [560, 860], 1.1 + .05 * x.fu);
  }
  const w = P({ who: "jane", x: 540, y: 800, k: 660, yaw: -10, pitch: -3, t, expr: { from: "torn", to: "scream", u: .45 }, talk: x.talk("L06", t), look: [-.1, -.15], tear: .7, shake: .4, legs: false });
  return cam(ST.wall(t) + ST.ripples(t, .3) + glow(880, 1100, 900, "#ff9c40", .4) + w.svg + glow(100, 700, 700, S.bright, .22) + night(.45, 540, 850, 1200), [540, 930], 1 + .06 * x.fu);
};
const tomDoor = (t, o = {}) => { const d = `M250 330H880V1990H250Z`; return ST.plaster(-60, -60, 1140, 1980, 17) + ST.beam(-60, -60, 1140, 60, { f: R.beam, d: R.beamD, l: R.beamL, seed: 25 }) + ST.ripples(t, .22) + fillP(d, "#1c1220") + (o.in ?? "") + ST.beam(186, 262, 944, 336, { seed: 26, n: 4 }) + ST.beam(186, 320, 256, 2000, { seed: 27, n: 4 }) + ST.beam(874, 320, 944, 2000, { seed: 28, n: 4 }); };
const tomCandle = (t, o, lit = 1) => { const n = P({ who: "tom", t, legs: false, ...o }); return n; };
C[6] = (t, x) => {
  if (x.framing === "A") {
    const u = sm(x.cue.past6, x.cue.past6 + .35, t), j = P({ who: "james", x: 560, y: 760, k: 560, yaw: lerp(-26, -18, u), turn: 14, t, expr: { from: "charm", to: "sure", u }, talk: x.talk("L07", t), look: [lerp(-.6, .75, u), lerp(.3, -.05, u)], look2: [.8 * u - .3, .1], two2: 1.05, flow: [.2, -.5], legs: false, water: WATER });
    const w = P({ who: "jane", x: 60, y: 1180, k: 560, yaw: 128, t, legs: false });
    return cam(pane(t, j.svg, { y1: 1980, x0: 60, x1: 1010 }) + w.svg + night(.5, 580, 820, 1250) + glow(100, 1700, 800, "#ff9c40", .3), [540, 940], 1 + .06 * x.fu);
  }
  const v = ss(x.fs / .5), T = P({ who: "tom", x: 560, y: 700, k: 300, yaw: lerp(-30, -16, v), t, expr: "wary", look: [-.4, .1], hands: { R: { at: [745, 1060], z: 1, pose: "grip", aim: [0, -1, .1], palm: "us", view: "palm", held: null }, L: { free: true } } });
  return cam(tomDoor(t, { in: glow(640, 900, 700, "#ff9c40", .5) + T.svg + ST.candle(742, 1075, 250, t) + ST.candleLight(742, 880, 190, t, .9) }) + night(.72, 640, 860, 1150), [560, 900], 1.05 + .1 * x.fu);
};
C[7] = (t, x) => {
  const cu = x.cue;
  if (x.framing === "A") {
    const [a, b] = cu.rip7, u = K(t, [[a, .0], [b - .06, .96], [b + .08, 1]]), lead = lerp(1040, 20, u), j = JAMES0(t, { look2: [.3, .2] });
    const T = P({ who: "tom", x: lerp(1080, 500, u), y: 790, k: 390, yaw: lerp(-70, -40, u), headYaw: lerp(-60, 10, sm(b, b + .4, t)), t, expr: "wary", talk: x.talk("L09", t), legs: false, lean: -8 * (1 - sm(b, b + .3, t)), hands: { L: { at: [Math.max(120, lead + 40), 1080], z: .8, pose: "grip", aim: [-1, -.3, 0], palm: "away", view: "back" }, R: { free: true } } });
    return cam(WINDOW(t, { out: j.svg }) + ST.curtain(u, t) + JANE0(t, { x: lerp(165, 60, sm(a, b, t)), expr: "frozen", hands: { L: { free: true }, R: { free: true } } }).svg + T.svg + night(.6, 520, 900, 1200) + glow(900, 1600, 800, "#ff9c40", .36), [540, 930], 1.04 + .04 * x.fu);
  }
  const cloth = ST.wall(t) + ST.curtain(1, t);
  if (x.framing === "B") { const T = P({ who: "tom", x: 560, y: 800, k: 620, yaw: lerp(-20, -8, x.fu), t, expr: { name: "wary", mo: .01 }, talk: x.talk("L09", t), look: [lerp(-.5, .5, sm(.9, 1.1, x.fs)), .15], legs: false }); return cam(cloth + T.svg + glow(960, 1500, 1000, "#ff9c40", .42) + night(.55, 560, 850, 1200), [540, 950], 1 + .05 * x.fu); }
  if (x.framing === "C") { const w = P({ who: "jane", x: 520, y: 800, k: 640, yaw: lerp(-22, 22, ss(x.fs / .6)), t, expr: { from: "torn", to: "turnsCold", u: sm(.5, 1.3, x.fs) }, talk: x.talk("L10", t), look: [.65, -.05], legs: false }); return cam(cloth + w.svg + glow(960, 1500, 1000, "#ff9c40", .42) + night(.5, 540, 850, 1200), [540, 940], 1 + .1 * x.fu); }
  // he blows the candle out: and the cloth was not empty
  const lit = 1 - sm(cu.blow7, cu.blow7 + .1, t), dk = sm(cu.blow7 + .05, cu.blow7 + .3, t), bl = sm(cu.blow7 - .3, cu.blow7 - .05, t) * (1 - sm(cu.dark7 + .1, cu.dark7 + .4, t));
  const T = P({ who: "tom", x: 330, y: 800, k: 470, yaw: lerp(34, 58, bl), t, expr: { from: "guilt", to: "blows", u: bl }, look: [.7, .3], legs: false }), sil = `<g opacity="${(.85 * dk).toFixed(2)}">${glow(700, 640, 900, "#5cc0a0", .85)}${DL.tinted({ m: "#000000", to: "#08201f", a: .96 }, () => P({ who: "james", x: 720, y: 560, k: 330, yaw: -8, two: false, t, legs: false, flow: [.2, -.5], hands: { R: { at: [960, 880], z: .9, pose: "spread", aim: [.05, -1, 0], palm: "us", view: "palm" }, L: { free: true } } }).svg)}</g>`;
  return cam(ST.wall(t) + ST.curtain(1, t) + sil + (dk > .1 ? eyeGlow([846, 560], .5 * dk, 90) + seaEye({ x: 846, y: 560, k: 84, open: 1, t }) : "") + T.svg + ST.candle(730, 1500, 420, t, { lit }) + (lit < .5 ? brush(Array.from({ length: 7 }, (_, i) => [738 + 24 * Math.sin(i * 1.2 + t * 3), 1200 - i * 52]), [3, 9, 12, 14, 14, 12, 3], "#c8d0cc", .35) : "") + ST.candleLight(735, 1200, 260, t, lit) + night(lerp(.55, .72, dk), 560, 850, 1150), [540, 950], 1.02 + .05 * x.fu);
};
C[8] = (t, x) => {
  const cu = x.cue, eo = sm(cu.eye8[0], cu.eye8[1], t), day = (s) => ST.wall(t) + `<g opacity=".8">${fillP("M700 -60L1140 -60L1140 640L420 1100Z", "#fff4cc", .32)}</g>` + s;
  const laugh = x.framing === "A" && t < x.at("L11") - .1 ? "blows" : { from: "blows", to: "bright", u: sm(-.12, .05, t - x.at("L11")) }, n = P({ who: "ned", x: 540, y: 850, k: 380, yaw: 4 + 5 * Math.sin(t * 1.4), pitch: 5, t, expr: laugh, talk: x.talk("L11", t), look: x.framing === "A" ? [-.4, -.1] : [0, .5], legs: false });
  const T = ST.tub(t, { y: 1010, under: ST.breath([540, 1200], t, { from: x.t0 - 2, every: .13, rise: 300, size: 34, life: 1.4, seed: 5 }) + `<g opacity="${lerp(.5, 1, sm(0, .3, eo)).toFixed(2)}">${ST.openEye(540, 1530, 330, t, eo, [0, -.75])}</g>` }), top = Array.from({ length: 11 }, (_, i) => { const p = (t * .55 + i * .37) % 1, h = [.3, .8, .5, .95, .1, .65, .4][i % 7]; return ST.bubble(540 + 210 * (h - .5) * 1.6, 1030 - 26 * h - 160 * p * p, (18 + 30 * h) * Math.min(1, p * 5) * (p > .92 ? (1 - p) / .08 : 1)); }).join("");
  const pic = day(T.back + clipTo("M-60 -60H1140V1015H-60Z", n.svg) + T.front + top + ST.boat(870, 1010 + 6 * Math.sin(t * 2), 120, 4 * Math.sin(t * 1.7)) + glow(900, 100, 900, "#fff0c0", .24));
  if (x.framing === "A") return cam(pic, [540, 880], 1.3 + .06 * x.fu);
  if (x.framing === "B") return cam(pic, [540, lerp(960, 1230, ss(x.fu))], lerp(1.02, 1.16, ss(x.fu)));
  return cam(pic, [540, 1500], lerp(1.42, 1.72, x.fu)) + eyeGlow([540, 960], .2 * eo, 700) + shade(.55 * eo, [540, 960, 380, 1150], "#04100f");
};
// the shadow of his drowned hair creeps over the wall behind Tom: James is still at the window
const hairShadow = (t, u) => `<g opacity=".5">${Array.from({ length: 11 }, (_, i) => { const y0 = 180 + 118 * i, L = (330 + 420 * hash(i * 2.7)) * (.55 + .65 * u), n = 7, pt = Array.from({ length: n }, (_, j) => { const v = j / (n - 1); return [1160 - L * v, y0 - 170 * v * v + (30 + 70 * v) * Math.sin(v * 5 - t * 1.6 + i * 1.7)]; }); return brush(pt, [70, 62, 50, 38, 26, 14, 2], "#3a1624"); }).join("")}</g>`;
C[9] = (t, x) => {
  const cu = x.cue;
  if (x.framing === "A") {
    const j = P({ who: "james", x: 540, y: 620, k: 430, yaw: lerp(-36, -26, x.fu), turn: 18, t, expr: "sure", talk: x.talk("L13", t), look: [lerp(-.6, .7, sm(1.0, 1.3, x.fs)), .4], look2: [.5, .5], flow: [.2, -.5], legs: false, water: WATER });
    const w = P({ who: "jane", x: 170, y: 1080, k: 420, yaw: 52, t, expr: "turnsCold", look: [.8, 0], legs: false }), T = P({ who: "tom", x: 905, y: 1010, k: 450, yaw: -46, pitch: 8, t, expr: "guilt", look: [-.4, .7], legs: false });
    return cam(pane(t, j.svg, { y1: 1980, x0: 60, x1: 1020 }) + w.svg + T.svg + night(.5, 540, 800, 1250) + glow(540, 1800, 800, "#ff9c40", .4), [540, 940], 1 + .05 * x.fu);
  }
  if (x.framing === "B") { const T = P({ who: "tom", x: 540, y: 790, k: 640, yaw: 14, pitch: 6, t, expr: { from: "guilt", to: "broken", u: sm(1.0, 2.2, x.fs) }, talk: x.talk("L14", t), look: [-.2, .75], legs: false }); return cam(ST.wall(t) + ST.ripples(t, .34) + hairShadow(t, x.fu) + T.svg + glow(100, 1300, 900, "#ff9c40", .4) + night(.55, 540, 850, 1200), [540, 940], 1 + .1 * x.fu); }
  if (x.framing === "C") {
    const T = P({ who: "tom", x: 730, y: 760, k: 480, yaw: -34, t, expr: "broken", talk: x.talk("L14", t), look: [-.8, .2], legs: false, }), w = P({ who: "jane", x: 180, y: 860, k: 470, yaw: 78, t, expr: "torn", tear: .6, look: [.7, 0], legs: false });
    return cam(ST.wall(t) + ST.ripples(t, .32) + T.svg + w.svg + glow(540, 1700, 900, "#ff9c40", .42) + night(.5, 540, 850, 1200), [540, 940], 1.02 + .04 * x.fu);
  }
  const c = sm(cu.crack9, cu.crack9 + .8, t), sh = shake(t, 8 * hit(t, cu.crack9, .4)), j = JAMES0(t, { look2: [-.2, .4], expr: "sure" });
  const T = P({ who: "tom", x: 860, y: 1230, k: 400, yaw: -150, t, legs: false }), w = P({ who: "jane", x: 250, y: 1080, k: 400, yaw: lerp(60, 118, sm(.2, .7, x.fs)), t, expr: "torn", tear: .8, legs: false });
  return cam(WINDOW(t, { out: j.svg, crack: c, sea: { fish: [] } }) + w.svg + T.svg + night(.5, 600, 700, 1150) + glow(540, 1800, 700, "#ff9c40", .3), [540, 900], 1.06 + .05 * x.fu, ...sh);
};
C[10] = (t, x) => {
  const u = sm(x.cue.go10[0] - .5, x.cue.go10[1] + .7, t), j = JAMES0(t, { look2: [-.4, .5] }), fl = floor(1290, t);
  const w = P({ who: "jane", x: lerp(610, 420, u), y: 830, k: 205, yaw: lerp(30, -150, sm(.0, .85, u)), pose: "walk", step: u * 1.3, t, expr: "torn", tear: .7 });
  const T = P({ who: "tom", x: 860, y: 790, k: 215, yaw: -44, t, expr: "broken", look: [-.7, .1], hands: { L: { at: [748, 1090 - 10 * u], z: .4, pose: "flat", aim: [-1, 0, .1], palm: "up" }, R: { free: true } } });
  return cam(roomWide(t, { out: j.svg, crack: 1, wx: 330, wy: 660, z: .56 }) + fl + glow(330, 1330, 420, S.bright, .3, .3) + T.svg + w.svg + ST.ripples(t, .12) + night(.6, 470, 860, 1100), [500, 940], 1.12 + .08 * x.fu);
};
const boy = (t, o = {}) => P({ who: "james", t, two: false, legs: false, flow: [-.35, -.5], water: WATER, ...o });
C[11] = (t, x) => {
  const [a, b] = x.cue.warm11, sway = 5 * Math.sin(t * .9);
  const jane = (o = {}) => P({ who: "jane", x: 822, y: 830 + sway * .4, k: 500, yaw: -84, pitch: 6, t, braidSide: 1, expr: { name: "love", tear: .7 }, look: [-.7, .1], legs: false, hands: { L: { at: [575, 1290], z: .5, pose: "flat", aim: [-.15, -1, 0], palm: "away", view: "back" }, R: { free: true } }, ...o });
  if (x.framing === "B") {   // his reflection: for one line he is the living boy he was
    const w = sm(a, a + .55, t) * (1 - sm(b - .35, b, t)), j = boy(t, { x: 470, y: 770, k: 640, yaw: 30, pitch: 4, expr: { from: "charm", to: "boyish", u: w }, talk: x.talk("L17", t), look: [.5, .1], flow: [lerp(-.35, -.05, w), lerp(-.5, .55, w)], water: { m: mix("#fffcf0", "#ffffff", w), to: "#ffb468", a: .03 + .05 * w } });
    return cam(pane(t, glow(520, 800, 1000, "#ffb050", .75 * w) + j.svg, { y1: 1980, x0: -40, x1: 1000, sea: { stops: [[0, mix(S.light, "#8c5c34", w * .7)], [.5, mix(S.mid, "#6c4430", w * .7)], [1, mix(S.deep, "#3c2422", w * .6)]] } }) + glow(900, 1500, 800, "#ff9c40", .3) + night(.42, 500, 850, 1300), [510, 930], 1.02 + .06 * x.fu);
  }
  if (x.framing === "C") return cam(side(t, { gx: 250, right: P({ who: "jane", x: 640, y: 800, k: 640, yaw: -42, t, braidSide: 1, expr: { name: "torn", ms: .1, tear: 1 }, tear: 1, look: [-.6, .1], legs: false }).svg }) + glow(1000, 1500, 900, "#ff9c40", .42) + night(.42, 560, 850, 1250), [540, 930], 1.02 + .06 * x.fu);
  const j = boy(t, { x: 258, y: 800 + sway, k: 510, yaw: 84, pitch: 4, expr: "charm", look: [.7, .1], hands: { R: { at: [505, 1290], z: .5, pose: "flat", aim: [.15, -1, 0], palm: "us", view: "palm" }, L: { free: true } } });
  return cam(side(t, { left: j.svg, right: jane({ talk: x.talk("L16", t) }).svg }) + glow(960, 1500, 900, "#ff9c40", .42) + glow(180, 500, 800, S.bright, .16) + night(.45, 540, 850, 1250), [540, 920], 1.03 + .1 * x.fu);
};
C[12] = (t, x) => {
  const cu = x.cue;
  if (x.framing === "A") { const u = ss(x.fs / 1.4), j = P({ who: "james", x: 500, y: 760, k: 600, yaw: lerp(26, -4, u), t, two: false, expr: { from: "charm", to: "sure", u }, talk: x.talk("L19", t), look: [.1, .15], flow: [-.2, -.5], legs: false, water: WATER }); return cam(pane(t, j.svg, { y1: 1980, x0: -40, x1: 1000, over: "" }) + night(.55, 500, 850, 1200) + glow(940, 1600, 700, "#ff9c40", .24), [510, 930], 1 + .07 * x.fu); }
  if (x.framing === "B") {
    const c = sm(cu.jump12, cu.jump12 + .16, t), sh = shake(t, 22 * hit(t, cu.jump12, .5)), u = ss(x.fs / .35), j = JAMES0(t, { expr: "sure", look: [.7, .6], look2: [.1, .85], jaw2: 1.2, talk: x.talk("L19", t), place2: { x: 748, y: 520, k: 400, ang: lerp(-14, 0, u) } });
    return cam(WINDOW(t, { out: j.svg, crack: 1, crack2: c, tremble: 2 * hit(t, cu.jump12, .9) }) + eyeGlow([748, 440], .3, 300) + night(.55, 720, 640, 950), [660, 700], 1.42 + .12 * x.fu, ...sh);
  }
  const [a] = cu.run12, u = clamp((t - a) / 1.5), b = ST.nedBed({ x: 620, y: 660, k: .74, pull: 10 }), n = P({ who: "ned", x: 620, y: 585, k: 240, yaw: -26, pitch: 14, t, expr: "horror", look: [-.5, .9], legs: false });
  const fl = floor(930, t), pud = ST.puddle(lerp(60, 520, ss(u)), 1500, lerp(300, 760, ss(u)), Math.min(1, .35 + u), t, .36, 3);
  return cam(ST.plaster(-60, -60, 1140, 950, 19) + ST.ripples(t, .34, S.bright, [-20, 0, 1100, 900], 6) + fl + b.back + n.svg + b.cover + pud + `<g opacity="${(.95 * sm(.25, .7, u)).toFixed(2)}">${seaEye({ x: 470, y: 1500, k: 400, look: [.3, -1.2], open: sm(.25, .7, u), t, wide: .8 })}</g>` + ST.ripples(t, .4 * sm(.5, .9, u), S.foam, [40, 1350, 1000, 1660], 4) + ST.boat(lerp(250, 790, u), 1420 + 5 * Math.sin(t * 5), 130, 8 * Math.sin(t * 4)) + glow(100, 1000, 800, S.bright, .3) + night(.6, 560, 1000, 1200), [560, 1010], 1.1 + .06 * x.fu);
};
export const draw = (n, t, x) => C[n](t, x);
void faceTwo; void palmHand; void rect; void Z; void tomCandle; void clamp;
