// "The Evil Eye", shots 1-9. Opus 5.6, 30 Dec 2026. draw(shot, t, x): x = the board's kit (s, fs, fu, framing, talk, word, at, voEnd, cue). Plan = SHOT-SPEC.md beside the board.
import { EL, ES, EY, person, holds, baby, head, rp, push, blinkOf, dust, back, armIn, mv, wash } from "./legend-ee-stage.mjs";
const { M, R, INK, K, lerp, clamp, ss, mix, cam, hit, shake, spring, glow, shade, oval, brush, cv, LIT, shp, hash, R1 } = EL;
export const HAS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const SH = {};

// ================= 1  the cradle: "You're so beautiful..."
const LUMP = (t) => ({ x: 34 * Math.sin(t * 2.6 + .4), y: 26 * Math.sin(t * 3.7), r: 44 + 6 * Math.sin(t * 5), a: 1 });
function cradleNear(t, o) { // the one close camera of 1A / 1B
  const V = ES.view({ at: [2.0, 1.5, 3.9], to: [1.1, 1.0, .2], f: 1250 }), b = { x: 350, y: 1340, k: 600, ...o.baby }, e = { x: 690, y: 640, k: 430, ...o.el };
  const mum = V.man(.42, .62, "mama");
  let s = back(t, V, { cradle: false, chair: "none", lantern: "none" }, .16);
  s += `<g opacity=".96">${person({ who: "mama", ...mum, yaw: 158, t, hands: { L: { p: [-.5, 1.7 + .06 * Math.sin(t * 5)], z: .6, pose: "hold" }, R: { p: [.5, 1.62 - .06 * Math.sin(t * 5)], z: .6, pose: "hold" } }, lamp: { a: .3, to: LIT().dark } }).svg}</g>`;
  s += ES.lightOn(V, { warm: [[.12, 1.75, 2.35, 1.5, .5]], dark: 0 });
  const E = person({ who: "elena", ...e, t, blink: blinkOf(t, 2) });
  s += E.front + ES.railFront(-60, 1030, 1140, 1110, 70, { n: 9, len: 420 });
  s += ES.cradleIn({ x: 470, y: 1590, k: 700, t, board: false });
  const B = baby({ ang: 48, len: 2.1, wrap: 1, armL: false, armR: false, t, ...b });
  s += B.svg;
  s += E.hands + ES.railFront(-60, 1770, 1140, 1850, 96, { n: 7, len: 400 });
  return { s, E, B, V };
}
SH[1] = (t, x) => {   // A she whispers · B it tears open, he makes no sound · C she sees it (Mama calls from the next room) · D he screams
  const f = x.framing, c = x.cue;
  if (f === "A" || f === "C") {
    const C = f === "C", pull = C ? rp(t, c.face1 - .08, c.face1 + .26) : 0, reach = rp(t, -.4, .95);
    const tip = [lerp(820, 676, reach) + 84 * pull, lerp(1170, 1336, reach) - 250 * pull];
    const p = cradleNear(t, { baby: { yaw: 22, pitch: -12, roll: -10, expr: C ? "peep" : "coo", look: [.55, -.6], blink: C ? 0 : blinkOf(t, 5) * .8, eye3: C ? { size: 1.12, open: .95, look: [K(t, [[c.face1, .1], [c.face1 + .3, .75]]), -.55], dead: .5, veins: 0 } : { lump: LUMP(t), seam: 0 } },
      el: { x: 690 + 40 * pull, y: 640 - 34 * pull + 6 * Math.sin(t * 1.6), yaw: lerp(-26, -12, pull), pitch: lerp(16, 10, pull), roll: lerp(-6, 3, pull), lean: 10, expr: C ? "terror" : "adore", look: [-.45, .75], talk: x.talk("L01", t), ...(C ? { blink: 0 } : {}),
        hands: { L: { at: tip, z: 1.7, pose: "point", to: "fist", u: pull, aim: [lerp(-.85, -.7, pull), lerp(.5, -.5, pull), .2], pole: [1, -.2, .4] }, R: { at: [890, 1290], z: .3, pose: "rest", over: false } } } });
    let s = p.s + dust(t, 14, [0, 300, 1080, 1200], .4);
    s = C ? cam(s, [560, 1040], 1.3 + .06 * x.fu, 0, 0) : push(s, t / 1.2, 1.0, 1.08, [420, 1220]);
    return s + shade(.45, [500, 1050, 500, 1300], LIT().dark);
  }
  const T0 = c.split1, D = f === "D", op = D ? K(t, [[c.scream1, .95], [c.scream1 + .25, 1]]) : K(t, [[T0 + .06, 0], [T0 + .18, .4], [T0 + .36, .86], [T0 + .9, .95]]), sh = D ? shake(t, 6 * hit(t, c.scream1, .6) + 2) : t > T0 + .06 ? shake(t, 7 * (1 - rp(t, T0 + .15, T0 + .9)) + 1) : [0, 0];
  const press = D ? 0 : 1 - rp(t, T0 + .16, T0 + .26), seam = D ? 0 : rp(t, T0 - .04, T0 + .08) * (1 - rp(t, T0 + .16, T0 + .28));
  let s = ES.cradleIn({ x: 540, y: 1040, k: 1250, t });
  const B = baby({ x: 540, y: 1130, k: 1290, ang: 80, len: 2.1, wrap: 1, armL: false, armR: false, t, yaw: 6, pitch: 2, roll: -4 + 3 * Math.sin(t * 9) * (D ? 1 : .25), expr: D ? "wail" : "peep", exprB: null, talk: D ? .7 + .3 * Math.sin(t * 24) : 0, look: [.1, -.9], eye3: { size: 1.12, open: op, look: D ? [K(t, [[x.f0, .1], [x.f0 + .4, .5]]), 0] : [K(t, [[T0 + .4, 0], [T0 + .75, .4], [T0 + 1.15, -.35]]), K(t, [[T0 + .3, .9], [T0 + .6, 0]])], press, seam, lump: { x: 6 * Math.sin(t * 20), y: 0, r: 50 + 14 * press, a: D ? 0 : 1 - rp(t, T0 + .1, T0 + .24) }, dead: op * .8, veins: 0 } });
  s += B.svg; return cam(s, [540, D ? 1010 : 940], D ? 1.09 + .06 * x.fu : 1.0 + .07 * x.fu, sh[0], sh[1]) + shade(.5, [540, 900, 520, 1200], LIT().dark);
};


