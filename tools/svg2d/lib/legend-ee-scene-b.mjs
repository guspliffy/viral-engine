// "The Evil Eye", shots 10-23. Opus 5.6, 30 Dec 2026. draw(shot, t, x) as in scene a. Plan = SHOT-SPEC.md.
import { EL, ES, EY, person, holds, baby, head, rp, push, blinkOf, dust, back, armIn, mv, wash } from "./legend-ee-stage.mjs";
import { ES3, swallow } from "./legend-ee-scene-a.mjs";
const { M, R, INK, K, lerp, clamp, ss, mix, cam, hit, shake, spring, glow, shade, oval, brush, cv, LIT, R1 } = EL;
export const HAS = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];
const SH = {}, NIGHT = { wilt: 1, candleH: .12, lantern: "none" }, N = { who: "elena", hair: "night" }, dk = () => LIT().dark;
const E3 = (o) => ES3({ size: 1.1, open: 1, lid: 1, ...o });
// Mama asleep on the chair with him over her slack arm (10, 11, 13, 14): one build, one place
const asleep = (t, o = {}) => holds({ x: 640, y: 560, k: 320, t, pose: "sit", side: 1, u: .46, v: 1.36, tilt: 40, yaw: 10, headYaw: 22, pitch: 34, roll: 12 + .8 * Math.sin(t * 1.1), expr: "asleep", blink: 1, undone: .55, hands: { L: { p: [-.86, 2.95], z: .3, pose: "rest", aim: [-.05, 1, .1] } }, ...o, baby: { roll: 18, yaw: -10, expr: "sick", lids: .72, eye3: E3({ size: 1.3, look: [-.8, .1] }), ...(o.baby ?? {}) } });
const CHV = { at: [2.75, 1.2, 3.7], to: [2.62, .98, 0], f: 1600 }, CHR = { ...NIGHT, cradle: true, chair: "stand", chairAt: [2.68, 1.2], chairTurn: 0 };
// needles move on the words
const speak = (t, x, id) => { const v = x.talk(id, t); return { speak: v > 0 ? 1 : 0, talk: v }; };

SH[10] = (t, x) => {
  const f = x.framing, c = x.cue;
  if (f === "B") { // it turns to her, and blinks sideways
    const V = ES.view(CHV), a = rp(t, x.f0 + .02, x.f0 + .3), b0 = c.blink10[0], b1 = c.blink10[1], bl = clamp(rp(t, b0 + .12, b0 + .24) * (1 - rp(t, b0 + .34, b0 + .5)) + rp(t, b1 + .02, b1 + .12) * (1 - rp(t, b1 + .2, b1 + .34)));
    let s = back(t, V, { ...CHR, chair: "none", cradle: false }, .45) + person({ who: "mama", x: 700, y: 60, k: 800, t, yaw: 10, headYaw: 20, pitch: 30, roll: 10, expr: "asleep", blink: 1, undone: .55 }).front;
    s += baby({ x: 520, y: 1140, k: 980, ang: 118, len: 2, t, yaw: -12, pitch: 0, roll: 16, expr: "sick", lids: .72, armL: false, armR: false, eye3: E3({ size: 1.16, look: [lerp(.7, -.85, a), lerp(-.4, .15, a)], blink: bl }) }).svg;
    return push(s, x.fu, 1.0, 1.12, [500, 960]) + shade(.6, [500, 900, 420, 1130], dk());
  }
  const V = ES.view({ at: [1.9, 1.1, 2.0], to: [.0, .92, .72], f: 1350 }); // the bedroom door
  if (f === "A") { let s = ES.room(t, V, { ...NIGHT, cradle: false, chair: "none" }); const e = V.man(.22, .8, "elena");
    s += person({ ...N, ...e, k: e.k * 1.0, yaw: 26, expr: "caught", look: [.7, 0], t, hands: { L: { p: [-.62, .7], z: .5, pose: "hold", aim: [-.1, -1, .1] }, R: { free: true } } }).svg;
    s += asleep(t, { x: 930, y: 760, k: 420 }).svg; return push(s, x.fu, 1, 1.05, [480, 900]) + ES.lightOn(V, { warm: [[.12, 1.6, 2.35, 1.0, .3]], focus: [440, 960, 440, 1150] }); }
  const V3 = ES.view({ at: [1.9, 1.15, 1.9], to: [0, 1.12, .85], f: 1500 }), h = rp(t, c.hold10 - .1, c.hold10 + .3); let s = back(t, V3, { ...NIGHT, cradle: false, chair: "none" }, .2);
  s += person({ ...N, x: 560 - 20 * h, y: 760, k: 520, t, yaw: 22, pitch: 2, roll: -3, lean: -4 * h, expr: "terror", look: [.65, .1], hands: { L: { at: [lerp(330, 214, h), lerp(1400, 940, h)], z: .8, pose: "hold", aim: [-.1, -1, .1] }, R: { free: true } } }).svg;
  return push(s, x.fu, 1, 1.08, [560, 800]) + shade(.6, [560, 840, 430, 1130], dk());
};

SH[11] = (t, x) => {
  const f = x.framing, c = x.cue;
  if (f === "A") { const V = ES.view(CHV), st = (t - x.t0) * 1.4, u = x.fu; let s = ES.room(t, V, CHR); s += asleep(t).svg;
    s += person({ ...N, x: lerp(150, 235, u), y: 905 - 12 * Math.abs(Math.sin(st * 3.14)), k: 268, t, pose: "walk", step: st / 2, stride: .5, yaw: 44, pitch: -6, expr: "awe", look: [.7, -.2], hands: { R: { p: [.8, .62], z: .9, pose: "point", aim: [1, -.1, .1] }, L: { p: [-.4, 1.3], z: .6, pose: "rest", aim: [.2, 1, 0] } } }).svg;
    return push(s, x.fu, 1, 1.05, [480, 860]) + ES.lightOn(V, { focus: [480, 860, 460, 1150] }); }
  return eyeBig(t, x, "L17", { who: "elena", u: 1 }, rp(t, x.f0 + .4, x.f1 - .5));
};
// the eye fills the picture; in its iris a small person
function eyeBig(t, x, id, mir, fin, o = {}) {
  const B = baby({ x: 610, y: 1330, k: 2150, ang: 96, len: 2, t, yaw: 0, roll: 0, expr: "sick", lids: .74, armL: false, armR: false, eye3: E3({ size: 1.1, look: [K(t, [[x.f0, -.3], [x.f0 + 1.2, -.12], [x.f1, -.3]]), .05 + .04 * Math.sin(t * 1.3)], ...speak(t, x, id), mirror: mir.u, inside: inIris(t, mir), ...o }) });
  let s = `<rect x="-400" y="-400" width="1880" height="2720" fill="${dk()}"/>` + B.svg;
  if (fin !== null) { const a = armIn({ who: "elenaN", from: [lerp(-560, -330, fin), 1840], to: [lerp(-330, -60, fin), lerp(1480, 1370, fin) + 4 * Math.sin(t * 6)], k: 900, pose: "point", ang: -24, side: 1, t }); s += a.svg; }
  return push(s, x.fu, 1.0, 1.1, [540, 960]) + shade(.55, [560, 940, 460, 1130], dk());
}
function inIris(t, q) { // units: circle r 100
  if (q.who === "elena") return `<rect x="-120" y="-120" width="240" height="240" fill="#3a2f66"/>` + head({ who: "elena", hair: "night", x: 0, y: 6, k: 150, yaw: 4, pitch: 4, expr: "awe", look: [0, .1], t, blink: blinkOf(t, 4) }).front;
  const z = q.z ?? 1; return `<rect x="-120" y="-120" width="240" height="240" fill="#ffdf8e"/>` + `<circle r="96" fill="#fff6d2"/>` + (() => { const h = head({ who: "mama", x: 0, y: 8, k: 158 * z, yaw: 0, pitch: 6, expr: "mirrorMama", fresh: 1, undone: 0, look: [0, .16], t }); return h.back + h.front; })() + `<circle r="104" fill="#ffb028" opacity=".05"/>`;
}

