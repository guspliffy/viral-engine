// La Llorona, pictures 17 to 27. Opus 5.6, 30 Dec 2026. From the stop in 21 on only her two streams move (real time t; everything else gets wt, which stands).
import { LL, PP, S, H, M, INK, lerp, clamp, mix, R1, oval, brush, cam, push, glow, rp, drops, wtOf, P, all, breath, cover, hush, far, pale, feetOf, gapArm, still, stopped, clipTo } from "./legend-llr-kit.mjs";
import { trio, sideKids } from "./legend-llr-scene-a.mjs";
export const HAS = [17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27];
const nearRain = (wt, o = {}) => S.rain(wt, { depth: "near", a: .5, ...o }), GO = { stripes: .7, stripeX: 20, calm: .25 };
const COLD = { calm: 1, hang: 1, drip: 1 };
// the jacket as Lucía holds it up in front of her
const heldUp = (x, y, s, rot, wt) => S.jacket({ kind: "held", x, y, s, rot, wt });
const F = {
  17(t, x, wt) {
    const c = x.cue; if (x.framing === "A") { const o = rp(t, c.out17, c.out17 + .7), u = rp(t, c.out17 + .9, c.out17 + 1.35), hd = rp(t, x.word("L18", "what") ?? x.t0 + 1.2, (x.word("L18", "what") ?? x.t0 + 1.2) + .3), Mt = P("mateo", 640, 1230, 300, t, { pose: "kneel", yaw: -16, expr: "quiet", look: [-.6, -.6] }), g = P("lucia", 400, 1000, 330, t, { pose: "kneel", yaw: lerp(4, 40, u), pitch: 10 * u, y: 1000, expr: LL.F("breathesOut", "understands", hd), look: [lerp(0, .85, u), lerp(-.1, .9, u)], blink: o * (1 - u) > .8 ? 1 : undefined }), b = P("boy", 975, 1130, 320, t, { pose: "kneel", yaw: 24, expr: "looksDown", look: [.7, .5] });
      return cam(S.under(wt, { ...GO, bank: true }).all({ people: all(b, g, Mt), front: S.jacket({ kind: "mud", x: S.BANK[0] + 40, y: S.BANK[1] - 6, s: 1.05 }) }), [lerp(480, 600, u), lerp(1080, 1240, u)], lerp(1.12, 1.26, x.fu)) + breath(470, 1130, t, c.out17 + .15, 400, 1, .5); }
    const u = rp(t, x.f0 + .1, c.take17), li = rp(t, c.take17 + .15, c.take17 + .8), [jx, jy] = S.MUD.at, w = [lerp(-60, 215, u) + 30 * li, lerp(1010, 1085, u) - 130 * li];
    return push(S.mud(wt, {}).all({ jacket: cam(S.jacket({ kind: "mud", x: jx, y: jy, s: 1.9 }), [jx + 330, jy], 1, jx + 330 - 540, jy - 960 - 40 * li, 7 * li) }) + PP.bigArm({ who: "lucia", from: [-260, 420], el: [-110, 760], to: w, w: 116, len: 262, side: 1, pose: "relax", topose: "grip", u: rp(t, c.take17 - .1, c.take17 + .1), ang: 24, t, thread: 1 }).svg, x.fu, 1, 1.07, [520, 1080]);
  },
  18(t, x, wt) {
    const u = rp(t, x.cue.light18, x.cue.light18 + .8), C = S.COLLAR, sw = 1.2 * Math.sin(t * 1.3), th = C.thumbs ?? [[250, 1200], [830, 1200]];
    const hd = PP.bigArm({ who: "lucia", from: [-220, 2080], el: [-60, 1840], to: [th[0][0] - 150, th[0][1] + 190], w: 150, len: 330, side: 1, pose: "pinch", ang: -46, t, thread: 0 }).svg + PP.bigArm({ who: "lucia", from: [1300, 2080], el: [1140, 1840], to: [th[1][0] + 150, th[1][1] + 190], w: 150, len: 330, side: -1, pose: "pinch", ang: 226, t, thread: 1 }).svg;
    return push(cam(S.jacket({ kind: "collar", wt }), [540, 960], 1, 0, 0, sw + 3 * (1 - u)) + hd + `<rect width="1080" height="1920" fill="#04101c" opacity="${(.5 * (1 - u)).toFixed(2)}"/>` + glow(lerp(-300, 560, u), 700, 900, "#ffc66a", .3 * u, 1.2), x.u, 1, 1.16, C.label ? [C.label[0], C.label[1]] : [540, 900]);
  },
  19(t, x, wt) {
    if (x.framing === "A") { const u = rp(t, x.cue.slide19, x.cue.slide19 + .5), Mt = P("mateo", 700, 1250, 470, t, { yaw: -18, expr: "quiet", cover: u < .3, look: [-.7, -.55], talk: x.talk("L20", t), legs: false }), g = P("lucia", 330, 960, 470, t, { yaw: 24, pitch: 8 * u, expr: LL.F("hit", "ashamed", rp(t, x.at("L20") + .3, x.at("L20") + .8)), look: [lerp(.7, .1, u), lerp(.4, .9, u)], legs: false, hands: { L: { at: [Mt.at.mouth[0] - lerp(90, 210, u), Mt.at.mouth[1] + lerp(10, 330, u)], z: 1.05, pose: "cover", to: "relax", u, aim: [.94, lerp(-.3, .4, u), .15] } }, thread: "L" });
      return far(wt, GO, [430, 850], 1.4) + push(all(g.front, Mt.svg, g.hands), x.fu, 1, 1.05, [560, 1150]) + nearRain(wt); }
    const Mt = P("mateo", 560, 1130, 680, t, { yaw: -12, expr: "quiet", look: [-.55, -.45], blink: 0, talk: x.talk("L20", t), legs: false });
    return far(wt, GO, [430, 900], 1.7) + push(Mt.svg, x.fu, 1, 1.07, [540, 1200]) + nearRain(wt);
  },
  20(t, x, wt) {
    if (x.framing === "A") { const u = rp(t, x.cue.leap20, x.cue.leap20 + .22), sk = 5 * Math.sin(t * 31) * x.talk("L21", t), g = P("lucia", 500 + sk, lerp(1330, 1160, u), 520, t, { yaw: 4, pitch: -11 * u, expr: "screams", look: [.05, -.95], blink: 0, talk: .35 + .65 * x.talk("L21", t), legs: false, hands: { L: { at: [215, lerp(1500, 745, u)], z: .45, pose: "flat", aim: [.05, -1, .1], palm: "away" }, R: { at: [800, lerp(1500, 735, u)], z: .45, pose: "flat", aim: [-.05, -1, .1], palm: "away" } }, thread: "R" }), Mt = P("mateo", 900, 1500, 390, t, { yaw: -24, expr: "fear", look: [-.6, -.8], legs: false });
      return cam(S.under(wt, { ...GO, stripes: .9 }).all({ people: all(Mt, g) }), [530 + sk, 960], lerp(1.04, 1.1, x.fu)); }
    const u = rp(t, x.cue.ears20 - .1, x.cue.ears20 + .25), tr = 2.5 * Math.sin(t * 38), b = P("boy", 640 + tr, 1120 + 60 * u, 470, t, { pose: "sit", yaw: -18, pitch: 16 * u, expr: "covers", look: [0, .5], hands: { L: { at: [455 + tr, lerp(1450, 1190, u) + 40 * u], z: .55, pose: "cover", aim: [.2, -1, .1] }, R: { at: [835 + tr, lerp(1450, 1190, u) + 40 * u], z: .55, pose: "cover", aim: [-.2, -1, .1] } } });
    return cam(S.under(wt, { ...GO, stripes: .5 }).all(), [880, 960], 1.75) + push(b.svg, x.fu, 1, 1.05, [640, 1200]) + nearRain(wt);
  },
  21(t, x, wt) {
    const c = x.cue, so = still(t, x), st = stopped(t, x), o = { stripes: 0, ...(st ? COLD : { calm: .3 }) }; void so; if (x.framing === "A") { const s = c.steps21, u = [rp(t, s[0], s[0] + .34), rp(t, s[1], s[1] + .3)], up = (v) => .3 * Math.sin(Math.PI * v), X = 420 + 70 * u[0] + 70 * u[1], ft = feetOf("her", X, t, wt, { lift: [up(u[0]), up(u[1])], k: 132 }), back = rp(t, s[1] + .1, s[1] + .5), g = P("lucia", 400, 1230, 430, t, { yaw: 10, pitch: -10, expr: LL.F("hopes", "joyCry", rp(t, s[0], s[0] + .4)), look: [.2, -.95], blink: 0, legs: false, hands: { L: { at: [170, 1010], z: .5, pose: "flat", aim: [.05, -1, .1], palm: "away" }, R: { at: [640, 1010], z: .5, pose: "flat", aim: [-.05, -1, .1], palm: "away" } } }), Mt = P("mateo", 820 + 50 * back, 1420, 370, t, { yaw: -8, expr: LL.F("quiet", "fear", back), look: [-.3, -.95], blink: 0, legs: false });
      return push(S.under(wt, o).all({ gap: ft, people: all(Mt, g) }), x.fu, 1, 1.06, [540, 620]); }
    if (x.framing === "B") return cam(S.under(wt, o).all({ gap: feetOf("her", 560, t, wt, { k: 132 }) }), [560, lerp(385, 365, x.fu)], lerp(1.95, 2.1, x.fu));
    return cam(S.under(wt, { ...o, open: true }).all({ people: S.petals(wt, { float: [[300, 980, 1.6, 0], [520, 1130, 2.2, 0], [820, 1050, 1.8, 0], [150, 1260, 2.4, 0], [690, 1330, 2.6, 0], [930, 1450, 2.2, 0], [380, 1520, 2.8, 0]] }) }), [540, 960], lerp(1, 1.05, x.fu));
  },
  22(t, x, wt) {
    const c = x.cue; if (x.framing === "A") { const d = rp(t, ...c.down22), tw = rp(t, ...c.palm22), a = gapArm({ who: "her", t, wt, down: lerp(-.3, 1, d), turn: tw, curl: [.12, .06, .1, .16].map((v) => lerp(.42, v, tw)) });
      return push(S.side(wt, { beam: 0, ...COLD }).all({ back: "", arm: darkFace(t, .0) + a.svg, people: sideKids(t, wt, { l: { expr: "joyCry", look: [.7, -.75], yaw: 40, hands: { R: { at: [330, 1190], z: .8, pose: "grip", aim: [.6, -.6, .2] } } }, m: { expr: LL.F("fear", "seesIt", tw), look: [.7, -.8], headYaw: 6 }, b: { expr: "tired", look: [-.6, -.7], drip: false } }) + heldUp(338, 1172, .42, 0, wt) }), x.fu, 1, 1.05, [560, 900]); }
    if (x.framing === "B") { const u = rp(t, c.hold22, c.hold22 + .35), lau = 4 * Math.sin(t * 15), g = P("lucia", 430, 1080 + lau * .4, 520, t, { yaw: 14, pitch: -8, expr: "joyCry", look: [.4, -.9], legs: false, hands: { R: { at: [800, lerp(1700, 1170, u) + lau], z: .7, pose: "grip", aim: [.2, -.95, .2] } }, thread: "R" }), Mt = P("mateo", 130, 1560, 360, t, { yaw: 22, expr: "seesIt", look: [.5, -.95], blink: 0, legs: false });
      return far(wt, { stripes: 0, ...COLD }, [520, 860], 1.35) + push(g.front + g.hands + cam(S.jacket({ kind: "held", x: 540, y: 960, s: 1.5, wt }), [540, 960], 1, 800 - 540, lerp(1700, 1180, u) + lau - 960) + Mt.svg, x.fu, 1, 1.05, [540, 1150]); }
    const a = gapArm({ who: "her", t, wt, at: [660, 700], len: 470, macro: true, spread: 1 + .5 * rp(t, x.f0 + .2, x.f0 + 1.1) }), Mt = P("mateo", 225, 1430, 430, t, { yaw: 32, pitch: -8, expr: "seesIt", look: [.75, -.9], blink: 0, legs: false });
    return push(cam(S.side(wt, { beam: 0, ...COLD }).all(), [600, 860], 1.9) + a.svg + Mt.svg, x.fu, 1, 1.07, [600, 1000]);
  },
  23(t, x, wt) {
    if (x.framing === "A") { const a = gapArm({ who: "her", t, wt, at: [560, 860], len: 620, macro: true });
      return push(cam(S.side(wt, { beam: 0, ...COLD }).all(), [640, 820], 2.5) + a.svg, x.fu, 1, 1.06, [560, 820]); }
    const sh = 13 * Math.sin((t - x.at("L25") - .1) * 8.5) * rp(t, x.voEnd("L25") - .75, x.voEnd("L25") - .5), g = P("lucia", 165, 1010, 440, t, { yaw: 36, pitch: -10, expr: "joyCry", look: [.6, -.9], legs: false }), Mt = P("mateo", 640, 1190, 540, t, { yaw: -14 + sh, expr: "noNo", look: [-.75, -.5], talk: x.talk("L25", t), legs: false, hands: { R: { at: [775, 1800], z: -.4, pose: "fist", aim: [-.6, .3, -.6], over: false } } });
    return far(wt, { stripes: 0, ...COLD }, [560, 900], 1.5) + push(all(g, Mt), x.fu, 1, 1.05, [600, 1200]);
  },
  24(t, x, wt) {
    if (x.framing === "A") { const g = P("lucia", 400, 1010, 520, t, { yaw: 26, expr: "impatient", look: [.75, .5], roll: 5 * Math.sin(t * 5), talk: x.talk("L26", t), legs: false, hands: { R: { at: [735, 1690], z: 1.0, pose: "relax", aim: [.8, .2, .3], palm: "up" === 1 ? "up" : undefined } }, thread: "R" }), Mt = P("mateo", 850, 1350, 430, t, { yaw: -24, roll: 6, lean: 8, expr: "noNo", look: [-.8, -.7], legs: false });
      return far(wt, { stripes: 0, ...COLD }, [520, 860], 1.35) + push(all(Mt, g), x.fu, 1, 1.04, [540, 1100]); }
    const c = x.cue.pull24, u = rp(t, c, c + .4), us = rp(t, c + .3, c + .5) - rp(t, c + 1.0, c + 1.2), w = [lerp(800, 560, u), lerp(1760, 1560, u)], Mt = P("mateo", lerp(720, 670, u), 1130, 500, t, { yaw: lerp(-20, 0, us), roll: 9, lean: 10 * u, expr: LL.F("looksAtUs", "givesIn", rp(t, c + 1.0, c + 1.4)), look: [lerp(-.6, 0, us), lerp(-.5, 0, us)], blink: 0, legs: false, hands: { R: { at: w, z: .95, pose: "relax", aim: [-.8, -.5, .2] } }, thread: "R" }), g = P("lucia", 120, 960, 480, t, { yaw: 40, expr: "impatient", look: [.8, .5], talk: x.talk("L26", t), legs: false, hands: { R: { at: [w[0] - 40, w[1] + 60], z: 1.1, pose: "grip", aim: [.9, -.1, .2] } }, thread: false });
    return far(wt, { stripes: 0, ...COLD }, [560, 900], 1.5) + push(all(g.front, Mt.svg, g.hands), x.fu, 1, 1.04, [560, 1150]);
  },
  25(t, x, wt) {
    const c = x.cue; if (x.framing === "A") { const u = rp(t, c.lay25, c.lay25 + .8), a = gapArm({ who: "her", t, wt, at: [596, lerp(800, 905, u)] }), hp = [lerp(470, 572, u), lerp(1230, 1000, u)];
      return cam(S.side(wt, { beam: 0, ...COLD }).all({ arm: darkFace(t, .25) + a.under, people: sideKids(t, wt, { l: { expr: "joyCry", look: [.6, -.3], yaw: 44, hands: { R: { at: [hp[0] - 72, hp[1] + 42], z: .9, pose: "grip", aim: [.8, -.5, .2] } } }, m: { expr: LL.F("givesIn", "stiff", u), look: [.6, -.75], hands: { R: { at: hp, z: .6, pose: "flat", aim: [.4, -.9, .1] } }, thread: "R" }, b: { expr: "longLook", look: [-.75, -.2], drip: false } }) + a.over }), [lerp(530, 520, x.fu), lerp(960, 985, x.fu)], lerp(1.3, 1.45, x.fu)); }
    const q = c.close25.map((v) => rp(t, v, v + .55)), a = gapArm({ who: "her", t, wt, at: [620, 700], len: 520, macro: true, curl: [q[0], q[1], q[2], q[3]], thumb: rp(t, c.close25[0] - .15, c.close25[0] + .45), spread: 1 }), g = a.grip, fa = rp(t, c.close25[1], x.f1);
    const ma = PP.bigArm({ who: "mateo", from: [-40, 2080], el: [190, 1640], to: [g[0] - 118, g[1] + 128], w: 100, len: 235, side: 1, pose: "flat", ang: -42, t: wt, thread: 1, sleeve: false });
    return push(cam(S.side(wt, { beam: 0, ...COLD }).all(), [600, 860], 1.9) + `<g opacity="${(.9 * fa).toFixed(3)}">${bigDark(t)}</g>` + a.under + ma.svg + a.over, x.fu, 1, 1.08, [560, 1000]);
  },
  26(t, x, wt) {
    const o = { stripes: 0, ...COLD }; if (x.framing === "B") { const T = x.at("L29"), call = x.talk("L29", t), turn = Math.sin((t - T) * 1.7), lx = 300, y0 = 806, wtL = t, m = P("mama", lx - 24, 0, 27, t, { floor: y0 + 2, yaw: 50 * turn, expr: "calls", look: [turn, 0], talk: call, hands: { R: { p: [.95, -.35 + .06 * turn], z: .3, pose: "fist", aim: [.2, -1, .1] } }, thread: "R" });
      return cam(S.hill(wt, { calm: 1, lampArt: false, lamp: [lx + 6, y0 - 160, 30] }).all({ lamp: m.svg + S.lanternOf(lx + 5, y0 - 138, 34, wtL) }), [lerp(480, 420, x.fu), lerp(930, 890, x.fu)], lerp(1.25, 1.7, x.fu)); }
    const C = x.framing === "C", u = C ? rp(t, x.f0 + .35, x.f0 + .7) : 0, tn = C ? 1 : rp(t, x.f1 - .5, x.f1), g = P("lucia", 580, 1080, 600, t, { yaw: lerp(8, -34, tn), pitch: lerp(-8, 0, tn), expr: LL.F("joyCry", "frozenSmile", u), look: [lerp(.2, -.9, tn), lerp(-.9, -.05, tn)], blink: 0, legs: false }), Mt = P("mateo", 150, 1520, 380, t, { yaw: 26, expr: "stiff", look: [.7, .6], blink: 0, legs: false });
    return far(wt, o, [C ? 500 : 620, 860], 1.5) + push(all(g, Mt), x.fu, 1, 1.05, [560, 1100]);
  },
  27(t, x, wt) {
    const c = x.cue, go = rp(t, c.flow27, c.flow27 + .8), o = { stripes: 0, calm: lerp(1, .8, go), hang: 1, drip: 1, lamp: false }, br = (t - c.breath27) % 2.3, sink = rp(t, x.t0, x.t0 + 1.3), upE = rp(t, c.up27, c.up27 + .25), fy = lerp(470, 545, sink), k = 640;
    const f = H.face({ x: 545, y: fy, k, t, roll: 180, half: .45, flow: 1.15, hair: { t: t * .5, len: 1.0, n: 27, spread: 1.15, weed: true } }), W = [432, 1610], pts = [[420, 40], [285, 600], [272, 1070], [240, 1330], [398, 1480], [430, 1545], W], arm = H.arm({ pts, w: 80, t, wt, side: -1, owner: "llorona.last", drip: false }), id = LL.uid("la"), low = `<clipPath id="${id}"><path d="M-100 1160H1200V2000H-100Z"/></clipPath><g clip-path="url(#${id})">${arm}</g>`, lx = 176, ly = 892, lamp = glow(lx, ly - 34, 150, "#ffb24a", .75) + glow(lx, ly - 34, 60, "#ffe0a0", .9) + P("mama", lx - 24, 0, 21, t, { floor: ly, yaw: 60 * Math.sin(t * 1.4), expr: "calls", hands: { R: { p: [.95, -.35], z: .3, pose: "fist", aim: [.2, -1, .1] } } }).svg + S.lanternOf(lx + 1, ly - 108 + 92 * 0, 26, t);
    const { g, Mt, b } = trio(t, { l: { yaw: -24, expr: "frozenSmile", look: [-.9, -.15], hands: { L: { free: false, at: [470, 1850], z: .8, pose: "fist", aim: [.2, -.9, .2] } } }, m: { yaw: 22, expr: "stiff", look: [.35, -.9], hands: { L: { at: [120, 1850], z: .5, pose: "rest", aim: [.3, .8, .4] }, R: { at: [436, 1800], z: 1, pose: "fist", aim: [.1, -.98, .2] } } }, b: { warm: 1, drip: false, expr: "warmHush", look: [lerp(-.95, -.35, upE), lerp(-.2, -.95, upE)], talk: x.talk("L30", t) } });
    const hd = H.hand({ x: W[0], y: W[1], ang: 88, len: 262, side: 1, who: "her", curl: [1, 1, 1, 1], thumb: 1, t: wt, wt, wristW: 66, wet: false }), hu = rp(t, c.finger27, c.finger27 + .35), hm = b.at.mouth, hs = PP.bigArm({ who: "boy", from: [1190, 2010], el: [1010, 1900], to: [lerp(980, hm[0] + 58, hu), lerp(1840, hm[1] + 176, hu)], w: 84, len: 190, side: -1, ang: -106, pose: "hush", t, warm: 1, wt });
    return push(S.under(wt, o).all({ gap: "", hang: lamp + arm + f.back + f.front, people: g.front + g.hands + low + Mt.front + Mt.hands + hd.under + hd.over + b.svg + hs.svg }), rp(t, x.t0 + 1, x.t1) , 1, 1.045, [540, 800]) + breath(b.at.mouth[0] - 10, b.at.mouth[1], t, c.breath27 + Math.floor((t - c.breath27) / 2.3) * 2.3, 420, -1, br >= 0 ? .55 : 0) + (go > 0 ? oneDrop(t, c.flow27) : "");
  },
};
// far up in the dark over the gap: only two pale streams, no movement of the mouth
const darkFace = (t, a) => (a <= 0 ? "" : `<g opacity="${a}">${H.face({ x: 760, y: 250, k: 170, t, roll: 176, half: .9, bare: true }).front}</g>`);
const bigDark = (t) => { const f = H.face({ x: 925, y: 235, k: 620, t, roll: 176, half: .8, hair: { t: t * .5, len: .55, n: 15, spread: .7 } }); return f.back + f.front; };
const oneDrop = (t, t0) => { const u = clamp((t - t0) / .4); return u <= 0 || u >= 1 ? "" : oval(540, 200 + 1000 * u * u, 9, 16, "#e6f4f4", .95); };
export function draw(shot, t, x) { PP.resetIds(); return F[shot](t, x, wtOf(t, x)); }