// ================= the big picture of him, as in 1C: k 1290 fills the width.  o: { e3, lids, yaw, pitch, roll, expr, ... }
const ES3 = (o) => ({ size: 1.06, dead: 1, veins: 1, lid: .6, ...o });
const swallow = (t, a, n, d = .55) => { for (let i = 0; i < n; i++) { const u = (t - a - i * d) / d; if (u >= 0 && u < 1) return [u, 1]; } return [0, 0]; };
export { ES3, swallow };

// ================= 2  "What is that?" "The evil eye!"
SH[2] = (t, x) => {
  const f = x.framing, c = x.cue, dark = LIT().dark;
  if (f === "A") { // she snatches him up and holds him away from her to see it
    const u = rp(t, x.t0 - .1, c.snatch2 + .42), V = ES.view({ at: [2.5, 1.45, 4.3], to: [1.35, 1.12, .2], f: 1250 }), st = rp(t, x.t0 + .1, x.t0 + .75), sk = shake(t, 3 * hit(t, x.t0, .5)), k = 330, X = lerp(700, 640, u), Y = lerp(620, 560, u);
    const el = V.man(lerp(1.15, .95, st), lerp(2.2, 2.0, st), "elena"), op = K(t, [[4.2, .7], [5.4, .82]]);
    let s = back(t, V, { cradle: true, chair: "stand", lantern: "hook", rock: 5 * Math.exp(-(t - 4.2) * 2) * Math.sin(t * 9) }, .06);
    s += person({ who: "elena", ...el, yaw: 34, pitch: 0, expr: "terror", look: [.7, -.1], lean: -6 * st, pose: "stand", t, hands: { L: { p: [-.16, .62], z: .55, pose: "cover", aim: [.4, -1, .1] }, R: { p: [.2, .66], z: .55, pose: "cover", aim: [-.4, -1, .1] } } }).svg;
    const bx = lerp(420, 500, u), by = lerp(1240, 830, u), B = baby({ x: bx, y: by, k: 300, ang: lerp(60, 96, u), len: 2.15, kick: 1, fist: 1, t, yaw: 22, pitch: -4, roll: 6 * Math.sin(t * 10), expr: "wail", talk: .6 + .4 * Math.sin(t * 23), eye3: { size: 1.25, open: op, look: [.9, -.2], dead: .8, veins: 0 } }), T = B.at.T;
    const P = person({ who: "mama", x: X, y: Y, k, t, yaw: -34, pitch: 12, roll: -4, lean: 6, expr: "alarm", look: [-.75, .5], talk: x.talk("L03", t), hands: { L: { at: T(-.3, 1.0), z: .9, pose: "hold", aim: [.6, -.5, .2], over: false }, R: { at: T(.44, 1.0), z: 1.3, pose: "hold", aim: [-.5, -.5, .2] } } });
    s += P.front + B.svg + P.hands + ES.lightOn(V, { warm: [[.12, 1.75, 2.35, 1.3, .5]], focus: [520, 760, 480, 1250] }); return push(s, x.fu, 1.0, 1.05, [520, 700], sk[0], sk[1]);
  }
  if (f === "B") { // Grandma in the bedroom door: hand on the frame, the other at her mouth
    const u = rp(t, x.t0, c.grab2 + .1) , V = ES.view({ at: [2.2, 1.55, 2.2], to: [0, 1.32, .8], f: 1500 }), k = 400, a = rp(t, x.f0 - .1, x.f0 + .28), d = rp(t, x.f0 + .3, x.f0 + .62);
    let s = back(t, V, { cradle: false, chair: "none", lantern: "none" }, .22);
    s += person({ who: "gran", x: lerp(760, 610, a), y: 690, k, t, yaw: 16, pitch: 2, lean: lerp(-8, 5, a), expr: "alarm", look: [.4, .25], talk: x.talk("L04", t), hands: { L: { at: [lerp(330, 236, a), 830], z: .7, pose: "hold", aim: [-.1, -1, .1], palm: "away" }, R: { p: [lerp(.9, .3, d) + .0, lerp(1.3, .62, d) + .12 * rp(t, x.f0 + .62, x.f0 + .8)], z: .8, pose: "cover", aim: [-.5, -.9, .1] } } }).svg;
    s += ES.lightOn(V, { warm: [[.12, 1.75, 2.35, 1.2, .4]], focus: [600, 760, 460, 1200] }); void u; return push(s, x.fu, 1.0, 1.06, [600, 700]);
  }
  if (f === "C") { // the iris rolls from one to the other, then stops: at Elena, at the lower right
    const lk = K(t, [[x.f0, [.9, -.7]], [x.f0 + .3, [.95, -.75]], [x.f0 + .62, [-.95, -.6]], [c.stop2 - .12, [-.95, -.55]], [c.stop2 + .12, [.2, .72]], [c.stop2 + .5, [.55, .5]], [99, [.55, .5]]]);
    const B = baby({ x: 470, y: 1090, k: 1080, ang: 84, len: 2, wrap: 0, armL: [-.6, .75 + .05 * Math.sin(t * 9)], armR: false, t, yaw: 14, pitch: 0, roll: -3 + 1.5 * Math.sin(t * 6), expr: t < x.f0 + .7 ? "wail" : "sick", talk: t < x.f0 + .7 ? .8 : .15, look: [.3, -.3], blink: blinkOf(t, 1), eye3: { ...ES3({ size: 1.16, open: K(t, [[x.f0, .7], [c.stop2, .78], [c.stop2 + .3, 1.0]]), look: lk, lid: .1, veins: .25 * rp(t, c.stop2, x.f1), blink: hit(t, x.f0 + .62, .2) * .6 }) } });
    const V = ES.view(ES.CAM.left); let s = back(t, V, { cradle: false, chair: "none" }, .45);
    s += `<g>${person({ who: "mama", x: 760, y: -170, k: 900, t, yaw: -20, pitch: 20, expr: "alarm" }).front}</g>` + B.svg;
    const g = armIn({ who: "mama", from: [1240, 1900], to: [930, 1800], k: 900, pose: "hold", ang: 190, side: -1, t }); s += g.svg;
    const z = rp(t, c.stop2 + .1, c.stop2 + .7); return cam(s, [lerp(540, 560, z), lerp(960, 880, z)], lerp(1, 1.22, z) + .03 * x.fu) + shade(.62, [560, 880, 420, 1150], dark);
  }
  // D: "Everybody praised him today!"  Mama close, her head goes from Grandma to him; Elena behind her at the wall
  const V = ES.view({ at: [2.9, 1.5, 3.4], to: [.5, 1.2, 1.6], f: 1350 }), el = V.man(.55, 2.55, "elena"), sh = Math.sin((t - x.f0) * 7.5) * (1 - rp(t, x.f0 + .7, x.f0 + 1.2)), dn = rp(t, x.f0 + 1.15, x.f0 + 1.5);
  let s = back(t, V, { cradle: false, chair: "none" }, .2);
  s += person({ who: "elena", ...el, yaw: 26, pitch: 8, expr: "caught", look: [lerp(.7, .1, dn), .1], t, hands: { L: { p: [-.14, .95], z: .5, pose: "fist", aim: [.3, -1, .1] }, R: { p: [.14, .95], z: .5, pose: "fist", aim: [-.3, -1, .1] } } }).svg;
  const H = holds({ x: 700, y: 640, k: 400, t, side: -1, u: .62, v: 1.42, yaw: lerp(34, -10, dn) + 7 * sh, pitch: lerp(0, 16, dn), roll: 3, expr: "alarm", look: [lerp(.7, -.3, dn), lerp(-.05, .7, dn)], talk: x.talk("L05", t), undone: .05, baby: { yaw: 12, roll: -12, expr: "sick", lids: .15, look: [.2, -.4], eye3: ES3({ open: .75, veins: .3, lid: .15, look: [-.6, .1] }) } });
  s += H.svg + ES.lightOn(V, { warm: [[.12, 1.75, 2.35, 1.1, .4]], focus: [600, 820, 520, 1250] }); return push(s, x.fu, 1, 1.04, [640, 760]);
};

