// The doll in the hut: THE FILM, shots 19-33 (out of the hearth, she feeds them, the last morning, the boy goes, frame 0 again). SB (Opus 5.6), 23 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, light). x = the board's kit (board.mjs header): x.s, x.framing, x.f0, x.word, x.talk, x.knocks are read. The board does mood, grade, vignette, grain, captions.
//   SHOT[n](t, x) = one shot; every number is typed from SHOT-SPEC in seconds inside the shot (x.s) or hangs on a word / knock.
//   she({ x, y, k, ...doll options })   stage 4 with her light: lit from the right below by her embers, one moon rim at the left.
//   feedArm({ grip, from, via, k, ang, load, len, spoonAng })  -> svg: her black arm from outside the frame, mitten, spoon in it.
//   mouthFrame({ t, drop 0..1, lip px })   27B: her mouth round the picture: cloth lip above, tines left and right of his cheeks.
// Pure functions of their numbers. No random, no clock.
// ===================================================================
import * as TU from "./legend-tu-look.mjs";
import * as TP from "./legend-tu-plan.mjs";
import * as TH from "./legend-tu-hut.mjs";
import * as TY from "./legend-tu-yard.mjs";
import * as TR from "./legend-tu-props.mjs";
import * as PP from "./legend-tu-people.mjs";
import { doll, sackHead, mitt, strawTube, strawPal, sackFace, looseStraw, curve } from "./folklore/cast/tuntschi.mjs";
import { tableFrame, tk, seg, go, ex, ease, looseBits } from "./legend-tu-scene-a.mjs";
const { M, E, INK, clamp, lerp, mix, uid } = TU, V = TP.VIEWS, D2R = Math.PI / 180, f1 = (v) => Math.round(v * 10) / 10;
const rnd = (a, b = 0) => { const s = Math.sin(a * 91.7 + b * 217.3 + 2.9) * 43758.5453; return s - Math.floor(s); };
const pulse = (t, a, d) => (t < a || t > a + d ? 0 : 1 - (t - a) / d), hz = (t, f, ph = 0) => Math.sin(t * f * Math.PI * 2 + ph);
const G = (tr, s) => `<g transform="${tr}">${s}</g>`, push = (z, at, body, dx = 0, dy = 0) => G(TP.push(z, at, dx, dy), body), al = (a, s) => (a >= .995 ? s : a <= .005 ? "" : `<g opacity="${f1(a * 100) / 100}">${s}</g>`);
const P = (view, w) => { const [x, y, k] = V[view].people[w]; return { x, y, k }; }, parts = (p) => p.back + p.front + p.hands;
const RIM = { side: 1, rim: E.moonRim, rimSide: -1 }, she = (o) => doll({ stage: 4, light: RIM, ...o, ember: (o.ember ?? .8) + .35 * (o.talk ?? 0) });
const EMB = (from, a = .34) => ({ from, col: E.ember, a });
// embers that rise from her: few, seeded, for a phone
const sparks = (t, [x0, y0, x1, y1], n = 9, seed = 1, h = 420) => { let s = ""; for (let i = 0; i < n; i++) { const per = 1.6 + 1.5 * rnd(i, seed), u = (t / per + rnd(i, seed + 1)) % 1, x = lerp(x0, x1, rnd(i, seed + 2)) + 26 * hz(t, .5, i * 2), y = lerp(y0, y1, rnd(i, seed + 3)) - h * u, a = Math.min(1, u * 6) * (1 - u), r = 3.5 + 5 * rnd(i, seed + 4); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * (1.2 - .5 * u))}" fill="${i % 3 ? E.ember : E.emberL}" opacity="${f1(a * 10) / 10}"/>`; } return s; };
const glow = (x, y, rx, ry, a, c = E.ember) => { const id = uid("gl"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="1"/><stop offset=".5" stop-color="${c}" stop-opacity=".38"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#${id})" opacity="${f1(a * 100) / 100}"/>`; };
// two ember eyes alone in the dark: open 0 a line .. 1 round
const eyes = (L, r, open, a = 1, look = [0, 0]) => L.map(([x, y]) => glow(x, y, r * 3.2, r * 3.2, .5 * a * open, E.ember) + `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(Math.max(2.5, r * open))}" fill="${E.emberD}" opacity="${a}"/><ellipse cx="${f1(x + look[0] * r * .3)}" cy="${f1(y + look[1] * r * .3)}" rx="${f1(r * .72)}" ry="${f1(Math.max(2, r * .72 * open))}" fill="${E.ember}" opacity="${a}"/><circle cx="${f1(x + look[0] * r * .35)}" cy="${f1(y + look[1] * r * .35)}" r="${f1(r * .34 * open)}" fill="${E.emberCore}" opacity="${a}"/>`).join("");
const hutFrame = (R, mid = "", front = "", z = 1, at = [540, 960], dx = 0, dy = 0) => push(z, at, R.back + mid + R.table + R.things + R.front + front + R.light, dx, dy);

// ---------------------------------------------------------------- her arm from outside the frame, with or without the spoon
export function feedArm({ from, via = [], at, ang = 180, pose = "grip", hk = 190, k = 420, flip = false, spoon = null, t = 0, ember = .8, seed = 5, light = 1, w = 1, thing = "" }) {
  const T = strawTube({ pts: [from, ...via, at], w: [.2, .2, .19, .17, .15, .13].map((v) => v * k * w), k, pal: strawPal(4), seed, ties: [.3, .62, .84], light, ember, rim: E.moonRim, max: 200, double: true, t }), H = mitt({ x: at[0], y: at[1], ang, k: hk, pose, stage: 4, flip, light }), g = H.at.grip;
  const sp = spoon ? TR.spoon({ x: g[0], y: g[1], t, ...spoon }) : null; return { svg: T.svg + (sp ? sp.svg : "") + thing + H.svg, arm: T.svg, hand: H.svg, spoon: sp, at: H.at };
}
// a person against the open door: a dark shape, a bright hard edge round it (u 0 = as he is .. 1 = full morning behind him)
const backlit = (svg, u) => { if (u < .02) return svg; const id = uid("bl"), c = lerp(1, .4, u); return `<filter id="${id}" filterUnits="userSpaceOnUse" x="150" y="700" width="800" height="1400" color-interpolation-filters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius="${f1(5 * u)}" result="d"/><feFlood flood-color="${E.sunRay}" flood-opacity="${f1(u * 100) / 100}"/><feComposite in2="d" operator="in" result="e"/><feColorMatrix in="SourceGraphic" type="matrix" values="${f1(c * 100) / 100} 0 0 0 ${f1(20 * u) / 1000} 0 ${f1(c * lerp(100, 92, u)) / 100} 0 0 ${f1(10 * u) / 1000} 0 0 ${f1(c * 100) / 100} 0 ${f1(50 * u) / 1000} 0 0 0 1 0" result="k"/><feMerge><feMergeNode in="e"/><feMergeNode in="k"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`; };
const SHOT = {};
// ---------------------------------------------------------------- 19 HEARTH: hand, head, body
SHOT[19] = (t, x) => {
  const s = x.s, R = TH.hut("HEARTH", { t, fire: 0, embers: 1, moon: 1, stage: 4 }), listen = seg(s, 2.5, 2.95) - .5 * seg(s, 3.3, 3.8);
  const [hx, hy, k] = tk(s, [[.3, [470, 1200, 215]], [1.0, [450, 1080, 250]], [1.25, [452, 1070, 254]], [1.9, [450, 760, 320]], [2.0, [452, 752, 322]], [2.6, [470, 600, 420]], [3.9, [470, 616, 428]]]), [bx, by, bw, bh] = tk(s, [[.5, [600, 1130, 130, 330]], [1.25, [640, 1010, 170, 440]], [2.0, [690, 640, 270, 840]], [2.7, [740, 430, 385, 1160]], [3.9, [740, 440, 390, 1160]]]);
  const L = tk(s, [[0, [400, 1290]], [.34, [300, 1452]], [.42, [292, 1470]], [1.3, [300, 1470]], [2.6, [190, 1500]]]), Rr = tk(s, [[.55, [700, 1330]], [1.0, [858, 1090]], [1.7, [900, 900]], [2.7, [955, 800]]]), out = seg(s, .05, .3);
  const D = she({ x: hx, y: hy, k, t, roll: tk(s, [[.3, -6], [1.1, 10], [2.6, 12], [3.0, 23], [3.9, 20]]), yaw: tk(s, [[.3, 0], [1.2, -12], [2.4, 6], [2.9, 22]]), pitch: lerp(4, 10, seg(s, 2, 2.7)), open: tk(s, [[.8, .3], [2.3, .42], [3, .3]]), look: tk(s, [[1.6, [0, .2]], [2.5, [.7, .7]]]), ember: lerp(.7, 1, listen), body: { x: bx, y: by, w: bw, h: bh, lean: -30 }, neck: { joint: [lerp(hx, bx, .5), Math.min(hy - k * .5, by) - k * tk(s, [[.8, .05], [2.6, .32]])] },
    L: { at: L, ang: tk(s, [[0, 60], [.4, 96], [2.6, 100]]), pose: s < .3 ? "open" : "flat", via: [[lerp(bx - bw * 1.25, L[0] - 40, .4), lerp(by, L[1], .42)]] }, R: { at: Rr, ang: 60, pose: "grip", via: [[bx + bw * 1.18, lerp(by, Rr[1], .5)]] } });
  const e = al(1 - seg(s, .3, .5), eyes([D.at.eyeL, D.at.eyeR], 15, seg(s, .12, .4)));
  const hx2 = 3 * hz(s, 7.5) * seg(s, 1.2, 1.6), pot = { x: 640 + hx2, y: 1400 + tk(s, [[0, 70], [1.4, 0], [3.9, -10]]) + 3 * hz(s, 9), r: 128 }, pt = TR.pot({ ...pot, fill: 0, tilt: 12, t });
  const m = PP.person("second", { x: 925, y: 1290 + 12 * seg(s, 1.4, 2.4), k: 325, t, yaw: -140, headYaw: -132, pitch: -14 * seg(s, .8, 2.2), lean: tk(s, [[1.2, 0], [2.4, 5]]), thin: .7, expr: ex(s, [[0, "terror"], [1.35, "shout"]]), talk: x.talk("L14", t), shake: .3, legs: false, light: EMB([400, 800], .4), rim: E.moonRim, hands: { L: { at: pt.at.earL, z: .95, pose: "grip", aim: [-.5, -.4, .3] }, R: { at: pt.at.earR, z: .7, pose: "grip", aim: [-.6, -.3, .2] } } });
  const body = al(seg(s, .1, .42), D.back + D.neck + D.body + D.armR + (s < .7 ? "" : D.armL) + D.head) + (s < .7 ? al(out, D.armL) : "") + al(out, D.handL) + al(seg(s, .1, .42), D.handR) + e;
  const dust = s > .36 && s < 1.1 ? looseStraw({ list: Array.from({ length: 7 }, (_, i) => [L[0] - 90 + 34 * i, L[1] + 60 - 150 * (s - .36) * rnd(i, 3) + 240 * (s - .36) ** 2, 46, 40 * i + 200 * s]), stage: 4, a: 1 - seg(s, .8, 1.1) }) : "";
  return hutFrame(R, glow(540, 420, 900, 700, .2, M.stoneL) + glow(540, 1150, 760, 700, .22 + .22 * seg(s, .3, 1.5)) + body + dust + sparks(t, [bx - 260, by + 300, bx + 200, by + 900], 11, 3), pt.svg + parts(m), lerp(1.05, 1, seg(s, 0, 2.6)), [540, 1300], 0, 7 * pulse(s, .38, .16));
};
// ---------------------------------------------------------------- 25 DARK: she rises behind them
SHOT[25] = (t, x) => {
  const s = x.s, k0 = x.knocks[0] - x.t0, R = TH.hut("DARK", { t, stage: 4, sun: .9 }), up = tk(s, [[k0 + .75, 0], [1.75, .62], [1.9, .64], [2.55, 1], [3, 1.02]]);
  const hx = lerp(560, 500, up), hy = lerp(1120, 640, up), k = lerp(230, 470, up), open = seg(s, .5, .85) * (1 - .9 * (pulse(s, 1.02, .1) > 0 ? 1 : 0)), bx = lerp(600, 690, up), by = lerp(1080, 500, up), show = seg(s, .75, 1.5), jump = pulse(t, x.knocks[0], .14) + pulse(t, x.knocks[1], .14) + pulse(t, x.knocks[2], .14);
  const D = she({ x: hx, y: hy, k, t, roll: lerp(2, 15, seg(s, 1.7, 2.6)), yaw: 4, pitch: 8, open: .35 + .3 * x.talk("L19", t), talk: x.talk("L19", t), look: [.05, .5], ember: lerp(.3, .95, show), body: { x: bx, y: by, w: lerp(170, 350, up), h: 1250 }, neck: { joint: [lerp(hx, bx, .5) , by - .5 * k * up] }, L: { at: [lerp(330, 190, up), lerp(1500, 1270, up)], ang: 98, via: [[lerp(380, 215, up), lerp(1260, 850, up)]] }, R: { at: [lerp(840, 930, up), lerp(1500, 1250, up)], ang: 84, via: [[lerp(830, 1010, up), lerp(1260, 860, up)]] } });
  const e = al(1 - seg(show, .5, 1), eyes([D.at.eyeL, D.at.eyeR], .062 * k, open)), L = EMB([540, 700], .16 + .22 * show), hush = seg(s, 1.35, 1.7);
  const one = (w, o) => PP.person(w, { ...P("DARK", w), t, yaw: 180, legs: false, light: L, rim: mix(M.wall, E.ember, .25 + .6 * show), thin: .6, ...o });
  const m = one("master", { headYaw: 172, pitch: 15, y: 1400 + 10 * jump }), n = one("second", { headYaw: -172, y: 1400 + 10 * jump }), b = one("boy", { headYaw: 180, y: 1500 + 26 * hush, pitch: 8 * hush });
  return hutFrame(R, glow(540, 700, 800, 700, .22, M.stoneL) + glow(bx - 60, by + 420, 620, 620, .28 * show * up) + al(show, D.svg) + e + sparks(t, [300, 1100, 850, 1300], 9, 7, 520), m.svg + n.svg + b.svg, 1 + .05 * seg(s, 0, 3), [540, 760], 0, 5 * jump);
};
// ---------------------------------------------------------------- 27: over him, round him, past him
export function mouthFrame({ t = 0, drop = 1, quiver = 0 } = {}) {
  const lipY = lerp(330, 470, drop), n = 13, up = Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [-90 + 1260 * u, lipY + 150 * (2 * u - 1) ** 2 + (i % 2 ? 26 : -18) * (.6 + .7 * rnd(i, 3))]; }), w = uid("w"), d = curve([[-140, -160], [1220, -160], ...up.slice().reverse()], true, .06), c = M.sack, cs = M.sackS, cd = M.sackD;
  let g = "", fr = "", fold = "";
  // the tines: two on every side of his face, the inner ones lie along his cheeks
  for (const [x0, x1, len, wd] of [[70, 110, 1500, 78], [262, 268, 1370, 66], [818, 812, 1370, 66], [1010, 970, 1500, 78]]) { const q = Math.sign(x0 - 540), y0 = lipY - 60, y1 = lerp(lipY + 120, len, drop) + quiver * 4 * hz(t, 9, x0), xm = lerp(x0, x1, .5) + q * 22, sh = `M${x0 - wd} ${f1(y0)}Q${f1(xm - wd * .8)} ${f1(lerp(y0, y1, .55))} ${x1} ${f1(y1)}Q${f1(xm + wd * .8)} ${f1(lerp(y0, y1, .55))} ${x0 + wd} ${f1(y0)}Z`, hl = `M${f1(x0 - q * wd * .35)} ${f1(y0)}Q${f1(xm - q * wd * .32)} ${f1(lerp(y0, y1, .5))} ${f1(x1 - q * 4)} ${f1(lerp(y0, y1, .86))}`, dk = `M${f1(x0 + q * wd)} ${f1(y0)}Q${f1(xm + q * wd * .8)} ${f1(lerp(y0, y1, .55))} ${x1} ${f1(y1)}Q${f1(xm + q * wd * .1)} ${f1(lerp(y0, y1, .5))} ${f1(x0 + q * wd * .1)} ${f1(y0)}Z`;
    g += `<path d="${sh}" fill="${mix(E.tine, E.tineD, .3)}" stroke="${INK}" stroke-width="15" stroke-linejoin="round"/><path d="${dk}" fill="${mix(E.tineD, INK, .35)}"/><path d="${hl}" fill="none" stroke="${E.tineL}" stroke-width="9" stroke-linecap="round"/><path d="M${f1(lerp(xm, x1, .72))} ${f1(lerp(y0, y1, .84))}L${x1} ${f1(y1 - 8)}" stroke="${E.ember}" stroke-width="7" stroke-linecap="round" opacity=".75"/>`; }
  up.forEach((p, i) => { for (let j = 0; j < 2; j++) { const a = [p[0] + 40 * j - 10, p[1] - 6], l = 34 + 46 * rnd(i, 5 + j); fr += `M${f1(a[0])} ${f1(a[1])}l${f1(14 * (rnd(i, 8 + j) - .5))} ${f1(l)}`; } });
  for (let i = 0; i < 9; i++) { const X = 60 + 120 * i; fold += `M${X} ${f1(lipY - 30 + 120 * ((X - 540) / 600) ** 2)}Q${f1(X + (540 - X) * .06)} ${f1(lipY - 160)} ${f1(X + (540 - X) * .12)} ${f1(lipY - 270 - 60 * rnd(i, 4))}`; }
  return g + `<pattern id="${w}" width="17" height="17" patternUnits="userSpaceOnUse"><path d="M0 8.5H17M8.5 0V17" stroke="${cd}" stroke-width="3" opacity=".5"/></pattern><path d="${d}" fill="${c}" stroke="${INK}" stroke-width="17" stroke-linejoin="round"/>` + glow(540, lipY + 60, 620, 210, .5) + `<path d="${d}" fill="url(#${w})"/><path d="${curve([[-140, -160], [1220, -160], ...up.map((p) => [p[0], p[1] - 130 - 60 * Math.sin(p[0] * .006)]).reverse()], true, .1)}" fill="${cs}" opacity=".75"/><path d="${fold}" fill="none" stroke="${cd}" stroke-width="7" stroke-linecap="round" opacity=".9"/><path d="${fr}" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="${fr}" fill="none" stroke="${M.sackL}" stroke-width="6" stroke-linecap="round"/><path d="${curve(up, false, .06)}" fill="none" stroke="${E.ember}" stroke-width="6" opacity=".7"/>`;
}
const farHands = (t, u, dx = 0) => G(`translate(${f1(486 + dx)} 860) scale(.55)`, PP.fourHands({ t, u, light: .55 }).svg);
SHOT[27] = (t, x) => {
  const s = x.s, q = t - (x.f0 ?? x.t0);
  if (x.framing === "B") {   // his face between the tines
    const drop = tk(q, [[0, .12], [.36, 1.04], [.44, 1], [2, 1]]), br = hz(q, .9), R = E.mouth;
    const b = PP.person("boy", { x: 540, y: 1020 + 6 * br, k: 600, t, yaw: 0, headYaw: 2 * hz(q, .5), roll: 1.5 * hz(q, .9, 1), pitch: -5, thin: .5, legs: false, idle: .3, blink: 0, expr: ex(q, [[0, "eyesShut"], [.5, "terror"]], .16), look: [0, -.55], tear: .3 * seg(q, .6, 1.2), light: EMB([540, 200], .36), rim: E.ember });
    return push(1 + .05 * seg(q, 0, 1.3), [540, 1000], `<rect x="-120" y="-120" width="1320" height="2160" fill="${mix(R, M.wall, .4)}"/>` + glow(540, 560, 900, 900, .55, E.emberD) + parts(b) + mouthFrame({ t, drop, quiver: seg(q, .4, .6) }) + sparks(t, [120, 1500, 960, 1900], 8, 5, 700), 0, 9 * pulse(q, .38, .12));
  }
  if (x.framing === "C") {
    if (q < .58) {   // her eyes go past him
      const R = TH.hut("WALL", { t, stage: 4 }), D = she({ x: 470, y: 900, k: 800, t, roll: 9 + 2 * seg(q, .15, .5), yaw: lerp(-2, 16, seg(q, .16, .5)), pitch: 6, open: lerp(1, .8, seg(q, 0, .5)), tines: 1.35, look: tk(q, [[.1, [-.1, .8]], [.36, [.95, .15]]]), ember: 1, body: { x: 1010, y: 560, w: 480, h: 1700 }, neck: { joint: [760, 210] } });
      return hutFrame(R, D.svg, "", 1.02 + .04 * q, [540, 860]);
    }
    const R = TH.hut("DOORSIDE", { t, stage: 4, sun: .5 }), v = q - .58, h = PP.fourHands({ t: t + .02 * hz(v, 11), u: .5 * seg(v, .45, .85), light: .8, x: -30 + 4 * hz(v, 12) * seg(v, .1, .3), y: 40 + 5 * hz(v, 10.3) * seg(v, .1, .3) });
    return hutFrame(R, glow(140, 960, 760, 900, .4), h.svg, 1.04 + .05 * v, [500, 1100]);
  }
  const R = TH.hut("DOORSIDE", { t, stage: 4, sun: .6 }), dn = tk(s, [[0, 0], [.95, 1], [1.1, 1.03], [1.5, 1.08]]), breath = 2 * hz(s, 1.1);
  const D = she({ x: lerp(410, 462, dn), y: lerp(640, 762, dn) + breath, k: 560, t, roll: lerp(7, 15, dn), yaw: lerp(2, 9, dn), pitch: 9, open: lerp(.35, 1, seg(s, .15, .95)), tines: lerp(1, 1.62, seg(s, .3, 1.05)), look: [.12, .75], body: { x: 740, y: 500, w: 400, h: 1330, lean: 40 }, neck: { joint: [500, 250 + 40 * dn] }, L: { at: [228, 1500 + 10 * dn], ang: 84, via: [[215, 960], [190, 1240]] }, R: { at: [1130, 1330], ang: 100, via: [[1150, 900]] } });
  const b = PP.person("boy", { x: 548 + 3 * hz(s, 6), y: 1268, k: 152, t, yaw: 6, headYaw: -4, pitch: 3, roll: 3, thin: .5, expr: "eyesShut", light: EMB([420, 900], .3), rim: E.ember, shake: .15 });
  return hutFrame({ ...R, light: "" }, R.light + glow(760, 1000, 560, 700, .16) + D.svg + `<ellipse cx="560" cy="1838" rx="150" ry="20" fill="${INK}" opacity=".45"/>` + parts(b), farHands(t, 0, 40 - 40 * seg(s, 0, .3)) + sparks(t, [500, 900, 950, 1500], 9, 11), 1 + .05 * seg(s, 0, 1.5), [470, 900]);
};