SH[12] = (t, x) => {
  const f = x.framing, c = x.cue, V = ES.view({ at: [2.9, 1.3, 3.0], to: [1.6, 1.12, 0], f: 1500 });
  if (f === "A") { // Elena, his eye with the golden Mama in it, the real one asleep behind
    const m = rp(t, c.mirror12 - .05, c.mirror12 + .5); let s = back(t, V, { ...NIGHT, cradle: false, chair: "none" }, .2);
    s += person({ who: "mama", x: 700, y: 450, k: 520, t, yaw: -6, headYaw: -12, pitch: 32, roll: -8, expr: "asleep", blink: 1, undone: .55 }).front;
    const E = person({ ...N, x: 180, y: 780, k: 600, t, yaw: 60, pitch: 4, roll: 2, expr: "awe", look: [.8, .35], blink: blinkOf(t, 2) }); s += E.front;
    s += baby({ x: 760, y: 1450, k: 1060, ang: 96, len: 2, t, yaw: -6, roll: 6, expr: "sick", lids: .72, armL: false, armR: false, eye3: E3({ size: 1.36, look: [-.12, .02], ...speak(t, x, "L18"), mirror: m, inside: inIris(t, { who: "mama" }), veins: 1 }) }).svg;
    const a = armIn({ who: "elenaN", from: [-60, 1900], to: [150, 1420 + 5 * Math.sin(t * 5)], k: 620, pose: "point", ang: -28, side: 1, t }); s += a.svg + glow(740, 1230, 620, "#ffc04a", .13 * m);
    return push(s, x.fu, 1, 1.09, [660, 1130]) + shade(.5, [560, 1000, 520, 1200], dk());
  }
  if (f === "B") { // the real one: grey, asleep
    const u = rp(t, c.turn12 - .1, c.turn12 + .35); let s = back(t, V, { ...NIGHT, cradle: false, chair: "none" }, .3);
    s += person({ who: "mama", x: 640, y: 610, k: 620, t, yaw: -4, headYaw: -10, pitch: 26, roll: -10 + .6 * Math.sin(t * 1.2), expr: "asleep", blink: 1, undone: .55 }).svg;
    s += baby({ x: 960, y: 1500, k: 640, ang: 100, len: 2, t, yaw: -16, roll: 10, expr: "sick", lids: .72, armL: false, armR: false, eye3: E3({ size: 1.2, look: [-.95, .1], ...speak(t, x, "L18") }) }).svg;
    s += person({ ...N, x: 230, y: 1330, k: 520, t, yaw: 46, pitch: lerp(4, -26, u), roll: 4, expr: "dream", look: [.6, lerp(.2, -.85, u)] }).svg;
    return push(s, x.fu, 1, 1.05, [540, 900]) + shade(.55, [560, 860, 460, 1150], dk());
  }
  // C: the finger over his skin goes back
  const bk = rp(t, c.back12, c.back12 + .85), tr = 5 * Math.sin(t * 13) * (1 - bk); let s = `<rect x="-400" y="-400" width="1880" height="2720" fill="${dk()}"/>`;
  s += person({ who: "mama", x: 760, y: -230, k: 900, t, yaw: 0, pitch: 28, expr: "asleep", blink: 1, undone: .55 }).front;
  s += baby({ x: 660, y: 1240, k: 1240, ang: 94, len: 2, t, yaw: -8, roll: 4, expr: "sick", lids: .74, armL: false, armR: false, eye3: E3({ size: 1.1, look: [lerp(-.8, -.95, bk), .2], ...speak(t, x, "L18") }) }).svg;
  const a = armIn({ who: "elenaN", from: [lerp(-420, -760, bk), 1660], to: [lerp(-60, -400, bk), lerp(1230, 1420, bk) + tr], k: 900, pose: "point", pose2: "fist", u: rp(t, c.back12 + .3, c.back12 + .7), ang: -20, side: 1, t }); s += a.svg;
  return push(s, x.fu, 1, 1.05, [560, 980]) + shade(.55, [600, 960, 460, 1150], dk());
};

SH[13] = (t, x) => {
  const f = x.framing, words = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => x.word("L19", i)).filter((v) => v !== null), n = words.length || 1, sunk = words.reduce((a, w) => a + rp(t, w, w + .3), 0) / n, low = lerp(.72, .92, sunk), wide = lerp(1, 1.12, sunk);
  const w0 = words.findLast((w) => t >= w) ?? 0, gu = clamp((t - w0) / .5), gulp = w0 && gu < 1 ? [gu, 1] : [0, 0];
  const V = ES.view({ at: [2.75, 1.0, 3.0], to: [2.62, .9, 0], f: 1500 });
  if (f === "A") { // at his ear, her eyes on Mama
    let s = back(t, V, { ...NIGHT, chair: "none", cradle: true }, .25);
    const H = asleep(t, { x: 640, y: 420, k: 520, u: .16, v: 1.42, hands: { L: { p: [-.95, 2.7], z: .3, pose: "rest", aim: [0, 1, .1] } }, baby: { size: .86, roll: 12, yaw: -10, expr: "sick", lids: low, armL: [-.62, 1.1], fist: sunk > .55 ? 0 : 1, eye3: E3({ size: 1.2, open: wide, look: [-.85, .35], gulp }) } }); s += H.svg;
    s += person({ ...N, x: 330, y: 1190, k: 470, t, yaw: 58, pitch: -6, roll: 6 + 1.2 * Math.sin(t * 1.8), expr: "sing", look: [.55, -.95], talk: x.talk("L19", t), blink: blinkOf(t, 6) }).svg;
    return push(s, x.fu, 1, 1.07, [540, 1000]) + shade(.55, [520, 980, 460, 1130], dk());
  }
  let s = back(t, V, { ...NIGHT, chair: "none", cradle: false }, .45) + person({ who: "mama", x: 660, y: -60, k: 860, t, yaw: 6, pitch: 30, roll: 8, expr: "asleep", blink: 1, undone: .55 }).front;
  const op = sunk > .55 ? 0 : 1; s += baby({ x: 610, y: 1080, k: 1000, ang: 104, len: 2, t, yaw: -8, roll: 8, expr: "sick", lids: low, armL: [-.5, 1.0], armR: false, fist: op, eye3: E3({ size: 1.14, open: wide, look: [-.7, .45], gulp }) }).svg;
  s += person({ ...N, x: -80, y: 1190, k: 760, t, yaw: 74, pitch: -4, roll: 6, expr: "sing", look: [.5, -.9], talk: x.talk("L19", t) }).front;
  return push(s, x.fu, 1, 1.09, [600, 960]) + shade(.6, [560, 940, 430, 1130], dk());
};