// ================= 3  "It's eating his eyes!"
SH[3] = (t, x) => {
  const f = x.framing, c = x.cue, g = rp(t, c.veins3[0], c.veins3[1] + .3), low = lerp(.05, .52, rp(t, c.veins3[0] + .3, x.t1 - .6)), lift = rp(t, c.thumb3 + .22, c.thumb3 + .45) * (1 - rp(t, c.slide3, c.slide3 + .55));
  const V = ES.view(ES.CAM.left); let s = back(t, V, { cradle: false, chair: "none" }, .5);
  const B = baby({ x: 560, y: 1120, k: 1000, ang: 96, len: 2, t, yaw: -14, pitch: 0, roll: 4 + 1.2 * Math.sin(t * 3), expr: "sick", talk: .12 + .1 * Math.sin(t * 7), look: [.1, -.2], lids: [low, clamp(low - .5 * lift)], armL: false, armR: false, eye3: ES3({ size: 1.14, open: lerp(.72, 1.0, rp(t, x.t0, x.t1 - .3)), look: [K(t, [[x.t0, .4], [x.t0 + 1.4, -.1], [x.t0 + 2.4, .5]]), .35], veins: lerp(.25, 1, g), lid: g, gulp: swallow(t, x.t0 + .7, 5, .62) }) });
  s += person({ who: "mama", x: 610, y: -160, k: 900, t, yaw: 6, pitch: 20, expr: "alarm" }).front + B.svg;
  const m = armIn({ who: "mama", from: [-240, 2010], to: [130, 1790 + 6 * Math.sin(t * 11)], k: 900, pose: "hold", ang: -14, side: 1, t }); s += m.svg;
  if (f === "B") { const e = B.at.eyeR, a = rp(t, x.f0, c.thumb3 + .2), out = rp(t, c.slide3 + .1, c.slide3 + .6), ex = e[0] + 6, ey = e[1] - lerp(46, 96, lift), p = [lerp(1300, ex + 312, a) + 240 * out, lerp(1600, ey + 262, a) + 200 * out]; s += armIn({ who: "gran", from: [1420, 1800], to: p, k: 860, pose: "point", ang: 216, side: -1, t }).svg; }
  const z = f === "B" ? 1.32 : lerp(1.04, 1.16, x.fu); return cam(s, f === "B" ? [580, 1000] : [560, 930], z) + shade(.6, [540, 900, 430, 1180], LIT().dark);
};