// ---------------------------------------------------------------- 20 TABLE: she sits down in her old place and takes the spoon
SHOT[20] = (t, x) => {
  const s = x.s, talk = x.talk("L15", t), sit = go(s, 0, .75, .1), tak = seg(s, .5, .98), lift = seg(s, 1.12, 1.8), H0 = [452, 1120], light = EMB([540, 1150], .38), sh = 3 * hz(s, 8.5) * (1 - seg(s, .95, 1.1));
  const grip = [lerp(H0[0], 640, lift), lerp(H0[1] + sh, 1105 - 40 * Math.sin(Math.PI * lift), lift)], ang = lerp(-38, -163, lift), len = 330, D = she({ x: 545 + 6 * hz(s, .3), y: lerp(470, 600, sit), k: 380, t, talk, open: .42, roll: tk(s, [[0, 4], [.9, 12], [1.7, 7], [2.6, 9]]), yaw: tk(s, [[.2, 4], [.8, -20], [1.5, -14], [2.2, -20]]), pitch: 9, look: tk(s, [[.3, [-.2, .5]], [.9, [-.8, .5]], [2, [-.75, .3]]]), body: { x: 660, y: lerp(330, 450, sit), w: 400, h: 1400, lean: -70 }, neck: { joint: [610, lerp(150, 270, sit)] } });
  const arm = feedArm({ from: [676, 700], via: [[748, 1040], [lerp(740, 800, lift), 1300]], at: [lerp(690, grip[0] + 96, tak), lerp(1420, grip[1] + 44, tak)], ang: tk(s, [[.4, 235], [1, 202], [1.8, 200]]), hk: 190, k: 360, t, seed: 11, flip: true, pose: s < .94 ? "open" : "grip", ember: .8 });
  const sp = TR.spoon({ x: grip[0], y: grip[1], ang, len, t }).svg, o = { shake: 0, thin: .7, light, rim: E.moonRim };
  return tableFrame({ t, room: 4, light, doll: null, spoon: null, z: 1.04 - .04 * sit, shake: pulse(s, .6, .2) * .6, behind: () => D.back + D.neck + D.body + sparks(t, [250, 900, 850, 1500], 8, 4),
    master: { ...o, x: 205, y: 790, k: 270, yaw: 20, headYaw: 30, pitch: -10, roll: -5, lean: -5, expr: "terror", look: [.7, -.7], hands: { L: { at: [H0[0] - 30 * seg(s, 1.25, 1.9), H0[1] + sh + 50 * seg(s, 1.25, 1.9)], z: 1.05, pose: s > 1.16 ? "relax" : "grip", aim: [1, -.2, .1], swing: 40 }, R: null } },
    second: { ...o, x: 885, y: 800, k: 265, yaw: -16, headYaw: -30, pitch: -8, roll: 5, lean: 6, expr: "afraid", look: [-.7, -.7], hands: { L: { at: [925, 1240], z: .8, pose: "fist", aim: [-.4, -.4, .1] } } },
    spoonOver: false, over: (q) => arm.arm + D.head + sp + arm.hand });
};
// ---------------------------------------------------------------- 21 the spoon at his mouth; the lump in HIS throat
SHOT[21] = (t, x) => {
  const s = x.s, q = t - x.f0, R = TH.hut("WALL", { t, stage: 4 }), light = EMB([1100, 1500], .42);
  if (x.framing === "A") {
    const taps = [1.6, 2.0, 2.4], tap = taps.reduce((a, c) => a + Math.max(0, 1 - Math.abs(s - c) / .13), 0), hit = taps.reduce((a, c) => a + pulse(s, c, .12), 0), inn = seg(s, 2.98, 3.3), op = seg(s, 2.72, 3.0);
    const m = PP.person("master", { x: 500 - 5 * hit - 10 * seg(s, 0, 1.4), y: 890, k: 560, t, yaw: 8, headYaw: 12 + 4 * seg(s, 0, 1), roll: -3 - 2 * hit, pitch: -4 - 5 * op, thin: .75, legs: false, idle: .4, blink: hit > .5 ? .7 : 0, expr: ex(s, [[0, "pressed"], [2.72, { name: "terror", mo: .15, mw: .8 }]], .28), look: tk(s, [[.2, [.5, -.7]], [1.2, [.75, .45]], [2.6, [.6, .5]], [2.9, [.5, -.75]]]), light, rim: E.moonRim, tear: .3 });
    const mo = m.at.mouth, away = tk(s, [[0, 520], [.55, 380], [1.3, 74], [1.45, 74]]) * (s > 1.45 ? 1 - .0 : 1), dist = s < 1.45 ? away : lerp(74 - 66 * tap, -70, inn), len = 560, ang = 188 + 2 * hz(s, .4), a = ang * D2R, tip = [mo[0] + 8 + dist, mo[1] + 6 + dist * .22 - 4 * tap], gr = [tip[0] - Math.cos(a) * len * .7, tip[1] - Math.sin(a) * len * .7];
    const hk = 290, wr = [gr[0] + hk * .5, gr[1] + 30], A = feedArm({ from: [1330, 1960], via: [[1240, 1600]], at: wr, ang: 184, hk, k: 560, t, seed: 21, flip: true, light: -1, spoon: { ang, len, load: "straw" } }), id = uid("sp");
    const spo = inn > .02 ? `<clipPath id="${id}"><rect x="${f1(mo[0] - 6)}" y="0" width="1500" height="1920"/></clipPath><g clip-path="url(#${id})">${A.spoon.svg}</g>` : A.spoon.svg;
    return hutFrame(R, glow(1000, 1500, 800, 800, .3) + parts(m) + spo + A.arm + A.hand + sparks(t, [700, 1300, 1050, 1800], 9, 6, 600), "", 1 + .05 * seg(s, 0, 3.3), [520, 1000], 3 * hit, 0);
  }
  const g = seg(q, .3, 1.35), m = PP.person("master", { x: 520, y: 690 - 14 * Math.sin(Math.PI * g), k: 640, t, yaw: 12, headYaw: 14, pitch: -18, roll: 2 * hz(q, 6) * .3, thin: .75, legs: false, idle: .4, blink: 0, expr: ex(q, [[0, "gulp"], [1.5, "terror"]], .3), look: tk(q, [[.2, [.3, -.6]], [1.5, [.4, .8]]]), gulp: g, tear: .3 + .7 * seg(q, .9, 1.9), light, rim: E.moonRim }), mo = m.at.mouth;
  const st = [[34, 12, 190, 20, 15], [26, 20, 150, 46, 13], [40, 4, 120, -4, 12]].map(([dx, dy, l, a, w], i) => TR.strawBit(mo[0] + dx + 34 + Math.cos(a * D2R) * l * .3, mo[1] + dy + Math.sin(a * D2R) * l * .3 + 5 * Math.sin(q * 9 + i) * (1 - g), l, a + 4 * hz(q, 1.4, i), w, i % 2 ? M.strawS : M.strawD)).join("");
  const off = seg(q, 0, .5), A = off < 1 ? feedArm({ from: [1500, 1960], via: [[1380, 1650]], at: [lerp(940, 1420, off), lerp(1080, 1230, off)], ang: 184, hk: 290, k: 560, t, seed: 21, flip: true, light: -1, spoon: { ang: 190, len: 420 } }).svg : "";
  return hutFrame(R, glow(1000, 1600, 800, 800, .3) + parts(m) + st + A + sparks(t, [700, 1400, 1050, 1900], 8, 6, 600), "", 1 + .06 * seg(q, 0, 2.2), [540, 1150]);
};
// ---------------------------------------------------------------- 22 the bread
SHOT[22] = (t, x) => {
  const s = x.s, v = V.BOY, R = TH.hut("BOY", { t, stage: 4, things: false }), took = x.word("L17", "took") - x.t0, u = clamp((s - took + .52) / .95), light = EMB([700, 300], .32), peek = seg(s, 1.75, 1.95), gone = seg(s, took + .1, took + .4);
  const S0 = PP.snatch({ u: Math.max(.001, u), bread: [540, 1540], t, size: 350 }), grab = u > .62, bx = 540, by = 1540;
  const b = PP.person("boy", { ...P("BOY", "boy"), y: 860 + 8 * seg(s, 0, .5) - 14 * pulse(s, took, .3), k: 480, t, idle: .6, table: v.tableBack, thin: .55, blink: 0, wink: s < took ? 1 - seg(s, 2.2, 2.34) : 0, pitch: tk(s, [[0, 3], [1.7, 3], [2.1, 10], [took, 8], [took + .5, 14], [3.35, 14], [3.7, -5]]), roll: tk(s, [[0, 0], [1.8, 0], [2.0, 4], [2.5, 0]]), yaw: 0,
    expr: ex(s, [[0, "eyesShut"], [1.72, "kind"], [took - .02, "terror", .1], [took + .55, "sorry", .3], [3.45, "sorry"]], .3), look: tk(s, [[1.7, [0, .9]], [took, [.2, .7]], [3.35, [0, .95]], [3.62, [.15, -.85]]]), tear: .35 * seg(s, 3.2, 3.7), light, rim: E.moonRim, hands: null });
  const dn = seg(s, 0, 1.0), nud = seg(s, 1.12, 1.42), away = seg(s, 1.5, 2.15), hx = lerp(lerp(880, 726, dn), 1080, away), hy = lerp(lerp(560, 1438, dn), 700, away) - 26 * nud, bk = 1.75, B = grab ? S0.at.bread : [lerp(hx - 180, bx, seg(s, .8, 1.02)), dn < 1 ? hy + 80 : by - (0)];
  const A = s < 2.2 ? feedArm({ from: [1180, -260], via: [[1110, 380], [lerp(1010, 1090, away), lerp(300, 900, dn) - 400 * away]], at: [hx, hy], ang: lerp(lerp(120, 152, dn), 120, away), pose: s < 1.5 ? "grip" : "flat", hk: 260, k: 500, t, seed: 31, flip: false, light: -1 }) : null;
  const by2 = dn < 1 ? hy + 74 : by + 26 * (1 - nud), bread = TR.bread({ x: B[0], y: grab ? B[1] : by2, k: bk, bite: true, ang: grab ? -6 + 5 * hz(s, 9) * .3 : -8 }).svg, shade = (grab && s > took + .25) || s < .85 ? "" : TR.contact({ x: B[0], y: by2 + 74, w: 240 });
  return hutFrame(R, glow(760, 200, 700, 620, .26) + b.back + b.front, b.hands + (A ? A.arm : "") + shade + (grab ? "" : (u > .02 ? S0.back : "") + bread) + (A ? A.hand : "") + (u > .02 && s < took + 1 ? G(`translate(0 ${f1(-1500 * clamp((s - took - .22) / .6) ** 1.6)})`, grab ? S0.back + bread + S0.front : S0.front) : "") + sparks(t, [500, 300, 1000, 900], 7, 9), 1 + .05 * seg(s, 0, 4.3), [540, 1100], 5 * pulse(s, took + .02, .12) * hz(s, 12), 0);
};
// ---------------------------------------------------------------- 23 the straw out of his trouser leg
SHOT[23] = (t, x) => {
  const s = x.s, R = TH.hut("RUNG", { t }), dn = seg(s, 0, .34), wt = seg(s, .34, .5) * (1 - .4 * seg(s, .5, .8)), str = tk(s, [[.55, 0], [.95, .16], [1.15, .22], [2.1, 1]]);
  const f = PP.bigFoot({ x: 600, y: R.at.rung[1] - 4 - 150 * (1 - dn) + 7 * wt, k: 440, t, straw: str, lt: -1 });
  const b = PP.person("boy", { x: 860, y: 596, k: 268, t, yaw: -14, headYaw: tk(s, [[.5, -8], [1.1, -24]]), pitch: tk(s, [[.5, 6], [1.0, 16]]), thin: .55, expr: ex(s, [[0, "calm"], [.95, "afraid"], [1.5, "terror"]], .25), look: tk(s, [[.5, [-.1, .2]], [.85, [-.8, .6]], [2.0, [-.75, 1]]]), light: { from: [1080, 500], col: E.sunRay, a: .3 }, hands: { L: { at: [745, 1040], z: .7, pose: "grip" }, R: { at: [965, 1040], z: .7, pose: "grip" } }, legs: false });
  return hutFrame(R, b.back + b.front, b.hands + G("translate(1280 0) scale(-1 1)", f.svg), 1.02 + .05 * seg(s, .4, 2.1), [440, 1250], 0, 7 * wt);
};
// ---------------------------------------------------------------- 24 to the door
const shade = (x, y, w, a = .42) => `<path d="M${x + 40} ${y}Q${x - w * .3} ${y - 26} ${x - w} ${y - 14}Q${x - w * 1.12} ${y + 8} ${x - w} ${y + 26}Q${x - w * .3} ${y + 36} ${x + 40} ${y + 22}Z" fill="${INK}" opacity="${a}"/>`;
SHOT[24] = (t, x) => {
  const s = x.s, q = t - x.f0;
  if (x.framing === "A") {
    const R = TH.hut("DOORWALL", { t, stage: 4 }), L = { from: [900, 1000], col: E.sunRay, a: .26 }, cyc = .27 * s + .012 * hz(s, 1.05);
    const one = (w, x0, y, k, ph, o) => { const X = x0 + 1.68 * k * cyc; return { s: shade(X, y + 5.55 * k, 2.3 * k), p: PP.person(w, { x: X, y: y + 7 * Math.abs(hz(cyc + ph, 1)), k, t, step: cyc + ph, pose: "tiptoe", yaw: 74, thin: .6, barefoot: true, light: L, rim: E.moonRim, ...o(X, y, k) }) }; };
    const sho = (X, y, k) => [X + .62 * k, y + 1.95 * k], grip = (X, y, k) => ({ at: sho(X, y, k), z: .45, pose: "grip", aim: [.6, .8, 0] }), boot = (X, y, k) => TR.bootProp({ x: X + .46 * k, y: y + 2.62 * k, k: .0062 * k, ang: 46 }).svg;
    const D = [["boy", 60, 1010, 145, .1, { expr: "afraid", look: [.7, .2] }], ["second", 235, 850, 172, .42, { headYaw: s > .9 && s < 2.1 ? lerp(74, -40, seg(s, .9, 1.2) - seg(s, 1.75, 2.1)) : 74, expr: "afraid", look: [.7 - 1.4 * (seg(s, .9, 1.2) - seg(s, 1.75, 2.1)), .1] }], ["master", 425, 830, 172, .75, { headYaw: 78, expr: "stopped", look: [.7, .1] }]].map(([w, x0, y, k, ph, o]) => { const Q = one(w, x0, y, k, ph, (X, Y, K) => ({ ...o, hands: { R: grip(X, Y, K) } })), X = x0 + 1.68 * k * cyc; return [Q.s, Q.p.back + Q.p.front + boot(X, y, k) + Q.p.hands]; });
    let bits = ""; if (s > .8) bits = looseStraw({ list: [[0, .85], [30, 1.0], [-22, 1.5], [12, 1.6]].map(([dx, t0], i) => { const a = clamp((s - t0) / .5), X = 425 + 1.68 * 172 * (.27 * t0) - 30 + dx; return [X, lerp(1560, 1775 + 8 * i, a * a), s > t0 ? 58 : .1, 30 + 50 * i + 160 * a]; }), w: 7 });
    return hutFrame(R, D.map((d) => d[0]).join("") + D.map((d) => d[1]).join("") + bits, "", 1.03 + .04 * seg(s, 0, 2.9), [760, 1000]);
  }
  const op = tk(q, [[.05, 0], [.3, .25], [.45, .3], [1.0, 1]]), R = TH.hut("GAP", { t, sun: .15 + .85 * op, bolt: 0 }), v = V.GAP, L = { from: [v.slit, 900], col: E.sunRay, a: .2 + .4 * op }, sq = .75 * seg(q, .3, .5) * (1 - seg(q, .9, 1.4)), o = { t, yaw: 38, headYaw: 46, thin: .6, light: L, legs: false, look: [.8, 0] };
  const be = R.at.boltEnd, m = PP.person("master", { x: v.master?.[0] ?? 420, y: 640, k: 330, ...o, blink: .5 * sq, expr: ex(q, [[0, "stopped"], [.9, "relief"]], .4), hands: { R: { at: [be[0] + 6, be[1] + 8], z: 1.0, pose: "grip", aim: [1, -.1, .1], swing: 30 } } }), n = PP.person("second", { x: 480, y: 990, k: 310, ...o, blink: sq, expr: "afraid" }), b = PP.person("boy", { x: 420, y: 1330, k: 285, ...o, blink: .6 * sq, expr: ex(q, [[0, "afraid"], [.6, "relief"]], .4) });
  return hutFrame(R, parts(m) + parts(n) + parts(b), `<path d="M500 -120L548 -120L566 2050L492 2050Z" fill="${E.sunRay}" opacity="${f1(30 * op) / 100}" style="mix-blend-mode:screen"/>`, 1 + .05 * seg(q, 0, 2.2), [620, 980]);
};
// ---------------------------------------------------------------- 26 four hands
SHOT[26] = (t, x) => {
  const s = x.s, R = TH.hut("DOORWALL", { t, stage: 4, door: "mid" }), grab = seg(s, .62, .98), pu = clamp((s - 1.55) / 1.25), run = pu < .3 ? .22 * ease(pu / .3) : .22 + .78 * (1 - (1 - (pu - .3) / .7) ** 1.7), let_ = seg(s, 1.86, 2.06), sway = 6 * hz(s, 3.4) * grab * (1 - run), L = EMB([540, 1900], .24);
  const k = lerp(185, 330, run), bx = 545 + sway + 14 * hz(run, 1.2) * run, by = lerp(1090, 1130, run) + 10 * Math.abs(hz(run, 1.5)) * (run > 0 ? 1 : 0), arms = seg(s, 1.7, 2.1);
  const b = PP.person("boy", { x: bx, y: by, k, t, yaw: 4, headYaw: tk(s, [[.35, 0], [.55, -34], [.95, -30], [1.15, 34], [1.5, 30], [1.75, 0]]), pitch: tk(s, [[.4, -4], [.9, -12], [1.6, -6], [1.9, 6]]), roll: 6 * hz(run, 1) * run, bow: lerp(3, 14, run), lean: 5 * hz(run, 1.1) * run, thin: .6, blink: 0, pose: run > .01 ? "walk" : "stand", step: .1 + 1.5 * run, expr: ex(s, [[0, "stopped"], [.5, "lookBack"], [1.05, "sorry"], [1.6, "terror", .15]], .2), look: tk(s, [[.35, [0, 0]], [.6, [-.7, -.6]], [1.0, [-.7, -.6]], [1.2, [.7, -.6]], [1.6, [.2, 0]], [1.9, [0, -.5]]]), light: L, rim: E.moonRim, ...(arms > .02 ? { hands: { L: { at: [bx - lerp(.62, 1.25, arms) * k, by + lerp(2.6, 1.55, arms) * k], z: .3 + .6 * arms, pose: "relax", palm: "us", aim: [-.5, -.5, .4] }, R: { at: [bx + lerp(.62, 1.2, arms) * k, by + lerp(2.6, 1.75, arms) * k], z: .3 + .6 * arms, pose: "relax", palm: "us", aim: [.5, -.4, .4] } } } : {}) });
  const sh = (S) => b.at["shoulder" + S], el = (S) => b.at["elbow" + S], turn = seg(s, .42, .7), th = 34 * seg(pu, 0, .3), F = (side, up) => { const S = side < 0 ? "L" : "R", rest = [side < 0 ? 300 : 800, up ? 1330 : 1480], on = up ? [sh(S)[0] - side * 4, sh(S)[1] + 26] : [lerp(sh(S)[0], el(S)[0], .7) + side * 6, lerp(sh(S)[1], el(S)[1], .75)], end = [545 + side * (up ? 96 : 118), (up ? 1300 : 1410) + th], hit = [lerp(rest[0], on[0], grab), lerp(rest[1], on[1], grab)]; return let_ > 0 ? [lerp(545 + side * (up ? 74 : 104), end[0] + side * 26, let_), end[1]] : pu > 0 ? [lerp(hit[0], 545 + side * (up ? 74 : 104), seg(pu, 0, .3)), lerp(hit[1], end[1], seg(pu, 0, .3))] : hit; };
  const men = (w, side, X, y) => { const o = { x: X - side * 26 * seg(pu, 0, .3), y: y + 10 * seg(pu, 0, .3), k: 225, t, yaw: -side * lerp(20, 34, turn), headYaw: -side * tk(s, [[0, 62], [.42, 62], [.7, 40]]), pitch: tk(s, [[.42, -2], [.72, 14]]), look: [-side * .6, .8 * turn], thin: .7, lean: -side * (2 + 4 * seg(pu, 0, .3)), bow: 8 * seg(pu, 0, .3), expr: ex(s, [[0, w === "master" ? "stopped" : "afraid"], [.5, "sly"], [1.6, w === "master" ? "shout" : "pressed"]], .2), talk: w === "master" ? x.talk("L20", t) : x.talk("L21", t), light: L, rim: E.moonRim, blink: 0,
    }, rest = grab < 1 && grab > 0 ? PP.person(w, o).at : null,   // the arms leave from where they hang, so nothing jumps when the grab starts
      hand = (S, up) => ({ at: rest ? [0, 1].map((i) => lerp(rest["hand" + S][i], F(side, up)[i], grab)) : F(side, up), z: rest ? lerp(.1, 1, grab) : 1, ...(grab < .55 && rest && side * (rest["hand" + S][0] - o.x) < 0 ? { over: false } : {}), pose: grab < .4 ? "relax" : "flat", palm: "away", aim: [-side * .92 * grab, lerp(1, up ? .05 : -.25, grab), .1], swing: 28 });
    return PP.person(w, grab > 0 ? { ...o, hands: { L: hand("L", side > 0), R: hand("R", side < 0) } } : o); };
  const n = men("second", -1, 262, 800), m = men("master", 1, 832, 790), H = n.hands + m.hands;
  return hutFrame(R, n.back + n.front + m.back + m.front + (let_ > .95 ? H : "") + parts(b) + (let_ > .95 ? "" : H), "", 1 + .04 * seg(s, 0, 1.5), [540, 1000], 0, 8 * pulse(s, 1.62, .16));
};
// ---------------------------------------------------------------- 28 one finger opens the door
SHOT[28] = (t, x) => {
  const s = x.s, op = tk(s, [[.45, 0], [.7, .12], [.8, .14], [1.55, 1]]), R = TH.hut("DOORFRONT", { t, stage: 4, open: op, bolt: 0, sun: lerp(.3, 1, op) }), go_ = seg(s, 1.5, 3.3), kk = 1 / lerp(1 / 212, 1 / 118, go_ * 1.05), L = { from: [540, 300], col: E.sunRay, a: .08 + .3 * op };
  const o = { t, thin: .8, light: L, rim: mix(M.wall, E.sunRay, .25 + .6 * op), idle: .5 }, eye = seg(s, 1.4, 2.8), m = PP.person("master", { ...o, x: 200, y: 830, k: 290, yaw: 24, headYaw: lerp(26, 52, eye), look: [.75, .5 - .4 * eye], pitch: 5, expr: "stopped" }), n = PP.person("second", { ...o, x: 885, y: 830, k: 290, yaw: -24, headYaw: lerp(-26, -52, eye), look: [-.75, .5 - .4 * eye], pitch: 5, expr: "afraid" });
  const b = PP.person("boy", { x: 542, y: lerp(1030, 934, (kk - 212) / (118 - 212)), k: kk, t, yaw: 180, headYaw: tk(s, [[.5, 172], [1.2, 180]]), pose: go_ > .01 ? "walk" : "stand", step: .05 + 1.55 * go_, thin: .5, pitch: -3 * op, rim: mix(M.wall, E.sunRay, clamp(.15 + op)), light: { from: [540, 300], col: E.sunRay, a: .12 * op } });
  const boy = backlit(b.back + b.front, op);
  const back = seg(s, 1.35, 2.1), px = lerp(R.at.push[0], 380, .15 * op), tip = [px, 690 - 640 * back + 18 * hz(s, .4) * .4], pok = seg(s, 0, .42), hk = 190, ang = 112, a = ang * D2R, tp = [tip[0] + 60 * (1 - pok), tip[1] - 210 * (1 - pok)], wr = [tp[0] - Math.cos(a) * hk * 1.13 - Math.sin(a) * hk * .12, tp[1] - Math.sin(a) * hk * 1.13 + Math.cos(a) * hk * .12];
  const A = back < 1 ? feedArm({ from: [lerp(980, 1000, back), -420], via: [[lerp(860, 880, back), lerp(60, -300, back)]], at: wr, ang, pose: "point", hk, k: 400, t, seed: 41, light: 1, ember: .9 }).svg : "";
  const beam = `<path d="M330 1560L750 1560L${f1(lerp(760, 1010, op))} 2060L${f1(lerp(320, 70, op))} 2060Z" fill="${E.sunRay}" opacity="${f1(28 * op) / 100}"/>`;
  return hutFrame(R, beam + boy + A + parts(m) + parts(n), "", 1 + .07 * seg(s, .6, 2.9), [540, 960]);
};
// ---------------------------------------------------------------- 29 you two stay
SHOT[29] = (t, x) => {
  const s = x.s, SL = .55, cl = clamp((s - .36) / (SL - .36)) ** 2.2, R = TH.hut("DOORFRONT", { t, stage: 4, open: 1 - cl, bolt: seg(s, .95, 1.12), sun: s < SL ? lerp(1, .3, cl) : .06 }), lun = seg(s, 0, .5), re = go(s, SL, SL + .28, .1), jolt = pulse(s, SL, .2), after = seg(s, .75, 1.6), L = EMB([540, 1900], .1 + .42 * after), turn = seg(s, 1.5, 2.3);
  const man = (w, side) => PP.person(w, { x: 540 + side * lerp(lerp(330, 205, lun), 262, re), y: lerp(870, 850, lun) + 22 * re - 14 * jolt, k: lerp(315, 285, lun) + 14 * re, t, yaw: 180 + side * lerp(26, 6, lun), headYaw: side < 0 ? lerp(178, 132, turn) : lerp(-178, -132, turn), pitch: w === "master" ? 12 : 2, lean: -side * lerp(9, 2, re), bow: lerp(12, 3, re), thin: .8, legs: false, shake: .3 * after, light: s < SL ? { from: [540, 900], col: E.sunRay, a: .25 } : L, rim: s < SL ? E.sunRay : mix(M.wall, E.ember, .3 + .6 * after),
    hands: { [side < 0 ? "R" : "L"]: { at: [540 + side * lerp(66, 262, seg(s, .56, .74)), lerp(lerp(1230, 1150, lun), 1330, seg(s, .56, .74))], z: -.8, over: false, pose: "flat", palm: "away", aim: [0, -1, 0] } } });
  const m = man("master", -1), n = man("second", 1), dn = seg(s, 1.3, 1.95), pat = 5 * Math.max(0, hz(s, 1.1, 1)) * seg(s, 2.0, 2.3);
  const hand = (side, p) => { const at = [lerp(540 + side * 560, p[0] - side * 62, dn), lerp(120, p[1] - 86 + pat, dn)]; return feedArm({ from: [540 + side * 470, -320], via: [[540 + side * 540, lerp(-60, 420, dn)], [540 + side * lerp(560, 500, dn), lerp(40, 780, dn)]], at, ang: side < 0 ? lerp(80, 66, dn) : lerp(100, 114, dn), pose: "flat", hk: 265, k: 440, t, seed: 50 + side, flip: side < 0, light: -side, ember: 1 }).svg; };
  let dust = ""; if (s > SL && s < SL + 1.1) { const a = s - SL; for (let i = 0; i < 26; i++) { const sd = i % 2 ? 1 : -1, y0 = 540 + 1000 * rnd(i, 3), px = 540 + sd * (215 + 210 * rnd(i, 4) * (1 - Math.exp(-3.5 * a))), py = y0 + 90 * a * a + 20 * rnd(i, 5); dust += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(5 + 11 * rnd(i, 6))}" fill="${M.plankD}" opacity="${f1(8 * (1 - a / 1.1)) / 10}"/>`; } }
  const refl = al(after, eyes([[548, 742], [632, 735]], 13, tk(s, [[.8, .1], [1.3, 1]]) * (Math.abs(s - 2.35) < .06 ? .1 : 1), .9));
  return hutFrame(R, refl + dust + m.back + m.front + n.back + n.front, (dn > 0 ? hand(-1, m.at.shoulderL) + hand(1, n.at.shoulderR) : "") + (after > 0 ? glow(540, 2000, 900, 620, .22 * after) : ""), 1 + .05 * seg(s, .6, 3), [540, 980], 6 * jolt * hz(s, 14), 14 * jolt);
};
// ---------------------------------------------------------------- 30 he kept walking
const drum = (t, on = 1) => { let a = 0; for (let i = 0; i < 5; i++) { const per = [.31, .43, .37, .53, .47][i], u = ((t + i * .11) % per) / per; a = Math.max(a, 1 - u / .3); } return clamp(a) * on; };
SHOT[30] = (t, x) => {
  const s = x.s, R = TY.yard("PATH", { t, bang: drum(t), look: s > 1.7 && s < 3 }), call = x.word("L24", "back!") - x.t0, stop = tk(s, [[0, 0], [call - .05, .36], [call + .22, .4], [2.45, .4], [2.75, .45], [4.6, 1.02]]), k = 1 / lerp(1 / 168, 1 / 272, stop), y = 650 + .98 * k, turn = seg(s, call + .05, call + .4) - seg(s, 2.2, 2.55), blow = seg(s, 1.85, 2.2) - seg(s, 2.2, 2.5);
  const b = PP.person("boy", { x: lerp(585, 415, stop) , y: y + 5 * blow, k, t, yaw: lerp(0, 34, turn) + 4, headYaw: lerp(0, 74, turn), pitch: tk(s, [[0, 6], [call, 3], [2.3, 2], [2.7, 9], [4.2, 5]]), pose: stop > .4 && stop < .405 ? "walk" : "walk", step: 3.1 * stop, thin: .5, expr: ex(s, [[0, "sorry"], [call + .08, "lookBack"], [2.35, "sorry"], [3.2, "brave"]], .3), look: tk(s, [[0, [0, .4]], [call, [0, .2]], [call + .3, [.9, -.1]], [2.2, [.8, 0]], [2.5, [0, .8]], [3.4, [0, .1]]]), light: { from: [200, 300], col: E.sunRay, a: .16 } });
  return push(1 + .03 * seg(s, 0, 4.6), [540, 900], R.back + `<ellipse cx="${f1(b.at.footL ? (b.at.footL[0] + b.at.footR[0]) / 2 + .35 * k : 500)}" cy="${f1(y + 5.2 * k)}" rx="${f1(.95 * k)}" ry="${f1(.13 * k)}" fill="${M.slopeD}" opacity=".7"/>` + parts(b) + R.front + R.light);
};
// ---------------------------------------------------------------- 31 and then it is still
SHOT[31] = (t, x) => {
  const s = x.s, k1 = x.knocks[1] - x.t0, R = TY.yard("PATH2", { t, bang: s < .52 ? drum(t) : 0 }), hear = seg(s, .55, .75), turn = seg(s, k1 + .05, k1 + .6);
  const b = PP.person("boy", { x: 410 + 10 * hz(s, .3), y: 960 + (s < .6 ? 7 * Math.abs(hz(s, 1.6)) * (1 - hear) : 0), k: 470, t, legs: false, yaw: lerp(4, 24, turn), headYaw: lerp(2, 70, turn), pitch: lerp(4, 0, turn), thin: .5, idle: .7, expr: ex(s, [[0, "sorry"], [.62, "stopped"], [k1 + .1, "lookBack"]], .25), look: tk(s, [[.5, [0, .15]], [.72, [0, 0]], [k1 - .05, [.7, 0]], [k1 + .5, [.95, -.1]]]), tear: .4 * seg(s, 1.5, 2.3), blink: undefined, light: { from: [200, 300], col: E.sunRay, a: .16 } });
  return push(1 + .04 * seg(s, 0, 2.5), [700, 800], R.back + parts(b) + R.front + R.light);
};
// ---------------------------------------------------------------- 32 frame 0 again, the roles swapped
SHOT[32] = (t, x) => {
  const s = x.s, sw = x.word("L26", "swallow.") - x.t0 - .05, inn = tk(s, [[0, .0], [.55, 1], [.7, 1], [1.05, 1], [1.45, .12], [3.4, 0]]), full = s < .95;
  const mou = [306, 776], tip = [lerp(mou[0] + 62, mou[0] + 14, inn), lerp(mou[1] + 26, mou[1] + 6, inn)], ang = 208 - 4 * inn, len = 285, a = ang * D2R, gr = [tip[0] - Math.cos(a) * len * .7, tip[1] - Math.sin(a) * len * .7], hk = 128, ma = 214 * D2R;
  let fall = ""; if (s > sw - .25) fall = looseStraw({ list: Array.from({ length: 13 }, (_, i) => { const t0 = sw - .1 + .5 * rnd(i, 3) * (i ? 1 : 0), q = s - t0, L = 46 + 34 * rnd(i, 4), out = seg(q, -.15, .02), yF = 1500 + 60 * rnd(i, 6), y = Math.min(yF, mou[1] + 14 + 900 * Math.max(0, q) ** 2 + 40 * Math.max(0, q)), x0 = mou[0] + 6 + 26 * rnd(i, 5), land = y >= yF ? 1 : 0; return [x0 + (rnd(i, 7) - .2) * 170 * Math.min(Math.max(0, q), .9) + 0 * land, y, out > 0 ? L * out : .1, 60 + 60 * rnd(i, 8) + 260 * Math.min(Math.max(0, q), .85) * (rnd(i, 9) - .5)]; }).filter((l) => l[2] > 1), w: 8 });
  const stick = s > .5 && s < sw + .1 ? looseStraw({ list: [[mou[0] + 20, mou[1] + 4, 60, 24], [mou[0] + 8, mou[1] + 16, 52, 62], [mou[0] + 28, mou[1] + 12, 50, 100]].map((l) => [l[0], l[1], l[2] * seg(s, .5, .7), l[3]]), w: 7 }) : "";
  return tableFrame({ t, room: 4, dolls: true, dollFace: { smile: 1 }, z: 1 + .04 * seg(s, 0, 3.4), at: [420, 860], doll: { yaw: -20 + 3 * hz(s, .35), roll: tk(s, [[0, -3], [.6, -6], [1.6, 2], [2.2, -5]]), look: [-.2, .1], L: { at: [gr[0] - Math.cos(ma) * hk * .5, gr[1] - Math.sin(ma) * hk * .5 + 10], ang: 214, pose: "grip", via: [[372, 1235], [470, 1150]] } },
    spoon: { x: gr[0], y: gr[1], ang, len, load: full ? "strawGold" : null, t }, spoonOver: false,
    master: { expr: "calm", hands: { L: { at: [330, 1500], z: 1, pose: "relax", aim: [.3, 1, .1] } } }, second: { expr: "calm" }, over: () => stick + fall });
};
// ---------------------------------------------------------------- 33 he is still in there
SHOT[33] = (t, x) => {
  const s = x.s, k1 = x.knocks.map((k) => pulse(t, k, .2)), kn = Math.max(0, ...k1), at0 = .45, R = TH.hut("WALL", { t, stage: 4, shake: kn }), look = tk(s, [[0, [.8, .3]], [at0, [.8, .3]], [at0 + .13, [.0, .05]], [2, [0, .02]]]);
  const m = PP.person("master", { x: 540, y: 850, k: 620, t, yaw: 0, headYaw: 0, idle: 0, legs: false, doll: true, strawCuffs: true, look, blink: 0, light: { from: [1000, 300], col: E.lampPool, a: .16 }, headArt: (a) => sackFace({ ...a, look, t }, { who: "master", eyes: "real", smile: 1, wet: 1, tear: tk(s, [[.5, .05], [1.85, .95]]), light: { side: 1 } }) });
  return hutFrame(R, parts(m), "", 1.14 + .12 * seg(s, 0, 1.9), [540, 830], 4 * kn * hz(s, 13), 4 * kn);
};

export const HAS = Object.keys(SHOT).map(Number);
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](t, x); }
