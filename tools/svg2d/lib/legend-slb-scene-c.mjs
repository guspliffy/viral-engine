// El Silbón, pictures 16 to 21: the curse, the height, his face, Papa's shirt. Opus 5.6, 30 Dec 2026. Every shot: STORY.md, ACTING.md.
import { LL, PP, H, P, SK, GI, G, M, N, INK, lerp, clamp, mix, cam, push, glow, rp, P_, all, dog, stepOf, st, fillP, moved, ash, hash } from "./legend-slb-kit.mjs";
export const HAS = [16, 17, 18, 19, 20, 21];
const rosa = (t, w, o) => { const p = P_("rosa", o.x, o.y, o.k, t, { hem: true, ...o }); return { ...p, svg: SK.ride(p.front + p.hands, w, .75) }; };
// the old blanket lies in a thick fold over the hem: the shirt stands IN the cloth, it doesn't float
const fold21 = (a, b, t) => { const y = Math.max(a[1], b[1]) + 6, x0 = a[0] - 70, x1 = b[0] + 60, top = LL.smooth([[x0, y + 46], [lerp(x0, x1, .14), y + 2], [lerp(x0, x1, .3), y - 34], [lerp(x0, x1, .5), y - 26 + 2 * Math.sin(t)], [lerp(x0, x1, .68), y - 38], [lerp(x0, x1, .86), y + 4], [x1, y + 50]], 6), bas = mix(mix(M.sack, M.sackS, .62), INK, .28); return `<path d="M${top.map((p) => p.map(Math.round).join(" ")).join("L")}Q${Math.round((x0 + x1) / 2)} ${Math.round(y + 96)} ${Math.round(x0)} ${Math.round(y + 46)}Z" fill="${bas}"/>` + fillP(st(top, 9), INK, .95) + [.24, .42, .6, .76].map((u, i) => fillP(st(LL.smooth([[lerp(x0, x1, u), y - 24 + 6 * i % 9], [lerp(x0, x1, u) + 16 - 9 * i, y + 8], [lerp(x0, x1, u) + 44 - 22 * i, y + 40]], 5), 6), INK, .6)).join(""); };
const F = {
  16(t, x) {   // one picture, no cut: the shadow goes over the whole wall and doesn't end
    const s = stepOf(t, x), u = (t - x.t0) / (x.t1 - x.t0), cx = lerp(960, 330, u ** 1.1), hgt = lerp(1230, 3900, u ** 1.5), foot = 1560 + 200 * u, sh = GI.shadowBody((a, v) => [cx - a * hgt * .3 + 10 * Math.sin(t * 1.2 + v * 4), foot - v * hgt], { step: s / 2 });
    const cv = rp(t, x.cue.cover16, x.cue.cover16 + .4), lk = lerp(.95, -.95, clamp((u - .12) / .8)), Mm = P_("mom", 560, 1290, 205, t, { pose: "sit", yaw: lerp(24, -22, u), expr: "momListens", look: [lk, -.75], blink: 0, hands: { R: { free: true }, L: { at: [505, 1700], z: .5, pose: "rest", aim: [-.2, .9, .3] } } }), K = P_("kid", 420, 1455, 158, t, { pose: "sit", yaw: lerp(18, -14, u), expr: "covered", cover: cv > .6, look: [lk, -.75], blink: 0 }), m = K.at.mouth, w = [lerp(600, m[0] + 74, cv), lerp(1640, m[1] + 24, cv)];
    const a = PP.bigArm({ who: "mom", from: [Mm.at.shoulderR[0] - 6, Mm.at.shoulderR[1] + 14], el: [Mm.at.shoulderR[0] + 26, Mm.at.shoulderR[1] + 150], to: w, w: 46, len: 104, side: -1, ang: lerp(230, 194, cv), pose: "cover", t });
    return push(H.cane(t, { shadow: sh, shadowA: .92, floorDark: .7 * Math.sin(Math.PI * clamp(u * 1.1)) }).all({ people: Mm.front + Mm.hands + K.front + K.hands + a.svg }), u, 1.02, 1.16, [500, 1100]);
  },
  17(t, x) {
    const s = stepOf(t, x), w = SK.swayOf(s, t);
    if (x.framing === "A") { const u = rp(t, x.cue.creep17, x.cue.creep17 + 1.9), I = SK.inside(t, { step: s, lump: .5 }), hx = 850, hy = 760, r = rosa(t, w, { x: lerp(350, 595, u), y: lerp(960, 800, u), k: 285, pose: "peep", side: "R", low: 1, wind: u, windX: -1, expr: LL.F("still", "puzzled", u), look: [.95, -.1], talk: 0 }); return I.all({ behind: SK.hole(hx, hy, 150, t, { seed: 5 }), people: SK.beam([hx - 10, hy + 10, 84], [390, 1400, 210], t, .85) + r.svg }); }
    const q = t - x.f0, sc = 95 * q + 40, dz = sc / 12.9, wk = stepOf(t, x) / 2;                         // far below: the shadow of a man with a hat, as long as a river
    const map = (a, v) => { const q = Math.max(0, v) ** .86; return [lerp(800, 400, q) + 6 * Math.sin(q * 5 + t) - a * lerp(520, 330, q), lerp(1690, 640, q)]; }, sh = fillP(GI.shadowBody(map, { step: wk }), "#050a18", .72), dp = P.highAt(12 - 1.2 * Math.sin(q), 62 - dz * .2, 0), d = dog("d17", { x: 0, y: 0, k: .75, yaw: -40, script: [{ at: 0, do: "run", dist: 4000, enter: true, exit: true }] }), h = d.at(q).head ?? [0, 0];
    const fall = rp(t, x.f0, x.f0 + .5), r = P_("rosa", 985, 1230, 640, t, { yaw: -48, pitch: 12, roll: -8, wind: 1, windX: 1, expr: "breathless", look: [-.75, .8], blink: 0, legs: false, still: .7 });
    return cam(P.high(t, { scroll: sc }).all({ shadow: sh, dog: moved(d.svg(q, { shadow: false }), dp[0] - h[0], dp[1] - h[1]) }), [540, 960], lerp(1.22, 1.03, fall)) + ash(t, { n: 26, v: -1.6, near: true, a: .6 }) + SK.frame(t, { cx: 520, cy: 880, rx: 545, ry: 860 }) + r.front + r.hands;
  },
  18(t, x) {
    const s = stepOf(t, x), wh = rp(t, x.cue.whistle18 - .25, x.cue.whistle18 + .1);
    if (x.framing === "A") {   // from outside: a small face in a torn hole, and it looks up
      const u = rp(t, x.cue.up18, x.cue.up18 + .8), r = P_("rosa", 545, lerp(985, 960, u), 560, t, { yaw: lerp(-24, 8, u), pitch: lerp(12, -9, u), wind: 1, windX: 1, expr: LL.F("breathless", "terror", u * .55), look: [lerp(-.6, .25, u), lerp(.7, -1, u)], blink: 0, legs: false, hands: { L: { at: [215, 1390], z: 1.1, pose: "grip", aim: [-.2, .9, .3] }, R: { at: [880, 1360], z: 1.1, pose: "grip", aim: [.2, .9, .3] } } }), sky = LL.gradV(-200, 2100, [[0, "#120c18"], [1, "#0b0810"]]);
      return cam(sky + r.front, [540, 960], 1) + SK.frame(t, { cx: 540, cy: 960, rx: 440, ry: 610, seed: 5 }) + r.hands + glow(560, -120, 1300, G.rim, .28) + ash(t, { n: 34, near: true });
    }
    const big = x.framing === "B";
    if (big) {   // a face as long as a door
      const u = clamp((t - x.c0) / (x.c1 - x.c0)), last = x.cut === "B2", k = 1.62, turn = lerp(-.15, -.75, last ? rp(t, x.c0 + .7, x.c0 + 2) : 0), g = GI.giant(0, 0, k, { t, step: s / 2, purse: last ? 1 : lerp(.25, 1, rp(t, x.c0 + .1, x.c0 + .5)), turn, roll: last ? 12 : 6, look: [turn, lerp(.2, .8, last ? rp(t, x.c0 + .6, x.c0 + 1.6) : .5)], blink: last && t > x.c1 - .75 ? Math.sin(Math.PI * clamp((t - x.c1 + .75) / .35)) : 0 }), a = g.at.crown, ox = 540 - (a[0] + 10), oy = lerp(130, 60, u) - a[1] - 120 * (last ? 1 : 1 - u);
      return P.faceSky(t).all({ face: moved(g.svg, ox, oy + 60) });
    }
    const u = clamp((t - x.f0) / (x.f1 - x.f0)), g0 = 966, y0 = 985; let g = GI.giant(606, y0 + 34, .95, { t, step: s / 2, purse: wh, hole: ([a, b]) => { const q = P_("rosa", a - 2, b + 6, 62, t, { yaw: 24, expr: "terror", look: [.4, -.9], legs: false, still: 0 }); return q.front; } }); const h = g.at.holeC;
    const rf = P_("rosa", 14, 16, 78, t, { yaw: 24, expr: "terror", look: [.5, -.9], legs: false }), inv = `<g transform="translate(${g.at.holeC[0] * 0} 0)"></g>`; void inv; void rf; void h; void g0;
    const d = dog("d18", { x: 880, y: 1862, k: 1.5, yaw: -50, script: [{ at: 0, do: "run", dist: 60, enter: true }, { at: .7, do: "lookUp", dur: 9 }, { at: .9, do: "bark", n: 9 }] });
    return cam(P.giantGround(t, { scroll: 26 * (t - x.f0) }).all({ giant: g.svg, dog: d.svg(t - x.f0) }), [540, lerp(1240, 960, LL.ss(clamp(u * 1.5)))], lerp(1.5, 1.0, LL.ss(clamp(u * 1.5))));
  },
  19(t, x) {
    const s = stepOf(t, x), w = SK.swayOf(s, t), u = rp(t, x.cue.back19, x.cue.back19 + .7), q = x.at("L24"), I = SK.inside(t, { step: s, lump: .9, glow: .5 }), r = rosa(t, w, { x: lerp(560, 300, u), y: 985 - 34 * Math.sin(Math.PI * u), k: 232, pose: "hug", yaw: lerp(20, 34, u), roll: -5 * u, expr: LL.F("terror", "smallVoice", rp(t, q - .5, q)), look: [.8, -.75], blink: t > q - .4 && t < q - .25 ? 1 : 0, talk: x.talk("L24", t) });
    return I.all({ behind: SK.hole(840, 420, 165, t, { seed: 5 }), people: SK.beam([820, 450, 90], [470, 1500, 250], t, .7) + r.svg });
  },
  20(t, x) {
    const s = stepOf(t, x), w = SK.swayOf(s, t), c = x.cue;
    if (x.framing === "B") { const u = rp(t, x.voEnd("L25") - .35, x.voEnd("L25") + .45), I = SK.inside(t, { step: s, lump: .9, glow: .35 }), r = rosa(t, w, { x: 440, y: 900, k: 400, pose: "kneel", low: 1, tear: .8, yaw: lerp(18, 34, u), expr: LL.F("smallVoice", "still", u), look: [lerp(.75, .95, u), lerp(-.8, .45, u)], blink: 0, hands: { L: { at: [365, 1740], z: .8, pose: "rest", aim: [.6, .7, .2] }, R: { at: [520, 1750], z: .85, pose: "rest", aim: [-.6, .7, .2] } } }); return I.all({ people: glow(1000, 200, 900, G.light, .3) + r.svg }); }
    const dk = rp(t, c.dark20, c.dark20 + .4), e = rp(t, c.eye20 - .25, c.eye20 + .45), bl = Math.sin(Math.PI * clamp((t - c.blink20) / .55)) ** .7, I = SK.inside(t, { step: s, near: false, blanket: false, glow: 1 - .7 * dk }), hx = 540, hy = 850, r = 430;
    const v = `<rect x="-200" y="-200" width="1500" height="2300" fill="${mix(N.top, "#000000", .4 + .5 * dk)}"/>` + (dk < 1 ? `<circle cx="640" cy="640" r="90" fill="${N.moon}" opacity="${1 - dk}"/>` : "") + (e > 0 ? moved(GI.eye(hx, hy + 30, .92, { t, blink: Math.max(bl, 1 - clamp(e * 1.6)), look: [.12 * Math.sin(t * .7), .25], wet: .9, tear: clamp((t - c.blink20 - .5) / 2.4), roll: -3 }), 0, lerp(-900, 0, e)) + `<rect x="-200" y="-200" width="1500" height="2300" fill="#0a0507" opacity="${(.86 * (1 - e) ** .6).toFixed(2)}"/>` : "");
    return I.back + I.holes + SK.hole(hx, hy, r, t, { ry: 400, seed: 5, view: v, flaps: .55, light: mix(N.moon, G.light, dk) }) + glow(540, 900, 900, G.light, .16 * e) + I.front;
  },
  21(t, x) {   // the beam comes back: sleeve, patch, buttons, hat. Nothing moves by itself
    const s = stepOf(t, x), w = SK.swayOf(s, t), c = x.cue, L = c.lit21, k = .92, X = 690, Y = 905, A = (n) => SK.shirtAt(X, Y, k, n), T0 = [[L[0] - .3, A("cuffR"), 150], [L[0] + .45, [A("patch")[0] - 12, A("patch")[1] + 20], 175], [L[1] + .1, A("button3"), 215], [L[2] + .15, [A("button1")[0] + 30, A("button1")[1] + 60], 330], [L[3], [A("button0")[0] + 20, A("button0")[1] - 20], 420]];
    let i = 0; while (i < T0.length - 2 && t > T0[i + 1][0]) i++; const u = LL.ss(clamp((t - T0[i][0]) / (T0[i + 1][0] - T0[i][0]))), p = [0, 1].map((j) => lerp(T0[i][1][j], T0[i + 1][1][j], u)), rad = lerp(T0[i][2], T0[i + 1][2], u);
    const tl = t > c.tilt21 ? 1 - Math.exp(-(t - c.tilt21) * 5) * Math.cos((t - c.tilt21) * 9) : 0, to = rp(t, c.touch21, c.touch21 + .5) - rp(t, c.touch21 + .95, c.touch21 + 1.4), tn = rp(t, c.turn21, c.turn21 + .9), I = SK.inside(t, { step: s, lump: 0, glow: .8 });
    const pt = [A("cuffL")[0] + 40, A("cuffL")[1] - 90], r = P_("rosa", 262, 975, 262, t, { hem: true, pose: "hug", yaw: lerp(30, 42, tn), headYaw: 12 * tn, expr: LL.F("followsLight", "lastLook", rp(t, L[3] - .4, L[3] + .4)), look: [lerp(.9, .85, tn), lerp(clamp((p[1] - 1000) / 500, -.6, .8), -.55, tn)], blink: t > c.turn21 + .2 && t < c.turn21 + .36 ? 1 : 0, still: .7, hands: to > .02 ? { R: { at: [lerp(415, pt[0], to), lerp(1355, pt[1], to)], z: .9, pose: "point", aim: [.95, lerp(.3, -.1, to), .2], palm: "down" }, L: { at: [385, 1375], z: .95, pose: "rest", aim: [.8, .5, .2], palm: "down" } } : undefined });
    const sh = SK.shirt(X, Y, k, t, { lit: [p[0], p[1], rad, rad * 1.18, 1], tilt: -3 * tl - .5, hat: [-26 * tl, 26 * tl, -17 * tl] }), hx = 330, hy = 300;
    return I.all({ behind: SK.hole(hx, hy, 150, t, { seed: 5 }), people: SK.ride(sh + fold21(A("cuffL"), A("cuffR"), t), w, .5) + SK.beam([hx + 8, hy + 16, 82], [p[0], p[1], rad * .92], t, 1) + SK.ride(r.front + r.hands, w, .5) + glow(p[0], p[1], rad * 1.8, "#ff9a78", .16) });
  },
};
export const draw = (n, t, x) => F[n](t, x);
