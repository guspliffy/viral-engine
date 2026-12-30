// La Llorona, pictures 1 to 16. Opus 5.6, 30 Dec 2026. Every shot: STORY.md, ACTING.md. People in screen px on top of the zoomed set.
import { LL, PP, S, H, M, INK, lerp, clamp, mix, oval, brush, cam, push, glow, rp, drops, wtOf, P, all, breath, cover, hush, far, pale, feetOf, gapArm } from "./legend-llr-kit.mjs";
export const HAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
const nearRain = (wt) => S.rain(wt, { depth: "near", a: .5 });
const onMouth = (m, k, g = 1, z = 1.1) => ({ at: [m[0] + g * .19 * k, m[1] + .02 * k], z, pose: "cover", aim: [-g * .94, -.3, .15], scale: 1.12 });
// the three pressed together: camera of 1, 15 and 27
export function trio(t, o = {}) {
  const g = P("lucia", 545, 1190, 470, t, { yaw: 6, expr: "shock", look: [.1, -.85], blink: 0, legs: false, ...o.l }), Mt = P("mateo", 205, 1330, 430, t, { yaw: 28, roll: 4, expr: "fear", look: [.45, -.8], blink: 0, legs: false, hands: { R: { at: [470, 1790], z: .8, pose: "fist", aim: [.6, -.75, .2] } }, ...o.m }), b = P("boy", 905, 1240, 430, t, { yaw: -24, roll: -5, expr: "hush", look: [-.3, -.85], blink: 0, legs: false, hands: { L: { free: true }, R: { free: true } }, ...o.b });
  return { g, Mt, b };
}
const F = {
  1(t, x, wt) {
    const { g, Mt, b } = trio(t, { l: { cover: true, talk: 0 }, b: { talk: x.talk("L01", t) * .7 }, m: { hands: {}, thread: false } }), c = x.cue.step1, u = [rp(t, c[0], c[0] + .3), rp(t, c[1], c[1] + .3)], X = 500 + 42 * u[0] + 42 * u[1], up = (v) => .32 * Math.sin(Math.PI * v);
    const ft = feetOf("mama", X, t, wt, { lift: [up(u[0]), up(u[1])] });
    return push(S.under(wt, { stripes: 1 }).all({ gap: ft, pale: pale(700, 922, 17, t, wt), people: g.front + g.hands + Mt.front + Mt.hands + b.svg + cover("boy", g.at.mouth, 470, t, { sh: [1130, 1820], el: [960, 1740] }).svg + hush(b.at.mouth, 430, t, { sh: [1190, 2010], el: [1010, 1900] }).svg }), x.u, 1, 1.05, [540, 700]);
  },
  2(t, x, wt) {
    const u = rp(t, x.cue.off2, x.cue.off2 + .35), m0 = [540, 1330], g = P("lucia", 470, 1080, 520, t, { yaw: lerp(8, 34, u), expr: "annoyed", look: [.9, -.1], cover: u < .25, talk: x.talk("L02", t), legs: false, hands: { R: { at: [lerp(800, 778, u), lerp(1470, 1668, u)], z: .95, pose: "grip", aim: [.85, .1, .3] } } }), b = P("boy", 910, 1130, 450, t, { yaw: -30, roll: -3, expr: "hush", look: [-.35, -.9], legs: false, hands: { L: { free: true }, R: { free: true } } }), Mt = P("mateo", 110, 1330, 400, t, { yaw: 36, expr: "curious", look: [lerp(.9, .5, rp(t, x.t0 + 1, x.t0 + 1.4)), -.2], legs: false });
    const w = [lerp(g.at.mouth[0] + 190, 742, u), lerp(g.at.mouth[1] + 80, 1640, u)], arm = PP.bigArm({ who: "boy", from: [1150, 1900], el: [1000, 1800], to: [w[0] + 95 * u, w[1] + 26 * u], w: 98, len: lerp(250, 205, u), side: -1, ang: lerp(199, 168, u), pose: "cover", topose: "fist", u, t });
    return far(wt, {}, [600, 1000], 1.35) + all(Mt, b.svg, g.front, arm.svg, g.hands) + breath(g.at.mouth[0] + 60, g.at.mouth[1], t, x.at("L02") + .1, 210, 1, .5) + nearRain(wt);
  },
  3(t, x, wt) {
    const sh = Math.sin(Math.PI * rp(t, x.cue.shrug3, x.cue.shrug3 + .55)), b = P("boy", 620, 1010, 640, t, { yaw: -14, roll: -3 - 4 * sh, expr: LL.F("tired", "bored", rp(t, x.at("L03"), x.at("L03") + .5)), look: [lerp(-.05, -.5, sh), lerp(-.8, .25, rp(t, x.cue.shrug3 - .1, x.cue.shrug3 + .2))], talk: x.talk("L03", t), legs: false, lean: 2 * sh, shrug: sh });
    const Mt = P("mateo", 60, 1500, 460, t, { yaw: 40, expr: "curious", look: [.85, .1], legs: false });
    return far(wt, {}, [420, 900], 1.7) + push(all(b, Mt.svg) + drops(wt, [[380, 1560, .7, 9, 420, 0], [860, 1580, .5, 8, 420, .4], [470, 1240, .9, 9, 500, .7], [330, 1310, .8, 8, 420, .3], [905, 1290, .65, 8, 420, .6]]), x.u, 1, 1.05, [600, 1100]) + nearRain(wt);
  },
  4(t, x, wt) {
    const c = x.cue; if (x.framing === "A") { const Mt = P("mateo", 215, 1240, 390, t, { yaw: 20, expr: "fear", look: [.6, -.3], legs: false }), g = P("lucia", 550, 1090, 430, t, { yaw: 12, expr: "calm", look: [.6, 0], legs: false }), b = P("boy", 885, 1170, 410, t, { yaw: -22, expr: "tired", look: [-.4, -.5], legs: false }), pu = c.breath4;
      return far(wt, {}, [610, 830], 1.12, { pale: pale(690, 930, 25, t, wt) }) + all(b, g, Mt) + pu.map((v, i) => breath(g.at.mouth[0] + 10, g.at.mouth[1], t, v, 200, 1, .5) + breath(Mt.at.mouth[0] + 10, Mt.at.mouth[1], t, v + .4, 390, 1, .42)).join("") + nearRain(wt); }
    if (x.framing === "B") { const b = P("boy", 640, 1080, 640, t, { yaw: -16, expr: "tired", look: [-.25, -.1], blink: 0, legs: false }), g = P("lucia", 40, 1130, 520, t, { yaw: 42, expr: LL.F("calm", "understands", rp(t, c.none4, c.none4 + .3)), look: [.95, .1], legs: false });
      return far(wt, {}, [760, 900], 1.6) + push(all(b, g), x.fu, 1, 1.05, [640, 1200]) + breath(g.at.mouth[0] + 20, g.at.mouth[1], t, x.f0 - .15, 235, 1, .65) + nearRain(wt); }
    const u = rp(t, c.push4, c.push4 + .35), Mt = P("mateo", lerp(330, 190, u), lerp(1260, 1290, u), 390, t, { yaw: 24, expr: "fear", look: [.9, -.1], legs: false }), g = P("lucia", lerp(560, 590, u), 1080, 450, t, { yaw: 34, expr: "understands", look: [.95, 0], legs: false, hands: { L: { at: [lerp(330, 170, u), lerp(1720, 1660, u)], z: 1.05, pose: "flat", aim: [-.9, .1, .2] } }, thread: "L" }), b = P("boy", 985, 1180, 410, t, { yaw: -26, expr: "looksDown", look: [-.2, .7], legs: false });
    return far(wt, {}, [610, 830], 1.16) + all(b, Mt, g) + nearRain(wt);
  },
  5(t, x, wt) {
    const u = rp(t, x.cue.crawl5, x.t1 + .2), dx = -150 * u, h = Math.sin(t * 9) * 5 * u, w = [610 + dx, 1500 + h], g = P("lucia", 380 + dx, 1090 + h, 330, t, { pose: "kneel", yaw: lerp(20, -34, rp(t, x.cue.wrist5 + .3, x.cue.wrist5 + .8)), expr: "decides", look: [lerp(.8, -.8, rp(t, x.cue.wrist5 + .2, x.cue.wrist5 + .5)), .05], talk: x.talk("L05", t), lean: -6 * u, hands: { R: { at: w, z: .75, pose: "grip", aim: [.8, .15, .3] }, L: { at: [170 + dx, 1690], z: .8, pose: "flat", aim: [-.6, .6, .2] } }, thread: "R" }), Mt = P("mateo", 760 + dx * .9, 1230 - h, 300, t, { pose: "kneel", yaw: -26, headYaw: 40 * rp(t, x.cue.crawl5, x.cue.crawl5 + .4), expr: "curious", look: [.8 * rp(t, x.cue.crawl5 - .2, x.cue.crawl5 + .1), -.1], lean: -9 * u, hands: { L: { at: [w[0] + 56, w[1] + 165], z: .7, pose: "relax", aim: [-.15, .95, .15] } }, thread: "L" }), b = P("boy", 1010, 1090, 330, t, { pose: "kneel", yaw: -20 - 14 * u, expr: "tired", look: [-.7, .1] });
    return cam(S.under(wt, { bank: true }).all({ gap: feetOf("mama", 560, t, wt), people: all(b, Mt.front, g.front, Mt.hands, g.hands) }), [500, 1090], 1.14);
  },
  6(t, x, wt) {
    const c = x.cue; if (x.framing === "A") { const u = rp(t, x.t0 + .05, x.t0 + .35), b = P("boy", 670, 1230, 420, t, { yaw: -10, expr: "tired", look: [-.2, -.95], talk: x.talk("L06", t), legs: false, hands: { R: { at: [lerp(930, 940, u), lerp(1560, 1075, u)], z: .5, pose: "pointUp", aim: [Math.cos(lerp(1.35, -1.62, u)), Math.sin(lerp(1.35, -1.62, u)), .1] } } }), g = P("lucia", 300, 1290, 400, t, { yaw: 14, expr: "shock", look: [.35, -.9], legs: false }), Mt = P("mateo", 60, 1470, 360, t, { yaw: 26, expr: "fear", look: [.6, -.8], legs: false });
      return push(S.under(wt, {}).all({ gap: feetOf("mama", 575, t, wt), people: all(Mt, g, b) }), x.fu, 1, 1.05, [560, 700]); }
    if (x.framing === "B") { const u = rp(t, c.open6, c.open6 + .4) - rp(t, c.shut6, c.shut6 + .4), b = P("boy", 600, 940, 520, t, { yaw: -12, roll: 3, pitch: 14, expr: "looksDown", look: [-.15, .95], talk: x.talk("L06", t), legs: false, hands: { L: { free: true }, R: { free: true } } });
      return far(wt, {}, [820, 960], 1.6) + push(all(b, PP.bigArm({ who: "boy", from: [860, 2330], el: [740, 2080], to: [570, 1740], w: 120, len: 330, side: -1, view: "palm", pose: "fist", topose: "palm", u: clamp(u), ang: -104, t }).svg), x.fu, 1, 1.06, [560, 1300]) + nearRain(wt); }
    const l = rp(t, c.look6, c.look6 + .2), pull = rp(t, c.look6 + .75, c.look6 + 1.15), b = P("boy", 700, 1010, 560, t, { yaw: -26, expr: "wantsHand", look: [lerp(-.2, -.85, l), lerp(0, .85, l)], blink: 0, talk: x.talk("L06", t), legs: false }), w = [330 - 90 * pull, 1560 + 20 * pull];
    return far(wt, {}, [800, 960], 1.6) + all(b, PP.bigArm({ who: "mateo", from: [-80 - 90 * pull, 1960], el: [70 - 90 * pull, 1800], to: w, w: 104, len: 250, side: 1, pose: "relax", ang: -36, t, thread: 1 }).svg, PP.bigArm({ who: "lucia", from: [-160, 1400], el: [-60, 1560], to: [lerp(-120, 150, pull) , 1660], w: 112, len: 230, side: 1, pose: "grip", ang: 6, t }).svg) + nearRain(wt);
  },
  7(t, x, wt) {
    const c = x.cue; if (x.framing === "A") { const h = rp(t, c.hit7, c.hit7 + .15), d = rp(t, c.hit7 + .3, c.hit7 + .55), b = P("boy", 885, 1150, 400, t, { yaw: -34, pitch: 10 * Math.sin(Math.PI * rp(t, x.t0 + .1, x.t0 + .6)), expr: "tired", look: [-.9, .35], talk: x.talk("L07", t), legs: false }), g = P("lucia", 500, 1070, 450, t, { yaw: lerp(20, -16, d), expr: LL.F("decides", "hit", h), look: [lerp(.85, -.7, d), lerp(0, .7, d)], legs: false, hands: { L: { at: [300, 1700], z: .9, pose: "flat", aim: [-.8, .1, .2] } } }), Mt = P("mateo", 195, 1300, 390, t, { yaw: 22, expr: "fear", look: [.8, -.3], legs: false });
      return far(wt, {}, [600, 830], 1.2) + push(all(b, Mt, g), x.fu, 1, 1.06, [450, 1100]) + nearRain(wt); }
    if (x.framing === "B") { const p = Math.abs(Math.sin((t - c.pat7) * 8)) * (t > c.pat7 ? 1 : 0), b = P("boy", 640, 990, 470, t, { yaw: -22, roll: -4, expr: "kindSmall", look: [-.8, .3], talk: x.talk("L07", t), legs: false, hands: { L: { at: [215, 1570 - 50 * p], z: .15, pose: "flat", aim: [-.9, .45, 0] } } });
      return cam(S.under(wt, { bank: true }).all(), [420, 1420], 1.7) + all(b); }
    const u = rp(t, x.f0, x.f0 + .8), g = P("lucia", lerp(330, 440, u), 1080, 250, t, { pose: "sit", yaw: 14, expr: "hit", look: [.4, -.8] }), Mt = P("mateo", lerp(110, 235, u), 1180, 235, t, { pose: "sit", yaw: 24, expr: "fear", look: [.6, -.5], thread: "L" }), b = P("boy", 745, 1090, 245, t, { pose: "sit", yaw: -20, expr: "kindSmall", look: [-.85, .1], talk: x.talk("L07", t) });
    return push(S.under(wt, { bank: true }).all({ gap: feetOf("mama", 560, t, wt), people: all(b, g, Mt) }), x.fu, 1.02, 1.08, [500, 1000]);
  },
  8(t, x, wt) {
    const cry = .55 + .45 * Math.sin(t * 5.2), bk = { mo: 1 }; void bk; if (x.framing === "A") { const q = (t - x.t0) / 2.6, yaw = -60 + 120 * (.5 - .5 * Math.cos(q * 3.1)), m = P("mama", 540, 560, 215, t, { yaw, expr: "shouts", look: [Math.sin(q * 5) * .8, .1], talk: .5 + .5 * cry, bow: 8, lean: yaw * .08, hairOver: .45, blow: .5, holds: "jacket", hands: { L: { at: [430 + yaw * .4, 940], z: .8, pose: "cover", aim: [.8, .1, .3] } } });
      return cam(S.up(wt, { beam: .9 }).all({ woman: m.svg }), [540 + 14 * Math.sin(t * 2.2), 900], 1.1, 0, 0, 1.4 * Math.sin(t * 1.4)); }
    const m = P("mama", 545, 900, 500, t, { yaw: 14 * Math.sin((t - x.f0) * 1.6), roll: 4 * Math.sin(t * 1.9), expr: LL.F("shouts", "sobs", .5 - .5 * Math.cos((t - x.f0) * 2.4)), look: [.6 * Math.sin((t - x.f0) * 1.8), -.1], talk: cry * .7, hairOver: .55, blow: .5, legs: false, holds: "jacket" });
    return cam(S.up(wt, { beam: .9 }).all({ woman: cam(m.svg, [540, 960], .82) }), [540, 900], lerp(1.34, 1.42, x.fu));
  },
  9(t, x, wt) {
    if (x.framing === "A") { const u = rp(t, x.cue.tilt9, x.cue.tilt9 + .5), Mt = P("mateo", 560, 1080, 620, t, { yaw: 14, roll: 11 * u, expr: "knowsSong", look: [.25, -.9], talk: x.talk("L09", t), legs: false }), g = P("lucia", 80, 960, 520, t, { yaw: 30, expr: "understands", look: [.5, -.9], legs: false });
      return far(wt, {}, [430, 800], 1.5) + push(all(g, Mt), x.fu, 1, 1.05, [540, 1100]) + breath(Mt.at.mouth[0] + 20, Mt.at.mouth[1], t, x.voEnd("L09") + .02, 520, 1, .6) + nearRain(wt); }
    const u = rp(t, x.voEnd("L10") + .1, x.voEnd("L10") + .35), b = P("boy", 600, 1050, 620, t, { yaw: -20, roll: -3, expr: "longLook", look: [lerp(-.35, -.85, u), lerp(-.5, .1, u)], blink: 0, talk: x.talk("L10", t), legs: false }), Mt = P("mateo", 30, 1480, 440, t, { yaw: 20, expr: "knowsSong", look: [.3, -.9], legs: false });
    return far(wt, {}, [760, 860], 1.6) + push(all(b, Mt), x.fu, 1, 1.06, [580, 1100]) + nearRain(wt);
  },
  10(t, x, wt) {
    const c = x.cue, d = rp(t, ...c.down10), tw = rp(t, ...c.palm10), a = gapArm({ who: "mama", t, wt, down: lerp(-.3, 1, d), turn: tw, curl: [.12, .06, .1, .16].map((v) => lerp(.42, v, tw)) }), fear = rp(t, c.down10[0] + .2, c.down10[0] + .5);
    return push(S.side(wt, { beam: 1 }).all({ arm: a.svg, people: sideKids(t, wt, { l: { expr: LL.F("calm", "terror", fear), look: [.7, -.7], yaw: 40, lean: -5 * fear }, m: { expr: LL.F("fear", "wants", tw), look: [.7, -.8], lean: 6 * tw }, b: { expr: "tired", look: [-.6, -.7] } }) }), x.u, 1, 1.05, [560, 900]);
  },
  11(t, x, wt) {
    const c = x.cue; if (x.framing === "A") { const u = rp(t, c.lift11, c.lift11 + .7), a = gapArm({ who: "mama", t, wt });
      return cam(S.side(wt, { beam: 1 }).all({ arm: a.svg, people: sideKids(t, wt, { l: { expr: "terror", look: [.5, -.8], yaw: 40 }, m: { expr: "wants", look: [.75, -.75], hands: { R: { at: [lerp(470, 505, u), lerp(1400, 1120, u)], z: .5, pose: "flat", aim: [.5, lerp(.6, -.85, u), .1] } }, thread: "R" }, b: { expr: "longLook", look: [-.7, -.2] } }) }), [lerp(520, 500, x.fu), lerp(960, 1010, x.fu)], lerp(1.25, 1.4, x.fu)); }
    const C = x.framing === "C", u = C ? rp(t, c.catch11, c.catch11 + .16) : 0, back = C ? rp(t, c.catch11 + .14, c.catch11 + .5) : 0, a = gapArm({ who: "mama", t, wt, at: [690, 640], len: 440, macro: true }), sway = 5 * Math.sin(t * 2.1), w = [lerp(330, 400, C ? 1 : rp(t, x.f0, x.f1)) - 130 * back, lerp(1500, 1400, C ? 1 : rp(t, x.f0, x.f1)) + 70 * back + sway], bg = cam(S.side(wt, { beam: 1 }).all(), [600, 900], 1.9);
    const ma = PP.bigArm({ who: "mateo", from: [-60 - 120 * back, 2080], el: [150 - 120 * back, 1830], to: w, w: 112, len: 265, side: 1, pose: "flat", ang: -48, t, thread: 1, sleeve: false });
    const l = C ? P("lucia", 180, 880, 430, t, { yaw: 40, expr: "terror", look: [.75, -.1], legs: false, hands: { L: { at: [lerp(120, w[0] - 175, u), lerp(1650, w[1] + 210, u)], z: 1.0, pose: "grip", aim: [.75, -.3, .2] }, R: { at: [lerp(420, w[0] - 40, u), lerp(1650, w[1] + 60, u)], z: 1.0, pose: "grip", aim: [-.75, -.2, .2] } }, thread: "R" }) : null;
    return push(bg + a.svg + (l ? l.front : "") + ma.svg + (l ? l.hands : ""), x.fu, 1, 1.03, [540, 1200]);
  },
  12(t, x, wt) {
    const c = x.cue; if (x.framing === "A") { const q = [0, .12, .24, .36].map((d) => rp(t, c.shut12 + d, c.shut12 + d + .7)), up = rp(t, c.shut12 + 1.1, x.f1 + .4), a = gapArm({ who: "mama", t, wt, at: [570, 760 - 90 * up], len: 460, macro: true, curl: q.map((v, i) => lerp([.12, .06, .1, .16][i], .97, v)), thumb: q[3] });
      return push(cam(S.side(wt, { beam: 1 }).all(), [600, 860], 1.9) + a.svg, x.fu, 1, 1.05, [560, 1000]); }
    if (x.framing === "B") { const u = clamp((t - c.drop12) / .75), a = gapArm({ who: "mama", t, wt, down: lerp(.75, -.75, rp(t, c.up12, c.up12 + 1.1)), curl: [.97, .97, .97, .97], thumb: 1 }), jy = lerp(330, 1560, u * u), seen = rp(t, c.drop12 + .1, c.drop12 + .3);
      const jk = t > c.drop12 ? S.jacket({ kind: "mud", x: lerp(655, 725, u), y: jy, s: .42, rot: 70 - 95 * u, wt }) : "";
      return cam(S.side(wt, { beam: lerp(1, .6, x.fu) }).all({ arm: a.svg, people: jk + sideKids(t, wt, { l: { expr: "shutTight", look: [0, 0], yaw: 20, hands: { R: { at: [392, 1240], z: .7, pose: "flat", aim: [.7, .4, .2] } } }, m: { expr: LL.F("wants", "seesIt", seen), look: [lerp(.6, .9, rp(t, c.drop12 + .15, c.drop12 + .8)), lerp(-.8, .8, u)], headYaw: lerp(20, 36, rp(t, c.drop12 + .25, c.drop12 + .9)) }, b: { expr: "longLook", look: [-.7, .1] } }) }), [440, 1010], 1.22); }
    const u = clamp((t - x.f0) / (c.land12 - x.f0)), sq = Math.exp(-Math.max(0, t - c.land12) * 9) * (t > c.land12 ? 1 : 0), [jx, jy] = S.MUD.at, sp = t > c.land12 ? Array.from({ length: 14 }, (_, i) => { const v = (t - c.land12) / .5, an = -Math.PI * (i + .5) / 14; return v < 1 ? oval(jx + Math.cos(an) * (170 + 210 * v), jy + 30 + Math.sin(an) * 160 * v * (1.6 - v * 1.5), 12 * (1 - v) + 3, 10 * (1 - v) + 3, M.mud) : ""; }).join("") : "";
    return push(S.mud(wt, {}).all({ jacket: u < 1 ? S.jacket({ kind: "bundle", x: jx, y: lerp(-200, jy, u * u), s: 1.7, rot: -90 + 90 * u, wt }) : cam(S.jacket({ kind: "mud", x: jx, y: jy, s: 1.9 }), [jx, jy], 1, jx - 540, jy - 960 + 8 * sq) + sp }), x.fu, 1, 1.06, [540, 1100]);
  },
  13(t, x, wt) {
    const u = rp(t, x.cue.listen13, x.cue.listen13 + .4), tug = Math.sin(t * 10) * 12, g = P("lucia", 420, 1090, 480, t, { yaw: 10, roll: -6 * u, expr: "hopes", look: [.35, -.9], talk: x.talk("L14", t), legs: false }), Mt = P("mateo", 830, 1330, 400, t, { yaw: -24, headYaw: 34, expr: "seesIt", look: [.8, .75], legs: false, hands: { L: { at: [610 + tug, 1720], z: .9, pose: "fist", aim: [-.8, .1, .2] } } });
    return push(S.under(wt, { stripes: .75, stripeX: 40, calm: .15 }).all({ people: all(g, Mt) }), x.u, 1, 1.05, [440, 900]) + breath(g.at.mouth[0] + 10, g.at.mouth[1], t, x.t0 + .1, 440, 1, .5);
  },
  14(t, x, wt) {
    const o = { stripes: .5, stripeX: 80, calm: .3 }; if (x.framing === "A") { const u = rp(t, x.cue.lips14, x.cue.lips14 + .35), b = P("boy", 350, 1200, 500, t, { yaw: 10, expr: "hush", look: [.1, -.5], blink: 0, legs: false, hands: { L: { free: true }, R: { free: true } } }), m = b.at.mouth, h = PP.bigArm({ who: "boy", from: [-60, 2040], el: [150, 1960], to: [lerp(200, m[0] - 40, u), lerp(1900, m[1] + 208, u)], w: 94, len: 222, side: 1, ang: -76, pose: "hush", t });
      return push(S.under(wt, o).all({ pale: pale(735, 946, 27, t, wt), people: b.svg + h.svg }), x.fu, 1.02, 1.1, [600, 950]).replace(/^([\s\S]*)$/, (s) => (t >= x.at("L15") + 1.9 ? cam(s, [655, 960], lerp(1.55, 1.66, rp(t, x.at("L15") + 1.9, x.f1))) : s)); }
    const C = x.framing === "C", oo = { open: true, stripes: .3, stripeX: 120, calm: C ? .5 : .4 };
    return C ? cam(S.under(wt, oo).all({ pale: pale(545, 985, 112, t, wt) }), [540, lerp(760, 740, x.fu)], lerp(1.2, 1.3, x.fu)) : cam(S.under(wt, oo).all({ pale: pale(560, 850, 58, t, wt) }), [545, lerp(860, 800, x.fu)], lerp(1.05, 1.16, x.fu));
  },
  15(t, x, wt) {
    const c = x.cue, o = { stripes: .35, stripeX: 110, calm: .4 }, mf = .5 + .5 * Math.sin(t * 13); if (x.framing === "A") { const wig = 3 * Math.sin(t * 6), { g, Mt, b } = trio(t, { l: { yaw: -10, expr: "lovePanic", look: [.1, -.8], hands: { L: { free: true } } }, m: { cover: true, expr: "muffled", roll: 4 + wig, look: [.6, -.1], hands: { L: { at: [190, 1660], z: 1.05, pose: "grip", aim: [.2, -.9, .2] }, R: { at: [395, 1690], z: 1.05, pose: "grip", aim: [-.1, -.9, .2] } } } });
      return push(S.under(wt, o).all({ people: g.svg + b.svg + Mt.front + cover("lucia", Mt.at.mouth, 430, t, { sh: [720, 2150], el: [585, 1960] }).svg + Mt.hands + hush(b.at.mouth, 430, t, { sh: [1190, 2010], el: [1010, 1900] }).svg }), x.fu, 1, 1.05, [420, 1000]); }
    if (x.framing === "B") { const u = rp(t, c.point15, c.point15 + .35), jab = 14 * Math.max(0, Math.sin((t - c.point15) * 9)) * u, Mt = P("mateo", 520, 1190, 300, t, { pose: "kneel", yaw: 22, cover: true, expr: "muffled", look: [.8, .8], hands: { R: { at: [lerp(720, 900, u) + jab, lerp(1620, 1500, u) + jab * .6], z: .8, pose: "point", aim: [lerp(.3, .86, u), lerp(.95, .5, u), .1] } }, thread: "R" }), g = P("lucia", 420, 950, 330, t, { pose: "kneel", yaw: 12, expr: "lovePanic", look: [.5, -.85], hands: { L: onMouth(Mt.at.mouth, 300, -1) }, thread: "L" });
      return cam(S.under(wt, { ...o, bank: true }).all({ people: g.front + Mt.front + g.hands + Mt.hands, front: S.jacket({ kind: "mud", x: S.BANK[0] + 40, y: S.BANK[1] - 6, s: 1.05 }) }), [lerp(560, 600, x.fu), lerp(1180, 1240, x.fu)], lerp(1.1, 1.2, x.fu)); }
    const u = rp(t, c.press15, c.press15 + .4), Mt = P("mateo", 650, 1330, 470, t, { yaw: -8, roll: 4 * Math.sin(t * 6) * (1 - u), cover: true, expr: "muffled", look: [.7, .7], legs: false, hands: { R: { at: [760, 1790], z: 1.0, pose: "grip", aim: [-.5, -.8, .2] } }, thread: false }), g = P("lucia", 400 + 6 * u, 850 + 12 * u, 500, t, { yaw: 20, roll: 13 * u, expr: LL.F("lovePanic", "shutTight", u), look: [.5, lerp(-.2, .5, u)], legs: false, hands: { L: onMouth([Mt.at.mouth[0] + 14 * u, Mt.at.mouth[1]], 470, -1, 1.0), R: { free: true } }, thread: "L" }); void mf;
    return far(wt, o, [520, 900], 1.5) + push(all(g.front, Mt.front, g.hands, Mt.hands), x.fu, 1, 1.06, [560, 1200]) + nearRain(wt);
  },
  16(t, x, wt) {
    const c = x.cue, u = rp(t, ...c.rise16), B = x.framing === "B", nq = rp(t, c.nothing16, x.t1), wy = 1010, y = lerp(1330, 592, u), b = H.bust({ x: 540, y, k: 800, slope: true, t, wt, water: wy, half: .5, lace: false, hair: { t: wt, len: .92, n: 21, spread: 1.0 } });
    const id = LL.uid("wl"), edge = Array.from({ length: 38 }, (_, i) => { const X = -200 + i * 40, h = Math.abs(X - 540) / 470; return `${X} ${(wy + 16 - 14 * h * h + 5 * Math.sin(X * .021 + wt * 1.7) + 3 * Math.sin(X * .057 - wt * 2.3)).toFixed(1)}`; }).reverse().join("L"), her = `<clipPath id="${id}"><path d="M-200 -400H1280L${edge}Z"/></clipPath><g clip-path="url(#${id})">${b.back}${b.front}</g>` + waterline(540, wy + 8, 500, t, wt);
    const Mt = P("mateo", 620, 1375, 305, t, { pose: "kneel", yaw: 6, cover: true, expr: "givesIn", look: [.1, .2], blink: 0 }), g = P("lucia", 430, 1200, 330, t, { pose: "kneel", yaw: 10, expr: "lovePanic", look: [.05, -.55], blink: 0, hands: { L: onMouth(Mt.at.mouth, 305, -1) }, thread: "L" }), by = P("boy", 925, 1240, 310, t, { pose: "kneel", yaw: -22, expr: "tired", look: [-.6, -.1], blink: 0, hands: { L: { at: [866, 1405], z: .95, pose: "hush", aim: [.12, -.98, .1] } } });
    const pic = S.under(wt, { open: true, bank: true, stripes: .12, stripeX: 160, calm: lerp(.5, .85, u) }).all({ face: her, people: g.front + Mt.front + g.hands + Mt.hands + by.svg, front: S.jacket({ kind: "mud", x: 735, y: 1735, s: 1.12 }) });
    return B ? cam(pic, [540, lerp(935, 905, nq)], lerp(1.02, 1.07, nq)) : cam(pic, [540, lerp(990, 935, x.fu)], lerp(1.1, 1.02, x.fu));
  },
};
// where stone meets water: black lip, light rings that go out without a sound
export function waterline(x, y, w, t, wt) { let s = ""; const id = LL.uid("wf"), G = LL.N.glint, lap = (X) => 16 - 14 * ((X - x) / 470) ** 2 - 8 + 5 * Math.sin(X * .021 + wt * 1.7) + 3 * Math.sin(X * .057 - wt * 2.3);
  // her pale stone lies in the water below her, broken by the waves
  s += `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L_.stoneS}" stop-opacity=".5"/><stop offset="1" stop-color="${L_.stoneD}" stop-opacity="0"/></linearGradient>`; for (let i = 0; i < 9; i++) { const Y = y + 14 + i * 17, W = w * (.86 - .06 * i) * (.8 + .3 * Math.sin(wt * 1.3 + i * 2)), X = x + 22 * Math.sin(wt * 1.1 + i * 1.9); s += brush([[X - W, Y], [X - W * .3, Y + 5], [X + W * .4, Y - 3], [X + W, Y + 2]], [.5, 11 - i * .8, 9 - i * .7, .5], L_.stoneS, .4 - i * .035); }
  // rings round her shoulders, never a ruler: short arcs that travel outwards
  for (let i = 0; i < 7; i++) { const u = (wt * .16 + i / 7) % 1, a = Math.sin(Math.PI * Math.min(1, u * 1.1 + .12)), W = w * (.98 + .42 * u), Hh = 26 + 74 * u; for (let j = 0; j < 7; j++) { const a0 = Math.PI * (.04 + .14 * j + .05 * hash_(i * 7 + j)), a1 = a0 + Math.PI * (.05 + .07 * hash_(i * 3 + j * 5)), P = [0, .5, 1].map((v) => { const q = a0 + (a1 - a0) * v; return [x + Math.cos(q) * W, y - 4 + Math.sin(q) * Hh + 3 * Math.sin(q * 9 + wt * 2)]; }); s += brush(P, [.5, 6.5 * (1 - u) + 1.6, .5], G, .7 * a * (.4 + .6 * hash_(i + j * 3))); } }
  for (let i = 0; i < 22; i++) { const X = x + w * (i / 21 - .5) * 2.05, l = 14 + 26 * hash_(i * 3.1), Y = y + lap(X); s += brush([[X - l, Y + 1], [X, Y - 2], [X + l, Y + 1]], [.4, 3 + 4 * hash_(i), .4], "#dff0f0", .35 + .5 * hash_(i * 7)); } void t; return s; }
