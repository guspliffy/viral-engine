// The Pocong: pictures 1 to 16. Opus 5.6, 30 Dec 2026. Plan: storyboards/series/legend/pocong/SHOT-SPEC.md. draw(shot, t, x): x = the board's kit (s, fs = seconds since the framing began, cue, word, talk, voEnd)
import * as PG from "./legend-pcg-look.mjs";
import * as RM from "./legend-pcg-room.mjs";
import * as OUT from "./legend-pcg-out.mjs";
import * as ST from "./legend-pcg-stage.mjs";
const { R, M, G, INKG: INK, R1, clamp, lerp, hash, mix, ss, brushD, fillP, form, oval, cv, tap, hatch, blob, glow, shade, dropAt, rect, blinkAt } = PG, { sin, cos, PI, abs, min, max } = Math, { go, lin, out, into, pop, damp, breath, turned, moved, rotP, ayu, mama, gra, hnd, arm, person, strip, tie, graHead, gHand, gArm, gFoot, crumb, quilt } = ST;
export const HAS = Array.from({ length: 16 }, (_, i) => i + 1);
export const draw = (n, t, x) => S[n](t, x);
const dark = (a = .4, c = "#04101e") => `<rect x="-50" y="-50" width="1180" height="2020" fill="${c}" fill-opacity="${a}"/>`;
const S = {};
// ---------------------------------------------------------------- 1: much too close (the last picture is this one again)
export const FIRST = { gx: 480, gy: 600, gk: 1.5, ax: 400, ay: 1425, ak: 610 };
S[1] = (t, x) => {
  const s = x.s, V = RM.view({ at: [2.25, .95, 1.75], to: [1.75, 1.42, 0], f: 1250, roll: 0 }), sink = go(s, .15, 2.4), late = go(s, .7, 1.9), k = lerp(1, 1.075, sink), cry = damp(s, .1, 9, 3) * 4;
  let o = RM.room(V, t, { blanket: false, net: false, birds: 1 }) + dark(.42);
  o += RM.drawing(1010, 560, 270, { shade: .42 }) + RM.bird(948, 262, 1.7, sin(t * .8) * .6, mix("#dfe6dc", "#1c5478", .25), -20);
  const g = graHead({ x: FIRST.gx - 8 * sink, y: FIRST.gy + 46 * sink, k: FIRST.gk * k, roll: -.6 - .09 * late + .01 * sin(t * 2), yaw: -.3, pitch: .12 + .06 * late, look: [.1 - .35 * sink, .1 + .75 * go(s, .05, .5)], open: .86 + .14 * x.talk("L01", t) + .05 * breath(t, 1.3), bulge: 1, lit: -1, dark: .45, t, sway: .06 * sin(t * 2) });
  // the shoulders in the sheet under her chin, the throat strip
  const nx = 800 - 6 * sink, ny = 1010 + 40 * sink; o += g.back + form(cv([[560, 1130 + 30 * sink], [700, 1050 + 30 * sink], [900, 900 + 40 * sink], [1010, 868 + 40 * sink], [1140, 930], [1160, 2000], [520, 2000]], [0, 4, 5, 6]), G.cl, 8, Array.from({ length: 15 }, (_, i) => tap([[980 - i * 24, 880 + i * 18 + 40 * sink], [1000 - i * 20 + 12 * sin(i), 1150 + i * 20], [930 - i * 14, 1700]], i % 3 ? 5 : 11, i % 2 ? INK : G.clD, .9, [1, .2])).join("") + fillP(cv([[1010, 880], [1160, 900], [1160, 1900], [1050, 1900], [1040, 1300]]), G.clD, .8) + fillP(blob(930, 1290, 90, 150, 4, 12, .3), G.mud, .55) + fillP(blob(1040, 1080, 60, 90, 9, 12, .4), G.mud, .6), INK);
  o += g.svg + tie({ x: 842 + 4 * sink, y: 1108 + 46 * sink, rx: 168, sag: 34, h: 50, turns: 3, knot: .8, len: 4, t, seed: 23, a: -.62, lw: 6.5, fat: 1.3, swing: .05 * sin(t * 2.2) }); void nx; void ny;
  // crumbs of earth fall out of her mouth on to the blanket
  for (const [t0, x0, v] of [[.75, 640, 10], [1.25, 668, 26], [1.9, 652, -14]]) { const u = s - t0; if (u > 0 && u < 1.4) { const y = min(1010 + 40 * sink + 900 * u * u, 1500 + v * 2); o += crumb(x0 + v * u, y, 10 + abs(v) * .2, t0 * 9); } }
  // Ayu, low in the picture, lying back; everything turned with her
  const up = go(s, .05, .6), A = [FIRST.ax, FIRST.ay + 10 * sin(t * 9) * .15], deg = -30, inv = (p) => rotP(p, -deg, A), sh = 1.6 * sin(t * 26) * (1 - go(s, 1.6, .8) * .5);
  const pil = form(cv([[-90, 1330], [60, 1300], [190, 1420], [260, 1640], [420, 1860], [420, 2010], [-90, 2010]], [5, 6]), R.sheet, 8, fillP(cv([[60, 1700], [260, 1640], [430, 1870], [430, 2010], [40, 2010]]), R.sheetS, .9) + [[-20, 1500, 120, 1610], [20, 1760, 200, 1800], [-40, 1850, 130, 1930]].map(([a, b, c, d]) => tap([[a, b], [(a + c) / 2, b + 30], [c, d]], 7, INK, .8)).join("") + tap([[-40, 1345], [60, 1322], [160, 1420]], 12, R.sheetL ?? "#ffffff", .8), INK); o += pil;
  const h1 = [905 + 6 * up, lerp(1500, 1392, up) + sh], h2 = [690, lerp(1760, 1650, up) - sh];
  const p = person({ who: "ayu", x: A[0], y: A[1], k: FIRST.ak, yaw: 38, pitch: -14, roll: -4, expr: "scared", look: [.45 - .3 * go(s, .9, .1) + .28 * go(s, 1.5, .1), -.75], t, legs: false, idle: .4, hands: { L: { at: inv([h2[0] - 30, h2[1] + 330]), z: .3, pose: "fist" }, R: { at: inv([h1[0] - 40, h1[1] + 420]), z: .3, pose: "fist" } } });
  o += turned(p.front, deg, ...A);
  const q = [[1160, 1290 + 60 * (1 - up)], [1010, 1312 + 80 * (1 - up)], [h1[0] - 10, h1[1] - 34], [800, 1520 + 80 * (1 - up)], [h2[0] + 16, h2[1] - 30], [600, 1800 + 60 * (1 - up)], [520, 2010]].reverse(); o += quilt(q, { grip: [h1, h2], folds: 9, w: 8, c: mix(R.blan, "#d02c34", .55), d: mix(R.blanS, "#7c1430", .5), l: mix(R.blanL, "#f06058", .5) });
  for (const [h, a, sd] of [[h1, -2.5, 1], [h2, -2.6, 1]]) { const H = hnd({ who: "ayu", x: h[0] + 84, y: h[1] + 104, a: a + .5, s: -1, k: 285, pose: "fist", view: "back" }); o += H.svg; }
  return o + shade(.5, [560, 860, 420, 1050], "#020812");
};
// ---------------------------------------------------------------- what lies on the floor
export const STR = [[1.02, 1.72, .35, 1], [1.72, 2.02, -.35, 2], [2.55, 1.72, .7, 3], [2.2, 1.35, -.6, 4]];
const TIED = [0, 0, 0, 0, 0];
// ---------------------------------------------------------------- 2: she knows the face
S[2] = (t, x) => {
  if (x.framing === "A") {
    const V = RM.view({ at: [2.28, 1.12, 2.55], to: [2.1, 1.08, 0], f: 1560 }), s = x.fs, kn = go(t, x.word("L02", 0) - .25, .5), low = go(t, x.word("L02", 0), .7); let o = RM.room(V, t, { blanket: false });
    const a = ST.at3("ayu", V, [1.62 - .03 * out(s, 0, .3), 1.12, .42], { yaw: 48, pitch: -10, expr: { from: "scared", to: "knows", u: kn }, look: [.8, -.45], talk: x.talk("L02", t), t, legs: false, hands: { L: { p: [.28, 1.0 + .5 * low], z: .7, pose: "fist" }, R: { p: [.78, 1.02 + .5 * low], z: .6, pose: "fist" } } });
    const q = (X, Y, Z) => V.P(X, Y, Z).slice(0, 2), d = .11 * low; o += a.front + ST.heap([q(1.42, .9 - d, .5), q(1.6, .96 - d, .62), q(1.78, 1.0 - d, .6), q(1.98, 1.02 - d * .3, .6), q(2.12, .92, .6), q(2.3, .66, .7), q(2.75, .56, .8), q(3.3, .55, .9)], V.P(2, .3, 1.04)[1], { folds: 15 }) + a.hands;
    const g = gra(V, 2.62, 1.2, { face: -1, lean: -.2 - .04 * go(s, .2, 1.8), nod: -.16 + .03 * sin(t * 1.7), open: TIED, t, head: { yaw: -.95, pitch: .2, look: [-.7, .25], open: .7 + .1 * breath(t, 1), dark: .35 } }); return o + g.all + shade(.45, [430, 900, 460, 1000], "#020812");
  }
  // her hand and the grey cheek
  const s = x.fs, V = RM.view({ at: [1.9, 1.2, 1.7], to: [2.2, 1.3, 0], f: 1300 }), r = out(s, .05, .62), lean = go(s, .85, .55), tr = sin(t * 23) * 3 * (1 - lean * .7); let o = RM.room(V, t, { blanket: false, net: false }) + dark(.4);
  const gx = 760 - 44 * lean, gy = 640 + 40 * lean, g = ST.bust(gx, gy, 1.42, { face: -1, nod: -.12 - .13 * lean, open: TIED, t, head: { yaw: -.92, pitch: .12, look: [-.75 + .2 * lean, .5], open: .74 - .3 * lean, blink: .62 * lean, dark: .3, bulge: 1 - .5 * lean } });
  o += g.back + g.svg;
  // Ayu, from behind her shoulder; the small hand stops a finger's width away
  const wx = lerp(430, 408 + 14 * lean, r) + tr, wy = lerp(1560, 1268, r) + tr * .5, W = [wx, wy];
  const a = person({ who: "ayu", x: 70, y: 1440, k: 640, yaw: 62, pitch: -16, roll: -6, expr: "knows", look: [.7, -.55], talk: x.talk("L02", t), t, legs: false, hands: {} }); o += a.front + arm([420, 2010], W, 112, "ayu", { el: .05, sh: 1 }) + hnd({ who: "ayu", x: wx, y: wy, a: -1.12, s: 1, k: 300, pose: "relax", to: "stroke", u: r, view: "back", t }).svg; return o + shade(.4, [600, 850, 560, 1080], "#020812");
};
// ---------------------------------------------------------------- 3: all of her
S[3] = (t, x) => {
  if (x.framing === "A") {
    const V = RM.view({ at: [3.36, .62, 2.62], to: [.62, 1.36, .86], f: 1290 }), c = x.cue.hop3[0], u = lin(t, c - .3, .38), air = t > c - .3 && t < c + .08 ? sin(u * PI) : 0, sq = t < c - .3 ? go(t, c - .55, .22) : t > c + .08 ? Math.exp(-(t - c - .08) * 7) * cos((t - c - .08) * 26) : 0, px = lerp(1.1, 2.02, ss(u)); let o = RM.room(V, t, { blanket: false });
    const a = ST.at3("ayu", V, [1.75, 1.0, .5], { yaw: -28, pitch: -18, expr: "scared", look: [-.5, -.5], t, legs: false, hands: { L: { p: [-.3, .95], z: .5, pose: "fist" }, R: { p: [.35, .95], z: .5, pose: "fist" } } }), q = (X, Y, Z) => V.P(X, Y, Z).slice(0, 2);
    o += a.front + ST.heap([q(1.5, .8, .35), q(1.62, .9, .5), q(1.75, .9, .62), q(1.95, .88, .7), q(2.2, .66, .75), q(2.6, .56, .8), q(3.0, .55, .85)], V.P(2.4, .3, 1.02)[1], { folds: 10 }) + a.hands;
    const g = gra(V, px, 1.78, { face: 1, lean: .05 * sin(t * 2.1) - .05 * sq + .05 * air, nod: -.12 + .22 * sq, open: TIED, t, head: { yaw: .12, pitch: .16, look: [.15, .45], open: .8, dark: .35, sway: sq * .3 } }), fy = g.Y; o += g.sh.replace("fill-opacity=\".6\"", `fill-opacity="${R1(6 - 3 * air) / 10}"`) + `<g transform="translate(0 ${R1(-150 * air * g.s)}) translate(${R1(g.X)} ${R1(fy)}) scale(${1 + .035 * sq} ${1 - .05 * sq}) translate(${R1(-g.X)} ${R1(-fy)})">${g.all}</g>`;
    const l = t - c - .06; if (l > 0 && l < .6) for (let i = 0; i < 16; i++) { const an = PI + (i / 15) * PI, v = 240 + 260 * hash(i * 3), X = g.X + cos(an) * (90 + v * l) , Y = fy + sin(an) * v * l * 1.1 + 900 * l * l; o += i % 3 ? oval(X, Y, 7 * (1 - l), 10 * (1 - l), "#cfeaf4", .9) : crumb(X, Y, 11, i); }
    return o + moved("", 0, 0) + shade(.42, [g.X, 860, 520, 1050], "#020812");
  }
  if (x.framing === "C") {
    // the knot at her throat: she tries to breathe, the wet cloth strains, small fingers almost touch it
    const s = x.fs, br = .5 - .5 * cos(s * 4.6), V = RM.view({ at: [1.9, 1.2, 1.5], to: [2.2, 1.3, 0], f: 1300 }), r = out(s, .1, .8), z = 1 + .07 * go(s, 0, 2); let o = RM.room(V, t, { blanket: false, net: false }) + dark(.4);
    const g = ST.bust(500, 300 - 16 * br, 2.05 + .03 * br, { face: 1, nod: -.05 * br, open: TIED, t, head: { yaw: .34, pitch: .06, look: [.35, .8], open: .55 + .4 * br, bulge: .8 + .2 * br, dark: .3 } }), th = g.at.throat; o += g.back + g.svg + g.over;
    const W = [lerp(1130, th[0] + 372, r) + 4 * sin(t * 21), lerp(1700, th[1] + 300, r) + 3 * sin(t * 17)]; o += arm([1230, 1990], W, 150, "ayu", { el: .06, sh: 1 }) + hnd({ who: "ayu", x: W[0], y: W[1], a: -2.45, s: -1, k: 350, pose: "relax", to: "stroke", u: r, view: "back", t }).svg;
    return moved(o, 0, 0, z, th[0], th[1]) + shade(.42, [th[0], th[1] - 120, 560, 900], "#020812");
  }
  // over the window sill: this is how she came
  const s = x.fs, z = 1 + .05 * go(s, 0, 3), w = [R.wood, R.woodS, R.woodL]; let o = OUT.grad(-60, 900, [[0, "#081c3c"], [.6, "#1c4a74"], [1, "#2c6484"]]);
  for (const [bx, by, k, sd] of [[60, 860, .95, 3], [250, 800, .7, 5], [900, 840, .85, 7], [1060, 900, 1.05, 9]]) o += OUT.banana(bx, by, k, t, { seed: sd, dark: .5, veins: 9 });
  o += OUT.kapok({ x: 430, y: 780, k: .5, rim: "#78a8c4" }) + OUT.ground(770, { f: "#5c2e30", d: "#30162a", l: "#8c5650" });
  // the grave under the tree is open
  o += form(blob(400, 850, 150, 30, 5, 14, .22), "#7a3c34", 4, fillP(blob(406, 852, 92, 17, 8, 12, .2), "#0c0610") + tap([[270, 846], [360, 828], [480, 830]], 5, "#b8705c", .8), INK) + OUT.marker(262, 838, .3);
  const H = [[420, 905, 20], [360, 960, 27], [420, 1030, 36], [330, 1120, 48], [420, 1236, 66], [310, 1386, 90]]; H.forEach(([X, Y, r], i) => { o += form(blob(X, Y + r * .1, r * 1.32, r * .52, i + 3, 14, .14), "#8a4638", Math.max(2.4, r * .07), "", INK) + form(blob(X, Y + r * .16, r, r * .36, i + 9, 14, .1), "#120a18", Math.max(2, r * .05), oval(X - r * .1, Y + r * .3, r * .7, r * .16, "#5f8ca8", .75) + tap([[X - r * .5, Y + r * .24], [X - r * .1, Y + r * .2], [X + r * .3, Y + r * .24]], Math.max(1.6, r * .06), "#dff2fa", .9), INK) + (r > 30 ? OUT.splash(X, Y + r * .2, r / 60, t + i * .3, i, 5) : ""); if (i < 5) { const n = H[i + 1]; o += tap([[X + 8, Y + r * .5], [(X + n[0]) / 2 + 10, (Y + n[1]) / 2], [n[0], n[1] - n[2] * .5]], r * .2, "#7a3e34", .7, [.4, .4]); } });
  o += OUT.puddle(640, 1180, 130, 26, t, { seed: 4 }) + OUT.puddle(850, 1130, 120, 22, t, { seed: 6 }) + OUT.grass(-40, 300, 1010, 60, 18, t, { seed: 2 }) + OUT.grass(800, 1130, 1000, 60, 18, t, { seed: 5 }) + OUT.rain(t, { n: 110, len: 80, k: 1.1, slant: -.2, seed: 3 });
  const bd = (P, f, i) => form(cv(P, P.map((_, j) => j)), f, 9, Array.from({ length: 5 }, (_, j) => tap([[lerp(P[0][0], P[1][0], (j + .5) / 5), P[0][1]], [lerp(P[0][0], P[1][0], (j + .6) / 5) + 5, (P[0][1] + P[2][1]) / 2], [lerp(P[3][0], P[2][0], (j + .5) / 5), P[2][1]]], j % 2 ? 6 : 4, j % 2 ? w[1] : INK, .8)).join("") + tap([[P[0][0] + 12, P[0][1]], [P[0][0] + 14, 900], [P[3][0] + 12, P[3][1]]], 9, w[2], .8), INK);
  o = moved(o, 0, 0, z, 560, 900) + bd([[-60, -60], [96, -60], [84, 2000], [-60, 2000]], w[0]) + form(cv([[-60, 1560], [1140, 1540], [1140, 1700], [-60, 1724]], [0, 1, 2, 3]), w[0], 9, tap([[-40, 1580], [500, 1572], [1130, 1560]], 12, w[2], .8) + tap([[-40, 1640], [500, 1650], [1130, 1626]], 7, w[1], .9), INK) + form(cv([[-60, 1722], [1140, 1700], [1140, 2000], [-60, 2000]], [0, 1, 2, 3]), R.turS, 9, [120, 330, 560, 780, 980].map((X) => tap([[X, 1700], [X + 6, 1850], [X, 2000]], 8, INK, .9)).join(""), INK);
  for (const [X, r] of [[200, 60], [430, 40], [560, 90]]) o += form(blob(X, 1640, r, r * .22, r, 12, .2), mix(G.mud, INK, .2), 4, "", INK) + tap([[X + r * .3, 1650], [X + r * .34, 1700], [X + r * .3, 1760 + r]], 13, mix(G.mud, INK, .2));
  // she, right beside us
  const g = ST.grandma({ x: 1030 + 8 * sin(t * 1.3), y: 3130, s: 3.2, face: -1, lean: -.03 + .012 * sin(t * 1.6), nod: -.1, open: TIED, t, head: { yaw: -.9, pitch: .1, look: [-.9, .1], open: .8, dark: .3 } }); return o + g.back + g.svg + g.over + shade(.3, [560, 900, 700, 1200], "#020812");
};
// ---------------------------------------------------------------- 4: never touch the knots
S[4] = (t, x) => {
  const s = x.fs; if (x.framing === "A") {
    const V = RM.view({ at: [1.95, 1.2, 4.35], to: [1.86, 1.02, 0], f: 1980 }), st = go(s, .1, .4), dn = go(s, .3, .3) - go(s, 1.0, .25); let o = RM.room(V, t, { blanket: "back" });
    const g = gra(V, 1.38, 1.5, { face: 1, nod: .1 + .02 * sin(t * 1.4), lean: .02 * sin(t * 1.3), open: TIED, t, head: { yaw: .5, pitch: .3, look: [.6, .55], open: .72, dark: .35 } }), a = ayu(V, 2.42 + .1 * st, 1.62, { yaw: -34, headYaw: -40, pitch: lerp(-14, 12, dn), look: [-.8, lerp(-.5, .6, dn)], expr: { from: "scared", to: "wonders", u: go(s, .5, .4) }, talk: x.talk("L04", t), t, pose: "stand", hands: { L: { p: [-.42, 1.55], z: .35, pose: "relax" }, R: { p: [.4, 1.6], z: .3, pose: "relax" } } });
    return o + g.sh + g.all + a.sh + a.svg + shade(.34, [560, 980, 620, 1150], "#020812");
  }
  // from behind her: two hands hide on her back
  const V = RM.view({ at: [2.5, 1.0, 3.0], to: [1.6, 1.05, 0], f: 1500 }), hk = pop(s, .08, .45, 1.2), tw = go(s, .75, .45); let o = RM.room(V, t, { blanket: "back" });
  const g = gra(V, 1.55, 1.55, { face: 1, nod: .16, lean: .03 + .01 * sin(t * 1.5), open: TIED, t, dk: 1.12, head: { yaw: .32, pitch: .34, look: [.25, .7], open: .7 + .06 * breath(t, 1), dark: .3 } }); o += g.sh + g.all;
  const K = 460, X = 760, Y = 760, H = (sd) => ({ at: [lerp(X - sd * 250, X + sd * 6, hk), lerp(Y + 1040, Y + 700 + (sd > 0 ? 0 : 40), hk)], z: lerp(.1, .55, hk), pose: "relax", to: "grip", u: hk, palm: "us", aim: [sd, .1, .1], pole: [-sd * .9, .2, .3] }); const a = person({ who: "ayu", x: X, y: Y, k: K, yaw: 184, headYaw: lerp(206, 128, tw), t, expr: "wonders", talk: x.talk("L04", t), hands: { L: H(1), R: H(-1) } }); o += a.front + a.hands;
  return o + shade(.36, [560, 900, 640, 1150], "#020812");
};
// ---------------------------------------------------------------- 5: it hurts
S[5] = (t, x) => {
  const s = x.fs; if (x.framing === "A") {
    const V = RM.view({ at: [2.05, 1.42, 3.0], to: [1.75, 1.32, 0], f: 1900 }), e = go(s, .12, .1), h = go(s, .3, .55), tk = x.talk("L05", t); let o = RM.room(V, t, { blanket: "back" });
    const g = gra(V, 1.66, 1.4, { face: 1, nod: .02 + .1 * h, open: TIED, t, head: { yaw: lerp(.05, .8, h), pitch: .06, look: [lerp(.1, .95, e), .1], open: .5 + .35 * tk, dark: .35, bulge: 1 } }); o += g.all;
    const a = person({ who: "ayu", x: 850, y: 1500, k: 520, yaw: 186, headYaw: lerp(200, 128, go(s, .55, .6)), t, expr: "wonders", legs: false, hands: { L: { free: true }, R: { free: true } } }); return o + a.front + shade(.38, [540, 860, 560, 1100], "#020812");
  }
  if (x.framing === "B") {
    const V = RM.view({ at: [2.0, 1.12, 4.3], to: [1.95, .95, 0], f: 2060 }), u = go(s, .1, .8), wob = damp(s, .85, 3, 4) * .03; let o = RM.room(V, t, { blanket: "back" });
    const g = gra(V, 1.32, 1.5, { face: 1, lean: lerp(.02, .46, u) + wob, nod: lerp(.1, -.22, go(s, .3, .8)), open: TIED, t, head: { yaw: .62, pitch: .28, look: [.45, .85], open: .75 + .25 * x.talk("L05", t), dark: .3 } }), a = ayu(V, 2.5, 1.64, { yaw: -50, headYaw: -46, pitch: -26, look: [-.7, -.6], expr: { from: "wonders", to: "scared", u: go(s, .3, .3) }, t, bow: -4 * u, hands: { L: { p: [.18, 1.9], z: -.25, pose: "relax" }, R: { p: [.42, 1.92], z: -.2, pose: "relax" } } });
    return o + g.sh + a.sh + a.svg + g.all + shade(.36, [560, 980, 620, 1150], "#020812");
  }
  // the strip cuts into her ankles
  const V = RM.view({ at: [1.7, .42, 2.7], to: [1.7, .3, 0], f: 1500 }), dn = go(s, 0, .7), rc = go(s, .75, .6); let o = RM.room(V, t, { blanket: "back" }) + dark(.12);
  const g = ST.grandma({ x: 330, y: 1650, s: 4.4, face: 1, lean: .03 * sin(t * 2), open: TIED, t }); o += shadowAt(330, 1660, 560, 90) + g.back + g.svg + drops(300, 1700, t);
  const H = (W0, W1, d) => { const r = go(s - d, .22, .5); return { at: [lerp(W0[0], W1[0], r), lerp(W0[1], W1[1], r)], z: lerp(.1, .7, r), pose: "relax", to: "stroke", u: r, aim: [-1, .1, .2], palm: "down" }; }, p = person({ who: "ayu", x: 850, y: lerp(520, 640, dn), k: 500, yaw: -44, pitch: 26, roll: lerp(-8, 8, dn), bow: 14 * dn, look: [-.7, .75], expr: { from: "wonders", to: "sorry", u: go(s, .35, .4) }, t, legs: true, hands: { L: H([900, 1800], [610, 1240], 0), R: H([1060, 1800], [660, 1390], .12) } }); o += p.front + p.hands; void rc;
  return o + shade(.3, [560, 1000, 620, 1050], "#020812");
};
const shadowAt = (x, y, rx, ry, a = .6) => ST.shadow(x, y, rx, ry, a), drops = (x, y, t) => [0, 1, 2].map((i) => dropAt(x - 200 + i * 190, y - 160, 9, (t * .5 + i * .31) % 1, 160)).join("");
// ---------------------------------------------------------------- 6: the first knot
S[6] = (t, x) => {
  const s = x.fs, k1 = x.cue.knot1; if (x.framing === "A") {
    const V = RM.view({ at: [1.75, .5, 2.8], to: [1.75, .34, 0], f: 1420 }), T = x.cue.tug6, tug = T.reduce((q, c) => q + (t > c - .12 && t < c + .3 ? sin(clamp((t - c + .12) / .42) * PI) : 0), 0), teeth = go(t, T[2] - .42, .25), end = into(t, k1 - .22, .22); let o = RM.room(V, t, { blanket: "back" }) + dark(.1);
    const g = ST.grandma({ x: 300, y: 1720, s: 4.1, face: 1, lean: .012 * tug, open: [.12 * go(t, T[2], .3) + .2 * end, 0, 0, 0, 0], t });
    const hy = lerp(700, 1090, teeth), hx = lerp(830, 720, teeth) + 50 * tug + 150 * end, G0 = [lerp(560, 620, teeth) + 60 * tug + 110 * end, lerp(1330, 1300, teeth) - 14 * tug - 60 * end];
    const p = person({ who: "ayu", x: hx, y: hy - 60 * end, k: 480, yaw: -40, pitch: lerp(24, 12, teeth) - 20 * end, roll: lerp(4, 16, teeth) + 8 * tug - 16 * end, bow: 10 + 14 * teeth, look: [-.6, .7], expr: { from: "tugs", to: "hurt", u: teeth * .5 }, t, legs: true, hands: { L: { at: G0, z: .75, pose: "fist", aim: [-1, 0, .2], palm: "down" }, R: { at: [G0[0] + 120, G0[1] + 60], z: .7, pose: "fist", aim: [-1, 0, .2], palm: "down" } } }), mo = ST.mouthOf({ who: "ayu", x: hx, y: hy - 60 * end, k: 480, yaw: -40, pitch: 12, roll: 16 });
    o += shadowAt(300, 1730, 520, 90) + g.back + g.svg + p.front;
    o += strip(teeth > .5 ? [[380, 1370], [(380 + G0[0]) / 2, 1370 - 10 * tug], G0, [G0[0] + 60, G0[1] - 60], mo, [mo[0] + 90, mo[1] + 60]] : [[380, 1370], [(380 + G0[0]) / 2, 1380 - 14 * tug], G0, [G0[0] + 130, G0[1] + 50], [G0[0] + 170, G0[1] + 190]], 48, { seed: 7, twist: 1, lw: 5 }) + p.hands;
    return moved(o, 0, 0, 1.24, 640, 1560) + shade(.3, [540, 1050, 620, 1050], "#020812");
  }
  // two feet step apart, the toes stretch like after a long sleep
  const V = RM.view({ at: [1.6, .34, 2.4], to: [1.75, .3, 0], f: 1500 }), f1 = go(s, .3, .4), f2 = go(s, .72, .42), l1 = sin(f1 * PI), l2 = sin(f2 * PI), cu = go(s, 1.25, .35) * (.5 + .5 * sin((s - 1.25) * 5)); let o = RM.room(V, t, { blanket: "back" }) + dark(.08);
  const p = person({ who: "ayu", x: 850, y: 470 + 60 * go(s, .05, .3), k: 300, yaw: -30, pitch: 14, look: [-.6, .7], expr: { from: "shocked", to: "relief", u: go(s, .7, .4) }, t, pose: "kneel", hands: { L: { p: [-.35, 1.75], z: .4, pose: "relax" }, R: { p: [.5, 1.9], z: .4, pose: "relax" } } }); o += shadowAt(860, 1560, 330, 60) + p.svg;
  const g = ST.grandma({ x: 330, y: 1650, s: 4.3, face: 1, lean: .01 * sin(t * 3), open: [clamp(.55 + go(s, 0, .3) * .45), 0, 0, 0, 0], feet: [[lerp(-26, -62, f1), .5 * l1, -26 * l1], [lerp(14, 56, f2), .5 * l2, 6 - 26 * l2]], curl: cu, blow: .12 * damp(s, .05, 2, 2), t }); o += shadowAt(430, 1690, 600, 90) + g.back + g.svg;
  // the strip flies off and lies there
  const u = lin(s, 0, .5), fx = lerp(300, 60, u), fy = lerp(1300, 1800, u * u) - 260 * sin(u * PI), r = 1 - u; o += strip([[fx - 60, fy + 20 * r], [fx + 90, fy - 70 * r + 6], [fx + 250, fy + 90 * r - 14], [fx + 400, fy - 20 * r + 30]], 60, { seed: 1, twist: 1, lw: 6, start: true });
  return o + shade(.28, [540, 1100, 640, 1050], "#020812");
};
// ---------------------------------------------------------------- 7, 8: the family opens them in the grave
const petals = (t, n, box, seed = 1) => { let g = ""; for (let i = 0; i < n; i++) { const h = hash(i * 3.3 + seed), u = (t * .14 + h * 3) % 1, X = box[0] + hash(i * 7.1 + seed) * box[2] + 40 * sin(t * 1.3 + i), Y = box[1] + u * box[3], a = t * 2 + i; g += fillP(cv([[X, Y], [X + 11 * cos(a), Y - 7], [X + 20 * cos(a), Y + 1], [X + 9 * cos(a), Y + 8]]), i % 3 ? "#e8b04c" : "#d86a7a", .95); } return g; };
const pit = (P, lw = 7) => form(cv(P), "#1c0c18", lw, "", INK);
S[7] = (t, x) => {
  const s = x.fs; if (x.framing === "A") {
    const z = 1 + .035 * go(s, 0, 2); let o = OUT.burial(t, { tree: 720 }); const lan = (X, Y, k, p) => tap([[X, -40], [X + 4 * sin(t + p), Y * .5], [X + 14 * sin(t * 1.2 + p), Y - 70 * k]], 5, INK) + OUT.lantern(X + 14 * sin(t * 1.2 + p), Y, k, t, { on: 1 });
    o += lan(150, 380, .9, 0) + lan(900, 300, .8, 2);
    const g3 = person({ who: "g3", x: 120, y: 850, k: 112, yaw: 38, pitch: 18, expr: "sad", t, hands: { L: { p: [.1, 2.1], z: .5, pose: "relax" }, R: { p: [.45, 2.15], z: .5, pose: "relax" } } }), g4 = person({ who: "g4", x: 640, y: 880, k: 108, yaw: -20, pitch: 22, expr: "looksdown", t, hands: { L: { p: [-.15, 1.9], z: .6, pose: "relax" }, R: { p: [.15, 1.95], z: .6, pose: "relax" } } }); o += shadowAt(120, 1530, 120, 22, .4) + g3.svg + shadowAt(640, 1500, 110, 20, .4) + g4.svg;
    // the open grave, red earth heaped round it
    o += form(cv([[-60, 1420], [60, 1360], [300, 1330], [560, 1336], [800, 1360], [880, 1440], [900, 1560], [820, 1690], [560, 1740], [240, 1730], [20, 1690], [-60, 1600]]), "#a04a36", 6, OUT.clods(-40, 880, 1350, 1720, 40, 3, .9), INK) + pit([[30, 1470], [120, 1420], [420, 1400], [720, 1420], [810, 1480], [800, 1590], [700, 1650], [380, 1672], [110, 1650], [36, 1580]]);
    o += ST.shroud(110, 1560, 640, 74, { open: [go(t, x.t0 + 1.0, .5), 0, 0, 0, 0] });
    const st = sin(t * 2.4), g1 = person({ who: "g1", x: 210, y: 1000, k: 128, yaw: 14, pitch: 34, bow: 26, expr: "looksdown", t, pose: "kneel", hands: { L: { at: [180 + 12 * st, 1500], z: .8, pose: "relax" }, R: { at: [290 - 8 * st, 1506], z: .8, pose: "relax" } } }), g2 = person({ who: "g2", x: 470, y: 1020, k: 124, yaw: -10, pitch: 34, bow: 26, expr: "sad", t, pose: "kneel", hands: { L: { at: [440 + 34 * st, 1500], z: .8, pose: "flat", palm: "down" }, R: { free: true } } }); o += g1.svg + g2.svg;
    const m = person({ who: "mama", x: 930, y: 850, k: 150, yaw: -34, pitch: 14, expr: "smile", look: [-.5, .6], t, hands: { L: { p: [-.3, 2.0], z: .6, pose: "relax" }, R: { p: [.15, 2.1], z: .5, pose: "relax" } } }), a = person({ who: "ayu", x: 800, y: 1190, k: 136, yaw: -20, pitch: 22, expr: "sorry", look: [-.4, .7], t, hands: { R: { p: [.72, 1.6], z: .3, pose: "fist" }, L: { p: [-.35, 1.9], z: .3, pose: "relax" } } }); o += shadowAt(930, 1735, 190, 34, .4) + m.svg + shadowAt(800, 1806, 130, 26, .4) + a.svg;
    o += petals(t, 16, [0, 1000, 1000, 640]); return moved(o, 0, 0, z, 420, 1500) + shade(.3, [520, 1200, 660, 950], "#180820");
  }
  // careful hands, one strip after the other
  const [c1, c2] = x.cue.ties7, o1 = go(t, c1, .5), o2 = go(t, c2, .55); let o = pitBig(t) + ST.shroud(-700, 1330, 2100, 270, { open: [1, .0 + o1, o2, 0, 0], lw: 9 });
  const g1 = person({ who: "g1", x: 250, y: 560, k: 330, yaw: 18, pitch: 34, bow: 22, expr: "looksdown", look: [.2, .9], t, legs: false, hands: { L: { at: [-24 + 60 * o1, 1230 - 60 * o1], z: 1.1, pose: "relax", to: "pinch", u: o1 }, R: { at: [130 + 70 * o1, 1250 - 110 * o1], z: 1.1, pose: "pinch" } } }), g2 = person({ who: "g2", x: 800, y: 590, k: 320, yaw: -22, pitch: 34, bow: 22, expr: "sad", look: [-.3, .9], t, legs: false, hands: { L: { at: [380 - 20 * o2, 1240 - 60 * o2], z: 1.1, pose: "relax", to: "pinch", u: go(t, c2 - .5, .4) }, R: { at: [540 + 90 * o2, 1250 - 120 * o2], z: 1.1, pose: "pinch" } } });
  o = pitBig(t) + g1.front + g2.front + ST.shroud(-700, 1330, 2100, 270, { open: [1, o1, o2, 0, 0], lw: 9 });
  if (o1 > .02) o += strip([[-20, 1420], [40 + 40 * o1, 1240 - 60 * o1], [150 + 70 * o1, 1230 - 110 * o1], [190 + 90 * o1, 1360]], 50, { seed: 4, lw: 5, twist: 1 }); if (o2 > .02) o += strip([[420, 1450], [430, 1260 - 60 * o2], [560 + 90 * o2, 1250 - 120 * o2], [600 + 110 * o2, 1390]], 50, { seed: 9, lw: 5, twist: 1 });
  return o + g1.hands + g2.hands + petals(t, 12, [0, 200, 1080, 1500], 5) + shade(.36, [540, 1000, 620, 1000], "#180820");
};
const pitBig = (t) => moved(OUT.burial(t, { tree: 300 }), 0, -160, 1.1, 540, 1000) + tap([[860, -40], [862, 160], [860 + 8 * sin(t), 250]], 6, INK) + OUT.lantern(860 + 8 * sin(t), 360, 1.2, t, { on: 1 }) + form(cv([[-80, 940], [200, 900], [540, 920], [880, 890], [1160, 950], [1160, 2000], [-80, 2000]], [4, 5]), "#a04a36", 7, OUT.clods(-40, 1120, 920, 1100, 40, 6, 1.6), INK) + form(cv([[-80, 1090], [300, 1050], [700, 1070], [1160, 1040], [1160, 2000], [-80, 2000]], [3, 4]), "#26101c", 7, OUT.clods(-40, 1120, 1700, 1960, 30, 8, 1.6), INK) + (t < 0 ? "" : "");
S[8] = (t, x) => {
  const s = x.fs, kn = go(t, x.cue.palm8 - .3, .34); if (x.framing === "A") {
    let o = pitBig(t) + ST.shroud(-1500, 1180, 2560, 330, { open: [1, 1, 1, 0, 0], lw: 10 }); const th = Math.sin(clamp((t - x.cue.palm8 - .4) / .7) * PI);
    // her throat strip lies at u .835: x = 638
    const W = [lerp(1010, 872, kn), lerp(720, 1000, kn)]; o += arm([1190, 250], W, 190, "mama", { el: .07, sh: 1, lw: 10 }) + sleeve([1190, 250], [1090, 560], 250); const h = hnd({ who: "mama", x: W[0], y: W[1], a: 2.42 + .06 * th, s: -1, k: 430, pose: "relax", to: "flat", u: kn, view: "back", t }); return moved(o + h.svg, 0, 130, 1.3, 760, 1010) + petals(t, 9, [0, 200, 1080, 1500], 2) + shade(.4, [560, 1060, 560, 900], "#180820");
  }
  const nod = x.cue.nod8, lk = go(s, .1, .22) * -1 + go(s, .55, .3) * 1.6 - go(t, nod - .15, .2) * .6, nd = t > nod ? sin(clamp((t - nod) / .5) * PI) : 0; let o = OUT.burial(t, { tree: 260 });
  o += tap([[150, -40], [152, 200], [150 + 10 * sin(t), 330]], 6, INK) + OUT.lantern(150 + 10 * sin(t), 440, 1.25, t, { on: 1 });
  const g = [["g3", 330, 880, 150, 20], ["g4", 1010, 900, 146, -26]].map(([who, X, Y, k, yaw]) => person({ who, x: X, y: Y, k, yaw, pitch: 16, expr: "sad", t, hands: { L: { p: [-.15, 1.9], z: .6, pose: "relax" }, R: { p: [.15, 1.95], z: .6, pose: "relax" } } }).svg).join(""); o += g;
  o += form(cv([[-80, 1500], [240, 1450], [700, 1470], [1160, 1440], [1160, 2000], [-80, 2000]], [3, 4]), "#a04a36", 7, OUT.clods(-40, 1120, 1480, 1600, 30, 6, 1.4), INK);
  const m = person({ who: "mama", x: 660, y: 720 + 10 * nd, k: 430, yaw: -10 + 26 * lk, pitch: 8 + 16 * nd, roll: -3, expr: "smile", look: [clamp(lk * 1.1, -.9, .9), .1], t, legs: false, bow: 12, hands: { L: { at: [560, 1660], z: 1.0, pose: "flat", palm: "down", aim: [-.8, .5, .3] }, R: { free: true } } });
  const a = person({ who: "ayu", x: 210, y: 1130, k: 330, yaw: 44, pitch: -18, expr: "wonders", look: [.6, -.7], t, legs: false, hands: { L: { free: true }, R: { free: true } } }); o += m.front + a.front + ST.shroud(-1250, 1720, 2240, 230, { open: [1, 1, 1, 0, 0], lw: 9 }) + m.hands;
  const e = t - x.cue.earth8; for (let i = 0; i < 26; i++) { const u = e + .5 - hash(i * 3) * .5; if (u > 0) { const X = 1090 - u * 260 * (.4 + hash(i)), Y = 760 + 1500 * u * u + 160 * hash(i * 7); if (Y < 1640 + 60 * hash(i)) o += crumb(X, Y, 8 + 16 * hash(i * 5), i); else o += crumb(X, 1650 + 60 * hash(i), 8 + 14 * hash(i * 5), i); } }
  return o + petals(t, 10, [0, 100, 1080, 1500], 8) + shade(.32, [560, 1000, 640, 1050], "#180820");
};
const sleeve = (a, b, w) => { const C = { f: M.batik, d: M.batikS, l: M.batikL }, d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d], q = (u, v) => [lerp(a[0], b[0], u) + n[0] * v * w, lerp(a[1], b[1], u) + n[1] * v * w]; return form(cv([q(-.3, -.6), q(1, -.62), q(1.06, 0), q(1, .62), q(-.3, .6)], [1, 3]), C.f, 9, fillP(cv([q(-.3, .12), q(1.1, .18), q(1.1, .8), q(-.3, .8)]), C.d, .85) + [[.2, -.2], [.55, .15], [.8, -.3], [.35, .4]].map(([u, v], i) => { const p = q(u, v); return [0, 1, 2, 3, 4].map((j) => tap([p, [p[0] + cos(j * 1.256 + i) * w * .09, p[1] + sin(j * 1.256 + i) * w * .09], [p[0] + cos(j * 1.256 + i) * w * .17, p[1] + sin(j * 1.256 + i) * w * .17]], w * .06, M.flow ?? "#f0c060", .85)).join(""); }).join("") + tap([q(.97, -.6), q(1.02, 0), q(.97, .6)], w * .05, C.l, .9), INK); };
export { sleeve, petals, pitBig, shadowAt, dark };
// ---------------------------------------------------------------- 9: Mama said she forgot
S[9] = (t, x) => {
  const s = x.fs, V = RM.view({ at: [2.0, .85, 2.6], to: [1.9, .7, 0], f: 1500 }); let o = RM.room(V, t, { blanket: "back", strips: STR.slice(0, 1) }) + dark(.08); const w = sin(t * 7.5), wr = lin(s, 0, 9);
  const g = ST.grandma({ x: 270, y: 1960, s: 3.7, face: 1, lean: .006 * sin(t * 1.5), open: [1, .06 + .1 * wr + .04 * abs(w), 0, 0, 0], t }), p = person({ who: "ayu", x: 780, y: 760, k: 480, yaw: -22, pitch: 24, roll: 3 + 1.5 * sin(t * 2), bow: 8, expr: { from: "wonders", to: "turns", u: go(s, .8, .5) }, look: [-.75, .85], talk: x.talk("L09", t), t, legs: true, hands: { L: { at: [430 + 14 * w, 1096 - 8 * w], z: .85, pose: "pinch", to: "relax", u: .3 + .3 * w, aim: [-1, .1, .2], palm: "down" }, R: { at: [520 - 16 * w, 1170 + 6 * w], z: .8, pose: "pinch", aim: [-1, -.1, .2], palm: "down" } } });
  o += g.back + g.svg + p.front + strip([[400, 1062], [470 - 6 * w, 1120], [560 - 14 * w, 1180], [600, 1320]], 44, { seed: 5, lw: 5, twist: 1 }) + p.hands; return o + shade(.34, [600, 950, 600, 1050], "#020812");
};
// ---------------------------------------------------------------- 10: Did she?
S[10] = (t, x) => {
  const s = x.fs, e = go(t, x.word("L10", 0) + .1, .12), h = go(t, x.word("L10", 0) + .3, .6), V = RM.view({ at: [2.1, 1.15, 1.9], to: [2.35, 1.35, 0], f: 1300 }); let o = RM.room(V, t, { blanket: false, net: false }) + dark(.3);
  const g = ST.grandma({ x: 420, y: 3980, s: 3.7, face: 1, nod: -.04 + .06 * h, open: [1, .5, 0, 0, 0], t, head: { yaw: lerp(.12, .78, h), pitch: lerp(.3, .06, h), look: [lerp(.3, .98, e), lerp(.7, .05, e)], open: .55 + .35 * x.talk("L10", t) + .1 * h, dark: .4 } }); o += g.back + g.svg + g.over;
  const u = go(t, x.word("L10", 0) + .35, .45), a = person({ who: "ayu", x: 810, y: lerp(1590, 1540, u), k: 560, yaw: lerp(-20, -46, u), pitch: lerp(20, -22, u), look: [-.4, lerp(.8, -.75, u)], expr: { from: "turns", to: "wonders", u }, t, legs: false, hands: { L: { free: true }, R: { free: true } } }); return o + a.front + shade(.42, [520, 860, 560, 1050], "#020812");
};
// ---------------------------------------------------------------- 11: her hands
const flyStrip = (s, x0, y0, seed, w = 60) => { const u = lin(s, 0, .75); if (u <= 0 || u >= 1) return ""; const a = u * 2.4, X = x0 - 160 * u, Y = y0 - 190 * sin(min(1, u * 1.4) * PI * .5) + 1300 * u * u; return strip([[-160, 30], [-50, -30], [60, 26], [170, -20]].map(([p, q]) => [X + p * cos(a) - q * sin(a), Y + p * sin(a) * .7 + q * cos(a)]), w, { seed, twist: 1, lw: 5, start: true }); };
S[11] = (t, x) => {
  const s = x.fs, c2 = x.cue.knot2, c3 = x.cue.knot3, V = RM.view({ at: [2.05, 1.0, 2.5], to: [2.0, .95, 0], f: 1500 }); let o = RM.room(V, t, { blanket: "back", strips: STR.slice(0, x.framing === "A" ? 1 : 3) }) + dark(.08);
  if (x.framing === "A") {
    const k2 = into(t, c2 - .16, .34), k3 = into(t, c3 - .16, .34), puff = damp(t, c2, 2.4, 4) + damp(t, c3, 2.4, 4), b = go(t, c2 + .2, .4), w = sin(t * 9); const Y = lerp(1230, 640, b), g = ST.grandma({ x: 290, y: 2100, s: 3.2, face: 1, lean: .02 * puff, open: [1, k2, k3, 0, 0], blow: .3 * puff, t });
    const p = person({ who: "ayu", x: 800, y: lerp(800, 560, b), k: 420, yaw: -34, pitch: lerp(26, 10, b), expr: { from: "tugs", to: "relief", u: go(t, c3, .3) }, look: [-.7, lerp(.85, .3, b)], t, legs: true, hands: { L: { at: [lerp(500, 480, b) + 12 * w * (k2 < 1 && !b ? 1 : .4) + 70 * k3, Y + 60 - 90 * k3], z: .8, pose: "fist", aim: [-1, 0, .2], palm: "down" }, R: { at: [lerp(600, 580, b) + 60 * k3, Y + 130 - 80 * k3], z: .7, pose: "fist", aim: [-1, 0, .2], palm: "down" } } });
    o += shadowAt(290, 2090, 500, 60) + g.back + g.svg + p.front; if (k3 < 1) o += strip([[400, Y + 60], [470, Y + 66 + 6 * w], [560, Y + 110], [620, Y + 250]], 44, { seed: 5, lw: 5, twist: 1 }); return o + p.hands + flyStrip(t - c2, 330, 1290, 2) + flyStrip(t - c3, 330, 610, 3) + shade(.32, [560, 950, 620, 1050], "#020812");
  }
  if (x.framing === "B") {
    const c = x.cue.out11 - .2, r = out(t, c, .62), r2 = out(t, c + .16, .62), op = go(t, c + .5, .4), mt = go(t, c + .55, .5), tr = sin(t * 17) * 4; const g = ST.grandma({ x: 280, y: 2260, s: 3.4, face: 1, open: [1, 1, 1, 0, 0], blow: .1 * sin(t * 2), t, gap: .25 + .75 * r, arms: r > .02 ? [{ to: [lerp(380, 520, r), lerp(760, 900, r) + tr], pose: "loose", to2: "open", u: op, k: lerp(.3, .84, clamp(r * 1.5)), a: .35 - .4 * op }, { to: [lerp(380, 480, r2), lerp(860, 1180, r2) - tr], pose: "loose", to2: "open", u: op, k: lerp(.3, .84, clamp(r2 * 1.5)), flip: -1, a: .3 - .2 * op }] : [] });
    const p = person({ who: "ayu", x: 950, y: 580, k: 390, yaw: -36, pitch: 14, expr: { from: "wonders", to: "relief", u: go(t, c + .25, .4) }, look: [-.7, .6], t, legs: true, hands: { L: { at: [lerp(880, 690, mt), lerp(1330, 1120, mt)], z: .8, pose: "relax", to: "spread", u: mt, aim: [-1, -.1, .2], palm: "up" }, R: { at: [lerp(1060, 780, mt), lerp(1380, 1340, mt)], z: .85, pose: "relax", to: "spread", u: mt, aim: [-1, 0, .2], palm: "up" } } });
    o += p.front + g.back + g.svg + p.hands + g.over; return o + shade(.34, [560, 950, 600, 1050], "#020812");
  }
  // they shut
  const c = x.cue.shut11, shut = into(t, c - .09, .09), j = damp(t, c, 7, 7) * 16, fall = go(t, c - .02, .16); const V2 = RM.view({ at: [2.4, 1.05, 1.7], to: [2.5, .95, 0], f: 1300 }); o = RM.room(V2, t, { blanket: "back", net: false }) + dark(.25);
  const X = j, wL = [500 + X, 1150], wR = [600 + X, 1520], p = person({ who: "ayu", x: 740 + X * .6, y: 560 - 10 * shut, k: 540, yaw: -26, pitch: 12, expr: { from: "relief", to: "shocked", u: fall }, look: [-.5, .85], t, hands: { L: { at: wL, z: .95, pose: "relax", to: "spread", u: .4 + .6 * shut, aim: [-1, .05, .1], palm: "down" }, R: { at: wR, z: .9, pose: "relax", to: "spread", u: .4 + .6 * shut, aim: [-1, .1, .1], palm: "down" } } });
  o += p.front + p.hands; const gr = (to, y, fl) => { const lift = (1 - shut) * 150, W = [to[0] - 40, to[1] - 205 - lift], h = gHand({ x: W[0], y: W[1], a: 1.05, k: 3.0, pose: "open", to: "grip", u: shut, flip: fl, t, lw: 2.8 }); return gArm([-140, y], W, { w: 108, el: -.1, lw: 8 }) + h.under + h.over; }; o += gr(wR, 1180, 1) + gr(wL, 700, 1);
  return o + shade(.4, [600, 950, 560, 1000], "#020812");
};
// ---------------------------------------------------------------- 12: You're coming with me
S[12] = (t, x) => {
  const s = x.fs; if (x.framing === "A") {
    const V = RM.view({ at: [2.4, 1.1, 4.35], to: [1.62, .93, 0], f: 2420 }), u = go(s, 0, 1.6), pl = .5 + .5 * sin(s * 5.2), px = lerp(1.62, 1.28, u), ax = lerp(2.5, 2.14, u); let o = RM.room(V, t, { blanket: "back", strips: STR.slice(0, 3) });
    const st = sin(s * 5.2), a = ayu(V, ax, 1.72, { yaw: -48, headYaw: -40, pitch: -8, roll: 8, lean: 15 + 4 * pl, expr: { from: "shocked", to: "hurt", u: .4 * go(s, .3, .5) }, look: [-.7, -.4], t, step: .3, pose: "stand", hands: { L: { p: [-1.75, 1.05], z: .5, pose: "spread", aim: [-1, -.1, 0], palm: "down" }, R: { p: [-1.55, 1.35], z: .4, pose: "spread", aim: [-1, 0, 0], palm: "down" } } }), hl = a.at.L?.wrist ?? [a.X - 1.5 * a.k, a.Y + a.k], hr = a.at.R?.wrist ?? hl;
    const g = gra(V, px, 1.6, { face: 1, lean: -.13 - .03 * pl, bend: 40, nod: .1, open: [1, 1, 1, 0, 0], blow: -.4 + .15 * st, t, feet: [[-62 + 26 * st, .3 * max(0, st), 0], [44 - 26 * st, .3 * max(0, -st), 6]], arms: [{ to: [hl[0] - 16, hl[1] - 8], pose: "grip", grip: 1, k: 1.15 }, { to: [hr[0] - 16, hr[1] + 6], pose: "grip", grip: 1, flip: -1, k: 1.15 }], head: { yaw: -.75, pitch: .06, look: [-.8, 0], open: .7 + .3 * x.talk("L12", t), dark: .3 } });
    return o + g.sh + a.sh + g.back + g.svg + a.front + a.hands + g.over + shade(.32, [560, 980, 620, 1150], "#020812");
  }
  // her heels
  const V = RM.view({ at: [2.2, .3, 2.5], to: [2.0, .26, 0], f: 1500 }), sl = out(s, .1, .5) * .45 + go(s, .75, .6) * .55, j = sin(t * 38) * 3; let o = RM.room(V, t, { blanket: "back", strips: STR.slice(0, 3) }); const X = lerp(760, 470, sl) + j, k = 560, p = person({ who: "ayu", x: X + 210, y: 1500 - 4.52 * k, k, yaw: -60, t, expr: "hurt", hands: { L: { free: true }, R: { free: true } } });
  // the wet tracks her feet leave
  for (const [dy, w] of [[-26, 30], [34, 36]]) o += tap([[X + 30, 1540 + dy], [(X + 1000) / 2, 1546 + dy], [1000, 1540 + dy]], w, mix(R.floorS, "#08131f", .5), .8, [1, .3]) + tap([[X + 60, 1532 + dy], [(X + 1000) / 2, 1538 + dy], [980, 1534 + dy]], 6, "#a8d4e4", .7);
  o += shadowAt(X + 60, 1530, 330, 46) + turned(p.front, 17, X + 210, 1500); const g = ST.grandma({ x: X - 640, y: 1500, s: 3.3, face: 1, open: [1, 1, 1, 0, 0], blow: -.6, t, feet: [[-70, .5, 0], [70, 0, 6]] }); o += g.back + g.svg; for (let i = 0; i < 14; i++) { const u = (t * 2.2 + hash(i * 3)) % 1; o += oval(X - 40 - u * (120 + 160 * hash(i)), 1530 - 240 * u * hash(i * 5) + 260 * u * u, 8 * (1 - u) + 2, 11 * (1 - u) + 2, "#cfeaf4", .9); }
  return o + shade(.32, [560, 1200, 640, 950], "#020812");
};
// ---------------------------------------------------------------- 13: you're hurting me
S[13] = (t, x) => {
  const s = x.fs, V = RM.view({ at: [2.2, 1.0, 1.9], to: [2.9, .95, 0], f: 1300 }), tw = sin(s * 9) * (1 - go(s, 1.4, .3)), pull = out(s, 0, .35); let o = RM.room(V, t, { blanket: "back", net: false }) + dark(.16);
  const X = 700 + 40 * pull + 14 * tw, wL = [300 + 20 * tw, 1080 + 18 * tw], wR = [330 - 12 * tw, 1310 - 16 * tw], p = person({ who: "ayu", x: X, y: 720 + 14 * pull, k: 600, yaw: -34 + 5 * tw, pitch: -10, roll: 14 + 5 * tw, lean: 12, expr: { from: "shocked", to: "screams", u: .25 + .5 * go(s, .05, .2) }, tear: .8, look: [-.8, -.35], talk: x.talk("L13", t), t, legs: false, fly: .8, hands: { L: { at: wL, z: .8, pose: "spread", aim: [-1, -.1, .1], palm: "down" }, R: { at: wR, z: .8, pose: "spread", aim: [-1, .1, .1], palm: "down" } } });
  o += p.front + p.hands; for (const [w, y] of [[wR, 1300], [wL, 860]]) { const W = [w[0] - 60, w[1] - 210], h = gHand({ x: W[0], y: W[1], a: 1.05, k: 3.1, pose: "grip", t, lw: 2.8 }); o += gArm([-240, y], W, { w: 112, el: -.06, lw: 8 }) + h.under + h.over; }
  return o + shade(.4, [640, 860, 560, 1050], "#020812");
};
// ---------------------------------------------------------------- 14: Sorry, darling
S[14] = (t, x) => {
  const s = x.fs, V = RM.view({ at: [1.7, 1.15, 2.3], to: [1.9, 1.1, 0], f: 1400 }); let o = RM.room(V, t, { blanket: "back", net: false, strips: STR.slice(0, 3) }) + dark(.12);
  if (x.framing === "A") {
    const r = out(s, .04, .16), dr = go(s, .3, .5), sad = go(s, .12, .4), g = ST.grandma({ x: 250, y: 2740, s: 2.5, face: 1, bend: 70, nod: .16 + .1 * sad, open: [1, 1, 1, 0, 0], t, arms: [{ to: [470 - 60 * r, 1190 - 90 * r], a: -.5 - .4 * r, pose: "grip", to2: "open", u: r, k: 1.1 }, { to: [500 - 30 * r, 1370 + 40 * r], a: .1, pose: "grip", to2: "open", u: r, flip: -1, k: 1.1 }], head: { yaw: .62, pitch: .34, look: [.65, .85], open: .55 + .3 * x.talk("L14", t), bulge: 1 - .35 * sad, dark: .3 } });
    const p = person({ who: "ayu", x: 850 + 20 * r, y: 980, k: 390, yaw: -36, pitch: 10, expr: { from: "hurt", to: "sorry", u: dr }, look: [-.3, .75], t, legs: false, hands: { L: { at: [lerp(640, 760, dr), lerp(1210, 1420, dr)], z: .8, pose: "relax", aim: [-1, .1, .2], palm: "down" }, R: { at: [lerp(660, 842, dr) + 10 * sin(t * 9) * dr, lerp(1370, 1430, dr)], z: .95, pose: "relax", to: "grip", u: dr, aim: [-1, .1, .2], palm: "down" } } });
    return o + g.back + g.svg + p.front + p.hands + g.over + shade(.36, [560, 950, 600, 1050], "#020812");
  }
  // one crooked finger on the red marks
  o += dark(.22); const st = .5 - .5 * cos(clamp((t - x.cue.stroke14[0]) / 1.9) * PI * 4), eye2 = go(t, x.cue.stroke14[1], .2); const g = ST.bust(330, 520 + 8 * sin(t), 1.12, { face: 1, nod: .2, open: [1, 1, 1, 0, 0], t, head: { yaw: .6, pitch: lerp(.42, .1, eye2), look: [lerp(.6, .98, eye2), lerp(.9, .1, eye2)], open: .5 + .3 * x.talk("L14", t), bulge: .75, dark: .35 } }); o += g.back + g.svg;
  const a = person({ who: "ayu", x: 890, y: 830, k: 520, yaw: -40, pitch: 16, expr: "sorry", look: [-.6, .8], t, legs: false, hands: { L: { free: true }, R: { free: true } } }); o += a.front;
  const W = [560, 1440], h0 = gHand({ x: 230, y: 1590, a: -.14, k: 3.7, pose: "flat", t, lw: 2.4 }); void h0; o += arm([1010, 1600], W, 138, "ayu", { el: .1, sh: 1 }) + form(cv([[930, 1420], [1030, 1370], [1150, 1420], [1160, 1700], [1040, 1730], [940, 1680]], [0, 5]), "#d6b43a", 8, tap([[1000, 1440], [1030, 1560], [1020, 1690]], 8, "#8a6a1c", .8), INK) + ST.marks(762, 1508, .3, 118, .75) + hnd({ who: "ayu", x: W[0], y: W[1], a: PI + .1, s: -1, k: 330, pose: "relax", view: "back", t }).svg;
  const fx = lerp(560, 700, st), h1 = gHand({ x: fx - 250, y: 1230 + 14 * st, a: .42, k: 3.3, pose: "point", t, lw: 2.4 }); o += gArm([-160, 1130], [fx - 250, 1230 + 14 * st], { w: 112, el: -.05, lw: 8 }) + h1.under + h1.over; return o + shade(.4, [560, 1050, 580, 1000], "#020812");
};
// ---------------------------------------------------------------- 15: what happened to your forehead
S[15] = (t, x) => {
  const s = x.fs, V = RM.view({ at: [1.8, 1.2, 1.9], to: [2.2, 1.2, 0], f: 1300 }); let o = RM.room(V, t, { blanket: false, net: false }) + dark(.3);
  if (x.framing === "A") {
    const pu = go(t, x.cue.lift15, .8), bow = go(s, .0, .5), up = go(t, x.cue.lift15 - .45, .4), g = ST.bust(370, 840 + 40 * bow, 1.2, { face: 1, nod: .16 + .06 * bow, open: [1, 1, 1, 0, 0], t, head: { yaw: .42, pitch: .3, look: [.5, lerp(.5, .95, pu)], open: .5, bulge: .8, push: pu, dark: .3 } }); o += g.back + g.svg;
    const w = [lerp(700, 596, up), lerp(1240, 800, up) - 80 * pu], p = person({ who: "ayu", x: 920, y: 1180, k: 480, yaw: -44, pitch: -14, expr: { from: "sorry", to: "asks", u: go(s, .2, .4) }, look: [-.65, -.7], talk: x.talk("L15", t), t, hands: { L: { at: w, z: .9, pose: "relax", to: "pinch", u: go(t, x.cue.lift15 - .2, .2), aim: [-.5, -.85, .2], palm: "away", pole: [-.5, .8, .3] }, R: { free: true } } }); return o + p.front + p.hands + shade(.38, [560, 880, 580, 1050], "#020812");
  }
  const dn = go(s, .5, .4), pb = out(s, 0, .3), g = ST.bust(500, 860, 1.95, { face: 1, nod: .06 + .04 * dn, open: [1, 1, 1, 0, 0], t, head: { yaw: .16, pitch: .1 + .1 * dn, look: [lerp(.45, .1, dn), lerp(.3, .98, dn)], open: .45, bulge: .8 - .2 * dn, push: 1, dark: .25, blink: .35 * dn } }); o += g.back + g.svg + g.over;
  const W = [lerp(900, 1130, pb), lerp(560, 860, pb)]; o += arm([1240, 1500], W, 150, "ayu", { el: .05, sh: 1 }) + hnd({ who: "ayu", x: W[0], y: W[1], a: -2.2, s: -1, k: 340, pose: "pinch", to: "spread", u: pb, t }).svg; return o + shade(.35, [520, 800, 600, 1000], "#020812");
};
// ---------------------------------------------------------------- 16: I was knocking
S[16] = (t, x) => {
  const s = x.fs; if (x.framing === "A") {
    const V = RM.view({ at: [3.2, 1.2, 5.0], to: [4.36, .98, 0], f: 2100 }), ln = go(s, .05, .5), kc = x.cue.knock16.reduce((q, c) => q - (t > c - .16 && t < c ? go(t, c - .16, .09) * (1 - into(t, c - .06, .06)) : 0) + damp(t, c, 8, 12) * .15, 0); let o = RM.room(V, t, { blanket: "back", strips: STR.slice(0, 3) });
    const g = gra(V, 3.93, 2.3, { face: 1, lean: .1 * ln + .035 * kc, bend: 118 * ln, nod: .2 * ln + .12 * kc, open: [1, 1, 1, 0, 0], t, blow: .05, arms: [{ to: [912, 960], pose: "flat", k: 1.05, a: -1.35, el: -.2 }], head: { yaw: .95, pitch: .22, look: [.6, .7], open: .4 + .3 * x.talk("L16", t), blink: .55 * ln, push: 1, dark: .3 } }), a = ayu(V, 3.42, 2.2, { yaw: 40, pitch: -12, look: [.7, -.5], expr: { from: "asks", to: "sorry", u: go(s, .9, .4) }, t, hands: { L: { p: [-.06, 1.02], z: .8, pose: "fist" }, R: { p: [.16, 1.16], z: .75, pose: "fist" } } });
    for (const c of x.cue.knock16) { const u = (t - c) / .34; if (u > 0 && u < 1) for (let i = 0; i < 6; i++) { const an = PI * .62 + i * .3; o += tap([[934 + cos(an) * (40 + 60 * u), 640 + sin(an - 1.4) * (90 + 90 * u)], [934 + cos(an) * (70 + 90 * u), 640 + sin(an - 1.4) * (120 + 140 * u)], [934 + cos(an) * (90 + 120 * u), 640 + sin(an - 1.4) * (140 + 180 * u)]], 9 * (1 - u), "#dff0f2", 1 - u); } }
    return moved(o + g.sh + a.sh + a.svg + g.all, 0, 0, 1 + .16 * go(s, .4, 2.6), 760, 760) + shade(.32, [620, 960, 620, 1150], "#020812");
  }
  const V = RM.view({ at: [3.9, 1.2, 2.0], to: [2.2, 1.25, .2], f: 1300 }), bk = go(t, x.cue.away16, .7), lk = go(s, .05, .2); let o = RM.room(V, t, { blanket: "back", net: false, strips: STR.slice(0, 3) }) + dark(.22);
  const g = ST.grandma({ x: 480 - 60 * bk, y: 3060, s: 2.75 - .12 * bk, face: 1, bend: 30, nod: .06 - .08 * bk, open: [1, 1, 1, 0, 0], t, arms: [{ to: [840 - 70 * bk, 1090 + 60 * bk], a: -.7 + .2 * bk, pose: "flat", to2: "loose", u: bk, k: .95 }], head: { yaw: lerp(.55, .3, bk), pitch: .02, look: [.85, .05 + .1 * lk], open: .4 + .35 * x.talk("L16", t) + .15 * bk, push: 1, dark: .25, bulge: .8 + .2 * bk } });
  const u = go(s, .45, .4), a = person({ who: "ayu", x: 790, y: 1440, k: 400, yaw: -30, pitch: -20, look: [-.4, -.8], expr: "sorry", t, legs: false, hands: { R: { at: [lerp(960, 860, u), lerp(1900, 1330, u)], z: .9, pose: "relax", to: "flat", u, aim: [-.8, -.6, .1], palm: "away" }, L: { free: true } } }); return o + g.back + g.svg + g.over + a.front + a.hands + shade(.36, [520, 900, 580, 1050], "#020812");
};