// 14 / 15A: her head under the hanging hand; he lies above her
function handOnHair(t, o = {}) {
  const V = ES.view({ at: [2.75, .95, 3.0], to: [2.62, .9, 0], f: 1500 }); let s = back(t, V, { ...NIGHT, chair: "none", cradle: true }, .25);
  s += person({ who: "mama", x: 720, y: 250, k: 560, t, yaw: 6, headYaw: 12, pitch: 32, roll: 10 + .6 * Math.sin(t * 1.1), expr: "asleep", blink: 1, undone: .55, hands: { L: { free: true }, R: { p: [.2, 2.4], z: .9, pose: "hold", aim: [-1, .1, .1] } } }).front;
  const B = baby({ x: 790, y: 870, k: 470, ang: 112, len: 2.1, t, yaw: -16, roll: 6, expr: "sick", lids: .93, armL: [-.66, 1.05], ...o.b, eye3: E3({ size: 1.24, open: 1.12, look: [-.75, .8], ...(o.e3 ?? {}) }) }); s += B.svg;
  s += armIn({ who: "mama", from: [1330, 1290], to: [905, 1500], k: 560, pose: "hold", ang: 172, side: -1, t }).svg;
  const E = person({ ...N, x: 370, y: 1080, k: 540, t, yaw: 16, pitch: 4, roll: 14 + 1.5 * Math.sin(t * 1.4), expr: "bliss", ...o.e }); s += E.front + (o.arm?.(B) ?? "") + E.hands;
  const wr = [300 + 6 * Math.sin(t * 1.4), 690]; s += armIn({ who: "mama", from: [560, 250], to: wr, k: 560, pose: "cover", ang: 104, side: 1, t, bend: .1 }).svg;
  return s;
}
SH[14] = (t, x) => {
  const f = x.framing;
  if (f === "A") { const V = ES.view(CHV); let s = ES.room(t, V, CHR);
    const H = asleep(t, { x: 640, y: 540, k: 330, hands: { L: { p: [-.25, 1.7], z: -.8, pose: "hold", over: false } }, baby: { lids: .92, eye3: E3({ size: 1.3, open: 1.1, look: [-.85, .6] }) } });
    const lay = rp(t, x.t0 - .1, x.t0 + .85), hd = [lerp(236, 318, lay), lerp(1130, 838, lay) + 4 * Math.sin(t * 1.4)];
    const E = person({ ...N, x: 292, y: 1040, k: 290, t, pose: "kneel", low: .6, yaw: 26, pitch: 4, roll: 13 + 1.4 * Math.sin(t * 1.4), expr: "bliss", hands: { L: { at: [hd[0] - 44, hd[1] - 6], z: .6, pole: [-1.3, -.2, -.2], pose: "grip", aim: [.5, -1, .1] }, R: { p: [.62, 1.0], z: .8, pose: "rest", aim: [.8, .2, .1] } } });
    s += H.front + H.B.svg + E.front + H.hands + armIn({ who: "mama", from: [486, 800], to: hd, k: 330, bend: -.12, pose: "cover", ang: 112, side: 1, t }).svg + E.hands; return push(s, x.fu, 1, 1.1, [430, 1000]) + ES.lightOn(V, { warm: [[.12, 1.6, 2.35, 1.2, .25]], focus: [450, 980, 420, 1100] }); }
  const lo = rp(t, x.f0 + .5, x.f0 + 1.5); return push(handOnHair(t, { e3: { look: [lerp(.3, -.8, lo), lerp(-.7, .85, lo)] } }), x.fu, 1, 1.12, [520, 1000]) + shade(.6, [520, 960, 430, 1130], dk());
};