// ================= 4  only Elena knew
SH[4] = (t, x) => {
  const f = x.framing, c = x.cue, V = ES.view({ at: [2.0, .95, 4.3], to: [1.8, .92, 0], f: 1200 });
  if (f === "A") { // two backs like a curtain, she stands between the skirts
    const dn = rp(t, x.t0 + .95, x.t0 + 1.3), el = { x: 545, y: 830, k: 215 };
    let s = back(t, V, { cradle: false, chair: "none", lantern: "hook" }, .2);
    s += person({ who: "elena", ...el, yaw: lerp(8, -6, dn), pitch: lerp(-10, 18, dn), expr: "caught", look: [lerp(-.1, -.3, dn), lerp(-.6, .7, dn)], blink: blinkOf(t, 3), t, hands: { L: { p: [-.24, lerp(1.3, 1.02, dn)], z: .7, pose: "point", aim: [.2, -1, .1] } } }).svg;
    s += shade(.35, [545, 1000, 300, 760], LIT().dark);
    s += person({ who: "mama", x: 170, y: 330 + 4 * Math.sin(t * 2), k: 420, yaw: 152, pitch: 14, roll: 6, t, undone: .1, hands: { L: { p: [.2, 1.3], z: -.8, pose: "hold", over: false }, R: { p: [.35, 1.4], z: -.8, pose: "hold", over: false } } }).svg;
    s += person({ who: "gran", x: 960, y: 420 + 4 * Math.sin(t * 2.4), k: 440, yaw: -150, pitch: 14, roll: -6, t, hands: { L: { p: [-.35, 1.3], z: -.8, pose: "hold", over: false }, R: { p: [-.1, 1.4], z: -.8, pose: "hold", over: false } } }).svg;
    return push(s, x.fu, 1, 1.1, [545, 860]);
  }
  const hide = rp(t, c.hide4, c.hide4 + 1.0), up = rp(t, x.f0 - .2, x.f0 + .3), V2 = ES.view({ at: [1.9, 1.15, 3.2], to: [1.5, 1.05, 0], f: 1500 });
  let s = back(t, V2, { cradle: false, chair: "none", lantern: "none" }, .36);
  const lk = t < c.hide4 - .25 ? [-.35, .8] : hide < .6 ? [-.55, -.25] : [-.6, -.2];
  s += person({ who: "elena", x: 580, y: 760, k: 520, t, yaw: lerp(-8, -20, hide), pitch: lerp(12, 0, rp(t, c.hide4 - .3, c.hide4 + .1)), roll: -3, expr: hide > .5 ? "swallow" : "caught", look: lk, blink: blinkOf(t, 1), hands: { L: { at: [lerp(430, 240, hide), lerp(1150, 1640, hide)], z: lerp(1.2, -.3, hide), pole: [-1, .7, .1], pose: "point", to: "fist", u: hide, aim: [lerp(.25, -.2, hide), lerp(-1, .9, hide), .1], palm: "us", over: hide < .62 } } }).svg;
  // the skirts of the two women still frame her
  s += `<path d="M-60 -60H96Q150 900 40 2000H-60Z" fill="${M.petrolS}" stroke="${INK}" stroke-width="12"/><path d="M1140 -60H1010Q950 1000 1050 2000H1140Z" fill="${M.shawlS}" stroke="${INK}" stroke-width="12"/>`; void up;
  return push(s, x.fu, 1, 1.08, [540, 800]) + shade(.55, [540, 900, 460, 1200], LIT().dark);
};

// ================= 5  the egg
SH[5] = (t, x) => {
  const f = x.framing, c = x.cue, V = ES.view({ at: [2.6, 1.4, 3.8], to: [1.6, 1.15, 0], f: 1300 });
  const roll = (t - x.t0) * 2.9, black = rp(t, c.black5 - .1, c.black5 + .55), burst = rp(t, c.crack5, c.crack5 + .7);
  if (f === "C") {
    const jerk = spring(t, c.crack5, .22, .1), up = rp(t, c.crack5 + .22, c.crack5 + .5), st = rp(t, x.f0 + .1, x.f0 + .75);
    let s = back(t, V, { cradle: false, chair: "none", lantern: "hook" }, .16);
    const el = { x: 505, y: lerp(760, 790, st), k: lerp(150, 172, st) };
    s += person({ who: "elena", ...el, yaw: -6, pitch: -4, expr: st > .75 ? "caught" : "awe", look: [.2, .1], pose: st > .02 && st < .98 ? "walk" : "stand", step: st * .5, t }).svg;
    const H = holds({ x: 250 - 50 * jerk, y: 640, k: 350, t, side: 1, u: .52, v: 1.55, lean: -8 * jerk, yaw: 26, pitch: 6, expr: "alarm", look: [.8, .1], undone: .1, baby: { yaw: 10, roll: 10, expr: "wail", lids: .36, talk: .5 + .5 * Math.sin(t * 22), eye3: ES3({ size: 1.2, open: 1.02, look: [.2, .8], lid: 1 }) } });
    s += H.svg;
    s += person({ who: "gran", x: 880 + 40 * jerk, y: 640, k: 360, t, yaw: -24, pitch: 2, lean: 7 * jerk, expr: "grim", look: [-.7, .05], talk: x.talk("L08", t), hands: { L: { p: [lerp(-.4, -.5, up), lerp(1.2, .3, up)], z: .9, pose: up > .4 ? "pointUp" : "rest", aim: [lerp(-.5, -.05, up), -1, .2], palm: "us" }, R: { p: [.1, 1.72 + .05 * Math.sin(t * 26) * (1 - up)], z: .9, pose: "rest", aim: [-.5, .7, .2] } } }).svg;
    s += ES.splash(470, 1120, 190, burst) + drip(t - c.crack5, 838, 1330); const sk = shake(t, 7 * hit(t, c.crack5, .35));
    return push(s, x.fu, 1, 1.05, [560, 760], sk[0], sk[1]) + shade(.4, [540, 860, 520, 1250], LIT().dark);
  }
  // A, B: his forehead, her hand and the egg
  const ex = 540 + 120 * Math.sin(roll), ey = 740 + 30 * Math.cos(roll * 2), z = f === "B" ? 1.5 : 1.06, tr = f === "B" ? shake(t, 4 * black) : [0, 0];
  let s = back(t, V, { cradle: false, chair: "none" }, .45);
  const look = t < x.t0 + 1.35 ? [.35, .7] : [.85, -.25];
  s += person({ who: "mama", x: 250, y: 420, k: 520, t, yaw: 30, pitch: lerp(16, 0, rp(t, x.t0 + 1.2, x.t0 + 1.5)), roll: 6, expr: "alarm", look, undone: .1 }).front;
  const B = baby({ x: 560, y: 1160, k: 900, ang: 92, len: 2, t, yaw: 4, pitch: 0, roll: 2, expr: "sick", lids: .36, armL: false, armR: false, eye3: ES3({ size: 1.1, y: -.13, open: .62 - .3 * Math.abs(Math.cos(roll)) * (f === "A" ? 1 : 0), look: [clamp((ex - 560) / 160, -1, 1), -.85], blink: f === "A" ? .3 + .3 * Math.sin(roll * 2) : 0 }) });
  s += B.svg; const G = armIn({ who: "gran", from: [1360, 180], to: [ex + 400, ey - 150], k: 840, pose: "hold", ang: 158 + 8 * Math.sin(roll), side: -1, t, more: { turn: 10 } });
  s += G.sleeve + ES.egg(ex + tr[0], ey + tr[1], 330, black, Math.cos(roll) * 60, f === "B" ? rp(t, c.crack5 - .3, c.crack5) : 0) + G.under + G.over;
  s += armIn({ who: "mama", from: [-260, 1960], to: [90, 1760], k: 860, pose: "hold", ang: -12, side: 1, t }).svg;
  return cam(s, f === "B" ? [600, 760] : [540, 900], z + .04 * x.fu) + shade(.55, [560, 780, 430, 1150], LIT().dark);
};
const drip = (u, x, y) => { if (u < .1) return ""; let s = ""; for (let i = 0; i < 4; i++) { const v = clamp((u - .1 - i * .12) / .8); s += brush([[x + i * 26 - 40, y], [x + i * 27 - 42, y + 60 * v + 10], [x + i * 26 - 40, y + 150 * v * (1 + .3 * (i % 2)) + 14]], [15, 11, 15], "#0c0612"); } return s; };


