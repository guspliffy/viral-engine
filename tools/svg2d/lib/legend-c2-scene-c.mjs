// The Curupira 2, scenes 24-31: the yard, the gate, the hand, the two of them. Opus 5.6, 31 Dec 2026. draw(shot, t, x): t board seconds, x = the board's kit.
import { CU, CP, PP, K2, S, BE, IT, M, E, INK, lerp, clamp, mix, ease, st, C, P, O, fill, line, form, quad, oval, brush, seg, tk, ex, push, slow, N, nina, side, knots } from "./legend-c2-stage.mjs";
import { yard } from "./legend-cu-yard.mjs"; import { forest } from "./legend-cu-forest.mjs"; import { trail } from "./legend-cu-prints.mjs"; import { head as BEAST } from "./folklore/cast/curupira-head.mjs";
// a burnt arm that hangs at the side of a standing one (30)
const hangArm = (t, p, side, k, owner, sleeve = null) => K2.arm({ from: p, to: [p[0] + side * .34 * k + 5 * Math.sin(t * 1.5 + side), p[1] + 1.95 * k], bend: -side, l1: 1.05 * k, l2: 1.0 * k, k, t, owner, kind: "bark", w: [.19 * k, .14 * k, .1 * k], sleeve, hand: { ang: 92 - side * 6, side: -side, open: .8, curl: .4, spread: .3, S: .55 * k, claw: .5 } }).svg;
const br = (t, a = 1) => a * Math.sin(t * 1.9), KIND = { name: "promise", mw: 1.1 }, BLUE = () => ({ f: M.shirt, s: M.shirtS, l: M.shirtL });
const out = (o) => PP.person("hunter", { hat: false, light: { from: [0, 1500], a: 0 }, expr: KIND, ...o });
// the house at night with the burning door behind her
const house = (t, z, at, heat = 1, dx = 0, dy = 0) => { const R = yard("YARD", { t, rain: 0, win: 0, door: 1, puddle: false, noPuddle: true }), [hx, hy] = R.at.door; return push(R.back + R.ground + R.front + (heat > .01 ? K2.halo(hx, hy, 300, .95 * heat, E.flameO) + K2.halo(hx, hy + 60, 760, .5 * heat, E.ember) : ""), z, at, dx, dy); };
const woods = (t, z = 1, at = [540, 900], dx = 0) => { const R = forest("FACE", { t }); return push(R.back + R.ground, z, at, dx); };
// the second one without his kindness: burnt head with hair of fire over Papa's blue shirt. x, y = middle of the face
function shirtBeast({ x, y, k, yaw = 0, roll = 0, pitch = 4, t, jaw = .12, side = 1, look = [0, .5] }) {
  const c = BLUE(), B = BEAST({ x, y, h: 1.36 * k, yaw, pitch, roll, t, jaw, throat: .6, look, lod: 2 }), sx = x - .12 * k * Math.sin(yaw * Math.PI / 180), q = (u, v) => [sx + u * k, y + .95 * k + v * k];
  const body = form(C([q(-.3, -.12), q(-.8, .06), q(-1.12, .34), q(-1.2, 1.1), q(-1.12, 4), q(1.12, 4), q(1.2, 1.1), q(1.12, .34), q(.8, .06), q(.3, -.12)], true, .42), c.f, 6.5, fill(C([q(.25, -.3), q(1.5, 0), q(1.5, 4), q(.5, 4), q(.6, 1.4)]), c.s, .75) + brush([q(-.7, .4), q(-.76, 1.2), q(-.7, 2.4)], [2, .06 * k, 3], c.s, .8) + brush([q(-.95, .3), q(-1.02, .7), q(-1.0, 1.2)], [2, .04 * k, 2], c.l, .8));
  const V = form(P([q(-.2, -.1), q(.2, -.1), q(.03, .62)]), M.barkD, 5, K2.ember([q(-.02, 0), q(.05, .25), q(.02, .5)], .03 * k, t, 1, 9)), col = (s) => form(P([q(s * .2, -.2), q(s * .46, -.06), q(s * .42, .36), q(s * .03, .5)]), c.f, 6, s === side ? fill(quad(...q(-2, -2), ...q(2, 2)), c.s, .35) : ""), neck = form(C([q(-.22, -.5), q(.22, -.5), q(.26, .1), q(-.26, .1)]), M.barkS, 6);
  return { back: B.back ?? "", svg: neck + V + body.replace(/$/, "") + V + col(-1) + col(1) + B.svg, at: B.at, sh: q(1.0, .42) };
}
// the last picture. a = seconds since 31 began
function last(t, x, o = {}) {
  const c = x.cue, R = yard("TREES", { t, puddle: false, rain: 0 }), a = t - x.t0, adv = a * .16, far = 7.0 + adv, stp = a * .95, sc = (Y) => R.cam.project([0, Y, 0]).s / R.cam.project([0, 7.2, 0]).s, hH = tk(t, [[c.hat31 - .08, .5], [c.hat31 + .12, 1.5], [c.hat31 + .9, .75]]), hS = tk(t, [[c.shirt31 - .08, .5], [c.shirt31 + .12, 1.5], [c.shirt31 + .9, .75]]);
  const T1 = trail("it", [[.04, 1.6], [.35, 4.6], [.5, far]], { cam: R.cam, t, glow: .9, len: .7 }), T2 = trail("it", [[1.92, 1.6], [1.75, 4.6], [1.62, far]], { cam: R.cam, t, glow: .9, len: .7 }), T3 = trail("nina", [[1, 1.6], [1.05, 4.6], [1.06, far]], { cam: R.cam, t, len: .32 });
  const at = (X, Y) => R.cam.project([X, Y, 0]), p = at(.5, far), q = at(1.62, far), m = at(1.06, far), s = Number.isFinite(sc(far)) ? sc(far) : 1, lk = st(t, c.look31, c.look31 + .6), hx = m.x - 60 * s, hy = m.y - 342 * s;
  const G = nina({ t, x: m.x, y: m.y - 350 * s, k: 92 * s, yaw: lerp(178, 150, lk), headYaw: tk(lk, [[0, 176], [1, 72]]), pitch: 4 * (1 - lk), bare: true, pose: "walk", step: stp * 1.6, legs: true, expr: N.horror, look: [.3, .2], blink: lk > 0 ? 0 : undefined, hands: { L: { at: [hx, hy], z: .1, pose: "fist" } } });
  const A = BE.walker({ x: p.x, y: p.y, k: .82 * s, t, step: stp, wear: "hat", hand: [m.x - 62 * s, m.y - 345 * s], side: 1, hot: hH }), B = BE.walker({ x: q.x, y: q.y, k: .82 * s, t, step: stp + 1, wear: "shirt", hot: hS });
  return { svg: R.back + R.ground + T1.svg + T2.svg + T3.svg + A.light + B.light + A.svg + B.svg + G.svg + R.front + (R.light ?? ""), A, B, G };
}
// his hand (six fingers) and hers, close. o: close 0..1 per finger, pull, thumb
function grip(t, o) {
  const { each, pull = 0, x = 560, y = 1130, S = 520 } = o, kx = x - 60 - pull, G = kidGrip(t, kx, y + 10, pull), H = K2.arm({ from: [1400, y + 330], to: [x + 330 - pull * .4, y + 40], bend: 1, l1: 420, l2: 420, k: 620, t, owner: "out.L", w: [130, 104, 78], sleeve: { u: .72, c: BLUE(), f: 1.55 }, hand: { ang: 186, side: 1, n: 5, open: 1, each, spread: .45, curl: .1, S, thumb: o.thumb ?? 1 } });
  return G + H.under + H.thumb;
}
const kidGrip = (t, x, y, pull) => K2.arm({ from: [-220, y + 260], to: [x - 90, y + 16], bend: -1, l1: 420, l2: 420, k: 420, owner: "nina.R", sk: K2.NSKIN(), w: [86, 70, 50], sleeve: { u: .5, f: 1.6, c: { f: M.dress, s: M.dressS, l: M.dressL } }, hand: { ang: -4 + 3 * Math.sin(t * 23) * (pull ? 1 : 0), side: -1, open: .85, curl: .3, spread: .25, S: 300 } }).svg;