SH[15] = (t, x) => {
  const f = x.framing, c = x.cue;
  if (f === "A") { const pl = Math.sin(clamp((t - c.tug15) / .5) * Math.PI * 2) ** 2, op = rp(t, c.tug15 + .15, c.tug15 + .4);
    const s = handOnHair(t, { b: { armL: false, lids: [1, .82] }, e: { expr: op > .5 ? "awe" : "bliss", look: [.5, .5], yaw: lerp(16, 26, op), hands: { R: { p: [.8, .92], z: 1.1, pose: "rest", aim: [.8, -.3, .1], pole: [-.2, 1, .2] }, L: { free: true } } }, arm: () => "" }) + (() => { const p = [664 + 26 * pl, 1420 - 26 * pl]; return armSmall([820, 1190], p, 470); })();
    return cam(s, [600, 1230], 1.5) + shade(.6, [540, 900, 420, 1100], dk()); }
  if (f === "B") { // one slit finds her, and he smiles
    const V = ES.view({ at: [2.75, 1.0, 3.0], to: [2.62, .9, 0], f: 1500 }), sm1 = rp(t, x.f0 + .2, c.smile15 + .25), z = rp(t, x.f0, x.f1); let s = back(t, V, { ...NIGHT, chair: "none", cradle: false }, .45) + person({ who: "mama", x: 700, y: -80, k: 860, t, yaw: 6, pitch: 30, roll: 8, expr: "asleep", blink: 1, undone: .55 }).front;
    const B = baby({ x: 590, y: 1060, k: 1000, ang: 104, len: 2, t, yaw: -10, roll: 10 + 2 * sm1, expr: sm1 > .02 ? "milk" : "sick", X: undefined, teeth: 1, lids: [1, lerp(.86, .74, sm1)], look: [-.7, .55], armL: false, armR: false, eye3: E3({ size: 1.08, open: 1.1, look: [K(t, [[x.f0 + .5, .6], [x.f0 + 1.1, -.6]]), .5], dim: .5, lid: .7 }) }); s += B.svg;
    // her sleeve, his fist in it
    const g = armIn({ who: "elenaN", from: [-260, 1880], to: [560, 1840], k: 800, pose: "rest", ang: -4, side: 1, t }); s += g.sleeve + armSmall([860, 1560], [330 + 8 * Math.sin(t * 4), 1770], 900);
    const m = B.at.mouth; s += glow(m[0] - 20, m[1] - 30, 560, "#ffc772", .55 * sm1); return push(s, z, 1.0, 1.12, [560, 1130]) + shade(.6, [560, 1080, 430, 1080], dk()); }
  const g0 = rp(t, x.f0 + .2, x.f0 + .8), V = ES.view({ at: [2.3, 1.0, 2.6], to: [1.4, 1.0, 0], f: 1500 }); let s = back(t, V, { ...NIGHT, chair: "none", cradle: true }, .3);
  s += person({ ...N, x: 520, y: 830 - 20 * g0, k: 680, t, yaw: 20, pitch: lerp(10, 2, g0), roll: lerp(8, 0, g0), expr: g0 < .35 ? "awe" : "confess", look: [.55, .5], blink: hit(t, x.f0 + 1.35, .2), tear: clamp(g0 * 1.2 + x.fu * .3) }).svg;
  s += baby({ x: 1010, y: 1480, k: 620, ang: 110, len: 2, t, yaw: -30, roll: 12, expr: "milk", teeth: 1, lids: [1, .78], look: [-.8, -.4], armL: [-.78, .92], armR: false, eye3: E3({ size: 1.1, open: 1.1, look: [-.9, -.3] }) }).svg + glow(960, 1560, 380, "#ffc772", .35);
  return push(s, x.fu, 1, 1.1, [520, 860]) + shade(.55, [560, 900, 440, 1130], dk());
};
// his small arm: soft white sleeve and a fist that holds on
function armSmall(a, b, k) { const c = { f: M.gown, d: M.gownS, l: M.gownL }, sk = { f: M.skBa, d: M.skBaS, l: M.skBaL }, an = Math.atan2(b[1] - a[1], b[0] - a[0]), T = (p, q) => [b[0] + (p * Math.cos(an) - q * Math.sin(an)) * k, b[1] + (p * Math.sin(an) + q * Math.cos(an)) * k], w = Math.max(5, .014 * k), ink = (d, f) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`, m = [(a[0] + b[0]) / 2 + 20, (a[1] + b[1]) / 2 - 10];
  return ink(cv([[-.1, -.1], [.02, -.14], [.13, -.09], [.16, .03], [.08, .12], [-.08, .11]].map(([p, q]) => T(p, q))), sk.f) + [-.045, .02, .075].map((v) => brush([T(.05, v), T(.15, v * .9)], [w * .7, w * .8], mix(sk.d, INK, .35))).join("") + EL.tube([a, m, T(-.1, 0)], [.34 * k, .32 * k, .22 * k], c.f, { w, cap: false, cap0: true, inner: brush([[a[0], a[1] + .09 * k], [m[0], m[1] + .1 * k], T(-.1, .06)], [.05 * k, .11 * k, .06 * k], c.d, .8) }) + ink(cv([T(-.14, -.13), T(-.06, -.14), T(-.03, 0), T(-.06, .14), T(-.14, .13), T(-.11, 0)], [0, 1, 3, 4]), M.lace); }

// ---------- 16-18: red
SH[16] = (t, x) => {
  const f = x.framing, c = x.cue, sh = 1;
  if (f === "A") { const w = Math.sin((t - x.t0) * 21), V = ES.view({ at: [2.6, 1.0, 3.2], to: [1.9, .95, 0], f: 1450 }); let s = back(t, V, { ...NIGHT, chair: "none", cradle: true }, .2);
    s += person({ who: "mama", x: 760, y: 230, k: 560, t, yaw: 6, headYaw: 12, pitch: 32, roll: 10, expr: "asleep", blink: 1, undone: .6 }).svg;
    const E = person({ ...N, x: 330 + 9 * w, y: 730, k: 470, t, yaw: 34, pitch: 10, roll: 3 * w, lean: 4, expr: "shout", look: [.7, .5], talk: x.talk("L22", t), hands: { L: { at: [560 + 24 * w, 1300], z: 1.3, pose: "fist", aim: [.9, -.1, .1] }, R: { at: [860 + 24 * w, 1290], z: 1.2, pose: "fist", aim: [.8, .3, .1] } } }); s += E.front;
    const B = baby({ x: 740 + 22 * w, y: 1000 + 6 * w, k: 470, ang: 104, len: 2.1, t, yaw: -14, roll: 8 - 7 * w, expr: "sick", lids: [1, .86], armL: false, armR: false, eye3: E3({ size: 1.24, open: 1.12, look: [.9 * Math.sin(t * 13), -.5 * Math.cos(t * 9)] }) });
    s += B.svg + E.hands; return push(s, x.fu, 1, 1.05, [540, 900]) + shade(.5, [540, 900, 470, 1180], dk()); }
  if (f === "B") { const wk = rp(t, c.wake16 - .05, c.wake16 + .16), l2 = rp(t, c.wake16 + .42, c.wake16 + .58), w = Math.sin((t - x.t0) * 21) * (1 - l2), V = ES.view(CHV); let s = back(t, V, { ...CHR, chair: "none" }, .2);
    s += holds({ x: 640, y: lerp(640, 560, wk), k: 440, t, side: 1, u: .3, v: 1.42, tilt: 34, yaw: 0, headYaw: lerp(10, -30, l2), pitch: lerp(30, 14, wk) - 6 * l2, roll: lerp(10, -2, wk), expr: wk > .3 ? "alarm" : "asleep", blink: wk > .3 ? 0 : 1, look: [lerp(.3, -.75, l2), lerp(.9, .55, l2)], talk: x.talk("L23", t), undone: .6, baby: { roll: 10 + 5 * w, yaw: -10, expr: "sick", lids: [1, .87], eye3: E3({ size: 1.24, open: 1.12, look: [-.9, .2] }) } }).svg;
    s += person({ ...N, x: 200 + 6 * w, y: 1130, k: 400, t, yaw: 52, pitch: -8, expr: "shout", look: [.7, .1], hands: { R: { at: [560 + 14 * w, 1370], z: 1.2, pose: "fist", aim: [1, -.1, .1] }, L: { free: true } } }).svg;
    return push(s, x.fu, 1, 1.06, [560, 800]) + shade(.5, [560, 860, 470, 1180], dk()); }
  // C: the arm sweeps, she flies back, the chair goes over
  const V = ES.view({ at: [2.6, 1.25, 4.3], to: [2.3, .92, 0], f: 1450 }), sw = spring(t, c.push16 - .06, .2, .12), fl = rp(t, c.push16 + .06, c.push16 + .62), seat = hit(t, c.push16 + .6, .3), k = shake(t, 8 * hit(t, c.push16 + .05, .3) + 5 * seat), ch = rp(t, c.chair16 - .3, c.chair16);
  let s = ES.room(t, V, { ...NIGHT, cradle: true, chair: "none" }) + ES.chair3(V, { at: [2.95, 1.0], turn: 10, fall: 88 * ch });
  const H = holds({ x: 690, y: 480, k: 270, t, side: 1, u: .5, v: 1.45, yaw: -10, headYaw: -36, pitch: 8, lean: -5 * sw, expr: "alarm", look: [-.8, .5], talk: x.talk("L23", t), undone: .6, hands: { L: { p: [lerp(-.1, -1.35, sw), lerp(1.9, 1.35, sw)], z: 1.0, pose: "palm", aim: [-1, .1, .2], palm: "down" } }, baby: { roll: 14, yaw: -6, expr: "sick", lids: [1, .87], eye3: E3({ size: 1.3, open: 1.12, look: [-.9, .5] }) } });
  const E = person({ ...N, x: lerp(400, 232, fl), y: lerp(850, 1080, rp(fl, .05, .5)) , k: 236, t, pose: fl > .5 ? "kneel" : "stand", low: .6, yaw: 30, lean: -20 * Math.sin(fl * Math.PI) - 8 * fl, roll: -6, expr: "terror", look: [.7, -.4], hands: { L: { p: [lerp(-.8, -.74, fl), lerp(.3, 1.98, fl)], z: .4, pose: "rest", aim: [-.4, lerp(-.8, 1, fl), .1] }, R: { p: [lerp(.9, .8, fl), lerp(.2, 1.5, fl)], z: .8, pose: "palm", aim: [.7, lerp(-.8, .2, fl), .1] } } });
  s += H.svg + E.svg; void sh; return cam(s, [540, 940], 1.02 + .04 * x.fu, k[0], k[1]) + ES.lightOn(V, { focus: [520, 860, 500, 1200] });
};

SH[17] = (t, x) => {
  const f = x.framing, c = x.cue;
  if (f === "A") { // from the floor, up at Mama
    const V = ES.view({ at: [1.9, 1.75, 3.4], to: [1.7, .55, .6], f: 1350 }), up = rp(t, x.t0 + .2, x.at("L24") - .02); let s = back(t, V, { ...NIGHT, chair: "fallen", cradle: true }, .1);
    s += person({ ...N, x: 520, y: lerp(820, 780, up), k: 430, t, pose: "sit", yaw: 24, pitch: lerp(6, -14, up), roll: lerp(-5, 1, up), lean: lerp(-7, 2, up), expr: t < x.at("L24") - .1 ? "swallow" : "shout", look: [.55, lerp(.3, -.8, up)], talk: x.talk("L24", t), tear: .8, hands: { L: { p: [-.62, 1.92], z: .4, pose: "rest", aim: [-.4, 1, .1] }, R: { p: [lerp(.3, .16, rp(t, x.at("L24") - .1, x.at("L24") + .3)), lerp(1.72, 1.02, rp(t, x.at("L24") - .1, x.at("L24") + .3))], z: 1.0, pose: "rest", to: "chest", u: rp(t, x.at("L24") - .1, x.at("L24") + .3), aim: [-.8, -.3, .1] } } }).svg;
    s += `<path d="${cv([[930, -80], [1300, -80], [1300, 2000], [860, 2000], [900, 900]], [0, 1, 2, 3])}" fill="${M.petrolS}" stroke="${INK}" stroke-width="12"/>`;
    return push(s, x.fu, 1, 1.14, [520, 820]) + shade(.55, [520, 860, 460, 1180], dk()); }
  // B, C: Mama's three looks; Grandma behind her in the door
  const V = ES.view({ at: [2.2, 1.45, 4.0], to: [3.4, 1.2, 0], f: 1400 }), a = x.t0 + 3.05, l1 = K(t, [[a, -.75], [a + .5, -.75], [a + .72, .55], [a + 1.12, .55], [a + 1.34, -.7], [99, -.7]]), y1 = K(t, [[a, .55], [a + .5, .55], [a + .72, .85], [a + 1.12, .85], [a + 1.34, .5]]), gIn = rp(t, x.f0 - .1, x.f0 + .35);
  let s = ES.room(t, V, { ...NIGHT, door: 1, chair: "none", cradle: false }) + ES.lightOn(V, { cold: .5, dark: 0 }); const gp = V.man(3.6, .3, "gran");
  if (f === "B") { const G = person({ who: "gran", ...gp, x: gp.x + 200, k: gp.k, t, yaw: -30, lean: -4, expr: "alarm", look: [-.6, .1], y: gp.y + 5 * Math.sin(t * 9), hands: { R: { p: [.62, .5], z: .4, pose: "hold", aim: [.1, -1, .1] }, L: { p: [-.66, 1.6], z: .6, pose: "grip", aim: [0, 1, .1] } } }); s += G.svg + ES.lantern(gp.x + 200 - .66 * gp.k, gp.y + 1.85 * gp.k, gp.k * 1.0, t, 1, 10 * Math.sin(t * 7)) + glow(gp.x + 160, gp.y + 2 * gp.k, 260, LIT().key, .4); void gIn; }
  const k = f === "C" ? 560 : 430, z = f === "C" ? { x: 560, y: 720 } : { x: 420, y: 640 };
  s += holds({ ...z, k, t, side: 1, u: .56, v: 1.4, yaw: f === "C" ? -8 : 10, headYaw: 22 * l1, pitch: 8 + 10 * (y1 - .5), expr: "alarm", look: [l1, y1], talk: 0, undone: .6, baby: { roll: 12, yaw: -6, expr: "sick", lids: [1, .9], eye3: E3({ size: 1.24, open: 1.12, look: [-.9, .3] }) } }).svg;
  return push(s, x.fu, 1, f === "C" ? 1.1 : 1.04, [f === "C" ? 560 : 480, 760]) + shade(.5, [540, 820, 480, 1180], dk());
};

SH[18] = (t, x) => {
  const f = x.framing, c = x.cue;
  if (f === "A") { // on her knees, by the wrist
    const kn = rp(t, x.t0 - .1, c.knees18 + .15), pl = rp(t, c.knees18 + .1, x.at("L25") + .7), V = ES.view({ at: [2.2, 1.0, 3.6], to: [1.9, .75, 0], f: 1400 }); let s = back(t, V, { ...NIGHT, chair: "fallen", cradle: true }, .12);
    const E = person({ ...N, x: lerp(220, 270, pl), y: lerp(840, 780, pl), k: 360, t, pose: "kneel", low: .2, yaw: 40, pitch: -4, lean: 5 * pl, expr: "confess", look: [.75, -.2], tear: 1, hands: { R: { at: [lerp(560, 640, pl), lerp(1220, 1070, pl)], z: 1.3, pose: "rest", to: "point", u: pl, aim: [1, .2, .1] }, L: { free: true } } });
    const H = holds({ x: 750, y: lerp(540, 640, kn), k: 400, t, side: 1, u: .5, v: 1.5, yaw: -24, headYaw: -34, pitch: 10, lean: -4, expr: "beg", look: [-.75, .45], talk: x.talk("L25", t), undone: .6, hands: { L: { at: [lerp(500, 560, pl), lerp(1210, 1090, pl)], z: 1.5, pose: "grip", aim: [-1, -.1, .2], pole: [-.3, 1, .2] } }, baby: { roll: 6, yaw: -14, expr: "sick", lids: [1, .92], eye3: E3({ size: 1.24, open: 1.12, look: [-.95, .2] }) } });
    s += H.front + H.B.svg + E.svg + H.hands; return push(s, x.fu, 1.0, 1.08, [560, 900]) + shade(.5, [540, 880, 470, 1180], dk()); }
  const V = ES.view({ at: [2.3, 1.0, 2.6], to: [1.4, 1.0, 0], f: 1500 }), tr = [4 * Math.sin(t * 31), 5 * Math.sin(t * 27 + 1)]; let s = back(t, V, { ...NIGHT, chair: "none", cradle: true }, .3);
  s += person({ ...N, x: 470, y: 720, k: 640, t, yaw: 24, pitch: -4, roll: -2, expr: "confess", look: [.62, -.62], talk: x.talk("L26", t), tear: 1, blink: blinkOf(t, 3) }).svg;
  s += baby({ x: 760, y: 1700, k: 760, ang: 104, len: 2, t, yaw: -12, roll: 4, expr: "sick", lids: [1, .95], armL: false, armR: false, eye3: E3({ size: 1.12, open: 1.12, look: [-.7 + .2 * Math.sin(t * 9), -.6] }) }).svg;
  const a = armIn({ who: "elenaN", from: [-160, 1760], to: [230 + tr[0], 1440 + tr[1]], k: 600, pose: "point", ang: -6, side: 1, t }), m = armIn({ who: "mama", from: [-200, 2080], to: [40 + tr[0], 1700 + tr[1]], k: 700, pose: "grip", ang: -52, side: 1, t }); s += a.svg + m.svg;
  return push(s, x.fu, 1, 1.1, [520, 900]) + shade(.55, [520, 960, 480, 1180], dk());
};

SH[19] = (t, x) => {
  const f = x.framing, c = x.cue;
  if (f === "A") { const go = rp(t, x.t0 - .1, c.touch19), lk = rp(t, c.lock19 - .02, c.lock19 + .14), sq = rp(t, c.lock19 + .12, c.gone19), k = shake(t, 9 * lk * (1 - sq));
    let s = `<rect x="-400" y="-400" width="1880" height="2720" fill="${dk()}"/>` + person({ who: "mama", x: 800, y: -210, k: 900, t, yaw: -6, pitch: 26, expr: "beg", look: [-.1, .9], undone: .6 }).front;
    const B = baby({ x: 600, y: 1240, k: 1260, ang: 94, len: 2, t, yaw: -4, roll: 3, expr: "sick", lids: [1, .95], armL: false, armR: false, eye3: E3({ size: 1.06, open: lerp(1.12, .5, sq), look: [lerp(-.9, 0, sq), lerp(.3, 0, sq)], blink: lk, squeeze: sq, a: 1 - rp(t, c.gone19 - .08, c.gone19 + .02), dead: 1 - rp(t, c.gone19 - .1, x.f1), veins: 1 - rp(t, c.lock19 + .1, c.gone19 + .06), lid: 1 - rp(t, c.gone19 - .1, x.f1 + .1) }) }); s += B.svg;
    const g = B.at.e3T([-128, 30]); s += oval(g[0] + 6, g[1] + 16, 40, 20, "#4a2430", .3 * go);
    s += armIn({ who: "elenaN", from: [lerp(-700, -520, go), 1700], to: [g[0] - 330 - 160 * (1 - go), g[1] + 112 + 60 * (1 - go)], k: 900, pose: "point", ang: -18, side: 1, t }).svg;
    return cam(s, [560, 990], lerp(1, 1.1, rp(t, x.t0, c.lock19)), k[0], k[1]) + shade(.55 * (1 - .5 * sq), [560, 960, 460, 1150], dk()) + glow(600, 980, 900, LIT().key, .35 * rp(t, c.gone19, x.f1)); }
  const CL = { roll: 6, lids: 0 };
  if (f === "B") { const V = ES.view(ES.CAM.left), o = rp(t, x.f0 - .02, x.f0 + .16), cry = rp(t, x.f0 + .2, x.f0 + .4); let s = back(t, V, { ...NIGHT, chair: "none", cradle: false }, .25) + person({ who: "mama", x: 700, y: -140, k: 900, t, yaw: -4, pitch: 20, expr: "alarm", undone: .6 }).front;
    s += baby({ x: 560, y: 1080, k: 1020, ang: 96, len: 2, kick: 1, t, yaw: 6, ...CL, roll: 5 + 3 * Math.sin(t * 9) * cry, expr: cry > .5 ? "wail" : "peep", talk: cry > .5 ? .7 + .3 * Math.sin(t * 23) : 0, look: [.1, -.2], lids: 1 - o, armL: [-.6 + .06 * Math.sin(t * 11), .9], armR: [.6, .86 + .06 * Math.sin(t * 12)] }).svg;
    return push(s, x.fu, 1.12, 1, [560, 980]) + ES.lightOn(null, { warm: [[540, 700, 0, 900, .25]], focus: [560, 940, 520, 1250] }); }
  if (f === "C") { const V = ES.view(ES.CAM.left), dn = rp(t, x.f0 - .1, x.f0 + .35); let s = back(t, V, { ...NIGHT, chair: "none", cradle: false }, .15);
    s += holds({ x: 500, y: lerp(560, 640, dn), k: 560, t, side: 1, u: .34, v: 1.1, tilt: 30, yaw: 18, headYaw: 24, pitch: lerp(20, 32, dn), roll: lerp(4, 16, dn), expr: "bliss", tear: 1, undone: .6, baby: { size: .72, roll: 14, yaw: -14, expr: "wail", talk: .5 + .4 * Math.sin(t * 22), kick: 1 } }).svg;
    return push(s, x.fu, 1, 1.05, [600, 880]) + shade(.35, [560, 900, 520, 1250], dk()); }
  if (f === "D") { // she wipes the smooth forehead, and looks at her thumb
    const V = ES.view(ES.CAM.left), wp = rp(t, c.wipe19 - .1, c.wipe19 + .15), lo = rp(t, c.wipe19 + .45, c.wipe19 + .7); let s = back(t, V, { ...NIGHT, chair: "none", cradle: false }, .15);
    const H = holds({ x: 250, y: 520, k: 440, t, side: 1, u: .52, v: 1.5, tilt: 26, yaw: 20, headYaw: 30, pitch: 22, roll: 6, expr: "tender", tear: .8, undone: .6, baby: { roll: 8, yaw: 4, expr: "peep", look: [.2, -.4], blink: blinkOf(t, 2) } }); s += H.svg; const e = H.b;
    const tip = [e.nose[0] + 20 + 60 * Math.sin((t - x.f0) * 9) * (1 - lo), e.nose[1] - 150];
    s += person({ who: "gran", x: 890, y: 560, k: 420, t, yaw: -34, pitch: lerp(18, 6, lo), roll: -4, bow: 6, expr: "grim", look: [lerp(-.7, -.5, lo), lerp(.8, .35, lo)], talk: x.talk("L27", t), hands: { L: { at: [lerp(tip[0] + 10, 650, lo), lerp(tip[1] + 10, 760, lo)], z: 1.2, pose: "point", to: "pointUp", u: lo, aim: [lerp(-.95, -.3, lo), lerp(-.1, -.95, lo), .1], palm: "us", pole: [.4, 1, .3] }, R: { free: true } } }).svg; void wp;
    return push(s, x.fu, 1.02, 1.09, [600, 760]) + shade(.4, [560, 820, 500, 1220], dk()); }
  // E: into the corners with the light
  const V = ES.view({ at: [2.7, 1.45, 4.4], to: [2.2, 1.1, 0], f: 1350 }), up = rp(t, x.f0, x.f0 + .45), pan = K(t, [[x.f0 + .4, 0], [x.f0 + 1.1, 1], [x.f0 + 1.5, 1], [x.f0 + 2.2, 0]]), lx = lerp(560, 470, pan), ly = lerp(980, 470, up); let s = ES.room(t, V, { ...NIGHT, chair: "fallen", cradle: true }) + `<rect x="-400" y="-400" width="1880" height="2720" fill="${dk()}" opacity=".42"/>` + glow(lx, ly + 60, 820, LIT().key, .5);
  s += holds({ x: 330, y: 860, k: 240, t, pose: "kneel", low: .3, side: 1, u: .5, v: 1.4, yaw: 16, headYaw: 24, pitch: 24, expr: "tender", undone: .6, baby: { roll: 10, yaw: -8, expr: "coo" } }).svg;
  s += person({ ...N, x: 140, y: 1080, k: 280, t, yaw: 40, pitch: -4, expr: "wait", look: [.6, -.4], lamp: { a: .28, to: dk() } }).svg;
  const G = person({ who: "gran", x: 780, y: 700, k: 330, t, yaw: lerp(12, -34, pan), headYaw: lerp(30, -52, pan), pitch: -4, expr: "alarm", look: [lerp(.6, -.7, pan), -.3], talk: x.talk("L27", t), hands: { L: { at: [lx - 30, ly], z: 1.0, pose: "grip", aim: [-.1, -1, .1] }, R: { free: true } } });
  s += G.svg + ES.lantern(lx - 20, ly + 10, 260, t, 1, 7 * Math.sin(t * 3)) ; return push(s, x.fu, 1, 1.05, [560, 860]) + shade(.6, [lx, ly + 200, 460, 1150], dk());
};

// 20: the hand.  Mama left with him, Elena right, her cheek waiting
SH[20] = (t, x) => {
  const f = x.framing, c = x.cue, V = ES.view({ at: [2.4, 1.3, 3.8], to: [1.9, 1.08, 0], f: 1450 });
  const lift = rp(t, x.t0 + .1, x.t0 + .6), st = rp(t, x.at("L28") + .5, c.whimper20 - .1), stop = t > c.whimper20, down = rp(t, c.whimper20 + .22, c.whimper20 + .45), ba = rp(t, c.turn20, c.turn20 + .6), lean = rp(t, x.at("L28") + .9, c.whimper20 - .2);
  const z = f === "A" ? 0 : 1; let s = back(t, V, { ...NIGHT, chair: "none", cradle: true }, .06) + ES.lightOn(V, { warm: [[1.9, 1.2, .4, 1.6, .5]], dark: 0 });
  const X = 330, hand = [lerp(lerp(470, 530, st), 480, ba), lerp(lerp(1130, 850, st), 1180, ba)];
  const E = person({ ...N, x: 866 - 14 * lean, y: 800, k: 390, t, yaw: lerp(-46, -40, lean), pitch: lerp(-12, -4, lean), roll: -10 * lean, lean: -4 * lean, expr: lean > .55 && ba < .5 ? "bliss" : "wait", look: [lerp(-.7, -.8, ba), ba > .4 ? .75 : lean > .2 ? 0 : -.4], hands: { L: { free: true }, R: { free: true } }, eye3: ba > .5 ? E3({ size: 1.12, open: 0, lump: { x: 22 * Math.sin(t * 2.6), y: 14 * Math.sin(t * 3.6), r: 40, a: rp(t, x.t1 - 1.3, x.t1 - .7) }, press: 0, seam: 0, look: [0, 0], dead: 0, veins: 0, lid: 0 }) : undefined });
  const H = holds({ x: X, y: lerp(640, 600, lift), k: 440, t, side: -1, u: .2, v: 1.52, tilt: 24, yaw: 24, headYaw: lerp(lerp(-6, 38, lift), 2, down), pitch: lerp(lerp(26, 6, lift), 26, down), roll: 2, expr: down > .5 ? "tender" : "love", look: [lerp(lerp(-.3, .75, lift), -.1, down), lerp(lerp(.8, .15, lift), .9, down)], talk: x.talk("L28", t), tear: .5, undone: .65, blink: hit(t, c.whimper20 + .24, .2), hands: { R: { at: hand, z: 1.2, pose: ba > .5 ? "cover" : "palm", aim: [lerp(.85, -.6, ba), lerp(-.5, .1, ba), .1], palm: ba > .5 ? "away" : "us" } }, baby: { size: .74, roll: -8, yaw: 10, expr: t > c.whimper20 - .1 && ba < .8 ? "sick" : "coo", talk: t > c.whimper20 - .05 && t < c.whimper20 + .6 ? .7 : 0, look: [.2, -.3], blink: blinkOf(t, 2) } });
  void stop; s += E.svg + H.svg; if (f === "B") return cam(s, [650, 850], lerp(1.35, 1.5, x.fu)) + shade(.35, [560, 860, 520, 1200], dk());
  return push(s, x.fu, 1 + .04 * z, 1.08 + .04 * z, [600, 840]) + shade(.3, [560, 860, 540, 1250], dk());
};

// ---------- 21-23: the light goes; gold stays only on them
// seen from behind she carries him at her shoulder: only his sleeping head looks back over it
const goldBack = (t, o) => { const { x, y, k, rock = 0 } = o; let s = glow(x, y + 1.4 * k, 4.6 * k, "#ffb648", .5); EL.mood("gold2"); try { s += baby({ x: x + .56 * k, y: y + .74 * k + .02 * k * Math.sin(t * 1.9), k: .72 * k, ang: 100, len: 1.8, t, yaw: 14, roll: 14, expr: "asleep", lids: 1, feet: false, armR: false }).svg; s += person({ who: "mama", undone: .8, t, x, y, k, yaw: 168, headYaw: 150, pitch: 10, roll: 6 + rock * .5, lean: rock, pose: o.pose ?? "stand", step: o.step ?? 0, hands: { L: { p: [-.15, 1.75], z: -.9, pose: "hold", over: false }, R: { p: [.3, 1.35], z: -.9, pose: "hold", over: false } } }).svg; } finally { EL.mood("blue"); } return s; };
const goldPair = (t, o) => { const H = EL.tinted ? holds : holds; let s = glow(o.x + 40, o.y + 1.4 * o.k, 4.6 * o.k, "#ffb648", .5); EL.mood("gold2"); try { s += H({ who: "mama", t, undone: .8, look: [.45, 1], expr: "tender", side: 1, u: .42, v: 1.36, pitch: 22, ...o }).svg; } finally { EL.mood("blue"); } return s; };
const BLUEV = { at: [2.6, 1.35, 4.2], to: [2.0, 1.12, 0], f: 1400 }, BR = { ...NIGHT, chair: "stand", cradle: true };
SH[21] = (t, x) => {
  const f = x.framing, c = x.cue, V = ES.view(BLUEV), rock = 4 * Math.sin(t * 1.9);
  const op = K(t, [[c.split21 + .12, 0], [c.split21 + .3, .35], [c.split21 + .75, .9], [c.split21 + 1.2, 1]]), smile = 1 - rp(t, x.f1 - .1, x.f1), lump = { x: 30 * Math.sin(t * 2.6), y: 20 * Math.sin(t * 3.6), r: 46, a: 1 - rp(t, c.split21 + .1, c.split21 + .3) };
  const press = rp(t, c.split21 - .15, c.split21 + .12) * (1 - rp(t, c.split21 + .25, c.split21 + .35)), seam = press, sp = speak(t, x, "L29"); void smile;
  if (f === "C") { // it speaks with Mama's voice; it looks down at her
    let s = `<rect x="-400" y="-400" width="1880" height="2720" fill="${dk()}"/>`; const h = person({ ...N, x: 560, y: 1390, k: 1900, t, yaw: 4, pitch: 0, expr: "adore", look: [0, -.9], eye3: E3({ size: 1.16, open: 1, look: [0, .8 + .05 * Math.sin(t)], ...sp, veins: .6, lid: .3 }) }); s += h.svg;
    return push(s, x.fu, 1, 1.07, [540, 960]) + shade(.6, [540, 960, 430, 1120], dk()); }
  let s = back(t, V, BR, .1); s += goldBack(t, { x: 810, y: 500, k: 215, rock });
  const D = f === "D", gone = D ? rp(t, x.f0 + .1, x.f0 + .6) : 0, fe = D ? rp(t, x.f0 + .7, x.f0 + 1.25) : 0, z = f === "A" ? 0 : 1;
  const px = { x: 430, y: lerp(900, 930, z), k: lerp(620, 700, z) }, H = { ...N, ...px, t, yaw: D ? 6 : lerp(26, 12, rp(t, x.t0, x.t0 + .7)), pitch: -2, roll: lerp(-7, 0, rp(t, x.t0, x.t0 + 1.2)), expr: D ? (gone > .5 ? "terror" : "hopeful") : "hopeful", look: D ? [lerp(.3, 0, gone), lerp(0, -.95, gone)] : [K(t, [[x.t0, .1], [x.t0 + .45, .8], [x.t0 + 1.5, .5]]), .05], tear: 0,
    eye3: E3({ size: 1.12, open: op, lump, press, seam, look: [K(t, [[x.f0, .2], [x.f0 + .8, 0]]), lerp(0, .85, op)], ...sp, dead: op, veins: D ? lerp(.55, .85, x.fu) : .5 * rp(t, c.split21 + .8, c.split21 + 2.4), lid: D ? .5 : .1 }) };
  const e0 = [px.x + 110, px.y - .1 * px.k]; if (D) H.hands = { R: { at: [lerp(900, e0[0] + 60, fe), lerp(1700, e0[1] - 40, fe) + 5 * Math.sin(t * 17) * fe], z: 1.3, pose: "point", to: "point", aim: [-.85, -.5, .1], palm: "away", pole: [.8, 1, .2] }, L: { free: true } };
  s += person(H).svg; return push(s, x.fu, 1, 1.06, [460, 860]) + shade(.6, [480, 880, 480, 1160], dk());
};

SH[22] = (t, x) => {
  const f = x.framing, c = x.cue, V = ES.view({ at: [2.7, 1.25, 4.0], to: [1.9, .98, 0], f: 1400 }), op = 1.02;
  if (f === "A") { // the same hand as in 8
    const st = t < c.step22[1] + .3 ? (t - x.t0) * 1.1 : (c.step22[1] + .3 - x.t0) * 1.1, away = rp(t, c.air22 - .75, c.air22 - .1), up = rp(t, x.at("L30") + .5, x.at("L30") + 1.2), cl = rp(t, c.air22 - .12, c.air22 + .12), sway = 3 * Math.sin(t * 3);
    let s = back(t, V, { ...BR, chair: "none" }, .1);
    s += goldBack(t, { x: lerp(905, 1080, away), y: 520, k: 285, pose: away > .02 && away < .98 ? "walk" : "stand", step: away * .9, rock: 2 * Math.sin(t * 1.9) });
    s += person({ ...N, x: lerp(190, 262, rp(t, x.t0, c.step22[1] + .3)), y: 790, k: 365, t, pose: st < (c.step22[1] + .3 - x.t0) * 1.1 ? "walk" : "stand", step: st, stride: .6, yaw: 40, headYaw: 34, pitch: -12, roll: 4 + sway, lean: sway, expr: "beg", tear: 0, lids: .25 + .1 * Math.sin(t * 1.7), look: [.6, -.5], talk: x.talk("L30", t), hands: { R: { p: [lerp(.5, .78, up), lerp(1.2, .5, up)], z: 1.0, pose: "palm", to: "fist", u: cl, aim: [1, -.3, .1], palm: "up" }, L: { free: true } }, eye3: E3({ size: 1.24, open: op, look: [.7, -.4], veins: .85, lid: .6 }) }).svg;
    return push(s, x.fu, 1, 1.08, [520, 860]) + shade(.55, [500, 880, 470, 1160], dk()); }
  const lo = lerp(.25, .55, x.fu); let s = back(t, V, { ...BR, chair: "none", cradle: false }, .15);
  s += goldPair(t, { x: 815 + 13 * Math.sin(t * 1.9), y: 470, k: 250, yaw: 44, headYaw: 58, pitch: 40, roll: 8 + 3 * Math.sin(t * 1.9), lean: 2.4 * Math.sin(t * 1.9), lids: .5, baby: { expr: "asleep", lids: 1 } });
  s += person({ ...N, x: 440, y: 800, k: 520, t, yaw: 16, pitch: 8, roll: lerp(3, 12, x.fu), expr: "empty", tear: 0, lids: lo, look: [.5, -.1], talk: x.talk("L30", t), hands: { L: { at: [250, 1500], z: .9, pose: "onBar", aim: [.1, 1, .1] }, R: { at: [680, 1520], z: .9, pose: "onBar", aim: [-.1, 1, .1] } }, eye3: E3({ size: 1.2, open: op, look: [.3, .5], veins: .9, lid: .8 }) }).svg.replace(/$/, "");
  s += ES.railFront(-60, 1560, 1140, 1600, 100, { n: 8, len: 500 }); return push(s, x.fu, 1, 1.06, [480, 880]) + shade(.6, [480, 880, 470, 1150], dk());
};

SH[23] = (t, x) => {
  const f = x.framing, c = x.cue, V = ES.view({ at: [2.7, 1.3, 4.3], to: [2.1, 1.06, 0], f: 1350 }), words = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => x.word("L32", i)).filter((v) => v !== null), nn = words.length || 1, su = words.reduce((a, w) => a + rp(t, w + .05, w + .4), 0) / nn, low = lerp(.5, 1, su), us = rp(t, c.look23, c.look23 + .55), slack = rp(t, c.look23 - 1.2, c.look23 - .5);
  let s = back(t, V, { ...BR, cradle: false }, .05);
  s += goldPair(t, { x: 640 + 13 * Math.sin(t * 1.9), y: 420 + 4 * Math.cos(t * 3.8), k: 238, yaw: 44, headYaw: 58, pitch: 40, lids: .5, roll: 8 + 3 * Math.sin(t * 1.9), lean: 2.4 * Math.sin(t * 1.9), expr: "tender", talk: x.talk("L31", t) + x.talk("L32", t), baby: { roll: 8, expr: "asleep", lids: 1 } });
  s += ES.railFront(-60, 1420, 1140, 1470, 110, { n: 7, len: 700 });
  const E = head({ ...N, x: 470, y: 1190, k: 700, t, yaw: 6, pitch: 2, roll: 62, expr: su > .9 ? "asleep" : "empty", tear: 0, lids: low, look: [.3, .3], eye3: E3({ size: 1.22, open: 1.04, look: [lerp(-.7, 0, us), lerp(-.35, 0, us)], veins: .95, lid: 1, blink: hit(t, c.look23 - .5, .26) }) });
  s += E.back + E.front;
  s += armIn({ who: "elenaN", from: [1330, lerp(1560, 1800, slack)], to: [lerp(1000, 930, slack), lerp(1010, 1560, slack) + 6 * Math.sin(t * 5) * (1 - slack)], k: 560, pose: "palm", pose2: "rest", u: slack, ang: lerp(232, 160, slack), side: -1, view: "palm", t }).svg; void f;
  return push(s, .3 * rp(t, x.t0, x.t1) + .7 * rp(t, c.look23 - .2, x.t1), 1, 1.4, [540, 940]) + shade(.55, [500, 960, 520, 1200], dk());
};

export const draw = (n, t, x) => SH[n](t, x);
void EY; void dust; void wash; void R; void ss; void swallow; void clamp;
