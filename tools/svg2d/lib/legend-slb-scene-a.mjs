// El Silbón, pictures 1 to 8: the hut, the memories, into the sack, away. Opus 5.6, 30 Dec 2026. Every shot: STORY.md, ACTING.md.
import { LL, PP, H, P, SK, GI, M, N, INK, lerp, clamp, mix, cam, push, glow, rp, P_, all, dog, DOG, strip, stepOf, st, fillP, moved } from "./legend-slb-kit.mjs";
export const HAS = [1, 2, 3, 4, 5, 6, 7, 8];
// his shadow on the wall behind him: longer than he is, with a second bend in the leg (nobody says a word about it)
const wallShadow = (t, x0, y0, w, h, st0 = .2) => `<path d="${GI.shadowBody((u, v) => [x0 + u * w + 14 * Math.sin(t * 1.3 + v * 3), y0 - v * h], { step: st0 + .03 * Math.sin(t), sack: false })}" fill="#000"/>`;
// she SITS in the hammock: its cloth behind her and in front of her lap, big
const inHam = (t, x, y, z) => { const c = H.corner(t, { sag: 46, wx: 440, swing: 5 * Math.sin(t * 1.4) }), f = c.at.feet, g = (s) => `<g transform="translate(${x} ${y}) scale(${z}) translate(${-f[0]} ${-f[1]})">${s}</g>`; return { back: g(c.hammockBack), front: g(c.hammockFront) }; };
const inFront = (s, x) => { const id = LL.uid("ih"); return `<clipPath id="${id}"><rect x="-300" y="-200" width="${x + 300}" height="2400"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
const F = {
  1(t, x) {
    if (x.framing === "B") {   // the dog: teeth in his shirt, eyes on him
      const pull = Math.sin(t * 13), d = dog("d1b", { x: -40, y: 1960, k: 19, yaw: 62, script: [{ at: 0, do: "growl" }, { at: 0, do: "lookUp", dur: 9, in: .01 }] }), m = d.at(t - x.f0).mouth;
      const back = cam(H.room(t, {}).all(), [330, 1050], 1.9);
      return back + moved(d.svg(t - x.f0, { shadow: false }), -8 * pull, 5 * pull) + strip([1130, m[1] - 210 + 10 * pull], [m[0] + 6 - 8 * pull, m[1] + 14], 420, 58, M.shirt, M.shirtS, t, 30);
    }
    const pull = Math.sin(t * 9.5) * .6 + Math.sin(t * 5.1) * .4, u = rp(t, 0, .55), m = SK.mouth(t, { open: lerp(.72, 1, u), pull: .35 * pull });
    const k = 278, tug = 7 * pull, p = P_("bro", 535 + tug, lerp(615, 600, u) + 5 * Math.sin(t * 6), k, t, { still: .5, yaw: -2 + 3 * Math.sin(t * 1.7), pose: "offer", expr: LL.F("hurry", "warm", rp(t, x.at("L01"), x.at("L01") + 1.4)), pitch: 14, sweat: 1, roll: 3 * Math.sin(t * 2.1), look: [0, .5], talk: x.talk("L01", t), hands: { L: { at: m.at.L, z: 1.25, pose: "grip", aim: [-.1, .95, .3], pole: [-.55, 1, -.4] }, R: { at: m.at.R, z: 1.25, pose: "grip", aim: [.1, .95, .3], pole: [.55, 1, -.4] } } });
    const d = dog("d1a", { x: -75, y: 1250, k: 6.8, yaw: 84, script: [{ at: 0, do: "growl" }] }), dm = d.at(t).mouth, dp = -9 * pull;
    const r = H.room(t, {});
    return r.all({ shadow: wallShadow(t, 330, 1180, 520, 1180), people: strip([405 + tug, 985], [dm[0] + dp + 8, dm[1] + 6], 120, 26, M.shirt, M.shirtS, t, 10) + moved(d.svg(t, { shadow: true }), dp, 2 * pull) + p.front + m.back + p.hands + m.front });
  },
  2(t, x) {
    if (x.framing === "B") {
      const u = rp(t, x.cue.bend2, x.cue.bend2 + .5), k = 430, r = P_("rosa", 345, 1010, 395, t, { yaw: 22, expr: LL.F("listens", "puzzled", rp(t, x.at("L03") + .6, x.at("L03") + 1)), look: [.8, -.1], legs: false, hands: { L: { at: [150, 1490], z: .6, pose: "grip", aim: [-.2, .9, .3] } } }), b = P_("bro", lerp(860, 790, u), lerp(640, 740, u), k, t, { yaw: -14, headYaw: -18, roll: lerp(-2, -9, u), bow: 3, pitch: 6, expr: "bends", look: [-.85, .25], talk: x.talk("L03", t), hands: { L: { at: [505, 1640], z: .55, pose: "relax", aim: [-.25, .95, .1] } } }), hm = inHam(t, 345, 1800, 2.1);
      return cam(H.corner(t, {}).all({ noHammock: true }), [560, 700], 1.6) + hm.back + hm.front + b.front + b.hands + all(r) + inFront(hm.front, 765);
    }
    const sag = 95, c = H.corner(t, { sag, wx: 545, swing: 9 * Math.sin(t * 1.9) }), f = c.at.feet, k = 196, pt = rp(t, x.cue.point2, x.cue.point2 + .3), ey = f[1] - 4.0 * k + 4 * Math.sin(t * 3);
    const r = P_("rosa", f[0], ey, k, t, { floor: f[1], pose: "stand", yaw: lerp(18, 40, pt), roll: lerp(9, 2, pt), expr: LL.F("listens", "pointsOut", pt), look: [.9, -.1], talk: x.talk("L02", t), hands: { R: { at: [lerp(f[0] + .56 * k, f[0] + 1.02 * k, pt), lerp(ey + .3 * k, ey - .02 * k, pt)], z: .5, pose: pt < .5 ? "cover" : "point", aim: [lerp(-.2, 1, pt), lerp(-.95, -.42, pt), .15], palm: pt < .5 ? "away" : "down", pole: [.8, 1, -.1] } } });
    const b = P_("bro", 850, 640, 205, t, { floor: 1660, pose: "stand", yaw: -30, expr: "gentle", look: [-.8, .3], hands: {} });
    return c.all({ shadow: wallShadow(t, 560, 1290, 430, 1130), inHammock: r.front + r.hands, people: all(b) });
  },
  3(t, x) {
    if (x.framing !== "B") return push(P.empty(t, { frame: true, lit: .8 }).all(), x.framing === "C" ? x.fu : 0, 1.25, 1.42, [560, 1000]);
    const b = P_("bro", 610, 500, 150, t, { floor: 1355, pose: "stand", yaw: -16, expr: "warm", look: [-.7, .5], still: .5 }), d = dog("d3", { x: 285, y: 1440, k: 6.4, yaw: 52, start: "sit", script: [{ at: 0, do: "sit" }, { at: 0, do: "lookUp", dur: 20, in: .01 }, { at: 0, do: "tail", dur: 9 }] }), r = P_("rosa", 800, 830, 145, t, { floor: 1400, pose: "stand", yaw: -34, expr: "listens", look: [-.6, -.4] });
    return H.room(t, { lamp: [900, 1560, 230] }).all({ shadow: wallShadow(t, 360, 1240, 640, 1330), people: all(r, b) + d.svg(t - x.t0) });
  },
  4(t, x) {
    const c = x.cue;
    if (x.framing === "P") return push(H.peg(t, {}).all(), x.fu, 1, 1.18, [545, 960]);
    if (x.framing === "B") { const dn = rp(t, c.down4, c.down4 + .22) , b = P_("bro", 560, 760, 560, t, { yaw: -18, roll: 5 * dn, pitch: 8 * dn, expr: "lookDown", look: [lerp(-.6, -.15, dn), lerp(.3, .95, dn)], blink: .1, legs: false }); return cam(H.corner(t, {}).all(), [600, 700], 1.7) + push(all(b), x.fu, 1, 1.05, [560, 800]); }
    const A = x.framing === "A", u = rp(t, c.grab4, c.grab4 + .22), h = A ? 0 : rp(t, c.hand4, c.hand4 + .45), g = A ? 0 : rp(t, c.hand4 + .65, c.hand4 + 1.0), hx = lerp(560, 430, h), hy = lerp(1560, 1385, h), tug = A ? 6 * Math.sin(t * 15) * u : 0;
    const b = P_("bro", 760, 610, 385, t, { yaw: -13, headYaw: -16, bow: 2, pitch: 6, expr: A ? "bends" : "gentle", look: [-.85, .45], talk: x.talk("L06", t), hands: A ? { L: { at: [560 + tug, 1500], z: .7, pose: "relax", aim: [-.15, 1, .1] } } : { L: { at: [hx, hy], z: 1.0, pose: "palm", view: "palm", aim: [-.95, .12, .3], palm: [0, -.8, .6] } } });
    const r = P_("rosa", 300, 930, 345, t, { yaw: 30, expr: A ? "afraidPapa" : LL.F("afraidPapa", "trust", g), look: [A ? .9 : lerp(.8, .5, g), A ? -.7 : lerp(-.7, .3, g)], talk: x.talk("L05", t), legs: false, hands: A ? { L: { at: [lerp(330, 500, u) + tug, lerp(1500, 1300, u)], z: 1.05, pose: "fist", aim: [.75, -.4, .4] }, R: { at: [lerp(470, 575, u) + tug, lerp(1480, 1215, u)], z: 1.0, pose: "fist", aim: [.6, -.7, .3] } } : { L: { at: [185, 1450], z: .6, pose: "grip", aim: [-.2, .9, .3] }, R: { at: [lerp(480, hx - 40, g), lerp(1540, hy - 10, g)], z: 1.12, pose: "flat", aim: [.9, lerp(.4, .15, g), .2], palm: "down" } } });
    const hm = inHam(t, 300, 1640, 1.75); return cam(H.corner(t, {}).all({ noHammock: true }), [620, 760], 1.35) + hm.back + hm.front + b.front + b.hands + r.front + inFront(hm.front, 690) + r.hands;
  },
  5(t, x) {
    if (x.framing === "A") { const g = rp(t, x.cue.glow5 + .05, x.f1 + .05); return push(H.post(t, { glow: .26 * g, which: 0 }).all() + glow(470, 1490, 200 + 1500 * g ** 1.6, "#ffdc96", .95 * g ** 1.4), x.fu, 1, 1.25, [470, 1450]); }
    const s = (t - x.t0) * .8;
    if (x.framing === "B") return push(P.goldDay(t).all({ people: PP.carry({ kind: "shoulders", x: 520 + 40 * x.fu, y: 760, k: 150, yaw: 34, t, step: s, floor: 1610 }).svg }), x.fu, 1.1, 1.18, [540, 1000]);
    if (x.framing === "C") return push(P.goldGrass(t, { scroll: 160 * (t - x.f0) }).all({ people: PP.carry({ kind: "back", x: 560, y: 660, k: 158, yaw: 38, t, step: s, floor: 1560, age: 4 }).svg }), x.fu, 1.1, 1.18, [560, 1000]);
    if (x.framing === "D") {
      const wy = 1395, q = PP.carry({ kind: "back", x: 690 - 26 * x.fu, y: 730, k: 158, yaw: -46, t, step: s * .8, water: wy, age: 6 }), pw = 1290, px = 300 - 34 * x.fu, lk = rp(t, x.f0 - .3, x.f0 + .22), pa = P_("papa", px, 640, 152, t, { straps: false, pose: "walk", step: s * .8, yaw: -40 + 82 * lk, expr: LL.F("looksBack", "laugh", lk), look: [.8, .1], hands: { R: { at: [px + 1.05 * 152, 640 + 1.1 * 152], z: .4, pose: "flat", aim: [.6, -.75, .2], palm: "away" } } });
      const id = LL.uid("pw"), pcut = `<clipPath id="${id}"><rect x="-200" y="-200" width="1500" height="${pw + 200}"/></clipPath><g clip-path="url(#${id})">${pa.front}</g>${pa.hands}`, L = [[px - 30, pw, 62], [px + 44, pw, 62]], legs = [[...q.at.waterL, 60], [...q.at.waterR, 60]], fo = P.ford(t, { legs: [...L, ...legs] });
      return push(fo.all({ people: pcut + fo.frontOf(L) + q.svg }), x.fu, 1.06, 1.12, [500, 1000]);
    }
    const a = x.cue.foot5, u = rp(t, a[0], a[0] + .6), v = rp(t, a[1] - .1, a[1] + .7), w = rp(t, a[1] + .7, a[1] + 1.4), sx = 640, sy = 1650, k = 205, S0 = 640, ry = lerp(760, 905, v) + 55 * w;
    const sk = (part) => H.sackEmpty(sx, sy, S0, { kind: "stand", part, full: .55 }), r = P_("rosa", lerp(400, 630, clamp(u * .5 + v * .5)), ry, k, t, { pose: "stand", yaw: 40, expr: "trust", look: [.7, lerp(-.2, .5, u)], hem: false, hands: { R: { at: [lerp(520, 740, v), lerp(1080, 1130, v) + 60 * w], z: .8, pose: "grip", aim: [.5, .8, .3] }, L: { at: [lerp(360, 545, v), lerp(1150, 1150, v) + 60 * w], z: .7, pose: "grip", aim: [.2, .95, .3] } } });
    const b = P_("bro", 850, 560, 232, t, { pose: "offer", yaw: -30, bow: 14, pitch: 12, expr: "gentle", look: [-.7, .6], hands: { L: { at: [505, 1090], z: 1.0, pose: "grip", aim: [-.35, .9, .2], pole: [.35, 1, -.2] }, R: { at: [812, 1062], z: 1.1, pose: "grip", aim: [.1, .95, .3] } } });
    return push(cam(H.room(t, { lamp: [150, 1470, 215] }).all({ shadow: wallShadow(t, 300, 1200, 560, 1230) }), [540, 960], 1.12) + b.front + sk("back") + b.hands + (() => { const id = LL.uid("fc"); return `<clipPath id="${id}"><rect x="-200" y="-200" width="1500" height="1815"/></clipPath><g clip-path="url(#${id})">${r.front}${r.hands}</g>`; })() + sk("front"), x.fu, 1, 1.06, [600, 1000]);
  },
  6(t, x) {
    const c = x.cue, w = Math.sin(t * 11);
    if (x.framing === "A") {
      const u = clamp((t - x.t0) / (x.f1 - x.t0)), dx = -130 * LL.ss(u) + 7 * w, d = dog("d6", { x: 850, y: 1430, k: 8, yaw: -80, script: [{ at: 0, do: "growl" }] }), m = d.at(t - x.t0).mouth, r = P_("rosa", 330, 870, 205, t, { yaw: 42, roll: 4 * w * .4, expr: "sorry", look: [.85, .6], pose: "stand", hands: { L: { at: [215, 1210], z: .8, pose: "grip", aim: [0, 1, .3] }, R: { at: [470, 1200], z: .85, pose: "grip", aim: [.1, 1, .3] } } }), sk = (part) => H.sackEmpty(335, 1720, 600, { kind: "stand", part, full: .6 });
      return H.floorDog(t, { marks: u, lampFront: false }).all({ people: sk("back") + r.front + sk("front") + r.hands + strip([430, 1240], [m[0] + dx + 4, m[1] + 6], 120, 34, M.dress, M.dressS, t, 26) + moved(d.svg(t - x.t0), dx, 0) });
    }
    // his fingers, very gently, one after the other; then the hem tears and a piece stays between the teeth
    const rip = t > c.rip6, a = rp(t, c.rip6, c.rip6 + .25), u = rp(t, x.f0 - .6, c.rip6), d = dog("d6b", { x: 1190, y: 2010, k: 21, yaw: -72, script: [{ at: 0, do: "growl" }, { at: Math.round((c.rip6 - x.f0) * 100) / 100 + .1, do: "stand" }, { at: Math.round((c.rip6 - x.f0) * 100) / 100 + .25, do: "lookUp", dur: 4 }] }), m = d.at(t - x.f0).mouth, bx = 34 * a, ha = PP.bigArm({ who: "bro", from: [-160, 420], el: [90, 700], to: [m[0] + lerp(20, -130, a), m[1] - lerp(120, 90, a)], w: 118, len: 290, side: 1, pose: "pinch", ang: 24 + 3 * w * .3, t });
    const end = [-60, 1330 + 6 * w], bl = !rip ? strip(end, [m[0] + bx + 8, m[1] + 10], 420, 78, M.dress, M.dressS, t, 40) : strip(end, [lerp(m[0] - 60, 260, a), lerp(m[1] + 40, 1420, a) + 8 * Math.sin(t * 5)], 400, 90, M.dress, M.dressS, 0, 50), pc = rip ? strip([m[0] + bx - 92, m[1] + 86 + 10 * Math.sin(t * 6)], [m[0] + bx + 10, m[1] + 12], 86, 62, M.dress, M.dressS, 0, 20) : "";
    return cam(H.floorDog(t, { marks: 1, lampFront: false }).all(), [520, 1230], 1.6) + moved(d.svg(t - x.f0, { shadow: false }), bx, 0) + bl + pc + ha.svg;
  },
  7(t, x) {
    const c = x.cue, shut = rp(t, c.shut7, c.shut7 + .75), op = 1 - shut, up = x.framing === "B", I = SK.inside(t, { step: .02 * Math.sin(t * 2), open: up ? op : .75, warm: 1, glow: 1, lump: 1, face: up ? "" : "" });
    if (up) {   // looking up: his face in the opening, then his hands close it like an eye
      LL.mood("lamp"); const b = P_("bro", 540, 560, 330, t, { yaw: 4, pitch: 16, expr: "smileClose", look: [0, .7], talk: x.talk("L10", t), legs: false, hands: { L: { free: true }, R: { free: true } } }), R = [lerp(14, 400, op), lerp(10, 430, op)], C = [540, 720], id = LL.uid("op"), E = (z) => LL.cv(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2, q = 1 + .05 * Math.sin(a * 6) + .03 * Math.sin(t * 3 + i); return [C[0] + Math.cos(a) * R[0] * z * q, C[1] + Math.sin(a) * R[1] * z * q]; }), []);
      const lampIn = cam(H.room(t, {}).back, [560, 200], 1.5) + glow(540, 700, 700, N.lamp, .4) + all(b); LL.mood("sack"); const base = SK.inside(t, { step: 0, warm: 1, near: false, blanket: false, glow: .8 }), hd = (g) => PP.bigArm({ who: "bro", from: [540 + g * 760, 200], el: [540 + g * 640, 420], to: [540 + g * (R[0] + 120), 640 + 60 * shut], w: 92, len: 210, side: g, pose: "fist", ang: g > 0 ? 172 : 8, t, sleeve: true }).svg; let ray = ""; for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2, r0 = 1.05, r1 = 1.5 + .7 * LL.hash(i); ray += st([[C[0] + Math.cos(a) * R[0] * r0, C[1] + Math.sin(a) * R[1] * r0], [C[0] + Math.cos(a) * (R[0] * r1 + 60), C[1] + Math.sin(a) * (R[1] * r1 + 60)], [C[0] + Math.cos(a + .05) * (R[0] * r1 + 330), C[1] + Math.sin(a + .05) * (R[1] * r1 + 420)]], 26, [1, .7, .1]); }
      const hole = shut > .97 ? "" : `<path d="${E(1.14)}" fill="#b58a52" stroke="${INK}" stroke-width="14" paint-order="stroke"/><clipPath id="${id}"><path d="${E(1)}"/></clipPath><g clip-path="url(#${id})">${lampIn}</g><path d="${E(1)}" fill="none" stroke="${INK}" stroke-width="10"/>`;
      return base.back + base.holes + glow(540, 720, 900 * op + 60, N.lamp, .5 * op) + fillP(ray, INK, .8) + hole + (shut < .98 ? hd(-1) + hd(1) : "") + base.front;
    }
    const fe = rp(t, c.feel7, c.feel7 + .3), kn = rp(t, c.knock7, c.knock7 + .12) - rp(t, c.knock7 + .3, c.knock7 + .6), r = P_("rosa", 430, 900, 265, t, { pose: "hug", hem: true, yaw: 26, roll: -3 * kn, headYaw: 34 * fe, expr: LL.F("trust", "puzzled", fe), look: [lerp(.1, .95, fe), lerp(-.5, .5, fe)], talk: x.talk("L09", t), hands: { R: { at: [lerp(600, 790, fe) - 34 * kn, lerp(1250, 1385, fe) - 26 * kn], z: lerp(.8, .1, fe), pose: "flat", aim: [.8, .55, 0], palm: "down" } } });
    return I.all({ people: r.front + r.hands }) + glow(540, 100, 900, N.lamp, .22);
  },
  8(t, x) {
    const c = x.cue;
    if (x.framing === "A") {
      const u = rp(t, c.swing8, c.swing8 + .55), a = lerp(-10, 1, u), b = P_("bro", 560, 600, 215, t, { floor: 1640, pose: "stand", yaw: lerp(10, 38, u), lean: lerp(-8, 7, u), expr: "hurry", sweat: 1, look: [.7, 0], hands: { L: { at: [lerp(330, 430, u), lerp(1150, 800, u)], z: lerp(.9, .5, u), pose: "fist", aim: [lerp(0, .4, u), lerp(1, -.8, u), .3] }, R: { at: [lerp(385, 462, u), lerp(1118, 872, u)], z: 1.05, pose: "fist", aim: [lerp(-.6, -.8, u), lerp(.8, -.35, u), .3] } } });
      const kx = lerp(290, 395, u), ky = lerp(1150, 815, u) - 190 * Math.sin(Math.PI * u) * .5, s = H.sackEmpty(kx, ky, 620, { kind: "tied", swing: lerp(16, -4, u) + 9 * Math.sin((t - c.swing8) * 6) * u * (1 - rp(t, c.swing8 + .6, x.f1)) + 14 * Math.sin(Math.PI * u) });
      return push(H.room(t, {}).all({ shadow: wallShadow(t, 420, 1240, 560, 1230), people: s + all(b) }), x.fu, 1, 1.07, [560, 1000]);
    }
    const q = t - x.f0, far = x.cut === "B2", s = stepOf(t, x) / 2, bob = 22 * Math.abs(Math.sin(Math.PI * s * 2)), u = clamp((t - x.f0) / (x.t1 - x.f0)), k = 176, bx = 600 + 30 * Math.sin(q), by = 690 - bob, b = PP.person({ who: "bro", x: bx, y: by, k, t, pose: "run", step: s, stride: 2.5, bow: 30, yaw: 62, expr: "hurry", sweat: 1, look: [.9, .1], blink: 0, hands: { L: { at: [bx - .1 * k, by + 1.0 * k], z: .7, pose: "fist", aim: [-.5, -.8, .3] } } });
    const sw = 9 * Math.sin(s * Math.PI * 2), sk = H.sackEmpty(bx - .8 * k, by + .74 * k, 470, { kind: "tied", swing: 30 + sw }), dx = -60 - 190 * u, d = dog("d8", { x: 0, y: 0, k: 5.4, yaw: 84, coat: { ...DOG.coat, fur: "#3f3b52", muzzle: "#2b2838", socks: .3 }, script: [{ at: 0, do: "run", dist: 4000, enter: true, exit: true }] }), dp = d.at(q).head, D = moved(d.svg(q, { shadow: false }), 330 + dx - (dp?.[0] ?? 0), 1555);
    return P.run(t, { hut: lerp(1, .16, LL.ss(clamp(u * 1.15))), speed: 620, scroll: 620 * q }).all({ runner: D + sk + all(b) });
  },
};
export const draw = (n, t, x) => F[n](t, x);