// ================= 6  the guests: three hands that do nothing
const DOORCAM = { at: [2.2, 1.5, 3.3], to: [3.55, 1.22, 0], f: 1400 };
SH[6] = (t, x) => {
  const f = x.framing, c = x.cue, V = ES.view(DOORCAM), step = [.36, .49, .6, .7], done = [0, 1, 2].map((i) => rp(t, c.touch6[i] + .32, c.touch6[i] + .8)), low = lerp(lerp(lerp(step[0], step[1], done[0]), step[2], done[1]), step[3], done[2]);
  if (f === "A") {
    let s = ES.room(t, V, { door: 1, cradle: false, chair: "none", lantern: "hook" }) + ES.lightOn(V, { cold: 1, dark: 0 }); const out = [["g3", 3.52, -.75], ["g2", 4.02, -.45], ["g1", 3.6, -.12]], ln = rp(t, x.t0 + .1, x.t0 + .7);
    s += person({ who: "g3", x: 560, y: 640, k: 200, t, yaw: -16, pitch: 8, expr: "alarm" }).svg + person({ who: "g2", x: 850, y: 610, k: 232, t, yaw: -30, pitch: 10, lean: -4 * ln, expr: "alarm" }).svg; void out;
    const G1 = person({ who: "g1", x: 716, y: 700, k: 262, t, yaw: -34, pitch: 14, lean: -8 * ln, bow: 10 * ln, expr: "alarm", hands: { L: { p: [-.1, 1.05], z: .9, pose: "chest", aim: [.5, -.7, .1] } } }); s += G1.front;
    const g = rp(t, x.t0, x.t0 + .4), H = holds({ x: 235 + 40 * g, y: 600, k: 380, t, side: 1, u: .6, v: 1.42, lean: 8 * g, yaw: 40, pitch: 2, expr: "beg", look: [.8, -.05], talk: x.talk("L09", t), undone: .15, baby: { yaw: 12, roll: 14, expr: "sick", lids: low, eye3: ES3({ size: 1.2, open: .85, look: [.6, .2], lid: 1 }) } });
    s += H.svg + G1.hands; return push(s, x.fu, 1, 1.05, [540, 760]) + ES.lightOn(V, { focus: [540, 820, 500, 1250] });
  }
  if (f === "E") { // it looks past the hands, down, at Elena in the skirt
    const a = rp(t, c.look6 - .15, c.look6 + .2), g3 = rp(t, x.f0, x.f0 + .7), sh = Math.sin((t - x.f0) * 9) * (1 - rp(t, x.f0 + .6, x.f0 + .9));
    let s = ES.room(t, V, { door: 1, cradle: false, chair: "none", lantern: "hook" }) + ES.lightOn(V, { cold: 1, dark: 0 });
    s += person({ who: "g3", x: lerp(800, 900, g3), y: 610 - 20 * g3, k: lerp(270, 236, g3), t, yaw: -24 + 12 * sh, pitch: 6, expr: "grim", look: [-.5, .4] }).svg;
    const H = holds({ x: 470, y: 470, k: 460, t, side: 1, u: .56, v: 1.36, yaw: 24, pitch: 14, expr: "beg", look: [.35, .7], undone: .15, baby: { yaw: -6, roll: 12, expr: "sick", lids: low, eye3: ES3({ size: 1.24, open: .98, look: [lerp(.9, -.75, a), lerp(-.4, .85, a)], lid: 1 }) } });
    const el = person({ who: "elena", x: 225, y: 1180, k: 300, t, yaw: 34, pitch: -14, expr: "caught", look: [.5, -.8], lean: 5 * a, hands: { R: { p: [.55, .86], z: .9, pose: "fist", aim: [.6, -.7, .1] } } });
    s += H.svg + el.svg; return cam(s, [500, 940], lerp(1.05, 1.13, x.fu)) + ES.lightOn(V, { focus: [480, 980, 480, 1200] });
  }
  // B C D: his forehead, one hand each
  const i = { B: 0, C: 1, D: 2 }[f], who = ["g1", "g2", "g3"][i], T0 = c.touch6[i], dn = rp(t, T0 - .24, T0) * (1 - rp(t, T0 + .3, T0 + .62)), s0 = back(t, V, { door: 1, cradle: false, chair: "none", lantern: "hook" }, .3);
  const mm = person({ who: "mama", x: 330, y: 0, k: 800, t, yaw: 14, pitch: 22, expr: "beg", undone: .15, look: [.1, .8] }).front;
  const B = baby({ x: 560, y: 1120, k: 960, ang: 94, len: 2, t, yaw: 5, roll: 3 + 1.5 * dn, expr: "sick", talk: .1 * Math.sin(t * 6) ** 2, lids: low, look: [.2, -.1], armL: false, armR: false, eye3: ES3({ size: 1.1, open: lerp(.9, .55, dn), blink: .25 * dn, look: [[.5, -.5], [-.4, .5], [.2, .8]][i], lid: 1 }) });
  const from = [[1330, 240], [1340, 520], [1320, 120]][i], w = [[780, 640], [830, 760], [770, 610]][i], u = [1 - dn];
  const G = armIn({ who, from: [from[0] + 380 * u, from[1] - 200 * u], to: [w[0] + 420 * u, w[1] - 210 * u], k: [800, 900, 850][i], pose: i === 1 ? "spread" : "flat", ang: [150, 172, 142][i], side: -1, t });
  return push(s0 + mm + B.svg + G.svg + armIn({ who: "mama", from: [-240, 1990], to: [110, 1790], k: 860, pose: "hold", ang: -12, side: 1, t }).svg, x.fu, 1.02, 1.07, [560, 1000]) + shade(.5, [560, 900, 450, 1180], LIT().dark);
};