const SH = {
  24(t, x) {
    const c = x.cue; if (x.framing === "A") { const op = st(t, c.open24, c.open24 + .3), R = S.door({ t, open: op, nail: false }), u = clamp((t - c.open24 - .3) / 1.0), G = nina({ t, x: lerp(430, 318, ease(u * 1.3)), y: lerp(930, 905, u), k: lerp(150, 118, u), yaw: 178, headYaw: 176, bare: true, pose: "run", step: u * 3.2, expr: N.scared, wind: [.2, 0] });
      const hole = K2.halo(315, 1000, 420, .5 * op, mix(E.point, M.shirt, .5)), man = R.at.hole ? "" : ""; void man; return push(R.back + hole + G.svg + R.light, lerp(1.15, 1.6, ease(x.fu)), [330, 980]); }
    const u = st(t, c.kneel24, c.kneel24 + .45), a = st(t, c.kneel24 + .25, c.kneel24 + .8), m = out({ t, x: 560, y: lerp(640, 800, u) + br(t, 2), k: 290, yaw: 0, pitch: 4, roll: 3, expr: KIND, talk: x.talk("L22", t) }), sy = lerp(640, 800, u) + br(t, 2) + 262, AR = [-1, 1].map((q) => K2.arm({ from: [560 + 132 * q, sy + 14], elbow: [560 + lerp(200, 262, a) * q, sy + lerp(230, 176, a)], to: [560 + lerp(190, 352, a) * q, sy + lerp(420, 8, a)], k: 290, t, owner: q < 0 ? "out.L" : "out.R", w: [54, 44, 33], sleeve: { u: .85, c: BLUE(), f: 1.4 }, hand: { ang: q < 0 ? lerp(100, 232, a) : lerp(80, -52, a), side: -q, open: 1, spread: .5, curl: .1, S: 200 } }).svg + fill(oval(560 + 122 * q, sy + 14, 58, 52), BLUE().f)).join(""), g = S.gate({ y0: 1260, y1: 2100 });
    const v = clamp((t - x.f0) / (x.f1 - x.f0)), G = nina({ t, x: lerp(180, 330, v), y: lerp(1720, 1490, v) + 14 * Math.abs(Math.sin(v * 9)), k: lerp(420, 330, v), yaw: 168, headYaw: 164, bare: true, pose: "run", step: v * 3, wind: [-.2, 0] }); return push(woods(t) + m.back + m.front + AR + g.back + g.svg + G.svg, slow(x, 1, 1.05), [560, 950]);
  },
  25(t, x) {
    const c = x.cue, u = st(t, x.t0, c.stop25), h = st(t, x.t0 + .1, x.t0 + 1.4), G = nina({ t, x: 540, y: lerp(765, 800, u) + 3 * br(t), k: lerp(376, 400, u), yaw: 0, headYaw: 4, pitch: -4, bare: true, expr: ex(t, [[0, N.scared], [c.stop25 + .1, N.shout]]), look: [.1, -.1], talk: x.talk("L23", t), hands: { L: { at: [300, 1520], z: .1, pose: "fist" }, R: { at: [780, 1520], z: .1, pose: "fist" } }, wind: [0, .1 * (1 - u)] });
    return push(house(t, 1.5, [700, 1000], .35 + .65 * h, -330, -60) + G.svg + S.gate({ y0: 1640, y1: 2200 }).svg, slow(x, 1, 1.06), [540, 850]);
  },
  26(t, x) {
    const c = x.cue; if (x.framing === "A") { const u = st(t, x.f0, c.hand26 + .3), g = S.gate({ y0: 1330, y1: 2200 }), m = out({ t, x: 600, y: 760 + br(t, 2), k: 440, yaw: -4, headYaw: 0, pitch: 5, roll: 9, expr: KIND, look: [-.2, .2], talk: x.talk("L24", t) }), A = K2.arm({ from: [400, 1230], to: [lerp(330, 300, u), lerp(1640, 1500, u)], elbow: [lerp(215, 190, u), lerp(1500, 1390, u)], k: 440, t, owner: "out.L", w: [84, 66, 46], sleeve: { u: .8, c: BLUE(), f: 1.4 }, hand: { ang: lerp(70, 40, u), side: 1, open: 1, spread: .5, curl: .1, S: 300 } }); return push(woods(t, 1.3) + m.back + m.front + g.back + g.svg + A.svg + fill(oval(418, 1190, 66, 72), BLUE().f), slow(x, 1, 1.06), [560, 850]); }
    const u = st(t, x.f0, x.f0 + .4), g = S.gate({ y0: 1400, y1: 2200, seed: 7 }), G = nina({ t, x: 420, y: lerp(960, 890, u) + 3 * Math.sin(t * 9), k: 400, yaw: 10, headYaw: 14, pitch: lerp(4, 16, u), bare: true, blink: 0, expr: N.still, look: [.3, 1], hands: { L: { at: [230, 1392], z: .5, pose: "grip", aim: [0, .9, .3] }, R: { at: [590, 1392], z: .5, pose: "grip", aim: [0, .9, .3] } } });
    const sh = form(C([[760, 2200], [770, 1700], [860, 1440], [1000, 1350], [1240, 1330], [1240, 2200]]), M.shirt, 7, fill(C([[960, 1340], [1300, 1300], [1300, 2300], [940, 2300], [900, 1700]]), M.shirtS, .8) + brush([[850, 1560], [830, 1760], [850, 2000]], [3, 14, 4], M.shirtL, .8));
    return push(house(t, 1.5, [700, 1000], .9, -330, -60) + G.back + G.front + g.svg + G.hands + sh + S.night(420, 1000, 620, 1400, .4), slow(x, 1, 1.05), [440, 950]);
  },
  27(t, x) {
    const c = x.cue; if (x.framing === "A") { const u = st(t, x.f0 + .1, x.f1), R = S.doorway({ t }), G = IT("big", { t, plain: true, x: 540, y: lerp(1690, 1760, u), k: lerp(.9, 1.0, u), u: clamp((t - c.step27) / .85), head: { hair: false, jaw: .35 } }), f = (t - c.vine27 + .1) / .45, vy = 1150 + 560 * clamp(f) ** 2;
      const V = K2.vine({ t, w: 24, pts: f < 1 ? [[300, vy - 260], [350, vy - 80], [290, vy + 110], [360, vy + 290]] : [[170, 1740], [300, 1790], [440, 1735], [590, 1790], [720, 1750]], knots: [] }); return push(R.back + G.light + G.svg + BE.hat({ x: G.at.face[0], y: G.at.face[1] - 30, k: 330 * lerp(.98, 1.08, u), roll: 3, pitch: 10 }) + V, slow(x, 1, 1.08), [540, 850]); }
    const u = st(t, c.grab27 - .3, c.grab27 + .16), g = S.gate({ y0: 1480, y1: 2200 }), H = [lerp(560, 600, u), 1270], m = out({ t, x: 900, y: 700, k: 380, yaw: -34, headYaw: -44, pitch: 8, roll: 4, expr: KIND, look: [-.6, .5] }), A = K2.arm({ from: [800, 1050], to: [H[0] + lerp(190, 165, u), H[1] + 20], elbow: [860, 1310], k: 380, t, owner: "out.L", w: [74, 58, 42], sleeve: { u: .85, c: BLUE(), f: 1.45 }, hand: { ang: 186, side: 1, n: 5, open: 1, each: u > .5 ? [.38, .38, .38, .38, .38] : undefined, spread: .35, curl: .15, S: 250 } }), root = fill(oval(812, 1046, 84, 76), BLUE().f);
    const G = nina({ t, x: lerp(170, 250, u), y: lerp(900, 850, u), k: 330, yaw: 40, headYaw: tk(t, [[x.f0, -58], [c.grab27 - .15, -50], [c.grab27 + .25, -40]]), roll: -6, bare: true, blink: 0, expr: N.scream, look: [-.9, 0], talk: x.talk("L25", t), hands: { R: { at: [lerp(430, H[0] - 40, u), lerp(1420, H[1] + 6, u)], z: .12, pose: "grip", aim: [1, .1, .1], swing: 30 } }, wind: [-.25, 0] });
    return push(woods(t, 1.2) + K2.halo(-60, 900, 900, .55, E.ember) + m.back + m.front + G.back + g.svg + G.front + (u > .5 ? G.hands : "") + A.svg + root + (u > .5 ? "" : G.hands), slow(x, 1, 1.06), [460, 1000]);
  },
  28(t, x) {
    const c = x.cue, F = c.fingers28, bg = woods(t, 1.7) + K2.halo(-100, 1000, 900, .45, E.ember) + S.gate({ y0: 1390, y1: 2300 }).svg; if (x.framing === "A") { const each = [4, 3, 2, 1, 0].map((i) => 1 - .62 * st(t, F[i] - .06, F[i] + .14)); return push(bg + grip(t, { each }), slow(x, 1.22, 1.32), [560, 1150]); }
    const p = 34 * Math.abs(Math.sin((t - x.f0) * 9)) * st(t, x.f0, x.f0 + .15); void p; const u = st(t, x.f0, x.f0 + .18), q = Math.abs(Math.sin((t - x.f0) * 5.2)), g = S.gate({ y0: 1500, y1: 2300 }), W = [690 - 26 * q, 1285 + 8 * q];
    const G = nina({ t, x: 330 - 34 * u - 26 * q, y: 800 + 10 * q, k: 420, yaw: 34, headYaw: lerp(36, 26, q), roll: -7 - 4 * q, pitch: -4, bare: true, blink: 0, expr: N.horror, look: [.9, -.35], hands: { R: { at: W, z: .12, pose: "grip", aim: [1, .1, .1], swing: 20 }, L: { at: [610 - 24 * q, 1400], z: .3, pose: "grip", aim: [1, -.3, .1], swing: 20 } }, wind: [-.1 * q, 0] });
    const H = K2.arm({ from: [1420, 1560], to: [W[0] + 215, W[1] + 14], bend: 1, l1: 330, l2: 330, k: 520, t, owner: "out.L", w: [120, 90, 56], sleeve: { u: 1.25, c: BLUE(), f: 1.55 }, hand: { ang: 186, side: 1, n: 5, open: 1, each: [.38, .38, .38, .38, .38], spread: .45, curl: .1, S: 330, thumb: .8 + .2 * Math.sin((t - x.f0) * 6) } });
    return push(woods(t, 1.3) + K2.halo(-60, 900, 900, .5, E.ember) + G.back + g.back + g.svg + G.front + G.hands + H.under + H.thumb, slow(x, 1, 1.05), [560, 1100]);
  },
  29(t, x) {
    const c = x.cue; if (x.framing === "A") { const R = yard("TREES", { t, puddle: false, rain: 0 }), l = st(t, c.light29, c.light29 + .9), T = trail("it", [[1.0, 11], [.82, 8], [.9, 5], [1.05, 2.2]], { cam: R.cam, t, glow: .25 + .65 * l, len: .82, step: .95 }), m = R.cam.project([.95, 4, 0]);
      const Z = out({ t, x: 745, y: 1590, k: 330, yaw: 172, headYaw: 168 }), back = Z.back + Z.front;
      return push(R.back + R.ground + T.svg + K2.halo(m.x, m.y, 760, .5 * l, E.ember) + T.smoke + R.front + S.gate({ y0: 1560, y1: 2200 }).svg + back, slow(x, 1, 1.08), [m.x, 1050]); }
    const Q = nina({ t, x: 540, y: 960, k: 640, yaw: 0, headYaw: 8, pitch: 2, legs: false, blink: 0, expr: N.horror, look: [.35, -.1] }); return push(house(t, 1.6, [540, 1000], 1, -200, 0) + Q.svg + K2.halo(60, 900, 760, .35, E.ember), slow(x, 1, 1.07), [540, 960]);
  },
  30(t, x) {
    const c = x.cue; if (x.framing === "A") { const u = st(t, c.hat30 - .05, c.hat30 + .75), F = K2.inside({ x: lerp(780, 730, u), y: lerp(470, 860, u), k: 590, yaw: -30, roll: -14 + br(t, .5), pitch: 9, t, split: -.75, open: 1, hot: 1, jaw: .16 }), G = nina({ t, x: 280, y: 1400, k: 400, yaw: 10, headYaw: -4, pitch: -3, blink: 0, expr: N.horror, look: [tk(t, [[c.hat30, -.1], [c.hat30 + .6, .8]]), -.1] }); return push(woods(t, 1.2) + F.back + hangArm(t, [F.at.shoulderL[0] + 30, F.at.shoulderL[1] + 40], -1, 590, "inside.L") + F.front + G.svg + K2.halo(900, 900, 900, .3, E.ember), slow(x, 1, 1.05), [520, 1050]); }
    const n = Math.sin(Math.PI * clamp((t - c.nod30) / 1.0)) ** 1.0, y = 760 + 54 * n, A = K2.inside({ x: 270, y, k: 330, yaw: 38, roll: 5, pitch: 4 + 16 * n, t, split: -.75, open: 1, hot: 1, jaw: .1 }), B = shirtBeast({ x: 815, y: y + 10, k: 330, yaw: -38, roll: -5, pitch: 4 + 16 * n, t, jaw: .1 }), G = nina({ t, x: 540, y: 1400, k: 300, yaw: 0, headYaw: 0, pitch: 2, blink: 0, expr: N.horror, look: [.7 * Math.sin((t - x.f0) * 2.6), -.6] });
    return push(woods(t, 1.1) + A.back + hangArm(t, [A.at.shoulderL[0] + 20, A.at.shoulderL[1] + 30], -1, 330, "inside.L") + A.front + (B.back && !B.svg.includes(B.back) ? B.back : "") + B.svg + hangArm(t, [B.sh[0], B.sh[1]], 1, 330, "out.R", { u: .55, f: 1.6, c: BLUE() }) + G.svg + K2.halo(540, 900, 900, .25, E.ember), slow(x, 1, 1.05), [540, 1050]);
  },
  31(t, x) {
    const R = last(t, x), hd = x.framing === "B" ? R.A.at.head : x.framing === "C" ? R.B.at.head : null; if (hd) return push(R.svg, slow(x, 2.0, 2.12), [hd[0], hd[1] + 160], 540 - hd[0], 930 - hd[1] - 160);
    return push(R.svg, x.framing === "A" ? slow(x, 1, 1.06) : lerp(1.03, 1.16, x.fu), [540, 1000], 0, 130);
  },
};
export const HAS = Object.keys(SH).map(Number);
export const draw = (n, t, x) => SH[n](t, x);
