// The Headless Mule (new story): SCENES A, shots 1-12 (the red evening, the door, the voice behind it). Opus 5.6, 27 Dec 2026.
//   draw(shot, t, x) -> svg body. x = the board's kit: x.s seconds of the shot, x.framing, x.fs seconds of the framing, x.cue, x.talk(id, t).      Whole pictures are crops of ST.kitchen through ST.C(world x, world y, zoom).
import * as HS from "./legend-hs-look.mjs";
import * as ST from "./legend-hs-set.mjs";
import * as PR from "./legend-hs-props.mjs";
import { mula } from "./folklore/cast/hs-mula.mjs";
const { F, M, G, R, INK, lerp, clamp, sm, ss, mix, hash, glow, flames, embers, shade, brush, uid, cv, fillP } = HS, { K, spring, shake, hit, move, girl, gran, PP } = PR, C = ST.C, D = ST.D;
export const HAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const fire = (x, y, a = .8) => ({ from: [x, y], col: F.flame, a });
const S = {};
S[1] = (t, x) => {
  const [a, b] = x.cue.slide1, u = sm(a, b, t), z = 1.35, c = C(lerp(960, 1590, u), 800, z), fl = 1 + .05 * Math.sin(t * 11) + .04 * Math.sin(t * 17), dx = -735 * u, fa = lerp(.8, 1.15, sm(x.cue.flare1 - .5, x.cue.flare1 + .2, t));
  // the wall holds two shadows: a girl's, and one that ends at the collar
  let s = ST.kitchen(c, { t, photo: { gone: true } }); const sx = 540 + (1640 - c.cx) * z, k = 400 * fl, col = "#120a1c", old = PP.shadowOf("rosaOld", { x: sx - 40, y: 640 - 20 * (fl - 1) * 20, k, yaw: 40, wear: "gown", col, a: .9, t, idle: 0, hands: { R: { at: [sx + 120, 1060], z: .8, pose: "flat" } } }), id = uid("hd"), ny = 640 + .56 * k;
  s += glow(sx - 60, 900, 1000, F.flame, .85 * u) + glow(sx - 60, 900, 700, F.ember, .6 * u) + `<clipPath id="${id}"><rect x="-400" y="${ny.toFixed(1)}" width="2400" height="2400"/></clipPath><g opacity=".93">${PP.shadowOf("girl", { x: sx + 235, y: 1010, k: 330 * fl, yaw: -30, wear: "night", col, a: .9, t, idle: 0 })}<g clip-path="url(#${id})">${old}</g></g>` + fillP(cv([[sx - 150, ny + 26], [sx - 118, ny - 14], [sx - 80, ny + 4], [sx - 42, ny - 20], [sx - 4, ny + 2], [sx + 30, ny - 16], [sx + 62, ny + 24]], [1, 3, 5]), col, .93);
  const p = PP.coverMouth({ from: "rosaOld", on: "girl", t, shake: .5, light: fire(200, 1000, .5), a: { x: 345, y: 690, k: 410, yaw: 38, headYaw: 46, wear: "gown", expr: { name: "fear", mo: .02, ms: -.3 }, talk: x.talk("L01", t), look: [.75, .15], lean: 5 }, b: { x: 770, y: 850, k: 405, yaw: -8, headYaw: -12, pose: "stand", wear: "night", expr: "terror", look: [-.75, -.2] } }), f = PR.collarFire(p.at.from, 410, t, fa, 1);
  return s + move(f.behind + p.back + f.front + p.front, dx, 0, 1.16, [560, 800]) + glow(300 + dx, 1050, 900, F.flameR, .22 * fa) + embers(300 + dx, 1000, 500, 900, t, 10, 3);
};
S[2] = (t, x) => {
  const [a, b] = x.cue.down2.map((v) => v - x.t0), z = K(x.s, [[a, 1.85], [b, 1.02]]), cy = K(x.s, [[a, 268], [b, 960]]), cx = K(x.s, [[a, 512], [b, 545]]), c = C(cx - 4 * x.s, cy, z), rock = 5 * Math.exp(-x.s * .9) * Math.sin(x.s * 4.4 + 1);
  const wx = ([u, v]) => c.p([u, v]), h = wx([520, 1610]); let s = ST.kitchen(c, { t, photo: { light: .55 }, door: { heat: 0 }, chair: { heat: 1 } }) + `<g transform="${c.tf}">${ST.chair(430, 1290, 1.12, rock)}</g>`;
  for (let i = 0; i < 3; i++) { const P = Array.from({ length: 8 }, (_, j) => { const v = j / 7; return [h[0] + (i - 1) * 60 * z + Math.sin(v * 5 - t * 1.6 + i * 2) * 40 * v * z, h[1] - 60 * z - v * (360 + 90 * i) * z]; }); s += brush(P, P.map((_, j) => (4 + 26 * Math.sin(Math.PI * (j + .3) / 8)) * z), "#8a7a94", .22); }
  return s + glow(h[0], h[1], 560 * z, F.flameR, .34) + embers(h[0], h[1], 300 * z, 520 * z, t, 9, 5);
};
S[3] = (t, x) => {
  if (x.framing === "A") {
    const [a, b] = x.cue.pull3, u = ss((t - a) / (b - a)), z = 2.15, c = C(520, 350, z), [px, py] = c.p([D.photo[0], D.photo[1]]), w = D.photo[2] * z, h = D.photo[3] * z, top = py - h / 2 - 30, p = lerp(.42, 1, u), bot = top + (h + 110) * p, gx = K(t, [[a, 330], [b, 400], [b + .5, 330]]);
    const g = gran({ x: gx, y: K(t, [[a, 1130], [b, 1210]]), k: 420, yaw: 60, headYaw: K(t, [[b, 25], [b + .45, 72]]), pitch: K(t, [[a, -16], [b, 0]]), expr: "fear", talk: x.talk("L03", t), t, fire: K(t, [[a, .5], [b + .4, .85]]), light: fire(gx, 1500, .4), hands: { R: { at: [K(t, [[a, 600], [b, 650], [b + .4, 660]]), Math.min(bot - 26, 1330)], pose: "fist", z: 1.0, aim: [.3, -1, 0] } } });
    ST.setZ(z); let s = ST.kitchen(c, { t, photo: { light: .8 * (1 - u) } }) + glow(px, py, 620, "#ffe8b0", .35 * (1 - u)) + `<g transform="translate(0 ${top.toFixed(1)}) scale(1 ${p.toFixed(3)}) translate(0 ${(-top).toFixed(1)})">${ST.clothArt(px, py, w, h, 0, t)}</g>`;
    if (u < .95) s += HS.glint(px + 38, py + 100, 95 * (1 - u), 1 - u); return s + g.behind + g.svg + embers(gx, 1300, 380, 800, t, 8, 4);
  }
  const [a, b] = x.cue.shut3, op = K(t, [[a, .78], [a + (b - a) * .55, .5], [b - .16, .34]]) * (1 - sm(b - .16, b, t)), z = K(t, [[x.f0, 2.05], [x.f1, 2.35]]), c = C(690, 880, z), q = c.p, sh = shake(t, 16 * hit(t, b, .3)), h = q([742, 768]), k = 118 * z, f = K(t, [[x.f0, .7], [b, 1.25]]);
  const g = gran({ x: h[0] - 6, y: h[1], k, yaw: -14, headYaw: -18, roll: -7, pitch: 3, expr: "terror", talk: x.talk("L03", t), t, shake: .7, fire: f, light: fire(h[0], h[1] + 300, .8), hands: { R: { at: q([836, 860]), pose: "flat", z: .9, aim: [.1, -1, 0] } } });
  const inn = ST.burned({ t, fire: [h[0], h[1] + 200, .8] }) + g.behind + g.svg + flames(h[0] - .05 * k, h[1] + 1.0 * k, 1.2 * k, .62 * k * f, t * 1.1, { seed: 51, n: 5, loose: false, a: .96 });
  const s = ST.kitchen(c, { t, photo: { cloth: 0 }, door: { open: op, inside: inn, heat: .5 + .5 * (1 - op) } }), hb = girl({ x: 175, y: 1400 + 10 * Math.sin(t * 2), k: 440, yaw: 158, headYaw: 140, t, dark: .35, rim: F.flame, rimSide: 1 });
  return `<g transform="translate(${sh[0].toFixed(1)} ${sh[1].toFixed(1)})">${s}${glow(q([800, 900])[0], 1100, 900, F.flameR, .3 * op + .05)}${hb.svg}</g>`;
};
S[4] = (t, x) => {
  const cu = x.cue;
  if (x.framing === "A") {
    const z = K(t, [[x.f0, 2.45], [x.f1, 2.7]]), c = C(690, 880, z), L = c.p(D.lock), tn = 180 * sm(cu.turn4[0], cu.turn4[1], t), g = girl({ x: 300, y: 1010, k: 385, yaw: 58, headYaw: 66, pitch: 12, expr: "decide", look: [.6, .5], t, light: fire(900, 900, .6), hands: { R: { at: [L[0] - 26, L[1] + 118], pose: "grip", z: .8, aim: [1, .05, 0] } } });
    return ST.kitchen(c, { t, photo: { cloth: 0 }, door: { heat: .85, key: 1, keyTurn: tn } }) + glow(560, 1000, 900, F.flameR, .16) + g.svg;
  }
  if (x.framing === "B") {
    const b = cu.blow4, hi = hit(t, b, .45), z = K(t, [[x.f0, 3.0], [b, 3.2]]) + .12 * hi, c = C(752, 868, z), sh = shake(t, 26 * hi), pr = sm(b - .02, b + .06, t) * (1 - .2 * sm(b + .4, b + 1.4, t)), rd = sm(cu.red4 - .02, cu.red4 + .5, t), gl = sm(cu.glint4, cu.glint4 + .15, t) * (1 - .5 * sm(b, b + .4, t)), jump = spring(t, b, .16, .25), kx = K(t, [[x.f0, 760], [cu.glint4, 640]]) - 60 * jump, ky = 1300 + 26 * jump;
    const g = girl({ x: 185 - 70 * jump, y: 800 + 12 * jump, k: 470, yaw: 48, headYaw: 58 - 16 * jump, roll: -8 * jump, expr: { from: "decide", to: "terror", u: jump }, look: [.8, .1], t, shake: .3 * jump, blink: t > b && t < b + .1 ? 1 : 0, light: fire(700, 700, .4 + .5 * pr), hands: { R: { at: [kx - 60, ky + 10], pose: "grip", z: 1, aim: [1, -.2, 0] } } });
    let ch = ""; if (t > b) for (let i = 0; i < 9; i++) { const v = (t - b) * 1.5, q = i / 9 * 6.28, p = c.p(D.print), X = p[0] + Math.cos(q) * (120 + 520 * v), Y = p[1] + Math.sin(q) * (110 + 400 * v) + 700 * v * v, r = 26 * (1 - .4 * v); if (v < 1.2) ch += `<g transform="translate(${X.toFixed(1)} ${Y.toFixed(1)}) rotate(${(q * 57 + 500 * v).toFixed(1)})"><path d="M${-r} ${-r * .3}L${r * 1.4} ${-r * .15}L${r * .6} ${r * .35}L${-r * .8} ${r * .3}Z" fill="${i % 2 ? R.doorL : R.door}" stroke="${INK}" stroke-width="5"/></g>`; }
    return `<g transform="translate(${sh[0].toFixed(1)} ${sh[1].toFixed(1)})">${ST.kitchen(c, { t, photo: { cloth: 0 }, door: { heat: .9, print: pr, lock: rd } })}${glow(...c.p(D.print), 760, F.flameR, .42 * pr)}${ST.keyArt(kx + 10, ky, 1.55, { ang: -14, glint: gl })}${g.svg}${ch}</g>`;
  }
  const c = C(690, 880, 2.45), hd = sm(cu.hide4[0], cu.hide4[1] + .1, t), dk = 1 - sm(cu.dark4[0], cu.dark4[1], t), out = sm(cu.dark4[1], cu.dark4[1] + .35, t), hx = lerp(560, 150, hd), hy = lerp(1300, 1560, hd);
  const g = girl({ x: 330 - 26 * hd, y: 930, k: 400, yaw: lerp(50, 34, hd), headYaw: lerp(58, 62, hd), pitch: 4 * out, expr: { from: "terror", to: "breath", u: out }, look: [.85, .3], t, light: fire(900, 900, .3 + .4 * dk), hands: { R: { at: [lerp(hx, 210, hd), hy], z: lerp(.9, -.5, hd), pose: "grip", aim: [lerp(1, -1, hd), .4, 0], over: hd < .5 } } });
  return ST.kitchen(c, { t, photo: { cloth: 0 }, door: { heat: .7, print: .55 + .25 * dk, lock: dk } }) + (hd < .92 ? ST.keyArt(hx, hy, 1.3, { ang: -10 - 160 * hd, glint: .5 * (1 - hd) }) : "") + g.svg;
};
// the crawling body on the wall: four hoofs step one after the other, the trunk is dragged after them
const crawler = (p, k, o = {}) => { const st = (i) => { const q = p * 1.0 + [0, .5, .25, .75][i], f = Math.floor(q); return (f + ss(clamp((q - f - .55) / .45)) - [0, .5, .25, .75][i]) * 1.5 * k; }, X = (v) => o.x + o.sg * v * k + 0, bx = -p * 1.5 * k * 1; void bx; const mv = (i, a, b, c2) => { const d = o.sg * (st(i) - 0); return { ...a, hoof: [X(b) + d, o.y + c2 * k] }; }, B = o.sg * p * 1.5 * k, P = (a, b) => [X(a) + B, o.y + b * k]; return { hip: P(-1.7, .25), chest: P(1.1, -.05), arms: [mv(0, { sh: [.1 * k * o.sg, -.2 * k], el: P(2.1, -2.0), ang: 90 }, 3.2, -.55), mv(1, { sh: [-.1 * k * o.sg, .35 * k], el: P(2.0, 1.9), ang: 90, front: true }, 3.0, 2.5)], legs: [mv(2, { hp: [0, -.2 * k], kn: P(-2.6, -1.7), hk: P(-3.3, -.7), ang: 90 }, -3.8, .35), mv(3, { hp: [0, .3 * k], kn: P(-1.3, 2.2), hk: P(-2.7, 2.4), ang: 90, front: true }, -2.4, 3.6)], P }; };
S[5] = (t, x) => {
  if (x.framing === "A") {
    const u = (t - x.f0) / (x.f1 - x.f0), k = 118, q = crawler(lerp(0, 1.5, u), k, { x: 800, y: 700, sg: -1 }), n = q.P, w = .35 * Math.sin(t * 1.7), neck = [n(1.0, -.1), n(1.9, -.75), n(2.7, -.2 + w), n(3.0, 1.0 + w), n(2.75, 1.9 + w)], end = neck[4];
    const m = mula({ k, t, ...q, bend: .5 * k, back: 1, neck, nw: .95, open: .8, fire: 1, dark: 0, rim: F.flame, rimAt: [-.6, .5], skirt: 1.3, trunkW: [1.2, 1.05, .95, 1.15, 1.5, 1.6, 1.2], win: [.5, .86, .1], braid: [n(1.0, .1), n(1.05, .9), n(.95, 1.7)] });
    return ST.keyhole(ST.burned({ t, fire: [end[0], end[1], .75] }) + m.svg, { z: lerp(1.02, 1.28, ss(u)), fire: .7 });
  }
  const u = sm(x.f0, x.cue.look5, t), sn = spring(t, x.cue.look5, .14, .2), pu = sm(x.cue.look5 + .3, x.f1, t), k = lerp(92, 128, pu), ox = 540, oy = lerp(560, 600, pu), q = (a, b) => [ox + a * k, oy + b * k], end = [lerp(lerp(-2.0, -1.0, u), .35, sn), lerp(2.1, 2.2, sn)], mid = [lerp(-1.5, -.55, sn), lerp(.4, .9, sn)];
  const m = mula({ front: true, k, t, at: [ox, oy], neck: [q(-.75, -.35), q(...mid), q(...end)], neckOver: true, bloomK: 1.35 + .35 * sn, face: lerp(.45, .95, sn), open: lerp(.6, 1, sn), fire: 1, white: .35 * hit(t, x.cue.look5, .6), draw: .5 * sm(x.cue.look5 - .4, x.cue.look5 - .05, t) * (1 - sn), arms: [{ el: q(-2.5, 1.4), hoof: q(-1.5, 6.6) }, { el: q(3.0, 1.6), hoof: q(2.0, 6.9) }], legs: [{ kn: q(-2.8, 4.4), hk: q(-1.8, 5.4), hoof: q(-2.9, 6.6) }, { kn: q(3.9, 4.4), hk: q(2.7, 5.6), hoof: q(3.6, 6.7) }] });
  return ST.keyhole(ST.burned({ t, fire: [...q(...end), .9] }) + m.svg, { z: K(t, [[x.f0, 1.3], [x.f1, 1.55]]), fire: 1 });
};
S[6] = (t, x) => {
  const [a, b] = x.cue.slide6, B = x.framing === "B", lx = K(t, [[a, -60], [a + (b - a) * .45, 240], [a + (b - a) * .6, 260], [b, 420], [x.cue.stop6, 545]]) + 5 * Math.sin(t * 9), lk = 1 + .06 * Math.sin(t * 8) + .04 * Math.sin(t * 13);
  if (!B) return move(ST.gapView({ t, light: lx, a: lk }), 0, K(t, [[x.f0, 60], [x.f1, -30]]), K(t, [[x.f0, 1.02], [x.f1, 1.14]]), [540, 1100]);
  const st = sm(x.cue.stop6, x.cue.stop6 + .35, t), curl = spring(t, x.cue.stop6 + .12, .16, .2), k = 430, hy = 1700, sw = 6 * Math.sin(t * 1.6), hem = cv([[-200, 2300], [-200, hy + 60], [60, hy + 34 + sw], [240, hy + 8], [420, hy + 26 - sw], [560, hy + 4], [720, hy + 24 + sw], [880, hy + 4], [1060, hy + 34], [1300, hy + 60], [1300, 2300]], [0, 10]);
  const fold = [[210, .5], [400, -.3], [560, .2], [730, -.4], [900, .4]].map(([X, d]) => brush([[X, hy + 40], [X + 30 * d, hy + 170], [X + 60 * d, 2200]], [3, 26, 40], M.yelS, .8)).join("");
  return move(ST.gapView({ t, light: lx, a: lk * (1 + .15 * st) }) + PR.feet(545, 1640 - 10 * curl, k, { curl }) + HS.form(hem, M.yel, M.yelS, { k: 400, w: 11, off: .05, ins: fold }) + HS.line("M-200 1790C200 1740 800 1740 1300 1790", 6, mix(M.yelS, INK, .3)) + glow(lx, 1230, 520, F.flame, .38 * st), 0, 0, K(t, [[x.f0, 1.04], [x.f1, 1.16]]), [545, 1240]);
};
S[7] = (t, x) => { const c = C(700, 850, K(x.s, [[0, 2.1], [x.d, 2.3]])), g = girl({ x: 430, y: 900, k: 480, yaw: 44, headYaw: 54, pitch: -9, expr: { name: "decide", mo: .02 }, talk: x.talk("L07", t), look: [.7, .1], shake: .5, t, light: fire(1000, 900, .8), ease: 1 }); return ST.kitchen(c, { t, photo: { cloth: 0 }, door: { heat: .9, print: .35 } }) + glow(...c.p(D.crack), 760, F.flameR, .3) + g.svg; };
S[8] = (t, x) => { const u = sm(x.LINE.L08.abs[1][1], x.LINE.L08.abs[4]?.[1] ?? x.LINE.L08.voEnd, t), sw = sm(x.t0 + .1, x.t0 + .6, t), z = K(x.s, [[0, 1], [x.d, 1.12]]), g = girl({ x: 500, y: 940, k: 640, yaw: 26, headYaw: K(x.s, [[0, 44], [.6, 30], [x.d, 24]]), expr: { from: { name: "decide" }, to: { name: "fear", mo: .03 }, u }, look: [lerp(.7, .95, sw) - .2 * u, .12], t, light: fire(1100, 1000, .85), rim: F.ember, rimSide: 1, blink: x.s > .28 && x.s < .4 ? 1 : 0 }); return move(ST.kitchen(C(760, 900, 3.4), { t: x.t0, photo: { gone: true }, door: { heat: 1 } }) + glow(1000, 1000, 800, F.flameR, .35) + g.svg, 0, 0, z, [500, 940]); };
S[9] = (t, x) => {
  const out = 1 - sm(x.cue.out9[0], x.cue.out9[1], t);
  if (x.framing === "A") { const c = C(620, 960, K(t, [[x.f0, 1.32], [x.f1, 1.4]])), g = girl({ x: 330, y: 895, k: 158, yaw: 60, headYaw: 72, expr: { from: "fear", to: "sad", u: 1 - out }, t, light: fire(700, 1000, .7 * out + .05) }); return ST.kitchen(c, { t, stove: .1, photo: { cloth: .35 }, door: { heat: out, print: .3 * out } }) + glow(...c.p([690, 1225]), 420, F.flame, .7 * out, .3) + g.svg; }
  if (x.framing === "B") { const u = (t - x.f0) / (x.f1 - x.f0), lk = sm(x.cue.look9 + 1.2, x.cue.look9 + 2.0, t), c = C(690, 880, lerp(2.5, 2.8, ss(u))), g = girl({ x: lerp(330, 350, u), y: 960 - 14 * lk, k: 440, yaw: 60, headYaw: lerp(76, 26, lk), pitch: lerp(9, -20, lk), roll: lerp(8, -4, lk), expr: { from: "sad", to: "cry", u: ss(u * 1.6) }, look: [lerp(.5, .1, lk), lerp(.2, -.8, lk)], tear: .3 * u, t, hands: { R: { at: [700, 1390], pose: "flat", z: .7, aim: [.4, -1, 0] } } }); return ST.kitchen(c, { t, photo: { cloth: .35 }, door: { heat: 0, print: .1 } }) + g.svg; }
  const c = C(512, 350, K(t, [[x.f0, 2.15], [x.f1, 2.5]])), sl = K(t, [[x.f0 + .15, .12], [x.f0 + .75, .35]]); return ST.kitchen(c, { t, photo: { cloth: sl, light: .45 } }) + glow(...c.p([590, 360]), 420, "#cfd8ff", .22);
};
S[10] = (t, x) => { const c = C(660, 900, K(x.s, [[0, 1.75], [x.d, 1.95]])), h = K(x.s, [[.1, [560, 1450]], [.55, [650, 1010]], [.62, [655, 1005]]]), g = girl({ x: 395, y: 920, k: 330, yaw: 62, headYaw: 72, pitch: 4, expr: "sad", talk: x.talk("L10", t), look: [.7, 0], t, tear: .3, hands: { R: { at: h, pose: "flat", z: .8, aim: [.25, -1, 0] } } }); return ST.kitchen(c, { t, photo: { cloth: .35 }, door: { heat: .06 } }) + g.svg; };
S[11] = (t, x) => { const st = spring(t, x.cue.stop11, .14, .3), u = sm(.6, x.d, x.s), g = girl({ x: 395 - 26 * st, y: 880, k: 580, yaw: 60, headYaw: 66 - 8 * st, expr: { from: "sad", to: { name: "breath", open: 1.12 }, u: st }, look: [.8, .05], t: x.t0 + .2 * x.s, idle: .2, tear: .3, hands: { R: { at: [815 - 34 * st, 1230], pose: "flat", z: .8, aim: [.2, -1, 0] } } }); return move(ST.kitchen(C(700, 900, 3.1), { t, photo: { gone: true }, door: { heat: .1 } }) + g.svg, 0, 0, x.framing === "B" ? 1.42 + .1 * sm(x.f0, x.f1, t) : 1 + .09 * u, x.framing === "B" ? [560, 830] : [520, 960]); };
S[12] = (t, x) => {
  if (x.framing === "A") { const u = sm(x.t0 + .35, x.t0 + 1.7, t), g = girl({ x: 540, y: 930, k: 620, yaw: 18, headYaw: K(x.s, [[.2, 50], [.9, 16]]), pitch: 4 * u, expr: { from: "breath", to: { name: "cry", ms: .35, mw: 1.15, bi: .05 }, u }, look: [.3 * (1 - u), .1], tear: .3 + .7 * u, t }); return move(ST.kitchen(C(740, 900, 3.3), { t, photo: { gone: true }, door: { heat: .06 } }) + glow(300, 700, 700, "#ffb070", .16 * u) + g.svg, 0, 0, 1 + .06 * u, [540, 940]); }
  const [a, b] = x.cue.turn12, tn = 180 * sm(a, b, t), c = C(786, 938, K(t, [[x.f0, 4.6], [x.f1, 5.0]])), L = c.p(D.lock), cl = hit(t, x.cue.clack12, .25), sh = shake(t, 9 * cl), g = girl({ x: -60, y: 220, k: 700, yaw: 60, t, idle: 0, hands: { R: { at: [L[0] - 60, L[1] + 215 - 10 * Math.sin(tn / 57)], pose: "grip", z: .9, aim: [1, .02, 0] } } });
  return `<g transform="translate(${sh[0].toFixed(1)} ${sh[1].toFixed(1)})">${ST.kitchen(c, { t, photo: { gone: true }, door: { heat: .05, key: 1, keyTurn: tn, keyGlint: .55 * hit(t, a + .1, .5) } })}${g.svg}</g>`;
};
export const draw = (n, t, x) => S[n](t, x);
void M; void G; void shade; void mix; void hash;