// ================= 7  "It was another guest! I'll find them!"
SH[7] = (t, x) => {
  const f = x.framing, c = x.cue, V = ES.view({ at: [2.3, 1.5, 4.0], to: [3.6, 1.12, 0], f: 1350 });
  if (f === "A") { // her hand on Mama's cheek, eyes in eyes
    const u = rp(t, x.t0, x.t0 + .4); let s = back(t, V, { door: 1, cradle: false, chair: "none", lantern: "hook" }, .12);
    const H = holds({ x: 330, y: 660, k: 400, t, side: -1, u: .42, v: 1.5, yaw: 24, pitch: -2, roll: -3, expr: "beg", look: [.8, -.05], undone: .2, baby: { yaw: 10, roll: -8, expr: "sick", lids: .7, eye3: ES3({ size: 1.2, open: .9, look: [.8, -.7], lid: 1 }) } });
    s += H.svg;
    const G = person({ who: "gran", x: 800, y: 720, k: 400, t, yaw: -42, pitch: -4, roll: 2, lean: -4, expr: "grim", look: [-.8, -.1], talk: x.talk("L11", t), hands: { L: { at: [lerp(660, 540, u), lerp(1040, 890, u)], z: 1.0, pose: "palm", aim: [-.35, -.95, .1], palm: "away" } } });
    s += G.svg; return push(s, x.fu, 1.02, 1.08, [560, 760]) + ES.lightOn(V, { focus: [560, 760, 480, 1200] });
  }
  // B: lantern off the hook, out; Mama after her, stops; Elena small at the edge
  const s0 = t - x.f0, got = t >= c.hook7, go = rp(t, c.hook7 + .1, c.door7 + .15), gone = rp(t, c.door7 + .1, x.t1 + .1), bang = rp(t, c.door7 - .22, c.door7), hookP = V.P(ES.HOOK[0], ES.HOOK[1] - .2, .16), g0 = V.man(4.1, .7, "gran"), g1 = V.man(4.25, -1.9, "gran"), g2 = V.man(4.75, -5.5, "gran"), G0 = { x: lerp(g0.x, g1.x, go), y: lerp(g0.y, g1.y, go) + .8 * g1.k * rp(go, .45, 1) - 8 * Math.abs(Math.sin(go * 9)), k: lerp(g0.k, g1.k, go) }, G = { x: lerp(G0.x, g2.x, gone), y: lerp(G0.y, g2.y + 1.9 * g2.k, gone) - 5 * Math.abs(Math.sin(gone * 12)), k: lerp(G0.k, g2.k, gone) }, dw = rp(t, c.hook7 + .02, c.hook7 + .3);
  const lx = got ? null : [hookP[0], hookP[1] - 30]; let s = ES.room(t, V, { door: lerp(.84, 1, bang), cradle: false, chair: "stand", lantern: got ? "none" : "hook" }) + ES.lightOn(V, { cold: 1, dark: 0 });
  const gr = person({ who: "gran", ...G, t, yaw: go > .1 ? lerp(120, 170, go) : 100, pose: go > .02 ? "walk" : "stand", step: s0 * 1.9, lean: 6, expr: "grim", hands: { R: { at: lx ?? [lerp(hookP[0], G.x + .72 * G.k, dw), lerp(hookP[1] - 30, G.y + .9 * G.k, dw)], z: .6, pose: "grip", aim: [.4, .4, .1] } } }), lp = [lerp(hookP[0], G.x + .74 * G.k, dw), lerp(hookP[1], G.y + 1.12 * G.k, dw)];
  const lan = got ? ES.lantern(lp[0], lp[1], G.k * 1.15, t, 1, 12 * Math.sin(t * 9)) : "";
  s += gr.svg + lan + (go > .4 ? ES.lightOn(V, { warm: [], dark: 0 }) + glow(lp[0], lp[1] + 40, 3.4 * G.k, LIT().key, .5) : "");
  const wk = rp(t, c.hook7 + .25, c.door7 + .5), m0 = V.man(2.75, 1.7, "mama"), m1 = V.man(2.95, 1.1, "mama"), P = { x: lerp(m0.x, m1.x, wk), y: lerp(m0.y, m1.y, wk), k: lerp(m0.k, m1.k, wk) };
  s += holds({ ...P, t, pose: wk > .02 && wk < .97 ? "walk" : "stand", step: wk * 1.0, side: -1, u: .5, v: 1.42, yaw: 38, headYaw: 40, expr: "alarm", look: [.7, 0], undone: .2, baby: { roll: -10, yaw: 6, expr: "sick", lids: .7, eye3: ES3({ size: 1.3, open: .9, look: [-.6, .6], lid: 1 }) } }).svg;
  const e = V.man(1.75, 1.9, "elena"); s += person({ who: "elena", ...e, x: Math.max(150, e.x), yaw: 34, expr: "caught", look: [.7, -.1], t }).svg;
  return push(s, x.fu, 1, 1.07, [600, 840]) + ES.lightOn(V, { focus: [600, 860, 520, 1250] });
};

