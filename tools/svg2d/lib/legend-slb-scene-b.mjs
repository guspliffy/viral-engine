// El Silbón, pictures 9 to 15: in the sack. Opus 5.6, 30 Dec 2026. Every shot: STORY.md, ACTING.md.
import { LL, PP, H, P, SK, M, N, INK, lerp, clamp, mix, cam, push, glow, rp, P_, all, stepOf, st, fillP, moved, shakeOf, hash } from "./legend-slb-kit.mjs";
export const HAS = [9, 10, 11, 12, 13, 14, 15];
const sit = (t, x) => { const s = stepOf(t, x), w = SK.swayOf(s, t); return { s, w }; };
const rosa = (t, w, o) => { const p = P_("rosa", o.x ?? 540, o.y ?? 900, o.k ?? 270, t, { hem: true, ...o }); return { ...p, svg: SK.ride(p.front + p.hands, w, .75) }; };
// his back through the cloth: a dark man against the moon, seen through the weave. head 0 = up .. 1 = sunk; stoop
export function back(t, w, o = {}) {
  const d = o.head ?? 0, X = (o.x ?? 420) + w[0] * 1.3, Y = (o.y ?? 0) + w[1] * 1.6, z = o.z ?? 1, T = (a, b) => [X + (a - 420) * z, Y + 900 + (b - 900) * z], hd = (a, b) => { const g = d * .42, cx = 430, cy = 640, dx = a - cx, dy = b - cy; return T(cx + dx * Math.cos(g) - dy * Math.sin(g) + 30 * d, cy + dx * Math.sin(g) + dy * Math.cos(g) + 95 * d); }, c = mix(M.sackS, INK, .72);
  const body = LL.cv([[120, 1700], [128, 1240], [150, 960], [216, 820], [330, 740], [430, 700], [530, 742], [648, 818], [712, 960], [730, 1240], [742, 1700]].map(([a, b]) => T(a, b)), [0, 9]), neck = LL.cv([hd(362, 560), hd(500, 560), T(520, 760), T(338, 760)], []), head = LL.cv([[330, 480], [350, 390], [430, 360], [512, 392], [532, 480], [506, 590], [430, 636], [356, 590]].map(([a, b]) => hd(a, b)), []), brim = LL.cv([[180, 440], [300, 398], [430, 388], [560, 398], [684, 436], [566, 470], [430, 482], [290, 472]].map(([a, b]) => hd(a, b + 4 * Math.sin(t))), []), crown = LL.cv([[322, 420], [330, 330], [380, 292], [480, 290], [534, 328], [544, 420]].map(([a, b]) => hd(a, b)), []);
  const strap = st([T(300, 780), T(520, 980), T(760, 1240)], 46 * z, [1, 1, 1]);
  return `<g opacity="${o.a ?? .9}">` + glow(X, Y + 560, 620, N.moon, .3) + [body, neck, head, crown, brim].map((q) => fillP(q, c)).join("") + fillP(strap, mix(c, INK, .5)) + "</g>";
}
const WV = (a = .3) => { const id = LL.uid("wb"); return `<pattern id="${id}" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(5)"><path d="M0 4Q7 2 13 4.6T26 4M0 17Q6 19 13 17T26 17M5 0Q3 7 5.6 13T5 26M18 0Q20 6 18 13T18 26" fill="none" stroke="${M.sackL}" stroke-width="2.4"/></pattern><rect x="-160" y="-160" width="1400" height="2240" fill="url(#${id})" opacity="${a}"/>`; };
const fires = (t, a = .3) => [0, .5].map((p) => { const u = (t * .31 + p) % 1; return glow(lerp(1500, -420, u), 900 + 120 * Math.sin(p * 9), 620, "#ff7a2c", a * Math.sin(Math.PI * u) * (.85 + .15 * Math.sin(t * 17 + p * 5))); }).join("");
const F = {
  // the plain burns: he runs past the fires, their light wanders over the cloth
  9(t, x) {
    // L04: they warn you .. C he runs on, his shadow in front of him is not a boy's; D she counts on it; E his back, right beside her face
    if (x.framing === "C") {
      const q = t - x.f0, st0 = stepOf(t, x) / 2, bob = 24 * Math.abs(Math.sin(Math.PI * st0 * 2)), k = 176, bx = 590 + 24 * Math.sin(q), by = 690 - bob, sw = 9 * Math.sin(st0 * Math.PI * 2);
      const b = PP.person({ who: "bro", x: bx, y: by, k, t, pose: "run", step: st0, stride: 2.5, bow: 30, yaw: 62, expr: "hurry", sweat: 1, look: [.9, .1], blink: 0, hands: { L: { at: [bx - .1 * k, by + 1.0 * k], z: .7, pose: "fist", aim: [-.5, -.8, .3] } } }), sk = H.sackEmpty(bx - .8 * k, by + .74 * k, 470, { kind: "tied", swing: 30 + sw });
      return P.run(t, { hut: 0, speed: 700, scroll: 2400 + 700 * q }).all({ runner: sk + b.front + b.hands });
    }
    if (x.framing === "D") { const { s, w } = sit(t, x), I = SK.inside(t, { step: s, back: .8 }), r = rosa(t, w, { x: 560, y: 960, k: 430, pose: "kneel", low: 1, yaw: -10, expr: "holdsBreath", look: [lerp(-.2, .8, rp(t, x.f0 + .3, x.f0 + .7)), -.4], blink: 0, hands: { L: { at: [430, 1820], z: .8, pose: "rest", aim: [.6, .7, .2] }, R: { at: [650, 1830], z: .8, pose: "rest", aim: [-.6, .7, .2] } } }); return I.all({ people: fires(t) + r.svg }); }
    if (x.framing === "E") { const { s, w } = sit(t, x), I = SK.inside(t, { step: s, lump: .4, glow: .9 }), r = rosa(t, w, { x: 800, y: 1060, k: 350, pose: "kneel", low: 1, yaw: -34, expr: LL.F("holdsBreath", "realizes", rp(t, x.f0 + .7, x.f0 + 1.2)), look: [-.9, -.3], blink: 0, hands: { L: { at: [645, 1650], z: .8, pose: "fist", aim: [.3, .9, .3] }, R: { at: [805, 1710], z: .8, pose: "fist", aim: [-.7, .55, .3] } } }); return I.back + I.holes + back(t, w, { x: 330, head: .12, z: 1.12 }) + WV(.26) + fires(t) + I.floor + r.svg + I.front; }
    const { s, w } = sit(t, x), dr = x.framing === "B" && x.cut !== "A3", D = [...x.cue.drum9];
    if (dr) { let hit = 0, n = 0; D.forEach((c, i) => { if (t >= c - .12 && t < c + .13) { hit = Math.max(hit, Math.sin(Math.PI * clamp((t - c + .12) / .25))); n = i % 2; } }); const L = n ? 0 : hit, R = n ? hit : 0, I = SK.inside(t, { step: s, back: 1, push: [[230, 850 + (n ? 200 : 0), 130, hit]] });
      const r = rosa(t, w, { x: 545 - 14 * hit, y: 880, k: 290, yaw: -52, roll: -4 * hit, pose: "kneel", expr: "drums", look: [-.9, -.1], talk: x.talk("L12", t), hands: { L: { at: [lerp(370, 268, L), lerp(960, 850, L)], z: .9, pose: "fist", aim: [-.8, -.55, .2] }, R: { at: [lerp(400, 275, R), lerp(1110, 1050, R)], z: 1.05, pose: "fist", aim: [-.85, -.45, .3] } } });
      return I.all({ people: fires(t) + r.svg }); }
    const a3 = x.cut === "A3", h = rp(t, x.cue.hold9, x.cue.hold9 + .3), I = SK.inside(t, { step: s, back: .75 }), r = rosa(t, w, { x: 560, y: 900, k: 270, pose: "hug", yaw: a3 ? -22 : 12, roll: 6 * h, expr: a3 ? "drums" : LL.F("puzzled", "holdsBreath", h), look: a3 ? [-.7, -.4] : [.75, -.35], blink: a3 ? undefined : 0, talk: x.talk("L12", t) });
    return I.all({ people: fires(t) + r.svg });
  },
  10(t, x) {
    const { s, w } = sit(t, x), c = x.cue, sh = t > c.shake10 ? 1 : .35;
    if (x.framing === "A") { const I = SK.inside(t, { step: s, push: [[860, 860, 170, rp(t, x.t0 + .1, x.t0 + .45) * (.7 + .3 * Math.sin(t * 24))]] }), r = rosa(t, w, { x: 430, y: 1050, k: 345, pose: "kneel", low: 1, hands: { L: { at: [325, 1700], z: .8, pose: "fist", aim: [.6, .7, .3] }, R: { at: [508, 1720], z: .8, pose: "fist", aim: [-.6, .7, .3] } }, yaw: 16, headYaw: 18, expr: LL.F("holdsBreath", "terror", rp(t, x.f1 - .3, x.f1)), look: [.95, -.05], blink: 0 }); return I.all({ people: fires(t) + r.svg }); }
    if (x.framing === "B") { const u = rp(t, c.teeth10 - .02, c.teeth10 + .12), [dx, dy] = shakeOf(t, 16 * sh), op = .55 + .45 * Math.sin((t - c.teeth10) * 17), I = SK.inside(t, { step: s, push: [[800, 830, 300, 1]] }), jx = lerp(1120, 700, u) + dx * 1.6, jy = 830 + dy * 1.4;
      const r = rosa(t, w, { x: 235 - 20 * u, y: 1010, k: 330, yaw: 34, roll: -12 * u, expr: "terror", look: [.95, -.3], blink: 0, pose: "kneel", low: 1, talk: x.talk("L13", t) * 0 + x.talk("L14", t), hands: { L: { at: [150, 1420], z: .8, pose: "fist", aim: [.2, -.9, .3] }, R: { at: [lerp(420, 330, u), 1400], z: .9, pose: "spread", view: "palm", aim: [.4, -.9, .2], palm: "away" } } });
      return moved(I.back + I.holes + SK.hole(jx + 170, jy + 10, 235, t, { ry: 190, view: `<rect width="1080" height="1920" fill="#07060c"/>`, seed: 5 }) + SK.jaws(jx + 40, jy, 1.62, t, { open: clamp(op), flip: true, a: -4 + 5 * Math.sin(t * 21) * sh }) + fires(t) + I.floor + r.svg + I.front, dx * .5, dy * .5, .6 * Math.sin(t * 19) * sh); }
    const [dx, dy] = shakeOf(t, 10), u = rp(t, c.throw10 - .05, c.throw10 + .22), I = SK.inside(t, { step: s, push: [[170, 1000, 260, u], [980, 700, 230, .6 + .4 * Math.sin(t * 22)]] }), r = rosa(t, w, { x: lerp(620, 430, u) + dx, y: lerp(820, 1010, u) - 60 * Math.sin(Math.PI * u) + dy, k: 285, pose: "tumble", side: "R", kick: 1, roll: -8 + 6 * Math.sin(t * 9), expr: "terror", look: [.8, -.2], blink: 0, talk: x.talk("L14", t) });
    return moved(I.all({ behind: SK.hole(900, 640, 130, t, { seed: 5, view: `<rect width="1080" height="1920" fill="#07060c"/>` + SK.jaws(1000, 650, .85, t, { open: .5 + .5 * Math.sin(t * 19), flip: true }) }), people: r.svg }), dx * .4, dy * .4, 1.2 * Math.sin(t * 15));
  },
  11(t, x) {
    const { s, w } = sit(t, x), c = x.cue;
    if (x.framing === "A") { const gone = rp(t, c.kick11, c.kick11 + .2), k = clamp((t - c.kick11) / .5), jolt = t > c.kick11 ? Math.sin(k * 14) * (1 - k) * 46 : 0, [dx, dy] = shakeOf(t, t < c.kick11 ? 11 : 0), I = SK.inside(t, { step: s, push: [[820, 830, 280, 1 - .8 * gone]] });
      const r = rosa(t, w, { x: 215, y: 1010, k: 330, yaw: 36, roll: -10 + jolt * .2, expr: "terror", look: [.95, lerp(-.2, .3, gone)], blink: 0, pose: "kneel", low: 1, hands: { L: { at: [120, 1420], z: .8, pose: "fist", aim: [.2, -.9, .3] }, R: { at: [350, 1400], z: .9, pose: "spread", view: "palm", aim: [.4, -.9, .2], palm: "away" } } }), jx = 720 + dx * 1.6 + 700 * gone, jy = 830 + dy + 900 * gone * gone;
      return moved(I.back + I.holes + SK.hole(870, 830, 215, t, { ry: 180, seed: 5, view: `<rect width="1080" height="1920" fill="${mix(N.top, "#000000", .3)}"/><circle cx="905" cy="770" r="${44 * gone}" fill="${N.moon}"/>` }) + SK.beam([870, 860, 90], [330, 1500, 190], t, gone * .8) + (gone < 1 ? SK.jaws(jx + 40, jy, 1.55, t, { open: .25 + .3 * Math.sin(t * 20) + gone * .6, flip: true, a: -4 + 26 * gone }) : "") + I.floor + r.svg + I.front, jolt * .8, -Math.abs(jolt) * .7, jolt * .05); }
    if (x.framing === "C") { const I = SK.inside(t, { step: s, back: 1 }), wd = .5 + .5 * Math.sin(t * 3), r = rosa(t, w, { x: 640, y: 900, k: 275, pose: "hug", yaw: 30, headYaw: 10, expr: "sorry", wind: .35 + .2 * wd, windX: -1, look: [.85, -.45] }); return I.all({ behind: SK.hole(905, 640, 135, t, { seed: 5 }), people: SK.beam([890, 660, 66], [640, 1080, 170], t, .75) + r.svg }); }
    const u = rp(t, c.hands11 - .1, c.hands11 + .75), an = rp(t, c.anger11, c.anger11 + .25), y = 940, k = 330, mx = 540, I = SK.inside(t, { step: s, back: .4 }), hd = (g) => ({ at: [mx + g * (lerp(.44, .7, u) + .42 * Math.sin(Math.PI * u)) * k, y + lerp(.08, 1.98, u) * k], z: lerp(.35, .6, u), pose: u < .4 ? "cover" : u < .8 ? "relax" : "fist", aim: [g * (Math.sin(Math.PI * u) - .2 * (1 - u) + .06 * u), lerp(-.95, 1, u), .25], palm: [-g * .9, 0, .1], pole: [g * .8, 1, -.1] });
    const r = rosa(t, w, { x: mx, y, k, pose: "kneel", low: 1, yaw: lerp(4, -24, an), roll: 4 * (1 - u), expr: an > 0 ? LL.F("realizes", "anger", an) : LL.F("terror", "realizes", u), look: [lerp(.6, -.8, an), lerp(.3, -.25, an)], blink: 0, talk: x.talk("L15", t), hands: { L: hd(-1), R: hd(1) } });
    return I.all({ behind: SK.hole(905, 520, 125, t, { seed: 5 }), people: SK.beam([890, 540, 62], [560, 1300, 230], t, .55) + r.svg });
  },
  12(t, x) {
    const { s, w } = sit(t, x), c = x.cue;
    if (x.framing === "A") { const I = SK.inside(t, { step: s, lump: .4, glow: .9 }); return I.back + I.holes + back(t, w, { x: 440, head: .12 + .05 * Math.sin(t * 1.1), z: 1.12 }) + WV(.26) + I.floor + I.front; }
    const u = rp(t, c.got12, c.got12 + .9), I = SK.inside(t, { step: s, back: .55 }), r = rosa(t, w, { x: 570, y: 900, k: 285, pose: "hug", yaw: lerp(-28, 4, u), roll: 4 * u, expr: LL.F("anger", "understands", u), look: [lerp(-.85, .1, u), lerp(-.25, .35, u)], blink: t > c.got12 + 1.2 && t < c.got12 + 1.35 ? 1 : 0 });
    return I.all({ behind: SK.hole(905, 560, 125, t, { seed: 5 }), people: SK.beam([890, 580, 62], [600, 1260, 210], t, .6) + r.svg });
  },
  13(t, x) {
    const { s, w } = sit(t, x), c = x.cue;
    if (x.framing === "A") { const I = SK.inside(t, { step: s, back: .6 }), r = rosa(t, w, { x: 560, y: 900, k: 330, pose: "hug", yaw: -14, tear: .8 * rp(t, x.t0 + .1, x.t0 + .5), expr: "still", look: [-.5, -.5], talk: x.talk("L18", t) }); return I.all({ behind: SK.hole(905, 520, 125, t, { seed: 5 }), people: SK.beam([890, 540, 62], [580, 1300, 220], t, .6) + r.svg }); }
    const p = rp(t, c.press13, c.press13 + .55), q = p * (.86 + .14 * Math.sin(t * 13) * (1 - rp(t, x.t1 - .8, x.t1))), k = 262, r = rosa(t, w, { x: 700, y: 985, k, straps: false, pose: "push", side: "L", press: .35 + .6 * q, expr: "pleading", look: [-.8, -.4], talk: x.talk("L18", t) }), so = r.at.soleL ?? [240, 1300], I = SK.inside(t, { step: s, push: [[so[0] - 20, so[1], 230, q]] });
    return I.all({ behind: SK.hole(905, 520, 125, t, { seed: 5 }), people: SK.beam([890, 540, 62], [690, 1300, 220], t, .6) + r.svg });
  },
  14(t, x) {
    const { s, w } = sit(t, x), c = x.cue, up = rp(t, c.lift14, c.lift14 + .5);
    if (x.framing === "A") { const d = rp(t, c.sink14, c.sink14 + 1.5), I = SK.inside(t, { step: s, lump: .4, glow: .9 }); return I.back + I.holes + back(t, w, { x: 440, head: d, z: 1.12 }) + WV(.26) + I.floor + I.front; }
    const dy = -44 * Math.sin(Math.PI * clamp((t - c.lift14) / .8)) - 10 * up, k = clamp((t - c.knock14) / .25), I = SK.inside(t, { step: s, back: .8 }), r = rosa(t, w, { x: 550, y: 900, k: 285, pose: "hug", yaw: -10 + 34 * rp(t, c.knock14 + .1, c.knock14 + .5), expr: LL.F("listens", "puzzled", rp(t, c.knock14, c.knock14 + .4)), look: [lerp(-.6, .9, rp(t, c.knock14 + .05, c.knock14 + .3)), lerp(-.4, .35, up)] });
    return moved(I.all({ behind: SK.hole(905, 560, 125, t, { seed: 5 }), people: SK.beam([890, 580, 62], [600, 1260, 210], t, .6) + r.svg }), 5 * Math.sin(k * Math.PI), dy);
  },
  15(t, x) {
    const { s, w } = sit(t, x), u = rp(t, x.cue.side15, x.cue.side15 + .7), I = SK.inside(t, { step: s, back: .3, lump: 1 }), r = rosa(t, w, { x: 520, y: 900, k: 470, pose: "kneel", low: 1, yaw: lerp(-4, 10, u), expr: LL.F("asks", "understands", u), look: [lerp(-.35, .95, u), lerp(-.45, .4, u)], blink: 0, talk: x.talk("L20", t), hands: { L: { at: [405, 1850], z: .8, pose: "rest", aim: [.6, .7, .2] }, R: { at: [630, 1860], z: .8, pose: "rest", aim: [-.6, .7, .2] } } });
    return I.all({ people: SK.beam([1010, 120, 90], [560, 1300, 420], t, .5) + r.svg });
  },
};
export const draw = (n, t, x) => F[n](t, x);
