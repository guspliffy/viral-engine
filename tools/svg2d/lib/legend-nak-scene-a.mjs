// Mae Nak, scene A: shots 1-8 (dinner, the graves, the friend under the floor). Opus 5.6, 28 Dec 2026.
//   export HAS, draw(shot, s, x)   s = seconds into the shot, x = { t, d, u, talk(who), cue(name) }
import * as NK from "./legend-nak-look.mjs";
import * as N from "./legend-nak-people.mjs";
import * as S from "./legend-nak-sets.mjs";
import { spoon, foot, floorTop, farGate } from "./legend-nak-kit.mjs";
const { M, E, K, hit, shake, lerp, clamp, sm, glow, cam, g, grp, dark, oval, brush, mix, INK, rect, D2R } = NK;
export const HAS = [1, 2, 3, 4, 5, 6, 7, 8];
const room = (o = {}) => S.wall({ floorY: 1330, beam: 60, post: [-40, 1000], seed: 2, ...o });
// the two at dinner, nose to nose: the first picture of the film
export function dinner(s, x, o = {}) {
  const t = x.t, br = Math.sin(t * 1.3), tr = shake(t, 1.4), k = 312, h = { x: 318 + tr[0], y: 560 + tr[1], k }, n = { x: 574, y: 522 + 3 * br, k }, st = .5 + .5 * Math.sin(t * 2.1);
  const hub = N.hub({ ...h, t, yaw: 62, headYaw: 72, pitch: o.pitch ?? 0, pose: "kneelSit", bow: 7, lean: 5, smile: o.smile ?? 1, expr: "fear", look: o.look ?? [.8, -.12], sweat: o.sweat ?? .45, beads: 1, blink: o.blink ?? 0, light: -1, rim: E.rimLamp, rimSide: -1, hands: { L: { at: [330, 1560], z: .7, aim: [.25, 1, .1], pose: "flat" }, R: { at: [452, 1440], z: .3, aim: [.5, .9, .1], pose: "rest" }, ...(o.hh ?? {}) } });
  const wL = o.wL ?? [h.x + .3 * k, h.y + (.82 - .05 * st) * k], bw = o.bowl ?? [486, 1010 + 4 * br], wR = [bw[0] + 104, bw[1] + 96];
  const nak = N.nak({ ...n, t, yaw: -30, headYaw: -42, roll: -10 + .8 * br, pitch: 5, lean: -13, bow: 6, pose: "kneelSit", gy: 1.05, expr: { name: "smileClosed", ...(o.nx ?? {}) }, look: o.nlook ?? [-.85, .1], talk: x.talk("W"), rot: 1, rim: E.rimMoon, rimSide: 1, stare: .5, arms: { L: { points: [null, [566, 1130], wL], at: wL, to: -122 + 4 * st, hand: "open", size: 1.05, spread: .9, w: .105, ...(o.aL ?? {}) }, R: { points: [null, [790, 1180], wR], at: wR, to: 196, hand: "hold", size: .95, side: -1, root: -.12, ...(o.aR ?? {}) } } });
  return { hub, nak, h, n, bw };
}
export const table = (s, x, D, o = {}) => room(o.room) + (o.win ?? S.windowAt(420, 170, 560, 560, { open: 0 })) + S.lampLight(60, 1450, 760, x.t, .8) + D.hub.svg + D.nak.body + N.bundle(748, 1330, 196, -5, { hand: o.hand ?? 0, t: x.t }) + D.nak.hands + (o.bowl === false ? "" : S.bowl(D.bw[0], D.bw[1], 190, { t: x.t, steam: 1, worms: o.worms })) + dark(400, 900, 620, 1400, .72, "#04070b") + glow(150, 1800, 420, E.lamp, .5, { sq: .32, screen: true }) + S.lamp(96, 1600, 380, x.t) + glow(96, 1370, 330, E.flame, .45, { screen: true });
// the frames in the picture's own time: shot 3 { grave, hand, close }, 5 { gap, under }, 6 { gate }
export const CUEDEF = { grave3: 2.4, hand3: 3.9, close3: 4.9, gap5: 1.0, under5: 2.2, gate6: 1.7 };
export const DUR = { 1: 2.4, 2: 2.2, 3: 6.0, 4: 2.2, 5: 4.8, 6: 3.4, 7: 2.4, 8: 2.2 };
export const MOODS = { 6: "field" };
const L = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const shots = {
  1(s, x) { const D = dinner(s, x), z = lerp(1.0, 1.08, sm(0, x.d, s)) + .05 * hit(s, 0, .12); return cam(lerp(486, 470, s / x.d), lerp(830, 790, s / x.d), 1.2 * z, table(s, x, D)); },
  2(s, x) {   // very close: her thumb wipes the sweat from under his eye, slowly outward
    const u = K([[.25, 0], [1.2, 1]], s), w = [lerp(352, 334, u), lerp(716, 706, u)];
    const D = dinner(s, x, { wL: w, sweat: lerp(.35, .62, u), look: [.75, .1], aL: { points: [null, [596, 1100], w], hand: "open", side: -1, to: lerp(-96, -100, u), size: 1.05, spread: .7, thumb: [lerp(20, 34, u), -10, 1.3] } });
    return cam(lerp(470, 462, s / x.d), lerp(700, 690, s / x.d), lerp(2.0, 2.14, sm(0, x.d, s)), table(s, x, D)); },
  3(s, x) { const g3 = x.cue("grave3"), h3 = x.cue("hand3"), c3 = x.cue("close3"), op = s < c3 ? K([[1.45, 0], [1.62, 1.12], [1.8, .96], [2.0, 1]], s) : K([[c3 + .55, 1], [c3 + .95, 0]], s), gust = hit(s, 1.45, .5);
    const wx = 480, wy = 250, ww = 520, wh = 560, view = S.graves(ww, wh, x.t);
    if (s >= g3 && s < h3) { const q = (s - g3) / (h3 - g3); return cam(lerp(660, 700, q), lerp(1130, 1200, q), lerp(1.0, 1.24, sm(0, 1, q)), S.graves(1180, 1960, x.t)) + `<g transform="translate(0 0)">${S.beam(-120, -300, 170, 2600)}${S.beam(1030, -300, 170, 2600)}</g>` + glow(540, 1500, 500, E.moonG, .1); }
    if (s >= h3 && s < c3) { const q = s - h3; return cam(590, 1330, 2.5 + .12 * q, room() + S.lampLight(100, 1450, 600, x.t, .8) + N.nak({ x: 640, y: 560, k: 300, t: x.t, yaw: -14, pose: "kneelSit", gy: 1.05, arms: { L: { points: [null, [400, 1010], [500, 1260]], at: [500, 1260], to: 20, hand: "flat", size: .9 }, R: { points: [null, [890, 1010], [820, 1230]], at: [820, 1230], to: 160, hand: "flat", side: -1, size: .9 } } }).body + N.bundle(660, 1310, 250, -4, { hand: K([[.05, .15], [.5, 1]], q), t: x.t * 2 }) + dark(590, 1330, 200, 620, .75, "#04070b")); }
    // her arm: she looks at him all the time; it grows back to the window, joint after joint
    const back = s >= c3, q = s - c3, k = 270, nx = 330, ny = 640, gr = back ? K([[.0, 0], [.18, .34], [.26, .36], [.42, .72], [.5, .74], [.62, 1]], q) : 0, hd = [wx + ww * lerp(.98, .52, K([[.55, 0], [.95, 1]], q)), 560], ap = [null, [600, 960], [700, 760], [860, 830], hd];
    const nak = N.nak({ x: nx, y: ny, k, t: x.t, yaw: 16, headYaw: 24, roll: 3 * gust, pose: "kneelSit", gy: 1.05, wind: -.8 * gust, expr: back ? "smileClosed" : "calm", rot: .9, look: [.75, .2], rim: E.rimMoon, rimSide: 1, arms: { L: { points: [null, [110, 1000], [250, 1190]], at: [250, 1190], to: 14, hand: "flat" }, R: back ? { points: ap, at: hd, grow: gr, hand: "flat", to: gr > .95 ? -70 : undefined, side: -1, size: 1.1 } : { points: [null, [560, 1010], [440, 1200]], at: [440, 1200], to: 172, hand: "flat", side: -1 } } });
    const hub = N.hub({ x: 868 + 6 * gust, y: 1060, k: 330, t: x.t, yaw: 200, headYaw: back ? 214 : lerp(214, 176, sm(1.5, 1.8, s)), pose: "kneelSit", bow: 5, hands: { L: { at: [868 - .78 * 330, 1060 + 2.35 * 330], z: -.5, pose: "rest" }, R: { at: [868 + .78 * 330, 1060 + 2.35 * 330], z: -.5, pose: "rest" } }, rim: E.rimLamp, rimSide: -1, wind: -.6 * gust, legs: false });
    const inner = room({ post: [-60], seed: 4 }) + S.windowAt(wx, wy, ww, wh, { open: op, view }) + (op > .1 ? glow(wx + ww / 2, 1300, 620, E.moonG, .22 * op, { screen: true, sq: .5 }) : "") + S.lampLight(90, 1500, 700, x.t, .8 * (1 - .5 * gust)) + nak.body + N.bundle(345, 1220, 168, -3, { hand: 1, t: x.t }) + nak.hands + hub.svg + dark(420, 900, 560, 1400, .7, "#04070b") + S.lamp(70, 1840, 380, x.t);
    const z = back ? lerp(1.0, 1.05, q) : lerp(1.0, 1.06, s / 2.4), sh = shake(s, 9 * gust); return cam((back ? 560 : 540) + sh[0], 930 + sh[1], z, inner, .6 * gust); },
  4(s, x) {   // the spoon comes to his mouth, the rice is alive
    const u = K([[0, 0], [1.1, .82], [2.2, 1]], s), op = K([[.5, .0], [1.6, 1]], s), k = 640, tr = shake(x.t, 2), p = L([700, 1290], [566, 1118], u), an = lerp(18, 8, u), hx = [p[0] + 200 * 1.75, p[1] + 60];
    const hub = N.hub({ x: 380 + tr[0], y: 860 + tr[1], k, t: x.t, yaw: 34, headYaw: 40, pitch: -3, expr: { from: "fear", to: { name: "fear", mo: .16 }, u: op }, look: [.45, .75], sweat: .7, beads: 1, rim: E.rimLamp, rimSide: -1, legs: false }), sp = spoon(p[0], p[1], 200, an, { rice: 1, worms: 1, t: x.t });
    const wr = [hx[0] + 210, hx[1] + 60], arm = N.bamboo([1290, 1720], wr, { k: 520, points: [[1290, 1760], wr], live: false }), h = N.nakHand(wr, 190, -1, 330, { a: "hold", skin: { f: M.nakD, s: M.nakDS, l: M.nakDL } }), nk = N.nak({ x: 1080, y: 690, k: 620, t: x.t, yaw: -62, headYaw: -66, roll: -8, rot: 1, talk: x.talk("W"), expr: "smileClosed", look: [-1, .3], legs: false, rim: E.rimMoon, rimSide: 1, arms: { R: { points: [null, [1500, 1500], [1500, 1700]], at: [1500, 1700] }, L: { points: [null, [900, 1700], [900, 2000]], at: [900, 2000] } } });
    return cam(560, 960, lerp(1, 1.07, s / x.d), room({ seed: 7 }) + S.lampLight(40, 1200, 900, x.t, .7) + hub.svg + nk.body + sp + h.svg + arm.svg + N.bandAt([wr[0] + 40, wr[1] + 36], 40, 42, 15) + S.bowl(640, 1700, 520, { t: x.t, steam: 1, worms: 1 }) + dark(520, 960, 560, 1350, .7, "#04070b")); },
  5(s, x) { const a = x.cue("gap5"), b = x.cue("under5");
    if (s < a) { const u = K([[.1, 0], [.5, 1]], s), D = dinner(s, x, { pitch: 14 * u, look: [lerp(.8, .2, u), lerp(-.1, 1, u)], smile: lerp(1, .35, u), sweat: .75 }); return cam(lerp(420, 400, s / a), lerp(690, 760, u), lerp(1.9, 2.05, s / a), table(s, x, D)); }
    if (s < b) { const q = s - a, F = floorTop(x.t, { gap: 168 }), bl = K([[.42, 0], [.48, 1], [.56, 0]], q), fr = N.fri({ x: 520, y: 1010, k: 760, t: x.t, yaw: 4, headYaw: 6, expr: "terror", look: [0, -.6], blink: bl, legs: false, sweat: .6 }); return cam(530, 960, lerp(1.0, 1.16, sm(0, b - a, q)), F.back + F.hole(fr.front ?? fr.svg) + S.lampLight(960, 500, 900, x.t, 1) + dark(540, 960, 330, 1150, .8, "#04070b"), -4); }
    NK.mood("under"); const q = s - b, U = S.under({ t: x.t, y0: 560, gapX: 505 }), mv = K([[0, 0], [.5, 1]], q);   // cut through the floor: her feet above, he below
    const above = rect(-260, -260, 1600, 690, M.wood) + S.planks(-260, -260, 1600, 660, { seed: 3 }) + S.lampLight(180, 330, 700, x.t, 1.2), nk = N.nak({ x: 610, y: -778, k: 330, t: x.t, yaw: -20, pose: "kneelSit", gy: .92, arms: { L: { points: [null, [300, -300], [400, -100]], at: [400, -100] }, R: { points: [null, [900, -300], [800, -100]], at: [800, -100] } } });
    const fr = N.fri({ x: 520, y: 1010 + 6 * Math.sin(x.t * 3), k: 330, t: x.t, yaw: 14, headYaw: 6, pitch: -14 - 4 * mv, pose: "kneel", bow: 14, expr: "terror", look: [.1, -1], talk: x.talk("F"), sweat: .5, rim: E.rimLamp, rimSide: 1, hands: { R: { at: [548, 1262], z: .85, pose: "point", aim: [-.12, -1, .1] } } });
    return cam(540, lerp(930, 900, q / (x.d - b)), lerp(1.02, 1.1, q / (x.d - b)), U.back + above + rect(-260, 380, 1600, 52, mix(M.wood, M.woodL, .35)) + rect(-260, 426, 1600, 8, INK) + nk.body + fr.svg + U.posts([[30, 80], [960, 90]])); },
  6(s, x) {   // out between the posts: over the rice the little golden gate
    const g6 = x.cue("gate6"), near = s >= g6, f = S.field({ t: x.t, y0: 840, pathX: 600, house: false, moonX: 200, moonY: 330, moonR: 70 }), gt = farGate(600, 852, near ? 112 : 104, x.t), u = K([[.1, 0], [.5, 1]], s);
    if (near) { const q = (s - g6) / (x.d - g6); return cam(600, 850, lerp(1.55, 1.8, sm(0, 1, q)), f.back + gt + f.front); }
    const fr = N.fri({ x: 270, y: 1010, k: 400, t: x.t, yaw: 118, headYaw: lerp(50, 96, 1 - x.talk("F") * 0) - 40, bow: 8, expr: "terror", look: [.2, -.4], blink: .01, talk: x.talk("F"), rim: E.rimMoon, rimSide: 1, sweat: .4, legs: false, hands: { R: { at: L([560, 1500], [600, 1130], u), z: .5, pose: "point", aim: [1, -.45, -.1] } } });
    const post = S.beam(-120, -260, 200, 2400), top = rect(-260, -260, 1600, 420, M.woodK) + rect(-260, 150, 1600, 40, mix(M.wood, M.woodL, .2)) + rect(-260, 186, 1600, 8, INK);
    return cam(540, 940, lerp(1.0, 1.06, s / g6), f.back + gt + f.front + top + post + S.beam(1010, -260, 150, 2400) + fr.svg); },
  7(s, x) {   // her body looks at the child, her head has come all the way round. Crack, crack, there
    const a = K([[0, 118], [.12, 150], [.3, 152], [.42, 200], [.62, 202], [.78, 254], [.95, 256], [1.1, 352]], s), hy = a > 180 ? a - 360 : a, jk = hit(s, .3, .06) + hit(s, .62, .06) + hit(s, .95, .08), k = 400;
    const p = { x: 560, y: 660, k, t: x.t, yaw: 172, headYaw: hy, roll: -14 * sm(180, 350, a) + 5 * jk, pose: "kneelSit", gy: 1.0, knees: 1, life: "split", expr: "calm", rot: .8, look: [-.15, .1], talk: x.talk("W"), rim: E.rimMoon, rimSide: 1, stare: 1, arms: { L: { points: [null, [250, 1190], [420, 1400]], at: [420, 1400], over: false, to: 10 }, R: { points: [null, [860, 1190], [740, 1400]], at: [740, 1400], to: 170, side: -1 } } }, nk = N.nak(p);
    return cam(550, lerp(900, 850, s / x.d), lerp(1.08, 1.3, sm(.2, x.d, s)) + .04 * jk, room({ seed: 6, post: [-60, 1010] }) + S.windowAt(560, 60, 470, 460, { open: 0 }) + S.lampLight(100, 1450, 760, x.t, .9) + nk.hands + nk.body + dark(560, 800, 520, 1250, .8, "#04070b") + S.lamp(90, 1800, 420, x.t)); },
  8(s, x) {   // his foot slides over the gap, the eye below goes dark
    const u = K([[.25, 0], [.75, 1]], s), F = floorTop(x.t, { gap: 150, y: 1120 }), fr = N.fri({ x: 660, y: 1160, k: 640, t: x.t, yaw: 0, headYaw: 0, expr: "terror", look: [0, -.8], legs: false });
    const f = foot(lerp(-520, 250, u), lerp(1130, 1160, u), 640, { curl: .3 * Math.sin(x.t * 9) }), sh = oval(lerp(-200, 560, u), 1200, 420, 50, "#050709", .55);
    const hem = `<g transform="translate(${lerp(-700, 0, u)} 0)">` + NK.form(NK.cv([[120, -300], [140, 330], [170, 640], [330, 690], [520, 640], [560, 300], [600, -300]], [0, 6]), M.sar, M.sarS, { k: 500, w: 10, off: .06, ins: [200, 300, 400, 500].map((v) => brush([[v - 40, -300], [v - 10, 200], [v, 700]], [40, 44, 44], M.sarL, .4) + brush([[v, -300], [v + 30, 200], [v + 40, 700]], [7, 7, 7], M.sarT, .8)).join("") + [-100, 100, 300, 500, 620].map((v) => brush([[80, v], [340, v + 26], [640, v]], [36, 40, 36], M.sarL, .36) + brush([[80, v + 40], [340, v + 66], [640, v + 40]], [7, 7, 7], M.sarT, .75)).join("") }) + "</g>";
    return cam(560, 1010, lerp(1.0, 1.08, s / x.d), F.back + F.hole(fr.front ?? fr.svg) + S.lampLight(900, 600, 900, x.t, 1) + sh + f + hem + dark(560, 1000, 480, 1250, .75, "#04070b"), 3); },
};
export function draw(shot, s, x) { return shots[shot](s, x); }