// ================= 8  "Mama? Hold my hand."
SH[8] = (t, x) => {
  const f = x.framing, c = x.cue;
  if (f === "A") { // they walk; the wall slides by behind them
    const w = t - x.t0, X = 1.6 + w * .38, V = ES.view({ at: [X + .3, 1.32, 4.5], to: [X + .3, 1.02, 0], f: 1330 }), st = w * .595 * 2, bob = 9 * Math.abs(Math.sin(st * Math.PI)); let s = ES.room(t, V, { cradle: true, chair: "stand", lantern: "none" });
    // the long shadows of the two on the red wall
    s += `<g opacity=".34" style="mix-blend-mode:multiply"><path d="${cv([[700, 330], [830, 340], [860, 470], [930, 640], [980, 1230], [620, 1230], [640, 640], [660, 440]])}" fill="#1a0a24"/><path d="${cv([[380, 700], [470, 700], [500, 820], [540, 1230], [320, 1230], [350, 840]])}" fill="#1a0a24"/></g>`;
    const H = holds({ x: 655, y: 520 - bob, k: 262, t, pose: "walk", step: st / 2, side: 1, u: .52, v: 1.42 + .05 * Math.sin(t * 7), yaw: 50, headYaw: 34, pitch: 24, expr: "alarm", look: [.4, .85], undone: .3, baby: { roll: 14 + 4 * Math.sin(t * 7), yaw: -14, expr: "sick", lids: .7, eye3: ES3({ size: 1.3, open: .95, look: [-.8, .6], lid: 1 }) } });
    const up = rp(t, x.at("L12") + .5, x.at("L12") + 1.0), E = person({ who: "elena", x: 372, y: 880 - bob * .8, k: 218, t, pose: "walk", step: st / 2 + .3, yaw: 38, headYaw: 30, pitch: -20, roll: 6, expr: "caught", look: [.6, -.75], talk: x.talk("L12", t), hands: { R: { at: [590, 1150 - bob], z: .7, pose: "fist", aim: [1, .1, .1] }, L: { p: [lerp(-.2, .5, up), lerp(1.4, -.6, up)], z: 1.0, pose: "rest", to: "palm", u: up, aim: [.5, -.9, .1], palm: "up" } } });
    // the skirt pulled out to her fist
    s += H.front + `<path d="${cv([[600, 1000], [600, 1180], [560, 1196], [566, 1130]])}" fill="${M.petrol}" stroke="${INK}" stroke-width="7"/>` + H.B.svg + H.hands + E.svg;
    return push(s, x.fu, 1.0, 1.07, [520, 860]) + ES.lightOn(V, { warm: [[.12, 1.75, 2.35, 2.2, .35]], focus: [540, 860, 520, 1250] });
  }
  const V = ES.view({ at: [3.4, 1.4, 4.2], to: [3.2, 1.15, 0], f: 1500 });
  if (f === "B") { // Mama, only for his lids
    let s = back(t, V, { cradle: false, chair: "none", lantern: "none" }, .2);
    s += holds({ x: 520, y: 640 + 8 * Math.sin(t * 7), k: 520, t, side: 1, u: .44, v: 1.3, yaw: 16, pitch: 24, roll: 5, expr: "alarm", look: [.3, .9], talk: x.talk("L13", t), undone: .3, lean: -10 * rp(t, c.pull8 - .35, c.pull8 - .05), baby: { roll: 10, yaw: -4, expr: "sick", lids: .7, eye3: ES3({ size: 1.2, open: .95, look: [-.9, .8], lid: 1 }) } }).svg;
    return push(s, x.fu, 1, 1.05, [560, 900]) + shade(.45, [560, 860, 480, 1200], LIT().dark);
  }
  // C: she stands, the hand is still up
  const V2 = ES.view({ at: [3.0, 2.15, 3.4], to: [2.95, .75, .9], f: 1250 }), u = rp(t, x.f0, x.f0 + .8); let s = back(t, V2, { cradle: false, chair: "none", lantern: "none" }, .12);
  s += `<path d="${cv([[lerp(980, 1240, u), -60], [1400, -60], [1400, 1650], [lerp(900, 1180, u), 1660], [lerp(930, 1200, u), 900]], [0, 1, 2, 3])}" fill="${M.petrol}" stroke="${INK}" stroke-width="10"/>` + brush([[lerp(1040, 1300, u), 200], [lerp(1010, 1270, u), 900], [lerp(1000, 1260, u), 1640]], [10, 50, 60], M.petrolS);
  s += person({ who: "elena", x: 500, y: 740, k: 330, t, yaw: 32, pitch: -16, roll: 4, expr: "swallow", look: [.6, -.75], blink: blinkOf(t, 2), hands: { R: { at: [760, lerp(560, 620, rp(t, x.f0 + .7, x.f1))], z: 1.0, pose: "palm", aim: [.35, -.95, .1], palm: "us" } } }).svg;
  return push(s, x.fu, 1.06, 1, [540, 820]) + shade(.6, [540, 860, 420, 1150], LIT().dark);
};