const L_ = LL.L, hash_ = LL.hash;
// the three on the mud in the side view: camera of 10, 11, 12, 22, 25
export function sideKids(t, wt, o = {}) {
  const l = P("lucia", 238, 950, 160, t, { yaw: 34, ...o.l }), m = P("mateo", 400, 1075, 165, t, { yaw: 38, ...o.m }), b = o.b === false ? null : P("boy", 842, 985, 172, t, { yaw: -34, ...o.b }); if (b && !(o.b?.dry)) b.svg += waterFeet(842, 1700, wt);
  return (b ? b.svg : "") + (o.between ? l.front + o.between + l.hands : l.svg) + m.svg;
}
export function waterFeet(x, y, wt) { let s = ""; for (let i = 0; i < 3; i++) { const u = (wt * .5 + i / 3) % 1; s += `<ellipse cx="${x}" cy="${y}" rx="${(60 + 90 * u).toFixed(1)}" ry="${(14 + 22 * u).toFixed(1)}" fill="none" stroke="${LL.N.glint ?? "#9fc4cc"}" stroke-width="3" opacity="${(.7 * (1 - u)).toFixed(2)}"/>`; } return s; }
export function draw(shot, t, x) { PP.resetIds(); return F[shot](t, x, wtOf(t, x)); }