// ================= 9  the second night
SH[9] = (t, x) => {
  const f = x.framing, c = x.cue;
  if (f === "A") { // window: night, a rose day, night; the flowers hang, the candle sinks
    const a = c.day9[0], b = c.day9[1], day = rp(t, a - .25, a + .1) * (1 - rp(t, b - .35, b + .05)), u = rp(t, a - .2, b), V = ES.view({ at: [1.75, 1.5, 2.5], to: [1.75, 1.45, 0], f: 1500 });
    EL.mood("night", "day", day); let s = ES.room(t, V, { day, wilt: u, cradle: false, chair: "none", lantern: "none", table: false });
    // sill: the jar and the candle in front of the glass
    const q = V.P(1.9, 1.12, .32), y = q[1] + 20; s += ES.jar(q[0] - 190, y, 330, u, t) + ES.candle(q[0] + 220, y, 300, lerp(1, .12, u), t, 1) + (u > .3 ? petalFall(t - a, q[0] - 200, y - 260, 300) : "");
    s += glow(q[0] + 220, ES.flameAt(y, 300, lerp(1, .12, u)), 460, LIT().key, .42 * (1 - .5 * day)); return push(s, x.fu, 1, 1.06, [540, 900]) + shade(.55 - .3 * day, [560, 900, 440, 1180], LIT().dark);
  }
  // B: Mama goes down on the chair, only for a second
  const V = ES.view({ at: [2.75, 1.2, 3.7], to: [2.62, .98, 0], f: 1600 }), sit = rp(t, x.f0, c.sit9 + .35), rub = rp(t, c.sit9 + .1, c.sit9 + .95) * (1 - rp(t, c.sit9 + 1.3, c.sit9 + 1.75)), nod = K(t, [[c.drop9 - 1.0, 0], [c.drop9 - .7, .35], [c.drop9 - .4, .12], [c.drop9, .3], [c.drop9 + .28, 1]]), slack = rp(t, c.drop9 + .1, c.drop9 + .5), W = V.P(2.1, 1.5, -.02);
  let s = ES.room(t, V, { wilt: 1, candleH: .12, cradle: true, chair: "stand", chairAt: [2.68, 1.2], chairTurn: 0, lantern: "none" });
  const lu = (t - x.f0) / (x.f1 - x.f0), lx = lerp(W[0] - 120, W[0] + 60, lu), ly = W[1] + 40 + 5 * Math.sin(t * 5); s += glow(lx, ly, 60, "#ffcf70", .9) + oval(lx, ly, 6, 7, "#fff0c0");
  const P = { x: 600, y: lerp(560, 650, sit) + 38 * nod, k: 320 };
  const H = holds({ ...P, t, pose: "sit", side: 1, u: .46, v: 1.46 - .12 * nod, tilt: 40, yaw: 10, headYaw: lerp(14, 22, nod), pitch: lerp(12, 34, nod), roll: lerp(2, 12, nod), expr: nod > .8 ? "asleep" : "weary", look: [.3, .8], blink: nod > .6 ? 1 : clamp(nod * 1.6), talk: x.talk("L14", t), undone: .5, hands: { L: rub > .02 || slack > .02 ? { p: [lerp(lerp(-.1, -.16, rub), -.86, slack), lerp(lerp(2.3, .12, rub), 2.95, slack)], z: lerp(1.0, .3, slack), pose: "rest", aim: [lerp(lerp(.7, .5, rub), -.05, slack), lerp(lerp(.2, -.8, rub), 1, slack), .1] } : { p: [-.1, 2.3], z: 1.0, pose: "rest", aim: [.7, .2, .1] } }, baby: { roll: 18, yaw: -10, expr: "sick", lids: .7, eye3: ES3({ size: 1.3, open: 1, look: [-.5, .3], lid: 1 }) } });
  s += H.svg; return push(s, x.fu, 1, 1.1, [560, 860]) + ES.lightOn(V, { warm: [[.12, 1.65, 2.35, 1.4, .3]], focus: [550, 860, 460, 1150] });
};
const petalFall = (u, x, y, k) => { let s = ""; for (let i = 0; i < 7; i++) { const v = clamp((u - i * .09) / .9); if (v <= 0) continue; const px = x + (hash(i * 3.1) - .5) * k * 1.3 + 20 * Math.sin(v * 7 + i), py = y - 90 + (hash(i * 1.3) * 60) + v * v * 400; s += `<ellipse cx="${R1(px)}" cy="${R1(py)}" rx="17" ry="9" transform="rotate(${R1(v * 200 + i * 40)} ${R1(px)} ${R1(py)})" fill="${mix(R.flow, R.wilt, .5)}" stroke="${INK}" stroke-width="3"/>`; } return s; };

export const draw = (n, t, x) => SH[n](t, x);
export { cradleNear };
void EY; void holds; void head; void armIn; void mv; void wash; void clamp; void ss; void mix; void spring; void glow; void oval; void cv; void R; void INK; void shp; void hash; void R1;
